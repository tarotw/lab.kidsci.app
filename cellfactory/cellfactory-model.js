'use strict';
// 細胞工廠大亨的規則和數字：訂單、生產線（細胞核→核糖體→內質網→高基氏體→細胞膜）、ATP 電力、粒線體、溶體回收（細胞工廠大亨），
// 還有細胞找工作（細胞職業介紹所）。純函式（會直接改傳進來的 state），可以用 node 測，畫面在 cellfactory.js。
(function (root) {
  // ---------- 細胞工廠大亨 ----------
  // 時間是遊戲秒、電力是遊戲的 ⚡ 單位，都是遊戲的設定，不是真的數字。
  const ATP_MAX = 10;
  const STEP_COST = 1;      // 生產線每做一步（抄設計圖、做蛋白質、加工、包裝、送出去）用掉 1 ⚡
  const SUGAR_ATP = 3;      // 粒線體燒一顆葡萄糖，補 3 ⚡
  const BLACKOUT = 6;       // 電力用光（不到 1 ⚡）連續 6 秒＝停電，工廠停工
  const TRASH_MAX = 5;      // 地上的垃圾（摺壞的蛋白質、壞掉的粒線體）到 5 個＝細胞塞滿垃圾
  const WRONG_MAX = 3;      // 送錯部門 3 次＝生產線亂成一團
  const SUGAR_LIFE = 11;    // 葡萄糖飄進來以後，11 秒沒用就飄走
  const SUGAR_MAX = 3;      // 畫面上最多同時 3 顆葡萄糖
  const REGROW = 5;         // 壞掉的粒線體被回收後，5 秒長出新的（粒線體會分裂）
  const AUTO_ATP = 1.2;     // 第 1 關：粒線體自己有吃的，每秒自動補 1.2 ⚡
  const WORK = { nucleus: 1.4, ribosome: 1.8, er: 1.6, golgi: 1.6, membrane: 0.9, mito: 1.0, lyso: 1.4 };
  const LINE = ['nucleus', 'ribosome', 'er', 'golgi', 'membrane'];
  const MITOS = ['m0', 'm1', 'm2'];
  const STATIONS = ['nucleus', 'ribosome', 'er', 'golgi', 'membrane', 'lyso', ...MITOS];
  // 每一種東西要送到哪一站（mito＝任何一個好好的粒線體）
  const NEXT = { rna: 'ribosome', chain: 'er', folded: 'golgi', vesicle: 'membrane', sugar: 'mito', junk: 'lyso', oldmito: 'lyso' };
  const MAKES = { nucleus: 'rna', ribosome: 'chain', er: 'folded', golgi: 'vesicle' };
  const TRASH = ['junk', 'oldmito'];
  const LEVELS = [
    { id: 'insulin', product: 'insulin', orders: [0, 12], patience: 40, atp: 10, auto: true, drain: 0, sugarEvery: 0, junkEvery: 0, recycle: 0 },
    { id: 'power', product: 'enzyme', orders: [0, 10, 20], patience: 50, atp: 10, auto: false, drain: 0.06, sugarEvery: 2.8, junkEvery: 0, recycle: 1 },
    { id: 'trash', product: 'antibody', orders: [0, 10, 20], patience: 55, atp: 9, auto: false, drain: 0.06, sugarEvery: 3, junkEvery: 6.5, recycle: 1 },
    { id: 'starve', product: 'albumin', orders: [0, 10, 20], patience: 52, atp: 8, auto: false, drain: 0.06, sugarEvery: 0, junkEvery: 5, recycle: 2.5 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 簡單的亂數產生器：同一個 seed 每次都一樣，方便測試。 */
  function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function create(i, seed = 1) {
    const lv = level(i);
    return {
      lv: i, t: 0, atp: lv.atp, items: [], jobs: [], orders: [], nextOrder: 0, nid: 1,
      mitos: MITOS.map(() => ({ ok: true, regrow: 0 })), wrong: 0, blackout: 0, shipped: 0,
      nextSugar: lv.sugarEvery ? 1.2 : Infinity, nextJunk: lv.junkEvery ? lv.junkEvery * 0.8 : Infinity, junkFlip: 0,
      result: null, minLeft: 1, events: [], rand: rng(seed), recycled: 0, fed: 0,
    };
  }
  const ev = (s, type, data = {}) => s.events.push({ type, ...data });
  const healthy = (s, m) => MITOS.includes(m) && s.mitos[MITOS.indexOf(m)].ok;
  const trashCount = (s) => s.items.filter((it) => TRASH.includes(it.kind)).length;
  const pending = (s) => s.orders.filter((o) => !o.done);
  const needsPower = (st) => LINE.includes(st);
  function addItem(s, kind, from, extra = {}) { const it = { id: s.nid++, kind, from, age: 0, ...extra }; s.items.push(it); ev(s, 'item', { item: it }); return it; }
  function addJob(s, st, kind, extra = {}) { s.jobs.push({ id: s.nid++, st, kind, t: 0, dur: WORK[MITOS.includes(st) ? 'mito' : st], started: !needsPower(st), ...extra }); }
  /** 這個東西送到 target 對不對：ok、wrong（送錯部門）、same（放回原來的地方，不算）。 */
  function judge(s, it, target) {
    if (!STATIONS.includes(target)) return 'none';
    if (target === it.from && LINE.includes(target)) return 'same';
    const want = NEXT[it.kind];
    if (want === 'mito') return healthy(s, target) ? 'ok' : 'wrong';
    if (it.kind === 'oldmito' && target === it.from) return 'same';
    return target === want ? 'ok' : 'wrong';
  }
  /** 把東西送到某一站。回傳 ok／wrong／same／none。 */
  function act(s, id, target) {
    if (s.result) return 'none';
    const it = s.items.find((x) => x.id === id); if (!it) return 'none';
    const r = judge(s, it, target);
    if (r === 'ok') {
      s.items.splice(s.items.indexOf(it), 1);
      addJob(s, target, it.kind, { slot: it.kind === 'oldmito' ? it.from : null });
      ev(s, 'drop', { item: it, st: target });
    } else if (r === 'wrong') {
      s.wrong++; ev(s, 'wrong', { item: it, st: target });
      if (s.wrong >= WRONG_MAX) end(s, 'wrong');
    }
    return r;
  }
  function end(s, r) { if (s.result) return; s.result = r; ev(s, r === 'win' ? 'win' : 'fail', { reason: r }); }
  function finishJob(s, j) {
    const lv = level(s.lv);
    if (MAKES[j.st]) addItem(s, MAKES[j.st], j.st);
    else if (j.st === 'membrane') {
      const o = pending(s)[0];
      if (o) { o.done = true; s.minLeft = Math.min(s.minLeft, o.left / lv.patience); }
      s.shipped++; ev(s, 'ship', { order: o });
      if (s.orders.length === lv.orders.length && !pending(s).length) end(s, 'win');
    } else if (j.st === 'lyso') {
      s.recycled++;
      if (lv.recycle) { s.atp = Math.min(ATP_MAX, s.atp + lv.recycle); }
      if (j.kind === 'oldmito' && j.slot) s.mitos[MITOS.indexOf(j.slot)].regrow = REGROW;
      ev(s, 'recycle', { gain: lv.recycle, kind: j.kind });
    } else if (MITOS.includes(j.st)) {
      s.atp = Math.min(ATP_MAX, s.atp + SUGAR_ATP); s.fed++; ev(s, 'power', { st: j.st, gain: SUGAR_ATP });
    }
  }
  /** 往前算 dt 秒。 */
  function tick(s, dt) {
    if (s.result) return s;
    const lv = level(s.lv);
    s.t += dt;
    // 訂單
    while (s.nextOrder < lv.orders.length && s.t >= lv.orders[s.nextOrder]) {
      const o = { id: s.nid++, n: s.nextOrder, left: lv.patience, done: false, product: lv.product };
      s.orders.push(o); s.nextOrder++; addJob(s, 'nucleus', 'order'); ev(s, 'order', { order: o });
    }
    for (const o of pending(s)) { o.left -= dt; if (o.left <= 0) { o.left = 0; end(s, 'late'); return s; } }
    // 電力：第 1 關自動補；之後每秒都會用掉一點（細胞活著就要用電）
    if (lv.auto) s.atp = Math.min(ATP_MAX, s.atp + AUTO_ATP * dt);
    s.atp = Math.max(0, s.atp - lv.drain * dt);
    // 各站工作：生產線開工要 1 ⚡，沒電就等
    for (const j of [...s.jobs]) {
      if (!j.started) { if (s.atp >= STEP_COST) { s.atp -= STEP_COST; j.started = true; ev(s, 'spend', { st: j.st }); } else continue; }
      j.t += dt;
      if (j.t >= j.dur) { s.jobs.splice(s.jobs.indexOf(j), 1); finishJob(s, j); if (s.result) return s; }
    }
    if (!lv.auto && s.atp < STEP_COST) { s.blackout += dt; if (s.blackout >= BLACKOUT) { end(s, 'power'); return s; } } else s.blackout = 0;
    // 東西變老；葡萄糖太久沒用會飄走
    for (const it of [...s.items]) { it.age += dt; if (it.kind === 'sugar' && it.age > SUGAR_LIFE) { s.items.splice(s.items.indexOf(it), 1); ev(s, 'sugargone', { item: it }); } }
    // 粒線體重新長出來
    s.mitos.forEach((m, k) => { if (!m.ok && m.regrow > 0) { m.regrow -= dt; if (m.regrow <= 0) { m.ok = true; m.regrow = 0; ev(s, 'regrow', { st: MITOS[k] }); } } });
    // 葡萄糖從血液飄進來
    if (s.t >= s.nextSugar) {
      s.nextSugar += lv.sugarEvery;
      if (s.items.filter((x) => x.kind === 'sugar').length < SUGAR_MAX) addItem(s, 'sugar', 'out', { seed: s.rand() });
    }
    // 垃圾：摺壞的蛋白質、老舊壞掉的粒線體輪流出現
    if (s.t >= s.nextJunk) {
      s.nextJunk += lv.junkEvery * (0.85 + 0.3 * s.rand());
      const ok = MITOS.filter((m) => healthy(s, m));
      if (s.junkFlip++ % 2 === 1 && ok.length >= 2) {
        const m = ok[Math.floor(s.rand() * ok.length)];
        s.mitos[MITOS.indexOf(m)].ok = false; addItem(s, 'oldmito', m);
      } else addItem(s, 'junk', 'er', { seed: s.rand() });
      if (trashCount(s) >= TRASH_MAX) { end(s, 'trash'); return s; }
    }
    return s;
  }
  /** 星星：沒送錯而且訂單都很快完成 3 顆；送錯不超過 1 次 2 顆；其他 1 顆。 */
  const stars = (s) => (s.result !== 'win' ? 0 : s.wrong === 0 && s.minLeft > 0.35 ? 3 : s.wrong <= 1 ? 2 : 1);

  /** 隊長的做法：電不夠先餵粒線體、垃圾多了先回收，其他時間把生產線上的東西往下一站送。回傳 {id, target} 或 null。 */
  function autopilot(s) {
    const lv = level(s.lv);
    const ok = MITOS.filter((m) => healthy(s, m));
    const sugar = s.items.filter((x) => x.kind === 'sugar').sort((a, b) => b.age - a.age)[0];
    const trash = s.items.filter((x) => TRASH.includes(x.kind));
    const prod = s.items.filter((x) => ['rna', 'chain', 'folded', 'vesicle'].includes(x.kind)).sort((a, b) => LINE.indexOf(NEXT[b.kind]) - LINE.indexOf(NEXT[a.kind]));
    const feed = () => sugar && ok.length && { id: sugar.id, target: ok[0] };
    const toss = () => trash.length && { id: trash[0].id, target: 'lyso' };
    if (s.atp < 4 && feed()) return feed();
    if (trash.length >= 3 || (lv.recycle >= 2 && s.atp < 6 && trash.length)) return toss();
    if (prod.length) return { id: prod[0].id, target: NEXT[prod[0].kind] };
    if (s.atp < 8 && feed()) return feed();
    if (trash.length) return toss();
    return null;
  }
  /**
   * 從頭跑一關。policy(s, rand) 回傳 {id, target, think, carry} 或 null；
   * think＝想多久才動手、carry＝拖過去要多久（這段時間東西在手上）。回傳結果、時間、星星。
   */
  function simulate(i, policy, { seed = 1, dt = 0.05, limit = 240 } = {}) {
    const s = create(i, seed), r = rng(seed * 7 + 3);
    let wait = 0, hand = null;
    while (!s.result && s.t < limit) {
      tick(s, dt); s.events.length = 0;
      if (hand) { hand.carry -= dt; if (hand.carry <= 0) { act(s, hand.id, hand.target); hand = null; } continue; }
      wait -= dt; if (wait > 0) continue;
      const a = policy(s, r);
      if (a) { hand = { id: a.id, target: a.target, carry: a.carry ?? 0.8 }; wait = a.think ?? 0.2; } else wait = 0.1;
    }
    return { result: s.result || 'timeout', t: s.t, stars: stars(s), wrong: s.wrong, fed: s.fed, recycled: s.recycled };
  }

  // ---------- 細胞職業介紹所 ----------
  // 每一種細胞有一個「超能力」，剛好配合一份工作（形狀配合工作）。
  const CELLS = ['rbc', 'neuron', 'skin', 'fat', 'muscle', 'wbc'];
  const JOBS = [
    { id: 'oxygen', need: 'rbc' },    // 送氧氣：要軟軟扁扁、擠得過比自己還細的微血管
    { id: 'signal', need: 'neuron' }, // 傳訊號：要長長的，從脊椎一路到腳趾
    { id: 'wall', need: 'skin' },     // 防水外牆：要一片一片緊緊排好
    { id: 'store', need: 'fat' },     // 能量倉庫：要裝得下一大顆油滴
    { id: 'pull', need: 'muscle' },   // 拉骨頭：要會收縮
    { id: 'guard', need: 'wbc' },     // 抓細菌：要會變形、把細菌吞下去
  ];
  const job = (id) => { const j = JOBS.find((x) => x.id === id); if (!j) throw new RangeError('job'); return j; };
  const hire = (jobId, cell) => { if (!CELLS.includes(cell)) throw new RangeError('cell'); return job(jobId).need === cell; };

  const api = { ATP_MAX, STEP_COST, SUGAR_ATP, BLACKOUT, TRASH_MAX, WRONG_MAX, SUGAR_LIFE, SUGAR_MAX, REGROW, AUTO_ATP, WORK, LINE, MITOS, STATIONS, NEXT, MAKES, TRASH, LEVELS, level, rng, create, tick, act, judge, healthy, trashCount, pending, stars, autopilot, simulate, CELLS, JOBS, job, hire };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CellFactoryModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
