'use strict';
// 蚓螈媽媽的地底育嬰房：寶寶用特別的牙齒刮媽媽皮膚最外面那層營養皮（膚食性）、輪流吃、別讓寶寶餓昏，
// 趕走溜進來的蛇、分清楚蚯蚓和自己的寶寶，寶寶「喀喀」討奶時給奶（育嬰房）；再用 X 光當地底偵探，分出蚓螈、蚯蚓和蛇（地底偵探）。
// 純函式，可以用 node 測，畫面在 caecilian.js。
(function (root) {
  // ---------- 育嬰房 ----------
  // 單位都是遊戲的設定：營養皮一片 0–1（1＝長滿）、寶寶的飽足 0–100、長大用「片」算、媽媽的力氣 0–100。
  const PATCHES = 6;        // 媽媽身上可以刮的營養皮（一圈 6 片）
  const RATE = 0.7;         // 寶寶刮皮的速度：每秒刮掉 0.7 片
  const GREEDY_MUL = 1.5;   // 大哥（比較大的寶寶）刮得比較快
  const FULL_PER = 32;      // 吃一整片營養皮，飽足 +32
  const SKIN_GROW = 1;      // 吃一整片營養皮，長大 +1（皮膚細胞有蛋白質，是長大的材料）
  const SKIN_COST = 3;      // 媽媽再長出一整片營養皮，要用掉 3 點力氣
  const MILK_RATE = 0.6;    // 按住給奶：每秒流出 0.6 份
  const MILK_FULL = 60;     // 喝一份奶，飽足 +60（油油甜甜：脂肪和醣類）
  const MILK_GROW = 0.35;   // 喝一份奶，長大 +0.35（奶比較少蛋白質，長大還是要靠營養皮）
  const MILK_COST = 3;      // 做一份奶，媽媽用掉 3 點力氣（流到土裡也一樣用掉）
  const WORM_GAIN = 10;     // 媽媽吃掉一隻路過的蚯蚓，力氣 +10
  const BLOCK_COST = 1;     // 擋住蛇，媽媽用掉 1 點力氣
  const BEG_AT = 55;        // 有奶的關卡：寶寶的飽足低於 55，就自己爬到媽媽尾巴的出口「喀喀」討奶
  const BEG_LEAVE = 95;     // 喝到 95 就離開
  const CRAWL = 0.6;        // 自己爬過去要 0.6 秒（被你拖過去的不用等）
  const HUNGRY = 20;        // 飽足低於 20：寶寶餓哭了（星星要扣）
  const GREEDY_AT = 90;     // 大哥的飽足低於 90，就自己去搶最厚的營養皮
  const GREEDY_COOL = 3;    // 大哥被拉開後，3 秒內不會再去搶

  // 每一關：babies 寶寶一開始的飽足（big＝大哥，lost＝在外面迷路、之後才爬回來）、need 每隻要長大幾片、decay 每秒餓多少、
  // regen 營養皮每秒長回多少、milk 有沒有奶（fill 奶每秒做多少）、visitors 誰會從地道進來（at 第幾秒、kind 種類）、
  // travel 從地道口爬到育嬰房要幾秒、time 時間限制、starE 媽媽還有多少力氣才拿第三顆星。
  const LEVELS = [
    { id: 'first', babies: [{ full: 55 }, { full: 42 }], need: 2, decay: 2.2, regen: 0.08, milk: false, visitors: [], time: 30, starE: 80 },
    { id: 'share', babies: [{ full: 50 }, { full: 34 }, { full: 44 }, { full: 60, big: true }], need: 3, decay: 2.6, regen: 0.06, milk: false, visitors: [], time: 50, starE: 66 },
    { id: 'visit', babies: [{ full: 52 }, { full: 38 }, { full: 46 }, { full: 60, big: true }, { full: 50, lost: true }], need: 3, decay: 2.6, regen: 0.07, milk: false,
      visitors: [{ at: 3, kind: 'worm' }, { at: 7, kind: 'lost' }, { at: 13, kind: 'snake' }, { at: 21, kind: 'worm' }, { at: 27, kind: 'snake' }, { at: 36, kind: 'snake' }], travel: { snake: 6, worm: 7, lost: 7 }, time: 60, starE: 60 },
    { id: 'milk', babies: [{ full: 46 }, { full: 34 }, { full: 52 }, { full: 60, big: true }, { full: 40 }], need: 3, decay: 3, regen: 0.05, milk: true, fill: 0.16,
      visitors: [{ at: 9, kind: 'worm' }, { at: 20, kind: 'snake' }, { at: 34, kind: 'worm' }], travel: { snake: 6, worm: 7, lost: 7 }, time: 70, starE: 40 },
    { id: 'brazil', babies: [{ full: 50 }, { full: 36 }, { full: 44 }, { full: 62, big: true }, { full: 40 }, { full: 48, lost: true }], need: 3.5, decay: 3, regen: 0.05, milk: true, fill: 0.18,
      visitors: [{ at: 4, kind: 'worm' }, { at: 8, kind: 'lost' }, { at: 15, kind: 'snake' }, { at: 24, kind: 'worm' }, { at: 31, kind: 'snake' }, { at: 41, kind: 'worm' }, { at: 47, kind: 'snake' }, { at: 58, kind: 'snake' }, { at: 66, kind: 'worm' }],
      travel: { snake: 5, worm: 7, lost: 7 }, time: 90, weeks: 8, starE: 30 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function start(i) {
    const l = level(i);
    return {
      t: 0, res: null, energy: 100, minEnergy: 100, gland: l.milk ? 0.6 : 0, spilled: 0, drunk: 0, blocked: 0, ate: 0, scares: 0, minFull: 100, milking: false,
      patches: Array.from({ length: PATCHES }, () => 1),
      babies: l.babies.map((b, k) => ({ id: k, full: b.full, grow: 0, big: !!b.big, lost: !!b.lost, home: !b.lost, at: null, wait: 0, cool: 0, held: false, why: null })),
      visitors: [], next: 0, lastEvent: null,
    };
  }
  const copy = (s) => ({ ...s, patches: s.patches.slice(), babies: s.babies.map((b) => ({ ...b })), visitors: s.visitors.map((v) => ({ ...v })) });
  const home = (s) => s.babies.filter((b) => b.home);
  const taken = (s, p) => s.babies.some((b) => b.home && b.at && b.at.kind === 'skin' && b.at.p === p);
  const grownAll = (s, i) => s.babies.every((b) => b.home && b.grow >= level(i).need - 1e-9);

  /** 把寶寶拿起來（拖曳中）：放開吃的位置，不會自己跑掉。 */
  function pick(s, k) {
    const b = s.babies[k]; if (!b || !b.home || s.res) return s;
    const n = copy(s); Object.assign(n.babies[k], { held: true, at: null, wait: 0 }); return n;
  }
  /** 把寶寶放下：target＝{kind:'skin', p}（某一片營養皮）、{kind:'vent'}（媽媽尾巴的出口，討奶）或 null（放在育嬰房中間）。
   * 那一片已經有寶寶在吃，就放在旁邊空著的那片；都沒有就放在中間。walk＝自己爬過去（要等一下）。 */
  function drop(s, k, target, walk = false) {
    const b = s.babies[k]; if (!b || !b.home || s.res) return s;
    const n = copy(s), nb = n.babies[k];
    nb.held = false; nb.wait = walk ? CRAWL : 0; nb.why = null;
    if (nb.big && !(target && target.kind === 'skin')) nb.cool = GREEDY_COOL;   // 大哥被拉開，要過一下子才會再去搶
    if (target && target.kind === 'skin') {
      let p = target.p;
      if (taken(n, p)) { const free = [1, -1, 2, -2].map((d) => (p + d + PATCHES) % PATCHES).find((q) => !taken(n, q)); p = free === undefined ? -1 : free; }
      nb.at = p < 0 ? null : { kind: 'skin', p };
    } else if (target && target.kind === 'vent') nb.at = { kind: 'vent' };
    else nb.at = null;
    return n;
  }
  /** 點一下從地道進來的東西：蛇＝媽媽擋住牠；蚯蚓＝媽媽吃掉（力氣回來）；迷路的蚓螈寶寶＝嚇到牠，又跑回去（點錯了）。 */
  function tap(s, vi) {
    const v = s.visitors[vi]; if (!v || v.gone || s.res) return s;
    const n = copy(s), nv = n.visitors[vi];
    if (nv.kind === 'snake') { nv.gone = 'blocked'; n.blocked++; n.energy = Math.max(0, n.energy - BLOCK_COST); n.lastEvent = 'block'; }
    else if (nv.kind === 'worm') { nv.gone = 'eaten'; n.ate++; n.energy = Math.min(100, n.energy + WORM_GAIN); n.lastEvent = 'worm'; }
    else { nv.prog = Math.max(0, nv.prog - 0.55); nv.scared = 1.2; n.scares++; n.lastEvent = 'scare'; }
    return n;
  }
  /** 往前算 dt 秒。input：milk（按住給奶）。 */
  function step(s, input, dt, i) {
    if (s.res) return s;
    const l = level(i), n = copy(s);
    n.t = s.t + dt; n.lastEvent = null;
    // 寶寶慢慢餓了；迷路還沒回來的寶寶也會餓（慢一點）
    for (const b of n.babies) {
      b.full = Math.max(0, b.full - l.decay * dt * (b.home ? 1 : 0.5));
      if (b.wait > 0) b.wait = Math.max(0, b.wait - dt);
      if (b.cool > 0) b.cool = Math.max(0, b.cool - dt);
    }
    // 刮營養皮
    for (const b of n.babies) {
      if (!b.home || !b.at || b.at.kind !== 'skin' || b.wait > 0) continue;
      const p = b.at.p;
      if (n.patches[p] <= 0.02 || (b.full >= 100 && !b.big)) { b.why = n.patches[p] <= 0.02 ? 'empty' : 'full'; b.at = null; continue; }
      const bite = Math.min(n.patches[p], RATE * (b.big ? GREEDY_MUL : 1) * dt);
      n.patches[p] -= bite;
      b.full = Math.min(100, b.full + bite * FULL_PER);
      b.grow += bite * SKIN_GROW;
      if (b.full >= 100 && !b.big) { b.why = 'full'; b.at = null; }   // 吃飽了就放開
    }
    // 營養皮再長回來（沒有寶寶在吃的那幾片），媽媽要用掉力氣
    for (let p = 0; p < PATCHES; p++) {
      if (n.patches[p] >= 1 || taken(n, p)) continue;
      const add = Math.min(1 - n.patches[p], l.regen * dt);
      n.patches[p] += add; n.energy -= add * SKIN_COST;
    }
    // 奶：媽媽輸卵管壁上的腺體做奶，從尾巴的出口流出來；只有在出口的寶寶喝得到，沒人喝就流到土裡
    n.milking = false;
    if (l.milk) {
      n.gland = Math.min(1, n.gland + l.fill * dt);
      // 有點餓的寶寶自己爬到出口「喀喀」討奶；喝飽了就離開
      for (const b of n.babies) {
        if (!b.home || b.held) continue;
        if (!b.at && b.full < BEG_AT) { b.at = { kind: 'vent' }; b.wait = CRAWL; }
        else if (b.at && b.at.kind === 'vent' && b.full >= BEG_LEAVE) { b.at = null; b.why = 'milkfull'; }
      }
      if (input.milk && n.gland > 0) {
        const out = Math.min(n.gland, MILK_RATE * dt);
        n.gland -= out; n.energy -= out * MILK_COST; n.milking = true;
        const drinkers = n.babies.filter((b) => b.home && b.at && b.at.kind === 'vent' && b.wait <= 0 && b.full < 100);
        if (drinkers.length) for (const b of drinkers) { const part = out / drinkers.length; b.full = Math.min(100, b.full + part * MILK_FULL); b.grow += part * MILK_GROW; n.drunk += part; }
        else n.spilled += out;
      }
    }
    // 大哥：有點餓就自己爬到最厚的營養皮去吃（在出口討奶也一樣），吃光那一片才走（會搶走弟弟妹妹的）
    for (const b of n.babies) {
      if (!b.big || !b.home || b.held || b.cool > 0 || (b.at && b.at.kind === 'skin') || b.full >= GREEDY_AT) continue;
      let best = -1; for (let p = 0; p < PATCHES; p++) if (!taken(n, p) && n.patches[p] > 0.4 && (best < 0 || n.patches[p] > n.patches[best])) best = p;
      if (best >= 0) { b.at = { kind: 'skin', p: best }; b.wait = CRAWL; }
    }
    // 從地道進來的東西
    while (n.next < l.visitors.length && n.t >= l.visitors[n.next].at) {
      const v = l.visitors[n.next++];
      const lostIdx = v.kind === 'lost' ? n.babies.findIndex((b) => b.lost && !b.home && !n.visitors.some((w) => w.baby === b.id)) : -1;
      n.visitors.push({ kind: v.kind, prog: 0, gone: null, scared: 0, baby: lostIdx >= 0 ? lostIdx : null, travel: (l.travel || {})[v.kind] || 6 });
    }
    for (const v of n.visitors) {
      if (v.gone) continue;
      if (v.scared > 0) { v.scared = Math.max(0, v.scared - dt); continue; }
      v.prog = Math.min(1, v.prog + dt / v.travel);
      if (v.prog >= 1) {
        if (v.kind === 'snake') { n.res = 'snake'; v.gone = 'in'; }
        else if (v.kind === 'worm') v.gone = 'passed';
        else { v.gone = 'home'; if (v.baby !== null) { n.babies[v.baby].home = true; n.lastEvent = 'home'; } }
      }
    }
    // 結果
    n.energy = Math.max(0, n.energy);
    n.minEnergy = Math.min(n.minEnergy, n.energy);
    for (const b of n.babies) if (b.home || b.lost) n.minFull = Math.min(n.minFull, b.full);
    if (n.res) return n;
    if (n.babies.some((b) => b.full <= 0)) n.res = 'starve';
    else if (grownAll(n, i)) n.res = 'grown';
    else if (n.energy <= 0) n.res = 'thin';
    else if (n.t >= l.time) n.res = 'late';
    return n;
  }
  /** 星星：寶寶全部長大 1 顆；沒有寶寶餓哭（飽足一直在 20 以上）1 顆；媽媽還留著力氣 1 顆。 */
  function stars(s, i) { if (s.res !== 'grown') return 0; return 1 + (s.minFull >= HUNGRY ? 1 : 0) + (s.energy >= level(i).starE ? 1 : 0); }

  /** 隊長示範：趕走蛇、吃掉蚯蚓、不要嚇到自己的寶寶；最餓的寶寶先拖到最厚的營養皮；
   * 大哥吃飽了就把牠拉開；有好幾隻寶寶在出口喀喀叫才給奶。回傳 {milk, acts:[…]}。 */
  function autopilot(s, i) {
    const l = level(i), acts = [];
    s.visitors.forEach((v, vi) => {
      if (v.gone || v.scared > 0) return;
      if (v.kind === 'snake' && v.prog > 0.3) acts.push({ type: 'tap', vi });
      if (v.kind === 'worm' && v.prog > 0.35 && s.energy < 95) acts.push({ type: 'tap', vi });
    });
    const used = new Set(s.babies.filter((b) => b.home && b.at && b.at.kind === 'skin').map((b) => b.at.p));
    const others = s.babies.some((b) => b.home && !b.big && b.full < 60 && b.grow < l.need);
    for (const b of s.babies) if (b.big && b.at && b.at.kind === 'skin' && b.wait <= 0 && ((b.grow >= l.need && others) || b.full >= 90)) { acts.push({ type: 'drop', k: b.id, target: null }); used.delete(b.at.p); }
    const hungry = s.babies.filter((b) => b.home && !b.held && (!b.big || b.cool > 0 || b.grow < l.need) && (!b.at || b.at.kind === 'vent') && b.full < (b.grow >= l.need ? 30 : 80)).sort((a, b) => a.full - b.full);
    for (const b of hungry) {
      let best = -1; for (let p = 0; p < PATCHES; p++) if (!used.has(p) && s.patches[p] >= 0.55 && (best < 0 || s.patches[p] > s.patches[best])) best = p;
      if (best < 0) break;
      used.add(best); acts.push({ type: 'drop', k: b.id, target: { kind: 'skin', p: best } });
    }
    let milk = false;
    if (l.milk && s.gland > 0.05) {
      const at = s.babies.filter((b) => b.home && b.at && b.at.kind === 'vent' && b.wait <= 0);
      milk = at.length >= 2 || at.some((b) => b.full < 35);
    }
    return { milk, acts };
  }
  function apply(s, acts) {
    let n = s;
    for (const a of acts) n = a.type === 'tap' ? tap(n, a.vi) : drop(n, a.k, a.target, true);
    return n;
  }
  /** 從頭到尾跑一次：policy(s, i) 回傳 {milk, acts}；每 think 秒想一次（像人一樣不是每一瞬間都在動）。 */
  function simulate(i, policy = autopilot, dt = 1 / 60, think = 0.25) {
    let s = start(i), next = 0, milk = false;
    while (!s.res && s.t < 300) {
      if (s.t >= next) { const d = policy(s, i); s = apply(s, d.acts || []); milk = !!d.milk; next = s.t + think; }
      s = step(s, { milk }, dt, i);
    }
    return s;
  }

  // ---------- 地底偵探：誰是蚓螈？ ----------
  // 每一隻神祕動物有三個線索：頭（head）、骨頭（bone，X 光才看得到）、皮膚（skin）。
  const ANIMALS = [
    { id: 'taita', kind: 'caecilian', head: 'tent', bone: 'spine', skin: 'rings', look: 'taita' },
    { id: 'worm', kind: 'worm', head: 'none', bone: 'none', skin: 'segs', look: 'worm' },
    { id: 'snake', kind: 'snake', head: 'tongue', bone: 'ribs', skin: 'scales', look: 'snake' },
    { id: 'blind', kind: 'snake', head: 'tiny', bone: 'ribs', skin: 'shiny', look: 'blind' },
    { id: 'ringed', kind: 'caecilian', head: 'tent', bone: 'spine', skin: 'rings', look: 'ringed' },
    { id: 'bigworm', kind: 'worm', head: 'none', bone: 'none', skin: 'segs', look: 'bigworm' },
  ];
  const KINDS = ['caecilian', 'worm', 'snake'];
  /** 用線索推理：沒有骨頭→蚯蚓；有骨頭又有鱗片或叉舌頭→蛇；有骨頭、皮膚濕濕有環紋或有觸手→蚓螈。線索不夠就回傳 null。 */
  function deduce(clues) {
    if (clues.bone === 'none' || clues.head === 'none' || clues.skin === 'segs') return 'worm';
    if (clues.skin === 'scales' || clues.skin === 'shiny' || clues.head === 'tongue' || clues.head === 'tiny') return 'snake';
    if (clues.skin === 'rings' || clues.head === 'tent') return 'caecilian';
    return null;
  }

  // ---------- 紀錄卡（年份都查證過） ----------
  const RECORDS = [
    { id: 'teeth', date: '' },        // 寶寶的特別牙齒：刮皮用，長大會換成尖尖的大人牙
    { id: 'kenya', date: '2006' },    // 肯亞泰塔山的 Boulengerula taitanus：媽媽長出營養皮給寶寶刮來吃（Kupfer 等人，Nature）
    { id: 'brazil08', date: '2008' }, // 南美的環紋蚓螈 Siphonops annulatus 也會（Wilkinson 等人，Biology Letters）
    { id: 'guiana', date: '2013' },   // 法屬圭亞那的新種 Microcaecilia dermatophaga，名字就是「吃皮的」（PLOS ONE）
    { id: 'milk', date: '2024' },     // 環紋蚓螈會給奶，寶寶摸摸、發出高頻的聲音討奶（Mailho-Fontana 等人，Science）
  ];

  const api = { PATCHES, RATE, GREEDY_MUL, GREEDY_AT, GREEDY_COOL, FULL_PER, SKIN_GROW, SKIN_COST, MILK_RATE, MILK_FULL, MILK_GROW, MILK_COST, WORM_GAIN, BLOCK_COST, BEG_AT, BEG_LEAVE, CRAWL, HUNGRY,
    LEVELS, level, start, pick, drop, tap, step, stars, autopilot, apply, simulate, taken, grownAll, clamp, ANIMALS, KINDS, deduce, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CaecilianModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
