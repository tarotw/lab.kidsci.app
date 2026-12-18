// 巨嘴鳥的大嘴冷氣機——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「大嘴冷氣機」：按住打開嘴巴裡的血管（開冷氣），讓巨嘴鳥在飛行、曬太陽、下雨、睡覺時體溫都留在安全區；
//   最後一關重現 2009 年巴西 Tattersall 團隊的熱像儀實驗：房間從 10°C 慢慢變熱到 35°C。
// 玩法二「大嘴研究站」：熱往哪裡跑（熱浪時打開嘴巴反而吸熱）、打造輕巧大嘴（角蛋白外殼＋泡沫骨頭）、艾倫法則、鳥怎麼散熱。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 熱的帳（單位：體溫每秒變幾度，遊戲設定） ----------
  const H0 = 0.1;          // 休息時身體每秒產生的熱（= 100%）
  const ACT = { perch: 1, eat: 1.3, fly: 5, sun: 1, sleep: 0.8 };   // 活動的產熱倍數：飛行最熱
  const SUN = 0.35;        // 曬到太陽，每秒多收到的熱
  const KB = 0.0045;       // 羽毛包住的身體，每秒漏掉的熱 = KB × (體溫 − 氣溫)
  const KBILL = 0.02;      // 嘴巴血管全開時，每秒散掉的熱 = KBILL × (體溫 − 氣溫)
  const F_MIN = 0.05;      // 血管關上時，嘴巴還是會漏一點點熱
  const TAU_OPEN = 0.35;   // 血管打開／關上要多久（秒）
  const RAIN_BODY = 1.5;   // 下雨：羽毛濕了，身體漏熱 × 1.5
  const RAIN_BILL = 2;     // 下雨：嘴巴又濕又有風，散熱 × 2
  const TUCK_BODY = 0.55;  // 把嘴塞進背上的羽毛、尾巴蓋過來：身體漏熱 × 0.55
  const TUCK_BILL = 0.1;   // 嘴巴塞進羽毛：嘴巴散熱 × 0.1
  const START_T = 40.5;
  const DAY = { lo: 39, hi: 42, clo: 39.8, chi: 41.2, failLo: 37.5, failHi: 43.5 };
  const NIGHT = { lo: 37.5, hi: 40.5, clo: 38.3, chi: 39.5, failLo: 36, failHi: 42 };
  const GRACE = 4;         // 換成睡覺的安全區後，4 秒內離開安全區不扣星星

  // segs：[開始秒數, 活動]；rain：[開始, 結束]；ta：氣溫（可以是函式）；sleepAt：幾秒開始睡覺（安全區變低）；tuckFrom：幾秒起可以把嘴塞進羽毛
  const LEVELS = [
    { id: 'fly', dur: 36, ta: 26, segs: [[0, 'perch'], [4, 'fly'], [8, 'eat'], [14, 'fly'], [18, 'perch'], [23, 'fly'], [27, 'eat'], [32, 'perch']], rain: [] },
    { id: 'sun', dur: 40, ta: 27, segs: [[0, 'perch'], [2, 'fly'], [5, 'sun'], [10, 'perch'], [22, 'fly'], [25, 'sun'], [30, 'eat']], rain: [] },
    { id: 'rain', dur: 40, ta: 28, taRain: 22, segs: [[0, 'perch'], [3, 'fly'], [7, 'perch'], [12, 'fly'], [16, 'eat'], [21, 'fly'], [25, 'perch'], [33, 'fly'], [37, 'perch']], rain: [[9, 17], [25, 32]] },
    { id: 'night', dur: 48, ta: (t) => 25 - 14 * clamp(t / 16, 0, 1), segs: [[0, 'eat'], [4, 'fly'], [8, 'perch'], [11, 'fly'], [15, 'sleep']], rain: [], sleepAt: 15, tuckFrom: 15 },
    { id: 'lab', dur: 54, ta: (t) => 10 + 25 * clamp(t / 22, 0, 1), segs: [[0, 'perch']], rain: [], tuckFrom: 0, lab: true },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  function rainAt(L, t) { for (const [a, b] of L.rain) if (t >= a && t < b) return 1; return 0; }
  /** 下雨前後 1 秒慢慢變：拿來畫畫面和算氣溫。 */
  function rainLevel(L, t) { let k = 0; for (const [a, b] of L.rain) k = Math.max(k, clamp(Math.min(t - a + 1, b - t + 1), 0, 1)); return k; }
  function actAt(L, t) { let k = L.segs[0][1]; for (const [t0, a] of L.segs) if (t >= t0) k = a; return k; }
  /** 下一段活動什麼時候開始、是什麼（拿來提醒「快要飛了」）。 */
  function nextAct(L, t) { for (const [t0, a] of L.segs) if (t0 > t) return { t: t0, act: a }; return null; }
  function airAt(L, t) {
    const base = typeof L.ta === 'function' ? L.ta(t) : L.ta;
    return L.taRain ? base + (L.taRain - base) * rainLevel(L, t) : base;
  }
  /** 現在的環境：氣溫、活動、下雨、睡覺、安全區。 */
  function env(lv, t) {
    const L = level(lv), sleep = L.sleepAt !== undefined && t >= L.sleepAt;
    return { ta: airAt(L, t), act: actAt(L, t), rain: rainAt(L, t), wet: rainLevel(L, t), sleep, band: sleep ? NIGHT : DAY, canTuck: L.tuckFrom !== undefined && t >= L.tuckFrom };
  }
  function start(lv) { return { t: 0, T: START_T, f: F_MIN, tuck: false, res: null, inBand: 0, inComfort: 0, outBand: false, maxPct: 0, pct: 0, q: { prod: H0, body: 0, bill: 0 }, lastAct: level(lv).segs[0][1] }; }

  /** 熱的帳：這一刻每秒產熱、身體漏熱、嘴巴散熱（負的 = 熱從空氣跑進嘴巴）。 */
  function flows(T, f, tuck, e) {
    const prod = H0 * ACT[e.act] + (e.act === 'sun' ? SUN : 0);
    const body = KB * (1 + (RAIN_BODY - 1) * e.rain) * (tuck ? TUCK_BODY : 1) * (T - e.ta);
    const bill = f * KBILL * (1 + (RAIN_BILL - 1) * e.rain) * (tuck ? TUCK_BILL : 1) * (T - e.ta);
    return { prod, body, bill };
  }
  /** 一小步。input：{ open: 按住打開血管, tuck: 把嘴塞進羽毛 }。 */
  function step(s0, input, dt, lv) {
    if (s0.res) return s0;
    const s = { ...s0 }, e = env(lv, s.t);
    s.tuck = !!(input.tuck && e.canTuck);
    const target = input.open && !s.tuck ? 1 : F_MIN;
    s.f += (target - s.f) * Math.min(1, dt / TAU_OPEN);
    const q = flows(s.T, s.f, s.tuck, e);
    s.q = q; s.T += (q.prod - q.body - q.bill) * dt; s.t += dt;
    s.pct = q.bill / H0 * 100; s.maxPct = Math.max(s.maxPct, s.pct);
    s.lastAct = e.act;
    const b = e.band, L = level(lv);
    if (s.T >= b.lo && s.T <= b.hi) s.inBand += dt; else if (!(L.sleepAt !== undefined && s.t >= L.sleepAt && s.t < L.sleepAt + GRACE)) s.outBand = true;
    if (s.T >= b.clo && s.T <= b.chi) s.inComfort += dt;
    const grace = L.sleepAt !== undefined && s.t >= L.sleepAt && s.t < L.sleepAt + GRACE;   // 剛睡著：先讓嘴巴散熱，不會馬上算太熱
    if (s.T >= (grace ? DAY.failHi : b.failHi)) s.res = 'hot';
    else if (s.T <= b.failLo) s.res = 'cold';
    else if (s.t >= L.dur) s.res = 'done';
    return s;
  }
  /** 隊長示範（也是 play(i) 自動過關）：體溫比舒服區的中間高就打開；冷的時候把嘴塞進羽毛。 */
  function autopilot(s, lv) {
    const L = level(lv), e = env(lv, s.t), b = e.band, mid = (b.clo + b.chi) / 2;
    const tuck = e.canTuck && (e.sleep ? s.T < b.chi : e.ta < 17 && s.T < mid + 0.3);
    let open = !tuck && s.T > mid - (e.act === 'fly' ? 0.4 : 0) && e.ta < s.T;
    // 熱像儀實驗：在 20°C 左右短短打開一下，拍到「休息產熱的 400%」
    if (L.lab && e.ta > 17.5 && e.ta < 21 && s.T > 40.1 && s.maxPct < 400) open = true;
    const n = nextAct(L, s.t);   // 快要起飛：先打開一點
    if (!tuck && n && n.act === 'fly' && n.t - s.t < 0.6 && s.T > mid - 0.5) open = true;
    return { open, tuck };
  }
  function comfort(s) { return s.t > 0 ? s.inComfort / s.t : 0; }
  /** 星星：撐到最後 1 顆；舒服區 60% 以上 1 顆；第 1–4 關一直在安全區內 1 顆，第 5 關拍到 400% 1 顆。 */
  function stars(s, lv) {
    if (s.res !== 'done') return 0;
    const L = level(lv);
    return 1 + (comfort(s) >= 0.6 ? 1 : 0) + ((L.lab ? s.maxPct >= 400 : !s.outBand) ? 1 : 0);
  }
  /** 嘴巴表面的溫度（畫畫面用）：血管越開，越接近體溫。 */
  const billTemp = (s, e) => e.ta + (s.T - e.ta) * (0.15 + 0.75 * s.f) * (s.tuck ? 0.5 : 1);

  // ---------- 玩法二：研究站 ----------
  // 熱往哪裡跑：三種天氣，打開嘴巴，熱流 = KBILL × (體溫 − 氣溫)。氣溫比體溫高，熱就跑進來。
  const SCENES = [{ id: 'cool', ta: 20 }, { id: 'hot', ta: 35 }, { id: 'wave', ta: 45 }];
  const BODY_T = 40.5;
  const sceneFlow = (ta) => KBILL * (BODY_T - ta) / H0 * 100;   // 休息產熱的幾 %（負的＝吸熱）
  // 打造輕巧大嘴：重量點、壓下去彎多少、會不會凹（遊戲設定的相對數字）
  const BEAKS = [
    { id: 'bone', weight: 100, bend: 0.1, dent: false },   // 實心骨頭：很硬但太重
    { id: 'keratin', weight: 70, bend: 0.25, dent: false }, // 實心角蛋白：還是太重
    { id: 'shell', weight: 12, bend: 1, dent: true },      // 只有薄薄的外殼：很輕，但一壓就凹
    { id: 'foam', weight: 22, bend: 0.3, dent: false },    // 外殼＋泡沫骨頭（真的巨嘴鳥）
  ];
  const HEAVY = 40;   // 超過 40 重量點，巨嘴鳥的頭會往前栽
  const beakOk = (b) => b.weight <= HEAVY && !b.dent;
  // 艾倫法則：天氣越冷的地方，嘴巴越小（少漏熱）
  const PLACES = [{ id: 'tropic', want: 'L' }, { id: 'mild', want: 'M' }, { id: 'cold', want: 'S' }];
  // 鳥怎麼散熱
  const COOL = [{ id: 'sweat', ok: false }, { id: 'pant', ok: true }, { id: 'gular', ok: true }, { id: 'bill', ok: true }, { id: 'legs', ok: true }];

  // ---------- 收集卡 ----------
  const RECORDS = [
    { id: 'fly' }, { id: 'sun' }, { id: 'rain' }, { id: 'sleep' }, { id: 'lab' },
    { id: 'oops' }, { id: 'wave' }, { id: 'foam' }, { id: 'allen' }, { id: 'nosweat' },
  ];

  const api = { H0, ACT, SUN, KB, KBILL, F_MIN, TAU_OPEN, RAIN_BODY, RAIN_BILL, TUCK_BODY, TUCK_BILL, START_T, DAY, NIGHT, GRACE, LEVELS, level, env, actAt, nextAct, airAt, rainAt, rainLevel, start, flows, step, autopilot, comfort, stars, billTemp,
    SCENES, BODY_T, sceneFlow, BEAKS, HEAVY, beakOk, PLACES, COOL, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ToucanModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
