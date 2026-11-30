'use strict';
// 法拉第的電磁魔術秀的規則和數字：拖磁鐵進出線圈發電、點亮燈泡（發電大挑戰），
// 再用通電才有磁性的電磁鐵，把廢鐵從輸送帶上吸起來、搬到鐵車裡（電磁鐵起重機）。純函式，可以用 node 測，畫面在 faraday.js。
(function (root) {
  // ---------- 發電大挑戰 ----------
  // 單位是「遊戲格」和秒。線圈在 x = 0，磁鐵的中心可以在 -RANGE 到 RANGE 之間移動。
  // 穿過線圈的磁力線多寡（磁通量）Φ(x) = 1 / (1 + (x/A)²)：磁鐵在線圈正中間最多、離開越遠越少。
  // 法拉第定律：電壓 = 圈數 × 磁通量變化得多快 = 圈數 × Φ'(x) × 速度。磁鐵不動，就沒有電。
  const RANGE = 230;       // 磁鐵能移動的範圍（左右）
  const A = 90;            // 磁通量的「寬度」
  const VMAX = 1400;       // 手最快只能這麼快（每秒幾格）：手指再快，磁鐵也只跟到這裡
  const V0 = 300;          // 速度的單位
  const BASE_TURNS = 10;   // 線圈圈數的單位
  const TAU = 0.5;         // 電量表的反應時間（秒）：燈泡亮度跟著最近半秒的平均
  const TAU_NEEDLE = 0.12; // 檢流計指針的反應時間（秒）
  const flux = (x) => 1 / (1 + (x / A) * (x / A));
  const dflux = (x) => { const u = x / A; return (-2 * u / A) / ((1 + u * u) * (1 + u * u)); };
  const DMAX = Math.abs(dflux(A / Math.sqrt(3)));   // Φ' 最大的地方（磁鐵的一端剛好在線圈口）
  /** 磁鐵在 x、速度 v 時，線圈的電壓（有正負：推進去是正、拉出來是負）。 */
  const emf = (x, v, turns) => (turns / BASE_TURNS) * (dflux(x) / DMAX) * (v / V0);
  // 推進去時磁力線變多（Φ' × v > 0）是正的，拉出來變少是負的。
  const LEVELS = [
    { id: 'one', bulbs: 1, turns: 10, need: 0.6, fuse: 3.0, goal: 5, time: 25 },
    { id: 'row', bulbs: 3, turns: 10, need: 1.3, fuse: 2.6, goal: 6, time: 25 },
    { id: 'turns', bulbs: 8, turns: 10, choices: [10, 30, 60], need: 4.5, fuse: 8.5, goal: 6, time: 25 },
    { id: 'faraday', galvo: true, turns: 10, bend: 1.6, time: 30 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const FUSE_HEAT = 0.8;   // 電量超過保險絲幾秒會燒斷
  const BEND_HEAT = 0.04;  // 檢流計指針打到底（太大力）就會彎掉
  const STILL_TIME = 1.5;  // 磁鐵停在線圈裡不動幾秒，才算「不動就沒電」
  function start(i, turns) {
    const l = level(i);
    return { x: -200, v: 0, tx: -200, turns: turns || l.turns, L: 0, g: 0, heat: 0, lit: 0, t: 0, tasks: { in: false, out: false, still: false }, stillT: 0, peak: 0 };
  }
  /** 往前算 dt 秒。tx：手指要磁鐵去的位置。回傳新的狀態，不改舊的。 */
  function step(s, tx, dt, lv) {
    const n = { ...s, tasks: { ...s.tasks }, t: s.t + dt };
    const target = Math.max(-RANGE, Math.min(RANGE, tx));
    const d = target - s.x, maxd = VMAX * dt;
    const mv = Math.abs(d) <= maxd ? d : Math.sign(d) * maxd;
    n.x = s.x + mv; n.tx = target;
    n.v = mv / dt;
    const e = emf(n.x, n.v, n.turns);
    n.L = s.L + (Math.abs(e) - s.L) * Math.min(1, dt / TAU);
    n.g = s.g + (e - s.g) * Math.min(1, dt / TAU_NEEDLE);
    n.peak = Math.max(s.peak, Math.abs(n.g));
    if (lv.galvo) {
      n.heat = Math.abs(n.g) > lv.bend ? s.heat + dt : Math.max(0, s.heat - dt * 0.5);
      if (n.g > 0.4) n.tasks.in = true;
      if (n.g < -0.4) n.tasks.out = true;
      n.stillT = Math.abs(n.x) < 45 && Math.abs(n.v) < 25 && Math.abs(n.g) < 0.08 ? s.stillT + dt : 0;
      if (n.stillT >= STILL_TIME) n.tasks.still = true;
    } else {
      n.heat = n.L > lv.fuse ? s.heat + dt : Math.max(0, s.heat - dt * 0.6);
      if (n.L >= lv.need && n.L <= lv.fuse) n.lit = s.lit + dt;
    }
    return n;
  }
  const zone = (s, lv) => (lv.galvo ? (Math.abs(s.g) > lv.bend ? 'over' : 'ok') : s.L > lv.fuse ? 'over' : s.L >= lv.need ? 'ok' : 'low');
  const tasksDone = (s) => s.tasks.in && s.tasks.out && s.tasks.still;
  /** 結束了沒：ok 過關；fuse 保險絲燒斷；bent 指針彎掉；slow 時間到、燈不夠亮；time 時間到、法拉第的任務沒做完。null＝還在玩。 */
  function checkEnd(s, lv) {
    if (lv.galvo) {
      if (s.heat >= BEND_HEAT) return 'bent';
      if (tasksDone(s)) return 'ok';
      return s.t >= lv.time ? 'time' : null;
    }
    if (s.heat >= FUSE_HEAT) return 'fuse';
    if (s.lit >= lv.goal) return 'ok';
    return s.t >= lv.time ? 'slow' : null;
  }
  /** 星星：剩下的時間越多越好（3 顆最多）。 */
  const stars = (s, lv) => { const left = 1 - s.t / lv.time; return left >= 0.5 ? 3 : left >= 0.25 ? 2 : 1; };
  /** 來回搖磁鐵時，平均的電量大約多少：幅度 amp、每秒來回 f 次。 */
  function shakeLevel(amp, f, turns, secs = 4, dt = 1 / 120) {
    let s = start(0, turns), sum = 0, k = 0;
    s.x = 0;
    for (let t = 0; t < secs; t += dt) { s = step(s, amp * Math.sin(2 * Math.PI * f * t), dt, LEVELS[0]); if (t > 1.5) { sum += s.L; k++; } }
    return sum / k;
  }
  /** 隊長示範要搖多快：找出讓電量剛好在綠色區中間的頻率。 */
  function demoFreq(i, turns) {
    const lv = level(i), want = lv.galvo ? 1 : (lv.need + lv.fuse) / 2 * 0.92;
    let lo = 0.05, hi = 6;
    for (let it = 0; it < 30; it++) { const f = (lo + hi) / 2; if (shakeLevel(170, f, turns || lv.turns) > want) hi = f; else lo = f; }
    return (lo + hi) / 2;
  }
  /** 第 3 關：隊長會挑幾圈。 */
  const demoTurns = (i) => { const lv = level(i); if (!lv.choices) return lv.turns; return lv.choices.find((n) => demoFreq(i, n) < 1.6) || lv.choices[lv.choices.length - 1]; };
  /** 隊長示範：回傳手指要磁鐵去的位置。法拉第那關：慢慢推進去、停住、再慢慢拉出來。 */
  function autopilot(s, lv, f) {
    if (lv.galvo) {
      const t = s.t;
      if (t < 0.8) return -200 + 250 * t;          // 推進去
      if (t < 3.2) return 0;                       // 停在裡面
      return -200;                                 // 拉出來
    }
    return 170 * Math.sin(2 * Math.PI * f * s.t);
  }
  function simulate(i, policy, turns, dt = 1 / 120) {
    const lv = level(i);
    let s = start(i, turns);
    for (let k = 0; k < 120 * 60; k++) {
      s = step(s, policy(s, lv), dt, lv);
      const end = checkEnd(s, lv);
      if (end) return { result: end, s };
    }
    return { result: 'timeout', s };
  }

  // ---------- 電磁鐵起重機 ----------
  // 座標往下是正的：輸送帶的表面 y = 0，電磁鐵吊在 y = MAG_Y。
  // 通電才有磁性：通電時，正下方 REACH 以內的「鐵」會被吸上來；斷電就掉下去。鋁和銅不會被吸。
  // 每樣東西的 y 是它的「底部」；h 是它的高度（吸住時頂端貼著電磁鐵）。
  const KINDS = {
    bolt: { iron: true, w: 1, h: 24 }, block: { iron: true, w: 1, h: 33 }, scan: { iron: true, w: 1, h: 45 }, nail: { iron: true, w: 1, h: 15 }, heavy: { iron: true, w: 3, h: 60 },
    acan: { iron: false, w: 1, h: 51 }, cu: { iron: false, w: 1, h: 15 }, foil: { iron: false, w: 1, h: 24 },
  };
  const BELT = [-95, 205];       // 輸送帶的左右兩端
  const TRUCK = [-305, -165];    // 鐵車（放鐵的地方）
  const BIN = [216, 305];        // 輸送帶盡頭的「鋁和銅」箱
  const CRANE = [-290, 290];     // 吊車能走的範圍
  const MAG_Y = -100, REACH = 38, CAP = 3, CRANE_V = 280, FALL_G = 1100;
  const ROUNDS = [
    { id: 'lift', speed: 46, gap: 1.9, list: ['block', 'acan', 'bolt', 'block', 'acan', 'nail', 'bolt'] },
    { id: 'sort', speed: 56, gap: 1.6, list: ['scan', 'acan', 'bolt', 'cu', 'acan', 'scan', 'foil', 'block', 'cu', 'nail'] },
    { id: 'heavy', speed: 66, gap: 1.45, list: ['bolt', 'acan', 'heavy', 'scan', 'cu', 'nail', 'acan', 'block', 'heavy', 'foil', 'scan', 'bolt'] },
  ];
  const MAX_MISS = 3;
  const round = (i) => { const r = ROUNDS[i]; if (!r) throw new RangeError('round'); return r; };
  const ironCount = (i) => round(i).list.filter((k) => KINDS[k].iron).length;
  function craneStart(i) {
    const r = round(i);
    return { x: 0, on: false, t: 0, items: r.list.map((kind, k) => ({ id: k, kind, x: BELT[0] + 6, y: 0, vy: 0, at: k * r.gap + 0.5, st: 'wait', wob: 0 })), score: 0, sorted: 0, miss: 0, events: [] };
  }
  const load = (s) => s.items.filter((it) => it.st === 'held').reduce((a, it) => a + KINDS[it.kind].w, 0);
  const where = (x) => (x >= TRUCK[0] && x <= TRUCK[1] ? 'truck' : x >= BIN[0] && x <= BIN[1] ? 'bin' : x >= BELT[0] && x <= BELT[1] ? 'belt' : 'ground');
  /** input：{ tx（吊車要去的位置，可以沒有）, dir（-1、0、1）, on（通電）}。回傳新的狀態；這一步發生的事放在 events。 */
  function craneStep(s, input, dt, ri) {
    const r = round(ri);
    const n = { ...s, t: s.t + dt, items: s.items.map((it) => ({ ...it })), events: [] };
    const ev = (type, it) => n.events.push({ type, kind: it ? it.kind : null, x: it ? it.x : n.x });
    // 吊車左右走
    let want = input.tx;
    if (want === undefined || want === null) want = n.x + (input.dir || 0) * 1000;
    want = Math.max(CRANE[0], Math.min(CRANE[1], want));
    const d = want - s.x, maxd = CRANE_V * dt;
    n.x = s.x + (Math.abs(d) <= maxd ? d : Math.sign(d) * maxd);
    const wasOn = s.on; n.on = !!input.on;
    if (wasOn && !n.on) for (const it of n.items) if (it.st === 'held' || it.st === 'fly') { it.st = 'fall'; it.vy = 0; it.vx = 0; ev('drop', it); }
    if (!wasOn && n.on) ev('on');
    for (const it of n.items) {
      if (it.st === 'wait') { if (n.t >= it.at) { it.st = 'belt'; ev('spawn', it); } continue; }
      if (it.st === 'belt') {
        it.x += r.speed * dt; it.wob = Math.max(0, it.wob - dt);
        if (it.x > BELT[1]) { it.st = 'fall'; it.vy = 40; it.vx = Math.max(110, r.speed * 2); }
        continue;
      }
      if (it.st === 'held') { it.x = n.x + it.dx; it.y = MAG_Y + KINDS[it.kind].h; continue; }
      if (it.st === 'fly') {   // 正在被吸上去
        it.x += (n.x + it.dx - it.x) * Math.min(1, dt * 14);
        const top = MAG_Y + KINDS[it.kind].h;
        it.y += (top - it.y) * Math.min(1, dt * 14);
        if (Math.abs(it.y - top) < 2) { it.st = 'held'; it.y = top; }
        continue;
      }
      if (it.st === 'fall') {
        it.vy += FALL_G * dt; it.y += it.vy * dt; it.x += (it.vx || 0) * dt;
        const w = where(it.x), floor = w === 'truck' ? 16 : w === 'bin' ? 34 : w === 'belt' ? 0 : 44;
        if (it.y >= floor) {
          it.y = floor;
          if (w === 'belt') { it.st = 'belt'; it.vy = 0; it.vx = 0; ev('belt', it); }
          else if (w === 'truck') { it.st = 'done'; if (KINDS[it.kind].iron) { n.score++; ev('truck', it); } else { n.miss++; ev('wrongtruck', it); } }
          else if (w === 'bin') { it.st = 'done'; if (KINDS[it.kind].iron) { n.miss++; ev('ironbin', it); } else { n.sorted++; ev('sorted', it); } }
          else { it.st = 'done'; n.miss++; ev('ground', it); }
        }
      }
    }
    // 通電：正下方的鐵被吸上來；鋁和銅只會抖一下
    if (n.on) {
      let held = load(n);
      for (const it of n.items) {
        if (it.st !== 'belt' || Math.abs(it.x - n.x) > REACH) continue;
        const k = KINDS[it.kind];
        if (!k.iron) { if (it.wob <= 0) { it.wob = 0.6; ev('nope', it); } continue; }
        if (held + k.w > CAP) { if (it.wob <= 0) { it.wob = 0.6; ev('full', it); } continue; }
        held += k.w;
        const count = n.items.filter((o) => o.st === 'held' || o.st === 'fly').length;
        it.st = 'fly'; it.dx = (count % 2 ? 1 : -1) * Math.min(22, Math.ceil(count / 2) * 14);
        ev('grab', it);
      }
    }
    return n;
  }
  const craneLeft = (s) => s.items.filter((it) => it.st !== 'done').length;
  /** 結束了沒：ok 所有東西都處理完、錯誤少於 3 次；miss 錯了 3 次。 */
  function craneEnd(s) {
    if (s.miss >= MAX_MISS) return 'miss';
    if (craneLeft(s) === 0) return 'ok';
    return null;
  }
  const craneStars = (s) => (s.miss === 0 ? 3 : s.miss === 1 ? 2 : 1);
  /** 隊長示範：吸滿或附近沒有鐵了，就開去鐵車上面斷電；不然就去最靠近盡頭的鐵上面通電。 */
  function craneAuto(s) {
    const held = s.items.filter((it) => it.st === 'held' || it.st === 'fly');
    const iron = s.items.filter((it) => it.st === 'belt' && KINDS[it.kind].iron).sort((a, b) => b.x - a.x);
    const truckMid = (TRUCK[0] + TRUCK[1]) / 2;
    const room = CAP - load(s);
    const next = iron.find((it) => KINDS[it.kind].w <= room);
    const urgent = iron.length && iron[0].x > BELT[1] - 90;
    if (held.length && (!next || room <= 0 || urgent || (s.x < -150))) {
      if (Math.abs(s.x - truckMid) < 30) return { tx: truckMid, on: false };
      return { tx: truckMid, on: true };
    }
    if (next) {
      const lead = next.x + 20;
      const near = Math.abs(s.x - next.x) < REACH * 0.8;
      const nonUnder = s.items.some((it) => it.st === 'belt' && !KINDS[it.kind].iron && Math.abs(it.x - s.x) < REACH);
      return { tx: lead, on: near || (held.length > 0) || (s.on && !nonUnder) };
    }
    return { tx: 0, on: false };
  }
  function craneSim(i, policy = craneAuto, dt = 1 / 60) {
    let s = craneStart(i);
    for (let k = 0; k < 60 * 120; k++) {
      s = craneStep(s, policy(s), dt, i);
      const end = craneEnd(s);
      if (end) return { result: end, s };
    }
    return { result: 'timeout', s };
  }

  // ---------- 紀錄卡（日期都查證過；沒查到確切日子的只寫年月） ----------
  const RECORDS = [
    { id: 'book', date: '1805' },      // 十四歲當裝訂書的學徒，邊裝訂邊讀書
    { id: 'ring', date: '1831-08-29' },   // 鐵環上繞兩組線圈：一邊通電、斷電，另一邊的指針就動（第一次用磁變出電）
    { id: 'coil', date: '1831' },         // 把磁鐵推進、拉出線圈，檢流計的指針就擺動；不動就沒電
    { id: 'disc', date: '1831' },      // 在磁鐵兩極之間轉銅盤，第一次得到不斷的電：發電機的老祖宗
    { id: 'crane', date: '' },            // 廢鐵場的電磁鐵：通電吸、斷電放，只吸鐵
  ];

  const api = { RANGE, A, VMAX, V0, BASE_TURNS, TAU, TAU_NEEDLE, flux, dflux, DMAX, emf, LEVELS, level, FUSE_HEAT, BEND_HEAT, STILL_TIME, start, step, zone, tasksDone, checkEnd, stars, shakeLevel, demoFreq, demoTurns, autopilot, simulate,
    KINDS, BELT, TRUCK, BIN, CRANE, MAG_Y, REACH, CAP, CRANE_V, ROUNDS, MAX_MISS, round, ironCount, craneStart, load, where, craneStep, craneLeft, craneEnd, craneStars, craneAuto, craneSim, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FaradayModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
