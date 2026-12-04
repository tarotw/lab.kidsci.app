'use strict';
// AI 魔法棒——幫接龍機一格一格接下去、翻書查證別胡說八道（接龍機器人），再念咒語、刷掉雜訊變出圖（雜訊變魔術）。規則和數字來自 wordmagic-model.js。
(() => {
  const C = window.CONFIG, M = window.WordMagicModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'chat';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const W = (step, i) => step.c[i][lang];   // 候選詞的字

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    story: { ico: '🐰', name: ['故事接龍', 'Story chain'] },
    penguin: { ico: '🐧', name: ['企鵝問答', 'Penguin question'] },
    book: { ico: '📚', name: ['動物小百科', 'Animal facts'] },
    agent: { ico: '🤖', name: ['代理人排行程', 'Agent trip plan'] },
  };
  const READY = {
    story: ['接龍機會<b>一個詞一個詞</b>往下接。每一格它會想出幾個詞，<b>條條越長＝機率越高</b>，代表很多人都這樣說。在時間內<b>點一個詞</b>，把故事接完！小心怪怪的詞。', 'The robot builds a sentence <b>one word at a time</b>. At every blank it thinks of a few words: <b>the longer the bar, the higher the probability</b>, meaning lots of people say it that way. <b>Tap a word</b> in time to finish the story! Watch out for odd words.'],
    penguin: ['這次要回答問題！有 <b>🔎</b> 的格子是「事實」：機率最高的詞，<b>不一定是真的</b>。沒把握就按 <b>📚 翻書</b>查證據（這關只有 1 本）。', 'This time it answers a question! Blanks marked <b>🔎</b> are “facts”: the most likely word is <b>not always true</b>. If you are not sure, press <b>📚 Check the book</b> for evidence (only 1 book on this level).'],
    book: ['作業不能寫錯！好幾格是陷阱，可是書只有 <b>2 本</b>。你本來就知道的自己選，<b>把書留給最沒把握的格子</b>。', 'No mistakes in homework! Several blanks are traps, but there are only <b>2 books</b>. Pick the ones you already know yourself and <b>save the books for the blanks you are least sure about</b>.'],
    agent: ['<b>AI 代理人</b>會自己動手：每一格 <b>4 秒後</b>，它就把機率最高的詞寫下去！你要搶在它之前檢查、改正。書有 3 本，被抓包 <b>2 次</b>計畫就會被退回。', 'The <b>AI agent</b> works by itself: <b>after 4 seconds</b> at each blank it writes down its most likely word! Check and fix it before it does. You have 3 books, and if it gets caught <b>twice</b> the plan is rejected.'],
  };
  const WIN = {
    story: ['<b>故事接完了！</b>接龍機就是這樣一個詞一個詞猜下去：它讀過好多好多文字，知道哪個詞最常接在後面。', '<b>Story finished!</b> That is how the robot works, guessing one word after another. It has read a huge amount of text, so it knows which words most often come next.'],
    penguin: ['<b>答對了，企鵝不會飛！</b>機率最高的「會飛」聽起來很像，因為大部分的鳥都會飛——可是它不是查過的事實。', '<b>Right, penguins cannot fly!</b> The most likely word “fly” sounds right because most birds fly, but it was never checked.'],
    book: ['<b>作業滿分！</b>你懂得什麼時候要翻書了。真的 AI 也有這招，叫 <b>RAG</b>：回答前先去資料庫找證據。', '<b>Full marks!</b> You know when to check the book. Real AIs have this trick too. It is called <b>RAG</b>: look up evidence in a database before answering.'],
    agent: ['<b>計畫通過！</b>AI 代理人做事超快，可是你才是那個<b>負責檢查的人</b>。接下來，去「雜訊變魔術」當 AI 畫家吧！', '<b>Plan approved!</b> The AI agent works super fast, but you are <b>the one who checks</b>. Next, go to “Noise magic” and be an AI painter!'],
  };
  const BAD = {
    wrong: ['<b>被抓包了！</b>「{w}」聽起來很像，可是不是真的。接龍機只會挑「聽起來最像」的詞，不會自己查——這就叫 <b>AI 幻覺</b>。', '<b>Caught!</b> “{w}” sounds right, but it is not true. The robot only picks the word that “sounds most likely” and never checks. That is called an <b>AI hallucination</b>.'],
    silly: ['<b>怪怪的！</b>「{w}」的機率只有一點點，因為幾乎沒有人這樣說。', '<b>That’s odd!</b> “{w}” has a tiny probability because almost nobody says that.'],
    slow: ['<b>太慢了！</b>你沒選，接龍機就自己挑了機率最高的「{w}」。', '<b>Too slow!</b> You did not choose, so the robot picked its most likely word, “{w}”, by itself.'],
    auto: ['<b>代理人自己寫下「{w}」，被抓包了！</b>它做事很快，可是不會自己查。', '<b>The agent wrote “{w}” by itself and got caught!</b> It works fast but never checks.'],
  };
  const FIX = {
    wrong: ['改進：看到 🔎 先想一想；沒把握就<b>翻書</b>。', 'Fix: when you see 🔎, stop and think; if you are not sure, <b>check the book</b>.'],
    silly: ['改進：條條很短（機率 1%）的詞，通常不通順。', 'Fix: words with a tiny bar (1%) usually make no sense.'],
    slow: ['改進：先看條條、選一個通順的，別讓時間跑完。', 'Fix: look at the bars and pick a sensible word before the time runs out.'],
    auto: ['改進：代理人每格只等 4 秒，看到 🔎 要馬上決定或翻書。', 'Fix: the agent waits only 4 seconds per blank. When you see 🔎, decide or check the book straight away.'],
  };
  const STAMP = { wrong: ['🚨 胡說八道！', '🚨 Nonsense!'], silly: ['🙃 怪怪的！', '🙃 That’s odd!'], slow: ['⏰ 太慢了！', '⏰ Too slow!'], auto: ['🚨 胡說八道！', '🚨 Nonsense!'] };
  const CARDS = {
    oops: { ico: '🤥', name: ['胡說八道卡', 'Nonsense card'], text: ['第一次被抓到胡說八道！真的 AI 也會這樣，所以重要的事一定要查證。', 'The first time you were caught talking nonsense! Real AIs do this too, so always check the important things.'], how: ['被抓包一次', 'Get caught once'] },
    penguin: { ico: '🐧', name: ['企鵝不會飛', 'Penguins can’t fly'], how: ['第 2 關答對', 'Get it right on level 2'] },
    bat: { ico: '🦇', name: ['蝙蝠是哺乳動物', 'Bats are mammals'], how: ['第 3 關答對', 'Get it right on level 3'] },
    spider: { ico: '🕷️', name: ['蜘蛛 8 隻腳', 'Spiders: 8 legs'], how: ['第 3 關答對', 'Get it right on level 3'] },
    whale: { ico: '🐋', name: ['鯨魚用肺呼吸', 'Whales breathe air'], how: ['第 3 關答對', 'Get it right on level 3'] },
    octopus: { ico: '🐙', name: ['章魚 3 顆心', 'Octopus: 3 hearts'], how: ['第 3 關答對', 'Get it right on level 3'] },
    agent: { ico: '🧐', name: ['人要檢查', 'A person checks'], how: ['第 4 關答對', 'Get it right on level 4'] },
  };
  const CARD_IDS = Object.keys(CARDS);
  M.LEVELS.forEach((lv) => lv.steps.forEach((s) => { if (s.card) CARDS[s.card].text = s.ev; }));

  const SUBJ = { cat: ['🐱', '貓', 'a cat'], dino: ['🦖', '恐龍', 'a dinosaur'], robot: ['🤖', '機器人', 'a robot'], whale: ['🐋', '鯨魚', 'a whale'] };
  const PLACE = { moon: ['🌙', '月亮上', 'on the Moon'], sea: ['🌊', '海底', 'under the sea'], forest: ['🌲', '森林裡', 'in a forest'], city: ['🏙️', '城市裡', 'in a city'] };
  const STYLE = { crayon: ['🖍️', '蠟筆畫', 'crayon'], water: ['🎨', '水彩畫', 'watercolour'], pixel: ['👾', '像素風', 'pixel art'] };
  const WHO = { bear: ['🐻', '小熊', 'Little Bear'], dolphin: ['🐬', '海豚博士', 'Dr Dolphin'], game: ['🎮', '遊戲公司', 'The game studio'], monster: ['👻', '小幽靈', 'Little Ghost'] };
  const short = (e) => (lang ? e[2].replace(/^(a|an) /, '') : e[1].replace(/(上|裡)$/, ''));
  function subjText(list) {
    if (list.length >= 2 && list[0] !== list[1]) return T(`一隻怪獸：${SUBJ[list[0]][0]}${SUBJ[list[0]][1]}的頭＋${SUBJ[list[1]][0]}${SUBJ[list[1]][1]}的身體`, `a monster with ${SUBJ[list[0]][0]} ${SUBJ[list[0]][2]}’s head and ${SUBJ[list[1]][0]} ${SUBJ[list[1]][2]}’s body`);
    return `${SUBJ[list[0]][0]}${T(SUBJ[list[0]][1], ` ${SUBJ[list[0]][2]}`)}`;
  }
  function orderText(c) {
    return T(`我想要${c.subj.length > 1 ? '' : '一隻'}<b>${subjText(c.subj)}</b>，在<b>${PLACE[c.place][0]}${PLACE[c.place][1]}</b>，畫成<b>${STYLE[c.style][0]}${STYLE[c.style][1]}</b>！`,
      `I’d like <b>${subjText(c.subj)}</b> <b>${PLACE[c.place][0]} ${PLACE[c.place][2]}</b>, as a <b>${STYLE[c.style][0]} ${STYLE[c.style][2]}</b> picture!`);
  }
  function weirdName(r) {
    if (r.head !== r.body) return T(`${SUBJ[r.head][1]}頭${SUBJ[r.body][1]}身怪`, `${short(SUBJ[r.head])}-headed ${short(SUBJ[r.body])}`);
    if (r.placeL !== r.placeR) return T(`一半${short(PLACE[r.placeL])}一半${short(PLACE[r.placeR])}的${SUBJ[r.head][1]}`, `${short(SUBJ[r.head])} half ${PLACE[r.placeL][2]}, half ${PLACE[r.placeR][2]}`);
    return T(`${STYLE[r.style][1]}的${SUBJ[r.head][1]}`, `${STYLE[r.style][2]} ${short(SUBJ[r.head])}`);
  }

  // ---------- 狀態 ----------
  let best = load('kidsci-wordmagic-levels', {}); if (typeof best !== 'object' || !best) best = {};
  let cards = load('kidsci-wordmagic-cards', []).filter((k) => CARDS[k]);
  let gallery = load('kidsci-wordmagic-art', {}); if (typeof gallery !== 'object' || !gallery) gallery = {};
  gallery.done = gallery.done && typeof gallery.done === 'object' ? gallery.done : {};
  gallery.weird = Array.isArray(gallery.weird) ? gallery.weird.slice(-30) : [];
  const unlockedLevel = () => { let i = 0; while (i < M.LEVELS.length - 1 && best[i]) i++; return i; };
  const wm = { lv: 0, stage: 'ready', k: 0, t: 0, books: 0, mistakes: 0, words: [], checked: false, pause: 0, busy: 0, demo: false, auto: false, plan: null, last: null, fails: 0, tries: 1, stamp: null, mood: 'idle', moodT: 0, showCard: null, fresh: null, tick: 0, endT: 0 };
  const hints = {};
  const art = { ci: 0, stage: 'prompt', prompt: { subj: [], place: null, style: null }, res: null, step: 0, shown: 0, tries: {}, verdict: null, acc: 0, px: null, py: null, revealT: 0, newWeird: null };
  function unlock(id) {
    if (wm.demo || cards.includes(id)) return false;
    cards.push(id); wm.fresh = id; save('kidsci-wordmagic-cards', cards); return true;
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
  // ---------- 畫布（單位是畫面上的點，不是世界座標） ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 400;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function base() { const j = shake > 0 && !reduce ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr, 0, 0, dpr, dpr * rnd(-j, j), dpr * rnd(-j, j)); }
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(x, lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, y);
    ctx.fillStyle = color; ctx.fillText(text, px, y);
  }
  /** 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開，不會疊在一起。 */
  function floatText(text, x, y, cls = '') {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.textContent === text);
    if (same) same.remove();
    const el = document.createElement('span');
    const n = live.filter((e) => e !== same).length;
    el.textContent = text; if (cls) el.className = cls;
    el.style.left = `${clamp(x, 90, cw - 90)}px`; el.style.top = `${clamp(y + n * 48, 70, ch - 60)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  function wrapLines(text, maxW, size, weight = 700) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    const units = lang ? text.split(/(\s+)/) : [...text];
    const lines = []; let cur = '';
    for (const u of units) {
      if (ctx.measureText(cur + u).width > maxW && cur.trim()) { lines.push(cur.trimEnd()); cur = u.trimStart(); } else cur += u;
    }
    if (cur.trim()) lines.push(cur.trimEnd());
    return lines;
  }

  // ---------- 粒子：彩帶、火花、魔法星星 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 160 * dt; p.vx *= 1 - dt * 1.5; } else if (p.kind === 'spark') { p.vy += 120 * dt; p.vx *= 1 - dt * 2; } else if (p.kind === 'twinkle') { p.vy -= 20 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 1.6); ctx.fillStyle = p.col || '#fff3a8'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? p.r * 0.4 : p.r; ctx.lineTo(Math.cos(i * Math.PI / 4) * rr, Math.sin(i * Math.PI / 4) * rr); } ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
    }
  }
  const COLS = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#b9a4ff'];
  function confetti(x, y, n = 80) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(90, 300); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.6), COLS[i % COLS.length]); } }
  function sparks(x, y, n = 18, col) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 170); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(3, 7), rnd(0.4, 0.9), col || COLS[i % COLS.length]); } }

  // ---------- 玩法一：接龍機器人 ----------
  const lvNow = () => M.level(wm.lv);
  const stepNow = () => lvNow().steps[wm.k];
  const heartsMax = () => M.hearts(lvNow());
  function resetLevel() {
    Object.assign(wm, { stage: 'ready', k: 0, t: 0, books: lvNow().books, mistakes: 0, words: [], checked: false, pause: 0, busy: 0, demo: false, auto: false, plan: null, last: null, stamp: null, mood: 'idle', moodT: 0, endT: 0 });
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || wm.stage === 'play' || !M.LEVELS[i]) return;
    ac(); wm.lv = i; wm.tries = 1; wm.showCard = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function startLevel(demo = false, auto = false) {
    if (wm.stage === 'play') return;
    ac(); resetLevel(); wm.demo = !!demo; wm.auto = !!auto; wm.stage = 'play'; wm.showCard = null; wm.fresh = null;
    tone('sine', 300, 700, 0.3, 0.1); setTimeout(() => tone('sine', 500, 1000, 0.25, 0.08), 120);
    beginStep(); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (wm.stage === 'play') return; wm.tries++; startLevel(); }
  function demo() { if (wm.stage === 'play') return; startLevel(true); }
  function beginStep() {
    wm.t = 0; wm.checked = false; wm.pause = 0; wm.tick = 0;
    const lv = lvNow();
    wm.plan = wm.demo || wm.auto ? M.autopilot(stepNow(), { books: wm.books, lv, k: wm.k }) : null;
    if (wm.demo) { if (wm.plan.bookAt !== undefined) { wm.plan.bookAt = 1.1; wm.plan.pickAt = 1.6; } else wm.plan.pickAt = 1.5; }
    wm.mood = lv.mode === 'agent' ? 'agent' : 'think';
    $('#evid')?.setAttribute('hidden', '');
    renderCands();
  }
  function book() {
    if (wm.stage !== 'play' || wm.busy > 0 || wm.checked || wm.books <= 0) return;
    ac(); wm.books--; wm.checked = true; wm.pause = M.BOOK_PAUSE; wm.mood = 'read'; wm.moodT = M.BOOK_PAUSE;
    burst('highpass', 3000, 1200, 0.12, 0.12); setTimeout(() => burst('highpass', 2600, 1000, 0.12, 0.1), 140); pop(660, 0.08);
    showEvidence();
    renderCands(); renderPanel();
  }
  function pick(i, how = 'user') {
    if (wm.stage !== 'play' || wm.busy > 0) return;
    const step = stepNow(); if (!step.c[i]) return;
    if (how === 'user' && !wm.demo && !wm.auto) ac();
    const said = M.judge(step, i);
    const res = how === 'slow' ? 'slow' : how === 'auto' && said !== 'ok' ? 'auto' : said;
    const w = { k: wm.k, i, res, at: time, fix: said !== 'ok' ? M.rightIndex(step) : null, by: how };
    wm.words.push(w); wm.last = w;
    $('#evid')?.setAttribute('hidden', '');
    const bx = cw / 2, by = ch * 0.42;
    if (res === 'ok') {
      pop(760 + wm.k * 70, 0.1);
      if (M.isTrap(step)) {
        ding(); setTimeout(() => pop(1560, 0.07), 220); sparks(bx, by, 26, '#9dffbf');
        floatText(T('✔ 查證過關！', '✔ Fact checked!'), bx, by - 20, 'good');
        if (step.card) unlock(step.card);
      }
      wm.mood = 'happy'; wm.moodT = 0.9; wm.busy = 0.9;
    } else {
      wm.mistakes++;
      wm.stamp = { text: L(STAMP[res]), t: 0 };
      tone('square', 240, 90, 0.35, 0.16); tone('sawtooth', 160, 70, 0.4, 0.08, 0.05); boom(0.3);
      if (!reduce) shake = 0.35;
      wm.mood = 'caught'; wm.moodT = 1.6; wm.busy = 1.7;
      if (!wm.demo) { hints[wm.lv] = true; unlock('oops'); }
    }
    renderCands(); renderPanel();
  }
  function timeout() {
    const step = stepNow(), lv = lvNow();
    pick(M.top(step), lv.mode === 'chat' ? 'slow' : 'auto');
  }
  function afterStep() {
    const lv = lvNow();
    if (wm.mistakes >= heartsMax()) return lose();
    if (wm.k + 1 < lv.steps.length) { wm.k++; beginStep(); renderPanel(); return; }
    win();
  }
  function win() {
    wm.stage = 'win'; wm.endT = 0; wm.mood = 'happy'; wm.moodT = 99;
    const st = M.stars(wm.mistakes);
    if (!wm.demo) { best[wm.lv] = Math.max(best[wm.lv] || 0, st); save('kidsci-wordmagic-levels', best); }
    confetti(cw / 2, ch * 0.35, 110); ding(); setTimeout(ding, 240); setTimeout(() => { pop(1046, 0.1); pop(1318, 0.08); }, 480);
    floatText(wm.demo ? T('示範完成！', 'Demo done!') : '⭐'.repeat(st), cw / 2, ch * 0.3, 'good');
    renderCands(); renderPanel();
  }
  function lose() {
    wm.stage = 'lose'; wm.endT = 0; wm.fails++; wm.mood = 'caught'; wm.moodT = 99;
    tone('sine', 420, 120, 0.9, 0.16); tone('triangle', 300, 90, 1.1, 0.1, 0.2);
    renderCands(); renderPanel();
  }
  function stepChat(dt) {
    stepParts(dt);
    wm.moodT = Math.max(0, wm.moodT - dt);
    if (wm.stamp) { wm.stamp.t += dt; if (wm.stamp.t > 1.7) wm.stamp = null; }
    if (wm.stage === 'win' || wm.stage === 'lose') { wm.endT += dt; return; }
    if (wm.stage !== 'play') return;
    if (wm.busy > 0) { wm.busy -= dt; if (wm.busy <= 0) { wm.busy = 0; afterStep(); } return; }
    if (wm.pause > 0) wm.pause = Math.max(0, wm.pause - dt); else wm.t += dt;
    const lv = lvNow(), left = lv.time - wm.t;
    if (wm.moodT <= 0) wm.mood = lv.mode === 'agent' ? 'agent' : 'think';
    if (wm.pause <= 0 && left < 3 && Math.ceil(left) !== wm.tick) { wm.tick = Math.ceil(left); if (wm.tick > 0) tone('square', lv.mode === 'agent' ? 1200 : 980, 900, 0.05, 0.05); }
    if (lv.mode === 'agent' && wm.pause <= 0 && Math.random() < dt * 9) burst('bandpass', 2400, 2200, 0.03, 0.03, 0, 4);   // 代理人在打字
    if (wm.plan) {
      if (wm.plan.bookAt !== undefined && !wm.checked && wm.t >= wm.plan.bookAt) book();
      else if (wm.t >= wm.plan.pickAt && (wm.plan.bookAt === undefined || wm.checked)) { pick(wm.plan.choice, 'ai'); return; }
    }
    if (wm.t >= lv.time) timeout();
    updateLive();
  }

  // ---------- 畫：接龍機器人 ----------
  const CITY = Array.from({ length: 22 }, (_, i) => ({ x: i / 22 + rnd(-0.01, 0.01), w: rnd(0.035, 0.07), h: rnd(0.1, 0.32), lit: Array.from({ length: 14 }, () => Math.random() < 0.45) }));
  function cityBack(c1, c2) {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(-10, -10, cw + 20, ch + 20);
    // 遠方的未來城市
    for (const b of CITY) {
      const x = b.x * cw, w = b.w * cw, h = b.h * ch, y = ch - h;
      ctx.fillStyle = '#1a1840'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(148,223,225,.5)'; ctx.fillRect(x, y, w, 2);
      for (let r = 0; r < 7; r++) for (let c = 0; c < 2; c++) { if (!b.lit[r * 2 + c]) continue; ctx.fillStyle = `rgba(255,214,120,${0.35 + 0.25 * Math.sin(time * 1.5 + r + c * 2 + b.x * 9)})`; ctx.fillRect(x + w * (0.2 + c * 0.42), y + 10 + r * 14, w * 0.2, 6); }
    }
    // 會飄的資料點點
    for (let i = 0; i < 26; i++) { const x = ((i * 97 + time * (14 + (i % 5) * 6)) % (cw + 40)) - 20, y = (i * 53) % Math.max(1, ch * 0.8) + Math.sin(time + i) * 6; ctx.fillStyle = `rgba(148,223,225,${0.2 + 0.2 * Math.sin(time * 2 + i)})`; ctx.fillRect(x, y, 3, 3); }
  }
  function roundBox(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function heart(x, y, s, full) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 20, s / 20);
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-12, -2, -8, -12, 0, -6); ctx.bezierCurveTo(8, -12, 12, -2, 0, 6); ctx.closePath();
    ctx.fillStyle = full ? '#ff5a7a' : 'rgba(255,255,255,.14)'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = full ? '#ffd0da' : 'rgba(255,255,255,.4)'; ctx.stroke();
    ctx.restore();
  }
  /** 接龍機：方方的頭、螢幕臉、天線。mood 決定表情。 */
  function drawRobot(x, y, R, mood) {
    const bob = reduce ? 0 : Math.sin(time * 3) * 2, hx = x + R / 2, hy = y + R * 0.42 + bob;
    const hw = R * 0.86, hh = R * 0.66;
    // 天線
    ctx.strokeStyle = '#9aa7b8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, hy - hh / 2); ctx.lineTo(hx, hy - hh / 2 - R * 0.14); ctx.stroke();
    ctx.fillStyle = mood === 'caught' ? '#ff5a4a' : mood === 'happy' ? '#5be28a' : `hsl(${(time * 120) % 360},90%,65%)`;
    ctx.beginPath(); ctx.arc(hx, hy - hh / 2 - R * 0.16, R * 0.06 + (mood === 'agent' ? Math.abs(Math.sin(time * 8)) * 2 : 0), 0, 7); ctx.fill();
    // 身體
    ctx.fillStyle = '#7d8aa0'; roundBox(hx - R * 0.3, hy + hh / 2 - 4, R * 0.6, R * 0.26, 8); ctx.fill();
    ctx.fillStyle = mood === 'agent' ? '#ffb45c' : '#94dfe1'; ctx.beginPath(); ctx.arc(hx, hy + hh / 2 + R * 0.1, R * 0.05, 0, 7); ctx.fill();
    // 頭
    ctx.fillStyle = '#c9d3e0'; roundBox(hx - hw / 2, hy - hh / 2, hw, hh, R * 0.16); ctx.fill();
    ctx.fillStyle = '#9aa7b8'; for (const d of [-1, 1]) { roundBox(hx + d * hw / 2 - (d > 0 ? 0 : 7), hy - 8, 7, 16, 3); ctx.fill(); }
    ctx.fillStyle = '#10203a'; roundBox(hx - hw / 2 + 6, hy - hh / 2 + 6, hw - 12, hh - 12, R * 0.1); ctx.fill();
    // 臉
    const ex = hw * 0.2, ey = hy - hh * 0.05, er = R * 0.075;
    ctx.strokeStyle = ctx.fillStyle = mood === 'caught' ? '#ff7a62' : mood === 'happy' ? '#9dffbf' : mood === 'agent' ? '#ffc46b' : '#94dfe1';
    ctx.lineWidth = Math.max(2, R * 0.04); ctx.lineCap = 'round';
    if (mood === 'happy') { for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + d * ex, ey + er * 0.4, er, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } ctx.beginPath(); ctx.arc(hx, ey + er * 1.2, er * 1.4, 0.2, Math.PI - 0.2); ctx.stroke(); }
    else if (mood === 'caught') {
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + d * ex - er, ey - er); ctx.lineTo(hx + d * ex + er, ey + er); ctx.moveTo(hx + d * ex + er, ey - er); ctx.lineTo(hx + d * ex - er, ey + er); ctx.stroke(); }
      ctx.beginPath(); for (let i = 0; i <= 6; i++) ctx.lineTo(hx - er * 1.6 + i * er * 0.53, ey + er * 2.2 + (i % 2 ? -3 : 3)); ctx.stroke();
      ctx.fillStyle = 'rgba(255,90,120,.45)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + d * ex * 1.6, ey + er * 1.4, er * 0.9, er * 0.5, 0, 0, 7); ctx.fill(); }
      if (!reduce) for (let i = 0; i < 3; i++) { const f = (time * 1.2 + i / 3) % 1; ctx.fillStyle = `rgba(220,230,240,${0.6 * (1 - f)})`; ctx.beginPath(); ctx.arc(hx + hw / 2 + 4 + f * 10, hy - hh / 2 - f * 22, 4 + f * 6, 0, 7); ctx.fill(); }
    } else if (mood === 'read') {
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + d * ex, ey, er * 1.25, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(hx + d * ex, ey + er * 0.3, er * 0.45, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(hx - ex + er * 1.25, ey); ctx.lineTo(hx + ex - er * 1.25, ey); ctx.stroke();
      // 手上的書
      const bw = R * 0.5, by = hy + hh / 2 + 2;
      ctx.fillStyle = '#c0703a'; ctx.beginPath(); ctx.moveTo(hx, by + 4); ctx.lineTo(hx - bw, by - 4); ctx.lineTo(hx - bw, by + R * 0.22); ctx.lineTo(hx, by + R * 0.3); ctx.lineTo(hx + bw, by + R * 0.22); ctx.lineTo(hx + bw, by - 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.moveTo(hx, by + 6); ctx.lineTo(hx - bw + 4, by - 1); ctx.lineTo(hx - bw + 4, by + R * 0.18); ctx.lineTo(hx, by + R * 0.25); ctx.lineTo(hx + bw - 4, by + R * 0.18); ctx.lineTo(hx + bw - 4, by - 1); ctx.closePath(); ctx.fill();
    } else {
      const look = mood === 'agent' ? Math.sin(time * 6) * er * 0.6 : Math.sin(time * 1.3) * er * 0.5, blink = (time % 3.2) < 0.12 ? 0.15 : 1;
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + d * ex + look, ey, er, er * 1.2 * blink, 0, 0, 7); ctx.fill(); }
      if (mood === 'agent') { ctx.beginPath(); ctx.moveTo(hx - er * 1.4, ey + er * 2); ctx.lineTo(hx + er * 1.4, ey + er * 2); ctx.stroke(); }
      else for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.max(0, Math.sin(time * 5 - i)); ctx.beginPath(); ctx.arc(hx - er * 1.2 + i * er * 1.2, ey + er * 2.2, er * 0.32, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }
  /** 把句子排成一行一行：一般的字、已經接上的詞（小卡片）、正在等的空格。 */
  function sentenceTokens() {
    const lv = lvNow(), toks = [], plain = (text) => { for (const u of (lang ? text.split(/(\s+)/) : [...text])) if (u) toks.push({ t: 'p', s: u }); };
    const upto = wm.stage === 'ready' ? 0 : wm.k + 1;
    for (let k = 0; k < Math.min(upto, lv.steps.length); k++) {
      const step = lv.steps[k], w = wm.words.find((x) => x.k === k);
      plain(L(step.pre)); if (lang && !/\s$/.test(L(step.pre))) toks.push({ t: 'p', s: ' ' });
      if (!w) { toks.push({ t: 'slot', fact: M.isFact(step) }); continue; }
      if (w.res !== 'ok' && w.fix !== null) { toks.push({ t: 'bad', s: W(step, w.i), at: w.at }); toks.push({ t: 'fix', s: W(step, w.fix), at: w.at + 0.5 }); }
      else toks.push({ t: w.res === 'ok' ? 'ok' : 'slowok', s: W(step, w.i), at: w.at });
    }
    if (wm.stage === 'win') plain(L(lv.end));
    return toks;
  }
  function drawSentence(x0, y0, w, h, fs) {
    const toks = sentenceTokens(), lh = fs * 1.9, pad = 12, maxX = x0 + w - pad;
    ctx.font = `700 ${fs}px ${FONT}`;
    let x = x0 + pad, line = 0;
    const placed = [];
    for (const tk of toks) {
      const tw = tk.t === 'p' ? ctx.measureText(tk.s).width : tk.t === 'slot' ? fs * 3.4 : ctx.measureText(tk.s).width + 16;
      if (x + tw > maxX && x > x0 + pad && !(tk.t === 'p' && /^[。，、！？」：；）.,!?:;]/.test(tk.s))) { line++; x = x0 + pad; if (tk.t === 'p' && !tk.s.trim()) continue; }
      placed.push({ ...tk, x, line, w: tw }); x += tw + (tk.t === 'p' ? 0 : 4);
    }
    const lines = line + 1, avail = h - pad * 2, shift = Math.max(0, lines * lh - avail);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 + 4, w, h - 8); ctx.clip();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    for (const p of placed) {
      const y = y0 + pad + p.line * lh + lh / 2 - shift;
      if (y < y0 - lh || y > y0 + h + lh) continue;
      if (p.t === 'p') { ctx.fillStyle = '#1d2433'; ctx.fillText(p.s, p.x, y); continue; }
      if (p.t === 'slot') {
        const pulse = 0.5 + 0.5 * Math.sin(time * 6), glow = wm.checked;
        ctx.setLineDash([6, 4]); ctx.lineWidth = 2.5; ctx.strokeStyle = glow ? '#c98a12' : p.fact ? `rgba(226,84,42,${0.6 + 0.4 * pulse})` : `rgba(47,125,134,${0.6 + 0.4 * pulse})`;
        ctx.fillStyle = glow ? 'rgba(244,194,111,.35)' : p.fact ? 'rgba(255,138,61,.14)' : 'rgba(148,223,225,.22)';
        roundBox(p.x, y - fs * 0.78, p.w, fs * 1.56, 8); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#5a6577'; ctx.textAlign = 'center'; ctx.fillText(p.fact ? '🔎 ?' : '?', p.x + p.w / 2, y + 1); ctx.textAlign = 'left';
        continue;
      }
      const age = time - (p.at || 0), sc = reduce || age < 0 ? (age < 0 ? 0 : 1) : 1 + 0.35 * Math.exp(-age * 7) * Math.sin(age * 22);
      if (sc <= 0) continue;
      ctx.save(); ctx.translate(p.x + p.w / 2, y); ctx.scale(sc, sc);
      const col = p.t === 'bad' ? ['#ffd9d3', '#d2402e'] : p.t === 'fix' ? ['#d5f7df', '#1f8a4c'] : p.t === 'slowok' ? ['#fff0cc', '#b07a12'] : ['#dff6f7', '#2f7d86'];
      ctx.fillStyle = col[0]; roundBox(-p.w / 2, -fs * 0.78, p.w, fs * 1.56, 8); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = col[1]; ctx.stroke();
      ctx.fillStyle = col[1]; ctx.textAlign = 'center'; ctx.fillText(p.s, 0, 1);
      if (p.t === 'bad') { ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-p.w / 2 + 5, 0); ctx.lineTo(p.w / 2 - 5, 0); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function drawChat() {
    const lv = lvNow(), agent = lv.mode === 'agent';
    cityBack(agent ? '#1b0f2e' : '#0b1030', agent ? '#4a2a3a' : '#2c2360');
    const candsH = ($('#cands')?.offsetHeight || 66) + 14;
    const top = 40, R = clamp((ch - candsH - top) * 0.34, 50, narrow ? 68 : 104);
    // 上方：關卡名稱
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${wm.lv + 1} 關：`, `Level ${wm.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}${wm.demo ? T('（隊長示範）', ' (Captain demo)') : ''}`, 12, 22, { size: narrow ? 14 : 15, align: 'left' });
    drawRobot(10, top, R, wm.stage === 'ready' ? 'idle' : wm.mood);
    // 右邊：任務、愛心、書、計時（第一行避開右上角的聲音按鈕）
    const rx = 10 + R + 12, rw = cw - rx - 12, tfs = narrow ? 12.5 : 13.5, tlh = narrow ? 17 : 19;
    const taskLines = wrapLines(L(lv.task), rw, tfs, 600).slice(0, 4);
    taskLines.forEach((s, i) => label(s, rx, top + 22 + i * tlh, { size: tfs, align: 'left', weight: 600, color: '#e6f2ff' }));
    const hy = Math.max(top + R - 30, top + 22 + taskLines.length * tlh + 6);
    for (let i = 0; i < heartsMax(); i++) heart(rx + 10 + i * 24, hy, 20, i < heartsMax() - wm.mistakes);
    label(`📚 × ${wm.stage === 'ready' ? lv.books : wm.books}`, rx + heartsMax() * 24 + 14, hy, { size: 14, align: 'left', color: wm.books || wm.stage === 'ready' ? '#ffe2a8' : '#8a96a8' });
    const tby = hy + 22, tbw = rw;
    const left = wm.stage === 'play' ? clamp((lv.time - wm.t) / lv.time, 0, 1) : 1;
    ctx.fillStyle = 'rgba(255,255,255,.14)'; roundBox(rx, tby - 9, tbw, 18, 9); ctx.fill();
    ctx.fillStyle = wm.pause > 0 ? '#f4c26f' : left > 0.4 ? (agent ? '#ffb45c' : '#5fb8c2') : '#ff6b5a';
    roundBox(rx, tby - 9, Math.max(18, tbw * left), 18, 9); ctx.fill();
    if (wm.stage === 'play' && wm.busy <= 0) {
      const sec = Math.max(0, lv.time - wm.t);
      const txt = wm.pause > 0 ? T('📖 讀證據，計時暫停', '📖 Reading, timer paused') : agent ? T(`🤖 ${sec.toFixed(1)} 秒後寫「${W(stepNow(), M.top(stepNow()))}」`, `🤖 Writes “${W(stepNow(), M.top(stepNow()))}” in ${sec.toFixed(1)}s`) : `⏱ ${sec.toFixed(1)} ${T('秒', 's')}`;
      ctx.save(); ctx.beginPath(); ctx.rect(rx, tby - 10, tbw, 20); ctx.clip();
      label(txt, rx + 8, tby + 0.5, { size: narrow ? 11 : 12, align: 'left', color: '#fff' });
      ctx.restore();
    }
    // 對話泡泡（代理人是一張計畫紙）
    const bx = 10, by = Math.max(top + R + 14, tby + 16), bw = cw - 20, bh = Math.max(50, ch - candsH - by);
    ctx.fillStyle = agent ? '#fffdf3' : '#f6efe2';
    roundBox(bx, by, bw, bh, 16); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10 + R * 0.42, by + 1); ctx.lineTo(10 + R * 0.5, by - 12); ctx.lineTo(10 + R * 0.66, by + 1); ctx.fill();
    if (agent) { ctx.strokeStyle = 'rgba(80,140,200,.22)'; ctx.lineWidth = 1; for (let y = by + 32; y < by + bh - 6; y += 22) { ctx.beginPath(); ctx.moveTo(bx + 8, y); ctx.lineTo(bx + bw - 8, y); ctx.stroke(); } ctx.strokeStyle = 'rgba(226,84,42,.35)'; ctx.beginPath(); ctx.moveTo(bx + 30, by + 4); ctx.lineTo(bx + 30, by + bh - 4); ctx.stroke(); }
    const fs = clamp(Math.min(cw / 26, bh / 5.2), 14, 21);
    if (wm.stage === 'ready') {
      ctx.fillStyle = '#5a6577'; ctx.font = `700 ${fs}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const k = 0.55 + 0.45 * Math.sin(time * 4);
      ctx.globalAlpha = k; ctx.fillText(T('按「🤖 開始」，接龍機就要開工囉！', 'Press “🤖 Start” and the robot gets to work!'), bx + bw / 2, by + bh / 2, bw - 20); ctx.globalAlpha = 1;
    } else drawSentence(bx, by, bw, bh, fs);
    // 被抓包的印章
    if (wm.stamp) {
      const t = wm.stamp.t, sc = reduce ? 1 : t < 0.18 ? 2.2 - (t / 0.18) * 1.2 : 1, a = t > 1.3 ? Math.max(0, 1 - (t - 1.3) / 0.4) : 1;
      ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.rotate(-0.14); ctx.scale(sc, sc); ctx.globalAlpha = a;
      ctx.font = `900 ${clamp(cw / 14, 24, 44)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const sw = ctx.measureText(wm.stamp.text).width + 30;
      ctx.lineWidth = 5; ctx.strokeStyle = '#e0302a'; ctx.fillStyle = 'rgba(255,240,236,.92)'; roundBox(-sw / 2, -32, sw, 64, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0302a'; ctx.fillText(wm.stamp.text, 0, 2);
      ctx.restore(); ctx.globalAlpha = 1;
    }
    if (wm.stage === 'win' || wm.stage === 'lose') {
      const a = 1, win = wm.stage === 'win';
      ctx.globalAlpha = a;
      const txt = win ? (wm.demo ? T('👀 示範完成', '👀 Demo done') : `${'★'.repeat(M.stars(wm.mistakes))}${'☆'.repeat(3 - M.stars(wm.mistakes))} ${agent ? T('計畫通過！', 'Plan approved!') : T('過關！', 'Cleared!')}`) : agent ? T('📋 計畫被退回……', '📋 Plan rejected…') : T('💥 被抓包太多次了', '💥 Caught too often');
      ctx.font = `900 ${clamp(cw / 15, 22, 40)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = Math.min(bw - 10, ctx.measureText(txt).width + 34), ty = top + R * 0.5;
      ctx.fillStyle = win ? 'rgba(20,60,40,.92)' : 'rgba(70,20,24,.92)'; roundBox(cw / 2 - tw / 2, ty - 26, tw, 52, 14); ctx.fill();
      ctx.fillStyle = win ? '#ffe58a' : '#ffd0c8'; ctx.fillText(txt, cw / 2, ty + 1, bw - 24);
      ctx.globalAlpha = 1;
    }
    drawParts();
  }

  // ---------- 玩法二：雜訊變魔術 ----------
  const IW = 320, IH = 240;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const raw = mk(IW, IH), outC = mk(IW, IH), tiny = mk(IW, IH);
  const rg = raw.getContext('2d'), og = outC.getContext('2d', { willReadFrequently: true }), tg = tiny.getContext('2d', { willReadFrequently: true });
  let levels = null, outData = null, noiseBufs = null, nI = 0;
  function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function makeNoise() {
    noiseBufs = Array.from({ length: 4 }, () => { const d = new Uint8ClampedArray(IW * IH * 4); for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = (v + rnd(-90, 90)); d[i + 1] = (v + rnd(-90, 90)); d[i + 2] = (v + rnd(-90, 90)); d[i + 3] = 255; } return d; });
    outData = og.createImageData(IW, IH);
  }
  // 地點
  function place(g, id, R) {
    if (id === 'moon') {
      const sky = g.createLinearGradient(0, 0, 0, IH); sky.addColorStop(0, '#070a24'); sky.addColorStop(1, '#2a2d5c'); g.fillStyle = sky; g.fillRect(0, 0, IW, IH);
      g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.4 + R() * 0.6; g.fillRect(R() * IW, R() * 150, 2, 2); } g.globalAlpha = 1;
      g.fillStyle = '#3d7fd6'; g.beginPath(); g.arc(270, 46, 22, 0, 7); g.fill(); g.fillStyle = '#5cbf6a'; g.beginPath(); g.ellipse(262, 40, 9, 6, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(278, 54, 7, 4, 0, 0, 7); g.fill();
      g.fillStyle = '#b9bcc6'; g.beginPath(); g.moveTo(0, IH); g.lineTo(0, 196); g.quadraticCurveTo(80, 180, 160, 194); g.quadraticCurveTo(240, 206, 320, 186); g.lineTo(320, IH); g.fill();
      g.fillStyle = '#9599a6'; for (const [x, y, r] of [[40, 214, 16], [120, 222, 10], [250, 214, 20], [300, 230, 8]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.35, 0, 0, 7); g.fill(); }
    } else if (id === 'sea') {
      const sky = g.createLinearGradient(0, 0, 0, IH); sky.addColorStop(0, '#46c0ea'); sky.addColorStop(1, '#0d3f7a'); g.fillStyle = sky; g.fillRect(0, 0, IW, IH);
      g.fillStyle = 'rgba(255,255,255,.12)'; for (const x of [40, 130, 230]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x + 90, IH); g.lineTo(x + 30, IH); g.fill(); }
      g.fillStyle = '#e8d39a'; g.beginPath(); g.moveTo(0, IH); g.lineTo(0, 206); g.quadraticCurveTo(160, 192, 320, 208); g.lineTo(320, IH); g.fill();
      g.strokeStyle = '#2f9a5b'; g.lineWidth = 6; g.lineCap = 'round'; for (const x of [24, 52, 286, 304]) { g.beginPath(); g.moveTo(x, 214); g.quadraticCurveTo(x + 14, 180, x - 4, 150); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(30 + R() * 260, 20 + R() * 120, 3 + R() * 5, 0, 7); g.stroke(); }
      g.fillStyle = '#ffb347'; for (const [x, y] of [[60, 60], [250, 100]]) { g.beginPath(); g.ellipse(x, y, 12, 7, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 20, y - 7); g.lineTo(x - 20, y + 7); g.fill(); }
    } else if (id === 'forest') {
      const sky = g.createLinearGradient(0, 0, 0, IH); sky.addColorStop(0, '#9fe0ff'); sky.addColorStop(1, '#e9f9ff'); g.fillStyle = sky; g.fillRect(0, 0, IW, IH);
      g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(44, 40, 20, 0, 7); g.fill();
      g.fillStyle = '#3f8f58'; for (let x = -10; x < IW; x += 34) { g.beginPath(); g.moveTo(x, 190); g.lineTo(x + 20, 96 + (x * 7) % 30); g.lineTo(x + 40, 190); g.fill(); }
      g.fillStyle = '#6cc35a'; g.fillRect(0, 196, IW, 44);
      for (const x of [30, 290]) { g.fillStyle = '#8a5a34'; g.fillRect(x - 5, 150, 10, 50); g.fillStyle = '#2f7a46'; g.beginPath(); g.arc(x, 140, 26, 0, 7); g.fill(); }
      g.fillStyle = '#ff7ab0'; for (const x of [70, 110, 240, 266]) { g.beginPath(); g.arc(x, 214, 4, 0, 7); g.fill(); }
    } else {
      const sky = g.createLinearGradient(0, 0, 0, IH); sky.addColorStop(0, '#ff8c6b'); sky.addColorStop(1, '#ffd99a'); g.fillStyle = sky; g.fillRect(0, 0, IW, IH);
      for (const [x, w, h, c] of [[0, 46, 120, '#6b4a8a'], [44, 40, 160, '#56407a'], [86, 50, 100, '#7a5296'], [230, 44, 150, '#56407a'], [272, 50, 110, '#6b4a8a']]) {
        g.fillStyle = c; g.fillRect(x, 200 - h, w, h); g.fillStyle = '#ffe58a'; for (let yy = 210 - h; yy < 190; yy += 16) for (let xx = x + 6; xx < x + w - 8; xx += 12) if ((xx + yy) % 3) g.fillRect(xx, yy, 6, 8);
      }
      g.fillStyle = '#3b3b48'; g.fillRect(0, 200, IW, 40); g.fillStyle = '#fff'; for (let x = 6; x < IW; x += 40) g.fillRect(x, 218, 22, 4);
    }
  }
  // 主角：身體和頭分開畫，頭和身體可以不一樣（怪獸）
  function bodyPart(g, id) {
    if (id === 'cat') {
      g.fillStyle = '#e8873a'; for (const x of [132, 148, 176, 192]) { g.beginPath(); g.roundRect(x - 6, 172, 12, 26, 6); g.fill(); }
      g.strokeStyle = '#e8873a'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(116, 156); g.quadraticCurveTo(88, 150, 96, 118); g.stroke();
      g.fillStyle = '#f39c4a'; g.beginPath(); g.ellipse(162, 160, 50, 30, 0, 0, 7); g.fill();
      g.fillStyle = '#ffd9a8'; g.beginPath(); g.ellipse(166, 170, 30, 14, 0, 0, 7); g.fill();
      g.strokeStyle = '#c96a24'; g.lineWidth = 4; for (const x of [140, 156, 172]) { g.beginPath(); g.arc(x, 132, 12, 0.3, 1.2); g.stroke(); }
    } else if (id === 'dino') {
      g.fillStyle = '#4caf6a'; g.beginPath(); g.moveTo(124, 140); g.quadraticCurveTo(70, 160, 46, 196); g.quadraticCurveTo(96, 186, 130, 176); g.fill();
      g.fillStyle = '#ffd34d'; for (let i = 0; i < 6; i++) { const x = 118 + i * 15; g.beginPath(); g.moveTo(x, 132 - (i === 0 || i === 5 ? -6 : 0)); g.lineTo(x + 8, 112); g.lineTo(x + 16, 132); g.fill(); }
      g.fillStyle = '#4caf6a'; g.beginPath(); g.ellipse(160, 156, 54, 36, 0, 0, 7); g.fill();
      g.fillStyle = '#9ad67a'; g.beginPath(); g.ellipse(168, 170, 34, 18, 0, 0, 7); g.fill();
      g.fillStyle = '#3c8f56'; for (const x of [140, 182]) { g.beginPath(); g.roundRect(x - 10, 176, 20, 26, 6); g.fill(); }
    } else if (id === 'robot') {
      g.fillStyle = '#6b778a'; for (const x of [146, 176]) { g.fillRect(x - 6, 176, 12, 22); g.fillStyle = '#3b4454'; g.fillRect(x - 10, 196, 20, 6); g.fillStyle = '#6b778a'; }
      g.strokeStyle = '#8a96a8'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(124, 138); g.lineTo(100, 164); g.moveTo(198, 138); g.lineTo(222, 120); g.stroke();
      g.fillStyle = '#9aa7b8'; g.beginPath(); g.roundRect(122, 116, 78, 64, 10); g.fill();
      g.fillStyle = '#2a3446'; g.beginPath(); g.roundRect(134, 126, 54, 30, 6); g.fill();
      for (const [x, c] of [[146, '#ff5a7a'], [161, '#ffd34d'], [176, '#5be28a']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 141, 5, 0, 7); g.fill(); }
      g.fillStyle = '#ff5a7a'; g.beginPath(); g.arc(161, 168, 5, 0, 7); g.fill();
    } else {
      g.fillStyle = '#3f6fb8'; g.beginPath(); g.moveTo(98, 150); g.quadraticCurveTo(70, 140, 56, 116); g.quadraticCurveTo(74, 136, 66, 168); g.quadraticCurveTo(84, 156, 104, 164); g.fill();
      g.fillStyle = '#4a7fd0'; g.beginPath(); g.ellipse(160, 156, 72, 36, 0, 0, 7); g.fill();
      g.fillStyle = '#cfe3f6'; g.beginPath(); g.ellipse(170, 172, 56, 16, 0, 0, Math.PI); g.fill();
      g.strokeStyle = '#a9c6e4'; g.lineWidth = 2; for (const x of [140, 156, 172, 188]) { g.beginPath(); g.moveTo(x, 174); g.lineTo(x + 2, 186); g.stroke(); }
      g.fillStyle = '#3f6fb8'; g.beginPath(); g.ellipse(150, 182, 20, 7, 0.5, 0, 7); g.fill();
    }
  }
  function headPart(g, id) {
    const hx = 208, hy = 114;
    if (id === 'cat') {
      g.fillStyle = '#f39c4a'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(hx + d * 22, hy - 10); g.lineTo(hx + d * 18, hy - 40); g.lineTo(hx + d * 4, hy - 22); g.fill(); }
      g.beginPath(); g.arc(hx, hy, 28, 0, 7); g.fill();
      g.fillStyle = '#ffb0c0'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(hx + d * 18, hy - 18); g.lineTo(hx + d * 16, hy - 32); g.lineTo(hx + d * 8, hy - 22); g.fill(); }
      g.fillStyle = '#1b2530'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(hx + d * 10, hy - 4, 4.5, 6.5, 0, 0, 7); g.fill(); }
      g.fillStyle = '#fff'; for (const d of [-1, 1]) { g.beginPath(); g.arc(hx + d * 10 + 1.5, hy - 6, 1.6, 0, 7); g.fill(); }
      g.fillStyle = '#ff7a9a'; g.beginPath(); g.moveTo(hx - 4, hy + 6); g.lineTo(hx + 4, hy + 6); g.lineTo(hx, hy + 10); g.fill();
      g.strokeStyle = '#5a3a20'; g.lineWidth = 1.5; for (const d of [-1, 1]) for (const k of [-1, 1]) { g.beginPath(); g.moveTo(hx + d * 8, hy + 10 + k * 2); g.lineTo(hx + d * 30, hy + 8 + k * 6); g.stroke(); }
    } else if (id === 'dino') {
      g.fillStyle = '#4caf6a'; g.beginPath(); g.roundRect(hx - 24, hy - 26, 62, 42, 16); g.fill();
      g.fillStyle = '#fff'; for (let x = hx - 8; x < hx + 34; x += 8) { g.beginPath(); g.moveTo(x, hy + 14); g.lineTo(x + 4, hy + 22); g.lineTo(x + 8, hy + 14); g.fill(); }
      g.fillStyle = '#3c8f56'; g.beginPath(); g.roundRect(hx - 16, hy + 10, 50, 12, 6); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(hx - 4, hy - 10, 8, 0, 7); g.fill(); g.fillStyle = '#1b2530'; g.beginPath(); g.arc(hx - 2, hy - 10, 4, 0, 7); g.fill();
      g.fillStyle = '#2f6e44'; g.beginPath(); g.arc(hx + 30, hy - 14, 2.5, 0, 7); g.fill();
      g.fillStyle = '#ffd34d'; g.beginPath(); g.moveTo(hx - 16, hy - 24); g.lineTo(hx - 10, hy - 38); g.lineTo(hx - 2, hy - 25); g.fill();
    } else if (id === 'robot') {
      g.strokeStyle = '#8a96a8'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy - 24); g.lineTo(hx, hy - 40); g.stroke();
      g.fillStyle = '#ff5a5a'; g.beginPath(); g.arc(hx, hy - 42, 5, 0, 7); g.fill();
      g.fillStyle = '#b8c3d2'; g.beginPath(); g.roundRect(hx - 28, hy - 26, 56, 48, 10); g.fill();
      g.fillStyle = '#10203a'; g.beginPath(); g.roundRect(hx - 22, hy - 18, 44, 30, 7); g.fill();
      g.fillStyle = '#5ff0ff'; for (const d of [-1, 1]) { g.beginPath(); g.roundRect(hx + d * 10 - 5, hy - 10, 10, 10, 3); g.fill(); }
      g.fillStyle = '#5ff0ff'; g.fillRect(hx - 8, hy + 4, 16, 3);
    } else {
      g.fillStyle = '#4a7fd0'; g.beginPath(); g.arc(hx, hy, 30, 0, 7); g.fill();
      g.fillStyle = '#cfe3f6'; g.beginPath(); g.arc(hx + 4, hy + 8, 22, 0.1, Math.PI - 0.3); g.fill();
      g.fillStyle = '#1b2530'; g.beginPath(); g.arc(hx + 12, hy - 4, 4, 0, 7); g.fill();
      g.strokeStyle = '#1b2530'; g.lineWidth = 2; g.beginPath(); g.arc(hx + 6, hy + 4, 12, 0.3, 1.4); g.stroke();
      g.fillStyle = '#9fe3f5'; for (const [dx, dy, r] of [[-6, -38, 4], [0, -46, 5], [7, -40, 4], [-12, -48, 3], [12, -50, 3]]) { g.beginPath(); g.arc(hx + dx, hy + dy, r, 0, 7); g.fill(); }
    }
  }
  /** 照提示詞（解讀後的 res）把圖畫在 raw，再套風格，做出不同模糊程度的版本（去雜訊時先出現大色塊）。 */
  function makeArt(res) {
    const R = seeded(res.head.length * 7 + res.placeL.length * 13 + res.style.length);
    rg.save();
    if (res.placeL === res.placeR) place(rg, res.placeL, R);
    else { rg.save(); rg.beginPath(); rg.rect(0, 0, IW / 2, IH); rg.clip(); place(rg, res.placeL, R); rg.restore(); rg.save(); rg.beginPath(); rg.rect(IW / 2, 0, IW / 2, IH); rg.clip(); place(rg, res.placeR, R); rg.restore(); rg.fillStyle = 'rgba(255,255,255,.5)'; rg.fillRect(IW / 2 - 1, 0, 2, IH); }
    bodyPart(rg, res.body); headPart(rg, res.head);
    rg.restore();
    // 風格
    let img = rg.getImageData(0, 0, IW, IH);
    const d = img.data, R2 = seeded(99);
    if (res.style === 'pixel') {
      tg.imageSmoothingEnabled = true; tg.clearRect(0, 0, IW, IH); tg.drawImage(raw, 0, 0, 40, 30);
      const small = tg.getImageData(0, 0, 40, 30).data;
      for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) {
        const si = ((y >> 3) * 40 + (x >> 3)) * 4, i = (y * IW + x) * 4, edge = (x % 8 === 0 || y % 8 === 0) ? 0.9 : 1;
        for (let c = 0; c < 3; c++) d[i + c] = Math.round(small[si + c] / 51) * 51 * edge;
      }
    } else if (res.style === 'water') {
      const src = new Uint8ClampedArray(d), tmp = new Uint8ClampedArray(d.length), r = 3;
      const blur = (a, b, dx, dy) => { for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) { let s0 = 0, s1 = 0, s2 = 0, n = 0; for (let k = -r; k <= r; k++) { const xx = clamp(x + k * dx, 0, IW - 1), yy = clamp(y + k * dy, 0, IH - 1), j = (yy * IW + xx) * 4; s0 += a[j]; s1 += a[j + 1]; s2 += a[j + 2]; n++; } const i = (y * IW + x) * 4; b[i] = s0 / n; b[i + 1] = s1 / n; b[i + 2] = s2 / n; b[i + 3] = 255; } };
      blur(src, tmp, 1, 0); blur(tmp, d, 0, 1);
      for (let i = 0; i < d.length; i += 4) { const gr = 0.975 + R2() * 0.04; for (let c = 0; c < 3; c++) d[i + c] = mix(d[i + c], [255, 250, 238][c], 0.2) * gr; }
      // 顏料在邊邊積起來的深色
      for (let i = 0; i < d.length; i += 4) { const diff = Math.abs(src[i] - d[i]) + Math.abs(src[i + 1] - d[i + 1]) + Math.abs(src[i + 2] - d[i + 2]); if (diff > 70) for (let c = 0; c < 3; c++) d[i + c] *= 0.88; }
    } else {
      for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) {
        const i = (y * IW + x) * 4, stripe = ((x + y * 2 + Math.floor(R2() * 3)) % 5) < 1 ? 0.84 : 1, grain = 0.9 + R2() * 0.16;
        const speck = R2() < 0.08;
        for (let c = 0; c < 3; c++) d[i + c] = speck ? mix(d[i + c], [255, 250, 235][c], 0.7) : d[i + c] * stripe * grain;
      }
    }
    tg.putImageData(img, 0, 0);
    // 四種模糊程度
    levels = [new Uint8ClampedArray(d)];
    for (const [w, h] of [[80, 60], [32, 24], [12, 9]]) {
      const c = mk(w, h), cg = c.getContext('2d'); cg.imageSmoothingEnabled = true; cg.drawImage(tiny, 0, 0, w, h);
      og.imageSmoothingEnabled = true; og.clearRect(0, 0, IW, IH); og.drawImage(c, 0, 0, IW, IH);
      levels.push(og.getImageData(0, 0, IW, IH).data.slice());
    }
  }
  /** 畫面 = 圖 × √(1 − 雜訊²) + 雜點 × 雜訊；雜訊越多，圖越模糊。 */
  function composeArt(sigma) {
    if (!noiseBufs) makeNoise();
    const o = outData.data, n = noiseBufs[nI = (nI + 1) % 4];
    if (!levels || sigma >= 0.999) { o.set(n); og.putImageData(outData, 0, 0); return; }
    const a = Math.sqrt(Math.max(0, 1 - sigma * sigma)), norm = 1 / (a + sigma);
    const lv = Math.min(2.999, sigma * 3.4), i0 = Math.floor(lv), f = lv - i0, A = levels[i0], B = levels[i0 + 1];
    for (let i = 0; i < o.length; i += 4) {
      for (let c = 0; c < 3; c++) { const b = A[i + c] + (B[i + c] - A[i + c]) * f; o[i + c] = (b * a + n[i + c] * sigma) * norm; }
      o[i + 3] = 255;
    }
    og.putImageData(outData, 0, 0);
  }
  const want = () => M.COMMISSIONS[art.ci];
  function chip(kind, val) {
    if (art.stage !== 'prompt') return;
    ac(); const p = art.prompt;
    if (kind === 'subj') {
      const i = p.subj.indexOf(val);
      if (i >= 0) p.subj.splice(i, 1); else { p.subj.push(val); if (p.subj.length > 2) p.subj.shift(); }
    } else p[kind] = p[kind] === val ? null : val;
    pop(620 + Math.random() * 200, 0.08); renderPanel();
  }
  function magic() {
    if (art.stage !== 'prompt') return;
    ac(); art.res = M.resolve(art.prompt); makeArt(art.res);
    art.stage = 'denoise'; art.step = 0; art.shown = 0; art.acc = 0; art.verdict = null; art.newWeird = null;
    tone('sine', 400, 1200, 0.5, 0.1); burst('highpass', 4000, 1500, 0.5, 0.1);
    canvas.classList.add('swipe'); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function denoiseStep() {
    if (art.stage !== 'denoise' || art.step >= M.STEPS) return;
    ac(); art.step++;
    burst('bandpass', 1800, 900, 0.25, 0.12, 0, 1.2); tone('sine', 500 + art.step * 90, 700 + art.step * 110, 0.22, 0.07);
    const f = frameRect(); sparks(f.x + f.w * rnd(0.2, 0.8), f.y + f.h * rnd(0.2, 0.8), 10);
    if (art.step >= M.STEPS) setTimeout(reveal, reduce ? 200 : 900);
    renderPanel();
  }
  function reveal() {
    if (art.stage !== 'denoise') return;
    const c = want(); art.tries[c.id] = (art.tries[c.id] || 0) + 1;
    art.verdict = M.check(c, art.res); art.stage = 'result'; art.revealT = 0;
    canvas.classList.remove('swipe');
    const f = frameRect();
    if (art.verdict.ok) {
      const st = M.artStars(art.tries[c.id]);
      gallery.done[c.id] = Math.max(gallery.done[c.id] || 0, st);
      confetti(f.x + f.w / 2, f.y + f.h * 0.3, 100); ding(); setTimeout(ding, 220); setTimeout(() => pop(1318, 0.1), 440);
      floatText('⭐'.repeat(st), f.x + f.w / 2, f.y + f.h * 0.4, 'good');
    } else {
      const name = weirdName(art.res); art.newWeird = name;
      const key = `${art.res.head}-${art.res.body}-${art.res.placeL}-${art.res.placeR}-${art.res.style}`;
      if (!gallery.weird.includes(key)) gallery.weird.push(key);
      tone('sine', 300, 700, 0.18, 0.12); tone('sine', 700, 220, 0.4, 0.12, 0.18);
    }
    save('kidsci-wordmagic-art', gallery);
    renderPanel();
  }
  function editPrompt() { if (art.stage === 'denoise') return; art.stage = 'prompt'; art.res = null; levels = null; art.verdict = null; canvas.classList.remove('swipe'); renderPanel(); }
  function chooseCommission(i) {
    if (art.stage === 'denoise' || !M.COMMISSIONS[i]) return;
    art.ci = i; art.prompt = { subj: [], place: null, style: null }; art.stage = 'prompt'; art.res = null; levels = null; art.verdict = null;
    canvas?.classList.remove('swipe'); pop(560, 0.1); renderPanel();
  }
  function nextCommission() {
    const n = M.COMMISSIONS.length;
    for (let k = 1; k <= n; k++) { const i = (art.ci + k) % n; if (!gallery.done[M.COMMISSIONS[i].id]) return chooseCommission(i); }
    chooseCommission((art.ci + 1) % n);
  }
  function frameRect() {
    const candsH = ($('#cands')?.offsetHeight || 60) + 14, top = 64, availH = ch - candsH - top - 6, availW = cw - 20;
    const h = Math.max(80, Math.min(availH, availW * 0.75 * 0.92)), w = h / 0.75;
    return { x: (cw - w) / 2, y: top + (availH - h) / 2, w, h };
  }
  function stepArt(dt) {
    stepParts(dt);
    art.shown += (art.step - art.shown) * Math.min(1, dt * (reduce ? 30 : 4));
    if (art.stage === 'result') { art.revealT += dt; art.shown = M.STEPS; }
  }
  function drawArt() {
    cityBack('#162040', '#3a2a5a');
    const c = want(), f = frameRect();
    // 上方：委託和咒語
    label(`${WHO[c.who][0]} ${T(`委託 ${art.ci + 1}／${M.COMMISSIONS.length}：`, `Order ${art.ci + 1}/${M.COMMISSIONS.length}: `)}${T(WHO[c.who][1], WHO[c.who][2])}`, 12, 20, { size: 14.5, align: 'left' });
    const p = art.stage === 'prompt' ? art.prompt : null, r = art.res;
    const sp = p ? [p.subj.length ? p.subj.map((s) => SUBJ[s][0]).join('＋') : '❔', p.place ? PLACE[p.place][0] : '❔', p.style ? STYLE[p.style][0] : '❔'] : r ? [r.guessed.subj ? `❔→${SUBJ[r.head][0]}${SUBJ[r.body][0]}` : r.head === r.body ? SUBJ[r.head][0] : `${SUBJ[r.head][0]}＋${SUBJ[r.body][0]}`, r.guessed.place ? `❔→${PLACE[r.placeL][0]}${PLACE[r.placeR][0]}` : PLACE[r.placeL][0], r.guessed.style ? `❔→${STYLE[r.style][0]}` : STYLE[r.style][0]] : [];
    label(`🪄 ${T('咒語', 'Spell')}：${sp.join('  ·  ')}`, 12, 44, { size: 14, align: 'left', color: '#ffe2a8' });
    // 畫框
    ctx.fillStyle = '#7a4f2a'; roundBox(f.x - 10, f.y - 10, f.w + 20, f.h + 20, 10); ctx.fill();
    ctx.fillStyle = '#c99a5a'; roundBox(f.x - 5, f.y - 5, f.w + 10, f.h + 10, 6); ctx.fill();
    composeArt(art.stage === 'prompt' ? 1 : M.noiseLevel(art.shown));
    ctx.imageSmoothingEnabled = r && r.style === 'pixel' && art.shown > M.STEPS - 0.5 ? false : true;
    ctx.drawImage(outC, f.x, f.y, f.w, f.h); ctx.imageSmoothingEnabled = true;
    // 去雜訊的步數
    if (art.stage !== 'prompt') {
      const n = M.STEPS, dw = Math.min(18, (f.w - 20) / n), candsTop = ch - ($('#cands')?.offsetHeight || 60) - 10;
      if (f.y + f.h + 24 < candsTop) for (let i = 0; i < n; i++) { ctx.fillStyle = i < art.step ? '#ffd34d' : 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(f.x + f.w / 2 + (i - (n - 1) / 2) * dw, f.y + f.h + 18, i < art.step ? 5 : 4, 0, 7); ctx.fill(); }
    }
    if (art.stage === 'prompt') {
      const k = 0.55 + 0.45 * Math.sin(time * 4);
      // 委託單畫在畫框裡：看不懂字的小朋友也知道客人要什麼
      ctx.fillStyle = 'rgba(10,16,32,.72)'; roundBox(f.x + f.w * 0.08, f.y + f.h * 0.14, f.w * 0.84, f.h * 0.6, 16); ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `${clamp(f.h * 0.16, 26, 54)}px ${FONT}`; ctx.fillText(WHO[c.who][0], cw / 2, f.y + f.h * 0.27);
      label(T('想要：', 'Wants:') + `${c.subj.map((x) => SUBJ[x][0]).join('＋')}  ${PLACE[c.place][0]}  ${STYLE[c.style][0]}`, cw / 2, f.y + f.h * 0.47, { size: clamp(f.h * 0.09, 16, 28) });
      label(T('👇 選好咒語，按 🪄', '👇 Pick a spell, press 🪄'), cw / 2, f.y + f.h * 0.64, { size: narrow ? 13.5 : 16, color: `rgba(255,243,214,${k})` });
    } else if (art.stage === 'denoise') {
      label(T(`🪄 去雜訊 ${art.step} / ${M.STEPS}`, `🪄 Denoise ${art.step} / ${M.STEPS}`), cw / 2, f.y + 18, { size: 15, color: '#fff3d6' });
      if (art.step === 0) { const t = (time * 0.8) % 1, x = f.x + f.w * (0.25 + 0.5 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2))); ctx.font = `44px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', x, f.y + f.h * 0.6); label(T('來回刷一刷！', 'Swipe back and forth!'), cw / 2, f.y + f.h * 0.82, { size: 16, color: '#ffe58a' }); }
    } else {
      const ok = art.verdict && art.verdict.ok, a = Math.min(1, art.revealT * 3);
      ctx.globalAlpha = a;
      const txt = ok ? `${WHO[c.who][0]} ${T('就是這個！', 'Just what I wanted!')}` : `${WHO[c.who][0]} ${T('這不是我要的！', 'Not what I asked for!')}`;
      ctx.font = `900 ${clamp(cw / 22, 16, 26)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = Math.min(f.w + 10, ctx.measureText(txt).width + 28);
      ctx.fillStyle = ok ? 'rgba(20,60,40,.92)' : 'rgba(70,20,24,.92)'; roundBox(cw / 2 - tw / 2, f.y + f.h - 46, tw, 40, 12); ctx.fill();
      ctx.fillStyle = ok ? '#ffe58a' : '#ffd0c8'; ctx.fillText(txt, cw / 2, f.y + f.h - 25, f.w);
      ctx.globalAlpha = 1;
    }
    // 魔法棒的軌跡
    drawParts();
  }
  // 手指刷畫面：每刷過大約半張圖的寬度＝去雜訊一步；點一下算一點點
  function swipeStart(e) { if (tab !== 'art' || art.stage !== 'denoise') return; ac(); art.px = e.offsetX; art.py = e.offsetY; art.acc += frameRect().w * 0.15; checkSwipe(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
  function swipeMove(e) {
    if (tab !== 'art' || art.stage !== 'denoise' || art.px === null) return;
    const dx = e.offsetX - art.px, dy = e.offsetY - art.py; art.px = e.offsetX; art.py = e.offsetY;
    art.acc += Math.hypot(dx, dy);
    if (Math.random() < 0.5) puff(e.offsetX, e.offsetY, rnd(-30, 30), rnd(-40, 10), 'twinkle', rnd(3, 6), rnd(0.4, 0.8), COLS[Math.floor(Math.random() * COLS.length)]);
    checkSwipe();
  }
  function checkSwipe() { const need = Math.max(80, frameRect().w * 0.5); while (art.acc >= need && art.step < M.STEPS) { art.acc -= need; denoiseStep(); } }
  function swipeEnd() { art.px = null; }

  // ---------- 版面 ----------
  const fill = (tpl, step, i) => tpl.replace('{w}', esc(W(step, i)));
  function chatTalk() {
    const lv = lvNow();
    if (wm.stage === 'ready') return L(READY[lv.id]) + (hints[wm.lv] && lv.books ? T(' 記得：<b>🔎 的格子</b>沒把握就翻書。', ' Remember: if you are unsure about a <b>🔎 blank</b>, check the book.') : '');
    if (wm.stage === 'win') return wm.demo ? T('看到了嗎？<b>🔎 事實格先翻書</b>，再選有證據的詞；平常的格子選通順的就好。<b>換你試試看！</b>', 'See? <b>Check the book on 🔎 fact blanks</b> and pick the word with evidence; for ordinary blanks any sensible word will do. <b>Your turn!</b>') : L(WIN[lv.id]) + (wm.fresh && cards.includes(wm.fresh) && wm.fresh !== 'oops' ? T(' 你拿到新的<b>真相卡</b>了！', ' You got a new <b>truth card</b>!') : '');
    if (wm.stage === 'lose') { const w = wm.last, step = lv.steps[w.k]; return `${fill(L(BAD[w.res]), step, w.i)} ${L(FIX[w.res])}${wm.fails >= 2 ? T(' 也可以<b>看隊長示範一次</b>。', ' You can also <b>watch the Captain do it</b>.') : ''}`; }
    const step = stepNow();
    if (wm.busy > 0 && wm.last && wm.last.k === wm.k) {
      const w = wm.last;
      if (w.res !== 'ok') return `${fill(L(BAD[w.res]), step, w.i)}${w.fix !== null && w.fix !== w.i ? T(`正確的是「${esc(W(step, w.fix))}」。`, ` The right word is “${esc(W(step, w.fix))}”.`) : ''}${wm.fresh === 'oops' ? T(' 你拿到一張<b>胡說八道卡</b>！', ' You got a <b>nonsense card</b>!') : ''}`;
      if (M.isTrap(step)) return T(`<b>查證成功！</b>機率最高的「${esc(W(step, M.top(step)))}」聽起來很像，可是證據說是「${esc(W(step, w.i))}」。`, `<b>Fact checked!</b> The most likely word, “${esc(W(step, M.top(step)))}”, sounded right, but the evidence says “${esc(W(step, w.i))}”.`);
      if (w.by === 'auto') return T(`代理人自己寫下「${esc(W(step, w.i))}」，這格沒問題。`, `The agent wrote “${esc(W(step, w.i))}” by itself. That one is fine.`);
      return w.i === M.top(step) ? T('接得好！這是<b>最多人這樣說</b>的詞。', 'Nice! That is the word <b>most people would say</b>.') : T('也可以！真的 AI 也會<b>偶爾挑第二名</b>，所以每次回答不太一樣。', 'That works too! Real AIs <b>sometimes pick the runner-up</b>, which is why their answers vary.');
    }
    if (wm.demo) return T('看隊長示範：<b>🔎 事實格先翻書</b>，再選有證據的詞；平常的格子選通順的就好。', 'Watch the Captain: <b>check the book on 🔎 fact blanks</b>, then pick the word with evidence; for ordinary blanks any sensible word will do.');
    if (wm.checked) return step.ev ? T('證據在上面！有 <b>✔</b> 的詞才是對的，<b>快點它</b>。', 'The evidence is above! Only the word with a <b>✔</b> is right. <b>Tap it</b>.') : T('這格不是事實，書白翻了！選一個通順的詞吧。', 'This blank was not a fact, so the book was wasted! Pick a sensible word.');
    if (M.isFact(step)) {
      if (wm.lv === 1 && wm.k === 1 && wm.books > 0) return T('<b>停！</b>這格有 🔎，是<b>事實</b>。機率最高的詞「聽起來很像」，可是對嗎？按 <b>📚 翻書</b>查查看！', '<b>Stop!</b> This blank has a 🔎, so it is a <b>fact</b>. The most likely word “sounds right”, but is it? Press <b>📚 Check the book</b>!');
      return lv.mode === 'agent' ? T(`🔎 事實格！代理人要寫「${esc(W(step, M.top(step)))}」，<b>對嗎？</b>沒把握就翻書，不對就快改。`, `🔎 Fact blank! The agent is about to write “${esc(W(step, M.top(step)))}”. <b>Is it right?</b> Check the book if unsure, or change it fast.`) : T(`🔎 事實格！你有把握嗎？${wm.books ? `沒把握就翻書（還有 ${wm.books} 本）。` : '書用完了，靠你自己想！'}`, `🔎 Fact blank! Are you sure?${wm.books ? ` If not, check the book (${wm.books} left).` : ' No books left, so think it through!'}`);
    }
    return lv.mode === 'agent' ? T(`代理人準備寫「${esc(W(step, M.top(step)))}」……這格是平常的接法，沒問題就讓它寫，或點你想要的詞。`, `The agent is about to write “${esc(W(step, M.top(step)))}”… This is an ordinary blank: let it write, or tap the word you want.`) : T('選一個通順的詞。<b>條條越長</b>，越多人這樣說。', 'Pick a sensible word. <b>The longer the bar</b>, the more people say it.');
  }
  function artTalk() {
    const c = want(), p = art.prompt;
    if (art.stage === 'prompt') {
      const miss = [!p.subj.length && T('主角', 'character'), !p.place && T('地點', 'place'), !p.style && T('風格', 'style')].filter(Boolean);
      const first = !Object.keys(art.tries).length && !Object.keys(gallery.done).length;
      return (first ? T('你是 AI 畫家！先讀<b>委託單</b>，再在下面選<b>咒語</b>（提示詞）：主角、地點、風格。<b>寫得越清楚，畫出來越接近</b>。', 'You are an AI painter! Read the <b>order</b>, then choose the <b>spell</b> (the prompt) below: character, place and style. <b>The clearer the spell, the closer the picture</b>.')
        : c.subj.length > 1 ? T('這張要怪獸！主角可以<b>選兩個</b>：先選的當<b>頭</b>，後選的當<b>身體</b>。', 'This one wants a monster! You can <b>pick two characters</b>: the first becomes the <b>head</b>, the second the <b>body</b>.') : T('讀清楚委託單，再選咒語。', 'Read the order carefully, then choose the spell.'))
        + (miss.length && (p.subj.length || p.place || p.style) ? T(` 還沒選：<b>${miss.join('、')}</b>。空著的地方 AI 只好自己亂猜喔！`, ` Still empty: <b>${miss.join(', ')}</b>. The AI will have to guess those!`) : '');
    }
    if (art.stage === 'denoise') {
      if (art.step === 0) return T('擴散模型畫圖，是從<b>一整片雜訊</b>開始的！<b>用手指在畫面上來回刷</b>（或按下面的按鈕），每刷一下就去掉一點雜訊。', 'A diffusion model starts a picture from <b>pure noise</b>! <b>Swipe back and forth on the picture</b> (or press the button below), and each swipe removes a little noise.');
      if (art.step < 4) return T('看到了嗎？先冒出<b>模糊的大色塊</b>。每一步，AI 都照著咒語猜「雜點裡藏著什麼」，再擦掉一點。', 'See? <b>Blurry blobs of colour</b> appear first. At every step the AI uses the spell to guess “what is hiding in the noise”, then wipes a little away.');
      return T('越來越清楚了，<b>細節</b>出來了！再刷幾下。', 'Clearer and clearer, and the <b>details</b> are coming! A few more swipes.');
    }
    const v = art.verdict, r = art.res;
    if (v.ok) {
      const done = M.COMMISSIONS.every((x) => gallery.done[x.id]);
      return T(`<b>委託成功！</b>咒語寫得清楚，AI 就畫得出客人要的。${done ? '四張委託都完成了，你是 <b>AI 小魔法師</b>！' : ''}`, `<b>Order complete!</b> With a clear spell, the AI can paint what the customer wants.${done ? ' All four orders done: you are an <b>AI wizard</b>!' : ''}`);
    }
    const why = [];
    if (v.wrong.includes('subj')) why.push(r.guessed.subj ? T(`你沒寫主角，AI 只好亂拼，變成「${weirdName({ ...r, placeL: 'x', placeR: 'x' })}」！`, `You left out the character, so the AI stuck two together and made a “${weirdName({ ...r, placeL: 'x', placeR: 'x' })}”!`) : T(`主角寫成了 ${r.head === r.body ? SUBJ[r.head][0] : SUBJ[r.head][0] + '＋' + SUBJ[r.body][0]}，客人要的是 ${c.subj.map((s) => SUBJ[s][0]).join('＋')}。`, `The spell said ${r.head === r.body ? SUBJ[r.head][0] : SUBJ[r.head][0] + '+' + SUBJ[r.body][0]}, but the order asked for ${c.subj.map((s) => SUBJ[s][0]).join('+')}.`));
    if (v.wrong.includes('place')) why.push(r.guessed.place ? T('沒寫地點，AI 猜了兩個，<b>一半一半</b>！', 'No place in the spell, so the AI guessed two and painted <b>half and half</b>!') : T(`地點不對：客人要 ${PLACE[c.place][0]}。`, `Wrong place: the order asked for ${PLACE[c.place][0]}.`));
    if (v.wrong.includes('style')) why.push(r.guessed.style ? T(`沒寫風格，AI 隨便選了 ${STYLE[r.style][0]}。`, `No style, so the AI picked ${STYLE[r.style][0]} at random.`) : T(`風格不對：客人要 ${STYLE[c.style][0]}。`, `Wrong style: the order asked for ${STYLE[c.style][0]}.`));
    return `<b>${T('這不是我要的！', 'That’s not what I asked for!')}</b>${why.join(' ')} ${T('<b>改咒語</b>再畫一次！', '<b>Fix the spell</b> and paint again!')}`;
  }
  function cardsHtml() {
    return `<div class="dex"><h3>${T('真相卡', 'Truth cards')}<span>${cards.length} / ${CARD_IDS.length}</span></h3>
      <div class="row cards">${CARD_IDS.map((id) => { const R = CARDS[id], got = cards.includes(id); return `<button type="button" data-card="${id}" class="${got ? 'got' : 'locked'}${wm.fresh === id ? ' fresh' : ''}${wm.showCard === id ? ' on' : ''}" aria-pressed="${wm.showCard === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${wm.showCard ? `<p class="fact">${CARDS[wm.showCard].ico} ${cards.includes(wm.showCard) ? esc(L(CARDS[wm.showCard].text)) : T(`還沒拿到。${L(CARDS[wm.showCard].how)}就會得到這張卡。`, `Not yet. ${L(CARDS[wm.showCard].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => `${'★'.repeat(n)}${'☆'.repeat(3 - n)}`;
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'chat') {
      const lv = lvNow(), top = unlockedLevel(), st = wm.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🤖 ${T('開始接龍！', 'Start the word chain!')}</button>` : ''}
        ${st === 'win' ? (wm.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : wm.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[wm.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[wm.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：雜訊變魔術 →', 'Next: noise magic →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${st === 'lose' ? `<button class="cta" id="retry" type="button">🔧 ${T('再試一次', 'Try again')}</button>${wm.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="meters">
          <div class="meter"><span>❤️ ${T('還能被抓包', 'Chances left')}</span><b id="m-heart"></b></div>
          <div class="meter"><span>📚 ${T('書', 'Books')} · 📝 ${T('進度', 'Progress')}</span><b id="m-book"></b></div>
        </div>
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${wm.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].name)}</span><i>${best[i] ? starStr(best[i]) : ''}</i></button>`).join('')}</div>
        ${cardsHtml()}
        <p class="keys">${T('鍵盤：1、2、3 選詞，B 翻書', 'Keyboard: 1, 2, 3 to pick a word, B to check the book')}</p>`;
      $('#go')?.addEventListener('click', () => startLevel());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(wm.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('art'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { wm.showCard = wm.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); }; });
      liveKey = ''; updateLive();
    } else {
      const c = want(), st = art.stage, p = art.prompt, done = M.COMMISSIONS.filter((x) => gallery.done[x.id]).length;
      const chips = (kind, list, names, four) => `<div class="row${four ? ' four' : ''}">${list.map((id) => { const on = kind === 'subj' ? p.subj.includes(id) : p[kind] === id, tag = kind === 'subj' && p.subj.length === 2 && on ? (p.subj[0] === id ? T('頭', 'head') : T('身體', 'body')) : ''; return `<button type="button" data-${kind}="${id}" aria-pressed="${on}" ${st !== 'prompt' ? 'disabled' : ''}><span class="ico">${names[id][0]}</span>${T(names[id][1].replace(/(上|裡)$/, ''), short(names[id]))}${tag ? `<span class="tag">${tag}</span>` : ''}</button>`; }).join('')}</div>`;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${artTalk()}</p></div>
        <p class="order"><span class="who" aria-hidden="true">${WHO[c.who][0]}</span><b>${T(`委託單 ${art.ci + 1}：${WHO[c.who][1]}`, `Order ${art.ci + 1}: ${WHO[c.who][2]}`)}</b><br>${orderText(c)}</p>
        ${st === 'prompt' ? `<fieldset class="pick"><legend><i>1</i>${T('主角', 'Character')} <small>${T('（可以選兩個：頭＋身體）', '(pick up to two: head + body)')}</small></legend>${chips('subj', M.SUBJECTS, SUBJ, true)}</fieldset>
          <fieldset class="pick"><legend><i>2</i>${T('地點', 'Place')}</legend>${chips('place', M.PLACES, PLACE, true)}</fieldset>
          <fieldset class="pick"><legend><i>3</i>${T('風格', 'Style')}</legend>${chips('style', M.STYLES, STYLE)}</fieldset>
          <p class="spell">🪄 ${T('咒語', 'Spell')}：<b>${p.subj.length ? p.subj.map((s) => SUBJ[s][0] + T(SUBJ[s][1], '')).join('＋') : '❔'}</b> · <b>${p.place ? PLACE[p.place][0] + T(PLACE[p.place][1], '') : '❔'}</b> · <b>${p.style ? STYLE[p.style][0] + T(STYLE[p.style][1], '') : '❔'}</b></p>
          <button class="cta" id="magic" type="button">🪄 ${T('開始變魔術！', 'Start the magic!')}</button>` : ''}
        ${st === 'denoise' ? `<button class="cta" id="step" type="button">🪄 ${T('去雜訊一步', 'Remove some noise')}（${art.step} / ${M.STEPS}）</button>` : ''}
        ${st === 'result' ? `<div class="result${art.verdict.ok ? '' : ' bad'}"><div class="head"><span class="big">${art.verdict.ok ? WHO[c.who][0] : '🤪'}</span><h3>${art.verdict.ok ? T('委託成功！', 'Order complete!') : esc(art.newWeird)}${art.verdict.ok ? `<small class="stars">${starStr(gallery.done[c.id] ? M.artStars(art.tries[c.id]) : 1)}</small>` : `<small>${T('收進「怪怪畫」了', 'Added to your “oddball pictures”')}</small>`}</h3></div></div>
          ${art.verdict.ok ? `<button class="cta next" id="nextc" type="button">${done >= M.COMMISSIONS.length ? T('再接一張委託 →', 'Take another order →') : T('下一張委託 →', 'Next order →')}</button><button class="ghost" id="edit" type="button">⟲ ${T('換個咒語玩玩', 'Try a different spell')}</button>` : `<button class="cta" id="edit" type="button">✏️ ${T('改咒語，再畫一次', 'Fix the spell and paint again')}</button>`}` : ''}
        <div class="dex gal"><h3>${T('委託畫廊', 'Order gallery')}<span>${done} / ${M.COMMISSIONS.length}</span></h3>
          <div class="row">${M.COMMISSIONS.map((x, i) => `<button type="button" data-c="${i}" class="${gallery.done[x.id] ? 'got' : ''}${art.ci === i ? ' cur' : ''}" ${st === 'denoise' ? 'disabled' : ''}><span class="big">${WHO[x.who][0]}</span><span>${T(WHO[x.who][1], WHO[x.who][2])}</span><i>${gallery.done[x.id] ? starStr(gallery.done[x.id]) : ''}</i></button>`).join('')}</div>
          <p class="weird">🤪 ${T(`怪怪畫：${gallery.weird.length} 張`, `Oddball pictures: ${gallery.weird.length}`)}${art.newWeird ? T(`（最新：${esc(art.newWeird)}）`, ` (newest: ${esc(art.newWeird)})`) : ''}</p></div>
        ${done >= M.COMMISSIONS.length ? `<div class="badge"><span class="big">🧙</span><span><b>${T('AI 小魔法師', 'AI wizard')}</b><span>${T('四張委託都完成了！', 'All four orders complete!')}</span></span></div>` : ''}`;
      panel.querySelectorAll('[data-subj]').forEach((b) => { b.onclick = () => chip('subj', b.dataset.subj); });
      panel.querySelectorAll('[data-place]').forEach((b) => { b.onclick = () => chip('place', b.dataset.place); });
      panel.querySelectorAll('[data-style]').forEach((b) => { b.onclick = () => chip('style', b.dataset.style); });
      panel.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => chooseCommission(+b.dataset.c); });
      $('#magic')?.addEventListener('click', magic);
      $('#step')?.addEventListener('click', denoiseStep);
      $('#nextc')?.addEventListener('click', nextCommission);
      $('#edit')?.addEventListener('click', editPrompt);
      canvas?.setAttribute('aria-label', T(`畫框裡是${st === 'prompt' ? '一整片雜訊' : st === 'denoise' ? `正在去雜訊的圖，第 ${art.step} 步，共 ${M.STEPS} 步` : `畫好的圖：${art.verdict.ok ? '和委託一樣' : art.newWeird}`}。`, `The frame shows ${st === 'prompt' ? 'pure noise' : st === 'denoise' ? `a picture being denoised, step ${art.step} of ${M.STEPS}` : `the finished picture: ${art.verdict.ok ? 'just as ordered' : art.newWeird}`}.`));
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    renderCands(); syncSticky();
  }
  /** 畫布下方的大按鈕。 */
  function renderCands() {
    const box = $('#cands'); if (!box) return;
    const focus = document.activeElement?.id;
    let html = '', cls = '';
    if (tab === 'chat') {
      const st = wm.stage;
      if (st === 'ready') { cls = 'one'; html = `<button type="button" class="cand go" id="c-go">🤖 ${T('開始！', 'Start!')}</button>`; }
      else if (st === 'play') {
        const step = stepNow(), topI = M.top(step), lock = wm.busy > 0 || wm.demo;
        html = step.c.map((c, i) => {
          const mark = !wm.checked ? '' : step.ev ? (c[3] === 'ok' ? 'yes' : 'no') : c[3] === 'silly' ? 'no' : '';
          const m = wm.checked ? (mark === 'yes' ? '✔' : mark === 'no' ? '✖' : '') : '';
          return `<button type="button" class="cand${i === topI ? ' top' : ''}${mark ? ` ${mark}` : ''}" id="c-${i}" data-pick="${i}" data-top="${T('最像', 'most likely')}" ${lock ? 'disabled' : ''} aria-label="${esc(W(step, i))}，${T('機率', 'probability')} ${c[2]}%"><b>${esc(W(step, i))}</b><i class="pb"><em style="width:${c[2]}%"></em></i><small>${c[2]}%</small>${m ? `<span class="mk">${m}</span>` : ''}</button>`;
        }).join('') + `<button type="button" class="bookbtn${M.isFact(step) && wm.books > 0 && !wm.checked && (wm.lv === 1 || hints[wm.lv]) && !lock ? ' hint' : ''}" id="c-book" ${lock || wm.checked || wm.books <= 0 ? 'disabled' : ''} aria-label="${T(`翻書查證，還有 ${wm.books} 本`, `Check the book, ${wm.books} left`)}">📚<small>${T('翻書', 'Book')} ×${wm.books}</small></button>`;
      } else if (st === 'win') {
        cls = 'two';
        html = wm.demo ? `<button type="button" class="cand go" id="c-retry">🙋 ${T('換我', 'My turn')}</button><button type="button" class="cand go calm" id="c-again">⟲ ${T('再看一次', 'Watch again')}</button>`
          : wm.lv < M.LEVELS.length - 1 ? `<button type="button" class="cand go" id="c-next">${T('下一關 →', 'Next level →')}</button><button type="button" class="cand go calm" id="c-retry">⟲ ${T('再玩一次', 'Play again')}</button>`
            : `<button type="button" class="cand go" id="c-art">🪄 ${T('雜訊變魔術 →', 'Noise magic →')}</button><button type="button" class="cand go calm" id="c-retry">⟲ ${T('再玩一次', 'Play again')}</button>`;
      } else {
        cls = wm.fails >= 2 ? 'two' : 'one';
        html = `<button type="button" class="cand go" id="c-retry">🔧 ${T('再試一次', 'Try again')}</button>${wm.fails >= 2 ? `<button type="button" class="cand go calm" id="c-demo">👀 ${T('看示範', 'Watch demo')}</button>` : ''}`;
      }
    } else {
      cls = art.stage === 'result' ? 'two' : 'one';
      if (art.stage === 'prompt') html = `<button type="button" class="cand go" id="c-magic">🪄 ${T('開始變魔術！', 'Start the magic!')}</button>`;
      else if (art.stage === 'denoise') html = `<button type="button" class="cand go" id="c-step">🪄 ${T('去雜訊一步', 'Remove some noise')}（${art.step}/${M.STEPS}）</button>`;
      else html = art.verdict.ok ? `<button type="button" class="cand go" id="c-nextc">${T('下一張委託 →', 'Next order →')}</button><button type="button" class="cand go calm" id="c-edit">⟲ ${T('換咒語', 'New spell')}</button>`
        : `<button type="button" class="cand go" id="c-edit">✏️ ${T('改咒語', 'Fix the spell')}</button><button type="button" class="cand go calm" id="c-nextc">${T('換一張委託', 'Another order')}</button>`;
    }
    box.className = `cands${cls ? ` ${cls}` : ''}`; box.innerHTML = html;
    box.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => pick(+b.dataset.pick); });
    const on = (id, fn) => { const el = box.querySelector(`#${id}`); if (el) el.onclick = fn; };
    on('c-go', () => startLevel()); on('c-book', book); on('c-retry', retry); on('c-again', demo); on('c-demo', demo);
    on('c-next', () => selectLevel(wm.lv + 1)); on('c-art', () => setTab('art'));
    on('c-magic', magic); on('c-step', denoiseStep); on('c-nextc', nextCommission); on('c-edit', editPrompt);
    if (focus && focus.startsWith('c-')) (document.getElementById(focus) || box.querySelector('button'))?.focus({ preventScroll: true });
  }
  let liveKey = '';
  function updateLive() {
    if (tab !== 'chat' || !$('#talk')) return;
    const lv = lvNow(), talk = chatTalk(), hearts = Math.max(0, heartsMax() - wm.mistakes);
    const key = `${talk}|${hearts}|${wm.books}|${wm.k}|${wm.stage}`;
    if (key === liveKey) return; liveKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-heart').textContent = `${'❤️'.repeat(hearts)}${'🤍'.repeat(heartsMax() - hearts)}`;
    $('#m-book').innerHTML = `${wm.stage === 'ready' ? lv.books : wm.books} <small>· ${Math.min(lv.steps.length, wm.k + (wm.stage === 'win' ? 1 : 0))} / ${lv.steps.length}</small>`;
    const step = wm.stage === 'play' ? stepNow() : null;
    canvas?.setAttribute('aria-label', step ? T(`接龍機：${L(lv.task)} 現在要接「${L(step.pre)}」後面的詞${M.isFact(step) ? '，這格是事實' : ''}。`, `Word-chain robot: ${L(lv.task)} Now choosing the word after “${L(step.pre)}”${M.isFact(step) ? '; this blank is a fact' : ''}.`) : T(`接龍機：${L(lv.task)}`, `Word-chain robot: ${L(lv.task)}`));
  }
  // 手機：玩的時候畫布黏在上面，看結果、選咒語時放開，才捲得到下面的清單
  function syncSticky() {
    const playing = tab === 'chat' ? wm.stage === 'play' : art.stage === 'denoise';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function setTab(next) {
    if (tab === next) return;
    if (wm.stage === 'play') resetLevel();
    if (art.stage === 'denoise') { art.stage = 'prompt'; art.res = null; levels = null; }
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('#evid')?.setAttribute('hidden', '');
    canvas.classList.toggle('swipe', tab === 'art' && art.stage === 'denoise');
    renderPanel(); syncSticky();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('數位魔法棒', 'The digital magic wand')}</p>
          <h1>${T('AI 魔法棒：<em>接龍機</em>和<em>雜訊畫家</em>', 'The AI magic wand: the <em>word-chain robot</em> and the <em>noise painter</em>')}</h1>
          <p class="sub">${T('會聊天的 AI 是超級接龍高手，會畫圖的 AI 是從雜訊變出圖。可是聽起來最像的，不一定是真的！', 'A chatting AI is a super word-chain player, and a painting AI pulls pictures out of noise. But what sounds most likely is not always true!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="chat" aria-selected="${tab === 'chat'}"><span class="n">1</span><span class="t">🤖 ${T('接龍機器人', 'Word-chain robot')}<small>${T('猜下一個詞，別胡說八道', 'Guess the next word, no nonsense')}</small></span></button>
          <button type="button" role="tab" data-tab="art" aria-selected="${tab === 'art'}"><span class="n">2</span><span class="t">🪄 ${T('雜訊變魔術', 'Noise magic')}<small>${T('念咒語、刷掉雜訊', 'Say the spell, swipe away noise')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('未來城市的 AI 工作室', 'AI studio in the future city')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="evid" class="evid" role="status" hidden></div>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <div id="cands" class="cands"></div>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('AI 魔法棒的三個祕密', 'Three secrets of the AI magic wand')}</h2>
          <div class="steps">
            <article><div class="ico">🔮</div><h3>${T('超級接龍高手', 'A super word-chain player')}</h3><p>${T('會聊天的 AI（大型語言模型）讀過超級多的文字，學會「哪個詞最常接在後面」。回答時，它一次猜一小塊、一個接一個，像在玩文字接龍。', 'A chatting AI (a large language model) has read an enormous amount of text and learned which words most often come next. When it answers, it guesses one small piece at a time, one after another, like a word-chain game.')}</p></article>
            <article><div class="ico">📚</div><h3>${T('一本正經地胡說八道', 'Confident nonsense')}</h3><p>${T('它挑的是「聽起來最像」的詞，不是查過的事實，所以有時會很有自信地講錯，這叫「幻覺」。讓 AI 先去資料裡找證據再回答（RAG），就像幫它翻書，可以少犯錯。', 'It picks the word that “sounds most likely”, not a checked fact, so it sometimes says wrong things very confidently. This is called a “hallucination”. Letting the AI look up evidence before it answers (RAG) is like handing it a book, and it makes fewer mistakes.')}</p></article>
            <article><div class="ico">🌫️</div><h3>${T('從雜訊變出圖', 'Pictures out of noise')}</h3><p>${T('會畫圖的 AI（擴散模型）練習的時候，把圖一步一步加雜點，再學怎麼把雜點擦掉。畫新圖時，就從一整片雜訊開始，照著提示詞一步一步「去雜訊」。', 'A painting AI (a diffusion model) practises by adding noise to pictures step by step and learning how to wipe it away. To make a new picture, it starts from pure noise and removes the noise step by step, guided by the prompt.')}</p></article>
          </div>
          <p class="more">${T('<b>咒語（提示詞）</b>寫得越清楚，AI 越容易做出你要的東西。現在還有會自己動手、一步一步幫你完成任務的 <b>AI 代理人</b>——它很能幹，但花錢、做決定之前，一定要有人檢查。', 'The clearer the <b>spell (prompt)</b>, the easier it is for an AI to make what you want. There are now <b>AI agents</b> that take action and complete tasks step by step for you. They are very capable, but a person must always check before money is spent or decisions are made.')} <a href="https://play.kidsci.app/ep/s30/">${T('🎧 SP.30｜AI Agent 元年：你的專屬數位超人來了！', '🎧 SP.30 | The year of the AI agent: your own digital superhero is here!')}</a></p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：AI 為什麼會聊天、為什麼會一本正經地胡說八道、怎麼教它翻書查證、雜訊怎麼變成畫，還有怎麼念對咒語。', 'This experiment game goes with this episode of Science Good Listen: why AI can chat, why it sometimes talks confident nonsense, how to teach it to check its books, how noise turns into pictures and how to say the right spell.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的未來城市島聽故事', 'Listen on Future City Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/s30/">${T('SP.30 AI 代理人', 'SP.30 AI agents')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); liveKey = '';
    canvas.classList.toggle('swipe', tab === 'art' && art.stage === 'denoise');
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => { if (tab === 'chat') { if (wm.stage === 'ready') startLevel(); } else swipeStart(e); };
    canvas.onpointermove = swipeMove;
    canvas.onpointerup = canvas.onpointercancel = swipeEnd;
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel(); syncSticky();
    if (tab === 'chat' && wm.stage === 'play' && wm.checked) showEvidence();
  }
  function showEvidence() {
    const step = stepNow(), ev = $('#evid'); if (!ev) return;
    ev.innerHTML = `<b>📖 ${T('翻書找到的證據', 'Evidence from the book')}</b>${step.ev ? esc(L(step.ev)) : T('這一格不是事實，是平常說話的接法：選通順的就好（不要選怪怪的詞）。', 'This blank is not a fact, just the usual way of talking: any sensible word is fine (just not an odd one).')}`;
    ev.removeAttribute('hidden');
  }
  // 鍵盤：1、2、3 選詞，B 翻書；第二個玩法空白鍵或 → 去雜訊
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('input, textarea, a, summary')) return;
    if (tab === 'chat') {
      if (wm.stage === 'play' && !wm.demo) {
        if (['1', '2', '3'].includes(e.key)) { pick(+e.key - 1); e.preventDefault(); }
        else if (e.key === 'b' || e.key === 'B') { book(); e.preventDefault(); }
      } else if (wm.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startLevel(); e.preventDefault(); }
    } else if (art.stage === 'denoise' && (onBody || t.id === 'step' || t.id === 'c-step') && (e.key === ' ' || e.key === 'ArrowRight')) { denoiseStep(); e.preventDefault(); }
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      base();
      if (tab === 'chat') { stepChat(dt); drawChat(); } else { stepArt(dt); drawArt(); }
    }
    requestAnimationFrame(frame);
  }
  if (Object.keys(best).length) { wm.lv = unlockedLevel(); }
  resetLevel();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__wordmagic = { wm, art, M, gallery, startLevel, pick, book, retry, demo, selectLevel, setTab, chip, magic, denoiseStep, reveal, editPrompt, chooseCommission, nextCommission, play(i) { if (i !== undefined) wm.lv = i; resetLevel(); startLevel(false, true); }, setLang(l) { lang = l; render(); }, get cards() { return cards; }, get best() { return best; } };
})();
