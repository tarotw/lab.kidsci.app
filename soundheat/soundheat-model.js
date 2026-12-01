'use strict';
// 聲音和熱的小精靈：規則和數字。玩法一「聲音小精靈接力賽」（大小聲、高低音、跑道賽跑、數秒算打雷），
// 玩法二「熱的魔法師」（手心融化、打氣筒、噴霧罐、極端溫度）。純函式，可以用 node 測，畫面在 soundheat.js。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 聲音小精靈接力賽 ----------
  // 速度是「遊戲格／秒」。真實的比例：水大約是空氣的 4.3 倍、木頭（順著紋路）大約 10–15 倍，遊戲用 12 倍；真空沒有小精靈，傳不過去。
  const AIR_V = 240;
  const MEDIA = {
    air: { v: AIR_V, ratio: 1, real: [343, 343], spacing: 17, rows: 5 },
    water: { v: AIR_V * 4.3, ratio: 4.3, real: [1480, 1480], spacing: 13, rows: 6 },
    wood: { v: AIR_V * 12, ratio: 12, real: [3300, 5000], spacing: 10, rows: 7 },
    vac: { v: 0, ratio: 0, real: [0, 0], spacing: 0, rows: 0 },
  };
  const LANE = 470;                // 喇叭到耳朵的距離（遊戲格）
  const travelTime = (medium, dist = LANE) => { const m = MEDIA[medium]; if (!m) throw new RangeError('medium'); return m.v > 0 ? dist / m.v : Infinity; };

  // 手指拖喇叭的「振動」：位移 d 在 -1 到 1。用遲滯找出每一次「推到最前面」和「拉到最後面」。
  const HYST = 0.1;                // 至少要動這麼多才算一次推或拉
  const SWING_KEEP = 1.0;          // 振幅看最近 1 秒內的擺動
  const PUSH_KEEP = 3.5;           // 頻率看最近 3.5 秒內、最後幾次「推」的間隔
  function tracker() { return { dir: 1, ext: 0, extT: 0, last: 0, pushes: [], swings: [] }; }
  /** 加進一個新的位移樣本，回傳新的追蹤狀態（不改舊的）。 */
  function track(tr, t, d) {
    const n = { ...tr, pushes: tr.pushes.filter((p) => t - p <= PUSH_KEEP), swings: tr.swings.filter((s) => t - s.t <= SWING_KEEP) };
    if (n.dir > 0) {
      if (d > n.ext) { n.ext = d; n.extT = t; }
      else if (d < n.ext - HYST) { n.pushes.push(n.extT); n.swings.push({ t: n.extT, a: Math.abs(n.ext - n.last) / 2 }); n.last = n.ext; n.dir = -1; n.ext = d; n.extT = t; }
    } else if (d < n.ext) { n.ext = d; n.extT = t; }
    else if (d > n.ext + HYST) { n.swings.push({ t: n.extT, a: Math.abs(n.ext - n.last) / 2 }); n.last = n.ext; n.dir = 1; n.ext = d; n.extT = t; }
    return n;
  }
  /** 現在的振動：amp 振幅（0–1，大小聲）、f 每秒推幾次（頻率，高低音）。停下來就是 0。 */
  function measure(tr, t) {
    const sw = tr.swings.filter((s) => t - s.t <= SWING_KEEP);
    const amp = sw.length ? Math.min(1, sw.slice(-2).reduce((a, s) => a + s.a, 0) / Math.min(2, sw.length)) : 0;
    const ps = tr.pushes.filter((p) => t - p <= PUSH_KEEP);
    let f = 0;
    if (ps.length >= 2) {
      const k = Math.min(3, ps.length), span = ps[ps.length - 1] - ps[ps.length - k], period = span / (k - 1);
      if (period > 0 && t - ps[ps.length - 1] < Math.max(0.6, period * 1.6)) f = 1 / period;
    }
    return { amp: sw.length ? amp : 0, f: amp > 0.04 ? f : 0 };
  }
  /** 遊戲的「每秒推幾次」換成聽得到的音高（赫茲）：推兩倍快，音高大約高八度多一點。 */
  const toneHz = (f) => clamp(140 * Math.pow(2, (f - 1) / 1.5), 110, 1400);

  // 大小聲和高低音的門檻（遊戲的設定）
  const LOUD = { soft: 0.22, loud: 0.8, loudTime: 0.3 };
  const PITCH = { low: [0.6, 1.9], high: [3.0, 20] };
  const loudness = (amp) => (amp < LOUD.soft ? 'soft' : amp > LOUD.loud ? 'loud' : 'ok');
  const pitchBand = (f) => (f >= PITCH.high[0] ? 'high' : f >= PITCH.low[0] && f <= PITCH.low[1] ? 'low' : f > 0 ? 'mid' : 'none');

  const LEVELS = [
    { id: 'bear', kind: 'loud', medium: 'air', time: 20, need: 2.5, star: [8, 13] },
    { id: 'glass', kind: 'pitch', medium: 'air', time: 25, need: 1.6, vase: 2.4, star: [9, 15] },
    { id: 'race', kind: 'race', lanes: ['air', 'water', 'wood', 'vac'] },
    { id: 'thunder', kind: 'thunder', storms: [3, 2, 1] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 第 1 關：叫醒小熊。recv 是耳朵「聽到」的振動。回傳新狀態和結果（ok／loud／soft／null）。 */
  function bearStep(st, recv, dt, lv = LEVELS[0]) {
    const n = { ...st, t: st.t + dt };
    if (recv.amp > LOUD.loud) n.loudT = st.loudT + dt; else n.loudT = Math.max(0, st.loudT - dt);
    if (n.loudT >= LOUD.loudTime) return { st: n, end: 'loud' };
    if (recv.amp >= LOUD.soft && recv.amp <= LOUD.loud) n.prog = Math.min(lv.need, st.prog + dt);
    if (n.prog >= lv.need) return { st: n, end: 'ok' };
    if (n.t >= lv.time) return { st: n, end: 'soft' };
    return { st: n, end: null };
  }
  /** 第 2 關：震碎冰杯。小冰杯喜歡高音（推得快），奶奶的大花瓶喜歡低音（推得慢）。 */
  function glassStep(st, recv, dt, lv = LEVELS[1]) {
    const n = { ...st, t: st.t + dt };
    const heard = recv.amp >= LOUD.soft, band = pitchBand(recv.f);
    n.cup = heard && band === 'high' ? st.cup + dt : Math.max(0, st.cup - dt * 0.6);
    n.vase = heard && band === 'low' ? st.vase + dt : Math.max(0, st.vase - dt * 0.6);
    if (n.cup >= lv.need) return { st: n, end: 'ok' };
    if (n.vase >= lv.vase) return { st: n, end: 'vase' };
    if (n.t >= lv.time) return { st: n, end: 'slow' };
    return { st: n, end: null };
  }
  /** 第 3 關：四條跑道一起推一下，誰先到耳朵？回傳抵達的先後（真空永遠到不了）。 */
  const raceOrder = (lanes = LEVELS[2].lanes) => lanes.filter((m) => MEDIA[m].v > 0).sort((a, b) => travelTime(a) - travelTime(b));
  const raceResult = (bet) => (bet === raceOrder()[0] ? 'ok' : bet);

  // 第 4 關：數秒算打雷有多遠。光幾乎一下子就到；聲音大約每 3 秒走 1 公里。
  const SEC_PER_KM = 3;
  const thunderDelay = (km) => km * SEC_PER_KM;
  const kmFromSeconds = (s) => s / SEC_PER_KM;
  /** 按「聽到了」：太早（雷聲還沒到）、剛好、或太晚才按。 */
  function judgeHear(pressT, arriveT) {
    if (pressT < arriveT - 0.15) return 'early';
    if (pressT > arriveT + 3) return 'late';
    return 'ok';
  }
  /** 算距離的三個選項：對的、忘了除以 3（把秒數當公里）、差一公里。 */
  function kmChoices(km) {
    const set = [km, km * SEC_PER_KM, km === 1 ? 2 : km - 1];
    return [...new Set(set)].sort((a, b) => a - b);
  }
  const SAFE = ['house', 'ball', 'tree'];

  /** 星星：前兩關看用了幾秒，後兩關看試了幾次。 */
  function stars(lv, { time = 0, tries = 1 } = {}) {
    if (lv.star) return time <= lv.star[0] ? 3 : time <= lv.star[1] ? 2 : 1;
    return tries <= 1 ? 3 : tries === 2 ? 2 : 1;
  }

  // ---------- 熱的魔法師 ----------
  // 溫度用攝氏度。小精靈的平均速度和「絕對溫度」的平方根成正比（從絕對零度 −273.15°C 算起）。
  const HEAT = { ZERO: -273.15, ROOM: 25, PALM: 37, ICECREAM: 0, GALLIUM: 29.76, DEATH_VALLEY: 56.7, VOSTOK: -89.2 };
  const speed = (T) => Math.sqrt(Math.max(0, T - HEAT.ZERO) / (HEAT.ROOM - HEAT.ZERO));
  /** 往 target 靠近，tau 秒大約走完 63%。 */
  const approach = (T, target, tau, dt) => target + (T - target) * Math.exp(-dt / tau);
  const MISSIONS = [
    { id: 'icecream', start: -12, rest: -12, melt: HEAT.ICECREAM, k: 0.02 },
    { id: 'gallium', start: 24, rest: 24, melt: HEAT.GALLIUM, k: 0.07 },
    { id: 'pump', start: 25, strokes: 10, warm: 2.2 },
    { id: 'spray', start: 25, frost: -5, rate: 4, floor: -20 },
    { id: 'extreme', start: 25, top: 80 },
  ];
  const mission = (i) => { const m = MISSIONS[i]; if (!m) throw new RangeError('mission'); return m; };
  /** 手心捧著：慢慢變成手的溫度；放下：慢慢回到原來的溫度。 */
  const palmStep = (T, holding, m, dt) => approach(T, holding ? HEAT.PALM : m.rest, holding ? 2.6 : 6, dt);
  /** 融化進度（0–1）：比熔點熱越多，化得越快。 */
  const meltStep = (p, T, m, dt) => (T > m.melt ? Math.min(1, p + (T - m.melt) * m.k * dt) : p);
  /** 打氣筒：空氣被壓到原來的 v（0–1）倍時的溫度（沒有熱跑掉的理想情況，空氣的 γ = 1.4）。 */
  const gasTemp = (T0, v) => (T0 - HEAT.ZERO) * Math.pow(1 / clamp(v, 0.2, 1), 0.4) + HEAT.ZERO;
  /** 噴霧罐：按住噴，罐子越來越冷；放開，慢慢回到室溫。 */
  const sprayStep = (T, spraying, m, dt) => (spraying ? Math.max(m.floor, T - m.rate * dt) : approach(T, HEAT.ROOM, 8, dt));
  /** 魔法溫度計：dir 1 加熱、-1 降溫，按越久變越快；越接近絕對零度越難降，永遠到不了。 */
  function thermoStep(T, dir, hold, dt, m = MISSIONS[4]) {
    if (!dir) return T;
    const r = Math.min(140, 18 * (1 + hold * 1.6));
    if (dir > 0) return Math.min(m.top, T + r * dt);
    const n = T - r * dt;
    if (n > -255) return n;
    return HEAT.ZERO + (Math.min(T, -255) - HEAT.ZERO) * Math.exp(-dt * 0.9);   // 剩下的距離每秒少一點，但不會變成 0
  }
  const nearZero = (T) => T - HEAT.ZERO < 0.5;
  const EXTREMES = [
    { id: 'deathvalley', T: HEAT.DEATH_VALLEY, hit: (T) => T >= HEAT.DEATH_VALLEY },
    { id: 'vostok', T: HEAT.VOSTOK, hit: (T) => T <= HEAT.VOSTOK },
    { id: 'zero', T: HEAT.ZERO, hit: nearZero },
  ];

  const SOUND_CARDS = ['bear', 'glass', 'race', 'thunder', 'loud'];
  const HEAT_CARDS = ['gallium', 'deathvalley', 'vostok', 'zero'];

  const api = {
    MEDIA, LANE, AIR_V, travelTime, HYST, tracker, track, measure, toneHz, LOUD, PITCH, loudness, pitchBand,
    LEVELS, level, bearStep, glassStep, raceOrder, raceResult, SEC_PER_KM, thunderDelay, kmFromSeconds, judgeHear, kmChoices, SAFE, stars,
    HEAT, speed, approach, MISSIONS, mission, palmStep, meltStep, gasTemp, sprayStep, thermoStep, nearZero, EXTREMES, SOUND_CARDS, HEAT_CARDS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SoundheatModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
