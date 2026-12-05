'use strict';
// 荒漠極速走鵑的規則和數字：按住跑、跳、短短飛一下；早上曬背上的黑皮膚把身體曬暖才跑得快；
// 不喝水、從食物得到水，眼睛前面的鹽腺把鹽排掉比較省水；跟響尾蛇對決（閃開再啄）；郊狼來了飛上樹枝（極速走鵑）。
// 再到「走鵑身體大發現」的答答看（CARDS）。純函式，可以用 node 測，畫面在 roadrunner.js。
(function (root) {
  // ---------- 單位：公尺、秒（畫面是示意圖，鳥畫得比較大）；體力、水分、鹽分都是 0–100 的遊戲數字 ----------
  const VMAX = 8.3;          // 跑最快 8.3 公尺／秒＝時速約 30 公里（國家公園管理局：最快每小時 18–20 英里）
  const ACC = 9, DEC = 12;   // 加速、放開減速（公尺／秒²）
  const G = 15;              // 重力（遊戲設定，比真的大一點，跳起來比較乾脆）
  const JUMP_V = 7.5;        // 起跳速度：跳最高大約 1.9 公尺、在空中 1 秒
  const FLAP_A = 26;         // 在空中按住：拍翅膀往上的加速度
  const FLY_MAX = 1.0;       // 每次跳起來最多拍翅膀 1 秒（走鵑飛不遠，只能短短飛一下）
  const FLY_CEIL = 2.8;      // 飛最高
  const HALF = 0.35;         // 鳥身體的半寬（碰撞用）
  const INSET = 0.1;         // 石頭、仙人掌的邊邊碰到不算（寬容一點）
  // 體溫（°C）：冷的時候跑不快
  const T_COLD = 34, T_WARM = 39.5, T_MAX = 40.5;
  const SUN_RATE = 1.2;      // 背對太陽、張開背上的羽毛，曬黑皮膚：每秒暖 1.2°C
  const SHIVER_RATE = 0.25;  // 不曬太陽、站著發抖：每秒只暖 0.25°C
  const RUN_WARM = 0.1;      // 跑步讓肌肉發熱：每秒暖 0.1°C（全速時）
  // 體力：每秒用掉多少
  const COST = { run: 0.5, fly: 16, shiver: 2, sun: 0.3 };
  // 食物：體力、水分、鹽分
  const FOOD = { lizard: { e: 12, w: 10, salt: 25 }, bug: { e: 5, w: 4, salt: 9 }, snake: { e: 35, w: 18, salt: 20 } };
  // 水分：沙漠很熱，每秒蒸發 1.2，全速跑再多 1.3
  const WATER_DRAIN = 1.2, WATER_RUN = 1.3;
  // 鹽：滿了（100）身體只好用腎臟、尿尿排鹽，很浪費水；按「鹽腺」從眼睛前面排出很濃的鹽水，用的水只有大約 1/6
  const KIDNEY = { salt: 60, water: 40 };   // 每排 1 份鹽用掉 0.67 份水
  const GLAND = { salt: 40, water: 4.5, min: 15, cool: 0.5 };   // 每排 1 份鹽用掉 0.11 份水（大約 1/6）
  const STUN = 0.5;          // 被仙人掌刺到：愣住 0.5 秒
  const THORNS = 3;          // 被刺到 3 次就失敗
  // 響尾蛇對決
  const RATTLE = [1.3, 0.9, 1.6, 1.1, 0.8, 1.4, 1.0, 1.5];  // 每一回合搖尾巴（警告）的時間，照順序用
  const STRIKE = 0.18, OPEN = 0.8, OPEN_MATE = 1.0, HURT = 0.45, BACK = 0.35, EAT = 1.6, QUICK = 0.32;
  const SNAKE_HITS = 3;      // 啄中 3 次就贏
  // 郊狼
  const COY_V = 13;          // 郊狼追的速度（比走鵑快）
  const COY_WAIT = 2.5;      // 在樹下等多久就放棄

  // ---------- 關卡 ----------
  const R = (x) => ({ k: 'rock', x, w: 0.7, h: 0.45 });
  const C = (x) => ({ k: 'cactus', x, w: 0.7, h: 0.95 });
  const B = (x, w = 4.8) => ({ k: 'bush', x, w, h: 1.4 });
  const Lz = (x) => ({ k: 'lizard', x, w: 0.7 });
  const Bg = (x) => ({ k: 'bug', x, w: 0.6, y: 1.35 });
  const LEVELS = [
    { id: 'run', len: 170, par: 24, items: [R(16), R(28), C(40), Lz(50), C(62), Bg(72), R(80), B(92), Lz(106), C(116), R(124), Bg(132), B(142, 5), Lz(158)] },
    { id: 'sun', len: 150, par: 28, temp: 34, runner: { x: 34, wake: 14, v: 6.2, hole: 140 }, items: [R(58), Bg(70), C(84), R(100), Bg(112), C(126)] },
    { id: 'water', len: 220, par: 32, water: 60, salt: 0, items: [Lz(14), R(22), Bg(30), Lz(40), C(50), Lz(62), B(74), Bg(90), Lz(97), R(104), C(114), Lz(124), Bg(136), R(146), Lz(158), C(168), Bg(178), Lz(190), R(200), C(208)] },
    { id: 'snake', len: 150, par: 36, snake: { x: 112, wind: [0.75, 0.62, 0.5] }, items: [R(16), Bg(26), C(38), Lz(50), R(62), B(74), Bg(88), Lz(98), C(128), R(138)] },
    { id: 'day', len: 360, par: 72, temp: 34, water: 80, salt: 20,
      coyote: { at: 146, tree: { x: 172, w: 2.2, h: 2.0 } },
      snake: { x: 290, wind: [0.62, 0.55, 0.48], mate: true, plan: ['mate', 'feint', 'me', 'mate', 'feint', 'me', 'me', 'mate'] },
      items: [R(20), Bg(30), C(42), Lz(52), R(62), B(74), Lz(88), Bg(98), C(110), Lz(122), R(132), C(196), Lz(206), Bg(216), B(228), Lz(244), R(254), C(264), Lz(316), C(326), R(338), Bg(348)] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const PAR = LEVELS.map((l) => l.par);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  /** 這一關總共有幾個食物（蜥蜴、蟲、早餐蜥蜴、響尾蛇）。 */
  function preyCount(i) { const l = level(i); return l.items.filter((o) => o.k === 'lizard' || o.k === 'bug').length + (l.runner ? 1 : 0) + (l.snake ? 1 : 0); }
  /** 體溫 → 速度上限的比例：34°C 只有 4 成，39.5°C 以上全速。 */
  const speedFactor = (temp) => clamp(0.4 + 0.6 * (temp - T_COLD) / (T_WARM - T_COLD), 0.4, 1);
  const kmh = (v) => v * 3.6;

  function start(i) {
    const l = level(i);
    return {
      x: 0, v: 0, y: 0, vy: 0, t: 0, energy: 100, temp: l.temp ?? 40, water: l.water ?? 100, salt: l.salt ?? 0,
      flyT: 0, flying: false, stun: 0, hits: 0, trips: 0, eaten: [], ate: 0, glands: 0, kidney: 0, gcool: 0, sunning: false, shiver: false, minWater: l.water ?? 100,
      jh: false, ph: false, gh: false, perched: false,
      runner: l.runner ? { x: l.runner.x, awake: false, caught: false, gone: false } : null,
      duel: null, snakeDone: false, early: 0, tail: 0,
      coy: null, coyDone: false,
      res: null,
    };
  }
  const copy = (s) => ({ ...s, eaten: s.eaten, runner: s.runner && { ...s.runner }, duel: s.duel && { ...s.duel }, coy: s.coy && { ...s.coy } });
  const onGround = (s) => s.y <= 1e-6 || s.perched;

  function eat(s, kind, idx) {
    const f = FOOD[kind];
    s.energy = Math.min(100, s.energy + f.e); s.water = Math.min(100, s.water + f.w); s.salt += f.salt; s.ate++;
    if (idx !== undefined) s.eaten = [...s.eaten, idx];
  }
  // ---------- 響尾蛇對決 ----------
  function duelPlan(L, n) {
    const p = L.snake.plan;
    return p ? p[n % p.length] : 'me';
  }
  function nextRound(d, L) {
    d.n++; d.ph = 'rattle'; d.t = 0; d.dur = RATTLE[d.n % RATTLE.length];
    const p = duelPlan(L, d.n);
    d.target = p === 'mate' ? 'mate' : 'me'; d.feint = p === 'feint';
  }
  function windDur(L, d) { const w = L.snake.wind; return w[Math.min(d.hits, w.length - 1)]; }
  function stepDuel(s, inp, dt, L, peckEdge) {
    const d = s.duel;
    d.t += dt;
    if (peckEdge && onGround(s)) {
      if (d.ph === 'open') {
        d.hits++; d.pecks++; d.ph = 'hurt'; d.t = 0; d.dur = HURT;
        if (d.hits >= SNAKE_HITS) { d.ph = 'eat'; d.dur = EAT; }
      } else if ((d.ph === 'rattle' || d.ph === 'wind' || d.ph === 'back') && !d.quick) {
        // 太早啄：蛇馬上咬過來（要快點跳開）
        s.early++; d.ph = 'wind'; d.t = 0; d.dur = QUICK; d.target = 'me'; d.feint = false; d.quick = true;
      }
    }
    if (d.t < d.dur) return;
    d.t = 0;
    if (d.ph === 'rattle') { d.ph = 'wind'; d.dur = d.quick ? QUICK : windDur(L, d); }
    else if (d.ph === 'wind') {
      d.quick = false;
      if (d.feint) { d.feints++; nextRound(d, L); d.dur *= 0.6; }
      else { d.ph = 'strike'; d.dur = STRIKE; d.strikes++;
        if (d.target === 'me') { if (s.y > 0.3) { d.dodges++; } else { s.res = 'bite'; } }
      }
    } else if (d.ph === 'strike') { d.ph = 'open'; d.dur = d.target === 'mate' ? OPEN_MATE : OPEN; }
    else if (d.ph === 'open') { d.ph = 'back'; d.dur = BACK; }
    else if (d.ph === 'hurt') { d.ph = 'back'; d.dur = BACK; }
    else if (d.ph === 'back') nextRound(d, L);
    else if (d.ph === 'eat') { s.duel = null; s.snakeDone = true; s.tail = 1; eat(s, 'snake'); }
  }

  /** 走一小步。inp：{ run, jump（按住）, sun（按住）, gland, peck }。回傳新的狀態。 */
  function step(s0, inp, dt, i) {
    const s = copy(s0), L = level(i);
    if (s.res) return s;
    s.t += dt;
    const jumpEdge = !!inp.jump && !s.jh, peckEdge = !!inp.peck && !s.ph, glandEdge = !!inp.gland && !s.gh;
    s.jh = !!inp.jump; s.ph = !!inp.peck; s.gh = !!inp.gland;
    s.stun = Math.max(0, s.stun - dt); s.gcool = Math.max(0, s.gcool - dt); s.tail = Math.max(0, s.tail - dt * 0.08);
    const hasTemp = L.temp !== undefined, hasWater = L.water !== undefined;
    // 水平速度
    const vcap = VMAX * (hasTemp ? speedFactor(s.temp) : 1);
    const hide = s.perched && s.coy && s.coy.ph !== 'leave';   // 躲在樹枝上：郊狼還在，不要動
    const wantRun = !!inp.run && !s.duel && s.stun <= 0 && !hide;
    if (wantRun) s.v = Math.min(vcap, s.v + ACC * dt); else s.v = Math.max(0, s.v - DEC * dt);
    if (s.v > vcap) s.v = Math.max(vcap, s.v - DEC * dt);
    s.x += s.v * dt;
    // 跳、飛
    if (jumpEdge && onGround(s)) { s.vy = JUMP_V; s.y = Math.max(s.y, 0) + 0.001; s.perched = false; s.flyT = 0; s.jumps = (s.jumps || 0) + 1; }
    s.flying = false;
    if (!onGround(s)) {
      if (inp.jump && s.flyT < FLY_MAX && s.energy > 0 && s.vy < 6 && !s.duel) {
        s.flying = true; s.flyT += dt; if (s.vy < 4) s.vy = Math.min(4, s.vy + FLAP_A * dt); s.energy -= COST.fly * dt;
      }
      const prevY = s.y;
      s.vy -= G * dt; s.y += s.vy * dt;
      if (s.y > FLY_CEIL) { s.y = FLY_CEIL; s.vy = Math.min(0, s.vy); }
      // 落在樹枝上
      const tr = L.coyote && L.coyote.tree;
      if (tr && s.vy <= 0 && prevY >= tr.h - 0.02 && s.y < tr.h && Math.abs(s.x - tr.x) <= tr.w) { s.y = tr.h; s.vy = 0; s.perched = true; s.v = Math.min(s.v, 1.5); }
      if (s.y <= 0) { s.y = 0; s.vy = 0; }
    } else if (s.perched) {
      const tr = L.coyote.tree;
      if (Math.abs(s.x - tr.x) > tr.w) { s.perched = false; s.vy = 0; }
    }
    // 體力
    s.energy -= COST.run * (s.v / VMAX) * dt;
    // 體溫：曬太陽、發抖、跑步
    s.sunning = false; s.shiver = false;
    if (hasTemp) {
      if (inp.sun && s.v < 0.3 && s.y <= 1e-6 && !s.duel) { s.sunning = true; s.temp += SUN_RATE * dt; s.energy -= COST.sun * dt; }
      else if (s.v < 0.3 && s.temp < T_WARM && !s.duel) { s.shiver = true; s.temp += SHIVER_RATE * dt; s.energy -= COST.shiver * dt; }
      s.temp += RUN_WARM * (s.v / VMAX) * dt;
      s.temp = Math.min(T_MAX, s.temp);
    }
    // 水和鹽
    if (hasWater) {
      s.water -= (WATER_DRAIN + WATER_RUN * (s.v / VMAX)) * dt;
      if (glandEdge && s.salt >= GLAND.min && s.gcool <= 0) { const k = Math.min(s.salt, GLAND.salt); s.salt -= k; s.water -= GLAND.water * (k / GLAND.salt); s.glands++; s.gcool = GLAND.cool; }
    }
    // 碰到東西
    const bx0 = s.x - HALF, bx1 = s.x + HALF;
    L.items.forEach((o, k) => {
      if (o.x > bx1 + 0.01 || o.x + o.w < bx0) return;
      if (o.k === 'lizard' || o.k === 'bug') {
        if (s.eaten.includes(k)) return;
        if (o.k === 'lizard' ? s.y < 0.7 : Math.abs(s.y + 0.55 - o.y) < 0.65) eat(s, o.k, k);
        return;
      }
      // 灌木叢的兩邊比較矮（圓圓的），中間最高
      const edge = o.k === 'bush' ? Math.min(1, Math.min(bx1 - o.x, o.x + o.w - bx0) / 0.9) : 1;
      if (s.y >= o.h * (0.65 + 0.35 * edge) - 0.05) return;
      if (o.k !== 'bush' && (o.x + INSET > bx1 || o.x + o.w - INSET < bx0)) return;
      if (o.k === 'rock') { if (s.stun <= 0) { s.trips++; s.v *= 0.35; s.stun = 0.35; s.x = Math.max(s.x, o.x + o.w + HALF + 0.02); } return; }
      // 仙人掌、灌木叢：被刺到，彈回去
      s.hits++; s.v = 0; s.vy = Math.min(s.vy, 0); s.x = o.x - HALF - 0.9; s.stun = STUN; s.flyT = FLY_MAX;
      if (s.hits >= THORNS) s.res = 'thorn';
    });
    if (hasWater && s.salt >= 100) { s.salt -= KIDNEY.salt; s.water -= KIDNEY.water; s.kidney++; }
    s.minWater = Math.min(s.minWater, s.water);
    // 早餐蜥蜴（第 2 關）：靠近牠就醒來逃跑
    const ru = s.runner;
    if (ru && !ru.caught && !ru.gone) {
      if (!ru.awake && ru.x - s.x < L.runner.wake) ru.awake = true;
      if (ru.awake) ru.x += L.runner.v * dt;
      if (Math.abs(ru.x - s.x) < HALF + 0.35 && s.y < 0.7) { ru.caught = true; eat(s, 'lizard'); }
      else if (ru.x >= L.runner.hole) { ru.gone = true; s.res = 'escape'; }
    }
    if (ru && !ru.caught && s.x > ru.x - HALF - 0.4 && !s.res && s.y < 0.7) { ru.caught = true; eat(s, 'lizard'); }
    // 響尾蛇
    if (L.snake && !s.snakeDone && !s.duel && s.x >= L.snake.x - 2.6) {
      s.x = L.snake.x - 2.6; s.v = 0;
      s.duel = { ph: 'rattle', t: 0, dur: RATTLE[0], n: 0, hits: 0, pecks: 0, strikes: 0, dodges: 0, feints: 0, target: 'me', feint: false, quick: false };
      const p = duelPlan(L, 0); s.duel.target = p === 'mate' ? 'mate' : 'me'; s.duel.feint = p === 'feint';
    }
    if (s.duel) { s.x = L.snake.x - 2.6; stepDuel(s, inp, dt, L, peckEdge); }
    // 郊狼
    const cy = L.coyote;
    if (cy && !s.coyDone) {
      if (!s.coy && s.x >= cy.at) s.coy = { x: s.x - 16, ph: 'chase', t: 0 };
      const c = s.coy;
      if (c) {
        c.t += dt;
        if (c.ph === 'chase') {
          c.x += COY_V * dt;
          if (s.perched) { c.ph = 'wait'; c.t = 0; }
          else if (c.x >= s.x - 0.6 && s.y < 1.4) { c.x = s.x - 0.6; s.res = 'coyote'; }
        } else if (c.ph === 'wait') {
          c.x += (cy.tree.x - 0.8 - c.x) * Math.min(1, dt * 4);
          if (!s.perched && s.y < 1.4 && s.x - c.x < 6) { c.ph = 'chase'; c.t = 0; }
          else if (c.t >= COY_WAIT) { c.ph = 'leave'; c.t = 0; }
        } else if (c.ph === 'leave') { c.x -= 11 * dt; if (s.x - c.x > 30) { s.coy = null; s.coyDone = true; } }
      }
    }
    if (!s.res && s.energy <= 0) { s.energy = 0; s.res = 'tired'; }
    if (!s.res && hasWater && s.water <= 0) { s.water = 0; s.res = 'dry'; }
    if (!s.res && s.x >= L.len) { s.x = L.len; s.res = 'goal'; }
    return s;
  }

  /** 星星：跑到終點 1 顆；在標準時間內 1 顆；吃到全部的食物 1 顆。 */
  function stars(s, i) {
    if (s.res !== 'goal') return 0;
    return 1 + (s.t <= PAR[i] ? 1 : 0) + (s.ate >= preyCount(i) ? 1 : 0);
  }

  /** 隊長示範用的自動駕駛（也拿來測試每一關都過得了）。 */
  function autopilot(s, i) {
    const L = level(i), inp = { run: true, jump: false, sun: false, gland: false, peck: false };
    if (s.duel) {
      const d = s.duel; inp.run = false;
      if (d.ph === 'wind' && d.target === 'me' && !d.feint && d.dur - d.t < 0.3 && onGround(s)) inp.jump = true;
      if (d.ph === 'open' && onGround(s) && !s.ph) inp.peck = true;
      return inp;
    }
    if (L.temp !== undefined && s.temp < T_WARM - 0.2 && s.x < 30) { inp.run = false; inp.sun = s.v < 0.3; return inp; }
    if (L.water !== undefined && s.salt >= 55 && !s.gh) inp.gland = true;
    // 郊狼：飛上樹枝等牠走
    const cy = L.coyote;
    if (cy && !s.coyDone && s.x > cy.at - 2) {
      const tr = cy.tree;
      if (s.perched) { inp.run = !s.coy || s.coy.ph === 'leave' || s.x < tr.x - 0.6; return inp; }
      if (s.x < tr.x + tr.w) {
        const d = tr.x - tr.w - s.x;
        if (onGround(s) && d < 3.2 && d > -1) { inp.jump = true; return inp; }
        if (!onGround(s) && s.jh && s.y < tr.h + 0.35 && s.x < tr.x) { inp.jump = true; inp.run = s.y < tr.h; return inp; }
        if (!onGround(s) && s.y > tr.h && s.x > tr.x - tr.w - 2) inp.run = false;
      }
    }
    if (!onGround(s)) {
      // 在空中：灌木叢要一直拍翅膀飛過去
      const ob = L.items.find((o) => o.k === 'bush' && o.x + o.w + HALF > s.x - 0.1 && o.x < s.x + 3);
      if (ob && s.jh && s.y < ob.h + 0.55) inp.jump = true;
      return inp;
    }
    const ahead = L.items.filter((o) => (o.k === 'rock' || o.k === 'cactus' || o.k === 'bush') && o.x + o.w > s.x - HALF).sort((a, b) => a.x - b.x)[0];
    if (ahead) {
      const d = ahead.x - (s.x + HALF), v = Math.max(2, s.v);
      const lead = ahead.k === 'bush' ? v * 0.24 + 0.3 : v * 0.25 + 0.3;
      if (d < lead && d > -0.2) inp.jump = true;
    }
    const bug = L.items.find((o, k) => o.k === 'bug' && !s.eaten.includes(k) && o.x > s.x);
    if (bug && !inp.jump) { const d = bug.x - (s.x + HALF), v = Math.max(2, s.v); if (d < v * 0.26 && d > -0.3) inp.jump = true; }
    return inp;
  }
  /** 整關模擬（測試用）。policy(s) 回傳輸入。 */
  function simulate(i, policy = (s) => autopilot(s, i), dt = 1 / 120, maxT = 200) {
    let s = start(i);
    while (!s.res && s.t < maxT) s = step(s, policy(s), dt, i);
    return s;
  }

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'cartoon', date: '1949-09-17' },   // 卡通《Fast and Furry-ous》首播：嗶嗶鳥和郊狼第一次出場（失敗一次就拿到）
    { id: 'xtrack', date: '' },              // X 形腳印：兩根腳趾朝前、兩根朝後（杜鵑家族）
    { id: 'sun', date: '1971' },             // Ohmart 與 Lasiewski 在《Science》發表：走鵑晚上降體溫、早上曬太陽省能量
    { id: 'salt', date: '1970' },            // 《The Auk》：走鵑的鹽腺排出的鹽水比尿濃大約 6 倍
    { id: 'snake', date: '' },               // 兩隻走鵑合力對付響尾蛇；太長吞不下，就讓蛇尾巴掛在嘴外面慢慢吞
    { id: 'state', date: '1949-03-16' },     // 新墨西哥州把走鵑定為州鳥
  ];

  // ---------- 走鵑身體大發現（答答看） ----------
  // part：答對時亮起來的身體部位；ok：正確答案是第幾個
  const CARDS = [
    { id: 'sun', part: 'back', ok: 0 },
    { id: 'water', part: 'beak', ok: 1 },
    { id: 'salt', part: 'eye', ok: 0 },
    { id: 'feet', part: 'feet', ok: 2 },
    { id: 'wings', part: 'wing', ok: 0 },
    { id: 'voice', part: 'throat', ok: 1 },
  ];

  const api = { VMAX, ACC, DEC, G, JUMP_V, FLAP_A, FLY_MAX, FLY_CEIL, HALF, T_COLD, T_WARM, T_MAX, SUN_RATE, SHIVER_RATE, RUN_WARM, COST, FOOD, WATER_DRAIN, WATER_RUN, KIDNEY, GLAND, STUN, THORNS,
    RATTLE, STRIKE, OPEN, SNAKE_HITS, COY_V, COY_WAIT, LEVELS, PAR, level, preyCount, speedFactor, kmh, start, step, stars, autopilot, simulate, onGround, RECORDS, CARDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RoadrunnerModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
