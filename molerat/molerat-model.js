'use strict';
// 裸鼴鼠地底王國的規則和數字：用門牙挖隧道、把土往後踢（接力踢出洞口）、找塊莖吃一半留一半、深處缺氧開「果糖模式」、
// 洞口開著蛇會鑽進來要派兵鼠（挖隧道接力），再到王國的大門分辨「自己家的方言」（王國方言）。純函式，可以用 node 測，畫面在 molerat.js。
(function (root) {
  // ---------- 挖隧道接力 ----------
  // 座標：x 往右、y 往下是「地底下多深」（遊戲格，不是公尺）；地面在 y = 0。
  const HOLE_X = 34;                       // 踢土出去的洞口（土堆小火山）
  const NEST = { x: 100, y: 128 };         // 巢：女王和寶寶擠在一起
  const START = { x: 170, y: 122 };        // 挖土隊的出發點
  const BASE = [[HOLE_X, -6], [HOLE_X, 70], [NEST.x, 122], [START.x, START.y]]; // 一開始就有的隧道：洞口 → 巢 → 出發點
  const BREACH = 10;       // 頭比這裡還高（y 更小）就挖破地面
  const MAXY = 300;        // 最深
  const HEAD_R = 7;        // 頭的大小（撞石頭、碰塊莖用）
  const CELL = 6, DIG_R = 9;               // 挖過的地方用 6 格的方格記下來；隧道寬 18
  const SPEED = 36;        // 在硬土裡挖的速度（格／秒）
  const TUNNEL_SPEED = 100;// 在已經挖好的隧道裡跑的速度
  const SOIL_PER = 0.85;   // 每挖 1 格，背後多 0.85 的土（0–100）
  const KICK = 34;         // 踢一下，往後送走 34 的土
  const KICK_CD = 0.22;    // 兩次踢之間至少隔多久
  const KICK_STOP = 0.16;  // 踢的時候停下來不挖
  const O2_DRAIN = 20;     // 在缺氧區挖：每秒用掉的氧氣
  const O2_REST = 12;      // 在缺氧區停著：每秒用掉的氧氣
  const O2_BACK = 30;      // 離開缺氧區：每秒回來的氧氣
  const FRUCT_TIME = 10;   // 果糖模式最多撐 10 秒（代表研究裡的大約 18 分鐘）
  const FRUCT_SLOW = 0.5;  // 果糖模式：動作變慢一半
  const EAT_RATE = 0.32;   // 每秒吃掉塊莖的 32%
  const EAT_OK = 0.4;      // 吃到 40% 才算吃飽
  const EAT_MAX = 0.75;    // 超過 75%，塊莖就活不了（紅線）
  const BALL_SPEED = 320;  // 土球沿著隧道往後傳的速度
  const HOLE_OPEN = 2.6;   // 土踢出去之後，洞口開著幾秒才被堵起來
  const SNAKE_FROM = -110, SNAKE_SURF = 45, SNAKE_IN = 55, SNAKE_WAIT = 4; // 蛇：從左邊爬來、在洞口等 4 秒、鑽進來的速度
  const SOLDIER_SPEED = 110, SOLDIER_DELAY = 0.3, GUARD = 7; // 兵鼠：出發、守在洞口下面 7 秒
  const segLen = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const NEST_D = segLen(BASE[0], BASE[1]) + segLen(BASE[1], BASE[2]); // 洞口到巢的隧道長度
  const GUARD_D = 72;      // 兵鼠守的位置（洞口往下 72）

  // 每一關：len 長度、goal（touch 碰到塊莖就過關；eat 要吃到綠色區再放開）、food 要吃飽幾個、o2 有沒有缺氧區、
  // snakes 蛇出發的時間、par 標準時間、rocks [x,y,半徑]、tubers [x,y,半徑]、zones 缺氧區、route 隊長示範走的路
  const LEVELS = [
    { id: 'first', len: 560, goal: 'touch', food: 1, o2: false, snakes: [], par: 16,
      rocks: [[300, 118, 34], [330, 215, 24], [250, 46, 16]], tubers: [[470, 150, 22]], zones: [],
      route: [[220, 176], [380, 176], [438, 158], { eat: 0 }] },
    { id: 'treasure', len: 760, goal: 'eat', food: 2, o2: false, snakes: [], par: 26,
      rocks: [[450, 130, 40], [460, 232, 30], [560, 92, 30], [230, 200, 26]], tubers: [[330, 80, 24], [640, 200, 26]], zones: [],
      route: [[250, 104], [296, 88], { eat: 0 }, [290, 40], [380, 34], [450, 64], [512, 52], [560, 44], [610, 64], [604, 150], [618, 182], { eat: 1 }] },
    { id: 'deep', len: 800, goal: 'eat', food: 1, o2: true, snakes: [], par: 26,
      rocks: [[440, 30, 26], [440, 80, 28], [440, 130, 28], [525, 108, 40], [612, 112, 40], [560, 40, 30], [650, 45, 30], [300, 60, 22]],
      tubers: [[730, 236, 26]], zones: [[420, 150, 660, 300]],
      route: [[300, 172], [400, 216], [500, 220], [600, 222], [690, 234], { eat: 0 }] },
    { id: 'snake', len: 700, goal: 'eat', food: 1, o2: false, snakes: [5, 13], par: 22,
      rocks: [[330, 130, 36], [450, 90, 30], [470, 202, 30], [230, 60, 18]], tubers: [[600, 170, 26]], zones: [],
      route: [[250, 186], [330, 192], [400, 180], [430, 150], [520, 150], [566, 164], { eat: 0 }] },
    { id: 'kingdom', len: 1200, goal: 'eat', food: 2, o2: true, snakes: [6, 18, 31], par: 56,
      rocks: [[250, 150, 30], [450, 120, 36], [470, 232, 28], [660, 40, 26], [660, 95, 28], [660, 145, 26], [742, 120, 40], [822, 120, 40], [930, 170, 34], [1010, 90, 30]],
      tubers: [[340, 70, 24], [1100, 222, 28]], zones: [[640, 160, 860, 300]],
      route: [[232, 100], [308, 74], { eat: 0 }, [300, 40], [360, 30], [400, 56], [520, 92], [590, 190], [680, 216], [780, 216], [880, 244], [1000, 244], [1062, 230], { eat: 1 }] },
  ];
  const level = (i) => LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i))];
  const zoneAt = (lv, x, y) => lv.zones.some((z) => x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3]);

  // ---------- 挖過的地方 ----------
  const key = (i, j) => `${i},${j}`;
  function mark(s, x, y) {
    const r = DIG_R, i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((y - r) / CELL), j1 = Math.floor((y + r) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const cx = (i + 0.5) * CELL, cy = (j + 0.5) * CELL;
      if ((cx - x) ** 2 + (cy - y) ** 2 <= r * r) s.dug.add(key(i, j));
    }
  }
  const isDug = (s, x, y) => s.dug.has(key(Math.floor(x / CELL), Math.floor(y / CELL)));
  function pushTrail(s, x, y) {
    const last = s.trail[s.trail.length - 1];
    s.trail.push([x, y]); s.cum.push(s.cum[s.cum.length - 1] + Math.hypot(x - last[0], y - last[1]));
  }
  /** 沿著隧道（從洞口算起）第 d 格的位置和方向 */
  function pointAt(trail, cum, d) {
    if (d <= 0) return { x: trail[0][0], y: trail[0][1], a: Math.atan2(trail[1][1] - trail[0][1], trail[1][0] - trail[0][0]) };
    let lo = 1, hi = cum.length - 1;
    if (d >= cum[hi]) { const a = trail[hi - 1], b = trail[hi]; return { x: b[0], y: b[1], a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
    while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < d) lo = m + 1; else hi = m; }
    const a = trail[lo - 1], b = trail[lo], k = (d - cum[lo - 1]) / Math.max(1e-6, cum[lo] - cum[lo - 1]);
    return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }

  function start(i) {
    const lv = level(i);
    const s = {
      lv: i, t: 0, x: START.x, y: START.y, ang: 0, soil: 0, o2: 100, fructose: 1, fruct: false,
      kickCd: 0, kickT: 0, holeT: 0, mound: 0, balls: [], food: 0, jammed: false, jam: false, bonk: false,
      moving: false, digging: false, eating: -1, end: null, kicks: 0, bites: 0, minO2: 100, usedFruct: false,
      dug: new Set(), trail: BASE.map((p) => [p[0], p[1]]), cum: [0], ev: [],
      tubers: lv.tubers.map(([x, y, r]) => ({ x, y, r, eat: 0, done: false, dead: false })),
      snakes: lv.snakes.map((t0) => ({ t0, st: 'wait', x: SNAKE_FROM, d: 0, w: 0 })), sol: null,
    };
    for (let k = 1; k < s.trail.length; k++) s.cum.push(s.cum[k - 1] + segLen(s.trail[k - 1], s.trail[k]));
    for (let k = 0; k < BASE.length - 1; k++) { const [a, b] = [BASE[k], BASE[k + 1]], n = Math.ceil(segLen(a, b) / 3); for (let m = 0; m <= n; m++) mark(s, a[0] + (b[0] - a[0]) * m / n, a[1] + (b[1] - a[1]) * m / n); }
    return s;
  }
  const blockedByRock = (lv, x, y) => lv.rocks.some(([rx, ry, rr]) => (x - rx) ** 2 + (y - ry) ** 2 < (rr + HEAD_R) ** 2);
  const hitTuber = (s, x, y) => s.tubers.findIndex((tb) => (x - tb.x) ** 2 + (y - tb.y) ** 2 < (tb.r + HEAD_R) ** 2);

  /** 踢土：把背後的土往後踢，沿著挖土隊一個傳一個，最後從洞口踢出去 */
  function kick(s) {
    if (s.end || s.kickCd > 0 || s.soil <= 0) return false;
    s.soil = Math.max(0, s.soil - KICK); s.kickCd = KICK_CD; s.kickT = KICK_STOP; s.kicks++;
    s.balls.push({ d: s.cum[s.cum.length - 1] + Math.hypot(s.x - s.trail[s.trail.length - 1][0], s.y - s.trail[s.trail.length - 1][1]) });
    s.ev.push('kick');
    return true;
  }
  /** 果糖模式：開或關（只有缺氧的關卡有） */
  function toggleFruct(s, lv) {
    if (s.end || !lv.o2) return false;
    if (s.fruct) { s.fruct = false; s.ev.push('fructOff'); return true; }
    if (s.fructose <= 0) return false;
    s.fruct = true; s.usedFruct = true; s.ev.push('fructOn');
    return true;
  }
  /** 派兵鼠：從巢跑到洞口下面守著 */
  function sendSoldier(s, lv) {
    if (s.end || !lv.snakes.length || s.sol) return false;
    s.sol = { st: 'go', d: NEST_D, w: SOLDIER_DELAY }; s.ev.push('soldier');
    return true;
  }

  /** 走一步。inp.dir：要挖的方向（單位向量，或 null 停著） */
  function step(s, inp, dt, lv) {
    if (s.end) return s;
    s.t += dt;
    s.kickCd = Math.max(0, s.kickCd - dt); s.kickT = Math.max(0, s.kickT - dt); s.holeT = Math.max(0, s.holeT - dt);
    s.moving = false; s.digging = false; s.bonk = false; s.jam = false;
    let eating = -1;
    const dir = inp && inp.dir;
    if (dir && s.kickT <= 0) {
      const len = Math.hypot(dir.x, dir.y) || 1, ux = dir.x / len, uy = dir.y / len;
      s.ang = Math.atan2(uy, ux);
      const probeDug = isDug(s, s.x + ux * (DIG_R + 3), s.y + uy * (DIG_R + 3));
      const slow = s.fruct ? FRUCT_SLOW : 1;
      const v = (probeDug ? TUNNEL_SPEED : SPEED) * slow;
      let nx = s.x + ux * v * dt, ny = s.y + uy * v * dt;
      const ti = hitTuber(s, nx, ny);
      if (ti >= 0) {
        const tb = s.tubers[ti];
        if (lv.goal === 'touch') { s.end = 'win'; s.food = 1; tb.eat = 0.5; s.ev.push('found'); return s; }
        if (!tb.done && !tb.dead) eating = ti; else s.bonk = true;
      } else if (!probeDug && s.soil >= 100) {
        s.jam = true; s.jammed = true;
      } else {
        if (blockedByRock(lv, nx, ny)) {
          // 碰到石頭：沿著石頭的邊滑過去（往手指那一邊，正對著石頭就往下繞）
          const rk = lv.rocks.find(([rx, ry, rr]) => (nx - rx) ** 2 + (ny - ry) ** 2 < (rr + HEAD_R) ** 2);
          const ox = s.x - rk[0], oy = s.y - rk[1], ol = Math.hypot(ox, oy) || 1;
          let tx = -oy / ol, ty = ox / ol;                       // 切線方向
          let dot = tx * ux + ty * uy;
          if (Math.abs(dot) < 0.05) { if (ty < 0) { tx = -tx; ty = -ty; } dot = 0.6; } // 正對著石頭：往下繞
          else if (dot < 0) { tx = -tx; ty = -ty; dot = -dot; }
          const sv = v * Math.max(0.45, dot) * dt;
          nx = s.x + tx * sv; ny = s.y + ty * sv;
          if (blockedByRock(lv, nx, ny)) { nx = s.x; ny = s.y; s.bonk = true; } else s.bonk = true;
        }
        if (ny < BREACH && nx > 60) { s.x = nx; s.y = ny; s.end = 'surface'; s.ev.push('surface'); return s; }
        nx = Math.max(HEAD_R + 4, Math.min(lv.len, nx)); ny = Math.min(MAXY - HEAD_R, ny);
        if (nx < 60) ny = Math.max(64, ny); // 洞口那一段直直的隧道不能往上鑽
        const moved = Math.hypot(nx - s.x, ny - s.y);
        if (moved > 0) {
          s.moving = true;
          if (!probeDug) { s.digging = true; s.soil = Math.min(100, s.soil + moved * SOIL_PER); }
          s.x = nx; s.y = ny; mark(s, nx, ny);
          const last = s.trail[s.trail.length - 1];
          if (Math.hypot(nx - last[0], ny - last[1]) >= 5) pushTrail(s, nx, ny);
        }
      }
    }
    // 吃塊莖：吃到綠色區（40%–75%）再放開才算；超過紅線（75%）塊莖就死了
    s.eating = eating;
    if (eating >= 0) {
      const tb = s.tubers[eating];
      tb.eat += EAT_RATE * dt;
      if (tb.eat > EAT_MAX) { tb.eat = Math.min(1, tb.eat); tb.dead = true; s.end = 'eatall'; s.ev.push('eatall'); return s; }
    }
    s.tubers.forEach((tb, i) => {
      if (i !== eating && !tb.done && !tb.dead && tb.eat >= EAT_OK) { tb.done = true; s.food++; s.ev.push('fed'); }
    });
    if (s.food >= lv.food) { s.end = 'win'; s.ev.push('win'); return s; }
    // 氧氣和果糖
    const inZone = zoneAt(lv, s.x, s.y);
    if (s.fruct) {
      s.fructose = Math.max(0, s.fructose - dt / FRUCT_TIME);
      if (!inZone) { s.fruct = false; s.ev.push('fructOff'); }
      else if (s.fructose <= 0) { s.fruct = false; s.ev.push('sugarOut'); }
    }
    if (inZone && !s.fruct) s.o2 -= (s.moving ? O2_DRAIN : O2_REST) * dt;
    else if (!inZone) s.o2 = Math.min(100, s.o2 + O2_BACK * dt);
    s.minO2 = Math.min(s.minO2, s.o2);
    if (s.o2 <= 0) { s.o2 = 0; s.end = s.usedFruct && s.fructose <= 0 ? 'sugar' : 'faint'; s.ev.push('faint'); return s; }
    // 土球往後傳，到洞口踢出去；洞口開著一下子
    for (let k = s.balls.length - 1; k >= 0; k--) {
      const b = s.balls[k]; b.d -= BALL_SPEED * dt;
      if (b.d <= 0) { s.balls.splice(k, 1); s.mound++; s.holeT = HOLE_OPEN; s.ev.push('volcano'); }
    }
    // 兵鼠
    const sol = s.sol;
    if (sol) {
      if (sol.st === 'go') { if (sol.w > 0) sol.w -= dt; else { sol.d -= SOLDIER_SPEED * dt; if (sol.d <= GUARD_D) { sol.d = GUARD_D; sol.st = 'guard'; sol.w = GUARD; } } }
      else if (sol.st === 'guard') { sol.w -= dt; if (sol.w <= 0) sol.st = 'back'; }
      else if (sol.st === 'back') { sol.d += SOLDIER_SPEED * dt; if (sol.d >= NEST_D) s.sol = null; }
    }
    // 蛇
    for (const n of s.snakes) {
      if (n.st === 'wait') { if (s.t >= n.t0) { n.st = 'come'; s.ev.push('snakeCome'); } }
      else if (n.st === 'come') { n.x += SNAKE_SURF * dt; if (n.x >= HOLE_X) { n.x = HOLE_X; n.st = 'sniff'; n.w = 0; } }
      else if (n.st === 'sniff') {
        n.w += dt;
        if (s.holeT > 0) { n.st = 'in'; n.d = 0; s.ev.push('snakeIn'); }
        else if (n.w >= SNAKE_WAIT) { n.st = 'leave'; s.ev.push('snakeGone'); }
      } else if (n.st === 'leave') { n.x -= SNAKE_SURF * 1.3 * dt; if (n.x < SNAKE_FROM - 40) n.st = 'gone'; }
      else if (n.st === 'in') {
        n.d += SNAKE_IN * dt;
        if (s.sol && n.d >= s.sol.d - 8) { n.st = 'flee'; s.bites++; s.ev.push('bite'); }
        else if (n.d >= NEST_D) { s.end = 'snake'; s.ev.push('snakeWin'); return s; }
      } else if (n.st === 'flee') { n.d -= SNAKE_IN * 1.7 * dt; if (n.d <= 0) { n.st = 'leave'; n.x = HOLE_X; } }
    }
    return s;
  }

  /** 星星：過關 1 顆；標準時間內 1 顆；隧道從來沒有塞住（土一直有踢出去）1 顆 */
  const stars = (s, lv) => (s.end !== 'win' ? 0 : 1 + (s.t <= lv.par ? 1 : 0) + (s.jammed ? 0 : 1));

  /** 隊長示範：照著 route 走；土快滿就踢（蛇在洞口附近先別踢）；缺氧快沒了開果糖；蛇來了派兵鼠 */
  function autopilot(s, lv) {
    const out = { dir: null, kick: false, fruct: false, soldier: false };
    const ai = s.ai || (s.ai = { wp: 0 });
    const near = s.snakes.some((n) => (n.st === 'come' && n.x > HOLE_X - 150) || n.st === 'sniff');
    const inside = s.snakes.some((n) => n.st === 'in' || n.st === 'sniff');
    if (inside && !s.sol) out.soldier = true;
    if (s.soil >= 70 && s.kickCd <= 0 && (!near || s.soil >= 100 || (s.sol && s.sol.st === 'guard'))) out.kick = true;
    if (zoneAt(lv, s.x, s.y) && !s.fruct && s.o2 < 30 && s.fructose > 0) out.fruct = true;
    for (let guard = 0; guard < 3; guard++) {
      const w = lv.route[ai.wp];
      if (!w) return out;
      if (w.eat !== undefined) {
        const tb = s.tubers[w.eat];
        if (tb.done || (lv.goal !== 'touch' && tb.eat >= 0.56)) { ai.wp++; continue; }
        out.dir = { x: tb.x - s.x, y: tb.y - s.y }; break;
      }
      if (Math.hypot(w[0] - s.x, w[1] - s.y) < 6) { ai.wp++; continue; }
      out.dir = { x: w[0] - s.x, y: w[1] - s.y }; break;
    }
    if (out.dir) { const l = Math.hypot(out.dir.x, out.dir.y) || 1; out.dir = { x: out.dir.x / l, y: out.dir.y / l }; }
    return out;
  }
  /** 用隊長示範跑完一關（測試用） */
  function simulate(i, dt = 1 / 60, max = 200) {
    const lv = level(i), s = start(i);
    while (!s.end && s.t < max) {
      const a = autopilot(s, lv);
      if (a.kick) kick(s);
      if (a.fruct) toggleFruct(s, lv);
      if (a.soldier) sendSoldier(s, lv);
      step(s, a, dt, lv);
    }
    return s;
  }

  // ---------- 王國方言 ----------
  // 每個王國的「輕柔啾啾聲」有自己的形狀（音高怎麼變）。5 個點：0 低、1 高。
  const DIALECTS = {
    hill: [0.22, 0.62, 0.9, 0.6, 0.28],     // 山形：先高起來再下去
    rise: [0.15, 0.3, 0.5, 0.72, 0.92],     // 一直往上
    fall: [0.92, 0.72, 0.5, 0.3, 0.16],     // 一直往下
    valley: [0.85, 0.42, 0.16, 0.42, 0.85], // 山谷形：先低下去再上來
    wave: [0.3, 0.85, 0.3, 0.85, 0.32],     // 波浪
  };
  const WOBBLE = 0.12; // 同一個王國，每一隻的啾啾聲也會有一點點不一樣
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const clamp01 = (v) => Math.max(0.05, Math.min(0.95, v));
  function chirp(d, seed) { const r = rng(seed); return DIALECTS[d].map((v) => clamp01(v + (r() - 0.5) * WOBBLE)); }
  function messyChirp(seed) { const r = rng(seed); return [0, 1, 2, 3, 4].map(() => clamp01(0.1 + r() * 0.8)); }
  // 三回合：home 自己家的方言；visitors [方言, 標記]。pup：從隔壁王國抱來、在我們家長大的寶寶
  const ROUNDS = [
    { id: 'learn', home: 'hill', visitors: [['hill'], ['rise'], ['hill'], ['valley'], ['hill'], ['fall']] },
    { id: 'adopt', home: 'hill', visitors: [['hill'], ['wave'], ['hill', 'pup'], ['rise'], ['hill']] },
    { id: 'queen', home: 'valley', visitors: [['valley'], ['wave'], ['valley'], ['hill', 'old'], ['valley'], ['rise']] },
  ];
  const isFamily = (round, v) => v[0] === round.home;
  const MAX_MISTAKES = 1; // 一回合最多錯 1 次才算過
  const roundPass = (mistakes) => mistakes <= MAX_MISTAKES;
  /** 兩個啾啾聲有多像：每一點差多少，平均起來（0 一模一樣） */
  const diff = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'colony', date: '1981' },   // Jarvis 在 Science 發表：裸鼴鼠是「真社會性」的哺乳動物（一隻女王生寶寶）
    { id: 'pain', date: '2008' },     // Park 等人：對酸和辣椒素的灼熱痛不敏感（皮膚神經缺少 P 物質）
    { id: 'cancer', date: '2013' },   // Tian 等人：超大分子的玻尿酸跟很少得癌症有關
    { id: 'fructose', date: '2017' }, // Park 等人：完全沒有氧氣撐 18 分鐘，改用果糖
    { id: 'ageless', date: '2018' },  // Ruby 等人：死亡的機率不會隨年紀變大
    { id: 'dialect', date: '2021' },  // Barker 等人：每個王國的啾啾聲有自己的方言
    { id: 'queen', date: '2026' },    // Khallaf 等人：女王身上的氣味讓其他雌鼠先不生寶寶
  ];

  const api = { HOLE_X, NEST, START, BASE, BREACH, MAXY, HEAD_R, CELL, DIG_R, SPEED, TUNNEL_SPEED, SOIL_PER, KICK, KICK_CD, O2_DRAIN, O2_REST, O2_BACK, FRUCT_TIME, FRUCT_SLOW,
    EAT_RATE, EAT_OK, EAT_MAX, BALL_SPEED, HOLE_OPEN, SNAKE_FROM, SNAKE_SURF, SNAKE_IN, SNAKE_WAIT, SOLDIER_SPEED, GUARD, NEST_D, GUARD_D,
    LEVELS, level, zoneAt, isDug, pointAt, start, kick, toggleFruct, sendSoldier, step, stars, autopilot, simulate,
    DIALECTS, WOBBLE, chirp, messyChirp, ROUNDS, isFamily, MAX_MISTAKES, roundPass, diff, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MoleratModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
