'use strict';
// 大貓熊竹子大胃王的規則和數字：用偽拇指抓時機夾竹子、肉食動物的短腸子只吸收一點點（大約五分之一）、
// 季節不同要吃不同的部位（春天竹筍）、天冷去新鮮馬糞上打滾、暴風雪縮成一團省電（竹子大胃王），
// 再到雪地找貓熊（黑白偽裝）、寶寶有多小（雪地找貓熊）。純函式，可以用 node 測，畫面在 pandathumb.js。
(function (root) {
  // ---------- 竹子大胃王 ----------
  // 單位是遊戲秒；能量、冷都是 0–100 的遊戲數字，不是真的卡路里或溫度。
  // 食物：chew 嚼一口要幾秒；每個季節的 n（吃進去的能量）和 eff（真的吸收的比例，大約一成到三成）。
  const FOOD = {
    leaf: { chew: 0.8 },   // 竹葉：蛋白質多、好嚼
    stem: { chew: 1.6 },   // 竹竿：纖維多、很硬、嚼很久
    shoot: { chew: 0.9 },  // 竹筍：春天才有，嫩、好消化
  };
  const SEASON = {
    spring: { leaf: { n: 30, eff: 0.18 }, stem: { n: 30, eff: 0.12 }, shoot: { n: 50, eff: 0.3 } },
    summer: { leaf: { n: 42, eff: 0.2 }, stem: { n: 32, eff: 0.12 } },
    autumn: { leaf: { n: 40, eff: 0.2 }, stem: { n: 34, eff: 0.12 } },
    winter: { leaf: { n: 36, eff: 0.18 }, stem: { n: 36, eff: 0.13 } },
  };
  const GUT_TIME = 4.5;      // 食物在短短的腸子裡走幾秒就出去了（變成便便）
  const GUT_MAX = 3;         // 肚子一次只裝得下 3 口，滿了要等一下
  const BONK_COST = 5;       // 被竹子敲到頭：能量少一點
  const DIZZY = 1.3;         // 頭暈幾秒（不能夾）
  const MAX_BONK = 3;        // 第三次被敲到就昏倒
  const PERFECT = 0.4;       // 在橘色區的正中間（半寬的 40% 以內）＝完美夾，嚼得比較快
  const PERFECT_CHEW = 0.7;
  const REST_DRAIN = 0.38;   // 縮成一團省電：只用 38% 的能量（Nie 等人 2015：大貓熊每天只用同樣大小哺乳動物的 38%）
  const COLD_DRAIN = 0.8;    // 越冷越耗能：耗能 × (1 + 冷 ÷ 100 × 0.8)
  const ROLL_TIME = 1.4;     // 打滾要幾秒
  const FRESH = 9;           // 馬糞新鮮幾秒（有 β-石竹烯，冒煙的那種）；之後就沒效了
  const ROLL_COLD = 60;      // 在新鮮馬糞上打滾：冷的感覺少 60
  const SCENT = 12;          // 而且接下來 12 秒比較不怕冷
  const SCENT_SLOW = 0.25;   // （冷得慢：× 0.25）
  const SHOOT_EVERY = 2.6, SHOOT_LIFE = 7, SHOOT_MAX = 2;   // 春天：竹筍每 2.6 秒冒一支，最多 2 支在等；7 秒沒吃就長成竹子了

  // 關卡：season 季節（spring→summer 表示中途換季）、foods 可以吃的部位、e0 開始的能量、drain 每秒用掉的能量、
  // time 天黑前有幾秒、w 秒擺動一次的速度、zone 橘色區的半寬（-1..1 之中）、gust 風、cold 每秒變冷多少、
  // dung 馬經過留下馬糞的時間、storm 暴風雪 [開始, 結束]。
  const LEVELS = [
    { id: 'grab', season: 'autumn', foods: ['leaf'], e0: 40, drain: 0.6, time: 90, w: 2.0, zone: 0.34, gust: 0 },
    { id: 'day', season: 'autumn', foods: ['leaf', 'stem'], e0: 30, drain: 2.0, time: 70, w: 2.6, zone: 0.27, gust: 0 },
    { id: 'spring', season: 'spring', change: { at: 18, to: 'summer' }, foods: ['leaf', 'stem', 'shoot'], e0: 30, drain: 2.3, time: 62, w: 2.8, zone: 0.25, gust: 0.15 },
    { id: 'snow', season: 'winter', foods: ['leaf', 'stem'], e0: 40, drain: 1.6, time: 100, w: 2.8, zone: 0.25, gust: 0.2, cold: 2.8, dung: [6, 30, 54, 78] },
    { id: 'qinling', season: 'winter', foods: ['leaf', 'stem'], e0: 45, drain: 1.5, time: 150, w: 3.0, zone: 0.23, gust: 0.3, cold: 2.4, dung: [5, 33, 62, 92, 120], storm: [[18, 26], [46, 55], [76, 85], [106, 114]], rest: true },
  ];
  const PAR = [25, 45, 40, 58, 85];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const seasonAt = (i, t) => { const l = level(i); return l.change && t >= l.change.at ? l.change.to : l.season; };
  /** 這個季節、這個部位：吃進去多少、吸收多少、變成便便多少。 */
  function value(season, food) {
    const v = SEASON[season][food]; if (!v) return null;
    const got = Math.round(v.n * v.eff * 10) / 10;
    return { n: v.n, eff: v.eff, got, waste: Math.round((v.n - got) * 10) / 10 };
  }
  const canEat = (s, i, food) => {
    const l = level(i), season = seasonAt(i, s.t);
    if (!l.foods.includes(food) || !SEASON[season][food]) return false;
    if (food === 'shoot') return s.shoots.length > 0;
    return true;
  };
  const inStorm = (i, t) => (level(i).storm || []).some(([a, b]) => t >= a && t < b);
  const stormNext = (i, t) => (level(i).storm || []).find(([a]) => a > t);
  /** 馬糞：最近一次留下來的那一堆（還在地上的），age 是放了幾秒。 */
  function dungAt(i, t) {
    const d = (level(i).dung || []).filter((x) => x <= t);
    if (!d.length) return null;
    const t0 = d[d.length - 1];
    return { t0, age: t - t0, fresh: t - t0 < FRESH };
  }
  function start(i) {
    const l = level(i);
    return { t: 0, e: l.e0, cold: 0, ph: 0, food: l.foods[0], act: 'ready', at: 0, chewing: null, gut: [], shoots: [], shootT: 0,
      bonks: 0, eaten: 0, inN: 0, gotAll: 0, got: 0, poop: 0, perfects: 0, rolls: 0, goodRolls: 0, scent: 0, rest: false, restStorm: 0, minE: l.e0, maxCold: 0, res: null, season: seasonAt(i, 0), wrong: 0 };
  }
  /** 竹子現在擺到哪裡（-1..1，0 是偽拇指和手掌中間的凹槽）。 */
  const sway = (s) => Math.sin(s.ph);
  const inZone = (s, i) => Math.abs(sway(s)) < level(i).zone;
  const busy = (s) => s.act !== 'ready';
  const gutFull = (s) => s.gut.length + (s.act === 'chew' ? 1 : 0) >= GUT_MAX;
  /** 按「夾！」：在橘色區就夾到，不然竹子滑掉、彈回來敲到頭。回傳新的狀態。 */
  function grab(s, i) {
    if (s.res || busy(s) || s.rest || inStorm(i, s.t) || !canEat(s, i, s.food) || gutFull(s)) return s;
    const l = level(i), u = Math.abs(sway(s));
    if (u < l.zone) {
      const perfect = u < l.zone * PERFECT;
      const n = { ...s, act: 'chew', at: FOOD[s.food].chew * (perfect ? PERFECT_CHEW : 1), chewing: s.food, chewV: value(seasonAt(i, s.t), s.food), perfects: s.perfects + (perfect ? 1 : 0), lastGrab: perfect ? 'perfect' : 'ok' };
      if (s.food === 'shoot') n.shoots = s.shoots.slice(1);
      return n;
    }
    const n = { ...s, act: 'dizzy', at: DIZZY, bonks: s.bonks + 1, e: Math.max(0, s.e - BONK_COST), lastGrab: 'miss' };
    if (n.bonks >= MAX_BONK) n.res = 'bonk';
    else if (n.e <= 0) n.res = 'hungry';
    return n;
  }
  /** 按「打滾」：地上有馬糞才可以。新鮮的才有用（β-石竹烯讓冷的感覺變小）。 */
  function roll(s, i) {
    const d = dungAt(i, s.t);
    if (s.res || busy(s) || s.rest || !d) return s;
    return { ...s, act: 'roll', at: ROLL_TIME, rollFresh: d.fresh, rolls: s.rolls + 1 };
  }
  const pick = (s, i, food) => (s.res || !level(i).foods.includes(food) ? s : { ...s, food });
  /** 往前算 dt 秒。input：rest（按住縮成一團）。 */
  function step(s, input, dt, i) {
    if (s.res) return s;
    const l = level(i), n = { ...s, t: s.t + dt };
    const storm = inStorm(i, n.t);
    n.season = seasonAt(i, n.t);
    n.rest = !!(input && input.rest) && !!l.rest && (s.act === 'ready' || s.act === 'rest');
    // 竹子擺動（有風的時候忽快忽慢）
    if (!n.rest && !storm) n.ph = s.ph + l.w * (1 + l.gust * Math.sin(n.t * 1.7) * Math.sin(n.t * 0.63 + 1)) * dt;
    // 動作計時
    if (busy(s)) {
      n.at = s.at - dt;
      if (n.at <= 0) {
        if (s.act === 'chew') {
          const v = s.chewV;
          n.gut = [...s.gut, { food: s.chewing, got: v.got, waste: v.waste, age: 0 }];
          n.eaten = s.eaten + 1; n.inN = s.inN + v.n; n.gotAll = s.gotAll + v.got;
          if (s.chewing === 'stem' && l.foods.includes('leaf')) n.wrong = s.wrong + 1;
        }
        if (s.act === 'roll' && s.rollFresh) { n.cold = Math.max(0, s.cold - ROLL_COLD); n.scent = SCENT; n.goodRolls = s.goodRolls + 1; }
        n.act = 'ready'; n.at = 0; n.chewing = null; n.chewV = null; n.rollFresh = undefined;
      }
    }
    // 消化：食物在腸子裡走 GUT_TIME 秒，一路慢慢吸收；走完就變成便便
    let gain = 0, poop = 0;
    n.gut = n.gut.map((g) => ({ ...g, age: g.age + dt })).filter((g) => {
      gain += (g.got / GUT_TIME) * Math.min(dt, Math.max(0, GUT_TIME - (g.age - dt)));
      if (g.age >= GUT_TIME) { poop++; return false; }
      return true;
    });
    n.poop = s.poop + poop;
    n.got = s.got + gain;
    // 冷
    n.scent = Math.max(0, n.scent - dt);
    if (l.cold) {
      let cr = l.cold * (storm ? 1.8 : 1);
      if (n.rest) cr *= 0.6;
      if (n.scent > 0) cr *= SCENT_SLOW;
      n.cold = Math.min(100, (n.cold ?? s.cold) + cr * dt);
    }
    n.maxCold = Math.max(s.maxCold, n.cold);
    // 耗能：縮成一團只用 38%；暴風雪不縮起來就用很多；越冷用越多
    let drain = l.drain * (1 + (n.cold / 100) * COLD_DRAIN);
    if (storm && !n.rest) drain *= 2.4;
    if (n.rest) drain *= REST_DRAIN;
    n.e = Math.min(100, Math.max(0, s.e + gain - drain * dt));
    if (storm && n.rest) n.restStorm = s.restStorm + dt;
    n.minE = Math.min(s.minE, n.e);
    // 竹筍（春天）：會冒出來，太久沒吃就長成竹子
    if (l.foods.includes('shoot')) {
      if (n.season === 'spring') {
        n.shoots = s.shoots.map((a) => a + dt).filter((a) => a < SHOOT_LIFE);
        n.shootT = s.shootT + dt;
        if (n.shootT >= SHOOT_EVERY) { n.shootT -= SHOOT_EVERY; if (n.shoots.length < SHOOT_MAX) n.shoots = [...n.shoots, 0]; }
      } else n.shoots = [];
      if (n.food === 'shoot' && !SEASON[n.season].shoot) n.food = 'leaf';
    }
    // 結果
    if (n.e >= 100) n.res = 'full';
    else if (n.e <= 0) n.res = 'hungry';
    else if (n.cold >= 100) n.res = 'cold';
    else if (n.t >= l.time) n.res = 'dark';
    return n;
  }
  /** 星星：吃飽 1 顆；在標準時間內 1 顆；沒有被竹子敲到頭 1 顆。 */
  function stars(s, i) { if (s.res !== 'full') return 0; return 1 + (s.t <= PAR[i] ? 1 : 0) + (s.bonks === 0 ? 1 : 0); }
  /** 這一季最划算的部位（吸收 ÷ 嚼的時間）。 */
  function best(s, i) {
    const l = level(i), season = seasonAt(i, s.t);
    let b = null, bv = -1;
    for (const f of l.foods) { if (!canEat(s, i, f)) continue; const v = value(season, f).got / FOOD[f].chew; if (v > bv) { bv = v; b = f; } }
    return b;
  }
  /** 隊長示範：選最划算的部位、在正中間才夾、新鮮馬糞去打滾、暴風雪縮成一團。回傳 {grab, roll, rest, food}。 */
  function autopilot(s, i) {
    const l = level(i), out = { rest: false };
    if (inStorm(i, s.t)) { out.rest = !!l.rest; return out; }
    if (busy(s)) return out;
    const d = dungAt(i, s.t);
    if (d && d.fresh && d.age > 0.6 && s.cold > 18 && s.scent <= 0) { out.roll = true; return out; }
    const b = best(s, i); if (b && b !== s.food) out.food = b;
    if (gutFull(s)) return out;
    if (Math.abs(sway(s)) < l.zone * 0.3) out.grab = true;
    return out;
  }
  /** 從頭到尾跑一次：policy(s, i) 回傳 {grab, roll, rest, food}。 */
  function simulate(i, policy, dt = 1 / 60, limit = 400) {
    let s = start(i);
    while (!s.res && s.t < limit) {
      const p = policy(s, i) || {};
      if (p.food) s = pick(s, i, p.food);
      if (p.roll) s = roll(s, i);
      if (p.grab) s = grab(s, i);
      s = step(s, { rest: p.rest }, dt, i);
    }
    return s;
  }

  // ---------- 雪地找貓熊：黑白偽裝 ----------
  // 每個場景藏幾隻大貓熊（虛擬畫面座標：x -400..400、y -280..280）。r 是點到算找到的半徑。
  // sit：坐著（不然是四腳站著）；f：1 面向右、−1 面向左；white：白化。
  const SCENES = [
    { id: 'snow', pandas: [{ x: -250, y: 120, k: 0.62, f: 1 }, { x: 70, y: 40, k: 0.5, f: -1, sit: true }, { x: 290, y: 165, k: 0.7, f: -1 }] },
    { id: 'shade', pandas: [{ x: -300, y: 150, k: 0.66, f: 1 }, { x: -20, y: 105, k: 0.55, f: -1, sit: true }, { x: 250, y: 30, k: 0.5, f: 1 }] },
    { id: 'albino', pandas: [{ x: 140, y: 120, k: 0.62, f: -1, white: true }, { x: -270, y: 150, k: 0.6, f: 1, sit: true }] },
  ];
  /** 一隻大貓熊在畫面上大概的範圍（橢圓的中心和半徑）。 */
  const pandaBox = (p) => (p.sit ? { cx: p.x + 10 * p.k, cy: p.y - 100 * p.k, rx: 80 * p.k, ry: 120 * p.k } : { cx: p.x + 20 * p.k * p.f, cy: p.y - 100 * p.k, rx: 175 * p.k, ry: 105 * p.k });
  /** 點在 (x, y)：找到第幾隻（還沒找到的），沒有就 -1。點在範圍的 1.25 倍以內都算。 */
  function findAt(scene, found, x, y) {
    const P = SCENES[scene].pandas;
    let hit = -1, bd = Infinity;
    P.forEach((p, j) => { if (found.includes(j)) return; const b = pandaBox(p), d = Math.hypot((x - b.cx) / b.rx, (y - b.cy) / b.ry); if (d < 1.25 && d < bd) { bd = d; hit = j; } });
    return hit;
  }
  // 寶寶有多小：大貓熊媽媽大約 100 公斤，剛出生的寶寶大約 100 公克（大約 1/900，常見的說法）
  const MOM_KG = 100, BABY_G = 110;
  const BABY_Q = [
    { id: 'weight', ok: 0 },   // 寶寶大約多重？ 一顆蘋果（100 多公克）
    { id: 'ratio', ok: 2 },    // 媽媽大約是寶寶的幾倍？ 900 倍
    { id: 'why', ok: 1 },      // 為什麼這麼小？ 在媽媽肚子裡長大的時間很短（發育被「提早結束」）
  ];

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'gene', date: '2010' },       // 大貓熊基因組：鮮味受體基因 Tas1r1 壞掉了（失敗就拿到）
    { id: 'thumb', date: '6–7 Ma' },    // 雲南水塘壩的始熊貓化石：最早的偽拇指（Wang 等人 2022）
    { id: 'gut', date: '1982' },        // 吃進去的竹子，消化不到 20%（Dierenfeld 等人 1982）
    { id: 'lowpower', date: '2015' },   // 每天只用同樣大小哺乳動物的 38% 能量（Nie 等人 2015）
    { id: 'foping', date: '2016–2017' },// 秦嶺佛坪的紅外線相機，拍到 38 次在馬糞上打滾（Zhou 等人 2020）
    { id: 'albino', date: '2019-04-20' },// 臥龍保護區的紅外線相機拍到全白的大貓熊
    { id: 'baby', date: '2019' },       // 寶寶的骨頭像提早幾週出生的小狗（Li & Smith 2019）
  ];

  const api = { FOOD, SEASON, GUT_TIME, GUT_MAX, gutFull, BONK_COST, DIZZY, MAX_BONK, PERFECT, PERFECT_CHEW, REST_DRAIN, COLD_DRAIN, ROLL_TIME, FRESH, ROLL_COLD, SCENT, SCENT_SLOW, SHOOT_EVERY, SHOOT_LIFE, SHOOT_MAX,
    LEVELS, PAR, level, seasonAt, value, canEat, inStorm, stormNext, dungAt, start, sway, inZone, busy, grab, roll, pick, step, stars, best, autopilot, simulate,
    SCENES, pandaBox, findAt, MOM_KG, BABY_G, BABY_Q, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PandaThumbModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
