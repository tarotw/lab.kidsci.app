'use strict';
// 臭鼬警告大作戰——先警告、真的不走才轉身噴（先警告，再噴），再幫被噴到的小狗洗澡（除臭化學實驗室）。規則和數字來自 skunkspray-model.js。
(() => {
  const C = window.CONFIG, M = window.SkunksprayModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'spray';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    warn: { ico: '🐾', name: ['認識警告', 'Learn the warnings'], short: ['警告', 'Warn'] },
    save: { ico: '💧', name: ['臭液不夠用', 'Save your spray'], short: ['省臭液', 'Save'] },
    wind: { ico: '🌬️', name: ['起風了', 'The wind picks up'], short: ['起風', 'Wind'] },
    owl: { ico: '🦉', name: ['夜裡的大鵰鴞', 'The great horned owl'], short: ['大鵰鴞', 'Owl'] },
    oregon: { ico: '🐝', name: ['真實研究：奧勒岡的黃蜂大餐', 'Real study: an Oregon wasp feast'], short: ['黃蜂大餐', 'Wasp feast'] },
  };
  const KIND = {
    kid: { ico: '🧒', name: ['好奇的人', 'Curious person'] },
    fox: { ico: '🦊', name: ['狐狸', 'Fox'] },
    coyote: { ico: '🐺', name: ['郊狼', 'Coyote'] },
    dog: { ico: '🐕', name: ['好奇的狗', 'Nosy dog'] },
    bobcat: { ico: '🐈', name: ['山貓', 'Bobcat'] },
    owl: { ico: '🦉', name: ['大鵰鴞', 'Great horned owl'] },
  };
  const WARN_TEXT = {
    stomp: { ico: '🐾', name: ['跺腳', 'Stamp'] },
    tail: { ico: '🦨', name: ['豎尾巴', 'Tail up'] },
    charge: { ico: '💨', name: ['假衝刺', 'Fake charge'] },
    hand: { ico: '🤸', name: ['倒立', 'Handstand'] },
  };
  const READY = {
    warn: ['你是一隻<b>條紋臭鼬</b>。有動物靠近時，先按順序<b>警告</b>：<b>①跺腳 → ②豎尾巴 → ③假衝刺</b>。警告完還不走，等牠走進<b>橘色的射程</b>，再按<b>🎯 轉身噴</b>！', 'You are a <b>striped skunk</b>. When an animal comes close, <b>warn</b> it in order first: <b>① stamp → ② tail up → ③ fake charge</b>. If it still keeps coming, wait until it is inside the <b>orange range</b>, then press <b>🎯 Turn and spray</b>!'],
    save: ['臭液噴完要<b>好幾天</b>才補滿，今天只有 <b>4 格</b>，卻有 6 隻動物要來！看到警告就會走的，<b>不要浪費臭液</b>。一群一起來？用<b>🌫️ 噴霧</b>一次全部噴到。', 'Spray takes <b>days</b> to refill, and today you have only <b>4 units</b> for 6 animals! Do not <b>waste spray</b> on animals that leave after a warning. A whole pack at once? Use the <b>🌫️ mist</b> to get them all.'],
    wind: ['起風了，風<b>從左邊往右邊吹</b>。<b>噴霧</b>很輕，會被風帶走：順風飄得更遠，<b>逆風會吹回你臉上</b>！逆風用<b>💧 水柱</b>；順風來了一群，就用噴霧。', 'The wind is blowing <b>from left to right</b>. A <b>mist</b> is light and the wind carries it: downwind it drifts further, but <b>into the wind it blows back in your face</b>! Use the <b>💧 stream</b> into the wind, and mist a pack that comes downwind.'],
    owl: ['晚上天上有<b>大鵰鴞</b>！牠的鼻子幾乎聞不到味道，<b>警告和臭液都沒用</b>。聽到「呼—呼—」、看到影子，就按<b>🕳️ 躲進洞</b>，等牠撲空再出來。', 'A <b>great horned owl</b> hunts at night! It can barely smell, so <b>warnings and spray do nothing</b>. When you hear “hoo-hoo” and see its shadow, press <b>🕳️ Hide</b> and come out after it misses.'],
    oregon: ['這是 2023 年奧勒岡森林的研究：你是<b>西方斑臭鼬</b>，會第 4 種警告<b>🤸 倒立</b>！夏天的晚上，按住<b>🐝 挖</b>，趁黃蜂睡覺把蜂窩吃掉，<b>天亮前</b>要吃完。', 'Based on a 2023 study in an Oregon forest: you are a <b>western spotted skunk</b> with a 4th warning, the <b>🤸 handstand</b>! On a summer night, hold <b>🐝 Dig</b> to eat a wasp nest while the wasps sleep, and finish <b>before dawn</b>.'],
  };
  const FAIL = {
    bite: ['<b>被咬了一口！</b>牠走到你身邊了，你還沒噴。', '<b>Chomp!</b> It reached you before you sprayed.'],
    empty: ['<b>噗……沒有臭液了！</b>前面用太多，最需要的時候噴不出來，被咬了一口。', '<b>Pfft… no spray left!</b> You used too much earlier, so nothing came out when you really needed it.'],
    miss: ['<b>噴不到！</b>牠還在射程外面，臭液白白用掉，後來不夠用了。', '<b>Missed!</b> It was still outside your range, so the spray was wasted and you ran short later.'],
    self: ['<b>噁～噴到自己了！</b>逆風噴霧，風把整團臭霧吹回你臉上。', '<b>Yuck, you sprayed yourself!</b> You misted into the wind and it blew the whole stinky cloud back in your face.'],
    owl: ['<b>大鵰鴞撲下來，差點把你抓走！</b>牠聞不到臭味，警告和臭液都擋不住牠。', '<b>The owl swooped and nearly carried you off!</b> It cannot smell, so warnings and spray do not stop it.'],
    sting: ['<b>天亮了，黃蜂醒來了！</b>黃蜂窩還沒吃完，被螫得滿頭包。', '<b>Dawn came and the wasps woke up!</b> The nest was not finished and you got stung.'],
  };
  const FIX = {
    bite: ['改進：<b>警告做完</b>牠還不走，就盯著<b>橘色的射程</b>，牠一走進來就按<b>🎯 轉身噴</b>。', 'Fix: if it still comes after <b>all your warnings</b>, watch the <b>orange range</b> and press <b>🎯 Turn and spray</b> as soon as it steps in.'],
    empty: ['改進：先<b>警告</b>，看到警告就走的動物不用噴；只有<b>警告完還不走</b>的才噴。', 'Fix: <b>warn first</b>. Animals that leave after a warning do not need spraying; only spray the ones that <b>keep coming after every warning</b>.'],
    miss: ['改進：等牠走進<b>橘色的射程（3 公尺）</b>再噴，太早噴會噴不到。', 'Fix: wait until it is inside the <b>orange range (3 m)</b>. Spray too early and it falls short.'],
    self: ['改進：看<b>風往哪裡吹</b>。逆風要用<b>💧 水柱</b>，噴霧只能順風用。', 'Fix: check <b>which way the wind blows</b>. Into the wind use the <b>💧 stream</b>; only mist downwind.'],
    owl: ['改進：一聽到<b>「呼—呼—」</b>、看到地上的影子，就按<b>🕳️ 躲進洞</b>。', 'Fix: as soon as you hear <b>“hoo-hoo”</b> and see the shadow, press <b>🕳️ Hide</b>.'],
    sting: ['改進：沒有動物靠近的時候就<b>按住 🐝 挖</b>，注意右上角的天亮倒數。', 'Fix: whenever nobody is close, <b>hold 🐝 Dig</b>, and keep an eye on the dawn countdown.'],
  };
  const CLEAR = {
    warn: ['<b>過關！</b>狐狸看到警告就走了，一滴臭液都沒用；狗不聽警告，你才噴。臭鼬也不想噴，因為<b>臭液很珍貴</b>。', '<b>Level cleared!</b> The fox left after your warnings without costing a drop; you only sprayed the dog that ignored them. Skunks do not want to spray, because <b>spray is precious</b>.'],
    save: ['<b>省下來了！</b>先警告，大部分的動物就會走；一群郊狼用一團噴霧一起解決。', '<b>You saved it!</b> Warnings send most animals away, and one cloud of mist got the whole coyote pack.'],
    wind: ['<b>風向也難不倒你！</b>噴霧又輕又散，順風飄得更遠，逆風會吹回來；水柱又細又快，比較不怕風。', '<b>Even the wind could not beat you!</b> A light mist drifts further downwind and blows back into the wind; a thin, fast stream minds the wind less.'],
    owl: ['<b>大鵰鴞撲空了！</b>貓頭鷹靠眼睛和耳朵打獵，鼻子很弱，臭液擋不住牠，所以躲起來最安全。', '<b>The owl missed!</b> Owls hunt with their eyes and ears and have a weak sense of smell, so spray cannot stop them. Hiding is safest.'],
    oregon: ['<b>黃蜂大餐吃完了！</b>2023 年的研究發現，奧勒岡的西方斑臭鼬夏天的大便裡，<b>75%</b> 有黃蜂；研究人員猜，牠們是趁晚上黃蜂睡覺時去吃的。', '<b>Wasp feast finished!</b> A 2023 study found wasps in <b>75%</b> of summer scats from western spotted skunks in Oregon; researchers think they raid the nests at night while the wasps sleep.'],
  };
  const REC = {
    nozzle: { ico: '🎯', name: ['屁股上的噴嘴', 'Two nozzles'], text: ['臭鼬尾巴下面有兩個臭腺，各有一個像乳頭的小噴嘴，可以瞄準。看得到對手就噴一道水柱，對付好幾個或看不到的對手就噴一團霧。大約噴 3 公尺遠。', 'Under its tail a skunk has two scent glands, each with a little nipple-like nozzle it can aim. It shoots a stream at a target it can see, and a mist at several or unseen pursuers. It reaches about 3 metres.'], how: ['第一次噴中', 'Hit with your first spray'], date: ['臭腺', 'Glands'] },
    oops: { ico: '🤢', name: ['臭到自己', 'Sprayed myself'], text: ['噴霧是很多小小的液滴，又輕又散，很容易被風帶走。遊戲裡逆風噴霧會吹回自己臉上；真的臭鼬會看情況選噴霧或水柱。', 'A mist is lots of tiny light droplets that the wind easily carries. In the game, misting into the wind blows back in your face; real skunks pick a mist or a stream to suit the situation.'], how: ['逆風噴霧（失敗也拿得到）', 'Mist into the wind (even a fail counts)'], date: ['風向', 'Wind'] },
    owl: { ico: '🦉', name: ['大鵰鴞', 'Great horned owl'], text: ['大鵰鴞是少數常吃臭鼬的動物。牠靠大眼睛和好耳朵在晚上打獵，鼻子很弱，臭鼬的臭液對牠幾乎沒用。', 'The great horned owl is one of the few animals that regularly eats skunks. It hunts at night with big eyes and sharp ears and has a weak sense of smell, so skunk spray barely bothers it.'], how: ['在第 4 關遇到大鵰鴞', 'Meet the owl on level 4'], date: ['天敵', 'Predator'] },
    wasp: { ico: '🐝', name: ['黃蜂大餐', 'Wasp feast'], text: ['2023 年，科學家分析奧勒岡喀斯喀特山 130 份西方斑臭鼬的大便（用 DNA 找出吃了什麼），乾季時 75% 有黃蜂。研究人員猜牠們是趁晚上黃蜂睡覺時去挖蜂窩。', 'In 2023 scientists studied 130 western spotted skunk scats from Oregon’s Cascades, using DNA to see what they had eaten, and found wasps in 75% from the dry season. The researchers think the skunks dig up nests at night while the wasps sleep.'], how: ['過第 5 關', 'Clear level 5'], date: ['2023', '2023'] },
    wood: { ico: '💦', name: ['越洗越臭', 'Wash and it stinks more'], text: ['1990 年，化學家 William Wood 在條紋臭鼬的臭液裡找到「硫代乙酸酯」。它本來不太臭，碰到水會慢慢變成很臭的硫醇，所以被噴到的狗淋濕或洗澡後又臭起來。', 'In 1990 chemist William Wood found thioacetates in striped skunk spray. They are not very smelly at first, but water slowly turns them into stinky thiols, which is why a sprayed dog smells again after rain or a bath.'], how: ['在除臭實驗室用清水洗', 'Wash with water in the de-stink lab'], date: ['1990', '1990'] },
    krebaum: { ico: '🧪', name: ['克雷鮑姆配方', 'Krebaum’s recipe'], text: ['1993 年，化學家 Paul Krebaum 公開了配方：3% 雙氧水、小蘇打和一點洗碗精。雙氧水把硫醇「氧化」成沒有味道的分子。要大人在開口的碗裡調、馬上用，不能裝進密封瓶子。', 'In 1993 chemist Paul Krebaum shared his recipe: 3% hydrogen peroxide, baking soda and a little dish soap. The peroxide oxidises thiols into odourless molecules. A grown-up must mix it in an open bowl and use it at once, never in a sealed bottle.'], how: ['把小狗洗乾淨', 'Get the puppy clean'], date: ['1993', '1993'] },
  };
  const AGENT = {
    tomato: { ico: '🍅', name: ['番茄汁', 'Tomato juice'], col: '#e2412f' },
    water: { ico: '🚿', name: ['清水', 'Water'], col: '#7cc8ff' },
    krebaum: { ico: '🧪', name: ['克雷鮑姆配方', 'Krebaum’s recipe'], col: '#f4fbff' },
  };
  const INGR = {
    peroxide: { ico: '🧴', name: ['3% 雙氧水', '3% hydrogen peroxide'] },
    soda: { ico: '🥄', name: ['小蘇打', 'Baking soda'] },
    soap: { ico: '🫧', name: ['洗碗精', 'Dish soap'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-skunkspray-records', []).filter((k) => REC[k]);
  let best = load('kidsci-skunkspray-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-skunkspray-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, pick: 0, mode: 'stream', dig: { btn: false, key: false }, slow: 0, flash: 0, stars: 0, newBest: false, showRec: null, fresh: null, why: 'bite', say: null, sayT: 0, seen: {}, tries: 1 };
  const wl = { w: M.washStart(), agent: null, mixed: false, added: [], mixRes: null, popT: 0, tomatoAir: false, rinsed: false, ptr: null, eyeT: 0, say: null, sayT: 0, auto: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-skunkspray-records', records);
    floatText(`${REC[id].ico} ${T('新卡片！', 'New card!')}`, 0, 3.2);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6;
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
  function hiss(f0, f1, dur, gain, delay = 0, type = 'bandpass', q = 0.8) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (g = 0.06) => tone('square', 150, 120, 0.22, g);
  const vib = (p) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } };
  const hoot = () => { tone('sine', 410, 360, 0.32, 0.16); tone('sine', 380, 330, 0.5, 0.16, 0.42); };
  const SND = {
    stomp: () => { tone('sine', 120, 45, 0.18, 0.35); tone('sine', 120, 45, 0.18, 0.35, 0.2); hiss(400, 120, 0.15, 0.12, 0, 'lowpass'); vib([30, 170, 30]); },
    tail: () => { hiss(900, 3200, 0.35, 0.08); tone('triangle', 300, 600, 0.25, 0.06); },
    charge: () => { hiss(500, 1800, 0.3, 0.12); tone('sawtooth', 140, 90, 0.25, 0.06); vib(40); },
    hand: () => { tone('sine', 300, 900, 0.3, 0.12); tone('sine', 900, 1300, 0.12, 0.06, 0.28); },
    stream: () => { hiss(2600, 1400, 0.5, 0.18, 0, 'highpass', 0.6); vib(60); },
    mist: () => { hiss(1800, 600, 0.9, 0.2, 0, 'bandpass', 0.5); vib([40, 30, 40]); },
    ew: () => { tone('triangle', 520, 180, 0.45, 0.12); },
    bite: () => { tone('square', 900, 200, 0.08, 0.14); tone('sine', 160, 60, 0.4, 0.3, 0.05); vib([80, 50, 160]); },
    fart: () => { tone('sawtooth', 110, 70, 0.3, 0.08); },
    dig: () => { hiss(1500, 900, 0.08, 0.04); },
  };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  let U = 30, GY = 300, SP = 1;   // 一公尺幾點、地面在哪、角色放大倍數（窄畫面畫大一點）
  const sx = (x) => cw / 2 + x * U, sy = (y) => GY - y * U;
  function fit() { U = clamp(Math.min(cw / 13.4, ch / 6.4), 22, 72); GY = ch * (narrow ? 0.72 : 0.76); SP = clamp(60 / U, 1, 1.45); }
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  const EMOJI = "'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
  function text(str, x, y, { size = 13, color = '#fff', align = 'center', weight = 700, outline = 'rgba(8,14,30,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(2.5, size / 4.5); ctx.strokeStyle = outline; ctx.strokeText(str, x, y);
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function emoji(e, x, y, size, flip = false, rot = 0, alpha = 1) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (flip) ctx.scale(-1, 1);
    ctx.globalAlpha = alpha; ctx.font = `${size}px ${EMOJI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(e, 0, 0); ctx.restore();
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  /** 飄出來的字：一樣的字合併，不一樣的往下錯開。 */
  function floatText(str, x, y, big = false) {
    const box = $('#float'); if (!box || !cw) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 100, cw - 100)}px`; el.style.top = `${clamp(sy(y), 70, ch - 60) + Math.min(3, live.length) * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子（座標是公尺，y 往上） ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    const wind = tab === 'spray' ? M.level(cg.lv).wind : 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'jet' || p.kind === 'drop' || p.kind === 'dirt') { p.vy -= 9 * dt; if (p.y < 0.02 && p.kind !== 'drop') { p.y = 0.02; p.vy = 0; p.vx *= 0.7; } }
      else if (p.kind === 'mist' || p.kind === 'stink') { p.vx = p.vx * (1 - dt * 1.6) + wind * 1.6 * dt; p.vy *= 1 - dt * 1.2; p.r += dt * 0.5; }
      else if (p.kind === 'confetti') { p.vy -= 3 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'leaf') { p.vx += (wind * 3 - p.vx) * dt; p.vy = Math.sin(time * 3 + p.rot) * 0.3; }
      else if (p.kind === 'bubble') { p.vy += 0.3 * dt; p.r += dt * 0.01; }
    }
  }
  function drawParts(toX = sx, toY = sy, k = U) {
    for (const p of parts) {
      const a = p.life / p.max, X = toX(p.x), Y = toY(p.y), R = p.r * k;
      if (p.kind === 'jet') { ctx.fillStyle = `rgba(226,240,120,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.fill(); }
      else if (p.kind === 'mist' || p.kind === 'stink') { ctx.fillStyle = p.kind === 'mist' ? `rgba(205,230,120,${0.32 * a})` : `rgba(150,200,80,${0.36 * a})`; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = p.col; ctx.globalAlpha = Math.min(1, a * 2); ctx.beginPath(); ctx.ellipse(X, Y, R * 0.7, R, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'dirt') { ctx.fillStyle = `rgba(120,84,52,${a})`; ctx.fillRect(X - R, Y - R, R * 2, R * 2); }
      else if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(255,255,255,${0.8 * a})`; ctx.fillStyle = `rgba(230,245,255,${0.35 * a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.fill(); ctx.stroke(); }
      else if (p.kind === 'leaf') { ctx.save(); ctx.translate(X, Y); ctx.rotate(p.rot); ctx.fillStyle = `rgba(150,190,90,${Math.min(1, a * 2) * 0.8})`; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.6, R * 0.7, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(X, Y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-R, -R * 0.5, R * 2, R); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff6b0'; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(0.2, Math.PI - 0.2), v = rnd(3, 8) * k; puff(x + rnd(-0.5, 0.5), y, Math.cos(a) * v * 0.7, Math.sin(a) * v, 'confetti', rnd(0.06, 0.12) * k, rnd(1.6, 2.8), cols[i % cols.length]); }
  }

  // ---------- 玩法一：先警告，再噴 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', demo: false, auto: false, pick: 0, slow: 0, flash: 0, stars: 0, newBest: false, say: null, sayT: 0, acc: 0 });
    cg.dig = { btn: false, key: false }; cg.mode = 'stream'; cg.seen = {};
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; resetGame(); startGame(true); }
  const canAct = () => cg.stage === 'play' && !cg.demo && !cg.auto;
  /** 現在要對哪一邊：自己點過的那一邊（那邊還有動物），不然就是最近的那一隻。 */
  function sideNow() {
    const s = cg.s;
    if (cg.pick && M.nearest(s, cg.pick)) return cg.pick;
    const f = M.nearest(s); return f ? f.side : 0;
  }
  function doAct(kind, a, byPlayer = true) {
    if (byPlayer && !canAct()) return;
    ac();
    const s = cg.s, side = sideNow();
    if (kind === 'warn') M.act(s, 'warn', cg.lv, { w: a, side: side || s.face });
    else if (kind === 'spray') M.act(s, 'spray', cg.lv, { mode: cg.mode, side: side || -s.face });
    else M.act(s, kind, cg.lv, a);
    updatePad();
  }
  function setMode(m) { if (cg.stage === 'play' && (cg.demo || cg.auto)) return; cg.mode = m || (cg.mode === 'stream' ? 'mist' : 'stream'); pop(cg.mode === 'mist' ? 500 : 760, 0.08); updatePad(); }
  function pickSide(side) { if (!canAct()) return; cg.pick = side; cg.s.face = side; pop(680, 0.05); }
  function say(html, sec = 2.6) { cg.say = html; cg.sayT = sec; updatePad(); }
  // 噴出來的樣子
  function sprayFx(ls) {
    const s = cg.s, side = ls.side, rear = { x: side * 0.55, y: 0.55 };
    if (ls.empty) { SND.fart(); for (let i = 0; i < 6; i++) puff(rear.x, rear.y, side * rnd(0.3, 0.8), rnd(0, 0.4), 'stink', rnd(0.08, 0.14), rnd(0.5, 0.9)); return; }
    if (ls.mode === 'stream') {
      SND.stream();
      const reachX = ls.reach || 3, v = 9;
      for (let i = 0; i < 46; i++) { const t0 = i / 46; puff(rear.x, rear.y + 0.05, side * v * rnd(0.92, 1.05), rnd(0.6, 1.2), 'jet', rnd(0.05, 0.08), Math.max(0.12, reachX / v) * rnd(0.85, 1.05) + t0 * 0.02); }
    } else {
      SND.mist();
      const back = ls.self;
      for (let i = 0; i < 70; i++) puff(rear.x, rear.y + rnd(-0.1, 0.2), back ? side * rnd(0.5, 2) : side * rnd(2.5, 6.2), rnd(-0.6, 1.4), 'mist', rnd(0.15, 0.35), rnd(1.1, 2.2));
    }
    void s;
  }
  function stinkOn(x, y) { for (let i = 0; i < 26; i++) puff(x + rnd(-0.4, 0.4), y + rnd(0, 1), rnd(-0.8, 0.8), rnd(0.1, 0.8), 'stink', rnd(0.12, 0.3), rnd(1.2, 2.2)); }
  function handleEvent(e) {
    const s = cg.s, lv = lvNow();
    switch (e) {
      case 'enter': { const f = s.foes[s.foes.length - 1]; pop(420, 0.06); if (!cg.seen[f.kind]) { cg.seen[f.kind] = 1; floatText(`${KIND[f.kind].ico} ${L(KIND[f.kind].name)}`, f.side * 4.6, 2.6); } break; }
      case 'owl': hoot(); floatText(`🦉 ${T('呼—呼—', 'Hoo-hoo!')}`, 0, 4); if (!cg.demo) unlock('owl'); break;
      case 'dive': hiss(400, 2400, 1.0, 0.16, 0, 'bandpass', 0.6); if (!s.hidden) say(T('<b>大鵰鴞撲下來了！</b>快按 <b>🕳️ 躲進洞</b>！', '<b>The owl is diving!</b> Press <b>🕳️ Hide</b> now!'), 1.4); break;
      case 'owlmiss': ding(); floatText(T('撲空了！', 'It missed!'), -0.6, 2.4, true); vib(40); break;
      case 'warned': { const w = M.WARNS.find((k) => k === s.act) || 'stomp'; SND[w](); floatText(`${WARN_TEXT[w].ico} ${L(WARN_TEXT[w].name)}`, s.actSide * 1.6, 2.4); if (w === 'stomp') { shake = 0.25; for (let i = 0; i < 10; i++) puff(s.actSide * 0.6 + rnd(-0.3, 0.3), 0.05, rnd(-1, 1), rnd(0.4, 1.4), 'dirt', 0.04, 0.6); } break; }
      case 'scared': { const w = M.WARNS.find((k) => k === s.act) || 'stomp'; SND[w](); ding(); floatText(T('嚇跑了！', 'Scared off!'), s.actSide * 3, 2.6, true); say(T('<b>嚇跑了！</b>看到黑白分明的警告就走，<b>一滴臭液都不用</b>。', '<b>Scared off!</b> It saw the black-and-white warning and left, <b>without a drop of spray</b>.')); break; }
      case 'order': buzz(); floatText('❓', s.actSide * 3, 2.6, true); { const need = M.nextWarn(s, s.actSide); say(T(`牠看不懂！要照順序：下一個是<b>${need >= 0 && M.WARNS[need] ? `${WARN_TEXT[M.WARNS[need]].ico} ${L(WARN_TEXT[M.WARNS[need]].name)}` : '…'}</b>。`, `It does not get it! Go in order: next is <b>${need >= 0 && M.WARNS[need] ? `${WARN_TEXT[M.WARNS[need]].ico} ${L(WARN_TEXT[M.WARNS[need]].name)}` : '…'}</b>.`)); } break;
      case 'far': buzz(0.04); say(T('<b>太遠了</b>，牠還看不到你的警告。等牠走到<b>👀 虛線</b>裡面。', '<b>Too far</b>, it cannot see your warning yet. Wait until it is inside the <b>👀 dashed line</b>.')); break;
      case 'owlwarn': buzz(0.04); say(T('大鵰鴞<b>才不理你的警告</b>！牠要撲下來了，<b>躲進洞</b>！', 'The owl <b>ignores warnings</b>! It is about to dive, so <b>hide</b>!')); break;
      case 'empty': sprayFx(s.lastSpray); floatText(T('噗……沒了', 'Pfft… empty'), 0, 2.4); say(T('<b>臭液不夠了！</b>噴霧要 2 格、水柱要 1 格。', '<b>Not enough spray!</b> A mist needs 2 units and a stream 1.')); break;
      case 'hit': {
        const ls = s.lastSpray; sprayFx(ls);
        cg.slow = reduce ? 0 : 0.55; cg.flash = 0.25;
        setTimeout(() => { SND.ew(); for (const f of s.foes) if (f.state === 'sprayed' && !f.stunk) { f.stunk = 1; stinkOn(f.x, 0.3); } }, 220);
        floatText(ls.hit > 1 ? T(`一次噴中 ${ls.hit} 隻！`, `${ls.hit} at once!`) : T('噴中了！', 'Direct hit!'), ls.side * 2.6, 2.8, true);
        if (!cg.demo) unlock('nozzle');
        break;
      }
      case 'miss': sprayFx(s.lastSpray); buzz(); floatText(T('噴不到！', 'Missed!'), s.lastSpray.side * 3, 2.4, true); say(T('<b>太早了！</b>牠還在橘色的射程外面，臭液白白用掉了。', '<b>Too early!</b> It was outside the orange range, so the spray was wasted.')); break;
      case 'owlspray': sprayFx(s.lastSpray); buzz(); say(T('大鵰鴞<b>聞不到</b>！臭液對牠沒用，白白用掉了。', 'The owl <b>cannot smell it</b>! The spray was wasted.')); break;
      case 'self': sprayFx(s.lastSpray); break;
      case 'hide': pop(300, 0.1); break;
      case 'out': pop(600, 0.08); break;
      case 'door': if (!cg.seen.door) { cg.seen.door = 1; say(T('牠<b>守在洞口</b>等你！一出洞就要馬上處理牠。', 'It is <b>waiting at your door</b>! Deal with it as soon as you come out.')); } break;
      case 'nest': ding(); setTimeout(ding, 200); floatText(T('🐝 黃蜂窩吃完了！', '🐝 Nest eaten!'), 1, 2.6, true); vib([40, 40, 40]); break;
      default: break;
    }
  }
  function finish(res) {
    const s = cg.s; cg.dig = { btn: false, key: false };
    if (res === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s, cg.lv);
      confetti(0, 1.5, 1); ding(); setTimeout(ding, 240); setTimeout(() => pop(1560, 0.1), 480); vib([30, 40, 30, 40, 80]);
      floatText(T('過關！', 'Cleared!'), 0, 3.4, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-skunkspray-stars', best); }
        if (lvNow().id === 'oregon') unlock('wasp');
      }
    } else {
      cg.stage = 'fail'; cg.why = res === 'bite' ? (s.ammo < M.COST.stream || s.lastSpray?.empty ? 'empty' : s.wasted > 0 ? 'miss' : 'bite') : res;
      shake = 0.5;
      if (res === 'bite') SND.bite();
      else if (res === 'self') { SND.ew(); for (let i = 0; i < 40; i++) puff(rnd(-0.8, 0.8), rnd(0.2, 1.4), rnd(-0.5, 0.5), rnd(-0.2, 0.4), 'stink', rnd(0.2, 0.4), rnd(1.5, 3)); vib([60, 40, 60]); }
      else if (res === 'owl') { hoot(); tone('sine', 700, 200, 0.6, 0.12); vib([80, 40, 160]); }
      else if (res === 'sting') { for (let i = 0; i < 6; i++) tone('sawtooth', rnd(380, 520), rnd(300, 420), 0.4, 0.04, i * 0.1); vib([30, 30, 30, 30, 30]); }
      floatText(res === 'self' ? T('噁～臭到自己！', 'Yuck, my own stink!') : res === 'owl' ? T('差點被抓走！', 'Nearly snatched!') : res === 'sting' ? T('哎喲！被螫了', 'Ouch! Stung!') : T('嗷！被咬了', 'Ow! Bitten!'), 0, 3, true);
      if (!cg.demo && res === 'self') unlock('oops');
    }
    renderPanel();
  }
  function stepGame(dt) {
    stepParts(dt);
    const s = cg.s, lv = lvNow();
    if (cg.stage === 'play') {
      if (cg.demo || cg.auto) { const p = M.autopilot(s, cg.lv); if (p) { if (p[0] === 'spray') cg.mode = p[1].mode; M.act(s, p[0], cg.lv, p[1]); } }
      else if (lv.dig) { const want = cg.dig.btn || cg.dig.key; if (want !== s.digging && s.busy <= 0) M.act(s, 'dig', cg.lv, want); }
      cg.acc = (cg.acc || 0) + dt;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        M.step(s, DT, cg.lv);
        const ev = s.events.splice(0);
        for (const e of ev) handleEvent(e);
        if (s.digging && Math.random() < DT * 14) { puff(0.95 + rnd(-0.2, 0.2), 0.05, rnd(-1.5, 1.5), rnd(1, 2.5), 'dirt', rnd(0.03, 0.05), 0.7); if (Math.random() < 0.3) SND.dig(); }
        if (s.res) { finish(s.res); break; }
      }
      if (lv.wind && Math.random() < dt * 4) puff(-7, rnd(0.2, 4), 2, 0, 'leaf', rnd(0.05, 0.09), 4.5);
      if (cg.sayT > 0) { cg.sayT -= dt; if (cg.sayT <= 0) { cg.say = null; updatePad(); } }
    } else if (cg.stage === 'fail' || cg.stage === 'win') s.endT += dt;
    updatePad();
  }

  // ---------- 畫：後院的夜晚 ----------
  const STARS = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.55, r: rnd(0.5, 1.5), w: rnd(6.28) }));
  function backdrop(dawn) {
    const g = ctx.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, `rgb(${mix(10, 120, dawn)},${mix(16, 110, dawn)},${mix(44, 170, dawn)})`);
    g.addColorStop(1, `rgb(${mix(34, 255, dawn)},${mix(46, 170, dawn)},${mix(86, 120, dawn)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, GY + 2);
    for (const st of STARS) { ctx.globalAlpha = (1 - dawn) * (0.4 + 0.6 * Math.abs(Math.sin(time * 1.2 + st.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.x * cw, st.y * GY, st.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 月亮
    const mx = cw * 0.64, my = GY * 0.2, mr = clamp(U * 0.6, 12, 30);
    const halo = ctx.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 3);
    halo.addColorStop(0, `rgba(255,248,214,${0.22 * (1 - dawn)})`); halo.addColorStop(1, 'rgba(255,248,214,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, mr * 3, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(255,248,214,${1 - dawn * 0.6})`; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
    // 遠方的樹或籬笆
    const forest = lvNow().id === 'oregon' && tab === 'spray';
    if (forest) {
      ctx.fillStyle = `rgb(${mix(16, 60, dawn)},${mix(34, 70, dawn)},${mix(38, 60, dawn)})`;
      for (let x = -40; x < cw + 60; x += 46) { const h = 110 + ((x * 37) % 70); ctx.beginPath(); ctx.moveTo(x, GY); ctx.lineTo(x + 23, GY - h * (U / 40)); ctx.lineTo(x + 46, GY); ctx.fill(); }
    } else {
      ctx.fillStyle = `rgb(${mix(48, 120, dawn)},${mix(40, 90, dawn)},${mix(44, 80, dawn)})`;
      const fh = U * 1.6, top = GY - fh;
      for (let x = 0; x < cw + 30; x += Math.max(18, U * 0.55)) { rr(x, top + (x % 3) * 2, Math.max(14, U * 0.45), fh, 3); ctx.fill(); }
      ctx.fillRect(0, top + fh * 0.25, cw, fh * 0.08); ctx.fillRect(0, top + fh * 0.7, cw, fh * 0.08);
      // 遠方的房子（亮著一扇窗）
      const hx = cw * 0.06, hw = U * 2.6, hh = U * 1.6, hy = top - hh * 0.55;
      ctx.fillStyle = `rgb(${mix(26, 90, dawn)},${mix(30, 80, dawn)},${mix(48, 90, dawn)})`;
      ctx.fillRect(hx, hy, hw, hh); ctx.beginPath(); ctx.moveTo(hx - U * 0.2, hy); ctx.lineTo(hx + hw / 2, hy - U * 0.9); ctx.lineTo(hx + hw + U * 0.2, hy); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,120,.75)'; rr(hx + hw * 0.22, hy + hh * 0.18, U * 0.55, U * 0.45, 3); ctx.fill();
    }
    // 草地
    const gg = ctx.createLinearGradient(0, GY, 0, ch);
    gg.addColorStop(0, `rgb(${mix(28, 70, dawn)},${mix(58, 110, dawn)},${mix(40, 60, dawn)})`); gg.addColorStop(1, `rgb(${mix(14, 40, dawn)},${mix(30, 60, dawn)},${mix(22, 34, dawn)})`);
    ctx.fillStyle = gg; ctx.fillRect(0, GY, cw, ch - GY);
  }
  function den(hidden) {
    const x = sx(-0.9), y = GY, w = U * 1.5, h = U * 0.7;
    ctx.fillStyle = '#4a3424'; ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#150d08'; ctx.beginPath(); ctx.ellipse(x + U * 0.15, y, w * 0.45, h * 0.62, 0, Math.PI, 0); ctx.fill();
    if (hidden) { ctx.fillStyle = '#fff'; for (const dx of [-0.12, 0.12]) { ctx.beginPath(); ctx.arc(x + U * (0.15 + dx), y - h * 0.32, Math.max(1.6, U * 0.05), 0, 7); ctx.fill(); } }
  }
  /** 臭鼬（向右畫，facing -1 就翻過來）。pose：idle / stomp / tail / charge / hand / spray / dig / hide。 */
  function skunk(x, pose, facing, p, spotted, extra = {}) {
    const k = (U * SP) / 40;   // 一隻臭鼬大約 60 單位長
    let tailUp = 0.15, lunge = 0, frontLift = 0, rot = 0, bob = Math.sin(time * 3) * 0.6, headDown = 0;
    if (pose === 'stomp') { frontLift = Math.abs(Math.sin(p * Math.PI * 3)) * 7; tailUp = 0.5; }
    else if (pose === 'tail') { tailUp = Math.min(1, p * 3); }
    else if (pose === 'charge') { lunge = Math.sin(Math.min(1, p) * Math.PI) * 22; tailUp = 1; }
    else if (pose === 'hand') { rot = -Math.min(1, p * 2.5) * 1.15; tailUp = 1; }
    else if (pose === 'spray') { tailUp = 1; }
    else if (pose === 'dig') { headDown = 6; tailUp = 0.35; bob = Math.sin(time * 18) * 1.2; }
    else if (pose === 'alert') { tailUp = 0.6; }
    if (extra.tumble) rot = extra.tumble;
    ctx.save();
    ctx.translate(sx(x) + facing * lunge * k, GY + (extra.lift || 0));
    ctx.scale(facing * k, k);
    if (rot) { ctx.translate(16, 0); ctx.rotate(rot); ctx.translate(-16, 0); }
    ctx.translate(0, bob * 0.3);
    // 影子
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 4, 0, 0, 7); ctx.fill();
    // 尾巴（蓬蓬的）
    const ta = pose === 'hand' ? mix(1.62, 0.42, Math.min(1, p * 2.5)) : mix(2.75, 1.62, tailUp);   // 角度：往後下 → 往上（倒立時尾巴往前彎，才會朝天）
    const fluff = 1 + tailUp * 0.35;
    ctx.save(); ctx.translate(-20, -20); ctx.rotate(-ta + Math.PI / 2);
    ctx.fillStyle = '#121318';
    ctx.beginPath(); ctx.ellipse(0, -18 * fluff, 11 * fluff, 21 * fluff, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2f2ee';
    if (spotted) { ctx.beginPath(); ctx.ellipse(0, -36 * fluff, 6 * fluff, 5 * fluff, 0, 0, 7); ctx.fill(); }
    else { ctx.beginPath(); ctx.ellipse(-1, -20 * fluff, 4 * fluff, 18 * fluff, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    // 腳
    ctx.fillStyle = '#0d0e12';
    for (const [lx, front] of [[-15, 0], [-7, 0], [9, 1], [17, 1]]) { const up = front ? (lx > 10 ? frontLift : frontLift * 0.4) : 0; rr(lx - 2.5, -9 - up, 5, 9, 2); ctx.fill(); }
    // 身體
    ctx.fillStyle = '#15161c'; ctx.beginPath(); ctx.ellipse(0, -16, 24, 12.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2f2ee';
    if (spotted) {
      for (const [a, b, c, d] of [[-14, -24, 6, 2.2], [-2, -26, 7, 2.2], [10, -24, 6, 2.2], [-10, -17, 5, 2], [4, -16, 5, 2], [-18, -12, 3, 2]]) { ctx.beginPath(); ctx.ellipse(a, b, c, d, -0.15, 0, 7); ctx.fill(); }
    } else {
      ctx.beginPath(); ctx.moveTo(22, -27); ctx.quadraticCurveTo(4, -32, -22, -22); ctx.quadraticCurveTo(2, -27, 20, -24); ctx.fill();
      ctx.beginPath(); ctx.moveTo(18, -26); ctx.quadraticCurveTo(0, -22, -22, -16); ctx.quadraticCurveTo(0, -19, 16, -23); ctx.fill();
    }
    // 頭
    ctx.save(); ctx.translate(24, -18 + headDown); ctx.rotate(headDown ? 0.5 : 0);
    ctx.fillStyle = '#15161c'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 8.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(4, -3); ctx.quadraticCurveTo(16, 1, 13, 5); ctx.lineTo(4, 6); ctx.fill();
    ctx.fillStyle = '#f2f2ee'; ctx.beginPath(); ctx.moveTo(3, -8); ctx.quadraticCurveTo(10, -2, 13, 2); ctx.lineTo(11, 3); ctx.quadraticCurveTo(7, -2, 1, -6); ctx.fill();
    ctx.fillStyle = '#ff9fb2'; ctx.beginPath(); ctx.arc(13.5, 4, 1.8, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(5, -2, 1.9, 0, 7); ctx.fill();
    ctx.fillStyle = '#15161c'; ctx.beginPath(); ctx.ellipse(-3, -8, 3, 4, -0.3, 0, 7); ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  function foeDraw(f, s) {
    // 擠在一起的一群：後面的畫高一點、小一點，看起來在後面
    const rank = f.state === 'come' || f.state === 'wait' ? s.foes.filter((g) => g !== f && !g.fly && (g.state === 'come' || g.state === 'wait') && g.side === f.side && Math.abs(g.x) < Math.abs(f.x) && Math.abs(f.x) - Math.abs(g.x) < 1.1).length : 0;
    const behind = rank > 0;
    const K = KIND[f.kind], size = U * 1.25 * SP * Math.pow(0.86, rank);
    let x = f.x, y = (0.62 + rank * 0.5) * SP, flip = f.side < 0, rot = 0;
    const walking = f.state === 'come' && f.pause <= 0;
    if (walking) y += Math.abs(Math.sin(f.t * 9)) * 0.12;
    if (f.state === 'flee' || f.state === 'sprayed') { flip = !flip; y += Math.abs(Math.sin(f.t * 14)) * 0.2; }
    if (f.state === 'sprayed') rot = Math.sin(f.t * 20) * 0.2;
    emoji(K.ico, sx(x), sy(y), size, flip, rot);
    if (f.state === 'sprayed') { ctx.strokeStyle = 'rgba(160,220,80,.8)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); const bx = sx(x) + (i - 1) * U * 0.3; for (let j = 0; j < 8; j++) ctx.lineTo(bx + Math.sin(time * 8 + j + i) * 3, sy(y + 0.6) - j * 4); ctx.stroke(); } }
    if (f.state === 'flee' && f.t % 1 < 0.6) text('💨', sx(x) + f.side * -U * 0.6, sy(0.4), { size: 14 });
    if (f.state !== 'come' && f.state !== 'wait') return;
    // 頭上：還要幾個警告（點點）、嚇不走的畫 🎯
    const need = M.KINDS[f.kind].bold, wmax = M.warnsOf(cg.lv), dots = Math.min(need, wmax), Y = sy(y + 0.95 * SP), dw = Math.max(8, U * 0.26);
    const tw = (dots + (need > wmax ? 1 : 0)) * dw;
    let X0 = sx(x) - tw / 2 + dw / 2;
    for (let i = 0; i < dots; i++) { ctx.fillStyle = i < f.warned ? '#ffb347' : 'rgba(255,255,255,.25)'; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X0 + i * dw, Y, dw * 0.32, 0, 7); ctx.fill(); ctx.stroke(); }
    if (need > wmax) emoji('🎯', X0 + dots * dw, Y, dw * 1.05);
    if (f.pause > 0) text('❗', sx(x) + U * 0.5, sy(y + 0.6), { size: Math.max(14, U * 0.45) });
    if (!behind && (!narrow || Math.abs(f.x) < 5.8)) text(L(K.name), sx(x), sy(-0.32), { size: narrow ? 11 : 12.5, color: '#e8eef5', weight: 600 });
    // 目標框
    if (cg.stage === 'play' && f === M.nearest(s, sideNow())) { ctx.strokeStyle = 'rgba(255,214,90,.85)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(sx(x), sy(y), size * 0.62, size * 0.62, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  }
  function zones(s, lv) {
    // 射程（橘色）和看得到警告的距離（虛線）；有風的時候兩邊不一樣
    for (const side of [-1, 1]) {
      const rs = M.reach(lv, side, 'stream'), rm = M.reach(lv, side, 'mist');
      const x0 = sx(side * 0.6), x1 = sx(side * rs);
      ctx.fillStyle = 'rgba(255,140,60,.22)'; ctx.fillRect(Math.min(x0, x1), GY, Math.abs(x1 - x0), U * 0.5);
      ctx.fillStyle = '#ff9a4d'; ctx.fillRect(x1 - 2, GY - U * 0.1, 4, U * 0.6);
      if (lv.wind) {
        const cloudMark = (cx, cy) => { ctx.fillStyle = 'rgba(205,230,120,.9)'; for (const [dx, dy, r] of [[-6, 1, 5], [0, -3, 6], [6, 1, 5]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 7); ctx.fill(); } };
        if (rm > 0) { const xm = sx(side * rm); ctx.fillStyle = 'rgba(200,230,110,.85)'; ctx.fillRect(xm - 1.5, GY + U * 0.05, 3, U * 0.45); cloudMark(xm, GY + U * 0.8); }
        else { const xm = sx(side * 1.6); cloudMark(xm, GY + U * 0.8); text('✖', xm + 12, GY + U * 0.8, { size: 14, color: '#ff8a7a' }); }
      }
      const xs = sx(side * M.SIGHT);
      ctx.strokeStyle = 'rgba(200,220,255,.35)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xs, GY - U * 2.6); ctx.lineTo(xs, GY + U * 0.5); ctx.stroke(); ctx.setLineDash([]);
      text('👀', xs, GY - U * 2.8, { size: 13 });
    }
    if (!narrow || cg.stage !== 'play') text(T('臭液射程 3 m', 'Spray range 3 m'), sx(0), GY + U * 0.95, { size: narrow ? 11 : 12.5, color: '#ffc08a' });
  }
  function owlDraw(o, s) {
    const T0 = M.CIRCLE;
    let x, y, size = U * 1.3 * SP;
    if (o.state === 'circle') { x = Math.sin(o.t * 1.3) * 3.2; y = 4.4 + Math.cos(o.t * 2.6) * 0.3; }
    else if (o.state === 'dive') { const p = o.t / M.DIVE; x = mix(Math.sin(T0 * 1.3) * 3.2, s.hidden ? -0.9 : 0, p); y = mix(4.4, 0.9, p * p); size *= 1 + p * 0.5; }
    else if (o.state === 'caught') { x = 0; y = 0.9 + Math.min(1.2, s.endT * 1.2); }
    else return;
    // 地上的影子
    const sh = o.state === 'dive' ? 0.5 + o.t / M.DIVE : 0.4;
    ctx.fillStyle = `rgba(0,0,0,${0.22 * sh})`; ctx.beginPath(); ctx.ellipse(sx(x), GY + 3, U * 0.9 * sh, U * 0.2 * sh, 0, 0, 7); ctx.fill();
    const glow = ctx.createRadialGradient(sx(x), sy(y), size * 0.2, sx(x), sy(y), size * 0.75);
    glow.addColorStop(0, 'rgba(255,240,200,.5)'); glow.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx(x), sy(y), size * 0.75, 0, 7); ctx.fill();
    emoji('🦉', sx(x), sy(y), size, o.state === 'circle' && Math.cos(o.t * 1.3) < 0);
    if (o.state === 'circle') {
      const left = 1 - o.t / T0;
      ctx.strokeStyle = left < 0.4 ? '#ff6b5a' : '#ffd36a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx(x), sy(y), size * 0.62, -Math.PI / 2, -Math.PI / 2 + left * 6.283); ctx.stroke();
      if (!s.hidden && cg.stage === 'play') { const pulse = 1 + Math.sin(time * 10) * 0.08; text(T('🕳️ 快躲進洞！', '🕳️ Hide in the den!'), sx(-0.9), GY - U * 2.4, { size: Math.round(clamp(U * 0.5, 14, 24) * pulse), color: '#ffe08a' }); }
    }
  }
  function nest(s) {
    const x = sx(0.95), y = GY + U * 0.55, r = U * 0.42;
    ctx.fillStyle = 'rgba(60,40,26,.9)'; ctx.beginPath(); ctx.ellipse(x, GY + U * 0.35, U * 0.8, U * 0.55, 0, 0, 7); ctx.fill();
    if (s.nest >= 1) { text('✔', x, y, { size: 16, color: '#9fe3b4' }); return; }
    ctx.fillStyle = '#b8ab92'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8 * (1 - s.nest * 0.8) + 2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8d806a'; ctx.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(x, y + i * r * 0.18, r * (1 - Math.abs(i) * 0.15), 1.5, 0, 0, 7); ctx.stroke(); }
    if (cg.stage !== 'fail') text('💤', x + r, y - r * 0.9 - Math.sin(time * 2) * 3, { size: 13 });
  }
  function hud(s, lv) {
    const pad = 10, h = narrow ? 30 : 34, fs = narrow ? 12 : 13.5;
    // 臭液
    const slot = narrow ? 15 : 18, w = (narrow ? 50 : 58) + M.CAP * (slot + 3);
    ctx.fillStyle = 'rgba(8,14,30,.78)'; rr(pad, pad, w, h, 12); ctx.fill();
    text(T('臭液', 'Spray'), pad + 10, pad + h / 2, { size: fs, align: 'left', color: '#d8f0a0' });
    for (let i = 0; i < M.CAP; i++) {
      const cx = pad + (narrow ? 44 : 52) + i * (slot + 3) + slot / 2, cy = pad + h / 2;
      const full = i < s.ammo, avail = i < lv.ammo;
      ctx.fillStyle = full ? '#b9e05a' : avail ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)';
      ctx.beginPath(); ctx.moveTo(cx, cy - slot * 0.5); ctx.quadraticCurveTo(cx + slot * 0.5, cy + slot * 0.05, cx, cy + slot * 0.45); ctx.quadraticCurveTo(cx - slot * 0.5, cy + slot * 0.05, cx, cy - slot * 0.5); ctx.fill();
      if (!avail) { ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; ctx.stroke(); }
    }
    // 第二行：還有幾隻／天亮倒數
    const y2 = pad + h + 6;
    const total = lv.wave.length, handled = s.foes.filter((f) => !['come', 'wait', 'circle', 'dive'].includes(f.state)).length;
    let line = `${T('動物', 'Animals')} ${handled} / ${total}`;
    if (lv.dig) line = `🌙 ${T(`${Math.max(0, Math.ceil(lv.dawn - s.t))} 秒天亮`, `Dawn in ${Math.max(0, Math.ceil(lv.dawn - s.t))} s`)}`;
    ctx.font = `700 ${fs}px ${FONT}`;
    const w2 = Math.max(ctx.measureText(line).width + 20, lv.dig ? (narrow ? 120 : 150) : 0);
    ctx.fillStyle = 'rgba(8,14,30,.78)'; rr(pad, y2, w2, h, 12); ctx.fill();
    text(line, pad + 10, y2 + h / 2, { size: fs, align: 'left', color: lv.dig && lv.dawn - s.t < 12 ? '#ffb27a' : '#e8eef5' });
    if (lv.dig) {
      const y3 = y2 + h + 6, w3 = w2;
      ctx.fillStyle = 'rgba(8,14,30,.78)'; rr(pad, y3, w3, h, 12); ctx.fill();
      text('🐝', pad + 16, y3 + h / 2, { size: fs + 2 });
      const bx = pad + 30, bw = w3 - 42;
      ctx.fillStyle = 'rgba(255,255,255,.15)'; rr(bx, y3 + h / 2 - 5, bw, 10, 5); ctx.fill();
      ctx.fillStyle = '#ffd34d'; rr(bx, y3 + h / 2 - 5, Math.max(4, bw * s.nest), 10, 5); ctx.fill();
    }
    // 風（右上，聲音按鈕下面）
    if (lv.wind) {
      const wx = cw - pad - (narrow ? 86 : 100), wy = 62;
      ctx.fillStyle = 'rgba(8,14,30,.78)'; rr(wx, wy, narrow ? 86 : 100, h, 12); ctx.fill();
      const ox = (time * 30) % 12;
      text(`${T('風', 'Wind')} ${'›'.repeat(3)}`, wx + 10 + ox * 0.3, wy + h / 2, { size: fs, align: 'left', color: '#bfe6ff' });
    }
  }
  function drawGame() {
    const s = cg.s, lv = lvNow();
    const dawn = lv.dawn ? clamp((s.t - (lv.dawn - 14)) / 14, 0, 1) * 0.85 : 0;
    ctx.save();
    if (shake > 0) ctx.translate(rnd(-5, 5) * Math.min(1, shake * 3), rnd(-4, 4) * Math.min(1, shake * 3));
    backdrop(dawn);
    zones(s, lv);
    if (lv.den) den(s.hidden);
    if (lv.dig) nest(s);
    // 臭鼬
    const spotted = lv.skunk === 'spotted';
    let pose = 'idle', p = 0;
    if (s.act && s.busy > 0) {
      const dur = s.act === 'spray' ? M.SPRAY_TIME : M.WARN_TIME; p = 1 - s.busy / dur;
      pose = s.act === 'in' || s.act === 'out' ? 'idle' : s.act;
    } else if (s.digging) pose = 'dig';
    else if (M.nearest(s) && Math.abs(M.nearest(s).x) < M.SIGHT) pose = 'alert';
    const extra = {};
    if (cg.stage === 'fail') {
      if (cg.why === 'bite' || cg.why === 'empty' || cg.why === 'miss') extra.tumble = Math.min(1, s.endT * 2) * 2.6;
      if (cg.why === 'owl') extra.lift = -Math.min(1.2, s.endT * 1.2) * U;
      if (cg.why === 'self') extra.tumble = Math.sin(time * 6) * 0.2;
    }
    if (!s.hidden || cg.stage === 'fail') skunk(s.act === 'in' && s.busy > 0 ? -0.9 * (1 - s.busy / M.HIDE_TIME) : 0, pose, s.digging ? 1 : s.face, p, spotted, extra);
    if (cg.stage === 'fail' && cg.why === 'self') { text('😵', sx(0.4), sy(1.9), { size: 26 }); }
    if (cg.stage === 'fail' && cg.why === 'sting') for (let i = 0; i < 7; i++) emoji('🐝', sx(Math.sin(time * 4 + i) * 1.2), sy(1 + Math.cos(time * 5 + i * 2) * 0.6), U * 0.5);
    for (const f of [...s.foes].sort((a, b) => Math.abs(b.x) - Math.abs(a.x))) if (!f.fly && !String(f.state).startsWith('gone')) foeDraw(f, s);
    drawParts();
    const owl = s.foes.find((f) => f.fly && (f.state === 'circle' || f.state === 'dive' || f.state === 'caught'));
    if (owl) owlDraw(owl, s);
    if (cg.flash > 0) { ctx.fillStyle = `rgba(230,255,170,${cg.flash * 0.9})`; ctx.fillRect(0, 0, cw, ch); }
    ctx.restore();
    hud(s, lv);
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(5,10,24,.45)'; ctx.fillRect(0, 0, cw, ch);
      const pulse = 1 + Math.sin(time * 4) * 0.05;
      text(`${LEVEL_TEXT[lv.id].ico} ${L(LEVEL_TEXT[lv.id].name)}`, cw / 2, ch * 0.36, { size: Math.round(clamp(cw / 22, 18, 30)), color: '#fff3d6' });
      text(T('▶ 點一下開始', '▶ Tap to start'), cw / 2, ch * 0.5, { size: Math.round(clamp(cw / 26, 16, 26) * pulse), color: '#ffc46b' });
    }
    if (cg.stage === 'play' && cg.demo) text(T('👀 隊長示範中', '👀 Captain demo'), cw / 2, ch - 16, { size: 13, color: '#bfe6ff' });
  }

  // ---------- 玩法二：除臭化學實驗室 ----------
  function dogBox() {
    const bw = Math.min(cw * 0.56, ch * 0.95, 430), bh = bw * 0.5;
    return { cx: cw * 0.46, cy: ch * 0.54, bw, bh };
  }
  function molPos(m) {
    const b = dogBox();
    return { x: b.cx + (m.x - 0.5) * b.bw * 0.92, y: b.cy + (m.y - 0.5) * b.bh * 0.92 };
  }
  function eyePos() { const b = dogBox(); return { x: b.cx + b.bw * 0.52 + b.bh * 0.36 * 0.15, y: b.cy - b.bh * 0.4 - b.bh * 0.36 * 0.12 }; }
  function drawDog(w) {
    const b = dogBox(), { cx, cy, bw, bh } = b;
    const bleach = clamp(w.scrubbed.krebaum * 0.25, 0, 0.35);
    const fur = `rgb(${Math.round(mix(196, 236, bleach))},${Math.round(mix(146, 206, bleach))},${Math.round(mix(98, 170, bleach))})`;
    // 尾巴
    ctx.strokeStyle = fur; ctx.lineWidth = bh * 0.12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - bw * 0.46, cy - bh * 0.15); ctx.quadraticCurveTo(cx - bw * 0.62, cy - bh * 0.6 + Math.sin(time * 5) * 6, cx - bw * 0.55, cy - bh * 0.82); ctx.stroke();
    // 腳
    ctx.fillStyle = fur; for (const lx of [-0.34, -0.2, 0.2, 0.34]) { rr(cx + lx * bw - bh * 0.07, cy + bh * 0.2, bh * 0.14, bh * 0.55, bh * 0.06); ctx.fill(); }
    // 身體
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(cx, cy, bw * 0.5, bh * 0.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(cx + bw * 0.05, cy + bh * 0.22, bw * 0.3, bh * 0.2, 0, 0, 7); ctx.fill();
    // 頭
    const hx = cx + bw * 0.52, hy = cy - bh * 0.4, hr = bh * 0.36;
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(hx, hy, hr, hr * 0.9, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + hr * 0.75, hy + hr * 0.25, hr * 0.55, hr * 0.38, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a4f2c'; ctx.beginPath(); ctx.ellipse(hx - hr * 0.55, hy + hr * 0.1, hr * 0.3, hr * 0.7, 0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.arc(hx + hr * 1.18, hy + hr * 0.12, hr * 0.14, 0, 7); ctx.fill();
    const e = eyePos(); const sad = realNow(w) > 30;
    ctx.fillStyle = '#1c120c'; ctx.beginPath(); ctx.arc(e.x, e.y, hr * 0.12, 0, 7); ctx.fill();
    if (sad) { ctx.strokeStyle = '#1c120c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(e.x - hr * 0.2, e.y - hr * 0.28); ctx.lineTo(e.x + hr * 0.15, e.y - hr * 0.2); ctx.stroke(); }
    ctx.strokeStyle = '#1c120c'; ctx.lineWidth = 2; ctx.beginPath();
    if (sad) ctx.arc(hx + hr * 0.95, hy + hr * 0.62, hr * 0.16, Math.PI * 1.15, Math.PI * 1.85); else ctx.arc(hx + hr * 0.95, hy + hr * 0.38, hr * 0.16, 0.2, Math.PI - 0.2);
    ctx.stroke();
    if (wl.eyeT > 0) { ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 3; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(e.x, e.y, hr * 0.45, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  }
  const realNow = (w) => M.realSmell(w);
  function drawMol(m) {
    const p = molPos(m), r = clamp(U * 0.2, 7, 13);
    if (m.type === 'thiol') {
      ctx.strokeStyle = 'rgba(160,220,80,.65)'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let j = 0; j < 6; j++) ctx.lineTo(p.x + Math.sin(time * 6 + j + m.x * 20) * 2.5, p.y - r - j * 3.2); ctx.stroke();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a6a00'; ctx.lineWidth = 1.5; ctx.stroke();
      text('SH', p.x, p.y + 0.5, { size: r * 0.95, color: '#3a2a00', outline: 'rgba(255,240,180,.6)', weight: 800 });
    } else if (m.type === 'ace') {
      ctx.fillStyle = '#9fb3d1'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#4c5f7d'; ctx.lineWidth = 1.5; ctx.stroke();
      text('Ac', p.x, p.y + 0.5, { size: r * 0.95, color: '#1f2c44', outline: 'rgba(230,240,255,.6)', weight: 800 });
    } else {
      ctx.fillStyle = 'rgba(200,255,240,.85)'; ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#4bb59a'; ctx.lineWidth = 1.2; ctx.stroke();
      text('O', p.x, p.y + 0.5, { size: r * 0.85, color: '#16584a', outline: 'rgba(255,255,255,.6)', weight: 800 });
    }
    if (m.p > 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, r + 3, -Math.PI / 2, -Math.PI / 2 + m.p * 6.283); ctx.stroke(); }
  }
  function drawLab() {
    const w = wl.w;
    // 浴室
    ctx.fillStyle = '#20364a'; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
    const tile = Math.max(28, U * 1.1);
    for (let x = 0; x < cw; x += tile) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
    for (let y = 0; y < ch; y += tile) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
    const b = dogBox();
    // 浴缸
    const tx = b.cx - b.bw * 0.7, tw = b.bw * 1.6, ty = b.cy + b.bh * 0.62, th = Math.min(ch - ty - 6, b.bh * 0.75);
    drawDog(w);
    for (const m of w.mols) drawMol(m);
    const tg = ctx.createLinearGradient(0, ty, 0, ty + th); tg.addColorStop(0, '#f4f8fb'); tg.addColorStop(1, '#b9c9d8');
    ctx.fillStyle = tg; rr(tx, ty, tw, th, [8, 8, 30, 30]); ctx.fill();
    ctx.fillStyle = '#dfe8f0'; rr(tx - 6, ty - 4, tw + 12, 12, 6); ctx.fill();
    ctx.fillStyle = '#8fa3b6'; for (const fx of [tx + tw * 0.12, tx + tw * 0.88]) { rr(fx - 8, ty + th - 4, 16, 10, 4); ctx.fill(); }
    // 番茄、泡泡
    if (w.tomato > 0) { ctx.fillStyle = `rgba(226,65,47,${w.tomato * 0.35})`; ctx.beginPath(); ctx.ellipse(b.cx, b.cy, b.bw * 0.5, b.bh * 0.5, 0, 0, 7); ctx.fill(); }
    drawParts((x) => x, (y) => y, 1);
    // 海綿
    if (wl.ptr && wl.agent) emoji('🧽', wl.ptr.x, wl.ptr.y, 30);
    // 臭味計（畫布左上）
    const pad = 10, bw = narrow ? 128 : 160, h = narrow ? 30 : 34;
    for (const [i, lab, v, col] of [[0, T('😷 真的臭', '😷 Real smell'), M.realSmell(w), '#b9e05a'], [1, T('👃 你聞到', '👃 You smell'), M.felt(w), '#ffb347']]) {
      const y = pad + i * (h + 6);
      ctx.fillStyle = 'rgba(8,14,30,.8)'; rr(pad, y, bw + 70, h, 12); ctx.fill();
      text(lab, pad + 10, y + h / 2, { size: narrow ? 12 : 13, align: 'left' });
      const bx = pad + (narrow ? 82 : 96), bl = bw + 70 - (bx - pad) - 12;
      ctx.fillStyle = 'rgba(255,255,255,.14)'; rr(bx, y + h / 2 - 5, bl, 10, 5); ctx.fill();
      ctx.fillStyle = col; rr(bx, y + h / 2 - 5, Math.max(3, bl * v / 100), 10, 5); ctx.fill();
    }
    if (wl.mixRes === 'pop' && wl.popT > 0) text(T('砰！瓶子脹破了！', 'POP! The bottle burst!'), cw / 2, ch * 0.22, { size: 24, color: '#ffe08a' });
  }
  function labTick(dt) {
    stepParts(dt);
    M.washTick(wl.w, dt);
    wl.eyeT = Math.max(0, wl.eyeT - dt); wl.popT = Math.max(0, wl.popT - dt);
    if (wl.sayT > 0) { wl.sayT -= dt; if (wl.sayT <= 0) wl.say = null; }
    if (wl.auto > 0 && wl.agent) {   // 自動刷：沿著身體繞一圈
      wl.auto -= dt;
      const b = dogBox();
      const nx = 0.5 + 0.38 * Math.sin(time * 1.9), ny = 0.5 + 0.34 * Math.sin(time * 3.3 + 0.7);
      const pt = { x: b.cx + (nx - 0.5) * b.bw * 0.92, y: b.cy + (ny - 0.5) * b.bh * 0.92 };
      scrubAt(pt.x, pt.y, 0.02);
      wl.ptr = pt;
    }
    updateLab();
  }
  /** 在螢幕點 (px, py) 刷 amount。 */
  function scrubAt(px, py, amount) {
    const w = wl.w, b = dogBox(), ag = wl.agent; if (!ag) return;
    const e = eyePos();
    if (Math.hypot(px - e.x, py - e.y) < b.bh * 0.22) { if (ag !== 'water' && wl.eyeT <= 0) { wl.eyeT = 1.2; buzz(0.05); wlSay(T('⚠️ <b>小心眼睛！</b>配方和番茄汁都不能碰到眼睛。', '⚠️ <b>Mind the eyes!</b> Keep the recipe and the juice out of them.')); } return; }
    const nx = 0.5 + (px - b.cx) / (b.bw * 0.92), ny = 0.5 + (py - b.cy) / (b.bh * 0.92);
    if (Math.hypot((nx - 0.5) / 0.6, (ny - 0.5) / 0.62) > 1) return;
    const before = { thiol: M.count(w, 'thiol'), ox: M.count(w, 'ox') };
    M.scrub(w, ag, nx, ny, 0.16, amount);
    const col = AGENT[ag].col;
    if (Math.random() < 0.6) puff(px + rnd(-8, 8), py + rnd(-8, 8), rnd(-30, 30), ag === 'krebaum' ? rnd(-40, -10) : rnd(10, 60), ag === 'krebaum' ? 'bubble' : 'drop', ag === 'krebaum' ? rnd(3, 7) : rnd(2, 4), rnd(0.6, 1.2), col);
    const t = M.count(w, 'thiol'), ox = M.count(w, 'ox');
    if (ag === 'water' && t > before.thiol) { tone('triangle', 300, 520, 0.18, 0.08); if (!records.includes('wood')) { unlock('wood'); wlSay(T('<b>越洗越臭！</b>灰色的<b>硫代乙酸酯</b>碰到水，變成黃色的<b>硫醇</b>了。', '<b>It smells worse!</b> The grey <b>thioacetates</b> met water and turned into yellow <b>thiols</b>.'), 4); } }
    if (ox > before.ox) { pop(980, 0.07); }
    if (Math.random() < 0.2) hiss(ag === 'water' ? 1800 : 2600, 1200, 0.1, 0.025);
  }
  function wlSay(html, sec = 3) { wl.say = html; wl.sayT = sec; labKey = ''; updateLab(); }
  function pickAgent(a) {
    ac();
    if (a === 'krebaum' && !wl.mixed) { wl.agent = null; wl.mixing = true; pop(600, 0.08); renderPanel(); return; }
    wl.agent = a; wl.mixing = false; pop(700, 0.08);
    renderPanel();
  }
  function addIngr(k) {
    if (wl.added.includes(k)) wl.added = wl.added.filter((x) => x !== k); else wl.added.push(k);
    pop(wl.added.includes(k) ? 820 : 420, 0.08); wl.mixRes = null; renderPanel();
  }
  function mixIt(lid) {
    ac();
    const r = M.mixResult(wl.added, lid); wl.mixRes = r;
    if (r === 'pop') {
      wl.popT = 2; boomPop(); labDone.pop = 1; save('kidsci-skunkspray-lab', labDone);
      wlSay(T('<b>砰！</b>雙氧水分解會冒出<b>氧氣泡泡</b>，蓋起來氣體跑不出去，瓶子就脹破了。<b>一定要用開口的碗！</b>', '<b>POP!</b> Peroxide breaks down and gives off <b>oxygen bubbles</b>; with a lid on, the gas cannot escape and the bottle bursts. <b>Always use an open bowl!</b>'), 5);
      wl.added = [];
    } else if (r === 'missing') { buzz(); wlSay(T('還少了東西！配方要<b>三樣</b>：雙氧水、小蘇打、洗碗精。', 'Something is missing! The recipe needs <b>all three</b>: peroxide, baking soda and dish soap.')); }
    else {
      wl.mixed = true; wl.mixing = false; wl.agent = 'krebaum'; ding(); labDone.mix = 1; save('kidsci-skunkspray-lab', labDone);
      const b = dogBox(); for (let i = 0; i < 30; i++) puff(b.cx + rnd(-60, 60), b.cy + b.bh * 0.6, rnd(-30, 30), rnd(-80, -20), 'bubble', rnd(3, 8), rnd(0.8, 1.6));
      wlSay(T('<b>配好了！</b>泡泡是雙氧水放出的氧。要<b>馬上用</b>：用手指在小狗身上刷一刷！', '<b>Mixed!</b> The fizz is oxygen from the peroxide. <b>Use it right away</b>: scrub the puppy with your finger!'), 4);
    }
    renderPanel();
  }
  function boomPop() { tone('sine', 200, 50, 0.4, 0.4); hiss(3000, 400, 0.4, 0.3, 0, 'highpass'); vib([60, 30, 120]); shake = 0.4; const b = dogBox(); for (let i = 0; i < 40; i++) puff(cw * 0.5 + rnd(-20, 20), ch * 0.3, rnd(-160, 160), rnd(-200, 40), 'bubble', rnd(3, 9), rnd(0.8, 1.6)); void b; }
  function freshAir() {
    ac(); const w = wl.w, was = M.felt(w); M.freshAir(w); pop(500, 0.08);
    if (w.scrubbed.tomato > 0.3 && was < M.realSmell(w) - 15) { wl.tomatoAir = true; labDone.tomato = 1; save('kidsci-skunkspray-lab', labDone); wlSay(T('<b>臭味又回來了！</b>番茄汁沒有把硫醇變不見，只是番茄味太重，<b>鼻子累了</b>（嗅覺疲勞）。', '<b>The stink is back!</b> Tomato juice did not remove the thiols; its strong smell just <b>tired your nose</b> (olfactory fatigue).'), 5); }
    else wlSay(T('出去透透氣，鼻子恢復了。現在聞到的就是<b>真的臭味</b>。', 'After some fresh air your nose is back to normal. What you smell now is the <b>real smell</b>.'));
    renderPanel();
  }
  function rinse() {
    const w = wl.w; ac();
    if (M.count(w, 'thiol') + M.count(w, 'ace') > 0) return;
    wl.rinsed = true; ding(); setTimeout(ding, 200); vib([30, 40, 30]);
    const b = dogBox(); for (let i = 0; i < 60; i++) puff(b.cx + rnd(-b.bw / 2, b.bw / 2), b.cy - b.bh, rnd(-10, 10), rnd(80, 200), 'drop', rnd(2, 4), rnd(0.6, 1.2), '#7cc8ff');
    for (let i = 0; i < 60; i++) { const a = rnd(0.3, 2.8); puff(b.cx, b.cy, Math.cos(a) * rnd(60, 220), -Math.sin(a) * rnd(100, 260), 'confetti', rnd(4, 7), rnd(1.2, 2.2), ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4'][i % 5]); }
    labDone.clean = 1; save('kidsci-skunkspray-lab', labDone); unlock('krebaum');
    wlSay(T('<b>香噴噴！</b>硫醇被氧化成沒有味道的分子，再用清水沖乾淨。你是<b>除臭化學家</b>！', '<b>Fresh and clean!</b> The thiols were oxidised into odourless molecules and rinsed away. You are a <b>de-stink chemist</b>!'), 6);
    renderPanel();
  }
  function resetLab() { Object.assign(wl, { w: M.washStart(Math.floor(rnd(1, 999))), agent: null, mixed: false, mixing: false, added: [], mixRes: null, tomatoAir: false, rinsed: false, say: null, auto: 0 }); parts.length = 0; renderPanel(); }
  // 實驗室的物理：粒子在螢幕座標裡往下掉（drop 用 vy 正的＝往下）
  function labParts(dt) {
    for (const p of parts) { if (p.kind === 'drop') p.vy += 500 * dt; if (p.kind === 'bubble') p.vy -= 20 * dt; if (p.kind === 'confetti') p.vy += 260 * dt; }
    void dt;
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.why])}<br>${L(FIX[cg.why])}`;
    if (cg.stage === 'win') return cg.demo ? T('看懂了嗎？<b>先警告</b>，警告完還不走才<b>噴</b>。換你試試看！', 'See? <b>Warn first</b>, and <b>spray</b> only if it still keeps coming. Your turn!') : L(CLEAR[lv.id]);
    if (cg.say) return cg.say;
    const owl = M.owlOf(s);
    if (owl && !s.hidden) return T('<b>大鵰鴞在天上！</b>牠聞不到臭味，快按 <b>🕳️ 躲進洞</b>。', '<b>An owl overhead!</b> It cannot smell, so press <b>🕳️ Hide</b>.');
    if (s.hidden) return owl ? T('躲好了……等大鵰鴞撲空。', 'Hidden… wait for the owl to miss.') : T('大鵰鴞走了！按 <b>🕳️ 出洞</b>。', 'The owl has gone! Press <b>🕳️ Come out</b>.');
    const f = M.nearest(s, sideNow());
    if (f) {
      const need = M.nextWarn(s, f.side), wmax = M.warnsOf(cg.lv);
      if (Math.abs(f.x) > M.SIGHT) return T(`${KIND[f.kind].ico} <b>${L(KIND[f.kind].name)}</b>來了，等牠走進<b>👀 虛線</b>就警告。`, `A <b>${L(KIND[f.kind].name).toLowerCase()}</b> ${KIND[f.kind].ico} is coming. Warn it once it crosses the <b>👀 dashed line</b>.`);
      if (need >= 0 && need < wmax) return T(`警告！下一個：<b>${WARN_TEXT[M.WARNS[need]].ico} ${L(WARN_TEXT[M.WARNS[need]].name)}</b>`, `Warn it! Next: <b>${WARN_TEXT[M.WARNS[need]].ico} ${L(WARN_TEXT[M.WARNS[need]].name)}</b>`);
      const r = M.reach(lv, f.side, cg.mode);
      if (Math.abs(f.x) > r) return T('警告都做完了，牠還不走！等牠走進<b>橘色射程</b>……', 'All warnings done and it still comes! Wait for the <b>orange range</b>…');
      return T('<b>就是現在！</b>按 <b>🎯 轉身噴</b>！', '<b>Now!</b> Press <b>🎯 Turn and spray</b>!');
    }
    if (lv.dig && s.nest < 1) return T('沒有動物靠近，<b>按住 🐝 挖</b>黃蜂窩！', 'Nobody is close: <b>hold 🐝 Dig</b> for the wasp nest!');
    return T('安靜的夜晚……豎起耳朵，看看下一個誰會來。', 'A quiet night… listen for who comes next.');
  }
  function labTalk() {
    const w = wl.w;
    if (wl.say) return wl.say;
    if (wl.rinsed) return T('小狗香噴噴！想再玩一次就按 <b>🐶 再來一次</b>。', 'The puppy smells lovely! Press <b>🐶 Again</b> to play once more.');
    if (wl.mixing) return T('調配<b>克雷鮑姆配方</b>（真的要請<b>大人</b>做）：選齊三樣東西，再決定怎麼混。', 'Mix <b>Krebaum’s recipe</b> (in real life a <b>grown-up</b> does this): pick all three things, then choose how to mix.');
    if (!wl.agent) return T('小狗被臭鼬噴到了！<b>黃色的硫醇</b>是臭味，<b>灰色的硫代乙酸酯</b>現在還不太臭。選一樣東西，<b>用手指在小狗身上刷一刷</b>。', 'The puppy got sprayed! The <b>yellow thiols</b> stink, and the <b>grey thioacetates</b> are not very smelly yet. Pick something and <b>scrub the puppy with your finger</b>.');
    if (M.count(w, 'thiol') + M.count(w, 'ace') === 0) return T('<b>臭分子都沒了！</b>最後按 <b>🚿 用清水沖乾淨</b>。', '<b>No stinky molecules left!</b> Finally press <b>🚿 Rinse with water</b>.');
    if (wl.agent === 'tomato') return w.scrubbed.tomato > 0.3 ? T('好像不臭了？按 <b>🚪 出去透透氣再回來聞</b>看看。', 'Does it smell better? Press <b>🚪 Get fresh air and sniff again</b>.') : T('用番茄汁刷一刷……', 'Scrub with tomato juice…');
    if (wl.agent === 'water') return T('用清水刷一刷，看看<b>灰色的分子</b>會怎樣。', 'Scrub with water and watch the <b>grey molecules</b>.');
    return T('刷一刷！<b>硫醇</b>被雙氧水<b>氧化</b>，變成沒有味道的 <b>O</b>。小心別碰到眼睛。', 'Scrub! The peroxide <b>oxidises</b> the <b>thiols</b> into odourless <b>O</b>. Keep away from the eyes.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('臭鼬紀錄卡', 'Skunk record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'spray' ? cg.stage === 'play' || cg.stage === 'ready' : true;
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'spray') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage, wmax = M.warnsOf(cg.lv), dis = cg.demo ? 'disabled' : '';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦨 ${T('開始守護今晚！', 'Start the night!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="warns n${wmax}" role="group" aria-label="${T('警告', 'Warnings')}">${M.WARNS.slice(0, wmax).map((k, i) => `<button type="button" class="pm" id="w-${k}" data-w="${i}" ${dis}><i>${i + 1}</i><span class="big">${WARN_TEXT[k].ico}</span><span>${L(WARN_TEXT[k].name)}</span></button>`).join('')}</div>
          <div class="pad">
            <button class="pm mode" id="mode" type="button" ${dis} aria-label="${T('換噴法', 'Switch spray type')}"><span class="big" id="mode-ico">${cg.mode === 'mist' ? '🌫️' : '💧'}</span><span id="mode-txt">${cg.mode === 'mist' ? T('噴霧 2 格', 'Mist ×2') : T('水柱 1 格', 'Stream ×1')}</span></button>
            <button class="cta spray" id="spray" type="button" ${dis}>🎯 ${T('轉身噴！', 'Turn & spray!')}</button>
            ${lv.den ? `<button class="pm" id="hide" type="button" ${dis}><span class="big">🕳️</span><span id="hide-txt">${cg.s.hidden ? T('出洞', 'Come out') : T('躲進洞', 'Hide')}</span></button>` : '<span></span>'}
          </div>
          ${lv.dig ? `<button class="cta hold dig" id="dig" type="button" ${dis}>🐝 ${T('按住挖黃蜂窩', 'Hold to dig the nest')}</button>` : ''}
          <p class="keys">${T(`鍵盤：1–${wmax} 警告、空白鍵噴、M 換噴法、← → 選邊${lv.den ? '、H 躲洞' : ''}${lv.dig ? '、按住 D 挖' : ''}`, `Keyboard: 1–${wmax} warn, Space spray, M switch spray, ← → choose a side${lv.den ? ', H hide' : ''}${lv.dig ? ', hold D to dig' : ''}`)}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('過關了！', 'Level cleared!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ 先警告再噴（噴之前沒做完警告 ${cg.s.early} 次、噴空 ${cg.s.wasted} 次）　★ 臭液剩 ${lv.par} 格以上（剩 ${cg.s.ammo} 格）`, `★ Clear it　★ Warn before spraying (sprayed early ${cg.s.early}×, missed ${cg.s.wasted}×)　★ Keep ${lv.par}+ units (you kept ${cg.s.ammo})`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：除臭化學實驗室 →', 'Next: the de-stink chemistry lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      $('#spray')?.addEventListener('click', () => doAct('spray'));
      $('#mode')?.addEventListener('click', () => setMode());
      $('#hide')?.addEventListener('click', () => doAct('hide'));
      panel.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => doAct('warn', +b.dataset.w); });
      bindHold($('#dig'), (on) => { cg.dig.btn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      padKey = ''; updatePad();
    } else {
      const w = wl.w, clean = M.count(w, 'thiol') + M.count(w, 'ace') === 0;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="mols" aria-live="polite"><span class="m thiol">SH <b id="n-thiol">${M.count(w, 'thiol')}</b><small>${T('硫醇（臭）', 'Thiols (stink)')}</small></span><span class="m ace">Ac <b id="n-ace">${M.count(w, 'ace')}</b><small>${T('硫代乙酸酯', 'Thioacetates')}</small></span><span class="m ox">O <b id="n-ox">${M.count(w, 'ox')}</b><small>${T('沒味道', 'Odourless')}</small></span></div>
        <fieldset class="pick agents"><legend>${T('用什麼洗？選好再用手指刷小狗', 'Wash with? Pick, then scrub the puppy')}</legend><div class="row">
          ${M.AGENTS.map((a) => `<button type="button" data-ag="${a}" aria-pressed="${wl.agent === a || (a === 'krebaum' && wl.mixing)}"><span class="ico">${AGENT[a].ico}</span>${L(AGENT[a].name)}${a === 'krebaum' && !wl.mixed ? `<small>${T('先調配', 'Mix first')}</small>` : ''}</button>`).join('')}</div></fieldset>
        ${wl.mixing ? `<div class="mixer"><p class="warnbox">⚠️ ${T('真的配方要請<b>大人</b>調：會刺激眼睛、讓毛變淡，要開著碗、做好馬上用。', 'A <b>grown-up</b> mixes the real recipe: it stings eyes and can lighten fur, so use an open bowl and use it at once.')}</p>
            <div class="row ingr">${M.RECIPE.map((k) => `<button type="button" data-in="${k}" aria-pressed="${wl.added.includes(k)}"><span class="ico">${INGR[k].ico}</span>${L(INGR[k].name)}</button>`).join('')}</div>
            <div class="two"><button type="button" class="ghost wide" id="lid">🔒 ${T('裝進瓶子蓋緊搖一搖', 'Seal it in a bottle and shake')}</button><button type="button" class="cta next" id="bowl">🥣 ${T('開著碗輕輕攪', 'Stir gently in an open bowl')}</button></div></div>` : ''}
        ${wl.agent ? `<button class="ghost wide" id="autoscrub" type="button">🧽 ${T('自動刷一刷', 'Scrub for me')}</button>` : ''}
        <button class="ghost wide" id="air" type="button">🚪 ${T('出去透透氣再回來聞', 'Get fresh air and sniff again')}</button>
        ${clean && !wl.rinsed ? `<button class="cta next" id="rinse" type="button">🚿 ${T('最後用清水沖乾淨', 'Finally, rinse with water')}</button>` : ''}
        ${wl.rinsed ? `<div class="badge"><span class="big">🧪</span><b>${T('除臭化學家', 'De-stink chemist')}</b><span>${T('小狗香噴噴！', 'One fresh puppy!')}</span></div>
          <p class="fact">🎧 ${T(`想聽臭鼬更多的祕密？<a href="${C.podcast.url}">${C.podcast.ep}〈${L(C.podcast.title)}〉</a>`, `More skunk secrets: <a href="${C.podcast.url}">${C.podcast.ep} “${L(C.podcast.title)}”</a>`)}</p>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${wl.tomatoAir || labDone.tomato ? 'done' : ''}">${T('🍅 試試番茄汁，再出去透透氣聞聞看', '🍅 Try tomato juice, then sniff after fresh air')}</li>
          <li class="${records.includes('wood') ? 'done' : ''}">${T('🚿 用清水洗，發現越洗越臭', '🚿 Wash with water and find it smells worse')}</li>
          <li class="${wl.mixed || labDone.mix ? 'done' : ''}">${T('🧪 調配克雷鮑姆配方（開口的碗）', '🧪 Mix Krebaum’s recipe (open bowl)')}</li>
          <li class="${wl.rinsed || labDone.clean ? 'done' : ''}">${T('✨ 把臭分子清光，再用清水沖乾淨', '✨ Clear every stinky molecule, then rinse')}</li>
        </ul>
        <button class="ghost" id="relab" type="button">🐶 ${T('再來一次（小狗又被噴了）', 'Again (the puppy got sprayed again)')}</button>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-ag]').forEach((b) => { b.onclick = () => pickAgent(b.dataset.ag); });
      panel.querySelectorAll('[data-in]').forEach((b) => { b.onclick = () => addIngr(b.dataset.in); });
      $('#lid')?.addEventListener('click', () => mixIt(true));
      $('#bowl')?.addEventListener('click', () => mixIt(false));
      $('#autoscrub')?.addEventListener('click', () => { ac(); wl.auto = 2.5; });
      $('#air')?.addEventListener('click', freshAir);
      $('#rinse')?.addEventListener('click', rinse);
      $('#relab')?.addEventListener('click', resetLab);
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let padKey = '', labKey = '';
  function updatePad() {
    if (tab !== 'spray' || !$('#talk')) return;
    const s = cg.s, talk = gameTalk(), side = sideNow(), need = side ? M.nextWarn(s, side) : -1;
    const f = M.nearest(s, side), r = f ? M.reach(lvNow(), f.side, cg.mode) : 0;
    const hot = !!f && need >= M.warnsOf(cg.lv);
    const inRange = !!f && Math.abs(f.x) <= r;
    const key = `${talk}|${need}|${inRange}|${s.busy > 0}|${s.hidden}|${cg.mode}|${cg.stage}|${lang}|${!!M.owlOf(s)}`;
    if (key === padKey) return; padKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    document.querySelectorAll('[data-w]').forEach((b) => { b.classList.toggle('alert', +b.dataset.w === need && !s.hidden); b.classList.toggle('wait', s.busy > 0); });
    $('#spray')?.classList.toggle('alert', !!(hot && inRange && !s.hidden));
    $('#spray')?.classList.toggle('wait', s.busy > 0 || s.hidden);
    const mi = $('#mode-ico'); if (mi) { mi.textContent = cg.mode === 'mist' ? '🌫️' : '💧'; $('#mode-txt').textContent = cg.mode === 'mist' ? T('噴霧 2 格', 'Mist ×2') : T('水柱 1 格', 'Stream ×1'); }
    const ht = $('#hide-txt'); if (ht) { ht.textContent = s.hidden ? T('出洞', 'Come out') : T('躲進洞', 'Hide'); $('#hide').classList.toggle('alert', !!M.owlOf(s) !== s.hidden); }
    canvas?.setAttribute('aria-label', T(`夜晚的後院。${L(LEVEL_TEXT[lvNow().id].name)}：臭液剩 ${s.ammo} 格${f ? `，${L(KIND[f.kind].name)}在 ${Math.abs(f.x).toFixed(1)} 公尺外` : ''}。`, `A backyard at night. ${L(LEVEL_TEXT[lvNow().id].name)}: ${s.ammo} units of spray left${f ? `, a ${L(KIND[f.kind].name).toLowerCase()} ${Math.abs(f.x).toFixed(1)} m away` : ''}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const w = wl.w, talk = labTalk();
    const key = `${talk}|${M.count(w, 'thiol')}|${M.count(w, 'ace')}|${M.count(w, 'ox')}|${lang}`;
    if (key === labKey) return; labKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#n-thiol') && ($('#n-thiol').textContent = M.count(w, 'thiol'));
    $('#n-ace') && ($('#n-ace').textContent = M.count(w, 'ace'));
    $('#n-ox') && ($('#n-ox').textContent = M.count(w, 'ox'));
    const clean = M.count(w, 'thiol') + M.count(w, 'ace') === 0;
    if (clean && !wl.rinsed && !$('#rinse')) renderPanel();
    canvas?.setAttribute('aria-label', T(`浴缸裡被噴到的小狗：硫醇 ${M.count(w, 'thiol')} 個、硫代乙酸酯 ${M.count(w, 'ace')} 個、沒味道的 ${M.count(w, 'ox')} 個。`, `A sprayed puppy in the bath: ${M.count(w, 'thiol')} thiols, ${M.count(w, 'ace')} thioacetates, ${M.count(w, 'ox')} odourless molecules.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; wl.ptr = null;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = 'none';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('穿著晚禮服的生化戰術家', 'The chemical tactician in evening dress')}</p>
          <h1>${T('臭鼬<em>警告大作戰</em>', 'Skunk: <em>warn first, spray last!</em>')}</h1>
          <p class="sub">${T('臭鼬的臭液很珍貴，噴完要好幾天才補滿。所以牠會先跺腳、豎尾巴、假衝刺警告你，真的不走才轉身噴！', 'A skunk’s spray is precious and takes days to refill, so it stamps, raises its tail and fakes a charge first, and only turns to spray if you still will not leave!')}</p>
          <p class="safety" role="note">⚠️ ${T('看到臭鼬要<b>慢慢走開、保持距離</b>，不要逗牠，也不要摸野生動物。除臭配方要<b>請大人</b>調。', 'If you see a skunk, <b>back away slowly and keep your distance</b>. Never tease it or touch wild animals. A <b>grown-up</b> should mix the de-stink recipe.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="spray" aria-selected="${tab === 'spray'}"><span class="n">1</span><span class="t">🦨 ${T('先警告，再噴', 'Warn first, spray last')}<small>${T('警告順序、射程、風向', 'Warnings, range and wind')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🧪 ${T('除臭實驗室', 'De-stink lab')}<small>${T('番茄汁、清水、雙氧水', 'Tomato, water or peroxide')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('臭鼬的三個祕密', 'Three skunk secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🎯</div><h3>${T('屁股上的噴嘴', 'Nozzles under the tail')}</h3><p>${T('臭鼬尾巴下面有兩個臭腺，各有一個小噴嘴，可以<b>瞄準</b>：看得到對手就噴<b>水柱</b>，對付好幾個或看不到的就噴一團<b>霧</b>，大約噴 <b>3 公尺</b>遠。噴完要好幾天才補滿，所以牠先用黑白分明的身體<b>警告</b>。', 'A skunk has two scent glands under its tail, each with a little nozzle it can <b>aim</b>: a <b>stream</b> at a target it can see, a <b>mist</b> at several or unseen pursuers, reaching about <b>3 metres</b>. Refilling takes days, so it <b>warns</b> first with its bold black-and-white body.')}</p></article>
            <article><div class="ico">🤸</div><h3>${T('先警告', 'Warnings first')}</h3><p>${T('條紋臭鼬會<b>跺腳</b>、<b>豎起尾巴</b>、往前<b>假衝刺</b>；小小的<b>斑臭鼬</b>還會用前腳<b>倒立</b>，讓自己看起來更大。大鵰鴞的鼻子很弱，臭液擋不住牠。', 'Striped skunks <b>stamp</b>, <b>raise their tails</b> and make <b>fake charges</b>; little <b>spotted skunks</b> even do a <b>handstand</b> on their front feet to look bigger. Great horned owls have a weak sense of smell, so spray does not stop them.')}</p></article>
            <article><div class="ico">🧪</div><h3>${T('臭味的化學', 'The chemistry of the stink')}</h3><p>${T('臭味來自含硫的<b>硫醇</b>。另一種<b>硫代乙酸酯</b>碰到水會慢慢變成硫醇，所以越洗越臭。<b>雙氧水＋小蘇打＋洗碗精</b>能把硫醇<b>氧化</b>；番茄汁只是讓鼻子累了。', 'The stink comes from sulfur-containing <b>thiols</b>. <b>Thioacetates</b> slowly turn into thiols in water, so washing can make it worse. <b>Peroxide, baking soda and dish soap</b> <b>oxidise</b> the thiols; tomato juice only tires your nose.')}</p></article>
          </div>
          <p class="more">${T('2023 年，科學家用 DNA 分析奧勒岡森林裡西方斑臭鼬的大便，發現夏天的乾季有 75% 吃了黃蜂；研究人員猜，牠們是趁晚上黃蜂睡覺時去挖蜂窩的。', 'In 2023 scientists used DNA to study western spotted skunk scats from an Oregon forest and found wasps in 75% from the summer dry season; the researchers think the skunks dig up nests at night while the wasps sleep.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：屁股上的「狙擊槍」、硫醇和硫代乙酸酯、克雷鮑姆配方、斑臭鼬的倒立，還有愛吃黃蜂的西方斑臭鼬。', 'This experiment game goes with this episode of Science Good Listen: the “sniper rifle” under the tail, thiols and thioacetates, Krebaum’s recipe, the spotted skunk’s handstand and the wasp-loving western spotted skunk.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); padKey = ''; labKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let drag = null;
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'spray') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play') pickSide(px < cw / 2 ? -1 : 1);
        return;
      }
      ac(); drag = { x: px, y: py }; wl.ptr = { x: px, y: py };
      if (!wl.agent) { wlSay(wl.mixing ? T('先把配方調好！', 'Finish mixing the recipe first!') : T('先在右邊選一樣東西：🍅、🚿 或 🧪。', 'First pick something: 🍅, 🚿 or 🧪.'), 2); return; }
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
    };
    canvas.onpointermove = (e) => {
      if (tab !== 'lab') return;
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      wl.ptr = { x: px, y: py };
      if (drag && wl.agent) { const d = Math.hypot(px - drag.x, py - drag.y); if (d > 2) { scrubAt(px, py, Math.min(0.08, d / dogBox().bw)); drag = { x: px, y: py }; } }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
    canvas.onpointerleave = () => { if (!drag) wl.ptr = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .pick, .mixer, .links')) return;
    if (tab !== 'spray') return;
    if (cg.stage === 'play' && !cg.demo) {
      if (t.closest && t.closest('.pad, .warns') && (e.key === ' ' || e.key === 'Enter')) return;
      const n = +e.key;
      if (n >= 1 && n <= M.warnsOf(cg.lv)) { if (!e.repeat) doAct('warn', n - 1); e.preventDefault(); }
      else if (e.key === ' ') { if (!e.repeat) doAct('spray'); e.preventDefault(); }
      else if (e.key === 'm' || e.key === 'M') { setMode(); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { pickSide(-1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { pickSide(1); e.preventDefault(); }
      else if (e.key === 'h' || e.key === 'H' || e.key === 'ArrowDown') { if (!e.repeat) doAct('hide'); e.preventDefault(); }
      else if (e.key === 'd' || e.key === 'D') { cg.dig.key = true; e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (e.key === 'd' || e.key === 'D') cg.dig.key = false; });
  window.addEventListener('blur', () => { cg.dig = { btn: false, key: false }; });

  function frame(now) {
    let dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt); cg.flash = Math.max(0, cg.flash - dt);
      if (cg.slow > 0) { cg.slow -= dt; dt *= 0.35; }
      if (tab === 'spray') { stepGame(dt); fit(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawGame(); }
      else { labParts(dt); labTick(dt); fit(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawLab(); }
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__skunkspray = { cg, wl, M, startGame, retry, demo, selectLevel, setTab, doAct, setMode, pickSide, pickAgent, addIngr, mixIt, freshAir, rinse, resetLab, scrubAt, play(i) { if (i !== undefined) { cg.lv = i; } if (cg.stage === 'play') resetGame(); resetGame(); cg.auto = true; startGame(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
