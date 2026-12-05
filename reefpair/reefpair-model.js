'use strict';
// 小丑魚的隱形斗篷的規則和數字：慢慢碰海葵觸手做出「隱形斗篷」（黏液）、躲大魚、趕走吃海葵的蝴蝶魚、爸爸變媽媽、夜裡搧水（海葵裡的家），
// 再到條紋偵探：數白紋守地盤、三條白紋也不一定同一種、房東與房客（條紋偵探）。純函式，可以用 node 測，畫面在 reefpair.js。
(function (root) {
  // ---------- 世界（遊戲單位，往下是正的） ----------
  const W = { x0: -400, x1: 400, y0: -260, y1: 240 };
  const FLOOR = 190;                         // 海底
  const AX = 0, AY = 190, RX = 150, RY = 125; // 海葵：觸手長成半個橢圓形的圓頂
  const FISH_Y = 176;                        // 小丑魚最低只能游到這裡
  const TIP = 0.3;    // 深度 0–0.3：觸手尖端，可以「輕輕碰」
  const HIDE = 0.42;  // 深度 0.42 以上：躲在觸手裡，大魚看不到也咬不到
  const VMAX = 280;   // 最快的速度（單位／秒）
  const FOLLOW = 4;   // 手指離小丑魚越遠，游得越快：速度＝距離 × 4（最多 280）
  const KEY_V = 130;  // 用鍵盤游的速度
  const FAST = 150;   // 超過這個速度就是「衝」
  const GAIN = 14;    // 在觸手尖端慢慢碰：斗篷每秒加 14（大約 7 秒做好）
  const PAIN_K = 16;  // 痛痛：每秒 16 ×（2 × 深度 ＋ 1.6 × 衝的程度）×（1 − 斗篷）
  const BUMP = 45;    // 用衝的撞進觸手：一下子痛 45 ×（1 − 斗篷）
  const HEAL = 15;    // 離開觸手：痛痛每秒少 15
  const WARN = 1.6, STRIKE = 0.55; // 大魚：先出現 1.6 秒，再衝過來 0.55 秒
  const CHASE_R = 55; // 游到蝴蝶魚 55 以內就把牠嚇跑
  const NIBBLE = 7;   // 每隻蝴蝶魚每秒吃掉海葵 7
  const EAT_R = 32, FOOD = 12; // 吃到浮游生物：長大 12
  const O2_DRAIN = 5, FAN = 12; // 夜裡：海葵的氧氣每秒少 5；小丑魚在觸手裡游動（搧水）每秒加 12
  const HOLD = 2.5;   // 第 1 關：斗篷做好後，躲進海葵 2.5 秒

  const LEVELS = [
    { id: 'dance', cloak: 0, par: 15 },
    { id: 'hide', cloak: 0, pred: [10.5, 6.5], need: 3 },
    { id: 'guard', cloak: 100, pred: [7, 8], fly: [1.5, 3.4], need: 6 },
    { id: 'mom', cloak: 100, pred: [8, 9], fly: [3, 5], food: 1.1, par: 18 },
    { id: 'night', cloak: 100, pred: [6, 7.5], night: 30, o2: 70 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /** 海葵裡有多深：0＝外面（或剛好在尖端外），1＝最裡面。 */
  function depth(x, y) {
    if (y > AY) return 0;
    const q = Math.hypot((x - AX) / RX, (y - AY) / RY);
    return clamp(1 - q, 0, 1);
  }
  /** 觸手尖端上的一點（角度 a：0＝右邊，π/2＝正上方），d 是深度。 */
  function domePoint(a, d = 0.12) { const q = 1 - d; return { x: AX + RX * q * Math.cos(a), y: AY - RY * q * Math.sin(a) }; }

  // 可以重複的亂數（測試用同一顆種子會得到同樣的結果）
  function rand(s) { s.seed = (s.seed + 0x6D2B79F5) >>> 0; let t = s.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  function start(i, seed = 7) {
    const l = level(i);
    return {
      lv: i, t: 0, seed, x: -300, y: -60, vx: 0, vy: 0, v: 0, face: 1,
      cloak: l.cloak, pain: 0, maxPain: 0, inside: 0, wasIn: false, hideT: 0, cloakT: l.cloak >= 100 ? 0 : null,
      pred: { phase: 'off', t: 0, side: 1, x: 0, y: 0, next: l.pred ? l.pred[0] : Infinity },
      flies: [], nextFly: l.fly ? l.fly[0] : Infinity, chased: 0, health: 100, minHealth: 100,
      food: [], nextFood: l.food ? 0.4 : Infinity, size: 0, ate: 0,
      o2: l.o2 || 100, minO2: l.o2 || 100, fanT: 0,
      dodges: 0, stings: 0, res: null, ev: [],
    };
  }

  /** 一小步。input：{tx, ty} 手指要去的地方，或 {kx, ky} 鍵盤方向，或 null（停在原地）。會改到 s 並回傳 s。 */
  function step(s, input, dt, i) {
    if (s.res) return s;
    const l = level(i);
    s.t += dt; s.ev.length = 0;
    // 游泳
    let vx = 0, vy = 0;
    if (input && input.tx !== undefined) {
      const dx = input.tx - s.x, dy = input.ty - s.y, dist = Math.hypot(dx, dy);
      const sp = Math.min(VMAX, dist * FOLLOW);
      if (dist > 0.5) { vx = dx / dist * sp; vy = dy / dist * sp; }
    } else if (input && (input.kx || input.ky)) {
      const n = Math.hypot(input.kx, input.ky); vx = input.kx / n * KEY_V; vy = input.ky / n * KEY_V;
    }
    // 速度慢慢跟上（水有阻力）
    const k = Math.min(1, dt * 10);
    s.vx += (vx - s.vx) * k; s.vy += (vy - s.vy) * k;
    s.x = clamp(s.x + s.vx * dt, W.x0 + 20, W.x1 - 20); s.y = clamp(s.y + s.vy * dt, W.y0 + 20, FISH_Y);
    s.v = Math.hypot(s.vx, s.vy);
    if (Math.abs(s.vx) > 8) s.face = Math.sign(s.vx);
    // 海葵的觸手：慢慢碰會做出隱形斗篷；衝進去或還沒做好就鑽深，會被螫
    const d = depth(s.x, s.y); s.inside = d;
    const p = s.cloak / 100, inT = d > 0;
    if (inT) {
      const dash = Math.max(0, (s.v - 60) / 180);
      if (!s.wasIn && s.v > FAST && p < 1) { s.pain += BUMP * (1 - p); s.ev.push('bump'); }
      const hurt = PAIN_K * (2 * d + 1.6 * dash) * (1 - p) * dt;
      if (hurt > 0) { s.pain += hurt; s.stings += hurt; if (hurt > 0.05) s.ev.push('sting'); }
      if (s.cloak < 100 && d < TIP && s.v < FAST) {
        s.cloak = Math.min(100, s.cloak + GAIN * dt);
        if (s.cloak >= 100) { s.ev.push('cloak'); s.cloakT = s.t; }
      }
      if (p >= 1) s.pain = Math.max(0, s.pain - HEAL * dt);
    } else s.pain = Math.max(0, s.pain - HEAL * dt);
    s.wasIn = inT;
    s.maxPain = Math.max(s.maxPain, s.pain);
    if (s.pain >= 100) return end(s, 'sting');
    const hidden = d >= HIDE;
    // 第 1 關：做好斗篷後躲進去
    if (l.id === 'dance') { s.hideT = s.cloak >= 100 && hidden ? s.hideT + dt : 0; if (s.hideT >= HOLD) return end(s, 'win'); }
    // 大魚（石斑魚，夜裡是海鱔）
    const P = s.pred;
    if (l.pred) {
      if (P.phase === 'off' && s.t >= P.next) { P.phase = 'warn'; P.t = 0; P.side = rand(s) < 0.5 ? -1 : 1; P.x = P.side * 310; P.y = clamp(s.y - 40, -170, 60); s.ev.push('warn'); }
      else if (P.phase === 'warn') { P.t += dt; P.y += (clamp(s.y - 10, -170, 120) - P.y) * Math.min(1, dt * 2); if (P.t >= WARN) { P.phase = 'strike'; P.t = 0; P.sx = P.x; P.sy = P.y; s.ev.push('strike'); } }
      else if (P.phase === 'strike') {
        P.t += dt; const u = Math.min(1, P.t / STRIKE);
        P.x = P.sx + (s.x - P.sx) * u; P.y = P.sy + (s.y - P.sy) * u;
        if (P.t >= STRIKE) {
          if (!hidden) { P.x = s.x; P.y = s.y; return end(s, 'eaten'); }
          s.dodges++; P.phase = 'leave'; P.t = 0; P.next = s.t + l.pred[1]; s.ev.push('dodge');
          if (l.need && l.id === 'hide' && s.dodges >= l.need) return end(s, 'win');
        }
      } else if (P.phase === 'leave') { P.t += dt; P.x += P.side * 260 * dt; P.y -= 40 * dt; if (P.t > 1.6) P.phase = 'off'; }
    }
    // 蝴蝶魚：游過來吃海葵的觸手；小丑魚游過去就把牠嚇跑
    if (l.fly) {
      if (s.t >= s.nextFly && s.flies.filter((f) => f.phase !== 'flee').length < 2) {
        const side = rand(s) < 0.5 ? -1 : 1, a = side < 0 ? 2.2 + rand(s) * 0.6 : 0.35 + rand(s) * 0.6, tip = domePoint(a, -0.06);
        s.flies.push({ x: side * 420, y: -120 + rand(s) * 120, tx: tip.x, ty: tip.y, phase: 'in', side, t: 0 });
        s.nextFly = s.t + l.fly[1];
      }
      for (const f of s.flies) {
        f.t += dt;
        if (f.phase === 'flee') { f.x += f.side * 300 * dt; f.y -= 90 * dt; continue; }
        if (Math.hypot(f.x - s.x, f.y - s.y) < CHASE_R) { f.phase = 'flee'; f.side = Math.sign(f.x - s.x) || f.side; s.chased++; s.ev.push('chase'); continue; }
        if (f.phase === 'in') { const dx = f.tx - f.x, dy = f.ty - f.y, n = Math.hypot(dx, dy); if (n < 4) f.phase = 'eat'; else { f.x += dx / n * 70 * dt; f.y += dy / n * 70 * dt; } }
        else if (f.phase === 'eat') { s.health -= NIBBLE * dt; if (f.t % 0.5 < dt) s.ev.push('nibble'); }
      }
      s.flies = s.flies.filter((f) => Math.abs(f.x) < 470 && f.y > -330);
      s.minHealth = Math.min(s.minHealth, s.health);
      if (s.health <= 0) { s.health = 0; return end(s, 'bald'); }
      if (l.id === 'guard' && s.chased >= l.need) return end(s, 'win');
    }
    // 浮游生物：吃了會長大（第 4 關：爸爸要長成最大的，才能變成媽媽）
    if (l.food) {
      if (s.t >= s.nextFood && s.food.length < 4) { s.food.push({ x: -300 + rand(s) * 600, y: -250, w: rand(s) * 6.28 }); s.nextFood = s.t + l.food; }
      for (const f of s.food) { f.y += 28 * dt; f.x += Math.sin(s.t * 1.5 + f.w) * 18 * dt; }
      const before = s.food.length;
      s.food = s.food.filter((f) => { if (Math.hypot(f.x - s.x, f.y - s.y) < EAT_R) { s.size = Math.min(100, s.size + FOOD); s.ate++; return false; } return f.y < FLOOR - 30; });
      if (s.food.length < before && s.ate) s.ev.push('eat');
      if (s.size >= 100) return end(s, 'win');
    }
    // 夜裡：小丑魚在觸手裡游來游去（搧水），幫海葵送新鮮的水和氧氣
    if (l.night) {
      const fan = d > 0.05 && s.v > 35;
      s.o2 = clamp(s.o2 - O2_DRAIN * dt + (fan ? FAN * dt : 0), 0, 100);
      if (fan) s.fanT += dt;
      s.minO2 = Math.min(s.minO2, s.o2);
      if (s.o2 <= 0) return end(s, 'o2');
      if (s.t >= l.night) return end(s, 'win');
    }
    return s;
  }
  function end(s, r) { s.res = r; s.ev.push(r); return s; }

  /** 星星：過關 1 顆；痛痛一直沒超過 40 1 顆；每一關自己的第 3 顆。 */
  function bonus(s, i) {
    const l = level(i);
    if (l.id === 'dance') return s.t <= l.par;
    if (l.id === 'hide') return s.cloakT !== null && s.cloakT <= l.pred[0] + WARN + STRIKE;
    if (l.id === 'guard') return s.minHealth >= 60;
    if (l.id === 'mom') return s.t <= l.par;
    return s.minO2 >= 30;
  }
  function stars(s, i) { if (s.res !== 'win') return 0; return 1 + (s.maxPain <= 40 ? 1 : 0) + (bonus(s, i) ? 1 : 0); }

  /** 隊長示範：回傳手指要去的地方（慢慢靠近，不要衝）。 */
  function autopilot(s, i) {
    const l = level(i), P = s.pred;
    const toward = (x, y, maxStep) => { const dx = x - s.x, dy = y - s.y, n = Math.hypot(dx, dy); if (n <= maxStep) return { tx: x, ty: y }; return { tx: s.x + dx / n * maxStep, ty: s.y + dy / n * maxStep }; };
    const danger = P.phase === 'warn' || P.phase === 'strike';
    if (danger) return toward(AX, AY - 40, s.cloak >= 100 ? 70 : 30);
    if (s.cloak < 100) {
      // 在觸手尖端慢慢來回碰
      const a = 2.0 + Math.sin(s.t * 1.2) * 0.25, p = domePoint(a, 0.12);
      return toward(p.x, p.y, 28);
    }
    if (l.id === 'dance' || l.id === 'hide') return toward(AX, AY - 45, 28);
    if (l.night) { const a = s.t * 2.6; return toward(AX + Math.cos(a) * 40, AY - 60 + Math.sin(a) * 14, 40); }
    const eating = s.flies.filter((f) => f.phase !== 'flee');
    if (l.id === 'mom' && s.food.length) {
      const near = eating.find((f) => f.phase === 'eat');
      if (near && s.health < 75) return toward(near.x, near.y, 70);
      let best = s.food[0]; for (const f of s.food) if (Math.hypot(f.x - s.x, f.y - s.y) < Math.hypot(best.x - s.x, best.y - s.y)) best = f;
      return toward(best.x, best.y + 6, 70);
    }
    if (eating.length) { let best = eating[0]; for (const f of eating) if (Math.hypot(f.x - s.x, f.y - s.y) < Math.hypot(best.x - s.x, best.y - s.y)) best = f; return toward(best.x, best.y, 70); }
    return toward(AX, AY - 40, 40);
  }
  /** 讓隊長從頭玩到尾（測試用）。 */
  function simulate(i, seed = 7, maxT = 90, dt = 1 / 60) {
    const s = start(i, seed);
    while (!s.res && s.t < maxT) step(s, autopilot(s, i), dt, i);
    return s;
  }

  // ---------- 條紋偵探 ----------
  // 1. 數白紋守地盤（2024 年假魚模型實驗：對 3 條白紋的攻擊最多）。kind：model 假魚模型、ocellaris 公子小丑、frenatus 番茄小丑（大了只剩 1 條）
  const GUARD = [
    { bars: 3, kind: 'model' }, { bars: 1, kind: 'model' }, { bars: 0, kind: 'model' }, { bars: 3, kind: 'ocellaris' },
    { bars: 2, kind: 'model' }, { bars: 1, kind: 'frenatus' }, { bars: 3, kind: 'model' }, { bars: 2, kind: 'model' },
  ];
  const guardAnswer = (g) => (g.bars === 3 ? 'chase' : 'pass');
  const GUARD_PASS = 6; // 答對 6 隻以上就完成任務
  const SWIM_T = 4.2;   // 入侵者游到海葵要 4.2 秒
  // 2. 三條白紋也不一定同一種：數背鰭的硬棘（O＝公子小丑 10–11 根、P＝真小丑 9–10 根，10 根兩種都有）
  const SPINES = { O: [10, 11], P: [9, 10] };
  const SORT = [{ sp: 'O', spines: 11 }, { sp: 'P', spines: 9 }, { sp: 'P', spines: 10 }, { sp: 'O', spines: 11 }, { sp: 'O', spines: 10 }];
  /** 只看硬棘能確定的答案：11→O、9→P、10→還不確定。 */
  function sortAnswer(spines) {
    const o = spines >= SPINES.O[0] && spines <= SPINES.O[1], p = spines >= SPINES.P[0] && spines <= SPINES.P[1];
    return o && p ? 'unsure' : o ? 'O' : p ? 'P' : 'unsure';
  }

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'sting', date: '' },        // 刺絲胞：一碰就射出的小魚叉（失敗一次）
    { id: 'cloak', date: '2025' },    // 刺絲胞會偵測黏液裡的唾液酸，小丑魚黏液裡很少（BMC Biology 2025）
    { id: 'mom', date: '' },          // 最大的是媽媽；媽媽不見了，爸爸變媽媽
    { id: 'night', date: '2013' },    // 紅海的實驗：夜裡在一起，耗氧量是分開時的 1.4 倍
    { id: 'bars', date: '2024' },     // 數白紋：對 3 條白紋的入侵者攻擊最多
    { id: 'warn', date: '2016・2019' }, // 熱浪讓海葵白化、卵少 73%；夜裡開燈，卵都沒孵化
  ];

  const api = { W, FLOOR, AX, AY, RX, RY, FISH_Y, TIP, HIDE, VMAX, FOLLOW, KEY_V, FAST, GAIN, PAIN_K, BUMP, HEAL, WARN, STRIKE, CHASE_R, NIBBLE, EAT_R, FOOD, O2_DRAIN, FAN, HOLD,
    LEVELS, level, depth, domePoint, start, step, stars, bonus, autopilot, simulate, GUARD, guardAnswer, GUARD_PASS, SWIM_T, SPINES, SORT, sortAnswer, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ReefpairModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
