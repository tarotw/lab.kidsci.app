'use strict';
// 雷射假星星的規則和數字：大氣亂流把星星推來推去（幫星星戴眼鏡），雷射在高空點一顆假星星，
// 再讓四座望遠鏡的光在地下隧道走一樣長的路（地下合體遊戲）。純函式，可以用 node 測，畫面在 laserstar.js。
(function (root) {
  // ---------- 幫星星戴眼鏡 ----------
  // 單位是「遊戲格」和秒：亂流有多大、多快都是遊戲的設定，只保留「空氣一直把星光推歪、鏡子要一直推回來」。
  // A：亂流推多遠；spd：晃多快；jit：細碎的抖動（手指追不到，連隊長也只能盡量）；R：目標圈的半徑；
  // need：要拍到幾秒清楚的照片；smear：糊掉幾秒照片就毀了；time：整關的時間（包含發射雷射）；
  // lasers：要先發射幾道雷射；sweep：雷射左右掃的速度；tol：雷射要多準（鈉層上離目標點幾格以內）。
  const LEVELS = [
    { id: 'double', A: 40, spd: 0.7, jit: 0, R: 34, bias: [58, -40], need: 4, smear: 6, time: 30, lasers: 0 },
    { id: 'windy', A: 50, spd: 1.0, jit: 0.04, R: 32, bias: [-56, 44], need: 5, smear: 6, time: 32, lasers: 0 },
    { id: 'galaxy', A: 52, spd: 1.0, jit: 0.05, R: 32, bias: [52, 48], need: 6, smear: 7, time: 45, lasers: 1, sweep: 0.5, tol: 40 },
    { id: 'neptune', A: 54, spd: 1.05, jit: 0.06, R: 30, bias: [-60, -44], need: 10, smear: 9, time: 75, lasers: 4, sweep: 0.5, tol: 38 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 由種子算出一組固定的相位（同一個種子，亂流就一模一樣，方便重播和測試）。 */
  function phases(seed) {
    let s = (seed >>> 0) || 1; const out = [];
    for (let i = 0; i < 10; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; out.push((s / 4294967296) * Math.PI * 2); }
    return out;
  }
  /** 第 t 秒時，亂流把星星推到哪裡（離目標圈中心的偏移）。 */
  function turb(t, lv, ph) {
    const A = lv.A, w = lv.spd, j = lv.jit;
    const x = lv.bias[0] + A * (0.55 * Math.cos(0.55 * w * t + ph[0]) + 0.3 * Math.sin(1.31 * w * t + ph[1]) + 0.16 * Math.sin(2.7 * w * t + ph[2]) + j * Math.sin(7.3 * w * t + ph[3]));
    const y = lv.bias[1] + A * (0.5 * Math.sin(0.55 * w * t + ph[0]) + 0.3 * Math.cos(1.07 * w * t + ph[4]) + 0.16 * Math.sin(2.3 * w * t + ph[5]) + j * Math.cos(6.1 * w * t + ph[6]));
    return { x, y };
  }
  /** 星星在目鏡裡的位置＝亂流＋變形鏡的修正。 */
  const offset = (t, corr, lv, ph) => { const w = turb(t, lv, ph); return { x: w.x + corr.x, y: w.y + corr.y }; };
  const sharp = (off, lv) => Math.hypot(off.x, off.y) <= lv.R;
  function startObs(i, seed = 1) {
    const lv = level(i);
    return { t: 0, ph: phases(seed), corr: { x: 0, y: 0 }, phase: lv.lasers ? 'laser' : 'expose', shots: 0, sharp: 0, smear: 0, eT: 0 };
  }
  /** 曝光往前算 dt 秒：在圈裡就累積「清楚」，在圈外就累積「糊掉」。 */
  function stepObs(s, corr, dt, lv) {
    const n = { ...s, t: s.t + dt, corr: { ...corr } };
    if (s.phase === 'expose') {
      n.eT = s.eT + dt;
      if (sharp(offset(n.t, corr, lv, s.ph), lv)) n.sharp = s.sharp + dt; else n.smear = s.smear + dt;
    }
    return n;
  }
  /** 結束了嗎？ok 拍到了、blur 照片糊掉、time 時間到（天快亮了）。 */
  function checkObs(s, lv) {
    if (s.sharp >= lv.need) return 'ok';
    if (s.smear >= lv.smear) return 'blur';
    if (s.t >= lv.time) return 'time';
    return null;
  }
  /** 照片的星星數：糊掉的時間越少越多（3 顆最好）。 */
  const starsFor = (s, lv) => (s.smear <= lv.smear / 3 ? 3 : s.smear <= (lv.smear * 2) / 3 ? 2 : 1);

  // ---------- 雷射假星星 ----------
  // 側面看：雷射從圓頂往上打，在大約 90 公里高的鈉原子層點出一顆假星星。畫面上雷射左右掃，鈉層上的位置是 x。
  const SODIUM_KM = 90;
  const SWEEP_X = 250;   // 雷射在鈉層上最遠掃到左右幾格
  /** 每一道雷射要打到的目標點（在鈉層上，對著要看的那個天體）。四道就排在天體的四周。 */
  function laserTargets(lv) { return lv.lasers === 4 ? [-96, 96, -40, 40] : lv.lasers ? [52] : []; }
  /** 第 k 道雷射在第 t 秒掃到哪裡（每一道從不同的地方開始掃）。 */
  const laserX = (t, k, lv) => SWEEP_X * Math.sin(lv.sweep * t * 1.35 + 0.9 + k * 1.7);
  /** 按下發射：打中目標點了嗎？ */
  const laserHit = (x, k, lv) => Math.abs(x - laserTargets(lv)[k]) <= lv.tol;

  /** 隊長示範：雷射掃到目標點正中間才發射；曝光時鏡子剛好抵消亂流。 */
  function autopilot(s, lv, sinceShot = 9) {
    if (s.phase === 'laser') {
      const x = laserX(s.t, s.shots, lv), x2 = laserX(s.t + 1 / 60, s.shots, lv), tx = laserTargets(lv)[s.shots];
      return { fire: sinceShot > 0.8 && Math.abs(x - tx) < lv.tol * 0.35 && Math.abs(x2 - tx) < Math.abs(x - tx) + 2, corr: s.corr };
    }
    const w = turb(s.t, lv, s.ph);
    return { fire: false, corr: { x: -w.x, y: -w.y } };
  }
  /** 從頭到尾跑一次：policy(s, lv, mem) 回傳 {fire, corr}。回傳 { result, s }。 */
  function simulate(i, policy, seed = 1, dt = 1 / 60) {
    const lv = level(i);
    let s = startObs(i, seed), since = 9;
    const mem = {};
    for (let k = 0; k < 60 * 120; k++) {
      const inp = policy(s, lv, mem, since);
      since += dt;
      if (s.phase === 'laser' && inp.fire && since > 0.8) {
        since = 0;
        if (!laserHit(laserX(s.t, s.shots, lv), s.shots, lv)) return { result: 'laser', s };
        s = { ...s, shots: s.shots + 1 };
        if (s.shots >= lv.lasers) s = { ...s, phase: 'expose' };
      }
      s = stepObs(s, inp.corr || s.corr, dt, lv);
      const end = checkObs(s, lv);
      if (end) return { result: end, s };
    }
    return { result: 'time', s };
  }

  // ---------- 地下合體遊戲 ----------
  // 四座 8.2 公尺主望遠鏡（馬普切語名字）。畫面上的位置是遊戲格，不是真的距離。
  const SCOPES = [
    { id: 'antu', x: -215 },
    { id: 'kueyen', x: -110 },
    { id: 'melipal', x: -5 },
    { id: 'yepun', x: 100 },
  ];
  const GROUND = -150, LAB_X = -330, ROW_Y = [-52, 22, 96, 170], CART_MIN = 100, CART_MAX = 350, REF_CART = 240;
  // 任務：哪幾座要合體、星星在天上的角度、地球自轉讓角度慢慢變（rate，每秒幾度）
  const MISSIONS = [
    { id: 'two', scopes: [0, 1], deg: 38, rate: 0 },
    { id: 'three', scopes: [0, 1, 2], deg: -30, rate: 0 },
    { id: 'four', scopes: [0, 1, 2, 3], deg: 46, rate: 0.55 },
  ];
  const mission = (i) => { const m = MISSIONS[i]; if (!m) throw new RangeError('mission'); return m; };
  const COH = 26;        // 光差多少以內，條紋開始看得到（遊戲格）
  const LOCK = 8;        // 差這麼少以內，停一下就「鎖住」
  const LOCK_HOLD = 0.45;
  const deg = (m, t) => m.deg + m.rate * Math.min(t, 60);   // 一分鐘之後就不再變（遊戲不會玩那麼久）
  /** 星光先到最左邊（或最右邊）那座，其他的要多等一段路：天上多走的路。 */
  function skyDelay(i, m, t) {
    const s = Math.sin((deg(m, t) * Math.PI) / 180), xs = SCOPES.map((p) => p.x), x0 = s >= 0 ? Math.min(...xs) : Math.max(...xs);
    return Math.abs(s) * Math.abs(SCOPES[i].x - x0);
  }
  /** 地下走的路：往下到自己那條隧道、往右到小車、轉回來一路往左到實驗室。 */
  const tunnelPath = (i, cart) => (ROW_Y[i] - GROUND) + (cart - SCOPES[i].x) + (cart - LAB_X);
  const totalPath = (i, cart, m, t) => skyDelay(i, m, t) + tunnelPath(i, cart);
  /** 光差（跟第一座 Antu 比）：正的＝這座的光比較晚到。 */
  const opd = (i, cart, refCart, m, t) => totalPath(i, cart, m, t) - totalPath(0, refCart, m, t);
  /** 小車要放在哪裡，光才剛好一樣長。 */
  const targetCart = (i, refCart, m, t) => { const want = totalPath(0, refCart, m, t) - skyDelay(i, m, t) - (ROW_Y[i] - GROUND) + SCOPES[i].x + LAB_X; return want / 2; };
  /** 條紋有多清楚（0 到 1）：光差越小越清楚。 */
  const fringe = (d) => Math.exp(-((d / COH) ** 2));
  /** 合體了幾座，就像多大的望遠鏡（只用來畫圖：1 座＝8.2 公尺，四座最遠的兩座相距可達 130 公尺）。 */
  const sharpness = (n) => [0, 0.18, 0.45, 0.7, 1][Math.max(0, Math.min(4, n))];

  // ---------- 真實事件紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'yepun', date: '1999-03' },      // 四座主望遠鏡取了馬普切語名字；Yepun 先被翻成天狼星，後來改正為金星
    { id: 'laser', date: '2015-04-29' },   // 甚大望遠鏡四雷射導星系統的第一道雷射點亮
    { id: 'neptune', date: '2018-07-18' }, // ESO 發表：用四道雷射和變形鏡拍到比哈伯還清楚的海王星
    { id: 'gravity', date: '2018-07-26' }, // GRAVITY 把四座主望遠鏡的光合在一起，看 S2 星星飛過銀河中心的黑洞
  ];
  // 主鏡：直徑 8.2 公尺、厚 17.5 公分、背後 150 個支撐推桿；鏡胚大約 23 公噸（資料有 22 到 23.5 公噸）。
  const MIRROR = { d: 8.2, thickCm: 17.5, supports: 150, tonnes: 23, elephantT: 6 };
  const elephants = () => Math.round(MIRROR.tonnes / MIRROR.elephantT);

  const api = { LEVELS, level, phases, turb, offset, sharp, startObs, stepObs, checkObs, starsFor, SODIUM_KM, SWEEP_X, laserTargets, laserX, laserHit, autopilot, simulate, SCOPES, GROUND, LAB_X, ROW_Y, CART_MIN, CART_MAX, REF_CART, MISSIONS, mission, COH, LOCK, LOCK_HOLD, deg, skyDelay, tunnelPath, totalPath, opd, targetCart, fringe, sharpness, RECORDS, MIRROR, elephants };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LaserstarModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
