'use strict';
// 好奇號飛向木星和土星的教學模型：小行星帶有多空、DART 撞小衛星、大紅斑有多大、土星環的冰塊誰跑得快（純函式，畫面在 ringrace.js）。
(function (root) {
  // ---------- 閃不到的小行星帶 ----------
  const BELT_GAP_KM = 1000000;   // 小行星（1 公里以上）之間平均大約相隔 100 萬公里；說法從幾十萬到幾百萬公里都有
  const MOON_KM = 384400;        // 地球到月亮平均大約 38 萬 4 千公里
  const DODGE_TIME = 12;         // 「電影版」閃石頭要撐幾秒（遊戲的設定）
  const SHIP_R = 18;             // 好奇號在畫面上的半徑
  /** 兩個圓有沒有撞在一起。 */
  const touching = (ax, ay, ar, bx, by, br) => Math.hypot(ax - bx, ay - by) < ar + br;
  /** 真實比例飛行：按住加速時每秒飛幾公里（畫面上的速度，遊戲的設定）。 */
  const cruiseKmPerSec = (boost) => (boost ? 260000 : 40000);
  /** 飛了 km 公里，是地球到月亮的幾倍。 */
  const moonTrips = (km) => km / MOON_KM;

  // ---------- DART：撞歪小衛星 ----------
  const PERIOD_BEFORE = 11 * 60 + 55; // 撞之前迪莫弗斯繞迪迪莫斯一圈 11 小時 55 分（分鐘）
  const PERIOD_AFTER = 11 * 60 + 23;  // 撞之後 11 小時 23 分；NASA 公布「縮短 32 分鐘」，後來論文算出大約 33 分鐘
  const PERIOD_CUT = PERIOD_BEFORE - PERIOD_AFTER;
  const IMPACT_DATE = '2022-09-26';
  const DIDYMOS_M = 780, DIMORPHOS_M = 160;  // 大約的直徑（公尺）
  /** 分鐘 → [小時, 分]。 */
  const hm = (min) => [Math.floor(min / 60), Math.round(min % 60)];
  /** 繞一圈的時間（分鐘）和軌道半徑：克卜勒第三定律，週期和半徑的 1.5 次方成正比。用來算畫面上軌道縮小多少。 */
  const radiusForPeriod = (r0, p0, p1) => r0 * Math.pow(p1 / p0, 2 / 3);

  // ---------- 大紅斑 ----------
  const GRS_KM = 16000;          // 大紅斑大約 1 萬 6 千公里寬（2014 年哈伯量到大約 16,500 公里，還在慢慢變小）
  const GRS_DEPTH_KM = [300, 500]; // 朱諾號量到大約 300–500 公里深
  const EARTH_KM = 12742;        // 地球直徑
  const JUPITER_KM = 139820;     // 木星赤道直徑
  /** 大紅斑是地球的幾倍寬。 */
  const grsVsEarth = () => GRS_KM / EARTH_KM;
  /** 寬是深的幾倍（用最深的 500 公里算）。 */
  const grsFlatness = () => GRS_KM / GRS_DEPTH_KM[1];

  // ---------- 土星環 ----------
  const GM_SATURN = 37931207;    // 土星的重力常數 GM（km³/s²）
  const SATURN_KM = 60268;       // 土星赤道半徑
  const RING_IN_KM = 74658, RING_OUT_KM = 136775; // 主環（C 環內緣到 A 環外緣）離土星中心的距離
  const RING_THICK_M = 10;       // 主環大多只有大約 10 公尺厚（說法有 10–20 公尺）
  const SATURN_DAY_H = 10.66;    // 土星自轉一圈大約 10 小時 39 分
  const LANES = [
    { id: 'in', r: 84000, ring: 'C' },
    { id: 'mid', r: 105000, ring: 'B' },
    { id: 'out', r: 130000, ring: 'A' },
  ];
  const lane = (id) => { const l = LANES.find((x) => x.id === id); if (!l) throw new RangeError('lane'); return l; };
  /** 繞土星的速度（公里／秒）：v = √(GM / r)，越外圈越慢。 */
  const orbitSpeed = (rKm) => Math.sqrt(GM_SATURN / rKm);
  /** 繞一圈要幾小時。 */
  const orbitHours = (rKm) => (2 * Math.PI * rKm) / orbitSpeed(rKm) / 3600;
  /** 跑完一圈的名次：照繞一圈的時間排，最快的在最前面。 */
  const raceOrder = () => LANES.slice().sort((a, b) => orbitHours(a.r) - orbitHours(b.r)).map((l) => l.id);
  const HOUR_SEC = 0.8;          // 畫面上 1 小時＝0.8 秒
  /** 畫面上每秒轉幾弧度：速度 v（公里／秒）在半徑 r（公里）上。 */
  const screenOmega = (vKmS, rKm) => (vKmS / rKm) * (3600 / HOUR_SEC);
  // 並排拍照
  const SPEED_STEP = 0.5, SPEED_MIN = 10, SPEED_MAX = 30;
  const MATCH_DV = 0.3;          // 速度差在 0.3 公里／秒以內才拍得清楚（遊戲的設定）
  const MATCH_GAP = 0.16;        // 要靠得夠近（畫面上的角度差，弧度）
  const HOLD = 0.8;              // 並排撐 0.8 秒就喀嚓
  const clampSpeed = (v) => Math.min(SPEED_MAX, Math.max(SPEED_MIN, Math.round(v / SPEED_STEP) * SPEED_STEP));
  const canSnap = (shipV, iceV, gap) => Math.abs(shipV - iceV) <= MATCH_DV && Math.abs(gap) <= MATCH_GAP;
  // 環在下雨：NASA 估計大約每半小時落下一座奧運游泳池的水；照這個速度，環大約 3 億年內會消失（說法不一）
  const RAIN_POOL_MIN = 30;
  const RINGS_LEFT_MYR = 300;

  const api = {
    BELT_GAP_KM, MOON_KM, DODGE_TIME, SHIP_R, touching, cruiseKmPerSec, moonTrips,
    PERIOD_BEFORE, PERIOD_AFTER, PERIOD_CUT, IMPACT_DATE, DIDYMOS_M, DIMORPHOS_M, hm, radiusForPeriod,
    GRS_KM, GRS_DEPTH_KM, EARTH_KM, JUPITER_KM, grsVsEarth, grsFlatness,
    GM_SATURN, SATURN_KM, RING_IN_KM, RING_OUT_KM, RING_THICK_M, SATURN_DAY_H, LANES, lane, orbitSpeed, orbitHours, raceOrder,
    HOUR_SEC, screenOmega, SPEED_STEP, SPEED_MIN, SPEED_MAX, MATCH_DV, MATCH_GAP, HOLD, clampSpeed, canSnap, RAIN_POOL_MIN, RINGS_LEFT_MYR,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RingraceModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
