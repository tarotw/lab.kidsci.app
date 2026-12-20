// 蝙蝠的夜空聲納戰——規則、數字、計分（可以用 node 測）。
// 玩法一「夜空獵蛾」：當一隻蝙蝠在黑暗中抓蛾。看不見，只能「叫一聲」：聲音圈飛出去，碰到東西彈回來，
//   回聲回到蝙蝠耳朵時，才短暫「看見」那個東西。回聲來得越快＝越近（距離＝聲速×來回時間÷2）。
//   回聲還沒回來就再叫，回聲會被算到新的叫聲上，距離就算錯（回聲亂掉）；靠近時回聲很快，可以叫得很快（進食嗡嗡聲）。
//   會聽的蛾聽到叫聲就俯衝閃躲；虎蛾會發出「卡嗒」聲，讓蝙蝠把距離算錯（假回聲）；樹枝也只能靠回聲發現。
//   最後一關重現 2009 年 Corcoran 等人在《科學》的實驗：大棕蝠和會干擾聲納的虎蛾 Bertholdia trigona。
// 玩法二「蝙蝠研究站」：回聲尺、長鼻蝠和龍舌蘭、死亡金屬低吼、帶病毒不生病、紫外線發光。
// 數字都是遊戲設定（聲音放慢了很多倍），真實數字寫在 config.js 的 limit。
// step() 會直接改傳進去的狀態再傳回來（遊戲每秒跑 120 次，複製太浪費）。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hyp = Math.hypot;

  // ---------- 世界（單位：公尺，遊戲設定） ----------
  const WM = 16, HM = 10;       // 夜空的大小：寬 16、高 10（y 往下變大，HM 是地面）
  const C = 12;                 // 遊戲裡的聲速：每秒 12 公尺（真的是 343，放慢大約 29 倍才看得到）
  const C_REAL = 343;           // 20°C 空氣裡的真實聲速
  const cAir = (T) => 331.3 + 0.606 * T;   // 溫度越高，聲音跑越快
  const realMs = (d, T = 20) => (2 * d / cAir(T)) * 1000;   // 真實的回聲來回時間（毫秒）
  const RING_MAX = 20;          // 聲音圈最多跑 20 公尺
  const ECHO_MAX = 10;          // 離叫聲超過 10 公尺的東西，回聲太小聲，聽不到

  // ---------- 蝙蝠 ----------
  const VB = 3.2;               // 最快每秒 3.2 公尺
  const ACC = 9;                // 轉向、加速
  const VMIN = 0.9;             // 蝙蝠不能停在空中，最慢也要飛
  const CALL_MIN = 0.07;        // 兩聲之間至少 0.07 秒（最快大約每秒 14 聲）
  const CATCH_R = 0.55;         // 碰到蛾的距離
  const CRASH_R = 0.28;         // 撞到樹枝的距離
  const DIZZY_T = 0.7;          // 回聲亂掉：蝙蝠搞不清楚，0.7 秒內只能飛一半快

  // ---------- 蛾 ----------
  const HEAR_R = 5.5;           // 會聽的蛾：蝙蝠在 5.5 公尺內叫，牠就聽得到
  const DIVE_T = 1.1, DIVE_V = 2.6;   // 俯衝 1.1 秒、每秒 2.6 公尺
  const DIVE_REST = 2.2;        // 俯衝完要喘 2.2 秒才能再俯衝（遊戲設定）
  const FLEE_T = 0.8;           // 撲空時蛾嚇一跳飛走
  const CLICK_DT = 0.13;        // 虎蛾的卡嗒聲：每 0.13 秒一聲
  const JAM_WIN = 0.35;         // 卡嗒聲在真回聲之前 0.35 秒內傳到：距離糊掉，鎖定不了
  const TETHER_R = 0.75;        // 最後一關：蛾綁在細線上繞小圈（真實實驗也是這樣）

  // ---------- 看見多久 ----------
  const LIFE = { moth: 0.9, branch: 3.5, phantom: 1.0, garble: 1.0, blur: 0.7 };

  // ---------- 關卡 ----------
  // moths：[種類, x, y]（plain 一般的蛾、ear 會聽的蛾、tiger 虎蛾、tether 綁線的蛾、tigerT 綁線的虎蛾）
  // branches：[x1, y1, x2, y2] 樹枝；lock：最後衝刺時回聲要多新才抓得準（秒）
  // need：要抓幾隻；needTiger：一定要抓到虎蛾；respawn：抓到後再飛來一隻；speed：蛾多快
  const LEVELS = [
    { id: 'echo', dur: 60, need: 2, lock: 1.0, speed: 0.45, respawn: true, bat: [2.5, 5], moths: [['plain', 9, 3.5], ['plain', 12.5, 7]], branches: [], par: 30 },
    { id: 'buzz', dur: 60, need: 3, lock: 0.45, speed: 1.25, respawn: true, bat: [2.5, 5], moths: [['plain', 8, 3], ['plain', 12, 6.5], ['plain', 13, 2.5]], branches: [], par: 25 },
    { id: 'ear', dur: 70, need: 3, lock: 0.45, speed: 1.0, respawn: true, bat: [1.8, 5], moths: [['ear', 9, 3], ['ear', 12.5, 6.5], ['ear', 13.5, 2.6]],
      branches: [[5.2, 0, 6.6, 3.6], [8.6, 10, 9.6, 6.2], [11.6, 0, 11, 2.6], [13.4, 10, 12.7, 7.5]], par: 25 },
    { id: 'jam', dur: 75, need: 3, lock: 0.45, speed: 0.9, respawn: true, bat: [1.8, 5], moths: [['plain', 7.5, 7.2], ['ear', 12.8, 6.8], ['tiger', 11.5, 3]],
      branches: [[6.4, 0, 7.4, 3.2], [9.6, 10, 10.4, 7.2]], jamR: 5, burstOn: 1.4, burstRest: 1.3, par: 25 },
    { id: 'y2009', dur: 80, need: 3, needTiger: true, lock: 0.45, speed: 0, respawn: false, room: true, bat: [2, 5], moths: [['tether', 6.5, 3], ['tether', 7.5, 7.2], ['tigerT', 12, 5]],
      branches: [], jamR: 6, burstOn: 1.8, burstRest: 1.25, par: 30 },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];

  // 每一關固定的亂數（測試可以重現）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function makeMoth(s, kind, x, y) {
    const tiger = kind === 'tiger' || kind === 'tigerT', tether = kind === 'tether' || kind === 'tigerT';
    return { id: s.nextId++, kind, tiger, tether, ear: kind === 'ear', x, y, ax: x, ay: y, ang: s.rnd() * 6.28, turn: 0, vx: 0, vy: 0,
      alive: true, dive: 0, diveEnd: -9, dvx: 0, dvy: 0, lockT: -9, missT: -9, burst: 'idle', burstT: 0, clickT: 0, clickArr: -9 };
  }
  function start(lv, seed) {
    const L = level(lv);
    const s = { lv: lv | 0, t: 0, res: null, nextId: 1, rnd: rng(seed === undefined ? 1234 + lv * 77 : seed),
      bat: { x: L.bat[0], y: L.bat[1], vx: 1.2, vy: 0 }, moths: [], branches: L.branches.map((b) => b.slice()),
      calls: [], refl: [], clicks: [], images: [], spawn: [], lastCall: null, callN: 0, callTimes: [],
      caught: 0, tigerCaught: false, garbled: 0, garbleIds: {}, callHeard: {}, dizzy: 0, seen: {}, fooled: 0, misses: 0, blurs: 0, lastEcho: null, ev: [] };
    for (const [k, x, y] of L.moths) s.moths.push(makeMoth(s, k, x, y));
    return s;
  }
  const alive = (s) => s.moths.filter((m) => m.alive);
  /** 點到線段最近的點。 */
  function nearSeg(px, py, b) {
    const [x1, y1, x2, y2] = b, dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1;
    const k = clamp(((px - x1) * dx + (py - y1) * dy) / L2, 0, 1);
    return { x: x1 + dx * k, y: y1 + dy * k };
  }
  function cross(x1, y1, x2, y2, br) {
    const [x3, y3, x4, y4] = br, d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3); if (Math.abs(d) < 1e-9) return false;
    const u = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d, v = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
    return u > 0 && u < 1 && v > 0 && v < 1;
  }
  /** 這 1 秒內叫了幾聲（叫聲速率，進食嗡嗡聲會很快）。 */
  const callRate = (s) => s.callTimes.filter((t) => s.t - t < 1).length;
  function goalsDone(s, L) { return s.caught >= L.need && (!L.needTiger || s.tigerCaught); }

  /** 收到一個聲音：蝙蝠一律把它當成「最後一次叫聲」的回聲來算距離（真蝙蝠也會這樣被騙）。 */
  function hear(s, L, src) {
    const last = s.lastCall, b = s.bat;
    const dx = src.x - b.x, dy = src.y - b.y, dd = hyp(dx, dy) || 1e-6;
    if (src.type === 'click') {
      const m = s.moths.find((q) => q.id === src.mid); if (m) m.clickArr = s.t;
      s.ev.push('click');
      if (!last || s.t - last.t > 2.5) return;
      const est = C * (s.t - last.t) / 2;
      if (est > 14) return;
      s.images.push({ kind: 'phantom', x: Math.min(WM - 0.4, Math.max(0.4, b.x + dx / dd * est)), y: Math.min(HM - 0.6, Math.max(0.6, b.y + dy / dd * est)), t: s.t, mid: src.mid, d: est, ms: realMs(est) });
      s.fooled++; s.ev.push('phantom');
      return;
    }
    if (!last) return;
    if (src.callId !== last.id) {
      // 回聲還沒回來就又叫了：這個回聲被算到新的叫聲上，距離太短，位置也就錯了
      const est = C * (s.t - last.t) / 2;
      s.images.push({ kind: 'garble', x: b.x + dx / dd * est, y: b.y + dy / dd * est, t: s.t, d: est, obj: src.obj });
      // 上一聲連一個回聲都還沒聽到就又叫了：這才算「叫太快、回聲亂掉」
      const old = s.callHeard[src.callId] || 0;
      if (!old && !s.garbleIds[src.callId]) { s.garbleIds[src.callId] = true; s.garbled++; s.dizzy = DIZZY_T; s.ev.push('garble'); }
      return;
    }
    s.callHeard[last.id] = (s.callHeard[last.id] || 0) + 1;
    const est = C * (s.t - last.t) / 2;
    if (src.obj === 'branch') { s.seen[src.bi] = true; s.images.push({ kind: 'branch', x: src.x, y: src.y, t: s.t, d: est, bi: src.bi }); return; }
    const m = s.moths.find((q) => q.id === src.mid);
    if (m && m.alive && m.tiger && s.t - m.clickArr < JAM_WIN) {
      s.images.push({ kind: 'blur', x: src.x, y: src.y, t: s.t, mid: src.mid, tiger: true, d: est });
      s.blurs++; s.ev.push('blur'); return;
    }
    if (m && m.alive) m.lockT = s.t;
    s.images.push({ kind: 'moth', x: src.x, y: src.y, t: s.t, mid: src.mid, tiger: !!(m && m.tiger), d: est, ms: realMs(est) });
    s.lastEcho = { d: est, ms: realMs(est), t: s.t };
    s.ev.push('echo');
  }

  /**
   * 一小步。input：{ steer: 有沒有指著某個地方, tx, ty: 要飛去哪（公尺）, kx, ky: 方向鍵 -1／0／1, call: 這一步叫一聲 }
   */
  function step(s, input, dt) {
    if (s.res) return s;
    const L = level(s.lv), b = s.bat, inp = input || {};
    s.ev = [];
    const t0 = s.t; s.t += dt; const t = s.t;
    // ---- 蝙蝠飛 ----
    // 用「方向＋速度」飛：轉彎有最大角速度（飛得越快轉得越慢），速度慢慢變
    let a = Math.atan2(b.vy, b.vx), v = hyp(b.vx, b.vy), ad = a, vd = v;
    if (inp.kx || inp.ky) { ad = Math.atan2(inp.ky, inp.kx); vd = VB; }
    else if (inp.steer) {
      const dx = inp.tx - b.x, dy = inp.ty - b.y, d = hyp(dx, dy);
      if (d > 0.35) { ad = Math.atan2(dy, dx); vd = clamp(d * 2, VMIN, VB); }
      else { ad = a + 1.5; vd = VMIN; }   // 到了就繞小圈（蝙蝠不能停在空中）
    }
    s.dizzy = Math.max(0, s.dizzy - dt);
    vd = Math.min(vd, s.dizzy > 0 ? VB * 0.5 : VB);
    const da = Math.atan2(Math.sin(ad - a), Math.cos(ad - a)), turn = ACC / Math.max(VMIN, v) * dt;
    a += clamp(da, -turn, turn);
    v += clamp(vd - v, -ACC * dt, ACC * dt); v = clamp(v, VMIN, VB);
    b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v;
    b.x += b.vx * dt; b.y += b.vy * dt;
    const mg = 0.4;
    if (b.x < mg) { b.x = mg; b.vx = Math.abs(b.vx); } if (b.x > WM - mg) { b.x = WM - mg; b.vx = -Math.abs(b.vx); }
    if (b.y < mg) { b.y = mg; b.vy = Math.abs(b.vy); } if (b.y > HM - mg) { b.y = HM - mg; b.vy = -Math.abs(b.vy); }
    // ---- 叫一聲 ----
    if (inp.call && (!s.lastCall || t - s.lastCall.t >= CALL_MIN)) {
      const c = { id: ++s.callN, t, x: b.x, y: b.y }; s.calls.push(c); s.lastCall = c; s.callTimes.push(t); s.ev.push('call');
      if (s.callTimes.length > 30) s.callTimes.shift();
    }
    // ---- 聲音圈往外跑：碰到蛾、樹枝就彈回來 ----
    for (const c of s.calls) {
      const r0 = C * (t0 - c.t), r1 = C * (t - c.t);
      for (const m of s.moths) {
        if (!m.alive) continue;
        const d = hyp(m.x - c.x, m.y - c.y);
        if (d > r0 && d <= r1 && d <= ECHO_MAX) {
          s.refl.push({ type: 'echo', obj: 'moth', callId: c.id, mid: m.id, x: m.x, y: m.y, t });
          const db = hyp(m.x - b.x, m.y - b.y);
          if (m.ear && db < HEAR_R && m.dive <= 0 && t - m.diveEnd > DIVE_REST) {   // 聽到了！往下、往外俯衝（地面太近就往旁邊）
            const ux = (m.x - b.x) / (db || 1), low = m.y > HM - 3; m.dive = DIVE_T; m.dvx = (ux >= 0 ? 1 : -1) * DIVE_V * (low ? 0.95 : 0.6); m.dvy = DIVE_V * (low ? -0.3 : 0.8);
            if ((m.x > WM - 2.5 && m.dvx > 0) || (m.x < 2.5 && m.dvx < 0)) m.dvx = -m.dvx;
            s.ev.push('dive');
          }
          if (m.tiger && L.jamR && db < L.jamR && m.burst === 'idle') { m.burst = 'on'; m.burstT = L.burstOn; m.clickT = 0; s.ev.push('burst'); }
        }
      }
      s.branches.forEach((br, bi) => {
        const p = nearSeg(c.x, c.y, br), d = hyp(p.x - c.x, p.y - c.y);
        if (d > r0 && d <= r1 && d <= ECHO_MAX) s.refl.push({ type: 'echo', obj: 'branch', callId: c.id, bi, x: p.x, y: p.y, t });
      });
    }
    s.calls = s.calls.filter((c) => C * (t - c.t) < RING_MAX);
    // ---- 回聲、卡嗒聲傳回蝙蝠 ----
    const back = [];
    s.refl = s.refl.filter((r) => { const d = hyp(b.x - r.x, b.y - r.y); if (C * (t - r.t) >= d) { back.push(r); return false; } return C * (t - r.t) < RING_MAX; });
    s.clicks = s.clicks.filter((c) => { const d = hyp(b.x - c.x, b.y - c.y); if (C * (t - c.t) >= d) { back.push(c); return false; } return C * (t - c.t) < RING_MAX; });
    back.sort((a, z) => a.t - z.t).forEach((src) => hear(s, L, src));
    // ---- 蛾飛 ----
    for (const m of s.moths) {
      if (!m.alive) continue;
      if (m.tether) { const w = m.tiger ? 1.9 : 1.5; m.ang += w * dt; m.x = m.ax + Math.cos(m.ang) * TETHER_R; m.y = m.ay + Math.sin(m.ang) * TETHER_R * 0.7; }
      else if (m.dive > 0) {
        m.dive -= dt; m.x += m.dvx * dt; m.y += m.dvy * dt; if (m.dive <= 0) { m.diveEnd = t; m.ang = Math.atan2(HM / 2 - m.y, WM / 2 - m.x); }
      } else {
        m.turn = clamp(m.turn + (s.rnd() - 0.5) * 9 * dt, -2.4, 2.4); m.ang += m.turn * dt;
        // 靠近邊邊就轉回中間
        const cx = WM / 2 - m.x, cy = HM / 2 - m.y;
        if (m.x < 1.4 || m.x > WM - 1.4 || m.y < 1.2 || m.y > HM - 1.6) { const want = Math.atan2(cy, cx); let da = want - m.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); m.ang += clamp(da, -3 * dt, 3 * dt); }
        const v = L.speed * (m.ear ? 1 : 1) * (t - m.missT < FLEE_T ? 2.6 : 1);
        m.x += Math.cos(m.ang) * v * dt; m.y += Math.sin(m.ang) * v * dt;
      }
      if (!m.tether) {
        // 蛾也不想撞樹枝：離樹枝太近就被推開（也不會躲進蝙蝠抓不到的角落）
        for (const br of s.branches) { const p = nearSeg(m.x, m.y, br), d = hyp(p.x - m.x, p.y - m.y); if (d < 1) { const k = (1 - d) * 3 * dt / (d || 0.1); m.x += (m.x - p.x) * k; m.y += (m.y - p.y) * k; } }
        m.x = clamp(m.x, 1, WM - 1); m.y = clamp(m.y, 0.9, HM - 1.3);
      }
      // 虎蛾：一串卡嗒聲，然後要休息一下（遊戲設定）
      if (m.tiger && m.burst !== 'idle') {
        m.burstT -= dt;
        if (m.burst === 'on') {
          m.clickT -= dt;
          if (m.clickT <= 0) { m.clickT += CLICK_DT; s.clicks.push({ type: 'click', mid: m.id, x: m.x, y: m.y, t }); }
          if (m.burstT <= 0) { m.burst = 'rest'; m.burstT = L.burstRest; s.ev.push('rest'); }
        } else if (m.burstT <= 0) m.burst = 'idle';
      }
    }
    // ---- 抓蛾 ----
    for (const m of s.moths) {
      if (!m.alive) continue;
      const d = hyp(m.x - b.x, m.y - b.y);
      if (d < CATCH_R) {
        if (t - m.lockT <= L.lock) {
          m.alive = false; s.caught++; if (m.tiger) s.tigerCaught = true; s.ev.push(m.tiger ? 'catchTiger' : 'catch'); s.lastCatch = { x: m.x, y: m.y, t, tiger: m.tiger };
          if (L.respawn && !m.tiger) s.spawn.push({ kind: m.kind, t: t + 1.2 });
        } else if (t - m.missT > 1) {   // 回聲太舊，牠早就不在那裡：撲空，蛾嚇一跳飛走
          m.missT = t; m.ang = Math.atan2(m.y - b.y, m.x - b.x); s.misses++; s.ev.push('miss');
        }
      }
    }
    // 新的蛾飛進來（從離蝙蝠遠的那一邊）
    s.spawn = s.spawn.filter((q) => {
      if (t < q.t) return true;
      const x = b.x < WM / 2 ? WM - 1.2 : 1.2, y = 1.5 + s.rnd() * (HM - 3.5);
      s.moths.push(makeMoth(s, q.kind, x, y)); return false;
    });
    s.images = s.images.filter((im) => t - im.t < LIFE[im.kind]);
    // ---- 撞樹枝 ----
    for (const br of s.branches) { const p = nearSeg(b.x, b.y, br); if (hyp(p.x - b.x, p.y - b.y) < CRASH_R) { s.res = 'crash'; s.crashAt = { x: b.x, y: b.y }; return s; } }
    if (goalsDone(s, L)) s.res = 'done';
    else if (t >= L.dur) s.res = 'time';
    return s;
  }

  // ---------- 隊長示範／自動過關 ----------
  /** 會用真位置（隊長偷看），可是叫聲的時機照規則：等回聲回來再叫，靠近就叫快一點；虎蛾在卡嗒的時候先退開。 */
  function autopilot(s) {
    const L = level(s.lv), b = s.bat, ms = alive(s);
    if (!ms.length) return { steer: true, tx: WM / 2, ty: HM / 2, call: false };
    const others = ms.filter((m) => !m.tiger);
    let pool = ms;
    if (others.length && !(L.needTiger && s.caught >= L.need - 1)) pool = others;
    let tg = pool[0], bd = 1e9;
    for (const m of pool) { const d = hyp(m.x - b.x, m.y - b.y); if (d < bd) { bd = d; tg = m; } }
    let tx = tg.x + (tg.tether ? 0 : Math.cos(tg.ang) * 0.4), ty = tg.y + (tg.tether ? 0 : Math.sin(tg.ang) * 0.4);
    const wait = tg.tiger && tg.burst === 'on';
    if (wait) { const a = Math.atan2(b.y - tg.y, b.x - tg.x) + 0.5; tx = tg.x + Math.cos(a) * 3.2; ty = tg.y + Math.sin(a) * 3.2; }
    // 樹枝擋在中間：先繞到樹枝尖端外面
    for (const br of s.branches) {
      if (!cross(b.x, b.y, tx, ty, br)) continue;
      const end0 = br[1] <= 0.01 || br[1] >= HM - 0.01, ax = end0 ? br[0] : br[2], ay = end0 ? br[1] : br[3], px = end0 ? br[2] : br[0], py = end0 ? br[3] : br[1];
      const L0 = hyp(px - ax, py - ay) || 1; tx = px + (px - ax) / L0 * 1.3; ty = py + (py - ay) / L0 * 1.3; break;
    }
    // 閃開樹枝：試幾個方向，挑最接近目標、前面 1.3 公尺都沒有樹枝的那一個
    if (s.branches.length) {
      const want = Math.atan2(ty - b.y, tx - b.x), dist = hyp(tx - b.x, ty - b.y);
      const clear = (a) => { for (let k = 0.25; k <= 1.8; k += 0.25) { const px = b.x + Math.cos(a) * k, py = b.y + Math.sin(a) * k; for (const br of s.branches) { const p = nearSeg(px, py, br); if (hyp(p.x - px, p.y - py) < 0.8) return false; } } return true; };
      let pick = null, near = null, nd = 9;
      for (const br of s.branches) { const p = nearSeg(b.x, b.y, br), d = hyp(p.x - b.x, p.y - b.y); if (d < nd) { nd = d; near = p; } }
      if (nd < 0.75) pick = Math.atan2(b.y - near.y, b.x - near.x);   // 太近了：先往外飛
      for (let i = 0; i <= 12 && pick === null; i++) for (const sg of i ? [1, -1] : [1]) { const a = want + sg * i * 0.26; if (clear(a)) { pick = a; break; } }
      if (pick === null) pick = Math.atan2(-b.vy, -b.vx);
      const avoid = Math.abs(Math.atan2(Math.sin(pick - want), Math.cos(pick - want))) > 0.01, r = avoid ? 0.6 : clamp(dist, 0.6, 3);
      tx = b.x + Math.cos(pick) * r; ty = b.y + Math.sin(pick) * r;
    }
    tx = clamp(tx, 0.6, WM - 0.6); ty = clamp(ty, 0.6, HM - 0.6);
    const since = s.lastCall ? s.t - s.lastCall.t : 99, dly = 2 * bd / C;
    const heard = s.lastCall ? (s.callHeard[s.lastCall.id] || 0) > 0 : true;
    let call = (heard || since > 1.8) && since > 0.06 && (bd < 3.5 || since > 0.5 + dly * 0.3) && (bd < ECHO_MAX - 0.5 || since > 2.2);
    if (wait) call = false;
    if (tg.tiger && tg.burst === 'idle' && bd > L.jamR - 0.3 && since < 0.9) call = false;
    return { steer: true, tx, ty, call };
  }

  /** 星星：過關 1 顆；時間剩夠多 1 顆；每一關自己的挑戰 1 顆。 */
  const STAR_T = [25, 22, 20, 18, 20];
  function bonus(s) {
    const id = level(s.lv).id;
    if (id === 'jam') return s.tigerCaught;
    if (id === 'y2009') return s.garbled <= 2;
    return s.garbled <= 1;
  }
  function stars(s) {
    if (s.res !== 'done') return 0;
    const L = level(s.lv);
    return 1 + (L.dur - s.t >= STAR_T[s.lv] ? 1 : 0) + (bonus(s) ? 1 : 0);
  }

  // ---------- 玩法二：研究站 ----------
  // 回聲尺：回聲來回要多久？選出距離（三題，第三題是冷冷的 0°C）
  const RULER = [{ d: 4, T: 20 }, { d: 1.5, T: 20 }, { d: 6, T: 0 }];
  /** 三個選項：正確（÷2）、忘了除以 2、除了兩次。 */
  function rulerOpts(q) { const c = cAir(q.T), ms = realMs(q.d, q.T); const right = c * ms / 1000 / 2; return { ms, c, opts: [right, right * 2, right / 2] }; }
  // 長鼻蝙蝠：幫幾株龍舌蘭授粉
  const AGAVE_N = 5, AGAVE_NEED = 4;
  // 死亡金屬：哪一種聲音？mem＝聲膜（超高音，回聲定位）、fold＝假聲帶（低吼，跟別的蝙蝠吵架）
  const GROWL = [{ id: 'hunt', ans: 'mem' }, { id: 'fight', ans: 'fold' }, { id: 'tree', ans: 'mem' }, { id: 'grump', ans: 'fold' }];
  // 帶病毒不生病：拍翅膀 12 下，發炎不能到 100
  const VIRUS = { flaps: 12, hurtNormal: 14, hurtBat: 3, heal: 4, max: 100 };
  // 紫外線：找出三個會發光的地方
  const GLOW = ['wing', 'foot', 'tail'];
  const STATIONS = ['ruler', 'agave', 'growl', 'virus', 'glow'];

  // ---------- 收集卡 ----------
  const RECORDS = ['echo', 'buzz', 'ear', 'jam', 'y2009', 'oops', 'mixup', 'ruler', 'agave', 'growl', 'virus', 'glow'].map((id) => ({ id }));

  const api = { DIZZY_T, WM, HM, C, C_REAL, cAir, realMs, RING_MAX, ECHO_MAX, VB, ACC, VMIN, CALL_MIN, CATCH_R, CRASH_R, HEAR_R, DIVE_T, DIVE_V, FLEE_T, CLICK_DT, JAM_WIN, TETHER_R, LIFE,
    LEVELS, level, start, alive, nearSeg, callRate, goalsDone, step, autopilot, STAR_T, bonus, stars,
    RULER, rulerOpts, AGAVE_N, AGAVE_NEED, GROWL, VIRUS, GLOW, STATIONS, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BatechoModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
