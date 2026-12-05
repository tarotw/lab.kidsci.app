'use strict';
// 螳螂蝦的彈簧拳的規則和數字：按住讓肌肉把「鞍形彈簧」壓緊、卡榫鎖住，放開就出拳（蝦拳出擊），
// 出拳夠快才會生出空化泡、泡泡破掉再打第二下；拳頭裡的螺旋纖維層讓拳頭不會碎；
// 再戴上螳螂蝦眼鏡找偏振光的祕密訊息（螳螂蝦眼鏡）。純函式，可以用 node 測，畫面在 shrimp.js。
(function (root) {
  // ---------- 蝦拳出擊 ----------
  // 蓄力 x：0（沒壓）到 1（壓到底）。肌肉慢慢把彈簧壓緊，越壓越硬，所以越後面越慢：x 每秒往 1 靠近（1 − x）/ TAU。
  const TAU = 0.45;
  const VMAX = 23;            // 壓到底出拳的速度（公尺／秒）：Patek 等人 2004 年量到最快大約每秒 23 公尺
  // 彈簧的能量 ½kx²：能量跟壓多少的「平方」成正比，速度就跟 x 成正比（遊戲的簡化）。
  const speed = (x) => VMAX * clamp01(x);
  const F_HIT = 1500;         // 壓到底的第一擊（拳頭撞上去）大約 1500 牛頓：2005 年的測力實驗最大 1501 牛頓
  const F_BUB = 500;          // 壓到底的第二擊（空化泡破掉）大約 500 牛頓：同一個實驗最大 504 牛頓
  const BUB_GAP = 0.4;        // 兩擊相隔大約 0.4 毫秒（實驗是 0.39–0.48 毫秒）
  // 空化泡：拳頭太快，前面的水壓力降到比「水變成蒸氣」還低，就冒出蒸氣泡（低壓讓水「沸騰」，不是加熱）。
  // 遊戲的算法：½ρv² × K 要大過「周圍水壓 − 蒸氣壓」。K 是遊戲設定的數字。
  const RHO = 1000, K = 0.7, P_VAPOR = 3;   // 水的密度（公斤／立方公尺）、遊戲係數、蒸氣壓（千帕）
  const bubbleSpeed = (pKPa) => Math.sqrt((2 * (pKPa - P_VAPOR) * 1000) / (RHO * K));   // 起泡要的速度（公尺／秒）
  function clamp01(v) { return Math.min(1, Math.max(0, v)); }
  /** 一拳的結果（還沒看打不打得到）：速度、兩擊的力、有沒有起泡。 */
  function punch(x, lv) {
    const v = speed(x), bubble = v >= bubbleSpeed(lv.p);
    const hit = F_HIT * x * x, bub = bubble ? F_BUB * x * x : 0;
    return { x, v, bubble, hit, bub, total: hit + bub };
  }
  /** 打破一塊殼至少要壓到多少（掃一遍找最小的 x）。打不破就回傳 Infinity。 */
  function needX(lv) {
    for (let x = 0; x <= 1.0000001; x += 0.001) if (punch(x, lv).total >= lv.hard) return Math.round(x * 1000) / 1000;
    return Infinity;
  }
  const bubbleX = (lv) => Math.min(1.5, bubbleSpeed(lv.p) / VMAX);
  /** 壓到 x 要按多久（從 0 開始）。 */
  const holdTime = (x) => (x >= 1 ? Infinity : -TAU * Math.log(1 - x));

  // 拳頭的盔甲：每打一下，拳頭也會受傷。纖維排成螺旋（一層轉一點點），裂縫得一直轉彎，跑不遠；
  // 同一個方向排，裂縫一路直直穿過去。數字是遊戲設定的「受傷點數」，拳頭 100 點用完就碎了。
  const ARMOR = { line: 45, cross: 26, spiral: 2.5 };
  const clubWear = (p, armor) => ARMOR[armor] * p.x * p.x * (p.bubble ? 1.5 : 1);

  // 獵物和關卡。p：周圍水壓（千帕；水面大約 100，每深 10 公尺多 100）。hard：一拳要多大（兩擊加起來）才敲得破一塊殼。
  // need：要敲破幾塊；time：獵物幾秒後逃走；move：獵物左右移動（中心、振幅、快慢）；armor：要不要算拳頭受傷。
  const REACH0 = 160, REACH1 = 214;   // 獵物中心在這個範圍裡，拳頭才打得到（遊戲格）
  const LEVELS = [
    { id: 'snail', prey: 'snail', p: 100, hard: 450, need: 3, time: 30, move: null, armor: false, par: 9 },
    { id: 'crab', prey: 'crab', p: 100, hard: 650, need: 3, time: 25, move: { c: 222, a: 58, w: 1.5 }, armor: false, par: 11 },
    { id: 'turban', prey: 'turban', p: 100, hard: 1600, need: 3, time: 25, move: null, armor: false, par: 10 },
    { id: 'armor', prey: 'clam', p: 100, hard: 900, need: 6, time: 30, move: null, armor: true, par: 14 },
    { id: 'lab', prey: 'lab', p: 160, hard: 1500, need: 5, time: 32, move: { c: 196, a: 46, w: 1.1 }, armor: true, par: 18 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const NEED = LEVELS.map(needX);
  const preyX = (lv, t) => (lv.move ? lv.move.c + lv.move.a * Math.sin(lv.move.w * t) : 188);
  const inReach = (px) => px >= REACH0 && px <= REACH1;

  function start(i) {
    return { x: 0, t: 0, holding: false, cracks: 0, club: 100, strikes: 0, weak: 0, nobub: 0, whiff: 0, bubbles: 0, res: null, last: null };
  }
  /** 往前算 dt 秒：按住就蓄力。到時間獵物就逃走。 */
  function step(s, hold, dt, lv) {
    const n = { ...s, t: s.t + dt, holding: !!hold };
    if (hold) n.x = s.x + (1 - s.x) * (1 - Math.exp(-dt / TAU));
    if (!n.res && n.t >= lv.time) n.res = 'escape';
    return n;
  }
  /**
   * 放開＝卡榫打開、出拳。回傳新的狀態，last 是這一拳的結果：
   * kind：crack 敲破一塊｜weak 太慢、彈開｜nobub 沒有泡泡第二擊，殼太硬｜whiff 獵物不在拳頭打得到的地方｜none 根本沒蓄力
   */
  function release(s, lv) {
    if (s.res) return s;
    const n = { ...s, x: 0, holding: false, strikes: s.strikes + 1 };
    if (s.x < 0.05) { n.strikes = s.strikes; n.last = { kind: 'none' }; return n; }
    const p = punch(s.x, lv), px = preyX(lv, s.t);
    let kind;
    if (!inReach(px)) kind = 'whiff';
    else if (p.total >= lv.hard) kind = 'crack';
    else if (punch(0.985, { ...lv, p: 0 }).hit < lv.hard && !p.bubble) kind = 'nobub';
    else kind = 'weak';
    if (p.bubble) n.bubbles = s.bubbles + 1;
    if (kind === 'crack') n.cracks = s.cracks + 1;
    if (kind === 'weak') n.weak = s.weak + 1;
    if (kind === 'nobub') n.nobub = s.nobub + 1;
    if (kind === 'whiff') n.whiff = s.whiff + 1;
    if (lv.armor && kind !== 'whiff') n.club = Math.max(0, s.club - clubWear(p, s.armor || 'line'));
    n.last = { ...p, kind, px };
    if (n.club <= 0) n.res = 'broke';
    else if (n.cracks >= lv.need) n.res = 'win';
    return n;
  }
  /** 獵物逃走的時候，最大的原因是什麼（給隊長說）。 */
  function failWhy(s) {
    if (s.res === 'broke') return 'broke';
    const c = [['nobub', s.nobub], ['weak', s.weak], ['whiff', s.whiff]].sort((a, b) => b[1] - a[1]);
    return c[0][1] > 0 ? c[0][0] : 'slow';
  }
  function stars(s, i) {
    if (s.res !== 'win') return 0;
    return 1 + (s.t <= LEVELS[i].par ? 1 : 0) + (s.weak + s.nobub + s.whiff === 0 ? 1 : 0);
  }
  /** 隊長示範：壓到比破殼線多一點，等獵物進到拳頭打得到的地方中間再放開。 */
  function autopilot(s, lv) {
    const want = Math.min(0.985, NEED[LEVELS.indexOf(lv)] + 0.035);
    if (s.x < want) return { hold: true, release: false };
    const px = preyX(lv, s.t), mid = (REACH0 + REACH1) / 2;
    return { hold: true, release: Math.abs(px - mid) < (REACH1 - REACH0) * 0.32 };
  }
  /** 從頭到尾跑一次：policy(s, lv) 回傳 {hold, release}。 */
  function simulate(i, policy, armor = 'spiral', dt = 1 / 60) {
    const lv = level(i);
    let s = { ...start(i), armor };
    for (let k = 0; k < 60 * 60 && !s.res; k++) {
      const inp = policy(s, lv);
      if (inp.release && s.x > 0.05) s = release(s, lv);
      if (s.res) break;
      s = step(s, inp.hold && !inp.release, dt, lv);
    }
    return s;
  }

  // ---------- 螳螂蝦眼鏡（偏振光） ----------
  // 光是會「振動」的波。線偏振光只往一個方向振動；偏振鏡片只讓跟它同方向的振動過去：亮度 = cos²（鏡片角度 − 光的角度）（馬呂斯定律）。
  const rad = (d) => (d * Math.PI) / 180;
  const malus = (lens, light) => Math.cos(rad(lens - light)) ** 2;
  /**
   * 一塊地方透過鏡片看起來多亮（0–1）。light：
   * {lin: 角度} 線偏振｜{circ: 1 或 -1} 右旋或左旋圓偏振｜{un: true} 沒有偏振（亂七八糟的方向）
   * qwp：鏡片前面有沒有「四分之一波片」（螳螂蝦眼睛裡的 R8 細胞就像這個），它把圓偏振變成 ±45° 的線偏振。
   */
  function seen(light, lens, qwp = false) {
    if (light.un) return 0.5;
    if (light.circ) return qwp ? malus(lens, light.circ > 0 ? 45 : -45) : 0.5;
    return malus(lens, light.lin);
  }
  /** 兩塊地方看起來差多少（0 一樣、1 一黑一白）。 */
  const contrast = (a, b, lens, qwp) => Math.abs(seen(a, lens, qwp) - seen(b, lens, qwp));
  // 癌細胞相機：前後兩片偏振鏡片互相垂直。健康的組織排得很整齊，反射回來的光還保持原來的方向，被第二片擋住，看起來暗；
  // 癌細胞亂成一團，把光的方向打亂（去偏振），一半能穿過去，看起來亮。keep：保持偏振的比例（遊戲設定）。
  const camera = (keep) => (1 - keep) * 0.5;

  // ---------- 紀錄卡（年份都查證過） ----------
  const RECORDS = [
    { id: 'saddle', year: '2004' },   // Patek 等人：高速攝影拍到出拳，最快每秒 23 公尺，力量來自鞍形彈簧
    { id: 'bubble', year: '2004' },   // 同一篇：拳頭前面冒出空化泡又破掉
    { id: 'club', year: '2012' },     // Weaver 等人：拳頭裡的幾丁質纖維排成螺旋（布立岡結構）
    { id: 'force', year: '2005' },    // Patek 與 Caldwell：測力計量到第一擊最大 1501 牛頓、泡泡第二擊最大 504 牛頓
    { id: 'molt', year: '' },         // 換殼就有新拳頭（失敗也拿得到）
    { id: 'roll', year: '2016' },     // Daly 等人：螳螂蝦會轉眼睛，讓偏振的對比變大
    { id: 'circ', year: '2008' },     // Chiou 等人：螳螂蝦看得到圓偏振光
    { id: 'camera', year: '2017' },   // Garcia、Gruev 等人：學螳螂蝦眼睛做的相機，幫忙找癌細胞
  ];

  const api = { TAU, VMAX, F_HIT, F_BUB, BUB_GAP, RHO, K, P_VAPOR, speed, bubbleSpeed, bubbleX, punch, needX, holdTime, ARMOR, clubWear, REACH0, REACH1, LEVELS, NEED, level, preyX, inReach, start, step, release, failWhy, stars, autopilot, simulate, rad, malus, seen, contrast, camera, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ShrimpModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
