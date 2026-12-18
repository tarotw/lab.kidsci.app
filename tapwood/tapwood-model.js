// 指猴：敲敲木頭找蟲——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「敲敲找蟲」：用細長的中指敲樹皮，聽有沒有「第二圈回音」（木頭裡有空的蟲道或界面），
//   用一直長的門牙咬開，再把球窩關節的中指伸進蟲道，碰到幼蟲就勾出來。天亮前要抓到；下雨很吵、馬島獴會來。
//   最後一關是 1998 年杜克靈長類中心的木塊實驗：木頭裡的空洞填了果凍、泡棉，或只有一道裂縫，指猴還是會去咬。
// 玩法二「指猴研究站」：拼拼看（蝙蝠耳朵、老鼠門牙、啄木鳥的工作）、熱感相機、第六根手指、傳說與真相。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 亂數（固定種子，可以重做） ----------
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** 一次抽一個數：種子放在 state 裡，step 才是純函式。 */
  function draw(s) { s.seed = (s.seed + 0x6D2B79F5) >>> 0; let t = s.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  // ---------- 遊戲數字 ----------
  const TAP_COOL = 0.22;     // 敲一下要多久（秒）：真的指猴大約每秒敲 8–10 下，遊戲放慢
  const LISTEN = 0.9;        // 安靜聽一次要多久（秒）
  const GNAW = 1.0;          // 咬開樹皮要按住多久（秒）
  const GNAW_KNOT = 2.6;     // 硬硬的樹節要咬更久
  const REACH = 0.27;        // 中指最多伸多長（樹幹寬度 = 1）
  const EXT = 0.17;          // 中指每秒伸多長
  const EAT = 1.3;           // 吃一隻幼蟲的動畫（秒）
  const ECHO = 0.45;         // 聽起來「有第二圈回音」的門檻
  const EDGE = 0.03;         // 蟲道邊邊（薄薄的木頭）
  const GAP = 0.08;          // 兩條蟲道之間至少隔多遠

  // need：要抓幾隻（最後一關是要打開幾個「界面」）；dawn：幾秒後天亮；par：三星的時間；
  // tunnels：[長度, 有沒有蟲]；curl：蟲道彎彎的（中指要彎著走）；wiggle：幼蟲會蠕動；win：勾蟲的時機寬度；
  // knots：樹節（很硬）；listen：可以安靜聽蟲聲；rain：下雨（回音聽不清楚）；fossa：馬島獴；block：木塊實驗。
  const LEVELS = [
    { id: 'first', need: 1, dawn: 60, par: 25, tunnels: [[0.18, true]], curl: 1, wiggle: 0, win: 0.05, knots: 0 },
    { id: 'curvy', need: 2, dawn: 65, par: 38, tunnels: [[0.15, true], [0.15, true]], curl: 1.35, wiggle: 0.02, win: 0.036, knots: 2 },
    { id: 'empty', need: 2, dawn: 75, par: 48, tunnels: [[0.21, true], [0.19, false], [0.21, true]], curl: 1.2, wiggle: 0.02, win: 0.034, knots: 1, listen: true },
    { id: 'rain', need: 2, dawn: 80, par: 52, tunnels: [[0.2, true], [0.19, false], [0.2, true]], curl: 1.2, wiggle: 0.022, win: 0.034, knots: 1, listen: true, rain: true, fossa: true },
    { id: 'block', need: 4, dawn: 60, par: 36, block: ['air', 'gel', 'foam', 'crack'], knots: 0 },
  ];
  const PAR = LEVELS.map((l) => l.par);
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  /** 每一種「木頭裡的東西」敲起來：hollow = 回音多強（≥ ECHO 就有第二圈），ring = 響多久。 */
  const KIND = {
    tunnel: { hollow: 1, ring: 1 },
    air: { hollow: 1, ring: 1 },        // 空氣洞
    gel: { hollow: 0.62, ring: 0.42 },  // 填了果凍（明膠）
    foam: { hollow: 0.52, ring: 0.28 }, // 填了吸音泡棉
    crack: { hollow: 0.56, ring: 0.55 }, // 只有一道裂縫
  };
  const BLOCK_W = { air: 0.1, gel: 0.1, foam: 0.1, crack: 0.08 };

  /** 在樹幹上排好蟲道和樹節：不會疊在一起，也不會太靠兩端。 */
  function layout(lv, seed) {
    const L = level(lv), r = rng(seed), feats = [];
    const spans = L.block ? L.block.map((k) => [BLOCK_W[k], false, k]) : L.tunnels.map(([w, g]) => [w, g, 'tunnel']);
    // 打亂順序（有蟲、沒蟲不會總在同一邊）
    for (let i = spans.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [spans[i], spans[j]] = [spans[j], spans[i]]; }
    const free = 0.88 - spans.reduce((a, s) => a + s[0], 0) - GAP * (spans.length - 1);
    // 把剩下的空間隨機分給每個空隙
    const gaps = spans.map(() => r() + 0.2), gs = gaps.reduce((a, b) => a + b, 0) + 0.6;
    let x = 0.06 + free * (0.3 / gs);
    spans.forEach(([w, grub, kind], i) => {
      const a = x, b = x + w, gx = a + 0.025 + r() * (w - 0.05);
      feats.push({ kind, a, b, grub, gx, got: false, amp: 0.25 + r() * 0.5, ph: r() * 6.28 });
      x = b + GAP + free * (gaps[i] / gs);
    });
    // 樹節：放在空隙中間
    const knots = [];
    for (let k = 0; k < L.knots; k++) {
      for (let tries = 0; tries < 40; tries++) {
        const c = 0.08 + r() * 0.84;
        if (feats.every((f) => c < f.a - 0.045 || c > f.b + 0.045) && knots.every((q) => Math.abs(q - c) > 0.1)) { knots.push(c); break; }
      }
    }
    return { feats, knots };
  }

  function start(lv, seed) {
    const sd = (seed ?? (lv * 7919 + 13)) >>> 0, { feats, knots } = layout(lv, sd);
    return { lv, t: 0, x: 0.5, seed: sd, feats, knots, mode: 'hunt', cool: 0, listenT: 0, gnawP: 0, gnawX: -1, holding: false,
      holes: [], hole: null, eatT: 0, caught: 0, wasted: 0, taps: 0, listens: 0, pokes: 0, last: null, heard: null, event: null, res: null };
  }
  const featureAt = (s, x) => s.feats.findIndex((f) => x >= f.a && x <= f.b);
  const knotAt = (s, x) => s.knots.some((c) => Math.abs(c - x) < 0.03);
  /** 離最近的蟲道邊邊多遠（在蟲道裡面是 0）。 */
  function edgeDist(s, x) { let d = 9; for (const f of s.feats) d = Math.min(d, x < f.a ? f.a - x : x > f.b ? x - f.b : 0); return d; }
  /** 咬開這裡要多久。 */
  const gnawTime = (s, x) => (knotAt(s, x) ? GNAW_KNOT : GNAW);

  /** 敲一下：聽起來怎麼樣（不改 s；下雨的雜音要另外抽亂數）。 */
  function probe(s, x) {
    const i = featureAt(s, x);
    if (i >= 0) { const K = KIND[s.feats[i].kind]; return { x, hollow: K.hollow, ring: K.ring, kind: s.feats[i].kind, knot: false }; }
    if (knotAt(s, x)) return { x, hollow: 0, ring: 0.08, kind: 'knot', knot: true };
    const d = edgeDist(s, x);
    if (d < EDGE) return { x, hollow: 0.34 - d * 4, ring: 0.3, kind: 'edge', knot: false };
    return { x, hollow: 0.05, ring: 0.15, kind: 'solid', knot: false };
  }
  /** 安靜聽：附近的幼蟲在啃木頭的沙沙聲（0–1）。空的蟲道沒有聲音。 */
  function listenAt(s, x) {
    let v = 0;
    for (const f of s.feats) if (f.grub && !f.got) v = Math.max(v, 1 - Math.abs(x - f.gx) / 0.2);
    return clamp(v, 0, 1);
  }
  /** 從洞口到幼蟲，中指要伸多長（蟲道彎彎的就比較長）。 */
  const hookDist = (L, f, x) => Math.abs(f.gx - x) * (L.curl || 1) + 0.03;

  // ---------- 馬島獴：第 7 秒第一次出現，之後每 12 秒一次，先窸窸窣窣（warn），再盯著看（watch） ----------
  const FOSSA = { first: 7, every: 12, warn: 1.8, watch: 3.0 };
  function fossa(lv, t) {
    if (!level(lv).fossa || t < FOSSA.first) return 'none';
    const k = (t - FOSSA.first) % FOSSA.every;
    return k < FOSSA.warn ? 'warn' : k < FOSSA.warn + FOSSA.watch ? 'watch' : 'none';
  }
  /** 天亮了多少（0 = 半夜，1 = 天亮）。 */
  const dawnK = (s) => clamp(s.t / level(s.lv).dawn, 0, 1);

  /** 現在幼蟲在蟲道的哪裡（從洞口算，會蠕動）。 */
  const grubAt = (s) => (s.hole ? s.hole.dist + (level(s.lv).wiggle || 0) * Math.sin(s.t * 2.6) : 0);

  /**
   * 前進一小步。inp：x（手指要敲的位置 0–1）、tap（這一步敲一下）、listen（這一步開始安靜聽）、
   * hold（按住：在樹皮上是咬開，在洞口是伸中指；放開的那一刻勾蟲）。
   */
  function step(prev, inp, dt) {
    if (prev.res) return prev;
    const L = level(prev.lv), s = { ...prev, feats: prev.feats.map((f) => ({ ...f })), holes: prev.holes.slice(), hole: prev.hole ? { ...prev.hole } : null, event: null };
    s.t += dt;
    const fz = fossa(s.lv, s.t), hold = !!inp.hold, released = s.holding && !hold;
    s.holding = hold;
    const caughtBy = () => { s.res = 'fossa'; s.event = 'fossa'; };
    if (s.mode === 'eat') {
      s.eatT -= dt;
      if (s.eatT <= 0) { s.mode = 'hunt'; s.hole = null; s.holding = false; if (s.caught >= L.need) { s.res = 'win'; return s; } }
    } else if (s.mode === 'hole') {
      const h = s.hole, g = grubAt(s), win = L.win;
      if (!hold) h.armed = true;   // 咬開的時候還按著：要先放開，再按一次才伸手指
      if (h.back) { h.tip = Math.max(0, h.tip - EXT * 2.5 * dt); if (h.tip <= 0 && !hold) h.back = false; }
      else if (hold && h.armed) {
        h.tip += EXT * dt;
        if (h.tip > g + win) { h.back = true; h.dist = Math.min(h.dist + 0.06, REACH + 0.02); s.pokes++; s.event = 'poke'; }
        else if (h.tip >= REACH) { h.back = true; s.event = 'short'; }
      } else if (released && h.tip > 0) {
        if (Math.abs(h.tip - g) <= win) { s.feats[h.f].got = true; s.caught++; s.mode = 'eat'; s.eatT = EAT; s.event = 'catch'; }
        else { h.back = true; s.event = 'early'; }
      }
      // 在別的地方敲：放下這個洞，回去找
      if (inp.tap && inp.x !== undefined && Math.abs(inp.x - h.x) > 0.04 && s.mode === 'hole') { s.mode = 'hunt'; s.hole = null; }
    }
    if (s.mode === 'hunt') {
      if (inp.x !== undefined) s.x = clamp(inp.x, 0.02, 0.98);
      s.cool = Math.max(0, s.cool - dt);
      if (s.listenT > 0) {
        s.listenT -= dt;
        if (s.listenT <= 0) { s.listenT = 0; s.heard = { x: s.x, v: listenAt(s, s.x), t: s.t }; s.event = 'heard'; }
      } else if (inp.tap && s.cool <= 0) {
        if (fz === 'watch') { caughtBy(); return s; }
        const p = probe(s, s.x);
        if (L.rain) { // 雨聲：有時候蓋掉回音，有時候雨滴聽起來像回音
          const r = draw(s);
          if (p.hollow >= ECHO && r < 0.28) { p.hollow = 0.22; p.ring = 0.2; p.rainy = true; }
          else if (p.hollow < ECHO && !p.knot && r < 0.3) { p.hollow = 0.58; p.ring = 0.35; p.rainy = true; }
        }
        p.t = s.t; s.last = p; s.taps++; s.cool = TAP_COOL; s.event = 'tap';
      } else if (inp.listen && L.listen && s.cool <= 0 && !hold) { s.listenT = LISTEN; s.listens++; s.event = 'listen'; }
      if (hold && s.listenT <= 0 && s.mode === 'hunt') {
        if (fz === 'watch') { caughtBy(); return s; }
        if (Math.abs(s.gnawX - s.x) > 0.01) { s.gnawX = s.x; s.gnawP = 0; }
        s.gnawP += dt / gnawTime(s, s.x);
        if (s.gnawP >= 1) { s.gnawP = 0; open(s, L, s.x); }
      } else s.gnawP = Math.max(0, s.gnawP - dt * 0.8);
    }
    if (!s.res && s.t >= L.dawn) s.res = 'dawn';
    return s;
  }
  /** 咬開一個洞：看看裡面是什麼。 */
  function open(s, L, x) {
    const old = s.holes.find((h) => Math.abs(h.x - x) < 0.025);
    const i = featureAt(s, x), f = i >= 0 ? s.feats[i] : null;
    let what = f ? f.kind : knotAt(s, x) ? 'knot' : 'solid';
    if (f && f.kind === 'tunnel') what = f.grub && !f.got ? 'grub' : f.got ? 'done' : 'empty';
    if (!old) s.holes.push({ x, what, f: i });
    s.event = 'open-' + what;
    if (what === 'solid' || what === 'knot' || what === 'empty') { if (!old) s.wasted++; return; }
    if (L.block) {
      if (!f.got) { f.got = true; s.caught++; s.event = 'found-' + f.kind; if (s.caught >= L.need) s.res = 'win'; }
      return;
    }
    if (what === 'grub') {
      const dist = hookDist(L, f, x);
      if (dist > REACH - 0.02) { s.event = 'far'; return; }
      s.mode = 'hole'; s.hole = { f: i, x, dist, tip: 0, back: false, armed: false };
    }
  }
  /** 星星：完成 1 顆；在標準時間內 1 顆；亂咬（實心、樹節、空的蟲道）不超過 1 次 1 顆。 */
  function stars(s) {
    if (s.res !== 'win') return 0;
    return 1 + (s.t <= PAR[s.lv] ? 1 : 0) + (s.wasted <= 1 ? 1 : 0);
  }

  /**
   * 自動玩（隊長示範、測試）：一個一個目標去，先敲一下、安靜聽，再咬開、伸中指勾蟲。
   * 看到馬島獴就停手。回傳這一步的 inp。
   */
  function autopilot(s) {
    const L = level(s.lv), fz = fossa(s.lv, s.t), fzSoon = L.fossa && (fz !== 'none' || fossa(s.lv, s.t + 1.3) !== 'none');
    if (s.mode === 'eat') return { hold: false };
    if (s.mode === 'hole') {
      const h = s.hole; if (h.back || !h.armed) return { hold: false };
      const g = grubAt(s);
      return { hold: h.tip < g - L.win * 0.3 };
    }
    const target = s.feats.find((f) => !f.got && (L.block || f.grub));
    if (!target) return {};
    const x = L.block ? (target.a + target.b) / 2 : target.gx;
    // 一邊沿著樹幹走、一邊敲（像真的指猴一樣掃過去），走到目標再敲一下確認
    const d = x - s.x;
    if (Math.abs(d) > 0.004) { if (fzSoon) return { x: s.x }; return { x: s.x + Math.sign(d) * Math.min(Math.abs(d), 0.32 / 120), tap: s.cool <= 0 && s.t - (s.last ? s.last.t : -9) > 0.34 }; }
    if (!s.last || Math.abs(s.last.x - x) > 0.005) return fzSoon ? { x } : { x, tap: s.cool <= 0 };
    if (L.listen && (!s.heard || Math.abs(s.heard.x - x) > 0.005) && !L.block) return { x, listen: s.listenT <= 0 && s.cool <= 0 };
    if (s.listenT > 0) return { x };
    if (fzSoon) return { x, hold: false };
    return { x, hold: true };
  }

  // ---------- 玩法二：研究站 ----------
  /** 熱感相機：中指比其他手指冷；敲木頭找蟲的時候慢慢變暖（遊戲示意，最多比剛開始暖 6°C）。 */
  const THERM = { rest: 26, other: 28.3, max: 6, rate: 1.6, cool: 0.8 };
  function warmStep(temp, foraging, dt) { return foraging ? Math.min(THERM.rest + THERM.max, temp + THERM.rate * dt) : Math.max(THERM.rest, temp - THERM.cool * dt); }
  /** 第六根手指：手的 X 光，hit 到哪一根（0–4 = 拇指到小指，5 = 偽拇指，-1 = 沒點到）。座標是研究站畫布（1000×640）。
   *  digits：[根部 x, y, 指尖 x, y]；pseudo：[x, y, 半徑]，藏在拇指旁邊靠手腕的地方。 */
  const HAND = { palm: [545, 470, 95], pseudo: [418, 538, 40], digits: [[470, 455, 360, 360], [505, 390, 470, 200], [548, 380, 560, 95], [592, 390, 650, 205], [628, 420, 735, 305]] };
  function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(px - ax - k * dx, py - ay - k * dy); }
  function handHit(x, y) {
    const [px, py, pr] = HAND.pseudo; if (Math.hypot(x - px, y - py) <= pr) return 5;
    let best = -1, bd = 30;
    HAND.digits.forEach(([ax, ay, bx, by], i) => { const d = segDist(x, y, ax, ay, bx, by); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  /** 傳說與真相：true = 真相。 */
  const FADY = [false, true, true, false];

  const RECORDS = [{ id: 'tap' }, { id: 'finger' }, { id: 'empty' }, { id: 'night' }, { id: 'block' }, { id: 'nest' }, { id: 'mosaic' }, { id: 'warm' }, { id: 'thumb' }, { id: 'fady' }];

  const api = { LEVELS, PAR, KIND, REACH, EXT, TAP_COOL, LISTEN, GNAW, GNAW_KNOT, ECHO, EAT, FOSSA, THERM, HAND, FADY, RECORDS, level, rng, layout, start, step, probe, listenAt, hookDist, featureAt, knotAt, gnawTime, fossa, dawnK, grubAt, stars, autopilot, warmStep, handHit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TapwoodModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
