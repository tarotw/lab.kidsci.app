'use strict';
// 哺乳動物大爆發——在恐龍腳下求生、撐過小行星撞擊、變成蝙蝠和龍王鯨（哺乳動物求生記），再把動物分進生寶寶的三大流派。
// 規則和數字來自 mammalboom-model.js。
(() => {
  const C = window.CONFIG, M = window.MammalboomModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'survive';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    night: { ico: '🌙', name: ['恐龍腳下的夜晚', 'A night under the dinosaurs'], short: ['恐龍腳下', 'Dino feet'], era: ['大約 2 億年前', 'About 200 million years ago'] },
    repeno: { ico: '🦡', name: ['爬獸的大餐', "Repenomamus's feast"], short: ['爬獸', 'Repeno'], era: ['1.25 億年前・遼寧', '125 million years ago, Liaoning'] },
    impact: { ico: '☄️', name: ['小行星撞擊', 'The asteroid'], short: ['撞擊', 'Asteroid'], era: ['6,600 萬年前', '66 million years ago'] },
    bat: { ico: '🦇', name: ['飛上夜空', 'Into the night sky'], short: ['蝙蝠', 'Bat'], era: ['大約 5,000 萬年前', 'About 50 million years ago'] },
    whale: { ico: '🐋', name: ['回到海洋：龍王鯨', 'Back to the sea: Basilosaurus'], short: ['龍王鯨', 'Whale'], era: ['大約 4,000 萬年前・埃及', 'About 40 million years ago, Egypt'] },
  };
  const FOOD = { night: '🐛', repeno: '🦖', impact: '🌰', bat: '🦋', whale: '🐟' };
  const READY = {
    night: ['你是一隻小小的早期哺乳動物！<b>手指拖到哪裡，牠就跑到哪裡</b>。身體是<b>恆溫</b>的，一直在燒能量，要一直吃<b>蟲</b>。看到<b>影子</b>就閃開；吃到<b>綠線</b>以後，往下拉<b>躲進洞</b>睡覺。天亮前要回家！', 'You are a tiny early mammal! <b>It runs wherever you drag your finger.</b> Its body is <b>warm-blooded</b> and burns energy all the time, so keep eating <b>bugs</b>. Dodge the <b>shadows</b>; once you reach the <b>green line</b>, drag down to <b>dive into a burrow</b> and sleep. Be home before sunrise!'],
    repeno: ['1.25 億年前的遼寧，你是大一點的<b>爬獸</b>。身體大，要吃的東西多，小蟲<b>只是點心</b>！把<b>小鸚鵡嘴龍</b>逼到牆邊，牠<b>嚇呆</b>的時候抓住牠。', 'Liaoning, 125 million years ago: you are a bigger <b>Repenomamus</b>. A big body needs lots of food, and bugs are <b>just a snack</b>! Chase a <b>baby Psittacosaurus</b> against a wall and grab it while it <b>freezes</b>.'],
    impact: ['6,600 萬年前，天上有一顆<b>小行星</b>……一看到<b>閃光</b>，馬上<b>躲進洞</b>！熱浪過後還有<b>火球</b>，冬天又冷又暗、食物很少。撐到太陽回來！', '66 million years ago, there is an <b>asteroid</b> in the sky… The moment you see the <b>flash</b>, <b>dive into a burrow</b>! After the heat come <b>fireballs</b>, then a cold, dark winter with little food. Hold on until the Sun comes back!'],
    bat: ['恐龍消失了，哺乳動物<b>大爆發</b>！你變成<b>蝙蝠</b>，用手指間的<b>翼膜</b>飛。晚上黑漆漆的：<b>點一下畫面</b>（或按 📣）叫一聲，回聲會讓蛾和樹枝亮起來。小心<b>貓頭鷹</b>的黃眼睛！', 'The dinosaurs are gone and mammals <b>boom</b>! You become a <b>bat</b>, flying on the <b>skin between your fingers</b>. It is pitch dark: <b>tap the screen</b> (or 📣) to call, and the echoes light up moths and branches. Watch out for an <b>owl’s</b> yellow eyes!'],
    whale: ['最後一關，真實的化石：你是<b>龍王鯨</b>，身上還有<b>小小的後腳</b>。魚大多在<b>深的地方</b>，可是鯨用<b>肺</b>呼吸，氧氣快用完就要<b>浮到海面</b>換氣！', 'Last level, a real fossil: you are <b>Basilosaurus</b>, still with <b>tiny hind legs</b>. Most fish are <b>deep down</b>, but whales breathe with <b>lungs</b>, so when oxygen runs low, <b>swim up to the surface</b>!'],
  };
  const FAIL = {
    stomp: ['<b>扁掉了！</b>恐龍的大腳踩下來了。', '<b>Squashed flat!</b> A huge dinosaur foot came down.'],
    day: ['<b>天亮了，你還在外面！</b>白天出來的恐龍看到你了。', '<b>It is morning and you are still outside!</b> A daytime dinosaur spotted you.'],
    hungry: ['<b>肚子不夠飽，撐不過白天！</b>恆溫的身體連睡覺都在用能量。', '<b>Not full enough to last the day!</b> A warm-blooded body uses energy even while it sleeps.'],
    starve: ['<b>能量用光了！</b>恆溫動物要一直吃東西，才有力氣保持溫暖。', '<b>Out of energy!</b> Warm-blooded animals must keep eating to stay warm.'],
    starveBat: ['<b>飛不動了！</b>拍翅膀飛行很耗能量，撞到樹枝又更累。', '<b>Too tired to fly!</b> Flapping uses lots of energy, and bumping into branches makes it worse.'],
    burn: ['<b>好燙！</b>撞擊後的熱浪和火球，在地面上非常危險。', '<b>Too hot!</b> The heat and fireballs after the impact are deadly above ground.'],
    owl: ['<b>被貓頭鷹抓走了！</b>', '<b>An owl grabbed you!</b>'],
    dawn: ['<b>天亮了，蛾都躲起來了！</b>沒吃飽的蝙蝠要餓肚子。', '<b>Dawn came and the moths have hidden!</b> The bat goes hungry.'],
    air: ['<b>氧氣用完了！</b>鯨跟我們一樣用肺呼吸，不能在水裡吸氣。', '<b>Out of oxygen!</b> Like us, whales breathe with lungs and cannot breathe underwater.'],
    time: ['<b>時間到了，魚不夠多！</b>', '<b>Time is up, not enough fish!</b>'],
  };
  const FIX = {
    stomp: ['改進：看到地上的<b>影子</b>就快跑開，或往下拉<b>躲進洞</b>。', 'Fix: when you see a <b>shadow</b>, run out of it, or drag down to <b>hide in a burrow</b>.'],
    day: ['改進：天空變亮之前回到<b>洞</b>裡。左上角有天亮倒數。', 'Fix: get back into a <b>burrow</b> before the sky turns light. The sunrise countdown is top left.'],
    hungry: ['改進：多吃幾隻，能量到<b>綠線</b>再回洞。', 'Fix: eat more, and only go home when energy passes the <b>green line</b>.'],
    starve: ['改進：一直找東西吃，別停太久。', 'Fix: keep looking for food and do not stop for long.'],
    starveBat: ['改進：<b>叫一聲</b>看清楚樹枝在哪裡，繞過去。', 'Fix: <b>call</b> to see where the branches are, and fly around them.'],
    burn: ['改進：一看到閃光就<b>躲進洞</b>，等熱浪過去；火球的<b>影子</b>也要閃開。', 'Fix: <b>hide in a burrow</b> as soon as you see the flash and wait for the heat to pass; dodge fireball <b>shadows</b> too.'],
    owl: ['改進：看到<b>黃眼睛</b>就一直飛、別停下來，牠會衝向你剛剛的位置。', 'Fix: when you see <b>yellow eyes</b>, keep flying and do not stop. The owl dives at where you just were.'],
    dawn: ['改進：常常<b>叫一聲</b>（點一下畫面），回聲會告訴你蛾在哪裡。', 'Fix: <b>call</b> often (tap the screen). The echoes tell you where the moths are.'],
    air: ['改進：氧氣條變<b>黃色</b>就往上游，頭到海面就會換氣。', 'Fix: when the oxygen bar turns <b>yellow</b>, swim up; your head at the surface refills it.'],
    time: ['改進：魚大多在<b>深的地方</b>。吸飽氣，再一口氣潛下去。', 'Fix: most fish are <b>deep down</b>. Fill up with air, then dive in one go.'],
  };
  const WIN = {
    night: ['<b>吃飽回洞睡覺了！</b>最早的哺乳動物（像摩爾根獸）可能就是這樣：小小的，晚上出來找蟲，白天躲起來。', '<b>Full and asleep in the burrow!</b> The first mammals (like Morganucodon) probably lived like this: tiny, out at night for bugs, hidden by day.'],
    repeno: ['<b>你是爬獸！</b>遼寧有一塊爬獸化石，肚子裡真的有一隻小鸚鵡嘴龍的骨頭。哺乳動物也會吃恐龍！', '<b>You are Repenomamus!</b> A fossil from Liaoning really has the bones of a baby Psittacosaurus in its stomach. Mammals ate dinosaurs too!'],
    impact: ['<b>你撐過大滅絕了！</b>大恐龍都不見了（鳥是活下來的恐龍）。活下來的哺乳動物大多很小、躲在地下、吃蟲和種子。接下來，哺乳動物要<b>大爆發</b>了！', '<b>You survived the mass extinction!</b> The big dinosaurs are gone (birds are the dinosaurs that lived on). Most surviving mammals were small, hid underground and ate bugs and seeds. Next: the <b>mammal boom</b>!'],
    bat: ['<b>你是夜空的獵人！</b>蝙蝠是唯一真的會飛的哺乳動物，手指之間的皮膜就是翅膀。', '<b>You are a hunter of the night sky!</b> Bats are the only mammals that truly fly; the skin between their fingers is their wing.'],
    whale: ['<b>你是龍王鯨！</b>1989 年，科學家在埃及的鯨魚谷找到龍王鯨小小的後腳和腳趾：鯨的祖先原本住在陸地上！', '<b>You are Basilosaurus!</b> In 1989 scientists found its tiny hind legs and toes in Egypt’s Whale Valley: the ancestors of whales lived on land!'],
  };
  const REC = {
    morgan: { ico: '🐭', date: ['2.05 億年前', '205 million years ago'], name: ['摩爾根獸', 'Morganucodon'], text: ['常被當成最早的哺乳動物之一，最老的牙齒化石大約 2.05 億年前。牠小小的，喜歡吃甲蟲這類硬殼的蟲。', 'Often called one of the first mammals; its oldest teeth are about 205 million years old. It was tiny and liked hard-shelled bugs such as beetles.'], how: ['過第 1 關', 'Clear level 1'] },
    repeno: { ico: '🦡', date: ['1.25 億年前', '125 million years ago'], name: ['吃恐龍的爬獸', 'Dino-eating Repenomamus'], text: ['遼寧的爬獸化石，肚子裡有一隻小鸚鵡嘴龍的骨頭（2005 年發表）。是抓來的還是撿來吃的，科學家還不確定。', 'A Repenomamus fossil from Liaoning has the bones of a baby Psittacosaurus in its stomach (published 2005). Scientists are not sure whether it caught or scavenged it.'], how: ['過第 2 關', 'Clear level 2'] },
    impact: { ico: '☄️', date: ['6,600 萬年前', '66 million years ago'], name: ['小行星撞擊', 'The asteroid impact'], text: ['小行星撞上現在的墨西哥，大恐龍都滅絕了。活下來的哺乳動物大多很小；撞擊後大約 10 萬年，哺乳動物的種類就變成兩倍。', 'An asteroid hit what is now Mexico and the big dinosaurs died out. Most surviving mammals were small; about 100,000 years later there were twice as many kinds of mammals.'], how: ['過第 3 關', 'Clear level 3'] },
    bat: { ico: '🦇', date: ['5,250 萬年前', '52.5 million years ago'], name: ['芬氏爪蝠', 'Onychonycteris'], text: ['美國懷俄明州找到的早期蝙蝠，已經會飛，但耳朵可能還不太會回聲定位：先學會飛，後學會回聲！', 'An early bat from Wyoming. It could already fly, but its ears suggest it could not echolocate well yet: flying came first, echoes later!'], how: ['過第 4 關', 'Clear level 4'] },
    whale: { ico: '🐋', date: ['1989 年發現', 'Found in 1989'], name: ['龍王鯨的後腳', "Basilosaurus's legs"], text: ['埃及鯨魚谷的龍王鯨大約 4,000 萬年前住在海裡，身上還有小小的後腳和腳趾，證明鯨的祖先住在陸地上。', 'Basilosaurus lived in the sea about 40 million years ago in what is now Egypt’s Whale Valley. It still had tiny hind legs and toes, proof that whales’ ancestors lived on land.'], how: ['過第 5 關', 'Clear level 5'] },
    fight: { ico: '🌋', date: ['1.25 億年前', '125 million years ago'], name: ['打到一半的化石', 'The frozen fight'], text: ['一隻爬獸咬住比牠大的鸚鵡嘴龍，兩隻一起被火山泥流埋住（2023 年發表）。失敗的那一刻，也變成了化石證據！', 'A Repenomamus biting a bigger Psittacosaurus, both buried by a volcanic mudflow (published 2023). Even a moment of failure became fossil evidence!'], how: ['失敗一次', 'Fail once'] },
    platypus: { ico: '🥚', date: ['現在・澳洲', 'Today, Australia'], name: ['會下蛋的鴨嘴獸', 'The egg-laying platypus'], text: ['鴨嘴獸是會下蛋的哺乳動物！寶寶孵出來以後，舔媽媽皮膚滲出來的奶。', 'The platypus is a mammal that lays eggs! The hatchlings lick milk that seeps from their mother’s skin.'], how: ['分完生寶寶三大流派', 'Sort the three ways to have babies'] },
  };
  const ANI = {
    platypus: { name: ['鴨嘴獸', 'Platypus'], fact: ['<b>鴨嘴獸會下蛋！</b>蛋大約 10 天孵化，寶寶舔媽媽皮膚滲出來的奶（牠沒有乳頭）。', '<b>The platypus lays eggs!</b> They hatch in about 10 days, and the babies lick milk from their mother’s skin (she has no nipples).'] },
    echidna: { name: ['針鼴', 'Echidna'], fact: ['<b>針鼴也會下蛋！</b>媽媽把蛋放在暫時的育兒袋裡孵。鴨嘴獸和針鼴都是<b>單孔類</b>。', '<b>Echidnas lay eggs too!</b> The mother keeps the egg in a temporary pouch. Platypuses and echidnas are <b>monotremes</b>.'] },
    kangaroo: { ico: '🦘', name: ['袋鼠', 'Kangaroo'], fact: ['<b>紅袋鼠寶寶剛出生不到 1 公克</b>，像一顆軟糖、花生米那麼小，自己爬進育兒袋喝奶長大。', '<b>A newborn red kangaroo weighs under a gram</b>, about the size of a jellybean, and crawls into the pouch by itself to drink milk and grow.'] },
    wombat: { name: ['袋熊', 'Wombat'], fact: ['<b>袋熊的育兒袋開口朝後面！</b>牠很會挖洞，這樣土才不會跑進育兒袋裡。', '<b>A wombat’s pouch opens backwards!</b> Wombats dig a lot, and this keeps soil out of the pouch.'] },
    koala: { ico: '🐨', name: ['無尾熊', 'Koala'], fact: ['<b>無尾熊寶寶也在育兒袋裡長大</b>，袋鼠、袋熊、無尾熊都是<b>有袋類</b>。', '<b>Koala babies grow in a pouch too.</b> Kangaroos, wombats and koalas are <b>marsupials</b>.'] },
    elephant: { ico: '🐘', name: ['大象', 'Elephant'], fact: ['<b>大象寶寶在媽媽肚子裡長大約 22 個月</b>才出生，是懷孕最久的哺乳動物，一出生就會站起來走路。', '<b>A baby elephant grows inside its mother for about 22 months</b>, the longest pregnancy of any mammal, and can stand and walk soon after birth.'] },
    bat: { ico: '🦇', name: ['蝙蝠', 'Bat'], fact: ['<b>蝙蝠寶寶在媽媽肚子裡長大。</b>蝙蝠是唯一真的會飛的哺乳動物。', '<b>Baby bats grow inside their mothers.</b> Bats are the only mammals that truly fly.'] },
    whale: { ico: '🐋', name: ['鯨', 'Whale'], fact: ['<b>鯨寶寶在媽媽肚子裡長大</b>，在海裡出生，一出生就要游到海面換氣。', '<b>Whale calves grow inside their mothers</b> and are born in the sea; the first thing they do is swim up to breathe.'] },
    gibbon: { name: ['長臂猿', 'Gibbon'], fact: ['<b>長臂猿寶寶在媽媽肚子裡長大。</b>牠的手腕有<b>球窩關節</b>，可以抓著樹枝轉來轉去、盪很遠。', '<b>Gibbon babies grow inside their mothers.</b> Their wrists have a <b>ball-and-socket joint</b>, so they can swivel around a branch and swing a long way.'] },
  };
  const GROUP_TEXT = {
    egg: { ico: '🥚', name: ['下蛋', 'Lay eggs'], sci: ['單孔類', 'Monotremes'], hint: ['牠的寶寶是從<b>蛋</b>裡孵出來的喔！', 'Its babies hatch from <b>eggs</b>!'] },
    pouch: { ico: '👝', name: ['育兒袋', 'Pouch'], sci: ['有袋類', 'Marsupials'], hint: ['牠的寶寶出生時很小很小，要爬進媽媽的<b>育兒袋</b>長大。', 'Its babies are born tiny and crawl into their mother’s <b>pouch</b> to grow.'] },
    belly: { ico: '🤰', name: ['肚子裡長大', 'Grow inside'], sci: ['胎盤類', 'Placentals'], hint: ['牠的寶寶在<b>媽媽肚子裡</b>長得比較大才出生，沒有育兒袋。', 'Its babies grow big <b>inside the mother</b> before birth, with no pouch.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-mammalboom-records', []).filter((k) => REC[k]);
  let best = load('kidsci-mammalboom-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let sortDone = load('kidsci-mammalboom-sort', {}); if (typeof sortDone !== 'object' || !sortDone) sortDone = {};
  const unlockedLevel = () => { let i = 0; while (i < M.LEVELS.length - 1 && (best[i] || 0) > 0) i++; return i; };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, ptr: { sx: 0, sy: 0, on: false, has: false, down: 0, dx: 0, dy: 0 }, keys: { x: 0, y: 0 }, held: { x: 0, up: false }, tgt: null, endT: 0, fresh: null, showRec: null, tries: 1, stars: 0, newBest: false, hidOnce: false, pinged: false, trail: [], flash: 0, seed: 1 };
  const so = { order: [], i: 0, placed: { egg: [], pouch: [], belly: [] }, mistakes: 0, wrong: null, fact: null, drag: null, fly: null, pulse: {}, shake: 0, done: false };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-mammalboom-records', records);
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
        comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6;
        audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        let lo = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; lo = (lo + 0.02 * w) / 1.02; d[i] = lo * 3.2 + w * 0.25; }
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
  const pop = (f = 520, g = 0.14) => tone('sine', f, f * 0.4, 0.18, g);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (p) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } };
  function boom(power = 1) {
    burst('highpass', 1600, 400, 0.15, 0.4 * power, 0, 0.5);
    tone('sine', 120, 28, 0.9 + power * 1.4, 1.0 * power);
    burst('lowpass', 800, 60, 1.4 + power * 2.4, 0.9 * power, 0.01);
    buzz(power > 0.7 ? [200, 60, 140, 60, 300] : 90);
  }
  const SFX = {
    eat: (k) => { tone('square', k === 'baby' ? 300 : 700, k === 'baby' ? 180 : 420, 0.09, 0.08); setTimeout(() => tone('square', k === 'baby' ? 260 : 620, 300, 0.08, 0.07), 70); },
    stomp: () => { tone('sine', 90, 30, 0.5, 0.5); burst('lowpass', 500, 60, 0.5, 0.45); buzz(60); },
    fireland: () => { burst('bandpass', 1400, 200, 0.4, 0.3); tone('sine', 160, 50, 0.3, 0.25); },
    hide: () => tone('triangle', 520, 160, 0.22, 0.12),
    out: () => tone('triangle', 200, 600, 0.18, 0.1),
    impact: () => { boom(1); },
    heat: () => burst('lowpass', 1200, 300, 3, 0.35),
    winter: () => tone('sine', 300, 150, 1.2, 0.08),
    sun: () => { ding(); setTimeout(() => ding(), 300); },
    ping: () => { tone('sine', 3200, 1900, 0.1, 0.09); },
    echo: () => tone('sine', 2400, 2300, 0.05, 0.03),
    hoot: () => { tone('sine', 420, 380, 0.35, 0.16); tone('sine', 400, 360, 0.5, 0.14, 0.45); },
    swoop: () => burst('bandpass', 600, 2400, 0.5, 0.25, 0, 1.2),
    bonk: () => { tone('square', 160, 90, 0.12, 0.14); buzz(40); },
    blow: () => burst('highpass', 2500, 900, 0.55, 0.3),
    scared: () => tone('square', 900, 1400, 0.12, 0.06),
    hop: () => tone('sine', 300, 900, 0.2, 0.08),
  };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let cam = { s: 1, ox: 0, oy: 0 };
  // 每一種玩法看到的高度範圍（世界座標）：地面的關卡不用看那麼多天空
  const VIEW_Y = { land: [92, 452], air: [26, 408], water: [0, 452], sort: [0, 460] };
  // 手機很窄：放大一點，鏡頭跟著主角左右移動（看到 450 格寬）
  let camX = 0;
  function fit(dt = 0) {
    const [y0, y1] = VIEW_Y[tab === 'survive' ? M.LEVELS[cg.lv].medium : 'sort'], h = y1 - y0;
    const scroll = tab === 'survive' && cw < 560;
    const s = scroll ? Math.min(ch / h, cw / 450) : Math.min(cw / M.W, ch / h), spare = ch - h * s;
    const visW = cw / s;
    if (scroll && visW < M.W) {
      const want = clamp(cg.s.x - visW / 2, 0, M.W - visW);
      camX = dt > 0 && !reduce ? camX + (want - camX) * Math.min(1, dt * 4) : want;
      camX = clamp(camX, 0, M.W - visW);
    } else camX = -(cw - M.W * s) / 2 / s;
    cam = { s, ox: -camX * s, oy: (spare > 0 ? Math.max(spare / 2, Math.min(spare, 68)) : 0) - y0 * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); fit();
  }
  function world() { const j = shake > 0 ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  // 世界座標左右兩邊多畫一些（寬螢幕會看到）
  const X0 = () => wx(0) - 20, X1 = () => wx(cw) + 20, Y0 = () => wy(0) - 20, Y1 = () => wy(ch) + 20;
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 800, outline = 'rgba(8,16,30,.85)', at = 'world' } = {}) {
    const px = at === 'world' ? sx(x) : x, py = at === 'world' ? sy(y) : y;
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width;
    const lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const cx = clamp(px, lo, Math.max(lo, hi));
    ctx.lineWidth = 4; ctx.strokeStyle = outline; ctx.strokeText(text, cx, py);
    ctx.fillStyle = color; ctx.fillText(text, cx, py);
    world();
  }
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    if (big) el.className = 'big';
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${clamp(sy(y), 60, ch - 30)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random() * 0.6, r: rnd(0.5, 1.6), w: rnd(6.28) }));
  function skyGrad(top, low, y0 = 0, y1 = 1) {
    screen();
    const g = ctx.createLinearGradient(0, ch * y0, 0, ch * y1);
    g.addColorStop(0, top); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function stars(alpha) {
    if (alpha <= 0.02) return;
    screen();
    for (const st of STARS) { ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + st.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.x * cw, st.y * ch, st.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }
  const lerpC = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join(',')})`;

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust' || p.kind === 'smoke') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 14; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark' || p.kind === 'crumb') p.vy += 260 * dt;
      else if (p.kind === 'bubble') { p.vy -= 30 * dt; p.x += Math.sin(time * 6 + p.rot) * 10 * dt; }
      else if (p.kind === 'spray') p.vy += 200 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 1.6);
      if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '150,120,90'},${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'smoke') { ctx.fillStyle = `rgba(60,56,60,${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#ffd36b'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'crumb') { ctx.fillStyle = p.col || '#7a5230'; ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
      else if (p.kind === 'bubble') { ctx.strokeStyle = 'rgba(220,245,255,.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'spray') { ctx.fillStyle = 'rgba(230,248,255,.9)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'ash') { ctx.fillStyle = `rgba(${p.col || '200,190,185'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
  }
  function dust(x, y, n = 16, col) { for (let i = 0; i < n; i++) puff(x + rnd(-20, 20), y - rnd(4), rnd(-120, 120), rnd(-60, -5), 'dust', rnd(5, 10), rnd(0.5, 1.1), col); }

  // ---------- 畫動物 ----------
  /** 小小的哺乳動物（scale 1 ≈ 摩爾根獸）：尖鼻子、鬍鬚、細尾巴。pose：run／flat／sleep／burnt／dizzy */
  function drawShrew(x, y, face, k, pose = 'run', fur = ['#a58a74', '#d9c6b2']) {
    ctx.save(); ctx.translate(x, y); ctx.scale(face * k, k);
    if (pose === 'flat') ctx.scale(1.6, 0.32);
    const leg = pose === 'run' ? Math.sin(time * 22) * 3 : 0;
    ctx.strokeStyle = pose === 'burnt' ? '#333' : '#c79a86'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, 2); ctx.quadraticCurveTo(-26, -2, -30, 6 + Math.sin(time * 6) * 2); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.strokeStyle = pose === 'burnt' ? '#222' : '#7c6452';
    for (const [lx, d] of [[-8, 1], [7, -1]]) { ctx.beginPath(); ctx.moveTo(lx, 6); ctx.lineTo(lx + leg * d, 13); ctx.stroke(); }
    ctx.fillStyle = pose === 'burnt' ? '#3a332e' : fur[0];
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = pose === 'burnt' ? '#4a423c' : fur[1]; ctx.beginPath(); ctx.ellipse(2, 4, 11, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = pose === 'burnt' ? '#3a332e' : fur[0];
    ctx.beginPath(); ctx.moveTo(10, -7); ctx.quadraticCurveTo(22, -6, 27, 1); ctx.quadraticCurveTo(20, 6, 10, 6); ctx.fill();
    ctx.fillStyle = '#e9a0a6'; ctx.beginPath(); ctx.arc(27, 1, 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = pose === 'burnt' ? '#4a423c' : '#c9a896'; ctx.beginPath(); ctx.ellipse(10, -9, 4, 5, -0.3, 0, 7); ctx.fill();
    if (pose === 'sleep' || pose === 'flat') { ctx.strokeStyle = '#2a1d17'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(14, -3); ctx.lineTo(19, -3); ctx.stroke(); }
    else if (pose === 'dizzy') { ctx.strokeStyle = '#2a1d17'; ctx.lineWidth = 1.4; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(15 + d * 2, -5); ctx.lineTo(19 - d * 2, -1); ctx.stroke(); } }
    else { ctx.fillStyle = '#16100c'; ctx.beginPath(); ctx.arc(17, -3, 2.6, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(17.8, -3.8, 0.9, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.8;
    for (const a of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.moveTo(24, 1); ctx.lineTo(24 + Math.cos(a) * 11, 1 + Math.sin(a) * 9 - 2); ctx.stroke(); }
    if (pose === 'burnt') { ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5; for (let i = -10; i <= 10; i += 5) { ctx.beginPath(); ctx.moveTo(i, -9); ctx.lineTo(i + 2, -15); ctx.lineTo(i - 1, -19); ctx.stroke(); } }
    ctx.restore();
  }
  /** 小鸚鵡嘴龍：小小的、有鸚鵡一樣的嘴 */
  function drawBaby(b) {
    const hop = b.dash > 0 ? Math.sin(Math.PI * (1 - b.dash / 0.75)) * 46 : 0, shiver = b.freeze > 0 ? Math.sin(time * 60) * 1.6 : 0;
    const face = b.vx ? Math.sign(b.vx) : b.dir;
    ctx.save(); ctx.translate(b.x + shiver, b.y - hop); ctx.scale(face * 1.25, 1.25);
    ctx.fillStyle = '#9db36a';
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-26, -2, -30, 6); ctx.quadraticCurveTo(-20, 4, -8, 6); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-2, 0, 13, 9, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6f8445'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const leg = b.vx ? Math.sin(time * 24) * 3 : 0;
    ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(-4 + leg, 13); ctx.moveTo(4, 6); ctx.lineTo(4 - leg, 13); ctx.stroke();
    ctx.fillStyle = '#a9bf74'; ctx.beginPath(); ctx.arc(12, -8, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8c58a'; ctx.beginPath(); ctx.moveTo(17, -11); ctx.quadraticCurveTo(25, -8, 19, -1); ctx.lineTo(16, -4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(12, -10, 3.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(12.8, -10, 1.8, 0, 7); ctx.fill();
    ctx.restore();
    if (b.freeze > 0) label('❗', b.x, b.y - 34, { size: 18 });
  }
  function drawBug(it) {
    ctx.save(); ctx.translate(it.x, it.y); ctx.scale(1.3, 1.3);
    if (it.k === 'seed') {
      ctx.fillStyle = 'rgba(255,230,160,.25)'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
      ctx.fillStyle = '#d6a35c'; ctx.beginPath(); ctx.ellipse(0, 0, 5, 7, 0.4, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a5f2a'; ctx.lineWidth = 1; ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(180,255,170,.22)'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2b1a10'; ctx.lineWidth = 1.2;
      const w = Math.sin(time * 30) * 1.5;
      for (const d of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + w, 6); ctx.moveTo(d, 0); ctx.lineTo(d - w, -6); ctx.stroke(); }
      ctx.fillStyle = '#7a3a24'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c56a3a'; ctx.beginPath(); ctx.ellipse(-1, -1, 4, 2.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#2b1a10'; ctx.beginPath(); ctx.arc(Math.sign(it.vx || 1) * 7, 0, 2.4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function drawLeg(f, kind) {
    const k = clamp(f.t / f.warn, 0, 1), after = f.t - f.warn;
    const shadowA = after < 0 ? 0.25 + 0.55 * k : Math.max(0, 0.8 - after);
    ctx.fillStyle = kind === 'foot' ? `rgba(10,6,4,${shadowA})` : `rgba(255,120,40,${shadowA * 0.6})`;
    ctx.beginPath(); ctx.ellipse(f.x, M.GY + 3, f.w / 2 * (0.5 + 0.5 * k), 7, 0, 0, 7); ctx.fill();
    if (after < 0 && k > 0.3 && Math.sin(time * 18) > 0) label('⚠️', f.x, M.GY + 24, { size: 15 });
    if (kind === 'foot') {
      const lift = after < 0 ? (1 - ease(k)) * 150 + 18 : after < 0.5 ? 0 : ease(clamp((after - 0.5) / 0.6, 0, 1)) * 170;
      const bottom = M.GY - lift, w = f.w * 0.82;
      ctx.fillStyle = '#5d6450';
      ctx.beginPath(); ctx.moveTo(f.x - w / 2 + 4, Y0()); ctx.lineTo(f.x - w / 2, bottom - 8); ctx.quadraticCurveTo(f.x, bottom + 4, f.x + w / 2, bottom - 8); ctx.lineTo(f.x + w / 2 - 4, Y0()); ctx.fill();
      ctx.strokeStyle = 'rgba(40,44,34,.5)'; ctx.lineWidth = 2;
      for (let yy = bottom - 40; yy > Y0(); yy -= 26) { ctx.beginPath(); ctx.moveTo(f.x - w / 2 + 6, yy); ctx.quadraticCurveTo(f.x, yy + 5, f.x + w / 2 - 6, yy); ctx.stroke(); }
      ctx.fillStyle = '#d9d0b6'; for (const d of [-0.32, 0, 0.32]) { ctx.beginPath(); ctx.ellipse(f.x + d * w, bottom - 3, 6, 4, 0, 0, 7); ctx.fill(); }
    } else {
      const fall = after < 0 ? ease(k) : 1;
      if (after < 0) {
        const bx = f.x + (1 - fall) * 90, by = mix(Y0(), M.GY - 10, fall);
        const g = ctx.createRadialGradient(bx, by, 2, bx, by, 22); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.4, '#ffb347'); g.addColorStop(1, 'rgba(255,80,30,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, 22, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,160,60,.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 40, by - 70); ctx.stroke();
      } else if (after < 0.5) {
        const g = ctx.createRadialGradient(f.x, M.GY - 6, 2, f.x, M.GY - 6, f.w * 0.7); g.addColorStop(0, `rgba(255,240,180,${1 - after * 2})`); g.addColorStop(1, 'rgba(255,90,30,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, M.GY - 6, f.w * 0.7, 0, 7); ctx.fill();
      }
    }
  }
  function drawBat(x, y, face, flap, k = 1, pose = 'fly') {
    ctx.save(); ctx.translate(x, y); ctx.scale(face * k, k);
    const a = pose === 'fly' ? Math.sin(flap) : -0.2;
    ctx.fillStyle = '#4b3640'; ctx.strokeStyle = '#2a1c22'; ctx.lineWidth = 1.2;
    for (const d of [-1, 1]) {
      ctx.save(); ctx.scale(1, 1); ctx.beginPath();
      ctx.moveTo(-2, 0);
      const tipY = -26 * a * d - 4;
      ctx.lineTo(-10, tipY - 6); ctx.lineTo(-24, tipY); ctx.quadraticCurveTo(-20, tipY + 10, -30, tipY + 14);
      ctx.quadraticCurveTo(-18, 6, -2, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.scale(-1, 1);
    }
    ctx.fillStyle = '#6b4a3c'; ctx.beginPath(); ctx.ellipse(0, 2, 7, 9, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(3, -8, 6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(1, -20); ctx.lineTo(4, -13); ctx.moveTo(5, -13); ctx.lineTo(8, -19); ctx.lineTo(8, -11); ctx.fill();
    if (pose === 'dizzy') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(4, -10); ctx.lineTo(7, -7); ctx.moveTo(7, -10); ctx.lineTo(4, -7); ctx.stroke(); }
    else { ctx.fillStyle = '#ffeaa8'; ctx.beginPath(); ctx.arc(6, -9, 1.6, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawMoth(m) {
    const a = Math.min(1, m.lit);
    if (a <= 0.01) return;
    ctx.save(); ctx.translate(m.x, m.y); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 18); g.addColorStop(0, 'rgba(255,244,200,.55)'); g.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill();
    const f = 0.5 + 0.5 * Math.sin(time * 26 + m.x);
    ctx.fillStyle = '#efe2c4';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 6 * f, -2, 7 * f + 1, 5, d * 0.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(d * 4 * f, 4, 4 * f + 1, 3.4, -d * 0.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#8b7a5a'; ctx.beginPath(); ctx.ellipse(0, 1, 2, 6, 0, 0, 7); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawOwl(o) {
    if (!o.go) {
      const ex = clamp(o.x, wx(0) + 26, wx(cw) - 26), blink = Math.sin(time * 3) > 0.95 ? 0.2 : 1;
      ctx.fillStyle = 'rgba(40,30,20,.6)'; ctx.beginPath(); ctx.ellipse(ex, o.y + 6, 24, 28, 0, 0, 7); ctx.fill();
      for (const d of [-1, 1]) {
        const g = ctx.createRadialGradient(ex + d * 9, o.y, 1, ex + d * 9, o.y, 14); g.addColorStop(0, '#fff7b0'); g.addColorStop(0.4, '#ffcf3a'); g.addColorStop(1, 'rgba(255,200,40,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex + d * 9, o.y, 14, 0, 7); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(ex + d * 9, o.y, 2.6, 2.6 * blink + 0.3, 0, 0, 7); ctx.fill();
      }
      return;
    }
    const ang = Math.atan2(o.vy, o.vx), flap = Math.sin(time * 16);
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(ang);
    ctx.fillStyle = '#7a5a3a';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-4, d * (30 + flap * 8), -26, d * (40 + flap * 10)); ctx.quadraticCurveTo(-14, d * 10, -20, 0); ctx.fill(); }
    ctx.fillStyle = '#9a7650'; ctx.beginPath(); ctx.ellipse(-4, 0, 20, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9a77c'; ctx.beginPath(); ctx.arc(14, 0, 11, 0, 7); ctx.fill();
    for (const d of [-1, 1]) { ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); ctx.arc(17, d * 5, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(18, d * 5, 2, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#e0a030'; ctx.beginPath(); ctx.moveTo(24, -2); ctx.lineTo(29, 0); ctx.lineTo(24, 2); ctx.fill();
    ctx.restore();
  }
  function drawTree(tr) {
    const lit = Math.min(1, (tr.lit || 0) / 1.2);
    ctx.fillStyle = `rgba(30,24,30,${0.5 + 0.3 * lit})`; ctx.fillRect(tr.x - 6, tr.y, 12, M.H - tr.y + 40);
    const blobs = [[0, 0, 1], [-0.55, 0.2, 0.62], [0.55, 0.15, 0.66], [-0.2, -0.45, 0.6], [0.3, -0.4, 0.55]];
    for (const [dx, dy, k] of blobs) {
      ctx.fillStyle = lerpC([22, 34, 32], [62, 120, 82], lit);
      ctx.beginPath(); ctx.arc(tr.x + dx * tr.R, tr.y + dy * tr.R, tr.R * k, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = `rgba(148,223,225,${0.15 + 0.6 * lit})`; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
    ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  function drawWhale(s, pose = 'swim') {
    const tr = cg.trail; if (tr.length < 2) return;
    // 身體：沿著頭走過的路畫一條長長的蛇形
    const LEN = 150, pts = [{ x: s.x, y: s.y }]; let acc = 0;
    for (let i = tr.length - 1; i > 0 && acc < LEN; i--) { const a = tr[i], b = tr[i - 1]; const d = Math.hypot(a.x - b.x, a.y - b.y); acc += d; pts.push({ x: b.x, y: b.y }); }
    while (acc < LEN) { const p = pts[pts.length - 1]; pts.push({ x: p.x - s.face * 10, y: p.y }); acc += 10; }
    const width = (u) => (u < 0.12 ? mix(9, 15, u / 0.12) : mix(15, 3, (u - 0.12) / 0.88));
    const n = pts.length, side = [[], []];
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      let dx = o.x - q.x, dy = o.y - q.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const w = width(i / (n - 1));
      side[0].push([p.x - dy * w, p.y + dx * w]); side[1].push([p.x + dy * w, p.y - dx * w]);
    }
    // 小小的後腳（大約在身體 70% 的地方）
    const hi = Math.floor(n * 0.7), hp = pts[hi];
    if (hp && (cg.stage === 'ready' || s.t < 6)) label(T('🦵 小小的後腳', '🦵 tiny hind legs'), hp.x, hp.y + 28, { size: 12, color: '#fff3d6' });
    if (hp) { ctx.strokeStyle = '#6d7f8c'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hp.x, hp.y + 4); ctx.lineTo(hp.x + d * 4, hp.y + 13); ctx.stroke(); } }
    const g = ctx.createLinearGradient(0, s.y - 20, 0, s.y + 20); g.addColorStop(0, '#4f6271'); g.addColorStop(1, '#a9b9c2');
    ctx.fillStyle = pose === 'air' ? '#6f7f8a' : g;
    ctx.beginPath(); ctx.moveTo(...side[0][0]); for (const p of side[0]) ctx.lineTo(...p); for (let i = n - 1; i >= 0; i--) ctx.lineTo(...side[1][i]); ctx.closePath(); ctx.fill();
    // 尾巴
    const tp = pts[n - 1], tq = pts[n - 2] || tp, ta = Math.atan2(tp.y - tq.y, tp.x - tq.x);
    ctx.save(); ctx.translate(tp.x, tp.y); ctx.rotate(ta); ctx.fillStyle = '#4f6271';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, -10, 14, -12); ctx.quadraticCurveTo(8, 0, 14, 12); ctx.quadraticCurveTo(8, 10, 0, 0); ctx.fill(); ctx.restore();
    // 頭：長長的嘴、牙齒、前鰭
    const p1 = pts[Math.min(3, n - 1)], ha = Math.atan2(s.y - p1.y, s.x - p1.x);
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(ha);
    ctx.fillStyle = '#56697a'; ctx.beginPath(); ctx.moveTo(-6, -11); ctx.quadraticCurveTo(14, -10, 26, -2); ctx.lineTo(26, 3); ctx.quadraticCurveTo(12, 10, -6, 11); ctx.fill();
    ctx.strokeStyle = '#2b3640'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(4, 2); ctx.lineTo(25, 1); ctx.stroke();
    ctx.fillStyle = '#f4f1e6'; for (let i = 8; i < 24; i += 4) { ctx.beginPath(); ctx.moveTo(i, 1); ctx.lineTo(i + 1.5, 4); ctx.lineTo(i + 3, 1); ctx.fill(); }
    if (pose === 'air') { ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(6, -2); ctx.moveTo(6, -6); ctx.lineTo(2, -2); ctx.stroke(); }
    else { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(4, -4, 2.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#4f6271'; ctx.beginPath(); ctx.moveTo(-10, 6); ctx.quadraticCurveTo(-18, 18, -24, 20); ctx.quadraticCurveTo(-14, 10, -16, 6); ctx.fill();
    ctx.restore();
  }
  function drawFish(f) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.vx < 0 ? -1 : 1, 1);
    ctx.fillStyle = '#cfe0ea'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5d86a8'; ctx.beginPath(); ctx.ellipse(0, -2, 9, 2.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#9fc0d6'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-15, -5 + Math.sin(time * 20 + f.y) * 1.5); ctx.lineTo(-15, 5); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(6, -1, 1.3, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- 背景 ----------
  function ferns(col) {
    ctx.fillStyle = col;
    for (const [x, h] of [[-60, 70], [40, 50], [180, 80], [270, 46], [400, 74], [470, 52], [610, 66], [690, 50]]) {
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x, M.GY); ctx.quadraticCurveTo(x + k * 14, M.GY - h * 0.7, x + k * 26, M.GY - h + Math.abs(k) * 12); ctx.quadraticCurveTo(x + k * 10, M.GY - h * 0.5, x + 3, M.GY); ctx.fill(); }
    }
  }
  function ground(lv, k) {
    const s = cg.s;
    ctx.fillStyle = lerpC([58, 40, 28], [96, 70, 46], k); ctx.fillRect(X0(), M.GY, X1() - X0(), Y1() - M.GY);
    ctx.fillStyle = lerpC([42, 30, 22], [72, 52, 36], k); ctx.fillRect(X0(), M.GY + 54, X1() - X0(), Y1() - M.GY);
    ctx.fillStyle = lerpC([46, 74, 40], [92, 140, 70], k); ctx.fillRect(X0(), M.GY - 2, X1() - X0(), 6);
    // 洞：洞口和地下的小房間
    M.LEVELS[cg.lv].holes.forEach((hx) => {
      ctx.fillStyle = '#1b120c';
      ctx.beginPath(); ctx.ellipse(hx, M.GY + 2, M.HOLE_R * 0.62, 7, 0, 0, 7); ctx.fill();
      ctx.fillRect(hx - 9, M.GY, 18, 26);
      ctx.beginPath(); ctx.ellipse(hx, M.GY + 36, 30, 15, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(210,170,110,.35)'; ctx.beginPath(); ctx.ellipse(hx, M.GY + 44, 24, 5, 0, 0, 7); ctx.fill();
      if (!cg.hidOnce && cg.stage !== 'fail') label(T('🕳️ 往下拉＝躲', '🕳️ drag down = hide'), hx, M.GY + 62, { size: 11.5, color: '#ffe3b5' });
    });
    if (s.phase === 'winter' && s.t > M.LEVELS[cg.lv].sunT) {
      const g = clamp((s.t - M.LEVELS[cg.lv].sunT) / 4, 0, 1);
      ctx.fillStyle = '#7bc96f';
      for (let x = 20; x < M.W; x += 46) { const h = 10 * g + (x % 3) * 2 * g; ctx.beginPath(); ctx.moveTo(x, M.GY); ctx.quadraticCurveTo(x - 6, M.GY - h, x - 2, M.GY - h - 4); ctx.quadraticCurveTo(x + 2, M.GY - h * 0.6, x + 2, M.GY); ctx.fill(); }
    }
  }
  /** 畫面外的東西：在左右邊緣畫一個小箭頭（手機鏡頭只看得到一部分） */
  function edgeHints(list, ico) {
    const l = wx(0), r = wx(cw);
    for (const it of list) {
      if (it.x < l - 4) label(`◀${ico}`, l + 20, it.y, { size: 14, color: '#ffe08a' });
      else if (it.x > r + 4) label(`${ico}▶`, r - 20, it.y, { size: 14, color: '#ffe08a' });
    }
  }
  const it0 = (s) => (s.items.some((it) => it.k === 'baby') ? '🦖' : s.phase === 'winter' ? '🌰' : '🐛');
  function drawLand() {
    const s = cg.s, lv = M.LEVELS[cg.lv];
    // 天空：晚上 → 天亮；撞擊：閃光、熱浪、灰暗的冬天，再慢慢亮
    let top = [10, 16, 42], low = [40, 46, 86], k = 0, starA = 1;
    if (lv.id !== 'impact') {
      k = clamp((s.t - (lv.dur - 7)) / 7, 0, 1);
      if (cg.stage === 'win' && s.slept) k = Math.min(1, cg.endT / 1.5);
      top = [mix(10, 90, k), mix(16, 140, k), mix(42, 200, k)]; low = [mix(40, 255, k), mix(46, 190, k), mix(86, 140, k)]; starA = 1 - k;
    } else {
      const ph = s.phase;
      if (ph === 'warn') { const q = (s.t - lv.impactT) / (lv.heatT - lv.impactT); top = [mix(30, 120, q), mix(16, 30, q), mix(40, 20, q)]; low = [mix(120, 255, q), mix(60, 120, q), mix(40, 30, q)]; starA = 1 - q; }
      else if (ph === 'heat') { top = [140, 30, 16]; low = [255, 120, 40]; starA = 0; }
      else if (ph === 'winter') { const q = clamp((s.t - lv.sunT) / 5, 0, 1); top = [mix(40, 90, q), mix(38, 140, q), mix(40, 200, q)]; low = [mix(70, 250, q), mix(66, 200, q), mix(64, 150, q)]; starA = 0; k = q * 0.6; }
    }
    skyGrad(`rgb(${top.map(Math.round)})`, `rgb(${low.map(Math.round)})`);
    stars(starA);
    // 月亮或太陽
    if (k < 0.8 && s.phase === 'night') { ctx.fillStyle = `rgba(250,244,220,${0.9 * (1 - k)})`; ctx.beginPath(); ctx.arc(470, 70, 20, 0, 7); ctx.fill(); }
    if (k > 0.05) { const sy0 = mix(M.GY + 30, 150, k); const g = ctx.createRadialGradient(100, sy0, 4, 100, sy0, 60); g.addColorStop(0, '#fff6c0'); g.addColorStop(0.3, '#ffd36b'); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(100, sy0, 60, 0, 7); ctx.fill(); }
    // 遠方：遼寧的火山、撞擊的小行星
    if (lv.id === 'repeno') { ctx.fillStyle = 'rgba(30,26,40,.85)'; ctx.beginPath(); ctx.moveTo(300, M.GY - 10); ctx.lineTo(380, M.GY - 120); ctx.lineTo(410, M.GY - 118); ctx.lineTo(500, M.GY - 10); ctx.fill(); ctx.fillStyle = 'rgba(255,110,50,.5)'; ctx.beginPath(); ctx.arc(395, M.GY - 124, 8 + Math.sin(time * 3) * 2, 0, 7); ctx.fill(); }
    if (lv.id === 'impact' && s.t < lv.impactT) {
      const q = s.t / lv.impactT, ax = mix(560, 360, q), ay = mix(20, 210, q * q);
      ctx.strokeStyle = `rgba(255,200,120,${0.3 + 0.5 * q})`; ctx.lineWidth = 2 + q * 6; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 60 + q * 40, ay - 50 - q * 30); ctx.stroke();
      ctx.fillStyle = '#fff2c4'; ctx.beginPath(); ctx.arc(ax, ay, 3 + q * 6, 0, 7); ctx.fill();
    }
    if (lv.id === 'impact' && (s.phase === 'warn' || s.phase === 'heat')) {
      ctx.fillStyle = `rgba(255,150,60,${0.4 + 0.2 * Math.sin(time * 5)})`; ctx.beginPath(); ctx.ellipse(380, M.GY - 6, 160, 40, 0, Math.PI, 0); ctx.fill();
      if (Math.random() < 0.6) puff(rnd(X0(), X1()), Y0(), rnd(-40, 10), rnd(160, 260), 'spark', rnd(1.5, 3), rnd(1.2, 2), '#ffb04a');
    }
    if (s.phase === 'winter' && Math.random() < 0.5) puff(rnd(X0(), X1()), Y0(), rnd(-20, 20), rnd(30, 60), 'ash', rnd(1.2, 2.4), rnd(4, 7));
    ferns(s.phase === 'winter' ? 'rgba(40,34,30,.9)' : lerpC([18, 40, 30], [40, 96, 60], k));
    ground(lv, k);
    const squash = cg.stage === 'fail' && s.result === 'stomp';
    if (!squash) for (const f of s.foes) drawLeg(f, f.k);
    for (const it of s.items) it.k === 'baby' ? drawBaby(it) : drawBug(it);
    // 主角
    const body = lv.body === 'repeno' ? 1.9 : 1.3, fur = lv.body === 'repeno' ? ['#6e5747', '#cbb79f'] : undefined;
    let pose = s.hidden ? (cg.stage === 'win' ? 'sleep' : 'run') : Math.abs(s.vx) > 10 ? 'run' : 'stand';
    if (cg.stage === 'fail') pose = s.result === 'stomp' ? 'flat' : s.result === 'burn' ? 'burnt' : s.result === 'starve' || s.result === 'hungry' ? 'dizzy' : pose;
    const yy = cg.stage === 'fail' && s.result === 'stomp' ? M.GY - 3 : s.y + (pose === 'run' && !s.hidden ? -Math.abs(Math.sin(time * 22)) * 2 : 0);
    drawShrew(s.x, yy, s.face, body, pose, fur);
    edgeHints(s.items.map((it) => ({ x: it.x, y: M.GY - 34 })), it0(s));
    if (cg.stage === 'play' && !s.hidden && (lv.id === 'impact' ? s.phase === 'warn' || s.phase === 'heat' || (s.phase === 'night' && s.t > lv.impactT - 2) : s.e >= lv.goalE || s.t > lv.dur - 8)) edgeHints(lv.holes.map((x) => ({ x, y: M.GY + 30 })), '🕳️');
    if (squash) { for (const f of s.foes) drawLeg(f, f.k); label(T('扁！', 'Splat!'), s.x, M.GY - 40, { size: 22, color: '#ffd9a8' }); }
    if (s.hidden && (cg.stage === 'win' || s.sleepT > 0)) label('💤', s.x + 20, s.y - 22, { size: 16 });
    if (cg.stage === 'fail' && s.result === 'day') { label('👁️', clamp(s.x + 90, 40, M.W - 20), M.GY - 120, { size: 44 }); label(T('被看到了！', 'Spotted!'), clamp(s.x + 90, 40, M.W - 20), M.GY - 78, { size: 15, color: '#ffd9a8' }); }
    if (cg.stage === 'fail' && s.result === 'burn' && Math.random() < 0.4) puff(s.x + rnd(-8, 8), s.y - 8, rnd(-10, 10), rnd(-50, -30), 'smoke', rnd(4, 8), rnd(0.8, 1.4));
    drawParts();
    // 提示
    if (lv.id !== 'impact' && cg.stage === 'play' && s.t > lv.dur - 8 && !s.hidden) label(T('🌅 天快亮了！回洞裡', '🌅 Sunrise soon! Get home'), M.W / 2, 196, { size: 17, color: '#ffe08a' });
    if (lv.id !== 'impact' && cg.stage === 'play' && s.e >= lv.goalE && !s.hidden) label(T('😴 吃飽了！往下拉進洞睡覺', '😴 Full! Drag down into a burrow'), M.W / 2, 224, { size: 15, color: '#b8ffcb' });
    if (lv.id === 'impact' && cg.stage === 'play') {
      if (s.phase === 'warn' || (s.phase === 'heat' && !s.hidden)) label(T('☄️ 快躲進洞！', '☄️ Get into a burrow!'), M.W / 2, 200, { size: 24, color: '#fff0c0' });
      else if (s.phase === 'heat') label(T(`🔥 熱浪……在洞裡等 ${Math.ceil(lv.heatEnd - s.t)} 秒`, `🔥 Heat… wait ${Math.ceil(lv.heatEnd - s.t)} s underground`), M.W / 2, 200, { size: 17, color: '#ffe0b0' });
      else if (s.phase === 'winter' && s.t < lv.heatEnd + 3) label(T('🥶 撞擊冬天：又冷又暗，食物很少', '🥶 Impact winter: cold, dark, little food'), M.W / 2, 200, { size: 15, color: '#e0e6ee' });
      else if (s.phase === 'winter' && s.t > lv.sunT) label(T('☀️ 太陽回來了！', '☀️ The Sun is back!'), M.W / 2, 200, { size: 18, color: '#fff2b0' });
    }
  }
  function drawAir() {
    const s = cg.s, lv = M.LEVELS[cg.lv];
    const k = cg.stage === 'fail' && s.result === 'dawn' ? Math.min(1, cg.endT) : clamp((s.t - (lv.dur - 6)) / 6, 0, 1) * 0.5;
    skyGrad(lerpC([4, 8, 20], [80, 120, 180], k), lerpC([14, 20, 40], [250, 190, 140], k));
    stars(0.8 * (1 - k));
    ctx.fillStyle = 'rgba(240,236,210,.85)'; ctx.beginPath(); ctx.arc(520, 70, 16, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(4,8,20,1)'; ctx.beginPath(); ctx.arc(527, 66, 14, 0, 7); ctx.fill();
    ctx.fillStyle = '#0b120e'; ctx.fillRect(X0(), M.AIR_FLOOR + 30, X1() - X0(), Y1());
    ctx.fillStyle = '#0e1a14'; for (let x = -100; x < 760; x += 40) { ctx.beginPath(); ctx.arc(x, M.AIR_FLOOR + 32, 30 + (x % 3) * 6, Math.PI, 0); ctx.fill(); }
    for (const tr of lv.trees) drawTree(tr);
    // 回聲的聲波
    for (const p of s.pings) { ctx.strokeStyle = `rgba(148,223,225,${0.8 * (1 - p.r / M.PING_R)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0, p.r - 14), 0, 7); ctx.stroke(); }
    for (const m of s.items) drawMoth(m);
    edgeHints(s.items.filter((m) => m.lit > 0.4), '🦋');
    for (const o of s.foes) drawOwl(o);
    // 蝙蝠身邊一點點亮光（眼睛看得到的範圍）
    const g = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, 62); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, 62, 0, 7); ctx.fill();
    if (cg.stage === 'fail' && s.result === 'owl') { const o = s.foes.find((f) => f.hit) || { x: s.x, y: s.y }; const t = cg.endT; drawBat(o.x + t * 200, o.y - t * 160, 1, 0, 1, 'dizzy'); drawOwl({ ...o, x: o.x + t * 200, y: o.y - t * 160 - 6, go: true, vx: 1, vy: -0.8 }); }
    else drawBat(s.x, s.y + (cg.stage === 'fail' ? cg.endT * 60 : 0), s.face, time * 18, 1.25, cg.stage === 'fail' ? 'dizzy' : s.bonkT > 0.5 ? 'dizzy' : 'fly');
    if (s.bonkT > 0.5) label('💫', s.x, s.y - 24, { size: 16 });
    drawParts();
    if (cg.stage === 'play' && !cg.pinged && !cg.demo) label(T('👆 點一下畫面＝📣 叫一聲', '👆 Tap the screen = 📣 call'), M.W / 2, 120, { size: 15, color: '#cdf6f7' });
    const warnOwl = s.foes.find((o) => !o.go);
    if (cg.stage === 'play' && warnOwl) label(T('🦉 貓頭鷹！一直飛別停', '🦉 Owl! Keep moving'), M.W / 2, 150, { size: 15, color: '#ffe08a' });
  }
  function drawWater() {
    const s = cg.s;
    skyGrad('#7ec4ef', '#d8f0ff', 0, Math.max(0.05, sy(M.SURF) / ch));
    ctx.fillStyle = '#fff3b8'; ctx.beginPath(); ctx.arc(500, 40, 16, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(0, M.SURF, 0, M.SEABED); g.addColorStop(0, '#2c86b9'); g.addColorStop(1, '#0b2444');
    ctx.fillStyle = g; ctx.fillRect(X0(), M.SURF, X1() - X0(), M.SEABED - M.SURF + 4);
    ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 5; i++) { const x = 60 + i * 120 + Math.sin(time * 0.6 + i) * 20; ctx.beginPath(); ctx.moveTo(x, M.SURF); ctx.lineTo(x + 40, M.SURF); ctx.lineTo(x + 10, M.SEABED); ctx.lineTo(x - 30, M.SEABED); ctx.fill(); }
    ctx.fillStyle = '#c9b27c'; ctx.fillRect(X0(), M.SEABED, X1() - X0(), Y1() - M.SEABED);
    ctx.fillStyle = '#b39a64'; for (let x = 10; x < 600; x += 37) { ctx.beginPath(); ctx.ellipse(x, M.SEABED + 6, 6, 2.5, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2f6b4a'; for (const x of [40, 210, 380, 560]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * 8, M.SEABED); ctx.quadraticCurveTo(x + k * 8 + Math.sin(time * 1.5 + k) * 10, M.SEABED - 30, x + k * 8 + 4, M.SEABED - 50 - k * 6); ctx.lineTo(x + k * 8 + 4, M.SEABED); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let x = X0(); x <= X1(); x += 10) ctx.lineTo(x, M.SURF + Math.sin(x * 0.05 + time * 2.4) * 2.5); ctx.stroke();
    for (const f of s.items) drawFish(f);
    edgeHints(s.items, '🐟');
    drawWhale(s, cg.stage === 'fail' && s.result === 'air' ? 'air' : 'swim');
    if (s.breathing && Math.random() < 0.3) puff(s.x + rnd(-3, 3), M.SURF - 4, rnd(-30, 30), rnd(-160, -90), 'spray', rnd(1.5, 3), rnd(0.5, 0.8));
    if (!s.breathing && Math.random() < 0.05) puff(s.x, s.y - 6, 0, -30, 'bubble', rnd(2, 4), 2);
    drawParts();
    if (cg.stage === 'play' && s.air < 40 && !s.breathing) { label(T('⬆️ 🫁 快上去換氣！', '⬆️ 🫁 Up for air!'), s.x, s.y - 40, { size: 15, color: s.air < 20 ? '#ff9a8a' : '#ffe08a' }); }
    if (cg.stage === 'play' && s.t < 5) label(T('魚大多在深的地方 ⬇️', 'Most fish are deep down ⬇️'), M.W / 2, M.SURF + 40, { size: 14, color: '#d8f2ff' });
    if (cg.stage === 'fail' && s.result === 'air') label('💫', s.x, s.y - 22, { size: 18 });
  }
  function hud() {
    screen();
    const s = cg.s, lv = M.LEVELS[cg.lv], lt = LEVEL_TEXT[lv.id];
    const w = Math.min(270, cw - 66), x0 = 8, y0 = 8, h = 62;
    ctx.fillStyle = 'rgba(6,12,24,.74)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.font = `800 13px ${FONT}`; ctx.fillStyle = '#fff3d6';
    let title = `${lt.ico} ${cg.lv + 1}. ${L(lt.name)}`;
    while (ctx.measureText(title).width > w - 16 && title.length > 4) title = title.slice(0, -2) + '…';
    ctx.fillText(title, x0 + 10, y0 + 13);
    // 能量（鯨是氧氣）
    const water = lv.medium === 'water', v = water ? s.air : s.e;
    const bx = x0 + 32, by = y0 + 26, bw = w - 82, bh = 11;
    ctx.font = `700 14px ${FONT}`; ctx.fillText(water ? '🫁' : '⚡', x0 + 9, by + 6);
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 6); ctx.fill();
    ctx.fillStyle = v < 20 ? '#ff6b5a' : v < 40 ? '#ffc34d' : water ? '#94dfe1' : '#7fe08a';
    ctx.beginPath(); ctx.roundRect(bx, by, Math.max(0, bw * v / 100), bh, 6); ctx.fill();
    if (lv.goalE) { const gx = bx + bw * lv.goalE / 100; ctx.strokeStyle = '#6dff9c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(gx, by - 3); ctx.lineTo(gx, by + bh + 3); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.font = `800 13px ${FONT}`; ctx.textAlign = 'right'; ctx.fillText(`${Math.round(v)}`, x0 + w - 10, by + 6);
    // 數量和時間
    ctx.textAlign = 'left'; ctx.font = `700 12.5px ${FONT}`; ctx.fillStyle = '#d6e2ee';
    const goal = lv.goalEat ? ` / ${lv.goalEat}` : '';
    ctx.fillText(`${FOOD[lv.id]} ${lv.id === 'repeno' ? `${s.big} 🐛 ${s.eaten - s.big}` : `${s.eaten}${goal}`}`, x0 + 10, y0 + 50);
    const left = Math.max(0, Math.ceil(lv.dur - s.t));
    const clock = lv.id === 'impact' ? (s.phase === 'night' ? T(`☄️ ${Math.ceil(lv.impactT - s.t)}`, `☄️ ${Math.ceil(lv.impactT - s.t)}`) : T(`☀️ ${left} 秒`, `☀️ ${left} s`)) : lv.medium === 'water' ? T(`⏱ ${left} 秒`, `⏱ ${left} s`) : T(`🌅 天亮 ${left} 秒`, `🌅 dawn ${left} s`);
    ctx.textAlign = 'right'; ctx.fillStyle = left <= 6 && cg.stage === 'play' ? '#ffd36b' : '#d6e2ee'; ctx.fillText(clock, x0 + w - 10, y0 + 50);
    world();
  }
  function drawSurvive() {
    const lv = M.LEVELS[cg.lv];
    if (lv.medium === 'land') drawLand(); else if (lv.medium === 'air') drawAir(); else drawWater();
    if (cg.flash > 0) { screen(); ctx.fillStyle = `rgba(255,250,235,${Math.min(1, cg.flash)})`; ctx.fillRect(0, 0, cw, ch); world(); }
    hud();
    if (cg.stage === 'ready') {
      screen(); ctx.fillStyle = 'rgba(4,8,18,.35)'; ctx.fillRect(0, 0, cw, ch); world();
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      label(T('👆 手指拖到哪裡，牠就跑到哪裡', '👆 It goes wherever you drag'), M.W / 2, M.H * 0.42, { size: cw < 420 ? 14 : 17, color: '#fff3d6' });
      label(T('點一下開始！', 'Tap to start!'), M.W / 2, M.H * 0.42 + 30 / cam.s, { size: cw < 420 ? 17 : 21, color: `rgba(255,214,120,${0.55 + 0.45 * k})` });
    }
  }

  // ---------- 玩法一：哺乳動物求生記 ----------
  const DT = 1 / 120;
  let acc = 0;
  function resetRun() {
    Object.assign(cg, { s: M.start(cg.lv, cg.seed), stage: 'ready', demo: false, auto: false, endT: 0, flash: 0, tgt: null, pinged: false, stars: 0, newBest: false, sunSaid: false, wantPing: false, keysUsed: false });
    cg.trail = []; cg.keys = { x: 0, y: 0 }; cg.held = { x: 0, up: false }; cg.ptr.on = false; cg.ptr.has = false;
    parts.length = 0; acc = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function startRun(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetRun();
    cg.seed = demo ? 1 : (Math.random() * 1e9) >>> 0; cg.s = M.start(cg.lv, cg.seed);
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 300, 700, 0.3, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetRun(); startRun(); }
  function demo() { if (cg.stage === 'play') return; resetRun(); startRun(true); }
  function ping() { if (cg.stage === 'play' && !cg.demo && !cg.auto) { cg.wantPing = true; cg.pinged = true; } }
  function toggleHide() {
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    const s = cg.s; cg.tgt = { x: s.x, y: s.hidden ? M.GY - 30 : M.GY + 40 };
    if (!s.hidden) { // 不在洞口：先跑到最近的洞
      const lv = M.LEVELS[cg.lv], h = lv.holes.reduce((b, hx) => (Math.abs(hx - s.x) < Math.abs(b - s.x) ? hx : b));
      cg.tgt.x = h;
    }
    cg.ptr.has = false; renderPanel();
  }
  /** 這一刻的輸入：自動駕駛、鍵盤、按鈕、手指 */
  function input() {
    const s = cg.s, lv = M.LEVELS[cg.lv];
    if (cg.demo || cg.auto) return M.autopilot(s);
    const kx = clamp(cg.keys.x + cg.held.x, -1, 1), ky = cg.keys.y + (cg.held.up ? -1 : 0);
    if (kx || ky) {
      if (lv.medium === 'land') cg.tgt = { x: s.x + kx * 120, y: ky > 0 ? M.GY + 40 : ky < 0 ? M.GY - 30 : (cg.tgt ? cg.tgt.y : M.GY - 30) };
      else cg.tgt = { x: s.x + kx * 110, y: s.y + clamp(ky, -1, 1) * 110 };
      if (kx && lv.medium === 'land' && s.hidden && !ky) cg.tgt.y = M.GY - 30;
    } else if (cg.ptr.has) cg.tgt = { x: cg.ptr.sx, y: cg.ptr.sy }; // 手指位置（世界座標）
    else if (cg.tgt && lv.medium !== 'land' && cg.keysUsed) { cg.tgt = null; }
    const p = !!cg.wantPing; cg.wantPing = false;
    return { tx: cg.tgt ? cg.tgt.x : null, ty: cg.tgt ? cg.tgt.y : null, ping: p };
  }
  function handleEvents(evs) {
    const s = cg.s;
    for (const e of evs) {
      if (e.type === 'eat') { SFX.eat(e.k); for (let i = 0; i < 8; i++) puff(e.x, e.y, rnd(-80, 80), rnd(-120, -30), 'spark', rnd(1.4, 2.6), rnd(0.3, 0.6), e.k === 'fish' ? '#dff4ff' : '#ffe58a'); if (e.k === 'baby') floatText(T('抓到了！+20', 'Got it! +20'), e.x, e.y - 40, true); }
      else if (e.type === 'stomp') { SFX.stomp(); dust(e.x, M.GY, 18); if (!reduce) shake = Math.max(shake, 0.25); }
      else if (e.type === 'fireland') { SFX.fireland(); dust(e.x, M.GY, 12, '255,150,70'); for (let i = 0; i < 12; i++) puff(e.x, M.GY - 6, rnd(-140, 140), rnd(-200, -60), 'spark', rnd(1.5, 3), rnd(0.4, 0.8), '#ffb04a'); }
      else if (e.type === 'hide') { SFX.hide(); cg.hidOnce = true; for (let i = 0; i < 8; i++) puff(s.x, M.GY, rnd(-60, 60), rnd(-90, -30), 'crumb', rnd(2, 4), rnd(0.4, 0.7)); renderPanelSoft(); }
      else if (e.type === 'out') { SFX.out(); renderPanelSoft(); }
      else if (e.type === 'impact') { SFX.impact(); cg.flash = 1.2; if (!reduce) shake = 1.2; floatText(T('☄️ 撞擊！', '☄️ Impact!'), M.W / 2, 200, true); }
      else if (e.type === 'heat') SFX.heat();
      else if (e.type === 'winter') { SFX.winter(); floatText(T('恐龍不見了……', 'The dinosaurs are gone…'), M.W / 2, 220); }
      else if (e.type === 'ping') SFX.ping();
      else if (e.type === 'echo') SFX.echo();
      else if (e.type === 'hoot') SFX.hoot();
      else if (e.type === 'swoop') SFX.swoop();
      else if (e.type === 'bonk') { SFX.bonk(); floatText('−10', e.x, e.y - 20); }
      else if (e.type === 'blow') SFX.blow();
      else if (e.type === 'scared') SFX.scared();
      else if (e.type === 'hop') SFX.hop();
      else if (e.type === 'win' || e.type === 'fail') finish(e.r);
    }
    if (s.phase === 'winter' && s.t > M.LEVELS[cg.lv].sunT && !cg.sunSaid) { cg.sunSaid = true; SFX.sun(); }
  }
  function finish(r) {
    const lv = M.LEVELS[cg.lv], s = cg.s;
    cg.endT = 0; cg.fresh = null; cg.keys = { x: 0, y: 0 }; cg.held = { x: 0, up: false };
    if (r === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s);
      confetti(s.x, s.y - 20); ding(); setTimeout(() => ding(), 260);
      floatText(cg.demo ? T('示範完成！', 'Demo done!') : T('過關！', 'Cleared!'), M.W / 2, 190, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-mammalboom-stars', best); }
        unlock(M.RECORDS.find((x) => x.how === cg.lv).id);
      }
    } else {
      cg.stage = 'fail';
      tone('sawtooth', 320, 90, 0.7, 0.12);
      if (r === 'stomp') { boom(0.45); dust(s.x, M.GY, 24); }
      else if (r === 'burn') { boom(0.35); }
      else if (r === 'owl') { buzz([80, 40, 80]); }
      else buzz(120);
      if (!reduce) shake = Math.max(shake, 0.4);
      if (!cg.demo) unlock('fight');
    }
    renderPanel();
  }
  function stepSurvive(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt * 1.4);
    const lv = M.LEVELS[cg.lv];
    if (cg.stage === 'play') {
      const inp = input();
      acc += dt;
      while (acc >= DT && cg.stage === 'play') {
        acc -= DT;
        M.step(cg.s, inp, DT); inp.ping = false;
        if (lv.medium === 'water') { const tr = cg.trail, p = tr[tr.length - 1]; if (!p || Math.hypot(p.x - cg.s.x, p.y - cg.s.y) > 3) { tr.push({ x: cg.s.x, y: cg.s.y }); if (tr.length > 160) tr.shift(); } }
        const evs = cg.s.ev.splice(0); if (evs.length) handleEvents(evs);
      }
      updateTalk();
    } else if (cg.stage === 'win' || cg.stage === 'fail') {
      cg.endT += dt;
      if (cg.stage === 'win' && lv.medium !== 'land' && Math.random() < 0.08) confetti(cg.s.x, cg.s.y - 30, 6);
    }
    if (lv.medium === 'water' && cg.trail.length === 0) cg.trail.push({ x: cg.s.x - 20, y: cg.s.y }, { x: cg.s.x, y: cg.s.y });
  }

  // ---------- 玩法二：生寶寶三大流派 ----------
  const HOME_X = { egg: 100, pouch: 300, belly: 500 }, HOME_Y = 360, CARD = { x: 300, y: 150 };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function resetSort() {
    Object.assign(so, { order: shuffle(M.ANIMALS.map((a) => a.id)), i: 0, placed: { egg: [], pouch: [], belly: [] }, mistakes: 0, wrong: null, fact: null, drag: null, fly: null, pulse: {}, shake: 0, done: false, pop: 1 });
  }
  resetSort();
  const curAnimal = () => so.order[so.i];
  function homeAt(x, y) { if (y < 270) return null; return M.GROUPS.find((g) => Math.abs(x - HOME_X[g]) < 95) || null; }
  function sortPick(g) {
    if (so.done || so.fly || !curAnimal()) return;
    ac(); const id = curAnimal();
    if (M.sortCheck(id, g)) {
      so.fly = { id, g, t: 0, x0: so.drag ? so.drag.x : CARD.x, y0: so.drag ? so.drag.y : CARD.y };
      so.wrong = null; so.fact = id; so.pulse[g] = 1; ding(); buzz(30);
      for (let i = 0; i < 14; i++) puff(HOME_X[g], HOME_Y - 30, rnd(-120, 120), rnd(-200, -60), 'spark', rnd(1.5, 3), rnd(0.4, 0.8));
    } else {
      so.mistakes++; so.wrong = g; so.fact = null; so.shake = 0.5; tone('sine', 300, 170, 0.3, 0.13); buzz([40, 40, 40]);
    }
    so.drag = null; renderPanel();
  }
  function stepSort(dt) {
    stepParts(dt);
    so.shake = Math.max(0, so.shake - dt);
    so.pop = Math.min(1, (so.pop ?? 1) + dt * 4);
    for (const g of M.GROUPS) so.pulse[g] = Math.max(0, (so.pulse[g] || 0) - dt * 1.5);
    if (so.fly) {
      so.fly.t += dt / 0.45;
      if (so.fly.t >= 1) {
        so.placed[so.fly.g].push(so.fly.id); so.fly = null; so.i++; so.pop = 0;
        if (so.i >= so.order.length) {
          so.done = true; sortDone.done = true; if (!so.mistakes) sortDone.perfect = true; save('kidsci-mammalboom-sort', sortDone);
          cg.fresh = null; unlock('platypus'); confetti(300, 120, 90); ding(); setTimeout(() => ding(), 220); setTimeout(() => ding(), 440);
          floatText(T('全部分好了！', 'All sorted!'), 300, 140, true);
        }
        renderPanel();
      }
    }
  }
  /** 畫九種動物：有表情符號的用表情符號，鴨嘴獸、針鼴、袋熊、長臂猿自己畫 */
  function drawAnimal(id, x, y, k = 1) {
    const A = ANI[id];
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (A.ico) { ctx.font = `64px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(A.ico, 0, 2); ctx.restore(); return; }
    if (id === 'platypus') {
      ctx.fillStyle = '#6b4a30'; ctx.beginPath(); ctx.moveTo(-26, 2); ctx.quadraticCurveTo(-40, 0, -42, 8); ctx.quadraticCurveTo(-36, 14, -24, 10); ctx.fill();
      ctx.fillStyle = '#8a5f3c'; ctx.beginPath(); ctx.ellipse(-4, 4, 26, 14, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#3b3b3f'; ctx.beginPath(); ctx.ellipse(32, 4, 14, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a5f3c'; ctx.beginPath(); ctx.arc(18, 0, 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(20, -3, 2, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a3c26'; for (const lx of [-14, 8]) { ctx.beginPath(); ctx.ellipse(lx, 17, 6, 3, 0, 0, 7); ctx.fill(); }
    } else if (id === 'echidna') {
      ctx.fillStyle = '#d8c7a6'; for (let a = -2.9; a <= -0.2; a += 0.22) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 18, 6 + Math.sin(a) * 12); ctx.lineTo(Math.cos(a) * 34, 6 + Math.sin(a) * 26); ctx.lineTo(Math.cos(a + 0.1) * 18, 6 + Math.sin(a + 0.1) * 12); ctx.fill(); }
      ctx.fillStyle = '#4a3a2c'; ctx.beginPath(); ctx.ellipse(0, 8, 26, 14, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(20, 4); ctx.quadraticCurveTo(40, 6, 44, 12); ctx.quadraticCurveTo(34, 14, 20, 14); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(22, 6, 1.8, 0, 7); ctx.fill();
    } else if (id === 'wombat') {
      ctx.fillStyle = '#7d6a58'; ctx.beginPath(); ctx.ellipse(-2, 6, 30, 20, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(22, -4, 15, 0, 7); ctx.fill();
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(22 + d * 8, -17, 5, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#3a2f26'; ctx.beginPath(); ctx.ellipse(33, -1, 6, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#111'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(22 + d * 6, -6, 1.8, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#5e4f41'; for (const lx of [-20, 14]) ctx.fillRect(lx, 20, 10, 8);
      ctx.strokeStyle = '#4a3c30'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-16, 10, 8, -0.4, 1.6); ctx.stroke();
    } else if (id === 'gibbon') {
      ctx.strokeStyle = '#6b4c2c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(40, -30); ctx.stroke();
      ctx.strokeStyle = '#3a2b20'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-16, -16, -20, -29); ctx.moveTo(6, -2); ctx.quadraticCurveTo(18, -16, 22, -29); ctx.stroke();
      ctx.fillStyle = '#3a2b20'; ctx.beginPath(); ctx.ellipse(0, 10, 11, 15, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -8, 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8d8c2'; ctx.beginPath(); ctx.arc(0, -7, 7.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#111'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 3, -9, 1.6, 0, 7); ctx.fill(); }
      ctx.strokeStyle = '#3a2b20'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-5, 22); ctx.lineTo(-9, 32); ctx.moveTo(5, 22); ctx.lineTo(9, 32); ctx.stroke();
    }
    ctx.restore();
  }
  function drawHome(g) {
    const x = HOME_X[g], y = HOME_Y, p = so.pulse[g] || 0, hot = so.drag && homeAt(so.drag.x, so.drag.y) === g, bad = so.wrong === g && so.shake > 0;
    const jx = bad ? Math.sin(time * 60) * 4 : 0;
    ctx.save(); ctx.translate(x + jx, y);
    ctx.fillStyle = hot ? 'rgba(255,211,107,.22)' : `rgba(255,255,255,${0.06 + p * 0.2})`;
    ctx.strokeStyle = bad ? '#ff7a62' : hot ? '#ffd36b' : p > 0 ? '#6dff9c' : 'rgba(255,255,255,.3)';
    ctx.lineWidth = hot || p > 0 || bad ? 3.5 : 2; ctx.setLineDash(hot ? [] : [8, 6]);
    ctx.beginPath(); ctx.roundRect(-88, -84, 176, 168, 20); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    if (g === 'egg') {
      ctx.fillStyle = '#8b6a40'; ctx.beginPath(); ctx.ellipse(0, 18, 52, 18, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#6a4e2c'; ctx.lineWidth = 2; for (let a = 0; a < 7; a += 0.5) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 40, 18 + Math.sin(a) * 12); ctx.lineTo(Math.cos(a + 0.7) * 54, 18 + Math.sin(a + 0.7) * 18); ctx.stroke(); }
      ctx.fillStyle = '#f6eedc'; for (const d of [-14, 0, 14]) { ctx.beginPath(); ctx.ellipse(d, 6, 9, 12, 0, 0, 7); ctx.fill(); }
    } else if (g === 'pouch') {
      ctx.fillStyle = '#c69a6a'; ctx.beginPath(); ctx.ellipse(0, 8, 50, 40, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#a77b4f'; ctx.beginPath(); ctx.moveTo(-34, 4); ctx.quadraticCurveTo(0, 50, 34, 4); ctx.quadraticCurveTo(0, 18, -34, 4); ctx.fill();
      ctx.fillStyle = '#7d5a38'; ctx.beginPath(); ctx.arc(0, 2, 7, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(2, 0, 1.4, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = '#e9a8b8'; ctx.beginPath(); ctx.ellipse(0, 10, 46, 40, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f7d2da'; ctx.beginPath(); ctx.arc(2, 12, 22, 0, 7); ctx.fill();
      ctx.fillStyle = '#d98aa0'; ctx.beginPath(); ctx.arc(-4, 8, 9, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(8, 16, 10, 7, 0.6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c56d86'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, 26); ctx.quadraticCurveTo(30, 34, 40, 24); ctx.stroke();
    }
    ctx.restore();
    const G = GROUP_TEXT[g];
    label(`${G.ico} ${L(G.name)}`, x, y - 64, { size: cw < 420 ? 13 : 15, color: '#fff3d6' });
    label(L(G.sci), x, y + 64, { size: cw < 420 ? 11 : 12.5, color: '#cfe3f1' });
    so.placed[g].forEach((id, i) => drawAnimal(id, x - 60 + (i % 4) * 40, y + 46 - Math.floor(i / 4) * 30 - 4, 0.36));
  }
  function drawSort() {
    skyGrad('#1d3a2e', '#0d1a24');
    ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(80 + i * 100, 40 + (i % 2) * 30, 50, 0, 7); ctx.fill(); }
    for (const g of M.GROUPS) drawHome(g);
    const id = curAnimal();
    if (so.fly) {
      const f = so.fly, t = ease(clamp(f.t, 0, 1));
      drawAnimal(f.id, mix(f.x0, HOME_X[f.g], t), mix(f.y0, HOME_Y, t) - Math.sin(t * Math.PI) * 60, mix(1, 0.4, t));
    } else if (id) {
      const x = so.drag ? so.drag.x : CARD.x + (so.shake > 0 ? Math.sin(time * 60) * 8 * so.shake : 0), y = so.drag ? so.drag.y : CARD.y;
      const k = so.drag ? 1.1 : ease(so.pop ?? 1) * 0.3 + 0.7 + (so.drag ? 0 : Math.sin(time * 3) * 0.03);
      ctx.fillStyle = 'rgba(246,239,226,.95)'; ctx.beginPath(); ctx.roundRect(x - 78 * k, y - 62 * k, 156 * k, 140 * k, 18 * k); ctx.fill();
      ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 3; ctx.stroke();
      drawAnimal(id, x, y - 4 * k, k);
      label(L(ANI[id].name), x, y + 56 * k, { size: 15, color: '#1d2433', outline: 'rgba(246,239,226,.9)' });
      if (!so.drag && so.i === 0 && !so.mistakes) label(T('👆 拖到正確的家', '👆 Drag to the right home'), CARD.x, CARD.y - 92, { size: 14, color: '#ffe08a' });
    } else {
      label(T('🎉 九種都分好了！', '🎉 All nine sorted!'), CARD.x, CARD.y - 20, { size: 22, color: '#fff3d6' });
      label(T('三種寶寶都喝媽媽的奶 🍼', 'All three kinds of babies drink milk 🍼'), CARD.x, CARD.y + 14, { size: 15, color: '#cfe3f1' });
    }
    label(T(`${Math.min(so.i, so.order.length)} / ${so.order.length}`, `${Math.min(so.i, so.order.length)} / ${so.order.length}`), 40, 24, { size: 15, color: '#ffd36b' });
    drawParts();
  }

  // ---------- 版面 ----------
  function liveTalk() {
    const s = cg.s, lv = M.LEVELS[cg.lv];
    if (cg.demo) return T('看隊長示範：<b>閃開影子、找東西吃、時間到了就回洞</b>。', 'Watch the Captain: <b>dodge the shadows, find food, get home in time</b>.');
    if (lv.medium === 'land') {
      if (lv.id === 'impact') {
        if (s.phase === 'night') return T('天上那顆亮亮的是<b>小行星</b>……先吃點東西，<b>閃光一出現就躲進洞</b>！', 'That bright light in the sky is an <b>asteroid</b>… Eat something, and <b>hide the moment you see the flash</b>!');
        if (s.phase === 'warn') return s.hidden ? T('<b>好！</b>待在洞裡，熱浪要來了。', '<b>Good!</b> Stay in the burrow, the heat is coming.') : T('<b>撞擊了！快躲進洞！</b>往下拉進洞裡。', '<b>Impact! Get into a burrow!</b> Drag down into a hole.');
        if (s.phase === 'heat') return T('天空像烤箱一樣燙。<b>躲在地下</b>的小動物比較容易活下來。', 'The sky is as hot as an oven. Small animals <b>underground</b> had a better chance.');
        if (s.t < lv.fireEnd) return T('<b>撞擊冬天</b>：植物枯死，只剩一點種子和蟲。還有<b>火球</b>掉下來，看影子閃開！', '<b>Impact winter</b>: plants have died, leaving only a few seeds and bugs. <b>Fireballs</b> still fall, so watch the shadows!');
        if (s.t < lv.sunT) return T('好冷！在外面<b>能量用得特別快</b>。小小的身體需要的食物少，比較撐得下去。', 'So cold! Energy drains <b>extra fast</b> outside. A tiny body needs less food, so it can hold on.');
        return T('<b>太陽回來了</b>，蕨類發芽了！再撐一下。', '<b>The Sun is back</b> and ferns are sprouting! Hold on a little longer.');
      }
      if (s.hidden && s.e < lv.goalE) return T('在洞裡很安全，可是<b>還沒吃飽</b>（綠線）。往上拉出來找東西吃。', 'Safe in the burrow, but <b>not full yet</b> (green line). Drag up to come out and eat.');
      if (s.e >= lv.goalE && !s.hidden) return T('<b>吃飽了！</b>快往下拉<b>躲進洞</b>睡覺。', '<b>Full!</b> Drag down to <b>dive into a burrow</b> and sleep.');
      if (s.foes.some((f) => f.t < f.warn && Math.abs(f.x - s.x) < f.w / 2 + 20)) return T('<b>有影子！快閃開！</b>', '<b>A shadow! Get out of the way!</b>');
      if (lv.id === 'repeno') { const b = s.items.find((it) => it.k === 'baby'); if (b && b.freeze > 0) return T('<b>牠嚇呆了，快抓！</b>', '<b>It froze, grab it now!</b>'); return T('把<b>小鸚鵡嘴龍</b>趕到牆邊，牠會嚇呆一下。小蟲對大身體只是點心！', 'Chase the <b>baby Psittacosaurus</b> to a wall and it freezes for a moment. Bugs are just snacks for a big body!'); }
      if (s.e < 25) return T('<b>能量快沒了！</b>恆溫的身體一直在燒能量，快吃蟲！', '<b>Energy is low!</b> A warm-blooded body burns energy all the time. Eat bugs!');
      return T('手指拖到<b>蟲</b>那裡。能量到<b>綠線</b>就可以回洞睡覺。', 'Drag to the <b>bugs</b>. When energy reaches the <b>green line</b>, you can go to sleep in a burrow.');
    }
    if (lv.medium === 'air') {
      if (s.foes.some((o) => !o.go)) return T('<b>黃眼睛！</b>貓頭鷹要衝過來了，<b>一直飛、別停</b>！', '<b>Yellow eyes!</b> An owl is about to dive: <b>keep moving</b>!');
      if (s.e < 25) return T('<b>能量快沒了！</b>飛行很耗力氣，快抓蛾！', '<b>Energy is low!</b> Flying is hard work. Catch moths!');
      return T('<b>點一下畫面</b>叫一聲，聲波碰到蛾就會反彈回來，蛾就亮起來了！', '<b>Tap the screen</b> to call. When the sound bounces off a moth, it lights up!');
    }
    if (s.breathing) return T('<b>噗！</b>從頭頂的噴氣孔換氣。吸飽了再潛下去。', '<b>Pfff!</b> Breathing through the blowhole on top of the head. Fill up, then dive.');
    if (s.air < 35) return T('<b>氧氣快用完了！</b>快往上游到海面！', '<b>Oxygen is running out!</b> Swim up to the surface!');
    return T('魚大多在<b>深的地方</b>。游得越用力，氧氣用得越快喔。', 'Most fish are <b>deep down</b>. The harder you swim, the faster you use oxygen.');
  }
  function talkText() {
    const lv = M.LEVELS[cg.lv];
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'play') return liveTalk();
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>閃開危險、找東西吃、記得時間</b>。<b>換你試試看！</b>', 'See? <b>Dodge danger, find food, mind the time.</b> <b>Your turn!</b>') : L(WIN[lv.id]) + (cg.fresh === M.RECORDS.find((x) => x.how === cg.lv).id ? T(' 你拿到一張<b>化石卡</b>！', ' You got a <b>fossil card</b>!') : '');
    const key = cg.s.result === 'starve' && lv.medium === 'air' ? 'starveBat' : cg.s.result;
    return `${L(FAIL[key])} ${L(FIX[key])}${cg.fresh === 'fight' ? T(' 你拿到一張<b>化石卡</b>：失敗也會變成化石！', ' You got a <b>fossil card</b>: even failures become fossils!') : ''}`;
  }
  function sortTalk() {
    if (so.done) return T(`<b>你是動物分類高手！</b>下蛋、育兒袋、肚子裡長大，三種寶寶<b>都喝媽媽的奶</b>，所以都是哺乳動物。${so.mistakes ? '' : '一次都沒錯！'}`, `<b>You are a sorting expert!</b> Eggs, pouches or growing inside: all three kinds of babies <b>drink their mother’s milk</b>, so they are all mammals.${so.mistakes ? '' : ' Not a single mistake!'}`);
    if (so.wrong) { const id = curAnimal(), g = M.ANIMALS.find((a) => a.id === id).g; if (id === 'echidna' && so.wrong === 'pouch') return T('針鼴媽媽有<b>暫時的育兒袋</b>，可是寶寶是從<b>蛋</b>裡孵出來的！再試一次。', 'Echidna mothers have a <b>temporary pouch</b>, but the babies hatch from <b>eggs</b>! Try again.'); return `${T('不對喔！', 'Not quite!')} ${L(GROUP_TEXT[g].hint)}`; }
    if (so.fact) return L(ANI[so.fact].fact) + (so.i < so.order.length ? T(' 下一隻！', ' Next one!') : '');
    return T('哺乳動物生寶寶有<b>三大流派</b>！把每一隻動物<b>拖到牠的家</b>：下蛋、育兒袋，還是在媽媽肚子裡長大？', 'Mammals have babies in <b>three ways</b>! <b>Drag</b> each animal to its home: laying eggs, a pouch, or growing inside the mother?');
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function star2Text(i) {
    const q = M.LEVELS[i].star2;
    if (q.eat) return T(`吃到 ${q.eat} 份`, `Eat ${q.eat}`);
    if (q.big) return T(`抓到 ${q.big} 隻小恐龍`, `Catch ${q.big} baby dinosaurs`);
    return T(`${q.time} 秒內`, `Within ${q.time} s`);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('化石收集卡', 'Fossil cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? `<b>${L(REC[cg.showRec].name)}</b>：${L(REC[cg.showRec].text)}` : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function padHtml() {
    const lv = M.LEVELS[cg.lv], dis = cg.demo || cg.auto ? 'disabled' : '';
    if (lv.medium === 'land') return `<div class="pad"><button class="pm hold" id="left" type="button" aria-label="${T('往左', 'Left')}" ${dis}><span class="big">◀</span></button>
      <button class="cta hide" id="hide" type="button" ${dis}>${cg.s.hidden ? `⬆️ ${T('出洞', 'Come out')}` : `🕳️ ${T('躲進洞', 'Hide')}`}</button>
      <button class="pm hold" id="right" type="button" aria-label="${T('往右', 'Right')}" ${dis}><span class="big">▶</span></button></div>
      <p class="keys">${T('手指在畫面上拖。鍵盤：← → 跑、↓ 躲進洞、↑ 出來', 'Drag on the screen. Keyboard: ← → to run, ↓ to hide, ↑ to come out')}</p>`;
    if (lv.medium === 'air') return `<button class="cta hold callbtn" id="call" type="button" ${dis}>📣 ${T('叫一聲（回聲）', 'Call (echo)')}</button>
      <p class="keys">${T('手指在畫面上拖，點一下＝叫一聲。鍵盤：方向鍵飛、空白鍵叫一聲', 'Drag on the screen; tap to call. Keyboard: arrows to fly, Space to call')}</p>`;
    return `<button class="cta hold" id="up" type="button" ${dis}>⬆️ ${T('按住：浮上去換氣', 'Hold: swim up for air')}</button>
      <p class="keys">${T('手指在畫面上拖。鍵盤：方向鍵游', 'Drag on the screen. Keyboard: arrow keys to swim')}</p>`;
  }
  function renderPanelSoft() { if (tab === 'survive' && cg.stage === 'play') { const b = $('#hide'); if (b) b.innerHTML = cg.s.hidden ? `⬆️ ${T('出洞', 'Come out')}` : `🕳️ ${T('躲進洞', 'Hide')}`; } }
  let talkKey = '';
  function updateTalk() { const t = tab === 'survive' ? talkText() : sortTalk(); if (t !== talkKey && $('#talk')) { talkKey = t; $('#talk').innerHTML = t; } }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    talkKey = '';
    if (tab === 'survive') {
      const lv = M.LEVELS[cg.lv], top = unlockedLevel(), st = cg.stage, lt = LEVEL_TEXT[lv.id];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <p class="era">${lt.ico} ${T(`第 ${cg.lv + 1} 關`, `Level ${cg.lv + 1}`)}・${L(lt.era)}</p>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐾 ${T('開始！', 'Start!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? padHtml() : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('過關了！', 'Level cleared!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ ${star2Text(cg.lv)}　★ ${lv.medium === 'water' ? '氧氣' : '能量'}一直在 30 以上`, `★ Clear　★ ${star2Text(cg.lv)}　★ ${lv.medium === 'water' ? 'Oxygen' : 'Energy'} always above 30`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：生寶寶三大流派 →', 'Next: three ways to have babies →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRun());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('babies'));
      $('#hide')?.addEventListener('click', toggleHide);
      $('#call')?.addEventListener('pointerdown', (e) => { e.preventDefault(); ac(); ping(); });
      $('#call')?.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); ping(); } });
      bindHold($('#left'), (on) => { cg.held.x = on ? -1 : cg.held.x === -1 ? 0 : cg.held.x; if (on) cg.ptr.has = false; });
      bindHold($('#right'), (on) => { cg.held.x = on ? 1 : cg.held.x === 1 ? 0 : cg.held.x; if (on) cg.ptr.has = false; });
      bindHold($('#up'), (on) => { cg.held.up = on; if (on) cg.ptr.has = false; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
    } else {
      const missions = [
        [so.done || sortDone.done, T('把 9 種動物分進三大流派', 'Sort all 9 animals'), `${Math.min(so.i, 9)} / 9`],
        [so.placed.egg.length >= 2 || sortDone.done, T('找出 2 種會下蛋的哺乳動物', 'Find the 2 egg-laying mammals'), `${so.placed.egg.length} / 2`],
        [(so.done && !so.mistakes) || sortDone.perfect, T('一次都沒放錯', 'No mistakes at all'), so.mistakes ? T(`錯 ${so.mistakes} 次`, `${so.mistakes} wrong`) : '✓'],
      ];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${!so.done ? `<div class="pick" role="group" aria-label="${T('放到哪個家', 'Which home')}"><div class="row">${M.GROUPS.map((g) => `<button type="button" data-g="${g}" class="${so.wrong === g ? 'bad' : ''}"><span class="ico">${GROUP_TEXT[g].ico}</span>${L(GROUP_TEXT[g].name)}<small>${L(GROUP_TEXT[g].sci)}</small></button>`).join('')}</div></div>` : ''}
        ${so.done ? `<div class="badge"><span class="big">🏅</span><b>${T('動物分類高手', 'Sorting expert')}</b><span>${so.mistakes ? T(`錯了 ${so.mistakes} 次，再挑戰零失誤！`, `${so.mistakes} mistakes. Try for zero!`) : T('零失誤！', 'No mistakes!')}</span></div><button class="ghost wide" id="again" type="button">⟲ ${T('打亂再玩一次', 'Shuffle and play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">${missions.map(([ok, t, n]) => `<li class="${ok ? 'done' : ''}">${t}<em>${n}</em></li>`).join('')}</ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-g]').forEach((b) => { b.onclick = () => sortPick(b.dataset.g); });
      $('#again')?.addEventListener('click', () => { resetSort(); pop(600, 0.1); renderPanel(); });
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    updateTalk();
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    $('.stage')?.classList.toggle('sorting', tab === 'babies');
    $('.lab')?.classList.toggle('free', !(tab === 'survive' ? cg.stage === 'play' || cg.stage === 'ready' : !so.done));
  }
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetRun();
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('哺乳動物（上）', 'Mammals, part 1')}</p>
          <h1>${T('哺乳動物<em>大爆發</em>', 'The great mammal <em>boom</em>')}</h1>
          <p class="sub">${T('我們哺乳動物的祖先，曾經小小的躲在恐龍腳下。小行星撞擊、恐龍消失以後，牠們的後代飛上天、回到海裡，變成各種樣子！', 'Our mammal ancestors were once tiny creatures hiding under the dinosaurs’ feet. After the asteroid struck and the dinosaurs vanished, their descendants took to the sky and returned to the sea in all kinds of shapes!')}</p>
          <p class="safety" role="note">⚠️ ${T('野生動物不要抓、也<b>不要把手伸進樹洞或土洞</b>，有些動物會咬人或帶病菌。在遊戲裡躲洞就好！', 'Never try to catch wild animals, and <b>never put your hand into tree holes or burrows</b>: some animals bite or carry germs. Hide in burrows only in the game!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="survive" aria-selected="${tab === 'survive'}"><span class="n">1</span><span class="t">🐾 ${T('哺乳動物求生記', 'Mammal survival')}<small>${T('恐龍腳下、撞擊、飛天下海', 'Dinosaurs, asteroid, sky and sea')}</small></span></button>
          <button type="button" role="tab" data-tab="babies" aria-selected="${tab === 'babies'}"><span class="n">2</span><span class="t">🥚 ${T('生寶寶三大流派', 'Three ways to have babies')}<small>${T('下蛋、育兒袋、肚子裡', 'Eggs, pouches, inside')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0" aria-label="${T('遊戲畫面', 'Game screen')}"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('哺乳動物大爆發的三個祕密', 'Three secrets of the mammal boom')}</h2>
          <div class="steps">
            <article><div class="ico">🌙</div><h3>${T('在恐龍腳下求生', 'Surviving under the dinosaurs')}</h3><p>${T('最早的哺乳動物大約在 2 億多年前出現，小小的，像現在的鼩鼱。牠們是<b>恆溫</b>動物，要一直吃東西保持溫暖；很可能<b>晚上才出來</b>找蟲，避開白天的恐龍。遼寧的<b>爬獸</b>化石肚子裡還有小恐龍呢！', 'The first mammals appeared more than 200 million years ago, tiny like today’s shrews. They were <b>warm-blooded</b> and had to keep eating to stay warm, and probably <b>came out at night</b> to hunt bugs, keeping away from daytime dinosaurs. A <b>Repenomamus</b> fossil from Liaoning even has a baby dinosaur in its stomach!')}</p></article>
            <article><div class="ico">☄️</div><h3>${T('撞擊之後大爆發', 'The boom after the impact')}</h3><p>${T('6,600 萬年前小行星撞擊，大恐龍都消失了。活下來的哺乳動物大多<b>很小、躲在地下、吃蟲和種子</b>。撞擊後大約 10 萬年，哺乳動物的種類變成兩倍；70 萬年後，有的長到像狼那麼大。', '66 million years ago an asteroid struck and the big dinosaurs disappeared. Most surviving mammals were <b>small, hid underground and ate bugs and seeds</b>. About 100,000 years later there were twice as many kinds of mammals, and after 700,000 years some were as big as wolves.')}</p></article>
            <article><div class="ico">🦇</div><h3>${T('占領海陸空', 'Taking over land, sea and sky')}</h3><p>${T('<b>蝙蝠</b>的翅膀是手指之間的皮膜；<b>鯨</b>回到海裡，可是還用肺呼吸，龍王鯨身上還留著小小的後腳；<b>長臂猿</b>手腕有球窩關節，在樹間盪來盪去。', 'A <b>bat’s</b> wing is skin stretched between its fingers. <b>Whales</b> went back to the sea but still breathe with lungs, and Basilosaurus kept tiny hind legs. <b>Gibbons</b> have ball-and-socket wrists for swinging through the trees.')}</p></article>
          </div>
          <p class="more">${T('哺乳動物生寶寶有三大流派：<b>單孔類</b>（鴨嘴獸、針鼴）下蛋；<b>有袋類</b>（袋鼠、袋熊）的寶寶很小就出生，在育兒袋裡長大；<b>胎盤類</b>（大象、蝙蝠、鯨、人類）的寶寶在媽媽肚子裡長大，大象要懷孕大約 22 個月。三種寶寶都喝媽媽的奶。', 'Mammals have babies in three ways: <b>monotremes</b> (the platypus and echidnas) lay eggs; <b>marsupials</b> (kangaroos, wombats) give birth to tiny babies that grow in a pouch; and <b>placental mammals</b> (elephants, bats, whales, humans) grow their babies inside, an elephant for about 22 months. All three feed their babies milk.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：哺乳動物怎麼從恐龍的陰影下變成地球的主人、蝙蝠和鯨豚的求生技能、會下蛋的鴨嘴獸、袋熊朝後開的育兒袋，還有吃恐龍的爬獸。', 'This experiment game goes with this episode of Science Good Listen: how mammals stepped out of the dinosaurs’ shadow to rule the Earth, the survival skills of bats, whales and dolphins, the egg-laying platypus, the wombat’s backwards pouch and the dinosaur-eating Repenomamus.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('聽這一集', 'Listen to this episode')}</a><a class="link-btn alt" href="${C.podcast.island}">🐾 ${T('到宇宙島的動物大觀園島', 'Visit Zoo Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d');
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'survive') {
        if (cg.stage === 'ready') { startRun(); }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        const r = canvas.getBoundingClientRect();
        Object.assign(cg.ptr, { on: true, has: true, sx: wx(e.clientX - r.left), sy: wy(e.clientY - r.top), down: performance.now(), dx: e.clientX, dy: e.clientY });
      } else {
        const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
        if (so.done || so.fly || !curAnimal()) return;
        if (Math.abs(x - CARD.x) < 90 && Math.abs(y - CARD.y) < 80) { so.drag = { x, y }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } pop(640, 0.06); }
        else { const g = homeAt(x, y); if (g) sortPick(g); }
      }
    };
    canvas.onpointermove = (e) => {
      const r = canvas.getBoundingClientRect();
      if (tab === 'survive') {
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        if (cg.ptr.on || e.pointerType === 'mouse') { cg.ptr.sx = wx(e.clientX - r.left); cg.ptr.sy = wy(e.clientY - r.top); cg.ptr.has = true; }
      } else if (so.drag) { so.drag.x = wx(e.clientX - r.left); so.drag.y = wy(e.clientY - r.top); }
    };
    canvas.onpointerup = canvas.onpointercancel = (e) => {
      if (tab === 'survive') {
        if (cg.ptr.on && M.LEVELS[cg.lv].medium === 'air' && performance.now() - cg.ptr.down < 260 && Math.hypot(e.clientX - cg.ptr.dx, e.clientY - cg.ptr.dy) < 14) ping();
        cg.ptr.on = false;
      } else if (so.drag) {
        const g = homeAt(so.drag.x, so.drag.y);
        if (g) sortPick(g); else { so.drag = null; }
      }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const KX = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 }, KY = { ArrowUp: -1, w: -1, W: -1, ArrowDown: 1, s: 1, S: 1 };
  window.addEventListener('keydown', (e) => {
    if (tab !== 'survive' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], #hide, #call, #up')) return;
      if (e.key in KX) { cg.keys.x = KX[e.key]; cg.ptr.has = false; cg.keysUsed = true; e.preventDefault(); }
      else if (e.key in KY) { cg.keys.y = KY[e.key]; cg.ptr.has = false; cg.keysUsed = true; e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (e.repeat) return; if (M.LEVELS[cg.lv].medium === 'air') ping(); else if (M.LEVELS[cg.lv].medium === 'land') toggleHide(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key in KX && cg.keys.x === KX[e.key]) cg.keys.x = 0;
    if (e.key in KY && cg.keys.y === KY[e.key]) { cg.keys.y = 0; if (M.LEVELS[cg.lv].medium === 'land' && cg.tgt) cg.tgt = { x: cg.s.x, y: cg.tgt.y }; }
    if (e.key in KX && M.LEVELS[cg.lv].medium === 'land' && cg.tgt) cg.tgt = { x: cg.s.x, y: cg.tgt.y };
  });
  window.addEventListener('blur', () => { cg.keys = { x: 0, y: 0 }; cg.held = { x: 0, up: false }; cg.ptr.on = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      fit(dt); world();
      if (tab === 'survive') { stepSurvive(dt); drawSurvive(); } else { stepSort(dt); drawSort(); updateTalk(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (Object.keys(best).length) { cg.lv = unlockedLevel(); cg.s = M.start(cg.lv); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__mammalboom = { cg, so, M, cam: () => cam, startRun, retry, demo, selectLevel, setTab, sortPick, resetSort, ping, toggleHide, play(i) { if (i !== undefined) cg.lv = i; resetRun(); cg.auto = true; startRun(); cg.seed = 1; cg.s = M.start(cg.lv, 1); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
