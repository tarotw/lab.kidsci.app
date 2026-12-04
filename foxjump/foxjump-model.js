'use strict';
// 狐狸雪地跳的規則和數字：紅狐在雪地上用耳朵聽雪下的老鼠，面向東北方（磁北往東大約 20 度）時，
// 「磁場測距儀」假說讓牠知道老鼠有多遠，一跳就準（雪地捕鼠跳）；再當 60 年的狐狸農場主人，
// 每一代挑最溫順的狐狸，看看會發生什麼事（狐狸農場 60 年）。純函式，可以用 node 測，畫面在 foxjump.js。
(function (root) {
  // ---------- 小工具：可以重現的亂數（測試和隊長示範用同一套） ----------
  function rng(seed = 1) {
    let a = seed >>> 0;
    const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    next.gauss = () => { let u = 0, v = 0; while (u === 0) u = next(); v = next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    next.range = (lo, hi) => lo + next() * (hi - lo);
    return next;
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const DEG = Math.PI / 180;
  /** 方位角（從北方順時針量，弧度）→ 單位向量。地圖座標：x 往東、y 往北。 */
  const dirOf = (b) => ({ x: Math.sin(b), y: Math.cos(b) });
  const bearing = (x0, y0, x1, y1) => Math.atan2(x1 - x0, y1 - y0);
  const angDiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
  const dist = (x0, y0, x1, y1) => Math.hypot(x1 - x0, y1 - y0);

  // ---------- 雪地捕鼠跳 ----------
  // 單位是「遊戲格」和秒，不是公尺。
  const FIELD = 300;             // 雪地：東西、南北各從 -300 到 300
  const NE = 20 * DEG;           // 研究裡狐狸最常跳的方向：磁北往東大約 20 度
  const ALIGN = 14 * DEG;        // 臉朝的方向離這個方向 14 度以內，就算「對齊磁場」
  const D0 = 120;                // 「磁場測距儀」：對齊時，聲音從這個距離來，就知道老鼠剛好在這裡（遊戲設定）
  const RING = 22;               // 老鼠離磁場圈的中心多近，才算「圈住了」
  const CATCH = 22;              // 落地點離老鼠多近才抓得到
  const JMIN = 40, JRANGE = 270; // 跳的距離 = 40 + 蓄力 × 270
  const PERIOD = 2.4;            // 蓄力條一上一下要 2.4 秒（按太久會掉回來）
  const P0 = (D0 - JMIN) / JRANGE; // 蓄力到這裡剛好跳 D0
  const ZONE = 0.14;             // 對齊磁場時，蓄力在 P0 ± 0.14 都會剛好跳 D0（狐狸知道距離）
  const STUN_MISS = 1.3, STUN_CATCH = 1.0;   // 頭插進雪裡／吃老鼠的時間
  const jumpDist = (p) => JMIN + clamp(p, 0, 1) * JRANGE;
  const jumpTime = (d) => 0.55 + d / 500;
  /** 按住 t 秒的蓄力（0→1→0 一直來回）。 */
  const chargeAt = (t) => { const k = (t / PERIOD) % 1; return k < 0.5 ? k * 2 : 2 - k * 2; };

  // gap 老鼠吱吱叫的間隔；noise 漣漪往前後（距離）亂跳多少（雪越深、風越大越不準）；walk 走路速度；
  // moves 老鼠會在雪下跑：still 停下來吃東西（會叫）幾秒、run 跑幾秒（不會叫）、speed 跑多快；
  // dark 天黑只聽得到；goal 要抓幾隻；jumps 最多跳幾次；time 時間限制；par 拿第三顆星的時間
  const LEVELS = [
    { id: 'learn', gap: 0.6, noise: 22, walk: 95, moves: false, goal: 2, jumps: 5, par: 30 },
    { id: 'deep', gap: 1.2, noise: 45, walk: 55, moves: false, goal: 3, jumps: 5, par: 50, deep: true },
    { id: 'wind', gap: 0.75, noise: 55, walk: 80, moves: true, still: [3, 4.5], run: [1.2, 2], speed: 45, goal: 3, jumps: 6, par: 60, wind: true },
    { id: 'night', gap: 1.0, noise: 45, walk: 75, moves: false, goal: 3, jumps: 5, par: 55, dark: true },
    { id: 'czech', gap: 0.9, noise: 50, walk: 80, moves: true, still: [3, 4.5], run: [1, 1.8], speed: 40, goal: 4, jumps: 7, time: 120, par: 85, grass: true },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 在離狐狸 130–290 遠、而且「不在」東北方的地方放一隻老鼠（要自己走過去對齊）。 */
  function spawnMouse(fox, r, avoid = null) {
    let best = null;
    for (let k = 0; k < 80; k++) {
      const x = r.range(-250, 250), y = r.range(-150, 250);
      const d = dist(fox.x, fox.y, x, y);
      if (d < 130 || d > 290) continue;
      if (Math.abs(angDiff(bearing(fox.x, fox.y, x, y), NE)) < 40 * DEG) continue;
      if (avoid && dist(avoid.x, avoid.y, x, y) < 90) continue;
      best = { x, y }; break;
    }
    if (!best) best = { x: fox.x > 0 ? fox.x - 180 : fox.x + 180, y: clamp(fox.y, -150, 250) };
    return { x: best.x, y: best.y, mode: 'still', timer: 0, squeak: 0.25, vx: 0, vy: 0, n: 0 };
  }
  function start(i, seed = 7) {
    const lv = level(i), r = rng(seed * 31 + i);
    const fox = { x: 0, y: -170, face: 90 * DEG, walking: false };
    const mouse = spawnMouse(fox, r);
    if (lv.moves) mouse.timer = r.range(...lv.still);
    return { t: 0, fox, mouse, heard: null, ripples: [], caught: 0, jumps: 0, misses: 0, jump: null, charge: null, stun: 0, res: null, last: null, log: [], seed: seed * 31 + i, r, lock: false, aligned: false, id: 0 };
  }
  /** 現在臉朝的方向有沒有對齊磁場（東北方）。 */
  const isAligned = (face) => Math.abs(angDiff(face, NE)) <= ALIGN;
  /** 對齊而且聽到的聲音剛好在磁場圈裡：「鎖定」。 */
  function isLocked(s) {
    if (!s.heard) return false;
    const f = s.fox;
    return isAligned(f.face) && Math.abs(dist(f.x, f.y, s.heard.x, s.heard.y) - D0) <= RING && Math.abs(angDiff(bearing(f.x, f.y, s.heard.x, s.heard.y), NE)) <= ALIGN;
  }
  /** 放開蓄力的那一刻，會跳多遠：對齊磁場而且在綠色區裡，就剛好跳 D0。 */
  function releaseDist(p, aligned) { return aligned && Math.abs(p - P0) <= ZONE ? D0 : jumpDist(p); }
  /** 磁場圈的中心（狐狸的東北方 D0）。 */
  const ringAt = (fox) => { const d = dirOf(NE); return { x: fox.x + d.x * D0, y: fox.y + d.y * D0 }; };

  function stepMouse(s, lv, dt) {
    const m = s.mouse, r = s.r;
    if (lv.moves) {
      m.timer -= dt;
      if (m.timer <= 0) {
        if (m.mode === 'still') {
          m.mode = 'move'; m.timer = r.range(...lv.run);
          const a = r() * Math.PI * 2; m.vx = Math.sin(a) * lv.speed; m.vy = Math.cos(a) * lv.speed;
        } else { m.mode = 'still'; m.timer = r.range(...lv.still); m.squeak = 0; m.vx = 0; m.vy = 0; }
      }
      if (m.mode === 'move') {
        m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.x < -260 || m.x > 260) { m.vx = -m.vx; m.x = clamp(m.x, -260, 260); }
        if (m.y < -170 || m.y > 260) { m.vy = -m.vy; m.y = clamp(m.y, -170, 260); }
        return;
      }
    }
    m.squeak -= dt;
    if (m.squeak <= 0) {
      m.squeak = lv.gap; m.n++;
      // 耳朵很會聽「方向」，可是很難聽出「距離」：漣漪往前後亂跳很多（noise），左右只差一點點
      const b = bearing(s.fox.x, s.fox.y, m.x, m.y), u = dirOf(b), k = clamp(r.gauss(), -2, 2) * lv.noise, w = r.gauss() * 5;
      s.ripples.push({ x: m.x + u.x * k + u.y * w, y: m.y + u.y * k - u.x * w, age: 0, id: ++s.id });
      if (s.ripples.length > 8) s.ripples.shift();
      s.heard = { x: m.x, y: m.y, age: 0 };
    }
  }
  /**
   * 往前算 dt 秒。input：walk（{x,y} 想走去的地方，或 null）、charge（按住蓄力）。
   * 會直接改 s（遊戲每秒算 120 次，複製太浪費），回傳這一步發生的事件：squeak、lock、jump、land。
   */
  function step(s, input, dt, lv) {
    const ev = [];
    if (s.res) return ev;
    s.t += dt;
    for (const p of s.ripples) p.age += dt;
    if (s.heard) s.heard.age += dt;
    const n0 = s.mouse.n;
    stepMouse(s, lv, dt);
    if (s.mouse.n !== n0) ev.push('squeak');
    const f = s.fox;
    if (s.jump) {
      const j = s.jump; j.t += dt;
      const k = Math.min(1, j.t / j.dur);
      f.x = j.x0 + (j.x1 - j.x0) * k; f.y = j.y0 + (j.y1 - j.y0) * k;
      if (k >= 1) { land(s, lv); ev.push('land'); }
    } else if (s.stun > 0) {
      s.stun = Math.max(0, s.stun - dt);
      if (s.stun === 0 && s.last && s.last.ok && s.caught < lv.goal) { s.mouse = spawnMouse(f, s.r); if (lv.moves) s.mouse.timer = s.r.range(...lv.still); s.heard = null; s.ripples.length = 0; }
    } else {
      // 走路（蓄力的時候趴低，不能走）
      f.walking = false;
      if (input.walk && !s.charge) {
        const dx = input.walk.x - f.x, dy = input.walk.y - f.y, d = Math.hypot(dx, dy);
        if (d > 3) { const v = Math.min(d, lv.walk * dt); f.x = clamp(f.x + dx / d * v, -FIELD + 10, FIELD - 10); f.y = clamp(f.y + dy / d * v, -FIELD + 10, FIELD - 10); f.walking = true; }
      }
      // 耳朵轉向聽到的聲音
      if (s.heard) {
        const want = bearing(f.x, f.y, s.heard.x, s.heard.y), d = angDiff(want, f.face);
        f.face += clamp(d, -7 * dt, 7 * dt);
      }
      // 蓄力：按住開始、放開就跳
      if (input.charge && !s.charge) s.charge = { t: 0 };
      else if (input.charge && s.charge) s.charge.t += dt;
      else if (!input.charge && s.charge) {
        const p = chargeAt(s.charge.t), al = isAligned(f.face), d = releaseDist(p, al), v = dirOf(f.face);
        s.jump = { x0: f.x, y0: f.y, x1: clamp(f.x + v.x * d, -FIELD, FIELD), y1: clamp(f.y + v.y * d, -FIELD, FIELD), t: 0, dur: jumpTime(d), p, d, ne: al, lock: isLocked(s), face: f.face };
        s.charge = null; s.jumps++; ev.push('jump');
      }
    }
    const was = s.lock;
    s.aligned = isAligned(f.face); s.lock = !s.jump && isLocked(s);
    if (s.lock && !was) ev.push('lock');
    if (lv.time && s.t >= lv.time && !s.jump && !s.res) { s.res = 'time'; ev.push('end'); }
    return ev;
  }
  function land(s, lv) {
    const j = s.jump, m = s.mouse, f = s.fox;
    s.jump = null;
    const ok = dist(j.x1, j.y1, m.x, m.y) <= CATCH;
    let why = 'ok';
    if (!ok) {
      const v = dirOf(j.face), ax = m.x - j.x0, ay = m.y - j.y0, along = ax * v.x + ay * v.y, side = Math.abs(ax * v.y - ay * v.x);
      if (m.mode === 'move' || (s.heard && dist(s.heard.x, s.heard.y, m.x, m.y) > CATCH)) why = 'moved';
      else if (side > CATCH) why = 'side';
      else why = j.d < along ? 'short' : 'long';
    }
    s.last = { ok, why, ne: j.ne, lock: j.lock, x: j.x1, y: j.y1, mx: m.x, my: m.y, d: j.d };
    s.log.push({ ne: j.ne, ok });
    if (ok) {
      s.caught++; s.stun = STUN_CATCH;
      if (s.caught >= lv.goal) s.res = 'win';
    } else {
      s.misses++; s.stun = STUN_MISS;
      // 老鼠嚇跑了，換一個地方躲
      s.mouse = spawnMouse(f, s.r, m); if (lv.moves) s.mouse.timer = s.r.range(...lv.still);
      s.heard = null; s.ripples.length = 0;
    }
    if (!s.res && s.jumps >= lv.jumps && s.caught < lv.goal) s.res = 'hungry';
    if (!s.res && lv.time && s.t >= lv.time) s.res = 'time';
  }
  /** 星星：抓夠了 1 顆；撲空不超過 1 次 1 顆；在標準時間內 1 顆。 */
  function stars(s, i) {
    if (s.res !== 'win') return 0;
    return 1 + (s.misses <= 1 ? 1 : 0) + (s.t <= level(i).par ? 1 : 0);
  }
  /** 朝東北（對齊磁場）跳和朝別的方向跳，各跳了幾次、成功幾次。 */
  function tally(log) {
    const ne = log.filter((l) => l.ne), other = log.filter((l) => !l.ne);
    return { neN: ne.length, neOk: ne.filter((l) => l.ok).length, otN: other.length, otOk: other.filter((l) => l.ok).length };
  }
  /** 隊長示範：走到「老鼠在東北方 D0」的地方，等老鼠停下來叫，再蓄力到綠色區放開。 */
  function autopilot(s, lv) {
    if (s.jump || s.stun > 0 || !s.heard) return { walk: null, charge: false };
    const d = dirOf(NE), tx = s.heard.x - d.x * D0, ty = s.heard.y - d.y * D0;
    const there = dist(s.fox.x, s.fox.y, tx, ty) < 6;
    const calm = !lv.moves || (s.mouse.mode === 'still' && s.mouse.timer > 1.6 && s.heard.age < 0.4);
    if (s.charge) return { walk: null, charge: s.charge.t < P0 * PERIOD / 2 };
    if (!there) return { walk: { x: tx, y: ty }, charge: false };
    return { walk: null, charge: isAligned(s.fox.face) && calm && isLocked(s) };
  }
  /** 從頭到尾跑一次：policy(s, lv) 回傳 {walk, charge}。 */
  function simulate(i, policy, seed = 7, dt = 1 / 60) {
    const lv = level(i), s = start(i, seed);
    for (let k = 0; k < 60 * 400 && !s.res; k++) step(s, policy(s, lv), dt, lv);
    return s;
  }

  // ---------- 狐狸農場 60 年 ----------
  // 溫順分數 0（很兇、很怕人）到 1（像小狗一樣黏人），都是遊戲的數字。
  const FARM = { START: 0.12, SD: 0.2, PUPS: 6, PICK: 2, ROUNDS: 6, GENS: 10, YEAR: 1959, GAIN: 0.8, ELITE: 0.75 };
  const KINDS = ['bite', 'hide', 'calm', 'friendly'];
  /** 行為：咬人、躲起來、讓人摸、搖尾巴嗚嗚叫（「溫順明星」）。 */
  const behavior = (t) => (t < 0.25 ? 'bite' : t < 0.5 ? 'hide' : t < FARM.ELITE ? 'calm' : 'friendly');
  /** 外表的改變：族群越溫順，越常出現（遊戲把機率放大了，真實的垂耳很少見）。 */
  function traitOdds(mu) {
    return {
      piebald: clamp(0.03 + 0.5 * (mu - 0.35), 0.03, 0.4),
      curly: clamp(0.03 + 0.6 * (mu - 0.3), 0.03, 0.45),
      floppy: clamp(0.35 * (mu - 0.45), 0, 0.25),
    };
  }
  /** 這一代給你看的 6 隻小狐狸。 */
  function litter(mu, seed) {
    const r = rng(seed), o = traitOdds(mu);
    // 一窩裡有比較兇的、也有比較乖的（分散開來，才挑得出來），順序打亂
    const z = [-1.4, -0.8, -0.3, 0.2, 0.7, 1.3].map((v) => v + r.gauss() * 0.25);
    for (let i = z.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [z[i], z[j]] = [z[j], z[i]]; }
    return z.map((zz) => {
      const tame = clamp(mu + zz * FARM.SD, 0, 1.15);
      return { tame, kind: behavior(tame), piebald: r() < o.piebald, curly: r() < o.curly, floppy: r() < o.floppy, seed: Math.floor(r() * 1e6) };
    });
  }
  /** 選好的爸爸媽媽決定下一輪（10 代以後）的平均溫順分數。 */
  function nextMu(mu, picked) {
    if (!picked.length) return mu;
    const m = picked.reduce((a, p) => a + p.tame, 0) / picked.length;
    return clamp(mu + FARM.GAIN * (m - mu), 0, 1.05);
  }
  function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
  /** 族群裡「溫順明星」（溫順分數 0.75 以上）佔幾成。 */
  const eliteFrac = (mu) => 1 - 0.5 * (1 + erf((FARM.ELITE - mu) / (FARM.SD * Math.SQRT2)));
  /** 壓力荷爾蒙（遊戲的指數，野生組 = 100）：越溫順越低。 */
  const stress = (mu) => Math.round(100 * (1 - 0.55 * clamp((mu - FARM.START) / (1 - FARM.START), 0, 1)));
  const yearOf = (round) => FARM.YEAR + round * FARM.GENS;
  /** 每一輪都挑最溫順的兩隻，6 輪以後會怎樣（測試和示範用）。 */
  function bestRun(seed = 3) {
    let mu = FARM.START;
    for (let k = 0; k < FARM.ROUNDS; k++) { const l = litter(mu, seed * 100 + k); mu = nextMu(mu, [...l].sort((a, b) => b.tame - a.tame).slice(0, FARM.PICK)); }
    return mu;
  }

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'mousing', date: '' },        // 捕鼠跳：紅狐聽到雪下的老鼠，跳高高、頭朝下撲進雪裡
    { id: 'faceplant', date: '' },      // 撲空：研究裡朝其他方向跳，成功的不到 2 成
    { id: 'czech', date: '2011' },      // Červený 等人在捷克記錄 84 隻紅狐、將近 600 次捕鼠跳，2011 年發表
    { id: 'farm', date: '1959' },       // 別利亞耶夫在新西伯利亞開始只挑溫順的銀狐
    { id: 'floppy', date: '1969' },     // 大約第 10 代，第一次出現垂耳朵的小狐狸
    { id: 'london', date: '2020' },     // 倫敦一帶的城市狐狸，口鼻比鄉下狐狸短、寬
  ];

  const api = { rng, clamp, DEG, dirOf, bearing, angDiff, dist, FIELD, NE, ALIGN, D0, RING, CATCH, JMIN, JRANGE, PERIOD, P0, ZONE, STUN_MISS, STUN_CATCH, jumpDist, jumpTime, chargeAt, LEVELS, level, spawnMouse, start, isAligned, isLocked, releaseDist, ringAt, step, stars, tally, autopilot, simulate,
    FARM, KINDS, behavior, traitOdds, litter, nextMu, eliteFrac, stress, yearOf, bestRun, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FoxjumpModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
