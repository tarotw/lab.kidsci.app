'use strict';
// 中指狂奔的規則和數字：腿下段越輕，擺得越快（擺腿的力氣一樣時，最快的擺腿次數 ∝ 1／√轉動慣量）；
// 蹄落地時肌腱和懸韌帶像彈簧被拉長（存能），在彈簧最緊的時候踩下去，彈簧把能量還給你（放能），沒踩準的能量變成熱，要用體力補。
// 再到演化時光機：高冠齒磨磨看、擺腿比一比、Kurt 時光機。純函式，可以用 node 測，畫面在 hoofspr.js。
(function (root) {
  // ---------- 腿 ----------
  // 腿長當作 1。骨頭的轉動慣量固定 0.34；3 份肌肉放在離腿根 0.2（上段）或 0.7（下段）；腳放在腿的最下面（距離 1）。
  // 轉動慣量 I＝0.34 ＋ 3 × r² ＋ 腳的重量 × 1²（遊戲單位）。
  const FEET = {
    pad: { toes: 4, mass: 1.2, area: 4, spring: 0.3 },    // 🐾 多趾肉墊（始祖馬）：重、接觸面大、彈簧小
    three: { toes: 3, mass: 0.7, area: 2.2, spring: 0.55 }, // 三趾（中間那根最大）
    one: { toes: 1, mass: 0.35, area: 1, spring: 0.82 },   // ☝️ 一根中指＋蹄：輕、接觸面小、彈簧大
  };
  const FOOT_IDS = ['pad', 'three', 'one'];
  const MUSCLE_R = { low: 0.7, high: 0.2 };   // 肌肉離腿根多遠
  const MUSCLE_MASS = 3;
  const BONE_I = 0.34;
  const SWING_K = 1.1;    // 擺腿的力氣（遊戲慢動作：一秒大約 0.6–1.2 步，真的馬快跑一秒兩步多）
  function inertia(foot, muscle) {
    const f = FEET[foot]; if (!f || MUSCLE_R[muscle] === undefined) throw new RangeError('leg');
    return BONE_I + MUSCLE_MASS * MUSCLE_R[muscle] ** 2 + f.mass;
  }
  /** 最快的擺腿次數（步／秒）：力氣一樣，轉動慣量越大擺越慢。 */
  const cadence = (foot, muscle) => SWING_K / Math.sqrt(inertia(foot, muscle));
  /** 腿下段的重量（畫面用）：腳＋下段的肌肉。 */
  const lowerMass = (foot, muscle) => FEET[foot].mass + (muscle === 'low' ? MUSCLE_MASS : 0);

  // ---------- 一步 ----------
  const STANCE = 0.4;       // 一步裡面，蹄踩在地上的時間占 40%（其他是腿在空中擺）
  const PERFECT = 0.86, GOOD = 0.55;   // 踩的時機：彈簧壓縮量 ≥ 0.86 完美、≥ 0.55 不錯
  const STANCE_E = 2.0;     // 每一步落地要處理的能量（遊戲數字）：彈簧還回來 spring × 時機，剩下的用體力補
  const SWING_E = 0.35;     // 每一步擺腿用掉的體力（力氣一樣，所以重的腿不是更累，是更慢）
  const EARLY_E = 1.2;      // 腳還在空中就亂踩：浪費的體力
  const JUMP_NEED = 0.45;   // 跳過溝：彈簧 × 時機要 ≥ 0.45
  const DITCH_W = 1.4;      // 溝有多寬（遊戲公尺）
  const NU0 = 0.45;         // 一開始的衝勁
  /** 蹄落地後，彈簧被壓多緊（0–1）：phase 是這一步走到哪裡（0–1）。 */
  const squeeze = (phase) => (phase < STANCE ? Math.sin((Math.PI * phase) / STANCE) : 0);
  function judge(q, phase) {
    if (q >= PERFECT) return 'perfect';
    if (q >= GOOD) return 'good';
    return phase < STANCE / 2 ? 'early' : 'late';
  }

  // ---------- 關卡 ----------
  // dist 終點（遊戲公尺）、stride 一步多遠、ground 地面（soft 軟泥會陷下去）、pred 掠食者 {v 速度, gap 一開始離多遠}、
  // rivals 比賽對手的速度、ditches 溝的位置、feet／muscle 可以選的腿、foot／mu 預設、par 標準時間。
  const LEVELS = [
    { id: 'forest', dist: 24, stride: 1.0, ground: 'soft', pred: { v: 0.5, gap: 5 }, ditches: [], feet: ['pad', 'one'], muscle: ['low'], foot: 'pad', mu: 'low' },
    { id: 'grass', dist: 55, stride: 1.5, ground: 'hard', pred: { v: 1.2, gap: 6 }, ditches: [], feet: ['three'], muscle: ['low', 'high'], foot: 'three', mu: 'low' },
    { id: 'spring', dist: 70, stride: 1.7, ground: 'hard', pred: { v: 1.45, gap: 7 }, ditches: [22, 44, 60], feet: FOOT_IDS, muscle: ['low', 'high'], foot: 'three', mu: 'high' },
    { id: 'race', dist: 80, stride: 2.0, ground: 'hard', rivals: [1.9, 2.0, 2.1], ditches: [], feet: FOOT_IDS, muscle: ['low', 'high'], foot: 'three', mu: 'high' },
    { id: 'takhi', dist: 100, stride: 1.9, ground: 'hard', pred: { v: 1.75, gap: 8 }, ditches: [28, 55, 80], feet: FOOT_IDS, muscle: ['low', 'high'], foot: 'pad', mu: 'low' },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 每一關最好的腿（示範和自動過關用）。 */
  const BEST = [{ foot: 'pad', mu: 'low' }, { foot: 'three', mu: 'high' }, { foot: 'one', mu: 'high' }, { foot: 'one', mu: 'high' }, { foot: 'one', mu: 'high' }];

  function start(i, foot, mu) {
    const l = level(i);
    foot = l.feet.includes(foot) ? foot : l.foot; mu = l.muscle.includes(mu) ? mu : l.mu;
    return {
      lv: i, foot, mu, f: cadence(foot, mu), t: 0, x: 0, v: 0, nu: NU0, phase: 0.6, stamina: 100, sink: 0,
      pred: l.pred ? -l.pred.gap : null, rivals: (l.rivals || []).map(() => 0),
      tapped: false, q: 0, strides: 0, perfect: 0, good: 0, miss: 0, early: 0,
      takeoff: -1, air: null, jumps: 0, last: null, lastN: 0, res: null, nextDitch: 0,
    };
  }
  /** 現在的速度：一步多遠 × 擺腿次數 × 衝勁（0.5–1）× 陷在泥裡會慢。 */
  const speed = (s) => level(s.lv).stride * s.f * (0.5 + 0.5 * s.nu) * (1 - 0.6 * s.sink);
  /** 最快能跑多快（衝勁 1）。 */
  const topSpeed = (i, foot, mu) => level(i).stride * cadence(foot, mu);

  /** 踩一下（按鈕、畫面、空白鍵）。回傳新的狀態。 */
  function tap(s) {
    if (s.res || s.air) return s;
    const n = { ...s };
    if (s.phase < STANCE) {
      if (s.tapped) return s;
      n.tapped = true; n.q = squeeze(s.phase); n.last = judge(n.q, s.phase); n.lastN = s.lastN + 1;
    } else {
      n.stamina = Math.max(0, s.stamina - EARLY_E); n.early = s.early + 1; n.last = 'air'; n.lastN = s.lastN + 1;
      if (n.stamina <= 0) n.res = 'tired';
    }
    return n;
  }
  /** 一步踩完（蹄離開地面）：算衝勁、體力、陷進泥巴、要不要跳過溝。 */
  function endStance(s) {
    const l = level(s.lv), F = FEET[s.foot];
    const q = s.tapped ? s.q : 0;
    const n = { ...s, strides: s.strides + 1 };
    if (!s.tapped) { n.miss = s.miss + 1; n.last = 'miss'; n.lastN = s.lastN + 1; }
    else if (s.last === 'perfect') n.perfect = s.perfect + 1;
    else if (s.last === 'good') n.good = s.good + 1;
    n.nu = 0.65 * s.nu + 0.35 * q;
    n.stamina = Math.max(0, s.stamina - SWING_E - STANCE_E * (1 - F.spring * q));
    if (l.ground === 'soft') n.sink = Math.min(1, Math.max(0, s.sink + 0.15 / F.area - 0.03 - (q >= GOOD ? 0.02 : 0)));
    if (s.takeoff >= 0) {
      const X = l.ditches[s.takeoff];
      if (F.spring * q >= JUMP_NEED) { n.air = { from: s.x, to: X + DITCH_W + 0.25 * l.stride, k: s.takeoff }; n.jumps = s.jumps + 1; }
      else n.fall = X;
      n.takeoff = -1; n.nextDitch = s.takeoff + 1;
    }
    n.tapped = false; n.q = 0;
    if (n.stamina <= 0) n.res = 'tired';
    else if (n.sink >= 1) n.res = 'stuck';
    return n;
  }
  /** 往前算 dt 秒。 */
  function step(s, dt) {
    if (s.res) return s;
    const l = level(s.lv);
    let n = { ...s, t: s.t + dt };
    n.v = speed(n);
    n.x = s.x + n.v * dt;
    if (n.air) {
      if (n.x >= n.air.to) { n.air = null; n.phase = 0; n.tapped = false; n.takeoff = takeoffAt(n, l); }
    } else {
      const was = s.phase;
      n.phase = s.phase + n.f * dt;
      if (was < STANCE && n.phase >= STANCE) n = endStance(n);
      if (n.phase >= 1 && !n.air) { n.phase -= 1; n.tapped = false; n.takeoff = takeoffAt(n, l); }
      if (n.air) n.phase = 0.7;
    }
    if (n.fall !== undefined && n.x >= n.fall + 0.15) { n.res = 'ditch'; n.x = n.fall + 0.15; return n; }
    // 掠食者、對手
    const ramp = Math.min(1, n.t / 2);
    if (n.pred !== null) {
      n.pred = s.pred + l.pred.v * ramp * dt;
      if (n.pred >= n.x - 0.35) { n.res = 'caught'; return n; }
    }
    if (l.rivals) n.rivals = s.rivals.map((r, k) => r + l.rivals[k] * Math.min(1, n.t / 3) * dt);
    if (n.x >= l.dist) {
      n.x = l.dist;
      n.res = l.rivals && n.rivals.some((r) => r >= l.dist) ? 'lost' : 'goal';
    } else if (l.rivals && n.rivals.some((r) => r >= l.dist)) n.res = 'lost';
    if (!n.res && n.res !== 'tired' && n.stamina <= 0) n.res = 'tired';
    return n;
  }
  /** 這一步落地之後，下一次推出去會不會到溝邊（要大彈跳）？回傳溝的編號，或 -1。 */
  function takeoffAt(s, l) {
    const k = s.nextDitch;
    if (k >= l.ditches.length) return -1;
    const X = l.ditches[k];
    return X - s.x > 0 && X - s.x <= l.stride * 1.05 ? k : -1;
  }
  /** 星星：跑到終點 1 顆；完美的步數過半 1 顆；體力還剩 30 以上 1 顆。 */
  function stars(s) {
    if (s.res !== 'goal') return 0;
    return 1 + (s.strides > 0 && s.perfect / s.strides >= 0.5 ? 1 : 0) + (s.stamina >= 30 ? 1 : 0);
  }
  /** 自動駕駛（示範、自動過關）：在彈簧最緊的時候踩。 */
  const autoTap = (s) => !s.res && !s.air && !s.tapped && s.phase >= STANCE * 0.44 && s.phase < STANCE * 0.6;

  // ---------- 演化時光機 ----------
  // 牙齒磨磨看：吃一口，牙齒磨掉一點；草裡有矽（像砂紙），磨得比樹葉快。
  const TEETH = { low: 40, high: 100 };     // 牙冠有多高（遊戲數字）
  const WEAR = { leaf: 1, grass: 3.6 };     // 一口磨掉多少
  const BITES = 24;                          // 撐過乾季要吃幾口
  function chewStart(tooth, food) { return { tooth, food, h: TEETH[tooth], bites: 0, res: null }; }
  function chew(c) {
    if (c.res) return c;
    const n = { ...c, bites: c.bites + 1, h: Math.max(0, c.h - WEAR[c.food]) };
    if (n.h <= 0) n.res = 'worn';
    else if (n.bites >= BITES) n.res = 'ok';
    return n;
  }
  // 擺腿比一比：一樣的力氣擺 4 秒，數擺了幾下（畫面放慢的倍數 SWING_SHOW）。
  const SWING_SHOW = 1.6, SWING_SEC = 4, SWING_GOAL = 7;
  const swings = (foot, muscle) => Math.floor(cadence(foot, muscle) * SWING_SHOW * SWING_SEC + 1e-9);
  // Kurt 時光機：照時間排好。
  const KURT = ['freeze', 'clone', 'born', 'park'];

  const api = {
    FEET, FOOT_IDS, MUSCLE_R, MUSCLE_MASS, BONE_I, SWING_K, inertia, cadence, lowerMass,
    STANCE, PERFECT, GOOD, STANCE_E, SWING_E, EARLY_E, JUMP_NEED, DITCH_W, NU0, squeeze, judge,
    LEVELS, level, BEST, start, speed, topSpeed, tap, endStance, step, stars, autoTap,
    TEETH, WEAR, BITES, chewStart, chew, SWING_SHOW, SWING_SEC, SWING_GOAL, swings, KURT,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HoofsprModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
