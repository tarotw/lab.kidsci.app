'use strict';
// 電力小精靈大冒險的規則和數字：一天裡用電量一直變，開關各種發電廠讓「發的電」跟著「用的電」走（電網調度員），
// 再把電從發電廠送到家：在對的地方放升壓站、變電所、巷口變壓器（電的旅程）。純函式，可以用 node 測，畫面在 powertrip.js。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);

  // ---------- 電網調度員 ----------
  // 單位是「電力格」（遊戲的設定，不是真的萬瓩）。時間：一關把幾個小時縮成幾十秒。
  const RAMP = 2;         // 火力每秒最多變大或變小 2 格（鍋爐要慢慢燒熱，反應慢）
  const STEP = 10;        // 火力一次調 10 格
  const HYDRO = 25;       // 水力最多 25 格
  const HYDRO_RAMP = 40;  // 水力每秒能變 40 格（開閘門，水馬上衝下來，反應快）；按住的時候剛好補上不夠的部分
  const PUMP = 16;        // 抽水上山最多用掉 16 格的電；按住的時候剛好吃掉多出來的部分
  const PUMP_FILL = 0.7;  // 抽水 1 秒，水庫多 0.7 秒的放水量（抽水會損失一些）
  const CUT = 15;         // 輪流停電：一區暫停，少用 15 格
  const REGEN = 5;        // 在綠色區裡，穩定度每秒回 5
  const DRAIN = 2.2, DRAIN_MAX = 30;   // 超出綠色區：每多 1 格，每秒掉 2.2，最多每秒掉 30
  const SLOWMO = 1.6;     // 大電廠跳機之後，慢動作幾秒（給小朋友反應時間）

  // 用電量：[時刻, 電力格]，中間用平滑曲線連起來；兩個點靠很近就是「突然跳上去」
  const LEVELS = [
    { id: 'morning', h0: 5.5, h1: 9.5, dur: 36, band: 9, tools: ['fire'], fire0: 30, fireMax: 100, water: 0, solar: 0, wind: 0,
      D: [[5.5, 30], [6.2, 31], [7.0, 44], [7.6, 56], [8.3, 58], [9.5, 63]] },
    { id: 'noon', h0: 10.5, h1: 15, dur: 44, band: 6, tools: ['fire', 'hydro'], fire0: 60, fireMax: 100, water: 11, solar: 0, wind: 0,
      D: [[10.5, 60], [11.6, 66], [11.97, 66], [12.06, 84], [13.0, 82], [13.47, 81], [13.55, 95], [14.3, 92], [15, 84]] },
    { id: 'sunset', h0: 14.5, h1: 21, dur: 56, band: 7, tools: ['fire', 'hydro', 'pump'], fire0: 30, fireMax: 100, water: 6, solar: 40, wind: 16, seed: 1.3,
      clouds: [[15.3, 15.9, 0.55]],
      D: [[14.5, 72], [15.5, 70], [16.5, 70], [17.5, 74], [18.3, 82], [18.42, 82], [18.52, 90], [19.6, 92], [20.3, 88], [21, 80]] },
    { id: 'd815', h0: 15.5, h1: 18.5, dur: 46, band: 7, tools: ['fire', 'hydro', 'cut'], fire0: 60, fireMax: 100, water: 12, solar: 26, wind: 8, seed: 4.1,
      trip: { h: 16 + 51 / 60, lose: 40 },
      D: [[15.5, 88], [16.4, 90], [17.2, 89], [18.0, 86], [18.5, 84]] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 這個時刻要用多少電（還沒算抽水、輪流停電）。 */
  function demandAt(lv, h) {
    const P = lv.D;
    if (h <= P[0][0]) return P[0][1];
    for (let k = 1; k < P.length; k++) {
      if (h <= P[k][0]) { const [h0, d0] = P[k - 1], [h1, d1] = P[k]; return d0 + (d1 - d0) * smooth((h - h0) / (h1 - h0)); }
    }
    return P[P.length - 1][1];
  }
  /** 太陽能：太陽在天上才有，早上 6 點到傍晚 6 點半，中午最多；雲飄過會變少。 */
  function solarAt(lv, h) {
    if (!lv.solar) return 0;
    let k = Math.max(0, Math.sin(Math.PI * (h - 6) / 12.5));
    for (const [a, b, cut] of lv.clouds || []) if (h > a && h < b) k *= 1 - cut * Math.sin(Math.PI * (h - a) / (b - a));
    return lv.solar * k;
  }
  /** 風力：風忽大忽小，人沒辦法控制（用固定的波形，每次玩都一樣，方便練習）。 */
  function windAt(lv, h) {
    if (!lv.wind) return 0;
    const s = lv.seed || 0;
    return lv.wind * clamp(0.55 + 0.28 * Math.sin(h * 2.3 + s) + 0.17 * Math.sin(h * 7.3 + 2 * s), 0.05, 1);
  }
  const hourAt = (lv, t) => lv.h0 + (lv.h1 - lv.h0) * clamp(t / lv.dur, 0, 1);

  function start(i) {
    const lv = level(i);
    const s = { t: 0, h: lv.h0, fire: lv.fire0, fireT: lv.fire0, fireMax: lv.fireMax, hydro: 0, water: lv.water, pump: 0, cut: 0,
      health: 100, low: 100, tripped: false, slow: 0, green: 0, done: null, demand: 0, supply: 0, load: 0, solar: 0, wind: 0, bal: 0 };
    return measure(s, lv);
  }
  function measure(s, lv) {
    s.demand = demandAt(lv, s.h); s.solar = solarAt(lv, s.h); s.wind = windAt(lv, s.h);
    s.load = s.demand + s.pump - s.cut * CUT;
    s.supply = s.fire + s.hydro + s.solar + s.wind;
    s.bal = s.supply - s.load;
    return s;
  }
  /** 往前算 dt 秒（真實時間）。input：fireT（火力目標）、hydro（按住放水）、pump（按住抽水）、cut（輪流停電）。回傳新的狀態，不改舊的。 */
  function step(s0, input, dt, lv) {
    const s = { ...s0 };
    if (s.done) return s;
    // 跳機後的慢動作：遊戲時間走得比較慢
    const k = s.slow > 0 ? 0.35 : 1;
    s.slow = Math.max(0, s.slow - dt);
    const gdt = dt * k;
    s.t += gdt; s.h = hourAt(lv, s.t);
    // 815：大電廠突然停機
    if (lv.trip && !s.tripped && s.h >= lv.trip.h) {
      s.tripped = true; s.slow = SLOWMO;
      s.fire = Math.max(0, s.fire - lv.trip.lose); s.fireMax = lv.fireMax - lv.trip.lose;
    }
    const has = (tool) => lv.tools.includes(tool);
    s.fireT = clamp(Math.round((input.fireT ?? s.fireT) / STEP) * STEP, 0, s.fireMax);
    s.fire += clamp(s.fireT - s.fire, -RAMP * gdt, RAMP * gdt);
    s.cut = has('cut') && input.cut ? 1 : 0;
    // 不算水力、抽水的時候，差多少：負的是不夠、正的是太多
    const gap = s.fire + solarAt(lv, s.h) + windAt(lv, s.h) - (demandAt(lv, s.h) - s.cut * CUT);
    const wantH = has('hydro') && input.hydro && s.water > 0 ? clamp(-gap, 0, HYDRO) : 0;
    s.hydro += clamp(wantH - s.hydro, -HYDRO_RAMP * gdt, HYDRO_RAMP * gdt);
    s.water = Math.max(0, s.water - (s.hydro / HYDRO) * gdt);
    const wantP = has('pump') && input.pump && !input.hydro && s.water < 12 ? clamp(gap, 0, PUMP) : 0;
    s.pump += clamp(wantP - s.pump, -HYDRO_RAMP * gdt, HYDRO_RAMP * gdt);
    s.water = Math.min(12, s.water + (s.pump / PUMP) * PUMP_FILL * gdt);
    measure(s, lv);
    const dev = Math.abs(s.bal);
    if (dev <= lv.band) { s.health = Math.min(100, s.health + REGEN * gdt); s.green += gdt; }
    else s.health -= Math.min(DRAIN_MAX, (dev - lv.band) * DRAIN) * gdt;
    s.low = Math.min(s.low, s.health);
    if (s.health <= 0) { s.health = 0; s.low = 0; s.done = failReason(s, lv); }
    else if (s.t >= lv.dur) s.done = 'win';
    return s;
  }
  /** 為什麼停電：over 電太多、short 電不夠，再細分成水用光（dry）、太陽下山（sunset）、大電廠跳機（trip）。 */
  function failReason(s, lv) {
    if (s.bal > 0) return 'over';
    if (lv.trip && s.tripped) return 'trip';
    if (lv.tools.includes('hydro') && s.water <= 0.05) return 'dry';
    if (lv.solar && s.h > 17 && solarAt(lv, s.h) < lv.solar * 0.3) return 'sunset';
    return 'short';
  }
  const inGreen = (s, lv) => Math.abs(s.bal) <= lv.band;
  /** 過關的星星：一路上穩定度最低掉到多少（掉得越少越好）。 */
  const stars = (low) => (low >= 70 ? 3 : low >= 35 ? 2 : 1);
  /** 火力的「建議值」：幾秒後要用的電，減掉太陽和風。失敗過一次，圖上就畫出這條線。 */
  function fireAdvice(lv, h, extra = 0) {
    return clamp(demandAt(lv, h) + extra - solarAt(lv, h) - windAt(lv, h), 0, 200);
  }
  /** 隊長示範：看預報提早調火力；突然不夠就放水；太多就抽水；大電廠跳機就輪流停電。 */
  function autopilot(s, lv) {
    const lead = 2.6 * (lv.h1 - lv.h0) / lv.dur;   // 看 2.6 秒後
    const has = (tool) => lv.tools.includes(tool);
    const short = s.demand - (s.fire + s.solar + s.wind);   // 不算水力、抽水、輪流停電：不夠多少
    let cut = false;
    if (has('cut') && s.tripped) cut = short > (s.water > 1 ? HYDRO - 4 : lv.band * 0.6);
    const left = short - (cut ? CUT : 0);
    let fireT = clamp(Math.round((fireAdvice(lv, Math.min(lv.h1, s.h + lead)) - (cut ? CUT : 0)) / STEP) * STEP, 0, s.fireMax);
    if (s.tripped && s.fire < s.fireMax - 1) fireT = s.fireMax;
    const hydro = has('hydro') && s.water > 0 && left > lv.band * 0.3;
    const pump = has('pump') && !hydro && left < -lv.band * 0.4;
    return { fireT, hydro, pump, cut };
  }
  /** 從頭到尾跑一次：policy(s, lv) 回傳 input。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i);
    let s = start(i);
    for (let k = 0; k < 60 * 400 && !s.done; k++) s = step(s, policy(s, lv), dt, lv);
    return s;
  }

  // ---------- 電的旅程 ----------
  // 電壓（伏特）。發電機出來大約 2 萬伏特是遊戲的設定；345,000、22,800、110 是台電常見的電壓。
  const V_GEN = 20000, V_HIGH = 345000, V_MID = 22800, V_HOME = 110;
  const PIECES = {
    up: { ratio: V_HIGH / V_GEN },        // 升壓站：電壓變大 17 倍多
    sub: { ratio: V_MID / V_HIGH },       // 變電所：第一次大變身
    pole: { ratio: V_HOME / V_MID },      // 巷口變壓器（電線桿上的）：第二次小變身
    none: { ratio: 1 },
  };
  /** 線路損失：電壓越高，電流越小，電線越不會發熱。loss ＝ base ×（參考電壓 ÷ 電壓）²，最多 100%。 */
  const lineLoss = (V, base, ref) => clamp(base * (ref / V) ** 2, 0, 1);
  const LONG = 0.02, MID_LOSS = 0.03, HOME_LOSS = 0.01;   // 這三段在正確電壓下的損失（遊戲的設定）
  const FACTORY_OK = [8000, 70000], HOME_OK = [90, 130];
  /** 依三個位置放的零件，算每一段的電壓、送到的比例和結果。slots：[發電廠旁, 城市外面, 巷口]，值是 PIECES 的 key。 */
  function journey(slots) {
    const v1 = V_GEN * PIECES[slots[0] || 'none'].ratio;   // 高壓電塔那一段
    const v2 = v1 * PIECES[slots[1] || 'none'].ratio;       // 城市裡、工廠那一段
    const v3 = v2 * PIECES[slots[2] || 'none'].ratio;       // 進到家裡
    const a1 = 1 - lineLoss(v1, LONG, V_HIGH);
    const a2 = a1 * (1 - lineLoss(v2, MID_LOSS, V_MID));
    const a3 = a2 * (1 - lineLoss(v3, HOME_LOSS, V_HOME));
    const judge = (v, arrive, ok) => (arrive < 0.5 ? 'lost' : v > ok[1] * 2.5 ? 'burn' : v < ok[0] / 2 ? 'weak' : v > ok[1] ? 'hot' : v < ok[0] ? 'dim' : arrive < 0.9 ? 'dim' : 'ok');
    const factory = judge(v2, a2, FACTORY_OK), home = judge(v3, a3, HOME_OK);
    return { v: [V_GEN, v1, v2, v3], arrive: [1, a1, a2, a3], factory, home, ok: factory === 'ok' && home === 'ok' };
  }
  /** 第一個任務最可能錯在哪裡（給隊長說明用）。 */
  function journeyMistake(slots) {
    const r = journey(slots);
    if (r.ok) return 'ok';
    if (slots[0] !== 'up') return r.arrive[1] < 0.5 ? 'noup' : 'order';
    if (slots[1] !== 'sub') return slots[1] === 'pole' ? 'order' : 'nosub';
    if (slots[2] !== 'pole') return 'nopole';
    return 'order';
  }
  // 第二個任務：遠方的城市，只換「送電的電壓」，城市的變電所會自動調好
  const FAR_CHOICES = [V_GEN, 69000, V_HIGH];
  const FAR_BASE = 0.016;  // 遠方城市：在 345,000 伏特時損失 1.6%（遊戲的設定）
  const farArrive = (V) => 1 - lineLoss(V, FAR_BASE, V_HIGH);
  /** 同樣多的電，電壓越高，需要的電流越小（P ＝ V × I）。回傳相對於 345,000 伏特的電流倍數。 */
  const currentTimes = (V) => V_HIGH / V;
  const HAZARDS = ['kite', 'climb', 'wire', 'balloon'];

  const api = { RAMP, STEP, HYDRO, HYDRO_RAMP, PUMP, PUMP_FILL, CUT, REGEN, DRAIN, DRAIN_MAX, SLOWMO, LEVELS, level, demandAt, solarAt, windAt, hourAt,
    start, step, failReason, inGreen, stars, fireAdvice, autopilot, simulate,
    V_GEN, V_HIGH, V_MID, V_HOME, PIECES, lineLoss, journey, journeyMistake, FACTORY_OK, HOME_OK, FAR_CHOICES, farArrive, currentTimes, HAZARDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PowertripModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
