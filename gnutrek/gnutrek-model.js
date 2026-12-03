'use strict';
// 牛羚大遷徙的規則和數字：帶一群牛羚跟著雨找新草、遇到獅子擠在一起、在馬拉河選淺灘大家一起衝過去（大遷徙）；
// 再當一年莽原的管理員：牛羚把草吃短、野火就燒不過去，糞金龜把便便埋進土裡（莽原的除草機）。純函式和小狀態機，可以用 node 測，畫面在 gnutrek.js。
(function (root) {
  // ---------- 大遷徙 ----------
  // 單位是「遊戲格」和秒，不是公尺；草的高度 0（光禿禿）到 1（又綠又高）。只保留「下雨才長新草、吃過的地方就沒草、
  // 擠在一起獅子找不到落單的、大家一起過河鱷魚一下子抓不完、深水和陡岸最危險」。
  const CELL = 50;              // 草地一格多大
  const V_LOOSE = 82, V_TIGHT = 54;   // 散開走、擠在一起走的速度（格／秒）
  const R_LOOSE = 64, R_TIGHT = 28;   // 40 頭牛羚散開、擠在一起時的半徑
  const TIGHT_UP = 1.9, TIGHT_DOWN = 0.9;   // 「擠在一起」每秒變緊、變鬆多少（0 散開～1 最緊）
  const HUNGER = 0.03;          // 體力每秒掉多少（1 是滿的）
  const EAT = 0.92;             // 站著吃草：每秒吃掉一格草的大約 90%
  const MOVE_EAT = 0.5;         // 邊走邊吃只吃得到一半
  const TIGHT_EAT = 0.35;       // 擠在一起時大部分的牛羚吃不到草，只剩 35%
  const FK = 0.075;             // 吃 1 份草補多少體力
  const GROW = 0.5;             // 下雨的地方，草每秒長高 0.5
  const SMELL = 560;            // 離下雨的地方多近，畫面上會出現「聞到雨」的味道線（遊戲的設定）
  const LION_SEE = 150;         // 牛羚群的邊邊離獅子多近，獅子會衝出來
  const CHARGE = 1.3;           // 獅子衝過來要幾秒（這段時間來得及擠在一起）
  const LION_REST = 4.5;        // 獅子撲完要休息幾秒才會再埋伏
  const SAFE_K = 0.65, HALF_K = 0.35;  // 獅子衝到時有多緊：≥0.65 找不到落單的；0.35–0.65 抓走 1 頭；更鬆抓走 2 頭
  const BANK = 46;              // 離河岸多近才可以過河
  const CROC_V = 30, CROC_R = 115;   // 鱷魚游過來的速度、過河的地方多近以內的鱷魚會來抓
  const CROC_FIRST = 0.8, CROC_EVERY = 1.4, CROC_FULL = 3;   // 鱷魚第一口在 0.8 秒、之後每 1.4 秒一口，一隻最多吃 3 頭就飽了
  const DROWN = { shallow: 0, deep: 0.2, steep: 0.12 };       // 在這種河段過河，會有多少比例被水沖走或在陡岸擠倒
  const crossTime = (n, k) => 1.4 + n * (0.012 + 0.1 * (1 - k));   // 大家一起衝很快過完；零零星星的要拖很久

  // n 幾頭、need 至少要剩幾頭、goal 要吃到幾份草、F0 一開始的體力、base 乾草的高度
  // storms：{x, y, r, t0, t1} 在 t0～t1 秒下雨（t0 是負的＝一開始就已經下過一陣子）；lions：埋伏的位置；river：y0–y1 是河，segs 是一段一段的河岸
  const LEVELS = [
    { id: 'rain', W: 1400, H: 900, n: 30, need: 30, goal: 24, F0: 0.75, base: 0.14, start: [240, 660],
      storms: [{ x: 860, y: 330, r: 210, t0: -4, t1: 14 }, { x: 1160, y: 680, r: 180, t0: 10, t1: 30 }], lions: [], river: null },
    { id: 'lion', W: 1600, H: 1000, n: 40, need: 36, goal: 28, F0: 0.8, base: 0.13, start: [200, 800],
      storms: [{ x: 1300, y: 300, r: 230, t0: -4, t1: 40 }], lions: [[620, 660], [930, 470], [1110, 300], [1240, 560]], river: null },
    { id: 'river', W: 1500, H: 1100, n: 40, need: 33, goal: 18, F0: 0.85, base: 0.12, start: [560, 960],
      storms: [{ x: 760, y: 210, r: 240, t0: -4, t1: 60 }], lions: [],
      river: { y0: 420, y1: 510, segs: [[0, 330, 'deep'], [330, 520, 'steep'], [520, 760, 'deep'], [760, 930, 'shallow'], [930, 1130, 'steep'], [1130, 1500, 'deep']], crocs: [280, 600, 840, 1000, 1290] } },
    { id: 'dry', W: 1800, H: 1200, n: 40, need: 36, goal: 32, F0: 0.75, base: 0.07, start: [280, 940],
      storms: [{ x: 920, y: 430, r: 190, t0: 1, t1: 12 }, { x: 1480, y: 860, r: 180, t0: 11, t1: 24 }, { x: 1440, y: 260, r: 210, t0: 21, t1: 60 }],
      lions: [[620, 680], [1080, 560], [1300, 980], [1250, 360]], river: null },
    { id: 'great', W: 2000, H: 1400, n: 50, need: 44, goal: 36, F0: 0.75, base: 0.08, start: [300, 1220],
      storms: [{ x: 700, y: 1050, r: 220, t0: -4, t1: 9 }, { x: 1260, y: 860, r: 190, t0: 7, t1: 20 }, { x: 1180, y: 220, r: 280, t0: 15, t1: 80 }],
      lions: [[960, 980], [1560, 760], [880, 720]],
      river: { y0: 440, y1: 530, segs: [[0, 300, 'steep'], [300, 640, 'deep'], [640, 820, 'steep'], [820, 1000, 'shallow'], [1000, 1380, 'deep'], [1380, 1560, 'steep'], [1560, 2000, 'deep']], crocs: [180, 520, 760, 900, 1080, 1300, 1700] } },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const segAt = (river, x) => { for (const [a, b, k] of river.segs) if (x >= a && x < b) return k; return river.segs[river.segs.length - 1][2]; };
  const radius = (n, k) => (R_LOOSE + (R_TIGHT - R_LOOSE) * k) * Math.sqrt(Math.max(1, n) / 40);

  function start(i) {
    const lv = level(i), cols = Math.ceil(lv.W / CELL), rows = Math.ceil(lv.H / CELL), g = new Array(cols * rows);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let v = lv.base * (0.6 + 0.8 * hash(c, r));
      const x = (c + 0.5) * CELL, y = (r + 0.5) * CELL;
      for (const s of lv.storms) if (s.t0 < 0) { const d = Math.hypot(x - s.x, y - s.y); if (d < s.r) v = Math.max(v, 0.75 + 0.25 * hash(r, c) - 0.25 * (d / s.r) ** 2); }
      if (lv.river && y > lv.river.y0 - CELL * 0.5 && y < lv.river.y1 + CELL * 0.5) v = 0;
      g[r * cols + c] = v;
    }
    return { phase: 'walk', t: 0, x: lv.start[0], y: lv.start[1], n: lv.n, k: 0, F: lv.F0, E: 0, cols, rows, g, moving: false, crossed: false,
      lions: lv.lions.map(([x, y]) => ({ hx: x, hy: y, x, y, st: 'wait', t: 0 })),
      crocs: lv.river ? lv.river.crocs.map((x) => ({ x, home: x, full: 0 })) : [],
      cross: null, lost: { lion: 0, croc: 0, drown: 0 }, reason: '', ev: [] };
  }
  const rad = (s) => radius(s.n, s.k);
  const raining = (st, t) => t >= st.t0 && t < st.t1;
  /** 牛羚群站在河岸邊，可以過河了嗎？ */
  function canCross(s, lv) {
    if (!lv.river || s.crossed || s.phase !== 'walk') return false;
    return s.y - lv.river.y1 - rad(s) * 0.6 < BANK;
  }
  /** 開始過河：在現在的位置，算好要多久、會遇到幾隻鱷魚、會被水沖走幾頭。 */
  function startCross(s, lv) {
    if (!canCross(s, lv)) return false;
    const kind = segAt(lv.river, s.x), T = crossTime(s.n, s.k);
    const crocs = s.crocs.filter((c) => Math.abs(c.x - s.x) < CROC_R);
    s.cross = { x: s.x, kind, T, t: 0, k: s.k, n0: s.n, drownAll: Math.round(s.n * DROWN[kind]), drowned: 0, crocs: crocs.map((c) => ({ c, bites: 0 })) };
    s.phase = 'cross'; s.ev.push({ type: 'cross', kind, crocs: crocs.length });
    return true;
  }
  function lose(s, n, why) { const m = Math.min(n, s.n); s.n -= m; s.lost[why] += m; return m; }

  /** 往前算 dt 秒。input：{ tx, ty }（要走去哪裡，沒有就停著吃草）、tight（擠在一起）、cross（過河）。直接改 s，發生的事情放進 s.ev。 */
  function step(s, inp, dt, lv) {
    if (s.phase === 'won' || s.phase === 'lost') return s;
    s.t += dt;
    // 下雨的地方長出新草
    for (const st of lv.storms) if (raining(st, s.t)) {
      const c0 = Math.max(0, Math.floor((st.x - st.r) / CELL)), c1 = Math.min(s.cols - 1, Math.floor((st.x + st.r) / CELL));
      const r0 = Math.max(0, Math.floor((st.y - st.r) / CELL)), r1 = Math.min(s.rows - 1, Math.floor((st.y + st.r) / CELL));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const x = (c + 0.5) * CELL, y = (r + 0.5) * CELL, d = Math.hypot(x - st.x, y - st.y);
        if (d > st.r || (lv.river && y > lv.river.y0 - CELL * 0.5 && y < lv.river.y1 + CELL * 0.5)) continue;
        const i = r * s.cols + c; s.g[i] = Math.min(1 - 0.2 * (d / st.r) ** 2, s.g[i] + GROW * dt);
      }
    }
    s.F -= HUNGER * dt;
    if (s.phase === 'walk') {
      s.k = Math.min(1, Math.max(0, s.k + (inp.tight ? TIGHT_UP : -TIGHT_DOWN) * dt));
      let R = rad(s);
      s.moving = false;
      if (inp.tx != null) {
        const dx = inp.tx - s.x, dy = inp.ty - s.y, d = Math.hypot(dx, dy);
        if (d > 8) { const v = V_LOOSE + (V_TIGHT - V_LOOSE) * s.k, m = Math.min(d, v * dt); s.x += dx / d * m; s.y += dy / d * m; s.moving = true; s.dir = dx >= 0 ? 1 : -1; }
      }
      s.x = Math.min(lv.W - R * 0.7, Math.max(R * 0.7, s.x)); s.y = Math.min(lv.H - R * 0.6, Math.max(R * 0.6, s.y));
      if (lv.river) { if (s.crossed) s.y = Math.min(s.y, lv.river.y0 - R * 0.6 - 6); else s.y = Math.max(s.y, lv.river.y1 + R * 0.6 + 6); }
      // 吃草：牛羚群蓋住的格子
      const mult = (s.moving ? MOVE_EAT : 1) * (1 - (1 - TIGHT_EAT) * s.k);
      const RE = R + 18, c0 = Math.max(0, Math.floor((s.x - RE) / CELL)), c1 = Math.min(s.cols - 1, Math.floor((s.x + RE) / CELL));
      const r0 = Math.max(0, Math.floor((s.y - RE) / CELL)), r1 = Math.min(s.rows - 1, Math.floor((s.y + RE) / CELL));
      let eat = 0;
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (Math.hypot((c + 0.5) * CELL - s.x, (r + 0.5) * CELL - s.y) > RE) continue;
        const i = r * s.cols + c, b = Math.min(s.g[i], s.g[i] * EAT * mult * dt + 0.004 * dt);
        s.g[i] -= b; eat += b;
      }
      eat *= Math.sqrt(s.n / 40);
      s.F = Math.min(1, s.F + eat * FK); s.E += eat;
      s.rate = eat / dt;
      // 獅子：躲在草叢裡，牛羚群靠太近就衝出來；衝到的那一刻，看牛羚群有多緊
      R = rad(s);
      for (const L of s.lions) {
        const d = Math.hypot(L.x - s.x, L.y - s.y);
        if (L.st === 'wait') { if (d < LION_SEE + R) { L.st = 'charge'; L.t = 0; s.ev.push({ type: 'roar', L }); } }
        else if (L.st === 'charge') {
          L.t += dt;
          const dx = L.x - s.x, dy = L.y - s.y, d = Math.hypot(dx, dy) || 1, f = Math.min(1, dt * 2.4);   // 衝到牛羚群的邊邊
          L.x += (s.x + dx / d * R * 0.95 - L.x) * f; L.y += (s.y + dy / d * R * 0.7 - L.y) * f;
          if (L.t >= CHARGE) {
            const got = s.k >= SAFE_K ? 0 : s.k >= HALF_K ? 1 : 2;
            lose(s, got, 'lion'); s.ev.push({ type: 'pounce', got, L, x: L.x, y: L.y });
            L.st = 'rest'; L.t = 0;
          }
        } else { L.t += dt; L.x += (L.hx - L.x) * Math.min(1, dt * 0.8); L.y += (L.hy - L.y) * Math.min(1, dt * 0.8); if (L.t >= LION_REST) L.st = 'wait'; }
      }
      // 鱷魚：牛羚群走近河邊，鱷魚就往那裡游
      if (lv.river && !s.crossed) for (const c of s.crocs) {
        const near = s.y - lv.river.y1 < 320, to = near ? s.x : c.home, v = near ? CROC_V : 10;
        c.x += Math.max(-v * dt, Math.min(v * dt, to - c.x));
      }
      if (inp.cross) startCross(s, lv);
    } else if (s.phase === 'cross') {
      const X = s.cross; X.t += dt;
      for (const b of X.crocs) {
        while (b.bites < CROC_FULL && X.t < X.T && X.t >= CROC_FIRST + b.bites * CROC_EVERY) { b.bites++; if (lose(s, 1, 'croc')) s.ev.push({ type: 'croc', x: b.c.x }); }
      }
      const want = Math.floor(X.drownAll * Math.min(1, X.t / X.T));
      if (want > X.drowned) { const m = lose(s, want - X.drowned, 'drown'); X.drowned = want; if (m) s.ev.push({ type: 'drown', kind: X.kind, m }); }
      if (X.t >= X.T) { s.phase = 'walk'; s.crossed = true; s.y = lv.river.y0 - rad(s) * 0.6 - 10; for (const b of X.crocs) b.c.full = b.bites; s.ev.push({ type: 'crossed', kind: X.kind, lost: X.n0 - s.n }); }
    }
    if (s.phase === 'walk' || s.phase === 'cross') {
      if (s.n < lv.need) { s.phase = 'lost'; s.reason = mainReason(s); s.ev.push({ type: 'lost', reason: s.reason }); }
      else if (s.F <= 0) { s.F = 0; s.phase = 'lost'; s.reason = 'hungry'; s.ev.push({ type: 'lost', reason: 'hungry' }); }
      else if (s.phase === 'walk' && s.E >= lv.goal && (!lv.river || s.crossed)) { s.phase = 'won'; s.ev.push({ type: 'won' }); }
    }
    return s;
  }
  /** 輸了的時候最該改的是哪一個：獅子 lions、深水 deep、陡岸 steep、零零星星過河 trickle、在岸邊等太久鱷魚都來了 crocs。 */
  function mainReason(s) {
    const L = s.lost, X = s.cross;
    if (L.lion >= L.croc + L.drown) return 'lions';
    if (X && L.drown >= L.croc) return X.kind === 'deep' ? 'deep' : 'steep';
    if (X && X.k < 0.6) return 'trickle';
    return 'crocs';
  }
  /** 地圖上哪裡的草最好吃（考慮遠近）。 */
  function bestGrass(s, lv) {
    let best = null, bs = -1;
    for (let r = 0; r < s.rows; r++) for (let c = 0; c < s.cols; c++) {
      const x = (c + 0.5) * CELL, y = (r + 0.5) * CELL;
      if (lv.river && (s.crossed ? y > lv.river.y0 : y < lv.river.y1)) continue;
      let v = s.g[r * s.cols + c] - Math.hypot(x - s.x, y - s.y) / 2600;
      for (const L of s.lions) if (Math.hypot(L.hx - x, L.hy - y) < LION_SEE + 90) v -= 0.5;
      if (v > bs) { bs = v; best = [x, y]; }
    }
    for (const st of lv.storms) if (raining(st, s.t) && (!lv.river || (s.crossed ? st.y < lv.river.y0 : st.y > lv.river.y1))) {
      const v = 0.95 - Math.hypot(st.x - s.x, st.y - s.y) / 2600;
      if (v > bs && !s.lions.some((L) => Math.hypot(L.hx - st.x, L.hy - st.y) < LION_SEE + 90)) { bs = v; best = [st.x, st.y]; }
    }
    return best;
  }
  /** 最近的淺灘在哪裡（x）。 */
  function ford(lv, x) {
    let best = null;
    for (const [a, b, k] of lv.river.segs) if (k === 'shallow') { const m = (a + b) / 2; if (best === null || Math.abs(m - x) < Math.abs(best - x)) best = m; }
    return best;
  }
  const lionNear = (s, extra) => s.lions.some((L) => L.st !== 'rest' && Math.hypot(L.x - s.x, L.y - s.y) < LION_SEE + rad(s) + extra);
  /** 隊長示範：往最好的草走；靠近獅子先擠在一起；到河邊找淺灘，擠好了大家一起衝。 */
  function autopilot(s, lv) {
    if (s.phase !== 'walk') return {};
    if (lv.river && !s.crossed) {
      const fx = ford(lv, s.x), by = lv.river.y1 + rad(s) * 0.6 + 10;
      const near = s.y - lv.river.y1 < 240, atFord = Math.abs(s.x - fx) < 30;
      const tight = near || lionNear(s, 60);
      return { tx: fx, ty: by, tight, cross: atFord && canCross(s, lv) && s.k >= 0.95 };
    }
    const b = bestGrass(s, lv);
    return { tx: b ? b[0] : null, ty: b ? b[1] : null, tight: lionNear(s, 60) || s.lions.some((L) => L.st === "charge") };
  }
  /** 從頭到尾跑一關：policy(s, lv, dt) 回傳 input。回傳 { win, reason, n, T }。 */
  function simulate(i, policy, dt = 1 / 30) {
    const lv = level(i), s = start(i);
    for (let k = 0; k < 30 * 300; k++) {
      step(s, policy(s, lv, dt) || {}, dt, lv); s.ev.length = 0;
      if (s.phase === 'won') return { win: true, n: s.n, T: s.t, lost: s.lost };
      if (s.phase === 'lost') return { win: false, reason: s.reason, n: s.n, T: s.t, lost: s.lost };
    }
    return { win: false, reason: 'timeout', n: s.n, T: s.t, lost: s.lost };
  }

  // ---------- 莽原的除草機（一年） ----------
  // 六塊草地排成一排；雨季草長高、乾季草變乾；閃電打到高高的乾草就起火，火會燒到旁邊一樣高的草地，碰到短草就停。
  const PLOTS = 6;
  const YEAR = 46, RAIN_END = 22;     // 一年在畫面上 46 秒：前 22 秒是雨季
  const GROW2 = 0.055;                // 雨季草每秒長多少（乘上土壤的肥沃度）
  const EAT2 = 0.17;                  // 牛羚群每秒把一塊草地吃矮多少
  const FIRE_H = 0.5;                 // 草比這個高（燃料夠多）才燒得起來
  const BURN_T = 1.6;                 // 一塊草地燒完要幾秒，燒完再燒到旁邊
  const DUNG_EVERY = 1.5, DUNG_MAX = 4;  // 牛羚一邊吃一邊拉便便
  const FERT_UP = 0.12, FERT_MAX = 1.6;  // 埋一坨便便，那塊地明年長草快一點
  const STRIKES = [{ t: 32, p: 1 }, { t: 39, p: 4 }];   // 乾季的雷擊：第幾秒、打在第幾塊
  const WARN = 6;                     // 雷雨雲提早幾秒出現
  const GOAL_BURY = 8, GOAL_BURNT = 2;
  const H0 = [0.25, 0.2, 0.3, 0.22, 0.2, 0.3];
  function yearStart(herd = true) {
    return { t: 0, plots: H0.map((h) => ({ h, fert: 1, dung: 0, buried: 0, fire: 0, burnt: false })), herd, hp: 2, to: 2, buried: 0, dropT: 0, strikes: 0, done: false, ev: [] };
  }
  const burntCount = (y) => y.plots.filter((p) => p.burnt).length;
  /** 往前算 dt 秒。input：{ goto: 第幾塊、bury: 第幾塊（派糞金龜埋那裡的便便） }。 */
  function yearStep(y, inp, dt) {
    if (y.done) return y;
    y.t += dt;
    const rainy = y.t < RAIN_END;
    if (y.herd && inp.goto != null && inp.goto >= 0 && inp.goto < PLOTS) y.to = inp.goto;
    if (y.herd) { const d = y.to - y.hp; y.hp += Math.max(-dt * 1.4, Math.min(dt * 1.4, d)); }
    for (const p of y.plots) if (rainy && !p.burnt && !p.fire) p.h = Math.min(1, p.h + GROW2 * p.fert * dt);
    if (y.herd && Math.abs(y.hp - y.to) < 0.05) {
      const p = y.plots[y.to];
      if (!p.fire && p.h > 0.06) {
        p.h = Math.max(0.05, p.h - EAT2 * dt);
        y.dropT += dt;
        if (y.dropT >= DUNG_EVERY) { y.dropT = 0; if (p.dung < DUNG_MAX && !p.burnt) { p.dung++; y.ev.push({ type: 'dung', p: y.to }); } }
      }
    }
    if (inp.bury != null && y.plots[inp.bury] && y.plots[inp.bury].dung > 0) {
      const p = y.plots[inp.bury]; p.dung--; p.buried++; y.buried++; p.fert = Math.min(FERT_MAX, p.fert + FERT_UP);
      y.ev.push({ type: 'bury', p: inp.bury });
    }
    while (y.strikes < STRIKES.length && y.t >= STRIKES[y.strikes].t) {
      const S = STRIKES[y.strikes++], p = y.plots[S.p];
      if (!p.burnt && !p.fire && p.h >= FIRE_H) { p.fire = 0.001; y.ev.push({ type: 'ignite', p: S.p }); } else y.ev.push({ type: 'fizzle', p: S.p, burnt: p.burnt });
    }
    y.plots.forEach((p, i) => {
      if (!p.fire) return;
      p.fire += dt;
      if (p.fire >= BURN_T) {
        p.fire = 0; p.burnt = true; p.h = 0; p.dung = 0; y.ev.push({ type: 'burnt', p: i });
        for (const j of [i - 1, i + 1]) { const q = y.plots[j]; if (q && !q.burnt && !q.fire && q.h >= FIRE_H) { q.fire = 0.001; y.ev.push({ type: 'spread', p: j }); } }
      }
    });
    if (y.t >= YEAR && !y.plots.some((p) => p.fire)) { y.done = true; y.ev.push({ type: 'end', burnt: burntCount(y), buried: y.buried }); }
    return y;
  }
  /** 示範：雷雨雲出現就去把那塊吃短；有便便就埋。 */
  function yearAuto(y) {
    const next = STRIKES[y.strikes];
    let goto = y.to;
    if (next && y.t >= next.t - WARN - 4) goto = next.p;
    else if (y.t > 10) { let best = -1, bh = -1; y.plots.forEach((p, i) => { if (!p.burnt && p.h > bh) { bh = p.h; best = i; } }); goto = best; }
    const bury = y.plots.findIndex((p) => p.dung > 0);
    return { goto, bury: bury >= 0 ? bury : null };
  }
  function simulateYear(policy, herd = true, dt = 1 / 30) {
    const y = yearStart(herd);
    for (let k = 0; k < 30 * 120 && !y.done; k++) { yearStep(y, policy ? policy(y) : {}, dt); y.ev.length = 0; }
    return { burnt: burntCount(y), buried: y.buried, plots: y.plots.map((p) => +p.h.toFixed(2)) };
  }

  // ---------- 紀錄卡（數字都查過） ----------
  const RECORDS = [
    { id: 'rain' },    // 牛羚跟著下雨長出來的新草走，一年繞一大圈
    { id: 'lion' },    // 失敗也拿得到：掠食者常常挑落單的
    { id: 'mara' },    // 馬拉河：2011–2015 年平均每年大約 6,250 頭淹死，屍體養活了河
    { id: 'million' }, // 1950 年代末大約 20 萬頭 → 1970 年代末大約 150 萬頭，現在還有一百多萬
    { id: 'fire' },    // 牛羚變多，野火變少（Holdo 等人 2009）
    { id: 'beetle' },  // 糞金龜把新鮮的便便埋進土裡
  ];

  const api = { CELL, V_LOOSE, V_TIGHT, R_LOOSE, R_TIGHT, TIGHT_UP, TIGHT_DOWN, HUNGER, EAT, MOVE_EAT, TIGHT_EAT, FK, GROW, SMELL, LION_SEE, CHARGE, LION_REST, SAFE_K, HALF_K, BANK, CROC_V, CROC_R, CROC_FIRST, CROC_EVERY, CROC_FULL, DROWN, crossTime,
    LEVELS, level, segAt, radius, start, rad, raining, canCross, startCross, step, mainReason, bestGrass, ford, lionNear, autopilot, simulate,
    PLOTS, YEAR, RAIN_END, GROW2, EAT2, FIRE_H, BURN_T, DUNG_EVERY, DUNG_MAX, FERT_UP, FERT_MAX, STRIKES, WARN, GOAL_BURY, GOAL_BURNT, yearStart, burntCount, yearStep, yearAuto, simulateYear, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GnutrekModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
