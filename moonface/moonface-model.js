'use strict';
// 月亮變臉秀的教學模型：月相的角度和亮的比例、同步自轉的對準和結局（純函式，畫面在 moonface.js）。
(function (root) {
  const D = Math.PI / 180;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));            // 角度換到 −π 到 π
  const norm = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); // 角度換到 0 到 2π

  // ---------- 真的數字（NASA） ----------
  const SIDEREAL_DAYS = 27.3;  // 繞地球一圈（也是自轉一圈）大約幾天
  const SYNODIC_DAYS = 29.5;   // 一輪月相（新月到新月）大約幾天
  const RECEDE_CM = 3.8;       // 每年離地球遠大約幾公分

  // ---------- 月亮變臉秀 ----------
  // e：從新月開始算的「太陽—地球—月亮」角度（弧度）。從北邊往下看，月亮逆時針繞地球。
  const PHASES = [
    { id: 'new', deg: 0, main: true },
    { id: 'wxc', deg: 45, main: false },
    { id: 'fq', deg: 90, main: true },
    { id: 'wxg', deg: 135, main: false },
    { id: 'full', deg: 180, main: true },
    { id: 'wng', deg: 225, main: false },
    { id: 'lq', deg: 270, main: true },
    { id: 'wnc', deg: 315, main: false },
  ];
  const SNAP_DEG = 10;          // 離月相角度幾度以內算拍到（遊戲的設定）
  const FULL_DEG = 180;
  const phase = (id) => { const p = PHASES.find((x) => x.id === id); if (!p) throw new RangeError('phase'); return p; };
  /** 從地球看到亮的比例 0（新月）到 1（滿月）。 */
  const litFraction = (e) => (1 - Math.cos(e)) / 2;
  /** 漸漸變胖（亮在右邊，台灣看到的樣子）還是漸漸變瘦（亮在左邊）。 */
  const waxing = (e) => Math.sin(e) >= 0;
  /** 圓盤上明暗交界線的 x（圓心在 0、半徑 r，y 從 −r 到 r）。 */
  const terminatorX = (e, y, r) => (waxing(e) ? 1 : -1) * Math.cos(e) * Math.sqrt(Math.max(0, r * r - y * y));
  /** 月亮相對地球的位置（畫面座標，y 向下；太陽在左邊）。 */
  const moonPos = (e, R) => [-R * Math.cos(e), R * Math.sin(e)];
  /** 由月亮相對地球的位置算回角度 e（0 到 2π）。 */
  const angleOf = (dx, dy) => norm(Math.atan2(dy, -dx));
  /** 離 e 最近、而且在 SNAP_DEG 以內的月相；沒有就是 null。 */
  function phaseAt(e, tol = SNAP_DEG) {
    let best = null, bd = tol * D;
    for (const p of PHASES) { const d = Math.abs(wrap(e - p.deg * D)); if (d <= bd) { bd = d; best = p; } }
    return best;
  }
  /** 最接近的月相（不管差多少）。 */
  const nearest = (e) => phaseAt(e, 180);
  /** 這個角度大約是一輪月相的第幾天。 */
  const dayOf = (e) => (norm(e) / (2 * Math.PI)) * SYNODIC_DAYS;
  const guessRight = (deg) => Math.abs(wrap((deg - FULL_DEG) * D)) < 1e-6;

  // ---------- 永遠看不到的背面 ----------
  const ORBIT_SEC = 24;         // 畫面上繞地球一圈幾秒（真的大約 27.3 天）
  const FACE_OK = 45;           // 臉偏離正對地球幾度以內算「看得清楚」
  const BACK_DEG = 95;          // 偏離超過幾度，地球上的人就看到背面（遊戲的設定）
  /** 臉偏離正對地球多少（弧度）：spin 是月亮自己逆時針轉了多少，e 是繞地球走了多少。正的＝轉太多。 */
  const misalign = (spin, e) => wrap(spin - e);
  /** 'face'：看得到臉；'edge'：臉快轉走了；'back'：看到背面。 */
  function view(spin, e) {
    const d = Math.abs(misalign(spin, e)) / D;
    return d <= FACE_OK ? 'face' : d < BACK_DEG ? 'edge' : 'back';
  }
  /** 看到背面時，是轉太慢（包括不轉）還是轉太快。 */
  const outcome = (spin, e) => (misalign(spin, e) < 0 ? 'slow' : 'fast');
  /** 繞了一整圈還沒看到背面，就過關。 */
  const locked = (spin, e) => e >= 2 * Math.PI && view(spin, e) !== 'back';
  const turns = (a) => a / (2 * Math.PI);
  /** 照現在的速度，幾年會遠離多少公里。 */
  const recedeKm = (years) => (years * RECEDE_CM) / 1e5;

  const api = { D, wrap, norm, SIDEREAL_DAYS, SYNODIC_DAYS, RECEDE_CM, PHASES, SNAP_DEG, FULL_DEG, phase, litFraction, waxing, terminatorX, moonPos, angleOf, phaseAt, nearest, dayOf, guessRight, ORBIT_SEC, FACE_OK, BACK_DEG, misalign, view, outcome, locked, turns, recedeKm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MoonfaceModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
