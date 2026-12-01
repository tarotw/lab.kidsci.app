'use strict';
// 原子積木工廠和元素宿舍的規則和數字（純函式，可以用 node 測；畫面在 atomlab.js）。
// 科學的部分：質子數決定是哪一種元素；電子和質子一樣多，原子才不帶電；中子太多原子核會不穩定；
// 週期表的橫排＝電子有幾層，直排＝最外層有幾個電子（最外層住滿的是惰性氣體）。
(function (root) {
  // ---------- 元素資料（質子數、電子層都是查得到的標準值） ----------
  // f：metal 金屬、semi 半金屬、non 非金屬、noble 惰性氣體
  const ELEMENTS = [
    [1, 'H', '氫', 'Hydrogen', 'non'], [2, 'He', '氦', 'Helium', 'noble'],
    [3, 'Li', '鋰', 'Lithium', 'metal'], [4, 'Be', '鈹', 'Beryllium', 'metal'], [5, 'B', '硼', 'Boron', 'semi'], [6, 'C', '碳', 'Carbon', 'non'],
    [7, 'N', '氮', 'Nitrogen', 'non'], [8, 'O', '氧', 'Oxygen', 'non'], [9, 'F', '氟', 'Fluorine', 'non'], [10, 'Ne', '氖', 'Neon', 'noble'],
    [11, 'Na', '鈉', 'Sodium', 'metal'], [12, 'Mg', '鎂', 'Magnesium', 'metal'], [13, 'Al', '鋁', 'Aluminium', 'metal'], [14, 'Si', '矽', 'Silicon', 'semi'],
    [15, 'P', '磷', 'Phosphorus', 'non'], [16, 'S', '硫', 'Sulfur', 'non'], [17, 'Cl', '氯', 'Chlorine', 'non'], [18, 'Ar', '氬', 'Argon', 'noble'],
    [19, 'K', '鉀', 'Potassium', 'metal'], [20, 'Ca', '鈣', 'Calcium', 'metal'],
    [31, 'Ga', '鎵', 'Gallium', 'metal'], [32, 'Ge', '鍺', 'Germanium', 'semi'],
    [33, 'As', '砷', 'Arsenic', 'semi'], [34, 'Se', '硒', 'Selenium', 'non'], [35, 'Br', '溴', 'Bromine', 'non'], [36, 'Kr', '氪', 'Krypton', 'noble'],
  ].map(([z, sym, zh, en, f]) => ({ z, sym, name: [zh, en], f }));
  const byZ = new Map(ELEMENTS.map((e) => [e.z, e]));
  const element = (z) => byZ.get(z) || null;
  /** 電子一層一層住：第 1 層 2 個、第 2 層 8 個、第 3 層先住 8 個（到鈣為止）；鎵到氪的第 3 層有 18 個。 */
  function shells(z) {
    if (!Number.isInteger(z) || z < 1) return [];
    if (z <= 20) { const out = []; let left = z; for (const cap of [2, 8, 8, 2]) { if (left <= 0) break; out.push(Math.min(cap, left)); left -= cap; } return out; }
    if (z >= 31 && z <= 36) return [2, 8, 18, z - 28];
    throw new RangeError('shells');
  }
  /** 一個「做出來的原子」的電子怎麼排：照上面的規則，從裡面一層往外住。 */
  function electronShells(e) { return e > 0 ? shells(Math.min(20, e)) : []; }
  const period = (z) => shells(z).length;                 // 橫排：電子有幾層
  const outer = (z) => { const s = shells(z); return s[s.length - 1]; };   // 最外層有幾個電子
  const isNoble = (z) => element(z)?.f === 'noble';
  /** 直排（這裡用只有 8 直排的簡化週期表）：最外層住滿了（惰性氣體）住第 8 排，其他住「最外層電子數」那一排。 */
  const column = (z) => (isNoble(z) ? 8 : outer(z));
  const room = (z) => ({ row: period(z), col: column(z) });
  /** 住客想住 (row, col)：ok，或錯在哪裡（row 橫排錯、col 直排錯、both 都錯）。 */
  function checkRoom(z, row, col) {
    const r = room(z), okR = r.row === row, okC = r.col === col;
    return okR && okC ? 'ok' : !okR && !okC ? 'both' : !okR ? 'row' : 'col';
  }
  /** 牽手：惰性氣體最外層已經滿了，不跟人牽手；一個最外層只有 1 個、另一個差 1 個就滿（像鈉和氯），一個送、一個收，變成鹽巴。 */
  function bond(a, b) {
    if (a === b) return 'self';
    if (isNoble(a) || isNoble(b)) return 'refuse';
    const oa = outer(a), ob = outer(b);
    const metal = (z) => element(z).f === 'metal';
    if ((oa === 1 && ob === 7 && metal(a)) || (ob === 1 && oa === 7 && metal(b))) return 'salt';
    return 'other';
  }

  // ---------- 原子積木工廠 ----------
  // 關卡：z 質子、n 中子（最常見的那一種）、extraOk 多幾個中子原子核還穩定（再多就會衰變）、
  // time 秒、speed 往下掉的速度（遊戲格／秒）、every 幾秒掉一顆、types 會掉哪些積木、charge 電荷會不會吸／推積木。
  const LEVELS = [
    { id: 'h', z: 1, n: 0, extraOk: 1, time: 30, speed: 95, every: 1.05, types: ['p', 'e'], charge: false },
    { id: 'he', z: 2, n: 2, extraOk: 0, time: 40, speed: 105, every: 0.9, types: ['p', 'n', 'e'], charge: false },
    { id: 'c', z: 6, n: 6, extraOk: 1, time: 55, speed: 120, every: 0.62, types: ['p', 'n', 'e'], charge: true },
    { id: 'o', z: 8, n: 8, extraOk: 2, time: 60, speed: 140, every: 0.5, types: ['p', 'n', 'e'], charge: true, clumps: true },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const CATCH_R = 50;        // 積木離原子中心多近就算接到
  const ATOM_Y = -40;        // 原子在畫面上的高度（遊戲格）
  const SPAWN_Y = -430;
  const X_MAX = 235;         // 原子和積木可以到的左右範圍
  const PULL = 55;           // 每多 1 個電荷，吸或推積木的力量（遊戲格／秒²），最多算 3 個
  const charge = (c) => c.p - c.e;
  /** 做到一半的原子現在是哪一種元素：只看質子數。 */
  const identity = (c) => (c.p > 0 ? element(c.p) : null);
  /** 接到一顆積木以後：回傳新的數量和發生什麼事。
   *  wrong：質子太多，變成別的元素；ion：電子比訂單多，變成帶負電的離子跑掉；decay：中子太多，原子核不穩定；
   *  heavy：多了中子但還穩定（同一種元素比較重的兄弟：同位素）；done：完成；ok：繼續。 */
  function add(c, type, lv) {
    const n = { ...c, [type]: c[type] + 1 };
    if (n.p > lv.z) return { c: n, ev: 'wrong' };
    if (n.e > lv.z) return { c: n, ev: 'ion' };
    if (n.n > lv.n + lv.extraOk) return { c: n, ev: 'decay' };
    if (complete(n, lv)) return { c: n, ev: 'done' };
    if (type === 'n' && n.n > lv.n) return { c: n, ev: 'heavy' };
    return { c: n, ev: 'ok' };
  }
  const complete = (c, lv) => c.p === lv.z && c.e === lv.z && c.n >= lv.n && c.n <= lv.n + lv.extraOk;
  const need = (c, lv) => ({ p: lv.z - c.p, n: lv.n - c.n, e: lv.z - c.e });
  /** 下一顆掉什麼：還需要的那一種機會大一點，不需要的照樣會掉（要閃開）。r 是 0–1 的亂數。 */
  function pickType(c, lv, r) {
    const nd = need(c, lv);
    const w = lv.types.map((t) => (nd[t] > 0 ? 1.7 : 1));
    const sum = w.reduce((a, b) => a + b, 0);
    let x = r * sum;
    for (let i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return lv.types[i]; }
    return lv.types[lv.types.length - 1];
  }
  /** 電荷的力：原子帶正電會把電子吸過來、把質子推開；帶負電剛好相反；中子不帶電，不受影響。回傳左右方向的加速度。 */
  function pull(type, q, dx, lv) {
    if (!lv.charge || !q || type === 'n') return 0;
    const sign = (type === 'e' ? 1 : -1) * Math.sign(q);
    return sign * Math.sign(dx) * PULL * Math.min(3, Math.abs(q));
  }
  /** 星星：做出來 1 顆；中子剛剛好（不是比較重的兄弟）1 顆；時間還剩三成以上 1 顆。 */
  function stars(c, lv, timeLeft) {
    const exact = c.n === lv.n, quick = timeLeft >= lv.time * 0.3;
    return { n: 1 + (exact ? 1 : 0) + (quick ? 1 : 0), exact, quick };
  }
  /** 隊長示範：看快要掉到原子高度的積木，往「需要的」靠、離「不需要的」遠一點。parts：[{type,x,y,vy}] */
  const SPEED = 560;         // 原子左右最快每秒走幾格（隊長示範和測試用；手指拖可以更快）
  function autopilot(x, parts, c, lv) {
    const nd = need(c, lv);
    let best = x, bestScore = -Infinity;
    // 快要掉到原子高度的積木，照先後排好：還需要幾顆就只算幾顆，多出來的要閃開
    const soon = parts.filter((p) => ATOM_Y - p.y >= -CATCH_R).map((p) => ({ p, t: Math.max(0, ATOM_Y - p.y) / Math.max(40, p.vy) })).filter((o) => o.t <= 3).sort((a, b) => a.t - b.t);
    for (let cx = -X_MAX; cx <= X_MAX; cx += 12) {
      let s = -Math.abs(cx - x) * 0.002;
      const dir = Math.sign(cx - x), dist = Math.abs(cx - x);
      const left = { ...nd };
      const gap = (p, t) => Math.abs(p.x + (p.vx || 0) * t - (x + dir * Math.min(dist, SPEED * t)));
      for (const { p, t } of soon) {
        // 積木從碰到接取圈上緣、到掉過原子中心，這段時間都可能被接到
        const t0 = Math.max(0, (ATOM_Y - CATCH_R - p.y) / Math.max(40, p.vy)), t1 = Math.max(t0, t + 0.15);
        if (left[p.type] > 0 && gap(p, t) < CATCH_R - 12) { s += 3 / (0.4 + t); left[p.type]--; }
        else if (left[p.type] <= 0 && Math.min(gap(p, t0), gap(p, (t0 + t1) / 2), gap(p, t1)) < CATCH_R + 14) s -= 60 / (0.3 + t0);
      }
      if (s > bestScore) { bestScore = s; best = cx; }
    }
    return best;
  }
  /** 整關跑一次（測試用）：policy(x, parts, c) 回傳原子要去的 x。回傳結果和用了幾秒。 */
  function simulate(i, policy = (x, parts, c) => autopilot(x, parts, c, level(i)), seed = 1, dt = 1 / 60) {
    const lv = level(i);
    let s = seed >>> 0; const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    let c = { p: 0, n: 0, e: 0 }, x = 0, t = 0, next = 0.3, parts = [];
    while (t < lv.time) {
      t += dt; next -= dt;
      if (next <= 0) {
        next = lv.every * (0.8 + rand() * 0.4);
        const k = lv.clumps && rand() < 0.25 ? 3 : 1;
        const px = -X_MAX + rand() * X_MAX * 2;
        for (let j = 0; j < k; j++) parts.push({ type: pickType(c, lv, rand()), x: Math.max(-X_MAX, Math.min(X_MAX, px + (j - 1) * 34)), y: SPAWN_Y - j * 40, vx: 0, vy: lv.speed * (0.85 + rand() * 0.3) });
      }
      const tx = policy(x, parts, c);
      x += Math.max(-SPEED * dt, Math.min(SPEED * dt, tx - x));
      for (let j = parts.length - 1; j >= 0; j--) {
        const p = parts[j];
        p.vx += pull(p.type, charge(c), x - p.x, lv) * dt; p.vx *= 1 - dt * 1.2;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (Math.hypot(p.x - x, p.y - ATOM_Y) < CATCH_R) {
          parts.splice(j, 1);
          const r = add(c, p.type, lv); c = r.c;
          if (r.ev === 'done') return { result: 'done', t, c, stars: stars(c, lv, lv.time - t) };
          if (r.ev === 'wrong' || r.ev === 'ion' || r.ev === 'decay') return { result: r.ev, t, c };
        } else if (p.y > 80) parts.splice(j, 1);
      }
    }
    return { result: 'time', t, c };
  }

  // ---------- 元素宿舍 ----------
  // 已經住在裡面的住客，和要一位一位帶進去的新住客（最後兩位是門得列夫預言過的鎵和鍺）。
  const RESIDENTS = [4, 5, 7, 9, 12, 13, 14, 15, 16, 18, 19, 20, 33, 34, 35, 36];
  const NEWCOMERS = [1, 2, 3, 6, 8, 10, 11, 17];
  const PREDICTED = [31, 32];
  const ROWS = 4, COLS = 8;
  /** 宿舍星星：放錯 0–1 次 3 顆、2–4 次 2 顆，更多 1 顆。 */
  const dormStars = (mistakes) => (mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1);

  // ---------- 紀錄卡（日期和數字都查證過） ----------
  const RECORDS = [
    { id: 'pea', tag: '1/100000' },      // 原子核的半徑大約是原子的十萬分之一：足球場裡的一顆豌豆
    { id: 'gold', tag: '2025' },         // 2025 年 CERN 的 ALICE 實驗量到鉛原子核掉 3 個質子變成金
    { id: 'body', tag: '65%' },          // 以重量算，人體大約 65% 是氧
    { id: 'mendel', tag: '1869' },       // 門得列夫 1869 年的週期表；鎵 1875、鍺 1886 年被發現
  ];
  const DATES = { mendeleev: 1869, gallium: 1875, germanium: 1886, alice: 2025, elements: 118, bodyO: 65, bodyFour: 96 };

  const api = { SPEED, ELEMENTS, element, shells, electronShells, period, outer, isNoble, column, room, checkRoom, bond, LEVELS, level, CATCH_R, ATOM_Y, SPAWN_Y, X_MAX, PULL, charge, identity, add, complete, need, pickType, pull, stars, autopilot, simulate, RESIDENTS, NEWCOMERS, PREDICTED, ROWS, COLS, dormStars, RECORDS, DATES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AtomlabModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
