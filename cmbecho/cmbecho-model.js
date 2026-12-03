'use strict';
// 宇宙的第一聲啼哭：抓出神祕雜音（1964 年號角天線的雜音偵探）和波長工作站（電磁波大家族各做什麼工作）的規則和數字。
// 純函式，可以用 node 測；畫面在 cmbecho.js。
(function (root) {
  // ---------- 抓出神祕雜音 ----------
  // 單位是遊戲的「沙沙」，不是真的溫度；只保留「地球上的雜音會跟著方向、時間變，宇宙來的雜音不管朝哪裡、白天晚上都一樣」。
  const COSMIC = 10;      // 神祕雜音（宇宙微波背景）：永遠是 10，朝哪裡、白天晚上都一樣
  const CLEAN = 0.5;      // 一次記錄裡，地球來的雜音小於這個，才算「乾淨」的記錄
  const PIGEON = 5;       // 每一隻坐在天線裡的鴿子
  const DROP = 2.5;       // 每一坨鴿子大便
  const SUN = 30, SUN_W = 22;   // 太陽：天線對準太陽最大聲，離太陽 22 度以外就聽不到
  const HEAT = 12, HEAT_OK = 0.3, HEAT_RATE = 0.06;  // 接收器變熱：超過綠色區才開始有雜音，滿格多 12
  const AIM_MIN = -80, AIM_MAX = 80, AIM_SPEED = 85;  // 天線方向（度）：負的是東邊（左）、0 是頭頂、正的是西邊（右，城市那邊）
  const LISTEN = 1;       // 「聽一聽、記下來」要聽 1 秒
  const FLY_IN = 2.2, FLY_OUT = 1, POOP_EVERY = 3, MAX_DROPS = 8, SCRUB = 0.45, NEST = 3;
  const ZONES = {
    east: { lo: -80, hi: -28, ico: '⬅️' },
    up: { lo: -20, hi: 20, ico: '⬆️' },
    west: { lo: 28, hi: 80, ico: '➡️' },
    city: { lo: 56, hi: 80, ico: '🏙️' },
  };
  // when：any 不管白天晚上；day／night。dayLen 一整天（白天＋晚上）幾秒；tod0 開始的時刻（0 日出、0.5 日落）；limit 觀測時間（秒）
  const LEVELS = [
    { id: 'city', limit: 40, tod0: 0.62, dayLen: 0, sun: false, heat: false, pigeons: null,
      cells: [{ zone: 'city', when: 'any' }, { zone: 'up', when: 'any' }, { zone: 'east', when: 'any' }] },
    { id: 'pigeon', limit: 60, tod0: 0.7, dayLen: 0, sun: false, heat: false, pigeons: { first: 1, every: 4.2, back: 0 },
      cells: [{ zone: 'east', when: 'any' }, { zone: 'up', when: 'any' }, { zone: 'west', when: 'any' }] },
    { id: 'daynight', limit: 48, tod0: 0.16, dayLen: 40, sun: true, heat: false, pigeons: { first: 4, every: 4.6, back: 0 },
      cells: [{ zone: 'up', when: 'day' }, { zone: 'west', when: 'day' }, { zone: 'up', when: 'night' }, { zone: 'east', when: 'night' }] },
    { id: 'final', limit: 62, tod0: 0.05, dayLen: 44, sun: true, heat: true, pigeons: { first: 3, every: 3.1, back: 5 },
      cells: [{ zone: 'east', when: 'day' }, { zone: 'up', when: 'day' }, { zone: 'west', when: 'day' }, { zone: 'east', when: 'night' }, { zone: 'up', when: 'night' }, { zone: 'west', when: 'night' }] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  /** 一天裡的時刻（0–1）：0–0.5 白天、0.5–1 晚上 */
  const tod = (s, lv) => (lv.dayLen ? (((lv.tod0 + s.t / lv.dayLen) % 1) + 1) % 1 : lv.tod0);
  const isDay = (s, lv) => tod(s, lv) < 0.5;
  /** 太陽在哪個方向（度），晚上是 null：日出在東邊 -90，中午在頭頂 0，日落在西邊 90 */
  const sunAngle = (s, lv) => { if (!lv.sun || !isDay(s, lv)) return null; return -90 + 360 * tod(s, lv); };
  /** 一個方向算不算某一區 */
  const inZone = (a, zone) => a >= ZONES[zone].lo && a <= ZONES[zone].hi;
  /** 這次記錄要填任務單的哪一格（方向和白天／晚上都要對）；沒有就是 -1 */
  function cellFor(s, lv) {
    const day = isDay(s, lv);
    let best = -1;
    lv.cells.forEach((c, i) => {
      if (!inZone(s.aim, c.zone) || (c.when === 'day' && !day) || (c.when === 'night' && day)) return;
      if (best < 0 || (s.cells[best] && !s.cells[i])) best = i;          // 先填空的格子
      else if (s.cells[best] && s.cells[i] && s.cells[best].clean && !s.cells[i].clean) best = i; // 再重做髒的
    });
    return best;
  }
  /** 現在耳機裡的雜音，拆成每一個來源 */
  function parts(s, lv) {
    const sit = s.birds.filter((b) => b.st === 'sit').length;
    const sa = sunAngle(s, lv);
    return {
      cosmic: COSMIC,
      pigeon: sit * PIGEON,
      drop: s.drops.length * DROP,
      sun: sa === null ? 0 : SUN * Math.max(0, 1 - Math.abs(s.aim - sa) / SUN_W),
      heat: lv.heat ? HEAT * Math.max(0, s.heat - HEAT_OK) / (1 - HEAT_OK) : 0,
    };
  }
  const earthOf = (p) => p.pigeon + p.drop + p.sun + p.heat;
  const noise = (s, lv) => { const p = parts(s, lv); return p.cosmic + earthOf(p); };

  function start(i) {
    const lv = level(i);
    return { t: 0, aim: lv.id === 'city' ? 70 : 0, aimTo: null, heat: 0, birds: [], drops: [], nextBird: lv.pigeons ? lv.pigeons.first : Infinity, returns: [], uid: 0,
      listen: null, cells: lv.cells.map(() => null), dirty: 0, readings: 0, shooed: 0, result: null, events: [] };
  }
  function rngOf(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function addBird(s, rng, back = false) {
    // 鴿子從左邊或右邊飛進來，降落在天線口的某一格
    const used = new Set(s.birds.filter((b) => b.st !== 'out').map((b) => b.slot));
    const free = [0, 1, 2, 3].filter((k) => !used.has(k));
    const slot = free.length ? free[Math.floor(rng() * free.length)] : 0;
    s.birds.push({ id: ++s.uid, st: 'in', t: 0, slot, side: rng() < 0.5 ? -1 : 1, poop: POOP_EVERY * (0.5 + rng() * 0.5), back });
    s.events.push(back ? 'back' : 'bird');
  }
  /**
   * 往前算 dt 秒（會改 s）。input：aim（-1 左、0、1 右）或 aimTo（要轉到的角度）、scrub（按住刷）。
   * 鴿子、大便、太陽、接收器變熱、記錄、時間到和鴿子築巢都在這裡。
   */
  function step(s, input, dt, lv, rng = Math.random) {
    if (s.result) return s;
    s.t += dt;
    // 轉天線
    if (input.aimTo !== undefined && input.aimTo !== null) {
      const d = clamp(input.aimTo, AIM_MIN, AIM_MAX) - s.aim;
      s.aim += clamp(d, -AIM_SPEED * dt, AIM_SPEED * dt);
    } else if (input.aim) s.aim = clamp(s.aim + input.aim * AIM_SPEED * dt, AIM_MIN, AIM_MAX);
    // 刷大便
    if (input.scrub) scrub(s, dt);
    // 接收器慢慢變熱
    if (lv.heat) s.heat = Math.min(1, s.heat + HEAT_RATE * dt);
    // 鴿子
    if (lv.pigeons) {
      if (s.t >= s.nextBird) { addBird(s, rng); s.nextBird = s.t + lv.pigeons.every * (0.8 + rng() * 0.4); }
      for (let k = s.returns.length - 1; k >= 0; k--) if (s.t >= s.returns[k]) { s.returns.splice(k, 1); addBird(s, rng, true); }
      for (let k = s.birds.length - 1; k >= 0; k--) {
        const b = s.birds[k]; b.t += dt;
        if (b.st === 'in' && b.t >= FLY_IN) { b.st = 'sit'; b.t = 0; s.events.push('land'); }
        else if (b.st === 'sit') { b.poop -= dt; if (b.poop <= 0) { b.poop = POOP_EVERY; if (s.drops.length < MAX_DROPS) { s.drops.push({ hp: 1, k: s.uid++ }); s.events.push('poop'); } } }
        else if (b.st === 'out' && b.t >= FLY_OUT) s.birds.splice(k, 1);
      }
    }
    // 正在聽：方向或白天晚上變了就不算
    if (s.listen) {
      const L = s.listen, p = parts(s, lv);
      const ok = cellFor(s, lv) === L.cell || (L.cell >= 0 && inZone(s.aim, lv.cells[L.cell].zone) && (lv.cells[L.cell].when === 'any' || (lv.cells[L.cell].when === 'day') === isDay(s, lv)));
      if (!ok) { s.listen = null; s.events.push('cancel'); }
      else {
        L.t += dt; L.n += dt;
        for (const k of ['pigeon', 'drop', 'sun', 'heat']) L.sum[k] += p[k] * dt;
        if (L.t >= LISTEN) finishListen(s, lv);
      }
    }
    // 輸了：鴿子築巢、時間到
    if (s.birds.filter((b) => b.st === 'sit').length >= NEST) s.result = 'nest';
    else if (s.t >= lv.limit) s.result = 'time';
    return s;
  }
  /** 「聽一聽、記下來」：天線要對著任務單上的方向；回傳 false 表示這個方向（或現在這個時間）不在任務單上 */
  function measure(s, lv) {
    if (s.result || s.listen) return false;
    const cell = cellFor(s, lv);
    if (cell < 0) { s.events.push('nocell'); return false; }
    s.listen = { cell, t: 0, n: 0, sum: { pigeon: 0, drop: 0, sun: 0, heat: 0 } };
    return true;
  }
  function finishListen(s, lv) {
    const L = s.listen, avg = {};
    for (const k of Object.keys(L.sum)) avg[k] = L.sum[k] / Math.max(1e-6, L.n);
    const earth = avg.pigeon + avg.drop + avg.sun + avg.heat;
    const cause = earth < CLEAN ? null : Object.keys(avg).reduce((a, b) => (avg[b] > avg[a] ? b : a));
    s.cells[L.cell] = { v: COSMIC + earth, earth, clean: earth < CLEAN, cause, aim: s.aim };
    s.readings++; if (earth >= CLEAN) s.dirty++;
    s.listen = null; s.events.push(earth < CLEAN ? 'clean' : 'dirty');
    return s.cells[L.cell];
  }
  /** 趕鴿子：給 id 就趕那一隻，不給就趕最近要出問題的那一隻（先趕坐著的，再趕快降落的）。最後一關趕走的鴿子 9 秒後會飛回來。 */
  function shoo(s, lv, id) {
    let b = null;
    if (id !== undefined) b = s.birds.find((x) => x.id === id && x.st !== 'out');
    else b = s.birds.filter((x) => x.st === 'sit')[0] || s.birds.filter((x) => x.st === 'in').sort((x, y) => y.t - x.t)[0];
    if (!b || s.result) return false;
    b.st = 'out'; b.t = 0; s.shooed++;
    if (lv.pigeons && lv.pigeons.back && !b.back) s.returns.push(s.t + lv.pigeons.back);   // 送走的鴿子會飛回來一次
    s.events.push('shoo');
    return b.id;
  }
  /** 刷大便：按住 0.45 秒刷掉一坨 */
  function scrub(s, dt) {
    if (!s.drops.length) return false;
    const d = s.drops[s.drops.length - 1]; d.hp -= dt / SCRUB;
    if (d.hp <= 0) { s.drops.pop(); s.events.push('clean1'); }
    return true;
  }
  /** 倒液態氦冷卻接收器 */
  function cool(s, lv) { if (!lv.heat || s.result) return false; s.heat = 0; s.events.push('cool'); return true; }
  const filled = (s) => s.cells.every(Boolean);
  const allClean = (s) => s.cells.every((c) => c && c.clean);
  /** 宣布大發現：任務單每一格都要有乾淨的記錄（而且一定都一樣大聲）。不然就出糗，回傳原因。 */
  function announce(s, lv) {
    if (s.result) return s.result;
    if (!filled(s)) s.result = 'missing';
    else if (!allClean(s)) { const bad = s.cells.filter((c) => !c.clean).sort((a, b) => b.earth - a.earth)[0]; s.result = bad.cause; }
    else s.result = 'ok';
    return s.result;
  }
  /** 星星：過關 1 顆；剩下三分之一以上的時間再 1 顆；一次髒記錄都沒有再 1 顆 */
  const stars = (s, lv) => (s.result !== 'ok' ? 0 : 1 + (lv.limit - s.t >= lv.limit / 3 ? 1 : 0) + (s.dirty === 0 ? 1 : 0));

  // ---------- 隊長示範、模擬的玩家 ----------
  /** 在一區裡挑一個離太陽最遠、又離現在最近的方向 */
  function pickAim(s, lv, zone) {
    const Z = ZONES[zone], sa = sunAngle(s, lv);
    let best = null, score = -Infinity;
    for (let a = Z.lo + 3; a <= Z.hi - 3; a += 2) {
      const sunD = sa === null ? 99 : Math.min(Math.abs(a - sa), Math.abs(a - (sa + 360 / lv.dayLen * 1.6)));   // 太陽聽的時候還會往西走一點
      const sc = Math.min(sunD, SUN_W + 10) * 3 - Math.abs(a - s.aim) * 0.2;
      if (sc > score) { score = sc; best = a; }
    }
    return best;
  }
  /** 隊長：先處理鴿子和大便、冷卻，再對著任務單上的方向一格一格記錄，全部乾淨就宣布 */
  function autopilot(s, lv, mem = {}) {
    const out = { aimTo: s.aim, scrub: false };
    const flying = s.birds.filter((b) => b.st === 'in' && b.t > 0.7);
    if (s.birds.some((b) => b.st === 'sit') || flying.length) out.shoo = true;
    if (s.drops.length) out.scrub = true;
    if (allClean(s) && filled(s)) { out.announce = true; return out; }
    const day = isDay(s, lv);
    let target = -1;
    lv.cells.forEach((c, i) => { if (target < 0 && (!s.cells[i] || !s.cells[i].clean) && (c.when === 'any' || (c.when === 'day') === day)) target = i; });
    if (target < 0) return out;   // 等天黑（或天亮）：天線先不動
    // 白天快結束的時候，不要開始聽（會跨到晚上）
    const T = tod(s, lv);
    if (lv.dayLen && lv.cells[target].when !== 'any' && ((T < 0.5 && 0.5 - T < 1.3 / lv.dayLen) || (T >= 0.5 && 1 - T < 1.3 / lv.dayLen))) return out;
    const aim = pickAim(s, lv, lv.cells[target].zone);
    out.aimTo = aim;
    const p = parts(s, lv);
    if (lv.heat && s.heat > 0.12 && !s.listen) out.cool = true;
    if (!s.listen && Math.abs(s.aim - aim) < 1.5 && earthOf(p) < 0.05 && !out.cool && s.birds.every((b) => b.st === 'out' || (b.st === 'in' && b.t < FLY_IN - 1.4))) out.measure = true;
    return out;
  }
  /** 沒經驗的小朋友：看到鴿子要反應一下、有時候忘了刷大便或冷卻、比較急著記錄、偶爾太早宣布 */
  let LAPSE = 0.15;   // 每秒分心的機會
  function novice(rng, lapse) {
    if (lapse !== undefined) LAPSE = lapse;
    const m = { seen: {}, forget: 0, lapse: 0, hurry: rng() < 0.22, sloppy: rng() < 0.3 };
    return (s, lv) => {
      const out = autopilot(s, lv);
      // 分心：偶爾有 1.5–3.5 秒在看別的地方（看筆記本、看隊長說什麼），什麼都沒按
      if (m.lapse > 0) { m.lapse -= 1 / 60; return { aimTo: s.aim }; }
      if (rng() < LAPSE / 60) { m.lapse = 1.5 + rng() * 2; return { aimTo: s.aim }; }
      // 鴿子：看到之後 0.7–2.4 秒才趕
      out.shoo = false;
      for (const b of s.birds) {
        if (b.st === 'out') continue;
        if (m.seen[b.id] === undefined) m.seen[b.id] = s.t + 0.9 + rng() * 1.9;
        if (s.t >= m.seen[b.id]) { out.shoo = b.id; break; }
      }
      // 大便：偶爾分心，晚一點才刷
      if (m.forget > 0) { m.forget -= 1 / 60; out.scrub = false; } else if (out.scrub && rng() < 0.004) m.forget = 1 + rng() * 2;
      // 冷卻：等溫度計變紅才想到
      out.cool = lv.heat && s.heat > (m.sloppy ? 0.45 : 0.32) && !s.listen;
      // 記錄：急的時候，雜音還沒清乾淨就按
      if (!s.listen && !out.announce) {
        const p = parts(s, lv), t = out.aimTo;
        const near = t !== undefined && Math.abs(s.aim - t) < 4;
        out.measure = near && (earthOf(p) < 0.05 || (m.hurry && earthOf(p) < 6 && rng() < 0.03));
      }
      // 宣布：全部格子都有東西，偶爾沒看清楚就宣布
      if (filled(s) && !allClean(s) && m.sloppy && rng() < 0.01) out.announce = true;
      // 手比較慢：轉天線慢一點
      if (out.aimTo !== undefined) out.aimTo = s.aim + clamp(out.aimTo - s.aim, -2.2, 2.2) * (0.5 + rng());
      return out;
    };
  }
  /** 從頭到尾跑一次：policy(s, lv) 回傳 {aimTo, aim, scrub, shoo, cool, measure, announce} */
  function simulate(i, policy, seed = 1, dt = 1 / 60) {
    const lv = level(i), rng = rngOf(seed), s = start(i);
    for (let k = 0; k < 60 * 200 && !s.result; k++) {
      const inp = policy(s, lv);
      if (inp.shoo) shoo(s, lv, inp.shoo === true ? undefined : inp.shoo);
      if (inp.cool) cool(s, lv);
      if (inp.measure) measure(s, lv);
      if (inp.announce) { announce(s, lv); break; }
      step(s, inp, dt, lv, rng);
      s.events.length = 0;
    }
    return { result: s.result || 'timeout', t: s.t, s, stars: stars(s, lv) };
  }

  // ---------- 波長工作站 ----------
  // 五種波（電磁波大家族），由長到短。px 是畫面上畫的波長（誇張過的），不是真的長度。
  const WAVES = [
    { id: 'radio', px: 120, real: ['好幾公尺到好幾公里', 'metres to kilometres'] },
    { id: 'micro', px: 44, real: ['大約 1 公釐到 30 公分', 'about 1 millimetre to 30 centimetres'] },
    { id: 'ir', px: 20, real: ['比頭髮還細一點', 'a little thinner than a hair'] },
    { id: 'light', px: 11, real: ['大約頭髮的百分之一', 'about a hundredth of a hair'] },
    { id: 'xray', px: 5, real: ['比原子大不了多少', 'not much bigger than an atom'] },
  ];
  // 每個工作：ok 是對的波；其他波會怎樣（path：ok 到達、bounce 被游離層彈回地面、escape 穿到太空、block 被擋住、thru 穿過去沒作用、weak 沒反應、danger 太危險、scare 嚇到）
  const JOBS = [
    { id: 'soup', ok: 'micro', path: { radio: 'thru', micro: 'ok', ir: 'weak', light: 'weak', xray: 'danger' } },
    { id: 'town', ok: 'radio', path: { radio: 'bounce', micro: 'escape', ir: 'block', light: 'block', xray: 'block' } },
    { id: 'fog', ok: 'micro', path: { radio: 'weak', micro: 'ok', ir: 'block', light: 'block', xray: 'block' } },
    { id: 'cat', ok: 'ir', path: { radio: 'thru', micro: 'thru', ir: 'ok', light: 'scare', xray: 'danger' } },
    { id: 'book', ok: 'light', path: { radio: 'thru', micro: 'thru', ir: 'weak', light: 'ok', xray: 'danger' } },
    { id: 'ship', ok: 'micro', path: { radio: 'bounce', micro: 'ok', ir: 'block', light: 'block', xray: 'block' } },
    { id: 'bone', ok: 'xray', path: { radio: 'thru', micro: 'thru', ir: 'weak', light: 'block', xray: 'ok' } },
    { id: 'echo', ok: 'micro', path: { radio: 'weak', micro: 'ok', ir: 'weak', light: 'block', xray: 'block' } },
  ];
  const job = (i) => { const j = JOBS[i]; if (!j) throw new RangeError('job'); return j; };
  /** 派一種波去做第 i 個工作：回傳 {ok, path} */
  function send(i, wave) { const j = job(i); if (!j.path[wave]) throw new RangeError('wave'); return { ok: j.ok === wave, path: j.path[wave] }; }
  /** 一次就派對的工作數 → 星星 */
  const jobStars = (firstTry) => (firstTry >= JOBS.length ? 3 : firstTry >= JOBS.length - 2 ? 2 : 1);

  // ---------- 紀錄卡（日期和數字都查證過） ----------
  const RECORDS = [
    { id: 'city', year: 1964 },   // 天線對準紐約市，雜音沒有變大：不是城市
    { id: 'trap', year: 1964 },   // 抓鴿子、刷大便，雜音還在（捕鴿器現在在美國國家航空太空博物館）
    { id: 'back', year: 1964 },   // 失敗也拿得到：鴿子被送到大約 50 公里外，又飛回來了
    { id: 'allsky', year: 1965 }, // 白天晚上、每個方向都一樣；普林斯頓的迪克說：這是大霹靂留下來的
    { id: 'nobel', year: 1978 },  // 彭齊亞斯和威爾遜得到諾貝爾物理獎
  ];

  const api = { COSMIC, CLEAN, PIGEON, DROP, SUN, SUN_W, HEAT, HEAT_OK, HEAT_RATE, AIM_MIN, AIM_MAX, AIM_SPEED, LISTEN, FLY_IN, FLY_OUT, POOP_EVERY, MAX_DROPS, SCRUB, NEST, ZONES, LEVELS, level, tod, isDay, sunAngle, inZone, cellFor, parts, earthOf, noise, start, rngOf, step, measure, shoo, scrub, cool, filled, allClean, announce, stars, pickAim, autopilot, novice, simulate, WAVES, JOBS, job, send, jobStars, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CmbechoModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
