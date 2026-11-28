'use strict';
// 黃唇青斑海蛇找淡水的教學模型：海岸的鹹度地圖、口渴量表、雨後浮在海面的淡水透鏡（純函式，畫面在 seasnake.js）。
(function (root) {
  const SEA = 35;          // 一般海水：每公升大約 35 克鹽（NOAA）
  const FRESHEST = 0.5;    // 溪水出口最淡的地方
  const DRINK_MAX = 7;     // 遊戲設定：鹹度 7 以下（大約是海水的五分之一）海蛇才肯喝
  const canDrink = (s) => s <= DRINK_MAX;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 淡水雷達：三張海岸地圖 ----------
  // 世界座標：x -500…500、y -330…330，陸地在上面。coves：海灣（x 中心、寬、深）。
  // mouths：真的有淡水流出來的出海口（R1 近的淡水扇、R2 遠的淡淡影響、w 權重、ax 沿著海岸拉長）。
  // dry：乾掉的溪（看起來像出海口，可是沒有水）。water0：一開始身體裡的水；drain：每秒少多少。
  const MAPS = [
    { id: 'rain', coves: [[180, 130, 70], [-300, 120, 40]], mouths: [{ x: 180, R1: 125, R2: 520, w1: 0.84, w2: 0.16, ax: 1.5 }], dry: [], start: [-330, 250], water0: 0.8, drain: 1 / 80 },
    { id: 'coves', coves: [[-330, 110, 62], [10, 120, 50], [340, 120, 64]], mouths: [{ x: -330, R1: 95, R2: 470, w1: 0.86, w2: 0.14, ax: 1.4 }], dry: [340], start: [250, 250], water0: 0.75, drain: 1 / 75 },
    { id: 'drought', coves: [[-250, 130, 66], [380, 90, 46]], mouths: [{ x: 380, R1: 64, R2: 340, w1: 0.92, w2: 0.08, ax: 1.3 }], dry: [-250], start: [-190, 255], water0: 0.62, drain: 1 / 62 },
  ];
  const map = (id) => { const m = MAPS.find((x) => x.id === id); if (!m) throw new RangeError('map'); return m; };
  /** 海岸線的高度（越小越往上＝陸地退後、海灣越深）。 */
  function coastY(m, x) {
    let y = -165 + 7 * Math.sin(x * 0.021) + 4 * Math.sin(x * 0.053 + 1);
    for (const [cx, w, d] of m.coves) y -= d * Math.exp(-(((x - cx) / w) ** 2));
    return y;
  }
  const mouthAt = (m, mo) => [mo.x, coastY(m, mo.x)];
  /** 這一點海水的鹹度（每公升幾克鹽）。 */
  function salinityAt(m, x, y) {
    let f = 0;
    for (const mo of m.mouths) {
      const [mx, my] = mouthAt(m, mo), d = Math.hypot((x - mx) / mo.ax, y - my);
      f += mo.w1 * Math.exp(-d / mo.R1) + mo.w2 * Math.exp(-d / mo.R2);
    }
    return clamp(SEA - (SEA - FRESHEST) * f, FRESHEST, SEA);
  }
  /** 身體裡的水：一直慢慢變少，喝到淡水會補回來。 */
  const DRINK_RATE = 0.34;
  function waterAfter(w, dt, drain, drinking) { return clamp(w + (drinking ? DRINK_RATE : -drain) * dt, 0, 1); }
  /** 兩次吐舌頭嚐到的差別：負的＝變淡了。 */
  const trend = (prev, now) => (prev == null ? 0 : Math.abs(now - prev) < 0.05 ? 0 : Math.sign(now - prev));

  // ---------- 海上的淡水透鏡 ----------
  // lens.F：海面上有多少雨水（世界單位的厚度）；lens.D：淡水被浪攪到多深。
  // 剛下的雨 D＝F，一層乾淨的淡水；浪會一直把它往下攪，D 變深、最上面也就越來越鹹。
  const RAIN_F = 20;   // 下雨時每秒多出多少淡水
  const MIX = 3;       // 浪每秒把淡水往下攪多深
  const LOSS = 0.012;  // 每秒有一點淡水混進大海
  function lensAfter(lens, raining, dt) {
    let { F, D } = lens;
    if (raining) F += RAIN_F * dt;
    F = Math.max(0, F - F * LOSS * dt);
    D = F < 0.5 ? 0 : Math.max(F, D + MIX * dt);
    return { F, D };
  }
  /** 深度 z（0＝海面）有幾成是淡水：最上面最淡，到 D 變成全是海水。 */
  function freshAt(lens, z) {
    if (lens.D <= 0 || z >= lens.D) return 0;
    const a = (2 * lens.F) / lens.D;
    return clamp(a * (1 - Math.max(0, z) / lens.D), 0, 1);
  }
  const lensSalinity = (lens, z) => SEA - (SEA - FRESHEST) * freshAt(lens, z);
  /** 能喝的那一層有多厚（海面往下算）。 */
  const NEED = (SEA - DRINK_MAX) / (SEA - FRESHEST);   // 淡水要佔幾成才夠淡、海蛇肯喝
  function drinkDepth(lens) {
    if (lens.D <= 0) return 0;
    const a = (2 * lens.F) / lens.D;
    return a < NEED ? 0 : lens.D * (1 - NEED / a);
  }
  const LENS_WATER0 = 0.34, LENS_DRAIN = 1 / 130, LENS_DRINK = 0.13;

  // ---------- 蘭嶼的紀錄（示意數字，比例照研究：雨多的年大約是乾旱年的三倍） ----------
  const LANYU = { wet: 15, dry: 5, years: 6 };

  const api = { SEA, FRESHEST, DRINK_MAX, canDrink, MAPS, map, coastY, mouthAt, salinityAt, DRINK_RATE, waterAfter, trend, RAIN_F, MIX, LOSS, lensAfter, freshAt, lensSalinity, drinkDepth, LENS_WATER0, LENS_DRAIN, LENS_DRINK, LANYU };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SeasnakeModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
