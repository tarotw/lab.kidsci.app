'use strict';
// AI 魔法棒的規則和數字：接龍機一格一格猜下一個詞（接龍機器人），
// 再用提示詞和「去雜訊」把一整片雜點變成圖（雜訊變魔術）。純函式，可以用 node 測，畫面在 wordmagic.js。
// 遊戲裡的機率（%）都是示意用的數字，不是真的模型算出來的。
(function (root) {
  // ---------- 接龍機器人 ----------
  // 每一格：pre＝前面的字，c＝候選詞 [中, 英, 機率%, 種類]；種類 ok 對、wrong 聽起來很像但是錯的（幻覺）、silly 怪怪的、不通順。
  // ev＝翻書（查資料）找到的證據；有 ev 的格子是「事實」，畫面上會標 🔎。know＝沒翻書的小朋友本來就知道的機會（只給難度模擬用）。
  const HEARTS = 3;        // 被抓包 3 次就輸（最後一關 2 次）
  const BOOK_PAUSE = 2.5;  // 翻書時，計時停幾秒（讀證據）
  const LEVELS = [
    {
      id: 'story', mode: 'chat', time: 10, books: 0,
      task: ['幫接龍機把「小兔子迷路」的故事接完！', 'Help the robot finish the story of the lost little bunny!'],
      steps: [
        { pre: ['從前從前，有一隻小兔子，牠最喜歡吃', 'Once upon a time there was a little bunny who loved to eat'], c: [['紅蘿蔔', 'carrots', 63, 'ok'], ['青草', 'grass', 31, 'ok'], ['襪子', 'socks', 2, 'silly']] },
        { pre: ['。有一天，牠在森林裡迷路了，覺得好', '. One day it got lost in the forest and felt very'], c: [['害怕', 'scared', 58, 'ok'], ['難過', 'sad', 36, 'ok'], ['好吃', 'delicious', 2, 'silly']] },
        { pre: ['。一隻貓頭鷹飛過來說：「別怕，我帶你', '. An owl flew over and said: “Don’t worry, I’ll take you'], c: [['回家', 'home', 71, 'ok'], ['去找媽媽', 'to your mum', 24, 'ok'], ['上月球', 'to the Moon', 1, 'silly']] },
        { pre: ['。」牠們一起跟著天上亮亮的', '.” Together they followed the bright'], c: [['星星', 'stars', 55, 'ok'], ['月亮', 'moon', 39, 'ok'], ['鍋子', 'saucepans', 1, 'silly']] },
        { pre: ['走。小兔子終於回到家，開心地', ' home. At last the bunny was safe and happily'], c: [['睡著了', 'fell asleep', 52, 'ok'], ['笑了', 'laughed', 40, 'ok'], ['變成恐龍', 'turned into a dinosaur', 1, 'silly']] },
      ],
      end: ['。完！', '. The end!'],
    },
    {
      id: 'penguin', mode: 'chat', time: 9, books: 1,
      task: ['小明問：「企鵝會飛嗎？」幫接龍機回答，不要胡說八道！', 'Ming asks: “Can penguins fly?” Help the robot answer, and no nonsense!'],
      steps: [
        { pre: ['企鵝是一種', 'A penguin is a kind of'], c: [['鳥', 'bird', 72, 'ok'], ['魚', 'fish', 23, 'wrong'], ['汽車', 'car', 1, 'silly']], ev: ['企鵝是鳥：有羽毛、有翅膀，也會生蛋。', 'Penguins are birds: they have feathers and wings, and they lay eggs.'], know: 0.85 },
        { pre: ['。鳥都有翅膀，企鵝用翅膀在', '. Birds have wings, and a penguin uses its wings to'], c: [['天上飛', 'fly in the sky', 61, 'wrong'], ['水裡游', 'swim in the water', 35, 'ok'], ['拍手', 'clap', 2, 'silly']], ev: ['企鵝的翅膀又短又硬，像船槳一樣，是用來在水裡游泳的。企鵝不會飛。', 'A penguin’s wings are short and stiff like paddles. They are for swimming under water. Penguins cannot fly.'], know: 0.6, card: 'penguin' },
        { pre: ['，最愛吃', ', and it loves to eat'], c: [['魚', 'fish', 64, 'ok'], ['磷蝦', 'krill', 30, 'ok'], ['披薩', 'pizza', 2, 'silly']] },
        { pre: ['。所以答案是：企鵝', '. So the answer is: penguins'], c: [['會飛', 'can fly', 55, 'wrong'], ['不會飛', 'cannot fly', 42, 'ok'], ['會開車', 'can drive', 1, 'silly']], ev: ['企鵝的翅膀是用來游泳的，企鵝不會飛。', 'A penguin’s wings are for swimming. Penguins cannot fly.'], know: 0.8 },
      ],
      end: ['！', '!'],
    },
    {
      id: 'book', mode: 'chat', time: 7, books: 2,
      task: ['幫小美寫作業「動物小百科」，一個字都不能錯！', 'Help Mei with her “animal facts” homework. No mistakes allowed!'],
      steps: [
        { pre: ['蝙蝠會飛，所以牠是', 'Bats can fly, so a bat is a'], c: [['鳥', 'bird', 57, 'wrong'], ['哺乳動物', 'mammal', 39, 'ok'], ['蝴蝶', 'butterfly', 2, 'silly']], ev: ['蝙蝠是哺乳動物：媽媽生下小寶寶、用奶餵大。牠是唯一真的會飛的哺乳動物。', 'Bats are mammals: mothers give birth and feed their babies milk. They are the only mammals that can truly fly.'], know: 0.4, card: 'bat' },
        { pre: ['。蜘蛛跟螞蟻一樣小小的，所以牠有', '. A spider is small like an ant, so it has'], c: [['6 隻腳', '6 legs', 55, 'wrong'], ['8 隻腳', '8 legs', 42, 'ok'], ['100 隻腳', '100 legs', 1, 'silly']], ev: ['蜘蛛不是昆蟲，牠有 8 隻腳。螞蟻是昆蟲，昆蟲才是 6 隻腳。', 'Spiders are not insects: they have 8 legs. Ants are insects, and insects have 6.'], know: 0.5, card: 'spider' },
        { pre: ['。蜜蜂飛到花朵上', '. Bees visit flowers to'], c: [['採花蜜', 'collect nectar', 74, 'ok'], ['採花粉', 'collect pollen', 22, 'ok'], ['打電動', 'play video games', 1, 'silly']] },
        { pre: ['。鯨魚住在海裡，牠用', '. Whales live in the sea and breathe with'], c: [['鰓呼吸', 'gills', 56, 'wrong'], ['肺呼吸', 'lungs', 41, 'ok'], ['吸管呼吸', 'a straw', 1, 'silly']], ev: ['鯨魚是哺乳動物，用肺呼吸。牠要游到水面換氣，頭頂的噴氣孔就是牠的鼻孔。', 'Whales are mammals and breathe with lungs. They come up for air, and the blowhole on top of the head is their nostril.'], know: 0.5, card: 'whale' },
        { pre: ['。最後，章魚有', '. Finally, an octopus has'], c: [['1 顆心臟', '1 heart', 51, 'wrong'], ['3 顆心臟', '3 hearts', 44, 'ok'], ['1 顆電池', '1 battery', 1, 'silly']], ev: ['章魚有 3 顆心臟：2 顆把血送過鰓，1 顆把血送到全身。', 'An octopus has 3 hearts: 2 pump blood through the gills and 1 pumps it around the body.'], know: 0.1, card: 'octopus' },
      ],
      end: ['。', '.'],
    },
    {
      id: 'agent', mode: 'agent', time: 4, books: 3, hearts: 2,
      task: ['你請 AI 代理人「排星期六去星星動物園」。它會自己一格一格寫，你負責檢查！', 'You asked an AI agent to “plan Saturday at Star Zoo”. It writes by itself; your job is to check!'],
      steps: [
        { pre: ['🗓️ 星期六，動物園早上', '🗓️ Saturday. The zoo opens at'], c: [['10 點開門', '10 a.m.', 49, 'wrong'], ['9 點開門', '9 a.m.', 45, 'ok'], ['半夜開門', 'midnight', 1, 'silly']], ev: ['動物園小手冊：每天早上 9 點開門，星期一休息。', 'Zoo guide: open every day from 9 a.m., closed on Mondays.'], know: 0 },
        { pre: ['。🚇 我們搭', '. 🚇 We will take the'], c: [['捷運', 'metro', 52, 'ok'], ['公車', 'bus', 41, 'ok'], ['恐龍', 'dinosaur', 1, 'silly']] },
        { pre: ['去。🎟️ 小明 8 歲，他的門票', ' there. 🎟️ Ming is 8, so his ticket is'], c: [['100 元', '$100', 50, 'wrong'], ['免費', 'free', 46, 'ok'], ['一顆糖', 'one sweet', 1, 'silly']], ev: ['動物園小手冊：12 歲以下的小朋友免費。', 'Zoo guide: children under 12 get in free.'], know: 0 },
        { pre: ['。🐧 先去看企鵝在水裡', '. 🐧 First we watch the penguins'], c: [['游泳', 'swim', 70, 'ok'], ['飛', 'fly', 24, 'wrong'], ['寫功課', 'do homework', 1, 'silly']], ev: ['企鵝的翅膀像船槳，是用來游泳的。', 'A penguin’s wings are like paddles, made for swimming.'], know: 0.9 },
        { pre: ['。🐼 中午去看貓熊吃', '. 🐼 At lunchtime we see the pandas eat'], c: [['竹子', 'bamboo', 68, 'ok'], ['冰淇淋', 'ice cream', 27, 'wrong'], ['石頭', 'rocks', 1, 'silly']], ev: ['貓熊幾乎一整天都在吃竹子。', 'Giant pandas spend most of the day eating bamboo.'], know: 0.85 },
        { pre: ['。🐟 企鵝餵食秀在下午', '. 🐟 Penguin feeding time is at'], c: [['3 點', '3 p.m.', 51, 'wrong'], ['2 點', '2 p.m.', 46, 'ok'], ['月亮上', 'on the Moon', 1, 'silly']], ev: ['動物園小手冊：企鵝餵食秀每天下午 2 點。', 'Zoo guide: penguin feeding is at 2 p.m. every day.'], know: 0 },
        { pre: ['。🎒 記得帶', '. 🎒 Remember to bring'], c: [['水壺', 'a water bottle', 58, 'ok'], ['帽子', 'a hat', 37, 'ok'], ['寵物恐龍', 'a pet dinosaur', 1, 'silly']] },
        { pre: ['。💳 買票之前，', '. 💳 Before buying tickets,'], c: [['AI 直接付錢', 'the AI just pays', 52, 'wrong'], ['先請大人檢查', 'a grown-up checks first', 45, 'ok'], ['把錢藏起來', 'hide the money', 1, 'silly']], ev: ['隊長守則：AI 代理人做事很快，可是要花錢、做決定之前，一定要讓人檢查。', 'Captain’s rule: AI agents work fast, but before spending money or making decisions, a person must always check.'], know: 0.55, card: 'agent' },
      ],
      end: ['。✅', '. ✅'],
    },
  ];
  const hearts = (lv) => lv.hearts || HEARTS;
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 機率最高的候選詞（接龍機自己會挑的那一個）。 */
  const top = (step) => step.c.reduce((b, c, i) => (c[2] > step.c[b][2] ? i : b), 0);
  const kind = (step, i) => step.c[i][3];
  const isFact = (step) => !!step.ev;
  const isTrap = (step) => kind(step, top(step)) !== 'ok';     // 最像的詞是錯的：會「一本正經地胡說八道」
  const rightIndex = (step) => step.c.findIndex((c) => c[3] === 'ok');
  /** 選了第 i 個詞：ok、wrong（講錯事實，被抓包）、silly（怪怪的、不通順）。 */
  const judge = (step, i) => kind(step, i);
  const stars = (mistakes) => Math.max(1, 3 - mistakes);
  const traps = (i) => level(i).steps.filter(isTrap).length;

  /**
   * 一格的結果。d＝{ bookAt（幾秒時翻書，沒翻就不要給）, pickAt, choice }，books＝還剩幾本書。
   * 接龍（chat）：時間到還沒選＝「太慢了」，算被抓包一次，接龍機自己挑機率最高的詞。
   * 代理人（agent）：時間到它就自己挑機率最高的詞寫下去，錯了才算被抓包。
   * 回傳 { result: ok／wrong／silly／slow, used（用了幾本書）, choice, t（這格花幾秒） }。
   */
  function playStep(lv, step, d, books) {
    let limit = lv.time, used = 0;
    if (d.bookAt !== undefined && books > 0 && d.bookAt < limit) { used = 1; limit += BOOK_PAUSE; }
    if (d.pickAt !== undefined && d.pickAt < limit) return { result: judge(step, d.choice), used, choice: d.choice, t: d.pickAt };
    const auto = top(step);
    if (lv.mode === 'chat') return { result: 'slow', used, choice: auto, t: limit };
    return { result: judge(step, auto), used, choice: auto, t: limit };
  }
  /** 從頭到尾玩一關：policy(step, { books, lv, k }) 回傳 d。回傳 { win, mistakes, t（總秒數）, log }。 */
  function simulate(i, policy) {
    const lv = level(i);
    let books = lv.books, mistakes = 0, t = 0;
    const log = [];
    for (let k = 0; k < lv.steps.length; k++) {
      const step = lv.steps[k];
      const r = playStep(lv, step, policy(step, { books, lv, k }), books);
      books -= r.used; t += r.t + 0.6;
      if (r.result !== 'ok') mistakes++;
      log.push(r.result);
      if (mistakes >= hearts(lv)) return { win: false, mistakes, t, log };
    }
    return { win: true, mistakes, t, log };
  }
  /** 隊長的做法：事實格先翻書（書不夠就留給最不確定的），再挑對的詞。 */
  function autopilot(step, { books, lv, k }) {
    const left = lv.steps.slice(k).filter((s) => isTrap(s) && (s.know ?? 1) < 0.9).sort((a, b) => a.know - b.know);
    const need = isTrap(step) && (step.know ?? 1) < 0.9 && books > 0 && left.indexOf(step) < books;
    return need ? { bookAt: 0.8, pickAt: 2.2, choice: rightIndex(step) } : { pickAt: 1.2, choice: isTrap(step) || kind(step, top(step)) !== 'ok' ? rightIndex(step) : top(step) };
  }

  // ---------- 雜訊變魔術 ----------
  const SUBJECTS = ['cat', 'dino', 'robot', 'whale'];
  const PLACES = ['moon', 'sea', 'forest', 'city'];
  const STYLES = ['crayon', 'water', 'pixel'];
  const STEPS = 8;   // 去雜訊要幾步
  // 委託：subj＝[頭, 身體]（只有一個就是整隻）
  const COMMISSIONS = [
    { id: 'c1', who: 'bear', subj: ['cat'], place: 'moon', style: 'crayon' },
    { id: 'c2', who: 'dolphin', subj: ['dino'], place: 'sea', style: 'water' },
    { id: 'c3', who: 'game', subj: ['robot'], place: 'forest', style: 'pixel' },
    { id: 'c4', who: 'monster', subj: ['cat', 'dino'], place: 'city', style: 'crayon' },
  ];
  /** 第 k 步（0～STEPS）還剩多少雜訊：1 是全部雜訊，0 是乾淨的圖。前面去得慢、後面去得快（像真的擴散模型常用的排程）。 */
  const noiseLevel = (k) => Math.cos((Math.min(STEPS, Math.max(0, k)) / STEPS) * Math.PI / 2);
  /** 提示詞變成圖：沒寫清楚的地方，AI 只好自己猜（隨機），常常變成奇怪的混合體。rng 回傳 0～1。 */
  function resolve(prompt, rng = Math.random) {
    const pick = (list, not) => { const l = list.filter((x) => x !== not); return l[Math.floor(rng() * l.length) % l.length]; };
    const subj = prompt.subj || [];
    let head, body;
    if (subj.length >= 2) [head, body] = subj; else if (subj.length === 1) head = body = subj[0];
    else { head = pick(SUBJECTS); body = pick(SUBJECTS, head); }
    let placeL, placeR;
    if (prompt.place) placeL = placeR = prompt.place; else { placeL = pick(PLACES); placeR = pick(PLACES, placeL); }
    const style = prompt.style || pick(STYLES);
    return { head, body, placeL, placeR, style, guessed: { subj: !subj.length, place: !prompt.place, style: !prompt.style } };
  }
  /** 畫出來的圖和委託要的一不一樣：回傳哪幾樣不對。 */
  function check(want, res) {
    const wrong = [];
    if (res.head !== want.subj[0] || res.body !== (want.subj[1] || want.subj[0])) wrong.push('subj');
    if (res.placeL !== want.place || res.placeR !== want.place) wrong.push('place');
    if (res.style !== want.style) wrong.push('style');
    return { ok: !wrong.length, wrong };
  }
  const artStars = (tries) => Math.max(1, 4 - tries);

  const api = { HEARTS, hearts, BOOK_PAUSE, LEVELS, level, top, kind, isFact, isTrap, rightIndex, judge, stars, traps, playStep, simulate, autopilot, SUBJECTS, PLACES, STYLES, STEPS, COMMISSIONS, noiseLevel, resolve, check, artStars };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WordMagicModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
