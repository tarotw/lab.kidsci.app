'use strict';
// 珊瑚礁守護隊的規則和數字：在對的地方種珊瑚、派釉彩蠟膜蝦翻倒棘冠海星、撐過海洋熱浪（珊瑚礁守護隊），
// 再當一次藍指海星：把胃吐出來吃飯、斷臂逃走、一隻手臂長成新海星（海星的超能力）。純函式＋可以用 node 跑的模擬，畫面在 reefguard.js。
(function (root) {
  // ---------- 珊瑚礁守護隊 ----------
  // 單位是「遊戲格」和秒；「大小」0～1 是一叢珊瑚長到多大。數字都是遊戲的設定，只保留真的道理：
  // 共生藻要曬得到太陽（太深、太濁就長不起來）、桌形和鹿角長得快但比較脆弱、腦珊瑚長得慢但堅固又比較耐熱。
  const SURFACE = -200;
  /** 十個種珊瑚的位置：左邊靠近河口（水濁），中間是清澈的淺海，右邊是往下掉的深坡（太暗）。light 陽光、clear 水有多清。 */
  const SLOTS = [
    { x: -252, y: 56, light: 1, clear: 0.25, tag: 'murky' },
    { x: -196, y: 40, light: 1, clear: 0.55, tag: 'murky' },
    { x: -140, y: 22, light: 1, clear: 1, tag: 'good' },
    { x: -84, y: 8, light: 1, clear: 1, tag: 'good' },
    { x: -28, y: 0, light: 1, clear: 1, tag: 'good' },
    { x: 28, y: 4, light: 1, clear: 1, tag: 'good' },
    { x: 84, y: 16, light: 1, clear: 1, tag: 'good' },
    { x: 140, y: 40, light: 0.82, clear: 1, tag: 'good' },
    { x: 196, y: 104, light: 0.42, clear: 1, tag: 'deep' },
    { x: 252, y: 176, light: 0.14, clear: 1, tag: 'deep' },
  ];
  const FLOOR = [[-330, 62], ...SLOTS.map((s) => [s.x, s.y]), [330, 214]];
  function floorY(x) {
    if (x <= FLOOR[0][0]) return FLOOR[0][1];
    for (let i = 1; i < FLOOR.length; i++) { const [x1, y1] = FLOOR[i], [x0, y0] = FLOOR[i - 1]; if (x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
    return FLOOR[FLOOR.length - 1][1];
  }
  /** 珊瑚的種類。rate 每秒長多少（陽光滿分時）、tough 多堅固（越大越不怕被吃）、tol 耐熱（熱浪強度超過它就白化）、acro 軸孔珊瑚（棘冠海星最愛吃）。 */
  const TYPES = {
    table: { rate: 0.078, tough: 1, tol: 0.35, acro: true, fish: 'grouper', shade: true },
    stag: { rate: 0.088, tough: 0.55, tol: 0.25, acro: true, fish: 'damsel' },
    brain: { rate: 0.032, tough: 2.4, tol: 0.65, acro: false, fish: 'scorp' },
    super: { rate: 0.05, tough: 1, tol: 0.92, acro: false, fish: 'damsel' },
  };
  const PLANT_SIZE = 0.15, DEAD = 0.03, SHADE = 0.7, STARVE = 0.45, STARVE_RATE = 0.05;
  const COTS_SPEED = 24, COTS_EAT = 0.13;          // 棘冠海星：爬得慢，但一坐上去就一直吃
  const SHRIMP_SPEED = 150, FLIP_TIME = 1.1;       // 釉彩蠟膜蝦夫妻：游過去、合作把海星翻過來
  const BLUE_SPEED = 30, CLEAN_TIME = 1.6;         // 藍指海星：慢吞吞的清道夫，把死掉的珊瑚碎屑清乾淨
  const HEAT_HURT = 0.18, BLEACH_IN = 0.6, BLEACH_OUT = 0.3, FORECAST = 5;
  const FRAG_MAX = 4;

  const LEVELS = [
    { id: 'build', T: 24, target: 4.2, frags: 3, regen: 2.6, types: ['table', 'stag', 'brain'], preset: [], cots: [], heat: null, pairs: 1 },
    { id: 'cots', T: 32, target: 5.2, frags: 2, regen: 2.8, types: ['table', 'stag', 'brain'], preset: [[3, 'table', 0.6], [4, 'stag', 0.6], [6, 'brain', 0.5]], cots: [3, 5.5, 8, 10.5, 13, 15, 17.5, 20, 22.5, 25, 27.5], heat: null, pairs: 1 },
    { id: 'heat', T: 36, target: 4.6, frags: 2, regen: 2.8, types: ['table', 'stag', 'brain', 'super'], preset: [[2, 'stag', 0.65], [3, 'table', 0.6], [5, 'stag', 0.6], [6, 'brain', 0.45]], cots: [7, 17, 27], heat: { start: 12, end: 25, level: 0.56 }, pairs: 1 },
    { id: 'y2024', T: 40, target: 2, frags: 3, regen: 2.6, types: ['table', 'stag', 'brain', 'super'], preset: [[2, 'table', 0.6], [4, 'stag', 0.6], [5, 'brain', 0.55], [6, 'table', 0.55]], cots: [4, 6.5, 9, 11, 13, 15.5, 18, 20, 22.5, 25, 27.5, 30, 32.5, 35], heat: { start: 13, end: 28, level: 0.8 }, pairs: 2 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /** 開始一關。狀態物件會被 step 直接修改（每秒 120 次，複製太浪費）。 */
  function start(i, seed = 1) {
    const lv = level(i);
    const slots = SLOTS.map(() => ({ kind: 'empty' }));
    for (const [k, type, size] of lv.preset) slots[k] = { kind: 'coral', type, size, b: 0 };
    const shrimp = Array.from({ length: lv.pairs }, (_, k) => ({ x: -40 + k * 70, y: 70 + k * 6, target: null, flip: 0 }));
    return { lv: i, t: 0, slots, frags: lv.frags, fragT: 0, cots: [], nextCots: 0, uid: 1, queue: [], shrimp, blue: { x: 60, y: floorY(60) - 4, target: null, clean: 0, first: null }, heat: 0, done: false, result: null, events: [], stats: { plants: 0, bad: { murky: 0, deep: 0 }, lostCots: 0, lostHeat: 0, flipped: 0, maxFish: 0 }, rand: rng(seed) };
  }
  /** 這個位置現在的陽光分數：陽光 × 水清不清 × 有沒有被桌形珊瑚擋住。 */
  function sunAt(s, k) {
    const sl = SLOTS[k];
    let p = sl.light * sl.clear;
    for (const j of [k - 1, k + 1]) { const n = s.slots[j]; if (n && n.kind === 'coral' && TYPES[n.type].shade && n.size >= 0.4) p *= SHADE; }
    return p;
  }
  /** 共生藻做的養分夠不夠：陽光分數 1 長最快（1）、0.45 剛好打平（0），再暗就變負的——珊瑚會慢慢餓死。 */
  const growthAt = (s, k) => Math.max(-0.6, Math.min(1, (sunAt(s, k) - STARVE) / (1 - STARVE)));
  const reefSize = (s) => s.slots.reduce((a, c) => a + (c.kind === 'coral' ? c.size : 0), 0);
  /** 珊瑚夠大、沒有白化，魚就會搬進來；每一種珊瑚住不一樣的魚（各有各的縫隙）。 */
  function fishOf(c) { return c.kind === 'coral' && c.b < 0.5 && c.size >= 0.45 ? (c.size >= 0.85 ? 2 : 1) : 0; }
  function fish(s) {
    const by = { damsel: 0, grouper: 0, scorp: 0 };
    for (const c of s.slots) { const n = fishOf(c); if (n) by[TYPES[c.type].fish] += n; }
    return { total: by.damsel + by.grouper + by.scorp, by, kinds: Object.values(by).filter((n) => n > 0).length };
  }
  const heatInfo = (s) => { const h = level(s.lv).heat; if (!h) return null; return { ...h, soon: s.t >= h.start - FORECAST && s.t < h.start, on: s.t >= h.start && s.t < h.end, left: h.start - s.t }; };

  /** 在第 k 個位置種一棵 type 珊瑚；要有珊瑚寶寶、位置是空的。回傳 ok 或原因。 */
  function plant(s, k, type) {
    const lv = level(s.lv);
    if (s.done) return 'done';
    if (!SLOTS[k] || !lv.types.includes(type)) return 'bad';
    if (s.slots[k].kind === 'coral') return 'taken';
    if (s.slots[k].kind === 'rubble') return 'rubble';
    if (s.frags < 1) return 'nofrag';
    s.frags--; s.slots[k] = { kind: 'coral', type, size: PLANT_SIZE, b: 0 };
    s.stats.plants++;
    if (growthAt(s, k) < 0.2) s.stats.bad[SLOTS[k].tag === 'deep' ? 'deep' : 'murky']++;
    s.events.push({ type: 'plant', k, kind: type });
    return 'ok';
  }
  /** 派蝦夫妻去翻某一隻棘冠海星（排隊，一對一次翻一隻）。 */
  function sendShrimp(s, id) {
    const c = s.cots.find((o) => o.id === id);
    if (!c || c.flip || s.queue.includes(id) || s.shrimp.some((p) => p.target === id)) return false;
    s.queue.push(id); s.events.push({ type: 'send', id });
    return true;
  }
  /** 最危險、還沒有人去處理的棘冠海星：正在吃的優先，其次離珊瑚最近的。 */
  function nextThreat(s) {
    let best = null, bd = Infinity;
    for (const c of s.cots) {
      if (c.flip || s.queue.includes(c.id) || s.shrimp.some((p) => p.target === c.id)) continue;
      const d = c.eating !== null ? -1 : Math.abs(c.x - (c.goal ?? c.x));
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }
  /** 讓藍指海星先去清第 k 個位置的碎屑。 */
  function cleanFirst(s, k) { if (s.slots[k]?.kind !== 'rubble') return false; s.blue.first = k; if (s.blue.clean <= 0) s.blue.target = k; return true; }

  function pickCoral(s, c) {
    // 棘冠海星最愛吃軸孔珊瑚（桌形、鹿角）；沒有的話就吃最近的
    let best = -1, bd = Infinity;
    for (let k = 0; k < SLOTS.length; k++) {
      const sl = s.slots[k]; if (sl.kind !== 'coral') continue;
      if (s.cots.some((o) => o !== c && o.eating === k)) continue;
      const d = Math.abs(SLOTS[k].x - c.x) + (TYPES[sl.type].acro ? 0 : 160);
      if (d < bd) { bd = d; best = k; }
    }
    return best;
  }
  function kill(s, k, why) {
    s.slots[k] = { kind: 'rubble', why };
    s.events.push({ type: 'die', k, why });
  }
  /** 往前算 dt 秒。 */
  function step(s, dt) {
    if (s.done) return s;
    const lv = level(s.lv);
    s.t += dt;
    // 珊瑚寶寶慢慢補
    if (s.frags < FRAG_MAX) { s.fragT += dt; if (s.fragT >= lv.regen) { s.fragT = 0; s.frags++; s.events.push({ type: 'frag' }); } } else s.fragT = 0;
    // 熱浪
    const h = lv.heat, was = s.heat;
    s.heat = h && s.t >= h.start && s.t < h.end ? h.level : 0;
    if (!was && s.heat) s.events.push({ type: 'heat' }); else if (was && !s.heat) s.events.push({ type: 'cool' });
    // 珊瑚：長大、白化、熱死
    for (let k = 0; k < SLOTS.length; k++) {
      const c = s.slots[k]; if (c.kind !== 'coral') continue;
      const T = TYPES[c.type];
      if (s.heat > T.tol) {
        if (c.b < 1 && c.b + dt * BLEACH_IN >= 1) s.events.push({ type: 'bleach', k });
        c.b = Math.min(1, c.b + dt * BLEACH_IN);
        if (c.b >= 1) { const loss = (s.heat - T.tol) * HEAT_HURT * dt; c.size -= loss; s.stats.lostHeat += loss; }
      } else c.b = Math.max(0, c.b - dt * BLEACH_OUT);
      const g = growthAt(s, k);
      if (g < 0) { c.size += g * STARVE_RATE * dt; if (c.size <= DEAD) { kill(s, k, 'dark'); continue; } }
      else if (c.b < 0.3) c.size = Math.min(1, c.size + T.rate * g * dt);
      if (c.size <= DEAD) kill(s, k, 'heat');
    }
    // 棘冠海星：出現、爬過去、吃
    while (s.nextCots < lv.cots.length && s.t >= lv.cots[s.nextCots]) {
      // 棘冠海星白天躲在礁石縫裡，出來時已經離珊瑚不遠了
      const side = s.rand() < 0.5 ? -1 : 1, aim = pickCoral(s, { x: side * 400 });
      const base = aim >= 0 ? SLOTS[aim].x : side * 200, x = Math.max(-300, Math.min(300, base + side * (70 + s.rand() * 50)));
      s.cots.push({ id: s.uid++, x, y: floorY(x), goal: null, eating: null, flip: 0, side, born: s.t });
      s.nextCots++; s.events.push({ type: 'spawn' });
    }
    for (const c of s.cots) {
      if (c.flip) continue;
      if (c.eating !== null) {
        const sl = s.slots[c.eating];
        if (sl.kind !== 'coral') { c.eating = null; continue; }
        const loss = COTS_EAT / TYPES[sl.type].tough * dt; sl.size -= loss; s.stats.lostCots += loss;
        if (sl.size <= DEAD) { kill(s, c.eating, 'cots'); c.eating = null; }
        continue;
      }
      if (c.goal === null || s.slots[c.goal].kind !== 'coral' || s.cots.some((o) => o !== c && o.eating === c.goal)) c.goal = pickCoral(s, c);
      if (c.goal < 0) { c.goal = null; continue; }
      const gx = SLOTS[c.goal].x, d = gx - c.x;
      if (Math.abs(d) < 4) { c.eating = c.goal; s.events.push({ type: 'eat', k: c.goal }); }
      else c.x += Math.sign(d) * Math.min(Math.abs(d), COTS_SPEED * dt);
      c.y = floorY(c.x);
    }
    // 蝦夫妻
    for (const p of s.shrimp) {
      if (p.target !== null && !s.cots.some((c) => c.id === p.target)) { p.target = null; p.flip = 0; }
      if (p.target === null) { while (s.queue.length && !s.cots.some((c) => c.id === s.queue[0] && !c.flip)) s.queue.shift(); if (s.queue.length) p.target = s.queue.shift(); }
      if (p.target === null) continue;
      const c = s.cots.find((o) => o.id === p.target);
      const tx = c.x, ty = c.y - 10, dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      if (p.flip > 0 || d < 6) {
        if (!p.flip) { c.flip = 0.001; c.eating = null; s.events.push({ type: 'grab', id: c.id }); }
        p.flip += dt; c.flip = p.flip / FLIP_TIME;
        if (p.flip >= FLIP_TIME) { s.cots = s.cots.filter((o) => o !== c); p.target = null; p.flip = 0; s.stats.flipped++; s.events.push({ type: 'flip', x: c.x, y: c.y }); }
      } else { const v = Math.min(d, SHRIMP_SPEED * dt); p.x += dx / d * v; p.y += dy / d * v; }
    }
    // 藍指海星
    const b = s.blue;
    if (b.target !== null && s.slots[b.target].kind !== 'rubble') { b.target = null; b.clean = 0; }
    if (b.target === null) {
      if (b.first !== null && s.slots[b.first].kind === 'rubble') b.target = b.first;
      else { let bd = Infinity; for (let k = 0; k < SLOTS.length; k++) if (s.slots[k].kind === 'rubble') { const d = Math.abs(SLOTS[k].x - b.x); if (d < bd) { bd = d; b.target = k; } } }
      b.first = null;
    }
    if (b.target !== null) {
      const gx = SLOTS[b.target].x, d = gx - b.x;
      if (Math.abs(d) < 3) { b.clean += dt; if (b.clean >= CLEAN_TIME) { s.slots[b.target] = { kind: 'empty' }; s.events.push({ type: 'clean', k: b.target }); b.target = null; b.clean = 0; } }
      else b.x += Math.sign(d) * Math.min(Math.abs(d), BLUE_SPEED * dt);
      b.y = floorY(b.x) - 4;
    }
    const f = fish(s).total; if (f > s.stats.maxFish) s.stats.maxFish = f;
    if (s.t >= lv.T) finish(s);
    return s;
  }
  /** 一年結束：礁夠大就過關。星星：過關 1 顆、礁比目標大很多再 1 顆、三種魚都住進來再 1 顆。 */
  function finish(s) {
    const lv = level(s.lv), size = reefSize(s), fi = fish(s);
    s.done = true;
    const win = size >= lv.target - 1e-9;
    const stars = win ? 1 + (size >= lv.target * 1.3 ? 1 : 0) + (fi.kinds >= 3 ? 1 : 0) : 0;
    s.result = { win, stars, size, fish: fi.total, kinds: fi.kinds, why: win ? 'ok' : failReason(s) };
    s.events.push({ type: 'end', win });
    return s.result;
  }
  /** 沒過關的原因：種錯地方（太濁、太深）、被吃掉、熱死、什麼都沒種、種得太少太慢。 */
  function failReason(s) {
    const st = s.stats, bad = st.bad.murky + st.bad.deep;
    if (st.plants === 0 && !level(s.lv).preset.length) return 'idle';
    // 每種錯一棵，大約少了半叢珊瑚；和被吃掉、熱死的量比一比，最大的就是主要原因
    const dark = bad * 0.5, top = Math.max(dark, st.lostHeat, st.lostCots);
    if (top > 0.4) return top === dark ? (st.bad.deep > st.bad.murky ? 'deep' : 'murky') : top === st.lostHeat ? 'heat' : 'cots';
    if (st.plants === 0) return 'idle';
    return 'small';
  }

  // ---------- 示範和模擬的玩家 ----------
  /** 照對的方法：先種在清澈的淺海、桌形不要擠在一起、熱浪快來就種超級珊瑚和腦珊瑚、海星一出現就派蝦。 */
  function autopilot(s) {
    const lv = level(s.lv), acts = [];
    for (const c of s.cots) if (!c.flip && !s.queue.includes(c.id) && !s.shrimp.some((p) => p.target === c.id)) acts.push({ send: c.id });
    if (s.frags >= 1) {
      let best = -1, bg = 0.15;
      for (let k = 0; k < SLOTS.length; k++) if (s.slots[k].kind === 'empty') { const g = growthAt(s, k) - k * 0.001; if (g > bg) { bg = g; best = k; } }
      if (best >= 0) {
        const h = lv.heat, hot = h && s.t < h.end;
        const has = (t) => s.slots.some((c) => c.kind === 'coral' && c.type === t);
        const nearTable = [best - 1, best + 1].some((j) => s.slots[j]?.kind === 'coral' && s.slots[j].type === 'table');
        let type;
        if (hot && lv.types.includes('super')) type = s.t > h.start - 9 || has('brain') ? 'super' : 'brain';
        else if (!has('brain')) type = 'brain';
        else type = nearTable || has('table') ? 'stag' : 'table';
        acts.push({ plant: best, type });
      }
    }
    return acts;
  }
  /** 「沒經驗的小朋友」：反應慢，常常種在隨便一個空位、隨便挑一種，海星看到了才慢慢去點，偶爾點歪。 */
  function kidPolicy(seed = 7) {
    const r = rng(seed); let next = 0.6 + r() * 1.5; const seen = new Map();
    return (s) => {
      const lv = level(s.lv), acts = [];
      for (const c of s.cots) if (!seen.has(c.id)) seen.set(c.id, s.t + 1.6 + r() * 2.6);
      for (const c of s.cots) if (!c.flip && seen.get(c.id) <= s.t && !s.queue.includes(c.id) && !s.shrimp.some((p) => p.target === c.id)) { if (r() < 0.12) seen.set(c.id, s.t + 1); else acts.push({ send: c.id }); }
      if (s.t >= next) {
        next = s.t + 1.2 + r() * 1.8;
        if (s.frags >= 1) {
          const empty = SLOTS.map((_, k) => k).filter((k) => s.slots[k].kind === 'empty');
          if (empty.length) {
            const good = empty.filter((k) => SLOTS[k].tag === 'good');
            const k = good.length && r() < 0.65 ? good[Math.floor(r() * good.length)] : empty[Math.floor(r() * empty.length)];
            // 隊長說「熱浪快來了，種超級珊瑚！」時，大概一半的時候會照做
            const warm = lv.heat && s.t > lv.heat.start - FORECAST && s.t < lv.heat.end && lv.types.includes('super') && r() < 0.5;
            acts.push({ plant: k, type: warm ? 'super' : lv.types[Math.floor(r() * lv.types.length)] });
          }
        }
      }
      return acts;
    };
  }
  const idlePolicy = () => [];
  /** 從頭跑一關：policy(s) 回傳動作清單。 */
  function simulate(i, policy, seed = 1, dt = 1 / 30) {
    const s = start(i, seed);
    while (!s.done) {
      for (const a of policy(s)) { if (a.plant !== undefined) plant(s, a.plant, a.type); if (a.send !== undefined) sendShrimp(s, a.send); }
      step(s, dt); s.events.length = 0;
    }
    return s.result;
  }

  // ---------- 海星的超能力 ----------
  // 任務 1：把胃吐出來，蓋在食物上，用消化液在身體外面溶解再吸回來（體外消化）。胃吐在外面時，路過的魚會咬它。
  const STAR_SPEED = 42;        // 慢吞吞，靠肚子下面的管足走路
  const EVERT_TIME = 0.6;       // 胃吐出來、蓋好要 0.6 秒，這段時間還不會消化
  const DIGEST = 0.26;          // 胃蓋好之後，每秒溶掉一塊食物的 26%
  const BITE = 0.35;            // 胃還在外面時被魚咬到，那塊食物的進度少 35%
  const FISH_EVERY = [6.5, 5.5, 4.8];  // 魚多久來一次（越後面越常來）
  const FISH_WARN = 1.6;        // 魚出現在旁邊、到嘴邊之前有 1.6 秒可以縮回胃
  const MEALS = 3;              // 吃完 3 塊碎屑就完成
  const PATCHES = [
    { id: 'd1', x: -190, y: 96, kind: 'detritus' },
    { id: 'pink', x: -30, y: 128, kind: 'coralline' },
    { id: 'd2', x: 120, y: 92, kind: 'detritus' },
    { id: 'd3', x: 214, y: 140, kind: 'detritus' },
  ];
  // 任務 2：釉彩蠟膜蝦抓住一隻手臂，要在時間內把那隻手臂「放掉」（自割）逃走。
  const GRAB_WINDOW = [3.2, 2.4, 1.8];   // 三回合，一次比一次快
  // 任務 3：斷掉的手臂靠手臂裡存的養分，慢慢長成新海星（彗星形態）。遊戲裡 10 個月縮成十幾秒。
  const COMET_MONTHS = 10, MONTH_SEC = 1.4, FOOD_DRAIN = 0.045, FISH_NIP = 0.18;
  /** 第幾個月長成什麼樣子：0 剛斷、1 傷口封起來、3 冒出小芽、6 小手臂、10 有嘴巴和中間的盤，變成新海星。 */
  function cometStage(month) { return month >= 10 ? 4 : month >= 6 ? 3 : month >= 3 ? 2 : month >= 1 ? 1 : 0; }
  /** 吃得越飽，手臂裡存的養分越多：一開始 0.45，吃一塊碎屑 +0.2，最多 1。 */
  const storeAfter = (meals) => Math.min(1, 0.45 + 0.2 * meals);

  const RECORDS = [
    { id: 'gbr', year: '大堡礁' },     // 世界最大的珊瑚礁系統，大到從太空看得到
    { id: 'cots2010', year: 2010 },    // 第四波棘冠海星大爆發，2010 年第一次發現
    { id: 'bleach2016', year: 2016 },  // 2016、2017 連續兩年大白化
    { id: 'super', year: 2026 },       // 科學家培育耐熱的珊瑚（研究還在進行中）
    { id: 'y2024', year: 2024 },       // 範圍最大的一次白化
    { id: 'comet', year: '彗星' },      // 一隻手臂長成新海星
  ];

  const api = { SURFACE, SLOTS, FLOOR, floorY, TYPES, PLANT_SIZE, DEAD, SHADE, STARVE, STARVE_RATE, COTS_SPEED, COTS_EAT, SHRIMP_SPEED, FLIP_TIME, BLUE_SPEED, CLEAN_TIME, HEAT_HURT, BLEACH_IN, BLEACH_OUT, FORECAST, FRAG_MAX, LEVELS, level, rng, start, sunAt, growthAt, reefSize, fishOf, fish, heatInfo, plant, sendShrimp, nextThreat, cleanFirst, step, finish, failReason, autopilot, kidPolicy, idlePolicy, simulate,
    STAR_SPEED, EVERT_TIME, DIGEST, BITE, FISH_EVERY, FISH_WARN, MEALS, PATCHES, GRAB_WINDOW, COMET_MONTHS, MONTH_SEC, FOOD_DRAIN, FISH_NIP, cometStage, storeAfter, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ReefguardModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
