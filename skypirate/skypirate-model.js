'use strict';
// 天空海盜軍艦鳥和森林 DJ 琴鳥的規則和數字（純函式，可以用 node 測；畫面在 skypirate.js）。
// 天空海盜：軍艦鳥羽毛不防水、碰到海就輸；只能滑翔、乘熱氣流爬升、拍翅（要花力氣）；
// 不會潛水，要逼鰹鳥吐出魚、在魚掉進海裡之前接住，或抓跳出水面的飛魚；累了只能讓一半大腦打個盹。
// 單位：高度和距離是「公尺」、時間是秒，但速度、爬升都是遊戲的設定（真的軍艦鳥一次飛好幾天）。
(function (root) {
  // ---------- 飛行 ----------
  const CEIL = 620;        // 積雲的雲底：熱氣流最高把你帶到這裡
  const TOP = 660;         // 畫面最高
  const SPLASH = 6;        // 身體碰到海面的高度
  const V_GLIDE = 80;      // 滑翔往前的速度
  const V_CIRCLE = 46;     // 在熱氣流裡繞圈圈爬升時，往前得比較慢
  const V_DIVE = 120;      // 俯衝
  const SINK = 24;         // 滑翔時每秒往下掉幾公尺
  const DIVE_SINK = 115;   // 俯衝時最快每秒往下掉幾公尺
  const LIFT = 95;         // 熱氣流每秒把你往上推幾公尺
  const FLAP_V = 75;       // 拍翅膀：往上的速度
  const FLAP_T = 0.6;      // 拍一次翅膀持續幾秒
  const FLAP_COST = 7;     // 拍一次花多少力氣
  const RESP = 3.2;        // 上下速度跟上目標的快慢
  const WEAK_SINK = 2.4;   // 沒力氣時往下掉的倍數
  // ---------- 力氣和睏 ----------
  const E_MAX = 100, FISH_E = 22;
  const NAP_T = 2.4;       // 打一個盹幾秒（真的軍艦鳥一次大約只睡 12 秒）
  const NAP_RATE = 26;     // 打盹時每秒減少多少睏
  const DOZE_T = 1.6;      // 睏到 100 會整個睡著（兩邊大腦都睡）幾秒
  const DOZE_SINK = 80;    // 整個睡著時往下掉
  // ---------- 搶魚 ----------
  const BOOBY_V = 24;          // 鰹鳥往前飛的速度
  const CHASE_DX = [-30, 75];  // 鰹鳥在你前面多遠以內才追得到
  const CHASE_DH = 60;         // 上下差多少以內
  const CHASE_T = 0.65;        // 追多久鰹鳥會嚇得把魚吐出來
  const FISH_G = 135;          // 吐出來的魚往下掉的加速度
  const CATCH_R = 40;          // 嘴巴離魚多近算接住
  const FLY_V = -55, FLY_VH = 58, FLY_G = 45;  // 飛魚被鮪魚追，跳出水面朝你滑過來：往前（負的＝朝你）、往上、重力
  const SLEEP_START = 0;

  // ---------- 關卡 ----------
  // clouds：積雲的位置和寬度（下面是熱氣流）；boobies：叼著魚的鰹鳥 [x, 高度]；fly：鮪魚把飛魚趕出水面的地方 [x, 幾條]
  const LEVELS = [
    { id: 'pirate', dist: 2100, h0: 380, e0: 80, drain: 1.2, need: 2, sleep: 0, s0: 0,
      clouds: [[250, 260], [1200, 280], [1900, 240]], boobies: [[620, 135], [950, 140], [1550, 130]], fly: [] },
    { id: 'flyfish', dist: 2900, h0: 380, e0: 70, drain: 1.6, need: 3, sleep: 0, s0: 0,
      clouds: [[250, 240], [1350, 240], [2400, 220]], boobies: [[800, 120], [1850, 115]], fly: [[1050, 3], [2050, 3], [2650, 2]] },
    { id: 'gap', dist: 3200, h0: 420, e0: 62, drain: 1.8, need: 3, sleep: 0, s0: 0,
      clouds: [[250, 240], [1050, 260], [2750, 220]], boobies: [[650, 115], [1500, 110], [2150, 115]], fly: [[1850, 3], [2950, 2]] },
    { id: 'nap', dist: 3000, h0: 420, e0: 60, drain: 1.7, need: 3, sleep: 3.8, s0: 40,
      clouds: [[250, 240], [1000, 240], [1800, 240], [2550, 220]], boobies: [[650, 100], [1450, 95], [2200, 100]], fly: [[2750, 2]] },
    { id: 'trek', dist: 3000, h0: 460, e0: 56, drain: 2.5, need: 6, sleep: 4.8, s0: 50,
      clouds: [[250, 220], [1000, 210], [2250, 200]], boobies: [[600, 100], [1450, 95], [2550, 100]], fly: [[1700, 2], [2750, 2]] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const cloudAt = (lv, x) => lv.clouds.find(([cx, w]) => Math.abs(x - cx) <= w / 2) || null;
  /** 在熱氣流裡（雲底下面、雲的寬度之內）。 */
  const inThermal = (lv, x, h) => !!cloudAt(lv, x) && h < CEIL;
  /** 下一朵雲（前面的熱氣流）。 */
  const nextCloud = (lv, x) => lv.clouds.find(([cx, w]) => cx + w / 2 > x) || null;

  function start(i) {
    const lv = level(i);
    return {
      x: 0, h: lv.h0, vh: -SINK, vx: V_GLIDE, t: 0, e: lv.e0, s: lv.s0 || SLEEP_START,
      fish: 0, flap: 0, nap: 0, doze: 0, dive: false, circling: false, naps: 0, napGood: 0, napSec: 0, steals: 0, flyfish: 0,
      boobies: lv.boobies.map(([x, h], k) => ({ id: k, x, h, h0: h, chase: 0, state: 'fish', ph: k * 1.7 })),
      fishes: [], spawnedFly: lv.fly.map(() => false), result: null, events: [], lastFail: null,
    };
  }

  /** 往前算 dt 秒。input：dive（按住俯衝）、flap（這一刻拍翅膀）、nap（這一刻開始打盹）。
   *  回傳新的狀態（不改舊的）；這一步發生的事放在 events（drop、catch、lost、flap、nap、doze、wake、flee）。 */
  function step(s0, input, dt, lv) {
    const s = { ...s0, events: [], boobies: s0.boobies.map((b) => ({ ...b })), fishes: s0.fishes.map((f) => ({ ...f })), spawnedFly: s0.spawnedFly.slice() };
    if (s.result) return s;
    s.t += dt;
    const ev = (type, extra) => s.events.push({ type, ...extra });
    // 睏：一直往上加；打盹時往下減；加到 100 就整個睡著
    if (lv.sleep) {
      if (s.nap > 0) { s.nap = Math.max(0, s.nap - dt); s.s = Math.max(0, s.s - NAP_RATE * dt); s.napSec += dt; if (inThermal(lv, s.x, s.h)) s.napGood += dt; if (s.nap === 0) ev('wake'); }
      else if (s.doze > 0) { s.doze = Math.max(0, s.doze - dt); if (s.doze === 0) { s.s = 45; ev('wake'); } }
      else { s.s = Math.min(100, s.s + lv.sleep * dt); if (s.s >= 100) { s.doze = DOZE_T; ev('doze'); } }
    }
    const asleep = s.nap > 0 || s.doze > 0;
    const control = s.doze <= 0 && s.nap <= 0;
    if (control && input.nap && lv.sleep && s.s > 8) { s.nap = NAP_T; s.naps++; ev('nap', { good: inThermal(lv, s.x, s.h) }); }
    if (control && s.nap <= 0 && input.flap && s.flap <= 0.12 && s.e > 0) { s.flap = FLAP_T; s.e = Math.max(0, s.e - FLAP_COST); ev('flap'); }
    s.flap = Math.max(0, s.flap - dt);
    s.dive = !!input.dive && control && s.nap <= 0;
    // 力氣：一直慢慢用掉
    s.e = Math.max(0, s.e - lv.drain * dt);
    const weak = s.e <= 0;
    const thermal = inThermal(lv, s.x, s.h);
    s.circling = thermal && !s.dive;
    // 上下：俯衝、拍翅、熱氣流、滑翔
    let target;
    if (s.doze > 0) target = -DOZE_SINK;
    else if (s.dive) target = -DIVE_SINK * Math.min(1, Math.max(0.22, (s.h - 10) / 70));   // 貼近海面時會自己拉平一點（軍艦鳥會貼著海面掠過）
    else if (s.flap > 0) target = FLAP_V;
    else if (thermal) target = LIFT * Math.min(1, (CEIL - s.h) / 60 + 0.15);
    else target = -SINK * (weak ? WEAK_SINK : 1);
    if (s.h >= CEIL - 2 && target > 0 && s.flap <= 0) target = 0;
    s.vh += (target - s.vh) * Math.min(1, dt * RESP * (s.dive ? 1.4 : 1));
    const vxT = s.dive ? V_DIVE : s.circling ? V_CIRCLE : V_GLIDE;
    s.vx += (vxT - s.vx) * Math.min(1, dt * 2.5);
    s.h = Math.min(TOP, s.h + s.vh * dt);
    s.x += s.vx * dt;
    // 鰹鳥：往前飛；你從後面靠近、高度差不多，牠就嚇得把魚吐出來
    for (const b of s.boobies) {
      if (b.state === 'gone') continue;
      const near = b.x - s.x < 900;
      if (!near) continue;
      b.ph += dt;
      if (b.state === 'fish') {
        b.x += BOOBY_V * dt; b.h = b.h0 + 8 * Math.sin(b.ph * 2.2);
        const dx = b.x - s.x, dh = b.h - s.h;
        if (dx >= CHASE_DX[0] && dx <= CHASE_DX[1] && Math.abs(dh) <= CHASE_DH && !asleep) {
          b.chase += dt;
          if (b.chase >= CHASE_T) { b.state = 'flee'; s.fishes.push({ kind: 'fish', x: b.x + 6, h: b.h - 6, vx: BOOBY_V + 8, vh: 26, t: 0, from: b.id }); ev('drop', { x: b.x, h: b.h }); }
        } else b.chase = Math.max(0, b.chase - dt * 0.8);
        if (dx < -320) b.state = 'gone';
      } else if (b.state === 'flee') {
        b.x += (BOOBY_V + 20) * dt; b.h -= 120 * dt;  // 鰹鳥會潛水：一頭鑽進海裡
        if (b.h <= 0) { b.state = 'gone'; ev('flee', { x: b.x }); }
      }
    }
    // 鮪魚把飛魚趕出水面
    lv.fly.forEach(([fx, n], k) => {
      if (s.spawnedFly[k] || s.x < fx - 240) return;
      s.spawnedFly[k] = true;
      for (let j = 0; j < n; j++) s.fishes.push({ kind: 'fly', x: fx + j * 30, h: 0, vx: FLY_V, vh: FLY_VH, t: -j * 0.32, wait: true });
      ev('tuna', { x: fx });
    });
    // 魚：往下掉；被接住、或掉進海裡
    for (const f of s.fishes) {
      if (f.done) continue;
      f.t += dt;
      if (f.t < 0) continue;
      f.wait = false;
      f.x += f.vx * dt; f.vh -= (f.kind === 'fly' ? FLY_G : FISH_G) * dt; f.h += f.vh * dt;
      const d = Math.hypot(f.x - s.x, f.h - s.h);
      if (d <= CATCH_R && !asleep) {
        f.done = 'caught'; s.fish++; s.e = Math.min(E_MAX, s.e + FISH_E);
        if (f.kind === 'fly') s.flyfish++; else s.steals++;
        ev('catch', { kind: f.kind, x: f.x, h: f.h });
      } else if (f.h <= 0 && f.t > 0.1) { f.done = 'lost'; ev('lost', { kind: f.kind, x: f.x }); }
    }
    s.fishes = s.fishes.filter((f) => !f.done || false);
    // 結束：掉進海裡、或飛到島上
    if (s.h <= SPLASH) {
      s.h = SPLASH;
      s.result = s.doze > 0 ? 'doze' : s.nap > 0 ? 'napsea' : weak ? 'weak' : 'splash';
      ev('end', { result: s.result });
    } else if (s.x >= lv.dist) {
      s.result = s.fish >= lv.need ? 'ok' : 'hungry';
      ev('end', { result: s.result });
    }
    return s;
  }

  /** 從現在的高度一路滑翔，到 x 的時候大概剩多高（不俯衝、不拍翅）。 */
  const glideTo = (s, x) => s.h - (Math.max(0, x - s.x) / V_GLIDE) * SINK * (s.e <= 0 ? WEAK_SINK : 1);

  /** 隊長示範（也是「照對的做法」的自動駕駛）。skill 0–1：1 是隊長。 */
  function autopilot(s, lv) {
    const out = { dive: false, flap: false, nap: false };
    if (s.doze > 0 || s.nap > 0) return out;
    const nc = nextCloud(lv, s.x), thermal = inThermal(lv, s.x, s.h);
    const edge = nc ? Math.max(s.x, nc[0] - nc[1] / 2 + 20) : lv.dist;
    const reach = glideTo(s, Math.min(edge, lv.dist));
    // 打盹：在熱氣流裡、夠高的時候
    if (lv.sleep && thermal && s.s > 30 && s.h > 120) { out.nap = true; return out; }
    if (lv.sleep && s.s > 88 && s.h > 160) { out.nap = true; return out; }
    // 目標：空中的魚
    let goal = null;
    for (const f of s.fishes) {
      if (f.done || f.t < -0.4) continue;
      const dx = f.x - s.x;
      if (dx < -25 || dx > 300) continue;
      const tArr = Math.max(0, dx) / Math.max(20, s.vx - f.vx);
      let fh = f.h + f.vh * tArr - 0.5 * (f.kind === 'fly' ? FLY_G : FISH_G) * tArr * tArr;
      if (f.wait) fh = Math.max(fh, 10);
      if (fh < 4) continue;
      goal = { h: Math.max(fh, 22), dx }; break;
    }
    if (!goal) {
      const b = s.boobies.find((q) => q.state === 'fish' && q.x - s.x > -30 && q.x - s.x < 520);
      if (b) goal = { h: b.h + 10, dx: b.x - s.x, booby: true };
    }
    const pending = lv.fly.some(([fx], k) => !s.spawnedFly[k] && fx - s.x < 650 && fx - s.x > 0);
    if (!goal && pending) goal = { h: 40, dx: 300 };
    const hungry = s.fish < lv.need || s.e < 40;
    if (goal && hungry) {
      if (s.h > goal.h + 18 && s.h > 30) out.dive = true;
      if (s.h < goal.h - 12 && s.vh < 10 && s.e > 8) out.flap = true;
    } else if (!thermal && reach < 60 && s.e > 8 && s.vh < 20) out.flap = true;
    // 安全：太低就拉起來、拍翅膀
    if (s.h < 26 && s.vh < 0) { out.dive = false; if (s.e > 0) out.flap = true; }
    if (out.dive && s.vh < -70 && s.h < (goal ? goal.h + 45 : 60)) out.dive = false;
    return out;
  }

  /** 從頭到尾跑一次：policy(s, lv) 回傳 {dive, flap, nap}。回傳結果和最後的狀態。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i);
    let s = start(i);
    for (let k = 0; k < 60 * 240 && !s.result; k++) s = step(s, policy(s, lv), dt, lv);
    return { result: s.result || 'timeout', s };
  }

  // ---------- 森林 DJ 琴鳥 ----------
  // 六種聲音：先是森林裡的鳥，後來是人類帶進森林的聲音。alarm＝好幾種小鳥一起「有危險！」的警報（只有最後一關用得到）。
  const SOUNDS = ['kooka', 'whip', 'bell', 'camera', 'saw', 'car'];
  // 每一回合：要記住幾個聲音、用哪幾種聲音、母鳥會不會想走（最後一關要用「鳥群警報」留住她）
  const ROUNDS = [
    { len: 2, pool: 3, leave: false },
    { len: 3, pool: 4, leave: false },
    { len: 4, pool: 5, leave: false },
    { len: 5, pool: 6, leave: false },
    { len: 5, pool: 6, leave: true },
  ];
  const MISTAKES = 3;          // 一回合錯三次，母鳥就走了
  const LEAVE_WINDOW = 2.6;    // 母鳥想走的時候，幾秒內要放「鳥群警報」
  /** 用簡單的亂數做一回合的歌單（相鄰兩個不重複）。rnd 是 0–1 的亂數函式。 */
  function makeSong(r, rnd = Math.random) {
    const R = ROUNDS[r]; if (!R) throw new RangeError('round');
    const out = [];
    while (out.length < R.len) { const k = SOUNDS[Math.floor(rnd() * R.pool)]; if (k !== out[out.length - 1]) out.push(k); }
    return out;
  }
  /** 小朋友按了 pick：回傳 'right'（對，還沒完）、'done'（整首都對）、'wrong'。 */
  function judge(song, pos, pick) { if (song[pos] !== pick) return 'wrong'; return pos + 1 >= song.length ? 'done' : 'right'; }

  // ---------- 收集卡 ----------
  const CARDS = ['steal', 'flyfish', 'splash', 'nap', 'pouch', 'lyre'];

  const api = {
    CEIL, TOP, SPLASH, V_GLIDE, V_CIRCLE, V_DIVE, SINK, DIVE_SINK, LIFT, FLAP_V, FLAP_T, FLAP_COST, E_MAX, FISH_E, NAP_T, NAP_RATE, DOZE_T, DOZE_SINK,
    BOOBY_V, CHASE_DX, CHASE_DH, CHASE_T, FISH_G, CATCH_R, FLY_V, FLY_VH, FLY_G,
    LEVELS, level, cloudAt, inThermal, nextCloud, start, step, glideTo, autopilot, simulate,
    SOUNDS, ROUNDS, MISTAKES, LEAVE_WINDOW, makeSong, judge, CARDS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SkypirateModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
