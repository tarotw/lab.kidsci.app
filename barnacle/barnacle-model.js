'use strict';
// 藤壺的教學模型：潮水、殼裡的水分、六個家的條件和結局（純函式，畫面在 barnacle.js）。
(function (root) {
  // ---------- 用腳吃飯 ----------
  const TIDE_PERIOD = 18;     // 畫面上一次漲退潮幾秒（真的是大約 12 小時 25 分）
  const BARNACLE_LEVEL = 0.42; // 藤壺住的高度：潮水高過這裡才泡得到水
  const STAGE_FOOD = 14;      // 吃到幾口長大一圈
  const STAGES = 3;
  /** 潮水高度 0（最低）到 1（最高），t=0 時是滿潮。 */
  function tideLevel(t) { return 0.5 + 0.5 * Math.cos((2 * Math.PI * t) / TIDE_PERIOD); }
  const submerged = (level) => level > BARNACLE_LEVEL;
  const falling = (t) => Math.sin((2 * Math.PI * t) / TIDE_PERIOD) > 0;
  /** 殼裡的水分：泡在水裡會補滿；離開水時殼門開著乾得很快，關著幾乎不會乾。 */
  function moistureAfter(m, open, wet, dt) {
    const rate = wet ? 0.6 : open ? -0.42 : -0.012;
    return Math.min(1, Math.max(0, m + rate * dt));
  }
  const stageOf = (food) => Math.min(STAGES, Math.floor(food / STAGE_FOOD));

  // ---------- 選一個家 ----------
  // neighbors：聞得到幾個鄰居（0–5）；hours：一天有幾小時泡在水裡可以吃飯；ok：這個家住得好不好
  const SPOTS = [
    { id: 'high', neighbors: 1, hours: 4, ok: false },
    { id: 'mid', neighbors: 5, hours: 12, ok: true },
    { id: 'low', neighbors: 2, hours: 22, ok: false },
    { id: 'ship', neighbors: 0, hours: 24, ok: false },
    { id: 'whale', neighbors: 3, hours: 24, ok: true },
    { id: 'log', neighbors: 3, hours: 24, ok: true },
  ];
  const spot = (id) => { const s = SPOTS.find((x) => x.id === id); if (!s) throw new RangeError('spot'); return s; };

  const api = { TIDE_PERIOD, BARNACLE_LEVEL, STAGE_FOOD, STAGES, tideLevel, submerged, falling, moistureAfter, stageOf, SPOTS, spot };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BarnacleModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
