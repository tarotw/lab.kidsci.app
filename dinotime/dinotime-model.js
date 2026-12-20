'use strict';
// 好奇號時光機的教學模型：年代、誰住在什麼時候、時光機急送（開時光機、煞車、下車）、空氣骨頭、棘龍證據、魚龍生寶寶（純函式，畫面在 dinotime.js）。
(function (root) {
  // ---------- 時光轉盤 ----------
  const MAX = 250;   // 轉盤最遠到 2 億 5 千萬年前
  const SNAP = 5;    // 轉盤一格 500 萬年（遊戲設定）
  const TOL = 5;     // 時光機的誤差：前後 500 萬年都算到了（遊戲設定）
  // 地質年代（百萬年前，取整數；USGS／國際地層委員會：三疊紀約 2.52 億、侏羅紀約 2.01 億、白堊紀約 1.45 億、恐龍時代結束 6600 萬年前）
  const PERIODS = [
    { id: 'tri', from: 252, to: 201 },
    { id: 'jur', from: 201, to: 145 },
    { id: 'cre', from: 145, to: 66 },
    { id: 'ceno', from: 66, to: 0 },
  ];
  // 每一位明星大約活在什麼時候 [最早, 最晚]（百萬年前，大約的範圍）。kind：dino 恐龍、marine 海生爬行動物、croc 鱷魚的遠親、bird 鳥、human 人
  const STARS = {
    eorap: { lived: [231, 228], kind: 'dino', where: 'land' },     // 始盜龍：阿根廷伊斯奇瓜拉斯托
    sauro: { lived: [231, 228], kind: 'croc', where: 'land' },     // 蜥鱷：同一個地方的鱷魚遠親
    plateo: { lived: [214, 204], kind: 'dino', where: 'land' },    // 板龍：德國
    steno: { lived: [183, 175], kind: 'marine', where: 'sea' },    // 狹翼魚龍：德國南部霍爾茨馬登
    plesio: { lived: [203, 66], kind: 'marine', where: 'sea' },    // 蛇頸龍家族
    brachio: { lived: [154, 153], kind: 'dino', where: 'land' },   // 腕龍：美國莫里森層
    diplo: { lived: [154, 152], kind: 'dino', where: 'land' },     // 梁龍
    stego: { lived: [155, 150], kind: 'dino', where: 'land' },     // 劍龍
    allo: { lived: [155, 145], kind: 'dino', where: 'land' },      // 異龍
    archae: { lived: [151, 149], kind: 'dino', where: 'air' },     // 始祖鳥：德國南部
    yutyr: { lived: [126, 124], kind: 'dino', where: 'land' },     // 羽王龍：中國遼寧
    micro: { lived: [125, 120], kind: 'dino', where: 'air' },      // 小盜龍：中國遼寧
    spino: { lived: [99, 94], kind: 'dino', where: 'river' },      // 棘龍：摩洛哥
    carcha: { lived: [99, 94], kind: 'dino', where: 'land' },      // 鯊齒龍
    mosa: { lived: [82, 66], kind: 'marine', where: 'sea' },       // 滄龍
    trex: { lived: [68, 66], kind: 'dino', where: 'land' },        // 暴龍
    quetz: { lived: [68, 66], kind: 'ptero', where: 'air' },       // 風神翼龍：美國德州大彎國家公園（第 8 集），翼龍，不是恐龍
    bird: { lived: [60, 0], kind: 'bird', where: 'air' },          // 鳥（恐龍時代以後畫在畫面上）
    human: { lived: [0, 0], kind: 'human', where: 'land' },        // 我們
  };
  // 七張車票（第 2–7 集），再加上暴龍的小驚喜和回家
  const TICKETS = [
    { id: 't2', ep: 'hd2', star: 'eorap', at: 230 },
    { id: 't3', ep: 'hd3', star: 'brachio', at: 150 },
    { id: 't4', ep: 'hd4', star: 'stego', at: 150 },
    { id: 't5', ep: 'hd5', star: 'yutyr', at: 125 },
    { id: 't6', ep: 'hd6', star: 'spino', at: 95 },
    { id: 't7a', ep: 'hd7', star: 'steno', at: 180 },
    { id: 't7b', ep: 'hd7', star: 'mosa', at: 70 },
  ];
  const BONUS = { id: 'trex', star: 'trex' };
  const ticket = (id) => { const t = id === 'trex' ? BONUS : TICKETS.find((x) => x.id === id); if (!t) throw new RangeError('ticket'); return t; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // 轉盤一格 500 萬年，可是在 6600 萬年前（恐龍時代的最後一天）有一個特別的卡榫
  const END = 66;
  const snap = (age) => (Math.abs(age - END) < 3.5 ? END : clamp(Math.round(age / SNAP) * SNAP, 0, MAX));
  const periodOf = (age) => (age <= 0 ? PERIODS[3] : PERIODS.find((p) => age <= p.from && age >= p.to) || PERIODS[0]);
  /** 在這個年代（加上時光機的誤差）看得到誰。 */
  function residents(age) {
    return Object.keys(STARS).filter((id) => {
      const [o, y] = STARS[id].lived;
      if (id === 'human') return age <= 0;
      // 6600 萬年前恐龍時代結束：那之後不再有恐龍、翼龍、滄龍、蛇頸龍（鳥不受影響）
      const late = (y >= END && STARS[id].kind !== 'bird') ? 0.5 : TOL;
      return age <= o + TOL && age >= y - late;
    });
  }
  /** 時光機停在 age，對不對？ early：明星還沒出現（gap＝還要等幾百萬年）；late：已經消失（gap＝消失幾百萬年了）。 */
  function judge(id, age) {
    const [o, y] = STARS[ticket(id).star].lived;
    if (age <= o + TOL && age >= y - TOL) return { ok: true, kind: 'ok', gap: 0 };
    if (age > o + TOL) return { ok: false, kind: 'early', gap: age - o };
    return { ok: false, kind: 'late', gap: y - age };
  }
  // 暴龍小驚喜：就算拿最晚的劍龍和最早的暴龍比，牠們之間的時間也比暴龍到今天還要久
  const gapStegoTrex = () => STARS.stego.lived[1] - STARS.trex.lived[0];   // 82
  const gapTrexNow = () => STARS.trex.lived[1];                            // 66
  /** 大陸漂移的進度：2 億 5 千萬年前（盤古大陸）是 0，今天是 1。示意用。 */
  const drift = (age) => clamp(1 - age / MAX, 0, 1);
  /** 中文寫法：230 → 2 億 3 千萬；gap 用 suffix ''。 */
  function zhMa(ma, suffix = '年前') {
    if (ma <= 0) return '今天';
    const yi = Math.floor(ma / 100), qian = Math.floor((ma % 100) / 10), bai = ma % 10, parts = [];
    if (yi) parts.push(`${yi} 億`);
    if (qian) parts.push(`${qian} 千`);
    if (bai) parts.push(`${bai} 百`);
    return parts.join(' ') + (qian || bai ? '萬' : '') + suffix;
  }

  // ---------- 時光機急送（玩法一） ----------
  // 時間軸上的位置用「幾百萬年前」（age）；速度 v 的單位是「每秒幾百萬年」，正的是往過去（左邊）、負的是往未來（右邊）。
  // 推力、阻力、燃料都是遊戲設定：只保留「推了會越來越快、放開會慢慢滑、要提早煞車、開過頭要倒回來很浪費」。
  const ACC = 30;        // 按住往過去／往未來：每秒多 30 百萬年／秒的速度
  const DRAG = 0.6;      // 放開以後，速度每秒變成原來的 e^-0.6（大約 55%），所以會滑一段才停
  const VMAX = 40;       // 最快每秒 4 千萬年
  const VLAND = 4;       // 速度在這個以下（綠色）才能平穩下車
  const STALL = 3;       // 燃料用完熄火以後的阻力：很快就停下來
  const ROAD = 250;      // 時光路最遠到 2 億 5 千萬年前
  const IMPACT = 66;     // 小行星撞擊：6600 萬年前
  const ESCAPE_T = 5;    // 第 4 關：下車以後，幾秒內要逃離撞擊的年代（遊戲設定）
  const SAFE = 45;       // 開到 4 千 5 百萬年前（或更接近今天）就安全了（遊戲設定）
  // 燃料：每穿越 100 萬年用掉 1 格。stars：剩下的燃料比例到多少給三顆星、兩顆星。
  const LEVELS = [
    { id: 'periods', start: 0, fuel: 330, tol: 6, show: true, legs: [['spino'], ['stego'], ['eorap']], stars: [0.25, 0.1] },
    { id: 'precise', start: 0, fuel: 250, tol: 3, show: false, legs: [['yutyr'], ['archae'], ['steno']], stars: [0.2, 0.08] },
    { id: 'order', start: 185, fuel: 190, tol: 3, show: true, legs: [['plateo', 'quetz']], stars: [0.12, 0.05] },
    { id: 'impact', start: 0, fuel: 110, tol: 2, show: true, legs: [['trex', 'mosa']], impact: true, stars: [0.25, 0.1] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 下車的範圍 [最早, 最晚]：活著的年代前後各放寬 tol；活到 6600 萬年前的，不能放寬到撞擊以後。 */
  function windowOf(id, tol) {
    const [o, y] = STARS[id].lived;
    return [Math.min(ROAD, o + tol), y === END ? END : Math.max(0, y - tol)];
  }
  const inWin = (id, age, tol) => { const [o, y] = windowOf(id, tol); return age <= o && age >= y; };
  const center = (id, tol) => { const [o, y] = windowOf(id, tol); return (o + y) / 2; };
  const startState = (i) => ({ age: level(i).start, v: 0, fuel: level(i).fuel, t: 0, burn: 0, hit: null });
  /** 往前算 dt 秒。thrust：1 往過去、-1 往未來、0 放開。回傳新的狀態。free：不用燃料（逃離小行星的時候）。 */
  function drive(s, thrust, dt, free = false) {
    const on = thrust && (free || s.fuel > 0) ? Math.sign(thrust) : 0;
    // 燃料用完：時光機「熄火」，很快就停下來
    let v = s.v * Math.exp(-(free || s.fuel > 0 ? DRAG : STALL) * dt) + on * ACC * dt;
    v = clamp(v, -VMAX, VMAX);
    let age = s.age + v * dt, hit = null;
    if (age > ROAD) { if (Math.abs(v) > VLAND) hit = 'old'; age = ROAD; v = 0; }
    if (age < 0) { if (Math.abs(v) > VLAND) hit = 'new'; age = 0; v = 0; }
    const fuel = free ? s.fuel : Math.max(0, s.fuel - Math.abs(age - s.age));
    return { age, v, fuel, t: s.t + dt, burn: on, hit };
  }
  /** 按「下車！」：ok（drop＝在這裡下車的乘客）、fast 太快、after 撞擊以後、early 太早、late 太晚（who＝最接近的乘客、gap＝差幾百萬年）。 */
  function tryLand(s, aboard, lv) {
    if (Math.abs(s.v) > VLAND) return { result: 'fast' };
    if (lv.impact && s.age < IMPACT) return { result: 'after', gap: IMPACT - s.age };
    const drop = aboard.filter((id) => inWin(id, s.age, lv.tol));
    if (drop.length) return { result: 'ok', drop };
    let who = null, bd = Infinity;
    for (const id of aboard) { const [o, y] = windowOf(id, lv.tol); const d = s.age > o ? s.age - o : y - s.age; if (d < bd) { bd = d; who = id; } }
    const [o, y] = STARS[who].lived;
    return s.age > o ? { result: 'early', who, gap: s.age - o } : { result: 'late', who, gap: y - s.age };
  }
  /** 沒按下車也會失敗：撞到時光路的兩頭、燃料用完停在不對的地方。 */
  function checkEnd(s, aboard, lv) {
    if (s.hit) return s.hit === 'new' ? 'wallnew' : 'wallold';
    if (s.fuel <= 0 && Math.abs(s.v) < 0.3 && !aboard.some((id) => inWin(id, s.age, lv.tol))) return 'fuel';
    return null;
  }
  /** 星星：剩下的燃料越多越好。 */
  const starsFor = (fuel, i) => { const lv = level(i), f = fuel / lv.fuel; return f >= lv.stars[0] ? 3 : f >= lv.stars[1] ? 2 : 1; };
  /** 最省燃料的路線長度（先送近的）：給大人看、也拿來測試。 */
  function routeLength(i, order) {
    const lv = level(i); let at = lv.start, len = 0;
    for (const leg of lv.legs) {
      const ids = order && leg.length > 1 ? order : leg;
      let left = [...ids];
      while (left.length) {
        const id = order && leg.length > 1 ? left[0] : left.reduce((a, b) => (Math.abs(center(a, lv.tol) - at) <= Math.abs(center(b, lv.tol) - at) ? a : b));
        const c = center(id, lv.tol); len += Math.abs(c - at); at = c;
        left = left.filter((k) => !inWin(k, c, lv.tol));
      }
    }
    return len;
  }
  /** 隊長示範：往最近的下車範圍開，越接近越慢，進了範圍又夠慢就下車。target 可以指定要先去誰。 */
  function autopilot(s, aboard, lv, target) {
    let tgt = target && aboard.includes(target) ? target : null, bd = Infinity;
    if (!tgt) for (const id of aboard) { const d = Math.abs(center(id, lv.tol) - s.age); if (d < bd) { bd = d; tgt = id; } }
    if (!tgt) return { thrust: 0, land: false };
    const [o, y] = windowOf(tgt, lv.tol), c = lv.impact ? Math.min((o + y) / 2, y + 1.6) : (o + y) / 2, d = c - s.age;
    const want = Math.sign(d) * Math.min(VMAX, Math.sqrt(2 * ACC * 0.7 * Math.abs(d)));
    const dv = want - s.v, thrust = dv > 0.8 ? 1 : dv < -0.8 ? -1 : 0;
    const land = Math.abs(d) < Math.max(0.6, (o - y) * 0.3) && Math.abs(s.v) < VLAND * 0.6;
    return { thrust, land, target: tgt };
  }
  /** 從頭到尾跑一關（不含逃離小行星）：policy(s, aboard, lv) 回傳 {thrust, land}。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i); let s = startState(i), legs = lv.legs.map((l) => [...l]), aboard = legs.shift();
    for (let k = 0; k < 60 * 120; k++) {
      const inp = policy(s, aboard, lv);
      if (inp.land) {
        const r = tryLand(s, aboard, lv);
        if (r.result !== 'ok') return { result: r.result, s, r };
        aboard = aboard.filter((id) => !r.drop.includes(id));
        if (!aboard.length) { if (!legs.length) return { result: 'ok', s, stars: starsFor(s.fuel, i) }; aboard = legs.shift(); }
        s = { ...s, v: 0 };
        continue;
      }
      s = drive(s, inp.thrust, dt);
      const end = checkEnd(s, aboard, lv);
      if (end) return { result: end, s };
    }
    return { result: 'timeout', s };
  }

  // ---------- 空氣骨頭（腕龍的脖子） ----------
  // 把脖子分成 8 節，從肩膀算起第 1 到第 8 節。每一節：肌肉和皮 1 份重，骨頭實心 1 份、有空氣 0.45 份（研究估計空氣讓一節頸椎輕了大約五到六成）。
  // 抬頭要花的力氣＝每一節的重量 × 離肩膀多遠，全部加起來（像蹺蹺板）。肌肉的力氣是遊戲設定的。
  const NECK = 8, SOFT = 1, SOLID = 1, AIRY = 0.45, HEAD = 1.5;
  const STRONG = 72;   // 力氣比這個小：可以整個抬起來
  const WEAK = 86;     // 力氣到這個：完全抬不起來
  function neckLoad(air) {
    let t = 0;
    for (let i = 0; i < NECK; i++) t += (SOFT + (air[i] ? AIRY : SOLID)) * (i + 1);
    return t + HEAD * (NECK + 1);
  }
  /** 抬得多高：0（抬不起來）到 1（抬到樹頂）。 */
  const neckLift = (air) => clamp((WEAK - neckLoad(air)) / (WEAK - STRONG), 0, 1);
  const neckWeight = (air) => air.reduce((s, a) => s + SOFT + (a ? AIRY : SOLID), 0);

  // ---------- 棘龍之謎：每一張證據卡支持哪一邊 ----------
  // dive：潛水抓魚的高手；wade：站在淺水的大鷺鷥；both：兩邊都說得通
  const EVIDENCE = [
    { id: 'bone', side: 'dive' },   // 骨頭又密又重（2022 年研究）
    { id: 'tail', side: 'dive' },   // 尾巴像船槳（2020 年研究）
    { id: 'feet', side: 'dive' },   // 扁扁的腳、寬寬的爪子（2014 年研究）
    { id: 'sail', side: 'wade' },   // 背上的大帆：在深水裡不穩、太會浮（2022 年另一個研究）
    { id: 'neck', side: 'wade' },   // 長脖子從上往下咬，像鷺鷥（2021 年研究）
    { id: 'teeth', side: 'both' },  // 圓錐形的牙齒：兩派都同意牠吃魚
  ];
  const evidence = (id) => { const e = EVIDENCE.find((x) => x.id === id); if (!e) throw new RangeError('evidence'); return e; };
  /** 天平：-1 偏潛水、+1 偏鷺鷥。 */
  function balance(placed) {
    let d = 0, w = 0;
    for (const id of placed) { const s = evidence(id).side; if (s === 'dive') d++; if (s === 'wade') w++; }
    return d + w ? (w - d) / Math.max(3, d + w) : 0;
  }

  // ---------- 魚龍生寶寶 ----------
  const PUSHES = 6;      // 要用力幾次寶寶才完全出來
  const AIR = 3;         // 寶寶憋氣秒數（遊戲設定）
  const SWIM = 3;        // 出生以後游幾下到水面
  const COOLDOWN = 0.55; // 兩次用力至少隔幾秒
  /** 寶寶的鼻子什麼時候開始泡在水裡、又還不能游上去吸氣：頭先出來的話，從第一次用力就開始。 */
  const holdingBreath = (way, pushes) => (way === 'head' ? pushes >= 1 : pushes >= PUSHES);
  /** 最快的情況下，從開始憋氣到吸到空氣要幾秒。 */
  const fastest = (way) => (way === 'head' ? (PUSHES - 1) * COOLDOWN : 0) + SWIM * 0.35;

  const api = {
    MAX, SNAP, TOL, PERIODS, STARS, TICKETS, BONUS, ticket, snap, periodOf, residents, judge, gapStegoTrex, gapTrexNow, drift, zhMa,
    ACC, DRAG, STALL, VMAX, VLAND, ROAD, IMPACT, ESCAPE_T, SAFE, LEVELS, level, windowOf, inWin, center, startState, drive, tryLand, checkEnd, starsFor, routeLength, autopilot, simulate,
    NECK, SOFT, SOLID, AIRY, HEAD, STRONG, WEAK, neckLoad, neckLift, neckWeight,
    EVIDENCE, evidence, balance,
    PUSHES, AIR, SWIM, COOLDOWN, holdingBreath, fastest,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DinotimeModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
