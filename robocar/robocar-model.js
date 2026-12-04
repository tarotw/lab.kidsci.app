'use strict';
// 自駕車大腦的規則和數字：戴上三種「眼鏡」（攝影機、雷達、光達）看路，煞車、換車道、停讓行人（當自駕車的大腦），
// 再讓紅綠燈和車子講話，排出一路綠燈的「綠波」（綠波大挑戰）。純函式，可以用 node 測，畫面在 robocar.js。
(function (root) {
  // ---------- 當自駕車的大腦 ----------
  // 單位是公尺和秒，但都是遊戲的設定（簡化過），不是真的車子的數字。
  const CRUISE = 14;        // 平常的速度：每秒 14 公尺，大約時速 50 公里
  const ACC = 2.4;          // 放開煞車後，自己慢慢加速
  const BRAKE = 7.5;        // 按住煞車：每秒少 7.5 公尺的速度
  const LANE_X = [-1.75, 1.75];   // 左車道、右車道的中心（車道寬 3.5 公尺）
  const LANE_SPEED = 3.5 / 0.9;   // 換一次車道大約 0.9 秒
  const CAR_LEN = 4.6, CAR_HW = 0.9;
  const RANGE = 100;        // 畫面最遠畫到 100 公尺
  const EARLY = 25;         // ★ 早早看見：在 25 公尺外就從「眼鏡」裡看到
  const SAFE_GAP = 5;       // ★ 穩穩開：停下來的時候離危險 5 公尺以上
  const PHANTOM_T = 0.6;    // 沒有理由卻一直煞車超過 0.6 秒，後面的車會撞上來（幽靈煞車）
  const STUCK_T = 3.5;      // 沒有理由卻停在路上超過 3.5 秒，後面一直按喇叭
  const VIEWS = ['cam', 'radar', 'lidar'];

  // 每種天氣下，每副眼鏡看得多遠（公尺）。camLit：會發光的東西（紅綠燈、車燈）攝影機看得比較遠。
  // lidarNoise：雨滴、霧滴讓光達多出很多假點點。全部都是遊戲的設定。
  const ENV = {
    day: { cam: 100, camLit: 100, lidar: 85, noise: 0, sky: 'day' },
    night: { cam: 26, camLit: 100, lidar: 85, noise: 0, sky: 'night' },
    fog: { cam: 20, camLit: 34, lidar: 22, noise: 0.45, sky: 'fog' },
    rain: { cam: 55, camLit: 80, lidar: 40, noise: 0.9, sky: 'rain' },
    nightrain: { cam: 22, camLit: 70, lidar: 40, noise: 0.9, sky: 'nightrain' },
    tunnel: { cam: 70, camLit: 100, lidar: 85, noise: 0, sky: 'tunnel' },
    glare: { cam: 5, camLit: 5, lidar: 85, noise: 0, sky: 'glare' },
  };
  // 雷達看得到「硬硬的、會反射電波」的東西；人、小動物、球反射得少，比較近才看得到。塑膠袋和影子看不到。
  const RADAR_RANGE = { light: 100, stalled: 100, slow: 100, traffic: 100, ltruck: 100, cones: 45, walker: 60, kid: 50, ducks: 20, ball: 18 };
  const LIT = { light: 1, traffic: 1, ltruck: 1, slow: 1 };
  const BOX = { stalled: 1, cones: 1, slow: 1, traffic: 1, ltruck: 1 };   // 佔住一個車道的東西
  const CROSS = { walker: 1, kid: 1, ducks: 1 };                          // 會過馬路的
  const FAKE = { shadow: 1, bag: 1, ltruck: 1 };                           // 攝影機的 AI 會誤會成危險的東西
  const SIZE = { stalled: [4.5, 0.9], truck: [8, 1.2], cones: [3.5, 0.8], slow: [4.5, 0.9], traffic: [4.5, 0.9], ltruck: [8, 1.2], shadow: [5, 1.4] };

  const LEVELS = [
    { id: 'sunny', env: 'day', len: 300, best: 'cam', objs: [
      { k: 'light', s: 90, trig: 50, red: 4.2 },
      { k: 'walker', s: 170, side: -1, v: 1.5 },
      { k: 'stalled', s: 240, lane: 1, lit: 1 },
    ] },
    { id: 'night', env: 'night', len: 320, best: 'lidar', objs: [
      { k: 'light', s: 85, trig: 50, red: 4.2 },
      { k: 'walker', s: 165, side: -1, v: 1.5, dark: 1 },
      { k: 'cones', s: 255, lane: 1 },
    ] },
    { id: 'fog', env: 'fog', len: 380, best: 'radar', objs: [
      { k: 'slow', s: 72, lane: 1, v: 4 },
      { k: 'stalled', s: 200, lane: 0, truck: 1 },
      { k: 'walker', s: 280, side: -1, v: 1.5 },
      { k: 'light', s: 345, trig: 50, red: 4.2 },
    ] },
    { id: 'rain', env: 'rain', len: 400, best: 'cam', objs: [
      { k: 'ltruck', s: 34, lane: 0, v: 9.5 },
      { k: 'bag', s: 175, x: 1.4 },
      { k: 'ball', s: 255, side: 1, trig: 44, v: 4 },
      { k: 'kid', s: 255, side: 1, v: 1.8 },
      { k: 'ducks', s: 345, side: -1, v: 1.0 },
    ] },
    { id: 'exam', env: 'day', len: 410, best: 'cam', zones: [
      { s0: 70, s1: 150, env: 'tunnel' }, { s0: 150, s1: 176, env: 'glare' }, { s0: 205, s1: 300, env: 'fog' }, { s0: 300, s1: 9999, env: 'nightrain' },
    ], objs: [
      { k: 'shadow', s: 48, lane: 1 },
      { k: 'cones', s: 122, lane: 1 },
      { k: 'stalled', s: 182, lane: 0 },
      { k: 'walker', s: 245, side: -1, v: 1.5 },
      { k: 'light', s: 290, trig: 50, red: 4.2 },
      { k: 'ball', s: 352, side: 1, trig: 44, v: 4 },
      { k: 'kid', s: 352, side: 1, v: 1.8 },
    ] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 車子在路上第 S 公尺時的天氣 */
  function envAt(lv, S) { for (const z of lv.zones || []) if (S >= z.s0 && S < z.s1) return z.env; return lv.env; }

  function start(i) {
    const lv = level(i);
    const objs = lv.objs.map((o, id) => {
      const b = { ...o, id, p: o.s, x: 0, go: false, t0: 0, done: false, st: 'g', timer: 0, hidden: false, seen: false, warned: false };
      if (o.k === 'light') b.x = 4.2;
      if (BOX[o.k] || o.k === 'shadow') b.x = LANE_X[o.lane];
      if (CROSS[o.k] || o.k === 'ball') b.x = b.x0 = o.side * (o.k === 'ducks' ? 4.2 : o.k === 'walker' ? 4.0 : 4.4);
      if (o.k === 'kid' || o.k === 'ball') b.hidden = true;   // 躲在停著的車子後面，跑出來之前誰也看不到
      if (o.k === 'bag') b.x = o.x;
      return b;
    });
    return { t: 0, S: 0, v: CRUISE, lane: 1, x: LANE_X[1], objs, fail: null, done: false, brake: false, pt: 0, stuckT: 0, minGap: Infinity };
  }
  const len = (o) => (o.k === 'stalled' && o.truck ? SIZE.truck : SIZE[o.k] || [0.8, 0.4]);
  const halfW = (o) => (o.k === 'ducks' ? 0.9 : o.k === 'kid' || o.k === 'walker' ? 0.35 : o.k === 'ball' ? 0.2 : len(o)[1]);

  /** 這副眼鏡看不看得到這個東西：full＝看得到顏色和是什麼（攝影機）、shape＝看得到形狀（光達）、blob＝只看得到一團和速度（雷達）、null＝看不到 */
  function vis(view, o, d, env) {
    if (o.hidden || o.done || d < -8 || d > RANGE) return null;
    const E = ENV[env];
    if (view === 'cam') return d <= ((LIT[o.k] || o.lit) ? E.camLit : E.cam) ? 'full' : null;
    if (view === 'radar') return d <= (RADAR_RANGE[o.k] || 0) ? 'blob' : null;
    if (o.k === 'shadow') return null;   // 影子是平的，光達的雷射打到的還是平平的路
    return d <= E.lidar ? 'shape' : null;
  }
  /** 攝影機的 AI 會把它當成危險嗎（影子、塑膠袋、載著紅綠燈的卡車） */
  const camFlag = (o) => !!FAKE[o.k];

  /** 現在有哪些「該慢下來」的真正理由。回傳 [{o, d, stop}]，stop 是要停在多遠的地方 */
  function reasons(s) {
    const out = [];
    for (const o of s.objs) {
      if (o.done) continue;
      const d = o.p - s.S;
      if (o.k === 'light') { if (o.st !== 'g' && d > -0.5 && d < 55) out.push({ o, d, stop: d - 1.2 }); continue; }
      if (CROSS[o.k]) {
        if (!o.go || o.hidden || d < -1 || d > 50) continue;
        const dir = -Math.sign(o.side), rel = (s.x - o.x) * dir;   // rel > 0：還沒走到我的車道
        if (Math.abs(s.x - o.x) < 1.9 || (rel > 0 && Math.abs(o.x) < 6)) out.push({ o, d, stop: d - 6 });
        continue;
      }
      if (o.k === 'ball') { if (o.go && !o.hidden && Math.abs(o.x) < 4 && d > 0 && d < 50) out.push({ o, d, stop: d + 2, soft: true }); continue; }
      if (BOX[o.k] && o.k !== 'ltruck' || (o.k === 'ltruck' && Math.abs(s.x - o.x) < 1.6)) {
        if (Math.abs(s.x - o.x) < 1.8 && d > -1 && d < 45) { const vo = o.v || 0; if (s.v > vo - 0.5 || d < 10) out.push({ o, d, stop: d - 6 }); }
      }
    }
    return out;
  }
  /** 往前算 dt 秒。input：brake（按住煞車）、lane（0 左、1 右）。回傳新的狀態。 */
  function step(s0, input, dt, lv) {
    if (s0.fail || s0.done) return s0;
    const s = { ...s0, t: s0.t + dt, objs: s0.objs.map((o) => ({ ...o })) };
    s.brake = !!input.brake;
    if (input.lane === 0 || input.lane === 1) s.lane = input.lane;
    // 車子
    if (s.brake) s.v = Math.max(0, s.v - BRAKE * dt); else if (s.v < CRUISE) s.v = Math.min(CRUISE, s.v + ACC * dt);
    const prevS = s.S;
    s.S += s.v * dt;
    const tx = LANE_X[s.lane]; s.x += Math.sign(tx - s.x) * Math.min(Math.abs(tx - s.x), LANE_SPEED * dt);
    // 路上的東西
    for (const o of s.objs) {
      if (o.v && (BOX[o.k])) o.p = o.s + o.v * s.t;
      const d = o.p - s.S;
      if (o.k === 'light') {
        if (o.st === 'g' && !o.used && d < o.trig) { o.st = 'y'; o.timer = 1.3; o.used = true; }
        else if (o.st === 'y') { o.timer -= dt; if (o.timer <= 0) { o.st = 'r'; o.timer = o.red; } }
        else if (o.st === 'r') { o.timer -= dt; if (o.timer <= 0) o.st = 'g'; }
        if (prevS < o.p - 0.2 && s.S >= o.p - 0.2 && o.st === 'r') s.fail = 'red';
      } else if (CROSS[o.k] || o.k === 'ball') {
        // 什麼時候開始過馬路：算好讓他「剛好」在車子用平常速度開到的時候走到車道中間（不煞車就會撞到）
        if (!o.go && o.k !== 'kid' && d < (o.k === 'ball' ? o.trig : Math.max(38, CRUISE * Math.abs(o.x0 - LANE_X[s.lane]) / o.v))) { o.go = true; o.t0 = s.t; o.hidden = false; o.trigD = d; }
        if (o.k === 'kid' && !o.go) {
          const b = s.objs.find((q) => q.k === 'ball' && q.s === o.s);
          // 球滾出來之後，小朋友追出來：球滾出來的時候不慢下來，小朋友就會剛好跑到車子前面
          if (b && b.go && s.t - b.t0 >= Math.max(0.4, b.trigD / CRUISE - Math.abs(o.x0 - LANE_X[s.lane]) / o.v)) { o.go = true; o.hidden = false; o.t0 = s.t; }
        }
        if (o.go && !o.done) {
          o.x -= Math.sign(o.side) * o.v * dt;
          if (Math.abs(o.x) > 6 && Math.sign(o.x) === -Math.sign(o.side)) o.done = true;
        }
      }
      // 撞到了嗎
      if (o.done || o.hidden || o.k === 'light' || o.k === 'shadow' || o.k === 'bag' || o.k === 'ball') continue;
      const L = CROSS[o.k] ? 0.5 : len(o)[0];
      const front = CROSS[o.k] ? o.p + 0.4 : o.p + L, back = CROSS[o.k] ? o.p - 0.4 : o.p;
      if (s.S > back && s.S - CAR_LEN < front && Math.abs(s.x - o.x) < CAR_HW + halfW(o)) { s.fail = CROSS[o.k] ? (o.k === 'ducks' ? 'ducks' : 'person') : 'crash'; s.hit = o.id; }
    }
    if (s.fail) return s;
    // 有沒有理由煞車：沒有理由一直煞車＝幽靈煞車；沒有理由一直停著＝塞車
    const rs = reasons(s);
    // ★ 穩穩開：為了人或擋路的東西停下來時，離它多遠（紅綠燈停在停止線前面就好，不算）
    for (const r of rs) if (!r.soft && r.o.k !== 'light' && (s.v < 0.5 || r.d < 3.5)) s.minGap = Math.min(s.minGap, Math.max(0, r.d));
    const why = rs.length > 0;
    if (s.brake && s.v > 4 && !why) { s.pt += dt; if (s.pt > PHANTOM_T) s.fail = 'phantom'; } else if (!s.brake || why) s.pt = 0;
    if (s.v < 1 && !why) { s.stuckT += dt; if (s.stuckT > STUCK_T) s.fail = 'stuck'; } else s.stuckT = 0;
    if (!s.fail && s.S >= lv.len) s.done = true;
    return s;
  }
  /** 星星：★ 到終點、★ 每個真正的危險都在 25 公尺外就看見了、★ 停下來時離危險 5 公尺以上 */
  function stars(s) {
    if (!s.done) return 0;
    const real = s.objs.filter((o) => !FAKE[o.k] && o.k !== 'ball' && o.k !== 'kid');
    return 1 + (real.every((o) => o.seen) ? 1 : 0) + (s.minGap >= SAFE_GAP ? 1 : 0);
  }
  /** 現在戴的眼鏡，有沒有讓危險「早早被看見」（畫面也用這個來記錄 ★） */
  function markSeen(s, view, lv) {
    const env = envAt(lv, s.S);
    for (const o of s.objs) {
      if (o.seen) continue;
      const d = o.p - s.S, v = vis(view, o, d, env);
      if (!v) continue;
      if (o.k === 'light' ? v === 'full' && d >= EARLY : d >= EARLY) o.seen = true;
      else if (d < EARLY && (o.k === 'kid')) o.seen = true;
    }
  }
  /** 這個地方最適合哪副眼鏡（隊長示範、提示用） */
  function bestView(s, lv) {
    const env = envAt(lv, s.S), E = ENV[env];
    const lt = s.objs.find((o) => o.k === 'light' && !o.done && o.p - s.S > -2 && o.p - s.S < 60);
    if (lt && lt.p - s.S <= E.camLit) return 'cam';
    if (env === 'fog') return 'radar';
    if (env === 'night' || env === 'glare' || env === 'nightrain') return 'lidar';
    // 攝影機的 AI 說「前面有東西？」的時候，戴上光達看看是真是假
    const fake = s.objs.find((o) => FAKE[o.k] && o.p - s.S > -2 && o.p - s.S < 45 && (o.k !== 'ltruck' || o.p - s.S > 0));
    if (fake) return 'lidar';
    return 'cam';
  }
  /** 另一個車道現在能不能換過去 */
  function laneClear(s, lane, look = 34) {
    const x = LANE_X[lane];
    return !s.objs.some((o) => BOX[o.k] && !o.done && Math.abs(o.x - x) < 1.2 && o.p + len(o)[0] > s.S - CAR_LEN - 6 && o.p < s.S + look);
  }
  /** 隊長示範：知道路上每一樣東西（真正的自駕車要靠感測器才知道），提早慢下來、換車道、選對眼鏡 */
  function autopilot(s, lv) {
    let brake = false, lane = s.lane;
    const blocked = s.objs.find((o) => BOX[o.k] && o.k !== 'ltruck' && !o.done && Math.abs(o.x - LANE_X[s.lane]) < 1.2 && o.p - s.S > 0 && o.p - s.S < 48 && (o.v || 0) < s.v);
    if (blocked && laneClear(s, 1 - s.lane, blocked.p - s.S + 14)) lane = 1 - s.lane;
    for (const r of reasons(s)) {
      if (lane !== s.lane && BOX[r.o.k]) continue;
      if (r.soft) { if (s.v > 6) brake = true; continue; }
      const room = Math.max(0.05, r.stop);
      if (s.v * s.v / (2 * room) > BRAKE * 0.5 || r.stop < 1) brake = true;
    }
    return { brake, lane, view: bestView(s, lv) };
  }
  /** 從頭到尾跑一次：policy(s, lv, view, mem) 回傳 {brake, lane, view} */
  function simulate(i, policy, dt = 1 / 60, mem = {}) {
    const lv = level(i);
    let s = start(i), view = 'cam';
    for (let k = 0; k < 60 * 180; k++) {
      const inp = policy(s, lv, view, mem);
      if (inp.view) view = inp.view;
      s = step(s, inp, dt, lv);
      markSeen(s, view, lv);
      if (s.fail || s.done) return { result: s.fail || 'ok', s, stars: stars(s), t: s.t };
    }
    return { result: 'timeout', s, stars: 0, t: s.t };
  }

  // ---------- 綠波大挑戰 ----------
  // 一條大馬路上有四個紅綠燈。單位是公尺和秒，都是遊戲的設定。
  const W_LIGHTS = [110, 230, 300, 430], W_END = 520;
  const ROUNDS = [
    { id: 'convoy', n: 3, v: 15, gap: 24, green: 6.5 },
    { id: 'ambulance', n: 1, v: 20, gap: 0, green: 3.5, v2x: true },
  ];
  const W_DEC = 6, W_ACC = 3, W_YELLOW = 1, W_COOL = 1.2;
  function wStart(r) {
    const R = ROUNDS[r];
    return { t: 0, cars: Array.from({ length: R.n }, (_, i) => ({ x: -10 - i * R.gap, v: R.v, stops: 0, stopped: {} })), lights: W_LIGHTS.map((x) => ({ x, st: 'r', timer: 0, used: false, passed: false })), stops: 0, waste: 0, taps: 0, done: false };
  }
  /** 點一下紅綠燈：大馬路這邊變綠燈 green 秒（十字路口的車就要等） */
  function wTap(w, i, r) {
    const L = w.lights[i];
    if (!L || L.st !== 'r' || L.timer > 0) return false;
    L.st = 'g'; L.timer = ROUNDS[r].green; L.passed = false; w.taps++;
    return true;
  }
  /** 預計幾秒後第一台還沒過的車會開到這個燈（V2X：車子告訴紅綠燈「我幾秒後到」） */
  function wEta(w, i, r) {
    const L = w.lights[i], R = ROUNDS[r];
    const c = w.cars.find((q) => q.x < L.x + 0.5);
    if (!c) return null;
    return (L.x - c.x) / Math.max(1, R.v);
  }
  function wStep(w0, dt, r) {
    const R = ROUNDS[r];
    const w = { ...w0, t: w0.t + dt, cars: w0.cars.map((c) => ({ ...c, stopped: { ...c.stopped } })), lights: w0.lights.map((L) => ({ ...L })) };
    // 沒人點的時候，車子在紅燈前等太久（5 秒），紅綠燈照平常的時間自己變綠燈
    w.lights.forEach((L) => {
      const waiting = L.st === 'r' && w.cars.some((c) => c.v < 0.5 && L.x - c.x > 0 && L.x - c.x < 12);
      L.wait = waiting ? (L.wait || 0) + dt : 0;
      if (L.wait > 5) { L.st = 'g'; L.timer = ROUNDS[r].green; L.passed = false; L.wait = 0; L.self = true; }
    });
    for (const L of w.lights) {
      if (L.st === 'g') { L.timer -= dt; if (L.timer <= 0) { L.st = 'y'; L.timer = W_YELLOW; if (!L.passed) w.waste++; } }
      else if (L.st === 'y') { L.timer -= dt; if (L.timer <= 0) { L.st = 'r'; L.timer = W_COOL; } }
      else if (L.timer > 0) L.timer = Math.max(0, L.timer - dt);
    }
    w.cars.forEach((c, i) => {
      let want = R.v, hard = false;
      for (let k = 0; k < w.lights.length; k++) {
        const L = w.lights[k], dl = L.x - 1 - c.x;
        if (dl < -0.5) continue;
        if (L.st === 'g' || (L.st === 'y' && dl < 7)) break;
        if (dl < c.v * c.v / (2 * W_DEC) + 3) { want = 0; hard = dl < 1.5; }
        if (c.v < 0.8 && dl < 12 && !c.stopped[k]) { c.stopped[k] = true; c.stops++; w.stops++; }
        break;
      }
      const ahead = w.cars[i - 1];
      if (ahead && ahead.x - c.x < 9) want = Math.min(want, Math.max(0, ahead.v - 1));
      if (c.v > want) c.v = Math.max(want, c.v - W_DEC * dt); else c.v = Math.min(want, c.v + W_ACC * dt);
      if (hard) c.v = 0;
      const before = c.x; c.x += c.v * dt;
      w.lights.forEach((L) => { if (before < L.x && c.x >= L.x && L.st !== 'r') L.passed = true; });
    });
    if (w.cars.every((c) => c.x > W_END)) w.done = true;
    return w;
  }
  /** 跑一次：tapper(w) 回傳要點的燈的編號（或 -1） */
  function wSimulate(r, tapper, dt = 1 / 60) {
    let w = wStart(r);
    for (let k = 0; k < 60 * 120 && !w.done; k++) {
      const i = tapper(w, r);
      if (i >= 0) wTap(w, i, r);
      w = wStep(w, dt, r);
    }
    return w;
  }
  /** 示範：車子還有 2.2 秒到的時候點 */
  const wAuto = (w, r) => w.lights.findIndex((L, i) => L.st === 'r' && L.timer <= 0 && (() => { const e = wEta(w, i, r); return e !== null && e <= 2.2 && e > 0; })());

  // 自動綠波：四個燈每個相距 120 公尺，每個燈比前一個晚 delay 秒變綠
  const AUTO = { lights: [100, 220, 340, 460], end: 540, green: 8, cycle: 24, n: 3, gap: 22 };
  const autoFirst = (v) => AUTO.lights[0] / v - 2.5;   // 第一個燈在車隊到之前 2.5 秒變綠
  /** 自動模式下，第 i 個燈在時間 t 是不是綠燈 */
  function autoGreen(i, t, delay, v) {
    const t0 = autoFirst(v) + i * delay, k = (t - t0) % AUTO.cycle;
    return t >= t0 - 1e-9 && (k + AUTO.cycle) % AUTO.cycle < AUTO.green;
  }
  /** 自動綠波：開始、往前算 dt 秒（車子遇到紅燈會停下來，停一次記一次） */
  function autoStart(delay, v) { return { delay, v, t: 0, stops: 0, done: false, cars: Array.from({ length: AUTO.n }, (_, i) => ({ x: -i * AUTO.gap, v, stopped: {} })) }; }
  function autoStep(a0, dt) {
    const a = { ...a0, t: a0.t + dt, cars: a0.cars.map((c) => ({ ...c, stopped: { ...c.stopped } })) };
    a.cars.forEach((c, i) => {
      let want = a.v;
      for (let j = 0; j < AUTO.lights.length; j++) {
        const dl = AUTO.lights[j] - 1 - c.x;
        if (dl < -0.5) continue;
        if (!autoGreen(j, a0.t, a.delay, a.v) && dl < c.v * c.v / (2 * W_DEC) + 3) { want = 0; if (c.v < 0.8 && !c.stopped[j]) { c.stopped[j] = true; a.stops++; } }
        break;
      }
      const ahead = a.cars[i - 1]; if (ahead && ahead.x - c.x < 9) want = Math.min(want, ahead.v);
      c.v = c.v > want ? Math.max(want, c.v - W_DEC * dt) : Math.min(want, c.v + W_ACC * dt);
      c.x += c.v * dt;
    });
    if (a.cars.every((c) => c.x > AUTO.end)) a.done = true;
    return a;
  }
  /** 跑一次自動綠波，回傳車子一共停了幾次 */
  function autoRun(delay, v, dt = 1 / 60) {
    let a = autoStart(delay, v);
    for (let k = 0; k < 60 * 200 && !a.done; k++) a = autoStep(a, dt);
    return a;
  }
  /** 綠波的祕密：每個燈要晚「距離 ÷ 車速」秒 */
  const waveDelay = (dist, v) => dist / v;

  // ---------- 紀錄卡 ----------
  const RECORDS = ['cam', 'lidar', 'radar', 'tail', 'exam', 'oops', 'wave', 'v2x'];

  const api = { CRUISE, ACC, BRAKE, LANE_X, LANE_SPEED, CAR_LEN, CAR_HW, RANGE, EARLY, SAFE_GAP, PHANTOM_T, STUCK_T, VIEWS, ENV, RADAR_RANGE, LIT, BOX, CROSS, FAKE, LEVELS, level, envAt, start, len, halfW, vis, camFlag, reasons, step, stars, markSeen, bestView, laneClear, autopilot, simulate,
    W_LIGHTS, W_END, ROUNDS, W_YELLOW, wStart, wTap, wEta, wStep, wSimulate, wAuto, AUTO, autoFirst, autoGreen, autoStart, autoStep, autoRun, AUTO_Q: [{ v: 12, choices: [0, 5, 10, 15], ok: 10 }, { v: 24, choices: [5, 10, 20], ok: 5 }], waveDelay, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RobocarModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
