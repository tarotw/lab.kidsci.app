'use strict';
// 最熱的行星：水星黃昏線探測車、金星 13 號挑戰、金星的雲和地面怎麼轉（純函式，可以用 node 測，畫面在 hotplanet.js）。
(function (root) {
  // ---------- 冰火探測車（水星的黃昏線） ----------
  // 單位是「遊戲格」和秒，不是公里：真的黃昏線在水星赤道大約是走路的速度，這裡快轉了很多倍。
  const MERC_DAY = 430;      // 水星白天的地面大約 430°C（NASA）
  const MERC_NIGHT = -180;   // 水星晚上大約 −180°C（NASA）
  const VENUS_T = 467;       // 金星表面大約 460 多度，白天晚上都一樣（NASA 寫大約 467°C）
  const LINE_T = 20;         // 黃昏線上的地面（遊戲設定：剛好不冷不熱）
  const HEAT_K = 0.5;        // 探測車的溫度每秒往地面溫度靠近多少（遊戲設定）
  const FRY = 150, FREEZE = -90;       // 探測車超過 150 度烤焦、低於 −90 度凍壞（遊戲設定）
  const WARM = 70, CHILL = -30;        // 超過這個範圍就亮警告（遊戲設定）
  const V_FWD = 92, V_BACK = 64, V_ACC = 3.2;   // 探測車最快往前、往後的速度，和多快加速
  const JUMP_V = 265, GRAV = 440;      // 跳起來的速度和往下拉的力量（遊戲設定）
  const STUCK_T = 1.4;                 // 掉進坑要爬多久才出得來
  const PICK_R = 26;                   // 碰到樣本多近才撿得到
  const LEVELS = [
    { id: 'dusk', planet: 'mercury', len: 760, band: 170, sun: 38, holes: [], ridges: [], samples: [[200, 0], [430, 0], [630, 0]] },
    { id: 'wrinkle', planet: 'mercury', len: 1060, band: 160, sun: 40,
      holes: [[230, 36], [610, 40], [905, 38]], ridges: [[400, 120, 34], [740, 100, 40]],
      samples: [[248, 70], [460, 34], [924, 70]] },
    { id: 'backward', planet: 'mercury', len: 1080, band: 150, sun: 40,
      holes: [[250, 38], [880, 40]], ridges: [[690, 110, 38]],
      samples: [[269, 70], [400, 0], [900, 70]],
      // 太陽倒退：第 t0 秒開始變慢，倒退 back 倍的速度，維持到 t1，再慢慢恢復（遊戲把真的幾天縮成幾秒）
      reverse: { t0: 11, ramp: 1.3, hold: 3.4, back: -0.85 } },
    { id: 'venera', planet: 'venus' },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const smooth = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  /** 地面溫度（°C）：d＝探測車離黃昏線多遠（正的＝往白天那邊，負的＝往黑夜那邊）。 */
  function groundTemp(d, band) {
    if (d >= 0) return LINE_T + (MERC_DAY - LINE_T) * smooth(d / band);
    return LINE_T + (MERC_NIGHT - LINE_T) * smooth(-d / band);
  }
  /** 地面溫度在 [lo, hi] 之間的那一段（畫成綠色帶）。 */
  function comfortZone(band, lo = CHILL, hi = WARM) {
    const inv = (f) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (smooth(m) < f) a = m; else b = m; } return (a + b) / 2; };
    return [-band * inv((LINE_T - lo) / (LINE_T - MERC_NIGHT)), band * inv((hi - LINE_T) / (MERC_DAY - LINE_T))];
  }
  /** 太陽（黃昏線）在第 t 秒的速度。倒退那一關會停下來、倒退、再往前。 */
  function sunSpeed(t, lv) {
    const r = lv.reverse; if (!r) return lv.sun;
    const a = r.t0, b = a + r.ramp, c = b + r.hold, d = c + r.ramp;
    let f = 1;
    if (t >= a && t < b) f = 1 + (r.back - 1) * smooth((t - a) / r.ramp);
    else if (t >= b && t < c) f = r.back;
    else if (t >= c && t < d) f = r.back + (1 - r.back) * smooth((t - c) / r.ramp);
    return lv.sun * f;
  }
  const sunReversing = (t, lv) => sunSpeed(t, lv) < 0;
  /** 地面高度：皺紋懸崖上面比較高；坑回傳 null。 */
  function groundAt(x, lv) {
    for (const [hx, w] of lv.holes) if (x > hx && x < hx + w) return null;
    for (const [rx, w, h] of lv.ridges) if (x >= rx && x <= rx + w) return h;
    return 0;
  }
  function start(i) {
    const lv = level(i);
    const mid = comfortZone(lv.band || 160);
    return { x: 0, y: 0, v: 0, vy: 0, tx: -(mid[0] + mid[1]) / 2, t: 0, R: LINE_T, stuck: 0, air: false, bumps: 0, warned: false, got: [], ev: [] };
  }
  /** 往前算 dt 秒。input：drive（-1 倒車、0 停、1 前進）、jump（這一格按了跳）。回傳新的狀態，不改舊的。ev 是這一格發生的事。 */
  function step(s, input, dt, lv) {
    const n = { ...s, got: s.got, t: s.t + dt, ev: [] };
    n.tx = s.tx + sunSpeed(s.t, lv) * dt;
    // 溫度：探測車慢慢變成地面的溫度
    const T = groundTemp(s.x - n.tx, lv.band);
    n.R = s.R + (T - s.R) * Math.min(1, HEAT_K * dt);
    if (n.R > WARM || n.R < CHILL) n.warned = true;
    if (s.stuck > 0) {   // 卡在坑裡：慢慢爬出來，爬出來就到坑的另一邊
      n.stuck = Math.max(0, s.stuck - dt); n.v = 0;
      if (n.stuck === 0) { const h = lv.holes.find(([hx, w]) => s.x > hx && s.x < hx + w); if (h) n.x = h[0] + h[1] + 1; n.y = 0; n.ev.push('out'); }
      return n;
    }
    const want = (input.drive || 0) > 0 ? V_FWD : (input.drive || 0) < 0 ? -V_BACK : 0;
    n.v = s.v + (want - s.v) * Math.min(1, V_ACC * dt);
    if (input.jump && !s.air) { n.vy = JUMP_V; n.air = true; n.ev.push('jump'); }
    let nx = s.x + n.v * dt;
    if (nx < -40) { nx = -40; n.v = 0; }
    // 撞到皺紋懸崖的牆
    for (const [rx, w, h] of lv.ridges) {
      const y = n.air ? s.y : s.y;
      if (s.x < rx && nx >= rx && y < h - 0.5) { nx = rx - 0.5; if (Math.abs(n.v) > 8) { n.ev.push('bump'); n.bumps = s.bumps + 1; } n.v = 0; }
      if (s.x > rx + w && nx <= rx + w && y < h - 0.5) { nx = rx + w + 0.5; if (Math.abs(n.v) > 8) { n.ev.push('bump'); n.bumps = s.bumps + 1; } n.v = 0; }
    }
    n.x = nx;
    const g = groundAt(n.x, lv);
    if (n.air) {
      n.vy = (n.air ? n.vy : 0) - GRAV * dt; n.y = s.y + n.vy * dt;
      if (g !== null && n.y <= g && n.vy < 0) { n.y = g; n.vy = 0; n.air = false; n.ev.push('land'); }
      if (g === null && n.y <= -6) { n.air = false; n.vy = 0; n.y = -30; n.stuck = STUCK_T; n.v = 0; n.bumps = s.bumps + 1; n.ev.push('fall'); }
    } else if (g === null) { n.y = -30; n.stuck = STUCK_T; n.v = 0; n.bumps = s.bumps + 1; n.ev.push('fall'); }
    else if (g < s.y) { n.air = true; n.vy = 0; }   // 從懸崖上開下來
    else n.y = g;
    // 撿樣本
    lv.samples.forEach(([sx, sy], k) => {
      if (n.got.includes(k)) return;
      if (Math.abs(n.x - sx) < PICK_R && Math.abs(n.y + 18 - (sy + 16)) < 34) { n.got = [...n.got, k]; n.ev.push(`sample${k}`); }
    });
    return n;
  }
  /** 有沒有結束：hot 烤焦、cold 凍壞、win 到終點。 */
  function checkEnd(s, lv) {
    if (s.R >= FRY) return 'hot';
    if (s.R <= FREEZE) return 'cold';
    if (s.x >= lv.len && s.stuck === 0) return 'win';
    return null;
  }
  /** 幾顆星：到終點 1 顆，樣本全撿 +1，一直沒有亮警告 +1。 */
  const roverStars = (s, lv) => 1 + (s.got.length >= lv.samples.length ? 1 : 0) + (s.warned ? 0 : 1);
  /** 隊長示範：待在黃昏線旁邊、坑和懸崖前面先跳。 */
  function autopilot(s, lv) {
    const mid = comfortZone(lv.band), target = s.tx + (mid[0] + mid[1]) / 2;
    const ahead = target + (sunSpeed(s.t, lv) > 0 ? 4 : -4) - s.x;
    const drive = ahead > 6 ? 1 : ahead < -10 ? -1 : 0;
    let jump = false;
    if (!s.air && s.stuck === 0 && Math.abs(s.v) > 15) {
      const dir = Math.sign(s.v), reach = 4 + Math.abs(s.v) * 0.12;
      for (const [hx, w] of lv.holes) { const edge = dir > 0 ? hx : hx + w, dist = (edge - s.x) * dir; if (dist > 0 && dist < reach) jump = true; }
      for (const [rx, w, h] of lv.ridges) { const edge = dir > 0 ? rx : rx + w, dist = (edge - s.x) * dir; if (dist > 0 && dist < reach && s.y < h) jump = true; }
    }
    if (!s.air && s.stuck === 0 && drive && lv.ridges.some(([rx, w, h]) => s.y < h && ((drive > 0 && rx - s.x > 0 && rx - s.x < 3) || (drive < 0 && s.x - rx - w > 0 && s.x - rx - w < 3)))) jump = true;   // 卡在牆前面
    return { drive, jump };
  }
  /** 從頭跑到尾：policy(s, lv) 回傳 {drive, jump}。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i);
    let s = start(i);
    for (let k = 0; k < 60 * 120; k++) {
      s = step(s, policy(s, lv), dt, lv);
      const end = checkEnd(s, lv);
      if (end) return { result: end, s };
    }
    return { result: 'timeout', s };
  }

  // ---------- 金星 13 號（1982 年 3 月 1 日落地） ----------
  const LANDER_MIN = 127;     // 金星 13 號在地面上撐了大約 127 分鐘
  const DESIGN_MIN = 32;      // 原本只設計撐大約 32 分鐘
  const MIN_PER_SEC = 10;     // 畫面上 1 秒＝10 分鐘（遊戲設定）
  const PHOTO_MIN = 15;       // 每傳一張照片要 15 分鐘（遊戲設定），拍糊了也一樣
  const DRILL_MIN = 20;       // 鑽一份土壤要按住 20 分鐘（遊戲設定）
  const SCAN_SEC = 3.4;       // 相機從左掃到右再掃回來要幾秒（遊戲設定）
  const AIM = 0.12;           // 相機對準目標多近才拍得清楚
  const TARGETS = [{ id: 'rock', p: -0.6 }, { id: 'soil', p: 0.3 }, { id: 'horizon', p: 0.78 }];
  const STAR3_MIN = 95;       // 95 分鐘以內完成：第三顆星
  /** 相機掃到哪裡（-1 左邊到 1 右邊，來回）。 */
  function scanPos(t) { const u = ((t / SCAN_SEC) % 1 + 1) % 1; return u < 0.5 ? -1 + 4 * u : 3 - 4 * u; }
  /** 按下快門：對準哪個還沒拍的目標（沒有就回傳 null＝拍糊了）。 */
  function aimed(t, done = []) { const p = scanPos(t); const hit = TARGETS.find((g) => !done.includes(g.id) && Math.abs(g.p - p) < AIM); return hit ? hit.id : null; }
  const heatOf = (min) => Math.min(1, Math.max(0, min / LANDER_MIN));
  const alive = (min) => min < LANDER_MIN;
  /** 最快要幾分鐘做完（不算等相機對準）。 */
  const minWork = () => TARGETS.length * PHOTO_MIN + DRILL_MIN;
  function veneraStars(min, blurry) { return 1 + (blurry === 0 ? 1 : 0) + (min <= STAR3_MIN ? 1 : 0); }

  // ---------- 真實事件的紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'venera12', date: '1978-12-21' },   // 金星 12 號落地，鏡頭蓋打不開，沒拍到地面照片（失敗也能拿）
    { id: 'venera13', date: '1982-03-01' },   // 金星 13 號落地，撐了 127 分鐘，第一批地面彩色照片
    { id: 'messenger', date: '2011-03-18' },  // 信使號成為第一艘繞水星轉的太空船
    { id: 'scarp', date: '2014-03-16' },      // 信使號的資料：水星在縮小，皺出好幾千條懸崖
    { id: 'rover', date: '2026-03' },         // 夏威夷大學在月球與行星科學會議提出「跟著黃昏線走」的水星探測車
  ];

  // ---------- 飆車的雲 ----------
  const CLOUD_DAYS = 4;       // 雲大約 4 個地球日繞金星一圈（超級旋轉）
  const SPIN_DAYS = 243;      // 金星的地面 243 個地球日才轉一圈（而且是倒著轉）
  const YEAR_DAYS = 224.7;    // 金星繞太陽一圈
  const SOLAR_DAY = 1 / (1 / SPIN_DAYS + 1 / YEAR_DAYS);   // 日出到下一次日出，大約 117 天
  const ROUND_DAYS = [1, 2, 3];                            // 三次找著陸器，各過幾天（遊戲設定）
  // 從北極上空往下看：畫面角度往順時針增加（canvas 的 y 朝下）。金星倒著轉＝順時針；雲也順時針，但快很多。
  const groundAngle = (t, a0 = 0) => a0 + (2 * Math.PI * t) / SPIN_DAYS;
  const cloudAngle = (t, a0 = 0) => a0 + (2 * Math.PI * t) / CLOUD_DAYS;
  const sunAngle = (t, a0 = 0) => a0 - (2 * Math.PI * t) / YEAR_DAYS;     // 繞太陽公轉，太陽的方向逆時針慢慢移
  const cloudLaps = (days) => Math.floor(days / CLOUD_DAYS + 1e-9);
  const groundTurns = (days) => days / SPIN_DAYS;
  const RACE_LAPS = SPIN_DAYS / CLOUD_DAYS;                // 地面轉一圈，雲大約跑 60 圈
  const RACE_CHOICES = [1, 6, 60];
  const raceAnswer = () => RACE_CHOICES.reduce((a, c) => (Math.abs(c - RACE_LAPS) < Math.abs(a - RACE_LAPS) ? c : a));
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  /** 找著陸器的四個圓圈：從著陸器的位置開始，每隔 90 度一個。雲過 n 天剛好跑到第 n 個。 */
  const spotAngles = (landerA) => [0, 1, 2, 3].map((k) => landerA + (k * Math.PI) / 2);
  /** 過了 days 天，原本在著陸器正上方的雲，現在跑到第幾個圓圈附近。 */
  function cloudSpot(days) { const shift = 2 * Math.PI * days * (1 / CLOUD_DAYS - 1 / SPIN_DAYS); return ((Math.round(shift / (Math.PI / 2)) % 4) + 4) % 4; }

  const api = {
    MERC_DAY, MERC_NIGHT, VENUS_T, LINE_T, HEAT_K, FRY, FREEZE, WARM, CHILL, V_FWD, V_BACK, JUMP_V, GRAV, STUCK_T, LEVELS, level,
    groundTemp, comfortZone, sunSpeed, sunReversing, groundAt, start, step, checkEnd, roverStars, autopilot, simulate,
    LANDER_MIN, DESIGN_MIN, MIN_PER_SEC, PHOTO_MIN, DRILL_MIN, SCAN_SEC, AIM, TARGETS, STAR3_MIN, scanPos, aimed, heatOf, alive, minWork, veneraStars, RECORDS,
    CLOUD_DAYS, SPIN_DAYS, YEAR_DAYS, SOLAR_DAY, ROUND_DAYS, groundAngle, cloudAngle, sunAngle, cloudLaps, groundTurns, RACE_LAPS, RACE_CHOICES, raceAnswer, wrap, spotAngles, cloudSpot,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HotplanetModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
