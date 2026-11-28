'use strict';
// 地心探險的規則和數字：地球的四層、深度對應的溫度和壓力、鑽地船的遊戲規則，
// 還有「地震波掃描」裡 S 波過不了液體的直線模型。純函式，可以直接用 node 測。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 地球的四層（深度：公里，都是「大約」） ----------
  const R = 6371;        // 地球的平均半徑
  const KOLA = 12.262;   // 人類鑽過最深的洞：科拉超深鑽孔，1989 年鑽到 12,262 公尺
  const KOLA_TEMP = 180; // 洞底量到的溫度（攝氏，大約）
  const SUN_SURFACE = 5500; // 太陽表面的溫度（攝氏，大約）
  // state：固體還是液體；tool：鑽地船在這一層要用哪個工具（遊戲的設定）
  const LAYERS = [
    { id: 'crust', top: 0, bottom: 35, state: 'solid', tool: 'drill' },      // 陸地下平均三十幾公里；海底下只有幾公里，高山下可以到 70 公里
    { id: 'mantle', top: 35, bottom: 2900, state: 'solid', tool: 'drill' },  // 固體，但是會很慢很慢地流
    { id: 'outer', top: 2900, bottom: 5150, state: 'liquid', tool: 'prop' }, // 液態的鐵
    { id: 'inner', top: 5150, bottom: R, state: 'solid', tool: 'drill' },    // 固態的鐵
  ];
  const ASTHENO = { top: 100, bottom: 700 }; // 軟流圈：上緣大約 80–200 公里，下緣大約 700 公里（界線不明顯）
  const layerAt = (km) => LAYERS.find((l) => km < l.bottom) || LAYERS[LAYERS.length - 1];
  const layer = (id) => { const l = LAYERS.find((x) => x.id === id); if (!l) throw new RangeError('layer'); return l; };

  /** 把幾個已知的點用直線連起來。 */
  function interp(table, x) {
    if (x <= table[0][0]) return table[0][1];
    for (let i = 1; i < table.length; i++) {
      const [x1, y1] = table[i], [x0, y0] = table[i - 1];
      if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return table[table.length - 1][1];
  }
  // 溫度（攝氏）：地面 15、科拉洞底 180、地殼底部約 500、軟流圈頂約 1,300、地函底部約 3,800、內核表面約 5,200、地心約 5,500
  const TEMP = [[0, 15], [KOLA, KOLA_TEMP], [35, 500], [100, 1300], [2900, 3800], [5150, 5200], [R, 5500]];
  // 壓力（是地面大氣壓的幾倍）：地函底部約 135 萬倍（136 GPa）、內核表面約 330 萬倍、地心約 360 萬倍
  const PRESSURE = [[0, 1], [KOLA, 3200], [35, 10000], [100, 32000], [2900, 1350000], [5150, 3300000], [R, 3600000]];
  const tempAt = (km) => interp(TEMP, clamp(km, 0, R));
  const pressureAt = (km) => interp(PRESSURE, clamp(km, 0, R));

  // ---------- 鑽地船（遊戲的設定） ----------
  // 畫面上的深度不是照比例：地殼太薄了，照比例會看不到，所以每一層各給一段畫面
  const SCALE = [[0, 0], [KOLA, 110], [35, 240], [100, 330], [700, 520], [2900, 1000], [5150, 1560], [R, 1960]];
  const yOf = (km) => interp(SCALE, clamp(km, 0, R));
  const kmOf = (y) => interp(SCALE.map(([k, v]) => [v, k]), clamp(y, 0, SCALE[SCALE.length - 1][1]));
  const Y_END = yOf(R);
  const SPEED = { crust: 42, mantle: 58, outer: 95, inner: 48 };          // 每秒前進多少（畫面單位）
  const HEAT_RATE = { crust: 0.1, mantle: 0.16, outer: 0.2, inner: 0.27 }; // 往下鑽時船身每秒變燙多少：越深越燙
  const COOL_RATE = 0.5;       // 停下來時每秒涼多少
  const HEAT_WARN = 0.72;      // 開始嗶嗶叫
  const PUSH_BACK = 46;        // 燙過頭會被推回去多遠（畫面單位）
  const COOL_LOCK = 2.2;       // 燙過頭要休息幾秒
  const toolWorks = (tool, layerId) => layer(layerId).tool === tool;
  function heatAfter(heat, drilling, layerId, dt) {
    return clamp(heat + (drilling ? HEAT_RATE[layerId] : -COOL_RATE) * dt, 0, 1);
  }
  // 五個可以收集的東西：最深的洞的牌子，加上四層各一個樣本
  const SAMPLES = [
    { id: 'kola', km: KOLA },
    { id: 'crust', km: 24 },
    { id: 'mantle', km: 400 },
    { id: 'outer', km: 4000 },
    { id: 'inner', km: 5800 },
  ];
  const sample = (id) => SAMPLES.find((s) => s.id === id);

  // ---------- 地震波掃描（直線模型） ----------
  // 星球半徑當作 1。12 個測站平均排在表面；地震可以發生在 24 個位置（每 15 度一個）。
  const STATIONS = 12, SOURCES = 24;
  const VP = 1.6, VS = VP / 1.75;   // 動畫裡 P 波和 S 波每秒跑多遠（S 波比較慢）
  const EPS = 0.015;                // 用手指拖圓圈時允許的小誤差
  const stationAngle = (i) => ((15 + 30 * i) * Math.PI) / 180;
  const sourceAngle = (k) => (((k % SOURCES) + SOURCES) % SOURCES) * (Math.PI / 12);
  /** 兩個角度在星球表面隔多遠（0 到 π）。 */
  function angDist(a, b) { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }
  /** 直線穿過星球時，離中心最近的距離：cos(角距離 ÷ 2)。 */
  const rayMin = (delta) => Math.cos(delta / 2);
  /** 影子區從多遠開始（角度）：直線剛好擦過液態核心的時候。 */
  const shadowStart = (core) => (2 * Math.acos(clamp(core, 0, 1)) * 180) / Math.PI;
  // liquid：中心有沒有液體；core：液態核心的半徑（星球半徑的幾分之幾）；inner：液體裡面的固態內核
  const PLANETS = [
    { id: 'pebble', liquid: false, core: 0 },
    { id: 'bigheart', liquid: true, core: 0.75 },
    { id: 'sesame', liquid: true, core: 0.3 },
    { id: 'tangerine', liquid: true, core: 0.44 },
    { id: 'earth', liquid: true, core: 0.546, inner: 0.192 },   // 地球：外核頂端 3,480 ÷ 6,371、內核 1,221 ÷ 6,371
  ];
  const planet = (id) => PLANETS.find((p) => p.id === id);
  /** S 波過不了液體：直線經過液態核心，那個測站就收不到 S 波。P 波在這個模型裡一定收得到。 */
  function readings(p, k) {
    const src = sourceAngle(k);
    return Array.from({ length: STATIONS }, (_, i) => {
      const delta = angDist(src, stationAngle(i)), rmin = rayMin(delta), chord = 2 * Math.sin(delta / 2);
      return { i, k, delta, rmin, s: !(p.liquid && rmin < p.core), tP: chord / VP, tS: chord / VS };
    });
  }
  /** 猜的核心大小和資料對不對得上：要蓋住每一條「S 波不見了」的路，又不能擋到「S 波有到」的路。 */
  function fitOf(guess, list) {
    const blocked = list.filter((r) => !r.s), clear = list.filter((r) => r.s);
    const covered = blocked.filter((r) => r.rmin < guess + EPS).length, touched = clear.filter((r) => r.rmin < guess - EPS).length;
    return { blocked: blocked.length, covered, touched, ok: covered === blocked.length && touched === 0 };
  }
  const verdict = (guess, list) => { const f = fitOf(guess, list); return f.touched ? 'big' : f.covered < f.blocked ? 'small' : 'ok'; };
  /** 資料能把核心大小框在哪個範圍。 */
  function bracket(list) {
    const lo = Math.max(0, ...list.filter((r) => !r.s).map((r) => r.rmin)), hi = Math.min(1, ...list.filter((r) => r.s).map((r) => r.rmin));
    return { lo, hi };
  }
  /** 下一顆要破解的星球：先給還沒破解的，全部破解之後照順序輪流。 */
  function nextPlanet(found, round = 0) {
    const todo = PLANETS.filter((p) => !found.includes(p.id));
    return (todo.length ? todo[0] : PLANETS[round % PLANETS.length]).id;
  }

  const api = {
    R, KOLA, KOLA_TEMP, SUN_SURFACE, LAYERS, ASTHENO, layerAt, layer, interp, tempAt, pressureAt,
    yOf, kmOf, Y_END, SPEED, HEAT_RATE, COOL_RATE, HEAT_WARN, PUSH_BACK, COOL_LOCK, toolWorks, heatAfter, SAMPLES, sample,
    STATIONS, SOURCES, VP, VS, EPS, stationAngle, sourceAngle, angDist, rayMin, shadowStart, PLANETS, planet, readings, fitOf, verdict, bracket, nextPlanet,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EarthcoreModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
