'use strict';
// 鮟鱇魚的教學模型：發光釣餌、獵物、太亮會引來大魚（深海釣魚人），以及在黑暗中聞著味道找媽媽（媽媽是巨人、爸爸是小不點）。
// 純函式，畫面在 angler.js；可以用 node 測。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 深海的環境 ----------
  const DEPTH = 1000;                       // 遊戲畫面假設的深度（公尺）
  const TEMP = [2, 4];                      // 深海大約的水溫（°C），NOAA：200 公尺以下平均約 4°C，更深更冷
  /** 水壓是海面的幾倍：海面 1 大氣壓，每往下 10 公尺多 1 大氣壓。 */
  const pressureAtm = (depth) => 1 + Math.max(0, depth) / 10;

  // ---------- 深海釣魚人 ----------
  // 燈籠亮度：0 關燈、1 微光、2 很亮
  const LIGHT = [0, 1, 2];
  const RADIUS = [0, 150, 245];             // 這個亮度下，多遠的獵物看得到燈
  /** 會被吸引過來的距離：燈越亮越遠；釣餌一直晃（wiggle 0–1）也會多吸引一點。 */
  const attractRadius = (level, wiggle = 0) => RADIUS[clamp(level | 0, 0, 2)] * (0.8 + 0.4 * clamp(wiggle, 0, 1));
  // 獵物：need＝要多亮才會被吸引（99＝不看燈），food＝吃了算幾口，size＝和鮟鱇魚比的身長（1＝一樣長）
  const PREY = [
    { id: 'shrimp', need: 1, food: 1, size: 0.18, speed: 34 },
    { id: 'lantern', need: 1, food: 2, size: 0.3, speed: 42 },
    { id: 'squid', need: 99, food: 2, size: 0.34, speed: 30 },
    { id: 'big', need: 2, food: 5, size: 0.95, speed: 26 },
  ];
  const prey = (id) => { const p = PREY.find((x) => x.id === id); if (!p) throw new RangeError('prey'); return p; };
  const attracted = (id, level) => level >= prey(id).need;
  const FULL = 12;                          // 吃到幾口算吃飽（遊戲的設定）
  const BELLY_MAX = 2;                      // 彈性胃：最多吞下大約自己兩倍大的獵物
  const canSwallow = (size) => size <= BELLY_MAX;
  // 太亮指數：很亮時一直往上加，微光加得很慢，關燈就慢慢消下去；滿了就會引來比你大的掠食者
  const GLARE_RATE = [-1.4, 0.22, 1];
  const GLARE_MAX = 5.5;
  const glareStep = (g, level, dt) => clamp(g + GLARE_RATE[clamp(level | 0, 0, 2)] * dt, 0, GLARE_MAX);
  const PREDATOR_TIME = 4.2;                // 大魚從遠處游到燈旁邊要幾秒
  const SCARE_LOSS = 2;                     // 大魚撞過來，嚇得吐出幾口
  /** 大魚到了燈旁邊：燈還亮著＝被撞；關燈＝牠找不到你，離開。 */
  const predatorOutcome = (level) => (level > 0 ? 'bumped' : 'hidden');
  const eatFood = (food, id) => Math.min(FULL, food + prey(id).food);

  // ---------- 媽媽是巨人、爸爸是小不點 ----------
  const RULER = { femaleCm: 120, maleCm: 15, penCm: 14, tinyMm: 6.2 };   // 霍氏角鮟鱇雌魚最大約 1.2 公尺、雄魚十幾公分；棘頭光棒鮟鱇成熟雄魚約 6.2 公釐
  const dadsPerMom = () => Math.round(RULER.femaleCm / RULER.maleCm);
  const GUESSES = [2, 8, 50];

  // 三次約會：媽媽在哪、洋流往哪流、爸爸從哪出發、有多少力氣；decoy＝另一種鮟鱇魚（味道不一樣）
  const DATES = [
    { id: 'fuse', mom: [300, -70], flow: [-1, 0.18], start: [-380, 140], energy: 100, drift: 0, decoy: null },
    { id: 'many', mom: [320, 170], flow: [-1, -0.12], start: [-380, -150], energy: 100, drift: 16, decoy: [40, -190] },
    { id: 'visit', mom: [-330, -190], flow: [0.92, 0.42], start: [370, 200], energy: 85, drift: 22, decoy: [-60, 200] },
  ];
  const date = (id) => { const d = DATES.find((x) => x.id === id); if (!d) throw new RangeError('date'); return d; };
  const unit = ([x, y]) => { const n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
  /** 費洛蒙的濃淡（0–1）：從媽媽身上順著洋流飄出去，離越遠散得越開、越淡；逆著洋流幾乎聞不到。 */
  function scent(px, py, src, flow) {
    const [ux, uy] = unit(flow), dx = px - src[0], dy = py - src[1];
    const along = dx * ux + dy * uy, cross = Math.abs(dx * uy - dy * ux);
    const near = Math.exp(-(dx * dx + dy * dy) / (2 * 55 * 55));
    if (along <= 0) return clamp(near, 0, 1);
    const sigma = 34 + 0.32 * along;
    const plume = Math.exp(-(cross * cross) / (2 * sigma * sigma)) * (150 / (150 + along * 0.55));
    return clamp(Math.max(near, plume), 0, 1);
  }
  const SWIM_SPEED = 120;                   // 爸爸游多快（畫面單位／秒）
  const DRAIN = { swim: 2.4, rest: 0.7 };   // 每秒用掉多少力氣
  const energyStep = (e, swimming, dt) => Math.max(0, e - (swimming ? DRAIN.swim : DRAIN.rest) * dt);
  const REACH = 48, EYE_RANGE = 230, DECOY_COST = 15;
  const reached = (px, py, mom) => Math.hypot(px - mom[0], py - mom[1]) < REACH;
  const FUSE_STEPS = ['bite', 'skin', 'blood', 'only'];   // 咬住 → 皮膚長在一起 → 血管相通 → 只留下生寶寶的功能

  const api = { DEPTH, TEMP, pressureAtm, LIGHT, RADIUS, attractRadius, PREY, prey, attracted, FULL, BELLY_MAX, canSwallow, GLARE_RATE, GLARE_MAX, glareStep, PREDATOR_TIME, SCARE_LOSS, predatorOutcome, eatFood, RULER, dadsPerMom, GUESSES, DATES, date, scent, SWIM_SPEED, DRAIN, energyStep, REACH, EYE_RANGE, DECOY_COST, reached, FUSE_STEPS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AnglerModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
