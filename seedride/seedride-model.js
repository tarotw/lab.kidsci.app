// 大犀鳥爸爸的雨林快遞——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「雨林快遞」：當犀鳥爸爸，在樹冠間飛來飛去摘果子，從樹洞的細縫餵封在裡面的媽媽和寶寶；
//   自己吞下的大種子過一會兒才吐出來，落在「森林的空地上、離大樹遠」才會長成新樹（雨林農夫）。
// 玩法二「犀鳥研究站」：盔突化妝、蒸汽火車翅膀、封洞育雛、種子要飛多遠。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 亂數（固定種子，可以重做） ----------
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function draw(s) { s.seed = (s.seed + 0x6D2B79F5) >>> 0; let t = s.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  // ---------- 世界 ----------
  const H = 600;             // 世界的高度（遊戲單位）
  const GROUND = 560;        // 地面
  const SKY = 70;            // 最高飛到哪裡
  const CAP = 4;             // 嗉囊（喉嚨）一次最多帶幾顆果子回家
  const BELLY = 2;           // 爸爸自己肚子裡最多同時有幾顆大種子
  const PICK = 0.26;         // 在樹冠裡多久摘到一顆（秒）
  const FEED = 0.32;         // 在樹洞縫口多久餵一顆（秒）
  const SLIT_R = 46;         // 離縫口多近才餵得到
  const UNDER = 105;         // 離樹幹這麼近：樹下太擠、太暗，種子被老鼠和蟲吃掉
  const NEAR_SAP = 46;       // 離剛長出的小樹這麼近：太擠
  const STUN = 1.5;          // 被彈弓打到，暈幾秒
  const HURT = 3;            // 被打到幾次：爸爸受傷，任務失敗
  const STONE_V = 390;       // 石頭飛多快
  const BIRD_R = 24;         // 犀鳥的身體多大（碰撞）

  // trees：kind fig（無花果，小種子）／big（大種子的果樹，像肉豆蔻）。n 一開始有幾顆，max 最多，regrow 每秒長回幾顆。
  // zones：farm 稻田、river 河、hunt 有獵人的村子邊（until：巢守護者幾秒時趕走獵人）。
  const fig = (x, y, n, regrow = 0.25, max = n) => ({ kind: 'fig', x, y, r: 78, n, max, regrow });
  const big = (x, y, n, regrow = 0.35, max = n) => ({ kind: 'big', x, y, r: 84, n, max, regrow });
  const LEVELS = [
    { id: 'fig', W: 1700, T: 60, par: 30, drain: 2.2, feed: 11, goal: 8, plant: 0, start: 66, speed: 340, nest: 850, delay: [6, 8],
      trees: [fig(420, 250, 6, 0.45), fig(1280, 230, 6, 0.45), fig(150, 280, 4, 0.3)], zones: [] },
    { id: 'seed', W: 2400, T: 75, par: 48, drain: 2.2, feed: 11, goal: 9, plant: 3, start: 70, speed: 350, nest: 1200, delay: [5, 7],
      trees: [fig(880, 240, 4, 0.2), fig(1560, 250, 3, 0.2), big(360, 220, 8, 0.4), big(2060, 230, 8, 0.4)], zones: [] },
    { id: 'chick', W: 2600, T: 80, par: 55, drain: 3.0, feed: 10, goal: 13, plant: 4, start: 72, speed: 360, nest: 1300, delay: [4, 8],
      trees: [fig(980, 240, 4, 0.3), fig(2380, 250, 5, 0.3), big(330, 220, 8, 0.45), big(1700, 230, 7, 0.4)],
      zones: [{ kind: 'river', x0: 560, x1: 680 }, { kind: 'farm', x0: 1880, x1: 2220 }] },
    { id: 'danger', W: 2800, T: 85, par: 58, drain: 2.7, feed: 10, goal: 13, plant: 4, start: 72, speed: 360, nest: 1400, delay: [4, 8],
      trees: [fig(260, 220, 10, 0.6), fig(1050, 240, 4, 0.3), fig(1800, 250, 4, 0.3), big(700, 230, 7, 0.4), big(2130, 220, 7, 0.4), big(2600, 230, 10, 0.6)],
      zones: [{ kind: 'hunt', x0: 0, x1: 480 }, { kind: 'hunt', x0: 2420, x1: 2800 }, { kind: 'farm', x0: 1520, x1: 1700 }] },
    { id: 'hnap', W: 3200, T: 110, par: 85, drain: 2.8, feed: 9, goal: 22, plant: 6, start: 72, speed: 370, nest: 1600, delay: [4, 8], months: true,
      trees: [fig(300, 230, 8, 0.5), fig(1150, 240, 4, 0.3), fig(2050, 250, 4, 0.3), big(820, 220, 7, 0.4), big(2450, 230, 7, 0.4), big(2950, 220, 9, 0.5)],
      zones: [{ kind: 'hunt', x0: 0, x1: 560, until: 40 }, { kind: 'hunt', x0: 2760, x1: 3200, until: 70 }, { kind: 'farm', x0: 1820, x1: 1960 }, { kind: 'river', x0: 1320, x1: 1400 }] },
  ];
  const PAR = LEVELS.map((l) => l.par);
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  const slit = (L) => ({ x: L.nest, y: 330 });

  function start(lv, seed = 1) {
    const L = level(lv);
    return {
      lv, seed: seed >>> 0, t: 0, res: null,
      bird: { x: L.nest - 140, y: 260, vx: 0, vy: 0, face: 1 },
      hunger: L.start, minHunger: L.start, fed: 0, planted: 0, carry: 0, belly: [], falling: [], saplings: [], pile: 0,
      trees: L.trees.map((t, i) => ({ ...t, id: i })), stones: [], cool: 1.2, hits: 0, stun: 0, pickT: 0, feedT: 0, lost: [], ev: [],
      zonesOff: [], kinds: { under: 0, bad: 0 },
    };
  }
  /** 這個時間，這個區域還有沒有作用（巢守護者會在 until 秒時趕走獵人）。 */
  const zoneOn = (z, t) => !(z.until !== undefined && t >= z.until);
  function zoneAt(L, x, t = 0) { for (const z of L.zones) if (x >= z.x0 && x <= z.x1 && zoneOn(z, t)) return z; return null; }
  /** 種子落在 x：會不會長成樹？ok／under（樹下太擠）／sap（離小樹太近）／farm／river／hunt（村子） */
  function ground(s, x) {
    const L = level(s.lv), z = zoneAt(L, x, 0);
    if (z) return z.kind;
    if (x < 30 || x > L.W - 30) return 'edge';
    if (Math.abs(x - L.nest) < UNDER) return 'under';
    for (const tr of s.trees) if (Math.abs(x - tr.x) < UNDER) return 'under';
    for (const sp of s.saplings) if (Math.abs(x - sp.x) < NEAR_SAP) return 'sap';
    return 'ok';
  }
  const dueIn = (s) => (s.belly.length ? Math.min(...s.belly.map((b) => b.t)) : Infinity);
  const month = (s) => { const L = level(s.lv); return L.months ? Math.min(8, 3 + Math.floor(s.t / L.T * 6)) : 0; };

  /** 走一步。input：{ tx, ty }（要飛去的點，null 就慢慢停下）或 { kx, ky }（鍵盤方向 -1~1）。 */
  function step(s, input, dt) {
    const L = level(s.lv), b = s.bird; s.ev = [];
    if (s.res) return s;
    s.t += dt;
    // 爸爸的動作
    if (s.stun > 0) {
      s.stun = Math.max(0, s.stun - dt); b.vx *= 1 - Math.min(1, dt * 3); b.vy = Math.min(160, b.vy + 400 * dt);
    } else {
      let dvx = 0, dvy = 0;
      if (input && (input.kx || input.ky)) { const m = Math.hypot(input.kx, input.ky) || 1; dvx = input.kx / m * L.speed; dvy = input.ky / m * L.speed; }
      else if (input && input.tx !== undefined && input.tx !== null) {
        const dx = input.tx - b.x, dy = input.ty - b.y, d = Math.hypot(dx, dy);
        if (d > 6) { const sp = L.speed * Math.min(1, d / 110); dvx = dx / d * sp; dvy = dy / d * sp; }
      }
      const k = Math.min(1, dt * 6); b.vx += (dvx - b.vx) * k; b.vy += (dvy - b.vy) * k;
    }
    b.x = clamp(b.x + b.vx * dt, 20, L.W - 20); b.y = clamp(b.y + b.vy * dt, SKY, GROUND - 50);
    if (Math.abs(b.vx) > 20) b.face = Math.sign(b.vx);
    // 餓：媽媽和寶寶一直在消耗
    s.hunger = Math.max(0, s.hunger - L.drain * dt); s.minHunger = Math.min(s.minHunger, s.hunger);
    // 果樹慢慢再長出果子
    for (const tr of s.trees) tr.n = Math.min(tr.max, tr.n + tr.regrow * dt);
    // 摘果子：在樹冠裡就會摘（大種子的果樹，爸爸自己先吃一顆）
    const inTree = s.stun > 0 ? null : s.trees.find((tr) => Math.hypot(b.x - tr.x, b.y - tr.y) < tr.r * 0.85 && tr.n >= 1);
    if (inTree && (s.carry < CAP || (inTree.kind === 'big' && L.plant && s.belly.length < BELLY))) {
      s.pickT += dt;
      if (s.pickT >= PICK) {
        s.pickT = 0; inTree.n -= 1;
        if (inTree.kind === 'big' && L.plant && s.belly.length < BELLY) {
          const [a, c] = L.delay; s.belly.push({ t: a + draw(s) * (c - a), from: inTree.id, max: c });
          s.ev.push({ type: 'eat', x: inTree.x, y: inTree.y });
        } else { s.carry += 1; s.lost.push(inTree.kind); s.ev.push({ type: 'pick', kind: inTree.kind, x: b.x, y: b.y }); }
      }
    } else s.pickT = 0;
    // 餵食：在縫口
    const sl = slit(L);
    if (s.stun <= 0 && s.carry > 0 && Math.hypot(b.x - sl.x, b.y - sl.y) < SLIT_R) {
      s.feedT += dt;
      if (s.feedT >= FEED) {
        s.feedT = 0; s.carry -= 1; const kind = s.lost.shift() || 'fig';
        s.fed += 1; s.hunger = Math.min(100, s.hunger + L.feed);
        if (kind === 'big') s.pile += 1;   // 媽媽把大種子從縫口吐出去：都掉在巢樹底下
        s.ev.push({ type: 'feed', kind });
      }
    } else s.feedT = 0;
    // 肚子裡的種子：時間到就吐出來（在哪裡吐，就掉在哪裡）
    for (const sd of s.belly) sd.t -= dt;
    for (let i = s.belly.length - 1; i >= 0; i--) if (s.belly[i].t <= 0) { const sd = s.belly.splice(i, 1)[0]; s.falling.push({ x: b.x, y: b.y + 18, vy: 60, from: sd.from }); s.ev.push({ type: 'drop', x: b.x }); }
    for (let i = s.falling.length - 1; i >= 0; i--) {
      const f = s.falling[i]; f.vy += 700 * dt; f.y += f.vy * dt;
      if (f.y >= GROUND) {
        s.falling.splice(i, 1);
        const g = ground(s, f.x);
        if (g === 'ok') { s.saplings.push({ x: f.x, age: 0 }); s.planted += 1; s.ev.push({ type: 'plant', x: f.x }); }
        else { if (g === 'under' || g === 'sap') s.kinds.under++; else s.kinds.bad++; s.ev.push({ type: 'miss', why: g, x: f.x }); }
      }
    }
    for (const sp of s.saplings) sp.age += dt;
    // 獵人（村子邊）：爸爸飛進來，就用彈弓丟石頭
    for (const z of L.zones) if (z.kind === 'hunt' && z.until !== undefined && s.t >= z.until && !s.zonesOff.includes(z.x0)) { s.zonesOff.push(z.x0); s.ev.push({ type: 'guard', x: (z.x0 + z.x1) / 2 }); }
    const hz = L.zones.find((z) => z.kind === 'hunt' && zoneOn(z, s.t) && b.x > z.x0 - 40 && b.x < z.x1 + 40);
    s.cool -= dt;
    if (hz && s.cool <= 0) {
      const hx = clamp(b.x + (b.x < (hz.x0 + hz.x1) / 2 ? 120 : -120), hz.x0 + 30, hz.x1 - 30), hy = GROUND - 30;
      const d = Math.hypot(b.x - hx, b.y - hy), lead = d / STONE_V, ax = b.x + b.vx * lead * 0.7, ay = b.y + b.vy * lead * 0.7, dd = Math.hypot(ax - hx, ay - hy) || 1;
      s.stones.push({ x: hx, y: hy, vx: (ax - hx) / dd * STONE_V, vy: (ay - hy) / dd * STONE_V, life: 2.2 });
      s.cool = 1.5 + draw(s) * 0.6; s.ev.push({ type: 'throw', x: hx });
    }
    for (let i = s.stones.length - 1; i >= 0; i--) {
      const st = s.stones[i]; st.x += st.vx * dt; st.y += st.vy * dt; st.life -= dt;
      if (s.stun <= 0 && Math.hypot(st.x - b.x, st.y - b.y) < BIRD_R + 6) {
        s.stones.splice(i, 1); s.hits += 1; s.stun = STUN; const lostN = s.carry; s.carry = 0; s.lost = [];
        s.ev.push({ type: 'hit', lost: lostN, x: b.x, y: b.y }); if (s.hits >= HURT) { s.res = 'hurt'; return s; }
        continue;
      }
      if (st.life <= 0 || st.y < -50 || st.y > H) s.stones.splice(i, 1);
    }
    // 過關／失敗
    if (s.fed >= L.goal && s.planted >= L.plant) { s.res = 'win'; return s; }
    if (s.hunger <= 0) { s.res = 'hungry'; return s; }
    if (s.t >= L.T) { s.res = s.fed >= L.goal ? 'forest' : 'time'; return s; }
    return s;
  }

  // ---------- 隊長示範／自動過關 ----------
  /** 隊長挑地方吐種子：會長成樹，也不跟正在往下掉的種子擠在一起，也不在獵人旁邊。 */
  const free = (s, x) => ground(s, x) === 'ok' && !zoneAt(level(s.lv), x, s.t) && !s.falling.some((f) => Math.abs(f.x - x) < NEAR_SAP);
  function okNear(s, x) {
    const L = level(s.lv);
    for (let d = 0; d < L.W; d += 15) for (const sg of [1, -1]) { const xx = x + sg * d; if (xx > 40 && xx < L.W - 40 && free(s, xx)) return xx; }
    return x;
  }
  /** 隊長飛遠路時先爬高，飛在樹冠上面，免得半路鑽進別的樹冠摘滿果子。 */
  function cruise(s, t) { if (!t) return t; const b = s.bird; const dx = t.tx - b.x; if (Math.abs(dx) <= 150) return t; return b.y > 160 ? { tx: b.x + Math.sign(dx) * 70, ty: 95 } : { tx: t.tx, ty: 110 }; }
  function autopilot(s) { return cruise(s, pilot(s)); }
  function pilot(s) {
    const L = level(s.lv), b = s.bird, sl = slit(L);
    if (s.stun > 0) return null;
    const due = dueIn(s);
    if (due < 2.6 && !free(s, b.x)) return { tx: okNear(s, b.x), ty: 250 };
    if (due < 0.7) return { tx: b.x, ty: b.y };
    const needPlant = s.planted + s.belly.length + s.falling.length < L.plant, hungry = s.hunger < 48;
    const safe = (tr) => !L.zones.some((z) => z.kind === 'hunt' && zoneOn(z, s.t + 3) && tr.x > z.x0 - 70 && tr.x < z.x1 + 70);
    const cand = s.trees.filter((tr) => tr.n >= 1.5 && safe(tr));
    const goHome = s.carry > 0 && (s.carry >= CAP || hungry || !cand.length || (s.fed + s.carry >= L.goal && !needPlant));
    if (goHome) return { tx: sl.x, ty: sl.y };
    if (s.fed + s.carry >= L.goal && !needPlant) return { tx: sl.x, ty: sl.y };
    let best = null, bs = Infinity;
    for (const tr of cand) {
      let sc = Math.abs(tr.x - b.x) + Math.abs(tr.x - sl.x) * (hungry ? 1.5 : 0.6);
      if (!hungry && needPlant && s.belly.length < BELLY && tr.kind === 'big') sc -= 900;
      if (tr.kind === 'big' && s.belly.length >= BELLY) sc += 200;
      if (sc < bs) { bs = sc; best = tr; }
    }
    if (!best) return { tx: sl.x, ty: sl.y };
    return { tx: best.x, ty: best.y };
  }

  /** 星星：過關 1 顆；在標準時間內 1 顆；媽媽和寶寶的肚子一直沒低於 30 一顆。 */
  function stars(s) { if (s.res !== 'win') return 0; return 1 + (s.t <= level(s.lv).par ? 1 : 0) + (s.minHunger >= 30 ? 1 : 0); }

  // ---------- 玩法二：種子要飛多遠（犀鳥一天的路線，舊版「種子運送地圖」的重點） ----------
  // 路線：從母樹出發，飛出去再繞回來；120 分鐘回到母樹（假想的路線）。
  const ROUTE_MIN = 120;
  function routeAt(m) { const u = clamp(m, 0, ROUTE_MIN) / ROUTE_MIN; return { x: 640 * Math.sin(Math.PI * u), y: 120 * Math.sin(2 * Math.PI * u) }; }
  /** 種子在肚子裡 m 分鐘：落點離母樹多遠（公尺，假想地圖）。 */
  const seedDist = (m) => { const p = routeAt(m); return Math.round(Math.hypot(p.x, p.y)); };
  const DELAYS = [20, 60, 110];

  // ---------- 研究站：封洞 ----------
  const WALL_N = 8;          // 縫口一共要糊幾層
  const WALL_OK = [6, 7];    // 糊到第 6、7 層：剛好留一條縫
  const wallState = (n) => (n >= WALL_N ? 'closed' : WALL_OK.includes(n) ? 'slit' : 'open');

  const RECORDS = [
    { id: 'fig' }, { id: 'seed' }, { id: 'chick' }, { id: 'dad' }, { id: 'hnap' },
    { id: 'hunt' }, { id: 'casque' }, { id: 'wing' }, { id: 'wall' }, { id: 'farmer' },
  ];

  const api = { H, GROUND, SKY, CAP, BELLY, PICK, FEED, SLIT_R, UNDER, NEAR_SAP, STUN, HURT, BIRD_R, LEVELS, PAR, level, slit, start, step, ground, zoneAt, zoneOn, dueIn, month, autopilot, okNear, stars, rng,
    ROUTE_MIN, routeAt, seedDist, DELAYS, WALL_N, WALL_OK, wallState, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SeedrideModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
