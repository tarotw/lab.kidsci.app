'use strict';
// 星光偵探的規則和數字：宇宙眼鏡挑戰（目標一個一個冒出來，換對眼鏡、對準、拍下來；X 射線和大部分紅外線過不了大氣層，要先把望遠鏡發射上太空），
// 還有星光走了多久、北斗七星怎麼找北極星（星星時光機）。純函式，畫面在 starlight.js，可以用 node 測。
(function (root) {
  // ---------- 四副宇宙眼鏡 ----------
  // ground：在地面上能穿過大氣層的比例（示意）。可見光會被雲擋，紅外線大多被水氣吸掉，X 射線全部被擋。
  const BANDS = [
    { id: 'visible', ground: 1, scope: 'hubble' },
    { id: 'infrared', ground: 0.15, scope: 'spitzer' },
    { id: 'xray', ground: 0, scope: 'chandra' },
    { id: 'radio', ground: 1, scope: 'vla' },
  ];
  const band = (id) => { const b = BANDS.find((x) => x.id === id); if (!b) throw new RangeError('band'); return b; };
  const PASS = 0.9;                       // 穿過的比例要到這麼多才看得清楚
  const CLOUD_BLOCK = 0.35;               // 雲遮住超過這麼多，可見光就看不到了
  /** 這副眼鏡現在看得清楚嗎？inSpace：望遠鏡在太空；cloud：雲遮住的比例 0–1。 */
  function clear(id, inSpace, cloud = 0) {
    if (inSpace) return true;
    const b = band(id);
    if (b.ground < PASS) return false;
    return !(id === 'visible' && cloud > CLOUD_BLOCK);
  }
  /** 在地面上透過大氣層看到的亮度（0–1）。 */
  const groundLight = (id, cloud = 0) => band(id).ground * (id === 'visible' ? 1 - Math.min(1, cloud) * 0.9 : 1);

  // ---------- 目標：每一種只用一副「最適合的眼鏡」才拍得清楚（遊戲的簡化） ----------
  const KINDS = {
    cluster: { band: 'visible', r: 30 },   // 星團：很多年輕的熱星星，發出眼睛看得到的光
    nebula: { band: 'visible', r: 32 },    // 發光的星雲
    coldgas: { band: 'radio', r: 34 },     // 看不見的冷氫氣雲（會發出無線電波）
    pulsar: { band: 'radio', r: 28 },      // 脈衝星（第一顆是 1967 年用電波望遠鏡發現的）
    baby: { band: 'infrared', r: 30 },     // 塵埃雲裡的星星寶寶：塵埃擋住可見光，紅外線穿得過
    farg: { band: 'infrared', r: 28 },     // 遙遠的星系：光被拉長成紅外線
    blackhole: { band: 'xray', r: 30 },    // 黑洞旁邊被加熱到幾百萬度的氣體
    hotgas: { band: 'xray', r: 32 },       // 幾千萬度的熱氣體
    shock: { band: 'visible', r: 28 },     // 克卜勒超新星：撞上濃氣體的衝擊波
    dust: { band: 'infrared', r: 28 },     // 克卜勒超新星：被烤熱的灰塵
    xgas: { band: 'xray', r: 28 },         // 克卜勒超新星：幾百萬度的熱氣
    fast: { band: 'radio', r: 28 },        // 克卜勒超新星：跑得超快的小粒子
    galaxy: { band: 'infrared', r: 22 },   // 韋伯深空照片裡的遙遠星系
  };
  const kind = (id) => { const k = KINDS[id]; if (!k) throw new RangeError('kind'); return k; };

  // 關卡：n 個目標、拍到 goal 個過關；可以漏掉 n − goal 個，所以愛心是 n − goal + 1 顆
  // life：目標停留幾秒；gap：隔多久冒出下一個；max：最多同時幾個；where：ground 地面、launch 先發射再到太空、space 太空
  const LEVELS = [
    { id: 'ground', where: 'ground', goal: 4, life: 8.5, gap: 3.2, max: 1, first: 1.2,
      kinds: ['cluster', 'coldgas', 'nebula', 'pulsar', 'cluster', 'coldgas'], clouds: [{ x0: -560, y: -36, w: 170, h: 62, v: 30 }] },
    { id: 'launch', where: 'launch', goal: 5, life: 7.5, gap: 2.5, max: 2, first: 0.6,
      kinds: ['baby', 'blackhole', 'cluster', 'farg', 'hotgas', 'coldgas', 'baby'] },
    { id: 'kepler', where: 'space', goal: 6, life: 6.4, gap: 1.8, max: 2, first: 0.8, ring: true,
      kinds: ['xgas', 'dust', 'shock', 'fast', 'xgas', 'dust', 'fast', 'shock'] },
    { id: 'webb', where: 'space', goal: 8, life: 5.2, gap: 1.15, max: 3, first: 0.6,
      kinds: Array(10).fill('galaxy') },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const heartsOf = (lv) => lv.kinds.length - lv.goal + 1;

  const EXPOSE = 0.5;    // 對準、戴對眼鏡，停這麼久就拍好一張（遊戲設定）
  const BAD = 0.85;      // 戴錯眼鏡對著目標這麼久，就會拍到一張黑黑的照片，少一顆愛心（遊戲設定）
  const COOL = 1.4;      // 拍壞以後，同一個目標要等一下才會再算
  const AIM_PAD = 12;    // 瞄準框中心離目標多近才算對準（再加上目標的半徑）
  const SHELL = 132;     // 克卜勒超新星殘骸外殼的半徑（畫面單位）

  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** 每一關固定的目標位置（同一關每次都一樣，示範和測試才算得出來）。 */
  function positions(i) {
    const lv = level(i), r = rng(1000 + i * 77), out = [];
    for (const k of lv.kinds) {
      let p = null;
      for (let tries = 0; tries < 200; tries++) {
        let x, y;
        if (lv.ring) { const a = r() * Math.PI * 2, d = SHELL * (0.55 + r() * 0.5); x = Math.cos(a) * d; y = Math.sin(a) * d; }
        else { x = -235 + r() * 470; y = lv.where === 'ground' ? -150 + r() * 225 : -150 + r() * 290; }
        if (y < -110 && x < -150) continue;                          // 左上角是愛心和照片數
        if (out.slice(-3).every((q) => Math.hypot(q.x - x, q.y - y) > 125)) { p = { x, y }; break; }
      }
      out.push({ kind: k, ...(p || { x: 0, y: 0 }) });
    }
    return out;
  }

  // ---------- 發射：火箭自己往上飛，飛進綠色的軌道時放出望遠鏡（抓時機） ----------
  const LAUNCH = { a: 5, v: 15, air: 100, lo: 112, hi: 165, top: 215, count: 2.4 };
  /** 點火後 t 秒的高度（遊戲單位，不是公里）。t < 0 是倒數。 */
  const altitude = (t) => (t <= 0 ? 0 : LAUNCH.a * t * t + LAUNCH.v * t);
  /** 在高度 h 放出望遠鏡：air 還在大氣層裡、late 飛過頭了、ok 剛好在軌道上。 */
  function judgeRelease(h) { if (h < LAUNCH.lo) return 'air'; if (h > LAUNCH.hi) return 'late'; return 'ok'; }
  /** 綠色軌道區開放幾秒（給大人看的數字）。 */
  function window_() { const inv = (h) => (-LAUNCH.v + Math.sqrt(LAUNCH.v ** 2 + 4 * LAUNCH.a * h)) / (2 * LAUNCH.a); return inv(LAUNCH.hi) - inv(LAUNCH.lo); }

  // ---------- 遊戲狀態 ----------
  function cloudsAt(lv, t) { return (lv.clouds || []).map((c) => ({ x: ((c.x0 + c.v * t + 1200 + 600) % 1200) - 600, y: c.y, w: c.w, h: c.h })); }
  /** 雲遮住 (x,y) 的比例 0–1。 */
  function cloudCover(lv, t, x, y) {
    let c = 0; for (const k of cloudsAt(lv, t)) { const d = Math.hypot((x - k.x) / k.w, (y - k.y) / k.h); c = Math.max(c, Math.min(1, Math.max(0, 1.25 - d))); }
    return c;
  }
  const inSpace = (s) => s.where === 'space' || (s.where === 'launch' && s.phase === 'space');
  /** 戴這副眼鏡看這個目標：ok 看得清楚；air 地面上被大氣層擋住；wrong 眼鏡不對；cloud 雲擋住可見光。 */
  function see(kindId, bandId, space, cloud = 0) {
    if (!space && !clear(bandId, false)) return 'air';
    if (kind(kindId).band !== bandId) return 'wrong';
    if (!clear(bandId, space, cloud)) return 'cloud';
    return 'ok';
  }
  function start(i) {
    const lv = level(i), H = heartsOf(lv);
    return {
      lv: i, where: lv.where, phase: lv.where === 'launch' ? 'launch' : 'space', t: 0, lt: -LAUNCH.count,
      x: 0, y: 40, band: 'visible', queue: positions(i), next: 0, nextT: lv.first, targets: [],
      photos: 0, hearts: H, hearts0: H, result: null, reason: null, events: [], seq: 0,
    };
  }
  /** 往前算 dt 秒。input：{x, y, band, release}。回傳新的狀態（舊的不改）；這一步發生的事放在 events。 */
  function step(s0, input, dt) {
    const s = { ...s0, targets: s0.targets.map((t) => ({ ...t })), events: [] };
    if (s.result) return s;
    const lv = level(s.lv);
    if (input.band && BANDS.some((b) => b.id === input.band)) s.band = input.band;
    if (Number.isFinite(input.x)) s.x = input.x;
    if (Number.isFinite(input.y)) s.y = input.y;
    if (s.where === 'launch' && s.phase === 'launch') {
      s.lt += dt;
      const h = altitude(s.lt);
      if (input.release && s.lt > 0) {
        const j = judgeRelease(h);
        s.events.push({ type: 'release', ok: j === 'ok', h });
        if (j === 'ok') { s.phase = 'space'; s.t = -1.8; }
        else { s.result = 'fail'; s.reason = j === 'air' ? 'launchAir' : 'launchLate'; s.events.push({ type: 'fail' }); }
      } else if (h > LAUNCH.top) { s.result = 'fail'; s.reason = 'launchLate'; s.events.push({ type: 'release', ok: false, h }, { type: 'fail' }); }
      return s;
    }
    s.t += dt;
    if (s.t < 0) return s;
    const space = inSpace(s);
    // 時間到還沒拍到：溜走了
    for (const t of s.targets) {
      if (t.state !== 'live') continue;
      t.cool = Math.max(0, t.cool - dt);
      if (s.t - t.t0 >= t.life) { t.state = 'gone'; s.hearts--; s.reason = 'escape'; s.events.push({ type: 'escape', id: t.id }); }
    }
    // 冒出新的目標
    const live = s.targets.filter((t) => t.state === 'live').length;
    if (!live && s.next < s.queue.length) s.nextT = Math.min(s.nextT, s.t + 0.7);
    if (s.next < s.queue.length && s.t >= s.nextT && live < lv.max) {
      const q = s.queue[s.next];
      s.targets.push({ id: s.next, kind: q.kind, x: q.x, y: q.y, t0: s.t, life: lv.life, state: 'live', dwell: 0, bad: 0, cool: 0 });
      s.events.push({ type: 'spawn', id: s.next });
      s.next++; s.nextT = s.t + lv.gap;
    }
    // 瞄準框底下的目標
    let aim = null, best = Infinity;
    for (const t of s.targets) { if (t.state !== 'live') continue; const d = Math.hypot(t.x - s.x, t.y - s.y); if (d <= kind(t.kind).r + AIM_PAD && d < best) { aim = t; best = d; } }
    for (const t of s.targets) if (t !== aim) { t.dwell = 0; t.bad = 0; }
    if (aim) {
      const v = see(aim.kind, s.band, space, space ? 0 : cloudCover(lv, s.t, aim.x, aim.y));
      if (v === 'ok') {
        aim.bad = 0; aim.dwell += dt;
        if (aim.dwell >= EXPOSE) { aim.state = 'got'; s.photos++; s.events.push({ type: 'snap', id: aim.id }); }
      } else if (aim.cool <= 0) {
        aim.dwell = 0; aim.bad += dt;
        if (aim.bad >= BAD) { aim.bad = 0; aim.cool = COOL; s.hearts--; s.reason = v; s.events.push({ type: 'wrong', id: aim.id, why: v }); }
      }
    }
    s.aim = aim ? aim.id : null;
    if (s.photos >= lv.goal) { s.result = 'win'; s.events.push({ type: 'win' }); }
    else if (s.hearts <= 0) { s.result = 'fail'; s.events.push({ type: 'fail' }); }
    else if (s.next >= s.queue.length && !s.targets.some((t) => t.state === 'live')) { s.result = 'fail'; s.reason = s.reason || 'escape'; s.events.push({ type: 'fail' }); }
    return s;
  }
  /** 過關的星星：一顆愛心都沒少 3 顆、少 1 顆 2 顆、其他 1 顆。 */
  const stars = (s) => (s.result !== 'win' ? 0 : 3 - Math.min(2, s.hearts0 - s.hearts));

  /** 隊長示範：先處理最快要溜走的目標，換對眼鏡，瞄準框用固定速度移過去；發射時在綠色軌道的中間放出望遠鏡。 */
  const SPEED = 520;
  function autopilot(s, dt = 1 / 60) {
    if (s.where === 'launch' && s.phase === 'launch') return { release: altitude(s.lt) >= (LAUNCH.lo + LAUNCH.hi) / 2 };
    const lv = level(s.lv), space = inSpace(s);
    const live = s.targets.filter((t) => t.state === 'live').sort((a, b) => (a.t0 + a.life) - (b.t0 + b.life));
    const ok = live.filter((t) => space || clear(kind(t.kind).band, false, cloudCover(lv, s.t, t.x, t.y)));
    const t = ok[0];
    if (!t) return { x: s.x, y: s.y, band: s.band };
    const dx = t.x - s.x, dy = t.y - s.y, d = Math.hypot(dx, dy), k = Math.min(1, (SPEED * dt) / Math.max(1e-6, d));
    return { x: s.x + dx * k, y: s.y + dy * k, band: kind(t.kind).band };
  }
  /** 從頭到尾跑一次：policy(s, dt) 回傳 input。 */
  function simulate(i, policy = autopilot, dt = 1 / 60) {
    let s = start(i);
    for (let k = 0; k < 60 * 240 && !s.result; k++) s = step(s, policy(s, dt), dt);
    return s;
  }

  // ---------- 真實事件紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'sn1604', date: '1604-10-09' },   // 義大利的人第一次記錄到克卜勒超新星（克卜勒 10 月 17 日開始觀察）
    { id: 'hubble', date: '1990-04-24' },   // 哈伯太空望遠鏡發射
    { id: 'glasses', date: '1993-12-02' },  // 第一次維修任務 STS-61 出發，替鏡子磨錯的哈伯裝上修正鏡片
    { id: 'chandra', date: '1999-07-23' },  // 錢卓拉 X 射線天文台發射
    { id: 'webb', date: '2022-07-11' },     // 韋伯的第一張深空照片公布
  ];
  // 克卜勒超新星殘骸：過第 3 關時把三張照片疊成合照
  const COMPOSITE = ['visible', 'infrared', 'xray'];
  const KEPLER = { year: 1604, kmPerS: 2000, widthLy: 14 };

  // ---------- 星星時光機 ----------
  const C_KM_S = 299792.458;
  const YEAR_S = 365.25 * 86400;
  const LY_KM = C_KM_S * YEAR_S;
  // seconds：光從那裡走到地球要幾秒
  const OBJECTS = [
    { id: 'moon', seconds: 384400 / C_KM_S },           // 月球平均距離 384,400 公里
    { id: 'sun', seconds: 149.6e6 / C_KM_S },           // 1 天文單位，約 1.5 億公里
    { id: 'proxima', seconds: 4.24 * YEAR_S },          // 比鄰星 4.24 光年
    { id: 'polaris', seconds: 433 * YEAR_S, range: [323, 448] }, // 北極星：依巴谷 433、蓋亞約 448、也有研究說 323 光年
    { id: 'andromeda', seconds: 2.5e6 * YEAR_S },       // 仙女座星系 250 萬光年
    { id: 'jades', seconds: 13.5e9 * YEAR_S },          // 韋伯找到的遙遠星系：大霹靂後約 2.9 億年，光走了約 135 億年
  ];
  const object = (id) => { const o = OBJECTS.find((x) => x.id === id); if (!o) throw new RangeError('object'); return o; };
  const yearsAgo = (id) => object(id).seconds / YEAR_S;
  // 時間軸的刻度：1 秒到宇宙誕生（138 億年）取對數，0 是現在、1 是大霹靂
  const UNIVERSE_Y = 13.8e9;
  const MAX_S = UNIVERSE_Y * YEAR_S;
  const timelinePos = (seconds) => Math.min(1, Math.max(0, Math.log10(Math.max(1, seconds)) / Math.log10(MAX_S)));
  // 地球上的大事（多少年前）
  const NOW_YEAR = 2026;
  const EVENTS = [
    { id: 'telescope', years: NOW_YEAR - 1609 },  // 伽利略把望遠鏡對準天空
    { id: 'humans', years: 300000 },              // 現代人（智人）出現
    { id: 'dinos', years: 66e6 },                 // 恐龍滅絕
    { id: 'earth', years: 4.54e9 },               // 地球形成
    { id: 'bigbang', years: UNIVERSE_Y },         // 宇宙誕生
  ];
  /** 把秒數拆成好讀的單位：{n, unit}，unit 是 s／min／yr／wan（萬年）／yi（億年）。 */
  function readable(seconds) {
    if (seconds < 60) return { n: Math.round(seconds * 10) / 10, unit: 's' };
    if (seconds < 3600) return { n: Math.floor(seconds / 60), unit: 'min', s: Math.round(seconds % 60) };
    const y = seconds / YEAR_S;
    if (y < 1e4) return { n: y < 10 ? Math.round(y * 10) / 10 : Math.round(y), unit: 'yr' };
    if (y < 1e8) return { n: Math.round(y / 1e4), unit: 'wan' };   // 萬年
    return { n: Math.round(y / 1e7) / 10, unit: 'yi' };            // 億年
  }

  // 北斗七星找北極星：從勺口的天璇（Merak）往天樞（Dubhe）畫線，延長大約 5 倍就是北極星
  const POLARIS = { x: 0, y: -96 };
  const POINTER_GAP = 30;                 // 天璇到天樞在畫面上的距離
  const POINTER_RATIO = 5;                // 天樞到北極星大約是這段的 5 倍
  const DIR = (() => { const a = (155 * Math.PI) / 180; return { x: Math.cos(a), y: Math.sin(a) }; })(); // 北極星往天樞的方向
  const PERP = { x: DIR.y, y: -DIR.x };
  const at = (base, a, b) => ({ x: base.x + DIR.x * a + PERP.x * b, y: base.y + DIR.y * a + PERP.y * b });
  const DUBHE = at(POLARIS, POINTER_RATIO * POINTER_GAP, 0);
  const g = POINTER_GAP;
  const DIPPER = [                        // 天樞、天璇、天璣、天權、玉衡、開陽、搖光
    { id: 'dubhe', ...DUBHE },
    { id: 'merak', ...at(DUBHE, g, 0) },
    { id: 'phecda', ...at(DUBHE, g * 1.15, g * 1.45) },
    { id: 'megrez', ...at(DUBHE, g * 0.1, g * 1.7) },
    { id: 'alioth', ...at(DUBHE, -g * 0.25, g * 2.75) },
    { id: 'mizar', ...at(DUBHE, -g * 0.3, g * 3.65) },
    { id: 'alkaid', ...at(DUBHE, g * 0.2, g * 4.6) },
  ];
  const star = (id) => DIPPER.find((s) => s.id === id) || CASSIOPEIA.find((s) => s.id === id);
  /** 從天樞沿著指針線走了 len（畫面距離），是勺口長度的幾倍。 */
  const ratio = (len) => len / POINTER_GAP;
  /** 放手的位置判斷：太短、太長，還是剛好到北極星。 */
  function judge(r) { if (r < 4.4) return 'short'; if (r > 5.7) return 'long'; return 'ok'; }
  /** 指針線上 r 倍的位置。 */
  const pointerAt = (r) => at(DUBHE, -r * POINTER_GAP, 0);

  // 仙后座的「W」：在北極星的另一邊，跟北斗七星隔著北極星相對
  const WC = { x: POLARIS.x - DIR.x * 132, y: POLARIS.y - DIR.y * 132 };
  const CASSIOPEIA = [[-44, 6], [-22, -16], [0, 4], [22, -20], [44, -4]].map(([x, y], i) => ({ id: 'w' + i, x: WC.x + x, y: WC.y + y }));
  /** 連 W：第一顆要從兩端開始，接下來每一顆都要跟上一顆相鄰。chain 是已經連好的編號。 */
  function wOk(chain, i) {
    if (chain.includes(i)) return false;
    if (!chain.length) return i === 0 || i === CASSIOPEIA.length - 1;
    return Math.abs(chain[chain.length - 1] - i) === 1;
  }
  const wDone = (chain) => chain.length === CASSIOPEIA.length;

  // 天空一天轉一圈（其實是 23 小時 56 分）：北極星就在轉軸附近，所以幾乎不動
  const SIDEREAL_H = 23.934;
  function spin(p, angle, c = POLARIS) {
    const s = Math.sin(angle), co = Math.cos(angle), dx = p.x - c.x, dy = p.y - c.y;
    return { x: c.x + dx * co - dy * s, y: c.y + dx * s + dy * co };
  }
  const POLARIS_OFF_DEG = 0.7;            // 北極星離天球北極不到 1 度（示意）

  const api = {
    BANDS, band, PASS, CLOUD_BLOCK, clear, groundLight, KINDS, kind, LEVELS, level, heartsOf, EXPOSE, BAD, COOL, AIM_PAD, SHELL, positions,
    LAUNCH, altitude, judgeRelease, launchWindow: window_, cloudsAt, cloudCover, inSpace, see, start, step, stars, SPEED, autopilot, simulate, RECORDS, COMPOSITE, KEPLER,
    C_KM_S, YEAR_S, LY_KM, OBJECTS, object, yearsAgo, UNIVERSE_Y, MAX_S, timelinePos, NOW_YEAR, EVENTS, readable,
    POLARIS, POINTER_GAP, POINTER_RATIO, DIPPER, CASSIOPEIA, star, ratio, judge, pointerAt, wOk, wDone, SIDEREAL_H, spin, POLARIS_OFF_DEG,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StarlightModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
