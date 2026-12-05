'use strict';
// 鱷雀鱔的規則和數字：像枯木一樣埋伏、抓時機側甩頭咬魚、缺氧時游上水面用魚鰾吸空氣、琺瑯質硬鱗擋住短吻鱷、
// 趁洪水到淹水的草地產卵再游回河道（河底埋伏），再到「分子時鐘」：分家多久還能生寶寶（DNA 時光機）。
// 純函式，可以用 node 測，畫面在 gararmor.js。
(function (root) {
  // ---------- 河底埋伏 ----------
  // 單位是「遊戲格」和秒，不是公尺；氧氣 0–100 是遊戲的數字。y 往下是正的：0 是水面。
  const W = 16;              // 河的寬度（遊戲格）
  const DEPTH = 6.6;         // 河底
  const GAR_L = 2.6;         // 鱷雀鱔的身長（遊戲格）
  const V_MAX = 2.8;         // 最快游多快（格／秒）
  const ACC = 7;             // 加速度
  const SCARE_V = 1.3;       // 游得比這個快，附近的魚會被嚇跑
  const SCARE_R = 3.6;       // 嚇跑魚的距離
  const STILL_T = 1;         // 不動 1 秒就像一根枯木（偽裝滿了）
  const STILL_V = 0.35;      // 比這個慢就算「不動」
  const LURE_R = 4;          // 偽裝好的時候，這個距離內的小魚會游過來躲在「枯木」旁邊
  const BITE_R = 0.95;       // 咬得到的範圍（嘴巴旁邊的圓）
  const BITE_TIME = 0.22, BITE_CD = 0.55;
  const O2_BURN = 5;         // 每秒用掉的氧氣（不動）
  const O2_SWIM = 4;         // 游最快的時候每秒再多用
  const O2_BITE = 2;         // 咬一口用掉
  const O2_GILL = 8;         // 鰓從水裡拿氧氣：每秒 8 × 水中氧氣（0–1）
  const O2_AIR = 45;         // 嘴巴碰到水面，魚鰾吸空氣：每秒 +45
  const SURFACE = 0.75;      // 離水面這麼近就算「碰到水面」
  const ARMOR = 3;           // 硬鱗：可以擋住幾次短吻鱷的咬
  const GATOR_V = 1.2, GATOR_CHASE = 2.2, GATOR_CD = 2.5, GATOR_REACH = 0.75;
  const LAY_T = 2.5;         // 在淹水的草地上不動幾秒，卵就黏在草上
  const GRASS = [10.5, 15];  // 淹水草地的範圍
  const CHANNEL = 5.5;       // 河道（x 小於這個就回到河道）
  const FLOOD_HOLD = 6, FLOOD_RATE = 0.065;   // 洪水先停 6 秒，然後每秒退 0.065 格
  const STRAND = 0.85;       // 水深比這個淺，就被困在草地上

  // 關卡：do＝水中氧氣（1＝很多，0＝幾乎沒有）、goal＝要吃幾條魚、limit＝時間（秒，0＝看洪水）、par＝星星的標準時間、
  // fish＝河裡同時有幾條魚、linger＝小魚在嘴邊停多久、gator＝有短吻鱷、flood＝洪水產卵
  const LEVELS = [
    { id: 'river', do: 1, goal: 3, limit: 45, par: 24, fish: 3, linger: 1.4, wary: 0.3 },
    { id: 'swamp', do: 0.12, goal: 4, limit: 60, par: 42, fish: 3, linger: 1.15, wary: 0.4 },
    { id: 'gator', do: 0.3, goal: 4, limit: 70, par: 48, fish: 3, linger: 1.05, wary: 0.4, gator: true },
    { id: 'flood', do: 0.45, goal: 2, limit: 0, par: 30, fish: 3, linger: 1.1, wary: 0.3, flood: true },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hyp = Math.hypot;

  /** 河底（y）：最後一關右邊是洪氾區，比較淺。 */
  function groundY(i, x) {
    if (!level(i).flood) return DEPTH;
    if (x < 5.5) return DEPTH;
    if (x < 6.5) return DEPTH + (3 - DEPTH) * (x - 5.5);
    return 3 + (x - 6.5) * 0.1;
  }
  /** 水面（y）：最後一關洪水會退，水面往下降。 */
  const waterY = (i, t) => (level(i).flood ? clamp((t - FLOOD_HOLD) * FLOOD_RATE, 0, 4) : 0);
  const depthAt = (i, x, t) => groundY(i, x) - waterY(i, t);

  // 小小的亂數（同一個種子每次都一樣，方便測試）
  function rand(s) { let t = (s.seed = (s.seed + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  function start(i, seed = 1) {
    const l = level(i);
    const s = { lv: i, t: 0, seed: seed >>> 0, x: l.flood ? 4 : 7, y: 3.2, vx: 0, vy: 0, dir: 1, still: 0, o2: 100, bite: 0, biteCd: 0, caught: 0, misses: 0, gulps: 0, atSurface: false,
      fish: [], spawnT: 0.2, nid: 1, armor: ARMOR, hits: 0, gator: null, lay: 0, spawned: false, minO2: 100, res: null, ev: [] };
    if (l.gator) s.gator = { x: 13, y: 0.3, dir: -1, cd: 1.5, flee: 0, rest: 0 };
    for (let k = 0; k < Math.min(2, l.fish); k++) spawnFish(s, k === 0 ? 2.5 : 12.5);
    return s;
  }
  function spawnFish(s, atX) {
    const i = s.lv, l = level(i);
    let side = rand(s) < 0.5 ? -1 : 1;
    if (l.flood && depthAt(i, W + 0.5, s.t) < 1.6) side = -1;
    const x = atX ?? (side < 0 ? -0.6 : W + 0.6);
    const top = waterY(i, s.t) + 0.7, bot = Math.min(groundY(i, clamp(x, 0, W)), groundY(i, clamp(x, 0, W) + (x < W / 2 ? 2 : -2))) - 0.7;
    if (bot - top < 0.5) return;
    const dirx = atX !== undefined ? (atX < W / 2 ? 1 : -1) : -side;
    const big = rand(s) < 0.3;
    s.fish.push({ id: s.nid++, x, y: top + rand(s) * (bot - top), vx: dirx * (1.1 + rand(s) * 0.5), vy: 0, r: big ? 0.36 : 0.26, big, wary: rand(s) < (l.wary || 0), mode: 'swim', lin: 0, flee: 0, cool: 0, ph: rand(s) * 6.28, off: (rand(s) - 0.5) * 0.5 });
  }
  /** 嘴巴（側甩頭咬的中心）。 */
  const biteCenter = (s) => ({ x: s.x + s.dir * (GAR_L / 2 + 0.25), y: s.y });
  const speed = (s) => hyp(s.vx, s.vy);
  const camo = (s) => clamp(s.still / STILL_T, 0, 1);
  const inZone = (s, f) => { const b = biteCenter(s); return hyp(f.x - b.x, f.y - b.y) < BITE_R + f.r * 0.5; };
  function scareAll(s, r) { for (const f of s.fish) if (hyp(f.x - s.x, f.y - s.y) < r) { f.mode = 'flee'; f.flee = 1.2; f.lin = 0; } }
  /** 點到線段的距離（短吻鱷的嘴到鱷雀鱔的身體）。 */
  function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = clamp(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1); return hyp(px - ax - t * dx, py - ay - t * dy); }

  /** 往前算 dt 秒。input：tx,ty（手指拖到哪裡，世界座標）或 ax,ay（鍵盤方向 -1..1）、bite（甩頭咬，按一下）。回傳新的狀態，ev 是這一步發生的事。 */
  function step(s0, input, dt) {
    if (s0.res) return s0;
    const i = s0.lv, l = level(i);
    const s = { ...s0, t: s0.t + dt, ev: [], fish: s0.fish.map((f) => ({ ...f })), gator: s0.gator ? { ...s0.gator } : null };
    // ---- 游泳 ----
    let dvx = 0, dvy = 0;
    if (input.tx !== undefined && input.tx !== null) {
      const hx = s.x + s.dir * 0.9, dx = input.tx - hx, dy = input.ty - s.y, d = hyp(dx, dy);
      if (d > 0.05) { const v = Math.min(V_MAX, d * 1.8); dvx = (dx / d) * v; dvy = (dy / d) * v; }
    } else if (input.ax || input.ay) {
      const d = hyp(input.ax || 0, input.ay || 0) || 1; dvx = ((input.ax || 0) / d) * V_MAX * 0.85; dvy = ((input.ay || 0) / d) * V_MAX * 0.85;
    }
    const ex = dvx - s.vx, ey = dvy - s.vy, e = hyp(ex, ey), a = Math.min(e, ACC * dt);
    if (e > 1e-9) { s.vx += (ex / e) * a; s.vy += (ey / e) * a; }
    s.x += s.vx * dt; s.y += s.vy * dt;
    const top = waterY(i, s.t) + 0.35;
    s.x = clamp(s.x, 1.3, W - 1.3);
    const bot = groundY(i, s.x) - 0.4;
    if (s.y < top) { s.y = top; s.vy = Math.max(0, s.vy); }
    if (s.y > bot) { s.y = Math.max(top, bot); s.vy = Math.min(0, s.vy); }
    if (s.vx > 0.25) s.dir = 1; else if (s.vx < -0.25) s.dir = -1;
    const v = speed(s);
    s.still = v < STILL_V ? s.still + dt : 0;
    if (v > SCARE_V) for (const f of s.fish) if (f.mode !== 'flee' && hyp(f.x - s.x, f.y - s.y) < SCARE_R) { f.mode = 'flee'; f.flee = 1.2; f.lin = 0; s.ev.push('scare'); }
    // ---- 氧氣：鰓從水裡拿、魚鰾從空氣拿 ----
    const atSurface = s.y <= waterY(i, s.t) + SURFACE;
    if (atSurface && !s0.atSurface) { s.gulps++; s.ev.push('gulp'); }
    s.atSurface = atSurface;
    let o2 = s.o2 + (O2_GILL * l.do - O2_BURN - O2_SWIM * (v / V_MAX)) * dt;
    if (atSurface) o2 += O2_AIR * dt;
    // ---- 甩頭咬 ----
    s.bite = Math.max(0, s.bite - dt); s.biteCd = Math.max(0, s.biteCd - dt);
    if (input.bite && s.biteCd <= 0) {
      s.bite = BITE_TIME; s.biteCd = BITE_CD; o2 -= O2_BITE;
      const b = biteCenter(s);
      let best = null, bd = 1e9;
      for (const f of s.fish) { const d = hyp(f.x - b.x, f.y - b.y); if (d < BITE_R + f.r * 0.5 && d < bd) { bd = d; best = f; } }
      if (best) { s.fish = s.fish.filter((f) => f !== best); s.caught++; s.ev.push(best.big ? 'catchbig' : 'catch'); }
      else { s.misses++; s.still = 0; scareAll(s, 4.5); s.ev.push('miss'); }
    }
    s.o2 = clamp(o2, 0, 100); s.minO2 = Math.min(s.minO2, s.o2);
    // ---- 小魚 ----
    const cam = camo(s), b = biteCenter(s), wt = waterY(i, s.t);
    for (const f of s.fish) {
      f.ph += dt * 3; f.cool = Math.max(0, f.cool - dt);
      if (f.mode === 'flee') {
        f.flee -= dt;
        const dx = f.x - s.x, dy = f.y - s.y, d = hyp(dx, dy) || 1;
        f.vx += ((dx / d) * 3.2 - f.vx) * Math.min(1, dt * 5); f.vy += ((dy / d) * 2 - f.vy) * Math.min(1, dt * 5);
        if (f.flee <= 0) { f.mode = 'swim'; f.cool = 3; f.vx = Math.sign(f.vx || 1) * 1.4; }
      } else if (f.mode === 'lure') {
        const tx = b.x - s.dir * 0.05, ty = b.y + f.off, dx = tx - f.x, dy = ty - f.y, d = hyp(dx, dy);
        if (cam < 0.5) { f.mode = 'swim'; f.cool = 2; }
        else if (d > 0.3) { const sp = Math.min(1.1, d * 1.5); f.vx += ((dx / d) * sp - f.vx) * Math.min(1, dt * 4); f.vy += ((dy / d) * sp - f.vy) * Math.min(1, dt * 4); }
        else {
          f.vx *= 1 - Math.min(1, dt * 6); f.vy = Math.sin(f.ph * 1.5) * 0.15; f.lin += dt;
          if (f.lin >= l.linger) { f.mode = 'swim'; f.cool = 5; f.vx = (f.x < s.x ? -1 : 1) * 1.3; f.vy = (rand(s) - 0.5) * 0.8; s.ev.push('leave'); }
        }
      } else {
        const want = Math.sign(f.vx || 1) * (f.big ? 1.1 : 1.4);
        f.vx += (want - f.vx) * Math.min(1, dt * 1.5); f.vy = Math.sin(f.ph) * 0.3;
        if (cam >= 1 && f.cool <= 0 && !f.wary && hyp(f.x - b.x, f.y - b.y) < LURE_R && !s.fish.some((g) => g !== f && g.mode === 'lure' && g.lin > 0)) { f.mode = 'lure'; f.lin = 0; }
      }
      f.x += f.vx * dt; f.y += f.vy * dt;
      const ft = wt + 0.45, fb = groundY(i, clamp(f.x, 0, W)) - 0.35;
      f.y = clamp(f.y, ft, Math.max(ft, fb));
    }
    s.fish = s.fish.filter((f) => f.x > -1.2 && f.x < W + 1.2 && (!l.flood || depthAt(i, clamp(f.x, 0, W), s.t) > 0.7));
    if (s.fish.length < l.fish) { s.spawnT -= dt; if (s.spawnT <= 0) { spawnFish(s); s.spawnT = 1.6 + rand(s) * 1.6; } }
    // ---- 短吻鱷 ----
    const g = s.gator;
    if (g) {
      g.cd = Math.max(0, g.cd - dt); g.flee = Math.max(0, g.flee - dt);
      const near = !g.flee && s.y < 2.4 && Math.abs(s.x - g.x) < 3.5;
      if (near) { g.dir = s.x > g.x ? 1 : -1; g.x += g.dir * GATOR_CHASE * dt; g.y += (clamp(s.y - 0.2, 0.3, 1.6) - g.y) * Math.min(1, dt * 2.5); }
      else if (g.rest > 0) { g.rest -= dt; g.y += (0.3 - g.y) * Math.min(1, dt * 1.5); }   // 在岸邊停下來曬太陽
      else { g.x += g.dir * (g.flee ? 2 : GATOR_V) * dt; g.y += (0.3 - g.y) * Math.min(1, dt * 1.5); }
      if (g.x < 1.5) { g.x = 1.5; g.dir = 1; g.rest = near ? 0 : 2.5; } else if (g.x > W - 1.5) { g.x = W - 1.5; g.dir = -1; g.rest = near ? 0 : 2.5; }
      const hx = g.x + g.dir * 1.5, hy = g.y + 0.15;
      const d = segDist(hx, hy, s.x - s.dir * GAR_L / 2, s.y, s.x + s.dir * GAR_L / 2, s.y);
      if (d < GATOR_REACH && g.cd <= 0) {
        s.armor--; s.hits++; g.cd = GATOR_CD; g.flee = 2; g.dir = -g.dir;
        s.vy = 3.5; s.vx = (s.x > g.x ? 1 : -1) * 1.5; s.still = 0; scareAll(s, 6); s.ev.push('clang');
      }
    }
    // ---- 洪水產卵 ----
    if (l.flood) {
      const onGrass = s.x >= GRASS[0] && s.x <= GRASS[1] && s.y > groundY(i, s.x) - 1.5;
      if (!s.spawned && s.caught >= l.goal && onGrass && v < 0.6) {
        s.lay += dt; if (s.lay >= LAY_T) { s.spawned = true; s.ev.push('eggs'); }
      }
    }
    // ---- 結果 ----
    if (l.flood ? s.spawned && s.x < CHANNEL : s.caught >= l.goal) s.res = 'win';
    else if (s.armor <= 0) s.res = 'gator';
    else if (s.o2 <= 0) s.res = 'air';
    else if (l.flood && depthAt(i, s.x, s.t) < STRAND) s.res = 'stranded';
    else if (l.flood && !s.spawned && depthAt(i, GRASS[0], s.t) < STRAND + 0.3) s.res = 'late';
    else if (l.limit && s.t >= l.limit) s.res = 'hungry';
    return s;
  }
  /** 星星：過關 1 顆；在標準時間內 1 顆；咬空不超過 1 次 1 顆。 */
  function stars(s) { if (s.res !== 'win') return 0; return 1 + (s.t <= level(s.lv).par ? 1 : 0) + (s.misses <= 1 ? 1 : 0); }

  /** 隊長示範：不動等魚靠過來、魚進到嘴邊才咬；氧氣少了游上水面（短吻鱷在附近就先躲開）；最後一關吃飽去草地產卵再回河道。 */
  function autopilot(s) {
    const i = s.lv, l = level(i), wt = waterY(i, s.t);
    if (s.biteCd <= 0 && s.fish.some((f) => { const b = biteCenter(s); return hyp(f.x - b.x, f.y - b.y) < BITE_R * 0.7; })) return { bite: true };
    const g = s.gator, gdx = g ? Math.abs(g.x - s.x) : 99;
    const gatorNear = g && !g.flee && (gdx < 4.6 || (Math.sign(s.x - g.x) === g.dir && gdx < 7.5));   // 短吻鱷在旁邊，或正在游過來
    const air = l.gator ? 50 : l.do < 0.5 ? 40 : 0;
    if ((s.o2 < air || (s.atSurface && s.o2 < 96)) && !(l.flood && s.spawned)) {
      if (gatorNear && s.o2 > (s.atSurface ? 30 : 6)) return { tx: g.x < W / 2 ? 13.5 : 2.5, ty: 4.2 };   // 短吻鱷在附近：先潛到深一點的地方，游到另一邊再上去
      return { tx: s.x + s.dir * 0.9, ty: wt };
    }
    if (l.flood) {
      if (s.spawned) return { tx: 2.5, ty: 4.5 };
      if (s.caught >= l.goal) {
        const gx = 12.8, gy = groundY(i, gx) - 0.7, hx = s.x + s.dir * 0.9;
        if (hyp(gx - hx, gy - s.y) < 0.35) return {};
        return { tx: gx, ty: gy };
      }
      if (s.x > 9) return { tx: 6.5, ty: Math.max(wt + 1.2, 2.2) };
    }
    if (s.y < Math.max(1.5, wt + 1.2) && s.o2 >= 96) return { tx: s.x + s.dir * 0.9, ty: Math.max(2.6, wt + 1.8) };
    if (g && s.y < 2.6) return { tx: s.x + s.dir * 0.9, ty: 3.4 };
    return {};
  }
  /** 從頭到尾跑一次：policy(s) 回傳 input。 */
  function simulate(i, policy, seed = 1, dt = 1 / 60, cap = 200) {
    let s = start(i, seed);
    while (!s.res && s.t < cap) s = step(s, policy(s), dt);
    return s.res ? s : { ...s, res: 'timeout' };
  }

  // ---------- 分子時鐘：DNA 時光機 ----------
  // 每一對親戚從共同祖先分家（myr，百萬年），DNA 每一百萬年改變幾個字（RATE，遊戲的數字）。
  // 不一樣的字超過 LIMIT，生下來的寶寶就不能再生寶寶（遊戲的簡化：真的原因是很多基因慢慢「合不來」）。
  const STRIP = 24;            // 畫面上的 DNA 有幾個字
  const RATE = { fast: 2.2, slow: 0.05 };
  const LIMIT = 8;
  const PAIRS = [
    { id: 'dog', myr: 0.03, clock: 'fast', fertile: true },     // 狼和狗：幾萬年
    { id: 'mule', myr: 4.2, clock: 'fast', fertile: false },   // 馬和驢：大約 400 多萬年，騾子通常不能生
    { id: 'gar', myr: 100, clock: 'slow', fertile: true },     // 鱷雀鱔和長吻雀鱔：超過一億年，混種寶寶還能生
  ];
  const ELEPHANT = 100;        // 人類和大象分家大約也是一億年前（比較用）
  /** 分家 myr 百萬年後，有幾個字不一樣（clock 可以換成別的時鐘，看「如果」）。 */
  const diffs = (pair, myr, clock = pair.clock) => RATE[clock] * myr;
  /** 時光機跑完：寶寶能不能再生寶寶。 */
  const canBreed = (pair, clock = pair.clock) => diffs(pair, pair.myr, clock) < LIMIT;
  /** 哪幾個字會先變（每一對固定的順序，畫面用）。 */
  function mutOrder(pair) {
    const s = { seed: pair.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0 };
    const idx = Array.from({ length: STRIP }, (_, k) => k);
    for (let k = idx.length - 1; k > 0; k--) { const j = Math.floor(rand(s) * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
    return idx;
  }

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'teeth', date: '2019' },     // 芝加哥大學：鱷雀鱔側甩頭咬，還會用吸力把獵物吸進嘴裡
    { id: 'lung', date: '' },          // 魚鰾當肺：缺氧的水裡游上水面吸空氣
    { id: 'scale', date: '2013' },     // 加州大學聖地牙哥分校：硬鱗外硬內韌
    { id: 'flood', date: '2015' },     // 德州三一河：洪水淹得久，那年出生很多小鱷雀鱔
    { id: 'clock', date: '2024' },     // 耶魯大學：雀鱔的分子時鐘最慢，分家一億年還能生寶寶
  ];

  const api = { W, DEPTH, GAR_L, V_MAX, ACC, SCARE_V, SCARE_R, STILL_T, STILL_V, LURE_R, BITE_R, BITE_TIME, BITE_CD, O2_BURN, O2_SWIM, O2_BITE, O2_GILL, O2_AIR, SURFACE, ARMOR,
    GATOR_V, GATOR_CHASE, GATOR_CD, GATOR_REACH, LAY_T, GRASS, CHANNEL, FLOOD_HOLD, FLOOD_RATE, STRAND, LEVELS, level, groundY, waterY, depthAt, start, step, stars, autopilot, simulate,
    biteCenter, speed, camo, inZone, STRIP, RATE, LIMIT, PAIRS, ELEPHANT, diffs, canBreed, mutOrder, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GararmorModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
