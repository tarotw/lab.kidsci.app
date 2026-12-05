'use strict';
// 藍鯨大口吞・抹香鯨喀答——遊戲規則（純函式，可以用 node 測）。
// 玩法一：藍鯨衝刺吞磷蝦（能量帳）、浮上水面換氣、在船的噪音裡唱歌給同伴聽。
// 玩法二：抹香鯨的喀答節奏（Coda）：照著點節奏、找家人。
// 所有數字都是遊戲設定（單位是遊戲的「格」、秒、0–100 的計量條），只有標明的地方用真實數值。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 玩法一：藍鯨 ----------
  const SURF = 3;           // 深度小於 3 公尺＝在水面，可以換氣
  const V_DIVE = 38;        // 上浮／下潛速度（遊戲公尺／秒）
  const SPEED = 1;          // 平常往前游的速度（格／秒）
  const SURGE_V = 2.2;      // 衝刺時多出來的速度（格／秒）
  const SURGE_T = 0.6;      // 衝刺多久之後嘴巴合起來
  const FILTER_T = 1.5;     // 合嘴之後用鯨鬚把水濾掉，這段時間不能再吞
  const MOUTH = 1.1;        // 嘴巴在身體中心前面幾格
  const BRK = MOUTH + (SPEED + SURGE_V) * SURGE_T;   // 現在按下去，衝到嘴巴的那團磷蝦現在在哪（畫面上的橘色圈）
  const GAIN = 22;          // 整口都是最密的磷蝦，能量 +22
  const LUNGE_E = 5;        // 每吞一口要花的能量（衝刺、撐開嘴巴）
  const LUNGE_O = 7;        // 每吞一口要花的氧氣
  const BASAL = 0.4;        // 活著每秒就要花的能量
  const O_UP = 32;          // 在水面每秒回來的氧氣
  const GOAL = 100;         // 能量到 100 就吃飽了
  const E0 = 45;
  const BREAK_EVEN = LUNGE_E / GAIN;   // 磷蝦密度低於這個，吞一整口也是虧本（約 0.23）
  // 聲音（dB re 1 µPa；藍鯨歌聲 188 dB 是真實的估計值，其他是遊戲設定）
  const SONG_SL = 188;      // 藍鯨歌聲在 1 公尺的音量（估計值）
  const SHIP_SL = 186;      // 大船在 1 公尺的低頻噪音（遊戲設定，大型貨輪大約這個等級）
  const NL0 = 88;           // 安靜的海裡，同一個低頻帶的背景噪音（遊戲設定）
  const NEED_SNR = 6;       // 歌聲要比噪音大 6 dB 才算聽得到（遊戲設定）
  const SONG_T = 3;         // 唱完一首要按住 3 秒（真的鯨歌更長，遊戲縮短）
  const STRIKE_X = 0.8, STRIKE_Y = 14;   // 船正上方、鯨魚又在 14 公尺以內＝差點被撞

  const LEVELS = [
    { id: 'gulp', e0: 40, maxD: 120, drain: 0.8, songs: 0 },
    { id: 'sparse', e0: 30, maxD: 130, drain: 0.9, songs: 0 },
    { id: 'deep', e0: 20, maxD: 280, drain: 1.9, songs: 0 },
    { id: 'ship', e0: 25, maxD: 280, drain: 1.9, songs: 2, friend: 8, shipV: 3, shipFrom: 45, shipTo: -20, quiet: 8, ship0: 4 },
    { id: 'calif', e0: 10, maxD: 300, drain: 2.0, songs: 3, friend: 15, shipV: 3.5, shipFrom: 60, shipTo: -25, quiet: 8, ship0: 2 },
  ];
  const PAR = [25, 55, 95, 120, 150];

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** 每一關的磷蝦群（固定的種子，每次玩都一樣）：x 是一開始在前面幾格、y 深度、rx／ry 大小、d 密度 0–1。 */
  function swarmList(lv) {
    const r = rng(1234 + lv * 97), out = [];
    let x = 6.5;
    const add = (dx, y, d, big = 1) => { x += dx; out.push({ id: out.length, x, y: Math.round(y), rx: (0.55 + r() * 0.2) * big, ry: (17 + r() * 6) * big, d: Math.round(d * 100) / 100, seed: Math.floor(r() * 1e6) }); };
    const id = LEVELS[lv].id;
    for (let i = 0; out.length < 160; i++) {
      if (id === 'gulp') add(i ? 3.6 + r() * 1.6 : 0, 28 + r() * 45, 0.9 + r() * 0.1);
      else if (id === 'sparse') { const dense = [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1][i % 12]; add(i ? 3.3 + r() * 1.4 : 0, 25 + r() * 70, dense ? 0.9 + r() * 0.1 : 0.1 + r() * 0.06); }
      else {
        // 深的地方有一串很密的磷蝦，淺的地方只有稀稀的，中間要留時間上去換氣
        const deep0 = id === 'calif' ? 175 : 150, span = id === 'calif' ? 80 : 75;
        const n = id === 'calif' ? 4 : 3;
        for (let k = 0; k < n; k++) add(k ? 3.2 + r() * 0.8 : (i ? 3.6 : 2.5), deep0 + r() * span, 0.9 + r() * 0.1, 1.1);
        add(4.2 + r() * 0.6, 30 + r() * 40, 0.12 + r() * 0.06);
        add(4.2 + r() * 0.6, 35 + r() * 45, 0.12 + r() * 0.06);
        add(4.2 + r() * 0.6, 30 + r() * 50, 0.14 + r() * 0.06);
      }
    }
    return out;
  }
  const LISTS = LEVELS.map((_, i) => swarmList(i));
  const level = (i) => LEVELS[i];

  // ---------- 聲音：球面擴散＋背景噪音＋船 ----------
  const spread = (m) => 20 * Math.log10(Math.max(1, m));           // 距離每變 2 倍，小 6 dB
  const dbSum = (a, b) => 10 * Math.log10(10 ** (a / 10) + 10 ** (b / 10));
  /** 歌聲傳到 km 公里外剩多少（低頻的吸收很小，遊戲忽略）。 */
  const songAt = (km) => SONG_SL - spread(km * 1000);
  /** 同伴那裡的噪音：背景＋船（船離同伴 dist 公里）。 */
  const noiseAt = (distKm) => dbSum(NL0, SHIP_SL - spread(Math.max(0.05, distKm) * 1000));
  function snrNow(s, lv) {
    const L = LEVELS[lv]; if (!L.friend) return 99;
    const noise = s.ship && s.ship.on ? noiseAt(Math.abs(s.ship.x - L.friend)) : NL0;
    return songAt(L.friend) - noise;
  }
  /** 船開過去之後，安靜多久才回來。 */
  function stepShip(ship, L, dt) {
    if (!L.shipV) return null;
    const sh = { ...ship };
    if (sh.on) { sh.x -= L.shipV * dt; if (sh.x < L.shipTo) { sh.on = false; sh.wait = L.quiet; sh.n++; } }
    else { sh.wait -= dt; if (sh.wait <= 0) { sh.on = true; sh.x = L.shipFrom; } }
    return sh;
  }

  /** 把快要游進畫面的磷蝦群加進來。 */
  function spawn(s, lv) {
    const list = LISTS[lv];
    while (s.next < list.length) {
      const w = list[s.next], x = s.next === 0 ? w.x : s.tail + (w.x - list[s.next - 1].x);
      if (x > 12) break;
      s.swarms.push({ ...w, x }); s.tail = x; s.next++;
    }
  }
  function start(lv) {
    const L = LEVELS[lv];
    const s0 = {
      t: 0, y: 14, vy: 0, E: L.e0, O: 100, hr: 30, fed: false,
      swarms: [], next: 0, tail: null, lunge: 0, filter: 0, surge: 0,
      gulps: 0, good: 0, losers: 0, last: null,
      sing: 0, snrAcc: 0, songs: 0, masked: 0, breaths: 0, minO: 100,
      ship: L.shipV ? { on: false, x: L.shipFrom, wait: L.ship0, n: 0 } : null,
      res: null, ev: [],
    };
    spawn(s0, lv);
    return s0;
  }
  function heartTarget(s) {
    if (s.y < SURF + 1) return 30 + 7 * clamp((100 - s.O) / 60, 0, 1);      // 在水面喘氣：25–37 下／分
    const base = 8 - 6 * clamp(s.y / 150, 0, 1);                             // 越深越慢，最慢 2 下
    return s.lunge > 0 || s.filter > 0 ? base * 2.5 : base;                    // 衝刺吞食時快 2.5 倍
  }
  /** 吞一口：嘴巴附近的磷蝦群，越靠中心吃到越多。回傳 [吃到比例 f, 那一群]。 */
  function engulf(s) {
    let best = 0, hit = null;
    for (const w of s.swarms) {
      const dn = Math.hypot((w.x - MOUTH) / w.rx, (w.y - s.y) / w.ry);
      const f = clamp((1.25 - dn) / 0.75, 0, 1);
      if (f > best) { best = f; hit = w; }
    }
    return [best, hit];
  }
  /** 往前一小步。inp：{up, down, lunge（這一步才按下）, sing（按住）}。 */
  function step(s0, inp, dt, lv) {
    if (s0.res) return s0;
    const L = LEVELS[lv];
    const s = { ...s0, swarms: s0.swarms.map((w) => ({ ...w })), ev: [] };
    s.t += dt;
    // 上下
    const busy = s.surge > 0;
    let vy = 0;
    if (inp.down && !inp.up) vy = V_DIVE; else if (inp.up && !inp.down) vy = -V_DIVE;
    if (busy) vy *= 0.5;
    s.y = clamp(s.y + vy * dt, 0, L.maxD - 12); s.vy = vy;
    // 往前游：磷蝦往後跑
    const v = SPEED + (s.surge > 0 ? SURGE_V : 0) - (s.filter > 0 ? 0.45 : 0);
    for (const w of s.swarms) w.x -= v * dt;
    s.swarms = s.swarms.filter((w) => w.x > -6);
    if (s.tail !== null) s.tail -= v * dt;
    spawn(s, lv);
    // 吞
    if (inp.lunge && s.surge <= 0 && s.filter <= 0 && s.sing <= 0) { s.surge = SURGE_T; s.ev.push({ k: 'lunge' }); }
    else if (inp.lunge && s.sing > 0) { s.sing = 0; s.snrAcc = 0; s.ev.push({ k: 'songcut' }); }
    if (s.surge > 0) {
      s.surge -= dt;
      if (s.surge <= 0) {
        s.surge = 0; s.filter = FILTER_T;
        const [f, w] = engulf(s);
        const gain = w ? GAIN * w.d * f : 0;
        if (w) w.d = Math.round(w.d * (1 - 0.85 * f) * 1000) / 1000;
        const net = gain - LUNGE_E;
        s.E = clamp(s.E + net, 0, GOAL); s.O = clamp(s.O - LUNGE_O, 0, 100);
        s.gulps++; if (net >= 0) s.good++; else s.losers++;
        if (!s.fed && s.E >= GOAL - 1e-9) { s.fed = true; s.ev.push({ k: 'fed' }); }
        s.last = { gain: Math.round(gain * 10) / 10, cost: LUNGE_E, net: Math.round(net * 10) / 10, f, d: w ? w.d : 0, id: w ? w.id : -1 };
        s.ev.push({ k: 'gulp', ...s.last });
      }
    } else if (s.filter > 0) s.filter = Math.max(0, s.filter - dt);
    // 唱歌（只有要唱歌的關）
    if (L.songs) {
      if (inp.sing && s.surge <= 0 && s.filter <= 0) {
        if (s.sing <= 0) s.ev.push({ k: 'singstart' });
        s.sing += dt; s.snrAcc += snrNow(s, lv) * dt;
        if (s.sing >= SONG_T) {
          const avg = s.snrAcc / s.sing, heard = avg >= NEED_SNR;
          if (heard) s.songs++; else s.masked++;
          s.ev.push({ k: 'song', heard, snr: Math.round(avg) });
          s.sing = 0; s.snrAcc = 0;
        }
      } else if (s.sing > 0) { s.ev.push({ k: 'songcut' }); s.sing = 0; s.snrAcc = 0; }
      s.ship = stepShip(s.ship, L, dt);
    }
    // 氧氣、換氣
    if (s.y < SURF) {
      if (s0.y >= SURF) { s.breaths++; s.ev.push({ k: 'breathe' }); }
      s.O = clamp(s.O + O_UP * dt, 0, 100);
    } else s.O = clamp(s.O - L.drain * dt, 0, 100);
    s.minO = Math.min(s.minO, s.O);
    // 能量
    s.E = clamp(s.E - BASAL * dt * (s.fed ? 0 : 1), 0, GOAL);
    // 心跳
    s.hr += (heartTarget(s) - s.hr) * Math.min(1, dt * 0.8);
    // 結果
    if (s.ship && s.ship.on && Math.abs(s.ship.x) < STRIKE_X && s.y < STRIKE_Y) s.res = 'ship';
    else if (s.O <= 0) s.res = 'air';
    else if (!s.fed && s.E <= 0) s.res = 'hungry';
    else if (s.fed && s.songs >= L.songs) s.res = 'full';
    return s;
  }
  function stars(s, lv) {
    if (s.res !== 'full') return 0;
    const third = LEVELS[lv].songs ? s.masked === 0 : s.losers === 0;
    return 1 + (s.t <= PAR[lv] ? 1 : 0) + (third ? 1 : 0);
  }
  /** 船會不會在 sec 秒內開到正上方？ */
  function shipNear(s, lv, sec) {
    const L = LEVELS[lv]; if (!s.ship) return false;
    if (!s.ship.on) return s.ship.wait < sec && L.shipFrom - L.shipV * (sec - s.ship.wait) < STRIKE_X + 1.5;
    return s.ship.x > -STRIKE_X - 0.5 && s.ship.x - L.shipV * sec < STRIKE_X + 1.5;
  }
  /** 未來 sec 秒，同伴那裡都安靜嗎？ */
  function quietFor(s, lv, sec) {
    const L = LEVELS[lv]; if (!L.friend) return true;
    for (let k = 0; k <= 6; k++) {
      const tt = (sec * k) / 6; let x = null;
      if (s.ship.on) { x = s.ship.x - L.shipV * tt; if (x < L.shipTo) x = null; }
      else if (tt > s.ship.wait) x = L.shipFrom - L.shipV * (tt - s.ship.wait);
      const n = x === null ? NL0 : noiseAt(Math.abs(x - L.friend));
      if (songAt(L.friend) - n < NEED_SNR + 1.5) return false;
    }
    return true;
  }
  /** 隊長示範：挑密的磷蝦、算好時間衝刺；氧氣不夠就上去換氣（避開船）；安靜的時候唱歌。 */
  function autopilot(s, lv) {
    const L = LEVELS[lv];
    const inp = { up: false, down: false, lunge: false, sing: false };
    const worth = (w) => w.d >= 0.45;
    const target = s.fed ? null : s.swarms.find((w) => worth(w) && w.x > BRK - 0.3);
    const busy = s.surge > 0 || s.filter > 0;
    // 唱歌
    const wantSing = L.songs && s.songs < L.songs && (s.fed || !target || target.x - BRK > SONG_T * SPEED + 0.6);
    if (s.sing > 0) { inp.sing = wantSing || s.sing > 0.2; }
    else if (wantSing && !busy && quietFor(s, lv, SONG_T + 0.3) && s.O > 30) inp.sing = true;
    // 氧氣夠不夠
    const toSurf = s.y / V_DIVE;
    const needO = toSurf * L.drain * 1.25 + 9 + (target && target.y > s.y ? LUNGE_O : 0);
    let goal;
    if (s.y < SURF + 0.5 && s.O < 97) goal = 0;
    else if (s.O < needO) goal = 0;
    else if (target) goal = target.y;
    else goal = Math.min(s.y, 40);
    // 船：別在水面
    if (s.ship && goal < STRIKE_Y + 4 && shipNear(s, lv, 3.5)) goal = Math.max(goal, STRIKE_Y + 8);
    if (s.ship && s.y < STRIKE_Y + 2 && shipNear(s, lv, 2)) goal = STRIKE_Y + 10;
    if (goal - s.y > 2.5) inp.down = true; else if (goal - s.y < -2.5) inp.up = true;
    // 吞
    if (target && !busy && s.sing <= 0 && !inp.sing && target.x <= BRK + 0.12 && target.x >= BRK - 0.3 && Math.abs(target.y - s.y) < target.ry * 0.45) inp.lunge = true;
    return inp;
  }
  function simulate(lv, policy = autopilot, maxT = 400, dt = 1 / 60) {
    let s = start(lv);
    while (!s.res && s.t < maxT) s = step(s, policy(s, lv), dt, lv);
    return s;
  }

  // ---------- 玩法二：抹香鯨的喀答（Coda） ----------
  // 間隔是遊戲的毫秒（放慢很多，小朋友才點得到）。1+1+3＝兩個慢的、三個快的（東加勒比海最常見的家族暗號）。
  const CODAS = {
    '1+1+3': [560, 560, 180, 180],
    '5R': [330, 330, 330, 330],
    '4R': [420, 420, 420],
    '3+1+1': [180, 180, 560, 560],
  };
  const scale = (g, k) => g.map((v) => Math.round(v * k));
  const ROUNDS = [
    { id: 'rhythm', play: [CODAS['1+1+3']], copy: CODAS['1+1+3'], check: 'rhythm' },
    { id: 'tempo', play: [scale(CODAS['1+1+3'], 0.62)], copy: scale(CODAS['1+1+3'], 0.62), check: 'tempo' },
    { id: 'rubato', play: [scale(CODAS['1+1+3'], 0.8), scale(CODAS['1+1+3'], 0.95), scale(CODAS['1+1+3'], 1.1)], copy: scale(CODAS['1+1+3'], 1.25), check: 'rubato' },
    { id: 'orn', play: [[...CODAS['1+1+3'], 180]], copy: [...CODAS['1+1+3'], 180], check: 'rhythm' },
    { id: 'family', check: 'pick' },
  ];
  // 找家人：每一題三隻鯨魚，fam 是家人（自己家族的 1+1+3）
  const PICKS = [
    { opts: [CODAS['5R'], CODAS['1+1+3'], CODAS['4R']], fam: 1, kinds: ['5R', '1+1+3', '4R'] },
    { opts: [CODAS['3+1+1'], CODAS['5R'], scale(CODAS['1+1+3'], 0.75)], fam: 2, kinds: ['3+1+1', '5R', '1+1+3'] },
    { opts: [[...CODAS['1+1+3'], 180], CODAS['4R'], [330, 330, 330, 330, 330]], fam: 0, kinds: ['1+1+3+', '4R', '6R'] },
  ];
  const REL_TOL = 0.085, TEMPO_TOL = 0.28;
  const gapsOf = (times) => times.slice(1).map((t, i) => t - times[i]);
  const norm = (g) => { const s = g.reduce((a, b) => a + b, 0) || 1; return g.map((v) => v / s); };
  /** 比較你點的節奏（每一下的時間，毫秒）和要模仿的節奏。 */
  function codaCheck(times, tmpl, check, prevTotal = 0) {
    const n = times.length, need = tmpl.length + 1;
    if (n !== need) return { ok: false, why: n < need ? 'few' : 'many', n, need };
    const g = gapsOf(times), a = norm(g), b = norm(tmpl);
    const diff = a.map((v, i) => v - b[i]);
    let worst = 0; diff.forEach((d, i) => { if (Math.abs(d) > Math.abs(diff[worst])) worst = i; });
    const total = g.reduce((x, y) => x + y, 0), want = tmpl.reduce((x, y) => x + y, 0);
    const out = { n, need, diff, worst, total, want, ratio: total / want, err: Math.max(...diff.map(Math.abs)) };
    if (out.err > REL_TOL) return { ...out, ok: false, why: 'rhythm', long: diff[worst] > 0 };
    if (check === 'tempo' && Math.abs(Math.log(out.ratio)) > Math.log(1 + TEMPO_TOL)) return { ...out, ok: false, why: 'tempo', slow: out.ratio > 1 };
    if (check === 'rubato' && !(total >= prevTotal * 1.04)) return { ...out, ok: false, why: 'rubato' };
    if (check === 'rubato' && total > prevTotal * 1.9) return { ...out, ok: false, why: 'tempo', slow: true };
    return { ...out, ok: true };
  }
  /** 隊長示範：照著節奏點（時間）。 */
  const demoTimes = (tmpl) => tmpl.reduce((acc, g) => (acc.push(acc[acc.length - 1] + g), acc), [0]);

  // ---------- 紀錄卡 ----------
  const RECORDS = [
    { id: 'krill' }, { id: 'hazen' }, { id: 'heart' }, { id: 'calif' },
    { id: 'breath' }, { id: 'mask' }, { id: 'clan' }, { id: 'alphabet' },
  ];

  const api = { SURF, V_DIVE, SPEED, SURGE_V, SURGE_T, FILTER_T, MOUTH, BRK, GAIN, LUNGE_E, LUNGE_O, BASAL, O_UP, GOAL, E0, BREAK_EVEN, SONG_SL, SHIP_SL, NL0, NEED_SNR, SONG_T, STRIKE_X, STRIKE_Y,
    LEVELS, PAR, LISTS, level, swarmList, spread, songAt, noiseAt, snrNow, start, step, engulf, heartTarget, stars, autopilot, simulate, shipNear, quietFor,
    CODAS, ROUNDS, PICKS, REL_TOL, TEMPO_TOL, codaCheck, demoTimes, gapsOf, norm, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WhalsndModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
