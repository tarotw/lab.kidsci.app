'use strict';
// 帝王蟹的教學模型：假螃蟹偵探的線索、脫殼的順序，以及雪蟹在冷水年和熱浪年的能量（純函式，畫面在 kingcrab.js）。
(function (root) {
  // ---------- 假螃蟹偵探 ----------
  const LEGS = { trueCrab: 10, kingSeen: 8, kingHidden: 2 };   // 大螯也算腳；帝王蟹第 5 對腳很小，藏在鰓室裡
  const CLUES = ['legs', 'hidden', 'belly'];
  const RELATIVES = [
    { id: 'crab', ok: false },     // 真螃蟹
    { id: 'hermit', ok: true },    // 寄居蟹
    { id: 'lobster', ok: false },  // 龍蝦
  ];
  const relative = (id) => { const r = RELATIVES.find((x) => x.id === id); if (!r) throw new RangeError('relative'); return r; };

  // ---------- 脫殼大冒險 ----------
  // 正確的順序：吸水撐開舊殼 → 從背後裂縫退出來 → 躲進石縫 → 等新殼變硬
  const ORDER = ['swell', 'backout', 'hide', 'wait'];
  const ACTIONS = [...ORDER, 'roam'];   // roam＝出去找東西吃（陷阱）
  const PUMPS = 5;        // 吸幾口水才撐得開舊殼（遊戲設定）
  const PULLS = 6;        // 用力退幾下才完全退出來（遊戲設定）
  const DANGER = 9;       // 退出來以後，章魚幾秒會游到（遊戲設定）
  const HARDEN = 5;       // 畫面上新殼幾秒變硬（真的要好幾天到幾個星期）
  const MOLTS = 3;        // 長大幾次過關
  /** done 0–4：已經完成了幾個步驟。soft＝已經退出舊殼、新殼還沒變硬。 */
  const isSoft = (done) => done >= 2 && done < 4;
  /**
   * 按下一個步驟會怎樣：
   * ok 對了；already 已經做過；notCracked 舊殼還沒撐開；tooTight 還在舊殼裡；eaten 軟殼跑到外面被吃掉。
   */
  function moltCheck(done, action) {
    if (!ACTIONS.includes(action)) throw new RangeError('action');
    if (done >= 4) return 'already';
    if (action === ORDER[done]) return 'ok';
    if (action === 'roam') return isSoft(done) ? 'eaten' : 'tooTight';
    if (ORDER.indexOf(action) < done) return 'already';
    if (action === 'backout') return 'notCracked';
    if (done < 2) return 'tooTight';            // 還在舊殼裡就想躲、想等：殼不會變大
    if (action === 'wait' && done === 2) return 'eaten';   // 軟軟的在空地上等
    return 'tooTight';
  }
  const sizeAfter = (molts) => 1 + 0.18 * Math.min(MOLTS, molts);   // 畫面上的大小（遊戲設定）

  // ---------- 百億雪蟹去哪裡了 ----------
  // NOAA 的實驗：水溫從 0°C 到 3°C，雪蟹需要的能量大約變兩倍。這裡用直線近似。
  const need = (temp) => 1 + Math.max(0, temp) / 3;
  const YEARS = [
    { id: 'cold', year: 2017, temp: 0, ice: 1, pool: 1 },   // 冷水年：海冰多、海底有冷水池
    { id: 'warm', year: 2018, temp: 3, ice: 0, pool: 0 },   // 熱浪年：海冰很少、冷水池幾乎不見
  ];
  const SNOW = {
    CRABS: 10,        // 畫面上的雪蟹（代表很多很多隻）
    ROUND: 30,        // 一回合幾秒
    START: 0.6,       // 一開始的能量（0–1）
    DRAIN: 0.04,      // 0°C 時每秒用掉的能量
    FOOD_EVERY: 1,    // 幾秒掉下一份食物（兩年一樣多）
    FOOD_VALUE: 0.5,  // 一份食物補多少能量
    FOOD_MAX: 8,      // 海底最多同時有幾份食物
    GOAL: 8,          // 冷水年救到幾隻算過關（遊戲設定）
  };
  const drain = (temp) => SNOW.DRAIN * need(temp);
  /** 讓每隻雪蟹用掉 dt 秒的能量，回傳這一下餓壞的雪蟹編號。crabs：[{e, alive}] */
  function snowStep(crabs, dt, temp) {
    const out = [], d = drain(temp) * dt;
    crabs.forEach((c, i) => { if (!c.alive) return; c.e = Math.max(0, c.e - d); if (c.e <= 0) { c.alive = false; out.push(i); } });
    return out;
  }
  function feedCrab(c) { if (!c.alive) return false; c.e = Math.min(1, c.e + SNOW.FOOD_VALUE); return true; }
  /** 每秒的食物和需要的能量：supply ≥ demand 才養得活全部。 */
  const balance = (temp, alive = SNOW.CRABS) => ({ supply: SNOW.FOOD_VALUE / SNOW.FOOD_EVERY, demand: alive * drain(temp) });
  /** 最完美的玩法（食物一掉下來就餵給最餓的那隻、不會吃撐）能救幾隻——用來檢查兩年的難度。 */
  function bestCase(temp) {
    const crabs = Array.from({ length: SNOW.CRABS }, () => ({ e: SNOW.START, alive: true }));
    let food = 0, next = SNOW.FOOD_EVERY; const dt = 0.05;
    for (let t = 0; t < SNOW.ROUND; t += dt) {
      next -= dt; if (next <= 0) { next += SNOW.FOOD_EVERY; food = Math.min(SNOW.FOOD_MAX, food + 1); }
      snowStep(crabs, dt, temp);
      while (food > 0) {
        const live = crabs.filter((c) => c.alive && c.e <= 1 - SNOW.FOOD_VALUE).sort((a, b) => a.e - b.e);
        if (!live.length) break;
        feedCrab(live[0]); food--;
      }
    }
    return crabs.filter((c) => c.alive).length;
  }

  // 破案：四個嫌疑犯，只有一個是主要原因（依 Szuwalski 等 2023 的研究）
  const SUSPECTS = [
    { id: 'fishing', ok: false },
    { id: 'moved', ok: false },
    { id: 'cod', ok: false },
    { id: 'warm', ok: true },
  ];
  const suspect = (id) => { const s = SUSPECTS.find((x) => x.id === id); if (!s) throw new RangeError('suspect'); return s; };

  const api = { LEGS, CLUES, RELATIVES, relative, ORDER, ACTIONS, PUMPS, PULLS, DANGER, HARDEN, MOLTS, isSoft, moltCheck, sizeAfter, need, YEARS, SNOW, drain, snowStep, feedCrab, balance, bestCase, SUSPECTS, suspect };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KingcrabModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
