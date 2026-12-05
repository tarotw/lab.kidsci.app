'use strict';
// 阿瑞尼斯的鹽水燈泡：鹽在水裡拆成帶正電和負電的離子（電離），離子讓電流通過、燈泡亮起來；糖不會拆開，燈就不亮。
// 越濃越亮、越熱越亮（離子跑得快）；太多離子電流太大，燈泡會燒掉（點亮燈泡）。
// 再到溫度密碼：溫度高 10 度，反應大約快 2 倍（便當、蟋蟀），還有 1896 年手算的地球溫度（溫度密碼）。
// 純函式，可以用 node 測，畫面在 svante.js。
(function (root) {
  // ---------- 點亮燈泡 ----------
  // 單位是「遊戲克」和秒，亮度是 0–100 的遊戲數字，不是真的電流。
  const K = 25;              // 每 1 克溶掉的鹽，在 25°C 給的亮度
  const BURN = 100;          // 亮度到 100，燈泡就燒掉了
  const POUR = 1.0;          // 按住倒，每秒倒進去幾克
  const DISSOLVE = 0.8;      // 沉在杯底的顆粒每秒溶掉的比例（攪拌時再多 STIR_BOOST）
  const STIR_BOOST = 2.2;
  const STIR_DECAY = 1.6;    // 攪拌放手之後，水慢慢停下來（每秒少多少）
  const WATER = 0.75;        // 按一下加水：杯子裡的溶液剩 75%（多的從杯口流掉）
  const ROOM = 20;           // 室溫
  const WARM = 0.02;         // 每秒往室溫靠近的比例
  const HEAT = 8;            // 按住加熱，每秒升幾度
  const TMAX = 60;           // 加熱板最多到 60°C（大人控制）
  /** 溫度越高，離子在水裡跑得越快：25°C 是 1，每差 1 度差 2%（遊戲用的直線，真的大約也是每度 2%）。 */
  const mobility = (T) => Math.max(0.3, 1 + 0.02 * (T - 25));
  const brightness = (S, T) => K * S * mobility(T);

  // 關卡。jars：罐子裡裝什麼（'salt' 鹽、'sugar' 糖；mystery 時兩罐看起來一樣、順序隨機）。
  // band：亮度要停在這個範圍；多個 band 就是一題一題來（最後一關）。hold：每一題要在範圍裡累積幾秒。
  const LEVELS = [
    { id: 'first', time: 30, jars: ['salt'], band: [[35, 80]], hold: 3, temp: 25 },
    { id: 'mystery', time: 35, jars: ['salt', 'sugar'], mystery: true, band: [[40, 75]], hold: 4, temp: 25 },
    { id: 'faucet', time: 40, jars: ['salt'], faucet: 0.06, band: [[45, 75]], hold: 6, temp: 25 },
    { id: 'cold', time: 45, jars: ['salt'], limit: 2, heater: true, band: [[50, 80]], hold: 4, temp: 5 },
    { id: 'thesis', time: 80, jars: ['salt', 'sugar'], mystery: true, faucet: 0.05, band: [[20, 40], [60, 85], [40, 60]], hold: 2.5, temp: 25 },
  ];
  const PAR = [10, 14, 16, 18, 40];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** seed 決定神祕罐子的順序（0：左邊是鹽，1：右邊是鹽）。 */
  function start(i, seed = 0) {
    const l = level(i);
    const jars = l.mystery && seed % 2 ? [...l.jars].reverse() : [...l.jars];
    return { t: 0, S: 0, G: 0, P: [0, 0], left: jars.map(() => (l.limit ?? Infinity)), poured: [0, 0], jars, T: l.temp, stir: 0, B: 0, maxB: 0, q: 0, held: 0, waters: 0, res: null, why: null, ev: [] };
  }
  const bandOf = (s, i) => level(i).band[Math.min(s.q, level(i).band.length - 1)];
  const inBand = (s, i) => { const [lo, hi] = bandOf(s, i); return s.B >= lo && s.B <= hi; };
  /** 往前算 dt 秒。input：pour（倒第幾罐：0、1 或 -1）、stir（0–1，攪拌）、water（按一下加水）、heat（按住加熱）。回傳新的狀態。 */
  function step(s, input, dt, i) {
    if (s.res) return s;
    const l = level(i);
    const n = { ...s, t: s.t + dt, P: [...s.P], left: [...s.left], poured: [...s.poured], ev: [] };
    // 倒
    const j = input.pour;
    if ((j === 0 || j === 1) && j < n.jars.length && n.left[j] > 0) {
      const g = Math.min(POUR * dt, n.left[j]);
      n.left[j] -= g; n.P[j] += g; n.poured[j] += g;
    }
    // 攪拌
    n.stir = Math.max(Math.min(1, input.stir || 0), s.stir - STIR_DECAY * dt);
    // 溶解：顆粒溶掉；鹽溶掉就變成離子（S），糖溶掉還是一整個分子（G），不會帶電
    const rate = 1 - Math.exp(-(DISSOLVE + STIR_BOOST * n.stir) * dt);
    for (let k = 0; k < n.jars.length; k++) {
      const d = n.P[k] * rate; n.P[k] -= d;
      if (n.jars[k] === 'salt') n.S += d; else n.G += d;
    }
    // 加水（多的溶液從杯口流掉）、水龍頭一直滴進清水
    if (input.water) { n.S *= WATER; n.G *= WATER; n.waters = s.waters + 1; n.ev.push('water'); }
    if (l.faucet) { const k = Math.exp(-l.faucet * dt); n.S *= k; n.G *= k; }
    // 溫度
    if (l.heater && input.heat) n.T = Math.min(TMAX, s.T + HEAT * dt);
    else if (l.heater) n.T = s.T + (ROOM - s.T) * (1 - Math.exp(-WARM * dt));   // 冰水放著會慢慢回到室溫
    // 亮度
    n.B = brightness(n.S, n.T);
    n.maxB = Math.max(s.maxB, n.B);
    if (n.B >= BURN) { n.res = 'burn'; n.why = 'burn'; return n; }
    if (inBand(n, i)) {
      n.held = s.held + dt;
      if (n.held >= l.hold) {
        n.ev.push('stage');
        if (n.q >= l.band.length - 1) { n.res = 'win'; return n; }
        n.q = s.q + 1; n.held = 0;
      }
    }
    if (n.t >= l.time) { n.res = 'fail'; n.why = failWhy(n, i); }
    return n;
  }
  /** 時間到了沒過關：說得出原因。 */
  function failWhy(s, i) {
    const l = level(i), [lo, hi] = bandOf(s, i);
    if (s.B > hi) return 'bright';
    if (s.G > 0.4 && s.G > s.S) return 'sugar';
    if (l.heater && s.T < 25) return 'cold';
    return 'dim';
  }
  /** 星星：過關 1 顆；在標準時間內 1 顆；亮度從來沒有超過 92（燈泡沒有差點燒掉）1 顆。 */
  function stars(s, i) { if (s.res !== 'win') return 0; return 1 + (s.t <= PAR[i] ? 1 : 0) + (s.maxB < 92 ? 1 : 0); }
  /** 「之後會到多亮」：已經溶掉的＋還沒溶掉的鹽都算進去（隊長示範用）。 */
  const future = (s) => brightness(s.S + s.jars.reduce((a, k, j) => a + (k === 'salt' ? s.P[j] : 0), 0), s.T);
  /** 隊長示範：神祕罐子先每罐倒一點點試試看（有離子才是鹽），一邊攪拌；看「之後會到多亮」決定要不要再倒；太亮就加水；水太冷就加熱。 */
  function autopilot(s, i, mem = {}) {
    const l = level(i), [lo, hi] = bandOf(s, i);
    const inp = { pour: -1, stir: 1, water: false, heat: false };
    let salt = s.jars.indexOf('salt');
    if (l.mystery) {
      // 先試左邊那罐
      if (mem.known === undefined) {
        if (s.poured[0] < 0.25) { inp.pour = 0; return inp; }
        if (s.P[0] > 0.03) return inp;              // 等它溶掉
        mem.known = s.S > 0.05 ? 0 : 1;            // 有離子＝鹽
      }
      salt = mem.known;
    }
    const mid = (lo + hi) / 2, f = future(s);
    if (l.heater) {
      if (s.left[salt] > 0) inp.pour = salt;
      inp.heat = s.T < 38;
      return inp;
    }
    if (s.B > hi - 1 || f > hi + 4) { if (!mem.wait || s.t > mem.wait) { inp.water = true; mem.wait = s.t + 0.9; } return inp; }
    if (f < mid - 2) inp.pour = salt;
    return inp;
  }
  /** 從頭到尾跑一次：policy(s, i, k) 回傳 input。 */
  function simulate(i, policy, seed = 0, dt = 1 / 60) {
    let s = start(i, seed), k = 0;
    while (!s.res) s = step(s, policy(s, i, k++), dt, i);
    return s;
  }

  // ---------- 溫度密碼 ----------
  // 溫度高 10 度，化學反應（還有細菌長大）大約快 2 倍：遊戲用的簡單規則（阿瑞尼斯 1889 年研究溫度和反應速度）。
  const Q10 = 2;
  const speedAt = (T, ref = 25) => Math.pow(Q10, (T - ref) / 10);
  // 便當：細菌在 35°C 大約 20 分鐘多一倍（遊戲設定，參考美國農業部「細菌最快 20 分鐘多一倍」）；冰箱裡幾乎長不大。
  const PLACES = [{ id: 'fridge', T: 4 }, { id: 'room', T: 25 }, { id: 'car', T: 35 }];
  const doublingMin = (T) => (T <= 5 ? Infinity : 20 * Math.pow(Q10, (35 - T) / 10));
  const germs = (T, hours) => (doublingMin(T) === Infinity ? 1 : Math.pow(2, (hours * 60) / doublingMin(T)));
  const SPOIL = 1000;   // 細菌變成 1000 倍就算壞掉了（遊戲設定）
  const spoilHour = (T) => (doublingMin(T) === Infinity ? Infinity : (Math.log2(SPOIL) * doublingMin(T)) / 60);
  // 蟋蟀溫度計：數 8 秒叫幾聲，加 5 就是攝氏溫度（雪白樹蟋，5–30°C 比較準）
  const chirpsIn8 = (T) => Math.max(0, Math.round(T - 5));
  const tempFromChirps = (n) => n + 5;
  function cricketChoices(T, seed = 0) { const opts = [T, T - 6, T + 6]; const r = seed % 3; return [...opts.slice(r), ...opts.slice(0, r)]; }
  // 1896：二氧化碳變兩倍，阿瑞尼斯手算地球平均會暖大約 5–6°C；今天的電腦模型大約 3°C（可能 2.5–4°C）
  const CO2_1896 = [5, 6], CO2_TODAY = [2.5, 4], CO2_BEST = 3;
  const GRID = { bands: 4, seasons: 3 };   // 遊戲裡要算的格子（真的他算了上萬次）

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'lowgrade', date: '1884' },  // 博士論文（電解質的導電）只拿到勉強及格的低分
    { id: 'ostwald', date: '1884' },   // 德國化學家奧士華讀了論文，特地到烏普薩拉找他
    { id: 'rate', date: '1889' },      // 研究溫度和反應速度（阿瑞尼斯方程式）
    { id: 'climate', date: '1896' },   // 手算二氧化碳和地球溫度
    { id: 'nobel', date: '1903' },     // 諾貝爾化學獎，瑞典第一位諾貝爾獎得主
  ];

  const api = { K, BURN, POUR, DISSOLVE, STIR_BOOST, WATER, ROOM, HEAT, TMAX, mobility, brightness, LEVELS, PAR, level, start, bandOf, inBand, step, failWhy, stars, future, autopilot, simulate,
    Q10, speedAt, PLACES, doublingMin, germs, SPOIL, spoilHour, chirpsIn8, tempFromChirps, cricketChoices, CO2_1896, CO2_TODAY, CO2_BEST, GRID, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SvanteModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
