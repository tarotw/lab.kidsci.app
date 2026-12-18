// 樹懶的慢慢生存術——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「慢慢活下去」：當一隻三趾樹懶，按住往上爬／往下爬。動作越快越耗能量、越容易被角鵰看到；
//   體溫跟著環境變，冷了要爬到樹冠曬太陽，肚子裡的「發酵工廠」才會動；一週一次冒險下樹便便；
//   最後一關重現 2008 年巴拿馬巴羅科羅拉多島的研究：戴著腦波記錄器過完一整天，看看野生樹懶睡多久。
// 玩法二「樹懶研究站」：毛裡的農場、九節頸椎、大地懶和白沙腳印、迷思破解。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 樹（單位：公尺，遊戲設定） ----------
  const H = 30;          // 樹頂
  const GROUND = 1.5;    // 低於這裡就是在地上
  const MID = 14;        // 14–24 公尺：茂密的樹葉層（陰涼、角鵰不容易看到）
  const CROWN = 24;      // 24 公尺以上：樹冠頂（曬得到太陽，也最容易被看到）
  /** 角鵰看得到你的程度：樹冠頂 1、光禿禿的樹幹 0.6、樹葉層 0.3、地上 0（被樹冠擋住）。 */
  const exposure = (y) => (y < GROUND ? 0 : y < MID ? 0.6 : y < CROWN ? 0.3 : 1);

  // ---------- 移動 ----------
  const ACC = 0.9;       // 按住時每秒加速
  const DEC = 2.4;       // 放開時每秒減速（放開就停下來，用「死亡之握」掛著）
  const VMAX = 3.2;      // 最快
  const VSLOW = 0.7;     // 樹懶速度（綠色）：比這個慢，角鵰幾乎看不出來在動
  const VFAST = 1.6;     // 比這個快就是紅色「太快了」
  /** 冷的時候肌肉也變慢：最快速度跟著體溫。 */
  const vcap = (w) => 1.2 + 2 * w;

  // ---------- 能量（0–100，遊戲設定） ----------
  const BASE = 0.45;     // 什麼都不做，每秒也要花的能量（基礎代謝）
  const MOVE = 1.5;      // 移動每秒多花 MOVE × 速度²：越快越貴，每公尺也越貴
  const SLEEP_K = 0.7;   // 睡覺時基礎代謝 × 0.7
  const EAT_RATE = 10;   // 在葉子旁邊停下來，每秒吃進肚子 10
  const GUT_MAX = 100;
  const DIG = 1.5;       // 肚子裡的發酵工廠每秒消化（身體夠暖時）
  const FOOD_E = 0.6;    // 消化 1 份葉子只得到 0.6 能量（葉子熱量很低）
  const POOP_COST = 2;   // 便便時每秒多花的能量

  // ---------- 體溫（°C，遊戲設定） ----------
  const T_FREEZE = 25;   // 凍僵
  const T_DIG0 = 29, T_DIG1 = 33;   // 29°C 以下發酵工廠停工，33°C 以上全速
  const SUN_HEAT = 12;   // 曬到太陽，目標體溫多 12°C（最高 35°C）
  const T_MAX = 35;
  const FUR = 3;         // 毛皮和身體的熱，目標體溫比氣溫高 3°C
  const CURL = 1.5;      // 睡覺時捲成一團，多 1.5°C
  const KT = 0.05;      // 體溫每秒往目標靠近的比例
  /** 身體多暖：0＝冷到發酵工廠停工，1＝全速。 */
  const warmth = (Tb) => clamp((Tb - T_DIG0) / (T_DIG1 - T_DIG0), 0, 1);

  // ---------- 危險 ----------
  const VEAGLE = 0.7;    // 角鵰在的時候，比這個快就會被注意到
  const EAGLE_K = 70;    // 注意度每秒 + 70 × 被看到的程度 × (速度 − 0.7)
  const EAGLE_DOWN = 12; // 慢下來或停住，注意度每秒 −12
  const GROUND_UP = 8;   // 在地上，地面掠食者（豹貓）的注意度每秒 +9
  const GROUND_DOWN = 6;
  const POOP_NEED = 3;   // 在地上停住按住「便便」3 秒
  const ALGAE_HIDE = 0.7;// 毛裡長滿藻類：綠綠的，被看到的程度 × 0.7

  // ---------- 關卡 ----------
  // leaves：[高度, 份量]；ta：氣溫（可以是函式）；sun：[開始, 結束] 有太陽的時間；eagle：[開始, 結束] 角鵰巡邏；
  // goal：過關條件；dur：時間限制；day：一整天（第 5 關，dur 秒＝24 小時）
  const LEVELS = [
    { id: 'leaf', dur: 60, y0: 3, E0: 45, T0: 32, gut0: 0, ta: 29, sun: [[0, 60]], eagle: [], leaves: [[9, 25], [17, 25], [23, 25]], goal: { eat: 3 } },
    { id: 'sun', dur: 60, y0: 12, E0: 55, T0: 29.5, gut0: 50, ta: 21, sun: [[0, 60]], eagle: [], leaves: [[13, 20], [26, 25], [29, 25]], goal: { eat: 2, warm: 32 } },
    { id: 'eagle', dur: 70, y0: 18, E0: 45, T0: 32, gut0: 30, ta: 25, sun: [[0, 70]], eagle: [[2, 12], [18, 30], [36, 48], [55, 66]], leaves: [[25, 25], [27, 25], [29.5, 25]], goal: { eat: 3 } },
    { id: 'poop', dur: 80, y0: 22, E0: 80, T0: 32, gut0: 40, ta: 26, sun: [[0, 80]], eagle: [[10, 20], [48, 60]], leaves: [[19, 20]], goal: { poop: true, back: 16 }, poop0: true },
    { id: 'day', dur: 72, y0: 18, E0: 60, T0: 30, gut0: 40, day: true,
      ta: (t) => { const h = hourAt(t); return h < 13 ? 22 + 7 * clamp((h - 6) / 7, 0, 1) : h < 18 ? 29 - 3 * (h - 13) / 5 : 26 - 3 * clamp((h - 18) / 4, 0, 1); },
      sun: [[4, 12], [14, 22], [24, 30]], eagle: [[10, 16], [19, 25]], leaves: [[17, 25], [21, 25], [26, 25], [28.5, 25]], goal: { survive: true } },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  /** 第 5 關：遊戲秒數換成一天的幾點（早上 6 點開始，72 秒＝24 小時）。 */
  const HOURS_PER_S = 24 / 72;
  function hourAt(t) { return (6 + t * HOURS_PER_S) % 24; }
  const isNight = (L, t) => !!L.day && (hourAt(t) >= 18 || hourAt(t) < 6);
  function inRanges(rs, t) { for (const [a, b] of rs) if (t >= a && t < b) return true; return false; }
  function airAt(L, t) { return typeof L.ta === 'function' ? L.ta(t) : L.ta; }
  const sunOn = (L, t) => inRanges(L.sun, t) && !isNight(L, t);
  const eagleOn = (L, t) => inRanges(L.eagle, t);
  /** 下一次角鵰什麼時候來（拿來提醒）。 */
  function nextEagle(L, t) { for (const [a] of L.eagle) if (a > t) return a; return null; }

  function start(lv) {
    const L = level(lv);
    return {
      t: 0, y: L.y0, v: 0, E: L.E0, Tb: L.T0, gut: L.gut0, res: null,
      leaves: L.leaves.map(([y, amt]) => ({ y, left: amt, max: amt })), eaten: 0,
      alert: 0, maxAlert: 0, danger: 0, maxDanger: 0, poop: !!L.poop0, poopT: 0, pooped: false, algae: L.poop0 ? 0.35 : 0.5,
      still: 0, asleep: false, sleepH: 0, maxV: 0, minT: L.T0, bite: false, sunning: false, digest: 0,
      led: { eat: 0, move: 0, sun: 0, sleep: 0, rest: 0 }, spent: 0, gained: 0,
    };
  }
  /** 現在在哪一叢葉子旁邊（±1.6 公尺）。 */
  function leafAt(s) { let best = null; for (const l of s.leaves) if (l.left > 0 && Math.abs(l.y - s.y) < 1.6 && (!best || Math.abs(l.y - s.y) < Math.abs(best.y - s.y))) best = l; return best; }
  function goalsDone(s, L) {
    const g = L.goal;
    if (g.survive) return false;
    if (g.eat && s.eaten < g.eat) return false;
    if (g.warm && s.Tb < g.warm) return false;
    if (g.poop && !(s.pooped && s.y >= g.back)) return false;
    return true;
  }
  /** 一小步。input：{ dir: 1 往上、-1 往下、0 放開, poop: 按住便便 }。 */
  function step(s0, input, dt, lv) {
    if (s0.res) return s0;
    const L = level(lv), s = { ...s0, leaves: s0.leaves.map((l) => ({ ...l })), led: { ...s0.led } };
    const t = s.t, night = isNight(L, t), Ta = airAt(L, t);
    const w = warmth(s.Tb), cap = vcap(w);
    // 移動：按住加速，放開就慢慢停住
    const dir = input.dir | 0;
    if (dir) {
      if (s.v * dir < 0) s.v += dir * (ACC + DEC) * dt; else s.v += dir * ACC * dt;
      s.v = clamp(s.v, -cap, cap);
    } else {
      const sp = Math.max(0, Math.abs(s.v) - DEC * dt); s.v = Math.sign(s.v) * sp;
    }
    s.y += s.v * dt;
    if (s.y <= 0) { s.y = 0; if (s.v < 0) s.v = 0; }
    if (s.y >= H) { s.y = H; if (s.v > 0) s.v = 0; }
    const sp = Math.abs(s.v); s.maxV = Math.max(s.maxV, sp);
    // 停住、吃葉子、便便、睡覺
    s.still = sp < 0.05 && !dir ? s.still + dt : 0;
    const leaf = sp < 0.25 && !dir ? leafAt(s) : null;
    s.bite = false;
    if (leaf && s.gut < GUT_MAX && !s.asleep) {
      const a = Math.min(EAT_RATE * dt, leaf.left, GUT_MAX - s.gut); leaf.left -= a; s.gut += a; s.bite = a > 0;
      if (leaf.left <= 1e-6) { leaf.left = 0; s.eaten++; }
    }
    const onGround = s.y < GROUND;
    const pooping = !!(input.poop && onGround && sp < 0.2 && s.poop && !s.pooped);
    if (pooping) { s.poopT += dt; if (s.poopT >= POOP_NEED) { s.pooped = true; s.poop = false; s.algae = Math.min(1, s.algae + 0.5); } }
    const sunny = sunOn(L, t) && s.y >= CROWN;
    s.sunning = sunny;
    // 睡覺：第 5 關，停住 1.5 秒以上，在樹葉層（14–24 公尺）或晚上，沒在吃、沒在便便
    s.asleep = !!L.day && s.still >= 1.5 && !s.bite && !pooping && (night || (s.y >= MID && s.y < CROWN));
    // 體溫：往「氣溫 + 毛皮 + 太陽 + 捲成一團」靠近
    const target = Math.min(T_MAX, Ta + FUR + (sunny ? SUN_HEAT : 0) + (s.asleep ? CURL : 0));
    s.Tb += (target - s.Tb) * KT * dt; s.minT = Math.min(s.minT, s.Tb);
    // 能量：基礎代謝（冷的時候比較低）＋移動（速度²）＋便便；肚子裡的葉子慢慢發酵變成能量（要夠暖）
    const base = BASE * (0.7 + 0.3 * w) * (s.asleep ? SLEEP_K : 1);
    const cost = (base + MOVE * sp * sp + (pooping ? POOP_COST : 0)) * dt;
    const dig = Math.min(s.gut, DIG * w * dt);
    s.gut -= dig; s.digest = dig / dt;
    s.E = Math.min(100, s.E - cost + dig * FOOD_E); s.spent += cost; s.gained += dig * FOOD_E;
    // 角鵰：在的時候，動太快就被注意到；慢下來或停住，注意度會降
    const ex = exposure(s.y) * (1 - (1 - ALGAE_HIDE) * s.algae);
    if (eagleOn(L, t) && sp > VEAGLE && ex > 0) s.alert += EAGLE_K * ex * (sp - VEAGLE) * dt;
    else s.alert = Math.max(0, s.alert - EAGLE_DOWN * dt);
    s.maxAlert = Math.max(s.maxAlert, s.alert);
    // 地上：豹貓在附近
    if (onGround) s.danger += GROUND_UP * dt; else s.danger = Math.max(0, s.danger - GROUND_DOWN * dt);
    s.maxDanger = Math.max(s.maxDanger, s.danger);
    // 一天的帳（第 5 關）：吃、移動、曬太陽、睡覺、醒著休息
    if (L.day) { const h = dt * HOURS_PER_S; const k = s.bite ? 'eat' : sp > 0.05 || dir ? 'move' : s.asleep ? 'sleep' : sunny ? 'sun' : 'rest'; s.led[k] += h; if (k === 'sleep') s.sleepH += h; }
    s.t += dt;
    if (s.E <= 0) { s.E = 0; s.res = 'energy'; }
    else if (s.Tb <= T_FREEZE) s.res = 'cold';
    else if (s.alert >= 100) s.res = 'eagle';
    else if (s.danger >= 100) s.res = 'ground';
    else if (goalsDone(s, L)) s.res = 'done';
    else if (s.t >= L.dur) s.res = L.goal.survive ? 'done' : 'time';
    return s;
  }

  // ---------- 隊長示範／自動過關 ----------
  /** 往 target 公尺走，最快 vmax：靠近了就放開讓牠停下來。 */
  function steer(s, target, vmax) {
    const d = target - s.y, stop = (s.v * s.v) / (2 * DEC) + 0.15;
    if (Math.abs(d) < 0.2) return 0;
    if (Math.sign(d) === Math.sign(s.v) && Math.abs(d) <= stop) return 0;
    if (Math.abs(s.v) >= vmax && Math.sign(s.v) === Math.sign(d)) return 0;
    return Math.sign(d);
  }
  function autopilot(s, lv, hurry = 1) {
    const L = level(lv), t = s.t, eag = eagleOn(L, t) || (nextEagle(L, t) !== null && nextEagle(L, t) - t < 1);
    let vmax = eag ? 0.62 : 0.68, target = s.y, poop = false;
    const nextLeaf = (filter) => { let best = null; for (const l of s.leaves) if (l.left > 0 && filter(l) && (!best || Math.abs(l.y - s.y) < Math.abs(best.y - s.y))) best = l; return best; };
    if (L.id === 'leaf' || L.id === 'eagle') { const l = nextLeaf(() => true); if (l) target = l.y; }
    else if (L.id === 'sun') {
      if (s.Tb < 32 && s.y < CROWN + 1) { target = CROWN + 2; vmax = 1.3; }
      else { const l = nextLeaf((x) => x.y >= CROWN); target = l ? l.y : CROWN + 2; }
    } else if (L.id === 'poop') {
      if (!s.pooped) { target = 0; vmax = eag ? 0.62 : s.y < MID ? 1.1 : vmax; if (s.y < GROUND) { target = s.y; poop = true; } }
      else { target = L.goal.back + 1; vmax = s.y < 6 ? 1.2 : eag ? 0.62 : 0.9; }
    } else if (L.id === 'day') {
      const h = hourAt(t), night = isNight(L, t);
      if (!night) {
        if (s.Tb < 31.5 && sunOn(L, t)) target = CROWN + 1.5;
        else { const l = nextLeaf((x) => s.gut < 70); target = l ? l.y : h > 16.5 ? 19 : sunOn(L, t) ? CROWN + 1.5 : 19; }
        if (h > 16.8) target = 19;
      } else if (s.sleepH >= 9.6 && h >= 2 && h < 6) { const l = nextLeaf(() => true); target = l ? l.y : 19.5; }
      else target = 19;
    }
    if (eag && exposure(s.y) >= 0.6 && Math.abs(s.v) < 0.05 && L.id !== 'poop' && L.id !== 'sun' && s.y >= MID) { /* 角鵰在頭上：停住不動 */ if (eagleOn(L, t) && s.y >= CROWN && !leafAt(s)) return { dir: 0, poop: false }; }
    const dir = poop ? 0 : steer(s, target, vmax * hurry);
    return { dir, poop };
  }

  /** 星星：過關 1 顆；剩下的能量夠多 1 顆；每一關自己的挑戰 1 顆。 */
  const STAR_E = [25, 20, 25, 20, 30];
  function bonus(s, lv) {
    const id = level(lv).id;
    if (id === 'leaf') return s.maxV <= VFAST;
    if (id === 'sun') return s.minT >= 26.5;
    if (id === 'eagle') return s.maxAlert < 50;
    if (id === 'poop') return s.maxDanger < 60;
    return s.sleepH >= 8 && s.sleepH <= 11.5;
  }
  function stars(s, lv) {
    if (s.res !== 'done') return 0;
    return 1 + (s.E >= STAR_E[clamp(lv | 0, 0, 4)] ? 1 : 0) + (bonus(s, lv) ? 1 : 0);
  }
  /** 同樣爬 10 公尺：慢慢爬和快快爬各花多少能量（研究站、說明用）。 */
  function climbCost(dist, v) { return MOVE * v * dist + BASE * dist / v; }

  // ---------- 玩法二：研究站 ----------
  // 毛裡的農場：照順序點出三方契約的循環
  const FARM = ['down', 'eggs', 'moth', 'algae'];
  // 九節頸椎：誰有幾節
  const NECKS = [{ id: 'human', n: 7 }, { id: 'giraffe', n: 7 }, { id: 'sloth3', n: 9 }];
  // 大地懶：三個線索
  const CLUES = ['size', 'burrow', 'tracks'];
  // 迷思破解：對或錯
  const MYTHS = [{ id: 'sleep20', ok: false }, { id: 'grip', ok: true }, { id: 'swim', ok: true }, { id: 'temp', ok: true }, { id: 'lazy', ok: false }];
  // 睡多久：野生 9.63 小時、動物園 15.85 小時（Rattenborg 等 2008）
  const SLEEP_WILD = 9.6, SLEEP_ZOO = 15.9;

  // ---------- 收集卡 ----------
  const RECORDS = [{ id: 'leaf' }, { id: 'sun' }, { id: 'eagle' }, { id: 'poop' }, { id: 'sleep' }, { id: 'oops' }, { id: 'farm' }, { id: 'neck' }, { id: 'giant' }, { id: 'myth' }];

  const api = { H, GROUND, MID, CROWN, exposure, ACC, DEC, VMAX, VSLOW, VFAST, vcap, BASE, MOVE, SLEEP_K, EAT_RATE, GUT_MAX, DIG, FOOD_E, POOP_COST,
    T_FREEZE, T_MAX, T_DIG0, T_DIG1, SUN_HEAT, FUR, CURL, KT, warmth, VEAGLE, EAGLE_K, EAGLE_DOWN, GROUND_UP, GROUND_DOWN, POOP_NEED, ALGAE_HIDE,
    LEVELS, level, HOURS_PER_S, hourAt, isNight, airAt, sunOn, eagleOn, nextEagle, start, leafAt, goalsDone, step, steer, autopilot, STAR_E, bonus, stars, climbCost,
    FARM, NECKS, CLUES, MYTHS, SLEEP_WILD, SLEEP_ZOO, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SlothdayModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
