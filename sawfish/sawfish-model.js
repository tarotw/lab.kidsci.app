'use strict';
// 鋸鰩的教學模型：怎麼分辨鯊魚和魟魚（認一認），還有會感應電的鋸子、左右揮砍（電鼻子獵人）。純函式，畫面在 sawfish.js。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 認一認：誰是真的鯊魚？ ----------
  // gills：鰓開在哪裡（belly＝肚子下面，side＝身體兩側）；flat：身體扁不扁；
  // saw：鋸子上的齒（even＝大小差不多、排得整齊，alt＝一大一小交錯）；barbels：鋸子上有沒有兩根長鬚
  const CREATURES = [
    { id: 'stingray', group: 'ray', flat: true, gills: 'belly', saw: null, barbels: false },
    { id: 'shark', group: 'shark', flat: false, gills: 'side', saw: null, barbels: false },
    { id: 'sawshark', group: 'shark', flat: false, gills: 'side', saw: 'alt', barbels: true },
    { id: 'sawfish', group: 'ray', flat: true, gills: 'belly', saw: 'even', barbels: false },
    { id: 'guitarfish', group: 'ray', flat: true, gills: 'belly', saw: null, barbels: false },
    // 廟會的鯊魚劍：只剩鋸子，看不到鰓，只能看鋸齒和有沒有鬚
    { id: 'sword', group: 'ray', flat: null, gills: null, saw: 'even', barbels: false, relic: true },
  ];
  const creature = (id) => { const c = CREATURES.find((x) => x.id === id); if (!c) throw new RangeError('creature'); return c; };
  /** 用看得到的記號判斷：先看鰓；看不到鰓（只剩鋸子）就看鬚和鋸齒。 */
  function groupOf(c) {
    if (c.gills) return c.gills === 'belly' ? 'ray' : 'shark';
    return c.barbels || c.saw === 'alt' ? 'shark' : 'ray';
  }
  /** 小朋友把 id 放進 answer（'ray' 或 'shark'）那一邊：對不對？答錯時該看哪個記號？ */
  function judge(id, answer) {
    const c = creature(id);
    return { right: groupOf(c) === answer, clue: c.gills ? 'belly' : 'saw' };
  }

  // ---------- 電鼻子獵人（畫面上的單位，鋸鰩頭朝 h 的方向） ----------
  const SAW_LEN = 96;     // 鋸子長度
  const BODY_LEN = 210;   // 鋸子後面的身體長度（鋸子約占全身三成，遊戲設定）
  const SENSE = { swim: 125, bed: 80 };   // 感應得到的距離：游在水裡的魚比較遠（鋸子上方感應孔比較多），埋在沙裡的近一點
  const STRIKE = 22;      // 揮砍時鋸子離魚多近算打到
  const MOUTH_BACK = 40;  // 嘴巴在鋸子根部後面多遠（嘴巴在頭的下面）
  const MOUTH = 36;       // 嘴巴離打昏的魚多近就能壓住吃掉
  const GOAL = 5;         // 吃到幾條魚算吃飽（遊戲設定）
  const SWING_KEYS = [[0, 0], [0.11, 0.78], [0.25, -0.78], [0.38, 0.55], [0.5, 0]];   // 揮砍：時間（秒）和鋸子偏多少（弧度）
  const SWING_TIME = 0.5;

  function swingAngle(t) {
    if (t <= 0 || t >= SWING_TIME) return 0;
    for (let i = 1; i < SWING_KEYS.length; i++) {
      const [t1, a1] = SWING_KEYS[i], [t0, a0] = SWING_KEYS[i - 1];
      if (t <= t1) { const u = (t - t0) / (t1 - t0), e = u * u * (3 - 2 * u); return a0 + (a1 - a0) * e; }
    }
    return 0;
  }
  /** 點到線段的距離 */
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const u = L2 ? clamp(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1) : 0;
    return Math.hypot(px - (ax + u * dx), py - (ay + u * dy));
  }
  /** 兩條線段有沒有交叉（鋸子碰到漁網） */
  function segCross(a, b, c, d) {
    const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
    return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
  }
  /** 鋸子的兩端：根部（頭）和尖端 */
  function saw(x, y, h, swing = 0) { const a = h + swing; return { ax: x, ay: y, bx: x + Math.cos(a) * SAW_LEN, by: y + Math.sin(a) * SAW_LEN }; }
  const mouth = (x, y, h) => ({ x: x - Math.cos(h) * MOUTH_BACK, y: y - Math.sin(h) * MOUTH_BACK });
  /** 鋸子感覺到這條魚的電有多強：0（感覺不到）到 1（就在鋸子旁邊） */
  function signal(px, py, kind, s) {
    const d = segDist(px, py, s.ax, s.ay, s.bx, s.by);
    return clamp(1 - d / SENSE[kind], 0, 1);
  }
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  /** 鋸子從 a0 揮到 a1（相對於頭的方向）時，有沒有掃過半徑 r 的東西 */
  function swept(x, y, h, a0, a1, px, py, r = STRIKE) {
    const d = Math.hypot(px - x, py - y);
    if (d > SAW_LEN + r || d < 6) return false;
    const rel = wrap(Math.atan2(py - y, px - x) - h), tol = Math.asin(Math.min(1, r / d));
    const lo = Math.min(a0, a1) - tol, hi = Math.max(a0, a1) + tol;
    return rel >= lo && rel <= hi;
  }
  /** 這條魚在不在一次揮砍打得到的範圍裡 */
  const inReach = (x, y, h, px, py) => swept(x, y, h, -0.78, 0.78, px, py);

  const api = { CREATURES, creature, groupOf, judge, SAW_LEN, BODY_LEN, SENSE, STRIKE, MOUTH_BACK, MOUTH, GOAL, SWING_KEYS, SWING_TIME, swingAngle, segDist, segCross, saw, mouth, signal, swept, inReach, wrap };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SawfishModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
