// 奇異鳥的喙尖雷達——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「夜裡的喙尖雷達」：當一隻奇異鳥在漆黑的森林地上找蟲。看不到地下，
//   要靠喙尖的鼻孔聞（氣味範圍大、不精準），再用喙尖的感覺小窩感覺蟲在土裡動的震動（範圍小、很準，左右兩邊比一比就知道蟲在哪一邊）；
//   對準了再按住戳下去。戳空了浪費力氣，戳到樹根會卡住。後面的關卡有雨滴的假震動、肚子裡越長越大的巨蛋、外來的白鼬。
// 玩法二「奇異鳥研究站」：蛋比一比、早成鳥寶寶、不像鳥的身體、線索偵探（舊實驗「喙尖探探看」）。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 地面（遊戲單位：左右 0–100 格，地下深度 0–12 格；示意，不是真的公分） ----------
  const XMIN = 6, XMAX = 94;      // 奇異鳥身體能走到的範圍
  const BILL = 9;                 // 喙尖在身體前面幾格
  const WALK = 10;                // 走路速度（格／秒）
  const DMAX = 10.5;              // 喙最深插到哪裡
  const PROBE_V = 7;              // 按住時，喙每秒往下插幾格
  const PULL_V = 18;              // 放開時，喙每秒拔出來幾格
  const CATCH = 2.6;              // 喙尖和蟲左右差這麼多以內，插到蟲的深度就吃得到
  const MISS_D = 2.5;             // 插得比這個深、又沒吃到，就算「戳空」（輕輕點地面不算）
  const PIT = 2.2;                // 左、中、右三個感覺小窩的間隔（示意，放大很多）
  const TAP_EVERY = 0.5;          // 走路時每 0.5 秒用喙尖點一下地面
  const TAP_LONG = 0.16;          // 每一點，喙尖碰到地面 0.16 秒
  const TURN = 0.25;              // 轉身動畫（秒，只是畫面）
  const BURROW = 50;              // 第 5 關：中間的樹洞（躲白鼬）
  const BURROW_R = 3.5;

  // ---------- 力氣（0–100，遊戲設定） ----------
  const WALK_COST = 0.35;         // 走路每秒
  const HOLD_COST = 2;            // 喙插得深（> 2.5 格）時每秒
  const MISS_COST = 6;            // 戳空一次
  const STUCK_COST = 5;           // 卡在樹根
  const WIGGLE_COST = 1.5;        // 每拔一下
  const STUCK_N = 5;              // 要拔 5 下才拔得出來
  const FOOD = 8;                 // 吃到一隻蟲，補回的力氣

  // ---------- 第 4 關：肚子裡的蛋（佔媽媽體重的比例） ----------
  const EGG0 = 0.08, EGG1 = 0.2;  // 從 8% 長到 20%
  const GUT_PER = 18;             // 一隻蟲佔肚子的空間
  const GUT_DIG = 6;              // 每秒消化
  /** 蛋越大，肚子能裝的越少：蛋 8% 時 100，蛋 20% 時 0（真的奇異鳥媽媽生蛋前兩三天吃不下東西）。 */
  const gutCap = (egg) => clamp(100 * (1 - (egg - EGG0) / (EGG1 - EGG0)), 0, 100);
  /** 蛋越大走得越慢。 */
  const eggSpeed = (egg) => clamp(1.15 - 2.5 * egg, 0.5, 1);

  // ---------- 第 5 關：白鼬 ----------
  const STOAT_WARN = 3;           // 出現前 3 秒先聽到沙沙聲
  const STOAT_V = 8.5;            // 白鼬的速度
  const STOAT_CATCH = 4;          // 這麼近，又不在樹洞裡，就被撲到
  const STOAT_SNIFF = 2;          // 在樹洞口嗅 2 秒
  const TRAPS = [28, 74];         // 保育人員放的陷阱

  // ---------- 震動和氣味（相對單位） ----------
  /** 震動傳到某個距離剩多少：離越遠越弱（土會吸收震動），A(d)=100·e^(−0.1d)/(1+d/3)。 */
  const vibA = (d) => (100 * Math.exp(-0.1 * d)) / (1 + d / 3);
  /** 蟲在扭：一陣一陣的，0.55–1。 */
  const wiggle = (w, t) => 0.55 + 0.45 * Math.pow(Math.max(0, Math.sin(2 * Math.PI * (t / w.period + w.phase))), 2);
  /** 氣味：只看左右距離，範圍大但不精準。 */
  const smellA = (dx) => 100 * Math.exp(-((dx / 16) ** 2));

  // ---------- 關卡 ----------
  // worms：幾隻蟲；goal：要吃幾隻；deep：蟲的深度範圍；roots：幾條樹根；rain：下雨；egg：媽媽肚子裡的蛋；stoats：白鼬什麼時候來
  const LEVELS = [
    { id: 'first', dur: 80, E0: 80, worms: 4, goal: 3, deep: [3, 5], roots: 0, missOk: 2 },
    { id: 'roots', dur: 95, E0: 80, worms: 5, goal: 4, deep: [4, 9], roots: 4, missOk: 2 },
    { id: 'rain', dur: 90, E0: 75, worms: 6, goal: 5, deep: [3, 8], roots: 2, rain: true, missOk: 3 },
    { id: 'egg', dur: 90, E0: 80, worms: 8, goal: 6, deep: [3, 7], roots: 1, egg: true, missOk: 3 },
    { id: 'wild', dur: 100, E0: 70, worms: 6, goal: 5, deep: [3, 6], roots: 2, chick: true, missOk: 3,
      stoats: [{ t: 12, from: 1 }, { t: 36, from: -1, trap: true }, { t: 60, from: 1 }, { t: 82, from: -1, trap: true }] },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];

  // ---------- 亂數（固定種子，方便測試） ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /** 做一塊地：蟲和樹根的位置。蟲和蟲至少隔 9 格；樹根不會剛好擋在蟲的正上方。 */
  function makeWorld(lv, seed) {
    const L = level(lv), r = rng(seed * 7919 + lv * 131 + 17), worms = [], roots = [];
    // 分成一格一格的位置，每一格放一隻（隔得夠開），再稍微抖一下
    const segs = L.stoats ? [[14, BURROW - 9], [BURROW + 9, 86]] : [[14, 86]];
    const total = segs.reduce((a, [p, q]) => a + q - p, 0), slot = total / L.worms, slack = Math.max(0, slot - 8.5);
    for (let i = 0; i < L.worms; i++) {
      let u = (i + 0.5) * slot + (r() - 0.5) * slack, x = 0;
      for (const [p, q] of segs) { if (u <= q - p) { x = p + u; break; } u -= q - p; }
      worms.push({ x, depth: L.deep[0] + r() * (L.deep[1] - L.deep[0]), period: 1.1 + r() * 0.6, phase: r(), eaten: false });
    }
    worms.sort((a, b) => a.x - b.x);
    for (let k = 0; roots.length < L.roots && k < 3000; k++) {
      const w = (k > 1500 ? 2 : 4) + r() * (k > 1500 ? 2 : 5), x0 = 8 + r() * (92 - w - 8), x1 = x0 + w;
      if (worms.some((m) => m.x > x0 - 3.2 && m.x < x1 + 3.2)) continue;
      if (roots.some((q) => x0 < q.x1 + 3 && x1 > q.x0 - 3)) continue;
      if (L.stoats && x1 > BURROW - 5 && x0 < BURROW + 5) continue;
      roots.push({ x0, x1, depth: 1.6 + r() * 1.8 });
    }
    return { worms, roots };
  }

  function start(lv, seed = 1) {
    const L = level(lv), w = makeWorld(lv, seed);
    const x0 = L.stoats ? BURROW : 50;
    return {
      t: 0, x: x0, face: 1, d: 0, dMax: 0, retract: false, needRelease: false, caught: false,
      stuck: false, stuckN: 0, stuckCount: 0, E: L.E0, minE: L.E0, eaten: 0, misses: 0, stabs: 0,
      worms: w.worms, roots: w.roots, tapT: 0, tapping: false, touching: false,
      read: { L: 0, C: 0, R: 0, smell: 0, rain: 0 }, rainAmp: 0, rainT: 0.3, rseed: (seed * 2654435761) >>> 0,
      egg: L.egg ? EGG0 : 0, gut: 0, full: 0, eggAtDone: 0,
      stoats: L.stoats ? L.stoats.map((q) => ({ ...q, phase: 'wait', x: q.from > 0 ? 112 : -12, sniff: 0, gone: 0 })) : [],
      inBurrow: false, hid: 0, trapped: 0,
      res: null, ev: [],
    };
  }
  const tipX = (s) => s.x + s.face * BILL;
  /** 喙尖下面是哪一條樹根。 */
  const rootAt = (s, x) => s.roots.find((q) => x >= q.x0 && x <= q.x1) || null;
  /** 三個感覺小窩（左、中、右）在深度 dd 感覺到的震動（不含雨）。 */
  function vibAt(s, x, dd, t) {
    const out = [0, 0, 0];
    for (const w of s.worms) {
      if (w.eaten) continue;
      const k = wiggle(w, t);
      [-PIT, 0, PIT].forEach((o, i) => { out[i] = Math.max(out[i], vibA(Math.hypot(x + o - w.x, dd - w.depth)) * k); });
    }
    return out;
  }
  function smellAt(s, x) { let m = 0; for (const w of s.worms) if (!w.eaten) m = Math.max(m, smellA(x - w.x)); return m; }
  /** 震動告訴你蟲在哪一邊：-1 左、1 右、0 差不多在正下方（或感覺不到）。 */
  function vibDir(rd) {
    const big = Math.max(rd.L, rd.R, rd.C);
    if (big < 3) return null;
    if ((rd.rain || 0) > 0.45 * big) return 'rain';   // 雨滴的震動蓋過去了：三個小窩都一樣大，分不出來
    const diff = rd.R - rd.L;
    if (Math.abs(diff) < Math.max(1.2, 0.18 * big)) return 0;
    return Math.sign(diff);
  }
  const done = (s, L) => s.eaten >= L.goal;

  /** 一小步。input：{ move: -1…1 走路, probe: 按住戳, wiggle: 這一步按了一下（卡住時拔） }。 */
  function step(s0, input, dt, lv) {
    if (s0.res) return s0;
    const L = level(lv);
    const s = { ...s0, worms: s0.worms.map((w) => ({ ...w })), stoats: s0.stoats.map((q) => ({ ...q })), read: { ...s0.read }, ev: [] };
    const t = s.t, probe = !!input.probe;
    let move = clamp(+input.move || 0, -1, 1);
    // 雨滴（第 3 關）：一陣一陣、每個感覺小窩都一樣的假震動
    if (L.rain) {
      s.rseed = (Math.imul(s.rseed, 1664525) + 1013904223) >>> 0;
      const r1 = s.rseed / 4294967296;
      s.rainT -= dt; s.rainAmp = Math.max(0, s.rainAmp - 110 * dt);
      if (s.rainT <= 0) { s.rainAmp = 14 + r1 * 26; s.rainT = 0.18 + ((r1 * 7.3) % 1) * 0.35; }
    }
    // 肚子裡的蛋（第 4 關）
    if (L.egg) { s.egg = EGG0 + (EGG1 - EGG0) * clamp(t / L.dur, 0, 1); s.gut = Math.max(0, s.gut - GUT_DIG * dt); }
    const speed = WALK * (L.chick ? 0.85 : 1) * (L.egg ? eggSpeed(s.egg) : 1);
    if (!probe) s.needRelease = false;
    // ---- 卡在樹根 ----
    if (s.stuck) {
      move = 0;
      if (input.wiggle) { s.stuckN--; s.E -= WIGGLE_COST; s.ev.push('wiggle'); if (s.stuckN <= 0) { s.stuck = false; s.retract = true; s.needRelease = true; s.ev.push('free'); } }
    } else if (s.d > 0 || (probe && !s.needRelease)) {
      // ---- 喙在土裡：不能走 ----
      move = 0;
      const down = probe && !s.retract && !s.needRelease;
      if (down) {
        const before = s.d;
        s.d = Math.min(DMAX, s.d + PROBE_V * dt); s.dMax = Math.max(s.dMax, s.d);
        if (before === 0) s.ev.push('touch');
        const tx = tipX(s), rt = rootAt(s, tx);
        if (rt && s.d >= rt.depth) { s.d = rt.depth; s.stuck = true; s.caught = true; s.stuckN = STUCK_N; s.stuckCount++; s.E -= STUCK_COST; s.ev.push('stuck'); }
        if (s.d > MISS_D) s.E -= HOLD_COST * dt;
        // 吃到蟲了嗎？
        if (!s.stuck) for (const w of s.worms) {
          if (w.eaten || Math.abs(tx - w.x) > CATCH || s.d < w.depth - 0.3) continue;
          if (L.egg && s.gut + GUT_PER > gutCap(s.egg) + 4) { s.full++; s.caught = true; s.retract = true; s.needRelease = true; s.ev.push('full'); break; }
          w.eaten = true; s.eaten++; s.caught = true; s.E = Math.min(100, s.E + FOOD); s.gut += GUT_PER;
          s.retract = true; s.needRelease = true; s.ev.push('catch'); break;
        }
      } else {
        s.d = Math.max(0, s.d - PULL_V * dt);
        if (s.d === 0) {
          if (s.dMax >= MISS_D) { s.stabs++; if (!s.caught) { s.misses++; s.E -= MISS_COST; s.ev.push('miss'); } }
          s.dMax = 0; s.caught = false; s.retract = false;
        }
      }
    }
    // ---- 走路 ----
    s.turn = Math.max(0, (s.turn || 0) - dt);
    if (move) {
      // 往反方向走：以喙尖為中心轉身（喙尖留在原地，身體繞到另一邊），這樣對準的位置不會跑掉
      const sg = Math.sign(move);
      if (sg !== s.face && Math.abs(move) > 0.02) {
        const nx = tipX(s) - sg * BILL;
        if (nx >= XMIN && nx <= XMAX) { s.turnFrom = s.x; s.x = nx; s.face = sg; s.turn = TURN; s.ev.push('turn'); }
      }
      s.x = clamp(s.x + move * speed * dt, XMIN, XMAX);
      s.E -= WALK_COST * Math.abs(move) * dt;
      s.tapT += dt;
    } else s.tapT = 0;
    // 走路時喙尖一點一點碰地面
    s.tapping = !!move && s.d === 0 && s.tapT % TAP_EVERY < TAP_LONG;
    if (s.tapping && !s0.tapping) s.ev.push('tap');
    s.touching = s.d > 0 || s.tapping;
    // ---- 感覺 ----
    const tx = tipX(s);
    s.read.smell = smellAt(s, tx);
    if (s.touching) {
      const v = vibAt(s, tx, Math.max(s.d, 0.4), t), rain = L.rain ? s.rainAmp : 0;
      s.read.L = v[0] + rain; s.read.C = v[1] + rain; s.read.R = v[2] + rain; s.read.rain = rain; s.read.fresh = 0;
    } else {
      const k = Math.exp(-dt / 0.35);
      s.read.L *= k; s.read.C *= k; s.read.R *= k; s.read.rain *= k; s.read.fresh = (s.read.fresh || 0) + dt;
    }
    // ---- 白鼬（第 5 關） ----
    s.inBurrow = !!L.stoats && Math.abs(s.x - BURROW) < BURROW_R && s.d === 0 && !s.stuck;
    if (s.inBurrow && !move) s.hid += dt;
    for (const q of s.stoats) {
      if (q.phase === 'wait' && t >= q.t - STOAT_WARN) { q.phase = 'warn'; s.ev.push('warn'); }
      if (q.phase === 'warn' && t >= q.t) { q.phase = 'run'; q.x = q.from > 0 ? 108 : -8; s.ev.push('stoat'); }
      if (q.phase === 'run') {
        const target = s.inBurrow ? BURROW : s.x, dir = Math.sign(target - q.x) || -q.from;
        const nx = q.x + dir * STOAT_V * dt;
        if (q.trap && TRAPS.some((tp) => (q.x - tp) * (nx - tp) <= 0)) { q.x = TRAPS.find((tp) => (q.x - tp) * (nx - tp) <= 0); q.phase = 'trapped'; s.trapped++; s.ev.push('trap'); continue; }
        q.x = nx;
        if (!s.inBurrow && Math.abs(q.x - s.x) < STOAT_CATCH) { s.res = 'stoat'; s.ev.push('pounce'); }
        else if (s.inBurrow && Math.abs(q.x - BURROW) < 6) { q.phase = 'sniff'; q.sniff = 0; s.ev.push('sniff'); }
      } else if (q.phase === 'sniff') {
        q.sniff += dt;
        if (!s.inBurrow) { q.phase = 'run'; }
        else if (q.sniff >= STOAT_SNIFF) { q.phase = 'leave'; s.ev.push('leave'); }
      } else if (q.phase === 'leave') {
        q.x += q.from * STOAT_V * 1.6 * dt;
        if (q.x > 115 || q.x < -15) q.phase = 'gone';
      } else if (q.phase === 'trapped') q.gone += dt;
    }
    s.minE = Math.min(s.minE, s.E);
    s.t += dt;
    if (s.res) return s;
    if (s.E <= 0) { s.E = 0; s.res = 'tired'; }
    else if (done(s, L) && s.d === 0) { s.res = 'done'; s.eggAtDone = s.egg; }
    else if (s.t >= L.dur) s.res = L.egg ? 'egg' : 'dawn';
    return s;
  }
  /** 現在有白鼬的危險嗎（警告中、跑過來、在洞口嗅）。 */
  const stoatNear = (s) => s.stoats.some((q) => q.phase === 'warn' || q.phase === 'run' || q.phase === 'sniff');

  // ---------- 隊長示範／自動過關（偷看答案：知道蟲在哪） ----------
  function autopilot(s, lv) {
    const L = level(lv);
    if (s.stuck) return { move: 0, probe: false, wiggle: true };
    if (s.d > 0 && (s.retract || s.needRelease)) return { move: 0, probe: false };
    // 白鼬來了：先躲進樹洞
    if (L.stoats && stoatNear(s)) {
      if (s.d > 0) return { move: 0, probe: false };
      const dx = BURROW - s.x;
      return { move: Math.abs(dx) < 0.8 ? 0 : clamp(dx / 2, -1, 1), probe: false };
    }
    const left = s.worms.filter((w) => !w.eaten);
    if (!left.length) return { move: 0, probe: false };
    // 選定一隻（記在 s.ai，免得走一走又換目標）：離身體最近的
    let w = s.worms[s.ai];
    if (!w || w.eaten) { w = left.reduce((a, b) => (Math.abs(b.x - s.x) < Math.abs(a.x - s.x) ? b : a)); s.ai = s.worms.indexOf(w); }
    const tx = tipX(s);
    if (Math.abs(tx - w.x) < 0.9) {
      if (L.egg && s.gut + GUT_PER > gutCap(s.egg) + 4) return { move: 0, probe: false };
      return { move: 0, probe: !s.needRelease };
    }
    if (s.d > 0) return { move: 0, probe: false };
    const dx = w.x - tx;
    return { move: Math.sign(dx) * clamp(Math.abs(dx) / 2.2, 0.06, 1), probe: false };
  }

  /** 星星：過關 1 顆；戳空不超過幾次 1 顆；每一關自己的挑戰 1 顆。 */
  function bonus(s, lv) {
    const id = level(lv).id;
    if (id === 'first') return s.t <= 40;
    if (id === 'roots') return s.stuckCount === 0;
    if (id === 'rain') return s.E >= 40;
    if (id === 'egg') return s.eggAtDone <= 0.16;
    return s.E >= 35;
  }
  function stars(s, lv) {
    if (s.res !== 'done') return 0;
    return 1 + (s.misses <= level(lv).missOk ? 1 : 0) + (bonus(s, lv) ? 1 : 0);
  }

  // ---------- 玩法二：研究站 ----------
  // 蛋比一比：寶寶（或蛋）佔媽媽體重的百分比（大約）
  const EGGS = [
    { id: 'human', pct: 5.5, lo: 2, hi: 10 },     // 3.3 公斤的寶寶／60 公斤的媽媽
    { id: 'ostrich', pct: 1.5, lo: 0, hi: 5 },    // 1.4 公斤的蛋／100 公斤左右的媽媽
    { id: 'kiwi', pct: 17.5, lo: 12, hi: 24 },    // 15–20%
  ];
  const GUESS_MAX = 40;
  const eggOk = (id, g) => { const e = EGGS.find((x) => x.id === id); return !!e && g >= e.lo && g <= e.hi; };
  // 早成鳥寶寶：每一題是奇異鳥寶寶（kiwi）還是麻雀寶寶（sparrow）
  const CHICK = [
    { id: 'feather', who: 'kiwi' }, { id: 'naked', who: 'sparrow' }, { id: 'yolk', who: 'kiwi' },
    { id: 'fed', who: 'sparrow' }, { id: 'alone', who: 'kiwi' }, { id: 'long', who: 'kiwi' },
  ];
  // 不像鳥的身體：五個地方
  const BODY = ['nose', 'whisker', 'wing', 'feather', 'leg'];
  // 線索偵探：三回合（兩個感覺都開、只有觸覺、都關掉）
  const DETECT = [{ id: 'both', smell: true, touch: true, max: 6 }, { id: 'touch', smell: false, touch: true, max: 8 }, { id: 'none', smell: false, touch: false }];
  const DETECT_HIDE = [{ x: 63, depth: 5 }, { x: 31, depth: 6 }, { x: 72, depth: 4 }];
  /** 偵探：在 x 點一下，三個感覺小窩（喙尖插到深度 2）和鼻子的讀數。 */
  function probeRead(round, x) {
    const R = DETECT[round], h = DETECT_HIDE[round];
    const vib = [-PIT, 0, PIT].map((o) => (R.touch ? vibA(Math.hypot(x + o - h.x, 2 - h.depth)) : 0));
    return { L: vib[0], C: vib[1], R: vib[2], smell: R.smell ? smellA(x - h.x) : 0, found: (R.touch || R.smell) && Math.abs(x - h.x) <= CATCH };
  }

  // ---------- 收集卡 ----------
  const RECORDS = [{ id: 'nose' }, { id: 'pits' }, { id: 'rain' }, { id: 'egg' }, { id: 'wild' }, { id: 'oops' }, { id: 'eggs' }, { id: 'chick' }, { id: 'body' }, { id: 'detect' }];

  const api = { XMIN, XMAX, BILL, TURN, WALK, DMAX, PROBE_V, PULL_V, CATCH, MISS_D, PIT, TAP_EVERY, TAP_LONG, BURROW, BURROW_R,
    WALK_COST, HOLD_COST, MISS_COST, STUCK_COST, WIGGLE_COST, STUCK_N, FOOD, EGG0, EGG1, GUT_PER, GUT_DIG, gutCap, eggSpeed,
    STOAT_WARN, STOAT_V, STOAT_CATCH, STOAT_SNIFF, TRAPS, vibA, wiggle, smellA, LEVELS, level, rng, makeWorld, start, tipX, rootAt,
    vibAt, smellAt, vibDir, step, stoatNear, autopilot, bonus, stars, EGGS, GUESS_MAX, eggOk, CHICK, BODY, DETECT, DETECT_HIDE, probeRead, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KiwitipModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
