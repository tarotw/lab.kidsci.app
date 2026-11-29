'use strict';
// 星光偵探的規則和數字：四副「宇宙眼鏡」誰穿得過大氣層、藏起來的東西在哪裡（宇宙眼鏡），
// 還有星光走了多久、北斗七星怎麼找北極星（星星時光機）。純函式，畫面在 starlight.js，可以用 node 測。
(function (root) {
  // ---------- 宇宙眼鏡 ----------
  // ground：在地面上能穿過大氣層的比例（示意）。可見光會被雲擋，紅外線大多被水氣吸掉，X 射線全部被擋。
  const BANDS = [
    { id: 'visible', ground: 1, scope: 'hubble' },
    { id: 'infrared', ground: 0.15, scope: 'spitzer' },
    { id: 'xray', ground: 0, scope: 'chandra' },
    { id: 'radio', ground: 1, scope: 'vla' },
  ];
  const band = (id) => { const b = BANDS.find((x) => x.id === id); if (!b) throw new RangeError('band'); return b; };
  const PASS = 0.9;                       // 穿過的比例要到這麼多才看得清楚
  const DWELL = 0.6;                      // 放大鏡停在目標上幾秒算「找到」（遊戲的設定）
  const CLOUD_BLOCK = 0.35;               // 雲遮住放大鏡超過這麼多，可見光就看不到了
  /** 這副眼鏡現在看得清楚嗎？inSpace：望遠鏡在太空；cloud：雲遮住鏡頭的比例 0–1。 */
  function clear(id, inSpace, cloud = 0) {
    if (inSpace) return true;
    const b = band(id);
    if (b.ground < PASS) return false;
    return !(id === 'visible' && cloud > CLOUD_BLOCK);
  }
  /** 在地面上透過大氣層看到的亮度（0–1）。 */
  const groundLight = (id, cloud = 0) => band(id).ground * (id === 'visible' ? 1 - Math.min(1, cloud) * 0.9 : 1);

  // 克卜勒超新星殘骸：中心在 (0,0)、外殼半徑 SHELL；每個祕密只有戴對眼鏡才看得到（座標是畫面上的示意位置）
  const SHELL = 132;
  const KEPLER_TARGETS = [
    { id: 'r1', band: 'radio', x: -112, y: 64, r: 34 },
    { id: 'v1', band: 'visible', x: -38, y: -122, r: 32 },
    { id: 'v2', band: 'visible', x: 66, y: -104, r: 32 },
    { id: 'i1', band: 'infrared', x: -118, y: -46, r: 34 },
    { id: 'i2', band: 'infrared', x: 112, y: 28, r: 34 },
    { id: 'x1', band: 'xray', x: 24, y: 128, r: 34 },
    { id: 'x2', band: 'xray', x: 18, y: -8, r: 34 },
  ];
  // 塵埃雲裡的星星寶寶：可見光被塵埃擋住，只有紅外線看得到
  const NURSERY_TARGETS = [
    { id: 'b1', band: 'infrared', x: -40, y: -64, r: 30 },
    { id: 'b2', band: 'infrared', x: 22, y: 18, r: 30 },
    { id: 'b3', band: 'infrared', x: -16, y: 104, r: 30 },
  ];
  /** 放大鏡中心 (x,y) 底下、這副眼鏡看得到、還沒找到的目標。 */
  function under(targets, x, y, id, found = []) {
    return targets.find((t) => !found.includes(t.id) && t.band === id && Math.hypot(t.x - x, t.y - y) <= t.r) || null;
  }
  /** 放大鏡底下有東西，可是眼鏡戴錯了。 */
  function wrongBand(targets, x, y, id, found = []) {
    return targets.find((t) => !found.includes(t.id) && t.band !== id && Math.hypot(t.x - x, t.y - y) <= t.r) || null;
  }
  // 三張照片疊成合照：哈伯（可見光）、史匹哲（紅外線）、錢卓拉（X 射線）
  const COMPOSITE = ['visible', 'infrared', 'xray'];
  const KEPLER = { year: 1604, kmPerS: 2000, widthLy: 14 };
  const kmPerHour = (kmPerS) => kmPerS * 3600;

  // ---------- 星星時光機 ----------
  const C_KM_S = 299792.458;
  const YEAR_S = 365.25 * 86400;
  const LY_KM = C_KM_S * YEAR_S;
  // seconds：光從那裡走到地球要幾秒
  const OBJECTS = [
    { id: 'moon', seconds: 384400 / C_KM_S },           // 月球平均距離 384,400 公里
    { id: 'sun', seconds: 149.6e6 / C_KM_S },           // 1 天文單位，約 1.5 億公里
    { id: 'proxima', seconds: 4.24 * YEAR_S },          // 比鄰星 4.24 光年
    { id: 'polaris', seconds: 433 * YEAR_S, range: [323, 448] }, // 北極星：依巴谷 433、蓋亞約 448、也有研究說 323 光年
    { id: 'andromeda', seconds: 2.5e6 * YEAR_S },       // 仙女座星系 250 萬光年
    { id: 'jades', seconds: 13.5e9 * YEAR_S },          // 韋伯找到的遙遠星系：大霹靂後約 2.9 億年，光走了約 135 億年
  ];
  const object = (id) => { const o = OBJECTS.find((x) => x.id === id); if (!o) throw new RangeError('object'); return o; };
  const yearsAgo = (id) => object(id).seconds / YEAR_S;
  // 時間軸的刻度：1 秒到宇宙誕生（138 億年）取對數，0 是現在、1 是大霹靂
  const UNIVERSE_Y = 13.8e9;
  const MAX_S = UNIVERSE_Y * YEAR_S;
  const timelinePos = (seconds) => Math.min(1, Math.max(0, Math.log10(Math.max(1, seconds)) / Math.log10(MAX_S)));
  // 地球上的大事（多少年前）
  const NOW_YEAR = 2026;
  const EVENTS = [
    { id: 'telescope', years: NOW_YEAR - 1609 },  // 伽利略把望遠鏡對準天空
    { id: 'humans', years: 300000 },              // 現代人（智人）出現
    { id: 'dinos', years: 66e6 },                 // 恐龍滅絕
    { id: 'earth', years: 4.54e9 },               // 地球形成
    { id: 'bigbang', years: UNIVERSE_Y },         // 宇宙誕生
  ];
  /** 把秒數拆成好讀的單位：{n, unit}，unit 是 s／min／yr／kyr（萬年）／myr（億年）之外的固定幾種。 */
  function readable(seconds) {
    if (seconds < 60) return { n: Math.round(seconds * 10) / 10, unit: 's' };
    if (seconds < 3600) return { n: Math.floor(seconds / 60), unit: 'min', s: Math.round(seconds % 60) };
    const y = seconds / YEAR_S;
    if (y < 1e4) return { n: y < 10 ? Math.round(y * 10) / 10 : Math.round(y), unit: 'yr' };
    if (y < 1e8) return { n: Math.round(y / 1e4), unit: 'wan' };   // 萬年
    return { n: Math.round(y / 1e7) / 10, unit: 'yi' };            // 億年
  }

  // 北斗七星找北極星：從勺口的天璇（Merak）往天樞（Dubhe）畫線，延長大約 5 倍就是北極星
  const POLARIS = { x: 0, y: -96 };
  const POINTER_GAP = 30;                 // 天璇到天樞在畫面上的距離
  const POINTER_RATIO = 5;                // 天樞到北極星大約是這段的 5 倍
  const DIR = (() => { const a = (155 * Math.PI) / 180; return { x: Math.cos(a), y: Math.sin(a) }; })(); // 北極星往天樞的方向
  const PERP = { x: DIR.y, y: -DIR.x };
  const at = (base, a, b) => ({ x: base.x + DIR.x * a + PERP.x * b, y: base.y + DIR.y * a + PERP.y * b });
  const DUBHE = at(POLARIS, POINTER_RATIO * POINTER_GAP, 0);
  const g = POINTER_GAP;
  const DIPPER = [                        // 天樞、天璇、天璣、天權、玉衡、開陽、搖光
    { id: 'dubhe', ...DUBHE },
    { id: 'merak', ...at(DUBHE, g, 0) },
    { id: 'phecda', ...at(DUBHE, g * 1.15, g * 1.45) },
    { id: 'megrez', ...at(DUBHE, g * 0.1, g * 1.7) },
    { id: 'alioth', ...at(DUBHE, -g * 0.25, g * 2.75) },
    { id: 'mizar', ...at(DUBHE, -g * 0.3, g * 3.65) },
    { id: 'alkaid', ...at(DUBHE, g * 0.2, g * 4.6) },
  ];
  const star = (id) => DIPPER.find((s) => s.id === id) || CASSIOPEIA.find((s) => s.id === id);
  /** 從天樞沿著指針線走了 len（畫面距離），是勺口長度的幾倍。 */
  const ratio = (len) => len / POINTER_GAP;
  /** 放手的位置判斷：太短、太長，還是剛好到北極星。 */
  function judge(r) { if (r < 4.4) return 'short'; if (r > 5.7) return 'long'; return 'ok'; }
  /** 指針線上 r 倍的位置。 */
  const pointerAt = (r) => at(DUBHE, -r * POINTER_GAP, 0);

  // 仙后座的「W」：在北極星的另一邊，跟北斗七星隔著北極星相對
  const WC = { x: POLARIS.x - DIR.x * 132, y: POLARIS.y - DIR.y * 132 };
  const CASSIOPEIA = [[-44, 6], [-22, -16], [0, 4], [22, -20], [44, -4]].map(([x, y], i) => ({ id: 'w' + i, x: WC.x + x, y: WC.y + y }));
  /** 連 W：第一顆要從兩端開始，接下來每一顆都要跟上一顆相鄰。chain 是已經連好的編號。 */
  function wOk(chain, i) {
    if (chain.includes(i)) return false;
    if (!chain.length) return i === 0 || i === CASSIOPEIA.length - 1;
    return Math.abs(chain[chain.length - 1] - i) === 1;
  }
  const wDone = (chain) => chain.length === CASSIOPEIA.length;

  // 天空一天轉一圈（其實是 23 小時 56 分）：北極星就在轉軸附近，所以幾乎不動
  const SIDEREAL_H = 23.934;
  function spin(p, angle, c = POLARIS) {
    const s = Math.sin(angle), co = Math.cos(angle), dx = p.x - c.x, dy = p.y - c.y;
    return { x: c.x + dx * co - dy * s, y: c.y + dx * s + dy * co };
  }
  const POLARIS_OFF_DEG = 0.7;            // 北極星離天球北極不到 1 度（示意）

  const api = {
    BANDS, band, PASS, DWELL, CLOUD_BLOCK, clear, groundLight, SHELL, KEPLER_TARGETS, NURSERY_TARGETS, under, wrongBand, COMPOSITE, KEPLER, kmPerHour,
    C_KM_S, YEAR_S, LY_KM, OBJECTS, object, yearsAgo, UNIVERSE_Y, MAX_S, timelinePos, NOW_YEAR, EVENTS, readable,
    POLARIS, POINTER_GAP, POINTER_RATIO, DIPPER, CASSIOPEIA, star, ratio, judge, pointerAt, wOk, wDone, SIDEREAL_H, spin, POLARIS_OFF_DEG,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StarlightModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
