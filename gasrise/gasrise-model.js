'use strict';
// 火山泡泡的教學模型：壓力、泡泡體積與噴發類型（純函式，畫面在 gasrise.js）。
(function (root) {
  const ATM = 0.101325;      // 地面的空氣壓力（MPa）
  const DENSITY = 2500;      // 岩漿柱的密度（kg/m³）
  const GRAVITY = 9.81;      // m/s²
  const MAX_DEPTH = 4;       // 泡泡出發的深度（公里，從火山口往下算）

  const clampDepth = (km) => Math.min(MAX_DEPTH, Math.max(0, km));
  /** 這個深度的壓力（MPa）：上面空氣加上整根岩漿柱的重量。 */
  function pressure(km) { return ATM + DENSITY * GRAVITY * clampDepth(km) * 1000 / 1e6; }
  /** 壓力是地面的幾倍。 */
  function pressureTimes(km) { return pressure(km) / ATM; }
  /** 同一顆泡泡（氣體一樣多、溫度一樣）從 from 升到 km，體積變成幾倍：波以耳定律 V ∝ 1/P。 */
  function growth(km, from = MAX_DEPTH) { return pressure(from) / pressure(km); }
  /** 泡泡變成 k 倍大時在多深（公里）。 */
  function depthForGrowth(k, from = MAX_DEPTH) {
    if (!(k >= 1)) throw new RangeError('growth');
    return clampDepth((pressure(from) / k - ATM) * 1e6 / (DENSITY * GRAVITY) / 1000);
  }

  // 噴發類型：氣體 0 少 1 普通 2 超多；黏度 0 稀 1 黏 2 超稠。height 是大約的噴發高度（公尺）。
  const TYPES = ['flow', 'dome', 'fountain', 'strombolian', 'explosive'];
  const TABLE = [
    // 稀                               黏                                  超稠
    [{ type: 'flow', height: 0, size: 0 }, { type: 'flow', height: 0, size: 1 }, { type: 'dome', height: 0, size: 0 }],              // 氣體少
    [{ type: 'fountain', height: 50, size: 0 }, { type: 'strombolian', height: 200, size: 0 }, { type: 'explosive', height: 10000, size: 0 }], // 普通
    [{ type: 'fountain', height: 500, size: 1 }, { type: 'explosive', height: 10000, size: 0 }, { type: 'explosive', height: 30000, size: 1 }], // 超多
  ];
  function outcome(gas, viscosity) {
    if (![0, 1, 2].includes(gas) || ![0, 1, 2].includes(viscosity)) throw new RangeError('recipe');
    return { gas, viscosity, ...TABLE[gas][viscosity] };
  }
  /** 氣體越多，泡泡在越深的地方就開始冒出來（公里）。 */
  function bubbleStartDepth(gas) { return [0.6, 1.6, 3][gas]; }
  /** 哪些配方會做出這一種噴發（給圖鑑提示用）。 */
  function recipesFor(type) {
    const out = [];
    TABLE.forEach((row, gas) => row.forEach((cell, viscosity) => { if (cell.type === type) out.push({ gas, viscosity }); }));
    return out;
  }

  const api = { ATM, DENSITY, GRAVITY, MAX_DEPTH, TYPES, pressure, pressureTimes, growth, depthForGrowth, outcome, bubbleStartDepth, recipesFor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GasriseModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
