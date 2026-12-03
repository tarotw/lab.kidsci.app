'use strict';
// 史前海洋霸主的規則和數字：輪流當滄龍、巨齒鯊、梅爾維爾鯨去獵食（史前海洋霸主），
// 再挖出化石、認出牙齒的主人、比一比誰比較大（牙齒偵探）。純函式＋可重現的亂數，可以用 node 測，畫面在 seamonster.js。
(function (root) {
  // ---------- 史前海洋霸主 ----------
  // 單位是「遊戲格」和秒，不是公尺：速度、肚子、空氣都是遊戲的設定，只保留每一隻海怪身體構造帶來的「規則」。
  const H = 420;           // 海有多深：y=0 是海面，往下是正的
  const SURFACE = 18;      // 嘴巴離海面這麼近就能換氣
  // 三隻海怪。drain：肚子每秒變空多少；sprintCost：衝刺時每秒再多用多少；air：憋氣幾秒（0 ＝ 用鰓呼吸，不用換氣）
  // grip：咬到滑溜的獵物不會讓牠跑掉（滄龍上顎的第二排牙＝翼骨齒）；sonar：會用聲納（回聲定位）
  const SPECIES = {
    mosa: { len: 124, cruise: 95, sprint: 205, drain: 1 / 80, sprintCost: 1 / 30, air: 20, grip: true, sonar: false, mouth: 20 },
    meg: { len: 124, cruise: 112, sprint: 220, drain: 1 / 26, sprintCost: 1 / 10, air: 0, grip: false, sonar: false, mouth: 22 },
    livy: { len: 132, cruise: 100, sprint: 195, drain: 1 / 36, sprintCost: 1 / 16, air: 26, grip: false, sonar: true, mouth: 22 },
  };
  // 獵物。gain：吃到肚子多滿；sight：多遠看得到你；slip：滑溜溜，咬到會有一半的機會溜走（除非有翼骨齒）
  const PREY = {
    fish: { r: 11, speed: 55, flee: 150, sight: 125, gain: 0.1, slip: true, ymin: 50, ymax: 340, respawn: 1.4 },
    ammonite: { r: 13, speed: 20, flee: 30, sight: 0, gain: 0.12, slip: false, ymin: 230, ymax: 380, respawn: 1.6 },
    squid: { r: 12, speed: 42, flee: 170, sight: 115, gain: 0.12, slip: true, ymin: 140, ymax: 340, respawn: 1.6 },
    whale: { r: 34, speed: 34, flee: 200, sight: 215, gain: 0.42, slip: false, ymin: 45, ymax: 165, respawn: 3.5 },
  };
  // 對手（不會攻擊你，只會跟你搶食物）
  const RIVALS = {
    meg: { len: 116, speed: 85, eats: ['whale'] },
    white: { len: 70, speed: 78, eats: ['fish'] },
    orca: { len: 80, speed: 80, eats: ['whale'] },
  };
  // goal：eat 吃到幾隻、whales 吃到幾隻鯨魚、survive 撐過幾秒；start：一開始肚子有多滿；par：幾秒內過關拿三顆、兩顆星
  const LEVELS = [
    { id: 'cretaceous', sp: 'mosa', prey: { fish: 3, ammonite: 2, squid: 2 }, start: 0.8, calm: 0.5, goal: { eat: 6 }, par: [35, 60] },
    { id: 'miocene', sp: 'meg', prey: { fish: 3, whale: 2 }, start: 0.55, cones: true, goal: { whales: 2 }, par: [22, 40] },
    { id: 'night', sp: 'livy', prey: { whale: 2, fish: 2 }, start: 0.6, dark: true, goal: { whales: 2 }, par: [28, 50] },
    { id: 'rival', sp: 'livy', prey: { whale: 3, fish: 2 }, start: 0.6, rivals: ['meg'], stealMax: 3, goal: { whales: 2 }, par: [30, 50] },
    { id: 'cold', sp: 'meg', prey: { whale: 3, fish: 3 }, start: 0.9, rivals: ['white', 'orca'], cones: true, cold: 40, coldMult: 1.3, whaleWait: 2.5, goal: { survive: 25 } },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /** 可以重現的亂數（同一個種子 → 同一場遊戲），方便測試 */
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  function makePrey(w, kind, edge) {
    const P = PREY[kind], R = w.rand, lv = level(w.lv);
    let dir = R() < 0.5 ? -1 : 1, x;
    let lo = -w.W + 30, hi = w.W - 30;
    if (kind === 'whale' && lv.cold !== undefined) lo = lv.cold + 40;                 // 冷海：鯨魚都跑到冷的那一邊（往極地）
    if (kind === 'fish' && lv.cold !== undefined) hi = lv.cold - 30;
    if (edge) { x = dir > 0 ? -w.W - 40 : w.W + 40; if (lv.cold !== undefined && kind === 'whale') { x = w.W + 40; dir = -1; } }
    else {
      // 一開始不要放在你嘴巴前面：至少隔 230 格（鯨魚再遠一點）
      const gap = kind === 'whale' ? 300 : 230;
      for (let k = 0; k < 12; k++) { x = lo + R() * (hi - lo); if (Math.abs(x - w.p.x) >= gap) break; }
      if (Math.abs(x - w.p.x) < gap) x = hi - R() * 40;
    }
    const y = P.ymin + R() * (P.ymax - P.ymin);
    return { id: ++w.uid, kind, x, y, y0: y, dir, v: P.speed, alert: 0, reveal: 0, ph: R() * 6.28, wait: 0, slipT: 0 };
  }
  /** 開始一關。opts.W：海的一半寬（窄螢幕用小一點），opts.seed：亂數種子 */
  function createWorld(i, opts = {}) {
    const lv = level(i), S = SPECIES[lv.sp], W = opts.W || 400;
    const w = { lv: i, W, t: 0, uid: 0, rand: rng(opts.seed ?? 1),
      p: { x: -W + 110, y: 210, vx: 0, vy: 0, face: 1, energy: lv.start, air: 1, sprint: false, cd: 0, sonarCd: 0, eaten: 0, whales: 0, slips: 0, sprintT: 0 },
      prey: [], rivals: [], pings: [], queue: [], stolen: 0, result: null, events: [] };
    for (const [kind, n] of Object.entries(lv.prey)) for (let k = 0; k < n; k++) w.prey.push(makePrey(w, kind, false));
    (lv.rivals || []).forEach((kind, k) => w.rivals.push({ kind, x: W - 80 - k * 60, y: 120 + k * 120, vx: 0, vy: 0, face: -1, rest: 1.5 + k, eaten: 0, target: null }));
    return w;
  }
  const mouthOf = (w) => { const p = w.p, S = SPECIES[level(w.lv).sp]; return { x: p.x + p.face * S.len * 0.46, y: p.y + 4 }; };
  /** 獵物看得到你嗎？你在牠後面、或在牠下面的暗水裡（往下看是黑黑的），牠就看不到 */
  function spots(w, q) {
    const P = PREY[q.kind], lv = level(w.lv), p = w.p;
    if (!P.sight) return false;
    const d = Math.hypot(p.x - q.x, p.y - q.y), range = P.sight * (lv.dark ? 0.5 : 1) * (lv.calm || 1);
    if (d > range) return false;
    const behind = (p.x - q.x) * q.dir < -12;
    const below = p.y - q.y > 45;
    return !(behind || below);
  }
  /** 往前算 dt 秒。input：{ tx, ty }（要游去哪裡，沒有就慢慢停）、sprint（衝刺）、ping（放聲納）。會改 w，回傳這一步發生的事件。 */
  function step(w, input, dt) {
    const ev = []; if (w.result) return ev;
    const lv = level(w.lv), S = SPECIES[lv.sp], p = w.p, R = w.rand;
    w.t += dt; p.cd = Math.max(0, p.cd - dt); p.sonarCd = Math.max(0, p.sonarCd - dt);
    // 游泳：往目標點游，衝刺比較快但很耗肚子
    p.sprint = !!input.sprint;
    if (p.sprint) p.sprintT += dt;
    const top = p.sprint ? S.sprint : S.cruise;
    let dvx = 0, dvy = 0;
    if (input.tx !== undefined && input.tx !== null) {
      const dx = input.tx - p.x, dy = input.ty - p.y, d = Math.hypot(dx, dy);
      if (d > 4) { const k = top * Math.min(1, d / 50); dvx = (dx / d) * k; dvy = (dy / d) * k; }
    }
    const acc = Math.min(1, dt * (p.sprint ? 4.5 : 3));
    p.vx += (dvx - p.vx) * acc; p.vy += (dvy - p.vy) * acc;
    p.x = clamp(p.x + p.vx * dt, -w.W + 30, w.W - 30); p.y = clamp(p.y + p.vy * dt, 4, H - 14);
    if (Math.abs(p.vx) > 10) p.face = Math.sign(p.vx);
    // 肚子：一直在用；巨齒鯊是「溫血」的，用得特別快；冷海裡要保暖，用得更快
    const cold = lv.cold !== undefined && p.x > lv.cold;
    p.energy -= (S.drain * (cold ? lv.coldMult : 1) + (p.sprint ? S.sprintCost : 0)) * dt;
    // 空氣：滄龍和梅爾維爾鯨用肺呼吸，要到海面換氣；巨齒鯊用鰓，不用換氣
    if (S.air) {
      if (p.y < SURFACE) { if (p.air < 0.97) { if (!p.atTop) ev.push({ type: 'breathe' }); p.atTop = true; } p.air = Math.min(1, p.air + dt * 0.75); }
      else { p.atTop = false; p.air -= dt / S.air; }
    }
    // 聲納：放出一圈聲音，碰到獵物會反彈回來，讓你「聽見」牠在哪裡
    if (input.ping && S.sonar && p.sonarCd <= 0) { p.sonarCd = 1.1; w.pings.push({ x: p.x + p.face * S.len * 0.4, y: p.y, r: 0, hit: [] }); ev.push({ type: 'ping' }); }
    for (let k = w.pings.length - 1; k >= 0; k--) {
      const g = w.pings[k]; g.r += 430 * dt;
      for (const q of w.prey) if (!g.hit.includes(q.id) && Math.hypot(q.x - g.x, q.y - g.y) < g.r) { g.hit.push(q.id); q.reveal = 3.6; ev.push({ type: 'echo', x: q.x, y: q.y, kind: q.kind }); }
      if (g.r > 2 * w.W) w.pings.splice(k, 1);
    }
    // 獵物游來游去，看到你就逃
    const m = mouthOf(w);
    for (let k = w.prey.length - 1; k >= 0; k--) {
      const q = w.prey[k], P = PREY[q.kind];
      q.reveal = Math.max(0, q.reveal - dt); q.slipT = Math.max(0, q.slipT - dt); q.ph += dt;
      if (q.alert <= 0 && spots(w, q)) { q.alert = 2.4; ev.push({ type: 'spotted', id: q.id, kind: q.kind, x: q.x, y: q.y }); }
      // 已經被發現了：你還在附近，牠就一直逃（從後面追也沒用）
      else if (q.alert > 0 && q.alert < 1.2 && Math.hypot(p.x - q.x, p.y - q.y) < P.sight * 0.7) q.alert = 1.2;
      if (q.alert > 0) {
        q.alert -= dt; const away = Math.sign(q.x - p.x) || q.dir; q.dir = away; q.v += (P.flee - q.v) * Math.min(1, dt * 3);
        q.y = clamp(q.y + Math.sign(q.y - p.y) * P.flee * 0.35 * dt, P.ymin - 20, P.ymax + 30);
      } else { q.v += (P.speed - q.v) * Math.min(1, dt * 1.5); q.y += (q.y0 + Math.sin(q.ph * 0.9) * 14 - q.y) * Math.min(1, dt); }
      q.x += q.dir * q.v * dt;
      // 冷海的鯨魚待在冷的那一邊
      if (q.kind === 'whale' && lv.cold !== undefined && q.x < lv.cold + 20 && q.dir < 0 && q.alert <= 0) q.dir = 1;
      if (q.kind === 'fish' && lv.cold !== undefined && q.x > lv.cold - 10 && q.dir > 0 && q.alert <= 0) q.dir = -1;
      if (Math.abs(q.x) > w.W + 60) { w.prey.splice(k, 1); w.queue.push({ kind: q.kind, t: 0.6 }); continue; }
      // 咬到了嗎？
      if (p.cd <= 0 && q.slipT <= 0 && Math.hypot(m.x - q.x, m.y - q.y) < P.r + S.mouth) {
        p.cd = 0.45;
        if (P.slip && !S.grip && R() < 0.5) { q.alert = 2.4; q.slipT = 0.8; p.slips++; ev.push({ type: 'slip', kind: q.kind, x: q.x, y: q.y }); continue; }
        p.energy = Math.min(1, p.energy + P.gain); p.eaten++; if (q.kind === 'whale') p.whales++;
        ev.push({ type: 'eat', kind: q.kind, x: q.x, y: q.y, gain: P.gain, grip: S.grip && P.slip });
        w.prey.splice(k, 1); w.queue.push({ kind: q.kind, t: q.kind === 'whale' && lv.whaleWait ? lv.whaleWait : P.respawn });
      }
    }
    // 對手：游向最近的食物，先到先吃
    for (const r of w.rivals) {
      const Rv = RIVALS[r.kind];
      if (r.rest > 0) { r.rest -= dt; r.vx *= 1 - Math.min(1, dt * 2); r.vy *= 1 - Math.min(1, dt * 2); }
      else {
        let best = null, bd = Infinity;
        for (const q of w.prey) if (Rv.eats.includes(q.kind)) { const d = Math.hypot(q.x - r.x, q.y - r.y) * (q.kind === 'whale' ? 0.6 : 1); if (d < bd) { bd = d; best = q; } }
        if (best) {
          const tx = best.x - Math.sign(best.x - r.x || 1) * Rv.len * 0.4, dx = tx - r.x, dy = best.y - r.y, d = Math.hypot(dx, dy) || 1;
          r.vx += ((dx / d) * Rv.speed - r.vx) * Math.min(1, dt * 2.5); r.vy += ((dy / d) * Rv.speed - r.vy) * Math.min(1, dt * 2.5);
          const mx = r.x + r.face * Rv.len * 0.45;
          if (Math.hypot(mx - best.x, r.y - best.y) < PREY[best.kind].r + 16) {
            w.prey.splice(w.prey.indexOf(best), 1); w.queue.push({ kind: best.kind, t: best.kind === 'whale' && lv.whaleWait ? lv.whaleWait : PREY[best.kind].respawn });
            r.eaten++; r.rest = best.kind === 'whale' ? 6 : 2.5; if (best.kind === 'whale') w.stolen++;
            ev.push({ type: 'stolen', by: r.kind, kind: best.kind, x: best.x, y: best.y });
          }
        } else { r.vx *= 1 - Math.min(1, dt); r.vy *= 1 - Math.min(1, dt); }
      }
      r.x = clamp(r.x + r.vx * dt, -w.W + 20, w.W - 20); r.y = clamp(r.y + r.vy * dt, 30, H - 20);
      if (Math.abs(r.vx) > 8) r.face = Math.sign(r.vx);
      // 不要疊在一起：輕輕推開
      const dx = r.x - p.x, dy = r.y - p.y, d = Math.hypot(dx, dy), min = (S.len + Rv.len) * 0.32;
      if (d < min && d > 0.01) { const push = (min - d) * 0.5; r.x += (dx / d) * push; r.y += (dy / d) * push; p.x -= (dx / d) * push * 0.5; p.y -= (dy / d) * push * 0.5; }
    }
    // 新的獵物游進來
    for (let k = w.queue.length - 1; k >= 0; k--) { const e = w.queue[k]; e.t -= dt; if (e.t <= 0) { w.queue.splice(k, 1); w.prey.push(makePrey(w, e.kind, true)); } }
    // 結果
    const g = lv.goal;
    if ((g.eat && p.eaten >= g.eat) || (g.whales && p.whales >= g.whales) || (g.survive && w.t >= g.survive && p.energy > 0)) w.result = 'ok';
    else if (S.air && p.air <= 0) w.result = 'air';
    else if (p.energy <= 0) w.result = cold ? 'cold' : 'hungry';
    else if (lv.stealMax && w.stolen >= lv.stealMax) w.result = 'stolen';
    if (w.result) ev.push({ type: 'end', result: w.result });
    w.events = ev;
    return ev;
  }
  /** 目標完成了多少：{ n, of } */
  function progress(w) {
    const g = level(w.lv).goal, p = w.p;
    if (g.eat) return { n: p.eaten, of: g.eat };
    if (g.whales) return { n: p.whales, of: g.whales };
    return { n: Math.min(g.survive, Math.floor(w.t)), of: g.survive };
  }
  /** 星星（遊戲的設定）：越快過關越多顆；「撐過冬天」那一關看最後肚子還剩多少 */
  function stars(i, t, energy = 0) {
    const l = level(i);
    if (l.goal.survive) return energy >= 0.4 ? 3 : energy >= 0.2 ? 2 : 1;
    const [a, b] = l.par; return t <= a ? 3 : t <= b ? 2 : 1;
  }

  /** 隊長示範：先看要不要換氣，再挑最值得的獵物，從牠的後面、下面偷偷靠近，近了才衝刺。 */
  function autopilot(w) {
    const lv = level(w.lv), S = SPECIES[lv.sp], p = w.p;
    const out = { tx: p.x + p.face * 60, ty: p.y, sprint: false, ping: false };
    if (S.air && (p.air < 0.32 || (p.atTop && p.air < 0.95))) { out.tx = p.x + p.face * 40; out.ty = 0; out.sprint = p.air < 0.16; return out; }
    const seen = (q) => !lv.dark || q.reveal > 0 || Math.hypot(q.x - p.x, q.y - p.y) < 80;
    let best = null, bs = -Infinity;
    for (const q of w.prey) {
      if (!seen(q) || Math.abs(q.x) > w.W - 20) continue;
      const P = PREY[q.kind], d = Math.hypot(q.x - p.x, q.y - p.y);
      let v = P.gain / (d + 60);
      if (P.slip && !S.grip) v *= 0.2;
      if (lv.cold !== undefined && q.x > lv.cold && q.kind !== 'whale') v *= 0.5;
      if (q.alert > 0 && q.kind !== 'whale') v *= 0.5;
      if (v > bs) { bs = v; best = q; }
    }
    if (S.sonar && lv.dark && (!best || best.reveal < 0.6)) out.ping = true;
    if (!best) { out.tx = 0; out.ty = 140; return out; }
    const d = Math.hypot(best.x - p.x, best.y - p.y);
    const P = PREY[best.kind];
    const aimX = best.x + best.dir * best.v * 0.35 - p.face * S.len * 0.4;
    if (P.sight && best.alert <= 0 && d > 120) {
      // 繞到牠的後面、下面
      out.tx = best.x - best.dir * 90; out.ty = Math.min(H - 20, best.y + 70);
      if (Math.hypot(out.tx - p.x, out.ty - p.y) < 40) { out.tx = aimX; out.ty = best.y; }
    } else { out.tx = aimX; out.ty = best.y; }
    out.sprint = (d < 150 && best.alert <= 0) || (best.alert > 0 && d < 110);
    if (lv.sp === 'meg' && p.energy < 0.2 && d > 200) out.sprint = false;
    return out;
  }
  /** 從頭到尾跑一次：policy(w) 回傳 input。回傳結果和用了幾秒。 */
  function simulate(i, policy, opts = {}) {
    const w = createWorld(i, opts), dt = 1 / 60;
    for (let k = 0; k < 60 * 240 && !w.result; k++) step(w, policy(w), dt);
    return { result: w.result || 'timeout', t: w.t, w };
  }

  // ---------- 牙齒偵探（數字都查證過，範圍用公尺／公分） ----------
  // 身長：各研究估計差很多，用範圍表示
  const SIZES = [
    { id: 'kid', len: [1.2, 1.2] },        // 小朋友（示意）
    { id: 'bus', len: [12, 12] },          // 大型校車大約 12 公尺（示意）
    { id: 'mosa', len: [12, 17] },         // 滄龍（霍夫曼滄龍）：最長的估計大約 17 公尺，也有研究認為比較短
    { id: 'livy', len: [13.5, 17.5] },     // 梅爾維爾鯨：大約 13.5–17.5 公尺
    { id: 'meg', len: [15, 20], max: 24.3 }, // 巨齒鯊：常見估計 15–20 公尺；2025 年的研究說最長可能到 24 公尺左右
  ];
  // 牙齒長度（公分）：梅爾維爾鯨超過 36 公分，是已知最大的「咬東西用的牙齒」（不算象牙那種長牙）；巨齒鯊大多 10–13 公分，最大大約 18 公分
  const TEETH = { livy: 36, meg: 18, hand: 18 };
  const FOSSILS = [
    { id: 'megtooth', owner: 'meg', x: -0.55, y: 0.35, w: 0.2, h: 0.26 },
    { id: 'livytooth', owner: 'livy', x: 0.05, y: 0.62, w: 0.34, h: 0.16 },
    { id: 'mosajaw', owner: 'mosa', x: 0.55, y: 0.3, w: 0.32, h: 0.17 },
    { id: 'vert', owner: 'meg', x: -0.3, y: 0.78, w: 0.14, h: 0.14 },
  ];
  const OWNERS = ['mosa', 'meg', 'livy'];
  /** 刷沙子：grid 是 cols×rows 的 0/1（1 ＝ 還有沙），在 (u,v)（0–1）刷掉半徑 rad 的沙，回傳刷掉幾格 */
  function brush(grid, cols, rows, u, v, rad) {
    let n = 0;
    const c0 = Math.max(0, Math.floor((u - rad) * cols)), c1 = Math.min(cols - 1, Math.ceil((u + rad) * cols));
    const r0 = Math.max(0, Math.floor((v - rad) * rows)), r1 = Math.min(rows - 1, Math.ceil((v + rad) * rows));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const cu = (c + 0.5) / cols, cv = (r + 0.5) / rows;
      if (grid[r * cols + c] && Math.hypot(cu - u, (cv - v) * rows / cols) <= rad) { grid[r * cols + c] = 0; n++; }
    }
    return n;
  }
  /** 這件化石露出來多少（0–1）。化石的位置：x 從 -1 到 1、y 從 0 到 1 */
  function uncovered(grid, cols, rows, f) {
    let tot = 0, clear = 0;
    const u0 = (f.x + 1) / 2 - f.w / 2, u1 = (f.x + 1) / 2 + f.w / 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const u = (c + 0.5) / cols, v = (r + 0.5) / rows;
      if (u >= u0 && u <= u1 && v >= f.y - f.h / 2 && v <= f.y + f.h / 2) { tot++; if (!grid[r * cols + c]) clear++; }
    }
    return tot ? clear / tot : 0;
  }
  const FOUND_AT = 0.6;

  // ---------- 紀錄卡（年代都查證過） ----------
  const RECORDS = [
    { id: 'mosa', when: ['6600 萬年前', '66 million years ago'] },     // 小行星撞地球，滄龍和恐龍一起消失
    { id: 'meg', when: ['2023 年', '2023'] },                          // 牙齒化學證據：巨齒鯊的體溫比海水高大約 7°C
    { id: 'livy', when: ['2010 年', '2010'] },                         // 在祕魯找到、以《白鯨記》作者梅爾維爾命名
    { id: 'cold', when: ['約 360 萬年前', 'About 3.6 million years ago'] }, // 巨齒鯊消失
    { id: 'tooth', when: ['化石', 'Fossils'] },                        // 軟骨不會變成化石，只剩牙齒和少數脊椎
    { id: 'trench', when: ['迷思', 'Myth'] },                          // 馬里亞納海溝裡沒有巨齒鯊
  ];

  const api = { H, SURFACE, SPECIES, PREY, RIVALS, LEVELS, level, rng, createWorld, step, spots, mouthOf, progress, stars, autopilot, simulate, SIZES, TEETH, FOSSILS, OWNERS, brush, uncovered, FOUND_AT, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SeamonsterModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
