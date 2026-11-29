'use strict';
// 地球的五件空氣衣：各層的高度和溫度、「高空氣球任務」的規則（越高氣壓越低、氣球越脹，太高會爆），
// 還有「流星終結者」的規則。純函式，可以直接用 node 測，畫面在 atmos.js。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // 在一串 [x, y] 點之間直線內插
  function lerpTable(table, x) {
    if (x <= table[0][0]) return table[0][1];
    for (let i = 1; i < table.length; i++) {
      const [x1, y1] = table[i], [x0, y0] = table[i - 1];
      if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return table[table.length - 1][1];
  }

  // ---------- 五件空氣衣（高度單位：公里；邊界都是「大約」，會隨緯度和季節變） ----------
  const LAYERS = [
    { id: 'tropo', bottom: 0, top: 12 },      // 對流層：平均約 12 公里（NASA），赤道比較高、兩極比較低
    { id: 'strato', bottom: 12, top: 50 },    // 平流層：到大約 50 公里
    { id: 'meso', bottom: 50, top: 85 },      // 中氣層：到大約 85 公里（UCAR；NASA 有的頁面寫 80）
    { id: 'thermo', bottom: 85, top: 600 },   // 增溫層：頂端約 500–1000 公里，這裡取 600
    { id: 'exo', bottom: 600, top: 1000 },    // 外氣層：慢慢變成太空
  ];
  const layerIndex = (km) => { const i = LAYERS.findIndex((l) => km < l.top); return i < 0 ? LAYERS.length - 1 : i; };
  const layerAt = (km) => LAYERS[layerIndex(km)];
  // 溫度（°C）：先降、在平流層回升、中氣層頂最冷、增溫層又變很高（平均狀況的示意）
  const TEMP = [[0, 15], [12, -56], [20, -56], [47, -3], [51, -3], [85, -90], [90, -90], [100, -75], [120, 90], [150, 360], [200, 580], [300, 700], [400, 720], [600, 730]];
  const tempAt = (km) => (km > 600 ? null : lerpTable(TEMP, Math.max(0, km)));

  // ---------- 氣壓：NASA 格倫研究中心的「地球大氣模型」（給學生用的公式） ----------
  /** 這個高度的氣壓（百帕）。地面約 1013，5.5 公里大約剩一半，30 公里只剩大約 1%。 */
  function pressure(km) {
    const h = Math.max(0, km) * 1000;
    let kpa;
    if (h < 11000) { const t = 15.04 - 0.00649 * h; kpa = 101.29 * Math.pow((t + 273.1) / 288.08, 5.256); }
    else if (h < 25000) kpa = 22.65 * Math.exp(1.73 - 0.000157 * h);
    else { const t = -131.21 + 0.00299 * h; kpa = 2.488 * Math.pow((t + 273.1) / 216.6, -11.388); }
    return kpa * 10;
  }
  const P0 = pressure(0);
  /** 氣球的直徑是地面的幾倍：外面的空氣越稀薄（氣壓越低），裡面的氦氣就把氣球撐得越大。
   *  體積和氣壓成反比（溫度的影響忽略），直徑是體積的立方根。gas 是剩下的氦氣（1＝全部）。 */
  const sizeAt = (km, gas = 1) => Math.cbrt(Math.max(0.05, gas) * P0 / pressure(km));
  /** 這顆氣球（脹到 burst 倍會爆）帶著 gas 的氦氣，大約飛到幾公里會爆。 */
  function burstKm(burst, gas = 1) {
    let lo = 0, hi = 80;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (sizeAt(m, gas) >= burst) hi = m; else lo = m; }
    return hi;
  }

  // ---------- 高空氣球任務 ----------
  // 速度單位是「公里／遊戲秒」：真的探空氣球每秒大約爬 5 公尺，遊戲裡快轉很多倍。
  // 往上的力量：lift×氦氣 − 吊籃 − 沙包。丟沙包就變輕（往上），放氦氣就變重（往下）。
  const SAND_RATE = 0.9;    // 按住「丟沙包」：每秒丟掉多少沙包（每 1 份沙包＝每秒 1 公里的速度）
  const VENT_RATE = 0.11;   // 按住「放氦氣」：每秒放掉多少氦氣
  const GAS_MIN = 0.3;      // 氦氣不能放光
  const TAU = 0.6;          // 速度跟上「該有的速度」要多久
  const TROPO = 12;         // 對流層頂：下面有亂流（氣流上下推），上面的平流層很穩
  const FILM = 6;           // 每次飛行有幾張底片
  const JUMP_V = 0.35;      // 第 4 關：速度慢到這裡以內才可以跳
  const PLANE_DY = 0.75, PLANE_DT = 0.35;   // 客機：上下多近、時間多近算撞上
  // 關卡。len：飛多久（秒）。burst：氣球脹到幾倍會爆。storms：雷雨雲（從地面附近一直長到 top 公里）。
  // planes：客機在 t 秒經過氣球、在 alt 公里。shots：要拍的東西（t0–t1 秒之間、lo–hi 公里之內按📸），main 是一定要拍到的。
  // route：隊長示範的路線（也是失敗後出現的「建議路線」）。
  const LEVELS = [
    { id: 'first', len: 30, lift: 8, sand: 5, v0: 0.5, burst: 2.7, gust: false, night: false, storms: [], planes: [],
      shots: [{ id: 'cloud', t0: 4, t1: 10, lo: 2, hi: 4 }, { id: 'everest', t0: 14, t1: 19.5, lo: 9, hi: 11 }, { id: 'jet', t0: 22, t1: 28.5, lo: 9.5, hi: 11.5, main: true }],
      route: [[0, 0], [5, 3], [9, 3.4], [14, 9.6], [19, 10], [24, 10.4], [30, 10.4]] },
    { id: 'storm', len: 40, lift: 8, sand: 5.6, v0: 0.5, burst: 4, gust: true, night: false,
      storms: [{ t0: 9, t1: 15, top: 12.5 }, { t0: 20, t1: 27, top: 13 }], planes: [],
      shots: [{ id: 'anvil', t0: 9, t1: 15, lo: 13, hi: 16.5 }, { id: 'ozone', t0: 24, t1: 36, lo: 20, hi: 26, main: true }, { id: 'blue', t0: 30, t1: 39, lo: 26.5, hi: 28.5 }],
      route: [[0, 0], [8, 14.2], [13, 14.8], [19, 15.5], [25, 22.5], [29, 24], [33, 27.3], [40, 27.3]] },
    { id: 'night', len: 42, lift: 8, sand: 5.2, v0: 0.5, burst: 4.3, gust: true, night: true, meteors: true, storms: [],
      planes: [{ t: 7, alt: 10 }, { t: 13, alt: 11.8 }],
      shots: [{ id: 'plane', t0: 12, t1: 17, lo: 12.6, hi: 15.5 }, { id: 'meteor', t0: 18, t1: 41, lo: 16, hi: 29, main: true, meteor: true }, { id: 'aurora', t0: 28, t1: 39, lo: 23, hi: 29 }],
      route: [[0, 0], [7, 7.6], [12, 13.6], [16, 14], [21, 18], [27, 21], [32, 25.5], [42, 25.5]] },
    { id: 'stratos', len: 60, lift: 8, sand: 6, v0: 0.5, burst: 7.5, gust: true, night: false, jump: true,
      storms: [{ t0: 8, t1: 13, top: 11 }], planes: [{ t: 17, alt: 15 }],
      shots: [{ id: 'ozone4', t0: 21, t1: 31, lo: 20, hi: 26 }, { id: 'curve', t0: 31, t1: 42, lo: 33, hi: 37.5 }, { id: 'jump', t0: 38, t1: 60, lo: 38, hi: 40, main: true, jump: true }],
      route: [[0, 0], [8, 12], [13, 13.8], [17, 17.5], [24, 23], [30, 29], [36, 35.5], [42, 39], [60, 39]] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const loadOf = (lv) => lv.lift - lv.sand - lv.v0;   // 吊籃和儀器的重量（讓一開始慢慢往上飄）
  function start(i) {
    const lv = level(i);
    return { t: 0, alt: 0, v: 0, gas: 1, sand: lv.sand, film: FILM, got: [], up: false, vent: false, done: false };
  }
  /** 現在「該有的速度」：越輕越快往上，越重越快往下。 */
  const vTerm = (s, lv) => lv.lift * s.gas - loadOf(lv) - s.sand;
  /** 對流層裡的亂流：氣流把氣球上下推（固定的波，示範每次都一樣）；平流層沒有。 */
  const gustAt = (t, alt, lv) => (lv.gust && alt < TROPO ? 0.55 * Math.sin(t * 1.9) * Math.sin(t * 0.7 + 1) * clamp((TROPO - alt) / 2, 0, 1) : 0);
  /** 往前算 dt 秒。input：up（按住丟沙包）、vent（按住放氦氣）。回傳新的狀態，不改舊的。 */
  function step(s, input, dt, lv) {
    const n = { ...s, t: s.t + dt };
    n.up = !!input.up && s.sand > 0;
    n.vent = !!input.vent && s.gas > GAS_MIN;
    if (n.up) n.sand = Math.max(0, s.sand - SAND_RATE * dt);
    if (n.vent) n.gas = Math.max(GAS_MIN, s.gas - VENT_RATE * dt);
    const want = vTerm(n, lv) + gustAt(n.t, s.alt, lv);
    n.v = s.v + (want - s.v) * Math.min(1, dt / TAU);
    n.alt = Math.max(0, s.alt + n.v * dt);
    return n;
  }
  const size = (s) => sizeAt(s.alt, s.gas);
  /** 0–1：離爆掉還有多遠（1＝要爆了）。 */
  const stretch = (s, lv) => clamp((size(s) - 1) / (lv.burst - 1), 0, 1);
  const meteorOn = (t) => ((t - 0.4) % 2.3 + 2.3) % 2.3 < 0.95;   // 流星一閃一閃（遊戲設定）
  const inShot = (s, sh) => s.t >= sh.t0 && s.t <= sh.t1 && s.alt >= sh.lo && s.alt <= sh.hi;
  /** 現在按📸會拍到什麼：拍到的 id、'shaky'（第 4 關在對的高度但還在晃）、'wait'（流星還沒出現）或 'air'（什麼都沒有）。 */
  function aim(s, lv) {
    let why = 'air';
    for (const sh of lv.shots) {
      if (s.got.includes(sh.id) || !inShot(s, sh)) continue;
      if (sh.jump && Math.abs(s.v) > JUMP_V) { why = 'shaky'; continue; }
      if (sh.meteor && !meteorOn(s.t)) { why = 'wait'; continue; }
      return sh.id;
    }
    return why;
  }
  /** 按下📸：回傳 {s, hit}。拍到了就收進 got；拍到空氣會用掉一張底片。 */
  function shoot(s, lv) {
    if (s.film <= 0) return { s, hit: 'nofilm' };
    const hit = aim(s, lv);
    if (hit === 'shaky' || hit === 'wait') return { s, hit };
    const n = { ...s, film: s.film - 1, got: hit === 'air' ? s.got : [...s.got, hit] };
    return { s: n, hit };
  }
  const mainShot = (lv) => lv.shots.find((x) => x.main);
  /** 有沒有結束：pop 脹破、storm 撞進雷雨雲、plane 撞到客機、ground 掉回地面、missed 沒拍到任務照片、ok 成功。 */
  function checkEnd(s, lv) {
    if (size(s) >= lv.burst) return 'pop';
    for (const st of lv.storms) if (s.t >= st.t0 && s.t <= st.t1 && s.alt < st.top) return 'storm';
    for (const p of lv.planes) if (Math.abs(s.t - p.t) < PLANE_DT && Math.abs(s.alt - p.alt) < PLANE_DY) return 'plane';
    if (s.t > 2 && s.alt <= 0.02 && s.v < 0) return 'ground';
    if (s.got.includes(mainShot(lv).id)) return lv.jump ? 'ok' : s.t >= lv.len ? 'ok' : null;
    if (s.t >= lv.len) return 'missed';
    return null;
  }
  /** 星星：成功就有 1 顆，每多拍到一張加 1 顆（最多 3 顆）。 */
  const stars = (s, lv) => Math.min(3, lv.shots.filter((x) => s.got.includes(x.id)).length);
  const routeAt = (lv, t) => lerpTable(lv.route, t);
  /** 隊長示範：照路線飛，速度太慢就丟沙包、太快就放氦氣，能拍就拍。 */
  function autopilot(s, lv) {
    const slope = (routeAt(lv, s.t + 2) - routeAt(lv, s.t + 0.6)) / 1.4;
    let err = routeAt(lv, s.t + 0.4) - s.alt; if (Math.abs(err) < 0.4) err = 0;
    const want = clamp(slope + err * 0.45, -2.2, 2.4), vt = vTerm(s, lv), hit = aim(s, lv);
    return { up: vt < want - 0.1, vent: vt > want + 0.1, shoot: hit !== 'air' && hit !== 'shaky' && hit !== 'wait' };
  }
  /** 從頭到尾跑一次：policy(s, lv) 回傳 {up, vent, shoot}。回傳結果和最後的狀態。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i);
    let s = start(i);
    for (let k = 0; k < 60 * 120; k++) {
      const inp = policy(s, lv);
      if (inp.shoot) s = shoot(s, lv).s;
      const end = checkEnd(s, lv); if (end) return { result: end, s };
      s = step(s, inp, dt, lv);
      const end2 = checkEnd(s, lv); if (end2) return { result: end2, s };
    }
    return { result: 'timeout', s };
  }
  // 真實事件紀錄卡（日期都查證過）
  const RECORDS = [
    { id: 'sonde', date: '' },             // 探空氣球：每天兩次，飛到大約 30 公里就脹破（失敗也拿得到）
    { id: 'montgolfier', date: '1783-11-21' }, // 第一次有人搭熱氣球自由飛行（巴黎）
    { id: 'teisserenc', date: '1902-04-28' },  // 德博爾宣布：用氣球發現溫度不再往下降的那一層（平流層）
    { id: 'piccard', date: '1931-05-27' },     // 皮卡德和基弗第一次進入平流層（15,781 公尺）
    { id: 'stratos', date: '2012-10-14' },     // 鮑姆加特納從 38,969 公尺高的氣球跳下來
    { id: 'chelyabinsk', date: '2013-02-15' }, // 車里雅賓斯克大火球（第二個玩法）
  ];

  // ---------- 流星終結者 ----------
  const SKY_TOP = 125;         // 這一頁畫 0–125 公里，照比例
  const GLOW_KM = 100;         // 大約從這個高度開始發亮
  // endKm：在多高燒完或炸開。沙粒和小石頭在中氣層；汽車大的到更低才燒完；房子大的（約 20 公尺）在二、三十公里高炸開，碎片落地。
  // 確切高度要看石頭的材質、速度和角度，這些數字是遊戲設定。
  const ROCKS = [
    { id: 'sand', endKm: 80, outcome: 'high', r: 2.4, power: 0 },
    { id: 'pebble', endKm: 65, outcome: 'high', r: 4.5, power: 0.12 },
    { id: 'car', endKm: 35, outcome: 'low', r: 9, power: 0.5 },
    { id: 'house', endKm: 27, outcome: 'ground', r: 15, power: 1 },
  ];
  const OUTCOMES = ['high', 'low', 'ground'];
  const rock = (id) => { const r = ROCKS.find((x) => x.id === id); if (!r) throw new RangeError('rock'); return r; };
  /** 這顆石頭會怎麼樣。air=false 是「脫掉空氣衣」：不會發光也不會變小，直接撞上地面。 */
  function fall(id, air = true) {
    const r = rock(id);
    return air ? { endKm: r.endKm, outcome: r.outcome, glowKm: GLOW_KM, layer: layerAt(r.endKm).id, ground: r.outcome === 'ground' }
      : { endKm: 0, outcome: 'crater', glowKm: null, layer: null, ground: true };
  }
  /** 掉到 km 這個高度時，石頭還剩多少（1＝完整，0＝燒光）。 */
  function rockLeft(id, km, air = true) {
    if (!air || km >= GLOW_KM) return 1;
    const r = rock(id), heat = clamp((GLOW_KM - km) / (GLOW_KM - r.endKm), 0, 1);
    return r.outcome === 'ground' ? 1 - 0.8 * heat : 1 - heat ** 1.6;
  }
  /** 有多亮、多燙（0–1）：越接近燒完的地方越亮。 */
  const heatAt = (id, km, air = true) => (!air || km >= GLOW_KM ? 0 : clamp((GLOW_KM - km) / (GLOW_KM - rock(id).endKm), 0, 1));
  const guessRight = (id, guess) => rock(id).outcome === guess;
  const TESTS = [...ROCKS.map((r) => r.id), 'moon'];   // 四顆石頭，加上「沒穿空氣衣」

  const api = { LAYERS, layerIndex, layerAt, TEMP, tempAt, pressure, P0, sizeAt, burstKm,
    SAND_RATE, VENT_RATE, GAS_MIN, TAU, TROPO, FILM, JUMP_V, PLANE_DY, PLANE_DT, LEVELS, level, loadOf, start, vTerm, gustAt, step, size, stretch, meteorOn, inShot, aim, shoot, mainShot, checkEnd, stars, routeAt, autopilot, simulate, RECORDS,
    SKY_TOP, GLOW_KM, ROCKS, OUTCOMES, rock, fall, rockLeft, heatAt, guessRight, TESTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AtmosModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
