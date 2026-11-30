'use strict';
// 帝王蟹的規則和數字：脫殼求生（吸水撐殼 → 抓時機退出來 → 軟殼躲進石縫等變硬），
// 以及偵探任務（假螃蟹的線索、百億雪蟹消失的嫌疑犯）。純函式，可以用 node 測，畫面在 kingcrab.js。
(function (root) {
  // ---------- 脫殼求生 ----------
  // 單位是「遊戲格」和秒，不是公尺。速度、時間、能量都是遊戲的設定，只保留：
  // 殼不會長大 → 要脫殼；吸水把舊殼撐開；從背後的裂縫退出來；新殼軟軟的最容易被吃；躲在石縫裡比較安全；
  // 長大要先吃夠東西；水變暖（0→3°C），雪蟹需要的能量大約變兩倍。
  const ARENA = { x0: -370, x1: 370, y0: -205, y1: 262 };
  const SPEED = { hard: 150, soft: 96 };     // 硬殼走得快；剛脫完殼的軟蟹慢吞吞（遊戲設定）
  const DEN_R = 40;                           // 離石縫中心多近算躲好
  const CRAB_R = 24;                          // 被咬到的距離（加上掠食者自己的大小）
  const BACK = 58;                            // 退出來的時候往後移多遠
  const PULLS = 4;                            // 要成功「拉」幾下才完全退出舊殼
  const SWELL_UP = 0.62, SWELL_LEAK = 0.3;    // 按住每秒吸進多少水、放開每秒漏掉多少
  const STUCK_COST = 0.26;                    // 拉錯時機卡住一次，用掉多少力氣
  const FOOD_VAL = 0.26;                      // 一份食物補多少能量
  const BASE_DRAIN = 0.034;                   // 0°C 時每秒用掉的能量
  /** 雪蟹需要的能量：水溫 0°C 時 1 倍、3°C 時 2 倍（NOAA 實驗「0→3°C 將近兩倍」的直線近似）。 */
  const need = (temp) => 1 + Math.max(0, temp) / 3;
  const LEVELS = [
    { id: 'shallow', crab: 'king', temp: 4, start: [-230, 70], dens: [[30, 185]], eat: 0, foodEvery: 0, rivals: 0,
      preds: [{ kind: 'cod', y: -40, x: 220, dir: -1, speed: 46, chase: 72, sense: 170 }], harden: 6, period: 1.9, window: 0.36, stamina: 16, par: 20 },
    { id: 'octopus', crab: 'king', temp: 4, start: [-250, 60], dens: [[-60, -150], [265, 175]], eat: 0, foodEvery: 0, rivals: 0,
      preds: [{ kind: 'octo', wps: [[40, -40], [180, 60], [40, 170], [-130, 90]], speed: 52, chase: 80, sense: 240 }], harden: 7, period: 1.65, window: 0.3, stamina: 14, par: 22 },
    { id: 'winter', crab: 'king', temp: 0, start: [0, 50], dens: [[-285, -120], [290, 160]], eat: 4, foodEvery: 3, rivals: 0,
      preds: [{ kind: 'octo', wps: [[-110, 110], [110, -90], [120, 120], [-120, -80]], speed: 46, chase: 76, sense: 210 }, { kind: 'cod', y: 40, speed: 70, chase: 90, sense: 160 }], harden: 8, period: 1.5, window: 0.26, stamina: 13, par: 38 },
    { id: 'heat2018', crab: 'snow', temp: 3, start: [0, 50], dens: [[-290, 150], [290, -120]], eat: 4, foodEvery: 3, rivals: 3,
      preds: [{ kind: 'cod', y: -40, speed: 64, chase: 88, sense: 160 }], harden: 7, period: 1.4, window: 0.24, stamina: 12, par: 40 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const drainOf = (lv) => BASE_DRAIN * need(lv.temp);
  const sizeAfter = (lv) => (lv.crab === 'snow' ? 1.12 : 1.18);   // 脫一次殼大一圈（畫面上的比例，遊戲設定）

  // 每回合都一樣的亂數（給測試和示範用）；玩的時候用時間當種子
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const tri = (u) => { const f = u - Math.floor(u); return 1 - Math.abs(f * 2 - 1); };   // 0→1→0 的來回
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function start(i, seed = 1) {
    const lv = level(i), r = rng(seed);
    const preds = lv.preds.map((p, k) => (p.kind === 'octo'
      ? { ...p, x: p.wps[0][0], y: p.wps[0][1], wp: 1, mode: 'patrol', a: 0, cool: 0 }
      : { ...p, x: p.x ?? (k % 2 ? 330 : -330), y: p.y, dir: p.dir ?? (k % 2 ? -1 : 1), mode: 'patrol', a: 0, cool: 0, ph: r() * 6 }));
    const rivals = Array.from({ length: lv.rivals }, (_, k) => ({ x: [-250, 230, -40][k], y: [-120, 30, 210][k], a: 0, munch: 0 }));
    return {
      lv: i, stage: lv.eat ? 'eat' : 'swell', t: 0, x: lv.start[0], y: lv.start[1], a: -Math.PI / 2, size: 1, hard: 1,
      water: 0, pull: 0, stamina: 1, needleT: 0, pause: 0, armed: true, stuck: 0, energy: lv.eat ? 0.6 : 1, ate: 0,
      food: [], foodIn: 0.5, preds, rivals, hidden: false, spotted: false, cramped: false, shell: null, result: null, by: null, seed, rnd: r, ev: [],
    };
  }
  const needle = (s) => tri(s.needleT / level(s.lv).period);
  const inWindow = (s) => Math.abs(needle(s) - 0.5) <= level(s.lv).window / 2;
  const denAt = (s) => level(s.lv).dens.find(([x, y]) => Math.hypot(s.x - x, s.y - y) < DEN_R) || null;
  const soft = (s) => s.stage === 'soft';

  function spawnFood(s, lv) {
    const r = s.rnd;
    for (let k = 0; k < 12; k++) {
      const f = { x: ARENA.x0 + 40 + r() * (ARENA.x1 - ARENA.x0 - 80), y: ARENA.y0 + 40 + r() * (ARENA.y1 - ARENA.y0 - 70), fall: 0.7, kind: r() < 0.5 ? 0 : 1 };
      if (lv.dens.every(([x, y]) => Math.hypot(f.x - x, f.y - y) > 80) && Math.hypot(f.x - s.x, f.y - s.y) > 70) { s.food.push(f); return; }
    }
  }
  function movePred(p, s, lv, dt) {
    const crab = { x: s.x, y: s.y };
    if (p.notice > 0) p.notice -= dt;   // 剛脫出來的 1.2 秒，掠食者還沒注意到（遊戲設定）
    const sees = soft(s) && !s.hidden && !(p.notice > 0) && dist(p, crab) < (p.mode === 'chase' ? p.sense * 1.5 : p.sense);
    if (p.cool > 0) { p.cool -= dt; }
    else if (sees) { if (p.mode !== 'chase') s.ev.push('spot'); p.mode = 'chase'; }
    else if (p.mode === 'chase') p.mode = 'patrol';
    let tx, ty, v;
    if (p.cool > 0) { tx = p.x + Math.cos(p.a) * 50; ty = p.y + Math.sin(p.a) * 50; v = p.speed; }
    else if (p.mode === 'chase') { tx = s.x; ty = s.y; v = p.chase; }
    else if (p.kind === 'octo') {
      const w = p.wps[p.wp]; tx = w[0]; ty = w[1]; v = p.speed;
      if (Math.hypot(p.x - tx, p.y - ty) < 12) p.wp = (p.wp + 1) % p.wps.length;
    } else {
      // 鱈魚：左右來回巡邏
      if (p.x > ARENA.x1 - 20) p.dir = -1; if (p.x < ARENA.x0 + 20) p.dir = 1;
      p.ph += dt; tx = p.x + p.dir * 60; ty = p.y + Math.sin(p.ph * 0.9) * 40; v = p.speed;
    }
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, (v * dt) / d);
    p.x += dx * k; p.y += dy * k;
    if (d > 1) p.a = Math.atan2(dy, dx);
    // 掠食者進不了石縫（太窄了）
    for (const [x, y] of lv.dens) { const e = Math.hypot(p.x - x, p.y - y); if (e < DEN_R + 30) { const u = (DEN_R + 30) / (e || 1); p.x = x + (p.x - x) * u; p.y = y + (p.y - y) * u; } }
    p.x = clamp(p.x, ARENA.x0 - 30, ARENA.x1 + 30); p.y = clamp(p.y, ARENA.y0 - 10, ARENA.y1 + 10);
  }
  const reach = (p) => (p.kind === 'octo' ? 44 : 32);

  /**
   * 往前算 dt 秒（直接改 s，回傳 s）。input：
   * tx/ty（往這個點走）或 dx/dy（往這個方向走）、hold（按住吸水）、tap（這一下按「拉！」）。
   * 事件放在 s.ev：eat full crack pull stuck out spot bonk steal hard fail
   */
  function step(s, input, dt) {
    const lv = level(s.lv); s.ev = [];
    if (s.stage === 'win' || s.stage === 'fail') return s;
    s.t += dt;
    if (s.stage !== s.lastStage) { s.lastStage = s.stage; s.st = 0; } else s.st = (s.st || 0) + dt;   // 在這一步待了多久
    // 移動：吃東西、還沒開始吸水、軟殼的時候都能走（脫殼前可以先走到石縫附近）
    const roam = s.stage === 'eat' || s.stage === 'soft' || (s.stage === 'swell' && !input.hold);
    if (roam) {
      let dx = input.dx || 0, dy = input.dy || 0;
      if (input.tx !== undefined && input.tx !== null) { dx = input.tx - s.x; dy = input.ty - s.y; if (Math.hypot(dx, dy) < 5) dx = dy = 0; }
      const d = Math.hypot(dx, dy);
      if (d > 0) {
        const v = (soft(s) ? SPEED.soft : SPEED.hard) * dt, k = input.tx !== undefined && input.tx !== null ? Math.min(v, d) / d : v / d;
        s.x = clamp(s.x + dx * k, ARENA.x0 + 20, ARENA.x1 - 20); s.y = clamp(s.y + dy * k, ARENA.y0 + 20, ARENA.y1 - 20);
        s.a = Math.atan2(dy, dx);
      }
    }
    s.hidden = soft(s) && !!denAt(s);
    // 吃東西：長大要先存夠能量
    if (s.stage === 'eat') {
      s.energy -= drainOf(lv) * dt;
      s.foodIn -= dt;
      if (s.foodIn <= 0) { s.foodIn += lv.foodEvery; if (s.food.length < 3) spawnFood(s, lv); }
      for (const f of s.food) if (f.fall > 0) f.fall = Math.max(0, f.fall - dt);
      for (const r of s.rivals) {
        r.munch = Math.max(0, r.munch - dt);
        const ready = s.food.filter((f) => f.fall <= 0);
        if (!ready.length || r.munch > 0) continue;
        const f = ready.reduce((a, b) => (dist(a, r) < dist(b, r) ? a : b));
        const d = dist(f, r) || 1, k = Math.min(1, (58 * dt) / d);
        r.x += (f.x - r.x) * k; r.y += (f.y - r.y) * k; r.a = Math.atan2(f.y - r.y, f.x - r.x);
        if (d < 18) { f.gone = true; r.munch = 1.2; s.ev.push('steal'); }
      }
      for (const f of s.food) if (!f.gone && f.fall <= 0 && Math.hypot(f.x - s.x, f.y - s.y) < 30) {
        f.gone = true; s.ate++; s.energy = Math.min(1, s.energy + FOOD_VAL); s.ev.push('eat');
      }
      s.food = s.food.filter((f) => !f.gone);
      if (s.ate >= lv.eat) { s.stage = 'swell'; s.ev.push('full'); }
      else if (s.energy <= 0) { s.energy = 0; return fail(s, 'starved'); }
    } else if (s.stage === 'swell') {
      s.cramped = !!input.hold && !!denAt(s);   // 石縫裡太擠，殼撐不開（遊戲設定）
      s.water = input.hold && !s.cramped ? s.water + SWELL_UP * dt : Math.max(0, s.water - SWELL_LEAK * dt);
      if (s.water >= 1) { s.water = 1; s.stage = 'back'; s.needleT = 0; s.stamina = 1; s.armed = true; s.ev.push('crack'); }
    } else if (s.stage === 'back') {
      s.stamina -= dt / lv.stamina;
      if (s.pause > 0) s.pause = Math.max(0, s.pause - dt); else s.needleT += dt;
      if (!inWindow(s)) s.armed = true;
      if (input.tap) {
        if (s.pause > 0) { /* 還卡著，等一下 */ }
        else if (inWindow(s)) {
          if (s.armed) { s.armed = false; s.pull++; s.ev.push('pull'); }
          if (s.pull >= PULLS) { s.stage = 'soft'; s.shell = { x: s.x, y: s.y, a: s.a, size: s.size }; s.x = clamp(s.x - Math.cos(s.a) * BACK * s.size, ARENA.x0 + 20, ARENA.x1 - 20); s.y = clamp(s.y - Math.sin(s.a) * BACK * s.size, ARENA.y0 + 20, ARENA.y1 - 20); s.size = sizeAfter(lv); s.hard = 0; s.ev.push('out'); for (const p of s.preds) p.notice = 1.2; }
        } else { s.stuck++; s.stamina -= STUCK_COST; s.pause = 0.5; s.ev.push('stuck'); }
      }
      if (s.stamina <= 0 && s.stage === 'back') { s.stamina = 0; return fail(s, 'stuck'); }
    } else if (s.stage === 'soft') {
      s.hard = Math.min(1, s.hard + dt / lv.harden);
      if (s.hard >= 1) { s.stage = 'win'; s.result = 'ok'; s.ev.push('hard'); return s; }
    }
    // 掠食者
    for (const p of s.preds) {
      movePred(p, s, lv, dt);
      if (s.hidden || p.cool > 0 || p.notice > 0) continue;
      if (Math.hypot(p.x - s.x, p.y - s.y) < reach(p) + CRAB_R * s.size) {
        if (soft(s)) { s.by = p.kind; return fail(s, 'eaten'); }
        p.cool = 1.4; p.a += Math.PI; p.mode = 'patrol'; s.ev.push('bonk');   // 硬殼咬不動，掠食者被彈開
      }
    }
    s.spotted = s.preds.some((p) => p.mode === 'chase');
    return s;
  }
  function fail(s, why) { s.stage = 'fail'; s.result = why; s.ev.push('fail'); return s; }
  /** 這一回合拿幾顆星：過關 1 顆；退出來沒有卡住 +1；在時間內 +1。 */
  const stars = (s) => (s.result === 'ok' ? 1 + (s.stuck === 0 ? 1 : 0) + (s.t <= level(s.lv).par ? 1 : 0) : 0);

  /** 隊長示範：吃最近的食物、按住吸水、指針到綠色中間才拉、挑離掠食者遠的石縫躲。 */
  function autopilot(s) {
    const lv = level(s.lv);
    if (s.stage === 'eat') {
      const list = s.food.length ? s.food : [{ x: 0, y: 30 }];
      const f = list.reduce((a, b) => (Math.hypot(a.x - s.x, a.y - s.y) + (a.fall || 0) * 60 < Math.hypot(b.x - s.x, b.y - s.y) + (b.fall || 0) * 60 ? a : b));
      return { tx: f.x, ty: f.y };
    }
    if (s.stage === 'swell') {
      // 先走到離最安全的石縫不遠的空地，再按住吸水
      const d = lv.dens.reduce((a, b) => (Math.hypot(a[0] - s.x, a[1] - s.y) < Math.hypot(b[0] - s.x, b[1] - s.y) ? a : b));
      const e = Math.hypot(d[0] - s.x, d[1] - s.y);
      if (e > 140) return { tx: d[0] + (s.x - d[0]) * (100 / e), ty: d[1] + (s.y - d[1]) * (100 / e) };
      // 掠食者太近就先等一下，等牠走遠再吸水
      const near = s.preds.some((p) => Math.hypot(p.x - s.x, p.y - s.y) < 190);
      return { hold: !near || s.water > 0.5 || s.st > 4 };
    }
    if (s.stage === 'back') return { tap: s.armed && s.pause <= 0 && Math.abs(needle(s) - 0.5) < lv.window * 0.3 };
    if (s.stage === 'soft') {
      const score = ([x, y]) => Math.hypot(x - s.x, y - s.y) - 0.9 * Math.min(...s.preds.map((p) => Math.hypot(p.x - x, p.y - y)));
      const d = lv.dens.reduce((a, b) => (score(a) < score(b) ? a : b));
      return { tx: d[0], ty: d[1] };
    }
    return {};
  }
  /** 從頭到尾跑一次：policy(s) 回傳 input。回傳最後的狀態。 */
  function simulate(i, policy = autopilot, seed = 1, dt = 1 / 60) {
    const s = start(i, seed);
    for (let k = 0; k < 60 * 120 && s.stage !== 'win' && s.stage !== 'fail'; k++) step(s, policy(s), dt);
    return s;
  }

  // ---------- 偵探任務 1：假螃蟹 ----------
  const LEGS = { trueCrab: 10, kingSeen: 8, kingHidden: 2 };   // 大螯也算腳；帝王蟹第 5 對腳很小，藏在鰓室裡
  const CLUES = ['legs', 'hidden', 'belly'];
  const RELATIVES = [{ id: 'crab', ok: false }, { id: 'hermit', ok: true }, { id: 'lobster', ok: false }];
  const relative = (id) => { const r = RELATIVES.find((x) => x.id === id); if (!r) throw new RangeError('relative'); return r; };

  // ---------- 偵探任務 2：百億雪蟹去哪裡了 ----------
  const YEARS = [{ id: 'cold', year: 2017, temp: 0, pool: 1 }, { id: 'warm', year: 2018, temp: 3, pool: 0 }];
  const SNOW_CLUES = ['temp', 'pool', 'energy', 'crowd'];   // 在畫面上點出來的四個線索
  const SUSPECTS = [{ id: 'fishing', ok: false }, { id: 'moved', ok: false }, { id: 'cod', ok: false }, { id: 'warm', ok: true }];
  const suspect = (id) => { const s = SUSPECTS.find((x) => x.id === id); if (!s) throw new RangeError('suspect'); return s; };
  /** 偵探評分：猜錯一次少一顆星，最少 1 顆。 */
  const caseStars = (wrong) => Math.max(1, 3 - wrong);

  // ---------- 紀錄卡（年份都查證過） ----------
  const RECORDS = [
    { id: 'armor', tag: 'hard' },       // 硬殼擋住一次攻擊
    { id: 'softshell', tag: 'soft' },   // 失敗一次（被吃掉、卡住或餓壞）
    { id: 'hide', tag: 2012 },          // Pirtle 等 2012：有石頭、海藻的複雜地方，小帝王蟹比較不會被鱈魚吃掉
    { id: 'heat', tag: 2018 },          // 2018、2019 年白令海冷水池幾乎不見；2018–2021 年雪蟹少了一百多億隻
    { id: 'hermit', tag: 1992 },        // Cunningham 等 1992《自然》：帝王蟹是從寄居蟹演化來的
    { id: 'closed', tag: 2022 },        // 2022 年阿拉斯加第一次取消白令海雪蟹捕撈季
  ];

  const api = { ARENA, SPEED, DEN_R, CRAB_R, BACK, PULLS, SWELL_UP, SWELL_LEAK, STUCK_COST, FOOD_VAL, BASE_DRAIN, need, LEVELS, level, drainOf, sizeAfter, rng, tri, start, needle, inWindow, denAt, step, stars, autopilot, simulate,
    LEGS, CLUES, RELATIVES, relative, YEARS, SNOW_CLUES, SUSPECTS, suspect, caseStars, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KingcrabModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
