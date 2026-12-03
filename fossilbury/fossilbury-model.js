'use strict';
// 快埋成化石！的規則和數字：生物死掉以後會慢慢爛掉、被吃掉，要趕快拖進「最上面那層正在堆的泥沙」才會變成化石（埋化石），
// 再翻開一面懸崖，用「下面的比較老」判斷化石的先後（翻開地層書）。純函式＋一個可以用 node 跑的模擬，畫面在 fossilbury.js。
(function (root) {
  // ---------- 座標（遊戲格，往下是正的；不是公尺） ----------
  const FLOOR = 60;           // 海底／湖底：泥沙的表面
  const BAND0 = 36, BAND1 = 66; // 正在堆的那一層：一開始多厚、這一頁結束時多厚（時間在流動，泥沙一直往上加）
  const OLD_H = 20;           // 每一層舊的岩層畫多厚
  const SHORE = 90;           // 有陸地的關卡：x 比這裡大的是乾地
  const LAND_Y = -86;         // 乾地的地面
  const WATER = { sea: -205, swamp: -70, shore: -70 };  // 水面高度
  const SINK = 26;            // 屍體在水裡往下沉的速度（每秒幾格）
  const FALL = 150;           // 在空氣裡掉下來的速度

  // ---------- 會不會爛：遊戲的設定（秒），軟的爛得快，殼和骨頭撐得久 ----------
  const ROT = { soft: 5.5, bone: 9, shell: 11, wood: 12 };
  const LAND_ROT = 2;         // 躺在乾地上：被太陽曬、被蟲吃，爛得快一倍
  const SPECIES = {
    dick: { kind: 'soft', r: 26, swim: 'crawl' },     // 狄更遜蟲：扁扁的、軟軟的
    marrella: { kind: 'soft', r: 18, swim: 'swim' },  // 馬瑞拉蟲：小小的、沒有硬殼
    trilo: { kind: 'shell', r: 22, swim: 'crawl' },   // 三葉蟲：有硬殼
    sacab: { kind: 'bone', r: 28, swim: 'swim' },     // 莎卡班貝魚：頭上有骨頭做的盔甲
    mega: { kind: 'soft', r: 32, swim: 'fly' },       // 巨脈蜻蜓：翅膀薄薄的
    lepido: { kind: 'wood', r: 50, swim: 'tree' },    // 鱗木：倒下的樹幹
    dimet: { kind: 'bone', r: 40, swim: 'walk' },     // 異齒獸：骨頭
    dino: { kind: 'bone', r: 36, swim: 'walk' },      // 最早的恐龍：骨頭
  };
  const SCAV = { anomalo: { speed: 56, r: 46 }, ortho: { speed: 48, r: 48 } };
  const EAT_TIME = 0.8;       // 清道夫咬住多久會把屍體吃光
  const SCAV_LIFE = 15;       // 清道夫待多久就游走

  // ---------- 年代（數字都查證過；「約」的範圍見 config 的 limit） ----------
  const ERAS = {
    edia: { mya: 558, col: '#8a8f6a' },   // 前寒武紀末（埃迪卡拉紀）：狄更遜蟲約 5 億 5800 萬年前
    camb: { mya: 508, col: '#6f8fa0' },   // 寒武紀：伯吉斯頁岩約 5 億 800 萬年前
    ordo: { mya: 460, col: '#a59a7a' },   // 奧陶紀：莎卡班貝魚約 4 億 7000 萬～4 億 5000 萬年前
    carb: { mya: 300, col: '#4a4540' },   // 石炭紀：巨脈蜻蜓約 3 億年前
    perm: { mya: 252, col: '#b0603e' },   // 二疊紀：異齒獸約 2 億 8000 萬年前，大滅絕約 2 億 5200 萬年前
    tri: { mya: 230, col: '#c98a4a' },    // 三疊紀：最早的恐龍約 2 億 3000 萬年前
  };
  const ERA_ORDER = ['edia', 'camb', 'ordo', 'carb', 'perm', 'tri'];

  // ---------- 五關：每一關是地層書的一頁（最後一關有兩頁） ----------
  const d = (t, sp, x, y) => ({ t, sp, x, y });
  const LEVELS = [
    { id: 'edia', setting: 'sea', pages: [{ era: 'edia', deaths: [d(1.5, 'dick', -170, -40), d(7, 'dick', 150, -70), d(12.5, 'dick', -30, -110), d(18, 'dick', 230, -30)], scav: [] }] },
    { id: 'camb', setting: 'sea', pages: [{ era: 'camb', deaths: [d(1.5, 'trilo', -190, -50), d(4, 'marrella', 110, -100), d(8.5, 'marrella', -70, -130), d(11, 'trilo', 230, -40), d(14, 'marrella', 10, -80), d(17.5, 'marrella', -230, -110)], scav: [{ t: 6, sp: 'anomalo', from: 1 }, { t: 15.5, sp: 'anomalo', from: -1 }] }] },
    { id: 'ordo', setting: 'sea', pages: [{ era: 'ordo', deaths: [d(1.5, 'sacab', -170, -60), d(6, 'sacab', 160, -100), d(11, 'sacab', -100, -120), d(11, 'sacab', -30, -70), d(11, 'sacab', 40, -110), d(11, 'sacab', 110, -60), d(19, 'sacab', -230, -90)], scav: [{ t: 8, sp: 'ortho', from: 1 }, { t: 14, sp: 'ortho', from: -1 }] }] },
    { id: 'carb', setting: 'swamp', pages: [{ era: 'carb', deaths: [d(1.5, 'lepido', 230, LAND_Y), d(5, 'mega', 190, -170), d(9.5, 'mega', -170, -170), d(13, 'lepido', -110, -60), d(16.5, 'mega', 265, -150), d(20, 'mega', 140, -180)], scav: [] }] },
    { id: 'perm', setting: 'shore', pages: [
      { era: 'perm', extinct: 12, deaths: [d(1.5, 'dimet', 230, LAND_Y), d(7, 'dimet', 265, LAND_Y), d(13, 'trilo', -290, -40), d(13.3, 'trilo', -220, -40), d(13.6, 'trilo', -150, -40), d(13.9, 'trilo', -80, -40), d(14.2, 'trilo', -10, -40)], scav: [] },
      { era: 'tri', deaths: [d(2, 'dino', 230, LAND_Y), d(5.5, 'dino', 260, LAND_Y), d(9, 'dino', 170, LAND_Y)], scav: [] },
    ] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const hasLand = (lv) => lv.setting !== 'sea';
  const ALIVE_BEFORE = 3;     // 死掉前幾秒先活著出現在畫面上
  const PAGE_GAP = 2.6;       // 換下一頁（下一個年代）的過場秒數
  const HEARTS = 3;
  const pageDur = (pg) => Math.max(...pg.deaths.map((x) => x.t)) + 6;

  /** 開始一關。 */
  function create(i, book = {}) {
    const lv = level(i);
    return { lv: i, page: 0, t: 0, hearts: HEARTS, bodies: [], scav: [], buried: [], next: 0, nextScav: 0, gap: 0, done: [], result: null, cause: null, lastCause: null, seq: 0, extinct: false, book };
  }
  const bandH = (s) => { const pg = level(s.lv).pages[s.page]; return BAND0 + (BAND1 - BAND0) * Math.min(1, s.t / pageDur(pg)); };
  const pageOf = (s) => level(s.lv).pages[s.page];
  const eraNow = (s) => pageOf(s).era;
  const onLand = (s, b) => hasLand(level(s.lv)) && b.x > SHORE;
  /** 底下有哪幾層舊的岩層（從上到下）：這一關已經翻過去的頁、之前關卡的年代、最下面是更古老的岩石。 */
  function oldLayers(s) {
    const list = [...s.done].reverse();
    for (let k = s.lv - 1; k >= 0; k--) { const pgs = level(k).pages; for (let p = pgs.length - 1; p >= 0; p--) list.push(pgs[p].era); }
    list.push('base');
    return list;
  }
  /** 放開的地方是哪裡：water 還在水裡（會繼續沉）、air 在空中、land 乾地、band 正在堆的泥（埋得起來）、old 更早以前的岩層。 */
  function zoneAt(s, x, y) {
    const lv = level(s.lv), h = bandH(s);
    if (hasLand(lv) && x > SHORE) {
      if (y < LAND_Y - 6) return { zone: 'air' };
      if (y <= FLOOR + h + 6) return { zone: 'land' };
    } else {
      if (y < FLOOR - 12) return { zone: hasLand(lv) && y < WATER[lv.setting] ? 'air' : 'water' };
      if (y <= FLOOR + h + 6) return { zone: 'band' };
    }
    const k = Math.floor((y - FLOOR - h - 6) / OLD_H), list = oldLayers(s);
    return { zone: 'old', era: list[Math.min(list.length - 1, Math.max(0, k))] };
  }
  const rotMax = (b) => ROT[SPECIES[b.sp].kind];
  const rotFrac = (b) => Math.min(1, b.rot / rotMax(b));
  function lose(s, b, cause, ev) {
    s.hearts = Math.max(0, s.hearts - 1); s.lastCause = cause;
    if (b) { b.state = 'gone'; b.cause = cause; }
    ev.push({ type: cause, id: b ? b.id : null, sp: b ? b.sp : null, x: b ? b.x : 0, y: b ? b.y : 0 });
    if (s.hearts <= 0 && !s.result) { s.result = 'fail'; s.cause = cause; ev.push({ type: 'fail', cause }); }
  }
  /** 往前算 dt 秒（會改 s），回傳這段時間發生的事情（給畫面放音效和特效）。 */
  function step(s, dt) {
    const ev = [];
    if (s.result) return ev;
    const lv = level(s.lv);
    if (s.gap > 0) {
      s.gap -= dt;
      if (s.gap <= 0) { s.gap = 0; s.done.push(eraNow(s)); s.page++; s.t = 0; s.next = 0; s.nextScav = 0; ev.push({ type: 'page', era: eraNow(s) }); }
      return ev;
    }
    s.t += dt;
    const pg = pageOf(s);
    // 新的生物出現（先活著，時間到了就死掉）
    while (s.next < pg.deaths.length && s.t >= pg.deaths[s.next].t - ALIVE_BEFORE) {
      const D = pg.deaths[s.next++], sp = SPECIES[D.sp];
      s.bodies.push({ id: ++s.seq, sp: D.sp, x: D.x, y: D.y, hx: D.x, hy: D.y, dieAt: D.t, state: 'alive', rot: 0, held: false, ph: s.seq * 1.7, r: sp.r });
    }
    if (pg.extinct && !s.extinct && s.t >= pg.extinct) { s.extinct = true; ev.push({ type: 'extinct' }); }
    while (s.nextScav < pg.scav.length && s.t >= pg.scav[s.nextScav].t) {
      const S = pg.scav[s.nextScav++];
      s.scav.push({ id: ++s.seq, sp: S.sp, x: S.from * 430, y: -90, dir: -S.from, target: null, eat: 0, life: 0, leaving: false });
      ev.push({ type: 'scav', sp: S.sp });
    }
    const water = WATER[lv.setting];
    for (const b of s.bodies) {
      if (b.state === 'alive') {
        const k = SPECIES[b.sp].swim;
        if (k === 'swim' || k === 'fly') { b.x = b.hx + Math.sin(s.t * 0.9 + b.ph) * 26; b.y = b.hy + Math.sin(s.t * 1.7 + b.ph) * 8; }
        else if (k === 'crawl' || k === 'walk') b.x = b.hx + Math.sin(s.t * 0.6 + b.ph) * 14;
        if (s.t >= b.dieAt) { b.state = 'dead'; ev.push({ type: 'die', id: b.id, sp: b.sp, x: b.x, y: b.y }); }
        continue;
      }
      if (b.state !== 'dead') continue;
      const land = onLand(s, b);
      if (!b.held) {
        // 沉下去：空氣裡掉得快、水裡慢慢沉，到底就躺著
        const bottom = land ? LAND_Y : FLOOR - b.r * 0.3;
        if (b.y < bottom) { const inAir = land || b.y < water; b.y = Math.min(bottom, b.y + (inAir ? FALL : SINK) * dt); }
      }
      b.rot += dt * (land && b.y >= LAND_Y - 2 ? LAND_ROT : 1);
      if (b.rot >= rotMax(b)) { lose(s, b, 'rot', ev); if (s.result) return ev; }
    }
    // 清道夫：游向最近的屍體，咬住一下下就吃光
    for (const c of s.scav) {
      c.life += dt;
      const sc = SCAV[c.sp];
      let tgt = s.bodies.find((b) => b.id === c.target && b.state === 'dead' && !onLand(s, b));
      if (!tgt && !c.leaving) {
        let best = null, bd = Infinity;
        for (const b of s.bodies) if (b.state === 'dead' && !onLand(s, b)) { const dd = Math.hypot(b.x - c.x, b.y - c.y); if (dd < bd) { bd = dd; best = b; } }
        tgt = best; c.target = best ? best.id : null; c.eat = 0;
      }
      if (c.life > SCAV_LIFE) c.leaving = true;
      if (c.leaving || !tgt) {
        const out = c.leaving ? (c.x < 0 ? -1 : 1) : c.dir;
        c.dir = out; c.x += out * sc.speed * 1.2 * dt; c.y += (-90 - c.y) * dt;
        continue;
      }
      const dx = tgt.x - c.x, dy = tgt.y - 6 - c.y, dist = Math.hypot(dx, dy);
      c.dir = dx < 0 ? -1 : 1;
      if (dist > 22) { c.x += dx / dist * sc.speed * dt; c.y += dy / dist * sc.speed * dt; c.eat = 0; }
      else {
        c.eat += dt;
        if (c.eat >= EAT_TIME) { lose(s, tgt, 'eaten', ev); c.target = null; c.eat = 0; if (s.result) return ev; }
      }
    }
    s.scav = s.scav.filter((c) => Math.abs(c.x) < 520);
    // 這一頁的生物都處理完了：還有下一頁就換頁，沒有就過關
    const allOut = s.next >= pg.deaths.length && s.bodies.every((b) => b.state === 'buried' || b.state === 'gone');
    if (allOut && s.t >= pg.deaths[pg.deaths.length - 1].t + 0.5) {
      if (s.page < level(s.lv).pages.length - 1) { s.gap = PAGE_GAP; s.scav = []; ev.push({ type: 'cover', era: eraNow(s) }); }
      else { s.result = 'clear'; ev.push({ type: 'clear', stars: s.hearts }); }
    }
    return ev;
  }
  /** 用手抓住一隻：活著的抓不起來（alive），死掉的才可以拖。 */
  function grab(s, id) {
    const b = s.bodies.find((x) => x.id === id);
    if (!b || s.result || s.gap > 0) return 'none';
    if (b.state === 'alive') return 'alive';
    if (b.state !== 'dead') return 'none';
    b.held = true; return 'ok';
  }
  function move(s, id, x, y) { const b = s.bodies.find((q) => q.id === id); if (b && b.held) { b.x = Math.max(-330, Math.min(330, x)); b.y = Math.max(-240, Math.min(240, y)); } }
  /** 放開：埋進正在堆的泥（bury）、埋錯層（old，少一顆心，彈回海底）、還在水裡／空中（water／air，繼續沉）、放在乾地上（land）。 */
  function drop(s, id, x, y) {
    const b = s.bodies.find((q) => q.id === id), ev = [];
    if (!b || b.state !== 'dead') return { result: 'none', ev };
    b.held = false;
    const z = zoneAt(s, x, y);
    if (z.zone === 'band') {
      const h = bandH(s);
      b.state = 'buried'; b.x = x; b.y = Math.max(FLOOR + 8, Math.min(FLOOR + h - 6, y)); b.era = eraNow(s);
      s.buried.push({ sp: b.sp, x: b.x, y: b.y, era: b.era });
      ev.push({ type: 'bury', id: b.id, sp: b.sp, x: b.x, y: b.y });
      return { result: 'bury', ev };
    }
    if (z.zone === 'old') {
      b.x = hasLand(level(s.lv)) ? Math.min(x, SHORE - 30) : x; b.y = FLOOR - 26;
      lose(s, null, 'old', ev); b.oldEra = z.era;
      ev[0].id = b.id; ev[0].sp = b.sp; ev[0].era = z.era; ev[0].x = b.x; ev[0].y = b.y;
      return { result: 'old', era: z.era, ev };
    }
    b.x = x; b.y = y;
    if (z.zone === 'land') b.y = LAND_Y;
    return { result: z.zone, ev };
  }
  /** 隊長示範：先救最快爛掉的（或清道夫最近的），拖到正在堆的泥的正中間。 */
  function autoPick(s) {
    let best = null, bv = -1;
    for (const b of s.bodies) {
      if (b.state !== 'dead' || b.held) continue;
      let v = rotFrac(b) + (onLand(s, b) ? 0.3 : 0);
      for (const c of s.scav) if (c.target === b.id) v += 0.6;
      if (v > bv) { bv = v; best = b; }
    }
    if (!best) return null;
    const lv = level(s.lv);
    return { id: best.id, x: hasLand(lv) ? Math.min(best.x, SHORE - 60) : best.x, y: FLOOR + bandH(s) / 2 };
  }
  /** 整關讓隊長自己玩一次（測試用）：policy(s) 回傳 {id,x,y} 或 null。 */
  function simulate(i, policy = autoPick, dt = 1 / 30, delay = 0.7) {
    const s = create(i); let wait = 0, guard = 0;
    while (!s.result && guard++ < 30 * 200) {
      step(s, dt); wait -= dt;
      if (wait <= 0 && !s.gap) { const p = policy(s); if (p && grab(s, p.id) === 'ok') { drop(s, p.id, p.x, p.y); wait = delay; } }
    }
    return { result: s.result, hearts: s.hearts, buried: s.buried.length, cause: s.cause, s };
  }
  const stars = (s) => (s.result === 'clear' ? s.hearts : 0);

  // ---------- 翻開地層書：一面切開的懸崖（下面的比較老） ----------
  const CLIFF = ['edia', 'camb', 'ordo', 'carb', 'perm', 'tri'];   // 從下到上
  const DIG = [
    { sp: 'dick', layer: 0, x: -200 }, { sp: 'trilo', layer: 1, x: 150 }, { sp: 'sacab', layer: 2, x: -60 },
    { sp: 'mega', layer: 3, x: -230 }, { sp: 'lepido', layer: 3, x: 190 }, { sp: 'dimet', layer: 4, x: 40 },
  ];
  const layerOf = (sp) => { const f = DIG.find((x) => x.sp === sp); return f ? f.layer : CLIFF.indexOf('tri'); };
  /** 兩個化石哪一個比較老：在比較下面那一層的。 */
  const older = (a, b) => (layerOf(a) < layerOf(b) ? a : b);
  const OLDER_Q = [['dimet', 'trilo'], ['lepido', 'sacab'], ['dick', 'mega']];
  const DINO_LAYER = CLIFF.indexOf('tri');
  const REVEAL = 0.6;         // 灰塵刷掉六成就算挖到

  // ---------- 紀錄卡 ----------
  const RECORDS = [
    { id: 'dick', mya: 558 },    // 過第 1 關
    { id: 'burgess', mya: 508 }, // 過第 2 關
    { id: 'sacab', mya: 460 },   // 過第 3 關
    { id: 'mega', mya: 300 },    // 過第 4 關
    { id: 'great', mya: 252 },   // 過第 5 關
    { id: 'rot', mya: 0 },       // 失敗一次
    { id: 'steno', year: 1669 }, // 翻開地層書全部完成
  ];

  const api = { FLOOR, BAND0, BAND1, OLD_H, SHORE, LAND_Y, WATER, SINK, FALL, ROT, LAND_ROT, SPECIES, SCAV, EAT_TIME, SCAV_LIFE, ERAS, ERA_ORDER, LEVELS, HEARTS, ALIVE_BEFORE, PAGE_GAP, level, hasLand, pageDur, create, bandH, pageOf, eraNow, onLand, oldLayers, zoneAt, rotMax, rotFrac, step, grab, move, drop, autoPick, simulate, stars, CLIFF, DIG, layerOf, older, OLDER_Q, DINO_LAYER, REVEAL, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FossilburyModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
