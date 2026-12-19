// 獵豹追擊——規則和數字（純函式，可以用 node 測）。
// 從空中往下看的莽原：獵豹沿著瞪羚跑過的路線追。單位：公尺、秒；「衝刺力」是 0–100 的遊戲數字。
// 科學就是規則：
//   脊椎彈簧——照節奏按「跑」，彈簧（脊椎）彎到底再按，步幅最大；亂按，彈簧還沒彎好，步伐很小。速度＝步幅×步頻。
//   爪子釘鞋——抓地力 A＝(摩擦係數＋爪子插進土裡的幫忙)×g；加速、煞車、轉彎都不能超過 A。
//   急轉彎——轉彎要的側向力 v²/R；超過 A 就打滑往外滑（太多就翻滾），所以要先煞車。
//   尾巴——急轉彎時身體要很快轉向，腳才能朝新方向推地；甩尾巴（反向轉）讓身體多轉一點，
//         可是讓整隻獵豹的路線轉彎的，還是腳爪抓地的摩擦力。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const G = 9.81;

  // ---------- 獵豹（遊戲設定） ----------
  const VTOP = 26;          // 最快 26 m/s ≈ 94 km/h（野生獵豹項圈記錄到 25.9 m/s）
  const CYCLE = 0.5;        // 一步（脊椎一伸一彎）0.5 秒（真的獵豹一秒大約 3 步，遊戲放慢了）
  const THRUST = 13;        // 踩地推進時最大加速度 m/s²
  const STANCE = 0.55;      // 按下去之後前 55% 的時間腳在推地
  const COAST = 0.8;        // 沒有在推地時慢慢減速
  const LOST = 1.5;         // 超過 1.5 步沒按：節奏亂掉
  const LOST_COAST = 3;
  const BRAKE = 11;         // 煞車最大減速度（還要看抓地力）
  const OMEGA0 = 1.0;       // 沒有用尾巴時，身體每秒最多轉 1 弧度（≈57°）
  const TAIL_BUDGET = 1.0;  // 甩一次尾巴，身體可以多轉 1 弧度（≈57°）
  const TAIL_T = 1.6;       // 甩尾之後 1.6 秒內有效
  const TAIL_CD = 0.5;      // 尾巴回來要 0.5 秒
  const TIGHT_R = 10.5;     // 半徑 ≤ 10.5 m 是「急轉彎」，要甩尾
  const TUMBLE = 1.6;       // 要的側向力超過抓地力 1.6 倍就翻滾
  const WIDE = 8;           // 被甩出路線 8 m 以上就跟丟了
  const CATCH = 1.5;        // 離瞪羚 1.5 m 以內就抓到（用前腳的爪子勾倒）
  const ESC = 55;           // 瞪羚跑到 55 m 外就追不到了
  const PERFECT = [0.75, 1.05];

  // 地面：抓地力（g 的倍數）＝摩擦係數＋爪子幫忙（遊戲設定）
  const GROUND = {
    grass: { mu: 0.75, claw: 0.5 },   // 乾草地、泥土：爪子插得進去
    rock: { mu: 0.8, claw: 0 },       // 硬石頭地：爪子插不進去，沒有幫忙
    mud: { mu: 0.32, claw: 0.13 },    // 濕泥巴：滑，爪子幫一點點
    sand: { mu: 0.45, claw: 0.15 },   // 鬆沙：一踩就散
  };
  // 鬆軟的地面腳會陷、會滑，誰都跑不快（遊戲設定：最快速度的倍數）
  const SOFT = { grass: 1, rock: 1, mud: 0.62, sand: 0.75 };
  const grip = (type, claws = true) => { const g = GROUND[type] || GROUND.grass; return g.mu + (claws ? g.claw : 0); };
  // 瞪羚的蹄子（遊戲設定）：草地比獵豹差一點，石頭地比獵豹好
  const GAZ_GRIP = { grass: 1.1, rock: 0.95, mud: 0.5, sand: 0.65 };
  const GAZ_ACC = 6, GAZ_DEC = 9, GAZ_OMEGA = 2.4;

  /** 什麼時候按「跑」：φ＝離上一次按過了幾步。回傳這一步的效率（0–1），也就是這一步能跑到最快速度的幾成。 */
  function effOf(ph) {
    if (ph < 0.35) return 0.35;                                  // 太早：脊椎彈簧還沒彎好
    if (ph < PERFECT[0]) return 0.45 + (ph - 0.35) / (PERFECT[0] - 0.35) * 0.47;
    if (ph <= PERFECT[1]) return 1;                              // 完美：彈簧彎到底
    if (ph < LOST) return 0.95 - (ph - PERFECT[1]) / (LOST - PERFECT[1]) * 0.25;   // 太慢：步頻變低
    return 0.6;
  }
  const quality = (ph) => (ph < PERFECT[0] ? 'early' : ph <= PERFECT[1] ? 'perfect' : 'late');
  /** 脊椎彈簧彎了多少（0 伸直、1 彎到底）。 */
  const spineLoad = (ph) => clamp((ph - 0.2) / (PERFECT[0] - 0.2), 0, 1);
  /** 在半徑 R、抓地力 A（g 倍數）的彎，最快能跑多快；tail：有沒有甩尾。 */
  function vLimit(R, A, tail = true) {
    const vg = Math.sqrt(A * G * R);
    return tail ? vg : Math.min(vg, OMEGA0 * R);
  }
  /** 衝刺力每秒用掉多少。 */
  const drain = (v, push, k = 1) => (0.6 + 5.2 * Math.pow(clamp(v / VTOP, 0, 1.2), 3) + (push ? 1.2 : 0)) * k;

  // ---------- 路線（瞪羚跑過、獵豹跟著跑的路） ----------
  const DS = 0.5;
  function newPath() { return { x: [0], y: [0], h: [0], k: [0] }; }
  function extend(P, len, k) {
    const n = Math.max(1, Math.round(len / DS));
    for (let i = 0; i < n; i++) {
      const j = P.x.length - 1, h = P.h[j] + k * DS;
      const hm = (P.h[j] + h) / 2;
      P.x.push(P.x[j] + Math.cos(hm) * DS); P.y.push(P.y[j] - Math.sin(hm) * DS); P.h.push(h); P.k.push(k);
    }
  }
  function truncate(P, s) { const n = Math.max(1, Math.floor(s / DS) + 1); P.x.length = P.y.length = P.h.length = P.k.length = Math.min(P.x.length, n); }
  const plen = (P) => (P.x.length - 1) * DS;
  /** 路線上 s 的位置、方向、彎度；d：往左邊（行進方向的左手）偏多少公尺。螢幕座標 y 往下。 */
  function at(P, s, d = 0) {
    const f = clamp(s / DS, 0, P.x.length - 1.001), i = Math.floor(f), u = f - i;
    const x = P.x[i] + (P.x[i + 1] - P.x[i]) * u, y = P.y[i] + (P.y[i + 1] - P.y[i]) * u, h = P.h[i] + (P.h[i + 1] - P.h[i]) * u;
    return { x: x - Math.sin(h) * d, y: y - Math.cos(h) * d, h, k: P.k[Math.min(P.k.length - 1, i + 1)] };
  }

  // ---------- 關卡 ----------
  // jinks：瞪羚急轉彎（R 半徑 m、ang 角度°，正的往左轉）；ground：[起點, 終點, 地面]（沿著路線的距離）；stam：衝刺力用得多快
  const LEVELS = [
    { id: 'first', gap: 42, vg: 18, jinks: [{ R: 70, ang: 30, trig: 40 }], ground: [], stam: 1, star3: 'rhythm' },
    { id: 'brake', gap: 28, vg: 18, jinks: [{ R: 16, ang: 80 }, { R: 18, ang: -90 }], ground: [], stam: 1, star3: 'noskid' },
    { id: 'tail', gap: 28, vg: 18, jinks: [{ R: 7, ang: 100 }, { R: 8, ang: -110 }, { R: 7, ang: 95 }], ground: [], stam: 1, star3: 'tail' },
    { id: 'ground', gap: 28, vg: 18, jinks: [{ R: 14, ang: 85, trig: 30 }, { R: 13, ang: -90, trig: 30 }, { R: 15, ang: 80, trig: 30 }],
      ground: [[50, 125, 'mud'], [170, 260, 'rock'], [300, 380, 'sand']], stam: 1, star3: 'noskid' },
    { id: 'botswana', gap: 32, vg: 19, jinks: [{ R: 16, ang: 70, trig: 30 }, { R: 8, ang: -105, trig: 26 }, { R: 12, ang: 90, trig: 30 }, { R: 7, ang: -100, trig: 26 }],
      ground: [[60, 140, 'sand'], [200, 270, 'mud'], [330, 400, 'rock']], stam: 1.12, star3: 'time', par: 26 },
  ];
  const level = (i) => LEVELS[clamp(i, 0, LEVELS.length - 1)];
  function groundAt(Lv, s) { for (const g of Lv.ground) if (s >= g[0] && s < g[1]) return g[2]; return 'grass'; }

  function start(lv) {
    const Lv = level(lv), P = newPath();
    extend(P, Lv.gap + 220, 0);
    return {
      lv, t: 0, P, s: 0, v: 0, d: 0, dd: 0, ph: 0.9, eff: 0, push: false, started: false, strides: 0, perfect: 0, last: null, lastT: -9,
      stam: 100, brake: false, tailT: 99, tailCd: 0, tailBudget: 0, yaw: 0, skid: false, skidT: 0, yawLim: false, slip: false,
      maxV: 0, arcs: [], g: { s: Lv.gap, v: 0, run: false, next: 0, arc: null, lastEnd: -9 }, res: null, why: null, ev: [], trace: [], traceT: 0,
    };
  }
  /** 現在獵豹所在的彎（arcs 裡），或 null。 */
  const arcAt = (st, s) => st.arcs.find((a) => s >= a.s0 && s < a.s1) || null;
  /** 前面最近、還沒跑完的彎。 */
  const nextArc = (st) => st.arcs.find((a) => st.s < a.s1) || null;
  /** 某個彎的速限（獵豹，這個彎的地面）。 */
  function arcLimit(st, a, tail = true) { return vLimit(a.R, arcGrip(level(st.lv), a.s0, a.s1), tail); }
  /** 一段路上最滑的地面的抓地力。 */
  function arcGrip(Lv, s0, s1, gaz = false) { let m = 9; for (let x = s0; x <= s1 + 0.01; x += 1) { const t = groundAt(Lv, x); m = Math.min(m, gaz ? GAZ_GRIP[t] : grip(t)); } return m; }

  function planJink(st, Lv) {
    const g = st.g, J = Lv.jinks[g.next], ang = J.ang * Math.PI / 180, len = J.R * Math.abs(ang);
    const A = arcGrip(Lv, g.s + 10, g.s + 30 + len, true);
    const vj = Math.min(Lv.vg, 0.97 * Math.sqrt(A * G * J.R), GAZ_OMEGA * J.R);
    const lead = Math.max(6, (g.v * g.v - vj * vj) / (2 * GAZ_DEC)) + 5;
    const s0 = g.s + lead;
    truncate(st.P, s0); extend(st.P, len, Math.sign(ang) / J.R); extend(st.P, 400, 0);
    const arc = { s0, s1: s0 + len, R: J.R, dir: Math.sign(ang), vj, tight: J.R <= TIGHT_R, idx: g.next, tail: false, skid: false };
    st.arcs.push(arc); g.arc = arc; g.next++;
    st.ev.push('jink');
  }

  /** 走一小步。inp：{ tap（按了一下「跑」）, brake（按住煞車）, tail（按了一下甩尾） }。 */
  function step(st, inp, dt) {
    const Lv = level(st.lv);
    st.ev = [];
    if (st.res) return st;
    st.t += dt;
    const ground = groundAt(Lv, st.s), A = grip(ground) * G;
    // --- 節奏（脊椎彈簧） ---
    st.brake = !!inp.brake && st.started;
    if (inp.tap && !st.brake) {
      const first = !st.started;
      if (first) { st.started = true; st.ev.push('go'); }
      const q = first ? 'perfect' : quality(st.ph);
      st.eff = first ? 1 : effOf(st.ph); st.strides++; if (q === 'perfect') st.perfect++;
      st.last = q; st.lastT = st.t; st.ph = 0; st.ev.push(`stride-${q}`);
    }
    if (st.started) {
      if (st.brake) st.ph = Math.min(st.ph, 0.9);
      else { const was = st.ph; st.ph += dt / CYCLE; if (was < LOST && st.ph >= LOST) st.ev.push('lost'); }
    }
    // --- 前後方向：推地、滑行、煞車 ---
    const vt = VTOP * (SOFT[ground] || 1) * st.eff * (st.stam < 20 ? 0.6 + 0.4 * st.stam / 20 : 1);
    st.push = false; st.slip = false;
    if (st.brake) {
      st.v = Math.max(0, st.v - Math.min(BRAKE, A * 0.95) * dt);
    } else if (st.started && st.ph < STANCE && st.v < vt) {
      const want = THRUST * clamp((vt - st.v) / 4, 0, 1), can = A;
      if (want > can && can < THRUST * 0.6) st.slip = true;
      st.v = Math.min(vt, st.v + Math.min(want, can) * dt); st.push = true;
    } else if (st.started) {
      st.v = Math.max(0, st.v - (st.ph >= LOST ? LOST_COAST : COAST) * dt);
    }
    // --- 轉彎（向心力 v²/R 和抓地力） ---
    const here = at(st.P, st.s), k = here.k, aD = st.v * st.v * Math.abs(k);
    const arc = arcAt(st, st.s);
    st.tailT += dt; st.tailCd = Math.max(0, st.tailCd - dt);
    if (inp.tail && st.tailCd <= 0 && st.started) {
      st.tailT = 0; st.tailCd = TAIL_T + TAIL_CD; st.tailBudget = TAIL_BUDGET; st.ev.push('tail');
      const na = nextArc(st); if (na && na.tight && st.s > na.s0 - 2.5 * Math.max(4, st.v) * 0.25 - 3) na.tailEarly = st.s < na.s0 - 8;
    }
    const tailOn = st.tailT < TAIL_T && st.tailBudget > 0;
    // 身體每秒能轉多少：腳轉 OMEGA0，加上尾巴剩下的
    const yawNeed = st.v * Math.abs(k);
    let omega = OMEGA0;
    if (yawNeed > OMEGA0 && tailOn) { const extra = Math.min(yawNeed - OMEGA0, st.tailBudget / dt); omega += extra; st.tailBudget -= extra * dt; if (arc) arc.tail = true; }
    const Aeff = Math.min(A, omega * st.v);
    const out = -Math.sign(k);   // 往彎的外側
    const wasSkid = st.skid;
    st.skid = false; st.yawLim = false;
    let accLat;
    if (aD > A * TUMBLE && st.v > 4) { st.res = 'tumble'; st.ev.push('tumble'); return st; }
    if (aD > Aeff + 1e-9) {
      accLat = out * (aD - Aeff);
      if (aD > A) { st.skid = true; st.skidT += dt; st.v = Math.max(0, st.v - (aD - A) * 0.35 * dt); if (arc) arc.skid = true; }
      else st.yawLim = true;
    } else {
      const spare = Math.min(Aeff - aD, 8);
      accLat = clamp(-4 * st.d - 3.5 * st.dd, -spare, spare);
    }
    if (st.skid && !wasSkid) st.ev.push('skid');
    st.dd += accLat * dt; st.d += st.dd * dt;
    if (Math.abs(st.d) > WIDE) { st.res = 'wide'; st.ev.push('wide'); return st; }
    // 身體朝向（畫圖用）：甩尾時身體先往彎的內側轉
    const yawT = tailOn && arc ? -out * 0.5 : 0;
    st.yaw += (yawT - st.yaw) * Math.min(1, dt * 8);
    const along = Math.sqrt(Math.max(0, st.v * st.v - st.dd * st.dd));
    st.s += along / Math.max(0.3, 1 - k * st.d) * dt;
    st.maxV = Math.max(st.maxV, st.v);
    // --- 衝刺力 ---
    if (st.started) {
      st.stam -= drain(st.v, st.push, Lv.stam) * dt;
      if (st.stam <= 0) { st.stam = 0; st.res = 'tired'; st.ev.push('tired'); return st; }
    }
    // --- 瞪羚 ---
    const g = st.g;
    if (st.started && !g.run && st.t > 0) { g.wait = (g.wait || 0) + dt; if (g.wait > 0.35) { g.run = true; st.ev.push('bolt'); } }
    if (g.run) {
      const gap = g.s - st.s;
      if (!g.arc && g.next < Lv.jinks.length && gap < (Lv.jinks[g.next].trig || 22) && st.t - g.lastEnd > 0.6) planJink(st, Lv);
      let gt = Lv.vg * (SOFT[groundAt(Lv, g.s)] || 1);
      if (g.arc) {
        if (g.s < g.arc.s0) gt = Math.min(gt, Math.sqrt(g.arc.vj * g.arc.vj + 2 * GAZ_DEC * (g.arc.s0 - g.s)));
        else if (g.s < g.arc.s1) gt = g.arc.vj;
        else { g.arc = null; g.lastEnd = st.t; }
      }
      const gacc = Math.min(GAZ_ACC, (GAZ_GRIP[groundAt(Lv, g.s)] || 1.1) * G * 0.5);
      g.v = g.v < gt ? Math.min(gt, g.v + gacc * dt) : Math.max(gt, g.v - GAZ_DEC * dt);
      g.s += g.v * dt;
      if (plen(st.P) < g.s + 160) extend(st.P, 200, 0);
    }
    // --- 結果 ---
    const gap = g.s - st.s;
    if (st.started && gap <= CATCH && Math.abs(st.d) < 2.5) { st.res = 'done'; st.ev.push('catch'); }
    else if (gap > ESC) { st.res = 'escape'; st.ev.push('escape'); }
    st.traceT += dt; if (st.traceT >= 0.1 && st.started) { st.traceT = 0; st.trace.push(st.v); }
    return st;
  }

  /** 隊長示範／自動過關：照節奏按、看到彎就先煞車、急轉彎甩尾。 */
  function autopilot(st) {
    const Lv = level(st.lv), inp = { tap: false, brake: false, tail: false };
    if (!st.started) { inp.tap = true; return inp; }
    let need = false, inArcSlow = false;
    for (const a of st.arcs) {
      if (st.s >= a.s1) continue;
      const lim = arcLimit(st, a) * 0.95;
      let gmin = 9; for (let x = st.s; x <= Math.max(st.s, a.s0); x += 2) gmin = Math.min(gmin, grip(groundAt(Lv, x)));
      const brakeA = Math.min(BRAKE, gmin * G * 0.95);
      if (st.s >= a.s0) { if (st.v > lim) need = true; if (st.v > lim * 0.97) inArcSlow = true; continue; }
      const dist = a.s0 - st.s, stop = (st.v * st.v - lim * lim) / (2 * brakeA) + st.v * 0.12;
      if (st.v > lim && dist <= stop) need = true;
      if (st.v > lim * 0.98 && dist < stop + st.v * 0.6) inArcSlow = true;
      if (a.tight && !a.tail && st.tailCd <= 0 && dist < 2) inp.tail = true;
    }
    const cur = arcAt(st, st.s); if (cur && cur.tight && !cur.tail && st.tailCd <= 0) inp.tail = true;
    inp.brake = need;
    if (!need && !inArcSlow && st.ph >= 0.86) inp.tap = true;
    return inp;
  }

  /** 星星：抓到 1 顆；衝刺力剩 30 以上 1 顆；關卡的特別任務 1 顆。 */
  function stars(st) {
    if (st.res !== 'done') return 0;
    const Lv = level(st.lv);
    let n = 1;
    if (st.stam >= 30) n++;
    const k = Lv.star3;
    if (k === 'rhythm' && st.strides > 0 && st.perfect / st.strides >= 0.6) n++;
    else if (k === 'noskid' && st.skidT < 0.15) n++;
    else if (k === 'tail') { const t = st.arcs.filter((a) => a.tight); if (t.length && t.every((a) => a.tail)) n++; }
    else if (k === 'time' && st.t <= (Lv.par || 26)) n++;
    return n;
  }

  // ---------- 研究站 ----------
  // 爪子和彎道：半徑 12 m 的彎（舊實驗「獵豹的釘鞋」「獵豹急轉彎」）
  const TURN_R = 12;
  const TURN_SPEEDS = [6, 9, 12, 15];
  const LAB_GROUNDS = ['grass', 'rock', 'mud'];
  function turnTest(type, v, claws = true) {
    const A = grip(type, claws) * G, need = v * v / TURN_R;
    return { A, need, ok: need <= A + 1e-9, ratio: need / A };
  }
  /** 這種地面（有爪子）轉得過去的最快速度。 */
  const bestSpeed = (type) => Math.max(...TURN_SPEEDS.filter((v) => turnTest(type, v).ok));
  // 空中轉身：尾巴相對身體擺 q，身體反向轉 −0.35 q（示意，取自舊實驗「尾巴反向旋轉」的角動量守恆）
  const SPIN_K = 0.35, TAIL_MAX = 100;
  const SPIN_TARGETS = [-25, 30, -35];
  const bodyTurn = (q) => -SPIN_K * q;
  // 彈簧脊椎：同樣的腿，背會彎的步幅比硬背長（示意）
  const SPINE = { flex: 1.35, stiff: 1 };
  // 遊隼俯衝：dv/dt = g − g (v/vt)²；收翅（水滴形）vt 100 m/s、張開翅膀 25 m/s（示意）
  const FALCON = { H0: 1000, PIGEON: 150, VT_TUCK: 100, VT_OPEN: 25, NEED: 250 / 3.6, CHOKE: 200 / 3.6 };
  function falconStep(f, tuck, dt) {
    const vt = tuck ? FALCON.VT_TUCK : FALCON.VT_OPEN;
    f.v = Math.max(0, f.v + (G - G * (f.v / vt) * Math.abs(f.v / vt)) * dt);
    f.h -= f.v * dt; return f;
  }
  // 旗魚：推力 − 阻力；豎起背鰭阻力大（示意）
  const SAIL = { thrust: 9, cdUp: 0.16, cdDown: 0.1, dist: 60, time: 8 };
  function sailStep(f, push, sailUp, dt) {
    const c = sailUp ? SAIL.cdUp : SAIL.cdDown;
    f.v = Math.max(0, f.v + ((push ? SAIL.thrust : 0) - c * f.v * f.v - 0.4) * dt);
    f.x += f.v * dt; return f;
  }
  const sailTop = (sailUp) => Math.sqrt((SAIL.thrust - 0.4) / (sailUp ? SAIL.cdUp : SAIL.cdDown));
  // 形狀的阻力係數（教科書常見的大約值）和水比空氣重的倍數
  const SHAPES = [{ id: 'brick', cd: 1.05 }, { id: 'ball', cd: 0.47 }, { id: 'drop', cd: 0.04 }];
  const WATER_AIR = 800;
  const MATCH = [{ id: 'claw', ans: 'cheetah' }, { id: 'fold', ans: 'sailfish' }, { id: 'tuck', ans: 'falcon' }];

  // ---------- 收集卡 ----------
  const RECORDS = [{ id: 'gallop' }, { id: 'brakes' }, { id: 'rudder' }, { id: 'cleats' }, { id: 'collar' }, { id: 'oops' },
    { id: 'grip' }, { id: 'spin' }, { id: 'spine' }, { id: 'falcon' }, { id: 'sail' }, { id: 'drag' }];

  const api = { G, VTOP, CYCLE, THRUST, STANCE, COAST, LOST, BRAKE, OMEGA0, TAIL_BUDGET, TAIL_T, TAIL_CD, TIGHT_R, TUMBLE, WIDE, CATCH, ESC, PERFECT,
    GROUND, SOFT, GAZ_GRIP, grip, effOf, quality, spineLoad, vLimit, drain, DS, newPath, extend, truncate, plen, at, LEVELS, level, groundAt, start, step, arcAt, nextArc, arcLimit,
    autopilot, stars, arcGrip, TURN_R, TURN_SPEEDS, LAB_GROUNDS, turnTest, bestSpeed, SPIN_K, TAIL_MAX, SPIN_TARGETS, bodyTurn, SPINE, FALCON, falconStep, SAIL, sailStep, sailTop,
    SHAPES, WATER_AIR, MATCH, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ClawModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
