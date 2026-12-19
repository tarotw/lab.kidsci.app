// 象群的大遷徙：規則和數字（純函式，可以用 node 測）
// 你是非洲象的女族長，帶家族走過莽原去找水：
// 太陽曬會變熱，搧大耳朵散熱（搧太快肌肉也會發熱；空氣比體溫還熱時搧了反而更熱，要找樹蔭或泥巴）；
// 岔路要靠記憶，忘了就站著不動用腳掌「聽」地面傳來的隆隆聲（次聲波）；小象走得慢，用牠的「名字」叫牠。
// 數字都是遊戲的設定，不是真的測量值。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 熱 ----------
  const TB = 36;            // 大象的體溫（大約 36°C）
  const SUN = 3;            // 站在大太陽下，每秒變熱
  const WALK = 1.5;         // 走路的肌肉，每秒變熱
  const BASE = 0.25;        // 耳朵不搧也會和空氣交換熱：每 1°C 溫差每秒 0.25
  const FLAP = 0.45;        // 搧耳朵讓風變大：交換變快（× √搧動次數）
  const COST = 0.6;         // 搧耳朵的肌肉也會發熱：0.6 × 次數²
  const MUD = 9;            // 停在泥巴裡打滾，每秒涼下來
  const COAT = 14;          // 泥巴外套：之後 14 秒太陽的熱只剩一半
  const HOT = 100, WARN = 80, START_HEAT = 28;
  const SWEET = [0.8, 2.0]; // 搧耳朵剛好的速度（每秒幾下）
  /** 耳朵每秒帶走的熱（負的＝熱反而跑進身體）。 */
  function earCool(ta, f, blood = 1) {
    return (TB - ta) * (BASE + FLAP * Math.sqrt(Math.max(0, f))) * blood - COST * f * f;
  }
  /** 搧耳朵在這個氣溫下最好的速度（拿來給研究站和自動駕駛用）。 */
  function bestFlap(ta) {
    if (ta >= TB) return 0;
    let bf = 0, bv = -1e9;
    for (let f = 0; f <= 4.001; f += 0.05) { const v = earCool(ta, f); if (v > bv) { bv = v; bf = f; } }
    return Math.round(bf * 100) / 100;
  }

  // ---------- 腳掌聽聲音、走路 ----------
  const WALK_V = 2;         // 女族長走路的速度（遊戲裡的公尺／秒）
  const LISTEN_T = 1.2;     // 站著不動、用腳掌聽多久才聽得出方向
  const DETOUR = 3;         // 走錯岔路，要走回來的時間（秒）
  const DETOUR_HEAT = 12;   // 走錯路多出來的熱
  const CALL_CD = 1.5;      // 叫名字之後要等一下才能再叫

  // ---------- 小象 ----------
  const CALF_GAP = 3;       // 小象最近跟到多近
  const CALF_BOOST = 3.4;   // 聽到自己的名字，小象跑過來的速度
  const BOOST_T = 3;        // 跑幾秒
  const LOST = 30;          // 離媽媽太遠就走丟了
  const NAMES = 3;          // 家族裡三種「名字」叫聲
  const PLAY_T = 8;         // 小象停下來玩多久

  // 地圖：x 是沿著路的距離（公尺）。trees＝樹蔭、mud＝泥巴、forks＝岔路（ans 是對的方向）。
  // mark：岔路旁的地標（baobab 猴麵包樹、rock 大石頭、acacia 金合歡、storm 雷雨）。
  // known＝記憶地圖上看得到；不在地圖上的要用腳掌聽。dry：走到時發現水塘乾掉了，想起很久以前的記憶。
  const LEVELS = [
    { id: 'first', len: 80, ta: 30, shade: 26, trees: [[30, 40]], mud: [], forks: [], calf: false, par: 50, star3: 'par' },
    { id: 'fork', len: 92, ta: 31, shade: 27, trees: [[38, 48]], mud: [], forks: [{ x: 22, ans: 'up', mark: 'baobab', known: true }, { x: 66, ans: 'down', mark: 'rock', known: true }], calf: false, par: 60, star3: 'noWrong' },
    { id: 'noon', len: 96, ta: 40, shade: 30, trees: [[14, 24], [42, 52]], mud: [[70, 77]], forks: [{ x: 60, ans: 'up', mark: 'acacia', known: true }], calf: false, par: 95, star3: 'noHotFlap' },
    { id: 'calf', len: 112, ta: 33, shade: 28, trees: [[30, 38], [58, 66], [96, 104]], mud: [], forks: [{ x: 20, ans: 'down', mark: 'baobab', known: true }, { x: 84, ans: 'up', mark: 'storm', known: false }], calf: 1.3, play: [[36, 'mud'], [70, 'bird']], par: 110, star3: 'calf' },
    { id: 'drought', len: 156, ta: 38, shade: 30, trees: [[14, 22], [40, 48], [64, 72], [108, 116], [134, 142]], mud: [[88, 95]], dry: 30,
      forks: [{ x: 56, ans: 'down', mark: 'rock', known: false, old: true }, { x: 100, ans: 'up', mark: 'acacia', known: false, old: true }], calf: 1.5, play: [[78, 'bird'], [122, 'mud']], par: 185, star3: 'noWrong' },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  const inZone = (zs, x) => zs.some(([a, b]) => x >= a && x <= b);
  const zoneAt = (zs, x) => zs.find(([a, b]) => x >= a && x <= b) || null;
  /** 這裡是樹蔭、泥巴，還是大太陽？氣溫幾度？ */
  function spot(Lv, x) {
    if (inZone(Lv.mud, x)) return { kind: 'mud', ta: Lv.ta };
    if (inZone(Lv.trees, x)) return { kind: 'shade', ta: Lv.shade };
    return { kind: 'sun', ta: Lv.ta };
  }

  /** 簡單的亂數（同一個 seed 一樣的結果）。 */
  function rng(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a ^= a << 13; a >>>= 0; a ^= a >> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; }

  function start(lv, seed = 1) {
    const Lv = level(lv), r = rng(seed + lv * 97);
    return {
      lv, t: 0, x: 0, heat: START_HEAT, maxHeat: START_HEAT, ph: lv === 0 ? 'walk' : 'map', mapT: lv === 0 ? 0 : 4, mapKind: 'now',
      walking: false, taps: [], f: 0, flaps: 0, hotFlaps: 0, overFlaps: 0, coat: 0, cause: null,
      listen: 0, heard: {}, fork: -1, chosen: {}, wrong: 0, detour: 0, detourDir: null,
      calf: Lv.calf ? { x: -CALF_GAP, boost: 0, play: 0, what: null, played: 0 } : null, calfName: Math.floor(r() * NAMES), maxGap: 0, wrongCall: 0, callCd: 0, callWho: -1, callT: 0,
      dryShown: false, res: null, ev: [], noFlapT: 0, overT: 0, hotFlapT: 0,
    };
  }
  const gap = (s) => (s.calf ? s.x - s.calf.x : 0);
  /** 女族長記不記得這個岔路（記憶地圖上有）。 */
  const remembered = (F, s) => !!(F.known || (F.old && s.dryShown));
  /** 下一個還沒選的岔路。 */
  function nextFork(Lv, s) { return Lv.forks.findIndex((f, i) => !s.chosen[i] && f.x >= s.x - 0.01); }

  /**
   * 前進一小步。inp：{ go 按住前進, flap 這一格按了一下搧耳, listen 按住用腳聽, choose 'up'|'down', call 0..2 }
   */
  function step(s0, inp, dt, lv) {
    const Lv = level(lv), s = { ...s0, ev: [], taps: s0.taps.slice(), heard: { ...s0.heard }, chosen: { ...s0.chosen }, calf: s0.calf ? { ...s0.calf } : null };
    if (s.res) return s;
    s.t += dt;
    if (s.ph === 'map') { s.mapT -= dt; if (s.mapT <= 0) { s.ph = 'walk'; s.mapT = 0; s.ev.push('mapdone'); } return s; }
    // 搧耳朵：最近 2 秒按了幾下
    if (inp.flap) { s.taps.push(s.t); s.flaps++; s.ev.push('flap'); }
    while (s.taps.length && s.t - s.taps[0] > 2) s.taps.shift();
    s.f = s.taps.length / 2;
    const here = spot(Lv, s.x), hot = here.ta >= TB;
    if (inp.flap && hot) { s.hotFlaps++; }
    if (inp.flap && s.f > SWEET[1] + 0.5) s.overFlaps++;

    // 岔路：走到岔路口要停下來選
    const fi = nextFork(Lv, s);
    const atFork = fi >= 0 && s.x >= Lv.forks[fi].x - 0.01;
    s.fork = atFork ? fi : -1;
    if (s.detour > 0) {
      s.detour -= dt; s.walking = false;
      if (s.detour <= 0) { s.detour = 0; s.ev.push('back'); }
    } else if (atFork && inp.choose) {
      const F = Lv.forks[fi];
      s.chosen[fi] = inp.choose;
      if (inp.choose === F.ans) s.ev.push('right');
      else { s.wrong++; s.detour = DETOUR; s.detourDir = inp.choose; s.heat += DETOUR_HEAT; s.ev.push('wrong'); }
    }
    // 用腳掌聽：要站著不動
    const listening = inp.listen && !s.detour;
    const moving = !!inp.go && !listening && !s.detour && !atFork;
    if (listening) {
      s.listen += dt;
      if (s.listen >= LISTEN_T) {
        const nf = nextFork(Lv, s);
        if (nf >= 0 && Lv.forks[nf].x - s.x < 26 && !s.heard[nf]) { s.heard[nf] = true; s.ev.push('heard'); }
        else if (s.listen - dt < LISTEN_T) s.ev.push('rumble');
      }
    } else s.listen = 0;
    if (inp.go && listening) s.ev.push('noisy');
    s.walking = moving;
    if (moving) {
      const nx = s.x + WALK_V * dt;
      const fx = fi >= 0 ? Lv.forks[fi].x : Infinity;
      if (nx >= fx && s.x < fx) { s.x = fx; s.ev.push('fork'); } else s.x = Math.min(Lv.len, nx);
      const stepLen = 1.4; if (Math.floor(s.x / stepLen) !== Math.floor(s0.x / stepLen)) s.ev.push('step');
    }
    // 乾掉的水塘
    if (Lv.dry && !s.dryShown && s.x >= Lv.dry) { s.dryShown = true; s.ph = 'map'; s.mapT = 4.5; s.mapKind = 'old'; s.ev.push('dry'); }

    // 熱
    const sp = spot(Lv, s.x);
    if (s.coat > 0) s.coat = Math.max(0, s.coat - dt);
    let gain = 0, cool = earCool(sp.ta, s.f);
    if (sp.kind !== 'shade') gain += SUN * (s.coat > 0 ? 0.5 : 1);
    if (moving || s.detour > 0) gain += WALK;
    if (sp.kind === 'mud' && !moving) { cool += MUD; if (s.coat <= 0) s.ev.push('mud'); s.coat = COAT; }
    s.heat = clamp(s.heat + (gain - cool) * dt, 0, HOT);
    s.maxHeat = Math.max(s.maxHeat, s.heat);
    // 為什麼變熱（失敗時隊長要說）
    s.hotFlapT = s.f > 0.2 && sp.ta >= TB ? s.hotFlapT + dt : Math.max(0, s.hotFlapT - dt * 0.5);
    s.overT = s.f > SWEET[1] + 0.5 ? s.overT + dt : Math.max(0, s.overT - dt * 0.5);
    s.noFlapT = s.f < 0.3 && sp.ta < TB && sp.kind === 'sun' ? s.noFlapT + dt : Math.max(0, s.noFlapT - dt);

    // 小象
    if (s.calf) {
      s.callCd = Math.max(0, s.callCd - dt); s.callT = Math.max(0, s.callT - dt);
      if (inp.call !== undefined && inp.call !== null && s.callCd <= 0) {
        s.callCd = CALL_CD; s.callWho = inp.call; s.callT = 2;
        if (inp.call === s.calfName) { s.calf.boost = BOOST_T; s.calf.play = 0; s.ev.push('callok'); } else { s.wrongCall++; s.ev.push('callno'); }
      }
      const c = s.calf, want = s.x - CALF_GAP, pl = (Lv.play || [])[c.played];
      // 小象貪玩：走到這裡會停下來玩（玩水、追小鳥），要叫牠的名字牠才會回神
      if (pl && c.x >= pl[0] && c.play <= 0 && c.boost <= 0) { c.played++; c.play = PLAY_T; c.what = pl[1]; s.ev.push('play'); }
      if (c.play > 0) { c.play = Math.max(0, c.play - dt); if (c.play <= 0) s.ev.push('playdone'); }
      const v = c.boost > 0 ? CALF_BOOST : Lv.calf;
      c.boost = Math.max(0, c.boost - dt);
      if (c.x < want && c.play <= 0) c.x = Math.min(want, c.x + v * dt);
      const g = s.x - c.x; s.maxGap = Math.max(s.maxGap, g);
      if (g > LOST) { s.res = 'lost'; s.ev.push('lost'); }
    }
    if (!s.res && s.heat >= HOT) {
      s.res = 'hot';
      s.cause = s.hotFlapT > 1 ? 'hotflap' : s.overT > 1 ? 'over' : s.noFlapT > 2 ? 'noflap' : 'sun';
      s.ev.push('hot');
    }
    if (!s.res && s.x >= Lv.len) { s.res = 'done'; s.ev.push('drink'); }
    return s;
  }

  /** 星星：喝到水 1 顆；體溫一直在 80 以下 1 顆；每關的第三顆。 */
  function stars(s, lv) {
    if (s.res !== 'done') return 0;
    const Lv = level(lv); let n = 1;
    if (s.maxHeat < WARN) n++;
    const k = Lv.star3;
    if ((k === 'par' && s.t <= Lv.par) || (k === 'noWrong' && s.wrong === 0) || (k === 'noHotFlap' && s.hotFlaps <= 2) || (k === 'calf' && s.wrongCall === 0 && s.maxGap < 15)) n++;
    return n;
  }

  /** 自動駕駛（隊長示範、測試用）：會想辦法拿三顆星。 */
  function autopilot(s, lv, mem = {}) {
    const Lv = level(lv), inp = { go: false, flap: false, listen: false, choose: null, call: null };
    if (s.ph !== 'walk' || s.detour > 0) return inp;
    const sp = spot(Lv, s.x), ahead = spot(Lv, s.x + 6);
    const best = bestFlap(sp.ta);
    // 搧耳朵：照最好的速度輕輕按
    if (best > 0 && s.f < best - 0.1 && (s.t - (s.taps[s.taps.length - 1] ?? -9)) > 1 / (best + 0.4)) inp.flap = true;
    // 岔路：記得就直接選，不記得就先用腳聽
    if (s.fork >= 0) {
      const F = Lv.forks[s.fork];
      if (remembered(F, s) && !mem.forget) inp.choose = F.ans;
      else if (s.heard[s.fork]) inp.choose = F.ans;
      else inp.listen = true;
      return inp;
    }
    // 小象
    if (s.calf) {
      const g = gap(s);
      if ((g > 14 || s.calf.play > 0) && s.callCd <= 0 && s.calf.boost <= 0) inp.call = s.calfName;
      if (g > 18) return inp;
    }
    // 熱：在泥巴裡滾、在樹下休息
    const nextShadeDist = (() => { let d = Infinity; for (const [a] of Lv.trees.concat(Lv.mud)) if (a > s.x) d = Math.min(d, a - s.x); return d; })();
    const sunRun = nextShadeDist / WALK_V * (SUN + WALK - Math.max(0, earCool(Lv.ta, bestFlap(Lv.ta))));
    if (sp.kind === 'mud' && (s.heat > 18 || s.coat < 3)) return inp;
    if (sp.kind === 'shade') {
      const rest = Math.min(70, Math.max(10, 72 - sunRun));
      if (s.heat > rest) return inp;
    }
    void ahead;
    inp.go = true;
    return inp;
  }

  // ---------- 研究站 ----------
  // 腳墊試驗台：10 kg 的重物從 25 cm 高掉到 8 cm 厚的墊子上（照舊實驗 footpad 的做法，數字是示意）
  const PADS = [
    { id: 'soft', k: 1500, c: 120 },
    { id: 'mid', k: 9000, c: 250 },
    { id: 'hard', k: 90000, c: 250 },
  ];
  const PAD_M = 10, PAD_H = 0.25, PAD_T = 0.08, STOP_K = 2e6, G = 9.8;
  /** 回傳 { peak 最大的力（N）, bottom 有沒有壓到底, depth 最深壓多少（m）, trace:[{t,y,F}] } */
  function padDrop(id) {
    const P = PADS.find((p) => p.id === id) || PADS[1];
    let y = -PAD_H, v = 0, t = 0, peak = 0, depth = 0, bottom = false; const dt = 2e-5, trace = [];
    const force = (yy, vv) => (yy < 0 ? 0 : P.k * yy + P.c * Math.max(vv, 0) + STOP_K * Math.max(yy - PAD_T, 0));
    for (let i = 0; t < 0.9; i++) {
      const F = force(y, v); const a = G - F / PAD_M;
      v += a * dt; y += v * dt; t += dt;
      const F2 = force(y, v); peak = Math.max(peak, F2); depth = Math.max(depth, y); if (y > PAD_T) bottom = true;
      if (i % 250 === 0) trace.push({ t, y, F: F2 });
    }
    return { id: P.id, peak, depth, bottom, trace };
  }
  // 耳朵散熱：三種氣溫、四種搧法
  const AIRS = [25, 34, 40];
  const FLAPS = [0, 0.5, 1.2, 4];
  // 輸送帶換牙：一生 6 套臼齒，每套能磨的次數（遊戲設定）
  const MOLARS = 6, CHEWS = 4;
  // 象鼻任務：每題 3 個動作，ans 是對的
  const TRUNK = [
    { id: 'peanut', ans: 'pinch', opts: ['pinch', 'lift', 'snorkel'] },
    { id: 'log', ans: 'lift', opts: ['suck', 'lift', 'pinch'] },
    { id: 'drink', ans: 'suck', opts: ['snorkel', 'pinch', 'suck'] },
    { id: 'river', ans: 'snorkel', opts: ['lift', 'snorkel', 'suck'] },
  ];
  // 蜂巢頭骨：實心、蜂巢、空殼（重量和強度都是遊戲的相對數字，實心＝100）
  const SKULLS = [
    { id: 'solid', weight: 100, strong: 100 },
    { id: 'honey', weight: 45, strong: 85 },
    { id: 'shell', weight: 25, strong: 30 },
  ];
  const NEED_STRONG = 60, NECK_OK = 60;

  const RECORDS = ['ears', 'seismic', 'mud', 'names', 'matriarch', 'flop', 'pad', 'flap', 'teeth', 'trunk', 'skull'].map((id) => ({ id }));

  const api = {
    TB, SUN, WALK, BASE, FLAP, COST, MUD, COAT, HOT, WARN, START_HEAT, SWEET, WALK_V, LISTEN_T, DETOUR, DETOUR_HEAT, CALF_GAP, CALF_BOOST, BOOST_T, LOST, NAMES, CALL_CD, PLAY_T,
    LEVELS, level, spot, inZone, zoneAt, start, step, stars, autopilot, remembered, earCool, bestFlap, gap, nextFork, rng,
    PADS, PAD_M, PAD_H, PAD_T, padDrop, AIRS, FLAPS, MOLARS, CHEWS, TRUNK, SKULLS, NEED_STRONG, NECK_OK, RECORDS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FootpadModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
