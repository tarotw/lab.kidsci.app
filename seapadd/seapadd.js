'use strict';
// 海蛇獵殺聯盟——船槳尾巴游泳、浮上去換氣、鑽岩縫抓鰻魚、跟鰺魚分工合作、擺假頭騙走鯊魚（獵殺聯盟），
// 再當海蛇偵探分出真海蛇和冒牌貨、鼻子還是舌頭（海蛇偵探）。規則和數字來自 seapadd-model.js。
(() => {
  const C = window.CONFIG, M = window.SeapaddModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const { W, H, SURF, FLOOR } = M;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    paddle: { ico: '🌀', name: ['船槳尾巴', 'The paddle tail'], short: ['船槳尾', 'Paddle'] },
    team: { ico: '🐟', name: ['找隊友：異業結盟', 'Team up with fish'], short: ['隊友', 'Team'] },
    fake: { ico: '🎭', name: ['假頭騙術', 'The false-head trick'], short: ['假頭', 'False head'] },
    lombok: { ico: '🏆', name: ['大挑戰：龍目島大狩獵', 'Big challenge: the Lombok hunt'], short: ['大狩獵', 'Big hunt'] },
  };
  const READY = {
    paddle: ['你是一條<b>黃唇青斑海蛇</b>！在畫面上<b>按住、拖曳</b>，海蛇就游向你的手指。洞裡有<b>發亮的眼睛</b>，就是躲起來的鰻魚：鑽進去抓 4 隻！海蛇<b>用肺呼吸</b>，左上角的 🫁 氧氣快沒了，就浮到海面換氣。', 'You are a <b>yellow-lipped sea krait</b>! <b>Press and drag</b> on the picture and the snake swims towards your finger. <b>Glowing eyes</b> in a hole mean a hiding eel: dive in and catch 4! Sea kraits <b>breathe with lungs</b>, so when the 🫁 air at the top left runs low, swim up to the surface for a breath.'],
    team: ['這些岩縫有<b>前門和後門</b>！你從一邊鑽進去，鰻魚就從另一邊溜走。<b>鰺魚隊友</b>會在其中一個門口等：從<b>另一邊</b>鑽進去，把鰻魚趕到隊友嘴邊！溜走 3 隻就失敗。', 'These crevices have a <b>front door and a back door</b>! Go in one side and the eel slips out the other. Your <b>trevally teammate</b> waits at one of the doors: go in from the <b>other side</b> and chase the eel right into its mouth! If 3 get away, you lose.'],
    fake: ['這些洞很<b>深</b>，頭要鑽很久。頭在洞裡看不到後面，<b>鯊魚會偷襲尾巴</b>！鯊魚來了，就看尾巴旁的<b>圈圈</b>，縮到最小時點<b>「🎭 假頭」</b>：把扁尾巴轉過來，像頭一樣慢慢擺，點對 3 下就把牠嚇走。', 'These holes are <b>deep</b>, so your head stays inside a long time and cannot see behind. <b>A shark will sneak up on your tail</b>! When it comes, watch the <b>ring</b> by your tail and press <b>“🎭 False head”</b> when it shrinks to the smallest: twist your flat tail round and sway it slowly like a head. Three good sways scare it off.'],
    lombok: ['大挑戰！重現<b>印尼龍目島</b>潛水員看到的大狩獵：有前後門的岩縫要靠<b>鰺魚隊友</b>，深洞要小心<b>鯊魚</b>，還要記得<b>換氣</b>。一起抓到 6 隻！', 'Big challenge! Re-create the big hunt divers saw at <b>Lombok, Indonesia</b>: crevices with two doors need your <b>trevally teammate</b>, deep holes bring the <b>shark</b>, and do not forget to <b>breathe</b>. Catch 6 together!'],
  };
  const FAIL = {
    air: ['<b>沒氣了！</b>海蛇不是魚，沒有鰓，要用<b>肺</b>呼吸。牠只好游回小島休息。', '<b>Out of air!</b> A sea krait is not a fish: it has no gills and breathes with its <b>lungs</b>. Off it goes to rest on the island.'],
    bite: ['<b>哎唷！尾巴被鯊魚咬了一口！</b>海蛇痛得游回小島休息。', '<b>Ouch! The shark bit your tail!</b> The sea krait swims back to the island to recover.'],
    escape: ['<b>鰻魚都從後門溜走了！</b>鰺魚隊友等不到，游走了。', '<b>The eels all slipped out the back door!</b> Your trevally teammate got nothing and swam off.'],
  };
  const FIX = {
    air: ['改進：看左上角的<b>🫁 氧氣</b>，剩一半就先浮上去吸飽。游得太快也會用掉比較多氧氣。', 'Fix: watch the <b>🫁 air</b> at the top left and go up for a full breath when it is half gone. Swimming flat out uses more air, too.'],
    bite: ['改進：鯊魚一出現，就看尾巴旁的<b>圈圈</b>，縮到最小時點<b>🎭 假頭</b>。亂點太快不像真的頭，會被識破。', 'Fix: as soon as the shark appears, watch the <b>ring</b> by your tail and press <b>🎭 False head</b> when it is smallest. Frantic tapping does not look like a real head, and the shark sees through it.'],
    escape: ['改進：先看<b>鰺魚</b>在哪個門口等，從<b>另一邊</b>鑽進去，把鰻魚趕過去給牠。', 'Fix: first see which door the <b>trevally</b> is guarding, then go in from the <b>other side</b> to chase the eel towards it.'],
  };
  const CLEAR = {
    paddle: ['<b>抓到 4 隻！</b>扁扁的尾巴像船槳，左右撥水、把水往後推，水就把海蛇往前推。擺得越快，肌肉要用的力氣和氧氣也越多：<b>沒有免費的推力</b>。', '<b>Four caught!</b> The flat tail works like a paddle: it sweeps side to side and pushes water backwards, and the water pushes the snake forwards. The faster it beats, the more muscle work and air it costs: <b>there is no free push</b>.'],
    team: ['<b>合作成功！</b>你鑽岩縫、鰺魚在外面等：海蛇抓得到躲在洞裡的，魚抓得到在外面逃的，兩個都有得吃。', '<b>Teamwork!</b> You search the crevices while the trevally waits outside: the snake can reach prey that hides, the fish can catch prey that flees, and both get a meal.'],
    fake: ['<b>騙過鯊魚了！</b>黃唇青斑海蛇的頭和尾巴尖都有<b>黃色的馬蹄形花紋</b>，尾巴一轉過來，看起來就像另一顆有毒的頭。', '<b>You fooled the shark!</b> The yellow-lipped sea krait has a <b>yellow horseshoe mark</b> on both its head and its tail tip, so when the tail twists round it looks like a second, venomous head.'],
    lombok: ['<b>大狩獵成功！</b>2018 到 2022 年，潛水員在印尼龍目島記錄了 52 次海蛇成群打獵，其中 7 次有藍鰭鰺跟著一起抓。', '<b>The big hunt worked!</b> From 2018 to 2022, divers at Lombok, Indonesia, recorded 52 group hunts by sea kraits, and in 7 of them bluefin trevally hunted alongside.'],
  };
  const REC = {
    paddle: { ico: '🌀', name: ['船槳尾巴', 'Paddle tail'], date: ['2001', '2001'], how: ['過第 1 關', 'Clear level 1'], text: ['科學家測量黃唇青斑海蛇：扁扁的尾巴和身體讓牠在水裡大約快了 60%，在陸地上卻慢了大約 80%。另一個實驗給陸地蛇的尾巴黏上小船槳，游泳快了大約 25%、爬行卻變慢。', 'Scientists measured yellow-lipped sea kraits: their flat tail and body make them about 60% faster in water but about 80% slower on land. In another test, a small paddle glued to a land snake’s tail made it swim about 25% faster but crawl more slowly.'] },
    team: { ico: '🐟', name: ['異業結盟', 'Teaming up'], date: ['鰺魚＋羊魚', 'Trevally + goatfish'], how: ['過第 2 關', 'Clear level 2'], text: ['黃唇青斑海蛇有時會成群打獵，身邊跟著鰺魚和羊魚：海蛇鑽進窄窄的岩縫把獵物趕出來，魚在外面接住逃出來的獵物。', 'Yellow-lipped sea kraits sometimes hunt in groups with trevally and goatfish: the snakes slide into narrow crevices and flush prey out, and the fish grab whatever escapes.'] },
    fake: { ico: '🎭', name: ['假頭騙術', 'False head'], date: ['2009', '2009'], how: ['過第 3 關', 'Clear level 3'], text: ['潛水的科學家在印尼布納肯島看到：黃唇青斑海蛇把頭伸進珊瑚縫找食物時，把扁尾巴扭過來，像頭一樣動。頭和尾巴尖都有黃色馬蹄形花紋。這是「自我擬態」：用自己的尾巴模仿自己的頭。', 'Diving scientists at Bunaken Island, Indonesia, saw a yellow-lipped sea krait poke its head into coral to hunt while twisting its flat tail round and moving it like a head. Head and tail tip both carry a yellow horseshoe mark. This is automimicry: one body part copying another.'] },
    lombok: { ico: '🏆', name: ['龍目島大狩獵', 'The Lombok hunt'], date: ['2018–2022', '2018–2022'], how: ['過第 4 關', 'Clear level 4'], text: ['在印尼龍目島的潛點，潛水員記錄到 52 次海蛇成群打獵（是另一種扁尾海蛇：闊帶青斑海蛇）。有 7 次藍鰭鰺跟著：海蛇在岩縫裡抓魚，鰺魚在洞口搶逃出來的魚。', 'At a dive site off Lombok, Indonesia, divers recorded 52 group hunts by sea kraits (a related species, the Erabu sea krait). In 7 of them bluefin trevally joined in: the snakes hunted inside crevices while the trevally waited at the openings for fish that fled.'] },
    land: { ico: '🏝️', name: ['回陸地休息', 'Back to land'], date: ['半水生', 'Amphibious'], how: ['失敗一次', 'Fail once'], text: ['扁尾海蛇是半水生的：在海裡打獵，卻要回到陸地上消化、脫皮、休息和產卵。牠的肺很長，要浮上海面換氣，肺裡的空氣也讓身體比較浮。', 'Sea kraits are amphibious: they hunt in the sea but come back to land to digest, shed their skin, rest and lay eggs. Their lung is very long; they must surface to breathe, and the air inside helps them float.'] },
    mimic: { ico: '🎨', name: ['冒牌貨', 'The copycat'], date: ['1993', '1993'], how: ['完成海蛇偵探', 'Finish the detective'], text: ['沒有毒的斑竹花蛇鰻，黑白條紋看起來很像有毒的海蛇。科學家認為牠是在「扮成」危險的海蛇來保護自己，這叫「貝氏擬態」。', 'The harmless harlequin snake eel has black-and-white bands that look a lot like a venomous sea krait’s. Scientists think it is dressing up as the dangerous snake for protection: this is called Batesian mimicry.'] },
  };
  // 海蛇偵探：線索
  const CLUE = {
    krait: {
      head: { ico: '👃', label: ['鼻孔在頭頂', 'Nostrils on top'], fact: ['鼻孔長在頭頂上，要浮上海面<b>用肺吸空氣</b>：這是爬蟲類。', 'Its nostrils sit on top of its head, and it must surface to <b>breathe air with its lungs</b>: a reptile.'] },
      back: { ico: '🧩', label: ['鱗片、沒有鰭', 'Scales, no fins'], fact: ['身上是一片一片的<b>鱗片</b>，背上<b>沒有鰭</b>。', 'Its body is covered in <b>scales</b>, and there is <b>no fin</b> on its back.'] },
      tail: { ico: '🌀', label: ['扁扁的船槳尾巴', 'Flat paddle tail'], fact: ['尾巴<b>扁扁的像船槳</b>，尾巴尖還有黃色花紋。', 'The tail is <b>flat like a paddle</b>, with a yellow mark at the tip.'] },
    },
    eel: {
      head: { ico: '🫧', label: ['有鰓孔', 'Gill openings'], fact: ['頭後面有小小的<b>鰓孔</b>，用<b>鰓</b>在水裡呼吸：這是魚！', 'Behind the head are small <b>gill openings</b>; it breathes with <b>gills</b> under water: it is a fish!'] },
      back: { ico: '🪶', label: ['背上有長長的鰭', 'A long back fin'], fact: ['背上有一條長長的<b>鰭</b>，胸前也有小小的鰭。', 'A long <b>fin</b> runs along its back, and it has small fins near its chest.'] },
      tail: { ico: '📍', label: ['尖尖硬硬的尾巴', 'Hard pointed tail'], fact: ['尾巴<b>尖尖硬硬</b>，可以倒退鑽進沙子裡。', 'The tail is <b>hard and pointed</b>, for burrowing backwards into sand.'] },
    },
  };
  const CLUE_NAME = { head: ['頭', 'Head'], back: ['背', 'Back'], tail: ['尾巴', 'Tail'] };
  const SENSE_TEXT = {
    water: { ico: '🌊', q: ['在水裡找躲起來的鰻魚，海蛇用什麼聞？', 'Under water, how does a sea krait smell a hiding eel?'],
      a: [['👅 吐舌頭，把味道送到嘴巴上面的「犁鼻器」', '👅 Flick its tongue to carry smells to the vomeronasal organ'], ['👃 打開鼻孔，用力吸水', '👃 Open its nostrils and sniff in water']],
      why: ['海蛇潛水時<b>鼻孔會關起來</b>，不然會嗆水。舌頭把水裡的味道分子帶回嘴裡的<b>犁鼻器</b>，在水裡也聞得到。', 'A diving sea snake <b>closes its nostrils</b>, or it would choke. Its tongue carries scent molecules back to the <b>vomeronasal organ</b> in its mouth, which works under water.'] },
    land: { ico: '🏝️', q: ['爬上小島，鼻子裡的「主嗅覺」有什麼用？', 'Up on the island, what is the nose’s main smell system for?'],
      a: [['👃 聞空氣裡的味道', '👃 Smelling things in the air'], ['🙅 一點用都沒有', '🙅 Nothing at all']],
      why: ['主嗅覺是聞<b>空氣</b>裡味道的系統。扁尾海蛇常常上岸休息、產卵，在陸地上用得到。', 'The main smell system picks up smells in the <b>air</b>. Sea kraits often come ashore to rest and lay eggs, so they use it on land.'] },
    genes: { ico: '🧬', q: ['哪一種海蛇「聞空氣」的基因留得比較多？', 'Which sea snakes keep more of their genes for smelling air?'],
      a: [['🥚 會上岸產卵的扁尾海蛇', '🥚 Sea kraits, which lay eggs on land'], ['🌊 一輩子住在海裡、不上岸的海蛇', '🌊 Sea snakes that never leave the sea']],
      why: ['科學家比較海蛇的基因：一輩子不上岸的海蛇，聞空氣的基因大多壞掉、不見了；還要上岸產卵的扁尾海蛇留得比較多。<b>用得到的才會留下來！</b>', 'Comparing genes, scientists found that sea snakes that never come ashore have lost most of their air-smelling genes, while sea kraits, which still lay eggs on land, kept more. <b>What gets used gets kept!</b>'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-seapadd-records', []).filter((k) => REC[k]);
  let best = load('kidsci-seapadd-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let detDone = load('kidsci-seapadd-detective', {}); if (typeof detDone !== 'object' || !detDone || Array.isArray(detDone)) detDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, target: null, holding: false, keys: {}, fakeReq: false, acc: 0, stars: 0, newBest: false, fresh: null, showRec: null, endT: 0, result: null, seen: {}, tongue: 0, tongueT: 1, flash: 0, dart: null, eels: [], lowBeep: 0 };
  const dt2 = { stage: 'mimic', q: 0, clues: [], seen: new Set(load('kidsci-seapadd-clues', [])), answer: null, wrong: false, right: 0, sq: 0, sPick: null, sWrong: null, sRight: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-seapadd-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.62;
        audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < n; i++) { const white = Math.random() * 2 - 1; lastOut = (lastOut + 0.02 * white) / 1.02; d[i] = lastOut * 3.2 + white * 0.25; }
        audio.noise = buf;
      }
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return audio.ctx;
    } catch { return null; }
  }
  function tone(type, f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a || !audio.noise) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  function buzz() { tone('square', 160, 120, 0.22, 0.06); }
  function vib(p) { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } }
  const bubbleSnd = () => { tone('sine', rnd(500, 700), rnd(900, 1300), 0.09, 0.05); };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  let cam = { s: 1, ox: 0, oy: 0 }, camX = W / 2;
  /** 窄的手機畫面：放大一點，鏡頭左右跟著海蛇（不然洞口太小）。 */
  function fit() {
    if (tab === 'hunt' && narrow) {
      const s = Math.min(cw / 470, ch / H), vw = cw / s, cx = clamp(camX, vw / 2, W - vw / 2);
      cam = { s, ox: cw / 2 - cx * s, oy: (ch - H * s) / 2 };
      return;
    }
    const s = Math.min(cw / W, ch / H);
    cam = { s, ox: (cw - W * s) / 2, oy: (ch - H * s) / 2 };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 440;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(6,24,40,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi)), py = clamp(sy(y), size, ch - size);
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, py);
    ctx.fillStyle = color; ctx.fillText(text, px, py);
    world();
  }
  /** 飄出來的字：一樣的字合併，不一樣的字往下錯開。 */
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 100, cw - 100)}px`; el.style.top = `${clamp(sy(y), 90, ch - 50) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy -= 40 * dt; p.vx += Math.sin(time * 6 + p.rot) * 6 * dt; if (p.y < SURF) p.life = 0; }
      else if (p.kind === 'push') { p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; }
      else if (p.kind === 'confetti') { p.vy += 60 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 40 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${0.8 * a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'push') { // 尾巴推出去的水
        const sp = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / sp, uy = p.vy / sp;
        ctx.strokeStyle = `rgba(200,240,255,${0.7 * a})`; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(p.x - ux * 7, p.y - uy * 7); ctx.lineTo(p.x + ux * 5, p.y + uy * 5); ctx.stroke();
      } else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#ffe680'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 300); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(40, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.8)); }
  }
  function sparks(x, y, n = 14, col) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7), col); } }

  // ---------- 畫海底 ----------
  const RAYS = Array.from({ length: 6 }, (_, i) => ({ x: 60 + i * 110 + rnd(-20, 20), w: rnd(30, 60), p: rnd(6.28) }));
  function sea() {
    screen();
    const ys = sy(SURF), yf = sy(FLOOR);
    let g = ctx.createLinearGradient(0, 0, 0, ys); g.addColorStop(0, '#79c3e6'); g.addColorStop(1, '#c4ecf7');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ys + 1);
    g = ctx.createLinearGradient(0, ys, 0, yf); g.addColorStop(0, '#2b93bd'); g.addColorStop(0.5, '#11597f'); g.addColorStop(1, '#0a3350');
    ctx.fillStyle = g; ctx.fillRect(0, ys, cw, yf - ys);
    g = ctx.createLinearGradient(0, yf, 0, ch); g.addColorStop(0, '#c9b48a'); g.addColorStop(1, '#7e6b48');
    ctx.fillStyle = g; ctx.fillRect(0, yf, cw, ch - yf + 1);
    world();
    // 光線
    for (const r of RAYS) {
      const sway = Math.sin(time * 0.5 + r.p) * 20;
      ctx.fillStyle = 'rgba(200,240,255,0.06)'; ctx.beginPath();
      ctx.moveTo(r.x, SURF); ctx.lineTo(r.x + r.w, SURF); ctx.lineTo(r.x + r.w * 2.2 + sway, FLOOR); ctx.lineTo(r.x + r.w * 0.6 + sway, FLOOR); ctx.fill();
    }
    // 小島（海蛇上岸休息的地方）
    ctx.fillStyle = '#6f6253'; ctx.beginPath(); ctx.moveTo(-200, SURF + 8); ctx.lineTo(-200, SURF - 30); ctx.quadraticCurveTo(10, SURF - 40, 46, SURF - 12); ctx.lineTo(70, SURF + 8); ctx.fill();
    ctx.fillStyle = '#4f9d58'; ctx.beginPath(); ctx.ellipse(-10, SURF - 30, 46, 9, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, SURF - 32); ctx.quadraticCurveTo(10, SURF - 56, 20, SURF - 70); ctx.stroke();
    ctx.fillStyle = '#3f8b4a'; for (const a of [-2.6, -1.9, -1.2, -0.5]) { ctx.beginPath(); ctx.ellipse(20 + Math.cos(a) * 12, SURF - 70 + Math.sin(a) * 5, 14, 4, a, 0, 7); ctx.fill(); }
    // 海面的波浪
    screen();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= cw + 8; x += 8) { const y = ys + Math.sin(x * 0.05 + time * 2) * 2.5; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke(); world();
    // 沙地上的小石頭和海草
    ctx.fillStyle = '#b39e74'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(20 + i * 75, FLOOR + 6, 9, 3, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#3f8a5a'; ctx.lineWidth = 3;
    for (const x of [225, 418, 612]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * 6, FLOOR); ctx.quadraticCurveTo(x + k * 6 + Math.sin(time * 1.5 + k + x) * 8, FLOOR - 25, x + k * 6 + Math.sin(time * 1.2 + k) * 4, FLOOR - 44 - k * 6); ctx.stroke(); }
  }
  const CORAL = [[0, -1.6, '#ff8fa3'], [0, -2.25, '#ffb05c'], [1, -1.05, '#ff8fa3'], [1, -2.05, '#c895ff'], [2, -1.55, '#ffb05c'], [2, -0.9, '#ff8fa3']];
  function rocks() {
    M.ROCKS.forEach((r) => {
      const g = ctx.createRadialGradient(r.x - r.rx * 0.3, r.y - r.ry * 0.5, 10, r.x, r.y, Math.max(r.rx, r.ry));
      g.addColorStop(0, '#8f7a68'); g.addColorStop(1, '#4b3f3b');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.rx, r.ry, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(40,30,30,0.25)';
      for (let i = 0; i < 6; i++) { const a = i * 1.7, k = 0.55; ctx.beginPath(); ctx.ellipse(r.x + Math.cos(a) * r.rx * k, r.y + Math.sin(a) * r.ry * k * 0.8, 8, 5, a, 0, 7); ctx.fill(); }
    });
    for (const [ri, a, col] of CORAL) { // 珊瑚
      const r = M.ROCKS[ri], x = r.x + Math.cos(a) * r.rx * 0.97, y = r.y + Math.sin(a) * r.ry * 0.97;
      ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
      const sw = Math.sin(time * 1.3 + ri) * 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sw, y - 22);
      ctx.moveTo(x, y - 8); ctx.lineTo(x - 9 + sw, y - 18); ctx.moveTo(x, y - 13); ctx.lineTo(x + 9 + sw, y - 24); ctx.stroke();
    }
  }
  function holes(s) {
    const Ls = M.level(s.lv), HS = M.holesOf(s.lv);
    Ls.dens.forEach((d, i) => {
      const hs = HS[i], den = s.dens[i];
      if (hs.length === 2) { // 前門和後門之間的通道（虛線）
        ctx.strokeStyle = 'rgba(20,12,10,0.45)'; ctx.setLineDash([5, 6]); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(hs[0].x, hs[0].y); ctx.lineTo(hs[1].x, hs[1].y); ctx.stroke(); ctx.setLineDash([]);
      }
      hs.forEach((P, j) => {
        const a = Math.atan2(P.ny, P.nx) + Math.PI / 2;
        ctx.fillStyle = d.deep ? '#08060a' : '#1a1210';
        ctx.beginPath(); ctx.ellipse(P.x - P.nx * 3, P.y - P.ny * 3, d.deep ? 15 : 13, 9, a, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5; ctx.stroke();
        if (den.prey && !(s.probe && s.probe.den === i)) { // 鰻魚發亮的眼睛
          const blink = Math.sin(time * 2.3 + i * 2 + j) > -0.85;
          if (blink) { ctx.fillStyle = '#ffe66b'; ctx.shadowColor = '#ffe66b'; ctx.shadowBlur = 8; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(P.x - P.nx * 4 + Math.cos(a) * k * 4.2, P.y - P.ny * 4 + Math.sin(a) * k * 4.2, 2.5, 0, 7); ctx.fill(); } ctx.shadowBlur = 0; }
        }
      });
    });
  }

  // ---------- 海蛇 ----------
  const BODY = '#93b6d6', BAND = '#141a26', LIP = '#ffd84d';
  /** 依照節奏左右擺的身體（只是畫的時候加上去）。 */
  function wavy(body, beat, amp) {
    const n = body.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = body[Math.max(0, i - 1)], b = body[Math.min(n - 1, i + 1)], tx = b.x - a.x, ty = b.y - a.y, d = Math.hypot(tx, ty) || 1;
      const off = amp * Math.sin(beat - i * 0.55) * (0.25 + 0.75 * i / (n - 1));
      out.push({ x: body[i].x - (ty / d) * off, y: body[i].y + (tx / d) * off });
    }
    return out;
  }
  function snake(s, opt = {}) {
    const P = wavy(s.body, s.beat, opt.limp ? 1 : s.probe ? 1.2 : 2 + 5 * s.speed / M.VMAX);
    const from = s.probe ? 1 : 0, n = P.length;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = BODY; ctx.lineWidth = 15; ctx.beginPath();
    for (let i = from; i < n; i++) { if (i === from) ctx.moveTo(P[i].x, P[i].y); else ctx.lineTo(P[i].x, P[i].y); }
    ctx.stroke();
    ctx.strokeStyle = BAND; ctx.lineWidth = 15.5; ctx.lineCap = 'butt';
    for (let i = Math.max(from, 1); i < n - 2; i += 2) { const a = P[i], b = P[i + 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; ctx.beginPath(); ctx.moveTo(a.x + (mx - a.x) * 0.2, a.y + (my - a.y) * 0.2); ctx.lineTo(mx + (b.x - mx) * 0.6, my + (b.y - my) * 0.6); ctx.stroke(); }
    ctx.lineCap = 'round';
    // 船槳尾巴（側面看是寬寬的）／假頭
    const t = P[n - 1], t2 = P[n - 3], ta = Math.atan2(t.y - t2.y, t.x - t2.x);
    const fakeOn = s.fakeT > 0 || (s.shark && s.shark.on && !s.shark.fled && s.probe);
    ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(ta + (fakeOn ? Math.sin(time * 9) * 0.25 * (s.fakeT > 0 ? 1.6 : 0.4) : 0)); ctx.scale(1.25, 1.25);
    if (fakeOn) {
      const k = s.fakeT > 0 ? 1.25 : 1.05;
      ctx.scale(k, k);
      ctx.fillStyle = BODY; ctx.beginPath(); ctx.ellipse(4, 0, 12, 9, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = LIP; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(6, 0, 6.5, -1.4, 1.4); ctx.stroke();   // 黃色馬蹄形
      ctx.fillStyle = BAND; ctx.fillRect(-8, -9, 4, 18);
      ctx.fillStyle = '#1b1b1b'; for (const k2 of [-1, 1]) { ctx.beginPath(); ctx.arc(5, k2 * 4, 1.6, 0, 7); ctx.fill(); }
    } else {
      ctx.fillStyle = BODY; ctx.beginPath(); ctx.moveTo(-6, -5); ctx.quadraticCurveTo(8, -13, 13, -2); ctx.quadraticCurveTo(14, 4, 8, 10); ctx.quadraticCurveTo(-2, 9, -6, 5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = BAND; ctx.beginPath(); ctx.moveTo(-1, -8); ctx.lineTo(3, -10); ctx.lineTo(3, 9); ctx.lineTo(-1, 8); ctx.fill();
      ctx.fillStyle = LIP; ctx.beginPath(); ctx.ellipse(10, 0, 3, 6, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
    if (s.probe) return;
    // 頭
    const h = P[0], h2 = P[1], ha = Math.atan2(h.y - h2.y, h.x - h2.x);
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(ha); ctx.scale(1.3, 1.3);
    if (cg.tongue > 0) { ctx.strokeStyle = '#e0405a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(19, 0); ctx.lineTo(23, -3); ctx.moveTo(19, 0); ctx.lineTo(23, 3); ctx.stroke(); }
    ctx.fillStyle = BODY; ctx.beginPath(); ctx.ellipse(2, 0, 11, 7.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = BAND; ctx.fillRect(-8, -7, 4, 14);
    ctx.strokeStyle = LIP; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(3, 0, 7, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(5, -3.4, 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(5.6, -3.4, 1.3, 0, 7); ctx.fill();
    if (opt.dizzy) { ctx.fillStyle = '#fff'; ctx.font = `700 9px ${FONT}`; ctx.fillText('x', 3, -1); }
    ctx.restore();
  }
  function trevally(x, y, face, k = 1, col = 'blue') {
    ctx.save(); ctx.translate(x, y); ctx.scale(face * k, k);
    const g = ctx.createLinearGradient(0, -12, 0, 12);
    if (col === 'blue') { g.addColorStop(0, '#5f8fb4'); g.addColorStop(0.5, '#c8dbe6'); g.addColorStop(1, '#e8f0f4'); } else { g.addColorStop(0, '#ffd23d'); g.addColorStop(1, '#ffe9a0'); }
    ctx.fillStyle = col === 'blue' ? '#2f7fd8' : '#f2b41d';
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-30, -11); ctx.lineTo(-26, 0); ctx.lineTo(-30, 11); ctx.closePath(); ctx.fill();   // 分叉的尾巴
    ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(4, -18); ctx.lineTo(8, -9); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, col === 'blue' ? 22 : 18, col === 'blue' ? 11 : 6.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(13, -3, 3, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(13.8, -3, 1.6, 0, 7); ctx.fill();
    if (col !== 'blue') { ctx.strokeStyle = '#fff3c2'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(17, 3); ctx.lineTo(20, 8); ctx.moveTo(16, 3); ctx.lineTo(18, 9); ctx.stroke(); }  // 羊魚的鬍鬚
    ctx.restore();
  }
  function shark(x, y, face, open = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(face, 1);
    ctx.fillStyle = '#6f7f8f';
    ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-74, -22); ctx.lineTo(-66, 0); ctx.lineTo(-74, 16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(4, -36); ctx.lineTo(14, -13); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(-10, 26); ctx.lineTo(14, 12); ctx.fill();
    const g = ctx.createLinearGradient(0, -16, 0, 16); g.addColorStop(0, '#7b8c9c'); g.addColorStop(0.6, '#a9b7c3'); g.addColorStop(1, '#e8eef2');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 56, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(36, -5, 2.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4a5560'; ctx.lineWidth = 1.5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(18 - i * 5, -6); ctx.lineTo(16 - i * 5, 6); ctx.stroke(); }
    ctx.fillStyle = '#3b1f24'; ctx.beginPath(); ctx.moveTo(54, 6); ctx.lineTo(34, 6 + open * 10); ctx.lineTo(30, 7); ctx.closePath(); ctx.fill();
    if (open > 0.3) { ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(48 - i * 5, 6); ctx.lineTo(46 - i * 5, 10); ctx.lineTo(44 - i * 5, 6); ctx.fill(); } }
    ctx.restore();
  }
  function eel(x, y, ang, k, limp) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.strokeStyle = '#6d7a3b'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= 8; i++) { const px = -i * 5, py = limp ? 0 : Math.sin(time * 18 - i * 0.9) * 3 * (i / 8); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.stroke();
    ctx.fillStyle = '#ffe66b'; ctx.beginPath(); ctx.arc(1, -1.5, 1.4, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- 玩法一：獵殺聯盟 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    cg.s = M.start(cg.lv);
    Object.assign(cg, { stage: 'ready', demo: false, auto: false, target: null, holding: false, keys: {}, fakeReq: false, acc: 0, stars: 0, newBest: false, endT: 0, result: null, seen: {}, dart: null, eels: [], flash: 0 });
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { const r = $('.tabs').getBoundingClientRect(), st = $('.stage').getBoundingClientRect(); if (matchMedia('(max-width: 860px)').matches ? Math.abs(r.top) > 4 : st.bottom > innerHeight + 2) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  function startGame(demo = false) {
    if (cg.stage === 'play') return;
    ac(); const auto = cg.auto; if (cg.stage !== 'ready') resetGame(); cg.auto = auto;
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); burst('lowpass', 1200, 300, 0.4, 0.15);
    renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; resetGame(); startGame(true); }
  function fakeTap() { if (cg.stage !== 'play' || cg.demo || cg.auto) return; ac(); cg.fakeReq = true; }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.holding = false; cg.keys = {}; cg.target = null;
    if (res === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s);
      const h = M.head(s); confetti(h.x, h.y - 20); ding(); setTimeout(ding, 240); setTimeout(() => pop(1560, 0.1), 480); vib([40, 40, 80]);
      floatText(T('🎉 打獵成功！', '🎉 Great hunt!'), W / 2, 230, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-seapadd-stars', best); }
        if (unlock(lvNow().id)) cg.showRec = lvNow().id;
      }
    } else {
      cg.stage = 'fail'; cg.result = res;
      tone('sine', 600, 180, 0.6, 0.14); setTimeout(() => tone('triangle', 200, 110, 0.3, 0.16), 280); vib([80, 50, 120]);
      if (res === 'bite') { shake = 0.5; cg.flash = 0.5; burst('lowpass', 900, 120, 0.5, 0.5); }
      floatText(res === 'air' ? T('😵 沒氣了！', '😵 Out of air!') : res === 'bite' ? T('🦈 咬到尾巴了！', '🦈 Tail bitten!') : T('💨 都溜走了！', '💨 All got away!'), W / 2, 230, true);
      if (!cg.demo && unlock('land')) cg.showRec = 'land';
    }
    renderPanel();
  }
  function handleEvents(s) {
    for (const e of s.ev) {
      if (e.k === 'probe') { pop(300, 0.08); for (let i = 0; i < 6; i++) puff(e.x, e.y, rnd(-30, 30), rnd(-40, 0), 'bubble', rnd(1.5, 3), rnd(0.6, 1.2)); }
      else if (e.k === 'shark') { tone('sawtooth', 82, 78, 0.35, 0.12); tone('sawtooth', 87, 82, 0.35, 0.12, 0.45); if (!cg.seen.shark) floatText(T('🦈 鯊魚來了！擺假頭！', '🦈 Shark! Show the false head!'), W / 2, 250, true); cg.seen.shark = true; shake = 0.15; }
      else if (e.k === 'good') { tone('triangle', 520 + e.n * 160, 700 + e.n * 160, 0.14, 0.1); const t = M.tail(s); sparks(t.x, t.y, 8, '#ffe066'); floatText(`🎭 ${e.n} / ${M.NEED}`, t.x, t.y - 40); vib(25); }
      else if (e.k === 'bad') { buzz(); const t = M.tail(s); floatText(T('太慌張，不像頭！', 'Too frantic!'), t.x, t.y - 40); }
      else if (e.k === 'wiggle') { tone('triangle', 420, 520, 0.1, 0.05); }
      else if (e.k === 'fooled') { burst('bandpass', 600, 2400, 0.5, 0.25); ding(); floatText(T('🎭 騙到了！', '🎭 Fooled it!'), W / 2, 250, true); cg.flash = 0.25; vib([30, 30, 60]); }
      else if (e.k === 'catch') { tone('square', 220, 90, 0.12, 0.1); setTimeout(ding, 120); cg.eels.push({ kind: 'limp', x: e.x, y: e.y, t: 0 }); sparks(e.x, e.y, 16); floatText(T('⚡ 毒液麻痺！+1', '⚡ Venom! +1'), e.x, e.y - 50); vib(40); }
      else if (e.k === 'fishcatch') { cg.eels.push({ kind: 'out', x: e.x, y: e.y, nx: e.nx, ny: e.ny, t: 0, dies: true }); cg.dart = { x: e.x + e.nx * 14, y: e.y + e.ny * 14, t: 0 }; setTimeout(() => { burst('lowpass', 700, 200, 0.2, 0.3); ding(); }, 200); floatText(T('🐟 隊友接住！+1', '🐟 Teammate catch! +1'), e.x, e.y - 50); vib(40); }
      else if (e.k === 'escape') { cg.eels.push({ kind: 'out', x: e.x, y: e.y, nx: e.nx, ny: e.ny, t: 0 }); burst('highpass', 1800, 600, 0.35, 0.12); floatText(e.blocked ? T('💨 你和鰺魚在同一邊！', '💨 You and the trevally were on the same side!') : T('💨 從後門溜走了！', '💨 Out the back door!'), e.x, e.y - 50); }
      else if (e.k === 'empty') { pop(240, 0.06); floatText(T('空的…', 'Empty…'), e.x, e.y - 40); }
      else if (e.k === 'spawn') { /* 新的鰻魚躲進洞裡 */ }
    }
    s.ev.length = 0;
  }
  function stepGame(dt) {
    stepParts(dt);
    const s = cg.s;
    cg.tongueT -= dt; if (cg.tongueT <= 0) { cg.tongue = 0.3; cg.tongueT = rnd(1.5, 3); } cg.tongue = Math.max(0, cg.tongue - dt);
    if (cg.stage === 'play') {
      const h = M.head(s);
      if (cg.target && !cg.holding && Math.hypot(cg.target.x - h.x, cg.target.y - h.y) < 10) cg.target = null;
      const kx = (cg.keys.right ? 1 : 0) - (cg.keys.left ? 1 : 0), ky = (cg.keys.down ? 1 : 0) - (cg.keys.up ? 1 : 0);
      let inp;
      if (cg.demo || cg.auto) inp = M.autopilot(s);
      else inp = kx || ky ? { kx, ky } : cg.target ? { tx: cg.target.x, ty: cg.target.y } : {};
      if (cg.fakeReq) { inp = { ...inp, fake: true }; cg.fakeReq = false; }
      cg.acc += dt;
      let first = true;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        const wasBreath = s.breathing;
        M.step(s, first ? inp : { ...inp, fake: false }, DT); first = false;
        if (s.breathing && !wasBreath) { burst('bandpass', 900, 400, 0.3, 0.12); for (let i = 0; i < 10; i++) puff(h.x + rnd(-10, 10), SURF, rnd(-60, 60), rnd(-60, -10), 'spark', 2, 0.5, '#e8fbff'); if (!cg.seen.breath) floatText(T('🫁 吸氣～', '🫁 Breathe in~'), h.x, SURF + 40); cg.seen.breath = true; }
        if (inp.fake && !(cg.demo || cg.auto)) { /* 已經在 model 裡處理 */ }
        handleEvents(s);
        if (s.res) { finish(s.res); break; }
      }
      if (cg.stage === 'play') {
        // 尾巴把水往後推
        if (!s.probe && s.speed > 25 && Math.random() < dt * (4 + s.speed / 12)) { const t = M.tail(s), b = s.body[s.body.length - 3], dx = t.x - b.x, dy = t.y - b.y, d = Math.hypot(dx, dy) || 1, v = 40 + s.speed * 0.5; puff(t.x, t.y, (dx / d) * v + rnd(-15, 15), (dy / d) * v + rnd(-15, 15), 'push', 2, 0.6); }
        if (Math.random() < dt * 0.6) puff(h.x, h.y, 0, -10, 'bubble', rnd(1.2, 2.4), 2);
        if (s.air < 30 && !s.breathing) { cg.lowBeep -= dt; if (cg.lowBeep <= 0) { cg.lowBeep = 1; tone('sine', 880, 660, 0.12, 0.05); } }
        if (!cg.seen.push && s.speed > 120 && cg.lv === 0) { cg.seen.push = true; const t = M.tail(s); floatText(T('尾巴把水往後推 ➜ 海蛇往前', 'Tail pushes water back ➜ snake goes forward'), t.x, t.y - 50); }
      }
    } else if (cg.stage === 'fail' || cg.stage === 'win') {
      cg.endT += dt;
      if (cg.stage === 'fail' && cg.endT > 0.8) { // 游回小島休息
        const h = s.body[0], dx = 20 - h.x, dy = SURF - 20 - h.y, d = Math.hypot(dx, dy);
        if (d > 4) { const v = Math.min(d, 120 * dt); h.x += dx / d * v; h.y += dy / d * v; s.ang = Math.atan2(dy, dx); s.speed = 80; s.beat += dt * 6; }
        for (let i = 1; i < s.body.length; i++) { const a = s.body[i - 1], b = s.body[i], ex = b.x - a.x, ey = b.y - a.y, e = Math.hypot(ex, ey); if (e > M.SEG) { b.x = a.x + ex / e * M.SEG; b.y = a.y + ey / e * M.SEG; } }
      }
      if (cg.stage === 'win') s.beat += dt * 3;
    }
    if (cg.dart) { cg.dart.t += dt; if (cg.dart.t > 0.7) cg.dart = null; }
    for (let i = cg.eels.length - 1; i >= 0; i--) { const e = cg.eels[i]; e.t += dt; if (e.t > (e.kind === 'limp' ? 1.2 : 1.6)) cg.eels.splice(i, 1); }
    cg.flash = Math.max(0, cg.flash - dt);
    updateGame();
  }
  function drawGame() {
    const s = cg.s, Ls = lvNow();
    sea(); rocks(); holes(s);
    // 提示：鰺魚在等的時候，畫出要從哪一邊鑽
    const f = s.fish;
    if (f && f.ready && f.den >= 0 && cg.stage === 'play' && !s.probe && (cg.lv === 1 || cg.demo)) {
      const d = Ls.dens[f.den], P = M.hole(d.r, d.a[1 - f.side]), pulse = 1 + Math.sin(time * 6) * 0.15;
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(P.x, P.y, 22 * pulse, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      label(T('從這邊鑽！', 'Go in here!'), P.x + P.nx * 30, P.y - 34, { size: 13, color: '#ffe680' });
    }
    // 鰻魚的動畫
    for (const e of cg.eels) {
      if (e.kind === 'limp') { eel(e.x + 4, e.y - e.t * 20, -Math.PI / 2 + 0.3, 1, true); label('💫', e.x + 12, e.y - 26 - e.t * 20, { size: 16 }); }
      else { const k = e.dies ? Math.min(e.t, 0.25) : e.t, x = e.x + e.nx * (10 + k * 150), y = e.y + e.ny * (10 + k * 150) - (e.dies ? 0 : e.t * 20); if (!e.dies || e.t < 0.3) eel(x, y, Math.atan2(e.ny, e.nx), 1, false); }
    }
    if (f) {
      let fx = f.x, fy = f.y, face = 1;
      if (f.den >= 0) { const d = Ls.dens[f.den], O = M.hole(d.r, d.a[f.side]); face = O.nx > 0 ? -1 : 1; } else face = M.head(s).x > f.x ? 1 : -1;
      if (cg.dart) { const k = Math.sin(Math.min(1, cg.dart.t / 0.35) * Math.PI); fx += (cg.dart.x - f.x) * k; fy += (cg.dart.y - f.y) * k; }
      trevally(fx - face * 14, fy - 18 + Math.sin(time * 3) * 2, face, 0.75, 'gold');
      trevally(fx, fy + Math.sin(time * 2.5) * 2, face, 1, 'blue');
    }
    snake(s, { limp: cg.stage === 'fail' && cg.result === 'air', dizzy: cg.stage === 'fail' });
    if (cg.stage === 'fail' && cg.endT < 2.5 && Math.random() < 0.3) { const hh = M.head(s); puff(hh.x, hh.y, rnd(-10, 10), -20, 'bubble', rnd(2, 4), 1.5); }
    if (cg.stage === 'fail') { const hh = M.head(s); label(cg.result === 'bite' ? '🤕' : cg.result === 'air' ? '😵' : '😓', hh.x, hh.y - 28, { size: 22 }); }
    // 頭鑽進洞裡：洞口畫在上面，像頭在洞裡
    if (s.probe) { const p = s.probe; ctx.fillStyle = 'rgba(75,63,59,0.9)'; ctx.beginPath(); ctx.arc(p.x - p.nx * 6, p.y - p.ny * 6, 7, 0, 7); ctx.fill(); }
    // 鯊魚＋節奏圈
    const sh = s.shark;
    if (sh.on || (cg.stage === 'fail' && cg.result === 'bite')) {
      const face = sh.fled ? sh.dir : -sh.dir, open = cg.stage === 'fail' ? 1 : clamp((sh.t / (Ls.arrive || 2.5) - 0.6) * 2.5, 0, 1) * (sh.fled ? 0 : 1);
      shark(sh.x - face * 50, sh.y, face, open);
      if (sh.fled) label('?!', sh.x, sh.y - 40, { size: 22, color: '#ffe680' });
    }
    if (s.probe && sh.on && !sh.fled && cg.stage === 'play') {
      const t = M.tail(s), ph = (s.probe.t % M.BEAT) / M.BEAT, { k, off } = M.beatAt(s.probe.t), hot = k >= 1 && off <= M.WIN && !sh.used[k];
      const r = 13 + 34 * (1 - ph);
      ctx.strokeStyle = hot ? '#7dff9b' : 'rgba(255,255,255,0.75)'; ctx.lineWidth = hot ? 4 : 2.5;
      ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(125,255,155,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(t.x, t.y, 13, 0, 7); ctx.stroke();
      for (let i = 0; i < M.NEED; i++) { ctx.fillStyle = i < sh.good ? '#ffd34d' : 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(t.x - 14 + i * 14, t.y + 34, 5, 0, 7); ctx.fill(); }
      if (!cg.demo) label(T('🎭 圈圈最小時點！', '🎭 Tap when the ring is smallest!'), t.x, t.y - 50, { size: narrow ? 12 : 14, color: '#c9ffd6' });
    }
    drawParts();
    // 氧氣不夠了：往上的箭頭
    const h = M.head(s);
    if (cg.stage === 'play' && s.air < 32 && !s.breathing && !s.probe) {
      const bob = Math.sin(time * 8) * 4;
      ctx.fillStyle = '#ff6b5e'; ctx.beginPath(); ctx.moveTo(h.x, h.y - 46 + bob); ctx.lineTo(h.x - 11, h.y - 30 + bob); ctx.lineTo(h.x + 11, h.y - 30 + bob); ctx.fill();
      label(T('⬆ 快換氣！', '⬆ Breathe!'), h.x, h.y - 58 + bob, { size: 14, color: '#ffd0c8' });
    }
    if (cg.stage === 'ready' || (cg.stage === 'play' && s.t < 3 && cg.lv === 0 && !cg.demo && !cg.auto && !cg.target)) label(T('👆 按住畫面，海蛇會游過去', '👆 Press and hold: the snake swims there'), W / 2, 215, { size: narrow ? 13 : 16, color: '#fff3d6' });
    if (cg.target && cg.stage === 'play') { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cg.target.x, cg.target.y, 8 + Math.sin(time * 8) * 2, 0, 7); ctx.stroke(); }
    hud(s);
    if (cg.flash > 0) { screen(); ctx.fillStyle = cg.result === 'bite' ? `rgba(255,60,60,${cg.flash})` : `rgba(255,255,255,${cg.flash})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  function hud(s) {
    screen();
    const Ls = lvNow(), x = 10, w = narrow ? 150 : 176;
    ctx.font = `800 13px ${FONT}`; ctx.textBaseline = 'middle';
    // 氧氣
    ctx.fillStyle = 'rgba(6,24,40,0.78)'; rr(x, 10, w, 30, 15); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('🫁', x + 8, 26);
    const bw = w - 72, a = clamp(s.air / 100, 0, 1), low = s.air < 30;
    ctx.fillStyle = '#0b2236'; rr(x + 32, 19, bw, 12, 6); ctx.fill();
    ctx.fillStyle = low ? (Math.sin(time * 12) > 0 ? '#ff6b5e' : '#ffb0a8') : s.breathing ? '#9ff0ff' : '#5fd0f0'; rr(x + 32, 19, Math.max(4, bw * a), 12, 6); ctx.fill();
    ctx.fillStyle = low ? '#ffb0a8' : '#d9f6ff'; ctx.textAlign = 'right'; ctx.fillText(`${Math.round(s.air)}%`, x + w - 8, 26);
    // 抓到幾隻、溜走幾隻、時間
    let txt = `🎯 ${s.catches} / ${Ls.goal}`;
    if (Ls.maxEsc) txt += `   💨 ${s.esc} / ${Ls.maxEsc}`;
    txt += `   ⏱ ${Math.floor(s.t)}s`;
    const tw = ctx.measureText(txt).width + 20;
    ctx.fillStyle = 'rgba(6,24,40,0.78)'; rr(x, 46, tw, 28, 14); ctx.fill();
    ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'left'; ctx.fillText(txt, x + 10, 60);
    world();
  }

  // ---------- 玩法二：海蛇偵探 ----------
  function specimenPts(kind, cy = 300, x0 = 75, x1 = 560) {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, x = x0 + u * (x1 - x0), y = cy + Math.sin(u * 7 + time * 1.2) * 28 * (0.3 + 0.7 * u) * (x1 - x0) / 535; pts.push({ x, y }); }
    return pts;   // pts[0] 是尾巴（左邊），最後一個是頭（右邊）
  }
  const HOT = { tail: 0, back: 20, head: 40 };
  function drawSpecimen(kind, cy, x0, x1) {
    const P = specimenPts(kind, cy, x0, x1), krait = kind === 'krait', K = 1.35 * (P[40].x - P[0].x) / 535;
    const base = krait ? '#8fb0cf' : '#eef0ea', band = krait ? '#161b26' : '#1a1a1a', wdt = 30 * K / 1.35;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (!krait) { // 背上的鰭
      ctx.strokeStyle = 'rgba(230,230,220,0.55)'; ctx.lineWidth = 2;
      for (let i = 3; i < 37; i++) { const a = P[i], b = P[i + 1], d = Math.hypot(b.x - a.x, b.y - a.y), nx = (b.y - a.y) / d, ny = -(b.x - a.x) / d; ctx.beginPath(); ctx.moveTo(a.x + nx * wdt * 0.45, a.y + ny * wdt * 0.45); ctx.lineTo(a.x + nx * wdt * 0.78, a.y + ny * wdt * 0.78); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(240,240,230,0.8)'; ctx.beginPath(); for (let i = 3; i < 38; i++) { const a = P[i], b = P[i + 1], d = Math.hypot(b.x - a.x, b.y - a.y), nx = (b.y - a.y) / d, ny = -(b.x - a.x) / d; if (i === 3) ctx.moveTo(a.x + nx * wdt * 0.78, a.y + ny * wdt * 0.78); else ctx.lineTo(a.x + nx * wdt * 0.78, a.y + ny * wdt * 0.78); } ctx.stroke();
    }
    ctx.strokeStyle = base; ctx.lineWidth = wdt; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    ctx.strokeStyle = band; ctx.lineWidth = wdt + 1; ctx.lineCap = 'butt';
    for (let i = 2; i < 38; i += 3) { ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y); ctx.lineTo((P[i].x + P[i + 1].x) / 2 + 2, (P[i].y + P[i + 1].y) / 2); ctx.stroke(); }
    ctx.lineCap = 'round';
    if (krait) { // 鱗片
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      for (let i = 1; i < 39; i++) for (const k of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.arc(P[i].x + 2, P[i].y + k * wdt, 1.5, 0, 7); ctx.fill(); }
    }
    // 尾巴
    const t = P[0], t2 = P[2], ta = Math.atan2(t.y - t2.y, t.x - t2.x);
    ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(ta); ctx.scale(K, K);
    if (krait) { ctx.fillStyle = base; ctx.beginPath(); ctx.moveTo(-4, -11); ctx.quadraticCurveTo(18, -24, 26, -4); ctx.quadraticCurveTo(26, 12, 14, 20); ctx.quadraticCurveTo(0, 16, -4, 11); ctx.fill(); ctx.fillStyle = band; ctx.fillRect(4, -16, 6, 33); ctx.fillStyle = LIP; ctx.beginPath(); ctx.ellipse(21, 2, 4, 10, 0, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = base; ctx.beginPath(); ctx.moveTo(-2, -10); ctx.lineTo(30, 0); ctx.lineTo(-2, 10); ctx.fill(); ctx.fillStyle = band; ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(30, 0); ctx.lineTo(18, 4); ctx.fill(); }
    ctx.restore();
    // 頭
    const h = P[40], h2 = P[38], ha = Math.atan2(h.y - h2.y, h.x - h2.x);
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(ha); ctx.scale(K, K);
    ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(8, 0, 20, krait ? 13 : 12, 0, 0, 7); ctx.fill();
    if (krait) {
      ctx.strokeStyle = LIP; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(10, 0, 12, -1.2, 1.2); ctx.stroke();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(20, -6, 1.8, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(20, -2, 1.8, 0, 7); ctx.fill();   // 頭頂的鼻孔
      ctx.fillStyle = band; ctx.fillRect(-12, -13, 7, 26);
    } else {
      ctx.fillStyle = band; ctx.beginPath(); ctx.ellipse(10, -5, 7, 5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-6, 2, 4, -1.2, 1.2); ctx.stroke();   // 鰓孔
      ctx.fillStyle = 'rgba(230,230,220,0.75)'; ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-16, 20); ctx.lineTo(-2, 12); ctx.fill();         // 胸鰭
      ctx.strokeStyle = '#666'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(24, 2); ctx.lineTo(29, 5); ctx.stroke();
    }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(16, -4, 3.5, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(17, -4, 2, 0, 7); ctx.fill();
    ctx.restore();
    return P;
  }
  const curKind = () => M.SPECIMENS[Math.min(dt2.q, M.SPECIMENS.length - 1)];
  function hotPos(P, c) { const p = P[HOT[c]]; return { x: p.x + (c === 'head' ? 22 : c === 'tail' ? -4 : 0), y: p.y }; }
  function drawDetect() {
    // 背景：海底的觀察窗
    screen();
    let g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#13506f'); g.addColorStop(1, '#082a43');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    for (const r of RAYS) { ctx.fillStyle = 'rgba(200,240,255,0.05)'; ctx.beginPath(); ctx.moveTo(r.x, 0); ctx.lineTo(r.x + r.w, 0); ctx.lineTo(r.x + r.w * 2 + Math.sin(time * 0.5 + r.p) * 20, H); ctx.lineTo(r.x + r.w * 0.5, H); ctx.fill(); }
    ctx.fillStyle = '#c9b48a'; ctx.fillRect(-400, 470, W + 800, 300);
    if (dt2.stage === 'mimic') {
      const kind = curKind(), P = drawSpecimen(kind);
      for (const c of M.CLUES) {
        const p = hotPos(P, c), seen = dt2.clues.includes(c), pulse = seen ? 1 : 1 + Math.sin(time * 5) * 0.12;
        ctx.strokeStyle = seen ? '#ffd34d' : 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, 36 * pulse, 0, 7); ctx.stroke();
        if (!seen) label(`🔍 ${L(CLUE_NAME[c])}`, p.x, p.y + (c === 'back' ? -66 : 64), { size: narrow ? 14 : 16 });
        else label(`${CLUE[kind][c].ico} ${L(CLUE[kind][c].label)}`, p.x, p.y + (c === 'back' ? -66 : 64), { size: narrow ? 14 : 16, color: '#ffe680' });
      }
      label(T(`第 ${dt2.q + 1} / ${M.SPECIMENS.length} 隻：真海蛇？還是冒牌貨？`, `${dt2.q + 1} of ${M.SPECIMENS.length}: real sea krait or copycat?`), W / 2, 70, { size: narrow ? 15 : 19, color: '#fff3d6' });
      if (dt2.answer === 'right') label(kind === 'krait' ? T('🐍 真的海蛇！', '🐍 A real sea krait!') : T('🎨 冒牌貨：斑竹花蛇鰻！', '🎨 Copycat: harlequin snake eel!'), W / 2, 420, { size: narrow ? 18 : 24, color: '#9ff7b4' });
    } else if (dt2.stage === 'sense') {
      const id = M.SENSE[dt2.sq].id;
      if (id === 'land') { ctx.fillStyle = '#7a6a58'; ctx.beginPath(); ctx.ellipse(W / 2, 470, 300, 150, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#9fd3ef'; ctx.fillRect(-400, 0, W + 800, 140); }
      const fake = { body: [], beat: time * 2, speed: 40, probe: null, fakeT: 0, shark: null };
      const y0 = id === 'land' ? 300 : 300;
      for (let i = 0; i < M.NSEG; i++) fake.body.push({ x: 360 - i * 13, y: y0 + Math.sin(i * 0.6 + time) * 6 });
      ctx.save(); ctx.translate(320, y0); ctx.scale(1.6, 1.6); ctx.translate(-320, -y0); cg.tongue = 0.2; snake(fake); ctx.restore();
      if (id === 'water') { ctx.fillStyle = '#5a4a44'; ctx.beginPath(); ctx.ellipse(560, 330, 70, 60, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#120c0a'; ctx.beginPath(); ctx.ellipse(500, 318, 10, 13, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffe66b'; ctx.beginPath(); ctx.arc(498, 314, 2, 0, 7); ctx.arc(503, 314, 2, 0, 7); ctx.fill(); for (let i = 0; i < 3; i++) { const x = 470 + i * 26, y = 300 + Math.sin(time * 3 + i) * 8; ctx.fillStyle = `rgba(255,220,120,${0.4 - i * 0.1})`; ctx.beginPath(); ctx.arc(x, y, 8 - i * 2, 0, 7); ctx.fill(); } }
      else if (id === 'land') { label('🌬️ 👃', 470, 250, { size: 26 }); label('🥚🥚', 180, 400, { size: 26 }); }
      else { label('🏝️🥚', 160, 160, { size: 30 }); label('🌊🌊', 480, 160, { size: 30 }); label('🧬', W / 2, 420, { size: 34 }); }
      label(`${SENSE_TEXT[id].ico} ${T(`第 ${dt2.sq + 1} / ${M.SENSE.length} 題`, `Question ${dt2.sq + 1} of ${M.SENSE.length}`)}`, W / 2, 70, { size: narrow ? 15 : 19, color: '#fff3d6' });
    } else {
      drawSpecimen('krait', 230, 90, 550); drawSpecimen('eel', 390, 90, 550);
      label(T('🐍 真的海蛇（有毒）', '🐍 Real sea krait (venomous)'), W / 2, 168, { size: narrow ? 13 : 15, color: '#cfe6ff' });
      label(T('🎨 冒牌貨：斑竹花蛇鰻（沒毒）', '🎨 Copycat: harlequin snake eel (harmless)'), W / 2, 450, { size: narrow ? 13 : 15, color: '#f4f4ee' });
      label(T('🕵️ 海蛇偵探完成！', '🕵️ Sea krait detective!'), W / 2, 90, { size: narrow ? 20 : 28, color: '#ffe680' });
    }
    drawParts();
  }
  function pickClue(c) {
    if (tab !== 'detect' || dt2.stage !== 'mimic' || dt2.answer === 'right') return;
    if (!dt2.clues.includes(c)) { dt2.clues.push(c); dt2.seen.add(c); save('kidsci-seapadd-clues', [...dt2.seen]); tone('triangle', 600, 900, 0.12, 0.08); }
    renderPanel();
  }
  function answer(kind) {
    if (dt2.stage !== 'mimic' || dt2.answer === 'right' || !dt2.clues.length) return;
    if (kind === curKind()) { dt2.answer = 'right'; dt2.right++; ding(); sparks(W / 2, 300, 20, '#9ff7b4'); vib(30); }
    else { dt2.answer = 'wrong'; buzz(); vib([30, 30, 30]); }
    renderPanel();
  }
  function nextSpecimen() {
    if (dt2.answer !== 'right') return;
    if (dt2.q < M.SPECIMENS.length - 1) { dt2.q++; dt2.clues = []; dt2.answer = null; pop(620, 0.1); }
    else { dt2.stage = 'sense'; dt2.sq = 0; dt2.sPick = null; dt2.sWrong = null; detDone.mimic = true; save('kidsci-seapadd-detective', detDone); ding(); }
    renderPanel();
  }
  function pickSense(i) {
    if (dt2.stage !== 'sense' || dt2.sPick !== null) return;
    if (i === M.SENSE[dt2.sq].answer) { dt2.sPick = i; dt2.sRight++; ding(); vib(30); }
    else { dt2.sWrong = i; buzz(); }
    renderPanel();
  }
  function nextSense() {
    if (dt2.sPick === null) return;
    if (dt2.sq < M.SENSE.length - 1) { dt2.sq++; dt2.sPick = null; dt2.sWrong = null; pop(620, 0.1); }
    else { dt2.stage = 'done'; detDone.sense = true; save('kidsci-seapadd-detective', detDone); unlock('mimic'); cg.showRec = 'mimic'; confetti(W / 2, 200); ding(); setTimeout(ding, 240); vib([40, 40, 80]); }
    renderPanel();
  }
  function resetDetect() { Object.assign(dt2, { stage: 'mimic', q: 0, clues: [], answer: null, right: 0, sq: 0, sPick: null, sWrong: null, sRight: 0 }); parts.length = 0; renderPanel(); }

  // ---------- 版面 ----------
  const sideWord = (side) => (side === 0 ? T('左', 'left') : T('右', 'right'));
  function gameTalk() {
    const s = cg.s, Ls = lvNow(), sh = s.shark, f = s.fish;
    if (cg.stage === 'ready') return L(READY[Ls.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>氧氣少了先換氣、從鰺魚的另一邊鑽、鯊魚來了跟著節奏擺假頭。</b>換你試試看！', 'See? <b>Breathe before the air runs low, go in opposite the trevally, and sway the false head in rhythm when the shark comes.</b> Your turn!') : L(CLEAR[Ls.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'land' ? T(' 你拿到一張<b>紀錄卡</b>：扁尾海蛇本來就會回陸地休息！', ' You got a <b>record card</b>: sea kraits really do go back to land to rest!') : ''}`;
    if (s.probe && sh.on && !sh.fled) return T(`<b>鯊魚來了！</b>頭在洞裡看不到後面。看尾巴旁的圈圈，縮到最小時點<b>🎭 假頭</b>（${sh.good} / ${M.NEED}）。慢慢、規律地擺，才像真的頭在呼吸。`, `<b>Shark!</b> Your head is in the hole and cannot see behind. Watch the ring by your tail and press <b>🎭 False head</b> when it is smallest (${sh.good} / ${M.NEED}). Slow, steady sways look like a real head breathing.`);
    if (sh.on && sh.fled) return T('<b>騙到了！</b>鯊魚以為尾巴是會咬人的毒蛇頭，不敢靠近。', '<b>Fooled it!</b> The shark thinks the tail is a venomous head and backs off.');
    if (cg.demo) return T('看隊長示範：<b>氧氣少了先換氣、從鰺魚的另一邊鑽、鯊魚來了跟著節奏擺假頭</b>。', 'Watch the Captain: <b>breathe in time, go in opposite the trevally, and sway the false head in rhythm when the shark comes</b>.');
    if (s.probe) return s.probe.deep ? T('頭鑽進<b>深洞</b>裡找鰻魚……', 'Head deep in the <b>hole</b>, searching…') : T('鑽進岩縫找鰻魚……', 'Searching the crevice…');
    if (s.air < 30 && !s.breathing) return T('<b>氧氣快沒了！</b>海蛇用肺呼吸，快浮上海面換氣！', '<b>Air is running out!</b> Sea kraits breathe with lungs: swim up to the surface!');
    if (s.breathing && s.air < 95) return T('在海面<b>吸氣</b>～長長的肺吸飽了空氣，身體也會比較浮。', '<b>Breathing</b> at the surface~ the long lung fills with air, which also makes the body float more.');
    if (f && f.ready && f.den >= 0) return T(`鰺魚在<b>${sideWord(f.side)}邊的門口</b>等著，你從<b>${sideWord(1 - f.side)}邊</b>鑽進去，把鰻魚趕過去！`, `The trevally is waiting at the <b>${sideWord(f.side)} door</b>. Go in from the <b>${sideWord(1 - f.side)}</b> and chase the eel to it!`);
    if (f && Ls.fish) return T('鰺魚隊友正在找有鰻魚的岩縫……跟著牠！', 'Your trevally teammate is looking for a crevice with an eel… follow it!');
    if (s.speed > M.VMAX * 0.8) return T('游得好快！尾巴擺得越快，<b>用掉的氧氣越多</b>。', 'So fast! The faster the tail beats, the <b>more air you use</b>.');
    return T('找洞裡<b>發亮的眼睛</b>，游過去鑽進去！', 'Look for <b>glowing eyes</b> in a hole and dive in!');
  }
  function detectTalk() {
    if (dt2.stage === 'mimic') {
      const kind = curKind();
      if (dt2.answer === 'right') return kind === 'krait' ? T('沒錯，是<b>真的海蛇</b>！毒性很強，看到不要碰。', 'Yes, a <b>real sea krait</b>! Its venom is very strong, so never touch one.') : T('沒錯，是<b>冒牌貨</b>！斑竹花蛇鰻沒有毒，只是條紋長得像海蛇。', 'Yes, a <b>copycat</b>! The harlequin snake eel is harmless; it just has bands like a sea krait.');
      if (dt2.answer === 'wrong') return T('不對喔！再看一次<b>放大鏡</b>的線索：有鰭、有鰓的是魚，有鱗片、船槳尾巴的是蛇。', 'Not quite! Look at the <b>magnifier</b> clues again: fins and gills mean a fish; scales and a paddle tail mean a snake.');
      if (dt2.q === 1 && !dt2.clues.length) return T('<b>為什麼要假扮？</b>被海蛇毒過的掠食者會記得「這種條紋＝危險」，連沒毒的冒牌貨也一起放過。這叫<b>貝氏擬態</b>。點<b>🔍</b>找線索！', '<b>Why dress up?</b> A predator that has met a venomous sea krait remembers “these bands = danger” and leaves the harmless copycat alone too. This is <b>Batesian mimicry</b>. Tap <b>🔍</b> for clues!');
      if (!dt2.clues.length) return T('有一種沒有毒的魚，<b>偷學</b>海蛇的條紋來保護自己！點畫面上的<b>🔍 放大鏡</b>（頭、背、尾巴），找出線索再判斷。', 'A harmless fish <b>copies</b> the sea krait’s bands for protection! Tap the <b>🔍 magnifiers</b> (head, back, tail) to find clues, then decide.');
      return dt2.clues.map((c) => `${CLUE[kind][c].ico} ${L(CLUE[kind][c].fact)}`).join('<br>');
    }
    if (dt2.stage === 'sense') {
      const id = M.SENSE[dt2.sq].id;
      if (dt2.sPick !== null) return L(SENSE_TEXT[id].why);
      if (dt2.sWrong !== null) return T('再想想！海蛇在水裡和在陸地上，用的聞味道方法不一樣。', 'Think again! A sea krait smells differently in water and on land.');
      return dt2.sq === 0 ? T('海蛇有兩套聞味道的系統：鼻子裡的<b>主嗅覺</b>，和嘴巴上面、靠舌頭送味道的<b>犁鼻器</b>。在水裡和陸地上要切換！', 'Sea kraits have two smell systems: the <b>main smell system</b> in the nose, and the <b>vomeronasal organ</b> above the mouth, which the tongue feeds. They switch between water and land!') : `${SENSE_TEXT[id].ico} ${L(SENSE_TEXT[id].q)}`;
    }
    return T('<b>你是海蛇偵探！</b>看到條紋要多看一眼：有鰭和鰓的是魚，有鱗片、扁尾巴、要浮上去換氣的是海蛇。真的海蛇毒性很強，<b>在海邊看到不要碰</b>。', '<b>You are a sea krait detective!</b> Look twice at stripes: fins and gills mean a fish; scales, a flat tail and coming up to breathe mean a sea krait. Real sea kraits are highly venomous, so <b>never touch one at the beach</b>.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('海蛇紀錄卡', 'Sea krait record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { $('.lab')?.classList.toggle('free', tab === 'hunt' ? !(cg.stage === 'play' || cg.stage === 'ready') : true); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'hunt') {
      const Ls = lvNow(), top = unlockedLevel(), st = cg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐍 ${T('出發打獵！', 'Start hunting!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `${Ls.shark ? `<button class="cta hold fakebtn" id="fakebtn" type="button" ${cg.demo || cg.auto ? 'disabled' : ''}>🎭 ${T('擺假頭', 'False head')}</button>` : ''}
          <p class="hint">👆 ${T('在畫面上按住、拖曳，海蛇就游向你的手指；碰到洞口就會鑽進去。', 'Press and drag on the picture and the snake swims to your finger; touch a hole to dive in.')}${Ls.shark ? T(' 鯊魚來了，也可以直接點畫面擺假頭。', ' When the shark comes you can also tap the picture to sway the false head.') : ''}</p>
          <p class="keys">${T('鍵盤：方向鍵游泳', 'Keyboard: arrow keys to swim')}${Ls.shark ? T('、空白鍵擺假頭', ', Space for the false head') : ''}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('打獵成功！', 'Great hunt!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 抓到 ${Ls.goal} 隻　★ ${Ls.par} 秒內（你用了 ${cg.s.t.toFixed(1)} 秒）　★ 氧氣一直在 25% 以上（最低 ${Math.round(cg.s.minAir)}%）`, `★ Catch ${Ls.goal}　★ Within ${Ls.par} s (you took ${cg.s.t.toFixed(1)} s)　★ Air always above 25% (lowest ${Math.round(cg.s.minAir)}%)`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}${!cg.demo && cg.fresh && REC[cg.fresh] ? `<p class="small">🃏 ${T('拿到新的紀錄卡：', 'New record card: ')}<b>${REC[cg.fresh].ico} ${L(REC[cg.fresh].name)}</b>${T('（看下面）', ' (see below)')}</p>` : ''}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：海蛇偵探 →', 'Next: sea krait detective →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('detect'));
      const fb = $('#fakebtn');
      if (fb) { fb.addEventListener('pointerdown', (e) => { e.preventDefault(); fb.classList.add('down'); fakeTap(); }); const up = () => fb.classList.remove('down'); fb.addEventListener('pointerup', up); fb.addEventListener('pointercancel', up); fb.addEventListener('pointerleave', up); fb.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); fakeTap(); } }); fb.addEventListener('contextmenu', (e) => e.preventDefault()); }
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updateGame();
    } else {
      const st = dt2.stage, kind = curKind();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'mimic' ? `<fieldset class="quiz"><legend><i>1</i>${T('用放大鏡找線索', 'Look for clues')}</legend><div class="three">${M.CLUES.map((c) => `<button type="button" data-clue="${c}" class="${dt2.clues.includes(c) ? 'right' : ''}" ${dt2.answer === 'right' ? 'disabled' : ''}>🔍 ${L(CLUE_NAME[c])}</button>`).join('')}</div></fieldset>
          <fieldset class="quiz"><legend><i>2</i>${T('這是誰？', 'Who is it?')}</legend><div class="two">
            <button type="button" data-ans="krait" class="${dt2.answer === 'right' && kind === 'krait' ? 'right' : dt2.answer === 'wrong' && kind !== 'krait' ? 'wrong' : ''}" ${!dt2.clues.length || dt2.answer === 'right' ? 'disabled' : ''}>🐍 ${T('真的海蛇（有毒）', 'Real sea krait (venomous)')}</button>
            <button type="button" data-ans="eel" class="${dt2.answer === 'right' && kind === 'eel' ? 'right' : dt2.answer === 'wrong' && kind !== 'eel' ? 'wrong' : ''}" ${!dt2.clues.length || dt2.answer === 'right' ? 'disabled' : ''}>🎨 ${T('冒牌貨：斑竹花蛇鰻（沒毒）', 'Copycat: harlequin snake eel (harmless)')}</button></div>
            ${!dt2.clues.length ? `<p class="hint">${T('先找到至少一個線索，才能回答。', 'Find at least one clue before you answer.')}</p>` : ''}</fieldset>
          ${dt2.answer === 'right' ? `<button class="cta next" id="nextq" type="button">${dt2.q < M.SPECIMENS.length - 1 ? T('下一隻 →', 'Next animal →') : T('下一步：鼻子還是舌頭？ →', 'Next: nose or tongue? →')}</button>` : ''}` : ''}
        ${st === 'sense' ? (() => { const id = M.SENSE[dt2.sq].id, X = SENSE_TEXT[id]; return `<div class="case"><span class="big">${X.ico}</span><div><small>${T(`第 ${dt2.sq + 1} / ${M.SENSE.length} 題`, `Question ${dt2.sq + 1} / ${M.SENSE.length}`)}</small><b>${L(X.q)}</b></div></div>
          <fieldset class="quiz"><legend><i>?</i>${T('選一個', 'Pick one')}</legend>${X.a.map((a, i) => `<button type="button" data-sense="${i}" class="${dt2.sPick === i ? 'right' : dt2.sWrong === i ? 'wrong' : ''}" ${dt2.sPick !== null ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${dt2.sPick !== null ? `<button class="cta next" id="nextsense" type="button">${dt2.sq < M.SENSE.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}`; })() : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🕵️</span><b>${T('海蛇偵探', 'Sea krait detective')}</b><span>${T('分出真假、搞懂鼻子和舌頭！', 'Spotted the copycats and solved nose versus tongue!')}</span></div>
          <button class="ghost" id="again2" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${dt2.seen.size >= 3 ? 'done' : ''}">${T('用放大鏡看過頭、背、尾巴三種線索', 'Use the magnifier on head, back and tail')}<em>${Math.min(3, dt2.seen.size)} / 3</em></li>
          <li class="${detDone.mimic || st !== 'mimic' ? 'done' : ''}">${T('分出 6 隻真海蛇和冒牌貨', 'Sort 6 animals: real sea krait or copycat')}<em>${detDone.mimic || st !== 'mimic' ? 6 : dt2.right} / 6</em></li>
          <li class="${detDone.sense || st === 'done' ? 'done' : ''}">${T('鼻子還是舌頭？答對 3 題', 'Nose or tongue? Answer 3 questions')}<em>${detDone.sense || st === 'done' ? 3 : st === 'sense' ? dt2.sRight : 0} / 3</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-clue]').forEach((b) => { b.onclick = () => pickClue(b.dataset.clue); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(b.dataset.ans); });
      panel.querySelectorAll('[data-sense]').forEach((b) => { b.onclick = () => pickSense(+b.dataset.sense); });
      $('#nextq')?.addEventListener('click', nextSpecimen);
      $('#nextsense')?.addEventListener('click', nextSense);
      $('#again2')?.addEventListener('click', resetDetect);
      detectKey = ''; updateDetect();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  let gameKey = '', detectKey = '';
  function updateGame() {
    if (tab !== 'hunt' || !$('#talk')) return;
    const s = cg.s, talk = gameTalk();
    const key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#fakebtn')?.classList.toggle('alert', !!(s.probe && s.shark.on && !s.shark.fled));
    canvas?.setAttribute('aria-label', T(`珊瑚礁。${L(LEVEL_TEXT[lvNow().id].name)}：抓到 ${s.catches} / ${lvNow().goal} 隻，氧氣 ${Math.round(s.air)}%。`, `A coral reef. ${L(LEVEL_TEXT[lvNow().id].name)}: caught ${s.catches} of ${lvNow().goal}, air ${Math.round(s.air)}%.`));
  }
  function updateDetect() {
    if (tab !== 'detect' || !$('#talk')) return;
    const talk = detectTalk(), key = `${talk}|${lang}`;
    if (key === detectKey) return; detectKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', dt2.stage === 'mimic' ? T('一隻有黑色條紋的動物，可以用放大鏡看頭、背和尾巴。', 'A banded animal; use the magnifier on its head, back and tail.') : T('海蛇的聞味道問題。', 'A question about how sea kraits smell.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; fit();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', 'Experiment game')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('船槳尾巴 × 獵殺聯盟 × 假頭', 'Paddle tail × hunting crew × false head')}</p>
          <h1>${T('海蛇<em>獵殺聯盟</em>', 'Sea krait <em>hunting crew</em>')}</h1>
          <p class="sub">${T('黃唇青斑海蛇有一條像船槳的扁尾巴，會跟鰺魚組隊打獵，還會把尾巴假裝成另一顆頭！當一條海蛇：鑽岩縫、找隊友、騙走鯊魚，別忘了浮上去換氣。', 'The yellow-lipped sea krait has a flat, paddle-like tail, hunts in a team with trevally, and can even pretend its tail is a second head! Be a sea krait: search the crevices, team up, fool the shark, and remember to come up for air.')}</p>
          <p class="safety" role="note">⚠️ ${T('海蛇個性溫和，但<b>毒性非常強</b>。在海邊或潛水時看到海蛇，<b>不要摸、不要抓</b>，慢慢離開，告訴大人。', 'Sea kraits are calm, but their <b>venom is extremely strong</b>. If you see one at the beach or while diving, <b>do not touch or catch it</b>: move away slowly and tell a grown-up.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">🐍 ${T('獵殺聯盟', 'Hunting crew')}<small>${T('船槳尾巴、隊友、假頭', 'Paddle tail, teammates, false head')}</small></span></button>
          <button type="button" role="tab" data-tab="detect" aria-selected="${tab === 'detect'}"><span class="n">2</span><span class="t">🕵️ ${T('海蛇偵探', 'Sea krait detective')}<small>${T('冒牌貨、鼻子和舌頭', 'Copycats, nose and tongue')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('海蛇的三個祕密', 'Three secrets of the sea krait')}</h2>
          <div class="steps">
            <article><div class="ico">🌀</div><h3>${T('船槳尾巴', 'A paddle for a tail')}</h3><p>${T('海蛇身體後段和尾巴<b>扁扁的</b>，像船槳。肌肉讓尾巴左右撥水、把水<b>往後推</b>，水就把海蛇<b>往前推</b>（作用力與反作用力）。擺得越快，肌肉要用越多力氣和氧氣，水不會免費推你。扁尾巴在水裡很棒，在陸地上爬就比較慢。', 'The back of a sea krait’s body and its tail are <b>flattened</b> like a paddle. Muscles sweep the tail from side to side and push water <b>backwards</b>, so the water pushes the snake <b>forwards</b> (action and reaction). Faster beats cost more muscle work and air: the water never pushes you for free. A flat tail is great in water but slower for crawling on land.')}</p></article>
            <article><div class="ico">🐟</div><h3>${T('異業結盟', 'Teaming up with fish')}</h3><p>${T('海蛇身體細長，可以<b>鑽進窄窄的岩縫</b>，用很強的毒液一下子讓鰻魚和小魚不能動；可是在外面追不快。鰺魚和羊魚游得快，卻鑽不進洞。牠們一起打獵：<b>海蛇把獵物趕出來，魚在洞口接住</b>。', 'A sea krait is long and thin, so it can <b>slide into narrow crevices</b> and stop eels and small fish in an instant with its powerful venom, but it is slow in open water. Trevally and goatfish are fast but cannot fit in the holes. Hunting together, <b>the snake flushes prey out and the fish catch it at the door</b>.')}</p></article>
            <article><div class="ico">🎭</div><h3>${T('假頭和冒牌貨', 'False heads and copycats')}</h3><p>${T('頭鑽進洞裡時，看不到後面。黃唇青斑海蛇的尾巴尖和頭一樣有<b>黃色馬蹄形花紋</b>，把扁尾巴扭過來慢慢擺，就像另一顆頭（<b>自我擬態</b>）。沒有毒的<b>斑竹花蛇鰻</b>也長得像海蛇，讓掠食者不敢吃（<b>貝氏擬態</b>）。', 'With its head in a hole, the snake cannot see behind it. The yellow-lipped sea krait’s tail tip has the same <b>yellow horseshoe mark</b> as its head, so twisting the flat tail round and swaying it looks like a second head (<b>automimicry</b>). The harmless <b>harlequin snake eel</b> looks like a sea krait too, so predators leave it alone (<b>Batesian mimicry</b>).')}</p></article>
          </div>
          <p class="more">${T('扁尾海蛇是<b>半水生</b>的：在海裡打獵，卻要回到陸地上消化、脫皮、休息和產卵。牠用很長的<b>肺</b>呼吸，要浮上海面換氣，肺裡的空氣也像浮力背心。牠有兩套聞味道的系統：鼻子裡聞空氣的<b>主嗅覺</b>，和靠舌頭送味道的<b>犁鼻器</b>，在水裡、陸地上都派得上用場。', 'Sea kraits are <b>amphibious</b>: they hunt in the sea but return to land to digest, shed their skin, rest and lay eggs. They breathe with a very long <b>lung</b>, coming up to the surface for air, and the air inside works a bit like a buoyancy vest. They have two smell systems: the <b>main olfactory system</b> in the nose for smelling air, and the <b>vomeronasal organ</b>, fed by the tongue, which works in water and on land.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：船槳尾巴、跟鰺魚和羊魚的跨物種獵殺聯盟、尾巴假裝成頭的騙術、在陸地和海洋之間切換的嗅覺，還有偷學海蛇外表的斑竹花蛇鰻。', 'This experiment game goes with this episode of Science Good Listen: the paddle tail, the cross-species hunting alliance with trevally and goatfish, the false-head trick, switching senses between land and sea, and the harlequin snake eel that copies the sea krait’s look.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🐋 ${T('逛逛深海島', 'Visit Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); gameKey = ''; detectKey = '';
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const at = (e) => { const r = canvas.getBoundingClientRect(); return { x: clamp(wx(e.clientX - r.left), 0, W), y: clamp(wy(e.clientY - r.top), SURF - 20, FLOOR) }; };
    canvas.onpointerdown = (e) => {
      if (tab === 'hunt') {
        if (cg.stage === 'ready') { startGame(); }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        ac(); e.preventDefault();
        if (cg.s.probe) { fakeTap(); return; }
        cg.holding = true; cg.target = at(e);
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      } else if (dt2.stage === 'mimic') {
        const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top), P = specimenPts(curKind());
        for (const c of M.CLUES) { const p = hotPos(P, c); if (Math.hypot(p.x - x, p.y - y) < 48) { pickClue(c); break; } }
      }
    };
    canvas.onpointermove = (e) => { if (tab === 'hunt' && cg.holding && cg.stage === 'play') cg.target = at(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.holding = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || tab !== 'hunt') return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .links, #grown')) return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      if (KEYS[e.key]) { cg.keys[KEYS[e.key]] = true; cg.target = null; e.preventDefault(); }
      else if ((e.key === ' ' || e.key === 'Enter') && !t.closest?.('#fakebtn')) { if (!e.repeat) fakeTap(); e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (KEYS[e.key]) cg.keys[KEYS[e.key]] = false; });
  window.addEventListener('blur', () => { cg.keys = {}; cg.holding = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 一開始就排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    world();
    if (tab === 'hunt') { stepGame(dt); camX += (M.head(cg.s).x - camX) * Math.min(1, dt * 2.5); fit(); world(); drawGame(); }
    else { stepParts(dt); drawDetect(); updateDetect(); }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__seapadd = { cg, dt2, M, startGame, retry, demo, fakeTap, selectLevel, setTab, pickClue, answer, nextSpecimen, pickSense, nextSense, resetDetect, play(i) { if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); cg.auto = true; startGame(); }, get cam() { return cam; }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
