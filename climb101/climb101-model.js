'use strict';
// 攀上台北 101 的規則和數字：握力、汗水（摩擦力）、止滑粉、指尖扣、左右撐（Stemming）、往外傾的竹節要貼近牆、在平台休息（攀上 101），
// 再到大腦的害怕警報站：深呼吸、一點一點練習、在腦中預演，分清楚「風險」和「後果」（害怕警報站）。純函式，可以用 node 測，畫面在 climb101.js。
(function (root) {
  // ---------- 攀上 101 ----------
  // 單位是「遊戲格」和秒，不是公尺；握力、汗水都是 0–100 的遊戲數字。
  // 每一種牆：speed 爬的速度（格／秒）、drain 掛著時每秒用掉的握力、sweat 每秒多出來的汗、slip 汗超過這條線就會手滑。
  const TERRAIN = {
    wall: { speed: 1.5, drain: 3, sweat: 3, slip: 101 },     // 大凸角（L 形的凸出來的地方）：好抓
    glass: { speed: 1.1, drain: 3.5, sweat: 4.5, slip: 55 },  // 光滑玻璃：只能用指尖扣住窗框的小邊（Crimp），手一濕就滑
    corner: { speed: 1.2, drain: 6, sweat: 3, slip: 101 },    // W 形凹角：沒地方抓，用左右互推（Stemming）就變成休息的地方
    over: { speed: 1.2, drain: 4.5, sweat: 5, slip: 101 },      // 往外傾的竹節：身體會被往後拉，要把重心貼近牆
    spire: { speed: 1.3, drain: 4, sweat: 3, slip: 101 },     // 塔尖：風很大，也要貼近
    ledge: { speed: 0, drain: -35, sweat: -25, slip: 101 },   // 平台：站著休息，握力回來、汗也乾了
  };
  const CLIMB_DRAIN = 3;     // 正在往上爬，每秒多用掉的握力
  const CLIMB_SWEAT = 2;     // 正在往上爬，每秒多流的汗
  const STEM_DRAIN = -10;    // 在凹角左右撐：腳在出力，手可以休息（負的＝握力回來）
  const STEM_SPEED = 0.8;    // 左右撐的時候往上移比較慢
  const CHALK_TIME = 0.8;    // 抹一次止滑粉要幾秒（一隻手離開牆）
  const CHALK_DRAIN = 1.4;   // 抹粉的時候只剩一隻手，握力用得快一點
  const TILT_UP = 0.5, TILT_CLIMB = 0.35, TILT_LEAN = 1.6;   // 往外傾：每秒往後倒多少；在爬會更多；貼近牆會拉回來
  const sweatMul = (sweat) => 1 + sweat / 100;              // 手越濕，摩擦力越小，就要握得越用力
  const friction = (sweat) => Math.max(0, 1 - sweat / 160); // 「抓力」顯示用：汗越多越小（遊戲的設定）

  // 關卡：一段一段的牆。最後一關照台北 101：基座、8 個竹節（每節：玻璃、凹角、往外傾、平台）、塔尖。
  const seg = (glass, corner, over) => [['glass', glass], ['corner', corner], ['over', over], ['ledge', 0.6]];
  const LEVELS = [
    { id: 'base', grip: 100, sweat: 10, route: [['wall', 5], ['ledge', 0.6], ['wall', 5]] },
    { id: 'glass', grip: 100, sweat: 20, route: [['wall', 2], ['glass', 5], ['ledge', 0.6], ['glass', 5]] },
    { id: 'corner', grip: 60, sweat: 20, route: [['wall', 2], ['corner', 7], ['ledge', 0.6], ['glass', 3]] },
    { id: 'over', grip: 100, sweat: 20, route: [['wall', 2], ['over', 4], ['ledge', 0.6], ['over', 4.5]] },
    { id: 'tower', grip: 100, sweat: 10, wind: 1.8, tired: 1.6, route: [['wall', 3], ['ledge', 0.6], ...Array.from({ length: 8 }, (_, i) => seg(1.2, 1 + (i % 2) * 0.3, 1.1 + (i > 3 ? 0.2 : 0))).flat(), ['spire', 2.4]] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 把路線算成一段一段的 {type, y0, y1}。 */
  function plan(i) {
    let y = 0;
    return level(i).route.map(([type, len]) => { const p = { type, y0: y, y1: y + len }; y += len; return p; });
  }
  const PLANS = LEVELS.map((_, i) => plan(i));
  const height = (i) => PLANS[i][PLANS[i].length - 1].y1;
  /** 在高度 y 的那一段（剛好在交界時算上面那一段）。 */
  function pieceAt(i, y) { const P = PLANS[i]; for (const p of P) if (y < p.y1 - 1e-9) return p; return P[P.length - 1]; }
  /** 最後一關：把遊戲的高度換成台北 101 的樓層（基座＝1–25 樓、8 個竹節各 8 層、最上面到 101 樓、再上去是塔尖）。 */
  function floorAt(i, y) {
    const P = PLANS[i];
    if (level(i).id !== 'tower') return null;
    const ledges = P.filter((p) => p.type === 'ledge').map((p) => p.y0);
    const marks = [[0, 1], [ledges[0], 25], ...ledges.slice(1).map((ly, k) => [ly, 25 + 8 * (k + 1)]), [P[P.length - 1].y0, 89], [P[P.length - 1].y1, 101]];
    for (let k = 1; k < marks.length; k++) if (y <= marks[k][0]) { const [a, fa] = marks[k - 1], [b, fb] = marks[k]; return Math.round(fa + (fb - fa) * ((y - a) / Math.max(1e-6, b - a))); }
    return 101;
  }
  function start(i) {
    const l = level(i);
    return { y: 0, grip: l.grip, sweat: l.sweat, tilt: 0, chalk: 0, latch: false, t: 0, minGrip: l.grip, chalks: 0, moving: false, stem: false, lean: false, res: null, rests: 0 };
  }
  /** 風：最後一關越高風越大，塔尖最大（往後倒得更快）。 */
  const windAt = (i, p) => (level(i).wind || 1) * (p.type === 'spire' ? 1.3 : 1);
  const canChalk = (s, i) => { const p = pieceAt(i, s.y); return p.type !== 'over' && p.type !== 'spire' && s.chalk <= 0; };
  /** 往前算 dt 秒。input：climb（按住往上爬）、chalk（抹止滑粉，按一下）、tech（按住：凹角＝左右撐、往外傾＝貼近牆）。回傳新的狀態。 */
  function step(s, input, dt, i) {
    if (s.res) return s;
    const n = { ...s, t: s.t + dt };
    const p = pieceAt(i, s.y), T = TERRAIN[p.type];
    if (input.chalk && canChalk(s, i)) { n.chalk = CHALK_TIME; n.chalks = s.chalks + 1; }
    const chalking = n.chalk > 0;
    const onLedge = p.type === 'ledge';
    if (!input.climb) n.latch = false;
    const stem = p.type === 'corner' && !!input.tech;
    const lean = (p.type === 'over' || p.type === 'spire') && !!input.tech;
    const moving = !!input.climb && !chalking && !n.latch;
    n.moving = moving; n.stem = stem; n.lean = lean;
    // 握力
    let drain = stem ? STEM_DRAIN : T.drain;
    if (p.type === 'over' || p.type === 'spire') drain += 16 * s.tilt;   // 往後倒得越多，手越累
    if (moving && !onLedge) drain += CLIMB_DRAIN;
    if (drain > 0) drain *= sweatMul(s.sweat) * (chalking ? CHALK_DRAIN : 1) * (level(i).tired || 1);
    n.grip = Math.min(100, Math.max(0, s.grip - drain * dt));
    // 汗水
    let sw = stem ? 1 : T.sweat;
    if (moving && !onLedge) sw += CLIMB_SWEAT;
    n.sweat = Math.min(100, Math.max(0, s.sweat + sw * dt));
    if (chalking) { n.chalk = Math.max(0, n.chalk - dt); if (n.chalk <= 0) n.sweat = 0; }
    // 往後倒
    if (p.type === 'over' || p.type === 'spire') n.tilt = Math.max(0, Math.min(1, s.tilt + (lean ? -TILT_LEAN : (TILT_UP + (moving ? TILT_CLIMB : 0)) * windAt(i, p)) * dt));
    else n.tilt = Math.max(0, s.tilt - 2 * dt);
    // 往上移
    if (moving) {
      const v = onLedge ? 1.5 : stem ? STEM_SPEED : T.speed;
      const ny = Math.min(height(i), s.y + v * dt);
      // 走到下一個平台就停下來休息（要放開再按才會繼續）
      const next = PLANS[i].find((q) => q.type === 'ledge' && q.y0 > s.y + 1e-9 && q.y0 <= ny);
      if (next) { n.y = next.y0; n.latch = true; n.rests = s.rests + 1; } else n.y = ny;
    }
    n.minGrip = Math.min(s.minGrip, n.grip);
    // 結果
    const q = pieceAt(i, n.y);
    if (n.y >= height(i) - 1e-9) n.res = 'top';
    else if (n.grip <= 0) n.res = 'pump';
    else if (n.tilt >= 1) n.res = 'tip';
    else if (n.sweat >= TERRAIN[q.type].slip) n.res = 'slip';
    return n;
  }
  /** 星星：爬到頂 1 顆；時間在標準以內再 1 顆；握力一直保持在 25 以上再 1 顆。 */
  const PAR = [11, 16, 16, 15, 50];
  function stars(s, i) { if (s.res !== 'top') return 0; return 1 + (s.t <= PAR[i] ? 1 : 0) + (s.minGrip >= 25 ? 1 : 0); }
  /** 隊長示範（照對的做法）：玻璃和往外傾之前先抹粉、凹角左右撐、往外傾貼近牆、在平台休息到手不酸。 */
  function autopilot(s, i) {
    const p = pieceAt(i, s.y), lv = level(i);
    const ahead = pieceAt(i, Math.min(height(i) - 0.01, s.y + 1.2)).type;
    const inp = { climb: true, chalk: false, tech: false };
    if (p.type === 'corner') inp.tech = true;
    if (p.type === 'over' || p.type === 'spire') inp.tech = true;
    if (s.chalk > 0) return { ...inp, climb: false };
    if (p.type === 'ledge') {
      if (s.latch) inp.climb = false;
      const need = lv.id === 'tower' ? 75 : 95;
      if (s.grip < need || s.sweat > 4) { inp.climb = false; if (s.sweat > 25) inp.chalk = true; }
      return inp;
    }
    if (canChalk(s, i)) {
      if (p.type === 'glass' && s.sweat > 40) inp.chalk = true;
      else if ((ahead === 'glass' || ahead === 'over' || ahead === 'spire') && p.type !== ahead && s.sweat > 20 && (p.type !== 'corner' || true)) inp.chalk = true;
      else if (p.type === 'corner' && s.sweat > 15 && s.y > p.y1 - 0.8) inp.chalk = true;
    }
    if (p.type === 'corner' && s.grip < 60) inp.climb = false;   // 在凹角左右撐，等手不酸
    return inp;
  }
  /** 從頭到尾跑一次：policy(s, i, k) 回傳 {climb, chalk, tech}。 */
  function simulate(i, policy, dt = 1 / 60, limit = 240) {
    let s = start(i), k = 0;
    while (!s.res && s.t < limit) { s = step(s, policy(s, i, k++), dt, i); }
    return s.res ? s : { ...s, res: 'timeout' };
  }

  // ---------- 害怕警報站：攀岩館（有教練和繩子） ----------
  // 警報 0–100：往上一步，杏仁核就按一下警鈴（spike）；滿了就「嚇到僵住」，教練用繩子把你慢慢放下來。
  const GYM_STEPS = 6;
  const SPIKE = [22, 30, 38, 46, 54, 60];   // 第 k 步（越高越大）的警報
  const ALARM_DECAY = 3;                    // 什麼都不做，警報每秒自己小一點
  const STAY_DECAY = 3;                     // 待在同一個高度（不急著往上），警報再多小一點（習慣了）
  const FAM_RATE = 0.22;                    // 待在第 k 步，每秒熟悉一點（暴露練習）；練習過的高度，下次警報比較小
  const BREATH_IN = 2, BREATH_OUT = 2, BREATH_DROP = 24, BREATH_MIN = 1.4;   // 深呼吸：吸 2 秒、吐 2 秒，警報小 24；吸不到 1.4 秒不算
  const VISION_CUT = 0.5;                   // 在腦中預演過下一步，那一步的警報只剩一半
  const COOL = 0.9;                         // 往上一步之後，要喘口氣 0.9 秒才能再動
  function gymStart(fam = []) {
    return { k: 0, alarm: 12, fam: Array.from({ length: GYM_STEPS + 1 }, (_, j) => fam[j] || 0), vision: false, breath: 0, out: 0, cool: 0, stay: 0, res: null, t: 0, breaths: 0, visions: 0 };
  }
  const spikeAt = (g, k) => SPIKE[k - 1] * (1 - 0.6 * (g.fam[k] || 0)) * (g.vision ? VISION_CUT : 1);
  /** 往上一步：回傳新的狀態（警報跳上去；滿了就僵住）。 */
  function gymUp(g) {
    if (g.res || g.cool > 0 || g.breath > 0 || g.out > 0 || g.k >= GYM_STEPS) return g;
    const k = g.k + 1, alarm = g.alarm + spikeAt(g, k);
    const n = { ...g, k, alarm: Math.min(100, alarm), vision: false, cool: COOL, stay: 0 };
    if (alarm >= 100) n.res = 'freeze';
    else if (k >= GYM_STEPS) n.res = 'top';
    return n;
  }
  /** dt 秒：警報慢慢變小；呼吸：breathIn 表示正在按住吸氣。 */
  function gymStep(g, dt, input = {}) {
    if (g.res) return g;
    const n = { ...g, t: g.t + dt, fam: g.fam.slice() };
    n.cool = Math.max(0, g.cool - dt);
    n.stay = g.stay + dt;
    let decay = ALARM_DECAY + (n.stay > 1 ? STAY_DECAY : 0);
    n.fam[g.k] = Math.min(1, n.fam[g.k] + FAM_RATE * dt);
    if (g.out > 0) {   // 慢慢吐氣：這段時間警報一直變小
      n.out = Math.max(0, g.out - dt);
      decay += BREATH_DROP / BREATH_OUT;
      if (n.out <= 0) n.breaths = g.breaths + 1;
    } else if (input.breathIn) n.breath = Math.min(BREATH_IN, g.breath + dt);
    else if (g.breath > 0) { n.breath = 0; if (g.breath >= BREATH_MIN) n.out = BREATH_OUT; }
    n.alarm = Math.max(0, g.alarm - decay * dt);
    return n;
  }
  const gymVision = (g) => (g.res ? g : { ...g, vision: true, visions: g.visions + 1 });
  /** 隊長示範：先預演、深呼吸讓警報小於 30 再往上。 */
  function gymAuto(g, holding) {
    if (g.out > 0) return { breathIn: false };
    if (holding) return { breathIn: g.breath < BREATH_IN };
    if (g.cool > 0) return {};
    if (!g.vision) return { vision: true };
    if (g.alarm + spikeAt(g, g.k + 1) >= 80) return { breathIn: true };
    return { up: true };
  }

  // ---------- 風險還是後果 ----------
  // cons：後果（'light' 小小的、'big' 很嚴重）；ok：最好的準備；lower：準備讓什麼變小（chance 機率、cons 後果）
  const CASES = [
    { id: 'bike', cons: 'big', ok: 0, lower: 'cons' },
    { id: 'road', cons: 'big', ok: 1, lower: 'chance' },
    { id: 'stage', cons: 'light', ok: 2, lower: 'chance' },
    { id: 'swim', cons: 'big', ok: 0, lower: 'chance' },
    { id: 'climb', cons: 'big', ok: 1, lower: 'chance' },
    { id: 'test', cons: 'light', ok: 0, lower: 'chance' },
  ];

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'rope', date: '' },            // 正式攀爬前，戴頭盔、綁安全吊帶和繩子在台北 101 外牆練習
    { id: 'brain', date: '2016' },       // 腦部掃描：看到可怕的照片，他的杏仁核反應比一般人小
    { id: 'elcap', date: '2017-06-03' }, // 不用繩子爬上酋長岩，大約 3 小時 56 分
    { id: 'taipei', date: '2026-01-25' },// 不用繩子攀上台北 101，Netflix 直播，大約一個半小時
  ];

  const api = { TERRAIN, CLIMB_DRAIN, CLIMB_SWEAT, STEM_DRAIN, STEM_SPEED, CHALK_TIME, CHALK_DRAIN, TILT_UP, TILT_CLIMB, TILT_LEAN, sweatMul, friction, LEVELS, PLANS, PAR, level, plan, height, windAt, pieceAt, floorAt, start, canChalk, step, stars, autopilot, simulate,
    GYM_STEPS, SPIKE, ALARM_DECAY, STAY_DECAY, FAM_RATE, BREATH_IN, BREATH_OUT, BREATH_DROP, BREATH_MIN, VISION_CUT, COOL, gymStart, spikeAt, gymUp, gymStep, gymVision, gymAuto, CASES, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Climb101Model = api;
})(typeof window !== 'undefined' ? window : globalThis);
