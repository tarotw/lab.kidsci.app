'use strict';
// 泰坦巨蟒的教學模型：用脊椎骨推算身長（化石溫度計），和沼澤裡的生存規則（大蛇怎麼生活）。純函式，畫面在 titanoboa.js。
(function (root) {
  // ---------- 化石溫度計 ----------
  const VERTEBRA_CM = 12.7;     // 泰坦巨蟒最大的脊椎骨大約 5 吋寬（NPR 引述研究團隊）
  const ANACONDA_CM = 5.5;      // 現代大型水蟒的脊椎：泰坦巨蟒的不到一半（遊戲用的大約數字）
  const M_PER_CM = 1;           // 遊戲規則：身長（公尺）≈ 最寬那節脊椎（公分）× 1，也就是 ×100
  const lengthFromVertebra = (cm) => cm * M_PER_CM;
  const TITANO_M = 13, TITANO_KG = 1135, BUS_M = 12, PYTHON_M = 7, ANACONDA_M = 5.5, KID_M = 1.2;
  const roundHalf = (m) => Math.round(m * 2) / 2;
  /** 猜的長度和答案差多少：'bull'（1 公尺內）、'close'（3 公尺內）、'short'、'long' */
  function guessVerdict(guess, real = TITANO_M) {
    const d = guess - real;
    if (Math.abs(d) <= 1) return 'bull';
    if (Math.abs(d) <= 3) return 'close';
    return d < 0 ? 'short' : 'long';
  }

  // 冷血動物的身體能長多大，受年均溫限制（遊戲畫的曲線）：
  // 對上兩個點：現在的熱帶（大約 27°C）→ 最長的蛇大約 7 公尺；13 公尺的泰坦巨蟒 → 至少要 30–34°C
  const T_TODAY = 27, T_LOW = 30, T_HIGH = 34, T_MIN = 10, T_MAX = 36;
  const K = Math.log(TITANO_M / PYTHON_M) / ((T_LOW + T_HIGH) / 2 - T_TODAY); // 每升高 1°C，最大身長多大約 12%
  /** 這個溫度下，冷血的大蛇最長大約能長到幾公尺：lo（保守）到 hi（樂觀）。 */
  function maxLength(T) {
    return { lo: TITANO_M * Math.exp(K * (T - T_HIGH)), hi: TITANO_M * Math.exp(K * (T - T_LOW)) };
  }
  /** 'cold'：還撐不起 13 公尺；'ok'：剛好是科學家算出的範圍；'hot'：夠熱了，但不是「至少」要多熱 */
  const verdict = (T) => (T < T_LOW - 1e-9 ? 'cold' : T > T_HIGH + 1e-9 ? 'hot' : 'ok');
  /** 代謝（身體裡的化學反應）快慢：每升高 10°C 大約變 2 倍（Q10 ≈ 2），30°C 時是 1。 */
  const activity = (T) => Math.pow(2, (T - 30) / 10);

  // ---------- 大蛇怎麼生活（沼澤生存） ----------
  const LAND_SPEED = 0.18;      // 在陸地上只剩水裡的 18% 速度（遊戲設定）
  const STAMINA_DRAIN = 0.24;   // 在陸地上每秒用掉的力氣（滿的是 1）
  const STAMINA_FILL = 0.4;     // 回到水裡每秒恢復的力氣
  function staminaAfter(s, onLand, dt) { return Math.min(1, Math.max(0, s + (onLand ? -STAMINA_DRAIN : STAMINA_FILL) * dt)); }
  /** 隱身：停在水面下不動會慢慢藏好；動得越快越容易被發現。speed 是每秒移動的畫面單位。 */
  function stealthAfter(s, { inWater, nearSurface, speed }, dt) {
    let r;
    if (!inWater) r = -1.2;
    else if (speed < 35) r = nearSurface ? 0.55 : 0.35;
    else if (speed < 120) r = -0.35;
    else r = -1.1;
    return Math.min(1, Math.max(0, s + r * dt));
  }
  // 三種沼澤居民：大小、能不能吃、要藏得多好才抓得到、咬得到的距離
  const CREATURES = {
    fish: { sizeM: 1, food: true, needStealth: 0.25, reach: 92 },      // 肺魚：體型不大，主要的食物
    croc: { sizeM: 2, food: true, needStealth: 0.65, reach: 96, squeeze: 5 }, // 塞雷洪鱷：大約 2 公尺，要埋伏、要纏
    turtle: { sizeM: 1.7, food: false, needStealth: 0, reach: 110 },   // 巨型煤龜：殼大約 1.7 公尺，咬不動
  };
  /** 出擊的結果：'land' 在陸上、'far' 太遠、'bonk' 咬不動、'seen' 被發現、'catch' 抓到 */
  function strike(kind, { dist, stealth, onLand }) {
    const c = CREATURES[kind]; if (!c) throw new RangeError('kind');
    if (onLand) return 'land';
    if (dist > c.reach) return 'far';
    if (!c.food) return 'bonk';
    if (stealth < c.needStealth) return 'seen';
    return 'catch';
  }
  const GRIP_PER_SQUEEZE = 1 / CREATURES.croc.squeeze, GRIP_DECAY = 0.12;
  const gripAfter = (g, dt) => Math.max(0, g - GRIP_DECAY * dt);
  /** 纏得越緊，獵物的血流越慢（1 = 正常，0 = 停住）。 */
  const bloodFlow = (grip) => Math.max(0, 1 - grip);
  const GOAL = { land: 1.5, fish: 3, croc: 1 };   // 上岸試幾秒、抓幾條魚、幾隻鱷魚

  const api = {
    VERTEBRA_CM, ANACONDA_CM, M_PER_CM, lengthFromVertebra, TITANO_M, TITANO_KG, BUS_M, PYTHON_M, ANACONDA_M, KID_M, roundHalf, guessVerdict,
    T_TODAY, T_LOW, T_HIGH, T_MIN, T_MAX, K, maxLength, verdict, activity,
    LAND_SPEED, STAMINA_DRAIN, STAMINA_FILL, staminaAfter, stealthAfter, CREATURES, strike, GRIP_PER_SQUEEZE, GRIP_DECAY, gripAfter, bloodFlow, GOAL,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TitanoboaModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
