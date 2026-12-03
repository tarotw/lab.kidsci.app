'use strict';
// 蜂鳥特種部隊的規則和數字：當一隻蜂鳥，停在花前懸停吸花蜜、記住花什麼時候補好、趕走搶地盤的蜂鳥，
// 天黑前存夠能量再「蟄伏」過夜（活在餓死邊緣）；再用蜂鳥的眼睛找出人看不出來的顏色（看見看不見的顏色）。
// 純函式（step 會直接改傳進去的狀態），可以用 node 測，畫面在 hoverbird.js。
(function (root) {
  // ---------- 活在餓死邊緣 ----------
  // 單位是「遊戲格」、秒和「能量點」，都是遊戲的設定，不是真的公尺或卡路里。
  // 世界座標：x 往右、y 往下；畫面大約 x -300～300、y -210～210，地面在 y = 170。
  const K = 30, C = 11;          // 蜂鳥往手指的地方飛：拉力和阻尼（剛好不會晃來晃去）
  const AMAX = 1500, VMAX = 320; // 最大加速度、最快速度
  const R = 16;                  // 嘴巴要伸進花裡多近才吸得到
  const VSIP = 90;               // 要飛得夠穩（夠慢）才吸得到
  const ASSIST = 22;             // 靠近花的時候，懸停幫你穩住的小拉力
  const DRINK = 18;              // 每秒吸到的能量
  const EMAX = 100;              // 肚子最多裝 100（裝滿就吸不下了）
  const DRAIN_FLY = 2.6;         // 飛和懸停：每秒用掉的能量（非常耗）
  const DRAIN_PERCH = 0.7;       // 停在樹枝上休息：每秒用掉的能量
  const DRAIN_TORPOR = 0.15;     // 蟄伏：每秒用掉的能量
  const PERCH = { x: -226, y: -44 }, PERCH_R = 18, LEAVE_R = 26;
  const DUSK = 8;                // 天黑前幾秒是黃昏（可以蟄伏）
  const NIGHT_LEN = 4;           // 夜晚在畫面上播幾秒
  const TORPOR_FAST = 3;         // 蟄伏之後，黃昏剩下的時間快轉幾倍
  const CHASE_R = 34, RIVAL_SPEED = 170, RIVAL_DRINK = 10, RIVAL_HOME = { x: 210, y: -150 };
  const X0 = -290, X1 = 290, Y0 = -195, Y1 = 150;
  const F = (x, y, cap, refill, dir) => ({ x, y, cap, refill, dir });
  const LEVELS = [
    { id: 'sip', day: 25, night: false, goal: 90, e0: 35, wind: null, rival: null,
      flowers: [F(-40, -10, 40, 12, -1), F(92, 52, 40, 12, 1), F(196, -64, 40, 12, -1)] },
    { id: 'refill', day: 36, night: false, goal: 95, e0: 30, wind: null, rival: null,
      flowers: [F(-96, 24, 12, 6, -1), F(26, -66, 12, 8, 1), F(128, 46, 12, 10, -1), F(222, -28, 12, 7, -1)] },
    { id: 'night', day: 32, night: true, line: 35, awake: 120, e0: 35, wind: null, rival: null,
      flowers: [F(-84, 30, 10, 9, -1), F(24, -60, 10, 11, 1), F(132, 50, 10, 10, -1), F(220, -40, 10, 12, -1)] },
    { id: 'rival', day: 34, night: true, line: 40, awake: 120, e0: 35, wind: { base: 140, gust: 200, period: 6 }, rival: { first: 5, back: 6 },
      flowers: [F(-80, 36, 11, 9, -1), F(30, -56, 11, 9, 1), F(136, 52, 11, 9, -1), F(224, -36, 11, 9, -1)] },
    { id: 'andes', day: 38, night: true, line: 56, awake: 150, e0: 30, wind: { base: 240, gust: 330, period: 4.5 }, rival: { first: 4, back: 5 },
      flowers: [F(-110, 44, 10, 10, -1), F(-10, -70, 10, 8, 1), F(84, 40, 10, 12, -1), F(170, -40, 10, 9, 1), F(240, 54, 10, 11, -1)] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const hyp = (x, y) => Math.sqrt(x * x + y * y);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /** 風：只往左右吹，一陣一陣的（遊戲格／秒²）。 */
  function windAt(t, lv) {
    const w = lv.wind; if (!w) return 0;
    return w.base + w.gust * (0.55 * Math.sin((2 * Math.PI * t) / w.period) + 0.45 * Math.sin((2 * Math.PI * t) / (w.period * 0.37) + 1));
  }
  function start(i) {
    const lv = level(i);
    return {
      t: 0, x: PERCH.x, y: PERCH.y, vx: 0, vy: 0, E: lv.e0, perched: true, torpor: false, phase: 'day', nightT: 0,
      sip: -1, wind: 0, flowers: lv.flowers.map((f) => ({ n: f.cap, wait: 0 })),
      rival: lv.rival ? { on: false, flee: false, x: 340, y: -130, target: -1, timer: lv.rival.first, sip: false } : null,
      chases: 0, stolen: 0, drunk: 0, eNight: null, result: null, dusk: false,
    };
  }
  const canTorpor = (s, lv) => !!lv.night && s.phase === 'day' && s.perched && !s.torpor && s.t >= lv.day - DUSK;
  const isDusk = (s, lv) => !!lv.night && s.t >= lv.day - DUSK;

  /** 往前算 dt 秒。input：tx, ty（手指／目標的位置）、torpor（按了蟄伏）。直接改 s，回傳這一步發生的事件。 */
  function step(s, input, dt, lv) {
    const ev = [];
    if (s.result) return ev;
    if (s.phase === 'night') {
      s.nightT += dt;
      s.E -= ((s.torpor ? lv.line : lv.awake) / NIGHT_LEN) * dt;
      if (s.E <= 0) { s.E = 0; s.result = s.torpor ? 'cold' : 'awake'; ev.push('end'); }
      else if (s.nightT >= NIGHT_LEN) { s.result = 'ok'; ev.push('end'); }
      return ev;
    }
    const tdt = dt * (s.torpor ? TORPOR_FAST : 1);
    const before = s.t;
    s.t += tdt;
    if (lv.night && before < lv.day - DUSK && s.t >= lv.day - DUSK) { s.dusk = true; ev.push('dusk'); }
    const W = (s.wind = windAt(s.t, lv));
    if (input.torpor && !s.torpor) { if (canTorpor(s, lv)) { s.torpor = true; ev.push('torpor'); } else ev.push(s.perched ? 'early' : 'notperched'); }
    const wasSip = s.sip;
    s.sip = -1;
    if (s.torpor) s.E -= DRAIN_TORPOR * tdt;
    else {
      const tx = clamp(input.tx ?? s.x, X0, X1), ty = clamp(input.ty ?? s.y, Y0, Y1);
      if (s.perched && hyp(tx - PERCH.x, ty - PERCH.y) > LEAVE_R) { s.perched = false; ev.push('takeoff'); }
      if (!s.perched) {
        let ax = K * (tx - s.x) - C * s.vx + W, ay = K * (ty - s.y) - C * s.vy;
        // 靠近花的時候：懸停讓牠能在空中「停住」，這裡用一個小拉力代表
        for (const f of lv.flowers) { const d = hyp(f.x - s.x, f.y - s.y); if (d < R * 1.6) { ax += ASSIST * (f.x - s.x); ay += ASSIST * (f.y - s.y); break; } }
        const a = hyp(ax, ay); if (a > AMAX) { ax *= AMAX / a; ay *= AMAX / a; }
        s.vx += ax * dt; s.vy += ay * dt;
        const v = hyp(s.vx, s.vy); if (v > VMAX) { s.vx *= VMAX / v; s.vy *= VMAX / v; }
        s.x = clamp(s.x + s.vx * dt, X0, X1); s.y = clamp(s.y + s.vy * dt, Y0, Y1);
        if (hyp(s.x - PERCH.x, s.y - PERCH.y) < PERCH_R && hyp(s.vx, s.vy) < 110 && hyp(tx - PERCH.x, ty - PERCH.y) <= LEAVE_R) {
          s.perched = true; s.x = PERCH.x; s.y = PERCH.y; s.vx = 0; s.vy = 0; ev.push('perch');
        }
      }
      s.E -= (s.perched ? DRAIN_PERCH : DRAIN_FLY) * dt;
      // 吸花蜜：嘴巴夠近、飛得夠穩、花裡還有花蜜、肚子還裝得下
      if (!s.perched) {
        const sp = hyp(s.vx, s.vy);
        lv.flowers.forEach((f, i) => {
          if (s.sip >= 0) return;
          const fl = s.flowers[i];
          if (hyp(f.x - s.x, f.y - s.y) < R && sp < VSIP && fl.n > 0) {
            if (s.E >= EMAX - 0.01) { ev.push('full'); return; }
            const amt = Math.min(fl.n, DRINK * dt, EMAX - s.E);
            fl.n -= amt; s.E += amt; s.drunk += amt; s.sip = i;
            if (wasSip !== i) ev.push(`sip:${i}`);
            if (fl.n <= 1e-6) { fl.n = 0; fl.wait = f.refill; ev.push(`empty:${i}`); }
          }
        });
      }
    }
    // 花蜜被吸光之後，過一段時間會補滿
    s.flowers.forEach((fl, i) => { if (fl.n === 0 && fl.wait > 0) { fl.wait -= tdt; if (fl.wait <= 0) { fl.wait = 0; fl.n = lv.flowers[i].cap; ev.push(`refill:${i}`); } } });
    stepRival(s, lv, dt, tdt, ev);
    if (s.E <= 0) { s.E = 0; s.result = 'starve'; ev.push('end'); return ev; }
    if (!lv.night) {
      if (s.E >= lv.goal) { s.result = 'ok'; ev.push('end'); }
      else if (s.t >= lv.day) { s.result = 'time'; ev.push('end'); }
    } else if (s.t >= lv.day) {
      s.eNight = s.E;
      if (!s.perched) { s.result = 'dark'; ev.push('end'); }
      else { s.phase = 'night'; s.nightT = 0; ev.push('night'); }
    }
    return ev;
  }
  /** 來搶地盤的蜂鳥：飛去花蜜最多的花吸光；你飛過去碰到牠，牠就逃走，過一會兒再回來。黃昏就回家。 */
  function stepRival(s, lv, dt, tdt, ev) {
    const r = s.rival; if (!r) return;
    const late = s.t >= lv.day - DUSK;
    r.sip = false;
    if (!r.on) {
      r.timer -= tdt;
      if (r.timer <= 0 && !late) { r.on = true; r.flee = false; r.x = 330; r.y = -130; r.target = -1; ev.push('rival'); }
      return;
    }
    if (r.flee || late) {
      if (!r.flee) r.flee = true;
      r.x += 360 * dt; r.y -= 120 * dt;
      if (r.x > 360) { r.on = false; r.flee = false; r.timer = lv.rival.back; }
      return;
    }
    if (r.target < 0 || s.flowers[r.target].n <= 0) {
      let best = -1, bn = 0;
      s.flowers.forEach((fl, i) => { const score = fl.n - (i === s.sip ? 100 : 0); if (fl.n > 0 && (best < 0 || score > bn)) { best = i; bn = score; } });
      r.target = best;
    }
    let gx = RIVAL_HOME.x + 20 * Math.sin(s.t * 2), gy = RIVAL_HOME.y + 10 * Math.sin(s.t * 3.1);
    if (r.target >= 0) { const f = lv.flowers[r.target]; gx = f.x + f.dir * 2; gy = f.y; }
    const dx = gx - r.x, dy = gy - r.y, d = hyp(dx, dy), mv = RIVAL_SPEED * dt;
    if (d > mv) { r.x += (dx / d) * mv; r.y += (dy / d) * mv; } else { r.x = gx; r.y = gy; }
    if (r.target >= 0 && d < 6) {
      const fl = s.flowers[r.target], amt = Math.min(fl.n, RIVAL_DRINK * dt);
      fl.n -= amt; s.stolen += amt; r.sip = true;
      if (fl.n <= 1e-6) { fl.n = 0; fl.wait = lv.flowers[r.target].refill; ev.push(`stolen:${r.target}`); r.target = -1; }
    }
    if (!s.perched && !s.torpor && hyp(s.x - r.x, s.y - r.y) < CHASE_R) { r.flee = true; s.chases++; ev.push('chase'); }
  }
  /** 星星：沒有夜晚的關看剩下幾成的時間；有夜晚的關看天黑時比月亮線多存了多少。 */
  function stars(s, lv) {
    if (s.result !== 'ok') return 0;
    if (!lv.night) { const k = (lv.day - s.t) / lv.day; return k >= 0.4 ? 3 : k >= 0.15 ? 2 : 1; }
    const spare = (s.eNight ?? 0) - lv.line;
    return spare >= 25 ? 3 : spare >= 10 ? 2 : 1;
  }
  /** 下一朵補好的花還要等幾秒（沒有在等的就是 Infinity）。 */
  const nextRefill = (s) => Math.min(Infinity, ...s.flowers.filter((f) => f.n === 0).map((f) => f.wait));

  /** 隊長示範：天黑前存夠就回樹枝蟄伏；有對手就趕走；挑「划算」的花（花蜜多、距離近），逆風的時候往風吹來的方向多擺一點；沒花可吃就去樹枝休息。 */
  function autopilot(s, lv, o = {}) {
    const comp = o.comp ?? 1, speed = 200;
    const out = { tx: s.x, ty: s.y, torpor: false };
    if (s.phase !== 'day' || s.torpor) return out;
    const toNight = lv.day - s.t, travel = hyp(s.x - PERCH.x, s.y - PERCH.y) / speed + 0.8;
    if (lv.night && toNight <= DUSK && (s.E >= lv.line + 12 || toNight < travel + 1.2)) {
      return { tx: PERCH.x, ty: PERCH.y, torpor: canTorpor(s, lv) };
    }
    const r = s.rival;
    if (r && r.on && !r.flee && s.E > 12 && hyp(r.x - s.x, r.y - s.y) < (o.chaseR ?? 260)) return { tx: r.x, ty: r.y, torpor: false };
    const shift = (comp * s.wind) / (K + ASSIST);
    let best = -1, bv = 0;
    if (s.sip >= 0 && s.flowers[s.sip].n > 0) best = s.sip;
    else lv.flowers.forEach((f, i) => {
      const n = s.flowers[i].n; if (n < 2) return;
      const gain = Math.min(n, EMAX - s.E), v = gain / (hyp(f.x - s.x, f.y - s.y) / speed + 0.4 + gain / DRINK);
      if (v > bv) { bv = v; best = i; }
    });
    if (best >= 0 && s.E < EMAX - 3) { const f = lv.flowers[best]; return { tx: f.x - shift, ty: f.y, torpor: false }; }
    const wait = nextRefill(s), back = hyp(s.x - PERCH.x, s.y - PERCH.y) / speed;
    if (s.E >= EMAX - 3 || wait > back * 2 + 1.5) return { tx: PERCH.x, ty: PERCH.y, torpor: false };
    const i = s.flowers.findIndex((f) => f.n === 0 && f.wait === wait), f = lv.flowers[i];
    return { tx: f.x - shift - f.dir * 24, ty: f.y, torpor: false };
  }
  /** 「沒經驗的小朋友」：反應慢半拍、手指會抖、不太會逆風擺位置、有時挑錯花、不會想到去樹枝休息、黃昏晚一點才發現。rand 是 0～1 的亂數函式。 */
  function makeKid(rand) {
    let tgt = null, wait = 0, jx = 0, jy = 0, duskSeen = Infinity, pick = -1, pickT = 0, perchT = 0;
    return (s, lv) => {
      const out = { tx: s.x, ty: s.y, torpor: false };
      if (s.phase !== 'day' || s.torpor) return out;
      jx = clamp(jx + (rand() - 0.5) * 6, -9, 9); jy = clamp(jy + (rand() - 0.5) * 6, -9, 9);
      if (lv.night && s.t >= lv.day - DUSK && duskSeen === Infinity) { const u = rand(); duskSeen = s.t + 0.6 + u * u * 8; }
      if (s.perched) perchT += 1 / 60; else perchT = 0;
      wait -= 1 / 60;
      if (wait <= 0 || !tgt) {
        wait = 0.3 + rand() * 0.35;
        if (s.t >= duskSeen) tgt = { tx: PERCH.x, ty: PERCH.y };
        else {
          const a = autopilot(s, lv, { comp: 0.35, chaseR: 150 });
          // 有時候會挑一朵別的花（甚至是空的），或是沒想到要休息就在空中等
          if (s.sip < 0 && rand() < 0.08) { pick = Math.floor(rand() * lv.flowers.length); pickT = 1.2 + rand() * 1.5; }
          if (pickT > 0 && s.sip < 0) { pickT -= wait; const f = lv.flowers[pick]; tgt = { tx: f.x, ty: f.y }; }
          else if (a.tx === PERCH.x && a.ty === PERCH.y && !(lv.night && s.t >= lv.day - DUSK) && rand() < 0.6) tgt = { tx: s.x + (rand() - 0.5) * 30, ty: s.y + (rand() - 0.5) * 30 };
          else tgt = { tx: a.tx, ty: a.ty };
        }
      }
      const onPerch = tgt.tx === PERCH.x && tgt.ty === PERCH.y;
      return { tx: tgt.tx + (onPerch ? 0 : jx), ty: tgt.ty + (onPerch ? 0 : jy), torpor: s.perched && perchT > 0.5 + rand() * 0.1 && canTorpor(s, lv) };
    };
  }
  /** 從頭到尾跑一次：policy(s, lv) 回傳 {tx, ty, torpor}。回傳結果（ok 或失敗原因）和最後的狀態。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i), s = start(i);
    for (let k = 0; k < 60 * 200 && !s.result; k++) step(s, policy(s, lv), dt, lv);
    return { result: s.result || 'timeout', s, stars: stars(s, lv) };
  }

  // ---------- 看見看不見的顏色 ----------
  // 每一盞小燈管的顏色寫成「人看得到的那一種」＋「有沒有紫外線」。人的眼睛看不到紫外線，所以 uv 只有蜂鳥看得出來。
  const LIGHTS = {
    off: { base: 'off', uv: false }, uv: { base: 'off', uv: true },
    green: { base: 'green', uv: false }, uvgreen: { base: 'green', uv: true },
    red: { base: 'red', uv: false }, uvred: { base: 'red', uv: true },
    yellow: { base: 'yellow', uv: false }, uvyellow: { base: 'yellow', uv: true },
  };
  /** 人看起來一不一樣（只比可見光）。 */
  const humanSame = (a, b) => LIGHTS[a].base === LIGHTS[b].base;
  /** 蜂鳥看起來一不一樣（可見光加上紫外線）。 */
  const birdSame = (a, b) => LIGHTS[a].base === LIGHTS[b].base && LIGHTS[a].uv === LIGHTS[b].uv;
  /** 非光譜色：蜂鳥眼睛裡，光譜上不相鄰的兩種感光細胞一起被刺激（紫外線＋綠、紫外線＋紅、紫外線＋黃，還有紫色＝紅＋藍）。 */
  const nonspectral = (k) => LIGHTS[k].uv && LIGHTS[k].base !== 'off';
  const ROUNDS = [
    { id: 'uv', target: 'uv', items: ['uv', 'off', 'uv', 'off', 'off', 'uv', 'off', 'off'], time: 24, swap: false },
    { id: 'uvgreen', target: 'uvgreen', items: ['green', 'uvgreen', 'green', 'green', 'uvgreen', 'green', 'uvgreen', 'green', 'green'], time: 22, swap: false },
    { id: 'mix', target: 'uvred', items: ['red', 'uvred', 'uv', 'red', 'uvyellow', 'uvred', 'yellow', 'red', 'uvred', 'uv'], time: 26, swap: true },
  ];
  const PENALTY = 3;   // 選到白開水：扣 3 秒
  const round = (i) => { const r = ROUNDS[i]; if (!r) throw new RangeError('round'); return r; };
  const targets = (i) => round(i).items.reduce((n, k) => n + (k === round(i).target ? 1 : 0), 0);
  /** 選了第 j 盞：sugar（糖水）或 water（白開水）。 */
  const pick = (i, kind) => (kind === round(i).target ? 'sugar' : 'water');

  // ---------- 紀錄卡 ----------
  const RECORDS = ['hungry', 'refill', 'torpor', 'dive', 'andes', 'uv'];

  const api = { K, C, AMAX, VMAX, R, VSIP, ASSIST, DRINK, EMAX, DRAIN_FLY, DRAIN_PERCH, DRAIN_TORPOR, PERCH, PERCH_R, LEAVE_R, DUSK, NIGHT_LEN, TORPOR_FAST, CHASE_R, RIVAL_SPEED, RIVAL_DRINK, X0, X1, Y0, Y1, LEVELS, level, windAt, start, canTorpor, isDusk, step, stars, nextRefill, autopilot, makeKid, simulate, LIGHTS, humanSame, birdSame, nonspectral, ROUNDS, PENALTY, round, targets, pick, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HoverbirdModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
