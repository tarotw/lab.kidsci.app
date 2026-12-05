'use strict';
// 撐過旱季的猴麵包樹：雨季把水吸進樹幹（樹幹變胖）、看土壤濕度決定什麼時候長葉子、旱季讓葉子掉光省水、
// 大象啃掉的樹皮要長回來、花在晚上開一夜等果蝠來（撐過旱季）；再到猴麵包樹便利商店（猴麵包樹商店）。
// 純函式，可以用 node 測，畫面在 baobab.js。單位是秒和 0–100 的遊戲數字，不是真的測量值。
(function (root) {
  // ---------- 撐過旱季 ----------
  const RAIN_SOAK = 35;     // 下雨時土壤每秒多濕多少（毛毛雨 × 0.45）
  const EVAP = 12;          // 土壤每秒乾掉多少（× 熱度）
  const WET_LINE = 40;      // 土壤濕度超過這條線＝真的雨季（藍線）
  const UPTAKE = 12;        // 根每秒最多把多少水吸進樹幹（土越濕吸越快）
  const UPTAKE_SOIL = 0.4;  // 吸進去的水，土壤少掉的比例
  const GROW_TIME = 0.8;    // 長滿葉子要幾秒
  const DROP_TIME = 0.5;    // 葉子掉光要幾秒
  const FLUSH_W = 12;       // 長一整樹的新葉子，用掉樹幹裡多少水（研究：新葉子是用樹幹存的水長出來的）
  const FLUSH_E = 4;        //   還有多少養分
  const LEAF_WET = 0.6;     // 有葉子、土壤濕：每秒從樹幹多用掉的水
  const LEAF_DRY = 14;      // 有葉子、土壤乾：每秒多用掉的水（葉子一直蒸散水分）
  const BASE_W = 1.2;       // 樹每秒基本用掉的水（× 熱度）
  const BASE_E = 1.6;       // 樹每秒基本用掉的養分（活著就要用）
  const MAKE_DRY = 1.5;     // 有葉子：土乾時每秒做出的養分
  const MAKE_WET = 6;       //   土濕時再多做這麼多（光合作用要水）
  const LEAK = 5;           // 每一個沒長回樹皮的傷口，每秒漏掉的水
  const REPAIR_TIME = 0.8;  // 按住幾秒樹皮長回來（遊戲把好幾個月縮成不到一秒）
  const REPAIR_E = 6;       // 長回一塊樹皮用掉的養分
  const FLOWER_W = 3, FLOWER_E = 3; // 開一朵花用掉的水和養分
  const FLOWER_LIFE = 2.0;  // 花開了只撐這麼久（真的花只開一個晚上）
  const BAT_NEED = 0.6;     // 花要在黑夜裡開著多久，果蝠才會來
  const DAY = 4;            // 開花的那幾天：白天 2 秒、晚上 2 秒

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // 關卡：tl 是一段一段的季節（dry 旱季、rain 雨季、spr 毛毛雨（假雨）、gap 假雨之後又乾掉）
  // elephants：大象啃樹皮的時間（第幾秒）；buds：花苞 [出現, 掉落]；heat：熱度 [開始, 結束]
  const LEVELS = [
    { id: 'season', W0: 45, E0: 35, heat: [1, 1], tl: [['dry', 3], ['rain', 9], ['dry', 14], ['rain', 1.5]], made: 60 },
    { id: 'false', W0: 40, E0: 45, heat: [1, 1], tl: [['dry', 2], ['spr', 1.2], ['gap', 4], ['rain', 7], ['dry', 11], ['spr', 1], ['gap', 4.5], ['rain', 6], ['dry', 10], ['rain', 1.5]], made: 95 },
    { id: 'elephant', W0: 60, E0: 50, heat: [1, 1], tl: [['dry', 2], ['rain', 8], ['dry', 13], ['rain', 7], ['dry', 13], ['rain', 1.5]], elephants: [12, 16, 20, 31, 35, 39], made: 105 },
    { id: 'flower', W0: 55, E0: 45, heat: [1, 1], tl: [['dry', 2], ['spr', 1], ['gap', 3], ['rain', 14], ['dry', 13], ['rain', 1.5]], buds: [[8, 20], [8, 20], [12, 20], [16, 20]], nights: [[8, 20]], needFruit: 2, fruitStar: 3 },
    { id: 'real', W0: 55, E0: 50, heat: [1.3, 1.8], tl: [['dry', 2], ['spr', 1], ['gap', 4], ['rain', 8], ['dry', 13], ['spr', 1], ['gap', 5], ['rain', 7], ['dry', 13], ['rain', 1.5]], elephants: [20, 44], buds: [[9, 17], [13, 17], [36, 44], [40, 44]], nights: [[9, 17], [36, 44]], fruitStar: 2 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 把季節算成 {k, t0, t1, year}；雨季（含毛毛雨）開始就算新的一年。 */
  function plan(i) {
    let t = 0, year = 0, prev = '';
    return level(i).tl.map(([k, d]) => {
      if ((k === 'rain' || k === 'spr') && prev !== 'spr' && prev !== 'gap' && prev !== 'rain') year++;
      const p = { k, t0: t, t1: t + d, year: Math.max(1, year) }; t += d; prev = k; return p;
    });
  }
  const PLANS = LEVELS.map((_, i) => plan(i));
  const duration = (i) => PLANS[i][PLANS[i].length - 1].t1;
  /** 最後一段雨季一開始，就算撐過去了。 */
  const goal = (i) => PLANS[i][PLANS[i].length - 1].t0;
  const years = (i) => PLANS[i][PLANS[i].length - 1].year - 1;
  function segAt(i, t) { const P = PLANS[i]; for (const p of P) if (t < p.t1 - 1e-9) return p; return P[P.length - 1]; }
  const rainAt = (i, t) => { const k = segAt(i, t).k; return k === 'rain' ? 1 : k === 'spr' ? 0.45 : 0; };
  const heatAt = (i, t) => { const [a, b] = level(i).heat; return a + (b - a) * clamp(t / goal(i), 0, 1); };
  /** 0＝白天、1＝晚上（只有開花的那幾天會天黑）。 */
  function nightAt(i, t) {
    for (const [a, b] of level(i).nights || []) if (t >= a && t < b) return ((t - a) % DAY) >= DAY / 2 ? 1 : 0;
    return 0;
  }
  /** 給畫面用：天有多黑（0–1，慢慢變）。 */
  function darkAt(i, t) {
    for (const [a, b] of level(i).nights || []) if (t >= a - 0.5 && t < b + 0.5) {
      const ph = ((t - a) % DAY + DAY) % DAY, h = DAY / 2;
      const d = ph < h ? clamp((ph - (h - 0.5)) / 0.5, 0, 1) : clamp((DAY - ph) / 0.5, 0, 1);
      return t < a ? 0 : t >= b ? 0 : d;
    }
    return 0;
  }
  const wetness = (S) => clamp(S / WET_LINE, 0, 1);

  function start(i) {
    const l = level(i);
    return { t: 0, W: l.W0, E: l.E0, S: 4, L: 0, leaf: false, wounds: [], nextWound: 0, eleIdx: 0,
      buds: (l.buds || []).map(([t0, t1], k) => ({ k, t0, t1, st: 'wait', open: 0, night: 0 })),
      fruits: 0, made: 0, minW: l.W0, minE: l.E0, flushes: 0, repairs: 0, res: null, ev: [] };
  }
  /** 一小步。inp = { leaf: 想要有葉子嗎, repair: 正在補哪一個傷口（-1 沒有）, open: 要打開哪一個花苞（-1 沒有） } */
  function step(s0, inp, dt, i) {
    if (s0.res) return s0;
    const l = level(i), s = { ...s0, wounds: s0.wounds.map((w) => ({ ...w })), buds: s0.buds.map((b) => ({ ...b })), ev: [] };
    const heat = heatAt(i, s.t), rain = rainAt(i, s.t);
    // 土壤：下雨變濕、太陽曬乾
    s.S = clamp(s.S + rain * RAIN_SOAK * dt - EVAP * heat * dt, 0, 100);
    // 根把土裡的水吸進樹幹（樹幹變胖）
    if (s.W < 100) { const u = Math.min(100 - s.W, UPTAKE * wetness(s.S) * dt); s.W += u; s.S = Math.max(0, s.S - u * UPTAKE_SOIL); }
    // 葉子
    if (inp.leaf && !s.leaf) { s.flushes++; s.ev.push('flush'); }
    if (!inp.leaf && s.leaf) s.ev.push('drop');
    s.leaf = !!inp.leaf;
    if (s.leaf && s.L < 1) { const d = Math.min(1 - s.L, dt / GROW_TIME); s.L += d; s.W -= FLUSH_W * d; s.E -= FLUSH_E * d; }
    else if (!s.leaf && s.L > 0) s.L = Math.max(0, s.L - dt / DROP_TIME);
    const wet = wetness(s.S), dry = 1 - wet;
    s.W -= s.L * heat * (LEAF_WET + LEAF_DRY * dry) * dt;     // 葉子把水蒸散掉，土乾的時候只能用樹幹裡的水
    s.W -= BASE_W * heat * dt;
    const gain = s.L * (MAKE_DRY + MAKE_WET * wet) * dt;        // 光合作用做養分
    s.E += gain; s.made += gain;
    s.E -= BASE_E * dt;
    // 大象來啃樹皮
    const ele = l.elephants || [];
    while (s.eleIdx < ele.length && s.t + dt >= ele[s.eleIdx]) { s.wounds.push({ id: s.nextWound, slot: s.nextWound % 3, fix: 0 }); s.nextWound++; s.eleIdx++; s.ev.push('wound'); }
    for (const w of s.wounds) s.W -= LEAK * dt;
    if (inp.repair >= 0 && s.wounds.length) {
      const w = s.wounds.find((x) => x.id === inp.repair) || s.wounds[0];
      w.fix += dt / REPAIR_TIME; s.E -= REPAIR_E * dt / REPAIR_TIME;
      if (w.fix >= 1) { s.wounds = s.wounds.filter((x) => x !== w); s.repairs++; s.ev.push('fixed'); }
    }
    // 花：晚上開，果蝠來了就會結果
    const night = nightAt(i, s.t);
    for (const b of s.buds) {
      if (b.st === 'wait' && s.t >= b.t0) { b.st = 'bud'; s.ev.push('bud'); }
      if (b.st === 'bud' && inp.open === b.k) { b.st = 'open'; b.open = 0; b.night = 0; s.W -= FLOWER_W; s.E -= FLOWER_E; s.ev.push('open'); }
      else if (b.st === 'bud' && s.t >= b.t1) { b.st = 'gone'; }
      if (b.st === 'open') {
        b.open += dt; if (night) b.night += dt;
        if (b.night >= BAT_NEED) { b.st = 'fruit'; s.fruits++; s.ev.push('fruit'); }
        else if (b.open >= FLOWER_LIFE) { b.st = 'wilt'; s.ev.push('wilt'); }
      }
    }
    s.W = Math.min(100, s.W); s.E = Math.min(100, s.E);
    s.minW = Math.min(s.minW, s.W); s.minE = Math.min(s.minE, s.E);
    s.t += dt;
    if (s.W <= 0) { s.W = 0; s.res = 'dry'; }
    else if (s.E <= 0) { s.E = 0; s.res = 'starve'; }
    else if (s.t >= goal(i)) s.res = l.needFruit && s.fruits < l.needFruit ? 'nofruit' : 'win';
    return s;
  }
  /** 星星：撐過去 1 顆；樹幹的水一直在 15 以上 1 顆；做出夠多養分（開花的關卡：結出夠多果子）1 顆。 */
  function stars(s, i) {
    if (s.res !== 'win') return 0;
    const l = level(i);
    return 1 + (s.minW >= 15 ? 1 : 0) + ((l.fruitStar ? s.fruits >= l.fruitStar : s.made >= l.made) ? 1 : 0);
  }
  /** 隊長示範：土壤濕過藍線才長葉子、乾了就落葉；看到傷口就補；傍晚到晚上才開花。 */
  function autopilot(s, i) {
    let leaf = s.leaf;
    if (s.S >= WET_LINE) leaf = true; else if (s.S < 26) leaf = false;
    const repair = s.wounds.length && s.E > 8 ? s.wounds[0].id : -1;
    let open = -1;
    const l = level(i);
    for (const [a, b] of l.nights || []) if (s.t >= a && s.t < b) {
      const ph = (s.t - a) % DAY;
      if (ph >= 1.3 && ph < 2.4 && s.W > 12) { const bud = s.buds.find((x) => x.st === 'bud'); if (bud) open = bud.k; }
    }
    return { leaf, repair, open };
  }
  function simulate(i, pilot = autopilot, dt = 1 / 60) {
    let s = start(i); const log = [];
    for (let n = 0; n < 1e5 && !s.res; n++) { s = step(s, pilot(s, i), dt, i); if (s.ev.length) log.push(...s.ev.map((e) => [Math.round(s.t * 10) / 10, e])); }
    return { s, stars: stars(s, i), log };
  }

  // ---------- 猴麵包樹便利商店 ----------
  const PARTS = ['fruit', 'leaf', 'flower', 'bark', 'trunk', 'hollow', 'seed'];
  const CUSTOMERS = [
    { id: 'kid', want: 'fruit' },
    { id: 'cook', want: 'leaf' },
    { id: 'bat', want: 'flower' },
    { id: 'rope', want: 'bark' },
    { id: 'elephant', want: 'trunk' },
    { id: 'bird', want: 'hollow' },
    { id: 'oil', want: 'seed' },
    { id: 'bar', want: 'hollow' },
  ];
  const shopStars = (mistakes) => (mistakes <= 0 ? 3 : mistakes <= 2 ? 2 : 1);

  // ---------- 紀錄卡（查證過） ----------
  const RECORDS = [
    { id: 'sponge', date: '2006' },      // 研究：樹幹存的水主要拿來長新葉子（Chapotin 等人 2006）
    { id: 'bark', date: '' },            // 被大象剝掉的樹皮會慢慢長回來
    { id: 'night', date: '' },           // 花傍晚開、只開一夜；西非東非靠果蝠，南部非洲靠夜晚的蛾
    { id: 'sunland', date: '2016–2017' },// 南非 Sunland 猴麵包樹：樹洞裡開過酒吧，2016–2017 年裂開倒下一大半
    { id: 'panke', date: '2010–2011' },  // 辛巴威的 Panke：大約 2,500 歲，2010–2011 年倒下死掉
    { id: 'upside', date: '' },          // 倒栽蔥的樹：葉子掉光時，樹枝像根
  ];

  const api = { RAIN_SOAK, EVAP, WET_LINE, UPTAKE, UPTAKE_SOIL, GROW_TIME, DROP_TIME, FLUSH_W, FLUSH_E, LEAF_WET, LEAF_DRY, BASE_W, BASE_E, MAKE_DRY, MAKE_WET, LEAK, REPAIR_TIME, REPAIR_E, FLOWER_W, FLOWER_E, FLOWER_LIFE, BAT_NEED, DAY,
    LEVELS, PLANS, level, plan, duration, goal, years, segAt, rainAt, heatAt, nightAt, darkAt, wetness, start, step, stars, autopilot, simulate,
    PARTS, CUSTOMERS, shopStars, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BaobabModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
