'use strict';
// 打敗電腦大魔王＋訓練 AI 小狗的規則和數字。純函式，可以用 node 測，畫面在 aiplay.js。
// 玩法一：圈圈叉叉（井字棋），電腦用「搜尋樹」往後看幾步：看越深越強，最後一關算到底（像深藍的暴力計算）。
// 玩法二：用骨頭（獎勵）教一隻 AI 小狗走到家：牠的「經驗表」記住在每一格往哪走比較好（強化學習的簡化版）。
(function (root) {
  // ---------- 共用：可以重現的亂數 ----------
  function rng(seed = 1) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  // ---------- 玩法一：打敗電腦大魔王 ----------
  // 棋盤 0..8（左上到右下），1 = 你（⭕），2 = 電腦（✖），0 = 空格
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const KID = 1, BOT = 2;
  const other = (p) => 3 - p;
  // 每一關的電腦：看幾步（depth）、誰先下、過關條件（win 要贏、draw 和局就過關）、每一步的時間
  // tries：每次挑戰有幾局機會（贏一局就過關）；edge：電腦第一手一樣好的時候，多喜歡「邊邊」幾倍（看得淺的電腦分不出邊邊比較差，給雙頭陷阱一點機會）
  // trap：算到底的那一關，一樣好的時候有多少機會挑「你最容易下錯」的格子
  const LEVELS = [
    { id: 'peek', depth: 1, first: KID, goal: 'win', time: 20, tries: 3, edge: 0, trap: 0 },
    { id: 'block', depth: 2, first: KID, goal: 'win', time: 20, tries: 3, edge: 4, trap: 0 },
    { id: 'four', depth: 4, first: KID, goal: 'win', time: 20, tries: 3, edge: 4, trap: 0 },
    { id: 'deep', depth: 9, first: BOT, goal: 'draw', time: 15, tries: 3, edge: 0, trap: 0.5 },
  ];
  const EDGES = [1, 3, 5, 7];
  /** 第幾局過關給幾顆星：第 1 局 3 顆、第 2 局 2 顆、第 3 局 1 顆 */
  const starsFor = (round) => Math.max(1, 4 - round);
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const empties = (b) => { const m = []; for (let i = 0; i < 9; i++) if (!b[i]) m.push(i); return m; };
  function winLine(b) { for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return l; return null; }
  const winner = (b) => { const l = winLine(b); return l ? b[l[0]] : 0; };
  const full = (b) => b.every((v) => v);
  const over = (b) => !!winner(b) || full(b);
  /** 下一步誰下：兩邊下的子一樣多就輪到先下的人 */
  function turn(b, first) { let a = 0, c = 0; for (const v of b) { if (v === first) a++; else if (v) c++; } return a === c ? first : other(first); }
  /** 走一步，回傳新的棋盤（不改舊的） */
  function play(b, i, p) { if (b[i]) throw new Error('taken'); const n = b.slice(); n[i] = p; return n; }
  /** 「馬上就能贏」的格子：p 再下一子就連成線 */
  function threats(b, p) { const t = new Set(); for (const l of LINES) { const mine = l.filter((i) => b[i] === p).length, free = l.filter((i) => !b[i]); if (mine === 2 && free.length === 1) t.add(free[0]); } return [...t]; }

  // 算不到底的局面，電腦「看不出好壞」，當成 0 分（只認得看得到的輸贏），所以分數一樣的格子它就隨便選。
  // 唯一的小偏好：一樣好的時候，中間和角落比邊邊多一點點分（太小了，不會蓋過輸贏）。
  const PLACE = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  /** 從 p 的角度看這個局面值幾分（往後看 depth 步，看不到輸贏就是 0）。贏越快分數越高。 */
  function negamax(b, p, depth, memo) {
    const key = memo ? b.join('') + p + depth : '';
    if (memo && memo.has(key)) return memo.get(key);
    const w = winner(b);
    let v;
    if (w) v = (w === p ? 1 : -1) * (100 + empties(b).length);
    else if (full(b)) v = 0;
    else if (depth <= 0) v = 0;
    else {
      v = -Infinity;
      for (const i of empties(b)) v = Math.max(v, -negamax(play(b, i, p), other(p), depth - 1, memo));
    }
    if (memo) memo.set(key, v);
    return v;
  }
  // 「算了幾種下法」：不剪枝、一個一個算，輪到 p 下、往後看 depth 步會經過幾個局面（不含現在這一個）
  const countMemo = new Map();
  function countNodes(b, p, depth) {
    if (depth <= 0 || over(b)) return 0;
    const key = b.join('') + p + depth;
    if (countMemo.has(key)) return countMemo.get(key);
    let n = 0;
    for (const i of empties(b)) n += 1 + countNodes(play(b, i, p), other(p), depth - 1);
    countMemo.set(key, n);
    return n;
  }
  /** 每一層各有幾個局面（畫搜尋樹的時候用）：[第 1 層, 第 2 層, …] */
  function layerCounts(b, p, depth) {
    const out = [];
    let layer = [b], q = p;
    for (let d = 0; d < depth; d++) {
      const next = [];
      for (const x of layer) { if (over(x)) continue; for (const i of empties(x)) next.push(play(x, i, q)); }
      if (!next.length) break;
      out.push(next.length);
      layer = next; q = other(q);
    }
    return out;
  }
  /** 電腦替每一個空格打分數；分數最高的那幾格是候選（pool）。算到底的那一關，一樣好的時候留下「你最容易下錯」的格子（像大魔王會設陷阱）。 */
  const evalCache = new Map();
  function evaluate(b, lvIndex) {
    const ck = lvIndex + b.join('');
    if (evalCache.has(ck)) return evalCache.get(ck);
    const lv = level(lvIndex), p = turn(b, lv.first), es = empties(b);
    const depth = Math.min(lv.depth, es.length), memo = new Map();
    const scores = es.map((i) => ({ i, v: -negamax(play(b, i, p), other(p), depth - 1, memo) + PLACE[i] }));
    const best = Math.max(...scores.map((s) => s.v));
    let pool = scores.filter((s) => s.v >= best - 1e-9);
    const pool0 = pool;
    if (lv.trap > 0 && pool.length > 1) {
      // 陷阱分：電腦下完這一格以後，你有幾種下法會輸
      const trap = (i) => { const nb = play(b, i, p); return empties(nb).filter((k) => negamax(play(nb, k, other(p)), p, 9, memo) > 0).length; };
      const t = pool.map((s) => ({ ...s, t: trap(s.i) })), tb = Math.max(...t.map((s) => s.t));
      pool = t.filter((s) => s.t === tb);
    }
    const out = { p, depth, scores, best, pool, pool0 };
    evalCache.set(ck, out);
    return out;
  }
  /** 電腦想一想：回傳每一個空格的分數、選哪一格、算了幾個局面。候選一樣好就隨便選一個。 */
  function think(b, lvIndex, rand = Math.random) {
    const e = evaluate(b, lvIndex), dist = botDist(b, lvIndex);
    let r = rand(), move = dist[dist.length - 1][0];
    for (const [i, pr] of dist) { r -= pr; if (r <= 0) { move = i; break; } }
    return { move, scores: e.scores, best: e.best, nodes: countNodes(b, e.p, e.depth), layers: layerCounts(b, e.p, Math.min(e.depth, 4)), depth: e.depth, player: e.p };
  }
  /** 一局的結果（從你的角度）：'win' 你贏、'lose' 電腦贏、'draw' 和局、null 還沒下完 */
  function result(b) { const w = winner(b); if (w === KID) return 'win'; if (w === BOT) return 'lose'; return full(b) ? 'draw' : null; }
  const passed = (lvIndex, r) => (level(lvIndex).goal === 'win' ? r === 'win' : r === 'win' || r === 'draw');

  // 電腦每一步的選擇機率（候選平均分），給「隊長示範」和難度模擬算機率用
  // 一樣好的格子平均分；第一手可能偏好邊邊；最後一關有 trap 的機會只在陷阱格裡選
  function botDist(b, lvIndex) {
    const lv = level(lvIndex), e = evaluate(b, lvIndex), first = !b.some((v) => v === e.p);
    const spread = (pool, share) => {
      const w = pool.map((s) => (first && lv.edge && EDGES.includes(s.i) ? 1 + lv.edge : 1)), t = w.reduce((a, c) => a + c, 0);
      return pool.map((s, k) => [s.i, share * w[k] / t]);
    };
    const out = new Map();
    const add = (list) => { for (const [i, pr] of list) out.set(i, (out.get(i) || 0) + pr); };
    if (lv.trap > 0 && e.pool !== e.pool0) { add(spread(e.pool, lv.trap)); add(spread(e.pool0, 1 - lv.trap)); } else add(spread(e.pool, 1));
    return [...out];
  }
  /** 每一個空格「下了以後過關的機率」（考慮電腦會怎麼回）。隊長示範和「💡 提示」都用它。 */
  const coachMemo = new Map();
  function passChance(b, lvIndex) {
    const lv = level(lvIndex), r = result(b);
    if (r) return passed(lvIndex, r) ? 1 : 0;
    const key = lvIndex + b.join('');
    if (coachMemo.has(key)) return coachMemo.get(key);
    const p = turn(b, lv.first);
    let v = 0;
    if (p === KID) for (const i of empties(b)) v = Math.max(v, passChance(play(b, i, KID), lvIndex));
    else for (const [i, pr] of botDist(b, lvIndex)) v += pr * passChance(play(b, i, BOT), lvIndex);
    coachMemo.set(key, v);
    return v;
  }
  /** 最好的那幾格（過關機率最高、而且大於 0）。回傳 {moves, p}；moves 依照中間、角落、邊邊排好。 */
  function coachSet(b, lvIndex) {
    const order = [4, 0, 2, 6, 8, 1, 3, 5, 7].filter((i) => !b[i]);
    const vals = order.map((i) => [i, passChance(play(b, i, KID), lvIndex)]);
    const top = Math.max(...vals.map((v) => v[1]));
    return { moves: top > 0 ? vals.filter((v) => v[1] >= top - 1e-9).map((v) => v[0]) : [], p: top };
  }
  /** 隊長示範（最好的下法）：回傳 {move, p} */
  function coach(b, lvIndex) { const c = coachSet(b, lvIndex); return { move: c.moves.length ? c.moves[0] : empties(b)[0], p: c.p }; }

  // ---------- 玩法二：訓練 AI 小狗 ----------
  // 地圖：S 小狗出發、H 狗屋（家）、# 牆、~ 泥巴、. 草地
  const MAPS = [
    ['S...', '.#..', '..#.', '...H'],
    ['S..~.', '.##..', '.~...', '..#~.', '~...H'],
    ['S..#...', '.#...#.', '.#.~.#.', '...#...', '~#.#.~.', '.....#.', '.#~...H'],
  ];
  const DOG = [
    { id: 'yard', map: 0, mode: 'teach', walks: 6, steps: 14, wait: 1.3 },
    { id: 'mud', map: 1, mode: 'teach', walks: 7, steps: 18, wait: 1.1 },
    { id: 'self', map: 2, mode: 'self', walks: 0, steps: 0, wait: 0 },
  ];
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // 上 右 下 左
  // GAMMA：下一格的經驗算幾成。人教的時候小一點（重點是「這一步」有沒有骨頭），自己練習的時候大一點（到家的好消息要一路往回傳）
  const ALPHA = 0.6, GAMMA = 0.3, GAMMA_SELF = 0.9, EPS = 0.25;
  const BONE = 1, NO = -1;
  function parseMap(i) {
    const rows = MAPS[i], h = rows.length, w = rows[0].length, cells = [];
    let start = 0, home = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = rows[y][x]; const k = y * w + x; cells.push(c === 'S' || c === 'H' ? '.' : c); if (c === 'S') start = k; if (c === 'H') home = k; }
    return { w, h, cells, start, home };
  }
  const mapOf = (lv) => parseMap(DOG[lv].map);
  /** 從 k 往方向 a 走一步會到哪（撞牆或出界就是 -1） */
  function move(m, k, a) { const x = (k % m.w) + DIRS[a][0], y = Math.floor(k / m.w) + DIRS[a][1]; if (x < 0 || y < 0 || x >= m.w || y >= m.h) return -1; const n = y * m.w + x; return m.cells[n] === '#' ? -1 : n; }
  const actions = (m, k) => [0, 1, 2, 3].filter((a) => move(m, k, a) >= 0);
  /** 每一格到家的最短步數（不走泥巴的話是 dist，泥巴當成可以走） */
  function distances(m, avoidMud = true) {
    const d = new Array(m.cells.length).fill(Infinity), q = [m.home]; d[m.home] = 0;
    while (q.length) { const k = q.shift(); for (let a = 0; a < 4; a++) { const n = move(m, k, a); if (n < 0 || d[n] !== Infinity || (avoidMud && m.cells[n] === '~')) continue; d[n] = d[k] + 1; q.push(n); } }
    return d;
  }
  const newQ = (m) => m.cells.map(() => [0, 0, 0, 0]);
  const bestA = (Q, m, k, rand = Math.random) => { const as = actions(m, k); const top = Math.max(...as.map((a) => Q[k][a])); const pool = as.filter((a) => Q[k][a] >= top - 1e-9); return pool[Math.floor(rand() * pool.length)]; };
  const maxQ = (Q, m, k) => (k === m.home ? 0 : Math.max(...actions(m, k).map((a) => Q[k][a])));
  /** 散步時小狗怎麼選：大部分照經驗表，偶爾（EPS）亂試一下；經驗表全是 0 的格子就只能亂走 */
  function choose(Q, m, k, rand = Math.random, eps = EPS) { const as = actions(m, k); if (rand() < eps) return as[Math.floor(rand() * as.length)]; return bestA(Q, m, k, rand); }
  /** 走了一步、沒有人說話：經驗表不變（人教的時候，小狗只從骨頭和「不行」學）。SURE：經驗超過這個數字才算「知道往哪走」 */
  const STEP = 0, SURE = 0.02;
  function backup() { /* 沒有獎勵就沒有新經驗 */ }
  /** 給骨頭（r = 1）或說不行（r = -1）：只記在最近的這一步，所以要「剛好在那一步」給才有用（太晚給，會記到下一步去） */
  function reward(Q, m, trail, r) {
    const last = trail[trail.length - 1]; if (!last) return;
    Q[last.s][last.a] += ALPHA * (r + GAMMA * maxQ(Q, m, last.n) - Q[last.s][last.a]);
  }
  /** 考試：只照經驗表走（不亂試）。回傳 {ok, reason, path}。reason：home 到家、mud 踩進泥巴、clueless 這一格沒有好經驗（不知道往哪走）、loop 一直繞圈、lost 走太久 */
  function exam(Q, m, rand = Math.random, limitExtra = 3, sure = SURE) {
    const d = distances(m, true), limit = d[m.start] + limitExtra;
    let k = m.start; const path = [k], seen = new Map();
    for (let t = 0; t < limit; t++) {
      if (maxQ(Q, m, k) <= sure) return { ok: false, reason: 'clueless', path };
      const a = bestA(Q, m, k, rand), n = move(m, k, a);
      k = n; path.push(k);
      if (m.cells[k] === '~') return { ok: false, reason: 'mud', path };
      if (k === m.home) return { ok: true, reason: 'home', path };
      seen.set(k, (seen.get(k) || 0) + 1);
      if (seen.get(k) >= 2) return { ok: false, reason: 'loop', path };
    }
    return { ok: false, reason: 'lost', path };
  }
  /** 小狗自己練習（第 3 關，像 AlphaGo 自己跟自己下）：到家 +1、踩泥巴 -1，每一步 -0.02。不用人給骨頭。 */
  function selfTrain(Q, m, episodes, rand = Math.random) {
    let reached = 0;
    for (let e = 0; e < episodes; e++) {
      let k = m.start;
      for (let t = 0; t < 60; t++) {
        const a = choose(Q, m, k, rand, 0.3), n = move(m, k, a);
        let r = -0.02, done = false;
        if (n === m.home) { r = 1; done = true; reached++; } else if (m.cells[n] === '~') { r = -1; done = true; }
        Q[k][a] += 0.5 * (r + (done ? 0 : GAMMA_SELF * maxQ(Q, m, n)) - Q[k][a]);
        if (done) break;
        k = n;
      }
    }
    return reached;
  }
  /** 隊長怎麼教（模擬「照對的做法」）：往家靠近就給骨頭，走遠了或踩泥巴就說不行 */
  function goodStep(m, s, n) { const d = distances(m, true); if (m.cells[n] === '~') return false; return d[n] < d[s]; }

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'kasp96', date: '1996-02-17' },   // 卡斯帕洛夫 4:2 贏了深藍（第一次對戰，費城）
    { id: 'blue97', date: '1997-05-11' },   // 深藍 3.5:2.5 贏了卡斯帕洛夫（第 6 局）
    { id: 'move37', date: '2016-03-10' },   // AlphaGo 對李世乭第 2 局的第 37 手
    { id: 'move78', date: '2016-03-13' },   // 李世乭第 4 局的第 78 手，人類贏回一局（總比數 1:4）
  ];

  const api = { rng, LINES, KID, BOT, LEVELS, EDGES, starsFor, level, empties, winLine, winner, full, over, turn, play, threats, PLACE, negamax, countNodes, layerCounts, evaluate, think, result, passed, botDist, passChance, coachSet, coach, MAPS, DOG, DIRS, ALPHA, GAMMA, GAMMA_SELF, EPS, STEP, SURE, BONE, NO, parseMap, mapOf, move, actions, distances, newQ, bestA, maxQ, choose, backup, reward, exam, selfTrain, goodStep, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AiplayModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
