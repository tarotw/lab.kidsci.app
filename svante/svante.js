'use strict';
// 阿瑞尼斯的鹽水燈泡——把鹽倒進水裡拆成離子、讓燈泡亮在剛剛好（點亮燈泡），再到溫度密碼：便當、蟋蟀和 1896 年手算的地球溫度（溫度密碼）。規則和數字來自 svante-model.js。
(() => {
  const C = window.CONFIG, M = window.SvanteModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'bulb';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '🧂', name: ['第一杯鹽水', 'The first glass of salt water'], short: ['鹽水', 'Salt water'] },
    mystery: { ico: '❔', name: ['白色粉末之謎', 'The white powder mystery'], short: ['哪罐是鹽', 'Which is salt'] },
    faucet: { ico: '🚰', name: ['一直滴的水龍頭', 'The dripping tap'], short: ['水龍頭', 'Tap'] },
    cold: { ico: '🧊', name: ['冰冷的水', 'Ice-cold water'], short: ['冰水', 'Ice water'] },
    thesis: { ico: '📜', name: ['大挑戰：1884 年的論文口試', 'Big challenge: the 1884 thesis exam'], short: ['論文口試', 'Thesis exam'] },
  };
  const BAND_TEXT = [['淡淡的光', 'A faint glow'], ['很亮', 'Bright'], ['剛剛好', 'Just right']];
  const READY = {
    first: ['燈泡和水杯接在同一個電路裡。<b>按住鹽罐</b>倒鹽，鹽在水裡會拆成<b>帶電的離子</b>，燈泡就亮了！讓亮度停在<b>綠色區</b>；太亮燈泡會<b>燒掉</b>。', 'The bulb and the glass of water are in one circuit. <b>Hold the salt jar</b> to pour: in water salt splits into <b>charged ions</b> and the bulb lights up! Keep the brightness in the <b>green zone</b>. Too bright and the bulb <b>burns out</b>.'],
    mystery: ['兩罐白色粉末，一罐是<b>鹽</b>、一罐是<b>糖</b>，看起來一模一樣！先各倒一點點試試看：<b>會出現 ＋ 和 － 的才是鹽</b>。', 'Two jars of white powder: one is <b>salt</b> and one is <b>sugar</b>, and they look exactly the same! Pour a pinch of each to test: <b>the one that makes ＋ and － is salt</b>.'],
    faucet: ['水龍頭一直滴進<b>清水</b>，鹽水會越來越淡，燈也越來越暗。要<b>一點一點補鹽</b>，讓燈保持亮 6 秒！', 'The tap keeps dripping in <b>fresh water</b>, so the salt water gets weaker and the bulb dimmer. <b>Add salt little by little</b> and keep it lit for 6 seconds!'],
    cold: ['這杯是<b>冰水</b>，鹽也只剩一點點。冷的時候離子游得好慢，燈很暗。<b>按住🔥加熱</b>（加熱要大人來！），離子游得快，燈就變亮。', 'This glass is <b>ice-cold</b> and there is only a little salt left. In the cold, ions swim slowly and the bulb is dim. <b>Hold 🔥 Heat</b> (heating is a grown-up job!) and the ions speed up, so the bulb gets brighter.'],
    thesis: ['1884 年，阿瑞尼斯要在教授面前證明：<b>鹽在水裡會拆成離子</b>。教授出三題：<b>淡淡的光、很亮、剛剛好</b>。罐子不知道哪個是鹽，水龍頭也一直滴！', 'In 1884 Arrhenius had to show the professors that <b>salt splits into ions in water</b>. They set three tasks: <b>a faint glow, bright, then just right</b>. You do not know which jar is salt, and the tap keeps dripping!'],
  };
  const FAIL = {
    burn: ['<b>啪！燈泡燒掉了！</b>鹽太多、離子太多，電流太大，燈絲受不了。', '<b>Pop! The bulb burned out!</b> Too much salt made too many ions, so too much current flowed and the filament gave up.'],
    dim: ['<b>時間到，燈太暗了。</b>水裡的離子不夠，電流太小。', '<b>Time is up and the bulb is too dim.</b> There were not enough ions in the water, so too little current flowed.'],
    sugar: ['<b>時間到，燈都不亮！</b>你倒的是<b>糖</b>：糖溶在水裡還是一整個分子，<b>不會拆成帶電的離子</b>，電就過不去。', '<b>Time is up and the bulb stayed dark!</b> You poured <b>sugar</b>: sugar dissolves as whole molecules and <b>does not split into charged ions</b>, so the electricity cannot get through.'],
    cold: ['<b>時間到，燈太暗了。</b>水太冷，離子游得太慢，帶過去的電不夠。', '<b>Time is up and the bulb is too dim.</b> The water was too cold, so the ions swam too slowly to carry enough current.'],
    bright: ['<b>時間到，燈太亮了！</b>差一點就燒掉，可是一直沒回到綠色區。', '<b>Time is up and the bulb is too bright!</b> It nearly burned out and never came back to the green zone.'],
  };
  const FIX = {
    burn: ['改進：<b>倒一點就放手</b>，鹽要等一下才會溶掉、燈才會變亮；太亮了就按<b>💧 加水</b>沖淡。', 'Fix: <b>pour a little and let go</b>. Salt takes a moment to dissolve before the bulb gets brighter. If it is too bright, press <b>💧 Add water</b> to dilute it.'],
    dim: ['改進：再多倒一點鹽，在水裡<b>畫圈攪拌</b>，鹽溶得比較快。', 'Fix: pour a bit more salt and <b>stir in circles</b> in the water so it dissolves faster.'],
    sugar: ['改進：兩罐各倒一點點，<b>出現 ＋ 和 － 的那罐</b>才是鹽。', 'Fix: pour a pinch from each jar. <b>The one that makes ＋ and －</b> is the salt.'],
    cold: ['改進：鹽倒完以後<b>按住🔥加熱</b>，水溫到 30 幾度離子就游得夠快。', 'Fix: after pouring the salt, <b>hold 🔥 Heat</b>. In water at about 30-something degrees the ions swim fast enough.'],
    bright: ['改進：亮度超過綠色區，就按<b>💧 加水</b>把鹽水沖淡。', 'Fix: when the brightness goes above the green zone, press <b>💧 Add water</b> to make the salt water weaker.'],
  };
  const CLEAR = {
    first: ['<b>燈亮了！</b>鹽在水裡拆成帶正電的<b>鈉離子</b>和帶負電的<b>氯離子</b>，它們往兩邊的電極游，電流就通過了。', '<b>It lit up!</b> In water salt splits into positive <b>sodium ions</b> and negative <b>chloride ions</b>. They swim towards the two electrodes, and that carries the current.'],
    mystery: ['<b>你找到鹽了！</b>糖溶掉了也不帶電，所以糖水不導電。阿瑞尼斯就是比較很多種溶液，發現<b>會導電的溶液裡有離子</b>。', '<b>You found the salt!</b> Dissolved sugar carries no charge, so sugar water does not conduct. By comparing many solutions, Arrhenius realised that <b>solutions that conduct contain ions</b>.'],
    faucet: ['<b>撐住了！</b>越淡的鹽水，離子越少，燈越暗；<b>越濃越亮</b>。阿瑞尼斯量了好多不同濃度的溶液。', '<b>You held it!</b> Weaker salt water has fewer ions and a dimmer bulb: <b>stronger means brighter</b>. Arrhenius measured solutions at many different strengths.'],
    cold: ['<b>熱水讓燈變亮了！</b>溫度高，離子游得快；溫度高，化學反應也變快。阿瑞尼斯在 1889 年研究了<b>溫度和反應速度</b>。', '<b>Warm water made the bulb brighter!</b> When it is warmer, ions swim faster, and chemical reactions speed up too. In 1889 Arrhenius studied <b>temperature and reaction speed</b>.'],
    thesis: ['<b>你證明了！</b>可是 1884 年的教授不相信，只給了<b>勉強及格的低分</b>。阿瑞尼斯沒有放棄，19 年後的 <b>1903 年</b>，這個想法讓他得到<b>諾貝爾化學獎</b>，是瑞典第一位諾貝爾獎得主！', '<b>You proved it!</b> But in 1884 the professors did not believe it and gave only a <b>low, barely passing grade</b>. Arrhenius did not give up: 19 years later, in <b>1903</b>, the idea won him the <b>Nobel Prize in Chemistry</b>. He was the first Swede to win a Nobel Prize!'],
  };
  const REC = {
    lowgrade: { ico: '📜', name: ['低分的論文', 'The low-grade thesis'], text: ['阿瑞尼斯在瑞典烏普薩拉大學交出博士論文，研究溶液怎麼導電。教授們不太相信，只給了勉強及格的低分（第四等）。被打低分也沒關係，下一次再來！', 'Arrhenius handed in his doctoral thesis at Uppsala University in Sweden, about how solutions conduct electricity. The professors were not convinced and gave it only a low, barely passing grade (fourth class). A low grade is OK: try again!'], how: ['失敗一次', 'Fail once'] },
    ostwald: { ico: '🤝', name: ['奧士華來找他', 'Ostwald comes to visit'], text: ['德國化學家奧士華讀了他的論文，覺得很厲害，特地跑到烏普薩拉找他。有人相信你的想法，真好！', 'The chemist Wilhelm Ostwald read his thesis, thought it was brilliant and travelled to Uppsala to meet him. It is great when someone believes in your idea!'], how: ['過第 2 關', 'Clear level 2'] },
    rate: { ico: '🌡️', name: ['溫度和反應速度', 'Temperature and reaction speed'], text: ['他研究溫度怎麼讓化學反應變快，寫出了後來叫做「阿瑞尼斯方程式」的式子。夏天食物壞得快，就是這個道理。', 'He studied how temperature speeds up chemical reactions and wrote down what is now called the Arrhenius equation. It is why food goes bad faster in summer.'], how: ['過第 4 關', 'Clear level 4'] },
    climate: { ico: '🌍', name: ['手算地球溫度', 'Working out Earth’s temperature by hand'], text: ['沒有電腦，他用紙和筆算了上萬次，估計空氣裡的二氧化碳變兩倍，地球會暖大約 5 到 6 度。今天的電腦模型算出來大約 3 度。', 'With no computer, he did more than ten thousand calculations with pencil and paper and estimated that doubling the carbon dioxide in the air would warm Earth by about 5 to 6 degrees. Today’s computer models say about 3 degrees.'], how: ['完成「地球」那一站', 'Finish the Earth station'] },
    nobel: { ico: '🏅', name: ['諾貝爾化學獎', 'Nobel Prize in Chemistry'], text: ['當年被打低分的離子想法，讓他得到諾貝爾化學獎，他是瑞典第一位諾貝爾獎得主。', 'The ion idea that once got a low grade won him the Nobel Prize in Chemistry. He was the first Swede to win a Nobel Prize.'], how: ['過第 5 關', 'Clear level 5'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-svante-records', []).filter((k) => REC[k]);
  let best = load('kidsci-svante-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let tdone = load('kidsci-svante-temp', {}); if (typeof tdone !== 'object' || !tdone || Array.isArray(tdone)) tdone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const cg = { lv: 0, seed: 0, s: M.start(0), stage: 'ready', held: { pour: -1, pourCv: -1, stir: false, heat: false, heatCv: false }, keys: { pour: -1, stir: false, heat: false }, waterReq: false, stirCv: 0, tries: 1, demo: false, auto: false, mem: {}, stars: 0, newBest: false, showRec: null, fresh: null, acc: 0, endT: 0, tested: [false, false], flash: 0, examT: 0 };
  const tb = { st: 'bento', bento: { pick: null, h: 0, run: false }, cricket: { T: 20, phase: 'idle', t: 0, count: 0, chirps: 0, next: 0, pick: null, hop: 0 }, climate: { cells: 0, quiz: null, wrong: null, t: 0 } };
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-svante-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, hum: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.62;
        audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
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
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  function buzz(ms) { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } }
  /** 燈泡的嗡嗡聲：亮度越大越大聲、越高音；0 就關掉。 */
  function setHum(level) {
    const a = level > 0 ? ac() : audio.ctx; if (!a) return;
    const t = a.currentTime;
    if (!audio.hum) {
      if (level <= 0) return;
      const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain();
      o.type = 'sawtooth'; o.frequency.value = 100; o2.type = 'sine'; o2.frequency.value = 200; g.gain.value = 0.0001;
      const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600;
      o.connect(f); o2.connect(f); f.connect(g).connect(audio.out); o.start(); o2.start();
      audio.hum = { o, o2, g, f };
    }
    const h = audio.hum;
    h.g.gain.setTargetAtTime(Math.max(0.0001, level * 0.05), t, 0.08);
    h.f.frequency.setTargetAtTime(300 + level * 1400, t, 0.1);
  }
  function stopHum() { setHum(0); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopHum(); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  const HUD = 44;   // 畫布最上面留給計時和進度的高度（畫面圖不會蓋到）
  const VIEW = { x0: 36, x1: 640, y0: 12, y1: 512 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const VIEW2 = { x0: 0, x1: 640, y0: 0, y1: 520 };   // 溫度密碼用的虛擬畫面
  function fit() {
    const V = tab === 'bulb' ? VIEW : VIEW2;
    const top = HUD, w = V.x1 - V.x0, h = V.y1 - V.y0, s = Math.min(cw / w, (ch - top - 4) / h);
    cam = { s, ox: cw / 2 - (V.x0 + w / 2) * s, oy: top + (ch - top - h * s) / 2 - V.y0 * s };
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
  function world() { const j = shake > 0 ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 畫在螢幕座標的字（大小不跟著畫面縮放），會留在畫布裡面。 */
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  const fs = (n) => clamp(n * cam.s, 10, n * 1.15);   // 畫布上的字：跟著畫面縮放，但不會太小
  function emoji(e, x, y, size) { ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 70, ch - 60) + live.length * 38}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'shard') p.vy += 500 * dt;
      else if (p.kind === 'smoke') { p.vx *= 1 - dt; p.r += 14 * dt; }
      else if (p.kind === 'bubble') { p.vx += rnd(-30, 30) * dt; }
      else if (p.kind === 'drop') p.vy += 600 * dt;
      else if (p.kind === 'spark') p.vy += 200 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'shard') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = 'rgba(220,240,255,.85)'; ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(0, -p.r * 0.6); ctx.lineTo(p.r, p.r * 0.4); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'smoke') { ctx.fillStyle = `rgba(90,90,100,${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${0.8 * a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(150,215,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.7, p.r, 0, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#ffe58a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 420) * k; puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 8), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 26; i++) { const a = rnd(6.28), v = rnd(60, 220); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }

  // ---------- 玩法一：點亮燈泡 ----------
  const DT = 1 / 120;
  // 場景的位置（虛擬畫面 640×520）
  const BK = { x0: 210, x1: 430, top: 300, y1: 480 };    // 杯子；水面在 top
  const EL = [250, 390];                                  // 左邊電極（接電池負極）、右邊電極（接正極）
  const BULB = { x: 320, y: 64, r: 30 };
  const METER = { x: 598, y0: 70, y1: 300, w: 20 };
  const JAR = [{ x: 158, y: 266 }, { x: 482, y: 266 }];   // 罐子的中心
  const TAP = { x: 320, y: 150 };
  const lvNow = () => M.level(cg.lv);
  const vis = { ions: [], sugar: [], grains: [], electrons: 0, jarTilt: [0, 0], bulbBroken: 0, drip: 0, swirl: 0 };
  function resetBulb() {
    Object.assign(cg, { s: M.start(cg.lv, cg.seed), stage: 'ready', demo: false, auto: false, mem: {}, acc: 0, stars: 0, newBest: false, endT: 0, tested: [false, false], flash: 0, waterReq: false, stirCv: 0, examT: 0, medal: false, input: null });
    cg.held = { pour: -1, pourCv: -1, stir: false, heat: false, heatCv: false }; cg.keys = { pour: -1, stir: false, heat: false };
    vis.ions = []; vis.sugar = []; vis.grains = []; vis.bulbBroken = 0; vis.jarTilt = [0, 0];
    parts.length = 0; stopHum();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; cg.seed = Math.floor(Math.random() * 2); resetBulb(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startBulb(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetBulb();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; cg.seed = Math.floor(Math.random() * 2); resetBulb(); startBulb(); }
  function demo() { if (cg.stage === 'play') return; resetBulb(); startBulb(true); }
  function addWater() { if (cg.stage !== 'play' || cg.demo || cg.auto) return; ac(); cg.waterReq = true; }
  function finish() {
    const s = cg.s; stopHum();
    cg.held = { pour: -1, pourCv: -1, stir: false, heat: false, heatCv: false }; cg.keys = { pour: -1, stir: false, heat: false };
    if (s.res === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s, cg.lv); cg.endT = 0;
      confetti(BULB.x, BULB.y + 20); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480); buzz([40, 40, 80]);
      floatText(T('燈亮了！', 'It shines!'), BULB.x, BULB.y + 70, true);
      if (!cg.demo && !cg.auto) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-svante-stars', best); }
        const id = lvNow().id;
        if (id === 'mystery') unlock('ostwald');
        if (id === 'cold') unlock('rate');
        if (id === 'thesis') unlock('nobel');
      }
    } else {
      cg.stage = 'fail'; cg.endT = 0;
      if (s.why === 'burn') {
        vis.bulbBroken = 1; shake = 0.5; cg.flash = 1;
        burst('highpass', 3000, 900, 0.25, 0.6, 0, 0.6); tone('square', 220, 60, 0.35, 0.18); burst('bandpass', 5000, 2500, 0.5, 0.3, 0.05, 2);
        for (let i = 0; i < 26; i++) { const a = rnd(6.28), v = rnd(80, 260); puff(BULB.x, BULB.y, Math.cos(a) * v, Math.sin(a) * v - 80, 'shard', rnd(3, 7), rnd(0.8, 1.4)); }
        for (let i = 0; i < 10; i++) puff(BULB.x + rnd(-10, 10), BULB.y - 10, rnd(-14, 14), rnd(-40, -20), 'smoke', rnd(6, 10), rnd(1.5, 2.6));
        buzz([90, 50, 160]);
        floatText(T('啪！燒掉了', 'Pop! Burned out'), BULB.x, BULB.y + 80, true);
      } else {
        tone('sine', 500, 180, 0.6, 0.14); setTimeout(() => tone('triangle', 160, 110, 0.3, 0.15), 320); buzz([60, 40, 90]);
        floatText(T('時間到！', 'Time up!'), 320, 200, true);
      }
      if (!cg.demo && !cg.auto) unlock('lowgrade');
    }
    renderPanel();
  }
  /** 現在要倒哪一罐（-1：不倒）。 */
  function pourInput() { if (cg.held.pour >= 0) return cg.held.pour; if (cg.held.pourCv >= 0) return cg.held.pourCv; return cg.keys.pour; }
  function stepBulb(dt) {
    stepParts(dt);
    const l = lvNow();
    vis.swirl += dt * (0.5 + cg.s.stir * 6);
    if (cg.stage === 'play') {
      cg.acc += dt;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        const inp = cg.demo || cg.auto ? M.autopilot(cg.s, cg.lv, cg.mem)
          : { pour: pourInput(), stir: Math.max(cg.held.stir || cg.keys.stir ? 1 : 0, cg.stirCv), water: cg.waterReq, heat: cg.held.heat || cg.held.heatCv || cg.keys.heat };
        cg.waterReq = false; cg.input = inp;
        const before = cg.s;
        cg.s = M.step(cg.s, inp, DT, cg.lv);
        if (inp.pour >= 0 && cg.s.poured[inp.pour] > before.poured[inp.pour]) { cg.tested[inp.pour] = true; if (Math.random() < 0.35 && vis.jarTilt[inp.pour] > 0.55) spawnGrain(inp.pour); }
        for (const e of cg.s.ev) {
          if (e === 'water') { burst('lowpass', 1400, 200, 0.5, 0.35); for (let i = 0; i < 14; i++) puff(BK.x1 - 4, BK.top + rnd(-4, 4), rnd(30, 90), rnd(-80, -20), 'drop', rnd(3, 5), rnd(0.6, 1)); }
          if (e === 'stage') { ding(); buzz(40); if (cg.s.res !== 'win') { confetti(BULB.x, BULB.y + 10, 0.5); floatText(T(`第 ${cg.s.q} 題過了！`, `Task ${cg.s.q} done!`), 320, 180, true); cg.examT = 1.6; } }
        }
        if (cg.s.res) { finish(); break; }
      }
      if (cg.stage === 'play') setHum(cg.s.B / 100);
      if (cg.input && cg.input.pour >= 0 && Math.random() < dt * 14) tone('sine', rnd(2400, 3600), rnd(2000, 3000), 0.05, 0.025);
    }
    cg.stirCv = Math.max(0, cg.stirCv - dt * 1.5);
    cg.examT = Math.max(0, cg.examT - dt);
    cg.flash = Math.max(0, cg.flash - dt * 2.5);
    if (cg.stage === 'win' || cg.stage === 'fail') cg.endT += dt;
    const pour = cg.stage === 'play' && cg.input ? cg.input.pour : -1;
    for (let j = 0; j < 2; j++) vis.jarTilt[j] += ((pour === j ? 1 : 0) - vis.jarTilt[j]) * Math.min(1, dt * 10);
    stepVis(dt);
  }
  function spawnGrain(j) {
    const sp = spout(j);
    vis.grains.push({ x: sp.x + rnd(-4, 4), y: sp.y, vy: rnd(40, 80), vx: (j ? -1 : 1) * rnd(90, 170), kind: cg.s.jars[j], r: rnd(2.6, 4), fall: true });
  }
  /** 罐口的位置：跟著罐子傾斜轉。 */
  function spout(j) { const a = vis.jarTilt[j] * 1.05 * (j ? -1 : 1); return { x: JAR[j].x + Math.sin(a) * 46, y: JAR[j].y - Math.cos(a) * 46 }; }
  const water = () => ({ x0: BK.x0 + 8, x1: BK.x1 - 8, y0: BK.top + 6, y1: BK.y1 - 8 });
  /** 畫面上的離子、糖、顆粒跟著模型的數量走。 */
  function stepVis(dt) {
    const s = cg.s, W = water(), mob = M.mobility(s.T);
    // 顆粒：落下、沉到杯底，數量跟著還沒溶掉的量
    const pend = s.P[0] + s.P[1];
    const want = Math.min(60, Math.round(pend * 22));
    let lying = vis.grains.filter((g) => !g.fall).length;
    for (const g of vis.grains) {
      if (g.fall) {
        g.vy += (g.y > W.y0 ? 120 : 600) * dt; if (g.y > W.y0) g.vy = Math.min(g.vy, 90);
        g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= 1 - dt * 2;
        if (g.y > BK.top - 24) g.x = clamp(g.x, W.x0 + 2, W.x1 - 2);
        if (g.y > W.y0 && cg.s.stir > 0.2) g.x += Math.cos(vis.swirl + g.y) * 40 * dt * cg.s.stir;
        if (g.y >= W.y1 - g.r) { g.y = W.y1 - g.r; g.x = clamp(g.x + rnd(-10, 40) * (g.x < 320 ? 1 : -1), W.x0 + 4, W.x1 - 4); g.fall = false; lying++; }
      }
    }
    // 溶掉：多出來的躺著的顆粒消失，冒出離子（或糖分子）
    while (lying > want) {
      const k = vis.grains.findIndex((g) => !g.fall); if (k < 0) break;
      vis.grains.splice(k, 1); lying--;
    }
    // 離子：一對一對（＋ 和 －），數量跟著溶掉的鹽
    const pairs = Math.min(60, Math.round(s.S * 12));
    while (vis.ions.filter((p) => p.q > 0).length < pairs) {
      const x = rnd(W.x0, W.x1), y = rnd(W.y1 - 40, W.y1 - 6);
      vis.ions.push({ q: 1, x, y, ph: rnd(6.28), born: 0 }, { q: -1, x: x + rnd(-6, 6), y: y + rnd(-6, 6), ph: rnd(6.28), born: 0 });
      if (cg.stage === 'play' && Math.random() < 0.3) tone('sine', rnd(900, 1300), 600, 0.06, 0.03);
    }
    while (vis.ions.filter((p) => p.q > 0).length > pairs) {
      const a = vis.ions.findIndex((p) => p.q > 0); vis.ions.splice(a, 1);
      const b = vis.ions.findIndex((p) => p.q < 0); if (b >= 0) vis.ions.splice(b, 1);
    }
    const sugars = Math.min(40, Math.round(s.G * 12));
    while (vis.sugar.length < sugars) vis.sugar.push({ x: rnd(W.x0, W.x1), y: rnd(W.y1 - 40, W.y1 - 6), ph: rnd(6.28), vx: rnd(-10, 10), vy: rnd(-10, 10) });
    while (vis.sugar.length > sugars) vis.sugar.pop();
    // 離子往電極游：＋（鈉離子）往左邊的負極，－（氯離子）往右邊的正極；溫度高游得快
    const v = 34 * mob * (vis.bulbBroken ? 0.15 : 1);
    for (const p of vis.ions) {
      p.ph += dt * 3; p.born += dt;
      p.x += (p.q > 0 ? -v : v) * dt + Math.cos(p.ph) * 10 * dt + Math.cos(vis.swirl + p.y * 0.05) * 50 * s.stir * dt;
      p.y += Math.sin(p.ph * 1.3) * 12 * dt - (p.y > W.y1 - 50 ? 14 : 0) * dt * (p.born < 2 ? 1 : 0);
      p.y = clamp(p.y, W.y0 + 4, W.y1 - 4);
      const target = p.q > 0 ? EL[0] + 8 : EL[1] - 8;
      if ((p.q > 0 && p.x <= target) || (p.q < 0 && p.x >= target) || p.x < W.x0 || p.x > W.x1) {
        // 到了電極：冒個小泡泡，再從杯子另一邊冒出來（畫面上讓電流一直流）
        if (Math.random() < 0.25 && !vis.bulbBroken) puff(target + (p.q > 0 ? -4 : 4), p.y, rnd(-6, 6), rnd(-50, -30), 'bubble', rnd(1.5, 3), rnd(0.8, 1.4));
        p.x = p.q > 0 ? rnd(EL[1] - 10, W.x1) : rnd(W.x0, EL[0] + 10); p.y = rnd(W.y0 + 6, W.y1 - 6);
      }
    }
    for (const g of vis.sugar) { g.ph += dt; g.x += (g.vx + Math.cos(vis.swirl + g.y * 0.05) * 50 * s.stir) * dt; g.y += g.vy * dt; if (g.x < W.x0 || g.x > W.x1) g.vx *= -1; if (g.y < W.y0 + 4 || g.y > W.y1 - 4) g.vy *= -1; g.x = clamp(g.x, W.x0, W.x1); g.y = clamp(g.y, W.y0 + 4, W.y1 - 4); }
    vis.electrons = (vis.electrons + dt * (vis.bulbBroken ? 0 : s.B) * 1.6) % 1000;
    if (lvNow().faucet && cg.stage === 'play') { vis.drip += dt * 3; if (vis.drip > 1) { vis.drip = 0; puff(TAP.x, TAP.y + 100, 0, 120, 'drop', 3.5, 0.5); } }
  }

  // ---------- 畫點亮燈泡 ----------
  function wirePath() {
    // 左電極 → 電池負極；電池正極 → 燈泡 → 右電極
    return [[EL[0], 252], [EL[0], 205], [90, 205], [90, 190], null, [90, 110], [90, 40], [BULB.x - 18, 40], null, [BULB.x + 18, 40], [552, 40], [552, 205], [EL[1], 205], [EL[1], 252]];
  }
  function drawWires() {
    const P = wirePath();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, col] of [[9, '#3b2a1a'], [5, '#e08a3c']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); let pen = false;
      for (const p of P) { if (!p) { pen = false; continue; } if (!pen) { ctx.moveTo(p[0], p[1]); pen = true; } else ctx.lineTo(p[0], p[1]); }
      ctx.stroke();
    }
    // 電子：沿著電線跑的小點（電子從電池負極出發，往左電極的方向……畫面上就跟著電流的反方向跑）
    if (cg.s.B > 1 && !vis.bulbBroken) {
      const segs = []; let prev = null;
      for (const p of P) { if (!p) { prev = null; continue; } if (prev) segs.push([prev, p]); prev = p; }
      const lens = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])), total = lens.reduce((a, b) => a + b, 0);
      ctx.fillStyle = '#fff6b0';
      for (let d = vis.electrons % 28; d < total; d += 28) {
        let k = 0, rest = d; while (k < segs.length && rest > lens[k]) { rest -= lens[k]; k++; } if (k >= segs.length) break;
        const [a, b] = segs[k], f = rest / lens[k];
        ctx.globalAlpha = clamp(cg.s.B / 40, 0.2, 1); ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 2.6, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
  function drawBattery() {
    rr(70, 110, 40, 80, 8); ctx.fillStyle = '#2b3442'; ctx.fill();
    rr(70, 110, 40, 30, 8); ctx.fillStyle = '#e0a84a'; ctx.fill();
    ctx.fillStyle = '#c9ced6'; ctx.fillRect(83, 102, 14, 9);
    ctx.fillStyle = '#fff'; ctx.font = `800 20px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+', 90, 126); ctx.fillText('−', 90, 176);
    emoji('🔋', 90, 155, 18);
  }
  function drawBulb() {
    const s = cg.s, B = vis.bulbBroken ? 0 : s.B, k = clamp(B / 100, 0, 1);
    const flick = B > 88 ? 0.75 + 0.25 * Math.sin(time * 60) : 1;
    if (k > 0.02) {
      const R = BULB.r * (1.6 + k * 7);
      const g = ctx.createRadialGradient(BULB.x, BULB.y, BULB.r * 0.3, BULB.x, BULB.y, R);
      g.addColorStop(0, `rgba(255,240,170,${Math.min(1, 1.1 * k) * flick})`); g.addColorStop(0.4, `rgba(255,200,90,${0.45 * k * flick})`); g.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(BULB.x, BULB.y, R, 0, 7); ctx.fill();
    }
    // 燈座
    ctx.fillStyle = '#8d96a3'; rr(BULB.x - 14, BULB.y - BULB.r - 14, 28, 16, 4); ctx.fill();
    ctx.strokeStyle = '#5d6672'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(BULB.x - 14, BULB.y - BULB.r - 10 + i * 4); ctx.lineTo(BULB.x + 14, BULB.y - BULB.r - 8 + i * 4); ctx.stroke(); }
    if (vis.bulbBroken) {
      // 破掉的燈泡：只剩一半玻璃和斷掉的燈絲、冒煙
      ctx.strokeStyle = 'rgba(200,220,240,.7)'; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.moveTo(BULB.x - 14, BULB.y - BULB.r + 2); ctx.lineTo(BULB.x - 24, BULB.y - 6); ctx.lineTo(BULB.x - 16, BULB.y + 4); ctx.lineTo(BULB.x - 22, BULB.y + 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(BULB.x + 14, BULB.y - BULB.r + 2); ctx.lineTo(BULB.x + 22, BULB.y - 4); ctx.lineTo(BULB.x + 14, BULB.y + 2); ctx.stroke();
      ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(BULB.x - 6, BULB.y - BULB.r + 4); ctx.lineTo(BULB.x - 4, BULB.y); ctx.moveTo(BULB.x + 6, BULB.y - BULB.r + 4); ctx.lineTo(BULB.x + 3, BULB.y - 4); ctx.stroke();
      // 嚇呆的臉
      ctx.fillStyle = '#ddd'; ctx.font = `800 14px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('× ×', BULB.x, BULB.y + 18);
      if (Math.random() < 0.08) puff(BULB.x + rnd(-6, 6), BULB.y - 6, rnd(-8, 8), rnd(-30, -16), 'smoke', rnd(5, 8), rnd(1.2, 2));
      return;
    }
    const gl = ctx.createRadialGradient(BULB.x - 8, BULB.y - 10, 4, BULB.x, BULB.y, BULB.r);
    gl.addColorStop(0, k > 0.05 ? `rgba(255,252,220,${0.6 + 0.4 * k})` : 'rgba(210,230,245,.55)');
    gl.addColorStop(1, k > 0.05 ? `rgba(255,${200 + 40 * (1 - k)},${80 + 80 * (1 - k)},${0.35 + 0.6 * k})` : 'rgba(120,150,180,.35)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(BULB.x, BULB.y, BULB.r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.stroke();
    // 燈絲
    ctx.strokeStyle = k > 0.05 ? `rgba(255,${230 - 80 * k},${120 - 100 * k},1)` : '#6b5a48'; ctx.lineWidth = 2.2; ctx.beginPath();
    ctx.moveTo(BULB.x - 8, BULB.y - BULB.r + 2); ctx.lineTo(BULB.x - 8, BULB.y - 6);
    for (let i = 0; i <= 8; i++) ctx.lineTo(BULB.x - 8 + i * 2, BULB.y - 6 + (i % 2 ? -4 : 4));
    ctx.lineTo(BULB.x + 8, BULB.y - BULB.r + 2); ctx.stroke();
    // 臉：暗＝想睡、剛剛好＝開心、太亮＝流汗驚嚇
    const [lo, hi] = M.bandOf(cg.s, cg.lv);
    const mood = B < 3 ? 'sleep' : B < lo ? 'meh' : B <= hi ? 'happy' : 'hot';
    ctx.fillStyle = '#3a2a18'; ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2;
    const ey = BULB.y + 8;
    if (mood === 'sleep') { ctx.beginPath(); ctx.moveTo(BULB.x - 12, ey); ctx.lineTo(BULB.x - 5, ey); ctx.moveTo(BULB.x + 5, ey); ctx.lineTo(BULB.x + 12, ey); ctx.stroke(); label('z z', (BULB.x + 30), BULB.y - 24 - Math.sin(time * 2) * 4, { size: 12, color: '#cfe3ff' }); }
    else if (mood === 'hot') { ctx.beginPath(); ctx.arc(BULB.x - 8, ey, 3.2, 0, 7); ctx.arc(BULB.x + 8, ey, 3.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(BULB.x, ey + 11, 4, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#7fd0ff'; ctx.beginPath(); ctx.ellipse(BULB.x + 22, BULB.y - 4 + (time * 30) % 12, 3, 4.5, 0, 0, 7); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(BULB.x - 8, ey, 2.6, 0, 7); ctx.arc(BULB.x + 8, ey, 2.6, 0, 7); ctx.fill(); ctx.beginPath(); if (mood === 'happy') ctx.arc(BULB.x, ey + 5, 6, 0.15, Math.PI - 0.15); else { ctx.moveTo(BULB.x - 5, ey + 9); ctx.lineTo(BULB.x + 5, ey + 9); } ctx.stroke(); }
  }
  function drawBeaker() {
    const s = cg.s, W = water(), l = lvNow();
    // 加熱板（第 4 關）
    if (l.heater) {
      const heat = cg.input && cg.input.heat && cg.stage === 'play';
      rr(BK.x0 - 6, BK.y1 + 2, BK.x1 - BK.x0 + 12, 22, 6); ctx.fillStyle = '#39404c'; ctx.fill();
      ctx.fillStyle = heat ? `rgba(255,${90 + 40 * Math.sin(time * 20)},40,.95)` : '#5b2b22'; ctx.fillRect(BK.x0 + 10, BK.y1 + 6, BK.x1 - BK.x0 - 20, 6);
      if (heat && Math.random() < 0.4) puff(rnd(BK.x0 + 20, BK.x1 - 20), BK.y1 + 2, 0, rnd(-30, -10), 'spark', 2, 0.4, '#ff8a3d');
    }
    // 水的顏色：越熱越暖、冰水偏藍
    const warm = clamp((s.T - 5) / 55, 0, 1);
    ctx.fillStyle = `rgba(${90 + 80 * warm},${170 - 30 * warm},${230 - 120 * warm},.28)`;
    ctx.fillRect(BK.x0 + 4, BK.top, BK.x1 - BK.x0 - 8, BK.y1 - BK.top - 4);
    // 水面的波紋（攪拌時晃）
    ctx.strokeStyle = 'rgba(200,235,255,.7)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = BK.x0 + 4; x <= BK.x1 - 4; x += 6) { const y = BK.top + Math.sin(x * 0.08 + time * 3) * (1 + s.stir * 3); x === BK.x0 + 4 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
    if (l.temp < 10) for (let i = 0; i < 3; i++) { if (s.T < 12) emoji('🧊', BK.x0 + 40 + i * 70, BK.top + 8, 20); }
    // 電極
    for (let k = 0; k < 2; k++) {
      ctx.fillStyle = '#9aa3ad'; ctx.fillRect(EL[k] - 5, 250, 10, 200);
      ctx.fillStyle = k ? '#ff6b6b' : '#5aa8ff'; ctx.beginPath(); ctx.arc(EL[k], 262, 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `900 14px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(k ? '+' : '−', EL[k], 262);
    }
    // 溫度計（有加熱板或冰水的關卡）
    if (l.heater) {
      const tx = 412; ctx.fillStyle = 'rgba(255,255,255,.85)'; rr(tx - 5, 230, 10, 210, 5); ctx.fill();
      const f = clamp(s.T / 70, 0, 1); ctx.fillStyle = '#ff5a4a'; ctx.fillRect(tx - 3, 436 - f * 196, 6, f * 196); ctx.beginPath(); ctx.arc(tx, 440, 8, 0, 7); ctx.fill();
      label(`${Math.round(s.T)}°C`, tx + 2, 222, { size: fs(15), color: s.T < 25 ? '#9fd4ff' : '#ffb08a' });
    }
    // 糖分子（六角形，不帶電，隨便漂）
    for (const g of vis.sugar) {
      ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.ph * 0.3); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.fillStyle = 'rgba(255,240,250,.25)'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 6.5, Math.sin(a) * 6.5); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // 離子：＋ 鈉離子（橘）、－ 氯離子（綠）
    for (const p of vis.ions) {
      const r = p.q > 0 ? 6.5 : 8.5, a = Math.min(1, p.born * 3);
      ctx.globalAlpha = a; ctx.fillStyle = p.q > 0 ? '#ffb347' : '#5fe08a'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#1b2230'; ctx.font = `900 ${p.q > 0 ? 10 : 12}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.q > 0 ? '+' : '−', p.x, p.y + 0.5);
    }
    ctx.globalAlpha = 1;
    // 顆粒
    for (const g of vis.grains) { ctx.fillStyle = '#ffffff'; ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(0.4); ctx.fillRect(-g.r / 2, -g.r / 2, g.r, g.r); ctx.restore(); }
    // 杯子
    ctx.strokeStyle = 'rgba(220,240,255,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(BK.x0, BK.top - 24); ctx.lineTo(BK.x0, BK.y1); ctx.lineTo(BK.x1, BK.y1); ctx.lineTo(BK.x1, BK.top - 24); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,240,255,.35)'; ctx.lineWidth = 1.5; for (let y = BK.top + 30; y < BK.y1 - 10; y += 40) { ctx.beginPath(); ctx.moveTo(BK.x0 + 4, y); ctx.lineTo(BK.x0 + 18, y); ctx.stroke(); }
  }
  function drawJar(j) {
    const s = cg.s; if (j >= s.jars.length) return;
    const J = JAR[j], tilt = vis.jarTilt[j] * (j ? -1 : 1) * 1.05, mystery = lvNow().mystery, kind = s.jars[j];
    ctx.save(); ctx.translate(J.x, J.y); ctx.rotate(tilt);
    // 罐子
    ctx.fillStyle = 'rgba(230,240,250,.25)'; rr(-28, -36, 56, 72, 10); ctx.fill(); ctx.strokeStyle = 'rgba(230,240,250,.8)'; ctx.lineWidth = 2.5; ctx.stroke();
    const full = l2full(j);
    ctx.fillStyle = '#f7f7f2'; ctx.fillRect(-24, 32 - 60 * full, 48, 60 * full);
    ctx.fillStyle = mystery ? '#c9a2ff' : '#ff9f43'; rr(-30, -44, 60, 12, 5); ctx.fill();
    // 標籤
    ctx.fillStyle = '#fffbe8'; rr(-22, -14, 44, 26, 5); ctx.fill();
    ctx.fillStyle = '#2b2b2b'; ctx.font = `800 ${mystery ? 16 : 13}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const reveal = cg.stage === 'win' || cg.stage === 'fail';   // 結束後才揭曉哪罐是鹽
    ctx.fillText(!mystery ? T('鹽', 'Salt') : reveal ? (kind === 'salt' ? T('鹽', 'Salt') : T('糖', 'Sugar')) : (j ? 'B' : 'A'), 0, -1);
    ctx.restore();
    if (mystery && cg.stage !== 'play' && cg.stage !== 'ready') label(kind === 'salt' ? T('原來是鹽', 'It was salt') : T('原來是糖', 'It was sugar'), J.x, J.y + 52, { size: fs(13), color: kind === 'salt' ? '#ffd28a' : '#f3c6ff' });
  }
  function l2full(j) { const l = lvNow(); if (l.limit) return clamp(cg.s.left[j] / l.limit, 0, 1); return clamp(1 - cg.s.poured[j] / 12, 0.25, 1); }
  function drawTap() {
    // 清水桶和水龍頭（一直滴）
    rr(TAP.x - 30, TAP.y - 40, 60, 40, 8); ctx.fillStyle = '#2f6f9e'; ctx.fill();
    ctx.fillStyle = '#9fd4ff'; ctx.font = `800 12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(T('清水', 'Water'), TAP.x, TAP.y - 20);
    ctx.fillStyle = '#9aa3ad'; ctx.fillRect(TAP.x - 5, TAP.y, 10, 70); ctx.fillRect(TAP.x - 9, TAP.y + 66, 18, 8);
    ctx.fillStyle = 'rgba(150,215,255,.8)'; ctx.beginPath(); ctx.ellipse(TAP.x, TAP.y + 80 + (vis.drip * 16), 3, 4.5, 0, 0, 7); ctx.fill();
  }
  function drawMeter() {
    const s = cg.s, [lo, hi] = M.bandOf(s, cg.lv), m = METER, H = m.y1 - m.y0;
    const Y = (b) => m.y1 - (clamp(b, 0, 100) / 100) * H;
    rr(m.x - m.w / 2 - 4, m.y0 - 4, m.w + 8, H + 8, 10); ctx.fillStyle = '#0b1424'; ctx.fill(); ctx.strokeStyle = '#2a3f55'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,80,80,.55)'; ctx.fillRect(m.x - m.w / 2, Y(100), m.w, Y(92) - Y(100));
    ctx.fillStyle = 'rgba(95,224,138,.45)'; ctx.fillRect(m.x - m.w / 2, Y(hi), m.w, Y(lo) - Y(hi));
    ctx.strokeStyle = '#5fe08a'; ctx.lineWidth = 2; ctx.strokeRect(m.x - m.w / 2, Y(hi), m.w, Y(lo) - Y(hi));
    const B = vis.bulbBroken ? 100 : s.B;
    const g = ctx.createLinearGradient(0, m.y1, 0, m.y0); g.addColorStop(0, '#ffd34d'); g.addColorStop(1, '#ff8a3d');
    ctx.fillStyle = g; ctx.fillRect(m.x - m.w / 2 + 5, Y(B), m.w - 10, m.y1 - Y(B));
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(m.x - m.w / 2 - 12, Y(B) - 6); ctx.lineTo(m.x - m.w / 2 - 2, Y(B)); ctx.lineTo(m.x - m.w / 2 - 12, Y(B) + 6); ctx.fill();
    emoji('💡', m.x, m.y1 + 18, 16); label('🔥', m.x, Y(96), { size: fs(12) });
    label(T('目標', 'Goal'), m.x - m.w / 2 - 6, (Y(lo) + Y(hi)) / 2, { size: fs(12), color: '#9fe3b4', align: 'right' });
  }
  /** 最後一關：三位教授和現在的題目。 */
  function drawExam() {
    const s = cg.s, l = lvNow(); if (l.id !== 'thesis') return;
    for (let k = 0; k < 3; k++) {
      const x = 152 + k * 34, y = 140, done = k < s.q || s.res === 'win';
      emoji(done ? '😮' : '🤨', x, y + (cg.examT > 0 && k === s.q - 1 ? -Math.sin(cg.examT * 12) * 4 : 0), 26);
      if (done) label('✓', x + 12, y - 14, { size: fs(13), color: '#5fe08a' });
    }
    if (cg.stage === 'play') label(T(`第 ${s.q + 1} 題：${L(BAND_TEXT[s.q])}`, `Task ${s.q + 1}: ${L(BAND_TEXT[s.q])}`), 186, 176, { size: fs(14), color: '#ffe8a8' });
  }
  function drawHints() {
    if (cg.stage === 'ready' || (cg.stage === 'play' && !cg.demo && cg.s.t < 6 && cg.s.poured[0] + cg.s.poured[1] < 0.5)) {
      const b = Math.sin(time * 5) * 5;
      for (let j = 0; j < cg.s.jars.length; j++) label(T('👆 按住倒', '👆 Hold to pour'), JAR[j].x, JAR[j].y + 56 + b, { size: fs(14), color: '#ffd28a' });
    }
    if (cg.stage === 'play' && !cg.demo && cg.s.P[0] + cg.s.P[1] > 0.3 && cg.s.stir < 0.1) label(T('🌀 在水裡畫圈攪拌', '🌀 Stir in circles'), 320, BK.y1 - 30, { size: fs(14), color: '#cfe8ff' });
    if (cg.stage === 'play' && lvNow().heater && !cg.demo && cg.s.T < 22 && cg.s.left[0] < 1) label(T('🔥 按住加熱板', '🔥 Hold the hot plate'), 320, BK.y1 + 34, { size: fs(14), color: '#ffb08a' });
  }
  function drawHud() {
    screen();
    const s = cg.s, l = lvNow();
    ctx.fillStyle = 'rgba(5,11,24,.82)'; ctx.fillRect(0, 0, cw, HUD - 4);
    ctx.font = `800 ${cw < 420 ? 14 : 16}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const left = Math.max(0, l.time - s.t);
    ctx.fillStyle = left < 6 && cg.stage === 'play' ? '#ff8a7a' : '#fff';
    ctx.fillText(`⏱ ${Math.ceil(left)}`, 10, (HUD - 4) / 2);
    // 保持的進度
    const x0 = cw < 420 ? 62 : 80, x1 = cw - 56, w = Math.max(40, x1 - x0);
    const qn = l.band.length, done = cg.stage === 'win' ? 1 : (s.q + Math.min(1, s.held / l.hold)) / qn;
    rr(x0, 12, w, HUD - 28, 8); ctx.fillStyle = '#16263a'; ctx.fill();
    rr(x0, 12, Math.max(0, w * done), HUD - 28, 8); ctx.fillStyle = M.inBand(s, cg.lv) && cg.stage === 'play' ? '#5fe08a' : '#3a8f5a'; ctx.fill();
    for (let k = 1; k < qn; k++) { ctx.fillStyle = '#07101e'; ctx.fillRect(x0 + (w * k) / qn - 1, 12, 2, HUD - 28); }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `700 ${cw < 420 ? 12 : 13}px ${FONT}`;
    const txt = cg.stage === 'win' ? T('過關！', 'Cleared!') : qn > 1 ? T(`第 ${s.q + 1}/${qn} 題 · 綠色區 ${s.held.toFixed(1)}/${l.hold} 秒`, `Task ${s.q + 1}/${qn} · green ${s.held.toFixed(1)}/${l.hold} s`) : T(`💡 在綠色區 ${s.held.toFixed(1)} / ${l.hold} 秒`, `💡 In the green ${s.held.toFixed(1)} / ${l.hold} s`);
    ctx.fillText(txt, x0 + w / 2, (HUD - 4) / 2);
    world();
  }
  /** 最後一關過關：先蓋上「低分」的章，再出現 1903 的獎牌。 */
  function drawThesisEnd() {
    if (cg.stage !== 'win' || lvNow().id !== 'thesis') return;
    const t = cg.endT; if (t < 0.6) return;
    screen();
    const cx = cw / 2, cy = HUD + (ch - HUD) * 0.48, k = Math.min(1, (ch - HUD) / 420, cw / 520);
    ctx.fillStyle = `rgba(5,11,24,${Math.min(0.75, (t - 0.6) * 1.5)})`; ctx.fillRect(0, HUD - 4, cw, ch - HUD + 4);
    ctx.save(); ctx.translate(cx - 125 * k, cy); ctx.scale(k, k);
    ctx.fillStyle = '#f5ecd6'; ctx.fillRect(-70, -90, 140, 180); ctx.fillStyle = '#9a8a6a'; for (let i = 0; i < 8; i++) ctx.fillRect(-55, -66 + i * 16, 110 - (i % 3) * 20, 4);
    ctx.fillStyle = '#3b2a1a'; ctx.font = `800 15px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1884', 0, -80);
    if (t > 1.1) { const z = Math.max(1, 2.2 - (t - 1.1) * 6); ctx.save(); ctx.rotate(-0.25); ctx.scale(z, z); ctx.strokeStyle = '#d33'; ctx.lineWidth = 4; ctx.strokeRect(-56, -22, 112, 44); ctx.fillStyle = '#d33'; ctx.font = `900 ${lang ? 16 : 20}px ${FONT}`; ctx.fillText(T('低分 第四等', '4th class'), 0, 0); ctx.restore(); }
    ctx.restore();
    if (t > 2.2) {
      const z = Math.min(1, (t - 2.2) * 3);
      ctx.save(); ctx.translate(cx + 125 * k, cy); ctx.scale(k * z, k * z);
      const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 110); g.addColorStop(0, 'rgba(255,220,120,.6)'); g.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 110, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(0, 0, 56, 0, 7); ctx.fill(); ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 5; ctx.stroke();
      ctx.font = `48px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏅', 0, -2);
      ctx.fillStyle = '#fff'; ctx.font = `900 22px ${FONT}`; ctx.fillText('1903', 0, 80);
      ctx.font = `800 14px ${FONT}`; ctx.fillText(T('諾貝爾化學獎', 'Nobel Prize'), 0, 102);
      ctx.restore();
      if (!cg.medal) { cg.medal = true; confetti(wx(cx + 125 * k), wy(cy)); ding(); }
    }
    if (t > 1.6) { ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(30 * k)}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('→', cx, cy); ctx.font = `700 ${Math.round(14 * k + 2)}px ${FONT}`; ctx.fillStyle = '#ffe8a8'; ctx.fillText(T('19 年後', '19 years later'), cx, cy + 28 * k); }
    world();
  }
  function drawBulbScene() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#0c1a2c'); g.addColorStop(1, '#162a3f'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    const B = vis.bulbBroken ? 0 : cg.s.B;
    if (B > 2) { ctx.fillStyle = `rgba(255,220,140,${0.12 * B / 100})`; ctx.fillRect(0, 0, cw, ch); }
    world();
    // 桌子
    ctx.fillStyle = '#4a3627'; ctx.fillRect(-400, BK.y1 + 24, 1440, 300); ctx.fillStyle = '#5d4532'; ctx.fillRect(-400, BK.y1 + 24, 1440, 6);
    drawWires(); drawBattery();
    if (lvNow().faucet) drawTap();
    drawBeaker(); drawJar(0); drawJar(1); drawBulb(); drawMeter(); drawExam(); drawParts(); drawHints();
    if (cg.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,240,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); world(); }
    drawHud(); drawThesisEnd();
  }

  // ---------- 玩法二：溫度密碼 ----------
  const STN = ['bento', 'cricket', 'climate'];
  const STN_TEXT = { bento: ['🍱', ['便當賽跑', 'Lunchbox race'], ['便當', 'Lunch']], cricket: ['🦗', ['蟋蟀溫度計', 'Cricket thermometer'], ['蟋蟀', 'Cricket']], climate: ['🌍', ['1896 手算地球', 'Earth by hand, 1896'], ['地球', 'Earth']] };
  const PLACE_TEXT = { fridge: ['🧊', ['冰箱', 'Fridge']], room: ['🏫', ['教室', 'Classroom']], car: ['🚗', ['夏天的車裡', 'Car in summer']] };
  function markDone(k) { if (!tdone[k]) { tdone[k] = true; save('kidsci-svante-temp', tdone); } }
  function setStation(k) { tb.st = k; parts.length = 0; pop(620, 0.08); if (k === 'cricket' && tb.cricket.phase === 'idle') newCricket(); renderPanel(); }
  function bentoPick(id) { if (tb.bento.pick) return; ac(); tb.bento.pick = id; tb.bento.h = 0; tb.bento.run = true; pop(700, 0.1); renderPanel(); }
  function bentoAgain() { tb.bento = { pick: null, h: 0, run: false }; renderPanel(); }
  function newCricket() { const T0 = 14 + Math.floor(Math.random() * 13); tb.cricket = { T: T0, phase: 'idle', t: 0, count: 0, chirps: 0, next: 0, pick: null, hop: 0, seed: Math.floor(Math.random() * 3) }; }
  function cricketStart() { ac(); const c = tb.cricket; c.phase = 'count'; c.t = 0; c.count = 0; c.chirps = 0; c.next = 0.35; pop(500, 0.1); renderPanel(); }
  function cricketTap() { const c = tb.cricket; if (c.phase !== 'count') return; c.count++; pop(900 + c.count * 10, 0.07); buzz(15); updateTemp(true); }
  function cricketPick(v) {
    const c = tb.cricket; if (c.phase !== 'answer') return;
    c.pick = v;
    if (v === c.T) { c.phase = 'done'; ding(); confetti(320, 160, 0.6); markDone('cricket'); buzz([30, 30, 60]); }
    else { tone('triangle', 240, 160, 0.25, 0.12); buzz(60); }
    renderPanel();
  }
  function calcCell() {
    const c = tb.climate, n = M.GRID.bands * M.GRID.seasons; if (c.cells >= n) return;
    ac(); c.cells++; tone('triangle', 1400 + rnd(-200, 200), 900, 0.06, 0.06); burst('highpass', 4000, 3000, 0.08, 0.08);
    if (c.cells >= n) { ding(); c.t = 0; }
    renderPanel();
  }
  function climatePick(i) {
    const c = tb.climate; if (c.quiz === 'right') return;
    if (i === 0) { c.quiz = 'right'; c.wrong = null; ding(); confetti(320, 200, 0.7); markDone('climate'); unlock('climate'); buzz([30, 30, 60]); }
    else { c.wrong = i; tone('triangle', 240, 160, 0.25, 0.12); buzz(60); }
    renderPanel();
  }
  function stepTemp(dt) {
    stepParts(dt);
    const b = tb.bento;
    if (b.run) {
      b.h = Math.min(8, b.h + dt * 1.1);
      if (Math.random() < dt * 6) tone('sine', 1800, 1700, 0.03, 0.02);
      if (b.h >= 8) { b.run = false; markDone('bento'); ding(); if (b.pick === 'car') confetti(320, 200, 0.6); renderPanel(); }
    }
    const c = tb.cricket;
    c.hop = Math.max(0, c.hop - dt * 4);
    if (c.phase === 'count' || c.phase === 'idle' || c.phase === 'answer' || c.phase === 'done') {
      // 蟋蟀一直叫：每秒叫 (T-5)/8 聲
      c.next -= dt;
      if (c.next <= 0 && tab === 'temp' && tb.st === 'cricket') {
        c.next = 8 / Math.max(1, M.chirpsIn8(c.T));
        c.hop = 1;
        if (c.phase === 'count') c.chirps++;
        tone('square', 4400, 4200, 0.05, 0.025); tone('square', 4400, 4200, 0.05, 0.025, 0.07);
      }
    }
    if (c.phase === 'count') { c.t += dt; if (c.t >= 8) { c.phase = 'answer'; pop(600, 0.1); renderPanel(); } }
    tb.climate.t += dt;
  }
  function drawTempScene() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#0c1a2c'); g.addColorStop(1, '#13263a'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 上面的分站條
    ctx.fillStyle = 'rgba(5,11,24,.82)'; ctx.fillRect(0, 0, cw, HUD - 4);
    ctx.font = `800 ${cw < 420 ? 13 : 15}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    const w = (cw - 60) / 3;
    STN.forEach((k, i) => { const on = tb.st === k; ctx.fillStyle = on ? '#ffd28a' : tdone[k] ? '#9fe3b4' : '#a9bacb'; ctx.fillText(`${tdone[k] ? '✓' : STN_TEXT[k][0]} ${L(STN_TEXT[k][cw < 560 ? 2 : 1])}`, 10 + w * i + w / 2, (HUD - 4) / 2); if (on) ctx.fillRect(10 + w * i + 12, HUD - 8, w - 24, 3); });
    world();
    if (tb.st === 'bento') drawBento(); else if (tb.st === 'cricket') drawCricket(); else drawClimate();
    drawParts();
  }
  function drawBento() {
    const b = tb.bento;
    label(T(`⏰ 過了 ${b.h.toFixed(1)} 小時`, `⏰ ${b.h.toFixed(1)} hours later`), 320, 30, { size: fs(18), color: '#ffe8a8' });
    M.PLACES.forEach((p, i) => {
      const x = 110 + i * 210, y = 250, spoiled = b.h >= M.spoilHour(p.T);
      // 地方
      const bg = p.id === 'fridge' ? '#2a5878' : p.id === 'room' ? '#5a4a2a' : '#7a3426';
      rr(x - 95, 70, 190, 370, 18); ctx.fillStyle = bg; ctx.fill();
      if (p.id === 'car') { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(x + 62, 104, 18 + Math.sin(time * 3) * 2, 0, 7); ctx.fill(); }
      emoji(PLACE_TEXT[p.id][0], x, 112, 34);
      label(L(PLACE_TEXT[p.id][1]), x, 152, { size: fs(16) });
      label(`🌡️ ${p.T}°C`, x, 178, { size: fs(15), color: p.T > 30 ? '#ffb08a' : p.T < 10 ? '#9fd4ff' : '#fff' });
      // 便當
      rr(x - 62, y - 10, 124, 84, 12); ctx.fillStyle = spoiled ? '#6f8f3a' : '#f4e3c3'; ctx.fill(); ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = spoiled ? '#55702a' : '#ffffff'; ctx.beginPath(); ctx.ellipse(x - 24, y + 32, 28, 26, 0, 0, 7); ctx.fill();
      emoji(spoiled ? '🤢' : '🍳', x + 30, y + 18, 24); emoji(spoiled ? '🦠' : '🥦', x + 30, y + 52, 20);
      // 細菌：用點點數量表示（真的數量多到畫不完，用「變成幾倍」的次方算）
      const n = Math.min(70, Math.round(Math.log2(M.germs(p.T, b.h)) * 5));
      for (let k = 0; k < n; k++) { const a = k * 2.4, r = 6 + (k * 7) % 52; ctx.fillStyle = `rgba(120,230,90,${0.75})`; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.1, y + 32 + Math.sin(a) * r * 0.7, 2.6, 0, 7); ctx.fill(); }
      if (spoiled) { emoji('🪰', x + Math.cos(time * 3 + i) * 40, y - 30 + Math.sin(time * 5) * 10, 20); ctx.strokeStyle = 'rgba(160,220,80,.7)'; ctx.lineWidth = 3; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * 24, y - 18); ctx.quadraticCurveTo(x + k * 24 + 10, y - 34 - Math.sin(time * 4 + k) * 4, x + k * 24, y - 50); ctx.stroke(); } }
      const germs = M.germs(p.T, b.h);
      label(spoiled ? T('壞掉了！', 'Gone bad!') : `🦠 ×${germs >= 1000 ? Math.round(germs).toLocaleString() : germs < 10 ? germs.toFixed(1) : Math.round(germs)}`, x, y + 106, { size: fs(15), color: spoiled ? '#c8ff7a' : '#e6f3ff' });
      if (b.pick === p.id) label(T('👆 你猜', '👆 Your guess'), x, y + 140, { size: fs(14), color: '#ffd28a' });
      if (!b.pick) label(T('👆 點我', '👆 Tap'), x, y + 140 + Math.sin(time * 5) * 4, { size: fs(14), color: '#ffd28a' });
    });
  }
  function drawCricket() {
    const c = tb.cricket;
    // 夜晚的草地
    ctx.fillStyle = '#f4f0d0'; ctx.beginPath(); ctx.arc(540, 70, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#1f4a2c'; ctx.fillRect(-400, 380, 1440, 300);
    ctx.strokeStyle = '#2f6b3d'; ctx.lineWidth = 3; for (let x = -60; x < 700; x += 14) { ctx.beginPath(); ctx.moveTo(x, 384); ctx.quadraticCurveTo(x + 4, 350, x + 8 + Math.sin(time + x) * 3, 330 + (x % 3) * 10); ctx.stroke(); }
    // 蟋蟀
    const hop = c.hop;
    ctx.save(); ctx.translate(250, 320 - hop * 18); ctx.scale(1 + hop * 0.08, 1 - hop * 0.05); emoji('🦗', 0, 0, 96); ctx.restore();
    if (hop > 0.3) { label(T('唧！', 'Chirp!'), 250 + 70, 230, { size: fs(26), color: '#fff3a8' }); ctx.strokeStyle = `rgba(255,243,168,${hop})`; ctx.lineWidth = 3; for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(250, 300, 50 + k * 18 * (1.2 - hop), -0.9, -0.2); ctx.stroke(); } }
    // 溫度計（猜對才看得到）
    const show = c.phase === 'done', tx = 480;
    ctx.fillStyle = 'rgba(255,255,255,.9)'; rr(tx - 10, 120, 20, 220, 10); ctx.fill();
    const f = show ? clamp(c.T / 35, 0, 1) : 0.5;
    ctx.fillStyle = show ? '#ff5a4a' : '#888'; ctx.fillRect(tx - 5, 330 - f * 200, 10, f * 200); ctx.beginPath(); ctx.arc(tx, 344, 16, 0, 7); ctx.fill();
    label(show ? `${c.T}°C` : '?°C', tx, 100, { size: fs(24), color: show ? '#ffb08a' : '#cfd8e3' });
    // 計時和數到幾
    if (c.phase === 'count') {
      const k = c.t / 8;
      ctx.strokeStyle = '#2a3f55'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(110, 140, 50, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(110, 140, 50, -Math.PI / 2, -Math.PI / 2 + k * 6.283); ctx.stroke();
      label(`${Math.max(0, 8 - c.t).toFixed(1)}`, 110, 140, { size: fs(24) });
      label(T('秒', 's'), 110, 205, { size: fs(14), color: '#a9bacb' });
    }
    if (c.phase !== 'idle') label(T(`你數到 ${c.count} 聲`, `You counted ${c.count}`), 250, 420, { size: fs(20), color: '#ffe8a8' });
    if (c.phase === 'count') label(T('👆 牠每叫一聲就點一下', '👆 Tap every time it chirps'), 250, 455, { size: fs(14), color: '#cfe8ff' });
    if (c.phase === 'answer' || c.phase === 'done') label(T(`真的叫了 ${c.chirps} 聲 → ${c.chirps} + 5 = ${c.chirps + 5}°C`, `It really chirped ${c.chirps} times → ${c.chirps} + 5 = ${c.chirps + 5}°C`), 320, 470, { size: fs(15), color: c.phase === 'done' ? '#9fe3b4' : '#a9bacb' });
  }
  function drawClimate() {
    const c = tb.climate, n = M.GRID.bands * M.GRID.seasons, k = c.cells / n, doneAll = c.cells >= n;
    // 地球和二氧化碳的被子
    const ex = 170, ey = 250, r = 92;
    const warm = doneAll ? Math.min(1, c.t / 2) : 0;
    const hg = ctx.createRadialGradient(ex, ey, r, ex, ey, r + 34 + warm * 12); hg.addColorStop(0, `rgba(255,${190 - 60 * warm},90,${0.35 + 0.4 * warm})`); hg.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(ex, ey, r + 34 + warm * 12, 0, 7); ctx.fill();
    const eg = ctx.createRadialGradient(ex - 30, ey - 30, 10, ex, ey, r); eg.addColorStop(0, '#6fc3ff'); eg.addColorStop(1, '#1f5fa8');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#3fae5a'; ctx.beginPath(); ctx.ellipse(ex - 20, ey - 20, 34, 24, 0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(ex + 34, ey + 30, 26, 34, -0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, ey - r + 10, 34, 10, 0, 0, 7); ctx.fill();
    // 太陽光進來、熱被留住
    emoji('☀️', 40, 70, 40);
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { const o = (time * 60 + i * 40) % 120; ctx.beginPath(); ctx.moveTo(60 + o * 0.5, 90 + o * 0.6); ctx.lineTo(70 + o * 0.5, 102 + o * 0.6); ctx.stroke(); }
    label(T('CO₂ ×2', 'CO₂ ×2'), ex, ey + r + 42, { size: fs(16), color: '#ffd28a' });
    // 筆記本的格子
    const gx = 330, gy = 70, cwid = 62, chei = 52;
    rr(gx - 16, gy - 34, cwid * M.GRID.seasons + 32, chei * M.GRID.bands + 56, 12); ctx.fillStyle = '#f5ecd6'; ctx.fill();
    ctx.fillStyle = '#3b2a1a'; ctx.font = `800 13px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(T('阿瑞尼斯的筆記', "Arrhenius's notebook"), gx + cwid * M.GRID.seasons / 2, gy - 17);
    for (let i = 0; i < n; i++) {
      const col = i % M.GRID.seasons, row = Math.floor(i / M.GRID.seasons), x = gx + col * cwid, y = gy + row * chei;
      ctx.strokeStyle = '#b8a888'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, cwid, chei);
      if (i < c.cells) { ctx.fillStyle = '#2b4a8a'; ctx.font = `700 13px ${FONT}`; ctx.fillText('✏️ ✓', x + cwid / 2, y + chei / 2); }
    }
    if (!doneAll) label(T(`算了 ${c.cells} / ${n} 格（他算了上萬次！）`, `${c.cells} / ${n} boxes done (he did over ten thousand!)`), gx + cwid * M.GRID.seasons / 2, gy + chei * M.GRID.bands + 40, { size: fs(14), color: '#ffe8a8' });
    // 算完：兩個溫度計比一比
    if (doneAll) {
      const by = 470, bx = [370, 500];
      [[T('1896 手算', '1896 by hand'), (M.CO2_1896[0] + M.CO2_1896[1]) / 2, '#ff8a3d', '5–6°C'], [T('今天的電腦', "Today's computers"), M.CO2_BEST, '#5fe08a', T('約 3°C', '≈3°C')]].forEach(([name, v, col, txt], i) => {
        const h = Math.min(1, warm) * v * 16; ctx.fillStyle = col; ctx.fillRect(bx[i] - 18, by - h, 36, h);
        label(txt, bx[i], by - h - 14, { size: fs(15), color: col });
        label(name, bx[i], by + 16, { size: fs(13), color: '#e6f3ff' });
      });
    }
    void k;
  }

  // ---------- 版面 ----------
  function bulbTalk() {
    const l = lvNow(), s = cg.s, [lo, hi] = M.bandOf(s, cg.lv);
    if (cg.stage === 'ready') return L(READY[l.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>倒一點、攪一攪、等它溶掉再看亮度</b>；太亮就加水。換你試試看！', 'See? <b>Pour a little, stir, and wait for it to dissolve before judging the brightness</b>. Too bright? Add water. Your turn!') : L(CLEAR[l.id]);
    if (cg.stage === 'fail') return `${L(FAIL[s.why])} ${L(FIX[s.why])}${cg.fresh === 'lowgrade' ? T(' 你拿到一張<b>紀錄卡</b>：阿瑞尼斯的論文也被打過低分！', ' You got a <b>record card</b>: Arrhenius’s thesis got a low grade too!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>倒一點、攪拌、等鹽溶掉</b>，看燈泡的亮度再決定要不要多倒。', 'Watch the Captain: <b>pour a little, stir, let the salt dissolve</b>, then check the bulb before pouring more.');
    if (s.B > 88) return T('<b>太亮了！快按「💧 加水」！</b>燈泡要燒掉了！', '<b>Too bright! Press “💧 Add water” now!</b> The bulb is about to burn out!');
    if (s.B > hi) return T('比綠色區亮了，按<b>💧 加水</b>把鹽水沖淡一點。', 'Brighter than the green zone. Press <b>💧 Add water</b> to weaken the salt water a bit.');
    if (s.P[0] + s.P[1] > 0.5) return T('杯底還有<b>沒溶掉的顆粒</b>，等一下燈還會變亮！<b>攪一攪</b>溶得比較快。', 'There are <b>undissolved grains</b> at the bottom, so the bulb will get brighter in a moment! <b>Stir</b> to dissolve them faster.');
    if (l.mystery && s.G > 0.2 && s.S < 0.1) return T('這罐溶掉了，可是<b>沒有 ＋ 和 －</b>，燈也不亮……這是<b>糖</b>！換另一罐。', 'That dissolved, but there is <b>no ＋ or －</b> and the bulb stays dark… it is <b>sugar</b>! Try the other jar.');
    if (l.heater && s.left[0] <= 0 && s.B < lo) return T('鹽倒完了。<b>按住🔥加熱</b>，水暖了離子游得快，燈就變亮。', 'The salt is all poured. <b>Hold 🔥 Heat</b>: in warm water the ions swim faster and the bulb gets brighter.');
    if (M.inBand(s, cg.lv)) return l.faucet ? T('<b>剛剛好！</b>水龍頭在沖淡，燈變暗一點就再<b>補一點點鹽</b>。', '<b>Just right!</b> The tap keeps diluting, so when it dims <b>add a pinch more salt</b>.') : T('<b>剛剛好！</b>讓燈留在綠色區……', '<b>Just right!</b> Keep the bulb in the green zone…');
    if (l.id === 'thesis') return T(`教授的第 ${s.q + 1} 題：<b>${L(BAND_TEXT[s.q])}</b>。看右邊的綠色區。`, `Professor's task ${s.q + 1}: <b>${L(BAND_TEXT[s.q]).toLowerCase()}</b>. Watch the green zone on the right.`);
    if (s.B < 3 && s.S < 0.05) return T('水本身幾乎不導電。<b>按住鹽罐</b>倒一點鹽進去！', 'Plain water hardly conducts at all. <b>Hold the salt jar</b> to pour some salt in!');
    return T('再一點點！鹽<b>拆成越多離子</b>，燈越亮。', 'A little more! The <b>more ions</b> the salt makes, the brighter the bulb.');
  }
  function tempTalk() {
    if (tb.st === 'bento') {
      const b = tb.bento;
      if (!b.pick) return T('三個一樣的便當放在不同的地方。<b>哪一個最快壞掉？</b>點一個猜猜看！', 'Three identical lunchboxes in three places. <b>Which goes bad first?</b> Tap one to guess!');
      if (b.run) return T('快轉中……看細菌<b>變多的速度</b>！', 'Fast-forwarding… watch how fast the germs <b>multiply</b>!');
      return (b.pick === 'car' ? T('<b>猜對了！</b>', '<b>Right!</b> ') : T('<b>是夏天的車裡！</b>', '<b>It was the car in summer!</b> ')) + T('溫度高 10 度，細菌長大和化學反應大約<b>快 2 倍</b>。這就是阿瑞尼斯研究的「溫度密碼」。便當要放冰箱，吃之前不要在外面放太久！', 'For every 10 degrees warmer, germs grow and chemical reactions go roughly <b>twice as fast</b>. That is the “temperature code” Arrhenius studied. Keep lunch in the fridge and do not leave it out for long!');
    }
    if (tb.st === 'cricket') {
      const c = tb.cricket;
      if (c.phase === 'idle') return T('蟋蟀是<b>活的溫度計</b>！天氣越熱，牠身體裡的化學反應越快，叫得越快。按「開始數」，<b>數 8 秒</b>牠叫幾聲。', 'A cricket is a <b>living thermometer</b>! The warmer it is, the faster the chemistry in its body runs and the faster it chirps. Press “Start counting” and <b>count its chirps for 8 seconds</b>.');
      if (c.phase === 'count') return T('<b>牠每叫一聲，就點一下🦗！</b>', '<b>Tap 🦗 every time it chirps!</b>');
      if (c.phase === 'answer') return c.pick !== null ? T(`再想想：<b>叫的次數 + 5</b> 就是溫度。牠叫了 ${c.chirps} 聲。`, `Think again: <b>chirps + 5</b> is the temperature. It chirped ${c.chirps} times.`) : T(`8 秒數到 <b>${c.count}</b> 聲。規則：<b>叫的次數 + 5 ＝ 攝氏溫度</b>。現在幾度？`, `You counted <b>${c.count}</b> chirps in 8 seconds. The rule: <b>chirps + 5 = degrees Celsius</b>. What is the temperature?`);
      return T(`<b>答對了！${c.T}°C。</b>這個「數蟋蟀」的規則是美國的多爾貝爾在 1897 年寫的；阿瑞尼斯的溫度研究可以解釋為什麼會這樣。`, `<b>Right! ${c.T}°C.</b> The cricket-counting rule was written down by Amos Dolbear in America in 1897; Arrhenius's work on temperature helps explain why it works.`);
    }
    const c = tb.climate, n = M.GRID.bands * M.GRID.seasons;
    if (c.cells < n) return T('1896 年沒有電腦！阿瑞尼斯想知道：<b>空氣裡的二氧化碳變兩倍，地球會變多熱？</b>他把地球分成很多格，一格一格用紙筆算。<b>點「✏️ 算一格」</b>幫他算！', 'There were no computers in 1896! Arrhenius wanted to know: <b>if the carbon dioxide in the air doubled, how much warmer would Earth get?</b> He split Earth into many boxes and worked each one out with pencil and paper. <b>Press “✏️ Work out a box”</b> to help!');
    if (c.quiz === 'right') return T('<b>答對了！</b>二氧化碳像被子，讓太陽給的熱比較不容易跑掉。阿瑞尼斯手算的答案（5–6 度）比今天的電腦模型（大約 3 度）大，但他在 100 多年前就想到了！', '<b>Right!</b> Carbon dioxide works like a blanket, so the Sun’s heat escapes less easily. His hand-worked answer (5–6 degrees) is bigger than today’s computer models (about 3 degrees), but he worked it out more than 100 years ago!');
    if (c.wrong !== null) return T('再想想：二氧化碳自己不會發熱，也不會擋住太陽……它比較像什麼？', 'Think again: carbon dioxide does not make heat itself, and it does not block the Sun… what is it more like?');
    return T('算完了！他算出地球大約會<b>暖 5 到 6 度</b>。今天的電腦算出大約 3 度。那<b>二氧化碳像什麼</b>？', 'Done! He worked out that Earth would get about <b>5 to 6 degrees warmer</b>. Today’s computers say about 3 degrees. So <b>what is carbon dioxide like</b>?');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('阿瑞尼斯紀錄卡', 'Arrhenius record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.date}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'bulb' ? cg.stage === 'play' || cg.stage === 'ready' : true;
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'bulb') {
      const l = lvNow(), top = unlockedLevel(), st = cg.stage, two = cg.s.jars.length > 1;
      const jarName = (j) => (l.mystery ? T(`罐子 ${j ? 'B' : 'A'}`, `Jar ${j ? 'B' : 'A'}`) : T('倒鹽', 'Pour salt'));
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">💡 ${T('開始點燈！', 'Light it up!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad sv${l.heater ? ' heat' : ''}">
            <button class="pm hold" id="pour0" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">${l.mystery ? '🫙' : '🧂'}</span><span>${jarName(0)}</span></button>
            ${two ? `<button class="pm hold" id="pour1" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🫙</span><span>${jarName(1)}</span></button>` : ''}
            ${l.heater ? `<button class="pm hold" id="heat" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🔥</span><span>${T('加熱', 'Heat')}</span></button>` : ''}
            <button class="pm hold" id="stir" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🥄</span><span>${T('攪拌', 'Stir')}</span></button>
            <button class="pm" id="water" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">💧</span><span>${T('加水', 'Add water')}</span></button>
          </div>
          <p class="keys">${T(`鍵盤：按住 ←${two ? '／→' : ''} 倒${two ? '（A／B）' : ''}、按住 ↓ 攪拌、↑ 加水${l.heater ? '、按住 H 加熱' : ''}`, `Keyboard: hold ←${two ? ' / →' : ''} to pour${two ? ' (A / B)' : ''}, hold ↓ to stir, ↑ to add water${l.heater ? ', hold H to heat' : ''}`)}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('燈亮了，過關！', 'It shines. Cleared!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ ${M.PAR[cg.lv]} 秒內（你用了 ${cg.s.t.toFixed(1)} 秒）　★ 燈泡沒有差點燒掉（最亮 ${Math.round(cg.s.maxB)}，要低於 92）`, `★ Clear it　★ Within ${M.PAR[cg.lv]} s (you took ${cg.s.t.toFixed(1)} s)　★ Never nearly burn the bulb (brightest ${Math.round(cg.s.maxB)}, keep under 92)`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：溫度密碼 →', 'Next: the temperature code →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((lv, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[lv.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[lv.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startBulb());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('temp'));
      $('#water')?.addEventListener('click', addWater);
      bindHold($('#pour0'), (on) => { cg.held.pour = on ? 0 : cg.held.pour === 0 ? -1 : cg.held.pour; });
      bindHold($('#pour1'), (on) => { cg.held.pour = on ? 1 : cg.held.pour === 1 ? -1 : cg.held.pour; });
      bindHold($('#stir'), (on) => { cg.held.stir = on; });
      bindHold($('#heat'), (on) => { cg.held.heat = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      bulbKey = ''; updateBulb();
    } else {
      const st = tb.st, b = tb.bento, c = tb.cricket, cl = tb.climate, n = M.GRID.bands * M.GRID.seasons;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('三站', 'Three stations')}">${STN.map((k) => `<button type="button" data-stn="${k}" aria-pressed="${st === k}" class="${tdone[k] ? 'got' : ''}"><span class="big">${STN_TEXT[k][0]}</span><span>${L(STN_TEXT[k][1])}</span>${tdone[k] ? '<small>✓</small>' : ''}</button>`).join('')}</div>
        ${st === 'bento' ? `${!b.pick ? `<fieldset class="quiz"><legend><i>?</i>${T('哪一個便當最快壞掉？', 'Which lunchbox goes bad first?')}</legend><div class="three">${M.PLACES.map((p) => `<button type="button" data-place="${p.id}">${PLACE_TEXT[p.id][0]} ${L(PLACE_TEXT[p.id][1])}<small>${p.T}°C</small></button>`).join('')}</div></fieldset>` : ''}
          ${b.pick && !b.run ? `<p class="fact">🌡️ ${T('遊戲的規則：<b>溫度高 10 度，細菌多一倍的時間就少一半</b>。35°C 大約 20 分鐘多一倍；冰箱裡幾乎長不大。', 'Game rule: <b>10 degrees warmer halves the time germs need to double</b>. At 35°C they double in about 20 minutes; in the fridge they hardly grow.')}</p><div class="row2"><button class="cta next" id="tocricket" type="button">${T('下一站：蟋蟀溫度計 →', 'Next: cricket thermometer →')}</button><button class="ghost" id="bagain" type="button">⟲ ${T('再看一次', 'Watch again')}</button></div>` : ''}` : ''}
        ${st === 'cricket' ? `${c.phase === 'idle' ? `<button class="cta" id="cstart" type="button">⏱️ ${T('開始數 8 秒', 'Start counting 8 s')}</button>` : ''}
          ${c.phase === 'count' ? `<button class="cta tapbig" id="ctap" type="button">🦗 ${T('唧！（點一下）', 'Chirp! (tap)')}</button><p class="keys">${T('鍵盤：空白鍵', 'Keyboard: Space')}</p>` : ''}
          ${c.phase === 'answer' ? `<fieldset class="quiz"><legend><i>?</i>${T(`數到 ${c.count} 聲，現在幾度？`, `${c.count} chirps: what is the temperature?`)}</legend><div class="three">${M.cricketChoices(c.T, c.seed).map((v) => `<button type="button" data-ct="${v}" class="${c.pick === v ? 'wrong' : ''}">🌡️ ${v}°C</button>`).join('')}</div></fieldset>` : ''}
          ${c.phase === 'done' ? `<div class="row2"><button class="cta next" id="toclimate" type="button">${T('下一站：1896 手算地球 →', 'Next: Earth by hand, 1896 →')}</button><button class="ghost" id="cagain" type="button">⟲ ${T('換一個晚上', 'Another night')}</button></div>` : ''}` : ''}
        ${st === 'climate' ? `${cl.cells < n ? `<button class="cta" id="calc" type="button">✏️ ${T(`算一格（${cl.cells} / ${n}）`, `Work out a box (${cl.cells} / ${n})`)}</button>` : ''}
          ${cl.cells >= n ? `<fieldset class="quiz"><legend><i>?</i>${T('二氧化碳讓地球變暖，它像……', 'Carbon dioxide warms Earth. It is like…')}</legend>
            ${[[T('🧣 一條被子：讓熱比較不容易跑掉', '🧣 A blanket: heat escapes less easily')], [T('🔥 一個火爐：自己會發熱', '🔥 A stove: it makes its own heat')], [T('🪞 一面鏡子：把太陽光擋回去', '🪞 A mirror: it bounces sunlight away')]].map(([t], i) => `<button type="button" data-cq="${i}" class="${cl.quiz === 'right' && i === 0 ? 'right' : cl.wrong === i ? 'wrong' : ''}" ${cl.quiz === 'right' ? 'disabled' : ''}>${t}</button>`).join('')}</fieldset>` : ''}
          ${cl.quiz === 'right' ? `<div class="badge"><span class="big">🔐</span><b>${T('溫度密碼解開了！', 'Temperature code cracked!')}</b><span>${T('便當、蟋蟀、地球，都跟溫度有關。', 'Lunchboxes, crickets and Earth all follow temperature.')}</span></div>
            <p class="fact">🎧 ${T(`想聽阿瑞尼斯怎麼被打低分又逆襲？聽 <a href="${C.podcast.url}">C.23</a>。`, `How did Arrhenius bounce back from a low grade? Listen to <a href="${C.podcast.url}">C.23</a>.`)}</p>` : ''}` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${tdone.bento ? 'done' : ''}">${T('猜猜哪個便當最快壞掉，快轉看結果', 'Guess which lunchbox goes bad first and fast-forward')}</li>
          <li class="${tdone.cricket ? 'done' : ''}">${T('數蟋蟀 8 秒叫幾聲，算出溫度', 'Count a cricket’s chirps for 8 s and work out the temperature')}</li>
          <li class="${tdone.climate ? 'done' : ''}">${T('幫阿瑞尼斯手算二氧化碳和地球溫度', 'Help Arrhenius work out CO₂ and Earth’s temperature by hand')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-stn]').forEach((x) => { x.onclick = () => setStation(x.dataset.stn); });
      panel.querySelectorAll('[data-place]').forEach((x) => { x.onclick = () => bentoPick(x.dataset.place); });
      panel.querySelectorAll('[data-ct]').forEach((x) => { x.onclick = () => cricketPick(+x.dataset.ct); });
      panel.querySelectorAll('[data-cq]').forEach((x) => { x.onclick = () => climatePick(+x.dataset.cq); });
      $('#tocricket')?.addEventListener('click', () => setStation('cricket'));
      $('#toclimate')?.addEventListener('click', () => setStation('climate'));
      $('#bagain')?.addEventListener('click', bentoAgain);
      $('#cstart')?.addEventListener('click', cricketStart);
      $('#ctap')?.addEventListener('pointerdown', (e) => { e.preventDefault(); cricketTap(); });
      $('#ctap')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); cricketTap(); } });
      $('#cagain')?.addEventListener('click', () => { newCricket(); renderPanel(); });
      $('#calc')?.addEventListener('click', calcCell);
      tempKey = ''; updateTemp();
    }
    panel.querySelectorAll('[data-rec]').forEach((x) => { x.onclick = () => { cg.showRec = cg.showRec === x.dataset.rec ? null : x.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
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
  let bulbKey = '', tempKey = '';
  function updateBulb() {
    if (tab !== 'bulb' || !$('#talk')) return;
    const s = cg.s, talk = bulbTalk(), [lo, hi] = M.bandOf(s, cg.lv);
    const key = `${talk}|${cg.stage}|${lang}|${s.B > hi}|${s.P[0] + s.P[1] > 0.3}`;
    if (key === bulbKey) return; bulbKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#water')?.classList.toggle('alert', s.B > hi);
    $('#stir')?.classList.toggle('alert', s.P[0] + s.P[1] > 0.3 && s.stir < 0.1);
    $('#heat')?.classList.toggle('alert', lvNow().heater && s.B < lo && s.left[0] < 1);
    canvas?.setAttribute('aria-label', T(`鹽水電路。${L(LEVEL_TEXT[lvNow().id].name)}：燈泡亮度 ${Math.round(s.B)}，目標 ${lo} 到 ${hi}。`, `Salt-water circuit. ${L(LEVEL_TEXT[lvNow().id].name)}: brightness ${Math.round(s.B)}, goal ${lo} to ${hi}.`));
    void lo;
  }
  function updateTemp(force) {
    if (tab !== 'temp' || !$('#talk')) return;
    const talk = tempTalk(), key = `${talk}|${lang}`;
    if (key === tempKey && !force) return; tempKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T('溫度密碼：便當、蟋蟀和地球。', 'Temperature code: lunchboxes, a cricket and Earth.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetBulb();
    tab = next; stopHum(); $('#float').replaceChildren(); parts.length = 0;
    if (tab === 'temp' && tb.st === 'cricket' && tb.cricket.phase === 'idle') newCricket();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('科學家小鎮', 'Scientists’ Town')} · ${T('被打低分的大發現', 'The big idea that got a low grade')}</p>
          <h1>${T('阿瑞尼斯的<em>鹽水燈泡</em>', 'Arrhenius’s <em>salt-water bulb</em>')}</h1>
          <p class="sub">${T('1884 年，瑞典年輕人阿瑞尼斯說：「鹽在水裡會自己拆成帶電的小粒子。」教授只給他低分。換你來證明：倒鹽、攪拌、讓燈泡亮得剛剛好！', 'In 1884 a young Swede, Svante Arrhenius, said: “In water, salt splits by itself into tiny charged particles.” The professors gave him a low grade. Now you prove it: pour, stir and make the bulb shine just right!')}</p>
          <p class="safety" role="note">⚠️ ${T('真的做「鹽水點燈」<b>一定要大人陪</b>：只能用乾電池和小燈泡，<b>千萬不能用插座的電</b>；通電時電極會冒出氣體（有一點氯氣），要通風、時間短。加熱也是大人的工作。', 'Doing a real salt-water bulb <b>needs a grown-up</b>: use only batteries and a small bulb, and <b>never use mains electricity from a wall socket</b>. Gas bubbles (including a little chlorine) form on the electrodes, so keep the room aired and the test short. Heating is a grown-up job too.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="bulb" aria-selected="${tab === 'bulb'}"><span class="n">1</span><span class="t">💡 ${T('點亮燈泡', 'Light the bulb')}<small>${T('鹽拆成離子、越濃越亮', 'Salt splits into ions')}</small></span></button>
          <button type="button" role="tab" data-tab="temp" aria-selected="${tab === 'temp'}"><span class="n">2</span><span class="t">🌡️ ${T('溫度密碼', 'Temperature code')}<small>${T('便當、蟋蟀、地球', 'Lunch, crickets, Earth')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，數字是遊戲設定', 'Illustration; numbers are game settings')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('阿瑞尼斯的三個發現', 'Three discoveries of Arrhenius')}</h2>
          <div class="steps">
            <article><div class="ico">🧂</div><h3>${T('鹽會拆成離子', 'Salt splits into ions')}</h3><p>${T('食鹽放進水裡，會拆成帶正電的<b>鈉離子</b>和帶負電的<b>氯離子</b>，不用等通電就拆開了。離子往電極游，電流就能通過水；糖溶在水裡還是一整個分子，不帶電，所以糖水不導電。這叫<b>電離</b>。', 'Put table salt in water and it splits into positive <b>sodium ions</b> and negative <b>chloride ions</b>, even before any electricity is switched on. The ions swim to the electrodes and carry the current through the water. Sugar dissolves as whole molecules with no charge, so sugar water does not conduct. This is called <b>dissociation</b>.')}</p></article>
            <article><div class="ico">🌡️</div><h3>${T('溫度密碼', 'The temperature code')}</h3><p>${T('1889 年，他研究溫度怎麼讓化學反應變快。粗略的說法是：<b>溫度高 10 度，很多反應大約快 2 倍</b>。所以夏天食物壞得快、天氣熱蟋蟀叫得快。', 'In 1889 he studied how temperature speeds up chemical reactions. Roughly speaking, <b>10 degrees warmer makes many reactions about twice as fast</b>. That is why food goes off faster in summer and crickets chirp faster on hot nights.')}</p></article>
            <article><div class="ico">🌍</div><h3>${T('100 多年前的地球預言', 'An Earth forecast over 100 years old')}</h3><p>${T('1896 年，他用紙和筆算了上萬次，估計空氣裡的二氧化碳變兩倍，地球會暖大約 5 到 6 度。今天的電腦模型算出大約 3 度，但「二氧化碳讓地球變暖」這個想法，他很早就想到了。', 'In 1896 he did more than ten thousand calculations with pencil and paper and estimated that doubling the carbon dioxide in the air would warm Earth by about 5 to 6 degrees. Today’s computer models say about 3 degrees, but he had the idea that carbon dioxide warms Earth very early on.')}</p></article>
          </div>
          <p class="more">${T('阿瑞尼斯（1859–1927）在烏普薩拉大學交出的博士論文只拿到勉強及格的低分，可是德國化學家奧士華很欣賞他。1903 年，他因為「電離理論」得到諾貝爾化學獎，是瑞典第一位諾貝爾獎得主。', 'Svante Arrhenius (1859–1927) received only a low, barely passing grade for his doctoral thesis at Uppsala University, but the chemist Wilhelm Ostwald admired it. In 1903 he won the Nobel Prize in Chemistry for his theory of electrolytic dissociation, the first Swede to win a Nobel Prize.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：「食鹽消失之謎」、夏天食物為什麼容易壞、數蟋蟀量氣溫，還有一百多年前的地球氣候預言。', 'This experiment game goes with this episode of Science Good Listen: the mystery of the vanishing salt, why food goes bad in summer, telling the temperature from crickets, and a climate forecast made over a hundred years ago.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🍎 ${T('科學家小鎮', 'Scientists’ Town')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); bulbKey = ''; tempKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopHum(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let lastMove = null;
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
      if (tab === 'bulb') {
        if (cg.stage === 'ready') { startBulb(); return; }
        if (cg.stage !== 'play' || cg.demo) return;
        ac();
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        for (let j = 0; j < cg.s.jars.length; j++) if (Math.abs(x - JAR[j].x) < 50 && Math.abs(y - JAR[j].y) < 60) { cg.held.pourCv = j; return; }
        if (lvNow().heater && y > BK.y1 - 4 && y < BK.y1 + 40 && x > BK.x0 - 10 && x < BK.x1 + 10) { cg.held.heatCv = true; return; }
        if (lvNow().faucet && Math.abs(x - TAP.x) < 40 && y > TAP.y - 50 && y < TAP.y + 70) { addWater(); return; }
        if (x > BK.x0 && x < BK.x1 && y > BK.top - 30 && y < BK.y1) { lastMove = { x, y, t: performance.now() }; cg.stirCv = Math.max(cg.stirCv, 0.3); }
      } else {
        if (tb.st === 'bento' && !tb.bento.pick) { const i = Math.round((x - 110) / 210); if (i >= 0 && i < 3 && Math.abs(x - (110 + i * 210)) < 95 && y > 70 && y < 440) bentoPick(M.PLACES[i].id); }
        else if (tb.st === 'cricket' && tb.cricket.phase === 'count') cricketTap();
        else if (tb.st === 'climate' && tb.climate.cells < M.GRID.bands * M.GRID.seasons && x > 300) calcCell();
      }
    };
    canvas.onpointermove = (e) => {
      if (tab !== 'bulb' || !lastMove || cg.stage !== 'play') return;
      const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top), now = performance.now();
      const dtm = Math.max(1, now - lastMove.t), v = Math.hypot(x - lastMove.x, y - lastMove.y) / dtm * 1000;
      cg.stirCv = clamp(Math.max(cg.stirCv, v / 500), 0, 1); lastMove = { x, y, t: now };
    };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.held.pourCv = -1; cg.held.heatCv = false; lastMove = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations')) return;
    if (tab === 'bulb') {
      if (cg.stage === 'play' && !cg.demo) {
        if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === '1' || (e.key === ' ' && cg.s.jars.length === 1)) { cg.keys.pour = 0; e.preventDefault(); }
        else if ((e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === '2') && cg.s.jars.length > 1) { cg.keys.pour = 1; e.preventDefault(); }
        else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { cg.keys.stir = true; e.preventDefault(); }
        else if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && !e.repeat) { addWater(); e.preventDefault(); }
        else if (e.key === 'h' || e.key === 'H') { cg.keys.heat = true; e.preventDefault(); }
      } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startBulb(); e.preventDefault(); }
    } else if (tb.st === 'cricket' && tb.cricket.phase === 'count' && e.key === ' ' && !e.repeat) {
      if (t.closest && t.closest('#ctap')) return;
      cricketTap(); e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (['ArrowLeft', 'a', 'A', '1', ' ', 'ArrowRight', 'd', 'D', '2'].includes(e.key)) cg.keys.pour = -1;
    if (['ArrowDown', 's', 'S'].includes(e.key)) cg.keys.stir = false;
    if (['h', 'H'].includes(e.key)) cg.keys.heat = false;
  });
  window.addEventListener('blur', () => { cg.keys = { pour: -1, stir: false, heat: false }; cg.held = { pour: -1, pourCv: -1, stir: false, heat: false, heatCv: false }; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      fit(); world();
      if (tab === 'bulb') { stepBulb(dt); updateBulb(); drawBulbScene(); } else { stepTemp(dt); updateTemp(); drawTempScene(); }
      screen();
    }
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetBulb(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__svante = { cg, tb, M, startBulb, retry, demo, addWater, selectLevel, setTab, setStation, bentoPick, cricketStart, cricketTap, cricketPick, calcCell, climatePick, play(i) { if (i !== undefined) cg.lv = i; resetBulb(); cg.auto = true; startBulb(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
