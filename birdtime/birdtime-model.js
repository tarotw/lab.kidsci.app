// 候鳥的萬里長征——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「萬里長征」：當一隻候鳥。起飛前吃胖存油（脂肪就是燃料），飛越大洋時按住拍翅膀往上、放開滑翔、往下俯衝；
//   順風省力又快、逆風又慢又累；海鳥可以碰海面抓魚、喝海水（鹽腺把鹽排掉），信天翁貼著浪滑翔幾乎不用拍翅膀；
//   最重要的規則：抵達的日子要對上食物高峰——太早到沒東西吃，太晚到寶寶孵出來時毛毛蟲已經變成蛾飛走了。
//   第 4 關：春天變暖，毛毛蟲高峰提早，可是斑姬鶲在非洲看白天長短出發，只能飛快一點追上（真實的食物網脫節）。
//   第 5 關：2022 年斑尾鷸 B6 不停歇 11 天，從阿拉斯加飛到塔斯馬尼亞。
// 玩法二「鳥類研究站」：蛋的大小、梨形蛋、隱花色素、食物高峰配對（舊實驗「候鳥與食物高峰」）。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 飛行（高度 0＝海面、1＝最高；距離用「格」，沒有風時每秒飛 1 格） ----------
  const CLIMB = 0.42;     // 拍翅膀：每秒往上
  const SINK = 0.10;      // 滑翔：每秒往下一點點
  const DIVE = 0.55;      // 俯衝：每秒往下
  const BASE = 1.0;       // 飛行每秒花的油（脂肪）
  const FLAP = 2.4;       // 拍翅膀每秒多花
  const FAT_MAX = 100;
  const WAVE_LIFT = 0.12; // 信天翁：貼著浪（0.18 以下）滑翔，會被浪上的風托起來
  const WAVE_TOP = 0.18;
  const WAVE_BAND = 0.3;  // 0.3 以下：動態滑翔加速
  const SURF = 0.025;     // 碰到海面
  const STORM_W = -0.8, STORM_BURN = 2.2;
  const HEAT_BURN = 1.2;  // 撒哈拉低空好熱
  const FISH_E = 14, FISH_R = 0.9;
  // 鹽腺（信天翁）：喝海水補水，鹽也跟著進來；鹽腺每秒把一些鹽排掉
  const DRINK_W = 40, DRINK_S = 30, GLAND = 8, THIRST = 2.0;

  // ---------- 吃胖（起飛前） ----------
  const BUG_EVERY = 0.42, BUG_LIFE = 1.9, BUG_R = 0.1;

  // ---------- 關卡 ----------
  // L：航程（格）、dps：每秒過幾天、d0：開始的日子（一年的第幾天）
  // fat：起飛前吃胖 {dps 每秒過幾天, bite 每隻蟲多少油, need 建議的油量, cue 白天長度一到就出發, max 最晚}
  // timing：'peak' 對上食物高峰（lag＝抵達到寶寶孵出的天數、peak 高峰、wd 半寬）、'deadline' 期限前回到、'record' 跟紀錄比
  // land：陸地的區段；winds：{p:[a,b], y:[c,d], w, storm?/calm?}；storms：雷雨雲 {p, y, r}；heat：撒哈拉低空的區段
  const LEVELS = [
    { id: 'plover', bird: 'plover', L: 40, dps: 0.075, d0: 110, F0: 15, gNom: 1.2,
      fat: { dps: 1.6, bite: 4, need: 55, max: 30 },
      timing: 'peak', lag: 30, peak: 160, wd: 12,
      land: [[-6, 2], [37, 48]],
      winds: [{ p: [0, 40], y: [0.35, 0.75], w: 0.2 }],
      storms: [] },
    { id: 'tern', bird: 'tern', L: 50, dps: 0.9, d0: 105, F0: 55, seabird: true,
      timing: 'peak', lag: 30, peak: 166, wd: 12,
      land: [[-6, 1], [47, 58]],
      winds: [
        { p: [0, 12], y: [0.55, 0.92], w: 0.6 }, { p: [0, 12], y: [0, 0.35], w: -0.3 },
        { p: [12, 25], y: [0.1, 0.42], w: 0.6 }, { p: [12, 25], y: [0.6, 1], w: -0.3 },
        { p: [25, 38], y: [0.35, 0.68], w: 0.6 }, { p: [25, 38], y: [0.8, 1], w: -0.3 },
        { p: [38, 50], y: [0.58, 0.95], w: 0.6 }, { p: [38, 50], y: [0, 0.3], w: -0.3 },
      ],
      fish: [7, 16.5, 22, 31, 41, 45.5],
      storms: [] },
    { id: 'albatross', bird: 'albatross', L: 50, dps: 0.3, d0: 0, F0: 60, seabird: true, wave: true, salt: true, base: 0.55, W0: 80,
      timing: 'deadline', deadline: 13,
      land: [[-6, 1], [47, 58]],
      winds: [{ p: [0, 50], y: [0.5, 1], w: -0.25 }],
      storms: [{ p: 18, y: 0.62, r: 0.16 }, { p: 33, y: 0.55, r: 0.17 }] },
    { id: 'flycatcher', bird: 'flycatcher', L: 55, dps: 0.6, d0: 72, F0: 20, gNom: 1.5,
      fat: { dps: 1.6, bite: 4, need: 60, cue: 96, max: 30 },
      timing: 'peak', lag: 20, peak: 137, peakOld: 149, wd: 8,
      land: [[-6, 30], [37, 66]], heat: [8, 28],
      winds: [
        { p: [0, 9], y: [0.45, 0.85], w: 0.65 }, { p: [0, 9], y: [0, 0.3], w: -0.35 },
        { p: [9, 20], y: [0.6, 0.95], w: 0.65 }, { p: [9, 20], y: [0.3, 0.5], w: -0.35 },
        { p: [20, 30], y: [0.12, 0.42], w: 0.65 }, { p: [20, 30], y: [0.6, 1], w: -0.35 },
        { p: [30, 42], y: [0.5, 0.85], w: 0.65 }, { p: [30, 42], y: [0, 0.35], w: -0.35 },
        { p: [42, 55], y: [0.6, 0.92], w: 0.65 }, { p: [42, 55], y: [0.2, 0.5], w: -0.35 },
      ],
      storms: [{ p: 25, y: 0.82, r: 0.13 }, { p: 46, y: 0.4, r: 0.11 }] },
    { id: 'godwit', bird: 'godwit', L: 60, dps: 0.28, d0: 274, F0: 35, gNom: 1.4,
      fat: { dps: 1.6, bite: 5, need: 80, storms: [[286, 289], [294, 297]], max: 30 },
      timing: 'record', record: 11.04,
      land: [[-6, 1.5], [57, 70]],
      winds: [
        { p: [0, 20], y: [0.2, 0.9], w: 0.9, storm: true }, { p: [0, 20], y: [0, 1], w: -0.2, calm: true },
        { p: [20, 42], y: [0.4, 0.7], w: 0.45 }, { p: [20, 42], y: [0, 0.3], w: -0.3 }, { p: [20, 42], y: [0.8, 1], w: -0.2 },
        { p: [42, 60], y: [0.55, 0.95], w: 0.5 }, { p: [42, 60], y: [0.2, 0.45], w: -0.2 },
      ],
      storms: [{ p: 28, y: 0.86, r: 0.12 }, { p: 37, y: 0.2, r: 0.12 }, { p: 50, y: 0.42, r: 0.11 }] },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];

  // ---------- 小工具 ----------
  const onLand = (L, p) => L.land.some(([a, b]) => p >= a && p < b);
  function stormGoAt(L, day) { return !!(L.fat && L.fat.storms && L.fat.storms.some(([a, b]) => day >= a && day < b)); }
  function inStorm(L, p, y) { for (const c of L.storms) if (Math.hypot((p - c.p) * 0.06, y - c.y) < c.r) return c; return null; }
  /** 這個位置的風：正的是順風，負的是逆風。 */
  function windAt(L, p, y, stormGo) {
    for (const b of L.winds) {
      if (b.storm && !stormGo) continue;
      if (b.calm && stormGo) continue;
      if (p >= b.p[0] && p < b.p[1] && y >= b.y[0] && y < b.y[1]) return b.w;
    }
    return 0;
  }
  const hot = (L, p, y) => !!L.heat && p >= L.heat[0] && p < L.heat[1] && y < 0.3;

  // ---------- 對上食物高峰（舊實驗：兩個一樣寬的三角形重疊） ----------
  /** 寶寶孵出的日子和食物高峰差 gap 天，寶寶吃到的比例（0–1）。 */
  const matchOf = (gap, wd) => Math.max(0, 1 - Math.abs(gap) / (2 * wd)) ** 2;
  const PASS = 0.5;
  /** 抵達第幾天要怎麼判：回傳 { ok, res, match, hatch, gap }。 */
  function judge(L, arr, departDay) {
    if (L.timing === 'peak') {
      const hatch = arr + L.lag, gap = hatch - L.peak, match = matchOf(gap, L.wd);
      return { ok: match >= PASS, res: match >= PASS ? 'done' : gap < 0 ? 'early' : 'late', match, hatch, gap };
    }
    if (L.timing === 'deadline') return { ok: arr <= L.deadline, res: arr <= L.deadline ? 'done' : 'deadline', match: null };
    return { ok: true, res: 'done', match: null, days: arr - departDay };
  }
  /** 抵達的「好日子」範圍（吃到一半以上）。 */
  function goodWindow(L) {
    if (L.timing !== 'peak') return null;
    const k = 2 * L.wd * (1 - Math.sqrt(PASS));
    return [L.peak - L.lag - k, L.peak - L.lag + k];
  }

  // ---------- 狀態 ----------
  function start(lv, seed = 7) {
    const L = level(lv);
    return {
      phase: L.fat ? 'fat' : 'fly', t: 0, tf: 0, day: L.d0, departDay: L.fat ? null : L.d0, stormGo: false,
      p: 0, y: L.fat ? 0.55 : 0.6, vy: 0, F: L.F0, W: L.W0 || 0, S: 0, maxS: 0, drinking: false, wet: false,
      bugs: [], bugT: 0, eaten: 0, seed, r: seed, fish: (L.fish || []).map((p) => ({ p, got: false })), gotFish: 0,
      g: 1, gEst: L.gNom || 1, w: 0, inStorm: false, stormHits: 0, hot: false, lift: false,
      res: null, arr: null, verdict: null, flapT: 0, minF: L.F0,
    };
  }
  function rand(s) { s.r = (Math.imul(s.r, 1664525) + 1013904223) >>> 0; return s.r / 4294967296; }
  /** 吃胖的時候：照現在的日子出發，大約第幾天到。 */
  function predictArrival(L, s) {
    if (s.phase === 'fat') return s.day + L.L / (L.gNom || 1) * L.dps;
    return s.day + Math.max(0, L.L - s.p) / Math.max(0.3, s.gEst) * L.dps;
  }

  /** 一小步。inp：{ flap, dive, peck: 0–1（點到的位置）或 null, go: 出發 }。 */
  function step(s0, inp, dt, lv) {
    if (s0.res) return s0;
    const L = level(lv), s = { ...s0, bugs: s0.bugs.map((b) => ({ ...b })), fish: s0.fish.map((f) => ({ ...f })) };
    s.t += dt;
    if (s.phase === 'fat') {
      const fz = L.fat;
      s.tf += dt; s.day += fz.dps * dt;
      // 蟲從泥地裡冒出來
      s.bugT += dt;
      while (s.bugT >= BUG_EVERY) { s.bugT -= BUG_EVERY; s.bugs.push({ x: 0.1 + rand(s) * 0.8, y: rand(s), age: 0, id: Math.floor(rand(s) * 1e9) }); }
      for (const b of s.bugs) b.age += dt;
      s.bugs = s.bugs.filter((b) => b.age < BUG_LIFE);
      if (inp.peck != null) {
        let best = null;
        for (const b of s.bugs) { const d = Math.hypot(b.x - inp.peck, (b.y - (inp.peckY ?? b.y)) * 0.25); if (d < BUG_R && (!best || d < best.d)) best = { b, d }; }
        if (best) { s.bugs = s.bugs.filter((b) => b !== best.b); s.F = Math.min(FAT_MAX, s.F + fz.bite); s.eaten++; s.lastBite = best.b.x; }
      }
      const cueGo = fz.cue && s.day >= fz.cue;
      if ((inp.go && !fz.cue) || cueGo || s.tf >= fz.max) {
        s.phase = 'fly'; s.departDay = s.day; s.stormGo = stormGoAt(L, s.day); s.cueGo = !!cueGo; s.bugs = []; s.vy = 0;
      }
      return s;
    }
    // ---------- 飛 ----------
    s.day += L.dps * dt;
    const flap = !!inp.flap && !inp.dive, dive = !!inp.dive && !inp.flap;
    const storm = inStorm(L, s.p, s.y);
    s.inStorm = !!storm; if (storm && !s0.inStorm) s.stormHits++;
    let w = windAt(L, s.p, s.y, s.stormGo);
    if (storm) w += STORM_W;
    const wave = !!L.wave && s.y < WAVE_BAND;
    if (wave) w += 0.45;
    s.w = w; s.g = Math.max(0.2, 1 + w);
    s.gEst += (s.g - s.gEst) * Math.min(1, dt / 2.5);
    s.lift = !!L.wave && s.y < WAVE_TOP && !flap && !dive;
    s.vy = flap ? CLIMB : dive ? -DIVE : s.lift ? WAVE_LIFT : -SINK;
    if (storm) s.vy += Math.sin(s.t * 9) * 0.35;
    s.y += s.vy * dt;
    s.hot = hot(L, s.p, s.y);
    const burn = ((L.base ?? BASE) + (flap ? FLAP : 0) + (storm ? STORM_BURN : 0) + (s.hot ? HEAT_BURN : 0)) * dt;
    s.F -= burn; s.flapT += flap ? dt : 0;
    let g = s.g;
    // 碰到海面或地面
    s.drinking = false; s.wet = false;
    if (s.y <= SURF) {
      if (L.seabird) {
        s.y = Math.max(0, s.y); if (s.vy < 0) s.vy = 0; s.wet = true;
        if (!L.wave) g *= 0.5;   // 燕鷗貼在海面上，濕翅膀拖著跑，速度只剩一半：要拍翅膀飛上去找順風
        for (const f of s.fish) if (!f.got && Math.abs(f.p - s.p) < FISH_R) { f.got = true; s.gotFish++; s.F = Math.min(FAT_MAX, s.F + FISH_E); }
        if (L.salt) { s.drinking = true; s.W = Math.min(100, s.W + DRINK_W * dt); s.S += DRINK_S * dt; }
      } else if (onLand(L, s.p)) { s.y = SURF; if (s.vy < 0) s.vy = 0; g *= 0.5; }
      else { s.y = 0; s.res = 'sea'; }
    }
    if (s.y > 1) { s.y = 1; s.vy = Math.min(0, s.vy); }
    s.g = g;
    s.p += g * dt;
    if (L.salt) { s.W -= THIRST * dt; s.S = Math.max(0, s.S - GLAND * dt); s.maxS = Math.max(s.maxS, s.S); }
    s.minF = Math.min(s.minF, s.F);
    if (s.res) return s;
    if (s.F <= 0) { s.F = 0; s.res = 'fuel'; }
    else if (L.salt && s.S >= 100) s.res = 'salt';
    else if (L.salt && s.W <= 0) { s.W = 0; s.res = 'thirst'; }
    else if (s.p >= L.L) {
      s.p = L.L; s.arr = s.day; s.verdict = judge(L, s.day, s.departDay); s.res = s.verdict.res; s.phase = 'end';
    }
    return s;
  }

  // ---------- 隊長示範／自動過關 ----------
  /** 吃胖的時候：要不要出發。 */
  function readyToGo(L, s) {
    const fz = L.fat;
    if (fz.storms) return s.F >= fz.need && stormGoAt(L, s.day) && stormGoAt(L, s.day + 0.6);
    if (fz.cue) return false;
    const win = goodWindow(L), arr = predictArrival(L, s);
    return s.F >= fz.need && win && arr >= (win[0] + win[1]) / 2 - 0.5;
  }
  /** 選一個高度：風最順、避開雷雨雲和撒哈拉的熱空氣；陸鳥不要太貼近海面。 */
  function bestAlt(L, s) {
    let best = s.y, bestV = -1e9;
    for (let y = 0.08; y <= 0.96; y += 0.04) {
      let v = 0;
      for (const ahead of [0.5, 2, 3.5]) {
        const pp = s.p + ahead;
        v += windAt(L, pp, y, s.stormGo) + windAt(L, pp, y - 0.06, s.stormGo) + windAt(L, pp, y + 0.06, s.stormGo);
        if (inStorm(L, pp, y) || inStorm(L, pp, y + 0.06) || inStorm(L, pp, y - 0.06)) v -= 6;
        if (hot(L, pp, y)) v -= 1.5;
      }
      if (!L.seabird && y < 0.16) v -= 2;
      v -= Math.abs(y - s.y) * 0.6;
      if (v > bestV) { bestV = v; best = y; }
    }
    return best;
  }
  function autopilot(s, lv) {
    const L = level(lv);
    if (s.phase === 'fat') {
      let peck = null, peckY = null;
      if ((s.t * 10 | 0) % 3 === 0) { const b = s.bugs.filter((x) => x.age > 0.25).sort((a, c) => a.age - c.age)[0]; if (b) { peck = b.x; peckY = b.y; } }
      return { peck, peckY, go: readyToGo(L, s) };
    }
    let target;
    if (L.wave) {
      target = 0.12;
      if (s.W < 35 && s.S < 45) target = -1;
    } else {
      target = bestAlt(L, s);
      if (L.fish && s.F < 85) { const f = s.fish.find((x) => !x.got && x.p - s.p > 0 && x.p - s.p < 2.2); if (f) target = -1; }
    }
    if (L.wave && s.inStorm) target = 0.1;
    const flap = s.y < target, dive = target < 0 ? s.y > 0 : s.y > target + 0.07;
    return { flap, dive, peck: null, go: false };
  }

  // ---------- 星星 ----------
  const STAR_F = [25, 25, 25, 15, 20];
  function bonus(s, lv) {
    const L = level(lv), v = s.verdict;
    if (L.id === 'plover' || L.id === 'tern') return !!v && v.match >= 0.85;
    if (L.id === 'albatross') return s.maxS < 70;
    if (L.id === 'flycatcher') return !!v && v.match >= 0.6;
    return !!v && v.days <= L.record;
  }
  function stars(s, lv) {
    if (s.res !== 'done') return 0;
    return 1 + (s.F >= STAR_F[clamp(lv | 0, 0, 4)] ? 1 : 0) + (bonus(s, lv) ? 1 : 0);
  }

  // ---------- 日子 ----------
  const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  /** 一年的第幾天（1 月 1 日＝第 1 天）換成「月/日」。 */
  function md(doy) { let d = Math.max(1, Math.floor(doy)); let m = 0; while (m < 11 && d > MD[m]) { d -= MD[m]; m++; } return [m + 1, d]; }

  // ---------- 玩法二：研究站 ----------
  // 蛋的大小（長度，公分；大約值）
  const EGGS = [{ id: 'hummer', cm: 0.7 }, { id: 'sparrow', cm: 2 }, { id: 'hen', cm: 6 }, { id: 'ostrich', cm: 15 }];
  // 梨形蛋：在斜斜的岩架上被風推，圓蛋滾下去，梨形蛋比較穩
  const PEAR_SLOPE = 30;
  /** 蛋被推了之後滾多遠（遊戲設定）：圓蛋滾很遠，梨形蛋接觸面多、比較快停下來。 */
  const rollOff = (shape, push) => (shape === 'round' ? 1.6 * push : 0.35 * push);
  // 隱花色素：三回合，把頭轉到磁場的方向
  const MAG_ROUNDS = [35, -60, 120];
  const MAG_TOL = 9;
  // 食物高峰配對（舊實驗）：食物高峰 F＝60−4×溫差＋平移；寶寶需要的高峰 N＝抵達＋20＋平移
  const PK = { width: 12, total: 120, lag: 20, sens: 4 };
  const foodPeak = (temp, shift = 0) => 60 - PK.sens * temp + shift;
  const needPeak = (arrival, shift = 0) => arrival + PK.lag + shift;
  const overlap = (gap) => PK.total * Math.max(0, 1 - Math.abs(gap) / (2 * PK.width)) ** 2;
  const rate = (day, c) => 10 * Math.max(0, 1 - Math.abs(day - c) / PK.width);
  const PEAK_TASKS = [{ temp: 0, goal: 0.9 }, { temp: 3, goal: 0.9 }];

  // ---------- 收集卡 ----------
  const RECORDS = [{ id: 'plover' }, { id: 'tern' }, { id: 'albatross' }, { id: 'flycatcher' }, { id: 'b6' }, { id: 'oops' }, { id: 'egg' }, { id: 'pear' }, { id: 'mag' }, { id: 'peak' }];

  const api = { CLIMB, SINK, DIVE, BASE, FLAP, FAT_MAX, WAVE_LIFT, WAVE_TOP, WAVE_BAND, SURF, STORM_W, STORM_BURN, HEAT_BURN, FISH_E, FISH_R,
    DRINK_W, DRINK_S, GLAND, THIRST, BUG_EVERY, BUG_LIFE, BUG_R, LEVELS, level, onLand, stormGoAt, inStorm, windAt, hot, matchOf, PASS, judge, goodWindow,
    start, predictArrival, step, readyToGo, bestAlt, autopilot, STAR_F, bonus, stars, md,
    EGGS, PEAR_SLOPE, rollOff, MAG_ROUNDS, MAG_TOL, PK, foodPeak, needPeak, overlap, rate, PEAK_TASKS, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BirdtimeModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
