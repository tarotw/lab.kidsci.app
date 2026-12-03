'use strict';
// 斑點鬣狗家族的規則和數字：耐力長跑追獵、叫同伴、以多勝少圍攻獅子、照女王家族的順序吃飯、咬碎骨頭（鬣狗家族），
// 再當一棵哨刺金合歡，派住在膨大刺裡的螞蟻趕走長頸鹿和大象（螞蟻保鑣樹）。純函式，可以用 node 測，畫面在 hyenaclan.js。
(function (root) {
  // ---------- 鬣狗家族：長跑追獵 ----------
  // 單位是公尺和秒（遊戲的設定，數字只保留真實的大小關係）。1 公尺／秒 = 時速 3.6 公里。
  const KMH = 3.6;
  const RUN = {
    ACC: 5,      // 按住「跑」：每秒快 5 公尺／秒
    DEC: 3.5,    // 放開：每秒慢 3.5 公尺／秒（一直不按就停下來）
    VMAX: 17.5,  // 最快大約時速 63 公里（真的鬣狗衝刺大約 60–65）
    LO: 11,      // 綠色「耐力區」：時速大約 40–52 公里，可以跑很久
    HI: 14.5,
  };
  const DRAIN_EASY = 0.004;   // 在耐力區或更慢：力氣每秒只少 0.4%
  const DRAIN_BASE = 0.04;    // 衝刺（超過耐力區）：每秒少 4%，再加上每多 1 公尺／秒多少 5%
  const DRAIN_PER = 0.05;
  const BITE_GAP = 4;         // 差 4 公尺以內才咬得到
  const TIRED_P = 0.3;        // 獵物的力氣剩 30% 以下才算「累了」，咬得住
  const KICK_GAP = 10, KICK_STAM = 0.15;   // 太早咬：被踢開 10 公尺、自己少 15% 力氣
  const PREY = {
    gnu: { hi: 17, lo: 6.5, drain: 0.065 },    // 角馬：一開始比鬣狗快，可是很快就累
    zebra: { hi: 16.5, lo: 7, drain: 0.052 },  // 斑馬：比較能跑
  };
  const ZEBRA_NEED = 10;      // 斑馬家族的爸爸會踢會咬，要 10 隻以上一起才擋得住（遊戲的設定，參考 10–25 隻的觀察）

  // ---------- 叫同伴（whoop）和圍攻獅子 ----------
  const CALL_T = 1.0;                 // 「嗚—喔！」叫一次要 1 秒
  const ARRIVE = [2.4, 3.4];          // 叫完以後，同伴幾秒後跑到（從遠處趕來）
  const PER_CALL = 2;                 // 每叫一次來 2 隻（還有同伴可以叫的話）
  const RATIO = 4;                    // 一隻母獅子要 4 隻鬣狗才搶得回來（遊戲的設定，見「給大人」）
  const EAT = 0.03;                   // 每隻獅子每秒吃掉獵物的 3%
  const MALE_T = 5;                   // 公獅子走過來要 5 秒，沒退開就會被撲到
  const MALE_EAT_T = 3;               // 退開以後公獅子吃 3 秒就走了，留下骨頭
  const RANK_T = 30, RANK_FIGHTS = 3, RANK_LOCK = 1.2;   // 誰先吃：30 秒內排好；吵 3 次就失敗；吵一次停 1.2 秒

  const LEVELS = [
    { id: 'gnu', phases: ['chase'], prey: 'gnu', gap0: 25, lost: 100, clan0: 2, pool: 0 },
    { id: 'lions', phases: ['mob'], clan0: 3, pool: 7, lions: 2, food0: 1 },
    { id: 'rank', phases: ['rank'] },
    { id: 'zebra', phases: ['call', 'chase'], prey: 'zebra', gap0: 30, lost: 110, clan0: 4, pool: 10, callT: 14 },
    { id: 'night', phases: ['chase', 'mob', 'male', 'bones'], prey: 'gnu', gap0: 30, lost: 95, clan0: 2, mobClan: 5, pool: 9, lions: 3, food0: 1, bones: [3, 4, 5] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  // 女王家族：同一個媽媽的孩子排在媽媽正後面，比下一個媽媽還前面；最小的孩子排在姊姊前面；從別的家族搬來的公鬣狗排最後
  const CLAN = [
    { id: 'queen', fam: 'a', kid: false, rank: 1 },
    { id: 'little', fam: 'a', kid: true, rank: 2 },     // 女王最小的孩子
    { id: 'big', fam: 'a', kid: true, rank: 3 },        // 女王比較大的女兒
    { id: 'mom2', fam: 'b', kid: false, rank: 4 },
    { id: 'kid2', fam: 'b', kid: true, rank: 5 },
    { id: 'male', fam: 'x', kid: false, rank: 6 },      // 從別的家族搬來的公鬣狗
  ];
  const RANK_ORDER = CLAN.slice().sort((a, b) => a.rank - b.rank).map((c) => c.id);

  function start(i) {
    const lv = level(i);
    const s = { lv: i, pi: 0, phase: lv.phases[0], t: 0, pt: 0, result: null,
      v: 0, stam: 1, x: 0, px: lv.gap0 || 0, pv: lv.prey ? PREY[lv.prey].hi : 0, pp: 1, kicks: 0,
      clan: lv.clan0 || 0, pool: lv.pool || 0, pending: [], calling: 0, calls: 0,
      lions: 0, food: 0, maleT: 0, retreat: false, waitT: 0, bones: (lv.bones || []).slice(), bites: 0,
      next: 0, fights: 0, lock: 0, eaten: [], stamEnd: null };
    enter(s, lv);
    return s;
  }
  const gap = (s) => s.px - s.x;
  /** 進入某個階段時的準備。 */
  function enter(s, lv) {
    s.pt = 0;
    if (s.phase === 'chase') { s.v = Math.max(s.v, 8); }
    if (s.phase === 'mob') { s.lions = lv.lions; s.food = lv.food0; if (lv.mobClan) s.clan = Math.max(s.clan, lv.mobClan); s.pending = []; s.calling = 0; }
    if (s.phase === 'male') { s.maleT = 0; s.retreat = false; s.waitT = 0; }
  }
  function nextPhase(s) {
    const lv = level(s.lv);
    s.pi++;
    if (s.pi >= lv.phases.length) { s.result = 'ok'; return; }
    s.phase = lv.phases[s.pi]; enter(s, lv);
  }
  const canCall = (s) => (s.phase === 'mob' || s.phase === 'call') && s.calling <= 0 && s.pool > 0 && !s.result;
  /** 「嗚—喔！」叫同伴：叫的這 1 秒什麼都不能做，叫完以後同伴從遠處跑過來。 */
  function call(s) {
    if (!canCall(s)) return false;
    s.calling = CALL_T; s.calls++;
    return true;
  }
  function stepCall(s, dt) {
    if (s.calling > 0) {
      s.calling -= dt;
      if (s.calling <= 0) {
        const n = Math.min(PER_CALL, s.pool); s.pool -= n;
        for (let k = 0; k < n; k++) s.pending.push(s.t + ARRIVE[k % ARRIVE.length]);
      }
    }
    for (let k = s.pending.length - 1; k >= 0; k--) if (s.t >= s.pending[k]) { s.pending.splice(k, 1); s.clan++; }
  }
  const mobNeed = (s) => s.lions * RATIO;
  /** 一起圍上去！有公獅子、或鬣狗不夠多，就會被打跑。 */
  function mob(s) {
    if (s.result) return null;
    if (s.phase === 'male') { s.result = 'male'; return s.result; }
    if (s.phase !== 'mob') return null;
    if (s.clan < mobNeed(s)) { s.result = 'few'; return s.result; }
    nextPhase(s);
    return 'ok';
  }
  function retreat(s) {
    if (s.phase !== 'male' || s.retreat || s.result) return false;
    s.retreat = true; return true;
  }
  /** 咬：追獵時，差 4 公尺以內才咬得到；獵物還有力氣會被踢開。啃骨頭時，一口一口咬碎。 */
  function bite(s) {
    if (s.result) return null;
    if (s.phase === 'bones') {
      const i = s.bones.findIndex((b) => b > 0); if (i < 0) return null;
      s.bones[i]--; s.bites++;
      if (s.bones.every((b) => b <= 0)) nextPhase(s);
      return s.bones[i] <= 0 ? 'crack' : 'crunch';
    }
    if (s.phase !== 'chase') return null;
    if (gap(s) > BITE_GAP) return 'far';
    if (s.pp > TIRED_P) { s.px += KICK_GAP; s.stam = Math.max(0, s.stam - KICK_STAM); s.kicks++; if (s.stam <= 0) s.result = 'tired'; return 'kick'; }
    const lv = level(s.lv);
    if (lv.prey === 'zebra' && s.clan < ZEBRA_NEED) { s.result = 'stallion'; return s.result; }
    s.stamEnd = s.stam; s.v = 0;
    nextPhase(s);
    return 'catch';
  }
  /** 開始追斑馬（叫同伴的時間結束也會自動開始）。 */
  function go(s) { if (s.phase !== 'call' || s.result) return false; nextPhase(s); return true; }
  /** 誰先吃：點下一隻該吃的鬣狗。點錯會吵架。 */
  function pick(s, id) {
    if (s.phase !== 'rank' || s.result || s.lock > 0) return null;
    if (RANK_ORDER[s.next] === id) {
      s.eaten.push(id); s.next++;
      if (s.next >= RANK_ORDER.length) nextPhase(s);
      return 'ok';
    }
    if (s.eaten.includes(id)) return 'done';
    s.fights++; s.lock = RANK_LOCK;
    if (s.fights >= RANK_FIGHTS) s.result = 'fight';
    return 'fight';
  }
  /** 往前算 dt 秒。input.run：按住跑。會直接改 s（遊戲每秒算 120 次）。 */
  function step(s, input, dt) {
    if (s.result) return s;
    const lv = level(s.lv);
    s.t += dt; s.pt += dt;
    stepCall(s, dt);
    if (s.phase === 'chase') {
      const run = !!input.run;
      s.v = run ? Math.min(RUN.VMAX, s.v + RUN.ACC * dt) : Math.max(0, s.v - RUN.DEC * dt);
      const drain = s.v <= RUN.HI ? DRAIN_EASY : DRAIN_BASE + DRAIN_PER * (s.v - RUN.HI);
      s.stam = Math.max(0, s.stam - drain * dt);
      const P = PREY[lv.prey];
      s.pp = Math.max(0, s.pp - P.drain * dt);
      s.pv = P.lo + (P.hi - P.lo) * s.pp;
      s.x += s.v * dt; s.px += s.pv * dt;
      if (s.stam <= 0) s.result = 'tired';
      else if (gap(s) >= lv.lost) s.result = 'lost';
      else if (s.pt > 70) s.result = 'lost';
    } else if (s.phase === 'call') {
      if (s.pt >= lv.callT) nextPhase(s);
    } else if (s.phase === 'mob') {
      s.food = Math.max(0, s.food - EAT * s.lions * dt);
      if (s.food <= 0) s.result = 'eaten';
    } else if (s.phase === 'male') {
      if (s.retreat) { s.waitT += dt; s.food = Math.max(0, s.food - 0.25 * dt); if (s.waitT >= MALE_EAT_T) nextPhase(s); }
      else { s.maleT += dt; if (s.maleT >= MALE_T) s.result = 'charge'; }
    } else if (s.phase === 'rank') {
      s.lock = Math.max(0, s.lock - dt);
      if (s.pt >= RANK_T) s.result = 'late';
    }
    return s;
  }
  /** 星星：還剩多少力氣、獵物還剩多少、吵了幾次。 */
  function stars(s) {
    if (s.result !== 'ok') return 0;
    const lv = level(s.lv);
    const byStam = (v) => (v >= 0.5 ? 3 : v >= 0.3 ? 2 : 1);
    const byFood = (v) => (v >= 0.6 ? 3 : v >= 0.35 ? 2 : 1);
    if (lv.id === 'gnu' || lv.id === 'zebra') return byStam(s.stamEnd ?? s.stam);
    if (lv.id === 'lions') return byFood(s.foodEnd ?? s.food);
    if (lv.id === 'rank') return 3 - Math.min(2, s.fights);
    const f = s.foodEnd ?? 0; return f >= 0.35 ? 3 : f >= 0.18 ? 2 : 1;   // 最後一關：圍攻成功時獵物還剩多少
  }

  /** 隊長示範（也是「照對的做法」的模擬玩家）：耐力區穩穩跑，獵物累了才衝刺、靠近再咬；叫夠同伴再圍攻；公獅子來就退開。 */
  function autopilot(s) {
    const lv = level(s.lv), out = { run: false };
    if (s.phase === 'chase') {
      const tired = s.pp <= TIRED_P + 0.04;
      const target = tired && s.stam > 0.3 ? 16 : 12.8;
      out.run = s.v < target;
      if (gap(s) <= BITE_GAP - 0.5 && s.pp <= TIRED_P) out.bite = true;
    } else if (s.phase === 'call') {
      if (s.clan + s.pending.length < ZEBRA_NEED + 1) out.call = true; else if (s.clan >= ZEBRA_NEED) out.go = true;
    } else if (s.phase === 'mob') {
      if (s.clan + s.pending.length < mobNeed(s)) out.call = true;
      else if (s.clan >= mobNeed(s)) out.mob = true;
    } else if (s.phase === 'male') out.retreat = true;
    else if (s.phase === 'bones') out.bite = s.pt > 0.25 * (s.bites + 1);
    else if (s.phase === 'rank') { if (s.lock <= 0 && s.pt > 0.9 * (s.next + 1)) out.pick = RANK_ORDER[s.next]; }
    return out;
  }
  /** 從頭到尾跑一次：policy(s, dt) 回傳 {run, bite, call, mob, go, retreat, pick}。 */
  function simulate(i, policy, dt = 1 / 60) {
    const s = start(i);
    for (let k = 0; k < 60 * 120 && !s.result; k++) {
      const inp = policy(s, dt) || {};
      if (inp.call) call(s);
      if (inp.go) go(s);
      if (inp.mob) { const r = mob(s); if (s.result) break; if (r === 'ok') s.foodEnd = s.food; }
      if (inp.retreat) retreat(s);
      if (inp.pick) pick(s, inp.pick);
      if (inp.bite) bite(s);
      if (s.result) break;
      step(s, inp, dt);
    }
    if (!s.result) s.result = 'timeout';
    return s;
  }

  // ---------- 螞蟻保鑣樹（哨刺金合歡） ----------
  // 六根樹枝：低、中、高各兩根。訪客吃得到的高度不一樣；要幾隊螞蟻才趕得走也不一樣（遊戲的設定）。
  const BRANCHES = [
    { tier: 'low', side: -1 }, { tier: 'low', side: 1 },
    { tier: 'mid', side: -1 }, { tier: 'mid', side: 1 },
    { tier: 'high', side: -1 }, { tier: 'high', side: 1 },
  ];
  const VISITORS = {
    calf: { reach: ['low', 'mid'], eat: 0.12, need: 1 },               // 長頸鹿寶寶：很怕螞蟻
    giraffe: { reach: ['mid', 'high'], eat: 0.14, need: 2 },    // 大長頸鹿：比較不怕，要兩隊
    elephant: { reach: ['low', 'mid'], eat: 0.24, need: 1 },    // 大象：螞蟻會爬進鼻子，一隊就怕
  };
  const WALK_T = 2.2;      // 訪客走過來要 2.2 秒（樹枝上會先出現「！」）
  const ANT_T = 0.9;       // 一隊螞蟻爬到另一根樹枝要 0.9 秒
  const STING_T = 0.6;     // 螞蟻夠多，咬 0.6 秒訪客就跑走
  const STAY_T = 9;        // 沒被趕走的訪客最多吃 9 秒
  const FAIL_LEAVES = 0.4; // 葉子剩不到 40% 就撐不過去
  const SEASONS = [
    { id: 'calves', len: 30, squads: 2, visits: [[1, 'calf', 2], [6, 'calf', 1], [11, 'giraffe', 4], [16, 'calf', 3], [20, 'calf', 0], [24, 'giraffe', 5]] },
    { id: 'elephants', len: 40, squads: 3, visits: [[1, 'elephant', 0], [6, 'calf', 3], [10, 'giraffe', 5], [15, 'elephant', 1], [20, 'giraffe', 4], [24, 'elephant', 2], [29, 'calf', 3], [33, 'elephant', 0]] },
    { id: 'drought', len: 45, squads: 3, visits: [[1, 'giraffe', 4], [5, 'elephant', 1], [10, 'calf', 2], [14, 'elephant', 0], [18, 'giraffe', 5], [22, 'elephant', 3], [26, 'calf', 2], [30, 'elephant', 1], [34, 'calf', 3], [38, 'elephant', 0], [41, 'calf', 3]] },
    { id: 'noants', len: 16, squads: 0, visits: [[0.5, 'elephant', 0], [1.5, 'giraffe', 5], [3, 'elephant', 2], [4.5, 'calf', 3], [6, 'elephant', 1], [7, 'giraffe', 4]] },
  ];
  const season = (i) => { const z = SEASONS[i]; if (!z) throw new RangeError('season'); return z; };
  function treeStart(i) {
    const z = season(i);
    const squads = Array.from({ length: z.squads }, (_, k) => ({ at: [0, 1, 2][k] ?? 0, to: [0, 1, 2][k] ?? 0, move: 0, moved: -k }));
    return { si: i, t: 0, leaves: BRANCHES.map(() => 1), squads, visitors: [], next: 0, result: null, repelled: {}, seen: {}, broke: 0, taps: 0 };
  }
  const treeLeaves = (ts) => ts.leaves.reduce((a, b) => a + b, 0) / ts.leaves.length;
  const antsAt = (ts, b) => ts.squads.filter((q) => q.at === b && q.move <= 0).length;
  /** 點一根樹枝：派一隊螞蟻過去。先派沒在打架的那隊，再派最久沒動的那隊。 */
  function sendAnts(ts, b) {
    if (ts.result || !BRANCHES[b] || !ts.squads.length) return null;
    ts.taps++;
    const busy = (q) => ts.visitors.some((v) => v.b === q.to && v.state === 'eat');
    const cand = ts.squads.filter((q) => q.to !== b);
    if (!cand.length) return null;
    cand.sort((p, q) => (busy(p) - busy(q)) || (p.moved - q.moved));
    const q = cand[0];
    q.to = b; q.move = ANT_T; q.moved = ts.t;
    return q;
  }
  function treeStep(ts, dt) {
    if (ts.result) return ts;
    const z = season(ts.si);
    ts.t += dt;
    while (ts.next < z.visits.length && ts.t >= z.visits[ts.next][0]) {
      const [, kind, b] = z.visits[ts.next++];
      ts.visitors.push({ kind, b, state: 'walk', t: 0, sting: 0 });
    }
    for (const q of ts.squads) if (q.move > 0) { q.move -= dt; if (q.move <= 0) { q.at = q.to; q.move = 0; } }
    for (const v of ts.visitors) {
      if (v.state === 'gone' || v.state === 'flee') { v.t += dt; continue; }
      v.t += dt;
      if (v.state === 'walk') { if (v.t >= WALK_T) { v.state = 'eat'; v.t = 0; ts.seen[v.kind] = true; } continue; }
      const V = VISITORS[v.kind];
      if (antsAt(ts, v.b) >= V.need) {
        v.sting += dt;
        if (v.sting >= STING_T) { v.state = 'flee'; v.t = 0; ts.repelled[v.kind] = (ts.repelled[v.kind] || 0) + 1; continue; }
      } else v.sting = Math.max(0, v.sting - dt);
      ts.leaves[v.b] = Math.max(0, ts.leaves[v.b] - V.eat * dt);
      if (ts.leaves[v.b] <= 0 || v.t >= STAY_T) {
        // 這根吃光了：換到另一根吃得到、還有葉子的樹枝
        const nb = BRANCHES.map((br, k) => k).filter((k) => k !== v.b && V.reach.includes(BRANCHES[k].tier) && ts.leaves[k] > 0.05);
        if (ts.leaves[v.b] <= 0 && v.kind === 'elephant') ts.broke++;
        if (nb.length && v.t < STAY_T) { v.b = nb[0]; v.sting = 0; }
        else { v.state = 'gone'; v.t = 0; }
      }
    }
    if (treeLeaves(ts) < FAIL_LEAVES) ts.result = 'bare';
    else if (ts.t >= z.len) ts.result = 'ok';
    return ts;
  }
  const treeStars = (ts) => (ts.result !== 'ok' ? 0 : treeLeaves(ts) >= 0.8 ? 3 : treeLeaves(ts) >= 0.6 ? 2 : 1);
  /** 照對的做法：訪客一出現「！」，就派夠的螞蟻到那根樹枝。 */
  function treeAutopilot(ts) {
    const out = [];
    const plan = ts.squads.map((q) => q.to);
    for (const v of ts.visitors) {
      if (v.state !== 'walk' && v.state !== 'eat') continue;
      const need = VISITORS[v.kind].need, have = plan.filter((b) => b === v.b).length;
      for (let k = have; k < need; k++) { out.push(v.b); plan[plan.findIndex((b) => b !== v.b)] = v.b; }
    }
    return out;
  }
  function treeSimulate(i, policy, dt = 1 / 60) {
    const ts = treeStart(i);
    for (let k = 0; k < 60 * 120 && !ts.result; k++) { for (const b of policy(ts, dt) || []) sendAnts(ts, b); treeStep(ts, dt); }
    return ts;
  }

  const api = { KMH, RUN, DRAIN_EASY, DRAIN_BASE, DRAIN_PER, BITE_GAP, TIRED_P, KICK_GAP, KICK_STAM, PREY, ZEBRA_NEED, CALL_T, ARRIVE, PER_CALL, RATIO, EAT, MALE_T, MALE_EAT_T, RANK_T, RANK_FIGHTS, RANK_LOCK, LEVELS, level, CLAN, RANK_ORDER,
    start, gap, canCall, call, mob, mobNeed, retreat, bite, go, pick, step, stars, autopilot, simulate,
    BRANCHES, VISITORS, WALK_T, ANT_T, STING_T, STAY_T, FAIL_LEAVES, SEASONS, season, treeStart, treeLeaves, antsAt, sendAnts, treeStep, treeStars, treeAutopilot, treeSimulate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HyenaclanModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
