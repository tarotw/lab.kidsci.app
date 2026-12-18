// 箭毒蛙媽媽的愛心便當——規則、數字、計分（純函式為主，可以用 node 測）。
// 玩法一「蛙媽媽外送」：當草莓箭毒蛙媽媽，在雨林地上跳，把背上的蝌蚪一隻一隻送到合適的小水池，
//   再按時回去產「營養卵」；吃螞蟻、甲蟎得到毒素，放進營養卵裡，蝌蚪也變得有毒，蜘蛛就不愛吃。
// 玩法二「雨林研究站」：毒從哪裡來、記地點還是記臉、警告色、誰怕毒。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  /** 一次抽一個數：把種子狀態放在 state 裡，重玩同一個種子會一模一樣。 */
  function draw(s) { s.seed = (s.seed + 0x6D2B79F5) >>> 0; let t = s.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  // ---------- 遊戲設定 ----------
  const DAY = 4;            // 遊戲裡的一天 = 4 秒
  const HOP = 1.2;          // 跳一下多遠（格）
  const HOP_T = 0.26;       // 跳一下幾秒
  const HOP_COST = 0.35;     // 跳一下用掉多少營養
  const CLIMB = 6;          // 爬上樹（高處的鳳梨科植物）用掉多少營養
  const EGG = 12;           // 產一顆營養卵用掉多少營養
  const EGG_TOX = 2;        // 一顆營養卵最多帶幾格毒素
  const TOX_MAX = 8;        // 媽媽最多存幾格毒素
  const TOX_OK = 4;         // 蝌蚪有幾格毒素，蜘蛛就不愛吃
  const FOOD0 = 60, FOOD_MAX = 100;
  const BEG = 1.2;          // 餵過以後，過幾天蝌蚪才會再餓（才會吃下一顆）
  const REACH = 0.62;       // 離水池中心多近算「站在水池上」
  const TONGUE = 0.95;      // 舌頭抓得到多遠的蟲
  const SPIDER_V = 0.5;     // 蜘蛛走路速度（格／秒）
  // 蟲：營養、毒素、速度。螞蟻、甲蟎有生物鹼；果蠅、跳蟲那類小蟲沒有（遊戲把牠們畫成小飛蟲）。
  const BUG = { ant: { food: 8, tox: 1, v: 0.45 }, mite: { food: 6, tox: 2, v: 0.22 }, fly: { food: 12, tox: 0, v: 0.8 } };
  // 水池：tiny 很小的葉腋（一下就乾）、mid 一般的葉腋、big 大大的鳳梨科植物。dry = 每天少掉多少水（滿 = 1）。
  const POOL = { tiny: { dry: 0.45, r: 0.34 }, mid: { dry: 0.03, r: 0.5 }, big: { dry: 0.012, r: 0.62 } };

  // 水池：[x, y, 種類, 旗子]。旗子：h 長在樹上（高，要爬）、r 已經有別的蝌蚪、d 黛粉葉（不是鳳梨科）、w=0.7 一開始的水量。
  const LEVELS = [
    { id: 'first', W: 12, H: 7, start: [1.4, 3.6], tads: 1, eggs: 3, starve: 6, dry: 1, bugs: { ant: 5, fly: 2 }, spiders: [], par: 5,
      pools: [[3.9, 1.7, 'tiny'], [5.6, 5.3, 'mid', 'r'], [8.0, 2.0, 'mid'], [10.4, 5.1, 'big', 'h']] },
    { id: 'three', W: 16, H: 10, start: [2, 5], tads: 3, eggs: 3, starve: 5, dry: 1, bugs: { ant: 6, mite: 2, fly: 2 }, spiders: [], par: 7.5,
      pools: [[4.6, 2.2, 'tiny'], [11.2, 8.4, 'tiny'], [6.4, 6.9, 'mid', 'r'], [12.6, 2.8, 'mid', 'r'], [8.4, 2.4, 'mid'], [3.4, 8.1, 'mid'], [14.2, 6.3, 'mid'], [9.4, 8.6, 'big', 'h']] },
    { id: 'dry', W: 16, H: 10, start: [2, 5], tads: 3, eggs: 3, starve: 5, dry: 6, bugs: { ant: 4, mite: 3, fly: 1 }, spiders: [], par: 9.5,
      pools: [[4.2, 2.6, 'mid', 'w=0.7'], [5.0, 7.6, 'mid', 'w=0.7'], [8.0, 5.0, 'mid', 'w=0.7'], [2.8, 8.4, 'tiny'], [10.0, 2.0, 'tiny'], [11.0, 5.6, 'mid', 'r'], [12.3, 2.5, 'big', 'h'], [13.6, 7.8, 'big', 'h'], [8.4, 8.8, 'big', 'h']] },
    { id: 'spider', W: 18, H: 11, start: [2, 5.5], tads: 3, eggs: 3, starve: 5, dry: 1, bugs: { ant: 4, mite: 3, fly: 5 }, spiders: [3, 5, 7], par: 8,
      pools: [[4.5, 2.4, 'mid'], [5.2, 8.6, 'tiny'], [7.4, 5.8, 'mid', 'r'], [9.6, 2.2, 'mid'], [10.4, 8.8, 'mid'], [13.0, 5.0, 'big', 'h'], [15.6, 2.4, 'mid', 'r'], [15.8, 8.6, 'tiny']] },
    { id: 'laselva', W: 20, H: 12, start: [2, 6], tads: 3, eggs: 3, starve: 5, dry: 2.5, bugs: { ant: 5, mite: 4, fly: 4 }, spiders: [2.5, 4.5, 6.5, 8.5], par: 9.5,
      pools: [[4.4, 2.6, 'mid', 'd'], [4.8, 9.4, 'tiny', 'd'], [7.8, 6.4, 'mid', 'rd'], [9.8, 2.2, 'big', 'h'], [10.6, 9.6, 'mid', 'd'], [13.8, 5.6, 'mid', 'd'], [16.2, 2.6, 'big', 'hr'], [17.0, 9.0, 'big', 'h'], [12.2, 1.4, 'tiny', 'd']] },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  const PAR = LEVELS.map((l) => l.par);
  const dryRate = (L, kind) => POOL[kind].dry * L.dry;

  function makePools(L) {
    return L.pools.map(([x, y, kind, f = ''], i) => {
      const w = /w=([\d.]+)/.exec(f);
      return { i, x, y, kind, high: f.includes('h'), res: f.includes('r'), dief: f.includes('d'), water: w ? +w[1] : 1, mine: -1 };
    });
  }
  function spawnBug(s, L, kind, far) {
    for (let k = 0; k < 20; k++) {
      const x = 0.6 + draw(s) * (L.W - 1.2), y = 0.6 + draw(s) * (L.H - 1.2);
      if (far && dist(x, y, s.x, s.y) < 3) continue;
      if (s.pools.some((p) => dist(p.x, p.y, x, y) < 0.8)) continue;
      return { kind, x, y, h: draw(s) * 6.283, alive: true, back: 0 };
    }
    return { kind, x: L.W / 2, y: L.H / 2, h: 0, alive: true, back: 0 };
  }
  /** 開始：媽媽背著蝌蚪，站在起點。 */
  function start(lv, seed) {
    const L = level(lv);
    const s = { lv, t: 0, x: L.start[0], y: L.start[1], hop: null, face: 0, food: FOOD0, tox: 0, carry: L.tads, tads: [], pools: makePools(L), bugs: [], spiders: [], nextSpider: 0, res: null, why: null, seed: (seed ?? (lv * 7919 + 11)) >>> 0, ev: [], on: -1, minFood: FOOD0, eaten: { ant: 0, mite: 0, fly: 0 }, spit: 0, lick: 0 };
    for (const [kind, n] of Object.entries(L.bugs)) for (let i = 0; i < n; i++) s.bugs.push(spawnBug(s, L, kind, true));
    return s;
  }
  const day = (s) => s.t / DAY;
  /** 站在哪一個水池上（沒有就 -1）。 */
  function poolAt(s) {
    let best = -1, bd = REACH;
    for (const p of s.pools) { const d = dist(p.x, p.y, s.x, s.y); if (d < bd) { bd = d; best = p.i; } }
    return best;
  }
  /** 蝌蚪現在餓不餓：0 = 剛吃飽，BEG 以上就會吃，starve 就餓壞了。 */
  const hunger = (s, td) => day(s) - td.last;
  /** 在這裡按「動作」會發生什麼事。 */
  function actionAt(s) {
    const pi = poolAt(s); if (pi < 0 || s.res) return { kind: null, pool: pi };
    const p = s.pools[pi];
    if (p.mine >= 0) {
      const td = s.tads[p.mine];
      if (td.done) return { kind: 'grown', pool: pi };
      if (hunger(s, td) < BEG) return { kind: 'full', pool: pi };
      if (s.food < EGG) return { kind: 'nofood', pool: pi };
      return { kind: 'egg', pool: pi };
    }
    if (s.carry > 0) {
      if (p.water <= 0) return { kind: 'dryout', pool: pi };
      return { kind: 'drop', pool: pi, risky: p.res };
    }
    return { kind: 'look', pool: pi };
  }
  function push(s, type, o = {}) { s.ev.push({ type, t: s.t, ...o }); }
  /** 按「動作」：放下蝌蚪或產營養卵。回傳 { ok, kind }。 */
  function act(s) {
    const a = actionAt(s);
    if (a.kind === 'drop') {
      const p = s.pools[a.pool];
      s.carry--;
      if (p.res) { s.res = 'bite'; s.why = { pool: a.pool }; push(s, 'bite', { pool: a.pool }); return { ok: false, kind: 'bite' }; }
      p.mine = s.tads.length;
      s.tads.push({ pool: a.pool, eggs: 0, last: day(s), tox: 0, done: false, at: s.t });
      push(s, 'drop', { pool: a.pool });
      return { ok: true, kind: 'drop' };
    }
    if (a.kind === 'egg') {
      const p = s.pools[a.pool], td = s.tads[p.mine], give = Math.min(s.tox, EGG_TOX);
      s.food -= EGG; s.tox -= give; td.tox += give; td.eggs++; td.last = day(s);
      push(s, 'egg', { pool: a.pool, give });
      if (td.eggs >= level(s.lv).eggs) { td.done = true; td.doneT = s.t; push(s, 'froglet', { pool: a.pool, tox: td.tox }); }
      if (s.carry === 0 && s.tads.length && s.tads.every((x) => x.done)) { s.res = 'win'; push(s, 'win'); }
      return { ok: true, kind: 'egg' };
    }
    return { ok: false, kind: a.kind };
  }
  function startHop(s, tx, ty, L) {
    const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy);
    if (d < 0.12) return;
    const k = Math.min(HOP, d) / d;
    const ex = clamp(s.x + dx * k, 0.35, L.W - 0.35), ey = clamp(s.y + dy * k, 0.35, L.H - 0.35);
    s.hop = { fx: s.x, fy: s.y, tx: ex, ty: ey, k: 0 };
    s.face = Math.atan2(ex - s.x, -(ey - s.y));
    s.food -= HOP_COST;
  }
  /**
   * 前進一小步。inp：{ tx, ty } 往那裡跳（按住或點畫面），或 null 站著不動。
   */
  function step(s, inp, dt) {
    if (s.res) return s;
    const L = level(s.lv);
    s.t += dt;
    const d = day(s);
    // 跳
    if (s.hop) {
      const h = s.hop; h.k += dt / HOP_T;
      const k = Math.min(1, h.k);
      s.x = h.fx + (h.tx - h.fx) * k; s.y = h.fy + (h.ty - h.fy) * k;
      if (h.k >= 1) {
        s.hop = null;
        const pi = poolAt(s);
        if (pi !== s.on) {
          s.on = pi;
          if (pi >= 0 && s.pools[pi].high) { s.food -= CLIMB; push(s, 'climb', { pool: pi }); }
        }
      }
    } else if (inp && inp.tx !== undefined) startHop(s, inp.tx, inp.ty, L);
    // 蟲：亂走；離媽媽夠近就被舌頭抓走
    for (const b of s.bugs) {
      if (!b.alive) { b.back -= dt; if (b.back <= 0) Object.assign(b, spawnBug(s, L, b.kind, true)); continue; }
      if (draw(s) < dt * 1.2) b.h += (draw(s) - 0.5) * 2.4;
      const v = BUG[b.kind].v;
      b.x += Math.sin(b.h) * v * dt; b.y -= Math.cos(b.h) * v * dt;
      if (b.x < 0.4 || b.x > L.W - 0.4) { b.h = -b.h; b.x = clamp(b.x, 0.4, L.W - 0.4); }
      if (b.y < 0.4 || b.y > L.H - 0.4) { b.h = Math.PI - b.h; b.y = clamp(b.y, 0.4, L.H - 0.4); }
      if (!s.hop && s.lick <= 0 && dist(b.x, b.y, s.x, s.y) < TONGUE) {
        const B = BUG[b.kind];
        s.food = Math.min(FOOD_MAX, s.food + B.food); s.tox = Math.min(TOX_MAX, s.tox + B.tox);
        s.eaten[b.kind]++; b.alive = false; b.back = 3; s.lick = 0.18;
        push(s, 'eat', { kind: b.kind, x: b.x, y: b.y });
      }
    }
    s.lick = Math.max(0, s.lick - dt);
    // 水池慢慢乾
    for (const p of s.pools) {
      if (p.water <= 0) continue;
      p.water = Math.max(0, p.water - dryRate(L, p.kind) * dt / DAY);
      if (p.water <= 0) {
        push(s, 'dried', { pool: p.i });
        if (p.mine >= 0 && !s.tads[p.mine].done && !s.res) { s.res = 'dry'; s.why = { pool: p.i }; }
      }
    }
    // 蝌蚪：太久沒吃就餓壞了
    for (const td of s.tads) if (!td.done && !s.res && hunger(s, td) >= L.starve) { s.res = 'hungry'; s.why = { pool: td.pool }; }
    // 蜘蛛
    if (s.nextSpider < L.spiders.length && d >= L.spiders[s.nextSpider]) {
      const open = s.tads.filter((td) => !td.done && !s.spiders.some((sp) => sp.target === td.pool && !sp.leave));
      if (open.length) {
        open.sort((a, b) => a.tox - b.tox || a.eggs - b.eggs || a.pool - b.pool);
        const p = s.pools[open[0].pool];
        // 從離水池 6 格遠的暗處爬出來
        let best = null;
        for (let k = 0; k < 12; k++) { const a = draw(s) * 6.283, x = clamp(p.x + Math.sin(a) * 6, 0.3, L.W - 0.3), y = clamp(p.y - Math.cos(a) * 6, 0.3, L.H - 0.3), dd = dist(x, y, p.x, p.y); if (!best || Math.abs(dd - 6) < Math.abs(best.d - 6)) best = { x, y, d: dd }; }
        s.spiders.push({ x: best.x, y: best.y, target: p.i, leave: false, h: 0, born: s.t });
        push(s, 'spider', { pool: p.i });
        s.nextSpider++;
      } else if (s.tads.length && s.tads.every((td) => td.done)) s.nextSpider = L.spiders.length;
    }
    for (const sp of s.spiders) {
      if (sp.gone) continue;
      if (sp.leave) {
        sp.x += Math.sin(sp.h) * SPIDER_V * 1.8 * dt; sp.y -= Math.cos(sp.h) * SPIDER_V * 1.8 * dt;
        if (sp.x < -1 || sp.y < -1 || sp.x > L.W + 1 || sp.y > L.H + 1) sp.gone = true;
        continue;
      }
      const p = s.pools[sp.target], td = p.mine >= 0 ? s.tads[p.mine] : null;
      if (!td || td.done) { // 蝌蚪已經變成小青蛙跳走了：換一個目標，或離開
        const other = s.tads.filter((x) => !x.done && !s.spiders.some((o) => o !== sp && o.target === x.pool && !o.leave)).sort((a, b) => a.tox - b.tox)[0];
        if (other) sp.target = other.pool; else { sp.leave = true; sp.h = Math.atan2(sp.x - p.x, -(sp.y - p.y)); }
        continue;
      }
      const dd = dist(sp.x, sp.y, p.x, p.y);
      sp.h = Math.atan2(p.x - sp.x, -(p.y - sp.y));
      if (dd > 0.35) { const v = Math.min(dd, SPIDER_V * dt); sp.x += (p.x - sp.x) / dd * v; sp.y += (p.y - sp.y) / dd * v; continue; }
      // 到了：咬一口試試看
      if (td.tox >= TOX_OK) { sp.leave = true; sp.h += Math.PI; s.spit++; push(s, 'spit', { pool: p.i }); }
      else if (!s.res) { s.res = 'spider'; s.why = { pool: p.i }; push(s, 'eaten', { pool: p.i }); }
    }
    if (s.food <= 0 && !s.res) { s.food = 0; s.res = 'tired'; }
    s.minFood = Math.min(s.minFood, s.food);
    return s;
  }
  /** 蜘蛛走到這個水池還要幾天（沒有蜘蛛要來 = Infinity）。 */
  function spiderEta(s, pool) {
    let best = Infinity;
    for (const sp of s.spiders) if (!sp.leave && !sp.gone && sp.target === pool) best = Math.min(best, dist(sp.x, sp.y, s.pools[pool].x, s.pools[pool].y) / SPIDER_V / DAY);
    return best;
  }

  // ---------- 隊長示範／自動過關 ----------
  function nearestBug(s, toxic) {
    let best = null, bd = Infinity;
    for (const b of s.bugs) { if (!b.alive || (toxic && !BUG[b.kind].tox)) continue; const d = dist(b.x, b.y, s.x, s.y) / (toxic ? BUG[b.kind].tox : 1); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  /** 選一個水池：沒有別的蝌蚪、水夠撐到變成小青蛙；近的、不用爬樹的優先。 */
  function bestPool(s) {
    const L = level(s.lv); let best = null, bs = Infinity;
    for (const p of s.pools) {
      if (p.res || p.mine >= 0 || p.water <= 0) continue;
      const need = L.eggs * BEG + 2.5, left = p.water / dryRate(L, p.kind);
      if (left < need) continue;
      const sc = dist(p.x, p.y, s.x, s.y) + (p.high ? 3 : 0);
      if (sc < bs) { bs = sc; best = p; }
    }
    return best;
  }
  function autopilot(s) {
    const L = level(s.lv), d = day(s);
    const goPool = (p) => (poolAt(s) === p.i ? { act: true } : { tx: p.x, ty: p.y });
    const eat = (toxic) => { const b = nearestBug(s, toxic) || nearestBug(s, false); return b ? { tx: b.x, ty: b.y } : null; };
    if (s.food < EGG + 8) { const e = eat(false); if (e) return e; }
    const open = s.tads.filter((td) => !td.done);
    // 先看有沒有蝌蚪快餓壞了，或蜘蛛快到了
    const urgent = open.map((td) => ({ td, u: hunger(s, td), eta: spiderEta(s, td.pool) }))
      .sort((a, b) => (b.u - L.starve * 0.5 + (b.eta < 2.5 && b.td.tox < TOX_OK ? 3 : 0)) - (a.u - L.starve * 0.5 + (a.eta < 2.5 && a.td.tox < TOX_OK ? 3 : 0)));
    const hot = urgent.find((o) => o.u >= BEG && (o.u > L.starve - 1.6 || (o.eta < 2.2 && o.td.tox < TOX_OK)));
    if (hot) {
      if (s.tox < EGG_TOX && hot.u < L.starve - 1 && hot.eta > 1.2) { const e = eat(true); if (e) return e; }
      return goPool(s.pools[hot.td.pool]);
    }
    if (s.carry > 0) { const p = bestPool(s); if (p) return goPool(p); }
    if (s.food < 40) { const e = eat(false); if (e) return e; }
    const ready = urgent.find((o) => o.u >= BEG);
    if (ready) {
      if (s.tox < EGG_TOX) { const e = eat(true); if (e) return e; }
      return goPool(s.pools[ready.td.pool]);
    }
    if (s.tox < TOX_MAX - 1 || s.food < 80) { const e = eat(s.tox < TOX_MAX - 1); if (e) return e; }
    const next = urgent[0];
    if (next) { const p = s.pools[next.td.pool]; return dist(p.x, p.y, s.x, s.y) > 1 ? { tx: p.x, ty: p.y } : null; }
    return null;
  }
  /** 星星：過關 1 顆；在標準天數內 1 顆；每一隻小青蛙都有毒 1 顆。 */
  function stars(s) {
    if (s.res !== 'win') return 0;
    return 1 + (day(s) <= PAR[s.lv] ? 1 : 0) + (s.tads.every((td) => td.tox >= TOX_OK) ? 1 : 0);
  }

  // ---------- 玩法二：雨林研究站 ----------
  // 毒從哪裡來：吃哪些蟲，毒素格會變多？（螞蟻 +1、甲蟎 +2、果蠅 0）
  const KITCHEN_GOAL = 6;
  const kitchenEat = (tox, kind) => Math.min(TOX_MAX, tox + BUG[kind].tox);
  // 記地點還是記臉（Stynoski 2009）：把蝌蚪移到隔壁杯，媽媽會在原本的「地點」產卵。
  const MOVE_ANSWER = 'old';
  // 誰怕毒（Stynoski 等 2014，Biology Letters）：蜘蛛比較不吃有毒的蝌蚪；蛇照吃。
  const PREDATORS = { spider: { deterred: true }, snake: { deterred: false } };

  // ---------- 收集卡 ----------
  const RECORDS = [
    { id: 'jeans' }, { id: 'ride' }, { id: 'dry' }, { id: 'spider' }, { id: 'laselva' },
    { id: 'bully' }, { id: 'mite' }, { id: 'place' }, { id: 'warn' }, { id: 'snake' },
  ];

  const api = { DAY, HOP, HOP_T, HOP_COST, CLIMB, EGG, EGG_TOX, TOX_MAX, TOX_OK, FOOD0, FOOD_MAX, BEG, REACH, TONGUE, SPIDER_V, BUG, POOL, LEVELS, PAR,
    level, dryRate, start, step, act, actionAt, poolAt, hunger, day, spiderEta, autopilot, bestPool, stars, dist,
    KITCHEN_GOAL, kitchenEat, MOVE_ANSWER, PREDATORS, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TadpoolModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
