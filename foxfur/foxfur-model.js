'use strict';
// 撐過北極的冬天：毛皮留住空氣層、縮成一團、濕毛不保暖、挖出夏天藏的蛋（北極狐）；
// 再當冬眠動物：降低體溫省電、留力氣醒來，北極地松鼠還要小心別結冰（冬眠）。
// 第二個分頁的資料：海豹鬍鬚追水流、夜裡發光的眼睛、紫外光下會發光的毛、三種牙齒。
// 純函式，可以用 node 測；畫面在 foxfur.js。所有數字都是遊戲的設定，不是真的測量值。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  // ---------- 關卡 ----------
  // fox：北極狐跑回窩。Ta 氣溫（°C）、len 到窩的距離（遊戲公尺）、E0 一開始的能量（0–100）。
  // gust：暴風雪，從 at 秒開始、每 every 秒來一次、每次 dur 秒。caches 夏天藏的蛋、pools 融雪的水坑 [起點, 寬]。
  // hib：冬眠。F0 秋天一開始的脂肪、autumn 秋天吃東西的秒數、days 冬天幾天、dps 每秒過幾天、freeze 結冰線（°C，null＝不會結冰）、
  // ta 洞裡溫度的折線 [第幾天, °C]、par 醒來幾次以內有第三顆星。
  const LEVELS = [
    { id: 'blizzard', kind: 'fox', Ta: -25, len: 60, E0: 45, gust: { at: 7, every: 10, dur: 4 }, caches: [10, 23, 37, 50], pools: [] },
    { id: 'wet', kind: 'fox', Ta: -30, len: 70, E0: 40, gust: { at: 6, every: 9, dur: 3.5 }, caches: [9, 27.5, 40, 52.5, 65], pools: [[14, 1.5], [21, 1.7], [33, 1.5], [45, 1.8], [58, 1.5]] },
    { id: 'dormouse', kind: 'hib', F0: 22, autumn: 9, gain: 5, days: 180, dps: 10, freeze: null, par: 8, ta: [[0, 8], [40, 4], [75, 3], [85, 11], [100, 11], [110, 3], [150, 3], [180, 9]] },
    { id: 'squirrel', kind: 'hib', F0: 22, autumn: 9, gain: 5, days: 210, dps: 8, freeze: -3, par: 7, ta: [[0, 0], [30, -5], [90, -14], [150, -12], [190, -6], [210, -3]] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  // ---------- 北極狐 ----------
  const RUN = 3.2;          // 跑步（公尺／秒）
  const AIR = 0.5, LEAP_V = 5.6;   // 跳一次在空中 0.5 秒，往前 2.8 公尺
  const LEAP = AIR * LEAP_V;
  const DIG = 0.5;          // 挖一次要 0.5 秒（停下來）
  const EGG = 18;           // 一顆蛋 +18 能量
  const REACH = 0.9;        // 鼻子離藏蛋的地方多近才挖得到
  const TB0 = 38.5, COLD = 35;   // 正常體溫；低於 35 °C 就失溫（遊戲的紅線）
  const G_OPEN = 0.03, G_CURL = 0.011;   // 毛平平的、站著跑 vs 毛蓬起來縮成一團：散熱的快慢（熱導，遊戲單位）
  const WIND_OPEN = 2.0, WIND_CURL = 0.6;   // 風讓散熱變快幾倍（縮成一團比較不怕風）
  const WET = 1.4;          // 毛濕透了：散熱多 1.4 倍（水把毛裡的空氣擠掉）
  const DRY = 0.25;         // 每秒甩乾多少
  const BASAL = 0.6, RUN_HEAT = 0.5, MAX_EXTRA = 2.4;   // 基礎代謝、跑步多出來的熱、最多還能多燒多少來發熱（發抖）
  const BURN = 0.42;        // 每 1 單位的熱要用掉多少能量
  const REWARM = 0.5;       // 有多的熱，體溫回升的快慢
  const DROP = 0.55;        // 熱不夠，體溫下降的快慢

  function gust(i, t) {
    const g = level(i).gust; if (!g || t < g.at) return 0;
    const ph = (t - g.at) % g.every;
    if (ph > g.dur) return 0;
    return Math.min(smooth(ph / 0.6), smooth((g.dur - ph) / 0.6));
  }
  /** 下一次暴風雪還有幾秒（現在正在吹就是 0）。 */
  function gustIn(i, t) {
    const g = level(i).gust; if (!g) return Infinity;
    if (t < g.at) return g.at - t;
    const ph = (t - g.at) % g.every;
    return ph <= g.dur ? 0 : g.every - ph;
  }
  const inPool = (i, x) => level(i).pools.some(([a, w]) => x >= a && x <= a + w);
  /** 前面最近的水坑（還沒經過的）。 */
  function poolAhead(i, x) { let best = null; for (const [a, w] of level(i).pools) if (a + w > x && (!best || a < best[0])) best = [a, w]; return best; }
  /** 按「動作」會做什麼：前面 3 公尺內有水坑就跳，不然就挖。 */
  function actionKind(s, i) { const p = poolAhead(i, s.x); return p && p[0] - s.x < 3 && p[0] - s.x > -p[1] ? 'leap' : 'dig'; }

  function foxStart(i) {
    const l = level(i);
    return { kind: 'fox', x: 0, t: 0, E: l.E0, Tb: TB0, minTb: TB0, wet: 0, air: 0, dig: 0, digHit: null, curl: false, moving: false, taken: [], eggs: 0, digs: 0, leaps: 0, splashes: 0, loss: 0, cap: 0, wind: 0, res: null };
  }
  /** 往前算 dt 秒。inp：{ curl 按住縮成一團, act 這一格按了動作鍵 }。 */
  function foxStep(s0, inp, dt, i) {
    if (s0.res) return s0;
    const l = level(i), s = { ...s0, taken: s0.taken };
    s.t += dt;
    const wind = gust(i, s.t); s.wind = wind;
    const busy = s.air > 0 || s.dig > 0;
    s.curl = !!inp.curl && !busy;
    if (inp.act && !busy && !s.curl) {
      if (actionKind(s, i) === 'leap') { s.air = AIR; s.leaps++; s.E -= 0.6; }
      else {
        s.dig = DIG; s.digs++; s.E -= 0.3;
        const k = l.caches.findIndex((c, n) => !s.taken.includes(n) && Math.abs(c - s.x) < REACH);
        s.digHit = k >= 0 ? k : -1;
        if (k >= 0) { s.taken = [...s.taken, k]; s.eggs++; s.E = Math.min(100, s.E + EGG); }
      }
    }
    // 移動
    let v = 0;
    if (s.air > 0) { v = LEAP_V; s.air = Math.max(0, s.air - dt); }
    else if (s.dig > 0) { s.dig = Math.max(0, s.dig - dt); }
    else if (!s.curl) v = inPool(i, s.x) ? 1.4 : RUN;
    s.moving = v > 0 && s.air <= 0;
    s.x += v * dt;
    // 掉進水坑：毛濕透
    if (s.air <= 0 && inPool(i, s.x)) { if (s.wet < 0.95) s.splashes++; s.wet = 1; }
    else s.wet = Math.max(0, s.wet - DRY * dt);
    // 熱：散掉的熱 vs 身體能做出來的熱
    const G = s.curl ? G_CURL : G_OPEN, windMul = 1 + (s.curl ? WIND_CURL : WIND_OPEN) * wind, wetMul = 1 + WET * s.wet;
    const loss = G * (s.Tb - l.Ta) * windMul * wetMul;
    const free = BASAL + (v > 0 ? RUN_HEAT : 0), cap = free + MAX_EXTRA;
    let extra;
    if (loss <= cap) {
      extra = Math.max(0, loss - free);
      if (s.Tb < TB0) { // 有多的熱：拿來把體溫暖回來（也要燒能量）
        const surplus = cap - loss;
        s.Tb += Math.min(TB0 - s.Tb, surplus * REWARM * dt);
        extra += Math.min(MAX_EXTRA - extra, surplus) * 0.5;
      }
    } else { extra = MAX_EXTRA; s.Tb -= (loss - cap) * DROP * dt; }
    s.loss = loss; s.cap = cap;
    s.E -= (free + extra) * BURN * dt;
    s.minTb = Math.min(s.minTb, s.Tb);
    if (s.x >= l.len) { s.x = l.len; s.res = 'den'; }
    else if (s.Tb <= COLD) s.res = 'cold';
    else if (s.E <= 0) { s.E = 0; s.res = 'hungry'; }
    return s;
  }
  /** 隊長示範／自動過關：暴風雪來之前縮成一團、水坑前跳、藏蛋上面挖。 */
  function foxAuto(s, i) {
    const l = level(i), soon = gustIn(i, s.t);
    const inp = { curl: false, act: false };
    if (s.air > 0 || s.dig > 0) return inp;
    if ((gust(i, s.t) > 0.05 || soon < 0.35) && !inPool(i, s.x)) { inp.curl = true; return inp; }
    const p = poolAhead(i, s.x);
    if (p && p[0] - s.x > 0.05 && p[0] - s.x < 0.55 && soon > AIR + 0.4) { inp.act = true; return inp; }
    if (p && p[0] - s.x > 0 && p[0] - s.x < 0.6 && soon <= AIR + 0.4) { inp.curl = true; return inp; }   // 跳到一半暴風雪就來了：先停在水坑前
    const k = l.caches.findIndex((c, n) => !s.taken.includes(n) && Math.abs(c - s.x) < 0.35);
    if (k >= 0 && actionKind(s, i) === 'dig') inp.act = true;
    return inp;
  }

  // ---------- 冬眠 ----------
  const TB_WARM = 37;
  const AWAKE = 0.9;        // 醒著（37 °C）每天用掉的脂肪
  const PER_DEG = 0.13;     // 把身體暖 1 °C 要用掉的脂肪
  const HEAT_RATE = 4;      // 冬眠中放開按鈕：身體自己發熱，每秒 +4 °C
  const AROUSE_RATE = 26;   // 定時醒來：每秒 +26 °C（很快就暖到 37 °C）
  const AWAKE_DAYS = 0.5;   // 醒來後要清醒半天，才能再睡
  const ITEM_TRAVEL = 1.4, ITEM_EVERY = 0.62, ITEM_WIN = 0.17, MISS_LOCK = 0.35;
  const WINTER_PAUSE = 1.2; // 冬天開始前停一下，讓小朋友準備按住
  /** 冬眠的時候每天用掉的脂肪：體溫每低 10 °C，只剩 1/2.5（遊戲的設定）。 */
  const torporCost = (Tb) => AWAKE * Math.pow(2.5, (Math.min(TB_WARM, Tb) - TB_WARM) / 10);
  /** 睡多久就要醒來一次（天）：體溫越低，可以睡越久（遊戲的設定）。 */
  const bout = (Tb) => clamp(30 * Math.pow(2, -(Tb - 2) / 8), 3, 32);
  function taAt(i, day) {
    const P = level(i).ta;
    if (day <= P[0][0]) return P[0][1];
    for (let k = 1; k < P.length; k++) if (day <= P[k][0]) { const [a, ta] = P[k - 1], [b, tb] = P[k]; return ta + (tb - ta) * (day - a) / (b - a); }
    return P[P.length - 1][1];
  }
  /** 春天醒來要用掉多少脂肪：從現在的體溫暖到 37 °C。 */
  const springNeed = (Tb) => Math.max(0, TB_WARM - Tb) * PER_DEG;
  const itemCount = (i) => Math.floor(level(i).autumn / ITEM_EVERY);
  function hibStart(i) {
    const l = level(i);
    return { kind: 'hib', phase: 'autumn', t: 0, F: l.F0, Tb: TB_WARM, minTb: TB_WARM, mode: 'awake', W: 0, day: 0, arousals: 0, selfWakes: 0, ice: 0, maxIce: 0, eaten: [], missed: 0, lock: 0, chomp: 0, awakeLeft: 0, pause: 0, res: null, wakeT: 0 };
  }
  /** 第 k 顆食物什麼時候到嘴邊。 */
  const itemArrive = (k) => 0.4 + k * ITEM_EVERY + ITEM_TRAVEL;
  function hibStep(s0, inp, dt, i) {
    if (s0.res) return s0;
    const l = level(i), s = { ...s0 };
    s.t += dt;
    if (s.phase === 'autumn') {
      s.lock = Math.max(0, s.lock - dt); s.chomp = Math.max(0, s.chomp - dt);
      if (inp.act && s.lock <= 0) {
        s.chomp = 0.22;
        let hit = -1;
        for (let k = 0; k < itemCount(i); k++) if (!s.eaten.includes(k) && Math.abs(s.t - itemArrive(k)) <= ITEM_WIN) { hit = k; break; }
        if (hit >= 0) { s.eaten = [...s.eaten, hit]; s.F = Math.min(100, s.F + l.gain); s.lastEat = s.t; }
        else { s.lock = MISS_LOCK; s.lastMiss = s.t; }
      }
      if (s.t >= itemArrive(itemCount(i) - 1) + 0.5) { s.phase = 'winter'; s.pause = WINTER_PAUSE; s.mode = 'awake'; s.Tb = TB_WARM; }
      return s;
    }
    if (s.pause > 0) { s.pause = Math.max(0, s.pause - dt); return s; }
    // 日曆走多快：深冬眠的時候很快；正在醒來、剛醒來、剛開始降溫的時候放慢，才看得清楚（成本照天數算）
    const deep = s.mode === 'torpor' && s.Tb < 10;   // 深深的冬眠
    const fast = deep || (s.mode === 'awake' && s.awakeLeft <= 0);
    s.deep = deep;
    const dd = dt * (fast ? l.dps : s.mode === 'torpor' ? 2 : 1.2), Ta = taAt(i, s.day);
    s.day += dd; s.Ta = Ta;
    const hold = !!inp.hold;
    if (s.mode === 'awake') {
      s.Tb = TB_WARM; s.F -= AWAKE * dd; s.awakeLeft = Math.max(0, s.awakeLeft - dd);
      if (hold && s.awakeLeft <= 0) s.mode = 'torpor';
    } else if (s.mode === 'arousal') {
      const up = Math.min(TB_WARM - s.Tb, AROUSE_RATE * dt);
      s.Tb += up; s.F -= up * PER_DEG + torporCost(s.Tb) * dd;
      if (s.Tb >= TB_WARM - 1e-9) { s.Tb = TB_WARM; s.mode = 'awake'; s.awakeLeft = AWAKE_DAYS; s.W = 0; }
    } else { // torpor：按住＝不發熱、讓體溫往洞裡的溫度掉；放開＝身體自己發熱
      if (hold) {
        const rate = s.Tb > 0 ? 6 + 2.5 * Math.max(0, s.Tb - 4) : 3.5, floor = Ta + 0.3;   // 0 °C 以下降得慢，才來得及控制
        if (s.Tb > floor) s.Tb = Math.max(floor, s.Tb - rate * dt);
        else s.Tb = Math.min(s.Tb + 2 * dt, floor);   // 洞裡變暖：體溫跟著變高
      } else {
        const up = HEAT_RATE * dt; s.Tb += up; s.F -= up * PER_DEG;
        if (s.Tb >= 30) { s.mode = 'arousal'; s.arousals++; s.selfWakes++; s.W = 0; }
      }
      s.F -= torporCost(s.Tb) * dd;
      if (s.Tb < 20) s.W += dd / bout(s.Tb);   // 睡醒鬧鐘：體溫越高走越快
      if (s.W >= 1 && s.mode === 'torpor') { s.mode = 'arousal'; s.arousals++; s.W = 0; s.wakeT = s.t; }
      if (l.freeze !== null && s.Tb < l.freeze) s.ice = Math.min(1, s.ice + dt / 0.8); else s.ice = Math.max(0, s.ice - dt * 0.6);
      s.maxIce = Math.max(s.maxIce, s.ice);
    }
    s.minTb = Math.min(s.minTb, s.Tb);
    if (s.ice >= 1) { s.res = 'frozen'; return s; }
    if (s.F <= 0) { s.F = 0; s.res = 'empty'; return s; }
    if (s.day >= l.days) {
      const need = springNeed(s.Tb);
      if (s.F >= need) { s.F -= need; s.spring = need; s.res = 'spring'; }
      else { s.spring = need; s.res = 'nowake'; }
    }
    return s;
  }
  function hibAuto(s, i) {
    const l = level(i);
    if (s.phase === 'autumn') {
      for (let k = 0; k < itemCount(i); k++) if (!s.eaten.includes(k) && Math.abs(s.t - itemArrive(k)) <= 0.04) return { act: true };
      return { act: false };
    }
    if (l.freeze !== null && s.mode === 'torpor' && s.Tb < l.freeze + 0.9) return { hold: false };
    return { hold: true };
  }

  // ---------- 星星 ----------
  function stars(s, i) {
    const l = level(i);
    if (l.kind === 'fox') { if (s.res !== 'den') return 0; return 1 + (s.E >= 50 ? 1 : 0) + (s.minTb >= 37 ? 1 : 0); }
    if (s.res !== 'spring') return 0;
    return 1 + (s.F >= 12 ? 1 : 0) + (s.arousals <= l.par ? 1 : 0);
  }
  const start = (i) => (level(i).kind === 'fox' ? foxStart(i) : hibStart(i));
  const step = (s, inp, dt, i) => (level(i).kind === 'fox' ? foxStep(s, inp, dt, i) : hibStep(s, inp, dt, i));
  const autopilot = (s, i) => (level(i).kind === 'fox' ? foxAuto(s, i) : hibAuto(s, i));

  // ---------- 第二分頁：感官和牙齒 ----------
  // 海豹：魚游過留下的水流足跡（畫面座標 -500..500 × -320..320）。每一段足跡越久越弱。
  const TRAIL_TAU = 14;     // 足跡變弱的時間常數（秒，遊戲的設定）
  const TRAIL_LOST = 38;    // 魚游過超過這麼久，足跡就散掉了
  const SEAL_ROUNDS = [
    { wait: 0, seed: 1, wig: 70 },
    { wait: 8, seed: 2, wig: 110 },
    { wait: 16, seed: 3, wig: 140 },
  ];
  /** 第 r 回合的魚路線：一串點 {x, y, at}（at＝魚游過這個點的時間，0 到 2 秒）。 */
  function fishTrail(r) {
    const R = SEAL_ROUNDS[r], pts = [], n = 60, y0 = [-60, 90, -20][r];
    for (let k = 0; k <= n; k++) {
      const f = k / n, x = -430 + 820 * f;
      const y = y0 + R.wig * Math.sin(f * Math.PI * (1.5 + r * 0.5) + R.seed) * Math.sin(f * Math.PI) + 40 * Math.sin(f * 9 + R.seed * 2);
      pts.push({ x, y: clamp(y, -250, 250), at: f * 2 });
    }
    return pts;
  }
  /** 鬍鬚感覺到的水流（0–1）：附近的足跡，越新越強。t＝魚開始游之後過了幾秒。 */
  function whiskerSignal(pts, t, x, y) {
    let best = 0;
    for (const p of pts) {
      if (p.at > t) continue;
      const age = t - p.at, d2 = (p.x - x) ** 2 + (p.y - y) ** 2;
      best = Math.max(best, Math.exp(-d2 / (2 * 55 * 55)) * Math.exp(-age / TRAIL_TAU));
    }
    return best;
  }
  // 夜裡的眼睛：手電筒照到眼睛，後面的脈絡膜毯（反光層）會把光反射回來（眼睛發光）。人沒有，所以不會發光。
  const EYES = [
    { id: 'cat', x: -330, y: 120, col: '#7dff9a', size: 1 },
    { id: 'fox', x: 290, y: 150, col: '#ffe07a', size: 1.1 },
    { id: 'deer', x: 60, y: -40, col: '#eaf6ff', size: 1.3 },
    { id: 'raccoon', x: -90, y: 200, col: '#ffd36b', size: 0.9 },
  ];
  const PERSON = { x: 380, y: -20 };
  // 紫外光燈：博物館的標本在紫外光下會發出螢光（2020–2023 年的研究）。
  const GLOWS = [
    { id: 'platypus', x: -260, y: 230, col: '#6dfff0' },
    { id: 'squirrel', x: 210, y: -150, col: '#ff8fe0' },
    { id: 'wombat', x: 360, y: 210, col: '#b9a8ff' },
  ];
  const BEAM = 110;
  // 牙齒：剪刀牙（肉食，像剪刀一樣剪開肉）、磨盤牙（草食，左右磨碎草）、一直長的門牙（齧齒類，啃硬的東西）。
  const TEETH = ['cut', 'grind', 'gnaw'];
  const FOODS = [
    { id: 'meat', ans: 'cut' },
    { id: 'grass', ans: 'grind' },
    { id: 'wood', ans: 'gnaw' },
    { id: 'leaves', ans: 'grind' },
    { id: 'nut', ans: 'gnaw' },
    { id: 'mouse', ans: 'cut' },
  ];
  const RECORDS = [
    { id: 'fox' }, { id: 'polar' }, { id: 'dormouse' }, { id: 'squirrel' },
    { id: 'fur' }, { id: 'seal' }, { id: 'glow' }, { id: 'beaver' },
  ];

  const api = {
    LEVELS, level, start, step, autopilot, stars,
    gust, gustIn, inPool, poolAhead, actionKind, foxStart, foxStep, foxAuto,
    hibStart, hibStep, hibAuto, taAt, torporCost, bout, springNeed, itemCount, itemArrive,
    RUN, AIR, LEAP, DIG, EGG, REACH, TB0, COLD, TB_WARM, PER_DEG, ITEM_TRAVEL, ITEM_WIN, WINTER_PAUSE,
    TRAIL_TAU, TRAIL_LOST, SEAL_ROUNDS, fishTrail, whiskerSignal, EYES, PERSON, GLOWS, BEAM, TEETH, FOODS, RECORDS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FoxfurModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
