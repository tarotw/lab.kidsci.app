'use strict';
// 穿山甲覓食夜的規則和數字：挖開蟻窩、伸長舌頭黏螞蟻、吞小石子在胃裡磨碎、兵蟻衝上來要閉上眼睛和鼻孔、狗狗撲過來要抓準時機捲成球（穿山甲覓食夜），
// 再到鱗片盔甲研究室：重疊多少，才能捲得緊又抬得起身體（鱗片盔甲研究室）。純函式，可以用 node 測，畫面在 scales.js。
(function (root) {
  // ---------- 穿山甲覓食夜 ----------
  // 單位是「身體長」和秒，都是遊戲的設定，不是真的測量值。
  const SMAX = 1.6;        // 舌頭最長能伸進蟻窩多遠（身體長）：舌根藏在胸口深處，所以舌頭可以比身體還長
  const T_OUT = 0.8;       // 舌頭每秒伸出去多遠
  const T_IN = 2.6;        // 放開後每秒收回多遠
  const CAP = 10;          // 舌頭一次最多黏幾隻螞蟻
  const BELLY_CAP = 24;    // 胃裡最多裝幾隻還沒磨碎的螞蟻（塞滿了就吃不下）
  const DIG0 = 0.5;        // 胃裡沒有石子，每秒只能磨碎 0.5 隻
  const DIG_STONE = 1.6;   // 每一顆小石子，每秒多磨碎 1.6 隻
  const STONE_MAX = 3;     // 最多算 3 顆
  const DIG_TAPS = 5;      // 用前腳的大爪子挖幾下才挖開蟻窩
  const DIG_GAP = 0.12;    // 兩下之間至少隔多久（秒）
  const CURL_IN = 0.45;    // 捲成球要多久（秒）
  const CURL_OUT = 0.3;    // 打開要多久
  const FACE_TIME = 2.0;   // 閉上眼睛、鼻孔和耳朵能撐多久
  const FACE_CD = 0.6;     // 張開之後要等一下才能再閉
  const ANGER_MAX = 2.2;   // 舌頭在蟻窩裡累積幾秒，兵蟻就會衝出來
  const WAVE_FROM = 1.3, WAVE_SPEED = 1.0; // 兵蟻從多深的地方衝上來、每秒多快
  const HEARTS = 3;
  const DOG_RUN = 2.2;     // 狗狗從畫面邊衝到你身邊要幾秒
  const DOG_LEAVE = 1.0;
  const WALK_T = 1.6;      // 走到下一個蟻窩
  const NANTS = 22, RESPAWN = 1.2, CRAWL = 0.05; // 螞蟻往洞口爬的速度

  const LEVELS = [
    { id: 'nest', time: 45, goal: 40, stones: 3, pebbles: 0, soldiers: false, dogs: [], bite: 2.4, nests: 1, par: 16 },
    { id: 'stone', time: 55, goal: 70, stones: 0, pebbles: 2, soldiers: false, dogs: [], bite: 2.4, nests: 1, par: 28 },
    { id: 'soldier', time: 60, goal: 100, stones: 2, pebbles: 1, soldiers: true, dogs: [], bite: 2.4, nests: 1, par: 32 },
    { id: 'dog', time: 65, goal: 80, stones: 2, pebbles: 1, soldiers: false, dogs: [5, 16, 29], bite: 2.4, nests: 1, par: 38 },
    { id: 'night', time: 100, goal: 160, stones: 0, pebbles: 2, soldiers: true, dogs: [10, 28, 46, 64], bite: 3.0, nests: 2, par: 66 },
  ];
  const level = (i) => LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i))];

  /** 小小的亂數（同一個種子每次都一樣，測試才穩定）。 */
  function rand(s) { s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0; return s.seed / 4294967296; }
  function newAnt(s) { return { k: 'ant', p: 0.3 + 1.25 * Math.pow(rand(s), 0.7), w: rand(s) * 6.28, back: 0 }; }
  function newPebble(s) { return { k: 'stone', p: 0.95 + 0.55 * rand(s), w: rand(s) * 6.28, back: 0 }; }
  function fillNest(s) {
    const lv = level(s.lv); s.items = [];
    for (let i = 0; i < NANTS; i++) s.items.push(newAnt(s));
    for (let i = 0; i < lv.pebbles; i++) s.items.push(newPebble(s));
  }
  function start(i, seed = 7) {
    const lv = level(i);
    const s = { lv: i, t: 0, seed: (seed * 2654435761) >>> 0, phase: 'dig', nest: 0, dig: 0, digCd: 0, L: 0, out: false, stuck: 0, stuckStones: 0,
      belly: 0, eaten: 0, stones: lv.stones, hearts: HEARTS, faceT: 0, faceCd: 0, curl: 0, anger: 0, wave: null, forceIn: false,
      dog: { i: 0, ph: 'none', t: 0 }, walkT: 0, jam: false, jammed: false, maxL: 0, licks: 0, res: null, events: [] };
    fillNest(s);
    return s;
  }
  const digestRate = (stones) => DIG0 + DIG_STONE * Math.min(STONE_MAX, stones);
  const dogNext = (s) => { const lv = level(s.lv); return s.dog.i < lv.dogs.length ? lv.dogs[s.dog.i] : Infinity; };
  /** 狗狗還要幾秒撲過來（沒有狗＝Infinity）。 */
  function dogLungeIn(s) { return s.dog.ph === 'come' ? DOG_RUN - s.dog.t : s.dog.ph === 'none' ? dogNext(s) - s.t + DOG_RUN : Infinity; }
  const curled = (s) => s.curl >= 1 - 1e-9;
  const nestGoal = (s) => { const lv = level(s.lv); return lv.goal * (s.nest + 1) / lv.nests; };

  /** input：lick（按住舔）、tap（挖一下，按一次）、face（閉眼鼻，按一次）、curl（按住捲成球）。 */
  function step(s, input, dt) {
    if (s.res) return s;
    const lv = level(s.lv), ev = s.events; s.t += dt;
    // 捲成球
    if (input.curl) s.curl = Math.min(1, s.curl + dt / CURL_IN); else s.curl = Math.max(0, s.curl - dt / CURL_OUT);
    // 閉眼睛、鼻孔、耳朵
    if (s.faceT > 0) { s.faceT -= dt; if (s.faceT <= 0) { s.faceT = 0; s.faceCd = FACE_CD; } } else if (s.faceCd > 0) s.faceCd = Math.max(0, s.faceCd - dt);
    if (input.face && s.faceT <= 0 && s.faceCd <= 0 && lv.soldiers) { s.faceT = FACE_TIME; ev.push('face'); }
    // 挖
    s.digCd = Math.max(0, s.digCd - dt);
    if (s.phase === 'dig' && input.tap && s.curl <= 0 && s.digCd <= 0) {
      s.dig++; s.digCd = DIG_GAP; ev.push('dig');
      if (s.dig >= DIG_TAPS) { s.phase = 'eat'; ev.push('open'); }
    }
    // 走到下一個蟻窩
    if (s.phase === 'walk' && s.curl <= 0) { s.walkT += dt; if (s.walkT >= WALK_T) { s.phase = 'dig'; s.dig = 0; s.walkT = 0; s.nest++; s.anger = 0; s.wave = null; fillNest(s); ev.push('arrive'); } }
    // 舌頭
    if (!input.lick && s.out && s.L > 0) s.forceIn = true;   // 一放開，舌頭就整條收回來吞下去
    const canOut = s.phase === 'eat' && s.curl <= 0 && !s.forceIn;
    const L0 = s.L;
    if (input.lick && canOut) { s.L = Math.min(SMAX, s.L + T_OUT * dt); s.out = true; } else { s.L = Math.max(0, s.L - T_IN * dt); s.out = false; }
    s.maxL = Math.max(s.maxL, s.L);
    if (s.L > L0) {
      for (const it of s.items) {
        if (it.back > 0 || it.p <= L0 || it.p > s.L) continue;
        if (it.k === 'stone') { it.back = 4; s.stuckStones++; ev.push('pebble'); continue; }
        if (s.stuck >= CAP) continue;
        if (s.belly + s.stuck >= BELLY_CAP) { if (!s.jam) ev.push('jam'); s.jam = true; s.jammed = true; continue; }
        it.back = RESPAWN; s.stuck++; ev.push('stick');
      }
    }
    if (s.L <= 0 && L0 > 0) { // 收回嘴巴：吞下去
      if (s.stuck || s.stuckStones) ev.push('gulp');
      s.belly += s.stuck; s.stones = Math.min(STONE_MAX + 2, s.stones + s.stuckStones); s.stuck = 0; s.stuckStones = 0; s.forceIn = false; s.licks++;
    }
    if (s.belly + s.stuck < BELLY_CAP) s.jam = false;
    // 螞蟻和石子回到隧道裡
    for (const it of s.items) if (it.k === 'ant' && it.back <= 0) it.p = Math.max(0.3, it.p - CRAWL * dt); // 螞蟻慢慢往出口爬
    for (const it of s.items) if (it.back > 0) { it.back -= dt; if (it.back <= 0) { const n = it.k === 'stone' ? newPebble(s) : newAnt(s); it.p = n.p; it.w = n.w; it.back = 0; } }
    // 胃：小石子把螞蟻磨碎
    const d = Math.min(s.belly, digestRate(s.stones) * dt); s.belly -= d; s.eaten += d;
    // 兵蟻
    if (lv.soldiers && s.phase === 'eat') {
      if (s.L > 0.3 && !s.wave) s.anger += dt;
      if (!s.wave && s.anger >= ANGER_MAX) { s.wave = { pos: WAVE_FROM }; s.anger = 0; ev.push('wave'); }
    }
    if (s.wave) {
      s.wave.pos -= WAVE_SPEED * dt;
      if (s.wave.pos <= 0) {
        s.wave = null;
        if (s.faceT > 0 || curled(s)) ev.push('block');
        else { s.hearts--; s.forceIn = true; ev.push('ouch'); if (s.hearts <= 0) { s.res = 'ant'; return s; } }
      }
    }
    // 狗狗
    const dog = s.dog;
    if (dog.ph === 'none' && s.t >= dogNext(s)) { dog.ph = 'come'; dog.t = 0; ev.push('bark'); }
    else if (dog.ph !== 'none') {
      dog.t += dt;
      if (dog.ph === 'come' && dog.t >= DOG_RUN) {
        if (!curled(s)) { s.res = 'late'; ev.push('bitten'); return s; }
        dog.ph = 'bite'; dog.t = 0; dog.k = 0; ev.push('clank');
      } else if (dog.ph === 'bite') {
        if (!curled(s)) { s.res = 'peek'; ev.push('bitten'); return s; }
        const k = Math.floor(dog.t / 0.6); if (k > (dog.k || 0)) { dog.k = k; ev.push('clank'); }
        if (dog.t >= lv.bite) { dog.ph = 'leave'; dog.t = 0; ev.push('bored'); }
      } else if (dog.ph === 'leave' && dog.t >= DOG_LEAVE) { dog.ph = 'none'; dog.t = 0; dog.i++; }
    }
    // 吃飽了沒
    if (s.eaten >= lv.goal - 1e-9) { s.eaten = lv.goal; s.res = 'full'; ev.push('full'); return s; }
    if (s.phase === 'eat' && s.nest < lv.nests - 1 && s.eaten >= nestGoal(s) - 1e-9 && s.L <= 0) { s.phase = 'walk'; s.walkT = 0; ev.push('walk'); }
    if (s.t >= lv.time) { s.res = 'dawn'; return s; }
    return s;
  }
  function stars(s) {
    if (s.res !== 'full') return 0;
    return 1 + (s.t <= level(s.lv).par ? 1 : 0) + (s.hearts === HEARTS && !s.jammed ? 1 : 0);
  }
  /** 隊長示範／自動過關：照時機按按鈕。mem 記住上一次有沒有按過「閉眼鼻」。 */
  function autopilot(s) {
    const lv = level(s.lv), inp = { lick: false, tap: false, face: false, curl: false };
    const lunge = dogLungeIn(s);
    if ((s.dog.ph === 'come' && lunge < CURL_IN + 0.3) || s.dog.ph === 'bite') inp.curl = true;
    if (s.curl > 0 && s.dog.ph === 'come') inp.curl = true;
    if (s.wave && s.wave.pos < 0.85 && s.faceT <= 0) inp.face = true;
    if (s.phase === 'dig') inp.tap = s.digCd <= 0;
    if (s.phase === 'eat' && !inp.curl) {
      const soon = lunge < 1.4;
      if (s.L <= 0) inp.lick = !soon;
      else if (s.out && s.L < SMAX - 1e-6 && !soon && ((s.stuck < CAP && !s.jam) || (lv.pebbles && s.stones + s.stuckStones < STONE_MAX))) inp.lick = true;
    }
    return inp;
  }
  /** 用一個出手方式從頭玩到尾（測試用）。 */
  function simulate(i, policy = autopilot, dt = 1 / 60, seed = 7) {
    const s = start(i, seed);
    for (let k = 0; k < 20000 && !s.res; k++) { step(s, policy(s), dt); s.events.length = 0; }
    return s;
  }

  // ---------- 鱗片盔甲研究室 ----------
  // 一排鱗片，重疊比例 o（0–1）：
  // 捲成球的時候背在外面、被撐開：鱗片要重疊到 CURL_NEED 以上才不會露出皮膚。
  // 往上抬（像地穿山甲用後腳站起來）的時候背被擠：重疊越多，鱗片越早互相頂住，最多只能抬 ARCH_K×(1−o) 度。
  const OVERLAPS = [0.2, 0.35, 0.5, 0.65, 0.8];
  const CURL_NEED = 0.45, ARCH_K = 100, ARCH_NEED = 40;
  function armor(o) {
    const gap = Math.max(0, CURL_NEED - o), archMax = ARCH_K * (1 - o);
    return { o, gap, covered: gap <= 1e-9, archMax, stand: archMax >= ARCH_NEED - 1e-9 };
  }
  const QUIZ = [
    { id: 'keratin', ok: 1 },
    { id: 'teeth', ok: 0 },
    { id: 'dna', ok: 2 },
    { id: 'germ', ok: 0 },
  ];
  const RECORDS = [
    { id: 'tongue', how: 'lv1' },
    { id: 'stone', how: 'lv2' },
    { id: 'shut', how: 'lv3' },
    { id: 'dog', how: 'dog' },
    { id: 'zoo', how: 'lv5' },
    { id: 'keratin', how: 'quiz' },
    { id: 'family', how: 'quizall' },
  ];

  const api = { SMAX, T_OUT, T_IN, CAP, BELLY_CAP, DIG0, DIG_STONE, STONE_MAX, DIG_TAPS, DIG_GAP, CURL_IN, CURL_OUT, FACE_TIME, FACE_CD, ANGER_MAX, WAVE_FROM, WAVE_SPEED, HEARTS, DOG_RUN, DOG_LEAVE, WALK_T, NANTS, RESPAWN, CRAWL,
    LEVELS, level, start, step, stars, autopilot, simulate, digestRate, dogLungeIn, curled, nestGoal,
    OVERLAPS, CURL_NEED, ARCH_K, ARCH_NEED, armor, QUIZ, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ScalesModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
