'use strict';
// 倒立吃飯的藤壺——切開來看牠吃飯，再幫寶寶選一個家。規則和數字來自 barnacle-model.js。
(() => {
  const C = window.CONFIG, M = window.BarnacleModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'feed';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;

  // ---------- 文字：六個家 ----------
  const HOME = {
    high: {
      ico: '☀️', name: ['礁岩高處', 'High on the rock'], danger: ['會曬很久', 'Long hours in the sun'],
      sniff: ['這裡幾乎聞不到鄰居的味道。只有潮水漲到最高的時候才泡得到水。', 'Hardly any smell of neighbours here. The sea only reaches this spot at the very top of the tide.'],
      end: ['曬乾的小不點', 'A dried-out runt'],
      story: ['一天只能吃幾個小時，其他時間都關著門曬太陽。你長得很慢，夏天最熱的那幾天差點撐不過去。', 'You could only eat a few hours a day and spent the rest shut tight in the sun. You grew slowly and barely made it through the hottest summer days.'],
      fact: ['藤壺在礁岩上能住多高，是看牠們多耐曬、多耐乾決定的。', 'How high barnacles can live on a rock is set by how much sun and drying they can stand.'],
    },
    mid: {
      ico: '🏘️', name: ['礁岩中間', 'Middle of the rock'], danger: ['剛剛好', 'Just right'],
      sniff: ['好多鄰居的味道！每天兩次漲潮都泡得到水，退潮時關門休息。', 'So many neighbours to smell! The sea covers this spot at both high tides each day, and you rest with the door shut in between.'],
      end: ['熱鬧的大家族', 'A busy big family'],
      story: ['每天兩次漲潮都吃得飽，鄰居又近。一年後，你放出上千個寶寶到海裡。選對家了！', 'You ate well at both high tides every day and the neighbours were close. A year later you sent over a thousand babies out to sea. You chose well!'],
      fact: ['藤壺搬不了家，鄰居要夠近才能生寶寶，所以寶寶會聞著同類的味道找家。有些藤壺可以活好幾年。', 'A barnacle can never move, and it needs neighbours close by to have babies. That is why a baby follows the smell of its own kind. Some barnacles live for several years.'],
    },
    low: {
      ico: '🐌', name: ['礁岩低處', 'Low on the rock'], danger: ['掠食者很多', 'Lots of hunters'],
      sniff: ['幾乎一直泡在水裡，食物最多。可是附近有海螺和海星爬來爬去……', 'Almost always under water, with the most food. But sea snails and sea stars are crawling around nearby…'],
      end: ['海螺的午餐', "A sea snail's lunch"],
      story: ['你吃得很飽、長得很快。可是有一天，一隻海螺爬到你身上，在殼上鑽了一個洞……', 'You ate plenty and grew fast. But one day a sea snail crawled on top of you and drilled a hole in your shell…'],
      fact: ['越低的地方食物越多，可是會吃藤壺的海螺和海星也越多，所以藤壺在下面常常活不久。', 'Lower down there is more food, but also more of the snails and sea stars that eat barnacles, so barnacles there often do not last long.'],
    },
    ship: {
      ico: '🚢', name: ['大船的船底', 'Under a big ship'], danger: ['人類會來刮', 'People scrape you off'],
      sniff: ['光溜溜的，沒有鄰居。船一開動，水流會一直把食物送過來。', 'Smooth and bare, with no neighbours. Once the ship moves, the water keeps bringing food.'],
      end: ['環遊世界，然後被刮掉', 'Around the world, then scraped off'],
      story: ['船開到哪你就吃到哪，長得飛快，還去了好多港口。可是船底長滿藤壺會很難開，船進港整修的時候，你被刮掉了。', 'You ate wherever the ship sailed, grew fast and visited many ports. But a hull covered in barnacles is hard to push through the water, and when the ship came in for repairs you were scraped off.'],
      fact: ['船底長滿藤壺，要維持一樣的速度得多花一半以上的力氣。1761 年英國軍艦「警報號」第一個把船底包上銅皮來防藤壺。', 'A hull covered in barnacles needs over half as much power again to keep the same speed. In 1761 the British warship HMS Alarm was the first to have its hull covered in copper to keep barnacles off.'],
    },
    whale: {
      ico: '🐋', name: ['大鯨魚身上', 'On a great whale'], danger: ['一路搖晃', 'A bumpy ride'],
      sniff: ['軟軟的皮膚上已經住了幾個鄰居。鯨魚會游到食物最多的海域去。', 'A few neighbours already live on this soft skin. The whale swims to the seas with the most food.'],
      end: ['鯨魚的小乘客', "A whale's little passenger"],
      story: ['你把殼牢牢卡進鯨魚的皮膚裡。鯨魚游到哪裡吃大餐，你就跟著張開腳撈食物，還跟著牠游過半個地球！', "You locked your shell firmly into the whale's skin. Wherever the whale went to feast, you swept your legs for food too, and you travelled halfway around the world!"],
      fact: ['真的有只住在鯨魚身上的「鯨藤壺」。一頭大翅鯨身上的藤壺加起來可以有幾百公斤重。', 'There really are “whale barnacles” that live only on whales. The barnacles on one humpback can weigh several hundred kilograms in all.'],
    },
    log: {
      ico: '🪵', name: ['漂流木上', 'On a drifting log'], danger: ['不知道漂去哪', "No idea where you'll end up"],
      sniff: ['木頭下面掛著幾隻長脖子的親戚：鵝頸藤壺。木頭會跟著海流一直漂。', 'A few long-necked relatives hang under the log: goose barnacles. The log drifts wherever the currents go.'],
      end: ['漂洋過海的鵝頸藤壺', 'A goose barnacle crossing the ocean'],
      story: ['你長出一條肉肉的脖子，倒掛在木頭下面。海流帶著你漂過大半個海洋，你的殼一層一層把經過的海水溫度都記了下來。', 'You grew a fleshy neck and hung upside down under the log. Currents carried you across most of an ocean, and layer by layer your shell recorded the temperature of the water you passed through.'],
      fact: ['2014 年失蹤的 MH370 班機，有一塊零件漂到留尼旺島，上面長滿鵝頸藤壺。科學家從牠們的殼推算出零件最後幾個月漂過的海水溫度。', 'A piece of the MH370 plane, missing since 2014, washed up on Réunion Island covered in goose barnacles. From their shells, scientists worked out the water temperatures it drifted through in its last few months.'],
    },
  };

  // ---------- 狀態 ----------
  const feed = { t: 0, open: false, e: 0, door: 0, moist: 1, food: 0, started: false, done: false, fish: null, fishIn: 6, note: '', noteT: 0, sweep: 0, flash: 0, warned: false };
  const home = { pick: null, stage: 'look', t: 0, larva: { x: -70, y: 200 }, runs: 0 };
  let found = [];
  try { found = JSON.parse(localStorage.getItem('kidsci-barnacle-homes') || '[]').filter((k) => HOME[k]); } catch { found = []; }
  let freshHome = null;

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
  const view = { x0: -270, x1: 270, y0: -390, y1: 95 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const viewTarget = () => (tab === 'feed' ? { x0: -270, x1: 270, y0: -390, y1: 95 } : { x0: -500, x1: 500, y0: -300, y1: 350 });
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
    Object.assign(view, viewTarget()); fit();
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
  function skyAndSea(seaY, deep) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#8ed0ef'); g.addColorStop(1, '#e6f6fb');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (const [x, y, w] of [[-380, -200, 70], [150, -215, 86], [420, -170, 60]]) { const cx = ((x + time * 4 + 800) % 1600) - 800; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 5, 0.7], [0.5, 4, 0.75]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 12 * k, 0, 0, 7); ctx.fill(); } }
    const w = ctx.createLinearGradient(0, seaY, 0, seaY + deep);
    w.addColorStop(0, '#3fa9de'); w.addColorStop(1, '#134a82');
    ctx.fillStyle = w; ctx.fillRect(-2000, seaY, 4000, 3000);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); for (let x = -1200; x <= 1200; x += 14) ctx.lineTo(x, seaY + 2 * Math.sin(x * 0.04 + time * 2)); ctx.stroke();
  }
  function cone(x, y, s, col = '#ded7c9') {
    // 一顆關著門的小藤壺
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 9 * s, y); ctx.lineTo(x - 3.6 * s, y - 10 * s); ctx.lineTo(x + 3.6 * s, y - 10 * s); ctx.lineTo(x + 9 * s, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6d6259'; ctx.beginPath(); ctx.ellipse(x, y - 10 * s, 3.4 * Math.abs(s), 1.5 * Math.abs(s), 0, 0, 7); ctx.fill();   // s 是負的＝倒掛（船底）
  }

  // ---------- 用腳吃飯 ----------
  let plankton = [];
  const PLANKTON = 44;
  function seedPlankton() { plankton = Array.from({ length: PLANKTON }, () => ({ x: rnd(-320, 320), y: rnd(-360, -24), v: rnd(34, 70), w: rnd(6.28) })); }
  const cirriOut = () => feed.e > 0.35;
  const grow = () => 1.12 + 0.1 * Math.min(M.STAGES, feed.food / M.STAGE_FOOD);   // 每長大一圈，畫面上也大一點
  function toggleDoor() {
    if (feed.done) return;
    ac(); feed.open = !feed.open; feed.started = true;
    pop(feed.open ? 620 : 300, 0.1);
    updateFeed();
  }
  function say(text) { feed.note = text; feed.noteT = 3.2; }
  function stepFeed(dt) {
    if (feed.done) { feed.e += (0 - feed.e) * Math.min(1, dt * 6); feed.door += (0 - feed.door) * Math.min(1, dt * 8); return; }
    feed.t += dt;
    const level = M.tideLevel(feed.t), wet = M.submerged(level);
    feed.door += ((feed.open ? 1 : 0) - feed.door) * Math.min(1, dt * 10);
    // 泡在水裡而且門開著，腳才會一下一下撈
    let target = 0;
    if (feed.open && wet) { feed.sweep += dt * 7; target = 0.62 + 0.38 * Math.sin(feed.sweep); } else if (feed.open) target = 0.3;
    const before = feed.e; feed.e += (target - feed.e) * Math.min(1, dt * 12);
    feed.moist = M.moistureAfter(feed.moist, feed.open, wet, dt);
    feed.noteT = Math.max(0, feed.noteT - dt); feed.flash = Math.max(0, feed.flash - dt * 2);
    for (const p of plankton) { p.x += p.v * dt; p.w += dt * 3; if (p.x > 330) { p.x = -330; p.y = rnd(-360, -24); } }
    // 腳收回來的那一下，把網子裡的食物帶進嘴巴
    if (feed.open && wet && before > 0.9 && feed.e < before && !feed.caught) {
      feed.caught = true; let n = 0; const gg = grow();
      for (const p of plankton) { if (n < 2 && Math.hypot(p.x, p.y + 172 * gg) < 96 * gg) { p.x = -330 - rnd(60); p.y = rnd(-360, -24); n++; } }
      if (n) eat(n);
    }
    if (feed.e < 0.5) feed.caught = false;
    // 退潮時門還開著：提醒，再不關就乾掉
    if (!wet && feed.open && !feed.warned) { feed.warned = true; tone('sine', 500, 380, 0.25, 0.14); }
    if (wet) feed.warned = false;
    if (feed.moist <= 0) { feed.food = M.stageOf(feed.food) * M.STAGE_FOOD; feed.moist = 1; feed.open = false; say('dry'); burst('highpass', 1200, 400, 0.4, 0.18); if (!reduce) shake = 0.25; }
    // 小魚
    if (feed.fish) {
      const f = feed.fish; f.t += dt;
      if (f.t < 1.6) f.x = mix(330, 62, f.t / 1.6);
      else if (f.t < 2.1) { f.x = 62; if (!f.bit && cirriOut()) { f.bit = true; feed.food = Math.max(M.stageOf(feed.food) * M.STAGE_FOOD, feed.food - 3); feed.flash = 1; say('bite'); tone('square', 220, 90, 0.2, 0.2); if (!reduce) shake = 0.2; try { navigator.vibrate?.(80); } catch { /* 沒有震動也沒關係 */ } } }
      else { f.x = mix(62, -340, (f.t - 2.1) / 1.4); f.y -= 40 * dt; }
      if (f.t > 3.5 || !wet) feed.fish = null;
    } else if (wet && feed.started) { feed.fishIn -= dt; if (feed.fishIn <= 0) { feed.fishIn = rnd(5, 8.5); feed.fish = { t: 0, x: 330, y: -170, bit: false }; tone('sine', 880, 660, 0.12, 0.07); } }
    updateFeed();
  }
  function eat(n) {
    const before = M.stageOf(feed.food); feed.food = Math.min(M.STAGES * M.STAGE_FOOD, feed.food + n);
    pop(760 + (feed.food % 5) * 60, 0.08);
    if (M.stageOf(feed.food) > before) {
      ding(); floatText(T('長大了！', 'It grew!'), 0, -260);
      if (M.stageOf(feed.food) >= M.STAGES) { feed.done = true; feed.open = false; feed.fish = null; boom(0.25); renderPanel(); }
    }
  }
  function drawFeed() {
    const level = M.tideLevel(feed.t), wet = M.submerged(level);
    const seaY = level > M.BARNACLE_LEVEL ? mix(-188, -345, (level - M.BARNACLE_LEVEL) / (1 - M.BARNACLE_LEVEL)) : mix(44, -188, level / M.BARNACLE_LEVEL);
    const g = grow();
    skyAndSea(seaY, 500);
    // 石頭
    ctx.fillStyle = '#5c5a66'; ctx.beginPath(); ctx.moveTo(-800, 400);
    for (let x = -800; x <= 800; x += 20) ctx.lineTo(x, 4 * Math.sin(x * 0.03) + 3 * Math.sin(x * 0.011 + 1));
    ctx.lineTo(800, 400); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.07)'; for (const [x, y, r] of [[-200, 36, 26], [130, 50, 34], [-60, 70, 20], [230, 30, 18]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.4, 0, 0, 7); ctx.fill(); }
    cone(-222, 2, 2.6); cone(-186, 3, 1.8); cone(190, 2, 2.2); cone(232, 4, 3);
    // 殼（切開）
    const B = 98 * g, A = 40 * g, H = 124 * g, th = 22 * g;
    ctx.fillStyle = '#33283a'; ctx.beginPath(); ctx.moveTo(-B + th, 0); ctx.lineTo(-A + 6, -H); ctx.lineTo(A - 6, -H); ctx.lineTo(B - th, 0); ctx.closePath(); ctx.fill();
    // 黏膠和身體：頭在下面黏著石頭
    ctx.fillStyle = '#f5d76a'; ctx.beginPath(); ctx.ellipse(0, -4, 44 * g, 7 * g, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f0a27a'; ctx.beginPath(); ctx.ellipse(-4 * g, -22 * g, 24 * g, 20 * g, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4 * g, -52 * g, 36 * g, 30 * g, 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#e58d66'; ctx.beginPath(); ctx.ellipse(14 * g, -46 * g, 16 * g, 20 * g, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a3b2a'; ctx.beginPath(); ctx.ellipse(-12 * g, -66 * g, 6 * g, 3.4 * g, 0.3, 0, 7); ctx.fill();   // 嘴巴
    // 六對腳（蔓足）：像羽毛的網子
    const ox = 2 * g, oy = -74 * g, len = 150 * g * feed.e;
    if (feed.e > 0.03) for (let i = 0; i < 6; i++) {
      const a = (-0.95 + i * 0.38) * (0.55 + 0.45 * feed.e), curl = (1 - feed.e) * 0.9;
      const tx = ox + Math.sin(a) * len, ty = oy - Math.cos(a) * len, cx = ox + Math.sin(a - 0.5 - curl) * len * 0.55, cy = oy - Math.cos(a - 0.5 - curl) * len * 0.55;
      ctx.strokeStyle = feed.flash > 0 ? '#ff5a4a' : '#c9603f'; ctx.lineWidth = 4.2 * g; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(cx, cy, tx, ty); ctx.stroke();
      ctx.lineWidth = 1.3; ctx.strokeStyle = '#f3b08c';
      for (let k = 3; k <= 10; k++) { const u = k / 10, px = (1 - u) * (1 - u) * ox + 2 * u * (1 - u) * cx + u * u * tx, py = (1 - u) * (1 - u) * oy + 2 * u * (1 - u) * cy + u * u * ty; ctx.beginPath(); ctx.moveTo(px - 9 * g, py + 2); ctx.lineTo(px + 9 * g, py - 2); ctx.stroke(); }
    }
    // 殼壁
    for (const dir of [-1, 1]) {
      ctx.fillStyle = dir < 0 ? '#e1dacd' : '#d2cabb'; ctx.beginPath(); ctx.moveTo(dir * B, 0); ctx.lineTo(dir * A, -H); ctx.lineTo(dir * (A - 14 * g), -H); ctx.lineTo(dir * (B - th - 12 * g), 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(120,105,90,.5)'; ctx.lineWidth = 1.5;
      for (const k of [0.25, 0.5, 0.75]) { ctx.beginPath(); ctx.moveTo(dir * mix(B, A, k), -H * k); ctx.lineTo(dir * mix(B - th - 12 * g, A - 14 * g, k), -H * k); ctx.stroke(); }
      // 殼門：關起來時兩片在中間碰在一起
      const ang = dir * (0.12 + feed.door * 1.05);
      ctx.save(); ctx.translate(dir * (A - 8 * g), -H); ctx.rotate(ang);
      ctx.fillStyle = '#bdb3a4'; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-dir * (A - 8 * g), -20 * g); ctx.lineTo(-dir * (A - 14 * g), 4); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // 水裡的東西：海水蓋在藤壺上、浮游生物、小魚
    ctx.fillStyle = 'rgba(45,140,205,.28)'; ctx.fillRect(-2000, seaY, 4000, 3000);
    for (const p of plankton) { if (p.y < seaY + 8) continue; ctx.fillStyle = 'rgba(210,255,190,.95)'; ctx.beginPath(); ctx.arc(p.x, p.y + Math.sin(p.w) * 3, 2.6, 0, 7); ctx.fill(); }
    if (feed.fish) {
      const f = feed.fish, dir = f.t < 2.1 ? -1 : -1;
      ctx.save(); ctx.translate(f.x + 26, f.y + Math.sin(time * 9) * 3); ctx.scale(dir, 1);
      ctx.fillStyle = '#ff9f43'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 13, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-40, -12); ctx.lineTo(-40, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(14, -4, 4.5, 0, 7); ctx.fill(); ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(15.5, -4, 2.2, 0, 7); ctx.fill();
      ctx.restore();
    }
    if (!wet) { ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.arc(-200, -320, 30, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffd95a'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + time * 0.4; ctx.beginPath(); ctx.moveTo(-200 + Math.cos(a) * 38, -320 + Math.sin(a) * 38); ctx.lineTo(-200 + Math.cos(a) * 50, -320 + Math.sin(a) * 50); ctx.stroke(); } }
    // 標示
    const mark = (text, x, y, tx, ty, align) => { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); label(text, tx + (align === 'left' ? 6 : -6), ty, { align, size: 12.5 }); };
    mark(T('頭，黏在石頭上', 'Head, glued to the rock'), -20 * g, -10, -150, cw < 360 ? Math.min(50, (ch - 36 - cam.oy) / cam.s) : 50, 'right'); // 很窄（iPhone SE）：不要壓到下面的說明字
    mark(T('殼', 'Shell'), B - 14, -36 * g, 176, -58, 'left');
    mark(T('殼門', 'Door'), -(A - 2), -H - 8, -138, -H - 40, 'right');
    if (feed.e > 0.5) mark(T('腳（蔓足），共 6 對', 'Legs (cirri), 6 pairs'), ox + 52 * g, oy - 78 * g, 158, Math.max(-338, -250 * g), 'left');
    label(wet ? T('🌊 漲潮：泡在水裡', '🌊 High tide: under water') : T('☀️ 退潮：露出水面', '☀️ Low tide: out of the water'), 0, -372, { size: 14 });
    if (!feed.started) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '46px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', 14, -H - 18 + t * 16); ctx.globalAlpha = 1; }
  }

  // ---------- 選一個家 ----------
  const SPOT_AT = { high: [-352, -128], mid: [-300, -8], low: [-236, 112], ship: [34, 70], log: [318, 16], whale: [238, 192] };
  const rockX = (y) => mix(-372, -214, clamp((y + 170) / 320, 0, 1)) + 6 * Math.sin(y * 0.07);
  function drawHome() {
    skyAndSea(0, 360);
    const done = home.stage === 'result', at = home.pick;
    // 海底
    ctx.fillStyle = '#d9c48e'; ctx.beginPath(); ctx.moveTo(-800, 600); for (let x = -800; x <= 800; x += 30) ctx.lineTo(x, 322 + 8 * Math.sin(x * 0.02)); ctx.lineTo(800, 600); ctx.fill();
    for (const x of [-60, 20, 150, 430, 470]) { ctx.strokeStyle = '#2f8f5b'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, 326); ctx.quadraticCurveTo(x + 10 * Math.sin(time + x), 300, x + 6 * Math.sin(time * 1.3 + x), 270); ctx.stroke(); }
    // 鯨魚
    const wy = 214 + Math.sin(time * 0.8) * 6, wdx = done && at === 'whale' ? Math.sin(time * 0.5) * 26 : 0;
    ctx.save(); ctx.translate(250 + wdx, wy);
    ctx.fillStyle = '#2c4a6e'; ctx.beginPath(); ctx.ellipse(0, 0, 186, 58, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(170, -6); ctx.quadraticCurveTo(230, -30, 262, -58); ctx.quadraticCurveTo(250, -8, 266, 34); ctx.quadraticCurveTo(226, 14, 170, 14); ctx.fill();
    ctx.fillStyle = '#c9d6e2'; ctx.beginPath(); ctx.ellipse(-30, 30, 130, 24, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#243d5c'; ctx.beginPath(); ctx.ellipse(-10, 44, 54, 14, 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-140, -10, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#10202e'; ctx.beginPath(); ctx.arc(-141, -10, 3, 0, 7); ctx.fill();
    for (const [x, y] of [[-40, -46], [-22, -50], [-60, -40]]) cone(x, y, 1.1, '#e9e2d4');
    if (done && at === 'whale') for (const [x, y] of [[-12, -26], [4, -24], [-4, -32]]) cone(x, y, 1.4, '#fff3d6');
    ctx.restore();
    // 岸邊的礁岩
    ctx.fillStyle = '#5c5a66'; ctx.beginPath(); ctx.moveTo(-900, 700); ctx.lineTo(-900, -236); ctx.lineTo(-450, -230); ctx.quadraticCurveTo(-392, -224, -374, -172);
    for (let y = -170; y <= 150; y += 10) ctx.lineTo(rockX(y), y);
    ctx.quadraticCurveTo(-180, 230, -150, 330); ctx.lineTo(-150, 700); ctx.fill();
    ctx.fillStyle = '#4f8a52'; ctx.beginPath(); ctx.ellipse(-560, -234, 150, 10, 0, 0, 7); ctx.fill();
    for (const [y, n, s] of [[-140, 1, 0.8], [-112, 1, 0.8], [-40, 2, 1], [-26, 3, 1], [-12, 3, 1.1], [2, 3, 1.1], [16, 3, 1], [30, 2, 1], [96, 1, 1.1], [130, 1, 1.2]]) for (let k = 0; k < n; k++) cone(rockX(y) - 6 - k * 13, y + 5 + (k % 2) * 4, s);
    // 海螺和海星住在下面
    const snailY = done && at === 'low' ? 112 : 142 + Math.sin(time * 0.7) * 5;
    ctx.fillStyle = '#b07a52'; ctx.beginPath(); ctx.arc(rockX(snailY) + 12, snailY, 11, 0, 7); ctx.fill(); ctx.strokeStyle = '#7a4f30'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(rockX(snailY) + 12, snailY, 5.5, 0, 5); ctx.stroke();
    ctx.fillStyle = '#f08a3c'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 15; ctx.lineTo(-176 + Math.cos(a) * r, 214 + Math.sin(a) * r); } ctx.fill();
    // 大船
    const bob = Math.sin(time * 1.2) * 2.5, sdx = done && at === 'ship' ? Math.sin(time * 0.6) * 14 : 0;
    ctx.save(); ctx.translate(30 + sdx, bob);
    ctx.fillStyle = '#b5352b'; ctx.beginPath(); ctx.moveTo(-118, 0); ctx.lineTo(-96, 66); ctx.lineTo(120, 66); ctx.lineTo(150, 0); ctx.fill();
    ctx.fillStyle = '#23344f'; ctx.beginPath(); ctx.moveTo(-126, -40); ctx.lineTo(-118, 0); ctx.lineTo(150, 0); ctx.lineTo(166, -40); ctx.fill();
    ctx.fillStyle = '#f2ede2'; ctx.fillRect(-40, -92, 96, 52); ctx.fillStyle = '#e24b3b'; ctx.fillRect(4, -124, 26, 34);
    ctx.fillStyle = '#7ec8ea'; for (const x of [-28, -4, 20, 42]) ctx.fillRect(x, -80, 12, 12);
    if (done && at === 'ship') for (const x of [-30, -12, 8, 26, 44]) cone(x, 66, -1.2, '#fff3d6');
    ctx.restore();
    // 漂流木和鵝頸藤壺
    const ly = 4 + Math.sin(time * 1.4 + 1) * 3, ldx = done && at === 'log' ? ((time * 12) % 90) - 45 : 0;
    ctx.save(); ctx.translate(318 + ldx, ly);
    ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.roundRect(-58, -9, 116, 18, 9); ctx.fill(); ctx.fillStyle = '#a8744a'; ctx.beginPath(); ctx.ellipse(-52, 0, 6, 8, 0, 0, 7); ctx.fill();
    const goose = (x, big) => { ctx.strokeStyle = '#5a4034'; ctx.lineWidth = big ? 5 : 3.5; ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x + 2, big ? 30 : 22); ctx.stroke(); ctx.fillStyle = big ? '#fff3d6' : '#eef2f4'; ctx.beginPath(); ctx.ellipse(x + 2, big ? 39 : 28, big ? 8 : 5.5, big ? 12 : 8, 0, 0, 7); ctx.fill(); };
    goose(-30); goose(22); goose(40); if (done && at === 'log') goose(0, true);
    ctx.restore();
    // 結局的小畫面
    if (done) {
      const [x, y] = SPOT_AT[at];
      if (at === 'high') { cone(rockX(-128) - 4, -122, 1, '#bdb6aa'); ctx.strokeStyle = '#ffd95a'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = -2.4 + i * 0.3; ctx.beginPath(); ctx.moveTo(x - 14 + Math.cos(a) * 30, y + Math.sin(a) * 30); ctx.lineTo(x - 14 + Math.cos(a) * (46 + Math.sin(time * 3 + i) * 5), y + Math.sin(a) * (46 + Math.sin(time * 3 + i) * 5)); ctx.stroke(); } }
      if (at === 'mid') { cone(rockX(-8) - 4, -2, 1.7, '#fff3d6'); for (let i = 0; i < 7; i++) { const f = (time * 0.35 + i / 7) % 1; ctx.fillStyle = `rgba(255,255,255,${1 - f})`; ctx.beginPath(); ctx.arc(x + 14 + f * 110, y - 8 + Math.sin(i * 2 + f * 6) * 22 - f * 20, 3, 0, 7); ctx.fill(); } }
      if (at === 'low') cone(rockX(112) - 2, 118, 1.5, '#bdb6aa');
    }
    // 藤壺寶寶
    if (home.stage !== 'result') {
      const l = home.larva, wig = Math.sin(time * 9) * 3;
      ctx.save(); ctx.translate(l.x, l.y + wig);
      ctx.fillStyle = 'rgba(255,240,200,.9)'; ctx.strokeStyle = '#c9603f'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, 0, 13, 7.5, -0.2, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(-6, -1.5, 2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-11, 2); ctx.lineTo(-20, 6 + wig * 0.4); ctx.moveTo(-11, 0); ctx.lineTo(-21, -2 - wig * 0.4); ctx.stroke();
      ctx.restore();
      if (home.stage === 'look' && !home.pick) label(T('藤壺寶寶', 'Baby barnacle'), l.x, l.y - 22, { size: 12.5 });
    }
    label(T('高', 'High'), -452, -128, { size: 13, color: '#fff3d6' }); label(T('中', 'Mid'), -420, -8, { size: 13, color: '#fff3d6' }); label(T('低', 'Low'), -372, 112, { size: 13, color: '#fff3d6' });
  }
  function choose(id) {
    if (home.stage !== 'look') return;
    ac(); home.pick = id; pop(520, 0.1); renderPanel();
  }
  function settle() {
    if (!home.pick || home.stage !== 'look') return;
    ac(); home.stage = 'glue'; home.t = 0; tone('sine', 300, 600, 0.5, 0.14); renderPanel();
  }
  function again() { Object.assign(home, { pick: null, stage: 'look', t: 0, larva: { x: -70, y: 200 } }); freshHome = null; renderPanel(); }
  function stepHome(dt) {
    const l = home.larva, target = home.pick ? SPOT_AT[home.pick] : [-70 + Math.sin(time * 0.5) * 42, 200 + Math.cos(time * 0.7) * 20];
    const k = 1 - Math.exp(-dt * (home.pick ? 3.2 : 1.2));
    l.x += (target[0] - l.x) * k; l.y += (target[1] - l.y) * k;
    if (home.stage === 'glue') {
      home.t += dt;
      if (home.t > 1.6) {
        home.stage = 'result'; home.runs++;
        if (!found.includes(home.pick)) { found.push(home.pick); freshHome = home.pick; try { localStorage.setItem('kidsci-barnacle-homes', JSON.stringify(found)); } catch { /* 存不了也沒關係 */ } }
        M.spot(home.pick).ok ? ding() : tone('sine', 300, 180, 0.4, 0.16);
        floatText(T('一年後……', 'One year later…'), ...SPOT_AT[home.pick]);
        renderPanel();
      }
    }
  }

  const MINI = '<svg class="mini" viewBox="0 0 22 16" aria-hidden="true"><path d="M1 15 7 3h8l6 12z" fill="#ded7c9"/><ellipse cx="11" cy="3.2" rx="3.6" ry="1.7" fill="#6d6259"/></svg>';
  // ---------- 版面 ----------
  function feedTalk() {
    const level = M.tideLevel(feed.t), wet = M.submerged(level);
    if (feed.done) return T('吃飽了，長大了！藤壺每天就是這樣跟著潮水開門、關門。接下來，幫藤壺寶寶<b>選一個家</b>吧。', 'Full and all grown up! This is how a barnacle spends every day, opening and closing with the tide. Next, help a baby barnacle <b>choose a home</b>.');
    if (feed.noteT > 0 && feed.note === 'dry') return T('<b>曬乾了！</b>藤壺離開水的時候一定要關緊殼門。這一圈重新來。', '<b>Dried out!</b> A barnacle must shut its door tight when it is out of the water. Start this size again.');
    if (feed.noteT > 0 && feed.note === 'bite') return T('哎呀，<b>腳被小魚咬了一口</b>！看到小魚游過來，就先把門關上。', 'Ouch, <b>a fish bit its legs</b>! When you see a fish coming, shut the door first.');
    if (!feed.started) return T('這是切開來看的藤壺。牠不是貝殼，是蝦子和螃蟹的親戚，<b>用頭黏在石頭上</b>倒立！現在漲潮了，<b>按一下打開殼門</b>。', 'This is a barnacle cut open. It is not a shellfish but a cousin of shrimps and crabs, standing on its head <b>glued to the rock</b>! The tide is in, so <b>tap to open its door</b>.');
    if (!wet && feed.open) return T('<b>退潮了，快關門！</b>把海水留在殼裡，不然會曬乾。', '<b>The tide is out, shut the door!</b> Keep the seawater inside or it will dry out.');
    if (!wet) return T('殼門關得緊緊的，裡面還留著一點海水。等下一次漲潮再吃。', 'The door is shut tight with a little seawater inside. Wait for the next high tide to eat.');
    if (!feed.open) return T('漲潮了，水裡都是小小的食物。<b>把殼門打開</b>吧！', 'The tide is in and the water is full of tiny food. <b>Open the door!</b>');
    return T('看！像羽毛一樣的腳，一下一下把食物撈進嘴巴。<b>小魚靠近時要關門</b>，退潮時也要關門。', 'Look! Feathery legs sweep food into its mouth again and again. <b>Shut the door when a fish comes near</b>, and when the tide goes out.');
  }
  function homeTalk() {
    if (home.stage === 'result') { const ok = M.spot(home.pick).ok; return found.length >= M.SPOTS.length ? T('六個家你都試過了！不同種類的藤壺，真的會選不一樣的家。', 'You have tried all six homes! Different kinds of barnacle really do choose different homes.') : ok ? T('這個家不錯！還有別的地方想試試嗎？', 'A good home! Want to try somewhere else?') : T('這個家不太好住……換一個地方再試一次吧。', 'Not a great home… try a different place.'); }
    if (home.stage === 'glue') return T('用觸角擠出<b>超強膠水</b>，把頭牢牢黏住。從現在起，一輩子都不能搬家了！', 'It squeezes <b>super glue</b> from its feelers and sticks its head down for good. From now on it can never move!');
    if (home.pick) return L(HOME[home.pick].sniff);
    return T('你是剛出生的藤壺寶寶，<b>一輩子只能選一次家</b>。點畫面上的圓圈，先去聞聞看、踩踩看！', 'You are a newborn barnacle, and <b>you only get to choose a home once</b>. Tap a circle on the picture to go and sniff it out first!');
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'feed') {
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${feed.done ? `<button class="cta next" id="next" type="button">${T('下一步：幫藤壺寶寶選一個家 →', 'Next: choose a home for a baby barnacle →')}</button><button class="ghost" id="feed-again" type="button">⟲ ${T('再吃一次', 'Feed again')}</button>`
    : `<button class="cta" id="door" type="button"></button>`}
        <div class="meters">
          <div class="meter"><span>${T('吃了幾口', 'Bites eaten')}</span><b id="m-food"></b><span class="bar"><i id="m-foodbar"></i></span></div>
          <div class="meter"><span>💧 ${T('殼裡的水', 'Water in the shell')}</span><b id="m-moist"></b><span class="bar"><i id="m-moistbar"></i></span></div>
        </div>
        <ul class="missions" aria-label="${T('長大三圈', 'Three sizes')}">
          <li id="ms-0">${T('吃飽，長大第一圈', 'Eat enough to grow one size')}</li><li id="ms-1">${T('再長大一圈', 'Grow another size')}</li><li id="ms-2">${T('長成大藤壺', 'Become a big barnacle')}</li>
        </ul>`;
      $('#door')?.addEventListener('click', toggleDoor);
      $('#next')?.addEventListener('click', () => setTab('home'));
      $('#feed-again')?.addEventListener('click', () => { Object.assign(feed, { t: 0, open: false, e: 0, moist: 1, food: 0, started: false, done: false, fish: null, fishIn: 6, noteT: 0 }); renderPanel(); });
      updateFeed();
    } else {
      const id = home.pick, info = id && HOME[id], s = id && M.spot(id), result = home.stage === 'result';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${homeTalk()}</p></div>
        ${info && !result ? `<div class="report"><h3>${info.ico} ${L(info.name)}</h3>
          <p><span>${T('鄰居', 'Neighbours')}</span><b>${s.neighbors ? MINI.repeat(s.neighbors) : T('一個也沒有', 'None at all')}</b></p>
          <p><span>${T('每天泡在水裡', 'Under water each day')}</span><b>${T(`${s.hours} 小時`, `${s.hours} hours`)}</b><i class="bar"><em style="width:${(s.hours / 24) * 100}%"></em></i></p>
          <p><span>${T('要小心', 'Watch out')}</span><b>${L(info.danger)}</b></p></div>
          <button class="cta" id="settle" type="button" ${home.stage === 'glue' ? 'disabled' : ''}>🏠 ${home.stage === 'glue' ? T('黏上去了……', 'Sticking on…') : T('就住這裡！（只能選一次）', 'Live here! (only one chance)')}</button>` : ''}
        ${result ? `<div class="result"><div class="head"><span class="big">${info.ico}</span><h3>${L(info.end)}${freshHome === id ? `<span class="new">${T('新結局！', 'New ending!')}</span>` : ''}<small>${L(info.name)}</small></h3></div>
          <p>${L(info.story)}</p><p class="real">📍 ${L(info.fact)}</p></div>
          <button class="cta" id="again" type="button">🥚 ${T('再當一次寶寶', 'Be a baby again')}</button>` : ''}
        <div class="dex"><h3>${T('我住過的家', "Homes I've tried")}<span>${found.length} / ${M.SPOTS.length}</span></h3>
          <div class="row six">${M.SPOTS.map((p) => `<button type="button" data-home="${p.id}" class="${found.includes(p.id) ? 'got' : 'locked'}${freshHome === p.id ? ' fresh' : ''}" ${result || home.stage === 'glue' ? 'disabled' : ''}><span class="big">${HOME[p.id].ico}</span><span>${L(HOME[p.id].name)}</span></button>`).join('')}</div></div>`;
      $('#settle')?.addEventListener('click', settle);
      $('#again')?.addEventListener('click', again);
      panel.querySelectorAll('[data-home]').forEach((b) => { b.onclick = () => choose(b.dataset.home); });
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    placeSpots(true);
  }
  let feedKey = '';
  function updateFeed() {
    if (tab !== 'feed' || !$('#m-food')) return;
    const stage = M.stageOf(feed.food), inStage = feed.done ? M.STAGE_FOOD : feed.food - stage * M.STAGE_FOOD;
    const level = M.tideLevel(feed.t), wet = M.submerged(level);
    const talk = feedTalk(), key = `${talk}|${feed.food}|${Math.round(feed.moist * 20)}|${feed.open}|${wet}`;
    if (key === feedKey) return; feedKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-food').innerHTML = `${inStage} <small>/ ${M.STAGE_FOOD}</small>`;
    $('#m-foodbar').style.width = `${(inStage / M.STAGE_FOOD) * 100}%`;
    $('#m-moist').textContent = feed.moist > 0.66 ? T('很夠', 'Plenty') : feed.moist > 0.33 ? T('變少了', 'Getting low') : T('快乾了！', 'Nearly dry!');
    $('#m-moistbar').style.width = `${feed.moist * 100}%`;
    $('#m-moistbar').style.background = feed.moist > 0.33 ? '' : '#ff6b5a';
    for (let i = 0; i < M.STAGES; i++) $(`#ms-${i}`).classList.toggle('done', stage > i);
    const door = $('#door');
    if (door) { door.textContent = feed.open ? T('🚪 關上殼門', '🚪 Shut the door') : T('🦶 打開殼門，伸出腳', '🦶 Open the door, legs out'); door.setAttribute('aria-pressed', feed.open); door.classList.toggle('alert', feed.open && !wet); }
    canvas?.setAttribute('aria-label', T(`切開的藤壺：${wet ? '漲潮，泡在水裡' : '退潮，露出水面'}，殼門${feed.open ? '開著' : '關著'}，吃了 ${feed.food} 口。`, `Barnacle cut open: ${wet ? 'high tide, under water' : 'low tide, out of the water'}, door ${feed.open ? 'open' : 'shut'}, ${feed.food} bites eaten.`));
  }
  function placeSpots(force) {
    M.SPOTS.forEach((p) => {
      const el = $(`#s-${p.id}`); if (!el) return;
      el.hidden = tab !== 'home' || home.stage !== 'look';
      if (el.hidden && !force) return;
      const [x, y] = SPOT_AT[p.id];
      el.style.left = `${sx(x)}px`; el.style.top = `${sy(y)}px`;
      el.classList.toggle('on', home.pick === p.id);
      el.setAttribute('aria-pressed', home.pick === p.id);
    });
    if (tab === 'home') canvas?.setAttribute('aria-label', T('海邊的圖：礁岩的高、中、低三個位置，大船、漂流木和鯨魚，都可以讓藤壺寶寶選來當家。', 'Seaside picture: high, middle and low on a rock, a ship, a drifting log and a whale, all places a baby barnacle could choose as home.'));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('海邊的小火山', 'The little seaside volcano')}</p>
          <h1>${T('倒立吃飯的<em>藤壺</em>', 'The upside-down <em>barnacle</em>')}</h1>
          <p class="sub">${T('用頭黏在石頭上，用腳撈東西吃，而且一輩子只能選一次家。', 'Head glued to a rock, feet sweeping for food, and only one chance to choose a home.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="feed" aria-selected="${tab === 'feed'}"><span class="n">1</span><span class="t">🦶 ${T('用腳吃飯', 'Eating with feet')}<small>${T('跟著潮水開門、關門', 'Open and shut with the tide')}</small></span></button>
          <button type="button" role="tab" data-tab="home" aria-selected="${tab === 'home'}"><span class="n">2</span><span class="t">🏠 ${T('選一個家', 'Choose a home')}<small>${T('六個地方、六種結局', 'Six places, six endings')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('海邊', 'Seashore')}">
            <canvas id="scene" role="img"></canvas>
            ${M.SPOTS.map((p) => `<button type="button" class="spot" id="s-${p.id}" aria-label="${L(HOME[p.id].name)}" hidden><span>${HOME[p.id].ico}</span></button>`).join('')}
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('藤壺的三個祕密', 'Three barnacle secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🦐</div><h3>${T('牠不是貝殼', 'It is not a shellfish')}</h3><p>${T('藤壺看起來像貝殼，其實是蝦子和螃蟹的親戚。1830 年有位軍醫發現藤壺寶寶長得像蝦蟹寶寶，大家才知道。', 'A barnacle looks like a shellfish but is really a cousin of shrimps and crabs. People only found out in 1830, when an army doctor saw that baby barnacles look like baby shrimps and crabs.')}</p></article>
            <article><div class="ico">🤸</div><h3>${T('用頭倒立、用腳吃飯', 'Headstand, eating with feet')}</h3><p>${T('牠把頭黏在石頭上，漲潮時打開殼門，伸出 6 對像羽毛的腳，像漁網一樣撈水裡的小生物。退潮就關門保濕。', 'It glues its head to a rock. At high tide it opens its door and sweeps 6 pairs of feathery legs like a net for tiny creatures. At low tide it shuts to stay wet.')}</p></article>
            <article><div class="ico">🧪</div><h3>${T('水裡最強的膠水', 'The strongest underwater glue')}</h3><p>${T('藤壺的膠水在水裡也黏得牢。科學家學牠做出止血膠，動物實驗裡最快大約 15 秒就止血，現在還在研究。', 'Barnacle glue holds fast even under water. Scientists copied it to make a glue that stopped bleeding in as little as about 15 seconds in animal tests. It is still being researched.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：藤壺、蟹奴、達爾文的八年，還有幫忙找飛機的藤壺殼。', "This experiment game goes with this episode of Science Good Listen: barnacles, crab-hacking cousins, Darwin's eight years and the shells that helped track a plane.")}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽故事', 'Listen on Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); feedKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onclick = () => { if (tab === 'feed') toggleDoor(); };
    M.SPOTS.forEach((p) => { $(`#s-${p.id}`).onclick = () => choose(p.id); });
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
      if (tab === 'feed') { stepFeed(dt); drawFeed(); } else { stepHome(dt); drawHome(); }
      screen(); placeSpots();
    }
  }
  seedPlankton();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__barnacle = { feed, home, toggleDoor, choose, settle, again, setTab, eat, get found() { return found; }, get cam() { return cam; } };
})();
