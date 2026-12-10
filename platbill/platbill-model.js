'use strict';
// 鴨嘴獸閉眼抓蝦的規則和數字：潛水時眼睛、耳朵、鼻孔都閉起來，只靠嘴上的電感受器（⚡）和觸覺感受器（〰 水波）找獵物；
// 一次潛水空氣有限要浮上去換氣，抓到的先放進頰囊，浮在水面上才嚼（閉眼抓蝦）。
// 再把鴨子嘴、海狸尾巴、水獺腳、濃密毛皮拼起來，檢查七個奇蹟（拼裝奇蹟）。純函式，可以用 node 測，畫面在 platbill.js。
(function (root) {
  // ---------- 閉眼抓蝦 ----------
  // 單位是「遊戲格」和秒。河底是 12 × 8 格（從上往下看）。
  const W = 12, H = 8, EDGE = 0.7;
  const AIR = 40;            // 一次潛水最多 40 秒（研究估計鴨嘴獸的有氧潛水極限大約 40 秒）
  const VMAX = 2.4;          // 游最快（格／秒）
  const VSNEAK = 1.0;        // 慢慢游（鍵盤 ↓、隊長示範靠近蝦子時）
  const TURN = 4.2;          // 每秒最多轉幾弧度
  const SCARE_V = 1.3, SCARE_R = 1.7;   // 游得比 1.3 快、又離蝦子 1.7 格以內，水波會把蝦子嚇跑
  const NECK = 0.55, BILL = 0.4;        // 身體中心到頭、頭到嘴尖
  const SWEEP = 0.45, SWEEP_HZ = 1.4;   // 頭自動左右擺（掃描）：幅度（弧度）和每秒幾次
  const LUNGE_T = 0.24, LUNGE_V = 2.2;  // 咬：往前衝 0.24 秒
  const BITE_R = 0.5, STONE_R = 0.75, BITE_CD = 0.35, BITE_AIR = 0.5;
  const SPIT_AIR = 2;        // 咬到樹枝：呸掉，浪費 2 秒的空氣
  const RISE_T = 0.7, SINK_T = 0.5, BREATHE = 26, CHEW_T = 0.35;   // 浮上去、潛下來的時間；水面上每秒補回 26 秒空氣；嚼一隻 0.35 秒
  const SENSE_R = 1.2;       // 訊號強度：1 / (1 + (距離 / 1.2)²)^1.5，越近越強、離遠很快就變弱
  const STONE_K = 0.4;       // 躲在石頭下：電訊號只剩 0.4
  const SIDE = 0.2;          // 嘴的左右兩邊各一個感測點，比一比哪邊強
  // 每種東西：e 電訊號（肌肉動起來會帶一點點電）、m 水波（觸覺）、crawl 平常爬多快
  const KIND = {
    larva: { e: 1, m: 0.25, crawl: 0 },        // 水生昆蟲的幼蟲：不太動
    shrimp: { e: 1, m: 0.3, crawl: 0.35 },     // 淡水蝦：會到處走，被嚇到會彈開（彈的時候電和水波都變大）
    yabby: { e: 1.2, m: 0.2, crawl: 0.15 },    // 小螯蝦：躲在石頭底下
    twig: { e: 0, m: 1.1, crawl: 0 },          // 漂過來的樹枝、葉子：只有水波，沒有電（不是活的）
  };
  const DART_T = 0.45, DART_V = 3.4, DART_E = 3, DART_M = 4;
  const LEVELS = [
    { id: 'pool', need: 4, pouch: 5, time: 0, items: { larva: 5 } },
    { id: 'shrimp', need: 6, pouch: 4, time: 0, items: { shrimp: 4, larva: 1 } },
    { id: 'stone', need: 6, pouch: 5, time: 0, items: { yabby: 4, shrimp: 2 } },
    { id: 'decoy', need: 8, pouch: 5, time: 130, items: { larva: 2, shrimp: 2, yabby: 2, twig: 3 } },
    { id: 'night', need: 15, pouch: 5, time: 210, items: { larva: 2, shrimp: 3, yabby: 3, twig: 3 } },
  ];
  const PAR = [26, 50, 60, 90, 150];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  // 可重現的亂數（每一關、每一次都有自己的種子）
  function rand(seed) { let a = (seed + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [((t ^ (t >>> 14)) >>> 0) / 4294967296, a]; }
  function rng(s) { const [v, n] = rand(s.seed); s.seed = n; return v; }
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wrapAng = (x) => Math.atan2(Math.sin(x), Math.cos(x));
  const fall = (d) => 1 / Math.pow(1 + (d / SENSE_R) * (d / SENSE_R), 1.5);

  /** 頭的方向（身體方向＋自動左右擺）和嘴尖的位置。 */
  function headAng(s) { return s.a + (s.mode === 'dive' || s.mode === 'lunge' ? SWEEP * Math.sin(s.t * Math.PI * 2 * SWEEP_HZ) : 0); }
  function tip(s) {
    const h = headAng(s);
    return { x: s.x + Math.cos(s.a) * NECK + Math.cos(h) * BILL, y: s.y + Math.sin(s.a) * NECK + Math.sin(h) * BILL, h };
  }
  function place(s, kind, stone) {
    // 找一個離鴨嘴獸遠、也不跟別的東西擠在一起的地方
    let best = null;
    for (let k = 0; k < 30; k++) {
      const x = EDGE + 0.4 + rng(s) * (W - 2 * EDGE - 0.8), y = EDGE + 0.4 + rng(s) * (H - 2 * EDGE - 0.8);
      const dp = dist(x, y, s.x, s.y), dn = Math.min(9, ...s.items.map((o) => dist(x, y, o.x, o.y)));
      const score = Math.min(dp, 4) + Math.min(dn, 1.6) * 1.5;
      if (!best || score > best.score) best = { x, y, score };
      if (dp > 3 && dn > 1.4) break;
    }
    s.nid = (s.nid || 0) + 1;
    return { id: s.nid, kind, x: best.x, y: best.y, stone: !!stone, flipped: false, dir: rng(s) * 6.283, dart: 0, wary: 0, ph: rng(s) * 6.283 };
  }
  function start(i, seed = 1) {
    const l = level(i);
    const s = { lv: i, t: 0, x: 1.8, y: H / 2, a: 0, v: 0, air: AIR, pouch: 0, eaten: 0, mode: 'dive', mt: 0, cd: 0, lungeHit: false,
      items: [], seed: (seed * 7919 + i * 104729) >>> 0, nid: 0, res: null, bites: 0, misses: 0, wrong: 0, dives: 1, minAir: AIR, chew: 0, ev: [] };
    for (const [kind, n] of Object.entries(l.items)) for (let k = 0; k < n; k++) s.items.push(place(s, kind, kind === 'yabby'));
    return s;
  }
  /** 嘴收到的訊號：e 電、m 水波；eL／eR 嘴左右兩邊的電訊號；each 每一樣東西各給多少。 */
  function sense(s) {
    const p = tip(s), px = -Math.sin(p.h), py = Math.cos(p.h);
    let e = 0, m = 0, eL = 0, eR = 0; const each = [];
    for (const it of s.items) {
      const K = KIND[it.kind], k = it.stone && !it.flipped ? STONE_K : 1;
      const dart = it.dart > 0;
      const ee = K.e * k * (dart ? DART_E : 1), mm = (K.m + (it.kind === 'twig' ? 0.5 * Math.sin(s.t * 5 + it.ph) : 0)) * (dart ? DART_M : 1);
      const f = fall(dist(p.x, p.y, it.x, it.y));
      each.push({ id: it.id, e: ee * f, m: Math.max(0, mm) * f });
      e += ee * f; m += Math.max(0, mm) * f;
      eL += ee * fall(dist(p.x - px * SIDE, p.y - py * SIDE, it.x, it.y));
      eR += ee * fall(dist(p.x + px * SIDE, p.y + py * SIDE, it.x, it.y));
    }
    return { e, m, eL, eR, each };
  }
  /** 0–1 的訊號條（開根號，遠的時候也看得到一點點）。 */
  const bar = (v) => clamp(Math.sqrt(Math.max(0, v)), 0, 1);
  /** 左右：-1＝左邊強、1＝右邊強、0＝差不多（以鴨嘴獸自己的左右來說；畫面座標 y 往下，所以「左」是逆時針那邊）。 */
  function side(sn) { const tot = sn.eL + sn.eR; if (sn.e < 0.02 || tot <= 0) return 0; const r = (sn.eR - sn.eL) / tot; return Math.abs(r) < 0.06 ? 0 : Math.sign(r); }

  /** 往前算 dt 秒。input：tx/ty 往那個點游（離得近就游得慢）、turn/fwd/sneak 鍵盤、bite 咬（按一下）、surface 浮上去（按一下）。 */
  function step(s0, input, dt) {
    if (s0.res) return s0;
    const s = { ...s0, t: s0.t + dt, items: s0.items.map((o) => ({ ...o })), ev: [] };
    const l = level(s.lv);
    s.cd = Math.max(0, s.cd - dt);
    // ---- 鴨嘴獸在做什麼 ----
    if (s.mode === 'dive' || s.mode === 'lunge') {
      if (s.mode === 'dive') {
        let want = 0, turn = 0;
        if (input.tx !== undefined && input.tx !== null) {
          const d = dist(s.x, s.y, input.tx, input.ty);
          const da = wrapAng(Math.atan2(input.ty - s.y, input.tx - s.x) - s.a);
          turn = clamp(da / 0.25, -1, 1);
          want = input.spd !== undefined ? input.spd : d < 0.35 ? 0 : Math.min(input.sneak ? VSNEAK : VMAX, d * 1.5) * (Math.abs(da) > 1.6 ? 0.4 : 1);
        } else {
          turn = clamp(input.turn || 0, -1, 1);
          want = input.fwd ? (input.sneak ? VSNEAK : VMAX) : input.sneak ? VSNEAK : 0;
        }
        s.a = wrapAng(s.a + turn * TURN * dt);
        s.v += (want - s.v) * Math.min(1, dt * 5);
        if (input.bite && s.cd <= 0) { s.mode = 'lunge'; s.mt = LUNGE_T; s.cd = BITE_CD + LUNGE_T; s.bites++; s.air -= BITE_AIR; s.lungeHit = false; s.ev.push('bite'); }
        else if (input.surface) { s.mode = 'rise'; s.mt = RISE_T; s.v = 0; s.ev.push('rise'); }
      }
      if (s.mode === 'lunge') {
        s.v = LUNGE_V;
        s.mt -= dt;
        // 嘴碰到獵物就咬住
        const p = tip(s);
        let hit = null, hd = BITE_R;
        for (const it of s.items) { if (it.kind === 'twig' || (it.stone && !it.flipped)) continue; const d = dist(p.x, p.y, it.x, it.y); if (d < hd) { hd = d; hit = it; } }
        if (hit) {
          if (s.pouch >= l.pouch) { s.ev.push('full'); if (hit.kind !== 'larva') { hit.dart = DART_T; hit.dir = Math.atan2(hit.y - s.y, hit.x - s.x); } }
          else {
            s.pouch++; s.ev.push('catch:' + hit.kind + ':' + hit.x.toFixed(2) + ':' + hit.y.toFixed(2));
            const k = s.items.indexOf(hit); s.items.splice(k, 1);
            s.items.push(place(s, hit.kind, hit.kind === 'yabby'));
          }
          s.mode = 'dive'; s.lungeHit = true; s.v = 0.6;
        } else if (s.mt <= 0) {
          s.mode = 'dive'; s.v = 0.8;
          const stone = s.items.find((it) => it.stone && !it.flipped && dist(p.x, p.y, it.x, it.y) < STONE_R);
          const twig = s.items.find((it) => it.kind === 'twig' && dist(p.x, p.y, it.x, it.y) < BITE_R + 0.15);
          if (stone) { stone.flipped = true; s.ev.push('flip'); }
          else if (twig) { s.wrong++; s.air -= SPIT_AIR; twig.dir = s.a; twig.x = clamp(twig.x + Math.cos(s.a) * 0.6, EDGE, W - EDGE); s.ev.push('spit'); }
          else { s.misses++; s.ev.push('miss'); }
        }
      }
      s.x = clamp(s.x + Math.cos(s.a) * s.v * dt, EDGE, W - EDGE);
      s.y = clamp(s.y + Math.sin(s.a) * s.v * dt, EDGE, H - EDGE);
      s.air -= dt;
    } else if (s.mode === 'rise') {
      s.mt -= dt; s.air -= dt;
      if (s.mt <= 0) { s.mode = 'surface'; s.chew = 0; s.ev.push('breathe'); }
    } else if (s.mode === 'surface') {
      s.air = Math.min(AIR, s.air + BREATHE * dt);
      if (s.pouch > 0) { s.chew += dt; if (s.chew >= CHEW_T) { s.chew = 0; s.pouch--; s.eaten++; s.ev.push('chew'); } }
      if (s.eaten >= l.need) { s.res = 'win'; s.ev.push('win'); }
      else if (s.air >= AIR && s.pouch === 0) { s.mode = 'sink'; s.mt = SINK_T; }
    } else if (s.mode === 'sink') {
      s.mt -= dt;
      if (s.mt <= 0) { s.mode = 'dive'; s.dives++; s.ev.push('dive'); }
    }
    // ---- 獵物和樹枝 ----
    const p = tip(s), fast = s.mode === 'dive' && s.v > SCARE_V;
    for (const it of s.items) {
      const K = KIND[it.kind];
      if (it.kind === 'twig') { // 跟著水流慢慢漂，漂出去就從另一邊回來
        it.x += 0.28 * dt; it.y += Math.sin(s.t * 0.7 + it.ph) * 0.12 * dt;
        if (it.x > W - 0.2) { it.x = 0.3; it.y = EDGE + 0.4 + rng(s) * (H - 2 * EDGE - 0.8); }
        it.y = clamp(it.y, EDGE, H - EDGE);
        continue;
      }
      if (it.stone && !it.flipped) continue;
      it.wary = Math.max(0, it.wary - dt);
      if (it.dart > 0) {
        it.dart -= dt;
        it.x += Math.cos(it.dir) * DART_V * dt; it.y += Math.sin(it.dir) * DART_V * dt;
      } else {
        if (it.kind === 'shrimp' && fast && it.wary <= 0 && dist(p.x, p.y, it.x, it.y) < SCARE_R) {
          it.dart = DART_T; it.wary = 1.2; it.dir = Math.atan2(it.y - s.y, it.x - s.x) + (rng(s) - 0.5) * 1.2; s.ev.push('dart:' + it.x.toFixed(2) + ':' + it.y.toFixed(2));
        } else if (K.crawl > 0) {
          if (rng(s) < dt * 0.6) it.dir += (rng(s) - 0.5) * 2.5;
          it.x += Math.cos(it.dir) * K.crawl * dt; it.y += Math.sin(it.dir) * K.crawl * dt;
        }
      }
      if (it.x < EDGE || it.x > W - EDGE) it.dir = Math.PI - it.dir;
      if (it.y < EDGE || it.y > H - EDGE) it.dir = -it.dir;
      it.x = clamp(it.x, EDGE, W - EDGE); it.y = clamp(it.y, EDGE, H - EDGE);
    }
    s.minAir = Math.min(s.minAir, s.air);
    // ---- 結果 ----
    if (!s.res) {
      if (s.air <= 0) { s.air = 0; s.res = 'air'; }
      else if (l.time && s.t >= l.time) s.res = 'time';
    }
    return s;
  }
  /** 星星：吃夠 1 顆；在標準時間內 1 顆；咬得準（咬空加咬到樹枝不超過 2 次）1 顆。 */
  function stars(s) { if (s.res !== 'win') return 0; return 1 + (s.t <= PAR[s.lv] ? 1 : 0) + (s.misses + s.wrong <= 2 ? 1 : 0); }
  /** 隊長示範（照對的做法）：空氣快不夠或頰囊夠了就浮上去；樹枝不咬；石頭先翻；靠近蝦子要慢慢游。隊長「知道」獵物在哪，是示範用的。 */
  function autopilot(s) {
    const l = level(s.lv);
    if (s.mode !== 'dive') return {};
    const left = l.need - s.eaten;
    if (s.pouch >= Math.min(l.pouch, left) || s.air < 7) return { surface: true };
    const base = { x: s.x + Math.cos(s.a) * (NECK + BILL), y: s.y + Math.sin(s.a) * (NECK + BILL) };
    let best = null, bd = 1e9;
    for (const it of s.items) {
      if (it.kind === 'twig') continue;
      const d = dist(base.x, base.y, it.x, it.y) + (it.stone && !it.flipped ? 0.8 : 0);
      if (d < bd) { bd = d; best = it; }
    }
    if (!best) return {};
    const d = dist(base.x, base.y, best.x, best.y);
    const da = Math.abs(wrapAng(Math.atan2(best.y - base.y, best.x - base.x) - s.a));
    const covered = best.stone && !best.flipped;
    const reach = covered ? 0.7 : 0.75;
    const sneak = best.kind === 'shrimp' ? d < 2.6 : d < 1.4;
    const aim = Math.abs(wrapAng(Math.atan2(best.y - s.y, best.x - s.x) - s.a));
    const spd = aim > 0.5 ? 0.6 : sneak ? VSNEAK : VMAX;   // 要大轉彎時先放慢，才不會一直繞圈圈
    if (d < reach && da < 0.55 && s.cd <= 0) return { bite: true, tx: best.x, ty: best.y, spd };
    // 太近又沒對準（獵物在嘴旁邊或身體下面）：先往前游開，再繞回來
    const dB = dist(s.x, s.y, best.x, best.y), aB = Math.abs(wrapAng(Math.atan2(best.y - s.y, best.x - s.x) - s.a));
    if (dB < 1.1 && aB > 0.6) return { tx: s.x + Math.cos(s.a) * 2, ty: s.y + Math.sin(s.a) * 2, spd: VSNEAK };
    return { tx: best.x, ty: best.y, spd };
  }
  function simulate(i, policy = autopilot, dt = 1 / 60, limit = 400, seed = 1) {
    let s = start(i, seed);
    while (!s.res && s.t < limit) s = step(s, policy(s), dt);
    return s.res ? s : { ...s, res: 'timeout' };
  }

  // ---------- 拼裝奇蹟 ----------
  // 四個部位：先選「像誰的」，再選「有什麼用」。ok 是對的選項。
  const PARTS = [
    { id: 'bill', ok: 0, use: 0 },   // 鴨子嘴 → 電感應雷達（軟軟的、像皮革，不是硬的鳥嘴）
    { id: 'tail', ok: 1, use: 1 },   // 海狸尾巴 → 存脂肪的倉庫
    { id: 'feet', ok: 2, use: 0 },   // 水獺的蹼腳 → 前腳划水、上岸時蹼往後摺露出爪子挖洞
    { id: 'fur', ok: 0, use: 2 },    // 水獺般的濃密毛 → 防水、保暖
  ];
  // 七個奇蹟：答對 ok，再做一個動作（tap 下）拿到卡。
  const MIRACLES = [
    { id: 'egg', ok: 0, taps: 3 },
    { id: 'milk', ok: 1, taps: 4 },
    { id: 'spur', ok: 2, taps: 1 },
    { id: 'chromo', ok: 2, taps: 1 },
    { id: 'glow', ok: 0, taps: 1 },
    { id: 'milkres', ok: 1, taps: 1, card: 'research' },
    { id: 'venomres', ok: 0, taps: 1, card: 'research' },
  ];
  const CARDS = ['adl', 'bill', 'pouch', 'night', 'egg', 'milk', 'spur', 'chromo', 'glow', 'research'];

  const api = { W, H, EDGE, AIR, VMAX, VSNEAK, TURN, SCARE_V, SCARE_R, NECK, BILL, SWEEP, SWEEP_HZ, LUNGE_T, LUNGE_V, BITE_R, STONE_R, BITE_CD, BITE_AIR, SPIT_AIR, RISE_T, SINK_T, BREATHE, CHEW_T, SENSE_R, STONE_K, SIDE, KIND, DART_T, DART_V, DART_E, DART_M,
    LEVELS, PAR, level, fall, headAng, tip, start, sense, bar, side, step, stars, autopilot, simulate, PARTS, MIRACLES, CARDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PlatbillModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
