'use strict';
// 荒漠極速走鵑——按住跑、跳、拍翅膀短短飛；早上曬背部的黑皮膚；不喝水、用眼睛前面的鹽腺排鹽；跟響尾蛇對決；郊狼來了飛上樹枝（極速走鵑），
// 再到「走鵑身體大發現」答答看（身體大發現）。規則和數字來自 roadrunner-model.js。
(() => {
  const C = window.CONFIG, M = window.RoadrunnerModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'run';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    run: { ico: '🏃', name: ['沙漠快跑', 'Desert dash'], short: ['快跑', 'Dash'] },
    sun: { ico: '☀️', name: ['冷冷的早晨', 'A chilly morning'], short: ['曬太陽', 'Sunbathe'] },
    water: { ico: '💧', name: ['正午不喝水', 'No water at noon'], short: ['不喝水', 'No water'] },
    snake: { ico: '🐍', name: ['響尾蛇對決', 'Rattlesnake duel'], short: ['響尾蛇', 'Rattler'] },
    day: { ico: '🏜️', name: ['大挑戰：走鵑的一天', 'Big challenge: a roadrunner’s day'], short: ['一天', 'A day'] },
  };
  const READY = {
    run: ['你是一隻<b>走鵑</b>！<b>按住「🏃 跑」</b>往前衝，看到石頭和仙人掌就<b>點「⤴ 跳」</b>。大灌木叢太高了：<b>按住跳不要放</b>，拍翅膀飛過去。沿路吃蜥蜴和蟲！', 'You are a <b>roadrunner</b>! <b>Hold “🏃 Run”</b> to dash ahead and <b>tap “⤴ Jump”</b> over rocks and cactus. Big bushes are too tall: <b>keep holding Jump</b> to flap over. Eat lizards and bugs on the way!'],
    sun: ['沙漠的晚上好冷，走鵑的體溫降低來省能量，早上身體冷冷的<b>跑不快</b>。先站著<b>按住「☀️ 曬背」</b>：背對太陽、張開羽毛，曬背上的<b>黑皮膚</b>。暖了再去追早餐蜥蜴！', 'Desert nights are cold, and a roadrunner lets its body cool down to save energy, so in the morning it is too cold to <b>run fast</b>. Stand still and <b>hold “☀️ Sunbathe”</b>: back to the sun, feathers up, warming the <b>black skin</b> on its back. Then chase your breakfast lizard!'],
    water: ['正午的沙漠<b>沒有水可以喝</b>，水分一直蒸發。走鵑靠<b>吃蜥蜴和蟲</b>得到水！可是食物有<b>鹽</b>：鹽快滿就<b>點「👁️ 排鹽」</b>，從眼睛前面的鹽腺排掉，很省水。', 'At noon there is <b>no water to drink</b>, and you keep drying out. A roadrunner gets water by <b>eating lizards and bugs</b>! But food is <b>salty</b>: before the salt fills up, <b>tap “👁️ Salt out”</b> to push it out through the gland in front of the eye, which saves water.'],
    snake: ['前面有一條<b>響尾蛇</b>！牠搖尾巴「沙沙沙」是在警告。盯著牠的頭：<b>往後縮就快跳</b>閃開，牠咬空、身體伸長的時候，<b>快點「🐦 啄」</b>牠的頭！啄中 3 下就贏。（真的響尾蛇有毒，看到要站遠遠的、告訴大人！）', 'A <b>rattlesnake</b> ahead! Its “tsss” rattle is a warning. Watch its head: when it <b>pulls back, jump</b> out of the way. When it misses and is stretched out, <b>tap “🐦 Peck”</b> its head! Three pecks win. (Real rattlesnakes are venomous: keep away and tell a grown-up!)'],
    day: ['大挑戰！從冷冷的清晨到正午：先<b>曬背</b>，一路<b>跳</b>、<b>吃</b>、<b>排鹽</b>；<b>郊狼</b>比你快，跑不贏就<b>飛上樹枝</b>；最後和夥伴合力對付<b>響尾蛇</b>，小心牠的<b>假動作</b>！', 'The big challenge! From the chilly dawn to noon: <b>sunbathe</b> first, then <b>jump</b>, <b>eat</b> and push out <b>salt</b> on the way. A <b>coyote</b> is faster than you, so <b>fly up onto a branch</b>. Finally team up with your partner against a <b>rattlesnake</b>, and watch out for <b>fake strikes</b>!'],
  };
  const FAIL = {
    thorn: ['<b>哎唷哎唷哎唷！</b>被仙人掌刺了 3 次，變成刺刺鳥了！', '<b>Ouch, ouch, ouch!</b> Three cactus pricks: you look like a pincushion!'],
    tired: ['<b>累癱了！</b>一直拍翅膀飛，體力用光了。走鵑的翅膀短，飛行很花力氣。', '<b>Worn out!</b> All that flapping used up your energy. A roadrunner has short wings, and flying is hard work.'],
    escape: ['<b>早餐溜走了！</b>蜥蜴鑽回洞裡。身體冷冷的，你跑太慢了。', '<b>Breakfast got away!</b> The lizard dived back into its burrow. Your body was cold, so you ran too slowly.'],
    dry: ['<b>口好乾……</b>身體的水分用光了，走鵑熱昏在沙地上！', '<b>So thirsty…</b> You ran out of water and flopped onto the hot sand!'],
    bite: ['<b>被咬到了！</b>（遊戲裡的，放心）響尾蛇往前一咬，你還站在原地。', '<b>Bitten!</b> (Only in the game, don’t worry.) The rattlesnake struck while you were still standing there.'],
    coyote: ['<b>被郊狼追上了！</b>郊狼咬掉你幾根尾羽，你嚇得逃走了。', '<b>The coyote caught up!</b> It snatched a few tail feathers and you fled in a fright.'],
  };
  const FIX = {
    thorn: ['改進：快碰到才跳會太晚，<b>早一點點跳</b>；大灌木叢要<b>按住跳</b>一路飛過去。', 'Fix: jump <b>a little earlier</b>, not right at the cactus, and <b>keep holding Jump</b> to fly all the way over a big bush.'],
    tired: ['改進：小石頭和仙人掌<b>點一下就好</b>，只有大灌木叢才按住飛；吃東西可以補體力。', 'Fix: just <b>tap</b> for rocks and cactus and only hold to fly over the big bushes. Eating gives you energy back.'],
    escape: ['改進：一開始<b>站著按住「☀️ 曬背」</b>，體溫到 39°C 以上才出發，就跑得比蜥蜴快。', 'Fix: at the start, <b>stand still and hold “☀️ Sunbathe”</b> until you are above 39 °C, then you will be faster than the lizard.'],
    dry: ['改進：<b>不要跳過蜥蜴和蟲</b>，吃了才有水；鹽快滿就<b>點「👁️ 排鹽」</b>，不要等到用尿排，那樣很浪費水。', 'Fix: <b>don’t jump over the lizards and bugs</b>; food is your water. Tap <b>“👁️ Salt out”</b> before the salt fills up, so you don’t waste water getting rid of it in urine.'],
    bite: ['改進：等牠的頭<b>往後縮、出現紅色警告</b>就跳；牠咬空、身體伸長的時候才<b>啄</b>。太早啄，牠會馬上咬過來。', 'Fix: jump when its head <b>pulls back and the red warning appears</b>, and <b>peck</b> only after it misses and is stretched out. Peck too early and it strikes at once.'],
    coyote: ['改進：郊狼一出現就往前跑，到樹下<b>按住跳</b>拍翅膀，飛上樹枝<b>放開「跑」</b>停在上面，等牠放棄。', 'Fix: when the coyote appears, run to the tree, <b>hold Jump</b> to flap up, and <b>let go of Run</b> to stay on the branch until it gives up.'],
  };
  const CLEAR = {
    run: ['<b>跑到了！</b>走鵑有翅膀也會飛，可是飛一下就累，牠比較喜歡用跑的：時速大約 30 公里，跑起來尾巴像船舵一樣幫忙轉彎。', '<b>You made it!</b> A roadrunner can fly, but only a little before it tires, so it prefers to run, at about 30 km/h, steering with its long tail like a rudder.'],
    sun: ['<b>抓到早餐了！</b>研究發現，走鵑冷冷的早上背對太陽、曬背上的黑皮膚，用很少的能量就能把身體暖回來，像背了一塊<b>太陽能板</b>。', '<b>Breakfast caught!</b> Scientists found that on cold mornings a roadrunner turns its back to the sun and warms the black skin there, getting warm again with very little energy, like a <b>solar panel</b> on its back.'],
    water: ['<b>一口水都沒喝！</b>走鵑大部分的水都從食物來；多出來的鹽從<b>眼睛前面的鹽腺</b>排出很濃的鹽水，比用尿排鹽省很多水。', '<b>Not a drop to drink!</b> A roadrunner gets most of its water from food, and pushes extra salt out as very salty liquid from a <b>gland in front of each eye</b>, which uses far less water than urine.'],
    snake: ['<b>贏了響尾蛇！</b>真的走鵑會跳開閃躲、抓住蛇頭往石頭上甩。蛇太長吞不下，就讓<b>尾巴掛在嘴外面</b>，一邊走一邊慢慢吞。', '<b>You beat the rattlesnake!</b> Real roadrunners dodge, grab the snake’s head and bash it on a rock. If it is too long to swallow, they walk around with <b>the tail hanging out of their beak</b> and swallow it bit by bit.'],
    day: ['<b>你過完走鵑的一天了！</b>曬太陽、吃東西得到水、鹽腺排鹽、飛上樹枝躲郊狼、和夥伴合力對付響尾蛇：每一招都是科學家真的觀察到的沙漠生存本領。', '<b>You survived a whole roadrunner day!</b> Sunbathing, getting water from food, the salt gland, flying up to dodge a coyote and teaming up against a rattlesnake: every trick is a desert survival skill scientists have really observed.'],
  };
  const REC = {
    cartoon: { ico: '📺', name: ['嗶嗶鳥卡通', 'The cartoon'], text: ['1949 年 9 月 17 日，卡通《Fast and Furry-ous》第一次讓嗶嗶鳥和郊狼出場。真的走鵑不會「嗶嗶」叫，牠會發出像鴿子的「咕——咕——」，還會喀喀地敲嘴巴。', 'On 17 September 1949 the cartoon “Fast and Furry-ous” first brought the Road Runner and Wile E. Coyote to the screen. Real roadrunners do not go “beep beep”: they coo like doves and clatter their bills.'], how: ['失敗一次', 'Fail once'], date: ['1949/9/17', '1949/9/17'] },
    xtrack: { ico: '🐾', name: ['X 形腳印', 'X-shaped tracks'], text: ['走鵑是杜鵑家族的，腳有兩根腳趾朝前、兩根朝後，在沙上留下 X 形的腳印，看不出牠往哪裡走。', 'Roadrunners belong to the cuckoo family. Two toes point forwards and two backwards, leaving X-shaped tracks in the sand that hide which way the bird went.'], how: ['過第 1 關', 'Clear level 1'], date: ['杜鵑家族', 'Cuckoo family'] },
    sun: { ico: '☀️', name: ['背上的太陽能板', 'Solar panel on its back'], text: ['1971 年，科學家 Ohmart 和 Lasiewski 在《Science》發表：走鵑在黑暗中體溫會降低，早上曬太陽就能用很少的能量暖回來；在攝氏 9 度的冷空氣裡曬太陽，消耗的能量跟休息時差不多。', 'In 1971 the scientists Ohmart and Lasiewski reported in “Science” that roadrunners let their body temperature drop in the dark and warm up again by sunbathing at little energy cost: sunbathing at 9 °C, they used about as much energy as when resting.'], how: ['過第 2 關', 'Clear level 2'], date: ['1971', '1971'] },
    salt: { ico: '👁️', name: ['眼睛前面的鹽腺', 'Salt gland by the eye'], text: ['1970 年的研究量到：走鵑鹽腺排出的鹽水，鹽比尿濃大約 6 倍。排掉一樣多的鹽，用的水少很多，跟海鳥的鹽腺一樣。', 'A 1970 study measured that the liquid from a roadrunner’s salt gland is about 6 times saltier than its urine, so getting rid of the same salt costs far less water, just like the salt glands of seabirds.'], how: ['過第 3 關', 'Clear level 3'], date: ['1970', '1970'] },
    snake: { ico: '🐍', name: ['合力對付響尾蛇', 'Teaming up on a rattler'], text: ['康乃爾大學鳥類研究室記錄：兩隻走鵑會合作，一隻吸引響尾蛇的注意，另一隻從後面壓住蛇頭，再往石頭上甩。', 'The Cornell Lab of Ornithology describes pairs working together: one distracts the rattlesnake while the other pins its head and bashes it against a rock.'], how: ['過第 4 關', 'Clear level 4'], date: ['觀察紀錄', 'Field notes'] },
    state: { ico: '🏜️', name: ['新墨西哥州州鳥', 'New Mexico’s state bird'], text: ['1949 年 3 月 16 日，美國新墨西哥州把走鵑定為州鳥。牠住在北美洲西南部的沙漠和灌木叢。', 'On 16 March 1949, New Mexico made the roadrunner its state bird. It lives in the deserts and scrublands of south-western North America.'], how: ['過第 5 關', 'Clear level 5'], date: ['1949/3/16', '1949/3/16'] },
  };
  // 走鵑身體大發現：答答看
  const CARD_TEXT = {
    sun: { ico: '🥶', q: ['清晨好冷，身體冷冷的跑不快，怎麼辦？', 'A cold morning: too chilly to run fast. What now?'],
      a: [['☀️ 背對太陽、張開背上的羽毛，曬黑皮膚', '☀️ Back to the sun, lift the back feathers, warm the black skin'], ['🥶 站著一直發抖', '🥶 Stand and shiver'], ['😴 睡到中午再起床', '😴 Sleep until noon']],
      why: ['背上的<b>黑皮膚</b>很會吸收陽光的熱，像太陽能板。發抖也會暖，可是很花能量。', 'The <b>black skin</b> on its back soaks up the sun’s heat like a solar panel. Shivering warms you too, but costs lots of energy.'], part: ['背上的黑皮膚', 'Black skin on the back'] },
    water: { ico: '🏜️', q: ['沙漠裡找不到水喝，怎麼辦？', 'No water to drink in the desert. What now?'],
      a: [['🦅 每天飛到很遠的湖', '🦅 Fly to a far-away lake every day'], ['🦎 吃蜥蜴、蟲和老鼠，從食物得到水', '🦎 Eat lizards, bugs and mice to get water from food'], ['🌵 舔仙人掌的刺', '🌵 Lick cactus spines']],
      why: ['走鵑大部分的水都從<b>食物</b>來，有水的時候也會喝。牠飛不遠，不會每天飛去找湖。', 'A roadrunner gets most of its water from <b>food</b>, and drinks when it finds water. It cannot fly far, so no daily trips to a lake.'], part: ['嘴巴：吃食物得到水', 'Beak: water from food'] },
    salt: { ico: '🧂', q: ['吃下太多鹽，要怎麼排掉又不浪費水？', 'Too much salt: how to get rid of it without wasting water?'],
      a: [['👁️ 從眼睛前面的鹽腺，排出很濃的鹽水', '👁️ Push out very salty liquid from a gland in front of the eye'], ['🚽 尿很多尿把鹽沖掉', '🚽 Pee a lot to wash it out'], ['🤧 打噴嚏', '🤧 Sneeze']],
      why: ['鹽腺排出的鹽水比尿濃大約 <b>6 倍</b>，排一樣多的鹽，用的水少很多。海鳥也有這種鹽腺。', 'The gland’s liquid is about <b>6 times</b> saltier than urine, so the same salt costs much less water. Seabirds have salt glands like this too.'], part: ['眼睛前面的鹽腺', 'Salt gland by the eye'] },
    feet: { ico: '🐾', q: ['走鵑在沙上留下的腳印長什麼樣子？', 'What do a roadrunner’s tracks in the sand look like?'],
      a: [['🦆 三根腳趾朝前、有蹼', '🦆 Three toes forwards, webbed'], ['⭕ 圓圓的', '⭕ Round'], ['❌ X 形：兩根腳趾朝前、兩根朝後', '❌ An X: two toes forwards, two backwards']],
      why: ['走鵑是<b>杜鵑家族</b>，腳趾兩前兩後，腳印是 X 形，很難看出牠往哪邊走。', 'Roadrunners are in the <b>cuckoo family</b>: two toes forwards and two backwards make X-shaped tracks, so it is hard to tell which way they went.'], part: ['兩前兩後的腳趾', 'Two toes forwards, two back'] },
    wings: { ico: '🐺', q: ['郊狼追來了！郊狼跑得比走鵑快，怎麼辦？', 'A coyote! It runs faster than a roadrunner. What now?'],
      a: [['🌳 拍翅膀飛上樹枝或高的地方', '🌳 Flap up onto a branch or somewhere high'], ['🏃 一直直直地跑，跟牠比速度', '🏃 Keep running straight and race it'], ['🙈 閉上眼睛', '🙈 Close your eyes']],
      why: ['郊狼最快接近時速 70 公里，走鵑大約 30 公里。走鵑<b>飛不遠</b>，但會短短飛一下，飛到高處。', 'A coyote can reach nearly 70 km/h; a roadrunner about 30. Roadrunners <b>cannot fly far</b>, but they can flap up to a high perch.'], part: ['短短的翅膀', 'Short wings'] },
    voice: { ico: '🔊', q: ['卡通裡的嗶嗶鳥會「嗶嗶！」叫，真的走鵑呢？', 'The cartoon bird says “beep beep!”. What about a real roadrunner?'],
      a: [['📢 也是嗶嗶叫', '📢 Beep beep, too'], ['🕊️ 像鴿子「咕——咕——」，還會喀喀敲嘴巴', '🕊️ A dove-like “coo… coo…”, plus clattering its bill'], ['🦁 會吼叫', '🦁 It roars']],
      why: ['真的走鵑會發出一串<b>往下降的咕咕聲</b>，也會用嘴巴喀喀喀地敲出聲音。', 'Real roadrunners give a series of <b>falling dove-like coos</b> and also clatter their bills.'], part: ['喉嚨：咕咕叫', 'Throat: coo coo'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-roadrunner-records', []).filter((k) => REC[k]);
  let best = load('kidsci-roadrunner-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let quizDone = load('kidsci-roadrunner-quiz', []); if (!Array.isArray(quizDone)) quizDone = [];
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const rg = { lv: 0, s: M.start(0), stage: 'ready', held: { run: false, jump: false, sun: false }, cv: {}, keys: { run: false, jump: false, sun: false }, glandReq: false, peckReq: false, input: {}, tries: 1, fails: 0, demo: false, auto: false, endT: 0, stars: 0, newBest: false, fresh: null, showRec: null, acc: 0, cam: { x: -3, z: 1 }, slow: 0, seen: {}, prints: [], lastPrint: 0 };
  const qz = { q: 0, picked: null, wrong: null, glow: null, glowT: 0, done: quizDone.length >= M.CARDS.length };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); rg.fresh = id; save('kidsci-roadrunner-records', records);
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
        const n = a.sampleRate, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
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
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.35, 0.18, gain);
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  function buzz(pattern) { try { if (!reduce && navigator.vibrate) navigator.vibrate(pattern); } catch { /* 沒有震動也沒關係 */ } }
  /** 走鵑真正的叫聲：一串往下降、像鴿子的咕咕聲。 */
  function coo() { for (let i = 0; i < 5; i++) tone('sine', 430 - i * 28, 380 - i * 28, 0.32, 0.12, i * 0.36); }
  const sndJump = () => burst('bandpass', 700, 1500, 0.16, 0.12, 0, 1.2);
  const sndFlap = () => burst('lowpass', 900, 300, 0.12, 0.16, 0, 0.8);
  const sndEat = () => { tone('square', 300, 140, 0.07, 0.06); setTimeout(() => tone('square', 260, 120, 0.07, 0.06), 70); };
  const sndOuch = () => { tone('sawtooth', 900, 300, 0.25, 0.1); buzz([60, 30, 60]); };
  const sndRattle = () => burst('highpass', 5200, 4200, 0.05, 0.11, 0, 0.5);
  const sndHiss = () => burst('highpass', 3200, 2400, 0.35, 0.16, 0, 0.4);
  const sndPeck = () => { tone('triangle', 1600, 700, 0.06, 0.2); burst('bandpass', 2000, 900, 0.06, 0.15, 0, 2); };
  const sndHowl = () => { tone('sine', 420, 820, 0.5, 0.1); tone('sine', 820, 520, 0.7, 0.1, 0.5); };
  const sndDrip = () => { tone('sine', 1500, 2400, 0.08, 0.08); tone('sine', 1200, 1800, 0.08, 0.06, 0.1); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { rg.keys = { run: false, jump: false, sun: false }; } });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  let U = 40, GY = 300;      // 一公尺幾點、地面在畫面哪裡
  const VIEW = { x0: -500, x1: 500, y0: -320, y1: 320 };   // 身體大發現用的虛擬畫面
  const VIEW_NARROW = { x0: -440, x1: 250, y0: -290, y1: 300 };
  let cam2 = { s: 1, ox: 0, oy: 0 };
  function fit() {
    if (tab === 'run') {
      const base = clamp(Math.min(ch / 5.4, cw / (cw < 600 ? 10.5 : 12.5)), 24, 80);
      U = base * rg.cam.z; GY = ch * 0.8;
      return;
    }
    const V = cw < 600 ? VIEW_NARROW : VIEW;   // 手機：鏡頭靠近一點，走鵑畫大一點
    const w = V.x1 - V.x0, h = V.y1 - V.y0, s = Math.min(cw / w, ch / h);
    cam2 = { s, ox: cw / 2 - (V.x0 + w / 2) * s, oy: ch / 2 - (V.y0 + h / 2) * s };
  }
  const px = (x) => (x - rg.cam.x) * U, py = (y) => GY - y * U;   // 世界 → 螢幕
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 && !reduce ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * U, 0, 0, dpr * U, dpr * (-rg.cam.x * U + rnd(-j, j)), dpr * (GY + rnd(-j, j))); }
  function world2() { ctx.setTransform(dpr * cam2.s, 0, 0, dpr * cam2.s, dpr * cam2.ox, dpr * cam2.oy); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 在螢幕座標寫字（有描邊），不會超出畫面。 */
  function text(t, x, y, { size = 13, color = '#fff', align = 'center', weight = 800, outline = 'rgba(40,18,6,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(t).width;
    const lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const X = clamp(x, lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(t, X, y); ctx.fillStyle = color; ctx.fillText(t, X, y);
    return w;
  }
  function floatText(t, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children], same = live.find((el) => el.dataset.t === t);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1500); return; }
    const el = document.createElement('span'); el.dataset.t = t; el.textContent = t; if (big) el.className = 'big';
    el.style.top = `${clamp(y, 80, ch - 50) + live.length * 34}px`;
    box.append(el); const w = el.offsetWidth || 180;
    const hw = w * 0.6 + 6; el.style.left = `${clamp(x, hw, Math.max(hw, cw - hw))}px`;   // 放大動畫時也不會超出畫面
    el._t = setTimeout(() => el.remove(), 1500);
  }
  const fx = (x, y, t, big) => floatText(t, px(x), py(y), big);   // 在世界座標飄字

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 0.3; }
      else if (p.kind === 'confetti') { p.vy -= 3 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'drop' || p.kind === 'feather') p.vy -= (p.kind === 'drop' ? 9 : 1.2) * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'dust') { ctx.fillStyle = `rgba(233,196,140,${0.6 * a})`; ctx.beginPath(); ctx.arc(p.x, -p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = p.col || '#bfe9ff'; ctx.beginPath(); ctx.ellipse(p.x, -p.y, p.r * 0.7, p.r, 0, 0, 7); ctx.fill(); }
      else if (p.kind === 'feather') { ctx.save(); ctx.translate(p.x, -p.y); ctx.rotate(p.rot); ctx.fillStyle = '#8a6a48'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.3, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, -p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#ffe58a'; ctx.beginPath(); ctx.arc(p.x, -p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(0.2, Math.PI - 0.2), v = rnd(2, 7) * k; puff(x + rnd(-0.5, 0.5) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.05, 0.1) * k, rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 20; i++) { const a = rnd(6.28), v = rnd(1, 3.5) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.03, 0.06) * k, rnd(0.3, 0.8)); }
  }

  // ---------- 玩法一：極速走鵑 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(rg.lv);
  function resetRun() {
    Object.assign(rg, { s: M.start(rg.lv), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, glandReq: false, peckReq: false, slow: 0, seen: {}, prints: [], lastPrint: 0 });
    rg.held = { run: false, jump: false, sun: false }; rg.cv = {}; rg.keys = { run: false, jump: false, sun: false }; rg.input = {};
    rg.cam = { x: -3, z: 1 }; parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || rg.stage === 'run' || !M.LEVELS[i]) return;
    ac(); rg.lv = i; rg.tries = 1; rg.showRec = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startRun(demo = false) {
    if (rg.stage === 'run') return;
    ac(); if (rg.stage !== 'ready') resetRun();
    rg.demo = !!demo; rg.stage = 'run'; rg.showRec = null; rg.fresh = null;
    tone('sine', 500, 900, 0.2, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (rg.stage === 'run') return; rg.tries++; resetRun(); startRun(); }
  function demo() { if (rg.stage === 'run') return; resetRun(); startRun(true); }
  function gland() { if (rg.stage !== 'run' || rg.demo || rg.auto) return; ac(); rg.glandReq = true; }
  function peck() { if (rg.stage !== 'run' || rg.demo || rg.auto) return; ac(); rg.peckReq = true; }
  function finish(res) {
    const s = rg.s; rg.endT = 0;
    rg.held = { run: false, jump: false, sun: false }; rg.cv = {}; rg.keys = { run: false, jump: false, sun: false };
    if (res === 'goal') {
      rg.stage = 'win'; rg.stars = M.stars(s, rg.lv);
      confetti(s.x, 1.2, 1); ding(); setTimeout(() => coo(), 300); buzz([40, 40, 80]);
      floatText(T('跑到了！', 'Made it!'), cw * 0.5, ch * 0.35, true);
      if (!rg.demo) {
        rg.newBest = rg.stars > (best[rg.lv] || 0);
        if (rg.newBest) { best[rg.lv] = rg.stars; save('kidsci-roadrunner-stars', best); }
        unlock(['xtrack', 'sun', 'salt', 'snake', 'state'][rg.lv]);
      }
    } else {
      rg.stage = 'fail'; rg.fails++; rg.slow = 0.6;
      tone('sine', 600, 200, 0.5, 0.13); buzz([90, 50, 140]); shake = 0.4;
      if (res === 'coyote') { for (let i = 0; i < 10; i++) puff(s.x - 0.4, s.y + 0.6, rnd(-2, 1), rnd(1, 3), 'feather', rnd(0.12, 0.2), rnd(1.2, 2)); sndHowl(); }
      if (res === 'thorn') for (let i = 0; i < 8; i++) puff(s.x, s.y + 0.6, rnd(-2, 2), rnd(1, 3), 'feather', rnd(0.1, 0.16), rnd(1, 1.6));
      if (!rg.demo) unlock('cartoon');
    }
    renderPanel();
  }
  function stepRun(dt) {
    stepParts(dt);
    const lv = lvNow();
    if (rg.stage === 'run') {
      const pressRun = rg.held.run || rg.keys.run || !!rg.cv.run, pressJump = rg.held.jump || rg.keys.jump || !!rg.cv.jump, pressSun = rg.held.sun || rg.keys.sun;
      const inp = rg.demo || rg.auto ? null : { run: pressRun, jump: pressJump, sun: pressSun, gland: rg.glandReq, peck: rg.peckReq };
      rg.glandReq = false; rg.peckReq = false;
      // 慢動作：響尾蛇咬下去的那一瞬間
      const d0 = rg.s.duel, k = d0 && (d0.ph === 'strike') && !reduce ? 0.35 : 1;
      rg.acc += dt * k;
      let first = true;
      while (rg.acc >= DT && rg.stage === 'run') {
        rg.acc -= DT;
        const before = rg.s;
        const use = inp ? (first ? inp : { ...inp, gland: false, peck: false }) : M.autopilot(before, rg.lv);
        rg.input = use; first = false;
        rg.s = M.step(before, use, DT, rg.lv);
        events(before, rg.s);
        if (rg.s.res) { finish(rg.s.res); break; }
      }
    } else if (rg.stage === 'fail' || rg.stage === 'win') rg.endT += dt;
    rg.slow = Math.max(0, rg.slow - dt);
    // 鏡頭：對決的時候拉近
    const s = rg.s, base = U / rg.cam.z;
    let tz = 1, tx = s.x - (cw / base) * (narrow ? 0.2 : 0.24);
    if (s.duel || (rg.stage === 'fail' && s.res === 'bite')) { tz = narrow ? 1.2 : 1.55; const sx = lv.snake.x, right = sx + (lv.snake.mate ? 3.3 : 1.2); tx = (s.x - 1 + right) / 2 - (cw / (base * tz)) / 2; }
    rg.cam.z += (tz - rg.cam.z) * Math.min(1, dt * 3);
    rg.cam.x += (tx - rg.cam.x) * (reduce ? 1 : Math.min(1, dt * (s.duel ? 3 : 8)));
    updateRun();
  }
  /** 比較前後兩個狀態，放音效、粒子、飄字。 */
  function events(a, b) {
    const lv = lvNow();
    if (b.jumps !== a.jumps) { sndJump(); for (let i = 0; i < 5; i++) puff(b.x - 0.2, 0.05, rnd(-1.5, 0), rnd(0.2, 0.8), 'dust', rnd(0.06, 0.12), 0.5); }
    if (b.flying && !a.flying) sndFlap();
    if (b.flying && Math.floor(b.flyT * 8) !== Math.floor(a.flyT * 8)) sndFlap();
    if (b.ate > a.ate) {
      sndEat(); buzz(15);
      const kind = b.duel === null && a.duel ? 'snake' : 'food';
      if (kind !== 'snake') fx(b.x + 0.5, b.y + 1.6, lv.water !== undefined ? T('💧 +水', '💧 +water') : T('😋 好吃', '😋 Yum'));
      for (let i = 0; i < 6; i++) puff(b.x + 0.5, b.y + 0.7, rnd(-1, 1), rnd(0.5, 2), 'spark', 0.04, 0.4, '#ffe58a');
    }
    if (b.hits > a.hits) { sndOuch(); shake = 0.3; fx(b.x, b.y + 1.8, T('🌵 哎唷！', '🌵 Ouch!')); }
    if (b.trips > a.trips) { tone('triangle', 300, 150, 0.15, 0.1); fx(b.x, b.y + 1.6, T('絆了一下', 'Tripped')); for (let i = 0; i < 8; i++) puff(b.x, 0.1, rnd(-2, 2), rnd(0.2, 1), 'dust', rnd(0.08, 0.15), 0.6); }
    if (b.glands > a.glands) { sndDrip(); fx(b.x + 0.8, b.y + 1.5, T('👁️ 排鹽！省水', '👁️ Salt out! Water saved')); for (let i = 0; i < 6; i++) puff(b.x + 0.55, b.y + 1.0, rnd(0.2, 1), rnd(0, 1), 'drop', rnd(0.04, 0.06), 0.6, '#ffffff'); }
    if (b.kidney > a.kidney) { burst('lowpass', 600, 200, 0.8, 0.14); fx(b.x, b.y + 1.9, T('🚽 鹽滿了，用尿排：水 −40！', '🚽 Salt full, out in urine: water −40!'), true); for (let i = 0; i < 14; i++) puff(b.x - 0.3, 0.3, rnd(-1.5, -0.2), rnd(0, 1), 'drop', rnd(0.05, 0.08), 0.8, '#ffe98a'); }
    if (b.sunning && Math.random() < 0.15) puff(b.x - 0.1 + rnd(-0.2, 0.2), b.y + 1.0, rnd(-0.2, 0.2), rnd(0.4, 0.8), 'spark', 0.03, 0.8, '#ffb347');
    if (b.sunning && !a.sunning) tone('sine', 300, 600, 0.6, 0.05);
    if (b.y <= 0 && b.v > 2 && b.x - rg.lastPrint > 0.9) { rg.lastPrint = b.x; rg.prints.push(b.x); if (rg.prints.length > 40) rg.prints.shift(); if (Math.floor(b.x / 0.9) % 2) tone('triangle', 180, 120, 0.03, 0.03); }
    if (b.v > 6 && b.y <= 0 && Math.random() < 0.3) puff(b.x - 0.5, 0.05, rnd(-2, -0.5), rnd(0.1, 0.5), 'dust', rnd(0.05, 0.1), 0.45);
    if (b.runner && a.runner) {
      if (b.runner.awake && !a.runner.awake) { fx(b.runner.x, 1.2, T('🦎 牠醒了！快追！', '🦎 It woke up! Chase it!'), true); tone('square', 900, 1300, 0.12, 0.05); }
      if (b.runner.caught && !a.runner.caught) fx(b.x + 0.5, 1.8, T('🦎 抓到早餐了！', '🦎 Breakfast caught!'), true);
    }
    // 響尾蛇
    const da = a.duel, db = b.duel;
    if (db && !da) { fx(lv.snake.x, 1.9, T('🐍 響尾蛇！', '🐍 Rattlesnake!'), true); shake = 0.2; }
    if (db) {
      if (db.ph === 'rattle' && Math.floor(db.t * 16) !== Math.floor((da ? da.t : 0) * 16)) sndRattle();
      if (db.ph === 'wind' && (!da || da.ph !== 'wind') && db.target === 'me' && !db.feint) { tone('square', 700, 900, 0.1, 0.05); }
      if (db.ph === 'strike' && da && da.ph !== 'strike') { sndHiss(); shake = 0.25; if (db.target === 'me') { fx(b.x, 2.2, T('閃開了！', 'Dodged!')); buzz(30); } else fx(lv.snake.x + 2.2, 2.2, T('夥伴跳開了！', 'Partner dodged!')); }
      if (db.feints > (da ? da.feints : 0)) fx(lv.snake.x, 2.1, T('🤥 假動作！', '🤥 A fake!'));
      if (db.hits > (da ? da.hits : 0)) { sndPeck(); shake = 0.3; buzz(40); fx(lv.snake.x - 0.6, 1.6, T(`啄中！${db.hits} / ${M.SNAKE_HITS}`, `Peck! ${db.hits} / ${M.SNAKE_HITS}`), true); for (let i = 0; i < 10; i++) puff(lv.snake.x - 1.4, 0.35, rnd(-2, 2), rnd(0.5, 2.5), 'spark', 0.05, 0.5, '#fff6b0'); }
      if (b.early > a.early) { fx(b.x, 2.2, T('太早了！牠要咬了！', 'Too early! Here it comes!')); tone('sawtooth', 300, 200, 0.15, 0.06); }
      if (db.ph === 'eat' && da && da.ph !== 'eat') { buzz([40, 30, 40, 30, 80]); for (let k = 0; k < 3; k++) setTimeout(() => { sndPeck(); shake = 0.2; }, k * 300); }
    }
    if (!db && da && b.snakeDone) { confetti(b.x, 1.2, 0.8); ding(); fx(b.x + 1, 2.2, T('🐍 吃掉了！', '🐍 Gulp!'), true); }
    // 郊狼
    if (b.coy && !a.coy) { sndHowl(); fx(b.x - 3, 1.8, T('🐺 郊狼追來了！', '🐺 A coyote!'), true); shake = 0.3; buzz([50, 30, 50]); }
    if (b.perched && !a.perched) { ding(); fx(b.x, b.y + 1.6, T('🌳 飛上樹枝了！', '🌳 Up on the branch!')); }
    if (b.coy && a.coy && b.coy.ph === 'leave' && a.coy.ph !== 'leave') fx(b.x - 2, 1.6, T('郊狼放棄了～', 'The coyote gave up~'));
    // 第一次看到的東西
    const near = lv.items.find((o) => o.k === 'bush' && o.x - b.x < 7 && o.x - b.x > 3);
    if (near && !rg.seen.bush && !rg.demo) { rg.seen.bush = true; fx(near.x, 2.6, T('按住「跳」飛過去！', 'Hold Jump to fly over!')); }
  }

  // ---------- 畫沙漠 ----------
  const SKIES = {
    dawn: ['#3b2d5c', '#d9706a', '#ffcf8a'], noon: ['#3f8fd6', '#8fc9ee', '#f4e3b8'], day: ['#4d86c6', '#a6cfe8', '#f6dcae'],
  };
  function skyKind() {
    const lv = lvNow(), s = rg.s;
    if (lv.id === 'sun') return mix(0, 1, clamp(s.x / 120, 0, 1));
    if (lv.id === 'day') return clamp(s.x / 260, 0, 1);
    return lv.id === 'water' ? 1 : 0.8;
  }
  function mixCol(a, b, t) { const p = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join(',')})`; }
  function drawBack() {
    screen();
    const k = skyKind(), dawn = k < 0.5, kk = dawn ? k * 2 : (k - 0.5) * 2;
    const A = dawn ? SKIES.dawn : SKIES.day, B = dawn ? SKIES.day : SKIES.noon;
    const g = ctx.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, mixCol(A[0], B[0], kk)); g.addColorStop(0.6, mixCol(A[1], B[1], kk)); g.addColorStop(1, mixCol(A[2], B[2], kk));
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, GY + 2);
    // 太陽：早上低低的、中午高高的
    const sunX = cw * mix(0.12, 0.62, k), sunY = mix(GY * 0.78, GY * 0.18, k), sr = clamp(U * 0.9, 16, 44);
    const sg = ctx.createRadialGradient(sunX, sunY, sr * 0.3, sunX, sunY, sr * 3);
    sg.addColorStop(0, 'rgba(255,240,180,.9)'); sg.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, sr * 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, sr, 0, 7); ctx.fill();
    // 遠方的平頂山
    const par = (f) => -rg.cam.x * U * f;
    ctx.fillStyle = mixCol('#7a4a5e', '#c98a64', k);
    for (let i = -1; i < 6; i++) {
      const w = cw * 0.55, x = ((i * w + par(0.05)) % (w * 5) + w * 5) % (w * 5) - w, top = GY - ch * (0.16 + 0.06 * ((i * 7) % 3));
      ctx.beginPath(); ctx.moveTo(x, GY); ctx.lineTo(x + w * 0.12, top); ctx.lineTo(x + w * 0.5, top); ctx.lineTo(x + w * 0.62, GY); ctx.fill();
    }
    // 中間的巨柱仙人掌（剪影）
    ctx.fillStyle = mixCol('#5b3a4c', '#9b6a52', k); ctx.globalAlpha = 0.38;
    for (let i = 0; i < 10; i++) {
      const span = cw * 1.6, x = ((i * span / 10 * 1.37 + par(0.3)) % span + span) % span - cw * 0.2, h = U * (2.2 + (i % 3) * 0.7), w = U * 0.32;
      ctx.beginPath(); ctx.roundRect(x - w / 2, GY - h, w, h, w / 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(x - w * 1.6, GY - h * 0.7, w * 0.7, h * 0.32, w / 3); ctx.fill(); ctx.fillRect(x - w * 1.6, GY - h * 0.44, w * 1.2, w * 0.6);
      if (i % 2) { ctx.beginPath(); ctx.roundRect(x + w * 0.9, GY - h * 0.8, w * 0.7, h * 0.36, w / 3); ctx.fill(); ctx.fillRect(x + w * 0.3, GY - h * 0.5, w * 1.2, w * 0.6); }
    }
    ctx.globalAlpha = 1;
    rg.sunPos = { x: sunX, y: sunY };
    // 地面
    const gg = ctx.createLinearGradient(0, GY, 0, ch);
    gg.addColorStop(0, mixCol('#c98d62', '#e8c18a', k)); gg.addColorStop(1, mixCol('#8a5a40', '#c99a62', k));
    ctx.fillStyle = gg; ctx.fillRect(0, GY, cw, ch - GY);
    ctx.strokeStyle = 'rgba(120,70,40,.25)'; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const x = ((i * 97 + par(1)) % (cw + 200) + cw + 200) % (cw + 200) - 100, y = GY + 8 + (i * 37) % Math.max(10, ch - GY - 12); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y); ctx.stroke(); }
  }
  // ---------- 畫東西（世界座標，y 往上：畫的時候用 -y） ----------
  function rock(o) { const cx = o.x + o.w / 2; ctx.fillStyle = '#8b7461'; ctx.beginPath(); ctx.ellipse(cx, -o.h * 0.45, o.w * 0.55, o.h * 0.55, 0, Math.PI, 0); ctx.lineTo(cx + o.w * 0.55, 0); ctx.lineTo(cx - o.w * 0.55, 0); ctx.fill(); ctx.fillStyle = '#a99079'; ctx.beginPath(); ctx.ellipse(cx - 0.1, -o.h * 0.6, o.w * 0.25, o.h * 0.2, -0.3, 0, 7); ctx.fill(); }
  function cactus(o) {
    const cx = o.x + o.w / 2;
    ctx.fillStyle = '#3f8f4f';
    ctx.beginPath(); ctx.ellipse(cx, -o.h * 0.42, o.w * 0.42, o.h * 0.42, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 0.12, -o.h * 0.82, o.w * 0.28, o.h * 0.2, 0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff6fa3'; ctx.beginPath(); ctx.arc(cx + 0.2, -o.h * 0.98, 0.07, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff6d6'; ctx.lineWidth = 0.025;
    for (let k = 0; k < 14; k++) { const a = k * 0.9, r = o.w * 0.4, y = -o.h * 0.42 + Math.sin(a) * o.h * 0.38, x = cx + Math.cos(a) * r * 0.95; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 0.1, y + Math.sin(a) * 0.1); ctx.stroke(); }
  }
  function bush(o) {
    ctx.fillStyle = '#5d7d3a';
    for (let k = 0; k < 7; k++) { const x = o.x + (k + 0.5) * o.w / 7, r = o.h * (0.42 + 0.12 * Math.sin(k * 2.3)); ctx.beginPath(); ctx.arc(x, -r * 1.1 + 0.05, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#76984a'; for (let k = 0; k < 6; k++) { const x = o.x + (k + 0.8) * o.w / 7; ctx.beginPath(); ctx.arc(x, -o.h * 0.75, o.h * 0.22, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#f5ecc8'; ctx.lineWidth = 0.025;
    for (let k = 0; k < 24; k++) { const x = o.x + 0.15 + (k / 24) * (o.w - 0.3), y = -o.h * (0.95 + 0.1 * Math.sin(k * 1.7)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.05, y - 0.12); ctx.stroke(); }
  }
  function lizard(x, y, k = 1, run = 0, col = '#9a8a3e') {
    ctx.save(); ctx.translate(x, -y); ctx.scale(k, k);
    const w = Math.sin(time * 18) * 0.06 * (run ? 1 : 0.3);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, -0.08, 0.22, 0.07, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.25, -0.1, 0.09, 0.055, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.2, -0.08); ctx.quadraticCurveTo(-0.38, -0.05 + w, -0.5, -0.02); ctx.stroke();
    ctx.lineWidth = 0.035;
    for (const [lx, d] of [[0.12, 1], [-0.1, -1]]) { ctx.beginPath(); ctx.moveTo(lx, -0.06); ctx.lineTo(lx + 0.05 * d + w, 0); ctx.stroke(); }
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(0.3, -0.12, 0.018, 0, 7); ctx.fill();
    ctx.restore();
  }
  function bugDraw(o) {
    const x = o.x + o.w / 2, y = o.y + Math.sin(time * 4 + o.x) * 0.12;
    ctx.save(); ctx.translate(x, -y);
    ctx.fillStyle = '#7fae3a'; ctx.beginPath(); ctx.ellipse(0, 0, 0.17, 0.06, -0.1, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(230,255,220,.6)'; ctx.beginPath(); ctx.ellipse(-0.02, -0.07, 0.14, 0.05 + 0.03 * Math.abs(Math.sin(time * 30)), -0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5b8a26'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(0.05, 0.03); ctx.lineTo(-0.05, 0.12); ctx.lineTo(-0.12, 0.08); ctx.stroke();
    ctx.restore();
  }
  function tree(tr) {
    ctx.fillStyle = '#6b4a2e';
    ctx.beginPath(); ctx.moveTo(tr.x - 0.18, 0); ctx.lineTo(tr.x - 0.1, -tr.h); ctx.lineTo(tr.x + 0.1, -tr.h); ctx.lineTo(tr.x + 0.2, 0); ctx.fill();
    ctx.fillStyle = '#7d5634'; ctx.beginPath(); ctx.roundRect(tr.x - tr.w - 0.1, -tr.h - 0.02, tr.w * 2 + 0.2, 0.14, 0.07); ctx.fill();
    ctx.fillStyle = 'rgba(96,138,70,.95)';
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(tr.x - tr.w + k * tr.w * 0.4 + 0.1, -tr.h - 1.25 - 0.18 * Math.sin(k * 2), 0.75, 0.45, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(128,170,90,.9)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(tr.x - tr.w * 0.7 + k * tr.w * 0.5, -tr.h - 1.5, 0.45, 0.28, 0, 0, 7); ctx.fill(); }
  }
  function hole(x) { ctx.fillStyle = '#4a2e1e'; ctx.beginPath(); ctx.ellipse(x, -0.02, 0.45, 0.14, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#b07a52'; ctx.beginPath(); ctx.ellipse(x + 0.5, -0.04, 0.25, 0.08, 0, Math.PI, 0); ctx.fill(); }
  function flag(x) {
    ctx.fillStyle = '#e9e2d0'; ctx.fillRect(x - 0.04, -2.2, 0.08, 2.2);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = (r + c) % 2 ? '#222' : '#fff'; ctx.fillRect(x + 0.04 + c * 0.2, -2.2 + r * 0.2 + Math.sin(time * 5 + c) * 0.03, 0.2, 0.2); }
  }
  /** 走鵑：(x, y) 是腳底；dir 1 往右；pose：run、stand、sun、fly、air、stun、peck、fail、perch、eat。 */
  function bird(x, y, { dir = 1, pose = 'run', phase = 0, k = 1, mate = false, tail = 0, sunAmt = 0 } = {}) {
    ctx.save(); ctx.translate(x, -y); ctx.scale(dir * k, k);
    const leg = '#5d6b8a', body = mate ? '#8a6c4c' : '#7b5a3c', light = '#efe0c4', dark = '#3a2a1e';
    const run = pose === 'run', bob = run ? Math.abs(Math.sin(phase)) * 0.05 : 0;
    ctx.translate(0, -bob);
    // 腳
    ctx.strokeStyle = leg; ctx.lineWidth = 0.065; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const hip = [0.0, -0.5];
    const legs = run ? [Math.sin(phase), Math.sin(phase + Math.PI)] : pose === 'fly' || pose === 'air' ? [0.6, 0.3] : pose === 'fail' ? [1.2, 0.9] : [0.15, -0.15];
    for (const a of legs) {
      const kx = hip[0] + Math.sin(a) * 0.18, ky = -0.26 - (run ? Math.max(0, Math.cos(a)) * 0.08 : 0), fx2 = kx + Math.sin(a) * 0.12 - (pose === 'air' || pose === 'fly' ? 0.15 : 0), fy = pose === 'air' || pose === 'fly' ? -0.12 : (run ? -Math.max(0, -Math.cos(a)) * 0.14 : 0);
      ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(kx, ky); ctx.lineTo(fx2, fy); ctx.stroke();
      // 腳趾：兩前兩後（X 形）
      ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(fx2, fy); ctx.lineTo(fx2 + 0.12, fy + 0.01); ctx.moveTo(fx2, fy); ctx.lineTo(fx2 - 0.1, fy + 0.01); ctx.stroke(); ctx.lineWidth = 0.065;
    }
    // 尾巴（長長的，像船舵）
    const tailUp = pose === 'stun' || pose === 'fail' ? 0.7 : pose === 'run' ? 0.15 + Math.sin(phase * 0.5) * 0.05 : pose === 'fly' ? 0.0 : 0.35;
    ctx.save(); ctx.translate(-0.3, -0.62); ctx.rotate(-tailUp);
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(0, -0.07); ctx.lineTo(-0.82, -0.12); ctx.lineTo(-0.86, 0.02); ctx.lineTo(0, 0.08); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-0.84, -0.1, 0.07, 0.1);
    ctx.restore();
    // 身體
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -0.65, 0.36, 0.17, -0.12, 0, 7); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(0.06, -0.56, 0.26, 0.09, -0.12, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,12,.55)'; ctx.lineWidth = 0.02; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-0.22 + i * 0.1, -0.74); ctx.lineTo(-0.18 + i * 0.1, -0.62); ctx.stroke(); }
    // 曬太陽：背上的羽毛張開，露出黑皮膚
    if (pose === 'sun' || sunAmt > 0) {
      const a = pose === 'sun' ? 1 : sunAmt;
      ctx.fillStyle = body; for (const d of [-1, 1]) { ctx.save(); ctx.translate(-0.05 + d * 0.2, -0.8); ctx.rotate(-d * 0.8 * a); ctx.beginPath(); ctx.ellipse(d * 0.04, -0.1, 0.07, 0.2, 0, 0, 7); ctx.fill(); ctx.fillStyle = dark; ctx.fillRect(d * 0.04 - 0.02, -0.28, 0.04, 0.16); ctx.restore(); ctx.fillStyle = body; }
      ctx.fillStyle = '#121212'; ctx.beginPath(); ctx.ellipse(-0.05, -0.83, 0.2, 0.07 + 0.05 * a, -0.1, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-0.1, -0.87, 0.07, 0.025, -0.1, 0, 7); ctx.fill();
      if (pose === 'sun') { ctx.strokeStyle = `rgba(255,170,60,${0.5 + 0.4 * Math.sin(time * 6)})`; ctx.lineWidth = 0.03; for (let i = 0; i < 3; i++) { const yy = -0.98 - i * 0.12 - ((time * 0.4) % 0.12); ctx.beginPath(); ctx.moveTo(-0.18 + i * 0.1, yy); ctx.quadraticCurveTo(-0.13 + i * 0.1, yy - 0.06, -0.18 + i * 0.1, yy - 0.12); ctx.stroke(); } }
    }
    // 翅膀
    if (pose === 'fly') {
      const f = Math.sin(time * 34);
      ctx.fillStyle = body; ctx.save(); ctx.translate(-0.02, -0.74); ctx.rotate(-0.9 - f * 0.7);
      ctx.beginPath(); ctx.ellipse(-0.3, 0, 0.36, 0.11, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-0.5, -0.03, 0.12, 0.06); ctx.restore();
    } else { ctx.fillStyle = '#5e4128'; ctx.beginPath(); ctx.ellipse(-0.04, -0.68, 0.22, 0.08, -0.15, 0, 7); ctx.fill(); }
    // 脖子和頭
    const lean = pose === 'run' ? 0.35 : pose === 'peck' ? 0.9 : pose === 'stand' || pose === 'perch' ? -0.05 : 0.15;
    ctx.save(); ctx.translate(0.26, -0.72); ctx.rotate(lean);
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(-0.06, 0.02); ctx.lineTo(0.06, -0.3); ctx.lineTo(0.16, -0.26); ctx.lineTo(0.08, 0.04); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.13, -0.32, 0.12, 0.1, 0, 0, 7); ctx.fill();
    // 頭冠
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(0.04, -0.38); ctx.lineTo(-0.06, -0.52); ctx.lineTo(0.12, -0.42); ctx.lineTo(0.08, -0.55); ctx.lineTo(0.2, -0.4); ctx.fill();
    // 眼睛後面的藍紅色皮膚
    ctx.fillStyle = '#4fa3d9'; ctx.beginPath(); ctx.ellipse(0.06, -0.31, 0.05, 0.025, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e2553a'; ctx.beginPath(); ctx.ellipse(0.0, -0.3, 0.03, 0.02, 0, 0, 7); ctx.fill();
    // 眼睛
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0.15, -0.34, 0.035, 0, 7); ctx.fill();
    ctx.fillStyle = '#111';
    if (pose === 'stun' || pose === 'fail') { ctx.strokeStyle = '#111'; ctx.lineWidth = 0.018; ctx.beginPath(); ctx.moveTo(0.12, -0.37); ctx.lineTo(0.18, -0.31); ctx.moveTo(0.18, -0.37); ctx.lineTo(0.12, -0.31); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0.16, -0.34, 0.018, 0, 7); ctx.fill(); }
    // 嘴巴
    ctx.fillStyle = '#2c2a28'; ctx.beginPath(); ctx.moveTo(0.22, -0.36); ctx.lineTo(0.5, -0.31); ctx.lineTo(0.22, -0.28); ctx.fill();
    if (tail > 0) { // 吞不下的蛇尾巴掛在嘴外面
      const L2 = 0.15 + 0.35 * tail; ctx.strokeStyle = '#b39a64'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0.42, -0.31); ctx.quadraticCurveTo(0.5, -0.31 + L2 * 0.6, 0.42 + Math.sin(time * 3) * 0.05, -0.31 + L2); ctx.stroke();
      ctx.fillStyle = '#e8d9a8'; ctx.beginPath(); ctx.ellipse(0.42 + Math.sin(time * 3) * 0.05, -0.31 + L2 + 0.04, 0.03, 0.05, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
    if (pose === 'stun') { ctx.fillStyle = '#ffe14d'; for (let i = 0; i < 3; i++) { const a = time * 6 + i * 2.1; ctx.beginPath(); ctx.arc(0.3 + Math.cos(a) * 0.25, -1.25 + Math.sin(a) * 0.06, 0.05, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  /** 響尾蛇：盤在 x；head 是頭往前伸的比例（0 盤著、1 伸到最長）、back 是往後縮。 */
  function snake(x, d, lv) {
    const t = d ? d.ph : 'rattle', u = d && d.dur ? clamp(d.t / d.dur, 0, 1) : 0, dirT = d && d.target === 'mate' ? 1 : -1;
    let ext = 0, back = 0, flash = 0;
    if (t === 'wind') back = u; else if (t === 'strike') ext = u; else if (t === 'open') ext = 1; else if (t === 'hurt') { ext = 1; flash = 1 - u; } else if (t === 'back') ext = 1 - u;
    if (t === 'eat') ext = 1;
    const SK = 1.3;
    ctx.save(); ctx.translate(x, 0); ctx.scale(SK, SK);
    // 盤起來的身體
    const cols = ['#b39a64', '#8a6f40'];
    for (let i = 0; i < 3; i++) { ctx.fillStyle = cols[i % 2]; ctx.beginPath(); ctx.ellipse(0.1 * dirT * -1, -0.12 - i * 0.12, 0.6 - i * 0.12, 0.12, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(60,40,20,.6)'; ctx.lineWidth = 0.03; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 0.12, -0.05); ctx.lineTo(i * 0.12 + 0.05, -0.2); ctx.stroke(); }
    // 響尾（一直在抖）
    const rx = -dirT * 0.65, ry = -0.35, sh = t === 'rattle' || t === 'wind' ? Math.sin(time * 60) * 0.04 : 0;
    ctx.fillStyle = '#e2cf9a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(rx - dirT * i * 0.06 + sh, ry - i * 0.07, 0.05, 0.035, 0, 0, 7); ctx.fill(); }
    if (t === 'rattle' && !reduce) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.025; for (let i = 1; i <= 2; i++) { ctx.beginPath(); ctx.arc(rx, ry - 0.12, 0.12 + i * 0.08, -2.4, -0.7); ctx.stroke(); } }
    // 脖子和頭：從盤子的頂端出去
    const nx0 = 0.1 * dirT, ny0 = -0.45;
    const reach = (d && d.target === 'mate') ? 1.9 : 2.0;
    const hx = nx0 + dirT * (0.35 - back * 0.25 + ext * reach), hy = mix(-0.95 - back * 0.1, -0.25, ext);
    ctx.strokeStyle = '#a3895a'; ctx.lineWidth = 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(nx0, ny0); ctx.bezierCurveTo(nx0 - dirT * (0.35 * (1 - ext) + back * 0.15), -0.95, hx - dirT * 0.3, hy - 0.05, hx, hy); ctx.stroke();
    ctx.fillStyle = flash > 0 && Math.floor(time * 20) % 2 ? '#ffffff' : '#9c824f';
    ctx.beginPath(); ctx.ellipse(hx + dirT * 0.08, hy, 0.17, 0.1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffde59'; ctx.beginPath(); ctx.arc(hx + dirT * 0.12, hy - 0.04, 0.025, 0, 7); ctx.fill();
    if (t === 'strike' || t === 'wind') { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(hx + dirT * 0.2, hy + 0.02); ctx.lineTo(hx + dirT * 0.18, hy + 0.12); ctx.lineTo(hx + dirT * 0.14, hy + 0.03); ctx.fill(); }
    ctx.strokeStyle = '#d8344a'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(hx + dirT * 0.24, hy); ctx.lineTo(hx + dirT * (0.34 + 0.04 * Math.sin(time * 20)), hy + 0.02); ctx.stroke();
    ctx.restore();
    return { hx: x + hx * SK, hy: -hy * SK };
  }
  function coyote(c, s) {
    const run = c.ph !== 'wait', ph = time * 14, dir = c.ph === 'leave' ? -1 : 1;
    ctx.save(); ctx.translate(c.x, 0); ctx.scale(dir, 1);
    const fur = '#9a7d5c', belly = '#d8c3a2';
    ctx.strokeStyle = '#7d6247'; ctx.lineWidth = 0.1; ctx.lineCap = 'round';
    if (run) for (const [hx, a] of [[0.45, ph], [0.35, ph + 2], [-0.45, ph + 1], [-0.35, ph + 3]]) { ctx.beginPath(); ctx.moveTo(hx, -0.55); ctx.lineTo(hx + Math.sin(a) * 0.25, -0.05 - Math.max(0, Math.cos(a)) * 0.12); ctx.stroke(); }
    else { for (const hx of [0.4, 0.3]) { ctx.beginPath(); ctx.moveTo(hx, -0.5); ctx.lineTo(hx + 0.05, 0); ctx.stroke(); } ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(-0.25, -0.3, 0.35, 0.28, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, run ? -0.62 : -0.55, 0.62, 0.22, run ? 0 : -0.5, 0, 7); ctx.fill();
    ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(0.1, run ? -0.52 : -0.45, 0.4, 0.09, run ? 0 : -0.5, 0, Math.PI); ctx.fill();
    // 尾巴
    ctx.fillStyle = '#86694c'; ctx.beginPath(); ctx.ellipse(-0.75, run ? -0.7 : -0.12, 0.35, 0.1, run ? 0.3 : 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2e2218'; ctx.beginPath(); ctx.arc(-1.05, run ? -0.78 : -0.12, 0.07, 0, 7); ctx.fill();
    // 頭
    const hx = run ? 0.7 : 0.45, hy = run ? -0.78 : -1.05;
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(hx, hy, 0.2, 0.15, run ? 0 : -0.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx + 0.1, hy - 0.02); ctx.lineTo(hx + (run ? 0.42 : 0.3), hy + (run ? 0.02 : -0.25)); ctx.lineTo(hx + 0.1, hy + 0.1); ctx.fill();
    ctx.fillStyle = '#2a1e14'; ctx.beginPath(); ctx.arc(hx + (run ? 0.42 : 0.3), hy + (run ? 0.03 : -0.25), 0.035, 0, 7); ctx.fill();
    ctx.fillStyle = '#7d6247'; for (const ex of [-0.08, 0.06]) { ctx.beginPath(); ctx.moveTo(hx + ex - 0.05, hy - 0.1); ctx.lineTo(hx + ex, hy - 0.34); ctx.lineTo(hx + ex + 0.07, hy - 0.1); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + 0.07, hy - 0.04, 0.035, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hx + 0.08, hy - 0.04, 0.016, 0, 7); ctx.fill();
    if (c.ph === 'chase') { ctx.fillStyle = '#e8606a'; ctx.beginPath(); ctx.ellipse(hx + 0.28, hy + 0.13, 0.06, 0.03, 0.3, 0, 7); ctx.fill(); }
    ctx.restore();
    if (c.ph === 'wait') { screen(); text('❓', px(c.x + 0.4), py(1.7), { size: 20 }); world(); }
  }
  function drawRun() {
    const s = rg.s, lv = lvNow();
    drawBack();
    world();
    const x0 = rg.cam.x - 2, x1 = rg.cam.x + cw / U + 2;
    // X 形腳印
    ctx.strokeStyle = 'rgba(110,70,40,.4)'; ctx.lineWidth = 0.025;
    for (const p of rg.prints) { if (p < x0 || p > x1) continue; ctx.beginPath(); ctx.moveTo(p - 0.07, 0.03); ctx.lineTo(p + 0.07, 0.09); ctx.moveTo(p - 0.07, 0.09); ctx.lineTo(p + 0.07, 0.03); ctx.stroke(); }
    if (lv.coyote) tree(lv.coyote.tree);
    if (lv.runner) hole(lv.runner.hole + 0.6);
    flag(lv.len);
    lv.items.forEach((o, k) => {
      if (o.x + o.w < x0 || o.x > x1) return;
      if (o.k === 'rock') rock(o); else if (o.k === 'cactus') cactus(o); else if (o.k === 'bush') bush(o);
      else if (o.k === 'lizard' && !s.eaten.includes(k)) lizard(o.x + o.w / 2, 0, 1.15, 0);
      else if (o.k === 'bug' && !s.eaten.includes(k)) bugDraw(o);
    });
    // 早餐蜥蜴
    if (s.runner && !s.runner.caught && !s.runner.gone) {
      lizard(s.runner.x, 0, 1.6, s.runner.awake ? 1 : 0, '#c98a3a');
      if (!s.runner.awake) { screen(); text('💤', px(s.runner.x + 0.3), py(0.9), { size: 16 }); text(T('早餐', 'Breakfast'), px(s.runner.x), py(1.4), { size: narrow ? 11 : 12.5, color: '#fff3d6' }); world(); }
    }
    // 響尾蛇和夥伴
    let head = null;
    if (lv.snake && !s.snakeDone) {
      head = snake(lv.snake.x, s.duel, lv);
      if (lv.snake.mate) {
        const d = s.duel, jumpy = d && d.target === 'mate' && (d.ph === 'wind' || d.ph === 'strike') ? Math.sin(time * 14) * 0.15 + 0.25 : 0;
        bird(lv.snake.x + 2.6, jumpy + (d && d.target === 'mate' && d.ph === 'strike' ? 0.6 : 0), { dir: -1, pose: jumpy ? 'fly' : 'stand', mate: true });
        if (s.x > lv.snake.x - 14) { screen(); text(T('夥伴', 'Partner'), px(lv.snake.x + 2.75), py(1.95), { size: narrow ? 11 : 12.5, color: '#fff3d6' }); world(); }
      }
    }
    if (s.coy) coyote(s.coy, s);
    // 走鵑
    let pose = 'run';
    const fail = rg.stage === 'fail';
    if (fail) pose = 'fail';
    else if (s.stun > 0) pose = 'stun';
    else if (s.sunning) pose = 'sun';
    else if (s.duel && s.duel.ph === 'hurt') pose = 'peck';
    else if (s.flying) pose = 'fly';
    else if (s.y > 0.02 && !s.perched) pose = 'air';
    else if (s.v < 0.4) pose = s.perched ? 'perch' : 'stand';
    const tumble = fail && s.res === 'dry' ? Math.min(1, rg.endT * 2) : 0;
    ctx.save();
    if (tumble) { ctx.translate(s.x, 0); ctx.rotate(-tumble * 1.3); ctx.translate(-s.x, 0); }
    bird(s.x, s.y + (fail && s.res === 'bite' ? Math.max(0, Math.sin(rg.endT * 8) * 0.3) * Math.exp(-rg.endT) : 0), { pose, phase: s.x * 3.2, tail: s.tail });
    ctx.restore();
    if (fail && s.res === 'thorn') { ctx.strokeStyle = '#3f8f4f'; ctx.lineWidth = 0.03; for (let i = 0; i < 9; i++) { const a = i * 0.7; ctx.beginPath(); ctx.moveTo(s.x + Math.cos(a) * 0.3, -s.y - 0.65 + Math.sin(a) * 0.2); ctx.lineTo(s.x + Math.cos(a) * 0.45, -s.y - 0.65 + Math.sin(a) * 0.32); ctx.stroke(); } }
    // 曬太陽：陽光照在背上的黑皮膚
    if (s.sunning && rg.sunPos) {
      screen();
      const bx = px(s.x - 0.05), by = py(s.y + 0.85), sp = rg.sunPos;
      const gr = ctx.createLinearGradient(sp.x, sp.y, bx, by); gr.addColorStop(0, 'rgba(255,230,150,.05)'); gr.addColorStop(1, 'rgba(255,200,90,.55)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(sp.x, sp.y - 10); ctx.lineTo(bx - U * 0.3, by); ctx.lineTo(bx + U * 0.3, by); ctx.lineTo(sp.x, sp.y + 10); ctx.fill();
      text(T(`☀️ 曬背 +${M.SUN_RATE}°C／秒`, `☀️ Sunbathing +${M.SUN_RATE} °C/s`), bx, by - U * 0.9, { size: narrow ? 13 : 15, color: '#ffe8a8' });
      world();
    }
    // 體溫冷冷的：藍色的冷氣
    if (lv.temp !== undefined && s.temp < 37.5 && !fail) { ctx.fillStyle = `rgba(160,210,255,${0.35 + 0.2 * Math.sin(time * 5)})`; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(s.x - 0.5 + i * 0.4, -s.y - 1.25 - ((time * 0.6 + i * 0.3) % 0.6), 0.06, 0, 7); ctx.fill(); } }
    drawParts();
    // 對決的提示
    screen();
    if (s.duel && head && rg.stage === 'run') {
      const d = s.duel, hpx = px(head.hx), hpy = py(head.hy);
      if (d.ph === 'wind' && d.target === 'me' && !d.feint) { const a = 0.6 + 0.4 * Math.sin(time * 30); ctx.strokeStyle = `rgba(255,60,50,${a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hpx, hpy, U * 0.45, 0, 7); ctx.stroke(); text(T('⚠️ 要咬了！跳！', '⚠️ Strike! Jump!'), hpx, hpy - U * 0.8, { size: narrow ? 17 : 22, color: '#ffd2c8' }); }
      else if (d.ph === 'wind' && (d.feint || d.target === 'mate')) { ctx.strokeStyle = 'rgba(255,200,80,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hpx, hpy, U * 0.42, 0, 7); ctx.stroke(); }
      if (d.ph === 'open') { const a = 0.6 + 0.4 * Math.sin(time * 20); ctx.strokeStyle = `rgba(120,255,140,${a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hpx, hpy, U * 0.4, 0, 7); ctx.stroke(); text(T('👊 現在！啄！', '👊 Now! Peck!'), hpx, hpy - U * 0.75, { size: narrow ? 17 : 22, color: '#d8ffd9' }); }
      text(`🐍 ${'●'.repeat(d.hits)}${'○'.repeat(M.SNAKE_HITS - d.hits)}`, narrow ? cw - 46 : cw / 2, narrow ? 132 : 44, { size: narrow ? 15 : 18, color: '#fff3d6' });
    }
    // 提示
    if (rg.stage === 'ready') { const k = 0.55 + 0.45 * Math.sin(time * 4); text(T('按住「🏃 跑」・點「⤴ 跳」', 'Hold “🏃 Run” · tap “⤴ Jump”'), px(s.x + 2.4), py(2.2), { size: narrow ? 15 : 19, color: `rgba(255,243,214,${k})` }); }
    if (rg.stage === 'run' && lv.temp !== undefined && s.temp < M.T_WARM - 0.5 && s.v < 0.4 && !s.sunning && !rg.demo) text(T('按住「☀️ 曬背」', 'Hold “☀️ Sunbathe”'), px(s.x + 1.6), py(1.9), { size: narrow ? 14 : 17, color: '#ffe2a8' });
    if (s.coy && s.coy.ph === 'chase' && lv.coyote && !s.perched && rg.stage === 'run') { const tr = lv.coyote.tree; text(T('⬆ 飛上樹枝！', '⬆ Fly up here!'), px(tr.x), py(tr.h + 0.55), { size: narrow ? 13 : 16, color: '#fff3d6' }); }
    if (rg.stage === 'fail' && rg.endT > 0.3) text(T('再試一次！', 'Try again!'), px(s.x), py(s.y + 2.4), { size: 16, color: '#ffe2cc' });
    hud();
  }
  /** 畫面上的資訊：左上角量表、右上角速度、下面的路線。 */
  function hud() {
    screen();
    const s = rg.s, lv = lvNow();
    text(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${rg.lv + 1} 關：`, `Level ${rg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, narrow ? cw / 2 - 20 : cw / 2, 16, { size: narrow ? 13 : 15 });
    if (rg.demo) text(T('👀 隊長示範', '👀 Captain demo'), cw / 2, narrow ? 64 : 34, { size: 12.5, color: '#fff3d6' });
    // 量表
    const rows = [['⚡', T('體力', 'Energy'), s.energy / 100, s.energy > 30 ? '#ffd34d' : '#ff6b5a', `${Math.round(s.energy)}`]];
    if (lv.temp !== undefined) rows.push(['🌡️', T('體溫', 'Body'), clamp((s.temp - 33) / 8, 0, 1), s.temp >= M.T_WARM - 0.3 ? '#ff8a3d' : s.temp >= 37 ? '#ffc34d' : '#7fc6ff', `${s.temp.toFixed(1)}°`]);
    if (lv.water !== undefined) { rows.push(['💧', T('水分', 'Water'), s.water / 100, s.water > 30 ? '#5cc8ff' : '#ff6b5a', `${Math.round(s.water)}`]); rows.push(['🧂', T('鹽分', 'Salt'), s.salt / 100, s.salt > 70 ? '#ff6b5a' : '#f3f0e6', `${Math.round(s.salt)}`]); }
    ctx.font = `700 ${narrow ? 11 : 12.5}px ${FONT}`;
    const lw = Math.ceil(Math.max(...rows.map((r) => ctx.measureText(`${r[0]}${r[1]}`).width))) + 10;
    const x0 = 8, y0 = 30, rh = narrow ? 19 : 22, bw = narrow ? 54 : 84, w = lw + bw + (narrow ? 36 : 44);
    ctx.fillStyle = 'rgba(40,20,10,.55)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, rows.length * rh + 8, 10); ctx.fill();
    rows.forEach(([ico, name, f, col, val], i) => {
      const y = y0 + 4 + i * rh + rh / 2;
      ctx.font = `700 ${narrow ? 11 : 12.5}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff3e0'; ctx.fillText(`${ico}${name}`, x0 + 6, y);
      const bx = x0 + lw;
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(bx, y - 5, bw, 10);
      ctx.fillStyle = col; ctx.fillRect(bx, y - 5, bw * clamp(f, 0, 1), 10);
      if (ico === '🧂') { ctx.fillStyle = 'rgba(255,90,70,.9)'; ctx.fillRect(bx + bw - 2, y - 7, 3, 14); }
      if (ico === '🌡️') { ctx.fillStyle = '#fff'; ctx.fillRect(bx + bw * ((M.T_WARM - 33) / 8) - 1, y - 7, 2, 14); }
      ctx.textAlign = 'right'; ctx.font = `800 ${narrow ? 11 : 12.5}px ${FONT}`; ctx.fillStyle = '#fff'; ctx.fillText(val, x0 + w - 6, y);
    });
    // 速度和仙人掌刺
    const sx0 = cw - (narrow ? 82 : 98), sy0 = 62;
    ctx.fillStyle = 'rgba(40,20,10,.55)'; ctx.beginPath(); ctx.roundRect(sx0, sy0, narrow ? 74 : 90, narrow ? 54 : 60, 10); ctx.fill();
    const kmh = Math.round(M.kmh(s.v));
    ctx.textAlign = 'center'; ctx.fillStyle = kmh >= 28 ? '#ffd34d' : '#fff'; ctx.font = `900 ${narrow ? 19 : 23}px ${FONT}`; ctx.fillText(`${kmh}`, sx0 + (narrow ? 37 : 45), sy0 + 17);
    ctx.font = `700 ${narrow ? 10 : 11}px ${FONT}`; ctx.fillStyle = '#f3dcc0'; ctx.fillText(T('公里／時', 'km/h'), sx0 + (narrow ? 37 : 45), sy0 + (narrow ? 32 : 35));
    ctx.font = `${narrow ? 12 : 13}px ${FONT}`; ctx.fillText(`${'🌵'.repeat(s.hits)}${'♡'.repeat(Math.max(0, M.THORNS - s.hits))}`, sx0 + (narrow ? 37 : 45), sy0 + (narrow ? 45 : 50));
    // 路線
    const by = ch - 16, bx0 = 14, bx1 = cw - 14;
    ctx.fillStyle = 'rgba(40,20,10,.5)'; ctx.beginPath(); ctx.roundRect(bx0 - 4, by - 7, bx1 - bx0 + 8, 14, 7); ctx.fill();
    const fx2 = (x) => mix(bx0, bx1, clamp(x / lv.len, 0, 1));
    ctx.fillStyle = '#ffb45c'; ctx.beginPath(); ctx.roundRect(bx0, by - 3, fx2(s.x) - bx0, 6, 3); ctx.fill();
    ctx.font = `${narrow ? 12 : 14}px ${FONT}`; ctx.textAlign = 'center';
    if (lv.coyote) ctx.fillText('🌳', fx2(lv.coyote.tree.x), by - 12);
    if (lv.snake) ctx.fillText('🐍', fx2(lv.snake.x), by - 12);
    ctx.fillText('🏁', fx2(lv.len) - 4, by - 12);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(fx2(s.x), by, 6, 0, 7); ctx.fill();
  }

  // ---------- 玩法二：走鵑身體大發現 ----------
  const BO = { x: -40, y: 210, s: 300 };   // 大走鵑畫在哪裡、放大幾倍
  const PART = { back: { x: -55, y: -62, r: 50, lab: [-130, -20] }, beak: { x: 150, y: -102, r: 30, lab: [70, 48] }, eye: { x: 95, y: -106, r: 26, lab: [0, -58] }, feet: { x: -40, y: 200, r: 55, lab: [0, 78] }, wing: { x: -110, y: 30, r: 55, lab: [-40, 80] }, throat: { x: 70, y: -48, r: 30, lab: [50, 66] } };
  function drawBody() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#f3b87a'); g.addColorStop(0.62, '#f7d9a6'); g.addColorStop(0.63, '#e2b27e'); g.addColorStop(1, '#c48d5e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world2();
    // 大大的走鵑（用跑步畫面的同一個函式，放大）
    ctx.save(); ctx.translate(BO.x, BO.y); ctx.scale(BO.s, BO.s);
    const doneParts = new Set(M.CARDS.filter((c) => quizDone.includes(c.id)).map((c) => c.part));
    bird(0, 0, { pose: doneParts.has('wing') && Math.sin(time * 2) > 0.6 ? 'fly' : 'stand', sunAmt: doneParts.has('back') ? 1 : 0, phase: 0 });
    ctx.restore();
    // X 腳印
    if (doneParts.has('feet')) { ctx.strokeStyle = 'rgba(110,60,30,.6)'; ctx.lineWidth = 6; for (const [x, y] of [[-300, 250], [-200, 268], [130, 250], [230, 268]]) { ctx.beginPath(); ctx.moveTo(x - 18, y - 6); ctx.lineTo(x + 18, y + 6); ctx.moveTo(x - 18, y + 6); ctx.lineTo(x + 18, y - 6); ctx.stroke(); } }
    // 鹽腺滴下來
    if (doneParts.has('eye')) { const t = (time * 0.8) % 1; ctx.fillStyle = `rgba(255,255,255,${1 - t})`; ctx.beginPath(); ctx.ellipse(PART.eye.x + 10, PART.eye.y + 18 + t * 60, 6, 9, 0, 0, 7); ctx.fill(); }
    // 太陽
    if (doneParts.has('back')) { ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(-380, -250, 40, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,190,90,.8)'; ctx.lineWidth = 5; ctx.setLineDash([14, 12]); ctx.lineDashOffset = -time * 40; ctx.beginPath(); ctx.moveTo(-345, -230); ctx.lineTo(PART.back.x - 30, PART.back.y - 30); ctx.stroke(); ctx.setLineDash([]); }
    if (doneParts.has('throat')) { const k = (time * 1.2) % 1; ctx.strokeStyle = `rgba(90,50,20,${1 - k})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(PART.beak.x + 30, PART.beak.y, 26 + k * 50, -0.7, 0.7); ctx.stroke(); }
    // 亮起來的地方
    for (const c of M.CARDS) {
      const p = PART[c.part], on = doneParts.has(c.part) || qz.glow === c.id, glowing = qz.glow === c.id;
      if (!on) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, 7); ctx.fill(); ctx.fillStyle = '#7a4a2a'; ctx.font = `800 20px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', p.x, p.y + 1); continue; }
      ctx.strokeStyle = glowing ? `rgba(255,255,255,${0.6 + 0.4 * Math.sin(time * 10)})` : 'rgba(255,240,200,.75)'; ctx.lineWidth = glowing ? 7 : 4;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (glowing ? 1 + 0.08 * Math.sin(time * 8) : 1), 0, 7); ctx.stroke();
    }
    drawParts2();
    // 標籤（螢幕座標）
    screen();
    for (const c of M.CARDS) {
      if (!doneParts.has(c.part) && qz.glow !== c.id) continue;
      const p = PART[c.part], X = cam2.ox + (p.x + p.lab[0]) * cam2.s, Y = cam2.oy + (p.y + p.lab[1]) * cam2.s;
      text(L(CARD_TEXT[c.id].part), X, Y, { size: narrow ? 11 : 13.5, color: '#fff8e8', outline: 'rgba(90,40,10,.85)' });
    }
    text(T(`走鵑身體大發現 ${quizDone.length} / ${M.CARDS.length}`, `Roadrunner body discoveries ${quizDone.length} / ${M.CARDS.length}`), cw / 2, 18, { size: narrow ? 13.5 : 16, outline: 'rgba(90,40,10,.85)' });
  }
  function drawParts2() { for (const p of parts) { const a = p.life / p.max; ctx.globalAlpha = Math.min(1, a * 2); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); } ctx.globalAlpha = 1; }
  function stepBody(dt) {
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.rot += p.vr * dt; }
    if (qz.glow) { qz.glowT += dt; }
    updateBody();
  }
  function confetti2(x, y) { const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff']; for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(150, 520); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(5, 10), rnd(1.4, 2.4), cols[i % cols.length]); } }
  function pick(i) {
    if (qz.done || qz.picked !== null) return;
    ac(); const c = M.CARDS[qz.q];
    if (i === c.ok) {
      qz.picked = i; qz.wrong = null; qz.glow = c.id; qz.glowT = 0; ding(); setTimeout(() => pop(1320, 0.08), 160); buzz(30);
      if (!quizDone.includes(c.id)) { quizDone.push(c.id); save('kidsci-roadrunner-quiz', quizDone); }
      const p = PART[c.part]; for (let k = 0; k < 24; k++) { const a = rnd(6.28), v = rnd(80, 260); puff(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v - 120, 'confetti', rnd(4, 8), rnd(0.8, 1.4), ['#ffd34d', '#fff', '#ff8a3d'][k % 3]); }
      if (c.id === 'voice') coo();
      if (c.id === 'salt') sndDrip();
      if (c.id === 'wings') sndFlap();
    } else { qz.wrong = i; tone('sine', 300, 180, 0.3, 0.12); buzz(60); }
    renderPanel();
  }
  function nextCard() {
    if (qz.picked === null) return;
    qz.q++; qz.picked = null; qz.wrong = null; qz.glow = null;
    if (qz.q >= M.CARDS.length) { qz.done = true; confetti2(0, -100); ding(); setTimeout(() => coo(), 250); }
    pop(600, 0.08); renderPanel();
  }
  function resetQuiz() { Object.assign(qz, { q: 0, picked: null, wrong: null, glow: null, done: false }); parts.length = 0; renderPanel(); }

  // ---------- 隊長說話 ----------
  function techMode() {
    const lv = lvNow(), s = rg.s;
    if (lv.water !== undefined && (lv.temp === undefined || s.temp >= M.T_WARM - 0.3 || s.salt >= 40)) return 'gland';
    if (lv.temp !== undefined) return 'sun';
    return 'none';
  }
  function runTalk() {
    const lv = lvNow(), s = rg.s, st = rg.stage;
    if (st === 'ready') return L(READY[lv.id]);
    if (st === 'win') return rg.demo ? T('看到了嗎？<b>早一點跳、灌木叢按住飛、先曬背、吃東西得到水、鹽快滿就排鹽，蛇伸長了才啄。</b>換你！', 'See? <b>Jump early, hold to fly over bushes, sunbathe first, eat for water, push out salt before it fills up, and peck only when the snake is stretched out.</b> Your turn!') : L(CLEAR[lv.id]);
    if (st === 'fail') return `${L(FAIL[s.res])} ${L(FIX[s.res])}${rg.fresh === 'cartoon' ? T(' 你拿到一張<b>紀錄卡</b>：卡通裡的嗶嗶鳥！', ' You got a <b>record card</b>: the cartoon Road Runner!') : ''}`;
    if (rg.demo) return T('看隊長示範……注意隊長什麼時候<b>跳</b>、什麼時候<b>按住飛</b>。', 'Watch the Captain… notice when to <b>jump</b> and when to <b>hold and fly</b>.');
    const d = s.duel;
    if (d) {
      if (d.ph === 'eat') return T('抓住蛇頭甩一甩……<b>吃掉了！</b>太長吞不下，尾巴先掛在嘴外面，慢慢吞。', 'Grab the head, bash, bash… <b>gulp!</b> Too long to swallow in one go, so the tail hangs out for now.');
      if (d.ph === 'open' || d.ph === 'hurt') return T('牠咬空了，身體伸得長長的，<b>快點「🐦 啄」牠的頭！</b>', 'It missed and is all stretched out: <b>tap “🐦 Peck” on its head now!</b>');
      if (d.target === 'mate') return T('響尾蛇在看你的<b>夥伴</b>！等牠咬過去、身體伸長，再從旁邊<b>啄</b>。', 'The snake is watching your <b>partner</b>! Wait for it to strike and stretch out, then <b>peck</b> from the side.');
      if (d.ph === 'wind' && !d.feint) return T('<b>頭往後縮了：快跳！</b>', '<b>Its head pulled back: jump now!</b>');
      if (lv.snake.plan) return T('沙沙沙……小心<b>假動作</b>：牠會縮頭又不咬。<b>出現紅圈才跳</b>，綠圈才啄。', 'Tsss… beware of <b>fake strikes</b>: it pulls back without striking. <b>Jump at the red ring</b>, peck at the green ring.');
      return T('沙沙沙……牠在警告你。<b>盯著頭</b>：往後縮、出現紅圈就跳！', 'Tsss… it is warning you. <b>Watch the head</b>: when it pulls back and a red ring appears, jump!');
    }
    if (s.coy) {
      if (s.perched && s.coy.ph !== 'leave') return T('<b>躲好了！</b>郊狼不會飛也爬不上來，在樹下等……再等一下牠就放棄了。', '<b>Safe up here!</b> The coyote cannot fly or climb, so it waits below… it will give up soon.');
      if (s.coy.ph === 'leave') return T('郊狼放棄了！<b>按住「🏃 跑」</b>繼續出發。', 'The coyote gave up! <b>Hold “🏃 Run”</b> to set off again.');
      return T('郊狼比你快，<b>跑不贏</b>！到樹下<b>按住「⤴ 跳」拍翅膀</b>飛上樹枝，再<b>放開「跑」</b>停在上面。', 'The coyote is faster, <b>you can’t outrun it</b>! At the tree, <b>hold “⤴ Jump” to flap</b> up to the branch, then <b>let go of Run</b> to stay put.');
    }
    if (s.sunning) return T('曬太陽中……背上的<b>黑皮膚</b>吸收陽光的熱，體溫一直升高，<b>幾乎不花體力</b>！', 'Sunbathing… the <b>black skin</b> on your back soaks up the sun’s heat and you warm up <b>using almost no energy</b>!');
    if (lv.temp !== undefined && s.temp < M.T_WARM - 0.5) return s.v < 0.4 ? T('好冷，在<b>發抖</b>……發抖也會暖，可是很花體力。<b>按住「☀️ 曬背」</b>比較省！', 'Brrr, you are <b>shivering</b>… it warms you, but costs a lot of energy. <b>Hold “☀️ Sunbathe”</b>: much cheaper!') : T('身體冷冷的，<b>跑不快</b>！停下來<b>曬背</b>，體溫到 39°C 以上就能全速跑。', 'Your body is cold, so you <b>can’t run fast</b>! Stop and <b>sunbathe</b>: above 39 °C you can run at full speed.');
    if (s.runner && s.runner.awake && !s.runner.caught) return T('早餐蜥蜴醒來逃跑了！<b>快追</b>，在牠鑽回洞裡之前抓到牠！', 'Breakfast is awake and running! <b>Chase it</b> before it reaches its burrow!');
    if (s.stun > 0) return T('哎唷，被刺到了！下次<b>早一點跳</b>。', 'Ouch, pricked! Next time <b>jump a bit earlier</b>.');
    if (lv.water !== undefined && s.salt >= 65) return T('<b>鹽快滿了！點「👁️ 排鹽」</b>，從眼睛前面的鹽腺排掉。等滿了就只能用尿排，很浪費水！', '<b>Salt nearly full! Tap “👁️ Salt out”</b> to push it out from the gland by your eye. If it fills up you must pee it out, which wastes water!');
    if (lv.water !== undefined && s.water < 35) return T('<b>水分好少！</b>沙漠沒有水喝，<b>吃蜥蜴和蟲</b>才有水。', '<b>Water is low!</b> There is nothing to drink, so <b>eat lizards and bugs</b> for water.');
    if (s.flying) return T('拍翅膀飛！走鵑<b>只能飛一下下</b>，飛很花體力。', 'Flap, flap! A roadrunner can only fly <b>a little way</b>, and flying is tiring.');
    const bushNear = lv.items.find((o) => o.k === 'bush' && o.x - s.x < 9 && o.x + o.w > s.x);
    if (bushNear) return T('前面是<b>大灌木叢</b>，太高跳不過：<b>按住「⤴ 跳」不要放</b>，拍翅膀飛過去！', 'A <b>big bush</b> ahead, too tall to jump: <b>keep holding “⤴ Jump”</b> and flap over it!');
    if (lv.snake && !s.snakeDone && lv.snake.x - s.x < 20) return T('前面好像有<b>響尾蛇</b>……準備好！', 'There’s a <b>rattlesnake</b> ahead… get ready!');
    if (lv.water !== undefined) return T('沒有水喝也沒關係：<b>吃蜥蜴和蟲</b>得到水，鹽多了就<b>排鹽</b>。', 'No water? No problem: <b>eat lizards and bugs</b> for water, and push out the <b>salt</b> when it builds up.');
    return T('<b>按住「🏃 跑」</b>，石頭、仙人掌<b>點一下跳</b>；吃蜥蜴和蟲補體力！', '<b>Hold “🏃 Run”</b> and <b>tap Jump</b> for rocks and cactus; eat lizards and bugs for energy!');
  }
  function bodyTalk() {
    if (qz.done) return T('<b>你是沙漠生存大師！</b>黑皮膚曬太陽、從食物得到水、鹽腺排鹽、X 形腳印、飛上高處躲郊狼、咕咕叫：走鵑全身都是沙漠黑科技。', '<b>You are a desert survival master!</b> Sunbathing black skin, water from food, a salt gland, X-shaped tracks, flying up to escape coyotes and cooing: the roadrunner is packed with desert tricks.');
    const c = M.CARDS[qz.q], X = CARD_TEXT[c.id];
    if (qz.picked !== null) return `✅ ${L(X.why)}`;
    if (qz.wrong !== null) return T('嗯……再想想看！走鵑在沙漠要<b>省能量、省水</b>。', 'Hmm… think again! In the desert a roadrunner must <b>save energy and water</b>.');
    return T('猜猜看，走鵑會怎麼做？答對了，牠身上的祕密就會<b>亮起來</b>！', 'Guess what a roadrunner does. Get it right and that body secret <b>lights up</b>!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('走鵑紀錄卡', 'Roadrunner record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${rg.fresh === r.id ? ' fresh' : ''}${rg.showRec === r.id ? ' on' : ''}" aria-pressed="${rg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${rg.showRec ? `<p class="fact">${REC[rg.showRec].ico} ${records.includes(rg.showRec) ? L(REC[rg.showRec].text) : T(`還沒拿到。${L(REC[rg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[rg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'run' ? rg.stage === 'run' || rg.stage === 'ready' : !qz.done; $('.lab')?.classList.toggle('free', !playing); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'run') {
      const lv = lvNow(), top = unlockedLevel(), st = rg.stage, s = rg.s, duel = !!s.duel;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐦 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'run' ? `<div class="pad${duel ? ' duel' : techMode() === 'none' ? ' two' : ''}" id="pad">
            ${duel ? `<button class="cta hold jump" id="jump" type="button" ${rg.demo ? 'disabled' : ''}>⤴ ${T('跳開', 'Dodge')}</button>
            <button class="cta peck" id="peck" type="button" ${rg.demo ? 'disabled' : ''}>🐦 ${T('啄！', 'Peck!')}</button>`
    : `${techMode() === 'none' ? '' : `<button class="pm tech" id="tech" type="button" ${rg.demo ? 'disabled' : ''}><span class="big" id="tech-ico"></span><span id="tech-txt"></span></button>`}
            <button class="cta hold run" id="run" type="button" ${rg.demo ? 'disabled' : ''}>🏃 ${T('按住跑', 'Hold: run')}</button>
            <button class="cta hold jump" id="jump" type="button" ${rg.demo ? 'disabled' : ''}>⤴ ${T('跳', 'Jump')}<small>${T('按住＝飛', 'hold = fly')}</small></button>`}
          </div>
          <p class="keys">${duel ? T('鍵盤：空白鍵或 ↑ 跳開、→ 或 Enter 啄', 'Keyboard: Space or ↑ to dodge, → or Enter to peck') : T('鍵盤：按住 → 跑、空白鍵或 ↑ 跳（按住飛）、↓ 曬背、E 排鹽', 'Keyboard: hold → to run, Space or ↑ to jump (hold to fly), ↓ to sunbathe, E for salt')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${rg.demo ? '👀' : '🏆'}</span><h3>${rg.demo ? T('隊長示範完成', 'Captain demo done') : T('過關了！', 'Level cleared!')}<small class="stars">${starsHtml(rg.demo ? 0 : rg.stars)}</small></h3></div>
            ${rg.demo ? '' : `<p class="small">${T(`★ 跑到終點　★ ${M.PAR[rg.lv]} 秒內（你用了 ${s.t.toFixed(1)} 秒）　★ 吃到全部食物（${s.ate} / ${M.preyCount(rg.lv)}）`, `★ Reach the flag　★ Within ${M.PAR[rg.lv]} s (you took ${s.t.toFixed(1)} s)　★ Eat all the food (${s.ate} / ${M.preyCount(rg.lv)})`)}${rg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${rg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : rg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[rg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[rg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：走鵑身體大發現 →', 'Next: roadrunner body discoveries →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!rg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${rg.lv === i}" ${i > top || st === 'run' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRun());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(rg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('body'));
      bindHold($('#run'), (on) => { rg.held.run = on; });
      bindHold($('#jump'), (on) => { rg.held.jump = on; });
      const tech = $('#tech');
      if (tech) {
        bindHold(tech, (on) => { if (techMode() === 'sun') rg.held.sun = on; else { rg.held.sun = false; if (on) gland(); } });
      }
      $('#peck')?.addEventListener('pointerdown', (e) => { e.preventDefault(); peck(); $('#peck').classList.add('down'); setTimeout(() => $('#peck')?.classList.remove('down'), 120); });
      $('#peck')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); peck(); } });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      runKey = ''; updateRun();
    } else {
      const c = M.CARDS[Math.min(qz.q, M.CARDS.length - 1)], X = CARD_TEXT[c.id];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${!qz.done ? `<div class="case"><span class="big">${X.ico}</span><div><small>${T(`第 ${qz.q + 1} / ${M.CARDS.length} 題`, `Question ${qz.q + 1} / ${M.CARDS.length}`)}</small><b>${L(X.q)}</b></div></div>
          <fieldset class="quiz"><legend>${T('走鵑會怎麼做？', 'What does a roadrunner do?')}</legend>${X.a.map((a, i) => `<button type="button" data-ans="${i}" class="${qz.picked === i ? 'right' : qz.wrong === i ? 'wrong' : ''}" ${qz.picked !== null ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${qz.picked !== null ? `<button class="cta next" id="nextq" type="button">${qz.q < M.CARDS.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}`
    : `<div class="badge"><span class="big">🏅</span><b>${T('沙漠生存大師', 'Desert survival master')}</b><span>${T('六個身體祕密都找到了！', 'All six body secrets found!')}</span></div>
          <p class="fact">🎧 ${T(`更多走鵑的故事，到宇宙島的<a href="${C.podcast.url}">${C.podcast.ep} 單集頁</a>聽隊長和浩奇博士說。`, `For more of the roadrunner’s story, listen to the Captain and Dr Haoqi on the <a href="${C.podcast.url}">${C.podcast.ep} episode page</a>.`)}</p>
          <button class="ghost" id="qagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          ${M.CARDS.map((k) => `<li class="${quizDone.includes(k.id) ? 'done' : ''}">${CARD_TEXT[k.id].ico} ${L(CARD_TEXT[k.id].part)}</li>`).join('')}
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => pick(+b.dataset.ans); });
      $('#nextq')?.addEventListener('click', nextCard);
      $('#qagain')?.addEventListener('click', resetQuiz);
      bodyKey = ''; updateBody();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { rg.showRec = rg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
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
  let runKey = '', bodyKey = '', padDuel = false;
  function updateRun() {
    if (tab !== 'run' || !$('#talk')) return;
    const s = rg.s, talk = runTalk(), mode = techMode();
    // 進入或離開響尾蛇對決：換按鈕
    if (rg.stage === 'run' && !!s.duel !== padDuel) { padDuel = !!s.duel; rg.held = { run: false, jump: false, sun: false }; renderPanel(); return; }
    const d = s.duel;
    const key = `${talk}|${mode}|${s.salt >= 40}|${s.temp < M.T_WARM - 0.5}|${s.v < 0.3}|${rg.stage}|${lang}|${d ? d.ph : ''}`;
    if (key === runKey) return; runKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const tech = $('#tech');
    if (tech) {
      $('#tech-ico').textContent = mode === 'sun' ? '☀️' : mode === 'gland' ? '👁️' : '🪶';
      $('#tech-txt').textContent = mode === 'sun' ? T('按住曬背', 'Sunbathe') : mode === 'gland' ? T('排鹽', 'Salt out') : T('—', '—');
      tech.classList.toggle('idle', mode === 'none');
      tech.classList.toggle('alert', (mode === 'sun' && s.temp < M.T_WARM - 0.5 && s.v < 0.3 && !s.sunning) || (mode === 'gland' && s.salt >= 60));
      tech.toggleAttribute('aria-disabled', mode === 'none');
    }
    $('#jump')?.classList.toggle('alert', !!(d && d.ph === 'wind' && d.target === 'me' && !d.feint));
    $('#peck')?.classList.toggle('alert', !!(d && d.ph === 'open'));
    canvas?.setAttribute('aria-label', T(`沙漠，第 ${rg.lv + 1} 關。走鵑跑了 ${Math.round(s.x)} 公尺，共 ${lvNow().len} 公尺，時速 ${Math.round(M.kmh(s.v))} 公里。`, `The desert, level ${rg.lv + 1}. The roadrunner has run ${Math.round(s.x)} of ${lvNow().len} metres at ${Math.round(M.kmh(s.v))} km/h.`));
  }
  function updateBody() {
    if (tab !== 'body' || !$('#talk')) return;
    const talk = bodyTalk(), key = `${talk}|${lang}`;
    if (key === bodyKey) return; bodyKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`一隻大走鵑，已經找到 ${quizDone.length} 個身體祕密。`, `A big roadrunner with ${quizDone.length} body secrets found.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (rg.stage === 'run') resetRun();
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'run' ? 'none' : 'manipulation';
    fit(); renderPanel();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('北美大荒漠', 'The North American desert')}</p>
          <h1>${T('荒漠極速<em>走鵑</em>', 'Desert speedster: the <em>roadrunner</em>')}</h1>
          <p class="sub">${T('有翅膀卻不愛飛、跑起來時速大約 30 公里、還敢吃響尾蛇！牠就是卡通「嗶嗶鳥」的真實原型。換你當一隻走鵑，在沙漠活過一天！', 'It has wings but would rather run, reaches about 30 km/h and even eats rattlesnakes! Meet the real bird behind the cartoon Road Runner. Now be a roadrunner and survive a day in the desert!')}</p>
          <p class="safety" role="note">⚠️ ${T('真的響尾蛇<b>有毒</b>！在野外看到蛇，要<b>站遠遠的、告訴大人</b>，千萬不要靠近或去抓。', 'Real rattlesnakes are <b>venomous</b>! If you see a snake outdoors, <b>keep well away and tell a grown-up</b>. Never go near it or try to catch it.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="run" aria-selected="${tab === 'run'}"><span class="n">1</span><span class="t">🐦 ${T('極速走鵑', 'Roadrunner dash')}<small>${T('跑、跳、曬背、排鹽、鬥蛇', 'Run, jump, sunbathe, salt, snake')}</small></span></button>
          <button type="button" role="tab" data-tab="body" aria-selected="${tab === 'body'}"><span class="n">2</span><span class="t">🔍 ${T('身體大發現', 'Body discoveries')}<small>${T('沙漠生存的祕密', 'Desert survival secrets')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('走鵑的三個沙漠祕密', 'Three desert secrets of the roadrunner')}</h2>
          <div class="steps">
            <article><div class="ico">🏃</div><h3>${T('愛跑不愛飛', 'Built to run, not fly')}</h3><p>${T('走鵑是<b>杜鵑家族</b>的，有翅膀也會飛，但只能短短飛一下，所以大多用跑的：時速大約 30 公里，長尾巴像<b>船舵</b>幫忙轉彎。腳趾兩前兩後，留下 <b>X 形</b>的腳印。', 'Roadrunners are in the <b>cuckoo family</b>. They can fly, but only a short way, so they mostly run, at about 30 km/h, steering with the long tail like a <b>rudder</b>. Two toes point forwards and two back, leaving <b>X-shaped</b> tracks.')}</p></article>
            <article><div class="ico">☀️</div><h3>${T('背上的太陽能板', 'A solar panel on its back')}</h3><p>${T('沙漠的晚上很冷，走鵑會讓體溫降低幾度來省能量。早上背對太陽、張開背上的羽毛，曬那一塊<b>黑皮膚</b>，用很少的能量就暖回來，才跑得快。', 'Desert nights are cold, so roadrunners let their body temperature drop a few degrees to save energy. In the morning they turn their backs to the sun, lift their feathers and warm a patch of <b>black skin</b>, getting warm again at little cost so they can run fast.')}</p></article>
            <article><div class="ico">💧</div><h3>${T('不喝水也能活', 'Living without a drink')}</h3><p>${T('走鵑大部分的水來自<b>食物</b>：蜥蜴、蟲、老鼠，連<b>響尾蛇</b>也吃。多出來的鹽從<b>眼睛前面的鹽腺</b>排出很濃的鹽水，比用尿排鹽省很多水。', 'Roadrunners get most of their water from <b>food</b>: lizards, insects, mice and even <b>rattlesnakes</b>. Extra salt leaves as very salty liquid from a <b>gland in front of each eye</b>, which uses far less water than urine.')}</p></article>
          </div>
          <p class="more">${T('走鵑對付響尾蛇時，會跳開閃過牠的攻擊，再抓住蛇頭往地上或石頭上甩；有時兩隻走鵑合作，一隻吸引注意、一隻從後面壓住蛇頭。卡通裡郊狼永遠追不到嗶嗶鳥，真的郊狼其實跑得比走鵑快，走鵑要靠躲進灌木叢或飛到高處逃走。', 'Against a rattlesnake, a roadrunner leaps aside from the strike, then grabs the head and bashes it on the ground or a rock; sometimes two work together, one distracting the snake while the other pins its head. In the cartoon the coyote never catches the Road Runner, but real coyotes are faster, so real roadrunners escape by ducking into bushes or flying up high.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：杜鵑家族的叛逆長子、有翅膀為什麼不愛飛、走得飛快的身體、以毒攻毒的響尾蛇對決，還有不用喝水的沙漠生存本領。', 'This experiment game goes with this episode of Science Good Listen: the rebel of the cuckoo family, why a bird with wings would rather run, a body built for speed, the rattlesnake showdown, and how it survives in the desert without drinking.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🏜️ ${T('去沙漠島逛逛', 'Visit Desert Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); runKey = ''; bodyKey = '';
    canvas.style.touchAction = tab === 'run' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    // 畫布：左半邊按住＝跑、右半邊按住＝跳（對決時：左邊跳開、右邊啄）
    canvas.onpointerdown = (e) => {
      if (tab !== 'run') return;
      if (rg.stage === 'ready') { startRun(); return; }
      if (rg.stage !== 'run' || rg.demo) return;
      ac(); e.preventDefault();
      const r = canvas.getBoundingClientRect(), right = e.clientX - r.left > r.width / 2;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      if (rg.s.duel) { if (right) peck(); else rg.cv[e.pointerId] = 'jump'; }
      else rg.cv[e.pointerId] = right ? 'jump' : 'run';
      syncCv();
    };
    const up = (e) => { delete rg.cv[e.pointerId]; syncCv(); };
    canvas.onpointerup = up; canvas.onpointercancel = up; canvas.onlostpointercapture = up;
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  function syncCv() { const v = Object.entries(rg.cv).filter(([k]) => k !== 'run' && k !== 'jump').map(([, v]) => v); rg.cv.run = v.includes('run'); rg.cv.jump = v.includes('jump'); }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_RUN = ['ArrowRight', 'd', 'D'], K_JUMP = [' ', 'ArrowUp', 'w', 'W'], K_SUN = ['ArrowDown', 's', 'S'], K_GLAND = ['e', 'E', 'q', 'Q'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || tab !== 'run') return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links')) return;
    if (rg.stage === 'run' && !rg.demo) {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      if (rg.s.duel && (isKey(e, K_RUN) || e.key === 'Enter')) { if (!e.repeat) peck(); e.preventDefault(); return; }
      if (isKey(e, K_RUN)) { rg.keys.run = true; e.preventDefault(); }
      else if (isKey(e, K_JUMP)) { rg.keys.jump = true; e.preventDefault(); }
      else if (isKey(e, K_SUN)) { rg.keys.sun = true; e.preventDefault(); }
      else if (isKey(e, K_GLAND)) { if (!e.repeat) gland(); e.preventDefault(); }
    } else if (rg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_RUN)) rg.keys.run = false;
    if (isKey(e, K_JUMP)) rg.keys.jump = false;
    if (isKey(e, K_SUN)) rg.keys.sun = false;
  });
  window.addEventListener('blur', () => { rg.keys = { run: false, jump: false, sun: false }; rg.held = { run: false, jump: false, sun: false }; rg.cv = {}; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'run') { stepRun(dt); fit(); drawRun(); } else { stepBody(dt); fit(); drawBody(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { rg.lv = unlockedLevel(); resetRun(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__roadrunner = { rg, qz, M, startRun, retry, demo, gland, peck, selectLevel, setTab, pick, nextCard, resetQuiz, play(i) { if (i !== undefined) rg.lv = i; resetRun(); rg.auto = true; startRun(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
