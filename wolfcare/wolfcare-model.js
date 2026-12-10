'use strict';
// 蜘蛛媽媽的規則和數字：狼蛛媽媽帶卵囊曬太陽、背著寶寶走路（跑太快寶寶會掉、停下來寶寶會沿著腳爬回來），
// 大蟻蛛媽媽抓蟲做「蜘蛛奶」餵寶寶、舉起前腳裝成螞蟻（Chen 等人 2018 的 40 天）。純函式，可以用 node 測，畫面在 wolfcare.js。
// 單位是「遊戲格」和秒，飽足、奶量、溫暖都是 0–100 的遊戲數字，不是真的測量值。
(function (root) {
  // ---------- 狼蛛媽媽：走路 ----------
  const VMAX = 4;          // 最快（格／秒）
  const ACC = 5;           // 按住時每秒加速
  const BRAKE = 7;         // 放開時每秒減速
  const BABY_V = 1.1;      // 掉下去的寶寶跑回來的速度（格／秒）
  const REACH = 0.45;      // 寶寶跑到媽媽腳邊，就沿著腳爬回背上
  const LOST = 5;          // 落後超過這麼遠，寶寶就跟丟了（走散）
  const SAFE = { 1: 2.2, 2: 1.5 };      // 小石頭／大樹枝：比這個速度慢走過去，背上的寶寶不會掉
  const FALL_K = 3.5;                   // 超過安全速度每 1 格／秒，會多掉幾隻
  const SAC_DROP = { 1: 4.1, 2: 3.0 };  // 卵囊被震掉的速度（只有第 1 關；小石頭只會晃，大樹枝才會撞掉）
  const SUN_RATE = 14;     // 停在太陽下，卵囊每秒變暖多少
  const COOL = 0.6;        // 在陰影裡每秒變冷多少
  const STILL = 0.35;      // 比這個慢才算停下來曬太陽

  // ---------- 大蟻蛛媽媽：餵奶 ----------
  const DAY = 1.4;         // 遊戲裡一天是幾秒
  const DRAIN = 7;         // 寶寶每秒餓多少（飽足 0–100）
  const FORAGE_HELP = 3.5; // 第 20 天以後寶寶也會自己抓蟲，餓得比較慢
  const FEED_GAIN = 25;    // 餵奶時每隻寶寶每秒多飽多少
  const FEED_USE = 20;     // 餵奶時每秒用掉多少奶（寶寶全部都餓的時候）
  const POUNCE = 30;       // 撲到一隻蟲，奶多多少
  const POUNCE_T = 0.55;   // 撲一次要幾秒（媽媽離開，不能餵奶）
  const BUG_EVERY = 2.2, BUG_LIFE = 4.6, BUG_MAX = 3;
  const WARN = 1.6;        // 大跳蛛探頭（警告）幾秒
  const LOOK = 1.4;        // 大跳蛛盯著看幾秒
  const SEEN = 0.35;       // 盯著看的時候沒舉前腳超過這麼久，就被看穿

  const LEVELS = [
    { id: 'sac', kind: 'walk', len: 34, time: 45, babies: 0, sac: true, warmNeed: 90,
      bumps: [[6, 1], [14, 2], [19, 1], [28, 2]], sun: [[8.5, 12], [21, 24.5]] },
    { id: 'ride', kind: 'walk', len: 40, time: 55, babies: 24, need: 20,
      bumps: [[6, 1], [11, 2], [16, 1], [22, 2], [27, 1], [33, 2]] },
    { id: 'rain', kind: 'walk', len: 52, time: 34, babies: 30, need: 25,
      bumps: [[5, 1], [9, 2], [12, 1], [17, 2], [21, 1], [24, 1], [29, 2], [33, 1], [38, 2], [42, 1], [47, 2]] },
    { id: 'milk', kind: 'milk', days: 20, babies: 8, tank: 40, pred: [] },
    { id: 'chen', kind: 'milk', days: 40, babies: 8, tank: 40, pred: [8, 15, 24, 31, 35], forage: 20, wean: 38 },
  ];
  const PAR = [24, 18, 24, null, null];   // 第 1–3 關的「時間星」（秒）
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  // ---------- 走路 ----------
  function start(i) {
    const l = level(i);
    if (l.kind === 'milk') return startMilk(i);
    return { kind: 'walk', x: 0, v: 0, t: 0, warm: 0, onBack: l.babies, fallen: [], nextId: 0, lost: 0, dropped: 0, climbs: 0, wobble: 0, wobbles: 0, home: false, res: null, lastBump: null, bumps: 0 };
  }
  const inSun = (l, x) => !!l.sun && l.sun.some(([a, b]) => x >= a && x <= b);
  const running = (s) => s.fallen.filter((b) => b.st === 'run');
  function step(s0, inp, dt, i) {
    if (s0.res) return s0;
    const l = level(i);
    if (l.kind === 'milk') return stepMilk(s0, inp, dt, i);
    const s = { ...s0, fallen: s0.fallen.map((b) => ({ ...b })) };
    s.t += dt; s.wobble = Math.max(0, s.wobble - dt * 1.6); s.lastBump = null;
    if (!s.home) {
      s.v = inp && inp.go ? Math.min(VMAX, s.v + ACC * dt) : Math.max(0, s.v - BRAKE * dt);
      const x0 = s.x; s.x = Math.min(l.len, s.x + s.v * dt);
      for (const [bx, h] of l.bumps) {
        if (!(x0 < bx && s.x >= bx)) continue;
        s.bumps++; s.lastBump = { x: bx, h, v: s.v, fell: 0 };
        if (l.sac && s.v > SAC_DROP[h]) { s.res = 'sacdrop'; s.lastBump.drop = true; return s; }
        if (l.sac && s.v > SAFE[h]) { s.wobble = 1; s.wobbles++; }
        if (s.onBack > 0 && s.v > SAFE[h]) {
          const n = Math.min(s.onBack, Math.max(1, Math.round((s.v - SAFE[h]) * FALL_K)));
          s.onBack -= n; s.dropped += n; s.lastBump.fell = n;
          for (let k = 0; k < n; k++) s.fallen.push({ id: s.nextId++, x: s.x - 0.7 - ((k * 37) % 10) / 10 * 1.2, st: 'run' });   // 從媽媽的肚子後面掉下去
        }
      }
      if (s.x >= l.len) { s.home = true; s.v = 0; }
    }
    if (l.sac) {
      if (inSun(l, s.x) && s.v < STILL) s.warm = Math.min(100, s.warm + SUN_RATE * dt);
      else if (!inSun(l, s.x)) s.warm = Math.max(0, s.warm - COOL * dt);
    }
    for (const b of s.fallen) {
      if (b.st !== 'run') continue;
      b.x = Math.min(s.x - 0.1, b.x + BABY_V * dt);
      if (s.x - b.x > LOST) { b.st = 'lost'; s.lost++; }
      else if (s.x - b.x <= REACH) { b.st = 'back'; s.onBack++; s.climbs++; }
    }
    s.fallen = s.fallen.filter((b) => b.st !== 'back');
    const run = running(s).length;
    if (l.babies && s.onBack + run < l.need) { s.res = 'lost'; return s; }
    if (s.home && !run) { s.res = l.sac && s.warm < l.warmNeed ? 'cold' : 'home'; return s; }
    if (s.t >= l.time) s.res = l.id === 'rain' ? 'rain' : 'dark';
    return s;
  }
  /** 隊長示範／自動過關：大石頭前先放慢、寶寶掉了就停下來等、在太陽下停著曬。 */
  function autopilot(s, i) {
    const l = level(i);
    if (l.kind === 'milk') return autoMilk(s, i);
    if (s.home) return { go: false };
    if (l.sac) {
      const k = l.sun.findIndex(([a, b]) => s.x >= a + 0.4 && s.x <= b);
      if (k >= 0) { const goal = k === l.sun.length - 1 ? 100 : 62; if (s.warm < goal) return { go: false }; }
      const next = l.sun.find(([a]) => a > s.x);
      if (next) { const goal = l.sun.indexOf(next) === l.sun.length - 1 ? 100 : 62; if (s.warm < goal - 5 && next[0] + 0.6 - s.x < (s.v * s.v) / (2 * BRAKE) + 0.15) return { go: false }; }
    }
    const run = running(s);
    if (run.length) return { go: false };
    const next = l.bumps.find(([bx]) => bx > s.x);
    if (next) {
      const safe = SAFE[next[1]] - 0.3, d = next[0] - s.x;
      if (s.v > safe && d <= (s.v * s.v - safe * safe) / (2 * BRAKE) + 0.25) return { go: false };
      if (d < 0.9 && s.v > safe - 0.25) return { go: false };
    }
    return { go: true };
  }

  // ---------- 餵奶 ----------
  function startMilk(i) {
    const l = level(i);
    return { kind: 'milk', t: 0, day: 1, tank: l.tank, babies: Array(l.babies).fill(60), bugs: [], nextBug: 0.6, bugId: 0, pounce: 0, pounceBug: null, pounces: 0,
      feeding: false, mimic: false, pred: null, predIdx: 0, fooled: 0, minHunger: 60, sumH: 0, n: 0, res: null };
  }
  const dayOf = (t) => 1 + t / DAY;
  /** 這一天寶寶在做什麼：drop 奶滴在巢上、suck 直接吸奶、forage 出去抓蟲也回來喝奶、wean 斷奶了。 */
  function phase(s, i) {
    const l = level(i), d = s.day;
    if (l.wean && d >= l.wean) return 'wean';
    if (l.forage && d >= l.forage) return 'forage';
    return d < 8 ? 'drop' : 'suck';
  }
  /** 撲向一隻蟲（id 不給就撲最舊的那一隻）。 */
  function pounce(s0, id) {
    if (s0.res || s0.kind !== 'milk' || s0.pounce > 0 || !s0.bugs.length) return s0;
    const bug = id === undefined ? s0.bugs[0] : s0.bugs.find((b) => b.id === id);
    if (!bug) return s0;
    return { ...s0, bugs: s0.bugs.filter((b) => b !== bug), pounce: POUNCE_T, pounceBug: { ...bug }, pounces: s0.pounces + 1, tank: Math.min(100, s0.tank + POUNCE), mimic: false, feeding: false };
  }
  function stepMilk(s0, inp, dt, i) {
    if (s0.res) return s0;
    const l = level(i), s = { ...s0, babies: s0.babies.slice(), bugs: s0.bugs.slice(), pred: s0.pred && { ...s0.pred } };
    s.t += dt; s.day = dayOf(s.t);
    s.pounce = Math.max(0, s.pounce - dt); if (s.pounce <= 0) s.pounceBug = null;
    const ph = phase(s, i), free = s.pounce <= 0;
    s.mimic = !!(inp && inp.mimic) && free;
    s.feeding = !!(inp && inp.feed) && free && !s.mimic && s.tank > 0 && ph !== 'wean';
    // 蟲：每隔一段時間跳來一隻，待一下就跳走
    if (s.t >= s.nextBug) { if (s.bugs.length < BUG_MAX) s.bugs.push({ id: s.bugId++, born: s.t }); s.nextBug += BUG_EVERY; }
    s.bugs = s.bugs.filter((b) => s.t - b.born < BUG_LIFE);
    // 寶寶
    const drain = ph === 'wean' ? -6 : ph === 'forage' ? DRAIN - FORAGE_HELP : DRAIN;
    let hungry = 0;
    for (let k = 0; k < s.babies.length; k++) {
      let h = s.babies[k] - drain * dt;
      if (s.feeding && h < 100) { hungry++; h += FEED_GAIN * dt; }
      s.babies[k] = Math.min(100, h);
    }
    if (s.feeding) s.tank = Math.max(0, s.tank - FEED_USE * dt * (hungry / s.babies.length));
    // 大跳蛛
    if (!s.pred && l.pred[s.predIdx] !== undefined && s.day >= l.pred[s.predIdx]) { s.pred = { ph: 'warn', t: 0, seen: 0 }; s.predIdx++; }
    if (s.pred) {
      const p = s.pred; p.t += dt;
      if (p.ph === 'warn' && p.t >= WARN) { p.ph = 'look'; p.t = 0; }
      else if (p.ph === 'look') {
        if (!s.mimic) p.seen += dt;
        if (p.seen > SEEN) { s.res = 'spotted'; return s; }
        if (p.t >= LOOK) { p.ph = 'leave'; p.t = 0; s.fooled++; }
      } else if (p.ph === 'leave' && p.t >= 1) s.pred = null;
    }
    const lo = Math.min(...s.babies);
    s.minHunger = Math.min(s.minHunger, lo); s.sumH += s.babies.reduce((a, b) => a + b, 0) / s.babies.length; s.n++;
    if (lo <= 0) { s.res = 'hungry'; return s; }
    if (s.t >= l.days * DAY) s.res = 'grown';
    return s;
  }
  function autoMilk(s, i) {
    if (s.res) return {};
    if (s.pred && s.pred.ph !== 'leave') return { mimic: true };
    if (s.pounce > 0) return {};
    const ph = phase(s, i);
    if (s.bugs.length && s.tank < 70 && ph !== 'wean') return { pounce: s.bugs[0].id };
    if (ph !== 'wean' && Math.min(...s.babies) < 88 && s.tank > 0) return { feed: true };
    return {};
  }

  // ---------- 星星 ----------
  function stars(s, i) {
    const l = level(i);
    if (l.kind === 'milk') {
      if (s.res !== 'grown') return 0;
      return 1 + (s.minHunger >= 25 ? 1 : 0) + (s.sumH / Math.max(1, s.n) >= 55 ? 1 : 0);
    }
    if (s.res !== 'home') return 0;
    const second = l.sac ? s.wobbles === 0 : s.lost === 0;
    return 1 + (second ? 1 : 0) + (PAR[i] && s.t <= PAR[i] ? 1 : 0);
  }

  // ---------- 偵探站（第二個分頁） ----------
  // 找假螞蟻：每一回合有幾隻螞蟻、假螞蟻會不會走、會不會舉起前腳裝觸角
  const MIMIC = [{ ants: 4, move: false, raise: false }, { ants: 6, move: true, raise: false }, { ants: 7, move: true, raise: true }];
  // 牛奶的蛋白質大約每毫升 33 毫克；大蟻蛛的奶每毫升 123.9 毫克（Chen 等人 2018）
  const PROTEIN = { cow: 33, spider: 123.9 };
  const TIMES = Math.round(PROTEIN.spider / PROTEIN.cow);   // 約 4 倍
  // Chen 2018 的三組：一開始就沒有奶、第 20 天把媽媽帶走、媽媽一直照顧到長大
  const CHEN = [{ id: 'block', ans: 0 }, { id: 'away', ans: 50 }, { id: 'full', ans: 76 }];
  const CHEN_OPTS = [0, 50, 76];
  const QUIZ = [{ id: 'sac', ok: 1, n: 3 }, { id: 'fall', ok: 0, n: 3 }, { id: 'day20', ok: 1, n: 3 }];
  const RECORDS = [{ id: 'sac' }, { id: 'fall' }, { id: 'ride' }, { id: 'milk' }, { id: 'chen' }, { id: 'ant' }];

  const api = { VMAX, ACC, BRAKE, BABY_V, REACH, LOST, SAFE, FALL_K, SAC_DROP, SUN_RATE, COOL, STILL, DAY, DRAIN, FORAGE_HELP, FEED_GAIN, FEED_USE, POUNCE, POUNCE_T, BUG_EVERY, BUG_LIFE, WARN, LOOK, SEEN,
    LEVELS, PAR, level, start, step, autopilot, inSun, running, startMilk, stepMilk, autoMilk, pounce, phase, dayOf, stars, MIMIC, PROTEIN, TIMES, CHEN, CHEN_OPTS, QUIZ, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WolfcareModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
