'use strict';
// 追彗星的教學模型：67P 彗星的軌道和兩條尾巴、在橡皮鴨彗星上跳一跳（純函式，畫面在 cometchase.js）。
(function (root) {
  // ---------- 長出兩條尾巴：67P 彗星的軌道（距離的單位是「地球到太陽的距離」AU） ----------
  const PERI = 1.243;            // 近日點（ESA：大約 1.86 億公里）
  const APHE = 5.68;             // 遠日點（ESA：大約 8.5 億公里，比木星軌道 5.2 還遠一點）
  const A = (PERI + APHE) / 2;   // 半長軸
  const E = (APHE - PERI) / (APHE + PERI); // 離心率，大約 0.64
  const B = A * Math.sqrt(1 - E * E);
  const PERIOD = 6.45;           // 繞太陽一圈幾年
  const WAKE = 3.5;              // 遊戲設定：離太陽多近開始冒氣（真的彗星大約 3～4 AU 開始活躍）
  const FULL = 1.35;             // 遊戲設定：多近時尾巴長到最長
  const PLANETS = [['earth', 1], ['mars', 1.524], ['jupiter', 5.204]];

  /** 用「偏近點角」u 表示彗星在軌道上的哪裡：u=0 在近日點，u=π 在遠日點。太陽在 (0,0)，y 往下是畫面方向（逆時針前進）。 */
  const pos = (u) => [A * (Math.cos(u) - E), -B * Math.sin(u)];
  const dist = (u) => A * (1 - E * Math.cos(u));
  /** 前進方向（單位向量）：u 變大的方向。 */
  function heading(u) { const dx = -A * Math.sin(u), dy = -B * Math.cos(u), n = Math.hypot(dx, dy); return [dx / n, dy / n]; }
  /** 背對太陽的方向（單位向量）＝離子尾的方向。 */
  function antiSun(u) { const [x, y] = pos(u), n = Math.hypot(x, y); return [x / n, y / n]; }
  /** 克卜勒第二定律：平近點角 M＝u − e·sin u，換成「過了近日點幾年」。 */
  const yearsAfterPeri = (u) => { const w = ((u % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return ((w - E * Math.sin(w)) / (2 * Math.PI)) * PERIOD; };
  /** 時間往前 dtYears 年，u 要走多少（靠近太陽走得快，遠的時候走得慢）。 */
  const advance = (u, dtYears) => u + ((2 * Math.PI) / PERIOD) * dtYears / (1 - E * Math.cos(u));
  const smooth = (t) => t * t * (3 - 2 * t);
  /** 活躍程度 0（冰凍的髒雪球）到 1（尾巴最長）。 */
  const activity = (r) => smooth(Math.min(1, Math.max(0, (WAKE - r) / (WAKE - FULL))));
  /** 正在離開太陽嗎（過了近日點、往遠日點走）。 */
  const outbound = (u) => Math.sin(((u % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) > 0;
  /** 尾巴「往前」多少：背對太陽的方向和前進方向的內積（>0 表示尾巴偏向前面）。 */
  const lead = (u) => { const [a, b] = antiSun(u), [c, d] = heading(u); return a * c + b * d; };
  const LEAD_OK = 0.35;          // 遊戲設定：內積超過這個，而且還有尾巴，就算「尾巴跑在前面」
  const tailInFront = (u) => outbound(u) && activity(dist(u)) > 0.2 && lead(u) > LEAD_OK;
  const nearPeri = (u) => dist(u) < PERI + 0.06;
  /** 塵埃尾上的一點：s 從 0（彗核）到 1（尾巴尾端），越遠越彎向軌道後面。 */
  function dustPoint(u, s, len) {
    const [ax, ay] = antiSun(u), [hx, hy] = heading(u);
    return [ax * s * len - hx * 0.5 * s * s * len, ay * s * len - hy * 0.5 * s * s * len];
  }

  // ---------- 在橡皮鴨上跳一跳：把 67P 當成一顆點質量 ----------
  const G = 6.674e-11;
  const MASS = 1.0e13;           // 公斤（羅塞塔號量到大約 9.98×10¹² 公斤）
  const GM = G * MASS;
  const R0 = 2000;               // 遊戲設定：小博站的地方離彗星中心 2 公里
  const V_ESC = Math.sqrt((2 * GM) / R0);  // 脫離速度，大約每秒 0.82 公尺
  const G_SURF = GM / (R0 * R0);           // 表面重力，大約 0.00017 公尺／秒²（地球的六萬分之一）
  const V_MAX = 1.2;             // 遊戲裡最用力的一跳
  const TAIPEI101 = 508, JADE = 3952;      // 台北 101 和玉山有多高（公尺）
  const escapes = (v) => v >= V_ESC;
  /** 跳多高（公尺）；飛走了就是 Infinity。 */
  function apex(v) { if (escapes(v)) return Infinity; return 1 / (1 / R0 - (v * v) / (2 * GM)) - R0; }
  /** 從離中心 r 的地方（往上飛、最高到 rmax）飛到最高點要多久（徑向的克卜勒運動）。 */
  function riseTime(r, rmax) { const x = Math.min(1, r / rmax); return Math.sqrt((rmax ** 3) / (2 * GM)) * (Math.sqrt(x * (1 - x)) + Math.acos(Math.sqrt(x))); }
  /** 從起跳到落回地面一共幾秒。 */
  function flightTime(v) { if (escapes(v)) return Infinity; if (v <= 0) return 0; return 2 * riseTime(R0, R0 + apex(v)); }
  /** 起跳後 t 秒的高度（公尺）：用時間反推高度（二分法）。 */
  function heightAt(v, t) {
    if (escapes(v)) throw new RangeError('escape');
    const rmax = R0 + apex(v), T = flightTime(v), half = T / 2;
    if (t <= 0 || t >= T) return 0;
    const left = t < half ? half - t : t - half;   // 離最高點還有多久
    let lo = R0, hi = rmax;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (riseTime(mid, rmax) > left) lo = mid; else hi = mid; }
    return (lo + hi) / 2 - R0;
  }
  /** 飛走的情況：用能量守恆算出在 r 的時候往外飛多快。 */
  const speedAt = (v, r) => Math.sqrt(Math.max(0, v * v - 2 * GM * (1 / R0 - 1 / r)));
  /** 往外飛 dt 秒（數值積分，分成小步）。 */
  function escapeStep(v, r, dt) { const n = 40, h = dt / n; for (let i = 0; i < n; i++) r += speedAt(v, r) * h; return r; }
  /** 要跳到 h 公尺高，起跳要多快（公尺／秒）。 */
  const speedFor = (h) => Math.sqrt(2 * GM * (1 / R0 - 1 / (R0 + h)));
  /** 在地球上用同樣的速度跳，只會跳多高（公尺）。 */
  const earthApex = (v) => (v * v) / (2 * 9.81);
  // 菲萊登陸器 2014 年 11 月 12 日：大約每秒 1 公尺碰到地面，魚叉沒射出去，用大約每秒 0.38 公尺彈起來，後來又用大約每秒 0.03 公尺彈一次
  const PHILAE = { touch: 1.0, bounce1: 0.38, bounce2: 0.03, times: ['15:34', '17:25', '17:32'] };

  const api = {
    PERI, APHE, A, E, B, PERIOD, WAKE, FULL, PLANETS, LEAD_OK, pos, dist, heading, antiSun, yearsAfterPeri, advance, activity, outbound, lead, tailInFront, nearPeri, dustPoint,
    G, MASS, GM, R0, V_ESC, G_SURF, V_MAX, TAIPEI101, JADE, escapes, apex, speedFor, flightTime, heightAt, speedAt, escapeStep, earthApex, PHILAE,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CometModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
