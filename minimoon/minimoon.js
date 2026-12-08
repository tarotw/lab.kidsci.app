'use strict';
// 迷你月亮偵探——光點獵人（天亮前在星星裡點出會跳的小光點，追幾晚、看陽光推不推得動它：石頭還是火箭殼？），
// 再拖時間軸看暫時的鄰居。規則和數字來自 minimoon-model.js。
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

  // ---------- 文字：五關 ----------
  const LV = {
    lulin: { ico: '🔭', name: ['第一個光點', 'The first dot'], short: ['練習', 'Practice'], obj: ['神祕光點', 'Mystery dot'] },
    rh120: { ico: '☁️', name: ['2006 RH120・有雲', '2006 RH120 · clouds'], short: ['有雲', 'Clouds'], obj: ['2006 RH120', '2006 RH120'] },
    j002: { ico: '🛰️', name: ['J002E3・衛星亂入', 'J002E3 · satellites'], short: ['衛星', 'Satellites'], obj: ['J002E3', 'J002E3'] },
    so: { ico: '🌘', name: ['2020 SO・越來越暗', '2020 SO · fading'], short: ['變暗', 'Fading'], obj: ['2020 SO', '2020 SO'] },
    qq8: { ico: '⭐', name: ['2026 QQ8・真實事件', '2026 QQ8 · the real case'], short: ['真實事件', 'Real case'], obj: ['2026 QQ8', '2026 QQ8'] },
  };
  const READY = {
    lulin: ['天文學家怎麼找小行星？同一片天空拍<b>兩張照片</b>，一直換來換去看。<b>星星不會動</b>，會<b>跳來跳去</b>的就是小行星！<b>天亮前</b>把它點出來，連續找 3 晚。', 'How do astronomers find asteroids? They take <b>two photos</b> of the same patch of sky and flip between them. <b>Stars stay put</b>; the dot that <b>jumps back and forth</b> is the asteroid! Tap it <b>before dawn</b>, three nights in a row.'],
    rh120: ['2006 年，美國的望遠鏡發現一個<b>繞著地球</b>的光點。它是石頭還是火箭殼？每晚找到它，看黃點跟著<b>哪一條路</b>走，再按<b>判決</b>。小心<b>雲</b>飄過來擋住！', 'In 2006 a telescope in the USA found a dot <b>circling Earth</b>. Rock or rocket shell? Find it every night, see which <b>path</b> the yellow marks follow, then press a <b>verdict</b>. Watch out for <b>clouds</b>!'],
    j002: ['2002 年，一位<b>業餘天文學家</b>發現新的光點。今晚天上會有<b>人造衛星咻一下劃過去</b>：那不是要找的！', 'In 2002 an <b>amateur astronomer</b> found a new dot. Tonight <b>satellites will zoom across</b> the sky: they are not what you are looking for!'],
    so: ['2020 年的神祕光點，大家以為是<b>新的迷你月亮</b>……它離地球越來越遠，會<b>一晚比一晚暗</b>，要在看不見之前破案！', 'A mystery dot from 2020 that everyone thought was a <b>new mini-moon</b>… It is moving away, so it gets <b>fainter every night</b>. Crack the case before it disappears!'],
    qq8: ['<b>真實事件！</b>2026 年 8 月 20 日，匈牙利的天文學家在它<b>最靠近、最亮</b>的時候發現它。小行星中心懷疑它是<b>太空垃圾</b>。好幾個國家的望遠鏡接力追蹤，換你來破案！', '<b>The real case!</b> On 20 August 2026 an astronomer in Hungary found it when it was <b>closest and brightest</b>. The Minor Planet Center wondered if it was <b>space junk</b>. Telescopes in several countries took turns tracking it. Now crack the case!'],
  };
  const WON = {
    lulin: ['<b>找到了！</b>這就是天文學家找小行星的方法。台灣的鹿林天文台也是這樣，同一片天空拍好幾張，找會動的光點，發現了 800 多顆小行星！', '<b>Found it!</b> That is how astronomers hunt asteroids. Taiwan\'s Lulin Observatory did exactly this, photographing the same sky several times to spot moving dots, and found more than 800 asteroids!'],
    rh120: ['<b>破案：天然的小石頭！</b>2006 RH120 是<b>第一個被確認的迷你月亮</b>，陪地球繞了大約一年才離開。', '<b>Solved: a natural rock!</b> 2006 RH120 was the <b>first confirmed mini-moon</b>. It went around with Earth for about a year before leaving.'],
    j002: ['<b>破案：火箭殼！</b>J002E3 被陽光推得很明顯。把路線往回算，它很可能是 1969 年<b>阿波羅 12 號</b>的第三節火箭，顏色也很像白色油漆。', '<b>Solved: a rocket shell!</b> Sunlight pushed J002E3 a lot. Tracing its path back showed it was most likely the third stage of <b>Apollo 12</b> from 1969, and its colours look like white paint.'],
    so: ['<b>破案：假月亮！</b>2020 SO 被陽光推得太明顯了。美國太空總署 2020 年 12 月確認：它是 1966 年送「測量員二號」去月球的<b>半人馬座火箭</b>。', '<b>Solved: a fake moon!</b> Sunlight pushed 2020 SO far too much. In December 2020 NASA confirmed it was the <b>Centaur rocket</b> stage that launched Surveyor 2 towards the Moon in 1966.'],
    qq8: ['<b>你破案了！</b>2026 年 10 月 29 日，小行星中心把陽光推力算進去：它<b>暫時被地球抓住</b>，也沒有跟任何人造物體對上。它是一顆真正的小石頭，名字叫 <b>2026 QQ8</b>！', '<b>You cracked it!</b> On 29 October 2026 the Minor Planet Center included the push of sunlight: it is <b>temporarily captured by Earth</b>, and it matched no artificial object. It is a real little rock named <b>2026 QQ8</b>!'],
  };
  const FAIL = {
    dawn: ['<b>天亮了！</b>太陽一出來，天空太亮，小光點就看不見了。', '<b>Dawn!</b> Once the Sun is up the sky is too bright and the little dot disappears.'],
    alarm: ['<b>假警報太多了！</b>小行星中心收到三次錯的通報，不相信你了。', '<b>Too many false alarms!</b> The Minor Planet Center got three wrong reports and stopped believing you.'],
    wrongRock: ['<b>抓錯了！</b>報紙登出「是石頭！」，結果它是空心的火箭殼……', '<b>Wrong!</b> The newspaper said “It\'s a rock!”, but it was an empty rocket shell…'],
    wrongShell: ['<b>抓錯了！</b>報紙登出「是火箭殼！」，結果它是天然的小石頭……', '<b>Wrong!</b> The newspaper said “It\'s a rocket!”, but it was a natural little rock…'],
  };
  const FIX = {
    dawn: ['改進：看哪一點在兩張照片裡<b>跳來跳去</b>；順著前幾晚<b>黃點的方向</b>找最快！', 'Fix: look for the dot that <b>jumps back and forth</b> between the two photos, and search along the line of the <b>yellow marks</b>!'],
    alarm: ['改進：星星<b>不會跳</b>；衛星會<b>咻一下劃過整片天空</b>。要點的是<b>每張照片只移一點點</b>的那個。', 'Fix: stars <b>do not jump</b>; satellites <b>zoom right across</b>. Tap the one that moves <b>just a little</b> between photos.'],
    wrongRock: ['改進：黃點被陽光往<b>橘色的路</b>推開了。又大又輕、空心的東西才推得動。', 'Fix: the yellow marks were pushed onto the <b>orange path</b> by sunlight. Only big, light, hollow things get pushed like that.'],
    wrongShell: ['改進：黃點貼著<b>藍色的路</b>（只有重力）走，陽光推不動它：是<b>實心的石頭</b>。', 'Fix: the yellow marks stayed on the <b>blue path</b> (gravity only), so sunlight could not push it: a <b>solid rock</b>.'],
  };
  const REC = {
    lulin: { ico: '🔭', name: ['鹿林巡天', 'Lulin Sky Survey'], text: ['台灣中央大學的鹿林天文台，同一片天空拍好幾張照片、找會動的光點，2006 到 2009 年發現了 800 多顆小行星。', 'Lulin Observatory in Taiwan photographed the same sky several times to find moving dots, and discovered more than 800 asteroids from 2006 to 2009.'], how: ['過第 1 關', 'Clear level 1'] },
    rh120: { ico: '🌑', name: ['第一個迷你月亮', 'First mini-moon'], text: ['美國的卡塔利娜巡天發現 2006 RH120：第一個被確認的迷你月亮，被地球抓住大約一年。', 'The Catalina Sky Survey in the USA found 2006 RH120, the first confirmed mini-moon, held by Earth for about a year.'], how: ['過第 2 關', 'Clear level 2'] },
    j002: { ico: '🚀', name: ['阿波羅火箭回來了', 'Apollo stage returns'], text: ['業餘天文學家發現繞著地球的 J002E3，很可能是 1969 年阿波羅 12 號的第三節火箭，表面像白色油漆。', 'An amateur astronomer found J002E3 circling Earth. It is most likely Apollo 12\'s third stage from 1969, with a surface like white paint.'], how: ['過第 3 關', 'Clear level 3'] },
    so: { ico: '🛰️', name: ['假月亮被抓包', 'Fake moon caught'], text: ['泛星計畫發現 2020 SO。陽光推得太明顯，美國太空總署確認它是 1966 年的半人馬座火箭。', 'Pan-STARRS found 2020 SO. Sunlight pushed it too much, and NASA confirmed it was a Centaur rocket stage from 1966.'], how: ['過第 4 關', 'Clear level 4'] },
    qq8: { ico: '⭐', name: ['2026 QQ8', '2026 QQ8'], text: ['匈牙利的薩內茨基發現 Sar2901。好幾個國家的望遠鏡接力追蹤，10 月 29 日公告：暫時被地球抓住的小石頭 2026 QQ8。', 'Sárneczky in Hungary spotted “Sar2901”. Telescopes in several countries tracked it, and on 29 October it was announced as 2026 QQ8, a little rock temporarily captured by Earth.'], how: ['過第 5 關', 'Clear level 5'] },
    rosetta: { ico: '🙈', name: ['科學家也認錯', 'Even experts slip'], text: ['2007 年小行星中心發出警報：「2007 VN84」要從地球旁邊飛過。結果它是歐洲的太空船<b>羅塞塔號</b>！認錯了就更正，這也是科學。', 'In 2007 the Minor Planet Center warned that “2007 VN84” would fly past Earth. It turned out to be Europe\'s <b>Rosetta</b> spacecraft! Correcting mistakes is part of science too.'], how: ['失敗一次', 'Fail once'] },
  };
  const VERDICT = { rock: ['🪨', ['天然的小石頭', 'A natural rock']], shell: ['🚀', ['空心的火箭殼', 'An empty rocket shell']] };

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
  let best = load('kidsci-minimoon-hunt', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let records = load('kidsci-minimoon-records', []).filter((k) => REC[k]);
  let fanSeen = !!load('kidsci-minimoon-fan', false);
  let stamps = load('kidsci-minimoon-stamps', []).filter((id) => MIS[id]);
  const cleared = () => M.HUNT.map((_, i) => i).filter((i) => best[i] > 0);
  const unlockedLevel = () => Math.min(M.HUNT.length - 1, cleared().length ? Math.max(...cleared()) + 1 : 0);
  const hg = { lv: 0, stage: 'ready', n: 0, obs: [], t: 0, strikes: 0, tries: 1, fails: 0, demo: false, result: null, endT: 0, note: '', noteT: 0, blinkT: 0, frame: 0, clouds: [], sats: [], satT: 0, fresh: null, showRec: null, burst: 0, cursor: [0, 0], kb: false, demoT: 0, rating: 0, wait: 0, fan: 0, hold: false, pressed: false, guess: null, tapFx: [] };
  const nb = { day: 0, playing: false, mi: Math.max(0, M.MISSIONS.findIndex((m) => !stamps.includes(m.id))), note: '', fresh: null, flash: 0 };
  if (stamps.length >= M.MISSIONS.length) nb.mi = M.MISSIONS.length;
  const hints = {};
  function unlock(id) { if (records.includes(id)) return false; records.push(id); hg.fresh = id; save('kidsci-minimoon-records', records); return true; }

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
  const VIEW = { case: { x0: -320, x1: 320, y0: -215, y1: 215 }, nb: { x0: -330, x1: 330, y0: -252, y1: 252 } };
  const view = { ...VIEW.case };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wy = (py) => (py - cam.oy) / cam.s;   // 螢幕上第 py 點對應的世界座標
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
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
  function floatText(text, x, y, cls = '') {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    if (cls) el.className = cls;
    el.textContent = text; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 130, ch - 50)}px`;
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

  // ---------- 粒子：彩帶、火花 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; } else if (p.kind === 'spark') { p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else { ctx.fillStyle = p.col ? p.col.replace('A', a.toFixed(2)) : `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparkle(x, y, n = 18, col) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 150); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.4, 3), rnd(0.35, 0.8), col); } }

  // ---------- ① 陽光風扇 ----------
  const FAN_X0 = -110, FAN_LINE = 250;
  const fanObj = { shell: { x: 0, v: 0 }, rock: { x: 0, v: 0 } };
  const fanAcc = (kind) => M.accel(kind) * M.FAN_SCALE;   // 畫面單位／秒²
  const fanDone = () => fanObj.shell.x >= FAN_LINE - FAN_X0 - 40;
  let fanWasDone = false;
  function resetFan() { Object.assign(fanObj.shell, { x: 0, v: 0 }); Object.assign(fanObj.rock, { x: 0, v: 0 }); hg.fan = 0; hg.hold = false; fanWasDone = false; hg.note = ''; renderPanel(); }
  function holdSun(on) {
    if (hg.stage !== 'fan') return;
    if (on && !hg.hold) { ac(); setRoar(0.16, 420, 0.4); }
    if (!on && hg.hold) stopRoar();
    hg.hold = on; if (on) hg.note = ''; else if (!fanDone()) hg.note = 'coast';
    updateCase(true);
  }
  let autoBlow = 0;
  function blowFor(sec) { holdSun(true); autoBlow = sec; }
  function stepFan(dt) {
    if (autoBlow > 0) { autoBlow -= dt; if (autoBlow <= 0) holdSun(false); }
    if (hg.hold && !fanDone()) { hg.fan += dt; for (const k of ['shell', 'rock']) fanObj[k].v += fanAcc(k) * dt; }
    for (const k of ['shell', 'rock']) { const o = fanObj[k]; o.x += o.v * dt; if (fanDone()) o.v *= Math.exp(-dt * 3); }
    if (fanDone() && !fanWasDone) { fanWasDone = true; hg.hold = false; autoBlow = 0; stopRoar(); ding(); floatText(T('空殼被推走了！', 'The shell was pushed away!'), 60, -120); renderPanel(); }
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
    const on = hg.hold && !fanDone();
    // 陽光：一道一道往右吹
    if (on || hg.fan === 0) for (const p of rays) {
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
    if (!hg.hold && hg.fan === 0) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', -236, 34 + t * 14); ctx.globalAlpha = 1; label(T('按住太陽', 'Hold the Sun'), -250, -66, { size: 14, color: '#ffe9a0' }); }
  }
  function fanTalk() {
    if (fanDone()) return T('空殼又大又輕，被陽光推得好遠；石頭又小又重，<b>幾乎推不動</b>。等一下在望遠鏡裡：被陽光推開的是<b>火箭殼</b>，推不動的是<b>石頭</b>！', 'The big, light shell was pushed a long way; the small, heavy rock <b>hardly moved</b>. In the telescope: if sunlight pushes it off course it is a <b>rocket shell</b>; if not, a <b>rock</b>!');
    if (hg.hold) return T('陽光一直吹……就像電風扇吹<b>空寶特瓶</b>和<b>石頭</b>，誰被吹得比較遠？', 'The sunlight keeps blowing… like a fan blowing an <b>empty bottle</b> and a <b>stone</b>. Which goes farther?');
    if (hg.note === 'coast') return T('放開了，可是太空裡沒有空氣擋，被推過的東西會<b>一直滑</b>。再按住太陽吹久一點！', 'You let go, but there is no air in space to stop things, so anything pushed <b>keeps sliding</b>. Hold the Sun a bit longer!');
    return T('辦案前先學一招！陽光照到東西，會非常輕地<b>推</b>它一下。<b>按住太陽</b>（或下面的按鈕），看看空心的火箭殼和實心的小石頭，誰被推得比較遠？', 'Learn a trick first! When sunlight shines on something, it gives it a very gentle <b>push</b>. <b>Hold the Sun</b> (or the button below): which is pushed farther, the empty rocket shell or the solid rock?');
  }
  function fanHtml() {
    let body = fanDone() ? `<button class="cta" id="start" type="button">🔭 ${T('學會了，開始觀測！', 'Got it, start observing!')}</button><button class="ghost" id="refan" type="button">⟲ ${T('再吹一次', 'Blow again')}</button>`
      : `<button class="cta hold" id="sun" type="button" aria-pressed="${hg.hold}">☀️ ${T('按住：讓陽光吹', 'Hold: let the sunlight blow')}</button>`;
    body += `<div class="meters"><div class="meter"><span>🚀 ${T('空殼被推開', 'Shell pushed')}</span><b id="m-shell"></b><span class="bar"><i id="m-shellbar"></i></span></div><div class="meter"><span>🪨 ${T('石頭被推開', 'Rock pushed')}</span><b id="m-rock"></b><span class="bar"><i id="m-rockbar"></i></span></div></div>`;
    return body;
  }
  function bindFan() {
    const sun = $('#sun');
    if (sun) {
      sun.onpointerdown = (e) => { e.preventDefault(); hg.pressed = true; holdSun(true); sun.setPointerCapture?.(e.pointerId); };
      sun.onpointerup = sun.onpointercancel = sun.onlostpointercapture = () => { if (hg.pressed) { hg.pressed = false; holdSun(false); } };
      sun.onclick = (e) => { if (e.detail === 0) blowFor(1.2); };   // 鍵盤：按一下吹 1.2 秒
      sun.oncontextmenu = (e) => e.preventDefault();
    }
    // 手指按住太陽、空殼一被推走，「開始觀測」就換到手指底下：放開手指時瀏覽器會把這一下當成點了新按鈕，
    // 小朋友還沒看到結論就開始了。所以只接受「在這顆按鈕上按下去」的點擊（鍵盤的點擊 detail 是 0，也接受）。
    let armed = false;
    for (const [sel, fn] of [['#start', () => { fanSeen = true; save('kidsci-minimoon-fan', true); beginNights(); }], ['#refan', resetFan]]) {
      const el = $(sel); if (!el) continue;
      el.addEventListener('pointerdown', () => { armed = true; });
      el.addEventListener('click', (e) => { if (!armed && e.detail !== 0) return; armed = false; fn(); });
    }
  }
  let caseKey = '';
  function updateCase(force) {
    if (tab !== 'case' || hg.stage !== 'fan' || !$('#m-shell')) return;
    const s = Math.round(fanObj.shell.x), r = Math.round(fanObj.rock.x * 10) / 10, key = `${s}|${r}|${hg.hold}|${hg.note}`;
    if (key === caseKey && !force) return; caseKey = key;
    const full = FAN_LINE - FAN_X0;
    $('#m-shell').innerHTML = `${Math.round(Math.min(100, (fanObj.shell.x / full) * 100))} <small>${T('步', 'steps')}</small>`;
    $('#m-rock').innerHTML = `${Math.round(Math.min(100, (fanObj.rock.x / full) * 100))} <small>${T('步', 'steps')}</small>`;
    $('#m-shellbar').style.width = `${Math.min(100, (fanObj.shell.x / full) * 100)}%`;
    $('#m-rockbar').style.width = `${Math.min(100, (fanObj.rock.x / full) * 100)}%`;
    const sun = $('#sun'); if (sun) { sun.setAttribute('aria-pressed', hg.hold); sun.classList.toggle('on', hg.hold); }
    const talk = fanTalk(); if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
  }


  // ---------- ② 光點獵人 ----------
  const lvNow = () => M.hunt(hg.lv);
  const cur = () => M.caseOf(hg.lv);
  const verdictLv = () => lvNow().verdict;
  const dotAt = (frame = hg.frame) => M.blinkPos(hg.lv, hg.n, frame);
  function makeClouds() {
    hg.clouds = Array.from({ length: lvNow().clouds }, (_, i) => ({ x: rnd(-260, 200) - i * 220, y: rnd(-120, 140), rx: rnd(80, 115), ry: rnd(42, 60), v: rnd(16, 26) * (i % 2 ? -1 : 1) }));
  }
  function resetHunt() {
    Object.assign(hg, { stage: 'ready', n: 0, obs: [], t: 0, strikes: 0, result: null, endT: 0, note: '', noteT: 0, blinkT: 0, frame: 0, sats: [], satT: 0, burst: 0, demo: false, demoT: 0, rating: 0, wait: 0, guess: null, tapFx: [] });
    hg.cursor = [0, 0]; parts.length = 0; stopRoar(); makeClouds();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || !M.HUNT[i] || ['night', 'dusk', 'judge'].includes(hg.stage) && !hg.demo && hg.n > 0 && i === hg.lv) return;
    ac(); hg.lv = i; hg.tries = 1; hg.fails = 0; hg.showRec = null; resetHunt(); pop(560, 0.1); renderPanel();
  }
  function startHunt(demo = false) {
    if (['night', 'dusk', 'judge'].includes(hg.stage)) return;
    ac(); resetHunt(); hg.demo = !!demo; hg.showRec = null; hg.fresh = null;
    if (verdictLv() && !fanSeen && !demo) { hg.stage = 'fan'; resetFan(); renderPanel(); return; }
    beginNights();
  }
  function beginNights() {
    stopRoar(); hg.stage = 'night'; hg.n = 0; hg.obs = []; hg.strikes = 0; newNight(true);
    tone('sine', 300, 700, 0.35, 0.1);
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function newNight(first) {
    Object.assign(hg, { stage: 'night', t: 0, blinkT: 0, frame: 0, sats: [], satT: rnd(1.4, 2.6), demoT: 0, wait: 0 });
    if (!first) hg.note = '';
    makeClouds();
    floatText(lvNow().id === 'qq8' ? T(`🔭 接力第 ${hg.n + 1} 棒`, `🔭 Relay leg ${hg.n + 1}`) : T(`🌙 第 ${hg.n + 1} 晚`, `🌙 Night ${hg.n + 1}`), 0, 150);
    renderPanel();
  }
  function retry() { if (['night', 'dusk', 'judge'].includes(hg.stage) && !hg.demo) return; hg.tries++; resetHunt(); beginNights(); }
  function demo() { resetHunt(); hg.demo = true; beginNights(); }
  function satHit(x, y) {
    for (const s of hg.sats) {
      const x1 = s.x, y1 = s.y, x0 = s.x - s.vx * 0.35, y0 = s.y - s.vy * 0.35;
      const l2 = (x1 - x0) ** 2 + (y1 - y0) ** 2, u = clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / (l2 || 1), 0, 1);
      if (Math.hypot(x - (x0 + u * (x1 - x0)), y - (y0 + u * (y1 - y0))) < Math.max(18, 20 / cam.s)) return true;
    }
    return false;
  }
  function tapAt(x, y) {
    if (hg.stage !== 'night') return;
    ac();
    const r = M.classify(hg.lv, hg.n, x, y, Math.max(24, 26 / cam.s), Math.max(13, 15 / cam.s));
    if (r === 'dot') { found(); return; }
    if (satHit(x, y)) { strike('sat', x, y); return; }
    if (r === 'star') { strike('star', x, y); return; }
    hg.note = 'miss'; hg.noteT = 2; hg.tapFx.push({ x, y, t: 0.5, bad: false }); tone('sine', 300, 240, 0.1, 0.05); updateHunt(true);
  }
  function found() {
    if (hg.stage !== 'night') return;
    const [x, y] = M.observe(cur(), hg.n + 1)[hg.n];
    hg.obs.push([x, y]); hg.n++; hg.note = ''; hg.noteT = 0; hg.burst = 1;
    pop(640 + hg.n * 70, 0.14); setTimeout(() => pop(980 + hg.n * 60, 0.08), 90);
    sparkle(x, y, 22);
    const lv = lvNow();
    if (!lv.verdict && hg.n >= lv.nights) { win(); return; }
    if (lv.verdict && M.enough(hg.n) && !M.enough(hg.n - 1)) setTimeout(() => tone('sine', 520, 880, 0.35, 0.08), 260);
    if (hg.n >= lv.nights) { hg.stage = 'judge'; hg.wait = 0; floatText(T('⚖️ 該判決了！', '⚖️ Time to decide!'), 0, 150); }
    else { hg.stage = 'dusk'; hg.wait = reduce ? 0.5 : 1.3; floatText(T('📍 記下來了！', '📍 Marked!'), x, y - 30); }
    renderPanel();
  }
  function strike(kind, x, y) {
    hg.strikes++; hg.note = kind; hg.noteT = 3.2;
    if (x !== undefined) hg.tapFx.push({ x, y, t: 0.9, bad: true });
    tone('square', 240, 160, 0.18, 0.11); tone('square', 200, 130, 0.2, 0.09, 0.16);
    if (!reduce) shake = 0.25; try { navigator.vibrate?.(80); } catch { /* 沒有震動也沒關係 */ }
    floatText(T(`🚨 假警報 ${hg.strikes}/${M.MAX_STRIKES}`, `🚨 False alarm ${hg.strikes}/${M.MAX_STRIKES}`), x ?? 0, (y ?? 0) - 30, 'bad');
    if (hg.strikes >= M.MAX_STRIKES) { fail('alarm'); return; }
    renderPanel();
  }
  function verdict(kind) {
    if (!['night', 'dusk', 'judge'].includes(hg.stage) || !verdictLv() || hg.n < 2) return;
    ac(); hg.guess = kind;
    const res = M.judge(cur(), hg.n, kind);
    if (res === 'early') { strike('early'); return; }
    if (res === 'wrong') { fail(kind === 'rock' ? 'wrongRock' : 'wrongShell'); return; }
    win();
  }
  function win() {
    hg.stage = 'won'; hg.endT = 0; hg.rating = M.rating(hg.strikes); hg.fresh = null; stopRoar();
    confetti(0, -40, 90); ding(); setTimeout(() => ding(), 240); setTimeout(() => boom(0.3), 120);
    if (!hg.demo) {
      if (!(best[hg.lv] >= hg.rating)) { best[hg.lv] = hg.rating; save('kidsci-minimoon-hunt', best); }
      unlock(lvNow().id);
    }
    renderPanel();
  }
  function fail(r) {
    hg.stage = 'fail'; hg.result = r; hg.endT = 0; hg.fails++; hg.fresh = null; stopRoar();
    if (!hg.demo) { hints[hg.lv] = true; unlock('rosetta'); }
    if (r === 'dawn') { tone('sine', 660, 330, 0.9, 0.12); tone('triangle', 520, 260, 1.1, 0.08, 0.2); }
    else if (r === 'alarm') { for (let k = 0; k < 4; k++) { tone('square', 880, 880, 0.16, 0.07, k * 0.34); tone('square', 660, 660, 0.16, 0.07, k * 0.34 + 0.17); } if (!reduce) shake = 0.5; }
    else { boom(0.45); if (!reduce) shake = 0.4; }
    renderPanel();
  }
  function stepHunt(dt) {
    stepParts(dt);
    hg.burst = Math.max(0, hg.burst - dt * 1.4); hg.noteT = Math.max(0, hg.noteT - dt);
    for (let i = hg.tapFx.length - 1; i >= 0; i--) { hg.tapFx[i].t -= dt; if (hg.tapFx[i].t <= 0) hg.tapFx.splice(i, 1); }
    const lv = lvNow();
    for (const c of hg.clouds) { c.x += c.v * dt; if (c.x > 420) c.x = -420; if (c.x < -420) c.x = 420; }
    if (hg.stage === 'night') {
      hg.t += dt; hg.blinkT += dt;
      if (hg.blinkT >= lv.blink) { hg.blinkT -= lv.blink; hg.frame = 1 - hg.frame; tone('sine', hg.frame ? 1500 : 1300, hg.frame ? 1500 : 1300, 0.03, 0.012); }
      // 人造衛星：咻一下劃過整片天空
      if (lv.sats) {
        hg.satT -= dt;
        if (hg.satT <= 0) {
          hg.satT = rnd(2.2, 4.2) / lv.sats;
          const a = rnd(6.28), sp = rnd(300, 420), cx = rnd(-160, 160), cy = rnd(-110, 110);
          hg.sats.push({ x: cx - Math.cos(a) * 420, y: cy - Math.sin(a) * 420, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 840 / sp });
        }
      }
      for (let i = hg.sats.length - 1; i >= 0; i--) { const s = hg.sats[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; if (s.life <= 0) hg.sats.splice(i, 1); }
      if (hg.demo) {
        hg.demoT += dt;
        const [tx, ty] = dotAt(1);
        if (hg.demoT > 1.2) { hg.cursor = [mix(hg.cursor[0], tx, Math.min(1, dt * 4)), mix(hg.cursor[1], ty, Math.min(1, dt * 4))]; }
        if (hg.demoT > 2.6) found();
      }
      if (hg.stage === 'night' && hg.t >= lv.night) fail('dawn');
      if (hg.t > lv.night * 0.75 && hg.t - dt <= lv.night * 0.75) { tone('sine', 520, 520, 0.12, 0.07); tone('sine', 520, 520, 0.12, 0.07, 0.2); }
    } else if (hg.stage === 'dusk') {
      hg.wait -= dt;
      if (hg.wait <= 0) {
        if (hg.demo && verdictLv() && M.enough(hg.n)) verdict(cur().truth);
        else newNight();
      }
    } else if (hg.stage === 'judge') {
      if (hg.demo) { hg.wait += dt; if (hg.wait > 1) verdict(cur().truth); }
    } else if (hg.stage === 'won' || hg.stage === 'fail') hg.endT += dt;
    updateHunt();
  }

  // 天空的顏色：越接近天亮越亮
  function lerpHex(a, b, t) { const p = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join(',')})`; }
  function dawnK() {
    if (hg.stage === 'fail' && hg.result === 'dawn') return Math.min(1, 0.7 + hg.endT * 0.5);
    if (hg.stage !== 'night') return 0;
    const f = hg.t / lvNow().night; return clamp((f - 0.6) / 0.4, 0, 1) * 0.7;
  }
  function drawCloud(c) {
    ctx.fillStyle = 'rgba(52,62,86,.93)';
    for (const [dx, dy, k] of [[0, 0, 1], [-0.55, 0.25, 0.7], [0.55, 0.2, 0.75], [0.15, -0.35, 0.65]]) { ctx.beginPath(); ctx.ellipse(c.x + dx * c.rx, c.y + dy * c.ry, c.rx * k, c.ry * k, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(120,134,168,.35)'; ctx.beginPath(); ctx.ellipse(c.x - c.rx * 0.1, c.y - c.ry * 0.35, c.rx * 0.6, c.ry * 0.35, 0, 0, 7); ctx.fill();
  }
  function pathLine(c, kind, upto, color, dash) {
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.setLineDash(dash); ctx.lineCap = 'round';
    ctx.beginPath(); for (let d = 0; d <= upto + 1e-6; d += 0.1) { const [x, y] = M.trackPoint(c, kind, d); d ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
  }
  function drawStar(x, y, r, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4.5); g.addColorStop(0, `rgba(235,242,255,${0.55 * a})`); g.addColorStop(1, 'rgba(235,242,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(245,248,255,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function drawHunt() {
    const lv = lvNow(), c = cur(), k = dawnK(), field = M.starField(hg.lv);
    sky(lerpHex('#0a1534', '#7fb4e6', k), lerpHex('#04081a', '#ffb070', k));
    const starA = 1 - k * 1.25;
    // 陽光吹的方向（要判決的關卡）
    if (lv.verdict) {
      const a = (c.sun * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a);
      ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (const p of sunRays) { p.s += p.v * (reduce ? 0 : 1 / 60); if (p.s > 420) p.s = -420; const x = ux * p.s - uy * p.o, y = uy * p.s + ux * p.o; if (Math.abs(x) > 320 || Math.abs(y) > 215) continue; ctx.strokeStyle = 'rgba(255,196,70,.2)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ux * p.l, y + uy * p.l); ctx.stroke(); }
      const kk = Math.min(275 / Math.max(1e-6, Math.abs(ux)), 160 / Math.max(1e-6, Math.abs(uy))), spx = -ux * kk, spy = -uy * kk;
      ctx.font = '28px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('☀️', spx, spy);
      ctx.strokeStyle = 'rgba(255,214,110,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(spx + ux * 22, spy + uy * 22); ctx.lineTo(spx + ux * 54, spy + uy * 54); ctx.stroke();
      ctx.fillStyle = 'rgba(255,214,110,.9)'; ctx.beginPath(); ctx.moveTo(spx + ux * 62, spy + uy * 62); ctx.lineTo(spx + ux * 48 - uy * 7, spy + uy * 48 + ux * 7); ctx.lineTo(spx + ux * 48 + uy * 7, spy + uy * 48 - ux * 7); ctx.fill();
      label(T('陽光吹這邊', 'Sunlight blows'), spx + ux * 30 - uy * 34, spy + uy * 30 + ux * 34, { size: 11.5, color: '#ffe3a0' });
      // 兩條預測路線
      pathLine(c, 'rock', M.NIGHTS - 1, 'rgba(160,220,255,.6)', [2, 7]);
      pathLine(c, 'shell', M.NIGHTS - 1, 'rgba(255,150,80,.65)', [10, 8]);
    }
    // 星星（兩張照片裡都在同一個地方）
    if (starA > 0) for (const s of field) drawStar(s.x, s.y, s.r, starA * (0.82 + 0.18 * Math.sin(time * 1.3 + s.w)));
    // 記下來的位置
    if (hg.obs.length > 1) { ctx.strokeStyle = 'rgba(255,215,90,.45)'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]); ctx.beginPath(); hg.obs.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]); }
    hg.obs.forEach(([x, y], i) => {
      ctx.fillStyle = '#ffd75a'; ctx.strokeStyle = '#6b4300'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a2c00'; ctx.font = '800 11px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), x, y + 0.5);
    });
    if (hg.burst > 0 && hg.obs.length) { const [x, y] = hg.obs[hg.obs.length - 1]; ctx.strokeStyle = `rgba(255,215,90,${hg.burst})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 10 + (1 - hg.burst) * 34, 0, 7); ctx.stroke(); }
    // 今晚的小行星：跟星星長得一樣，只是在兩張照片之間會跳
    if (hg.stage === 'night' || (hg.stage === 'fail' && hg.result === 'dawn')) {
      const [x, y] = dotAt(), b = M.brightness(hg.lv, hg.n) * (hg.stage === 'fail' ? Math.max(0, 1 - hg.endT) : 1) * (1 - k * 0.9);
      drawStar(x, y, (hg.lv === 0 ? 2.2 : 1.9), Math.max(0, b));
      const showHint = hg.demo || ((hints[hg.lv] || hg.lv === 0) && hg.t > lv.night * 0.4);
      if (showHint && hg.stage === 'night') { const p = 0.5 + 0.5 * Math.sin(time * 5), [x0, y0] = dotAt(0), [x1, y1] = dotAt(1); ctx.strokeStyle = `rgba(127,224,255,${0.35 + 0.4 * p})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc((x0 + x1) / 2, (y0 + y1) / 2, 26 + 6 * p, 0, 7); ctx.stroke(); }
    }
    // 人造衛星
    for (const s of hg.sats) {
      const g = ctx.createLinearGradient(s.x - s.vx * 0.35, s.y - s.vy * 0.35, s.x, s.y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.9)');
      ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s.x - s.vx * 0.35, s.y - s.vy * 0.35); ctx.lineTo(s.x, s.y); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, 7); ctx.fill();
    }
    // 雲
    for (const cl of hg.clouds) drawCloud(cl);
    if (lv.verdict) {
        const [rx, ry] = M.trackPoint(c, 'rock', M.NIGHTS - 1), [hx, hy] = M.trackPoint(c, 'shell', M.NIGHTS - 1), up = ry < hy;
        label(T('🪨 石頭的路（只有重力）', '🪨 Rock path (gravity only)'), rx - 40, ry + (up ? -18 : 18), { size: 12, color: '#bfe6ff' });
        label(T('🚀 空殼的路（被陽光推）', '🚀 Shell path (pushed by light)'), hx - 40, hy + (up ? 18 : -18), { size: 12, color: '#ffc49a' });
    }
    // 點錯的地方
    for (const f of hg.tapFx) {
      const a = Math.min(1, f.t * 2);
      if (f.bad) { ctx.strokeStyle = `rgba(255,90,70,${a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(f.x - 11, f.y - 11); ctx.lineTo(f.x + 11, f.y + 11); ctx.moveTo(f.x + 11, f.y - 11); ctx.lineTo(f.x - 11, f.y + 11); ctx.stroke(); }
      else { ctx.strokeStyle = `rgba(200,220,255,${a * 0.6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y, 10 + (1 - f.t * 2) * 10, 0, 7); ctx.stroke(); }
    }
    drawParts();
    // 望遠鏡的鏡框：四周暗一點
    screen();
    const v = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); ctx.fillStyle = v; ctx.fillRect(0, 0, cw, ch);
    world();
    // 鍵盤或隊長的準星
    if ((hg.kb || hg.demo) && hg.stage === 'night') {
      const [x, y] = hg.cursor, r = 16 / cam.s;
      ctx.strokeStyle = hg.demo ? '#7fe0ff' : '#ffd75a'; ctx.lineWidth = 2.5 / cam.s; ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
      ctx.moveTo(x - r * 1.6, y); ctx.lineTo(x - r * 0.5, y); ctx.moveTo(x + r * 0.5, y); ctx.lineTo(x + r * 1.6, y); ctx.moveTo(x, y - r * 1.6); ctx.lineTo(x, y - r * 0.5); ctx.moveTo(x, y + r * 0.5); ctx.lineTo(x, y + r * 1.6); ctx.stroke();
      if (hg.demo) label('🧑‍🚀', x + 26 / cam.s, y + 26 / cam.s, { size: 22 });
    }
    hud();
    overlay();
  }
  /** 上面的儀表：哪一關第幾晚、離天亮還有多久、假警報、第幾張照片 */
  function hud() {
    screen();
    const lv = lvNow(), playing = ['night', 'dusk', 'judge'].includes(hg.stage);
    const w = Math.min(cw - 76, 300), x0 = 10, y0 = 8;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, 52, 12); ctx.fill();
    ctx.font = "800 14px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff3d6';
    const nightNo = Math.min(hg.n + 1, lv.nights);
    ctx.fillText(`${LV[lv.id].ico} ${T(`第 ${hg.lv + 1} 關`, `Lv ${hg.lv + 1}`)}・${playing ? (lv.id === 'qq8' ? T(`接力第 ${nightNo} 棒`, `relay leg ${nightNo}`) : T(`第 ${nightNo} 晚`, `night ${nightNo}`)) : L(LV[lv.id].short)}`, x0 + 10, y0 + 15);
    // 假警報
    for (let i = 0; i < M.MAX_STRIKES; i++) {
      const cx = x0 + w - 14 - (M.MAX_STRIKES - 1 - i) * 20, on = i < hg.strikes;
      ctx.fillStyle = on ? '#ff6b5a' : 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(cx, y0 + 15, 7.5, 0, 7); ctx.fill();
      if (on) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 3.5, y0 + 11.5); ctx.lineTo(cx + 3.5, y0 + 18.5); ctx.moveTo(cx + 3.5, y0 + 11.5); ctx.lineTo(cx - 3.5, y0 + 18.5); ctx.stroke(); }
    }
    // 離天亮還有多久
    const f = hg.stage === 'night' ? clamp(hg.t / lv.night, 0, 1) : hg.stage === 'fail' && hg.result === 'dawn' ? 1 : 0;
    const bx = x0 + 28, bw = w - 56, by = y0 + 37;
    ctx.font = '15px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🌙', x0 + 15, by + 1); ctx.fillText('☀️', x0 + w - 14, by + 1);
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(bx, by - 5, bw, 10, 5); ctx.fill();
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#5a7bd8'); g.addColorStop(0.6, '#9a8fe0'); g.addColorStop(1, '#ffb070');
    ctx.fillStyle = f > 0.75 && hg.stage === 'night' && Math.sin(time * 12) > 0 ? '#ff6b5a' : g; ctx.beginPath(); ctx.roundRect(bx, by - 5, Math.max(10, bw * f), 10, 5); ctx.fill();
    // 第幾張照片
    if (hg.stage === 'night') {
      const px = cw - 34, py = 74;
      ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(px - 26, py - 16, 52, 32, 10); ctx.fill();
      ctx.font = "800 14px system-ui, -apple-system, sans-serif"; ctx.fillStyle = hg.frame ? '#ffd75a' : '#9fe6ff'; ctx.fillText(`📷${hg.frame + 1}`, px, py + 1);
    }
    world();
  }
  /** 開始、成功、失敗的大字 */
  function overlay() {
    const lv = lvNow();
    if (hg.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      label(T('👆 點一下，開始觀測', '👆 Tap to start observing'), 0, 0, { size: narrow ? 17 : 20, color: `rgba(255,243,214,${0.6 + 0.4 * k})` });
      label(T('找出在兩張照片之間「跳」的光點', 'Find the dot that “jumps” between two photos'), 0, narrow ? Math.max(30, wy(sy(0) + 24)) : 30, { size: narrow ? 12 : 13.5, color: '#cfe3f1' });
    } else if (hg.stage === 'won') {
      const s = Math.min(1, hg.endT * 3), sc = reduce ? 1 : 1 + 0.6 * (1 - s);
      screen(); ctx.save(); ctx.translate(cw / 2, ch * 0.42); ctx.rotate(-0.12); ctx.scale(sc, sc); ctx.globalAlpha = s;
      ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-110, -34, 220, 68, 12); ctx.stroke();
      ctx.font = "900 34px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#ff5a4a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(lv.verdict ? T('破案！', 'SOLVED!') : T('找到了！', 'FOUND!'), 0, 2); ctx.restore(); ctx.globalAlpha = 1; world();
      if (hg.endT > 0.4) label('★'.repeat(hg.rating) + '☆'.repeat(3 - hg.rating), 0, wy(ch * 0.42 + 62), { size: 30, color: '#ffd34d', weight: 900 });
    } else if (hg.stage === 'fail') {
      const a = Math.min(1, hg.endT * 2.5);
      if (hg.result === 'dawn') label(T('☀️ 天亮了……光點溜走了', '☀️ Dawn… the dot got away'), 0, -20, { size: 22, color: `rgba(90,40,0,${a})`, outline: `rgba(255,240,210,${a * 0.9})` });
      else if (hg.result === 'alarm') {
        screen(); ctx.fillStyle = `rgba(255,60,50,${0.18 * (0.5 + 0.5 * Math.sin(time * 14)) * Math.max(0, 1 - hg.endT / 3)})`; ctx.fillRect(0, 0, cw, ch); world();
        label(T('🚨 假警報！', '🚨 False alarm!'), 0, -20, { size: 26, color: '#ff8a7a' });
        label(T('小行星中心：「不相信你了啦！」', 'Minor Planet Center: “We don\'t believe you!”'), 0, 14, { size: 14, color: '#ffe2cc' });
      } else {
        // 報紙號外
        const s = reduce ? 1 : Math.min(1, hg.endT * 1.6), rot = (1 - s) * 6 - 0.08;
        screen(); ctx.save(); ctx.translate(cw / 2, ch * 0.45); ctx.rotate(rot); ctx.scale(s, s);
        const W = Math.min(300, cw - 40);
        ctx.fillStyle = '#f4efe2'; ctx.fillRect(-W / 2, -70, W, 140); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; ctx.strokeRect(-W / 2 + 8, -62, W - 16, 124);
        ctx.fillStyle = '#2a2a2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = "900 15px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillText(T('號外！太空日報', 'EXTRA! Space Daily'), 0, -44);
        ctx.font = "900 20px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillText(hg.result === 'wrongShell' ? T('「是火箭殼！」', '“It\'s a rocket!”') : T('「是小石頭！」', '“It\'s a rock!”'), 0, -12);
        ctx.fillStyle = '#9aa0a8'; for (let i = 0; i < 3; i++) ctx.fillRect(-W / 2 + 22, 14 + i * 12, W - 44 - i * 30, 5);
        if (hg.endT > 0.6) { ctx.rotate(-0.25); ctx.strokeStyle = '#e0332a'; ctx.lineWidth = 4; ctx.strokeRect(-70, -10, 140, 44); ctx.fillStyle = '#e0332a'; ctx.font = "900 22px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillText(T('搞錯了', 'WRONG'), 0, 13); }
        ctx.restore(); world();
      }
    }
  }
  const sunRays = Array.from({ length: 34 }, () => ({ s: rnd(-420, 420), o: rnd(-320, 320), v: rnd(70, 120), l: rnd(10, 20) }));
  function drawCase() { if (hg.stage === 'fan') drawFan(); else drawHunt(); }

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
      nb.fresh = m.id; nb.mi++; nb.flash = 1; ding(); confetti(EC[0], EC[1] - 40, 50); floatText(`${MIS[m.id].ico} ${T('找到了！', 'Found it!')}`, EC[0], -150);
      if (nb.mi >= M.MISSIONS.length) setTimeout(() => boom(0.3), 300);
    } else { nb.note = m.id; tone('square', 230, 150, 0.22, 0.12); if (!reduce) shake = 0.18; }
    renderPanel();
  }
  function stepNb(dt) {
    if (nb.playing) { nb.day += dt * 24; if (nb.day >= M.DAYS) { nb.day = M.DAYS; nb.playing = false; renderPanel(); } }
    const was = M.captured(lastDay), now = M.captured(nb.day);
    if (now && !was && nb.day > lastDay) tone('sine', 330, 660, 0.4, 0.08);
    if (!now && was && nb.day > lastDay) burst('bandpass', 600, 1800, 0.5, 0.12);
    lastDay = nb.day; nb.flash = Math.max(0, nb.flash - dt); stepParts(dt);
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
    drawParts();
    if (day === 0 && !nb.playing) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '32px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👈', kx + 34 - t * 14, TL.y - 2); ctx.globalAlpha = 1; }
  }

  // ---------- 版面 ----------
  function huntTalk() {
    const lv = lvNow(), c = cur();
    if (hg.stage === 'fan') return fanTalk();
    if (hg.stage === 'ready') return L(READY[lv.id]) + (hints[hg.lv] ? T(' 失敗過一次，畫面上會出現<b>藍色提示圈</b>。', ' Since you failed once, a <b>blue hint ring</b> will help.') : '');
    if (hg.stage === 'won') return hg.demo ? T('看到了嗎？盯著畫面，<b>會跳的那一點</b>就是它；順著黃點的方向找。<b>換你試試看！</b>', 'See? Watch the screen: the dot that <b>jumps</b> is it, and it lies along the yellow marks. <b>Your turn!</b>') : `${L(WON[lv.id])}${hg.fresh === lv.id ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    if (hg.stage === 'fail') return `${L(FAIL[hg.result])} ${L(FIX[hg.result])}${hg.fresh === 'rosetta' ? T(' 連科學家也會認錯喔，你拿到一張<b>紀錄卡</b>！', ' Even scientists get it wrong sometimes. You got a <b>record card</b>!') : ''}`;
    if (hg.demo) return T('看隊長示範：盯著<b>兩張照片換來換去</b>，找出<b>會跳的那一點</b>，點它！證據夠了再判決。', 'Watch the Captain: as the <b>two photos flip</b>, find the dot that <b>jumps</b> and tap it. Decide only when there is enough evidence.');
    if (hg.noteT > 0) {
      if (hg.note === 'star') return T(`那是<b>星星</b>！它在兩張照片裡<b>都待在同一個地方</b>。（假警報 ${hg.strikes}/${M.MAX_STRIKES}）`, `That is a <b>star</b>! It stays <b>in the same place</b> in both photos. (False alarm ${hg.strikes}/${M.MAX_STRIKES})`);
      if (hg.note === 'sat') return T(`那是<b>人造衛星</b>，咻一下就劃過整片天空。小行星每張照片只移<b>一點點</b>。（假警報 ${hg.strikes}/${M.MAX_STRIKES}）`, `That is a <b>satellite</b>: it zooms across the whole sky. An asteroid moves <b>just a little</b> between photos. (False alarm ${hg.strikes}/${M.MAX_STRIKES})`);
      if (hg.note === 'early') return T(`小行星中心退件：<b>證據不夠</b>！兩條路線還疊在一起，<b>再多看幾晚</b>。（假警報 ${hg.strikes}/${M.MAX_STRIKES}）`, `The Minor Planet Center says: <b>not enough evidence</b>! The two paths still overlap, so <b>watch more nights</b>. (False alarm ${hg.strikes}/${M.MAX_STRIKES})`);
      if (hg.note === 'miss') return T('那裡什麼都沒有。找找看<b>會跳來跳去</b>的那一點。', 'Nothing there. Look for the dot that <b>jumps back and forth</b>.');
    }
    if (hg.stage === 'dusk') return T('記下來了！太陽下山，等下一晚……', 'Marked! The Sun sets; wait for the next night…');
    if (hg.stage === 'judge') return T('它跑出望遠鏡的視野了！黃點跟著<b>藍色</b>還是<b>橘色</b>的路？<b>現在判決</b>！', 'It has left the telescope view! Do the yellow marks follow the <b>blue</b> or the <b>orange</b> path? <b>Decide now</b>!');
    if (hg.t > lv.night * 0.75) return T('<b>快天亮了！</b>趕快找！', '<b>Dawn is coming!</b> Hurry!');
    if (hg.n === 0) return T('看！兩張照片一直換來換去。哪一點在<b>跳</b>？點它！', 'Look! The two photos keep flipping. Which dot <b>jumps</b>? Tap it!');
    if (!lv.verdict) return T('順著昨天<b>黃點的方向</b>找，它就在附近！', 'Search along the line of the <b>yellow marks</b>: it is nearby!');
    if (!M.enough(hg.n)) return T(`記了 ${hg.n} 晚。兩條路線還<b>靠得很近</b>，看不出來，再找一晚！`, `${hg.n} nights marked. The two paths are still <b>close together</b>, so find it once more!`);
    return T(`兩條路線<b>分開了</b>！黃點跟著<b>藍色（石頭）</b>還是<b>橘色（空殼）</b>？想好就判決，也可以再找一晚。`, `The paths <b>have separated</b>! Do the yellow marks follow <b>blue (rock)</b> or <b>orange (shell)</b>? Decide, or find it one more night.`);
  }
  const fmtRecDate = (d) => (d.includes('–') ? d : d.split('-').map((v, i) => (i ? +v : v)).join('/'));
  function dexHtml() {
    return `<div class="dex"><h3>${T('天文偵探紀錄卡', 'Sky detective record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${hg.fresh === r.id ? ' fresh' : ''}${hg.showRec === r.id ? ' on' : ''}" aria-pressed="${hg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${fmtRecDate(r.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hg.showRec ? `<p class="fact">${REC[hg.showRec].ico} ${records.includes(hg.showRec) ? L(REC[hg.showRec].text) : T(`還沒拿到。${L(REC[hg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[hg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function levelsHtml() {
    const top = unlockedLevel(), busy = ['night', 'dusk', 'judge', 'fan'].includes(hg.stage) && !hg.demo;
    return `<div class="levels five" role="group" aria-label="${T('關卡', 'Levels')}">${M.HUNT.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${hg.lv === i}" ${i > top || busy ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LV[l.id].ico}</span><span>${i + 1}. ${L(LV[l.id].short)}</span>${best[i] ? `<i>${'★'.repeat(best[i])}</i>` : ''}</button>`).join('')}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'case') {
      const lv = lvNow(), st = hg.stage, c = cur(), playing = ['night', 'dusk', 'judge'].includes(st);
      let body = '';
      if (st === 'fan') body = fanHtml();
      else if (st === 'ready') body = `<button class="cta" id="go" type="button">🔭 ${T('開始觀測！', 'Start observing!')}</button><div class="pair">${lv.verdict ? `<button class="ghost" id="fanagain" type="button">☀️ ${T('陽光風扇', 'Sunlight fan')}</button>` : ''}<button class="ghost" id="demo" type="button" ${lv.verdict ? '' : 'style="grid-column:1/-1"'}>👀 ${T('看隊長示範一次', 'Watch the Captain')}</button></div>`;
      else if (playing) {
        body = `${lv.verdict ? `<div class="verdict" role="group" aria-label="${T('判決', 'Verdict')}">${['rock', 'shell'].map((k) => `<button type="button" class="cta v-${k}" id="v-${k}" ${hg.n < 2 || hg.demo ? 'disabled' : ''}>${VERDICT[k][0]} ${k === 'rock' ? T('判決：石頭', 'Verdict: rock') : T('判決：火箭殼', 'Verdict: rocket')}</button>`).join('')}</div>` : ''}
          <div class="meters"><div class="meter"><span>🌙 ${T('找到幾晚', 'Nights found')}</span><b id="m-night"></b><span class="bar"><i id="m-nightbar"></i></span></div>${lv.verdict ? `<div class="meter"><span>🔎 ${T('證據夠不夠', 'Evidence')}</span><b id="m-ev"></b><span class="bar"><i id="m-evbar"></i></span></div>` : `<div class="meter"><span>🚨 ${T('假警報', 'False alarms')}</span><b id="m-strike"></b></div>`}</div>
          <p class="keys">${T('鍵盤：方向鍵移動準星、Enter 點下去', 'Keyboard: arrow keys move the cross-hair, Enter taps')}</p>`;
      } else if (st === 'won') {
        const last = hg.lv >= M.HUNT.length - 1;
        body = `<div class="result"><div class="head"><span class="big">${lv.verdict ? VERDICT[c.truth][0] : LV[lv.id].ico}</span><h3>${lv.verdict ? `${L(LV[lv.id].obj)}：${L(VERDICT[c.truth][1])}` : T('找到神祕光點了！', 'Mystery dot found!')}<small class="stars">${hg.demo ? T('隊長示範', 'Captain demo') : '★'.repeat(hg.rating) + '☆'.repeat(3 - hg.rating)}${!hg.demo && hg.strikes ? T(`（假警報 ${hg.strikes} 次）`, ` (${hg.strikes} false alarm${hg.strikes > 1 ? 's' : ''})`) : ''}</small></h3></div></div>
          ${hg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : !last ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LV[M.HUNT[hg.lv + 1].id].name)} →`, `Next: ${L(LV[M.HUNT[hg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次（拿更多星星）', 'Play again (more stars)')}</button>`
      : `<button class="cta next" id="go-nb" type="button">${T('下一步：看它被地球抓住、說再見 →', 'Next: watch it get caught and say goodbye →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}`;
      } else if (st === 'fail') {
        body = `<button class="cta" id="retry" type="button">🔭 ${T('再觀測一次', 'Observe again')}</button>${hg.fails >= 2 && !hg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${huntTalk()}</p></div>
        ${body}
        ${levelsHtml()}
        ${dexHtml()}`;
      bindFan();
      $('#go')?.addEventListener('click', () => startHunt());
      $('#demo')?.addEventListener('click', demo);
      $('#fanagain')?.addEventListener('click', () => { ac(); hg.stage = 'fan'; resetFan(); });
      $('#retry')?.addEventListener('click', retry);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hg.lv + 1));
      $('#go-nb')?.addEventListener('click', () => setTab('nb'));
      $('#v-rock')?.addEventListener('click', () => verdict('rock'));
      $('#v-shell')?.addEventListener('click', () => verdict('shell'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hg.showRec = hg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
      huntKey = ''; updateHunt(true); updateCase(true);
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
  let huntKey = '';
  function updateHunt(force) {
    if (tab !== 'case' || !$('#talk') || hg.stage === 'fan') return;
    const lv = lvNow(), talk = huntTalk(), key = `${talk}|${hg.n}|${hg.strikes}|${hg.stage}`;
    if (key === huntKey && !force) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    if ($('#m-night')) { $('#m-night').innerHTML = `${hg.n} <small>/ ${lv.verdict ? M.NIGHTS : lv.nights}</small>`; $('#m-nightbar').style.width = `${(hg.n / (lv.verdict ? M.NIGHTS : lv.nights)) * 100}%`; }
    if ($('#m-ev')) {
      const ev = hg.n ? clamp(M.separation(hg.n - 1) / (3 * M.NOISE), 0, 1) : 0, ok = M.enough(hg.n);
      $('#m-ev').textContent = ok ? T('夠了！', 'Enough!') : hg.n < 2 ? T('還看不出來', 'Too soon') : T('還不夠', 'Not yet');
      $('#m-evbar').style.width = `${ev * 100}%`; $('#m-evbar').style.background = ok ? 'linear-gradient(90deg,#7dffb0,#c6ffd9)' : '';
    }
    if ($('#m-strike')) $('#m-strike').textContent = `${hg.strikes} / ${M.MAX_STRIKES}`;
    canvas?.setAttribute('aria-label', T(`望遠鏡畫面：星星中間有一個會在兩張照片之間跳動的小光點。第 ${hg.lv + 1} 關，已經找到 ${hg.n} 晚，假警報 ${hg.strikes} 次。`, `Telescope view: among the stars, one small dot jumps between two photos. Level ${hg.lv + 1}, ${hg.n} nights found, ${hg.strikes} false alarms.`));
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
  const noteText = () => (tab === 'case' ? (hg.stage === 'fan' ? T('示意圖：推力放大很多倍才看得到', 'Illustration: the push is hugely enlarged') : T('示意圖：星星和路線是遊戲設定', 'Illustration: stars and paths are game settings')) : '');
  function setTab(next) {
    if (tab === next) return;
    if (['night', 'dusk', 'judge', 'fan'].includes(hg.stage)) resetHunt();
    tab = next; stopRoar(); hg.hold = false; nb.playing = false; $('#float').replaceChildren(); parts.length = 0;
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
          <p class="sub">${T('天亮前在滿天星星裡點出會跳的小光點，追蹤好幾晚，再用陽光的推力破案：石頭還是火箭殼？最後看它被地球抓住、繞圈圈、十二月說再見。', 'Before dawn, tap the jumping dot among the stars, track it night after night and crack the case with the push of sunlight: rock or rocket? Then watch it get caught by Earth, loop around and say goodbye in December.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="case" aria-selected="${tab === 'case'}"><span class="n">1</span><span class="t">🔭 ${T('光點獵人', 'Dot hunter')}<small>${T('天亮前找出會跳的光點', 'Find the jumping dot before dawn')}</small></span></button>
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
        hg.kb = false;
        if (hg.stage === 'fan') { if (!fanDone()) { hg.pressed = true; holdSun(true); canvas.setPointerCapture(e.pointerId); } }
        else if (hg.stage === 'ready') startHunt();
        else if (hg.stage === 'night' && !hg.demo) tapAt(x, y);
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
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; if (hg.pressed) { hg.pressed = false; holdSun(false); } };
    canvas.onkeydown = (e) => {
      if (tab === 'case') {
        const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        if (arrows[e.key] && hg.stage === 'night' && !hg.demo) {
          e.preventDefault(); hg.kb = true; const s = e.shiftKey ? 40 : 12, [dx, dy] = arrows[e.key];
          hg.cursor = [clamp(hg.cursor[0] + dx * s, -310, 310), clamp(hg.cursor[1] + dy * s, -205, 205)]; return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (hg.stage === 'fan') blowFor(1.2);
          else if (hg.stage === 'ready') { startHunt(); hg.kb = true; }
          else if (hg.stage === 'night' && !hg.demo) { hg.kb = true; tapAt(hg.cursor[0], hg.cursor[1]); }
        }
        return;
      }
      const step = e.shiftKey ? 7 : 1;
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepDays(-step); } else if (e.key === 'ArrowRight') { e.preventDefault(); stepDays(step); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      const nt = noteText(); if ($('#note') && $('#note').textContent !== nt) $('#note').textContent = nt;
      if (tab === 'case') { if (hg.stage === 'fan') stepFan(dt); else stepHunt(dt); drawCase(); } else { stepNb(dt); drawNb(); }
      screen();
    }
  }
  if (cleared().length) { hg.lv = unlockedLevel(); }
  makeClouds();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__minimoon = {
      hg, nb, M, fanObj, hints, holdSun, blowFor, resetFan, startHunt, beginNights, tapAt, found, verdict, selectLevel, retry, demo, setTab, setDay, play, press, stepDays,
      dot: (f) => dotAt(f), skipFan() { fanSeen = true; save('kidsci-minimoon-fan', true); if (hg.stage === 'fan') beginNights(); },
      /** 測試用：直接點中今晚的小行星 */
      hit() { const [x, y] = dotAt(1); tapAt(x, y); },
      /** 測試用：點一顆星星（假警報） */
      star() { const s = M.starField(hg.lv)[0]; tapAt(s.x, s.y); },
      get best() { return best; }, get records() { return records; }, get stamps() { return stamps; }, get cam() { return cam; },
    };
  }

})();
