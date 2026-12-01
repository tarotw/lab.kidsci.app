'use strict';
// 煙火的化學密碼：星火球的焰色和混色、點引信的活化能、煙火彈飛多高、什麼時候炸開（煙火師挑戰），
// 再分辨生活裡的變化是「換衣服」（物理變化）還是「變成別人」（化學變化），原子數量前後一樣（變身偵探）。
// 純函式，可以用 node 測，畫面在 fireworks.js。
(function (root) {
  // ---------- 煙火師挑戰 ----------
  // 焰色（查證過：USGS、NOVA）：鍶＝紅、鈉＝黃、鋇＝綠、銅＝藍；銅＋鍶＝紫（USGS 的表寫「薰衣草紫：銅＋鍶」）。
  const ELEMENTS = [
    { id: 'sr', sym: 'Sr', color: 'red' },
    { id: 'na', sym: 'Na', color: 'yellow' },
    { id: 'ba', sym: 'Ba', color: 'green' },
    { id: 'cu', sym: 'Cu', color: 'blue' },
  ];
  const HEX = { red: '#ff4040', yellow: '#ffd23a', green: '#45f07c', blue: '#4a8dff', purple: '#b866ff' };
  const SLOTS = 2;                 // 一顆煙火彈裝兩組星火球
  const el = (id) => { const e = ELEMENTS.find((x) => x.id === id); if (!e) throw new RangeError('element'); return e; };
  const ORDER = ['red', 'yellow', 'green', 'blue', 'purple'];
  const sortColors = (list) => [...new Set(list)].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  /** 煙火彈炸開會是什麼顏色。stars：裝進去的元素（最多兩個）。
   * 一種＝那個顏色；鍶＋銅＝紫色；有鈉又有別的＝鈉的黃光太強，把別的顏色蓋掉（遊戲的簡化）；其他兩種＝兩種顏色一起出現。 */
  function burst(stars) {
    const ids = [...new Set(stars)];
    if (!ids.length) return { colors: [], sodium: false };
    if (ids.length === 1) return { colors: [el(ids[0]).color], sodium: false };
    if (ids.includes('na')) return { colors: ['yellow'], sodium: true };
    if (ids.includes('sr') && ids.includes('cu') && ids.length === 2) return { colors: ['purple'], sodium: false };
    return { colors: sortColors(ids.map((i) => el(i).color)), sodium: false };
  }
  const matches = (want, colors) => { const a = sortColors(want), b = sortColors(colors); return a.length === b.length && a.every((c, i) => c === b[i]); };
  /** 做出某個訂單要裝哪兩組星火球（隊長示範用）。 */
  function recipe(want) {
    const of = { red: 'sr', yellow: 'na', green: 'ba', blue: 'cu' };
    if (want.length === 1 && want[0] === 'purple') return ['sr', 'cu'];
    if (want.length === 1) return [of[want[0]], of[want[0]]];
    return want.map((c) => of[c]);
  }

  // 點引信：要按住一段時間，給它足夠的「活化能」才會點著；太早放開，熱會散掉。
  const IGNITE = 0.8;   // 按住幾秒才點得著（遊戲的設定）
  const DRAIN = 1.4;    // 放開以後，每秒少掉多少
  const ignite = (e, holding, dt) => (holding ? Math.min(1, e + dt / IGNITE) : Math.max(0, e - dt * DRAIN));

  // 煙火彈的飛行（遊戲格，往上是正的）：推升藥把它往上打，重力讓它越飛越慢，到最高點再掉下來。
  const G = 100;
  const launchSpeed = (apex) => Math.sqrt(2 * G * apex);
  const height = (t, apex) => Math.max(0, launchSpeed(apex) * t - 0.5 * G * t * t);
  const velocity = (t, apex) => launchSpeed(apex) - G * t;
  const flightTime = (apex) => (2 * launchSpeed(apex)) / G;
  /** 往上飛的時候，第幾秒剛好到高度 h（到不了回傳 Infinity）。 */
  function timeAt(h, apex) {
    const v0 = launchSpeed(apex), d = v0 * v0 - 2 * G * h;
    return d < 0 ? Infinity : (v0 - Math.sqrt(d)) / G;
  }
  const mid = (band) => (band[0] + band[1]) / 2;
  const burstTime = (apex, band) => timeAt(mid(band), apex);

  // 關卡：apex 最高能飛多高、cloud 有沒有雲（0＝沒有；有雲的話，畫面上雲底就在炸開區上面一點，比炸開區高就算炸進雲裡）、time 全部訂單要在幾秒內完成（0＝不計時）、
  // orders：觀眾要的顏色 want 和「炸開區」band（要在這個高度之間炸開）。
  const LEVELS = [
    { id: 'red', apex: 400, cloud: 0, time: 0, orders: [{ want: ['red'], band: [310, 430], x: 0 }] },
    { id: 'two', apex: 470, cloud: 430, time: 0, orders: [{ want: ['green', 'blue'], band: [290, 395], x: 0 }] },
    { id: 'purple', apex: 470, cloud: 430, time: 0, orders: [{ want: ['purple'], band: [300, 390], x: 0 }] },
    { id: 'combo', apex: 470, cloud: 430, time: 50, orders: [{ want: ['yellow'], band: [215, 310], x: -140 }, { want: ['red', 'green'], band: [320, 405], x: 140 }, { want: ['blue'], band: [250, 335], x: 0 }] },
    { id: 'nye', apex: 480, cloud: 440, time: 70, orders: [{ want: ['red'], band: [240, 325], x: -140 }, { want: ['purple'], band: [330, 410], x: 140 }, { want: ['green', 'blue'], band: [260, 340], x: -60 }, { want: ['yellow'], band: [335, 415], x: 80 }] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const PERFECT = 0.2;   // 離炸開區正中間多近算「完美」（炸開區高度的幾成，遊戲的設定）
  /** 按下「炸開！」那一刻的結果：low 太低、high 太高（炸進雲裡）、sodium 鈉把顏色蓋掉、color 顏色不對、ok 成功。 */
  function judge(order, stars, h) {
    const [lo, hi] = order.band;
    const perfect = Math.abs(h - mid(order.band)) <= (hi - lo) * PERFECT;
    if (h < lo) return { result: 'low', perfect: false };
    if (h > hi) return { result: 'high', perfect: false };
    const b = burst(stars);
    if (!matches(order.want, b.colors)) return { result: b.sodium && !order.want.includes('yellow') ? 'sodium' : 'color', perfect: false };
    return { result: 'ok', perfect };
  }
  /** 一關的星星：都成功是 1 顆，一半以上完美 2 顆，全部完美 3 顆。 */
  function stars(perfects, n) { return 1 + (perfects >= Math.ceil(n / 2) ? 1 : 0) + (perfects === n ? 1 : 0); }

  // ---------- 變身偵探 ----------
  // 每個變化前後的「原子積木」：before／after 是分子的清單，每個分子是原子符號的清單。
  // 物理變化：分子一樣，只是排法（arr）不一樣；化學變化：原子拆開，重新組合成新的分子。原子數量前後一定一樣。
  const W = ['O', 'H', 'H'];
  const CHANGES = [
    { id: 'ice', kind: 'phys', before: [W, W, W, W], after: [W, W, W, W], arr: ['solid', 'liquid'] },
    { id: 'steam', kind: 'phys', before: [W, W, W, W], after: [W, W, W, W], arr: ['liquid', 'gas'] },
    { id: 'paper', kind: 'phys', before: [['C', 'O', 'H'], ['C', 'O', 'H'], ['C', 'O', 'H'], ['C', 'O', 'H']], after: [['C', 'O', 'H'], ['C', 'O', 'H'], ['C', 'O', 'H'], ['C', 'O', 'H']], arr: ['solid', 'split'] },
    { id: 'choco', kind: 'phys', before: [['C', 'C', 'H', 'O'], ['C', 'C', 'H', 'O'], ['C', 'C', 'H', 'O']], after: [['C', 'C', 'H', 'O'], ['C', 'C', 'H', 'O'], ['C', 'C', 'H', 'O']], arr: ['solid', 'liquid'] },
    { id: 'clay', kind: 'phys', before: [['Si', 'O', 'O'], ['Si', 'O', 'O'], ['Si', 'O', 'O'], ['Si', 'O', 'O']], after: [['Si', 'O', 'O'], ['Si', 'O', 'O'], ['Si', 'O', 'O'], ['Si', 'O', 'O']], arr: ['solid', 'shuffle'] },
    { id: 'can', kind: 'phys', before: Array.from({ length: 8 }, () => ['Al']), after: Array.from({ length: 8 }, () => ['Al']), arr: ['solid', 'squash'] },
    { id: 'juice', kind: 'phys', before: [W, W, W, ['C', 'H', 'O']], after: [W, W, W, ['C', 'H', 'O']], arr: ['liquid', 'solid'] },
    { id: 'wood', kind: 'chem', before: [['C'], ['C'], ['O', 'O'], ['O', 'O']], after: [['O', 'C', 'O'], ['O', 'C', 'O']] },
    { id: 'rust', kind: 'chem', before: [['Fe'], ['Fe'], ['Fe'], ['Fe'], ['O', 'O'], ['O', 'O'], ['O', 'O']], after: [['Fe', 'O', 'Fe', 'O', 'O'], ['Fe', 'O', 'Fe', 'O', 'O']] },
    // 蛋糕膨起來：小蘇打（碳酸氫鈉）受熱 → 碳酸鈉＋水＋二氧化碳
    { id: 'cake', kind: 'chem', before: [['Na', 'H', 'C', 'O', 'O', 'O'], ['Na', 'H', 'C', 'O', 'O', 'O']], after: [['Na', 'Na', 'C', 'O', 'O', 'O'], ['H', 'O', 'H'], ['O', 'C', 'O']] },
    { id: 'egg', kind: 'chem', before: [['C', 'N', 'O', 'H'], ['C', 'N', 'O', 'H']], after: [['C', 'N', 'O', 'H', 'C', 'N', 'O', 'H']] },
    // 醋和小蘇打：H⁺ ＋ HCO₃⁻ → 水＋二氧化碳（只畫會冒泡的那一部分）
    { id: 'soda', kind: 'chem', before: [['H'], ['H', 'C', 'O', 'O', 'O']], after: [['H', 'O', 'H'], ['O', 'C', 'O']] },
    { id: 'firework', kind: 'chem', before: [['C'], ['C'], ['O', 'O'], ['O', 'O']], after: [['O', 'C', 'O'], ['O', 'C', 'O']] },
    // 引擎燒燃料：用最簡單的燃料分子（甲烷）示意：CH₄ ＋ 2O₂ → CO₂ ＋ 2H₂O
    { id: 'engine', kind: 'chem', before: [['C', 'H', 'H', 'H', 'H'], ['O', 'O'], ['O', 'O']], after: [['O', 'C', 'O'], ['H', 'O', 'H'], ['H', 'O', 'H']] },
    // 消化：澱粉的長鏈加上水，被切成小小的糖（示意）
    { id: 'digest', kind: 'chem', before: [['C', 'O', 'C', 'O'], ['H', 'O', 'H']], after: [['C', 'O', 'H'], ['C', 'O', 'O', 'H']] },
    // 光合作用：CO₂ ＋ H₂O → 糖的一小段（CH₂O）＋ O₂
    { id: 'seed', kind: 'chem', before: [['O', 'C', 'O'], ['H', 'O', 'H']], after: [['C', 'H', 'H', 'O'], ['O', 'O']] },
  ];
  const change = (id) => { const c = CHANGES.find((x) => x.id === id); if (!c) throw new RangeError('change'); return c; };
  function countAtoms(mols) { const n = {}; for (const m of mols) for (const a of m) n[a] = (n[a] || 0) + 1; return n; }
  const totalAtoms = (mols) => mols.reduce((s, m) => s + m.length, 0);
  function conserved(c) { const a = countAtoms(c.before), b = countAtoms(c.after); return Object.keys({ ...a, ...b }).every((k) => a[k] === b[k]); }
  /** 物理變化的分子前後一模一樣。 */
  const sameMolecules = (c) => JSON.stringify(c.before.map((m) => m.join('')).sort()) === JSON.stringify(c.after.map((m) => m.join('')).sort());

  // 三個案件：time 每張卡幾秒內要分好（0＝不計時）。HEARTS 顆愛心用完就失敗。
  const CASES = [
    { id: 'rookie', ids: ['ice', 'wood', 'paper', 'rust', 'choco', 'cake'], time: 0 },
    { id: 'quick', ids: ['steam', 'egg', 'can', 'soda', 'juice', 'firework', 'clay', 'engine'], time: 9 },
    { id: 'boss', ids: ['seed', 'steam', 'digest', 'clay', 'firework', 'rust'], time: 6 },
  ];
  const HEARTS = 3;
  const kase = (i) => { const c = CASES[i]; if (!c) throw new RangeError('case'); return c; };
  const isRight = (id, side) => change(id).kind === side;
  /** 分對一張的分數：100，加上連擊（每多連一張 +20，最多 +200），計時案件再加剩下時間的獎勵（最多 50）。 */
  function points(combo, left, time) { return 100 + 20 * Math.min(10, Math.max(0, combo - 1)) + (time ? Math.round(50 * Math.max(0, left) / time) : 0); }

  const api = { ELEMENTS, HEX, SLOTS, el, burst, matches, recipe, IGNITE, DRAIN, ignite, G, launchSpeed, height, velocity, flightTime, timeAt, mid, burstTime, LEVELS, level, PERFECT, judge, stars, CHANGES, change, countAtoms, totalAtoms, conserved, sameMolecules, CASES, HEARTS, kase, isRight, points };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FireworksModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
