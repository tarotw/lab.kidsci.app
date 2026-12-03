'use strict';
// 熱感應岩蟒和近視犀牛的規則和數字（純函式，可以用 node 測；畫面在 pythonrhino.js）。
// 玩法一「熱感應獵人」：躲好、吐舌頭聞路線、用熱感應看溫暖的動物、出擊、纏到心跳停止再放開；最後一關當蟒蛇媽媽護蛋。
// 玩法二「犀牛守護者」：看不清楚的犀牛，靠牛椋鳥警報、鼻子和耳朵判斷誰來了。
// 單位是「遊戲格」和秒，不是公尺；溫度用攝氏，但只是遊戲的設定（真的巢溫看種類和地方）。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hyp = Math.hypot;
  /** 可以重播的亂數（模擬用）：同一顆種子每次都一樣。 */
  function rng(seed = 1) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  // ---------- 路線 ----------
  function pathLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
  /** 沿著路線走 d 格之後的位置和方向。 */
  function pointAt(pts, d) {
    let left = Math.max(0, d);
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], seg = hyp(x1 - x0, y1 - y0);
      if (left <= seg || i === pts.length - 1) { const k = seg ? Math.min(1, left / seg) : 0; return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, ang: Math.atan2(y1 - y0, x1 - x0) }; }
      left -= seg;
    }
    return { x: pts[0][0], y: pts[0][1], ang: 0 };
  }
  /** 點到路線最近的距離。 */
  function distToPath(pts, x, y) {
    let best = Infinity;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy;
      const k = L2 ? clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1) : 0;
      best = Math.min(best, hyp(x - (x0 + dx * k), y - (y0 + dy * k)));
    }
    return best;
  }

  // ---------- 獵物 ----------
  // bp：要多大的纏繞壓力才擋得住血液流動（遊戲的設定：一圈最多 PER_COIL）；flow：血液被擋住後，幾秒心跳會停；struggle：壓力不夠時掙扎得多快
  const PREY = {
    rat: { len: 26, speed: 46, bp: 0.7, flow: 2.4, struggle: 0.34, warm: true },
    hare: { len: 34, speed: 58, bp: 1.2, flow: 2.8, struggle: 0.36, warm: true },
    antelope: { len: 70, speed: 50, bp: 2.0, flow: 3.2, struggle: 0.34, warm: true },
  };

  // ---------- 狩獵的規則 ----------
  const STRIKE_R = 96;      // 出擊打得到的距離（頭到獵物）
  const NOTICE_R = 200;     // 獵物在這個距離以內，才會注意到你在動
  const SNEAK = 34;         // 比這個速度慢，就算靠近也不容易被發現（慢慢爬）
  const MAX_SPEED = 150;    // 蛇頭最快的速度
  const FOLLOW = 1.4;       // 手指離蛇頭超過 CREEP_R 以後，每多 1 格快 1.4 格／秒
  const CREEP_R = 70;       // 手指在蛇頭附近（這個距離以內）＝慢慢爬，最快 SNEAK×0.9
  /** 拖著畫面時蛇頭的速度：手指靠近蛇頭就慢慢爬，拉得很遠就衝過去（會被發現）。 */
  const dragSpeed = (d) => Math.min(MAX_SPEED, d <= CREEP_R ? d / CREEP_R * SNEAK * 0.9 : SNEAK * 0.9 + (d - CREEP_R) * FOLLOW);
  const HIDE_TIME = 1.0;    // 不動多久算「躲好了」
  const FRESH_MIN = 0.5;    // 化學雷達：氣味要這麼濃，才是動物常常走的新鮮路線
  const SCENT_SIGMA = 46;   // 氣味從路線往旁邊散開多遠
  const NOBODY_T = 6;       // 躲在沒有動物經過的地方，等這麼久就天亮了
  const SEARCH_T = 45;      // 找路線的時間：太久沒躲好，天就亮了
  // 纏繞
  const PER_COIL = 0.9, MAX_COILS = 3, COIL_TIME = 0.75;
  const RELEASE_OK = 1.6;   // 心跳停了以後，這麼快放開才拿得到「心跳感應」那顆星
  const STAMINA_USE = 0.055;

  const W = { x0: -420, x1: 420, y0: -260, y1: 260 };
  const WATER = { x: 300, y: -70, r: 96 };
  const LEVELS = [
    { id: 'ambush', kind: 'hunt', prey: 'rat', dark: 0.42, heat: 'always', head: [-40, 96, -1.9],
      path: [[-330, -120], [-200, -40], [-110, 30], [10, 46], [140, 20], [250, -30], [300, -60]], delay: 0.6, stops: [0.9, 1.6] },
    { id: 'heat', kind: 'hunt', prey: 'rat', dark: 0.05, heat: 'toggle', stalk: true, head: [-330, 170, -0.5],
      lumps: [[40, -90], [180, 20], [-60, -10], [250, -170], [-180, -160]], stay: 34 },
    { id: 'tongue', kind: 'hunt', prey: 'hare', dark: 0.3, heat: 'toggle', tongue: true, head: [-330, 190, -0.4],
      trails: [
        { fresh: 1, pts: [[-440, -40], [-200, -110], [10, -60], [160, -90], [240, -80]] },
        { fresh: 0.32, pts: [[-300, -260], [-150, -150], [-40, 60], [120, 160], [320, 240]] },
        { fresh: 0.14, pts: [[-440, 120], [-260, 40], [-140, 200], [40, 240]] },
      ] },
    { id: 'antelope', kind: 'hunt', prey: 'antelope', dark: 0.3, heat: 'toggle', watch: true, head: [178, 14, -0.6],
      path: [[-440, 210], [-220, 150], [0, 90], [150, 30], [222, -26]], delay: 1.0 },
    { id: 'brood', kind: 'brood' },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 化學雷達：某一點聞得到多濃的「動物走過」的味道（0–1）。 */
  function scentAt(lv, x, y) {
    if (!lv.trails) return 0;
    let s = 0;
    for (const t of lv.trails) { const d = distToPath(t.pts, x, y); s += t.fresh * Math.exp(-(d * d) / (2 * SCENT_SIGMA * SCENT_SIGMA)); }
    return clamp(s, 0, 1);
  }
  /** 吐一次舌頭：分叉的兩個舌尖各聞一邊（畫面上把兩邊分開一點，才看得出差別）。 */
  function tongueSample(lv, x, y, dir) {
    const fx = x + Math.cos(dir) * 18, fy = y + Math.sin(dir) * 18, px = -Math.sin(dir) * 26, py = Math.cos(dir) * 26;
    return { left: scentAt(lv, fx - px, fy - py), right: scentAt(lv, fx + px, fy + py), here: scentAt(lv, x, y) };
  }

  function start(i, r = rng(7)) {
    const lv = level(i);
    if (lv.kind === 'brood') return broodStart();
    const s = { t: 0, x: lv.head[0], y: lv.head[1], dir: lv.head[2], speed: 0, still: 2, alert: 0, alertMax: 0, heat: lv.heat === 'always',
      phase: lv.stalk ? 'stalk' : lv.tongue ? 'search' : 'wait', result: null, c: null, prey: null, rocks: [], committed: null, waitT: 0, tongueT: 0, flicks: 0, lastTongue: null };
    const P = PREY[lv.prey];
    if (lv.stalk) {
      const k = Math.floor(r() * lv.lumps.length);
      s.rocks = lv.lumps.filter((_, j) => j !== k).map(([x, y]) => ({ x, y }));
      const [hx, hy] = lv.lumps[k];
      s.prey = { kind: lv.prey, x: hx, y: hy, hx, hy, ang: r() * 6.28, d: 0, mode: 'eat', modeT: 1 + r(), watching: false, gone: false, stay: lv.stay, len: P.len };
    } else if (!lv.tongue) s.prey = newWalker(lv.path, lv.prey, -lv.delay * P.speed);
    return s;
  }
  function newWalker(path, kind, d0 = 0) { return { kind, path, d: d0, x: path[0][0], y: path[0][1], ang: 0, mode: 'walk', modeT: 1.2, watching: false, drinks: 0, gone: false, len: PREY[kind].len }; }

  /** 獵物動一步：走路、停下來（聞、吃、喝水），小羚羊停下來時會抬頭張望（watching）。 */
  function stepPrey(p, lv, dt, r) {
    const P = PREY[p.kind];
    p.modeT -= dt;
    if (lv.stalk) {   // 在原地吃東西，偶爾挪一下
      p.stay -= dt;
      if (p.modeT <= 0) { p.mode = p.mode === 'eat' ? 'shuffle' : 'eat'; p.modeT = p.mode === 'eat' ? 1.4 + r() * 1.6 : 0.6 + r() * 0.5; if (p.mode === 'shuffle') p.ang = Math.atan2(p.hy - p.y, p.hx - p.x) + (r() - 0.5) * 2.4; }
      if (p.mode === 'shuffle') { p.x += Math.cos(p.ang) * 22 * dt; p.y += Math.sin(p.ang) * 22 * dt; }
      if (p.stay <= 0) p.gone = true;
      return;
    }
    const end = pathLen(p.path);
    if (p.d < 0) { p.d += P.speed * dt; return; }               // 還沒走進畫面
    if (p.d >= end) {                                            // 走到水邊：喝水、抬頭看，再離開
      if (lv.watch) {
        if (p.modeT <= 0) { if (p.mode === 'drink') { p.mode = 'look'; p.modeT = 1.0 + r() * 0.6; } else { p.drinks++; p.mode = 'drink'; p.modeT = 1.9 + r() * 0.8; } }
        p.watching = p.mode === 'look';
        if (p.drinks > 3 && p.mode === 'look' && p.modeT < 0.3) p.gone = true;
      } else p.gone = true;
      return;
    }
    if (p.modeT <= 0) {
      if (p.mode === 'walk') { p.mode = lv.watch ? (r() < 0.62 ? 'look' : 'graze') : 'sniff'; p.modeT = lv.watch ? 0.9 + r() * 0.7 : (lv.stops ? lv.stops[0] + r() * (lv.stops[1] - lv.stops[0]) * 0.5 : 0.6 + r() * 0.6); }
      else { p.mode = 'walk'; p.modeT = 1.3 + r() * 1.2; }
    }
    p.watching = p.mode === 'look';
    if (p.mode === 'walk') p.d += P.speed * dt;
    const q = pointAt(p.path, p.d); p.x = q.x; p.y = q.y; p.ang = q.ang;
  }

  /** 狩獵往前算 dt 秒（會改 s）。inp：{tx,ty}（手指拖的位置，沒有就 null）或 {mx,my}（鍵盤方向，-1–1），heat、strike、hide、tongue、hold。 */
  function huntStep(s, inp, dt, lv, r = Math.random) {
    s.t += dt;
    if (s.phase === 'won' || s.phase === 'fail') return s;
    if (s.phase === 'squeeze') {
      squeezeStep(s.c, !!inp.hold, dt, PREY[s.prey.kind]);
      if (s.c.result) { s.phase = s.c.result === 'ok' ? 'won' : 'fail'; s.result = s.c.result; if (s.result === 'escape') s.prey.gone = true; }
      return s;
    }
    if (lv.heat === 'toggle' && inp.heat !== undefined) s.heat = !!inp.heat;
    // 移動：手指拖、或鍵盤方向（鍵盤固定慢慢爬）
    let vx = 0, vy = 0;
    if (s.phase !== 'hidden') {
      if (inp.tx !== undefined && inp.tx !== null) { const dx = inp.tx - s.x, dy = inp.ty - s.y, d = hyp(dx, dy); if (d > 4) { const v = dragSpeed(d); vx = dx / d * v; vy = dy / d * v; } }
      else if (inp.mx || inp.my) { const d = hyp(inp.mx || 0, inp.my || 0); vx = (inp.mx || 0) / d * SNEAK * 0.85; vy = (inp.my || 0) / d * SNEAK * 0.85; }
    }
    s.speed = hyp(vx, vy);
    if (s.speed > 1) { s.x = clamp(s.x + vx * dt, W.x0 + 20, W.x1 - 20); s.y = clamp(s.y + vy * dt, W.y0 + 20, W.y1 - 20); const a = Math.atan2(vy, vx); let da = a - s.dir; da = Math.atan2(Math.sin(da), Math.cos(da)); s.dir += da * Math.min(1, dt * 8); s.still = 0; } else s.still += dt;
    // 化學雷達
    s.tongueT = Math.max(0, s.tongueT - dt);
    if (inp.tongue && s.tongueT <= 0) { s.tongueT = 0.55; s.flicks++; s.lastTongue = tongueSample(lv, s.x, s.y, s.dir); }
    // 躲在這裡（只有找路線的那一關要按）
    if (s.phase === 'search' && inp.hide) {
      const here = scentAt(lv, s.x, s.y); s.committed = { x: s.x, y: s.y, scent: here }; s.phase = 'hidden'; s.waitT = 0;
      if (here >= FRESH_MIN) {
        let best = null, bd = Infinity; for (const t of lv.trails) { const d = distToPath(t.pts, s.x, s.y); if (t.fresh >= FRESH_MIN && d < bd) { bd = d; best = t; } }
        s.prey = newWalker(best.pts, lv.prey, -1.2 * PREY[lv.prey].speed);
      }
    }
    if (s.phase === 'search' && s.t > SEARCH_T) { s.phase = 'fail'; s.result = 'dawn'; return s; }
    if (s.phase === 'hidden') { s.waitT += dt; if (!s.prey && s.waitT > NOBODY_T) { s.phase = 'fail'; s.result = 'nobody'; return s; } }
    // 獵物和警覺
    const p = s.prey;
    if (p && !p.gone) {
      stepPrey(p, lv, dt, r);
      const d = hyp(p.x - s.x, p.y - s.y);
      if (p.d >= 0 && d < NOTICE_R) s.alert += dt * (Math.max(0, s.speed - SNEAK) / 30 + (p.watching ? s.speed / 22 : 0));
      if (s.speed < 1) s.alert -= dt * 0.25;
      s.alert = clamp(s.alert, 0, 1); s.alertMax = Math.max(s.alertMax, s.alert);
      if (s.alert >= 1) { s.phase = 'fail'; s.result = 'seen'; p.gone = true; return s; }
      if (p.gone) { s.phase = 'fail'; s.result = 'passed'; return s; }
    }
    if (inp.strike) strike(s, lv);
    return s;
  }
  /** 出擊：打得到的範圍裡最近的東西。石頭＝咬到石頭；獵物正在張望＝被躲開；太遠＝撲空。 */
  function strike(s, lv) {
    if (!['wait', 'stalk', 'hidden', 'search'].includes(s.phase)) return s;
    const p = s.prey && !s.prey.gone && s.prey.d >= 0 ? s.prey : null;
    let best = null, bd = STRIKE_R;
    for (const rk of s.rocks) { const d = hyp(rk.x - s.x, rk.y - s.y); if (d < bd) { bd = d; best = { rock: rk }; } }
    if (p) { const d = hyp(p.x - s.x, p.y - s.y) - p.len * 0.3; if (d < bd) { bd = d; best = { prey: p }; } }
    s.strikeAt = best ? (best.rock || best.prey) : { x: s.x + Math.cos(s.dir) * STRIKE_R, y: s.y + Math.sin(s.dir) * STRIKE_R };
    if (!best) { s.phase = 'fail'; s.result = 'far'; if (p) p.gone = true; return s; }
    if (best.rock) { s.phase = 'fail'; s.result = 'rock'; if (p) p.gone = true; return s; }
    if (p.watching) { s.phase = 'fail'; s.result = 'dodge'; p.gone = true; return s; }
    s.phase = 'squeeze'; s.c = squeezeStart(); p.mode = 'caught'; p.watching = false;
    return s;
  }

  /** 隊長示範（狩獵）：埋伏時不動；獵物進範圍又沒在張望就出擊；纏到心跳停止馬上放開。
   *  潛行那關慢慢爬向「熱的」那一團；找路線那關吐舌頭、爬到最濃的路線上躲好。回傳 huntStep 用的 inp。 */
  function huntAutopilot(s, lv) {
    const inp = { heat: true };
    if (s.phase === 'squeeze') { inp.hold = !s.c.stopped; return inp; }
    const p = s.prey && !s.prey.gone && s.prey.d >= 0 ? s.prey : null;
    const inRange = p && hyp(p.x - s.x, p.y - s.y) - p.len * 0.3 < STRIKE_R * 0.8;
    if (s.phase === 'search') {
      if (!s.goal) { const tr = lv.trails.reduce((a, b) => (b.fresh > a.fresh ? b : a)); let best = null, bd = Infinity; const L = pathLen(tr.pts); for (let k = 0; k <= 120; k++) { const q = pointAt(tr.pts, (k / 120) * L); const d = hyp(q.x - s.x, q.y - s.y) + Math.abs(q.x) * 0.3; if (d < bd) { bd = d; best = q; } } s.goal = best; }
      const d = hyp(s.goal.x - s.x, s.goal.y - s.y);
      inp.tongue = true;
      if (d > 6) { const k = Math.min(d, 34) / d; inp.tx = s.x + (s.goal.x - s.x) * k; inp.ty = s.y + (s.goal.y - s.y) * k; } else inp.hide = true;
      return inp;
    }
    if (s.phase === 'stalk' && p) {
      const d = hyp(p.x - s.x, p.y - s.y);
      if (d > STRIKE_R * 0.6) { const v = CREEP_R; inp.tx = s.x + (p.x - s.x) / d * v; inp.ty = s.y + (p.y - s.y) / d * v; return inp; }
    }
    if (inRange && !p.watching) inp.strike = true;
    return inp;
  }

  // ---------- 纏繞：不是悶死，是讓血液流不動、心跳停止 ----------
  function squeezeStart() { return { coils: 1, wind: 0, squeeze: 0, flow: 1, struggle: 0, stamina: 1, stopped: false, after: 0, result: null, t: 0, releasedAt: null }; }
  const pressure = (c) => c.squeeze * c.coils * PER_COIL;
  /** 按住＝纏緊（按久了會多纏一圈）；壓力夠大，血液就流不動，心跳慢慢停下來。心跳停了就要放開（蛇真的會感覺獵物的心跳）。 */
  function squeezeStep(c, hold, dt, P) {
    c.t += dt;
    if (c.stamina <= 0) hold = false;
    c.squeeze += ((hold ? 1 : 0.12) - c.squeeze) * Math.min(1, dt * (hold ? 3.2 : 4.5));
    if (hold && c.coils < MAX_COILS && !c.stopped) { c.wind += dt / COIL_TIME; if (c.wind >= 1) { c.coils++; c.wind = 0; } }
    const pr = pressure(c);
    c.stamina = Math.max(0, c.stamina - dt * STAMINA_USE * c.squeeze * c.coils);
    if (!c.stopped) {
      if (pr >= P.bp) { c.flow -= dt / P.flow; c.struggle = Math.max(0, c.struggle - dt * 0.5); }
      else { c.flow = Math.min(1, c.flow + dt * 0.16); c.struggle += dt * P.struggle * (1 - pr / P.bp) * (c.t < 0.5 ? 0.3 : 1); }
      if (c.flow <= 0) { c.flow = 0; c.stopped = true; }
      if (c.struggle >= 1) { c.result = 'escape'; c.struggle = 1; }
    } else {
      c.after += dt;
      if (c.squeeze < 0.35) { c.result = 'ok'; c.releasedAt = c.after; }
      else if (c.after > 6) { c.result = 'ok'; c.releasedAt = c.after; }
    }
    return c;
  }
  const heartRate = (c) => (c.stopped ? 0 : 0.8 + 1.6 * c.flow);   // 一秒跳幾下（畫面用）
  /** 星星：抓到 1 顆；沒被發現（警覺沒超過一半）1 顆；心跳一停就放開 1 顆。 */
  function stars(s) {
    if (s.phase !== 'won') return 0;
    return 1 + (s.alertMax < 0.5 ? 1 : 0) + (s.c && s.c.releasedAt !== null && s.c.releasedAt <= RELEASE_OK ? 1 : 0);
  }

  // ---------- 蛇媽媽護蛋 ----------
  // 參考：南非岩蟒（南方非洲蟒）媽媽在土豚的舊洞裡生蛋，自己不會產熱，就出去曬太陽，把身體曬到快 40°C，再回去盤著蛋把熱傳給蛋。
  const DAY = 6, SUNNY = 0.56, DAYS = 8;
  const EGG_LO = 30, EGG_HI = 34, EGG_COLD = 28.5, MOM_HOT = 42.5, MOM_WARN = 40;
  const HATCH_T = 34, MASS_MIN = 0.58;
  const CLOUDY = { 3: 0.2, 6: 0.45 };       // 第 3、6 天多雲（太陽比較弱）
  const COLDNIGHT = { 5: 2.2 };              // 第 5 天晚上特別冷
  const dayOf = (t) => Math.floor(t / DAY) + 1;
  function sunAt(t) { const u = (t % DAY) / DAY, d = dayOf(t); return u < SUNNY ? Math.sin(Math.PI * u / SUNNY) * (CLOUDY[d] ?? 1) : 0; }
  function burrowAt(t) { const u = (t % DAY) / DAY, d = dayOf(t); return 27 + 1.2 * sunAt(t) - (u >= SUNNY ? COLDNIGHT[d] || 0 : 0); }
  function broodStart() { return { t: 0, Tm: 31.5, Te: 31.6, mass: 1, out: false, pos: 0, prog: 0, phase: 'brood', result: null, trips: 0, outT: 0, hatched: 0, coldT: 0 }; }
  /** 護蛋往前算 dt 秒（會改 b）。out：按住「出去曬太陽」。 */
  function broodStep(b, out, dt) {
    b.t += dt;
    if (b.phase !== 'brood') return b;
    if (out && !b.out) { b.trips++; b.mass -= 0.006; }
    b.out = !!out;
    b.pos += ((b.out ? 1 : 0) - b.pos) * Math.min(1, dt * 5);   // 0＝盤在蛋上，1＝在洞口曬太陽
    const sun = sunAt(b.t), bur = burrowAt(b.t), cover = 1 - b.pos;
    if (b.out) { b.outT += dt; b.Tm += ((sun > 0.05 ? 44 * sun + 20 * (1 - sun) : 19) - b.Tm) * (sun > 0.05 ? 0.85 * Math.max(sun, 0.25) : 0.35) * dt; }
    else b.Tm += ((bur - b.Tm) * 0.05 - (b.Tm - b.Te) * 0.16 * cover) * dt;
    b.Te += ((bur - b.Te) * (0.07 + 0.2 * b.pos) + (b.Tm - b.Te) * 0.34 * cover) * dt;
    b.mass -= dt * (0.0042 + (b.out ? 0.006 : 0));
    if (b.Te >= EGG_LO && b.Te <= EGG_HI) b.prog += dt / HATCH_T; else b.coldT += dt;
    if (b.Te < EGG_COLD) { b.phase = 'fail'; b.result = 'cold'; }
    else if (b.Tm > MOM_HOT) { b.phase = 'fail'; b.result = 'hot'; }
    else if (b.mass < MASS_MIN) { b.phase = 'fail'; b.result = 'tired'; }
    else if (b.prog >= 1) { b.prog = 1; b.phase = 'won'; b.result = 'hatch'; }
    return b;
  }
  /** 隊長示範：太陽夠大、身體還不夠熱、蛋還暖暖的，就出去曬；身體熱了或太陽下山就回去。 */
  function broodAutopilot(b) {
    const sun = sunAt(b.t);
    if (b.out) return !(b.Tm >= 39.6 || sun < 0.22 || b.Te < 30.2);
    return sun > 0.35 && b.Tm < 37.5 && b.Te > 30.5;
  }
  /** 星星：蛋孵出來 1 顆；媽媽沒有瘦太多（還有 70% 以上）1 顆；蛋不夠暖的時間少於 5 秒 1 顆。 */
  const broodStars = (b) => (b.phase !== 'won' ? 0 : 1 + (b.mass >= 0.7 ? 1 : 0) + (b.coldT < 5 ? 1 : 0));

  // ---------- 犀牛守護者 ----------
  // 犀牛的眼睛很差，只有很近才看得清楚；鼻子和耳朵很好。牛椋鳥看到人會大叫。
  // 2020 年的研究：背上有牛椋鳥的黑犀牛，人走近時 100% 都發現了，平均在 61 公尺外；沒有鳥的只有 23% 發現（Plotz 等人）。
  const VISITORS = ['zebra', 'warthog', 'human', 'giraffe', 'impala', 'human2', 'buffalo'];
  const isDanger = (k) => k === 'human' || k === 'human2';
  const SEE_D = 0.22;       // 距離小於這個（0＝在犀牛旁邊、1＝地平線）才看得清楚
  const HEAR_D = 0.55;      // 聽得到腳步聲
  const BIRD_D = 0.95;      // 牛椋鳥站得高、眼睛好，在很遠就看到人
  const TOO_CLOSE = 0.12;   // 人走到這麼近還沒發現＝太近了
  /** 一個訪客從某個方向走過來時，犀牛拿得到哪些線索。wind：風從哪個方向吹來（-1 左、1 右）；side：訪客從哪邊來。 */
  function clues(kind, dist, side, wind, birds) {
    return { see: dist < SEE_D, hear: dist < HEAR_D, smell: side === wind && dist < 0.8, bird: !!birds && isDanger(kind) && dist < BIRD_D };
  }
  const PLOTZ = { withBirds: 100, without: 23, meters: 61, times: 4 };

  // ---------- 犀牛角 ----------
  const SAMPLES = [
    { id: 'nail', keratin: true }, { id: 'horse', keratin: true }, { id: 'bone', keratin: false }, { id: 'hair', keratin: true }, { id: 'shell', keratin: false },
  ];

  const api = { clamp, rng, pathLen, pointAt, distToPath, PREY, STRIKE_R, NOTICE_R, SNEAK, MAX_SPEED, FOLLOW, CREEP_R, dragSpeed, HIDE_TIME, FRESH_MIN, SCENT_SIGMA, NOBODY_T, SEARCH_T, PER_COIL, MAX_COILS, COIL_TIME, RELEASE_OK, W, WATER, LEVELS, level,
    scentAt, tongueSample, start, newWalker, stepPrey, huntStep, huntAutopilot, strike, squeezeStart, pressure, squeezeStep, heartRate, stars,
    DAY, SUNNY, DAYS, EGG_LO, EGG_HI, EGG_COLD, MOM_HOT, MOM_WARN, HATCH_T, MASS_MIN, dayOf, sunAt, burrowAt, broodStart, broodStep, broodAutopilot, broodStars,
    VISITORS, isDanger, SEE_D, HEAR_D, BIRD_D, TOO_CLOSE, clues, PLOTZ, SAMPLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PythonRhinoModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
