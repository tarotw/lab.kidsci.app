'use strict';
// 臭鼬的規則和數字：敵人靠近時先警告（跺腳 → 豎尾巴 → 假衝刺 →（斑臭鼬）倒立），真的不走才轉身噴；
// 臭液很珍貴、噴完要好幾天才補滿；噴霧會被風吹、逆風會噴到自己；大鵰鴞聞不到臭味，要躲進洞裡（先警告，再噴），
// 再到除臭化學實驗室：番茄汁、清水、克雷鮑姆配方，看硫醇和硫代乙酸酯怎麼變（除臭實驗室）。純函式，可以用 node 測，畫面在 skunkspray.js。
(function (root) {
  // ---------- 先警告，再噴 ----------
  // 距離單位是公尺（遊戲的設定，畫面放大了臭鼬和動物），時間是秒。臭鼬站在 x = 0，牠的洞就在身後。
  const SPAWN = 7;      // 敵人從左右 7 公尺外走進來
  const SIGHT = 6;      // 6 公尺以內，晚上也看得到臭鼬黑白分明的警告
  const RANGE = 3;      // 臭液大約噴 3 公尺（約 10 英尺）
  const BITE = 0.6;     // 靠到這麼近就被咬
  const DOOR = 0.95;    // 躲在洞裡時，敵人會守在洞口這裡
  const WARN_TIME = 0.7, SPRAY_TIME = 0.6, HIDE_TIME = 0.35;   // 一個動作要幾秒（做的時候不能做別的）
  const PAUSE = 0.7;    // 看到警告，敵人會愣住幾秒
  const WARNS = ['stomp', 'tail', 'charge', 'hand'];           // 警告的順序；倒立只有斑臭鼬會
  const COST = { stream: 1, mist: 2 };                         // 一次用掉幾格臭液（遊戲的設定）
  const CAP = 5;                                               // 臭液最多 5 格
  const CIRCLE = 3.2, DIVE = 1.1;                              // 大鵰鴞：盤旋幾秒才撲下來、撲下來要幾秒
  const DIG_TIME = 6;                                          // 第 5 關：挖完黃蜂窩要按住幾秒
  // bold：要看到幾個警告才會走（99＝怎麼警告都不走，一定要噴）
  const KINDS = {
    kid: { speed: 0.8, bold: 1 },       // 好奇的人
    fox: { speed: 1.0, bold: 2 },       // 狐狸
    coyote: { speed: 1.1, bold: 4 },    // 郊狼：條紋臭鼬只有 3 種警告，嚇不走；斑臭鼬加上倒立就夠了
    dog: { speed: 1.35, bold: 99 },     // 好奇的狗：一直衝過來
    bobcat: { speed: 1.05, bold: 99 },  // 山貓
    owl: { fly: true },                 // 大鵰鴞：從天上來，聞不到臭味
  };
  // 每一關：skunk 條紋臭鼬／斑臭鼬（多一個倒立）、ammo 開始有幾格臭液、par 剩幾格以上拿星星、wind 風（正的＝從左往右吹）、
  // wave：[幾秒出現, 哪一邊（-1 左、1 右）, 種類]；den 可以躲洞；dig 要挖黃蜂窩；dawn 幾秒天亮
  const LEVELS = [
    { id: 'warn', skunk: 'striped', ammo: 3, par: 2, wind: 0, wave: [[0.5, 1, 'fox'], [9, -1, 'dog']] },
    { id: 'save', skunk: 'striped', ammo: 4, par: 1, wind: 0, wave: [[0.5, -1, 'kid'], [6.5, 1, 'fox'], [13, -1, 'coyote'], [13.3, -1, 'coyote'], [13.6, -1, 'coyote'], [22.5, 1, 'dog']] },
    { id: 'wind', skunk: 'striped', ammo: 4, par: 1, wind: 1, wave: [[0.5, -1, 'fox'], [7, 1, 'coyote'], [7.4, 1, 'coyote'], [7.8, 1, 'coyote'], [16.5, -1, 'dog'], [24, 1, 'kid']] },
    { id: 'owl', skunk: 'striped', ammo: 3, par: 1, wind: 0, den: true, wave: [[0.5, 1, 'fox'], [7.5, 0, 'owl'], [12.5, -1, 'dog'], [21, 0, 'owl'], [21.5, 1, 'coyote']] },
    { id: 'oregon', skunk: 'spotted', ammo: 3, par: 1, wind: 0, den: true, dig: true, dawn: 62, wave: [[3, 1, 'coyote'], [13, -1, 'fox'], [20, 0, 'owl'], [28, 1, 'bobcat'], [38, -1, 'coyote'], [45, 0, 'owl']] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const warnsOf = (i) => (level(i).skunk === 'spotted' ? 4 : 3);

  function start(i) {
    const l = level(i);
    return {
      t: 0, ammo: l.ammo, face: 1, busy: 0, act: null, actSide: 1, mode: 'stream', hidden: false, nest: 0, digging: false,
      foes: [], next: 0, res: null, endT: 0, uid: 0,
      sprays: 0, hits: 0, wasted: 0, early: 0, warned: 0, scared: 0, owlMiss: 0, events: [],
    };
  }
  const alive = (f) => f.state === 'come' || f.state === 'wait';
  const ground = (s) => s.foes.filter((f) => !f.fly && alive(f));
  const owlOf = (s) => s.foes.find((f) => f.fly && (f.state === 'circle' || f.state === 'dive'));
  /** 最近、還在靠近的地上敵人（看得到的優先）。 */
  function nearest(s, side = 0) {
    let best = null;
    for (const f of ground(s)) if ((!side || f.side === side) && (!best || Math.abs(f.x) < Math.abs(best.x))) best = f;
    return best;
  }
  /** 這一邊下一個該做的警告是第幾個（看得到的敵人裡最少的那個）。 */
  function nextWarn(s, side) {
    const seen = ground(s).filter((f) => f.side === side && Math.abs(f.x) <= SIGHT);
    return seen.length ? Math.min(...seen.map((f) => f.warned)) : -1;
  }
  /** 逆風：往風吹來的方向噴。 */
  const upwind = (lvl, side) => lvl.wind * side < 0;
  const reach = (lvl, side, mode) => {
    const w = Math.abs(lvl.wind);
    if (mode === 'mist') return upwind(lvl, side) ? 0 : RANGE + 1.5 * w;   // 噴霧順風會飄得更遠
    return RANGE + (upwind(lvl, side) ? -0.8 * w : 0.4 * w);              // 水柱比較不怕風
  };

  /** 做一個動作。kind：warn（a＝第幾個警告）、spray（mode）、hide、dig（on）、target（side）。回傳結果字串，畫面用來說話。 */
  function act(s, kind, i, a) {
    const lvl = level(i);
    if (s.res) return 'over';
    if (kind === 'dig') { s.digging = !!a && !s.hidden && s.busy <= 0 && !!lvl.dig; return s.digging ? 'dig' : 'stop'; }
    if (s.busy > 0) return 'busy';
    if (kind === 'hide') {
      if (!lvl.den) return 'noden';
      s.hidden = !s.hidden; s.busy = HIDE_TIME; s.act = s.hidden ? 'in' : 'out'; s.digging = false;
      if (!s.hidden) for (const f of ground(s)) if (f.state === 'wait') { f.state = 'come'; f.pause = PAUSE; }   // 一出洞，守在門口的敵人愣一下
      s.events.push(s.hidden ? 'hide' : 'out');
      return s.act;
    }
    if (s.hidden) return 'hidden';
    s.digging = false;
    const owl = owlOf(s);
    if (kind === 'warn') {
      const side = (typeof a === 'object' && a.side) || (nearest(s) || {}).side || s.face;
      const w = typeof a === 'object' ? a.w : a;
      s.face = side; s.busy = WARN_TIME; s.act = WARNS[w]; s.actSide = side;
      if (w >= warnsOf(i)) return 'cant';
      if (!nearest(s, side) && owl) { s.events.push('owlwarn'); return 'owl'; }      // 對大鵰鴞警告：牠根本不理你
      const need = nextWarn(s, side);
      if (need < 0) { s.events.push('far'); return nearest(s, side) ? 'far' : 'none'; }
      if (need !== w) { s.events.push('order'); return 'order'; }
      let gone = 0;
      for (const f of ground(s)) {
        if (f.side !== side || Math.abs(f.x) > SIGHT || f.warned !== w) continue;
        f.warned++; f.pause = PAUSE; s.warned++;
        if (f.warned >= KINDS[f.kind].bold) { f.state = 'flee'; s.scared++; gone++; }
      }
      s.events.push(gone ? 'scared' : 'warned');
      return gone ? 'scared' : 'warned';
    }
    if (kind === 'spray') {
      const mode = (typeof a === 'object' && a.mode) || s.mode;
      const near = nearest(s, typeof a === 'object' && a.side ? a.side : 0);
      const side = (typeof a === 'object' && a.side) || (near ? near.side : -s.face);
      s.busy = SPRAY_TIME; s.act = 'spray'; s.actSide = side; s.face = -side;   // 轉身，屁股對準
      if (s.ammo < COST[mode]) { s.events.push('empty'); s.lastSpray = { mode, side, hit: 0, empty: true }; return 'empty'; }
      s.ammo -= COST[mode]; s.sprays++;
      if (mode === 'mist' && upwind(lvl, side)) {   // 逆風噴霧：全部吹回來
        s.res = 'self'; s.lastSpray = { mode, side, hit: 0, self: true }; s.events.push('self'); return 'self';
      }
      const r = reach(lvl, side, mode);
      const cand = ground(s).filter((f) => f.side === side && Math.abs(f.x) <= r).sort((p, q) => Math.abs(p.x) - Math.abs(q.x));
      const hit = mode === 'mist' ? cand : cand.slice(0, 1);
      for (const f of hit) {
        if (f.warned < warnsOf(i) && KINDS[f.kind].bold > f.warned) s.early++;   // 還沒警告完就噴
        f.state = 'sprayed';
      }
      s.hits += hit.length;
      if (!hit.length) { s.wasted++; s.events.push(owl && !near ? 'owlspray' : 'miss'); }
      else s.events.push('hit');
      s.lastSpray = { mode, side, hit: hit.length, reach: r };
      return hit.length ? 'hit' : owl && !near ? 'owl' : 'miss';
    }
    return 'none';
  }

  /** 往前算 dt 秒（直接改 s）。發生的事放進 s.events（畫面拿去放音效、粒子）。 */
  function step(s, dt, i) {
    const lvl = level(i);
    if (s.res) { s.endT += dt; return s; }
    s.t += dt;
    s.busy = Math.max(0, s.busy - dt);
    if (s.busy <= 0) s.act = null;
    // 敵人出場
    while (s.next < lvl.wave.length && lvl.wave[s.next][0] <= s.t) {
      const [, side, kind] = lvl.wave[s.next++];
      const K = KINDS[kind];
      if (K.fly) s.foes.push({ id: ++s.uid, kind, fly: true, side: 0, x: 0, state: 'circle', t: 0 });
      else s.foes.push({ id: ++s.uid, kind, side, x: side * SPAWN, state: 'come', warned: 0, pause: 0, t: 0 });
      s.events.push(K.fly ? 'owl' : 'enter');
    }
    for (const f of s.foes) {
      f.t += dt;
      if (f.fly) {
        if (f.state === 'circle' && f.t >= CIRCLE) { f.state = 'dive'; f.t = 0; s.events.push('dive'); }
        else if (f.state === 'dive' && f.t >= DIVE) {
          if (s.hidden) { f.state = 'gone'; s.owlMiss++; s.events.push('owlmiss'); }
          else { f.state = 'caught'; s.res = 'owl'; s.events.push('caught'); return s; }
        }
        continue;
      }
      const K = KINDS[f.kind];
      if (f.state === 'come') {
        if (f.pause > 0) { f.pause -= dt; continue; }
        const stopAt = s.hidden ? DOOR : BITE;
        f.x -= f.side * K.speed * dt;
        if (f.side * f.x <= stopAt) {
          f.x = f.side * stopAt;
          if (s.hidden) { f.state = 'wait'; s.events.push('door'); }
          else { s.res = 'bite'; s.biter = f.id; s.events.push('bite'); return s; }
        }
      } else if (f.state === 'wait' && !s.hidden) f.state = 'come';
      else if (f.state === 'flee' || f.state === 'sprayed') {
        f.x += f.side * (f.state === 'sprayed' ? 3.2 : 2.2) * dt;
        if (Math.abs(f.x) > SPAWN + 1) f.state = f.state === 'sprayed' ? 'gone-sprayed' : 'gone';
      }
    }
    // 第 5 關：挖黃蜂窩（夜裡黃蜂在睡覺）
    if (lvl.dig && s.digging && !s.hidden && s.busy <= 0) {
      const before = s.nest; s.nest = Math.min(1, s.nest + dt / DIG_TIME);
      if (before < 1 && s.nest >= 1) { s.digging = false; s.events.push('nest'); }
    }
    if (lvl.dawn && s.t >= lvl.dawn && s.nest < 1) { s.res = 'sting'; s.events.push('sting'); return s; }
    // 過關：全部的敵人都走了（第 5 關還要吃完黃蜂窩）
    const done = s.next >= lvl.wave.length && s.foes.every((f) => !(alive(f) || f.state === 'circle' || f.state === 'dive' || f.state === 'flee' || f.state === 'sprayed'));
    if (done && (!lvl.dig || s.nest >= 1)) { s.res = 'win'; s.events.push('win'); }
    return s;
  }

  /** 星星：過關 1 顆；先警告再噴（每次噴之前都把警告做完、沒有噴空）1 顆；臭液剩 par 格以上 1 顆。 */
  function stars(s, i) {
    if (s.res !== 'win') return 0;
    return 1 + (s.early === 0 && s.wasted === 0 ? 1 : 0) + (s.ammo >= level(i).par ? 1 : 0);
  }

  /** 隊長示範：大鵰鴞快撲下來就躲；警告做完還不走、進到射程就噴（兩隻一起、順風用噴霧）；沒事的時候挖黃蜂窩。回傳 [動作, 參數] 或 null。 */
  function autopilot(s, i) {
    const lvl = level(i), owl = owlOf(s);
    if (s.busy > 0) return null;
    const danger = owl && (owl.state === 'dive' || owl.t > CIRCLE - 1.5);
    if (owl && danger && !s.hidden) return ['hide'];
    if (s.hidden) return owl ? null : ['hide'];
    const f = nearest(s);
    if (f && Math.abs(f.x) <= SIGHT) {
      const w = nextWarn(s, f.side);
      if (w >= 0 && w < warnsOf(i)) return ['warn', { w, side: f.side }];
      // 同一邊一起來的一群（都要噴的）：順風、臭液夠，就等最後一隻也進到噴霧的射程，一次噴完
      const pack = ground(s).filter((g) => g.side === f.side && Math.abs(g.x) <= SIGHT && Math.abs(Math.abs(g.x) - Math.abs(f.x)) < 1.2);
      const useMist = pack.length >= 2 && !upwind(lvl, f.side) && s.ammo >= COST.mist;
      if (useMist) {
        const far = Math.max(...pack.map((g) => Math.abs(g.x)));
        if (far <= reach(lvl, f.side, 'mist') - 0.1 || Math.abs(f.x) <= BITE + 0.9) return ['spray', { mode: 'mist', side: f.side }];
      } else {
        const r = Math.min(reach(lvl, f.side, 'stream'), RANGE + 0.3) - 0.35;
        if (Math.abs(f.x) <= r || Math.abs(f.x) <= BITE + 0.8) return ['spray', { mode: 'stream', side: f.side }];
      }
      return lvl.dig && s.nest < 1 && Math.abs(f.x) > 4.5 ? ['dig', true] : null;
    }
    if (lvl.dig && s.nest < 1 && !owl) return s.digging ? null : ['dig', true];
    if (lvl.dig && owl && s.digging) return ['dig', false];
    return null;
  }
  /** 從頭到尾跑一次：policy(s) 回傳 [動作, 參數] 或 null。 */
  function simulate(i, policy = autopilot, dt = 1 / 60) {
    const s = start(i);
    for (let k = 0; k < 60 * 120 && !s.res; k++) {
      const p = policy(s, i);
      if (p) act(s, p[0], i, p[1]);
      step(s, dt, i);
      s.events.length = 0;
    }
    return s;
  }

  // ---------- 除臭化學實驗室 ----------
  // 小狗身上有兩種分子：硫醇（thiol，馬上就臭）和硫代乙酸酯（thioacetate，本來不太臭，碰到水會慢慢變成硫醇）。
  // 刷一刷的時候，刷到的分子依照用的東西改變（數字是遊戲的設定）：
  //   番茄汁：分子都不變，只是番茄味很重，鼻子很快「累了」（嗅覺疲勞），聞起來好像不臭了
  //   清水：硫代乙酸酯 → 硫醇（越洗越臭）
  //   克雷鮑姆配方（雙氧水＋小蘇打＋洗碗精）：硫醇被氧化成沒有味道的分子；硫代乙酸酯先變成硫醇再被氧化
  const MOLS = 26, ACE = 10;   // 一開始 26 個分子，其中 10 個是硫代乙酸酯
  const AGENTS = ['tomato', 'water', 'krebaum'];
  // 在小狗身上排好分子（座標 0–1，畫面再放到狗的身體上）；用固定的亂數，每次都一樣
  function washStart(seed = 7) {
    let r = seed;
    const rand = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    const mols = [];
    // 放在小狗身體的橢圓裡（太靠近別的分子就重抽，才不會疊在一起）
    for (let k = 0, guard = 0; k < MOLS && guard < 5000; guard++) {
      const x = 0.08 + rand() * 0.84, y = 0.1 + rand() * 0.8;
      if (((x - 0.5) / 0.42) ** 2 + ((y - 0.5) / 0.4) ** 2 > 1) continue;
      if (guard < 4000 && mols.some((m) => Math.hypot(m.x - x, (m.y - y) * 0.6) < 0.075)) continue;
      mols.push({ x, y, type: k < ACE ? 'ace' : 'thiol', p: 0 }); k++;
    }
    return { mols, nose: 1, tomato: 0, foam: 0, scrubbed: { tomato: 0, water: 0, krebaum: 0 }, made: { water: 0, ox: 0 } };
  }
  const count = (w, type) => w.mols.filter((m) => m.type === type).length;
  /** 真的臭味（0–100）：只有硫醇會臭。 */
  const realSmell = (w) => Math.round((100 * count(w, 'thiol')) / MOLS);
  /** 你聞到的臭味：真的臭味 × 鼻子還有多靈。 */
  const felt = (w) => Math.round(realSmell(w) * w.nose);
  /** 在 (x, y) 半徑 r 裡刷 amount（刷的長度，0–1 的座標單位）。回傳這次有幾個分子改變。 */
  function scrub(w, agent, x, y, r, amount) {
    if (!AGENTS.includes(agent) || amount <= 0) return 0;
    w.scrubbed[agent] += amount;
    let changed = 0;
    if (agent === 'tomato') { w.tomato = Math.min(1, w.tomato + amount * 1.5); w.nose = Math.max(0.15, w.nose - amount * 1.2); return 0; }
    for (const m of w.mols) {
      if (Math.hypot(m.x - x, m.y - y) > r) continue;
      if (agent === 'water' && m.type === 'ace') { m.p += amount * 5; if (m.p >= 1) { m.type = 'thiol'; m.p = 0; w.made.water++; changed++; } }
      if (agent === 'krebaum') {
        if (m.type === 'thiol') { m.p += amount * 6; if (m.p >= 1) { m.type = 'ox'; m.p = 0; w.made.ox++; changed++; } }
        else if (m.type === 'ace') { m.p += amount * 4; if (m.p >= 1) { m.type = 'thiol'; m.p = 0; changed++; } }
      }
    }
    if (agent === 'krebaum') w.foam = Math.min(1, w.foam + amount);
    return changed;
  }
  /** 時間過去：番茄味慢慢散掉，鼻子慢慢恢復（走出房間再回來會一下子恢復）。 */
  function washTick(w, dt) {
    w.tomato = Math.max(0, w.tomato - dt * 0.08);
    w.nose = Math.min(1, w.nose + dt * 0.05);
    w.foam = Math.max(0, w.foam - dt * 0.05);
    return w;
  }
  const freshAir = (w) => { w.nose = 1; w.tomato = 0; return w; };
  /** 配克雷鮑姆配方：三樣都要（雙氧水、小蘇打、洗碗精），而且要用開口的碗、做好馬上用；蓋起來會冒泡脹破。 */
  const RECIPE = ['peroxide', 'soda', 'soap'];
  function mixResult(added, lid) {
    if (lid) return 'pop';
    const miss = RECIPE.filter((k) => !added.includes(k));
    return miss.length ? 'missing' : 'ok';
  }

  // ---------- 臭鼬紀錄卡 ----------
  const RECORDS = [
    { id: 'nozzle' },   // 屁股上的兩個噴嘴：第一次噴中
    { id: 'oops' },     // 逆風噴霧噴到自己（失敗卡）
    { id: 'owl' },      // 大鵰鴞：第 4 關遇到
    { id: 'wasp', date: '2023' },     // Tosa 等人 2023：西方斑臭鼬夏天的大便裡 75% 有黃蜂
    { id: 'wood', date: '1990' },     // William Wood 1990：在條紋臭鼬的噴液裡找到硫代乙酸酯
    { id: 'krebaum', date: '1993' },  // Paul Krebaum 1993：雙氧水＋小蘇打＋洗碗精
  ];

  const api = { SPAWN, SIGHT, RANGE, BITE, DOOR, WARN_TIME, SPRAY_TIME, HIDE_TIME, PAUSE, WARNS, COST, CAP, CIRCLE, DIVE, DIG_TIME, KINDS, LEVELS, level, warnsOf, start, ground, owlOf, nearest, nextWarn, upwind, reach, act, step, stars, autopilot, simulate,
    MOLS, ACE, AGENTS, washStart, count, realSmell, felt, scrub, washTick, freshAir, RECIPE, mixResult, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SkunksprayModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
