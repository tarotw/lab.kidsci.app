'use strict';
// 深海釣魚高手鮟鱇魚——當一次提燈籠的深海釣魚人，再當一次在黑暗中聞味道找媽媽的小不點爸爸。規則和數字來自 angler-model.js。
(() => {
  const C = window.CONFIG, M = window.AnglerModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'fish';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const hyp = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  // ---------- 文字 ----------
  const PREY_TXT = {
    shrimp: { ico: '🦐', name: ['小蝦', 'Shrimp'] },
    lantern: { ico: '🐟', name: ['燈籠魚', 'Lanternfish'] },
    squid: { ico: '🦑', name: ['小魷魚', 'Little squid'] },
    big: { ico: '🍽️', name: ['超大餐', 'Huge meal'] },
  };
  const DATE_TXT = {
    fuse: {
      ico: '💞', name: ['永遠在一起', 'Together for good'], where: ['平靜的深海', 'A calm deep sea'],
      story: ['你咬住媽媽，你們的皮膚慢慢長在一起，血管也接通了。從此你不用再找食物，媽媽的血會把養分送給你，你只負責「生寶寶」這件事。', "You bit on, and slowly your skin grew into hers and your blood vessels joined up. You never need to find food again: mum's blood brings you everything, and your only job is helping to make babies."],
      fact: ['1922 年，冰島的科學家發現一條母鮟鱇魚肚子上黏著兩條小魚，以為是她的寶寶。1925 年，英國的雷根仔細研究，才發現那是鮟鱇魚爸爸！', 'In 1922 an Icelandic scientist found a female anglerfish with two little fish stuck to her belly and thought they were her babies. In 1925 Charles Tate Regan in Britain looked closely and found they were anglerfish dads!'],
    },
    many: {
      ico: '👥', name: ['好幾個爸爸', 'Several dads'], where: ['有洋流，還有別種鮟鱇魚', 'A current, and another kind of anglerfish'],
      story: ['媽媽身上已經長著兩隻爸爸了！有些種類的鮟鱇魚，一位媽媽身上可以同時長著好幾隻爸爸。', 'Mum already had two dads growing on her! In some kinds of anglerfish, one mum can have several dads attached at once.'],
      fact: ['人換器官的時候，身體裡的「特種部隊」（後天免疫）會攻擊外來的細胞。2020 年科學家比較 31 種鮟鱇魚的基因，發現會長在一起的種類，少了這支特種部隊的關鍵基因，所以媽媽不會趕走爸爸，可能改靠「巡邏隊」（先天免疫）保護自己。', 'When people get a new organ, the body\'s "special forces" (adaptive immunity) attack the foreign cells. In 2020 scientists compared genes from 31 kinds of anglerfish and found that the kinds that fuse have lost key genes for those special forces. So mum does not push dad away, and she may rely on her "patrol" (innate immunity) instead.'],
    },
    visit: {
      ico: '👋', name: ['咬一下就走', 'A short visit'], where: ['很遠、洋流很強', 'Far away, strong current'],
      story: ['你咬住媽媽一陣子，等寶寶的事完成，就放開嘴巴游走了。有些種類的鮟鱇魚爸爸只是暫時咬住，不會長在一起。', 'You held on to mum for a while, and when the baby-making was done you let go and swam off. In some kinds of anglerfish the dads only hold on for a while and never fuse.'],
      fact: ['鮟鱇魚的「婚姻方式」很多樣。最小的爸爸是棘頭光棒鮟鱇：長大後只有大約 6 公釐，比你的小指甲還小，是已知最小、能當爸爸的脊椎動物之一。', 'Anglerfish pair up in many different ways. The tiniest dad is Photocorynus spiniceps: fully grown he is only about 6 millimetres long, smaller than your little fingernail, and one of the smallest known vertebrates able to become a dad.'],
    },
  };

  // ---------- 狀態 ----------
  const Z = { x: -40, y: 150, r: 62 };                  // 嘴巴前面的圓圈
  const BODY = { x: -215, y: 140, L: 300 };             // 鮟鱇魚媽媽（深海釣魚人）
  const BASE = { x: BODY.x + 0.05 * BODY.L, y: BODY.y - 0.25 * BODY.L };   // 釣竿長出來的地方
  const REACH = 300;
  const fish = { level: 1, lure: { x: 70, y: -40 }, aim: { x: 70, y: -40 }, wig: 0, prey: [], spawnIn: 0.6, glare: 0, pred: null, food: 0, gape: 0, gapeT: 0, cool: 0, belly: 0, first: false, dodged: false, bigMeal: false, done: false, started: false, note: '', noteT: 0, flash: 0, bact: false };
  const mate = { stage: 'ruler', guess: null, line: 0, k: 0, x: 0, y: 0, face: 1, energy: 100, target: null, keys: { x: 0, y: 0 }, puffs: [], emit: 0, wrongT: 0, fuseT: 0, note: '', noteT: 0, swimming: false };
  let menu = {}, dates = [], freshDate = null;
  try { menu = JSON.parse(localStorage.getItem('kidsci-angler-menu') || '{}') || {}; } catch { menu = {}; }
  try { dates = JSON.parse(localStorage.getItem('kidsci-angler-dates') || '[]').filter((k) => DATE_TXT[k]); } catch { dates = []; }
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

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
  const VIEW = { fish: { x0: -390, x1: 390, y0: -300, y1: 300 }, mate: { x0: -470, x1: 470, y0: -310, y1: 310 } };
  const view = { ...VIEW.fish };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const bounds = () => ({ l: -cam.ox / cam.s, r: (cw - cam.ox) / cam.s, t: -cam.oy / cam.s, b: (ch - cam.oy) / cam.s });
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewTarget()); fit();
  }
  function viewTarget() {
    if (tab === 'mate' && ['found', 'fuse', 'result'].includes(mate.stage)) { const m = momPos(); return { x0: m.x - 250, x1: m.x + 250, y0: m.y - 190, y1: m.y + 190 }; }
    return VIEW[tab];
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
  function toWorld(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; }

  // 深海背景：越下面越黑，加上慢慢往下飄的「海雪」
  const snow = Array.from({ length: 70 }, () => ({ x: rnd(-600, 600), y: rnd(-400, 400), r: rnd(0.8, 2.2), v: rnd(6, 16), w: rnd(6.28) }));
  function deepSea(top = '#06142b', bottom = '#01040b') {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    const b = bounds();
    for (const p of snow) {
      const y = ((p.y + time * p.v - b.t) % (b.b - b.t + 40) + (b.b - b.t + 40)) % (b.b - b.t + 40) + b.t - 20;
      const x = b.l + ((((p.x + 600) / 1200) * (b.r - b.l)) + Math.sin(time * 0.6 + p.w) * 6);
      ctx.fillStyle = `rgba(200,220,255,${0.12 + p.r * 0.06})`; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 7); ctx.fill();
    }
  }
  function glow(x, y, r, rgb, a) {
    if (r <= 0 || a <= 0) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.35, `rgba(${rgb},${a * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
  }

  /** 一條鮟鱇魚。L＝身長（世界單位），dir＝1 面向右。female 才有釣竿（釣竿另外畫，因為燈會被拖著走）。 */
  function drawAngler(x, y, Lw, { dir = 1, gape = 0, belly = 0, skin = '#4a3550', male = false, fade = 0, merge = 0, rot = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(dir * Lw, Lw);
    const dark = male ? '#6d5a72' : '#33233a', light = male ? '#b9a3bf' : '#6e5476';
    const lw = (px) => px / Lw;
    // 尾巴和背鰭
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.moveTo(-0.28, 0.0); ctx.quadraticCurveTo(-0.42, -0.06, -0.52, -0.17 - Math.sin(time * 3) * 0.02); ctx.quadraticCurveTo(-0.46, 0.02, -0.52, 0.2 + Math.sin(time * 3) * 0.02); ctx.quadraticCurveTo(-0.4, 0.08, -0.28, 0.06); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.2, -0.2); ctx.quadraticCurveTo(-0.27, -0.3, -0.32, -0.22); ctx.lineTo(-0.27, -0.12); ctx.fill();
    // 撐大的肚子
    if (belly > 0.02) { ctx.fillStyle = '#5b4262'; ctx.beginPath(); ctx.ellipse(-0.06, 0.15 + belly * 0.05, 0.28 + belly * 0.05, 0.1 + belly * 0.2, 0, 0, 7); ctx.fill(); if (belly > 0.45) { ctx.globalAlpha = Math.min(1, (belly - 0.45) * 2) * 0.35; ctx.fillStyle = '#c9d6e2'; ctx.beginPath(); ctx.ellipse(-0.08, 0.2 + belly * 0.05, 0.16, 0.05, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-0.22, 0.2 + belly * 0.05); ctx.lineTo(-0.3, 0.15 + belly * 0.05); ctx.lineTo(-0.3, 0.25 + belly * 0.05); ctx.fill(); ctx.globalAlpha = 1; } ctx.strokeStyle = 'rgba(255,220,240,.25)'; ctx.lineWidth = lw(1.5); for (const k of [-0.12, 0, 0.12]) { ctx.beginPath(); ctx.moveTo(k - 0.03, 0.2); ctx.quadraticCurveTo(k, 0.22 + belly * 0.1, k + 0.03, 0.2); ctx.stroke(); } }
    // 身體
    const g = ctx.createRadialGradient(0.05, -0.12, 0.02, 0, 0, 0.38);
    g.addColorStop(0, light); g.addColorStop(1, skin);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-0.02, 0.02, 0.34, 0.27, 0, 0, 7); ctx.fill();
    // 皮膚上的小疙瘩
    ctx.fillStyle = 'rgba(255,255,255,.08)'; for (const [a, b] of [[-0.18, -0.1], [-0.1, 0.12], [0.02, -0.18], [-0.24, 0.06], [0.1, 0.16]]) { ctx.beginPath(); ctx.arc(a, b, 0.018, 0, 7); ctx.fill(); }
    // 胸鰭
    ctx.fillStyle = light; ctx.globalAlpha = 0.75 * (1 - fade); ctx.beginPath(); ctx.ellipse(-0.08 + Math.sin(time * 4) * 0.01, 0.1, 0.09, 0.045, 0.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    // 大嘴：上顎、下顎、往內彎的尖牙
    const H = [0.03, 0.06], Up = [0.37, -0.03 - gape * 0.13], Lo = [0.4, 0.15 + gape * 0.17];
    if (!male) {
      ctx.fillStyle = '#16060d'; ctx.beginPath(); ctx.moveTo(...H); ctx.lineTo(...Up); ctx.lineTo(Lo[0] + 0.02, (Up[1] + Lo[1]) / 2); ctx.lineTo(...Lo); ctx.closePath(); ctx.fill();
      if (gape > 0.15) { ctx.fillStyle = '#5a1424'; ctx.beginPath(); ctx.ellipse(0.12, (Up[1] + Lo[1]) / 2 + 0.03, 0.08, 0.05 * gape, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#f4efe6';
      for (let i = 1; i <= 6; i++) {
        const t = i / 7, len = 0.035 + t * 0.035;
        const ux = mix(H[0], Up[0], t), uy = mix(H[1], Up[1], t), lx = mix(H[0], Lo[0], t), ly = mix(H[1], Lo[1], t);
        ctx.beginPath(); ctx.moveTo(ux - 0.012, uy); ctx.lineTo(ux + 0.012, uy); ctx.lineTo(ux - 0.022, uy + len); ctx.fill();
        ctx.beginPath(); ctx.moveTo(lx - 0.012, ly); ctx.lineTo(lx + 0.012, ly); ctx.lineTo(lx - 0.022, ly - len); ctx.fill();
      }
      ctx.strokeStyle = light; ctx.lineWidth = lw(4); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(...H); ctx.lineTo(...Up); ctx.stroke();
      ctx.fillStyle = skin; ctx.beginPath(); ctx.moveTo(H[0], H[1] + 0.02); ctx.lineTo(Lo[0], Lo[1]); ctx.lineTo(Lo[0] - 0.02, Lo[1] + 0.06); ctx.quadraticCurveTo(0.15, 0.27, -0.02, 0.2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(...H); ctx.lineTo(...Lo); ctx.stroke();
    } else {
      // 爸爸：小小的、像鉗子一樣的牙，加上超大的鼻孔
      ctx.fillStyle = '#2a1520'; ctx.beginPath(); ctx.ellipse(0.31, 0.06, 0.04, 0.03 + gape * 0.03, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0.29, 0.06 + k * 0.03); ctx.lineTo(0.34, 0.06 + k * 0.03); ctx.lineTo(0.315, 0.06 + k * 0.005); ctx.fill(); }
      ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - fade)})`; ctx.beginPath(); ctx.ellipse(0.27, -0.06, 0.055, 0.04, 0.4, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(40,20,40,${1 - fade})`; ctx.beginPath(); ctx.ellipse(0.27, -0.06, 0.03, 0.02, 0.4, 0, 7); ctx.fill();
    }
    // 眼睛：媽媽的小、爸爸的大
    const er = male ? 0.075 : 0.026;
    ctx.globalAlpha = 1 - fade;
    ctx.fillStyle = '#f7f2e8'; ctx.beginPath(); ctx.arc(male ? 0.13 : 0.17, -0.12, er, 0, 7); ctx.fill();
    ctx.fillStyle = '#10121c'; ctx.beginPath(); ctx.arc((male ? 0.13 : 0.17) + er * 0.25, -0.12, er * 0.55, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc((male ? 0.13 : 0.17) + er * 0.45, -0.12 - er * 0.35, er * 0.22, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    if (merge > 0) { ctx.fillStyle = `rgba(74,53,80,${merge * 0.8})`; ctx.beginPath(); ctx.ellipse(-0.02, 0.02, 0.34, 0.27, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 釣竿（吻觸手）和燈籠（擬餌）。level 0 關燈、1 微光、2 很亮。 */
  function drawRod(bx, by, ex, ey, level, scale = 1, dir = 1) {
    ctx.strokeStyle = '#7b5d85'; ctx.lineWidth = 5 * scale; ctx.lineCap = 'round';
    const cx = bx + (ex - bx) * 0.15 + dir * 30 * scale, cy = Math.min(by, ey) - 90 * scale;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
    const flick = level === 2 ? 0.9 + 0.1 * Math.sin(time * 13) : 1;
    const R = [0, 70, 150][level] * scale * flick;
    glow(ex, ey, R * 1.6, '90,240,220', level ? 0.45 : 0);
    glow(ex, ey, R * 0.5, '200,255,245', level ? 0.7 : 0);
    ctx.fillStyle = level === 0 ? '#3b4250' : level === 1 ? '#8af2df' : '#e6fffa';
    ctx.beginPath(); ctx.arc(ex, ey, 12 * scale, 0, 7); ctx.fill();
    ctx.strokeStyle = level ? 'rgba(160,255,235,.9)' : '#4b5363'; ctx.lineWidth = 2 * scale;
    for (let i = 0; i < 4; i++) { const a = Math.PI / 2 + (i - 1.5) * 0.4; ctx.beginPath(); ctx.moveTo(ex + Math.cos(a) * 10 * scale, ey + Math.sin(a) * 10 * scale); ctx.quadraticCurveTo(ex + Math.cos(a) * 18 * scale + Math.sin(time * 4 + i) * 3, ey + Math.sin(a) * 20 * scale, ex + Math.cos(a) * 16 * scale, ey + Math.sin(a) * 28 * scale); ctx.stroke(); }
  }

  // ---------- 深海釣魚人 ----------
  const LEN = { shrimp: 30, lantern: 46, squid: 50, big: 240 };
  function spawn(id, x, y, aim) {
    const b = bounds(), k = M.prey(id);
    if (x === undefined) {
      const side = id === 'big' ? 'right' : ['right', 'right', 'top', 'left'][Math.floor(rnd(4))];
      if (side === 'right') { x = b.r + LEN[id] * 0.6; y = rnd(-240, 60); } else if (side === 'top') { x = rnd(-80, b.r - 40); y = b.t - 30; } else { x = b.l - 30; y = rnd(-260, -80); }
    }
    const to = aim || (id === 'squid' ? { x: Z.x + rnd(-40, 40), y: Z.y + rnd(-30, 30) } : { x: rnd(-150, 200), y: rnd(-200, 120) });
    const a = Math.atan2(to.y - y, to.x - x);
    const p = { id, x, y, vx: Math.cos(a) * k.speed, vy: Math.sin(a) * k.speed, state: 'roam', t: 0, ph: rnd(6.28), fleeT: 0, face: Math.cos(a) >= 0 ? 1 : -1 };
    fish.prey.push(p); return p;
  }
  const inZone = (p) => hyp(p.x, p.y, Z.x, Z.y) < Z.r + (p.id === 'big' ? 70 : 12);
  function setLight(level) {
    level = clamp(level | 0, 0, 2);
    if (fish.done && level === fish.level) return;
    ac(); fish.level = level; fish.started = true;
    pop([300, 620, 900][level], 0.1);
    if (level && !fish.bact) { fish.bact = true; say('bact'); }
    renderPanel();
  }
  function moveLure(x, y) {
    let dx = x - BASE.x, dy = y - BASE.y; const d = Math.hypot(dx, dy) || 1;
    if (d > REACH) { dx *= REACH / d; dy *= REACH / d; }
    if (d < 110) { dx *= 110 / d; dy *= 110 / d; }
    fish.aim.x = clamp(BASE.x + dx, -120, 370); fish.aim.y = clamp(BASE.y + dy, -280, 240);
    fish.started = true;
  }
  function say(note, t = 3.4) { fish.note = note; fish.noteT = t; }
  function gulp() {
    if (fish.done || fish.cool > 0 || tab !== 'fish') return;
    ac(); fish.started = true; fish.gapeT = 0.32; fish.cool = 0.45;
    const got = fish.prey.filter((p) => p.state !== 'eaten' && inZone(p));
    tone('sine', 240, 70, 0.22, 0.22); burst('lowpass', 700, 90, 0.3, 0.3);
    if (!got.length) {
      say('early');
      for (const p of fish.prey) if (p.state !== 'eaten' && hyp(p.x, p.y, Z.x, Z.y) < 260) { p.state = 'flee'; p.fleeT = 1.6; const a = Math.atan2(p.y - Z.y, p.x - Z.x); p.vx = Math.cos(a) * 120; p.vy = Math.sin(a) * 120; }
      return;
    }
    let gained = 0;
    for (const p of got) {
      p.state = 'eaten'; p.t = 0; p.sx = p.x; p.sy = p.y;
      const before = fish.food; fish.food = M.eatFood(fish.food, p.id); gained += M.prey(p.id).food; void before;
      fish.belly = Math.min(1.4, fish.belly + M.prey(p.id).size);
      if (!menu[p.id]) { menu[p.id] = 0; }
      menu[p.id]++;
      if (p.id === 'big') fish.bigMeal = true;
    }
    save('kidsci-angler-menu', menu);
    fish.first = true;
    say(got.some((p) => p.id === 'big') ? 'big' : got.some((p) => p.id === 'squid') ? 'squid' : 'gulp');
    floatText(`+${gained}`, Z.x, Z.y - 70);
    setTimeout(() => pop(820, 0.1), 120);
    if (got.some((p) => p.id === 'big')) { boom(0.25); if (!reduce) shake = 0.25; }
    checkDone();
  }
  function checkDone() {
    if (fish.done) return;
    if (fish.first && fish.dodged && fish.bigMeal && fish.food >= M.FULL) {
      fish.done = true; fish.pred = null; stopRoar(); ding(); setTimeout(ding, 260);
      floatText(T('吃飽了！', 'Full!'), BODY.x + 60, BODY.y - 120);
    }
    renderPanel();
  }
  function stepFish(dt) {
    const f = fish;
    f.noteT = Math.max(0, f.noteT - dt); f.cool = Math.max(0, f.cool - dt); f.flash = Math.max(0, f.flash - dt * 2);
    f.gapeT = Math.max(0, f.gapeT - dt); f.gape += ((f.gapeT > 0 ? 1 : 0) - f.gape) * Math.min(1, dt * (f.gapeT > 0 ? 30 : 7));
    f.belly = Math.max(0, f.belly - dt * 0.03);
    // 燈籠跟著手指走；沒拖的時候輕輕晃
    const idle = drag ? 0 : 1;
    const tx = f.aim.x + idle * Math.sin(time * 1.3) * 6, ty = f.aim.y + idle * Math.cos(time * 1.1) * 5;
    const ox = f.lure.x, oy = f.lure.y;
    f.lure.x += (tx - f.lure.x) * Math.min(1, dt * 9); f.lure.y += (ty - f.lure.y) * Math.min(1, dt * 9);
    const speed = Math.hypot(f.lure.x - ox, f.lure.y - oy) / Math.max(dt, 1e-3);
    f.wig += (clamp(speed / 260, 0, 1) - f.wig) * Math.min(1, dt * 2.5);
    if (f.done) { for (const p of f.prey) stepPrey(p, dt, 0); f.prey = f.prey.filter((p) => !p.gone); return; }
    // 太亮指數和大魚
    if (f.started) f.glare = M.glareStep(f.glare, f.level, dt);
    if (!f.pred && f.glare >= M.GLARE_MAX && f.level > 0) {
      const b = bounds();
      f.pred = { t: 0, x: b.r + 260, y: -210, sx: b.r + 260, sy: -210, state: 'come', face: -1 };
      tone('sawtooth', 110, 70, 0.8, 0.12); setRoar(0.18, 140);
      renderPanel();
    }
    if (f.pred) {
      const P = f.pred; P.t += dt;
      if (P.state === 'come') {
        const k = clamp(P.t / M.PREDATOR_TIME, 0, 1), e = k * k * (3 - 2 * k);
        P.x = mix(P.sx, f.lure.x + 150, e); P.y = mix(P.sy, f.lure.y - 30, e) + Math.sin(time * 2) * 6;
        if (f.level === 0) { P.state = 'lost'; P.t = 0; f.dodged = true; f.glare = 0; say('hid', 4); stopRoar(); ding(); floatText(T('躲過了！', 'Hidden!'), P.x, P.y - 60); checkDone(); }
        else if (k >= 1 && M.predatorOutcome(f.level) === 'bumped') {
          P.state = 'leave'; P.t = 0; f.glare = 0; f.food = Math.max(0, f.food - M.SCARE_LOSS); f.flash = 1; say('bump', 4.5); stopRoar(); boom(0.4); if (!reduce) shake = 0.45;
          for (const p of f.prey) if (p.state !== 'eaten') { p.state = 'flee'; p.fleeT = 2; const a = Math.atan2(p.y - f.lure.y, p.x - f.lure.x); p.vx = Math.cos(a) * 140; p.vy = Math.sin(a) * 140; }
          floatText(`-${M.SCARE_LOSS}`, BODY.x + 40, BODY.y - 110); renderPanel();
        }
      } else {
        P.face = 1; P.x += (P.state === 'lost' ? 70 : 150) * dt; P.y -= 40 * dt;
        if (P.t > 4) { f.pred = null; renderPanel(); }
      }
    }
    // 獵物
    f.spawnIn -= dt;
    const alive = f.prey.filter((p) => p.state !== 'eaten').length;
    const hasBig = f.prey.some((p) => p.id === 'big' && p.state !== 'eaten');
    // 還沒吃過超大餐、燈開很亮的時候：超大餐比較常來，亮著等 3 秒還沒來就一定來（不用乾等）
    const wantBig = !f.bigMeal && f.level === 2 && !hasBig;
    f.bigWait = wantBig ? (f.bigWait || 0) + dt : 0;
    if (wantBig && f.bigWait > 3 && alive < 6) { spawn('big'); f.bigWait = 0; f.spawnIn = rnd(1.3, 2.4); }
    else if (f.spawnIn <= 0 && alive < 6) {
      f.spawnIn = rnd(1.3, 2.4);
      const r = Math.random(), bigAt = wantBig ? 0.7 : 0.84;
      spawn(r < 0.38 ? 'shrimp' : r < 0.68 ? 'lantern' : r < bigAt || hasBig ? 'squid' : 'big');
    }
    for (const p of f.prey) stepPrey(p, dt, f.level);
    f.prey = f.prey.filter((p) => !p.gone);
  }
  function stepPrey(p, dt, level) {
    p.t += dt; p.ph += dt * 3;
    const f = fish, k = M.prey(p.id), b = bounds();
    if (p.state === 'eaten') {
      const u = clamp(p.t / 0.18, 0, 1), mx = BODY.x + 0.2 * BODY.L, my = BODY.y + 0.06 * BODY.L;
      p.x = mix(p.sx, mx, u); p.y = mix(p.sy, my, u); if (u >= 1) p.gone = true; return;
    }
    const d = hyp(p.x, p.y, f.lure.x, f.lure.y);
    if (p.state === 'flee') { p.fleeT -= dt; if (p.fleeT <= 0) p.state = 'roam'; }
    else if (p.state === 'roam' && !f.done && M.attracted(p.id, level) && d < M.attractRadius(level, f.wig)) p.state = 'lure';
    else if (p.state === 'lure' && (!M.attracted(p.id, level) || d > M.attractRadius(level, f.wig) * 1.5 || f.done)) {
      p.state = 'roam'; const a = Math.atan2(p.y - f.lure.y, p.x - f.lure.x); p.vx = Math.cos(a) * k.speed; p.vy = Math.sin(a) * k.speed;
    }
    if (p.state === 'lure') {
      const r = p.id === 'big' ? 95 : 24 + (p.ph % 1) * 4, a = p.ph * 0.5;
      const tx = f.lure.x + Math.cos(a) * r, ty = f.lure.y + Math.sin(a) * r * 0.55 + (p.id === 'big' ? 20 : 0);
      const pull = p.id === 'big' ? 1.3 : 2.2;
      const nx = p.x + (tx - p.x) * Math.min(1, dt * pull), ny = p.y + (ty - p.y) * Math.min(1, dt * pull);
      if (Math.abs(nx - p.x) > 0.3) p.face = nx > p.x ? 1 : -1;
      p.x = nx; p.y = ny;
    } else {
      p.x += p.vx * dt; p.y += (p.vy + Math.sin(p.ph) * 8) * dt;
      if (Math.abs(p.vx) > 1) p.face = p.vx > 0 ? 1 : -1;
      const m = LEN[p.id] + 60;
      if (p.t > 1.5 && (p.x < b.l - m || p.x > b.r + m || p.y < b.t - m || p.y > b.b + m)) p.gone = true;
    }
  }
  function drawPrey(p, lit) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.face, 1);
    if (p.state === 'eaten') { const s = 1 - clamp(p.t / 0.18, 0, 1) * 0.7; ctx.scale(s, s); }
    ctx.globalAlpha = 0.3 + 0.7 * lit;
    const L = LEN[p.id], w = Math.sin(p.ph * 2.5) * 0.12;
    if (p.id === 'shrimp') {
      ctx.fillStyle = '#ff6b4a'; ctx.beginPath(); ctx.ellipse(0, 0, L * 0.4, L * 0.17, 0.15, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-L * 0.35, 0); ctx.lineTo(-L * 0.55, -L * 0.12 + w * 6); ctx.lineTo(-L * 0.55, L * 0.12 + w * 6); ctx.fill();
      ctx.strokeStyle = '#ffa38a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(L * 0.35, -2); ctx.quadraticCurveTo(L * 0.8, -L * 0.4, L * 0.9, -L * 0.1 + w * 8); ctx.moveTo(L * 0.35, 0); ctx.quadraticCurveTo(L * 0.7, -L * 0.15, L * 0.95, L * 0.1); ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-L * 0.1 + i * 5, L * 0.12); ctx.lineTo(-L * 0.12 + i * 5 + w * 6, L * 0.32); ctx.stroke(); }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(L * 0.28, -L * 0.05, 1.8, 0, 7); ctx.fill();
    } else if (p.id === 'lantern' || p.id === 'big') {
      const big = p.id === 'big';
      const g = ctx.createLinearGradient(0, -L * 0.18, 0, L * 0.18);
      g.addColorStop(0, big ? '#5f7a93' : '#5b7fb0'); g.addColorStop(1, big ? '#c9d6e2' : '#cfe2ff');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, L * 0.42, L * (big ? 0.17 : 0.16), 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-L * 0.36, 0); ctx.lineTo(-L * 0.56, -L * 0.15 + w * L * 0.1); ctx.lineTo(-L * 0.52, 0); ctx.lineTo(-L * 0.56, L * 0.15 + w * L * 0.1); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L * 0.28, -L * 0.04, L * 0.06, 0, 7); ctx.fill();
      ctx.fillStyle = '#10141e'; ctx.beginPath(); ctx.arc(L * 0.3, -L * 0.04, L * 0.035, 0, 7); ctx.fill();
      if (big) { ctx.strokeStyle = '#3d5166'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L * 0.4, L * 0.04); ctx.lineTo(L * 0.3, L * 0.06); ctx.stroke(); }
      else { ctx.globalAlpha = 1; for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(140,240,255,.95)'; ctx.beginPath(); ctx.arc(-L * 0.25 + i * L * 0.12, L * 0.1, 1.8, 0, 7); ctx.fill(); } }
    } else {
      ctx.fillStyle = 'rgba(255,160,190,.85)'; ctx.beginPath(); ctx.moveTo(L * 0.5, 0); ctx.quadraticCurveTo(L * 0.3, -L * 0.2, -L * 0.05, -L * 0.12); ctx.lineTo(-L * 0.05, L * 0.12); ctx.quadraticCurveTo(L * 0.3, L * 0.2, L * 0.5, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(255,170,200,.85)'; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) { const yy = (i - 2) * 3; ctx.beginPath(); ctx.moveTo(-L * 0.05, yy); ctx.quadraticCurveTo(-L * 0.3, yy + Math.sin(p.ph * 2 + i) * 5, -L * 0.5, yy * 1.6); ctx.stroke(); }
      ctx.fillStyle = '#20101a'; ctx.beginPath(); ctx.arc(-L * 0.02, -2, 2.4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function drawPredator(P) {
    const L = 430;
    ctx.save(); ctx.translate(P.x, P.y); ctx.scale(P.face * L, L);
    ctx.fillStyle = '#1b2433';
    ctx.beginPath(); ctx.moveTo(0.5, 0); ctx.quadraticCurveTo(0.35, -0.17, -0.1, -0.13); ctx.quadraticCurveTo(-0.38, -0.08, -0.42, 0); ctx.quadraticCurveTo(-0.38, 0.09, -0.1, 0.13); ctx.quadraticCurveTo(0.35, 0.15, 0.5, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.4, 0); ctx.lineTo(-0.56, -0.12); ctx.lineTo(-0.5, 0); ctx.lineTo(-0.56, 0.12); ctx.fill();
    ctx.strokeStyle = 'rgba(140,190,230,.35)'; ctx.lineWidth = 3 / L; ctx.stroke();
    ctx.fillStyle = '#f2ead7'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0.33 + i * 0.03, 0.035); ctx.lineTo(0.345 + i * 0.03, 0.035); ctx.lineTo(0.338 + i * 0.03, 0.06); ctx.fill(); }
    ctx.fillStyle = '#ffd25a'; ctx.beginPath(); ctx.arc(0.33, -0.05, 0.022, 0, 7); ctx.fill();
    ctx.fillStyle = '#1b2433'; ctx.beginPath(); ctx.arc(0.336, -0.05, 0.011, 0, 7); ctx.fill();
    ctx.restore();
    glow(P.x + P.face * 0.33 * L, P.y - 0.05 * L, 26, '255,210,90', 0.35);
  }
  function drawBacteria() {
    // 放大鏡：燈籠裡住著發光細菌
    const cx = -318, cy = -218, R = 46, lv = fish.level;
    ctx.fillStyle = 'rgba(8,20,36,.85)'; ctx.beginPath(); ctx.arc(cx, cy, R + 6, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    ctx.fillStyle = lv ? '#123c44' : '#1a1e28'; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.39996, r = Math.sqrt(i / 26) * (R - 8), wob = Math.sin(time * 2 + i) * 2.5;
      const x = cx + Math.cos(a) * r + wob, y = cy + Math.sin(a) * r + Math.cos(time * 1.7 + i) * 2.5;
      const on = lv === 0 ? 0.15 : lv === 1 ? 0.55 : 0.95;
      ctx.fillStyle = `rgba(150,255,230,${on})`; ctx.beginPath(); ctx.ellipse(x, y, 4.2, 2.4, a, 0, 7); ctx.fill();
      if (lv) glow(x, y, 9 + lv * 3, '120,255,220', 0.18 * lv);
    }
    ctx.restore();
    ctx.strokeStyle = '#c9d6e2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, 7); ctx.stroke();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + (R + 4) * 0.7, cy + (R + 4) * 0.7); ctx.lineTo(cx + R + 22, cy + R + 22); ctx.stroke();
    label(T('燈籠裡：發光細菌', 'Inside the lantern: glowing bacteria'), cx - 40, cy + R + 22, { size: 12, align: 'left', color: '#bff7ea' });
  }
  function drawFish() {
    const f = fish;
    deepSea();
    const R = M.attractRadius(f.level, f.wig);
    // 燈的範圍：獵物在這個圈圈裡才看得到燈
    if (f.level && !f.done) { ctx.strokeStyle = `rgba(120,255,220,${0.1 + 0.06 * Math.sin(time * 3)})`; ctx.setLineDash([6, 10]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.lure.x, f.lure.y, R, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    if (f.pred) drawPredator(f.pred);
    // 嘴巴前面的圈圈
    if (!f.done) {
      const hot = f.prey.some((p) => p.state !== 'eaten' && inZone(p));
      ctx.strokeStyle = hot ? `rgba(255,214,102,${0.7 + 0.3 * Math.sin(time * 10)})` : 'rgba(255,255,255,.28)'; ctx.lineWidth = hot ? 3.5 : 2; ctx.setLineDash(hot ? [] : [8, 8]);
      ctx.beginPath(); ctx.arc(Z.x, Z.y, Z.r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    const lit = (p) => (f.level ? clamp(1.15 - hyp(p.x, p.y, f.lure.x, f.lure.y) / ([0, 230, 380][f.level]), 0, 1) : 0);
    for (const p of f.prey) if (p.state !== 'eaten') drawPrey(p, lit(p));
    drawAngler(BODY.x, BODY.y, BODY.L, { gape: f.gape, belly: f.belly, skin: f.flash > 0 ? '#7a3a4a' : '#4a3550' });
    for (const p of f.prey) if (p.state === 'eaten') drawPrey(p, 1);
    drawRod(BASE.x, BASE.y, f.lure.x, f.lure.y, f.level);
    drawBacteria();
    // 標示
    const hint = !f.started;
    const atm = Math.round(M.pressureAtm(M.DEPTH) / 10) * 10, a1 = T(`深度 ${M.DEPTH.toLocaleString()} 公尺 · 水溫約 ${M.TEMP[0]}–${M.TEMP[1]}°C`, `${M.DEPTH.toLocaleString()} m deep · about ${M.TEMP[0]}–${M.TEMP[1]} °C`), a2 = T(`水壓約海面 ${atm} 倍 · 陽光照不到`, `Pressure about ${atm}× the surface · no sunlight`);
    if (cw < 360) { const rx = (238 - cam.ox) / cam.s; label(a1, rx, -286, { size: 11, color: '#bcd3ea', align: 'right' }); label(a2, rx, -286 + 16 / cam.s, { size: 11, color: '#bcd3ea', align: 'right' }); } // 很窄（iPhone SE）：靠右對齊在喇叭按鈕左邊
    else if (cw < 760) { label(a1, 40, -286, { size: 12, color: '#bcd3ea' }); label(a2, 40, -286 + 17 / cam.s, { size: 12, color: '#bcd3ea' }); }
    else label(`${a1} · ${a2}`, 30, -284, { size: 12.5, color: '#bcd3ea' });
    if (!f.done) label(T('嘴巴前面', 'In front of the mouth'), Z.x, Z.y + Z.r + 14, { size: 12, color: '#fff3d6' });
    if (hint || f.noteT > 3 && f.note === 'bact') label(T('釣竿（背鰭變的）', 'Fishing rod (a changed fin spine)'), BASE.x + 30, BASE.y - 40, { size: 12, color: '#e9d7f0', align: 'left' });
    if (f.pred && f.pred.state === 'come') label(T('⚠️ 大魚被燈光吸引過來了！', '⚠️ A big fish is coming to the light!'), 40, -286 + 40 / cam.s, { size: 16, color: '#ffd25a' });
    if (hint) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '42px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', f.lure.x + 22 + t * 40, f.lure.y + 48 - t * 10); ctx.globalAlpha = 1; }
  }

  // ---------- 媽媽是巨人、爸爸是小不點 ----------
  const CM = 4.6;   // 量尺：1 公分＝4.6 個世界單位
  const MOM_L = 230;
  const curDate = () => M.DATES[mate.k];
  const momPos = () => { const d = curDate(); return { x: d.mom[0], y: d.mom[1] }; };
  const attachAt = () => { const m = momPos(); return { x: m.x + 0.02 * MOM_L, y: m.y + 0.3 * MOM_L }; };
  function guess(n) {
    if (mate.stage !== 'ruler' || mate.guess !== null) return;
    ac(); mate.guess = n; mate.line = 0;
    n === M.dadsPerMom() ? ding() : tone('sine', 420, 300, 0.25, 0.12);
    renderPanel();
  }
  function startDate(k) {
    ac(); if (k === undefined) k = Math.max(0, M.DATES.findIndex((d) => !dates.includes(d.id)));
    const d = M.DATES[k];
    Object.assign(mate, { stage: 'swim', k, x: d.start[0], y: d.start[1], face: 1, energy: d.energy, target: null, puffs: [], emit: 0, wrongT: 0, fuseT: 0, note: '', noteT: 0 });
    freshDate = null;
    for (let i = 0; i < 160; i++) stepPuffs(0.05);   // 先讓味道飄一陣子
    tone('sine', 300, 520, 0.3, 0.1);
    setTab('mate'); renderPanel();
  }
  function stepPuffs(dt) {
    const d = curDate(), [ux, uy] = (() => { const n = Math.hypot(...d.flow); return [d.flow[0] / n, d.flow[1] / n]; })();
    mate.emit -= dt;
    while (mate.emit <= 0) {
      mate.emit += 0.06;
      for (const [src, mom] of [[d.mom, true], ...(d.decoy ? [[d.decoy, false]] : [])]) {
        const a = rnd(-0.35, 0.35), sp = rnd(50, 70);
        mate.puffs.push({ x: src[0] + rnd(-8, 8), y: src[1] + rnd(-8, 8), vx: (ux * Math.cos(a) - uy * Math.sin(a)) * sp, vy: (ux * Math.sin(a) + uy * Math.cos(a)) * sp, age: 0, mom });
      }
    }
    for (const p of mate.puffs) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 0.05; p.vy *= 1 - dt * 0.05; }
    mate.puffs = mate.puffs.filter((p) => p.age < 8);
  }
  const smell = () => M.scent(mate.x, mate.y, curDate().mom, curDate().flow);
  const smellDecoy = () => (curDate().decoy ? M.scent(mate.x, mate.y, curDate().decoy, curDate().flow) : 0);
  function sayM(note, t = 3.4) { mate.note = note; mate.noteT = t; }
  function stepMate(dt) {
    mate.noteT = Math.max(0, mate.noteT - dt);
    if (mate.stage === 'ruler') { if (mate.guess !== null && mate.line < M.dadsPerMom()) { const before = Math.floor(mate.line); mate.line = Math.min(M.dadsPerMom(), mate.line + dt * (reduce ? 20 : 3.4)); if (Math.floor(mate.line) > before) pop(500 + Math.floor(mate.line) * 60, 0.08); if (mate.line >= M.dadsPerMom()) renderPanel(); } return; }
    stepPuffs(dt);
    const d = curDate();
    if (mate.stage === 'swim') {
      let dx = 0, dy = 0;
      if (mate.target) { dx = mate.target[0] - mate.x; dy = mate.target[1] - mate.y; const n = Math.hypot(dx, dy); if (n < 8) { dx = 0; dy = 0; } else { dx /= n; dy /= n; } }
      if (mate.keys.x || mate.keys.y) { const n = Math.hypot(mate.keys.x, mate.keys.y); dx = mate.keys.x / n; dy = mate.keys.y / n; }
      mate.swimming = !!(dx || dy);
      const n = Math.hypot(...d.flow);
      mate.x = clamp(mate.x + (dx * M.SWIM_SPEED + (d.flow[0] / n) * d.drift) * dt, -450, 450);
      mate.y = clamp(mate.y + (dy * M.SWIM_SPEED + (d.flow[1] / n) * d.drift) * dt, -290, 290);
      if (dx) mate.face = dx > 0 ? 1 : -1;
      mate.energy = M.energyStep(mate.energy, mate.swimming, dt);
      mate.wrongT = Math.max(0, mate.wrongT - dt);
      if (mate.swimming && Math.random() < dt * 3) pop(rnd(900, 1300), 0.025);
      if (d.decoy && mate.wrongT <= 0 && hyp(mate.x, mate.y, d.decoy[0], d.decoy[1]) < 56) {
        mate.wrongT = 2.5; mate.energy = Math.max(0, mate.energy - M.DECOY_COST); sayM('wrong', 4.5);
        const a = Math.atan2(mate.y - d.decoy[1], mate.x - d.decoy[0]); mate.x += Math.cos(a) * 70; mate.y += Math.sin(a) * 70; mate.target = null;
        tone('square', 300, 160, 0.25, 0.1); floatText(`-${M.DECOY_COST}`, mate.x, mate.y - 40);
      }
      const a = attachAt();
      if (hyp(mate.x, mate.y, a.x, a.y) < M.REACH || M.reached(mate.x, mate.y, d.mom)) { mate.stage = 'found'; mate.target = null; mate.keys = { x: 0, y: 0 }; ding(); renderPanel(); }
      else if (mate.energy <= 0) { mate.stage = 'tired'; mate.target = null; tone('sine', 330, 160, 0.6, 0.14); renderPanel(); }
      updateMate();
    } else if (mate.stage === 'found') {
      const a = attachAt(); mate.x += (a.x - 20 - mate.x) * Math.min(1, dt * 2); mate.y += (a.y + 6 - mate.y) * Math.min(1, dt * 2);
    } else if (mate.stage === 'fuse') {
      const steps = fuseSteps(), before = Math.floor(mate.fuseT / 1.9);
      mate.fuseT += dt;
      const a = attachAt();
      const visitLeave = d.id === 'visit' && mate.fuseT > 1.9 * 2;
      if (visitLeave) { mate.x -= 90 * dt; mate.y += 30 * dt; mate.face = -1; }
      else { mate.x += (a.x - 14 - mate.x) * Math.min(1, dt * 4); mate.y += (a.y + 12 - mate.y) * Math.min(1, dt * 4); mate.face = 1; }
      const now = Math.floor(mate.fuseT / 1.9);
      if (now > before && now < steps.length) { pop(600 + now * 120, 0.1); renderPanel(); }
      if (mate.fuseT > 1.9 * steps.length) finishDate();
    } else if (mate.stage === 'result' && curDate().id === 'visit') { mate.x -= 70 * dt; mate.y += 12 * dt; mate.face = -1; }
  }
  const fuseSteps = () => (curDate().id === 'visit' ? ['bite', 'hold', 'leave'] : M.FUSE_STEPS);
  function bite() {
    if (mate.stage !== 'found') return;
    ac(); mate.stage = 'fuse'; mate.fuseT = 0; pop(380, 0.16); tone('sine', 300, 700, 0.4, 0.1); renderPanel();
  }
  function finishDate() {
    const id = curDate().id;
    mate.stage = 'result';
    if (!dates.includes(id)) { dates.push(id); freshDate = id; save('kidsci-angler-dates', dates); }
    ding(); setTimeout(ding, 240); floatText(T('約會成功！', 'Found her!'), momPos().x, momPos().y + 70);
    renderPanel();
  }
  function retryDate() { startDate(mate.k); }
  function drawRuler() {
    deepSea('#0b2140', '#04101f');
    const ML = M.RULER.femaleCm * CM, x0 = -ML / 2 - 40, rulerY = 80;
    // 媽媽：霍氏角鮟鱇，120 公分（從尾巴尖到下巴）
    const BL = ML / 0.93, mx = x0 + 0.52 * BL, my = -110;
    drawAngler(mx, my, BL, { dir: 1 });
    drawRod(mx + 0.05 * BL, my - 0.25 * BL, mx + 0.52 * BL, my - 0.2 * BL, 1, 1.2);
    label(T('媽媽：最長大約 120 公分', 'Mum: up to about 120 cm'), mx - 0.05 * BL, my - 0.31 * BL, { size: 15, color: '#ffd6e8' });
    // 量尺
    ctx.fillStyle = '#f2d98a'; ctx.fillRect(x0, rulerY, ML, 30);
    ctx.fillStyle = '#5a4520';
    for (let c = 0; c <= M.RULER.femaleCm; c += 5) { const x = x0 + c * CM; ctx.fillRect(x - 0.7, rulerY, 1.4, c % 10 ? 9 : 16); }
    for (let c = 0; c <= M.RULER.femaleCm; c += 20) label(`${c}`, x0 + c * CM, rulerY + 22, { size: 11, color: '#3a2a10', outline: 'rgba(242,217,138,.9)' });
    label(T('公分', 'cm'), x0 + ML + 16, rulerY + 15, { size: 11, color: '#f2d98a', align: 'left' });
    ctx.strokeStyle = 'rgba(242,217,138,.5)'; ctx.setLineDash([4, 6]); ctx.lineWidth = 1.5;
    for (const x of [x0, x0 + ML]) { ctx.beginPath(); ctx.moveTo(x, my - 40); ctx.lineTo(x, rulerY); ctx.stroke(); }
    ctx.setLineDash([]);
    // 一隻一隻爸爸接起來
    const DL = M.RULER.maleCm * CM, n = Math.floor(mate.line);
    if (mate.guess === null) {
      drawAngler(x0 + DL * 0.55, 160, DL * 1.05, { dir: 1, male: true });
      label(T('爸爸：大約 15 公分（十幾公分）', 'Dad: about 15 cm (a dozen or so)'), x0 + DL * 1.25, 160, { size: 14, color: '#d9f0ff', align: 'left' });
      const py = 222, PL = M.RULER.penCm * CM;
      ctx.fillStyle = '#3d7bd8'; ctx.fillRect(x0, py - 6, PL - 14, 12); ctx.fillStyle = '#f6e2b5'; ctx.beginPath(); ctx.moveTo(x0 + PL - 14, py - 6); ctx.lineTo(x0 + PL, py); ctx.lineTo(x0 + PL - 14, py + 6); ctx.fill(); ctx.fillStyle = '#e9edf3'; ctx.fillRect(x0 + 5, py - 9, 26, 3);
      label(T('一支原子筆：大約 14 公分', 'A ballpoint pen: about 14 cm'), x0 + DL * 1.25, py, { size: 13, color: '#d9f0ff', align: 'left' });
    }
    for (let i = 0; i < n; i++) {
      const x = x0 + DL / 2 + i * DL;
      drawAngler(x + DL * 0.05, 140, DL * 1.05, { dir: 1, male: true });
      label(`${i + 1}`, x, 172, { size: 13, color: '#fff3d6' });
    }
    if (mate.guess !== null && mate.line >= M.dadsPerMom()) {
      // 更小的爸爸：放大鏡
      const cx = x0 + ML - 70, cy = 250, R = 40;
      ctx.fillStyle = '#0b1a2e'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      drawAngler(cx + 4, cy, 56, { dir: 1, male: true });
      ctx.strokeStyle = '#c9d6e2'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - R * 0.72, cy + R * 0.72); ctx.lineTo(cx - R - 18, cy + R + 14); ctx.stroke();
      ctx.fillStyle = '#ff9fc8'; ctx.beginPath(); ctx.arc(cx - R - 34, cy + 10, Math.max(1.4, (M.RULER.tinyMm / 10) * CM / 2), 0, 7); ctx.fill();
      label(T('還有更小的：大約 6 公釐的爸爸 →', 'Even smaller: a dad about 6 mm long →'), cx - R - 10, cy - 10, { size: 13, color: '#ffd6e8', align: 'right' });
    }
  }
  function drawMateWorld() {
    const d = curDate(), m = momPos();
    deepSea('#040d1e', '#010308');
    // 媽媽（和身上已經有的爸爸）
    if (d.id === 'many') for (const [ox, oy] of [[-0.18, 0.24], [0.18, 0.25]]) drawAngler(m.x + ox * MOM_L * -1, m.y + oy * MOM_L + 6, 34, { dir: 1, male: true, fade: 0.8, merge: 0.6 });
    drawAngler(m.x, m.y, MOM_L, { dir: -1 });
    drawRod(m.x - 0.05 * MOM_L, m.y - 0.25 * MOM_L, m.x - 0.42 * MOM_L, m.y - 0.45 * MOM_L, 1, 0.8, -1);
    if (d.decoy) {
      // 另一種鮟鱇魚：釣竿超長、尾端兩個燈
      const [x, y] = d.decoy;
      ctx.save(); ctx.translate(x, y); ctx.scale(0.8, 0.8); ctx.translate(-x, -y);
      ctx.fillStyle = '#2f3b33'; ctx.beginPath(); ctx.ellipse(x, y, 70, 34, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.lineTo(x - 100, y - 24); ctx.lineTo(x - 100, y + 24); ctx.fill();
      ctx.strokeStyle = '#4f6a58'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 30, y - 28); ctx.quadraticCurveTo(x + 60, y - 170, x + 150, y - 80); ctx.stroke();
      ctx.restore();
      glow(x + 0.8 * 150, y - 0.8 * 80, 34, '150,255,120', 0.4);
    }
    // 小不點爸爸
    const st = mate.stage, fs = Math.floor(mate.fuseT / 1.9), steps = fuseSteps();
    const merge = st === 'fuse' && d.id !== 'visit' ? clamp((mate.fuseT - 1.9) / 1.9, 0, 1) : st === 'result' && d.id !== 'visit' ? 1 : 0;
    const fade = st === 'fuse' && d.id !== 'visit' ? clamp((mate.fuseT - 1.9 * 3) / 1.6, 0, 1) : st === 'result' && d.id !== 'visit' ? 1 : 0;
    const stuck = (st === 'fuse' && !(d.id === 'visit' && mate.fuseT > 1.9 * 2)) || (st === 'result' && d.id !== 'visit');
    drawAngler(mate.x, mate.y, 52, { dir: mate.face, male: true, gape: st === 'found' ? 0.5 + 0.5 * Math.sin(time * 8) : 0, merge: merge * 0.7, fade, rot: stuck ? -0.6 : 0 });
    if (st === 'fuse' || st === 'result') {
      const step = steps[Math.min(fs, steps.length - 1)];
      if (d.id !== 'visit' && (fs >= 2 || st === 'result')) {
        // 血管相通
        const a = attachAt(), pulse = 0.55 + 0.45 * Math.sin(time * 6);
        ctx.strokeStyle = `rgba(255,70,90,${pulse})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(m.x, m.y + 0.05 * MOM_L); ctx.quadraticCurveTo(m.x + 10 * k, a.y - 20, mate.x + 2, mate.y + k * 3); ctx.stroke(); }
      }
      if (st === 'fuse') {
        const cap = { bite: T('① 咬住！', '① Bite on!'), skin: T('② 皮膚慢慢長在一起', '② Skin slowly grows together'), blood: T('③ 血管接通，媽媽的血送來養分', "③ Blood vessels join; mum's blood brings food"), only: T('④ 眼睛和鰭不用了，只留下生寶寶的功能', '④ Eyes and fins fade; only the baby-making part stays'), hold: T('② 抱緊一陣子', '② Hold on for a while'), leave: T('③ 放開，游走了', '③ Let go and swim away') }[step];
        label(cap, m.x, m.y - 0.72 * MOM_L, { size: 16, color: '#ffe0ec' });
      }
    }
    // 黑暗：只有爸爸身邊看得到
    if (st === 'swim' || st === 'tired') {
      screen();
      const px = sx(mate.x), py = sy(mate.y), r0 = 60 * cam.s, r1 = 190 * cam.s;
      const g = ctx.createRadialGradient(px, py, r0, px, py, r1);
      g.addColorStop(0, 'rgba(1,3,8,0)'); g.addColorStop(1, 'rgba(1,3,8,.97)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      world();
      // 大眼睛：靠近一點才看得到媽媽的燈
      const dm = hyp(mate.x, mate.y, m.x, m.y), see = clamp(1 - (dm - 120) / (M.EYE_RANGE - 120), 0, 1);
      const ex = m.x - 0.42 * MOM_L, ey = m.y - 0.45 * MOM_L;
      if (see > 0) { glow(ex, ey, 60, '90,240,220', 0.6 * see); ctx.fillStyle = `rgba(200,255,245,${see})`; ctx.beginPath(); ctx.arc(ex, ey, 9, 0, 7); ctx.fill(); }
      // 洋流
      const [fx, fy] = d.flow, fn = Math.hypot(fx, fy), ux = fx / fn, uy = fy / fn, b = bounds();
      ctx.strokeStyle = 'rgba(140,190,255,.16)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let gx = -480; gx <= 480; gx += 160) for (let gy = -300; gy <= 300; gy += 150) {
        const s = ((time * 30) % 160);
        const x = gx + ux * s + (gy / 150 % 2 ? 80 : 0), y = gy + uy * s;
        if (x < b.l || x > b.r) continue;
        ctx.beginPath(); ctx.moveTo(x - ux * 14 - uy * 7, y - uy * 14 + ux * 7); ctx.lineTo(x, y); ctx.lineTo(x - ux * 14 + uy * 7, y - uy * 14 - ux * 7); ctx.stroke();
      }
    }
    // 味道（費洛蒙）：越靠近爸爸的鼻子越清楚
    if (st === 'swim' || st === 'tired') for (const p of mate.puffs) {
      const near = clamp(1 - hyp(p.x, p.y, mate.x, mate.y) / 230, 0, 1), fadeAge = clamp(1 - p.age / 8, 0, 1);
      const a = (0.035 + 0.45 * near) * fadeAge * (st === 'swim' || st === 'tired' ? 1 : 0.4);
      ctx.fillStyle = p.mom ? `rgba(255,130,190,${a})` : `rgba(150,255,120,${a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4 + p.age * 3, 0, 7); ctx.fill();
    }
    if (st === 'swim') {
      const s = smell();
      if (s > 0.12) { ctx.strokeStyle = `rgba(255,150,200,${0.3 + s * 0.6})`; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const r = 10 + ((time * 30 + i * 9) % 26); ctx.beginPath(); ctx.arc(mate.x + mate.face * 14, mate.y - 4, r, -0.8, 0.8); ctx.stroke(); } }
      label(T('爸爸', 'Dad'), mate.x, mate.y - 30, { size: 12.5, color: '#fff3d6' });
      if (mate.target) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([4, 6]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mate.x, mate.y); ctx.lineTo(...mate.target); ctx.stroke(); ctx.setLineDash([]); }
    }
    if (st === 'found') label(T('找到媽媽了！', 'Found mum!'), m.x, m.y - 0.72 * MOM_L, { size: 17, color: '#ffe0ec' });
    if (st === 'result') label(L(DATE_TXT[d.id].name), m.x, m.y - 0.72 * MOM_L, { size: 17, color: '#ffe0ec' });
  }
  function drawMate() { if (mate.stage === 'ruler') drawRuler(); else drawMateWorld(); }

  // ---------- 版面 ----------
  const LIGHT_TXT = [['🌑', '關燈', 'Off'], ['🔅', '微光', 'Dim'], ['🔆', '很亮', 'Bright']];
  function fishTalk() {
    const f = fish;
    if (f.done) return T('吃飽了！你學會深海釣魚人的祕訣：燈不能太暗、也不能太亮，<b>不追不跑、耐心等獵物到嘴邊</b>。接下來看看鮟鱇魚爸爸有多小……', 'Full! You have learned the deep-sea angler\'s secret: a light not too dim and not too bright, and <b>no chasing, just waiting for prey to reach your mouth</b>. Next, see how tiny an anglerfish dad is…');
    if (f.pred && f.pred.state === 'come') return T('<b>燈太亮，引來一條比你還大的魚！快關燈！</b>', '<b>Your light is so bright it has attracted a fish bigger than you! Switch it off!</b>');
    if (f.noteT > 0) {
      const n = {
        bact: T('燈籠裡住著<b>好多發光細菌</b>！鮟鱇魚給細菌一個家和養分，細菌幫忙發出藍綠色的光，這叫<b>共生</b>。', 'The lantern is full of <b>glowing bacteria</b>! The anglerfish gives them a home and food, and they give off blue-green light. This teamwork is called <b>symbiosis</b>.'),
        early: T('太早張嘴了，小魚被嚇跑！鮟鱇魚不追也不跑，要<b>等獵物到了嘴巴前面的圈圈</b>再一口吞。', 'Too early, and the fish got scared away! An anglerfish never chases: <b>wait until the prey is inside the circle in front of your mouth</b>, then gulp.'),
        gulp: T('咕嚕！嘴巴張開，連海水一起吸進去。<b>往內彎的尖牙</b>像只能進、不能出的門，獵物逃不掉。', 'Gulp! You opened wide and sucked it in with the water. <b>Teeth that bend inwards</b> are like a one-way door: in is easy, out is impossible.'),
        big: T('哇，吞下一條跟你差不多大的魚！你的胃像<b>橡皮一樣撐大</b>了。深海食物很少，遇到大餐一定要吞得下。', 'Wow, you swallowed a fish nearly as big as you! Your stomach <b>stretched like rubber</b>. Food is rare in the deep sea, so you must be able to fit in a big meal.'),
        squid: T('小魷魚不看燈，只是剛好游過嘴邊——有東西經過就吞，這也是鮟鱇魚的本事。', 'Little squid ignore the light and only drift past, but anything that passes your mouth is dinner. That is an anglerfish skill too.'),
        hid: T('躲過了！關燈之後，你<b>黑黑的皮膚</b>和黑暗融在一起，大魚找不到你。', 'You hid! With the light off, your <b>dark skin</b> melts into the dark and the big fish cannot find you.'),
        bump: T(`哎呀，燈太亮引來大魚，撞得你嚇一跳，吐出 ${M.SCARE_LOSS} 口。下次看到牠來，<b>趕快關燈</b>！`, `Oops, the bright light brought a big fish that bumped you, and you lost ${M.SCARE_LOSS} bites. Next time it comes, <b>switch off fast</b>!`),
      }[f.note];
      if (n) return n;
    }
    if (!f.started) return T('你是住在 1,000 公尺深海的鮟鱇魚。這裡一片漆黑，你頭上有根釣竿，尖端的燈籠會發光。<b>用手指拖著燈籠晃一晃</b>，把小魚引到大嘴巴前面！', 'You are an anglerfish 1,000 metres down. It is pitch dark, and a fishing rod on your head ends in a glowing lantern. <b>Drag the lantern and wiggle it</b> to lure fish to your big mouth!');
    if (f.level === 0) return T('燈關了，你整個藏進黑暗裡。可是沒有燈，<b>小魚也找不到你</b>。', 'Light off: you are hidden in the dark. But without a light, <b>the fish cannot find you either</b>.');
    if (f.glare > M.GLARE_MAX * 0.6) return T('燈一直很亮，遠方的大魚可能會注意到……看「太亮指數」，太高就<b>先關燈一下</b>。', 'The light has been bright for a while, and big fish far away may notice… Watch the glare score and <b>switch off for a moment</b> if it gets high.');
    if (f.prey.some((p) => p.state !== 'eaten' && inZone(p))) return T('現在！獵物就在嘴巴前面，<b>張嘴吞！</b>', 'Now! The prey is right in front of your mouth: <b>gulp!</b>');
    if (!f.bigMeal && f.level === 1 && f.food >= 4) return T('微光很安全，可是<b>超大餐</b>只會被<b>很亮</b>的燈吸引。要不要冒險試試？', 'Dim is safe, but the <b>huge meal</b> only comes to a <b>bright</b> light. Want to take the risk?');
    if (!f.bigMeal && f.level === 2) return T('燈開很亮了！<b>超大餐</b>正被吸引過來，耐心等一下——也要盯著「太亮指數」，大魚可能也會來。', 'The light is bright! A <b>huge meal</b> is on its way, so wait a moment, but keep an eye on the brightness meter: a big fish may come too.');
    if (f.food >= M.FULL && !f.dodged) return T('肚子飽了！最後一關：把燈開很亮引來大魚，再<b>及時關燈躲起來</b>。', 'Full tummy! Last test: make the light bright to bring a big fish, then <b>switch off in time to hide</b>.');
    if (f.prey.some((p) => p.state === 'lure')) return T('小魚被燈光吸引過來了！慢慢把燈籠拉到<b>嘴巴前面的圈圈</b>裡，再張嘴吞。', 'Fish are coming to the light! Slowly pull the lantern into <b>the circle in front of your mouth</b>, then gulp.');
    return T('燈籠晃一晃、亮一點，好奇的小魚就會游過來。', 'Wiggle the lantern or brighten it, and curious fish will swim over.');
  }
  function mateTalk() {
    const st = mate.stage, d = curDate();
    if (st === 'ruler') {
      if (mate.guess === null) return T('鮟鱇魚媽媽和爸爸差好多！這是<b>霍氏角鮟鱇</b>：媽媽最長大約 120 公分，爸爸只有十幾公分，跟一支原子筆差不多。<b>猜猜看</b>：媽媽的身長，大約是幾隻爸爸接起來？', 'Anglerfish mums and dads are very different! This is <b>Krøyer\'s deep-sea anglerfish</b>: mum grows up to about 120 cm, dad only a dozen or so, about as long as a pen. <b>Guess</b>: how many dads end to end make one mum?');
      if (mate.line < M.dadsPerMom()) return T('我們一隻一隻接起來看看……', 'Let\'s line them up one by one…');
      return (mate.guess === M.dadsPerMom() ? T('<b>答對了！</b>', '<b>Right!</b>') : T('答案是……', 'The answer is…')) + T(`大約 <b>${M.dadsPerMom()} 隻</b>爸爸接起來，才跟媽媽一樣長。現在換你當小不點爸爸，到黑暗的深海裡找媽媽！`, ` about <b>${M.dadsPerMom()} dads</b> end to end to match one mum. Now you are the tiny dad: go and find mum in the dark deep sea!`);
    }
    if (st === 'tired') return T('力氣用完了……爸爸身體小小的，存不了多少力氣。休息一下再出發，這次<b>順著粉紅色的味道，往洋流的上游游</b>。', 'Out of energy… A tiny dad cannot store much. Rest and try again, and this time <b>follow the pink scent upstream, against the current</b>.');
    if (st === 'found') return T('找到媽媽了！在一片漆黑的大海裡找到<b>同一種</b>的媽媽，就像中了樂透。<b>快咬住她！</b>', 'You found mum! Finding a mum of <b>your own kind</b> in the huge dark sea is like winning the lottery. <b>Bite on, quick!</b>');
    if (st === 'fuse') {
      const step = fuseSteps()[Math.min(Math.floor(mate.fuseT / 1.9), fuseSteps().length - 1)];
      return {
        bite: T('用像鉗子一樣的小牙<b>咬住媽媽</b>。', 'Dad <b>bites on</b> with little pincer-like teeth.'),
        skin: T('爸爸的嘴巴和媽媽的皮膚<b>慢慢長在一起</b>……', 'Dad\'s mouth and mum\'s skin <b>slowly grow together</b>…'),
        blood: T('血管接通了！媽媽的血把養分送給爸爸，爸爸<b>不用再自己找東西吃</b>。', 'Their blood vessels join! Mum\'s blood brings dad food, so he <b>never needs to hunt again</b>.'),
        only: T('爸爸的眼睛和鰭用不到了，<b>只留下生寶寶的功能</b>。', 'Dad\'s eyes and fins are no longer needed; <b>only the baby-making part keeps working</b>.'),
        hold: T('爸爸緊緊抱住一陣子……', 'Dad holds on tight for a while…'),
        leave: T('時間到了，爸爸<b>放開嘴巴游走</b>，不會長在一起。', 'Time is up: dad <b>lets go and swims off</b>, without fusing.'),
      }[step];
    }
    if (st === 'result') return dates.length >= M.DATES.length ? T('三種婚姻方式你都看過了！有的爸爸永遠長在媽媽身上，有的一位媽媽有好幾隻爸爸，有的咬一下就走。深海的祕密還有好多！', 'You have seen all three ways! Some dads stay on mum for good, some mums carry several dads, and some dads only visit. The deep sea still has lots of secrets!') : T('約會成功！還有別種鮟鱇魚的婚姻方式，再去看看吧。', 'Date done! Other kinds of anglerfish pair up differently. Go and see!');
    if (mate.noteT > 0 && mate.note === 'wrong') return T('<b>味道不對！</b>這是另一種鮟鱇魚（綠色的味道）。每一種鮟鱇魚媽媽的味道都不一樣，爸爸要找<b>自己這一種</b>。', '<b>Wrong smell!</b> That is a different kind of anglerfish (green scent). Each kind of mum smells different, and dad must find <b>his own kind</b>.');
    const s = smell();
    if (mate.energy < 25) return T('<b>力氣快用完了！</b>聞準方向再游，不要亂游。', '<b>Nearly out of energy!</b> Sniff out the right way before you swim.');
    if (s < 0.06) return T('這裡什麼都聞不到……深海一片漆黑，眼睛幫不上忙。往不同方向游游看，找<b>粉紅色的味道</b>。', 'Nothing to smell here… It is pitch dark, so eyes are no help. Try swimming different ways and look for <b>the pink scent</b>.');
    if (s < 0.35) return T('聞到一點點媽媽的味道了！味道是順著<b>洋流</b>飄過來的，往洋流的<b>上游</b>（箭頭的反方向）游，味道會越來越濃。', 'A faint whiff of mum! The scent drifts with the <b>current</b>, so swim <b>upstream</b> (against the arrows) and it gets stronger.');
    if (s < 0.6) return T('味道越來越濃了！爸爸有<b>超大的鼻孔</b>，專門用來聞媽媽的味道。', 'The scent is getting stronger! Dad has <b>huge nostrils</b> made for smelling mum.');
    return T('就在附近了！爸爸的<b>大眼睛</b>已經看到媽媽燈籠的光。', 'Very close! Dad\'s <b>big eyes</b> can already see the light of mum\'s lantern.');
  }
  function dexDates() {
    return `<div class="dex"><h3>${T('三種婚姻方式', 'Three ways to pair up')}<span>${dates.length} / ${M.DATES.length}</span></h3>
      <div class="row three">${M.DATES.map((d, i) => `<button type="button" data-date="${i}" class="${dates.includes(d.id) ? 'got' : 'locked'}${freshDate === d.id ? ' fresh' : ''}" ${mate.stage === 'fuse' ? 'disabled' : ''}><span class="big">${dates.includes(d.id) ? DATE_TXT[d.id].ico : '❔'}</span><span>${T(`第 ${i + 1} 次約會`, `Date ${i + 1}`)}</span><small>${dates.includes(d.id) ? L(DATE_TXT[d.id].name) : L(DATE_TXT[d.id].where)}</small></button>`).join('')}</div></div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'fish') {
      const f = fish;
      panel.innerHTML = `${talk}
        ${f.done ? `<button class="cta next" id="next" type="button">${T('下一步：媽媽是巨人、爸爸是小不點 →', 'Next: giant mum, tiny dad →')}</button><button class="ghost" id="fish-again" type="button">⟲ ${T('再釣一次', 'Fish again')}</button>`
    : `<div class="lights" role="group" aria-label="${T('燈籠亮度', 'Lantern brightness')}">${LIGHT_TXT.map((l, i) => `<button type="button" id="light-${i}" data-light="${i}" aria-pressed="${f.level === i}"><span class="big">${l[0]}</span>${lang ? l[2] : l[1]}</button>`).join('')}</div>
          <button class="cta" id="gulp" type="button">😮 ${T('張大嘴，吞！', 'Open wide and gulp!')}</button>`}
        <div class="meters">
          <div class="meter"><span>🍽️ ${T('肚子', 'Tummy')}</span><b id="m-food"></b><span class="bar"><i id="m-foodbar"></i></span></div>
          <div class="meter"><span>⚠️ ${T('太亮指數', 'Glare score')}</span><b id="m-glare"></b><span class="bar"><i id="m-glarebar"></i></span></div>
        </div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li id="ms-0">${T('用燈籠引來獵物，吞下第一口', 'Lure prey with your lantern and take a first bite')}</li>
          <li id="ms-1">${T('大魚來了，關燈躲起來', 'Switch off and hide from a big fish')}</li>
          <li id="ms-2">${T('用橡皮肚子吞下一頓超大餐', 'Swallow a huge meal with your stretchy tummy')}</li>
          <li id="ms-3">${T(`吃飽（${M.FULL} 口）`, `Get full (${M.FULL} bites)`)}</li>
        </ul>
        <div class="dex"><h3>${T('我的深海菜單', 'My deep-sea menu')}<span>${M.PREY.filter((p) => menu[p.id]).length} / ${M.PREY.length}</span></h3>
          <div class="row four">${M.PREY.map((p) => `<div class="${menu[p.id] ? 'got' : ''}"><span class="big">${menu[p.id] ? PREY_TXT[p.id].ico : '❔'}</span><span>${L(PREY_TXT[p.id].name)}</span><small>${M.attracted(p.id, 2) ? (p.need === 2 ? T('只愛很亮的燈', 'Bright light only') : T('會被燈吸引', 'Likes the light')) : T('不看燈', 'Ignores the light')}</small></div>`).join('')}</div></div>`;
      $('#gulp')?.addEventListener('click', gulp);
      panel.querySelectorAll('[data-light]').forEach((b) => { b.onclick = () => setLight(+b.dataset.light); });
      $('#next')?.addEventListener('click', () => setTab('mate'));
      $('#fish-again')?.addEventListener('click', () => { Object.assign(fish, { level: 1, prey: [], spawnIn: 0.5, glare: 0, pred: null, food: 0, belly: 0, first: false, dodged: false, bigMeal: false, done: false, started: false, noteT: 0 }); renderPanel(); });
      fishKey = ''; updateFish();
    } else {
      const st = mate.stage, d = curDate(), info = DATE_TXT[d.id];
      let body = '';
      if (st === 'ruler') {
        body = mate.guess === null ? `<div class="guess" role="group" aria-label="${T('猜猜看', 'Guess')}">${M.GUESSES.map((n) => `<button type="button" class="cta" data-guess="${n}">${T(`${n} 隻`, `${n}`)}</button>`).join('')}</div>`
          : mate.line >= M.dadsPerMom() ? `<button class="cta next" id="go" type="button">🌑 ${T('出發：在黑暗中找媽媽 →', 'Go: find mum in the dark →')}</button>` : '';
      } else if (st === 'swim' || st === 'tired' || st === 'found') {
        body = `${st === 'found' ? `<button class="cta" id="bite" type="button">🦷 ${T('咬住媽媽！', 'Bite on to mum!')}</button>` : st === 'tired' ? `<button class="cta" id="retry" type="button">💪 ${T('休息好了，再出發', 'Rested: try again')}</button>` : ''}
          <p class="case">${T(`第 ${mate.k + 1} 次約會：${L(info.where)}`, `Date ${mate.k + 1}: ${L(info.where)}`)}</p>
          <div class="meters">
            <div class="meter"><span>💪 ${T('力氣', 'Energy')}</span><b id="m-energy"></b><span class="bar"><i id="m-energybar"></i></span></div>
            <div class="meter"><span>👃 ${T('媽媽的味道', "Mum's scent")}</span><b id="m-smell"></b><span class="bar"><i id="m-smellbar"></i></span></div>
          </div>
          <p class="tip">${T('按住畫面，爸爸就往手指的方向游（也可以用方向鍵）。', 'Press and hold on the picture and dad swims towards your finger (arrow keys work too).')}</p>
          ${st === 'swim' ? `<button class="ghost" id="restart" type="button">⟲ ${T('重新出發', 'Start this date again')}</button>` : ''}`;
      } else if (st === 'result') {
        const nextK = M.DATES.findIndex((x) => !dates.includes(x.id));
        body = `<div class="result"><div class="head"><span class="big">${info.ico}</span><h3>${L(info.name)}${freshDate === d.id ? `<span class="new">${T('新發現！', 'New!')}</span>` : ''}<small>${T(`第 ${mate.k + 1} 次約會`, `Date ${mate.k + 1}`)}</small></h3></div>
          <p>${L(info.story)}</p><p class="real">📍 ${L(info.fact)}</p></div>
          ${nextK >= 0 ? `<button class="cta next" id="next-date" type="button">${T(`下一次約會 →`, 'Next date →')}</button>` : `<button class="ghost" id="ruler-again" type="button">📏 ${T('回去量尺', 'Back to the ruler')}</button>`}`;
      }
      panel.innerHTML = `${talk}${body}${st === 'ruler' ? '' : dexDates()}`;
      panel.querySelectorAll('[data-guess]').forEach((b) => { b.onclick = () => guess(+b.dataset.guess); });
      panel.querySelectorAll('[data-date]').forEach((b) => { b.onclick = () => startDate(+b.dataset.date); });
      $('#go')?.addEventListener('click', () => startDate());
      $('#bite')?.addEventListener('click', bite);
      $('#retry')?.addEventListener('click', retryDate);
      $('#restart')?.addEventListener('click', retryDate);
      $('#next-date')?.addEventListener('click', () => startDate());
      $('#ruler-again')?.addEventListener('click', () => { Object.assign(mate, { stage: 'ruler', guess: null, line: 0 }); renderPanel(); });
      mateKey = ''; updateMate();
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    if (canvas) canvas.style.touchAction = tab === 'fish' || mate.stage === 'swim' ? 'none' : 'manipulation';
  }
  let fishKey = '', mateKey = '';
  function updateFish() {
    if (tab !== 'fish' || !$('#m-food')) return;
    const f = fish, talk = fishTalk(), key = `${talk}|${f.food}|${Math.round(f.glare * 4)}|${f.level}|${!!f.pred}|${f.first}${f.dodged}${f.bigMeal}`;
    if (key === fishKey) return; fishKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-food').innerHTML = `${f.food} <small>/ ${M.FULL}</small>`;
    $('#m-foodbar').style.width = `${(f.food / M.FULL) * 100}%`;
    const g = f.glare / M.GLARE_MAX;
    $('#m-glare').textContent = f.pred && f.pred.state === 'come' ? T('大魚來了！', 'Big fish!') : g > 0.6 ? T('很危險', 'Risky') : g > 0.25 ? T('有一點', 'A little') : T('安全', 'Safe');
    $('#m-glarebar').style.width = `${g * 100}%`;
    $('#m-glarebar').style.background = g > 0.6 || (f.pred && f.pred.state === 'come') ? '#ff6b5a' : '';
    [f.first, f.dodged, f.bigMeal, f.food >= M.FULL].forEach((ok, i) => $(`#ms-${i}`).classList.toggle('done', ok));
    document.querySelectorAll('[data-light]').forEach((b) => { b.setAttribute('aria-pressed', String(+b.dataset.light === f.level)); b.classList.toggle('alert', +b.dataset.light === 0 && !!f.pred && f.pred.state === 'come'); });
    canvas?.setAttribute('aria-label', T(`漆黑的深海：鮟鱇魚的燈籠${['關著', '發出微光', '很亮'][f.level]}，附近有 ${f.prey.filter((p) => p.state !== 'eaten').length} 隻獵物，已經吃了 ${f.food} 口。`, `Pitch-dark deep sea: the anglerfish lantern is ${['off', 'dim', 'bright'][f.level]}, ${f.prey.filter((p) => p.state !== 'eaten').length} prey nearby, ${f.food} bites eaten.`));
  }
  function updateMate() {
    if (tab !== 'mate') return;
    const talk = mateTalk(), s = mate.stage === 'ruler' ? 0 : smell(), key = `${talk}|${Math.round(mate.energy)}|${Math.round(s * 20)}`;
    if (key === mateKey) return; mateKey = key;
    if ($('#talk') && $('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    if ($('#m-energy')) {
      $('#m-energy').textContent = `${Math.round(mate.energy)}`;
      $('#m-energybar').style.width = `${mate.energy}%`; $('#m-energybar').style.background = mate.energy < 25 ? '#ff6b5a' : '';
      $('#m-smell').textContent = s > 0.6 ? T('超濃！', 'Very strong!') : s > 0.35 ? T('變濃了', 'Stronger') : s > 0.06 ? T('淡淡的', 'Faint') : T('聞不到', 'Nothing');
      $('#m-smellbar').style.width = `${s * 100}%`; $('#m-smellbar').style.background = 'linear-gradient(90deg,#ff9fc8,#ff5fa2)';
    }
    canvas?.setAttribute('aria-label', mate.stage === 'ruler' ? T('量尺：鮟鱇魚媽媽大約 120 公分，爸爸大約 15 公分。', 'Ruler: anglerfish mum about 120 cm, dad about 15 cm.') : T(`黑暗的深海：小不點爸爸在找媽媽，味道${s > 0.35 ? '很濃' : s > 0.06 ? '很淡' : '聞不到'}，力氣還有 ${Math.round(mate.energy)}。`, `Dark deep sea: the tiny dad is looking for mum; the scent is ${s > 0.35 ? 'strong' : s > 0.06 ? 'faint' : 'gone'}, energy ${Math.round(mate.energy)}.`));
  }
  function setTab(next) {
    if (tab === next) { renderPanel(); return; }
    tab = next; stopRoar(); $('#float').replaceChildren(); drag = null; mate.target = null;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  let drag = null;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('黑暗深海的釣魚高手', 'The fishing master of the dark deep sea')}</p>
          <h1>${T('深海釣魚高手<em>鮟鱇魚</em>', 'The <em>anglerfish</em>: deep-sea fishing master')}</h1>
          <p class="sub">${T('頭上提著細菌點亮的小燈籠，在一片漆黑裡釣魚；爸爸小到像一支原子筆。', 'It fishes in the pitch dark with a little lantern lit by bacteria, and the dad is as small as a pen.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="fish" aria-selected="${tab === 'fish'}"><span class="n">1</span><span class="t">🎣 ${T('深海釣魚人', 'Deep-sea angler')}<small>${T('燈籠要亮得剛剛好', 'Make the light just right')}</small></span></button>
          <button type="button" role="tab" data-tab="mate" aria-selected="${tab === 'mate'}"><span class="n">2</span><span class="t">💞 ${T('巨人媽媽、小不點爸爸', 'Giant mum, tiny dad')}<small>${T('在黑暗中聞味道找媽媽', 'Sniff out mum in the dark')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('深海', 'Deep sea')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('鮟鱇魚的三個祕密', 'Three anglerfish secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🎣</div><h3>${T('釣竿是背鰭變的', 'The rod is a changed fin')}</h3><p>${T('鮟鱇魚頭上的釣竿，其實是背鰭最前面那根硬刺往前移、變長變成的。英文 Angler 就是「釣魚的人」。', 'The fishing rod on its head is really the front spine of its back fin, moved forward and grown long. "Angler" means "a person who fishes".')}</p></article>
            <article><div class="ico">🦠</div><h3>${T('燈籠裡住著細菌', 'Bacteria live in the lantern')}</h3><p>${T('深海鮟鱇魚的燈是發光細菌點亮的。科學家在海水裡也找到這些細菌，所以鮟鱇魚寶寶可能是長大時才從海裡「招募」細菌，不是媽媽給的。', 'Glowing bacteria light up a deep-sea anglerfish\'s lantern. Scientists found the same bacteria in seawater, so young anglerfish probably "recruit" them from the sea as they grow, rather than getting them from mum.')}</p></article>
            <article><div class="ico">💞</div><h3>${T('爸爸會長在媽媽身上', 'Dad grows onto mum')}</h3><p>${T('有些種類的爸爸咬住媽媽後，會和媽媽長在一起、血管相通。這些媽媽少了部分免疫系統，所以不會把爸爸當成外來者趕走。', 'In some kinds, a dad bites on and grows into mum until their blood vessels join. These mums have lost part of their immune system, so they do not push dad away as a stranger.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：細菌點亮的小燈籠、橡皮肚子、小不點爸爸，還有深海裡難得一見的鮟鱇魚明星。', 'This experiment game goes with this episode of Science Good Listen: a lantern lit by bacteria, a rubbery stomach, tiny dads and rare deep-sea anglerfish stars.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽故事', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d');
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'fish') {
        if (fish.done) return;
        ac(); const near = hyp(x, y, fish.lure.x, fish.lure.y) < 60;
        drag = { cx: e.clientX, cy: e.clientY, moved: near }; if (near) moveLure(x, y);
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      } else if (mate.stage === 'swim') { ac(); mate.target = [x, y]; drag = { mate: true }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (mate.stage === 'found') bite();
    };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      const [x, y] = toWorld(e);
      if (drag.mate) { mate.target = [x, y]; return; }
      if (!drag.moved && Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) > 8) drag.moved = true;
      if (drag.moved) moveLure(x, y);
    };
    canvas.onpointerup = canvas.onpointercancel = (e) => {
      if (drag && !drag.mate && !drag.moved && e.type === 'pointerup') gulp();
      if (drag?.mate) mate.target = null;
      drag = null;
    };
    const KEY = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    canvas.onkeydown = (e) => {
      if (tab === 'fish') {
        if (KEY[e.key]) { moveLure(fish.aim.x + KEY[e.key][0] * 24, fish.aim.y + KEY[e.key][1] * 24); e.preventDefault(); }
        else if (e.key === ' ' || e.key === 'Enter') { gulp(); e.preventDefault(); }
        else if (['1', '2', '3'].includes(e.key)) setLight(+e.key - 1);
      } else if (mate.stage === 'swim' && KEY[e.key]) { mate.keys.x = KEY[e.key][0] || mate.keys.x; mate.keys.y = KEY[e.key][1] || mate.keys.y; e.preventDefault(); }
      else if (mate.stage === 'found' && (e.key === ' ' || e.key === 'Enter')) { bite(); e.preventDefault(); }
    };
    canvas.onkeyup = (e) => { if (KEY[e.key]) { if (KEY[e.key][0]) mate.keys.x = 0; if (KEY[e.key][1]) mate.keys.y = 0; } };
    canvas.onblur = () => { mate.keys = { x: 0, y: 0 }; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'fish') { stepFish(dt); drawFish(); updateFish(); } else { stepMate(dt); drawMate(); updateMate(); }
      screen();
    }
  }
  for (let i = 0; i < 3; i++) spawn(['shrimp', 'lantern', 'shrimp'][i], 120 + i * 90, -160 + i * 70, { x: -300, y: -100 + i * 60 });
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__angler = { fish, mate, M, Z, BODY, gulp, setLight, moveLure, spawn, setTab, guess, startDate, bite, retryDate, smell, attachAt, get menu() { return menu; }, get dates() { return dates; }, get cam() { return cam; }, get tab() { return tab; } };
})();
