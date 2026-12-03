'use strict';
// 一光日外的修理工：航海家 1 號遠到訊號要走一整天，指令送出去 1 天才到、回音再 1 天才回來，
// 所以要「預先想好」再送（一光日外的修理工）；再當新視野號，抓時機拍冥王星，判斷它是不是行星（飛掠冥王星）。
// 純函式和規則，可以用 node 測，畫面在 lightday.js。
(function (root) {
  // ---------- 共用：光速延遲和地球自轉 ----------
  const LIGHT = 1;      // 一光日：訊號單程走 1 天（2026 年 11 月 18 日起）
  const WIN = 0.4;      // 地球轉一圈裡，坎培拉的大天線「看得到」航海家的比例（遊戲的設定，大約 10 小時）
  const VIS = 0.5;      // 第 5 關：三座天線各自看得到的比例（三座輪流，交接的時候有一點重疊）
  const STATIONS = ['canberra', 'madrid', 'goldstone'];   // 地球往東轉，航海家先在坎培拉升起，再來馬德里、金石

  const LEVELS = [
    { id: 'hello', kind: 'day', phase0: 0.55, limit: 4.2, sec: 3.2, cmds: ['hello'] },
    { id: 'power', kind: 'year', y0: 2024, goal: 2027.5, sec: 5 },
    { id: 'thruster', kind: 'day', phase0: 0.3, limit: 5.3, sec: 3, cmds: ['heat', 'thr'] },
    { id: 'memory', kind: 'day', phase0: 0.5, limit: 8, sec: 3, cmds: ['peek', 'patch'] },
    { id: 'lost', kind: 'day', phase0: 0.1, limit: 6.5, sec: 6, cmds: ['revert', 'reboot'] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  // 第 3 關：推進器
  const TH = { DRIFT: 2 / 4.4, LIM: 2, WARM: 0.6, KICK: 0.15 };   // 天線每天偏 0.45 度、偏 2 度就對不到地球、加熱器要暖 0.6 天、冷冰冰的推進器亂噴一下多偏 0.15 度
  // 第 4 關：記憶體（4 排 × 8 格），O 是別的程式，. 是空位
  const MEM_ROWS = ['OOO..OOO', 'O....OO.', 'O..OOO..', 'OOOO....'];
  const MEM_W = 8, MEM_H = 4, PIECES = 5;
  const BROKEN = [[3, 4, 11, 12], [9, 10, 17, 18], [22, 23, 30, 31]];   // 壞掉的晶片（2×2）可能在的三個地方
  const occupied = (c) => MEM_ROWS[Math.floor(c / MEM_W)]?.[c % MEM_W] === 'O';
  const FREE = Array.from({ length: MEM_W * MEM_H }, (_, c) => c).filter((c) => !occupied(c));
  // 第 5 關：失聯 48 小時（2026 年 10 月）
  const LOST = { FP0: 1, FP1: 3, BUSY: 4.5, MISS_MAX: 0.45, HEAR: 0.3 };   // 第 1 天故障保護啟動、第 3 天恢復發訊號、第 4.5 天之前都在忙；漏聽超過 0.45 天就輸；訊號回來後要聽滿 0.3 天

  // 第 2 關：省電（單位是年和瓦）
  const PW = { S0: 5.4, DECAY: 4, SPIKE: { y: 2025.16, len: 0.06, w: 2 }, BIG: { from: 2026.6, w: 3 }, WARN: 0.7 };   // WARN：電還能撐不到 0.7 年就警告
  const INST = [
    { id: 'crs', w: 4, sci: 1 },    // 宇宙射線（真的在 2025 年 2 月 25 日關掉）
    { id: 'lecp', w: 4, sci: 1 },   // 低能量帶電粒子（真的在 2026 年 4 月 17 日關掉）
    { id: 'mag', w: 2.5, sci: 1.5 },// 磁場（還開著）
    { id: 'pws', w: 2.5, sci: 1.5 },// 電漿波（還開著）
  ];

  // ---------- 開始一關 ----------
  function start(i, seed = 0) {
    const L = level(i);
    const s = { lv: i, id: L.id, kind: L.kind, t: 0, cmds: [], downs: [], events: [], result: null, endT: null, stars: 0, hist: [] };
    if (L.kind === 'year') Object.assign(s, { y: L.y0, on: { crs: true, lecp: true, mag: true, pws: true }, offAt: {}, big: false, sci: 0 });
    if (L.id === 'hello') s.replyT = null;
    if (L.id === 'thruster') Object.assign(s, { pt: 0, heatT: null, fixT: null, lostT: null, cold: 0 });
    if (L.id === 'memory') Object.assign(s, { broken: BROKEN[((seed % 3) + 3) % 3], placed: [], mapKnown: false, garbled: 0, fixT: null, patching: false });
    if (L.id === 'lost') Object.assign(s, { ear: 0, missed: 0, heard: 0, waited: false, said: {} });
    snap(s);
    return s;
  }

  // ---------- 地球自轉：坎培拉有沒有對著航海家 ----------
  const phase = (s, t = s.t) => (((t + level(s.lv).phase0) % 1) + 1) % 1;
  const open = (s, t = s.t) => phase(s, t) < WIN;
  /** 下一次坎培拉轉過來還要幾天（現在就看得到是 0） */
  const untilOpen = (s) => (open(s) ? 0 : 1 - phase(s));
  /** 第 5 關：第 k 座天線（0 坎培拉、1 馬德里、2 金石）現在的角度（0 是剛升起） */
  const stPhase = (s, k, t = s.t) => (((phase(s, t) - k / 3) % 1) + 1) % 1;
  const visible = (s, k, t = s.t) => stPhase(s, k, t) < VIS;

  // ---------- 送出指令 ----------
  /** 回傳 ok／closed（坎培拉沒對準，送不出去）／no（現在不能送）／over */
  function send(s, cmd) {
    if (s.result) return 'over';
    const L = level(s.lv);
    if (L.kind !== 'day' || !L.cmds.includes(cmd)) return 'no';
    if (cmd === 'patch' && s.placed.length < PIECES) return 'no';
    if (L.id === 'lost' && !(s.t >= 2 && s.t < 4)) return 'no';
    if (!open(s)) return 'closed';
    const c = { cmd, sent: s.t, arrive: s.t + LIGHT, done: false };
    if (cmd === 'patch') c.data = s.placed.slice();
    s.cmds.push(c);
    s.events.push({ type: 'sent', cmd });
    return 'ok';
  }
  /** 太空船送回來的消息：在 T 發出，T + 1 天到地球 */
  function down(s, kind, T) { s.downs.push({ kind, sent: T, arrive: T + LIGHT, done: false }); }

  function arrive(s, c) {
    const T = c.arrive;
    if (s.id === 'hello') down(s, 'reply', T);
    else if (s.id === 'thruster') {
      if (s.lostT !== null && T >= s.lostT) return;             // 天線已經偏掉了，指令也收不到
      if (c.cmd === 'heat') { if (s.heatT === null) { s.heatT = T; down(s, 'warm', T); } }
      else if (s.fixT === null) {
        if (s.heatT !== null && T >= s.heatT + TH.WARM) { s.fixT = T; s.pt = 0; down(s, 'fixed', T); }
        else { s.cold++; s.pt += TH.KICK; down(s, 'cold', T); }
      }
    } else if (s.id === 'memory') {
      if (c.cmd === 'peek') down(s, 'map', T);
      else if (s.fixT === null) {
        if (c.data.some((x) => s.broken.includes(x))) { s.garbled++; down(s, 'garbled', T); }
        else { s.fixT = T; down(s, 'clean', T); }
      }
    } else if (s.id === 'lost') {
      if (T >= LOST.FP0 && T < LOST.BUSY) { s.tangleT = T; finish(s, 'tangle'); }
    }
    s.events.push({ type: 'arrive', cmd: c.cmd });
  }
  function heard(s, d) {
    s.events.push({ type: 'down', kind: d.kind });
    if (d.kind === 'reply') { s.replyT = s.t; win(s); }
    else if (d.kind === 'map') s.mapKnown = true;
    else if (d.kind === 'fixed' || d.kind === 'clean') win(s);
  }
  function win(s) {
    if (s.result) return;
    s.result = 'ok'; s.endT = s.t; s.stars = stars(s);
    s.events.push({ type: 'win' });
  }
  function finish(s, why) {
    if (s.result) return;
    s.result = why; s.endT = s.t;
    s.events.push({ type: 'fail', why });
  }

  /** 每一關結束時的星星（1～3） */
  function stars(s) {
    if (s.id === 'hello') return s.replyT <= 2.9 ? 3 : s.replyT <= 3.9 ? 2 : 1;
    if (s.id === 'power') { const r = s.sci / BEST_SCI; return r >= 0.93 ? 3 : r >= 0.8 ? 2 : 1; }
    if (s.id === 'thruster') return s.cold === 0 ? (s.t <= 4 ? 3 : 2) : 1;
    if (s.id === 'memory') return s.garbled === 0 ? (s.t <= 5.5 ? 3 : 2) : 1;
    if (s.id === 'lost') return s.missed < 0.12 ? 3 : s.missed < 0.25 ? 2 : 1;
    return 1;
  }

  // ---------- 往前走 dt（天；第 2 關是年） ----------
  function step(s, dt) {
    if (s.result) return s;
    if (s.kind === 'year') return stepYear(s, dt);
    const L = level(s.lv), t0 = s.t;
    s.t += dt;
    // 太空船上的事（實際時間）
    if (s.id === 'thruster') {
      if (s.fixT === null && s.lostT === null) {
        s.pt += TH.DRIFT * dt;
        if (s.pt >= TH.LIM) { s.lostT = s.t; s.pt = TH.LIM; }
      }
    }
    if (s.id === 'lost') {
      const present = emitting(s, s.t - LIGHT), listen = visible(s, s.ear);
      if (present && !listen) s.missed += dt;
      if (present && listen && s.t >= LOST.FP1 + LIGHT) s.heard += dt;
      for (const [k, at] of [['silent1', 2], ['silent2', 3], ['back', 4]]) if (t0 < at && s.t >= at && !s.said[k]) { s.said[k] = true; s.events.push({ type: 'note', kind: k }); }
      if (!visible(s, s.ear) && visible(s, s.ear, t0)) s.events.push({ type: 'set' });
    }
    // 指令到了、消息回來了（照時間先後）
    const due = [...s.cmds.filter((c) => !c.done && c.arrive <= s.t).map((c) => ['c', c.arrive, c]), ...s.downs.filter((d) => !d.done && d.arrive <= s.t).map((d) => ['d', d.arrive, d])].sort((a, b) => a[1] - b[1]);
    for (const [k, , o] of due) {
      if (s.result) break;
      o.done = true;
      if (k === 'c') arrive(s, o); else heard(s, o);
      // 處理到一半又多出來的消息（例如同一刻到的指令），下一格再處理
    }
    if (!s.result) {
      if (s.id === 'thruster' && s.lostT !== null && s.t >= s.lostT + LIGHT) finish(s, 'drift');
      else if (s.id === 'lost' && s.missed > LOST.MISS_MAX) finish(s, 'deaf');
      else if (s.id === 'lost' && s.heard >= LOST.HEAR) win(s);
      else if (s.t >= L.limit) finish(s, s.id === 'thruster' ? 'offline' : 'late');
    }
    snap(s);
    return s;
  }
  /** 第 5 關：航海家在 T 這一刻有沒有在發訊號（故障保護那兩天沒有） */
  const emitting = (s, T) => !(T >= LOST.FP0 && T < LOST.FP1);
  /** 太空船實際的樣子存起來，畫面上畫的是「1 天前」的樣子（光要走 1 天才看得到） */
  function snap(s) {
    const h = { t: s.t };
    if (s.id === 'thruster') Object.assign(h, { pt: s.pt, heat: s.heatT !== null && s.t >= s.heatT, warm: s.heatT !== null && s.t >= s.heatT + TH.WARM, fixed: s.fixT !== null, lost: s.lostT !== null });
    if (s.id === 'memory') Object.assign(h, { fixed: s.fixT !== null });
    if (s.id === 'lost') Object.assign(h, { busy: s.t >= LOST.FP0 && s.t < LOST.BUSY, quiet: !emitting(s, s.t) });
    s.hist.push(h);
    if (s.hist.length > 4000) s.hist.splice(0, s.hist.length - 4000);
  }
  /** T 這一刻太空船的樣子（T < 0 就用一開始的樣子） */
  function at(s, T) {
    const H = s.hist; if (!H.length || T <= H[0].t) return H[0];
    let lo = 0, hi = H.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (H[m].t <= T) lo = m; else hi = m - 1; }
    return H[lo];
  }

  // ---------- 第 4 關：把程式一段一段放進記憶體 ----------
  /** 點一格：空的就放下一段，放過的就拿起來。回傳 put／take／no */
  function place(s, cell) {
    if (s.result || s.id !== 'memory' || occupied(cell) || cell < 0 || cell >= MEM_W * MEM_H) return 'no';
    const k = s.placed.indexOf(cell);
    if (k >= 0) { s.placed.splice(k, 1); return 'take'; }
    if (s.placed.length >= PIECES) return 'no';
    s.placed.push(cell); return 'put';
  }
  /** 一排裡最長的連續空位（不管壞掉的）——沒有一個地方放得下整段 5 格 */
  function longestRun() {
    let best = 0;
    for (let r = 0; r < MEM_H; r++) { let run = 0; for (let c = 0; c < MEM_W; c++) { run = occupied(r * MEM_W + c) ? 0 : run + 1; best = Math.max(best, run); } }
    return best;
  }

  // ---------- 第 5 關：換天線聽 ----------
  /** 換到「最近升起來」、看得到航海家的那一座。回傳 ok／notyet／over */
  function handover(s) {
    if (s.result || s.id !== 'lost') return 'over';
    let pick = -1, bestP = 9;
    for (let k = 0; k < 3; k++) if (k !== s.ear && visible(s, k)) { const p = stPhase(s, k); if (p < bestP) { bestP = p; pick = k; } }
    if (pick < 0) return 'notyet';
    if (visible(s, s.ear) && stPhase(s, s.ear) < stPhase(s, pick)) return 'notyet';   // 現在這座比較新，不用換
    s.ear = pick; s.events.push({ type: 'ear', k: pick });
    return 'ok';
  }
  function wait(s) { if (s.id === 'lost' && !s.result && s.t >= 2 && s.t < 4) { s.waited = true; return 'ok'; } return 'no'; }
  /** 現在這座天線還能聽多久（天） */
  const earLeft = (s) => (visible(s, s.ear) ? VIS - stPhase(s, s.ear) : 0);

  // ---------- 第 2 關：一年少 4 瓦 ----------
  const spikeOn = (y) => y >= PW.SPIKE.y && y < PW.SPIKE.y + PW.SPIKE.len;
  /** 多出來的電（瓦）：一開始 5.4，每年少 4；關掉的儀器把電讓出來；轉身的時候要多用 2 */
  function spare(s, y = s.y) {
    let v = PW.S0 - PW.DECAY * (y - level(s.lv).y0);
    for (const I of INST) if (!s.on[I.id] && s.offAt[I.id] <= y) v += I.w;
    if (s.big && s.bigAt <= y) v += PW.BIG.w;
    if (spikeOn(y)) v -= PW.SPIKE.w;
    return v;
  }
  /** 照現在這樣（不再關東西），電會在哪一年用完 */
  function runOut(s) { for (let y = s.y; y < s.y + 4; y += 0.005) if (spare(s, y) < 0) return y; return Infinity; }
  function stepYear(s, dy) {
    const L = level(s.lv);
    s.y = Math.min(L.goal, s.y + dy); s.t += dy;
    for (const I of INST) if (s.on[I.id]) s.sci += I.sci * dy;
    if (spare(s) < 0) finish(s, 'power');
    else if (s.y >= L.goal) { if (INST.some((I) => s.on[I.id])) win(s); else finish(s, 'nosci'); }
    else if (!INST.some((I) => s.on[I.id])) finish(s, 'nosci');
    return s;
  }
  function turnOff(s, id) {
    if (s.result || s.kind !== 'year' || !s.on[id]) return 'no';
    s.on[id] = false; s.offAt[id] = s.y; s.events.push({ type: 'off', id });
    return 'ok';
  }
  function bigBang(s) {
    if (s.result || s.kind !== 'year' || s.big || s.y < PW.BIG.from) return 'no';
    s.big = true; s.bigAt = s.y; s.events.push({ type: 'big' });
    return 'ok';
  }

  // ---------- 隊長示範（自動駕駛） ----------
  /** 回傳要做的事：{send:'cmd'}、{place:cell}、{handover:true}、{off:'id'}、{big:true}、{wait:true}，或 null */
  function autopilot(s) {
    if (s.result) return null;
    if (s.id === 'power') {
      if (s.y >= PW.BIG.from && !s.big) return { big: true };
      const ahead = Math.min(level(s.lv).goal, s.y + 0.08);
      let low = Infinity; for (let y = s.y; y <= ahead; y += 0.005) low = Math.min(low, spare(s, y));
      if (low < 0.25) { const I = INST.find((x) => s.on[x.id]); if (I) return { off: I.id }; }
      return null;
    }
    if (s.id === 'hello') return open(s) && !s.cmds.length ? { send: 'hello' } : null;
    if (s.id === 'thruster') {
      if (!open(s)) return null;
      const heatSent = s.cmds.find((c) => c.cmd === 'heat');
      if (!heatSent) return { send: 'heat' };
      const thrSent = s.cmds.filter((c) => c.cmd === 'thr');
      // 推進器指令要在加熱器暖好之後才到：送出時間 + 1 ≥ 加熱器開的時間 + 0.6
      if (!thrSent.length && s.t + LIGHT >= heatSent.arrive + TH.WARM + 0.02) return { send: 'thr' };
      return null;
    }
    if (s.id === 'memory') {
      if (!s.cmds.some((c) => c.cmd === 'peek')) return open(s) ? { send: 'peek' } : null;
      if (!s.mapKnown) return null;
      const bad = s.placed.find((c) => s.broken.includes(c));
      if (bad !== undefined) return { place: bad };
      if (s.placed.length < PIECES) { const c = FREE.find((x) => !s.broken.includes(x) && !s.placed.includes(x)); return { place: c }; }
      if (s.fixT === null && !s.cmds.some((c) => c.cmd === 'patch' && !c.done)) return open(s) ? { send: 'patch' } : null;
      return null;
    }
    if (s.id === 'lost') {
      if (s.t >= 2 && s.t < 4 && !s.waited) return { wait: true };
      if (earLeft(s) < 0.03) return { handover: true };
      return null;
    }
    return null;
  }
  function act(s, a) {
    if (!a) return null;
    if (a.send) return send(s, a.send);
    if (a.place !== undefined) return place(s, a.place);
    if (a.handover) return handover(s);
    if (a.off) return turnOff(s, a.off);
    if (a.big) return bigBang(s);
    if (a.wait) return wait(s);
    return null;
  }
  /** 從頭跑到結束：policy(s) 回傳一個動作或 null。回傳結果。dt 用遊戲的天（或年）。 */
  function simulate(i, policy, { seed = 0, dt = 0.005 } = {}) {
    const s = start(i, seed);
    for (let k = 0; k < 20000 && !s.result; k++) { act(s, policy(s)); step(s, dt); s.events.length = 0; }
    return s;
  }
  // 第 2 關最多拿得到的科學分數（隊長示範的做法）
  let BEST_SCI = 1;
  BEST_SCI = simulate(1, autopilot, { dt: 0.002 }).sci;

  // ---------- 飛掠冥王星 ----------
  // x 是新視野號和冥王星的相對位置（-1 很遠還在前面，0 最接近，1 已經飛過去），單位是遊戲的。
  const FLY = { B: 0.06, SHOTS: 4, V: 0.16, SLOW: 0.3 };
  const SHOT = [
    { id: 'heart', from: -0.5, to: -0.25 },     // 飛近的時候，冥王星被太陽照亮的那一面：冰凍的心
    { id: 'mountain', from: -0.07, to: 0.07 },  // 最接近的時候才看得到細節：冰山
    { id: 'haze', from: 0.25, to: 0.5 },        // 飛過去以後回頭看，太陽在冥王星後面：藍色的天空（霧霾）
  ];
  /** 這一刻拍下去會拍到什麼：heart／mountain／haze（拍到了）、dot（太遠只是一個點）、plain（冥王星，但不是任務目標） */
  function shoot(x) {
    for (const S of SHOT) if (x >= S.from && x <= S.to) return { id: S.id, q: 1 - Math.abs((x - (S.from + S.to) / 2) / ((S.to - S.from) / 2)) };
    if (Math.abs(x) > 0.62) return { id: 'dot', q: 0 };
    return { id: 'plain', q: 0 };
  }
  /** 飛掠的速度：離冥王星越近放得越慢（慢動作），x 每秒前進多少 */
  const flySpeed = (x) => FLY.V * (FLY.SLOW + (1 - FLY.SLOW) * Math.min(1, Math.abs(x) / 0.35));
  const dist = (x) => Math.hypot(x, FLY.B);
  /** 行星的三個條件（2006 年國際天文聯合會） */
  const PLANET_RULES = ['sun', 'round', 'clear'];
  const PLUTO = { sun: true, round: true, clear: false };
  const EARTH = { sun: true, round: true, clear: true };
  const classify = (b) => (b.sun && b.round && b.clear ? 'planet' : b.sun && b.round ? 'dwarf' : 'small');

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'launch', date: '1977-09-05' },     // 航海家 1 號出發
    { id: 'crs', date: '2025-02-25' },        // 關掉宇宙射線儀器
    { id: 'tcm', date: '2017-11-28' },        // 喚醒 37 年沒用的推進器
    { id: 'fds', date: '2024-04-20' },        // 記憶體程式搬家成功
    { id: 'lightday', date: '2026-11-18' },   // 一光日
    { id: 'shout', date: '2023-08-04' },      // 航海家 2 號天線偏 2 度，靠「大喊」救回來（失敗卡）
    { id: 'pluto1930', date: '1930-02-18' },  // 湯博發現冥王星（拍到一個小點就拿到）
    { id: 'nh2015', date: '2015-07-14' },     // 新視野號飛掠冥王星
    { id: 'iau2006', date: '2006-08-24' },    // 冥王星變成矮行星
    { id: 'arrokoth', date: '2019-01-01' },   // 飛掠 Arrokoth
  ];

  const api = { LIGHT, WIN, VIS, STATIONS, LEVELS, level, TH, MEM_ROWS, MEM_W, MEM_H, PIECES, BROKEN, FREE, occupied, LOST, PW, INST, start, phase, open, untilOpen, stPhase, visible, send, step, at, emitting, place, longestRun, handover, wait, earLeft, spare, spikeOn, runOut, turnOff, bigBang, autopilot, act, simulate, stars, get BEST_SCI() { return BEST_SCI; }, FLY, SHOT, shoot, flySpeed, dist, PLANET_RULES, PLUTO, EARTH, classify, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LightdayModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
