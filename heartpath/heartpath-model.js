'use strict';
// 心導管大冒險的規則和數字：把一根細細的管子從手肘的靜脈推進心臟的右心房（導管之路），
// 再帶小紅血球走一圈心臟的四個房間（心臟四個房間）。純函式，可以用 node 測，畫面在 heartpath.js。
(function (root) {
  // ---------- 導管之路 ----------
  // 單位是「遊戲格」和秒；畫面上的血管比真的粗很多。最後一關的管子長度換算成 65 公分（福斯曼用的管子）。
  const DS = 0.1;          // 路線每 0.1 格記一個點
  const VMAX = 3.2;        // 推管子最快的速度（格／秒）
  const ACC = 5;           // 按住推，每秒加快多少
  const DEC = 6;           // 放開，每秒慢下來多少（管子在血管裡有摩擦，一放手就停）
  const VBACK = 2.2;       // 拉回來的速度
  const SR = 2.0;          // 管子尖端往左右偏的速度（格／秒）
  const TIP_R = 0.22;      // 管子尖端的半徑
  const SAFE = 1.0;        // 慢慢推（比這個慢）碰到血管壁沒關係
  const WALLK = 22;        // 推太快撞到血管壁：血管壁「痛痛值」每秒加多少（× 超過的速度）
  const WALL_REC = 10;     // 沒有撞到，痛痛值每秒少多少
  const ENTER = 0.2;       // 經過分岔口時，尖端偏到那一邊超過血管寬度的 20%，就會鑽進岔路
  const BR_SLOW = 0.45;    // 岔路的血是迎面流過來的（逆流），推不快
  const BR_PUSH = 0.4;     // 在岔路裡放手，逆流會把管子慢慢往回推
  const BEAT = 0.85;       // 心跳一下幾秒（大約每分鐘 70 下）
  const KICKS = [1, -1, -1, 1, 1, -1, 1, -1];
  const WALK_T = 2.6;      // 最後一關：走到 X 光室要幾秒
  const DEG = Math.PI / 180;

  // 路線：一段一段的「直走」「轉彎」，w 是血管的半寬（從上一段慢慢變過來）。
  // 轉彎的角度正的是往右轉。Z 是現在在身體哪裡；F 是分岔口（side +1 在右邊、-1 在左邊）。
  const S = (len, w) => ({ k: 'S', len, w });
  const Tn = (deg, len, w) => ({ k: 'T', deg, len, w });
  const Z = (z) => ({ k: 'Z', z });
  const F = (side, name, ang, len) => ({ k: 'F', side, name, ang, len });
  const PART = {
    arm: [Z('arm'), S(3, 1.35), Tn(40, 4, 1.35), S(2.5, 1.35), Tn(-100, 4.5, 1.3), S(2.5, 1.3), Tn(60, 3.5, 1.3), S(2, 1.3), Tn(-35, 3, 1.25), S(2.5, 1.25)],
    shoulder: [Z('armpit'), S(2, 1.15), Tn(80, 1.8, 1.1), S(1.5, 1.05), Tn(-95, 2.0, 1.0), S(1.5, 1.0), Tn(60, 1.6, 1.0), S(1.5, 0.95),
      Z('subclav'), Tn(-80, 1.6, 0.9), S(1.5, 0.8), Tn(50, 1.5, 0.8), S(2, 0.8), Tn(-45, 1.6, 0.85), S(2.5, 0.95)],
    fork: [Z('subclav'), S(3, 1.0), Tn(-40, 2.5, 1.0), F(1, 'arm', 55, 3), S(2, 1.0), Tn(20, 2, 1.0), S(1.5, 1.0),
      Z('brachio'), Tn(45, 2.5, 1.0), F(-1, 'neck', 55, 3.2), S(2.5, 1.0), Tn(-25, 2.5, 1.0), S(2, 1.0), Tn(-45, 2.4, 1.05), F(1, 'right', 60, 3), S(2, 1.05),
      Z('svc'), S(2.5, 1.05)],
    heart: [Z('svc'), S(2.5, 1.05), Tn(25, 2, 1.0), S(1.5, 1.0),
      Z('ra'), S(1.4, 2.0), S(1.6, 2.1), F(1, 'ivc', 75, 3), S(2.8, 2.1), S(0.6, 1.2),
      Z('rv'), S(0.5, 0.9), Tn(-40, 2.5, 1.6)],
  };
  // 關卡：hand 開始時血管的寬度；heart＝要在右心房照 X 光；kick 心跳把管子尖端推多遠；stiff 管子多硬（越硬轉彎越容易撞牆）
  const LEVELS = [
    { id: 'arm', parts: ['arm'], heart: false, kick: 0, stiff: 1.4 },
    { id: 'shoulder', parts: ['shoulder'], heart: false, kick: 0, stiff: 1.4 },
    { id: 'fork', parts: ['fork'], heart: false, kick: 0, stiff: 1.4 },
    { id: 'heart', parts: ['heart'], heart: true, kick: 0.38, stiff: 1.4 },
    { id: 'forssmann', parts: ['arm', 'shoulder', 'fork', 'heart'], heart: true, kick: 0.45, stiff: 1.5, walk: true },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  function build(i) {
    const L = level(i);
    const xs = [0], ys = [0], as = [-Math.PI / 2], ks = [0], ws = [], zs = [];
    const zones = [], forks = [], offsets = {};
    let a = -Math.PI / 2, w = null, z = 'arm';
    for (const part of L.parts) {
      offsets[part] = (xs.length - 1) * DS;
      for (const p of PART[part]) {
        if (p.k === 'Z') {
          const s0 = (xs.length - 1) * DS;
          if (!zones.length || zones[zones.length - 1].z !== p.z) { if (zones.length) zones[zones.length - 1].s1 = s0; zones.push({ z: p.z, s0, s1: s0 }); }
          z = p.z; continue;
        }
        if (p.k === 'F') { forks.push({ s: (xs.length - 1) * DS, side: p.side, name: p.name, ang: p.ang * DEG, len: p.len }); continue; }
        const n = Math.max(1, Math.round(p.len / DS)), w0 = w ?? p.w, da = p.k === 'T' ? (p.deg * DEG) / n : 0;
        if (!ws.length) { ws.push(w0); zs.push(z); }
        for (let j = 1; j <= n; j++) {
          const amid = a + da / 2;
          xs.push(xs[xs.length - 1] + Math.cos(amid) * DS); ys.push(ys[ys.length - 1] + Math.sin(amid) * DS);
          a += da; as.push(a); ks.push(da / DS); ws.push(w0 + (p.w - w0) * (j / n)); zs.push(z);
        }
        w = p.w;
      }
    }
    const len = (xs.length - 1) * DS;
    zones[zones.length - 1].s1 = len;
    const R = { xs, ys, as, ks, ws, zs, len, zones, forks, offsets };
    for (const f of forks) f.w = f.name === 'ivc' ? 1.3 : Math.max(0.6, 0.7 * widthAt(R, f.s));
    if (L.heart) {
      const ra = zones.find((q) => q.z === 'ra'), rv = zones.find((q) => q.z === 'rv');
      R.target = [ra.s0 + 0.8, rv.s0 - 0.4];
      R.valve = rv.s0; R.far = rv.s0 + 0.35; R.beat0 = ra.s0 - 2.2;
    }
    if (L.walk) R.walkAt = zones.find((q) => q.z === 'subclav').s0;
    return R;
  }
  function idx(R, s) { const f = Math.min(Math.max(s, 0), R.len) / DS; const k = Math.min(R.xs.length - 2, Math.floor(f)); return [k, f - k]; }
  function at(R, s) {
    const [k, t] = idx(R, s);
    return { x: R.xs[k] + (R.xs[k + 1] - R.xs[k]) * t, y: R.ys[k] + (R.ys[k + 1] - R.ys[k]) * t, a: R.as[k] + (R.as[k + 1] - R.as[k]) * t, k: R.ks[k + 1], w: R.ws[k] + (R.ws[k + 1] - R.ws[k]) * t, z: R.zs[k + 1] };
  }
  const widthAt = (R, s) => at(R, s).w;
  const curvAt = (R, s) => at(R, s).k;
  const zoneAt = (R, s) => at(R, s).z;
  const ROUTES = LEVELS.map((_, i) => build(i));
  const route = (i) => ROUTES[i];
  // 公分：把最後一關的「右心房中間」換算成 60 公分；前面幾關照它們在最後一關裡的位置。
  const FULL = ROUTES[LEVELS.length - 1];
  const CM = 60 / ((FULL.target[0] + FULL.target[1]) / 2);
  const CATHETER = 65;
  function cmAt(i, s) { const L = level(i); return (FULL.offsets[L.parts[0]] + s) * CM; }

  /** 岔路上的點：從分岔口斜斜地離開。 */
  function branchAt(R, f, u) {
    const p = at(R, f.s), ab = p.a + f.side * f.ang;
    return { x: p.x + Math.cos(ab) * u, y: p.y + Math.sin(ab) * u, a: ab, k: 0, w: f.w };
  }
  /** 管子尖端在畫面世界裡的位置（d 是往右偏多少）。 */
  function tipPos(R, st) {
    const p = st.br ? branchAt(R, R.forks[st.br.i], st.br.s) : at(R, st.s), d = st.br ? st.br.d : st.d;
    return { x: p.x - Math.sin(p.a) * d, y: p.y + Math.cos(p.a) * d, a: p.a, w: p.w };
  }

  function start(i) {
    return { s: 0, d: 0, v: 0, wall: 0, maxWall: 0, t: 0, br: null, res: null, contact: 0, moving: false, xrays: 0, xray: null, walk: 0, walked: false, beats: 0, kick: 0, enteredBr: 0 };
  }
  const inTarget = (R, st) => !!R.target && !st.br && st.s >= R.target[0] && st.s <= R.target[1];
  const canXray = (st, i) => !level(i).walk || st.walked;
  /** 一小步。input：push 按住推、pull 拉回、steer -1..1（往左右偏）或 aim（尖端要偏到哪裡，格）、xray 照一張 X 光。 */
  function step(st, input, dt, i) {
    if (st.res) return st;
    const L = level(i), R = route(i), inp = input || {};
    const s = { ...st, br: st.br ? { ...st.br } : null, xray: null, kick: Math.max(0, st.kick - dt) };
    s.t += dt;
    if (s.walk > 0) { s.walk = Math.max(0, s.walk - dt); s.v = 0; s.moving = false; return s; }
    if (inp.xray && canXray(s, i)) {
      s.xrays++;
      const ok = L.heart && inTarget(R, s);
      s.xray = { s: s.s, br: s.br ? s.br.i : null, ok };
      if (ok) { s.res = 'top'; s.v = 0; return s; }
    }
    // 速度
    const vmax = s.br ? VMAX * BR_SLOW : VMAX;
    if (inp.pull) s.v = Math.max(-VBACK, Math.min(s.v, 0) - ACC * 1.5 * dt);
    else if (inp.push) s.v = Math.min(vmax, Math.max(s.v, 0) + ACC * dt);
    else if (s.br) s.v += (-BR_PUSH - s.v) * Math.min(1, dt * 4);
    else s.v = s.v > 0 ? Math.max(0, s.v - DEC * dt) : Math.min(0, s.v + DEC * dt);
    if (s.br && s.v > vmax) s.v = vmax;
    s.moving = Math.abs(s.v) > 0.05;
    // 往前／往後
    let k = 0, w;
    if (s.br) {
      const f = R.forks[s.br.i];
      s.br.s += s.v * dt;
      if (s.br.s < 0) { s.s = Math.max(0, f.s - 0.02); s.d = 0; s.br = null; s.v = Math.min(0, s.v); }
      else if (s.br.s >= f.len - TIP_R) { s.br.s = f.len - TIP_R; s.res = 'wrong'; s.wrong = f.name; }
    } else {
      const s1 = Math.max(0, Math.min(R.len, s.s + s.v * dt));
      for (let j = 0; j < R.forks.length; j++) {
        const f = R.forks[j];
        if (s.s < f.s && s1 >= f.s && s.d * f.side > ENTER * widthAt(R, f.s)) { s.br = { i: j, s: s1 - f.s, d: 0 }; s.enteredBr++; break; }
      }
      if (!s.br) s.s = s1;
    }
    if (s.br) { w = R.forks[s.br.i].w; } else { const p = at(R, s.s); k = p.k; w = p.w; }
    // 左右：管子硬硬的，轉彎時會一直往外側跑（越快越多），要往內側帶
    let d = s.br ? s.br.d : s.d;
    d += -k * s.v * L.stiff * dt;
    if (typeof inp.aim === 'number') d += Math.max(-SR * dt, Math.min(SR * dt, inp.aim - d));
    else if (inp.steer) d += Math.max(-1, Math.min(1, inp.steer)) * SR * dt;
    // 心跳：靠近心臟時，每跳一下就把管子尖端推一下
    if (L.heart && !s.br && s.s >= R.beat0) {
      const n = Math.floor(s.t / BEAT);
      if (n > s.beats) { s.beats = n; d += KICKS[n % KICKS.length] * L.kick; s.kick = 0.25; }
    } else s.beats = Math.floor(s.t / BEAT);
    const lim = w - TIP_R;
    s.contact = 0;
    if (Math.abs(d) >= lim) { s.contact = Math.sign(d); d = Math.sign(d) * lim; }
    if (s.br) s.br.d = d; else s.d = d;
    // 血管壁痛痛值：推太快又撞到牆才會痛，慢慢滑過去沒關係
    const sp = Math.abs(s.v);
    if (s.contact && sp > SAFE) s.wall += (sp - SAFE) * WALLK * (1 + 1.5 * Math.abs(k)) * dt;
    else s.wall = Math.max(0, s.wall - WALL_REC * dt);
    s.wall = Math.min(100, s.wall); s.maxWall = Math.max(s.maxWall, s.wall);
    if (!s.res && s.wall >= 100) s.res = 'poke';
    if (!s.res && L.walk && !s.walked && !s.br && s.s >= R.walkAt) { s.walk = WALK_T; s.walked = true; s.v = 0; }
    if (!s.res && !L.heart && !s.br && s.s >= R.len - 0.3) s.res = 'top';
    if (!s.res && L.heart && !s.br && s.s >= R.far) s.res = 'far';
    return s;
  }
  const PAR = [12, 17, 15, 10, 50];
  function stars(st, i) { if (st.res !== 'top') return 0; return 1 + (st.t <= PAR[i] ? 1 : 0) + (st.maxWall < 50 ? 1 : 0); }

  /** 隊長的示範：看前面的彎有多急來決定速度，先往內側帶、躲開岔路，到了右心房停下來照 X 光。 */
  function autopilot(st, i) {
    const L = level(i), R = route(i);
    if (st.walk > 0 || st.res) return {};
    if (st.br) return { pull: true, aim: 0 };
    const s = st.s;
    let kmax = 0;
    for (let x = s; x < Math.min(R.len, s + 2.6); x += 0.2) kmax = Math.max(kmax, Math.abs(curvAt(R, x)));
    let vT = Math.min(VMAX, (0.85 * SR) / Math.max(kmax * L.stiff, 0.01));
    const kAhead = curvAt(R, Math.min(R.len, s + 0.7)), w = widthAt(R, s);
    let aim = Math.max(-0.5 * w, Math.min(0.5 * w, kAhead * 1.4));
    for (const f of R.forks) if (f.s > s - 0.1 && f.s - s < 2.2) { aim = -f.side * 0.45 * widthAt(R, f.s); vT = Math.min(vT, 2.6); }
    if (L.heart && s >= R.beat0) vT = Math.min(vT, 2.2);
    if (L.heart) {
      const tc = (R.target[0] + R.target[1]) / 2 - 0.4;
      if (s >= R.target[0] - 1.2) vT = Math.min(vT, 1.3);
      if (s >= tc) return st.v < 0.15 && inTarget(R, st) && canXray(st, i) ? { xray: true, aim: 0 } : { aim: 0 };
    }
    if (st.contact && st.v > SAFE) return { aim };
    return { push: st.v < vT, aim };
  }
  function simulate(i, policy, dt = 1 / 60, limit = 200) {
    let s = start(i), k = 0;
    while (!s.res && s.t < limit) s = step(s, policy(s, i, k++), dt, i);
    return s.res ? s : { ...s, res: 'timeout' };
  }

  // ---------- 心臟四個房間 ----------
  // 血液繞一圈：身體 → 右心房 → 右心室 → 肺 → 左心房 → 左心室 → 身體。瓣膜是只能往前開的門。
  const STOPS = ['body', 'ra', 'rv', 'lung', 'la', 'lv'];
  const NEXT = { body: 'ra', ra: 'rv', rv: 'lung', lung: 'la', la: 'lv', lv: 'body' };
  const SIDE = { ra: 'R', rv: 'R', la: 'L', lv: 'L' };
  /** 從 from 點 to：對了回傳 'ok'，不然說為什麼不行。 */
  function hop(from, to) {
    if (NEXT[from] === to) return 'ok';
    if (from === to) return 'same';
    if (NEXT[to] === from) return 'valve';                      // 往回走：瓣膜是單向的門
    if (SIDE[from] && SIDE[to] && SIDE[from] !== SIDE[to]) return 'wall'; // 左右心中間有一道牆（中隔）
    return 'order';
  }
  /** 經過肺就有很多氧氣，經過身體氧氣就被用掉。 */
  const oxyAfter = (stop, oxy) => (stop === 'lung' ? true : stop === 'body' ? false : oxy);
  const FAST = 15;   // 第二圈：15 秒內繞完（遊戲的設定）
  const QUIZ = [
    { id: 'room', ok: 'ra' },
    { id: 'vein', ok: 0, n: 3 },
    { id: 'today', ok: 1, n: 3 },
  ];

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'nurse', date: '1929' },     // 沒有得到允許：護理師格爾妲管消毒器材，他說要做在她身上，其實做在自己身上
    { id: 'circus', date: '1929' },    // 被大醫師紹爾布魯赫說「這種把戲適合馬戲團」，後來改當泌尿科醫師
    { id: 'xray', date: '1929' },      // 走到 X 光室，X 光片上管子在右心房；同年 11 月發表
    { id: 'nobel', date: '1956' },     // 27 年後和庫南德、理查茲一起得到諾貝爾生理醫學獎
    { id: 'today', date: '' },         // 今天的心導管：從手腕或大腿根部進去，X 光帶路，可以撐開塞住的血管
  ];

  const api = { DS, VMAX, ACC, DEC, VBACK, SR, TIP_R, SAFE, WALLK, WALL_REC, ENTER, BR_SLOW, BEAT, KICKS, WALK_T, PART, LEVELS, ROUTES, PAR, CM, CATHETER,
    level, route, at, widthAt, curvAt, zoneAt, branchAt, tipPos, cmAt, start, inTarget, canXray, step, stars, autopilot, simulate,
    STOPS, NEXT, hop, oxyAfter, FAST, QUIZ, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HeartpathModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
