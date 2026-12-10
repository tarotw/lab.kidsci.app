'use strict';
// 蛇舌雷達＋變色龍奈米調色的規則和數字（EP.189 鋼鐵防護衣）。純函式，可以用 node 測，畫面在 forktong.js。
// 座標：x 往右、y 往下（跟畫布一樣），單位是「遊戲格」；角度 a 是蛇頭朝的方向，往前＝(cos a, sin a)，蛇自己的左邊＝(sin a, −cos a)。
(function (root) {
  // ---------- 玩法一：蛇舌雷達 ----------
  const SPEED = 1.35;      // 蛇每秒往前滑幾格（一直往前）
  const TURN = 1.9;        // 按住轉彎，每秒轉幾弧度
  const TIP = 0.55;        // 舌尖在頭前面幾格
  const SEP = 0.6;         // 分叉的兩個舌尖左右相距幾格
  const DETECT = 0.08;     // 舌尖沾到的氣味超過這個，才算「聞到了」
  const CATCH = 0.95;      // 頭離獵物這麼近就抓到
  const ZIG = 14;          // 左右亂轉：0.9 秒內換方向，警覺一次加這麼多
  const ZIG_WINDOW = 0.9;
  const TURN_ALERT = 4;    // 一直在轉，每秒加這麼多警覺
  const ALERT_DECAY = 8;   // 直直滑、不轉，每秒少這麼多警覺
  const NEAR = 5, NEAR_MUL = 2;   // 離獵物 5 格以內，動作更容易被發現
  const LIMIT = 90;        // 第 1–4 關：90 秒還沒找到，氣味就散掉了（第 5 關是 75 秒）

  // 氣味路線：pts 是控制點，S 是氣味強度，g0 是路線起點的強度比例（越靠近獵物越新鮮、越濃），end 是路線盡頭有什麼
  // kind：'scent' 一般的老鼠味（第 1–4 關都算目標的味道）、'venom' 被咬過、帶毒液味的老鼠（第 5 關的目標）、'mouse' 沒被咬的老鼠（第 5 關的假氣味）
  const LEVELS = [
    { id: 'straight', w: 1.1, alert: false, lost: 7, cd: 0.4, par: 24, start: [0.7, 0.4, -Math.PI / 2 + 0.35],
      trails: [{ kind: 'scent', S: 1, g0: 0.45, end: 'prey', pts: [[0, 1.5], [0, -5], [1.6, -11], [3.2, -16], [2.2, -22]] }] },
    { id: 'wiggle', w: 1.0, alert: true, lost: 6, cd: 0.4, par: 34, start: [0, 0.5, -Math.PI / 2],
      trails: [{ kind: 'scent', S: 1, g0: 0.45, end: 'prey', pts: [[0, 1.5], [0, -4], [-3.5, -8], [-4, -13], [0.5, -17], [3.5, -21.5], [1, -26], [-2.5, -28.5]] }] },
    { id: 'fork', w: 0.95, alert: true, lost: 6, cd: 0.4, par: 26, start: [0, 0.5, -Math.PI / 2],
      trails: [
        { kind: 'scent', S: 1, g0: 0.4, end: 'prey', pts: [[0, 1.5], [0, -5], [-0.6, -10], [-4.2, -14], [-5.2, -19.5], [-2.5, -24.5]] },
        { kind: 'scent', S: 0.48, g0: 1, end: 'hole', pts: [[0, 1.5], [0, -5], [-0.6, -10], [2.6, -14.2], [4.6, -19], [4.4, -23]] },
      ] },
    { id: 'shed', w: 1.0, alert: true, lost: 6, cd: 0.4, par: 32, fog: true, wind: { x: 0.55, y: 0, noise: 0.2 }, start: [0, 0.5, -Math.PI / 2],
      trails: [{ kind: 'scent', S: 1, g0: 0.45, end: 'prey', pts: [[0, 1.5], [0, -4.5], [3, -9], [3, -14], [-1, -18], [-2, -23.5], [1, -28]] }] },
    { id: 'strike', w: 0.95, alert: false, lost: 6, cd: 0.25, par: 27, limit: 75, night: true, start: [0, 0.6, -Math.PI / 2],
      trails: [
        { kind: 'venom', S: 0.9, g0: 0.5, end: 'prey', pts: [[0, -0.6], [-1.8, -5.5], [-1, -10.5], [2.8, -14.5], [3.6, -19.5], [0.8, -24.5]] },
        { kind: 'mouse', S: 1.15, g0: 0.6, end: 'mouse', pts: [[2.5, -0.5], [-1.4, -5.2], [-4.2, -9], [-7.8, -11.5]] },
        { kind: 'mouse', S: 1.15, g0: 0.6, end: 'mouse', pts: [[7.5, -14], [3.4, -17.2], [0.5, -20.5], [-4, -23], [-8, -23.5]] },
      ] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const targetKind = (i) => (level(i).id === 'strike' ? 'venom' : 'scent');

  /** 把控制點畫成平順的曲線（Catmull–Rom），回傳密密的點和累計長度。 */
  function smooth(pts, step = 0.25) {
    const P = [pts[0], ...pts, pts[pts.length - 1]], out = [];
    for (let k = 1; k < P.length - 2; k++) {
      const [p0, p1, p2, p3] = [P[k - 1], P[k], P[k + 1], P[k + 2]];
      const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let j = 0; j < n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1]);
    const len = [0]; for (let k = 1; k < out.length; k++) len.push(len[k - 1] + Math.hypot(out[k][0] - out[k - 1][0], out[k][1] - out[k - 1][1]));
    return { pts: out, len, total: len[len.length - 1] };
  }
  const PATHS = LEVELS.map((l) => l.trails.map((tr) => ({ ...tr, ...smooth(tr.pts) })));
  /** 點到曲線最近的距離 d，和那一點在路線上走了多少比例 t（0＝起點、1＝盡頭）。 */
  function nearest(path, x, y) {
    let best = Infinity, bt = 0;
    const P = path.pts;
    for (let k = 1; k < P.length; k++) {
      const ax = P[k - 1][0], ay = P[k - 1][1], bx = P[k][0] - ax, by = P[k][1] - ay, L2 = bx * bx + by * by || 1e-9;
      const u = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / L2));
      const dx = x - (ax + bx * u), dy = y - (ay + by * u), d2 = dx * dx + dy * dy;
      if (d2 < best) { best = d2; bt = (path.len[k - 1] + u * Math.sqrt(L2)) / path.total; }
    }
    return { d: Math.sqrt(best), t: bt };
  }
  /** 在 (x, y) 的氣味（遊戲的 0–1 多一點）。回傳 {a: 目標的味道, b: 別的味道}。第 4 關的風把整條氣味往下風吹偏。 */
  function conc(i, x, y) {
    const l = level(i), want = targetKind(i);
    if (l.wind) { x -= l.wind.x; y -= l.wind.y; }
    let a = 0, b = 0;
    for (const p of PATHS[i]) {
      const { d, t } = nearest(p, x, y);
      const c = p.S * (p.g0 + (1 - p.g0) * t) * Math.exp(-(d * d) / (2 * l.w * l.w));
      if (p.kind === want) a = Math.max(a, c); else b = Math.max(b, c);
    }
    return { a, b };
  }
  const fwd = (s) => [Math.cos(s.a), Math.sin(s.a)];
  const left = (s) => [Math.sin(s.a), -Math.cos(s.a)];
  /** 兩個舌尖的位置（蛇自己的左邊、右邊）。 */
  function tips(s) {
    const [fx, fy] = fwd(s), [lx, ly] = left(s), cx = s.x + fx * TIP, cy = s.y + fy * TIP;
    return { L: [cx + lx * SEP / 2, cy + ly * SEP / 2], R: [cx - lx * SEP / 2, cy - ly * SEP / 2] };
  }
  /** 吐一次舌頭：左右舌尖各沾到多少。rng 給第 4 關的風亂吹用（0–1）。 */
  function sample(s, i, rng = Math.random) {
    const l = level(i), T = tips(s), cl = conc(i, ...T.L), cr = conc(i, ...T.R);
    const k = () => (l.wind ? 1 + l.wind.noise * (2 * rng() - 1) : 1);
    const kl = k(), kr = k();
    return { L: cl.a * kl, R: cr.a * kr, Lx: cl.b * kl, Rx: cr.b * kr, pl: T.L, pr: T.R };
  }
  const ends = (i, kind) => PATHS[i].filter((p) => p.end === kind).map((p) => p.pts[p.pts.length - 1]);
  const preyAt = (i) => ends(i, 'prey')[0];
  function start(i) {
    const [x, y, a] = level(i).start;
    return { x, y, a, t: 0, alert: 0, maxAlert: 0, clue: 1, minClue: 1, cd: 0, since: 99, read: null, flicks: 0, lastDir: 0, sinceTurn: 99, dir: 0, zigs: 0, res: null };
  }
  /** 往前算 dt 秒。input：left／right（按住轉彎）、flick（吐一次舌頭）。 */
  function step(s, input, dt, i, rng = Math.random) {
    if (s.res) return s;
    const l = level(i), n = { ...s, t: s.t + dt, since: s.since + dt };
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    n.dir = dir;
    n.a = s.a + dir * TURN * dt;
    const [px, py] = preyAt(i), near = Math.hypot(s.x - px, s.y - py) < NEAR ? NEAR_MUL : 1;
    // 警覺：亂轉、扭來扭去會被獵物發現
    if (l.alert) {
      let al = s.alert;
      if (dir !== 0) {
        if (s.lastDir !== 0 && dir !== s.lastDir && s.sinceTurn < ZIG_WINDOW) { al += ZIG * near; n.zigs = s.zigs + 1; }
        al += TURN_ALERT * near * dt;
      } else al -= ALERT_DECAY * dt;
      n.alert = Math.max(0, Math.min(100, al));
      n.maxAlert = Math.max(s.maxAlert, n.alert);
    }
    if (dir !== 0) { n.lastDir = dir; n.sinceTurn = 0; } else n.sinceTurn = s.sinceTurn + dt;
    // 往前滑
    n.x = s.x + Math.cos(n.a) * SPEED * dt; n.y = s.y + Math.sin(n.a) * SPEED * dt;
    // 吐舌頭
    n.cd = Math.max(0, s.cd - dt);
    n.clue = Math.max(0, s.clue - dt / l.lost);
    if (input.flick && s.cd <= 0) {
      const r = sample(n, i, rng);
      n.read = r; n.flicks = s.flicks + 1; n.cd = l.cd; n.since = 0;
      if (Math.max(r.L, r.R) >= DETECT) n.clue = 1;
    }
    n.minClue = Math.min(s.minClue, n.clue);
    // 結果
    const hit = (pt) => Math.hypot(n.x - pt[0], n.y - pt[1]) < CATCH;
    if (hit(preyAt(i))) n.res = 'catch';
    else if (ends(i, 'hole').some(hit) || ends(i, 'mouse').some(hit)) n.res = 'wrong';
    else if (n.alert >= 100) n.res = 'spotted';
    else if (n.t >= (l.limit || LIMIT)) n.res = 'fade';
    else if (n.clue <= 0) n.res = 'lost';
    return n;
  }
  /** 星星：找到 1 顆；在標準時間內 1 顆；第三顆——會被發現的關卡：警覺一直低於 60；其他關：氣味線索一直沒掉到 30% 以下。 */
  function stars(s, i) {
    if (s.res !== 'catch') return 0;
    const l = level(i);
    return 1 + (s.t <= l.par ? 1 : 0) + ((l.alert ? s.maxAlert < 60 : s.minClue >= 0.3) ? 1 : 0);
  }
  /** 左右差：正的＝左邊多。兩邊都太少回傳 null（沒聞到）。 */
  function diff(r) { if (!r || Math.max(r.L, r.R) < DETECT) return null; return (r.L - r.R) / (r.L + r.R); }
  /** 隊長示範：一直勤勞地吐舌頭，哪邊多就往哪邊轉、差不多就直走；氣味變淡了就往剛才比較多的那邊找回去（有風的時候，連吐好幾次在心裡取平均）。 */
  function autopilot(s, i, mem = {}) {
    const l = level(i), inp = { left: false, right: false, flick: false };
    if (s.cd <= 0 && s.since >= (l.cd < 0.3 ? 0.3 : 0.42)) inp.flick = true;
    if (s.read && s.read !== mem.last) {
      // 有風的時候，隊長會連吐好幾次、在心裡取平均：這裡直接用沒被風吹亂的讀數代表「平均」
      const r = l.wind ? sample(s, i, () => 0.5) : s.read;
      mem.prev = mem.lastR; mem.last = s.read; mem.lastR = r;
      const tot = r.L + r.R, ptot = mem.prev ? mem.prev.L + mem.prev.R : tot;
      const d = diff(r);
      mem.d = d; mem.fade = tot < ptot * 0.8 || (d === null && mem.side);
      if (d !== null && Math.abs(d) > 0.06) mem.side = d > 0 ? 1 : -1;
      mem.best = Math.max(mem.best || 0, tot);
    }
    const d = mem.d;
    if (d === null || d === undefined) { if (mem.fade && mem.side && s.since < 0.4) { if (mem.side > 0) inp.left = true; else inp.right = true; } return inp; }
    let dur = 0.12 + Math.min(0.4, Math.abs(d) * 1.1);
    if (mem.fade && Math.abs(d) < 0.1 && mem.side) { if (s.since < 0.3) { if (mem.side > 0) inp.left = true; else inp.right = true; } return inp; }
    const dead = 0.08;
    if (s.since < dur && d > dead) inp.left = true;
    else if (s.since < dur && d < -dead) inp.right = true;
    return inp;
  }
  function simulate(i, policy, dt = 1 / 60, cap = 200, rng = Math.random) {
    let s = start(i); const mem = {};
    while (!s.res && s.t < cap) s = step(s, policy(s, i, mem), dt, i, rng);
    return s.res ? s : { ...s, res: 'timeout' };
  }

  // ---------- 玩法二：變色龍奈米調色 ----------
  // 遊戲設定：鳥嘌呤晶體的中心間距 s（130–230 nm），反射最強的顏色 λ₀＝3s（自訂的尺度，不是精確的光子晶體計算）。
  const S_MIN = 130, S_MAX = 230;
  const peakOf = (s) => 3 * s;
  // CIE 1931 色彩配對函數的多瓣高斯近似（Wyman、Sloan、Shirley 2013）
  const g = (x, mu, s1, s2) => { const t = (x - mu) / (x < mu ? s1 : s2); return Math.exp(-0.5 * t * t); };
  const xbar = (w) => 1.056 * g(w, 599.8, 37.9, 31.0) + 0.362 * g(w, 442.0, 16.0, 26.7) - 0.065 * g(w, 501.1, 20.4, 26.2);
  const ybar = (w) => 0.821 * g(w, 568.8, 46.9, 40.5) + 0.286 * g(w, 530.9, 16.3, 31.1);
  const zbar = (w) => 1.217 * g(w, 437.0, 11.8, 36.0) + 0.681 * g(w, 459.0, 26.0, 13.8);
  const reflect = (w, s) => 0.04 + 0.86 * Math.exp(-((w - peakOf(s)) ** 2) / (2 * 24 * 24));   // 晶體反射（示意）
  const yellow = (w) => 0.1 + 0.9 / (1 + Math.exp(-(w - 492) / 9));                         // 黃色色素一次透過率（示意）
  const lampAt = (w, lamp) => (lamp === 'red' ? Math.exp(-((w - 630) ** 2) / (2 * 16 * 16)) : 1); // 白光（每個顏色一樣多）或紅燈
  const WL = Array.from({ length: 81 }, (_, k) => 380 + k * 5);
  const Y_WHITE = WL.reduce((t, w) => t + ybar(w), 0);
  const EXPOSURE = 2.1;
  const lin2srgb = (v) => { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); };
  /** 皮膚看起來的顏色。pigment：有沒有黃色色素層（光進去、出來各穿過一次）；lamp：'white' 或 'red'。 */
  function skin(s, pigment = true, lamp = 'white') {
    let X = 0, Y = 0, Z = 0;
    for (const w of WL) {
      const r = reflect(w, s) * (pigment ? yellow(w) ** 2 : 1) * lampAt(w, lamp);
      X += r * xbar(w); Y += r * ybar(w); Z += r * zbar(w);
    }
    X = (X / Y_WHITE) * EXPOSURE; Y = (Y / Y_WHITE) * EXPOSURE; Z = (Z / Y_WHITE) * EXPOSURE;
    const rgb = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.2040 * Y + 1.0570 * Z].map(lin2srgb);
    return { rgb, css: `rgb(${rgb.join(',')})`, peak: peakOf(s) };
  }
  /** 只有晶體反射的光的顏色（色譜條上的點）。 */
  function hueName(s, pigment = true) {
    const p = peakOf(s);
    if (!pigment) return p < 445 ? 'violet' : p < 495 ? 'blue' : p < 560 ? 'green' : p < 590 ? 'yellow' : p < 625 ? 'orange' : 'red';
    return p < 465 ? 'dark' : p < 520 ? 'green' : p < 568 ? 'lime' : p < 590 ? 'yellow' : p < 640 ? 'orange' : 'red';
  }
  // 任務：躲老鷹（變綠）、看看藍色的祕密（拿掉黃色色素）、嚇對手（變黃橘）、紅燈謎題
  const MISSIONS = [
    { id: 'hide', lo: 155, hi: 172, time: 12, start: 205 },
    { id: 'blue', lo: 150, hi: 168 },
    { id: 'rival', lo: 195, hi: 212, time: 9 },
    { id: 'red' },
  ];
  const HOLD = 0.8;   // 顏色對了要撐 0.8 秒
  const inRange = (m, s, pigment) => m.lo !== undefined && s >= m.lo && s <= m.hi && (m.id === 'blue' ? !pigment : pigment);
  const clampS = (s) => Math.max(S_MIN, Math.min(S_MAX, s));

  // ---------- 紀錄卡 ----------
  const CARDS = [
    { id: 'tongue' },  // 過第 1 關：分叉舌和犁鼻器
    { id: 'scale' },   // 過第 2 關：角蛋白鱗片、骨板
    { id: 'egg' },     // 過第 3 關：羊膜卵、革質蛋要吸水
    { id: 'shed' },    // 過第 4 關：脫皮、眼睛上的透明鱗片
    { id: 'strike' },  // 過第 5 關：響尾蛇咬了就放開（Saviola 等 2013）
    { id: 'debate' },  // 失敗一次：科學家還在研究（Schwenk 1994、Parker 等 2008）
    { id: 'temp' },    // 收集 9 顆星：溫度決定性別
    { id: 'crystal' }, // 完成變色龍的四個任務：鳥嘌呤奈米晶體（Teyssier 等 2015）
  ];

  const api = { LIMIT, SPEED, TURN, TIP, SEP, DETECT, CATCH, ZIG, ZIG_WINDOW, TURN_ALERT, ALERT_DECAY, NEAR, NEAR_MUL, LEVELS, PATHS, level, targetKind, smooth, nearest, conc, tips, sample, ends, preyAt, start, step, stars, diff, autopilot, simulate,
    S_MIN, S_MAX, peakOf, reflect, yellow, skin, hueName, MISSIONS, HOLD, inRange, clampS, CARDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ForktongModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
