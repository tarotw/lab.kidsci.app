'use strict';
// 陽光擠出迷宮的規則和數字：光子在太陽裡彈來彈去（陽光迷宮），再用太陽望遠鏡看表面、看黑子轉一圈（大廚的表面）。純函式，可以用 node 測。
(function (root) {
  // ---------- 真的數字（NASA 等，見 config.js 的 sources） ----------
  const CORE_C = 15000000;     // 核心大約 1500 萬度（攝氏）
  const SURFACE_C = 5500;      // 表面（光球）大約 5500 度
  const SPOT_C = 4000;         // 黑子大約 4000 度（資料從 3500 到 4500 度都有）
  const SUN_R_KM = 696000;     // 太陽半徑大約 69 萬 6 千公里
  const LIGHT_KM_S = 299792;   // 光一秒跑大約 30 萬公里
  const EARTH_KM = 149600000;  // 太陽到地球平均大約 1 億 5 千萬公里
  const LIGHT_TO_EARTH_S = Math.round(EARTH_KM / LIGHT_KM_S);           // 約 499 秒＝8 分 19 秒（常說 8 分 20 秒）
  const STRAIGHT_S = SUN_R_KM / LIGHT_KM_S;                            // 沒有東西擋路，從中心直直跑到表面只要 2.3 秒
  const ESCAPE_YEARS = 100000;  // 常說的「大約 10 萬年」（來源從幾萬到十幾萬年都有，NASA 寫 17 萬年以上）

  // ---------- 陽光迷宮（畫面上的太陽剖面，半徑 280） ----------
  const SURF_R = 280;
  const CORE_R = SURF_R * 0.25;   // 核心到 0.25 倍半徑
  const RAD_R = SURF_R * 0.7;     // 輻射層到 0.7 倍半徑，外面是對流層
  const YEARS_PER_HIT = 2000;     // 遊戲設定：每撞一次算 2000 年；一直往外跳平均跳 14 次、撞 48 次左右，加起來差不多 10 萬年
  const AIM_MIN = 9, AIM_MAX = 17;     // 往你選的方向衝多遠才撞到東西
  const BOUNCE_MIN = 6, BOUNCE_MAX = 14; // 撞到之後亂彈的距離
  const AIM_WOBBLE = 0.35;             // 往你選的方向也會偏一點點（弧度）
  const MIN_R = 6;
  const radius = (x, y) => Math.hypot(x, y);
  function layerAt(r) { return r < CORE_R ? 'core' : r < RAD_R ? 'rad' : r < SURF_R ? 'conv' : 'space'; }
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /**
   * 跳一次：先往 aim 方向衝一小段、撞到東西，再被亂彈 2 到 3 次。
   * 回傳每一段的終點（每個終點都是一次碰撞）、撞了幾次、有沒有衝出輻射層（out）。
   */
  function hop(rand, x, y, aim) {
    const pts = []; let hits = 0, out = false;
    const go = (ang, len) => {
      let nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len, r = radius(nx, ny);
      if (r >= RAD_R) {   // 碰到輻射層的頂端就停在那裡
        let lo = 0, hi = 1;
        for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (radius(x + Math.cos(ang) * len * m, y + Math.sin(ang) * len * m) >= RAD_R) hi = m; else lo = m; }
        nx = x + Math.cos(ang) * len * hi; ny = y + Math.sin(ang) * len * hi; out = true;
      } else if (r < MIN_R) { const k = MIN_R / Math.max(r, 1e-6); nx *= k; ny *= k; }
      x = nx; y = ny; pts.push({ x, y }); hits++;
    };
    go(aim + (rand() * 2 - 1) * AIM_WOBBLE, AIM_MIN + rand() * (AIM_MAX - AIM_MIN));
    const n = 2 + (rand() < 0.5 ? 1 : 0);
    for (let i = 0; i < n && !out; i++) go(rand() * Math.PI * 2, BOUNCE_MIN + rand() * (BOUNCE_MAX - BOUNCE_MIN));
    if (out) hits = Math.max(1, hits - 1);   // 最後衝出去那一段不算撞到
    return { pts, hits, out };
  }
  const outward = (x, y) => Math.atan2(y, x);
  /** 一直往外跳，要跳幾次、撞幾次才出得去（拿來檢查遊戲平均是不是差不多 10 萬年）。 */
  function simulate(seed, maxHops = 500) {
    const rand = rng(seed); let x = 0, y = 0, hops = 0, hits = 0;
    while (hops < maxHops) { const h = hop(rand, x, y, outward(x, y) || rand() * 6.28); hops++; hits += h.hits; const p = h.pts[h.pts.length - 1]; x = p.x; y = p.y; if (h.out) break; }
    return { hops, hits, years: hits * YEARS_PER_HIT };
  }

  // ---------- 對流層的熱湯電梯 ----------
  const CONV_PERIOD = 2.8;       // 遊戲設定：一團熱湯冒上來、一團冷湯沉下去，輪流 2.8 秒
  const convPhase = (t) => ((((t % CONV_PERIOD) + CONV_PERIOD) % CONV_PERIOD) < CONV_PERIOD / 2 ? 'up' : 'down');
  const convProgress = (t) => ((((t % CONV_PERIOD) + CONV_PERIOD) % CONV_PERIOD) % (CONV_PERIOD / 2)) / (CONV_PERIOD / 2);

  // ---------- 大廚的表面 ----------
  const FEATURES = ['granule', 'spot', 'spicule', 'prom', 'flare'];
  // 黑子跟著太陽轉：赤道附近大約 25 天一圈，高緯度比較慢（遊戲用 27 天）
  const P_EQ = 25, P_HIGH = 27;
  const SPOTS = [{ id: 'A', lat: 10, lon0: -62, period: P_EQ }, { id: 'B', lat: -32, lon0: -42, period: P_HIGH }];
  const wrapDeg = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
  const spotLon = (s, day) => wrapDeg(s.lon0 + (360 * day) / s.period);
  const onFront = (lon) => Math.abs(lon) < 90;
  /** 圓盤上的位置（單位圓；太陽的轉軸正對上下）。 */
  function diskXY(lat, lon) { const R = Math.PI / 180; return { x: Math.cos(lat * R) * Math.sin(lon * R), y: -Math.sin(lat * R), z: Math.cos(lat * R) * Math.cos(lon * R) }; }
  const QUIZ = [1, 25, 365];
  const QUIZ_ANSWER = 25;
  const HIDE_DAY = Math.ceil(((90 - SPOTS[0].lon0) / 360) * P_EQ);   // 赤道的黑子哪一天轉到背面（11 天）
  // 太陽打噴嚏（閃焰）：每 3.6 秒亮一次，亮 1.7 秒；亮的時候按下去才拍得到
  const FLARE_PERIOD = 3.6, FLARE_ON = 1.7;
  const flareOn = (t) => (((t % FLARE_PERIOD) + FLARE_PERIOD) % FLARE_PERIOD) < FLARE_ON;
  const flareCatch = (t) => (((t % FLARE_PERIOD) + FLARE_PERIOD) % FLARE_PERIOD) < FLARE_ON + 0.3;   // 剛暗下去 0.3 秒內按也算（手指反應要一點時間）

  function fmtClock(s) { const m = Math.floor(s / 60), r = Math.floor(s % 60); return `${m}:${String(r).padStart(2, '0')}`; }

  const api = {
    CORE_C, SURFACE_C, SPOT_C, SUN_R_KM, LIGHT_KM_S, EARTH_KM, LIGHT_TO_EARTH_S, STRAIGHT_S, ESCAPE_YEARS,
    SURF_R, CORE_R, RAD_R, YEARS_PER_HIT, AIM_MIN, AIM_MAX, BOUNCE_MIN, BOUNCE_MAX, AIM_WOBBLE, radius, layerAt, rng, hop, outward, simulate,
    CONV_PERIOD, convPhase, convProgress,
    FEATURES, P_EQ, P_HIGH, SPOTS, wrapDeg, spotLon, onFront, diskXY, QUIZ, QUIZ_ANSWER, HIDE_DAY, FLARE_PERIOD, FLARE_ON, flareOn, flareCatch, fmtClock,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SunmazeModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
