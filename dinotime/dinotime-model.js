'use strict';
// 好奇號時光機的教學模型：年代、誰住在什麼時候、時光機的誤差、空氣骨頭、棘龍證據、魚龍生寶寶（純函式，畫面在 dinotime.js）。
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
      return age <= o + TOL && age >= y - TOL;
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
    NECK, SOFT, SOLID, AIRY, HEAD, STRONG, WEAK, neckLoad, neckLift, neckWeight,
    EVIDENCE, evidence, balance,
    PUSHES, AIR, SWIM, COOLDOWN, holdingBreath, fastest,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DinotimeModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
