'use strict';
// 恐龍腳印偵探的規則和數字：從腳印估算腿高、步態和速度（Alexander 1976），加上「骨頭變化石」五關的結局。純函式，可以直接用 node 測。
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
  /** Alexander (1976)：速度（公尺／秒）≈ 0.25 × g^0.5 × 步幅^1.67 × 腿高^-1.17 */
  const speed = (stride, hip) => 0.25 * Math.sqrt(G) * Math.pow(stride, 1.67) * Math.pow(hip, -1.17);
  const kmh = (ms) => ms * 3.6;
  const relStride = (stride, hip) => stride / hip;
  const gait = (rel) => (rel < WALK_TROT ? 'walk' : rel <= TROT_RUN ? 'trot' : 'run');
  /** 跟走路、腳踏車比一比 */
  const compare = (k) => (k < 4 ? 'slower' : k < 6.5 ? 'walk' : k < 12 ? 'between' : k < 18 ? 'bike' : 'faster');

  // 四個案件（數字是遊戲的設定；第一個照「恐龍高速公路」斑龍足跡報導的大小）
  // foot：腳印長（公尺）；half：左右腳印離中線多遠；paces：相鄰兩個腳印（左→右）往前的距離
  const even = (n, pace) => Array.from({ length: n - 1 }, () => pace);
  const CASES = [
    { id: 'highway', maker: 'theropod', foot: 0.65, half: 0.36, paces: even(6, 1.35) },
    { id: 'giant', maker: 'sauropod', foot: 0.9, half: 0.74, paces: even(6, 1.3) },
    { id: 'runner', maker: 'theropod', foot: 0.25, half: 0.13, paces: even(6, 1.25) },
    { id: 'sprint', maker: 'theropod', foot: 0.3, half: 0.16, paces: [0.75, 0.85, 1.1, 1.45, 1.8, 2.0], accel: true },
  ];
  const caseOf = (id) => { const c = CASES.find((x) => x.id === id); if (!c) throw new RangeError('case'); return c; };
  /** 一整串腳印：i 是第幾個（0 到 n-1 是畫面中間的，負的和超過的往兩邊延伸），x 是公尺，side -1 左腳、+1 右腳 */
  function trackway(c, extra = 6) {
    const n = c.paces.length + 1, out = [];
    let x = 0;
    const before = [];
    for (let k = 1; k <= extra; k++) { x -= c.paces[k % 2 ? 1 : 0] ?? c.paces[0]; before.unshift({ i: -k, x }); }
    out.push(...before, { i: 0, x: 0 });
    x = 0;
    for (let k = 0; k < n - 1; k++) { x += c.paces[k]; out.push({ i: k + 1, x }); }
    for (let k = 1; k <= extra; k++) { x += c.paces[n - 1 - (k % 2 ? 2 : 1)]; out.push({ i: n - 1 + k, x }); }
    return out.map((p) => ({ i: p.i, x: round2(p.x), side: p.i % 2 === 0 ? -1 : 1, core: p.i >= 0 && p.i < n }));
  }
  const coreLength = (c) => round2(c.paces.reduce((a, b) => a + b, 0));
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
  /** 加速的案件要量兩次：開頭（左邊）和後來（右邊） */
  function regionOf(c, ia, ib) {
    const n = c.paces.length + 1, lo = Math.min(ia, ib), hi = Math.max(ia, ib);
    return hi <= 2 ? 'start' : lo >= n - 3 ? 'end' : 'middle';
  }
  /** 走到 x（公尺）那裡時，前後腳印的步幅 */
  function localStride(prints, x) {
    const s = (k) => prints[Math.min(prints.length - 1, k + 1)].x - prints[Math.max(0, k - 1)].x;
    if (x <= prints[1].x) return s(1);
    for (let k = 1; k < prints.length - 2; k++) if (x < prints[k + 1].x) { const f = (x - prints[k].x) / (prints[k + 1].x - prints[k].x); return s(k) + (s(k + 1) - s(k)) * f; }
    return s(prints.length - 2);
  }
  /** 偵探筆記本：從腳印長和量到的步幅算出全部 */
  function solve(foot, strides) {
    const hip = hipHeight(foot);
    const parts = strides.map((st) => { const rel = relStride(st, hip), ms = speed(st, hip); return { stride: st, rel, gait: gait(rel), ms, kmh: kmh(ms), versus: compare(kmh(ms)) }; });
    const trend = parts.length < 2 ? 'steady' : parts[1].kmh > parts[0].kmh * 1.2 ? 'faster' : parts[1].kmh < parts[0].kmh * 0.8 ? 'slower' : 'steady';
    return { hip, parts, trend };
  }
  /** 一個案件最多三顆星：一次認出是誰、自己量（沒按「幫我量」）、猜對牠怎麼走 */
  const stars = (whoTries, helped, guessOk) => (whoTries === 0 ? 1 : 0) + (helped ? 0 : 1) + (guessOk ? 1 : 0);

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

  const api = { G, HIP_FACTOR, WALK_TROT, TROT_RUN, WALK_KMH, BIKE_KMH, SHOE, round2, hipHeight, speed, kmh, relStride, gait, compare, CASES, caseOf, trackway, coreLength, judgeFoot, judgePair, regionOf, localStride, solve, stars, STEPS, ENDINGS, BRUSH_DONE, outcome };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DinoTrackModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
