'use strict';
// 地球的五件空氣衣：各層的高度、溫度、畫面比例、要收集的東西，還有「流星終結者」的規則。純函式，可以直接用 node 測。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // 在一串 [x, y] 點之間直線內插
  function lerpTable(table, x) {
    if (x <= table[0][0]) return table[0][1];
    for (let i = 1; i < table.length; i++) {
      const [x1, y1] = table[i], [x0, y0] = table[i - 1];
      if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return table[table.length - 1][1];
  }

  // ---------- 五件空氣衣（高度單位：公里；邊界都是「大約」，會隨緯度和季節變） ----------
  const TOP_KM = 1000;         // 畫面畫到這裡；外氣層其實沒有明顯的頂
  const LAYERS = [
    { id: 'tropo', bottom: 0, top: 12 },      // 對流層：平均約 12 公里（NASA），赤道比較高、兩極比較低
    { id: 'strato', bottom: 12, top: 50 },    // 平流層：到大約 50 公里
    { id: 'meso', bottom: 50, top: 85 },      // 中氣層：到大約 85 公里（UCAR；NASA 有的頁面寫 80）
    { id: 'thermo', bottom: 85, top: 600 },   // 增溫層：頂端約 500–1000 公里，這裡取 600
    { id: 'exo', bottom: 600, top: TOP_KM },  // 外氣層：慢慢變成太空
  ];
  const layerIndex = (km) => { const i = LAYERS.findIndex((l) => km < l.top); return i < 0 ? LAYERS.length - 1 : i; };
  const layerAt = (km) => LAYERS[layerIndex(km)];

  // 溫度（°C）：先降、在平流層回升、中氣層頂最冷、增溫層又變很高。
  // 50 公里以下照標準大氣的幾個點，中氣層頂取 UCAR 的大約 −90°C；100 公里以上隨太陽活動變化很大，只是例子。
  const TEMP = [[0, 15], [12, -56], [20, -56], [47, -3], [51, -3], [85, -90], [90, -90], [100, -75], [120, 90], [150, 360], [200, 580], [300, 700], [400, 720], [600, 730]];
  /** 這個高度大約幾度；外氣層空氣太稀薄，回傳 null（量不出來）。 */
  const tempAt = (km) => (km > 600 ? null : lerpTable(TEMP, Math.max(0, km)));
  const COLD_AT = -85;         // 溫度計掉到這裡以下，就算找到「最冷的地方」
  const isColdest = (km) => { const t = tempAt(km); return t !== null && t <= COLD_AT; };
  /** 往上飛的時候，這一層的溫度是變冷（-1）、變暖（1），還是量不出來（0）。 */
  const trend = (id) => ({ tropo: -1, strato: 1, meso: -1, thermo: 1, exo: 0 }[id]);

  // 畫面比例：每一層各佔一段高度（不是真實比例，不然對流層會薄到看不見）
  const SCALE = [[0, 0], [12, 520], [50, 1000], [85, 1420], [600, 2060], [TOP_KM, 2300]];
  const WORLD_H = SCALE[SCALE.length - 1][1];
  const heightOf = (km) => lerpTable(SCALE, clamp(km, 0, TOP_KM));
  const kmAt = (h) => lerpTable(SCALE.map(([k, y]) => [y, k]), clamp(h, 0, WORLD_H));

  // 沿途要收集的東西：探測器停在 lo–hi 公里之間 SCAN_TIME 秒就拍到
  const ITEMS = [
    { id: 'storm', layer: 'tropo', lo: 2, hi: 9.5 },      // 雷雨雲：所有天氣都在對流層
    { id: 'plane', layer: 'tropo', lo: 10, hi: 12 },      // 客機：大約 9–13 公里
    { id: 'ozone', layer: 'strato', lo: 18, hi: 30 },     // 臭氧層：大約 15–35 公里，20–25 公里最濃
    { id: 'meteor', layer: 'meso', lo: 68, hi: 82 },      // 流星：大多在中氣層燒掉
    { id: 'aurora', layer: 'thermo', lo: 105, hi: 300 },  // 極光：大約 100 公里以上
    { id: 'iss', layer: 'thermo', lo: 370, hi: 450 },     // 國際太空站：大約 400 公里
  ];
  const item = (id) => ITEMS.find((x) => x.id === id);
  const itemAt = (km) => ITEMS.find((x) => km >= x.lo && km <= x.hi) || null;
  const SCAN_TIME = 1.1;       // 要停多久才拍得清楚（遊戲設定）
  const COLD_TIME = 1;         // 在最冷的地方停多久才算找到（遊戲設定）
  const BALLOON_MAX = 50;      // 氣球飛不進中氣層，從這裡換火箭
  const ALBUM_SIZE = ITEMS.length + 1;   // 六樣東西，加上「最冷的地方」

  // ---------- 流星終結者 ----------
  const SKY_TOP = 125;         // 這一頁畫 0–125 公里，照比例
  const GLOW_KM = 100;         // 大約從這個高度開始發亮
  // endKm：在多高燒完或炸開。沙粒和小石頭在中氣層；汽車大的到更低才燒完；房子大的（約 20 公尺）在二、三十公里高炸開，碎片落地。
  // 確切高度要看石頭的材質、速度和角度，這些數字是遊戲設定。
  const ROCKS = [
    { id: 'sand', endKm: 80, outcome: 'high', r: 2.4, power: 0 },
    { id: 'pebble', endKm: 65, outcome: 'high', r: 4.5, power: 0.12 },
    { id: 'car', endKm: 35, outcome: 'low', r: 9, power: 0.5 },
    { id: 'house', endKm: 27, outcome: 'ground', r: 15, power: 1 },
  ];
  const OUTCOMES = ['high', 'low', 'ground'];
  const rock = (id) => { const r = ROCKS.find((x) => x.id === id); if (!r) throw new RangeError('rock'); return r; };
  /** 這顆石頭會怎麼樣。air=false 是「脫掉空氣衣」：不會發光也不會變小，直接撞上地面。 */
  function fall(id, air = true) {
    const r = rock(id);
    return air ? { endKm: r.endKm, outcome: r.outcome, glowKm: GLOW_KM, layer: layerAt(r.endKm).id, ground: r.outcome === 'ground' }
      : { endKm: 0, outcome: 'crater', glowKm: null, layer: null, ground: true };
  }
  /** 掉到 km 這個高度時，石頭還剩多少（1＝完整，0＝燒光）。 */
  function rockLeft(id, km, air = true) {
    if (!air || km >= GLOW_KM) return 1;
    const r = rock(id), heat = clamp((GLOW_KM - km) / (GLOW_KM - r.endKm), 0, 1);
    return r.outcome === 'ground' ? 1 - 0.8 * heat : 1 - heat ** 1.6;
  }
  /** 有多亮、多燙（0–1）：越接近燒完的地方越亮。 */
  const heatAt = (id, km, air = true) => (!air || km >= GLOW_KM ? 0 : clamp((GLOW_KM - km) / (GLOW_KM - rock(id).endKm), 0, 1));
  const guessRight = (id, guess) => rock(id).outcome === guess;
  const TESTS = [...ROCKS.map((r) => r.id), 'moon'];   // 四顆石頭，加上「沒穿空氣衣」

  const api = { TOP_KM, LAYERS, layerIndex, layerAt, TEMP, tempAt, COLD_AT, isColdest, trend, SCALE, WORLD_H, heightOf, kmAt, ITEMS, item, itemAt, SCAN_TIME, COLD_TIME, BALLOON_MAX, ALBUM_SIZE,
    SKY_TOP, GLOW_KM, ROCKS, OUTCOMES, rock, fall, rockLeft, heatAt, guessRight, TESTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AtmosModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
