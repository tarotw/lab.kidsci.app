'use strict';
// 磁鐵的隱形手：規則和數字。玩法一「磁力闖關」（拖著磁鐵吸鐵珠、翻面推磁鐵球、讓磁浮列車衝刺），
// 玩法二「做一個指南針」（誰會被吸、磨針、浮在水上找北方、加熱）。純函式，可以用 node 測，畫面在 compass.js。
(function (root) {
  // ---------- 玩法一：磁力闖關（桌面，由上往下看） ----------
  // 單位是「遊戲格」和秒，不是公分：力的大小和距離的關係只保留「越近越強、而且強得很快」。
  const W = 300, H = 180;          // 桌面：x 從 -300 到 300，y 從 -180 到 180（畫面往下是正的）
  const BALL_R = 12;               // 球的半徑
  const MAG_R = 20;                // 你手上的磁鐵（從上面看是圓的）
  const WALL_T = 8;                // 木頭牆的厚度
  const HOLE_R = 22;               // 陷阱洞
  const GOAL_R = 22;               // 終點洞
  const PULL = 900;                // 磁力最大的時候（磁鐵就在球正上方）每秒加速多少
  const REACH = 70;                // 磁力「半衰」的距離：離 70 格只剩四分之一、離 140 格只剩 4%
  const FRICTION = 1.6;            // 桌面摩擦：速度每秒變成 e^-1.6 ≈ 20%
  const VMAX = 330;
  const SNAP = 26;                 // 吸力的時候，球離磁鐵中心比這還近就會「啪」一聲黏上去
  /** 磁力大小：越近越強，而且強得很快（不是真的公式，形狀像真的：近的時候大、遠了很快就沒有）。 */
  const strength = (d) => PULL / Math.pow(1 + (d / REACH) * (d / REACH), 2);

  // 關卡：balls 的 kind：iron 鐵珠（N、S 都吸）、mag 磁鐵球（上面是 N 極）。walls 是線段，holes 是陷阱洞，glass 是磁鐵進不去的玻璃罩。
  const GARAGE = { x0: 150, x1: 300, y0: -66, y1: 66 };   // 玻璃車庫：磁鐵進不去，只能從外面把磁鐵球「推」進去
  const garageWalls = [[150, -66, 254, -66], [150, 66, 254, 66], [254, -66, 254, 66]];
  const LEVELS = [
    { id: 'iron', kind: 'table', time: 0, star3: 16, star2: 30,
      balls: [{ kind: 'iron', x: -232, y: 122, goal: 0 }],
      goals: [{ x: 222, y: -122, kind: 'iron' }],
      walls: [[-110, -182, -110, 50], [70, 182, 70, -50]],
      holes: [[-20, 10], [190, 60], [-200, -60]],
      glass: null,
      path: [[[-150, 124], [-50, 124], [30, 92], [32, -40], [44, -122], [130, -124], [222, -122]]] },
    { id: 'push', kind: 'table', time: 0, star3: 16, star2: 30,
      balls: [{ kind: 'mag', pole: 1, x: -225, y: 0, goal: 0 }],
      goals: [{ x: 212, y: 0, kind: 'mag' }],
      walls: garageWalls,
      holes: [[-60, -60], [-60, 60], [70, -64], [70, 64]],
      glass: GARAGE,
      path: [[[-150, 0], [-60, 0], [70, 0], [160, 0], [212, 0]]] },
    { id: 'both', kind: 'table', time: 90, star3: 40, star2: 65,
      balls: [{ kind: 'iron', x: -235, y: -110, goal: 0 }, { kind: 'mag', pole: 1, x: -235, y: 115, goal: 1 }],
      goals: [{ x: 40, y: -138, kind: 'iron' }, { x: 212, y: 0, kind: 'mag' }],
      walls: [[-302, 0, -120, 0], ...garageWalls],
      holes: [[-40, 20], [110, -60], [100, 118], [-150, -150]],
      glass: GARAGE,
      path: [[[-160, -110], [-60, -100], [40, -138]], [[-160, 115], [-40, 110], [60, 70], [120, 10], [175, 0], [212, 0]]] },
    { id: 'maglev', kind: 'train', time: 0 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  function startTable(i) {
    const lv = level(i);
    return { t: 0, balls: lv.balls.map((b) => ({ ...b, vx: 0, vy: 0, done: false, gone: false })), mag: { x: -120, y: -150, pole: 1, down: false }, result: null, fx: [] };
  }
  /** 磁鐵不能放進玻璃罩，也不能離開桌面。回傳修正後的位置。 */
  function clampMagnet(x, y, lv) {
    x = Math.max(-W, Math.min(W, x)); y = Math.max(-H, Math.min(H, y));
    const g = lv.glass;
    if (g) {
      const pad = MAG_R - 4;
      if (x > g.x0 - pad && x < g.x1 + pad && y > g.y0 - pad && y < g.y1 + pad) {
        const dl = x - (g.x0 - pad), dt = y - (g.y0 - pad), db = g.y1 + pad - y;
        const m = Math.min(dl, dt, db);
        if (m === dl) x = g.x0 - pad; else if (m === dt) y = g.y0 - pad; else y = g.y1 + pad;
      }
    }
    return { x, y };
  }
  /** 磁鐵對球的力：鐵珠一定被吸；磁鐵球看極：同極（N 對 N）推開、異極（N 對 S）吸過來。回傳 {ax, ay, sign}，sign 1 吸、-1 推、0 沒放下。 */
  function forceOn(ball, mag) {
    if (!mag.down) return { ax: 0, ay: 0, sign: 0, d: Infinity };
    const dx = mag.x - ball.x, dy = mag.y - ball.y, d = Math.hypot(dx, dy) || 0.001;
    const sign = ball.kind === 'iron' ? 1 : (mag.pole === ball.pole ? -1 : 1);
    const f = strength(d) * sign;
    return { ax: (dx / d) * f, ay: (dy / d) * f, sign, d };
  }
  function collideWall(b, w) {
    const [x1, y1, x2, y2] = w, ex = x2 - x1, ey = y2 - y1, L2 = ex * ex + ey * ey;
    const u = Math.max(0, Math.min(1, ((b.x - x1) * ex + (b.y - y1) * ey) / L2));
    const px = x1 + ex * u, py = y1 + ey * u, dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy), r = BALL_R + WALL_T / 2;
    if (d >= r || d === 0) return false;
    const nx = dx / d, ny = dy / d;
    b.x = px + nx * r; b.y = py + ny * r;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= 1.5 * vn * nx; b.vy -= 1.5 * vn * ny; }
    return Math.abs(vn) > 40;
  }
  /** 往前算 dt 秒。會改 s（為了快），也回傳它。s.result：null 還在玩、ok 過關、snap 黏住、hole 掉洞、time 時間到。 */
  function stepTable(s, dt, lv) {
    if (s.result) return s;
    s.t += dt; s.fx = [];
    const live = s.balls.filter((b) => !b.done && !b.gone);
    for (const b of live) {
      const f = forceOn(b, s.mag);
      b.vx += f.ax * dt; b.vy += f.ay * dt;
      const k = Math.exp(-FRICTION * dt); b.vx *= k; b.vy *= k;
      const sp = Math.hypot(b.vx, b.vy); if (sp > VMAX) { b.vx *= VMAX / sp; b.vy *= VMAX / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      // 桌邊
      if (b.x < -W + BALL_R) { b.x = -W + BALL_R; b.vx = Math.abs(b.vx) * 0.5; s.fx.push('bump'); }
      if (b.x > W - BALL_R) { b.x = W - BALL_R; b.vx = -Math.abs(b.vx) * 0.5; s.fx.push('bump'); }
      if (b.y < -H + BALL_R) { b.y = -H + BALL_R; b.vy = Math.abs(b.vy) * 0.5; s.fx.push('bump'); }
      if (b.y > H - BALL_R) { b.y = H - BALL_R; b.vy = -Math.abs(b.vy) * 0.5; s.fx.push('bump'); }
      for (const w of lv.walls) if (collideWall(b, w)) s.fx.push('bump');
    }
    // 兩顆球互相碰撞
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], c = live[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy);
      if (d > 0 && d < BALL_R * 2) {
        const nx = dx / d, ny = dy / d, o = (BALL_R * 2 - d) / 2;
        a.x -= nx * o; a.y -= ny * o; c.x += nx * o; c.y += ny * o;
        const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
        if (rv < 0) { a.vx += rv * nx * 0.9; a.vy += rv * ny * 0.9; c.vx -= rv * nx * 0.9; c.vy -= rv * ny * 0.9; s.fx.push('bump'); }
      }
    }
    for (const b of live) {
      const f = forceOn(b, s.mag);
      if (f.sign > 0 && f.d < SNAP) { s.result = 'snap'; s.culprit = s.balls.indexOf(b); b.x = s.mag.x; b.y = s.mag.y; return s; }
      const g = lv.goals[b.goal];
      if (Math.hypot(b.x - g.x, b.y - g.y) < GOAL_R - 4) { b.done = true; b.x = g.x; b.y = g.y; b.vx = b.vy = 0; s.fx.push('goal'); continue; }
      for (const [hx, hy] of lv.holes) if (Math.hypot(b.x - hx, b.y - hy) < HOLE_R - 6) { b.gone = true; b.x = hx; b.y = hy; s.result = 'hole'; s.culprit = s.balls.indexOf(b); return s; }
    }
    if (s.balls.every((b) => b.done)) s.result = 'ok';
    else if (lv.time && s.t >= lv.time) s.result = 'time';
    return s;
  }
  const starsFor = (lv, t) => (t <= lv.star3 ? 3 : t <= lv.star2 ? 2 : 1);

  /** 隊長示範：沿著路線，球在後面跟著磁鐵（吸），要進玻璃罩的時候拿起磁鐵、繞到後面、翻成同極推進去。回傳 {x, y, pole, down}。 */
  function autopilot(s, lv, memo) {
    const bi = s.balls.findIndex((b) => !b.done);
    if (bi < 0) return { ...s.mag, down: false };
    const b = s.balls[bi], path = lv.path[bi];
    memo.wp = memo.wp || {}; let k = memo.wp[bi] || 0;
    while (k < path.length - 1 && Math.hypot(b.x - path[k][0], b.y - path[k][1]) < 40) k++;
    memo.wp[bi] = k;
    const [tx, ty] = path[k];
    let dx = tx - b.x, dy = ty - b.y; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    const push = b.kind === 'mag' && lv.glass && tx > lv.glass.x0 - 20;
    const pole = b.kind === 'mag' ? (push ? b.pole : -b.pole) : 1;
    const lead = push ? -52 : Math.min(64, 30 + dl * 0.5);
    const want = clampMagnet(b.x + dx * lead, b.y + dy * lead, lv);
    // 離球太近又是吸的話，先退開
    const far = Math.hypot(want.x - s.mag.x, want.y - s.mag.y);
    const flipNeeded = pole !== s.mag.pole;
    return { x: want.x, y: want.y, pole, down: far < 34 && !flipNeeded, far };
  }
  /** 整關跑一次（測試用）：policy(s) 回傳磁鐵要去哪。磁鐵跟手一樣有最快速度。 */
  function simulateTable(i, policy, dt = 1 / 60, limit = 120) {
    const lv = level(i), s = startTable(i), memo = {};
    for (let n = 0; n < limit / dt && !s.result; n++) {
      const p = policy(s, lv, memo);
      const dx = p.x - s.mag.x, dy = p.y - s.mag.y, d = Math.hypot(dx, dy), mv = 520 * dt;
      const c = clampMagnet(d > mv ? s.mag.x + dx / d * mv : p.x, d > mv ? s.mag.y + dy / d * mv : p.y, lv);
      s.mag.x = c.x; s.mag.y = c.y; s.mag.pole = p.pole; s.mag.down = p.down;
      stepTable(s, dt, lv);
    }
    return s;
  }

  // ---------- 第 4 關：磁浮列車（由側面看） ----------
  // 軌道牆上一排線圈（電磁鐵），一個 N、一個 S 交替排；列車側面的磁鐵是 N。
  // 後面那個線圈是 N（同極）就把列車往前推，前面那個是 S（異極）就把列車往前吸；
  // 列車一越過線圈的中心，前後就換了，要把所有線圈「翻面」（真的列車是用交流電自動換的）。
  const KMH = 300;           // 遊戲的速度：每秒經過 1 個線圈 = 時速 300 公里（遊戲的設定）
  const PUSH = 0.6;         // 線圈推和吸的力量（每秒加速多少個線圈／秒）
  const DRAG = 0.064;        // 空氣阻力：跑得越快越大（和速度平方成正比）
  const WHEEL = 0.12;        // 還沒浮起來時，輪子的摩擦
  const LIFT_KMH = 150;      // 超過時速 150 公里，列車浮起來（真的 L0 大約浮 10 公分）
  const GOAL_KMH = 500;      // 過關：衝到時速 500 公里（中央新幹線預計的營運速度）
  const RECORD_KMH = 603;    // 2015 年 4 月 21 日 L0 系列的世界紀錄
  const TRACK = 40;          // 加速段有幾個線圈；之後就是減速區
  const trainStart = () => ({ x: 0.35, v: 0, phase: 0, t: 0, flips: 0, good: 0, top: 0, result: null });
  const kmh = (v) => v * KMH;
  /** 現在的線圈方向對不對：列車後面那個線圈（第 floor(x) 個）要是 N。 */
  const coilPole = (k, phase) => ((((k + phase) % 2) + 2) % 2 === 0 ? 1 : -1);   // 1 = N, -1 = S
  const rightWay = (s) => coilPole(Math.floor(s.x), s.phase) === 1;
  const shape = (x) => 0.2 + 0.8 * Math.sin(Math.PI * (x - Math.floor(x)));
  function flip(s) { s.phase ^= 1; s.flips++; if (rightWay(s)) s.good++; return s; }
  function stepTrain(s, dt) {
    if (s.result) return s;
    s.t += dt;
    const sgn = rightWay(s) ? 1 : -1;
    const lifted = kmh(s.v) >= LIFT_KMH;
    let a = PUSH * shape(s.x) * sgn - DRAG * s.v * s.v - (lifted || s.v <= 0 ? 0 : WHEEL);
    s.v = Math.max(0, s.v + a * dt);
    s.x += s.v * dt;
    s.top = Math.max(s.top, kmh(s.v));
    if (s.x >= TRACK) s.result = s.top >= GOAL_KMH ? 'ok' : 'slow';
    else if (s.t > 8 && s.v < 0.05) s.result = 'stall';
    return s;
  }
  /** 隊長示範：越過線圈中心之後 delay 秒才翻面（0 ＝ 完美）。 */
  function simulateTrain(delay = 0, jitter = 0, dt = 1 / 120) {
    const s = trainStart(); let wrongFor = 0;
    for (let n = 0; n < 120 / dt && !s.result; n++) {
      if (!rightWay(s)) { wrongFor += dt; if (wrongFor >= delay + Math.random() * jitter) { flip(s); wrongFor = 0; } } else wrongFor = 0;
      stepTrain(s, dt);
    }
    return s;
  }

  // ---------- 玩法二：做一個指南針 ----------
  // 誰會被吸：鐵、鈷、鎳會；鋁、銅、塑膠不會（鋁其實被吸得非常非常弱，弱到看不出來）。
  const ITEMS = [
    { id: 'nail', magnetic: true },
    { id: 'clip', magnetic: true },
    { id: 'can', magnetic: false },
    { id: 'coin', magnetic: false },
    { id: 'nickel', magnetic: true },
    { id: 'block', magnetic: false },
  ];
  // 磁區：鐵針裡面有很多小磁區，各自指向不同方向（角度，弧度）。0 ＝ 指向針尖。
  const DOMAINS = 24;
  const ALIGN = 0.3;          // 往針尖方向磨一次，每個磁區轉向針尖的比例（遊戲的設定）
  const MAGNET_AT = 0.8;      // 磁區排得夠整齊（平均方向的長度 ≥ 0.8）就是夠強的磁鐵
  const CURIE = 770;          // 鐵的居禮溫度：攝氏 770 度以上，磁區就亂掉
  function domains(seed = 1) {
    let r = seed; const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: DOMAINS }, () => rand() * Math.PI * 2 - Math.PI);
  }
  const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  /** 磨一次：dir 1 ＝ 從針眼磨到針尖（同一個方向），-1 ＝ 磨回來。每個磁區往那個方向轉一些。 */
  function stroke(ds, dir) {
    const target = dir > 0 ? 0 : Math.PI;
    return ds.map((a, i) => wrapA(a + wrapA(target - a) * (ALIGN + (i % 3) * 0.04)));
  }
  /** 排得多整齊：0 ＝ 亂七八糟、1 ＝ 全部同一個方向。也回傳平均方向。 */
  function order(ds) {
    let x = 0, y = 0; for (const a of ds) { x += Math.cos(a); y += Math.sin(a); }
    return { m: Math.hypot(x, y) / ds.length, dir: Math.atan2(y, x) };
  }
  /** 加熱：溫度越高，磁區抖得越厲害；超過居禮溫度就整個亂掉。rand 回傳 0–1。 */
  function heat(ds, tempC, dt, rand = Math.random) {
    const k = tempC < 200 ? 0 : tempC < CURIE ? ((tempC - 200) / (CURIE - 200)) * 0.6 : 3.5;
    return ds.map((a) => wrapA(a + (rand() * 2 - 1) * k * dt * 3));
  }
  /** 能吸起幾根迴紋針（遊戲的設定）：排得越整齊越多。 */
  const clips = (m) => (m < 0.3 ? 0 : Math.min(5, Math.floor((m - 0.3) / 0.12) + 1));
  /** 浮在水上的針：轉到 N 極（針尖）朝北。angle 0 ＝ 朝北（畫面上方），順時針為正。strength ＝ 排得多整齊。 */
  function needleStep(n, strength, dt) {
    const torque = -6 * strength * Math.sin(n.angle) - 1.3 * n.w;
    const w = n.w + torque * dt;
    return { angle: wrapA(n.angle + w * dt), w };
  }

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'stone', tag: 'stone' },        // 天然磁石：會吸鐵的黑石頭（磁鐵礦）
    { id: 'sea', tag: '1119' },            // 朱彧《萍洲可談》：陰天在海上看指南針，目前知道最早的航海指南針紀錄
    { id: 'gilbert', tag: '1600' },        // 吉爾伯特《論磁》：地球本身就是一塊大磁鐵
    { id: 'curie', tag: '770' },           // 鐵加熱到攝氏 770 度，磁性就不見了
    { id: 'l0', tag: '2015-04-21' },       // L0 系列磁浮列車跑出時速 603 公里的世界紀錄
  ];

  const api = { W, H, BALL_R, MAG_R, WALL_T, HOLE_R, GOAL_R, PULL, REACH, FRICTION, SNAP, strength, LEVELS, GARAGE, level, startTable, clampMagnet, forceOn, stepTable, starsFor, autopilot, simulateTable,
    KMH, PUSH, DRAG, WHEEL, LIFT_KMH, GOAL_KMH, RECORD_KMH, TRACK, trainStart, kmh, coilPole, rightWay, shape, flip, stepTrain, simulateTrain,
    ITEMS, DOMAINS, ALIGN, MAGNET_AT, CURIE, domains, stroke, order, heat, clips, needleStep, wrapA, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CompassModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
