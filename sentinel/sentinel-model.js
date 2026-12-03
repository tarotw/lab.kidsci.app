'use strict';
// 狐獴哨兵的規則和數字：站崗的狐獴看清楚來的是誰，再發對的警報叫聲（狐獴哨兵），
// 還有蜜獾「平頭哥」史托菲的越獄關卡（平頭哥大挑戰）。純函式（不碰畫面），可以用 node 測，畫面在 sentinel.js。
(function (root) {
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 狐獴哨兵 ----------
  // 世界座標：x 從 -400 到 400，y 往下是正的；地平線在 y = 0 附近，家族在 y 60–160 找東西吃。
  // 三種叫聲（Manser 2001 的分類）：天上來的（猛禽）、地上來的（胡狼、蜜獾）、蛇（招集大家圍攻）。
  const CALLS = ['air', 'ground', 'mob'];
  // 來的東西：call 是對的叫聲；path 決定怎麼走；dur 是從出現到撲上來的秒數（遊戲的設定）
  const KINDS = {
    eagle: { call: 'air', path: 'sky', dur: 6.0, real: true },        // 猛禽（例如猛鵰）：從天上俯衝
    jackal: { call: 'ground', path: 'ground', dur: 8.0, real: true },  // 胡狼：從地上跑過來
    badger: { call: 'ground', path: 'ground', dur: 9.0, real: true, digs: true }, // 蜜獾：很會挖洞，不怕狐獴
    snake: { call: 'mob', path: 'grass', dur: 7.0, real: true },       // 蛇（眼鏡蛇、鼓腹咝蝰）：躲在草裡
    hornbill: { call: null, path: 'cross', dur: 6.5, real: false },    // 犀鳥：只是飛過去
    springbok: { call: null, path: 'walk', dur: 7.0, real: false },    // 跳羚：吃草的，不吃狐獴
    squirrel: { call: null, path: 'grass', dur: 6.0, real: false },    // 地松鼠：常和狐獴住在一起
  };
  const AUTO_ID = { eagle: 0.8, jackal: 0.84, badger: 0.84, snake: 0.9, hornbill: 0.5, springbok: 0.5, squirrel: 0.55 }; // 沒有盯著看，要靠到多近才看得清楚（進度 p）
  // 紅色警戒：靠到這麼近（進度 p）就是「現在叫剛剛好」——再早叫會白白躲太久，再晚就來不及
  const WARN = { eagle: 0.7, jackal: 0.5, badger: 0.55, snake: 0.55 };
  const AIR_T = 0.5;          // 天上警報：大家鑽進最近的小洞，要 0.5 秒
  const GATHER_T = 1.4;       // 地上警報：先集合、站高看清楚
  const RUN_T = 1.4;          // 再一起跑回有很多出口的主洞
  const MOB_GATHER = 1.2;     // 蛇警報：大家集合走到蛇旁邊
  const MOB_T = 1.8;          // 一起蓬毛、跳、叫，蛇就會離開
  const COME_OUT = 1.0;       // 危險走了之後，再過多久出來繼續找東西吃
  const FALSE_HIDE = 3.0;     // 亂叫：大家白白躲了多久
  const BASE_DELAY = 0.15;    // 家族聽到叫聲的反應時間
  const TRUST_STEP = 0.5;     // 每少一顆「相信」，反應慢 0.5 秒（狼來了）
  const TRUST_MAX = 3;
  const RUSH = 3.2;           // 在空地上集合被老鷹看到：老鷹的俯衝變快幾倍
  const RUSH_P = 0.35;        // 老鷹飛到多近（進度）才看得到空地上集合的家族
  const JACKAL_WAIT = 5.0;    // 躲在小洞裡：胡狼在洞口等多久才走
  const SNAKE_WAIT = 6.0;     // 沒圍攻，蛇在原地待多久才走
  const DIG_T = 1.6;          // 蜜獾挖洞要多久
  const SNIFF_T = 1.5;        // 家族躲進主洞：胡狼、蜜獾在洞口聞一聞就走（主洞有很多出口，大家從別的洞口溜走）
  const FOOD_RATE = 1;        // 每秒找到的食物（有哨兵站崗時）
  const NO_GUARD = 0.5;       // 沒有哨兵：大家要自己一直抬頭看，只吃得到一半
  const HEARTS = 3;
  const BELLY_DOWN = 1 / 16;  // 哨兵站崗時肚子每秒變餓多少（第 5 關）
  const BELLY_UP = 1 / 24;    // 家族在找東西吃時肚子每秒變飽多少
  const SWAP_T = 1.0;         // 換班：新的哨兵爬上去要多久
  const HUNGRY = 0.2;         // 哨兵肚子剩這麼少就會喊餓
  const SUN = { x: 250, y: -220, r: 150 }; // 逆光：太陽附近的天空亮到看不清楚（狐獴的黑眼圈幫忙擋光）
  const DEN = { x: -70, y: 78 };           // 主洞（很多出口）
  const HOLES = [{ x: -270, y: 128 }, { x: -170, y: 158 }, { x: 40, y: 160 }, { x: 170, y: 122 }, { x: 290, y: 150 }]; // 小小的避難洞
  const MEMBERS = 4;
  const RATES = [0.55, 0.85, 1.15, 1.45]; // 每個家族成員找東西的運氣不一樣（乘上 BELLY_UP）

  // 關卡：events 是 [第幾秒, 誰, 從哪一邊（1 右、-1 左、0 隨便）, 草裡的位置]
  const LEVELS = [
    { id: 'eagle', dur: 30, goal: 14, calls: ['air'], glare: false, hunger: false,
      events: [[3, 'eagle', -1], [12, 'eagle', 1], [21, 'eagle', -1]] },
    { id: 'jackal', dur: 36, goal: 13, calls: ['air', 'ground'], glare: false, hunger: false,
      events: [[2, 'jackal', 1], [12, 'eagle', -1], [16.5, 'hornbill', 1], [20, 'jackal', -1], [28.5, 'eagle', 1]] },
    { id: 'snake', dur: 38, goal: 15, calls: ['air', 'ground', 'mob'], glare: true, hunger: false,
      events: [[2, 'snake', 0, 60], [10, 'eagle', 1], [15, 'jackal', -1], [24, 'snake', 0, -120], [27, 'squirrel', 0, 130], [31.5, 'eagle', 1]] },
    { id: 'badger', dur: 40, goal: 15, calls: ['air', 'ground', 'mob'], glare: true, hunger: false,
      events: [[2, 'badger', 1], [12.5, 'eagle', 1], [15, 'springbok', -1], [19, 'jackal', -1], [27.5, 'snake', 0, 100], [33.5, 'eagle', 1]] },
    { id: 'shift', dur: 40, goal: 12, calls: ['air', 'ground', 'mob'], glare: true, hunger: true,
      events: [[2, 'badger', -1], [13, 'hornbill', 1], [14, 'eagle', 1], [16, 'jackal', -1], [24.5, 'snake', 0, -40], [27, 'squirrel', 0, 160], [30, 'eagle', 1], [31, 'jackal', 1]] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 簡單的亂數（模擬用，給同一個 seed 會得到同樣的結果） */
  function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function start(i, seed = 1) {
    const lv = level(i), r = rng(seed);
    return {
      lv: i, t: 0, food: 0, hearts: HEARTS, trust: TRUST_MAX, next: 0, uid: 0, threats: [],
      fam: { mode: 'forage', t: 0, delay: 0, hideFor: 0, out: 0, target: null },
      guard: { on: true, belly: 1, swap: 0, who: 0, warned: false },
      bellies: Array.from({ length: MEMBERS }, () => clamp(0.15 + r() * 0.45, 0.1, 0.95)), shuffle: Math.floor(r() * MEMBERS),
      falses: 0, lost: 0, calls: 0, why: null, result: null, ev: [], rand: r, glare: lv.glare,
    };
  }
  /** 東西在畫面上的位置（畫圖和「逆光看不到」都用這個） */
  function pos(th) {
    const p = clamp(th.p, 0, 1), d = th.side;
    switch (KINDS[th.kind].path) {
      case 'sky': {
        if (p < 0.72) { const u = p / 0.72; return { x: d * mix(430, 175, u), y: mix(-268, -192, u) + Math.sin(u * 8) * 10 }; }
        const u = (p - 0.72) / 0.28; return { x: mix(d * 175, th.tx * 0.5, u), y: mix(-192, 70, u * u) };
      }
      case 'ground': return { x: d * mix(450, 140, p), y: mix(28, 98, p) };
      case 'grass': { const tx = th.tx ?? 0; return { x: tx + d * mix(46, 8, p), y: 132 + Math.sin(p * 9) * 2 }; }
      case 'cross': return { x: d * mix(-440, 440, p), y: -205 + Math.sin(p * 12) * 14 };
      case 'walk': return { x: d * mix(-440, 440, p), y: 10 };
      default: return { x: 0, y: 0 };
    }
  }
  /** 逆光：在太陽附近又還沒被盯著看過，就看不到 */
  function inGlare(s, th) {
    if (!s.glare || th.seen) return false;
    const P = pos(th); return Math.hypot(P.x - SUN.x, P.y - SUN.y) < SUN.r;
  }
  const delayOf = (s) => BASE_DELAY + (TRUST_MAX - s.trust) * TRUST_STEP;
  const active = (th) => th.state === 'come' || th.state === 'wait';
  const realActive = (s) => s.threats.filter((th) => KINDS[th.kind].real && active(th));
  /** 家族現在在做什麼：forage 找東西吃、react 還沒反應過來、hole 躲在小洞、gather 集合中、run 跑回主洞、den 在主洞、mobgo 走向蛇、mob 圍攻中 */
  function famPhase(s) {
    const f = s.fam, t = f.t - f.delay;
    if (f.mode === 'forage') return 'forage';
    if (t < 0) return 'react';
    if (f.mode === 'air') return t < AIR_T ? 'dive' : 'hole';
    if (f.mode === 'ground') return t < GATHER_T ? 'gather' : t < GATHER_T + RUN_T ? 'run' : 'den';
    if (f.mode === 'mob') return t < MOB_GATHER ? 'mobgo' : 'mob';
    return 'forage';
  }
  const inOpen = (ph) => ph === 'gather' || ph === 'run' || ph === 'mobgo' || ph === 'mob';
  function emit(s, type, extra = {}) { s.ev.push({ type, t: s.t, ...extra }); }
  function hurt(s, th, why) {
    s.hearts = Math.max(0, s.hearts - 1); s.lost++; s.why = why; th.hurt = true;
    emit(s, 'hurt', { kind: th.kind, why, id: th.id });
  }
  /** 盯著看：看清楚來的是誰（哨兵要在崗位上） */
  function look(s, id) {
    if (s.result || !s.guard.on) return false;
    const th = s.threats.find((x) => x.id === id && x.state !== 'gone');
    if (!th || th.seen) return false;
    th.seen = true; emit(s, 'seen', { kind: th.kind, id, glare: s.glare && Math.hypot(pos(th).x - SUN.x, pos(th).y - SUN.y) < SUN.r });
    return true;
  }
  /** 發警報。回傳：ok 有對應的危險、false 亂叫、off 沒有哨兵、same 已經在做了 */
  function call(s, type) {
    if (s.result) return 'done';
    if (!CALLS.includes(type) || !level(s.lv).calls.includes(type)) return 'bad';
    if (!s.guard.on) return 'off';
    const f = s.fam;
    const real = realActive(s);
    if (f.mode === type && f.hideFor === 0) {
      if (type === 'mob') { const sn = real.find((th) => th.kind === 'snake'); if (sn && f.target !== sn.id) { f.target = sn.id; sn.called = true; } }
      return 'same';
    }
    s.calls++;
    const keep = f.mode === type ? f.t : 0;
    Object.assign(f, { mode: type, t: keep, delay: f.mode === type ? f.delay : delayOf(s), hideFor: 0, out: 0, target: null });
    if (type === 'mob') { const sn = real.find((th) => th.kind === 'snake'); f.target = sn ? sn.id : null; }
    for (const th of real) th.called = true;
    if (!real.length) {
      s.falses++; s.trust = Math.max(0, s.trust - 1); f.hideFor = FALSE_HIDE;
      emit(s, 'false', { call: type, trust: s.trust });
      return 'false';
    }
    emit(s, 'call', { call: type });
    return 'ok';
  }
  /** 換班：讓第 k 個家族成員上去站崗，原來的哨兵下來吃東西 */
  function swap(s, k) {
    if (s.result || !level(s.lv).hunger || !(k >= 0 && k < MEMBERS) || s.guard.swap > 0) return false;
    const old = s.guard.belly;
    s.guard.belly = s.bellies[k]; s.bellies[k] = Math.max(0, old);
    s.guard.on = false; s.guard.swap = SWAP_T; s.guard.who = k; s.guard.warned = false;
    emit(s, 'swap', { k, belly: s.guard.belly });
    return true;
  }
  function spawn(s, e) {
    const [, kind, side, tx] = e, r = s.rand;
    const th = { id: ++s.uid, kind, side: side || (r() < 0.5 ? -1 : 1), p: 0, state: 'come', seen: false, called: false, hurt: false, w: 0, mobT: 0, tx: tx ?? Math.round((r() - 0.5) * 160) };
    if (kind === 'eagle') th.tx = Math.round((r() - 0.5) * 160);
    s.threats.push(th);
    emit(s, 'spawn', { kind, id: th.id });
  }
  /** 往前算 dt 秒（直接改 s）。 */
  function step(s, dt) {
    if (s.result) return s;
    const lv = level(s.lv), f = s.fam;
    s.t += dt; f.t += dt;
    while (s.next < lv.events.length && lv.events[s.next][0] <= s.t) spawn(s, lv.events[s.next++]);
    // 哨兵的肚子（第 5 關）
    const g = s.guard;
    if (g.swap > 0) { g.swap -= dt; if (g.swap <= 0) { g.swap = 0; g.on = true; emit(s, 'onduty', { k: g.who }); } }
    if (lv.hunger && g.on) {
      g.belly -= BELLY_DOWN * dt;
      if (g.belly <= HUNGRY && !g.warned) { g.warned = true; emit(s, 'hungry'); }
      if (g.belly <= 0) { g.belly = 0; g.on = false; emit(s, 'leave'); }
    }
    let ph = famPhase(s);
    const eating = ph === 'forage';
    if (lv.hunger && eating) for (let k = 0; k < MEMBERS; k++) s.bellies[k] = Math.min(1, s.bellies[k] + BELLY_UP * RATES[(k + s.shuffle) % MEMBERS] * dt);
    if (eating) s.food += FOOD_RATE * (g.on ? 1 : NO_GUARD) * dt;
    // 來的東西
    for (const th of s.threats) {
      const K = KINDS[th.kind];
      if (th.state === 'gone') continue;
      if (th.state === 'leave') { th.w += dt; if (th.w > 1.6) th.state = 'gone'; continue; }
      if (th.state === 'wait') {
        th.w += dt;
        if (th.kind === 'snake' && ph === 'mob' && f.target === th.id) th.mobT += dt;
        const limit = th.wait ?? (th.kind === 'jackal' ? JACKAL_WAIT : th.kind === 'snake' ? SNAKE_WAIT : th.kind === 'badger' ? DIG_T : 1.5);
        if (th.kind === 'snake' && th.mobT >= MOB_T) { mobbed(s, th); continue; }
        if (th.w >= limit) { th.state = 'leave'; th.w = 0; emit(s, 'away', { kind: th.kind, id: th.id }); win(s, th); }
        continue;
      }
      // come
      let speed = 1 / K.dur;
      if (th.kind === 'eagle' && th.p > RUSH_P && inOpen(ph)) { speed *= RUSH; if (!th.rush) { th.rush = true; emit(s, 'rush', { id: th.id }); } }
      th.p += speed * dt;
      if (!th.seen && th.p >= AUTO_ID[th.kind]) { th.seen = true; emit(s, 'seen', { kind: th.kind, id: th.id, auto: true }); }
      if (th.kind === 'snake' && ph === 'mob' && f.target === th.id) { th.mobT += dt; if (th.mobT >= MOB_T) { mobbed(s, th); ph = famPhase(s); continue; } }
      if (!K.real) { if (th.p >= 1) { th.state = 'gone'; } continue; }
      if (th.p >= 1) { th.p = 1; strike(s, th, ph); ph = famPhase(s); }
    }
    // 危險都走了 → 出來繼續找東西吃
    if (f.mode !== 'forage') {
      const busy = realActive(s).some((th) => th.called || th.hurt || th.state === 'wait'); // 家族只知道哨兵叫過的、或已經撲上來的危險
      const t = f.t - f.delay;
      const settled = (f.mode === 'air' && t >= AIR_T) || (f.mode === 'ground' && t >= GATHER_T + RUN_T) || (f.mode === 'mob' && t >= MOB_GATHER);
      if (!busy && settled && f.t >= f.delay + f.hideFor) { f.out += dt; if (f.out >= COME_OUT) { Object.assign(f, { mode: 'forage', t: 0, delay: 0, hideFor: 0, out: 0, target: null }); emit(s, 'out'); } }
      else f.out = 0;
    }
    s.threats = s.threats.filter((th) => th.state !== 'gone'); // 走掉的直接拿掉
    if (s.hearts <= 0) { s.result = { ok: false, why: s.why || 'late' }; emit(s, 'end'); }
    else if (s.t >= lv.dur) { s.result = s.food >= lv.goal ? { ok: true, stars: stars(s) } : { ok: false, why: 'hungry' }; emit(s, 'end'); }
    return s;
  }
  /** 處理一個威脅平安過去：有叫對的話，家族更相信哨兵 */
  /** 蛇被趕走：如果正在圍攻牠、又沒有別的蛇，大家直接回去找東西吃 */
  function mobbed(s, th) {
    th.state = 'leave'; th.w = 0; emit(s, 'mobbed', { id: th.id }); win(s, th);
    const f = s.fam;
    if (f.mode === 'mob' && f.target === th.id) {
      const other = realActive(s).find((x) => x.kind === 'snake' && x.id !== th.id);
      if (other) f.target = other.id; else Object.assign(f, { mode: 'forage', t: 0, delay: 0, hideFor: 0, out: 0, target: null });
    }
  }
  function win(s, th) { if (th.called && !th.hurt && s.trust < TRUST_MAX) { s.trust++; emit(s, 'trust', { trust: s.trust }); } }
  /** 撲上來的那一刻 */
  function strike(s, th, ph) {
    const f = s.fam;
    const toHole = () => Object.assign(f, { mode: 'air', t: AIR_T + 1, delay: 0, hideFor: 0, out: 0, target: null });
    const toDen = () => Object.assign(f, { mode: 'ground', t: GATHER_T + RUN_T + 1, delay: 0, hideFor: 0, out: 0, target: null });
    if (th.kind === 'eagle') {
      if (ph === 'hole' || ph === 'den') { emit(s, 'miss', { id: th.id }); win(s, th); }
      else { hurt(s, th, inOpen(ph) ? 'open' : 'late'); toHole(); }
      th.state = 'leave'; th.w = 0; return;
    }
    if (th.kind === 'jackal' || th.kind === 'badger') {
      const big = th.kind;
      if (ph === 'den') { th.state = 'wait'; th.w = 0; th.wait = SNIFF_T; emit(s, 'sniff', { id: th.id, kind: big }); return; }
      if (ph === 'hole') {
        if (th.kind === 'badger') { hurt(s, th, 'dig'); toDen(); th.state = 'wait'; th.w = 0; return; }
        th.state = 'wait'; th.w = 0; emit(s, 'wait', { id: th.id }); return;
      }
      if (ph === 'mob' || ph === 'mobgo') { hurt(s, th, 'mobbig'); toHole(); th.state = 'wait'; th.w = 0; return; }
      hurt(s, th, 'late'); toHole(); th.state = 'wait'; th.w = 0; return;
    }
    if (th.kind === 'snake') {
      if (ph === 'hole' || ph === 'den' || ph === 'dive' || ph === 'run') { th.state = 'wait'; th.w = 0; emit(s, 'snakewait', { id: th.id }); return; }
      if (ph === 'mob' && f.target === th.id) return; // 圍攻中，蛇在等著被趕走
      hurt(s, th, 'snake'); toHole(); th.state = 'wait'; th.w = 0; return; // 小狐獴被嚇到，大家躲起來，蛇還在草裡
    }
  }
  function stars(s) { return 1 + (s.lost === 0 ? 1 : 0) + (s.falses === 0 ? 1 : 0); }
  /** 這個威脅需要多少時間才來得及（家族的反應 + 動作） */
  function need(s, kind) {
    const d = delayOf(s);
    return KINDS[kind].call === 'air' ? d + AIR_T : KINDS[kind].call === 'ground' ? d + GATHER_T + RUN_T : d + MOB_GATHER;
  }
  const timeLeft = (th) => (1 - th.p) * KINDS[th.kind].dur;
  /** 家族現在的位置躲得過這個威脅嗎 */
  function safeFrom(s, th, ph = famPhase(s)) {
    const f = s.fam;
    if (th.kind === 'eagle') return ph === 'hole' || ph === 'den' || ph === 'dive';
    if (th.kind === 'jackal') return f.mode === 'ground' || ph === 'hole';
    if (th.kind === 'badger') return f.mode === 'ground';
    if (th.kind === 'snake') return f.mode === 'mob' && f.target === th.id;
    return true;
  }
  /** 隊長示範：看到新東西就盯著看；老鷹最急，先躲；其他的等靠近到「剛好來得及」再叫對的警報；哨兵餓了就換最飽的上去。 */
  function autopilot(s) {
    const lv = level(s.lv), acts = [];
    if (lv.hunger && s.guard.swap === 0 && (!s.guard.on || s.guard.belly < 0.12)) {
      let k = 0; for (let i = 1; i < MEMBERS; i++) if (s.bellies[i] > s.bellies[k]) k = i;
      if (s.bellies[k] > s.guard.belly + 0.1 || !s.guard.on) { acts.push(['swap', k]); return acts; }
    }
    if (!s.guard.on) return acts;
    for (const th of s.threats) if (th.state === 'come' && !th.seen && !inGlare(s, th) && th.p > 0.04) acts.push(['look', th.id]);
    const ph = famPhase(s), f = s.fam;
    const real = s.threats.filter((th) => th.seen && KINDS[th.kind].real && th.state === 'come');
    const left = (th) => timeLeft(th) / (th.rush ? RUSH : 1);
    const eagles = real.filter((th) => th.kind === 'eagle');
    // 1. 老鷹：在空地上集合會被看到，所以只要天上有老鷹、家族又在外面，就叫天上警報
    for (const e of eagles) {
      if (safeFrom(s, e, ph) || f.mode === 'air') continue;
      if ((inOpen(ph) && e.p > RUSH_P - 0.02) || e.p >= WARN.eagle) { acts.push(['call', 'air']); return acts; }
    }
    const eagleNear = eagles.length > 0 && (f.mode === 'air' || eagles.some((e) => e.p > RUSH_P - 0.1));
    // 2. 其他的：挑最急的；胡狼要是已經躲在小洞裡、又來不及跑回主洞，就在小洞裡等
    let best = null, slack = Infinity;
    for (const th of real) {
      if (th.kind === 'eagle') continue;
      const sl = left(th) - need(s, th.kind);
      if (th.kind === 'jackal' ? f.mode === 'ground' || (ph === 'hole' && sl < 0.2) : safeFrom(s, th, ph)) continue;
      if (sl < slack) { slack = sl; best = th; }
    }
    if (best && !eagleNear && (best.p >= WARN[best.kind] || slack <= 0.5)) {
      const want = KINDS[best.kind].call;
      if (!(f.mode === want && (want !== 'mob' || f.target === best.id))) acts.push(['call', want]);
    }
    return acts;
  }
  /** 從頭到尾跑一次：policy(s, mem) 回傳動作清單 [['look', id] | ['call', type] | ['swap', k]] */
  function simulate(i, policy, seed = 1, dt = 1 / 30) {
    const s = start(i, seed), mem = { r: rng(seed * 7 + 3) };
    let guard = 0;
    while (!s.result && guard++ < 60 * 200) {
      for (const [a, b] of policy(s, mem)) { if (a === 'look') look(s, b); else if (a === 'call') call(s, b); else if (a === 'swap') swap(s, b); }
      step(s, dt); s.ev.length = 0;
    }
    return { ...s.result, food: s.food, hearts: s.hearts, falses: s.falses, lost: s.lost, t: s.t };
  }

  // ---------- 平頭哥大挑戰：史托菲越獄 ----------
  // 單位是遊戲格。牆高 WALL；史托菲用後腳站起來，爪子大約搆得到 REACH。
  // 疊東西的規則：上面的不能比下面的寬太多（寬 + 8 以內），不然會滾下來；溼泥巴球會被壓扁一點。
  const WALL = 200, REACH = 62, GATE_BOLT = 150;
  const ITEMS = {
    log: { h: 150, w: 26, lean: true },   // 長樹枝：靠在牆上像斜坡
    twig: { h: 70, w: 18, lean: true },   // 短樹枝：太短
    rock1: { h: 62, w: 92 }, rock2: { h: 50, w: 68 }, rock3: { h: 40, w: 48 }, rock4: { h: 26, w: 30 },
    rake: { h: 160, w: 20, lean: true },  // 管理員忘記拿走的耙子
    mud: { h: 46, w: 46, soft: 9 },       // 泥巴球：上面每多一顆就被壓扁 9
  };
  // 每一輪管理員都把上一次用過的東西拿走（真的故事：拿走樹枝，牠就用石頭……）
  const ROUNDS = [
    { id: 'branch', items: ['twig', 'log'], wall: WALL },
    { id: 'rocks', items: ['rock3', 'rock1', 'rock4', 'rock2'], wall: WALL },
    { id: 'gate', items: ['rock3', 'rock1'], wall: 270, gate: true },   // 牆加高了，只能開門
    { id: 'mud', items: [], mud: 5, wall: WALL },                     // 什麼都拿走了，只剩下雨後的泥巴
  ];
  /** 疊好的高度：stack 是由下往上的物品名稱。回傳 {h, fall}，fall 是第幾個會滾下來（-1 沒有） */
  function stackHeight(stack) {
    let h = 0, fall = -1;
    for (let i = 0; i < stack.length; i++) {
      const it = ITEMS[stack[i]];
      if (it.lean) { if (i > 0) { fall = i; break; } h = Math.max(h, it.h); continue; }
      if (i > 0) { const below = ITEMS[stack[i - 1]]; if (below.lean || it.w > below.w + 8) { fall = i; break; } }
      const above = stack.length - 1 - i;
      h += it.soft ? Math.max(it.h * 0.55, it.h - it.soft * above) : it.h;
    }
    return { h, fall };
  }
  const canClimb = (stack, wall = WALL) => { const r = stackHeight(stack); return r.fall < 0 && r.h + REACH >= wall; };
  /** 門：門閂在 GATE_BOLT 的高度，要站在東西上才搆得到；兩個門閂都打開才行 */
  const canReachBolt = (stack) => { const r = stackHeight(stack); return r.fall < 0 && r.h + REACH >= GATE_BOLT; };

  // ---------- 紀錄卡 ----------
  const RECORDS = [
    { id: 'guard' }, { id: 'calls' }, { id: 'mob' }, { id: 'badger' }, { id: 'selfish' }, { id: 'wolf' }, { id: 'stoffel' }, { id: 'guide' },
  ];

  const api = { CALLS, KINDS, AUTO_ID, WARN, RATES, AIR_T, GATHER_T, RUN_T, MOB_GATHER, MOB_T, COME_OUT, FALSE_HIDE, BASE_DELAY, TRUST_STEP, TRUST_MAX, RUSH, RUSH_P, JACKAL_WAIT, SNAKE_WAIT, DIG_T, SNIFF_T, FOOD_RATE, NO_GUARD, HEARTS, BELLY_DOWN, BELLY_UP, SWAP_T, HUNGRY, SUN, DEN, HOLES, MEMBERS, LEVELS, level, rng, start, pos, inGlare, delayOf, famPhase, inOpen, look, call, swap, step, need, timeLeft, safeFrom, autopilot, simulate, stars,
    WALL, REACH, GATE_BOLT, ITEMS, ROUNDS, stackHeight, canClimb, canReachBolt, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SentinelModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
