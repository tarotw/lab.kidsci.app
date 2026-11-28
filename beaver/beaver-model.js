'use strict';
// 河狸實驗的規則和數字：蓋水壩（水位、缺口、大雨、狼）和工寮的四個選擇。純函式，可以直接用 node 測。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 蓋水壩 ----------
  // 水壩一共 5 層，cells[i] 是從下面數上來第 i 層：0＝缺口、1＝只有樹枝（會滲水、會被沖走）、2＝糊了泥巴（不漏水）
  const LAYERS = 5;
  const DOOR = 2.5;          // 工寮入口的頂端有多高（單位：層）。水位超過這裡，入口才藏在水面下
  const BASE = 0.3;          // 沒有水壩時，小溪本來的水深
  const CHEWS = 3;           // 咬幾口樹才會倒
  const STICKS_PER_TREE = 3; // 一棵樹可以拖回幾根樹枝
  const SEEP = 0.12;         // 每一層沒糊泥巴的樹枝，會讓水位少這麼多
  const FILL = 0.5, FILL_RAIN = 1.0, DRAIN = 0.8;   // 水位每秒上升、下大雨時上升、從缺口漏掉的速度（層／秒）
  const WOLF_SECONDS = 7;    // 入口露出來以後，狼走到門口要幾秒
  const STORM = { seconds: 14, hits: [2, 5.5, 9, 12], wobble: 2.2, wait: 6 };

  /** 最低的缺口在第幾層；沒有缺口就是 LAYERS（水可以蓄到壩頂）。 */
  function lowestHole(cells) { const i = cells.indexOf(0); return i < 0 ? LAYERS : i; }
  /** 缺口以下有幾層只有樹枝、還在滲水。 */
  function leaky(cells) { const top = lowestHole(cells); let n = 0; for (let i = 0; i < top; i++) if (cells[i] === 1) n++; return n; }
  /** 水最後會停在多高：最低的缺口，再扣掉樹枝縫滲走的。 */
  const targetLevel = (cells) => Math.max(BASE, lowestHole(cells) - SEEP * leaky(cells));
  function stepLevel(level, target, rain, dt) {
    if (level < target) return Math.min(target, level + (rain ? FILL_RAIN : FILL) * dt);
    return Math.max(target, level - DRAIN * dt);
  }
  const doorHidden = (level) => level >= DOOR;
  /** 放一根樹枝：一定補在最低的缺口。滿了就回傳 null。 */
  function placeStick(cells) { const i = lowestHole(cells); if (i >= LAYERS) return null; const next = cells.slice(); next[i] = 1; return { cells: next, at: i }; }
  /** 在第 i 層糊泥巴：那一層要先有樹枝。 */
  function addMud(cells, i) { if (cells[i] !== 1) return null; const next = cells.slice(); next[i] = 2; return next; }
  const allSealed = (cells) => cells.every((c) => c === 2);
  /** 大水這一次要沖哪一層：只有樹枝的那幾層最容易中（機會是糊了泥巴的 3 倍）。沒有東西可以沖就回傳 -1。 */
  function stormTarget(cells, r = Math.random) {
    const pool = []; cells.forEach((c, i) => { if (c === 1) pool.push(i, i, i); else if (c === 2) pool.push(i); });
    return pool.length ? pool[Math.floor(r() * pool.length)] : -1;
  }
  /** 沒來得及補：樹枝被沖走變成缺口；糊了泥巴的只是泥巴被沖掉。 */
  function stormResolve(cells, i) { const next = cells.slice(); const what = cells[i] === 1 ? 'out' : cells[i] === 2 ? 'mudoff' : 'none'; if (what === 'out') next[i] = 0; else if (what === 'mudoff') next[i] = 1; return { cells: next, what }; }
  /** 狼的位置 0（岸上）到 1（門口）：入口露出來就往前走，藏起來就退回去。 */
  function wolfStep(p, exposed, dt) { return clamp(p + (exposed ? dt / WOLF_SECONDS : -dt / 2), 0, 1); }

  // ---------- 河狸的家（工寮） ----------
  // 四個選擇各有兩種：入口 door（above 水面上／under 水面下）、房間 bed（low 水面下／high 水面上）、通風口 vent、泥巴外牆 mud
  const ENDINGS = ['wet', 'wolf', 'dig', 'stuffy', 'cozy'];
  const START = { door: 'above', bed: 'low', vent: false, mud: false };
  const BEST = { door: 'under', bed: 'high', vent: true, mud: true };
  /** 住進去以後會怎麼樣。依照「搬進去 → 晚上 → 冬天」的順序，遇到第一個問題就是結局。 */
  function lodgeResult(c) {
    if (c.bed !== 'high') return 'wet';       // 房間在水面下：床是濕的
    if (c.door !== 'under') return 'wolf';    // 入口在水面上：狼走得進來
    if (!c.mud) return 'dig';                 // 冬天結冰，狼踩著冰走過來，沒有泥巴硬殼就挖得開
    if (!c.vent) return 'stuffy';             // 全部封死：空氣不流通
    return 'cozy';
  }
  /** 這個結局會演到哪幾段。 */
  function stagesFor(end) { return end === 'wet' ? ['move'] : end === 'wolf' ? ['move', 'night'] : ['move', 'night', 'winter']; }
  const STAGE_SECONDS = { move: 2.2, night: 5, winter: 7 };
  const CUT = { 'night:wolf': 3.6, 'winter:dig': 4.8 };     // 出事的那一段會提早結束
  const stageSeconds = (stage, end) => CUT[`${stage}:${end}`] ?? STAGE_SECONDS[stage];

  const api = { LAYERS, DOOR, BASE, CHEWS, STICKS_PER_TREE, SEEP, FILL, FILL_RAIN, DRAIN, WOLF_SECONDS, STORM, lowestHole, leaky, targetLevel, stepLevel, doorHidden, placeStick, addMud, allSealed, stormTarget, stormResolve, wolfStep, ENDINGS, START, BEST, lodgeResult, stagesFor, STAGE_SECONDS, stageSeconds };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BeaverModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
