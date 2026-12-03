'use strict';
// 翅膀形狀和鳥的身體：規則和數字（純函式，可以用 node 測；畫面在 wingshape.js）。
// 玩法一「翅膀王牌飛行員」：側面捲軸，按住拍翅膀、放開滑翔。每一種鳥的翅膀有不同的數字，
//   翅膀形狀就是規則：信天翁滑翔幾乎不掉高度但拍翅很累、老鷹在熱氣流裡繞圈爬升、
//   雉雞爆衝起飛但飛不久、雨燕又快又省力。體力用完（累垮）、掉進浪裡、撞山、被狐狸咬到、蟲不夠都算失敗。
// 玩法二「造一隻會飛的鳥」：五個部位各選一個零件，試飛時依序檢查（太重→拍不動→漏風→頭太重→骨頭凹→喘不過氣）。
// 單位是「遊戲公尺」和秒：速度、爬升、體力都是遊戲的設定，只保留各種翅膀之間「誰比較會什麼」的大小關係。
(function (root) {
  // ---------- 五種翅膀 ----------
  // vx：往前飛的速度；sink：放開（滑翔）時每秒掉多少；climb：拍翅膀時每秒爬升多少；
  // cost：拍翅膀每秒用掉多少體力（體力滿格是 1）；regen：滑翔或休息時每秒回多少體力。
  const BIRDS = {
    albatross: { vx: 14, sink: 0.7, climb: 2.8, cost: 0.24, regen: 0.05, k: 3 },
    eagle: { vx: 15, sink: 1.6, climb: 2.4, cost: 0.24, regen: 0.02, k: 3, circSink: 1.6 },
    pheasant: { vx: 12, run: 8, sink: 4.5, climb: 7.5, cost: 0.55, regen: 0.55, k: 6 },
    swift: { vx: 17, sink: 6, climb: 7, cost: 0.1, regen: 0.15, k: 6 },
  };
  const BIRD_IDS = ['albatross', 'eagle', 'pheasant', 'swift'];
  const KIND_BIRD = { sea: 'albatross', mountain: 'eagle', forest: 'pheasant', city: 'swift' };

  // ---------- 關卡：每一關是一段或好幾段（最後一關是四段接力） ----------
  const SEG = {
    sea: (o) => ({ kind: 'sea', bird: 'albatross', y0: 6, ceil: 40, swell: 0.9, band: [0.6, 5.5], waveLift: 1.05, bigH: 7, bigW: 5, ...o }),
    mountain: (o) => ({ kind: 'mountain', bird: 'eagle', ceil: 150, thermal: 10, ...o }),
    forest: (o) => ({ kind: 'forest', bird: 'pheasant', y0: 0, ceil: 30, foxR: 2.6, foxH: 2.3, see: 22, bush: 8, ...o }),
    city: (o) => ({ kind: 'city', bird: 'swift', y0: 24, ceil: 60, roof: 4, bugR: 4.4, ...o }),
  };
  const LEVELS = [
    { id: 'sea', segs: [SEG.sea({ len: 340, big: [90, 190, 285], bigH: 5 })] },
    { id: 'mountain', segs: [SEG.mountain({ len: 264, y0: 40,
      ground: [[0, 36], [8, 34], [21, 10], [80, 6], [112, 22], [128, 50], [141, 56], [154, 42], [171, 12], [206, 14], [232, 66], [250, 96], [264, 100]],
      thermals: [{ x: 56, w: 24, top: 92 }, { x: 189, w: 24, top: 128 }] })] },
    { id: 'forest', segs: [SEG.forest({ len: 190, foxes: [45, 100, 155] })] },
    { id: 'city', segs: [SEG.city({ len: 420, need: 11,
      bugs: [[40, 26], [46, 28], [52, 25], [90, 40], [96, 43], [102, 41], [140, 16], [146, 14], [152, 17], [196, 34], [202, 37], [208, 33], [250, 50], [256, 52], [300, 20], [306, 18], [312, 21], [356, 38], [362, 41], [368, 36]] })] },
    { id: 'relay', relay: true, segs: [
      SEG.forest({ len: 92, foxes: [18, 76] }),
      SEG.mountain({ len: 130, y0: 34, ground: [[0, 30], [10, 8], [58, 6], [80, 30], [100, 50], [115, 56], [130, 58]], thermals: [{ x: 34, w: 24, top: 100 }] }),
      SEG.sea({ len: 100, big: [40, 80], bigH: 6.2 }),
      SEG.city({ len: 170, need: 6, bugs: [[26, 28], [32, 30], [38, 27], [66, 18], [72, 16], [78, 19], [106, 32], [112, 34], [118, 31], [146, 22], [152, 20], [158, 23]] }),
    ] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  // ---------- 地形和空氣 ----------
  function groundAt(seg, x) {
    const g = seg.ground; if (!g) return 0;
    if (x <= g[0][0]) return g[0][1];
    for (let i = 1; i < g.length; i++) if (x <= g[i][0]) { const [x0, y0] = g[i - 1], [x1, y1] = g[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
    return g[g.length - 1][1];
  }
  /** 海面高度：一般的浪很小，「大浪」是一座座高高的水牆。 */
  function seaAt(seg, x, t = 0) {
    let h = seg.swell * Math.sin(x * 0.45 - t * 2.2);
    for (const b of seg.big) h = Math.max(h, seg.bigH * Math.exp(-(((x - b) / seg.bigW) ** 2)) + 0.3 * Math.sin(t * 2 + b));
    return h;
  }
  /** 腳下最低能飛到多高（低於這裡就撞到）。 */
  function floorAt(seg, x, t = 0) {
    if (seg.kind === 'sea') return seaAt(seg, x, t);
    if (seg.kind === 'mountain') return groundAt(seg, x);
    if (seg.kind === 'city') return seg.roof;
    return 0;
  }
  const thermalAt = (seg, x) => (seg.thermals || []).find((th) => Math.abs(x - th.x) <= th.w / 2) || null;
  /** 空氣往上推的力量：海浪上方被浪推起來的風、山谷裡的熱氣流。 */
  function liftAt(seg, x, y, t = 0, circ = false) {
    if (seg.kind === 'sea') { const h = y - seg.swell * Math.sin(x * 0.45 - t * 2.2); return h > seg.band[0] && h < seg.band[1] ? seg.waveLift : 0; }
    if (seg.kind === 'mountain') { const th = thermalAt(seg, x); if (!th) return 0; return seg.thermal * Math.max(0, Math.min(1, (th.top - y) / 8)) * (circ ? 1 : 0.35); }
    return 0;
  }

  // ---------- 飛行 ----------
  function startSeg(seg) {
    return { bird: seg.bird, x: 0, y: seg.y0, vy: 0, st: 1, t: 0, circ: false, flap: false, ground: seg.kind === 'forest', bugs: [], air: 0, flapT: 0 };
  }
  function start(i, seg = 0) { return startSeg(level(i).segs[seg]); }
  /** 往前算 dt 秒。input：flap（按住拍翅膀）、circ（在熱氣流裡繞圈，只有老鷹）。回傳 [新狀態, 結果或 null]。 */
  function step(s, input, dt, seg) {
    const B = BIRDS[seg.bird], n = { ...s, t: s.t + dt };
    let circ = !!input.circ && seg.kind === 'mountain' && !!thermalAt(seg, s.x);
    const flap = !!input.flap && s.st > 0;
    if (flap) circ = false;
    n.circ = circ; n.flap = flap;
    n.st = flap ? s.st - B.cost * dt : Math.min(1, s.st + (s.ground ? B.regen : seg.kind === 'forest' ? 0 : B.regen) * dt);
    if (flap) n.flapT = s.flapT + dt;
    if (n.st <= 0) { n.st = 0; return [n, 'tired']; }
    // 雉雞在地上跑：拍翅膀就爆衝起飛
    if (s.ground) {
      n.x = s.x + B.run * dt; n.vy = 0; n.y = 0;
      if (flap) { n.ground = false; n.vy = B.climb * 0.7; n.air = 0; }
    } else {
      n.air = s.air + dt;
      const vx = circ ? 0 : seg.kind === 'forest' ? B.run + (B.vx - B.run) * Math.min(1, s.air / 0.5) : B.vx;
      const lift = liftAt(seg, s.x, s.y, s.t, circ);
      const target = circ ? lift - B.circSink : (flap ? B.climb : -B.sink) + lift;
      n.vy = s.vy + (target - s.vy) * Math.min(1, dt * B.k);
      n.x = s.x + vx * dt;
      n.y = Math.min(seg.ceil, s.y + n.vy * dt);
      if (seg.kind === 'forest' && n.y <= 0) { n.y = 0; n.vy = 0; n.ground = true; }
    }
    // 撞到、被抓、吃蟲
    if (seg.kind === 'sea' && n.y <= seaAt(seg, n.x, n.t)) return [n, 'splash'];
    if (seg.kind === 'mountain' && n.y <= groundAt(seg, n.x)) return [n, 'crash'];
    if (seg.kind === 'city' && n.y <= seg.roof) return [n, 'crash'];
    if (seg.kind === 'forest') for (const f of seg.foxes) if (Math.abs(n.x - f) < seg.foxR && n.y < seg.foxH) return [n, 'caught'];
    if (seg.kind === 'city') {
      for (let i = 0; i < seg.bugs.length; i++) {
        if (n.bugs.includes(i)) continue;
        const [bx, by] = bugPos(seg, i, n.t);
        if (Math.hypot(n.x - bx, n.y - by) < seg.bugR) n.bugs = [...n.bugs, i];
      }
    }
    if (n.x >= seg.len) return [n, seg.kind === 'city' && n.bugs.length < seg.need ? 'hungry' : 'ok'];
    return [n, null];
  }
  /** 小蟲會上下飄。 */
  function bugPos(seg, i, t) { const [x, y] = seg.bugs[i]; return [x + 1.2 * Math.sin(t * 1.7 + i), y + 1.6 * Math.sin(t * 2.3 + i * 1.9)]; }

  /** 從熱氣流往前滑，要爬到多高才過得了下一座山（加一點安全距離）。 */
  function neededHeight(seg, fromX) {
    const B = BIRDS.eagle, next = (seg.thermals || []).find((th) => th.x - th.w / 2 > fromX + 1);
    const until = next ? next.x : seg.len;
    let need = 0;
    for (let x = fromX; x <= until; x += 2) need = Math.max(need, groundAt(seg, x) + 4 + ((x - fromX) / B.vx) * B.sink);
    return need;
  }

  // ---------- 隊長示範（也是模擬「照對的做法」的玩家） ----------
  /** p：可以加「沒經驗」的誤差（reaction 反應慢、foxEarly 起飛提早幾公尺、hold 按住多久的倍數、leave 提早離開熱氣流幾公尺）。 */
  function autopilot(s, seg, mem = {}, p = {}) {
    const B = BIRDS[seg.bird];
    if (seg.kind === 'sea') {
      const ahead = seg.big.find((b) => b + 3 > s.x);
      const clear = seg.bigH + 1.2 + (p.margin || 0);
      let flap = false;
      if (ahead !== undefined && s.y < clear) {
        const need = (clear - s.y) / B.climb + 0.45;
        flap = ahead - s.x < need * B.vx + (p.early || 0);
      }
      if (s.y < seaAt(seg, s.x + 4, s.t) + 0.9) flap = true;
      return { flap };
    }
    if (seg.kind === 'mountain') {
      const th = thermalAt(seg, s.x);
      if (th) {
        if (mem.th !== th.x) { mem.th = th.x; mem.need = Math.min(th.top - 1, neededHeight(seg, th.x + th.w / 2) - (p.leave || 0)); }
        if (s.y < mem.need) return { circ: true };
        return { circ: false };
      }
      return { flap: s.y < groundAt(seg, s.x + 10) + 2 && (p.panic ?? true) };
    }
    if (seg.kind === 'forest') {
      if (s.ground) {
        const f = seg.foxes.find((x) => x + seg.foxR > s.x);
        if (f === undefined) return { flap: false };
        const d = f - s.x, at = 12 + (p.foxEarly || 0);
        if (d < at && s.st > 0.6) { mem.hold = 0.75 * (p.hold || 1); return { flap: true }; }
        return { flap: false };
      }
      if (mem.hold > 0 && s.flapT < 3) { mem.hold -= 1 / 60; return { flap: true }; }
      return { flap: false };
    }
    // city：追最近的一群蟲，太低就拉高
    let best = null;
    for (let i = 0; i < seg.bugs.length; i++) { if (s.bugs.includes(i)) continue; const [bx, by] = bugPos(seg, i, s.t); if (bx > s.x + 1 && (!best || bx < best[0])) best = [bx, by]; }
    const want = best ? best[1] : 24;
    return { flap: s.y < want - 0.3 + (p.aimErr || 0) || s.y < seg.roof + 3 };
  }
  /** 從頭到尾跑一關（最後一關四段接力）。policy(s, seg, mem) 回傳輸入。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i); let time = 0;
    for (let k = 0; k < lv.segs.length; k++) {
      const seg = lv.segs[k]; let s = startSeg(seg); const mem = {};
      for (let n = 0; n < 60 * 120; n++) {
        const inp = policy(s, seg, mem);
        const [ns, r] = step(s, inp, dt, seg); s = ns; time += dt;
        if (r === 'ok') break;
        if (r) return { result: r, seg: k, s, time };
        if (n === 60 * 120 - 1) return { result: 'timeout', seg: k, s, time };
      }
    }
    return { result: 'ok', time };
  }
  /** 星星：剩下的體力越多越好（雨燕看多吃幾隻蟲；接力看選錯幾次）。 */
  function stars(seg, s, wrong = 0, relay = false) {
    if (relay) return wrong === 0 ? 3 : wrong === 1 ? 2 : 1;
    if (seg.kind === 'city') return s.bugs.length >= seg.need + 5 ? 3 : s.bugs.length >= seg.need + 2 ? 2 : 1;
    return s.st >= 0.5 ? 3 : s.st >= 0.25 ? 2 : 1;
  }

  // ---------- 玩法二：造一隻會飛的鳥 ----------
  // w：重量（遊戲單位）；其他是這個零件的特性。
  const PARTS = {
    bone: [
      { id: 'solid', w: 30 },                  // 實心骨頭：很重
      { id: 'empty', w: 8, weak: true },       // 空心、裡面什麼都沒有：輕，可是一用力就凹
      { id: 'strut', w: 10 },                  // 空心＋交叉的小梁：又輕又強
    ],
    chest: [
      { id: 'flat', w: 6, power: 45 },         // 平平的胸骨，只黏得住小小的胸肌
      { id: 'keel', w: 18, power: 100 },       // 龍骨突，撐起大大的飛行肌
    ],
    breath: [
      { id: 'bellows', w: 6, o2: 0.5 },        // 像我們：空氣一進一出
      { id: 'airsac', w: 6, o2: 1 },           // 氣囊：新鮮空氣單向穿過肺
    ],
    mouth: [
      { id: 'teeth', w: 20, front: true },     // 牙齒和厚重的下巴：重量都在頭的前面
      { id: 'beak', w: 8 },                    // 輕的喙，磨碎食物交給身體中間的砂囊
    ],
    feather: [
      { id: 'down', w: 6, lift: 0.2 },         // 蓬鬆的絨羽：保暖，撐不住空氣
      { id: 'loose', w: 6, lift: 0.5 },        // 羽枝沒勾住：空氣從縫裡漏走
      { id: 'zip', w: 6, lift: 1 },            // 羽小枝的小鉤子勾在一起，像魔鬼氈
    ],
  };
  const SLOTS = ['bone', 'chest', 'breath', 'mouth', 'feather'];
  const MAX_W = 60, MIN_POWER = 80;
  const part = (slot, id) => { const p = (PARTS[slot] || []).find((x) => x.id === id); if (!p) throw new RangeError('part'); return p; };
  const weightOf = (pick) => SLOTS.reduce((a, k) => a + (pick[k] ? part(k, pick[k]).w : 0), 0);
  /** 試飛：依照飛的順序檢查，回傳第一個出問題的地方（全部沒問題就是 ok）。 */
  function testFlight(pick) {
    for (const k of SLOTS) if (!pick[k]) return 'missing';
    if (weightOf(pick) > MAX_W) return 'heavy';                       // 起飛：太重
    if (part('chest', pick.chest).power < MIN_POWER) return 'weak';     // 起飛：拍不動
    if (part('feather', pick.feather).lift < 1) return 'leaky';         // 起飛：漏風
    if (part('mouth', pick.mouth).front) return 'nose';                 // 飛起來：頭太重，往前栽
    if (part('bone', pick.bone).weak) return 'snap';                    // 用力爬升：骨頭凹了
    if (part('breath', pick.breath).o2 < 1) return 'breath';            // 飛遠：喘不過氣
    return 'ok';
  }
  const FAILS = ['heavy', 'weak', 'leaky', 'nose', 'snap', 'breath'];

  const api = { BIRDS, BIRD_IDS, KIND_BIRD, LEVELS, level, groundAt, seaAt, floorAt, thermalAt, liftAt, startSeg, start, step, bugPos, neededHeight, autopilot, simulate, stars, PARTS, SLOTS, MAX_W, MIN_POWER, part, weightOf, testFlight, FAILS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WingModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
