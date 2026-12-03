'use strict';
// 格陵蘭鯊的規則和數字：慢慢擺尾巴靠近睡覺的海豹、太吵會把牠吵醒、靠近了再用吸力一口吸進來、看不清楚時跟著味道走（慢動作獵人），
// 再用眼睛水晶體核心的碳-14 排出五隻鯊魚的年齡（眼睛裡的時鐘）。純函式＋會改狀態物件的 step，可以用 node 測，畫面在 oldshark.js。
(function (root) {
  // ---------- 慢動作獵人 ----------
  // 單位是「遊戲格」和秒，不是公尺。畫面上的時間比真的快很多，只保留「游得很慢、擺尾巴很慢、太吵會吵醒、要很近才吸得到」。
  const W = 1000, H = 560;      // 海裡的範圍：x 往右、y 往下（0 是冰的下面）
  const TAIL = 26;              // 擺一次尾巴，速度多 26
  const DRAG = 0.5;             // 不擺尾巴時，速度每秒剩下 e^-0.5（大約 6 成）
  const VMAX = 70;              // 再怎麼用力擺，最快也只有這麼快（真的格陵蘭鯊最快大約是平常的兩倍）
  const QUIET = 40;             // 比這個快就會「嘩啦嘩啦」吵到海豹（速度條的綠色區）
  const CALM = 14;              // 隊長的節奏：速度掉到這裡以下再擺下一次
  const TURN = 1.5;             // 每秒最多轉幾弧度
  const MOUTH = 58;             // 嘴巴在身體中心前面多遠
  const SUCK_R = 36;            // 嘴巴離海豹多近才吸得到
  const SUCK_CD = 1.1;          // 吸一次之後要等多久才能再吸
  const GULP = 0.4;             // 吸了沒吸到：「咕嚕」一大聲，海豹的警覺加這麼多（越近聽得越清楚）
  const HEAR_R = 520;           // 海豹聽得到多遠的聲音
  const NOISE_K = 0.06;         // 太快時，每多 1 的速度、每秒警覺加多少
  const CALM_DOWN = 0.07;       // 安靜的時候，警覺每秒退多少
  const BUMP_R = 44;            // 身體撞到海豹的距離
  const SEE_R = 200;            // 醒著去換氣的海豹看得到多遠
  const STILL = 12;             // 比這個慢就算「不動」：去換氣的海豹看不出來（遊戲規則，像「一二三木頭人」）
  const UP_TIME = 4.5;          // 去換氣來回要幾秒
  const LEVELS = [
    { id: 'nap', start: [110, 300], seals: [[560, 260]], need: 1, period: 13, stir: 1.6, dark: false, current: 0, drain: 1 / 110, breathe: false },
    { id: 'stir', start: [90, 420], seals: [[780, 180]], need: 1, period: 8, stir: 2.3, dark: false, current: 0, drain: 1 / 105, breathe: false, touchy: 1.3 },
    { id: 'blind', start: [120, 300], seals: [[760, 410]], need: 1, period: 10, stir: 2, dark: true, current: -6, drain: 1 / 105, breathe: false },
    { id: 'night', start: [150, 360], seals: [[420, 170], [640, 400], [860, 190]], need: 2, period: 11, stir: 2, dark: true, current: -4, drain: 1 / 140, breathe: true },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 一個小小的亂數產生器（給 node 模擬用，同一個 seed 每次一樣）。 */
  function rng(seed = 1) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function start(i, rand = Math.random) {
    const lv = level(i);
    const seals = lv.seals.map(([x, y], k) => ({ k, x, y, hx: x, hy: y, off: rand() * lv.period * 0.6 + 3, alert: 0, state: 'sleep', up: 0, upT: 0 }));
    return { lv: i, t: 0, x: lv.start[0], y: lv.start[1], h: 0, aim: 0, v: 0, energy: 1, cd: 0, beats: 0, eaten: 0, loud: 0, seals, result: null, gulps: 0, breathNext: 6, breathWho: 0 };
  }
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const mouth = (s) => [s.x + Math.cos(s.h) * MOUTH, s.y + Math.sin(s.h) * MOUTH];
  /** 海豹正在翻身（淺眠）嗎？每隔 period 秒會翻身 stir 秒。 */
  function stirring(p, t, lv) { if (p.state !== 'sleep') return false; const u = (t + p.off) % lv.period; return u > lv.period - lv.stir; }
  /** 還有幾秒開始翻身（正在翻身就是 0）。 */
  function stirIn(p, t, lv) { const u = (t + p.off) % lv.period, a = lv.period - lv.stir; return u > a ? 0 : a - u; }
  /** 聽得多清楚：越近越清楚，太遠聽不到。 */
  const hear = (d) => (d >= HEAR_R ? 0 : 1 - 0.75 * (d / HEAR_R));
  /** 海豹的味道：順著海流往下游飄、越飄越散；在海豹身邊最濃。0（聞不到）到 1。 */
  function smellAt(s, x, y) {
    const lv = level(s.lv); let best = 0;
    for (const p of s.seals) {
      if (p.state === 'eaten' || p.state === 'gone') continue;
      const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
      let c = Math.exp(-d / 70);
      if (lv.current) {
        const down = Math.sign(lv.current) * dx;   // 往下游走了多遠
        if (down > 0) { const sig = 26 + 0.3 * down; c = Math.max(c, Math.exp(-(dy * dy) / (2 * sig * sig)) * Math.exp(-down / 1100) * 0.92); }
      } else c = Math.max(c, Math.exp(-d / 210) * 0.7);
      best = Math.max(best, c);
    }
    return Math.min(1, best);
  }
  /**
   * 往前算 dt 秒（會改 s）。input：beat（擺一次尾巴）、aim（想去的方向，弧度）、suck（張嘴吸）。
   * 回傳這一步發生的事：beat、loud、gulp、close、eat、stir、up、woke、dodge、spotted、tired、win。
   */
  function step(s, input, dt, rand = Math.random) {
    const lv = level(s.lv), ev = [];
    if (s.result) return ev;
    s.t += dt; s.cd = Math.max(0, s.cd - dt);
    if (input.aim !== undefined && input.aim !== null) s.aim = input.aim;
    // 轉向：慢慢轉過去
    let dh = Math.atan2(Math.sin(s.aim - s.h), Math.cos(s.aim - s.h));
    s.h += Math.max(-TURN * dt, Math.min(TURN * dt, dh));
    if (input.beat) { s.v = Math.min(VMAX, s.v + TAIL); s.beats++; s.energy -= 0.006; ev.push('beat'); }
    s.v *= Math.exp(-DRAG * dt);
    s.x += Math.cos(s.h) * s.v * dt + lv.current * dt;
    s.y += Math.sin(s.h) * s.v * dt;
    s.x = Math.max(30, Math.min(W - 30, s.x)); s.y = Math.max(40, Math.min(H - 30, s.y));
    s.energy -= lv.drain * dt;
    const loud = Math.max(0, s.v - QUIET);
    s.loud = loud > 0 ? Math.min(1, loud / (VMAX - QUIET) + 0.15) : 0;
    if (loud > 0 && input.beat) ev.push('loud');
    const [mx, my] = mouth(s);
    // 去換氣：最後一關，海豹輪流游上去冰洞吸氣再回來
    if (lv.breathe) {
      s.breathNext -= dt;
      if (s.breathNext <= 0) {
        const cand = s.seals.filter((p) => p.state === 'sleep');
        if (cand.length) { const p = cand[s.breathWho % cand.length]; p.state = 'up'; p.upT = 0; ev.push('up'); }
        s.breathWho++; s.breathNext = 12 + rand() * 3;
      }
    }
    for (const p of s.seals) {
      if (p.state === 'eaten' || p.state === 'gone') continue;
      if (p.state === 'up') {
        p.upT += dt; const k = p.upT / UP_TIME, tri = k < 0.5 ? k * 2 : 2 - k * 2, e = tri * tri * (3 - 2 * tri);
        p.y = p.hy + (16 - p.hy) * e; p.x = p.hx + 18 * Math.sin(k * Math.PI);
        if (dist(s.x, s.y, p.x, p.y) < SEE_R && s.v > STILL) { p.state = 'awake'; s.result = 'spotted'; ev.push('spotted'); return ev; }
        if (p.upT >= UP_TIME) { p.state = 'sleep'; p.x = p.hx; p.y = p.hy; p.alert = 0; }
        continue;
      }
      const d = dist(mx, my, p.x, p.y), st = stirring(p, s.t, lv);
      if (st && !p.wasStir) ev.push('stir');
      p.wasStir = st;
      const touchy = (lv.touchy || 1) * (st ? 2.2 : 1);
      if (loud > 0) p.alert += NOISE_K * loud * hear(d) * touchy * dt;
      else p.alert = Math.max(0, p.alert - CALM_DOWN * dt);
      if (dist(s.x, s.y, p.x, p.y) < BUMP_R && s.v > QUIET * 0.6) p.alert = 1;
      if (p.alert >= 1) { p.state = 'awake'; s.result = 'woke'; ev.push('woke'); return ev; }
    }
    if (input.suck && s.cd <= 0) {
      s.cd = SUCK_CD;
      let target = null, bd = 1e9;
      for (const p of s.seals) { if (p.state !== 'sleep' && p.state !== 'up') continue; const d = dist(mx, my, p.x, p.y); if (d < bd) { bd = d; target = p; } }
      if (target && bd <= SUCK_R) {
        if (target.state === 'up' || stirring(target, s.t, lv)) { target.state = 'awake'; s.result = 'dodge'; ev.push('dodge'); return ev; }
        target.state = 'eaten'; s.eaten++; s.energy = Math.min(1, s.energy + 0.35); ev.push('eat');
        for (const p of s.seals) if (p.state === 'sleep') p.alert += 0.22 * hear(dist(mx, my, p.x, p.y));
        if (s.eaten >= lv.need) { s.result = 'win'; ev.push('win'); return ev; }
      } else {
        s.gulps++; ev.push(target && bd < SUCK_R * 2.6 ? 'close' : 'gulp');
        for (const p of s.seals) if (p.state === 'sleep') { p.alert += GULP * hear(dist(mx, my, p.x, p.y)) * (stirring(p, s.t, lv) ? 1.6 : 1); if (p.alert >= 1) { p.state = 'awake'; s.result = 'woke'; ev.push('woke'); return ev; } }
      }
    }
    if (s.energy <= 0) { s.energy = 0; s.result = 'tired'; ev.push('tired'); }
    return ev;
  }
  const WARN = 4;               // 海豹要去換氣前幾秒會先吐泡泡、動來動去（提醒）
  /** 現在（或再過幾秒）要去換氣的海豹：最後一關，提早避開。 */
  function danger(s) {
    const lv = level(s.lv); if (!lv.breathe) return null;
    const up = s.seals.find((p) => p.state === 'up');
    if (up) return { p: up, now: true };
    if (s.breathNext < WARN) { const cand = s.seals.filter((p) => p.state === 'sleep'); if (cand.length) return { p: cand[s.breathWho % cand.length], now: false, inT: s.breathNext }; }
    return null;
  }
  /** 鯊魚離那隻海豹換氣的路線（從牠睡覺的地方直直往上）多遠。 */
  function pathDist(s, p) { const y = Math.max(16, Math.min(p.hy, s.y)); return Math.hypot(s.x - p.hx, s.y - y); }
  /** 隊長示範：速度慢下來才擺尾巴、海豹翻身時不靠近、睡沉了再吸；有海豹要去換氣就先停下來。 */
  function autopilot(s, opt = {}) {
    const lv = level(s.lv);
    const live = s.seals.filter((p) => p.state === 'sleep');
    if (!live.length) return {};
    const dz = danger(s);
    const [mx, my] = mouth(s);
    const byDist = live.slice().sort((a, b) => dist(mx, my, a.x, a.y) - dist(mx, my, b.x, b.y));
    let tgt = byDist[0];
    // 下一隻要去換氣的海豹：快到了就換一隻；已經在嘴邊就趕快吸
    const nextUp = lv.breathe && live.length > 1 ? live[s.breathWho % live.length] : null;
    if (nextUp && tgt === nextUp && dist(mx, my, tgt.x, tgt.y) > SUCK_R * 1.3 && s.breathNext < dist(mx, my, tgt.x, tgt.y) / 16 + 3) tgt = byDist.find((p) => p !== nextUp) || tgt;
    const d = dist(mx, my, tgt.x, tgt.y);
    // 從海豹的下面一點點靠近，嘴巴對準牠
    const gx = tgt.x - Math.cos(s.h) * 6, gy = tgt.y + (d > 120 ? 30 : 0);
    const aim = Math.atan2(gy - s.y, gx - s.x);
    const err = Math.abs(Math.atan2(Math.sin(aim - s.h), Math.cos(aim - s.h)));
    const near = d < 150, soon = stirIn(tgt, s.t, lv);
    let beat = s.v < (opt.calm ?? CALM) && err < 0.55 && d > SUCK_R * 0.6;
    if (near && (stirring(tgt, s.t, lv) || soon < 2.2)) beat = false;          // 快翻身了，先等一等
    const suck = d <= SUCK_R * 0.85 && !stirring(tgt, s.t, lv) && soon > 0.25;
    if (dz && !(dz.p === tgt && d < SUCK_R * 1.3)) {   // 有海豹要上去換氣：在牠看得到的地方就不要動（不擺尾巴、讓自己慢下來）
      const glide = (s.v + TAIL) / DRAG, ex = s.x + Math.cos(aim) * glide, ey = s.y + Math.sin(aim) * glide;
      if (pathDist(s, dz.p) < SEE_R + 40 || pathDist({ x: ex, y: ey }, dz.p) < SEE_R + 20) beat = false;
    }
    return { aim, beat, suck };
  }
  /** 從頭到尾跑一次：policy(s, lv, rand) 回傳 {beat, aim, suck}。 */
  function simulate(i, policy, seed = 1, dt = 1 / 30) {
    const rand = rng(seed); const s = start(i, rand); const lv = level(i);
    for (let k = 0; k < 30 * 400; k++) { const inp = policy(s, lv, rand) || {}; step(s, inp, dt, rand); if (s.result) return { result: s.result, t: s.t, s }; }
    return { result: 'timeout', t: s.t, s };
  }

  // ---------- 眼睛裡的時鐘 ----------
  // 五隻鯊魚是遊戲的例子（長度參考 2016 年那篇論文量過的 81–502 公分）；bomb：水晶體核心有沒有 1960 年代核試爆留下的碳-14。
  const SHARKS = [
    { id: 'c', len: 318, bomb: 0 },
    { id: 'a', len: 92, bomb: 2 },
    { id: 'e', len: 502, bomb: 0 },
    { id: 'b', len: 214, bomb: 1 },
    { id: 'd', len: 428, bomb: 0 },
  ];
  const shark = (id) => { const k = SHARKS.find((x) => x.id === id); if (!k) throw new RangeError('shark'); return k; };
  /** 年紀從小到大：有炸彈碳的一定比較年輕；都沒有的，身體越長越老（牠一年長不到 1 公分）。 */
  const youngFirst = () => SHARKS.slice().sort((p, q) => (q.bomb - p.bomb) || (p.len - q.len)).map((k) => k.id);
  /** 依照目前排好的順序，下一個應該是誰？picked 是已經排好的。 */
  const nextYoungest = (picked) => youngFirst().find((id) => !picked.includes(id));
  /** 為什麼排錯：'bomb'（有炸彈碳的應該比較年輕）、'size'（都沒有炸彈碳，比較短的比較年輕）。 */
  function whyWrong(picked, id) {
    const want = shark(nextYoungest(picked)), got = shark(id);
    return got.bomb !== want.bomb ? 'bomb' : 'size';
  }
  const SAMPLED = 2012;                       // 論文的鯊魚大約在 2010–2013 年抓到
  const BIG = { len: 502, age: 392, err: 120 };   // 最大的一隻：392 ± 120 歲（95% 可能在 272–512 歲之間）
  const MATURE = { len: 400, age: 156, err: 22 }; // 母鯊魚長到 4 公尺以上才能生寶寶：大約 156 ± 22 歲
  const BOMB_YEAR = 1963;                     // 大氣裡的碳-14 在 1960 年代初最多
  /** 大氣碳-14「炸彈脈衝」的形狀（0＝平常，1＝最多），只是畫圖用的示意。 */
  function bombPulse(year) {
    if (year < 1954) return 0;
    if (year < BOMB_YEAR) return Math.pow((year - 1954) / (BOMB_YEAR - 1954), 1.6);
    return Math.exp(-(year - BOMB_YEAR) / 17);
  }
  const AGE_CHOICES = [50, 150, 400];

  const api = { STILL, WARN, pathDist, W, H, TAIL, DRAG, VMAX, QUIET, CALM, TURN, MOUTH, SUCK_R, SUCK_CD, GULP, HEAR_R, NOISE_K, CALM_DOWN, BUMP_R, SEE_R, UP_TIME, LEVELS, level, rng, start, mouth, stirring, stirIn, hear, smellAt, step, danger, autopilot, simulate, SHARKS, shark, youngFirst, nextYoungest, whyWrong, SAMPLED, BIG, MATURE, BOMB_YEAR, bombPulse, AGE_CHOICES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OldsharkModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
