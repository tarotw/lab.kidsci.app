'use strict';
// 蛇舌雷達（吐舌頭、比較左右兩個舌尖的氣味，追著看不見的氣味路找到獵物）＋變色龍奈米調色（鳥嘌呤晶體間距改變顏色）。
// 規則和數字在 forktong-model.js。EP.189〈鋼鐵防護衣！揭開爬行動物的身體奧祕〉。
(() => {
  const C = window.CONFIG, M = window.ForktongModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'snake';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const EP = C.podcast.url;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    straight: { ico: '🐭', name: ['看不見的氣味路', 'The invisible scent trail'], short: ['氣味路', 'Trail'] },
    wiggle: { ico: '🌀', name: ['彎彎曲曲，別被發現', 'Twisty, and stay hidden'], short: ['別被發現', 'Stay hidden'] },
    fork: { ico: '🔀', name: ['岔路：新的還是舊的？', 'A fork: fresh or old?'], short: ['岔路', 'Fork'] },
    shed: { ico: '🌫️', name: ['快脫皮了，眼睛霧霧的', 'About to shed: cloudy eyes'], short: ['脫皮期', 'Shedding'] },
    strike: { ico: '🌙', name: ['真實事件：響尾蛇咬了就放開', 'True story: the rattlesnake strikes and lets go'], short: ['響尾蛇', 'Rattlesnake'] },
  };
  const READY = {
    straight: ['老鼠走過的地方留下<b>看不見的氣味路</b>。點<b>「👅 吐舌頭」</b>：分叉的舌尖會在<b>左、右</b>各沾一點氣味。<b>哪邊多就往哪邊轉</b>（按住 ◀ ▶），一樣多就直走！', 'A mouse left an <b>invisible scent trail</b>. Tap <b>“👅 Flick”</b>: your forked tongue picks up scent on the <b>left and right</b>. <b>Turn towards the side with more</b> (hold ◀ ▶), and go straight when they match!'],
    wiggle: ['這條路彎來彎去，而且老鼠在路的盡頭睡覺。<b>扭來扭去、一下左一下右</b>，牠會看到你！<b>多吐舌頭、穩穩地轉</b>。', 'This trail twists and turns, and the mouse is napping at the end. If you <b>wiggle left-right-left</b>, it will spot you! <b>Flick often and turn smoothly</b>.'],
    fork: ['前面有<b>岔路</b>！一條是老鼠<b>剛剛</b>走的，一條是<b>好幾天前</b>走的舊路。新的氣味比較<b>濃</b>，越走越濃；舊的淡淡的。', 'There is a <b>fork</b> ahead! One path is <b>fresh</b>, the other is <b>days old</b>. Fresh scent is <b>stronger</b> and gets stronger as you go; old scent is faint.'],
    shed: ['這條蛇<b>快脫皮</b>了：眼睛上那片透明的鱗片下面積了水，變得<b>霧霧的</b>，幾乎看不見。還<b>起風</b>了，氣味會被吹歪、讀數會亂跳。只能靠舌頭！', 'This snake is <b>about to shed</b>: fluid under the clear scale over its eyes makes them <b>cloudy</b>, so it can hardly see. And the <b>wind</b> is up, pushing the scent sideways and making readings jumpy. Only your tongue can help!'],
    strike: ['晚上，響尾蛇<b>咬了老鼠就放開</b>，免得被老鼠咬傷。中了毒液的老鼠跑走了。旁邊還有<b>別隻老鼠</b>的氣味路！跟著<b>💜 紫色</b>（被咬過的味道）走。', 'At night a rattlesnake <b>strikes a mouse and lets go</b>, so the mouse cannot bite back. The mouse runs off with venom in it. Other <b>mice</b> left trails nearby too! Follow the <b>💜 purple</b> scent of the bitten mouse.'],
  };
  const FAIL = {
    lost: ['<b>迷路了！</b>好幾秒都沒聞到氣味，蛇不知道該往哪裡走。', '<b>Lost!</b> No scent for several seconds, so the snake had no idea where to go.'],
    spotted: ['<b>被發現了！</b>你扭來扭去，老鼠看到動靜，一溜煙跑掉了。', '<b>Spotted!</b> All that wiggling caught the mouse’s eye and it ran away.'],
    wrongHole: ['<b>跟錯路了！</b>這是好幾天前的舊氣味，洞裡空空的。', '<b>Wrong trail!</b> This was days-old scent, and the burrow is empty.'],
    wrongMouse: ['<b>跟錯老鼠了！</b>這隻沒被咬，牠跳起來跑掉了。', '<b>Wrong mouse!</b> This one was never bitten, and it leapt away.'],
    fade: ['<b>氣味散掉了！</b>拖太久，氣味路變得太淡。', '<b>The scent faded!</b> It took too long and the trail became too faint.'],
  };
  const FIX = {
    lost: ['改進：<b>常常點「👅 吐舌頭」</b>，每次都比一比左右；兩邊都沒有就<b>往剛才比較多的那邊轉回去</b>。', 'Fix: <b>tap “👅 Flick” often</b> and compare left and right each time. If both are empty, <b>turn back towards the side that had more</b>.'],
    spotted: ['改進：<b>不要一下左、一下右</b>。左右差不多就直走，差很多才穩穩地轉。靠近老鼠時更要小心。', 'Fix: <b>do not flip left-right-left</b>. Go straight when the sides match and only turn, smoothly, when they differ a lot. Be extra careful near the mouse.'],
    wrongHole: ['改進：在岔路口比一比，<b>選比較濃、而且越走越濃</b>的那一條。看畫面上的「越來越濃 ↑」。', 'Fix: at the fork, <b>pick the side that is stronger and keeps getting stronger</b>. Watch for “getting stronger ↑”.'],
    wrongMouse: ['改進：只看<b>💜 紫色</b>的數字。灰色是別隻老鼠，就算比較濃也不要跟。', 'Fix: only watch the <b>💜 purple</b> numbers. Grey is another mouse; do not follow it even when it is stronger.'],
    fade: ['改進：<b>吐快一點、轉準一點</b>。看「越來越淡」就是走反了，掉頭往濃的方向。', 'Fix: <b>flick faster and steer more precisely</b>. “Fainter” means you are going the wrong way: turn back towards the stronger scent.'],
  };
  const CLEAR = {
    straight: ['<b>找到了！</b>蛇的舌頭不是用來「嚐味道」的：它把氣味分子帶回嘴巴，送到上面的<b>犁鼻器</b>聞。', '<b>Found it!</b> A snake’s tongue is not for tasting: it carries scent molecules back into the mouth to the <b>vomeronasal organ</b>.'],
    wiggle: ['<b>好安靜的獵人！</b>蛇身上的<b>鱗片</b>是皮膚長出來的<b>角蛋白</b>（跟指甲同一類），幫忙不讓身體乾掉。', '<b>What a quiet hunter!</b> A snake’s <b>scales</b> grow from its skin and are made of <b>keratin</b> (like your nails), which helps keep the body from drying out.'],
    fork: ['<b>選對了！</b>新鮮的氣味比較濃。順便一提：很多蛇和蜥蜴的蛋殼像<b>皮革</b>，要埋在<b>微濕的土</b>裡吸水，寶寶才長得好。', '<b>Good choice!</b> Fresh scent is stronger. By the way, many snakes and lizards lay <b>leathery</b> eggs that must be buried in <b>damp soil</b> to soak up water.'],
    shed: ['<b>眼睛看不清也找到了！</b>吃飽之後，牠把舊皮整件脫下來，像脫<b>襪子</b>一樣翻過來，連眼睛上的透明鱗片也一起換新。', '<b>Found it without clear eyes!</b> Afterwards it slips out of its old skin in one piece, turned inside out like a <b>sock</b>, eye scales and all.'],
    strike: ['<b>找到了！</b>科學家發現，響尾蛇毒液裡有一種蛋白質讓被咬的老鼠<b>聞起來不一樣</b>，所以響尾蛇咬完放開，還分得出要追哪一隻。', '<b>Found it!</b> Scientists found a protein in rattlesnake venom that makes the bitten mouse <b>smell different</b>, so after striking and letting go, the snake knows which trail to follow.'],
  };
  const CARD = {
    tongue: { ico: '👅', name: ['分叉舌和犁鼻器', 'Forked tongue'], how: ['過第 1 關', 'Clear level 1'], text: ['蛇一直吐舌頭，是把空氣和地上的氣味分子沾回嘴裡，送到上顎的<b>犁鼻器</b>（雅各布森氏器）。吐出來的時候，兩個舌尖會盡量張開，一次在<b>左右兩個地方</b>取樣。科學家觀察到：兩個舌尖都在氣味路上，蛇就直走；一邊出去了，就往另一邊轉。', 'A snake flicks its tongue to collect scent molecules from the air and ground and bring them to the <b>vomeronasal organ</b> (Jacobson’s organ) in the roof of its mouth. The two tips spread as wide as they can, sampling <b>two places at once</b>. Scientists saw that when both tips are on the trail the snake goes straight, and when one tip slips off it turns towards the other side.'] },
    scale: { ico: '🛡️', name: ['角蛋白鱗片', 'Keratin scales'], how: ['過第 2 關', 'Clear level 2'], text: ['爬行動物的鱗片不是一片片鑲上去的，是<b>皮膚</b>長出來的，表面是很硬的<b>角蛋白</b>，可以減少水分流失，讓牠們住在乾燥的地方。鱷魚和一些蜥蜴的鱗片下面還有<b>骨板</b>，像一層盔甲。', 'Reptile scales are not stuck on one by one: they grow out of the <b>skin</b>, with a tough surface of <b>keratin</b> that cuts down water loss, so reptiles can live in dry places. Crocodiles and some lizards also have <b>bony plates</b> under their scales, like armour.'] },
    egg: { ico: '🥚', name: ['會吸水的蛋', 'Eggs that drink'], how: ['過第 3 關', 'Clear level 3'], text: ['爬行動物的蛋裡有好幾層膜包著寶寶（<b>羊膜卵</b>），所以可以生在陸地上，不用生在水裡。不過很多蛇和蜥蜴的蛋殼軟軟的、像<b>皮革</b>，要埋在<b>微濕的土</b>裡，孵的時候會吸水變大；太乾就會長不好。', 'Reptile eggs have several membranes around the baby (an <b>amniotic egg</b>), so they can be laid on land instead of in water. But many snakes and lizards lay soft, <b>leathery</b> eggs that must be buried in <b>damp soil</b>; they soak up water and swell as they develop, and if it is too dry the babies do poorly.'] },
    shed: { ico: '🧦', name: ['脫皮像脫襪子', 'Shedding like a sock'], how: ['過第 4 關', 'Clear level 4'], text: ['蛇的皮不會跟著長大，所以一輩子要一直<b>脫皮</b>。快脫皮時，眼睛上那片透明的鱗片（眼膜）下面會積液體，眼睛變得<b>藍藍、霧霧的</b>，看不清楚，很多蛇會先躲起來。脫的時候從嘴巴開始，整件翻過來脫掉，像脫襪子。', 'A snake’s skin does not grow with it, so it <b>sheds</b> all its life. Just before shedding, fluid collects under the clear scale over each eye, making the eyes <b>blue and cloudy</b> so it cannot see well, and many snakes hide. The old skin peels off from the mouth backwards, inside out, like a sock.'] },
    strike: { ico: '🐍', name: ['咬了就放開', 'Strike and release'], how: ['過第 5 關', 'Clear level 5'], text: ['響尾蛇咬了老鼠會馬上放開，免得被咬傷；之後牠會<b>一直快速吐舌頭</b>，追著中毒老鼠的氣味路。2013 年科學家發現，毒液裡叫<b>解聚素</b>的小蛋白質，讓被咬的老鼠聞起來不一樣，響尾蛇就能從好多老鼠的氣味裡找到牠。', 'A rattlesnake lets go of a mouse right after biting, so it does not get hurt, then <b>flicks its tongue very fast</b> and follows the bitten mouse’s trail. In 2013 scientists found that small venom proteins called <b>disintegrins</b> make the bitten mouse smell different, so the snake can pick its trail out from those of other mice.'] },
    debate: { ico: '🤔', name: ['科學家還在研究', 'Still being studied'], how: ['失敗一次就拿到', 'Fail once to get it'], text: ['1994 年，科學家 Schwenk 認為蛇用左右兩個舌尖比較氣味，像用兩隻耳朵聽聲音。可是 2008 年另一組科學家讓響尾蛇只剩<b>一邊</b>的犁鼻器能用，牠們追老鼠還是一樣厲害！所以蛇可能也會<b>擺頭、一次一次比</b>。迷路了也沒關係，科學家也還在找答案。', 'In 1994 scientist Kurt Schwenk suggested snakes compare the two tongue tips, like hearing with two ears. But in 2008 another team let rattlesnakes use only <b>one side</b> of the vomeronasal organ, and they still trailed mice just as well! So snakes may also <b>swing their heads and compare one flick with the next</b>. Getting lost is fine: scientists are still finding out.'] },
    temp: { ico: '🌡️', name: ['溫度決定男生女生', 'Warmth picks boy or girl'], how: ['收集 9 顆星', 'Collect 9 stars'], text: ['很多烏龜、所有的鱷魚和一些蜥蜴，寶寶是公是母要看<b>蛋孵的時候有多熱</b>。像海龜，蛋比較熱就孵出比較多<b>母的</b>。大部分的蛇則是由基因決定。', 'For many turtles, all crocodilians and some lizards, whether a baby is male or female depends on <b>how warm the egg is</b> while it develops. In sea turtles, warmer nests hatch more <b>females</b>. Most snakes are decided by their genes instead.'] },
    crystal: { ico: '🦎', name: ['奈米晶體變色', 'Nano-crystal colours'], how: ['完成變色龍的 4 個任務', 'Finish the 4 chameleon tasks'], text: ['2015 年科學家發現，豹紋變色龍皮膚裡有一層細胞排滿<b>鳥嘌呤奈米晶體</b>。放鬆時晶體靠得近，反射藍光，加上黃色色素看起來是綠色；興奮時晶體間的距離變大（平均大約大三成），反射黃、橘、紅光。更深一層的晶體會反射<b>近紅外線</b>，可能幫忙擋熱。', 'In 2015 scientists found a layer of cells packed with <b>guanine nanocrystals</b> in panther chameleon skin. Relaxed, the crystals sit close and reflect blue, which looks green through yellow pigment. Excited, the gaps grow (about 30% on average) and reflect yellow, orange and red. A deeper layer reflects <b>near-infrared</b> light and may help keep heat out.'] },
  };
  // 變色龍任務
  const MIS = {
    hide: { ico: '🦅', name: ['躲老鷹', 'Hide from the hawk'], say: ['<b>老鷹要飛來了！</b>變色龍現在紅橘紅橘的，好明顯。往左拖（或按住 🤏）把<b>晶體擠緊</b>，變成葉子的<b>綠色</b>！', '<b>A hawk is coming!</b> The chameleon is bright orange and easy to spot. Drag left (or hold 🤏) to <b>squeeze the crystals together</b> and turn leaf <b>green</b>!'], target: ['🍃 綠色', '🍃 Green'] },
    blue: { ico: '🔍', name: ['藍色的祕密', 'The blue secret'], say: ['躲過了！其實晶體反射的是<b>藍光</b>，上面有一層<b>黃色色素</b>，藍加黃才看起來是綠色。按<b>「🟡 黃色色素」</b>把它拿掉看看！', 'Safe! In fact the crystals reflect <b>blue</b> light. A layer of <b>yellow pigment</b> sits on top, and blue plus yellow looks green. Press <b>“🟡 Yellow pigment”</b> to take it away and see!'], target: ['🔵 藍色（拿掉黃色色素）', '🔵 Blue (no yellow pigment)'] },
    rival: { ico: '🦎', name: ['嚇跑對手', 'Scare off a rival'], say: ['<b>另一隻公變色龍來搶地盤！</b>往右拖（或按住 👐）把<b>晶體拉開</b>，變成亮亮的<b>黃橘色</b>嚇跑牠！', '<b>Another male wants your branch!</b> Drag right (or hold 👐) to <b>spread the crystals apart</b> and flash bright <b>yellow-orange</b> to scare him off!'], target: ['🟠 黃橘色', '🟠 Yellow-orange'] },
    red: { ico: '🌅', name: ['紅燈謎題', 'The red-light puzzle'], say: ['太陽下山了，四周都是<b>紅紅的光</b>。變色龍放鬆了（晶體擠緊），可是看起來不是綠色，暗暗紅紅的。<b>牠的心情變了嗎？</b>', 'The sun is setting and everything is lit with <b>red light</b>. The chameleon is relaxed (crystals close), but it does not look green: it looks dark red. <b>Did its mood change?</b>'], target: ['❓ 回答問題', '❓ Answer the question'] },
  };
  const QUIZ = [
    { a: ['😠 變了，牠在生氣', '😠 Yes, it is angry'], ok: false },
    { a: ['💡 沒變，是燈光改變了看到的顏色', '💡 No, the light changed the colour we see'], ok: true },
    { a: ['🎨 牠把自己塗成紅色', '🎨 It painted itself red'], ok: false },
  ];

  // ---------- 狀態 ----------
  let cards = load('kidsci-forktong-cards', []).filter((k) => CARD[k]);
  let best = load('kidsci-forktong-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let chamDone = load('kidsci-forktong-cham', {}); if (typeof chamDone !== 'object' || !chamDone || Array.isArray(chamDone)) chamDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const totalStars = () => Object.values(best).reduce((a, b) => a + (+b || 0), 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', held: { l: false, r: false, cl: false, cr: false }, keys: { l: false, r: false }, flickReq: false, tries: 1, demo: false, auto: false, mem: {}, endT: 0, introT: 0, stars: 0, newBest: false, result: null, fresh: null, showCard: null, dots: [], body: [], dist: 0, camA: -Math.PI / 2, prevRead: null, trend: 0, flickT: 9, ghost: null, acc: 0 };
  const cm = { stage: 'hide', s: 205, pigment: true, lamp: 'white', run: false, t: 0, hold: 0, res: null, quiz: null, wrong: null, held: { sq: false, sp: false }, keys: { sq: false, sp: false }, drag: null, birdT: 0, endT: 0 };
  function unlock(id) {
    if (cards.includes(id)) return false;
    cards.push(id); cg.fresh = id; save('kidsci-forktong-cards', cards);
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
  function hiss(dur = 0.12, gain = 0.06, f = 4200, delay = 0) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; fl.type = 'highpass'; fl.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl).connect(g).connect(audio.out); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, flash = 0;
  let narrow = false;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 13, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,20,36,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 90, cw - 90)}px`; el.style.top = `${clamp(py, 70, ch - 60) + live.length * 36}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      p.vx *= 1 - dt * 1.6; p.vy *= 1 - dt * 1.6;
      if (p.kind === 'confetti') p.vy += 60 * dt;
    }
  }
  function drawParts() {   // 螢幕座標
    for (const p of parts) {
      const a = Math.min(1, (p.life / p.max) * 2);
      ctx.globalAlpha = a;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else { ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 420); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
  }

  // =====================================================================
  // 玩法一：蛇舌雷達
  // =====================================================================
  const lvNow = () => M.level(cg.lv);
  const DT = 1 / 120;
  const BODY_LEN = 3.6;
  let U = 60, HX = 0, HY = 0, rot = 0;
  function cam() {
    U = clamp(Math.min(cw, ch) / 8.2, 34, 92);
    HX = cw / 2; HY = ch * (narrow ? 0.6 : 0.62);
    rot = -Math.PI / 2 - cg.camA;
  }
  /** 世界座標→螢幕座標 */
  function toScreen(x, y) {
    const dx = (x - cg.s.x) * U, dy = (y - cg.s.y) * U, c = Math.cos(rot), s = Math.sin(rot);
    return [HX + dx * c - dy * s, HY + dx * s + dy * c];
  }
  function worldT() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.translate(HX, HY); ctx.rotate(rot); ctx.scale(U, U); ctx.translate(-cg.s.x, -cg.s.y); }
  function resetGame() {
    const s = M.start(cg.lv);
    Object.assign(cg, { s, stage: 'ready', endT: 0, introT: 0, demo: false, auto: false, mem: {}, stars: 0, newBest: false, result: null, dots: [], dist: 0, camA: s.a, prevRead: null, trend: 0, flickT: 9, ghost: null, acc: 0, flickReq: false });
    cg.held = { l: false, r: false, cl: false, cr: false }; cg.keys = { l: false, r: false };
    cg.body = []; for (let k = 0; k <= 40; k++) cg.body.push({ x: s.x - Math.cos(s.a) * k * 0.09, y: s.y - Math.sin(s.a) * k * 0.09 });
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || cg.stage === 'intro' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showCard = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(demo = false) {
    if (cg.stage === 'play' || cg.stage === 'intro') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.demo = !!demo; cg.showCard = null; cg.fresh = null;
    cg.stage = lvNow().id === 'strike' ? 'intro' : 'play';
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play' || cg.stage === 'intro') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play' || cg.stage === 'intro') return; resetGame(); startGame(true); }
  function flick() { if (cg.stage !== 'play' || cg.demo || cg.auto) return; ac(); cg.flickReq = true; }
  function finish(res) {
    const s = cg.s; cg.endT = 0;
    cg.held = { l: false, r: false, cl: false, cr: false }; cg.keys = { l: false, r: false };
    if (res === 'catch') {
      cg.stage = 'win'; cg.result = 'catch'; cg.stars = M.stars(s, cg.lv);
      const [px, py] = toScreen(s.x, s.y); confetti(px, py - 20); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480); buzz([40, 40, 80]);
      tone('sine', 220, 90, 0.35, 0.18, 0.05);   // 「咕嚕」吞下去
      floatText(T('找到了！', 'Found it!'), cw / 2, ch * 0.3, true);
      if (lvNow().id === 'shed') cg.ghost = cg.body.map((p) => ({ ...p }));
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-forktong-stars', best); }
        unlock(['tongue', 'scale', 'egg', 'shed', 'strike'][cg.lv]);
        if (totalStars() >= 9) unlock('temp');
      }
    } else {
      cg.stage = 'fail';
      cg.result = res === 'wrong' ? (lvNow().id === 'strike' ? 'wrongMouse' : 'wrongHole') : res;
      tone('sine', 640, 200, 0.5, 0.14); setTimeout(() => tone('triangle', 170, 110, 0.3, 0.16), 300); buzz([60, 40, 90]);
      floatText(res === 'lost' ? T('❓ 迷路了', '❓ Lost') : res === 'spotted' ? T('❗ 被發現了', '❗ Spotted') : res === 'fade' ? T('💨 氣味散了', '💨 Scent gone') : T('😵 跟錯了', '😵 Wrong one'), cw / 2, ch * 0.3, true);
      if (!cg.demo) unlock('debate');
    }
    renderPanel();
  }
  function onFlick(s) {
    const r = s.read;
    const tot = r.L + r.R;
    if (cg.prevRead) { const p = cg.prevRead.L + cg.prevRead.R; cg.trend = tot > p * 1.08 + 0.01 ? 1 : tot < p * 0.92 - 0.01 ? -1 : 0; } else cg.trend = 0;
    cg.prevRead = r; cg.flickT = 0;
    cg.dots.push({ x: r.pl[0], y: r.pl[1], v: r.L, o: r.Lx, age: 0 }, { x: r.pr[0], y: r.pr[1], v: r.R, o: r.Rx, age: 0 });
    if (cg.dots.length > 80) cg.dots.splice(0, cg.dots.length - 80);
    hiss(0.07, 0.05, 5200); tone('sine', 700 + 500 * Math.min(1, tot / 1.6), 1200, 0.08, 0.05, 0.05);
  }
  function stepGame(dt) {
    stepParts(dt);
    for (const d of cg.dots) d.age += dt;
    cg.flickT += dt;
    const l = lvNow();
    if (cg.stage === 'intro') {
      cg.introT += dt;
      if (cg.introT > 0.55 && cg.introT - dt <= 0.55) { flash = 0.5; hiss(0.25, 0.12, 2500); tone('square', 300, 80, 0.2, 0.08); buzz(60); }
      if (cg.introT >= 3.2) { cg.stage = 'play'; floatText(T('💜 追！', '💜 Track it!'), cw / 2, ch * 0.3, true); renderPanel(); }
    } else if (cg.stage === 'play') {
      const inp = cg.demo || cg.auto ? M.autopilot(cg.s, cg.lv, cg.mem) : { left: cg.held.l || cg.held.cl || cg.keys.l, right: cg.held.r || cg.held.cr || cg.keys.r, flick: cg.flickReq };
      cg.flickReq = false;
      cg.acc += dt; let first = true;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        const before = cg.s;
        cg.s = M.step(cg.s, first ? inp : { ...inp, flick: false }, DT, cg.lv); first = false;
        const s = cg.s;
        if (s.flicks > before.flicks) onFlick(s);
        if (s.zigs > before.zigs) { tone('square', 900, 700, 0.06, 0.04); floatText(T('👀 晃太多了！', '👀 Too wiggly!'), cw / 2, ch * 0.22); buzz(30); }
        const moved = Math.hypot(s.x - before.x, s.y - before.y); cg.dist += moved;
        const h = cg.body[0]; if (Math.hypot(s.x - h.x, s.y - h.y) > 0.06) { cg.body.unshift({ x: s.x, y: s.y }); if (cg.body.length > 90) cg.body.pop(); }
        if (s.res) { finish(s.res); break; }
      }
      if (cg.stage === 'play' && cg.s.clue < 0.3 && Math.floor(time * 3) !== Math.floor((time - dt) * 3)) tone('sine', 520, 500, 0.05, 0.03);
    } else if (cg.stage === 'win' || cg.stage === 'fail') cg.endT += dt;
    // 鏡頭慢慢轉，跟著蛇頭的方向
    let da = cg.s.a - cg.camA; da = Math.atan2(Math.sin(da), Math.cos(da));
    cg.camA += da * (reduce ? 1 : Math.min(1, dt * 3.2));
    updateGame();
  }

  // ---------- 畫蛇舌雷達 ----------
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function ground() {
    const l = lvNow(), night = !!l.night;
    screen();
    ctx.fillStyle = night ? '#3a3350' : l.id === 'shed' ? '#4f6b3c' : '#5d7a3c'; ctx.fillRect(0, 0, cw, ch);
    worldT();
    const R = Math.ceil(Math.hypot(cw, ch) / U / 2) + 2, cx = Math.floor(cg.s.x), cy = Math.floor(cg.s.y);
    for (let i = cx - R; i <= cx + R; i++) for (let j = cy - R; j <= cy + R; j++) {
      const h = hash(i, j), h2 = hash(j + 7, i - 3), x = i + h, y = j + h2;
      if (night) {
        ctx.fillStyle = h < 0.5 ? '#4a4264' : '#2f2a44'; ctx.beginPath(); ctx.ellipse(x, y, 0.18 + h * 0.2, 0.12 + h2 * 0.1, h * 6, 0, 7); ctx.fill();
        if (h2 > 0.82) { ctx.fillStyle = '#3d5a4a'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(x + 0.3, y + 0.2, 0.07, 0.3, k * 1.05, 0, 7); ctx.fill(); } }
      } else {
        if (h < 0.45) { ctx.fillStyle = h2 < 0.5 ? '#6e8c44' : '#4f6c33'; ctx.beginPath(); ctx.ellipse(x, y, 0.35, 0.22, h2 * 6, 0, 7); ctx.fill(); }
        if (h2 > 0.7) { ctx.fillStyle = ['#b68a4e', '#9a6b36', '#c79b5a'][Math.floor(h * 3)]; ctx.beginPath(); ctx.ellipse(x + 0.4, y - 0.2, 0.18, 0.09, h * 6, 0, 7); ctx.fill(); }
        if (h > 0.88) { ctx.fillStyle = '#8d8a7c'; ctx.beginPath(); ctx.ellipse(x - 0.3, y + 0.3, 0.16, 0.12, 0, 0, 7); ctx.fill(); }
        if (h2 < 0.12) { ctx.strokeStyle = '#8fb25a'; ctx.lineWidth = 0.04; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * 0.08, y - 0.3); ctx.stroke(); } }
      }
    }
  }
  function mouse(x, y, ang, k = 1, mood = 'sleep', col = '#b9a48c') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
    ctx.strokeStyle = '#d8a7a0'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(-0.28, 0); ctx.quadraticCurveTo(-0.55, 0.15 * Math.sin(time * 3), -0.7, -0.05); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 0.3, 0.19, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.26, 0, 0.14, 0.11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e9b6b6'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(0.2, s * 0.13, 0.07, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#3a2a2a'; ctx.beginPath(); ctx.arc(0.4, 0, 0.025, 0, 7); ctx.fill();
    if (mood !== 'sleep') { ctx.fillStyle = '#111'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(0.3, s * 0.05, 0.022, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  function snakeColors() {
    const id = lvNow().id;
    if (id === 'strike') return { body: '#b8955c', dark: '#6b4f2c', belly: '#e2c99a', head: '#a7854e' };
    if (id === 'shed') return { body: cg.stage === 'win' ? '#4aa36b' : '#6f8f80', dark: cg.stage === 'win' ? '#1f5a3a' : '#4d6458', belly: '#cfe0c8', head: cg.stage === 'win' ? '#3f9862' : '#67867a' };
    return { body: '#4aa36b', dark: '#1f5a3a', belly: '#d8efb6', head: '#3f9862' };
  }
  /** 蛇的身體：沿著走過的路（history）畫，身體左右擺動的波是固定在地上的（蛇沿著自己的 S 形路往前滑）。 */
  function bodyPoints(hist) {
    const pts = []; let acc = 0, k = 0;
    for (let s = 0; s <= BODY_LEN; s += 0.08) {
      while (k < hist.length - 2 && acc + Math.hypot(hist[k + 1].x - hist[k].x, hist[k + 1].y - hist[k].y) < s) { acc += Math.hypot(hist[k + 1].x - hist[k].x, hist[k + 1].y - hist[k].y); k++; }
      const a = hist[k], b = hist[Math.min(k + 1, hist.length - 1)], seg = Math.hypot(b.x - a.x, b.y - a.y) || 1e-6, u = clamp((s - acc) / seg, 0, 1);
      const x = mix(a.x, b.x, u), y = mix(a.y, b.y, u), tx = (a.x - b.x) / seg, ty = (a.y - b.y) / seg;
      const amp = 0.17 * Math.min(1, s / 0.9), off = amp * Math.sin((cg.dist - s) * 2.4);
      pts.push({ x: x - ty * off, y: y + tx * off, s });
    }
    return pts;
  }
  function drawSnake(hist, ghost = false) {
    const C2 = snakeColors(), pts = bodyPoints(hist), wAt = (s) => 0.3 * (1 - (s / BODY_LEN) ** 1.7) + 0.04;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) {
      for (let k = pts.length - 1; k > 0; k--) {
        const a = pts[k], b = pts[k - 1];
        ctx.strokeStyle = ghost ? 'rgba(235,240,230,.55)' : pass ? C2.body : C2.dark; ctx.lineWidth = wAt(a.s) * (pass ? 1 : 1.25);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      if (ghost) break;
    }
    if (!ghost) {
      // 花紋：響尾蛇是菱形，其他是斑點
      ctx.fillStyle = C2.dark;
      for (const p of pts) if (p.s > 0.4 && Math.round(p.s / 0.08) % 4 === 0) { const w = wAt(p.s) * 0.32; ctx.beginPath(); if (lvNow().id === 'strike') { ctx.moveTo(p.x - w, p.y); ctx.lineTo(p.x, p.y - w); ctx.lineTo(p.x + w, p.y); ctx.lineTo(p.x, p.y + w); } else ctx.arc(p.x, p.y, w * 0.8, 0, 7); ctx.fill(); }
      if (lvNow().id === 'strike') { const t = pts[pts.length - 1]; ctx.fillStyle = '#e8d6aa'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(t.x + (pts[pts.length - 2].x - t.x) * -k * 0.6, t.y + (pts[pts.length - 2].y - t.y) * -k * 0.6, 0.07, 0, 7); ctx.fill(); } }
    }
  }
  function drawHead() {
    const s = cg.s, C2 = snakeColors(), l = lvNow();
    let lunge = 0;
    if (cg.stage === 'intro') { const t = cg.introT; lunge = t > 0.4 && t < 0.8 ? Math.sin(((t - 0.4) / 0.4) * Math.PI) * 0.9 : 0; }
    ctx.save(); ctx.translate(s.x + Math.cos(s.a) * lunge, s.y + Math.sin(s.a) * lunge); ctx.rotate(s.a);
    // 舌頭（剛吐的 0.35 秒）
    const ft = cg.flickT, out = ft < 0.35 ? Math.sin((ft / 0.35) * Math.PI) : 0;
    if (out > 0.02) {
      const fx = 0.2 + (M.TIP - 0.32) * out, tx = 0.2 + M.TIP * out - 0.02, ty = (M.SEP / 2) * out;
      ctx.strokeStyle = '#e2334a'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0.18, 0); ctx.lineTo(fx, 0); ctx.lineTo(tx, -ty); ctx.moveTo(fx, 0); ctx.lineTo(tx, ty); ctx.stroke();
    }
    ctx.fillStyle = C2.dark; ctx.beginPath(); ctx.ellipse(0.02, 0, 0.3, 0.22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C2.head; ctx.beginPath(); ctx.ellipse(0.02, 0, 0.27, 0.19, 0, 0, 7); ctx.fill();
    if (l.id === 'strike') { ctx.fillStyle = C2.head; ctx.beginPath(); ctx.ellipse(-0.06, 0, 0.2, 0.24, 0, 0, 7); ctx.fill(); }
    // 眼睛（脫皮期：藍藍霧霧的）
    const cloudy = l.id === 'shed' && cg.stage !== 'win';
    for (const sd of [-1, 1]) {
      ctx.fillStyle = cloudy ? '#a9c7e0' : '#f3e7a0'; ctx.beginPath(); ctx.ellipse(0.08, sd * 0.12, 0.065, 0.05, 0, 0, 7); ctx.fill();
      if (!cloudy) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(0.09, sd * 0.12, 0.014, 0.04, 0, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(0.07, sd * 0.13, 0.02, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = '#1b2a1f'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(0.25, sd * 0.05, 0.015, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawDots() {
    const night = !!lvNow().night;
    for (const d of cg.dots) {
      const life = 7, a = clamp(1 - d.age / life, 0, 1); if (a <= 0) continue;
      if (d.o > 0.04) { ctx.fillStyle = `rgba(200,200,210,${0.75 * a})`; ctx.beginPath(); ctx.arc(d.x, d.y, 0.06 + 0.18 * Math.min(1, d.o), 0, 7); ctx.fill(); }
      const v = Math.min(1, d.v);
      ctx.fillStyle = night ? `rgba(196,120,255,${(0.25 + 0.7 * v) * a})` : `rgba(255,236,92,${(0.3 + 0.7 * v) * a})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, 0.05 + 0.2 * v, 0, 7); ctx.fill();
      if (v > 0.05) { ctx.strokeStyle = night ? `rgba(240,210,255,${0.8 * a})` : `rgba(255,255,220,${0.8 * a})`; ctx.lineWidth = 0.025; ctx.stroke(); }
    }
  }
  function drawGame() {
    const s = cg.s, l = lvNow();
    cam(); ground(); worldT();
    // 風（第 4 關）
    if (l.wind) { ctx.strokeStyle = 'rgba(235,245,255,.35)'; ctx.lineWidth = 0.035; for (let k = 0; k < 18; k++) { const y = Math.floor(s.y) - 6 + k * 0.7 + hash(k, 3), x = s.x - 7 + (((time * 2.4 + hash(k, 9) * 14) % 14)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.9, y); ctx.stroke(); } }
    // 洞（第 3 關的舊路盡頭）
    for (const [x, y] of M.ends(cg.lv, 'hole')) { ctx.fillStyle = '#3b2a1a'; ctx.beginPath(); ctx.ellipse(x, y, 0.5, 0.36, 0.3, 0, 7); ctx.fill(); ctx.fillStyle = '#1a120a'; ctx.beginPath(); ctx.ellipse(x, y + 0.04, 0.36, 0.24, 0.3, 0, 7); ctx.fill(); }
    // 獵物
    const [px, py] = M.preyAt(cg.lv);
    let mx = px, my = py, mood = 'sleep';
    if (l.id === 'strike' && cg.stage === 'intro') {   // 開場：咬了就放開，老鼠跑走
      const P = M.PATHS[cg.lv].find((p) => p.end === 'prey'), t = cg.introT;
      const u = t < 0.75 ? 0 : Math.min(1, (t - 0.75) / 2.2), k = Math.floor(u * (P.pts.length - 1) * 0.35);
      [mx, my] = t < 0.75 ? [s.x + Math.cos(s.a) * 1.25, s.y + Math.sin(s.a) * 1.25] : P.pts[k]; mood = 'run';
      const nx = P.pts[Math.min(P.pts.length - 1, k + 2)];
      mouse(mx, my, Math.atan2(nx[1] - my, nx[0] - mx), 1, mood);
    } else if (cg.stage === 'fail' && cg.result === 'spotted') {
      const k = Math.min(3, cg.endT * 4); mouse(px + k * 1.2, py - k * 0.6, -0.5, 1, 'run');
    } else if (!(cg.stage === 'win' && cg.endT > 0.3)) mouse(px, py, -0.8, 1, l.id === 'strike' ? 'sleep' : s.alert > 60 ? 'look' : 'sleep', l.id === 'strike' ? '#a89a8a' : '#b9a48c');
    // 第 5 關：沒被咬的老鼠
    for (const [x, y] of M.ends(cg.lv, 'mouse')) {
      if (cg.stage === 'fail' && cg.result === 'wrongMouse' && Math.hypot(x - s.x, y - s.y) < 2) { const k = Math.min(3, cg.endT * 4); mouse(x + k, y - k, -0.8, 1, 'run', '#c9b8a0'); }
      else mouse(x, y, 2.2, 1, 'look', '#c9b8a0');
    }
    if (cg.ghost) drawSnake(cg.ghost, true);
    // 霧（脫皮期的眼睛）或黑夜：蓋在地面和獵物上面，舌頭沾到的點和蛇自己畫在上面
    screen();
    if (l.fog && cg.stage !== 'win') {
      const g = ctx.createRadialGradient(HX, HY, U * 0.6, HX, HY, U * 2.6);
      g.addColorStop(0, 'rgba(178,205,228,.55)'); g.addColorStop(1, 'rgba(178,205,228,.92)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    }
    if (l.night) {
      const g = ctx.createRadialGradient(HX, HY, U * 1.2, HX, HY, U * 3.4);
      g.addColorStop(0, 'rgba(8,6,24,0)'); g.addColorStop(1, 'rgba(8,6,24,.9)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#fff'; for (let k = 0; k < 30; k++) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(time * 2 + k); ctx.fillRect(hash(k, 1) * cw, hash(k, 2) * ch * 0.4, 1.5, 1.5); } ctx.globalAlpha = 1;
    }
    worldT();
    drawDots();
    // 蛇（脫皮成功：舊皮留在地上）
    drawSnake(cg.body); drawHead();
    // 舌尖上的讀數泡泡（剛吐完的 0.9 秒）
    screen();
    if (cg.s.read && cg.flickT < 0.9 && cg.stage !== 'intro') {
      const r = cg.s.read, a = clamp(1 - (cg.flickT - 0.5) / 0.4, 0, 1);
      ctx.globalAlpha = a;
      for (const [pt, v] of [[r.pl, r.L], [r.pr, r.R]]) { const [x, y] = toScreen(...pt); text(String(Math.min(99, Math.round(v * 100))), x, y - 16, { size: 15, color: l.night ? '#e6c8ff' : '#fff3a6' }); }
      ctx.globalAlpha = 1;
    }
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, cw, ch); }
    drawParts();
    hud();
  }
  function bar(x, y, w, h, frac, col, back = '#0b1626') { ctx.fillStyle = back; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * clamp(frac, 0, 1)), h, h / 2); ctx.fill(); }
  function hud() {
    screen();
    const s = cg.s, l = lvNow(), lv = LEVEL_TEXT[l.id];
    text(`${lv.ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(lv.name)}`, cw / 2, 18, { size: narrow ? (lang ? 11.5 : 13) : 15 });
    text(cg.demo ? T('👀 隊長示範', '👀 Captain demo') : T(`第 ${cg.tries} 次`, `Try ${cg.tries}`) + `  ⏱ ${s.t.toFixed(1)} / ${l.limit || M.LIMIT}${T(' 秒', ' s')}`, cw / 2, 38, { size: 12, color: '#fff3d6' });
    // 左上：氣味線索（多久沒聞到就迷路）、警覺
    const bw = narrow ? 88 : 120, x0 = 8, y0 = 52, boxH = l.alert ? 76 : 44;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, bw + 16, boxH, 12); ctx.fill();
    const low = s.clue < 0.35 && cg.stage === 'play';
    text(T('👅 氣味線索', '👅 Scent clue'), x0 + 8, y0 + 12, { size: narrow ? 11 : 12, align: 'left', color: low ? '#ffb09f' : '#c6d3e0', outline: null, weight: 700 });
    bar(x0 + 8, y0 + 24, bw, 10, s.clue, low ? `rgba(255,107,90,${0.7 + 0.3 * Math.sin(time * 10)})` : s.clue > 0.6 ? '#5be28a' : '#ffc34d');
    if (l.alert) {
      text(T('👀 老鼠的警覺', '👀 Mouse alert'), x0 + 8, y0 + 46, { size: narrow ? 11 : 12, align: 'left', color: s.alert > 60 ? '#ffb09f' : '#c6d3e0', outline: null, weight: 700 });
      bar(x0 + 8, y0 + 58, bw, 10, s.alert / 100, s.alert > 60 ? '#ff6b5a' : s.alert > 30 ? '#ffc34d' : '#7fd6e0');
    }
    // 下方：左右舌尖的讀數
    if (cg.stage === 'play' || cg.stage === 'ready' || cg.stage === 'win' || cg.stage === 'fail') {
      const r = s.read, W = narrow ? (l.id === 'strike' ? 268 : 230) : (l.id === 'strike' ? 320 : 280), H = l.id === 'strike' ? 70 : 58, bx = cw / 2 - W / 2, by = ch - H - 30;
      ctx.fillStyle = 'rgba(7,14,28,.74)'; ctx.beginPath(); ctx.roundRect(bx, by, W, H, 14); ctx.fill();
      const fresh = cg.flickT < 0.25 ? 1 : 0;
      const side = (x, lab, v, o) => {
        const big = r && Math.max(r.L, r.R) >= M.DETECT && v >= Math.max(r.L, r.R) - 1e-9 && Math.abs(r.L - r.R) / (r.L + r.R) > 0.06;
        const rad = 8 + 16 * Math.min(1, v || 0);
        ctx.fillStyle = l.night ? `rgba(196,120,255,${0.35 + 0.6 * Math.min(1, v || 0)})` : `rgba(255,236,92,${0.35 + 0.6 * Math.min(1, v || 0)})`;
        ctx.beginPath(); ctx.arc(x, by + 30, rad + (big && fresh ? 3 : 0), 0, 7); ctx.fill();
        if (big) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke(); }
        text(r ? String(Math.min(99, Math.round(v * 100))) : '–', x, by + 30, { size: 16, color: '#111', outline: 'rgba(255,255,255,.7)' });
        text(lab, x, by + H - 8, { size: 11, color: '#c6d3e0', outline: null, weight: 700 });
        if (l.id === 'strike') text(`🐭 ${r ? Math.min(99, Math.round(o * 100)) : '–'}`, x + (x < cw / 2 ? -46 : 46), by + 30, { size: 12, color: '#d7d7de', outline: null });
      };
      side(cw / 2 - W / 4 - 6, T('◀ 左舌尖', '◀ Left tip'), r?.L, r?.Lx);
      side(cw / 2 + W / 4 + 6, T('右舌尖 ▶', 'Right tip ▶'), r?.R, r?.Rx);
      // 中間：提示
      let mid = '';
      if (!r) mid = T('先吐舌頭', 'Flick first');
      else if (Math.max(r.L, r.R) < M.DETECT) mid = T('沒聞到！', 'Nothing!');
      else { const d = (r.L - r.R) / (r.L + r.R); mid = Math.abs(d) < 0.08 ? T('差不多↑', 'Even ↑') : d > 0 ? T('↖ 左邊多', '↖ More left') : T('右邊多 ↗', 'More right ↗'); }
      if (cg.lv > 0 && mid && r && Math.max(r.L, r.R) >= M.DETECT && !cg.demo) mid = mid.includes('↖') ? '↖' : mid.includes('↗') ? '↗' : '=';
      text(mid, cw / 2, by + 24, { size: cg.lv > 0 ? 20 : 12.5, color: '#fff3d6', outline: null });
      if (r && cg.trend) text(cg.trend > 0 ? T('越來越濃', 'Stronger') : T('越來越淡', 'Fainter'), cw / 2, by + 44, { size: 11, color: cg.trend > 0 ? '#9ff0b4' : '#ffb09f', outline: null, weight: 700 });
    }
    if (cg.stage === 'ready') {
      const k = 0.55 + 0.45 * Math.sin(time * 4);
      text(T('👅 吐舌頭聞聞看', '👅 Flick to smell'), cw / 2, HY - U * 1.6, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${k})` });
      text('◀', 22, HY, { size: 28, color: 'rgba(255,255,255,.5)' }); text('▶', cw - 22, HY, { size: 28, color: 'rgba(255,255,255,.5)' });
    }
    if (cg.stage === 'intro') text(cg.introT < 0.9 ? T('咬！', 'Strike!') : T('放開……老鼠跑走了', 'Let go… the mouse runs off'), cw / 2, HY - U * 2, { size: narrow ? 18 : 22, color: '#ffe2cc' });
  }

  // =====================================================================
  // 玩法二：變色龍奈米調色
  // =====================================================================
  const curMis = () => M.MISSIONS.find((m) => m.id === cm.stage);
  function chamStart() {
    if (cm.stage === 'done' || cm.run) return;
    ac(); const m = curMis();
    if (m.id === 'hide') { cm.s = m.start; cm.pigment = true; cm.lamp = 'white'; }
    if (m.id === 'rival') { cm.pigment = true; cm.lamp = 'white'; }
    cm.run = true; cm.t = 0; cm.hold = 0; cm.res = null; cm.endT = 0; pop(600, 0.1); renderPanel(); scrollToGame();
  }
  function chamNext() {
    const order = ['hide', 'blue', 'rival', 'red', 'done'];
    cm.stage = order[order.indexOf(cm.stage) + 1]; cm.res = null; cm.run = false; cm.t = 0; cm.hold = 0; cm.wrong = null; cm.quiz = null;
    if (cm.stage === 'blue') cm.run = true;            // 不用計時，直接玩
    if (cm.stage === 'red') { cm.s = 162; cm.pigment = true; cm.lamp = 'red'; cm.run = true; }
    if (cm.stage === 'done') { cm.lamp = 'white'; if (!chamDone.all) { chamDone.all = true; save('kidsci-forktong-cham', chamDone); } unlock('crystal'); }
    pop(640, 0.1); renderPanel();
  }
  function chamResetAll() { Object.assign(cm, { stage: 'hide', s: 205, pigment: true, lamp: 'white', run: false, t: 0, hold: 0, res: null, quiz: null, wrong: null }); parts.length = 0; renderPanel(); }
  function chamWin() {
    cm.res = 'win'; cm.run = false; cm.endT = 0; ding(); setTimeout(ding, 220); buzz([30, 30, 60]);
    confetti(cw * 0.35, ch * 0.4);
    floatText(cm.stage === 'hide' ? T('🍃 躲好了！', '🍃 Hidden!') : cm.stage === 'blue' ? T('🔵 是藍光！', '🔵 It’s blue!') : T('🦎 對手跑了！', '🦎 Rival gone!'), cw / 2, ch * 0.3, true);
    chamDone[cm.stage] = true; save('kidsci-forktong-cham', chamDone);
    renderPanel();
  }
  function chamFail() {
    cm.res = 'fail'; cm.run = false; cm.endT = 0; tone('sawtooth', 1400, 600, 0.35, 0.05); tone('sine', 500, 180, 0.4, 0.12, 0.2); buzz([60, 40, 90]);
    floatText(cm.stage === 'hide' ? T('🦅 被看到了！', '🦅 Spotted!') : T('😤 對手不怕你', '😤 Not scared'), cw / 2, ch * 0.3, true);
    renderPanel();
  }
  function pickQuiz(i) {
    if (cm.stage !== 'red' || cm.quiz !== null) return;
    if (QUIZ[i].ok) { cm.quiz = i; cm.wrong = null; ding(); confetti(cw * 0.4, ch * 0.4); chamDone.red = true; save('kidsci-forktong-cham', chamDone); }
    else { cm.wrong = i; tone('triangle', 300, 200, 0.2, 0.1); }
    renderPanel();
  }
  function togglePigment() { if (cm.stage === 'hide' || cm.stage === 'rival' && cm.run) return; ac(); cm.pigment = !cm.pigment; pop(cm.pigment ? 700 : 500, 0.08); renderPanel(); }
  function toggleLamp() { if (cm.stage !== 'red' && cm.stage !== 'done') return; ac(); cm.lamp = cm.lamp === 'red' ? 'white' : 'red'; pop(600, 0.08); renderPanel(); }
  function stepCham(dt) {
    stepParts(dt);
    const before = cm.s, dir = (cm.held.sp || cm.keys.sp ? 1 : 0) - (cm.held.sq || cm.keys.sq ? 1 : 0);
    if (dir) cm.s = M.clampS(cm.s + dir * 32 * dt);
    if (Math.floor(cm.s / 5) !== Math.floor(before / 5)) tone('sine', 300 + cm.s * 3, 300 + cm.s * 3, 0.04, 0.03);
    if (cm.res) cm.endT += dt;
    const m = curMis();
    if (cm.run && m && m.lo !== undefined) {
      cm.t += dt;
      if (M.inRange(m, cm.s, cm.pigment)) { cm.hold += dt; if (cm.hold >= M.HOLD) chamWin(); }
      else cm.hold = Math.max(0, cm.hold - dt * 2);
      if (cm.run && m.time && cm.t >= m.time) chamFail();
    }
    updateCham();
  }
  // 波長→大概的顏色（畫色譜條和光線用）
  function wlColor(w, a = 1) {
    let r = 0, g = 0, b = 0;
    if (w < 440) { r = (440 - w) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = (510 - w) / 20; } else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = (645 - w) / 65; } else r = 1;
    const f = w < 420 ? 0.3 + 0.7 * (w - 380) / 40 : w > 680 ? 0.3 + 0.7 * (750 - w) / 70 : 1;
    return `rgba(${Math.round(255 * r * f)},${Math.round(255 * g * f)},${Math.round(255 * b * f)},${a})`;
  }
  function layoutCham() {
    const wide = cw >= 560;
    return wide
      ? { wide, cx: cw * 0.32, cy: ch * 0.56, k: Math.min(cw * 0.5, ch * 0.95) / 300, lx: cw * 0.78, ly: ch * 0.42, lr: Math.min(cw * 0.17, ch * 0.24), sx0: cw * 0.58, sx1: cw * 0.97, sy: ch * 0.8 }
      : { wide, cx: cw * 0.42, cy: ch * 0.55, k: Math.min(cw * 0.78, ch * 0.9) / 300, lx: cw - 62, ly: 122, lr: 50, sx0: 18, sx1: cw - 18, sy: ch - 64 };
  }
  function chameleon(x, y, k, col, mood = 'calm', flip = false) {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -k : k, k);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // 尾巴捲起來
    ctx.strokeStyle = col; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-60, 10); ctx.bezierCurveTo(-120, 20, -140, 70, -110, 88); ctx.stroke();
    ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(-98, 76, 16, 2.6, 2.6 + 5.2); ctx.stroke();
    // 腳
    ctx.strokeStyle = col; ctx.lineWidth = 12;
    for (const [lx, ph] of [[-35, 0], [40, 1]]) { const sw = mood === 'walk' ? 6 * Math.sin(time * 8 + ph * 3) : 0; ctx.beginPath(); ctx.moveTo(lx, 15); ctx.lineTo(lx + 8 + sw, 46); ctx.lineTo(lx + 2 + sw, 58); ctx.stroke(); }
    // 身體
    ctx.fillStyle = col; ctx.strokeStyle = cm.lamp === 'red' ? 'rgba(255,190,160,.7)' : 'rgba(20,30,20,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-70, 10); ctx.bezierCurveTo(-60, -45, 40, -55, 70, -10); ctx.bezierCurveTo(70, 25, 20, 38, -20, 34); ctx.bezierCurveTo(-55, 30, -72, 24, -70, 10); ctx.fill(); ctx.stroke();
    // 條紋（亮一點）
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-40 + i * 25, -28 + i * 2); ctx.lineTo(-46 + i * 25, 22); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, 18); ctx.quadraticCurveTo(0, 30, 58, 8); ctx.stroke();
    // 頭和頭冠
    ctx.fillStyle = col; ctx.strokeStyle = cm.lamp === 'red' ? 'rgba(255,190,160,.7)' : 'rgba(20,30,20,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(55, -30); ctx.lineTo(80, -52); ctx.lineTo(118, -18); ctx.quadraticCurveTo(120, 6, 98, 14); ctx.quadraticCurveTo(70, 18, 60, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 眼睛（會轉）
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(92, -16, 13, 0, 7); ctx.fill(); ctx.stroke();
    const ex = 4 * Math.sin(time * 1.3), ey = 3 * Math.cos(time * 0.9);
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(94 + ex, -16 + ey, 4.5, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,20,.6)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(104, 4); ctx.quadraticCurveTo(110, 8, 117, 2); ctx.stroke();
    if (mood === 'angry') { ctx.fillStyle = '#fff'; ctx.font = `900 22px ${FONT}`; ctx.fillText('💢', 112, -46); }
    ctx.restore();
  }
  function drawCham() {
    const Lo = layoutCham(), red = cm.lamp === 'red', sk = M.skin(cm.s, cm.pigment, cm.lamp);
    screen();
    // 背景：雨林
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, red ? '#7a2a1a' : '#1f5a3a'); g.addColorStop(1, red ? '#2a0e0a' : '#0f2a1d');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    const leaf = red ? M.skin(162, true, 'red').css : 'rgb(40,165,70)';
    for (let i = 0; i < 26; i++) {
      const x = hash(i, 4) * cw, y = hash(i, 5) * ch * 0.95, r = 14 + hash(i, 6) * 26;
      ctx.save(); ctx.translate(x, y); ctx.rotate(hash(i, 7) * 6 + Math.sin(time * 0.8 + i) * 0.05);
      ctx.fillStyle = leaf; ctx.globalAlpha = 0.55 + 0.4 * hash(i, 8);
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.45, 0, 0, 7); ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1;
    // 樹枝
    ctx.strokeStyle = red ? '#4a1c10' : '#6b4a2a'; ctx.lineWidth = 16 * Lo.k + 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, Lo.cy + 62 * Lo.k); ctx.quadraticCurveTo(cw * 0.5, Lo.cy + 48 * Lo.k, cw + 10, Lo.cy + 70 * Lo.k); ctx.stroke();
    // 前面的葉子（躲老鷹時，綠色變色龍會跟葉子混在一起）
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(Lo.cx - 110 * Lo.k + i * 55 * Lo.k, Lo.cy + 40 * Lo.k + (i % 2) * 18 * Lo.k); ctx.rotate(-0.6 + i * 0.3); ctx.fillStyle = leaf; ctx.beginPath(); ctx.ellipse(0, 0, 30 * Lo.k, 12 * Lo.k, 0, 0, 7); ctx.fill(); ctx.restore(); }
    // 對手
    if (cm.stage === 'rival' && (cm.run || cm.res)) {
      const leave = cm.res === 'win' ? Math.min(1, cm.endT / 1.6) : 0, comeIn = Math.min(1, cm.t / 1.2);
      const rx = Lo.wide ? cw * 0.62 + (1 - comeIn) * 150 + leave * 300 : cw * 0.92 + (1 - comeIn) * 80 + leave * 200;
      chameleon(rx, Lo.cy - 4 * Lo.k, Lo.k * (Lo.wide ? 0.7 : 0.55), cm.res === 'win' ? 'rgb(60,90,60)' : M.skin(203, true).css, cm.res === 'win' ? 'walk' : 'angry', true);
    }
    // 主角
    const shake = cm.res === 'fail' && cm.endT < 0.5 ? Math.sin(cm.endT * 60) * 4 : 0;
    chameleon(Lo.cx + shake, Lo.cy, Lo.k, sk.css, cm.stage === 'rival' && cm.res === 'win' ? 'angry' : 'calm');
    // 老鷹
    if (cm.stage === 'hide' && (cm.run || cm.res)) {
      const m = curMis(), u = cm.res ? 1 : cm.t / m.time;
      const bx = cm.res === 'win' ? mix(cw * 0.2, cw + 120, Math.min(1, cm.endT / 1.5)) : mix(-80, cw * 0.25, u), by = cm.res === 'fail' ? mix(40, Lo.cy - 60 * Lo.k, Math.min(1, cm.endT * 2)) : 40 + 10 * Math.sin(time * 3);
      ctx.save(); ctx.translate(bx, by); const fl = Math.sin(time * 9) * 0.4;
      ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 9, 0, 0, 7); ctx.fill();
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, s * (34 + 10 * fl), 18, s * (30 + 8 * fl)); ctx.lineTo(10, 0); ctx.fill(); }
      ctx.fillStyle = '#e9d9b8'; ctx.beginPath(); ctx.arc(24, -2, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#f0b43c'; ctx.beginPath(); ctx.moveTo(30, -3); ctx.lineTo(37, 0); ctx.lineTo(30, 2); ctx.fill();
      ctx.restore();
    }
    // 放大鏡：鳥嘌呤晶體
    const { lx, ly, lr } = Lo;
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(Lo.cx + 10 * Lo.k, Lo.cy - 20 * Lo.k); ctx.lineTo(lx - lr * 0.7, ly + lr * 0.7); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 7); ctx.fillStyle = '#0d1f2c'; ctx.fill(); ctx.clip();
    const sp = lr * 0.3 * (cm.s / 170), cols = Math.ceil(lr * 2 / sp) + 2;
    ctx.fillStyle = '#dfe9f2';
    for (let j = -cols; j <= cols; j++) for (let i = -cols; i <= cols; i++) { const x = lx + (i + (j % 2 ? 0.5 : 0)) * sp, y = ly + j * sp * 0.866; if (Math.hypot(x - lx, y - ly) > lr + 6) continue; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * lr * 0.09, y + Math.sin(a) * lr * 0.09); } ctx.fill(); }
    // 光：白光進去、某個顏色出來
    ctx.lineWidth = 3;
    const wave = (x0, y0, x1, y1, col) => { ctx.strokeStyle = col; ctx.beginPath(); for (let t = 0; t <= 1; t += 0.04) { const x = mix(x0, x1, t), y = mix(y0, y1, t) + Math.sin(t * 18 - time * 8) * 3; t ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
    wave(lx - lr, ly - lr * 0.9, lx - lr * 0.1, ly - lr * 0.1, red ? 'rgba(255,80,60,.9)' : 'rgba(255,255,255,.9)');
    wave(lx + lr * 0.1, ly - lr * 0.1, lx + lr, ly - lr * 0.9, red ? sk.css : wlColor(M.peakOf(cm.s)));
    ctx.restore();
    ctx.strokeStyle = '#e8eef3'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 7); ctx.stroke();
    text(T(`晶體間距 ${Math.round(cm.s)} nm`, `Spacing ${Math.round(cm.s)} nm`), lx, ly + lr + 14, { size: Lo.wide ? 13 : 11.5, color: '#fff3d6' });
    if (Lo.wide) text(T('鳥嘌呤奈米晶體（放大）', 'Guanine nanocrystals (zoomed in)'), lx, ly - lr - 12, { size: 12, color: '#c6d3e0' });
    // 色譜條：反射最強的顏色、目標範圍
    const m = curMis(), W = Lo.sx1 - Lo.sx0, xOf = (w) => Lo.sx0 + ((w - 390) / (690 - 390)) * W;
    const gr = ctx.createLinearGradient(Lo.sx0, 0, Lo.sx1, 0); for (let w = 390; w <= 690; w += 20) gr.addColorStop((w - 390) / 300, wlColor(w));
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(Lo.sx0 - 8, Lo.sy - 22, W + 16, 52, 10); ctx.fill();
    ctx.fillStyle = gr; ctx.fillRect(Lo.sx0, Lo.sy, W, 12);
    if (m && m.lo !== undefined && (cm.run || cm.res)) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.strokeRect(xOf(M.peakOf(m.lo)), Lo.sy - 4, xOf(M.peakOf(m.hi)) - xOf(M.peakOf(m.lo)), 20); ctx.setLineDash([]); }
    const px = xOf(M.peakOf(cm.s));
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px, Lo.sy - 2); ctx.lineTo(px - 7, Lo.sy - 12); ctx.lineTo(px + 7, Lo.sy - 12); ctx.fill();
    text(T(`晶體反射最強：${Math.round(M.peakOf(cm.s))} nm`, `Crystals reflect most: ${Math.round(M.peakOf(cm.s))} nm`), Lo.sx0 + W / 2, Lo.sy + 22, { size: 11.5, color: '#c6d3e0', outline: null, weight: 700 });
    text(T('🤏 擠緊', '🤏 Squeeze'), Lo.sx0 + 2, Lo.sy - 12, { size: 11, color: '#c6d3e0', align: 'left', outline: null, weight: 700 });
    text(T('拉開 👐', 'Spread 👐'), Lo.sx1 - 2, Lo.sy - 12, { size: 11, color: '#c6d3e0', align: 'right', outline: null, weight: 700 });
    // 上方：任務和時間
    if (m && cm.stage !== 'done') {
      text(`${MIS[cm.stage].ico} ${L(MIS[cm.stage].name)}`, Lo.wide ? cw / 2 : 14, 20, { size: Lo.wide ? 15 : 13.5, align: Lo.wide ? 'center' : 'left' });
      if (m.time && (cm.run || cm.res)) { const left = Math.max(0, m.time - cm.t); bar(14, 34, Lo.wide ? 160 : 120, 10, left / m.time, left < 3 ? '#ff6b5a' : '#ffc34d'); text(`${left.toFixed(1)}${T(' 秒', ' s')}`, (Lo.wide ? 160 : 120) + 22, 39, { size: 12, align: 'left', color: '#fff3d6', outline: null }); }
      if (cm.run && cm.hold > 0) { const [x, y] = [Lo.cx, Lo.cy - 70 * Lo.k]; ctx.strokeStyle = '#9ff0b4'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, cm.hold / M.HOLD)); ctx.stroke(); }
    } else if (cm.stage === 'done') text(T('🎨 自由調色：拖一拖、換燈光、拿掉色素', '🎨 Free play: drag, change the light, remove pigment'), cw / 2, 20, { size: Lo.wide ? 14 : 12, color: '#fff3d6' });
    if (red) text(T('🌅 紅光', '🌅 Red light'), cw - 70, ch - (Lo.wide ? 20 : 98), { size: 12, color: '#ffd0c0' });
    drawParts();
  }

  // ---------- 版面 ----------
  function snakeTalk() {
    const l = lvNow(), s = cg.s, st = cg.stage;
    if (st === 'ready') return L(READY[l.id]);
    if (st === 'intro') return T('<b>咬！</b>響尾蛇咬一下就放開，老鼠跑進黑夜裡。等一下要用舌頭追！', '<b>Strike!</b> The rattlesnake bites once and lets go, and the mouse runs off into the dark. Now track it with your tongue!');
    if (st === 'win') return cg.demo ? T('看到了嗎？<b>常常吐舌頭、哪邊多就往哪邊轉、一樣多就直走、不要扭來扭去。</b>換你！', 'See? <b>Flick often, turn towards the side with more, go straight when even, and no wiggling.</b> Your turn!') : L(CLEAR[l.id]);
    if (st === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'debate' ? T(' 你拿到一張<b>紀錄卡</b>：科學家也還在研究蛇怎麼找路！', ' You got a <b>record card</b>: scientists are still studying how snakes find their way!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>一直吐舌頭</b>，比一比左右，<b>哪邊多就往哪邊轉</b>。', 'Watch the Captain: <b>keep flicking</b>, compare left and right, and <b>turn towards the side with more</b>.');
    const r = s.read;
    if (s.clue < 0.35) return T('<b>快吐舌頭！</b>很久沒聞到氣味，快要迷路了！', '<b>Flick now!</b> No scent for a while, you are about to get lost!');
    if (l.alert && s.alert > 60) return T('<b>老鼠在看了！</b>先不要轉，直直滑一下讓牠放心。', '<b>The mouse is looking!</b> Stop turning and glide straight for a moment.');
    if (!r) return T('點<b>「👅 吐舌頭」</b>，看左右兩個舌尖各沾到多少氣味。', 'Tap <b>“👅 Flick”</b> and see how much scent each tip picks up.');
    if (l.id === 'strike' && Math.max(r.Lx, r.Rx) > Math.max(r.L, r.R) + 0.1) return T('灰色 🐭 比較濃，可是那是<b>沒被咬的老鼠</b>！只跟著 <b>💜 紫色</b>。', 'Grey 🐭 is stronger, but that mouse was <b>never bitten</b>! Follow only the <b>💜 purple</b>.');
    if (Math.max(r.L, r.R) < M.DETECT) return T('<b>兩邊都沒聞到！</b>氣味路在你剛才比較多的那一邊，轉回去找找。', '<b>Nothing on either side!</b> The trail is towards the side that had more before. Turn back and look.');
    const d = (r.L - r.R) / (r.L + r.R);
    if (l.fog) return T('眼睛霧霧的看不見，只能看舌頭沾到的<b>黃色點點</b>。起風了，讀數會亂跳，<b>多吐幾次再決定</b>。', 'Your eyes are cloudy, so watch the <b>yellow dots</b> your tongue leaves. The wind makes readings jumpy: <b>flick a few times before deciding</b>.');
    if (l.id === 'fork' && cg.trend < 0) return T('氣味<b>越來越淡</b>……會不會走到舊的那條路了？', 'The scent is getting <b>fainter</b>… are you on the old trail?');
    if (Math.abs(d) < 0.08) return T('左右<b>差不多</b>：兩個舌尖都在氣味路上，<b>直直走</b>！', 'Left and right are <b>about even</b>: both tips are on the trail, so <b>go straight</b>!');
    return d > 0 ? T('<b>左邊比較多</b>，按住 ◀ 往左轉一點，再吐一次看看。', '<b>More on the left</b>: hold ◀ to turn left a little, then flick again.') : T('<b>右邊比較多</b>，按住 ▶ 往右轉一點，再吐一次看看。', '<b>More on the right</b>: hold ▶ to turn right a little, then flick again.');
  }
  function chamTalk() {
    const st = cm.stage;
    if (st === 'done') return T('<b>你是奈米調色師！</b>變色龍不是把顏料搬來搬去，而是改變晶體的<b>間距</b>，反射不同顏色的光。顏色也會被燈光改變，所以<b>不能只看顏色猜心情</b>。', '<b>You are a nano colour mixer!</b> A chameleon does not move paint around: it changes the <b>spacing</b> of crystals to reflect different colours. Light changes what we see, too, so <b>colour alone cannot tell its mood</b>.');
    if (st === 'red') return cm.quiz !== null ? T('<b>答對了！</b>晶體沒變、心情沒變，只是紅光裡<b>沒有藍、綠光可以反射</b>，看起來就暗暗紅紅的。按「💡 燈光」換回白光比一比。', '<b>Right!</b> The crystals and the mood did not change. Red light simply has <b>no blue or green to reflect</b>, so it looks dark red. Press “💡 Light” to switch back and compare.') : cm.wrong !== null ? T('再想想：晶體的間距<b>有沒有變</b>？什麼東西變了？', 'Think again: did the crystal spacing <b>change</b>? What did change?') : L(MIS.red.say);
    if (cm.res === 'win') return st === 'hide' ? T('<b>老鷹飛走了！</b>晶體擠緊，反射藍光，加上黃色色素，看起來就是葉子的綠色。', '<b>The hawk flew past!</b> Squeezed crystals reflect blue, and with the yellow pigment it looks leaf green.') : st === 'blue' ? T('<b>真的是藍色！</b>變色龍的綠色＝晶體反射的<b>藍光</b>＋<b>黃色色素</b>。', '<b>It really is blue!</b> Chameleon green = <b>blue</b> light from the crystals + <b>yellow pigment</b>.') : T('<b>對手被嚇跑了！</b>晶體拉開，反射比較長的波長：黃、橘、紅。真的公變色龍遇到對手也會這樣變色。', '<b>The rival backed off!</b> Spread crystals reflect longer wavelengths: yellow, orange, red. Real male chameleons do this when they meet a rival.');
    if (cm.res === 'fail') return st === 'hide' ? T('<b>被老鷹看到了！</b>還好牠沒抓到。要更<b>擠緊</b>一點，看色譜條上的虛線框，箭頭要在框裡撐一下。', '<b>The hawk saw you!</b> Luckily it missed. <b>Squeeze</b> harder: keep the arrow inside the dashed box on the colour bar for a moment.') : T('<b>對手不怕你！</b>要更<b>拉開</b>，變成亮亮的黃橘色。', '<b>The rival was not scared!</b> <b>Spread</b> the crystals more, to bright yellow-orange.');
    if (!cm.run && (st === 'hide' || st === 'rival')) return L(MIS[st].say);
    const m = curMis();
    if (st === 'blue') return cm.pigment ? L(MIS.blue.say) : M.inRange(m, cm.s, false) ? T('撐住……', 'Hold it…') : T('黃色色素拿掉了！再<b>擠緊</b>一點，讓它反射<b>藍光</b>。', 'Pigment off! <b>Squeeze</b> a bit more so it reflects <b>blue</b>.');
    if (M.inRange(m, cm.s, cm.pigment)) return T('<b>對了！撐住……</b>', '<b>That’s it! Hold it…</b>');
    if (st === 'hide') return cm.s > m.hi ? T('還太黃橘了，<b>往左拖，擠緊</b>！', 'Still too orange: <b>drag left to squeeze</b>!') : T('太擠了，變成暗暗的藍綠色，<b>往右拉開一點</b>。', 'Too tight: it is turning dark blue-green. <b>Spread a little</b>.');
    return cm.s < m.lo ? T('還不夠亮，<b>往右拖，拉開</b>！', 'Not bright enough: <b>drag right to spread</b>!') : T('太紅了，<b>擠回來一點</b>。', 'Too red: <b>squeeze back a little</b>.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('爬行動物紀錄卡', 'Reptile record cards')}<span>${cards.length} / ${M.CARDS.length}</span></h3>
      <div class="row recs">${M.CARDS.map((c) => { const R = CARD[c.id], got = cards.includes(c.id); return `<button type="button" data-card="${c.id}" class="${got ? 'got' : 'locked'}${cg.fresh === c.id ? ' fresh' : ''}${cg.showCard === c.id ? ' on' : ''}" aria-pressed="${cg.showCard === c.id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showCard ? `<p class="fact">${CARD[cg.showCard].ico} ${cards.includes(cg.showCard) ? L(CARD[cg.showCard].text) : T(`還沒拿到。${L(CARD[cg.showCard].how)}就會得到這張卡。`, `Not yet. ${L(CARD[cg.showCard].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'snake' ? cg.stage === 'play' || cg.stage === 'intro' || cg.stage === 'ready' : cm.stage !== 'done';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'snake') {
      const l = lvNow(), top = unlockedLevel(), st = cg.stage, third = l.alert ? T('老鼠的警覺一直低於 60', 'mouse alert always under 60') : T('氣味線索一直在 30% 以上', 'scent clue always above 30%');
      panel.innerHTML = `${talk}
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐍 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' || st === 'intro' ? `<div class="pad">
            <button class="pm hold" id="left" type="button" ${cg.demo || cg.auto ? 'disabled' : ''}><span class="big">◀</span><span>${T('左轉', 'Left')}</span></button>
            <button class="cta flick" id="flick" type="button" ${cg.demo || cg.auto ? 'disabled' : ''}>👅 ${T('吐舌頭', 'Flick')}</button>
            <button class="pm hold" id="right" type="button" ${cg.demo || cg.auto ? 'disabled' : ''}><span class="big">▶</span><span>${T('右轉', 'Right')}</span></button>
          </div>
          <p class="keys">${T('鍵盤：空白鍵或 ↑ 吐舌頭、按住 ← → 轉彎。也可以點畫面中間吐舌頭、按住左右兩邊轉彎。', 'Keyboard: Space or ↑ to flick, hold ← → to turn. Or tap the middle of the picture to flick and hold its sides to turn.')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('找到獵物了！', 'You found it!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 找到　★ ${l.par} 秒內（你用了 ${cg.s.t.toFixed(1)} 秒）　★ ${third}`, `★ Find it　★ Within ${l.par} s (you took ${cg.s.t.toFixed(1)} s)　★ ${third[0].toUpperCase() + third.slice(1)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：變色龍奈米調色 →', 'Next: chameleon nano colours →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((lv, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' || st === 'intro' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[lv.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[lv.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('cham'));
      $('#flick')?.addEventListener('pointerdown', (e) => { e.preventDefault(); flick(); $('#flick').classList.add('down'); setTimeout(() => $('#flick')?.classList.remove('down'), 120); });
      $('#flick')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); flick(); } });
      bindHold($('#left'), (on) => { cg.held.l = on; });
      bindHold($('#right'), (on) => { cg.held.r = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updateGame();
    } else {
      const st = cm.stage, m = curMis(), sk = M.skin(cm.s, cm.pigment, cm.lamp);
      const showPig = st === 'blue' || st === 'red' || st === 'done', showLamp = st === 'red' || st === 'done';
      const target = m && m.lo !== undefined ? M.skin((m.lo + m.hi) / 2, m.id !== 'blue', 'white').css : null;
      panel.innerHTML = `${talk}
        ${st !== 'done' ? `<div class="swatches"><div><i class="sw" id="sw-now" style="background:${sk.css}"></i><span>${T('現在', 'Now')}</span></div>${target ? `<div><i class="sw" style="background:${target}"></i><span>${T('目標：', 'Goal: ')}${L(MIS[st].target)}</span></div>` : `<div><span>${L(MIS[st].target)}</span></div>`}</div>` : ''}
        ${(st === 'hide' || st === 'rival') && !cm.run && !cm.res ? `<button class="cta" id="cgo" type="button">${MIS[st].ico} ${T('開始！', 'Start!')}</button>` : ''}
        ${(cm.run || st === 'done') && st !== 'red' ? `<div class="pad">
            <button class="pm hold" id="sq" type="button"><span class="big">🤏</span><span>${T('擠緊', 'Squeeze')}</span></button>
            <div class="spacing"><b id="sp-val">${Math.round(cm.s)}</b><span>nm</span><small>${T('拖畫面也可以', 'or drag the picture')}</small></div>
            <button class="pm hold" id="spr" type="button"><span class="big">👐</span><span>${T('拉開', 'Spread')}</span></button>
          </div><p class="keys">${T('鍵盤：按住 ← 擠緊、→ 拉開', 'Keyboard: hold ← to squeeze, → to spread')}</p>` : ''}
        ${showPig || showLamp ? `<div class="toggles">${showPig ? `<button type="button" class="ghost tog" id="pig" aria-pressed="${cm.pigment}">🟡 ${T('黃色色素：', 'Yellow pigment: ')}${cm.pigment ? T('有', 'on') : T('拿掉了', 'off')}</button>` : ''}${showLamp ? `<button type="button" class="ghost tog" id="lamp" aria-pressed="${cm.lamp === 'red'}">💡 ${T('燈光：', 'Light: ')}${cm.lamp === 'red' ? T('紅光', 'red') : T('白光', 'white')}</button>` : ''}</div>` : ''}
        ${st === 'red' ? `<fieldset class="quiz"><legend><i>?</i>${T('牠的心情變了嗎？', 'Did its mood change?')}</legend>${QUIZ.map((q, i) => `<button type="button" data-quiz="${i}" class="${cm.quiz === i ? 'right' : cm.wrong === i ? 'wrong' : ''}" ${cm.quiz !== null ? 'disabled' : ''}>${L(q.a)}</button>`).join('')}</fieldset>` : ''}
        ${cm.res === 'win' || (st === 'red' && cm.quiz !== null) ? `<button class="cta next" id="cnext" type="button">${st === 'red' ? T('完成！ →', 'Finish! →') : T('下一個任務 →', 'Next task →')}</button>` : ''}
        ${cm.res === 'fail' ? `<button class="cta" id="cretry" type="button">🔁 ${T('再一次', 'Try again')}</button>` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🦎</span><b>${T('奈米調色師', 'Nano colour mixer')}</b><span>${T('四個任務都完成了！', 'All four tasks done!')}</span></div>
          <p class="fact">🎧 ${T(`想知道爬行動物還有哪些「鋼鐵防護衣」？到宇宙島聽 <a href="${EP}">EP.189</a>。`, `Want to hear about more reptile “armour”? Listen to <a href="${EP}">EP.189</a> on Universe Island.`)}</p>
          <button class="ghost" id="cagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">${M.MISSIONS.map((mm) => `<li class="${chamDone[mm.id] || chamDone.all ? 'done' : ''}">${MIS[mm.id].ico} ${L(MIS[mm.id].name)}</li>`).join('')}</ul>
        ${dexHtml()}`;
      $('#cgo')?.addEventListener('click', chamStart);
      $('#cretry')?.addEventListener('click', () => { cm.res = null; chamStart(); });
      $('#cnext')?.addEventListener('click', chamNext);
      $('#cagain')?.addEventListener('click', chamResetAll);
      $('#pig')?.addEventListener('click', togglePigment);
      $('#lamp')?.addEventListener('click', toggleLamp);
      bindHold($('#sq'), (on) => { cm.held.sq = on; });
      bindHold($('#spr'), (on) => { cm.held.sp = on; });
      panel.querySelectorAll('[data-quiz]').forEach((b) => { b.onclick = () => pickQuiz(+b.dataset.quiz); });
      chamKey = ''; updateCham();
    }
    panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { cg.showCard = cg.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); }; });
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
  let gameKey = '', chamKey = '';
  function updateGame() {
    if (tab !== 'snake' || !$('#talk')) return;
    const s = cg.s, talk = snakeTalk(), key = `${talk}|${cg.stage}|${lang}|${s.clue < 0.35}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#flick')?.classList.toggle('alert', s.clue < 0.35 && cg.stage === 'play');
    canvas?.setAttribute('aria-label', T(`從蛇的頭上往下看。${L(LEVEL_TEXT[lvNow().id].name)}。`, `Looking down from above the snake. ${L(LEVEL_TEXT[lvNow().id].name)}.`) + (s.read ? T(`左舌尖 ${Math.round(s.read.L * 100)}，右舌尖 ${Math.round(s.read.R * 100)}。`, ` Left tip ${Math.round(s.read.L * 100)}, right tip ${Math.round(s.read.R * 100)}.`) : ''));
  }
  function updateCham() {
    if (tab !== 'cham' || !$('#talk')) return;
    const talk = chamTalk(), sk = M.skin(cm.s, cm.pigment, cm.lamp);
    if ($('#sp-val')) $('#sp-val').textContent = Math.round(cm.s);
    if ($('#sw-now')) $('#sw-now').style.background = sk.css;
    const key = `${talk}|${lang}`;
    if (key === chamKey) return; chamKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`變色龍在樹枝上。鳥嘌呤晶體間距 ${Math.round(cm.s)} 奈米，反射最強的光 ${Math.round(M.peakOf(cm.s))} 奈米。`, `A chameleon on a branch. Guanine crystal spacing ${Math.round(cm.s)} nm, strongest reflection at ${Math.round(M.peakOf(cm.s))} nm.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play' || cg.stage === 'intro') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    cm.held = { sq: false, sp: false }; cm.keys = { sq: false, sp: false };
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('鋼鐵防護衣', 'Reptile armour')}</p>
          <h1>${T('蛇舌<em>雷達</em>', 'Snake tongue <em>radar</em>')}</h1>
          <p class="sub">${T('蛇為什麼一直吐舌頭？分叉的舌頭一次在左右兩個地方「聞」氣味。追著看不見的氣味路找到獵物，再幫變色龍用奈米晶體變顏色！', 'Why do snakes keep flicking their tongues? A forked tongue “smells” in two places at once. Follow an invisible scent trail to your prey, then help a chameleon change colour with nanocrystals!')}</p>
          <p class="safety" role="note">⚠️ ${T('在野外看到蛇，<b>不要靠近、不要抓</b>，慢慢走開，告訴大人。遊戲裡的響尾蛇住在美洲，台灣也有毒蛇喔！', 'If you see a snake outdoors, <b>do not go near it or touch it</b>. Back away slowly and tell a grown-up. The rattlesnake in the game lives in the Americas, and there are venomous snakes in many places!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="snake" aria-selected="${tab === 'snake'}"><span class="n">1</span><span class="t">🐍 ${T('蛇舌雷達', 'Tongue radar')}<small>${T('左右比一比，追氣味', 'Compare left and right')}</small></span></button>
          <button type="button" role="tab" data-tab="cham" aria-selected="${tab === 'cham'}"><span class="n">2</span><span class="t">🦎 ${T('變色龍調色', 'Chameleon colours')}<small>${T('晶體間距變顏色', 'Crystal spacing makes colour')}</small></span></button>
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
          <h2>${T('爬行動物的三件「鋼鐵防護衣」', 'Three pieces of reptile “armour”')}</h2>
          <div class="steps">
            <article><div class="ico">👅</div><h3>${T('分叉舌：用舌頭聞', 'A forked tongue that smells')}</h3><p>${T('蛇吐舌頭不是在嚐味道，是把氣味分子帶回嘴巴，送到上顎的<b>犁鼻器</b>。分叉的兩個舌尖張開，一次在<b>左右兩個地方</b>取樣，比一比就知道氣味路往哪邊彎。不過科學家發現，只用一邊也能追蹤，所以蛇可能也會擺頭比較，<b>還在研究中</b>。', 'A snake’s flicking tongue is not tasting: it carries scent molecules to the <b>vomeronasal organ</b> in the roof of its mouth. The two tips spread apart and sample <b>two places at once</b>, so comparing them shows which way the trail bends. But snakes can trail with only one side working, so they may also swing their heads to compare. It is <b>still being studied</b>.')}</p></article>
            <article><div class="ico">🛡️</div><h3>${T('鱗片、脫皮和會吸水的蛋', 'Scales, shedding and thirsty eggs')}</h3><p>${T('鱗片是皮膚長出來的<b>角蛋白</b>，減少水分流失；鱷魚的鱗片下還有<b>骨板</b>。皮不會長大，所以蛇要整件<b>脫皮</b>。蛋裡有羊膜包著寶寶，可以生在陸地上，但很多蛋殼像皮革，要埋在<b>微濕的土</b>裡吸水；很多烏龜和鱷魚的蛋，<b>溫度</b>還會決定寶寶是公是母。', 'Scales are <b>keratin</b> grown from the skin and cut down water loss; crocodiles also have <b>bony plates</b> beneath. Skin does not grow, so snakes <b>shed</b> it whole. Their eggs wrap the baby in membranes and can be laid on land, but many have leathery shells that must soak up water in <b>damp soil</b>. In many turtles and all crocodilians, nest <b>temperature</b> even decides whether babies are male or female.')}</p></article>
            <article><div class="ico">🦎</div><h3>${T('奈米晶體變色', 'Colour from nanocrystals')}</h3><p>${T('豹紋變色龍皮膚裡有一層排滿<b>鳥嘌呤奈米晶體</b>的細胞。晶體靠近反射藍光（加上黃色色素看起來是綠色），拉開就反射黃、橘、紅光。顏色還會被燈光改變，所以不能只看顏色猜心情。', 'Panther chameleon skin has a layer of cells packed with <b>guanine nanocrystals</b>. Close together they reflect blue (which looks green through yellow pigment); spread apart they reflect yellow, orange and red. Light changes the colour we see too, so colour alone cannot tell a mood.')}</p></article>
          </div>
          <p class="more">${T('爬行動物在地球上已經超過三億年：目前公認最早的爬行動物之一「林蜥」，化石大約 3.12 億年前，在加拿大的喬金斯化石崖找到，就藏在古老樹幹的化石裡。', 'Reptiles have been around for more than 300 million years: Hylonomus, one of the earliest known reptiles, lived about 312 million years ago, and its fossils were found inside fossil tree stumps at the Joggins Fossil Cliffs in Canada.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：角蛋白裝甲和骨板、脫皮、會吸水的皮革蛋和溫度魔法、蛇舌的立體嗅覺，還有變色龍的奈米變色術。', 'This experiment game goes with this episode of Science Good Listen: keratin armour and bony plates, shedding, leathery eggs and temperature magic, the snake’s stereo sense of smell, and the chameleon’s nano colour trick.')}</p>
            <div class="links"><a class="link-btn" href="${EP}">${T('到宇宙島的動物大觀園島聽故事', 'Listen on Animal Park Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); gameKey = ''; chamKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left;
      if (tab === 'snake') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        ac(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        if (x < cw * 0.3) cg.held.cl = true; else if (x > cw * 0.7) cg.held.cr = true; else flick();
      } else {
        if ((cm.stage === 'hide' || cm.stage === 'rival') && !cm.run && !cm.res) { chamStart(); return; }
        if (!(cm.run || cm.stage === 'done') || cm.stage === 'red') return;
        ac(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        cm.drag = { x: e.clientX, s: cm.s };
      }
    };
    canvas.onpointermove = (e) => { if (tab === 'cham' && cm.drag) cm.s = M.clampS(cm.drag.s + (e.clientX - cm.drag.x) * (110 / Math.max(260, cw * 0.7))); };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.held.cl = false; cg.held.cr = false; cm.drag = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_FLICK = [' ', 'ArrowUp', 'w', 'W'], K_L = ['ArrowLeft', 'a', 'A'], K_R = ['ArrowRight', 'd', 'D'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-card], .quiz, .links, .toggles')) return;
    if (tab === 'snake') {
      if (cg.stage === 'play' && !cg.demo && !cg.auto) {
        if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
        if (isKey(e, K_FLICK)) { if (!e.repeat) flick(); e.preventDefault(); }
        else if (isKey(e, K_L)) { cg.keys.l = true; e.preventDefault(); }
        else if (isKey(e, K_R)) { cg.keys.r = true; e.preventDefault(); }
      } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
    } else if ((cm.run || cm.stage === 'done') && cm.stage !== 'red') {
      if (isKey(e, K_L)) { cm.keys.sq = true; e.preventDefault(); } else if (isKey(e, K_R)) { cm.keys.sp = true; e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_L)) { cg.keys.l = false; cm.keys.sq = false; }
    if (isKey(e, K_R)) { cg.keys.r = false; cm.keys.sp = false; }
  });
  window.addEventListener('blur', () => { cg.keys = { l: false, r: false }; cg.held = { l: false, r: false, cl: false, cr: false }; cm.keys = { sq: false, sp: false }; cm.held = { sq: false, sp: false }; });

  function frame(now) {
    requestAnimationFrame(frame);   // 一開始就排下一格：某一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    flash = Math.max(0, flash - dt * 1.5);
    if (!ctx || cw <= 1) return;
    if (tab === 'snake') { stepGame(dt); drawGame(); } else { stepCham(dt); drawCham(); }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); }
  resetGame();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__forktong = { cg, cm, M, startGame, retry, demo, flick, selectLevel, setTab, chamStart, chamNext, togglePigment, toggleLamp, pickQuiz, play(i) { if (tab !== 'snake') setTab('snake'); if (i !== undefined) cg.lv = i; cg.tries = 1; resetGame(); cg.auto = true; startGame(); cg.auto = true; renderPanel(); }, get cards() { return cards; }, get best() { return best; }, get tab() { return tab; } };
})();
