// 飛鼠夜空滑翔——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「夜空滑翔」：當一隻台灣的大赤鼯鼠，從樹洞爬到高處、跳出去張開飛膜，在夜裡從一棵樹滑到另一棵。
//   高度就是燃料：滑翔一定一直往下降（沒有上升氣流時），爬得越高滑得越遠（舊實驗「高度換距離」）。
//   尾巴是方向舵：抬頭可以短暫拉平、跳過樹枝（用速度換高度），低頭會變快、往下衝。
//   快到樹幹時按住「剎車」：抬頭、把飛膜張大當空氣剎車，速度一下子變慢，身體立起來四腳抓樹。
//   太快會撞樹，太早剎車會在半路掉到地上。後面的關卡有樹枝、山風、強光（路燈、手電筒）、黑暗中要記住樹在哪，
//   最後是 450 公尺的紀錄大滑翔（大鼯鼠屬）。
// 玩法二「飛鼠研究站」：高度換距離（舊實驗）、紫外線下的粉紅螢光、飛鼠裝比一比、枯立木保育任務。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const G = 9.8;
  const DT = 1 / 120;

  // ---------- 滑翔的空氣動力（遊戲設定；單位：公尺、秒） ----------
  // 每一種姿勢有一個「平衡速度」vT 和「滑翔比」R（往前幾公尺÷往下幾公尺）。
  // 升力／重量 = (v/vT)²·cos γ0，阻力／質量 = g·(v/vT)²·sin γ0（γ0 = atan(1/R)）。
  // 速度比平衡速度快，升力就比較大，會把身體往上拉（把速度換成高度）；慢了升力不夠，就往下掉。
  const MODES = {
    normal: { vT: 9, R: 2.6, kd: 1.2 },   // 張開飛膜正常滑翔
    up: { vT: 5, R: 2.2, kd: 0 },         // 尾巴往下壓、抬頭：拉平（用速度換高度），久了會太慢
    down: { vT: 14, R: 1.5, kd: 0.5 },    // 低頭：變快、往下衝
    brake: { vT: 2.4, R: 0.55, kd: 0 },   // 剎車：抬頭、飛膜張大當空氣剎車，身體立起來
  };
  const LMAX = 3;                 // 升力最多是體重的 3 倍
  const DCAP = 1.3;               // 阻力最多讓身體每秒慢 1.3 g
  const LEAP_V = 3.5;             // 跳出去的速度
  const LEAP_GAM = 0.3;           // 跳出去時往下的角度（弧度）
  const CLIMB_V = 3;              // 爬樹每秒 3 公尺
  const SOFT_V = 5.5;             // 碰到樹幹的速度：這個以下＝輕輕抓住
  const HARD_V = 7.5;             // 這個以下＝「碰！」硬著陸但抓住了；超過＝撞樹
  const BODY = 0.45;              // 身體半徑（撞到樹枝的距離）
  const DAZZLE = 1.4;             // 被強光照到，眼睛看不清楚、嚇一跳幾秒（不能控制）
  const SLOWMO_D = 9;             // 離下一棵樹幹 9 公尺以內：慢動作（畫面用）
  const BRAKE_D = 7;              // 離樹幹 7 公尺以內才提示「現在剎車」（畫面上的剎車區是 2–6 公尺）
  const LAND_T = 0.7;             // 抓住樹之後停一下

  // ---------- 關卡 ----------
  // trees：x（公尺）、base（地面高度）、h（樹高）、hole（樹洞高度，從這裡出發）、food（嫩葉＝終點）
  // obstacles：樹枝（線段 x0,y0,x1,y1）、樹冠（圓 cx,cy,r）
  // wind：區段 [x0,x1, 水平風（往右為正）, 垂直風（往上為正）]
  // lamps：路燈（x, y 燈頭高度, r 亮光半徑）；beams：夜觀手電筒（x, y, 角度中心, 擺動幅度, 週期, 半寬, 長度）
  const LEVELS = [
    { id: 'first', dur: 60, par: 20, trees: [{ x: 0, base: 0, h: 26, hole: 8 }, { x: 32, base: 0, h: 24, food: true }], obstacles: [], wind: [], lamps: [], beams: [], guide: true, slab: true },
    {
      id: 'tail', dur: 70, par: 42, trees: [{ x: 0, base: 0, h: 28, hole: 9 }, { x: 30, base: 0, h: 30 }, { x: 64, base: 0, h: 26, food: true }],
      obstacles: [{ k: 'seg', x0: 23, y0: 9.5, x1: 30, y1: 11 }, { k: 'seg', x0: 24.5, y0: 11, x1: 27, y1: 9.2 }, { k: 'circ', cx: 47, cy: 11, r: 4.2, trunk: [47, 0, 7] }, { k: 'seg', x0: 58, y0: 7.5, x1: 64, y1: 9 }],
      wind: [], lamps: [], beams: [], guide: true, slab: true,
    },
    {
      id: 'wind', dur: 70, par: 36, trees: [{ x: 0, base: 0, h: 30, hole: 10 }, { x: 34, base: 0, h: 28 }, { x: 70, base: 0, h: 30, food: true }],
      obstacles: [{ k: 'seg', x0: 63, y0: 12.5, x1: 70, y1: 14 }],
      wind: [[0, 34, -2.2, 0], [34, 70, 2.6, 0], [44, 54, 0, -1.2]], lamps: [], beams: [], guide: false, slab: true,
    },
    {
      id: 'light', dur: 80, par: 54, dark: true, white: true, trees: [{ x: 0, base: 0, h: 30, hole: 11 }, { x: 34, base: 0, h: 30 }, { x: 68, base: 0, h: 28, food: true }],
      obstacles: [{ k: 'circ', cx: 52, cy: 9, r: 3.6, trunk: [52, 0, 6] }],
      wind: [], lamps: [{ x: 17, y: 7, r: 8.5 }], beams: [{ x: 47, y: 1.6, a0: 2.3, amp: 0.95, per: 6, half: 0.1, len: 34 }], guide: false, slab: false,
    },
    {
      id: 'record', dur: 150, par: 90, scale: 2.2, valley: true,
      ground: [[-20, 200], [10, 200], [40, 178], [120, 30], [160, 0], [370, 0], [420, 22], [470, 42], [520, 52]],
      trees: [{ x: 0, base: 200, h: 32, hole: 12 }, { x: 450, base: 34, h: 32, food: true }],
      obstacles: [{ k: 'seg', x0: 443, y0: 48, x1: 450, y1: 50 }],
      wind: [[0, 520, -0.6, 0], [150, 230, 0, -1.1], [280, 350, 0, 1.6]], lamps: [], beams: [], guide: false, slab: true,
    },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  const lastTree = (L) => L.trees[L.trees.length - 1];
  /** 地面高度（第 5 關是山谷，其他關是平地）。 */
  function groundAt(L, x) {
    const g = L.ground; if (!g) return 0;
    if (x <= g[0][0]) return g[0][1];
    for (let i = 1; i < g.length; i++) if (x <= g[i][0]) { const [x0, y0] = g[i - 1], [x1, y1] = g[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
    return g[g.length - 1][1];
  }
  /** 那裡的風：水平（往右為正）、垂直（往上為正）。 */
  function windAt(L, x) {
    let wx = 0, wy = 0;
    for (const [a, b, h, v] of L.wind) if (x >= a && x < b) { wx += h; wy += v; }
    return [wx, wy];
  }
  /** 手電筒的光現在指向哪個角度（弧度，從地面往右上）。 */
  const beamAng = (b, t) => b.a0 + b.amp * Math.sin((2 * Math.PI * t) / b.per);
  function inBeam(b, t, x, y) {
    const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy);
    if (d > b.len || d < 0.5) return false;
    let da = Math.atan2(dy, dx) - beamAng(b, t);
    da = Math.atan2(Math.sin(da), Math.cos(da));
    return Math.abs(da) < b.half + 0.6 / d;
  }
  /** 有沒有被強光照到（路燈的亮光、手電筒的光束）。 */
  function lit(L, t, x, y) {
    for (const l of L.lamps) if (Math.hypot(x - l.x, y - l.y) < l.r) return 'lamp';
    for (const b of L.beams) if (inBeam(b, t, x, y)) return 'beam';
    return null;
  }
  function segDist(o, x, y) {
    const dx = o.x1 - o.x0, dy = o.y1 - o.y0, k = clamp(((x - o.x0) * dx + (y - o.y0) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(x - (o.x0 + k * dx), y - (o.y0 + k * dy));
  }
  function hitObstacle(L, x, y) {
    for (const o of L.obstacles) {
      if (o.k === 'seg' && segDist(o, x, y) < BODY) return o;
      if (o.k === 'circ' && Math.hypot(x - o.cx, y - o.cy) < o.r + BODY * 0.5) return o;
      if (o.k === 'circ' && o.trunk && Math.abs(x - o.trunk[0]) < 0.5 + BODY && y < o.trunk[2] && y > o.trunk[1]) return o;
    }
    return null;
  }

  // ---------- 狀態 ----------
  function start(lv) {
    const L = level(lv), T0 = L.trees[0];
    return {
      lv, phase: 'climb', tree: 0, h: T0.hole, x: T0.x, y: T0.base + T0.hole, v: 0, gam: 0, vx: 0, vy: 0,
      mode: 'normal', t: 0, res: null, ev: [], dazzle: 0, litNow: null, glides: 0, soft: 0, hard: 0, landT: 0, landV: 0, landKind: null,
      maxClimb: 0, hole: true, fallT: 0, flown: 0, x0: T0.x, path: [], brakeAt: null, tumble: 0,
    };
  }
  /** 下一棵可以抓的樹（在現在位置的右邊）。 */
  function nextTree(L, x) { for (let i = 0; i < L.trees.length; i++) if (L.trees[i].x > x + 0.2) return i; return -1; }
  const topOf = (T) => T.base + T.h;

  /** 一步空氣動力（不管碰撞）：回傳新的 v, gam, x, y。 */
  function aero(L, st, mode, dt) {
    const m = MODES[mode], g0 = Math.atan(1 / m.R), k = (st.v / m.vT) ** 2;
    const LW = Math.min(LMAX, k * Math.cos(g0)), Dm = Math.min(DCAP * G, G * k * Math.sin(g0));
    let v = Math.max(0.3, st.v + (G * Math.sin(st.gam) - Dm) * dt);
    let gam = st.gam + ((G / v) * (Math.cos(st.gam) - LW) - m.kd * (st.gam - g0)) * dt;
    gam = clamp(gam, -1, Math.PI / 2);
    const [wx, wy] = windAt(L, st.x);
    const vx = v * Math.cos(gam) + wx, vy = -v * Math.sin(gam) + wy;
    return { v, gam, vx, vy, x: st.x + vx * dt, y: st.y + vy * dt };
  }

  /**
   * 前進一步。inp：{ climb, jump, up, down, brake }。回傳同一個 s（會改它）；s.ev 是這一步發生的事。
   */
  function step(s, inp, dt, lv) {
    const L = level(lv);
    s.ev = [];
    if (s.res) return s;
    s.t += dt;
    if (s.dazzle > 0) s.dazzle = Math.max(0, s.dazzle - dt);
    if (s.phase === 'climb') {
      const T = L.trees[s.tree], top = T.h - 0.6;
      const l = lit(L, s.t, s.x, s.y);
      if (l && !s.litNow) { s.ev.push('dazzle'); s.dazzle = DAZZLE; }
      s.litNow = l;
      if (inp.climb && s.dazzle <= 0 && s.h < top) {
        const was = s.h; s.h = Math.min(top, s.h + CLIMB_V * dt); s.maxClimb += s.h - was; s.hole = false;
        if (Math.floor(s.h) !== Math.floor(was)) s.ev.push('step');
        if (s.h >= top) s.ev.push('top');
      }
      s.y = T.base + s.h; s.x = T.x;
      if (inp.jump && s.dazzle <= 0) {
        s.phase = 'glide'; s.v = LEAP_V; s.gam = LEAP_GAM; s.x = T.x + 0.5; s.x0 = s.x; s.path = [[s.x, s.y]];
        s.glides++; s.brakeAt = null; s.mode = 'normal'; s.ev.push('jump');
      }
      if (s.t >= L.dur) { s.res = 'dawn'; s.ev.push('dawn'); }
      return s;
    }
    if (s.phase === 'land') {
      s.landT += dt;
      if (s.landT >= LAND_T) {
        const T = L.trees[s.tree];
        if (T.food) { s.res = 'done'; s.ev.push('done'); return s; }
        s.phase = 'climb'; s.h = clamp(s.y - T.base, 0.5, T.h - 0.6);
      }
      return s;
    }
    if (s.phase === 'tumble') {
      // 撞到東西：往下掉，掉到地上就結束
      s.tumble += dt; s.vy -= G * dt; s.vx *= 1 - 1.5 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.y <= groundAt(L, s.x) + 0.2 || s.tumble > 2.2) { s.y = Math.max(s.y, groundAt(L, s.x)); s.res = s.landKind; s.ev.push('thud'); }
      return s;
    }
    // ---- 滑翔 ----
    let mode = 'normal';
    if (s.dazzle > 0) mode = 'normal';
    else if (inp.brake) mode = 'brake';
    else if (inp.up && !inp.down) mode = 'up';
    else if (inp.down && !inp.up) mode = 'down';
    if (mode === 'brake' && s.mode !== 'brake') { s.ev.push('brake'); if (s.brakeAt === null) s.brakeAt = s.x; }
    if ((mode === 'up' || mode === 'down') && s.mode !== mode) s.ev.push('tail');
    s.mode = mode;
    const px = s.x, py = s.y;
    const n = aero(L, s, mode, dt);
    Object.assign(s, n);
    s.flown = s.x - s.x0;
    if (!s.path.length || Math.hypot(s.x - s.path[s.path.length - 1][0], s.y - s.path[s.path.length - 1][1]) > 0.8) s.path.push([s.x, s.y]);
    const l = lit(L, s.t, s.x, s.y);
    if (l && !s.litNow) { s.ev.push('dazzle'); s.dazzle = DAZZLE; }
    s.litNow = l;
    // 樹幹
    for (let i = 0; i < L.trees.length; i++) {
      const T = L.trees[i], cx = T.x - BODY;
      if (px < cx && s.x >= cx && s.y >= T.base - 0.1 && s.y <= topOf(T)) {
        const sp = Math.hypot(s.vx, s.vy);
        s.landV = sp; s.x = cx; s.tree = i;
        if (sp <= HARD_V) {
          s.phase = 'land'; s.landT = 0; s.landKind = sp <= SOFT_V ? 'soft' : 'hard';
          if (sp <= SOFT_V) s.soft++; else s.hard++;
          s.ev.push(s.landKind === 'soft' ? 'grab' : 'bonk');
        } else {
          s.phase = 'tumble'; s.tumble = 0; s.landKind = 'crash'; s.vx = -2.5; s.vy = 1.5; s.ev.push('crash');
        }
        return s;
      }
    }
    const ob = hitObstacle(L, s.x, s.y);
    if (ob) { s.phase = 'tumble'; s.tumble = 0; s.landKind = 'branch'; s.vx *= 0.2; s.vy = Math.min(0, s.vy) * 0.3; s.ev.push('snag'); return s; }
    if (s.y <= groundAt(L, s.x) + 0.05) { s.y = groundAt(L, s.x); s.res = 'ground'; s.ev.push('ground'); return s; }
    if (s.t >= L.dur) { s.res = 'dawn'; s.ev.push('dawn'); }
    return s;
  }

  // ---------- 預測和自動駕駛（隊長示範、自動過關、提示用） ----------
  function clone(s) { return { ...s, path: [], ev: [] }; }
  /** 用固定的姿勢（或 policy(s)）往前模擬，直到碰樹、撞到、掉地或超過 maxT。 */
  function simulate(s0, lv, policy, maxT = 25, dt = 1 / 60, keepPath = false) {
    const L = level(lv), s = clone(s0), pts = [];
    if (s.phase === 'climb') { s.phase = 'glide'; s.v = LEAP_V; s.gam = LEAP_GAM; s.x = L.trees[s.tree].x + 0.5; s.x0 = s.x; }
    let t = 0, lamp = false;
    while (t < maxT && !s.res && s.phase === 'glide') {
      const m = typeof policy === 'function' ? policy(s) : policy;
      step(s, { brake: m === 'brake', up: m === 'up', down: m === 'down' }, dt, lv);
      if (keepPath) pts.push([s.x, s.y]);
      if (!lamp) for (const l of L.lamps) if (Math.hypot(s.x - l.x, s.y - l.y) < l.r + 1) lamp = true;
      t += dt;
    }
    return { s, pts, t, lamp, out: s.res || (s.phase === 'land' ? s.landKind : s.phase === 'tumble' ? s.landKind : 'air') };
  }
  /** 正常滑翔（不剎車）會到哪裡：給第 1、2 關畫虛線。 */
  function predict(s, lv) { return simulate({ ...s, t: s.t, dazzle: 0, litNow: s.litNow }, lv, 'normal', 25, 1 / 30, true); }

  /** 爬到多高再跳比較好（隊長示範用）：一路往上找，正常滑翔能不撞東西、到下一棵樹，而且到的時候離地面還有餘裕。 */
  function needHeight(s, lv) {
    const L = level(lv), T = L.trees[s.tree], ni = nextTree(L, T.x);
    if (ni < 0) return T.h - 0.6;
    const N = L.trees[ni];
    for (let h = Math.max(1, s.h); h <= T.h - 0.6; h += 0.5) {
      const st = { ...s, h, y: T.base + h, dazzle: 0, litNow: 'x' };
      const r = simulate(st, lv, 'normal', 80, 1 / 60);
      const okLand = r.s.tree === ni && (r.out === 'crash' || r.out === 'soft' || r.out === 'hard') && !r.lamp;
      if (okLand && r.s.y - N.base >= 4.5 && r.s.y <= topOf(N) - 1) return Math.min(T.h - 0.6, h + 0.6);
    }
    return T.h - 0.6;
  }
  /** 自動駕駛：回傳這一步的輸入。 */
  function autopilot(s, lv) {
    const L = level(lv);
    if (s.phase === 'climb') {
      if (s.dazzle > 0) return {};
      if (s._need === undefined || s._needTree !== s.tree) { s._need = needHeight(s, lv); s._needTree = s.tree; }
      if (s.h < s._need - 0.05) return { climb: true };
      // 有手電筒：等光束不會照到滑翔的路線再跳
      if (L.beams.length && simHitsLight(s, lv)) return {};
      return { jump: true };
    }
    if (s.phase !== 'glide' || s.dazzle > 0) return {};
    const ni = nextTree(L, s.x);
    if (s.mode === 'brake') return { brake: true };
    if (ni >= 0 && L.trees[ni].x - s.x < BRAKE_D) {
      const r = simulate(s, lv, 'brake', 8, 1 / 60);
      if (r.out === 'soft' && r.s.y - L.trees[ni].base > 1.2) return { brake: true };
    }
    // 樹枝在前面：試試抬頭或低頭
    const r0 = simulate(s, lv, 'normal', 1.6, 1 / 60);
    if (r0.out === 'branch') {
      let tt = 0; const upPol = () => ((tt += 1 / 60) < 0.7 ? 'up' : 'normal');
      const r1 = simulate(s, lv, upPol, 1.6, 1 / 60);
      if (r1.out !== 'branch') return { up: true };
      tt = 0; const dnPol = () => ((tt += 1 / 60) < 0.5 ? 'down' : 'normal');
      const r2 = simulate(s, lv, dnPol, 1.6, 1 / 60);
      if (r2.out !== 'branch') return { down: true };
    }
    return {};
  }
  /** 現在跳的話，滑翔途中會不會被強光照到。 */
  function simHitsLight(s, lv) {
    const L = level(lv), st = clone(s);
    st.phase = 'glide'; st.v = LEAP_V; st.gam = LEAP_GAM; st.x = L.trees[st.tree].x + 0.5; st.x0 = st.x; st.dazzle = 0; st.litNow = null;
    let t = 0;
    while (t < 12 && !st.res && st.phase === 'glide') {
      step(st, {}, 1 / 60, lv);
      if (st.dazzle > 0) return true;
      t += 1 / 60;
    }
    return false;
  }
  /** 剎車現在會不會成功（提示用：按鈕亮綠燈）。 */
  function brakeNow(s, lv) {
    if (s.phase !== 'glide') return null;
    const L = level(lv), ni = nextTree(L, s.x);
    if (ni < 0 || L.trees[ni].x - s.x > BRAKE_D) return null;
    return simulate(s, lv, 'brake', 8, 1 / 60).out;
  }
  /** 離下一棵樹幹多遠（慢動作、剎車區用）。 */
  function distNext(s, lv) { const L = level(lv), ni = nextTree(L, s.x); return ni < 0 ? Infinity : L.trees[ni].x - s.x; }

  /** 星星：過關 1；每次都輕輕抓住 1；在標準時間內 1。 */
  function stars(s, lv) {
    if (s.res !== 'done') return 0;
    const L = level(lv);
    return 1 + (s.hard === 0 ? 1 : 0) + (s.t <= L.par ? 1 : 0);
  }

  // ---------- 研究站 ----------
  // 高度換距離（舊實驗「飛鼠滑翔：高度換距離」）：直線穩定滑翔，滑翔比 2（往前 2 公尺、往下 1 公尺）。
  const RATIO = 2, MIN_LAND = 3;
  const RATIO_TREES = [{ id: 'a', d: 16 }, { id: 'b', d: 30 }, { id: 'c', d: 44 }];
  const arrival = (h, d, ratio = RATIO) => h - d / ratio;
  const reaches = (h, d, ratio = RATIO) => arrival(h, d, ratio) >= MIN_LAND - 1e-9;
  /** 最少要從多高跳，才能落在目標樹的 3 公尺以上。 */
  const minHeight = (d, ratio = RATIO) => d / ratio + MIN_LAND;

  // 紫外線（Kohler 等人 2019）：北美三種飛鼠（Glaucomys）都會發出粉紅螢光；一起比較的灰松鼠、狐松鼠、紅松鼠不會。
  const UV = [
    { id: 'glaucomys', glow: 'pink' }, { id: 'gray', glow: null }, { id: 'fox', glow: null }, { id: 'red', glow: null }, { id: 'taiwan', glow: '?' },
  ];
  // 飛鼠裝比一比：誰做得到？
  const SUIT = [
    { id: 'skin', who: 'sq' }, { id: 'plane', who: 'suit' }, { id: 'perch', who: 'sq' }, { id: 'chute', who: 'suit' }, { id: 'fast', who: 'suit' }, { id: 'tail', who: 'sq' },
  ];
  // 保育任務：三個決定，每個都有對和錯的做法
  const HOME = [{ id: 'snag', ok: 1 }, { id: 'lamp', ok: 1 }, { id: 'torch', ok: 1 }];

  const RECORDS = [
    { id: 'glide' }, { id: 'tail' }, { id: 'wind' }, { id: 'map' }, { id: 'record' }, { id: 'oops' },
    { id: 'ratio' }, { id: 'uv' }, { id: 'suit' }, { id: 'home' },
  ];

  const api = {
    G, DT, MODES, LEVELS, level, groundAt, windAt, beamAng, inBeam, lit, hitObstacle, start, step, nextTree, topOf,
    simulate, predict, needHeight, autopilot, brakeNow, distNext, stars, simHitsLight,
    CLIMB_V, SOFT_V, HARD_V, DAZZLE, SLOWMO_D, LAND_T, LEAP_V,
    RATIO, MIN_LAND, RATIO_TREES, arrival, reaches, minHeight, UV, SUIT, HOME, RECORDS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GlideModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
