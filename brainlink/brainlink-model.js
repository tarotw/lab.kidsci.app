'use strict';
// 大腦接線員的規則和數字：把訊號從「看到」送到「想起來」（記憶接線員），
// 再調小小 AI 的連線粗細（權重）讓它分對水果、找出斷掉的線（教小小 AI）。純函式，可以用 node 測，畫面在 brainlink.js。
(function (root) {
  // ---------- 記憶接線員 ----------
  // 單位是「遊戲格」和秒，都是遊戲的設定，不是真的大腦的數字。
  const WORLD = { w: 760, h: 600 };
  const COLX = [62, 216, 380, 544, 698];          // 看到｜三排神經元｜想起來
  const ROWY = [92, 232, 372, 512];
  const JIT = { n10: [4, -6], n11: [-8, 6], n12: [6, -4], n13: [-4, 4], n20: [-6, 8], n21: [8, -4], n22: [-6, 6], n23: [6, -8], n30: [6, 2], n31: [-4, 8], n32: [8, -6], n33: [-6, 4] };
  const BASE = 0.15;      // 還沒練習過的路有多粗（0～1）
  const FLOOR = 0.15;     // 不用的路最細變回這樣（和還沒練習過的一樣）
  const GAIN = 0.2;       // 訊號每走完一段路，那段路變粗多少（一起用的連結變強）
  const DECAY = 0.015;    // 不用的路每秒變細多少（第 2 關開始）
  const IDLE = 3;         // 幾秒沒用就開始變細
  const LOSS = 0.000375;  // 訊號每走 1 格掉多少亮度（路越細掉越多）：LOSS ÷ (粗細 + 0.15)
  const V0 = 420;         // 訊號的速度：V0 × (0.3 + 粗細) 格／秒
  const GAP = 0.8;        // 想起來之後，下一個畫面出現前停多久
  const HEARTS = 3;
  const CUE_ICO = ['🎂', '🐶', '🎵'];
  const MEM_ICO = ['🎉', '🌳', '💃'];
  const LEVELS = [
    { id: 'first', need: 3, patience: 12, decay: false,
      cues: [302], mems: [302],
      init: [[0.4, ['c0', 'n11', 'n21', 'n32', 'm0']]] },
    { id: 'practice', need: 5, patience: 10, decay: true,
      cues: [162, 442], mems: [162, 442],
      init: [[0.35, ['c0', 'n10', 'n21', 'n31', 'm0']], [0.35, ['c1', 'n13', 'n22', 'n32', 'm1']]] },
    { id: 'plaque', need: 6, patience: 11, decay: true,
      cues: [162, 442], mems: [162, 442],
      init: [[0.9, ['c0', 'n10', 'n20', 'n30', 'm0']], [0.9, ['c1', 'n13', 'n23', 'n33', 'm1']]],
      // 想起來第幾次之後放什麼：p 斑塊（擋住一段路）、t 糾結（卡住一個神經元）
      script: { 2: [['p', 'n20', 'n30'], ['t', 'n23']], 4: [['p', 'n10', 'n20']] } },
    { id: 'rescue', need: 8, patience: 12, decay: true, dynamic: 6,
      cues: [92, 302, 512], mems: [92, 302, 512],
      init: [[0.55, ['c0', 'n10', 'n20', 'n30', 'm0']], [0.55, ['c1', 'n11', 'n21', 'n32', 'm1']], [0.55, ['c2', 'n13', 'n23', 'n33', 'm2']]] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const ekey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

  /** 做出一關的大腦：神經元、連線（粗細 w）、請求、愛心。rng 可以換成固定的亂數（測試用）。 */
  function create(i, rng = Math.random) {
    const lv = level(i);
    const nodes = {}, edges = {}, adj = {};
    const add = (id, x, y, kind, k) => { nodes[id] = { id, x, y, kind, k, tangle: false, tangleT: 0 }; adj[id] = []; };
    lv.cues.forEach((y, k) => add(`c${k}`, COLX[0], y, 'cue', k));
    lv.mems.forEach((y, k) => add(`m${k}`, COLX[4], y, 'mem', k));
    for (let c = 1; c <= 3; c++) for (let r = 0; r < 4; r++) { const id = `n${c}${r}`, j = JIT[id]; add(id, COLX[c] + j[0], ROWY[r] + j[1], 'n'); }
    const link = (a, b) => {
      const k = ekey(a, b); if (edges[k]) return;
      const A = nodes[a], B = nodes[b];
      edges[k] = { k, a, b, len: Math.hypot(A.x - B.x, A.y - B.y), w: BASE, plaque: false, plaqueT: 0, last: -99, glow: 0 };
      adj[a].push(b); adj[b].push(a);
    };
    for (let c = 1; c < 3; c++) for (let r = 0; r < 4; r++) for (const d of [-1, 0, 1]) if (ROWY[r + d] !== undefined) link(`n${c}${r}`, `n${c + 1}${r + d}`);
    for (let c = 1; c <= 3; c++) for (let r = 0; r < 3; r++) link(`n${c}${r}`, `n${c}${r + 1}`);
    // 「看到」和「想起來」各接最近的兩個神經元
    const near = (y) => [0, 1, 2, 3].sort((p, q) => Math.abs(ROWY[p] - y) - Math.abs(ROWY[q] - y) || p - q).slice(0, 2);
    lv.cues.forEach((y, k) => near(y).forEach((r) => link(`c${k}`, `n1${r}`)));
    lv.mems.forEach((y, k) => near(y).forEach((r) => link(`n3${r}`, `m${k}`)));
    for (const [w, path] of lv.init) for (let p = 1; p < path.length; p++) { const e = edges[ekey(path[p - 1], path[p])]; if (!e) throw new Error(`no edge ${path[p - 1]}-${path[p]}`); e.w = w; }
    return { i, lv, rng, nodes, edges, adj, t: 0, done: 0, hearts: HEARTS, req: null, wait: 1.2, sig: null, stage: 'play', events: [], blocks: 0, order: [], lastCue: -1, timeouts: 0 };
  }
  const edge = (st, a, b) => st.edges[ekey(a, b)];
  const blockedNode = (st, id) => st.nodes[id].tangle;
  /** 路線能不能加上 id：要和最後一個神經元連在一起、不能走回頭路。 */
  function canAppend(st, path, id) {
    if (!path.length || path.includes(id)) return false;
    const end = path[path.length - 1];
    if (st.nodes[end].kind === 'mem') return false;
    if (st.nodes[id].kind === 'cue') return false;
    return st.adj[end].includes(id);
  }
  const segLoss = (e) => (e.len * LOSS) / (e.w + 0.15);
  const speed = (w) => V0 * (0.3 + w);
  /** 整條路會掉多少亮度（1 以上就到不了）；有斑塊或糾結的回傳 Infinity。 */
  function pathLoss(st, path) {
    let s = 0;
    for (let p = 1; p < path.length; p++) {
      const e = edge(st, path[p - 1], path[p]); if (!e || e.plaque) return Infinity;
      if (p < path.length - 1 && blockedNode(st, path[p])) return Infinity;
      s += segLoss(e);
    }
    return s;
  }
  function pathTime(st, path) { let s = 0; for (let p = 1; p < path.length; p++) { const e = edge(st, path[p - 1], path[p]); s += e.len / speed(e.w); } return s; }
  /** 最省亮度的路（Dijkstra）；避開斑塊和糾結。找不到回傳 null。 */
  function bestPath(st, from, to, avoid = null) {
    const dist = { [from]: 0 }, prev = {}, seen = new Set();
    for (;;) {
      let u = null, best = Infinity;
      for (const id in dist) if (!seen.has(id) && dist[id] < best) { best = dist[id]; u = id; }
      if (u === null) return null;
      if (u === to) break;
      seen.add(u);
      if (u !== from && (st.nodes[u].kind !== 'n' || blockedNode(st, u))) continue;
      for (const v of st.adj[u]) {
        const e = edge(st, u, v); if (e.plaque || (avoid && avoid(e))) continue;
        if (st.nodes[v].kind === 'cue') continue;
        if (st.nodes[v].kind === 'mem' && v !== to) continue;
        const d = best + segLoss(e);
        if (d < (dist[v] ?? Infinity)) { dist[v] = d; prev[v] = u; }
      }
    }
    const path = [to]; while (path[0] !== from) path.unshift(prev[path[0]]);
    return path;
  }
  /** 開一個新的「看到→想起來」請求。 */
  function newRequest(st) {
    const n = st.lv.cues.length;
    let k = Math.floor(st.rng() * n);
    if (n > 1 && k === st.lastCue && st.rng() < 0.6) k = (k + 1 + Math.floor(st.rng() * (n - 1))) % n; // 不要老是同一個
    st.lastCue = k;
    st.req = { cue: `c${k}`, mem: `m${k}`, left: st.lv.patience, max: st.lv.patience, id: (st.req?.id || 0) + 1 };
    st.events.push({ type: 'request', cue: st.req.cue });
  }
  /** 發射：沿著路線送出訊號。路線要從現在的「看到」開始、到某個「想起來」結束。 */
  function fire(st, path) {
    if (st.stage !== 'play' || st.sig || !st.req) return false;
    if (path.length < 2 || path[0] !== st.req.cue || st.nodes[path[path.length - 1]].kind !== 'mem') return false;
    for (let p = 1; p < path.length; p++) if (!edge(st, path[p - 1], path[p])) return false;
    st.sig = { path: path.slice(), seg: 0, pos: 0, energy: 1, req: st.req.id };
    st.events.push({ type: 'fire' });
    return true;
  }
  function endSignal(st, type, extra = {}) {
    const s = st.sig; st.sig = null;
    st.events.push({ type, path: s.path, seg: s.seg, pos: s.pos, ...extra });
  }
  /** 放一個斑塊或糾結（第 3、4 關）。 */
  function place(st, b) {
    if (b[0] === 'p') { const e = edge(st, b[1], b[2]); if (!e || e.plaque) return false; e.plaque = true; e.plaqueT = 0; st.events.push({ type: 'block', kind: 'plaque', at: e.k }); }
    else { const n = st.nodes[b[1]]; if (!n || n.tangle) return false; n.tangle = true; n.tangleT = 0; st.events.push({ type: 'block', kind: 'tangle', at: n.id }); }
    st.blocks++;
    return true;
  }
  /** 最後一關：挑一條「現在最常走」的路放障礙，但每一組記憶都要還有一條走得到的路。 */
  function dynamicBlock(st) {
    const n = st.lv.cues.length, tries = [];
    const k = Math.floor(st.rng() * n);
    for (let q = 0; q < n; q++) {
      const kk = (k + q) % n, best = bestPath(st, `c${kk}`, `m${kk}`); if (!best) continue;
      const mids = best.slice(1, -1);
      const segs = []; for (let p = 1; p < best.length; p++) segs.push(edge(st, best[p - 1], best[p]));
      // 優先：路中間的神經元打結，或很粗的路長斑塊
      const strong = segs.filter((e) => st.nodes[e.a].kind === 'n' && st.nodes[e.b].kind === 'n').sort((x, y) => y.w - x.w);
      if (st.blocks % 2 === 0) for (const e of strong) tries.push(['p', e.a, e.b]);
      for (const id of mids.slice().sort(() => st.rng() - 0.5)) tries.push(['t', id]);
      if (st.blocks % 2 === 1) for (const e of strong) tries.push(['p', e.a, e.b]);
    }
    for (const b of tries) {
      const undo = b[0] === 'p' ? edge(st, b[1], b[2]) : st.nodes[b[1]];
      if (b[0] === 'p' ? undo.plaque : undo.tangle) continue;
      if (b[0] === 'p') undo.plaque = true; else undo.tangle = true;
      let ok = true;
      for (let q = 0; q < n && ok; q++) { const p = bestPath(st, `c${q}`, `m${q}`); ok = !!p && pathLoss(st, p) <= 0.9; }
      if (b[0] === 'p') undo.plaque = false; else undo.tangle = false;
      if (ok) return place(st, b);
    }
    return false;
  }
  /** 往前算 dt 秒。發生的事放進 st.events（畫面拿去做音效、飄字）。 */
  function step(st, dt) {
    if (st.stage !== 'play') return st;
    st.t += dt;
    // 斑塊長出來的地方，那段路慢慢變成 0（訊號過不去）
    for (const k in st.edges) {
      const e = st.edges[k];
      e.glow = Math.max(0, e.glow - dt * 1.5);
      if (e.plaque) { e.plaqueT += dt; e.w = Math.max(0, e.w - dt * 0.8); }
      else if (st.lv.decay && st.t - e.last > IDLE && e.w > FLOOR) e.w = Math.max(FLOOR, e.w - DECAY * dt);
    }
    for (const id in st.nodes) if (st.nodes[id].tangle) st.nodes[id].tangleT += dt;
    // 請求
    if (!st.req) {
      st.wait -= dt;
      if (st.wait <= 0) newRequest(st);
    } else {
      st.req.left -= dt;
      if (st.req.left <= 0) {
        if (st.sig) endSignal(st, 'cut');
        st.hearts--; st.timeouts++; st.req = null; st.wait = 1.4;
        st.events.push({ type: 'timeout' });
        if (st.hearts <= 0) { st.stage = 'lose'; st.events.push({ type: 'lose' }); return st; }
      }
    }
    // 訊號
    let budget = dt;
    while (st.sig && budget > 0) {
      const s = st.sig, a = s.path[s.seg], b = s.path[s.seg + 1], e = edge(st, a, b);
      if (e.plaque && s.pos >= e.len * 0.5 - 1) { endSignal(st, 'plaque', { at: e.k }); break; }
      const v = speed(Math.max(e.w, 0.05)), lossPer = LOSS / (e.w + 0.15);
      let move = Math.min(v * budget, e.len - s.pos);
      if (e.plaque) move = Math.min(move, Math.max(0, e.len * 0.5 - s.pos));
      // 亮度不夠走完這一步：在半路熄掉
      if (move * lossPer >= s.energy) { s.pos += s.energy / lossPer; s.energy = 0; e.w = Math.min(1, e.w + GAIN * 0.5); e.last = st.t; endSignal(st, 'fizzle', { at: e.k }); break; }
      s.energy -= move * lossPer; s.pos += move; budget -= move / v;
      e.last = st.t; e.glow = 1;
      if (e.plaque && s.pos >= e.len * 0.5 - 1) { endSignal(st, 'plaque', { at: e.k }); break; }
      if (s.pos >= e.len - 1e-6) {
        e.w = Math.min(1, e.w + GAIN);                    // 一起用的連結變強
        s.seg++; s.pos = 0;
        const at = s.path[s.seg], node = st.nodes[at];
        if (node.kind === 'mem') {
          if (at === st.req.mem) {
            st.sig = null; st.done++; st.req = null; st.wait = GAP;
            st.events.push({ type: 'recall', mem: at, path: s.path });
            if (st.done >= st.lv.need) { st.stage = 'win'; st.events.push({ type: 'win' }); return st; }
            const sc = st.lv.script && st.lv.script[st.done];
            if (sc) sc.forEach((b2) => place(st, b2));
            if (st.lv.dynamic && st.blocks < st.lv.dynamic) dynamicBlock(st);
          } else endSignal(st, 'wrong', { mem: at });
          break;
        }
        if (node.tangle) { endSignal(st, 'tangle', { at }); break; }
        st.events.push({ type: 'hop', at });
      }
    }
    return st;
  }
  const popEvents = (st) => st.events.splice(0, st.events.length);

  /** 從頭到尾跑一關（沒有畫面）。agent(st) 在「沒有訊號在飛、有請求」時被問：回傳 { delay, path } 或 null（什麼都不做）。 */
  function simulate(i, agent, rng = Math.random, dt = 1 / 30, maxT = 400) {
    const st = create(i, rng);
    let plan = null;
    while (st.stage === 'play' && st.t < maxT) {
      step(st, dt);
      const ev = popEvents(st);
      if (ev.some((x) => ['timeout', 'recall', 'request'].includes(x.type))) plan = null;
      if (ev.some((x) => ['fizzle', 'plaque', 'tangle', 'wrong'].includes(x.type))) { agent.failed?.(st, ev); plan = null; }
      if (st.stage !== 'play') break;
      if (st.req && !st.sig) {
        if (!plan) { const p = agent(st); plan = p ? { ...p, req: st.req.id } : { never: true }; }
        if (plan.never) continue;
        plan.delay -= dt;
        if (plan.delay <= 0 && plan.req === st.req.id) { fire(st, plan.path); plan = null; }
      }
    }
    return { result: st.stage, t: st.t, done: st.done, hearts: st.hearts, st };
  }
  /** 隊長示範：看一眼就畫最省亮度的路；如果每條路都太細，就照最好的路一直練。 */
  function autopilot(st) {
    const p = bestPath(st, st.req.cue, st.req.mem);
    return p ? { delay: 0.45 + 0.16 * p.length, path: p } : null;
  }

  // ---------- 教小小 AI ----------
  // 每條連線的粗細（權重）是 0、1、2、3；水果的特徵是 1（有）或 0（沒有）。
  // 每種水果的分數 = 有的特徵 × 那條線的權重，加起來；分數最高的就是小小 AI 的答案（一樣高就是用猜的）。
  const FEATS = ['red', 'yellow', 'round', 'long'];
  const FRUITS = { apple: ['red', 'round'], banana: ['yellow', 'long'], lemon: ['yellow', 'round'] };
  const WMAX = 3;
  const MISSIONS = [
    { id: 'two', feats: ['red', 'yellow'], outs: ['apple', 'banana'], cards: ['apple', 'banana'] },
    { id: 'three', feats: ['red', 'yellow', 'round', 'long'], outs: ['apple', 'banana', 'lemon'], cards: ['apple', 'banana', 'lemon'] },
    { id: 'fix', feats: ['red', 'yellow', 'round', 'long'], outs: ['apple', 'banana', 'lemon'], cards: ['apple', 'banana', 'lemon'] },
  ];
  // 第 3 個任務：一個已經教好的小小 AI，每一回合把幾條線剪斷（權重變 0）
  const TRAINED = { 'red>apple': 3, 'round>apple': 1, 'yellow>banana': 1, 'long>banana': 3, 'yellow>lemon': 2, 'round>lemon': 2 };
  const BREAKS = [['red>apple'], ['long>banana'], ['yellow>lemon', 'round>lemon']];
  const wkey = (f, o) => `${f}>${o}`;
  function scores(weights, fruit, outs) {
    const has = FRUITS[fruit];
    return outs.map((o) => has.reduce((s, f) => s + (weights[wkey(f, o)] || 0), 0));
  }
  /** 小小 AI 的答案：{ pick 它說的水果, sure 是不是真的比別的高（一樣高就是猜的）, s 每種水果的分數 } */
  function classify(weights, fruit, outs) {
    const s = scores(weights, fruit, outs), top = Math.max(...s), at = s.indexOf(top);
    const ties = s.filter((v) => v === top).length;
    return { pick: outs[at], sure: ties === 1 && top > 0, s };
  }
  /** 考試：每張卡都要「答對而且比別的高」才算對。 */
  function exam(weights, m) {
    const M = MISSIONS[m];
    const rows = M.cards.map((card) => { const c = classify(weights, card, M.outs); return { card, ...c, ok: c.pick === card && c.sure }; });
    return { rows, pass: rows.every((r) => r.ok), right: rows.filter((r) => r.ok).length };
  }
  function brokenWeights(round) { const w = { ...TRAINED }; for (const k of BREAKS[round]) w[k] = 0; return w; }
  const cycle = (v) => (v + 1) % (WMAX + 1);

  // ---------- 紀錄卡（年份都查證過） ----------
  const RECORDS = [
    { id: 'alz', year: 1906 },     // 阿茲海默醫師在顯微鏡下看到斑塊和糾結
    { id: 'hebb', year: 1949 },    // 赫布：一起用的連結會變強
    { id: 'perceptron', year: 1958 }, // 羅森布拉特的感知器：第一個會用權重學習的類神經網路機器
    { id: 'nobel', year: 2024 },   // 霍普菲爾德和辛頓因為類神經網路得到諾貝爾物理獎
  ];

  const api = { WORLD, COLX, ROWY, BASE, FLOOR, GAIN, DECAY, IDLE, LOSS, V0, GAP, HEARTS, CUE_ICO, MEM_ICO, LEVELS, level, ekey, create, edge, canAppend, segLoss, speed, pathLoss, pathTime, bestPath, newRequest, fire, place, dynamicBlock, step, popEvents, simulate, autopilot,
    FEATS, FRUITS, WMAX, MISSIONS, TRAINED, BREAKS, wkey, scores, classify, exam, brokenWeights, cycle, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BrainlinkModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
