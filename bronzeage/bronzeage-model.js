'use strict';
// 青銅商船大冒險的規則和數字：銅加錫的配方（硬度、韌性、熔點）、拉風箱控制溫度、倒進模子（青銅工坊），
// 開商船去遠方載錫（貨越重吃水越深、浪越容易打進船）、失蠟法、烏魯布倫號那一趟（青銅商船），
// 再到金屬偵探：成分儀、找出天上掉下來的刀、幫后母戊鼎配好銅和錫。純函式，可以用 node 測，畫面在 bronzeage.js。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 合金（遊戲的設定，數字是 0–100 的遊戲分數） ----------
  const MELT_CU = 1085;                                     // 純銅的熔點（攝氏）
  /** 加了錫，熔點會變低（遊戲用直線近似：錫 10% 大約 1000 度）。p＝錫占幾 %。 */
  const liquidus = (p) => Math.round(MELT_CU - 8.5 * clamp(p, 0, 25));
  const tinPct = (cu, sn) => (cu + sn > 0 ? (100 * sn) / (cu + sn) : 0);
  const hardness = (p) => clamp(20 + 7 * p, 0, 100);                    // 錫越多越硬
  const toughness = (p) => clamp(100 - Math.max(0, p - 11) * 14, 0, 100); // 錫太多就變脆（韌性變小）
  const BEND = 66;   // 硬度不到這裡：一打就彎（純銅太軟）
  const SNAP = 50;   // 韌性不到這裡：一敲就碎（錫太多）
  const GOOD = [8, 12];   // 錫 8–12%：大約九份銅一份錫，剛剛好
  /** 錫要占幾 % 才不會彎、不會碎（算出來大約 6.6%–14.6%）。 */
  const OK_RANGE = [(BEND - 20) / 7, 11 + (100 - SNAP) / 14];

  // ---------- 青銅工坊 ----------
  const F = {
    CU_RATE: 30,      // 按住倒銅：每秒倒進坩堝幾格
    SN_RATE: 4.5,     // 按住倒錫：每秒幾格（錫比較少，倒慢一點才好控制）
    CAP: 100,         // 坩堝最多裝幾格
    PUMP: 70,         // 拉一下風箱，溫度慢慢多 70 度
    PUMP_EVERY: 0.35, // 按住風箱：每 0.35 秒自動拉一下
    HEAT_RATE: 400,   // 風箱送進來的熱，每秒最多變成幾度
    COAL: 700,        // 炭火自己就有的溫度
    AUTO_T: 1150,     // 第 1 關：師傅幫你拉風箱，溫度一直在這裡
    POUR: 40,         // 比熔點高 40 度以上才倒得進模子（太冷會在半路凝固）
    HOT: 1250,        // 超過就太燙：金屬吸進很多氣，冷了之後都是小洞（氣孔）
    NICE: [80, 170],  // 比熔點高 80–170 度：最好倒
    WAX_OK: 8,        // 失蠟法：模子裡的蠟要少於 8 才可以倒
  };
  const cool = (T) => (T > F.COAL ? 25 + 0.11 * (T - F.COAL) : 0);   // 越燙散熱越快

  // ---------- 關卡 ----------
  const LEVELS = [
    { id: 'mix', kind: 'forge', autoHeat: true, need: 60, par: 14 },          // 配方：銅加錫
    { id: 'heat', kind: 'forge', need: 60, T0: 760, par: 24 },                // 自己拉風箱
    { id: 'tin', kind: 'voyage', voy: 'tin' },                                // 開船去載錫
    { id: 'wax', kind: 'wax', need: 60, T0: 800, par: 40 },                   // 失蠟法
    { id: 'ulu', kind: 'voyage', voy: 'ulu' },                                // 真實事件：烏魯布倫號
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  function forgeStart(i, waxLeft = 0) {
    const l = level(i);
    return { cu: 0, sn: 0, T: l.autoHeat ? F.AUTO_T : l.T0, q: 0, cd: 0, t: 0, pumps: 0, dumps: 0, wax: waxLeft, res: null, pourT: null, maxT: l.autoHeat ? F.AUTO_T : l.T0 };
  }
  /** 倒進模子的結果。 */
  function pourResult(s, i) {
    const l = level(i), metal = s.cu + s.sn, p = tinPct(s.cu, s.sn), liq = liquidus(p);
    if (s.wax > F.WAX_OK) return 'wax';        // 蠟還在模子裡：一倒進去就冒煙噴出來
    if (metal < l.need - 1e-9) return 'short';  // 不夠填滿模子
    if (s.T < liq + F.POUR) return 'cold';       // 太冷：在半路就凝固了
    if (s.T > F.HOT) return 'hot';               // 太燙：都是氣孔
    if (hardness(p) < BEND) return 'bend';       // 太軟：一打就彎
    if (toughness(p) < SNAP) return 'snap';      // 太脆：一敲就碎
    return 'ok';
  }
  /** 工坊往前算 dt 秒。input：cu、sn（按住倒銅／錫）、pump（這一下拉了幾次風箱）、pumpHold（按住風箱）、dump（倒掉重來）、pour（倒進模子）。 */
  function forgeStep(s, input, dt, i) {
    if (s.res) return s;
    const l = level(i), n = { ...s, t: s.t + dt };
    if (input.dump) { n.cu = 0; n.sn = 0; n.dumps = s.dumps + 1; }
    if (input.cu) n.cu = Math.min(F.CAP - n.sn, n.cu + F.CU_RATE * dt);
    if (input.sn) n.sn = Math.min(F.CAP - n.cu, n.sn + F.SN_RATE * dt);
    if (l.autoHeat) n.T = s.T + (F.AUTO_T - s.T) * Math.min(1, dt * 2);
    else {
      let pumps = input.pump || 0;
      if (input.pumpHold) { if (pumps > 0) n.cd = F.PUMP_EVERY; else { n.cd = s.cd - dt; if (n.cd <= 0) { pumps++; n.cd = F.PUMP_EVERY; } } } else n.cd = 0;
      n.q = s.q + pumps * F.PUMP; n.pumps = s.pumps + pumps;
      const add = Math.min(n.q, F.HEAT_RATE * dt);
      n.q -= add; n.T = Math.max(F.COAL - 40, s.T + add - cool(s.T) * dt);
    }
    n.maxT = Math.max(s.maxT, n.T);
    if (input.pour) { n.res = pourResult(n, i); n.pourT = n.T; }
    return n;
  }
  /** 現在倒的話，溫度在哪一區：'cold'、'ok'、'nice'、'hot'。 */
  function heatZone(s) {
    const liq = liquidus(tinPct(s.cu, s.sn));
    if (s.T < liq + F.POUR) return 'cold';
    if (s.T > F.HOT) return 'hot';
    if (s.T >= liq + F.NICE[0] && s.T <= liq + F.NICE[1]) return 'nice';
    return 'ok';
  }
  /** 鑄劍的星星：成功 1 顆；錫在 8–12% 1 顆；第 1 關在標準時間內、其他關倒的溫度剛剛好（失蠟法還要烤得剛好）1 顆。 */
  function forgeStars(s, i, ws) {
    if (s.res !== 'ok') return 0;
    const l = level(i), p = tinPct(s.cu, s.sn), liq = liquidus(p);
    let n = 1;
    if (p >= GOOD[0] && p <= GOOD[1]) n++;
    if (l.autoHeat) { if (s.t <= l.par) n++; }
    else if (s.pourT >= liq + F.NICE[0] && s.pourT <= liq + F.NICE[1] && (!ws || (ws.waxLeft <= 0 && ws.over < W.OVER_STAR))) n++;
    return n;
  }

  // ---------- 失蠟法 ----------
  const W = { SHAPE: 3, CLAY: 3, MELT: 24, OVER: 2.2, OVER_STAR: 1.2, CRACK: 4 };
  function waxStart() { return { ph: 'wax', taps: 0, waxLeft: 100, over: 0, t: 0, res: null }; }
  /** 失蠟法前面幾步：捏蠟模（點 3 下）→ 包泥（點 3 下）→ 烤模讓蠟流出來（按住加熱，蠟流光了還一直烤，泥殼會裂）→ next 去倒青銅。 */
  function waxStep(s, input, dt) {
    if (s.res || s.ph === 'cast') return s;
    const n = { ...s, t: s.t + dt };
    if (s.ph === 'wax' && input.tap) { n.taps = s.taps + 1; if (n.taps >= W.SHAPE) { n.ph = 'clay'; n.taps = 0; } }
    else if (s.ph === 'clay' && input.tap) { n.taps = s.taps + 1; if (n.taps >= W.CLAY) { n.ph = 'bake'; n.taps = 0; } }
    else if (s.ph === 'bake') {
      if (input.heat) {
        if (s.waxLeft > 0) n.waxLeft = Math.max(0, s.waxLeft - W.MELT * dt);
        else { n.over = s.over + dt; if (n.over >= W.OVER) n.res = 'crack'; }
      }
      if (input.next && !n.res) n.ph = 'cast';
    }
    return n;
  }

  // ---------- 開船 ----------
  // x：航程（遊戲格），y：0＝靠岸邊、1＝外海。礁石 [x, y]；風暴 {x0, x1, y0, y1, h}（浪有多高）。
  const V = {
    SPEED: 4.2, SLOW: 0.3,   // 船速；貨越重越慢（滿載慢 30%）
    TURN: 0.8, TURN_SLOW: 0.4, // 轉向（每秒能移多少）；滿載慢 40%
    FB: 0.62, FB_LOAD: 0.42,   // 乾舷（船邊高出水面多少）：空船 0.62，滿載少 0.42
    SWELL: 0.14,               // 平常的小浪
    INFLOW: 120,               // 浪比船邊高的部分，每秒打進多少水
    BAIL: 6,                   // 水手每秒舀掉多少水
    REEF_HIT: 45,              // 撞到礁石，破洞進的水
    REEF_X: 0.6, REEF_Y: 0.07, SHIP_X: 0.8, SHIP_Y: 0.05,
  };
  const VOY = {
    tin: {
      len: 64, cap: 10, other: 0, goods: [{ k: 'sn', w: 1, max: 12 }], min: { sn: 4 }, auto: { sn: 7 },
      reefs: [[9, 0.2], [9, 0.55], [14, 0.4], [14, 0.85], [19, 0.15], [19, 0.62], [25, 0.35], [25, 0.8], [31, 0.68], [36, 0.92], [42, 0.25], [42, 0.6], [47, 0.45], [47, 0.9], [52, 0.12], [57, 0.32], [57, 0.72], [33, 0.05], [52, 0.95], [22, 0.95], [61, 0.08], [61, 0.94]],
      storms: [{ x0: 28, x1: 38, y0: -0.2, y1: 0.5, h: 0.55 }, { x0: 46, x1: 56, y0: 0.42, y1: 1.2, h: 0.5 }],
    },
    ulu: {
      len: 112, cap: 13, other: 1.5, goods: [{ k: 'cu', w: 1, max: 14 }, { k: 'sn', w: 0.5, max: 6 }], min: { cu: 8 }, ratio: [8, 12], auto: { cu: 10, sn: 2 }, cape: [84, 100],
      reefs: [[8, 0.3], [8, 0.7], [13, 0.5], [13, 0.92], [18, 0.15], [18, 0.62], [24, 0.4], [29, 0.2], [30, 0.85], [35, 0.55], [40, 0.12], [40, 0.78], [45, 0.6], [50, 0.85], [55, 0.3], [55, 0.65], [60, 0.1], [60, 0.48], [65, 0.25], [65, 0.88], [71, 0.32], [76, 0.18], [80, 0.55], [84, 0.08], [86, 0.22], [90, 0.92], [94, 0.36], [98, 0.15], [98, 0.86], [103, 0.6], [107, 0.3], [107, 0.82]],
      storms: [{ x0: 20, x1: 32, y0: 0.5, y1: 1.2, h: 0.5 }, { x0: 42, x1: 54, y0: -0.2, y1: 0.42, h: 0.5 }, { x0: 66, x1: 76, y0: 0.42, y1: 1.2, h: 0.5 }, { x0: 84, x1: 100, y0: 0.3, y1: 0.84, h: 0.56 }],
    },
  };
  const voy = (i) => VOY[level(i).voy];
  /** 貨的重量（遊戲的「噸」）。cargo：{cu, sn}（幾個）。 */
  function weight(i, cargo) { const v = voy(i); return v.other + v.goods.reduce((a, g) => a + (cargo[g.k] || 0) * g.w, 0); }
  const loadFrac = (i, cargo) => weight(i, cargo) / voy(i).cap;
  /** 烏魯布倫號：銅和錫的重量比（幾比一）；沒有錫就是 Infinity。 */
  function ratio(i, cargo) { const v = voy(i), sn = v.goods.find((g) => g.k === 'sn'), cu = v.goods.find((g) => g.k === 'cu'); if (!cu) return null; const ws = (cargo.sn || 0) * sn.w; return ws > 0 ? ((cargo.cu || 0) * cu.w) / ws : Infinity; }
  /** 可不可以出發（貨夠不夠、比例對不對）：回傳 null 或缺什麼。超重可以出發（但會沉）。 */
  function loadProblem(i, cargo) {
    const v = voy(i);
    for (const k of Object.keys(v.min)) if ((cargo[k] || 0) < v.min[k]) return `min-${k}`;
    if (v.ratio) { const r = ratio(i, cargo); if (!(r >= v.ratio[0] && r <= v.ratio[1])) return r > v.ratio[1] ? 'ratio-cu' : 'ratio-sn'; }
    return null;
  }
  const freeboard = (lf) => V.FB - V.FB_LOAD * clamp(lf, 0, 1);
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  /** 在 (x, y) 這裡、時間 t 的浪有多高。 */
  function waveAt(i, x, y, t) {
    let h = V.SWELL * (0.75 + 0.25 * Math.sin(t * 1.7 + x * 0.9));
    for (const s of voy(i).storms) {
      const k = smooth(s.x0 - 1.5, s.x0, x) * (1 - smooth(s.x1, s.x1 + 1.5, x)) * smooth(s.y0 - 0.06, s.y0 + 0.02, y) * (1 - smooth(s.y1 - 0.02, s.y1 + 0.06, y));
      if (k > 0) h = Math.max(h, s.h * k * (0.78 + 0.22 * Math.sin(t * 2.3 + x * 1.3)));
    }
    return h;
  }
  function voyStart(i, cargo) {
    const lf = loadFrac(i, cargo);
    return { x: 0, y: 0.5, t: 0, water: 0, maxWater: 0, hits: 0, inv: 0, cargo: { ...cargo }, lf, res: lf > 1 + 1e-9 ? 'over' : null, cause: lf > 1 + 1e-9 ? 'over' : null, splash: 0, hit: false };
  }
  /** 開船往前算 dt 秒。input：dir（-1 往岸邊、1 往外海、0 不動）或 ty（手指拖到哪裡，0–1）。 */
  function voyStep(s, input, dt, i) {
    if (s.res) return s;
    const v = voy(i), n = { ...s, t: s.t + dt, hit: false };
    const speed = V.SPEED * (1 - V.SLOW * clamp(s.lf, 0, 1)), turn = V.TURN * (1 - V.TURN_SLOW * clamp(s.lf, 0, 1));
    n.x = s.x + speed * dt;
    let dir = input.dir || 0;
    if (typeof input.ty === 'number') { const d = input.ty - s.y; dir = Math.abs(d) < 0.01 ? 0 : clamp(d / 0.06, -1, 1); }
    n.y = clamp(s.y + dir * turn * dt, 0.02, 0.98);
    n.inv = Math.max(0, s.inv - dt);
    // 浪打進船
    const wv = waveAt(i, n.x, n.y, n.t), fb = freeboard(s.lf);
    const inflow = Math.max(0, wv - fb) * V.INFLOW;
    n.splash = inflow;
    n.water = Math.max(0, s.water + (inflow - V.BAIL) * dt);
    if (inflow > 0) n.cause = 'storm';
    // 礁石
    if (n.inv <= 0) for (const [rx, ry] of v.reefs) {
      if (Math.abs(n.x - rx) < V.REEF_X + V.SHIP_X && Math.abs(n.y - ry) < V.REEF_Y + V.SHIP_Y) {
        n.water += V.REEF_HIT; n.hits = s.hits + 1; n.inv = 1.2; n.hit = true; n.cause = 'reef';
        n.y = clamp(n.y + (n.y >= ry ? 1 : -1) * 0.08, 0.02, 0.98);
        break;
      }
    }
    n.maxWater = Math.max(s.maxWater, n.water);
    if (n.water >= 100) { n.water = 100; n.res = 'sink'; }
    else if (n.x >= v.len) n.res = 'port';
    return n;
  }
  /** 開船的星星：到港 1 顆；貨的目標 1 顆（載錫：7 錠以上；烏魯布倫號：剛好 10 比 1）；沒撞到礁石 1 顆。 */
  function voyStars(s, i) {
    if (s.res !== 'port') return 0;
    const l = level(i);
    let n = 1;
    if (l.voy === 'tin' ? (s.cargo.sn || 0) >= 7 : Math.abs(ratio(i, s.cargo) - 10) < 1e-9) n++;
    if (s.hits === 0) n++;
    return n;
  }

  // ---------- 自動駕駛（隊長示範、測試） ----------
  /** 開船的最佳路線（動態規劃）：每 0.25 格決定一次要在哪條航道，轉向有速度限制；撞礁石的代價很大、浪打進來的水也算代價。回傳 {dx, ys, cost, hits}。 */
  function bestRoute(i, lf) {
    const v = voy(i), DX = 0.25, NY = 97, nx = Math.ceil(v.len / DX) + 1;
    const speed = V.SPEED * (1 - V.SLOW * clamp(lf, 0, 1)), turn = V.TURN * (1 - V.TURN_SLOW * clamp(lf, 0, 1));
    const fb = freeboard(lf), dy = Math.max(1, Math.floor((turn * DX / speed) * (NY - 1) * 0.92));
    const yOf = (k) => 0.02 + (k / (NY - 1)) * 0.96;
    const stepCost = (x, y) => {
      let c = Math.max(0, waveAt(i, x, y, x / speed) - fb) * V.INFLOW * (DX / speed);
      for (const [rx, ry] of v.reefs) if (Math.abs(x - rx) < V.REEF_X + V.SHIP_X + 0.3 && Math.abs(y - ry) < V.REEF_Y + V.SHIP_Y + 0.03) { c += 500; break; }
      return c;
    };
    let cost = Array.from({ length: NY }, (_, k) => (Math.abs(yOf(k) - 0.5) < 0.011 ? 0 : Infinity));
    const from = [];
    for (let xi = 1; xi < nx; xi++) {
      const x = xi * DX, next = new Array(NY).fill(Infinity), arg = new Int16Array(NY);
      for (let k = 0; k < NY; k++) {
        let best = Infinity, bk = k;
        for (let j = Math.max(0, k - dy); j <= Math.min(NY - 1, k + dy); j++) { const c = cost[j] + Math.abs(j - k) * 0.002; if (c < best) { best = c; bk = j; } }
        if (best < Infinity) { next[k] = best + stepCost(x, yOf(k)); arg[k] = bk; }
      }
      from.push(arg); cost = next;
    }
    let k = 0; for (let j = 1; j < NY; j++) if (cost[j] < cost[k]) k = j;
    const total = cost[k], ys = new Array(nx); ys[nx - 1] = yOf(k);
    for (let xi = nx - 1; xi >= 1; xi--) { k = from[xi - 1][k]; ys[xi - 1] = yOf(k); }
    return { dx: DX, ys, cost: total };
  }
  /** 開船的自動駕駛：照最佳路線開（memo 存路線，只算一次）。 */
  function voyAuto(s, i, memo = {}) {
    if (!memo.route || memo.lf !== s.lf || memo.i !== i) { memo.route = bestRoute(i, s.lf); memo.lf = s.lf; memo.i = i; }
    const r = memo.route, k = Math.min(r.ys.length - 1, Math.round((s.x + 0.5) / r.dx));
    return { ty: r.ys[k] };
  }
  /** 鑄劍：先倒銅、再倒錫（剛好 10%），拉風箱讓溫度在「最好倒」的區間，再倒進模子。 */
  function forgeAuto(s, i, target = 10) {
    const l = level(i), total = l.need + 14, cuT = total * (1 - target / 100), snT = total * (target / 100);
    const inp = { cu: s.cu < cuT - 0.2, sn: s.cu >= cuT - 0.2 && s.sn < snT - 0.05 };
    const liq = liquidus(tinPct(cuT, snT));
    if (!l.autoHeat) inp.pump = s.T + s.q < liq + 125 && s.q < 1 ? 1 : 0;
    const ready = s.cu >= cuT - 0.3 && s.sn >= snT - 0.1;
    const zoneOk = l.autoHeat ? true : s.T >= liq + F.NICE[0] + 15 && s.T <= liq + F.NICE[1] - 15;
    if (ready && zoneOk && s.t > 0.3) inp.pour = true;
    return inp;
  }
  function waxAuto(s) {
    if (s.ph === 'wax' || s.ph === 'clay') return { tap: Math.floor(s.t * 2.5) !== Math.floor((s.t - 1 / 120) * 2.5) };
    if (s.ph === 'bake') return s.waxLeft > 0 ? { heat: true } : { next: true };
    return {};
  }
  function autoCargo(i) { return { ...voy(i).auto }; }

  // ---------- 金屬偵探 ----------
  // 成分（重量 %）。圖坦卡門的刀：Comelli 等人 2016（鎳大約 11%、鈷大約 0.6%）；冰人奧茨的斧頭：南提洛考古博物館（銅 99.7%）；
  // 后母戊鼎：銅 84.77%、錫 11.64%、鉛 2.79%（中文資料常引用的分析數字）；青銅劍和鐵刀是遊戲的例子。
  const ARTIFACTS = [
    { id: 'axe', comp: { Cu: 99.7 } },
    { id: 'sword', comp: { Cu: 88, Sn: 12 } },
    { id: 'tut', comp: { Fe: 88.4, Ni: 11, Co: 0.6 } },
    { id: 'knife', comp: { Fe: 99.6, Ni: 0.1 } },
    { id: 'ding', comp: { Cu: 84.77, Sn: 11.64, Pb: 2.79 } },
  ];
  const NI_METEOR = 4;   // 古代從礦石煉出來的鐵，鎳都少於 4%；隕鐵的鎳常常多很多
  /** 依成分分類：'cu' 純銅、'bronze' 青銅、'iron' 一般的鐵、'meteor' 隕鐵。 */
  function classify(comp) {
    if ((comp.Fe || 0) > 50) return (comp.Ni || 0) > NI_METEOR ? 'meteor' : 'iron';
    return (comp.Sn || 0) > 5 ? 'bronze' : 'cu';
  }
  const DING = { kg: 832.84, CU: 50, SN: 10, MAX: 950 };
  /** 后母戊鼎：放了 cu 公斤的銅、sn 公斤的錫，鑄出來會怎樣。 */
  function dingCheck(cu, sn) {
    const total = cu + sn, p = tinPct(cu, sn);
    if (total < DING.kg) return 'short';
    if (total > DING.MAX) return 'spill';
    if (hardness(p) < BEND) return 'soft';
    if (toughness(p) < SNAP) return 'brittle';
    return 'ok';
  }

  // ---------- 紀錄卡（年代都查證過） ----------
  const RECORDS = [
    { id: 'bronze' },   // 九份銅一份錫：比純銅硬（過第 1 關）
    { id: 'tin' },      // 錫之路：烏魯布倫號的錫有一部分來自幾千公里外的中亞（過第 3 關）
    { id: 'wax' },      // 失蠟法（過第 4 關）
    { id: 'wreck' },    // 烏魯布倫號：約西元前 1300 年沉在土耳其外海（沉船一次，或過第 5 關）
    { id: 'collapse' }, // 約西元前 1200 年：青銅時代晚期大崩潰（過第 5 關）
    { id: 'dagger' },   // 圖坦卡門的隕鐵刀（金屬偵探）
    { id: 'ding' },     // 后母戊鼎 832.84 公斤（金屬偵探）
  ];

  /** 測試用：照自動駕駛把一關從頭玩到尾。回傳最後的狀態。 */
  function simulate(i, opts = {}) {
    const l = level(i), dt = 1 / 120;
    if (l.kind === 'voyage') {
      let s = voyStart(i, opts.cargo || autoCargo(i));
      const memo = {};
      for (let k = 0; k < 120 * 200 && !s.res; k++) s = voyStep(s, opts.input ? opts.input(s) : voyAuto(s, i, memo), dt, i);
      return s;
    }
    let ws = null, wax = 0;
    if (l.kind === 'wax') {
      ws = waxStart();
      for (let k = 0; k < 120 * 60 && ws.ph !== 'cast' && !ws.res; k++) ws = waxStep(ws, opts.waxInput ? opts.waxInput(ws) : waxAuto(ws), dt);
      if (ws.res) return { ...ws, ws };
      wax = ws.waxLeft;
    }
    let s = forgeStart(i, wax);
    for (let k = 0; k < 120 * 120 && !s.res; k++) s = forgeStep(s, opts.input ? opts.input(s) : forgeAuto(s, i, opts.target ?? 10), dt, i);
    return { ...s, ws };
  }

  const api = { clamp, MELT_CU, liquidus, tinPct, hardness, toughness, BEND, SNAP, GOOD, OK_RANGE, F, cool, LEVELS, level, forgeStart, forgeStep, pourResult, heatZone, forgeStars,
    W, waxStart, waxStep, V, VOY, voy, weight, loadFrac, ratio, loadProblem, freeboard, waveAt, voyStart, voyStep, voyStars, bestRoute, voyAuto, forgeAuto, waxAuto, autoCargo, simulate,
    ARTIFACTS, NI_METEOR, classify, DING, dingCheck, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BronzeageModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
