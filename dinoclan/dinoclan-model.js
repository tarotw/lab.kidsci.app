'use strict';
// 恐龍家族分隊的規則和數字：每一隻動物住哪一個家族門（看腳、看恥骨、鳥是例外）、四個關卡、分數和星星，
// 還有「大陸漂移」：盤古大陸拉開時的年代、各大陸的位置、什麼時候找得到哪一隻恐龍。純函式，可以用 node 測，畫面在 dinoclan.js。
(function (root) {
  // ---------- 恐龍家族分隊 ----------
  // 三道門：saur 蜥臀目、orni 鳥臀目、not 不是恐龍
  const DOORS = ['saur', 'orni', 'not'];
  // group：該進哪一道門；legs：從前面看腳的樣子（under 直直長在身體正下方、semi 半撐開、sprawl 往兩邊撐開、flipper 鰭、wing 皮膜翅膀）
  // pubis：恥骨的方向（fwd 朝前、back 往後貼著坐骨、reptile 一般爬行動物的骨盆）；bird：鳥（恥骨也往後，可是屬於蜥臀目）
  const ANIMALS = {
    trex: { group: 'saur', legs: 'under', pubis: 'fwd' },
    spino: { group: 'saur', legs: 'under', pubis: 'fwd' },
    brachio: { group: 'saur', legs: 'under', pubis: 'fwd' },
    diplo: { group: 'saur', legs: 'under', pubis: 'fwd' },
    patago: { group: 'saur', legs: 'under', pubis: 'fwd' },
    stego: { group: 'orni', legs: 'under', pubis: 'back' },
    ankylo: { group: 'orni', legs: 'under', pubis: 'back' },
    borea: { group: 'orni', legs: 'under', pubis: 'back' },
    trike: { group: 'orni', legs: 'under', pubis: 'back' },
    pachy: { group: 'orni', legs: 'under', pubis: 'back' },
    duck: { group: 'orni', legs: 'under', pubis: 'back' },
    chicken: { group: 'saur', legs: 'under', pubis: 'back', bird: true },
    archae: { group: 'saur', legs: 'under', pubis: 'back', bird: true },
    lizard: { group: 'not', legs: 'sprawl', pubis: 'reptile' },
    croc: { group: 'not', legs: 'semi', pubis: 'reptile' },
    dimetro: { group: 'not', legs: 'sprawl', pubis: 'reptile' },
    ptero: { group: 'not', legs: 'wing', pubis: 'reptile' },
    quetzal: { group: 'not', legs: 'wing', pubis: 'reptile' },
    plesio: { group: 'not', legs: 'flipper', pubis: 'reptile' },
    ichthyo: { group: 'not', legs: 'flipper', pubis: 'reptile' },
    mosa: { group: 'not', legs: 'flipper', pubis: 'reptile' },
  };
  const animal = (id) => { const a = ANIMALS[id]; if (!a) throw new RangeError('animal ' + id); return a; };
  const isDino = (id) => animal(id).group !== 'not';
  const correctDoor = (id) => animal(id).group;
  /** 送進某一道門的結果：ok，或錯在哪裡。
   *  notdino：把不是恐龍的送進恐龍門；isdino：把恐龍送進「不是恐龍」；bird-not：把鳥送進「不是恐龍」；
   *  bird：把鳥送進鳥臀目（陷阱）；fwd：恥骨朝前卻送進鳥臀目；back：恥骨往後卻送進蜥臀目。 */
  function judge(id, door) {
    const a = animal(id);
    if (!DOORS.includes(door)) throw new RangeError('door');
    if (door === a.group) return 'ok';
    if (a.group === 'not') return 'notdino';
    if (door === 'not') return a.bird ? 'bird-not' : 'isdino';
    if (a.bird) return 'bird';
    return a.group === 'saur' ? 'fwd' : 'back';
  }

  // 關卡（遊戲的設定）：speed 是動物走路的速度（畫面單位／秒），走完 TRACK 還沒送進門就是「太慢了」
  const TRACK_FROM = -400, TRACK_TO = 330, TRACK = TRACK_TO - TRACK_FROM;
  const HEARTS = 3;
  const LEVELS = [
    { id: 'hips', doors: 2, front: false, lens: true, xray: false, fossil: false, speed: 52, animals: ['trex', 'stego', 'brachio', 'trike', 'ankylo', 'diplo'] },
    { id: 'notdino', doors: 3, front: true, lens: true, xray: false, fossil: false, speed: 64, animals: ['lizard', 'duck', 'plesio', 'trex', 'croc', 'pachy', 'ptero', 'spino'] },
    { id: 'xray', doors: 3, front: true, lens: false, xray: true, fossil: false, speed: 76, animals: ['chicken', 'dimetro', 'stego', 'ichthyo', 'diplo', 'croc', 'trike', 'trex'] },
    { id: 'fossil', doors: 3, front: true, lens: false, xray: true, fossil: true, speed: 76, animals: ['borea', 'patago', 'archae', 'quetzal', 'spino', 'mosa'] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 一隻動物從出現到走掉，有幾秒可以判斷。 */
  const crossTime = (i) => TRACK / level(i).speed;
  /** 分對一隻得幾分：100 分，越早送越多（最多 +50），連續分對再加（每多一隻 +20，最多 +100）。 */
  function points(combo, left) {
    return 100 + Math.round(50 * Math.min(1, Math.max(0, left))) + 20 * Math.min(5, Math.max(0, combo - 1));
  }
  /** 過關的星星：剩幾顆心就幾顆星（1–3）。 */
  const stars = (hearts) => Math.max(0, Math.min(HEARTS, hearts));

  /** 從頭到尾玩一關：policy(id, i) 回傳要送的門（saur／orni／not），回傳 null 就是太慢。
   *  回傳 { result: 'clear' | 'fail', hearts, score, mistakes: [[id, code], …], sorted }。 */
  function simulate(i, policy) {
    const lv = level(i);
    let hearts = HEARTS, score = 0, combo = 0, sorted = 0;
    const mistakes = [];
    for (let k = 0; k < lv.animals.length; k++) {
      const id = lv.animals[k], door = policy(id, k);
      const code = door == null ? 'slow' : judge(id, door);
      if (code === 'ok') { combo++; sorted++; score += points(combo, 0.5); } else { combo = 0; hearts--; mistakes.push([id, code]); }
      if (hearts <= 0) return { result: 'fail', hearts: 0, score, mistakes, sorted };
    }
    return { result: 'clear', hearts, score, mistakes, sorted };
  }

  // ---------- 大陸漂移 ----------
  // 拉開的程度 p（0＝盤古大陸，1＝白堊紀末），對應地圖上的年代（百萬年前）。這幾個時間點只是地圖的示意。
  const KEYS = [{ p: 0, ma: 230 }, { p: 0.4, ma: 170 }, { p: 0.75, ma: 95 }, { p: 1, ma: 67 }];
  function timeAt(p) {
    const q = Math.min(1, Math.max(0, p));
    for (let k = 1; k < KEYS.length; k++) {
      const a = KEYS[k - 1], b = KEYS[k];
      if (q <= b.p) return a.ma + (b.ma - a.ma) * ((q - a.p) / (b.p - a.p));
    }
    return KEYS[KEYS.length - 1].ma;
  }
  // 三個紀（百萬年前）：三疊紀 252–201、侏羅紀 201–145、白堊紀 145–66
  const PERIODS = [{ id: 'triassic', from: 252, to: 201 }, { id: 'jurassic', from: 201, to: 145 }, { id: 'cretaceous', from: 145, to: 66 }];
  const periodOf = (ma) => (ma > 201 ? 'triassic' : ma > 145 ? 'jurassic' : 'cretaceous');
  // 每一塊大陸在四個時間點的位置 [x, y, 轉幾度]（地圖座標，示意圖，沒有照真實比例）
  const POSES = {
    na: [[-128, -96, 0.35], [-176, -134, 0.2], [-246, -150, 0.05], [-276, -150, -0.05]],
    eu: [[96, -116, 0.08], [124, -150, 0.04], [150, -166, 0], [168, -172, 0]],
    sa: [[-112, 74, 0.55], [-138, 92, 0.42], [-190, 120, 0.18], [-222, 136, 0.06]],
    af: [[22, 48, 0.12], [30, 62, 0.08], [56, 74, 0.04], [74, 70, 0]],
    in: [[132, 96, 0.4], [146, 116, 0.3], [212, 122, 0.1], [246, 66, 0]],
    an: [[34, 188, 0.1], [40, 208, 0.06], [46, 242, 0.02], [40, 256, 0]],
    au: [[150, 176, 0.5], [168, 194, 0.4], [196, 232, 0.1], [210, 228, 0]],
  };
  const NORTH = ['na', 'eu'], SOUTH = ['sa', 'af', 'in', 'an', 'au'];
  function pose(id, p) {
    const ks = POSES[id]; if (!ks) throw new RangeError('continent');
    const q = Math.min(1, Math.max(0, p));
    for (let k = 1; k < KEYS.length; k++) {
      if (q <= KEYS[k].p) {
        const u = (q - KEYS[k - 1].p) / (KEYS[k].p - KEYS[k - 1].p), a = ks[k - 1], b = ks[k];
        return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      }
    }
    return ks[ks.length - 1].slice();
  }
  // 任務：拉到侏羅紀（南北分家）；在 9500 萬年前的南美洲找到南方巨獸龍；在白堊紀末的北美洲找到暴龍
  const SPLIT_P = 0.4;
  const FIND = {
    giga: { cont: 'sa', from: 0.66, to: 0.86 },
    patago: { cont: 'sa', from: 0.66, to: 0.86 },
    trex: { cont: 'na', from: 0.9, to: 1 },
    trike: { cont: 'na', from: 0.9, to: 1 },
  };
  const canFind = (id, p) => { const f = FIND[id]; return !!f && p >= f.from - 1e-9 && p <= f.to + 1e-9; };
  const split = (p) => p >= SPLIT_P;

  // ---------- 紀錄卡 ----------
  const RECORDS = [
    { id: 'seeley', when: '1887' },   // 西利用骨盆把恐龍分成兩大家族（1887 年演講，1888 年論文）
    { id: 'borea', when: '2011' },    // 北方盾龍：2011 年在加拿大的礦場挖到，大約 1.1 億年前
    { id: 'patago', when: '~1億' },   // 巴塔哥巨龍：阿根廷，大約 1 億年前
    { id: 'spino', when: '1912' },    // 棘龍：第一副化石 1912 年在埃及找到
    { id: 'archae', when: '~1.5億' }, // 始祖鳥：德國，大約 1 億 5 千萬年前
    { id: 'quetzal', when: '~6800萬' },// 風神翼龍：美國德州，白堊紀最後幾百萬年（約 6800–6600 萬年前）
    { id: 'giga', when: '~9500萬' },  // 南方巨獸龍：阿根廷，大約 9500–9700 萬年前
    { id: 'trex', when: '~6600萬' },  // 暴龍：北美洲，白堊紀最後的幾百萬年
  ];

  const api = { DOORS, ANIMALS, animal, isDino, correctDoor, judge, TRACK_FROM, TRACK_TO, TRACK, HEARTS, LEVELS, level, crossTime, points, stars, simulate, KEYS, timeAt, PERIODS, periodOf, POSES, NORTH, SOUTH, pose, SPLIT_P, FIND, canFind, split, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DinoclanModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
