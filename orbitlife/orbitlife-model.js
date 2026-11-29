'use strict';
// 太空軌道生活的教學模型：太空站裡的六個任務、飄浮推牆、三層軌道和衛星的週期、太空垃圾（純函式，畫面在 orbitlife.js）。
(function (root) {
  // ---------- 太空站的一天 ----------
  /** 六個任務：right 是正確的做法；body 是做對之後對「身體報告」的影響。sleep 一定最後做。 */
  const TASKS = [
    { id: 'drink', options: ['cup', 'shake', 'pouch'], right: 'pouch' },
    { id: 'wash', options: ['shower', 'noRinse'], right: 'noRinse' },
    { id: 'toilet', options: ['flush', 'fan'], right: 'fan' },
    { id: 'exercise', options: ['skip', 'loose', 'strapped'], right: 'strapped' },
    { id: 'recycle', options: ['dump', 'recycle'], right: 'recycle' },
    { id: 'sleep', options: ['float', 'bag'], right: 'bag' },
  ];
  const task = (id) => { const t = TASKS.find((x) => x.id === id); if (!t) throw new RangeError('task'); return t; };
  const isRight = (id, option) => task(id).right === option;
  /** 睡覺要等其他五個任務都做完。 */
  const canDo = (id, done) => id !== 'sleep' || TASKS.every((t) => t.id === 'sleep' || done.includes(t.id));
  const EXERCISE_HOURS = 2;     // 太空站的人每天平均運動大約 2 小時（NASA）
  const EXERCISE_TAPS = 8;      // 遊戲設定：按 8 下＝運動 2 小時（每下 15 分鐘）
  const WATER_RECOVERY = 0.98;  // 2023 年起，太空站的水大約 98% 可以回收（NASA）
  const GROW_FRACTION = 0.03;   // 在太空最多長高大約 3%（NASA 科學家，回地球後會恢復）
  const growCm = (heightCm) => Math.round(heightCm * GROW_FRACTION * 10) / 10;
  const BONE_LOSS_PER_MONTH = 0.01; // 就算有運動，骨質密度平均每個月少大約 1%（加拿大太空總署）

  // 推牆：往一個方向推，身體就往相反方向飄（作用力與反作用力）
  const PUSH_MAX = 330;         // 畫面上最快的飄浮速度（單位／秒）
  const BONK_SPEED = 250;       // 撞牆比這個快就會「咚」一聲
  /** 手指從 (dx,dy) 拉開：身體往相反方向飄，拉越長越快。 */
  function pushVelocity(dx, dy, scale = 2.2) {
    const len = Math.hypot(dx, dy); if (len < 6) return [0, 0];
    const v = Math.min(PUSH_MAX, len * scale);
    return [(-dx / len) * v, (-dy / len) * v];
  }

  // 太空站的時鐘：一圈大約 90 分鐘，一天繞 16 圈
  const ORBIT_MIN = 90;
  const sunrisesIn = (minutes) => Math.floor(minutes / ORBIT_MIN);
  const DAY_MIN = 24 * 60;

  // ---------- 衛星放哪一層 ----------
  // 真的高度（公里）、週期（小時）；畫面上的半徑另外設定，不照比例
  const ORBITS = [
    { id: 'leo', km: 400, hours: 1.5 },        // 低軌道：國際太空站大約 400 公里、90 分鐘一圈
    { id: 'meo', km: 20200, hours: 12 },       // 中軌道：GPS 大約 20,200 公里、一天繞兩圈
    { id: 'geo', km: 35786, hours: 24 },       // 地球同步軌道：35,786 公里、一圈剛好一天（約 23 小時 56 分）
  ];
  const orbit = (id) => { const o = ORBITS.find((x) => x.id === id); if (!o) throw new RangeError('orbit'); return o; };
  const SATS = [
    { id: 'iss', home: 'leo' },
    { id: 'camera', home: 'leo' },
    { id: 'gps', home: 'meo' },
    { id: 'weather', home: 'geo' },
    { id: 'tv', home: 'geo' },
  ];
  const sat = (id) => { const s = SATS.find((x) => x.id === id); if (!s) throw new RangeError('sat'); return s; };
  const fits = (satId, orbitId) => sat(satId).home === orbitId;
  const DAY_SEC = 24;           // 畫面上地球自轉一圈 24 秒（＝真的 1 天）
  /** 畫面上繞一圈要幾秒。 */
  const periodSec = (orbitId) => (orbit(orbitId).hours / 24) * DAY_SEC;
  /** 從地面看，衛星一天之內相對地面轉了幾圈（同步軌道是 0：看起來不動）。 */
  const lapsPerDayFromGround = (orbitId) => 24 / orbit(orbitId).hours - 1;

  // ---------- 太空垃圾 ----------
  const DEBRIS_TRACKED = 26000; // 壘球大小以上、雷達追蹤得到的至少 2 萬 6 千件（NASA 監察長 2021）
  const DEBRIS_MARBLE = 500000; // 彈珠大小以上超過 50 萬件
  const DODGE_GOAL = 8;         // 遊戲設定：閃過 8 塊被追蹤的大垃圾就過關
  const SHIELDS = 3;            // 遊戲設定：被大垃圾撞到 3 次就重來
  const LANES = 3;
  /** 會不會撞上：垃圾和太空站在同一條路、而且水平距離很近。 */
  const hits = (stationLane, junkLane, dx, reach = 46) => stationLane === junkLane && Math.abs(dx) < reach;

  const api = {
    TASKS, task, isRight, canDo, EXERCISE_HOURS, EXERCISE_TAPS, WATER_RECOVERY, GROW_FRACTION, growCm, BONE_LOSS_PER_MONTH,
    PUSH_MAX, BONK_SPEED, pushVelocity, ORBIT_MIN, sunrisesIn, DAY_MIN,
    ORBITS, orbit, SATS, sat, fits, DAY_SEC, periodSec, lapsPerDayFromGround,
    DEBRIS_TRACKED, DEBRIS_MARBLE, DODGE_GOAL, SHIELDS, LANES, hits,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OrbitlifeModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
