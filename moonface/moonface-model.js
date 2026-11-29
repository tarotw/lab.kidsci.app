'use strict';
// 月亮變臉秀的規則和數字：守住背面（月亮自己繞地球，按住讓它自轉，臉要一直朝著地球）、
// 月相天文台（限時把月亮拖到訂單上的月相）。純函式，可以用 node 測，畫面在 moonface.js。
(function (root) {
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));            // 角度換到 −π 到 π
  const norm = (a) => ((a % TAU) + TAU) % TAU;                         // 角度換到 0 到 2π
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 真的數字（NASA） ----------
  const SIDEREAL_DAYS = 27.3;  // 繞地球一圈（也是自轉一圈）大約幾天
  const SYNODIC_DAYS = 29.5;   // 一輪月相（新月到新月）大約幾天
  const RECEDE_CM = 3.8;       // 每年離地球遠大約幾公分
  const REAL_ECC = 0.055;      // 真的月亮軌道有多扁（離心率），遊戲裡第 3、4 關故意畫得扁很多
  const SEEN_PCT = 59;         // 因為天秤動，從地球前前後後總共看得到大約 59% 的月面

  // ---------- 守住背面 ----------
  // 單位是秒和弧度。sec：月亮繞一圈要幾秒（[開始, 最後]，第 2 關會越跑越快）；ecc：軌道多扁；
  // mul：按住時月亮自轉的速度是「平均繞行速度」的幾倍；fail：臉偏離正對地球超過幾度就算被看到背面；
  // laps：要繞幾圈；link：臉偏幾度以內，背面的著陸器還對得到鵲橋；need：要傳回幾張照片。都是遊戲的設定。
  const GREEN = 25;            // 臉偏幾度以內算「綠色、對得很準」
  const PHOTO_SEC = 1;         // 對準鵲橋多少秒傳回一張照片
  const LEVELS = [
    { id: 'slow', sec: [20, 20], ecc: 0, mul: 2, fail: 90, laps: 1 },
    { id: 'fast', sec: [15, 6], ecc: 0, mul: 2.4, fail: 70, laps: 2 },
    { id: 'oval', sec: [17, 17], ecc: 0.45, mul: 3.2, fail: 60, laps: 1 },
    { id: 'change4', sec: [18, 18], ecc: 0.2, mul: 2.6, fail: 70, laps: 1, link: 25, need: 12 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 偏近點角 E → 真近點角（連續、不跳回 0）。 */
  function trueFromEcc(E, ecc) {
    const b = ecc / (1 + Math.sqrt(1 - ecc * ecc));
    return E + 2 * Math.atan2(b * Math.sin(E), 1 - b * Math.cos(E));
  }
  /** 平均近點角 m → 真近點角（克卜勒方程式，用牛頓法解）。 */
  function trueAnomaly(m, ecc) {
    if (!ecc) return m;
    let E = m;
    for (let k = 0; k < 12; k++) E -= (E - ecc * Math.sin(E) - m) / (1 - ecc * Math.cos(E));
    return trueFromEcc(E, ecc);
  }
  /** 從遠地點出發，m（平均走了多少）時，月亮實際繞地球轉過了多少角度。 */
  const traversed = (m, ecc) => trueAnomaly(m + Math.PI, ecc) - Math.PI;
  /** 繞過 e 角度時離地球多遠（半長軸＝1）。出發點是遠地點。 */
  const distance = (e, ecc) => (1 - ecc * ecc) / (1 + ecc * Math.cos(Math.PI + e));
  /** 這時候月亮繞地球的角速度是平均的幾倍（近地點快、遠地點慢）。 */
  const speedFactor = (e, ecc) => { const r = distance(e, ecc); return Math.sqrt(1 - ecc * ecc) / (r * r); };
  const progress = (s, lv) => clamp(s.m / (TAU * lv.laps), 0, 1);
  const periodAt = (s, lv) => lv.sec[0] + (lv.sec[1] - lv.sec[0]) * progress(s, lv);

  function start() { return { t: 0, m: 0, e: 0, spin: 0, d: 0, hold: false, green: 0, data: 0, held: 0 }; }
  /** 臉偏離正對地球多少（弧度）：正的＝轉太多、負的＝轉太少。 */
  const misalign = (spin, e) => wrap(spin - e);
  /** 往前算 dt 秒；hold：有沒有按住讓月亮自轉。回傳新的狀態，不改舊的。 */
  function step(s, hold, dt, lv) {
    const n = TAU / periodAt(s, lv);
    const m = s.m + n * dt, e = traversed(m, lv.ecc);
    const spin = s.spin + (hold ? lv.mul * n : 0) * dt;
    const d = misalign(spin, e), ad = Math.abs(d) / D;
    return { t: s.t + dt, m, e, spin, d, hold: !!hold, held: s.held + (hold ? dt : 0), green: s.green + (ad <= GREEN ? dt : 0), data: s.data + (lv.link && ad <= lv.link ? dt : 0) };
  }
  /** 'face' 綠色、'edge' 快不見了、'back' 被看到背面。 */
  function zone(d, lv) { const ad = Math.abs(d) / D; return ad <= GREEN ? 'face' : ad <= lv.fail ? 'edge' : 'back'; }
  const photos = (s) => Math.floor(s.data / PHOTO_SEC);
  const linked = (s, lv) => !!lv.link && Math.abs(s.d) / D <= lv.link;
  /** 結束了沒：null 還在繞；'ok' 過關；失敗原因 still（完全沒轉）／slow（轉太慢）／fast（轉太快）／signal（照片不夠）。 */
  function checkEnd(s, lv) {
    if (Math.abs(s.d) / D > lv.fail) return s.d > 0 ? 'fast' : s.held < 0.3 ? 'still' : 'slow';
    if (s.m >= TAU * lv.laps - 1e-9) return lv.link && photos(s) < lv.need ? 'signal' : 'ok';
    return null;
  }
  /** 星星：在綠色裡的時間比例。 */
  function stars(s) { const f = s.t > 0 ? s.green / s.t : 0; return f >= 0.85 ? 3 : f >= 0.6 ? 2 : 1; }
  /** 隊長示範：臉落後就按住、超前就放開。 */
  const autopilot = (s) => s.d < 1.5 * D;
  /** 從頭到尾跑一次：policy(s, lv) 回傳要不要按住。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i);
    let s = start();
    for (let k = 0; k < 60 * 120; k++) {
      s = step(s, policy(s, lv), dt, lv);
      const end = checkEnd(s, lv);
      if (end) return { result: end, s, stars: end === 'ok' ? stars(s) : 0 };
    }
    return { result: 'timeout', s, stars: 0 };
  }

  // ---------- 月相天文台 ----------
  // e：從新月開始算的「太陽—地球—月亮」角度（弧度）。從北邊往下看，月亮逆時針繞地球。
  const PHASES = [
    { id: 'new', deg: 0, main: true },
    { id: 'wxc', deg: 45, main: false },
    { id: 'fq', deg: 90, main: true },
    { id: 'wxg', deg: 135, main: false },
    { id: 'full', deg: 180, main: true },
    { id: 'wng', deg: 225, main: false },
    { id: 'lq', deg: 270, main: true },
    { id: 'wnc', deg: 315, main: false },
  ];
  const SNAP_DEG = 10;          // 離月相角度幾度以內算對到（遊戲的設定）
  const STILL_SEC = 0.45;       // 停住多久算拍照交貨（遊戲的設定）
  const LIVES = 3;              // 一個晚上可以漏掉幾張訂單
  const FULL_DEG = 180;
  /** 第 k 張訂單（從 0 開始）有幾秒：越來越趕。 */
  const orderSec = (k) => Math.max(6, 12 - 0.8 * k);
  const shiftStars = (lives) => clamp(lives, 1, 3);
  const phase = (id) => { const p = PHASES.find((x) => x.id === id); if (!p) throw new RangeError('phase'); return p; };
  /** 從地球看到亮的比例 0（新月）到 1（滿月）。 */
  const litFraction = (e) => (1 - Math.cos(e)) / 2;
  /** 漸漸變胖（亮在右邊，台灣看到的樣子）還是漸漸變瘦（亮在左邊）。 */
  const waxing = (e) => Math.sin(e) >= 0;
  /** 圓盤上明暗交界線的 x（圓心在 0、半徑 r，y 從 −r 到 r）。 */
  const terminatorX = (e, y, r) => (waxing(e) ? 1 : -1) * Math.cos(e) * Math.sqrt(Math.max(0, r * r - y * y));
  /** 月亮相對地球的位置（畫面座標，y 向下；太陽在左邊）。 */
  const moonPos = (e, R) => [-R * Math.cos(e), R * Math.sin(e)];
  /** 由月亮相對地球的位置算回角度 e（0 到 2π）。 */
  const angleOf = (dx, dy) => norm(Math.atan2(dy, -dx));
  /** 離 e 最近、而且在 SNAP_DEG 以內的月相；沒有就是 null。 */
  function phaseAt(e, tol = SNAP_DEG) {
    let best = null, bd = tol * D;
    for (const p of PHASES) { const d = Math.abs(wrap(e - p.deg * D)); if (d <= bd) { bd = d; best = p; } }
    return best;
  }
  const nearest = (e) => phaseAt(e, 180);
  const dayOf = (e) => (norm(e) / TAU) * SYNODIC_DAYS;
  const guessRight = (deg) => Math.abs(wrap((deg - FULL_DEG) * D)) < 1e-6;
  /** 這個晚上的訂單順序：八種月相洗牌（rand 可以換成固定的，方便測試）。 */
  function shuffleOrders(rand = Math.random) {
    const a = PHASES.map((p) => p.id);
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'luna3', date: '1959-10-07' },    // 蘇聯月球三號第一次拍到月球背面
    { id: 'apollo8', date: '1968-12-24' },  // 阿波羅 8 號進入月球軌道，太空人第一次親眼看到背面
    { id: 'queqiao', date: '2018-05-21' },  // 鵲橋中繼衛星發射（北京時間）
    { id: 'change4', date: '2019-01-03' },  // 嫦娥四號第一次在月球背面軟著陸
  ];

  const api = { D, TAU, wrap, norm, SIDEREAL_DAYS, SYNODIC_DAYS, RECEDE_CM, REAL_ECC, SEEN_PCT, GREEN, PHOTO_SEC, LEVELS, level, trueAnomaly, traversed, distance, speedFactor, progress, periodAt, start, misalign, step, zone, photos, linked, checkEnd, stars, autopilot, simulate, PHASES, SNAP_DEG, STILL_SEC, LIVES, FULL_DEG, orderSec, shiftStars, phase, litFraction, waxing, terminatorX, moonPos, angleOf, phaseAt, nearest, dayOf, guessRight, shuffleOrders, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MoonfaceModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
