// 企鵝的南極冬天——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「南極的冬天」：當帝王企鵝爸爸，腳上孵著蛋，在暴風雪裡抱團取暖。
//   外圈迎風的會冷、中間的會熱：點外圈冷冰冰的企鵝，牠就沿著抱團走到背風的那一邊（輪流站外圈，舊實驗「企鵝抱團」）。
//   第 2 關要調好腳裡的兩條血管（逆流熱交換，舊實驗「企鵝腳的逆流熱交換」）；第 3 關風會轉向、一次走太多隻會撞掉蛋；
//   第 4 關換企鵝媽媽潛水抓魚，用羽毛放出的氣泡衝刺甩掉豹斑海豹、跳上冰；第 5 關是 2013 年的研究：抱團裡的「波浪」。
// 玩法二「企鵝研究站」：阿德利企鵝偷石頭、頰帶企鵝一天打一萬次瞌睡、史前巨企鵝比身高。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const SQ3 = Math.sqrt(3);

  // ---------- 六角形格子（每隻企鵝站一格；座標是格子中心，相鄰兩隻相距 √3） ----------
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  const key = (q, r) => `${q},${r}`;
  const pix = (q, r) => [SQ3 * (q + r / 2), 1.5 * r];
  /** 六個方向的「面朝外」單位向量（畫面座標，y 往下）。 */
  const NORMALS = DIRS.map(([dq, dr]) => { const [x, y] = pix(dq, dr); const m = Math.hypot(x, y); return [x / m, y / m]; });
  function hexRing(n) {
    // 從中心一圈一圈往外排，取前 n 格（排成圓圓的一團）
    const out = [[0, 0]];
    for (let k = 1; out.length < n; k++) {
      let q = -k, r = k; // 從左下角開始繞一圈
      for (let d = 0; d < 6 && out.length < n + 6; d++) for (let i = 0; i < k; i++) { out.push([q, r]); q += DIRS[d][0]; r += DIRS[d][1]; }
    }
    return out.slice(0, n);
  }

  // ---------- 熱（暖度 0–100，遊戲單位，每秒） ----------
  const MET = 1.25;         // 每隻企鵝自己的身體每秒做出的熱（大家都一樣）
  const BASE = 0.2;         // 每一個沒有鄰居擋住的面，每秒散掉的熱
  const FEET = 0.3;         // 腳踩在冰上每秒流掉的熱（已經有逆流熱交換時）
  const WALK_V = 3.2;       // 走路速度（格距 √3≈1.73，每秒）
  const HOT = 100;          // 第 5 關：太熱了會自己擠出去
  const EGG_T = 4;          // 蛋滾出去後，幾秒內要撿回來
  const WALK_MAX = 2;       // 第 3、5 關：同時最多兩隻在走，第三隻會撞在一起、蛋滾出去
  const WAVE_CD = 1.5;      // 波浪之後要等一下才能再一次
  const COLD = 20;          // 低於 20 ＝冷到發抖（星星用）
  // 腳裡的兩條血管：距離 gap 0（離很遠）–3（貼在一起），方向 para 同向／counter 逆向
  const NTU = [0, 0.5, 1.5, 8];
  /** 熱交換效率：從往下流的動脈，傳到往上流的靜脈、帶回身體的熱占多少。 */
  function legEps(gap, dir) {
    const n = NTU[clamp(gap | 0, 0, 3)];
    return dir === 'counter' ? n / (1 + n) : (1 - Math.exp(-2 * n)) / 2;
  }
  /** 腳的熱交換：8 段的穩定溫度（顯示用）。動脈 38°C 從上往下；靜脈從腳底 0°C 回來。 */
  function legProfile(gap, dir) {
    const N = 8, n = NTU[clamp(gap | 0, 0, 3)], u = n / N; // 每段的交換量（和流量的比）
    const A = Array(N).fill(38), V = Array(N).fill(0);
    for (let it = 0; it < 400; it++) {
      // 動脈：第 0 段在上（身體），往下流
      let a = 38;
      for (let i = 0; i < N; i++) { const q = u * (a - V[i]) / (1 + u); a -= q; A[i] = a; }
      if (dir === 'counter') { let v = 0; for (let i = N - 1; i >= 0; i--) { const q = u * (A[i] - v) / (1 + u); v += q; V[i] = v; } }
      else { let v = 0; for (let i = 0; i < N; i++) { const q = u * (A[i] - v) / (1 + u); v += q; V[i] = v; } }
    }
    const footIn = A[N - 1], back = dir === 'counter' ? V[0] : V[N - 1];
    return { A, V, footIn, back };
  }

  // ---------- 關卡 ----------
  const LEVELS = [
    { id: 'turns', n: 12, dur: 40, windK: 1.3, turns: [], egg: false, leg: false, hot: false, wave: false },
    { id: 'feet', n: 12, dur: 45, windK: 1.4, turns: [], egg: false, leg: true, F0: 2.6, hot: false, wave: false },
    { id: 'storm', n: 14, dur: 50, windK: 1.5, turns: [{ t: 15, a: 90 }, { t: 33, a: 180 }], egg: true, leg: false, hot: false, wave: false },
    { id: 'swim', swim: true, dur: 70, goal: 5 },
    { id: 'wave', n: 19, dur: 60, windK: 1.6, turns: [{ t: 32, a: 60 }], egg: true, leg: false, hot: true, wave: true },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  const WARN = 3; // 風轉向前 3 秒先提醒

  // ---------- 亂數（固定種子，方便測試） ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ======================================================================
  // 抱團（第 1、2、3、5 關）
  // ======================================================================
  function startHuddle(lv, seed = 1) {
    const L = level(lv), r = rng(seed * 7919 + lv * 131 + 17);
    const cells = hexRing(L.n);
    const peng = cells.map(([q, rr], i) => {
      const [x, y] = pix(q, rr);
      // 起點：大家都還算溫暖，有一點高低
      return { id: i, q, r: rr, x, y, T: 64 + r() * 24, walk: null, loss: 0, inner: false, edge: false, minT: 100, hold: false };
    });
    return {
      lv, t: 0, peng, windA: 0, windTo: 0, turnI: 0, warned: false,
      gap: L.leg ? 0 : 3, dir: L.leg ? 'para' : 'counter', eps: L.leg ? legEps(0, 'para') : legEps(3, 'counter'),
      eggOut: null, holeT: 0, moves: 0, bumps: 0, breaks: 0, waves: 0, waveCD: 0, minT: 100, seed: r() * 1e9 >>> 0,
      ev: [], res: null,
    };
  }
  const settled = (s) => s.peng.filter((p) => !p.walk);
  function occMap(s) { const m = new Map(); for (const p of s.peng) if (!p.walk) m.set(key(p.q, p.r), p); return m; }
  const reserved = (s) => new Set(s.peng.filter((p) => p.walk).map((p) => key(p.walk.to[0], p.walk.to[1])));
  const windVec = (s) => [Math.cos(s.windA), Math.sin(s.windA)];
  function centroid(s) {
    const st = settled(s), list = st.length ? st : s.peng;
    let x = 0, y = 0; for (const p of list) { x += p.x; y += p.y; } return [x / list.length, y / list.length];
  }
  function nOcc(occ, q, r, skip) { let n = 0; for (const [dq, dr] of DIRS) { const p = occ.get(key(q + dq, r + dr)); if (p && p !== skip) n++; } return n; }
  /** 洞：被至少 5 隻圍住的空格（風會灌進去）。 */
  function holes(s, occ = occMap(s), res = reserved(s)) {
    const seen = new Set(), out = [];
    for (const p of s.peng) {
      if (p.walk) continue;
      for (const [dq, dr] of DIRS) {
        const q = p.q + dq, r = p.r + dr, k = key(q, r);
        if (seen.has(k) || occ.has(k) || res.has(k)) continue; seen.add(k);
        if (nOcc(occ, q, r) >= 5) out.push([q, r]);
      }
    }
    return out;
  }
  /** 這隻企鵝這一秒的熱：身體做的熱 − 每個露出來的面散掉的熱（迎風的面散得多）− 腳。 */
  function heatRate(s, p, occ, u, L) {
    const feet = L.leg ? L.F0 * (1 - s.eps) : FEET;
    if (p.walk) return MET - feet - 6 * BASE * 0.5 - L.windK * 0.8;
    let loss = 0, exposed = 0, wind = 0;
    for (let d = 0; d < 6; d++) {
      const [dq, dr] = DIRS[d];
      if (occ.has(key(p.q + dq, p.r + dr))) continue;
      const n = NORMALS[d], hit = Math.max(0, -(n[0] * u[0] + n[1] * u[1]));
      loss += BASE + L.windK * hit; exposed++; wind += hit;
    }
    p.exposed = exposed; p.wind = wind;
    return MET - feet - loss;
  }
  /** 找背風那一邊最好的空位：鄰居越多越好、越下風越好。onlyEdge：只找外圈（太熱的企鵝擠出去時用）。 */
  function bestSpot(s, mover, onlyEdge = false) {
    const occ = occMap(s); occ.delete(key(mover.q, mover.r));
    const res = reserved(s), u = windVec(s), [cx, cy] = centroid(s);
    let best = null, bs = -1e9; const seen = new Set();
    for (const p of occ.values()) {
      for (const [dq, dr] of DIRS) {
        const q = p.q + dq, r = p.r + dr, k = key(q, r);
        if (seen.has(k) || occ.has(k) || res.has(k) || (q === mover.q && r === mover.r)) continue; seen.add(k);
        const n = nOcc(occ, q, r); if (n < 2 || (onlyEdge && n > 3)) continue;
        const [x, y] = pix(q, r), proj = ((x - cx) * u[0] + (y - cy) * u[1]) / SQ3;
        const sc = Math.min(n, 4) * 1.2 + proj * 0.9 + (n >= 5 ? 1.5 : 0);
        if (sc > bs) { bs = sc; best = [q, r]; }
      }
    }
    return best;
  }
  /** 從 a 走到 b：沿著空格繞過抱團（最短路）。 */
  function findPath(s, a, b) {
    const occ = occMap(s); occ.delete(key(a[0], a[1]));
    const qs = s.peng.map((p) => p.q), rs = s.peng.map((p) => p.r);
    const q0 = Math.min(...qs) - 3, q1 = Math.max(...qs) + 3, r0 = Math.min(...rs) - 3, r1 = Math.max(...rs) + 3;
    const start = key(a[0], a[1]), goal = key(b[0], b[1]), prev = new Map([[start, null]]), queue = [a];
    while (queue.length) {
      const [q, r] = queue.shift();
      if (key(q, r) === goal) break;
      for (const [dq, dr] of DIRS) {
        const nq = q + dq, nr = r + dr, k = key(nq, nr);
        if (prev.has(k) || nq < q0 || nq > q1 || nr < r0 || nr > r1) continue;
        if (occ.has(k) && k !== goal) continue;
        prev.set(k, key(q, r)); queue.push([nq, nr]);
      }
    }
    if (!prev.has(goal)) return [a, b];
    const path = []; let k = goal;
    while (k) { const [q, r] = k.split(',').map(Number); path.unshift([q, r]); k = prev.get(k); }
    return path;
  }
  function beginWalk(s, p, to) {
    const path = findPath(s, [p.q, p.r], to);
    p.walk = { path: path.map(([q, r]) => pix(q, r)), i: 0, to, wait: false };
  }
  /** 點一隻企鵝：外圈的會走到背風處。回傳 'ok' | 'inner' | 'walking' | 'egg'（先救蛋） | 'bump'（撞掉蛋） | 'none'。 */
  function tap(s, id) {
    const L = level(s.lv), p = s.peng[id];
    if (!p || s.res) return 'none';
    if (p.walk) return 'walking';
    if (s.eggOut) return 'egg';
    const occ = occMap(s);
    if (nOcc(occ, p.q, p.r) >= 6) return 'inner';
    const to = bestSpot(s, p); if (!to) return 'none';
    const walking = s.peng.filter((x) => x.walk).length;
    beginWalk(s, p, to); s.moves++;
    if (L.egg && walking >= WALK_MAX) {
      // 第三隻一起走：撞在一起，蛋滾出去了
      p.walk.wait = true; s.bumps++;
      const u = windVec(s);
      s.eggOut = { id: p.id, t: EGG_T, x: p.x + u[0] * 1.2 + 0.6, y: p.y + u[1] * 1.2 + 0.9 };
      s.ev.push('bump');
      return 'bump';
    }
    s.ev.push('walk');
    return 'ok';
  }
  /** 撿回滾出去的蛋。 */
  function saveEgg(s) {
    if (!s.eggOut || s.res) return false;
    const p = s.peng[s.eggOut.id]; if (p && p.walk) p.walk.wait = false;
    s.eggOut = null; s.ev.push('saved'); return true;
  }
  /** 外圈最冷的一隻（鍵盤、自動玩用）。 */
  function coldestEdge(s, maxT = 1e9) {
    // 先找迎風（被風吹到）的外圈，裡面最冷的一隻；都沒有再找外圈最冷的
    const occ = occMap(s), u = windVec(s); let best = null, bw = null;
    for (const p of s.peng) {
      if (p.walk || nOcc(occ, p.q, p.r) >= 6 || p.T > maxT) continue;
      let w = 0; for (let d = 0; d < 6; d++) { if (occ.has(key(p.q + DIRS[d][0], p.r + DIRS[d][1]))) continue; const n = NORMALS[d]; w += Math.max(0, -(n[0] * u[0] + n[1] * u[1])); }
      if (w > 0.9 && (!bw || p.T < bw.T)) bw = p;
      if (!best || p.T < best.T) best = p;
    }
    return bw || best;
  }
  /** 波浪：每個洞，下風那一排企鵝一起往前踏一小步把洞補起來（洞被推到下風邊、變成凹口）。 */
  function wave(s) {
    const L = level(s.lv);
    if (!L.wave || s.waveCD > 0 || s.res) return 0;
    const u = windVec(s);
    let d = 0, bd = -2; NORMALS.forEach((n, i) => { const v = n[0] * u[0] + n[1] * u[1]; if (v > bd) { bd = v; d = i; } });
    const [dq, dr] = DIRS[d];
    let moved = 0;
    for (const h of holes(s)) {
      let [hq, hr] = h, k = 0; const occ = occMap(s);
      for (;;) {
        const p = occ.get(key(hq + dq, hr + dr)); if (!p) break;
        occ.delete(key(p.q, p.r)); p.slide = { x: p.x, y: p.y, delay: k * 0.12, t: 0 };
        p.q = hq; p.r = hr; [p.x, p.y] = pix(hq, hr); occ.set(key(hq, hr), p);
        hq += dq; hr += dr; k++; moved++;
      }
    }
    s.waveCD = WAVE_CD; s.waves++; s.ev.push(moved ? 'wave' : 'wave0');
    return moved;
  }
  function setLeg(s, gap, dir) {
    if (gap !== undefined) s.gap = clamp(gap | 0, 0, 3);
    if (dir) s.dir = dir;
    s.eps = legEps(s.gap, s.dir);
  }
  function stepHuddle(s, dt) {
    if (s.res) return s;
    const L = level(s.lv); s.ev = []; s.t += dt;
    s.waveCD = Math.max(0, s.waveCD - dt);
    // 風轉向
    const nx = L.turns[s.turnI];
    if (nx) {
      if (!s.warned && s.t >= nx.t - WARN) { s.warned = true; s.ev.push('warn'); }
      if (s.t >= nx.t) { s.windTo = (nx.a * Math.PI) / 180; s.turnI++; s.warned = false; s.ev.push('turn'); }
    }
    const dA = s.windTo - s.windA; s.windA += clamp(dA, -dt * 1.2, dt * 1.2);
    // 走路
    for (const p of s.peng) {
      if (p.slide) { p.slide.t += dt; if (p.slide.t > p.slide.delay + 0.35) p.slide = null; }
      if (!p.walk || p.walk.wait) continue;
      let left = WALK_V * dt;
      while (left > 0 && p.walk) {
        const w = p.walk, nxt = w.path[Math.min(w.i + 1, w.path.length - 1)];
        const dx = nxt[0] - p.x, dy = nxt[1] - p.y, dist = Math.hypot(dx, dy);
        if (dist <= left) { p.x = nxt[0]; p.y = nxt[1]; left -= dist; w.i++; if (w.i >= w.path.length - 1) { [p.q, p.r] = w.to; [p.x, p.y] = pix(p.q, p.r); p.walk = null; s.ev.push('arrive'); } }
        else { p.x += (dx / dist) * left; p.y += (dy / dist) * left; left = 0; }
      }
    }
    // 熱
    const occ = occMap(s), u = windVec(s);
    for (const p of s.peng) {
      const rate = heatRate(s, p, occ, u, L);
      p.T = clamp(p.T + rate * dt, -1, L.hot ? 101 : 100);
      p.loss += Math.max(0, MET - rate) * dt;  // 吹到的冷（散掉的熱）
      const n = p.walk ? 0 : nOcc(occ, p.q, p.r);
      if (n >= 6) p.inner = true; if (!p.walk && n <= 3) p.edge = true;
      p.minT = Math.min(p.minT, p.T); s.minT = Math.min(s.minT, p.T);
    }
    s.holeT += holes(s, occ).length ? dt : 0;
    // 太熱了：自己擠出去（留下一個洞）
    if (L.hot) {
      for (const p of s.peng) {
        if (p.walk || p.T < HOT) continue;
        const to = bestSpot(s, p, true); if (!to) continue;
        beginWalk(s, p, to); p.T = 92; s.breaks++; s.ev.push('hot');
      }
    }
    // 蛋在冰上
    if (s.eggOut) { s.eggOut.t -= dt; if (s.eggOut.t <= 0) { s.res = 'egg'; return s; } }
    if (s.peng.some((p) => p.T <= 0)) { s.res = 'cold'; return s; }
    if (s.t >= L.dur) s.res = 'done';
    return s;
  }
  /** 自動玩（隊長示範、測試）：外圈冷的先換；有洞就波浪；蛋掉了就撿；腳的血管先調好。 */
  function autoHuddle(s, mem) {
    const L = level(s.lv), out = [];
    mem.cd = (mem.cd || 0) - 1;
    if (L.leg && s.eps < 0.8) { if (s.t > 0.8) out.push({ leg: s.gap < 3 ? [s.gap + 1, s.dir] : [s.gap, 'counter'] }); return out; }
    if (s.eggOut) { if (s.eggOut.t < EGG_T - 0.7) out.push({ egg: true }); return out; }
    if (L.wave && s.waveCD <= 0 && holes(s).length) out.push({ wave: true });
    if (mem.cd > 0) return out;
    const walking = s.peng.filter((p) => p.walk).length;
    if (L.egg && walking >= WALK_MAX) return out;
    const p = coldestEdge(s, 62);
    if (p) { out.push({ tap: p.id }); mem.cd = 110; }
    return out;
  }
  /** 公平：每隻吹到的冷，最多和最少差多少（越小越平均）。 */
  function spread(s) { const l = s.peng.map((p) => p.loss); return { max: Math.max(...l), min: Math.min(...l), avg: l.reduce((a, b) => a + b, 0) / l.length }; }

  // ======================================================================
  // 第 4 關：媽媽回來了——潛水抓魚、氣泡衝刺、跳上冰
  // ======================================================================
  const SW = { V: 16, BOOST_V: 40, BOOST_T: 1.6, UP: 45, DOWN: 30, CHARGES: 3, EDGE: 560, SEAL_V: 21, SEAL_CATCH: 6, SEAL_GONE: 62, FISH_R: [6, 8], LEAP_Y: 25 };
  function startSwim(lv, seed = 1) {
    const r = rng(seed * 4241 + 77);
    const fish = []; for (let i = 0; i < 4; i++) fish.push({ x: 40 + i * 26, y: 25 + r() * 60, got: false, ph: r() * 6 });
    return { lv, swim: true, t: 0, x: 0, y: 2, vy: 0, charges: SW.CHARGES, boost: 0, fish, fishN: 0, nextFish: 3, seed: r() * 1e9 >>> 0,
      seal: { phase: 'off', x: -100, y: 60, next: 13, t: 0 }, bonks: 0, stun: 0, leapt: false, closest: 99, ev: [], res: null };
  }
  function srand(s) { s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0; return s.seed / 4294967296; }
  /** input：{ up: 按住往上游, boost: 這一步按了氣泡衝刺 } */
  function stepSwim(s, input, dt) {
    if (s.res) return s;
    const L = level(s.lv); s.ev = []; s.t += dt;
    s.stun = Math.max(0, s.stun - dt);
    // 上下
    const target = s.stun > 0 ? SW.DOWN : input.up ? -SW.UP : SW.DOWN;
    s.vy += clamp(target - s.vy, -160 * dt, 160 * dt);
    s.y = clamp(s.y + s.vy * dt, 0, 100);
    if (s.y <= 0.5 && s.vy < 0) s.vy = 0;
    // 水面：吸氣，羽毛裡裝滿空氣
    if (s.y < 3 && s.charges < SW.CHARGES) { s.charges = Math.min(SW.CHARGES, s.charges + dt * 1.5); if (s.charges >= SW.CHARGES) s.ev.push('air'); }
    // 氣泡衝刺：只有往上游的時候有用（深處壓縮的空氣，上升時膨脹、變成一層小氣泡）
    if (input.boost) {
      if (s.charges < 1) s.ev.push('noair');
      else if (s.vy > -5) s.ev.push('notup');
      else { s.charges -= 1; s.boost = SW.BOOST_T; s.ev.push('boost'); }
    }
    s.boost = Math.max(0, s.boost - dt);
    const v = s.stun > 0 ? -12 : s.boost > 0 ? SW.BOOST_V : SW.V;
    s.x += v * dt;
    // 魚
    s.nextFish -= dt;
    if (s.nextFish <= 0 && s.x < SW.EDGE - 70) { s.fish.push({ x: s.x + 70 + srand(s) * 20, y: 20 + srand(s) * 70, got: false, ph: srand(s) * 6 }); s.nextFish = 2.2 + srand(s) * 1.6; }
    for (const f of s.fish) {
      if (f.got) continue;
      f.ph += dt; const fy = f.y + Math.sin(f.ph * 1.7) * 4;
      if (Math.abs(f.x - s.x) < SW.FISH_R[0] && Math.abs(fy - s.y) < SW.FISH_R[1]) { f.got = true; s.fishN++; s.ev.push('fish'); }
    }
    s.fish = s.fish.filter((f) => f.x > s.x - 60);
    // 豹斑海豹
    const q = s.seal; q.t += dt;
    if (q.phase === 'off' && s.t >= q.next && s.x < SW.EDGE - 20) { q.phase = 'warn'; q.t = 0; s.ev.push('warn'); }
    else if (q.phase === 'warn' && q.t >= 2.5) { q.phase = 'chase'; q.t = 0; q.x = s.x - 45; q.y = clamp(s.y + 25, 10, 95); s.ev.push('seal'); }
    else if (q.phase === 'chase') {
      q.x += SW.SEAL_V * dt; q.y += clamp(s.y - q.y, -28 * dt, 28 * dt);
      const d = Math.hypot(s.x - q.x, (s.y - q.y) * 0.6);
      s.closest = Math.min(s.closest, d);
      if (d < SW.SEAL_CATCH) { s.res = 'seal'; return s; }
      if (s.x - q.x > SW.SEAL_GONE) { q.phase = 'gone'; q.t = 0; q.next = s.t + 12; s.ev.push('escape'); }
    } else if (q.phase === 'gone') { q.x -= 10 * dt; if (q.t > 2) { q.phase = 'off'; } }
    // 冰的邊緣：要帶著氣泡衝上水面才跳得上去
    if (s.x >= SW.EDGE - 8) {
      if (s.boost > 0 && s.y < SW.LEAP_Y) {
        s.leapt = true; s.res = s.fishN >= L.goal ? 'done' : 'hungry'; s.ev.push('leap'); return s;
      }
      s.x = SW.EDGE - 38; s.stun = 0.8; s.vy = 25; s.bonks++; s.ev.push('bonk');
    }
    if (s.t >= L.dur) s.res = 'late';
    return s;
  }
  function autoSwim(s) {
    const q = s.seal, inp = { up: false, boost: false };
    const chase = q.phase === 'chase', d = chase ? s.x - q.x : 99;
    const nearEdge = s.x > SW.EDGE - 80;
    if (nearEdge && s.fishN >= level(s.lv).goal) {
      if (s.charges < 1) inp.up = true;
      else if (s.x < SW.EDGE - 60) inp.up = s.y > 55;
      else { inp.up = true; if (s.vy < -10 && s.boost <= 0) inp.boost = true; }
      return inp;
    }
    if (chase && d < 30 && s.charges >= 1) { inp.up = s.y > 8; if (s.vy < -10 && s.boost <= 0) inp.boost = true; return inp; }
    if (s.charges < 1 && !chase) { inp.up = true; return inp; }
    let f = null; for (const x of s.fish) if (!x.got && x.x > s.x + 3 && (!f || x.x < f.x)) f = x;
    const ty = f ? f.y + Math.sin(f.ph * 1.7) * 4 : 40;
    inp.up = s.y > ty + 2;
    return inp;
  }

  // ---------- 統一的入口 ----------
  const start = (lv, seed) => (level(lv).swim ? startSwim(lv, seed) : startHuddle(lv, seed));
  const step = (s, input, dt) => (s.swim ? stepSwim(s, input || {}, dt) : stepHuddle(s, dt));

  // ---------- 星星 ----------
  /** 每關：過關 1 顆；第二顆、第三顆看關卡。 */
  function bonus(s, lv) {
    const L = level(lv);
    if (L.swim) return [s.bonks === 0, s.fishN >= 8];
    const fair = s.peng.every((p) => p.edge);  // 每一隻都輪過外圈
    const warm = s.minT >= COLD;
    if (L.id === 'turns') return [warm, fair];
    if (L.id === 'feet') return [warm, s.eps >= 0.8];
    if (L.id === 'storm') return [warm, s.bumps === 0];
    return [warm, s.holeT <= 8];
  }
  function stars(s, lv) { if (s.res !== 'done') return 0; return 1 + bonus(s, lv).filter(Boolean).length; }

  // ======================================================================
  // 研究站
  // ======================================================================
  const STONE = { GOAL: 10, BEACH_T: 2.2, STEAL_T: 0.6, THIEF: 0.45 };
  /** 鄰居的頭什麼時候轉過來看：看 1.2–2.4 秒、轉開 1.0–2.0 秒，轉回來前 0.35 秒會先動一下。 */
  function lookSchedule(seed, n = 80) {
    const r = rng(seed), out = []; let t = 0.8, look = false;
    for (let i = 0; i < n; i++) { const d = look ? 1.2 + r() * 1.2 : 1.0 + r() * 1.0; out.push({ t0: t, t1: t + d, look }); t += d; look = !look; }
    return out;
  }
  const lookAt = (sch, t) => { const seg = sch.find((x) => t >= x.t0 && t < x.t1) || sch[sch.length - 1]; return { look: seg.look, turning: !seg.look && seg.t1 - t < 0.35 }; };
  const SLEEP = { FILL: 12, DEEP: 4, GOAL: 100, SKUA_WARN: 2.2 };
  // 比身高（公分）：小藍企鵝、阿德利企鵝、帝王企鵝、碧琪庫米企鵝（化石估計，各說法 165–177）
  const GIANTS = [{ id: 'little', cm: 33 }, { id: 'adelie', cm: 70 }, { id: 'emperor', cm: 115 }, { id: 'kumimanu', cm: 177 }];
  const KID_MIN = 90, KID_MAX = 170;
  const tallerThan = (penCm, kidCm) => penCm > kidCm;

  // ---------- 收集卡 ----------
  const RECORDS = [{ id: 'turns' }, { id: 'feet' }, { id: 'storm' }, { id: 'bubble' }, { id: 'wave' }, { id: 'oops' }, { id: 'stone' }, { id: 'sleep' }, { id: 'giant' }];

  const api = { clamp, SQ3, DIRS, NORMALS, key, pix, hexRing, MET, BASE, FEET, WALK_V, HOT, EGG_T, WALK_MAX, WAVE_CD, COLD, NTU, legEps, legProfile,
    LEVELS, level, WARN, rng, startHuddle, settled, occMap, centroid, nOcc, holes, heatRate, bestSpot, findPath, tap, saveEgg, coldestEdge, wave, setLeg,
    stepHuddle, autoHuddle, spread, SW, startSwim, stepSwim, autoSwim, start, step, bonus, stars, windVec,
    STONE, lookSchedule, lookAt, SLEEP, GIANTS, KID_MIN, KID_MAX, tallerThan, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PengheatModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
