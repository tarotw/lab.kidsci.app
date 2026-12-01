'use strict';
// 能量變身大接力的規則和數字：按住蓄能量、放開出發，能量每「變身」一次都有一部分變成熱漏掉（能量接力），
// 再坐時光機看人類怎麼一步步用上新的能量（能量時光機）。純函式，可以用 node 測，畫面在 energyswap.js。
(function (root) {
  // ---------- 能量接力 ----------
  // 單位是「遊戲焦耳」，數字是遊戲的設定，不是真的機器：只保留「能量不會不見，但每變身一次都會有一部分變成熱」。
  const EFF = 0.8;                 // 每變身一次，最多留下 8 成，至少 2 成變成熱漏掉（遊戲設定，所有機器都一樣）
  const GRADE = { perfect: 1, good: 0.92, ok: 0.78 };   // 接力的時機：完美、很好、還可以（差太多就斷掉）
  const WIN = { perfect: 0.08, good: 0.17, ok: 0.3 };   // 和能量到站的時間差幾秒以內
  const EARLY = 0.75;              // 比到站早這麼多秒以內按，才算「在接」；更早只會提醒「還沒到」
  const FULL = 100;                // 綠區上緣：蓄到 100 剛剛好
  const GREEN = 70;                // 綠區下緣
  const BREAK = 115;               // 蓄到這裡還不放開就爆掉（彈簧壞掉、球滾出去、電池過熱、水滿出來）
  const FORMS = ['elastic', 'grav', 'kin', 'sound', 'elec', 'light', 'chem', 'heat'];
  /** 關卡：src 是一開始的能量，taps 是要按「接力」的每一站變成的能量。release 是放開那一刻的第一次變身。 */
  const LEVELS = [
    { id: 'bell', src: 'elastic', release: 'kin', taps: ['sound'], need: 30, rate: 42, leg: 2.0, win: 1 },
    { id: 'bulb', src: 'grav', release: 'kin', taps: ['elec', 'light'], need: 28, rate: 44, leg: 1.8, win: 1 },
    { id: 'route', src: 'grav', release: 'kin', taps: ['elec', 'light'], long: ['elec', 'kin', 'elec', 'light'], need: 33, rate: 44, leg: 1.6, win: 1 },
    { id: 'sun', src: 'light', release: 'chem', taps: ['kin', 'elec', 'light'], need: 24, rate: 40, leg: 1.6, win: 1, clouds: true, sunset: 9 },
    { id: 'hydro', src: 'grav', release: 'kin', taps: ['elec', 'light'], need: 32, rate: 52, leg: 1.25, win: 0.85, wobble: true },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 這一關（這條路）要按幾次接力。 */
  const tapsOf = (lv, route = 'short') => (route === 'long' && lv.long ? lv.long : lv.taps);
  /** 一共變身幾次（放開那一下也算一次）。 */
  const conversions = (lv, route = 'short') => 1 + tapsOf(lv, route).length;
  /** 最多能留下多少：蓄滿 100、每一站都完美。 */
  const bestPossible = (lv, route = 'short') => FULL * Math.pow(EFF, conversions(lv, route));

  /** 雲：太陽那一關，雲會飄過去擋住太陽（0 沒擋、1 全擋）。t 是蓄能量開始後幾秒，固定的時間表，大家都一樣。 */
  const CLOUDS = [[0.9, 1.9], [3.0, 3.7], [4.6, 6.0], [7.0, 7.6]];
  function cloud(t) {
    let c = 0;
    for (const [a, b] of CLOUDS) {
      const edge = 0.25;
      if (t > a - edge && t < b + edge) c = Math.max(c, Math.min(1, (t - (a - edge)) / edge, ((b + edge) - t) / edge));
    }
    return Math.max(0, Math.min(1, c));
  }
  /** 按住的時候能量往上加多快（太陽那一關被雲擋住就幾乎不會增加）。 */
  const chargeRate = (lv, t) => (lv.clouds ? lv.rate * (1 - 0.9 * cloud(t)) : lv.rate);
  /** 蓄能量往前算 dt 秒。 */
  const charge = (e, lv, t, dt) => e + chargeRate(lv, t) * dt;
  /** 放開的時候蓄了多少：over 太多（爆掉）、low 太少（大概不夠）、green 剛好。 */
  const zone = (e) => (e > FULL ? 'over' : e < GREEN ? 'low' : 'green');

  /** 接力按得準不準：err = 按的時間 − 到站時間（秒，負的是早按）。回傳 perfect／good／ok／early（太早，不算）／null（太晚，斷了）。 */
  function grade(err, lv) {
    const k = lv.win || 1, a = Math.abs(err);
    if (a <= WIN.perfect * k) return 'perfect';
    if (a <= WIN.good * k) return 'good';
    if (a <= WIN.ok * k) return 'ok';
    if (err < 0 && err >= -EARLY) return 'early';
    if (err < 0) return 'none';
    return null;
  }
  /** 能量帳本：從 e0 開始，每變身一次記下「留下多少有用、多少變成熱」。總數永遠等於 e0（能量守恆）。 */
  function ledger(e0, grades, lv, route = 'short') {
    const forms = [lv.release, ...tapsOf(lv, route)];
    const rows = []; let useful = e0, heat = 0;
    forms.forEach((form, i) => {
      const g = i === 0 ? 1 : GRADE[grades[i - 1]] ?? 0;
      const keep = useful * EFF * g;
      heat += useful - keep; useful = keep;
      rows.push({ form, useful, heat, total: useful + heat });
    });
    return rows;
  }
  /** 最後留下多少有用的能量。 */
  function finalEnergy(e0, grades, lv, route = 'short') {
    const rows = ledger(e0, grades, lv, route);
    return rows.length ? rows[rows.length - 1].useful : e0;
  }
  /** 結果：ok 成功；weak 能量不夠；over 蓄太多爆掉；miss 有一站沒接到（能量全部變成熱散掉）；long 走遠路、變身太多次。 */
  function outcome(e0, grades, lv, route = 'short') {
    if (e0 > FULL) return 'over';
    const taps = tapsOf(lv, route);
    if (grades.length < taps.length || grades.some((g) => !GRADE[g])) return 'miss';
    const e = finalEnergy(e0, grades, lv, route);
    if (e >= lv.need) return 'ok';
    return route === 'long' ? 'long' : 'weak';
  }
  /** 星星：成功 1 顆；留下的比需要的多 2 成再 1 顆；每一站都「完美」再 1 顆。 */
  function stars(e0, grades, lv, route = 'short') {
    if (outcome(e0, grades, lv, route) !== 'ok') return 0;
    const e = finalEnergy(e0, grades, lv, route);
    return 1 + (e >= lv.need * 1.2 ? 1 : 0) + (grades.every((g) => g === 'perfect') ? 1 : 0);
  }
  /** 要蓄多少才夠（假設每站都「很好」）。畫面上的「建議線」。 */
  function needCharge(lv, route = 'short', g = 'good') {
    const n = tapsOf(lv, route).length;
    return lv.need / (Math.pow(EFF, n + 1) * Math.pow(GRADE[g], n));
  }
  /** 隊長示範：蓄到 92 放開、每一站都剛好按。 */
  const DEMO_CHARGE = 92;
  /** 第 k 段路要走幾秒（hydro 那一關電線上的電忽快忽慢，但到站時間固定）。 */
  const legTime = (lv) => lv.leg;
  /** 在第 k 段路上走了 u（0～1）時，看起來走到哪（hydro 送到電燈的那一段電線會一下快一下慢，像當年的電燈忽明忽暗）。 */
  function legPos(lv, k, u, nLegs) {
    if (!lv.wobble || k !== nLegs - 2) return u;
    return Math.max(0, Math.min(1, u + 0.07 * Math.sin(u * Math.PI * 3) * Math.sin(u * Math.PI)));
  }

  // ---------- 能量時光機 ----------
  // 每一站一個任務：選對那個時代有、又做得到這件事的能量。最後一站是「珍惜能源」小遊戲。
  const ERAS = [
    { id: 'fire', ok: ['fire'], choices: ['fire', 'bulb', 'ox'] },
    { id: 'animal', ok: ['ox'], choices: ['fire', 'ox', 'tractor'] },
    { id: 'wind', ok: ['mill'], choices: ['nuke', 'mill', 'fire'] },
    { id: 'steam', ok: ['steam'], choices: ['ox', 'solar', 'steam'] },
    { id: 'oil', ok: ['truck'], choices: ['truck', 'mill', 'oxcart'] },
    { id: 'nuclear', ok: ['nuke'], choices: ['fire', 'nuke', 'ox'] },
    { id: 'renew', ok: ['solar', 'windt'], choices: ['coal', 'solar', 'windt'] },
    { id: 'saver', ok: [], choices: [] },
  ];
  const era = (i) => { const e = ERAS[i]; if (!e) throw new RangeError('era'); return e; };
  const isRight = (i, choice) => era(i).ok.includes(choice);

  // 珍惜能源：家裡的電器會自己打開（沒有人在用），20 秒內把它們關掉；浪費的電超過上限就失敗。
  const SAVER = { time: 20, limit: 100, every: 1.15, devices: 8 };
  /** 每秒浪費多少：開著沒人用的電器越多，浪費越快（遊戲設定）。 */
  const wasteRate = (on) => on * 2.5;
  /** 第 n 次要打開哪一個電器（固定的順序，不會連續打開同一個）。 */
  const saverPick = (n) => (n * 5 + 3) % SAVER.devices;

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'joule', date: '1845' },        // 焦耳：重物往下掉帶動槳輪攪水，水變熱一點點
    { id: 'watt', date: '1769-01-05' },   // 瓦特的「分開的冷凝器」拿到專利，蒸汽機省下很多煤
    { id: 'hydro', date: '1882-09-30' },  // 美國威斯康辛州阿普爾頓的火神街水力發電廠開始發電
    { id: 'sun', date: '☀️' },            // 食物和木頭的能量都來自太陽
    { id: 'led', date: 'LED' },           // 舊燈泡 9 成的電變成熱；LED 省 75% 以上
  ];

  const api = { EFF, GRADE, WIN, EARLY, FULL, GREEN, BREAK, FORMS, LEVELS, level, tapsOf, conversions, bestPossible, CLOUDS, cloud, chargeRate, charge, zone, grade, ledger, finalEnergy, outcome, stars, needCharge, DEMO_CHARGE, legTime, legPos, ERAS, era, isRight, SAVER, wasteRate, saverPick, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EnergyswapModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
