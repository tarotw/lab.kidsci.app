'use strict';
// 曬太陽的蜥蜴：在太陽、石頭、樹叢和洞之間走來走去，讓體溫留在「活動範圍」才抓得到蟲、跑得快；
// 太熱會熱昏、躲太慢會被老鷹撲。再到家族大點名，把動物放到爬行動物家族樹上。
// 純函式，可以用 node 測，畫面在 reptilesun.js。
(function (root) {
  // ---------- 體溫（遊戲的設定，單位是 °C，但數字是遊戲調過的） ----------
  const T_LO = 30;          // 活動範圍的下限：低於這個溫度，動作太慢，抓不到蟲
  const T_HI = 41;          // 活動範圍的上限：再上去是紅色（太熱）
  const T_MAX = 45;         // 熱昏
  const VMAX = 3;           // 最快每秒跑 3 格
  const K = 0.2;            // 體溫每秒往「那個地方的溫度」靠近 20%（越小的動物越快）
  const K_BURROW = 0.25;
  const CATCH_R = 0.55;     // 碰到蟲的距離
  const BUG_WATER = 18;     // 吃一隻蟲補的水
  const DIG_TIME = 2.2;     // 挖洞下蛋要按住幾秒
  const SCENT_TIME = 3.5;   // 吐一次舌頭，氣味路線看得到幾秒
  const MOUSE_X = 10;       // 同樣大小的老鼠大約要吃 10 倍（研究的數字大約 5–20 倍，遊戲取 10）
  // 水分：每秒少多少（鱗片讓水分慢慢少）；青蛙的濕皮膚少得快很多（遊戲設定 8 倍，只是比較用）
  const WATER = { sun: 1.5, rock: 1.5, bush: 0.6, burrow: 0.15 };
  const FROG_X = 8;

  /** 跑多快（0–1）：太冷跑不動，在活動範圍最快，太熱又變慢。 */
  function perf(tb) {
    if (tb <= 14) return 0.2;
    if (tb < T_LO) return 0.2 + 0.8 * Math.pow((tb - 14) / (T_LO - 14), 1.4);
    if (tb <= T_HI) return 1;
    return Math.max(0.35, 1 - (tb - T_HI) * 0.14);
  }
  const active = (tb) => tb >= T_LO && tb < T_MAX;

  // ---------- 關卡 ----------
  // terrain：[種類, x0, x1]；沒寫到的地方是曬得到太陽的沙地（sun）。
  // temp：這一關各個地方的溫度 [開始, 結束]；arc：一整天（早上冷、中午熱、傍晚又變冷）。
  function dayTerrain(W, start) {
    // 中間是過夜的洞，往左右兩邊對稱：曬太陽的石頭、樹叢、洞輪流出現
    const t = [['burrow', start - 1, start + 1]];
    const cyc = ['rock', 'bush', 'rock', 'burrow', 'bush', 'rock', 'bush'];
    for (let k = 0; ; k++) {
      const d = 4.8 + k * 6.2; if (start + d > W - 1.5) break;
      const ty = cyc[k % cyc.length], w = ty === 'burrow' ? 1.2 : ty === 'rock' ? 1.8 : 2.4;
      for (const c of [start - d, start + d]) t.push([ty, c - w / 2, c + w / 2]);
    }
    return t;
  }
  const LEVELS = [
    { id: 'dawn', h: [7, 9.5], dur: 45, bugs: 3, W: 26, x0: 1.6, tb0: 16, par: 34,
      temp: { air: [14, 24], sun: [22, 33], burrow: [20, 21] }, rockAdd: 10,
      terrain: [['burrow', 0.6, 2.6], ['rock', 3.6, 6], ['bush', 9.5, 11.5], ['rock', 13.5, 15.5], ['bush', 18, 20], ['rock', 22, 24.2]] },
    { id: 'noon', h: [11.5, 13.5], dur: 50, bugs: 4, W: 26, x0: 4.7, tb0: 35, par: 30,
      temp: { air: [30, 32], sun: [52, 54], burrow: [25, 25] },
      terrain: [['burrow', 0.6, 2.4], ['bush', 3.5, 6], ['bush', 9.8, 12.3], ['rock', 15, 16.5], ['bush', 19, 21.5], ['burrow', 24, 25.6]] },
    { id: 'hawk', h: [8.5, 12], dur: 55, bugs: 4, W: 28, x0: 1.5, tb0: 20, par: 36, hawk: [9, 21, 33, 45], warn: 3,
      temp: { air: [21, 32], sun: [37, 50], burrow: [22, 24] },
      terrain: [['burrow', 0.6, 2.4], ['rock', 4, 6], ['bush', 8, 10], ['burrow', 12.5, 13.6], ['rock', 15.5, 17.5], ['bush', 19.5, 21.5], ['rock', 23.5, 25], ['bush', 26, 27.6]] },
    { id: 'egg', h: [10.5, 14], dur: 60, bugs: 4, W: 30, x0: 3.2, tb0: 33, par: 32, hawk: [8, 20, 32, 44, 55], warn: 2.6, water: 70, nest: true,
      temp: { air: [29, 32], sun: [48, 53], burrow: [25, 26] },
      terrain: [['bush', 2, 4.5], ['burrow', 7, 8.2], ['bush', 11, 13.5], ['rock', 15.5, 17], ['bush', 19, 21.5], ['burrow', 24, 25.2], ['bush', 27, 29.4]] },
    { id: 'mate', h: [6.5, 18], dur: 85, bugs: 0, W: 100, x0: 50, tb0: 14, par: 60, hawk: [10, 22, 34, 46, 58, 70, 80], warn: 2.6, water: 80, partner: 42,
      temp: { air: [12, 27, 'arc'], sun: [24, 46, 'arc'], burrow: [18, 20] },
      terrain: dayTerrain(100, 50) },
  ];
  const level = (i) => LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i))];
  const PAR = LEVELS.map((l) => l.par);
  const SHELTER = { bush: true, burrow: true };

  function segAt(lv, x) {
    const L = level(lv);
    for (const [ty, a, b] of L.terrain) if (x >= a && x <= b) return ty;
    return 'sun';
  }
  /** 這一關在進度 p（0–1）時，各個地方的溫度。 */
  function temps(lv, p) {
    const L = level(lv), q = Math.max(0, Math.min(1, p));
    const v = (pair) => (pair[2] === 'arc' ? pair[0] + (pair[1] - pair[0]) * Math.sin(Math.PI * q) : pair[0] + (pair[1] - pair[0]) * q);
    const air = v(L.temp.air), sun = v(L.temp.sun);
    return { sun, rock: sun + (L.rockAdd ?? 5), bush: air, burrow: v(L.temp.burrow) };
  }
  const tempAt = (lv, x, p) => temps(lv, p)[segAt(lv, x)];
  const hourAt = (lv, t) => { const L = level(lv); return L.h[0] + (L.h[1] - L.h[0]) * Math.min(1, t / L.dur); };

  // ---------- 亂數（可以重現） ----------
  function rand(s) { s.seed = (s.seed + 0x6D2B79F5) >>> 0; let r = s.seed; r = Math.imul(r ^ (r >>> 15), r | 1); r ^= r + Math.imul(r ^ (r >>> 7), r | 61); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }

  function start(lv, opt = {}) {
    const L = level(lv);
    const s = {
      lv, t: 0, x: L.x0, face: 1, tb: L.tb0, maxTb: L.tb0, moving: false, vx: 0,
      bugs: [], eaten: 0, spawnT: 0.6, water: L.water ? 100 : null, frog: 100,
      hawk: { phase: 'none', t: 0, x: 0 }, hawkI: 0, hides: 0,
      dig: 0, eggs: false, scent: 0, sniffs: 0, partnerX: null, met: false,
      escapes: 0, res: null, ev: [], seed: (opt.seed ?? 12345 + lv * 977) >>> 0, ai: {},
    };
    if (L.partner) { const side = opt.side ?? (rand(s) < 0.5 ? -1 : 1); s.partnerX = L.x0 + side * L.partner; }
    return s;
  }

  function spawnBug(s, L) {
    for (let k = 0; k < 40; k++) {
      let x;
      if (L.partner) x = s.x + (rand(s) < 0.5 ? -1 : 1) * (3 + rand(s) * 6);
      else x = 1 + rand(s) * (L.W - 2);
      if (x < 0.8 || x > L.W - 0.8) continue;
      const ty = segAt(s.lv, x);
      if (ty === 'burrow') continue;
      if (Math.abs(x - s.x) < 2.6) continue;
      if (s.bugs.some((b) => Math.abs(b.x - x) < 1.5)) continue;
      // 中午的關卡：蟲不會在離陰影太遠的地方（不然一定會熱昏）
      if (L.id === 'noon' || L.id === 'egg') { let near = false; for (const [t2, a, b] of L.terrain) if (t2 === 'bush' && x > a - 3.6 && x < b + 3.6) near = true; if (!near) continue; }
      s.bugs.push({ x, hop: 1.5 + rand(s) * 2, cd: 0, id: Math.floor(rand(s) * 1e9) });
      return true;
    }
    return false;
  }

  /** 一步。inp：{ dir: -1 | 0 | 1, dig, tongue }。回傳新的狀態（不改舊的）；s.ev 是這一步發生的事。 */
  function step(s0, inp, dt, lv) {
    const L = level(lv);
    const s = { ...s0, ev: [], bugs: s0.bugs.map((b) => ({ ...b })), hawk: { ...s0.hawk }, ai: s0.ai };
    if (s.res) return s;
    s.t += dt;
    const p = s.t / L.dur, ty0 = segAt(lv, s.x), T = temps(lv, p);
    // 走路：太冷太熱都跑得慢；挖洞的時候不能走
    const digging = !!(inp.dig && L.nest && s.eaten >= L.bugs && !s.eggs);
    const dir = digging ? 0 : (inp.dir || 0);
    s.vx = dir * VMAX * perf(s.tb);
    s.moving = dir !== 0;
    if (dir) s.face = dir;
    s.x = Math.max(0.5, Math.min(L.W - 0.5, s.x + s.vx * dt));
    const ty = segAt(lv, s.x);
    if (ty !== ty0) s.ev.push({ k: 'seg', ty });
    // 體溫：往這個地方的溫度靠近
    const te = T[ty], k = ty === 'burrow' ? K_BURROW : K;
    s.tb += (te - s.tb) * (1 - Math.exp(-k * dt));
    s.maxTb = Math.max(s.maxTb, s.tb);
    if (s.tb >= T_MAX) { s.res = 'hot'; s.ev.push({ k: 'hot' }); return s; }
    // 水分（鱗片讓水慢慢少）
    if (s.water !== null) {
      s.water -= WATER[ty] * (L.id === 'mate' ? 0.75 : 1) * dt;
      s.frog = Math.max(0, s.frog - WATER[ty] * FROG_X * dt);
      if (s.water <= 0) { s.water = 0; s.res = 'dry'; s.ev.push({ k: 'dry' }); return s; }
    }
    // 蟲：出現、跳來跳去、被抓到或逃走
    if (L.bugs > 0 || L.partner) {
      const want = L.partner ? 3 : 2;
      s.spawnT -= dt;
      if (s.bugs.length < want && s.spawnT <= 0 && (s.eaten < L.bugs || L.partner)) { if (spawnBug(s, L)) s.ev.push({ k: 'spawn' }); s.spawnT = 1.1; }
      for (let i = s.bugs.length - 1; i >= 0; i--) {
        const b = s.bugs[i];
        b.cd = Math.max(0, b.cd - dt); b.hop -= dt;
        if (b.hop <= 0) {
          let nx = b.x + (rand(s) < 0.5 ? -1 : 1) * (0.4 + rand(s) * 0.5);
          if (segAt(lv, nx) === 'burrow' || nx < 0.8 || nx > L.W - 0.8) nx = b.x;
          b.x = nx; b.hop = 1.6 + rand(s) * 2.4; s.ev.push({ k: 'hop', id: b.id });
        }
        if (Math.abs(b.x - s.x) < CATCH_R && b.cd <= 0) {
          if (active(s.tb)) {
            s.bugs.splice(i, 1); s.eaten++; if (s.water !== null) s.water = Math.min(100, s.water + BUG_WATER);
            s.ev.push({ k: 'catch', x: b.x }); s.spawnT = Math.max(s.spawnT, 1.2);
          } else {
            // 太冷，動作太慢：蟲跳走了
            const away = b.x >= s.x ? 1 : -1;
            let nx = b.x + away * (2.2 + rand(s) * 1.2);
            if (nx < 0.8 || nx > L.W - 0.8 || segAt(lv, nx) === 'burrow') nx = b.x - away * (2.6 + rand(s));
            nx = Math.max(0.8, Math.min(L.W - 0.8, nx));
            b.x = nx; b.cd = 0.9; s.escapes++;
            s.ev.push({ k: 'escape', x: b.x });
          }
        }
      }
    }
    // 老鷹：先看到影子（警告），幾秒後撲下來；在樹叢下或洞裡就安全
    if (L.hawk) {
      const h = s.hawk;
      if (h.phase === 'none' && s.hawkI < L.hawk.length && s.t >= L.hawk[s.hawkI]) { h.phase = 'warn'; h.t = 0; h.x = s.x + (rand(s) < 0.5 ? -6 : 6); s.hawkI++; s.ev.push({ k: 'warn' }); }
      else if (h.phase === 'warn') {
        h.t += dt; h.x += (s.x - h.x) * Math.min(1, dt * 2.2);
        if (h.t >= L.warn) {
          if (SHELTER[ty]) { h.phase = 'leave'; h.t = 0; s.hides++; s.ev.push({ k: 'miss' }); }
          else { h.phase = 'strike'; h.x = s.x; s.res = 'hawk'; s.ev.push({ k: 'hawk' }); return s; }
        }
      } else if (h.phase === 'leave') { h.t += dt; h.x += dt * 9; if (h.t > 1.6) h.phase = 'none'; }
    }
    // 下蛋：吃飽了，在樹叢下（溫溫、有一點濕的沙子）按住挖洞
    if (L.nest && s.eaten >= L.bugs && !s.eggs && inp.dig) {
      if (ty === 'bush') { s.dig = Math.min(1, s.dig + dt / DIG_TIME); if (s.dig >= 1) { s.eggs = true; s.ev.push({ k: 'eggs' }); } }
      else s.ev.push({ k: 'badnest', ty });
    }
    // 吐舌頭聞味道：看得到伴侶留下的氣味路線
    if (inp.tongue) { s.scent = SCENT_TIME; s.sniffs++; s.ev.push({ k: 'scent' }); }
    s.scent = Math.max(0, s.scent - dt);
    if (L.partner && Math.abs(s.x - s.partnerX) < 0.9) { s.met = true; s.res = 'top'; s.ev.push({ k: 'meet' }); return s; }
    // 過關
    if (!L.partner && s.eaten >= L.bugs && (!L.nest || s.eggs)) { s.res = 'top'; s.ev.push({ k: 'clear' }); return s; }
    if (s.t >= L.dur) { s.res = 'night'; s.ev.push({ k: 'night' }); }
    return s;
  }

  /** 星星：完成 1 顆；在標準時間內 1 顆；體溫一直沒有超過 42 °C（沒進紅色）1 顆。 */
  function stars(s, lv) {
    if (s.res !== 'top') return 0;
    return 1 + (s.t <= PAR[lv] ? 1 : 0) + (s.maxTb < 42 ? 1 : 0);
  }

  // ---------- 隊長示範（也拿來測試每一關都過得了） ----------
  function nearest(lv, x, types) {
    const L = level(lv); let best = null, bd = 1e9;
    for (const [ty, a, b] of L.terrain) {
      if (!types.includes(ty)) continue;
      const c = (a + b) / 2, d = Math.abs(c - x);
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }
  function autopilot(s, lv) {
    const L = level(lv), ai = s.ai, ty = segAt(lv, s.x), T = temps(lv, s.t / L.dur);
    const go = (tx, tol = 0.25) => (tx === null || Math.abs(tx - s.x) < tol ? 0 : tx > s.x ? 1 : -1);
    const out = { dir: 0, dig: false, tongue: false };
    // 老鷹的影子：快躲
    if (s.hawk.phase === 'warn') { if (SHELTER[ty]) return out; out.dir = go(nearest(lv, s.x, ['bush', 'burrow']), 0.1); return out; }
    // 太熱：去陰影；太冷：去曬石頭
    if (s.tb > 40.3) ai.cool = true; else if (s.tb < Math.min(35.5, T.bush + 2.5)) ai.cool = false;
    if (s.tb < T_LO + 0.6) ai.warm = true; else if (s.tb > 35 || (ai.warm && T[ty] < 33 && s.tb > T_LO + 1.5)) ai.warm = false;
    if (ai.cool) { out.dir = go(nearest(lv, s.x, ['bush']), 0.5); return out; }
    if (ai.warm) { const r = nearest(lv, s.x, ['rock']), sp = T.sun > 34 ? s.x + (ty === 'sun' ? 0 : 1) : null; const tx = r !== null && Math.abs(r - s.x) < 9 ? r : sp; if (ty === 'rock' || (ty === 'sun' && T.sun > 34)) return out; out.dir = go(tx, 0.3); return out; }
    if (L.nest && s.eaten >= L.bugs) { if (ty === 'bush') { out.dig = true; return out; } out.dir = go(nearest(lv, s.x, ['bush'])); return out; }
    if (L.partner) {
      if (!s.sniffs || (s.scent <= 0 && s.sniffs < 3 && Math.abs(s.partnerX - s.x) > 20 && (ai.lastSniff ?? 0) + 14 < s.t)) { out.tongue = true; ai.lastSniff = s.t; return out; }
      const dirP = s.partnerX > s.x ? 1 : -1;
      const near = s.bugs.filter((b) => (b.x - s.x) * dirP > -0.5 && Math.abs(b.x - s.x) < 3.5 && s.water < 75);
      if (near.length) { out.dir = go(near[0].x, 0.05); return out; }
      out.dir = dirP; return out;
    }
    if (s.bugs.length) {
      let b = s.bugs[0]; for (const c of s.bugs) if (Math.abs(c.x - s.x) < Math.abs(b.x - s.x)) b = c;
      out.dir = go(b.x, 0.05); return out;
    }
    return out;
  }

  // ---------- 家族大點名 ----------
  // 葉子：lizard 蜥蜴、snake 蛇、tuatara 楔齒蜥、turtle 龜鱉、croc 鱷魚、bird 鳥、amph 不是爬行動物（兩生類）
  const BRANCHES = ['tuatara', 'lizard', 'snake', 'turtle', 'croc', 'bird', 'amph'];
  const CARDS = [
    { id: 'gecko', a: 'lizard' }, { id: 'rattle', a: 'snake' }, { id: 'seaturtle', a: 'turtle' }, { id: 'nile', a: 'croc' },
    { id: 'chameleon', a: 'lizard' }, { id: 'frog', a: 'amph' }, { id: 'python', a: 'snake' }, { id: 'tortoise', a: 'turtle' },
    { id: 'glass', a: 'lizard', trick: true }, { id: 'tuatara', a: 'tuatara', trick: true }, { id: 'newt', a: 'amph', trick: true }, { id: 'sparrow', a: 'bird', trick: true },
  ];
  const isRight = (cardId, branch) => { const c = CARDS.find((q) => q.id === cardId); return !!c && c.a === branch; };

  const RECORDS = [{ id: 'hylo' }, { id: 'tail' }, { id: 'pit' }, { id: 'croc' }, { id: 'pair' }, { id: 'tuatara' }];

  const api = { T_LO, T_HI, T_MAX, VMAX, K, MOUSE_X, FROG_X, WATER, BUG_WATER, DIG_TIME, SCENT_TIME, LEVELS, PAR, SHELTER, perf, active, level, segAt, temps, tempAt, hourAt, start, step, stars, autopilot, nearest, BRANCHES, CARDS, isRight, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ReptileSunModel = api;
})(typeof self !== 'undefined' ? self : this);
