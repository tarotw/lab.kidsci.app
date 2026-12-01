'use strict';
// 材料英雄鍛造坊的規則和數字：排碳原子（鉛筆芯、鑽頭）、敲金箔、做夾心擋風玻璃（材料鍛造坊），
// 再快轉時間看瀝青滴落、老教堂玻璃和冰川（慢遊行偵探）。純函式，可以用 node 測，畫面在 matforge.js。
(function (root) {
  // ---------- 材料鍛造坊 ----------
  // 碳原子一層一層排好；層和層之間可以「牽手」（畫成柱子）。
  // 層和層之間完全沒有牽手＝千層蛋糕（石墨，鉛筆芯）；每個地方都牽好手＝堅固城堡（鑽石）。
  const LEVELS = [
    { id: 'pencil', kind: 'carbon', layers: 4, cols: 5, start: 'full', goal: 'cake' },
    { id: 'drill', kind: 'carbon', layers: 5, cols: 5, start: 'empty', goal: 'castle', time: 30 },
    { id: 'gold', kind: 'hammer' },
    { id: 'glass', kind: 'sandwich' },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const slotCount = (lv) => (lv.layers - 1) * lv.cols;
  /** 一開始的牽手：full 全部牽好、empty 全部放開。 */
  const startLinks = (lv) => Array.from({ length: slotCount(lv) }, () => lv.start === 'full');
  /** 第 g 個縫（第 g 層和第 g+1 層之間）有幾個牽手。 */
  const gapLinks = (links, lv, g) => { let n = 0; for (let c = 0; c < lv.cols; c++) if (links[g * lv.cols + c]) n++; return n; };
  const linkCount = (links) => links.filter(Boolean).length;
  /** 寫字測試：層和層之間一個牽手都沒有，才會一層一層滑下來留在紙上。 */
  function pencilTest(links) { return linkCount(links) === 0 ? 'ok' : 'scratch'; }
  /** 鑽頭測試：每個縫都要全部牽好；不然會從最鬆的那一層滑開（回傳那一層）。 */
  function drillTest(links, lv) {
    let weak = -1, least = Infinity;
    for (let g = 0; g < lv.layers - 1; g++) { const n = gapLinks(links, lv, g); if (n < lv.cols && n < least) { least = n; weak = g; } }
    return weak < 0 ? { result: 'ok', gap: -1 } : { result: 'shear', gap: weak };
  }

  // 金箔：用 log10(微米) 記厚度。金塊 1 公釐＝1000 微米（3），金箔大約 0.1 微米（-1）。
  // 這些都是遊戲的設定：舉越高敲越重、變薄越多；可是越薄越容易破，能承受的力氣越來越小。
  const GOLD_START = 3, GOLD_GOAL = -1, HIT_THIN = 0.62;
  const LUMPS = ['diamond', 'ceramic', 'gold'];
  /** 現在的厚度最多能承受多大的一敲（0–1）。 */
  const safeMax = (L) => Math.min(1, Math.max(0.25, 0.25 + 0.75 * (L - GOLD_GOAL) / 2));   // 10 微米以上用全力也不會破
  /** 敲一下：material 是放上鐵砧的材料，power 0–1，L 是現在的厚度。 */
  function hammer(material, L, power) {
    if (material !== 'gold') return { result: 'shatter', L };
    if (power < 0.06) return { result: 'tap', L };
    if (power > safeMax(L) + 1e-9) return { result: 'tear', L };
    const n = Math.max(GOLD_GOAL, L - HIT_THIN * power);
    return { result: n <= GOLD_GOAL + 1e-9 ? 'ok' : 'thin', L: n };
  }
  const microns = (L) => Math.pow(10, L);
  /** 比一張紙（大約 0.1 公釐＝100 微米）薄幾倍。 */
  const thinnerThanPaper = (L) => 100 / microns(L);

  // 擋風玻璃：從外面到裡面三層，每層是玻璃 g 或塑膠膜 p。
  function sandwichTest(layers) {
    const p = layers.filter((x) => x === 'p').length;
    if (p === 0) return 'shards';               // 全是玻璃：碎片飛進車裡
    if (p === layers.length) return 'soft';     // 全是塑膠：太軟，石頭撞凹、看不清楚
    if (layers[0] === 'p' || layers[layers.length - 1] === 'p') return 'scratch';   // 塑膠露在外面會被刮花
    return 'ok';                                // 玻璃＋塑膠膜＋玻璃：裂了也黏在一起
  }
  /** 星星：第一次就過 3 顆、第二次 2 顆、之後 1 顆。 */
  const stars = (tries) => (tries <= 1 ? 3 : tries === 2 ? 2 : 1);

  // ---------- 慢遊行偵探 ----------
  // 澳洲昆士蘭大學的瀝青滴落實驗：1927 年裝好，1930 年剪開漏斗。九滴落下的年月（年＋月份換算成小數）。
  const PITCH_OPEN = 1930;
  const PITCH_NOW = 2026.92;   // 2026 年 12 月：第十滴還掛著
  const DROPS = [1938.92, 1947.12, 1954.29, 1962.37, 1970.62, 1979.29, 1988.54, 2000.91, 2014.29];
  const OUTAGE = 7;            // 第八滴（2000 年 11 月）落下時攝影機剛好停電
  const SNAP_BEFORE = 0.16, SNAP_AFTER = 0.06;   // 遊戲的設定：拍得到的時間窗（年）
  const NEED_PHOTOS = 3;
  const SLOW = 0.12, FAST = 4, RAMP = 1.4;       // 放開時每秒 0.12 年；按住越久越快，1.4 秒後每秒 4 年
  /** 按住快轉 held 秒時，每秒走幾年。 */
  const ffSpeed = (held) => (held <= 0 ? SLOW : SLOW + (FAST - SLOW) * Math.min(1, held / RAMP) ** 2);
  /** t 年時，第幾滴正在長（0 開始；九滴都掉了就是 9＝第十滴）。 */
  const growing = (t) => { let i = 0; while (i < DROPS.length && t >= DROPS[i]) i++; return i; };
  /** 正在長的那一滴長到多大（0–1）。第十滴照最近的間隔估計，還沒掉。 */
  function dropSize(t) {
    const i = growing(t), from = i ? DROPS[i - 1] : PITCH_OPEN, to = i < DROPS.length ? DROPS[i] : DROPS[DROPS.length - 1] + 13;
    return Math.min(1, Math.max(0, (t - from) / (to - from)));
  }
  /** 在 t 年按下「拍照」：拍到第幾滴（-1 沒拍到）。停電的那一滴拍不到。 */
  function snap(t) {
    for (let i = 0; i < DROPS.length; i++) if (t >= DROPS[i] - SNAP_BEFORE && t <= DROPS[i] + SNAP_AFTER) return i === OUTAGE ? -2 : i;
    return -1;
  }

  // 老教堂的玻璃：西敏寺 1268 年的玻璃，算出來在室溫十億年最多只流動大約 1 奈米（Gulbiten、Mauro 等人，2017）。
  const GLASS_YEAR = 1268, GLASS_NM_PER_BILLION = 1;
  /** 經過 years 年，最多流了幾奈米（照比例算的上限）。 */
  const glassFlowNm = (years) => GLASS_NM_PER_BILLION * Math.max(0, years) / 1e9;

  // 冰川：冰大約要比 50 公尺厚，才會流得夠快、量得出來（經驗法則）。中間大約是兩邊的兩倍快（1840 年代瑞士冰川上的標竿）。
  const ICE_FLOW = 50, SNOW_STEP = 10;
  /** 冰川上從中間（0）到邊邊（±1）的相對速度：中間 1、邊邊 0.5。冰太薄就幾乎不動。 */
  const iceSpeed = (x, thick) => (thick < ICE_FLOW ? 0.02 : 1 - 0.5 * Math.min(1, x * x));
  const SHAPES = ['flat', 'middle', 'edges'];
  const ANSWER = 'middle';

  // ---------- 收集卡（年份都查證過） ----------
  const CARDS = [
    { id: 'flask', year: '1903' },     // 失敗也拿得到：本內迪克特斯摔了燒瓶，裂了卻沒散開
    { id: 'pencil', year: '1795' },    // 孔特把石墨粉和黏土混在一起燒，做出現在的鉛筆芯
    { id: 'mohs', year: '1812' },      // 摩氏硬度：滑石 1、鑽石 10
    { id: 'gold', year: '-1350' },     // 古埃及阿瑪納出土的金箔（大約公元前 1351–1334 年）
    { id: 'windshield', year: '1927' },// 福特汽車把夾層安全玻璃當成擋風玻璃的標準配備
    { id: 'pitch', year: '1927' },     // 世界最久的實驗開始
    { id: 'glass', year: '2017' },     // 西敏寺玻璃的研究：玻璃在室溫不會流
    { id: 'glacier', year: '1840s' },  // 冰川上的標竿：中間走得比兩邊快
  ];

  const api = { LEVELS, level, slotCount, startLinks, gapLinks, linkCount, pencilTest, drillTest, GOLD_START, GOLD_GOAL, HIT_THIN, LUMPS, safeMax, hammer, microns, thinnerThanPaper, sandwichTest, stars, PITCH_OPEN, PITCH_NOW, DROPS, OUTAGE, SNAP_BEFORE, SNAP_AFTER, NEED_PHOTOS, SLOW, FAST, RAMP, ffSpeed, growing, dropSize, snap, GLASS_YEAR, GLASS_NM_PER_BILLION, glassFlowNm, ICE_FLOW, SNOW_STEP, iceSpeed, SHAPES, ANSWER, CARDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MatforgeModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
