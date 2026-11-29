'use strict';
// 登月大冒險的規則和數字：三節火箭接力（什麼時候分離）、飛向月球，以及月球上的一天（氧氣、路程、任務）和回家的順序。純函式，畫面在 apollo.js。
(function (root) {
  // ---------- 三節火箭接力 ----------
  // dv：這一節燒完，速度可以增加多少（公里／小時）。第一節結束時大約時速 9,800 公里、進入地球軌道大約時速 28,000 公里，中間的分配是遊戲的設定。
  // burn：畫面上燒幾秒；real：真的阿波羅 11 號，這一節從起飛後第幾秒燒到第幾秒（第三節只算進入軌道的第一次點火）。
  const STAGES = [
    { id: 's1', burn: 7, dv: 9800, real: [0, 161], alt: [0, 66] },
    { id: 's2', burn: 8, dv: 15400, real: [161, 548], alt: [66, 175] },
    { id: 's3', burn: 4, real: [552, 709], alt: [175, 185] },
  ];
  const FUEL_PER_SEC = 15;        // 第一節每秒燒掉的燃料（噸，NASA 常用的說法）
  const ORBIT_SPEED = 28000;      // 繞地球不掉下來要的速度（公里／小時）
  const MOON_SPEED = 39000;       // 飛向月球時要加速到的速度（公里／小時）
  const PERFECT_LEFT = 0.04;      // 剩下不到 4% 燃料就分離＝剛剛好（遊戲的設定）
  const PERFECT_LATE = 0.6;       // 燃料燒完後 0.6 秒內分離＝剛剛好（遊戲的設定）
  const AUTO_SEP = 3.5;           // 拖太久，電腦會自己分離（遊戲的設定）
  const COAST_LOSS = 600;         // 背著空殼、引擎沒在推時，地球引力每（畫面）秒讓速度少多少（遊戲的設定）
  const S3_FUEL = 100;            // 第三節的燃料，用 100 份來算
  const S3_RATE = 2800 / 30;      // 第三節每份燃料能加多少速度：剛剛好的話，進入軌道用掉 30 份
  const TLI_FUEL = 55;            // 飛向月球要留幾份（遊戲的設定；真的大約用掉七成）

  /** 一節分離時的結果：left＝還剩幾成燃料（0–1），late＝燒完之後又拖了幾秒。 */
  function separation(stage, left, late) {
    const s = typeof stage === 'number' ? STAGES[stage] : STAGES.find((x) => x.id === stage);
    if (!s || !s.dv) throw new RangeError('stage');
    left = Math.max(0, Math.min(1, left)); late = Math.max(0, late);
    const lost = left > 0 ? s.dv * left : COAST_LOSS * late;
    const grade = left > PERFECT_LEFT ? 'early' : late > PERFECT_LATE ? 'late' : 'perfect';
    return { grade, gain: s.dv * (1 - left), lost: Math.round(lost) };
  }
  /** 第二節分離後的速度 → 第三節要燒多少才進得了軌道、剩下多少可以飛向月球。 */
  function toOrbit(speed) {
    const need = Math.max(0, (ORBIT_SPEED - speed) / S3_RATE);
    if (need > S3_FUEL) return { result: 'noOrbit', need, left: 0 };
    const left = S3_FUEL - need;
    return { result: left >= TLI_FUEL ? 'moon' : 'noMoon', need, left };
  }
  const idealSpeed = () => STAGES[0].dv + STAGES[1].dv;
  /** 畫面時間 → 真實的任務時鐘（秒）。 */
  function missionClock(stage, frac) { const s = STAGES[stage]; return s.real[0] + (s.real[1] - s.real[0]) * Math.max(0, Math.min(1, frac)); }
  function altitude(stage, frac) { const s = STAGES[stage], f = Math.max(0, Math.min(1, frac)); return s.alt[0] + (s.alt[1] - s.alt[0]) * (stage === 0 ? f * f : Math.sqrt(f)); }

  // 在地球軌道上：太空船轉到月球的「另一邊」時點火，才飛得到月球（遊戲把它簡化成一個角度範圍）
  const ORBIT_LAP = 7;            // 畫面上繞一圈幾秒
  const TLI_WINDOW = 0.42;        // 和最佳點火位置差多少弧度以內都算對準
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const tliAim = (angle, best) => Math.abs(wrap(angle - best)) <= TLI_WINDOW;

  // ---------- 月球上的一天 ----------
  // 每個地點：畫面上的位置（x, y）、要花幾分鐘、帶回幾份石頭（rock）。地面是斜著看的，前後的距離要除以 SQUASH 才是真的遠近。
  const SQUASH = 0.6;
  const MISSIONS = {
    a11: {
      o2: 150, walk: 0.1, rover: 0, lm: [0, 70], need: ['flag', 'mirror', 'rock'],
      sites: {
        flag: { at: [-80, 112], min: 10 },
        foot: { at: [74, 122], min: 5 },
        seis: { at: [-128, 26], min: 12 },
        mirror: { at: [118, 30], min: 12 },
        rockA: { at: [-205, 128], min: 10, rock: 1 },
        rockB: { at: [212, 108], min: 10, rock: 1 },
        crater: { at: [10, -92], min: 12, rock: 2 },
      },
    },
    a15: {
      o2: 150, walk: 0.12, rover: 0.03, lm: [0, 70], need: ['rover', 'rille', 'genesis'],
      sites: {
        flag: { at: [-78, 116], min: 10 },
        rover: { at: [70, 118], min: 15 },
        mirror: { at: [-140, 30], min: 12 },
        rockC: { at: [150, 20], min: 10, rock: 1 },
        rille: { at: [-215, -88], min: 18, rock: 2 },
        genesis: { at: [205, -96], min: 18, rock: 2 },
      },
    },
  };
  const mission = (id) => { const m = MISSIONS[id]; if (!m) throw new RangeError('mission'); return m; };
  const ground = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) / SQUASH);
  /** 從 a 走（或開車）到 b 要用掉幾分鐘的氧氣。 */
  function travel(id, a, b, driving) { const m = mission(id); return ground(a, b) * (driving && m.rover ? m.rover : m.walk); }
  /** 去這個地點、做完、再回小艇，總共要幾分鐘。 */
  function roundTrip(id, from, site, driving) {
    const m = mission(id), s = m.sites[site];
    return travel(id, from, s.at, driving) + s.min + travel(id, s.at, m.lm, driving);
  }
  /** 這些任務做完了沒（rock＝至少撿到一次石頭）。 */
  function missionDone(id, done) {
    const m = mission(id), has = (k) => (k === 'rock' ? Object.keys(m.sites).some((s) => m.sites[s].rock && done.includes(s)) : done.includes(k));
    return m.need.every(has);
  }
  const rocksOf = (id, done) => done.reduce((n, s) => n + (mission(id).sites[s]?.rock || 0), 0);

  // 回家的五個步驟，一定要照這個順序
  const HOME_STEPS = ['dock', 'burn', 'dropSM', 'reentry', 'chute'];
  const nextStep = (doneCount) => HOME_STEPS[doneCount] || null;

  // 真實的數字（畫面上的說明會用到）
  const FACTS = { launch: '1969-07-16', landing: '1969-07-20', splash: '1969-07-24', surfaceHours: 21.6, evaHours: 2.5, height: 111, samples: 382, walkers: 12, landings: 6, earthrise: '1968-12-24' };

  const api = { STAGES, FUEL_PER_SEC, ORBIT_SPEED, MOON_SPEED, PERFECT_LEFT, PERFECT_LATE, AUTO_SEP, COAST_LOSS, S3_FUEL, S3_RATE, TLI_FUEL, separation, toOrbit, idealSpeed, missionClock, altitude, ORBIT_LAP, TLI_WINDOW, wrap, tliAim, SQUASH, MISSIONS, mission, ground, travel, roundTrip, missionDone, rocksOf, HOME_STEPS, nextStep, FACTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ApolloModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
