'use strict';
// 候鳥大遷徙的規則和數字：太陽羅盤（太陽會移動，要用時間校正）、北極星（星星都繞著它轉）、地磁羅盤（陰天也能用，磁暴會亂掉）、
// 側風會把鳥吹歪、體力有限要找濕地休息、最後靠河流找到濕地；最後一關是斑尾鷸 B6 從阿拉斯加不停飛到塔斯馬尼亞。
// 第二分頁：蜜蜂搖擺舞（舞的角度＝花相對太陽的方向，搖擺的時間＝距離）。純函式，可以用 node 測，畫面在 birdnav.js。
(function (root) {
  const D2R = Math.PI / 180;
  const wrap180 = (a) => { let x = ((a + 180) % 360 + 360) % 360 - 180; if (x === -180) x = 180; return x; };
  const wrap360 = (a) => ((a % 360) + 360) % 360;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  /** 方位角（從北順時針，度）→ 地圖上的單位向量（x 東、y 北）。 */
  const dir = (bearing) => ({ x: Math.sin(bearing * D2R), y: Math.cos(bearing * D2R) });
  const bearingOf = (dx, dy) => wrap360(Math.atan2(dx, dy) / D2R);

  /** 太陽的方位角（從北順時針）：緯度 lat、太陽赤緯 decl、當地時間 hour（12 點＝正午）。標準天文公式。 */
  function sunAz(hour, lat, decl) {
    const H = (hour - 12) * 15 * D2R, p = lat * D2R, d = decl * D2R;
    const A = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(p) - Math.tan(d) * Math.cos(p));   // 從南往西量
    return wrap360(A / D2R + 180);
  }

  // ---------- 關卡 ----------
  // 單位是「遊戲格」和秒。鳥的空速 SPEED 格／秒；地圖 x 東、y 北，起點 (0,0)，目的地在南邊 (goalX, -len)。
  // sky：每一段（依旅程進度 0–1）看得到什麼：sun 太陽、night 星星（北極星；過赤道後南十字星）、cloud 陰天（只剩地磁）。
  // storm：這一段有磁暴（地磁亂掉）；gaps：陰天裡太陽偶爾露臉。hour0/hour1：這一段開始、結束時的時間（太陽或星空跟著轉）。
  const SPEED = 5, TURN = 95;   // 空速、每秒最多轉幾度
  const LEVELS = [
    { id: 'sun', len: 135, goalX: 10, W: 24, energy: 100, drain: 1.1, lat: 35, decl: -5,
      sky: [{ to: 1, kind: 'sun', hour0: 8.5, hour1: 15.5 }] },
    { id: 'star', len: 140, goalX: -10, W: 24, energy: 100, drain: 1.1, lat: 35, decl: -5,
      sky: [{ to: 1, kind: 'night', hour0: 20, hour1: 4 + 24 }], decoy: true },
    { id: 'mag', len: 150, goalX: 6, W: 22, energy: 100, drain: 1.1, lat: 35, decl: -5,
      sky: [{ to: 1, kind: 'cloud' }], wind: 'cross' },
    { id: 'storm', len: 230, goalX: -8, W: 24, energy: 72, drain: 1.6, lat: 35, decl: -5,
      sky: [{ to: 0.3, kind: 'sun', hour0: 7, hour1: 9 }, { to: 0.58, kind: 'cloud', hour0: 9, hour1: 11 }, { to: 0.86, kind: 'cloud', storm: true, gaps: true, hour0: 11, hour1: 13 }, { to: 1, kind: 'sun', hour0: 13, hour1: 14 }],
      stop: { p: 0.52, dx: 9, r: 8 }, wind: 'light' },
    { id: 'godwit', len: 380, goalX: -70, W: 30, energy: 100, drain: 0.95, decl: -10, lat0: 60, lat1: -41,
      sky: [{ to: 0.15, kind: 'sun', hour0: 9, hour1: 16 }, { to: 0.32, kind: 'night', hour0: 19, hour1: 29 }, { to: 0.47, kind: 'sun', hour0: 8, hour1: 16 },
        { to: 0.62, kind: 'cloud' }, { to: 0.78, kind: 'night', hour0: 19, hour1: 29 }, { to: 0.92, kind: 'sun', hour0: 9, hour1: 15 }, { to: 1, kind: 'sun', hour0: 15, hour1: 16.5 }],
      wind: 'pacific', storms: [[0.5, -22, 8], [0.55, -50, 9], [0.585, -34, 7], [0.6, -60, 7]], days: 11 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 航線：起點到目的地的直線。這一點在航線上的 x，和航線的方向。 */
  const routeX = (l, y) => l.goalX * clamp(-y / l.len, 0, 1);
  const routeBearing = (l) => bearingOf(l.goalX, -l.len);
  const progress = (l, y) => clamp(-y / l.len, 0, 1);
  /** 最後一關：旅程進度換成緯度（阿拉斯加 60°N → 塔斯馬尼亞 41°S）。 */
  const latAt = (l, p) => (l.lat0 !== undefined ? l.lat0 + (l.lat1 - l.lat0) * p : l.lat);
  function skyAt(l, p) {
    let a = 0;
    for (const s of l.sky) { if (p <= s.to + 1e-9) return { ...s, from: a, f: clamp((p - a) / Math.max(1e-6, s.to - a), 0, 1) }; a = s.to; }
    const s = l.sky[l.sky.length - 1]; return { ...s, from: a, f: 1 };
  }
  /** 現在幾點（休息會讓時間往前走）。 */
  function hourAt(l, p, extra = 0) { const s = skyAt(l, p); if (s.hour0 === undefined) return 12 + extra; return s.hour0 + (s.hour1 - s.hour0) * s.f + extra; }
  /** 夜空轉了幾度：星星每小時繞北極星轉 15 度。 */
  const skyRot = (hour) => hour * 15;
  /** 這時候看得到哪些線索。 */
  function cues(l, s) {
    const p = progress(l, s.y), sk = skyAt(l, p), lat = latAt(l, p), hour = hourAt(l, p, s.extraH || 0);
    const c = { kind: sk.kind, storm: !!sk.storm, sun: false, polaris: false, cross: false, mag: false, land: false, hour, lat };
    if (sk.kind === 'sun') c.sun = true;
    if (sk.kind === 'night') { if (lat > 3) c.polaris = true; else c.cross = true; }
    if (sk.kind === 'cloud' && sk.gaps) c.sun = Math.sin(s.t * 0.9) > 0.35;   // 雲縫裡太陽偶爾露臉
    if (l.id !== 'sun' && l.id !== 'star') c.mag = true;                      // 第 3 關開始用得到地磁感覺
    c.land = p > 0.8;                                                         // 快到了：看得到河流、海岸線
    c.sunAz = sunAz(hour, lat, l.decl);
    return c;
  }
  /** 磁暴的時候，鳥感覺到的「北」會亂跳（遊戲設定：一直變的偏差）。 */
  function magError(l, s) {
    const sk = skyAt(l, progress(l, s.y));
    if (!sk.storm) return 0;
    return 70 * Math.sin(s.t * 1.7) + 45 * Math.sin(s.t * 3.1 + 1.3);
  }
  /** 風（格／秒）：cross 從西邊吹來的側風、pacific 一開始順風（往南）、中段信風從東邊吹（往西推）。 */
  function windAt(l, x, y, t) {
    const p = progress(l, y);
    if (l.wind === 'cross') return { x: 2.1 + 0.5 * Math.sin(t * 0.7), y: 0 };
    if (l.wind === 'light') return { x: 0.8 * Math.sin(t * 0.3), y: 0 };
    if (l.wind === 'pacific') {
      if (p < 0.4) return { x: 0, y: -1.6 };                 // 順風：從北邊的風暴吹來，往南推
      if (p > 0.66 && p < 0.88) return { x: -1.8, y: -0.4 }; // 信風：往西推
      return { x: 0, y: 0 };
    }
    return { x: 0, y: 0 };
  }
  const inStorm = (l, x, y) => (l.storms || []).some(([pp, sx, r]) => Math.hypot(x - sx, y + pp * l.len) < r);
  const stopAt = (l) => (l.stop ? { x: routeX(l, -l.stop.p * l.len) + l.stop.dx, y: -l.stop.p * l.len, r: l.stop.r } : null);
  const goal = (l) => ({ x: l.goalX, y: -l.len, r: 6 });

  // 一出發，鳥頭不是對著航線（要先用線索找方向）；飛的時候亂流會讓鳥頭慢慢轉偏（度／秒），所以要一直看線索修正。
  const START_OFF = [55, -60, 50, -45, 40];
  const DRIFT = [1, 1, 0.9, 1.1, 1.1];
  const drift = (i, t) => DRIFT[i] * (13 * Math.sin(0.45 * t + i) + 8 * Math.sin(1.27 * t + 2 + i * 0.7));
  function start(i) {
    const l = level(i);
    return { x: 0, y: 0, h: wrap360(routeBearing(l) + START_OFF[i]), t: 0, energy: l.energy, extraH: 0, rest: false, rests: 0, maxDev: 0, res: null, track: 0, inStorm: false, landing: 0 };
  }
  /** 往前算 dt 秒。input：turn（-1 左轉…1 右轉）、land（在濕地上：降落／起飛）。 */
  function step(s, input, dt, i) {
    if (s.res) return s;
    const l = level(i), n = { ...s, t: s.t + dt };
    if (s.rest) {
      n.energy = Math.min(l.energy + 28, s.energy + 26 * dt);
      n.extraH = s.extraH + 0.7 * dt;                       // 休息的時候太陽一直在走
      if (input.land) { n.rest = false; }                   // 起飛
      n.h = wrap360(s.h + clamp(input.turn || 0, -1, 1) * TURN * dt);
      return n;
    }
    const st = stopAt(l);
    if (input.land && st && Math.hypot(s.x - st.x, s.y - st.y) < st.r) { n.rest = true; n.rests = s.rests + 1; return n; }
    n.h = wrap360(s.h + (clamp(input.turn || 0, -1, 1) * TURN + drift(i, s.t)) * dt);
    const v = dir(n.h), w = windAt(l, s.x, s.y, s.t);
    const vx = v.x * SPEED + w.x, vy = v.y * SPEED + w.y;
    n.x = s.x + vx * dt; n.y = s.y + vy * dt;
    n.track = bearingOf(vx, vy);
    n.inStorm = inStorm(l, n.x, n.y);
    const head = -(w.x * v.x + w.y * v.y);                  // 逆風的份量（正的＝逆風）
    n.energy = Math.max(0, s.energy - l.drain * (1 + Math.max(0, head) * 0.15) * (n.inStorm ? 3.2 : 1) * dt);
    const dev = n.x - routeX(l, n.y);
    const nearStop = st && Math.hypot(n.x - st.x, n.y - st.y) < st.r + 8;   // 繞去濕地休息不算偏離
    n.maxDev = Math.max(s.maxDev, nearStop || n.y >= 0 ? 0 : Math.abs(dev));
    const g = goal(l);
    if (Math.hypot(n.x - g.x, n.y - g.y) < g.r) n.res = 'home';
    else if (n.energy <= 0) n.res = 'tired';
    else if (n.y > 14) n.res = 'north';
    else if (n.y < -l.len - 22) n.res = 'over';
    else if (Math.abs(dev) > l.W) n.res = dev > 0 ? 'east' : 'west';
    return n;
  }
  /** 偏離航線多少（正的＝偏東）。 */
  const deviation = (l, s) => s.x - routeX(l, s.y);
  /** 星星：飛到 1 顆；一直沒有偏離航線超過 6 成 1 顆；體力剩 25 以上 1 顆。 */
  const ENERGY_STAR = 25, DEV_STAR = 0.6;
  function stars(s, i) { if (s.res !== 'home') return 0; const l = level(i); return 1 + (s.maxDev <= l.W * DEV_STAR ? 1 : 0) + (s.energy >= ENERGY_STAR ? 1 : 0); }

  /** 該往哪個方向「飛」（對地的航跡）：沿著航線往前看一段；快到了就直接對準目的地；要休息就對準濕地。 */
  function wantTrack(l, s, wantRest) {
    const st = stopAt(l);
    if (wantRest && st && s.y > st.y - 2) return bearingOf(st.x - s.x, st.y - s.y);
    const g = goal(l);
    if (Math.hypot(g.x - s.x, g.y - s.y) < 30) return bearingOf(g.x - s.x, g.y - s.y);
    const ty = s.y - 7, tx = routeX(l, ty);
    return bearingOf(tx - s.x, ty - s.y);
  }
  /** 要飛出某個航跡，機頭要朝哪裡（把側風算進去，就是「往風來的方向偏一點」）。 */
  function headingFor(track, w) {
    const d = dir(track), cross = w.x * d.y - w.y * d.x;   // 往右（東）推的份量
    const corr = Math.asin(clamp(-cross / SPEED, -0.9, 0.9)) / D2R;
    return wrap360(track - corr);
  }
  /** 隊長示範：照對的方向飛、在濕地休息到體力夠。 */
  function autopilot(s, i) {
    const l = level(i), st = stopAt(l);
    const wantRest = !!st && s.rests === 0 && s.energy < l.energy + 10;
    if (s.rest) return { turn: 0, land: s.energy >= l.energy + 20 };
    if (wantRest && Math.hypot(s.x - st.x, s.y - st.y) < st.r * 0.5) return { turn: 0, land: true };
    let tr = wantTrack(l, s, wantRest);
    // 避開雷雨雲
    for (const [pp, sx, r] of l.storms || []) {
      const sy = -pp * l.len, dx = sx - s.x, dy = sy - s.y, d = Math.hypot(dx, dy);
      if (d < r + 14 && dy < 2) { const side = wrap180(bearingOf(dx, dy) - tr) > 0 ? -1 : 1; tr = wrap360(tr + side * clamp((r + 14 - d) * 4, 0, 60)); }
    }
    const want = headingFor(tr, windAt(l, s.x, s.y, s.t));
    return { turn: clamp(wrap180(want - s.h) / 18, -1, 1), land: false };
  }
  function simulate(i, policy, dt = 1 / 60, limit = 300) {
    let s = start(i), k = 0;
    while (!s.res && s.t < limit) s = step(s, policy(s, i, k++), dt, i);
    return s.res ? s : { ...s, res: 'timeout' };
  }

  // ---------- 蜜蜂搖擺舞 ----------
  // 西方蜜蜂在垂直的巢片上跳舞：往「正上方」跳＝朝太陽飛；舞往右偏幾度，花就在太陽右邊幾度。
  // 搖擺的時間越長，花越遠；遊戲用「搖 1 秒 ≈ 1 公里」（真的蜂群各自不一樣）。
  const M_PER_S = 1000;
  /** 從舞解出花：方位＝太陽方位＋舞角；距離＝搖擺秒數×1000 公尺。 */
  const decode = (sun, angle, sec) => ({ bearing: wrap360(sun + angle), dist: sec * M_PER_S });
  /** 要跳什麼舞：舞角＝花的方位−太陽方位（-180..180）；秒數＝距離÷1000。 */
  const encode = (sun, bearing, dist) => ({ angle: wrap180(bearing - sun), sec: dist / M_PER_S });
  const toXY = (bearing, dist) => { const v = dir(bearing); return { x: v.x * dist, y: v.y * dist }; };
  /** 猜得夠近嗎：距離誤差在 max(250 公尺, 花距離的 25%) 以內。 */
  function close(flower, guess) { const a = toXY(flower.bearing, flower.dist), b = toXY(guess.bearing, guess.dist); const e = Math.hypot(a.x - b.x, a.y - b.y); return { err: e, ok: e <= Math.max(250, flower.dist * 0.25) }; }
  /** 編碼的題目：角度差 25 度內、秒數差 0.3 秒或 25% 內。 */
  function closeDance(want, got) { const da = Math.abs(wrap180(want.angle - got.angle)), ds = Math.abs(want.sec - got.sec); return { da, ds, ok: da <= 25 && ds <= Math.max(0.3, want.sec * 0.25) }; }
  // 六個回合：decode 看舞找花、encode 自己跳舞告訴同伴。hour 只是顯示用。
  const ROUNDS = [
    { mode: 'decode', sun: 90, hour: 8, angle: 0, sec: 0.7 },       // 往上跳＝朝太陽
    { mode: 'decode', sun: 135, hour: 10, angle: 60, sec: 1.1 },     // 往右偏
    { mode: 'decode', sun: 180, hour: 12, angle: -90, sec: 1.7 },    // 往左偏、比較遠
    { mode: 'decode', sun: 240, hour: 15, angle: -45, sec: 1.1 },    // 同一朵花（第 2 回合），太陽移動了，舞角變了
    { mode: 'encode', sun: 200, hour: 14, bearing: 20, dist: 800 },  // 花在太陽的反方向：往下跳
    { mode: 'encode', sun: 110, hour: 9, bearing: 170, dist: 1400 }, // 右偏 60 度、搖 1.4 秒
  ];
  const roundFlower = (r) => (r.mode === 'decode' ? decode(r.sun, r.angle, r.sec) : { bearing: r.bearing, dist: r.dist });

  // ---------- 收集卡（日期、數字都查證過） ----------
  const CARDS = [
    { id: 'monarch', how: 'lv0' },   // 帝王斑蝶：觸角裡的時鐘校正太陽羅盤；一年好幾代接力
    { id: 'bunting', how: 'lv1' },   // 靛藍彩鵐：在天文館學會「星星繞著轉的中心」是北方（Emlen）
    { id: 'robin', how: 'lv2' },     // 知更鳥眼睛裡的隱花色素 CRY4：科學家認為可能是量子羅盤（假說）
    { id: 'turtle', how: 'lv3' },    // 海龜的磁地圖；灰鯨與太陽風暴（只是相關）
    { id: 'godwit', how: 'lv4' },    // 斑尾鷸 B6：2022 年 10 月 11 天不停飛 13,560 公里
    { id: 'pigeon', how: 'fail' },   // 信鴿沿著公路、河流飛（迷路也有卡）
    { id: 'crow', how: 'again' },    // 烏鴉記得危險的臉（失敗過再過關）
    { id: 'bee', how: 'waggle' },    // 馮·弗里施解開蜜蜂的舞
  ];

  const api = { D2R, SPEED, TURN, LEVELS, level, wrap180, wrap360, dir, bearingOf, sunAz, routeX, routeBearing, progress, latAt, skyAt, hourAt, skyRot, cues, magError, windAt, inStorm, stopAt, goal, START_OFF, DRIFT, drift, ENERGY_STAR, DEV_STAR, start, step, deviation, stars, wantTrack, headingFor, autopilot, simulate,
    M_PER_S, decode, encode, toXY, close, closeDance, ROUNDS, roundFlower, CARDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BirdnavModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
