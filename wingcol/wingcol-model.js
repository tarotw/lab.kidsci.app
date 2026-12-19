// 雨林搶陽光——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「搶陽光」：當一棵小樹苗（或一條藤蔓），在陰暗的地面層等大樹倒下開出「光洞」，
//   按住往上長、放開長粗；太細太高會倒，太慢光洞會被別的樹蓋掉；藤蔓要一路抓住東西往上爬；
//   吉貝木棉衝出樹冠要長板根擋風；最後一關是 2005 年一月掃過亞馬遜的大風暴之後。
// 玩法二「樹冠研究站」：藍閃蝶的結構色（轉角度，反射峰往短波跑）、吼猴的喉嚨共鳴箱、雨林四個樓層。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;

  // ---------- 森林（單位：公尺，遊戲設定） ----------
  const WX = 40;          // 畫面寬 40 公尺
  const FLOOR = 4;        // 0–4 公尺：地面層
  const CB0 = 24;         // 24–36 公尺：樹冠層（鄰居大樹的樹冠）
  const CB1 = 36;
  const HMAX = 52;        // 36 公尺以上：突出層
  const LAYERS = [{ id: 'floor', h0: 0, h1: FLOOR }, { id: 'under', h0: FLOOR, h1: CB0 }, { id: 'canopy', h0: CB0, h1: CB1 }, { id: 'emergent', h0: CB1, h1: HMAX }];
  const layerAt = (h) => (h < FLOOR ? 'floor' : h < CB0 ? 'under' : h < CB1 ? 'canopy' : 'emergent');
  const T_CAN = 0.04;     // 樹冠下面只剩 4% 的光
  const T_HERB = 0.5;     // 地上的草和小灌木再擋一半：地面大約 2%
  const T_CLUMP = 0.3;    // 擋在上面的棕櫚葉
  const T_RIVAL = 0.25;   // 被別的樹的樹冠蓋住

  // ---------- 長大（遊戲設定） ----------
  const PH = 12;          // 全日照每秒做出 12 點能量（光合作用）
  const BASE = 0.25;      // 什麼都不做，每秒也要花的能量（呼吸）
  const VG = 2.2;         // 樹：全日照時每秒往上長 2.2 公尺
  const CGS = 3.5;        // 樹：往上長每秒花的能量 ×(1 + 粗細/25)
  const TK0 = 1.6, TK1 = 0.12; // 樹：放開時樹幹每秒變粗 TK0 + TK1×粗細（公分）
  const CTS = 2.5;        // 樹：長粗每秒花的能量 ×(1 + 粗細/25)
  const THICK_TGT = 1.8;  // 夠穩（安全係數 1.8）就不再長粗
  const VGV = 3.0;        // 藤蔓：每秒長 3 公尺（不用長粗，很便宜）
  const CGV = 1.4;        // 藤蔓：每秒花的能量
  const GRAB = 0.9;       // 藤蔓的捲鬚：離支撐 0.9 公尺內就抓得住
  const FREE_MAX = 4;     // 藤蔓沒抓住東西，最多只能伸出去 4 公尺
  const LEAN_X = 0.8, LEAN_H = 0.4; // 往旁邊長：橫向速度 0.8×、往上少 0.4×
  const CROWN_W = 2.2;    // 自己樹冠的半寬（蓋住別人）

  // ---------- 撐不撐得住 ----------
  // 細長的柱子太高會被自己的重量壓彎（McMahon 1973：樹的臨界高度和直徑的 2/3 次方成正比）。
  // 遊戲用：臨界高度（公尺）= 4.36 × 直徑（公分）^(2/3)，大約是木頭的 Greenhill 公式。
  const KH = 4.36;
  const hcrit = (d) => KH * Math.pow(Math.max(0.05, d), 2 / 3);
  /** 風：只吹得到樹冠層上面；越高越大。 */
  const windK = (h) => clamp((h - CB0) / (HMAX - CB0), 0, 1);
  const BUTT = 0.65;      // 板根長滿，風的力量少 65%
  const BUTT_STEP = 0.125, BUTT_COST = 3, BUTT_MIN_H = 10;
  function gustAt(lv, t) {
    const w = lv.wind; if (!w || t < w.t0) return 0;
    const ph = (t - w.t0) % w.p;
    return ph < w.d ? w.g * Math.sqrt(Math.sin(Math.PI * ph / w.d)) : 0;
  }
  /** 下一陣風還有幾秒（風正在吹＝0；沒有風＝Infinity）。 */
  function gustIn(lv, t) {
    const w = lv.wind; if (!w) return Infinity;
    if (t < w.t0) return w.t0 - t;
    const ph = (t - w.t0) % w.p;
    return ph < w.d ? 0 : w.p - ph;
  }
  const load = (lv, s, g) => 1 + g * windK(s.h) * (1 - BUTT * s.B);
  /** 安全係數：1 以下就倒。g 是現在的風。 */
  const stability = (lv, s, g = gustAt(lv, s.t)) => (lv.vine ? 9 : hcrit(s.d) / (Math.max(0.3, s.h) * load(lv, s, g)));
  /** 最強的那陣風來的時候的安全係數。 */
  const stabilityMax = (lv, s) => stability(lv, s, lv.wind ? lv.wind.g : 0);

  // ---------- 關卡 ----------
  // gap：[左, 右] 光洞（樹冠層的缺口）；close：每秒每邊合起來幾公尺；fallAt：第幾秒大樹倒下（沒有＝一開始就有光洞）
  // rivals：號角樹（先驅樹）；obst：擋路的棕櫚葉 {x, h, w}；sup：藤蔓可以抓的東西 [x0, h0, x1, h1]
  // wind：{t0 第一陣風, p 週期, d 吹幾秒, g 強度}；goal：長到幾公尺；dur：時間限制；par：拿星星的時間
  const LEVELS = [
    { id: 'gap', start: { x: 20, h: 0.6, d: 0.6, E: 50 }, gap: [14, 26], close: 0.12, goal: 26, viewH: 32, dur: 45, par: 26, apX: 20 },
    { id: 'wait', start: { x: 20, h: 1.5, d: 2.5, E: 26 }, gap: [13, 27], close: 0.16, fallAt: 8.5, goal: 28, viewH: 34, dur: 55, par: 34, apX: 22.4,
      rivals: [{ x: 19, delay: 0.8, v: 1.9, max: 30, w: 2.6 }] },
    { id: 'vine', vine: true, start: { x: 10.4, h: 0.5, d: 0.3, E: 55 }, gap: null, goal: 37, viewH: 40, dur: 50, par: 30,
      sup: [[11, 0, 11, 7], [12.5, 9.5, 16, 12], [17.5, 13, 17.5, 20], [19, 22.5, 22.5, 25], [23.5, 26.5, 23.5, 31], [22, 33, 19, 36.5]],
      obst: [{ x: 14.6, h: 17, w: 2 }],
      route: [[11, 6.6], [12.6, 9.6], [16, 12], [17.5, 13.2], [17.5, 19.6], [19.1, 22.6], [22.4, 25], [23.5, 26.6], [23.5, 30.6], [22, 33.1], [19.2, 36.4], [19, 39]] },
    { id: 'kapok', start: { x: 20, h: 22, d: 23, E: 60 }, gap: [15, 25], close: 0.05, goal: 46, viewH: 50, dur: 60, par: 30, apX: 20,
      wind: { t0: 5, p: 7, d: 2.4, g: 0.75 } },
    { id: 'storm', start: { x: 20, h: 0.6, d: 0.8, E: 40 }, gap: [12, 28], close: 0.14, fallAt: 3, storm: true, goal: 44, viewH: 50, dur: 90, par: 55, apX: 20.3,
      rivals: [{ x: 16, delay: 0.5, v: 1.9, max: 32, w: 2.6 }, { x: 24.5, delay: 2, v: 2.0, max: 33, w: 2.6 }],
      obst: [{ x: 21.4, h: 9, w: 1.6 }],
      wind: { t0: 18, p: 8, d: 2.4, g: 0.65 } },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];

  function start(i) {
    const lv = level(i), st = lv.start, c = lv.gap ? (lv.gap[0] + lv.gap[1]) / 2 : 20;
    const open = !!lv.gap && !lv.fallAt;
    return {
      t: 0, x: st.x, h: st.h, d: st.d, E: st.E, B: 0, opened: open,
      gapL: open ? lv.gap[0] : c, gapR: open ? lv.gap[1] : c,
      rivals: (lv.rivals || []).map((r) => ({ x: r.x, h: 0, w: r.w, shaded: false })),
      path: [[st.x, 0], [st.x, st.h]], growing: false, thick: false, blocked: false, lit: 0,
      sup: !!lv.vine, supH: st.h, free: 0, grabbed: -1,
      minStab: 99, shadeT: 0, maxFree: 0, res: null, apT: false, apW: 0,
    };
  }

  function lightAt(s, lv, x, h) {
    let L = 1;
    if (h < CB1) {
      const inGap = !!lv.gap && x > s.gapL && x < s.gapR;
      if (!inGap) L *= h <= CB0 ? T_CAN : lerp(T_CAN, 1, (h - CB0) / (CB1 - CB0));
    }
    if (h < FLOOR) L *= T_HERB;
    for (const o of lv.obst || []) if (h < o.h && Math.abs(x - o.x) < o.w) L *= T_CLUMP;
    for (const r of s.rivals) if (r.h > h + 0.3 && Math.abs(x - r.x) < r.w) L *= T_RIVAL;
    return L;
  }
  const shadedByRival = (s, x = s.x, h = s.h) => s.rivals.some((r) => r.h > h + 0.3 && Math.abs(x - r.x) < r.w);

  function segDist(px, py, [x0, y0, x1, y1]) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy;
    const k = L2 ? clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1) : 0;
    return Math.hypot(px - (x0 + k * dx), py - (y0 + k * dy));
  }
  /** 藤蔓的捲鬚抓得到哪一個支撐（-1＝沒有；地上也算）。 */
  function supportAt(lv, x, h) {
    if (h < 1) return 99;
    const sup = lv.sup || [];
    for (let i = 0; i < sup.length; i++) if (segDist(x, h, sup[i]) < GRAB) return i;
    return -1;
  }

  /** 一步。inp：{ grow: 按住長高, lean: -1..1 往左右長 }。回傳新的狀態（不改舊的）。 */
  function step(b, inp, dt, i) {
    const lv = level(i);
    if (b.res) return b;
    const s = { ...b, rivals: b.rivals.map((r) => ({ ...r })) };
    s.t += dt;
    // 大樹倒下，光洞打開
    if (lv.gap && !s.opened && lv.fallAt !== undefined && s.t >= lv.fallAt) { s.opened = true; s.gapL = lv.gap[0]; s.gapR = lv.gap[1]; s.openT = s.t; }
    // 光洞慢慢被旁邊的樹冠蓋回去
    if (lv.gap && s.opened && s.gapR > s.gapL) { s.gapL += lv.close * dt; s.gapR -= lv.close * dt; if (s.gapR < s.gapL) s.gapL = s.gapR = (s.gapL + s.gapR) / 2; }
    // 號角樹（先驅樹）：光洞一開就從種子冒出來，長得很快；被你蓋住就慢下來
    lv.rivals?.forEach((R, k) => {
      const r = s.rivals[k];
      if (!s.opened || s.t - (s.openT ?? 0) < R.delay || r.h >= R.max) return;
      r.shaded = s.h > r.h + 0.3 && Math.abs(s.x - r.x) < CROWN_W && !lv.vine;
      r.h = Math.min(R.max, r.h + R.v * (r.shaded ? 0.3 : 1) * dt);
    });
    // 光和能量
    const L = lightAt(s, lv, s.x, s.h); s.lit = L;
    s.E = Math.min(100, s.E + (PH * L - BASE) * dt);
    const shaded = shadedByRival(s); if (shaded) s.shadeT += dt;
    // 長高或長粗
    const want = !!inp.grow, lean = clamp(+inp.lean || 0, -1, 1);
    s.growing = false; s.thick = false; s.blocked = false;
    if (want && s.E > 0) {
      const v = lv.vine ? VGV * (0.55 + 0.45 * Math.sqrt(Math.min(1, L))) : VG * (0.25 + 0.75 * Math.sqrt(Math.min(1, L)));
      let dh = v * (1 - LEAN_H * Math.abs(lean)) * dt;
      const dx = v * LEAN_X * lean * dt;
      const nx = clamp(s.x + dx, 1, WX - 1);
      for (const o of lv.obst || []) {
        const bot = o.h - 0.7;
        if (Math.abs(nx - o.x) < o.w && s.h <= bot + 0.05 && s.h + dh > bot) { dh = Math.max(0, bot - s.h); s.blocked = true; }
      }
      const moved = Math.hypot(nx - s.x, dh);
      s.x = nx; s.h = Math.min(HMAX, s.h + dh); s.growing = moved > 1e-6;
      s.E -= (lv.vine ? CGV : CGS * (1 + s.d / 25)) * dt;
      if (lv.vine) {
        const g = supportAt(lv, s.x, s.h);
        if (g >= 0) { s.sup = true; s.supH = s.h; s.free = 0; s.grabbed = g; }
        else { s.sup = false; s.free += moved; }
        s.maxFree = Math.max(s.maxFree, s.free);
      }
      const prev = s.path[s.path.length - 2];
      if (Math.hypot(prev[0] - s.x, prev[1] - s.h) > 0.35) s.path = [...s.path, [s.x, s.h]];
      else s.path = [...s.path.slice(0, -1), [s.x, s.h]];
    } else if (!lv.vine && s.E > 1 && stabilityMax(lv, s) < THICK_TGT) {
      const k = 0.3 + 0.7 * Math.sqrt(Math.min(1, L));
      s.d += (TK0 + TK1 * s.d) * k * dt; s.thick = true;
      s.E -= CTS * (1 + s.d / 25) * dt;
    }
    // 結果
    const g = gustAt(lv, s.t), st = stability(lv, s, g);
    if (!lv.vine) s.minStab = Math.min(s.minStab, st);
    if (s.h >= lv.goal) s.res = 'done';
    else if (!lv.vine && st < 1) s.res = g > 0.05 && stability(lv, s, 0) >= 1 ? 'wind' : 'fall';
    else if (lv.vine && s.free > FREE_MAX) s.res = 'droop';
    else if (s.E <= 0) { s.E = 0; s.res = 'starve'; }
    else if (lv.gap && s.opened && s.gapR - s.gapL <= 0.3 && s.h < CB1) s.res = 'closed';
    else if (s.t >= lv.dur) s.res = 'time';
    return s;
  }

  /** 長板根：點一下多長一點（樹要夠高、有能量）。 */
  function buttress(b, i) {
    const lv = level(i);
    if (!lv.wind || b.res || b.h < BUTT_MIN_H || b.B >= 1 || b.E <= BUTT_COST) return b;
    return { ...b, B: Math.min(1, b.B + BUTT_STEP), E: b.E - BUTT_COST };
  }
  const canButtress = (b, i) => !!level(i).wind && b.h >= BUTT_MIN_H && b.B < 1;

  /** 隊長示範／自動過關：回傳 { grow, lean, buttress }（會改 s.apT、s.apW 記住現在在長粗）。 */
  function autopilot(s, i) {
    const lv = level(i);
    if (lv.vine) {
      const wp = lv.route.find(([, h]) => h > s.h + 0.25) || lv.route[lv.route.length - 1];
      const dx = wp[0] - s.x, dh = Math.max(0.2, wp[1] - s.h);
      const lean = Math.abs(dx) < 0.12 ? 0 : clamp(dx / dh * 1.6, -1, 1);
      return { grow: true, lean };
    }
    if (lv.gap && !s.opened) return { grow: false, lean: 0 };
    let tx = lv.apX ?? 20;
    for (const o of lv.obst || []) if (o.h > s.h - 0.4 && o.h - s.h < 6 && Math.abs(tx - o.x) < o.w + 0.6) tx = o.x - o.w - 0.7;
    tx = clamp(tx, s.gapL + 0.8, s.gapR - 0.8);
    const dx = tx - s.x, lean = Math.abs(dx) < 0.15 ? 0 : clamp(dx * 1.2, -1, 1);
    const sm = stabilityMax(lv, s);
    if (s.apT && (sm >= THICK_TGT * 0.97 || s.E < 2)) s.apT = false;
    if (!s.apT && sm < 1.28) s.apT = true;
    const butt = canButtress(s, i) && s.E > 15;
    return { grow: !s.apT, lean: s.apT ? 0 : lean, buttress: butt };
  }

  // ---------- 星星 ----------
  function bonus(s, i) {
    const id = level(i).id;
    if (id === 'gap') return s.minStab >= 1.2;
    if (id === 'wait') return s.shadeT <= 2;
    if (id === 'vine') return s.E >= 25;
    if (id === 'kapok') return s.minStab >= 1.1;
    return s.shadeT <= 3;
  }
  function stars(s, i) {
    if (s.res !== 'done') return 0;
    return 1 + (s.t <= level(i).par ? 1 : 0) + (bonus(s, i) ? 1 : 0);
  }

  // ---------- 研究站：藍閃蝶的結構色 ----------
  // 翅鱗上的小脊有一層一層的薄片，層與層的距離 d 固定。光在相鄰兩層反射，路程差 2·n·d·cosθt 剛好等於一個波長時最亮：
  //   反射峰 λ = 2 × n × d × cos(θt)，sin(θt) = sin(轉的角度) / n（一階近似，遊戲取 n = 1.4、d = 165 nm）。
  const MORPHO_N = 1.4, MORPHO_D = 165;
  function peakNm(angle, d = MORPHO_D, n = MORPHO_N) {
    const a = clamp(angle, -80, 80) * Math.PI / 180, st = Math.sin(a) / n;
    return 2 * n * d * Math.sqrt(1 - st * st);
  }
  /** 波長 → 大概的顏色（0–1 的 RGB）與人眼看得到的程度。380 以下是紫外線，看不到。 */
  function nmToRgb(nm) {
    let r = 0, g = 0, b = 0;
    if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
    else if (nm >= 440 && nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm >= 490 && nm < 510) { g = 1; b = -(nm - 510) / 20; }
    else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / 65; }
    else if (nm >= 645 && nm <= 780) { r = 1; }
    const vis = nm < 380 || nm > 780 ? 0 : nm < 420 ? 0.15 + 0.85 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (780 - nm) / 80 : 1;
    return { r, g, b, vis };
  }
  const MORPHO_HALF = 35; // 反射峰半寬（nm，遊戲設定）
  /** 翅膀看起來的顏色：lamp＝'white' 或 'red'；structure＝小格子還在不在。回傳 {rgb:[0–255], bright 0–1, peak}。 */
  function wingColor(angle, { lamp = 'white', structure = true } = {}) {
    const peak = peakNm(angle), base = [58, 40, 28];
    if (!structure) return { rgb: base, bright: 0, peak: null };
    let R = 0, G = 0, Bc = 0, W = 0;
    for (let nm = 380; nm <= 780; nm += 5) {
      const refl = Math.max(0, 1 - Math.abs(nm - peak) / MORPHO_HALF);
      const light = lamp === 'red' ? Math.max(0, 1 - Math.abs(nm - 630) / 20) : 1;
      const c = nmToRgb(nm), k = refl * light * c.vis;
      R += c.r * k; G += c.g * k; Bc += c.b * k; W += light;
    }
    const sc = 7 / (lamp === 'red' ? 9 : 40);
    const add = [R, G, Bc].map((v) => v * sc), bright = clamp(Math.max(...add), 0, 1);
    const rgb = base.map((v, k) => Math.round(clamp(v / 255 * (1 - 0.8 * bright) + add[k], 0, 1) * 255));
    return { rgb, bright, peak, W };
  }
  /** 研究站的任務：blue 亮藍、violet 變紫、uv 峰跑到紫外線、flat 壓扁小格子。 */
  function morphoTask(angle, opt = {}) {
    if (opt.structure === false) return 'flat';
    if ((opt.lamp || 'white') !== 'white') return null;
    const p = peakNm(angle);
    if (p >= 440 && Math.abs(angle) <= 10) return 'blue';
    if (p >= 395 && p < 430) return 'violet';
    if (p < 385) return 'uv';
    return null;
  }
  const MORPHO_TASKS = ['blue', 'violet', 'uv', 'flat'];

  // ---------- 研究站：吼猴 ----------
  // 按住吼叫，聲音越來越大；喉嚨裡的舌骨共鳴箱越大，聲音越低沉、傳得越遠（遊戲設定：小箱最遠 1.5 公里、大箱 4.5 公里）。
  const HOWL_FULL = 2.2;  // 吼 2.2 秒到最大聲
  const HOWL_REACH = { small: 1.5, big: 4.5 };
  const NEIGHBOR_KM = 3;  // 隔壁猴群在 3 公里外
  const howlReach = (box, held) => HOWL_REACH[box] * clamp(held / HOWL_FULL, 0, 1);
  /** 共鳴峰（formant）的頻率：箱子越大越低（示意，Hz）。 */
  const formants = (box) => (box === 'big' ? [300, 750, 1300] : [650, 1400, 2400]);

  // ---------- 研究站：雨林四個樓層 ----------
  /** 測量器在高度 h 量到的數字（示意值）：光 %、濕度 %、風、溫度 °C。 */
  function probe(h) {
    const L = h < FLOOR ? 2 : h < CB0 ? lerp(3, 8, (h - FLOOR) / (CB0 - FLOOR)) : h < CB1 ? lerp(10, 80, (h - CB0) / (CB1 - CB0)) : 100;
    const hum = h < CB0 ? lerp(95, 88, h / CB0) : h < CB1 ? lerp(85, 72, (h - CB0) / (CB1 - CB0)) : lerp(70, 60, clamp((h - CB1) / (HMAX - CB1), 0, 1));
    const wind = h < CB0 ? 0 : h < CB1 ? 1 : 2;
    const temp = h < CB0 ? lerp(25, 27, h / CB0) : h < CB1 ? lerp(28, 31, (h - CB0) / (CB1 - CB0)) : 33;
    return { light: Math.round(L), hum: Math.round(hum), wind, temp: Math.round(temp), layer: layerAt(h) };
  }
  // 誰住在哪一層（ok：可以接受的答案）
  const DWELLERS = [
    { id: 'ant', ok: ['floor'] },
    { id: 'morpho', ok: ['under'] },
    { id: 'howler', ok: ['canopy'] },
    { id: 'frog', ok: ['floor', 'under'] },
    { id: 'sloth', ok: ['canopy'] },
    { id: 'eagle', ok: ['emergent', 'canopy'] },
    { id: 'kapok', ok: ['emergent'] },
  ];
  const placeOk = (id, layer) => !!DWELLERS.find((d) => d.id === id)?.ok.includes(layer);

  // ---------- 收集卡 ----------
  const RECORDS = [{ id: 'gap' }, { id: 'bank' }, { id: 'liana' }, { id: 'kapok' }, { id: 'storm' }, { id: 'oops' }, { id: 'morpho' }, { id: 'howler' }, { id: 'floors' }];

  const api = { WX, FLOOR, CB0, CB1, HMAX, LAYERS, layerAt, T_CAN, T_HERB, T_CLUMP, T_RIVAL, PH, BASE, VG, CGS, TK0, TK1, CTS, THICK_TGT, VGV, CGV, GRAB, FREE_MAX, LEAN_X, LEAN_H, CROWN_W,
    KH, hcrit, windK, BUTT, BUTT_STEP, BUTT_COST, BUTT_MIN_H, gustAt, gustIn, stability, stabilityMax, LEVELS, level, start, lightAt, shadedByRival, supportAt, segDist,
    step, buttress, canButtress, autopilot, bonus, stars,
    MORPHO_N, MORPHO_D, MORPHO_HALF, peakNm, nmToRgb, wingColor, morphoTask, MORPHO_TASKS,
    HOWL_FULL, HOWL_REACH, NEIGHBOR_KM, howlReach, formants, probe, DWELLERS, placeOk, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WingcolModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
