'use strict';
// 甩出去！轉圈圈和月亮的拔河——規則和數字：繩子拉著球轉圈、放手後球沿切線直直飛（轉圈圈大挑戰），
// 拖著月亮讓海水在地球兩邊鼓起來（潮汐指揮家）。純函式，可以用 node 測，畫面在 tidespin.js。
(function (root) {
  const TAU = Math.PI * 2;
  const wrap = (a) => ((a % TAU) + TAU) % TAU;               // 0～2π
  const diff = (a, b) => { const d = wrap(a - b); return d > Math.PI ? d - TAU : d; };   // -π～π

  // ---------- 轉圈圈大挑戰 ----------
  // 單位是「遊戲格」和秒，不是公尺。畫面的 y 往下是正的；ω 是正的時候角度一直變大（畫面上是順時針轉）。
  const SLIDE = 80;   // 球放手以後在地上（冰上）滑，每秒慢 80 格：飛多遠 = 速度² ÷ (2 × 80)
  const LEVELS = [
    // throw：按住加速、放開慢慢變慢；拉力（向心力）＝ 質量 × 角速度² × 繩長，超過 strength 繩子就斷
    { id: 'ball', kind: 'throw', m: 1, r: 110, w0: 0, acc: 1.1, decay: 0.25, strength: 1425, target: { x: 300, y: -60, r: 70 }, th0: Math.PI / 2 },
    { id: 'iron', kind: 'throw', m: 2, r: 110, w0: 0, acc: 0.8, decay: 0.25, strength: 1850, target: { x: 330, y: 90, r: 52 }, th0: Math.PI / 2 },
    // pull：在冰上不能再推，只能把繩子收短；角動量守恆：角速度 × 繩長² 不變
    { id: 'skate', kind: 'pull', m: 1, r: 160, rmin: 40, pull: 45, w0: 0.9, strength: 1258, target: { x: 320, y: -110, r: 50 }, th0: Math.PI / 2 },
    // station：旋轉太空站，太空中沒有摩擦，轉起來就一直轉；地板推人的力＝人造重力，和 ω² 成正比
    { id: 'station', kind: 'station', R: 190, w0: 0.15, acc: 0.35, fuel: 6, w1: 1, band: [0.9, 1.1], heavy: 1.5, hold: 3 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  function start(i) {
    const l = level(i);
    return { th: l.th0 || 0, w: l.w0, r: l.r || l.R, L: l.kind === 'pull' ? l.w0 * l.r * l.r : 0, fuel: l.fuel || 0, inBand: 0, t: 0, hold: false, brake: false };
  }
  const speed = (s) => Math.abs(s.w) * s.r;                         // 球跑多快（格／秒）
  const tension = (s, lv) => lv.m * s.w * s.w * s.r;                // 繩子要拉多大力，球才會繼續轉圈（向心力）
  const gForce = (s, lv) => (s.w * s.w) / (lv.w1 * lv.w1);          // 太空站：1 ＝ 和在地球上一樣重
  const ballPos = (s) => ({ x: s.r * Math.cos(s.th), y: s.r * Math.sin(s.th) });
  /** 這一刻的速度方向（切線方向，單位向量） */
  const tangent = (s) => { const k = s.w >= 0 ? 1 : -1; return { x: -Math.sin(s.th) * k, y: Math.cos(s.th) * k }; };
  const slideDist = (v) => (v * v) / (2 * SLIDE);
  /** 球要多快，才滑得到目標：從最好的放手點（切線剛好經過目標）到目標前緣的距離 */
  function needSpeed(lv, r = lv.r) {
    const t = lv.target, D = Math.hypot(t.x, t.y);
    return Math.sqrt(2 * SLIDE * Math.max(0, Math.sqrt(Math.max(0, D * D - r * r)) - t.r));
  }
  /** 繩子最多撐到多快 */
  const snapSpeed = (lv, r = lv.r) => Math.sqrt((lv.strength * r) / lv.m);
  /** 往前算 dt 秒。input：hold（按住加速／收繩／點火）、brake（太空站反推）。回傳新的狀態，不改舊的。 */
  function step(s, input, dt, lv) {
    const n = { ...s, t: s.t + dt, hold: !!input.hold, brake: !!input.brake };
    if (lv.kind === 'throw') {
      n.w = input.hold ? s.w + lv.acc * dt : Math.max(0, s.w - lv.decay * dt);
    } else if (lv.kind === 'pull') {
      if (input.hold) n.r = Math.max(lv.rmin, s.r - lv.pull * dt);
      n.w = s.L / (n.r * n.r);
    } else {
      const thrust = s.fuel > 0 ? (input.hold ? 1 : 0) - (input.brake ? 1 : 0) : 0;
      if (thrust) n.fuel = Math.max(0, s.fuel - dt);
      n.hold = thrust > 0; n.brake = thrust < 0;
      n.w = Math.max(0, s.w + thrust * lv.acc * dt);
      const g = gForce(n, lv);
      n.inBand = g >= lv.band[0] && g <= lv.band[1] && !thrust ? s.inBand + dt : 0;
    }
    n.th = s.th + n.w * dt;
    return n;
  }
  /** 轉圈的時候有沒有已經結束：snap 繩子斷了、heavy 太重、fuel 燃料用完、ok 太空站穩住了 */
  function checkSpin(s, lv) {
    if (lv.kind === 'station') {
      const g = gForce(s, lv);
      if (g > lv.heavy) return 'heavy';
      if (s.inBand >= lv.hold) return 'ok';
      if (s.fuel <= 0 && !(g >= lv.band[0] && g <= lv.band[1])) return 'fuel';
      return null;
    }
    return tension(s, lv) > lv.strength ? 'snap' : null;
  }
  /** 放手的那一刻：球沿切線直直滑出去。回傳 hit／short（方向對、力氣不夠）／early（放太早）／late（放太晚），還有準度。 */
  function release(s, lv) {
    const B = ballPos(s), u = tangent(s), v = speed(s), d = slideDist(v), T = lv.target;
    const dx = T.x - B.x, dy = T.y - B.y;
    const along = dx * u.x + dy * u.y, cross = u.x * dy - u.y * dx, off = Math.abs(cross);
    const base = { B, u, v, d, along, off, acc: off / T.r };
    if (along > 0 && off <= T.r) {
      const enter = along - Math.sqrt(T.r * T.r - off * off);
      return { ...base, result: d >= enter ? 'hit' : 'short', enter };
    }
    // 目標在切線的哪一邊：ω 是正的，切線會一直往正的方向轉；目標在前面＝放太早
    const k = s.w >= 0 ? 1 : -1;
    return { ...base, result: cross * k > 0 || along <= 0 ? 'early' : 'late' };
  }
  const throwStars = (acc) => (acc < 0.35 ? 3 : acc < 0.7 ? 2 : 1);
  const stationStars = (fuel, lv) => (fuel / lv.fuel >= 0.4 ? 3 : fuel / lv.fuel >= 0.2 ? 2 : 1);
  /** 隊長示範：先轉到「剛剛好」的速度，再等切線對準目標才放手。 */
  function autopilot(s, lv) {
    if (lv.kind === 'station') {
      return { hold: s.w < lv.w1 * 0.985, brake: s.w > lv.w1 * 1.03, release: false };
    }
    const need = needSpeed(lv, s.r), snap = snapSpeed(lv, s.r), v = speed(s);
    let hold;
    if (lv.kind === 'throw') hold = v < need + (snap - need) * 0.45;
    else hold = v < need * 1.07 && s.r > lv.rmin + 2;
    const rel = release(s, lv);
    const ok = v > need * 1.02 && rel.result === 'hit' && rel.acc < 0.2;
    return { hold: ok ? false : hold, brake: false, release: ok };
  }
  /** 從頭到尾跑一次：policy(s) 回傳 {hold, brake, release}。 */
  function simulate(i, policy, dt = 1 / 120) {
    const lv = level(i);
    let s = start(i);
    for (let k = 0; k < 120 * 90; k++) {
      const inp = policy(s, lv);
      if (inp.release && lv.kind !== 'station') return { ...release(s, lv), s };
      s = step(s, inp, dt, lv);
      const end = checkSpin(s, lv);
      if (end) return { result: end, s };
    }
    return { result: 'timeout', s };
  }

  // ---------- 潮汐指揮家 ----------
  // 海水高度（遊戲單位）：月亮讓海水在「面向月亮」和「背對月亮」兩邊鼓起來，所以用 cos(2 × 角度差)。
  // 太陽也會這樣拉，力量大約是月亮的一半（NOAA）。
  const SUN = 0.5;
  const SUN_ANGLE = Math.PI;      // 太陽在畫面左邊
  function tide(psi, moonAng, moon = true, sunAng = SUN_ANGLE) {
    return (moon ? Math.cos(2 * (psi - moonAng)) : 0) + SUN * Math.cos(2 * (psi - sunAng));
  }
  /** 一整天裡，漲退潮的「一半落差」：月亮和太陽排成一直線最大（1.5，大潮），差一個直角最小（0.5，小潮） */
  function amplitude(moonAng, moon = true, sunAng = SUN_ANGLE) {
    const a = moon ? 1 : 0, d = 2 * (moonAng - sunAng);
    return Math.hypot(a + SUN * Math.cos(d), SUN * Math.sin(d));
  }
  /** 月亮和太陽差幾度（0～90）：0 是排成一直線（新月、滿月），90 是直角（上弦、下弦） */
  const lineUp = (moonAng, sunAng = SUN_ANGLE) => { const d = Math.abs(diff(moonAng, sunAng)) * 180 / Math.PI; return d > 90 ? 180 - d : d; };
  const phase = (moonAng) => { const d = lineUp(moonAng); return d <= 20 ? 'spring' : d >= 70 ? 'neap' : 'mid'; };
  const DAY = 24 + 50 / 60;       // 一個「月亮日」大約 24 小時 50 分，地球轉一圈、港口經過兩邊的鼓起來
  const DAY_SEC = 4;              // 遊戲裡一天跑 4 秒
  const FUNDY = 16 / 3;           // 芬迪灣：遊戲單位 1 ＝ 5.33 公尺，大潮（落差 3）＝ 16 公尺
  const fundyMeters = (h) => (h + 1.5) * FUNDY;      // 從最低的低潮往上量
  const HARBOR = Math.PI;         // 港口一開始在地球面向太陽的那一邊（中午）
  const FUNDY_AT = Math.PI * 0.62;
  const MISSIONS = [
    { id: 'boat', high: 0.8 },                       // 漲到 0.8 以上，卡在泥巴上的漁船就浮起來出港
    { id: 'twice', moon0: Math.PI * 0.3 },           // 讓時間走一整天，數漲潮幾次
    { id: 'crab', low: -1.3, moon0: Math.PI / 2 },   // 退到 -1.3 以下（只有大潮做得到），露出最寬的海灘
    { id: 'castle', castle: 0.75, moon0: 0 },        // 一整天海水都不碰到 0.75 的沙堡（只有小潮做得到）
    { id: 'fundy', range: 15, moon0: Math.PI * 0.35 },// 芬迪灣：一天的潮差到 15 公尺以上
    { id: 'nomoon' },                                // 把月亮拿走看看
  ];
  /** 找出地球轉一圈裡港口的最高和最低 */
  function dayRange(psi0, moonAng, moon = true) {
    let lo = Infinity, hi = -Infinity;
    for (let k = 0; k < 720; k++) { const h = tide(psi0 + (k / 720) * TAU, moonAng, moon); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    return { lo, hi };
  }

  const RECORDS = ['tangent', 'washer', 'skater', 'torus', 'spring', 'fundy'];

  const api = { TAU, wrap, diff, SLIDE, LEVELS, level, start, speed, tension, gForce, ballPos, tangent, slideDist, needSpeed, snapSpeed, step, checkSpin, release, throwStars, stationStars, autopilot, simulate, SUN, SUN_ANGLE, tide, amplitude, lineUp, phase, DAY, DAY_SEC, FUNDY, fundyMeters, HARBOR, FUNDY_AT, MISSIONS, dayRange, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TidespinModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
