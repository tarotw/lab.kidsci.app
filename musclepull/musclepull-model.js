'use strict';
// 肌肉只會拉的規則和數字：二頭肌／三頭肌拉手臂（送果汁、放雞蛋），阿基里斯腱像彈弓一樣讓跳躍省力（彈簧腿），
// 再拉臉上的肌肉做表情（表情大師）。純函式，可以用 node 測，畫面在 musclepull.js。
// 單位是遊戲的設定：角度用弧度、時間用秒，高度是「遊戲格」，體力是「格」，不是真的生理數字。
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 手臂：一對肌肉拉一根前臂 ----------
  // a：前臂和「垂直往下」的夾角（0 是手垂下、π/2 是平舉、越大越靠近嘴巴）。w：角速度。
  const ARM = {
    L: 170,        // 前臂長（畫面格）
    G: 4.2,        // 重力讓手臂往下的力量
    PULL: 7.5,       // 一條肌肉拉的力量（比重力大，所以拉得動）
    DAMP: 0.6,     // 關節和空氣的一點點阻力
    LOCK: 7,       // 兩條一起拉：關節變硬，晃動很快停下來（共同收縮）
    TABLE: 0.72,   // 手放在桌上的角度
    MOUTH: 2.55,   // 嘴巴的位置
    ZONE: 0.2,     // 離嘴巴多近算「到了」
    STILL: 0.6,    // 多慢算「停穩」
    HOLD: 1.0,     // 在嘴邊停穩多久就喝到
    A_MAX: 3.0,    // 再上去就撞到臉
    W0: 2.6,       // 肌肉縮短最快的速度（越接近，力量越小）
    ECC: 1.5,      // 被拉長時最多可以出到 1.5 倍的力
    FACE_V: 0.9,   // 用比這個快的速度撞上去，就潑到臉上
    SET_V: 1.4,    // 放到桌上的速度要比這個慢（果汁不會晃出來、蛋不會破）
    SL_K: 38, SL_C: 7, SL_GAIN: 0.09,  SPILL: 1.6, // 杯子裡的果汁晃動（像彈簧）；晃超過杯緣就灑
    JUICE_MIN: 0.55, // 灑到剩下不到這麼多，就失敗
  };
  // ---------- 腿：小腿肌肉＋阿基里斯腱 ----------
  const LEG = {
    g: 1000,        // 重力（遊戲格／秒²）
    STANCE: 0.22,   // 腳踩在地上、腱被拉長的時間（按對了，這時候彈起來）
    STANCE_MAX: 0.34, // 一直沒出力，腳跟就沉下去、軟掉
    EARLY: 0.16,    // 落地前多久按也算「準備好了」
    LATE: 0.11,     // 落地後多久內按算「剛好」
    PUSH: 40,       // 站著用力跳（只有肌肉）能跳多高
    KEEP: 0.88,     // 彈弓：腱把落下來的能量存起來，大部分還回去
    ADD: 16,        // 再加上肌肉的一點點力
    H_MAX: 112,
    LATE_KEEP: 0.85, LATE_ADD: 4,  // 太晚：腱已經鬆掉，只靠肌肉推
    NONE_KEEP: 0.45,              // 沒出力：腳軟掉，能量變成「咚」的一聲
    STAND: 14,      // 比這個低就停下來，要重新用力跳
    COST_GOOD: 1, COST_LATE: 3, COST_PUSH: 3, COST_TAP: 0.3,
    D: 120,         // 跨欄關：每跳一下往前一格
  };
  const COURSE = [0, 0, 45, 0, 52, 0, 0, 62, 0, 0, 50, 0, 68, 0, 0, 74, 0, 0, 58, 0, 80, 0, 0, 86, 0, 0];
  const LEVELS = [
    { id: 'cup', kind: 'arm', a0: ARM.TABLE, time: 20, stamina: 12 },
    { id: 'egg', kind: 'arm', a0: 2.45, time: 16, stamina: 10 },
    { id: 'spring', kind: 'leg', goals: [50, 75, 95], time: 18, stamina: 20 },
    { id: 'hurdle', kind: 'leg', course: COURSE, time: 60, stamina: 38 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 肌肉拉的力量和速度有關：縮得越快、力量越小；一邊被拉長一邊出力（像放下東西時）反而比較大。v：這條肌肉縮短的速度。 */
  const pull = (v) => (v >= 0 ? ARM.PULL * Math.max(0, 1 - v / ARM.W0) : ARM.PULL * Math.min(ARM.ECC, 1 - v * 0.5));
  function armStart(i) {
    const l = level(i);
    return { a: l.a0, w: 0, al: 0, t: 0, E: l.stamina, juice: 1, sl: 0, sv: 0, hold: 0, bi: false, tri: false, res: null, land: 0, maxSl: 0 };
  }
  /** 手臂往前算 dt 秒。inp：bi（二頭肌拉）、tri（三頭肌拉）。回傳新的狀態（不改舊的）。 */
  function armStep(s, inp, dt, lv) {
    if (s.res) return s;
    const n = { ...s, t: s.t + dt };
    const tired = s.E <= 0;
    const bi = !!inp.bi && !tired, tri = !!inp.tri && !tired;
    n.bi = bi; n.tri = tri;
    let al;
    if (bi && tri) { al = -ARM.LOCK * s.w; n.E = s.E - 1.5 * dt; }       // 兩條一起：變硬、停住（比較花力氣）
    else { al = (bi ? pull(s.w) : 0) - (tri ? pull(-s.w) : 0) - ARM.G * Math.sin(s.a) - ARM.DAMP * s.w; n.E = s.E - ((bi ? 1 : 0) + (tri ? 1 : 0)) * dt; }
    n.al = al;
    n.w = s.w + al * dt;
    n.a = s.a + n.w * dt;
    // 果汁：手的加速度讓果汁往反方向晃
    if (lv.id === 'cup') {
      n.sv = s.sv + (-ARM.SL_K * s.sl - ARM.SL_C * s.sv - ARM.SL_GAIN * ARM.SL_K * al) * dt;
      n.sl = s.sl + n.sv * dt;
    }
    // 碰到桌子
    if (n.a < ARM.TABLE) {
      const v = -n.w;
      if (lv.id === 'egg') { n.a = ARM.TABLE; n.w = 0; n.land = v; n.res = v > ARM.SET_V ? 'crack' : 'ok'; return n; }
      if (v > ARM.SET_V) n.sv += v * 2.6;   // 碰太大力，果汁跳起來
      n.a = ARM.TABLE; n.w = 0;
    }
    // 撞到臉
    if (n.a > ARM.A_MAX) {
      if (n.w > ARM.FACE_V) { n.res = 'face'; n.a = ARM.A_MAX; return n; }
      if (lv.id === 'cup') n.sv -= n.w * 2.5;
      n.a = ARM.A_MAX; n.w = 0;
    }
    if (lv.id === 'cup') {
      const over = Math.abs(n.sl) - 1;
      n.maxSl = Math.max(s.maxSl, Math.abs(n.sl));
      if (over > 0) n.juice = Math.max(0, s.juice - ARM.SPILL * over * dt);
      if (n.juice < ARM.JUICE_MIN) { n.res = 'spill'; return n; }
      const there = Math.abs(n.a - ARM.MOUTH) < ARM.ZONE && Math.abs(n.w) < ARM.STILL;
      n.hold = there ? s.hold + dt : 0;
      if (n.hold >= ARM.HOLD) { n.res = 'ok'; return n; }
    }
    if (n.E <= 0) { n.E = 0; n.res = 'tired'; return n; }
    if (n.t >= lv.time) { n.res = 'time'; return n; }
    return n;
  }
  const armReady = (s) => Math.abs(s.a - ARM.MOUTH) < ARM.ZONE && Math.abs(s.w) < ARM.STILL;
  /** 隊長示範（手臂）：離目標越近越慢；快到了就兩條一起拉、停穩。 */
  function armAuto(s, lv) {
    if (lv.id === 'cup') {
      const d = ARM.MOUTH - s.a;
      if (Math.abs(d) < 0.12 && Math.abs(s.w) < 0.9) return { bi: true, tri: true };
      const want = clamp(d * 2.2, -1.3, 1.3);
      if (s.w < want - 0.15) return { bi: true, tri: false };
      if (s.w > want + 0.15) return { bi: false, tri: true };
      return { bi: s.w < want, tri: false };
    }
    // 放雞蛋：往下的速度維持慢慢的，只用二頭肌「踩煞車」
    const d = s.a - ARM.TABLE, want = -clamp(0.35 + d * 0.9, 0.35, 1.2);
    return { bi: s.w < want, tri: false };
  }

  // ---------- 彈簧腿 ----------
  function legStart(i) {
    const l = level(i);
    return { phase: 'stand', y: 0, vy: 0, apex: 0, t: 0, ts: 0, E: l.stamina, tap: -9, decided: null, q: null, hops: 0, tile: 0, x: 0, x0: 0, got: [], res: null, good: 0, streak: 0, best: 0, tapsAir: 0 };
  }
  function launch(n, h, q) {
    n.phase = 'air'; n.apex = h; n.vy = Math.sqrt(2 * LEG.g * h); n.ts = 0; n.q = q; n.hops++; n.x0 = n.x; n.decided = null;
    n.flight = 2 * n.vy / LEG.g;
    if (q === 'good') { n.good++; n.streak++; n.best = Math.max(n.best, n.streak); } else n.streak = 0;
  }
  /** 按一下「小腿出力」。 */
  function legTap(s, lv) {
    if (s.res) return s;
    const n = { ...s, got: s.got.slice() };
    if (n.phase === 'stand') { n.E -= LEG.COST_PUSH; launch(n, LEG.PUSH, 'push'); return n; }
    if (n.phase === 'air') { n.tap = n.t; n.E -= LEG.COST_TAP; n.tapsAir++; return n; }
    if (n.phase === 'stance' && !n.decided) {
      if (n.ts <= LEG.LATE) { n.decided = 'good'; n.E -= LEG.COST_GOOD; }
      else { n.E -= LEG.COST_LATE; launch(n, Math.min(LEG.H_MAX, n.apexIn * LEG.LATE_KEEP + LEG.LATE_ADD), 'late'); }
    }
    return n;
  }
  function legStep(s, dt, lv) {
    if (s.res) return s;
    const n = { ...s, t: s.t + dt, ts: s.ts + dt };
    if (n.phase === 'air') {
      n.vy = s.vy - LEG.g * dt;
      n.y = s.y + n.vy * dt;
      if (lv.course) {
        n.x = n.x0 + LEG.D * clamp(n.ts / n.flight, 0, 1);
        const mid = n.x0 + LEG.D / 2, hh = lv.course[n.tile + 1] || 0;
        if (s.x < mid && n.x >= mid && hh > 0 && n.apex < hh) { n.res = 'trip'; n.hurdle = n.tile + 1; return n; }
      }
      if (lv.goals) for (let k = 0; k < lv.goals.length; k++) if (!n.got.includes(k) && n.vy <= 0 && s.vy > 0 && n.apex >= lv.goals[k]) n.got = [...n.got, k];
      if (n.y <= 0) {
        n.y = 0; n.phase = 'stance'; n.ts = 0; n.apexIn = n.apex; n.decided = null;
        if (lv.course) { n.tile = s.tile + 1; n.x = n.tile * LEG.D; n.x0 = n.x; }
        // 落地前不久按過＝小腿已經繃緊，腱被拉長存能量
        if (n.t - n.tap <= LEG.EARLY) { n.decided = 'good'; n.E += LEG.COST_TAP - LEG.COST_GOOD; n.tap = -9; }
        if (lv.course && n.tile >= lv.course.length - 1) { n.res = 'ok'; return n; }
      }
    } else if (n.phase === 'stance') {
      if (n.ts >= LEG.STANCE && n.decided === 'good') launch(n, Math.min(LEG.H_MAX, n.apexIn * LEG.KEEP + LEG.ADD), 'good');
      else if (n.ts >= LEG.STANCE_MAX) {
        {
          const h = n.apexIn * LEG.NONE_KEEP;
          if (h < LEG.STAND) { n.phase = 'stand'; n.ts = 0; n.q = 'none'; n.streak = 0; }
          else launch(n, h, 'none');
        }
      }
    }
    if (lv.goals && n.got.length >= lv.goals.length && n.phase !== 'air') { n.res = 'ok'; return n; }
    if (n.E <= 0) { n.E = 0; n.res = 'tired'; return n; }
    if (n.t >= lv.time) { n.res = 'time'; return n; }
    return n;
  }
  /** 下一次落地還要多久（給畫面上的提示圈和示範用）。 */
  const toLand = (s) => (s.phase === 'air' ? (s.vy + Math.sqrt(Math.max(0, s.vy * s.vy + 2 * LEG.g * s.y))) / LEG.g : Infinity);

  /** 從頭到尾跑一次。policy(s, lv, api) 回傳 {bi, tri}（手臂）或 true＝這一刻按一下（腿）。 */
  function simulate(i, policy, dt = 1 / 120) {
    const lv = level(i);
    if (lv.kind === 'arm') {
      let s = armStart(i);
      for (let k = 0; k < 120 * 120 && !s.res; k++) s = armStep(s, policy(s, lv), dt, lv);
      return { result: s.res || 'timeout', s };
    }
    let s = legStart(i);
    for (let k = 0; k < 120 * 120 && !s.res; k++) { if (policy(s, lv)) s = legTap(s, lv); s = legStep(s, dt, lv); }
    return { result: s.res || 'timeout', s };
  }
  /** 星星：做得越省力、越穩，星星越多（遊戲的設定）。 */
  function stars(lv, s) {
    if (s.res !== 'ok') return 0;
    if (lv.id === 'cup') return s.juice >= 0.95 ? 3 : s.juice >= 0.8 ? 2 : 1;
    if (lv.id === 'egg') return s.land <= 0.45 ? 3 : s.land <= 0.75 ? 2 : 1;
    const f = s.E / lv.stamina, k = lv.id === 'spring' ? 0.4 : 0.25;
    return f >= k ? 3 : f >= k / 2 ? 2 : 1;
  }

  // ---------- 表情大師 ----------
  // 每條肌肉：拉起來時臉會怎麼變（畫面在 musclepull.js）。
  const FACE_MUSCLES = ['front', 'corr', 'eye', 'zygo', 'lips', 'jaw'];
  const DOG_MUSCLES = ['laom', 'ears', 'pant'];
  /** 看臉上哪些肌肉在拉，判斷這是什麼表情。m：{front, corr, eye, zygo, lips, jaw} 0～1。 */
  function readFace(m) {
    const on = (k) => (m[k] || 0) >= 0.5;
    const f = on('front'), c = on('corr'), o = on('eye'), z = on('zygo'), p = on('lips'), j = on('jaw');
    if (z && o && !c && !p) return 'real';
    if (z && !o && !c && !p) return 'polite';
    if (f && j && !c && !z && !p) return 'surprise';
    if (c && p && !z && !f && !j) return 'angry';
    if (c && f) return 'worried';
    if (z && (c || p)) return 'sly';
    if (j && !f && !z) return 'yawn';
    if (o && !z) return 'sleepy';
    if (f && !j) return 'puzzled';
    if (p && !c) return 'kiss';
    if (c) return 'grumpy';
    if (!f && !c && !o && !z && !p && !j) return 'blank';
    return 'silly';
  }
  const ORDERS = [
    { id: 'party', want: 'real', time: 20 },
    { id: 'idphoto', want: 'polite', time: 20 },
    { id: 'dino', want: 'surprise', time: 18 },
    { id: 'pudding', want: 'angry', time: 18 },
  ];
  const FILMS = 3;
  function orderStars(left, time, misses) { return misses === 0 && left >= time * 0.45 ? 3 : misses <= 1 ? 2 : 1; }
  // 狗狗眼：路人看著狗狗的時候抬起眉毛內側，愛心才會增加（科學家發現：狗狗在有人看著牠時，比較常做這個動作）
  const DOG = { time: 16, need: 100, gain: 34, decay: 2, brow: 5 };   // brow：眉毛最多抬幾秒（遊戲的設定）
  /** 路人什麼時候看過來（秒）：[開始, 結束]。 */
  const LOOKS = [[1.5, 3.6], [5.2, 7.0], [8.6, 10.2], [11.6, 13.0], [14.0, 15.4]];
  const looking = (t) => LOOKS.some(([a, b]) => t >= a && t <= b);
  const dogStart = () => ({ t: 0, love: 0, power: DOG.brow, up: false, res: null, waste: 0 });
  /** 狗狗眼：brow＝這一刻有沒有抬眉毛。路人看著時抬才有用；眉毛力氣用完就抬不起來。 */
  function dogStep(d, brow, dt) {
    if (d.res) return d;
    const n = { ...d, t: d.t + dt };
    const up = !!brow && d.power > 0, look = looking(n.t);
    n.up = up;
    if (up) n.power = Math.max(0, d.power - dt);
    if (up && look) n.love = Math.min(DOG.need, d.love + DOG.gain * dt);
    else { n.love = Math.max(0, d.love - DOG.decay * dt); if (up) n.waste = d.waste + dt; }
    if (n.love >= DOG.need) n.res = 'ok';
    else if (n.power <= 0) n.res = 'tired';
    else if (n.t >= DOG.time) n.res = 'time';
    return n;
  }
  /** 示範：路人看過來才抬眉毛。 */
  const dogAuto = (d) => looking(d.t + 0.05);
  // 換你當偵探：三張臉，哪一張是真心的笑？
  const QUIZ = [
    { faces: [{ zygo: 1 }, { zygo: 1, eye: 1 }, { eye: 1 }], ok: 1 },
    { faces: [{ zygo: 1, eye: 1, jaw: 1 }, { zygo: 1, jaw: 0.4 }, { front: 1, jaw: 1 }], ok: 0 },
    { faces: [{ zygo: 1, lips: 1 }, { zygo: 0.9 }, { zygo: 0.9, eye: 1 }], ok: 2 },
  ];

  // ---------- 收集卡 ----------
  const CARDS = ['pull', 'pair', 'brake', 'spring', 'step', 'smile', 'puppy', 'stapes'];

  const api = { pull, ARM, LEG, COURSE, LEVELS, level, armStart, armStep, armReady, armAuto, legStart, legTap, legStep, toLand, simulate, stars, FACE_MUSCLES, DOG_MUSCLES, readFace, ORDERS, FILMS, orderStars, DOG, LOOKS, looking, dogStart, dogStep, dogAuto, QUIZ, CARDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MusclepullModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
