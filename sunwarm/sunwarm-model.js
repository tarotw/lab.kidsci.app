'use strict';
// 翻車魚的深潛與曬太陽：潛到冰冷的深海吃水母、體溫往下掉，浮到海面側躺曬太陽回溫、讓海鳥啄掉寄生蟲，
// 躲開塑膠袋和流刺網，最後跨過赤道長途旅行（深潛覓食）；再到身體大解密：舵鰭、大魚小魚誰先變冷、長大六千萬倍、真的假的（身體大解密）。
// 純函式，可以用 node 測，畫面在 sunwarm.js。所有數字都是遊戲的設定，不是真的測量值。
(function (root) {
  // ---------- 海水 ----------
  const MIX = 40;        // 表層混合層的底（公尺，遊戲設定）：上面都是表層水溫
  const DEEP = 130;      // 斜溫層的底：再下面都是深海水溫
  const MAXD = 300;      // 最深能潛到幾公尺（畫面的底）
  // ---------- 翻車魚 ----------
  const FAIL = 12;       // 體溫低過這條線：冷到游不動（遊戲設定）
  const WARN = 14;       // 藍色警戒線：星星要一直在這條線上面
  const OK = 15.5;       // 體溫在這以上游得最快；越冷游得越慢
  const START_TB = 18;   // 一開始的體溫
  const K0 = 0.107;      // 換熱快慢（每秒），100 公斤的魚；越大的魚換得越慢：× (質量/100)^(-1/3)
  const WARM_MUL = 2;    // 回溫比變冷快 2 倍（研究發現翻車魚回溫比較快）
  const BASK_MUL = 1.5;  // 側躺在海面曬太陽：身體貼著溫暖的表層水，換熱再快一點
  const SUN = 3;         // 曬太陽：太陽讓目標溫度再高 3 度
  const BASK_ON = 0.4;   // 在海面停多久才算「側躺曬太陽」（秒）
  const VDOWN = 75, VUP = 70;   // 往下潛／往上浮的最快速度（遊戲的公尺／秒）
  const SWIM = 1, BASK_SWIM = 0.4;   // 往前游的速度（遊戲格／秒）；曬太陽時只是漂著
  const EAT_X = 0.34, EAT_D = 24;    // 碰到水母：前後 0.34 格、上下 24 公尺以內
  const BAG_X = 0.24, BAG_D = 13;     // 碰到塑膠袋
  const NET_D = 40;                  // 流刺網從海面垂到 40 公尺
  const M_NET = NET_D + 32;          // 隊長示範：網子那一段至少待在這麼深
  const BIRD_ON = 1;     // 曬太陽多久海鳥才會飛來（秒）
  const CLEAN = 16;      // 海鳥每秒啄掉的寄生蟲
  const ROUTE = { from: 23, mid: 29, to: 24, km: 6952, days: 240 };   // 最後一關的表層水溫：台灣東部外海 → 赤道 → 南太平洋

  // 關卡：mass 魚有多重（公斤）、ts 表層水溫、td 深海水溫、jelly 水母在多深、gap 水母的間隔、goal 要吃幾隻、time 幾秒內、par 星星時間、
  // para 寄生蟲每秒變多多少、bags 塑膠袋的間隔、nets 流刺網的間隔
  const LEVELS = [
    { id: 'snack', mass: 60, ts: 20, td: 9, jelly: [55, 150], gap: 1.3, goal: 6, time: 50, par: 30, para: 0, seed: 11 },
    { id: 'deep', mass: 250, ts: 21, td: 6, jelly: [160, 270], gap: 1.4, goal: 10, time: 85, par: 55, para: 0, seed: 23 },
    { id: 'clean', mass: 600, ts: 21, td: 6, jelly: [150, 270], gap: 1.4, goal: 12, time: 95, par: 62, para: 2.6, seed: 37 },
    { id: 'trash', mass: 800, ts: 22, td: 6, jelly: [150, 270], gap: 1.35, goal: 12, time: 105, par: 72, para: 1.4, bags: 4.2, nets: 17, seed: 41 },
    { id: 'trek', mass: 1000, route: true, ts: 23, td: 5, jelly: [160, 285], gap: 1.3, goal: 18, time: 130, par: 80, para: 1.4, bags: 4, nets: 19, seed: 53 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 會重複的亂數（同一關每次的水母都一樣）。 */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** 這一關的海：水母、塑膠袋、流刺網（位置用「遊戲格」，深度用公尺）。 */
  function world(i) {
    const l = level(i), r = rng(l.seed), end = l.time * SWIM + 8;
    const jellies = [], bags = [], nets = [];
    if (l.nets) for (let x = l.nets - 4; x < end; x += l.nets) nets.push({ x0: x, x1: x + 5 });
    const inNet = (x) => nets.some((n) => x > n.x0 - 2.8 && x < n.x1 + 0.6);   // 網子前後不放塑膠袋
    for (let k = 0, x = 3; x < end; k++, x = 3 + k * l.gap + (r() - 0.5) * 0.3) {
      const [a, b] = l.jelly; jellies.push({ x, d: Math.round(a + (b - a) * r()) });
    }
    if (l.bags) for (let x = 6; x < end; x += l.bags * (0.8 + 0.4 * r())) { if (!inNet(x)) bags.push({ x, d: Math.round(22 + 88 * r()) }); }
    return { jellies, bags, nets };
  }
  const WORLDS = LEVELS.map((_, i) => world(i));
  /** 表層水溫：最後一關跟著旅程變（越接近赤道越暖）。u＝旅程走了幾成（0–1）。 */
  function surfaceT(i, u = 0) {
    const l = level(i);
    if (!l.route) return l.ts;
    const k = Math.min(1, Math.max(0, u));
    return k < 0.5 ? ROUTE.from + (ROUTE.mid - ROUTE.from) * Math.sin(Math.PI * k) : ROUTE.to + (ROUTE.mid - ROUTE.to) * Math.sin(Math.PI * k);
  }
  /** 在深度 d 的水溫：表層 → 斜溫層慢慢變冷 → 深海。 */
  function waterT(i, d, u = 0) {
    const ts = surfaceT(i, u), td = level(i).td;
    if (d <= MIX) return ts;
    if (d >= DEEP) return td;
    return ts + (td - ts) * ((d - MIX) / (DEEP - MIX));
  }
  /** 換熱快慢：越大的魚越慢（體積大、表面積相對小）。 */
  const kOf = (mass) => K0 * Math.pow(mass / 100, -1 / 3);
  /** 體溫往水溫靠近（牛頓冷卻）：熱只會從暖的那邊流到冷的那邊。 */
  function heat(tb, tw, mass, dt, bask = false) {
    let k = kOf(mass), target = tw;
    if (tw > tb) k *= WARM_MUL;
    if (bask) { target = tw + SUN; k *= BASK_MUL; if (target > tb) k = Math.max(k, kOf(mass) * WARM_MUL * BASK_MUL); }
    return target + (tb - target) * Math.exp(-k * dt);
  }
  /** 越冷游得越慢（0.45–1）。 */
  const speedOf = (tb) => Math.min(1, Math.max(0.45, (tb - FAIL) / (OK - FAIL)));
  /** 旅程走了幾成：最後一關每吃一隻水母就有力氣再游一段（吃飽＝到終點）；其他關看時間。 */
  const progress = (s, i) => Math.min(1, level(i).route ? s.eaten / level(i).goal : s.t / level(i).time);

  function start(i) {
    level(i);
    return { t: 0, x: 0, d: 0, vy: 0, tb: START_TB, minTb: START_TB, eaten: 0, got: [], para: level(i).para ? 20 : 0, maxPara: 0, bask: 0, basks: 0, birdT: 0, pecks: 0, res: null, ap: 'down', lastEat: -1 };
  }
  const inNet = (i, x) => WORLDS[i].nets.find((n) => x >= n.x0 && x <= n.x1) || null;
  /** 往前算 dt 秒。input：dive（按住＝往下潛，放開＝往上浮）。回傳新的狀態。 */
  function step(s, input, dt, i) {
    if (s.res) return s;
    const l = level(i), W = WORLDS[i];
    const n = { ...s, t: s.t + dt };
    if (input.ap) n.ap = input.ap;
    const dive = !!input.dive, spd = speedOf(s.tb);
    // 上下游：按住往下、放開往上；越冷越慢
    const target = dive ? VDOWN * spd : -VUP * spd;
    n.vy = s.vy + (target - s.vy) * Math.min(1, dt * 5);
    n.d = s.d + n.vy * dt;
    if (n.d <= 0) { n.d = 0; if (n.vy < 0) n.vy = 0; }
    if (n.d >= MAXD) { n.d = MAXD; if (n.vy > 0) n.vy = 0; }
    // 在海面側躺曬太陽
    const top = n.d <= 1.5 && !dive;
    n.bask = top ? s.bask + dt : 0;
    const basking = n.bask >= BASK_ON;
    if (basking && s.bask < BASK_ON) n.basks = s.basks + 1;
    n.x = s.x + dt * (top ? BASK_SWIM : SWIM * (0.55 + 0.45 * spd));
    // 體溫
    const u = progress(n, i), tw = waterT(i, n.d, u);
    n.tb = heat(s.tb, tw, l.mass, dt, basking);
    n.minTb = Math.min(s.minTb, n.tb);
    // 寄生蟲：慢慢變多；曬太陽一下子，海鳥就飛來啄掉
    if (l.para) {
      let p = s.para + l.para * dt;
      if (basking && n.bask >= BIRD_ON) { p -= CLEAN * dt; n.birdT = s.birdT + dt; if (Math.floor(n.birdT / 0.45) !== Math.floor(s.birdT / 0.45)) n.pecks = s.pecks + 1; }
      n.para = Math.min(100, Math.max(0, p)); n.maxPara = Math.max(s.maxPara, n.para);
    }
    // 吃水母
    for (let k = 0; k < W.jellies.length; k++) {
      const j = W.jellies[k];
      if (j.x > n.x + EAT_X) break;
      if (Math.abs(j.x - n.x) < EAT_X && Math.abs(j.d - n.d) < EAT_D && !s.got.includes(k)) { n.got = n.got.concat(k); n.eaten = n.eaten + 1; n.lastEat = k; }
    }
    // 結果
    if (W.bags.some((b) => Math.abs(b.x - n.x) < BAG_X && Math.abs(b.d - n.d) < BAG_D)) n.res = 'bag';
    else if (n.d < NET_D && inNet(i, n.x)) n.res = 'net';
    else if (n.tb < FAIL) n.res = 'cold';
    else if (l.para && n.para >= 100) n.res = 'para';
    else if (n.eaten >= l.goal) n.res = 'win';
    else if (n.t >= l.time) n.res = 'hungry';
    return n;
  }
  /** 星星：吃飽 1 顆；在星星時間內 1 顆；體溫一直在藍線上面 1 顆。 */
  function stars(s, i) {
    if (s.res !== 'win') return 0;
    return 1 + (s.t <= level(i).par ? 1 : 0) + (s.minTb >= WARN ? 1 : 0);
  }
  /** 隊長示範／自動過關：冷了就上去曬太陽，暖了就往下追水母，躲開塑膠袋和流刺網。 */
  function autopilot(s, i) {
    const l = level(i), W = WORLDS[i];
    let ap = s.ap;
    const ts = surfaceT(i, progress(s, i));
    const net = W.nets.find((nt) => s.x < nt.x1 + 0.3 && nt.x0 - s.x < 2.6);
    const netSoon = W.nets.find((nt) => s.x < nt.x0 && nt.x0 - s.x < 5.5);
    if (ap === 'down' && s.tb < WARN + 0.5 + (s.d / 70) * kOf(l.mass) * Math.max(0, s.tb - l.td) * 0.6 && !net) ap = 'up';
    if (ap === 'down' && l.para && s.para > 60 && !net) ap = 'up';
    if (ap === 'up' && s.bask > 0 && s.tb >= Math.min(ts + 1.5, 19.5) && (!l.para || s.para < 18)) ap = 'down';
    if (ap === 'up' && netSoon && s.tb > WARN + 2.4 && (!l.para || s.para < 70) && s.bask > 0) ap = 'down';
    let goal;
    if (ap === 'up') goal = 0;
    else {
      const j = W.jellies.find((jj, k) => jj.x > s.x + 0.05 && !s.got.includes(k) && (jj.x - s.x) * 75 > Math.abs(jj.d - s.d) * 0.55);
      goal = j ? j.d : (l.jelly[0] + l.jelly[1]) / 2;
    }
    if (net) goal = s.tb > WARN + 2.5 ? Math.max(goal, 85) : 85;
    let dive = goal <= 0 ? false : s.d < goal - 4;
    // 塑膠袋：在前面、高度差不多，就往離它遠的那邊游
    const bag = W.bags.find((b) => b.x - s.x > -0.3 && b.x - s.x < 1.8 && Math.abs(b.d - s.d) < 58);
    if (bag) {
      const below = bag.d >= s.d;
      const hold = below ? bag.d - 42 : bag.d + 42;   // 在袋子上面或下面等它過去
      if (below ? goal > hold : goal < hold) dive = below ? s.d < hold : s.d < hold;
      if (below && bag.d < 46) dive = false;
    }
    if (net && s.d < M_NET) dive = true;   // 流刺網那一段：不要浮上去
    return { dive, ap };
  }

  // ---------- 身體大解密 ----------
  /** 大魚小魚冷水挑戰：同樣從 rewarm 度丟進 cold 度的水，t 秒後的體溫。 */
  const coolTo = (mass, t, t0 = START_TB, tw = 6) => tw + (t0 - tw) * Math.exp(-kOf(mass) * t);
  const PAIR = [20, 1000];   // 比一比的兩條魚（公斤）
  /** 長大：從剛孵出來 2.5 毫米長到 3.25 公尺（紀錄那一條）。g 從 0 到 1（用對數算）。 */
  const L0 = 0.0025, L1 = 3.25;
  const lengthAt = (g) => L0 * Math.pow(L1 / L0, Math.min(1, Math.max(0, g)));
  const GROW = [   // 長到這個長度（公尺）會看到的里程碑
    { id: 'hatch', len: 0.0025 }, { id: 'spiky', len: 0.006 }, { id: 'clavus', len: 0.05 }, { id: 'kid', len: 0.6 }, { id: 'adult', len: 1.8 }, { id: 'record', len: 3.25 },
  ];
  const PARTS = ['clavus', 'dorsal', 'anal', 'organs', 'skin'];   // 身體大解密要點的地方
  const QUIZ = [{ id: 'eggs', ans: true }, { id: 'tail', ans: false }, { id: 'bite', ans: false }, { id: 'bag', ans: true }, { id: 'hood', ans: true }];
  const RECORDS = [{ id: 'study' }, { id: 'bird' }, { id: 'trek' }, { id: 'giant' }, { id: 'hood' }];

  const api = { MIX, DEEP, MAXD, FAIL, WARN, OK, START_TB, K0, WARM_MUL, SUN, BASK_ON, BIRD_ON, CLEAN, NET_D, ROUTE, LEVELS, WORLDS, level, world, surfaceT, waterT, kOf, heat, speedOf, progress, start, step, stars, autopilot, inNet, coolTo, PAIR, lengthAt, GROW, PARTS, QUIZ, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SunwarmModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
