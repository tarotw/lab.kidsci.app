'use strict';
// 鯊魚獵食大冒險的規則和數字：一直游才不會沉（油肝＋胸鰭升力）、盾鱗讓游得快、悄悄滑過去魚的側線才不會發現、
// 靠羅倫氏壺腹找到躲在沙裡的魚（1971 年卡爾敏的實驗）；再到鯊魚身體工作坊比一比肝臟、尾巴、皮膚。
// 純函式，可以用 node 測，畫面在 sharkel.js。
(function (root) {
  // ---------- 鯊魚獵食大冒險 ----------
  // 單位是「遊戲格」和秒，不是公尺。數字都是遊戲的設定，只保留「游才有升力、停下來會沉、皮膚影響阻力、尾巴打水會有水波、電場離遠就變很弱」。
  const FLOOR = 470;        // 海底的深度
  const SURFACE = 22;       // 最淺只能到這裡（不跳出水面）
  const THRUST = 160;       // 尾巴擺動往前推的力量
  const LIN = 0.25;         // 很慢的時候的水的阻力
  const K_DEN = 0.002438;   // 有盾鱗的皮膚：阻力係數（一直游最快大約 210）
  const K_SMOOTH = 0.003324;// 磨平的光滑皮膚：阻力比較大（一直游最快大約 185，慢了 12%）
  const V_LIFT = 150;       // 游到這麼快，胸鰭的升力剛好撐住身體，不會往下沉
  const SINK = 58;          // 完全停下來的時候，往下沉的速度（大油肝讓它沉得慢；沒有油肝會沉得更快）
  const SINK_RATE = 2.2;    // 沉的速度變化有多快
  const MAX_TH = 0.7;       // 頭最多往上或往下斜多少（弧度）
  const TURN = 2.4;         // 轉頭的速度（弧度／秒）
  const HALF = 46;          // 鯊魚身長的一半：鼻子在身體中心前面 46
  const BODY_R = 15;        // 碰撞用的身體半徑
  const LUNGE = 0.32, LUNGE_PUSH = 520;   // 「咬！」的時候往前衝一下
  // 水波（側線感覺得到的水流擾動）
  const WAKE_R0 = 28, WAKE_R1 = 280;      // 水波半徑 = R0 + R1 × 水波大小（0–1）
  const WAKE_RATE = 4;
  const BITE_R = 58;        // 鼻子離獵物這麼近才咬得到
  const NERVOUS = 90;       // 尾巴還在擺（水波大）的時候，水波邊緣離魚這麼近，魚會開始緊張
  // 電場（羅倫氏壺腹）：小動物的電場是偶極場，離遠一點就弱很多（大約跟距離的三次方成反比）
  const FIELD_R = 125;      // 訊號強度 1（剛好感覺得到）的距離
  const field = (d) => Math.pow(FIELD_R / Math.max(8, d), 3);
  const SENSE = 1;
  const DIG_R = 52;

  // 關卡：gates 是珊瑚或漁網中間可以通過的空隙（top～bot），寬 GATE_W；rings 是加分的泡泡圈
  const GATE_W = 90;
  const LEVELS = [
    { id: 'sink', len: 2150, floor: 'urchin', current: 0, x0: 80, y0: 220, par: 13, limit: 0,
      gates: [{ x: 520, top: 0, bot: 270 }, { x: 860, top: 220, bot: FLOOR }, { x: 1220, top: 0, bot: 250 }, { x: 1580, top: 240, bot: 400 }, { x: 1880, top: 90, bot: 290 }],
      rings: [{ x: 700, y: 230 }, { x: 1400, y: 170 }, { x: 1750, y: 310 }] },
    { id: 'skin', len: 2000, floor: 'sand', current: 90, x0: 80, y0: 240, par: 19, limit: 21,
      gates: [{ x: 480, top: 0, bot: 330 }, { x: 860, top: 150, bot: FLOOR }, { x: 1240, top: 120, bot: 300 }, { x: 1620, top: 220, bot: FLOOR }],
      rings: [{ x: 670, y: 260 }, { x: 1050, y: 230 }, { x: 1440, y: 240 }] },
    { id: 'sneak', len: 1500, floor: 'sand', current: 0, x0: 80, y0: 170, par: 17, limit: 40,
      gates: [], rings: [], fish: { x: 1300, y: 405 } },
    { id: 'kalmijn', len: 2000, floor: 'sand', current: 0, x0: 80, y0: 330, par: 30, limit: 55, dark: true,
      gates: [], rings: [], mounds: [520, 830, 1140, 1450, 1760], pipe: 1 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 簡單的亂數（給第 4 關決定魚躲在哪個沙堆；同一個 seed 每次都一樣） */
  function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function start(i, seed = 1, skin = 'den') {
    const l = level(i);
    const s = { x: l.x0, y: l.y0, v: 60, th: 0, sink: 0, t: 0, swim: false, wake: 0.3, lunge: 0, skin, rings: [], nervous: false, wrong: 0, bites: 0, target: -1 };
    if (l.mounds) { const r = rng(seed); const opts = l.mounds.map((_, k) => k).filter((k) => k !== l.pipe); s.target = opts[Math.floor(r() * opts.length)]; }
    return s;
  }
  const kOf = (skin) => (skin === 'smooth' ? K_SMOOTH : K_DEN);
  /** 一直游的時候最快的速度（相對於水） */
  function topSpeed(skin) { const k = kOf(skin); return (-LIN + Math.sqrt(LIN * LIN + 4 * k * THRUST)) / (2 * k); }
  const snout = (s) => ({ x: s.x + Math.cos(s.th) * HALF, y: s.y + Math.sin(s.th) * HALF });
  /** 沉的速度目標：游得夠快（≥ V_LIFT）胸鰭的升力撐住身體；越慢升力越小，停下來就沉 */
  const sinkTarget = (v) => SINK * (1 - Math.min(1, (v / V_LIFT) ** 2));
  /** 水波大小 0–1：尾巴一擺就是 1；滑行的時候很小 */
  const wakeTarget = (s) => (s.swim || s.lunge > 0 ? 1 : 0.03 + 0.05 * Math.min(1, s.v / 210));
  const wakeR = (s) => WAKE_R0 + WAKE_R1 * s.wake;
  /** 往前算 dt 秒。input：swim（按住游）、turn（-1 往上、0 平、1 往下）。回傳新的狀態，不改舊的。 */
  function step(s, input, dt, lv) {
    const n = { ...s, t: s.t + dt, rings: s.rings };
    n.swim = !!input.swim;
    const want = Math.max(-1, Math.min(1, input.turn || 0)) * MAX_TH;
    n.th = s.th + Math.max(-TURN * dt, Math.min(TURN * dt, want - s.th));
    const k = kOf(s.skin);
    let a = (n.swim ? THRUST : 0) - k * s.v * s.v - LIN * s.v;
    if (s.lunge > 0) { a += LUNGE_PUSH; n.lunge = Math.max(0, s.lunge - dt); }
    n.v = Math.max(0, s.v + a * dt);
    n.sink = s.sink + (sinkTarget(n.v) - s.sink) * Math.min(1, SINK_RATE * dt);
    n.x = s.x + (Math.cos(n.th) * n.v - lv.current) * dt;
    n.y = s.y + (Math.sin(n.th) * n.v + n.sink) * dt;
    if (n.y < SURFACE) { n.y = SURFACE; }
    if (lv.floor === 'sand' && n.y > FLOOR - BODY_R) { n.y = FLOOR - BODY_R; n.sink = 0; n.v *= 1 - Math.min(1, dt * 1.5); }
    if (n.x < 30) n.x = 30;
    n.wake = s.wake + (wakeTarget(n) - s.wake) * Math.min(1, WAKE_RATE * dt);
    // 泡泡圈
    for (let r = 0; r < lv.rings.length; r++) if (!n.rings.includes(r) && Math.hypot(lv.rings[r].x - n.x, lv.rings[r].y - n.y) < 46) n.rings = [...n.rings, r];
    return n;
  }
  /** 撞到珊瑚或漁網了嗎？身體用兩個圓（鼻子、身體中間）來算 */
  function hitGate(s, lv) {
    const pts = [snout(s), { x: s.x, y: s.y }, { x: s.x - Math.cos(s.th) * 30, y: s.y - Math.sin(s.th) * 30 }];
    for (const g of lv.gates) {
      for (const p of pts) {
        if (p.x + 10 < g.x || p.x - 10 > g.x + GATE_W) continue;
        if (p.y - 10 < g.top || p.y + 10 > g.bot) return true;
      }
    }
    return false;
  }
  const fishPos = (lv, t) => (lv.fish ? { x: lv.fish.x + Math.sin(t * 0.7) * 18, y: lv.fish.y + Math.sin(t * 1.3) * 6 } : null);
  /** 檢查有沒有結束：ok 過關；urchin 沉到海膽上；hit 撞到珊瑚／漁網；late 時間到；spooked 魚發現了；hungry 第 4 關時間到。null 還在游 */
  function checkEnd(s, lv) {
    if (lv.floor === 'urchin' && s.y > FLOOR - BODY_R) return 'urchin';
    if (lv.gates.length && hitGate(s, lv)) return lv.id === 'skin' ? 'net' : 'hit';
    if (lv.fish) {
      const f = fishPos(lv, s.t), sn = snout(s), d = Math.hypot(f.x - sn.x, f.y - sn.y);
      if (d < wakeR(s)) return 'spooked';
      if (lv.limit && s.t > lv.limit) return 'hungry';
      return null;
    }
    if (lv.mounds) return lv.limit && s.t > lv.limit ? 'hungry' : s.wrong >= 3 ? 'sand' : null;
    if (s.x >= lv.len) return lv.limit && s.t > lv.limit ? 'late' : 'ok';
    if (lv.limit && s.t > lv.limit) return 'late';
    return null;
  }
  /** 魚開始緊張了嗎（水波邊緣快碰到魚） */
  function nervous(s, lv) { const f = fishPos(lv, s.t); if (!f) return false; const sn = snout(s); return s.wake > 0.25 && Math.hypot(f.x - sn.x, f.y - sn.y) < wakeR(s) + NERVOUS; }
  /** 第 4 關：鼻子感覺到的電訊號（只有目標沙堆有電；管子只有味道） */
  function sense(s, lv) {
    if (!lv.mounds || s.target < 0) return 0;
    const sn = snout(s), mx = lv.mounds[s.target];
    return field(Math.hypot(mx - sn.x, FLOOR - 6 - sn.y));
  }
  /** 按「咬！」：ok 咬到；water 咬到水（第 3 關會讓魚嚇跑）；sand 咬到沒有魚的沙堆或管子（第 4 關，錯三次就失敗）；pipe 咬到冒味道的管子 */
  function bite(s, lv) {
    const n = { ...s, lunge: LUNGE, bites: s.bites + 1 };
    const sn = snout(s);
    if (lv.fish) {
      const f = fishPos(lv, s.t);
      return { s: n, r: Math.hypot(f.x - sn.x, f.y - sn.y) < BITE_R ? 'ok' : 'water' };
    }
    if (lv.mounds) {
      if (sn.y < FLOOR - 70) return { s: n, r: 'water' };
      let best = -1, bd = 1e9;
      lv.mounds.forEach((mx, k) => { const d = Math.abs(mx - sn.x); if (d < bd) { bd = d; best = k; } });
      if (bd < DIG_R && best === s.target) return { s: n, r: 'ok' };
      n.wrong = s.wrong + 1;
      return { s: n, r: bd < DIG_R && best === lv.pipe ? 'pipe' : 'sand' };
    }
    return { s: n, r: 'water' };
  }
  /** 星星：過關 1 顆；時間在標準內 1 顆；第三顆每關不一樣（泡泡圈全拿、魚沒有緊張過、沒有咬錯） */
  function stars(i, s) {
    const lv = level(i);
    let n = 1;
    if (s.t <= lv.par) n++;
    if (lv.rings.length ? s.rings.length === lv.rings.length : lv.fish ? !s.nervous : s.wrong === 0) n++;
    return n;
  }
  /** 隊長示範：第 1、2 關對準下一個空隙一直游；第 3 關先在高處游，再滑下去；第 4 關貼著沙子慢慢掃，感覺到電就停下來咬 */
  function autopilot(s, lv) {
    if (lv.fish) {
      const f = fishPos(lv, s.t), sn = snout(s), dx = f.x - sn.x, d = Math.hypot(f.x - sn.x, f.y - sn.y);
      if (d < BITE_R * 0.8) return { swim: false, turn: 0, bite: true };
      if (d > 380) return { swim: true, turn: clamp((f.y - 150 - s.y) / 60, -1, 1) };
      return { swim: false, turn: clamp((f.y - sn.y) / 40, -1, 1) };
    }
    if (lv.mounds) {
      const e = sense(s, lv), sn = snout(s), mx = lv.mounds[s.target];
      if (e > SENSE * 0.6) {
        if (Math.abs(mx - sn.x) < 30 && sn.y > FLOOR - 70) return { swim: false, turn: 1, bite: true };
        return { swim: mx > sn.x + 20 && s.v < 60, turn: 1 };
      }
      return { swim: s.v < 120, turn: clamp((FLOOR - 40 - s.y) / 60, -1, 1) };
    }
    let ty = 250;
    const next = lv.gates.find((g) => g.x + GATE_W > s.x - 40);
    if (next) ty = (Math.max(next.top, SURFACE) + Math.min(next.bot, FLOOR)) / 2;
    const ring = lv.rings.find((r, k) => !s.rings.includes(k) && r.x > s.x + 20 && (!next || r.x < next.x));
    if (ring && (!next || next.x - s.x > 260)) ty = ring.y;
    return { swim: true, turn: clamp((ty - s.y) / 70, -1, 1) };
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  /** 從頭到尾跑一次：policy(s, lv) 回傳 {swim, turn, bite}。回傳結果和最後的狀態。 */
  function simulate(i, policy, { dt = 1 / 120, seed = 1, skin = 'den' } = {}) {
    const lv = level(i);
    let s = start(i, seed, skin);
    for (let k = 0; k < 120 * 90; k++) {
      const inp = policy(s, lv);
      if (inp.bite && s.lunge <= 0) { const b = bite(s, lv); s = b.s; if (b.r === 'ok') return { result: 'ok', s }; if (lv.fish) return { result: 'spooked', s }; }
      s = step(s, inp, dt, lv);
      if (lv.fish && nervous(s, lv)) s.nervous = true;
      const end = checkEnd(s, lv);
      if (end) return { result: end, s };
    }
    return { result: 'timeout', s };
  }

  // ---------- 鯊魚身體工作坊 ----------
  // 肝臟：密度用 sharkup 舊實驗的教學值（油 860、肌肉和軟骨 1080、海水 1025 kg/m³）。油占身體的比例是示意，不是真的肝臟比例。
  const RHO = { oil: 860, tissue: 1080, sea: 1025 };
  const LIVERS = [
    { id: 'oil', oil: 0.2 },      // 鯊魚的大油肝：比海水重一點點，停下來會慢慢沉
    { id: 'lean', oil: 0 },       // 沒有油的肝：重很多，沉得很快
    { id: 'bladder', oil: null }, // 硬骨魚的魚鰾：可以調到跟海水一樣重，停著也不沉
  ];
  function density(id) { const L = LIVERS.find((l) => l.id === id); if (!L) throw new RangeError('liver'); return L.oil === null ? RHO.sea : (1 - L.oil) * RHO.tissue + L.oil * RHO.oil; }
  /** 停下來的時候往下沉的速度（遊戲格／秒，跟「比海水重多少」成正比） */
  const sinkSpeed = (id) => Math.max(0, (density(id) - RHO.sea) * 2.6);
  // 尾巴：秒數是遊戲設定的示意（新月形直線快、扇形轉彎快），不是量測值
  const TAILS = { crescent: { straight: 3.2, turns: 6.1 }, fan: { straight: 4.7, turns: 4.1 } };
  const tailTime = (tail, course) => TAILS[tail][course];
  const bestTail = (course) => Object.keys(TAILS).reduce((a, b) => (TAILS[a][course] <= TAILS[b][course] ? a : b));
  // 皮膚：速度指數（光滑＝100）。盾鱗順著水流 +12（Oeffner & Lauder 2012 的真鯊魚皮比磨平的快 12.3%）；
  // 橫著擺就沒有好處；鱗太大反而變慢（Domel 等人 2018：最大的盾鱗讓游泳表現變差）。
  const SKINS = { smooth: 100, denticle: 112, sideways: 100, big: 93 };
  const skinSpeed = (id) => SKINS[id];

  // ---------- 紀錄卡（年份查證過） ----------
  const RECORDS = [
    { id: 'liver', year: 2017 },   // Gleiss 等人：32 種鯊魚，身體越大、肝臟越大，大油肝讓鯊魚比較不會沉
    { id: 'skin', year: 2012 },    // Oeffner & Lauder：真鯊魚皮比磨平的皮快 12.3%
    { id: 'quiet', year: 2024 },   // 柏克萊和 MIT：學盾鱗的細槽讓水流的雜音少了 14.3%
    { id: 'kalmijn', year: 1971 }, // 卡爾敏：貓鯊找到躲在沙裡、裝在洋菜盒裡的比目魚，還會去咬假裝成魚的電極
    { id: 'protect', year: 2021 }, // Dulvy 等人：超過三分之一的鯊魚和魟魚有滅絕危險，主要是過度捕撈
    { id: 'people', year: 2025 },  // 國際鯊魚攻擊檔案：2025 年全世界沒被惹就咬人的只有 65 次
  ];

  const api = { FLOOR, SURFACE, THRUST, LIN, K_DEN, K_SMOOTH, V_LIFT, SINK, MAX_TH, TURN, HALF, BODY_R, LUNGE, WAKE_R0, WAKE_R1, BITE_R, NERVOUS, FIELD_R, SENSE, DIG_R, GATE_W, LEVELS, level, rng, start, topSpeed, snout, sinkTarget, wakeR, step, hitGate, fishPos, checkEnd, nervous, field, sense, bite, stars, autopilot, simulate, RHO, LIVERS, density, sinkSpeed, TAILS, tailTime, bestTail, SKINS, skinSpeed, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SharkelModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
