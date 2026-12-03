'use strict';
// 虎鯨浪花戰術的規則和數字：虎鯨小隊並排衝向浮冰、照節拍一起拍尾巴把浪疊高、在下潛區潛下去，讓浪把海豹沖下浮冰；
// 還有海豚的聰明招：聲納看穿沙子（魚鰾的回聲最大）、戴海綿翻碎石找沒有魚鰾的沙鱸。純函式和小狀態機，可以用 node 測，畫面在 orcawave.js。
(function (root) {
  // ---------- 虎鯨浪花戰術 ----------
  // 單位是「遊戲格」和秒，不是公尺；浪高是遊戲的「浪力」，只保留「一起拍才疊得高、浪走遠會變小、浮冰越大越難、要換氣」。
  const D0 = 60;          // 每一次衝刺從離浮冰 60 格的地方出發
  const V = 9;            // 小隊衝刺的速度（格／秒）
  const ZONE_LO = 4, ZONE_HI = 14;   // 下潛區：離浮冰 4–14 格；比 14 格遠就潛，浪要自己走一段，會變小
  const FADE = 9;         // 浪每多走 9 格，剩下大約 37%（e 分之一）
  const AUTO_X = 8;       // 第 1 關隊長幫忙下潛的位置
  const KD = 0.35;        // 不拍尾巴的時候，浪每秒散掉一些
  const A = 1;            // 一次「一起拍」：每一隻跟上節拍的虎鯨，讓浪高 1
  const MESS = 0.82;      // 亂拍（沒對上節拍、或一拍按兩次）：大家拍的時間不一樣，浪互相抵消，剩 82%，還會有一隻跟不上
  const AIR_USE = 0.13;   // 有換氣規則的關卡：衝刺時每秒用掉 13% 的空氣
  const BREATH = 0.34;    // 浮在海面按一次「換氣」：吸進 34%
  const BREATH_CD = 0.3;  // 兩次換氣至少隔 0.3 秒（噴氣要時間）
  const WAVE_V = 30;      // 潛下去以後，浪往前走的速度
  const AFTER_T = 1.6;    // 浪打到浮冰以後，看結果的時間
  const K = 6.5;          // 沖下海豹要多高的浪：K × 浮冰大小 × (0.6 + 0.8 × 海豹離邊緣多遠)
  const S_WASH = 1.5;     // 浮冰比這個大，浪沖不過去，只能先把它打碎
  const CRACK_K = 4;      // 打碎浮冰要多高的浪：4 × 浮冰大小
  const SHRINK = 0.68;    // 打碎以後，海豹那一塊剩下原來的 68%
  // n 幾隻虎鯨、P 節拍（秒）、win 對上節拍的寬容（±秒）、S 浮冰大小、c 海豹離邊緣多遠（0 邊邊、1 正中間）、tries 可以衝幾次、time 浮冰漂走前的秒數
  const LEVELS = [
    { id: 'pair', n: 2, P: 0.8, win: 0.22, S: 1.0, c: 0.15, tries: 4, time: 50, autoDive: true, air: false, crawl: 0 },
    { id: 'dive', n: 3, P: 0.75, win: 0.19, S: 1.2, c: 0.35, tries: 4, time: 55, autoDive: false, air: false, crawl: 0 },
    { id: 'breath', n: 4, P: 0.7, win: 0.17, S: 1.3, c: 0.5, tries: 4, time: 60, autoDive: false, air: true, crawl: 0 },
    { id: 'big', n: 4, P: 0.7, win: 0.17, S: 1.9, c: 0.6, tries: 6, time: 85, autoDive: false, air: true, crawl: 0.04 },
    { id: 'real', n: 5, P: 0.64, win: 0.16, S: 2.3, c: 0.9, tries: 8, time: 110, autoDive: false, air: true, crawl: 0.08 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const need = (S, c) => K * S * (0.6 + 0.8 * c);
  const crackNeed = (S) => CRACK_K * S;
  /** 現在這塊浮冰要多高的浪：{ kind: 'crack' | 'wash', h } */
  const target = (s) => (s.S > S_WASH ? { kind: 'crack', h: crackNeed(s.S) } : { kind: 'wash', h: need(s.S, s.c) });

  function start(i) {
    const l = level(i);
    return { phase: 'surface', x: D0, H: 0, sync: 1, air: 1, S: l.S, c: l.c, used: 0, waves: 0, t: 0, T: 0, k: 0, good: 0, bad: 0, wx: 0, Hw: 0, outcome: '', reasons: [], after: 0, breathCd: 0, ev: [] };
  }
  /** 浮在海面時按「衝！」 */
  function charge(s, lv) {
    if (s.phase !== 'surface') return false;
    if (lv.air && s.air < 0.05) { s.ev.push({ type: 'noair' }); return false; }
    Object.assign(s, { phase: 'charge', x: D0, H: 0, sync: 1, t: 0, k: 0, good: 0, bad: 0 });
    s.ev.push({ type: 'charge' });
    return true;
  }
  /** 浮在海面時按「換氣」 */
  function breathe(s, lv) {
    if (s.phase !== 'surface' || !lv.air || s.breathCd > 0 || s.air >= 1) return false;
    s.air = Math.min(1, s.air + BREATH); s.breathCd = BREATH_CD;
    s.ev.push({ type: 'breath' });
    return true;
  }
  /** 衝刺時按「拍尾巴」：對上節拍（離最近的一拍 win 秒以內，而且這一拍還沒拍過）＝一起拍。回傳 'good' 或 'bad'。 */
  function tap(s, lv) {
    if (s.phase !== 'charge') return null;
    const k = Math.round(s.t / lv.P), off = s.t - k * lv.P;
    if (k >= 1 && Math.abs(off) <= lv.win && k > s.k) {
      s.k = k; s.sync = Math.min(lv.n, s.sync + 1); s.H += A * s.sync; s.good++;
      s.ev.push({ type: 'good', sync: s.sync });
      return 'good';
    }
    if (k > s.k && k >= 1) s.k = k;   // 亂拍也算用掉這一拍
    s.sync = Math.max(1, s.sync - 1); s.H *= MESS; s.bad++;
    s.ev.push({ type: 'bad', sync: s.sync });
    return 'bad';
  }
  /** 衝刺時按「潛！」：浪從這裡往浮冰走。比下潛區遠的話浪會變小。 */
  function dive(s) {
    if (s.phase !== 'charge') return false;
    const extra = Math.max(0, s.x - ZONE_HI);
    s.Hw = s.H * Math.exp(-extra / FADE); s.wx = s.x; s.early = extra > 2;
    s.phase = 'wave'; s.ev.push({ type: 'dive', early: s.early });
    return true;
  }
  function endCharge(s, why) {
    s.phase = 'after'; s.after = 0; s.outcome = why; s.used++; s.reasons.push(why); s.H = 0;
    s.ev.push({ type: 'outcome', outcome: why });
  }
  /** 浪打到浮冰：wash 沖下去（過關）、crack 打碎浮冰、slide 海豹被沖到邊邊、small 浪太小（亂拍或太早潛會標成 messy／early）。 */
  function hit(s) {
    const h = s.Hw, tg = target(s);
    let out;
    if (tg.kind === 'crack') {
      if (h >= tg.h) { s.S *= SHRINK; s.waves++; out = 'crack'; }
      else out = 'small';
    } else if (h >= tg.h) out = 'wash';
    else if (h >= tg.h * 0.5) { s.c = Math.max(0, s.c - 0.6 * h / tg.h); out = 'slide'; }
    else out = 'small';
    if (out === 'small') out = s.early ? 'early' : s.bad >= 3 && s.bad >= s.good ? 'messy' : 'small';
    if (out === 'wash') s.waves++;
    return out;
  }
  /** 往前算 dt 秒（直接改 s；發生的事情放進 s.ev 讓畫面播聲音、動畫）。 */
  function step(s, dt, lv) {
    s.T += dt; s.breathCd = Math.max(0, s.breathCd - dt);
    if (s.phase === 'charge') {
      s.t += dt; s.x -= V * dt;
      s.H *= Math.exp(-KD * dt);
      const k = Math.floor(s.t / lv.P + 1e-9);
      if (k >= 1 && k !== s.lastBeat) { s.lastBeat = k; s.ev.push({ type: 'beat', k }); }
      if (lv.air) { s.air -= AIR_USE * dt; if (s.air <= 0) { s.air = 0; endCharge(s, 'air'); return s; } }
      if (lv.autoDive && s.x <= AUTO_X) { dive(s); return s; }
      if (s.x <= 0) { s.x = 0; s.c = Math.min(lv.c, s.c + 0.25); endCharge(s, 'bump'); return s; }
    } else if (s.phase === 'wave') {
      s.wx -= WAVE_V * dt;
      if (s.wx <= 0) { s.wx = 0; const out = hit(s); endCharge(s, out); }
    } else if (s.phase === 'after') {
      s.after += dt;
      if (lv.crawl) s.c = Math.min(lv.c, s.c + lv.crawl * dt);
      if (s.after >= AFTER_T) {
        if (s.outcome === 'wash') { s.phase = 'won'; s.ev.push({ type: 'won' }); }
        else if (s.used >= lv.tries || s.T >= lv.time) { s.phase = 'lost'; s.reason = mainReason(s.reasons); s.ev.push({ type: 'lost', reason: s.reason }); }
        else { s.phase = 'surface'; s.x = D0; s.lastBeat = 0; if (!lv.air) s.air = 1; s.ev.push({ type: 'surface' }); }
      }
    } else if (s.phase === 'surface') {
      if (lv.crawl) s.c = Math.min(lv.c, s.c + lv.crawl * dt);
      if (s.T >= lv.time) { s.phase = 'lost'; s.reason = s.used ? mainReason(s.reasons) : 'drift'; s.drift = true; s.ev.push({ type: 'lost', reason: s.reason }); }
    }
    return s;
  }
  /** 輸了的時候，最該改的是哪一個：撞冰 > 沒氣 > 太早潛 > 亂拍 > 浪太小；如果打碎、沖到邊邊都有做到，代表只是差一點（close）。 */
  function mainReason(list) {
    for (const r of ['bump', 'air', 'early', 'messy']) if (list.includes(r)) return r;
    return list.some((x) => x === 'crack' || x === 'slide') ? 'close' : 'small';
  }
  /** 隊長示範：浮在海面先把氣換滿，衝刺時每一拍都準準地拍，到下潛區最近的地方（離浮冰 5 格）潛下去。 */
  function autopilot(s, lv) {
    if (s.phase === 'surface') return lv.air && s.air < 0.97 ? { breathe: true } : { charge: true };
    if (s.phase === 'charge') {
      const off = s.t - Math.round(s.t / lv.P) * lv.P, k = Math.round(s.t / lv.P);
      if (!lv.autoDive && s.x <= ZONE_LO + 1) return { dive: true };
      if (k >= 1 && k > s.k && Math.abs(off) < 0.02) return { tap: true };
    }
    return {};
  }
  /** 從頭到尾跑一關：policy(s, lv, dt) 回傳 {charge, breathe, tap, dive}。回傳 { win, reason, used, T }。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i), s = start(i);
    for (let n = 0; n < 60 * 600; n++) {
      const inp = policy(s, lv, dt) || {};
      if (inp.charge) charge(s, lv);
      if (inp.breathe) breathe(s, lv);
      if (inp.tap) tap(s, lv);
      if (inp.dive) dive(s);
      step(s, dt, lv); s.ev.length = 0;
      if (s.phase === 'won') return { win: true, used: s.used, T: s.T, reasons: s.reasons };
      if (s.phase === 'lost') return { win: false, reason: s.reason, used: s.used, T: s.T, reasons: s.reasons };
    }
    return { win: false, reason: 'timeout', used: s.used, T: s.T, reasons: s.reasons };
  }

  // ---------- 海豚的聰明招：聲納和海綿 ----------
  // 魚的回聲 9 成以上來自魚肚子裡裝空氣的「魚鰾」；沙鱸沒有魚鰾，回聲很小。海綿戴在嘴上會擋住聲納。
  const ECHO = { fish: 1, perch: 0.1, stone: 0.12, empty: 0.25 };   // 回聲有多亮（遊戲的設定，只比大小）
  const SONAR_R = 330, SONAR_R_SPONGE = 46;   // 聲納能「看」多遠（世界座標）；戴著海綿只剩一點點
  const HEARTS = 3, GOAL_FISH = 3, GOAL_PERCH = 3;
  const sonarRange = (sponge) => (sponge ? SONAR_R_SPONGE : SONAR_R);
  /** 挖一下的結果：where 'sand'（沙地）或 'rubble'（碎石堆），item 是那裡埋的東西（沒有就是 null） */
  function dig(where, item, sponge) {
    if (where === 'rubble' && !sponge) return item === 'stone' ? 'sting' : 'scrape';   // 沒戴海綿：被石頭魚刺到，或被碎石刮傷
    if (!item || item === 'empty') return 'empty';
    if (item === 'stone') return 'blocked';   // 有海綿擋著，沒事；石頭魚自己游走了
    return item;   // 'fish'（有魚鰾的魚）或 'perch'（沙鱸）
  }
  /** 隨機擺好海底：沙地裡 4 條有魚鰾的魚，碎石堆 7 堆（3 條沙鱸、2 條石頭魚、2 堆空的） */
  function layout(rand = Math.random) {
    const fish = [];
    for (let i = 0; i < 4; i++) fish.push({ x: -380 + i * 76 + rand() * 24, y: 168 + rand() * 36, kind: 'fish', got: false, seen: 0 });
    const kinds = ['perch', 'perch', 'perch', 'stone', 'stone', 'empty', 'empty'];
    for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
    const mounds = kinds.map((k, i) => ({ x: 52 + i * 50 + (rand() - 0.5) * 6, y: 150, kind: k, dug: false, seen: 0 }));
    return { fish, mounds };
  }

  // ---------- 紀錄卡（數字都查證過） ----------
  const RECORDS = [
    { id: 'weddell' },   // 南極半島的虎鯨幾乎只挑威德爾海豹：浮冰上的海豹只有大約 15% 是威德爾海豹
    { id: 'seven' },     // 有時多達 7 隻並排衝向浮冰
    { id: 'study' },     // 2009 年 1 月的觀察：成功的獵捕平均要 4.1 波、大約 30 分鐘
    { id: 'tries' },     // 失敗也拿得到：一次獵捕要 1 到 10 波、15 到 62 分鐘
    { id: 'bladder' },   // 魚的回聲 9 成以上來自魚鰾
    { id: 'sponge' },    // 鯊魚灣的海綿：媽媽傳給女兒，至少大約 180 年
  ];

  const api = { D0, V, ZONE_LO, ZONE_HI, FADE, AUTO_X, KD, A, MESS, AIR_USE, BREATH, BREATH_CD, WAVE_V, AFTER_T, K, S_WASH, CRACK_K, SHRINK, LEVELS, level, need, crackNeed, target, start, charge, breathe, tap, dive, hit, step, mainReason, autopilot, simulate, ECHO, SONAR_R, SONAR_R_SPONGE, HEARTS, GOAL_FISH, GOAL_PERCH, sonarRange, dig, layout, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OrcawaveModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
