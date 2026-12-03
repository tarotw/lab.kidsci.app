'use strict';
// 深海巨眼大魷魚的規則和數字：當巨烏賊或大王酸漿魷在漆黑深海抓魚、看遠方的光暈躲抹香鯨（深海巨怪），
// 再當科學家用紅光攝影機和電子水母把巨烏賊請到鏡頭前（美杜莎攝影機）。純函式，可以用 node 測，畫面在 glowsquid.js。
(function (root) {
  // ---------- 深海巨怪 ----------
  // 單位是「遊戲格」和秒，不是公尺。距離和速度都是遊戲的設定，只保留真的道理：
  // 1. 抹香鯨游過時會攪亮會發光的小生物；巨眼看得到很遠的光暈，比抹香鯨用聲納找到魷魚的距離還遠。
  // 2. 巨烏賊的吸盤有鋸齒環，魚扭得厲害時會滑掉；大王酸漿魷的鉤爪會跟著轉，扭也抓得住。
  // 3. 大王酸漿魷的眼睛朝前、眼睛上有發光器（像車燈）：開燈看得到前面的魚，但眼睛被亮光照著，遠方很暗的光暈就看不見（遊戲的設定）。
  const SPEED = 100;          // 魷魚游泳的速度（每秒幾格）
  const ACCEL = 5;            // 轉向、加速有多快
  const REACH = 88;           // 觸手伸得到多遠
  const GRAB_CD = 0.55;       // 抓一次之後要等多久才能再抓
  const DASH_V = 470;         // 噴水衝刺一下的速度
  const DASH_DECAY = 5;       // 衝刺的速度多快慢下來
  const DASH_CD = 1.8;        // 噴水之後要等多久
  const NEAR = 70;            // 不開燈、魚也沒發光時，只看得到這麼近
  const EYE_FAR = 560;        // 巨眼在黑暗中看得到光暈的距離
  const EYE_LIT = 175;        // 開著探照燈時，眼睛被照亮，只看得到這麼近的光暈（遊戲的設定）
  const LIGHT_R = 330, LIGHT_ANG = 0.62;   // 探照燈照得到多遠、多寬（弧度，左右各一半）
  const SONAR = 250, SONAR_ANG = 0.8;      // 抹香鯨的聲納：多遠、多寬才「聽」得到魷魚（比巨眼看得到的距離短）
  const WHALE_V = 125, HUNT_V = 175, HUNT_TURN = 1.6, LUNGE_D = 140, LUNGE_V = 290, LUNGE_T = 0.75, HUNT_MAX = 5;
  const HIT = 42;             // 抹香鯨的嘴碰到魷魚的距離
  const DODGE_R = 150;        // 畫面上的紅圈：抹香鯨進到這裡就快閃！
  const FISH_V = 34, FLEE_V = 210;
  const WIGGLE_P = 2.3, WIGGLE_ON = 0.8;   // 魚每 2.3 秒用力扭一次，扭 0.8 秒
  const BLINK_P = 2.4, BLINK_ON = 1.1;     // 會發光的小魚每 2.4 秒亮 1.1 秒
  const WHO = {
    giant: { hooks: false, lamp: false },     // 巨烏賊：鋸齒吸盤、眼睛長在兩邊、沒有探照燈
    colossal: { hooks: true, lamp: true },    // 大王酸漿魷：會轉的鉤爪、眼睛朝前、眼睛上有發光器
  };
  const LEVELS = [
    { id: 'lantern', who: 'giant', fish: 'lantern', need: 5, time: 75, nfish: 7, whale: null },
    { id: 'halo', who: 'giant', fish: 'lantern', need: 5, time: 80, nfish: 7, whale: { first: 6, every: 12, aim: 140 } },
    { id: 'light', who: 'colossal', fish: 'tooth', need: 5, time: 75, nfish: 7, whale: null },
    { id: 'trade', who: 'colossal', fish: 'tooth', need: 6, time: 90, nfish: 7, whale: { first: 8, every: 11, aim: 120 } },
    { id: 'final', who: 'colossal', fish: 'tooth', need: 8, time: 100, nfish: 8, whale: { first: 5, every: 9.5, aim: 50, chase: true } },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  const hyp = (x, y) => Math.sqrt(x * x + y * y);
  const dist = (a, b) => hyp(a.x - b.x, a.y - b.y);
  const wrapAng = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  /** 會重複的亂數（同一個種子每次一樣，方便測試）。 */
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  const thrashing = (f, t) => ((t + f.ph) % WIGGLE_P) < WIGGLE_ON;
  const blinking = (f, t) => ((t + f.bl) % BLINK_P) < BLINK_ON;
  /** 現在看得到多遠的光暈。 */
  const eyeRange = (w) => (w.light ? EYE_LIT : EYE_FAR);
  /** 這條魚現在看得到嗎？很近、自己在發光、或被探照燈照到。 */
  function fishVisible(w, f) {
    const d = dist(f, w.sq);
    if (d < NEAR) return true;
    if (w.lv.fish === 'lantern' && blinking(f, w.t) && d < EYE_FAR * 0.75) return true;
    if (w.light && d < LIGHT_R) { const a = Math.atan2(f.y - w.sq.y, f.x - w.sq.x); return Math.abs(wrapAng(a - w.sq.h)) < LIGHT_ANG; }
    return false;
  }
  /** 抹香鯨攪亮的光暈看得到嗎？（抹香鯨本身在黑暗裡看不到，看到的是牠身邊被攪亮的小生物） */
  const haloVisible = (w, wh) => wh.state !== 'gone' && dist(wh, w.sq) < eyeRange(w);

  function newFish(w, near) {
    const R = w.R, a = R() * Math.PI * 2, d = near ? 130 + R() * 260 : 260 + R() * 200;
    return { id: w.nid++, x: w.sq.x + Math.cos(a) * d, y: w.sq.y + Math.sin(a) * d, h: R() * 6.28, v: FISH_V, ph: R() * WIGGLE_P, bl: R() * BLINK_P, flee: 0 };
  }
  function create(i, seed = 1) {
    const lv = level(i), R = rng(seed * 7919 + i * 131);
    const w = { i, lv, R, t: 0, nid: 1, sq: { x: 0, y: 0, vx: 0, vy: 0, h: -Math.PI / 2, dvx: 0, dvy: 0 }, light: false, fish: [], whales: [], score: 0,
      grabCd: 0, dashCd: 0, nextWhale: lv.whale ? lv.whale.first : Infinity, respawn: [], result: null, events: [], seen: 0, detected: 0, dodged: 0, strike: null, cause: '' };
    for (let k = 0; k < lv.nfish; k++) w.fish.push(newFish(w, true));
    return w;
  }
  function spawnWhale(w) {
    const R = w.R, s = w.sq, lv = w.lv;
    // 從四面八方游過來，朝魷魚現在的位置旁邊一點點游（aim 越小，越直接衝著魷魚來）
    const a = R() * Math.PI * 2, d = 820;
    const x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d;
    const off = (R() * 2 - 1) * lv.whale.aim, px = -Math.sin(a), py = Math.cos(a);
    const tx = s.x + px * off, ty = s.y + py * off;
    const h = Math.atan2(ty - y, tx - x);
    w.whales.push({ id: w.nid++, x, y, h, v: WHALE_V, state: 'cruise', st: 0, seen: false });
  }
  const press = (inp, k) => !!(inp && inp[k]);
  /**
   * 往前算 dt 秒（會改 w）。input：
   *   tx, ty：想游到的地方（手指按的位置）；或 dx, dy：方向鍵（-1..1）
   *   grab：這一下按了「抓」；dash：這一下按了「噴水」；light：探照燈開著（只有大王酸漿魷有）
   * 發生的事放在 w.events：catch / slip / miss / spot（看到光暈）/ detect（被聲納找到）/ lunge / dodge / eaten / win / time
   */
  function step(w, input, dt) {
    if (w.result) return w;
    const lv = w.lv, who = WHO[lv.who], s = w.sq, ev = w.events;
    w.t += dt;
    w.light = who.lamp && !!(input && input.light);
    w.grabCd = Math.max(0, w.grabCd - dt); w.dashCd = Math.max(0, w.dashCd - dt);
    // 游泳
    let ux = 0, uy = 0;
    if (input && Number.isFinite(input.tx)) { const dx = input.tx - s.x, dy = input.ty - s.y, d = hyp(dx, dy); if (d > 10) { const k = Math.min(1, d / 60); ux = dx / d * k; uy = dy / d * k; } }
    else if (input && (input.dx || input.dy)) { const d = hyp(input.dx || 0, input.dy || 0); ux = (input.dx || 0) / d; uy = (input.dy || 0) / d; }
    const kk = Math.min(1, ACCEL * dt);
    s.vx += (ux * SPEED - s.vx) * kk; s.vy += (uy * SPEED - s.vy) * kk;
    if (press(input, 'dash') && w.dashCd <= 0) {
      // 噴水：有抹香鯨靠近，就往牠的路線旁邊閃；沒有的話往前衝
      let near = null, nd = Infinity;
      for (const wh of w.whales) { if (wh.state === 'gone' || wh.state === 'leave') continue; const d = dist(wh, s); if (d < nd && d < 420) { nd = d; near = wh; } }
      let ax, ay;
      if (near) { const px = -Math.sin(near.h), py = Math.cos(near.h), side = ((s.x - near.x) * px + (s.y - near.y) * py) >= 0 ? 1 : -1; ax = px * side; ay = py * side; }
      else { ax = Math.cos(s.h); ay = Math.sin(s.h); }
      s.dvx = ax * DASH_V; s.dvy = ay * DASH_V; w.dashCd = DASH_CD; ev.push({ type: 'dash', x: s.x, y: s.y, ax, ay, d: near ? nd : null });
      if (near && (near.state === 'hunt' || near.state === 'lunge')) near.dashD = nd;   // 記下噴水時抹香鯨離多遠（太早噴會被追上）
    }
    const dk = Math.exp(-DASH_DECAY * dt); s.dvx *= dk; s.dvy *= dk;
    s.x += (s.vx + s.dvx) * dt; s.y += (s.vy + s.dvy) * dt;
    const sp = hyp(s.vx + s.dvx, s.vy + s.dvy);
    if (sp > 12) { const want = Math.atan2(s.vy + s.dvy, s.vx + s.dvx); s.h += wrapAng(want - s.h) * Math.min(1, dt * 6); }
    if (w.strike) { w.strike.t -= dt; if (w.strike.t <= 0) w.strike = null; }

    // 魚：慢慢游、偶爾轉彎；被嚇到就快逃；離太遠就換一條新的
    for (let k = 0; k < w.fish.length; k++) {
      const f = w.fish[k];
      f.flee = Math.max(0, f.flee - dt);
      if (f.flee <= 0) f.h += (w.R() - 0.5) * 2.4 * dt;
      const v = f.flee > 0 ? FLEE_V : FISH_V;
      f.x += Math.cos(f.h) * v * dt; f.y += Math.sin(f.h) * v * dt;
      if (dist(f, s) > 640) w.fish[k] = newFish(w, false);
    }
    for (let k = w.respawn.length - 1; k >= 0; k--) { w.respawn[k] -= dt; if (w.respawn[k] <= 0) { w.respawn.splice(k, 1); w.fish.push(newFish(w, false)); } }

    // 抓！
    if (press(input, 'grab') && w.grabCd <= 0) {
      w.grabCd = GRAB_CD;
      let best = null, bd = Infinity;
      for (const f of w.fish) { const d = dist(f, s); if (d < bd) { bd = d; best = f; } }
      if (best && bd <= REACH) {
        w.strike = { x: best.x, y: best.y, t: 0.3 };
        if (!who.hooks && thrashing(best, w.t)) {
          // 吸盤抓到正在用力扭的滑溜魚：溜走了
          best.flee = 0.9; best.h = Math.atan2(best.y - s.y, best.x - s.x);
          ev.push({ type: 'slip', x: best.x, y: best.y });
        } else {
          w.fish.splice(w.fish.indexOf(best), 1); w.respawn.push(1.2); w.score++;
          ev.push({ type: 'catch', x: best.x, y: best.y, hooks: who.hooks, wiggle: thrashing(best, w.t) });
          if (w.score >= lv.need) { w.result = 'win'; ev.push({ type: 'win' }); return w; }
        }
      } else {
        w.strike = { x: s.x + Math.cos(s.h) * REACH, y: s.y + Math.sin(s.h) * REACH, t: 0.3 };
        ev.push({ type: 'miss', x: s.x, y: s.y });
      }
    }

    // 抹香鯨
    if (lv.whale && w.t >= w.nextWhale && !w.whales.some((x) => x.state !== 'gone')) { spawnWhale(w); w.nextWhale = w.t + lv.whale.every; }
    for (const wh of w.whales) {
      if (wh.state === 'gone') continue;
      wh.st += dt;
      const d = dist(wh, s), toS = Math.atan2(s.y - wh.y, s.x - wh.x);
      if (!wh.seen && haloVisible(w, wh)) { wh.seen = true; w.seen++; ev.push({ type: 'spot', x: wh.x, y: wh.y }); }
      if (wh.state === 'cruise') {
        // 用聲納找東西吃：魷魚在牠前面、夠近，就被「聽」到了
        if (lv.whale.chase) wh.h += Math.max(-0.35 * dt, Math.min(0.35 * dt, wrapAng(toS - wh.h)));
        if (d < SONAR && Math.abs(wrapAng(toS - wh.h)) < SONAR_ANG) { wh.state = 'hunt'; wh.st = 0; w.detected++; wh.litAt = w.light && !wh.seen; ev.push({ type: 'detect', x: wh.x, y: wh.y }); }
        else if (wh.st > 4 && Math.cos(wrapAng(toS - wh.h)) < 0 && d > 380) { wh.state = 'leave'; wh.st = 0; }
      } else if (wh.state === 'hunt') {
        wh.v = HUNT_V;
        wh.h += Math.max(-HUNT_TURN * dt, Math.min(HUNT_TURN * dt, wrapAng(toS - wh.h)));
        if (d < LUNGE_D) { wh.state = 'lunge'; wh.st = 0; wh.v = LUNGE_V; ev.push({ type: 'lunge', x: wh.x, y: wh.y }); }
        else if (wh.st > HUNT_MAX) { wh.state = 'leave'; wh.st = 0; ev.push({ type: 'dodge', x: s.x, y: s.y, giveup: true }); w.dodged++; }
      } else if (wh.state === 'lunge') {
        if (wh.st > LUNGE_T) { wh.state = 'leave'; wh.st = 0; w.dodged++; ev.push({ type: 'dodge', x: s.x, y: s.y }); }
      } else if (wh.state === 'leave') {
        wh.v = Math.min(WHALE_V * 1.1, wh.v + (WHALE_V - wh.v) * dt);
        if (d > 950) wh.state = 'gone';
      }
      const ox = wh.x, oy = wh.y;
      wh.x += Math.cos(wh.h) * wh.v * dt; wh.y += Math.sin(wh.h) * wh.v * dt;
      if (wh.state === 'hunt' || wh.state === 'lunge') {
        // 嘴巴這一小段路有沒有碰到魷魚
        const sx = wh.x - ox, sy = wh.y - oy, L2 = sx * sx + sy * sy || 1, u = Math.max(0, Math.min(1, ((s.x - ox) * sx + (s.y - oy) * sy) / L2));
        if (hyp(ox + sx * u - s.x, oy + sy * u - s.y) < HIT) { w.result = 'eaten'; w.cause = wh.litAt ? 'lit' : wh.dashD == null ? 'nodash' : wh.dashD > DODGE_R + 25 ? 'early' : 'late'; ev.push({ type: 'eaten', x: s.x, y: s.y }); return w; }
      }
    }
    w.whales = w.whales.filter((x) => x.state !== 'gone');
    if (w.t >= lv.time) { w.result = 'time'; ev.push({ type: 'time' }); }
    return w;
  }
  const visibleFish = (w) => w.fish.filter((f) => fishVisible(w, f));
  const threat = (w) => w.whales.find((x) => x.state === 'hunt' || x.state === 'lunge') || null;

  /**
   * 隊長示範：先看有沒有光暈（大王酸漿魷會常常關燈看一下遠方），看到就往抹香鯨路線的旁邊游；
   * 被聲納找到就等牠進紅圈再噴水；沒危險就開燈找魚，靠近了、魚沒在扭（或有鉤爪）就抓。
   */
  function autopilot(w, mem = {}) {
    const lv = w.lv, who = WHO[lv.who], s = w.sq, inp = { light: false };
    const hunter = threat(w);
    if (hunter) {
      const d = dist(hunter, s);
      if (d < DODGE_R && w.dashCd <= 0) inp.dash = true;
      const px = -Math.sin(hunter.h), py = Math.cos(hunter.h), side = ((s.x - hunter.x) * px + (s.y - hunter.y) * py) >= 0 ? 1 : -1;
      inp.tx = s.x + px * side * 200; inp.ty = s.y + py * side * 200;
      return inp;
    }
    const seenW = w.whales.filter((x) => x.state === 'cruise' && haloVisible(w, x));
    if (seenW.length) {
      const wh = seenW[0], px = -Math.sin(wh.h), py = Math.cos(wh.h), side = ((s.x - wh.x) * px + (s.y - wh.y) * py) >= 0 ? 1 : -1;
      inp.tx = s.x + px * side * 220; inp.ty = s.y + py * side * 220;
      mem.calm = w.t + 1.0;
      return inp;   // 燈關著，才看得到牠在哪裡
    }
    // 大王酸漿魷：有抹香鯨的關卡，每隔一下就關燈看看遠方
    if (who.lamp) {
      const scan = lv.whale ? (w.t % 2.6) < 0.55 : false;
      inp.light = !scan && !(mem.calm > w.t);
    }
    const vis = (who.lamp && !inp.light) ? w.fish.filter((f) => dist(f, s) < NEAR) : visibleFish({ ...w, light: inp.light });
    let best = null, bd = Infinity;
    for (const f of vis) { const d = dist(f, s); if (d < bd) { bd = d; best = f; } }
    if (!best && mem.target) { const f = w.fish.find((x) => x.id === mem.target); if (f && dist(f, s) < 400) { best = f; bd = dist(f, s); } }
    if (best) {
      mem.target = best.id;
      inp.tx = best.x + Math.cos(best.h) * best.v * 0.3; inp.ty = best.y + Math.sin(best.h) * best.v * 0.3;
      if (bd <= REACH * 0.85 && (who.hooks || !thrashing(best, w.t + 0.05))) inp.grab = true;
    } else {
      mem.target = null;
      mem.wa = (mem.wa ?? s.h) + 0.5 * (1 / 60);
      inp.tx = s.x + Math.cos(mem.wa) * 200; inp.ty = s.y + Math.sin(mem.wa) * 200;
    }
    return inp;
  }
  /** 從頭跑到結束：policy(w, mem) 回傳 input。 */
  function simulate(i, policy, seed = 1, dt = 1 / 60) {
    const w = create(i, seed), mem = {};
    for (let k = 0; k < 60 * 200 && !w.result; k++) { w.events = []; step(w, policy(w, mem), dt); }
    return { result: w.result || 'timeout', t: w.t, score: w.score, cause: w.cause, w };
  }

  // ---------- 美杜莎攝影機 ----------
  // 攝影機的燈：白光會嚇跑巨烏賊；不開燈什麼都拍不到；深海動物大多看不到紅光，所以用紅光。
  const LAMPS = [
    { id: 'white', ok: false },
    { id: 'red', ok: true },
    { id: 'none', ok: false },
  ];
  // 電子水母的閃法：只有「轉圈的光」（像遇到危險的深海水母發出的防盜警報）會把大掠食者引過來
  const PATTERNS = [
    { id: 'steady', pull: 0 },      // 一直亮：沒什麼特別
    { id: 'random', pull: 0.25 },   // 亂閃：有一點好奇
    { id: 'pinwheel', pull: 1 },    // 轉圈的光：防盜警報！
  ];
  const TRIPS = [
    { id: 'japan', year: 2012, approach: 0.115, back: 0.07, stay: 9, wander: 0.55, shots: 3 },   // 小笠原群島外海
    { id: 'gulf', year: 2019, approach: 0.15, back: 0.09, stay: 6, wander: 0.85, shots: 3 },     // 墨西哥灣：小巨烏賊，發現不是食物就走了
  ];
  const trip = (id) => { const t = TRIPS.find((x) => x.id === id); if (!t) throw new RangeError('trip'); return t; };
  /** 巨烏賊離鏡頭多遠：1 在黑暗外面，0 就在鏡頭前。按住閃光且閃法對，牠就靠近；放開就慢慢退回去。 */
  function approachStep(dist0, flashing, pattern, tp, dt) {
    const p = PATTERNS.find((x) => x.id === pattern);
    const pull = flashing && p ? p.pull : 0;
    const v = pull > 0.5 ? -tp.approach : pull > 0 ? -tp.approach * pull + tp.back * (1 - pull) * 0.4 : tp.back;
    return Math.max(0, Math.min(1, dist0 + v * dt));
  }
  /** 巨烏賊在鏡頭前怎麼繞（-1..1，0 是畫面正中間）。 */
  const squidSwing = (t, tp) => Math.sin(t * tp.wander * 1.7) * 0.75 + Math.sin(t * tp.wander * 0.63 + 1.3) * 0.35;
  const FRAME = 0.32;   // 牠離畫面中間多近，按快門才拍得清楚
  const inFrame = (x) => Math.abs(x) <= FRAME;

  // ---------- 紀錄卡（年份都查證過） ----------
  const RECORDS = [
    { id: 'beak', date: '1925' },        // 從抹香鯨胃裡找到的觸手，第一次描述大王酸漿魷
    { id: 'photo', date: '2004-09-30' }, // 小笠原群島外海 900 公尺：第一次拍到活巨烏賊的照片
    { id: 'video', date: '2012' },       // 小笠原群島：美杜莎＋電子水母，第一次拍到野生巨烏賊的影片
    { id: 'gulf', date: '2019-06-19' },  // 墨西哥灣 759 公尺：美國海域第一次拍到巨烏賊
    { id: 'colossal', date: '2025' },    // 南大西洋：第一次拍到活的大王酸漿魷（大約 30 公分的小寶寶）
  ];

  const api = { SPEED, ACCEL, REACH, GRAB_CD, DASH_V, DASH_DECAY, DASH_CD, NEAR, EYE_FAR, EYE_LIT, LIGHT_R, LIGHT_ANG, SONAR, SONAR_ANG, WHALE_V, HUNT_V, HUNT_TURN, LUNGE_D, LUNGE_V, LUNGE_T, HUNT_MAX, HIT, DODGE_R, FISH_V, FLEE_V, WIGGLE_P, WIGGLE_ON, BLINK_P, BLINK_ON,
    WHO, LEVELS, level, rng, dist, wrapAng, thrashing, blinking, eyeRange, fishVisible, haloVisible, create, step, visibleFish, threat, autopilot, simulate,
    LAMPS, PATTERNS, TRIPS, trip, approachStep, squidSwing, FRAME, inFrame, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GlowsquidModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
