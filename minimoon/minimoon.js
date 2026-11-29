'use strict';
// 迷你月亮偵探——陽光風扇和追蹤神祕光點（石頭還是火箭殼？），再拖時間軸看暫時的鄰居。規則和數字來自 minimoon-model.js。
(() => {
  const C = window.CONFIG, M = window.MinimoonModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'case';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：四個案件 ----------
  const CASE = {
    qq8: {
      name: '2026 QQ8', when: ['2026 年 8 月・匈牙利', 'August 2026 · Hungary'],
      intro: ['2026 年 8 月，匈牙利的天文學家在星星中間發現一個<b>會動的小光點</b>，暫時叫它「Sar2901」。小行星中心懷疑：會不會是用完的火箭殼這種<b>太空垃圾</b>？', 'In August 2026 an astronomer in Hungary spotted a <b>moving dot</b> among the stars and nicknamed it “Sar2901”. The Minor Planet Center wondered: could it be <b>space junk</b>, like a used-up rocket shell?'],
      fact: ['2026 年 10 月 29 日，小行星中心公告：它<b>暫時被地球抓住</b>，也沒有找到它跟任何已知的人造物體有關。它是一顆真正的小石頭，名字叫 2026 QQ8！', 'On 29 October 2026 the Minor Planet Center announced that it is <b>temporarily captured by Earth</b>, and no link to any known artificial object was found. It is a real little rock, named 2026 QQ8!'],
    },
    so: {
      name: '2020 SO', when: ['2020 年 9 月・夏威夷', 'September 2020 · Hawaiʻi'],
      intro: ['2020 年 9 月，夏威夷的泛星計畫發現一個靠近地球的小光點，大家一開始也以為它是<b>新的迷你月亮</b>。', 'In September 2020 the Pan-STARRS survey in Hawaiʻi found a small dot near Earth, and at first people thought it was a <b>new mini-moon</b> too.'],
      fact: ['它被陽光推得太明顯了！2020 年 12 月美國太空總署確認：它是 1966 年送「測量員二號」去月球的<b>半人馬座火箭</b>上半截，在太空流浪了 50 幾年。', 'Sunlight pushed it far too much! In December 2020 NASA confirmed it was the upper stage of the <b>Centaur rocket</b> that sent Surveyor 2 to the Moon in 1966, after more than 50 years drifting in space.'],
    },
    rh120: {
      name: '2006 RH120', when: ['2006 年 9 月・美國', 'September 2006 · USA'],
      intro: ['2006 年 9 月，美國的卡塔利娜巡天計畫發現一個<b>繞著地球轉</b>的小光點。它的路線很像阿波羅時代的火箭，有人懷疑它是火箭殼。', 'In September 2006 the Catalina Sky Survey in the USA found a small dot <b>circling Earth</b>. Its path looked like the Apollo-era rockets, so some suspected a rocket shell.'],
      fact: ['後來確認它是天然的小行星，是<b>第一個被確認的迷你月亮</b>！它陪地球繞了大約一年，2007 年年中離開。', 'It turned out to be a natural asteroid, the <b>first confirmed mini-moon</b>! It went around with Earth for about a year and left in mid-2007.'],
    },
    j002: {
      name: 'J002E3', when: ['2002 年 9 月・業餘天文學家', 'September 2002 · an amateur astronomer'],
      intro: ['2002 年 9 月，一位<b>業餘天文學家</b>發現一個繞著地球的小光點。它是被抓住的小石頭，還是誰丟在太空的東西？', 'In September 2002 an <b>amateur astronomer</b> found a small dot circling Earth. Was it a captured rock, or something someone left in space?'],
      fact: ['把它的路線往回算，原來是 1969 年<b>阿波羅 12 號</b>的第三節火箭！它的顏色（光譜）也很像白色的油漆。', 'Tracing its path back showed it was the third stage of <b>Apollo 12</b> from 1969! Its colours (spectrum) also look like white paint.'],
    },
  };
  const VERDICT = { rock: ['🪨', ['天然的小石頭', 'A natural little rock']], shell: ['🚀', ['空心的火箭殼', 'An empty rocket shell']] };

  // ---------- 文字：暫時的鄰居的四個任務 ----------
  const MIS = {
    catch: {
      ico: '🤝', name: ['被抓住', 'Caught'],
      ask: ['<b>任務 1：</b>地球是什麼時候抓住它的？按 ▶ 或拖下面的時間軸，看到地球<b>開始拉住它</b>（出現發光的虛線），就按「就是這時候！」', '<b>Mission 1:</b> When did Earth catch it? Press ▶ or drag the timeline, and when Earth <b>starts holding on</b> (a glowing dashed line appears), press “Right now!”'],
      got: ['2026 年 4 月，它跑得跟地球差不多快，地球的引力就一直把它拉回來，它開始繞著地球轉。', 'In April 2026 it was moving at almost the same speed as Earth, so Earth\'s gravity kept pulling it back and it started going around Earth.'],
    },
    near: {
      ico: '🔭', name: ['最靠近', 'Closest'],
      ask: ['<b>任務 2：</b>它離地球<b>最近</b>的時候最亮、最好找。看「離地球」的數字，找出最靠近的那一天！', '<b>Mission 2:</b> When it is <b>closest</b> to Earth it is brightest and easiest to find. Watch the distance and find the closest day!'],
      got: ['8 月 18 日，它離地球大約 54 萬公里，是月亮距離的 1.4 倍。不到兩天，匈牙利的天文學家就發現了它！', 'On 18 August it was about 540,000 km away, 1.4 times as far as the Moon. Less than two days later an astronomer in Hungary found it!'],
    },
    far: {
      ico: '🎈', name: ['跑最遠', 'Farthest'],
      ask: ['<b>任務 3：</b>找一個它離得<b>很遠</b>（超過月亮距離的 4 倍），可是<b>還被地球拉著</b>的時候。', '<b>Mission 3:</b> Find a time when it is <b>far away</b> (more than 4 times the Moon\'s distance) but <b>still held by Earth</b>.'],
      got: ['最遠的時候將近 200 萬公里，大約是月亮距離的 5 倍，地球還是拉得住它。它的路線不是圓形，而是繞來繞去的圈圈。', 'At its farthest it was nearly 2 million km away, about 5 times the Moon\'s distance, and Earth still held on. Its path is not a circle but a loopy tangle.'],
    },
    bye: {
      ico: '👋', name: ['說再見', 'Goodbye'],
      ask: ['<b>任務 4：</b>它什麼時候<b>說再見</b>？找到地球拉不住它、它跑走的時候。', '<b>Mission 4:</b> When does it <b>say goodbye</b>? Find when Earth can no longer hold it and it drifts away.'],
      got: ['12 月左右它掙脫地球的引力，回去繞太陽。下一次靠近是 2058 年，到時候不會再被抓住。', 'Around December it breaks free of Earth\'s gravity and goes back to circling the Sun. It comes near again in 2058, but will not be caught then.'],
    },
  };

  // ---------- 狀態 ----------
  let solved = load('kidsci-minimoon-cases', []).filter((id) => CASE[id]);
  let stamps = load('kidsci-minimoon-stamps', []).filter((id) => MIS[id]);
  const firstOpen = (list) => list.findIndex((c) => !solved.includes(c.id));
  const cs = { stage: solved.length ? 'night' : 'fan', k: Math.max(0, firstOpen(M.CASES)), n: 0, obs: [], fan: 0, hold: false, holdT: 0, hop: 1, wait: 0, note: '', hint: 0, fresh: false, burst: 0, pressed: false };
  const nb = { day: 0, playing: false, mi: Math.max(0, M.MISSIONS.findIndex((m) => !stamps.includes(m.id))), note: '', fresh: null, flash: 0 };
  if (stamps.length >= M.MISSIONS.length) nb.mi = M.MISSIONS.length;
  let obsAll = M.observe(M.CASES[cs.k], M.NIGHTS);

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
  const VIEW = { case: { x0: -320, x1: 320, y0: -215, y1: 215 }, nb: { x0: -330, x1: 330, y0: -252, y1: 252 } };
  const view = { ...VIEW.case };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  // 星空背景：顏色漸層、一點點星雲、會眨眼的星星
  const STARS = Array.from({ length: 150 }, (_, i) => { const r = M.rng(900 + i); return { x: r() * 760 - 380, y: r() * 560 - 280, r: 0.5 + r() * 1.3, w: r() * 6.28 }; });
  function sky(top = '#0b1838', bottom = '#050916') {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const [x, y, r, c] of [[0.2, 0.3, 0.45, 'rgba(120,80,200,.12)'], [0.85, 0.75, 0.4, 'rgba(40,140,200,.10)']]) { const n = ctx.createRadialGradient(cw * x, ch * y, 0, cw * x, ch * y, Math.max(cw, ch) * r); n.addColorStop(0, c); n.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = n; ctx.fillRect(0, 0, cw, ch); }
    world();
  }
  function twinkle(stars, k = 1) { for (const s of stars) { ctx.globalAlpha = (0.45 + 0.4 * Math.sin(time * 1.7 + s.w)) * k; ctx.fillStyle = '#e8f0ff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }

  // ---------- ① 陽光風扇 ----------
  const FAN_X0 = -110, FAN_LINE = 250;
  const fanObj = { shell: { x: 0, v: 0 }, rock: { x: 0, v: 0 } };
  const fanAcc = (kind) => M.accel(kind) * M.FAN_SCALE;   // 畫面單位／秒²
  const fanDone = () => fanObj.shell.x >= FAN_LINE - FAN_X0 - 40;
  let fanWasDone = false;
  function resetFan() { Object.assign(fanObj.shell, { x: 0, v: 0 }); Object.assign(fanObj.rock, { x: 0, v: 0 }); cs.fan = 0; cs.hold = false; fanWasDone = false; cs.note = ''; renderPanel(); }
  function holdSun(on) {
    if (cs.stage !== 'fan') return;
    if (on && !cs.hold) { ac(); setRoar(0.16, 420, 0.4); }
    if (!on && cs.hold) stopRoar();
    cs.hold = on; if (on) cs.note = ''; else if (!fanDone()) cs.note = 'coast';
    updateCase(true);
  }
  let autoBlow = 0;
  function blowFor(sec) { holdSun(true); autoBlow = sec; }
  function stepFan(dt) {
    if (autoBlow > 0) { autoBlow -= dt; if (autoBlow <= 0) holdSun(false); }
    if (cs.hold && !fanDone()) { cs.fan += dt; for (const k of ['shell', 'rock']) fanObj[k].v += fanAcc(k) * dt; }
    for (const k of ['shell', 'rock']) { const o = fanObj[k]; o.x += o.v * dt; if (fanDone()) o.v *= Math.exp(-dt * 3); }
    if (fanDone() && !fanWasDone) { fanWasDone = true; cs.hold = false; autoBlow = 0; stopRoar(); ding(); floatText(T('空殼被推走了！', 'The shell was pushed away!'), 60, -120); renderPanel(); }
    updateCase();
  }
  function drawRock(x, y, s = 1, glow = false) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glow) { const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 34); g.addColorStop(0, 'rgba(255,240,200,.35)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#8a8478'; ctx.beginPath();
    for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, r = 22 + 4 * Math.sin(i * 2.3) + 2 * Math.cos(i * 5.1); ctx.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.9); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a39d90'; ctx.beginPath(); ctx.ellipse(-6, -7, 12, 7, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#6c665c'; for (const [cx, cy, r] of [[8, 4, 4.5], [-10, 8, 3.2], [3, -10, 2.6]]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawShell(x, y, s = 1, ang = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.fillStyle = '#f2f4f7'; ctx.beginPath(); ctx.roundRect(-38, -15, 64, 30, 6); ctx.fill();
    ctx.fillStyle = '#e8743b'; ctx.fillRect(-14, -15, 10, 30);
    ctx.fillStyle = '#c9ced6'; ctx.beginPath(); ctx.moveTo(26, -11); ctx.lineTo(42, -17); ctx.lineTo(42, 17); ctx.lineTo(26, 11); ctx.closePath(); ctx.fill();
    // 切開的一角：裡面是空的
    ctx.fillStyle = '#1d2a44'; ctx.beginPath(); ctx.ellipse(-38, 0, 6, 13, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#9aa3b1'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(-38, 0, 6, 13, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#7fd6e0'; ctx.beginPath(); ctx.arc(10, 0, 4, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawSun(x, y, r, on) {
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * (on ? 2.4 : 1.7));
    g.addColorStop(0, 'rgba(255,236,150,.9)'); g.addColorStop(0.45, 'rgba(255,180,60,.35)'); g.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * (on ? 2.4 : 1.7), 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd35a'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.55, 0, 7); ctx.fill();
    // 笑臉
    ctx.fillStyle = '#7a4300'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.1, r * 0.08, 0, 7); ctx.arc(x + r * 0.3, y - r * 0.1, r * 0.08, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a4300'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y + r * 0.12, r * 0.32, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  const rays = Array.from({ length: 46 }, (_, i) => ({ x: rnd(-220, 330), y: rnd(-180, 180), v: rnd(220, 340), l: rnd(14, 30), i }));
  function drawFan() {
    sky(); twinkle(STARS, 0.7);
    const on = cs.hold && !fanDone();
    // 陽光：一道一道往右吹
    if (on || cs.fan === 0) for (const p of rays) {
      if (on) { p.x += p.v * (1 / 60); if (p.x > 340) { p.x = -200; p.y = rnd(-180, 180); } }
      ctx.strokeStyle = `rgba(255,214,110,${on ? 0.55 : 0.14})`; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.l, p.y); ctx.stroke();
    }
    drawSun(-250, 0, 46 + (on ? 3 * Math.sin(time * 9) : 0), on);
    // 起跑線、終點線
    ctx.setLineDash([6, 8]); ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(FAN_X0, -190); ctx.lineTo(FAN_X0, 190); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,138,61,.75)'; ctx.beginPath(); ctx.moveTo(FAN_LINE, -190); ctx.lineTo(FAN_LINE, 190); ctx.stroke();
    ctx.setLineDash([]);
    label(T('原本的路線', 'Planned path'), FAN_X0, -198, { size: 12, color: '#cfe3f1' });
    label(T('被推離路線！', 'Pushed off course!'), FAN_LINE, -198, { size: 12, color: '#ffb27a' });
    // 兩個嫌疑犯
    const sxp = FAN_X0 + fanObj.shell.x, rxp = FAN_X0 + fanObj.rock.x;
    const wob = on ? Math.sin(time * 20) * 0.04 : 0;
    drawShell(sxp, -78, 1.25, wob);
    drawRock(rxp, 92, 1.05);
    label(T('🚀 空心火箭殼：又大又輕', '🚀 Empty rocket shell: big and light'), Math.max(sxp, -40), -100 - 20 / cam.s, { size: 13 });
    label(T('🪨 實心小石頭：又小又重', '🪨 Solid little rock: small and heavy'), Math.max(rxp, -40), 120 + 30 / cam.s, { size: 13 });
    label(T('像空寶特瓶', 'Like an empty bottle'), sxp, -56 + 10 / cam.s, { size: 11.5, color: '#bcd0e2', weight: 600 });
    label(T('像一顆石頭', 'Like a stone'), rxp, 112 + 10 / cam.s, { size: 11.5, color: '#bcd0e2', weight: 600 });
    // 被推開多遠
    for (const [k, y] of [['shell', -78], ['rock', 92]]) { const d = fanObj[k].x; if (d > 4) { ctx.strokeStyle = 'rgba(255,214,110,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(FAN_X0, y + 30); ctx.lineTo(FAN_X0 + d, y + 30); ctx.stroke(); } }
    if (!cs.hold && cs.fan === 0) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', -236, 34 + t * 14); ctx.globalAlpha = 1; label(T('按住太陽', 'Hold the Sun'), -250, -66, { size: 14, color: '#ffe9a0' }); }
  }

  // ---------- ② 追蹤神祕光點 ----------
  const cur = () => M.CASES[cs.k];
  let caseStars = [];
  function makeStars() {
    const r = M.rng(4242 + cs.k * 31); caseStars = [];
    while (caseStars.length < 70) { const s = { x: r() * 620 - 310, y: r() * 410 - 205, r: 0.8 + r() * 1.6, w: r() * 6.28 }; if (obsAll.every(([x, y]) => Math.hypot(x - s.x, y - s.y) > 26)) caseStars.push(s); }
  }
  function loadCase(k) {
    Object.assign(cs, { stage: 'night', k, n: 0, obs: [], hop: 0, wait: 0, note: '', hint: 0, fresh: false, burst: 0 });
    obsAll = M.observe(M.CASES[k], M.NIGHTS); makeStars();
    renderPanel();
  }
  function startCases() { stopRoar(); loadCase(cs.k); floatText(T('🌙 第 1 晚', '🌙 Night 1'), 0, 150); }
  const dotPos = () => { const p = obsAll[cs.n], q = cs.n ? obsAll[cs.n - 1] : [p[0] - 40, p[1] + 10], h = reduce ? 1 : 1 - (1 - cs.hop) ** 3; return [mix(q[0], p[0], h), mix(q[1], p[1], h)]; };
  const dotLive = () => cs.stage === 'night' && cs.n < M.NIGHTS && cs.wait <= 0;
  function found() {
    if (!dotLive()) return;
    cs.obs.push(obsAll[cs.n]); cs.n++; cs.note = ''; cs.hint = 0; cs.burst = 1;
    pop(640 + cs.n * 70, 0.12);
    if (cs.n < M.NIGHTS) cs.wait = reduce ? 0.4 : 1.1;
    if (M.enough(cs.n) && !M.enough(cs.n - 1)) setTimeout(() => tone('sine', 520, 880, 0.35, 0.08), 200);
    renderPanel();
  }
  function markAt(x, y) {
    if (!dotLive()) return;
    ac();
    const [dx, dy] = dotPos(), tol = Math.max(22, 24 / cam.s);
    if (Math.hypot(x - dx, y - dy) < tol) { found(); return; }
    const star = caseStars.some((s) => Math.hypot(s.x - x, s.y - y) < Math.max(12, 16 / cam.s));
    cs.note = star ? 'star' : 'miss'; tone('square', 240, 170, 0.15, 0.08); renderPanel();
  }
  function hintDot() { if (!dotLive()) return; ac(); cs.hint = 3; tone('sine', 700, 900, 0.2, 0.08); }
  function verdict(kind) {
    if (cs.stage !== 'night' || cs.n < 2) return; ac();
    const res = M.judge(cur(), cs.n, kind);
    if (res === 'right') {
      cs.stage = 'solved'; cs.fresh = !solved.includes(cur().id); cs.verdict = kind;
      if (cs.fresh) { solved.push(cur().id); save('kidsci-minimoon-cases', solved); }
      ding(); boom(0.25); floatText(T('破案！', 'Case solved!'), 0, 140);
    } else { cs.note = res; tone('square', 220, 140, 0.25, 0.14); if (!reduce) shake = 0.22; try { navigator.vibrate?.(60); } catch { /* 沒有震動也沒關係 */ } }
    renderPanel();
  }
  const nextCaseIndex = () => { const k = firstOpen(M.CASES); return k < 0 ? (cs.k + 1) % M.CASES.length : k; };
  function stepCase(dt) {
    cs.hop = Math.min(1, cs.hop + dt / 0.8); cs.hint = Math.max(0, cs.hint - dt); cs.burst = Math.max(0, cs.burst - dt * 1.5);
    if (cs.wait > 0) { cs.wait -= dt; if (cs.wait <= 0) { cs.hop = 0; floatText(T(`🌙 第 ${cs.n + 1} 晚`, `🌙 Night ${cs.n + 1}`), 0, 150); renderPanel(); } }
  }
  function pathLine(c, kind, upto, color, dash) {
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.setLineDash(dash); ctx.lineCap = 'round';
    ctx.beginPath(); for (let d = 0; d <= upto + 1e-6; d += 0.1) { const [x, y] = M.trackPoint(c, kind, d); d ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
  }
  const sunRays = Array.from({ length: 34 }, () => ({ s: rnd(-420, 420), o: rnd(-320, 320), v: rnd(70, 120), l: rnd(10, 20) }));
  function drawNight() {
    const c = cur(), a = (c.sun * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a);
    sky('#0a1534', '#04081a'); twinkle(caseStars);
    // 陽光吹的方向：淡淡的光線
    ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (const p of sunRays) { p.s += p.v * (reduce ? 0 : 1 / 60); if (p.s > 420) p.s = -420; const x = ux * p.s - uy * p.o, y = uy * p.s + ux * p.o; if (Math.abs(x) > 320 || Math.abs(y) > 215) continue; ctx.strokeStyle = 'rgba(255,210,110,.16)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ux * p.l, y + uy * p.l); ctx.stroke(); }
    const k = Math.min(275 / Math.max(1e-6, Math.abs(ux)), 175 / Math.max(1e-6, Math.abs(uy))), spx = -ux * k, spy = -uy * k;
    ctx.font = '30px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('☀️', spx, spy);
    ctx.strokeStyle = 'rgba(255,214,110,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(spx + ux * 22, spy + uy * 22); ctx.lineTo(spx + ux * 58, spy + uy * 58); ctx.stroke();
    ctx.fillStyle = 'rgba(255,214,110,.9)'; ctx.beginPath(); ctx.moveTo(spx + ux * 66, spy + uy * 66); ctx.lineTo(spx + ux * 52 - uy * 7, spy + uy * 52 + ux * 7); ctx.lineTo(spx + ux * 52 + uy * 7, spy + uy * 52 - ux * 7); ctx.fill();
    label(T('陽光從這邊吹', 'Sunlight blows this way'), spx + ux * 30 + (uy > 0 ? 0 : 0), spy + uy * 30 + (uy > 0 ? 26 : -26) * Math.sign(uy || 1) * -1, { size: 12, color: '#ffe3a0' });
    // 兩條預測路線
    const last = M.NIGHTS - 1;
    pathLine(c, 'rock', last, 'rgba(160,220,255,.75)', [2, 7]);
    pathLine(c, 'shell', last, 'rgba(255,150,80,.8)', [10, 8]);
    const [rx, ry] = M.trackPoint(c, 'rock', last), [hx, hy] = M.trackPoint(c, 'shell', last), up = ry < hy;
    label(T('🪨 石頭的路', '🪨 Rock path'), rx, ry + (up ? -18 : 18), { size: 13, color: '#bfe6ff' });
    label(T('🚀 空殼的路', '🚀 Shell path'), hx, hy + (up ? 18 : -18), { size: 13, color: '#ffc49a' });
    const [x0, y0] = M.trackPoint(c, 'rock', 0);
    label(T('出發', 'Start'), x0, y0 + 22, { size: 11.5, color: '#cfe3f1', weight: 600 });
    // 記下來的位置
    cs.obs.forEach(([x, y], i) => {
      ctx.fillStyle = '#ffd75a'; ctx.strokeStyle = '#6b4300'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a2c00'; ctx.font = '800 11px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), x, y + 0.5);
    });
    if (cs.burst > 0 && cs.obs.length) { const [x, y] = cs.obs[cs.obs.length - 1]; ctx.strokeStyle = `rgba(255,215,90,${cs.burst})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 10 + (1 - cs.burst) * 30, 0, 7); ctx.stroke(); }
    // 今晚的神祕光點：一閃一閃、從昨天的位置滑過來
    if (dotLive()) {
      const [x, y] = dotPos(), tw = 0.65 + 0.35 * Math.sin(time * 5);
      if (cs.hop < 1) { const q = cs.n ? obsAll[cs.n - 1] : [x - 40, y + 10]; const g = ctx.createLinearGradient(q[0], q[1], x, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.5)'); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(x, y); ctx.stroke(); }
      const gl = ctx.createRadialGradient(x, y, 0, x, y, 12); gl.addColorStop(0, `rgba(255,255,255,${tw})`); gl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
      if (cs.hint > 0) { ctx.strokeStyle = `rgba(127,224,255,${Math.min(1, cs.hint)})`; ctx.lineWidth = 3; const rr = 18 + 8 * Math.abs(Math.sin(time * 4)); ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.stroke(); }
      if (cs.n === 0 && !cs.note) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI) * 0.9; ctx.font = '36px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', x + 14, y + 30 + t * 10); ctx.globalAlpha = 1; }
    }
    // 望遠鏡的鏡框：四周暗一點
    screen();
    const v = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, cw, ch);
    world();
    label(cs.stage === 'solved' ? T(`破案：${CASE[c.id].name}`, `Solved: ${CASE[c.id].name}`) : T(`🔭 ${CASE[c.id].name}・第 ${Math.min(cs.n + 1, M.NIGHTS)} 晚`, `🔭 ${CASE[c.id].name} · night ${Math.min(cs.n + 1, M.NIGHTS)}`), 0, -198, { size: 15 });
  }
  function drawCase() { if (cs.stage === 'fan') drawFan(); else drawNight(); }

  // ---------- ③ 暫時的鄰居 ----------
  const EC = [70, -15], KM = 1e4;            // 地球在畫面上的位置；1 個畫面單位 = 1 萬公里
  const CLIP = { x0: -188, x1: 328, y0: -250, y1: 198 };
  const TL = { x0: -300, x1: 300, y: 226 };
  const dayX = (d) => mix(TL.x0, TL.x1, d / M.DAYS), xDay = (x) => clamp(((x - TL.x0) / (TL.x1 - TL.x0)) * M.DAYS, 0, M.DAYS);
  const kmXY = ([x, y]) => [EC[0] + x / KM, EC[1] + y / KM];
  const SUN = [-262, -178], SR = 50;
  function fmtDate(day) { const { y, m, d } = M.dateKey(day); return lang ? `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}` : `${y} 年 ${m} 月 ${d} 日`; }
  let lastDay = 0;
  function setDay(d) { nb.day = clamp(d, 0, M.DAYS); nb.note = ''; }
  function play() { ac(); if (nb.day >= M.DAYS - 0.5) nb.day = 0; nb.playing = !nb.playing; nb.note = ''; pop(nb.playing ? 600 : 420, 0.08); renderPanel(); }
  function stepDays(n) { ac(); nb.playing = false; setDay(Math.round(nb.day) + n); pop(500 + n * 6, 0.06); renderPanel(); }
  function press() {
    const m = M.MISSIONS[nb.mi]; if (!m) return; ac(); nb.playing = false;
    const day = Math.round(nb.day);
    if (m.ok(day)) {
      stamps.includes(m.id) || stamps.push(m.id); save('kidsci-minimoon-stamps', stamps);
      nb.fresh = m.id; nb.mi++; nb.flash = 1; ding(); floatText(`${MIS[m.id].ico} ${T('找到了！', 'Found it!')}`, EC[0], -150);
      if (nb.mi >= M.MISSIONS.length) setTimeout(() => boom(0.3), 300);
    } else { nb.note = m.id; tone('square', 230, 150, 0.22, 0.12); if (!reduce) shake = 0.18; }
    renderPanel();
  }
  function stepNb(dt) {
    if (nb.playing) { nb.day += dt * 24; if (nb.day >= M.DAYS) { nb.day = M.DAYS; nb.playing = false; renderPanel(); } }
    const was = M.captured(lastDay), now = M.captured(nb.day);
    if (now && !was && nb.day > lastDay) tone('sine', 330, 660, 0.4, 0.08);
    if (!now && was && nb.day > lastDay) burst('bandpass', 600, 1800, 0.5, 0.12);
    lastDay = nb.day; nb.flash = Math.max(0, nb.flash - dt);
    updateNb();
  }
  function drawEarth(x, y, r) {
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.2, x, y, r);
    g.addColorStop(0, '#7fd0ff'); g.addColorStop(1, '#1f5fb4'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#5cbf6a'; ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.15, r * 0.35, r * 0.22, 0.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + r * 0.35, y + r * 0.3, r * 0.22, r * 0.3, -0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(160,220,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 2, 0, 7); ctx.stroke();
  }
  function drawNb() {
    sky('#0a1430', '#050916'); twinkle(STARS, 0.8);
    const day = nb.day, held = M.captured(day);
    // ---- 主畫面：從地球這邊看 ----
    ctx.save(); ctx.beginPath(); ctx.roundRect(CLIP.x0, CLIP.y0, CLIP.x1 - CLIP.x0, CLIP.y1 - CLIP.y0, 18); ctx.clip();
    // 太陽在左邊很遠的地方
    const sg = ctx.createRadialGradient(CLIP.x0 - 60, EC[1], 10, CLIP.x0 - 60, EC[1], 190); sg.addColorStop(0, 'rgba(255,200,90,.35)'); sg.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = sg; ctx.fillRect(CLIP.x0, CLIP.y0, 260, CLIP.y1 - CLIP.y0);
    // 距離圈：月亮距離的 1、2、5 倍
    for (const k of [2, 5]) { ctx.strokeStyle = 'rgba(200,220,255,.13)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(EC[0], EC[1], (k * M.MOON_KM) / KM, 0, 7); ctx.stroke(); ctx.setLineDash([]); label(T(`月亮距離 ×${k}`, `Moon distance ×${k}`), EC[0] + 0.5 * (k * M.MOON_KM) / KM + 6, EC[1] - 0.866 * (k * M.MOON_KM) / KM - 6, { align: 'left', size: 10.5, color: 'rgba(200,220,255,.55)', weight: 600, outline: 'rgba(8,20,36,.4)' }); }
    ctx.strokeStyle = 'rgba(220,220,230,.35)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(EC[0], EC[1], M.MOON_KM / KM, 0, 7); ctx.stroke();
    // 走過的路
    ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    let prev = null;
    for (let d = 0; d <= day + 0.01; d += 1) {
      const dd = Math.min(d, day), p = kmXY(M.pos(dd));
      if (prev) { ctx.strokeStyle = M.captured(dd) ? 'rgba(255,215,90,.85)' : 'rgba(170,190,220,.55)'; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
      prev = p;
    }
    const [qx, qy] = kmXY(M.pos(day));
    // 地球的引力拉著它
    if (held) { ctx.strokeStyle = `rgba(127,224,255,${0.5 + 0.3 * Math.sin(time * 6)})`; ctx.lineWidth = 2.2; ctx.setLineDash([5, 7]); ctx.lineDashOffset = -time * 20; ctx.beginPath(); ctx.moveTo(EC[0], EC[1]); ctx.lineTo(qx, qy); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; }
    // 月亮、地球
    const ma = (day / 27.3) * Math.PI * 2; ctx.fillStyle = '#d9d6cc'; ctx.beginPath(); ctx.arc(EC[0] + Math.cos(ma) * M.MOON_KM / KM, EC[1] + Math.sin(ma) * M.MOON_KM / KM, 5, 0, 7); ctx.fill();
    drawEarth(EC[0], EC[1], 13);
    // 迷你月亮（畫得比真的大很多）
    const inView = qx > CLIP.x0 + 8 && qx < CLIP.x1 - 8 && qy > CLIP.y0 + 8 && qy < CLIP.y1 - 8;
    if (inView) { drawRock(qx, qy, 0.32, true); label('2026 QQ8', qx, qy - 16, { size: 12, color: held ? '#ffe9a0' : '#dfe8f2' }); }
    ctx.restore();
    if (!inView) {
      const ang = Math.atan2(qy - EC[1], qx - EC[0]), ex = clamp(qx, CLIP.x0 + 22, CLIP.x1 - 22), ey = clamp(qy, CLIP.y0 + 22, CLIP.y1 - 22);
      ctx.fillStyle = '#dfe8f2'; ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-6, -8); ctx.lineTo(-6, 8); ctx.fill(); ctx.restore();
      label(T('迷你月亮在這邊', 'Mini-moon this way'), ex, ey - 18, { size: 11.5, color: '#dfe8f2' });
    }
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(CLIP.x0, CLIP.y0, CLIP.x1 - CLIP.x0, CLIP.y1 - CLIP.y0, 18); ctx.stroke();
    label(T('☀️ ← 太陽在這邊（很遠）', '☀️ ← Sun this way (far)'), CLIP.x0 + 10, CLIP.y0 + 16, { size: 11.5, color: '#ffe3a0', align: 'left' });
    label(T('示意圖，沒有照真實比例', 'Illustration, not to scale'), CLIP.x1 - 10, CLIP.y1 - 12, { size: 10.5, color: 'rgba(198,211,224,.7)', align: 'right', weight: 600 });
    label(T('地球', 'Earth'), EC[0], EC[1] + 24, { size: 12, color: '#bfe6ff' });
    if (held) label(T('地球的引力拉著它', "Earth's gravity holds it"), mix(EC[0], qx, 0.5), mix(EC[1], qy, 0.5) - 12, { size: 11.5, color: '#9fe6ff', weight: 600 });
    // ---- 小地圖：從太陽上面看，同一條跑道 ----
    const ly1 = SUN[1] + SR + 14 / cam.s, ly2 = ly1 + 16 / cam.s;
    ctx.fillStyle = 'rgba(10,22,46,.85)'; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(SUN[0] - 64, SUN[1] - 68, 128, ly2 - SUN[1] + 68 + 14 / cam.s, 14); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(127,224,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(SUN[0], SUN[1], SR, 0, 7); ctx.stroke();
    drawSun(SUN[0], SUN[1], 9, false);
    const th = -Math.PI / 2 + (day / M.YEAR_DAYS) * Math.PI * 2, ex2 = SUN[0] + Math.cos(th) * SR, ey2 = SUN[1] + Math.sin(th) * SR;
    const [px, py] = M.pos(day), X = 25 * SR / 1.496e8, rr = SR + px * X, along = (-py * X) / SR;
    const nx = SUN[0] + Math.cos(th + along) * rr, ny = SUN[1] + Math.sin(th + along) * rr;
    ctx.fillStyle = '#c9c2b4'; ctx.beginPath(); ctx.arc(nx, ny, 3.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#4fa8ff'; ctx.beginPath(); ctx.arc(ex2, ey2, 4.6, 0, 7); ctx.fill();
    label(T('從太陽上面看', 'Seen from above the Sun'), SUN[0], ly1, { size: 11, color: '#cfe3f1', weight: 700 });
    label(T('同一條跑道', 'The same racetrack'), SUN[0], ly2, { size: 11, color: '#ffe9a0', weight: 700 });
    // ---- 時間軸 ----
    ctx.fillStyle = 'rgba(10,22,46,.9)'; ctx.beginPath(); ctx.roundRect(TL.x0 - 22, TL.y - 22, TL.x1 - TL.x0 + 44, 46, 14); ctx.fill();
    ctx.fillStyle = 'rgba(255,215,90,.22)'; ctx.fillRect(dayX(M.CAPTURE), TL.y - 4, dayX(M.ESCAPE) - dayX(M.CAPTURE), 8);
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(TL.x0, TL.y); ctx.lineTo(TL.x1, TL.y); ctx.stroke();
    for (let m = 0; m < 14; m++) {
      const d = (Date.UTC(2026, m, 1) - Date.UTC(2026, 0, 1)) / 864e5; if (d > M.DAYS) break;
      const x = dayX(d); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, TL.y - 4); ctx.lineTo(x, TL.y + 4); ctx.stroke();
      const mm = m % 12 + 1;
      label(m === 12 ? '2027' : lang ? 'JFMAMJJASOND'[mm - 1] : String(mm), x + (dayX(15) - dayX(0)), TL.y + 13, { size: 10, color: m === 12 ? '#ffe9a0' : 'rgba(220,230,245,.7)', weight: 600, outline: 'rgba(8,20,36,.5)' });
    }
    const flags = [];
    for (const id of stamps) flags.push([{ catch: M.CAPTURE, near: M.CLOSEST, far: M.CLOSEST - 0.5 * M.LOOP, bye: M.ESCAPE }[id], MIS[id].ico]);
    if (stamps.includes('near')) flags.push([M.CONFIRM, '📢']);
    for (const [d, ico] of flags) { ctx.font = '15px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ico, dayX(d), TL.y - 13); }
    const kx = dayX(day); ctx.fillStyle = '#ffd75a'; ctx.strokeStyle = '#6b4300'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(kx, TL.y, 10, 0, 7); ctx.fill(); ctx.stroke();
    label(fmtDate(day), kx, TL.y - 32, { size: 13, color: '#fff3d6' });
    if (day === 0 && !nb.playing) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '32px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👈', kx + 34 - t * 14, TL.y - 2); ctx.globalAlpha = 1; }
  }

  // ---------- 版面 ----------
  function caseTalk() {
    const c = cur(), info = CASE[c.id];
    if (cs.stage === 'fan') {
      if (fanDone()) return T('空殼又大又輕，被陽光推得好遠；石頭又小又重，<b>幾乎推不動</b>。科學家就是用這一招，分辨天上的小光點是石頭還是火箭殼！', 'The big, light shell was pushed a long way; the small, heavy rock <b>hardly moved</b>. That is the trick scientists use to tell whether a dot in the sky is a rock or a rocket shell!');
      if (cs.hold) return T('陽光一直吹……就像電風扇吹<b>空寶特瓶</b>和<b>石頭</b>，誰被吹得比較遠？', 'The sunlight keeps blowing… like a fan blowing an <b>empty bottle</b> and a <b>stone</b>. Which goes farther?');
      if (cs.note === 'coast') return T('放開了，可是太空裡沒有空氣擋，被推過的東西會<b>一直滑</b>。再按住太陽吹久一點！', 'You let go, but there is no air in space to stop things, so anything pushed <b>keeps sliding</b>. Hold the Sun a bit longer!');
      return T('先做個實驗！陽光照到東西，會非常輕地<b>推</b>它一下。<b>按住太陽</b>（或下面的按鈕），看看空心的火箭殼和實心的小石頭，誰被推得比較遠？', 'First, an experiment! When sunlight shines on something, it gives it a very gentle <b>push</b>. <b>Hold the Sun</b> (or the button below): which is pushed farther, the empty rocket shell or the solid little rock?');
    }
    if (cs.stage === 'solved') return solved.length >= M.CASES.length ? T('四個案件都破了！陽光推得動的是空殼，推不動的是石頭。接下來去看看真的迷你月亮怎麼<b>被地球抓住、又說再見</b>。', 'All four cases solved! What sunlight can push is a shell, and what it cannot is a rock. Next, see how the real mini-moon <b>gets caught by Earth and then says goodbye</b>.') : T(`破案！它是<b>${L(VERDICT[c.truth][1])}</b>。還有別的案件等你喔。`, `Case solved! It is <b>${L(VERDICT[c.truth][1]).toLowerCase()}</b>. More cases are waiting.`);
    if (cs.note === 'star') return T('那是<b>星星</b>，它每晚都待在同一個地方。要找的是<b>會動</b>、一閃一閃的那一個。', 'That is a <b>star</b>: it stays in the same place every night. Look for the one that <b>moves</b> and twinkles.');
    if (cs.note === 'miss') return T('那裡什麼都沒有喔。找找看<b>一閃一閃、會滑過來</b>的小光點。', 'Nothing there. Look for the little dot that <b>twinkles and slides along</b>.');
    if (cs.note === 'early') return T('<b>證據不夠！</b>前幾晚兩條路線幾乎疊在一起，根本看不出來。<b>再多觀測幾晚</b>，等兩條路分開。科學家不會太早把話說死！', '<b>Not enough evidence!</b> For the first few nights the two paths almost overlap, so you cannot tell yet. <b>Watch a few more nights</b> until they separate. Scientists never decide too soon!');
    if (cs.note === 'wrong') return T('<b>再看清楚！</b>黃色的觀測點比較靠近哪一條路線？藍色是石頭的路，橘色是空殼的路。', '<b>Look again!</b> Which path are the yellow marks closer to? Blue is the rock path, orange is the shell path.');
    if (cs.n === 0) return `${L(info.intro)} ${T('在星星中間找出那個<b>會動的小光點</b>，點它一下！', 'Find the <b>moving dot</b> among the stars and tap it!')}`;
    if (cs.wait > 0) return T('記下來了！等下一晚，看它跑到哪裡……', 'Marked! Wait for the next night to see where it goes…');
    if (cs.n >= M.NIGHTS) return T('七晚都看完了，<b>該判決了</b>！黃色的點跟著哪一條路走？', 'All seven nights watched. <b>Time to decide!</b> Which path do the yellow marks follow?');
    if (!M.enough(cs.n)) return T(`第 ${cs.n} 晚記下來了。兩條路線現在還<b>靠得很近</b>，再多看幾晚！`, `Night ${cs.n} is marked. The two paths are still <b>very close together</b>, so keep watching!`);
    return T('兩條路線<b>分開了</b>！黃色的點比較靠近<b>石頭的路</b>還是<b>空殼的路</b>？想好了就判決，也可以再多看幾晚。', 'The two paths <b>have separated</b>! Are the yellow marks closer to the <b>rock path</b> or the <b>shell path</b>? Decide when you are sure, or watch more nights.');
  }
  function nbTalk() {
    const m = M.MISSIONS[nb.mi], day = Math.round(nb.day), dist = M.distKm(day), ratio = dist / M.MOON_KM;
    if (!m) return T(`四個任務都完成了！2026 QQ8 繞太陽一圈大約 <b>${M.PERIOD_DAYS} 天</b>，跟地球的一年差不多，像在同一條跑道跑步的鄰居。${M.PREV_PASS} 年經過時沒被抓住；下一次靠近是 <b>${M.NEXT_PASS} 年</b>。`, `All four missions done! 2026 QQ8 takes about <b>${M.PERIOD_DAYS} days</b> to go round the Sun, almost the same as Earth's year, like a neighbour running on the same track. It was not caught when it passed in ${M.PREV_PASS}; next time it comes near is <b>${M.NEXT_PASS}</b>.`);
    if (nb.fresh && nb.flash > 0) return L(MIS[nb.fresh].got);
    if (nb.note === 'catch') return day < M.CAPTURE ? T('還沒被抓住喔，它還在遠遠的地方跑。<b>往後</b>一點。', 'Not caught yet: it is still far away. Go a bit <b>later</b>.') : T('它早就在繞圈了。<b>往回</b>找發光虛線<b>剛出現</b>的時候。', 'It has been looping for a while. Go <b>back</b> to when the glowing dashed line <b>first appears</b>.');
    if (nb.note === 'near') return dist < 0.95e6 ? T(`這次也很近（${fmt(dist / 1e4)} 萬公里），可是還有<b>更近</b>的一次喔！`, `That is close too (${fmt(dist / 1e3)} thousand km), but there is an even <b>closer</b> time!`) : T('看「離地球」的數字，還可以<b>更近</b>。', 'Watch the distance: it can get <b>closer</b>.');
    if (nb.note === 'far') return !M.captured(day) ? T('這時候地球<b>沒有拉著它</b>（沒有發光的虛線）。', 'Right now Earth is <b>not holding it</b> (no glowing dashed line).') : T(`現在只有月亮距離的 ${ratio.toFixed(1)} 倍，<b>還不夠遠</b>。`, `Right now it is only ${ratio.toFixed(1)} times the Moon's distance, <b>not far enough</b>.`);
    if (nb.note === 'bye') return day <= M.ESCAPE ? T('它<b>還被地球拉著</b>呢！往後找虛線消失的時候。', 'It is <b>still held by Earth</b>! Go later and find when the dashed line disappears.') : T('它早就跑遠了，<b>往回</b>找虛線<b>剛消失</b>的時候。', 'It left long ago. Go <b>back</b> to when the dashed line <b>just disappears</b>.');
    if (nb.fresh && nb.mi < M.MISSIONS.length) return `${L(MIS[nb.fresh].got)}<br>${L(MIS[m.id].ask)}`;
    return L(MIS[m.id].ask);
  }
  function ladder() {
    const rows = [[T('👁️ 眼睛看得到最暗的星星', '👁️ Faintest star your eyes can see'), M.NAKED_EYE, ''], [T('🌑 迷你月亮最亮時', '🌑 Mini-moon at its brightest'), M.MAG_FOUND, T(`比左邊暗大約 ${fmt(M.brighter(M.NAKED_EYE, M.MAG_FOUND) / 1e4)} 萬倍`, `about ${fmt(Math.round(M.brighter(M.NAKED_EYE, M.MAG_FOUND) / 1e4) * 1e4)} times fainter`)], [T('🌘 10、11 月的迷你月亮', '🌘 Mini-moon in Oct–Nov'), M.MAG_LATE, T(`又暗了 ${fmt(M.brighter(M.MAG_FOUND, M.MAG_LATE))} 倍`, `another ${fmt(M.brighter(M.MAG_FOUND, M.MAG_LATE))} times fainter`)]];
    return `<div class="ladder"><h4>${T('星等：數字越大越暗', 'Magnitude: bigger numbers are fainter')}</h4>${rows.map(([t, m, note]) => `<p><span>${t}</span><b>${T(`大約 ${m} 等`, `about ${m}`)}</b><i class="bar"><em style="width:${(m / 26) * 100}%;opacity:${1.1 - m / 26}"></em></i>${note ? `<small>${note}</small>` : ''}</p>`).join('')}<p class="foot">${T('每差 5 等，亮度差 100 倍。家裡的望遠鏡看不到它，要用大望遠鏡才拍得到。', 'Every 5 magnitudes is 100 times in brightness. A home telescope cannot see it; it takes a big telescope.')}</p></div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'case') {
      const c = cur(), info = CASE[c.id], all = solved.length >= M.CASES.length;
      let body = '';
      if (cs.stage === 'fan') {
        body = fanDone() ? `<button class="cta" id="start" type="button">🔭 ${T('開始辦案：追蹤神祕光點', 'Start the case: track the mystery dot')}</button><button class="ghost" id="refan" type="button">⟲ ${T('再吹一次', 'Blow again')}</button>`
          : `<button class="cta hold" id="sun" type="button" aria-pressed="${cs.hold}">☀️ ${T('按住：讓陽光吹', 'Hold: let the sunlight blow')}</button>`;
        body += `<div class="meters"><div class="meter"><span>🚀 ${T('空殼被推開', 'Shell pushed')}</span><b id="m-shell"></b><span class="bar"><i id="m-shellbar"></i></span></div><div class="meter"><span>🪨 ${T('石頭被推開', 'Rock pushed')}</span><b id="m-rock"></b><span class="bar"><i id="m-rockbar"></i></span></div></div>`;
      } else {
        body = `<p class="case">📁 ${T(`案件 ${cs.k + 1}`, `Case ${cs.k + 1}`)}：${info.name}｜${L(info.when)}</p>`;
        if (cs.stage === 'night') {
          body += `<div class="meters"><div class="meter"><span>🌙 ${T('觀測了幾晚', 'Nights watched')}</span><b id="m-night"></b><span class="bar"><i id="m-nightbar"></i></span></div><div class="meter"><span>🔎 ${T('證據夠不夠', 'Evidence')}</span><b id="m-ev"></b><span class="bar"><i id="m-evbar"></i></span></div></div>
            <div class="verdict" role="group" aria-label="${T('判決', 'Verdict')}">${['rock', 'shell'].map((k) => `<button type="button" class="cta v-${k}" id="v-${k}" ${cs.n < 2 ? 'disabled' : ''}>${VERDICT[k][0]} ${L(VERDICT[k][1])}</button>`).join('')}</div>
            <div class="pair"><button class="ghost" id="hint" type="button" ${dotLive() ? '' : 'disabled'}>🔍 ${T('找不到光點？', "Can't find the dot?")}</button><button class="ghost" id="mark" type="button" ${dotLive() ? '' : 'disabled'}>📍 ${T('標出光點', 'Mark the dot')}</button></div>`;
        } else {
          body += `<div class="result"><div class="head"><span class="big">${VERDICT[c.truth][0]}</span><h3>${info.name}：${L(VERDICT[c.truth][1])}${cs.fresh ? `<span class="new">${T('破案！', 'Solved!')}</span>` : ''}<small>${L(info.when)}</small></h3></div><p class="real">📍 ${L(info.fact)}</p></div>
            ${all ? `<button class="cta next" id="go-nb" type="button">${T('下一步：看迷你月亮被抓住、說再見 →', 'Next: watch the mini-moon get caught and say goodbye →')}</button><button class="ghost" id="next-case" type="button">⟲ ${T('再辦一次案件', 'Do a case again')}</button>` : `<button class="cta" id="next-case" type="button">📁 ${T('下一個案件', 'Next case')}</button>`}`;
        }
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${caseTalk()}</p></div>
        ${body}
        <div class="dex"><h3>${T('破案檔案', 'Case files')}<span>${solved.length} / ${M.CASES.length}</span></h3>
          <div class="row four">${M.CASES.map((cc, i) => { const got = solved.includes(cc.id); return `<button type="button" data-case="${i}" class="${got ? 'got' : 'locked'}${cs.fresh && cs.stage === 'solved' && i === cs.k ? ' fresh' : ''}${cs.stage !== 'fan' && i === cs.k ? ' on' : ''}" ${cs.stage === 'fan' ? 'disabled' : ''}><span class="big">${got ? VERDICT[cc.truth][0] : '📁'}</span><span>${CASE[cc.id].name}</span></button>`; }).join('')}</div>
          <p class="dex-hint">${T('望遠鏡畫面和路線是為了遊戲畫的；四個案件和它們的結局是真的。', 'The telescope views and paths are drawn for the game; the four cases and how they ended are real.')}</p></div>`;
      const sun = $('#sun');
      if (sun) {
        sun.onpointerdown = (e) => { e.preventDefault(); cs.pressed = true; holdSun(true); sun.setPointerCapture?.(e.pointerId); };
        sun.onpointerup = sun.onpointercancel = sun.onlostpointercapture = () => { if (cs.pressed) { cs.pressed = false; holdSun(false); } };
        sun.onclick = (e) => { if (e.detail === 0) blowFor(1.2); };   // 鍵盤：按一下吹 1.2 秒
        sun.oncontextmenu = (e) => e.preventDefault();
      }
      $('#start')?.addEventListener('click', startCases);
      $('#refan')?.addEventListener('click', resetFan);
      $('#v-rock')?.addEventListener('click', () => verdict('rock'));
      $('#v-shell')?.addEventListener('click', () => verdict('shell'));
      $('#hint')?.addEventListener('click', hintDot);
      $('#mark')?.addEventListener('click', () => { ac(); found(); });
      $('#next-case')?.addEventListener('click', () => { loadCase(nextCaseIndex()); floatText(T('🌙 第 1 晚', '🌙 Night 1'), 0, 150); });
      $('#go-nb')?.addEventListener('click', () => setTab('nb'));
      panel.querySelectorAll('[data-case]').forEach((b) => { b.onclick = () => { if (cs.stage !== 'fan') { ac(); loadCase(+b.dataset.case); pop(520, 0.08); } }; });
      caseKey = ''; updateCase(true);
      canvas?.setAttribute('aria-label', cs.stage === 'fan' ? T('陽光風扇：左邊是太陽，右邊是空心火箭殼和實心小石頭。按住太陽，陽光會把它們往右推。', 'Sunlight fan: the Sun on the left, an empty rocket shell and a solid rock on the right. Hold the Sun and sunlight pushes them to the right.') : T(`望遠鏡畫面：星星中間有一個會動的小光點，還有兩條預測路線（石頭的路和空殼的路）。已經記下 ${cs.n} 晚的位置。`, `Telescope view: a moving dot among the stars, with two predicted paths (rock and shell). ${cs.n} nights marked so far.`));
    } else {
      const all = nb.mi >= M.MISSIONS.length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${nbTalk()}</p></div>
        <div class="timebar" role="group" aria-label="${T('時間', 'Time')}"><button type="button" class="ghost" id="back" aria-label="${T('往回 7 天', '7 days back')}">⏪ 7${T('天', 'd')}</button><button type="button" class="ghost play" id="play" aria-pressed="${nb.playing}">${nb.playing ? `⏸ ${T('暫停', 'Pause')}` : `▶ ${T('播放', 'Play')}`}</button><button type="button" class="ghost" id="fwd" aria-label="${T('往後 7 天', '7 days on')}">7${T('天', 'd')} ⏩</button></div>
        ${all ? '' : `<button class="cta" id="now" type="button">📌 ${T('就是這時候！', 'Right now!')}</button>`}
        <div class="meters"><div class="meter"><span>📅 ${T('日期', 'Date')}</span><b id="m-date"></b></div><div class="meter"><span>📏 ${T('離地球', 'From Earth')}</span><b id="m-dist"></b><small id="m-ratio"></small></div><div class="meter wide" id="m-state"></div></div>
        ${all ? `<div class="result"><div class="head"><span class="big">🌑</span><h3>${T('暫時的鄰居', 'A temporary neighbour')}<small>2026 QQ8・${T('2026 年 4 月到 12 月左右', 'about April to December 2026')}</small></h3></div>${ladder()}</div>` : ''}
        <div class="dex"><h3>${T('任務印章', 'Mission stamps')}<span>${stamps.length} / ${M.MISSIONS.length}</span></h3>
          <div class="row four">${M.MISSIONS.map((m) => `<div class="${stamps.includes(m.id) ? 'got' : 'locked'}${nb.fresh === m.id && nb.flash > 0 ? ' fresh' : ''}"><span class="big">${stamps.includes(m.id) ? MIS[m.id].ico : '❔'}</span><span>${L(MIS[m.id].name)}</span></div>`).join('')}</div>
          <p class="dex-hint">${T('路線是示意圖，只照節目和新聞說的日期和距離畫出來。', 'The path is an illustration drawn only through the dates and distances in the episode and news reports.')}</p></div>`;
      $('#back').onclick = () => stepDays(-7);
      $('#fwd').onclick = () => stepDays(7);
      $('#play').onclick = play;
      $('#now')?.addEventListener('click', press);
      nbKey = ''; updateNb();
      canvas?.setAttribute('aria-label', T('從地球這邊看的圖：地球在中間，月亮繞著地球，迷你月亮從遠方跑來、被地球拉住繞圈、再離開。左上角是從太陽上面看的跑道，下面是時間軸。', 'View from Earth: Earth in the middle with the Moon around it; the mini-moon arrives, is held by Earth and loops around, then leaves. Top left is the racetrack seen from above the Sun; the timeline is at the bottom.'));
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let caseKey = '';
  function updateCase(force) {
    if (tab !== 'case' || cs.stage !== 'fan' || !$('#m-shell')) {
      if (tab === 'case' && cs.stage === 'night' && $('#m-night')) {
        const key = `${cs.n}|${cs.note}`; if (key === caseKey && !force) return; caseKey = key;
        $('#m-night').innerHTML = `${cs.n} <small>/ ${M.NIGHTS}</small>`; $('#m-nightbar').style.width = `${(cs.n / M.NIGHTS) * 100}%`;
        const ev = cs.n ? clamp(M.separation(cs.n - 1) / (3 * M.NOISE), 0, 1) : 0, ok = M.enough(cs.n);
        $('#m-ev').textContent = ok ? T('夠了！', 'Enough!') : cs.n < 2 ? T('還看不出來', 'Too soon') : T('還不夠', 'Not yet');
        $('#m-evbar').style.width = `${ev * 100}%`; $('#m-evbar').style.background = ok ? 'linear-gradient(90deg,#7dffb0,#c6ffd9)' : '';
      }
      return;
    }
    const s = Math.round(fanObj.shell.x), r = Math.round(fanObj.rock.x * 10) / 10, key = `${s}|${r}|${cs.hold}`;
    if (key === caseKey && !force) return; caseKey = key;
    const full = FAN_LINE - FAN_X0;
    $('#m-shell').innerHTML = `${Math.round(Math.min(100, (fanObj.shell.x / full) * 100))} <small>${T('步', 'steps')}</small>`;
    $('#m-rock').innerHTML = `${Math.round(Math.min(100, (fanObj.rock.x / full) * 100))} <small>${T('步', 'steps')}</small>`;
    $('#m-shellbar').style.width = `${Math.min(100, (fanObj.shell.x / full) * 100)}%`;
    $('#m-rockbar').style.width = `${Math.min(100, (fanObj.rock.x / full) * 100)}%`;
    const sun = $('#sun'); if (sun) { sun.setAttribute('aria-pressed', cs.hold); sun.classList.toggle('on', cs.hold); }
    const talk = caseTalk(); if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
  }
  let nbKey = '';
  function updateNb() {
    if (tab !== 'nb' || !$('#m-date')) return;
    const day = Math.round(nb.day), key = `${day}|${nb.playing}|${nb.note}|${nb.flash > 0}`;
    if (key === nbKey) return; nbKey = key;
    const dist = M.distKm(day), held = M.captured(day);
    $('#m-date').textContent = fmtDate(day);
    $('#m-dist').innerHTML = lang ? `${fmt(dist / 1e3)} <small>thousand km</small>` : `${fmt(dist / 1e4)} <small>萬公里</small>`;
    $('#m-ratio').textContent = T(`月亮距離的 ${(dist / M.MOON_KM).toFixed(1)} 倍`, `${(dist / M.MOON_KM).toFixed(1)} × the Moon's distance`);
    $('#m-state').innerHTML = held ? `🤝 <b>${T('被地球的引力拉著，繞著地球轉', "Held by Earth's gravity, looping around Earth")}</b>` : day < M.CAPTURE ? `🏃 <b>${T('自己繞太陽，正在靠近地球', 'Circling the Sun on its own, getting closer to Earth')}</b>` : `👋 <b>${T('掙脫了！回去繞太陽', 'Broke free! Back to circling the Sun')}</b>`;
    $('#m-state').classList.toggle('held', held);
    const p = $('#play'); if (p) { p.innerHTML = nb.playing ? `⏸ ${T('暫停', 'Pause')}` : `▶ ${T('播放', 'Play')}`; p.setAttribute('aria-pressed', nb.playing); }
    const talk = nbTalk(); if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
  }
  const noteText = () => (tab === 'case' ? (cs.stage === 'fan' ? T('示意圖：推力放大很多倍才看得到', 'Illustration: the push is hugely enlarged') : T('示意圖：路線是遊戲設定', 'Illustration: paths are game settings')) : '');
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); cs.hold = false; nb.playing = false; $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'case' ? 'manipulation' : 'pan-y';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };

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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('地球偷偷多了一顆月亮', 'Earth secretly gained a moon')}</p>
          <h1>${T('迷你月亮偵探：<em>石頭</em>還是<em>火箭殼</em>？', 'Mini-moon detective: <em>rock</em> or <em>rocket</em>?')}</h1>
          <p class="sub">${T('用陽光的推力破案，再看它被地球抓住、繞圈圈、十二月說再見。', 'Crack the case with the push of sunlight, then watch it get caught by Earth, loop around and say goodbye in December.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="case" aria-selected="${tab === 'case'}"><span class="n">1</span><span class="t">🔭 ${T('石頭還是火箭殼？', 'Rock or rocket?')}<small>${T('陽光風扇和四個案件', 'A sunlight fan and four cases')}</small></span></button>
          <button type="button" role="tab" data-tab="nb" aria-selected="${tab === 'nb'}"><span class="n">2</span><span class="t">🌑 ${T('暫時的鄰居', 'Temporary neighbour')}<small>${T('被抓住、繞圈、說再見', 'Caught, looping, goodbye')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('望遠鏡和地球旁邊的太空', 'Telescope and the space around Earth')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="note"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('迷你月亮的三個祕密', 'Three mini-moon secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🧍</div><h3>${T('只有一個大人那麼高', 'Only as tall as a grown-up')}</h3><p>${T(`2026 QQ8 的直徑大約只有 ${M.SIZE_M[0]} 到 ${M.SIZE_M[1]} 公尺。我們的月亮直徑大約 ${fmt(M.MOON_DIAM_KM)} 公里，比它寬了一百萬倍以上！`, `2026 QQ8 is only about ${M.SIZE_M[0]} to ${M.SIZE_M[1]} metres across. Our Moon is about ${fmt(M.MOON_DIAM_KM)} km across, over a million times wider!`)}</p></article>
            <article><div class="ico">☀️</div><h3>${T('陽光會推東西', 'Sunlight pushes things')}</h3><p>${T('陽光照到東西會有非常小的推力，叫「太陽輻射壓」。太空裡沒有空氣擋，一直推、推好幾個月，又大又輕的火箭殼就會被推離路線，實心的石頭幾乎推不動。', 'Sunlight gives a very tiny push to whatever it shines on, called solar radiation pressure. With no air in space to stop it, months of pushing send a big, light rocket shell off course, while a solid rock barely moves.')}</p></article>
            <article><div class="ico">🌠</div><h3>${T('掉下來也只是流星', 'If it fell, just a meteor')}</h3><p>${T('它這麼小，就算掉進大氣層也會在空中燒光，最多變成一顆很亮的流星，不會撞到地面。', 'It is so small that even if it fell into the atmosphere it would burn up in the air, at most making a bright meteor, and would not hit the ground.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：匈牙利天文學家發現的小光點、六個國家的接力追蹤、被抓包的假月亮火箭殼，還有迷你月亮家族。', 'This experiment game goes with this episode of Science Good Listen: a dot spotted by a Hungarian astronomer, a relay of telescopes in six countries, a fake moon caught out as a rocket shell and the mini-moon family.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的月亮島聽故事', 'Listen on Moon Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); $('#note').textContent = noteText();
    canvas.style.touchAction = tab === 'case' ? 'manipulation' : 'pan-y';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let drag = null;
    canvas.oncontextmenu = (e) => e.preventDefault();
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'case') {
        if (cs.stage === 'fan') { if (!fanDone()) { cs.pressed = true; holdSun(true); canvas.setPointerCapture(e.pointerId); } }
        else markAt(x, y);
      } else {
        ac(); nb.playing = false;
        if (y > TL.y - 30) { setDay(xDay(x)); drag = { tl: true }; } else drag = { x0: x, d0: nb.day };
        canvas.setPointerCapture(e.pointerId); renderPanel();
      }
    };
    canvas.onpointermove = (e) => {
      if (!drag || tab !== 'nb') return; const [x] = toWorld(e);
      setDay(drag.tl ? xDay(x) : drag.d0 + ((x - drag.x0) / (TL.x1 - TL.x0)) * M.DAYS);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; if (cs.pressed) { cs.pressed = false; holdSun(false); } };
    canvas.onkeydown = (e) => {
      if (tab === 'case') { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (cs.stage === 'fan') blowFor(1.2); else { ac(); found(); } } return; }
      const step = e.shiftKey ? 7 : 1;
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepDays(-step); } else if (e.key === 'ArrowRight') { e.preventDefault(); stepDays(step); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      const nt = noteText(); if ($('#note') && $('#note').textContent !== nt) $('#note').textContent = nt;
      if (tab === 'case') { if (cs.stage === 'fan') stepFan(dt); else stepCase(dt); drawCase(); } else { stepNb(dt); drawNb(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  makeStars();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__minimoon = { cs, nb, M, fanObj, holdSun, blowFor, resetFan, startCases, loadCase, found, markAt, dotPos, hintDot, verdict, setTab, setDay, play, press, stepDays, get solved() { return solved; }, get stamps() { return stamps; }, get cam() { return cam; } };
})();
