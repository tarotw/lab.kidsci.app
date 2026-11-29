'use strict';
// 迷你月亮的教學模型：陽光推力（石頭還是火箭殼？）和暫時的鄰居（被地球抓住、繞圈、說再見）。純函式，畫面在 minimoon.js。
(function (root) {
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = (r) => { const u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  // ---------- 真的數字 ----------
  const MOON_KM = 384400;        // 月亮平均距離（NASA）
  const MOON_DIAM_KM = 3475;     // 月亮直徑大約 3,475 公里
  const SRP = 4.56e-6;           // 地球附近陽光的壓力，大約每平方公尺 0.00000456 牛頓（太陽光的能量 ÷ 光速）
  const SIZE_M = [1, 2];         // 2026 QQ8 直徑大約 1 到 2 公尺
  const PERIOD_DAYS = 359, YEAR_DAYS = 365.25;  // 它繞太陽一圈大約 359 天（JPL 軌道資料），地球 365 天
  const PREV_PASS = 1965, NEXT_PASS = 2058;     // 上一次、下一次靠近地球（依節目內容與新聞報導）
  const NAKED_EYE = 6, MAG_FOUND = 20, MAG_LATE = 25; // 肉眼大約看到 6 等；它剛被發現時大約 20 等，10、11 月大約 25 等（依節目內容）
  /** 星等每差 5 等，亮度差 100 倍；數字越大越暗。回傳 m1 比 m2 亮幾倍。 */
  const brighter = (m1, m2) => Math.pow(100, (m2 - m1) / 5);

  // ---------- ① 陽光風扇：推力 = 陽光壓力 × 面積 ÷ 質量 ----------
  // 每公斤分到多少被照到的面積（平方公尺／公斤）。石頭用直徑 1.5 公尺、密度 2,000 公斤／立方公尺估算；空殼是遊戲的設定：大又輕。
  const ROCK_AM = 3 / (4 * 0.75 * 2000);   // 0.0005
  const SHELL_AM = ROCK_AM * 20;            // 遊戲設定：空殼被推動的程度是石頭的 20 倍
  const accel = (kind) => SRP * (kind === 'shell' ? SHELL_AM : ROCK_AM);   // 公尺／秒²
  /** 一直照 t 秒（畫面上的秒）之後被推開多遠（畫面單位）：從靜止開始等加速，s = ½at²，再放大到看得見。 */
  const FAN_SCALE = 1.75e9;
  const fanDrift = (kind, t) => 0.5 * accel(kind) * FAN_SCALE * t * t;

  // ---------- ② 光點獵人：兩條預測路線 ----------
  const NIGHTS = 7, MIN_NIGHTS = 4, NOISE = 5, PUSH = 2;
  // 每個案件：哪一年、真相、在望遠鏡畫面上的起點 p、每晚移動 v、彎曲 g、陽光吹的方向 sun（角度，度）
  const CASES = [
    { id: 'lulin', year: 2006, truth: 'rock', p: [-205, 70], v: [104, -40], g: [0, 2], sun: -90, seed: 11 },
    { id: 'rh120', year: 2006, truth: 'rock', p: [-224, -100], v: [64, 30], g: [1, 0.6], sun: 60, seed: 5 },
    { id: 'j002', year: 2002, truth: 'shell', p: [-230, 110], v: [74, -36], g: [-1, 2.2], sun: -70, seed: 33 },
    { id: 'so', year: 2020, truth: 'shell', p: [-236, -90], v: [70, 10], g: [-0.6, 2.4], sun: 95, seed: 21 },
    { id: 'qq8', year: 2026, truth: 'rock', p: [-232, 40], v: [72, -22], g: [0, 2.4], sun: -100, seed: 7 },
  ];
  const kase = (id) => { const c = CASES.find((x) => x.id === id); if (!c) throw new RangeError('case'); return c; };
  /** 第 d 晚（從 0 開始）照 kind（石頭 rock／空殼 shell）的路線應該在哪裡。空殼多被陽光推 PUSH×d² 遠。 */
  function trackPoint(c, kind, d) {
    let x = c.p[0] + c.v[0] * d + c.g[0] * d * d, y = c.p[1] + c.v[1] * d + c.g[1] * d * d;
    if (kind === 'shell') { const a = (c.sun * Math.PI) / 180; x += PUSH * d * d * Math.cos(a); y += PUSH * d * d * Math.sin(a); }
    return [x, y];
  }
  /** 兩條路線在第 d 晚差多遠。 */
  const separation = (d) => PUSH * d * d;
  /** 前 n 晚觀測到的位置：照真相的路線走，再加上一點量測誤差（每個案件固定，不會每次不一樣）。 */
  const obsCache = {};
  function observe(c, n) {
    if (!obsCache[c.id]) {
      const r = rng(c.seed * 977 + 13), out = [];
      for (let d = 0; d < NIGHTS; d++) { const [x, y] = trackPoint(c, c.truth, d); out.push([x + gauss(r) * NOISE, y + gauss(r) * NOISE]); }
      obsCache[c.id] = out;
    }
    return obsCache[c.id].slice(0, n).map((p) => p.slice());
  }
  /** 觀測點比較靠近哪一條路線（平均差距的平方比較小的那條）。 */
  function closer(c, obs) {
    const err = (kind) => obs.reduce((s, [x, y], d) => { const [tx, ty] = trackPoint(c, kind, d); return s + (x - tx) ** 2 + (y - ty) ** 2; }, 0);
    return err('rock') <= err('shell') ? 'rock' : 'shell';
  }
  /** 看了幾晚才算證據夠：最後一晚兩條路線要分開超過量測誤差的 3 倍。 */
  const enough = (n) => n >= MIN_NIGHTS && separation(n - 1) >= 3 * NOISE;
  /** 判決：證據不夠 early、猜錯 wrong、破案 right。 */
  function judge(c, n, guess) { if (!enough(n)) return 'early'; return guess === c.truth ? 'right' : 'wrong'; }

  // ---------- 光點獵人的關卡（遊戲的設定） ----------
  // 每一晚望遠鏡拍兩張同一片天空的照片，畫面一直換來換去（「閃爍比對」）：星星不會動，小行星會跳一點點。
  // stars 星星數、jump 兩張照片之間小行星移動多少、night 一晚有幾秒（天亮就輸）、blink 每張照片停幾秒、
  // clouds 雲、sats 會劃過去的人造衛星、fade 每晚變暗多少、verdict 要不要判決石頭還是火箭殼。
  const MAX_STRIKES = 3;
  const HUNT = [
    { id: 'lulin', nights: 3, verdict: false, stars: 26, jump: 30, night: 26, blink: 0.75, clouds: 0, sats: 0, fade: 0 },
    { id: 'rh120', nights: NIGHTS, verdict: true, stars: 42, jump: 26, night: 24, blink: 0.65, clouds: 1, sats: 0, fade: 0 },
    { id: 'j002', nights: NIGHTS, verdict: true, stars: 52, jump: 22, night: 22, blink: 0.6, clouds: 1, sats: 1, fade: 0 },
    { id: 'so', nights: NIGHTS, verdict: true, stars: 60, jump: 20, night: 20, blink: 0.55, clouds: 2, sats: 1, fade: 0.07 },
    { id: 'qq8', nights: NIGHTS, verdict: true, stars: 68, jump: 17, night: 19, blink: 0.5, clouds: 2, sats: 2, fade: 0.08 },
  ];
  const hunt = (i) => { const l = HUNT[i]; if (!l) throw new RangeError('level'); return l; };
  const caseOf = (i) => kase(hunt(i).id);
  /** 第 d 晚小行星往哪個方向走（單位向量）。 */
  function heading(c, d) { const dx = c.v[0] + 2 * c.g[0] * d, dy = c.v[1] + 2 * c.g[1] * d, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }
  /** 第 i 關、第 d 晚、第 frame 張照片（0 或 1）裡，小行星在哪裡：兩張照片之間沿著路線移動 jump。 */
  function blinkPos(i, d, frame) {
    const lv = hunt(i), c = caseOf(i), o = observe(c, d + 1)[d], [ux, uy] = heading(c, d), k = (frame ? 0.5 : -0.5) * lv.jump;
    return [o[0] + ux * k, o[1] + uy * k];
  }
  /** 這一關的星星（每一關固定）：不會擋到小行星會出現的地方。 */
  const fieldCache = {};
  function starField(i) {
    if (fieldCache[i]) return fieldCache[i];
    const lv = hunt(i), r = rng(5000 + i * 97), spots = [], out = [];
    for (let d = 0; d < lv.nights; d++) for (const f of [0, 1]) spots.push(blinkPos(i, d, f));
    let guard = 0;
    while (out.length < lv.stars && guard++ < 20000) {
      const s = { x: r() * 600 - 300, y: r() * 380 - 175, r: 0.9 + r() * 1.5, w: r() * 6.28 };
      if (spots.every(([x, y]) => Math.hypot(x - s.x, y - s.y) > 36) && out.every((o) => Math.hypot(o.x - s.x, o.y - s.y) > 14)) out.push(s);
    }
    fieldCache[i] = out;
    return out;
  }
  /** 點在 (x, y)：點到小行星（兩張照片的位置都算）dot、點到星星 star、什麼都沒有 none。 */
  function classify(i, d, x, y, tolDot = 24, tolStar = 14) {
    for (const f of [0, 1]) { const [px, py] = blinkPos(i, d, f); if (Math.hypot(x - px, y - py) < tolDot) return 'dot'; }
    if (starField(i).some((s) => Math.hypot(s.x - x, s.y - y) < tolStar)) return 'star';
    return 'none';
  }
  /** 第 d 晚小行星有多亮（1 最亮）：離地球越來越遠就越來越暗。 */
  const brightness = (i, d) => Math.max(0.35, 1 - hunt(i).fade * d);
  /** 星星評分：沒有假警報 3 顆星，每次假警報少 1 顆，最少 1 顆。 */
  const rating = (strikes) => Math.max(1, 3 - strikes);

  // ---------- ③ 暫時的鄰居：2026 QQ8 在地球旁邊的路線（示意） ----------
  // 第 0 天＝2026 年 1 月 1 日。依節目內容：4 月被抓住、8 月 18 日最靠近（大約 54 萬公里，地月距離的 1.4 倍）、
  // 8 月 19–20 日被發現、10 月 29 日小行星中心公告、12 月左右離開；最遠時將近 200 萬公里。
  const DAYS = 425;
  const LOOP = 84;               // 示意的繞一圈天數
  const CLOSEST = 229;           // 8 月 18 日
  const CAPTURE = CLOSEST - 1.5 * LOOP;   // 4 月中（第 103 天）
  const ESCAPE = CLOSEST + 1.5 * LOOP;    // 12 月下旬（第 355 天）
  const FOUND = 231, CONFIRM = 301;
  const R_APO = 1.96e6, R_PERI = [0.8e6, 0.54e6, 0.9e6];   // 公里：遠的時候、三次靠近
  const PERIS = [CLOSEST - LOOP, CLOSEST, CLOSEST + LOOP];
  const deg = Math.PI / 180;
  function periAt(t) {
    if (t <= PERIS[0]) return R_PERI[0];
    if (t >= PERIS[2]) return R_PERI[2];
    const i = t < PERIS[1] ? 0 : 1, f = (t - PERIS[i]) / LOOP, s = (1 - Math.cos(Math.PI * f)) / 2;
    return R_PERI[i] + (R_PERI[i + 1] - R_PERI[i]) * s;
  }
  function loopPos(t) {
    const rp = periAt(t), a = (rp + R_APO) / 2, e = (R_APO - rp) / (R_APO + rp);
    const M = (2 * Math.PI * (t - CLOSEST)) / LOOP;
    let E = M; for (let k = 0; k < 12; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const w = (-45 - 90 * Math.min(1, Math.max(0, (t - CAPTURE) / (ESCAPE - CAPTURE)))) * deg;   // 每繞一圈，橢圓的方向轉一點：繞來繞去
    const xo = a * (Math.cos(E) - e), yo = a * Math.sqrt(1 - e * e) * Math.sin(E);
    return [xo * Math.cos(w) - yo * Math.sin(w), xo * Math.sin(w) + yo * Math.cos(w)];
  }
  const dateKey = (day) => { const d = new Date(Date.UTC(2026, 0, 1) + Math.round(day) * 864e5); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; };
  /** 第 day 天，迷你月亮在地球旁邊的位置（公里）。x 往右（太陽在左邊），y 往下。抓住之前從遠方靠近，離開之後越飄越遠。 */
  function pos(day) {
    if (day >= CAPTURE && day <= ESCAPE) return loopPos(day);
    const edge = day < CAPTURE ? CAPTURE : ESCAPE, p = loopPos(edge), h = 0.5, q = loopPos(edge + (day < CAPTURE ? h : -h));
    const vx = (p[0] - q[0]) / h, vy = (p[1] - q[1]) / h, s = Math.abs(day - edge), r = Math.hypot(p[0], p[1]);
    // 沿著接上去的方向直直延伸，再慢慢往外加速：抓住前是從遠處跑來，離開後是越跑越遠
    const out = 900 * s * s;
    return [p[0] + vx * s + (p[0] / r) * out, p[1] + vy * s + (p[1] / r) * out];
  }
  const distKm = (day) => Math.hypot(...pos(day));
  const captured = (day) => day >= CAPTURE && day <= ESCAPE;

  // 四個任務：在時間軸上找到對的那一刻（容許的範圍是遊戲的設定）
  const MISSIONS = [
    { id: 'catch', ok: (day) => day >= CAPTURE && day <= CAPTURE + 21 },
    { id: 'near', ok: (day) => Math.abs(day - CLOSEST) <= 8 },
    { id: 'far', ok: (day) => captured(day) && distKm(day) >= 4 * MOON_KM },
    { id: 'bye', ok: (day) => day > ESCAPE && day <= ESCAPE + 40 },
  ];
  const mission = (id) => MISSIONS.find((m) => m.id === id);

  // ---------- 紀錄卡（日期都查證過；鹿林巡天是一段時間） ----------
  const RECORDS = [
    { id: 'lulin', date: '2006–2009' },  // 中央大學鹿林巡天：發現 800 多顆小行星
    { id: 'rh120', date: '2006-09-14' }, // 卡塔利娜巡天發現 2006 RH120，第一個確認的迷你月亮
    { id: 'j002', date: '2002-09-03' },  // 業餘天文學家 Bill Yeung 發現 J002E3（阿波羅 12 號第三節）
    { id: 'so', date: '2020-09-17' },    // 泛星計畫發現 2020 SO（1966 年的半人馬座火箭）
    { id: 'qq8', date: '2026-08-20' },   // 匈牙利的薩內茨基發現 Sar2901＝2026 QQ8（世界時是 19 日深夜）
    { id: 'rosetta', date: '2007-11-09' }, // 小行星中心收回 2007 VN84：其實是羅塞塔號太空船
  ];

  const api = {
    rng, MOON_KM, MOON_DIAM_KM, SRP, SIZE_M, PERIOD_DAYS, YEAR_DAYS, PREV_PASS, NEXT_PASS, NAKED_EYE, MAG_FOUND, MAG_LATE, brighter,
    ROCK_AM, SHELL_AM, accel, FAN_SCALE, fanDrift,
    NIGHTS, MIN_NIGHTS, NOISE, PUSH, CASES, kase, trackPoint, separation, observe, closer, enough, judge,
    MAX_STRIKES, HUNT, hunt, caseOf, heading, blinkPos, starField, classify, brightness, rating, RECORDS,
    DAYS, LOOP, CLOSEST, CAPTURE, ESCAPE, FOUND, CONFIRM, R_APO, dateKey, pos, distKm, captured, MISSIONS, mission,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MinimoonModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
