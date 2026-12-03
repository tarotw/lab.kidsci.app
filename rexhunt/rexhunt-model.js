'use strict';
// 雷克斯暴龍狩獵的規則和數字（純函式，畫面在 rexhunt.js，可以用 node 測）。
// 玩法一「暴龍狩獵」：從上往下看的草原。點地面讓暴龍走過去、按住加速、按「撲咬」。
//   暴龍的超能力就是規則：鼻子（看得到獵物的氣味飄到哪）、耳朵（聽得到遠方的腳步）、兩眼朝前（綠色的撲咬範圍）；
//   可是牠是快走者不是短跑選手：速度超過大約每小時 20 公里，腳骨受不了就會摔倒。
// 玩法二「恐龍末日偵探」：找線索，再替七種動物找地方躲過撞擊冬天。
(function (root) {
  // ---------- 單位：遊戲格和秒（1 格／秒 換算成畫面上的 0.125 公里／小時） ----------
  const KMH = 0.125;
  const WALK = 48;          // 一般走路（畫面上大約時速 6 公里）
  const ACC = 75;           // 按住加速：每秒快 75 格／秒
  const VMAX = 230;         // 加速到底（大約時速 29 公里，已經是「想用跑的」）
  const SAFE_KMH = 20;      // 再快骨頭會受不了（2017 年電腦模型：最快大約時速 18 到 27 公里，取中間偏低）
  const OVER_T = 0.5;       // 超速超過 0.5 秒就摔倒
  const LOUD_KMH = 13;      // 走得這麼快，腳步聲會「咚咚咚」
  const HEAR_R = 230;       // 獵物聽得到大聲腳步的距離
  const SEE_R = 280;        // 獵物抬頭時看得到「在動的東西」的距離
  const STILL = 12;         // 比這個慢就算「站著不動」
  const TURN = 2.6;         // 轉身速度（越快越難轉）
  const LUNGE_T = 0.32, LUNGE_V = 380;  // 撲咬：0.32 秒往前衝大約 120 格（是頭和脖子往前，不算在速度表裡）
  const HEAD = 46;          // 頭在身體中心前面多遠
  const CONTACT = 58;       // 嘴巴碰到獵物的距離
  const SMELL_R = 460, SMELL_W0 = 40, SMELL_K = 0.35, SMELL_T = 1.0; // 氣味：順著風飄多遠、多寬；聞多久會發現
  const REACT = 0.45;       // 獵物嚇到以後多久開始跑
  const FLEE = 210;         // 受驚的獵物跑走的速度（遊戲設定：比暴龍安全的最快速度快）
  const FAIL_AFTER = 1.0;   // 獵物跑了多久算失敗
  const TRIKE_SEE = 240, TRIKE_CONE = Math.PI / 3, GUARD_T = 4, HORN_ANG = (75 * Math.PI) / 180, TRIKE_TURN = 1.6;
  const DRIVE = 170;        // 被年輕暴龍趕的時候跑的速度
  const BACK = 150;         // 抓到一隻以後，其他的跑回草地的速度
  const BUSH_R = 48;        // 站在樹叢中心這麼近就算躲好了
  const LANE = 150;         // 趕的路線離暴龍多遠以內，獵物會從暴龍面前經過
  const W = { x0: -500, x1: 500, y0: -310, y1: 310 };

  // 關卡：rex [x, y, 朝向]；prey [種類, x, y, 朝向]；wind 是風往哪裡吹（單位向量）；look 是獵物抬頭的節奏
  const LEVELS = [
    { id: 'graze', time: 70, wind: null, look: { P: 5, LOOK: 1.6, WARN: 0.6, ph: 1.2 },
      rex: [-380, 150, -0.25], prey: [['edmo', 200, -10, Math.PI], ['edmo', 330, 80, Math.PI * 0.92], ['edmo', 330, -110, Math.PI * 1.08]],
      demo: [[-120, 70], [60, 20]] },
    { id: 'wind', time: 100, wind: [1, 0], look: { P: 5.5, LOOK: 1.7, WARN: 0.6, ph: 0.4 },
      rex: [-400, 0, 0], prey: [['edmo', 150, -50, 0], ['edmo', 250, 40, 0.2], ['edmo', 270, -150, -0.1], ['edmo', 100, 90, 0.1]],
      demo: [[-390, 290], [120, 290], [430, 270], [440, 40]] },
    { id: 'trike', time: 90, wind: [0, 1], look: null, forest: [[260, -170, 150], [-130, -190, 115], [10, -20, 72], [-340, -60, 82], [430, 120, 70]],
      rex: [-400, 230, -0.2], prey: [['trike', 260, -170, -Math.PI]],
      demo: [[-120, 260], [260, 240], [260, 60]] },
    // 第 4 關：要抓 3 隻。每一回合風向不同：先躲進下風處的樹叢，再叫年輕暴龍從另一邊把獵物「往你這邊」趕。
    { id: 'pack', time: 75, need: 3, wind: [-1, 0], look: { P: 5, LOOK: 1.2, WARN: 0.5, ph: 1.4 },
      rex: [-330, 120, -0.4], herd: [80, -10],
      prey: [['edmo', 75, -10, Math.PI], ['edmo', 15, -85, Math.PI * 0.9], ['edmo', 150, 60, Math.PI * 1.1], ['edmo', 165, -75, Math.PI * 0.95], ['edmo', -5, 65, Math.PI * 1.05]],
      bushes: [[-120, -10], [80, 190], [280, -10], [-150, -215]],
      rounds: [{ wind: [-1, 0], path: [[-120, -10]] }, { wind: [0, 1], path: [[-60, 150], [80, 190]] }, { wind: [1, 0], path: [[240, 150], [280, -10]] }],
      demo: [] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  const ang = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const kmh = (v) => v * KMH;

  function start(i) {
    const l = level(i);
    return {
      lv: i, t: 0, result: null, end: 0, called: false, scent: 0, flash: null, wind: l.wind, round: 0, got: 0, drive: null,
      rex: { x: l.rex[0], y: l.rex[1], a: l.rex[2], v: 0, over: 0, lunge: 0 },
      prey: l.prey.map(([kind, x, y, a], k) => ({ kind, x, y, a, a0: a, vx: 0, vy: 0, state: 'graze', alarm: 0, cause: null, k, guard: 0 })),
      teen: null,
    };
  }
  function clone(s) { return { ...s, rex: { ...s.rex }, prey: s.prey.map((p) => ({ ...p })), teen: s.teen && { ...s.teen } }; }
  /** 現在的風（第 4 關每一回合會換）。 */
  const windOf = (s) => (s.wind !== undefined ? s.wind : level(s.lv).wind);
  /** 暴龍是不是躲在某個樹叢裡（回傳樹叢編號或 -1）。 */
  function inBush(s) {
    const B = level(s.lv).bushes; if (!B) return -1;
    return B.findIndex(([x, y]) => Math.hypot(s.rex.x - x, s.rex.y - y) < BUSH_R);
  }
  /** 這一回合哪個樹叢在獵物的下風處、而且獵物趕得過去（給示範和提示用）。 */
  function goodBush(s) {
    const L = level(s.lv); if (!L.bushes) return -1;
    const [wx, wy] = windOf(s), [hx, hy] = L.herd;
    return L.bushes.findIndex(([x, y]) => (x - hx) * wx + (y - hy) * wy > 120 && Math.abs((x - hx) * wy - (y - hy) * wx) < LANE);
  }
  /** 把方向（'w' 'e' 'n' 's' 或 [dx, dy]）變成單位向量。 */
  const DIR = { w: [-1, 0], e: [1, 0], n: [0, -1], s: [0, 1] };
  const dirOf = (d) => (Array.isArray(d) ? d : DIR[d] || null);

  /** 獵物群現在是不是在抬頭看（0 沒有、1 快要抬頭、2 正在看）。 */
  function lookState(s) {
    const L = level(s.lv).look; if (!L) return 0;
    if (L.LOOK >= L.P) return 2;
    const u = (s.t + L.ph) % L.P;
    return u >= L.P - L.LOOK ? 2 : u >= L.P - L.LOOK - L.WARN ? 1 : 0;
  }
  /** 三角龍沒被打擾的時候：慢慢從朝西轉到朝東再轉回來（經過北邊，所以南邊永遠是牠的側面或背後）。 */
  const trikeHeading = (t) => -Math.PI / 2 - (Math.PI / 2) * Math.cos((2 * Math.PI * t) / 12);
  /** 暴龍的氣味會不會飄到這隻獵物：獵物在暴龍的下風處、夠近、在氣味帶裡。 */
  function inPlume(rex, p, wind) {
    if (!wind) return false;
    const dx = p.x - rex.x, dy = p.y - rex.y, along = dx * wind[0] + dy * wind[1], across = Math.abs(dx * wind[1] - dy * wind[0]);
    return along > 0 && along < SMELL_R && across < SMELL_W0 + SMELL_K * along;
  }
  const headPos = (r, extra = 0) => ({ x: r.x + Math.cos(r.a) * (HEAD + extra), y: r.y + Math.sin(r.a) * (HEAD + extra) });
  /** 牠是不是正對著暴龍（角對著你）。 */
  const facing = (p, rex) => Math.abs(ang(Math.atan2(rex.y - p.y, rex.x - p.x) - p.a)) < HORN_ANG;
  /** 現在撲出去咬不咬得到（照獵物現在的速度往前算）：畫面上綠色的「雙眼對準」。回傳獵物編號或 -1。 */
  /** 第 4 關只咬得到「被趕過來」的：站著的成年埃德蒙頓龍一下就躲開，往反方向跑走的也追不上。 */
  const biteable = (s, p) => p.state !== 'caught' && p.state !== 'back' && (!level(s.lv).need || (p.state === 'drive' && s.drive && s.drive.ok));
  function canBite(s) {
    const r = s.rex; if (r.lunge > 0 || s.result) return -1;
    for (let k = 0; k <= 16; k++) {
      const tau = (LUNGE_T * k) / 16, h = headPos(r, LUNGE_V * tau);
      for (const p of s.prey) if (biteable(s, p) && Math.hypot(p.x + p.vx * tau - h.x, p.y + p.vy * tau - h.y) < CONTACT) return p.k;
    }
    return -1;
  }
  function alarm(s, cause) {
    for (const p of s.prey) {
      if (p.state === 'caught') continue;
      if (p.kind === 'trike') { p.state = 'guard'; p.guard = GUARD_T; p.cause = cause; continue; }
      if (p.state === 'graze' || p.state === 'drive') { p.state = 'startle'; p.alarm = 0; p.cause = cause; }
    }
    if (!s.flash) s.flash = cause;
  }

  /**
   * 往前算 dt 秒。input：{tx, ty, go（走向那一點）, sprint（按住加速）, bite（按一下撲咬）, call（叫年輕暴龍去趕）}。
   * 回傳新的狀態，不改舊的。result：ok 抓到；seen 被看到、smelled 被聞到、heard 被聽到、fell 跑太快摔倒、miss 撲空、
   * early 太早撲、late 錯過、horn 被三角龍的角頂、time 天黑了。
   */
  function step(s0, inp, dt) {
    const s = clone(s0), L = level(s.lv), r = s.rex;
    s.t += dt;
    if (s.result) { s.end += dt; movePrey(s, L, dt); return s; }
    // ----- 暴龍 -----
    if (r.lunge > 0) {
      r.lunge -= dt; r.x += Math.cos(r.a) * LUNGE_V * dt; r.y += Math.sin(r.a) * LUNGE_V * dt;
      const h = headPos(r);
      for (const p of s.prey) {
        if (p.state === 'caught' || Math.hypot(p.x - h.x, p.y - h.y) >= CONTACT) continue;
        if (p.kind === 'trike' && facing(p, r)) { finish(s, 'horn'); r.v = 0; r.lunge = 0; return s; }
        if (!biteable(s, p)) continue;
        p.state = 'caught'; p.vx = 0; p.vy = 0; s.caught = p.k; r.lunge = 0; r.v = 0; s.got++;
        if (!L.need || s.got >= L.need) { finish(s, 'ok'); return s; }
        nextRound(s, L); return s;
      }
      if (r.lunge <= 0) {
        r.lunge = 0; r.v = 0;
        const already = s.prey.find((p) => p.cause && (p.state === 'startle' || p.state === 'flee'));
        let why = already ? already.cause : 'miss';
        if (!already && s.drive) { const [dx, dy] = s.drive.d; why = !s.drive.ok ? 'away' : s.prey.some((p) => (p.state === 'drive' || p.state === 'graze') && (p.x - r.x) * dx + (p.y - r.y) * dy < 20) ? 'early' : 'late'; }
        else if (!already && L.need) why = 'early';
        alarm(s, why); finish(s, why); return s;
      }
    } else {
      if (inp.bite) { r.lunge = LUNGE_T; r.over = 0; }
      else {
        const sprint = !!inp.sprint;
        let want = 0;
        if (inp.go && inp.tx !== undefined) {
          const dx = inp.tx - r.x, dy = inp.ty - r.y, d = Math.hypot(dx, dy);
          const turn = TURN / (1 + r.v / 90);
          if (d > 6) { const da = ang(Math.atan2(dy, dx) - r.a); r.a = ang(r.a + Math.max(-turn * dt, Math.min(turn * dt, da))); want = Math.abs(da) > 1.4 ? 14 : Math.min(WALK, d * 2.2); }
        }
        if (!(inp.go && inp.tx !== undefined) && !sprint && r.v < STILL && inBush(s) >= 0) {
          // 躲在樹叢裡不動的時候，兩眼一直盯著獵物
          const live = s.prey.filter((p) => p.state === 'drive' || p.state === 'graze');
          if (live.length) {
            const p = live.reduce((a, b) => (dist(a, r) < dist(b, r) ? a : b));
            const da = ang(Math.atan2(p.y - r.y, p.x - r.x) - r.a); r.a = ang(r.a + Math.max(-TURN * dt, Math.min(TURN * dt, da)));
          }
        }
        if (sprint) r.v = Math.min(VMAX, r.v + ACC * dt);
        else r.v += (want - r.v) * Math.min(1, dt * (want > r.v ? 3 : 4));
        r.x = Math.max(W.x0 + 20, Math.min(W.x1 - 20, r.x + Math.cos(r.a) * r.v * dt));
        r.y = Math.max(W.y0 + 20, Math.min(W.y1 - 20, r.y + Math.sin(r.a) * r.v * dt));
        if (kmh(r.v) > SAFE_KMH) r.over += dt; else r.over = Math.max(0, r.over - dt * 2);
        if (r.over > OVER_T) { r.v = 0; finish(s, 'fell'); alarm(s, 'fell'); s.flash = 'fell'; return s; }
      }
      const cd = inp.call && L.id === 'pack' && !s.called && s.prey.every((p) => p.state === 'graze' || p.state === 'caught') ? dirOf(inp.call === true ? 'w' : inp.call) : null;
      if (cd) {
        // 叫年輕暴龍從另一邊衝過來，把獵物往 cd 的方向趕
        const [hx, hy] = L.herd, along = (r.x - hx) * cd[0] + (r.y - hy) * cd[1], across = Math.abs((r.x - hx) * cd[1] - (r.y - hy) * cd[0]);
        const ok = along > 60 && across < LANE;
        s.called = true;
        s.drive = { d: cd, ok, ax: ok ? r.x : hx, ay: ok ? r.y : hy, t: 0 };
        s.teen = { x: hx - cd[0] * 420, y: hy - cd[1] * 420, a: Math.atan2(cd[1], cd[0]), v: DRIVE + 30 };
      }
    }
    // ----- 獵物有沒有發現暴龍 -----
    const moving = r.v > STILL && r.lunge <= 0, loud = kmh(r.v) > LOUD_KMH && r.lunge <= 0;
    const look = lookState(s), hid = inBush(s) >= 0;
    let cause = null, sniff = false;
    for (const p of s.prey) {
      if (p.state === 'caught') continue;
      const d = dist(p, r);
      if (p.kind === 'trike') {
        const front = Math.abs(ang(Math.atan2(r.y - p.y, r.x - p.x) - p.a)) < TRIKE_CONE;
        if (moving && front && d < TRIKE_SEE) cause = cause || 'seen';
      } else if (p.state === 'back') continue;   // 剛逃過一劫，忙著跑回草地
      else if (p.state === 'graze' && p.calm > 0) p.calm -= dt;   // 剛跑回來，先低頭喘口氣
      else if (p.state === 'graze' && look === 2 && moving && !hid && d < SEE_R) cause = cause || 'seen';
      else if (p.state === 'drive' && moving && !hid && d < SEE_R) cause = cause || 'seen';
      if (loud && d < HEAR_R) cause = cause || 'heard';
      if (p.state !== 'drive' && inPlume(r, p, windOf(s))) sniff = true;   // 被趕的時候忙著逃命，聞不到
    }
    s.scent = sniff ? s.scent + dt / SMELL_T : Math.max(0, s.scent - dt);
    if (s.scent >= 1) { cause = cause || 'smelled'; s.scent = 0; }
    if (cause && s.prey.some((p) => p.state === 'graze' || p.state === 'drive' || (p.kind === 'trike' && (p.state !== 'guard' || p.guard < GUARD_T - 0.5)))) alarm(s, cause);
    // 三角龍：一直被打擾就一直盯著你
    for (const p of s.prey) if (p.kind === 'trike' && p.state === 'guard' && cause) p.guard = GUARD_T;
    // ----- 年輕暴龍去趕 -----
    if (s.teen) {
      const tn = s.teen; tn.x += Math.cos(tn.a) * tn.v * dt; tn.y += Math.sin(tn.a) * tn.v * dt;
      if (s.drive && s.called) {
        const [dx, dy] = s.drive.d, live = s.prey.filter((p) => p.state === 'graze');
        if (live.length && Math.min(...live.map((p) => (p.x - tn.x) * dx + (p.y - tn.y) * dy)) < 190) for (const p of live) { p.state = 'drive'; p.a = Math.atan2(dy, dx); p.lane = ((p.x - L.herd[0]) * dy - (p.y - L.herd[1]) * dx) * 0.35; }
        if (s.prey.some((p) => p.state === 'drive')) tn.v = DRIVE;
      }
      if (tn.x < W.x0 - 200 || tn.x > W.x1 + 200 || tn.y < W.y0 - 200 || tn.y > W.y1 + 200) s.teen = null;
      else if (!s.called || !s.prey.some((p) => p.state === 'graze' || p.state === 'drive')) tn.v = Math.max(60, tn.v - 200 * dt);
    }
    if (s.drive) s.drive.t += dt;
    movePrey(s, L, dt);
    // ----- 結束了嗎 -----
    if (!s.result) {
      const gone = s.prey.filter((p) => (p.state === 'flee' && p.alarm > FAIL_AFTER));
      if (gone.length && s.prey.every((p) => p.state !== 'graze' && p.state !== 'drive' && p.state !== 'startle')) finish(s, gone[0].cause);
      else if (s.drive && s.called && s.prey.some((p) => p.state === 'drive')) {
        const [dx, dy] = s.drive.d, drv = s.prey.filter((p) => p.state === 'drive');
        if (s.drive.ok && drv.every((p) => (p.x - r.x) * dx + (p.y - r.y) * dy > 160)) { alarm(s, 'late'); finish(s, 'late'); }
        else if (!s.drive.ok && drv.every((p) => (p.x - L.herd[0]) * dx + (p.y - L.herd[1]) * dy > 330)) { alarm(s, 'away'); finish(s, 'away'); }
      }
      else if (s.t >= L.time) finish(s, 'time');
    }
    return s;
  }
  function finish(s, why) { if (!s.result) { s.result = why; s.end = 0; } }
  /** 第 4 關抓到一隻、還不夠：換下一回合（換風向），其他的跑回草地。 */
  function nextRound(s, L) {
    s.round = Math.min(L.rounds.length - 1, s.round + 1); s.wind = L.rounds[s.round].wind;
    s.called = false; s.drive = null; s.scent = 0;
    for (const p of s.prey) if (p.state !== 'caught') { const [, x, y] = L.prey[p.k]; p.state = 'back'; p.home = [x, y]; p.cause = null; p.alarm = 0; }
  }
  function movePrey(s, L, dt) {
    const r = s.rex;
    for (const p of s.prey) {
      if (p.state === 'caught') continue;
      if (p.kind === 'trike') {
        if (p.state === 'guard') {
          p.guard -= dt;
          const want = Math.atan2(r.y - p.y, r.x - p.x), da = ang(want - p.a);
          p.a = ang(p.a + Math.max(-TRIKE_TURN * dt, Math.min(TRIKE_TURN * dt, da)));
          if (p.guard <= 0 && !s.result) p.state = 'graze';
        } else {
          const da = ang(trikeHeading(s.t) - p.a);
          p.a = ang(p.a + Math.max(-TRIKE_TURN * dt, Math.min(TRIKE_TURN * dt, da)));
        }
        p.vx = 0; p.vy = 0; continue;
      }
      if (p.state === 'startle') { p.alarm += dt; p.vx = 0; p.vy = 0; if (p.alarm > REACT) { p.state = 'flee'; p.alarm = 0; } }
      if (p.state === 'flee') {
        p.alarm += dt;
        let ax = p.x - r.x, ay = p.y - r.y; const d = Math.hypot(ax, ay) || 1; ax /= d; ay /= d;
        const want = Math.atan2(ay, ax); p.a = ang(p.a + ang(want - p.a) * Math.min(1, dt * 6));
        p.vx = Math.cos(p.a) * FLEE; p.vy = Math.sin(p.a) * FLEE;
      } else if (p.state === 'drive') {
        // 往前跑，同時慢慢擠到同一條路上（經過暴龍面前，或在錯的方向跑走）
        const [dx, dy] = s.drive.d, off = (p.x - s.drive.ax) * dy - (p.y - s.drive.ay) * dx, fix = ((p.lane || 0) - off) * 2;
        p.a = Math.atan2(dy, dx); p.vx = dx * DRIVE + dy * fix; p.vy = dy * DRIVE - dx * fix;
      } else if (p.state === 'back') {
        // 跑回草地上自己的位置，回到了就繼續吃草
        const [hx, hy] = p.home, ddx = hx - p.x, ddy = hy - p.y, dd = Math.hypot(ddx, ddy);
        if (dd < 6) { p.state = 'graze'; p.vx = 0; p.vy = 0; p.a = p.a0; p.calm = 1.2; }
        else { const v = Math.min(BACK, dd * 3); p.a = Math.atan2(ddy, ddx); p.vx = (ddx / dd) * v; p.vy = (ddy / dd) * v; }
      } else if (p.state === 'graze') {
        // 低頭吃草：慢慢晃
        p.vx = Math.cos(s.t * 0.4 + p.k * 2) * 3; p.vy = Math.sin(s.t * 0.33 + p.k) * 3;
        p.a = p.a0 + 0.25 * Math.sin(s.t * 0.3 + p.k);
      } else { p.vx = 0; p.vy = 0; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (L.need) { p.x = Math.max(W.x0 - 60, Math.min(W.x1 + 60, p.x)); p.y = Math.max(W.y0 - 60, Math.min(W.y1 + 60, p.y)); }
    }
  }
  /** 剩下的時間換成星星：一半以上三顆、四分之一以上兩顆。 */
  const stars = (s) => { const f = 1 - s.t / level(s.lv).time; return f >= 0.5 ? 3 : f >= 0.25 ? 2 : 1; };

  /** 隊長示範：沿著安全路線走，獵物抬頭（或快要抬頭）時站住，咬得到就撲。 */
  function makeAutopilot(i) {
    const L = level(i); let wp = 0, pr = 0;
    return function (s) {
      const r = s.rex;
      if (L.id === 'pack') {
        if (canBite(s) >= 0 && s.drive) return { bite: true };
        if (s.called) return { go: false };
        if (s.round !== pr) { pr = s.round; wp = 0; }
        const path = L.rounds[s.round].path;
        if (wp < path.length) {
          const [tx, ty] = path[wp];
          if (Math.hypot(tx - r.x, ty - r.y) < 12) wp++;
          else {
            const near = s.prey.some((p) => (p.state === 'graze' || p.state === 'back') && dist(p, r) < SEE_R + 40);
            if (lookState(s) && near && inBush(s) < 0) return { go: false };
            return { go: true, tx, ty };
          }
        }
        if (inBush(s) < 0 || !s.prey.every((p) => p.state === 'graze' || p.state === 'caught') || r.v > STILL) return { go: false };
        const [hx, hy] = L.herd, dx = r.x - hx, dy = r.y - hy;
        return { call: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n') };
      }
      if (canBite(s) >= 0 && !(s.prey[0].kind === 'trike' && facing(s.prey[0], r))) return { bite: true };
      const look = lookState(s), near = s.prey.some((p) => p.state !== 'caught' && dist(p, r) < SEE_R + 40);
      if (look && near) return { go: false };
      if (wp < L.demo.length) {
        const [tx, ty] = L.demo[wp];
        if (Math.hypot(tx - r.x, ty - r.y) < 16) wp++;
        else return { go: true, tx, ty };
      }
      const live = s.prey.filter((p) => p.state !== 'caught');
      const p = live.reduce((a, b) => (dist(a, r) < dist(b, r) ? a : b));
      if (p.kind === 'trike' && facing(p, r)) return { go: false };
      return { go: true, tx: p.x, ty: p.y };
    };
  }
  /** 從頭跑到尾：policy(s) 回傳 input。回傳結果和最後的狀態。 */
  function simulate(i, policy, dt = 1 / 60) {
    let s = start(i);
    for (let k = 0; k < 60 * 200; k++) { s = step(s, policy(s) || {}, dt); if (s.result) return { result: s.result, s }; }
    return { result: 'timeout', s };
  }

  // ---------- 試飛（狩獵）紀錄卡：真實的化石和研究 ----------
  const RECORDS = [
    { id: 'tooth', year: 2013 },  // 埃德蒙頓龍尾巴骨頭裡卡著一顆暴龍牙，骨頭有癒合：牠逃掉了，暴龍會獵活的
    { id: 'nose', year: 2008 },   // 比較嗅球大小：暴龍是吃肉恐龍裡鼻子最靈的
    { id: 'fall', year: 2017 },   // 電腦模型：暴龍要是用跑的，腳骨會受不了
    { id: 'trike', year: 1996 },  // 三角龍骨盆上有 58 個暴龍咬痕
    { id: 'pack', year: 2021 },   // 猶他州同一個地方找到好幾隻不同年紀的畸殺龍
  ];

  // ---------- 恐龍末日偵探 ----------
  const CLUES = ['bones', 'clay', 'lava', 'fish'];
  const REFUGES = ['river', 'burrow', 'seeds', 'forest', 'plain'];
  // ok：在哪裡撐得過撞擊冬天；last：躲錯地方或根本撐不過時，大約撐幾個月（遊戲設定，用來演動畫）
  const ANIMALS = [
    { id: 'rex', ok: [], last: 2 },
    { id: 'edmo', ok: [], last: 3 },
    { id: 'toothbird', ok: [], last: 4 },
    { id: 'seedbird', ok: ['seeds'], last: 7 },
    { id: 'croc', ok: ['river'], last: 9 },
    { id: 'turtle', ok: ['river'], last: 8 },
    { id: 'mammal', ok: ['burrow'], last: 6 },
  ];
  const WINTER = 24;   // 畫面上的撞擊冬天：24 個月（研究估計陽光太暗、植物沒辦法行光合作用將近兩年）
  const animal = (id) => { const a = ANIMALS.find((x) => x.id === id); if (!a) throw new RangeError('animal'); return a; };
  const survives = (id, refuge) => animal(id).ok.includes(refuge);
  const monthsLasted = (id, refuge) => (survives(id, refuge) ? Infinity : animal(id).last);
  const SURVIVORS = ANIMALS.filter((a) => a.ok.length).map((a) => a.id);

  const api = {
    KMH, WALK, ACC, VMAX, SAFE_KMH, OVER_T, LOUD_KMH, HEAR_R, SEE_R, STILL, LUNGE_T, LUNGE_V, HEAD, CONTACT, SMELL_R, SMELL_W0, SMELL_K, SMELL_T,
    REACT, FLEE, FAIL_AFTER, TRIKE_SEE, TRIKE_CONE, GUARD_T, HORN_ANG, DRIVE, BUSH_R, LANE, W, LEVELS, level, start, step, lookState, trikeHeading, inPlume, headPos, facing, windOf, inBush, goodBush, dirOf,
    canBite, kmh, stars, makeAutopilot, simulate, ang, RECORDS, CLUES, REFUGES, ANIMALS, WINTER, animal, survives, monthsLasted, SURVIVORS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RexhuntModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
