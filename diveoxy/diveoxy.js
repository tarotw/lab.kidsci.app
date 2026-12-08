'use strict';
// 獨角鯨的長牙與深潛——慢慢靠近、用長牙敲暈鱈魚；留一份氧氣給回程；冰縫換氣、1500 公尺深海、虎鯨與心跳悖論、船的噪音（深潛獵人），
// 再到長牙研究室：長牙是哪一顆牙、長牙感測實驗、傳說還是真的。規則和數字在 diveoxy-model.js。
(() => {
  const C = window.CONFIG, M = window.DiveoxyModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'dive';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const EP = C.podcast.ep;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    cod: { ico: '🐟', name: ['敲暈北極鱈魚', 'Tap the Arctic cod'], short: ['鱈魚', 'Cod'] },
    ice: { ico: '🧊', name: ['冰縫換氣', 'Breathe at the cracks'], short: ['冰縫', 'Ice'] },
    deep: { ico: '🌊', name: ['1500 公尺深海', 'Down to 1500 metres'], short: ['深海', 'Deep'] },
    orca: { ico: '🐋', name: ['虎鯨來了！', 'Orcas are coming!'], short: ['虎鯨', 'Orcas'] },
    fjord: { ico: '🚢', name: ['真實事件：斯科斯比灣', 'Real event: Scoresby Sound'], short: ['峽灣', 'Fjord'] },
  };
  const READY = {
    cod: ['<b>點一下水裡</b>，獨角鯨就游過去。<b>慢慢靠近</b>鱈魚（游太快會嚇跑），長牙碰到魚就按<b>🦷 敲！</b>把牠敲暈，再游過去吸進嘴裡。吃 6 條，回到水面換氣就過關！', '<b>Tap the water</b> and the narwhal swims there. <b>Sneak up slowly</b> on the cod (rush in and they dart away). When the tusk touches a fish, press <b>🦷 Tap!</b> to stun it, then swim over and slurp it up. Eat 6, then come up for air to win!'],
    ice: ['冬天，海面結了冰，只有<b>冰縫</b>可以換氣。氧氣條上的<b>白線</b>是游回冰縫要用的氧氣：快碰到白線就回去換氣！', 'In winter the sea freezes over and you can only breathe at the <b>cracks</b> in the ice. The <b>white line</b> on the oxygen bar is the oxygen you need to swim back to a crack: when you get close to it, go back and breathe!'],
    deep: ['比目魚趴在 <b>1500 公尺</b>深、黑漆漆的海底！路很遠，<b>不要衝刺</b>：衝刺每一公尺花的氧氣多一倍。比目魚不用敲，<b>慢慢游過去</b>就能吸進嘴裡。', 'Halibut lie on the pitch-dark seabed <b>1500 metres</b> down! It is a long way, so <b>do not sprint</b>: sprinting costs twice as much oxygen for every metre. You do not need to tap halibut, just <b>glide in slowly</b> and slurp them up.'],
    orca: ['冰變少了，<b>虎鯨</b>游進北極！聽到虎鯨的叫聲，就往<b>左邊的淺灘浮冰</b>躲。被嚇到時，獨角鯨的心跳會慢到<b>每分鐘 4 下</b>，身體卻拚命游，氧氣掉得好快！', 'With less sea ice, <b>orcas</b> are swimming into the Arctic! When you hear an orca call, hide in the <b>shallow, icy water on the left</b>. When a narwhal is frightened, its heart slows to <b>4 beats a minute</b> while its body swims flat out, so its oxygen drains fast!'],
    fjord: ['真實事件：東格陵蘭的<b>斯科斯比灣</b>。一艘船開進峽灣，紅色的<b>噪音圈</b>裡太吵了：獨角鯨不敢獵食，還會越來越害怕。等船開過去，到安靜的地方再獵！', 'A real event: <b>Scoresby Sound</b> in East Greenland. A ship comes into the fjord, and inside the red <b>noise circle</b> it is too loud: the narwhal stops hunting and gets more and more scared. Wait for the ship to pass and hunt where it is quiet!'],
  };
  const FAIL = {
    o2: ['<b>沒氣了！</b>獨角鯨頭昏眼花，只好用最後一點力氣衝回水面，魚也沒吃到。', '<b>Out of oxygen!</b> The dizzy narwhal used its last bit of strength to rush back to the surface, without the fish.'],
    orca: ['<b>被虎鯨追上了！</b>虎鯨一口咬下去……還好只咬到水，獨角鯨嚇得逃走了。', '<b>The orca caught up!</b> Chomp… luckily it only bit water, and the narwhal fled in fright.'],
  };
  const FIX = {
    o2: ['改進：氧氣條上的<b>白線</b>是回程要用的氧氣，快碰到就<b>按「🫧 去換氣」</b>。少衝刺：衝刺每一公尺花的氧氣多一倍。', 'Fix: the <b>white line</b> on the oxygen bar is what the trip back costs. When you get close to it, <b>press “🫧 Breathe”</b>. Sprint less: sprinting costs twice the oxygen per metre.'],
    orca: ['改進：一聽到虎鯨的叫聲（右邊閃紅光），就往<b>左邊的淺灘浮冰</b>游，需要時按住<b>💨 衝刺</b>。虎鯨的背鰭很高，不容易鑽進擠滿浮冰的淺水。', 'Fix: as soon as you hear the orca call (a red flash on the right), swim to the <b>shallow, icy water on the left</b>, holding <b>💨 Sprint</b> if you must. Orcas have tall back fins and do not easily get into shallow water packed with ice.'],
  };
  const CLEAR = {
    cod: ['<b>吃飽了！</b>2017 年，無人機在加拿大的特倫布雷灣拍到獨角鯨用長牙<b>敲暈北極鱈魚</b>，再把魚吸進嘴裡。', '<b>Full up!</b> In 2017 drones over Tremblay Sound in Canada filmed narwhals <b>stunning Arctic cod with their tusks</b> and then sucking the fish into their mouths.'],
    ice: ['<b>算得剛剛好！</b>回程也要花氧氣，所以不能把氧氣全部花在獵食。冬天獨角鯨住在浮冰底下，靠冰縫換氣。', '<b>Perfect planning!</b> The trip back costs oxygen too, so you cannot spend it all on hunting. In winter narwhals live under the pack ice and breathe at the cracks.'],
    deep: ['<b>潛到 1500 公尺了！</b>獨角鯨冬天常常潛到 1500 公尺以上的海底，一次可以閉氣大約 25 分鐘。', '<b>You reached 1500 metres!</b> In winter narwhals often dive below 1500 metres to the seabed and can hold their breath for about 25 minutes.'],
    orca: ['<b>躲過虎鯨了！</b>被嚇到時，心跳慢不代表比較省氧氣：身體拚命游，氧氣照樣掉得很快。這就是<b>心跳悖論</b>。', '<b>You escaped the orcas!</b> A slow heart does not mean saving oxygen when you are scared: the body is swimming hard, so oxygen still drains fast. That is the <b>heart paradox</b>.'],
    fjord: ['<b>你在吵鬧的峽灣吃飽了！</b>科學家在斯科斯比灣發現：有船的噪音時，獨角鯨比較少深潛、也比較少獵食，就算船離得很遠也一樣。', '<b>You ate your fill in a noisy fjord!</b> In Scoresby Sound scientists found that with ship noise around, narwhals dived deep less and hunted less, even when the ship was far away.'],
  };
  const REC = {
    myth: { ico: '🦄', name: ['獨角獸的角', 'Unicorn horn'], text: ['以前歐洲有人把獨角鯨的長牙當成「獨角獸的角」，賣得非常貴。長牙的螺旋紋路，也影響了後來大家畫獨角獸角的樣子。', 'Long ago, narwhal tusks were sold in Europe as “unicorn horns” for huge prices. Their spiral shape also shaped how people drew unicorn horns ever since.'], how: ['答對「獨角獸的角」那題', 'Answer the unicorn-horn card'], date: ['中世紀', 'Middle Ages'] },
    tooth: { ico: '🦷', name: ['長牙是牙齒', 'The tusk is a tooth'], text: ['獨角鯨的長牙是一顆<b>犬齒</b>，通常是左邊那顆穿過上唇長出來，最長大約 3 公尺，表面的紋路是左旋的螺旋。', 'A narwhal tusk is a <b>canine tooth</b>, usually the left one, which grows out through the upper lip. It can be about 3 metres long, with a left-handed spiral on its surface.'], how: ['完成「這根角其實是……」', 'Finish “This horn is really a…”'], date: ['研究', 'Study'] },
    drone: { ico: '🚁', name: ['無人機拍到了', 'Caught on drone'], text: ['2017 年，研究人員用無人機在加拿大努納福特的特倫布雷灣拍到：獨角鯨用長牙輕輕敲北極鱈魚，把魚敲暈再吃掉。', 'In 2017 researchers used drones over Tremblay Sound, Nunavut, Canada, and filmed narwhals tapping Arctic cod with their tusks to stun them before eating them.'], how: ['過第 1 關', 'Clear level 1'], date: ['2017', '2017'] },
    breath: { ico: '🫧', name: ['閉氣 25 分鐘', 'A 25-minute breath'], text: ['獨角鯨一次可以閉氣大約 25 分鐘。牠們把氧氣存在血液和肌肉裡，不是只靠肺。可是回程也要用氧氣，所以要留一份！', 'A narwhal can hold its breath for about 25 minutes. It stores oxygen in its blood and muscles, not just its lungs. But the trip back uses oxygen too, so it must save some!'], how: ['氧氣用完一次', 'Run out of oxygen once'], date: ['潛水', 'Diving'] },
    deep: { ico: '🌊', name: ['1500 公尺深潛', 'A 1500-metre dive'], text: ['用衛星標籤追蹤發現：冬天獨角鯨會潛到 1500 公尺以上的海底找食物，最深紀錄大約 1800 公尺。', 'Satellite tags show that in winter narwhals dive below 1500 metres to the seabed to feed, with the deepest dives at about 1800 metres.'], how: ['過第 3 關', 'Clear level 3'], date: ['冬天', 'Winter'] },
    heart: { ico: '💓', name: ['心跳悖論', 'The heart paradox'], text: ['2017 年的研究：被嚇到的獨角鯨一邊拚命游、往深處逃，心跳卻慢到每分鐘 3、4 下。一般動物嚇到時不是「凍住」就是「逃跑」，牠們兩個一起做，很耗氧氣。', 'A 2017 study: frightened narwhals swam hard and dived deep to escape, yet their hearts slowed to 3 or 4 beats a minute. Most animals either freeze or flee; narwhals did both at once, which costs a lot of oxygen.'], how: ['被嚇到一次', 'Get frightened once'], date: ['2017', '2017'] },
    ship: { ico: '🚢', name: ['船的噪音', 'Ship noise'], text: ['科學家在東格陵蘭的斯科斯比灣幫獨角鯨戴上記錄器，發現有船的噪音時，牠們比較少深潛、也比較少獵食，就算噪音比海裡原本的聲音還小。', 'Scientists tagged narwhals in Scoresby Sound, East Greenland, and found that with ship noise around they dived deep less and hunted less, even when the noise was quieter than the sea’s natural background sound.'], how: ['過第 5 關', 'Clear level 5'], date: ['2023', '2023'] },
    narluga: { ico: '🐳', name: ['納魯加鯨', 'The narluga'], text: ['1990 年在格陵蘭西部找到一個奇怪的頭骨。2019 年科學家驗了它的 DNA：牠的媽媽是獨角鯨、爸爸是白鯨，是兩種鯨的混血寶寶「納魯加鯨」。', 'A strange skull was found in West Greenland in 1990. In 2019 scientists tested its DNA: its mother was a narwhal and its father a beluga, a hybrid called a “narluga”.'], how: ['完成長牙研究室', 'Finish the tusk lab'], date: ['2019', '2019'] },
  };
  // 長牙研究室：傳說還是真的？
  const MYTH_TEXT = {
    unicorn: { ico: '🦄', q: ['以前歐洲有人把獨角鯨的長牙當成「獨角獸的角」來賣。', 'Long ago in Europe, people sold narwhal tusks as “unicorn horns”.'], why: ['<b>真的！</b>長牙賣得非常貴，還被當成寶物。', '<b>True!</b> Tusks sold for huge prices and were treated as treasures.'] },
    skewer: { ico: '🍢', q: ['獨角鯨用長牙把魚串起來吃。', 'Narwhals skewer fish on their tusks to eat them.'], why: ['<b>傳說！</b>無人機拍到的是：用長牙<b>輕輕敲暈</b>鱈魚，再把魚吸進嘴裡。', '<b>Myth!</b> The drones filmed them <b>tapping cod to stun them</b>, then sucking the fish into their mouths.'] },
    females: { ico: '♀️', q: ['大部分的公獨角鯨有長牙，母的大多沒有。', 'Most male narwhals have a tusk, and most females do not.'], why: ['<b>真的！</b>不過也有少數母的長出長牙。', '<b>True!</b> A few females do grow one, though.'] },
    two: { ico: '✌️', q: ['有的獨角鯨有兩根長牙。', 'Some narwhals have two tusks.'], why: ['<b>真的！</b>很少見，右邊那顆犬齒也長出來，博物館裡有這種頭骨。', '<b>True!</b> It is rare: the right canine grows out too. Museums have skulls like this.'] },
    narluga: { ico: '🐳', q: ['獨角鯨和白鯨生過混血寶寶。', 'A narwhal and a beluga once had a baby together.'], why: ['<b>真的！</b>2019 年科學家用 DNA 證明：格陵蘭的一個頭骨是獨角鯨媽媽和白鯨爸爸的寶寶，叫「納魯加鯨」。', '<b>True!</b> In 2019 scientists used DNA to show that a skull from Greenland belonged to the baby of a narwhal mother and a beluga father: a “narluga”.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-diveoxy-records', []).filter((k) => REC[k]);
  let best = load('kidsci-diveoxy-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-diveoxy-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  let autoTop = -1;   // 自動過關（測試用）解鎖到哪一關，不存起來
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, Math.max(c.length ? Math.max(...c) + 1 : 0, autoTop)); };
  const dg = { lv: 0, s: M.start(0), stage: 'ready', target: null, drag: false, sprintBtn: false, keys: { up: 0, down: 0, left: 0, right: 0, sprint: false }, tapReq: false, tries: 1, demo: false, auto: false, endT: 0, stars: 0, newBest: false, showRec: null, fresh: null, acc: 0, cam: { x: 10, d: 6 }, sonar: [], ecg: [], beat: 0, seen: {}, result: null };
  const lb = { stage: 'tooth', q: 0, pick: null, wrong: null, grow: 0, tried: {}, dip: null, dipT: 0, hrShow: M.TUSK_HR.rest, sPick: null, sWrong: null, m: 0, mPick: null, mWrong: false, auto: false };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); dg.fresh = id; save('kidsci-diveoxy-records', records);
    floatText(`${REC[id].ico} ${T('新的紀錄卡！', 'New record card!')}`, null, null, true);
    return true;
  }

  // ---------- 聲音（可以關）----------
  const audio = { on: true, ctx: null, out: null, noise: null, roar: null };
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
        let lastOut = 0;
        for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; lastOut = (lastOut + 0.02 * w) / 1.02; d[i] = lastOut * 3.2 + w * 0.25; }
        audio.noise = buf;
      }
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return audio.ctx;
    } catch { return null; }
  }
  function tone(type, f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a || !audio.noise) return;
    const t = a.currentTime + delay, src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = audio.noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, rnd(1)); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.35, 0.2, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const knock = () => { tone('triangle', 900, 300, 0.08, 0.16); burst('bandpass', 2400, 1200, 0.06, 0.1, 0, 3); };
  const bonk = () => { tone('square', 520, 180, 0.16, 0.09); tone('sine', 1500, 1400, 0.12, 0.06, 0.06); };
  const slurp = () => { tone('sine', 300, 900, 0.18, 0.12); burst('lowpass', 900, 300, 0.2, 0.08); };
  const spout = () => { burst('highpass', 1200, 3000, 0.5, 0.14); tone('sine', 180, 120, 0.3, 0.05); };
  const swish = () => burst('bandpass', 1800, 500, 0.25, 0.08, 0, 1.5);
  const thump = (g = 0.22) => { tone('sine', 70, 40, 0.18, g); tone('sine', 60, 35, 0.16, g * 0.7, 0.16); };
  const orcaCall = () => { tone('sine', 1800, 900, 0.5, 0.06); tone('sine', 1400, 2200, 0.35, 0.05, 0.5); tone('sine', 2000, 1000, 0.5, 0.05, 0.85); };
  function setRoar(level, cutoff = 160, ramp = 0.6) {
    const a = ac(); if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; f.frequency.value = cutoff; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start();
      audio.roar = { f, g };
    }
    audio.roar.g.gain.cancelScheduledValues(t); audio.roar.g.gain.setTargetAtTime(Math.max(0.0001, level), t, ramp / 3);
    audio.roar.f.frequency.setTargetAtTime(cutoff, t, ramp / 3);
  }
  const stopRoar = () => { if (audio.roar) setRoar(0, 100, 0.25); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRoar(); });
  const buzz = (p) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒關係 */ } };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, flash = 0, narrow = false;
  let U = 16, cam = { s: 16, ox: 0, oy: 0 };
  const VIEW = { x0: -500, x1: 500, y0: -320, y1: 320 };   // 長牙研究室的虛擬畫面
  function fit() {
    if (tab === 'dive') {
      U = clamp(ch / 30, 10, 21);
      const l = M.level(dg.lv), vw = cw / U, vh = ch / U;
      let cx = dg.cam.x, cd = dg.cam.d;
      cx = vw >= l.W + 4 ? l.W / 2 : clamp(cx, vw / 2 - 2, l.W + 2 - vw / 2);
      const fmax = Math.max(...l.floor.map((p) => p[1]));
      const topD = -Math.max(3.5, ((l.orca || l.ship ? 108 : 80)) / U);   // 上面留空間給氧氣條，獨角鯨在水面時才不會被蓋住
      cd = clamp(cd, topD + vh / 2, Math.max(topD + vh / 2, fmax + 3 - vh / 2));
      cam = { s: U, ox: cw / 2 - cx * U, oy: ch / 2 - cd * U };
      return;
    }
    const V = narrow ? { x0: -320, x1: 320, y0: -320, y1: 320 } : VIEW;
    const w = V.x1 - V.x0, h = V.y1 - V.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (V.x0 + w / 2) * s, oy: ch / 2 - (V.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 430;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 畫面座標寫字。 */
  function text(str, px, py, { size = 13, color = '#fff', align = 'left', weight = 700, outline = 'rgba(4,14,28,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, px, py); ctx.fillStyle = color; ctx.fillText(str, px, py);
  }
  /** 世界座標寫字（會留在畫面裡）。 */
  function label(str, x, y, opt = {}) {
    screen();
    ctx.font = `${opt.weight || 700} ${opt.size || 13}px ${FONT}`;
    const w = ctx.measureText(str).width;
    text(str, clamp(sx(x), w / 2 + 8, Math.max(w / 2 + 8, cw - w / 2 - 8)), sy(y), { ...opt, align: 'center' });
    world();
  }
  /** 飄出來的字：一樣的字合併，不一樣的往下錯開。x、y 是世界座標（null＝畫面中間上面）。 */
  function floatText(str, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    const px = x == null ? cw / 2 : sx(x), py = y == null ? ch * 0.36 : sy(y);
    el.style.left = `${clamp(px, 110, cw - 110)}px`; el.style.top = `${clamp(py, 120, ch - 70) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy -= 3 * dt; p.vx += Math.sin(time * 5 + p.rot) * dt; if (p.y < 0.1 && tab === 'dive') p.life = 0; }
      else if (p.kind === 'confetti') { p.vy += 4 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spray') p.vy += 14 * dt;
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${0.7 * Math.min(1, a * 2)})`; ctx.lineWidth = p.r * 0.3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'spray') { ctx.fillStyle = `rgba(235,250,255,${Math.min(1, a * 1.5)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#ffe58a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(4, 14) * k; puff(x + rnd(-1, 1) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.16, 0.3) * k, rnd(1.5, 2.6), cols[i % cols.length]); }
  }

  // =========================================================
  // 玩法一：深潛獵人
  // =========================================================
  const DT = 1 / 120;
  const lvNow = () => M.level(dg.lv);
  function resetDive() {
    Object.assign(dg, { s: M.start(dg.lv), stage: 'ready', target: null, drag: false, sprintBtn: false, tapReq: false, demo: false, auto: false, endT: 0, stars: 0, newBest: false, acc: 0, sonar: [], seen: {}, result: null });
    dg.keys = { up: 0, down: 0, left: 0, right: 0, sprint: false };
    dg.cam = { x: dg.s.x + 8, d: 8 };
    parts.length = 0; stopRoar(); $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || dg.stage === 'dive' || !M.LEVELS[i]) return;
    ac(); dg.lv = i; dg.tries = 1; dg.showRec = null; resetDive(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startDive(demo = false) {
    if (dg.stage === 'dive') return;
    ac(); if (dg.stage !== 'ready') resetDive();
    dg.demo = !!demo; dg.stage = 'dive'; dg.showRec = null; dg.fresh = null;
    spout(); renderPanel(); scrollToGame();
  }
  function retry() { if (dg.stage === 'dive') return; dg.tries++; resetDive(); startDive(); }
  function demo() { if (dg.stage === 'dive') return; resetDive(); startDive(true); }
  function tapTusk() { if (dg.stage !== 'dive' || dg.demo || dg.auto) return; ac(); dg.tapReq = true; }
  function goAir() {
    if (dg.stage !== 'dive' || dg.demo || dg.auto) return;
    ac(); const a = M.nearestAir(dg.lv, dg.s.x); dg.target = { x: a.x, d: -1 }; pop(760, 0.06);
  }
  function finish(res) {
    const s = dg.s; dg.endT = 0; stopRoar(); dg.sprintBtn = false; dg.drag = false;
    const h = M.headPos(s);
    if (res === 'win') {
      dg.stage = 'win'; dg.stars = M.stars(s, dg.lv);
      confetti(h.x, h.d - 1, 1); ding(); setTimeout(ding, 240); setTimeout(() => pop(1560, 0.1), 480); buzz([30, 40, 30]);
      floatText(T('吃飽了，換口氣！', 'Full up, deep breath!'), h.x, h.d - 3, true);
      if (dg.auto) autoTop = Math.max(autoTop, dg.lv + 1);
      if (!dg.demo && !dg.auto) {
        dg.newBest = dg.stars > (best[dg.lv] || 0);
        if (dg.newBest) { best[dg.lv] = dg.stars; save('kidsci-diveoxy-stars', best); }
        const id = lvNow().id;
        if (id === 'cod') unlock('drone');
        if (id === 'deep') unlock('deep');
        if (id === 'fjord') unlock('ship');
      }
    } else {
      dg.stage = 'fail'; dg.result = res; shake = 0.5; flash = 1;
      if (res === 'orca') { burst('lowpass', 600, 80, 0.5, 0.3); tone('sawtooth', 200, 60, 0.4, 0.08); }
      else { tone('sine', 700, 200, 0.6, 0.13); for (let i = 0; i < 14; i++) puff(h.x + rnd(-1, 1), h.d, rnd(-1, 1), rnd(-4, -1), 'bubble', rnd(0.2, 0.5), rnd(0.8, 1.6)); }
      buzz([60, 40, 120]);
      floatText(res === 'orca' ? T('🐋 喀嚓！', '🐋 Chomp!') : T('😵 沒氣了！', '😵 Out of air!'), h.x, h.d - 3, true);
      if (!dg.demo && !dg.auto && res === 'o2') unlock('breath');
    }
    dg.result = res; renderPanel();
  }
  /** 玩家的 input：手指點的地方、鍵盤方向、衝刺、敲。 */
  function playerInput() {
    const s = dg.s, h = M.headPos(s), k = dg.keys;
    const kx = k.right - k.left, kd = k.down - k.up;
    if (kx || kd) { const l = Math.hypot(kx, kd); dg.target = { x: h.x + kx / l * 11, d: h.d + kd / l * 11, key: true }; }
    else if (dg.target && dg.target.key) dg.target = null;
    return { tx: dg.target ? dg.target.x : null, td: dg.target ? dg.target.d : null, sprint: dg.sprintBtn || k.sprint, tap: dg.tapReq };
  }
  let heartSnd = 0;
  function stepDive(dt) {
    stepParts(dt);
    const lv = dg.lv, l = lvNow();
    if (dg.stage === 'dive') {
      const inp = dg.demo || dg.auto ? M.autopilot(dg.s, lv) : playerInput();
      dg.tapReq = false; dg.input = inp;
      dg.acc += dt;
      let first = true;
      while (dg.acc >= DT && dg.stage === 'dive') {
        dg.acc -= DT;
        const s = M.step(dg.s, first ? inp : { ...inp, tap: false }, DT, lv); first = false;
        const h = M.headPos(s);
        for (const e of s.ev) {
          if (e === 'tap') { knock(); }
          else if (e === 'hit') { knock(); bonk(); buzz(25); const tp = M.tipPos(s); for (let i = 0; i < 10; i++) puff(tp.x, tp.d, rnd(-4, 4), rnd(-4, 4), 'spark', rnd(0.12, 0.25), rnd(0.3, 0.6)); if (!dg.seen.hit) floatText(T('💫 敲暈了！快吃', '💫 Stunned! Eat it'), tp.x, tp.d - 2); dg.seen.hit = true; }
          else if (e === 'eat') { slurp(); floatText(`🐟 ${s.eaten} / ${l.goal}`, h.x, h.d - 2.5); for (let i = 0; i < 5; i++) puff(h.x, h.d, rnd(-1, 1), rnd(-2, 0), 'bubble', rnd(0.15, 0.3), rnd(0.6, 1)); }
          else if (e === 'scare') { if (!dg.seen.scareSnd || Math.random() < 0.3) swish(); dg.seen.scareSnd = true; if (!dg.seen.scare) floatText(T('💨 太快了，魚嚇跑了！', '💨 Too fast, the fish fled!'), h.x, h.d - 3); dg.seen.scare = true; }
          else if (e === 'breath') { spout(); for (let i = 0; i < 26; i++) puff(h.x - 0.3, -0.2, rnd(-2, 2), rnd(-11, -5), 'spray', rnd(0.12, 0.26), rnd(0.6, 1.1)); }
          else if (e === 'dive') { for (let i = 0; i < 8; i++) puff(s.x, s.d, rnd(-1, 1), rnd(-2, 0), 'bubble', rnd(0.15, 0.35), rnd(0.6, 1.2)); }
          else if (e === 'panic') { flash = 0.8; shake = 0.4; thump(0.3); buzz([80, 60, 80]); floatText(T('💓 心跳只剩每分鐘 4 下！', '💓 Heart down to 4 beats a minute!'), null, null, true); if (!dg.demo && !dg.auto) unlock('heart'); }
          else if (e === 'orca') { orcaCall(); flash = 0.6; floatText(T('🐋 虎鯨來了！快躲到淺灘', '🐋 Orcas! Hide in the shallows'), null, null, true); }
          else if (e === 'orcagone') { pop(700, 0.08); floatText(T('虎鯨走了', 'The orcas left'), null, null); }
          else if (e === 'noisy' && !dg.seen.noisy) { floatText(T('🔊 太吵了，不能獵食！', '🔊 Too noisy to hunt!'), h.x, h.d - 3); dg.seen.noisy = true; setTimeout(() => { dg.seen.noisy = false; }, 1800); }
        }
        if (s.res) { finish(s.res); break; }
      }
      const s = dg.s;
      // 船的噪音：越近越大聲
      if (s.ship) { const sd = M.shipDist(s); setRoar(clamp(0.32 * (1 - sd / 90), 0.0001, 0.3), 140 + 120 * (sd < l.ship.R ? 1 : 0), 0.5); }
      // 深海的回聲定位：每 1.6 秒「喀答」一圈
      if (l.dark && s.d > 25 && Math.floor(s.t / 1.6) !== Math.floor((s.t - dt) / 1.6)) { const h = M.headPos(s); dg.sonar.push({ x: h.x, d: h.d, r: 0 }); tone('square', 3200, 2800, 0.03, 0.025); tone('square', 3200, 2800, 0.03, 0.02, 0.06); }
      // 心跳聲（嚇到時才聽得到：咚……咚）
      const bpm = M.heart(s); heartSnd += dt * bpm / 60;
      if (heartSnd >= 1) { heartSnd -= 1; if (s.fear > 60 || s.panic > 0) thump(0.2); }
    } else if (dg.stage === 'fail' || dg.stage === 'win') dg.endT += dt;
    for (const r of dg.sonar) r.r += dt * 24;
    while (dg.sonar.length && dg.sonar[0].r > 40) dg.sonar.shift();
    // 心電圖
    const bpm = M.heart(dg.s); dg.beat += dt * bpm / 60;
    if (dg.beat >= 1) dg.beat -= 1;
    dg.ecg.push(dg.beat < 0.06 ? Math.sin(dg.beat / 0.06 * Math.PI) * (dg.beat < 0.03 ? 1 : -0.4) : 0);
    if (dg.ecg.length > 150) dg.ecg.shift();
    // 鏡頭
    const s = dg.s, k = reduce ? 1 : Math.min(1, dt * 3), fd = failRise();
    dg.cam.x += (s.x + Math.cos(s.head) * 3 - dg.cam.x) * k; dg.cam.d += ((fd ?? s.d) - dg.cam.d) * k;
    updateDive();
  }

  /** 沒氣失敗時，獨角鯨慢慢浮上水面的深度（鏡頭也跟著）。 */
  function failRise() { if (dg.stage !== 'fail' || dg.result !== 'o2') return null; const up = Math.min(1, dg.endT / 1.5); return dg.s.d - (dg.s.d - 0.6) * up; }
  // ---------- 畫深潛獵人 ----------
  const SPOTS = Array.from({ length: 16 }, (_, i) => ({ x: -2.2 + (i * 0.29) % 4.4, y: -0.75 + ((i * 7) % 5) * 0.13, r: 0.08 + (i % 3) * 0.04 }));
  /** 獨角鯨：在 (x, d)、方向 ang；swing 敲的動作 0–1。 */
  function narwhal(x, d, ang, { swing = 0, sp = 0, scared = 0, dizzy = false, k = 1 } = {}) {
    ctx.save(); ctx.translate(x, d); ctx.rotate(ang); if (Math.cos(ang) < 0) ctx.scale(1, -1); ctx.scale(k, k);
    const tail = Math.sin(time * (3 + sp * 0.7)) * (0.18 + sp * 0.02);
    // 尾鰭
    ctx.save(); ctx.translate(-2.75, 0); ctx.rotate(tail);
    ctx.fillStyle = '#56636f';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.5, -0.9, -1.1, -0.95); ctx.quadraticCurveTo(-0.8, -0.3, -0.75, 0); ctx.quadraticCurveTo(-0.8, 0.3, -1.1, 0.95); ctx.quadraticCurveTo(-0.5, 0.9, 0, 0); ctx.fill();
    ctx.restore();
    // 身體
    const g = ctx.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, '#6d7a86'); g.addColorStop(0.55, '#a8b3bc'); g.addColorStop(1, '#e8edf0');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(2.65, 0.05);
    ctx.bezierCurveTo(2.7, -0.75, 1.4, -1.05, 0.2, -1.0); ctx.bezierCurveTo(-1.2, -0.95, -2.2, -0.5, -2.85, -0.12);
    ctx.lineTo(-2.85, 0.12); ctx.bezierCurveTo(-2.2, 0.55, -1.0, 0.95, 0.3, 0.95); ctx.bezierCurveTo(1.6, 0.95, 2.6, 0.7, 2.65, 0.05); ctx.fill();
    // 斑點
    ctx.fillStyle = 'rgba(40,52,64,.55)';
    for (const p of SPOTS) { ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.3, p.r, 0.3, 0, 7); ctx.fill(); }
    // 胸鰭
    ctx.fillStyle = '#5d6a76'; ctx.save(); ctx.translate(1.3, 0.55); ctx.rotate(0.5 + Math.sin(time * 3) * 0.15); ctx.beginPath(); ctx.ellipse(-0.35, 0.15, 0.55, 0.2, 0, 0, 7); ctx.fill(); ctx.restore();
    // 眼睛、嘴
    if (dizzy) { ctx.strokeStyle = '#1b2633'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(1.85, -0.35); ctx.lineTo(2.1, -0.1); ctx.moveTo(2.1, -0.35); ctx.lineTo(1.85, -0.1); ctx.stroke(); }
    else { ctx.fillStyle = '#1b2633'; ctx.beginPath(); ctx.arc(2.0, -0.22, scared ? 0.16 : 0.11, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(2.04, -0.26, 0.04, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(40,52,64,.7)'; ctx.lineWidth = 0.06; ctx.beginPath();
    if (scared) ctx.arc(2.35, 0.25, 0.12, 0, 7); else ctx.arc(2.15, 0.05, 0.35, 0.5, 1.2);
    ctx.stroke();
    // 長牙（敲的時候擺一下）
    const sw = swing > 0 ? Math.sin(swing * Math.PI) * -0.42 : 0;
    ctx.save(); ctx.translate(2.55, -0.05); ctx.rotate(sw);
    const tg = ctx.createLinearGradient(0, -0.2, 0, 0.2); tg.addColorStop(0, '#fff7e2'); tg.addColorStop(1, '#d9c9a2');
    ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(0, -0.17); ctx.lineTo(M.TUSK, -0.02); ctx.lineTo(M.TUSK, 0.02); ctx.lineTo(0, 0.17); ctx.fill();
    ctx.strokeStyle = 'rgba(150,125,80,.7)'; ctx.lineWidth = 0.035;
    for (let t = 0.2; t < M.TUSK - 0.2; t += 0.34) { const w = 0.17 * (1 - t / M.TUSK); ctx.beginPath(); ctx.moveTo(t, -w); ctx.lineTo(t + 0.22, w); ctx.stroke(); }
    if (swing > 0) { ctx.strokeStyle = `rgba(255,240,170,${swing})`; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(0, 0, M.TUSK, -0.1, 0.5); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
  }
  function orcaDraw(x, d, ang) {
    ctx.save(); ctx.translate(x, d); ctx.rotate(ang); if (Math.cos(ang) < 0) ctx.scale(1, -1); ctx.scale(1.35, 1.35);
    const tail = Math.sin(time * 6) * 0.25;
    ctx.save(); ctx.translate(-2.8, 0); ctx.rotate(tail); ctx.fillStyle = '#10151c';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.5, -0.9, -1.2, -1); ctx.quadraticCurveTo(-0.8, -0.3, -0.8, 0); ctx.quadraticCurveTo(-0.8, 0.3, -1.2, 1); ctx.quadraticCurveTo(-0.5, 0.9, 0, 0); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#10151c';
    ctx.beginPath(); ctx.moveTo(-0.2, -0.9); ctx.lineTo(-0.6, -2.6); ctx.lineTo(0.5, -0.95); ctx.fill();   // 高高的背鰭
    ctx.beginPath(); ctx.ellipse(0, 0, 2.9, 1.05, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f3f6f8'; ctx.beginPath(); ctx.ellipse(0.6, 0.55, 2.0, 0.42, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1.55, -0.38, 0.45, 0.17, -0.2, 0, 7); ctx.fill();   // 眼睛旁邊的白斑
    ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(2.3, -0.2, 0.08, 0, 7); ctx.fill();
    ctx.restore();
  }
  function fishDraw(f, glow = 0) {
    ctx.save(); ctx.translate(f.x, f.d);
    if (f.kind === 'cod') {
      const face = f.flee > 0 ? Math.sign(f.fx) || 1 : -Math.sin(f.ph) >= 0 ? 1 : -1;
      ctx.scale(face, 1);
      if (f.stun > 0) ctx.rotate(Math.PI + Math.sin(time * 6) * 0.2);
      ctx.fillStyle = glow ? '#e8fbff' : '#b9c3b4';
      ctx.beginPath(); ctx.ellipse(0, 0, 0.85, 0.3, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.7, 0); ctx.lineTo(-1.2, -0.32); ctx.lineTo(-1.15, 0.32); ctx.fill();
      ctx.fillStyle = 'rgba(80,90,70,.6)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-0.4 + i * 0.25, -0.1, 0.05, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#1b2633'; ctx.beginPath(); ctx.arc(0.55, -0.06, 0.07, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = glow ? '#ffe8c4' : '#8b6b4a';
      ctx.beginPath(); ctx.ellipse(0, 0, 1.3, 0.36, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-1.1, 0); ctx.lineTo(-1.7, -0.35); ctx.lineTo(-1.7, 0.35); ctx.fill();
      ctx.fillStyle = 'rgba(50,35,20,.6)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-0.7 + i * 0.35, (i % 2) * 0.1 - 0.05, 0.08, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0.75, -0.22, 0.12, 0, 7); ctx.arc(1.0, -0.2, 0.12, 0, 7); ctx.fill();
      ctx.fillStyle = '#1b2633'; ctx.beginPath(); ctx.arc(0.77, -0.22, 0.06, 0, 7); ctx.arc(1.02, -0.2, 0.06, 0, 7); ctx.fill();
    }
    ctx.restore();
    if (f.stun > 0) { // 頭上轉圈圈的星星
      ctx.fillStyle = '#ffe066';
      for (let i = 0; i < 3; i++) { const a = time * 5 + i * 2.1; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * 0.8, f.d - 0.7 + Math.sin(a) * 0.25, 0.13, 0, 7); ctx.fill(); }
    }
  }
  /** 海水的顏色：越深越暗。 */
  function waterColor(d) {
    const t = clamp(d / 120, 0, 1);
    const a = [38, 120, 150], b = [8, 38, 70], c = [2, 8, 20];
    const m = t < 0.4 ? a.map((v, i) => v + (b[i] - v) * (t / 0.4)) : b.map((v, i) => v + (c[i] - v) * ((t - 0.4) / 0.6));
    return `rgb(${m.map(Math.round).join(',')})`;
  }
  function drawDive() {
    const s = dg.s, l = lvNow(), lv = dg.lv;
    const xa = wx(0) - 2, xb = wx(cw) + 2, ya = wy(0), yb = wy(ch);
    // 天空和海水
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    const top = Math.max(0, ya), bot = Math.max(0, yb);
    g.addColorStop(0, waterColor(top)); g.addColorStop(1, waterColor(bot));
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    if (ya < 0) {
      const sky = ctx.createLinearGradient(0, 0, 0, sy(0));
      sky.addColorStop(0, '#9fc3dd'); sky.addColorStop(1, '#e2eef5');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, sy(0));
    }
    world();
    // 光線
    if (ya < 30) { ctx.fillStyle = 'rgba(200,240,255,.05)'; for (let i = 0; i < 6; i++) { const x0 = Math.floor(xa / 14) * 14 + i * 14 + Math.sin(time * 0.3 + i) * 2; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 3, 0); ctx.lineTo(x0 + 10, 30); ctx.lineTo(x0 + 4, 30); ctx.fill(); } }
    // 遠方的山（水面上）
    if (ya < 0) { ctx.fillStyle = '#c8d8e4'; ctx.beginPath(); ctx.moveTo(xa, 0); for (let x = xa; x <= xb; x += 2) ctx.lineTo(x, -1.2 - 1.6 * Math.abs(Math.sin(x * 0.07 + 1)) - 0.8 * Math.sin(x * 0.23)); ctx.lineTo(xb, 0); ctx.fill(); }
    // 水面
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.12; ctx.beginPath(); for (let x = xa; x <= xb; x += 0.5) ctx.lineTo(x, Math.sin(x * 0.8 + time * 2) * 0.08); ctx.stroke();
    // 冰：有 holes 的關卡整片是冰；淺灘區有浮冰
    if (l.holes) {
      ctx.fillStyle = '#eef6fb';
      let x = 0; const edges = [...l.holes].sort((p, q) => p[0] - q[0]);
      const slab = (a, b) => { if (b - a <= 0) return; ctx.beginPath(); ctx.moveTo(a, -0.4); ctx.lineTo(b, -0.4); for (let t = b; t >= a; t -= 0.8) ctx.lineTo(t, M.ICE - 0.1 + 0.25 * Math.sin(t * 2.3)); ctx.closePath(); ctx.fill(); };
      for (const [a, b] of edges) { slab(Math.max(x, xa - 2), a); x = b; }
      slab(x, l.W + 4);
      ctx.fillStyle = '#bfe1f0'; for (const [a, b] of edges) { ctx.fillRect(a - 0.15, -0.4, 0.3, M.ICE); ctx.fillRect(b - 0.15, -0.4, 0.3, M.ICE); }
      // 冰縫的標示
      for (const [a, b] of edges) label(T('🫧 冰縫', '🫧 Crack'), (a + b) / 2, M.ICE + 1.4, { size: 13 });
    }
    if (l.safeX || l.id === 'cod') {
      const floes = l.safeX ? 7 : 3;
      for (let i = 0; i < floes; i++) {
        const fx = l.safeX ? 1 + i * (l.safeX / floes) + Math.sin(time * 0.4 + i) * 0.3 : 20 + i * 19 + Math.sin(time * 0.3 + i) * 0.6, fw = l.safeX ? 1.6 + (i % 3) * 0.5 : 2.5;
        ctx.fillStyle = '#eef6fb'; ctx.beginPath(); ctx.moveTo(fx - fw / 2, -0.25); ctx.lineTo(fx + fw / 2, -0.25); ctx.lineTo(fx + fw / 2 - 0.3, 0.7); ctx.lineTo(fx - fw / 2 + 0.2, 0.6); ctx.fill();
        ctx.fillStyle = 'rgba(190,225,240,.6)'; ctx.fillRect(fx - fw / 2 + 0.2, 0.3, fw - 0.5, 0.3);
      }
      if (l.safeX) {
        ctx.fillStyle = 'rgba(160,240,200,.08)'; ctx.fillRect(0, 0, l.safeX, 12);
        ctx.strokeStyle = 'rgba(160,240,200,.5)'; ctx.setLineDash([0.6, 0.5]); ctx.lineWidth = 0.1; ctx.beginPath(); ctx.moveTo(l.safeX, 0); ctx.lineTo(l.safeX, M.floorAt(lv, l.safeX)); ctx.stroke(); ctx.setLineDash([]);
        label(T('🛟 淺灘浮冰（安全）', '🛟 Icy shallows (safe)'), l.safeX / 2, 6.5, { size: narrow ? 11 : 13, color: '#bff5d8' });
      }
    }
    // 船和噪音圈
    if (s.ship) {
      const shx = s.ship.x, R = l.ship.R;
      for (let i = 0; i < 4; i++) { const r = ((time * 9 + i * (R / 4)) % R); ctx.strokeStyle = `rgba(255,110,90,${0.35 * (1 - r / R)})`; ctx.lineWidth = 0.25; ctx.beginPath(); ctx.arc(shx, 0, r, 0, Math.PI); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,110,90,.55)'; ctx.setLineDash([1, 0.8]); ctx.lineWidth = 0.15; ctx.beginPath(); ctx.arc(shx, 0, R, 0, Math.PI); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#28394a'; ctx.beginPath(); ctx.moveTo(shx - 5, -0.3); ctx.lineTo(shx + 5, -0.3); ctx.lineTo(shx + 3.8, 0.9); ctx.lineTo(shx - 4.2, 0.9); ctx.fill();
      ctx.fillStyle = '#d64b3b'; ctx.fillRect(shx - 2.5, -2.1, 4, 1.8); ctx.fillStyle = '#f2f2f2'; ctx.fillRect(shx - 1.9, -1.8, 0.6, 0.5); ctx.fillRect(shx - 0.9, -1.8, 0.6, 0.5);
      ctx.fillStyle = '#28394a'; ctx.fillRect(shx + 0.6, -3.2, 0.7, 1.2);
      // 螺旋槳
      ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(shx + 5.4 + i * 0.6, 0.6 + Math.sin(time * 9 + i) * 0.1, 0.18, 0, 7); ctx.fill(); }
      label(T('🔊 噪音圈', '🔊 Noise zone'), shx, Math.min(R * 0.55, 14), { size: narrow ? 11 : 13, color: '#ffc2b6' });
    }
    // 海底
    const fl = (x) => M.floorAt(lv, x);
    ctx.fillStyle = '#2c2a26'; ctx.beginPath(); ctx.moveTo(xa, fl(xa) + 60);
    for (let x = xa; x <= xb; x += 0.8) ctx.lineTo(x, fl(x) + 0.25 * Math.sin(x * 1.7));
    ctx.lineTo(xb, fl(xb) + 60); ctx.fill();
    ctx.fillStyle = '#4a4339'; for (let x = Math.floor(xa); x <= xb; x += 3) { ctx.beginPath(); ctx.ellipse(x + 1, fl(x + 1) + 0.1, 0.9, 0.35, 0, Math.PI, 0); ctx.fill(); }
    // 深度刻度
    screen();
    for (let dd = 0; dd < 200; dd += 10) { const py = sy(dd); if (py < 20 || py > ch - 30 || dd === 0) continue; ctx.fillStyle = 'rgba(200,230,255,.35)'; ctx.fillRect(cw - 14, py, 10, 1.5); text(`${dd * 10} m`, cw - 18, py, { size: 11, align: 'right', color: 'rgba(220,240,255,.75)', weight: 600 }); }
    world();
    // 海雪（深海慢慢飄下來的小白點）
    if (yb > 25) { ctx.fillStyle = 'rgba(220,240,255,.35)'; for (let i = 0; i < 70; i++) { const px = ((i * 37.7) % 120) - 6, pd = 20 + ((i * 53.3 + time * 0.6) % 140); if (px > xa && px < xb && pd > ya && pd < yb) { ctx.beginPath(); ctx.arc(px + Math.sin(time * 0.7 + i) * 0.3, pd, 0.07 + (i % 3) * 0.03, 0, 7); ctx.fill(); } } }
    // 魚
    for (const f of s.fish) if (!f.eaten) fishDraw(f);
    // 虎鯨
    if (s.orca) { const o = s.orca; if (o.on || o.x < l.W + 10) orcaDraw(o.x, o.d, Math.atan2(o.vd, o.vx || -0.01)); }
    // 手指點的地方
    if (dg.stage === 'dive' && dg.target && !dg.target.key && !dg.demo && !dg.auto) {
      ctx.strokeStyle = 'rgba(255,225,140,.85)'; ctx.lineWidth = 0.12; const r = 0.8 + 0.15 * Math.sin(time * 6);
      ctx.beginPath(); ctx.arc(dg.target.x, Math.max(-0.5, dg.target.d), r, 0, 7); ctx.stroke();
    }
    // 獨角鯨
    const sp = M.speedOf(s), panic = s.panic > 0;
    if (dg.stage === 'fail' && dg.result === 'o2') {
      const up = Math.min(1, dg.endT / 1.5), fd = failRise(), flat = Math.cos(s.head) >= 0 ? 0 : Math.PI;
      narwhal(s.x, fd, s.head + (flat - s.head) * up, { dizzy: true });
      ctx.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.1; ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * 1.2, fd - 1.6 + Math.sin(a) * 0.3, 0.2, 0, 7); ctx.fill(); }
    } else if (dg.stage === 'fail' && dg.result === 'orca') {
      narwhal(s.x - Math.min(1, dg.endT) * 8, s.d, Math.PI, { scared: 1, sp: 12 });
    } else if (dg.stage === 'win') {
      // 過關：浮到水面擺平、噴氣
      const k = Math.min(1, dg.endT * 1.5), flat = Math.cos(s.head) >= 0 ? 0 : Math.PI;
      let diff = flat - s.head; while (diff > Math.PI) diff -= 2 * Math.PI; while (diff < -Math.PI) diff += 2 * Math.PI;
      narwhal(s.x, s.d + (0.55 - s.d) * k, s.head + diff * k, { sp: 1 });
      if (Math.random() < 0.3 && dg.endT < 2.5) puff(s.x + Math.cos(s.head + diff * k) * 1.4, -0.3, rnd(-1.5, 1.5), rnd(-10, -6), 'spray', rnd(0.12, 0.24), rnd(0.5, 0.9));
    } else narwhal(s.x, s.d, s.head, { swing: s.swing, sp, scared: panic || s.fear > 60 ? 1 : 0 });
    // 敲得到的範圍（長牙尖端的小圈）
    if (dg.stage === 'dive' && s.fish.some((f) => !f.eaten && M.FISH[f.kind].tap && f.stun <= 0 && f.flee <= 0 && M.inReach(s, f))) {
      const tp = M.tipPos(s); ctx.strokeStyle = `rgba(255,230,120,${0.6 + 0.4 * Math.sin(time * 12)})`; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.arc(tp.x, tp.d, 1.1, 0, 7); ctx.stroke();
      if (!dg.demo && !dg.auto) label(T('🦷 敲！', '🦷 Tap!'), tp.x, tp.d - 1.8, { size: 16, color: '#ffe58a' });
    }
    drawParts();
    // 深海很暗：只看得到身邊，加上回聲定位的圈圈
    if (l.dark) {
      const h = M.headPos(s), dark = clamp((s.d - (l.id === 'deep' ? 20 : 40)) / 50, 0, 0.92);
      if (dark > 0) {
        screen();
        const rg = ctx.createRadialGradient(sx(h.x), sy(h.d), U * 3, sx(h.x), sy(h.d), U * 11);
        rg.addColorStop(0, 'rgba(0,4,12,0)'); rg.addColorStop(1, `rgba(0,4,12,${dark})`);
        ctx.fillStyle = rg; ctx.fillRect(0, 0, cw, ch);
        world();
        for (const r of dg.sonar) {
          ctx.strokeStyle = `rgba(140,230,255,${0.5 * (1 - r.r / 40)})`; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(r.x, r.d, r.r, 0, 7); ctx.stroke();
          for (const f of s.fish) { if (f.eaten) continue; const fd = Math.hypot(f.x - r.x, f.d - r.d); if (Math.abs(fd - r.r) < 6 || (fd < r.r && r.r - fd < 14)) { ctx.globalAlpha = clamp(1 - (r.r - fd) / 14, 0, 1) * 0.9; fishDraw(f, 1); ctx.globalAlpha = 1; } }
        }
        if (s.d > 30) label(T('〰 喀答喀答（回聲定位）', '〰 Click click (echolocation)'), h.x, h.d + 3.6, { size: 11, color: 'rgba(170,235,255,.85)' });
        // 暗的地方也看得到噪音圈的邊
        if (s.ship) { ctx.strokeStyle = 'rgba(255,110,90,.6)'; ctx.setLineDash([1, 0.8]); ctx.lineWidth = 0.15; ctx.beginPath(); ctx.arc(s.ship.x, 0, l.ship.R, 0, Math.PI); ctx.stroke(); ctx.setLineDash([]); }
      }
    }
    // 氧氣不夠回程時：指向最近的換氣點
    if (dg.stage === 'dive' && !s.air) {
      const need = M.returnNeed(s, lv);
      if (s.o2 < need + 15) {
        const a = M.nearestAir(lv, s.x), h = M.headPos(s), ang = Math.atan2(a.d - h.d, a.x - h.x);
        ctx.save(); ctx.translate(h.x + Math.cos(ang) * 3.5, h.d + Math.sin(ang) * 3.5); ctx.rotate(ang);
        ctx.fillStyle = `rgba(255,255,255,${0.6 + 0.4 * Math.sin(time * 10)})`; ctx.beginPath(); ctx.moveTo(1.2, 0); ctx.lineTo(-0.4, -0.7); ctx.lineTo(-0.4, 0.7); ctx.fill(); ctx.restore();
        label(T('🫧 快回去換氣！', '🫧 Go back and breathe!'), h.x, h.d - 3.6, { size: 15, color: '#fff' });
      }
    }
    // 害怕的紅色閃光、虎鯨要來的警告
    screen();
    const fear = s.fear / 100;
    if (fear > 0.3 || flash > 0 || (s.orca && s.orca.warn)) {
      const warn = s.orca && s.orca.warn ? 0.35 + 0.25 * Math.sin(time * 14) : 0;
      const a = Math.max(flash * 0.5, (fear - 0.3) * 0.5, warn);
      const vg = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
      vg.addColorStop(0, 'rgba(255,40,40,0)'); vg.addColorStop(1, `rgba(255,40,40,${a})`);
      ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch);
      if (s.orca && s.orca.warn) text(T('🐋 虎鯨的叫聲！', '🐋 Orca calls!'), cw - 14, ch / 2, { size: 16, align: 'right', color: '#ffd2c8' });
    }
    hud();
    world();
  }
  /** 畫面上的資訊：左上氧氣條（白線＝回程要用的氧氣）＋吃到幾條、深度；右下心電圖。 */
  function hud() {
    const s = dg.s, l = lvNow();
    const x0 = 10, y0 = 10, bw = Math.min(250, cw - 140), bh = 18;
    // 氧氣條
    ctx.fillStyle = 'rgba(4,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, bw + 54, 30, 10); ctx.fill();
    text('🫧', x0 + 6, y0 + 15, { size: 16 });
    const bx = x0 + 30, by = y0 + 6, inner = bw + 14;
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(bx, by, inner, bh, 7); ctx.fill();
    const o = clamp(s.o2 / 100, 0, 1), need = clamp(M.returnNeed(s, dg.lv) / 100, 0, 1);
    const low = s.o2 < M.returnNeed(s, dg.lv) + 15;
    // 三格顏色：肺、血液、肌肉（示意）
    const og = ctx.createLinearGradient(bx, 0, bx + inner, 0);
    og.addColorStop(0, low ? '#ff6a55' : '#5fd0ff'); og.addColorStop(0.5, low ? '#ff9a55' : '#7fe6d0'); og.addColorStop(1, low ? '#ffc070' : '#b8f5a8');
    ctx.fillStyle = og; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(4, inner * o), bh, 7); ctx.fill();
    if (dg.stage === 'dive' && !s.air) { ctx.fillStyle = '#fff'; ctx.fillRect(bx + inner * need - 1.5, by - 4, 3, bh + 8); }
    text(`${Math.round(s.o2)}`, bx + inner - 6, by + bh / 2, { size: 12, align: 'right', color: '#fff' });
    // 第二排：吃到幾條、深度、害怕
    const y1 = y0 + 36;
    const depth = Math.max(0, Math.round(s.d * 10 / 10) * 10);
    const info = `🐟 ${s.eaten}/${l.goal}   ⬇ ${depth} m`;
    ctx.font = `700 14px ${FONT}`; const iw = ctx.measureText(info).width + 18;
    ctx.fillStyle = 'rgba(4,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y1, iw, 26, 9); ctx.fill();
    text(info, x0 + 9, y1 + 13, { size: 14 });
    if (l.orca || l.ship) {
      const fx = x0, fy = y1 + 32, fw = Math.min(160, cw - 150);
      ctx.fillStyle = 'rgba(4,14,28,.72)'; ctx.beginPath(); ctx.roundRect(fx, fy, fw + 34, 22, 8); ctx.fill();
      text('😨', fx + 5, fy + 11, { size: 13 });
      ctx.fillStyle = '#0b1626'; ctx.fillRect(fx + 28, fy + 7, fw, 8);
      ctx.fillStyle = s.panic > 0 ? '#ff4040' : '#ff9a6a'; ctx.fillRect(fx + 28, fy + 7, fw * s.fear / 100, 8);
    }
    // 心電圖（右下）
    const ew = narrow ? 128 : 170, eh = 46, ex = cw - ew - 10, ey = ch - eh - 26;
    ctx.fillStyle = 'rgba(4,14,28,.78)'; ctx.beginPath(); ctx.roundRect(ex, ey, ew, eh, 10); ctx.fill();
    const bpm = M.heart(s), slow = bpm <= 4;
    ctx.strokeStyle = slow ? '#ff6a6a' : '#7dffb0'; ctx.lineWidth = 2; ctx.beginPath();
    const n = dg.ecg.length, gw = ew - 64;
    for (let i = 0; i < n; i++) { const px = ex + 6 + gw * (i / 149), py = ey + eh / 2 + 4 - dg.ecg[i] * 15; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.stroke();
    text(`💓${Math.round(bpm)}`, ex + ew - 6, ey + 16, { size: 15, align: 'right', color: slow ? '#ff8a8a' : '#c8ffd9' });
    text(T('下/分', 'bpm'), ex + ew - 6, ey + 34, { size: 11, align: 'right', color: '#a9bacb', weight: 600 });
    if (slow && dg.stage === 'dive') text(T('心跳悖論！', 'Heart paradox!'), ex + ew / 2, ey - 10, { size: 13, align: 'center', color: '#ff9a9a' });
  }

  // =========================================================
  // 玩法二：長牙研究室
  // =========================================================
  function labTooth(i) {
    const Q = M.TOOTH_Q[lb.q]; if (!Q || lb.stage !== 'tooth' || lb.pick === Q.ans) return;
    ac();
    if (Q.opts[i] === Q.ans) { lb.pick = Q.ans; lb.wrong = null; ding(); if (lb.q === 1) lb.grow = 0.001; }
    else { lb.wrong = Q.opts[i]; tone('square', 220, 160, 0.18, 0.06); buzz(40); }
    renderPanel();
  }
  function labToothNext() {
    if (lb.q < M.TOOTH_Q.length - 1) { lb.q++; lb.pick = null; lb.wrong = null; pop(600, 0.1); }
    else { lb.stage = 'sensor'; labDone.tooth = true; save('kidsci-diveoxy-lab', labDone); unlock('tooth'); pop(700, 0.1); }
    renderPanel();
  }
  function labDip(cup) {
    if (lb.stage !== 'sensor' || lb.dipT > 0) return;
    ac(); lb.dip = cup; lb.dipT = 2.6; lb.tried[cup] = true; burst('lowpass', 800, 200, 0.3, 0.08); renderPanel();
  }
  function labSensorPick(which) {
    if (lb.stage !== 'sensor' || lb.sPick === 'salt') return;
    ac();
    if (which === 'salt') { lb.sPick = 'salt'; lb.sWrong = null; ding(); labDone.sensor = true; save('kidsci-diveoxy-lab', labDone); }
    else { lb.sWrong = which; tone('square', 220, 160, 0.18, 0.06); buzz(40); }
    renderPanel();
  }
  function labToMyth() { lb.stage = 'myth'; lb.m = 0; lb.mPick = null; lb.mWrong = false; pop(700, 0.1); renderPanel(); }
  function labMyth(ans) {
    const c = M.MYTHS[lb.m]; if (!c || lb.mPick !== null) return;
    ac();
    if (ans === c.ans) {
      lb.mPick = ans; lb.mWrong = false; ding(); confettiLab();
      if (c.id === 'unicorn') unlock('myth');
    } else { lb.mWrong = true; tone('square', 220, 160, 0.18, 0.06); buzz(40); }
    renderPanel();
  }
  function labMythNext() {
    if (lb.m < M.MYTHS.length - 1) { lb.m++; lb.mPick = null; lb.mWrong = false; pop(600, 0.1); }
    else { lb.stage = 'done'; labDone.myth = true; save('kidsci-diveoxy-lab', labDone); unlock('narluga'); confettiLab(); ding(); setTimeout(ding, 220); }
    renderPanel();
  }
  function labReset() { Object.assign(lb, { stage: 'tooth', q: 0, pick: null, wrong: null, grow: 0, tried: {}, dip: null, dipT: 0, sPick: null, sWrong: null, m: 0, mPick: null, mWrong: false }); parts.length = 0; renderPanel(); }
  function confettiLab() { for (let i = 0; i < 60; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 360); puff(rnd(-80, 80), 60, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(5, 9), rnd(1.2, 2), ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4'][i % 5]); } }
  function stepLab(dt) {
    for (const p of parts) if (p.kind === 'confetti') p.vy += 300 * dt;
    stepParts(dt);
    if (lb.grow > 0 && lb.grow < 1) { lb.grow = Math.min(1, lb.grow + dt * 0.45); if (lb.grow >= 1) { ding(); renderPanel(); } }
    if (lb.dipT > 0) {
      lb.dipT -= dt;
      const target = lb.dipT < 1.6 ? M.TUSK_HR[lb.dip] : M.TUSK_HR.rest;
      lb.hrShow += (target - lb.hrShow) * Math.min(1, dt * 3);
      if (lb.dipT <= 0) { lb.dipT = 0; renderPanel(); }
    }
    updateLab();
  }
  function labHead(x, y, k, { tusk = 1, xray = false } = {}) {
    // 側面的大獨角鯨頭（虛擬畫面座標）
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const g = ctx.createLinearGradient(0, -110, 0, 110); g.addColorStop(0, '#6d7a86'); g.addColorStop(0.6, '#aab4bd'); g.addColorStop(1, '#e8edf0');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-300, -110); ctx.bezierCurveTo(-60, -140, 120, -110, 150, -10); ctx.bezierCurveTo(160, 60, 60, 110, -300, 110); ctx.fill();
    ctx.fillStyle = 'rgba(40,52,64,.5)'; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.ellipse(-280 + (i * 53) % 330, -90 + ((i * 37) % 70), 10, 7, 0.3, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#1b2633'; ctx.beginPath(); ctx.arc(70, -40, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(74, -44, 4, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(40,52,64,.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(110, 10, 40, 0.4, 1.2); ctx.stroke();
    if (xray) {
      ctx.fillStyle = 'rgba(120,200,255,.18)'; ctx.beginPath(); ctx.ellipse(40, 0, 130, 70, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(190,235,255,.8)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.ellipse(40, 0, 130, 70, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    if (tusk > 0) {
      const len = 360 * tusk;
      const tg = ctx.createLinearGradient(0, -12, 0, 12); tg.addColorStop(0, '#fff7e2'); tg.addColorStop(1, '#d9c9a2');
      ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(120, -22); ctx.lineTo(120 + len, -6); ctx.lineTo(120 + len, -2); ctx.lineTo(120, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(150,125,80,.75)'; ctx.lineWidth = 2.5;
      for (let t = 10; t < len - 10; t += 22) { const w = 11 * (1 - t / 380); ctx.beginPath(); ctx.moveTo(120 + t, -11 - w); ctx.lineTo(120 + t + 14, -11 + w); ctx.stroke(); }
    }
    ctx.restore();
  }
  function drawLab() {
    const nv = narrow, F = (n) => Math.round(n * (nv ? 1.65 : 1));   // 手機：虛擬畫面比較窄、字放大
    const font = (w, n) => { ctx.font = `${w} ${F(n)}px ${FONT}`; };
    // 背景：北極的海
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#0f3a55'); g.addColorStop(1, '#051425');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-480 + i * 190, -320); ctx.lineTo(-420 + i * 190, -320); ctx.lineTo(-330 + i * 190, 320); ctx.lineTo(-390 + i * 190, 320); ctx.fill(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (lb.stage === 'tooth') {
      if (lb.q === 0) {
        const hx = nv ? -250 : -240, hk = nv ? 0.6 : 1;
        labHead(hx, nv ? -30 : 0, hk, { tusk: 1, xray: lb.pick === 'tooth' });
        font(800, 40); ctx.fillStyle = '#ffe58a';
        ctx.fillText(lb.pick ? T('🦷 是牙齒！', '🦷 A tooth!') : '❓', nv ? 150 : 260, nv ? -150 : -90);
        if (lb.pick) { // 牙根在頭骨裡
          ctx.fillStyle = '#fff2c9'; ctx.beginPath(); ctx.ellipse(hx + 90 * hk, (nv ? -30 : 0) - 18 * hk, 40 * hk, 10 * hk, 0, 0, 7); ctx.fill();
          font(700, 22); ctx.fillStyle = '#d4f1ff'; ctx.fillText(T('牙根長在上顎骨裡', 'Its root sits in the upper jaw'), nv ? 0 : -150, nv ? 150 : 110);
        }
      } else {
        // 從上面往下看的頭：左右兩顆犬齒
        ctx.save(); ctx.translate(0, nv ? 125 : 120);
        const hb = nv ? 90 : 160;
        ctx.fillStyle = '#9aa6b0'; ctx.beginPath(); ctx.ellipse(0, 0, 150, 190, 0, Math.PI, 0); ctx.lineTo(150, hb); ctx.lineTo(-150, hb); ctx.fill();
        ctx.fillStyle = 'rgba(40,52,64,.5)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(-120 + (i * 47) % 240, -100 + ((i * 29) % (hb + 60)), 9, 6, 0.3, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#1b2633'; ctx.beginPath(); ctx.arc(-135, -40, 10, 0, 7); ctx.arc(135, -40, 10, 0, 7); ctx.fill();
        const grow = lb.pick === 'left' ? lb.grow : 0;
        ctx.fillStyle = '#fff2c9'; ctx.beginPath(); ctx.ellipse(-38, -150, 12, 22, 0, 0, 7); ctx.ellipse(38, -150, 12, 22, 0, 0, 7); ctx.fill();
        if (grow > 0) {
          const len = 270 * grow;
          ctx.fillStyle = '#f3e7c6'; ctx.beginPath(); ctx.moveTo(-50, -160); ctx.lineTo(-40, -160 - len); ctx.lineTo(-36, -160 - len); ctx.lineTo(-26, -160); ctx.fill();
          ctx.strokeStyle = 'rgba(150,125,80,.8)'; ctx.lineWidth = 2.5;
          for (let t = 8; t < len - 6; t += 18) { const w = 12 * (1 - t / 300); ctx.beginPath(); ctx.moveTo(-38 - w, -160 - t); ctx.lineTo(-38 + w, -160 - t - 10); ctx.stroke(); }
          if (grow >= 1) { font(700, 24); ctx.fillStyle = '#ffe58a'; ctx.fillText(T('↺ 左旋的螺旋', '↺ Left-handed spiral'), nv ? 120 : 150, -300); }
        }
        font(800, 30);
        ctx.fillStyle = lb.wrong === 'left' ? '#ff8a7a' : '#d4f1ff'; ctx.fillText(T('左', 'Left'), -100, -150);
        ctx.fillStyle = lb.wrong === 'right' ? '#ff8a7a' : '#d4f1ff'; ctx.fillText(T('右', 'Right'), 100, -150);
        ctx.restore();
        font(700, 20); ctx.fillStyle = 'rgba(212,241,255,.85)';
        wrap(T('從上面往下看獨角鯨的頭（嘴巴朝上）', 'Looking down on the head (mouth at the top)'), 0, nv ? 250 : 295, nv ? 600 : 900, F(24));
      }
    } else if (lb.stage === 'sensor') {
      const dipping = lb.dipT > 0, prog = dipping ? clamp((2.6 - lb.dipT) / 1.6, 0, 1) : 0;
      if (!nv) labHead(-470, -70, 0.7, { tusk: 1 });
      // 杯子
      const cy = nv ? 40 : 60;
      const cups = [['fresh', nv ? -150 : -120, '#7fd0ff', T('淡水', 'Fresh water')], ['salt', nv ? 150 : 160, '#5fb0a0', T('鹹的海水', 'Salt water')]];
      for (const [id, x, col, name] of cups) {
        const on = lb.dip === id && dipping;
        ctx.fillStyle = 'rgba(220,240,255,.18)'; ctx.strokeStyle = 'rgba(220,240,255,.7)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x - 80, cy); ctx.lineTo(x - 64, cy + 160); ctx.lineTo(x + 64, cy + 160); ctx.lineTo(x + 80, cy); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col; ctx.globalAlpha = 0.65; ctx.beginPath(); ctx.moveTo(x - 75, cy + 40); ctx.lineTo(x - 64, cy + 156); ctx.lineTo(x + 64, cy + 156); ctx.lineTo(x + 75, cy + 40); ctx.fill(); ctx.globalAlpha = 1;
        if (id === 'salt') { ctx.fillStyle = '#fff'; for (let i = 0; i < 8; i++) ctx.fillRect(x - 50 + i * 13, cy + 90 + (i % 3) * 18, 5, 5); }
        font(800, 24); ctx.fillStyle = lb.tried[id] ? '#ffe58a' : '#d4f1ff';
        ctx.fillText(`${id === 'salt' ? '🧂' : '💧'} ${name}${lb.tried[id] ? ' ✓' : ''}`, x, cy + 200 + (nv ? 10 : 0));
        if (on) { // 長牙尖端泡進去
          const t0 = nv ? cy - 55 : cy - 100;
          ctx.fillStyle = '#f3e7c6'; ctx.beginPath(); ctx.moveTo(x - 8, t0); ctx.lineTo(x - 2, cy + 80); ctx.lineTo(x + 2, cy + 80); ctx.lineTo(x + 8, t0); ctx.fill();
          ctx.strokeStyle = 'rgba(150,125,80,.7)'; ctx.lineWidth = 2; for (let t = t0 + 5; t < cy + 70; t += 16) { ctx.beginPath(); ctx.moveTo(x - 7, t); ctx.lineTo(x + 7, t + 8); ctx.stroke(); }
        }
      }
      // 長牙放大圖：小管子裡的水和神經訊號
      const mx = nv ? 0 : 250, my = nv ? -248 : -200, mw = nv ? 300 : 210;
      ctx.fillStyle = 'rgba(5,20,37,.85)'; ctx.strokeStyle = 'rgba(190,235,255,.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(mx - mw, my - (nv ? 60 : 90), mw * 2, nv ? 130 : 180, 22); ctx.fill(); ctx.stroke();
      const iw = mw - 20, ih = nv ? 30 : 40;
      ctx.fillStyle = '#f3e7c6'; ctx.fillRect(mx - iw, my - ih, iw * 2, ih * 2);
      ctx.fillStyle = '#e8a0a0'; ctx.fillRect(mx - iw, my - 8, iw * 2, 16);   // 中間的牙髓和神經
      const n = Math.floor(iw * 2 / 27);
      for (let i = 0; i < n; i++) {
        const tx = mx - iw + 10 + i * 27;
        ctx.strokeStyle = 'rgba(120,90,50,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, my - ih); ctx.lineTo(tx + 4, my - 8); ctx.moveTo(tx, my + ih); ctx.lineTo(tx + 4, my + 8); ctx.stroke();
        if (dipping && prog > 0.1) { const wy = (my - ih) + (ih - 8) * Math.min(1, prog * 1.6); ctx.fillStyle = lb.dip === 'salt' ? '#5fe0c0' : '#7fd0ff'; ctx.beginPath(); ctx.arc(tx + 2, wy, 4, 0, 7); ctx.fill(); }
      }
      if (dipping && prog > 0.5) { const px = mx + iw - ((time * 300) % (iw * 2)); ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(px, my, 10, 0, 7); ctx.fill(); }
      font(700, 18); ctx.fillStyle = '#d4f1ff';
      ctx.fillText(nv ? T('長牙的小管子 → 神經 → 🧠', 'Tiny tubes → nerve → 🧠') : T('放大：長牙上千萬個小管子 → 神經 → 大腦 🧠', 'Zoomed in: millions of tiny tubes → nerve → brain 🧠'), mx, my + (nv ? 50 : 70));
      // 心跳
      const hx = nv ? -170 : -470, hy = nv ? -165 : 120, hw = nv ? 340 : 230, hh = nv ? 90 : 110;
      ctx.fillStyle = 'rgba(5,20,37,.85)'; ctx.beginPath(); ctx.roundRect(hx, hy, hw, hh, 18); ctx.fill();
      ctx.textAlign = 'left'; font(800, nv ? 26 : 40); ctx.fillStyle = lb.hrShow > 58 ? '#ff9a8a' : '#c8ffd9';
      ctx.fillText(`💓 ${lb.hrShow.toFixed(0)}`, hx + 18, hy + (nv ? 30 : 40));
      font(600, nv ? 12 : 18); ctx.fillStyle = '#a9bacb'; ctx.fillText(T('每分鐘心跳（平均）', 'Heartbeats a minute (average)'), hx + 18, hy + (nv ? 70 : 88));
      ctx.textAlign = 'center';
    } else if (lb.stage === 'myth') {
      const c = M.MYTHS[lb.m], X = MYTH_TEXT[c.id];
      ctx.fillStyle = '#f6efe2'; ctx.beginPath(); ctx.roundRect(-300, -270, 600, 470, 30); ctx.fill();
      font(400, 110); ctx.fillText(X.ico, 0, -140);
      font(800, 30); ctx.fillStyle = '#1d2433';
      wrap(L(X.q), 0, 50, 540, F(38));
      if (lb.mPick !== null) {
        ctx.save(); ctx.translate(170, -200); ctx.rotate(-0.25);
        ctx.strokeStyle = c.ans ? '#2f9a5a' : '#c2410c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-110, -45, 220, 90, 16); ctx.stroke();
        ctx.font = `900 ${nv ? 58 : 46}px ${FONT}`; ctx.fillStyle = c.ans ? '#2f9a5a' : '#c2410c'; ctx.fillText(c.ans ? T('真的', 'TRUE') : T('傳說', 'MYTH'), 0, 2);
        ctx.restore();
      }
      font(700, 22); ctx.fillStyle = '#d4f1ff'; ctx.fillText(T(`第 ${lb.m + 1} / ${M.MYTHS.length} 張`, `Card ${lb.m + 1} / ${M.MYTHS.length}`), 0, 250);
    } else {
      // 完成：納魯加鯨
      labHead(nv ? -230 : -300, nv ? -90 : -40, nv ? 0.5 : 0.75, { tusk: 1 });
      font(400, 120); ctx.fillText('🐳', nv ? 170 : 250, nv ? -90 : -40);
      font(800, 34); ctx.fillStyle = '#ffe58a';
      wrap(T('+ 白鯨 = 納魯加鯨！', '+ beluga = narluga!'), nv ? 0 : 230, nv ? 140 : 100, nv ? 600 : 500, F(40));
    }
    ctx.textBaseline = 'alphabetic';
    drawParts();
  }
  function wrap(str, x, y, maxW, lh) {
    const words = lang ? str.split(' ') : [...str]; const lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + (lang ? ' ' : '') + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    lines.forEach((ln, i) => ctx.fillText(ln, x, y + (i - (lines.length - 1) / 2) * lh));
  }

  // ---------- 版面 ----------
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function dexHtml() {
    return `<div class="dex"><h3>${T('獨角鯨紀錄卡', 'Narwhal record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${dg.fresh === r.id ? ' fresh' : ''}${dg.showRec === r.id ? ' on' : ''}" aria-pressed="${dg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${dg.showRec ? `<p class="fact">${REC[dg.showRec].ico} ${records.includes(dg.showRec) ? L(REC[dg.showRec].text) : T(`還沒拿到。${L(REC[dg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[dg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function setFree() {
    const playing = tab === 'dive' ? dg.stage === 'dive' || dg.stage === 'ready' : true;
    $('.lab')?.classList.toggle('free', !playing);
  }
  function diveTalk() {
    const l = lvNow(), s = dg.s, st = dg.stage;
    if (st === 'ready') return L(READY[l.id]);
    if (st === 'win') return dg.demo ? T('看到了嗎？<b>慢慢靠近、敲一下、再吃</b>，氧氣快碰到白線就回去換氣。換你試試看！', 'See? <b>Sneak in, tap, then eat</b>, and when the oxygen nears the white line, go back for air. Your turn!') : L(CLEAR[l.id]);
    if (st === 'fail') return `${L(FAIL[dg.result])}<br>${L(FIX[dg.result])}`;
    if (s.panic > 0) return T('<b>嚇壞了！</b>心跳慢到每分鐘 4 下，身體卻停不下來拚命游，<b>氧氣掉得好快</b>。心跳慢，不代表比較省氧氣！', '<b>Terrified!</b> The heart slows to 4 beats a minute, but the body cannot stop swimming flat out and <b>oxygen drains fast</b>. A slow heart does not mean saving oxygen!');
    if (s.orca && (s.orca.on || s.orca.warn) && !(l.safeX && s.x < l.safeX)) return T('<b>虎鯨來了！</b>快往左邊的<b>淺灘浮冰</b>游，需要的話按住 💨 衝刺！', '<b>Orcas!</b> Swim left into the <b>icy shallows</b>, holding 💨 Sprint if you need to!');
    if (s.orca && s.orca.on) return T('躲在淺灘浮冰裡，虎鯨進不來。等牠走了再出去。', 'Hide in the icy shallows where the orca cannot follow. Wait for it to leave.');
    if (s.loud) return T('<b>太吵了！</b>在噪音圈裡不能獵食，還會越來越害怕。游到安靜的地方！', '<b>Too loud!</b> Inside the noise zone you cannot hunt, and you get more and more scared. Swim somewhere quiet!');
    if (s.eaten >= l.goal) return T('吃夠了！<b>回到水面換氣</b>就過關。', 'That is enough! <b>Come up for air</b> to finish.');
    if (!s.air && s.o2 < M.returnNeed(s, dg.lv) + 15) return T('氧氣快碰到<b>白線</b>了！白線是回程要用的氧氣，<b>按「🫧 去換氣」</b>。', 'Your oxygen is nearly at the <b>white line</b>, the oxygen for the trip back! <b>Press “🫧 Breathe”</b>.');
    if ((dg.input?.sprint) && M.speedOf(s) > M.CRUISE * 1.2) return T('<b>衝刺中！</b>游得快，每一公尺花的氧氣多一倍，也會嚇跑魚。', '<b>Sprinting!</b> Going fast costs twice the oxygen per metre, and it scares the fish.');
    if (s.fish.some((f) => !f.eaten && f.stun > 0)) return T('魚暈了！<b>游過去吸進嘴裡</b>，5 秒後牠就醒了。', 'A fish is stunned! <b>Swim over and slurp it up</b> before it wakes in 5 seconds.');
    if (l.id === 'deep' || (l.id === 'fjord' && s.d > 60)) return T('好暗！聽<b>喀答喀答</b>的回聲找比目魚，<b>慢慢游過去</b>就能吃。', 'So dark! Listen for the <b>click-click</b> echoes to find halibut, then <b>glide in slowly</b> to eat.');
    return T('點一下鱈魚旁邊，<b>慢慢靠近</b>；長牙尖端出現黃圈就按<b>🦷 敲！</b>', 'Tap next to a cod and <b>sneak in slowly</b>. When a yellow ring shows at the tusk tip, press <b>🦷 Tap!</b>');
  }
  function labTalk() {
    if (lb.stage === 'tooth') {
      const Q = M.TOOTH_Q[lb.q];
      if (lb.q === 0) return lb.pick ? T('<b>答對了！</b>獨角鯨的「角」其實是一顆<b>犬齒</b>（跟你嘴巴裡尖尖的那顆同一種），穿過上唇往前長，最長大約 3 公尺。', '<b>Right!</b> The narwhal’s “horn” is really a <b>canine tooth</b> (the same kind as your pointy tooth). It grows forwards through the upper lip, up to about 3 metres long.') : lb.wrong ? T(lb.wrong === 'horn' ? '不是喔！牛和羊的角長在頭頂。看看它是從<b>嘴巴</b>長出來的……' : '不是骨頭喔！它是從<b>嘴巴</b>長出來的……', lb.wrong === 'horn' ? 'Not quite! Cows and goats grow horns on top of their heads. This one comes out of the <b>mouth</b>…' : 'Not a bone! It comes out of the <b>mouth</b>…') : T('獨角鯨頭上這根長長的「角」，其實是什麼？', 'What is this long “horn” on a narwhal’s head, really?');
      void Q;
      return lb.pick ? T('<b>答對了！</b>通常是<b>左邊</b>的犬齒長成長牙，右邊那顆留在頭骨裡。長牙一邊長一邊轉，紋路是<b>左旋的螺旋</b>（從根部往尖端看是逆時針）。', '<b>Right!</b> Usually the <b>left</b> canine becomes the tusk, and the right one stays in the skull. The tusk twists as it grows, with a <b>left-handed spiral</b> (anticlockwise looking from the root to the tip).') : lb.wrong ? T('再想想！不是右邊喔。', 'Try again! Not the right.') : T('獨角鯨有兩顆犬齒。通常是<b>哪一邊</b>那顆長成長牙？', 'A narwhal has two canine teeth. Which <b>side</b> usually grows into the tusk?');
    }
    if (lb.stage === 'sensor') {
      if (lb.sPick === 'salt') return T('<b>答對了！</b>科學家在長牙外面套上水，換成鹹水時，獨角鯨的心跳平均比較快（每分鐘 60 下，淡水是 53 下）。海水結冰時會把鹽擠出來，冰附近的水變鹹——科學家猜長牙也許能感覺到這些變化。不過也有科學家說，心跳變快可能是因為被抓起來很緊張，<b>還沒有定論</b>！', '<b>Right!</b> Scientists put water around the tusk. With salt water the narwhals’ hearts beat faster on average (60 a minute, against 53 with fresh water). When sea water freezes it squeezes out salt, so water near ice gets saltier, and scientists wonder whether the tusk can sense changes like that. Other scientists say the faster heartbeat may just be stress from being caught, so <b>it is not settled yet</b>!');
      if (lb.tried.fresh && lb.tried.salt && lb.dipT <= 0) return lb.sWrong ? T('再看一次心跳的數字！', 'Look at the heart numbers again!') : T('兩杯都試過了！<b>哪一杯</b>讓心跳變快？', 'You tried both cups! <b>Which one</b> made the heart beat faster?');
      if (lb.dipT > 0) return T('水流進長牙表面的<b>小管子</b>，碰到裡面的神經，訊號一路傳到大腦……看看心跳！', 'Water flows into the <b>tiny tubes</b> in the tusk’s surface and reaches the nerve inside. A signal travels to the brain… watch the heartbeat!');
      return T('長牙表面有<b>上千萬個小管子</b>通到裡面的神經。把長牙泡進兩杯水，看看心跳會不會變！', 'The tusk’s surface has <b>millions of tiny tubes</b> leading to the nerve inside. Dip the tusk into the two cups and see whether the heartbeat changes!');
    }
    if (lb.stage === 'myth') {
      const c = M.MYTHS[lb.m], X = MYTH_TEXT[c.id];
      if (lb.mPick !== null) return L(X.why);
      if (lb.mWrong) return T('再想想看！', 'Think again!');
      return T('這張卡說的是<b>真的</b>，還是<b>傳說</b>？', 'Is this card <b>true</b>, or a <b>myth</b>?');
    }
    return T('<b>你是長牙研究員了！</b>最後一個驚喜：獨角鯨唯一的近親是白鯨，2019 年科學家還找到牠們的混血寶寶「納魯加鯨」。', '<b>You are a tusk researcher!</b> One last surprise: the narwhal’s only close relative is the beluga, and in 2019 scientists confirmed a hybrid baby of the two, a “narluga”.');
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'dive') {
      const top = unlockedLevel(), st = dg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦄 ${T('吸飽氣，出發！', 'Big breath. Dive!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'dive' ? `<div class="pad">
            <button class="pm hold" id="sprint" type="button" ${dg.demo || dg.auto ? 'disabled' : ''}><span class="big">💨</span><span>${T('按住衝刺', 'Sprint')}</span></button>
            <button class="cta tap" id="tap" type="button" ${dg.demo || dg.auto ? 'disabled' : ''}>🦷 ${T('敲！', 'Tap!')}</button>
            <button class="pm" id="air" type="button" ${dg.demo || dg.auto ? 'disabled' : ''}><span class="big">🫧</span><span>${T('去換氣', 'Breathe')}</span></button>
          </div>
          <p class="keys">${T('點水裡或拖曳＝游過去（手指越近越慢）・鍵盤：方向鍵游、空白鍵敲、Shift 衝刺、B 去換氣', 'Tap or drag in the water to swim there (closer = slower) · Keys: arrows swim, Space taps, Shift sprints, B to breathe')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${dg.demo ? '👀' : '🏆'}</span><h3>${dg.demo ? T('隊長示範完成', 'Captain demo done') : T('過關了！', 'Level cleared!')}<small class="stars">${starsHtml(dg.demo ? 0 : dg.stars)}</small></h3></div>
            ${dg.demo ? '' : `<p class="small">${T(`★ 吃飽回到水面　★ ${M.PAR[dg.lv]} 秒內（你用了 ${dg.s.t.toFixed(1)} 秒）　★ 氧氣一直留 25 以上（最低 ${Math.round(dg.s.minO2)}）`, `★ Eat and surface　★ Within ${M.PAR[dg.lv]} s (you took ${dg.s.t.toFixed(1)} s)　★ Oxygen always above 25 (lowest ${Math.round(dg.s.minO2)})`)}${dg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${dg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : dg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[dg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[dg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再潛一次', 'Dive again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：長牙研究室 →', 'Next: the tusk lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再潛一次', 'Dive again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再潛一次', 'Dive again')}</button>${!dg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${dg.lv === i}" ${i > top || st === 'dive' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startDive());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(dg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      $('#tap')?.addEventListener('pointerdown', (e) => { e.preventDefault(); tapTusk(); $('#tap').classList.add('down'); setTimeout(() => $('#tap')?.classList.remove('down'), 120); });
      $('#tap')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); tapTusk(); } });
      $('#air')?.addEventListener('click', goAir);
      bindHold($('#sprint'), (on) => { dg.sprintBtn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      diveKey = ''; updateDive();
    } else {
      const st = lb.stage, Q = M.TOOTH_Q[lb.q];
      const qText = { what: T('這根「角」其實是……', 'This “horn” is really a…'), side: T('通常是哪一邊長成長牙？', 'Which side usually becomes the tusk?') };
      const optText = { horn: T('🦌 角', '🦌 Horn'), tooth: T('🦷 牙齒', '🦷 Tooth'), bone: T('🦴 骨頭', '🦴 Bone'), left: T('⬅️ 左邊', '⬅️ Left'), right: T('右邊 ➡️', 'Right ➡️') };
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'tooth' ? `<fieldset class="quiz"><legend><i>${lb.q + 1}</i>${qText[Q.id]}</legend><div class="${Q.opts.length === 2 ? 'two' : 'three'}">${Q.opts.map((o, i) => `<button type="button" data-tooth="${i}" class="${lb.pick === o ? 'right' : lb.wrong === o ? 'wrong' : ''}" ${lb.pick ? 'disabled' : ''}>${optText[o]}</button>`).join('')}</div></fieldset>
          ${lb.pick && (lb.q === 0 || lb.grow >= 1) ? `<button class="cta next" id="toothnext" type="button">${lb.q === 0 ? T('下一題 →', 'Next question →') : T('下一站：長牙感測實驗 →', 'Next: the tusk sensor test →')}</button>` : ''}` : ''}
        ${st === 'sensor' ? `<div class="two-cups"><button class="pm cup" id="cupfresh" type="button" ${lb.dipT > 0 ? 'disabled' : ''}><span class="big">💧</span><span>${T('泡淡水', 'Dip in fresh')}</span></button><button class="pm cup" id="cupsalt" type="button" ${lb.dipT > 0 ? 'disabled' : ''}><span class="big">🧂</span><span>${T('泡鹹水', 'Dip in salt')}</span></button></div>
          ${lb.tried.fresh && lb.tried.salt ? `<fieldset class="quiz"><legend><i>?</i>${T('哪一杯讓心跳變快？', 'Which cup made the heart beat faster?')}</legend><div class="two">
            <button type="button" data-sens="fresh" class="${lb.sWrong === 'fresh' ? 'wrong' : ''}" ${lb.sPick ? 'disabled' : ''}>💧 ${T('淡水', 'Fresh')}</button>
            <button type="button" data-sens="salt" class="${lb.sPick === 'salt' ? 'right' : ''}" ${lb.sPick ? 'disabled' : ''}>🧂 ${T('鹹水', 'Salt')}</button></div></fieldset>` : ''}
          ${lb.sPick === 'salt' ? `<button class="cta next" id="tomyth" type="button">${T('下一站：傳說還是真的？ →', 'Next: true or myth? →')}</button>` : ''}` : ''}
        ${st === 'myth' ? `<div class="two-cups"><button class="pm" id="mtrue" type="button" ${lb.mPick !== null ? 'disabled' : ''}><span class="big">✅</span><span>${T('真的', 'True')}</span></button><button class="pm" id="mfalse" type="button" ${lb.mPick !== null ? 'disabled' : ''}><span class="big">🧚</span><span>${T('傳說', 'Myth')}</span></button></div>
          ${lb.mPick !== null ? `<button class="cta next" id="mythnext" type="button">${lb.m < M.MYTHS.length - 1 ? T('下一張 →', 'Next card →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🔬</span><b>${T('長牙研究員', 'Tusk researcher')}</b><span>${T('三站都完成了！', 'All three stations done!')}</span></div>
          <button class="ghost" id="labagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${labDone.tooth || st !== 'tooth' ? 'done' : ''}">${T('找出長牙是哪一顆牙', 'Find out which tooth the tusk is')}</li>
          <li class="${labDone.sensor || st === 'myth' || st === 'done' ? 'done' : ''}">${T('用兩杯水做長牙感測實驗', 'Test the tusk sensor with two cups')}</li>
          <li class="${labDone.myth || st === 'done' ? 'done' : ''}">${T('分出 5 張卡是真的還是傳說', 'Sort 5 cards into true or myth')}<em>${st === 'done' || labDone.myth ? 5 : st === 'myth' ? lb.m + (lb.mPick !== null ? 1 : 0) : 0} / 5</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-tooth]').forEach((b) => { b.onclick = () => labTooth(+b.dataset.tooth); });
      $('#toothnext')?.addEventListener('click', labToothNext);
      $('#cupfresh')?.addEventListener('click', () => labDip('fresh'));
      $('#cupsalt')?.addEventListener('click', () => labDip('salt'));
      panel.querySelectorAll('[data-sens]').forEach((b) => { b.onclick = () => labSensorPick(b.dataset.sens); });
      $('#tomyth')?.addEventListener('click', labToMyth);
      $('#mtrue')?.addEventListener('click', () => labMyth(true));
      $('#mfalse')?.addEventListener('click', () => labMyth(false));
      $('#mythnext')?.addEventListener('click', labMythNext);
      $('#labagain')?.addEventListener('click', labReset);
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { dg.showRec = dg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let diveKey = '', labKey = '';
  function updateDive() {
    if (tab !== 'dive' || !$('#talk')) return;
    const s = dg.s, talk = diveTalk();
    const inReach = dg.stage === 'dive' && s.fish.some((f) => !f.eaten && M.FISH[f.kind].tap && f.stun <= 0 && f.flee <= 0 && M.inReach(s, f));
    const low = dg.stage === 'dive' && !s.air && s.o2 < M.returnNeed(s, dg.lv) + 15;
    const key = `${talk}|${inReach}|${low}|${dg.stage}|${lang}`;
    if (key === diveKey) return; diveKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#tap')?.classList.toggle('on', inReach);
    $('#air')?.classList.toggle('alert', low);
    canvas?.setAttribute('aria-label', T(`北極的海。${L(LEVEL_TEXT[lvNow().id].name)}：深度 ${Math.round(s.d * 10)} 公尺，氧氣 ${Math.round(s.o2)}，吃到 ${s.eaten} / ${lvNow().goal} 條魚。`, `The Arctic sea. ${L(LEVEL_TEXT[lvNow().id].name)}: depth ${Math.round(s.d * 10)} metres, oxygen ${Math.round(s.o2)}, ${s.eaten} of ${lvNow().goal} fish eaten.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T('長牙研究室：獨角鯨的長牙、兩杯水和心跳。', 'The tusk lab: a narwhal tusk, two cups of water and a heartbeat.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (dg.stage === 'dive') resetDive();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'dive' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 EP.${EP} · ${T('海洋中的獨角獸', 'The unicorn of the sea')}</p>
          <h1>${T('獨角鯨的<em>長牙</em>與深潛', 'The narwhal’s <em>tusk</em> and deep dive')}</h1>
          <p class="sub">${T('北極的「獨角獸」頭上那根長長的角，其實是一顆會感覺的牙齒！當一隻獨角鯨：用長牙敲暈鱈魚、潛到 1500 公尺的深海，還要算好氧氣、躲開虎鯨和船的噪音。', 'The long horn on the Arctic “unicorn” is really a tooth that can sense! Be a narwhal: stun cod with your tusk, dive 1500 metres deep, budget your oxygen and dodge orcas and ship noise.')}</p>
          <p class="safety" role="note">⚠️ ${T('獨角鯨天生會閉氣，人不行！<b>小朋友不要比賽誰憋氣比較久</b>，尤其不能在水裡憋氣，很危險。', 'Narwhals are built to hold their breath; people are not! <b>Never have breath-holding contests</b>, and never hold your breath underwater. It is dangerous.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="dive" aria-selected="${tab === 'dive'}"><span class="n">1</span><span class="t">🦄 ${T('深潛獵人', 'Deep-dive hunter')}<small>${T('敲暈鱈魚、算好氧氣', 'Stun cod, budget oxygen')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('長牙研究室', 'The tusk lab')}<small>${T('牙齒、感測、傳說', 'Tooth, sensor, legends')}</small></span></button>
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
          <h2>${T('獨角鯨的三個祕密', 'Three narwhal secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🦷</div><h3>${T('會感覺的長牙', 'A tusk that can sense')}</h3><p>${T('長牙是一顆<b>犬齒</b>，通常是左邊那顆，紋路是左旋的螺旋。表面有很多通到神經的小管子，科學家猜它也許能感覺海水的<b>鹹淡和溫度</b>。2017 年，無人機還拍到獨角鯨用長牙<b>敲暈北極鱈魚</b>。', 'The tusk is a <b>canine tooth</b>, usually the left one, with a left-handed spiral. Its surface has many tiny tubes leading to nerves, and scientists wonder whether it can sense how <b>salty and warm</b> the water is. In 2017 drones even filmed narwhals <b>stunning Arctic cod</b> with their tusks.')}</p></article>
            <article><div class="ico">🫧</div><h3>${T('氧氣帳：留一份給回程', 'An oxygen budget with a return ticket')}</h3><p>${T('獨角鯨能潛到 <b>1500 公尺</b>以上、閉氣大約 <b>25 分鐘</b>，氧氣存在肺、血液和肌肉裡。潛下去要用氧氣，<b>游回來也要</b>，所以不能全部花在獵食；游得越快，每一公尺花的氧氣越多。', 'Narwhals dive below <b>1500 metres</b> and hold their breath for about <b>25 minutes</b>, storing oxygen in their lungs, blood and muscles. Going down uses oxygen and <b>coming back does too</b>, so they cannot spend it all hunting, and the faster they swim, the more oxygen each metre costs.')}</p></article>
            <article><div class="ico">💓</div><h3>${T('心跳悖論和北極的變化', 'The heart paradox and a changing Arctic')}</h3><p>${T('被嚇到的獨角鯨，心跳慢到每分鐘 <b>3、4 下</b>，身體卻拚命游。<b>心跳慢不代表省氧氣</b>，這樣很危險。海冰變少，虎鯨和船越來越多，船的噪音會讓獨角鯨不敢深潛、不敢獵食。', 'A frightened narwhal’s heart slows to <b>3 or 4 beats a minute</b> while its body swims flat out. <b>A slow heart does not mean saving oxygen</b>, so this is risky. With less sea ice come more orcas and ships, and ship noise makes narwhals avoid deep dives and stop hunting.')}</p></article>
          </div>
          <p class="more">${T('獨角鯨只住在北極。牠唯一的近親是白鯨，2019 年科學家還用 DNA 證明：格陵蘭的一個奇怪頭骨，是獨角鯨媽媽和白鯨爸爸的混血寶寶「納魯加鯨」。', 'Narwhals live only in the Arctic. Their only close relative is the beluga, and in 2019 scientists used DNA to show that a strange skull from Greenland came from the hybrid baby of a narwhal mother and a beluga father: a “narluga”.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 EP.${EP}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：獨角獸的傳說、左邊犬齒長成的螺旋長牙、像氣象站的長牙感測器、無人機拍到的敲擊戰術、1500 公尺深潛、心跳悖論、納魯加鯨，還有海冰和噪音的威脅。', 'This experiment game goes with this episode of Science Good Listen: the unicorn legend, the spiral tusk that grows from the left canine, the tusk as a weather-station sensor, the tapping trick caught on drone video, 1500-metre dives, the heart paradox, the narluga, and the threats of melting ice and noise.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🌊 ${T('逛逛海洋島', 'Visit Ocean Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); diveKey = ''; labKey = '';
    canvas.style.touchAction = tab === 'dive' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), d: wy(e.clientY - r.top) }; };
    canvas.onpointerdown = (e) => {
      if (tab === 'dive') {
        if (dg.stage === 'ready') { startDive(); return; }
        if (dg.stage === 'dive' && !dg.demo && !dg.auto) { ac(); dg.drag = true; dg.target = toWorld(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (lb.stage === 'sensor') {
        const p = toWorld(e); if (p.d > 30) labDip(p.x < (narrow ? 0 : 20) ? 'fresh' : 'salt');
      }
    };
    canvas.onpointermove = (e) => { if (tab === 'dive' && dg.drag && dg.stage === 'dive') dg.target = toWorld(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { dg.drag = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const K = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .two-cups')) return;
    if (tab !== 'dive') return;
    if (dg.stage === 'dive' && !dg.demo && !dg.auto) {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      if (K[e.key]) { dg.keys[K[e.key]] = 1; e.preventDefault(); }
      else if (e.key === ' ') { if (!e.repeat) tapTusk(); e.preventDefault(); }
      else if (e.key === 'Shift') { dg.keys.sprint = true; }
      else if ((e.key === 'b' || e.key === 'B') && !e.repeat) { goAir(); e.preventDefault(); }
    } else if (dg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startDive(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (K[e.key]) dg.keys[K[e.key]] = 0;
    if (e.key === 'Shift') dg.keys.sprint = false;
  });
  window.addEventListener('blur', () => { dg.keys = { up: 0, down: 0, left: 0, right: 0, sprint: false }; dg.sprintBtn = false; dg.drag = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt * 1.5);
    if (tab === 'dive') { stepDive(dt); fit(); world(); drawDive(); }
    else { stepLab(dt); fit(); world(); drawLab(); }
    screen();
  }
  if (cleared().length) { dg.lv = unlockedLevel(); resetDive(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__diveoxy = {
      dg, lb, M, startDive, retry, demo, tapTusk, goAir, selectLevel, setTab, labTooth, labToothNext, labDip, labSensorPick, labToMyth, labMyth, labMythNext, labReset,
      play(i) { if (i !== undefined && M.LEVELS[i]) dg.lv = i; if (tab !== 'dive') setTab('dive'); resetDive(); dg.auto = true; startDive(); },
      toScreen(x, d) { const r = canvas.getBoundingClientRect(); return { x: r.left + sx(x), y: r.top + sy(d) }; },
      get records() { return records; }, get best() { return best; }, get tab() { return tab; },
    };
  }
})();
