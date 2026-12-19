// 太平洋大怒神（聖嬰與反聖嬰）——規則、數字、計分（可以用 node 測）。
// 玩法一「太平洋大怒神」：從側面看赤道太平洋，像一個大浴缸。玩家按住＝信風（東風）吹強，放開＝信風慢慢變弱。
//   信風把溫暖的表層海水吹到西邊堆高（印尼、澳洲的暖池），東邊（秘魯）溫躍層變淺，湧升流把底下的冷水帶上來，魚跟著冷水來。
//   信風太弱＝聖嬰：暖水倒灌回東邊、溫躍層變深，湧升流抽上來的是溫水，鯷魚不見了、印尼乾旱。信風太強＝反聖嬰：印尼淹水。
//   東西海溫差越大，信風越強（海氣正回饋，Bjerknes 回饋）；海洋反應比較慢，要提早吹。
//   第 3 關有「西風爆發」引起的海底暖水波（凱爾文波）往東走，要預測；第 4 關分成西段、東段兩股信風，做出中太平洋型聖嬰；
//   最後一關重現 2020–2023 年的三重反聖嬰。
// 玩法二「聖嬰研究站」：海鬣蜥縮骨功、聖嬰名字的由來、看海溫圖、溫躍層蹺蹺板（舊實驗「聖嬰的海洋蹺蹺板」）。
// 所有數字都是遊戲設定（時間快了好幾百萬倍、深度和溫度是好算的整數），真實數字寫在 config.js 的 limit。
// step() 會直接改傳進去的狀態再傳回來（每秒跑 60 次，複製太浪費）。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 海洋（x：0＝西邊印尼、1＝東邊秘魯） ----------
  const N = 32;
  const XS = Array.from({ length: N }, (_, i) => (i + 0.5) / N);
  const H0 = 110;        // 暖水層平均厚度（公尺，遊戲設定）
  const K = 140;         // 信風 1 倍時，西邊比東邊深 140 公尺（西 180、東 40）
  const HMIN = 18, HMAX = 280;
  const HS = 60;         // 溫躍層越深，湧升流抽上來的水越不冷（每深 60 公尺冷卻剩 1/e）
  const COOL = 7.0;      // 湧升流冷卻強度（°C，遊戲設定）
  const TAU_H = 2.2;     // 溫躍層跟上風要多久（秒，遊戲時間）
  const TAU_T = 1.3;     // 海面溫度跟上要多久（秒）
  const TB = (x) => 28.8 - 1.6 * x;   // 沒有湧升流時的海面溫度（°C）
  const RISE = 0.8, PMIN = 0.1, PMAX = 2;   // 按住時信風每秒變強 0.8；放開時每秒變弱 fall（每關不同）
  const WMAX = 2.2;
  const BOX = { w: [0.04, 0.3], c: [0.4, 0.62], e: [0.7, 0.95], gal: [0.82, 0.9] };   // 印尼、中太平洋、東太平洋（尼諾區）、加拉巴哥
  const KV = 0.1, KW = 0.075, KSTAY = 2.6;  // 海底暖水波：每秒往東 0.1、寬 0.075；到東岸後慢慢散掉

  // ---------- 門檻（遊戲設定） ----------
  const NINO = 1.0;      // 東太平洋比平常暖／冷 1.0°C 以上＝遊戲裡的聖嬰／反聖嬰（真實的門檻是 0.5°C、要持續好幾個月）
  const FISH_HI = 1.0, FISH_LO = 0.2;   // 東邊暖到 +1.0 魚就全跑了；+0.2 以下魚最多
  const DRY = 1.1, WET = 1.3;           // 東西海溫差比平常小 1.1 → 印尼乾旱；大 1.3 → 印尼淹水

  // ---------- 關卡 ----------
  // regions：要照顧的地方；fb：海氣回饋強度；fall：放開時信風每秒變弱多少；wwb：[時間, 秒數, 強度, 海底暖水波大小]
  // two：西段、東段分開吹；cards：要做出的海溫樣子；track：照著歷史曲線走
  const LEVELS = [
    { id: 'trade', dur: 30, regions: ['fish'], fb: 0, fall: 0.32, wwb: [], start: 1.0 },
    { id: 'walker', dur: 34, regions: ['fish', 'west'], fb: 0.1, fall: 0.36, wwb: [], start: 1.0 },
    { id: 'kelvin', dur: 40, regions: ['fish', 'west', 'iguana'], fb: 0.14, fall: 0.4, wwb: [[5, 2.2, 0.9, 60], [21, 2.2, 1.0, 70]], start: 1.0 },
    { id: 'modoki', dur: 54, regions: [], fb: 0.06, fall: 0.4, wwb: [], two: true, cards: ['modoki', 'normal', 'elnino'], hold: 2.5, start: 1.0 },
    { id: 'triple', dur: 54, regions: [], fb: 0.12, fall: 0.4, wwb: [], track: true, start: 1.2 },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  const CATCH_GOAL = 75;            // 漁獲 75 分以上多一顆星
  const STAR_T = [0, 0, 0, 14, 0];  // 第 4 關：時間剩 14 秒以上多一顆星
  const STAR_T3 = 26;               // 第 4 關：剩 26 秒以上第三顆星
  const BAND = 0.55;                // 最後一關：要待在歷史曲線上下 0.5°C 以內

  // 2020 年 7 月到 2023 年 7 月，東太平洋（尼諾 3.4 區）比平常暖多少（°C，依 NOAA ONI 三個月平均大致描出）
  const HISTORY = [-0.4, -0.6, -0.9, -1.2, -1.3, -1.2, -1.0, -0.9, -0.8, -0.7, -0.5, -0.4, -0.4, -0.5, -0.7, -0.8, -1.0, -1.0,
    -1.0, -0.9, -1.0, -1.1, -1.0, -0.9, -0.8, -0.9, -1.0, -1.0, -0.9, -0.8, -0.7, -0.4, -0.1, 0.2, 0.5, 0.8, 1.1];
  const HIST_START = { y: 2020, m: 7 };
  /** 最後一關：時間 t 對應第幾個月（0..36，可以有小數）。 */
  const histMonth = (t) => clamp(t / level(4).dur * (HISTORY.length - 1), 0, HISTORY.length - 1);
  function histAt(t) { const m = histMonth(t), i = Math.floor(m), k = m - i; return HISTORY[i] + ((HISTORY[Math.min(i + 1, HISTORY.length - 1)] - HISTORY[i]) * k); }
  function histDate(t) { const m = Math.round(histMonth(t)) + HIST_START.m - 1; return { y: HIST_START.y + Math.floor(m / 12), m: (m % 12) + 1 }; }
  // 最後一關畫面上跳出來的真實事件（第幾個月）
  const NEWS = [{ m: 4, id: 'hurricane' }, { m: 17, id: 'africa' }, { m: 20, id: 'australia' }, { m: 26, id: 'third' }, { m: 32, id: 'over' }, { m: 35, id: 'nino23' }];

  // ---------- 物理 ----------
  /** 每一格的信風：西段、東段在中間平滑接起來。 */
  function windAt(x, tw, te) { const k = clamp((x - 0.56) / 0.14, 0, 1); return tw + (te - tw) * k; }
  /** 信風吹到穩定時，每一格溫躍層多深：風把暖水往西推，總量不變（平均還是 H0）。 */
  function hEq(tw, te, out = new Array(N)) {
    let S = 0, sum = 0, prev = 0; const dx = 1 / N;
    for (let i = 0; i < N; i++) { const tau = Math.max(0, windAt(XS[i], tw, te)); if (i) S -= K * dx * (prev + tau) / 2; prev = tau; out[i] = S; sum += S; }
    const mean = sum / N;
    for (let i = 0; i < N; i++) out[i] = clamp(H0 + out[i] - mean, HMIN, HMAX);
    return out;
  }
  /** 海面溫度的目標：風越強、溫躍層越淺，湧升流抽上來的水越冷。 */
  const up = (tau) => 1.6 * Math.max(0, tau) / (0.6 + Math.max(0, tau));   // 風越強湧升流越強，但不會無限變強
  const tStar = (x, tau, h) => TB(x) - COOL * up(tau) * Math.exp(-Math.max(HMIN, h) / HS);
  // 平常（信風 1 倍）的樣子：拿來算「比平常暖／冷多少」
  const H_NORM = hEq(1, 1);
  const T_NORM = XS.map((x, i) => tStar(x, 1, H_NORM[i]));
  const boxMean = (arr, b) => { let s = 0, n = 0; for (let i = 0; i < N; i++) if (XS[i] >= b[0] && XS[i] <= b[1]) { s += arr[i]; n++; } return s / n; };
  const GRAD0 = boxMean(T_NORM, BOX.w) - boxMean(T_NORM, BOX.e);   // 平常西邊比東邊暖多少

  function bumpAt(s, x) { let b = 0; for (const p of s.waves) { const d = (x - p.x) / KW; b += p.amp * Math.exp(-d * d); } return b; }
  /** 用某一組風，算出穩定以後的狀態（開場和研究站的海溫圖用）。 */
  function steady(tw, te) {
    const h = hEq(tw, te), T = XS.map((x, i) => tStar(x, windAt(x, tw, te), h[i]));
    return { h, T, A: T.map((v, i) => v - T_NORM[i]) };
  }
  function measure(s) {
    const A = s.A; for (let i = 0; i < N; i++) A[i] = s.T[i] - T_NORM[i];
    s.E = boxMean(A, BOX.e); s.Wa = boxMean(A, BOX.w); s.Ca = boxMean(A, BOX.c); s.Ga = boxMean(A, BOX.gal);
    s.grad = boxMean(s.T, BOX.w) - boxMean(s.T, BOX.e); s.R = s.grad - GRAD0;
  }

  function start(lv, seed) {
    const L = level(lv);
    const w0 = L.track ? L.start : 1;
    const st = steady(w0, w0);
    const s = {
      lv: lv | 0, t: 0, res: null, ev: [], seed: seed || 1,
      Pw: w0, Pe: w0, tw: w0, te: w0, fb: 0, gust: 0, h: st.h.slice(), T: st.T.slice(), A: new Array(N).fill(0), waves: [], wwbDone: 0,
      E: 0, Wa: 0, Ca: 0, Ga: 0, grad: GRAD0, R: 0,
      tr: { fish: 0, dry: 0, wet: 0, iguana: 0, hist: 0 }, maxTr: 0, catch: 0, igL: 100, fishD: 1,
      card: 0, cardT: 0, inBand: 0, bandT: 0, newsDone: 0, sawNino: false, sawNina: false, holdT: 0,
    };
    if (L.track) {   // 一開始就在歷史曲線上（2020 年 7 月：-0.4）
      for (let k = 0; k < 600; k++) { s.Pw = s.Pe = clamp(s.Pw + (s.E - HISTORY[0]) * 0.02, 0.5, 2); stepOcean(s, 1 / 60, L); }
    }
    measure(s);
    return s;
  }
  function stepOcean(s, dt, L) {
    // 海氣回饋：東西海溫差比平常小（東邊變暖）→ 信風變弱；比平常大 → 信風變強
    s.fb = L.fb * (s.grad - GRAD0);
    s.tw = clamp(s.Pw + s.fb - s.gust, 0, WMAX);
    s.te = clamp(s.Pe + s.fb - (L.two ? 0 : s.gust), 0, WMAX);
    const heq = hEq(s.tw, s.te);
    const kh = Math.min(1, dt / TAU_H), kt = Math.min(1, dt / TAU_T);
    for (let i = 0; i < N; i++) {
      s.h[i] += (heq[i] - s.h[i]) * kh;
      const he = s.h[i] + bumpAt(s, XS[i]);
      s.T[i] += (tStar(XS[i], windAt(XS[i], s.tw, s.te), he) - s.T[i]) * kt;
    }
    // 海底暖水波往東走，到了東岸就停在那裡慢慢散掉
    for (let j = s.waves.length - 1; j >= 0; j--) {
      const p = s.waves[j];
      if (p.x < 1) p.x = Math.min(1, p.x + KV * dt); else { p.amp *= Math.exp(-dt / KSTAY); if (!p.arrived) { p.arrived = true; s.ev.push('arrive'); } }
      if (p.amp < 3) s.waves.splice(j, 1);
    }
    measure(s);
  }

  /** inp：{ w: 西段（或整個）信風按住, e: 東段按住 }。 */
  function step(s, inp, dt) {
    s.ev.length = 0;
    if (s.res) return s;
    const L = level(s.lv);
    s.t += dt;
    const fall = L.fall;
    const hw = !!inp.w, he = L.two ? !!inp.e : hw;
    s.Pw = clamp(s.Pw + (hw ? RISE : -fall) * dt, PMIN, PMAX);
    s.Pe = clamp(s.Pe + (he ? RISE : -fall) * dt, PMIN, PMAX);
    if (hw || he) s.holdT += dt;
    // 西風爆發：信風突然被吹掉一截，還送出一個往東走的海底暖水波
    s.gust = 0;
    for (let k = 0; k < L.wwb.length; k++) {
      const [t0, d, g, amp] = L.wwb[k];
      if (s.t >= t0 && s.t < t0 + d) s.gust = g;
      if (s.t >= t0 && s.wwbDone <= k) { s.wwbDone = k + 1; s.waves.push({ x: 0.12, amp, arrived: false }); s.ev.push('wwb'); }
    }
    stepOcean(s, dt, L);
    if (s.E >= NINO && !s.sawNino) { s.sawNino = true; s.ev.push('nino'); }
    if (s.E <= -NINO && !s.sawNina) { s.sawNina = true; s.ev.push('nina'); }

    // 秘魯的魚：東邊夠冷才有魚
    s.fishD = clamp((FISH_HI - s.E) / (FISH_HI - FISH_LO), 0, 1);
    const tr = s.tr, has = (r) => L.regions.includes(r);
    if (has('fish')) {
      s.catch = Math.min(100, s.catch + s.fishD * dt * 100 / L.dur);
      if (s.E > 0.8) tr.fish += (8 + 18 * (s.E - 0.8)) * dt; else tr.fish -= 12 * dt;
    }
    if (has('west')) {
      if (s.R < -DRY) tr.dry += (10 + 22 * (-s.R - DRY)) * dt; else tr.dry -= 12 * dt;
      if (s.R > WET) tr.wet += (10 + 22 * (s.R - WET)) * dt; else tr.wet -= 12 * dt;
    }
    // 加拉巴哥的海鬣蜥：海水暖、海藻死掉就沒東西吃；吃不飽時身體縮短（最多 20%），省下力氣
    const food = clamp((1.15 - s.Ga) / 0.9, 0, 1);
    if (food < 0.6) s.igL = Math.max(80, s.igL - 5 * dt); else if (food > 0.8) s.igL = Math.min(100, s.igL + 2.5 * dt);
    s.igFood = food;
    if (has('iguana')) { const need = s.igL / 100, gap = need - (0.35 + 0.65 * food); if (gap > 0.05) tr.iguana += gap * 30 * dt; else tr.iguana -= 10 * dt; }
    for (const k of Object.keys(tr)) tr[k] = clamp(tr[k], 0, 100);

    // 第 4 關：照預報卡做出海溫的樣子
    if (L.cards) {
      const want = L.cards[s.card];
      if (pattern(s) === want) { s.cardT += dt; if (s.cardT >= L.hold) { s.card++; s.cardT = 0; s.ev.push('card'); if (s.card >= L.cards.length) { s.res = 'done'; return s; } } } else s.cardT = Math.max(0, s.cardT - dt * 1.5);
    }
    // 最後一關：跟著歷史曲線
    if (L.track) {
      const target = histAt(s.t), d = Math.abs(s.E - target);
      s.bandT += dt; if (d <= BAND) { s.inBand += dt; tr.hist -= 10 * dt; } else tr.hist += (6 + 18 * (d - BAND)) * dt;
      tr.hist = clamp(tr.hist, 0, 100);
      while (s.newsDone < NEWS.length && histMonth(s.t) >= NEWS[s.newsDone].m) { s.ev.push('news:' + NEWS[s.newsDone].id); s.newsDone++; }
    }
    s.maxTr = Math.max(s.maxTr, ...Object.values(tr));
    if (tr.fish >= 100) s.res = 'fish';
    else if (tr.dry >= 100) s.res = 'dry';
    else if (tr.wet >= 100) s.res = 'wet';
    else if (tr.iguana >= 100) s.res = 'iguana';
    else if (tr.hist >= 100) s.res = 'history';
    else if (s.t >= L.dur) s.res = L.cards ? 'time' : 'done';
    return s;
  }

  /** 現在的海溫是什麼樣子。 */
  function pattern(s) {
    if (s.Ca >= 0.55 && s.E <= 0.35 && s.Ca - s.E >= 0.45) return 'modoki';
    if (s.E >= 0.9 && s.E >= s.Ca) return 'elnino';
    if (s.E <= -0.8) return 'lanina';
    if (Math.abs(s.E) <= 0.4 && Math.abs(s.Ca) <= 0.4) return 'normal';
    return 'mixed';
  }
  /** 現在算聖嬰、反聖嬰還是正常（給畫面上的蹺蹺板看）。 */
  const phase = (E) => (E >= NINO ? 'nino' : E <= -NINO ? 'nina' : Math.abs(E) < 0.5 ? 'normal' : E > 0 ? 'warm' : 'cool');

  // ---------- 自動駕駛（隊長示範、自動過關） ----------
  const CARD_WIND = { modoki: [0.15, 1.75], normal: [1, 1], elnino: [0.25, 0.25], lanina: [1.7, 1.7] };
  /** 先在腦子裡想一下：風維持現在這樣（hold 給 null），過 horizon 秒東邊會多暖？比目標暖就按住。 */
  function predictE(s, holdW, holdE, horizon) {
    const L = level(s.lv), c = { ...s, h: s.h.slice(), T: s.T.slice(), A: s.A.slice(), waves: s.waves.map((p) => ({ ...p })), ev: [] };
    const dt = 1 / 30;
    for (let t = 0; t < horizon; t += dt) {
      if (holdW !== null) { c.Pw = clamp(c.Pw + (holdW ? RISE : -L.fall) * dt, PMIN, PMAX); c.Pe = clamp(c.Pe + ((L.two ? holdE : holdW) ? RISE : -L.fall) * dt, PMIN, PMAX); }
      c.gust = 0; for (const [t0, d, g] of L.wwb) if (c.t + t >= t0 && c.t + t < t0 + d) c.gust = g;
      stepOcean(c, dt, L);
    }
    return c.E;
  }
  function autopilot(s) {
    const L = level(s.lv);
    if (L.two) {
      const [ww, we] = CARD_WIND[L.cards[Math.min(s.card, L.cards.length - 1)]];
      return { w: s.Pw < ww, e: s.Pe < we };
    }
    let target = -0.1;
    if (L.track) target = histAt(s.t + 1.8);
    else if (L.regions.includes('west')) target = -0.15;
    // 海底暖水波快到了：先多吹一點
    const e = predictE(s, null, null, 2.4);
    return { w: e > target, e: e > target };
  }

  function stars(s) {
    if (s.res !== 'done') return 0;
    const L = level(s.lv);
    if (L.cards) { const left = L.dur - s.t; return 1 + (left >= STAR_T[3] ? 1 : 0) + (left >= STAR_T3 ? 1 : 0); }
    if (L.track) { const f = s.inBand / Math.max(1e-6, s.bandT); return 1 + (f >= 0.7 ? 1 : 0) + (f >= 0.85 ? 1 : 0); }
    return 1 + (s.catch >= CATCH_GOAL ? 1 : 0) + (s.maxTr < 50 && (s.lv > 0 || !s.sawNina) ? 1 : 0);
  }

  // ---------- 玩法二：研究站 ----------
  // 海鬣蜥縮骨功：18 個月，中間 7 個月是聖嬰（海藻死掉、食物變少）
  const IG = { months: 18, secPerMonth: 1.15, ninoFrom: 4, ninoTo: 11, foodNino: 0.62, foodNormal: 1, foodAfter: 1.08, energy0: 45, energyMax: 60, k: 22, shrink: 6, grow: 4, growCost: 0.5, minL: 80, endL: 97, svl: 34 };
  const igFood = (m) => (m < IG.ninoFrom ? IG.foodNormal : m < IG.ninoTo ? IG.foodNino : IG.foodAfter);
  function igStart() { return { t: 0, L: 100, en: IG.energy0, res: null, minL: 100 }; }
  /** act：-1 縮、+1 長、0 不動。 */
  function igStep(g, act, dt) {
    if (g.res) return g;
    g.t += dt;
    const m = g.t / IG.secPerMonth, food = igFood(m);
    if (act < 0) g.L = Math.max(IG.minL, g.L - IG.shrink * dt);
    if (act > 0 && g.L < 100) { g.L = Math.min(100, g.L + IG.grow * dt); g.en -= IG.grow * IG.growCost * dt; }
    g.en = Math.min(IG.energyMax, g.en + (food - g.L / 100) * IG.k * dt);
    g.minL = Math.min(g.minL, g.L);
    if (g.en <= 0) { g.en = 0; g.res = 'starve'; }
    else if (m >= IG.months) g.res = g.L >= IG.endL ? 'done' : 'small';
    return g;
  }
  // 聖嬰名字的由來（答案都是第 0 個）
  const NAME_Q = ['when', 'boy', 'girl', 'modoki'];
  // 看海溫圖：每張圖用一組信風做出來
  const MAPS = [{ id: 'elnino', w: [0.25, 0.3] }, { id: 'lanina', w: [1.75, 1.7] }, { id: 'modoki', w: [0.1, 1.5] }, { id: 'normal', w: [1, 1] }, { id: 'elnino', w: [0.45, 0.4] }, { id: 'lanina', w: [1.6, 1.5] }];
  const MAP_NEED = 5;
  const MAP_KINDS = ['elnino', 'lanina', 'modoki', 'normal'];
  // 溫躍層蹺蹺板：湧升流從 60 公尺深的地方抽水
  const PUMP_DEPTH = 60;
  /** 這陣風吹穩了以後，東邊溫躍層多深、抽上來的水幾度。 */
  function seesaw(wind) {
    const st = steady(wind, wind), i = N - 3, hE = st.h[i];
    const below = PUMP_DEPTH > hE;   // 抽水的地方在溫躍層下面＝冷水
    const waterT = below ? 15 + 5 * Math.exp(-(PUMP_DEPTH - hE) / 40) : TB(XS[i]) - 0.4;
    return { hE, hW: st.h[2], below, waterT, sstE: st.T[i], A: st.A[i] };
  }
  const STATIONS = ['iguana', 'name', 'map', 'seesaw'];

  // ---------- 收集卡 ----------
  const RECORDS = ['trade', 'walker', 'kelvin', 'modoki', 'triple', 'elnino', 'lanina', 'oops', 'iguana', 'name', 'map', 'seesaw'].map((id) => ({ id }));

  const api = { N, XS, H0, K, HMIN, HMAX, HS, COOL, TB, RISE, PMIN, PMAX, WMAX, BOX, KV, NINO, FISH_HI, FISH_LO, DRY, WET, GRAD0, H_NORM, T_NORM,
    LEVELS, level, CATCH_GOAL, STAR_T, STAR_T3, BAND, HISTORY, HIST_START, histMonth, histAt, histDate, NEWS,
    windAt, hEq, tStar, steady, bumpAt, start, step, pattern, phase, autopilot, predictE, CARD_WIND, stars,
    IG, igFood, igStart, igStep, NAME_Q, MAPS, MAP_NEED, MAP_KINDS, PUMP_DEPTH, seesaw, STATIONS, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EnsolabModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
