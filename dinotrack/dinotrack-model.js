'use strict';
// 恐龍腳印偵探的規則和數字：從腳印估算腿高、步態和速度（Alexander 1976），
// 「腳印追蹤」四關（潮水來之前量好腳印，再變成那隻恐龍，照算出來的速度踩進每一個腳印），
// 加上「骨頭變化石」五關的結局。純函式，可以直接用 node 測。
(function (root) {
  // ---------- 量腳印 ----------
  const G = 9.81;            // 重力加速度（公尺／秒²）
  const HIP_FACTOR = 4;      // 腿（臀部）的高度 ≈ 腳印長 × 4（Alexander 1976）
  const WALK_TROT = 2.0;     // 步幅 ÷ 腿高 小於 2：走（Alexander 提出的分界）
  const TROT_RUN = 2.9;      // 大於 2.9：奔跑（後來研究者常用的分法，這裡當作遊戲的設定）
  const WALK_KMH = 5;        // 大人走路大約時速 5 公里
  const BIKE_KMH = 15;       // 輕鬆騎腳踏車大約時速 15 公里（方便比較用的粗略數字）
  const SHOE = 0.2;          // 畫面上當比例尺的小朋友鞋印：20 公分
  const round2 = (v) => Math.round(v * 100) / 100;
  const hipHeight = (foot) => round2(HIP_FACTOR * foot);
  const K = 0.25 * Math.sqrt(G);
  /** Alexander (1976)：速度（公尺／秒）≈ 0.25 × g^0.5 × 步幅^1.67 × 腿高^-1.17 */
  const speed = (stride, hip) => K * Math.pow(stride, 1.67) * Math.pow(hip, -1.17);
  /** 反過來：用這個速度走，步幅會是多少（同一條公式移項） */
  const strideAt = (v, hip) => Math.pow(Math.max(0, v) / (K * Math.pow(hip, -1.17)), 1 / 1.67);
  const kmh = (ms) => ms * 3.6;
  const relStride = (stride, hip) => stride / hip;
  const gait = (rel) => (rel < WALK_TROT ? 'walk' : rel <= TROT_RUN ? 'trot' : 'run');
  /** 跟走路、腳踏車比一比 */
  const compare = (k) => (k < 4 ? 'slower' : k < 6.5 ? 'walk' : k < 12 ? 'between' : k < 18 ? 'bike' : 'faster');

  // ---------- 四關（數字是遊戲的設定；第 4 關照「恐龍高速公路」斑龍足跡報導的大小） ----------
  // foot：腳印長（公尺）；half：左右腳印離中線多遠；paces：相鄰兩個腳印（左→右）往前的距離
  // tide：潮水幾秒後淹到腳印；scale：追蹤時的慢動作倍數（跑太快的小恐龍放慢，小朋友才跟得上）
  // ghost：畫面上有沒有「腳會踩到這裡」的提示；tol：踩中的寬容度倍數；cross：有另一道長脖子腳印交叉
  const even = (n, pace) => Array.from({ length: n }, () => pace);
  const grow = (n, a, b) => Array.from({ length: n }, (_, i) => round2(a + (b - a) * (i / (n - 1)) ** 1.15));
  const LEVELS = [
    { id: 'giant', maker: 'sauropod', foot: 0.9, half: 0.74, paces: even(11, 1.3), tide: 45, scale: 1, ghost: true, tol: 1.15 },
    { id: 'runner', maker: 'theropod', foot: 0.25, half: 0.13, paces: even(13, 1.25), tide: 40, scale: 0.4, ghost: true, tol: 1 },
    { id: 'sprint', maker: 'theropod', foot: 0.3, half: 0.16, paces: grow(13, 0.8, 1.9), tide: 46, scale: 0.42, ghost: true, tol: 1, accel: true },
    { id: 'highway', maker: 'theropod', foot: 0.65, half: 0.36, paces: even(13, 1.35), tide: 36, scale: 1, ghost: false, tol: 0.9, cross: true, real: true },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 一整串腳印：i＝0 是第一個（左腳），x 是公尺；前面多畫兩個不計分的腳印 */
  function trackway(lv) {
    const p0 = lv.paces[0], out = [{ i: -2, x: -2 * p0 }, { i: -1, x: -p0 }, { i: 0, x: 0 }];
    let x = 0;
    lv.paces.forEach((p, k) => { x += p; out.push({ i: k + 1, x: round2(x) }); });
    return out.map((p) => ({ ...p, side: ((p.i % 2) + 2) % 2 === 0 ? -1 : 1 }));
  }
  const lastIndex = (lv) => lv.paces.length;
  /** 尺的兩頭放在腳印的哪裡：腳跟＋腳趾尖＝長度；左右兩邊＝寬度 */
  function judgeFoot(a, b) {
    const s = [a, b].sort().join('+');
    return s === 'heel+toe' ? 'length' : s === 'left+right' ? 'width' : a === b ? 'same' : 'mixed';
  }
  /** 尺的兩頭放在第幾個腳印：差 1＝一步（左到右），差 2＝步幅（同一隻腳），更多＝跳過了 */
  function judgePair(ia, ib) {
    const d = Math.abs(ia - ib);
    return d === 0 ? 'same' : d === 1 ? 'pace' : d === 2 ? 'stride' : 'far';
  }
  /** 加速的那一關要量兩次：開頭（i 在 0–2）和最後（最後三個） */
  function regionOf(lv, ia, ib) {
    const n = lastIndex(lv), lo = Math.min(ia, ib), hi = Math.max(ia, ib);
    return lo >= 0 && hi <= 2 ? 'start' : lo >= n - 2 ? 'end' : 'middle';
  }
  /** 從腳印長和量到的步幅算出全部 */
  function solve(foot, strides) {
    const hip = hipHeight(foot);
    const parts = strides.map((st) => { const rel = relStride(st, hip), ms = speed(st, hip); return { stride: st, rel, gait: gait(rel), ms, kmh: kmh(ms), versus: compare(kmh(ms)) }; });
    const trend = parts.length < 2 ? 'steady' : parts[1].kmh > parts[0].kmh * 1.2 ? 'faster' : parts[1].kmh < parts[0].kmh * 0.8 ? 'slower' : 'steady';
    return { hip, parts, trend };
  }

  // ---------- 變成恐龍，照腳印走 ----------
  // 按住＝加速，放開＝慢下來（每秒變化「該有的速度」的 ACC 倍）。腳落地的位置＝上一個腳印＋這個速度的一步（步幅的一半）。
  const ACC = 0.6, VMIN = 0.3, VMAX = 2.1, MAX_MISS = 3, START_V = 0.55;
  const paceOf = (lv, k) => { const tw = trackway(lv), a = tw.find((p) => p.i === k), b = tw.find((p) => p.i === k + 1); return b ? round2(b.x - a.x) : lv.paces[lv.paces.length - 1]; };
  /** 第 k 個腳印走到下一個，該有的速度（公尺／秒） */
  const targetSpeed = (lv, k) => speed(2 * paceOf(lv, k), hipHeight(lv.foot));
  /** 踩中的寬容度（公尺）：步子越大、腳印越大就越寬鬆（遊戲的設定） */
  const tolerance = (lv, pace) => (0.14 * pace + 0.15 * lv.foot) * lv.tol;
  /** 落地的那一刻：perfect、hit、short（太慢，踩在腳印後面）、long（太快，跨過頭） */
  function judgeStep(lv, land, target, pace) {
    const err = land - target, tol = tolerance(lv, pace);
    if (Math.abs(err) <= tol * 0.35) return 'perfect';
    if (Math.abs(err) <= tol) return 'hit';
    return err < 0 ? 'short' : 'long';
  }
  /** 速度表上的綠色區：用這個範圍的速度走，腳就會踩進下一個腳印 */
  function band(lv, k) {
    const p = paceOf(lv, k), tol = tolerance(lv, p), hip = hipHeight(lv.foot);
    return { lo: speed(2 * Math.max(0.05, p - tol), hip), mid: speed(2 * p, hip), hi: speed(2 * (p + tol), hip) };
  }
  function startRun(i) {
    const lv = level(i);
    return { k: 0, phase: 0, go: false, v: START_V * targetSpeed(lv, 0), x0: 0, misses: 0, hits: 0, perfect: 0, combo: 0, best: 0, t: 0, last: null, landed: [], done: null };
  }
  /** 往前算 dt 秒（真實的秒，裡面會乘上慢動作倍數）。hold：有沒有按住加速。會改動 r，回傳這一步有沒有落地。 */
  function stepRun(r, lv, hold, dt) {
    if (r.done) return null;
    // 恐龍先站著等：第一次按住才開始走（不然小朋友還在找按鈕，第一步就踩歪了）
    if (!r.go) { if (!hold) return null; r.go = true; }
    const g = dt * lv.scale, vt = targetSpeed(lv, Math.min(r.k, lastIndex(lv) - 1));
    r.t += dt;
    r.v = Math.min(VMAX * vt, Math.max(VMIN * vt, r.v + (hold ? 1 : -1) * ACC * vt * g));
    const hip = hipHeight(lv.foot), pace = strideAt(r.v, hip) / 2;
    r.phase += (r.v * g) / pace;
    if (r.phase < 1) return null;
    const tw = trackway(lv), target = tw.find((p) => p.i === r.k + 1), want = target.x - r.x0;
    const land = round2(r.x0 + pace), res = judgeStep(lv, land, target.x, want);
    r.phase = 0; r.k += 1; r.x0 = target.x;
    if (res === 'short' || res === 'long') { r.misses++; r.combo = 0; } else { r.hits++; r.combo++; r.best = Math.max(r.best, r.combo); if (res === 'perfect') r.perfect++; }
    r.last = { k: r.k, land, target: target.x, res, side: target.side };
    r.landed.push(r.last);
    if (r.misses >= MAX_MISS) r.done = r.landed.filter((l) => l.res === 'short').length >= r.landed.filter((l) => l.res === 'long').length ? 'short' : 'long';
    else if (r.k >= lastIndex(lv)) r.done = 'win';
    return r.last;
  }
  /** 腳下一步會踩到哪裡（畫提示用） */
  const predict = (r, lv) => r.x0 + strideAt(r.v, hipHeight(lv.foot)) / 2;
  /** 隊長示範：比該有的速度慢就按住 */
  const autopilot = (r, lv) => r.v < targetSpeed(lv, Math.min(r.k, lastIndex(lv) - 1));
  /** 從頭到尾跑一次：policy(r, lv) 回傳要不要按住 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i), r = startRun(i);
    for (let n = 0; n < 60 * 600 && !r.done; n++) stepRun(r, lv, policy(r, lv), dt);
    return r;
  }
  /** 三顆星：量得準（沒有量錯、認錯）、踩得準（一個都沒踩歪）、時間（潮水還沒過黃旗就量好）。過關至少一顆。 */
  const FLAG = 0.6;
  function stars(mistakes, misses, tideFrac) {
    const n = (mistakes === 0 ? 1 : 0) + (misses === 0 ? 1 : 0) + (tideFrac <= FLAG ? 1 : 0);
    return Math.max(1, n);
  }

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'alexander', year: 1976 },   // Alexander 在《自然》期刊發表從腳印估算恐龍速度的方法：過第 1 關
    { id: 'drought', year: 2022 },     // 美國德州乾旱，河床露出 1 億 1300 萬年前的腳印，下雨後又被蓋住：失敗一次
    { id: 'rioja', year: 2021 },       // 西班牙拉里奧哈的獸腳類奔跑足跡，估算時速 31.7–44.6 公里：過第 3 關
    { id: 'dewars', year: 2024 },      // 英國牛津郡 Dewars Farm 採石場的「恐龍高速公路」：過第 4 關
  ];

  // ---------- 骨頭變化石 ----------
  // 五關，每一關兩條路：good 過關，bad 走到那個結局
  const STEPS = [
    { id: 'bury', good: 'flood', bad: 'stay', fail: 'eaten' },
    { id: 'press', good: 'thick', bad: 'thin', fail: 'washed' },
    { id: 'mineral', good: 'mineral', bad: 'acid', fail: 'dissolved' },
    { id: 'lift', good: 'uplift', bad: 'deep', fail: 'hidden' },
    { id: 'find', good: 'find', bad: 'nobody', fail: 'eroded' },
  ];
  const ENDINGS = ['eaten', 'washed', 'dissolved', 'hidden', 'eroded', 'found'];
  const BRUSH_DONE = 0.85;   // 刷掉幾成的沙子算挖出來了（遊戲的設定）
  /** 在第 stage 關選了 pick：過關就回傳下一關，否則回傳結局 */
  function outcome(stage, pick) {
    const s = STEPS[stage]; if (!s) throw new RangeError('stage');
    if (pick === s.good) return stage === STEPS.length - 1 ? { dig: true } : { next: stage + 1 };
    if (pick === s.bad) return { ending: s.fail };
    throw new RangeError('pick');
  }

  const api = { G, HIP_FACTOR, WALK_TROT, TROT_RUN, WALK_KMH, BIKE_KMH, SHOE, round2, hipHeight, speed, strideAt, kmh, relStride, gait, compare, LEVELS, level, trackway, lastIndex, judgeFoot, judgePair, regionOf, solve, ACC, VMIN, VMAX, MAX_MISS, START_V, paceOf, targetSpeed, tolerance, judgeStep, band, startRun, stepRun, predict, autopilot, simulate, FLAG, stars, RECORDS, STEPS, ENDINGS, BRUSH_DONE, outcome };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DinoTrackModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
