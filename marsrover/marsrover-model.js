'use strict';
// 遙控毅力號的規則和數字：訊號延遲、地圖、指令怎麼執行（遙控毅力號），火星的聲音和夕陽（在火星上喊喊看）。純函式，畫面在 marsrover.js。
(function (root) {
  // ---------- 遙控毅力號 ----------
  const SEC_PER_MIN = 1 / 3;          // 遊戲裡 1 秒代表 3 分鐘
  const COLS = 10, ROWS = 7;
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // 0 北（上）、1 東（右）、2 南（下）、3 西（左）
  // 地圖：. 沙地、R 大石頭、C 隕石坑、S 軟沙坑、A 出發點、T 要停的圓圈、X 要看的石頭
  // delay：訊號從地球飛到火星要幾分鐘（NASA：大約 3 到 22 分鐘，看兩顆行星的距離）；marsAngle：畫面上火星在軌道的哪裡
  const LEVELS = [
    {
      id: 'near', delay: 3, marsAngle: 0, dir: 1, target: 'layers',
      map: ['......R...', '...R......', '..........', '.A.....TX.', '..........', '....R.....', '.R........'],
    },
    {
      id: 'mid', delay: 12, marsAngle: 1.75, dir: 1, target: 'pebbles',
      map: ['..........', '.....TX...', '...SSS....', '.A.SSS.R..', '...SSS....', '..R.......', '..........'],
    },
    {
      id: 'far', delay: 22, marsAngle: 2.9, dir: 1, target: 'leopard',
      map: ['..R....TX.', '..R.CC....', '....CC.S..', '.S.....S.R', '.S.RR..S..', '......R...', 'A....SS...'],
    },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  function find(l, ch) { for (let y = 0; y < ROWS; y++) { const x = l.map[y].indexOf(ch); if (x >= 0) return { x, y }; } return null; }
  const start = (l) => ({ ...find(l, 'A'), d: l.dir });
  const goal = (l) => find(l, 'T');
  const rock = (l) => find(l, 'X');
  function cell(l, x, y) { if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return 'edge'; const c = l.map[y][x]; return c === 'A' || c === 'T' ? '.' : c; }
  const BLOCKS = { R: 'rock', X: 'rock', C: 'crater', edge: 'edge' };
  /** 一來一回要等幾秒（遊戲時間）：訊號飛過去，再把照片傳回來。 */
  const roundTripSec = (l) => 2 * l.delay * SEC_PER_MIN;
  const roundTripMin = (l) => 2 * l.delay;

  // 指令：F 前進（n 格）、L 左轉、R 右轉、S 採樣。連續的前進合成一張卡片
  const MAX_CHIPS = 12, MAX_RUN = 9;
  function add(prog, c) {
    const last = prog[prog.length - 1];
    if (c === 'F' && last && last.c === 'F' && last.n < MAX_RUN) return prog.map((p, i) => (i === prog.length - 1 ? { c: 'F', n: p.n + 1 } : p));
    if (prog.length >= MAX_CHIPS) return prog;
    return [...prog, c === 'F' ? { c: 'F', n: 1 } : { c }];
  }
  function undo(prog) {
    const last = prog[prog.length - 1]; if (!last) return prog;
    if (last.c === 'F' && last.n > 1) return prog.map((p, i) => (i === prog.length - 1 ? { c: 'F', n: p.n - 1 } : p));
    return prog.slice(0, -1);
  }
  const expand = (prog) => prog.flatMap((p) => (p.c === 'F' ? Array(p.n).fill('F') : [p.c]));

  /**
   * 照著指令一步一步開。回傳每一步之後的位置和發生的事，以及最後的結果：
   * done 採樣成功、blocked 被擋住停下來、stuck 卡進沙坑、miss 採樣的地方不對、ok 指令做完了。
   */
  function run(l, pos, prog) {
    let { x, y, d } = pos; const steps = [], g = goal(l);
    for (const c of expand(prog)) {
      if (c === 'L' || c === 'R') { d = (d + (c === 'L' ? 3 : 1)) % 4; steps.push({ c, x, y, d }); continue; }
      if (c === 'S') {
        const ok = x === g.x && y === g.y;
        steps.push({ c, x, y, d, ev: ok ? 'sample' : 'miss' });
        if (ok) return { steps, end: { x, y, d }, outcome: 'done' };
        continue;
      }
      const nx = x + DIRS[d][0], ny = y + DIRS[d][1], what = cell(l, nx, ny);
      if (BLOCKS[what]) { steps.push({ c, x, y, d, ev: 'blocked', by: BLOCKS[what], at: { x: nx, y: ny } }); return { steps, end: { x, y, d }, outcome: 'blocked', by: BLOCKS[what] }; }
      x = nx; y = ny;
      if (what === 'S') { steps.push({ c, x, y, d, ev: 'stuck' }); return { steps, end: { x, y, d }, outcome: 'stuck' }; }
      steps.push({ c, x, y, d });
    }
    const missed = steps.some((s) => s.ev === 'miss');
    return { steps, end: { x, y, d }, outcome: missed ? 'miss' : 'ok' };
  }
  /** 星星：只送 1 次 3 顆、2 次 2 顆、更多次 1 顆（遊戲的設定）。 */
  const stars = (sends) => (sends <= 1 ? 3 : sends === 2 ? 2 : 1);
  /** 最少要幾次轉彎＋前進才到得了（檢查每一關都過得了；用格子和方向做寬度優先搜尋）。 */
  function shortest(l) {
    const s = start(l), g = goal(l), key = (p) => `${p.x},${p.y},${p.d}`, seen = new Set([key(s)]);
    let frontier = [s], n = 0;
    while (frontier.length && n < 200) {
      const next = [];
      for (const p of frontier) {
        if (p.x === g.x && p.y === g.y) return n;
        const moves = [{ ...p, d: (p.d + 3) % 4 }, { ...p, d: (p.d + 1) % 4 }];
        const nx = p.x + DIRS[p.d][0], ny = p.y + DIRS[p.d][1], c = cell(l, nx, ny);
        if (!BLOCKS[c] && c !== 'S') moves.push({ x: nx, y: ny, d: p.d });
        for (const m of moves) if (!seen.has(key(m))) { seen.add(key(m)); next.push(m); }
      }
      frontier = next; n++;
    }
    return -1;
  }

  // ---------- 在火星上喊喊看 ----------
  const FIELD = { min: 2, max: 60 };   // 小博可以站多遠（公尺）
  // 聽得到的最遠距離（公尺）。地球上整片場地都聽得到；火星上的數字是遊戲依「高音大約 8 公尺就不見了」設定的
  const SOUNDS = {
    voice: { pitch: 'mid', range: { earth: 65, mars: 12 } },
    whistle: { pitch: 'high', range: { earth: 65, mars: 8 } },
    drum: { pitch: 'low', range: { earth: 65, mars: 25 } },
  };
  const SPEED = { earth: { low: 343, mid: 343, high: 343 }, mars: { low: 240, mid: 245, high: 250 } };   // 公尺／秒
  const LOUD = { earth: 1, mars: 0.35 };   // 同一個聲音在火星上小很多（畫面和音量用）
  const sound = (id) => { const s = SOUNDS[id]; if (!s) throw new RangeError('sound'); return s; };
  const heard = (planet, id, d) => d <= sound(id).range[planet];
  /** 傳到 d 公尺外還剩多大聲（0 到 1）。 */
  function loudness(planet, id, d) {
    const r = sound(id).range[planet];
    if (d > r) return 0;
    return LOUD[planet] * Math.pow(1 - d / (r * 1.08), 0.6);
  }
  const travelSec = (planet, id, d) => d / SPEED[planet][sound(id).pitch];
  /** 火星上，大鼓聽得到、哨子聽不到的距離 */
  const drumOnly = (d) => heard('mars', 'drum', d) && !heard('mars', 'whistle', d);

  // ---------- 夕陽 ----------
  // alt：太陽多高，1 是正中午、0 剛好在地平線、負的是下山了
  const SKY = {
    earth: {
      day: { top: '#3f8fd6', horizon: '#b4dcf4', glow: '#fff6d2', ground: '#7aa65a' },
      sunset: { top: '#3b4a86', horizon: '#ff8a3d', glow: '#ff6a2a', ground: '#4f5d3f' },
      night: { top: '#0a1130', horizon: '#1e2a55', glow: '#1e2a55', ground: '#1d2418' },
    },
    mars: {
      day: { top: '#b98a60', horizon: '#e6bf92', glow: '#f6e2c6', ground: '#b5603a' },
      sunset: { top: '#4a3836', horizon: '#86705f', glow: '#7fb4ea', ground: '#6a3a28' },
      night: { top: '#110c10', horizon: '#271c1f', glow: '#271c1f', ground: '#2a1812' },
    },
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
  const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  function sky(planet, alt) {
    const P = SKY[planet]; let a, b, t;
    if (alt >= 0.05) { a = P.sunset; b = P.day; t = smooth((alt - 0.05) / 0.4); } else { a = P.night; b = P.sunset; t = smooth((alt + 0.2) / 0.25); }
    const out = {}; for (const k of Object.keys(P.day)) out[k] = mixHex(a[k], b[k], t);
    return out;
  }
  const isSunset = (alt) => alt > -0.03 && alt < 0.12;
  /** 夕陽旁邊的天空是什麼顏色：地球紅橙色、火星藍色 */
  const sunsetHue = (planet) => (planet === 'mars' ? 'blue' : 'orange');

  const api = { SEC_PER_MIN, COLS, ROWS, DIRS, LEVELS, level, start, goal, rock, cell, roundTripSec, roundTripMin, MAX_CHIPS, MAX_RUN, add, undo, expand, run, stars, shortest,
    FIELD, SOUNDS, SPEED, LOUD, sound, heard, loudness, travelSec, drumOnly, SKY, sky, isSunset, sunsetHue, mixHex };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MarsroverModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
