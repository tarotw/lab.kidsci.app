'use strict';
// 月亮變臉秀——守住背面：月亮自己繞地球，按住讓它自轉，臉要一直朝著地球（4 關，最後一關是嫦娥四號）；
// 月相天文台：限時把月亮拖到訂單上的月相。規則和數字來自 moonface-model.js。
(() => {
  const C = window.CONFIG, M = window.MoonfaceModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'lock';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const TAU = Math.PI * 2, D = M.D;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const starStr = (n, max = 3) => '★'.repeat(n) + '☆'.repeat(Math.max(0, max - n));

  // ---------- 文字：守住背面 ----------
  const LEVEL_TEXT = {
    slow: { ico: '🌙', name: ['慢慢繞', 'Nice and slow'] },
    fast: { ico: '⚡', name: ['越跑越快', 'Faster and faster'] },
    oval: { ico: '🥚', name: ['橢圓軌道', 'Oval orbit'] },
    change4: { ico: '🛰️', name: ['嫦娥四號', "Chang'e 4"] },
  };
  const READY = {
    slow: ['月亮會自己<b>繞著地球走</b>。<b>按住 🔄</b> 月亮就會自己轉，放開就停。任務：繞一整圈，地球上的小朋友只能看到<b>笑臉</b>，不能看到<b>背面</b>！', 'The Moon will travel <b>round the Earth</b> by itself. <b>Hold 🔄</b> to make it spin, let go to stop. Mission: for a whole trip, the child on Earth may only see the <b>smiling face</b>, never the <b>far side</b>!'],
    fast: ['這次月亮<b>越跑越快</b>，還要繞<b>兩圈</b>！月亮跑多快，你就要讓它轉多快。', 'This time the Moon goes <b>faster and faster</b>, for <b>two</b> trips! However fast it travels, it has to spin just as fast.'],
    oval: ['月亮的軌道其實是<b>橢圓形</b>的！<b>靠近地球</b>的時候跑得<b>快</b>，要按久一點；<b>離得遠</b>的時候跑得<b>慢</b>，要多放開。', 'The Moon’s orbit is really an <b>oval</b>! <b>Close to Earth</b> it moves <b>fast</b>, so hold longer; <b>far away</b> it moves <b>slowly</b>, so let go more.'],
    change4: ['最後一關：<b>嫦娥四號</b>降落在月亮背面了！背面永遠背對地球，無線電傳不過來，要靠月亮後面的<b>鵲橋中繼衛星</b>幫忙傳話。讓指針<b>一直待在綠色</b>，著陸器才對得到鵲橋：要傳回 <b>12 張照片</b>！', 'Last level: <b>Chang’e 4</b> has landed on the far side! The far side never faces Earth, so radio cannot get through. The <b>Queqiao relay satellite</b> behind the Moon passes the messages on. Keep the needle <b>in the green</b> so the lander can reach Queqiao, and send home <b>12 photos</b>!'],
  };
  const FAIL = {
    still: ['<b>月亮完全沒轉！</b>走到一半，地球上的小朋友就看到它的<b>後腦勺</b>了。所以月亮<b>一定有在轉</b>！', '<b>The Moon did not spin at all!</b> Halfway round, the child on Earth saw the <b>back of its head</b>. So the Moon <b>must be spinning</b>!'],
    slow: ['<b>轉太慢了！</b>月亮往前跑，臉被甩在後面，<b>背面</b>露出來了。', '<b>Too slow!</b> The Moon moved on and left its face behind, so the <b>far side</b> showed.'],
    fast: ['<b>轉太快，轉過頭了！</b>臉轉走了，<b>背面</b>跑到前面來。', '<b>Too fast, it spun too far!</b> The face turned away and the <b>far side</b> came round.'],
    signal: ['<b>照片傳不回來！</b>著陸器太常沒對準鵲橋，訊號一直斷掉。', '<b>The photos did not get home!</b> The lander was off target too often and kept losing Queqiao.'],
  };
  const FIX = {
    still: ['改進：<b>按住 🔄</b>（或按住畫面），讓月亮跟著轉。', 'Fix: <b>hold 🔄</b> (or hold the picture) so the Moon spins as it goes.'],
    slow: ['改進：看下面的錶，指針往<b>左（🐢）</b>就<b>按住</b>。', 'Fix: watch the dial below. When the needle swings <b>left (🐢)</b>, <b>hold</b>.'],
    fast: ['改進：指針往<b>右（🌀）</b>就<b>放開</b>，等月亮跟上。', 'Fix: when the needle swings <b>right (🌀)</b>, <b>let go</b> and let the Moon catch up.'],
    signal: ['改進：一看到指針離開<b>綠色</b>就馬上修，鵲橋才收得到。', 'Fix: the moment the needle leaves the <b>green</b>, correct it, so Queqiao can hear.'],
  };
  const FIX_OVAL = ['改進：<b>靠近地球</b>（橘色那一段）跑得快，要<b>按久一點</b>；離遠了就多放開。', 'Fix: <b>near Earth</b> (the orange part) the Moon is fast, so <b>hold longer</b>; far away, let go more.'];
  const WIN = {
    slow: [`<b>過關！</b>月亮繞一圈，自己也剛好轉一圈，所以地球上的人<b>永遠只看到同一面</b>。真的月亮大約 ${M.SIDEREAL_DAYS} 天繞地球一圈，也剛好自轉一圈。`, `<b>Cleared!</b> The Moon went round once and spun once, so people on Earth <b>only ever see one side</b>. The real Moon takes about ${M.SIDEREAL_DAYS} days to go round, and spins exactly once in that time.`],
    fast: ['<b>跑再快也守住了！</b>不管月亮繞得多快，只要自轉跟繞行<b>一樣快</b>，臉就一直朝著地球。', '<b>Held, even at top speed!</b> However fast the Moon travels, if it spins <b>just as fast</b>, its face keeps looking at Earth.'],
    oval: [`<b>橢圓軌道也難不倒你！</b>真的月亮自轉速度不變，可是繞的速度會變，所以臉會<b>左右晃一點點</b>。從地球前前後後，總共看得到大約 <b>${M.SEEN_PCT}%</b> 的月面。`, `<b>Even the oval orbit could not beat you!</b> The real Moon spins at a steady speed but travels at changing speeds, so its face <b>wobbles a little</b>. Over time we can see about <b>${M.SEEN_PCT}%</b> of the Moon from Earth.`],
    change4: ['<b>照片傳回地球了！</b>2019 年 1 月 3 日，嫦娥四號成為第一艘降落在月球背面的太空船，靠著<b>鵲橋中繼衛星</b>把照片傳回地球。', '<b>The photos made it home!</b> On 3 January 2019 Chang’e 4 became the first spacecraft to land on the far side, and sent its pictures home through the <b>Queqiao relay satellite</b>.'],
  };
  const REC = {
    luna3: { ico: '📷', name: ['第一次看到背面', 'First look at the far side'], text: ['蘇聯的「月球三號」繞到月亮後面，第一次拍到背面：坑坑洞洞，幾乎沒有暗暗的「海」，跟正面很不一樣。', 'The Soviet probe Luna 3 flew behind the Moon and took the first pictures of the far side: full of craters, with hardly any dark “seas”, very different from the near side.'], how: ['讓地球看到背面一次', 'Let Earth see the far side once'] },
    apollo8: { ico: '👨‍🚀', name: ['人類親眼看到背面', 'Humans see the far side'], text: ['阿波羅 8 號的三位太空人繞到月亮後面，成為第一批親眼看到背面的人。那時候無線電也斷了，因為月亮擋在他們和地球中間。', 'The three Apollo 8 astronauts flew behind the Moon and became the first people to see the far side with their own eyes. Their radio went silent, because the Moon was in the way of Earth.'], how: ['過第 1 關', 'Clear level 1'] },
    queqiao: { ico: '🌉', name: ['鵲橋出發', 'Queqiao sets off'], text: ['鵲橋中繼衛星發射，飛到月亮後面很遠的地方（地月 L2 點附近）繞圈圈，一邊看得到背面、一邊看得到地球，專門幫忙傳話。', 'The Queqiao relay satellite launched and flew to a spot far behind the Moon (near the Earth–Moon L2 point), where it circles and can see both the far side and Earth, passing messages between them.'], how: ['過第 3 關', 'Clear level 3'] },
    change4: { ico: '🚀', name: ['第一次降落在背面', 'First far-side landing'], text: ['嫦娥四號降落在背面的馮·卡門撞擊坑，是第一艘在月球背面軟著陸的太空船，玉兔二號月球車也開下去探險了。', 'Chang’e 4 landed in Von Kármán crater on the far side, the first spacecraft ever to soft-land there, and the Yutu-2 rover drove off to explore.'], how: ['過第 4 關', 'Clear level 4'] },
  };

  // ---------- 文字：八種月相 ----------
  const PH = {
    new: { name: ['新月', 'New Moon'], fact: ['亮的那一半整個背對地球，所以<b>幾乎看不到</b>。', 'The lit half faces completely away from Earth, so we <b>can hardly see it</b>.'] },
    wxc: { name: ['眉月', 'Waxing crescent'], fact: ['彎彎細細的，<b>亮在右邊</b>（台灣看到的樣子）。', 'Thin and curved, <b>lit on the right</b> (as seen from Taiwan).'] },
    fq: { name: ['上弦月', 'First quarter'], fact: ['<b>右邊一半亮</b>，月亮繞了大約四分之一圈。', '<b>The right half is lit.</b> The Moon has gone about a quarter of the way round.'] },
    wxg: { name: ['盈凸月', 'Waxing gibbous'], fact: ['比一半還胖！亮的地方<b>一天比一天多</b>。', 'Fatter than half! <b>More</b> is lit each day.'] },
    full: { name: ['滿月', 'Full Moon'], fact: ['月亮和太陽在地球的<b>兩邊</b>，亮的那一半整個朝著我們。', 'The Moon and the Sun are on <b>opposite sides</b> of Earth, so the whole lit half faces us.'] },
    wng: { name: ['虧凸月', 'Waning gibbous'], fact: ['開始變瘦了，<b>亮的那邊換到左邊</b>。', 'It starts to shrink, and <b>the bright side moves to the left</b>.'] },
    lq: { name: ['下弦月', 'Last quarter'], fact: ['<b>左邊一半亮</b>，常常半夜才升起。', '<b>The left half is lit.</b> It often rises around midnight.'] },
    wnc: { name: ['殘月', 'Waning crescent'], fact: ['細細的，<b>亮在左邊</b>，清晨才看得到。', 'Thin and <b>lit on the left</b>, seen in the early morning.'] },
  };
  const QUIZ = [0, 90, 180, 270];

  // ---------- 狀態 ----------
  const arr = (v) => (Array.isArray(v) ? v : []);
  let records = arr(load('kidsci-moonface-records', [])).filter((k) => REC[k]);
  let cleared = arr(load('kidsci-moonface-levels', [])).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let best = load('kidsci-moonface-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let album = arr(load('kidsci-moonface-album', [])).filter((k) => PH[k]);
  let guessed = load('kidsci-moonface-guess', false) === true;
  let shiftBest = +load('kidsci-moonface-shift', 0) || 0;
  const lk = { lv: 0, s: M.start(), stage: 'ready', result: null, tries: 1, fails: 0, demo: false, auto: false, held: { btn: false, cv: false, key: false }, endT: 0, fresh: null, showRec: null, stars: 0, zone: 'face', photoN: 0, tick: 0, acc: 0 };
  const ob = { e: 30 * D, anim: null, wrong: [], lastMove: -9, stage: guessed ? 'ready' : 'guess', note: '', noteT: 0, flash: 0, touched: false, queue: [], left: 0, total: 0, n: 0, lives: M.LIVES, done: [], missed: {}, beep: 0, endT: 0, fresh: null };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) { if (records.includes(id)) return false; records.push(id); lk.fresh = id; save('kidsci-moonface-records', records); return true; }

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
  function shutter() { burst('highpass', 4000, 2500, 0.05, 0.22); burst('highpass', 3000, 1800, 0.07, 0.18, 0.09); }
  /** 「啵～嗚」：被看到背面時好笑的失敗聲。 */
  function boing() { tone('sine', 760, 150, 0.55, 0.16); tone('triangle', 380, 90, 0.6, 0.1, 0.05); burst('lowpass', 700, 120, 0.5, 0.22); }
  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  // 寬的畫面（桌機）和接近正方形的畫面（手機）各一種排法；太陽一律在左邊
  const GEO = {
    lock: {
      wide: { view: { x0: -340, x1: 340, y0: -235, y1: 235 }, E: [-90, 6], R: 150, MR: 25, ER: 32, IN: { x: 228, y: -92, r: 80 }, G: { x: 232, y: 172, r: 72 } },
      tall: { view: { x0: -250, x1: 250, y0: -262, y1: 262 }, E: [-40, 26], R: 132, MR: 22, ER: 28, IN: { x: 150, y: -170, r: 64 }, G: { x: 160, y: 214, r: 60 } },
    },
    phase: {
      wide: { view: { x0: -340, x1: 340, y0: -235, y1: 235 }, E: [-80, 0], R: 150, MR: 20, IN: { x: 228, y: -14, r: 98 } },
      tall: { view: { x0: -250, x1: 250, y0: -262, y1: 262 }, E: [-40, 34], R: 136, MR: 18, IN: { x: 150, y: -158, r: 72 } },
    },
  };
  let mode = 'wide';
  // 很窄（iPhone SE）：望遠鏡小一點、往左下移，不要躲到右上角的喇叭按鈕下面
  GEO.lock.narrow = { ...GEO.lock.tall, IN: { x: 128, y: -150, r: 56 } };
  const geo = () => (narrow && tab === 'lock' && mode === 'tall' ? GEO.lock.narrow : GEO[tab][mode]);
  const view = { ...GEO.lock.wide.view };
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
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    mode = cw / ch >= 1.2 ? 'wide' : 'tall';
    Object.assign(view, geo().view); fit(); placeSpots(true);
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 64, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：彩帶、火花、星星 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; } else if (p.kind === 'spark') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col ? `rgba(${p.col},${a})` : `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-20, 20), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(40, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.8)); }
  }
  function sparks(x, y, col, n = 26) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 170); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.5), rnd(0.4, 0.9), col); } }

  // ---------- 共用的畫：太空、太陽、地球、月亮 ----------
  const STARS = Array.from({ length: 150 }, () => ({ x: rnd(-420, 420), y: rnd(-300, 300), r: rnd(0.5, 1.7), w: rnd(TAU), s: rnd(0.6, 2) }));
  function space() {
    screen();
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    g.addColorStop(0, '#0d1838'); g.addColorStop(0.6, '#070d22'); g.addColorStop(1, '#120a26');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    for (const s of STARS) { ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * s.s + s.w); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 太陽在左邊，光一路往右照
    const v = geo().view, edge = v.x0 + (mode === 'wide' ? 52 : 34), sxC = edge - 320;
    const glow = ctx.createRadialGradient(sxC, 0, 280, sxC, 0, 470);
    glow.addColorStop(0, 'rgba(255,200,90,.55)'); glow.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sxC, 0, 470, 0, TAU); ctx.fill();
    ctx.save(); ctx.setLineDash([14, 30]); ctx.lineDashOffset = reduce ? 0 : -time * 46; ctx.strokeStyle = 'rgba(255,226,140,.1)'; ctx.lineWidth = 3;
    for (let y = -240; y <= 240; y += 36) { ctx.beginPath(); ctx.moveTo(edge, y); ctx.lineTo(v.x1, y); ctx.stroke(); }
    ctx.restore();
    const sg = ctx.createRadialGradient(sxC + 120, -60, 40, sxC, 0, 320);
    sg.addColorStop(0, '#fffbe6'); sg.addColorStop(0.55, '#ffd75a'); sg.addColorStop(1, '#ff9d2e');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sxC, 0, 320, 0, TAU); ctx.fill();
    label(T('☀️ 太陽', '☀️ Sun'), edge - 26, v.y0 + 22, { size: 14, color: '#fff3c4', outline: 'rgba(120,60,0,.7)' });
  }
  function earth(x, y, r) {
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#6cc4ff'); g.addColorStop(1, '#1f5fb8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.fillStyle = '#5cbf6a';
    for (const [dx, dy, a, b, t] of [[-0.35, -0.3, 0.38, 0.26, 0.4], [0.3, 0.2, 0.32, 0.42, -0.3], [-0.1, 0.55, 0.3, 0.16, 0], [0.45, -0.5, 0.2, 0.14, 0.6]]) { ctx.beginPath(); ctx.ellipse(x + dx * r, y + dy * r, a * r, b * r, t, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = r * 0.08; ctx.lineCap = 'round';
    for (const [dx, dy, a0] of [[-0.1, -0.05, 0.4], [0.2, 0.62, 2.4]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * 0.45, a0, a0 + 1.1); ctx.stroke(); }
    ctx.fillStyle = 'rgba(4,10,30,.6)'; ctx.fillRect(x, y - r, r, 2 * r);   // 背對太陽的那一半是晚上
    ctx.restore();
    ctx.strokeStyle = 'rgba(150,210,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, TAU); ctx.stroke();
  }
  /** 從上面往下看的月亮：朝太陽（左邊）的一半亮；face 是臉朝的方向（畫面角度）。 */
  function moonTop(x, y, r, face, showFace = true) {
    ctx.fillStyle = '#5d6170'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f3efe2'; ctx.beginPath(); ctx.arc(x, y, r, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    if (showFace) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(face);
      // 正面：兩個眼睛和笑臉（朝 +x 的那一側）
      ctx.fillStyle = '#3a3550';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(r * 0.5, s * r * 0.32, r * 0.13, r * 0.11, 0, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#3a3550'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(r * 0.42, 0, r * 0.4, -0.75, 0.75); ctx.stroke();
      // 背面：坑洞
      ctx.strokeStyle = 'rgba(30,30,45,.55)'; ctx.lineWidth = r * 0.07;
      for (const [a, b, s] of [[-0.55, 0.3, 0.16], [-0.6, -0.35, 0.12], [-0.25, 0.02, 0.1]]) { ctx.beginPath(); ctx.arc(a * r, b * r, s * r, 0, TAU); ctx.stroke(); }
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  }
  // 月亮表面的東西：lon／lat 是度，size 也是度。正面畫成一張臉（暗暗的「海」），背面是坑洞和另一張驚訝的臉。
  const FEATURES = [
    { lon: -24, lat: 26, s: 13, k: 'eye' }, { lon: 22, lat: 26, s: 13, k: 'eye' },
    { lon: -48, lat: 2, s: 9, k: 'blush' }, { lon: 48, lat: 2, s: 9, k: 'blush' },
    { lon: 31, lat: 8, s: 4, k: 'flag' },
    { lon: 4, lat: -50, s: 5, k: 'crater' }, { lon: -60, lat: 40, s: 5, k: 'crater' }, { lon: 62, lat: -38, s: 4.5, k: 'crater' },
    { lon: 158, lat: 22, s: 10, k: 'crater' }, { lon: 202, lat: 22, s: 10, k: 'crater' }, { lon: 180, lat: -20, s: 13, k: 'mouth' },
    { lon: 128, lat: -28, s: 8, k: 'crater' }, { lon: 232, lat: -30, s: 9, k: 'crater' }, { lon: 140, lat: 48, s: 7, k: 'crater' }, { lon: 222, lat: 50, s: 6, k: 'crater' },
    { lon: 180, lat: 55, s: 6, k: 'crater' }, { lon: 112, lat: 10, s: 6, k: 'crater' }, { lon: 248, lat: 4, s: 7, k: 'crater' }, { lon: 196, lat: -52, s: 6, k: 'crater' }, { lon: 165, lat: -48, s: 4, k: 'crater' }, { lon: 100, lat: -55, s: 5, k: 'crater' },
  ];
  /** 從地球看到的月亮（g 是畫布，可以是小相簿）。turn：臉偏了多少（弧度，正的＝轉太多）；shade：月相角度 e 或 null（整個照亮）。 */
  function moonDisc(g, x, y, r, turn = 0, shade = null) {
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    const base = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    base.addColorStop(0, '#fbf8ee'); base.addColorStop(1, '#c9c2b2');
    g.fillStyle = base; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    for (const f of FEATURES) {
      const rel = f.lon * D + turn, cl = Math.cos(f.lat * D), z = cl * Math.cos(rel);
      if (z <= 0.02) continue;
      const px = x + r * cl * Math.sin(rel), py = y - r * Math.sin(f.lat * D), size = r * f.s * D, fx = Math.max(0.05, Math.cos(rel));
      if (f.k === 'flag') {
        g.strokeStyle = '#5a5a66'; g.lineWidth = Math.max(1, r * 0.018); g.beginPath(); g.moveTo(px, py + size * 1.6); g.lineTo(px, py - size * 1.4); g.stroke();
        g.fillStyle = '#ff5a4f'; g.fillRect(px, py - size * 1.4, size * 1.7 * fx, size); g.fillStyle = '#fff'; g.fillRect(px, py - size * 1.05, size * 1.7 * fx, size * 0.28);
        continue;
      }
      g.beginPath(); g.ellipse(px, py, size * fx, size, 0, 0, TAU);
      if (f.k === 'eye' || f.k === 'mare') { g.fillStyle = 'rgba(96,96,118,.62)'; g.fill(); }
      if (f.k === 'eye') { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(px + size * 0.32 * fx, py - size * 0.32, size * 0.26 * fx, size * 0.26, 0, 0, TAU); g.fill(); }
      if (f.k === 'blush') { g.fillStyle = 'rgba(255,130,150,.32)'; g.fill(); }
      if (f.k === 'crater' || f.k === 'mouth') {
        g.fillStyle = f.k === 'mouth' ? 'rgba(90,86,100,.55)' : 'rgba(150,142,128,.45)'; g.fill();
        g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = Math.max(1, size * 0.18); g.beginPath(); g.ellipse(px, py, size * fx, size, 0, Math.PI * 0.9, Math.PI * 1.9); g.stroke();
        g.strokeStyle = 'rgba(80,76,70,.4)'; g.beginPath(); g.ellipse(px, py, size * fx, size, 0, -0.1, Math.PI * 0.9); g.stroke();
      }
    }
    // 笑嘴：一條彎彎的暗帶
    g.strokeStyle = 'rgba(96,96,118,.62)'; g.lineWidth = r * 0.1; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    let pen = false;
    for (let i = 0; i <= 24; i++) {
      const u = i / 12 - 1, lon = u * 34 * D + turn, lat = (-12 - 15 * (1 - u * u)) * D, cl = Math.cos(lat);
      if (cl * Math.cos(lon) <= 0.02) { pen = false; continue; }
      const px = x + r * cl * Math.sin(lon), py = y - r * Math.sin(lat);
      if (pen) g.lineTo(px, py); else { g.moveTo(px, py); pen = true; }
    }
    g.stroke();
    if (shade !== null) {
      // 沒被太陽照到的地方：一邊是半圓，一邊是明暗交界線
      const s = M.waxing(shade) ? 1 : -1, N = 40;
      g.beginPath();
      for (let i = 0; i <= N; i++) { const yy = -r + (2 * r * i) / N; g.lineTo(x - s * Math.sqrt(Math.max(0, r * r - yy * yy)), y + yy); }
      for (let i = N; i >= 0; i--) { const yy = -r + (2 * r * i) / N; g.lineTo(x + M.terminatorX(shade, yy, r), y + yy); }
      g.closePath(); g.fillStyle = 'rgba(8,12,30,.92)'; g.fill();
    }
    const limb = g.createRadialGradient(x, y, r * 0.7, x, y, r);
    limb.addColorStop(0, 'rgba(0,0,0,0)'); limb.addColorStop(1, 'rgba(20,20,40,.28)');
    g.fillStyle = limb; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.restore();
  }
  /** 望遠鏡的圓窗：裡面是地球上看出去的夜空。 */
  function scope(I, draw, title) {
    ctx.save(); ctx.beginPath(); ctx.arc(I.x, I.y, I.r, 0, TAU); ctx.clip();
    const g = ctx.createLinearGradient(0, I.y - I.r, 0, I.y + I.r); g.addColorStop(0, '#0b1433'); g.addColorStop(1, '#1d2a55');
    ctx.fillStyle = g; ctx.fillRect(I.x - I.r, I.y - I.r, 2 * I.r, 2 * I.r);
    for (let i = 0; i < 14; i++) { const a = i * 2.39, d = I.r * (0.35 + ((i * 37) % 60) / 100); ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time * 1.3 + i); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(I.x + Math.cos(a) * d, I.y + Math.sin(a) * d, 1.1, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    draw();
    ctx.fillStyle = '#16213f'; ctx.beginPath(); ctx.moveTo(I.x - I.r, I.y + I.r);
    for (let k = 0; k <= 10; k++) ctx.lineTo(I.x - I.r + (2 * I.r * k) / 10, I.y + I.r * (0.84 - 0.06 * Math.sin(k * 1.7)));
    ctx.lineTo(I.x + I.r, I.y + I.r); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(I.x, I.y, I.r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(I.x, I.y, I.r - 5, 0, TAU); ctx.stroke();
    if (title) { if (mode === 'wide') label(title, I.x, I.y - I.r * 0.8, { size: 12.5, color: '#fff3d6' }); else label(title, I.x, I.y + I.r + 13, { size: 11, color: '#fff3d6' }); }
  }
  function sightLine(E, mx, my, col = 'rgba(148,223,225,.45)') {
    ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = col; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(E[0], E[1]); ctx.lineTo(mx, my); ctx.stroke(); ctx.restore();
  }
  function kid(E, er, a, emoji = '🧒') {
    // 站在地球上、朝著月亮看的小朋友
    const x = E[0] + Math.cos(a) * (er + 8), y = E[1] + Math.sin(a) * (er + 8);
    ctx.font = `${mode === 'wide' ? 17 : 15}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(emoji, x, y);
  }
  function orbitRing(E, R) {
    ctx.save(); ctx.setLineDash([3, 7]); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(E[0], E[1], R, 0, TAU); ctx.stroke(); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    for (const e of [0.55, 2.12, 3.69, 5.26]) {
      const [dx, dy] = M.moonPos(e, R), t = Math.atan2(R * Math.cos(e), R * Math.sin(e));
      ctx.save(); ctx.translate(E[0] + dx, E[1] + dy); ctx.rotate(t); ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -5); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  function hand(x, y) {
    const t = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(t * Math.PI);
    ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', x, y + 26 - t * 14); ctx.globalAlpha = 1;
  }

  // ---------- 玩法一：守住背面 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(lk.lv);
  const hints = {};
  /** 這一關的軌道大小：越扁就畫小一點，才放得進畫面。 */
  const orbitA = (lv) => geo().R * (lv.ecc >= 0.4 ? 0.8 : lv.ecc > 0 ? 0.88 : 1);
  /** 繞過 e 角度時月亮的畫面位置（從右邊的遠地點出發，逆時針）。 */
  function lockPos(e, lv) {
    const G = geo(), r = orbitA(lv) * M.distance(e, lv.ecc), [dx, dy] = M.moonPos(e + Math.PI, r);
    return [G.E[0] + dx, G.E[1] + dy, r];
  }
  const holding = () => lk.held.btn || lk.held.cv || lk.held.key;
  function resetRun() {
    Object.assign(lk, { s: M.start(), stage: 'ready', result: null, demo: false, auto: false, endT: 0, stars: 0, zone: 'face', photoN: 0, tick: 0, acc: 0 });
    lk.held = { btn: false, cv: false, key: false }; parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || lk.stage === 'run' || !M.LEVELS[i]) return;
    ac(); lk.lv = i; lk.tries = 1; lk.fails = 0; lk.showRec = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function startRun(demo = false) {
    if (lk.stage === 'run') return;
    ac(); if (lk.stage !== 'ready') resetRun();
    lk.demo = !!demo; lk.stage = 'run'; lk.showRec = null; lk.fresh = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (lk.stage === 'run') return; lk.tries++; resetRun(); startRun(); }
  function demo() { if (lk.stage === 'run') return; resetRun(); startRun(true); }
  function finish(r) {
    const lv = lvNow(); lk.result = r; lk.endT = 0; stopRoar();
    lk.held = { btn: false, cv: false, key: false }; lk.fresh = null;
    const [mx, my] = lockPos(lk.s.e, lv);
    if (r === 'ok') {
      lk.stage = 'win'; lk.stars = M.stars(lk.s);
      confetti(mx, my); ding(); setTimeout(ding, 260); boom(0.22);
      floatText(starStr(lk.stars), mx, my - 50);
      if (!lk.demo) {
        if (!cleared.includes(lk.lv)) { cleared.push(lk.lv); save('kidsci-moonface-levels', cleared); }
        if ((best[lk.lv] || 0) < lk.stars) { best[lk.lv] = lk.stars; save('kidsci-moonface-stars', best); }
        if (lv.id === 'slow') unlock('apollo8');
        if (lv.id === 'oval') unlock('queqiao');
        if (lv.id === 'change4') unlock('change4');
      }
    } else {
      lk.stage = 'fail'; lk.fails++;
      if (!lk.demo) hints[lk.lv] = true;
      boing(); if (!reduce) shake = 0.4;
      sparks(mx, my, '255,110,90');
      const G = geo();
      floatText(r === 'signal' ? T('📡 訊號斷了！', '📡 Signal lost!') : T('😱 月亮的後腦勺！', '😱 The back of its head!'), G.E[0], G.E[1] - 60);
      if (!lk.demo && r !== 'signal') unlock('luna3');
    }
    renderPanel();
  }
  function stepLock(dt) {
    stepParts(dt);
    const lv = lvNow();
    if (lk.stage === 'run') {
      const hold = lk.demo || lk.auto ? M.autopilot(lk.s, lv) : holding();
      lk.acc += dt;
      while (lk.acc >= DT && lk.stage === 'run') {
        lk.acc -= DT;
        lk.s = M.step(lk.s, hold, DT, lv);
        const end = M.checkEnd(lk.s, lv);
        if (end) { finish(end); break; }
      }
      if (lk.stage === 'run') {
        const z = M.zone(lk.s.d, lv);
        if (z === 'edge' && lk.zone === 'face') tone('triangle', 520, 420, 0.12, 0.08);
        lk.zone = z;
        if (hold) { lk.tick -= dt; if (lk.tick <= 0) { lk.tick = 0.12; tone('sine', 300, 360, 0.06, 0.03); } }
        if (lv.link) {
          const n = M.photos(lk.s);
          if (n > lk.photoN) { lk.photoN = n; pop(1180 + n * 30, 0.07); const G = geo(); sparks(G.E[0], G.E[1], '148,223,225', 8); }
        }
      }
    } else if (lk.stage === 'win' || lk.stage === 'fail') lk.endT += dt;
    updateLock();
  }
  /** 鵲橋中繼衛星：金色的身體、兩片太陽能板、一把大天線。 */
  function queqiao(x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#3d6fb8'; ctx.fillRect(-4, -22, 8, 14); ctx.fillRect(-4, 8, 8, 14);
    ctx.strokeStyle = '#9cc4f0'; ctx.lineWidth = 0.8; for (const yy of [-18, -13, 12, 17]) { ctx.beginPath(); ctx.moveTo(-4, yy); ctx.lineTo(4, yy); ctx.stroke(); }
    ctx.fillStyle = '#f4c26f'; ctx.fillRect(-6, -7, 12, 14);
    ctx.fillStyle = '#e8e8ee'; ctx.beginPath(); ctx.arc(-10, 0, 8, -Math.PI / 2, Math.PI / 2, true); ctx.fill();
    ctx.restore();
  }
  function gauge(G, lv) {
    const s = lk.s, failR = lv.fail * D, v = clamp(s.d / failR, -1.15, 1.15), A = (u) => -Math.PI / 2 + u * (Math.PI / 2) * 0.92;
    ctx.fillStyle = 'rgba(7,14,28,.82)'; ctx.beginPath(); ctx.roundRect(G.x - G.r - 14, G.y - G.r - 16, (G.r + 14) * 2, G.r + 44, 14); ctx.fill();
    const band = (u0, u1, col, w = 12) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(G.x, G.y, G.r - 6, A(u0), A(u1)); ctx.stroke(); };
    const g = M.GREEN / lv.fail;
    band(-1, 1, '#ffb347'); band(-g, g, '#5be28a');
    if (lv.link) band(-lv.link / lv.fail, lv.link / lv.fail, 'rgba(148,223,225,.9)', 4);
    band(-1.08, -1, '#ff6b5a'); band(1, 1.08, '#ff6b5a');
    const a = A(v), col = Math.abs(s.d) / D <= M.GREEN ? '#7dffb0' : Math.abs(s.d) / D <= lv.fail ? '#ffc34d' : '#ff6b5a';
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(G.x, G.y); ctx.lineTo(G.x + Math.cos(a) * (G.r - 2), G.y + Math.sin(a) * (G.r - 2)); ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(G.x, G.y, 5, 0, TAU); ctx.fill();
    const fs = mode === 'wide' ? 12 : 10.5;
    label(T('🐢 太慢', '🐢 Slow'), G.x - G.r + 8, G.y + 14, { size: fs, color: '#ffd9a8' });
    label(T('太快 🌀', 'Fast 🌀'), G.x + G.r - 8, G.y + 14, { size: fs, color: '#ffd9a8' });
    label(T('臉有沒有朝著地球？', 'Face toward Earth?'), G.x, G.y - G.r - 4, { size: fs, color: '#d9f6f7' });
  }
  function drawLock() {
    space();
    const G = geo(), lv = lvNow(), s = lk.s, [ex, ey] = G.E, A = orbitA(lv);
    // 軌道
    ctx.save(); ctx.setLineDash([3, 7]); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let k = 0; k <= 120; k++) { const [px, py] = lockPos((k / 120) * TAU, lv); ctx.lineTo(px, py); } ctx.stroke(); ctx.restore();
    if (lv.ecc) {
      // 靠近地球、跑得快的那一段畫成橘色
      ctx.strokeStyle = hints[lk.lv] ? 'rgba(255,150,60,.85)' : 'rgba(255,150,60,.35)'; ctx.lineWidth = hints[lk.lv] ? 5 : 3; ctx.lineCap = 'round'; ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const [px, py] = lockPos(Math.PI + ((k / 40) - 0.5) * 1.6, lv); ctx.lineTo(px, py); } ctx.stroke();
      const [px, py] = lockPos(Math.PI, lv), [qx, qy] = lockPos(0, lv);
      const [cx, cy] = lockPos(lk.stage === 'win' ? 0 : s.e, lv), far = (x, y) => Math.hypot(cx - x, cy - y) > 70;
      if (far(px - 34, py - 34)) label(T('近：跑得快', 'Near: fast'), px - 34, py - 34, { size: mode === 'wide' ? 12.5 : 10.5, color: '#ffc58a' });
      if (far(qx + 6, qy + 46)) label(T('遠：跑得慢', 'Far: slow'), qx + 6, qy + 46, { size: mode === 'wide' ? 12.5 : 10.5, color: '#cfe3f1' });
    }
    // 走過的路：金色
    if (lk.stage !== 'ready') {
      const done = Math.min(s.e, TAU), lap = Math.floor(s.e / TAU - 1e-9);
      ctx.strokeStyle = lk.stage === 'fail' ? 'rgba(255,107,90,.8)' : '#ffd75a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
      const end = lap >= 1 ? s.e - TAU : done;
      for (let k = 0; k <= 60; k++) { const [px, py] = lockPos((end * k) / 60, lv); ctx.lineTo(px, py); } ctx.stroke();
    }
    const e = lk.stage === 'win' ? 0 : s.e, [mx, my, r] = lockPos(e, lv);
    const face = Math.PI - (lk.stage === 'win' ? 0 : s.spin), toE = Math.atan2(ey - my, ex - mx), d = lk.stage === 'win' ? 0 : s.d;
    const z = M.zone(d, lv), col = z === 'face' ? '#7dffb0' : z === 'edge' ? '#ffb347' : '#ff6b5a';
    sightLine(G.E, mx, my);
    earth(ex, ey, G.ER);
    kid(G.E, G.ER, Math.atan2(my - ey, mx - ex), lk.stage === 'fail' ? '😱' : lk.stage === 'win' ? '🥳' : '🧒');
    // 嫦娥四號：著陸器在背面，鵲橋在月亮後面
    if (lv.link) {
      const out = Math.atan2(my - ey, mx - ex), qd = r + (mode === 'wide' ? 50 : 44), off = 26 + 6 * Math.sin(time * 1.4);
      const qx = ex + Math.cos(out) * qd - Math.sin(out) * off, qy = ey + Math.sin(out) * qd + Math.cos(out) * off;
      const lx = mx + Math.cos(face + Math.PI) * (G.MR + 2), ly = my + Math.sin(face + Math.PI) * (G.MR + 2);
      const on = lk.stage === 'run' ? M.linked(s, lv) : lk.stage === 'win';
      ctx.save(); ctx.setLineDash([5, 6]); ctx.lineDashOffset = reduce ? 0 : -time * 40; ctx.lineWidth = 2;
      ctx.strokeStyle = on ? 'rgba(125,255,176,.9)' : 'rgba(255,107,90,.55)'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(qx, qy); ctx.stroke();
      ctx.strokeStyle = on ? 'rgba(148,223,225,.7)' : 'rgba(148,223,225,.25)'; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.restore();
      queqiao(qx, qy, out);
      label(T('鵲橋', 'Queqiao'), qx + Math.cos(out) * 26 - Math.sin(out) * 14, qy + Math.sin(out) * 26 + Math.cos(out) * 14, { size: mode === 'wide' ? 12 : 10.5, color: '#ffe9a8' });
      if (!on && lk.stage === 'run') label('✕', (lx + qx) / 2, (ly + qy) / 2, { size: 16, color: '#ff8a7a' });
    }
    // 該朝的方向（失敗過一次就出現）
    if ((hints[lk.lv] || lk.demo) && lk.stage === 'run') {
      ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(255,150,60,.95)'; ctx.lineWidth = 3;
      const bx = mx + Math.cos(toE) * (G.MR + 26), by = my + Math.sin(toE) * (G.MR + 26);
      ctx.beginPath(); ctx.moveTo(mx + Math.cos(toE) * (G.MR + 4), my + Math.sin(toE) * (G.MR + 4)); ctx.lineTo(bx, by); ctx.stroke(); ctx.restore();
    }
    // 月亮（從上面看）和臉朝的方向
    if (holding() && lk.stage === 'run' && !lk.demo) { ctx.strokeStyle = `rgba(255,215,90,${0.5 + 0.3 * Math.sin(time * 12)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, G.MR + 9, 0, TAU); ctx.stroke(); }
    ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#7fe0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, G.MR + 5, toE - Math.PI / 2, toE + Math.PI / 2); ctx.stroke(); ctx.restore();
    moonTop(mx, my, G.MR, face);
    if (lv.link) { const lx = mx + Math.cos(face + Math.PI) * G.MR, ly = my + Math.sin(face + Math.PI) * G.MR; ctx.fillStyle = '#ffd75a'; ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const ax = mx + Math.cos(face) * (G.MR + 4), ay = my + Math.sin(face) * (G.MR + 4), bx = mx + Math.cos(face) * (G.MR + 20), by = my + Math.sin(face) * (G.MR + 20);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.save(); ctx.translate(bx, by); ctx.rotate(face); ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -6); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill(); ctx.restore();
    drawParts();
    // 望遠鏡：整個照亮，看臉朝哪裡
    const I = G.IN;
    scope(I, () => {
      moonDisc(ctx, I.x, I.y + I.r * 0.02, I.r * 0.62, d, null);
      if (lk.stage === 'fail' && lk.result !== 'signal') { ctx.fillStyle = `rgba(255,70,60,${0.18 + 0.1 * Math.sin(time * 8)})`; ctx.fillRect(I.x - I.r, I.y - I.r, 2 * I.r, 2 * I.r); }
    }, T('🔭 地球上看到', '🔭 Seen from Earth'));
    const vt = lk.stage === 'fail' && lk.result !== 'signal' ? T('😱 背面！', '😱 Far side!') : z === 'face' ? T('😊 正面', '😊 Front face') : T('⚠️ 臉快不見了', '⚠️ Face slipping away');
    label(vt, I.x, narrow && mode === 'tall' ? (sy(I.y + I.r + 13) + 16 - cam.oy) / cam.s : I.y + I.r + (mode === 'wide' ? 15 : 31), { size: mode === 'wide' ? 16 : 13, color: lk.stage === 'fail' ? '#ff8a7a' : col });
    gauge(G.G, lv);
    // 上方：關卡、進度
    const v = G.view, fs = mode === 'wide' ? 15 : 12.5, topY = narrow && mode === 'tall' ? (13 - cam.oy) / cam.s : v.y0 + (mode === 'wide' ? 20 : 18);
    const lt = LEVEL_TEXT[lv.id];
    label(`${lt.ico} ${T(`第 ${lk.lv + 1} 關：`, `Level ${lk.lv + 1}: `)}${L(lt.name)}`, ex + 10, topY, { size: fs });
    const pct = Math.round(M.progress(s, lv) * 100);
    let sub = T(`🛰️ 繞地球 ${pct}%`, `🛰️ Orbit ${pct}%`);
    if (lv.laps > 1) sub += T(`・第 ${Math.min(lv.laps, Math.floor(s.m / TAU) + 1)}/${lv.laps} 圈`, ` · lap ${Math.min(lv.laps, Math.floor(s.m / TAU) + 1)}/${lv.laps}`);
    if (lv.link) sub += `・📷 ${M.photos(s)}/${lv.need}`;
    label(sub, ex + 10, narrow && mode === 'tall' ? (29 - cam.oy) / cam.s : topY + (mode === 'wide' ? 22 : 19), { size: mode === 'wide' ? 13 : 11.5, color: '#ffe9a8' }); // 很窄：兩行之間至少隔 16 點
    if (lk.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 出發」', 'Press “▶ Go”'), ex, ey + G.ER + 26, { size: mode === 'wide' ? 17 : 14, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (lk.stage === 'run' && !lk.demo && s.held === 0 && s.t > 0.6 && !hints[lk.lv]) hand(mx + 26, my + 6);
  }

  // ---------- 玩法二：月相天文台 ----------
  const order = () => ob.queue[0] || null;
  function moveMoon(e) {
    const before = ob.e; ob.e = M.norm(e); ob.lastMove = time; ob.touched = true;
    const step = 15 * D; if (Math.floor(before / step) !== Math.floor(ob.e / step)) tone('sine', 640 + 260 * M.litFraction(ob.e), 500, 0.05, 0.035);
  }
  function guess(deg) {
    if (guessed || ob.anim || ob.wrong.includes(deg)) return;
    ac(); pop(520, 0.1);
    ob.anim = { from: ob.e, to: deg * D, t: 0, deg };
    renderPanel();
  }
  function settleGuess(deg) {
    if (M.guessRight(deg)) {
      guessed = true; save('kidsci-moonface-guess', true); ob.note = 'right'; ob.noteT = 8; ob.stage = 'ready';
      ding(); floatText(T('答對了！🌕', 'Correct! 🌕'), geo().E[0], geo().E[1] - geo().R * 0.5);
    } else {
      ob.wrong.push(deg); ob.note = `wrong:${deg}`; ob.noteT = 99;
      tone('sine', 330, 200, 0.35, 0.14); if (!reduce) shake = 0.15;
    }
    renderPanel();
  }
  function startShift() {
    if (!guessed || ob.stage === 'run') return;
    ac(); Object.assign(ob, { stage: 'run', queue: M.shuffleOrders(), n: 0, lives: M.LIVES, done: [], missed: {}, note: '', noteT: 0, endT: 0, fresh: null, beep: 0 });
    newOrder(); tone('sine', 300, 620, 0.4, 0.12); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function newOrder() { ob.total = ob.left = M.orderSec(ob.n); ob.beep = 3; ob.lastMove = time; }
  function deliver() {
    const id = order(); ob.queue.shift(); ob.done.push(id); ob.n++;
    if (!album.includes(id)) { album.push(id); save('kidsci-moonface-album', album); ob.fresh = id; } else ob.fresh = null;
    ob.note = `got:${id}`; ob.noteT = 3; ob.flash = 1; delete ob.missed[id];
    shutter(); setTimeout(() => pop(1320, 0.08), 90);
    const G = geo(), [dx, dy] = M.moonPos(ob.e, G.R); sparks(G.E[0] + dx, G.E[1] + dy, '255,215,90', 20);
    floatText(`📸 ${L(PH[id].name)}`, G.E[0], G.E[1] - G.R * 0.5);
    if (!ob.queue.length) endShift(true); else { newOrder(); renderPanel(); }
  }
  function missOrder() {
    const id = order(); ob.queue.push(ob.queue.shift()); ob.lives--; ob.n++; ob.missed[id] = true;
    ob.note = `miss:${id}`; ob.noteT = 4; boing(); if (!reduce) shake = 0.25;
    floatText(T('⏰ 來不及了！', '⏰ Too late!'), geo().E[0], geo().E[1] - geo().R * 0.5);
    if (ob.lives <= 0) endShift(false); else { newOrder(); renderPanel(); }
  }
  function endShift(win) {
    ob.stage = win ? 'win' : 'fail'; ob.endT = 0;
    if (win) {
      const st = M.shiftStars(ob.lives); if (st > shiftBest) { shiftBest = st; save('kidsci-moonface-shift', shiftBest); }
      ding(); setTimeout(ding, 260); boom(0.25); confetti(geo().E[0], geo().E[1] - 40);
    } else tone('sawtooth', 300, 90, 0.7, 0.12);
    renderPanel();
  }
  function nudge(dir) { if (!guessed || ob.anim) return; ac(); moveMoon(ob.e + dir * 15 * D); }
  function stepPhase(dt) {
    stepParts(dt);
    ob.noteT = Math.max(0, ob.noteT - dt); ob.flash = Math.max(0, ob.flash - dt * 2.5);
    if (ob.anim) {
      const a = ob.anim; a.t += dt / (reduce ? 0.25 : 1.1);
      const k = Math.min(1, a.t), ease = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      ob.e = M.norm(a.from + M.wrap(a.to - a.from) * ease);
      if (k >= 1) { ob.anim = null; ob.e = M.norm(a.to); settleGuess(a.deg); }
    } else if (ob.stage === 'run') {
      const p = M.phaseAt(ob.e);
      if (p && p.id === order() && time - ob.lastMove > M.STILL_SEC) deliver();
      else {
        ob.left -= dt;
        if (ob.left <= ob.beep && ob.beep > 0) { tone('square', 880, 860, 0.06, 0.05); ob.beep--; }
        if (ob.left <= 0) missOrder();
      }
    } else if (ob.stage === 'win' || ob.stage === 'fail') ob.endT += dt;
    updatePhase();
  }
  function drawPhase() {
    space();
    const G = geo(), [ex, ey] = G.E, [dx, dy] = M.moonPos(ob.e, G.R), mx = ex + dx, my = ey + dy;
    orbitRing(G.E, G.R);
    // 收進相簿的月相，貼在軌道內側（從地球看的樣子）
    for (const p of M.PHASES) {
      if (!album.includes(p.id)) continue;
      const [qx, qy] = M.moonPos(p.deg * D, G.R - (mode === 'wide' ? 46 : 42)), rr = mode === 'wide' ? 11 : 10;
      ctx.fillStyle = 'rgba(244,194,111,.25)'; ctx.beginPath(); ctx.arc(ex + qx, ey + qy, rr + 3, 0, TAU); ctx.fill();
      moonDisc(ctx, ex + qx, ey + qy, rr, 0, p.deg * D);
    }
    // 漏掉過的訂單：橘色圈圈告訴你位置在哪裡
    const want = ob.stage === 'run' ? order() : null;
    if (want && ob.missed[want]) {
      const [tx, ty] = M.moonPos(M.phase(want).deg * D, G.R);
      ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = `rgba(255,150,60,${0.6 + 0.4 * Math.sin(time * 6)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex + tx, ey + ty, G.MR + 10, 0, TAU); ctx.stroke(); ctx.restore();
      label(T('這裡！', 'Here!'), ex + tx, ey + ty - G.MR - 20, { size: 13, color: '#ffc58a' });
    }
    sightLine(G.E, mx, my);
    earth(ex, ey, mode === 'wide' ? 32 : 28);
    kid(G.E, mode === 'wide' ? 32 : 28, Math.atan2(dy, dx), ob.stage === 'win' ? '🥳' : ob.stage === 'fail' ? '😢' : '🧒');
    // 地球看得到的那一半：藍色虛線
    const toE = Math.atan2(-dy, -dx);
    ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#7fe0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, G.MR + 6, toE - Math.PI / 2, toE + Math.PI / 2); ctx.stroke(); ctx.restore();
    moonTop(mx, my, G.MR, toE);
    if (drag && tab === 'phase') { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, my, G.MR + 12 + Math.sin(time * 8) * 2, 0, TAU); ctx.stroke(); }
    drawParts();
    // 望遠鏡
    const I = G.IN, p = M.nearest(ob.e), exact = M.phaseAt(ob.e);
    scope(I, () => {
      moonDisc(ctx, I.x, I.y + I.r * 0.02, I.r * 0.62, 0, ob.e);
      if (ob.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${ob.flash * 0.8})`; ctx.fillRect(I.x - I.r, I.y - I.r, 2 * I.r, 2 * I.r); }
    }, T('🔭 從地球看到的月亮', '🔭 Seen from Earth'));
    const below = mode === 'wide' ? 16 : 31;
    const good = exact && exact.id === want;
    label(exact ? L(PH[exact.id].name) + (good ? ' ✓' : '') : T(`快到${PH[p.id].name[0]}了`, `Nearly ${PH[p.id].name[1].toLowerCase()}`), I.x, I.y + I.r + below, { size: mode === 'wide' ? 17 : 14, color: good ? '#7dffb0' : exact ? '#ffe9a8' : '#ffffff' });
    if (good) label(T('停住，拍照！', 'Hold still: snap!'), I.x, I.y + I.r + below + (mode === 'wide' ? 20 : 16), { size: mode === 'wide' ? 12 : 11, color: '#7dffb0' });
    // 訂單和倒數
    if (ob.stage === 'run' && want) {
      const v = G.view, fs = mode === 'wide' ? 16 : 13, topY = v.y0 + (mode === 'wide' ? 22 : 20), k = clamp(ob.left / ob.total, 0, 1);
      label(T(`📋 訂單：${PH[want].name[0]}`, `📋 Order: ${PH[want].name[1]}`), ex + 20, topY, { size: fs, color: '#fff3d6' });
      screen();
      const w = Math.min(220, cw * 0.4), bx = clamp(sx(ex + 20) - w / 2, 8, cw - w - 8), by = sy(topY) + 14;
      ctx.fillStyle = 'rgba(7,14,28,.8)'; ctx.beginPath(); ctx.roundRect(bx, by, w, 10, 5); ctx.fill();
      ctx.fillStyle = k > 0.5 ? '#5be28a' : k > 0.25 ? '#ffc34d' : '#ff6b5a'; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(4, w * k), 10, 5); ctx.fill();
      world();
    }
    label(T('☀️ 亮的一半永遠朝著太陽　┅ 藍線：地球看得到的一半', '☀️ Lit half always faces the Sun  ┅ Blue: the half Earth can see'), G.E[0] + (mode === 'wide' ? 140 : 30), G.view.y1 - (mode === 'wide' ? 14 : 44), { size: mode === 'wide' ? 12.5 : 10.5, color: '#d9e6f2', weight: 600 });
    if (guessed && !ob.touched && ob.stage === 'run') hand(mx + 24, my + 4);
  }

  // ---------- 版面 ----------
  function lockTalk() {
    const lv = lvNow(), s = lk.s;
    if (lk.stage === 'ready') return L(READY[lv.id]) + (hints[lk.lv] ? T(' 橘色的<b>箭頭</b>會告訴你臉該朝哪裡。', ' The orange <b>arrow</b> shows where the face should point.') : '');
    if (lk.stage === 'win') return lk.demo ? T('看到了嗎？<b>指針往左就按住、往右就放開</b>，讓月亮轉得跟它繞得一樣快。<b>換你試試看！</b>', 'See? <b>Needle left, hold; needle right, let go</b>, so the Moon spins as fast as it travels. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (lk.stage === 'fail') {
      const fix = lv.ecc && lk.result !== 'signal' && lk.result !== 'still' ? FIX_OVAL : FIX[lk.result];
      return `${L(FAIL[lk.result])} ${L(fix)}${lk.fresh === 'luna3' ? T(' 真的背面要到 1959 年才第一次被太空船拍到，你拿到一張<b>紀錄卡</b>！', ' The real far side was first photographed by a spacecraft in 1959. You got a <b>record card</b>!') : ''}`;
    }
    if (lk.demo) return T('看隊長示範：<b>指針往左就按住、往右就放開</b>，讓臉一直對著地球。', 'Watch the Captain: <b>needle left, hold; needle right, let go</b>, so the face keeps looking at Earth.');
    const z = M.zone(s.d, lv);
    if (s.held === 0 && s.t < 4) return T('月亮出發了！臉開始被甩到後面……<b>按住 🔄</b>，讓它轉起來！', 'Off it goes! The face is getting left behind… <b>Hold 🔄</b> to make it spin!');
    if (z === 'edge') return s.d < 0 ? T('<b>臉被甩在後面了！按住 🔄！</b>', '<b>The face is falling behind! Hold 🔄!</b>') : T('<b>轉過頭了！放開</b>，等月亮跟上。', '<b>Too far! Let go</b> and let the Moon catch up.');
    if (lv.link && !M.linked(s, lv)) return T('著陸器<b>對不到鵲橋</b>了！讓指針回到正中間。', 'The lander <b>cannot reach Queqiao</b>! Bring the needle back to the middle.');
    if (lv.ecc) { const f = M.speedFactor(s.e, lv.ecc); if (f > 1.5) return T('靠近地球，月亮<b>跑得好快</b>！要<b>按久一點</b>。', 'Close to Earth the Moon is <b>racing</b>! <b>Hold longer</b>.'); if (f < 0.7) return T('離地球遠，月亮<b>慢吞吞</b>，要<b>多放開</b>。', 'Far from Earth the Moon is <b>slow</b>, so <b>let go more</b>.'); }
    if (lv.id === 'fast' && M.progress(s, lv) > 0.45) return T('<b>越來越快了！</b>按和放開也要越來越快。', '<b>Faster and faster!</b> Hold and let go faster too.');
    return T('很好，臉一直朝著地球！指針保持在<b>綠色</b>。', 'Good, the face keeps looking at Earth! Keep the needle in the <b>green</b>.');
  }
  function phaseTalk() {
    if (!guessed) {
      if (ob.anim) return T('月亮出發囉……看看望遠鏡裡會變成什麼樣子！', 'Off goes the Moon… watch what happens in the telescope!');
      if (ob.note.startsWith('wrong:')) {
        const deg = +ob.note.slice(6), id = M.nearest(deg * D).id;
        const why = id === 'new' ? T('月亮跑到太陽和地球<b>中間</b>，亮的那一半背對著我們，<b>幾乎看不到</b>！', 'The Moon is <b>between</b> the Sun and Earth, so its lit half faces away and we <b>can hardly see it</b>!')
          : T('從地球只看得到亮的那一半的<b>一半</b>，像切開的月餅。', 'From Earth we see only <b>half</b> of the lit half, like a mooncake cut in two.');
        return T(`這裡看到的是<b>${PH[id].name[0]}</b>。${why}再猜一次：哪裡才是滿月？`, `From here it is a <b>${PH[id].name[1].toLowerCase()}</b>. ${why} Guess again: where is the full Moon?`);
      }
      return T('歡迎來到<b>月相天文台</b>！從太空往下看：<b>太陽在左邊</b>。先考考你：月亮走到哪一個 <b>❓</b>，地球上的小朋友會看到<b>圓圓的滿月</b>？', 'Welcome to the <b>Moon-phase observatory</b>! Looking down from space, <b>the Sun is on the left</b>. Quick test: at which <b>❓</b> will the child on Earth see a <b>round full Moon</b>?');
    }
    if (ob.stage === 'ready') {
      if (ob.noteT > 0 && ob.note === 'right') return T('答對了！月亮在地球的另一邊，<b>亮的那一半整個朝著地球</b>，就是滿月。天文台開門囉：訂單一張張來，<b>在時間內把月亮拖到對的位置、停住拍照</b>！', 'Correct! On the far side of Earth, <b>the whole lit half faces us</b>: full Moon. The observatory is open! Orders arrive one by one: <b>drag the Moon to the right spot in time and hold still</b> to snap it!');
      return T(`天文台要 <b>8 種月相</b>的照片，每張訂單都有<b>時間限制</b>，而且越來越趕！漏掉 ${M.LIVES} 張就關門。記得：<b>亮的一半永遠朝著太陽</b>。`, `The observatory needs photos of all <b>8 phases</b>. Every order has a <b>time limit</b>, and they get faster! Miss ${M.LIVES} and it closes. Remember: <b>the lit half always faces the Sun</b>.`);
    }
    if (ob.stage === 'win') return T(`<b>八張訂單都交貨了！</b>月亮自己不會發光，<b>永遠是朝著太陽的那一半亮</b>；我們看到的形狀，是那一半有多少朝著地球。新月到下一次新月大約 <b>${M.SYNODIC_DAYS} 天</b>。`, `<b>All eight orders delivered!</b> The Moon makes no light: <b>the half facing the Sun is always lit</b>, and the shape we see is how much of that half faces Earth. New Moon to new Moon takes about <b>${M.SYNODIC_DAYS} days</b>.`);
    if (ob.stage === 'fail') return T('<b>天文台關門了……</b>漏掉太多張了。小祕訣：<b>新月在太陽那一邊、滿月在對面</b>；右邊亮的（上弦）在下面，左邊亮的（下弦）在上面。', '<b>The observatory has closed…</b> Too many orders missed. Tip: <b>new Moon is on the Sun’s side, full Moon opposite</b>; lit on the right (first quarter) is below, lit on the left (last quarter) is above.');
    if (ob.noteT > 0 && ob.note.startsWith('got:')) { const id = ob.note.slice(4); return T(`📸 <b>${PH[id].name[0]}</b>交貨！`, `📸 <b>${PH[id].name[1]}</b> delivered!`) + ' ' + L(PH[id].fact); }
    if (ob.noteT > 0 && ob.note.startsWith('miss:')) { const id = ob.note.slice(5); return T(`<b>來不及了！</b>${PH[id].name[0]}的訂單排到後面，等一下會再來，橘色圈圈告訴你在哪裡。`, `<b>Too late!</b> The ${PH[id].name[1].toLowerCase()} order goes to the back of the line; next time an orange ring shows where it is.`); }
    const id = order(), p = M.phaseAt(ob.e);
    if (p && p.id === id) return T('<b>就是這裡！停住別動</b>，拍照！', '<b>Right there! Hold still</b> and snap!');
    return T(`把月亮拖到會看到<b>${PH[id].name[0]}</b>的地方，停住拍照！`, `Drag the Moon to where Earth sees a <b>${PH[id].name[1].toLowerCase()}</b>, then hold still!`);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('月球背面紀錄卡', 'Far-side record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id), d = r.date.split('-'); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${lk.fresh === r.id ? ' fresh' : ''}${lk.showRec === r.id ? ' on' : ''}" aria-pressed="${lk.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${d[0]}/${+d[1]}/${+d[2]}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${lk.showRec ? `<p class="fact">${REC[lk.showRec].ico} ${records.includes(lk.showRec) ? L(REC[lk.showRec].text) : T(`還沒拿到。${L(REC[lk.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[lk.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'lock') {
      const lv = lvNow(), top = unlockedLevel(), st = lk.stage, last = lk.lv === M.LEVELS.length - 1;
      panel.innerHTML = `${talk}
        ${st === 'ready' ? `<button class="cta" id="go" type="button">▶ ${T('出發！', 'Go!')}</button>` : ''}
        ${st === 'run' ? `<button class="cta hold spinbtn" id="spinbtn" type="button" ${lk.demo ? 'disabled' : ''}>🔄 ${T('按住讓月亮轉', 'Hold to spin the Moon')}</button>
          <p class="keys">${T('也可以按住畫面，或按住空白鍵。', 'You can also hold the picture, or hold the Space bar.')}</p>` : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big">🌕</span><h3>${lk.demo ? T('隊長示範完成', 'Captain’s demo done') : T('守住了！只露出正面', 'Held! Face only')}<small class="stars" aria-label="${T(`${lk.stars} 顆星`, `${lk.stars} stars`)}">${starStr(lk.stars)}</small></h3></div>
          <p>${T(`臉在綠色裡的時間：<b class="tall">${Math.round((lk.s.green / Math.max(0.01, lk.s.t)) * 100)}%</b>（85% 以上三顆星）`, `Time with the face in the green: <b class="tall">${Math.round((lk.s.green / Math.max(0.01, lk.s.t)) * 100)}%</b> (85%+ for three stars)`)}${lv.link ? T(`・傳回 <b class="tall">${M.photos(lk.s)}</b> 張照片`, ` · <b class="tall">${M.photos(lk.s)}</b> photos sent`) : ''}</p></div>
          ${lk.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : !last ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[lk.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[lk.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：月相天文台 →', 'Next: the Moon-phase observatory →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<div class="result bad"><div class="head"><span class="big">${lk.result === 'signal' ? '📡' : lk.result === 'fast' ? '🌀' : '🐢'}</span><h3>${lk.result === 'signal' ? T('訊號斷太久了！', 'Signal lost too long!') : T('被看到背面了！', 'The far side showed!')}${lk.fresh ? `<span class="new">${T('新紀錄卡', 'New card')}</span>` : ''}<small>${T(`第 ${lk.tries} 次嘗試`, `Attempt ${lk.tries}`)}</small></h3></div></div>
          <button class="cta" id="retry" type="button">🔧 ${T('再試一次', 'Try again')}</button>${lk.fails >= 2 && !lk.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${lk.lv === i}" ${i > top || st === 'run' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].name)}</span><i class="st">${best[i] ? starStr(best[i]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRun());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(lk.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('phase'));
      bindHold($('#spinbtn'), (on) => { lk.held.btn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { lk.showRec = lk.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
      lockKey = ''; updateLock();
    } else {
      const st = ob.stage, want = order();
      panel.innerHTML = `${talk}
        ${!guessed ? `<div class="quiz" role="group" aria-label="${T('滿月在哪裡？', 'Where is the full Moon?')}">${QUIZ.map((deg, i) => `<button type="button" id="q-${deg}" data-q="${deg}" ${ob.wrong.includes(deg) || ob.anim ? 'disabled' : ''} class="${ob.wrong.includes(deg) ? 'no' : ''}">${ob.wrong.includes(deg) ? '✗' : '❓'} ${T(`位置 ${i + 1}`, `Spot ${i + 1}`)}</button>`).join('')}</div>` : ''}
        ${guessed && st === 'ready' ? `<button class="cta" id="shift" type="button">📋 ${T('開始接訂單！', 'Take orders!')}</button>` : ''}
        ${st === 'run' && want ? `<div class="order"><canvas width="96" height="96" id="ordcv" aria-hidden="true"></canvas><div class="o-body"><b>${T(`訂單 ${ob.done.length + 1} / 8：${PH[want].name[0]}`, `Order ${ob.done.length + 1} / 8: ${PH[want].name[1]}`)}</b><span class="bar"><i id="ordbar"></i></span><span class="lives" aria-label="${T(`還可以漏掉 ${ob.lives} 張`, `${ob.lives} misses left`)}">${'❤️'.repeat(ob.lives)}${'🤍'.repeat(M.LIVES - ob.lives)}</span></div></div>
          <div class="pair"><button class="ghost big" id="back" type="button">◀ ${T('往回走', 'Back')}</button><button class="ghost big" id="fwd" type="button">${T('往前走', 'Forward')} ▶</button></div>` : ''}
        ${st === 'win' ? `<div class="badge"><span class="big">🔭</span><b>${T('月相天文台台長', 'Observatory director')}</b><span class="stars">${starStr(M.shiftStars(ob.lives))}</span></div><button class="ghost" id="shift" type="button">⟲ ${T('再開一晚', 'Open another night')}</button>` : ''}
        ${st === 'fail' ? `<div class="result bad"><div class="head"><span class="big">🌧️</span><h3>${T('天文台關門了', 'The observatory closed')}<small>${T(`交了 ${ob.done.length} / 8 張`, `${ob.done.length} / 8 delivered`)}</small></h3></div></div><button class="cta" id="shift" type="button">🔧 ${T('再開一晚', 'Try another night')}</button>` : ''}
        <div class="meter"><span>${T('從地球看到亮的部分', 'Lit part seen from Earth')}</span><b id="m-lit"></b><span class="bar"><i id="m-litbar"></i></span></div>
        <div class="dex"><h3>${T('月相相簿', 'Moon phase album')}<span>${album.length} / ${M.PHASES.length}</span></h3>
          <div class="row album">${M.PHASES.map((p) => `<div class="${album.includes(p.id) ? 'got' : 'locked'}${ob.fresh === p.id ? ' fresh' : ''}"><canvas width="96" height="96" data-ph="${p.id}" aria-hidden="true"></canvas><b>${album.includes(p.id) ? L(PH[p.id].name) : '？'}</b><small>${T(`約第 ${Math.round((p.deg / 360) * M.SYNODIC_DAYS)} 天`, `≈ day ${Math.round((p.deg / 360) * M.SYNODIC_DAYS)}`)}</small></div>`).join('')}</div></div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${guessed ? 'done' : ''}">${T('猜對：滿月時月亮在哪裡', 'Guess where the Moon is at full Moon')}</li>
          <li class="${album.length >= M.PHASES.length ? 'done' : ''}">${T('8 種月相都交過貨', 'Deliver all 8 phases')}<em>${album.length} / 8</em></li>
          <li class="${shiftBest >= 1 ? 'done' : ''}">${T('一個晚上交完 8 張訂單', 'Finish all 8 orders in one night')}<em>${shiftBest ? starStr(shiftBest) : ''}</em></li>
        </ul>`;
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => guess(+b.dataset.q); });
      panel.querySelectorAll('[data-ph]').forEach((cv) => { const g = cv.getContext('2d'); g.clearRect(0, 0, 96, 96); moonDisc(g, 48, 48, 42, 0, M.phase(cv.dataset.ph).deg * D); });
      const oc = $('#ordcv'); if (oc && want) { const g = oc.getContext('2d'); g.clearRect(0, 0, 96, 96); moonDisc(g, 48, 48, 42, 0, M.phase(want).deg * D); }
      $('#shift')?.addEventListener('click', startShift);
      for (const [id, dir] of [['back', -1], ['fwd', 1]]) $(`#${id}`)?.addEventListener('click', () => nudge(dir));
      phaseKey = ''; updatePhase();
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    placeSpots(true);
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
  let phaseKey = '', lockKey = '';
  function updateLock() {
    if (tab !== 'lock' || !$('#talk')) return;
    const talk = lockTalk(), h = holding() && lk.stage === 'run';
    const key = `${talk}|${h}`;
    if (key === lockKey) return; lockKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#spinbtn')?.classList.toggle('on', h);
    const lv = lvNow();
    canvas?.setAttribute('aria-label', T(`從太空往下看：月亮繞著地球走，箭頭是月亮的臉朝的方向。第 ${lk.lv + 1} 關${L(LEVEL_TEXT[lv.id].name)}，繞了 ${Math.round(M.progress(lk.s, lv) * 100)}%，臉偏了 ${Math.round(Math.abs(lk.s.d) / D)} 度。`, `Seen from space: the Moon goes round the Earth and the arrow shows where its face points. Level ${lk.lv + 1}, ${L(LEVEL_TEXT[lv.id].name)}: ${Math.round(M.progress(lk.s, lv) * 100)}% of the way, face off by ${Math.round(Math.abs(lk.s.d) / D)} degrees.`));
  }
  function updatePhase() {
    if (tab !== 'phase' || !$('#m-lit')) return;
    const bar = $('#ordbar'); if (bar && ob.stage === 'run') { const k = clamp(ob.left / ob.total, 0, 1); bar.style.width = `${k * 100}%`; bar.className = k > 0.5 ? '' : k > 0.25 ? 'mid' : 'low'; }
    const talk = phaseTalk(), pct = Math.round(M.litFraction(ob.e) * 100), key = `${talk}|${pct}`;
    if (key === phaseKey) return; phaseKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-lit').innerHTML = `${pct}<small>%</small>`;
    $('#m-litbar').style.width = `${pct}%`;
    const p = M.nearest(ob.e);
    canvas?.setAttribute('aria-label', T(`從太空往下看：太陽在左邊，月亮在地球的${['左邊（太陽那邊）', '下面', '右邊（背對太陽）', '上面'][Math.round(ob.e / (Math.PI / 2)) % 4]}。從地球看是${PH[p.id].name[0]}，亮的部分 ${pct}%。`, `Seen from space: the Sun is on the left and the Moon is ${['left of Earth, toward the Sun', 'below Earth', 'right of Earth, away from the Sun', 'above Earth'][Math.round(ob.e / (Math.PI / 2)) % 4]}. From Earth it is a ${PH[p.id].name[1].toLowerCase()}, ${pct}% lit.`));
  }
  function placeSpots(force) {
    QUIZ.forEach((deg) => {
      const el = $(`#s-${deg}`); if (!el) return;
      el.hidden = tab !== 'phase' || guessed || ob.wrong.includes(deg) || !!ob.anim;
      if (el.hidden && !force) return;
      const G = GEO.phase[mode], [dx, dy] = M.moonPos(deg * D, G.R);
      el.style.left = `${sx(G.E[0] + dx)}px`; el.style.top = `${sy(G.E[1] + dy)}px`;
    });
  }
  function setTab(next) {
    if (tab === next) return;
    if (lk.stage === 'run') resetRun();
    if (ob.stage === 'run') ob.stage = 'ready';
    tab = next; stopRoar(); drag = null; parts.length = 0; $('#float').replaceChildren();
    lk.held = { btn: false, cv: false, key: false };
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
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
          <p class="eyebrow">🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 2')} · ${T('好奇號登月', 'The Curiosity lands on the Moon')}</p>
          <h1>${T('月亮的<em>變臉秀</em>和<em>看不到的背面</em>', "The Moon's <em>changing face</em> and its <em>hidden side</em>")}</h1>
          <p class="sub">${T('按住按鈕讓月亮自轉，繞地球一整圈都不能讓地球看到背面；再到天文台接訂單，在時間內把月亮拖到對的月相。', 'Hold the button to spin the Moon and never let Earth see its far side; then take orders at the observatory and drag the Moon to the right phase in time.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="lock" aria-selected="${tab === 'lock'}"><span class="n">1</span><span class="t">🙈 ${T('守住背面', 'Hide the far side')}<small>${T('月亮繞、你來轉', 'It orbits, you spin it')}</small></span></button>
          <button type="button" role="tab" data-tab="phase" aria-selected="${tab === 'phase'}"><span class="n">2</span><span class="t">🔭 ${T('月相天文台', 'Moon-phase observatory')}<small>${T('限時接訂單', 'Orders against the clock')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('太陽、地球和月亮', 'Sun, Earth and Moon')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            ${QUIZ.map((deg, i) => `<button type="button" class="spot" id="s-${deg}" aria-label="${T(`猜位置 ${i + 1}`, `Guess spot ${i + 1}`)}" hidden><span>❓</span></button>`).join('')}
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，大小和距離沒有照比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('月亮的三個祕密', 'Three Moon secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🙈</div><h3>${T('轉得剛剛好', 'Spinning just right')}</h3><p>${T(`月亮不是不轉！它繞地球一圈大約 ${M.SIDEREAL_DAYS} 天，自己轉一圈也是大約 ${M.SIDEREAL_DAYS} 天，所以永遠同一面朝著地球，這叫<b>潮汐鎖定</b>。軌道有一點橢圓，臉會左右晃一點點，前前後後總共看得到大約 ${M.SEEN_PCT}% 的月面。`, `The Moon does spin! It takes about ${M.SIDEREAL_DAYS} days to go round the Earth and about ${M.SIDEREAL_DAYS} days to spin once, so the same side always faces us. This is called <b>tidal locking</b>. Its orbit is slightly oval, so the face wobbles a little and over time we can see about ${M.SEEN_PCT}% of the Moon.`)}</p></article>
            <article><div class="ico">📡</div><h3>${T('背面怎麼打電話回家', 'Phoning home from the far side')}</h3><p>${T('背面永遠背對地球，無線電傳不過來。2018 年，鵲橋中繼衛星先飛到月亮後面；2019 年 1 月 3 日，嫦娥四號成為第一艘降落在背面的太空船，照片就靠鵲橋傳回地球。', 'The far side never faces Earth, so radio cannot reach it directly. In 2018 the Queqiao relay satellite went out behind the Moon, and on 3 January 2019 Chang’e 4 became the first spacecraft to land on the far side, sending its pictures home through Queqiao.')}</p></article>
            <article><div class="ico">💡</div><h3>${T('月亮自己不會發光', 'The Moon makes no light')}</h3><p>${T(`月光是月亮反射的太陽光。月亮永遠有一半被太陽照亮，我們看到它「變臉」，只是那亮的一半有多少朝著地球；一輪大約 ${M.SYNODIC_DAYS} 天。`, `Moonlight is sunlight bouncing off the Moon. Half of the Moon is always lit; its “changing face” is how much of that lit half is turned toward Earth. One round takes about ${M.SYNODIC_DAYS} days.`)}</p></article>
          </div>
          <p class="more">${T(`還有一個祕密：月亮每年離地球遠大約 ${M.RECEDE_CM} 公分，差不多是指甲一年長的長度。科學家用雷射打到阿波羅太空人留在月亮上的反射鏡，量光來回的時間，才知道的。`, `One more secret: the Moon drifts about ${M.RECEDE_CM} cm farther from Earth every year, about as much as a fingernail grows. Scientists found out by bouncing lasers off mirrors that Apollo astronauts left on the Moon.`)}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 2')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》這一集：小可和小博繞到月球背面、降落在寧靜海、在黑色的白天看星星，還用掃描器發現月亮肚子裡藏著一顆大鐵球！', 'This experiment game goes with this episode of Science Good Listen: Curiosity Space Adventures. Xiaoke and Xiaobo fly round the far side, land on the Sea of Tranquility, see stars in a black daytime sky and scan a big iron ball hidden inside the Moon!')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的月亮島聽故事', 'Listen on Moon Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); phaseKey = ''; lockKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    QUIZ.forEach((deg) => { $(`#s-${deg}`).onclick = () => guess(deg); });
    canvas.onpointerdown = (e) => {
      if (tab === 'lock') {
        if (lk.stage === 'ready') { startRun(); return; }
        if (lk.stage === 'run' && !lk.demo) { ac(); lk.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      const [x, y] = toWorld(e), G = geo();
      if (!guessed) { if (!ob.anim) tone('sine', 300, 240, 0.12, 0.08); return; }   // 先猜，才能拖
      ac(); drag = { tab }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } moveMoon(M.angleOf(x - G.E[0], y - G.E[1]));
    };
    canvas.onpointermove = (e) => {
      if (!drag || drag.tab !== tab || tab !== 'phase') return;
      const [x, y] = toWorld(e), G = geo();
      moveMoon(M.angleOf(x - G.E[0], y - G.E[1]));
    };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; lk.held.cv = false; };
    canvas.onkeydown = (e) => {
      const k = e.key;
      if (tab === 'phase') {
        if (k === 'ArrowRight' || k === 'ArrowUp') { nudge(1 / 3); e.preventDefault(); } else if (k === 'ArrowLeft' || k === 'ArrowDown') { nudge(-1 / 3); e.preventDefault(); }
        else if (k === 'Enter' && guessed && ob.stage !== 'run') { startShift(); e.preventDefault(); }
      }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤（守住背面）：空白鍵或 ↑ 按住讓月亮轉；Enter 出發／再試
  const K_SPIN = [' ', 'ArrowUp', 'w', 'W'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'lock' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (lk.stage === 'run' && !lk.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec]')) return;
      if (K_SPIN.includes(e.key)) { lk.held.key = true; e.preventDefault(); }
    } else if (lk.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); }
    else if (lk.stage === 'fail' && onBody && e.key === 'Enter') { retry(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (K_SPIN.includes(e.key)) lk.held.key = false; });
  window.addEventListener('blur', () => { lk.held = { btn: false, cv: false, key: false }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = geo().view, k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'lock') { stepLock(dt); drawLock(); } else { stepPhase(dt); drawPhase(); }
      screen(); placeSpots();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) lk.lv = unlockedLevel();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__moonface = { lk, ob, M, startRun, retry, demo, selectLevel, finish, setTab, guess, moveMoon, nudge, startShift, deliver, missOrder, geo, hints, play(i) { if (i !== undefined) lk.lv = i; resetRun(); lk.auto = true; startRun(); }, hold(on) { lk.held.btn = !!on; }, get album() { return album; }, get guessed() { return guessed; }, get records() { return records; }, get cleared() { return cleared; }, get best() { return best; }, get cam() { return cam; }, get mode() { return mode; } };
})();
