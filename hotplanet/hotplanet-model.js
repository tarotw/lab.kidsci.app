'use strict';
// 最熱的行星：簡化的行星溫度模型、金星著陸器、金星的雲和地面怎麼轉（純函式，畫面在 hotplanet.js）。
(function (root) {
  // ---------- 行星實驗台 ----------
  const K = 273.15;
  const D_MIN = 0.3, D_MAX = 1.7;              // 實驗台上離太陽的距離（天文單位，地球＝1）
  // 四顆岩石行星：離太陽多遠、蓋了幾層「毯子」（大氣）
  const PLANETS = [
    { id: 'mercury', d: 0.387, b: 0 },
    { id: 'venus', d: 0.723, b: 4 },
    { id: 'earth', d: 1.0, b: 2 },
    { id: 'mars', d: 1.524, b: 1 },
  ];
  // 毯子的五個厚度：0 沒有、1 很薄（像火星）、2 剛好（像地球）、3 很厚、4 超厚（像金星，二氧化碳）
  const BLANKETS = 5;
  const WARM = [0, 5, 33, 150, 440];          // 毯子讓平均溫度升高幾度（K）
  const SWING = [1, 0.26, 0.05, 0.02, 0];     // 白天和晚上還差多少（1＝跟沒有大氣一樣，0＝完全一樣）
  const BARE_DAY_AT_MERCURY = 700;            // 沒有大氣、在水星的距離，太陽正上方的地面大約幾 K（約 430°C）
  const BARE_NIGHT = 93;                       // 沒有大氣的晚上大約幾 K（約 −180°C）
  const BARE_MEAN_AT_1AU = 255;                // 地球如果沒有溫室效應，平均大約 −18°C
  const clampD = (d) => Math.min(D_MAX, Math.max(D_MIN, d));
  const clampB = (b) => Math.min(BLANKETS - 1, Math.max(0, Math.round(b)));
  /** 溫度（K）：mean 平均、day 白天那一面、night 晚上那一面。 */
  function tempsK(d, b) {
    d = clampD(d); b = clampB(b);
    const bareMean = BARE_MEAN_AT_1AU / Math.sqrt(d);
    const bareDay = BARE_DAY_AT_MERCURY * Math.sqrt(0.387 / d);
    const mean = bareMean + WARM[b];
    return { mean, day: mean + SWING[b] * (bareDay - bareMean), night: mean - SWING[b] * (bareMean - BARE_NIGHT) };
  }
  /** 溫度（°C，四捨五入）。 */
  function temps(d, b) { const t = tempsK(d, b); return { mean: Math.round(t.mean - K), day: Math.round(t.day - K), night: Math.round(t.night - K) }; }
  /** 拖到某一顆行星的軌道附近就吸過去。 */
  const SNAP = 0.05;
  function snapD(d) { d = clampD(d); for (const p of PLANETS) if (Math.abs(p.d - d) < SNAP) return p.d; return d; }
  const orbitNear = (d) => PLANETS.find((p) => Math.abs(p.d - d) < 0.06) || null;
  /** 現在的設定像哪一顆行星（距離對、毯子也對）。 */
  function lookalike(d, b) { const p = orbitNear(d); return p && p.b === clampB(b) ? p.id : null; }
  /** 陽光比地球強幾倍（距離平方反比）。 */
  const sunlight = (d) => 1 / (clampD(d) * clampD(d));
  const planet = (id) => { const p = PLANETS.find((x) => x.id === id); if (!p) throw new RangeError('planet'); return p; };
  /** 哪一顆最熱（用平均溫度比）。 */
  const hottest = () => PLANETS.reduce((a, p) => (tempsK(p.d, p.b).mean > tempsK(a.d, a.b).mean ? p : a)).id;

  // ---------- 金星著陸器（金星 13 號，1982） ----------
  const LANDER_MIN = 127;     // 金星 13 號在地面上傳了大約 127 分鐘
  const DESIGN_MIN = 32;      // 原本只設計撐大約 32 分鐘
  const MIN_PER_SEC = 10;     // 畫面上 1 秒＝10 分鐘（遊戲設定）
  const PHOTO_MIN = 15;       // 每傳一張照片要花 15 分鐘（遊戲設定）
  const PHOTO_GOAL = 4;       // 傳回 4 張就算成功（遊戲設定）
  /** 著陸器被烤了幾成（0–1）。 */
  const heatOf = (min) => Math.min(1, Math.max(0, min / LANDER_MIN));
  const alive = (min) => min < LANDER_MIN;
  const maxPhotos = () => Math.ceil(LANDER_MIN / PHOTO_MIN);   // 一落地就拍第一張

  // ---------- 飆車的雲 ----------
  const CLOUD_DAYS = 4;       // 雲大約 4 個地球日繞金星一圈（超級旋轉）
  const SPIN_DAYS = 243;      // 金星的地面 243 個地球日才轉一圈（而且是倒著轉）
  const YEAR_DAYS = 224.7;    // 金星繞太陽一圈
  const SOLAR_DAY = 1 / (1 / SPIN_DAYS + 1 / YEAR_DAYS);   // 日出到下一次日出，大約 117 天
  const ROUND_DAYS = [1, 2, 3];                            // 三次找著陸器，各過幾天（遊戲設定）
  // 從北極上空往下看：畫面角度往順時針增加（canvas 的 y 朝下）。金星倒著轉＝順時針；雲也順時針，但快很多。
  const groundAngle = (t, a0 = 0) => a0 + (2 * Math.PI * t) / SPIN_DAYS;
  const cloudAngle = (t, a0 = 0) => a0 + (2 * Math.PI * t) / CLOUD_DAYS;
  const sunAngle = (t, a0 = 0) => a0 - (2 * Math.PI * t) / YEAR_DAYS;     // 繞太陽公轉，太陽的方向逆時針慢慢移
  const cloudLaps = (days) => Math.floor(days / CLOUD_DAYS + 1e-9);
  const groundTurns = (days) => days / SPIN_DAYS;
  const RACE_LAPS = SPIN_DAYS / CLOUD_DAYS;                // 地面轉一圈，雲大約跑 60 圈
  const RACE_CHOICES = [1, 6, 60];
  const raceAnswer = () => RACE_CHOICES.reduce((a, c) => (Math.abs(c - RACE_LAPS) < Math.abs(a - RACE_LAPS) ? c : a));
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  /** 找著陸器的四個圓圈：從著陸器的位置開始，每隔 90 度一個。雲過 n 天剛好跑到第 n 個。 */
  const spotAngles = (landerA) => [0, 1, 2, 3].map((k) => landerA + (k * Math.PI) / 2);
  /** 過了 days 天，原本在著陸器正上方的雲，現在跑到第幾個圓圈附近。 */
  function cloudSpot(days) { const shift = 2 * Math.PI * days * (1 / CLOUD_DAYS - 1 / SPIN_DAYS); return ((Math.round(shift / (Math.PI / 2)) % 4) + 4) % 4; }

  const api = {
    K, D_MIN, D_MAX, SNAP, PLANETS, BLANKETS, WARM, SWING, tempsK, temps, snapD, orbitNear, lookalike, sunlight, planet, hottest, clampD, clampB,
    LANDER_MIN, DESIGN_MIN, MIN_PER_SEC, PHOTO_MIN, PHOTO_GOAL, heatOf, alive, maxPhotos,
    CLOUD_DAYS, SPIN_DAYS, YEAR_DAYS, SOLAR_DAY, ROUND_DAYS, groundAngle, cloudAngle, sunAngle, cloudLaps, groundTurns, RACE_LAPS, RACE_CHOICES, raceAnswer, wrap, spotAngles, cloudSpot,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HotplanetModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
