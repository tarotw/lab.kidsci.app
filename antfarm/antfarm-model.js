// 切葉蟻的真菌農場——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「蟻后的真菌農場」：點植物鋪出費洛蒙小路，大工蟻自動去切葉、搬回家；小工蟻在地下把葉子嚼碎種真菌，
//   真菌長出的小白球才是螞蟻的食物，用食物孵更多工蟻。只搬葉不種菌，葉子會堆到發霉；
//   還要點掉菌園裡的寄生菌、點走想在搬葉工蟻身上下蛋的寄生蠅、別去切對真菌有毒的葉子。
//   最後一關重現 2001 年 Currie 和 Stuart 的實驗：科學家把寄生菌的孢子撒進菌園，看工蟻怎麼除草、清理。
// 玩法二「亞馬遜研究站」：王蓮載重（重量分散）、食人魚的三種聲音、美洲豹的短下巴（槓桿）、LiDAR 找出樹下的古文明。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 地面：蟻窩在正中間（x = 0.5），植物長在 8 個位置 ----------
  const NEST = 0.5;
  const SLOTS = [0.06, 0.16, 0.27, 0.38, 0.62, 0.73, 0.84, 0.94];
  const SPD_OUT = 0.15;      // 空手走路：每秒走畫面寬度的 0.15
  const SPD_BACK = 0.1;      // 扛著葉子：比較慢
  const SPD_FLEE = 0.2;      // 被寄生蠅嚇到：丟下葉子快跑回家
  const CUT = 0.9;           // 切一片葉子要 0.9 秒
  const DOWN = 0.8;          // 從洞口搬到菌園要 0.8 秒
  const GAP = 0.35;          // 一條小路上，工蟻每隔 0.35 秒出發一隻（排成一列）
  const LEAVES = 5;          // 一棵植物可以切 5 片
  const REGROW = 5;          // 植物被切光以後，5 秒後旁邊長出新的
  // ---------- 地下：菌園 ----------
  const GR = 0.2;            // 一隻小工蟻每秒可以把 0.2 片葉子嚼碎、種進菌園
  const LEAF_G = 2.5;        // 一片葉子讓菌園長大 2.5
  const DECAY = 0.04;        // 菌園每秒用掉 4%（真菌把葉子吃完了，要一直補）
  const PROD = 0.05;         // 菌園每 1 單位、每秒長出 0.05 份食物（小白球）
  const EAT = 0.05;          // 每隻螞蟻每秒吃掉 0.05 份食物
  const ROT = 9;             // 葉子在洞口放 9 秒沒人處理，就發霉丟掉
  const STARVE = 5;          // 沒有食物 5 秒，蟻群就餓壞了
  const COST = { small: 3, big: 5 };   // 孵一隻小工蟻 3 份食物、大工蟻 5 份
  const TOX = 40;            // 一片有毒的葉子讓菌園健康少 40
  const HEAL = 2;            // 菌園健康每秒恢復 2
  // ---------- 寄生菌、寄生蠅 ----------
  const SPOT0 = 0.18;        // 寄生菌剛出現的大小
  const SPOT_GROW = 0.055;   // 每秒長大 0.055（長到 1 就開始往旁邊擴散）
  const SPREAD = 5;          // 長滿的寄生菌每 5 秒擴散出一塊新的
  const INF_FULL = 5;        // 寄生菌加起來 5 塊長滿 = 菌園 100% 被吃光
  const WEED_T = 1.1;        // 小工蟻除掉一塊寄生菌要 1.1 秒（這時候不能種菌）
  const FLY_T = 2.2;         // 寄生蠅盯上搬葉工蟻後，2.2 秒會撲下去下蛋
  const POWDER_T = 6;        // 白色細菌（抗生素）有效 6 秒
  const POWDER_CD = 18;      // 用過之後要等 18 秒才能再用
  const POWDER_SHRINK = 0.14;

  // goal：蟻群要長到幾隻；par：幾秒內過關多一顆星；toxic：有毒植物的比例；spotGap、flyGap：多久來一次
  const LEVELS = [
    { id: 'farm', dur: 90, par: 50, goal: 10, big: 3, small: 1, food: 6, G: 12, toxic: 0, spotGap: 0, flyGap: 0, rotSpot: false },
    { id: 'weed', dur: 100, par: 65, goal: 15, big: 3, small: 3, food: 8, G: 15, toxic: 0, spotGap: 9, flyGap: 0, rotSpot: true },
    { id: 'fly', dur: 110, par: 75, goal: 20, big: 4, small: 4, food: 8, G: 18, toxic: 0.3, spotGap: 13, flyGap: 6, rotSpot: true },
    { id: 'lab', dur: 120, par: 85, goal: 28, big: 5, small: 5, food: 10, G: 20, toxic: 0.25, spotGap: 11, flyGap: 8, rotSpot: true, bursts: [[12, 4], [30, 5], [48, 6]], powder: true },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];

  // 固定的亂數（同一關每次一樣，方便測試）
  function rng(s) { s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0; return s.seed / 4294967296; }

  function newPlant(s, slot, L, forceGood) {
    const toxic = !forceGood && L.toxic > 0 && rng(s) < L.toxic;
    return { id: ++s.uid, slot, x: SLOTS[slot], toxic, leaves: LEAVES, trail: false, grow: 0, gone: 0 };
  }
  function start(lv) {
    const L = level(lv);
    const s = { lv, t: 0, seed: 237 + lv * 101, uid: 0, big: L.big, small: L.small, food: L.food, G: L.G, health: 100,
      plants: [], trips: [], pile: [], spots: [], flies: [], cleaners: [], proc: 0, send: 0, starve: 0, learned: false,
      spotT: L.spotGap ? L.spotGap * 0.6 : 0, flyT: L.flyGap ? L.flyGap : 0, burstI: 0, powder: 0, powderCd: 0, res: null, ev: [],
      stats: { rot: 0, lostFly: 0, toxicIn: 0, maxInf: 0, weeded: 0, shoo: 0, leaves: 0, hatched: 0, produced: 0 } };
    // 一開始有 6 棵植物；有毒植物的關卡，第 3 個位置一定是有毒的，讓小朋友看得到
    const used = [0, 2, 3, 4, 5, 7];
    for (const k of used) s.plants.push(newPlant(s, k, L, k === 3 || k === 4 || k === 0));
    if (L.toxic > 0) { const p = s.plants.find((q) => q.slot === 2); p.toxic = true; }
    s.plants.forEach((p) => { p.grow = 1; });
    return s;
  }
  const pop = (s) => s.big + s.small;
  const infection = (s) => Math.min(1, s.spots.reduce((a, p) => a + p.size, 0) / INF_FULL);
  const gardeners = (s) => Math.max(0, s.small - s.cleaners.length);
  const freeSmall = gardeners;
  const idleBig = (s) => s.big - s.trips.length;
  const foodRate = (s) => PROD * s.G * (s.health / 100) * (1 - infection(s));
  const eatRate = (s) => EAT * pop(s);
  const plantById = (s, id) => s.plants.find((p) => p.id === id);

  function addSpot(s, x, y, size = SPOT0) {
    if (s.spots.length >= 14) return null;
    const sp = { id: ++s.uid, x: x ?? (rng(s) * 1.6 - 0.8), y: y ?? (rng(s) * 1.2 - 0.6), size, weeding: false, spreadT: SPREAD };
    s.spots.push(sp); s.ev.push({ type: 'spot', id: sp.id }); return sp;
  }

  // ---------- 玩家的動作 ----------
  /** 點植物：鋪一條費洛蒙小路（再點一次收起來）。已經學會「這種葉子有毒」的話，螞蟻不肯去。 */
  function togglePlant(s, id) {
    const p = plantById(s, id); if (!p || s.res || p.leaves <= 0) return false;
    if (p.toxic && s.learned && !p.trail) { s.ev.push({ type: 'refuse', id }); return false; }
    p.trail = !p.trail; s.ev.push({ type: p.trail ? 'trail' : 'untrail', id }); return true;
  }
  function hatch(s, kind) {
    if (s.res || !COST[kind] || s.food < COST[kind]) return false;
    s.food -= COST[kind]; s[kind]++; s.stats.hatched++; s.ev.push({ type: 'hatch', kind }); return true;
  }
  /** 點寄生菌：派一隻小工蟻去除草（要有空的小工蟻）。 */
  function weed(s, id) {
    const sp = s.spots.find((p) => p.id === id); if (!sp || sp.weeding || s.res) return false;
    if (freeSmall(s) < 1) { s.ev.push({ type: 'busy' }); return false; }
    sp.weeding = true; s.cleaners.push({ spot: id, t: WEED_T }); s.ev.push({ type: 'weed', id }); return true;
  }
  /** 點寄生蠅：葉片上的小工蟻把牠趕走。 */
  function shoo(s, id) {
    const i = s.flies.findIndex((f) => f.id === id); if (i < 0 || s.res) return false;
    const f = s.flies[i]; s.flies.splice(i, 1);
    const tr = s.trips.find((q) => q.id === f.trip); if (tr) tr.fly = null;
    s.stats.shoo++; s.ev.push({ type: 'shoo', id, trip: f.trip }); return true;
  }
  /** 最後一關：工蟻身上的白色細菌做出抗生素，寄生菌一起縮小。 */
  function usePowder(s) {
    if (!level(s.lv).powder || s.powderCd > 0 || s.res) return false;
    s.powder = POWDER_T; s.powderCd = POWDER_CD; s.ev.push({ type: 'powder' }); return true;
  }

  // ---------- 一小步 ----------
  function step(s, dt) {
    if (s.res) return s;
    const L = level(s.lv);
    s.t += dt;
    // 植物：長出來、切光後換新的
    for (const p of s.plants) {
      p.grow = Math.min(1, p.grow + dt * 1.5);
      if (p.leaves <= 0) { p.trail = false; p.gone += dt; }
      if (p.toxic && s.learned) { p.trail = false; p.gone += dt / 3; }   // 學會了：這種葉子不切（15 秒後換成別的植物）
    }
    for (let i = s.plants.length - 1; i >= 0; i--) {
      const p = s.plants[i];
      if ((p.leaves <= 0 || (p.toxic && s.learned)) && p.gone >= REGROW && !s.trips.some((q) => q.plant === p.id && q.phase === 'out')) {
        s.plants.splice(i, 1);
        const free = SLOTS.map((_, k) => k).filter((k) => !s.plants.some((q) => q.slot === k) && k !== p.slot);
        const k = free.length ? free[Math.floor(rng(s) * free.length)] : p.slot;
        const goods = s.plants.filter((q) => !q.toxic).length;
        s.plants.push(newPlant(s, k, L, goods < 3));
        s.ev.push({ type: 'grow' });
      }
    }
    // 出發：沿著小路排隊出去
    s.send -= dt;
    if (s.send <= 0 && idleBig(s) > 0) {
      const claims = (p) => s.trips.filter((q) => q.plant === p.id && (q.phase === 'out' || q.phase === 'cut')).length;
      const cand = s.plants.filter((p) => p.trail && p.leaves - claims(p) > 0).sort((a, b) => (b.leaves - claims(b)) - (a.leaves - claims(a)) || Math.abs(a.x - NEST) - Math.abs(b.x - NEST));
      if (cand.length) { s.trips.push({ id: ++s.uid, plant: cand[0].id, x: NEST, tx: cand[0].x, phase: 'out', t: 0, leaf: false, toxic: false, fly: null }); s.send = GAP; s.ev.push({ type: 'go' }); }
    }
    // 走路、切葉、搬回家
    for (let i = s.trips.length - 1; i >= 0; i--) {
      const q = s.trips[i];
      if (q.phase === 'out') {
        const tp = plantById(s, q.plant);
        if (s.learned && tp && tp.toxic) { q.phase = 'back'; continue; }   // 學會了：半路掉頭
        const d = q.tx - q.x, m = SPD_OUT * dt;
        if (Math.abs(d) <= m) { q.x = q.tx; const p = plantById(s, q.plant); if (p && p.leaves > 0) { q.phase = 'cut'; q.t = CUT; } else q.phase = 'back'; }
        else q.x += Math.sign(d) * m;
      } else if (q.phase === 'cut') {
        q.t -= dt;
        if (q.t <= 0) {
          const p = plantById(s, q.plant);
          if (p && p.leaves > 0) { p.leaves--; q.leaf = true; q.toxic = p.toxic; s.ev.push({ type: 'cut', id: p.id }); }
          q.phase = 'back';
        }
      } else if (q.phase === 'back' || q.phase === 'flee') {
        const sp = (q.phase === 'flee' ? SPD_FLEE : q.leaf ? SPD_BACK : SPD_OUT) * dt, d = NEST - q.x;
        if (Math.abs(d) <= sp) { q.x = NEST; q.phase = 'down'; q.t = DOWN; }
        else q.x += Math.sign(d) * sp;
      } else if (q.phase === 'down') {
        q.t -= dt;
        if (q.t <= 0) {
          if (q.leaf && q.toxic && s.learned) s.ev.push({ type: 'reject' });   // 學會了：有毒的葉子丟到垃圾堆
          else if (q.leaf) { s.pile.push({ id: ++s.uid, age: 0, toxic: q.toxic }); s.stats.leaves++; s.ev.push({ type: 'leafin', toxic: q.toxic }); }
          s.trips.splice(i, 1);
        }
      }
    }
    // 寄生蠅
    if (L.flyGap) {
      s.flyT -= dt;
      if (s.flyT <= 0) {
        const cand = s.trips.filter((q) => q.phase === 'back' && q.leaf && !q.fly && Math.abs(q.x - NEST) > FLY_T * SPD_BACK + 0.03);
        if (cand.length) {
          const q = cand[Math.floor(rng(s) * cand.length)];
          const f = { id: ++s.uid, trip: q.id, t: FLY_T }; q.fly = f.id; s.flies.push(f); s.ev.push({ type: 'fly', id: f.id });
          s.flyT = L.flyGap * (0.75 + rng(s) * 0.5);
        } else s.flyT = 0.5;
      }
    }
    for (let i = s.flies.length - 1; i >= 0; i--) {
      const f = s.flies[i], q = s.trips.find((r) => r.id === f.trip);
      if (!q || q.phase !== 'back' || !q.leaf) { s.flies.splice(i, 1); if (q) q.fly = null; s.ev.push({ type: 'flyaway', id: f.id }); continue; }
      f.t -= dt;
      if (f.t <= 0) { s.flies.splice(i, 1); q.fly = null; q.leaf = false; q.phase = 'flee'; s.stats.lostFly++; s.ev.push({ type: 'strike', id: f.id, trip: q.id }); }
    }
    // 小工蟻：除草的、種菌的
    for (let i = s.cleaners.length - 1; i >= 0; i--) {
      const c = s.cleaners[i]; c.t -= dt;
      if (c.t <= 0) {
        s.cleaners.splice(i, 1);
        const k = s.spots.findIndex((p) => p.id === c.spot);
        if (k >= 0) { s.spots.splice(k, 1); s.stats.weeded++; s.ev.push({ type: 'weeded', id: c.spot }); }
      }
    }
    const g = gardeners(s);
    s.proc = s.pile.length ? s.proc + g * GR * dt : Math.min(s.proc + g * GR * dt, 1);
    while (s.proc >= 1 && s.pile.length) {
      s.proc -= 1; const lf = s.pile.shift();
      s.G += LEAF_G;
      if (lf.toxic) {
        s.health -= TOX; s.stats.toxicIn++; s.learned = true; s.ev.push({ type: 'poison' });
        for (let k = s.pile.length - 1; k >= 0; k--) if (s.pile[k].toxic) { s.pile.splice(k, 1); s.ev.push({ type: 'reject' }); }
      }
      else s.ev.push({ type: 'plant' });
    }
    for (let i = s.pile.length - 1; i >= 0; i--) {
      const lf = s.pile[i]; lf.age += dt;
      if (lf.age >= ROT) { s.pile.splice(i, 1); s.stats.rot++; s.ev.push({ type: 'rot' }); if (L.rotSpot) addSpot(s); }
    }
    // 寄生菌
    if (L.spotGap) { s.spotT -= dt; if (s.spotT <= 0) { addSpot(s); s.spotT = L.spotGap * (0.8 + rng(s) * 0.4); } }
    if (L.bursts && s.burstI < L.bursts.length && s.t >= L.bursts[s.burstI][0]) {
      const n = L.bursts[s.burstI][1]; s.burstI++;
      for (let k = 0; k < n; k++) addSpot(s, -0.8 + 1.6 * (k + 0.5) / n + (rng(s) - 0.5) * 0.2, rng(s) * 1.0 - 0.5);
      s.ev.push({ type: 'burst', n });
    }
    s.powder = Math.max(0, s.powder - dt); s.powderCd = Math.max(0, s.powderCd - dt);
    for (let i = s.spots.length - 1; i >= 0; i--) {
      const sp = s.spots[i];
      if (sp.weeding) continue;
      if (s.powder > 0) { sp.size -= POWDER_SHRINK * dt; if (sp.size <= 0.04) { s.spots.splice(i, 1); s.ev.push({ type: 'weeded', id: sp.id, powder: true }); } continue; }
      sp.size = Math.min(1, sp.size + SPOT_GROW * dt);
      if (sp.size >= 1) { sp.spreadT -= dt; if (sp.spreadT <= 0) { sp.spreadT = SPREAD; addSpot(s, clamp(sp.x + (rng(s) - 0.5) * 0.7, -0.9, 0.9), clamp(sp.y + (rng(s) - 0.5) * 0.6, -0.7, 0.7)); } }
    }
    const inf = infection(s); s.stats.maxInf = Math.max(s.stats.maxInf, inf);
    // 菌園、食物
    s.health = Math.min(100, s.health + HEAL * dt);
    s.G = Math.max(1, s.G - DECAY * s.G * dt);
    const made = foodRate(s) * dt; s.stats.produced += made;
    s.food += made - eatRate(s) * dt;
    if (s.food <= 0) { s.food = 0; s.starve += dt; } else if (s.food > 0.3) s.starve = Math.max(0, s.starve - dt * 2);
    // 輸贏
    if (pop(s) >= L.goal) s.res = 'done';
    else if (inf >= 1) s.res = 'mold';
    else if (s.health <= 0) s.res = 'poison';
    else if (s.starve >= STARVE) s.res = 'hungry';
    else if (s.t >= L.dur) s.res = 'time';
    return s;
  }

  /** 隊長示範（也是 play(i) 自動過關）：一次鋪兩條小路、不去有毒的植物；大小工蟻差不多一樣多；寄生菌一出現就除、寄生蠅一來就趕。 */
  function autopilot(s) {
    const L = level(s.lv), acts = [];
    const live = s.plants.filter((p) => p.trail && p.leaves > 0).length;
    if (live < 2) {
      const c = s.plants.filter((p) => !p.trail && !p.toxic && p.leaves > 0 && p.grow > 0.5).sort((a, b) => Math.abs(a.x - NEST) - Math.abs(b.x - NEST))[0];
      if (c) acts.push(['plant', c.id]);
    }
    for (const f of s.flies) if (f.t < FLY_T - 0.7) acts.push(['shoo', f.id]);
    const sp = s.spots.filter((p) => !p.weeding).sort((a, b) => b.size - a.size);
    if (L.powder && infection(s) > 0.25 && s.powderCd <= 0) acts.push(['powder']);
    let free = freeSmall(s) - (s.pile.length > 2 ? 1 : 0);
    for (const p of sp) { if (free < 1) break; if (p.size > 0.24 || sp.length > 2) { acts.push(['weed', p.id]); free--; } }
    const reserve = 1.5 + pop(s) * 0.12;
    if (s.food >= COST.small + reserve) {
      const wantSmall = s.small < s.big * 1.1 + (L.spotGap ? 1 : 0) || s.pile.length > 2;
      if (wantSmall) acts.push(['hatch', 'small']);
      else if (s.food >= COST.big + reserve) acts.push(['hatch', 'big']);
    }
    return acts;
  }
  function apply(s, a) {
    if (a[0] === 'plant') return togglePlant(s, a[1]);
    if (a[0] === 'shoo') return shoo(s, a[1]);
    if (a[0] === 'weed') return weed(s, a[1]);
    if (a[0] === 'hatch') return hatch(s, a[1]);
    if (a[0] === 'powder') return usePowder(s);
    return false;
  }
  /** 星星：蟻群長到目標 1 顆；在標準時間內 1 顆；第 1 關沒有葉子發霉、第 2 關寄生菌一直在 50% 以下、第 3 關沒被寄生蠅搶走葉子也沒搬毒葉子、第 4 關寄生菌一直在 60% 以下 1 顆。 */
  function cleanStar(s) {
    const id = level(s.lv).id, st = s.stats;
    if (id === 'farm') return st.rot === 0;
    if (id === 'weed') return st.maxInf < 0.5;
    if (id === 'fly') return st.lostFly === 0 && st.toxicIn === 0;
    return st.maxInf < 0.6;
  }
  function stars(s) {
    if (s.res !== 'done') return 0;
    return 1 + (s.t <= level(s.lv).par ? 1 : 0) + (cleanStar(s) ? 1 : 0);
  }

  // ---------- 玩法二：亞馬遜研究站 ----------
  // 王蓮：在葉子上放沙包（一包 5 公斤）。同一個地方太重會往下凹、進水；整片葉子也有上限。
  const LILY = { bag: 5, rim: 0.86, near: 0.36, nearMax: 10, totalMax: 40, goal: 30 };
  /** bags：[{x, y}]（葉子的中心是 0，邊緣是 1）。回傳 { total, sink: 第幾包那裡凹下去（沒有就是 -1）, over: 整片太重 }。 */
  function lilyCheck(bags) {
    const total = bags.length * LILY.bag;
    let sink = -1;
    bags.forEach((b, i) => {
      const near = bags.filter((c) => Math.hypot(c.x - b.x, c.y - b.y) <= LILY.near).length * LILY.bag;
      if (near > LILY.nearMax && sink < 0) sink = i;
    });
    return { total, sink, over: total > LILY.totalMax, win: sink < 0 && total >= LILY.goal && total <= LILY.totalMax };
  }
  const onPad = (x, y) => Math.hypot(x, y) <= LILY.rim;
  // 食人魚：三種聲音配三種行為（Millot 等人 2011）
  const SOUNDS = [{ id: 'bark', act: 'face' }, { id: 'drum', act: 'circle' }, { id: 'croak', act: 'snap' }];
  // 美洲豹：一樣的咬肌，下巴越短，牙齒咬得越用力（槓桿：力 × 力臂 = 咬力 × 下巴長）
  const MUSCLE = 100, IN_ARM = 3;
  const JAWS = [{ id: 'long', arm: 12 }, { id: 'mid', arm: 8 }, { id: 'short', arm: 5 }];
  const SHELL = 50;   // 河龜殼要 50 才咬得破
  const biteForce = (arm) => MUSCLE * IN_ARM / arm;
  // LiDAR：24 × 14 格的森林；掃描超過 80% 就能把樹拿掉。三個是人做的，兩個是大自然的
  const GRID = { cols: 24, rows: 14, need: 0.8 };
  const SITES = [
    { id: 'mound', human: true, x: 4, y: 3, w: 4, h: 3 },
    { id: 'causeway', human: true, x: 9, y: 9, w: 12, h: 1.4 },
    { id: 'pond', human: true, x: 16, y: 2, w: 3.5, h: 3.5 },
    { id: 'river', human: false, x: 0, y: 11, w: 8, h: 3 },
    { id: 'hill', human: false, x: 19.5, y: 5.5, w: 4, h: 3.5 },
  ];
  function siteAt(gx, gy) { return SITES.find((p) => gx >= p.x - 0.5 && gx <= p.x + p.w + 0.5 && gy >= p.y - 0.5 && gy <= p.y + p.h + 0.5) || null; }

  // ---------- 收集卡 ----------
  const RECORDS = [{ id: 'farm' }, { id: 'weed' }, { id: 'rider' }, { id: 'lab' }, { id: 'oops' }, { id: 'badleaf' }, { id: 'lily' }, { id: 'piranha' }, { id: 'jaguar' }, { id: 'lidar' }];

  const api = { NEST, SLOTS, SPD_OUT, SPD_BACK, SPD_FLEE, CUT, DOWN, GAP, LEAVES, REGROW, GR, LEAF_G, DECAY, PROD, EAT, ROT, STARVE, COST, TOX, HEAL,
    SPOT0, SPOT_GROW, SPREAD, INF_FULL, WEED_T, FLY_T, POWDER_T, POWDER_CD, LEVELS, level, start, step, pop, infection, gardeners, freeSmall, idleBig, foodRate, eatRate,
    togglePlant, hatch, weed, shoo, usePowder, autopilot, apply, stars, cleanStar, addSpot,
    LILY, lilyCheck, onPad, SOUNDS, MUSCLE, IN_ARM, JAWS, SHELL, biteForce, GRID, SITES, siteAt, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AntFarmModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
