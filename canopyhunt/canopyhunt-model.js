'use strict';
// 角鵰樹冠打獵的規則和數字（樹冠刺客角鵰），還有雨林怪咖檔案（眼鏡猴、水豚、霍加狓）的小任務規則。
// 純函式（打獵的 step 會直接改狀態物件，比較快），可以用 node 測，畫面在 canopyhunt.js。
(function (root) {
  // ---------- 樹冠刺客角鵰 ----------
  // 單位是「遊戲格」和秒，不是公尺。世界高 560 格，往下是正的；地面在 540。
  const H = 560, GROUND = 540;
  const VMAX = 250;          // 最快每秒 250 格
  const ACC = 720;           // 翅膀短、寬：一秒內可以改變的速度很大，所以能在樹枝之間急轉
  const R = 13;              // 角鵰身體的半徑（撞樹枝用）
  const HEAR_FLY = 170;      // 飛行中：風聲很吵、面盤羽毛壓平，只聽得到很近的聲音
  const HEAR_LISTEN = 600;   // 停下來豎起「大餅臉」面盤羽毛：聽得遠，也聽得出是誰
  const STILL_V = 45, STILL_T = 0.35;   // 速度慢到這裡、維持這麼久，就會豎起面盤羽毛
  const SEE_R = 90;          // 很近的時候才從樹葉縫看得到獵物
  const GRAB_R = 32;         // 爪子抓得到的距離
  const LIFT = 9;            // 遊戲設定：最多抓得動大約 9 公斤（雌角鵰大約 6–9 公斤，大約能抓起跟自己差不多重的獵物）
  const TAP = 0.45;          // 每「拔」一下的力氣
  const HEAVY_T = 2.6;       // 抓太重的東西，硬拔這麼久就會拉傷
  const ESCAPE_T = 3.2;      // 猴子被抓住，這麼久還沒拔起來就會掙脫
  const HP = 3;              // 三根羽毛
  const BONK_V = 125;        // 比這個快撞到樹枝會受傷；慢慢碰到只會擦過去
  const STUN = 0.6;
  const NEST_R = 40;
  const FEED_GAP = 0.14;     // 撕一條肉最少要隔多久
  const PREY = {
    sloth: { kg: 6, food: 3, grip: 0.25, every: 3.0 },   // 二趾樹懶：慢慢移動，樹葉沙沙響；爪子緊緊勾住樹枝
    monkey: { kg: 3, food: 2, grip: 0.15, every: 2.4 },  // 捲尾猴：會叫，也會跳走
    capy: { kg: 50, food: 0, grip: 0, every: 1.7 },      // 水豚：在河邊吵吵鬧鬧，可是太重了
  };
  // 樹：[x, 樹頂高度, 樹枝[[方向, 高度, 長度, 末端高低差]…], 'kapok' 是有巢的大木棉樹]
  // 獵物：at [第幾棵樹, 第幾根樹枝]；hop 是猴子會跳去的別的位置
  const LEVELS = [
    { id: 'first', W: 900, time: 75, goal: 3, nest: { x: 90, y: 118 },
      trees: [[90, 150, [], 'kapok'], [360, 350, [[1, 420, 60, -5], [-1, 440, 100, 10]]], [650, 240, [[-1, 310, 120, -10], [1, 360, 130, -20], [-1, 440, 100, 0]]]],
      prey: [{ k: 'sloth', at: [2, 2] }], looks: [[480, 200]] },
    { id: 'heavy', W: 1300, time: 95, goal: 5, nest: { x: 90, y: 118 }, river: [500, 840],
      trees: [[90, 150, [], 'kapok'], [340, 240, [[1, 320, 110, -10], [-1, 400, 100, 0]]], [980, 230, [[-1, 310, 120, -5], [1, 290, 110, -10], [-1, 440, 110, 0], [1, 420, 120, -5]]], [1230, 250, [[-1, 350, 100, -10]]]],
      prey: [{ k: 'capy', x: 660, y: GROUND - 18 }, { k: 'monkey', at: [1, 0] }, { k: 'sloth', at: [2, 2] }], looks: [[700, 200], [1100, 200]] },
    { id: 'weave', W: 1300, time: 95, goal: 5, nest: { x: 90, y: 118 },
      trees: [[90, 150, [], 'kapok'], [340, 250, [[1, 320, 100, -10], [-1, 380, 100, 0], [1, 450, 110, -5]]], [620, 220, [[-1, 300, 110, -10], [1, 280, 120, -15], [1, 430, 120, -10]]], [940, 230, [[-1, 330, 110, 0], [1, 300, 110, -10], [-1, 420, 110, -5], [1, 470, 120, 0]]], [1240, 260, [[-1, 340, 90, -10], [-1, 450, 90, 0]]]],
      prey: [{ k: 'monkey', at: [2, 1] }, { k: 'sloth', at: [3, 3] }], looks: [[700, 190], [1080, 200]] },
    { id: 'hop', W: 1500, time: 85, goal: 5, nest: { x: 90, y: 118 }, hop: true,
      trees: [[90, 150, [], 'kapok'], [340, 240, [[1, 310, 110, -10], [-1, 390, 100, 0], [1, 430, 110, 0]]], [640, 220, [[-1, 300, 110, -10], [1, 290, 120, -10], [-1, 420, 100, 0]]], [940, 240, [[-1, 320, 120, 0], [1, 300, 110, -10], [1, 440, 110, 0]]], [1260, 230, [[-1, 310, 120, -10], [1, 330, 120, 0], [-1, 450, 110, 0]]]],
      prey: [{ k: 'monkey', at: [1, 0], hop: [[2, 1]] }, { k: 'monkey', at: [2, 0], hop: [[3, 1]] }, { k: 'monkey', at: [4, 0], hop: [[3, 0]] }, { k: 'sloth', at: [3, 2] }], looks: [[700, 190], [1150, 190]] },
    { id: 'half', W: 1820, time: 51, goal: 5, nest: { x: 90, y: 118 }, hop: true, cut: [640, 1180],
      trees: [[90, 150, [], 'kapok'], [330, 240, [[1, 310, 110, -10], [-1, 390, 100, 0], [1, 440, 100, 0]]], [560, 250, [[-1, 330, 90, 0], [1, 300, 60, -10]]], [1280, 240, [[1, 300, 110, -10], [-1, 420, 70, 0], [1, 440, 110, 0]]], [1590, 230, [[-1, 320, 120, 0], [1, 300, 100, -10], [-1, 450, 110, 0]]], [1770, 250, [[-1, 350, 110, -10]]]],
      prey: [{ k: 'sloth', at: [3, 2] }, { k: 'monkey', at: [4, 1], hop: [[4, 0], [3, 0]] }, { k: 'sloth', at: [4, 2] }], looks: [[880, 170], [1400, 190]] },
  ];

  // ---------- 幾何 ----------
  function segDist(px, py, s) {
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = dx * dx + dy * dy;
    let t = L ? ((px - s.x1) * dx + (py - s.y1) * dy) / L : 0; t = Math.max(0, Math.min(1, t));
    const cx = s.x1 + dx * t, cy = s.y1 + dy * t, ex = px - cx, ey = py - cy;
    return { d: Math.hypot(ex, ey), nx: ex, ny: ey };
  }
  function clearance(lv, x, y) { let m = Infinity; for (const s of lv.segs) { const d = segDist(x, y, s).d - s.w / 2; if (d < m) m = d; } return m; }

  const cache = {};
  /** 把關卡的樹變成樹枝（會撞）、樹葉（擋視線）和獵物的位置。 */
  function level(i) {
    if (cache[i]) return cache[i];
    const d = LEVELS[i]; if (!d) throw new RangeError('level');
    const segs = [], leaves = [], tips = [];
    d.trees.forEach(([x, top, brs, kind], ti) => {
      segs.push({ x1: x, y1: top, x2: x, y2: GROUND + 30, w: kind === 'kapok' ? 22 : 14, trunk: true, tree: ti });
      if (kind === 'kapok') leaves.push({ x: x - 52, y: top + 46, r: 34, tree: ti }, { x: x + 50, y: top + 70, r: 30, tree: ti });
      else leaves.push({ x, y: top - 8, r: 62, tree: ti });
      tips[ti] = brs.map(([dir, y, len, dy]) => {
        const x2 = x + dir * len, y2 = y + dy;
        segs.push({ x1: x, y1: y, x2, y2, w: 8, tree: ti });
        leaves.push({ x: x2 - dir * 6, y: y2 - 14, r: 44, tree: ti }, { x: x + dir * len * 0.5, y: y + dy * 0.5 - 20, r: 32, tree: ti });
        return { x: x2, y: y2, dir };
      });
    });
    const spot = (at, k) => { const t = tips[at[0]][at[1]]; return k === 'sloth' ? { x: t.x - t.dir * 14, y: t.y + 16 } : { x: t.x - t.dir * 16, y: t.y - 15 }; };
    const prey = d.prey.map((p) => {
      const spots = p.at ? [spot(p.at, p.k), ...(p.hop || []).map((a) => spot(a, p.k))] : [{ x: p.x, y: p.y }];
      return { k: p.k, spots };
    });
    const lv = { ...d, i, segs, leaves, prey, H, grid: null };
    cache[i] = lv;
    return lv;
  }

  // ---------- 路線（隊長示範和模擬用）：20 格一格的 A* ----------
  const G = 20;
  function grid(lv) {
    if (lv.grid) return lv.grid;
    const nx = Math.ceil(lv.W / G), ny = Math.ceil(H / G), free = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i * G + G / 2, y = j * G + G / 2;
      free[j * nx + i] = y > 18 && y < GROUND - 16 && x > 16 && x < lv.W - 16 && clearance(lv, x, y) > R + 7 ? 1 : 0;
    }
    lv.grid = { nx, ny, free };
    return lv.grid;
  }
  function sight(lv, x0, y0, x1, y1, pad = R + 3) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8);
    for (let k = 0; k <= n; k++) { const t = n ? k / n : 0; if (clearance(lv, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t) < pad) return false; }
    return true;
  }
  function nearestFree(g, x, y) {
    let best = -1, bd = Infinity;
    const ci = Math.floor(x / G), cj = Math.floor(y / G);
    for (let r = 0; r < 6 && best < 0; r++) for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
      if (i < 0 || j < 0 || i >= g.nx || j >= g.ny || !g.free[j * g.nx + i]) continue;
      const d = Math.hypot(i * G + G / 2 - x, j * G + G / 2 - y); if (d < bd) { bd = d; best = j * g.nx + i; }
    }
    return best;
  }
  /** 從 (x0,y0) 飛到 (x1,y1) 的路線：一串轉彎點（已經把看得到的點連直了）。 */
  function pathTo(lv, x0, y0, x1, y1) {
    if (sight(lv, x0, y0, x1, y1)) return [[x1, y1]];
    const g = grid(lv), a = nearestFree(g, x0, y0), b = nearestFree(g, x1, y1);
    if (a < 0 || b < 0) { const f = [[x1, y1]]; f.ok = false; return f; }
    const N = g.nx * g.ny, dist = new Float32Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N);
    const bi0 = b % g.nx, bj0 = Math.floor(b / g.nx);
    const hx = (c) => Math.hypot((c % g.nx) - bi0, Math.floor(c / g.nx) - bj0);
    // 小小的二元堆積
    const heap = [], pr = [];
    const push = (c, p) => { heap.push(c); pr.push(p); let k = heap.length - 1; while (k > 0) { const q = (k - 1) >> 1; if (pr[q] <= pr[k]) break; [heap[q], heap[k]] = [heap[k], heap[q]]; [pr[q], pr[k]] = [pr[k], pr[q]]; k = q; } };
    const pop = () => { const top = heap[0], lc = heap.pop(), lp = pr.pop(); if (heap.length) { heap[0] = lc; pr[0] = lp; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && pr[l] < pr[m]) m = l; if (r < heap.length && pr[r] < pr[m]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; [pr[m], pr[k]] = [pr[k], pr[m]]; k = m; } } return top; };
    dist[a] = 0; push(a, hx(a));
    while (heap.length) {
      const c = pop();
      if (done[c]) continue; done[c] = 1; if (c === b) break;
      const ci = c % g.nx, cj = Math.floor(c / g.nx);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= g.nx || j >= g.ny) continue;
        const n = j * g.nx + i; if (!g.free[n] || done[n]) continue;
        if (di && dj && (!g.free[cj * g.nx + i] || !g.free[j * g.nx + ci])) continue;
        const nd = dist[c] + (di && dj ? 1.414 : 1);
        if (nd < dist[n]) { dist[n] = nd; prev[n] = c; push(n, nd + hx(n)); }
      }
    }
    if (prev[b] < 0 && a !== b) { const f = [[x1, y1]]; f.ok = false; return f; }
    const cells = []; for (let c = b; c >= 0; c = prev[c]) { cells.push([(c % g.nx) * G + G / 2, Math.floor(c / g.nx) * G + G / 2]); if (c === a) break; }
    cells.reverse(); cells.push([x1, y1]);
    // 拉直：從現在的位置看得到的最遠的點
    const out = []; let cx = x0, cy = y0, k = 0;
    while (k < cells.length) {
      let far = k; for (let m = cells.length - 1; m > k; m--) if (sight(lv, cx, cy, cells[m][0], cells[m][1], R + 5)) { far = m; break; }
      out.push(cells[far]); [cx, cy] = cells[far]; k = far + 1;
    }
    return out;
  }

  // ---------- 打獵 ----------
  function rng(s) { s.seed = (s.seed * 16807) % 2147483647; return s.seed / 2147483647; }
  function start(i, seed = 7) {
    const lv = level(i);
    return {
      lv: i, x: lv.nest.x, y: lv.nest.y, vx: 0, vy: 0, face: 1, still: 1, listen: true,
      hp: HP, stun: 0, t: 0, phase: 'fly', carry: null, grab: -1, pull: 0, pullT: 0, fed: 0, strips: 0, feedGap: 0,
      food: 0, result: null, hurt: null, seed: seed * 7919 + 13, heavyTried: false, bonks: 0, ev: [],
      prey: lv.prey.map((p, k) => ({ id: k, k: p.k, spot: 0, x: p.spots[0].x, y: p.spots[0].y, alive: true, timer: 0.5 + k * 0.8, hopT: 0, noGrab: 0 })),
      marks: {},
    };
  }
  const kgOf = (p) => PREY[p.k].kg;
  const vmaxOf = (s) => (s.carry ? VMAX * (1 - 0.4 * kgOf(s.carry) / LIFT) : VMAX);
  /** 往前算 dt 秒（直接改 s）。input：tx, ty（要飛去的點，null 是停下來）、tap（拔一下／撕一條）、drop（放手）。 */
  function step(s, input, dt, lvArg) {
    if (s.result) return s;
    const lv = lvArg || level(s.lv);
    s.t += dt;
    if (s.t >= lv.time) { s.result = 'dark'; return s; }
    // 獵物：每隔一陣子發出聲音；猴子叫完可能跳去別棵樹
    for (const p of s.prey) {
      if (!p.alive) continue;
      p.noGrab = Math.max(0, p.noGrab - dt);
      if (p.hopT > 0) {
        p.hopT -= dt;
        if (p.hopT <= 0 && !(s.phase === 'pull' && s.grab === p.id)) {
          const sp = lv.prey[p.id].spots; p.spot = (p.spot + 1) % sp.length; p.x = sp[p.spot].x; p.y = sp[p.spot].y;
          if (s.marks[p.id]) s.marks[p.id].stale = true; s.ev.push({ e: 'hop', id: p.id });
        }
      }
      p.timer -= dt;
      if (p.timer <= 0) {
        const P = PREY[p.k]; p.timer = P.every * (0.8 + 0.4 * rng(s));
        const d = Math.hypot(p.x - s.x, p.y - s.y), heard = d < (s.listen ? HEAR_LISTEN : HEAR_FLY);
        if (heard) {
          const err = d * (s.listen ? 0.03 : 0.22), a = rng(s) * 6.283;
          s.marks[p.id] = { x: p.x + Math.cos(a) * err, y: p.y + Math.sin(a) * err, clear: s.listen, k: s.listen ? p.k : null, age: 0, stale: false };
        }
        s.ev.push({ e: 'call', id: p.id, heard, x: p.x, y: p.y });
        if (lv.hop && p.k === 'monkey' && p.spot !== undefined && lv.prey[p.id].spots.length > 1 && rng(s) < 0.5) p.hopT = 1.6;
      }
    }
    for (const id in s.marks) s.marks[id].age += dt;
    if (s.phase === 'pull') {
      const p = s.prey[s.grab], P = PREY[p.k];
      s.pullT += dt; s.pull = Math.max(0, s.pull - P.grip * dt);
      if (input.drop) { s.phase = 'fly'; p.noGrab = 1.5; s.ev.push({ e: 'drop' }); return s; }
      if (input.tap) { s.pull += TAP * Math.max(0, 1 - P.kg / LIFT); s.ev.push({ e: 'tug' }); }
      if (s.pull >= 1) { s.phase = 'fly'; s.carry = p; p.alive = false; delete s.marks[p.id]; s.ev.push({ e: 'lift', k: p.k }); return s; }
      if (P.kg > LIFT && s.pullT > HEAVY_T) { s.phase = 'fly'; p.noGrab = 2.5; s.heavyTried = true; hurt(s, 'heavy'); s.ev.push({ e: 'heavy' }); if (s.marks[p.id]) s.marks[p.id].heavy = true; return s; }
      if (p.k === 'monkey' && s.pullT > ESCAPE_T) {
        s.phase = 'fly'; p.noGrab = 1.5; const sp = lv.prey[p.id].spots;
        if (sp.length > 1) { p.spot = (p.spot + 1) % sp.length; p.x = sp[p.spot].x; p.y = sp[p.spot].y; }
        delete s.marks[p.id]; s.ev.push({ e: 'escape' }); return s;
      }
      return s;
    }
    if (s.phase === 'feed') {
      s.feedGap = Math.max(0, s.feedGap - dt);
      if (input.tap && s.feedGap <= 0) {
        s.fed++; s.food++; s.feedGap = FEED_GAP; s.ev.push({ e: 'strip' });
        if (s.fed >= s.strips) {
          s.carry = null; s.phase = 'fly'; s.ev.push({ e: 'fed' });
          if (s.food >= lv.goal) { s.result = 'ok'; s.ev.push({ e: 'win' }); }
        }
      }
      return s;
    }
    // 飛
    let dvx = -s.vx, dvy = -s.vy;
    if (s.stun > 0) { s.stun -= dt; dvx = -s.vx * 0.5; dvy = -s.vy * 0.5; }
    else if (input.tx !== null && input.tx !== undefined) {
      const ex = input.tx - s.x, ey = input.ty - s.y, d = Math.hypot(ex, ey);
      if (d > 4) { const sp = Math.min(vmaxOf(s), d * 3.2); dvx = (ex / d) * sp - s.vx; dvy = (ey / d) * sp - s.vy; }
    }
    const dm = Math.hypot(dvx, dvy), lim = ACC * dt;
    if (dm > lim) { dvx *= lim / dm; dvy *= lim / dm; }
    s.vx += dvx; s.vy += dvy;
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (Math.abs(s.vx) > 8) s.face = Math.sign(s.vx);
    // 邊界
    if (s.x < R) { s.x = R; s.vx = 0; } if (s.x > lv.W - R) { s.x = lv.W - R; s.vx = 0; }
    if (s.y < R + 4) { s.y = R + 4; s.vy = 0; } if (s.y > GROUND - R) { s.y = GROUND - R; s.vy = Math.min(0, s.vy); }
    // 撞樹枝
    for (const g of lv.segs) {
      const q = segDist(s.x, s.y, g), lim2 = R + g.w / 2;
      if (q.d < lim2) {
        const nx = q.d ? q.nx / q.d : 0, ny = q.d ? q.ny / q.d : -1;
        s.x += nx * (lim2 - q.d); s.y += ny * (lim2 - q.d);
        const vn = s.vx * nx + s.vy * ny, speed = Math.hypot(s.vx, s.vy);
        if (vn < 0) {
          if (-vn > BONK_V && s.stun <= 0) {
            s.bonks++; s.stun = STUN; s.vx = nx * Math.min(speed * 0.4, 90); s.vy = ny * Math.min(speed * 0.4, 90);
            s.ev.push({ e: 'bonk', x: s.x - nx * R, y: s.y - ny * R }); hurt(s, 'crash');
            if (s.result) return s;
          } else { s.vx -= vn * nx; s.vy -= vn * ny; }
        }
      }
    }
    // 停下來聽
    const v = Math.hypot(s.vx, s.vy);
    s.still = v < STILL_V && s.stun <= 0 ? s.still + dt : 0;
    const was = s.listen; s.listen = s.still >= STILL_T;
    if (s.listen && !was) s.ev.push({ e: 'listen' });
    // 很近就看得到
    for (const p of s.prey) if (p.alive && Math.hypot(p.x - s.x, p.y - s.y) < SEE_R) s.marks[p.id] = { x: p.x, y: p.y, clear: true, k: p.k, age: 0, stale: false, seen: true, heavy: s.marks[p.id]?.heavy };
    // 抓
    if (!s.carry) {
      for (const p of s.prey) {
        if (!p.alive || p.noGrab > 0) continue;
        if (Math.hypot(p.x - s.x, p.y - s.y) < GRAB_R) { s.phase = 'pull'; s.grab = p.id; s.pull = 0; s.pullT = 0; s.vx = 0; s.vy = 0; s.ev.push({ e: 'grab', k: p.k }); break; }
      }
    } else if (Math.hypot(lv.nest.x - s.x, lv.nest.y - s.y) < NEST_R) {
      s.phase = 'feed'; s.strips = PREY[s.carry.k].food; s.fed = 0; s.vx = 0; s.vy = 0; s.x = lv.nest.x; s.y = lv.nest.y; s.ev.push({ e: 'home' });
    }
    return s;
  }
  function hurt(s, why) { s.hp--; s.hurt = why; if (s.hp <= 0) s.result = why === 'heavy' ? 'heavy' : 'crash'; }
  const foodLeft = (s) => s.prey.filter((p) => p.alive && kgOf(p) <= LIFT).reduce((a, p) => a + PREY[p.k].food, 0);
  function stars(s, lvArg) { const lv = lvArg || level(s.lv); if (s.result !== 'ok') return 0; return s.hp === HP && s.t < lv.time * 0.75 ? 3 : s.hp >= 2 ? 2 : 1; }

  /** 隊長示範：停下來聽、挑抓得動又最近的、繞過樹枝、連按拔、回巢撕成小條。 */
  function makeAutopilot(opts = {}) {
    const m = { path: null, goalKey: '', replan: 0, tapT: 0, wait: 0, look: 0, target: null };
    const tapRate = opts.tapRate || 6.5;
    return (s, dt) => {
      const lv = level(s.lv), inp = { tx: null, ty: null, tap: false, drop: false };
      if (s.phase === 'pull') { if (kgOf(s.prey[s.grab]) > LIFT) { inp.drop = true; return inp; } m.tapT += dt; if (m.tapT >= 1 / tapRate) { m.tapT = 0; inp.tap = true; } return inp; }
      if (s.phase === 'feed') { m.tapT += dt; if (m.tapT >= 0.2) { m.tapT = 0; inp.tap = true; } return inp; }
      let goal = null, key = '';
      if (s.carry) { goal = [lv.nest.x, lv.nest.y]; key = 'nest'; }
      else {
        let bd = Infinity;
        for (const id in s.marks) {
          const mk = s.marks[id], p = s.prey[id];
          if (!p.alive || mk.stale || mk.heavy || (mk.k && PREY[mk.k].kg > LIFT) || p.noGrab > 0) continue;
          const d = Math.hypot(mk.x - s.x, mk.y - s.y) * (mk.clear ? 1 : 1.6);
          if (d < bd) { bd = d; goal = [mk.x, mk.y]; key = `p${id}:${Math.round(mk.x / 10)},${Math.round(mk.y / 10)}`; }
        }
        // 到了記號的地方卻沒抓到（聽得不準）：停下來再聽一次
        if (goal && Math.hypot(goal[0] - s.x, goal[1] - s.y) < 14) goal = null;
      }
      if (!goal) {
        // 沒聽到：停下來聽；聽太久都沒有，就飛去下一個瞭望點
        if (s.listen) m.wait += dt;
        if (m.wait > 2.6) { m.look = (m.look + 1) % (lv.looks.length + 1); m.wait = 0; }
        if (m.look > 0) {
          const L = lv.looks[m.look - 1];
          if (Math.hypot(L[0] - s.x, L[1] - s.y) > 24) { goal = L; key = `look${m.look}`; } else m.look = m.look;
        }
        if (!goal) { m.path = null; m.goalKey = ''; return inp; }
      } else m.wait = 0;
      m.replan -= dt;
      if (key !== m.goalKey || !m.path || m.replan <= 0) { m.path = pathTo(lv, s.x, s.y, goal[0], goal[1]); m.goalKey = key; m.replan = 0.5; }
      while (m.path.length > 1 && Math.hypot(m.path[0][0] - s.x, m.path[0][1] - s.y) < 26) m.path.shift();
      const [wx, wy] = m.path[0], d = Math.hypot(wx - s.x, wy - s.y);
      if (m.path.length > 1) { const k = Math.max(d, 60) / Math.max(d, 1); inp.tx = s.x + (wx - s.x) * k; inp.ty = s.y + (wy - s.y) * k; } else { inp.tx = wx; inp.ty = wy; }
      return inp;
    };
  }
  /** 從頭到尾跑一次：policy(s, dt) 回傳 input。 */
  function simulate(i, policy, seed = 7, dt = 1 / 60) {
    const lv = level(i), s = start(i, seed);
    for (let k = 0; k < (lv.time + 2) * 60 && !s.result; k++) { step(s, policy(s, dt), dt, lv); s.ev.length = 0; }
    return s;
  }

  // ---------- 雨林怪咖檔案 ----------
  // 眼鏡猴：眼睛固定在眼眶裡不能轉，只能轉頭（左右各大約 180 度）。視線是頭正前方的一個窄扇形。
  const TARSIER = {
    HEAD_MAX: 180,         // 頭最多轉到正後方
    TURN_SPEED: 150,       // 每秒轉幾度（遊戲設定）
    CONE: 14,              // 視線扇形的一半（度）
    BODY_CM: 12,           // 身體（不含尾巴）大約 12 公分（遊戲用的整數）
    BUGS: [{ a: 35, bl: 12 }, { a: -110, bl: 26 }, { a: 168, bl: 40 }],   // 蟋蟀的方向（度，0 是正前方，正的往右）和距離（幾倍身長）
  };
  const angDiff = (a, b) => { let d = (a - b) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
  const turnHead = (head, dir, dt) => Math.max(-TARSIER.HEAD_MAX, Math.min(TARSIER.HEAD_MAX, head + dir * TARSIER.TURN_SPEED * dt));
  /** 蟋蟀在不在視線扇形裡。 */
  const inSight = (head, bugA) => Math.abs(angDiff(bugA, head)) <= TARSIER.CONE;

  // 水豚：浮著（整隻背露出來）、潛望鏡（只露出頭頂那一條：眼睛、耳朵、鼻孔）、潛下去（全部在水裡，不能呼吸、看不到岸上）
  const CAPY = {
    BREATH: 4,             // 遊戲設定：潛下去最多 4 秒就要換氣（真的水豚大約可以潛 5 分鐘）
    PATROL: 3,             // 要躲過美洲豹幾次
    BIRDS: 2,              // 要讓幾隻鳥坐到背上
    WARN: 1.3, LOOK: 2.4, WALK: 3.2,   // 美洲豹：走路、轉頭前的警告、盯著河面看的時間（秒）
    LAND: 1.4,             // 浮著、美洲豹不在看的時候，鳥要多久才敢停到背上
  };
  /** 美洲豹看河面的時候，水豚被不被看到：depth 0 浮著、1 潛望鏡、2 潛下去。 */
  const capySeen = (depth) => depth === 0;
  const capyCanBreathe = (depth) => depth <= 1;
  const capyCanSee = (depth) => depth <= 1;

  // 霍加狓：站在「斑駁的光影」裡、不動，條紋會把身體輪廓拆開；站在空地上就很明顯。
  const OKAPI = {
    ZONES: [{ id: 'open', x0: 0, x1: 0.3 }, { id: 'dapple', x0: 0.3, x1: 0.62 }, { id: 'open', x0: 0.62, x1: 0.78 }, { id: 'dapple', x0: 0.78, x1: 1 }],
    LEOPARD_T: 7,          // 豹多久走過來（秒，遊戲設定）
    // 叫寶寶：三種聲音。豹和人都聽得到高音和普通叫聲；次聲波（低於 20 赫茲）人聽不到
    CALLS: [{ id: 'bleat', hz: 600 }, { id: 'grunt', hz: 120 }, { id: 'infra', hz: 14 }],
    HUMAN_MIN_HZ: 20,
  };
  const zoneAt = (fx) => (OKAPI.ZONES.find((z) => fx >= z.x0 && fx < z.x1) || OKAPI.ZONES[OKAPI.ZONES.length - 1]).id;
  /** 豹走過的時候，霍加狓被不被發現：在空地，或是在動。 */
  const okapiSeen = (fx, moving) => zoneAt(fx) === 'open' || !!moving;
  /** 叫聲：寶寶聽得到嗎、豹會注意到嗎、人聽得到嗎（遊戲的簡化規則）。 */
  function okapiCall(id) {
    const c = OKAPI.CALLS.find((k) => k.id === id); if (!c) throw new RangeError('call');
    const human = c.hz >= OKAPI.HUMAN_MIN_HZ;
    return { calf: true, leopard: c.hz >= OKAPI.HUMAN_MIN_HZ, human, hz: c.hz };
  }

  const api = { H, GROUND, VMAX, ACC, R, HEAR_FLY, HEAR_LISTEN, STILL_V, STILL_T, SEE_R, GRAB_R, LIFT, TAP, HEAVY_T, ESCAPE_T, HP, BONK_V, STUN, NEST_R, FEED_GAP, PREY, LEVELS, level, segDist, clearance, pathTo, sight, start, step, stars, foodLeft, vmaxOf, makeAutopilot, simulate, TARSIER, angDiff, turnHead, inSight, CAPY, capySeen, capyCanBreathe, capyCanSee, OKAPI, zoneAt, okapiSeen, okapiCall };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CanopyModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
