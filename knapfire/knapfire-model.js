'use strict';
// 敲出手斧、辦第一場 BBQ 的規則和數字：
// 敲石頭工坊——敲的邊角度要小於 90 度、力氣要剛好（太輕敲不下來、太重整顆裂開），兩面輪流打，照水滴形的輪廓打出對稱的阿舍利手斧；
// 第一場 BBQ——顧好營火、把食物烤熟、用石片把肉切小塊，咀嚼的時間變短，省下來的能量給大腦。
// 純函式，可以用 node 測，畫面在 knapfire.js。
(function (root) {
  // ---------- 小工具 ----------
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  /** 固定種子的亂數（每次的石頭都長一樣，測試才穩定）。 */
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- 敲石頭工坊 ----------
  // 石頭用「從中心往外 72 個方向的半徑」表示（單位是遊戲格，大約 1 公分），θ 從右邊開始、逆時針，往上是 90 度。
  const N = 72;
  const DTH = (Math.PI * 2) / N;
  const theta = (k) => k * DTH;
  const wrap = (k) => ((k % N) + N) % N;
  const BLUNT = 90;        // 邊的角度要小於 90 度才敲得下石片（像楔子）；大於等於 90 度，石錘會彈開
  const DMAX = 3.0;        // 力氣最大時，石片最深打進去幾格
  const NOTCH = 1.4;       // 手斧關：打進虛線輪廓裡面超過這麼多格＝打出一個大缺口
  const CHARGE = 0.62;     // 按住時，力氣每秒增加多少（到 1 之後會掉回來，像鐘擺）
  const TAP = 0.12;        // 按不到這麼久＝只是瞄準，不算敲
  const SYM = 0.8;         // 手斧關：對稱度 80% 以上多一顆星
  const BIG = 1.8;         // 第 2 關：石片深度 1.8 格以上才算「大石片」

  // 關卡：rx、ry 石頭的大小；pMin 太輕的界線；brk 會裂開的力氣（石頭越小越低）；strikes 可以敲幾下；par 標準次數；time 時間限制（秒）
  const LEVELS = [
    { id: 'chopper', seed: 11, rx: 7.6, ry: 6.3, bump: 0.35, pMin: 0.2, brk: 0.92, strikes: 10, par: 5, goal: 'edge', need: 3, zone: [-50, 50] },
    { id: 'flake', seed: 23, rx: 8.4, ry: 7.2, bump: 0.4, pMin: 0.2, brk: 0.9, strikes: 8, par: 3, goal: 'big', need: 2 },
    { id: 'handaxe', seed: 37, rx: 7.3, ry: 10.3, bump: 0.35, pMin: 0.2, brk: 0.94, strikes: 30, par: 20, goal: 'shape', fit: 0.85, flip: true, lop: 1.3, lopAt: 20 },
    { id: 'kokiselei', seed: 41, rx: 7.8, ry: 10.8, bump: 0.55, pMin: 0.3, brk: 0.86, strikes: 34, par: 26, goal: 'shape', fit: 0.85, flip: true, time: 150, lop: 1.6, lopAt: 160 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 水滴形手斧的輪廓（尖的那頭朝上）：x = 7 sin t · sin(t/2)，y = 9 cos t，往下移一點讓中心在石頭中間。 */
  const TEAR = Array.from({ length: 240 }, (_, n) => { const t = (n / 240) * Math.PI * 2; return [6.6 * Math.sin(t) * Math.sin(t / 2), 9.1 * Math.cos(t) - 0.6]; });
  /** 從中心往 θ 方向射出去，碰到多邊形的距離。 */
  function rayHit(poly, th) {
    const dx = Math.cos(th), dy = Math.sin(th);
    let best = Infinity;
    for (let n = 0; n < poly.length; n++) {
      const [x1, y1] = poly[n], [x2, y2] = poly[(n + 1) % poly.length];
      const ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-12) continue;
      const t = (x1 * ey - y1 * ex) / den, u = (x1 * dy - y1 * dx) / den;
      if (t > 0 && u >= 0 && u <= 1) best = Math.min(best, t);
    }
    return best;
  }
  const TARGET = Array.from({ length: N }, (_, k) => rayHit(TEAR, theta(k)));
  const target = (i) => (level(i).goal === 'shape' ? TARGET : null);
  /** 鏡像的方向（左右對稱，以往上的軸為準）：θ → 180° − θ */
  const mirror = (k) => wrap(N / 2 - k);
  const inZone = (i, k) => { const z = level(i).zone; if (!z) return false; let d = (theta(k) * 180) / Math.PI; if (d > 180) d -= 360; return d >= z[0] && d <= z[1]; };

  /** 面積（多邊形）。 */
  function area(r) { let a = 0; for (let k = 0; k < N; k++) a += 0.5 * r[k] * r[wrap(k + 1)] * Math.sin(DTH); return a; }
  /** 一開始的鵝卵石：橢圓加上一點點凹凸。每一面的邊角度：綠色（小於 90 度）是可以敲的地方。 */
  function newCore(i) {
    const L = level(i), rnd = rng(L.seed);
    const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
    const r = Array.from({ length: N }, (_, k) => {
      const th = theta(k), base = 1 / Math.sqrt((Math.cos(th) / L.rx) ** 2 + (Math.sin(th) / L.ry) ** 2);
      return base + L.bump * (Math.sin(2 * th + ph[0]) * 0.6 + Math.sin(3 * th + ph[1]) * 0.5 + Math.sin(5 * th + ph[2]) * 0.3) + (L.lop || 0) * Math.cos(th - (L.lopAt || 0) * Math.PI / 180);
    });
    if (L.goal === 'shape') for (let k = 0; k < N; k++) r[k] = Math.max(r[k], TARGET[k] + 0.6); // 石頭一定比手斧大
    const ang = [[], []];
    for (let k = 0; k < N; k++) {
      const th = theta(k), j = rnd();
      let a0 = 104 + j * 12, a1 = 104 + rnd() * 12;
      if (L.id === 'chopper') { if (inZone(i, k)) a0 = 72 + j * 12; }
      else if (L.id === 'flake') { for (const c of [15, 140, 255]) { let d = Math.abs((th * 180) / Math.PI - c); d = Math.min(d, 360 - d); if (d <= 26) a0 = 70 + j * 14; } }
      else {   // 手斧：兩面的綠色邊錯開，要翻面才找得到
        const w = Math.sin(3 * th + 0.4);
        if (w > 0.15) a0 = 70 + j * 14;
        if (w < -0.15) a1 = 70 + rnd() * 14;
      }
      ang[0].push(Math.round(a0)); ang[1].push(Math.round(a1));
    }
    const a = area(r);
    const T = target(i), excess0 = T ? r.reduce((s, v, k) => s + Math.max(0, v - T[k]), 0) : 0;
    return { r, ang, face: 0, scars: [], flakes: [], strikes: 0, bounces: 0, weaks: 0, flips: 0, t: 0, area0: a, excess0, res: null };
  }
  const sizeK = (c) => Math.sqrt(area(c.r) / c.area0);
  /** 會裂開的力氣：石頭越小越容易碎。 */
  const brkLimit = (c, i) => level(i).brk * (0.6 + 0.4 * sizeK(c));
  /** 力氣 p（0–1）打下來的石片有多深。 */
  const depthFor = (p, i) => { const L = level(i); return DMAX * clamp((p - L.pMin) / (1 - L.pMin), 0, 1); };
  const powerFor = (d, i) => { const L = level(i); return L.pMin + (d / DMAX) * (1 - L.pMin); };
  /** 石片的寬度（格）：越深越寬。 */
  const widthFor = (d) => 0.9 + 0.85 * d;
  /** 在 k 打下深 d 的石片，每個方向會少掉多少。 */
  function removal(c, k, d) {
    const w = widthFor(d), out = new Array(N).fill(0);
    for (let dk = -N / 2; dk < N / 2; dk++) {
      const j = wrap(k + dk), s = Math.abs(dk) * DTH * c.r[k];
      if (s < w) out[j] = d * (1 - (s / w) ** 2);
    }
    return out;
  }
  /** 現在這一面、在 k 的邊角度。 */
  const angleAt = (c, k) => c.ang[c.face][wrap(k)];
  /** 按住多久＝多大力氣（像鐘擺：0 → 1 → 0）。 */
  const powerAt = (hold) => { const x = (hold * CHARGE) % 2; return x <= 1 ? x : 2 - x; };

  /** 敲一下：k 是位置、p 是力氣。回傳 {core, out}，out.type：flake 打下石片、bounce 太鈍彈開、weak 太輕、break 裂開。 */
  function strike(c, i, k, p) {
    if (c.res) return { core: c, out: { type: 'none' } };
    k = wrap(k);
    const L = level(i), n = { ...c, r: c.r.slice(), ang: [c.ang[0].slice(), c.ang[1].slice()], scars: c.scars.slice(), flakes: c.flakes.slice(), strikes: c.strikes + 1 };
    const a = angleAt(c, k);
    let out;
    if (p > brkLimit(c, i)) { out = { type: 'break', k }; n.res = 'break'; }
    else if (a >= BLUNT) { out = { type: 'bounce', k, a }; n.bounces = c.bounces + 1; }
    else if (p < L.pMin) { out = { type: 'weak', k }; n.weaks = c.weaks + 1; }
    else {
      const d = depthFor(p, i), rem = removal(c, k, d), f = c.face;
      for (let j = 0; j < N; j++) if (rem[j] > 0) {
        n.r[j] = Math.max(1.2, n.r[j] - rem[j]);
        if (rem[j] > 0.3 * d) { n.ang[f][j] = 96 + ((j * 7) % 9); n.ang[1 - f][j] = 66 + ((j * 5) % 3) * 5; }   // 這一面變鈍，另一面變成好敲的邊
      }
      const big = d >= BIG;
      out = { type: 'flake', k, d, w: widthFor(d), big };
      n.scars.push({ k, d, w: widthFor(d), face: f });
      n.flakes.push({ k, d, big, zone: inZone(i, k) });
    }
    if (!n.res) n.res = check(n, i);
    return { core: n, out };
  }
  function flip(c) { return c.res ? c : { ...c, face: 1 - c.face, flips: c.flips + 1 }; }
  /** 手斧關：多出來的石頭打掉了多少（0–1）。 */
  function progress(c, i) {
    const T = target(i);
    if (!T) { const L = level(i); return clamp((L.goal === 'edge' ? c.flakes.filter((f) => f.zone).length : c.flakes.filter((f) => f.big).length) / L.need, 0, 1); }
    const ex = c.r.reduce((s, v, k) => s + Math.max(0, v - T[k]), 0);
    return clamp(1 - ex / c.excess0, 0, 1);
  }
  /** 左右對稱的程度（0–1）。 */
  function symmetry(c) {
    let diff = 0, sum = 0;
    for (let k = 0; k < N; k++) { const m = mirror(k); diff += Math.abs(c.r[k] - c.r[m]); sum += c.r[k] + c.r[m]; }
    return clamp(1 - (diff / sum) * 8, 0, 1);
  }
  /** 最深的缺口（打進輪廓裡面幾格，0＝沒有）。 */
  function notchDepth(c, i) { const T = target(i); if (!T) return 0; let m = 0; for (let k = 0; k < N; k++) m = Math.max(m, T[k] - c.r[k]); return m; }
  function check(c, i) {
    const L = level(i);
    if (L.goal === 'shape' && notchDepth(c, i) > NOTCH) return 'notch';
    if (progress(c, i) >= (L.goal === 'shape' ? L.fit : 1)) return 'win';
    if (c.strikes >= L.strikes) return 'out';
    return null;
  }
  /** 時間（只有最後一關有限制）。 */
  function tick(c, i, dt) {
    if (c.res) return c;
    const L = level(i), n = { ...c, t: c.t + dt };
    if (L.time && n.t >= L.time) n.res = 'dark';
    return n;
  }
  /** 星星：完成 1 顆；第 1、2 關：標準次數內 1 顆、沒有敲到鈍的邊 1 顆；手斧關：對稱 80% 以上 1 顆、標準次數內 1 顆。 */
  function stars(c, i) {
    if (c.res !== 'win') return 0;
    const L = level(i);
    if (L.goal === 'shape') return 1 + (symmetry(c) >= SYM ? 1 : 0) + (c.strikes <= L.par ? 1 : 0);
    return 1 + (c.strikes <= L.par ? 1 : 0) + (c.bounces === 0 ? 1 : 0);
  }
  /** 隊長示範：找綠色的邊、選剛好的力氣；這一面沒有好敲的地方就翻面。回傳 {flip:true} 或 {k, p}。 */
  function autoplan(c, i) {
    const L = level(i), T = target(i), brk = brkLimit(c, i) - 0.05;
    const green = (face, k) => c.ang[face][k] < BLUNT;
    if (L.goal === 'edge') {
      let best = -1, bs = -1;
      for (let k = 0; k < N; k++) if (inZone(i, k) && green(c.face, k)) { const s = c.r[k]; if (s > bs) { bs = s; best = k; } }
      if (best < 0) best = 0;
      return { k: best, p: Math.min(brk, powerFor(1.3, i)) };
    }
    if (L.goal === 'big') {
      let best = -1, bs = -1;
      for (let k = 0; k < N; k++) if (green(c.face, k)) { let run = 0; for (let d = -3; d <= 3; d++) if (green(c.face, wrap(k + d))) run++; if (run > bs) { bs = run; best = k; } }
      return { k: best < 0 ? 0 : best, p: Math.min(brk, powerFor(BIG + 0.15, i)) };
    }
    // 每個綠色的邊：算出不會打出缺口的深度，和能打掉多少多出來的石頭；凸出來、比另一邊大的地方加分（對稱）
    const dCap = depthFor(brk, i);
    const plan = (face) => {
      let best = null;
      for (let k = 0; k < N; k++) {
        if (!green(face, k)) continue;
        const e = c.r[k] - T[k]; if (e < 0.3) continue;
        let d = Math.min(e * 0.95, dCap), rem;
        for (let n = 0; n < 10; n++) {
          rem = removal(c, k, d); let worst = 0;
          for (let j = 0; j < N; j++) if (rem[j] > 0) worst = Math.max(worst, T[j] - (c.r[j] - rem[j]));
          if (worst <= 0.45) break; d *= 0.82;
        }
        if (d < 0.3) continue;
        let gain = 0; for (let j = 0; j < N; j++) if (rem[j] > 0) gain += Math.min(rem[j], Math.max(0, c.r[j] - T[j]));
        gain *= 1 + 0.35 * Math.sign(c.r[k] - c.r[mirror(k)]);
        if (!best || gain > best.gain) best = { k, d, gain };
      }
      return best;
    };
    const here = plan(c.face), there = L.flip ? plan(1 - c.face) : null;
    if (L.flip && there && (!here || there.gain > here.gain * 1.6)) return { flip: true };
    if (!here) { let k = 0; for (let j = 0; j < N; j++) if (green(c.face, j)) { k = j; break; } return { k, p: clamp(powerFor(0.4, i), L.pMin + 0.01, brk) }; }
    return { k: here.k, p: clamp(powerFor(here.d, i), L.pMin + 0.01, brk) };
  }
  /** 讓隊長從頭打到尾（測試用）。 */
  function simulate(i, maxSteps = 200) {
    let c = newCore(i);
    for (let n = 0; n < maxSteps && !c.res; n++) {
      const a = autoplan(c, i);
      if (a.flip) c = flip(c); else c = strike(c, i, a.k, a.p).core;
    }
    return c;
  }

  // ---------- 第一場 BBQ ----------
  // 單位是遊戲秒、遊戲分，不是真的熱量。
  const FOOD = {
    tuber: { cook: 4.5, chewRaw: 5, chewCooked: 1.6, eRaw: 6, eCooked: 11 },   // 塊莖（像地瓜）：煮熟以後澱粉變軟，好咬又好消化
    meat: { cook: 5.5, chewRaw: 6.5, chewCooked: 2.6, eRaw: 9, eCooked: 13 },  // 肉：生的很韌，要嚼很久
  };
  const SLICE = 0.6;        // 用石片切成小塊：要嚼的時間、烤熟的時間都變成 0.6 倍
  const CHEW_COST = 0.6;    // 嚼一秒用掉的能量（嚼得越久，省下來給大腦的越少）
  const BURNT = { chew: 1.2, e: 2 };
  const DONE = 1, BURN = 2;     // 烤的進度：到 1 熟了，到 2 就焦了
  const WOOD = 25, FUEL_MAX = 100, HOT = 85, LOW = 22;
  const GRILL = 3;
  const START = 3;          // 一開始籃子裡有 3 份，之後每隔幾秒有人帶回來一份
  const NIGHTS = [
    { id: 'n1', day: 50, target: 55, fuel0: 70, decay: 3, every: 5, foods: ['tuber', 'meat', 'tuber', 'meat', 'tuber', 'meat', 'tuber'] },
    { id: 'n2', day: 55, target: 70, fuel0: 60, decay: 3, every: 4.5, wind: [[10, 5], [26, 5], [42, 5]], foods: ['meat', 'tuber', 'meat', 'tuber', 'meat', 'tuber', 'meat', 'tuber'] },
    { id: 'n3', day: 60, target: 75, fuel0: 60, decay: 3, every: 4.5, wind: [[6, 4], [36, 4]], rain: [[14, 9]], hyena: true, foods: ['tuber', 'meat', 'tuber', 'meat', 'meat', 'tuber', 'meat', 'tuber', 'meat'] },
  ];
  const night = (n) => { const x = NIGHTS[n]; if (!x) throw new RangeError('night'); return x; };
  const during = (list, t) => (list || []).some(([a, d]) => t >= a && t < a + d);
  function bbqStart(n) {
    const N0 = night(n);
    const all = N0.foods.map((kind, id) => ({ id, kind, cut: false }));
    return { t: 0, fuel: N0.fuel0, minFuel: N0.fuel0, basket: all.slice(0, START), later: all.slice(START), next: N0.every, grill: Array(GRILL).fill(null), plate: [], chew: null, E: 0, eaten: [], burnt: 0, stones: 0, hyena: 0, stolen: 0, res: null, slices: 0, raws: 0 };
  }
  /** 火有多旺：0 熄了、0.5 小火、1 剛好、1.7 太大（烤得快也容易焦）。 */
  const heat = (s) => (s.fuel <= 0 ? 0 : s.fuel < LOW ? 0.5 : s.fuel > HOT ? 1.7 : 1);
  const windy = (s, n) => during(night(n).wind, s.t);
  const rainy = (s, n) => during(night(n).rain, s.t);
  /** 這一秒火會少多少柴。風吹（沒有擋風石）× 3，下雨 × 3。 */
  function burnRate(s, n) { let r = night(n).decay; if (windy(s, n) && s.stones < 3) r *= 3; if (rainy(s, n)) r *= 3; return r; }
  const cookTime = (f) => FOOD[f.kind].cook * (f.cut ? SLICE : 1);
  /** 一份食物：要嚼幾秒、得到多少能量、淨能量（扣掉嚼的力氣）。 */
  function bite(f) {
    let chew, e;
    if (f.burnt) { chew = BURNT.chew; e = BURNT.e; }
    else { const F = FOOD[f.kind]; chew = (f.cooked ? F.chewCooked : F.chewRaw) * (f.cut ? SLICE : 1); e = f.cooked ? F.eCooked : F.eRaw; }
    return { chew, e, net: e - chew * CHEW_COST };
  }
  const copy = (s) => ({ ...s, basket: s.basket.slice(), later: s.later.slice(), grill: s.grill.slice(), plate: s.plate.slice(), eaten: s.eaten.slice() });
  function addWood(s) { if (s.res) return s; const n = copy(s); n.fuel = Math.min(FUEL_MAX, s.fuel + WOOD); return n; }
  function addStone(s) { if (s.res || s.stones >= 3) return s; return { ...copy(s), stones: s.stones + 1 }; }
  /** 用石片把籃子裡的第一塊還沒切的肉切成小塊。 */
  function slice(s) {
    if (s.res) return s;
    const idx = s.basket.findIndex((f) => f.kind === 'meat' && !f.cut); if (idx < 0) return s;
    const n = copy(s); n.basket[idx] = { ...n.basket[idx], cut: true }; n.slices = s.slices + 1; return n;
  }
  /** 把籃子裡的一份放到火邊的石頭上烤。 */
  function toGrill(s, idx = 0) {
    if (s.res) return s;
    const slot = s.grill.indexOf(null); if (slot < 0 || !s.basket[idx]) return s;
    const n = copy(s); const [f] = n.basket.splice(idx, 1); n.grill[slot] = { ...f, c: 0 }; return n;
  }
  /** 把火上的那一份拿去吃（熟的、生的、焦的都可以）。 */
  function serve(s, slot) {
    if (s.res || !s.grill[slot]) return s;
    const n = copy(s), f = n.grill[slot]; n.grill[slot] = null;
    n.plate.push({ ...f, cooked: f.c >= DONE && f.c < BURN, burnt: f.c >= BURN });
    if (f.c >= BURN) n.burnt = s.burnt + 1;
    return n;
  }
  /** 直接生吃籃子裡的一份。 */
  function eatRaw(s, idx = 0) {
    if (s.res || !s.basket[idx]) return s;
    const n = copy(s); const [f] = n.basket.splice(idx, 1); n.plate.push({ ...f, cooked: false, burnt: false }); n.raws = s.raws + 1; return n;
  }
  function bbqStep(s, dt, n) {
    if (s.res) return s;
    const N0 = night(n), m = copy(s);
    m.t = s.t + dt;
    if (m.later.length && m.t >= s.next) { m.basket.push(m.later.shift()); m.next = s.next + N0.every; }   // 採集的人一個一個帶食物回來
    m.fuel = Math.max(0, s.fuel - burnRate(s, n) * dt);
    m.minFuel = Math.min(s.minFuel, m.fuel);
    const h = heat(m);
    m.grill = m.grill.map((f) => (f ? { ...f, c: f.c + (h * dt) / cookTime(f) } : f));
    // 嚼
    if (!m.chew && m.plate.length) { const f = m.plate.shift(); m.chew = { f, left: bite(f).chew, total: bite(f).chew }; }
    if (m.chew) {
      m.chew = { ...m.chew, left: m.chew.left - dt };
      if (m.chew.left <= 0) { const b = bite(m.chew.f); m.E = s.E + b.net; m.eaten.push({ kind: m.chew.f.kind, cooked: m.chew.f.cooked, burnt: m.chew.f.burnt, cut: m.chew.f.cut, chew: b.chew, net: b.net }); m.chew = null; }
    }
    // 鬣狗：火小的時候會靠近，碰到營地就偷走一塊肉
    if (N0.hyena) {
      m.hyena = m.fuel < 30 ? s.hyena + dt * 0.22 : Math.max(0, s.hyena - dt * 0.5);
      if (m.hyena >= 1) {
        m.hyena = 0;
        let idx = m.basket.findIndex((f) => f.kind === 'meat');
        if (idx >= 0) { m.basket.splice(idx, 1); m.stolen = s.stolen + 1; }
        else { idx = m.grill.findIndex((f) => f && f.kind === 'meat'); if (idx >= 0) { m.grill[idx] = null; m.stolen = s.stolen + 1; } }
      }
    }
    if (m.E >= N0.target) m.res = 'win';
    else if (m.fuel <= 0) m.res = 'out';
    else if (m.t >= N0.day) m.res = 'dark';
    else if (!m.basket.length && !m.later.length && !m.plate.length && !m.chew && m.grill.every((f) => !f)) m.res = 'food';
    return m;
  }
  /** 星星：完成 1 顆；沒有烤焦 1 顆；還剩 10 秒以上 1 顆。 */
  function bbqStars(s, n) { if (s.res !== 'win') return 0; return 1 + (s.burnt === 0 ? 1 : 0) + (night(n).day - s.t >= 10 ? 1 : 0); }
  /** 隊長示範：火小了就加柴、先疊擋風石、肉先切、熟了就拿去吃。回傳要做的動作名稱或 null。 */
  function bbqAuto(s, n) {
    if (s.res) return null;
    const N0 = night(n);
    if (N0.wind && s.stones < 3) return 'stone';
    if (s.fuel < 45 || (rainy(s, n) && s.fuel < 70)) return 'wood';
    const ready = s.grill.findIndex((f) => f && f.c >= DONE + 0.05);
    if (ready >= 0) return `serve${ready}`;
    if (s.basket.some((f) => f.kind === 'meat' && !f.cut)) return 'slice';
    if (s.basket.length && s.grill.includes(null) && s.plate.length < 2) return 'grill';
    return null;
  }
  function bbqApply(s, act) {
    if (act === 'wood') return addWood(s);
    if (act === 'stone') return addStone(s);
    if (act === 'slice') return slice(s);
    if (act === 'grill') return toGrill(s, 0);
    if (act === 'raw') return eatRaw(s, 0);
    if (act && act.startsWith('serve')) return serve(s, +act.slice(5));
    return s;
  }
  function bbqSimulate(n, dt = 0.05) {
    let s = bbqStart(n), wait = 0;
    while (!s.res) { wait -= dt; if (wait <= 0) { const a = bbqAuto(s, n); if (a) { s = bbqApply(s, a); wait = 0.6; } } s = bbqStep(s, dt, n); }
    return s;
  }

  // ---------- 收集卡（日期都查過） ----------
  const RECORDS = [
    { id: 'oldowan', date: '' },     // 奧都萬石器：最簡單的石片和砍砸器，大約 260 萬年前開始
    { id: 'habilis', date: '' },     // 巧人：2026 年發表的骨架，手臂又長又有力
    { id: 'goggles', date: '' },     // 實驗考古學家：自己敲石頭研究祖先，戴護目鏡和手套（失敗也拿得到）
    { id: 'runner', date: '' },      // 直立人：腿長、身體修長，可能很會長跑
    { id: 'kokiselei', date: '' },   // 約 176 萬年前，肯亞 Kokiselei：已知最早的阿舍利手斧之一
    { id: 'chew', date: '' },        // 切肉、搗塊莖：嚼的次數和力氣都變少（2016 年的實驗）
    { id: 'wonderwerk', date: '' },  // 約 100 萬年前，南非奇蹟洞：燒過的骨頭和植物灰
    { id: 'dmanisi', date: '' },     // 約 180 萬年前，喬治亞 Dmanisi：非洲以外最早的人類化石之一
  ];

  const api = { N, DTH, theta, wrap, BLUNT, DMAX, NOTCH, CHARGE, TAP, BIG, SYM, LEVELS, level, TEAR, TARGET, target, mirror, inZone, area, newCore, sizeK, brkLimit, depthFor, powerFor, widthFor, removal, angleAt, powerAt, strike, flip, progress, symmetry, notchDepth, check, tick, stars, autoplan, simulate,
    FOOD, SLICE, CHEW_COST, BURNT, DONE, BURN, WOOD, FUEL_MAX, HOT, LOW, GRILL, NIGHTS, night, during, START, bbqStart, heat, windy, rainy, burnRate, cookTime, bite, addWood, addStone, slice, toGrill, serve, eatRaw, bbqStep, bbqStars, bbqAuto, bbqApply, bbqSimulate, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KnapfireModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
