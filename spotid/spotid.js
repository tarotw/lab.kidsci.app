'use strict';
// 鯨鯊偵探：把照片轉一轉對上斑點（照片偵探），再把牠出現過的地方連起來（旅行地圖）。規則和數字來自 spotid-model.js。
(() => {
  const C = window.CONFIG, M = window.SpotidModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'match';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 狀態 ----------
  const USER_SIZES = [0.8, 1, 1.25];
  const NEWNAMES = [['波波', 'Bubbles'], ['小宇', 'Cosmo'], ['糖糖', 'Sugar']];
  let solved = load('kidsci-spotid-cases', []).filter((k) => Number.isInteger(k) && k >= 0 && k < M.CASES.length);
  let newName = load('kidsci-spotid-newname', null); if (!(newName in NEWNAMES)) newName = null;
  let trips = load('kidsci-spotid-journeys', []).filter((id) => M.journey(id));
  const db = () => (newName === null ? M.DATABASE : [...M.DATABASE, 'ws7']);
  const nameOf = (id) => (id === 'ws7' ? (newName === null ? ['新面孔', 'Newcomer'] : NEWNAMES[newName]) : M.shark(id).name);
  const mt = { k: 0, photo: [], cand: null, angle: 0, size: 1, hold: 0, stage: 'play', note: '', tried: [], best: null, spinTo: null, moved: false, fresh: false };
  const jr = { id: 'ws1', next: 0, anim: null, note: '', fresh: false };
  const FACTS = [
    ['照片轉了方向沒關係：斑點和斑點之間的相對位置不會變，轉回來就對得上。', 'A turned photo is no problem: the spots keep their positions relative to each other, so turning it back lines them up.'],
    ['拍得近，斑點看起來比較大、離得比較開；可是整張圖只是一起放大，形狀沒有變。', 'Up close the spots look bigger and farther apart, but the whole picture has only been enlarged. Its shape has not changed.'],
    ['科學家約好都拍左邊胸鰭上方、鰓後面那一塊，因為鯨鯊左右兩邊的斑點不一樣。', 'Scientists agree to photograph the patch behind the gills above the left fin, because the two sides of a whale shark have different spots.'],
    ['資料庫就是這樣一隻一隻長大的：全世界的潛水客已經幫忙登記了好幾千隻鯨鯊。', 'This is how the database grows, one shark at a time: divers around the world have helped register thousands of whale sharks.'],
    ['照片糊了、少了幾顆斑點，剩下的還是對得上。可是太糊、太斜的照片電腦也會認錯，所以最後都要請研究人員再看一次。', 'A blurry photo with a few spots missing can still be matched. But very blurry or tilted photos can fool the computer, so a researcher always checks at the end.'],
  ];
  const TRIP_FACTS = {
    ws1: ['同一隻鯨鯊會在不同國家的海裡被拍到，所以保護鯨鯊要好幾個國家一起合作。', 'The same whale shark is photographed in the seas of different countries, so protecting whale sharks takes many countries working together.'],
    ws4: ['鯨鯊會在固定的季節，回到浮游生物特別多的海域「聚餐」，潛水客就是在那裡拍到牠們。', 'In certain seasons whale sharks return to seas rich in plankton to feast, and that is where divers photograph them.'],
    ws5: [`這條路線是照一隻真的鯨鯊「安妮」畫的：2011 年科學家在巴拿馬幫牠裝上衛星追蹤器，${M.ANNE_DAYS} 天後牠游到馬里亞納海溝附近，實際游的路大約 ${M.ANNE_KM.toLocaleString('zh-TW')} 公里，是目前紀錄到最遠的鯨鯊旅行。`, `This route follows a real whale shark called Anne: scientists in Panama fitted her with a satellite tag in 2011, and ${M.ANNE_DAYS} days later she was near the Mariana Trench. Her actual path was about ${M.ANNE_KM.toLocaleString('en-US')} km, the longest whale shark journey recorded so far.`],
  };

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
  const VIEW = { match: { x0: -230, x1: 230, y0: -212, y1: 216 }, map: { x0: -292, x1: 292, y0: -168, y1: 168 } };
  const view = { ...VIEW.match };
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
  function sea() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#2389c9'); g.addColorStop(1, '#0c3a70');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }

  // ---------- 照片偵探 ----------
  const CX = 0, CY = 10, R = 168, U = 126;
  const usize = () => USER_SIZES[mt.size];
  const curCase = () => M.CASES[mt.k];
  function loadCase(k) {
    const c = M.CASES[k];
    Object.assign(mt, { k, photo: M.photo(c.shark, c), cand: null, angle: 0, size: 1, hold: 0, stage: 'play', note: '', tried: [], best: null, spinTo: null, moved: false, fresh: false });
    renderPanel();
  }
  const nextCase = () => { const k = M.CASES.findIndex((_, i) => !solved.includes(i)); return k < 0 ? (mt.k + 1) % M.CASES.length : k; };
  const refit = () => { mt.best = mt.cand ? M.bestAngle(mt.photo, mt.cand, usize()) : null; mt.hold = 0; };
  function pick(id) { if (mt.stage !== 'play') return; ac(); mt.cand = id; mt.note = ''; refit(); pop(500, 0.08); renderPanel(); }
  function setSize(i) { if (mt.stage !== 'play') return; ac(); mt.size = i; mt.note = ''; refit(); pop(420 + i * 90, 0.08); renderPanel(); }
  function turn(d) { if (mt.stage !== 'play') return; mt.angle = wrap(mt.angle + d); mt.spinTo = null; mt.moved = true; }
  function hint() {
    if (mt.stage !== 'play') return; ac();
    if (!mt.cand) { mt.note = 'pick'; renderPanel(); return; }
    if (mt.best.score >= M.MATCH) { mt.spinTo = mt.best.angle; mt.note = ''; mt.moved = true; tone('sine', 400, 760, 0.5, 0.1); } else { mt.note = 'nofit'; tone('sine', 300, 220, 0.2, 0.1); }
    renderPanel();
  }
  function declareNew() {
    if (mt.stage !== 'play') return; ac();
    if (M.inDatabase(mt.photo, db())) { mt.note = 'indb'; tone('square', 220, 150, 0.2, 0.12); if (!reduce) shake = 0.15; } else { mt.stage = 'name'; ding(); floatText(T('新面孔！', 'A newcomer!'), CX, CY - 150); }
    renderPanel();
  }
  function nameIt(i) { if (mt.stage !== 'name') return; ac(); newName = i; save('kidsci-spotid-newname', i); win(); }
  function win() {
    mt.stage = 'matched'; mt.fresh = !solved.includes(mt.k);
    if (mt.fresh) { solved.push(mt.k); save('kidsci-spotid-cases', solved); }
    ding(); floatText(T('對上了！', 'Matched!'), CX, CY - 150); renderPanel();
  }
  function stepMatch(dt) {
    if (mt.spinTo !== null) { const d = wrap(mt.spinTo - mt.angle); mt.angle = wrap(mt.angle + d * Math.min(1, dt * 6)); if (Math.abs(d) < 0.004) { mt.angle = mt.spinTo; mt.spinTo = null; } }
    if (mt.stage === 'play' && mt.cand) {
      const sc = M.score(mt.photo, mt.cand, mt.angle, usize());
      mt.hold = sc >= M.MATCH ? mt.hold + dt : 0;
      if (mt.hold > 0.45) win();
    }
    updateMatch();
  }
  function drawMatch() {
    sea();
    const c = curCase(), size = usize(), cand = mt.cand && M.shark(mt.cand);
    // 比對台
    ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, R, 0, 7); ctx.clip();
    const g = ctx.createRadialGradient(CX, CY - 40, 20, CX, CY, R); g.addColorStop(0, '#41688b'); g.addColorStop(1, '#2a4865'); ctx.fillStyle = g; ctx.fillRect(CX - R, CY - R, R * 2, R * 2);
    // 照片上淡淡的條紋會跟著照片轉，看得出現在轉到哪裡
    ctx.save(); ctx.translate(CX, CY); ctx.rotate(c.rot + mt.angle); ctx.strokeStyle = 'rgba(226,238,246,.12)'; ctx.lineWidth = 3; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 34 * size, -300); ctx.lineTo(i * 34 * size, 300); ctx.stroke(); } ctx.restore();
    // 資料庫的斑點：藍色圈圈
    if (cand) { ctx.strokeStyle = '#7fe0ff'; ctx.lineWidth = 2.6; for (const p of cand.spots) { ctx.beginPath(); ctx.arc(CX + p.x * U, CY + p.y * U, p.r * U + 5, 0, 7); ctx.stroke(); } }
    // 照片的斑點：白色，對上了變綠色
    const hit = cand ? M.hits(mt.photo, mt.cand, mt.angle, size) : [];
    if (c.drop) ctx.filter = 'blur(1.3px)';
    M.placed(mt.photo, mt.angle, size).forEach((p, i) => { ctx.fillStyle = hit[i] ? '#7dffb0' : 'rgba(240,246,250,.94)'; ctx.beginPath(); ctx.arc(CX + p.x * U, CY + p.y * U, p.r * U, 0, 7); ctx.fill(); });
    ctx.filter = 'none';
    ctx.restore();
    const n = hit.filter(Boolean).length, ok = cand && n / hit.length >= M.MATCH;
    ctx.strokeStyle = ok ? '#7dffb0' : '#ffffff66'; ctx.lineWidth = ok ? 6 : 4; ctx.beginPath(); ctx.arc(CX, CY, R, 0, 7); ctx.stroke();
    // 轉盤上的把手
    if (mt.stage === 'play') { const a = c.rot + mt.angle - Math.PI / 2, kx = CX + Math.cos(a) * R, ky = CY + Math.sin(a) * R; ctx.fillStyle = '#ffd75a'; ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(kx, ky, 15, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a3500'; ctx.font = '700 18px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('↻', kx, ky + 1); }
    label(cand ? T(`對上 ${n} / ${hit.length} 顆`, `${n} of ${hit.length} spots match`) : T('先選一隻鯨鯊來比對', 'Choose a shark to compare'), CX, CY - R - 18, { size: 16, color: ok ? '#7dffb0' : '#ffffff' });
    label(T('○ 藍圈：資料庫　● 白點：你的照片', '○ Blue rings: database   ● White dots: your photo'), CX, CY + R + 20, { size: 12.5, color: '#cfe3f1' });
    if (mt.stage === 'play' && !mt.moved && cand) { const t = (time * 0.7) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', CX + Math.cos(t * 1.6 - 0.8) * 110, CY + Math.sin(t * 1.6 - 0.8) * 110); ctx.globalAlpha = 1; }
  }
  function thumb(cv, id) {
    const c = cv.getContext('2d'), s = cv.width, u = s * 0.44;
    c.fillStyle = '#35587a'; c.fillRect(0, 0, s, s); c.fillStyle = '#e6f0f6';
    for (const p of M.shark(id).spots) { c.beginPath(); c.arc(s / 2 + p.x * u, s / 2 + p.y * u, p.r * u, 0, 7); c.fill(); }
  }

  // ---------- 旅行地圖 ----------
  const mx = (lon) => -280 + ((((lon % 360) + 360 - 20) % 360) * 2), my = (lat) => -lat * 3.2;
  const LAND = [
    [[20, 45], [20, 36], [36, 36], [35, 31], [34, 28], [43, 13], [52, 17], [59, 22], [56, 26], [50, 30], [57, 26], [61, 25], [67, 24], [72, 21], [73, 16], [77, 8], [80, 13], [80, 16], [87, 21], [92, 21], [94, 16], [98, 8], [103, 1.5], [103, 6], [101, 13], [105, 9], [109, 12], [108, 16], [106, 20], [110, 21], [114, 22], [120, 27], [122, 31], [119, 35], [122, 37], [121, 40], [125, 39], [127, 35], [129, 36], [129, 41], [135, 45]],
    [[20, 35], [32, 31], [34, 28], [43, 12], [51, 12], [48, 5], [41, -2], [40, -10], [40, -15], [35, -24], [32, -29], [27, -34], [20, -35]],
    [[49, -12], [50, -16], [47, -25], [44, -25], [44, -17], [47, -14]],
    [[130, 31], [131, 34], [136, 35], [140, 35], [142, 40], [141, 43], [145, 44], [142, 45], [139, 41], [136, 37], [132, 35]],
    [[120.2, 23], [121, 25.3], [122, 25], [121.5, 22.5], [120.7, 21.9]],
    [[120, 18], [122, 18.5], [123.5, 13.8], [126, 9], [126, 6.5], [122, 7], [123, 10], [120, 13]],
    [[109, 1.5], [113, 3], [117, 7], [119, 5], [118, 1], [116, -4], [110, -3]],
    [[95, 5.5], [98, 3.5], [104, -2], [106, -6], [104, -6], [100, -2], [96, 2]],
    [[105, -6], [108, -6.5], [114, -7.5], [116, -8.5], [114, -8.6], [106, -7.6]],
    [[119, -1], [121, 1], [125, 1.5], [123, -1], [122, -5], [120, -5]],
    [[131, -1], [134, -1], [135, -3.4], [138, -2], [145, -5], [151, -10], [147, -9], [143, -9], [138, -8], [133, -4]],
    [[113, -22], [114, -26], [115, -34], [124, -33], [131, -31.5], [138, -35], [141, -38], [147, -39], [150, -37], [153, -28], [146, -19], [142, -11], [141, -17], [136, -15], [136, -12], [130, -12], [124, -17], [121, -19]],
    [[173, -35], [178, -38], [175, -41], [172, -44], [168, -45], [171, -42], [174, -39]],
    [[236, 45], [236, 40], [239, 35], [243, 33], [245, 31], [250, 23], [254, 20], [260, 16], [266, 14], [272, 13], [274, 10], [277, 8.4], [281, 8.6], [283, 9], [280, 11], [277, 15], [272, 16], [273, 21], [270, 21], [269, 19], [262, 22], [262, 29], [270, 30], [275, 30], [279, 25], [280, 31], [284, 35], [290, 42], [293, 45]],
    [[283, 9], [288, 12], [298, 10], [300, 8], [300, -45], [287, -45], [286, -37], [289, -30], [290, -18], [284, -14], [279, -6], [279, -2], [281, 1], [283, 8]],
  ];
  const stops = () => M.journey(jr.id).stops;
  const pinAt = (key) => { const p = M.PLACES[key]; return [mx(p.lon), my(p.lat)]; };
  const kmSoFar = () => { const legs = M.legs(jr.id); let k = 0; for (let i = 0; i < jr.next - 1; i++) k += legs[i] * (jr.anim && i === jr.next - 2 ? jr.anim.t : 1); return k; };
  function chooseTrip(id) { ac(); Object.assign(jr, { id, next: 0, anim: null, note: '', fresh: false }); pop(480, 0.08); renderPanel(); }
  function visit(key) {
    const st = stops(); if (jr.next >= st.length || jr.anim) return; ac();
    if (st[jr.next][0] !== key) { if (!st.slice(0, jr.next).some((s) => s[0] === key)) { jr.note = 'order'; tone('square', 220, 150, 0.18, 0.1); if (!reduce) shake = 0.12; renderPanel(); } return; }
    jr.note = ''; if (jr.next > 0) jr.anim = { t: 0 }; jr.next++; pop(520 + jr.next * 90, 0.1);
    if (jr.next === 1) renderPanel();
  }
  function stepMap(dt) {
    if (jr.anim) {
      jr.anim.t += dt / (reduce ? 0.2 : 1.3);
      if (jr.anim.t >= 1) {
        jr.anim = null;
        if (jr.next === stops().length) { jr.fresh = !trips.includes(jr.id); if (jr.fresh) { trips.push(jr.id); save('kidsci-spotid-journeys', trips); } ding(); floatText(T('旅行完成！', 'Journey complete!'), 0, -120); }
        renderPanel();
      }
      const k = $('#m-km'); if (k) k.innerHTML = `${fmt(M.roundTo(kmSoFar(), 10))} <small>${T('公里', 'km')}</small>`;
    }
  }
  function drawMap() {
    sea();
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
    for (let lon = 40; lon < 300; lon += 20) { ctx.beginPath(); ctx.moveTo(mx(lon), -160); ctx.lineTo(mx(lon), 160); ctx.stroke(); }
    for (let lat = -40; lat <= 40; lat += 20) { ctx.beginPath(); ctx.moveTo(-290, my(lat)); ctx.lineTo(290, my(lat)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(-290, 0); ctx.lineTo(290, 0); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#86c487'; ctx.strokeStyle = '#3f7d4c'; ctx.lineWidth = 1.5; ctx.lineJoin = 'round';
    for (const poly of LAND) { ctx.beginPath(); poly.forEach(([lon, lat], i) => (i ? ctx.lineTo(mx(lon), my(lat)) : ctx.moveTo(mx(lon), my(lat)))); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    for (const [t, lon, lat] of [[T('亞洲', 'Asia'), 95, 34], [T('非洲', 'Africa'), 27, 4], [T('澳洲', 'Australia'), 134, -25], [T('美洲', 'Americas'), 292, -14], [T('太平洋', 'Pacific Ocean'), 195, -22], [T('印度洋', 'Indian Ocean'), 78, -22]]) label(t, mx(lon), my(lat), { size: 12, color: 'rgba(255,255,255,.75)', outline: 'rgba(8,20,36,.45)', weight: 600 });
    label(T('赤道', 'Equator'), 262, -8, { size: 11, color: 'rgba(255,255,255,.7)', outline: 'rgba(8,20,36,.4)', weight: 600 });
    // 已經連起來的路線
    const st = stops(), done = jr.next;
    ctx.strokeStyle = '#ffd75a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.setLineDash([2, 7]);
    let head = null;
    for (let i = 1; i < done; i++) {
      const [ax, ay] = pinAt(st[i - 1][0]), [bx, by] = pinAt(st[i][0]), t = jr.anim && i === done - 1 ? jr.anim.t : 1;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mix(ax, bx, t), mix(ay, by, t)); ctx.stroke();
      if (t < 1) head = [mix(ax, bx, t), mix(ay, by, t), bx < ax];
    }
    ctx.setLineDash([]);
    // 圖釘：上面寫年份
    st.forEach(([key, year], i) => {
      const [x, y] = pinAt(key), seen = i < done, pulse = jr.note === 'order' && i === done;
      ctx.fillStyle = seen ? '#ffd75a' : '#ffffff'; ctx.strokeStyle = seen ? '#7a4a00' : '#0c3a70'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, y, seen ? 10 : 9 + (pulse ? 3 * Math.abs(Math.sin(time * 6)) : 0), 0, 7); ctx.fill(); ctx.stroke();
      if (seen) { ctx.fillStyle = '#5a3500'; ctx.font = '800 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), x, y + 0.5); }
      label(String(year), x, y - 20, { size: 13.5, color: seen ? '#ffe9a8' : '#ffffff' });
    });
    if (head) { ctx.save(); ctx.translate(head[0], head[1]); if (!head[2]) ctx.scale(-1, 1); ctx.font = '26px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🦈', 0, 0); ctx.restore(); }
  }

  // ---------- 版面 ----------
  function matchTalk() {
    const c = curCase(), place = L(M.PLACES[c.place].name), n = L(nameOf(c.shark));
    if (mt.stage === 'matched') return solved.length >= M.CASES.length ? T(`是<b>${n}</b>！五張照片都破案了。接下來把牠們出現過的地方<b>連起來</b>，看看鯨鯊游了多遠。`, `It is <b>${n}</b>! All five photos are solved. Next, <b>join up</b> the places they were seen and find out how far whale sharks swim.`) : T(`斑點全對上了，是<b>${n}</b>！${c.year} 年在${place}被拍到，這筆紀錄存進資料庫了。`, `Every spot matches. It is <b>${n}</b>! Photographed at ${place} in ${c.year}, and now saved in the database.`);
    if (mt.stage === 'name') return T('資料庫裡每一隻都對不上，牠是<b>第一次被拍到的新面孔</b>！幫牠取個名字，登記進資料庫。', 'It matches no shark in the database, so this is a <b>newcomer photographed for the first time</b>! Give it a name and add it to the database.');
    if (mt.note === 'indb') return T('<b>先別急！</b>資料庫裡有一隻跟牠一樣。換一隻、換個大小，再轉轉看。', '<b>Not so fast!</b> One shark in the database is the same. Try another shark or another size and turn again.');
    if (mt.note === 'nofit') return T(`這一隻、這個大小，怎麼轉最多只對上 <b>${Math.round(mt.best.score * mt.photo.length)} 顆</b>。<b>換一隻</b>或<b>換大小</b>試試；每一隻都不對，牠可能是新面孔。`, `With this shark at this size, turning matches at most <b>${Math.round(mt.best.score * mt.photo.length)} spots</b>. Try <b>another shark</b> or <b>another size</b>. If none fit, it may be a newcomer.`);
    if (mt.note === 'pick') return T('先在下面<b>選一隻鯨鯊</b>，牠的斑點會變成藍色圈圈出現在轉盤上。', 'First <b>choose a shark</b> below. Its spots will appear on the dial as blue rings.');
    if (!mt.cand) return T(`潛水客從<b>${place}</b>傳來一張鯨鯊的照片（${c.year} 年）${c.drop ? '，可惜<b>有點糊</b>' : ''}。牠是資料庫裡的哪一隻？先<b>選一隻</b>來比對。`, `A diver has sent a whale shark photo from <b>${place}</b> (${c.year})${c.drop ? ', though it is <b>a bit blurry</b>' : ''}. Which shark in the database is it? <b>Choose one</b> to compare.`);
    return T('用手指<b>轉動照片</b>，讓白點掉進藍圈裡。照片可能拍得比較近或比較遠，對不上就<b>換大小</b>或<b>換一隻</b>。', '<b>Turn the photo</b> with your finger so the white dots drop into the blue rings. The photo may have been taken from nearer or farther away, so if nothing fits, <b>change the size</b> or <b>try another shark</b>.');
  }
  function mapTalk() {
    const st = stops(), n = L(nameOf(jr.id)), total = M.roundTo(M.totalKm(jr.id));
    if (jr.next >= st.length && !jr.anim) return trips.length >= M.JOURNEYS.length ? T(`三趟旅行都連好了！${n}這一趟大約 <b>${fmt(total)} 公里</b>。鯨鯊真的是環遊大海的旅行家。`, `All three journeys are joined up! This one of ${n}'s was about <b>${fmt(total)} km</b>. Whale sharks really are ocean travellers.`) : T(`${n}這一趟大約游了 <b>${fmt(total)} 公里</b>！再看看別隻去了哪裡。`, `${n} swam about <b>${fmt(total)} km</b> on this journey! Now see where the others went.`);
    if (jr.note === 'order') return T('順序不對喔。看圖釘上的<b>年份</b>，找還沒連的裡面<b>最早</b>的那一個。', 'Not in that order. Look at the <b>years</b> on the pins and find the <b>earliest</b> one not yet joined.');
    if (jr.next === 0) return T(`每認出一次，地圖上就多一根圖釘。這是<b>${n}</b>的紀錄：從<b>年份最早</b>的圖釘開始，一個一個點，把牠的旅行連起來。`, `Every identification adds a pin to the map. These are <b>${n}</b>'s records: start with the <b>earliest year</b> and tap the pins one by one to join up the journey.`);
    return T('對了！再點<b>下一個年份</b>的圖釘。', 'Yes! Now tap the pin with the <b>next year</b>.');
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'match') {
      const c = curCase(), play = mt.stage === 'play', all = solved.length >= M.CASES.length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${matchTalk()}</p></div>
        <p class="case">📸 ${T(`第 ${mt.k + 1} 張照片`, `Photo ${mt.k + 1}`)}｜📍 ${L(M.PLACES[c.place].name)}｜${c.year}</p>
        ${play ? `<div class="cands six" role="group" aria-label="${T('資料庫裡的鯨鯊', 'Sharks in the database')}">${db().map((id) => `<button type="button" id="c-${id}" data-cand="${id}" class="${mt.cand === id ? 'on' : ''}" aria-pressed="${mt.cand === id}"><canvas width="140" height="140" aria-hidden="true"></canvas><span>${L(nameOf(id))}</span></button>`).join('')}</div>
          <div class="sizes" role="group" aria-label="${T('照片大小', 'Photo size')}"><span>${T('照片大小', 'Photo size')}</span>${[T('縮小', 'Smaller'), T('原來', 'As taken'), T('放大', 'Bigger')].map((t, i) => `<button type="button" id="z-${i}" data-size="${i}" aria-pressed="${mt.size === i}">${['🔍−', '', '🔍＋'][i]} ${t}</button>`).join('')}</div>
          <div class="pair"><button class="ghost" id="hint" type="button">✨ ${T('幫我轉一轉', 'Turn it for me')}</button><button class="ghost" id="new" type="button">🆕 ${T('資料庫裡沒有牠', 'Not in the database')}</button></div>
          <div class="meter"><span>${T('對上的斑點', 'Spots matched')}</span><b id="m-hit">–</b><span class="bar"><i id="m-hitbar"></i></span></div>` : ''}
        ${mt.stage === 'name' ? `<div class="names" role="group" aria-label="${T('幫牠取名字', 'Name it')}">${NEWNAMES.map((nm, i) => `<button type="button" class="cta" id="n-${i}" data-name="${i}">${L(nm)}</button>`).join('')}</div>` : ''}
        ${mt.stage === 'matched' ? `<div class="result"><div class="head"><span class="big">🦈</span><h3>${T(`牠是${nameOf(c.shark)[0]}！`, `It is ${nameOf(c.shark)[1]}!`)}${mt.fresh ? `<span class="new">${T('破案！', 'Solved!')}</span>` : ''}<small>${L(M.PLACES[c.place].name)}・${c.year}</small></h3></div>
          <p class="real">📍 ${L(FACTS[mt.k])}</p></div>
          ${all ? `<button class="cta next" id="go-map" type="button">${T('下一步：把牠們的旅行連起來 →', 'Next: join up their journeys →')}</button><button class="ghost" id="next-case" type="button">⟲ ${T('再看一次照片', 'Look at the photos again')}</button>` : `<button class="cta" id="next-case" type="button">📸 ${T('下一張照片', 'Next photo')}</button>`}` : ''}
        <div class="dex"><h3>${T('破案的照片', 'Photos solved')}<span>${solved.length} / ${M.CASES.length}</span></h3>
          <div class="row five">${M.CASES.map((cs, i) => `<div class="${solved.includes(i) ? 'got' : 'locked'}${mt.fresh && mt.stage === 'matched' && i === mt.k ? ' fresh' : ''}"><span class="big">${solved.includes(i) ? '🦈' : '❔'}</span><span>${solved.includes(i) ? L(nameOf(cs.shark)) : T(`第 ${i + 1} 張`, `No. ${i + 1}`)}</span></div>`).join('')}</div>
          <p class="dex-hint">${T('這些鯨鯊、名字和照片是為了這個遊戲編出來的；地點是真的有鯨鯊出沒的地方。', 'These sharks, names and photos were made up for this game. The places are real whale shark spots.')}</p></div>`;
      panel.querySelectorAll('[data-cand]').forEach((b) => { thumb(b.querySelector('canvas'), b.dataset.cand); b.onclick = () => pick(b.dataset.cand); });
      panel.querySelectorAll('[data-size]').forEach((b) => { b.onclick = () => setSize(+b.dataset.size); });
      panel.querySelectorAll('[data-name]').forEach((b) => { b.onclick = () => nameIt(+b.dataset.name); });
      $('#hint')?.addEventListener('click', hint);
      $('#new')?.addEventListener('click', declareNew);
      $('#next-case')?.addEventListener('click', () => loadCase(nextCase()));
      $('#go-map')?.addEventListener('click', () => setTab('map'));
      canvas?.setAttribute('aria-label', T('圓形的比對台：白點是照片上的斑點，藍圈是資料庫裡那隻鯨鯊的斑點。轉動照片讓它們重疊。', 'A round matching dial: white dots are the spots in the photo, blue rings are the spots of the chosen shark. Turn the photo so they overlap.'));
      hitKey = ''; updateMatch();
    } else {
      const st = stops(), order = [2, 0, 3, 1], done = jr.next >= st.length && !jr.anim, total = M.totalKm(jr.id);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${mapTalk()}</p></div>
        <div class="trips" role="group" aria-label="${T('選一隻鯨鯊', 'Choose a shark')}">${M.JOURNEYS.map((j) => `<button type="button" id="t-${j.shark}" data-trip="${j.shark}" aria-pressed="${jr.id === j.shark}">🦈 ${L(nameOf(j.shark))}${trips.includes(j.shark) ? ' ✓' : ''}</button>`).join('')}</div>
        <ul class="log" aria-label="${T('被拍到的紀錄', 'Sighting records')}">${order.map((i) => { const [key, year] = st[i], seen = i < jr.next; return `<li><button type="button" id="p-${key}" data-place="${key}" class="${seen ? 'seen' : ''}" ${seen ? 'disabled' : ''}><b>${year}</b><span>${L(M.PLACES[key].name)}</span><i>${seen ? `✓ ${T(`第 ${i + 1} 站`, `Stop ${i + 1}`)}` : ''}</i></button></li>`; }).join('')}</ul>
        <div class="meters"><div class="meter"><span>${T('連起來的路', 'Distance joined')}</span><b id="m-km">${fmt(M.roundTo(kmSoFar(), 10))} <small>${T('公里', 'km')}</small></b></div>
          <div class="meter"><span>${T('圖釘', 'Pins')}</span><b>${Math.min(jr.next, st.length)} <small>/ ${st.length}</small></b></div></div>
        ${done ? `<div class="result"><div class="head"><span class="big">🗺️</span><h3>${T(`${nameOf(jr.id)[0]}的旅行`, `${nameOf(jr.id)[1]}'s journey`)}${jr.fresh ? `<span class="new">${T('完成！', 'Done!')}</span>` : ''}<small>${st[0][1]} → ${st[st.length - 1][1]}</small></h3></div>
          <p>${T(`四個地方用直線連起來大約 <b class="tall">${fmt(M.roundTo(total))} 公里</b>，差不多是繞地球 ${Math.round((total / M.EARTH_ROUND) * 100)}% 圈。真的鯨鯊不會走直線，游的路只會更長。`, `Joined by straight lines, the four places are about <b class="tall">${fmt(M.roundTo(total))} km</b> apart, around ${Math.round((total / M.EARTH_ROUND) * 100)}% of the way round the Earth. A real whale shark does not swim in straight lines, so its path is even longer.`)}</p>
          <p class="real">📍 ${L(TRIP_FACTS[jr.id])}</p></div>` : ''}
        <div class="dex"><h3>${T('連好的旅行', 'Journeys joined')}<span>${trips.length} / ${M.JOURNEYS.length}</span></h3>
          <p class="dex-hint">${T('旅行紀錄是為了這個遊戲編出來的；地點都是真的有鯨鯊出沒的地方。', 'The sighting records were made up for this game. The places are all real whale shark spots.')}</p></div>`;
      panel.querySelectorAll('[data-trip]').forEach((b) => { b.onclick = () => chooseTrip(b.dataset.trip); });
      panel.querySelectorAll('[data-place]').forEach((b) => { b.onclick = () => visit(b.dataset.place); });
      canvas?.setAttribute('aria-label', T('世界地圖，上面有寫著年份的圖釘，標出這隻鯨鯊被拍到的地方。', 'A world map with pins showing the years and places where this whale shark was photographed.'));
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let hitKey = '';
  function updateMatch() {
    if (tab !== 'match' || !$('#m-hit')) return;
    const h = mt.cand ? M.hits(mt.photo, mt.cand, mt.angle, usize()) : [], n = h.filter(Boolean).length, key = `${mt.cand}|${n}|${mt.size}`;
    if (key === hitKey) return; hitKey = key;
    $('#m-hit').innerHTML = mt.cand ? `${n} <small>/ ${h.length}</small>` : '–';
    $('#m-hitbar').style.width = mt.cand ? `${(n / h.length) * 100}%` : '0%';
  }
  const noteText = () => (tab === 'map' ? T('示意圖；直線只是把地點連起來，不是真的路線', 'Illustration: the lines only join the places and are not real routes') : '');
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'match' ? 'none' : 'manipulation';
    $('#note').textContent = noteText();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('星空密碼和環球旅行家', 'The star code and the ocean traveller')}</p>
          <h1>${T('鯨鯊偵探：<em>牠是誰</em>？<em>游去哪</em>？', 'Whale shark detective: <em>who is it</em>, and <em>where did it go</em>?')}</h1>
          <p class="sub">${T('潛水客從世界各地傳來照片。把照片轉一轉、對上斑點，再把牠出現過的地方連起來。', 'Divers send photos from all over the world. Turn each photo to match the spots, then join up the places the shark has been.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="match" aria-selected="${tab === 'match'}"><span class="n">1</span><span class="t">📸 ${T('照片偵探', 'Photo detective')}<small>${T('轉一轉，對上斑點', 'Turn it to match the spots')}</small></span></button>
          <button type="button" role="tab" data-tab="map" aria-selected="${tab === 'map'}"><span class="n">2</span><span class="t">🗺️ ${T('旅行地圖', 'Journey map')}<small>${T('把圖釘照年份連起來', 'Join the pins in order')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('比對台和地圖', 'Matching dial and map')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="note"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('鯨鯊偵探的三個祕密', 'Three secrets of a whale shark detective')}</h2>
          <div class="steps">
            <article><div class="ico">🔄</div><h3>${T('轉了、放大了，還是認得出來', 'Turned or enlarged, still the same')}</h3><p>${T('照片不管怎麼轉、拍得近還是遠，斑點之間的相對位置都不會變。電腦就是靠這一點，幫科學家從幾千隻鯨鯊裡找出最像的那幾隻。', 'However a photo is turned, and whether it was taken near or far, the spots keep their positions relative to each other. That is how a computer helps scientists pick the most likely sharks out of thousands.')}</p></article>
            <article><div class="ico">📍</div><h3>${T('一張照片就是一筆紀錄', 'Every photo is a record')}</h3><p>${T('認出牠是誰，再記下哪一天、在哪裡拍的，地圖上就多一根圖釘。圖釘越多，越知道鯨鯊喜歡去哪裡、什麼時候去。', 'Once you know who it is, note the day and the place, and the map gains a pin. The more pins there are, the more we learn about where whale sharks go and when.')}</p></article>
            <article><div class="ico">🌏</div><h3>${T('游過大半個太平洋的安妮', 'Anne, who crossed most of the Pacific')}</h3><p>${T(`2011 年，科學家在巴拿馬幫一隻叫安妮的鯨鯊裝上衛星追蹤器。${M.ANNE_DAYS} 天後，牠出現在馬里亞納海溝附近，游了大約 ${M.ANNE_KM.toLocaleString('zh-TW')} 公里，等於繞了半個地球。`, `In 2011 scientists in Panama fitted a whale shark called Anne with a satellite tag. ${M.ANNE_DAYS} days later she turned up near the Mariana Trench, having swum about ${M.ANNE_KM.toLocaleString('en-US')} km, halfway round the Earth.`)}</p></article>
          </div>
          <p class="more">${T('還沒玩過嗎？', 'Not played it yet?')} <a href="../filter/">${T('鯨鯊的大嘴和星空密碼：當一隻鯨鯊吃飯，學會用三角形認斑點', "The whale shark's giant mouth and star code: feed like a whale shark and learn to match spots with triangles")}</a></p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：獨一無二的星空密碼、借用天文學的辨識方法，還有游上萬公里的環球旅行家。', 'This experiment game goes with this episode of Science Good Listen: the one-of-a-kind star code, an identification method borrowed from astronomy and travellers that swim tens of thousands of kilometres.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽故事', 'Listen on Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); $('#note').textContent = noteText();
    canvas.style.touchAction = tab === 'match' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let drag = null;
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'match') { if (mt.stage !== 'play') return; ac(); drag = { a0: Math.atan2(y - CY, x - CX), angle0: mt.angle }; mt.spinTo = null; canvas.setPointerCapture(e.pointerId); }
      else { let best = null, bd = 24; for (const [key] of stops()) { const [px, py] = pinAt(key), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = key; } } if (best) visit(best); }
    };
    canvas.onpointermove = (e) => { if (!drag || tab !== 'match') return; const [x, y] = toWorld(e); mt.angle = wrap(drag.angle0 + Math.atan2(y - CY, x - CX) - drag.a0); mt.moved = true; };
    canvas.onpointerup = canvas.onpointercancel = () => {
      if (drag && mt.best && mt.best.score >= M.MATCH && Math.abs(wrap(mt.best.angle - mt.angle)) < 0.16) mt.spinTo = mt.best.angle;   // 差一點點就幫忙對準
      drag = null;
    };
    canvas.onkeydown = (e) => { if (tab !== 'match') return; if (e.key === 'ArrowLeft') { turn(-0.035); e.preventDefault(); } else if (e.key === 'ArrowRight') { turn(0.035); e.preventDefault(); } };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'match') { stepMatch(dt); drawMatch(); } else { stepMap(dt); drawMap(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  mt.k = Math.max(0, M.CASES.findIndex((_, i) => !solved.includes(i)));
  { const c = M.CASES[mt.k]; mt.photo = M.photo(c.shark, c); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__spotid = { mt, jr, M, pick, setSize, turn, hint, declareNew, nameIt, loadCase, setTab, chooseTrip, visit, pinAt, CX, CY, get solved() { return solved; }, get trips() { return trips; }, get cam() { return cam; } };
})();
