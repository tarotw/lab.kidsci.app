'use strict';
// 負子蟾的河底埋伏——當一隻像枯葉的負子蟾，用星星手指感覺水流，抓準時機「咕嚕」一口把小魚小蝦吸進嘴裡；
// 後面加上漂來的葉子、會盯著你的鳥、水中翻滾把卵排到背上、背著寶寶 16 週，最後重現 2026 年 UCLA 的指尖實驗（河底埋伏）。
// 再到背上育兒研究站：育兒口袋、破背而出、公蟾的喀喀聲、枯葉找找看（研究站）。規則和數字來自 pipaback-model.js。
(() => {
  const C = window.CONFIG, M = window.PipabackModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'game';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    ambush: { ico: '🌿', name: ['河底埋伏', 'Riverbed ambush'], short: ['埋伏', 'Ambush'] },
    leaf: { ico: '🍂', name: ['是魚還是葉子？', 'Fish or leaf?'], short: ['葉子', 'Leaves'] },
    still: { ico: '🦩', name: ['鳥在看，不要動！', 'Freeze, a bird is watching!'], short: ['不要動', 'Freeze'] },
    brood: { ico: '🎒', name: ['翻滾舞和背上的寶寶', 'Somersaults and a backful of babies'], short: ['背寶寶', 'Babies'] },
    ucla: { ico: '🔬', name: ['2026 UCLA 指尖實驗', '2026 UCLA fingertip test'], short: ['指尖實驗', 'Fingertips'] },
  };
  const READY = {
    ambush: ['你是一隻<b>負子蟾</b>，扁扁的，像一片泡爛的枯葉，趴在混濁的河底。眼睛很小、看不清楚，可是<b>手指尖是星星形狀的感應器</b>！小魚小蝦碰到星星手指、<b>游到橘色虛線裡</b>，再按<b>「咕嚕」</b>：張大嘴，連水帶魚一起吸進去。太早按會撲空、把魚嚇跑。吃到 5 隻就過關！', 'You are a <b>Surinam toad</b>: flat as a soggy dead leaf, lying on a murky riverbed. Your eyes are tiny and weak, but <b>your fingertips are star-shaped sensors</b>! When a fish or shrimp touches your star fingers and <b>swims inside the orange dashed line</b>, press <b>“Gulp”</b>: open wide and suck in the water and the prey together. Too early and you miss and scare it away. Eat 5 to clear the level!'],
    leaf: ['河水會帶來<b>枯葉</b>，還有<b>吞不下的大魚</b>。牠們也會碰到手指！看手指的感覺：<b>抖抖抖的黃色火花＝活的小魚小蝦</b>；<b>慢慢滑過的藍色光＝葉子</b>；<b>紅色重重的＝大魚，吞不下</b>。吃錯會浪費體力。', 'The river carries <b>dead leaves</b> and <b>fish too big to swallow</b>. They touch your fingers too! Read the feeling: <b>jittery yellow sparks = a live fish or shrimp</b>; <b>a smooth blue glow = a leaf</b>; <b>a heavy red throb = a big fish you cannot swallow</b>. Gulping the wrong thing wastes energy.'],
    still: ['小心，上面有<b>鳥</b>在找東西吃！看到<b>⚠️ 影子</b>就準備；鳥<b>👁️ 盯著看</b>的時候，<b>一動也不要動</b>，牠就以為你是一片枯葉。這時候小蝦游過來也要忍住！', 'Careful: a <b>bird</b> is hunting above! When you see <b>⚠️ its shadow</b>, get ready; while it <b>👁️ stares</b>, <b>do not move at all</b> and it will think you are a dead leaf. Even if a shrimp swims right past, hold still!'],
    brood: ['該生寶寶了！爸爸抱住媽媽，在水裡<b>翻跟斗</b>。翻到<b>最上面、肚子朝上</b>的時候（橘色那一段）按<b>「放卵」</b>，卵就落到媽媽背上。翻完 10 圈，至少要有 4 顆卵。然後<b>背著寶寶 16 週</b>：一邊抓東西吃、一邊躲鳥，背寶寶很耗體力！', 'Time for babies! The father hugs the mother and they <b>somersault</b> through the water. When you reach <b>the top, belly up</b> (the orange part), press <b>“Lay egg”</b> so an egg lands on the mother’s back. After 10 loops you need at least 4 eggs. Then <b>carry the babies for 16 weeks</b>: keep eating and hide from the bird. Carrying babies takes a lot of energy!'],
    ucla: ['真實實驗！2026 年，美國 UCLA 的科學家用藥把負子蟾身體兩側感覺水波的<b>「側線」暫時關掉</b>，水又很暗，牠還是抓得到魚。現在<b>看不到魚、也沒有水波圈</b>，只能靠<b>星星手指</b>：抖抖的黃色火花才咕嚕，藍色的是葉子！', 'A real experiment! In 2026 scientists at UCLA in the US used a chemical to <b>switch off the “lateral line”</b> (the water-wave sensors along the toad’s sides) for a while, in dim water, and the toads still caught fish. Now you <b>cannot see the fish and there are no ripple rings</b>; only your <b>star fingers</b> can tell you. Gulp on jittery yellow sparks; blue is a leaf!'],
  };
  const FAIL = {
    hungry: ['<b>肚子餓扁了！</b>負子蟾累得趴平，一動也動不了。', '<b>Too hungry!</b> The toad flops flat, too tired to move.'],
    spotted: ['<b>被發現了！</b>鳥看到「枯葉」在動，嘴巴一啄，負子蟾嚇得一溜煙逃走，這次的晚餐泡湯了。', '<b>Spotted!</b> The bird saw the “dead leaf” move and jabbed with its beak. The toad zoomed away in a fright, and dinner is off.'],
    eggs: ['<b>卵都漂走了！</b>沒在最上面放卵，卵就落到泥巴裡，沒有黏在媽媽背上。', '<b>The eggs drifted away!</b> Eggs released away from the top fell into the mud instead of sticking to the mother’s back.'],
  };
  const REC = {
    star: { ico: '⭐', name: ['星星手指', 'Star fingers'], text: ['負子蟾每根手指的尖端分岔成像<b>星星</b>一樣的小瓣，所以又叫「星指蟾」。牠在混濁的河底埋伏，小魚小蝦一碰到手指，牠就張嘴一吸。', 'Each fingertip of a Surinam toad splits into little lobes like a <b>star</b>, which is why it is also called the star-fingered toad. It waits in ambush on the murky riverbed, and when prey brushes its fingers it opens wide and sucks it in.'], how: ['過第 1 關', 'Clear level 1'], date: ['手指', 'Fingers'] },
    copeia: { ico: '🎥', name: ['抓魚成功的祕密', 'Why catches fail'], text: ['2017 年，科學家用<b>高速攝影</b>拍負子蟾抓魚：成功 48 次、失敗 25 次。失敗的時候，<b>魚比較大</b>，而且<b>開始張嘴時魚離嘴巴比較遠</b>。所以要等近一點、別貪大魚！', 'In 2017 scientists filmed Surinam toads catching fish with a <b>high-speed camera</b>: 48 successes and 25 failures. The failures came with <b>bigger fish</b> and with fish <b>farther from the mouth when it started to open</b>. So wait until prey is close, and skip the giants!'], how: ['過第 2 關', 'Clear level 2'], date: ['2017', '2017'] },
    still: { ico: '🍂', name: ['一動也不動', 'Perfectly still'], text: ['負子蟾是<b>埋伏型的獵人</b>：身體扁扁的、有皺褶和小突起，顏色像泡爛的枯葉，趴著不動等獵物上門。', 'The Surinam toad is an <b>ambush hunter</b>: flat, wrinkled and bumpy, coloured like a soggy dead leaf, it lies still and lets prey come to it.'], how: ['過第 3 關', 'Clear level 3'], date: ['埋伏', 'Ambush'] },
    brood: { ico: '🎒', name: ['翻滾舞和背上的家', 'Somersaults and a home on the back'], text: ['爸爸抱住媽媽在水裡一圈一圈<b>翻跟斗</b>，在最上面時媽媽放出卵，爸爸讓卵受精，卵落到媽媽背上。背上的皮膚長厚，把每顆卵包進自己的<b>小口袋</b>。', 'The father hugs the mother and they <b>somersault</b> again and again; at the top of each loop she releases eggs, he fertilises them and they settle on her back. Her skin thickens around each egg, giving every one its own <b>little pocket</b>.'], how: ['過第 4 關', 'Clear level 4'], date: ['育兒', 'Brood'] },
    fovea: { ico: '🔬', name: ['指尖的「中央窩」', 'A fovea in the fingertips'], text: ['2026 年 UCLA 研究：負子蟾的指尖小瓣只佔前腳皮膚的 <b>8%</b>，卻有前腳 <b>60%</b> 的觸覺神經，敏感得像人的指尖。把側線暫時關掉，牠們大部分還是抓得到魚！', 'A 2026 UCLA study: the toad’s fingertip lobes cover only <b>8%</b> of its front-leg skin but hold <b>60%</b> of the touch nerves, about as sensitive as human fingertips. With the lateral line switched off, the toads still caught fish most of the time!'], how: ['過第 5 關', 'Clear level 5'], date: ['2026', '2026'] },
    notongue: { ico: '👄', name: ['沒有舌頭', 'No tongue'], text: ['很多青蛙用黏黏的舌頭捉蟲，負子蟾卻<b>沒有舌頭</b>！牠一下子把嘴巴撐大，連水帶獵物一起<b>吸進去</b>（吸入式進食），手指幫忙擋住、撥進嘴裡。', 'Many frogs catch bugs with a sticky tongue, but the Surinam toad has <b>no tongue</b>! It suddenly expands its mouth and <b>sucks in</b> water and prey together (suction feeding), while its fingers block the escape and help scoop.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['吸', 'Suction'] },
    pocket: { ico: '🍯', name: ['育兒口袋', 'Brood pockets'], text: ['卵黏在媽媽背上，皮膚長厚把卵包起來，變成像<b>蜂巢</b>一樣的小房間，上面還有蓋子。背上的空間有限，所以負子蟾的卵比把卵產在水裡的青蛙少，可是每一顆都被<b>背著保護</b>好幾個月。', 'The eggs stick to the mother’s back and her skin thickens around them into <b>honeycomb</b>-like rooms with little lids. Back space is limited, so she has far fewer eggs than frogs that lay in water, but every one is <b>carried and protected</b> for months.'], how: ['研究站：育兒口袋', 'Lab: brood pockets'], date: ['空間', 'Space'] },
    burst: { ico: '🐸', name: ['破背而出', 'Bursting out'], text: ['大約 <b>12–20 週</b>（三到五個月）後，小負子蟾從媽媽背上的口袋鑽出來。牠們不是沒有小時候：有尾巴的<b>幼生</b>在口袋裡長大、長腳、變成小蟾蜍，所以水裡看不到游來游去的蝌蚪。', 'After about <b>12–20 weeks</b> (three to five months) the young toads wriggle out of the pockets on their mother’s back. They do have a baby stage: tailed <b>larvae</b> grow inside the pockets, sprout legs and change into toadlets, so you never see swimming tadpoles.'], how: ['研究站：破背而出', 'Lab: bursting out'], date: ['12–20 週', '12–20 wk'] },
    click: { ico: '🥁', name: ['喀喀情歌', 'Click love song'], text: ['負子蟾沒有一般青蛙那樣的鳴囊和聲帶，<b>公蟾在水裡發出「喀、喀、喀」</b>的聲音找女朋友；常見的說法是牠快速敲動喉嚨裡的<b>舌骨</b>。聲音在水裡傳得很好！', 'Surinam toads do not croak like most frogs. <b>Males make “click, click, click” sounds underwater</b> to attract females; the usual explanation is that they snap the <b>hyoid bone</b> in the throat. Sound travels well in water!'], how: ['研究站：喀喀情歌', 'Lab: click song'], date: ['聲音', 'Sound'] },
    hide: { ico: '🕵️', name: ['枯葉隱身術', 'Dead-leaf disguise'], text: ['扁扁的身體、三角形的頭、棕色的斑紋，趴在落葉堆裡幾乎找不到。偽裝讓牠<b>躲過天敵</b>，也讓獵物<b>不知道危險</b>。', 'A flat body, a triangular head and brown blotches make it almost impossible to spot among fallen leaves. The disguise helps it <b>hide from predators</b> and keeps prey <b>unaware of danger</b>.'], how: ['研究站：枯葉找找看', 'Lab: spot the toad'], date: ['偽裝', 'Disguise'] },
  };
  const ST_TEXT = {
    pocket: { ico: '🍯', name: ['育兒口袋', 'Brood pockets'] },
    burst: { ico: '🐸', name: ['破背而出', 'Bursting out'] },
    click: { ico: '🥁', name: ['喀喀情歌', 'Click song'] },
    hide: { ico: '🕵️', name: ['枯葉找找看', 'Spot the toad'] },
  };
  const STATIONS = ['pocket', 'burst', 'click', 'hide'];
  const STAGE_TEXT = { egg: ['卵', 'Egg'], embryo: ['胚胎', 'Embryo'], larva: ['幼生（有尾巴）', 'Larva (with a tail)'], meta: ['變態：長腳、尾巴縮', 'Metamorphosis: legs grow, tail shrinks'], froglet: ['小蟾蜍', 'Toadlet'] };
  const CARD_OF = { pocket: 'pocket', burst: 'burst', click: 'click', hide: 'hide' };

  // ---------- 狀態 ----------
  let records = load('kidsci-pipaback-records', []).filter((k) => REC[k]);
  let best = obj(load('kidsci-pipaback-stars', {}));
  let labDone = obj(load('kidsci-pipaback-lab', {}));
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, pend: { strike: false, tap: false }, sucks: [], eggFx: [], pressT: 0 };
  const POCKET_CELLS = 14;
  const rs = { st: 'pocket', eggs: 0, skin: 0, holding: false, swimT: -1, lost: 0, swimOk: false, momQ: null, week: 0, ff: false, burstQ: null, round: 0, listenT: -1, heard: false, taps: [], tapT: 0, clickRes: null, flashT: 0, hide: M.hideScene(Math.floor(Math.random() * 1e9)), misses: [] };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-pipaback-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6; audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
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
  function hiss(f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const gulpSnd = () => { hiss(300, 1400, 0.16, 0.14); tone('sine', 180, 60, 0.22, 0.22); };
  const slurp = () => { tone('sine', 300, 900, 0.12, 0.1); setTimeout(() => tone('sine', 500, 1100, 0.1, 0.08), 90); };
  const plop = () => tone('sine', 700, 200, 0.14, 0.12);
  const spit = () => { hiss(2500, 900, 0.18, 0.1); tone('square', 260, 160, 0.12, 0.04); };
  const click = (f = 2600) => { hiss(f, f * 0.8, 0.03, 0.32); tone('square', 1800, 900, 0.025, 0.06); };
  const birdCall = () => { tone('sawtooth', 900, 600, 0.18, 0.05); tone('sawtooth', 820, 520, 0.2, 0.05, 0.22); };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 460;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,14,24,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(8,14,24,.72)' } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; const w = ctx.measureText(str).width + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(str, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    while (box.children.length > 2) box.firstChild.remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 110, cw - 110)}px`; el.style.top = `${clamp(py, 96, Math.max(96, ch - 50)) + box.children.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  // 粒子（螢幕座標）：彩帶、泡泡、泥沙、小蟾蜍
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'bubble') { p.vx *= 1 - dt; p.vy -= 30 * dt; } else if (p.kind === 'mud') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 10; } else if (p.kind === 'baby') { p.vx *= 1 - dt * 0.8; p.vy *= 1 - dt * 0.8; p.vy -= 20 * dt; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'bubble') { ctx.globalAlpha = 0.7 * a; ctx.strokeStyle = '#dff6ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'mud') { ctx.globalAlpha = 0.35 * a; ctx.fillStyle = p.col || '#8a7250'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'leafbit') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = a; leafShape(p.r, '#8a5a2a'); ctx.restore(); }
      else if (p.kind === 'baby') { ctx.save(); ctx.globalAlpha = Math.min(1, a * 2); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2); babyToad(p.r); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function bubbles(x, y, n = 8, s = 1) { for (let i = 0; i < n; i++) puff(x + rnd(-10, 10) * s, y + rnd(-6, 6) * s, rnd(-20, 20), rnd(-80, -30), 'bubble', rnd(2, 5) * s, rnd(0.6, 1.3)); }
  function mud(x, y, n = 10, s = 1) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(20, 90) * s; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'mud', rnd(4, 9) * s, rnd(0.8, 1.6)); } }

  // ---------- 畫東西 ----------
  function leafShape(r, col, vein = true) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.75, -r * 0.2, 0, r); ctx.quadraticCurveTo(-r * 0.75, -r * 0.2, 0, -r); ctx.fill();
    if (vein) { ctx.strokeStyle = 'rgba(40,25,10,.5)'; ctx.lineWidth = Math.max(1, r * 0.06); ctx.beginPath(); ctx.moveTo(0, -r * 0.9); ctx.lineTo(0, r * 1.15); for (let k = -1; k <= 1; k++) { ctx.moveTo(0, k * r * 0.35); ctx.lineTo(r * 0.38, k * r * 0.35 - r * 0.25); ctx.moveTo(0, k * r * 0.35); ctx.lineTo(-r * 0.38, k * r * 0.35 - r * 0.25); } ctx.stroke(); }
  }
  function babyToad(r) {
    ctx.fillStyle = '#7a6440'; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.8, r * 0.2); ctx.quadraticCurveTo(r * 0.7, r, 0, r); ctx.quadraticCurveTo(-r * 0.7, r, -r * 0.8, r * 0.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a4a2e'; ctx.lineWidth = Math.max(1, r * 0.18); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.6, 0); ctx.lineTo(-r * 1.1, -r * 0.6); ctx.moveTo(r * 0.6, 0); ctx.lineTo(r * 1.1, -r * 0.6); ctx.moveTo(-r * 0.5, r * 0.7); ctx.lineTo(-r * 1.2, r * 1.2); ctx.moveTo(r * 0.5, r * 0.7); ctx.lineTo(r * 1.2, r * 1.2); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.35, r * 0.1, 0, 7); ctx.arc(r * 0.25, -r * 0.35, r * 0.1, 0, 7); ctx.fill();
  }
  // 背上的卵：蜂巢狀排列（負子蟾的區域座標，嘴在 (0,0)，往下是身體）
  const EGG_POS = (() => { const out = []; const rows = [[0.95, 5], [1.22, 4], [1.49, 5], [1.76, 4]]; for (const [y, n] of rows) for (let i = 0; i < n; i++) out.push([(i - (n - 1) / 2) * 0.27, y]); return out; })();
  /** 從上往下看的負子蟾。單位 u＝一個手臂長；嘴在 (x, y)。o：lunge 撲、mouth 張嘴、sweep 手往內撥、eggs 背上幾顆卵、lid 口袋長好 0–1、flat 餓扁、hatch 破背而出 0–1、dim 變暗、run 逃跑 */
  function toad(x, y, u, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
    if (o.run) { ctx.translate(Math.sin(time * 40) * 0.05, o.run * 3); ctx.rotate(Math.sin(time * 25) * 0.1); }
    ctx.translate(0, -0.28 * (o.lunge || 0));
    if (o.flat) ctx.scale(1 + 0.12 * o.flat, 1 - 0.1 * o.flat);
    const body = '#6e5a38', dark = '#4c3d24', sw = o.sweep || 0;
    const leg = (sx) => {
      ctx.fillStyle = dark; ctx.strokeStyle = dark; ctx.lineWidth = 0.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(sx * 0.65, 1.75); ctx.lineTo(sx * 1.45, 1.45); ctx.lineTo(sx * 1.22, 2.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx * 1.22, 2.25); ctx.lineTo(sx * 1.95, 2.7); ctx.lineTo(sx * 1.7, 2.95); ctx.lineTo(sx * 1.35, 3.0); ctx.lineTo(sx * 1.05, 2.85); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.03; ctx.beginPath(); for (const [fx, fy] of [[1.95, 2.7], [1.7, 2.95], [1.35, 3.0], [1.05, 2.85]]) { ctx.moveTo(sx * 1.22, 2.3); ctx.lineTo(sx * fx, fy); } ctx.stroke();
    };
    leg(-1); leg(1);
    // 手臂和星星手指
    for (const sx of [-1, 1]) {
      const hx = sx * M.HANDS[1][0] * (1 - 0.45 * sw), hy = -M.HANDS[1][1] + 0.35 * sw;
      ctx.strokeStyle = body; ctx.lineWidth = 0.17; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(sx * 0.78, 0.75); ctx.lineTo(sx * 1.38, 0.3 + 0.1 * sw); ctx.lineTo(hx, hy + 0.12); ctx.stroke();
      ctx.lineWidth = 0.05; ctx.strokeStyle = '#8a7650';
      for (let f = 0; f < 4; f++) {
        const a = -Math.PI / 2 + (f - 1.5) * 0.38 - sx * 0.1 + sx * sw * 0.6, fx = hx + Math.cos(a) * 0.3, fy = hy + 0.12 + Math.sin(a) * 0.3;
        ctx.beginPath(); ctx.moveTo(hx, hy + 0.12); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = '#f3e2b8'; for (let k = 0; k < 4; k++) { const b = k * Math.PI / 2 + 0.4; ctx.beginPath(); ctx.arc(fx + Math.cos(b) * 0.055, fy + Math.sin(b) * 0.055, 0.042, 0, 7); ctx.fill(); }
      }
    }
    // 身體：三角形的頭、扁扁方方的身體
    ctx.beginPath(); ctx.moveTo(-0.5, 0.02); ctx.quadraticCurveTo(0, -0.22, 0.5, 0.02); ctx.lineTo(0.98, 0.85); ctx.quadraticCurveTo(1.08, 1.9, 0.62, 2.08); ctx.lineTo(-0.62, 2.08); ctx.quadraticCurveTo(-1.08, 1.9, -0.98, 0.85); ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, 0, 2.1); g.addColorStop(0, '#7d6844'); g.addColorStop(1, '#5f4c2e'); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(40,28,12,.35)'; for (const [bx, by, br] of [[-0.45, 0.7, 0.22], [0.4, 0.95, 0.28], [-0.2, 1.55, 0.3], [0.55, 1.7, 0.2], [0.05, 0.45, 0.14]]) { ctx.beginPath(); ctx.ellipse(bx, by, br, br * 0.7, bx, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(40,25,10,.35)'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0, 0.1); ctx.lineTo(0, 2.05); for (let k = 0; k < 4; k++) { ctx.moveTo(0, 0.5 + k * 0.4); ctx.lineTo(0.75, 0.25 + k * 0.4); ctx.moveTo(0, 0.5 + k * 0.4); ctx.lineTo(-0.75, 0.25 + k * 0.4); } ctx.stroke();
    ctx.fillStyle = 'rgba(220,200,150,.35)'; for (let k = 0; k < 26; k++) { ctx.beginPath(); ctx.arc(Math.sin(k * 12.9898) * 0.8, 0.3 + ((k * 0.618) % 1) * 1.7, 0.035, 0, 7); ctx.fill(); }
    // 背上的卵和育兒口袋
    const n = Math.min(o.eggs || 0, EGG_POS.length), lid = o.lid || 0, hk = o.hatch || 0;
    for (let i = 0; i < n; i++) {
      const [ex, ey] = EGG_POS[i], out = o.out ? !!o.out[i] : hk > (i + 1) / (n + 1);
      if (lid > 0) { ctx.fillStyle = 'rgba(60,40,20,.9)'; ctx.beginPath(); ctx.arc(ex, ey, 0.115 + 0.02 * lid, 0, 7); ctx.fill(); }
      if (out) { ctx.fillStyle = '#2a1a0c'; ctx.beginPath(); ctx.arc(ex, ey, 0.1, 0, 7); ctx.fill(); continue; }
      ctx.fillStyle = lerpCol([246, 214, 140], [140, 110, 70], lid * 0.85); ctx.beginPath(); ctx.arc(ex, ey, 0.095, 0, 7); ctx.fill();
      if (lid > 0.5) { ctx.strokeStyle = 'rgba(30,20,10,.6)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.arc(ex, ey, 0.07, 0, 7); ctx.stroke(); }
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(30,20,8,.6)'; ctx.lineWidth = 0.04; ctx.stroke();
    // 嘴巴（張開）和小眼睛
    const m = o.mouth || 0;
    if (m > 0.02) { ctx.fillStyle = '#2a0c0c'; ctx.beginPath(); ctx.ellipse(0, 0.0, 0.5 * m, 0.16 * m, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#16110a'; ctx.beginPath(); ctx.arc(-0.28, 0.28, 0.045, 0, 7); ctx.arc(0.28, 0.28, 0.045, 0, 7); ctx.fill();
    if (o.flat) for (let i = 0; i < 3; i++) text('💫', Math.cos(time * 4 + i * 2.1) * 0.5, -0.3 + Math.sin(time * 4 + i * 2.1) * 0.15, { size: 0.3, outline: null });
    ctx.restore();
  }
  function lerpCol(a, b, k) { return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; }
  /** 小魚、小蝦、葉子、大魚（螢幕座標，s＝一個單位幾像素）。 */
  function creature(p, x, y, s) {
    const dir = p.vx >= 0 ? 1 : -1, K = M.KIND[p.kind];
    ctx.save(); ctx.translate(x, y);
    if (p.kind === 'leaf') { ctx.rotate(p.ph * 0.6); leafShape(K.r * s, '#9a6a34'); ctx.restore(); return; }
    ctx.scale(dir, 1);
    const w = Math.sin(p.ph) * 0.25;
    if (p.kind === 'shrimp') {
      const r = K.r * s; ctx.fillStyle = '#f0a08a'; ctx.strokeStyle = '#c96a58'; ctx.lineWidth = Math.max(1, r * 0.12);
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(r * (0.6 - i * 0.38), Math.sin(i * 0.7 + w) * r * 0.1, r * 0.32, r * 0.26, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(r * 0.8, -r * 0.1); ctx.quadraticCurveTo(r * 1.6, -r * 0.8, r * 2.1, -r * 0.5 + w * r); ctx.moveTo(r * 0.8, 0); ctx.quadraticCurveTo(r * 1.6, r * 0.6, r * 2, r * 0.4 - w * r); ctx.stroke();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(r * 0.85, -r * 0.08, r * 0.08, 0, 7); ctx.fill();
    } else {
      const r = K.r * s, big = p.kind === 'big';
      ctx.fillStyle = big ? '#3d4a4f' : '#c9d6d8';
      ctx.beginPath(); ctx.moveTo(-r * 0.9, 0); ctx.lineTo(-r * 1.6, -r * 0.55 + w * r); ctx.lineTo(-r * 1.6, r * 0.55 + w * r); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * 0.48, 0, 0, 7); ctx.fill();
      if (!big) { ctx.fillStyle = '#f0a040'; ctx.beginPath(); ctx.ellipse(-r * 0.1, 0, r * 0.5, r * 0.12, 0, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = '#26302f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 1.0, r * 0.05); ctx.lineTo(r * 1.5, r * 0.35); ctx.moveTo(r * 1.0, -r * 0.05); ctx.lineTo(r * 1.5, -r * 0.3); ctx.stroke(); }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(r * 0.65, -r * 0.08, Math.max(1.5, r * 0.1), 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- 玩法一：河底埋伏 ----------
  const DT = 1 / 120;
  let U = 50, MX = 0, MY = 0;
  function layout() { U = clamp(Math.min(cw / (narrow ? 7.4 : 9.4), ch / 5.9), 30, 105); MX = cw / 2; MY = ch * (narrow ? 0.58 : 0.6); }
  const SX = (x) => MX + x * U, SY = (y) => MY - y * U;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv, Math.floor(Math.random() * 1e9)), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, demo: false, auto: false, flash: 0, result: null, pend: { strike: false, tap: false }, sucks: [], eggFx: [], pressT: 0 });
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(mode) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.auto = mode === 'auto'; cg.demo = mode === 'demo';
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); bubbles(MX, MY, 10); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; resetGame(); startGame('demo'); }
  /** 玩家按「咕嚕」（或翻滾時「放卵」）。 */
  function act() {
    if (tab !== 'game') return;
    if (cg.stage === 'ready') { startGame(); return; }
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    ac(); cg.pressT = 0.15;
    if (cg.s.phase === 'loop') cg.pend.tap = true; else cg.pend.strike = true;
  }
  function finish(res) {
    cg.endT = 0; cg.result = res;
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(cg.s, cg.lv);
      confetti(cw / 2, ch * 0.45); fanfare(); cg.flash = 0.4;
      floatText(lvNow().loops ? T('🐸 寶寶破背而出！', '🐸 The babies burst out!') : cg.lv === M.LEVELS.length - 1 ? T('🔬 實驗完成！', '🔬 Experiment done!') : T('吃飽了！', 'Full up!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-pipaback-stars', best); }
        unlock(['star', 'copeia', 'still', 'brood', 'fovea'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText(res === 'spotted' ? T('😱 被發現了！', '😱 Spotted!') : res === 'eggs' ? T('🥚 卵漂走了…', '🥚 The eggs drifted off…') : T('😵 肚子餓扁了！', '😵 Too hungry!'), cw / 2, ch * 0.3, true);
      if (res === 'spotted') mud(MX, MY + U, 26, 1.4);
      if (!cg.demo) unlock('notongue');
    }
    renderPanel();
  }
  function handleEvents() {
    const s = cg.s;
    for (const ev of s.ev) {
      const ex = ev.x !== undefined ? SX(ev.x) : MX, ey = ev.y !== undefined ? SY(ev.y) : MY - U;
      if (ev.e === 'eat') { gulpSnd(); setTimeout(slurp, 60); cg.sucks.push({ kind: ev.kind, x: ev.x, y: ev.y, t: 0, ph: rnd(6) }); bubbles(MX, MY - 0.4 * U, 12, U / 60); floatText(`+1 ${ev.kind === 'shrimp' ? '🦐' : '🐟'}`, ex, ey - 40); buzz(25); }
      else if (ev.e === 'miss') { gulpSnd(); mud(MX, MY - 0.5 * U, 12, U / 60); floatText(T('撲空！魚嚇跑了', 'Missed! It fled'), MX, MY - 2.2 * U); buzz(15); }
      else if (ev.e === 'leaf') { gulpSnd(); setTimeout(spit, 180); puff(MX, MY - 0.3 * U, rnd(-60, 60), -160, 'leafbit', 0.28 * U, 1.2); floatText(T('呸！是葉子 🍂', 'Ptooey! A leaf 🍂'), MX, MY - 2.2 * U, true); shake = 0.2; buzz([20, 30, 20]); }
      else if (ev.e === 'big') { gulpSnd(); tone('square', 160, 90, 0.25, 0.06); floatText(T('吞不下！太大了', 'Too big to swallow!'), ex, ey - 40, true); shake = 0.3; buzz(60); }
      else if (ev.e === 'coming') { birdCall(); floatText(T('⚠️ 上面有鳥的影子！', '⚠️ A bird’s shadow above!'), MX, ch * 0.22); }
      else if (ev.e === 'watch') { tone('sine', 220, 180, 0.5, 0.08); floatText(T('👁️ 不要動！', '👁️ Freeze!'), MX, ch * 0.22, true); buzz(40); }
      else if (ev.e === 'safe') { ding(); floatText(T('😮‍💨 牠以為你是枯葉', '😮‍💨 It thought you were a leaf'), MX, ch * 0.22); }
      else if (ev.e === 'egg') { ding(); if (ev.perfect) setTimeout(() => pop(1500, 0.07), 200); cg.eggFx.push({ t: 0 }); floatText(ev.perfect ? T('🥚 完美！', '🥚 Perfect!') : T('🥚 +1', '🥚 +1'), cw / 2, ch * 0.2); buzz(20); }
      else if (ev.e === 'eggMiss') { plop(); floatText(T('卵漂走了…', 'The egg drifted off…'), cw / 2, ch * 0.2); }
      else if (ev.e === 'carry') { fanfare(); floatText(T('🎒 背著寶寶出發！', '🎒 Off we go with the babies!'), cw / 2, ch * 0.3, true); renderPanel(); }
      else if (ev.e === 'hatch') { cg.hatchStart = time; for (let i = 0; i < 40; i++) { const a = rnd(-Math.PI * 0.95, -0.05), v = rnd(80, 260); puff(MX + rnd(-0.6, 0.6) * U, MY + rnd(0.9, 1.8) * U, Math.cos(a) * v, Math.sin(a) * v, 'baby', U * 0.13, rnd(2, 3.4)); } }
    }
    s.ev.length = 0;
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt); cg.pressT = Math.max(0, cg.pressT - dt);
    for (const k of cg.sucks) k.t += dt; cg.sucks = cg.sucks.filter((k) => k.t < 0.35);
    for (const k of cg.eggFx) k.t += dt; cg.eggFx = cg.eggFx.filter((k) => k.t < 0.6);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto;
    cg.acc += dt;
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const inp = auto ? M.autopilot(cg.s, cg.lv) : { strike: cg.pend.strike, tap: cg.pend.tap };
      if (auto && (inp.strike || inp.tap)) cg.pressT = 0.15;
      cg.pend.strike = false; cg.pend.tap = false;
      M.step(cg.s, inp, DT, cg.lv);
      handleEvents();
      if (cg.s.res) { finish(cg.s.res); break; }
    }
    updatePlay();
  }

  // ---------- 畫「河底埋伏」 ----------
  const DECOR = Array.from({ length: 26 }, (_, i) => ({ x: ((i * 0.6180339) % 1) * 2 - 1, y: ((i * 0.7548776) % 1), a: i * 1.7, r: 0.18 + (i % 5) * 0.05, c: ['#5a3f22', '#6b4a28', '#47361f', '#7a5a30'][i % 4] }));
  function drawRiverbed(dark) {
    const g = ctx.createRadialGradient(MX, MY - U, U, MX, MY, Math.max(cw, ch) * 0.8);
    g.addColorStop(0, '#6e6440'); g.addColorStop(0.6, '#4f4a2e'); g.addColorStop(1, '#2c2a1a'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 落葉堆
    for (const d of DECOR) { ctx.save(); ctx.translate(MX + d.x * cw * 0.55, d.y * ch); ctx.rotate(d.a); ctx.globalAlpha = 0.75; leafShape(d.r * U, d.c); ctx.restore(); }
    ctx.globalAlpha = 1;
    // 水面的光紋
    if (dark < 0.5) { ctx.strokeStyle = 'rgba(255,250,200,.06)'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { ctx.beginPath(); for (let k = 0; k <= 20; k++) { const x = k / 20 * cw, y = (i + 0.5) / 7 * ch + Math.sin(k * 0.8 + time * 1.3 + i) * 10; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); } }
    // 混濁的水
    ctx.fillStyle = `rgba(70,60,30,${0.18 + dark * 0.2})`; ctx.fillRect(0, 0, cw, ch);
    // 漂浮的泥沙
    ctx.fillStyle = 'rgba(220,200,150,.22)'; for (let i = 0; i < 40; i++) { const x = ((i * 97.3 + time * (8 + i % 5)) % (cw + 20)) - 10, y = (i * 53.7 + Math.sin(time + i) * 6) % ch; ctx.fillRect(x, y, 2, 2); }
  }
  function drawReach(L0) {
    if (cg.stage === 'fail') return;
    ctx.save(); ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,150,60,${L0.dark > 0.5 ? 0.75 : 0.6})`;
    ctx.beginPath(); ctx.arc(MX, SY(0.15), M.REACH * U, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); ctx.restore();
    if (cg.lv < 2 || L0.dark > 0.5) text(T('吸得到', 'In reach'), MX, SY(0.15 + M.REACH) - 10, { size: narrow ? 11 : 13, color: '#ffb070' });
  }
  /** 星星手指的感覺：小魚小蝦＝抖抖的黃色火花；葉子＝慢慢的藍光；大魚＝紅色重重的。 */
  function drawTouch(sweep) {
    const tc = M.touch(cg.s);
    for (const t of tc) {
      if (!t.kind) continue;
      const sx = t.hand ? 1 : -1, hx = SX(sx * M.HANDS[1][0] * (1 - 0.45 * sweep)), hy = SY(M.HANDS[1][1] - 0.35 * sweep) - 0.18 * U, k = t.k;
      if (t.kind === 'leaf') {
        const r = (0.35 + 0.15 * Math.sin(time * 2)) * U * (0.6 + k);
        const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, r); g.addColorStop(0, `rgba(120,200,255,${0.75 * k + 0.2})`); g.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, r, 0, 7); ctx.fill();
        text('〰️', hx, hy - r * 0.7, { size: 14, outline: null });
      } else if (t.kind === 'big') {
        const r = (0.45 + 0.2 * Math.abs(Math.sin(time * 5))) * U * (0.6 + k);
        const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, r); g.addColorStop(0, `rgba(255,70,50,${0.8 * k + 0.2})`); g.addColorStop(1, 'rgba(255,70,50,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, r, 0, 7); ctx.fill();
        text('❗', hx, hy - r * 0.6, { size: 16, outline: null });
      } else {
        const r = 0.32 * U * (0.7 + k);
        const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, r); g.addColorStop(0, `rgba(255,230,90,${0.8 * k + 0.2})`); g.addColorStop(1, 'rgba(255,230,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx + rnd(-2, 2), hy + rnd(-2, 2), r, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff7b0'; for (let i = 0; i < 7; i++) { const a = rnd(6.28), d = rnd(0.2, 1) * r; ctx.fillRect(hx + Math.cos(a) * d, hy + Math.sin(a) * d, 3, 3); }
        text('⭐', hx, hy - r - 6, { size: 14 + 4 * Math.sin(time * 30), outline: null });
      }
    }
  }
  function drawBird() {
    const P = cg.s.pred; if (!P || P.st === 'away' || cg.stage === 'top' || cg.stage === 'ready') return;
    let k = P.st === 'coming' ? P.t / M.PRED.coming : P.st === 'watch' ? 1 : 1 - P.t / M.PRED.leave;
    k = clamp(k, 0, 1);
    const bx = SX(P.x), shy = SY(1.0);
    // 影子
    ctx.fillStyle = `rgba(0,0,0,${0.32 * k})`; ctx.beginPath(); ctx.ellipse(bx + 0.5 * U, shy, 1.6 * U * (0.5 + 0.5 * k), 0.8 * U * (0.5 + 0.5 * k), 0.4, 0, 7); ctx.fill();
    if (P.st === 'coming' && P.t < M.PRED.coming * 0.4) return;
    const peck = cg.stage === 'fail' && cg.result === 'spotted' ? Math.max(0, 1 - Math.abs(cg.endT - 0.25) * 4) : 0;
    const hy = lerp(-1.4 * U, Math.max(SY(3.2), 92), k) + peck * 2 * U, hx = bx;
    // 脖子、頭、眼睛、長嘴巴（從上往下看）
    ctx.strokeStyle = '#9aa4ad'; ctx.lineWidth = 0.42 * U; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx + 0.8 * U, -20); ctx.quadraticCurveTo(hx + 0.6 * U, hy - 0.8 * U, hx, hy); ctx.stroke();
    ctx.fillStyle = '#b9c2ca'; ctx.beginPath(); ctx.ellipse(hx, hy, 0.38 * U, 0.32 * U, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1f2a33'; ctx.beginPath(); ctx.moveTo(hx - 0.32 * U, hy - 0.1 * U); ctx.quadraticCurveTo(hx - 0.5 * U, hy - 0.4 * U, hx - 0.15 * U, hy - 0.25 * U); ctx.fill();
    ctx.fillStyle = '#e8b830'; ctx.beginPath(); ctx.moveTo(hx - 0.12 * U, hy + 0.2 * U); ctx.lineTo(hx, hy + 1.25 * U); ctx.lineTo(hx + 0.12 * U, hy + 0.2 * U); ctx.closePath(); ctx.fill();
    const look = P.st === 'watch';
    for (const ex of [-0.17, 0.17]) { ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(hx + ex * U, hy + 0.02 * U, 0.09 * U, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hx + ex * U, hy + (look ? 0.05 : 0) * U, 0.045 * U, 0, 7); ctx.fill(); }
  }
  function drawSucks() {
    for (const k of cg.sucks) {
      const u = k.t / 0.35, x = lerp(SX(k.x), MX, u), y = lerp(SY(k.y), MY - 0.1 * U, u);
      ctx.save(); ctx.globalAlpha = 1 - u * 0.6; ctx.translate(x, y); ctx.scale(1 - u * 0.7, 1 - u * 0.7); creature({ kind: k.kind, vx: k.x > 0 ? -1 : 1, ph: k.ph + time * 20 }, 0, 0, U); ctx.restore();
      ctx.strokeStyle = 'rgba(220,240,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(SX(k.x), SY(k.y)); ctx.lineTo(MX, MY); ctx.stroke();
    }
  }
  function drawHunt(L0) {
    const s = cg.s, dark = L0.dark;
    drawRiverbed(dark);
    // 側線：小動物靠近，身體感覺到水波
    if (L0.rings) for (const p of s.prey) { const d = Math.hypot(p.x, p.y); if (d < M.RING && !p.flee) { const ph = (time * 1.6 + p.id * 0.3) % 1; ctx.strokeStyle = `rgba(230,245,255,${0.35 * (1 - ph) * (1 - d / M.RING)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(SX(p.x), SY(p.y), (0.2 + ph * 0.8) * U, 0, 7); ctx.stroke(); } }
    // 小動物
    ctx.globalAlpha = 1 - dark * 0.88;
    for (const p of s.prey) creature(p, SX(p.x), SY(p.y), U);
    ctx.globalAlpha = 1;
    if (dark > 0.5) { const g = ctx.createRadialGradient(MX, MY, U * 0.8, MX, MY, Math.max(cw, ch) * 0.7); g.addColorStop(0, 'rgba(10,8,4,.25)'); g.addColorStop(1, 'rgba(5,4,2,.85)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); }
    drawReach(L0);
    // 負子蟾
    const st = s.strikeT < M.STRIKE && cg.stage === 'play' ? s.strikeT / M.STRIKE : 1, ph = Math.sin(st * Math.PI);
    const fail = cg.stage === 'fail', hk = L0.loops && cg.stage === 'top' ? clamp((time - (cg.hatchStart || time)) / 1.5, 0, 1) : 0;
    toad(MX, MY, U, { lunge: ph, mouth: ph, sweep: ph, eggs: L0.loops ? s.eggs : 0, lid: L0.loops ? clamp(s.week / 3, 0, 1) : 0, hatch: hk, flat: fail && cg.result === 'hungry' ? Math.min(1, cg.endT * 2) : 0, run: fail && cg.result === 'spotted' ? Math.max(0, cg.endT - 0.35) : 0 });
    drawSucks();
    if (cg.stage === 'play' || cg.stage === 'ready') drawTouch(ph);
    drawBird();
  }
  // 水中翻滾（側面看）
  function loopGeom() { const R = Math.min(cw * 0.26, ch * 0.22), cx = cw / 2, cy = ch * 0.57; return { R, cx, cy }; }
  function drawLoop(L0) {
    const s = cg.s, { R, cx, cy } = loopGeom();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#5f7a5a'); g.addColorStop(0.5, '#3f5236'); g.addColorStop(1, '#2a2a18'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#3a2e1a'; ctx.beginPath(); ctx.moveTo(0, ch); for (let x = 0; x <= cw; x += 20) ctx.lineTo(x, ch - 22 - Math.sin(x * 0.03) * 8); ctx.lineTo(cw, ch); ctx.fill();
    ctx.strokeStyle = '#4f7a3a'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { const x = (i + 0.5) / 9 * cw; ctx.beginPath(); ctx.moveTo(x, ch - 20); ctx.quadraticCurveTo(x + Math.sin(time + i) * 14, ch - 80, x + Math.sin(time * 1.3 + i) * 10, ch - 130 - (i % 3) * 30); ctx.stroke(); }
    // 軌道和目標
    ctx.save(); ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.restore();
    const RT = R + R * 0.42;
    ctx.strokeStyle = 'rgba(255,140,50,.9)'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, RT, -Math.PI / 2 - M.WIN, -Math.PI / 2 + M.WIN); ctx.stroke();
    ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, RT, -Math.PI / 2 - M.PERFECT, -Math.PI / 2 + M.PERFECT); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,140,50,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy - RT + 8); ctx.stroke();
    text(T('👆 翻到這裡按「放卵」', '👆 Lay the egg here'), cx, cy - RT - 22, { size: narrow ? 13 : 15, color: '#ffd56a' });
    // 一對負子蟾：a＝0 在最下面，a＝π 在最上面（肚子朝上）
    const a = s.loopA, px = cx - Math.sin(a) * R, py = cy + Math.cos(a) * R, sc = R * 0.3;
    ctx.save(); ctx.translate(px, py); ctx.rotate(-a);
    ctx.fillStyle = '#6e5a38'; ctx.beginPath(); ctx.ellipse(0, 0, sc * 1.3, sc * 0.38, 0, 0, 7); ctx.fill();   // 媽媽（下面那隻）
    ctx.fillStyle = '#5f4c2e'; ctx.beginPath(); ctx.moveTo(sc * 1.3, 0); ctx.lineTo(sc * 1.75, -sc * 0.06); ctx.lineTo(sc * 1.3, sc * 0.2); ctx.fill();
    // 媽媽背上的卵
    for (let i = 0; i < s.eggs; i++) { ctx.fillStyle = '#f6d68c'; ctx.beginPath(); ctx.arc(-sc * 0.9 + (i % 7) * sc * 0.28, -sc * 0.36 - Math.floor(i / 7) * sc * 0.12, sc * 0.08, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#7d6844'; ctx.beginPath(); ctx.ellipse(-sc * 0.15, -sc * 0.62, sc * 1.0, sc * 0.3, 0, 0, 7); ctx.fill();   // 爸爸（抱在上面）
    ctx.strokeStyle = '#7d6844'; ctx.lineWidth = sc * 0.14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-sc * 0.6, -sc * 0.55); ctx.quadraticCurveTo(-sc * 0.9, -sc * 0.1, -sc * 0.5, sc * 0.2); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(sc * 1.15, -sc * 0.12, sc * 0.05, 0, 7); ctx.arc(sc * 0.7, -sc * 0.75, sc * 0.05, 0, 7); ctx.fill();
    ctx.restore();
    if (offGlow(a)) { ctx.strokeStyle = 'rgba(255,230,120,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, sc * 1.6, 0, 7); ctx.stroke(); }
    for (const e of cg.eggFx) { const u = e.t / 0.6; ctx.fillStyle = `rgba(246,214,140,${1 - u})`; ctx.beginPath(); ctx.arc(px, py + (u - 0.5) * 30, 6 + u * 6, 0, 7); ctx.fill(); }
    if (Math.random() < 0.3) bubbles(px, py, 1);
  }
  const offGlow = (a) => M.offTop(a) <= M.WIN;
  /** 上方的資訊：體力條（左）和吃到幾隻（右）一排；第二排是週數或鳥的警告。 */
  function drawHUD(L0) {
    const s = cg.s, pad = 10, rightW = narrow ? 96 : 130, rx = cw - 60, y = 10;
    const loop = s.phase === 'loop';
    if (!loop) {
      const bx = pad, bw = rx - pad * 2 - rightW, bh = 24;
      ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(bx - 3, y - 3, bw + 6, bh + 6, 12); ctx.fill();
      const e = clamp(s.energy / 100, 0, 1), col = e > 0.5 ? '#5be28a' : e > 0.25 ? '#f2c94c' : '#ff6a4d';
      ctx.fillStyle = '#1b2433'; rrect(bx, y, bw, bh, 10); ctx.fill();
      ctx.fillStyle = col; rrect(bx, y, Math.max(12, bw * e), bh, 10); ctx.fill();
      text(`💪 ${T('體力', 'Energy')} ${Math.round(s.energy)}`, bx + 10, y + bh / 2 + 1, { size: 13, align: 'left', color: '#fff' });
      const right = L0.loops ? `🐟 ${s.caught}` : `🐟 ${s.caught} / ${L0.goal}`;
      chip(right, rx, y - 1, { align: 'right', size: 15, color: '#ffe9a8' });
    } else {
      chip(`🥚 ${T('卵', 'Eggs')} ${s.eggs} · ${T('至少', 'need')} ${L0.eggMin}`, pad, y, { size: 14, color: s.eggs >= L0.eggMin ? '#9ff0b8' : '#ffe9a8' });
      chip(`🔄 ${Math.min(s.loopI + 1, L0.loops)} / ${L0.loops}`, rx, y, { align: 'right', size: 14 });
    }
    // 第二排
    const y2 = 44;
    if (s.phase === 'carry') {
      const bw = cw - pad * 2, k = s.week / L0.weeks;
      ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(pad, y2, bw, 22, 11); ctx.fill();
      ctx.fillStyle = '#c98a3a'; rrect(pad, y2, Math.max(16, bw * k), 22, 11); ctx.fill();
      text(`🗓️ ${T(`第 ${Math.floor(s.week)} 週 / ${L0.weeks}`, `Week ${Math.floor(s.week)} / ${L0.weeks}`)}`, pad + 10, y2 + 11, { size: 12, align: 'left' });
    } else if (!loop) {
      if (L0.dark > 0.5) chip(T('🔬 側線關掉了：只靠指尖', '🔬 Lateral line off: fingertips only'), pad, y2, { size: 12, color: '#bfe6ff' });
      else if (!L0.pred) chip(`⏱ ${Math.floor(s.t)} ${T('秒', 's')}`, pad, y2, { size: 12 });
    }
    const P = s.pred;
    if (P && !loop && cg.stage === 'play' && (P.st === 'coming' || P.st === 'watch')) {
      const w = P.st === 'watch';
      chip(w ? T('👁️ 鳥在看！不要動', '👁️ Bird watching! Freeze') : T('⚠️ 有影子，準備不動', '⚠️ Shadow: get ready'), rx, s.phase === 'carry' ? y2 + 28 : y2, { align: 'right', size: narrow ? 12 : 14, color: w ? '#fff' : '#ffe08a', bg: w ? 'rgba(170,30,30,.9)' : 'rgba(110,80,0,.85)' });
    }
  }
  function drawHint(L0) {
    const s = cg.s, size = narrow ? 14 : 17, y = ch - (narrow ? 44 : 30);
    if (cg.stage === 'ready') { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4); text(L0.loops ? T('👆 翻到最上面時按「放卵」', '👆 Press “Lay egg” at the top') : T('👆 碰到手指、進到虛線裡再按「咕嚕」', '👆 Gulp when it touches and is inside the line'), cw / 2, y, { size, color: '#ffd56a' }); ctx.globalAlpha = 1; return; }
    if (cg.stage !== 'play') return;
    let msg = null, col = '#ffd56a';
    if (s.phase === 'loop') { if (offGlow(s.loopA)) msg = T('🥚 現在！', '🥚 Now!'); }
    else if (M.watching(s)) { msg = T('🧊 一動也不要動…', '🧊 Do not move…'); col = '#ff9a8a'; }
    else {
      const p = M.target(s);
      if (p && M.KIND[p.kind].food) msg = T('⭐ 咕嚕！', '⭐ Gulp!');
      else if (p && p.kind === 'leaf') { msg = T('〰️ 是葉子，不要吃', '〰️ A leaf: leave it'); col = '#9fd8ff'; }
      else if (p && p.kind === 'big') { msg = T('❗ 太大了，吞不下', '❗ Too big to swallow'); col = '#ff9a8a'; }
    }
    if (msg) text(msg, cw / 2, y, { size: size + 2, color: col });
  }
  function drawGame() {
    screen(); layout();
    const L0 = lvNow();
    const sx = shake > 0 ? rnd(-6, 6) * shake : 0, sy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(sx, sy);
    if (cg.s.phase === 'loop') drawLoop(L0); else drawHunt(L0);
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.6})`; ctx.fillRect(0, 0, cw, ch); }
    drawHUD(L0); drawHint(L0);
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.45)'; ctx.fillRect(0, 0, cw, ch);
      text(L(LEVEL_TEXT[L0.id].name), cw / 2, ch * 0.3, { size: narrow ? 21 : 30, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.3 + (narrow ? 30 : 38), { size: narrow ? 14 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：背上育兒研究站（畫面用 1000×640 的座標，手機用 620 寬） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  const NV = () => VIEW.w < 900;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  const toView = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) - vx) / vs, ((e.clientY - r.top) - vy) / vs]; };
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; rs.holding = false; rs.ff = false; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-pipaback-lab', labDone); } unlock(CARD_OF[id]); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function labWater(top = '#4f6a4a', bot = '#2a2a18') { const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
  // 育兒口袋
  function addEgg() {
    if (rs.skin > 0 || rs.swimOk) return;
    if (rs.eggs >= POCKET_CELLS) { tone('square', 200, 140, 0.2, 0.05); floatText(T('背上滿了！沒有空間了', 'The back is full! No more room'), cw / 2, ch * 0.25, true); shake = 0.2; renderPanel(); return; }
    rs.eggs++; plop(); buzz(10); renderPanel();
  }
  function swimTest() {
    if (rs.eggs < 6 || rs.swimT >= 0 || rs.swimOk) return;
    rs.lost = M.eggsLost(rs.skin, rs.eggs); rs.swimT = 0; hiss(600, 300, 0.8, 0.08); renderPanel();
  }
  function stepPocket(dt) {
    if (rs.holding && rs.eggs >= 6 && rs.skin < 1) { rs.skin = M.skinStep(rs.skin, true, dt); if (Math.floor(time * 8) !== Math.floor((time - dt) * 8)) tone('sine', 200 + rs.skin * 300, 150, 0.06, 0.04); if (rs.skin >= 1) { ding(); floatText(T('🍯 口袋長好了，蓋子蓋上！', '🍯 Pockets done, lids closed!'), cw / 2, ch * 0.25, true); renderPanel(); } }
    if (rs.swimT >= 0) {
      rs.swimT += dt;
      if (rs.swimT > 1.6) {
        rs.swimT = -1;
        if (rs.lost > 0) { rs.eggs -= rs.lost; sadTrombone(); floatText(T(`掉了 ${rs.lost} 顆！皮膚還不夠厚`, `${rs.lost} fell off! The skin was too thin`), cw / 2, ch * 0.25, true); rs.lost = 0; }
        else { rs.swimOk = true; fanfare(); floatText(T('一顆都沒掉！', 'Not one fell off!'), cw / 2, ch * 0.25, true); }
        renderPanel();
      }
    }
  }
  function momAnswer(i) { if (rs.momQ === 1) return; rs.momQ = i; if (i === 1) setTimeout(() => labCard('pocket'), 300); else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
  function drawPocket() {
    view(); labWater();
    const n = NV(), W = VIEW.w, cx = W / 2, u = 108, oy = 215;
    const swim = rs.swimT >= 0 ? rs.swimT : 0, wob = swim ? Math.sin(swim * 12) * 0.25 : 0;
    ctx.save(); ctx.translate(cx + Math.sin(swim * 6) * 40, oy); ctx.rotate(wob);
    toad(0, 0, u, { eggs: rs.eggs, lid: rs.skin });
    // 皮膚長厚：每一顆卵周圍長出一圈
    if (rs.skin > 0 && rs.skin < 1) { ctx.save(); ctx.scale(u, u); ctx.strokeStyle = `rgba(150,110,60,${0.6 + rs.skin * 0.4})`; ctx.lineWidth = 0.03 + rs.skin * 0.05; for (let i = 0; i < rs.eggs; i++) { const [ex, ey] = EGG_POS[i]; ctx.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2; ctx.lineTo(ex + Math.cos(a) * 0.14, ey + Math.sin(a) * 0.14); } ctx.stroke(); } ctx.restore(); }
    ctx.restore();
    // 掉下來的卵
    if (swim && rs.lost) for (let i = 0; i < rs.lost; i++) { ctx.fillStyle = '#f6d68c'; ctx.beginPath(); ctx.arc(cx - 200 + i * 60, oy + 200 + swim * 160 + i * 10, 10, 0, 7); ctx.fill(); }
    // 空間條
    const bx = n ? 60 : 300, bw = n ? 500 : 400, by = n ? 590 : 600;
    ctx.fillStyle = '#0b1626'; rrect(bx, by, bw, 22, 11); ctx.fill(); ctx.fillStyle = rs.eggs >= POCKET_CELLS ? '#ff8a3d' : '#f6d68c'; rrect(bx, by, Math.max(14, bw * rs.eggs / POCKET_CELLS), 22, 11); ctx.fill();
    vtext(`🥚 ${T('背上的空間', 'Back space')} ${rs.eggs} / ${POCKET_CELLS}`, bx + bw / 2, by - 18, { size: n ? 24 : 18 });
    const msg = rs.swimOk ? T('✅ 每顆卵都有自己的房間', '✅ Every egg has its own room') : rs.eggs < 6 ? T('👆 點畫面或按鈕，把卵放到背上', '👆 Tap to put eggs on the back') : rs.skin < 1 ? T('👇 按住：讓皮膚長厚', '👇 Hold to thicken the skin') : T('🏊 皮膚長好了，游泳測試！', '🏊 Skin ready: swim test!');
    vtext(msg, W / 2, 38, { size: n ? 28 : 24, color: '#ffd56a' });
  }
  // 破背而出
  function stepBurst(dt) {
    if (!rs.ff || rs.week >= M.WEEK_MAX) return;
    const w0 = rs.week; rs.week = Math.min(M.WEEK_MAX, rs.week + M.WEEK_SPEED * dt);
    const n = 12;
    for (let i = 0; i < n; i++) { const pw = M.popWeek(i, n); if (w0 < pw && rs.week >= pw) { pop(900 + i * 30, 0.08); buzz(10); const [ex, ey] = EGG_POS[i]; burstBaby(ex, ey); } }
    for (const st of M.STAGES) if (w0 < st.w && rs.week >= st.w && st.w > 0) floatText(`${L(STAGE_TEXT[st.id])}`, cw / 2, ch * 0.2);
    if (rs.week >= M.WEEK_MAX) { rs.ff = false; ding(); floatText(T('🐸 全部出來了！', '🐸 All out!'), cw / 2, ch * 0.25, true); renderPanel(); }
    if (Math.floor(time * 6) !== Math.floor((time - dt) * 6)) tone('sine', 300 + rs.week * 20, 250, 0.05, 0.03);
  }
  function burstBaby(ex, ey) {
    const n = NV(), u = n ? 70 : 80, bx0 = n ? 160 : 230, by0 = n ? 200 : 210;
    const px = vx + (bx0 + ex * u) * vs, py = vy + (by0 - u * 1.2 + ey * u) * vs;
    const a = rnd(-Math.PI * 0.9, -0.1), v = rnd(60, 160);
    puff(px, py, Math.cos(a) * v, Math.sin(a) * v, 'baby', u * vs * 0.14, 2.2);
  }
  function larvaAnswer(i) { if (rs.burstQ === 0) return; rs.burstQ = i; if (i === 0) setTimeout(() => labCard('burst'), 300); else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
  function drawBurst() {
    view(); labWater('#45603f', '#24261a');
    const n = NV(), W = VIEW.w, w = rs.week, st = M.stageAt(w);
    // 左上：媽媽的背（小）
    const u = n ? 70 : 80, bx0 = n ? 160 : 230, by0 = n ? 200 : 210, outs = Array.from({ length: 12 }, (_, i) => w >= M.popWeek(i, 12)), popped = outs.filter(Boolean).length;
    ctx.save(); ctx.translate(bx0, by0 - u * 1.2); toad(0, 0, u, { eggs: 12, lid: clamp(w / 2, 0, 1), out: outs }); ctx.restore();
    vtext(`🐸 ${popped} / 12`, bx0, by0 + 2.25 * u, { size: n ? 30 : 26 });
    if (w >= M.WEEK_MAX) vtext(T('媽媽之後會脫掉舊皮膚', 'Mum later sheds the old skin'), bx0, by0 + 2.85 * u, { size: n ? 22 : 18, color: '#e8dcc0' });
    // 右邊：一個口袋的剖面
    const px = n ? 450 : 680, py = n ? 250 : 280, R = n ? 120 : 150;
    ctx.fillStyle = '#6e5a38'; rrect(px - R * 1.3, py - R * 0.2, R * 2.6, R * 1.5, 30); ctx.fill();
    ctx.fillStyle = '#2a1a0c'; ctx.beginPath(); ctx.ellipse(px, py + R * 0.5, R * 0.75, R * 0.62, 0, 0, 7); ctx.fill();
    const out = w >= 12 && st === 'froglet' ? clamp((w - 12) / 3, 0, 1) : 0;
    // 蓋子
    ctx.save(); ctx.translate(px - R * 0.6, py - R * 0.15); ctx.rotate(-out * 1.2); ctx.fillStyle = '#5a4528'; rrect(0, -10, R * 1.2, 20, 10); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(px, py + R * 0.5 - out * R * 1.1);
    const k = R / 100;
    if (st === 'egg') { ctx.fillStyle = '#f6d68c'; ctx.beginPath(); ctx.arc(0, 0, 40 * k, 0, 7); ctx.fill(); }
    else if (st === 'embryo') { ctx.fillStyle = '#f6d68c'; ctx.beginPath(); ctx.arc(0, 0, 44 * k, 0, 7); ctx.fill(); ctx.fillStyle = '#c99a5a'; ctx.beginPath(); ctx.ellipse(0, 0, 22 * k, 14 * k, 0.5, 0, 7); ctx.fill(); }
    else if (st === 'larva' || st === 'meta') {
      const tail = st === 'larva' ? 1 : clamp(1 - (w - 9) / 3, 0, 1), legs = st === 'meta' ? clamp((w - 9) / 3, 0, 1) : 0;
      ctx.fillStyle = '#8a7048'; ctx.beginPath(); ctx.ellipse(0, 0, 34 * k, 26 * k, 0, 0, 7); ctx.fill();
      if (tail > 0) { ctx.beginPath(); ctx.moveTo(-28 * k, -6 * k); ctx.quadraticCurveTo(-70 * k * tail, Math.sin(time * 6) * 16 * k, -90 * k * tail, 0); ctx.quadraticCurveTo(-70 * k * tail, Math.sin(time * 6) * 16 * k + 8 * k, -28 * k, 8 * k); ctx.fill(); }
      if (legs > 0) { ctx.strokeStyle = '#8a7048'; ctx.lineWidth = 6 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-10 * k, 20 * k); ctx.lineTo(-10 * k - 26 * k * legs, 20 * k + 20 * k * legs); ctx.moveTo(10 * k, 20 * k); ctx.lineTo(10 * k + 26 * k * legs, 20 * k + 20 * k * legs); ctx.stroke(); }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(20 * k, -8 * k, 4 * k, 0, 7); ctx.fill();
    } else { babyToad(42 * k); }
    ctx.restore();
    vtext(L(STAGE_TEXT[st]), px, py + R * 1.55, { size: n ? 26 : 24, color: '#ffd56a' });
    vtext(T('一個口袋的剖面', 'Inside one pocket'), px, py - R * 0.55, { size: n ? 20 : 16, color: '#cfe3f1' });
    // 週數條
    const bx = n ? 40 : 120, bw = n ? 540 : 760, by = n ? 590 : 590;
    ctx.fillStyle = '#0b1626'; rrect(bx, by, bw, 24, 12); ctx.fill();
    ctx.fillStyle = 'rgba(255,200,90,.35)'; ctx.fillRect(bx + bw * 12 / 20, by, bw * 8 / 20, 24);
    ctx.fillStyle = '#c98a3a'; rrect(bx, by, Math.max(16, bw * w / M.WEEK_MAX), 24, 12); ctx.fill();
    vtext(T(`第 ${Math.floor(w)} 週`, `Week ${Math.floor(w)}`), bx + 70, by - 18, { size: n ? 24 : 18 });
    vtext(T('12–20 週：破背而出', '12–20 weeks: bursting out'), bx + bw * 0.8, by - 18, { size: n ? 20 : 16, color: '#ffd56a' });
    if (w < 0.01) vtext(n ? T('👇 按住快轉', '👇 Hold to fast-forward') : T('👇 按住「時間快轉」，看口袋裡發生什麼事', '👇 Hold “Fast-forward” to see what happens inside'), W / 2, n ? 470 : 520, { size: n ? 28 : 22, color: '#fff3d6' });
  }
  // 喀喀情歌
  function listen() {
    if (rs.listenT >= 0 || rs.round >= M.SONGS.length) return;
    ac(); rs.listenT = 0; rs.taps = []; rs.clickRes = null; rs.heard = true; renderPanel();
  }
  function tapClick() {
    if (rs.round >= M.SONGS.length || rs.listenT >= 0) return;
    if (!rs.heard) { floatText(T('先聽一次！', 'Listen first!'), cw / 2, ch * 0.25); return; }
    click(2200); rs.flashT = 0.15; rs.taps.push(time); rs.tapT = 0; buzz(8);
    if (rs.taps.length >= M.SONGS[rs.round].length) setTimeout(judgeClicks, 250);
  }
  function judgeClicks() {
    if (rs.taps.length === 0 || rs.round >= M.SONGS.length) return;
    const ok = M.judge(M.SONGS[rs.round], rs.taps); rs.taps = [];
    if (ok) { rs.round++; rs.clickRes = 'ok'; ding(); floatText(rs.round >= M.SONGS.length ? T('💕 她游過來了！', '💕 She swims over!') : T('✅ 節奏對了！', '✅ Right rhythm!'), cw / 2, ch * 0.25, true); if (rs.round >= M.SONGS.length) setTimeout(() => labCard('click'), 500); else rs.heard = false; }
    else { rs.clickRes = 'bad'; tone('square', 220, 160, 0.2, 0.05); floatText(T('節奏不一樣，再聽一次', 'Not the same rhythm. Listen again'), cw / 2, ch * 0.25); }
    renderPanel();
  }
  function stepClick(dt) {
    rs.flashT = Math.max(0, rs.flashT - dt);
    if (rs.listenT >= 0) {
      const song = M.SONGS[rs.round], t0 = rs.listenT; rs.listenT += dt;
      for (const c of song) if (t0 < c + 0.3 && rs.listenT >= c + 0.3) { click(2600); rs.flashT = 0.15; }
      if (rs.listenT > song[song.length - 1] + 0.8) { rs.listenT = -1; renderPanel(); }
    }
    if (rs.taps.length) { rs.tapT += dt; if (rs.tapT > 1.4) judgeClicks(); }
  }
  function drawClick() {
    view(); labWater('#3f6a6a', '#1f2a2a');
    const n = NV(), W = VIEW.w, done = rs.round >= M.SONGS.length;
    // 公蟾（側面）：喉嚨發亮＝敲舌骨
    const mx = n ? 200 : 300, my = 380, k = n ? 0.95 : 1.3;
    ctx.save(); ctx.translate(mx, my); ctx.scale(k, k);
    ctx.fillStyle = '#6e5a38'; ctx.beginPath(); ctx.ellipse(0, 0, 110, 30, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(100, -10); ctx.lineTo(150, 0); ctx.lineTo(100, 18); ctx.fill();
    ctx.strokeStyle = '#6e5a38'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(60, 20); ctx.lineTo(110, 50); ctx.lineTo(150, 40); ctx.moveTo(-80, 15); ctx.lineTo(-140, 40); ctx.lineTo(-170, 20); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(110, -8, 4, 0, 7); ctx.fill();
    const glow = rs.flashT > 0 ? 1 : 0;
    ctx.fillStyle = glow ? '#ffe08a' : '#8a7048'; ctx.beginPath(); ctx.ellipse(95, 20, 22, 10, 0, 0, 7); ctx.fill();
    ctx.restore();
    vtext(T('舌骨', 'Hyoid'), mx + 95 * k, my + 60 * k, { size: n ? 20 : 16, color: '#ffe08a' });
    if (rs.flashT > 0) for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(255,240,180,${0.8 - i * 0.25})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(mx + 95 * k, my + 20 * k, (40 + i * 30) * (1 - rs.flashT * 3), -1, 1); ctx.stroke(); }
    // 母蟾：答對越多次游越近
    const fx = lerp(W - (n ? 120 : 170), mx + (n ? 270 : 420), rs.round / M.SONGS.length), fy = 300 + Math.sin(time * 2) * 8;
    ctx.save(); ctx.translate(fx, fy); ctx.scale(-k, k); ctx.fillStyle = '#7d6844'; ctx.beginPath(); ctx.ellipse(0, 0, 120, 32, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(110, -10); ctx.lineTo(160, 0); ctx.lineTo(110, 18); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(120, -8, 4, 0, 7); ctx.fill(); ctx.restore();
    if (rs.round > 0) vtext('💕'.repeat(rs.round), fx, fy - 70, { size: 26, outline: null });
    // 節奏格
    const song = M.SONGS[Math.min(rs.round, M.SONGS.length - 1)], gx = n ? 70 : 300, gw = n ? 480 : 400, gy = n ? 120 : 110;
    if (!done) {
      ctx.fillStyle = 'rgba(8,14,24,.6)'; rrect(gx - 20, gy - 30, gw + 40, 60, 20); ctx.fill();
      for (const c of song) { const x = gx + c / 1.2 * gw, lit = rs.listenT >= c + 0.3 && rs.listenT < c + 0.5; ctx.fillStyle = lit ? '#ffe08a' : '#b98a4a'; ctx.beginPath(); ctx.arc(x, gy, lit ? 16 : 11, 0, 7); ctx.fill(); }
      rs.taps.forEach((t, i) => { const x = gx + (t - rs.taps[0]) / 1.2 * gw; ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, gy, 18, 0, 7); ctx.stroke(); text(String(i + 1), x, gy - 30, { size: 14 }); });
      vtext(T(`第 ${rs.round + 1} 首 / ${M.SONGS.length}`, `Song ${rs.round + 1} / ${M.SONGS.length}`), W / 2, n ? 50 : 40, { size: n ? 26 : 22, color: '#fff3d6' });
    } else vtext(T('🎉 三首情歌都對了！', '🎉 All three love songs right!'), W / 2, 60, { size: 30, color: '#fff' });
    vtext(rs.listenT >= 0 ? T('🔊 仔細聽…', '🔊 Listen carefully…') : !rs.heard && !done ? T('👇 先按「聽公蟾唱」', '👇 Press “Listen” first') : !done ? T('👇 照節奏按「喀！」', '👇 Tap “Click!” in the same rhythm') : '', W / 2, n ? 560 : 590, { size: n ? 28 : 22, color: '#ffd56a' });
  }
  // 枯葉找找看
  function hideTap(x, y) {
    const sc = rs.hide, hit = M.hideHit(sc, x, y);
    if (hit) { hit.found = true; ding(); buzz(20); const f = sc.toads.filter((t) => t.found).length; floatText(T(`找到了！${f} / 3`, `Found! ${f} / 3`), cw / 2, ch * 0.25, true); if (f >= 3) setTimeout(() => labCard('hide'), 400); renderPanel(); }
    else { rs.misses.push({ x, y, t: time }); tone('square', 240, 180, 0.12, 0.04); floatText(T('那是葉子 🍂', 'That is a leaf 🍂'), cw / 2, ch * 0.25); }
  }
  function reshuffle() { rs.hide = M.hideScene(Math.floor(Math.random() * 1e9)); rs.misses = []; pop(600, 0.08); renderPanel(); }
  function drawHide() {
    view();
    ctx.fillStyle = '#3c3420'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const sc = rs.hide, sx = VIEW.w / 1000;
    for (const t of sc.toads) { ctx.save(); ctx.translate(t.x * sx, t.y); ctx.rotate(t.a); toad(0, 0, 24, {}); ctx.restore(); }
    const cols = ['#6b5030', '#7a5a34', '#5a4428', '#8a6a3a'];
    for (const l of sc.leaves) { ctx.save(); ctx.translate(l.x * sx, l.y); ctx.rotate(l.a); leafShape(l.r, cols[l.c]); ctx.restore(); }
    ctx.fillStyle = 'rgba(60,50,25,.18)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    for (const t of sc.toads) if (t.found) { ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(t.x * sx, t.y, M.HIT, 0, 7); ctx.stroke(); ctx.save(); ctx.translate(t.x * sx, t.y); ctx.rotate(t.a); toad(0, 0, 24, {}); ctx.restore(); }
    rs.misses = rs.misses.filter((m) => time - m.t < 1);
    for (const m of rs.misses) vtext('✖', m.x, m.y, { size: 30, color: '#ff8a7a' });
    const f = sc.toads.filter((t) => t.found).length;
    chipV(`🕵️ ${f} / 3`, VIEW.w / 2, 20);
  }
  function chipV(str, x, y) { ctx.font = `800 24px ${FONT}`; const w = ctx.measureText(str).width + 26; ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(x - w / 2, y, w, 40, 20); ctx.fill(); text(str, x, y + 21, { size: 24, outline: null }); }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>等東西碰到星星手指、游進虛線裡，確定是抖抖的小魚小蝦</b>，鳥沒在看，再咕嚕一口。換你！', 'See? <b>Wait until it touches your star fingers and is inside the line, make sure it is a jittery fish or shrimp</b> and the bird is not looking, then gulp. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixTalk()}${cg.fresh === 'notongue' ? T(' 你拿到一張<b>收集卡</b>：沒有舌頭！', ' You got a <b>collector card</b>: no tongue!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>不急，等小魚碰到手指、游進虛線裡再吸</b>。', 'Watch the Captain: <b>no rush; wait until the fish touches your fingers and is inside the line</b>.');
    if (s.phase === 'loop') return T(`爸爸抱著媽媽翻跟斗！<b>翻到最上面</b>（橘色那段）按「放卵」。已經 ${s.eggs} 顆。`, `The father hugs the mother as they somersault! Press “Lay egg” <b>at the top</b> (the orange part). ${s.eggs} so far.`);
    if (M.watching(s)) return T('<b>鳥在看！</b>你現在是一片枯葉，<b>一動也不要動</b>，連小蝦游過來也要忍住！', '<b>The bird is watching!</b> You are a dead leaf now: <b>do not move</b>, even if a shrimp swims right past!');
    if (s.pred && s.pred.st === 'coming') return T('<b>上面有影子！</b>鳥快來了，準備當枯葉。', '<b>A shadow above!</b> The bird is coming: get ready to play dead leaf.');
    if (s.phase === 'carry') return s.energy < 30 ? T('<b>背寶寶好累！</b>體力快沒了，快抓東西吃。', '<b>Carrying babies is tiring!</b> Your energy is low: catch something to eat.') : T(`背上的皮膚長厚，把 ${s.eggs} 顆卵包進<b>小口袋</b>。撐到第 16 週，寶寶就會破背而出！`, `Your back skin has thickened, wrapping ${s.eggs} eggs in <b>little pockets</b>. Hold on to week 16 and the babies will burst out!`);
    if (s.energy < 30) return T('<b>體力快沒了！</b>耐心等小魚小蝦碰到手指再吸。', '<b>Energy is low!</b> Be patient: wait for prey to touch your fingers before you gulp.');
    if (lv.dark > 0.5) return T('什麼都看不到…<b>手指出現抖抖的黃色火花</b>才咕嚕；藍色慢慢的是葉子。', 'You can’t see a thing… Gulp only when <b>jittery yellow sparks</b> appear on your fingers; slow blue is a leaf.');
    if (lv.id === 'leaf') return T('<b>黃色抖抖＝小魚小蝦</b>，<b>藍色滑滑＝葉子</b>，<b>紅色重重＝大魚</b>。只吃黃色的！', '<b>Jittery yellow = fish or shrimp</b>, <b>smooth blue = leaf</b>, <b>heavy red = big fish</b>. Only eat the yellow ones!');
    return T('趴好不要動，像一片枯葉。<b>水波圈</b>告訴你有東西靠近了，等牠<b>碰到星星手指</b>再咕嚕！', 'Lie flat and still like a dead leaf. <b>Ripple rings</b> tell you something is near; gulp when it <b>touches your star fingers</b>!');
  }
  function clearTalk(id) {
    return {
      ambush: T('<b>吃飽了！</b>負子蟾沒有舌頭，牠用<b>星星手指</b>感覺水流，東西一靠近嘴巴，就把嘴撐大，連水帶魚<b>吸進去</b>。', '<b>Full up!</b> The Surinam toad has no tongue. It feels the water with its <b>star fingers</b>, and when prey comes close it expands its mouth and <b>sucks in</b> water and prey together.'),
      leaf: T('<b>你分得出來了！</b>2017 年的高速攝影發現：抓魚失敗的時候，<b>魚比較大</b>、<b>張嘴時魚離嘴巴比較遠</b>。等近一點、只吃吞得下的！', '<b>You can tell them apart!</b> High-speed filming in 2017 found that failed catches came with <b>bigger fish</b> and fish <b>farther from the mouth when it opened</b>. Wait for close, swallowable prey!'),
      still: T('<b>鳥被你騙過了！</b>扁扁的身體、皺皺的皮膚，趴著不動就像一片泡爛的枯葉。一動，就露餡了。', '<b>You fooled the bird!</b> With a flat body and wrinkly skin, lying still you look just like a soggy dead leaf. Move, and the game is up.'),
      brood: T(`<b>${cg.s.eggs} 隻小負子蟾破背而出！</b>真的負子蟾一次可以背上百顆卵，在背上的口袋裡長 12–20 週，出來時已經是<b>小蟾蜍的樣子</b>。`, `<b>${cg.s.eggs} little toads burst out of your back!</b> A real mother can carry a hundred or so eggs, which grow in her back pockets for 12–20 weeks and come out already <b>shaped like tiny toads</b>.`),
      ucla: T('<b>你重現了 2026 年的實驗！</b>側線關掉、水又暗，負子蟾還是靠<b>指尖</b>抓到魚。指尖的小瓣只佔前腳皮膚 8%，卻有 60% 的觸覺神經！', '<b>You recreated the 2026 experiment!</b> With the lateral line off and the water dark, the toads still caught fish with their <b>fingertips</b>. The lobes are 8% of the front-leg skin but hold 60% of its touch nerves!'),
    }[id];
  }
  function fixTalk() {
    const s = cg.s;
    if (cg.result === 'spotted') return T('改進：看到<b>👁️ 鳥在看</b>就把手放開，等牠飛走再吃。', 'Fix: when you see <b>👁️ the bird watching</b>, take your hands off and eat after it leaves.');
    if (cg.result === 'eggs') return T('改進：盯著那一對負子蟾，<b>翻到最上面、碰到橘色那段</b>再按。', 'Fix: watch the pair and press when they <b>reach the top, on the orange part</b>.');
    if (s.leafs + s.bigs > s.misses) return T('改進：<b>藍色是葉子、紅色是大魚</b>，只在黃色火花時咕嚕。', 'Fix: <b>blue is a leaf and red is a big fish</b>; gulp only on yellow sparks.');
    if (s.misses > 2) return T('改進：太早按會撲空、把魚嚇跑。<b>等牠碰到星星手指、游進虛線</b>再按。', 'Fix: pressing too early misses and scares the fish. <b>Wait until it touches your fingers and is inside the line</b>.');
    return T('改進：小魚小蝦會一直游過來，<b>看到黃色火花就咕嚕</b>，別讓體力用完。', 'Fix: prey keeps coming. <b>Gulp whenever you see yellow sparks</b> before your energy runs out.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'pocket') {
      if (rs.momQ === 1) return T('<b>答對了！</b>林蛙媽媽把很多卵產在水裡就離開；負子蟾媽媽的背只有這麼大，<b>卵比較少</b>，可是每一顆都有自己的房間，被背著保護好幾個月。空間有限，投入很多！', '<b>Right!</b> A common frog leaves lots of eggs in the water and swims away; a Surinam toad’s back is only so big, so she has <b>fewer eggs</b>, but each gets its own room and months of protection. Little space, lots of care!');
      if (rs.momQ === 0) return T('想一想：放在水裡的卵，有沒有人保護？', 'Think: who protects the eggs left in the water?');
      if (rs.swimOk) return T('卵包在皮膚裡，游泳也不會掉！現在比一比兩種媽媽：', 'Wrapped in skin, the eggs stay put while she swims! Now compare two mothers:');
      if (rs.skin >= 1) return T('每顆卵都有<b>自己的小房間</b>，上面還有蓋子。按「游泳測試」看看會不會掉！', 'Every egg now has <b>its own little room</b> with a lid. Press “Swim test” to see if any fall off!');
      if (rs.eggs >= POCKET_CELLS) return T('<b>背上滿了！</b>媽媽的背就這麼大，放不下更多卵。現在<b>按住</b>讓皮膚長厚，把卵包起來。', '<b>The back is full!</b> A mother’s back is only so big. Now <b>hold</b> to thicken the skin around the eggs.');
      if (rs.eggs >= 6) return T('可以繼續放，也可以<b>按住「皮膚長厚」</b>把卵包起來。沒包好就游泳，卵會掉喔！', 'Add more, or <b>hold “Thicken skin”</b> to wrap the eggs. Swim before they are wrapped and they will fall off!');
      return T('負子蟾媽媽的背就是<b>育嬰房</b>。點畫面，把卵一顆一顆放到背上（至少 6 顆）。', 'The mother’s back is a <b>nursery</b>. Tap to put eggs on her back one by one (at least 6).');
    }
    if (st === 'burst') {
      if (rs.burstQ === 0) return T('<b>答對了！</b>負子蟾也有小時候：有尾巴的<b>幼生</b>在口袋裡長大、長腳、尾巴縮掉，<b>變成小蟾蜍才出來</b>。只是沒有在水裡游的蝌蚪。（有些別種負子蟾會放出蝌蚪喔！）', '<b>Right!</b> Surinam toads do have a baby stage: tailed <b>larvae</b> grow in the pockets, grow legs and lose their tails, and <b>come out as toadlets</b>. There are just no swimming tadpoles. (Some other Pipa species do release tadpoles!)');
      if (rs.burstQ === 1) return T('再看一次口袋裡面：第 4 到 9 週，那個有尾巴的是什麼？', 'Look inside the pocket again: what is that tailed thing in weeks 4 to 9?');
      if (rs.week >= M.WEEK_MAX) return T('全部出來了！小蟾蜍從背上鑽出來時已經是<b>小蟾蜍的樣子</b>。問題來了：', 'All out! The young come out already <b>shaped like toads</b>. Here is a question:');
      if (rs.week >= 12) return T('<b>12 週</b>了，口袋的蓋子打開，小蟾蜍一隻一隻<b>破背而出</b>！', '<b>Week 12</b>: the lids open and the toadlets <b>burst out</b> one by one!');
      if (rs.week > 0.5) return T('繼續按住快轉，看口袋裡的寶寶怎麼長大。', 'Keep holding to fast-forward and watch the baby grow inside its pocket.');
      return T('卵在口袋裡要待好幾個月。<b>按住「時間快轉」</b>，看看口袋裡面發生什麼事！', 'The eggs stay in their pockets for months. <b>Hold “Fast-forward”</b> to see what happens inside!');
    }
    if (st === 'click') {
      if (rs.round >= M.SONGS.length) return T('<b>她游過來了！</b>負子蟾不像一般青蛙那樣呱呱叫，公蟾在水裡<b>喀、喀、喀</b>地叫；常見的說法是牠快速敲動喉嚨的<b>舌骨</b>。', '<b>She swims over!</b> Surinam toads do not croak like most frogs: males go <b>click, click, click</b> underwater, usually said to be made by snapping the <b>hyoid bone</b> in the throat.');
      if (rs.clickRes === 'bad') return T('不太一樣喔。<b>再聽一次</b>，注意快慢！', 'Not quite. <b>Listen again</b> and notice fast and slow!');
      return T('水底聽不到呱呱叫，公蟾用<b>喀喀聲</b>找女朋友。先<b>聽一次</b>，再照一樣的節奏按「喀！」。', 'No croaking down here: the male uses <b>clicks</b> to find a mate. <b>Listen once</b>, then tap “Click!” in the same rhythm.');
    }
    const f = rs.hide.toads.filter((t) => t.found).length;
    if (f >= 3) return T('<b>全部找到了！</b>扁扁的身體、三角形的頭、棕色斑紋，在落葉堆裡真的很難找。', '<b>You found them all!</b> Flat body, triangular head and brown blotches: they really are hard to spot among the leaves.');
    return T('河底的落葉堆裡躲了<b>三隻負子蟾</b>。仔細看三角形的頭和星星手指，點牠們！', '<b>Three Surinam toads</b> are hiding in the leaf litter. Look for triangular heads and star fingers, and tap them!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('負子蟾收集卡', 'Surinam toad cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) { const L0 = M.level(lv); return L0.loops ? T('背上 8 顆卵以上', '8 or more eggs on the back') : T(`${L0.par} 秒內`, `within ${L0.par} s`); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, loop = cg.s.phase === 'loop';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐸 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>💪 ${T('體力', 'Energy')}</span><b id="m-e">100</b></div>
            <div class="meter"><span id="m-l">${loop ? `🥚 ${T('背上的卵', 'Eggs on back')}` : `🐟 ${T('吃到', 'Eaten')}`}</span><b id="m-c">0</b></div>
          </div>
          <button class="cta act" id="gulp" type="button" ${auto ? 'disabled' : ''}>${loop ? `🥚 ${T('放卵！', 'Lay egg!')}` : `👄 ${T('咕嚕！張嘴吸', 'Gulp!')}`}</button>
          <p class="keys">${T('也可以點畫面。鍵盤：空白鍵', 'You can also tap the screen. Keyboard: Space')}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : lvNow().loops ? T('寶寶破背而出！', 'The babies burst out!') : T('吃飽了！', 'Full up!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ 撲空和吃錯 2 次以內（你 ${M.misses(cg.s)} 次）　★ ${starRule(cg.lv)}`, `★ Clear　★ At most 2 misses or wrong gulps (you: ${M.misses(cg.s)})　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：背上育兒研究站 →', 'Next: the back-brooding lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      const g = $('#gulp');
      if (g) { g.addEventListener('pointerdown', (e) => { e.preventDefault(); act(); g.classList.add('down'); }); const up = () => g.classList.remove('down'); g.addEventListener('pointerup', up); g.addEventListener('pointerleave', up); g.addEventListener('contextmenu', (e) => e.preventDefault()); }
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'pocket') {
        body = `<div class="two-btn"><button class="cta small" id="addegg" type="button" ${rs.skin > 0 ? 'disabled' : ''}>🥚 ${T('放一顆卵', 'Add an egg')}</button><button class="cta small hold" id="skin" type="button" ${rs.eggs < 6 || rs.skin >= 1 ? 'disabled' : ''}>🫳 ${T('按住：皮膚長厚', 'Hold: thicken skin')}</button></div>
          <button class="ghost wide" id="swim" type="button" ${rs.eggs < 6 || rs.swimOk || rs.swimT >= 0 ? 'disabled' : ''}>🏊 ${T('游泳測試', 'Swim test')}</button>
          ${rs.swimOk ? `<fieldset class="quiz"><legend><i>?</i>${T('哪一位媽媽，給每一顆寶寶比較多照顧？', 'Which mother gives each baby more care?')}</legend>
            <button type="button" data-q="mom" data-i="0" class="${rs.momQ === 0 ? 'wrong' : ''}" ${rs.momQ === 1 ? 'disabled' : ''}>🐸 ${T('林蛙：在水裡產一大團卵，就離開', 'Common frog: lays a big clump in the water and leaves')}</button>
            <button type="button" data-q="mom" data-i="1" class="${rs.momQ === 1 ? 'right' : ''}" ${rs.momQ === 1 ? 'disabled' : ''}>🎒 ${T('負子蟾：卵比較少，背在背上好幾個月', 'Surinam toad: fewer eggs, carried for months')}</button></fieldset>` : ''}`;
      } else if (st === 'burst') {
        body = `<button class="cta hold small" id="ff" type="button" ${rs.week >= M.WEEK_MAX ? 'disabled' : ''}>⏩ ${T('按住：時間快轉', 'Hold: fast-forward')}</button>
          ${rs.week >= M.WEEK_MAX ? `<fieldset class="quiz"><legend><i>?</i>${T('水裡看不到負子蟾的蝌蚪，就表示牠沒有「小時候（幼生）」嗎？', 'No Surinam toad tadpoles swim in the water. Does that mean there is no larval stage?')}</legend>
            <button type="button" data-q="larva" data-i="0" class="${rs.burstQ === 0 ? 'right' : ''}" ${rs.burstQ === 0 ? 'disabled' : ''}>🍯 ${T('不是，幼生在背上的口袋裡長大', 'No: the larvae grow inside the back pockets')}</button>
            <button type="button" data-q="larva" data-i="1" class="${rs.burstQ === 1 ? 'wrong' : ''}" ${rs.burstQ === 0 ? 'disabled' : ''}>🥚 ${T('對，卵直接變成小蟾蜍', 'Yes: the egg turns straight into a toadlet')}</button></fieldset>
            <button class="ghost wide" id="again" type="button">⟲ ${T('從第 0 週再看一次', 'Watch again from week 0')}</button>` : ''}`;
      } else if (st === 'click') {
        const fin = rs.round >= M.SONGS.length;
        body = fin ? `<button class="ghost wide" id="again" type="button">⟲ ${T('再唱一次', 'Sing again')}</button>` : `<div class="two-btn"><button class="cta small" id="listen" type="button" ${rs.listenT >= 0 ? 'disabled' : ''}>🔊 ${T('聽公蟾唱', 'Listen')}</button><button class="cta small act" id="clk" type="button" ${rs.listenT >= 0 || !rs.heard ? 'disabled' : ''}>🥁 ${T('喀！', 'Click!')}</button></div>`;
      } else {
        body = rs.hide.toads.every((t) => t.found) ? `<button class="ghost wide" id="again" type="button">🔄 ${T('換一個河底', 'A new riverbed')}</button>` : `<p class="keys">${T('直接點畫面上的負子蟾', 'Tap the toads on the screen')}</p>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('pocket') ? 'done' : ''}">${T('把卵包進育兒口袋，比一比兩種媽媽', 'Wrap the eggs in pockets and compare two mothers')}</li>
          <li class="${done('burst') ? 'done' : ''}">${T('快轉 20 週，看小蟾破背而出', 'Fast-forward 20 weeks to see the young burst out')}</li>
          <li class="${done('click') ? 'done' : ''}">${T('學會公蟾的三首喀喀情歌', 'Learn three click love songs')}</li>
          <li class="${done('hide') ? 'done' : ''}">${T('在落葉堆裡找到三隻負子蟾', 'Find three toads in the leaf litter')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>負子蟾博士</b>。<a href="${C.podcast.url}">聽 ${C.podcast.ep}</a> 聽更多枯葉大師的故事。`, `All four stations done! You are a <b>Surinam toad expert</b>. <a href="${C.podcast.url}">Listen to ${C.podcast.ep}</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => (b.dataset.q === 'mom' ? momAnswer(+b.dataset.i) : larvaAnswer(+b.dataset.i)); });
      $('#addegg')?.addEventListener('click', addEgg);
      bindHold($('#skin'), (on) => { rs.holding = on; });
      $('#swim')?.addEventListener('click', swimTest);
      bindHold($('#ff'), (on) => { if (on) ac(); rs.ff = on; });
      $('#listen')?.addEventListener('click', listen);
      const ck = $('#clk'); if (ck) ck.addEventListener('pointerdown', (e) => { e.preventDefault(); ac(); tapClick(); });
      $('#again')?.addEventListener('click', () => {
        if (st === 'burst') { rs.week = 0; rs.burstQ = labDone.burst ? 0 : null; }
        else if (st === 'click') { rs.round = 0; rs.heard = false; rs.clickRes = null; }
        else reshuffle();
        pop(600, 0.08); renderPanel();
      });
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
  let gameKey = '', labKey = '', lastPhase = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s;
    if (cg.stage === 'play' && s.phase !== lastPhase && lastPhase) { lastPhase = s.phase; renderPanel(); return; }
    lastPhase = s.phase;
    const me = $('#m-e'); if (me) { const v = String(Math.max(0, Math.round(s.energy))); if (me.textContent !== v) me.textContent = v; me.className = s.energy < 25 ? 'hot' : s.energy > 60 ? 'ok' : ''; }
    const mc = $('#m-c'); if (mc) { const v = s.phase === 'loop' ? String(s.eggs) : s.phase === 'carry' ? `${s.caught} · ${T(`第 ${Math.floor(s.week)} 週`, `wk ${Math.floor(s.week)}`)}` : `${s.caught} / ${lvNow().goal}`; if (mc.textContent !== v) mc.textContent = v; }
    const g = $('#gulp'); if (g) { const hot = s.phase === 'loop' ? M.offTop(s.loopA) <= M.WIN : !!(M.target(s) && M.KIND[M.target(s).kind].food && !M.watching(s)); g.classList.toggle('alert', hot && !cg.demo && !cg.auto); g.classList.toggle('freeze', M.watching(s)); g.classList.toggle('down', cg.pressT > 0); }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[lvNow().id].name)}：體力 ${Math.round(s.energy)}，吃到 ${s.caught} 隻。`, `${L(LEVEL_TEXT[lvNow().id].name)}: energy ${Math.round(s.energy)}, eaten ${s.caught}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    const sk = $('#skin'); if (sk) { const dis = rs.eggs < 6 || rs.skin >= 1; if (sk.disabled !== dis) sk.disabled = dis; }
    const sw = $('#swim'); if (sw) { const dis = rs.eggs < 6 || rs.swimOk || rs.swimT >= 0; if (sw.disabled !== dis) sw.disabled = dis; }
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`背上育兒研究站：${L(ST_TEXT[rs.st].name)}`, `Back-brooding lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; rs.holding = false; rs.ff = false;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('枯葉大師與最強背上育兒', 'The dead-leaf master and the best backpack nursery')}</p>
          <h1>${T('負子蟾的<em>河底埋伏</em>', 'The Surinam toad’s <em>riverbed ambush</em>')}</h1>
          <p class="sub">${T('沒有舌頭、手指是星星，背上還有育嬰房！當一隻像枯葉的負子蟾，靠指尖感覺水流抓小魚，再把寶寶背在背上。', 'No tongue, star-shaped fingers and a nursery on its back! Be a toad disguised as a dead leaf, catch fish by feeling the water with your fingertips, then carry your babies on your back.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🐸 ${T('河底埋伏', 'Riverbed ambush')}<small>${T('星星手指、枯葉、翻滾、背寶寶', 'Star fingers, leaves, somersaults, babies')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('育兒研究站', 'Brood lab')}<small>${T('育兒口袋、破背而出、喀喀聲、偽裝', 'Pockets, bursting out, clicks, disguise')}</small></span></button>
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
          <h2>${T('負子蟾的三個超能力', 'Three superpowers of the Surinam toad')}</h2>
          <div class="steps">
            <article><div class="ico">⭐</div><h3>${T('會「看」的指尖', 'Fingertips that “see”')}</h3><p>${T('負子蟾住在南美洲混濁的河底，眼睛很小。牠每根手指的尖端分岔成<b>星星一樣的小瓣</b>，敏感得像人的指尖，小魚一碰到就知道。牠<b>沒有舌頭</b>，一下子把嘴撐大，連水帶魚<b>吸進去</b>。', 'Surinam toads live on murky South American riverbeds and have tiny eyes. Each fingertip splits into <b>star-like lobes</b> about as sensitive as human fingertips, so they know the moment a fish brushes past. With <b>no tongue</b>, they suddenly expand the mouth and <b>suck in</b> water and fish together.')}</p></article>
            <article><div class="ico">🍂</div><h3>${T('枯葉隱身術', 'Dead-leaf disguise')}</h3><p>${T('扁扁的身體、三角形的頭、皺皺的皮膚和棕色斑紋，趴在落葉堆裡就像一片<b>泡爛的枯葉</b>。只要不動，天敵不容易發現牠，獵物也不知道危險就在旁邊。', 'A flat body, triangular head, wrinkly skin and brown blotches make it look like a <b>soggy dead leaf</b> in the leaf litter. As long as it keeps still, predators struggle to spot it and prey has no idea danger is right there.')}</p></article>
            <article><div class="ico">🎒</div><h3>${T('背上的育嬰房', 'A nursery on the back')}</h3><p>${T('爸爸媽媽在水裡<b>翻跟斗</b>，卵落到媽媽背上，皮膚長厚把每顆卵包進<b>小口袋</b>。大約 <b>12–20 週</b>後，幼生在口袋裡長成小蟾蜍，<b>破背而出</b>，所以水裡看不到牠的蝌蚪。公蟾則在水裡「喀喀」叫找對象。', 'The parents <b>somersault</b> through the water, the eggs land on the mother’s back and her skin grows around each one into a <b>little pocket</b>. After about <b>12–20 weeks</b> the larvae inside have turned into toadlets that <b>burst out</b>, so you never see its tadpoles swimming. Males call with underwater clicks.')}</p></article>
          </div>
          <p class="more">${T('負子蟾是野生動物，在水族館看到牠們，不要敲玻璃，也不要用手去摸。', 'Surinam toads are wild animals. If you see them at an aquarium, do not tap on the glass or try to touch them.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：亞馬遜河底的枯葉大師負子蟾，沒有舌頭、用星星手指抓魚，還把寶寶背在背上的小口袋裡，讓牠們破背而出！', 'This experiment game goes with this episode of Science Good Listen: the Surinam toad, the dead-leaf master of the Amazon riverbed, has no tongue, catches fish with star fingers and carries its babies in pockets on its back until they burst out!')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的雨林島聽故事', 'Listen on Rainforest Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); gameKey = ''; labKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'game') { act(); return; }
      if (rs.st === 'pocket') addEgg();
      else if (rs.st === 'burst' && rs.week < M.WEEK_MAX) { rs.ff = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (rs.st === 'click') tapClick();
      else if (rs.st === 'hide') { const [x, y] = toView(e); hideTap(x / (VIEW.w / 1000), y); }
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { rs.ff = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵／Enter＝咕嚕（翻滾時＝放卵）
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    const t = e.target, onBody = t === document.body || t === canvas || t.id === 'gulp' || t.id === 'clk';
    if (!onBody || (e.key !== ' ' && e.key !== 'Enter')) return;
    if (tab === 'game') { if (cg.stage === 'play' || (cg.stage === 'ready' && t.id !== 'gulp')) { act(); e.preventDefault(); } }
    else if (rs.st === 'click') { tapClick(); e.preventDefault(); }
    else if (rs.st === 'burst' && t !== document.body) { rs.ff = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ') rs.ff = false; });
  window.addEventListener('blur', () => { rs.ff = false; rs.holding = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { stepGame(dt); drawGame(); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      const sx = shake > 0 ? rnd(-5, 5) * shake : 0;
      ctx.save(); ctx.translate(sx, 0);
      if (rs.st === 'pocket') { stepPocket(dt); drawPocket(); } else if (rs.st === 'burst') { stepBurst(dt); drawBurst(); } else if (rs.st === 'click') { stepClick(dt); drawClick(); } else drawHide();
      ctx.restore();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__pipaback = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, addEgg, swimTest, momAnswer, larvaAnswer, listen, tapClick, hideTap, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); renderPanel(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
