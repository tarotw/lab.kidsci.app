'use strict';
// 魟魚的規則和數字：貼著海床飛（抬頭、用力拍、海底吸力），還有魟魚大解密（翻過來看臉、馬賽克骨板、深潛 1,246 公尺）。
// 純函式，可以用 node 測，畫面在 rayfin.js。
(function (root) {
  // ---------- 貼著海床飛 ----------
  // 單位是「遊戲格」和秒，不是公尺。y 是魟魚肚子離基準海床的高度（往上是正的），x 是往前游了多遠。
  // 規則只保留研究的方向：
  //   1. 貼近海底時，魟魚的鰭會被往下吸（海底吸力，研究叫「不穩定地面效應」）；越近越強，游越快越強（跟速度平方成正比）。
  //   2. 頭稍微往上抬幾度，就能把吸力抵消掉。
  //   3. 整片鰭上下用力拍（像大洋裡的鬼蝠魟），在開闊水域很有力；可是貼近海底時吸力會變得更大，越拍越往下沉。
  //      讓波浪從頭傳到尾（貼底魟魚的游法）吸力小得多。
  const G = 40;          // 魟魚比水重一點點：每秒往下多 40 格的速度
  const DAMP = 2.2;      // 水的阻力：上下速度慢慢變小
  const NEAR = 80;       // 離沙地 80 格以內才有吸力（遊戲設定，大約是一個魟魚身長；礁石只是障礙物，不會吸）
  const SUCK_WAVE = 60;  // 平常用波浪鰭游：貼著海底時的吸力
  const TILT = 140;      // 抬頭幾度：往上的力
  const FLAP = 260;      // 用力上下拍：往上的力（開闊水域）
  const SUCK_FLAP = 610; // 用力上下拍：貼著海底時多出來的吸力（比 FLAP 大很多，所以越拍越往下）
  const DIVE = 90;       // 離海底很遠又沒按的時候，魟魚低頭往下滑回海底（遊戲設定）
  const BAND = 70;       // 綠色躲藏區：離海底 70 格以內，鯊魚看不太到
  const SEEN = 120;      // 離海底超過 120 格，鯊魚就看得到你
  const SEEN_FILL = 0.55, SEEN_DRAIN = 0.5;   // 被看見的計量：在上面每秒加 0.55，躲好每秒減 0.5，滿了就被發現
  const EAT_X = 26, EAT_Y = 22;               // 離點心多近才吃得到
  const START_Y = 38;
  const GRACE = 1.2;     // 出發後 1.2 秒內，上下的力慢慢變大（讓小朋友來得及把手指放到按鈕上）

  const LEVELS = [
    { id: 'sand', u: 1.0, len: 2400, rocks: [], nets: [], snacks: [500, 820, 1120, 1450, 1760, 2080], need: 4, shark: false, flap: false },
    { id: 'shark', u: 1.12, len: 3000, rocks: [[1100, 460, 32], [2100, 420, 38]], nets: [], snacks: [450, 800, 1250, 1600, 1900, 2250, 2600], need: 5, shark: true, flap: false },
    { id: 'reef', u: 1.2, len: 4000, rocks: [[1000, 290, 105], [2100, 280, 95], [3200, 300, 115]], nets: [], snacks: [450, 760, 1650, 1800, 2750, 2900, 3850], need: 5, shark: true, flap: true },
    { id: 'robot', u: 1.32, len: 4600, rocks: [[1500, 290, 112], [3400, 300, 122]], nets: [[700, 360, 74], [2550, 420, 70]], snacks: [420, 880, 1250, 2100, 2250, 2760, 4000, 4200, 4400], need: 7, shark: false, flap: true },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const U0 = 100;   // u = 1 的時候每秒往前 100 格
  const speed = (lv) => lv.u * U0;

  /** x 這個地方的海床有多高（石頭、珊瑚礁是圓圓的小山）。 */
  function floorAt(lv, x) {
    let f = 0;
    for (const [x0, w, h] of lv.rocks) if (x > x0 && x < x0 + w) f = Math.max(f, h * (0.5 - 0.5 * Math.cos(2 * Math.PI * (x - x0) / w)));
    return f;
  }
  /** 漁網的下緣（沒有網就是 Infinity）。 */
  function netAt(lv, x) {
    let b = Infinity;
    for (const [x0, w, yb] of lv.nets) if (x > x0 && x < x0 + w) b = Math.min(b, yb);
    return b;
  }
  /** 離沙地 h 的時候，吸力有多少（0–1）：越近越大。 */
  const near = (h) => (h >= NEAR ? 0 : h <= 0 ? 1 : 1 - h / NEAR);
  /** 往上的力（正）和往下的力（負）拆開來算，畫面上的箭頭用得到。 */
  function forces(lv, s, input) {
    // 吸力只算離「沙地」多高（礁石和石頭只是障礙物，遊戲設定）
    const h = s.y - floorAt(lv, s.x), g = near(s.y), u2 = lv.u * lv.u;
    const flap = input.flap && lv.flap ? FLAP : 0;
    const tilt = input.tilt || flap ? TILT * u2 : 0;   // 用力拍的時候頭也會抬起來（一根手指就能玩）
    const suck = g * u2 * (SUCK_WAVE + (flap ? SUCK_FLAP : 0));
    const dive = !tilt && !flap && h > BAND ? DIVE : 0;   // h：離腳下（沙或礁石）多高
    return { h, tilt, flap, suck, dive, weight: G, net: tilt + flap - suck - G - dive };
  }
  function start(i) {
    return { x: 0, y: START_Y, v: 0, t: 0, eaten: [], seen: 0, hidden: 0, seenMax: 0, tilt: false, flap: false };
  }
  /** 往前算 dt 秒。input：tilt（按住抬頭）、flap（按住用力拍）。回傳新的狀態，不改舊的。 */
  function step(s, input, dt, lv) {
    const n = { ...s, t: s.t + dt, eaten: s.eaten };
    const f = forces(lv, s, input);
    n.tilt = !!(input.tilt || (input.flap && lv.flap)); n.flap = !!(input.flap && lv.flap);
    const ease = s.t < GRACE ? s.t / GRACE : 1;
    n.v = s.v + (f.net * ease - DAMP * s.v) * dt;
    n.y = s.y + n.v * dt;
    n.x = s.x + speed(lv) * dt;
    const h = n.y - floorAt(lv, n.x);
    if (h <= BAND) n.hidden = s.hidden + dt;
    if (lv.shark) {
      n.seen = Math.max(0, Math.min(1, s.seen + (h > SEEN ? SEEN_FILL : -SEEN_DRAIN) * dt));
      n.seenMax = Math.max(s.seenMax, n.seen);
    }
    // 點心：埋在沙裡的小蝦、小螃蟹（第 4 關是要拍照的海底生物）
    for (let k = 0; k < lv.snacks.length; k++) {
      if (n.eaten.includes(k)) continue;
      const sx = lv.snacks[k], sy = snackY(lv, k);
      if (Math.abs(n.x - sx) < EAT_X && Math.abs(n.y - sy) < EAT_Y) n.eaten = [...n.eaten, k];
    }
    return n;
  }
  const snackY = (lv, k) => floorAt(lv, lv.snacks[k]) + 10;
  /** 有沒有結束：撞到沙（sand）、一邊用力拍一邊撞到沙（flap）、撞到石頭（rock）、撞到網（net）、被鯊魚發現（shark）、游太高離開海底（high）、
   *  游到終點但點心不夠（hungry）、過關（ok）。還沒結束回傳 null。 */
  function checkEnd(s, lv) {
    const fl = Math.max(floorAt(lv, s.x), floorAt(lv, s.x + 16));
    if (s.y <= fl) return fl > 4 ? 'rock' : s.flap ? 'flap' : 'sand';
    if (s.y + 10 >= Math.min(netAt(lv, s.x), netAt(lv, s.x + 16))) return 'net';
    if (lv.shark && s.seen >= 1) return 'shark';
    if (s.y - floorAt(lv, s.x) > 290) return lv.shark ? 'shark' : 'high';
    if (s.x >= lv.len) return s.eaten.length >= lv.need ? 'ok' : 'hungry';
    return null;
  }
  /** 星星：游到終點、吃光（拍光）全部、四分之三的時間都躲在綠色躲藏區。 */
  function stars(s, lv) {
    let n = 1;
    if (s.eaten.length >= lv.snacks.length) n++;
    if (s.hidden / Math.max(0.001, s.t) >= 0.75) n++;
    return n;
  }
  /** 隊長示範：平常貼著海底找點心；前面有石頭就先抬頭爬到「拍翅膀線」上面，再用力拍爬過去；前面有網就壓低。 */
  function autopilot(s, lv) {
    const U = speed(lv), fl = floorAt(lv, s.x), line = flapLine(lv);
    let want = fl + 24, busy = false;
    for (const [x0, w, rh] of lv.rocks) {
      const d = x0 - s.x;
      if (rh < 50) { if (d < U * 0.8 && d > -w) want = Math.max(want, floorAt(lv, s.x + U * 0.4) + 20); continue; }
      if (d > 0 && d < U * 2) { want = Math.max(want, line + 24); busy = true; }
      else if (d <= 0 && d > -w) { want = Math.max(want, floorAt(lv, s.x + U * 0.45) + 32, fl + 24); busy = true; }
    }
    for (const [x0, w, yb] of lv.nets) if (x0 - s.x < U * 1.3 && s.x < x0 + w + 20) { want = Math.min(want, yb - 30); busy = true; }
    if (!busy) {
      for (let k = 0; k < lv.snacks.length; k++) {
        if (s.eaten.includes(k)) continue;
        const dx = lv.snacks[k] - s.x;
        if (dx > -10 && dx < U * 0.9) want = Math.max(fl + 14, snackY(lv, k) + 10);
        if (dx > -10) break;
      }
    }
    const err = want - (s.y + s.v * 0.3);
    return { tilt: err > 0, flap: lv.flap && s.y > line + 4 && err > 12 };
  }
  /** 「拍翅膀線」：離海底比這裡高，用力拍才會往上；比這裡低，越拍越被吸下去。 */
  const flapLine = (lv) => { const u2 = lv.u * lv.u; return NEAR * (1 - (TILT * u2 + FLAP - G) / (u2 * (SUCK_WAVE + SUCK_FLAP))); };
  /** 從頭到尾跑一次：policy(s, lv) 回傳 {tilt, flap}。 */
  function simulate(i, policy, dt = 1 / 120) {
    const lv = level(i);
    let s = start(i);
    for (let k = 0; k < 120 * 120; k++) {
      s = step(s, policy(s, lv), dt, lv);
      const end = checkEnd(s, lv);
      if (end) return { result: end, s };
    }
    return { result: 'timeout', s };
  }

  // ---------- 馬賽克骨板（鑲嵌骨板） ----------
  // 魟魚的軟骨外面包著一塊一塊的小骨板。軟骨長大時，骨板「數量不變、形狀不變」，所以每一塊都要跟著等比例變大：
  // 大塊的要長得比較快。要是每一塊都長一樣多，大塊旁邊就會裂開縫、小塊旁邊會擠在一起。
  /** 固定的骨板排列：每一排的寬度加起來一樣（0..W），一開始緊緊貼在一起。 */
  const TILE_W = 300;
  const TILE_ROWS = [
    [40, 64, 30, 52, 70, 44],
    [58, 34, 76, 46, 32, 54],
    [30, 48, 62, 38, 72, 50],
    [66, 42, 36, 80, 44, 32],
    [36, 70, 50, 30, 58, 56],
  ].map((r) => { const sum = r.reduce((a, b) => a + b, 0); return r.map((w) => w * TILE_W / sum); });
  const meanTile = TILE_ROWS.flat().reduce((a, b) => a + b, 0) / TILE_ROWS.flat().length;
  /** 長大 s 倍：rule 'same'（每一塊長一樣多）或 'prop'（等比例：大塊長比較快）。回傳每排每塊的 [左, 右]，和接縫（正的是裂縫、負的是擠在一起）。 */
  function tileLayout(s, rule) {
    const rows = [], seams = [];
    for (const r of TILE_ROWS) {
      let c = 0; const row = [];
      for (const w of r) {
        const mid = (c + w / 2) * s;            // 骨板黏在軟骨上：中心跟著軟骨等比例移動
        const nw = rule === 'prop' ? w * s : w + (s - 1) * meanTile;
        row.push([mid - nw / 2, mid + nw / 2]);
        c += w;
      }
      for (let k = 0; k < row.length - 1; k++) seams.push(row[k + 1][0] - row[k][1]);
      rows.push(row);
    }
    return { rows, seams, width: TILE_W * s };
  }
  /** 有幾條明顯的裂縫（大於 1.5 格）、幾處擠在一起。 */
  function tileTrouble(s, rule) {
    const { seams } = tileLayout(s, rule);
    return { gaps: seams.filter((g) => g > 1.5).length, squeeze: seams.filter((g) => g < -1.5).length };
  }

  // ---------- 深潛 ----------
  const TAIPEI101 = 508;   // 台北 101 高 508 公尺
  const RECORD = 1246;     // 大洋鬼蝠魟潛得最深的紀錄（公尺，Andrzejaczek 等人 2022）
  const DIVE_MAX = 1400;
  /** 海洋分層：0–200 公尺陽光層、200–1,000 公尺微光層、1,000 公尺以下午夜層。 */
  const zone = (d) => (d < 200 ? 'sun' : d < 1000 ? 'twilight' : 'midnight');
  /** 深度 d 的地方大概有多亮（0–1，只是畫面用）。 */
  const light = (d) => Math.max(0, Math.min(1, Math.exp(-d / 160)));

  // ---------- 翻過來看臉 ----------
  const FACE = [
    { id: 'nose', side: 'belly' },   // 看起來像眼睛的，其實是鼻孔
    { id: 'mouth', side: 'belly' },  // 微笑的嘴巴
    { id: 'gill', side: 'belly' },   // 5 對鰓裂
    { id: 'eye', side: 'back' },     // 真正的眼睛在背上
    { id: 'spiracle', side: 'back' },// 眼睛後面的噴水孔：埋在沙裡也能吸水
  ];

  // ---------- 收集卡 ----------
  const RECORDS = [
    { id: 'bury', year: '' },
    { id: 'romeo', year: '2025' },
    { id: 'rubio', year: '2025' },
    { id: 'manta', year: '' },
    { id: 'robot', u: 1.32, len: 4600, rocks: [[1500, 290, 112], [3400, 300, 122]], nets: [[700, 360, 74], [2550, 420, 70]], snacks: [420, 880, 1250, 2100, 2250, 2760, 4000, 4200, 4400], need: 7, shark: false, flap: true },
    { id: 'face', year: '' },
    { id: 'tiles', year: '2024' },
    { id: 'deep', year: '2022' },
  ];

  const api = { flapLine, DIVE, GRACE, G, DAMP, NEAR, SUCK_WAVE, TILT, FLAP, SUCK_FLAP, BAND, SEEN, SEEN_FILL, SEEN_DRAIN, EAT_X, EAT_Y, START_Y, U0, LEVELS, level, speed, floorAt, netAt, near, forces, start, step, snackY, checkEnd, stars, autopilot, simulate, TILE_W, TILE_ROWS, meanTile, tileLayout, tileTrouble, TAIPEI101, RECORD, DIVE_MAX, zone, light, FACE, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RayfinModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
