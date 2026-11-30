'use strict';
// 靜電英雄的規則和數字：用頭髮摩擦氣球、帶電的氣球吸紙片、讓水流轉彎、同性相斥推氣球、琥珀吸稻草（靜電氣球），
// 再當雷雨守護者：雲裡的冰晶和霰碰撞分出正負電，電越積越多就打閃電，用避雷針保護房子（雷雨守護者）。
// 純函式，可以用 node 測，畫面在 zapstorm.js。座標是「遊戲格」，往右 x 變大、往下 y 變大（跟畫布一樣）。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hyp = (x, y) => Math.sqrt(x * x + y * y);
  const copy = (o) => JSON.parse(JSON.stringify(o));

  // ---------- 靜電氣球 ----------
  // 電荷是遊戲的單位（0–100），不是庫侖。
  const SPARK_Q = 60;      // 電荷超過這裡，靠近金屬就會「啪」一聲跳火花
  const OVER_Q = 100;      // 擠到 100：電子多到直接跳到你手上，失敗
  const SPARK_PER_Q = 2.6; // 超過 SPARK_Q 之後，每多 1 單位電荷，火花能跳過的空氣多 2.6 格
  const BR = 34;           // 氣球半徑
  const SPEED = 600;       // 氣球跟著手指移動，最快每秒幾格
  const FLOOR = 196;
  const LEVELS = [
    { id: 'paper', tool: 'balloon', time: 30, leak: 0.03, gain: 0.05, need: 25, reach: 46, cost: 3,
      rub: { x: -290, y: -60, rx: 72, ry: 62 }, start: { x: -150, y: -60 },
      metals: [{ id: 'lamp', x: 330, y: 52, r: 24 }],
      bits: [[-40, 168], [30, 172], [90, 166], [150, 171], [215, 168], [282, 170]] },
    { id: 'water', tool: 'balloon', time: 30, leak: 0.09, gain: 0.05, need: 25,
      rub: { x: -290, y: -60, rx: 72, ry: 62 }, start: { x: -150, y: -60 },
      kw: 300000, faucet: { x: 220, y: -150, vy: 110 }, pot: { x: 90, y: 128, w: 78 }, sinkY: 190, fill: 34,
      metals: [{ id: 'tap', x: 238, y: -168, r: 30 }] },
    { id: 'repel', tool: 'balloon', time: 35, leak: 0.04, gain: 0.05, need: 25,
      rub: { x: -290, y: -60, rx: 72, ry: 62 }, start: { x: -150, y: -40 },
      pend: { px: 90, py: -250, L: 300, r: 32, q2: 45, k: 1700, g: 620, damp: 0.35 }, bell: 0.5, cactus: -0.5, rings: 3,
      metals: [{ id: 'bell', x: 90 + 300 * Math.sin(0.5) + 46, y: -250 + 300 * Math.cos(0.5) - 30, r: 22 }] },
    { id: 'amber', tool: 'amber', time: 45, leak: 0.15, gain: 0.034, need: 28, reach: 40, hold: 18,
      rub: { x: -240, y: 128, rx: 86, ry: 50 }, start: { x: -130, y: -40 },
      straws: [[-90, 98], [-50, 100], [-10, 97]], basket: { x: 300, y: 150, w: 96 },
      metals: [{ id: 'lamp', x: 120, y: 52, r: 30 }] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const sparkR = (q) => Math.max(0, q - SPARK_Q) * SPARK_PER_Q;
  const reachOf = (q, need, r0) => (q >= need ? r0 * Math.sqrt(q / need) : 0);
  const inRub = (lv, x, y) => ((x - lv.rub.x) / lv.rub.rx) ** 2 + ((y - lv.rub.y) / lv.rub.ry) ** 2 <= 1;
  function pendPos(p, th) { return { x: p.px + p.L * Math.sin(th), y: p.py + p.L * Math.cos(th) }; }

  function start(i) {
    const lv = level(i);
    const s = { x: lv.start.x, y: lv.start.y, q: 0, t: 0, left: lv.time, rubbed: 0, result: null, wet: 0, got: 0 };
    if (lv.bits) s.bits = lv.bits.map(([x, y]) => ({ x, y, on: false }));
    if (lv.faucet) s.fill = 0;
    if (lv.pend) { s.th = 0; s.om = 0; s.rings = 0; s.cool = 0; }
    if (lv.straws) s.straws = lv.straws.map(([x, y]) => ({ x, y, home: [x, y], st: 'rest', vy: 0 }));
    return s;
  }

  /** 水流：從水龍頭往下掉，水分子被帶電的氣球吸過去。回傳路徑上的點、落點、碰到氣球沒有。 */
  const KW = 160000;
  function stream(lv, q, bx, by) {
    const f = lv.faucet, pts = [];
    let x = f.x, y = f.y, vx = 0, vy = f.vy, touch = false, land = null;
    const dt = 1 / 120;
    for (let k = 0; k < 400; k++) {
      pts.push([x, y]);
      const dx = bx - x, dy = by - y, d = Math.max(BR, hyp(dx, dy));
      if (hyp(dx, dy) < BR + 3) touch = true;
      const a = lv.kw * q / (d * d + 3600);
      vx += a * dx / d * dt; vy += 900 * dt + a * dy / d * dt * 0.3;
      const nx = x + vx * dt, ny = y + vy * dt;
      if (land === null && y < lv.pot.y && ny >= lv.pot.y) land = x + (nx - x) * (lv.pot.y - y) / (ny - y);
      x = nx; y = ny;
      if (y >= lv.sinkY) { pts.push([x, y]); break; }
    }
    const inPot = land !== null && Math.abs(land - lv.pot.x) <= lv.pot.w / 2 - 6;
    return { pts, land, inPot, touch };
  }

  /** 往前算 dt 秒。inp：{x, y} 手指想把氣球拉到哪裡。回傳 {s, ev}：新的狀態和這一步發生的事。 */
  function step(s0, inp, dt, lv) {
    const s = copy(s0), ev = [];
    if (s.result) return { s, ev };
    s.t += dt; s.left = Math.max(0, lv.time - s.t);
    // 氣球跟著手指走
    let tx = clamp(inp.x, -400, 400), ty = clamp(inp.y, -240, FLOOR - BR);
    const dx = tx - s.x, dy = ty - s.y, d = hyp(dx, dy), m = Math.min(d, SPEED * dt);
    const ox = s.x, oy = s.y;
    if (d > 0.01) { s.x += dx / d * m; s.y += dy / d * m; }
    // 同性相斥那關：不能穿過掛著的氣球
    if (lv.pend) {
      const h = pendPos(lv.pend, s.th), ex = s.x - h.x, ey = s.y - h.y, e = hyp(ex, ey), min = BR + lv.pend.r;
      if (e < min) { const k = e > 0.01 ? min / e : 1; s.x = h.x + (e > 0.01 ? ex : -1) * k; s.y = h.y + (e > 0.01 ? ey : 0) * k; }
    }
    const moved = hyp(s.x - ox, s.y - oy);
    // 摩擦：在頭髮（或貓毛）上來回移動，電子跑到氣球上
    if (inRub(lv, s.x, s.y) && moved > 0) { s.q += lv.gain * moved; s.rubbed += moved; }
    // 慢慢漏電（空氣越潮濕漏越快）
    s.q = Math.max(0, s.q - s.q * lv.leak * dt);
    if (s.q >= OVER_Q) { s.q = OVER_Q; s.result = 'over'; ev.push('zap'); return { s, ev }; }
    // 靠近金屬、電荷太多：火花
    for (const mt of lv.metals) {
      const gap = hyp(s.x - mt.x, s.y - mt.y) - BR - mt.r;
      if (s.q > SPARK_Q && gap < sparkR(s.q)) { s.result = 'zap'; s.zapAt = mt.id; ev.push('zap'); return { s, ev }; }
    }
    // ---- 各關的目標 ----
    if (lv.bits) {
      const r = reachOf(s.q, lv.need, lv.reach);
      for (const b of s.bits) {
        if (b.on) continue;
        if (r > 0 && hyp(b.x - s.x, b.y - s.y) - BR <= r) { b.on = true; s.got++; s.q = Math.max(0, s.q - lv.cost); ev.push('lift'); }
      }
      if (s.got >= s.bits.length) { s.result = 'ok'; ev.push('win'); }
    }
    if (lv.faucet) {
      const w = stream(lv, s.q, s.x, s.y);
      if (w.touch && s.q > 0) { s.q = 0; s.wet++; ev.push('wet'); }
      else if (w.inPot) { s.fill = Math.min(100, s.fill + lv.fill * dt); ev.push('fill'); }
      if (s.fill >= 100) { s.result = 'ok'; ev.push('win'); }
    }
    if (lv.pend) {
      const p = lv.pend, h = pendPos(p, s.th);
      let ex = h.x - s.x, ey = h.y - s.y; const e = Math.max(BR + p.r, hyp(ex, ey)); ex /= e; ey /= e;
      const F = s.q > 0 ? p.k * s.q * p.q2 / (e * e) : 0;   // 同性相斥：把掛著的氣球推開
      const tang = F * (ex * Math.cos(s.th) - ey * Math.sin(s.th));
      s.om += (tang / p.L - (p.g / p.L) * Math.sin(s.th) - p.damp * s.om) * dt;
      s.th += s.om * dt; s.cool = Math.max(0, s.cool - dt);
      if (s.th >= lv.bell) { s.th = lv.bell; if (s.om > 0) { if (s.cool <= 0 && s.om > 0.25) { s.rings++; s.cool = 0.6; ev.push('ring'); } s.om = -s.om * 0.55; } }
      if (s.th <= lv.cactus) { s.result = 'pop'; ev.push('pop'); return { s, ev }; }
      if (s.rings >= lv.rings) { s.result = 'ok'; ev.push('win'); }
    }
    if (lv.straws) {
      const r = reachOf(s.q, lv.need, lv.reach);
      const carried = s.straws.filter((w) => w.st === 'held');
      for (const w of s.straws) {
        if (w.st === 'rest' && r > 0 && carried.length < 1 && hyp(w.x - s.x, w.y - s.y) - BR <= r) { w.st = 'held'; ev.push('lift'); carried.push(w); }
        if (w.st === 'held') {
          w.x = s.x; w.y = s.y + BR + 4;
          if (s.q < lv.hold) { w.st = 'fall'; w.vy = 0; ev.push('drop'); }
          else if (Math.abs(w.x - lv.basket.x) <= lv.basket.w / 2 - 8 && w.y >= lv.basket.y - 40) { w.st = 'in'; s.got++; ev.push('deliver'); }
        }
        if (w.st === 'fall') {
          w.vy = Math.min(w.vy + 260 * dt, 110); w.y += w.vy * dt;   // 稻草很輕，慢慢飄下來
          const inB = Math.abs(w.x - lv.basket.x) <= lv.basket.w / 2 - 8;
          if (inB && w.y >= lv.basket.y - 10) { w.st = 'in'; s.got++; ev.push('deliver'); }
          else if (w.y >= FLOOR - 4) { w.y = FLOOR - 4; w.st = 'rest'; }
        }
      }
      if (s.got >= s.straws.length) { s.result = 'ok'; ev.push('win'); }
    }
    if (!s.result && s.left <= 0) { s.result = 'time'; ev.push('time'); }
    return { s, ev };
  }
  /** 星星：剩下的時間越多越好（遊戲的設定）。 */
  const stars = (s, lv) => (s.result !== 'ok' ? 0 : s.left >= lv.time * 0.45 ? 3 : s.left >= lv.time * 0.2 ? 2 : 1);

  /** 隊長示範：電不夠就去摩擦，夠了就去做任務，不靠近金屬。回傳手指要放的位置。 */
  function autopilot(s, lv) {
    const rubAt = () => ({ x: lv.rub.x + Math.sin(s.t * 13) * lv.rub.rx * 0.75, y: lv.rub.y + Math.cos(s.t * 7) * lv.rub.ry * 0.3 });
    const want = lv.id === 'amber' ? 52 : lv.id === 'repel' ? 50 : 40;
    s._rub = s._rub && s.q < want ? true : s.q < (lv.id === 'amber' ? lv.need + 4 : lv.need + 3);
    if (lv.id === 'amber' && s.straws.some((w) => w.st === 'held')) s._rub = false;
    if (s._rub) return rubAt();
    if (lv.bits) {
      const b = s.bits.filter((k) => !k.on).sort((a, c) => hyp(a.x - s.x, a.y - s.y) - hyp(c.x - s.x, c.y - s.y))[0];
      return b ? { x: b.x, y: b.y - BR - reachOf(s.q, lv.need, lv.reach) * 0.5 } : { x: s.x, y: s.y };
    }
    if (lv.faucet) {
      let best = null;
      for (let y = -40; y <= 120; y += 20) for (let x = lv.faucet.x - 200; x <= lv.faucet.x - 40; x += 10) {
        const w = stream(lv, s.q, x, y); if (w.touch || !w.inPot) continue;
        const sc = -Math.abs(w.land - lv.pot.x) - hyp(x - s.x, y - s.y) * 0.05;
        if (!best || sc > best.sc) best = { x, y, sc };
      }
      return best ? { x: best.x, y: best.y } : { x: lv.faucet.x - 90, y: -40 };
    }
    if (lv.pend) {
      const h = pendPos(lv.pend, s.th);
      // 從左邊推；它盪回來的時候退開一點
      const off = s.th > lv.bell - 0.06 || s.om < -0.05 ? BR + lv.pend.r + 60 : BR + lv.pend.r + 4;
      return { x: h.x - off, y: h.y + 6 };
    }
    if (lv.straws) {
      const held = s.straws.find((w) => w.st === 'held');
      if (held) {
        const m = lv.metals[0];
        if (s.x < m.x + 70) return { x: m.x + 80, y: m.y - m.r - BR - sparkR(s.q) - 50 };
        return { x: lv.basket.x, y: lv.basket.y - BR - 20 };
      }
      const w = s.straws.filter((k) => k.st === 'rest').sort((a, c) => hyp(a.x - s.x, a.y - s.y) - hyp(c.x - s.x, c.y - s.y))[0];
      return w ? { x: w.x, y: w.y - BR - 10 } : { x: s.x, y: s.y };
    }
    return { x: s.x, y: s.y };
  }
  /** 從頭到尾跑一次：policy(s, lv) 回傳 {x, y}。 */
  function simulate(i, policy = autopilot, dt = 1 / 60) {
    const lv = level(i);
    let s = start(i);
    for (let k = 0; k < 60 * 70 && !s.result; k++) { const inp = policy(s, lv); const _r = s._rub; s = step(s, inp, dt, lv).s; s._rub = _r; }
    return s;
  }

  // ---------- 雷雨守護者 ----------
  const GROUND = 196;
  const ROD_H = 44;        // 避雷針比屋頂高出多少
  const RANGE = 190;       // 閃電只會打在雲底下這個範圍裡
  const SLOPE = 0.55;      // 離雲中心越遠越不容易被打（每遠 1 格，像矮了 0.55 格）
  const LEADER_C = 72;     // 雲的電積到這裡，開始有向下探路的「先導」
  const STORM = [
    { id: 'one', rods: 1, strikes: 1, night: 0,
      clouds: [{ x: -60, vx: 0, rate: 15, c: 20, min: -320, max: 320 }],
      bld: [{ k: 'tree', x: -250, w: 62, h: 92 }, { k: 'house', x: -60, w: 120, h: 118 }, { k: 'shed', x: 150, w: 80, h: 64 }, { k: 'house', x: 290, w: 90, h: 88 }] },
    { id: 'drift', rods: 1, strikes: 3, night: 0,
      clouds: [{ x: -300, vx: 30, rate: 17, c: 0, min: -320, max: 320 }],
      bld: [{ k: 'house', x: -250, w: 100, h: 104 }, { k: 'tree', x: -130, w: 56, h: 84 }, { k: 'house', x: -10, w: 110, h: 128 }, { k: 'barn', x: 150, w: 100, h: 96 }, { k: 'house', x: 290, w: 86, h: 112 }] },
    { id: 'two', rods: 2, strikes: 4, night: 0.4,
      clouds: [{ x: -260, vx: 18, rate: 13, c: 10, min: -320, max: 60 }, { x: 260, vx: -16, rate: 11, c: 0, min: -40, max: 320 }],
      bld: [{ k: 'house', x: -300, w: 90, h: 96 }, { k: 'house', x: -180, w: 96, h: 120 }, { k: 'tree', x: -70, w: 54, h: 90 }, { k: 'tower', x: 30, w: 64, h: 186 }, { k: 'house', x: 150, w: 100, h: 110 }, { k: 'barn', x: 290, w: 96, h: 100 }] },
    { id: 'franklin', rods: 2, strikes: 5, night: 1, gusts: true,
      clouds: [{ x: 0, vx: 42, rate: 19, c: 0, min: -330, max: 330 }],
      bld: [{ k: 'house', x: -300, w: 84, h: 100 }, { k: 'church', x: -190, w: 90, h: 168 }, { k: 'franklin', x: -60, w: 104, h: 124 }, { k: 'tree', x: 40, w: 56, h: 96 }, { k: 'statehouse', x: 150, w: 120, h: 200 }, { k: 'house', x: 296, w: 84, h: 110 }] },
  ];
  const stormLevel = (i) => { const l = STORM[i]; if (!l) throw new RangeError('storm'); return l; };
  function stormStart(i) {
    const lv = stormLevel(i);
    return { t: 0, clouds: lv.clouds.map((c) => ({ ...c })), rods: [], hits: 0, rodHits: 0, log: [], result: null, burnt: -1, gust: 0 };
  }
  const isHouse = (b) => b.k !== 'tree';
  const topOf = (lv, s, i) => lv.bld[i].h + (s.rods.includes(i) ? ROD_H : 0);
  /** 雲在 cx 的時候，閃電會打哪裡：範圍內「最高、最靠近」的東西。回傳建築編號，-1 是空地。 */
  function strikeTarget(lv, s, cx) {
    let best = -1, bs = -Infinity;
    lv.bld.forEach((b, i) => {
      const dx = Math.abs(b.x - cx); if (dx > RANGE) return;
      const sc = topOf(lv, s, i) - SLOPE * dx;
      if (sc > bs) { bs = sc; best = i; }
    });
    return best;
  }
  /** 點一下屋頂：有避雷針就拿掉；沒有就放上去；手上沒有了，就把最早放的那根移過來。 */
  function toggleRod(s0, lv, i) {
    const s = copy(s0);
    if (!lv.bld[i] || lv.bld[i].k === 'tree' || s.result) return s;
    const at = s.rods.indexOf(i);
    if (at >= 0) s.rods.splice(at, 1);
    else { if (s.rods.length >= lv.rods) s.rods.shift(); s.rods.push(i); }
    return s;
  }
  /** 往前算 dt 秒：雲飄、電荷累積、打閃電。回傳 {s, ev}；ev 裡的 strike 會帶打到哪裡和結果。 */
  function stormStep(s0, dt, lv) {
    const s = copy(s0), ev = [];
    if (s.result) return { s, ev };
    s.t += dt;
    s.clouds.forEach((c, ci) => {
      let vx = c.vx;
      if (lv.gusts) vx *= 1 + 0.6 * Math.sin(s.t * 0.9 + ci);   // 一陣一陣的風
      c.x += vx * dt;
      if (c.x > c.max) { c.x = c.max; c.vx = -Math.abs(c.vx); }
      if (c.x < c.min) { c.x = c.min; c.vx = Math.abs(c.vx); }
      c.c += c.rate * dt;
      if (c.c >= 100 && !s.result) {
        const i = strikeTarget(lv, s, c.x);
        const res = i < 0 ? 'ground' : s.rods.includes(i) ? 'rod' : lv.bld[i].k === 'tree' ? 'tree' : 'fire';
        c.c = 0; s.hits++; if (res === 'rod') s.rodHits++;
        s.log.push(res); ev.push({ type: 'strike', cloud: ci, i, res, x: c.x });
        if (res === 'fire') { s.result = 'fire'; s.burnt = i; }
        else if (s.hits >= lv.strikes) s.result = 'ok';
      }
    });
    return { s, ev };
  }
  const stormStars = (s, lv) => (s.result !== 'ok' ? 0 : s.rodHits >= lv.strikes ? 3 : s.rodHits * 2 >= lv.strikes ? 2 : 1);
  /** 隊長示範：看哪一朵雲最快打下來，把避雷針放在它會打到的房子上。回傳要點的屋頂編號，或 -1。 */
  function stormAuto(s, lv) {
    const order = s.clouds.map((c, ci) => ci).sort((a, b) => (100 - s.clouds[a].c) / s.clouds[a].rate - (100 - s.clouds[b].c) / s.clouds[b].rate);
    const needs = [];
    for (const ci of order) {
      const c = s.clouds[ci], tLeft = Math.max(0, (100 - c.c) / c.rate), cx = clamp(c.x + c.vx * tLeft, c.min, c.max);
      const bare = { ...s, rods: [] };
      const i = strikeTarget(lv, bare, cx);
      if (i >= 0 && isHouse(lv.bld[i]) && !needs.includes(i)) needs.push(i);
    }
    const keep = needs.slice(0, lv.rods);
    const target = keep.find((i) => !s.rods.includes(i));
    if (target === undefined) return -1;
    if (s.rods.length >= lv.rods) {
      // 先把不需要的那根拿掉（點它一下）
      const drop = s.rods.find((i) => !keep.includes(i));
      if (drop !== undefined) return drop;
    }
    return target;
  }

  // ---------- 紀錄卡 ----------
  const RECORDS = [
    { id: 'spark', when: 'zap' },        // 失敗一次（跳火花）就拿到
    { id: 'amber', when: 'b3' },         // 靜電氣球第 4 關
    { id: 'kite', when: 's1' },          // 雷雨守護者第 2 關
    { id: 'rod', when: 's3' },           // 雷雨守護者第 4 關
    { id: 'hot', when: 'rods10' },       // 用避雷針接住 10 道閃電
  ];

  const api = { SPARK_Q, OVER_Q, SPARK_PER_Q, BR, SPEED, FLOOR, LEVELS, level, sparkR, reachOf, inRub, pendPos, start, stream, step, stars, autopilot, simulate, KW,
    GROUND, ROD_H, RANGE, SLOPE, LEADER_C, STORM, stormLevel, stormStart, topOf, strikeTarget, toggleRod, stormStep, stormStars, stormAuto, isHouse, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ZapModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
