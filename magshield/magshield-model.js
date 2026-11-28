'use strict';
// 地球的隱形斗篷：磁場防護罩（擋太陽風）和自轉把地球甩扁。規則和數字，純函式，可以直接用 node 測。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 隱形斗篷 ----------
  const CALM_RE = 10;          // 平常：朝太陽那一面，防護罩大約伸到 10 個地球半徑（NASA：6～10 個）
  const STORM_RE = 6;          // 太陽風暴時被壓到大約 6 個地球半徑
  const STORM_SQUEEZE = STORM_RE / CALM_RE;
  const WIND_KM_S = 400;       // 太陽風平常每秒大約 400 公里（NASA）
  const MARS_LOSS_G = 100;     // MAVEN：太陽風每秒從火星帶走大約 100 公克氣體
  // 以下是遊戲的設定
  const HOLD = 0.3;            // 防護罩至少要這麼大才擋得住
  const DECAY = 0.04;          // 不攪的時候，發電機每秒掉多少
  const STIR_GAIN = 0.024;     // 手指繞地球每轉 1 弧度，發電機加多少（繞一圈約 0.15）
  const TAP_GAIN = 0.14;       // 按一下按鈕加多少
  const STORMS = 3;            // 要撐過幾次太陽風暴
  const FIRST_STORM = 10, STORM_GAP = 11, STORM_WARN = 3.2, STORM_LEN = 4.5;
  const LOSS_CALM = 0.035, LOSS_STORM = 0.11;  // 完全沒有防護罩時，大氣每秒少多少（全滿是 1）
  const AURORA_GOAL = 25;      // 幾顆粒子滑進兩極算「點亮極光」

  /** 防護罩大小 0～1：發電機越強越大，太陽風暴會把它壓扁。 */
  const shieldSize = (power, storm) => clamp(power, 0, 1) * (storm ? STORM_SQUEEZE : 1);
  /** 朝太陽那一面伸到幾個地球半徑（發電機全開時用真實的 10 和 6）。 */
  const shieldRe = (power, storm) => Math.round(shieldSize(power, storm) * CALM_RE * 10) / 10;
  /** 漏進來的太陽風比例：防護罩夠大就是 0，越小漏越多。 */
  const leak = (size) => (size >= HOLD ? 0 : 1 - Math.max(0, size) / HOLD);
  const holds = (power, storm) => leak(shieldSize(power, storm)) === 0;
  /** 撐過太陽風暴最少要多強的發電機。 */
  const NEED_STORM = HOLD / STORM_SQUEEZE, NEED_CALM = HOLD;
  const stir = (power, radians) => clamp(power + STIR_GAIN * Math.abs(radians), 0, 1);
  const tap = (power) => clamp(power + TAP_GAIN, 0, 1);
  const decay = (power, dt) => clamp(power - DECAY * dt, 0, 1);
  /** 這段時間大氣少了多少。 */
  const airLoss = (power, storm, dt) => (storm ? LOSS_STORM : LOSS_CALM) * leak(shieldSize(power, storm)) * dt;
  /** 極光有多亮 0～1：防護罩撐住時才有，太陽風暴時最亮。 */
  const auroraLevel = (power, storm) => (holds(power, storm) ? (storm ? 1 : 0.4) : 0);
  /** 開始後第 t 秒是什麼狀況：calm（平靜）、warn（太陽快打噴嚏）、storm（太陽風暴）、done（三次都過了）。passed＝已經結束幾次。 */
  function stormPhase(t) {
    for (let i = 0; i < STORMS; i++) {
      const s = FIRST_STORM + i * STORM_GAP;
      if (t < s - STORM_WARN) return { phase: 'calm', index: i, passed: i, k: 0 };
      if (t < s) return { phase: 'warn', index: i, passed: i, k: (t - (s - STORM_WARN)) / STORM_WARN };
      if (t < s + STORM_LEN) return { phase: 'storm', index: i, passed: i, k: (t - s) / STORM_LEN };
    }
    return { phase: 'done', index: STORMS, passed: STORMS, k: 0 };
  }
  const END_TIME = FIRST_STORM + (STORMS - 1) * STORM_GAP + STORM_LEN;
  const stars = (air) => (air >= 0.9 ? 3 : air >= 0.55 ? 2 : air > 0 ? 1 : 0);

  // ---------- 扁扁的地球 ----------
  const DAY_H = 24;              // 地球一天（四捨五入）
  const EQ_KM = 12756, POLE_KM = 12714;   // NASA 地球資料表：赤道半徑 6378.137、兩極半徑 6356.752 公里，各乘以 2
  const BULGE_KM = 42.8;         // 赤道直徑比兩極多（大約 43 公里）
  const FLATTENING = 0.003353;   // （赤道半徑 − 兩極半徑）÷ 赤道半徑
  const FLY_H = 1.4;             // 一天只剩大約 84 分鐘時，赤道上的東西會飄起來（牛頓力學算出來的）
  const FLY_SPIN = DAY_H / FLY_H;
  const ESTIMATE_MAX = 4;        // 轉速超過 4 倍，簡化的估計就不準了
  const HOLD_S = 2;              // 要維持幾秒才算找到（遊戲的設定）
  const FRICTION = 0.015;        // 每秒慢多少比例（遊戲的設定；真的地球幾乎不會慢下來）
  /** spin＝轉速是真地球的幾倍。一天有幾小時。 */
  const dayHours = (spin) => (spin > 0.0001 ? DAY_H / spin : Infinity);
  /** 赤道直徑比兩極多幾公里（簡化：和轉速的平方成正比）。 */
  const bulgeKm = (spin) => BULGE_KM * spin * spin;
  const flattening = (spin) => FLATTENING * spin * spin;
  /** 畫面上誇張顯示的扁度 0～0.5。 */
  const squash = (spin) => 0.5 * (1 - 1 / (1 + 0.3 * Math.pow(Math.max(0, spin), 1.2)));
  /** 真實比例的扁度（轉太快時不再往上加，畫面只是示意）。 */
  const trueSquash = (spin) => Math.min(0.5, flattening(Math.min(spin, 8)));
  const FINDS = [
    { id: 'still', lo: 0, hi: 0.04 },
    { id: 'earth', lo: 0.9, hi: 1.1 },
    { id: 'double', lo: 1.8, hi: 2.2 },
    { id: 'fly', lo: FLY_SPIN, hi: Infinity },
  ];
  const zoneOf = (spin) => { const z = FINDS.find((f) => spin >= f.lo && spin <= f.hi); return z ? z.id : null; };
  const find = (id) => FINDS.find((f) => f.id === id);
  /** 手指往右撥（amount＝撥了幾個地球半徑，負的是往左煞車）。轉得越快，撥一下加得越多。 */
  const flick = (spin, amount) => clamp(spin + amount * 0.25 * (1 + 0.5 * spin), 0, FLY_SPIN * 1.15);
  const push = (spin) => flick(spin, 0.4);
  const brake = (spin) => { const s = spin * 0.82 - 0.03; return s < 0.04 ? 0 : s; };
  const slow = (spin, dt) => { const s = spin * Math.exp(-FRICTION * dt); return s < 0.012 ? 0 : s; };
  /** 量尺上的位置 0～1：不轉在最左邊、24 小時在 0.3、12 小時在一半，再快的用對數排到最右邊。 */
  const gauge = (spin) => (spin <= 1 ? 0.3 * Math.max(0, spin) : spin <= 2 ? 0.3 + 0.2 * (spin - 1) : clamp(0.5 + 0.5 * Math.log(spin / 2) / Math.log(FLY_SPIN / 2), 0, 1));
  /** 如果地球縮成直徑 cm 公分的球，赤道比兩極多幾毫米。 */
  const ballMm = (cm = 24) => cm * 10 * FLATTENING;

  const api = {
    CALM_RE, STORM_RE, STORM_SQUEEZE, WIND_KM_S, MARS_LOSS_G, HOLD, DECAY, STIR_GAIN, TAP_GAIN, STORMS, FIRST_STORM, STORM_GAP, STORM_WARN, STORM_LEN, LOSS_CALM, LOSS_STORM, AURORA_GOAL,
    NEED_STORM, NEED_CALM, END_TIME, shieldSize, shieldRe, leak, holds, stir, tap, decay, airLoss, auroraLevel, stormPhase, stars,
    DAY_H, EQ_KM, POLE_KM, BULGE_KM, FLATTENING, FLY_H, FLY_SPIN, ESTIMATE_MAX, HOLD_S, FRICTION, dayHours, bulgeKm, flattening, squash, trueSquash, FINDS, zoneOf, find, flick, push, brake, slow, gauge, ballMm,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MagshieldModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
