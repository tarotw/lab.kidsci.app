'use strict';
// 尼安德塔家族的冬天：顧營火、敲骨頭取骨髓、採植物、趁退潮撿貝類、剝楊樹皮治牙痛，還要照顧受傷的夥伴南迪（冰河營地），
// 再到 DNA 幽靈偵探：在 DNA 帶裡找出尼安德塔人和丹尼索瓦人的片段（DNA 幽靈偵探）。純函式，可以用 node 測，畫面在 neanderkin.js。
(function (root) {
  // ---------- 小工具 ----------
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  /** 可以重來的亂數（同一個種子，每次都一樣），node 測試才能重現。 */
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- 冰河營地 ----------
  // 單位是秒和 0–100 的遊戲數字（火、食物條、南迪的心），不是真的測量值。
  const WOOD = 25;            // 丟一根木頭，火 +25
  const MARROW = 18;          // 一根骨頭敲對兩下：骨髓 +18
  const SPLINTER = 6;         // 太大力：骨頭碎成渣，只拿到一點點
  const HITS = 2;             // 一根骨頭要敲對幾下才會裂開
  const PLANT = 12;           // 採到一株能吃的植物
  const DECOY = -8;           // 採到不能吃的（紅色毒菇）：肚子痛，植物條 −8
  const SHELL = 13;           // 退潮時撿到一個貝類或螃蟹
  const FEED = 40;            // 分食物給南迪：心 +40
  const FEED_COST = 3;        // 分出去的食物（從比較多的那一條扣）
  const HELP_LINE = 35;       // 南迪的心在這條線以上，才有力氣幫忙
  const HELP_FIRE = 0.5;      // 南迪顧火：火燒得慢一半
  const HELP_ZONE = 1.5;      // 南迪做了更好的敲骨石：敲對的範圍變寬 1.5 倍
  const HELP_LIFE = 1.4;      // 南迪記得哪裡有食物：植物出現得更久，而且出現前會閃光
  const HINT = 0.9;           // 閃光比植物早幾秒出現
  const NOHELP_SPAWN = 2;     // 沒有南迪帶路：植物要找比較久（出現的間隔 × 2）
  const ZONE_MID = 0.62;      // 敲骨頭的力道：0（太輕）到 1（太重），綠色範圍在中間偏上
  const TOOTH_TIME = 22;      // 牙痛多久沒處理，就痛到大家都睡不著
  const BARK_PEEL = 2;        // 楊樹皮要剝幾下
  const SHELTER = 1.4;        // 暴風雪：按住扶南迪進山洞要幾秒
  const STORM_FIRE = 1.7;     // 暴風雪時火燒得更快
  const STORM_DRAIN = 3;      // 暴風雪時南迪在外面會冷得更快（進山洞就不會）
  const GOLD = 25;            // 金線＝及格線再多 25
  const PLANT_SLOTS = 6, SHELL_SLOTS = 5;

  // 每一關＝一個冬天的白天。day 白天幾秒、burn 火每秒少多少（沒人顧火）、need 天黑前每一條食物要到的線、
  // bones 幾秒送來一根骨頭、meter 力道條每秒來回幾次、zone 綠色範圍的半寬、plantEvery／plantLife 植物多久冒出來、能留多久、
  // tide 潮汐一輪幾秒、decoy 毒菇的機率、tooth 第幾成的白天有人牙痛、storm [第幾成的白天、幾秒] 暴風雪、drain 南迪的心每秒少多少。
  const LEVELS = [
    { id: 'marrow', day: 40, burn: 2.2, need: { meat: 70 }, bones: 2.4, meter: 0.8, zone: 0.13 },
    { id: 'plants', day: 50, burn: 2.6, need: { meat: 50, plant: 55 }, bones: 2.8, meter: 0.9, zone: 0.11, plantEvery: 1.6, plantLife: 2.3, nandy: true, drain: 2.2 },
    { id: 'sea', day: 55, burn: 3.4, need: { meat: 50, plant: 50, sea: 65 }, bones: 3.0, meter: 0.95, zone: 0.1, plantEvery: 1.7, plantLife: 2.0, tide: 7, nandy: true, drain: 2.5 },
    { id: 'medicine', day: 60, burn: 3.6, need: { meat: 60, plant: 60 }, bones: 2.8, meter: 1.05, zone: 0.095, plantEvery: 1.5, plantLife: 1.9, decoy: 0.25, tooth: 0.3, nandy: true, drain: 2.7 },
    { id: 'shanidar', day: 75, burn: 3.8, need: { meat: 70, plant: 65 }, bones: 2.8, meter: 1.1, zone: 0.09, plantEvery: 1.5, plantLife: 1.8, decoy: 0.2, tooth: 0.62, storm: [0.3, 14], nandy: true, drain: 2.8 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const bars = (i) => Object.keys(level(i).need);
  const gold = (i, k) => Math.min(100, level(i).need[k] + GOLD);

  function start(i, seed = 1) {
    const l = level(i);
    return {
      lv: i, t: 0, seed, r: seed >>> 0 || 1,
      fire: 80, minFire: 80, food: { meat: 0, plant: 0, sea: 0 },
      bone: 0, boneT: l.bones * 0.4, hits: 0, mt: 0, cool: 0,
      plants: [], plantT: 0.8, hints: [],
      tideT: 0, shells: [],
      mood: l.nandy ? 65 : 0, minMood: l.nandy ? 65 : 100, helpT: 0, fed: 0, lowT: 0,
      tooth: null, bark: 0, peel: 0,
      storm: 0, shelter: l.storm ? 0 : 1, holdT: 0, stormDone: !l.storm,
      res: null, why: null,
      stats: { good: 0, weak: 0, hard: 0, plants: 0, decoys: 0, shells: 0, wood: 0, feeds: 0 },
    };
  }
  function rand(s) { const f = rng(s.r); const v = f(); s.r = (s.r + 0x9E3779B1) >>> 0; return v; }
  const helping = (s) => level(s.lv).nandy && s.mood >= HELP_LINE && s.res === null;
  const zoneHalf = (s) => level(s.lv).zone * (helping(s) ? HELP_ZONE : 1);
  /** 力道條：0 到 1 來回擺（三角波）。 */
  const meterAt = (s) => { const p = (s.mt * level(s.lv).meter) % 1; return p < 0.5 ? p * 2 : 2 - p * 2; };
  const inZone = (s) => Math.abs(meterAt(s) - ZONE_MID) <= zoneHalf(s);
  /** 潮汐：一輪裡 0.5–0.85 是退潮（貝類露出來）。 */
  const tidePhase = (s) => { const T = level(s.lv).tide; return T ? (s.t % T) / T : 0; };
  const lowTide = (s) => { const p = tidePhase(s); return level(s.lv).tide > 0 && s.t >= 8 && p >= 0.5 && p < 0.85; };   // 一開始先漲潮，第一次退潮在 8 秒以後
  const stormOn = (s) => s.storm > 0;
  const dusk = (s) => s.t / level(s.lv).day;

  /** 分給南迪的食物從比較多的那一條扣。 */
  function share(s) {
    const ks = bars(s.lv); let k = ks[0];
    for (const x of ks) if (s.food[x] > s.food[k]) k = x;
    s.food[k] = Math.max(0, s.food[k] - FEED_COST);
  }
  /** 做一個動作，回傳發生的事情（給畫面放音效、飄字）。 */
  function act(s, a, ev = []) {
    const l = level(s.lv);
    if (s.res) return ev;
    switch (a.type) {
      case 'wood':
        s.fire = Math.min(100, s.fire + WOOD); s.stats.wood++; ev.push({ e: 'wood' }); break;
      case 'strike': {
        if (!s.bone || s.cool > 0) { ev.push({ e: 'nobone' }); break; }
        s.cool = 0.32;
        const v = meterAt(s), h = zoneHalf(s);
        if (v > ZONE_MID + h) { s.bone--; s.hits = 0; s.food.meat = Math.min(100, s.food.meat + SPLINTER); s.stats.hard++; ev.push({ e: 'hard', v }); }
        else if (v < ZONE_MID - h) { s.stats.weak++; ev.push({ e: 'weak', v }); }
        else {
          s.hits++; s.stats.good++;
          if (s.hits >= HITS) { s.bone--; s.hits = 0; s.food.meat = Math.min(100, s.food.meat + MARROW); ev.push({ e: 'marrow', v }); } else ev.push({ e: 'crack', v });
        }
        s.mt = 0.1;   // 每敲一下，力道條從下面重新開始
        break;
      }
      case 'plant': {
        const k = s.plants.findIndex((p) => p.slot === a.slot);
        if (k < 0) { ev.push({ e: 'miss' }); break; }
        const p = s.plants[k]; s.plants.splice(k, 1);
        if (p.decoy) { s.food.plant = Math.max(0, s.food.plant + DECOY); s.stats.decoys++; ev.push({ e: 'decoy', slot: p.slot }); }
        else { s.food.plant = Math.min(100, s.food.plant + PLANT); s.stats.plants++; ev.push({ e: 'plant', slot: p.slot, kind: p.kind }); }
        break;
      }
      case 'shell': {
        const k = s.shells.findIndex((p) => p.slot === a.slot);
        if (k < 0 || !lowTide(s)) { ev.push({ e: 'splash' }); break; }
        const p = s.shells[k]; s.shells.splice(k, 1);
        s.food.sea = Math.min(100, s.food.sea + SHELL); s.stats.shells++; ev.push({ e: 'shell', slot: p.slot, kind: p.kind }); break;
      }
      case 'feed':
        if (!l.nandy) break;
        if (s.helpT > 0) break;
        s.helpT = 0.45; s.mood = Math.min(100, s.mood + FEED); share(s); s.fed++; s.stats.feeds++; ev.push({ e: 'feed' }); break;
      case 'bark':
        if (!s.tooth || s.bark) break;
        if (!helping(s)) { ev.push({ e: 'nobark' }); break; }   // 只有南迪認得楊樹、知道樹皮能止痛
        s.peel++; ev.push({ e: 'peel', n: s.peel });
        if (s.peel >= BARK_PEEL) { s.bark = 1; s.peel = 0; ev.push({ e: 'barkready' }); }
        break;
      case 'treat':
        if (!s.tooth || s.tooth.done) break;
        if (!s.bark) { ev.push({ e: 'needbark' }); break; }
        s.bark = 0; s.tooth.done = true; ev.push({ e: 'cured' }); break;
      default: break;
    }
    return ev;
  }
  /** 往前算 dt 秒。hold：按住扶南迪（暴風雪時）。回傳發生的事情。 */
  function step(s, dt, hold = false) {
    const ev = [];
    if (s.res) return ev;
    const l = level(s.lv);
    s.t += dt; s.cool = Math.max(0, s.cool - dt); s.helpT = Math.max(0, s.helpT - dt);
    // 暴風雪
    if (l.storm && !s.stormDone) {
      const [at, len] = l.storm;
      if (s.storm === 0 && s.t >= at * l.day) { s.storm = len; ev.push({ e: 'storm' }); }
      else if (s.storm > 0) { s.storm = Math.max(0, s.storm - dt); if (s.storm === 0) { s.stormDone = true; ev.push({ e: 'calm' }); } }
      if (s.storm > 0 && !s.shelter) {
        if (hold) { s.holdT += dt; if (s.holdT >= SHELTER) { s.shelter = 1; ev.push({ e: 'shelter' }); } } else s.holdT = Math.max(0, s.holdT - dt * 2);
      }
    }
    // 火
    const burn = l.burn * (helping(s) ? HELP_FIRE : 1) * (stormOn(s) ? STORM_FIRE : 1);
    s.fire = Math.max(0, s.fire - burn * dt); s.minFire = Math.min(s.minFire, s.fire);
    if (s.fire <= 0) { s.res = 'fail'; s.why = 'cold'; ev.push({ e: 'fail', why: 'cold' }); return ev; }
    // 南迪
    if (l.nandy) {
      const was = helping(s);
      const outside = stormOn(s) && !s.shelter;
      s.mood = Math.max(0, s.mood - l.drain * (outside ? STORM_DRAIN : 1) * dt);
      s.minMood = Math.min(s.minMood, s.mood);
      if (s.mood < HELP_LINE) s.lowT += dt;
      if (was && !helping(s)) ev.push({ e: 'sad' });
    }
    // 骨頭
    s.boneT -= dt;
    if (s.boneT <= 0) { s.boneT += l.bones; if (s.bone < 3) { s.bone++; ev.push({ e: 'bone' }); } }
    if (s.bone > 0) s.mt += dt;
    // 植物
    if (l.plantEvery) {
      const life = l.plantLife * (helping(s) ? HELP_LIFE : 1);
      for (const p of s.plants) p.age += dt;
      for (const p of s.plants) if (p.age >= p.life) ev.push({ e: 'wilt', slot: p.slot });
      s.plants = s.plants.filter((p) => p.age < p.life);
      for (const h of s.hints) h.t -= dt;
      const due = s.hints.filter((h) => h.t <= 0);
      s.hints = s.hints.filter((h) => h.t > 0);
      for (const h of due) if (!s.plants.some((p) => p.slot === h.slot)) s.plants.push({ slot: h.slot, kind: h.kind, decoy: h.decoy, age: 0, life });
      s.plantT -= dt;
      if (s.plantT <= 0) {
        s.plantT += l.plantEvery * (helping(s) ? 1 : NOHELP_SPAWN);
        const used = new Set([...s.plants.map((p) => p.slot), ...s.hints.map((h) => h.slot)]);
        const free = Array.from({ length: PLANT_SLOTS }, (_, k) => k).filter((k) => !used.has(k));
        if (free.length) {
          const slot = free[Math.floor(rand(s) * free.length)], decoy = rand(s) < (l.decoy || 0), kind = Math.floor(rand(s) * 4);
          if (helping(s)) { s.hints.push({ slot, kind, decoy, t: HINT }); ev.push({ e: 'hint', slot }); }
          else s.plants.push({ slot, kind, decoy, age: 0, life });
        }
      }
    }
    // 潮汐
    if (l.tide) {
      const was = s.tideT > 0;
      s.tideT = lowTide(s) ? 1 : 0;
      if (!was && s.tideT && !helping(s)) ev.push({ e: 'nolow' });   // 沒有南迪：沒人記得什麼時候退潮，大家錯過了
      if (!was && s.tideT && helping(s)) {
        const n = 3;
        const order = Array.from({ length: SHELL_SLOTS }, (_, k) => k).sort(() => rand(s) - 0.5);
        s.shells = order.slice(0, n).map((slot) => ({ slot, kind: Math.floor(rand(s) * 3) }));
        ev.push({ e: 'low' });
      }
      if (was && !s.tideT) { if (s.shells.length) ev.push({ e: 'high', lost: s.shells.length }); s.shells = []; }
    }
    // 牙痛
    if (l.tooth) {
      if (!s.tooth && s.t >= l.tooth * l.day) { s.tooth = { pain: 0, done: false }; ev.push({ e: 'tooth' }); }
      if (s.tooth && !s.tooth.done) {
        s.tooth.pain = Math.min(100, s.tooth.pain + (100 / TOOTH_TIME) * dt);
        if (s.tooth.pain >= 100) { s.res = 'fail'; s.why = 'pain'; ev.push({ e: 'fail', why: 'pain' }); return ev; }
      }
    }
    // 天黑：每一條食物都要到線
    if (s.t >= l.day) {
      const short = bars(s.lv).filter((k) => s.food[k] < l.need[k]);
      if (short.length) { s.res = 'fail'; s.why = 'hungry'; s.short = short; ev.push({ e: 'fail', why: 'hungry', short }); }
      else { s.res = 'win'; ev.push({ e: 'win' }); }
    }
    return ev;
  }
  /** 星星：撐過這一天 1 顆；每一條都超過金線 1 顆；第 1 關火一直在 25 以上、之後南迪一直有人照顧（心在 35 以上）1 顆。 */
  function stars(s) {
    if (s.res !== 'win') return 0;
    const l = level(s.lv);
    let n = 1;
    if (bars(s.lv).every((k) => s.food[k] >= gold(s.lv, k))) n++;
    if (l.nandy ? s.minMood >= HELP_LINE : s.minFire >= 25) n++;
    return n;
  }
  /** 失敗的原因裡，南迪是不是一直沒人照顧（給隊長說「照顧他，大家都更強」）。 */
  const neglected = (s) => level(s.lv).nandy && s.lowT > Math.min(12, s.t * 0.3);

  /** 隊長示範（也給 node 測試用）：一次只能做一件事，像一個人的兩隻手。care＝false 就是不照顧南迪。回傳要做的動作或 null。 */
  function auto(s, { care = true } = {}) {
    const l = level(s.lv);
    const want = (k) => l.need[k] !== undefined && s.food[k] < gold(s.lv, k);
    if (l.storm && stormOn(s) && !s.shelter && care) return { type: 'hold' };
    if (s.fire < 34) return { type: 'wood' };
    if (care && l.nandy && s.mood < 45) return { type: 'feed' };
    if (s.tooth && !s.tooth.done && (s.bark || helping(s))) return s.bark ? { type: 'treat' } : { type: 'bark' };
    if (want('sea') && lowTide(s) && s.shells.length) return { type: 'shell', slot: s.shells[0].slot };
    const p = s.plants.find((x) => !x.decoy);
    if (want('plant') && p) return { type: 'plant', slot: p.slot };
    if (want('meat') && s.bone && s.cool <= 0 && Math.abs(meterAt(s) - ZONE_MID) <= zoneHalf(s) * 0.7) return { type: 'strike' };
    if (s.fire < 62) return { type: 'wood' };
    return null;
  }
  /** 把一整天模擬完（node 測試用）。react：每做完一個動作要等幾秒。 */
  function simulate(i, { care = true, react = 0.3, seed = 7, dt = 1 / 30 } = {}) {
    const s = start(i, seed); let busy = 0, holding = false;
    while (!s.res && s.t < 300) {
      busy -= dt;
      let hold = false;
      if (busy <= 0) {
        const a = auto(s, { care });
        if (a && a.type === 'hold') { hold = true; holding = true; }
        else if (a) { act(s, a); busy = react; holding = false; }
      } else if (holding) hold = true;
      step(s, dt, hold);
      if (s.shelter) holding = false;
    }
    return s;
  }

  // 收集卡：每一關一張真實事件卡，第一次失敗也有一張。
  const RECORDS = [
    { id: 'fat', how: 'clear', lv: 0 },
    { id: 'calculus', how: 'clear', lv: 1 },
    { id: 'seafood', how: 'clear', lv: 2 },
    { id: 'pharmacy', how: 'clear', lv: 3 },
    { id: 'shanidar', how: 'clear', lv: 4 },
    { id: 'kalambo', how: 'fail' },
  ];

  // ---------- DNA 幽靈偵探 ----------
  // DNA 帶：100 段，每一段是 4 條顏色（A、C、G、T）。尼安德塔和丹尼索瓦的片段各有自己的花紋；
  // 「很像的」只差一條顏色，要仔細比對。花紋是遊戲畫出來的記號，不是真的 DNA 序列。
  const BASES = ['A', 'C', 'G', 'T'];
  const MOTIF = { N: [2, 0, 3, 1], D: [1, 3, 3, 0] };   // 尼安德塔：G A T C；丹尼索瓦：C T T A
  const TAPE = 100;
  const CASES = [
    { id: 'eu', N: 2, D: 0, decoys: 6, lives: 3, time: 50 },
    { id: 'asia', N: 2, D: 0, decoys: 12, lives: 3, time: 45 },
    { id: 'tibet', N: 2, D: 1, decoys: 14, lives: 3, time: 50, epas: true },
  ];
  const same = (a, b) => a.every((v, k) => v === b[k]);
  const diff = (a, b) => a.reduce((n, v, k) => n + (v !== b[k] ? 1 : 0), 0);
  function makeTape(c, seed = 3) {
    const C = typeof c === 'number' ? CASES[c] : c;
    const f = rng(seed * 7919 + 13);
    const pick = (n) => Math.floor(f() * n);
    const tape = [];
    for (let k = 0; k < TAPE; k++) {
      let code;
      do code = [pick(4), pick(4), pick(4), pick(4)]; while (diff(code, MOTIF.N) <= 1 || diff(code, MOTIF.D) <= 1);
      tape.push({ code, kind: 'H' });
    }
    const spots = Array.from({ length: TAPE }, (_, k) => k).sort(() => f() - 0.5);
    let at = 0;
    const put = (kind, n) => { for (let k = 0; k < n; k++) tape[spots[at++]] = { code: MOTIF[kind].slice(), kind }; };
    put('N', C.N); put('D', C.D);
    for (let k = 0; k < C.decoys; k++) {
      const base = C.D && k % 2 ? 'D' : 'N', code = MOTIF[base].slice(), j = pick(4);
      code[j] = (code[j] + 1 + pick(3)) % 4;
      tape[spots[at++]] = { code, kind: 'x' + base };
    }
    return tape;
  }
  function caseStart(c, seed = 3) {
    const C = CASES[c];
    return { c, tape: makeTape(c, seed), found: [], lives: C.lives, mistakes: 0, t: 0, res: null };
  }
  const target = (g) => CASES[g.c].N + CASES[g.c].D;
  /** 點一段 DNA。 */
  function tapBlock(g, i) {
    if (g.res) return 'over';
    const b = g.tape[i]; if (!b) return 'none';
    if (g.found.includes(i)) return 'already';
    if (b.kind === 'N' || b.kind === 'D') {
      g.found.push(i);
      if (g.found.length >= target(g)) g.res = 'win';
      return b.kind;
    }
    g.mistakes++; g.lives--;
    if (g.lives <= 0) g.res = 'fail';
    return b.kind[0] === 'x' ? 'close' : 'human';
  }
  function caseStep(g, dt) {
    if (g.res) return;
    g.t += dt;
    if (g.t >= CASES[g.c].time) { g.t = CASES[g.c].time; g.res = 'timeout'; }
  }
  function caseStars(g) {
    if (g.res !== 'win') return 0;
    return 1 + (g.mistakes === 0 ? 1 : 0) + (g.t <= CASES[g.c].time / 2 ? 1 : 0);
  }
  /** 這條 DNA 帶裡，遠古親戚的片段占幾 %（100 段裡有幾段）。 */
  const percent = (g) => (CASES[g.c].N + CASES[g.c].D) / TAPE * 100;

  // 丹妮（Denisova 11）：媽媽是尼安德塔人、爸爸是丹尼索瓦人
  const DENNY = { answer: 'nd' };
  // 人類的混血史詩：三個相遇點
  const MEETS = ['sn', 'sd', 'nd'];

  const api = {
    clamp, rng, WOOD, MARROW, SPLINTER, HITS, PLANT, DECOY, SHELL, FEED, FEED_COST, HELP_LINE, HELP_FIRE, HELP_ZONE, HELP_LIFE, HINT, NOHELP_SPAWN,
    ZONE_MID, TOOTH_TIME, BARK_PEEL, SHELTER, STORM_FIRE, STORM_DRAIN, GOLD, PLANT_SLOTS, SHELL_SLOTS, LEVELS, level, bars, gold, start, act, step,
    helping, zoneHalf, meterAt, inZone, tidePhase, lowTide, stormOn, dusk, stars, neglected, auto, simulate, RECORDS,
    BASES, MOTIF, TAPE, CASES, same, diff, makeTape, caseStart, target, tapBlock, caseStep, caseStars, percent, DENNY, MEETS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NeanderkinModel = api;
})(typeof self !== 'undefined' ? self : this);
