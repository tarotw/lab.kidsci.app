'use strict';
// 簡單機械大力士的規則和數字：工地四關（槓桿、斜坡、腳踏車齒輪、阿基米德的滑輪），
// 和「力的偵探」三個案子（冰上丟球的反作用力、雪鞋的壓力、磨刀的壓力）。純函式，可以用 node 測，畫面在 machinist.js。
(function (root) {
  // ---------- 大力士工地 ----------
  // 單位：重量和力都用「公斤」（其實是公斤重），距離用公尺，時間用秒。數字是遊戲的設定，只保留
  // 「要出的力 = 重量 ÷ 倍數」「手要走的路 = 東西移動的路 × 倍數」這兩條規則（沒有摩擦力的理想機械）。
  const FMAX = 30;           // 你最多出 30 公斤的力（遊戲設定）
  const STRAIN_MAX = 1.6;    // 用力用到超過力氣，撐 1.6 秒就累趴
  const CREAK_MAX = 0.5;     // 繩子拉太緊，0.5 秒就斷
  const LEVELS = [
    // 槓桿：木板 3 公尺，支點（圓木）高 0.25 公尺；a 是支點到石頭那一端的距離（阻力臂）
    { id: 'lever', kind: 'lever', W: 120, lift: 0.2, plank: 3, H: 0.25, min: 0.35, max: 1.5, step: 0.05, start: 1.2, hand: 0.35, T: 0, par: 8 },
    // 斜坡：卡車車斗高 1 公尺；L 是斜坡（木板）的長度。放手的話箱子會滑下去
    { id: 'ramp', kind: 'ramp', W: 150, lift: 1, min: 1.5, max: 11, step: 0.25, start: 2.5, hand: 0.6, T: 14, par: 12, back: 2.5 },
    // 腳踏車：五段變速，要在 T 秒內騎到終點
    { id: 'bike', kind: 'bike', T: 32, par: 27, start: 3 },
    // 阿基米德拉大船：n 是滑輪組裡撐著船的繩子段數；繩子每段最多撐 rope 公斤
    { id: 'ship', kind: 'pulley', W: 240, lift: 2, min: 1, max: 20, step: 1, start: 2, hand: 1.6, T: 22, par: 19, rope: 20 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const round = (v, k = 1000) => Math.round(v * k) / k;
  const clampSet = (lv, v) => round(Math.min(lv.max, Math.max(lv.min, Math.round(v / lv.step) * lv.step)));

  /** 倍數（機械利益）：槓桿 = 施力臂 ÷ 阻力臂；斜坡 = 斜坡長 ÷ 高；滑輪組 = 繩子段數 */
  function ma(lv, set) {
    if (lv.kind === 'lever') return (lv.plank - set) / set;
    if (lv.kind === 'ramp') return set / lv.lift;
    if (lv.kind === 'pulley') return set;
    throw new RangeError('kind');
  }
  /** 要出的力（公斤） */
  const effort = (lv, set) => lv.W / ma(lv, set);
  /** 東西要移動的距離：槓桿是石頭抬高多少、斜坡是箱子沿著斜坡走多遠、滑輪是船被拉多遠 */
  const loadDist = (lv, set) => (lv.kind === 'ramp' ? set : lv.lift);
  /** 手要走的距離 = 東西升高（或移動）的距離 × 倍數 */
  const handDist = (lv, set) => (lv.kind === 'ramp' ? set : lv.lift * ma(lv, set));
  /** 一直用力，要幾秒做完 */
  const pushTime = (lv, set) => handDist(lv, set) / lv.hand;
  /** 這個設定行不行：heavy 太重、snap 繩子斷、slow 來不及（不算設定機器花掉的時間）、ok */
  function verdict(lv, set) {
    const F = effort(lv, set);
    if (lv.rope && Math.min(F, FMAX) > lv.rope) return 'snap';
    if (F > FMAX + 1e-9) return 'heavy';
    if (lv.T && pushTime(lv, set) > lv.T) return 'slow';
    return 'ok';
  }
  /** 行得通的設定範圍 [最小, 最大] */
  function okRange(lv) {
    const ok = [];
    for (let v = lv.min; v <= lv.max + 1e-9; v += lv.step) { const s = round(v); if (verdict(lv, s) === 'ok') ok.push(s); }
    return ok.length ? [ok[0], ok[ok.length - 1]] : null;
  }
  /** 隊長示範用的設定：行得通的範圍裡，最省時間又不會太勉強的那一個 */
  function bestSet(lv) {
    const r = okRange(lv); if (!r) return lv.start;
    if (lv.kind === 'lever') return r[1] - lv.step * 2 >= r[0] ? round(r[1] - lv.step * 2) : r[1];   // a 大一點 = 倍數小一點 = 比較快
    return r[0];                                                                                    // 斜坡最短、繩子段數最少
  }
  function start(i) {
    const lv = level(i);
    if (lv.kind === 'bike') return { x: 0, v: 0, g: lv.start, t: 0, strain: 0, worst: 0, pedal: false };
    return { set: lv.start, p: 0, hand: 0, t: 0, strain: 0, creak: 0, back: 0, worst: 0, push: false };
  }
  /** 東西還在起點、手也放開了，才能改機器 */
  const canAdjust = (s) => s.p <= 1e-6 && !s.push;
  /** 往前算 dt 秒。input.push 按住用力。回傳 [新狀態, 結果]，結果是 null、ok、heavy、slow、snap。 */
  function step(s, input, dt, lv) {
    if (lv.kind === 'bike') return stepBike(s, input, dt, lv);
    const n = { ...s, t: s.t + dt, push: !!input.push };
    const F = effort(lv, s.set);
    if (n.push) {
      n.back = 0;
      if (lv.rope && Math.min(F, FMAX) > lv.rope) {           // 繩子先撐不住
        n.creak = s.creak + dt; n.worst = Math.max(s.worst, 1);
        if (n.creak >= CREAK_MAX) return [n, 'snap'];
      } else if (F > FMAX + 1e-9) {                            // 力氣不夠，推不動
        n.strain = s.strain + dt; n.worst = Math.max(s.worst, 1);
        if (n.strain >= STRAIN_MAX) return [n, 'heavy'];
      } else {
        n.strain = Math.max(0, s.strain - dt * 2); n.creak = Math.max(0, s.creak - dt * 2);
        const H = handDist(lv, s.set);
        n.p = Math.min(1, s.p + (lv.hand * dt) / H);
        n.hand = s.hand + lv.hand * dt;
      }
    } else {
      n.strain = Math.max(0, s.strain - dt * 2); n.creak = Math.max(0, s.creak - dt * 2);
      if (lv.kind === 'lever' && s.p > 0) n.p = Math.max(0, s.p - dt * 1.8);   // 放手，石頭壓回去
      if (lv.kind === 'ramp' && s.p > 0) {                                     // 放手，箱子沿著斜坡滑下去
        n.back = s.back + (lv.back * lv.lift / s.set) * dt;
        n.p = Math.max(0, s.p - (n.back * dt) / s.set);
        if (n.p === 0) n.back = 0;
      }
    }
    if (n.p >= 1) return [n, 'ok'];
    if (lv.T && n.t >= lv.T) return [n, 'slow'];
    return [n, null];
  }
  /** 改機器的設定（只有東西在起點才能改） */
  function adjust(s, lv, dir) {
    if (!canAdjust(s)) return s;
    return { ...s, set: clampSet(lv, s.set + dir * lv.step) };
  }
  function setTo(s, lv, v) { return canAdjust(s) ? { ...s, set: clampSet(lv, v) } : s; }
  /** 星星：過關 1 顆；從來沒有用力過頭（沒累到、繩子沒吱吱叫）再 1 顆；時間在 par 以內再 1 顆 */
  const stars = (lv, s) => 1 + (s.worst ? 0 : 1) + (s.t <= lv.par ? 1 : 0);

  // ---------- 腳踏車爬坡（齒輪） ----------
  // 檔位 g = 1（最輕）到 5（最重）。踩一圈走的路和要出的力都跟 g 成正比：
  // 速度 = 1.6 × g（公尺／秒）；踏板要出的力 = 坡的阻力 × g。平路阻力 4、緩坡 8、陡坡 13（遊戲設定）。
  const BIKE = {
    L: 132, gears: 5, speed: 1.6,
    segs: [[0, 30, 'flat'], [30, 54, 'steep'], [54, 78, 'flat'], [78, 102, 'gentle'], [102, 140, 'flat']],
    R: { flat: 4, gentle: 8, steep: 13 },
    rise: { flat: 0, gentle: 0.08, steep: 0.16 },   // 畫面上坡有多陡（每走 1 公尺升高多少）
  };
  const terrain = (x) => { for (const [a, b, k] of BIKE.segs) if (x < b) return x < a ? 'flat' : k; return 'flat'; };
  const resist = (x) => BIKE.R[terrain(x)];
  const pedalForce = (g, x) => resist(x) * g;
  const bikeSpeed = (g) => BIKE.speed * g;
  /** 路的高度（畫畫用）：把每一段的坡度加起來 */
  function heightAt(x) {
    let h = 0;
    for (const [a, b, k] of BIKE.segs) { if (x <= a) break; h += (Math.min(x, b) - a) * BIKE.rise[k]; }
    return h;
  }
  function stepBike(s, input, dt, lv) {
    const n = { ...s, t: s.t + dt, pedal: !!input.pedal };
    const R = resist(s.x), F = R * s.g, uphill = R > BIKE.R.flat;
    if (n.pedal && F <= FMAX) {
      const target = bikeSpeed(s.g), dv = target - s.v;
      n.v = s.v + Math.max(-6 * dt, Math.min(3 * dt, dv));
      n.strain = Math.max(0, s.strain - dt * 2);
    } else {
      if (n.pedal) { n.strain = s.strain + dt; n.worst = 1; if (n.strain >= STRAIN_MAX) return [n, 'heavy']; }
      else n.strain = Math.max(0, s.strain - dt * 2);
      if (uphill) n.v = Math.max(-2.5, s.v - (n.pedal ? 1.4 : (R - 4) * 0.25) * dt);   // 上坡：沒力就慢下來，甚至往後滑
      else n.v = s.v > 0 ? Math.max(0, s.v - 0.5 * dt) : Math.min(0, s.v + 1.5 * dt);  // 平路：滑行慢慢停
    }
    n.x = Math.max(0, s.x + n.v * dt);
    if (n.x === 0 && n.v < 0) n.v = 0;
    if (n.x >= BIKE.L) return [n, 'ok'];
    if (n.t >= lv.T) return [n, 'slow'];
    return [n, null];
  }
  const shift = (s, dir) => ({ ...s, g: Math.min(BIKE.gears, Math.max(1, s.g + dir)) });
  /** 隊長示範：看前面 3 公尺的坡，挑踩得動（留一點力氣）的最重檔位 */
  function bikeGear(x) {
    const R = Math.max(resist(x), resist(x + 3));
    let g = 1; for (let k = 1; k <= BIKE.gears; k++) if (R * k <= FMAX * 0.95) g = k;
    return g;
  }
  /** 從頭跑一次：policy(s, lv) 回傳 {push} 或 {pedal, g}、或 {set}（只在起點用） */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i); let s = start(i);
    for (let k = 0; k < 60 * 120; k++) {
      const inp = policy(s, lv);
      if (lv.kind === 'bike') { if (inp.g) s = { ...s, g: inp.g }; }
      else if (inp.set !== undefined) s = setTo(s, lv, inp.set);
      const [n, r] = step(s, inp, dt, lv); s = n;
      if (r) return { result: r, s };
    }
    return { result: 'timeout', s };
  }
  const autopilot = (s, lv) => (lv.kind === 'bike' ? { pedal: true, g: bikeGear(s.x) } : { set: bestSet(lv), push: true });

  // ---------- 力的偵探 ----------
  // 案子 1：冰上丟球（作用力與反作用力）。冰面 10 公尺，左邊是牆；推牆或丟球，人就往反方向滑。
  const ICE = { L: 10, x0: 0.6, wallReach: 0.75, push: 1.0, dv: 0.9, mu: 0.15, balls: 4, zone: [6.6, 7.6], wallL: 0.35, wallR: 9.65, bounce: 0.4 };
  const iceStart = () => ({ x: ICE.x0, v: 0, balls: ICE.balls, t: 0, moved: false });
  /** 推牆：牆也推你，你往右滑 */
  const pushWall = (s) => (s.x <= ICE.wallReach ? { ...s, v: s.v + ICE.push, moved: true } : s);
  /** 丟球：dir = -1 球往左丟（你往右），1 球往右丟（你往左） */
  const throwBall = (s, dir) => (s.balls > 0 ? { ...s, balls: s.balls - 1, v: s.v - dir * ICE.dv, moved: true } : s);
  function stepIce(s, dt) {
    const n = { ...s, t: s.t + dt };
    const dec = ICE.mu * dt;
    n.v = Math.abs(s.v) <= dec ? 0 : s.v - Math.sign(s.v) * dec;
    n.x = s.x + n.v * dt;
    let bonk = false;
    if (n.x < ICE.wallL) { n.x = ICE.wallL; n.v = -n.v * ICE.bounce; bonk = true; }
    if (n.x > ICE.wallR) { n.x = ICE.wallR; n.v = -n.v * ICE.bounce; bonk = true; }
    return [n, bonk];
  }
  const inZone = (x) => x >= ICE.zone[0] && x <= ICE.zone[1];
  /** 停下來的時候：win 停在旗子區、stuck 沒球又離牆太遠、null 還能繼續 */
  function iceResult(s) {
    if (s.v !== 0 || !s.moved) return null;
    if (inZone(s.x)) return 'win';
    if (s.balls === 0 && s.x > ICE.wallReach) return 'stuck';
    return null;
  }
  /** 會停在哪裡（不撞牆的話） */
  const iceStop = (s) => s.x + Math.sign(s.v) * (s.v * s.v) / (2 * ICE.mu);

  // 案子 2：雪鞋（壓力 = 重量 ÷ 面積）。走路的時候常常只有一隻腳踩地，所以用一隻腳的面積算。
  const SNOW = { weight: 35000, hold: 45, steps: 10, stuck: 40, sink: 0.05 };   // 公克、每平方公分撐得住的公克數、要走幾步、陷多深（公分）會卡住、每多 1 公克多陷 0.05 公分
  const SHOES = [
    { id: 'toe', area: 20 },      // 踮腳尖
    { id: 'sneaker', area: 150 }, // 球鞋
    { id: 'boot', area: 260 },    // 雪靴
    { id: 'snowshoe', area: 1100 },// 雪鞋
  ];
  const shoe = (id) => SHOES.find((x) => x.id === id);
  const pressure = (area) => SNOW.weight / area;                           // 每平方公分幾公克
  const sinkPerStep = (area) => Math.max(0, pressure(area) - SNOW.hold) * SNOW.sink;
  /** 走 SNOW.steps 步：每一步陷得更深，超過 stuck 就卡住。回傳 {ok, steps, depth} */
  function walkSnow(area) {
    const per = sinkPerStep(area); let depth = 2;
    for (let k = 1; k <= SNOW.steps; k++) { depth += per; if (depth >= SNOW.stuck) return { ok: false, steps: k, depth: SNOW.stuck }; }
    return { ok: true, steps: SNOW.steps, depth };
  }

  // 案子 3：磨刀切紅蘿蔔（刀子是楔子；刀口越細，同樣的力壓在越小的面積上，壓力越大）
  const KNIFE = { w0: 2.0, wMin: 0.2, dw: 0.2, len: 8, F: 10, need: 15, ramp: 0.8 };   // 刀口寬（公釐）、刀口長（公分）、手最多 10 公斤、要 15 公斤／平方公分才切得斷
  const knifeArea = (w) => (w / 10) * KNIFE.len;                       // 平方公分
  const knifeP = (w, F = KNIFE.F) => F / knifeArea(w);
  const sharpen = (w) => round(Math.max(KNIFE.wMin, w - KNIFE.dw), 100);
  const cuts = (w) => knifeP(w) >= KNIFE.need;
  const strokesNeeded = () => { let w = KNIFE.w0, k = 0; while (!cuts(w) && k < 50) { w = sharpen(w); k++; } return k; };

  // ---------- 紀錄卡 ----------
  const RECORDS = ['fail', 'lever', 'ramp', 'gear', 'ship', 'newton', 'snow', 'wedge'];

  const api = { FMAX, STRAIN_MAX, CREAK_MAX, LEVELS, level, ma, effort, loadDist, handDist, pushTime, verdict, okRange, bestSet, start, canAdjust, step, adjust, setTo, stars, clampSet,
    BIKE, terrain, resist, pedalForce, bikeSpeed, heightAt, shift, bikeGear, simulate, autopilot,
    ICE, iceStart, pushWall, throwBall, stepIce, inZone, iceResult, iceStop,
    SNOW, SHOES, shoe, pressure, sinkPerStep, walkSnow,
    KNIFE, knifeArea, knifeP, sharpen, cuts, strokesNeeded, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MachinistModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
