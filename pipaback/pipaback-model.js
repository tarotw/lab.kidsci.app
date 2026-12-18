// 負子蟾的河底埋伏——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「河底埋伏」：當一隻負子蟾，像枯葉一樣趴在混濁的河底，星星手指感覺到水流再「咕嚕」一口把小魚小蝦吸進嘴裡；
//   後面加上漂來的葉子和吞不下的大魚、會盯著你看的鳥、水中翻滾把卵排到背上再背著寶寶 16 週，
//   最後一關重現 2026 年 UCLA 的實驗：水很暗、側線被暫時關掉，只靠指尖抓魚。
// 玩法二「背上育兒研究站」：育兒口袋（空間和媽媽的投入）、破背而出（12–20 週）、公蟾的喀喀聲、枯葉找找看。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
// 座標：負子蟾的嘴在 (0, 0)，往上（+y）是前面；單位大約是「一隻手臂長」。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const TAU = Math.PI * 2;

  // ---------- 河底埋伏（遊戲設定） ----------
  const REACH = 1.3;            // 張嘴一吸，嘴巴前面 1.3 以內的東西會被吸進來
  const HANDS = [[-1.05, 0.8], [1.05, 0.8]];   // 左右兩隻星星手指的位置
  const TOUCH = 0.62;           // 東西離指尖 0.62 以內，手指就「感覺到水流」
  const RING = 2.8;             // 側線：東西離嘴 2.8 以內，身體感覺到水波（畫成水波圈）
  const STRIKE = 0.32;          // 一口吸下去要 0.32 秒
  const COOL = 0.55;            // 吸完要等 0.55 秒才能再吸
  const FLEE_R = 2.6;           // 撲空時，這個距離內的小動物會被嚇跑
  const EAT = 20;               // 吃到一隻，體力 +20
  const MISS = 4, LEAF = 10, BIG = 8;   // 撲空、吞到葉子、想吞大魚：體力扣掉的量
  const XMAX = 4.4;             // 畫面左右邊界
  const KIND = {
    fish: { food: true, sp: [1.5, 2.2], r: 0.22 },
    shrimp: { food: true, sp: [0.8, 1.15], r: 0.2, hop: true },
    leaf: { food: false, sp: [0.55, 0.8], r: 0.3, drift: true },
    big: { food: false, sp: [0.9, 1.2], r: 0.55, big: true },
  };
  // goal：要吃到幾隻；drain：體力每秒減少；e0：開始的體力；mix：會出現什麼；pred：有沒有鳥；rings：側線水波；dark：河水有多暗；par：幾秒內過關多一顆星
  const LEVELS = [
    { id: 'ambush', goal: 5, drain: 2, e0: 100, gap: [1.2, 1.9], mix: { fish: 0.6, shrimp: 0.4 }, rings: true, dark: 0, par: 32 },
    { id: 'leaf', goal: 6, drain: 2.2, e0: 100, gap: [1.0, 1.6], mix: { fish: 0.38, shrimp: 0.22, leaf: 0.28, big: 0.12 }, rings: true, dark: 0.15, par: 42 },
    { id: 'still', goal: 6, drain: 2.2, e0: 100, gap: [1.0, 1.6], mix: { fish: 0.42, shrimp: 0.26, leaf: 0.22, big: 0.1 }, rings: true, dark: 0.2, pred: true, par: 48 },
    { id: 'brood', loops: 10, eggMin: 4, weeks: 16, weekSec: 2.6, drain: 3, e0: 70, gap: [1.0, 1.6], mix: { fish: 0.45, shrimp: 0.25, leaf: 0.2, big: 0.1 }, rings: true, dark: 0.25, pred: true },
    { id: 'ucla', goal: 6, drain: 2, e0: 100, gap: [1.0, 1.5], mix: { fish: 0.55, shrimp: 0.15, leaf: 0.3 }, rings: false, dark: 0.92, par: 45 },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];

  // ---------- 水中翻滾（第 4 關前半） ----------
  const LOOP_P0 = 2.0, LOOP_P1 = 1.35;  // 翻一圈要幾秒（越翻越快）
  const WIN = 0.42, PERFECT = 0.16;     // 在最上面（翻過來、肚子朝上）±0.42 弧度內按，卵就落到媽媽背上
  const loopPeriod = (i, n) => LOOP_P0 + (LOOP_P1 - LOOP_P0) * clamp(i / Math.max(1, n - 1), 0, 1);
  /** 翻滾的角度：0 是最下面、π 是最上面（翻過來）。回傳離最上面差多少弧度。 */
  const offTop = (a) => Math.abs(((a - Math.PI) % TAU + TAU + Math.PI) % TAU - Math.PI);

  // ---------- 鳥（第 3、4 關） ----------
  // away：不在；coming：影子靠近（警告）；watch：盯著你看——這時候動一下就被發現；leave：走開
  const PRED = { away: [4, 6.5], coming: 1.6, watch: [3, 4.2], leave: 1 };

  // ---------- 亂數（同一個種子玩起來一樣，方便測試） ----------
  function rng(s) { s.seed = (s.seed + 0x6D2B79F5) >>> 0; let t = s.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const rr = (s, a, b) => a + rng(s) * (b - a);

  function start(lv, seed) {
    const L = level(lv);
    const s = { t: 0, seed: (seed === undefined ? 12345 : seed) >>> 0, energy: L.e0, caught: 0, misses: 0, leafs: 0, bigs: 0, prey: [], nid: 1, next: 0.6, strikeT: 9, cool: 0, res: null, ev: [], phase: L.loops ? 'loop' : 'hunt', pred: null, eggs: 0, perfect: 0, loopI: 0, loopA: 0, loopUsed: false, carryT: 0, week: 0, hid: 0, minE: L.e0 };
    if (L.pred) s.pred = { st: 'away', t: 0, dur: 3.5, x: 0 };
    return s;
  }
  function pickKind(s, mix) { let u = rng(s), last = 'fish'; for (const k in mix) { last = k; u -= mix[k]; if (u <= 0) return k; } return last; }
  function spawn(s, L, kind, y) {
    const k = kind || pickKind(s, L.mix), K = KIND[k];
    const dir = K.drift ? 1 : (rng(s) < 0.5 ? 1 : -1);          // 葉子跟著水流，一直從左漂到右
    const yy = y !== undefined ? y : (rng(s) < 0.62 ? rr(s, 0.45, 1.15) : rr(s, 1.5, 3.0));   // 六成會經過嘴巴前面
    const p = { id: s.nid++, kind: k, x: -dir * (XMAX + 0.6), y: yy, y0: yy, vx: dir * rr(s, K.sp[0], K.sp[1]), ph: rr(s, 0, TAU), flee: false, gone: false };
    s.prey.push(p); return p;
  }
  const dist = (p, x, y) => Math.hypot(p.x - x, p.y - y);
  /** 兩隻星星手指現在感覺到什麼：[{ hand, k: 0–1 越近越強, kind }]。 */
  function touch(s) {
    return HANDS.map(([hx, hy], hand) => {
      let best = null;
      for (const p of s.prey) { if (p.gone) continue; const k = 1 - dist(p, hx, hy) / (TOUCH + KIND[p.kind].r); if (k > 0 && (!best || k > best.k)) best = { hand, k: Math.min(1, k), kind: p.kind }; }
      return best || { hand, k: 0, kind: null };
    });
  }
  /** 嘴巴前面最近的東西（張嘴的時候吸到誰）。 */
  function target(s) {
    let best = null, bd = 1e9;
    for (const p of s.prey) { if (p.gone || p.flee) continue; const d = dist(p, 0, 0.15) - KIND[p.kind].r * 0.5; if (d < REACH && d < bd) { bd = d; best = p; } }
    return best;
  }
  const watching = (s) => !!(s.pred && s.pred.st === 'watch');
  function strike(s, L) {
    s.strikeT = 0; s.cool = COOL;
    if (watching(s)) { s.res = 'spotted'; s.ev.push({ e: 'spotted' }); return; }
    const p = target(s);
    if (p && KIND[p.kind].food) { p.gone = true; p.eaten = true; s.caught++; s.energy = Math.min(100, s.energy + EAT); s.ev.push({ e: 'eat', kind: p.kind, x: p.x, y: p.y }); return; }
    if (p && p.kind === 'leaf') { p.gone = true; s.leafs++; s.energy -= LEAF; s.ev.push({ e: 'leaf', x: p.x, y: p.y }); return; }
    if (p && p.kind === 'big') { p.flee = true; p.vx *= 1.8; s.bigs++; s.energy -= BIG; s.ev.push({ e: 'big', x: p.x, y: p.y }); return; }
    s.misses++; s.energy -= MISS; s.ev.push({ e: 'miss' });
    for (const q of s.prey) if (!q.gone && KIND[q.kind].food && dist(q, 0, 0) < FLEE_R) { q.flee = true; q.vx = (q.x >= 0 ? 1 : -1) * Math.max(3, Math.abs(q.vx) * 2.4); }
  }
  function stepPred(s, dt) {
    const P = s.pred; if (!P) return;
    P.t += dt; if (P.t < P.dur) return;
    P.t = 0;
    if (P.st === 'away') { P.st = 'coming'; P.dur = PRED.coming; P.x = rr(s, -1.6, 1.6); s.ev.push({ e: 'coming' }); }
    else if (P.st === 'coming') {
      P.st = 'watch'; P.dur = rr(s, PRED.watch[0], PRED.watch[1]); s.ev.push({ e: 'watch' });
      spawn(s, { mix: { shrimp: 1 } }, 'shrimp', rr(s, 0.55, 0.9));   // 鳥盯著你的時候，一隻好吃的小蝦偏偏游過來！
    } else if (P.st === 'watch') { P.st = 'leave'; P.dur = PRED.leave; s.hid++; s.ev.push({ e: 'safe' }); }
    else { P.st = 'away'; P.dur = rr(s, PRED.away[0], PRED.away[1]); }
  }
  /** 一小步（會直接改 s，也回傳 s）。input：{ strike: 這一步按了「咕嚕」, tap: 翻滾時按了 }。 */
  function step(s, input, dt, lv) {
    if (s.res) return s;
    const L = level(lv); s.t += dt;
    if (s.phase === 'loop') {
      const P = loopPeriod(s.loopI, L.loops);
      if (input.tap && !s.loopUsed) {
        s.loopUsed = true;
        const off = offTop(s.loopA);
        if (off <= WIN) { s.eggs++; if (off <= PERFECT) s.perfect++; s.ev.push({ e: 'egg', perfect: off <= PERFECT }); } else s.ev.push({ e: 'eggMiss' });
      }
      s.loopA += TAU / P * dt;
      if (s.loopA >= TAU) {
        s.loopA -= TAU; s.loopI++; s.loopUsed = false;
        if (s.loopI >= L.loops) {
          if (s.eggs < L.eggMin) { s.res = 'eggs'; s.ev.push({ e: 'fewEggs' }); }
          else { s.phase = 'carry'; s.carryT = 0; s.next = 0.8; s.ev.push({ e: 'carry' }); if (s.pred) { s.pred.st = 'away'; s.pred.t = 0; s.pred.dur = 5; } }
        }
      }
      return s;
    }
    // 河底埋伏（第 4 關後半也是）
    s.energy -= L.drain * dt; s.minE = Math.min(s.minE, s.energy);
    s.strikeT += dt; s.cool = Math.max(0, s.cool - dt);
    if (input.strike && s.cool <= 0) strike(s, L);
    if (s.res) return s;
    stepPred(s, dt);
    s.next -= dt;
    if (s.next <= 0) { spawn(s, L); s.next = rr(s, L.gap[0], L.gap[1]); }
    for (const p of s.prey) {
      if (p.gone) continue;
      const K = KIND[p.kind];
      p.ph += dt * (K.drift ? 1.2 : 7);
      if (K.hop) { p.x += p.vx * dt * (0.5 + 1.2 * Math.max(0, Math.sin(p.ph * 0.5))); }
      else p.x += p.vx * dt;
      p.y = p.flee ? p.y + dt * 1.6 : p.y0 + Math.sin(p.ph * (K.drift ? 1 : 0.25)) * (K.drift ? 0.12 : 0.08);
      if (Math.abs(p.x) > XMAX + 1 || p.y > 4.5) p.gone = true;
    }
    s.prey = s.prey.filter((p) => !p.gone);
    if (s.phase === 'carry') {
      s.carryT += dt; s.week = Math.min(L.weeks, s.carryT / L.weekSec);
      if (s.week >= L.weeks) { s.res = 'done'; s.ev.push({ e: 'hatch' }); return s; }
    } else if (s.caught >= L.goal) { s.res = 'done'; s.ev.push({ e: 'goal' }); return s; }
    if (s.energy <= 0) { s.energy = 0; s.res = 'hungry'; s.ev.push({ e: 'hungry' }); }
    return s;
  }
  /** 隊長示範（也是 play(i) 自動過關）：等東西碰到手指、確定是小魚小蝦、鳥沒有在看，才咕嚕一口。 */
  function autopilot(s, lv) {
    if (s.phase === 'loop') return { tap: !s.loopUsed && offTop(s.loopA) < 0.08 };
    if (s.cool > 0) return {};
    if (s.pred && (s.pred.st === 'watch' || (s.pred.st === 'coming' && s.pred.t > PRED.coming - 0.35))) return {};
    const p = target(s);
    return { strike: !!(p && KIND[p.kind].food && Math.hypot(p.x, p.y - 0.15) < REACH * 0.8) };
  }
  const misses = (s) => s.misses + s.leafs + s.bigs;
  /** 星星：過關 1 顆；撲空＋吞錯加起來 2 次以內 1 顆；第 1–3、5 關在標準時間內 1 顆，第 4 關背上有 8 顆以上的卵 1 顆。 */
  function stars(s, lv) {
    if (s.res !== 'done') return 0;
    const L = level(lv);
    return 1 + (misses(s) <= 2 ? 1 : 0) + ((L.loops ? s.eggs >= 8 : s.t <= L.par) ? 1 : 0);
  }

  // ---------- 玩法二：研究站 ----------
  // 育兒口袋：按住讓背上的皮膚長厚，把每一顆卵包進自己的小房間（0→1 要 2.4 秒）
  const SKIN_T = 2.4;
  const skinStep = (k, holding, dt) => clamp(k + (holding ? dt / SKIN_T : 0), 0, 1);
  /** 游泳測試：皮膚不夠厚，卵會滑掉。回傳會掉幾顆。 */
  const eggsLost = (k, n) => (k >= 1 ? 0 : Math.ceil(n * (1 - k) * 0.8));
  // 兩種媽媽（相對數字，示意用）：林蛙一次在水裡產很多卵就離開；負子蟾卵比較少，每顆都有房間，背好幾個月
  const MOMS = [{ id: 'frog', eggs: 1500, weeks: 0, room: false }, { id: 'pipa', eggs: 80, weeks: 16, room: true }];

  // 破背而出：週數 → 口袋裡長到哪裡（遊戲設定的分段；真實是 12–20 週左右出來）
  const STAGES = [{ id: 'egg', w: 0 }, { id: 'embryo', w: 1 }, { id: 'larva', w: 4 }, { id: 'meta', w: 9 }, { id: 'froglet', w: 12 }];
  function stageAt(w) { let k = STAGES[0].id; for (const st of STAGES) if (w >= st.w) k = st.id; return k; }
  const WEEK_MAX = 20, WEEK_SPEED = 4;   // 按住快轉：每秒 4 週
  /** 第 i 隻小蟾（共 n 隻）幾週出來：分散在 12–20 週。 */
  const popWeek = (i, n) => 12 + 8 * ((i * 7 + 3) % n) / Math.max(1, n - 1);

  // 喀喀情歌：公蟾敲喉嚨的骨頭（舌骨）發出喀喀聲；聽一次，再照節奏敲一次（秒）
  const SONGS = [[0, 0.5, 1.0], [0, 0.3, 0.6, 1.2], [0, 0.18, 0.36, 0.54, 0.72, 0.9]];
  const TOL = 0.17;
  /** 節奏對不對：次數一樣，而且每一下和第一下的間隔差不到 0.17 秒。 */
  function judge(song, taps) {
    if (taps.length !== song.length) return false;
    for (let i = 1; i < song.length; i++) if (Math.abs((taps[i] - taps[0]) - song[i]) > TOL) return false;
    return true;
  }

  // 枯葉找找看：河底 3 隻負子蟾躲在 30 片葉子裡（畫面 1000×640 的座標）
  function hideScene(seed) {
    const s = { seed: seed >>> 0 }, leaves = [], toads = [];
    for (let i = 0; i < 3; i++) toads.push({ x: rr(s, 120, 880), y: rr(s, 140, 560), a: rr(s, 0, TAU), found: false });
    for (let i = 0; i < 30; i++) leaves.push({ x: rr(s, 40, 960), y: rr(s, 60, 610), a: rr(s, 0, TAU), r: rr(s, 32, 52), c: Math.floor(rr(s, 0, 4)) });
    return { leaves, toads };
  }
  const HIT = 62;
  function hideHit(scene, x, y) { for (const t of scene.toads) if (!t.found && Math.hypot(t.x - x, t.y - y) < HIT) return t; return null; }

  // ---------- 收集卡 ----------
  const RECORDS = [
    { id: 'star' }, { id: 'copeia' }, { id: 'still' }, { id: 'brood' }, { id: 'fovea' },
    { id: 'notongue' }, { id: 'pocket' }, { id: 'burst' }, { id: 'click' }, { id: 'hide' },
  ];

  const api = { REACH, HANDS, TOUCH, RING, STRIKE, COOL, FLEE_R, EAT, MISS, LEAF, BIG, XMAX, KIND, LEVELS, level, LOOP_P0, LOOP_P1, WIN, PERFECT, loopPeriod, offTop, PRED,
    start, spawn, touch, target, watching, step, autopilot, misses, stars,
    SKIN_T, skinStep, eggsLost, MOMS, STAGES, stageAt, WEEK_MAX, WEEK_SPEED, popWeek, SONGS, TOL, judge, hideScene, HIT, hideHit, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PipabackModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
