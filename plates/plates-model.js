'use strict';
// 板塊邊界的教學模型：哪兩塊板塊、怎麼動，會做出哪一種地形（純函式，畫面在 plates.js）。
(function (root) {
  const SPEED_CM = 5;      // 兩塊板塊相對移動的速度（公分／年），跟指甲長的速度差不多
  const MAX_MYR = 20;      // 最多看 2000 萬年
  const PAIRS = ['cc', 'oc', 'oo'];          // 兩塊大陸、海洋＋大陸、兩塊海洋
  const MOTIONS = ['push', 'pull', 'slide']; // 推擠、拉開、擦肩
  const TYPES = ['mountain', 'arc', 'island', 'ridge', 'rift', 'fault'];
  const TABLE = {
    push: { cc: 'mountain', oc: 'arc', oo: 'island' },
    pull: { cc: 'rift', oc: 'ridge', oo: 'ridge' },
    slide: { cc: 'fault', oc: 'fault', oo: 'fault' },
  };
  function landform(pair, motion) {
    if (!PAIRS.includes(pair) || !MOTIONS.includes(motion)) throw new RangeError('recipe');
    return TABLE[motion][pair];
  }
  /** 過了幾百萬年（progress 0 到 1）。 */
  function years(progress) { return Math.min(1, Math.max(0, progress)) * MAX_MYR; }
  /** 這段時間板塊相對移動了幾公里：1 公分／年 × 100 萬年 = 10 公里。 */
  function distanceKm(myr) { return SPEED_CM * 10 * myr; }
  function recipesFor(type) {
    const out = [];
    for (const motion of MOTIONS) for (const pair of PAIRS) if (TABLE[motion][pair] === type) out.push({ pair, motion });
    return out;
  }
  /** 擦肩而過時板塊會卡住再突然滑動：回傳這時候實際錯開了多少（0 到 1）和已經滑了幾次。 */
  function stickSlip(progress, slips = 6) {
    const q = Math.min(1, Math.max(0, progress)) * slips, k = Math.min(slips, Math.floor(q)), f = q - k;
    const jump = f < 0.7 ? 0 : ((f - 0.7) / 0.3) ** 2;
    return { offset: Math.min(1, (k + jump) / slips), count: k + (f >= 0.7 ? 1 : 0) };
  }
  const api = { SPEED_CM, MAX_MYR, PAIRS, MOTIONS, TYPES, landform, years, distanceKm, recipesFor, stickSlip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PlatesModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
