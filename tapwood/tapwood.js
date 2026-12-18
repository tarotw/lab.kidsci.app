'use strict';
// 指猴：敲敲木頭找蟲——用中指敲樹皮、聽回音、咬開、勾出幼蟲（敲敲找蟲）；再到指猴研究站拼拼看、熱感相機、第六根手指、傳說與真相（研究站）。
// 規則和數字來自 tapwood-model.js。
(() => {
  const C = window.CONFIG, M = window.TapwoodModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '🪵', name: ['敲敲看', 'First taps'], short: ['敲敲看', 'Tap'] },
    curvy: { ico: '🌀', name: ['彎彎的蟲道', 'Winding tunnels'], short: ['彎蟲道', 'Winding'] },
    empty: { ico: '🕳️', name: ['空的蟲道', 'Empty tunnels'], short: ['空蟲道', 'Empty'] },
    rain: { ico: '🌧️', name: ['雨夜和馬島獴', 'Rain and a fossa'], short: ['雨夜', 'Rain'] },
    block: { ico: '🔬', name: ['1998 木塊實驗', 'The 1998 wood-block test'], short: ['1998 實驗', '1998 test'] },
  };
  const READY = {
    first: ['指猴晚上出來找蟲！<b>點一下樹幹</b>＝用中指敲一下。實心的木頭「咚」一聲就停；下面有<b>空空的蟲道</b>，會多一圈<b>回音</b>「叩～」。找到回音就<b>按住咬開</b>，再<b>按住伸中指</b>，指尖碰到幼蟲就放開！天亮前要抓到。', 'The aye-aye comes out at night to find grubs! <b>Tap the branch</b> to knock with the middle finger. Solid wood just goes “tok” and stops, but over a <b>hollow grub tunnel</b> you get an extra <b>echo</b> ring: “tock-ock”. Found an echo? <b>Hold to gnaw</b> it open, then <b>hold to slide the finger in</b> and let go when the fingertip touches the grub. Catch it before sunrise!'],
    curvy: ['這棵樹的蟲道<b>彎彎曲曲</b>，還有很硬的<b>樹節</b>（敲起來「喀」，咬很久）。幼蟲會<b>蠕動</b>：指尖碰到、幼蟲亮起來的那一刻再放開。抓到 2 隻！', 'This tree’s tunnels <b>twist and turn</b>, and there are hard <b>knots</b> (they go “tick” and take ages to gnaw). The grubs <b>wriggle</b>: let go the moment the fingertip touches one and it lights up. Catch 2!'],
    empty: ['有些蟲道是<b>空的</b>：幼蟲早就長大飛走了，可是敲起來還是「叩～」！找到回音後，按 <b>👂 安靜聽</b>：聽到「沙沙」才是有蟲在啃木頭。蟲道很長，在<b>沙沙聲最大</b>的地方咬，手指才搆得到。', 'Some tunnels are <b>empty</b>: the grub grew up and flew away long ago, but the tunnel still echoes! After you find an echo, press <b>👂 Listen</b>: only a “scritch-scratch” means a grub is chewing inside. The tunnels are long, so gnaw where the <b>scratching is loudest</b> or your finger will not reach.'],
    rain: ['下雨的晚上！雨聲很吵，回音會<b>聽錯</b>：多敲一次確認。<b>馬島獴</b>也出來散步了：看到草叢裡<b>亮亮的眼睛</b>，就<b>停手</b>，不要敲、不要咬（可以安靜聽），等牠走開。', 'A rainy night! The rain is noisy and you may <b>mishear</b> an echo, so tap twice to be sure. A <b>fossa</b> is out for a walk too: when you see <b>glowing eyes</b> in the bushes, <b>freeze</b>. No tapping and no gnawing (listening is fine) until it leaves.'],
    block: ['真實實驗！1998 年，科學家在美國杜克大學給指猴敲<b>特製的木塊</b>：有的洞是空的，有的<b>填了果凍、泡棉</b>，有的<b>只有一道裂縫</b>。找到 4 個有<b>第二圈回音</b>的地方，咬開看看裡面是什麼，不要咬實心的地方！', 'A real experiment! In 1998 scientists at Duke University in the USA gave aye-ayes <b>specially made wooden blocks</b> to tap. Some holes were empty, some were <b>filled with jelly or foam</b>, and some were <b>just a crack</b>. Find the 4 spots with a <b>second echo ring</b>, gnaw them open to see what is inside, and do not gnaw solid wood!'],
  };
  const CLEAR = {
    first: ['<b>勾到了！</b>指猴就是這樣找晚餐：<b>敲</b>樹皮、用大耳朵<b>聽</b>回音、用一直長的門牙<b>咬</b>開、再用細細的中指<b>勾</b>出幼蟲。', '<b>Got it!</b> That is how an aye-aye finds dinner: <b>tap</b> the bark, <b>listen</b> with its big ears, <b>gnaw</b> with its ever-growing front teeth and <b>hook</b> the grub out with its skinny middle finger.'],
    curvy: ['<b>彎彎的蟲道也難不倒你！</b>指猴的中指連到手掌的地方是<b>球窩關節</b>，像我們的肩膀一樣可以轉來轉去，伸進彎曲的蟲道。', '<b>Twisty tunnels are no problem!</b> Where the aye-aye’s middle finger meets the hand there is a <b>ball-and-socket joint</b>, which swivels like our shoulder, so the finger can follow a winding tunnel.'],
    empty: ['<b>聽得好！</b>空的蟲道敲起來也有回音，可是沒有「沙沙」聲。科學家發現，指猴比較常咬開<b>裡面有活幼蟲</b>的洞。', '<b>Great listening!</b> An empty tunnel still echoes, but there is no scratching. Scientists found aye-ayes more often open holes <b>with live grubs inside</b>.'],
    rain: ['<b>雨夜也成功了！</b>雨聲吵的時候多敲一次確認；危險來的時候停下來不動，是夜行動物活下去的祕訣。', '<b>You did it on a rainy night!</b> When rain is noisy, tap again to check; when danger comes, keep still. That is how night animals survive.'],
    block: ['<b>你重現了 1998 年的實驗！</b>填了果凍、泡棉，甚至只有一道裂縫，指猴都會去咬。原來牠找的是木頭裡的<b>「界面」</b>（兩種東西的交界），不一定要有空氣，也不一定有蟲。', '<b>You recreated the 1998 experiment!</b> Jelly, foam, even just a crack: the aye-ayes gnawed them all. What they detect is an <b>interface</b> inside the wood (a boundary between two materials). It does not need air, and there may be no grub at all.'],
  };
  const FAIL = {
    dawn: ['<b>天亮了！</b>指猴是<b>夜行性</b>的，太陽出來就要回到樹上的窩睡覺，今晚的蟲沒抓到。', '<b>Sunrise!</b> Aye-ayes are <b>nocturnal</b>, so when the Sun comes up they go back to their nest in the tree to sleep, and tonight’s grubs got away.'],
    fossa: ['<b>被馬島獴聽到了！</b>指猴趕快爬到細細的樹梢，馬島獴上不去，安全了。可是今晚的蟲沒抓到。', '<b>The fossa heard you!</b> The aye-aye scampered up to the thin twigs where the fossa cannot follow. Safe! But tonight’s grubs got away.'],
  };
  const FIX = {
    dawn: ['改進：先<b>一路敲過去</b>找「第二圈回音」，確定了再咬；實心的地方別亂咬，很花時間。', 'Fix: <b>tap your way along</b> the branch to find the second echo ring and only gnaw when you are sure. Gnawing solid wood wastes lots of time.'],
    dawnListen: ['改進：有回音以後先按 <b>👂 安靜聽</b>，有「沙沙」聲再咬，而且要在<b>沙沙聲最大</b>的地方咬。', 'Fix: after an echo, press <b>👂 Listen</b> first. Only gnaw if you hear scratching, and gnaw where it is <b>loudest</b>.'],
    dawnBlock: ['改進：每一個地方都敲敲看，<b>有第二圈回音</b>才咬。泡棉、果凍的回音比較短，但還是有第二圈！', 'Fix: tap everywhere and only gnaw where there is a <b>second echo ring</b>. Foam and jelly echo more briefly, but the second ring is still there!'],
    fossa: ['改進：看到草叢裡<b>亮亮的眼睛</b>就停手，不要敲、不要咬；可以安靜聽，等牠走開再繼續。', 'Fix: when you see <b>glowing eyes</b> in the bushes, stop. No tapping or gnawing; you can listen quietly until it walks away.'],
  };
  const REC = {
    tap: { ico: '🪵', name: ['敲擊覓食', 'Tap-foraging'], text: ['指猴用細長的中指很快地敲樹皮，再用大耳朵聽。常見的說法是每秒最多敲 8 下；2012 年科學家錄下杜克狐猴中心一隻指猴敲松木板，平均大約 0.1 秒敲一下（每秒約 10 下）。', 'Aye-ayes tap bark rapidly with their thin middle finger and listen with their big ears. Popular sources say up to 8 taps a second; in 2012 scientists recorded an aye-aye at the Duke Lemur Center tapping pine boards about once every 0.1 seconds (around 10 a second).'], how: ['過第 1 關', 'Clear level 1'], date: ['每秒 8–10 下', '8–10 a second'] },
    finger: { ico: '☝️', name: ['球窩關節', 'Ball-and-socket'], text: ['指猴的中指又細又長，連到手掌的地方是像肩膀一樣的<b>球窩關節</b>，可以往很多方向轉，伸進彎彎的蟲道把幼蟲勾出來。', 'The aye-aye’s middle finger is long and skinny, and where it joins the hand there is a <b>ball-and-socket joint</b>, like a shoulder. It can swivel in many directions and reach into twisty tunnels to hook grubs out.'], how: ['過第 2 關', 'Clear level 2'], date: ['中指', 'Middle finger'] },
    empty: { ico: '🕳️', name: ['空的不一定有蟲', 'Hollow is not always food'], text: ['1991 年的實驗發現：指猴比較常咬開<b>裡面有活幼蟲</b>的洞。科學家猜，牠除了敲，也可能聽到或感覺到幼蟲在動。', 'A 1991 experiment found that aye-ayes more often opened holes <b>with live grubs inside</b>. Scientists suggested that as well as tapping, they may hear or feel the grubs moving.'], how: ['過第 3 關', 'Clear level 3'], date: ['1991', '1991'] },
    night: { ico: '🌙', name: ['夜行性', 'Night life'], text: ['指猴是世界上最大的<b>夜行性靈長類</b>，白天在窩裡睡覺，晚上出來找食物。馬島獴（fossa）是馬達加斯加最大的肉食動物，很會爬樹，也會抓狐猴。', 'The aye-aye is the world’s largest <b>nocturnal primate</b>: it sleeps in a nest by day and forages at night. The fossa is Madagascar’s largest meat-eater, a skilled climber that hunts lemurs.'], how: ['過第 4 關', 'Clear level 4'], date: ['夜晚', 'Night'] },
    block: { ico: '🔬', name: ['木塊實驗', 'Wood-block test'], text: ['1998 年 Erickson 等人在杜克大學給指猴敲特製的木塊：洞裡填了果凍（明膠）或吸音泡棉，甚至只有一道裂縫，指猴<b>還是會去咬</b>。牠找的是木頭裡的「界面」，不一定要有空氣。', 'In 1998 Erickson and colleagues at Duke University gave aye-ayes special wooden blocks. Holes filled with gelatin or sound-absorbing foam, or even a single crack, <b>still got gnawed</b>. What the aye-ayes detect is an interface in the wood; it need not be air.'], how: ['過第 5 關', 'Clear level 5'], date: ['1998', '1998'] },
    nest: { ico: '🍃', name: ['回窩睡覺', 'Back to the nest'], text: ['天亮了，指猴會回到樹上用樹枝和葉子做的<b>圓圓的窩</b>睡覺。遇到危險，牠會爬到細細的樹梢躲起來。', 'At sunrise an aye-aye goes back to its <b>round nest</b> of twigs and leaves high in a tree. When danger comes, it climbs out onto thin branches to hide.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['白天', 'Daytime'] },
    mosaic: { ico: '🧩', name: ['拼湊出來的動物', 'The mix-up animal'], text: ['指猴有像蝙蝠的大耳朵、像老鼠一樣<b>一輩子一直長的門牙</b>，以前的博物學家還把牠當成老鼠的親戚。馬達加斯加<b>沒有啄木鳥</b>，敲樹找蟲的工作就由指猴來做。', 'Aye-ayes have bat-like ears and front teeth that <b>keep growing all their lives</b>, like a rodent’s, so early naturalists thought they were rodents. Madagascar has <b>no woodpeckers</b>, so the aye-aye does the tap-and-dig job.'], how: ['研究站：拼拼看', 'Lab: mix-up'], date: ['狐猴', 'Lemur'] },
    warm: { ico: '🌡️', name: ['會變暖的魔指', 'The warming finger'], text: ['2012 年，科學家用熱感相機拍 8 隻指猴：中指平常比其他手指<b>冷</b>，找食物的時候<b>變暖</b>（新聞報導說最多約 6°C）。科學家猜：不用的時候少送一點血，比較省能量。', 'In 2012 scientists filmed 8 aye-ayes with a thermal camera: the middle finger is usually <b>cooler</b> than the others and <b>warms up</b> during foraging (news reports said by up to about 6°C). They suggest sending less blood when it is not in use saves energy.'], how: ['研究站：熱感相機', 'Lab: heat camera'], date: ['2012', '2012'] },
    thumb: { ico: '✋', name: ['第六根手指', 'The sixth finger'], text: ['2019 年，科學家仔細檢查 7 隻指猴的手，在拇指旁邊找到一根小小的<b>偽拇指</b>：有骨頭、有軟骨，還有自己的小肉墊和掌紋。可能幫細長的手指<b>抓緊樹枝</b>。', 'In 2019 scientists studied the hands of 7 aye-ayes and found a tiny <b>pseudothumb</b> beside the thumb, made of bone and cartilage with its own little pad and fingerprints. It may help the skinny fingers <b>grip branches</b>.'], how: ['研究站：第六根手指', 'Lab: sixth finger'], date: ['2019', '2019'] },
    fady: { ico: '🛡️', name: ['被誤解的精靈', 'Misunderstood'], text: ['在馬達加斯加，<b>fady</b> 是「禁忌」。有些地方的人以為指猴會帶來壞運氣，可是每個地方的 fady 不一樣。指猴現在是<b>瀕危動物</b>，科學家和當地的人一起保護森林。', 'In Madagascar, <b>fady</b> means taboo. In some places people think aye-ayes bring bad luck, but fady differ from place to place. Aye-ayes are now <b>endangered</b>, and scientists and local people are working together to protect the forests.'], how: ['研究站：傳說與真相', 'Lab: myth or fact'], date: ['瀕危', 'Endangered'] },
  };
  const ST_TEXT = {
    mosaic: { ico: '🧩', name: ['拼拼看', 'Mix-up'] },
    warm: { ico: '🌡️', name: ['熱感相機', 'Heat camera'] },
    thumb: { ico: '✋', name: ['第六根手指', 'Sixth finger'] },
    fady: { ico: '🍃', name: ['傳說與真相', 'Myth or fact'] },
  };
  const STATIONS = ['mosaic', 'warm', 'thumb', 'fady'];
  const MOSAIC = [
    { part: ['大耳朵', 'Big ears'], q: ['指猴的<b>大耳朵</b>像誰的？', 'Whose are the aye-aye’s <b>big ears</b> like?'], opts: [['🦇', '蝙蝠', 'A bat'], ['🐘', '大象', 'An elephant'], ['🐰', '兔子', 'A rabbit']], ans: 0 },
    { part: ['門牙', 'Front teeth'], q: ['會<b>一直長</b>的門牙像誰的？', 'Whose front teeth <b>never stop growing</b>?'], opts: [['🦈', '鯊魚', 'A shark'], ['🐭', '老鼠', 'A mouse'], ['🐴', '馬', 'A horse']], ans: 1 },
    { part: ['敲樹找蟲', 'Tap-and-dig job'], q: ['<b>敲樹找蟲</b>的工作，在別的地方是誰在做？', 'Elsewhere in the world, who does the <b>tap-and-dig</b> job?'], opts: [['🐝', '蜜蜂', 'A bee'], ['🐟', '魚', 'A fish'], ['🐦', '啄木鳥', 'A woodpecker']], ans: 2 },
  ];
  const FADY_TEXT = [
    ['指猴用中指指著誰，誰就會倒楣。', 'If an aye-aye points its middle finger at you, bad luck will follow.'],
    ['指猴是晚上出來找食物的狐猴。', 'The aye-aye is a lemur that looks for food at night.'],
    ['指猴敲木頭，是在找藏在裡面的幼蟲。', 'Aye-ayes tap wood to find grubs hiding inside.'],
    ['看到指猴，村子就會發生壞事。', 'Seeing an aye-aye makes bad things happen to the village.'],
  ];
  const DIGIT_NAME = [['拇指', 'the thumb'], ['食指', 'the index finger'], ['中指（魔指）', 'the middle finger (the magic finger)'], ['無名指', 'the ring finger'], ['小指', 'the little finger']];
  const OPEN_NAME = { air: ['空氣洞', 'An air hole'], gel: ['果凍（明膠）', 'Jelly (gelatin)'], foam: ['吸音泡棉', 'Sound-absorbing foam'], crack: ['一道裂縫', 'A single crack'] };

  // ---------- 狀態 ----------
  let records = load('kidsci-tapwood-records', []).filter((k) => REC[k]);
  let best = load('kidsci-tapwood-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-tapwood-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', x: 0.5, tapQ: false, listenQ: false, holdBtn: false, holdCv: false, holdKey: false, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, seed: 1, rings: [], says: [], hx: 0.5, gnawV: 0, fz: 'none', result: null, flash: 0 };
  const rs = { st: 'mosaic', mq: 0, mWrong: -1, temp: M.THERM.rest, forage: false, warmQ: null, thumbFound: false, thumbTry: null, thumbQ: null, fady: [null, null, null, null], tapT: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-tapwood-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6; audio.out.connect(comp).connect(a.destination);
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss(f0, f1, dur, gain, delay = 0, q = 0.8) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  /** 敲一下的聲音：實心「咚」一下就停；空心多一個「叩～」回音，響比較久；樹節「喀」。 */
  function knock(p) {
    hiss(2400, 1400, 0.03, 0.16, 0, 1.2);
    if (p.knot) { tone('square', 1900, 1500, 0.035, 0.06); buzz(12); return; }
    tone('sine', 190, 140, 0.07, 0.32);
    if (p.hollow >= M.ECHO) { const d = 0.08 + 0.3 * p.ring; tone('triangle', 520, 470, d, 0.16, 0.05); tone('sine', 780, 720, d * 0.8, 0.08, 0.05); tone('triangle', 520, 470, d * 0.6, 0.06, 0.16); buzz([10, 40, 10]); }
    else if (p.hollow > 0.2) { tone('triangle', 420, 380, 0.08, 0.07, 0.04); buzz(12); }
    else buzz(12);
  }
  const scratch = (v) => { for (let i = 0; i < 4; i++) hiss(3200 + i * 300, 2600, 0.08, 0.05 + 0.12 * v, i * 0.15, 3); };
  const chomp = () => { hiss(1200, 500, 0.07, 0.22); tone('square', 160, 90, 0.05, 0.05); };
  const crunch = () => { for (let i = 0; i < 3; i++) hiss(1800, 700, 0.06, 0.2, i * 0.13); };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,14,24,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    while (box.children.length > 2) box.firstChild.remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, Math.min(150, cw / 2), Math.max(cw / 2, cw - 150))}px`; el.style.top = `${clamp(py, 110, Math.max(110, ch - 50)) + box.children.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  // 粒子（螢幕座標）：彩帶、木屑、雨
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti' || p.kind === 'chip') { p.vy += 380 * dt; p.vx *= 1 - dt * 1.2; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti' || p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'rain') { ctx.globalAlpha = 0.55 * a; ctx.strokeStyle = '#a9d4ff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 3, p.y + 12); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }

  // ---------- 玩法一：敲敲找蟲 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const isBlock = () => !!lvNow().block;
  // 畫面上的樹幹
  let BX0 = 16, BX1 = 300, BY = 300, BH = 80, A = 100;
  const wx = (x) => BX0 + x * (BX1 - BX0);
  const xw = (px) => clamp((px - BX0) / (BX1 - BX0), 0, 1);
  const topY = () => BY - BH / 2;
  const holeY = () => BY - BH * 0.22;
  function tunnelY(f, x) {
    const L0 = lvNow(), amp = (L0.curl || 1) > 1 ? f.amp * BH * 0.17 : 0;
    return BY + BH * 0.1 + amp * Math.sin((x - f.a) / Math.max(0.01, f.b - f.a) * Math.PI * 2 + f.ph);
  }
  function resetRun() {
    cg.seed = (cg.seed * 1103515245 + 12345 + Date.now()) >>> 0;
    const seed = cg.auto || cg.demo ? cg.lv * 7919 + 13 : cg.seed;
    Object.assign(cg, { s: M.start(cg.lv, seed), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, x: 0.5, hx: 0.5, tapQ: false, listenQ: false, holdBtn: false, holdCv: false, holdKey: false, rings: [], says: [], gnawV: 0, fz: 'none', result: null, flash: 0, demo: false, auto: false, openT: -9, openWhat: null });
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startRun(mode) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetRun();
    if (mode === 'auto' || mode === 'demo') { cg.s = M.start(cg.lv, cg.lv * 7919 + 13); }
    cg.auto = mode === 'auto'; cg.demo = mode === 'demo';
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetRun(); startRun(); }
  function demo() { if (cg.stage === 'play') return; resetRun(); startRun('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.holdBtn = cg.holdCv = cg.holdKey = false;
    cg.result = res; cg.openT = -9;
    if (res === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s);
      confetti(cw / 2, ch * 0.42); fanfare();
      floatText(isBlock() ? T('找到 4 個界面！', '4 interfaces found!') : T('吃飽了！', 'Full tummy!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-tapwood-stars', best); }
        unlock(['tap', 'finger', 'empty', 'night', 'block'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.4;
      floatText(res === 'fossa' ? T('🐾 被發現了！快逃！', '🐾 Spotted! Run!') : T('🌅 天亮了！', '🌅 Sunrise!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) unlock('nest');
    }
    renderPanel();
  }
  function ring(x, p) {
    const X = wx(x), Y = topY();
    cg.rings.push({ X, Y, t: 0, big: false, col: p.knot ? '#ffe6a8' : '#e9eef5', life: p.knot ? 0.3 : 0.45 });
    if (p.hollow >= M.ECHO) cg.rings.push({ X, Y, t: -0.1, big: true, col: '#7ff0ff', life: 0.5 + 0.9 * p.ring, n: p.ring > 0.7 ? 3 : 2 });
    else if (p.hollow > 0.2) cg.rings.push({ X, Y, t: -0.08, big: false, col: '#a9c7d8', life: 0.35 });
    const word = p.knot ? T('喀！', 'Tick!') : p.hollow >= M.ECHO ? T('叩～', 'Tock-ock~') : p.hollow > 0.2 ? T('叩？', 'Tock?') : T('咚', 'Tok');
    cg.says.push({ X, Y: Y - A * 0.5, t: 0, word, col: p.hollow >= M.ECHO ? '#7ff0ff' : p.knot ? '#ffe6a8' : '#e9eef5', rainy: !!p.rainy });
    if (cg.says.length > 6) cg.says.shift();
    for (let i = 0; i < 4; i++) puff(X + rnd(-4, 4), Y, rnd(-60, 60), rnd(-140, -40), 'chip', rnd(1.5, 2.5), 0.4, '#8a6238');
  }
  function onEvent(s, b) {
    const ev = s.event; if (!ev) return;
    const X = wx(s.hole ? s.hole.x : s.x);
    if (ev.startsWith('open-') || ev.startsWith('found-') || ev === 'far') { cg.openT = s.t; cg.openWhat = ev.startsWith('open-') ? ev.slice(5) : ev; }
    if (ev === 'tap') { knock(s.last); ring(s.last.x, s.last); if (s.last.rainy && !cg.auto && !cg.demo) floatText(T('🌧️ 雨好吵，聽清楚了嗎？', '🌧️ Noisy rain, did you hear right?'), cw / 2, ch * 0.2); }
    else if (ev === 'listen') { hiss(500, 300, 0.2, 0.03); }
    else if (ev === 'heard') { if (s.heard.v > 0.12) { scratch(s.heard.v); floatText(s.heard.v > 0.6 ? T('沙沙沙！好大聲', 'Scritch-scratch! Loud!') : T('沙…沙…（有一點）', 'Scritch… (faint)'), X, ch * 0.24); } else floatText(T('……好安靜', '…all quiet'), X, ch * 0.24); }
    else if (ev === 'open-solid') { chomp(); shake = 0.15; floatText(T('實心的！白咬了', 'Solid! Wasted bite'), X, ch * 0.24); }
    else if (ev === 'open-knot') { tone('square', 1500, 900, 0.1, 0.06); shake = 0.2; floatText(T('喀！好硬的樹節', 'Crack! A hard knot'), X, ch * 0.24); }
    else if (ev === 'open-empty') { chomp(); floatText(T('空的！幼蟲早就飛走了', 'Empty! The grub flew off long ago'), X, ch * 0.24); }
    else if (ev === 'open-done') { floatText(T('這條吃過了', 'Already eaten here'), X, ch * 0.24); }
    else if (ev === 'open-grub') { chomp(); ding(); cg.flash = 0.2; floatText(T('🐛 找到蟲道了！', '🐛 Tunnel found!'), X, ch * 0.24); }
    else if (ev === 'far') { chomp(); floatText(T('蟲太遠，手指搆不到！', 'Too far for the finger!'), X, ch * 0.24); }
    else if (ev.startsWith('found-')) { chomp(); ding(); cg.flash = 0.2; const k = ev.slice(6); floatText(`✔ ${L(OPEN_NAME[k])}`, X, ch * 0.24); }
    else if (ev === 'poke') { tone('sine', 300, 600, 0.12, 0.08); floatText(T('戳到了！蟲往裡面躲', 'Poked it! It wriggled deeper'), X, ch * 0.24); }
    else if (ev === 'short') { floatText(T('手指伸到底了', 'Finger at full stretch'), X, ch * 0.24); }
    else if (ev === 'early') { floatText(T('還沒碰到！', 'Not touching yet!'), X, ch * 0.24); }
    else if (ev === 'catch') { crunch(); pop(900, 0.12); cg.flash = 0.25; for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(X, holeY(), Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.7), '#fff3b0'); } floatText(T('勾到了！😋', 'Hooked! 😋'), X, ch * 0.22, true); }
    void b;
  }
  function stepRun(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    for (const r of cg.rings) r.t += dt; cg.rings = cg.rings.filter((r) => r.t < r.life);
    for (const w of cg.says) w.t += dt; cg.says = cg.says.filter((w) => w.t < 1.1);
    if (lvNow().rain && (tab === 'hunt')) for (let i = 0; i < 3; i++) puff(rnd(-20, cw + 20), rnd(-20, ch * 0.4), -40, rnd(500, 700), 'rain', 1, rnd(0.6, 1.1));
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto;
    cg.acc += dt;
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const b = cg.s;
      const inp = auto ? M.autopilot(b) : { x: cg.x, tap: cg.tapQ, listen: cg.listenQ, hold: cg.holdBtn || cg.holdCv || cg.holdKey };
      cg.tapQ = false; cg.listenQ = false;
      cg.s = M.step(b, inp, DT);
      if (auto && inp.x !== undefined) cg.x = cg.s.x;
      onEvent(cg.s, b);
      const fz = M.fossa(cg.lv, cg.s.t);
      if (fz !== cg.fz) {
        if (fz === 'warn') { hiss(700, 400, 0.6, 0.12); floatText(T('窸窸窣窣……有東西來了！', 'Rustle rustle… something’s coming!'), cw / 2, ch * 0.2); }
        else if (fz === 'watch') { tone('sawtooth', 110, 90, 0.4, 0.05); buzz(60); floatText(T('👀 不要動！', '👀 Freeze!'), cw / 2, ch * 0.2, true); }
        else if (cg.fz === 'watch') floatText(T('牠走了，繼續！', 'It left. Carry on!'), cw / 2, ch * 0.2);
        cg.fz = fz;
      }
      if (cg.s.res) { finish(cg.s.res); break; }
    }
    // 咬的時候喀喀響、木屑飛
    const s = cg.s;
    if (s.gnawP > 0.02 && s.mode === 'hunt') {
      if (Math.floor(time * 9) !== Math.floor((time - dt) * 9)) { hiss(1500, 700, 0.05, 0.12); for (let i = 0; i < 3; i++) puff(wx(s.x) + rnd(-6, 6), topY(), rnd(-120, 120), rnd(-220, -60), 'chip', rnd(2, 3.5), 0.7, i % 2 ? '#c99a62' : '#8a6238'); }
    }
    updatePlay();
  }

  // ---------- 畫「敲敲找蟲」 ----------
  function mixColor(c1, c2, k) { const a = c1.match(/\w\w/g).map((h) => parseInt(h, 16)), b = c2.match(/\w\w/g).map((h) => parseInt(h, 16)); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; }
  const fr = (v) => v - Math.floor(v);
  const STARS = Array.from({ length: 70 }, (_, i) => ({ x: fr(Math.sin(i * 12.9898) * 43758.5453), y: fr(Math.sin(i * 78.233) * 24634.6345) * 0.55, b: fr(Math.sin(i * 3.17) * 9631.7) }));
  function drawSky() {
    const k = isBlock() ? 0 : M.dawnK(cg.s), rain = lvNow().rain;
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, mixColor('0a1230', '3d5a96', k * k)); g.addColorStop(0.6, mixColor('16244a', 'e59a6b', k * k)); g.addColorStop(1, mixColor('0c1a1a', '3b3a2a', k));
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    if (isBlock()) { // 研究室：牆和桌子
      ctx.fillStyle = '#1a2233'; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#222c40'; for (let i = 0; i < 6; i++) ctx.fillRect(i * cw / 6 + 4, 0, cw / 6 - 8, ch * 0.5);
      const lamp = ctx.createRadialGradient(cw * 0.5, 0, 10, cw * 0.5, 0, ch * 0.9); lamp.addColorStop(0, 'rgba(255,120,90,.28)'); lamp.addColorStop(1, 'rgba(255,120,90,0)');
      ctx.fillStyle = lamp; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#3a2c22'; ctx.fillRect(0, BY + BH * 0.55, cw, ch);
      text(T('紅燈（夜行動物看不太到紅光）', 'Red light (night animals barely see red)'), cw / 2, ch - 14, { size: 11.5, color: '#e9a99a', weight: 700 });
      return;
    }
    if (!rain) for (const st of STARS) { ctx.globalAlpha = (1 - k) * (0.3 + 0.6 * st.b) * (0.7 + 0.3 * Math.sin(time * 2 + st.x * 40)); ctx.fillStyle = '#fff'; ctx.fillRect(st.x * cw, st.y * ch, 1.8, 1.8); }
    ctx.globalAlpha = 1;
    if (!rain) { // 月亮
      const mx = cw * 0.82, my = ch * 0.17 + k * ch * 0.2;
      ctx.globalAlpha = 1 - k * 0.7; ctx.fillStyle = '#f4f1d8'; ctx.beginPath(); ctx.arc(mx, my, 16, 0, 7); ctx.fill();
      ctx.fillStyle = mixColor('0a1230', '3d5a96', k * k); ctx.beginPath(); ctx.arc(mx + 7, my - 4, 14, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (k > 0.55) { const s = ctx.createRadialGradient(cw * 0.2, ch, 10, cw * 0.2, ch, ch * 0.9); s.addColorStop(0, `rgba(255,190,110,${(k - 0.55) * 1.3})`); s.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = s; ctx.fillRect(0, 0, cw, ch); }
    // 遠遠的樹
    ctx.fillStyle = mixColor('0d1a20', '2c3b33', k);
    for (let i = 0; i < 9; i++) { const x = (i / 8) * cw, h = ch * (0.3 + ((i * 37) % 10) / 40); ctx.beginPath(); ctx.ellipse(x, ch - h * 0.3, cw * 0.11, h * 0.55, 0, 0, 7); ctx.fill(); }
    // 森林的地面：蕨類
    ctx.fillStyle = mixColor('0b1812', '24331f', k); ctx.fillRect(0, ch - ch * 0.1, cw, ch * 0.1);
    ctx.fillStyle = mixColor('12281a', '35502c', k);
    for (let i = 0; i < 14; i++) { const x = (i + 0.5) / 14 * cw, h = ch * (0.07 + ((i * 53) % 7) / 100); ctx.beginPath(); ctx.ellipse(x, ch - ch * 0.06, cw * 0.05, h, (i % 3 - 1) * 0.3, 0, 7); ctx.fill(); }
    if (rain) { ctx.fillStyle = 'rgba(30,40,60,.35)'; ctx.fillRect(0, 0, cw, ch); }
  }
  function bark(x0, x1, y0, h, block) {
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
    if (block) { g.addColorStop(0, '#e3bf88'); g.addColorStop(0.5, '#c99c62'); g.addColorStop(1, '#8f6a3e'); }
    else { g.addColorStop(0, '#7a5a3a'); g.addColorStop(0.35, '#5c4129'); g.addColorStop(1, '#2e2014'); }
    ctx.fillStyle = g; rrect(x0, y0, x1 - x0, h, block ? 6 : h * 0.3); ctx.fill();
    ctx.strokeStyle = block ? 'rgba(120,80,40,.35)' : 'rgba(20,12,6,.45)'; ctx.lineWidth = block ? 1.2 : 2;
    for (let i = 0; i < 14; i++) { const yy = y0 + h * (0.12 + (i % 7) * 0.12), xs = x0 + ((i * 97) % 100) / 100 * (x1 - x0) * 0.8; ctx.beginPath(); ctx.moveTo(xs, yy); ctx.bezierCurveTo(xs + 40, yy - 3, xs + 80, yy + 3, xs + 120 + (i % 3) * 30, yy); ctx.stroke(); }
  }
  function drawBranch() {
    const s = cg.s, block = isBlock(), y0 = topY();
    if (!block) { // 樹幹往上連到樹
      ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.moveTo(BX1 - BH * 0.2, BY); ctx.lineTo(cw + 10, BY - BH * 1.8); ctx.lineTo(cw + 10, BY + BH * 0.2); ctx.closePath(); ctx.fill();
      // 葉子
      ctx.fillStyle = '#1f3a24'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(cw - 30 - i * 26, BY - BH * 1.6 + (i % 2) * 14, 28, 12, -0.4, 0, 7); ctx.fill(); }
    }
    bark(BX0 - (block ? 0 : 30), BX1 + (block ? 0 : 30), y0, BH, block);
    if (block) text(T('特製木塊', 'Test block'), wx(0.5), BY + BH * 0.32, { size: 12, color: 'rgba(60,40,20,.7)', outline: null, weight: 700 });
    // 樹節
    for (const k of s.knots) { const X = wx(k); ctx.fillStyle = '#3d2a18'; ctx.beginPath(); ctx.ellipse(X, BY - BH * 0.05, 9, 6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#2a1c10'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X, BY - BH * 0.05, 14, 10, 0, 0, 7); ctx.stroke(); }
    // 結束後：透視整根樹幹，看蟲道在哪裡
    const reveal = cg.stage === 'win' || cg.stage === 'fail' ? Math.min(1, cg.endT / 0.8) : 0;
    for (let i = 0; i < s.feats.length; i++) {
      const f = s.feats[i], opened = s.holes.some((h) => h.f === i) || f.got;
      const vis = Math.max(reveal, opened ? 1 : 0); if (vis <= 0) continue;
      drawInside(f, vis * (opened ? 1 : 0.75));
    }
    // 咬開的洞
    for (const h of s.holes) {
      const X = wx(h.x), Y = holeY();
      ctx.fillStyle = '#140c06'; ctx.beginPath(); ctx.ellipse(X, Y, 9, 6, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c99a62'; ctx.lineWidth = 2; ctx.stroke();
      if (h.what === 'solid' || h.what === 'knot') text('✗', X, Y - 1, { size: 13, color: '#ff9a7a', outline: '#140c06' });
      else if (h.what === 'empty') text('∅', X, Y - 1, { size: 12, color: '#cfd8e6', outline: '#140c06' });
    }
  }
  /** 木頭裡面：蟲道（或木塊實驗裡的空氣洞、果凍、泡棉、裂縫），vis 是透明度。 */
  function drawInside(f, vis) {
    const x0 = wx(f.a), x1 = wx(f.b);
    ctx.save(); ctx.globalAlpha = vis;
    if (f.kind === 'tunnel') {
      // 剖開的木頭（淺色的窗）
      ctx.fillStyle = 'rgba(201,154,98,.9)'; rrect(x0 - 12, BY - BH * 0.16, x1 - x0 + 24, BH * 0.56, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(120,80,40,.5)'; ctx.lineWidth = 1; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x0 - 8, BY - BH * 0.16 + k * BH * 0.14); ctx.lineTo(x1 + 8, BY - BH * 0.16 + k * BH * 0.14); ctx.stroke(); }
      ctx.lineCap = 'round'; ctx.strokeStyle = '#1e130a'; ctx.lineWidth = BH * 0.2;
      ctx.beginPath(); for (let k = 0; k <= 20; k++) { const x = f.a + (f.b - f.a) * k / 20, X = wx(x), Y = tunnelY(f, x); if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); } ctx.stroke();
      ctx.strokeStyle = '#4a311c'; ctx.lineWidth = BH * 0.13; ctx.stroke();
      if (f.grub && !f.got && !(cg.s.hole && cg.s.feats[cg.s.hole.f] === f)) grub(wx(f.gx), tunnelY(f, f.gx), BH * 0.13, time * 3);
    } else {
      const yA = BY - BH * 0.12, hh = BH * 0.42;
      if (f.kind === 'crack') { ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, yA + hh * 0.5); for (let k = 1; k <= 6; k++) ctx.lineTo(lerp(x0, x1, k / 6), yA + hh * 0.5 + (k % 2 ? -4 : 4)); ctx.stroke(); }
      else {
        ctx.fillStyle = f.kind === 'air' ? '#1e130a' : f.kind === 'gel' ? 'rgba(255,170,60,.85)' : '#e9dca0';
        rrect(x0, yA, x1 - x0, hh, 8); ctx.fill();
        if (f.kind === 'foam') { ctx.fillStyle = 'rgba(160,140,80,.6)'; for (let k = 0; k < 18; k++) { ctx.beginPath(); ctx.arc(lerp(x0 + 4, x1 - 4, ((k * 0.618) % 1)), yA + 4 + ((k * 0.37) % 1) * (hh - 8), 2, 0, 7); ctx.fill(); } }
        if (f.kind === 'gel') { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(x0 + (x1 - x0) * 0.3, yA + hh * 0.3, (x1 - x0) * 0.15, hh * 0.12, -0.3, 0, 7); ctx.fill(); }
      }
      if (f.got || cg.stage !== 'play') text(L(OPEN_NAME[f.kind]), (x0 + x1) / 2, BY + BH * 0.42, { size: narrow ? 10.5 : 12, color: '#fff3c4' });
    }
    ctx.restore();
  }
  function grub(X, Y, r, wig, glow = 0) {
    ctx.save(); ctx.translate(X, Y);
    if (glow > 0) { ctx.shadowColor = '#ffe066'; ctx.shadowBlur = 18 * glow; }
    for (let i = 4; i >= 0; i--) { const xx = (i - 2) * r * 0.62, yy = Math.sin(wig + i * 0.9) * r * 0.18; ctx.fillStyle = glow > 0 ? '#fff1a8' : i === 0 ? '#e8c88a' : '#f6e6c0'; ctx.beginPath(); ctx.ellipse(xx, yy, r * 0.5, r * 0.45, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#7a4a1a'; ctx.beginPath(); ctx.arc(-2 * r * 0.62 - r * 0.25, Math.sin(wig) * r * 0.18, r * 0.22, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** 洞口到幼蟲：中指沿著蟲道伸進去。d = 從洞口算的距離（跟模型一樣的單位）。 */
  function alongTunnel(h, d) {
    const f = cg.s.feats[h.f], X = wx(h.x), y0 = holeY(), y1 = tunnelY(f, h.x);
    if (d <= 0.03) return [X, lerp(y0, y1, Math.max(0, d) / 0.03)];
    const dir = Math.sign(f.gx - h.x) || 1, x = h.x + dir * (d - 0.03) / (lvNow().curl || 1);
    return [wx(x), tunnelY(f, clamp(x, f.a - 0.04, f.b + 0.04))];
  }
  function drawHole() {
    const s = cg.s, h = s.hole; if (!h) return;
    const f = s.feats[h.f], L0 = lvNow(), g = M.grubAt(s), [gx, gy] = alongTunnel(h, g);
    // 中指：從洞口沿著蟲道
    const n = 16, tip = h.tip, pts = [];
    for (let i = 0; i <= n; i++) pts.push(alongTunnel(h, tip * i / n));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#2b2420'; ctx.lineWidth = Math.max(3, BH * 0.06); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.strokeStyle = '#6d5f55'; ctx.lineWidth = Math.max(1.5, BH * 0.025); ctx.stroke();
    const near = Math.abs(tip - g) <= L0.win && tip > 0;
    if (s.mode === 'hole') {
      grub(gx, gy, BH * 0.13, time * 5, near ? 1 : 0);
      // 指尖要碰到的範圍：金色的圈
      const [ax, ay] = alongTunnel(h, g - L0.win), [bx, by] = alongTunnel(h, g + L0.win);
      ctx.strokeStyle = near ? '#ffe066' : 'rgba(255,224,102,.55)'; ctx.lineWidth = near ? 4 : 2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.ellipse((ax + bx) / 2, (ay + by) / 2, Math.max(10, Math.abs(bx - ax) / 2 + 6), BH * 0.16, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (near) text(T('放開！', 'Let go!'), gx, gy - BH * 0.3, { size: 16, color: '#ffe066' });
    } else if (s.mode === 'eat') { // 勾出來，往上拉
      const k = 1 - Math.max(0, s.eatT) / M.EAT;
      grub(lerp(gx, wx(h.x), Math.min(1, k * 1.6)), lerp(gy, topY() - A * 0.45, Math.min(1, k * 1.4)), BH * 0.13, time * 9);
    }
    const [tx, ty] = pts[pts.length - 1]; ctx.fillStyle = '#d9c3a6'; ctx.beginPath(); ctx.arc(tx, ty, Math.max(2.5, BH * 0.03), 0, 7); ctx.fill();
  }
  /** 指猴（側面）：bodyX 身體在樹幹上的位置，handX 中指敲的位置。face 1 = 朝右。 */
  function ayeaye(bodyX, baseY, handX, size, { face = 1, gnaw = 0, listen = 0, tapK = 0, mode = 'hunt', flee = 0, ears = 0, part = 'all' } = {}) {
    const S = size;
    ctx.save(); ctx.translate(bodyX, baseY - flee * ch * 0.6); ctx.scale(face, 1);
    const hx = (handX - bodyX) * face;   // 手在身體的哪一邊（往臉的方向是正）
    if (part !== 'body') { // 尾巴：又長又蓬
    ctx.strokeStyle = '#2f2a26'; ctx.lineCap = 'round'; ctx.lineWidth = S * 0.2;
    ctx.beginPath(); ctx.moveTo(-S * 0.4, -S * 0.25); ctx.bezierCurveTo(-S * 0.85, -S * 0.15, -S * 0.7, S * 0.35 + flee * S, -S * 0.55, S * 0.6); ctx.stroke();
    ctx.strokeStyle = '#4a433d'; ctx.lineWidth = S * 0.1; ctx.stroke();
    ctx.strokeStyle = 'rgba(150,140,128,.5)'; ctx.lineWidth = S * 0.035; ctx.stroke();
    }
    if (part === 'tail') { ctx.restore(); return; }
    // 後腳抓著樹
    ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.ellipse(-S * 0.2, -S * 0.04, S * 0.16, S * 0.07, 0, 0, 7); ctx.fill();
    // 身體（蓬蓬的毛）
    const g = ctx.createRadialGradient(-S * 0.1, -S * 0.45, 2, 0, -S * 0.3, S * 0.6); g.addColorStop(0, '#5a524b'); g.addColorStop(1, '#2a2521');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-S * 0.05, -S * 0.32, S * 0.42, S * 0.3, -0.15, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(160,150,138,.22)'; ctx.beginPath(); ctx.ellipse(-S * 0.1, -S * 0.45, S * 0.28, S * 0.12, -0.2, 0, 7); ctx.fill();
    // 手臂和中指
    const sh = [S * 0.22, -S * 0.36], wrist = [clamp(hx, -S * 0.1, S * 1.6) * 0.8, -S * 0.08 - tapK * S * 0.1];
    if (mode === 'hunt' && !flee) {
      ctx.strokeStyle = '#2f2925'; ctx.lineWidth = S * 0.08; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.quadraticCurveTo((sh[0] + wrist[0]) / 2 + S * 0.08, sh[1] - S * 0.08, wrist[0], wrist[1]); ctx.stroke();
      // 細細長長的中指（敲的時候抬起來再敲下去）
      const tipY = -tapK * S * 0.18;
      ctx.strokeStyle = '#8f8072'; ctx.lineWidth = Math.max(2.5, S * 0.03); ctx.beginPath(); ctx.moveTo(wrist[0], wrist[1]); ctx.quadraticCurveTo(wrist[0] + (hx - wrist[0]) * 0.5, wrist[1] - S * 0.12 - tapK * S * 0.06, hx, tipY); ctx.stroke();
      ctx.fillStyle = '#d9c3a6'; ctx.beginPath(); ctx.arc(hx, tipY, Math.max(2.5, S * 0.025), 0, 7); ctx.fill();
      ctx.lineWidth = Math.max(2.5, S * 0.035); ctx.beginPath(); ctx.moveTo(wrist[0] - S * 0.02, wrist[1]); ctx.lineTo(wrist[0] + S * 0.06, wrist[1] + S * 0.04); ctx.stroke();
    } else if (!flee) {
      ctx.strokeStyle = '#2f2925'; ctx.lineWidth = S * 0.08; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(hx, -S * 0.02); ctx.stroke();
    }
    // 頭：咬的時候低下來
    const hxh = lerp(S * 0.38, clamp(hx, S * 0.15, S * 1.4) - S * 0.05, gnaw), hyh = lerp(-S * 0.62, -S * 0.2, gnaw) + Math.sin(time * 30) * gnaw * 2;
    ctx.save(); ctx.translate(hxh, hyh); ctx.rotate(gnaw * 0.7);
    // 耳朵：好大，像蝙蝠
    const earTilt = listen * 0.5 + Math.sin(time * 3) * 0.05 + ears * Math.sin(time * 18) * 0.2;
    for (const [ex, ey, rot] of [[-S * 0.06, -S * 0.2, -0.5 + earTilt], [S * 0.08, -S * 0.22, 0.15 + earTilt]]) {
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(rot);
      ctx.fillStyle = '#1d1816'; ctx.beginPath(); ctx.ellipse(0, -S * 0.12, S * 0.12, S * 0.2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = listen ? '#8a5a6a' : '#4b3a3a'; ctx.beginPath(); ctx.ellipse(0, -S * 0.11, S * 0.075, S * 0.15, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#9b8e7e'; ctx.beginPath(); ctx.ellipse(0, 0, S * 0.18, S * 0.15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9bca8'; ctx.beginPath(); ctx.ellipse(S * 0.1, S * 0.03, S * 0.1, S * 0.08, 0, 0, 7); ctx.fill();
    // 大眼睛
    ctx.fillStyle = '#ffcf4a'; ctx.beginPath(); ctx.arc(S * 0.06, -S * 0.03, S * 0.065, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1208'; ctx.beginPath(); ctx.arc(S * 0.075, -S * 0.03, S * 0.035, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(S * 0.085, -S * 0.045, S * 0.012, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8a0a8'; ctx.beginPath(); ctx.arc(S * 0.19, S * 0.02, S * 0.025, 0, 7); ctx.fill();
    // 門牙（咬的時候看得到）
    if (gnaw > 0.2 || mode === 'eat') { ctx.fillStyle = '#ffae3d'; ctx.fillRect(S * 0.15, S * 0.07, S * 0.03, S * 0.07); ctx.fillRect(S * 0.12, S * 0.07, S * 0.03, S * 0.065); }
    if (mode === 'eat') text('😋', S * 0.32, -S * 0.15, { size: S * 0.2, outline: null });
    ctx.restore();
    ctx.restore();
  }
  function drawFossa() {
    const fz = M.fossa(cg.lv, cg.s.t); if (fz === 'none' || cg.stage !== 'play') return;
    const k = M.FOSSA, t = (cg.s.t - k.first) % k.every, gy = ch - 12, fx = cw * (cg.s.x > 0.5 ? 0.18 : 0.78);
    // 草叢
    ctx.fillStyle = '#183222'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(fx + i * 26, gy - 8 + Math.sin(time * 14 + i) * (fz === 'warn' ? 3 : 0), 30, 22, 0, 0, 7); ctx.fill(); }
    const show = fz === 'watch' ? Math.min(1, (t - k.warn) / 0.4) : 0, S = A * 0.8;
    if (show > 0) { // 馬島獴：細長的身體、圓耳朵、長尾巴
      ctx.save(); ctx.translate(fx, gy - 20 - show * S * 0.25);
      ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(0, 0, S * 0.45, S * 0.16, -0.25, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = S * 0.09; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-S * 0.4, S * 0.05); ctx.quadraticCurveTo(-S * 0.8, S * 0.1, -S * 0.9, -S * 0.2); ctx.stroke();
      ctx.fillStyle = '#9b6a40'; ctx.beginPath(); ctx.ellipse(S * 0.42, -S * 0.2, S * 0.17, S * 0.13, -0.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(S * 0.36, -S * 0.33, S * 0.06, 0, 7); ctx.arc(S * 0.5, -S * 0.34, S * 0.06, 0, 7); ctx.fill();
      ctx.restore();
    }
    // 亮亮的眼睛
    const ey = gy - 22 - show * S * 0.45, ex = fx + show * S * 0.42;
    ctx.fillStyle = '#d8ff6a'; ctx.shadowColor = '#d8ff6a'; ctx.shadowBlur = 12;
    for (const dx of [-6, 6]) { ctx.beginPath(); ctx.ellipse(ex + dx, ey, 4, 2.6 + (Math.sin(time * 4) > 0.95 ? -2 : 0), 0, 0, 7); ctx.fill(); }
    ctx.shadowBlur = 0;
    if (fz === 'watch') text('👀', ex, ey - 26, { size: 20, outline: null });
  }
  function drawRings() {
    for (const r of cg.rings) {
      if (r.t < 0) continue;
      const k = r.t / r.life, a = 1 - k;
      ctx.strokeStyle = r.col; ctx.globalAlpha = a;
      if (r.big) { // 回音：好幾圈
        ctx.lineWidth = 3;
        for (let i = 0; i < (r.n || 2); i++) { const rr = (A * 0.25 + A * 0.9 * k) * (1 - i * 0.22); if (rr > 4) { ctx.beginPath(); ctx.arc(r.X, r.Y, rr, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); } }
        // 往木頭裡面傳下去的波
        ctx.globalAlpha = a * 0.7; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.X, r.Y + BH * 0.25, BH * 0.15 + BH * 0.3 * k, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else { ctx.lineWidth = 2.5; const rr = A * 0.12 + A * 0.35 * k; ctx.beginPath(); ctx.arc(r.X, r.Y, rr, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
    for (const w of cg.says) { const a = 1 - w.t / 1.1; ctx.globalAlpha = a; text(w.word + (w.rainy ? '?' : ''), w.X, w.Y - w.t * 24, { size: narrow ? 15 : 18, color: w.col }); }
    ctx.globalAlpha = 1;
  }
  function drawHud() {
    const s = cg.s, L0 = lvNow(), pad = 10, w = cw - pad * 2 - 54, k = isBlock() ? s.t / L0.dawn : M.dawnK(s);
    // 第一行：天亮計時（木塊實驗是實驗時間）
    ctx.fillStyle = 'rgba(8,14,26,.72)'; rrect(pad, pad, w, 26, 13); ctx.fill();
    ctx.fillStyle = '#1b2540'; rrect(pad + 4, pad + 4, w - 8, 18, 9); ctx.fill();
    const gg = ctx.createLinearGradient(pad, 0, pad + w, 0); gg.addColorStop(0, '#3a4f8a'); gg.addColorStop(0.7, '#d98a5a'); gg.addColorStop(1, '#ffd56a');
    ctx.fillStyle = gg; rrect(pad + 4, pad + 4, Math.max(18, (w - 8) * clamp(k, 0, 1)), 18, 9); ctx.fill();
    text(isBlock() ? '⏱' : '🌙', pad + 14, pad + 13, { size: 13, outline: null }); text(isBlock() ? '🔔' : '🌅', pad + w - 14, pad + 13, { size: 13, outline: null });
    text(`${Math.max(0, Math.ceil(L0.dawn - s.t))}${T(' 秒', 's')}`, pad + w / 2, pad + 13, { size: 12.5, color: '#fff' });
    // 第二行：抓到幾隻、狀態
    const y2 = pad + 58, sz = narrow ? 12.5 : 14;
    const leftTxt = isBlock() ? `🔍 ${s.caught} / ${L0.need}` : `🐛 ${s.caught} / ${L0.need}`;
    ctx.font = `800 ${sz}px ${FONT}`; const lw = ctx.measureText(leftTxt).width + 22;
    ctx.fillStyle = 'rgba(8,14,26,.72)'; rrect(pad, y2 - 13, lw, 26, 13); ctx.fill();
    text(leftTxt, pad + 11, y2, { size: sz, align: 'left', color: '#ffe9a8' });
    const fz = M.fossa(cg.lv, s.t);
    let st = '', bad = false;
    if (fz === 'watch') { st = T('👀 馬島獴在看！不要動', '👀 Fossa watching! Freeze'); bad = true; }
    else if (fz === 'warn') { st = T('🌿 有聲音……', '🌿 A rustle…'); bad = true; }
    else if (s.mode === 'hole') st = T('☝️ 按住伸中指', '☝️ Hold: finger in');
    else if (s.listenT > 0) st = T('👂 安靜聽……', '👂 Listening…');
    else if (s.gnawP > 0.02) st = `🦷 ${Math.round(s.gnawP * 100)}%`;
    else if (L0.rain) st = T('🌧️ 下雨，回音會聽錯', '🌧️ Rain: echoes may fool you');
    if (st) {
      ctx.font = `800 ${sz}px ${FONT}`; let tw = ctx.measureText(st).width + 20; const maxW = cw - pad * 2 - lw - 8;
      let y = y2; if (tw > maxW) y = y2 + 30; tw = Math.min(tw, cw - pad * 2);
      const x2 = cw - pad - tw;
      ctx.fillStyle = bad ? 'rgba(110,30,30,.85)' : 'rgba(8,14,26,.72)'; rrect(x2, y - 13, tw, 26, 13); ctx.fill();
      text(st, x2 + 10, y, { size: sz, align: 'left' });
    }
  }
  /** 畫面上的操作提示：第一關一開始、找到回音後、伸手指的時候。 */
  function drawTips() {
    const s = cg.s; if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    const pulse = 0.65 + 0.35 * Math.sin(time * 6), sz = narrow ? 14 : 16;
    ctx.globalAlpha = pulse;
    if (s.mode === 'hunt' && s.taps === 0) {
      ctx.strokeStyle = '#ffb45c'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(BX0 + 6, topY() - 6); ctx.lineTo(BX1 - 6, topY() - 6); ctx.stroke(); ctx.setLineDash([]);
      text(T('👆 點樹幹＝敲一下', '👆 Tap the branch to knock'), cw / 2, BY + BH * 0.85, { size: sz, color: '#ffb45c' });
    } else if (s.mode === 'hunt' && s.last && s.last.hollow >= M.ECHO && s.holes.length === 0 && cg.lv <= 1 && s.gnawP < 0.05) {
      text(T('有回音！按住咬開 🦷', 'Echo! Hold to gnaw 🦷'), wx(s.last.x), BY + BH * 0.85, { size: sz, color: '#7ff0ff' });
    } else if (s.mode === 'hole' && s.hole.tip === 0 && cg.lv <= 1) {
      text(T('按住伸中指，碰到蟲就放開 ☝️', 'Hold to slide the finger in, let go at the grub ☝️'), cw / 2, BY + BH * 0.95, { size: narrow ? 12.5 : 15, color: '#ffe066' });
    }
    ctx.globalAlpha = 1;
  }
  function drawRun() {
    screen();
    const block = isBlock();
    A = clamp(Math.min(cw * 0.22, ch * 0.27), 60, 130);
    BH = clamp(ch * 0.21, 56, 116); BY = ch * 0.63; BX0 = 16; BX1 = cw - 16;
    const j = shake > 0 && !reduce ? 7 * Math.min(1, shake * 3) : 0;
    ctx.save(); if (j) ctx.translate(rnd(-j, j), rnd(-j, j));
    drawSky();
    const s = cg.s;
    // 指猴：手慢慢跟到要敲的位置（尾巴先畫，垂在樹幹後面）
    const target = s.hole ? s.hole.x : s.x; cg.hx += (target - cg.hx) * Math.min(1, 0.016 * 14);
    const handX = wx(cg.hx), face = handX < cw * 0.36 ? -1 : 1, bodyX = clamp(handX - face * A * 0.75, A * 0.5, cw - A * 0.5);
    const fleeT = cg.stage === 'fail' && cg.result === 'fossa' ? Math.min(1, cg.endT / 1.2) : 0;
    ayeaye(bodyX, topY() + 2, handX, A, { face, flee: fleeT, part: 'tail' });
    drawBranch();
    cg.gnawV += ((s.gnawP > 0.02 && s.mode === 'hunt') || (s.mode === 'hole' && s.hole && s.hole.tip > 0) ? 1 : 0 - cg.gnawV) * 0.2;
    const sinceTap = s.last ? s.t - s.last.t : 9, tapK = sinceTap < 0.18 ? Math.sin(sinceTap / 0.18 * Math.PI) : 0;
    const flee = cg.stage === 'fail' && cg.result === 'fossa' ? Math.min(1, cg.endT / 1.2) : 0;
    const sleepy = cg.stage === 'fail' && cg.result === 'dawn';
    drawFossa();
    drawHole();
    ayeaye(bodyX, topY() + 2, handX, A, { face, gnaw: s.mode === 'hunt' ? clamp(s.gnawP * 3, 0, 1) * (s.gnawP > 0.02 ? 1 : 0) : 0, listen: s.listenT > 0 ? 1 : 0, tapK, mode: s.mode === 'eat' ? 'eat' : s.mode === 'hole' ? 'hole' : 'hunt', flee, ears: M.fossa(cg.lv, s.t) === 'warn' ? 1 : 0, part: 'body' });
    if (sleepy) text('💤', bodyX, topY() - A * 1.05 + Math.sin(time * 2) * 4, { size: 26, outline: null });
    if (flee > 0) text(T('嚇！', 'Eek!'), bodyX, Math.max(70, topY() - A * 0.9 - flee * ch * 0.6), { size: 20, color: '#ffe066' });
    // 安靜聽：沙沙的波浪
    if (s.listenT > 0 || (s.heard && s.t - s.heard.t < 1.2)) {
      const v = s.listenT > 0 ? M.listenAt(s, s.x) * (1 - s.listenT / M.LISTEN) : s.heard.v * (1 - (s.t - s.heard.t) / 1.2), X = wx(s.listenT > 0 ? s.x : s.heard.x);
      if (v > 0.12) { ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.globalAlpha = v; ctx.beginPath(); for (let k = 0; k <= 12; k++) { const xx = X - 18 + k * 3, yy = BY + BH * 0.05 + i * 7 + Math.sin(time * 30 + k + i) * 3; if (k) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.globalAlpha = 1; }
      text('👂', X, topY() - 14, { size: 18, outline: null });
    }
    // 咬的進度
    if (s.mode === 'hunt' && s.gnawP > 0.02) { const X = wx(s.x), Y = topY() - 8; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(X, Y - 22, 13, 0, 7); ctx.stroke(); ctx.strokeStyle = '#ffae3d'; ctx.beginPath(); ctx.arc(X, Y - 22, 13, -Math.PI / 2, -Math.PI / 2 + s.gnawP * Math.PI * 2); ctx.stroke(); }
    drawRings();
    ctx.restore();
    if (block === false && lvNow().rain) { /* 雨在粒子裡 */ }
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,250,220,${cg.flash * 1.6})`; ctx.fillRect(0, 0, cw, ch); }
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,26,.55)'; ctx.fillRect(0, 0, cw, ch);
      text(`${LEVEL_TEXT[lvNow().id].ico} ${cg.lv + 1}. ${L(LEVEL_TEXT[lvNow().id].name)}`, cw / 2, ch * 0.32, { size: narrow ? 20 : 26 });
      text(T('👆 點一下開始', '👆 Tap to start'), cw / 2, ch * 0.32 + 40, { size: narrow ? 16 : 19, color: '#ffd56a' });
    } else { drawHud(); drawTips(); }
    drawParts();
  }

  // ---------- 玩法二：研究站 ----------
  const VIEW = { w: 1000, h: 640 };
  let vs = 1, vx = 0, vy = 0;
  function fitView() { vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const toView = (px, py) => [(px - vx) / vs, (py - vy) / vs];
  function vtext(str, x, y, o = {}) {
    const size = (o.size || 14) * clamp(vs, 0.62, 1.2); screen();
    ctx.font = `${o.weight || 800} ${size}px ${FONT}`; const half = ctx.measureText(str).width / 2 + 6;
    text(str, clamp(vx + x * vs, half, Math.max(half, cw - half)), vy + y * vs, { ...o, size }); view();
  }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; rs.forage = false; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-tapwood-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function mosaicAnswer(i) {
    const q = MOSAIC[rs.mq]; if (!q) return;
    if (i === q.ans) { ding(); rs.mWrong = -1; rs.mq++; floatText(`${q.opts[i][0]} ✔`, cw / 2, ch * 0.3); if (rs.mq >= MOSAIC.length) setTimeout(() => labCard('mosaic'), 500); }
    else { rs.mWrong = i; tone('square', 220, 160, 0.2, 0.05); }
    renderPanel();
  }
  function warmAnswer(i) { if (rs.warmQ === 0) return; rs.warmQ = i; if (i === 0) setTimeout(() => labCard('warm'), 300); else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
  function thumbTap(x, y) {
    if (rs.thumbFound) return;
    const hit = M.handHit(x, y); rs.thumbTry = hit;
    if (hit === 5) { rs.thumbFound = true; ding(); confetti(vx + 418 * vs, vy + 538 * vs); floatText(T('找到第六根手指！', 'Sixth finger found!'), cw / 2, ch * 0.25, true); }
    else if (hit >= 0) pop(500, 0.08); else tone('sine', 200, 150, 0.1, 0.05);
    renderPanel();
  }
  function thumbAnswer(i) { if (rs.thumbQ === 0) return; rs.thumbQ = i; if (i === 0) setTimeout(() => labCard('thumb'), 300); else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
  function fadyAnswer(i, v) {
    if (rs.fady[i] === M.FADY[i]) return;
    rs.fady[i] = v;
    if (v === M.FADY[i]) { ding(); if (rs.fady.every((a, k) => a === M.FADY[k])) setTimeout(() => labCard('fady'), 400); } else tone('square', 220, 160, 0.2, 0.05);
    renderPanel();
  }
  function labBg(c1 = '#13202f', c2 = '#0a1119') { view(); const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
  function drawMosaic() {
    labBg('#101a33', '#0a0f1e');
    ctx.fillStyle = '#4a3423'; rrect(120, 428, 760, 50, 25); ctx.fill();
    ayeaye(470, 430, 700, 300, { face: 1, listen: 0.4 });
    view();
    const spots = [[572, 140, '1', 0], [632, 276, '2', 1], [700, 410, '3', 2]];
    for (const [x, y, n, i] of spots) {
      const done = rs.mq > i, now = rs.mq === i;
      ctx.strokeStyle = done ? '#5be28a' : now ? '#ffd56a' : 'rgba(255,255,255,.35)'; ctx.lineWidth = now ? 5 : 3;
      ctx.beginPath(); ctx.arc(x, y, now ? 34 + Math.sin(time * 5) * 4 : 30, 0, 7); ctx.stroke();
      vtext(done ? MOSAIC[i].opts[MOSAIC[i].ans][0] : n, x + (done ? 62 : 0), y + (done ? -20 : 0), { size: done ? 40 : 22, outline: done ? null : undefined, color: now ? '#ffd56a' : '#fff' });
    }
    if (rs.mq >= MOSAIC.length) vtext(T('蝙蝠耳朵＋老鼠門牙＋啄木鳥的工作＝指猴！', 'Bat ears + rodent teeth + woodpecker job = aye-aye!'), 500, 590, { size: 22, color: '#ffd56a' });
  }
  /** 熱感相機的顏色：24°C 藍 → 34°C 白黃。 */
  function heat(tc) { const k = clamp((tc - 24) / 10, 0, 1); const stops = [[20, 30, 120], [40, 120, 220], [60, 200, 120], [250, 210, 60], [255, 120, 40], [255, 245, 220]]; const p = k * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(p)), f = p - i; return `rgb(${stops[i].map((v, j) => Math.round(lerp(v, stops[i + 1][j], f))).join(',')})`; }
  function handShape(colFn, w = 1) {
    const [px, py, pr] = M.HAND.palm;
    ctx.fillStyle = colFn(-1); ctx.beginPath(); ctx.ellipse(px, py, pr * 1.05, pr * 0.9, 0, 0, 7); ctx.fill();
    ctx.fillRect(px - 60, py + 50, 120, 120);
    M.HAND.digits.forEach(([ax, ay, bx, by], i) => { ctx.strokeStyle = colFn(i); ctx.lineCap = 'round'; ctx.lineWidth = (i === 2 ? 11 : 24) * w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); });
  }
  function drawWarm() {
    labBg('#05060d', '#05060d');
    const tm = rs.temp, other = M.THERM.other;
    // 熱感相機畫面
    ctx.save(); ctx.translate(0, 0);
    if (rs.forage) { // 下面的木頭
      ctx.fillStyle = heat(22.5); ctx.fillRect(150, 560, 700, 50);
    }
    const bob = rs.forage ? Math.abs(Math.sin(time * 18)) * 10 : 0;
    handShape((i) => (i === 2 ? heat(tm) : heat(other)));
    if (rs.forage) { ctx.strokeStyle = heat(tm); ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(560, 95); ctx.lineTo(560, 95 - bob); ctx.stroke(); }
    ctx.restore();
    // 色條
    for (let i = 0; i < 100; i++) { ctx.fillStyle = heat(24 + i / 10); ctx.fillRect(900, 520 - i * 4, 34, 4); }
    vtext('34°C', 917, 100, { size: 14 }); vtext('24°C', 917, 540, { size: 14 });
    const y = 520 - (tm - 24) * 40; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(894, y); ctx.lineTo(880, y - 8); ctx.lineTo(880, y + 8); ctx.fill();
    const d = tm - M.THERM.rest;
    vtext(`${T('中指', 'Middle finger')} ${d >= 0.05 ? '+' : ''}${d.toFixed(1)}°C`, 250, 80, { size: 26, color: heat(tm) });
    vtext(T('📷 熱感相機（顏色＝溫度）', '📷 Thermal camera (colour = temperature)'), 250, 40, { size: 17, color: '#cfe3f1' });
    if (rs.forage) vtext(T('叩叩叩……', 'Tap tap tap…'), 700, 590, { size: 22, color: '#ffd56a' });
  }
  function drawThumb() {
    labBg('#0a1a2c', '#06101c');
    ctx.globalAlpha = 0.35; handShape(() => '#5d86b0'); ctx.globalAlpha = 1;
    // 骨頭
    ctx.strokeStyle = '#e9f2ff'; ctx.lineCap = 'round';
    M.HAND.digits.forEach(([ax, ay, bx, by], i) => {
      ctx.lineWidth = i === 2 ? 5 : 9;
      for (let k = 0; k < 3; k++) { const a = k / 3, b = (k + 1) / 3 - 0.03; ctx.beginPath(); ctx.moveTo(lerp(ax, bx, a), lerp(ay, by, a)); ctx.lineTo(lerp(ax, bx, b), lerp(ay, by, b)); ctx.stroke(); }
      if (rs.thumbTry === i) vtext(L(DIGIT_NAME[i]).replace(/^the /, ''), bx, by - 32, { size: 18, color: '#ffd56a' });
    });
    for (let k = 0; k < 5; k++) { ctx.fillStyle = 'rgba(233,242,255,.8)'; ctx.beginPath(); ctx.ellipse(500 + k * 22, 560, 12, 18, 0, 0, 7); ctx.fill(); }
    const [px, py] = M.HAND.pseudo;
    if (rs.thumbFound) {
      ctx.shadowColor = '#ffd56a'; ctx.shadowBlur = 24 + Math.sin(time * 5) * 8; ctx.fillStyle = '#ffd56a';
      ctx.beginPath(); ctx.ellipse(px, py, 14, 22, 0.6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - 10, py + 10); ctx.lineTo(px - 40, py + 40); ctx.stroke();
      vtext(T('偽拇指（第六根手指）', 'Pseudothumb (sixth finger)'), px - 60, py + 64, { size: 20, color: '#ffd56a' });
    } else { ctx.fillStyle = 'rgba(233,242,255,.28)'; ctx.beginPath(); ctx.ellipse(px, py, 10, 16, 0.6, 0, 7); ctx.fill(); }
    vtext(T('🩻 指猴手的 X 光', '🩻 X-ray of an aye-aye hand'), 220, 50, { size: 20, color: '#cfe3f1' });
  }
  function drawFady() {
    labBg('#0b1430', '#081020');
    for (const st of STARS) { ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * st.b})`; ctx.fillRect(st.x * 1000, st.y * 640, 2, 2); }
    ctx.fillStyle = '#1b3a26'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(i * 140, 600, 120, 120, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#4a3423'; rrect(180, 430, 640, 44, 22); ctx.fill();
    const ok = rs.fady.filter((a, k) => a === M.FADY[k]).length;
    ayeaye(470, 432, 640, 240, { face: 1, listen: 0 });
    view();
    if (ok === 4) { vtext('🛡️', 760, 200, { size: 60, outline: null }); vtext(T('指猴不是壞預兆，是森林裡的好鄰居', 'Not a bad omen, just a forest neighbour'), 500, 560, { size: 22, color: '#9fe3b4' }); }
    else vtext(`${ok} / 4`, 500, 80, { size: 26, color: '#ffd56a' });
  }

  // ---------- 面板 ----------
  function playTalk() {
    const s = cg.s, L0 = lvNow(), id = L0.id;
    if (cg.stage === 'ready') return L(READY[id]);
    if (cg.stage === 'win') return cg.demo ? T('隊長示範完成！看到了嗎？<b>一路敲過去</b>，有回音就停下來；有沙沙聲再咬，最後伸中指把幼蟲勾出來。換你！', 'Demo done! Did you see? <b>Tap along the branch</b> and stop at an echo; gnaw when you hear scratching, then hook the grub with the middle finger. Your turn!') : L(CLEAR[id]);
    if (cg.stage === 'fail') { const fix = cg.result === 'fossa' ? FIX.fossa : L0.block ? FIX.dawnBlock : L0.listen ? FIX.dawnListen : FIX.dawn; return `${L(FAIL[cg.result])}<br>${L(fix)}`; }
    const fz = M.fossa(cg.lv, s.t);
    if (fz === 'watch') return T('<b>嘘！</b>馬島獴在看。不要敲、也不要咬，可以安靜聽。', '<b>Shh!</b> The fossa is watching. No tapping and no gnawing; listening is fine.');
    if (fz === 'warn') return T('窸窸窣窣……草叢裡有東西！<b>準備停手</b>。', 'Rustle rustle… something in the bushes! <b>Get ready to freeze</b>.');
    if (s.mode === 'eat') return T('<b>勾到了！</b>好吃的甲蟲幼蟲，蛋白質滿滿。', '<b>Hooked!</b> A tasty beetle grub, full of protein.');
    if (s.mode === 'hole') return T('看到蟲了！<b>按住</b>讓中指伸進去，指尖碰到幼蟲、<b>它亮起來</b>就放開！伸太遠會把蟲戳到更裡面。', 'There is the grub! <b>Hold</b> to slide the finger in and let go when the fingertip touches it and <b>it lights up</b>. Go too far and you push it deeper.');
    // 最近發生的事：敲、聽、咬開、搆不到，挑最新的那一件來說
    const tTap = s.last ? s.last.t : -9, tHeard = s.heard ? s.heard.t : -9, tOpen = cg.openT ?? -9, newest = Math.max(tTap, tHeard, tOpen);
    if (s.t - newest < 3.5) {
      if (newest === tOpen && cg.openWhat) {
        const w = cg.openWhat;
        if (w === 'far') return T('蟲在蟲道的另一頭，<b>手指搆不到</b>！在<b>沙沙聲最大</b>的地方再咬一個洞。', 'The grub is at the other end of the tunnel, <b>out of reach</b>! Gnaw another hole where the <b>scratching is loudest</b>.');
        if (w === 'solid') return T('白咬了，是<b>實心</b>的！先敲到回音再咬。', 'Wasted bite: <b>solid</b> wood! Find an echo before gnawing.');
        if (w === 'knot') return T('喀！咬到很硬的<b>樹節</b>，又慢又白咬。樹節敲起來是「喀」。', 'Crack! A hard <b>knot</b>: slow and wasted. Knots go “tick” when you tap them.');
        if (w === 'empty') return T('<b>空的蟲道！</b>幼蟲早就變成甲蟲飛走了。下次先 👂 安靜聽。', '<b>An empty tunnel!</b> The grub became a beetle and flew off. Press 👂 Listen first next time.');
        if (w.startsWith('found-')) return T(`<b>${L(OPEN_NAME[w.slice(6)])}！</b>${w === 'found-air' ? '真的空氣洞，' : ''}木頭裡有不一樣的東西，就有第二圈回音。繼續找！`, `<b>${L(OPEN_NAME[w.slice(6)])}!</b> Anything different inside the wood gives a second echo. Keep going!`);
      }
      if (newest === tHeard) return s.heard.v > 0.12 ? T(`<b>沙沙沙！</b>裡面有幼蟲在啃木頭${s.heard.v > 0.6 ? '，就在這附近，咬開吧' : '，再往旁邊一點聽聽'}。`, `<b>Scritch-scratch!</b> A grub is chewing inside${s.heard.v > 0.6 ? ', right around here. Gnaw!' : '. Move a little and listen again'}.`) : T('好安靜……這裡沒有蟲聲。蟲道可能是<b>空的</b>，換一條找找。', 'All quiet… no grub sounds here. The tunnel may be <b>empty</b>; try another.');
      if (newest === tTap) {
        const p = s.last;
        if (p.rainy) return T('雨好吵……這一下<b>可能聽錯</b>了，再敲一次確認。', 'The rain is loud… you <b>may have misheard</b>. Tap again to check.');
        if (p.knot) return T('「喀」！是很硬的<b>樹節</b>，咬下去要好久。', '“Tick!” A hard <b>knot</b>. It would take ages to gnaw.');
        if (p.hollow >= M.ECHO) return L0.block ? T('<b>第二圈回音！</b>下面有東西跟木頭不一樣。按住咬開看看是什麼。', '<b>A second echo ring!</b> Something under here is different from wood. Hold to gnaw and see what it is.') : L0.listen ? T('<b>叩～有回音！</b>下面是空的。先按 <b>👂 安靜聽</b>，有沒有蟲在裡面？', '<b>Tock-ock, an echo!</b> It is hollow underneath. Press <b>👂 Listen</b> first: is a grub in there?') : T('<b>叩～有回音！</b>下面是空空的蟲道，<b>按住咬開</b>！', '<b>Tock-ock, an echo!</b> There is a hollow tunnel underneath. <b>Hold to gnaw</b>!');
        if (p.hollow > 0.2) return T('「叩？」回音很小，在<b>蟲道的邊邊</b>。往旁邊再敲敲。', '“Tock?” A faint echo: you are at <b>the edge of a tunnel</b>. Tap a little to the side.');
        return T('「咚」，<b>實心的</b>。換個地方敲。', '“Tok”: <b>solid</b> wood. Tap somewhere else.');
      }
    }
    return L0.block ? T('一路敲過去，找<b>第二圈回音</b>。', 'Tap your way along and find the <b>second echo ring</b>.') : T('沿著樹幹一路敲過去，聽哪裡有<b>回音</b>。', 'Tap your way along the branch and listen for an <b>echo</b>.');
  }
  function labTalk() {
    if (rs.st === 'mosaic') {
      if (rs.mq >= MOSAIC.length) return L(REC.mosaic.text);
      const q = MOSAIC[rs.mq];
      if (rs.mWrong >= 0) return T(`不是${q.opts[rs.mWrong][1]}喔！再想想。`, `Not ${q.opts[rs.mWrong][2].toLowerCase()}! Think again.`);
      return T(`有人說指猴像<b>好幾種動物拼起來</b>的！${L(q.q)}`, `People say the aye-aye looks <b>put together from several animals</b>! ${L(q.q)}`);
    }
    if (rs.st === 'warm') {
      if (rs.warmQ === 0) return T('<b>答對了！</b>不用的時候少送一點血到細細的中指，比較<b>省能量</b>；要敲的時候再讓它暖起來，摸東西比較靈敏。', '<b>Right!</b> When the skinny finger is not in use, less blood goes there, which <b>saves energy</b>. When it is time to tap, it warms up again.');
      if (rs.warmQ !== null) return T('不是喔！提示：送很多血到手指要花力氣。', 'Not quite! Hint: pumping lots of blood into a finger costs energy.');
      if (rs.temp - M.THERM.rest >= 5.5) return T('看！中指變<b>暖</b>了（顏色從藍變黃）。猜猜看，不用的時候它為什麼冷冷的？', 'Look! The middle finger has <b>warmed up</b> (blue to yellow). Why do you think it stays cool when resting?');
      if (rs.forage) return T('叩叩叩……繼續按住！中指在變暖。', 'Tap tap tap… keep holding! The finger is warming up.');
      return T('這是<b>熱感相機</b>拍的指猴手：顏色代表溫度。休息的時候，中指比其他手指<b>冷</b>。<b>按住「敲木頭」</b>看看會怎樣！', 'This is an aye-aye hand through a <b>thermal camera</b>: colour shows temperature. At rest the middle finger is <b>cooler</b> than the others. <b>Hold “Tap the wood”</b> and see what happens!');
    }
    if (rs.st === 'thumb') {
      if (rs.thumbQ === 0) return T('<b>答對了！</b>細細長長的手指很會敲、很會勾，可是不太好抓東西。科學家猜，偽拇指像<b>補丁</b>一樣，幫忙抓緊樹枝。', '<b>Right!</b> Long skinny fingers are great for tapping and hooking but not for gripping. Scientists think the pseudothumb is like a <b>patch</b> that helps grip branches.');
      if (rs.thumbQ !== null) return T('不是喔！提示：在樹上爬來爬去，最需要什麼？', 'Not quite! Hint: climbing around in trees, what do you need most?');
      if (rs.thumbFound) return T('<b>找到了！</b>2019 年科學家發現：拇指旁邊藏著一根小小的<b>偽拇指</b>，有骨頭、軟骨，還有自己的小肉墊。', '<b>Found it!</b> In 2019 scientists discovered a tiny <b>pseudothumb</b> hidden beside the thumb, with bone, cartilage and its own little pad.');
      if (rs.thumbTry >= 0 && rs.thumbTry !== null) return T(`這是${L(DIGIT_NAME[rs.thumbTry])}。第六根手指藏在<b>手腕旁邊</b>，很小喔！`, `That is ${L(DIGIT_NAME[rs.thumbTry])}. The sixth finger is tiny and hides <b>near the wrist</b>!`);
      return T('指猴有 5 根手指……還是 <b>6 根</b>？在 X 光片上<b>點出藏起來的第六根手指</b>！', 'Does an aye-aye have 5 fingers… or <b>6</b>? <b>Tap the hidden sixth finger</b> on the X-ray!');
    }
    const ok = rs.fady.filter((a, k) => a === M.FADY[k]).length;
    if (ok === 4) return L(REC.fady.text);
    return T('指猴長得很特別，有些地方的人就編出了<b>傳說</b>。哪些是<b>傳說</b>、哪些是<b>真相</b>？', 'The aye-aye looks so unusual that some places tell <b>legends</b> about it. Which are <b>legends</b> and which are <b>facts</b>?');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('指猴收集卡', 'Aye-aye cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'hunt' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function actLabel() {
    const s = cg.s;
    if (s.mode === 'hole') return ['☝️', T('按住伸中指', 'Hold: finger in')];
    if (s.mode === 'eat') return ['😋', T('好吃！', 'Yum!')];
    return ['🦷', T('按住咬開', 'Hold to gnaw')];
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'hunt') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, L0 = lvNow(), [ai, at] = actLabel();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🌙 ${T('天黑了，出發找蟲！', 'Night has fallen. Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad act${L0.listen ? '' : ' one'}">
            ${L0.listen ? `<button class="pm" id="listen" type="button" ${auto ? 'disabled' : ''}><span class="big">👂</span><span>${T('安靜聽', 'Listen')}</span></button>` : ''}
            <button class="cta hold gnaw" id="act" type="button" ${auto ? 'disabled' : ''}><span class="big" id="act-i">${ai}</span><span id="act-t">${at}</span></button>
          </div>
          <p class="steer-note">${T('<b>點樹幹</b>＝敲一下；<b>按住樹幹</b>也能咬開。', '<b>Tap the branch</b> to knock; <b>press and hold it</b> to gnaw too.')}<span class="kb">${T('鍵盤：← → 移動、空白鍵敲、按住 ↓ 咬開／伸中指', 'Keys: ← → move, Space taps, hold ↓ to gnaw / slide finger')}${L0.listen ? T('、L 聽', ', L listens') : ''}</span></p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : L0.block ? T('實驗完成！', 'Experiment done!') : T('吃飽了！', 'Full tummy!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ ${L0.block ? '找到 4 個界面' : `抓到 ${L0.need} 隻`}　★ ${M.PAR[cg.lv]} 秒內（你用了 ${cg.s.t.toFixed(1)} 秒）　★ 亂咬不超過 1 次（你是 ${cg.s.wasted} 次）`, `★ ${L0.block ? 'Find 4 interfaces' : `Catch ${L0.need}`}　★ Within ${M.PAR[cg.lv]} s (you took ${cg.s.t.toFixed(1)} s)　★ At most 1 wasted bite (you had ${cg.s.wasted})`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：指猴研究站 →', 'Next: the aye-aye lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRun());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      $('#listen')?.addEventListener('click', () => { ac(); cg.listenQ = true; });
      bindHold($('#act'), (on) => { cg.holdBtn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      playKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'mosaic') {
        const q = MOSAIC[rs.mq];
        body = q ? `<fieldset class="quiz"><legend><i>${rs.mq + 1}</i>${L(q.q)}</legend><div class="three">
            ${q.opts.map((o, i) => `<button type="button" data-q="mosaic" data-i="${i}" class="${rs.mWrong === i ? 'wrong' : ''}"><span class="big">${o[0]}</span>${lang ? o[2] : o[1]}</button>`).join('')}</div></fieldset>`
          : `<p class="fact">🧩 ${T('三題都答對了！', 'All three right!')}</p>`;
      } else if (st === 'warm') {
        body = `<button class="cta hold small" id="forage" type="button">🪵 ${T('按住：敲木頭找蟲', 'Hold: tap the wood')}</button>
          ${rs.temp - M.THERM.rest >= 5.5 || rs.warmQ !== null ? `<fieldset class="quiz"><legend><i>?</i>${T('不敲的時候，中指為什麼要冷冷的？', 'Why does the middle finger stay cool when it is not tapping?')}</legend>
            ${[T('⚡ 省能量：少送一點血過去', '⚡ To save energy: less blood goes there'), T('🔥 怕被燙到', '🔥 So it does not get burnt'), T('😴 因為它在睡覺', '😴 Because it is asleep')].map((t, i) => `<button type="button" data-q="warm" data-i="${i}" class="${rs.warmQ === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.warmQ === 0 ? 'disabled' : ''}>${t}</button>`).join('')}</fieldset>` : ''}`;
      } else if (st === 'thumb') {
        body = rs.thumbFound ? `<fieldset class="quiz"><legend><i>?</i>${T('這根小小的「偽拇指」可能幫指猴做什麼？', 'What might this tiny pseudothumb help the aye-aye do?')}</legend>
            ${[T('🌳 抓緊樹枝', '🌳 Grip branches'), T('🪵 敲木頭', '🪵 Tap wood'), T('🪮 梳毛', '🪮 Comb its fur')].map((t, i) => `<button type="button" data-q="thumb" data-i="${i}" class="${rs.thumbQ === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.thumbQ === 0 ? 'disabled' : ''}>${t}</button>`).join('')}</fieldset>`
          : `<p class="steer-note">${T('👆 在左邊的 X 光片上點一點。', '👆 Tap on the X-ray.')}</p>`;
      } else {
        body = `<div class="fady">${FADY_TEXT.map((t, i) => { const a = rs.fady[i], right = a === M.FADY[i]; return `<div class="frow${a === null ? '' : right ? ' right' : ' wrong'}"><p>${L(t)}</p><div class="two"><button type="button" data-fady="${i}" data-v="0" aria-pressed="${a === false}" ${right ? 'disabled' : ''}>📜 ${T('傳說', 'Legend')}</button><button type="button" data-fady="${i}" data-v="1" aria-pressed="${a === true}" ${right ? 'disabled' : ''}>🔬 ${T('真相', 'Fact')}</button></div></div>`; }).join('')}</div>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('mosaic') ? 'done' : ''}">${T('拼出指猴的三個特徵', 'Match the aye-aye’s three features')}</li>
          <li class="${done('warm') ? 'done' : ''}">${T('用熱感相機看中指變暖', 'Watch the finger warm up')}</li>
          <li class="${done('thumb') ? 'done' : ''}">${T('找出藏起來的第六根手指', 'Find the hidden sixth finger')}</li>
          <li class="${done('fady') ? 'done' : ''}">${T('分出傳說和真相', 'Sort legends from facts')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>指猴博士</b>。<a href="${C.podcast.url}">聽 EP.234</a> 聽更多暗夜精靈的故事。`, `All four stations done! You are an <b>aye-aye doctor</b>. <a href="${C.podcast.url}">Listen to EP.234</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => { ac(); const i = +b.dataset.i; ({ mosaic: mosaicAnswer, warm: warmAnswer, thumb: thumbAnswer })[b.dataset.q](i); }; });
      panel.querySelectorAll('[data-fady]').forEach((b) => { b.onclick = () => { ac(); fadyAnswer(+b.dataset.fady, b.dataset.v === '1'); }; });
      bindHold($('#forage'), (on) => { rs.forage = on; });
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); ac(); set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let playKey = '', labKey = '';
  function updatePlay() {
    if (tab !== 'hunt' || !$('#talk')) return;
    const [ai, at] = actLabel(), ae = $('#act-t');
    if (ae && ae.textContent !== at) { ae.textContent = at; $('#act-i').textContent = ai; }
    const act = $('#act'); if (act) { const fz = M.fossa(cg.lv, cg.s.t); act.classList.toggle('danger', fz === 'watch'); }
    const talk = playTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === playKey) return; playKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const s = cg.s;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[lvNow().id].name)}：指猴在樹幹上敲木頭找蟲，抓到 ${s.caught} / ${lvNow().need}，還有 ${Math.max(0, Math.ceil(lvNow().dawn - s.t))} 秒天亮。`, `${L(LEVEL_TEXT[lvNow().id].name)}: the aye-aye taps the branch for grubs, ${s.caught} of ${lvNow().need} caught, ${Math.max(0, Math.ceil(lvNow().dawn - s.t))} seconds until sunrise.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`指猴研究站：${L(ST_TEXT[rs.st].name)}`, `Aye-aye lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetRun();
    tab = next; $('#float').replaceChildren(); parts.length = 0; rs.forage = false;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('暗夜精靈的魔指傳說', 'The night elf’s magic finger')}</p>
          <h1>${T('指猴：<em>敲敲木頭找蟲</em>', 'Aye-aye: <em>tap the wood for grubs</em>')}</h1>
          <p class="sub">${T('指猴用細長的中指敲樹皮，用大耳朵聽哪裡是空的，再咬開、把幼蟲勾出來！換你當指猴，在天亮前吃飽。', 'The aye-aye taps bark with its long, thin middle finger, listens with its big ears for hollow spots, then gnaws in and hooks out the grub! Be the aye-aye and fill up before sunrise.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">☝️ ${T('敲敲找蟲', 'Tap and hunt')}<small>${T('敲、聽、咬、勾', 'Tap, listen, gnaw, hook')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('指猴研究站', 'Aye-aye lab')}<small>${T('熱感相機、第六根手指、傳說', 'Heat camera, sixth finger, legends')}</small></span></button>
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
          <h2>${T('指猴找蟲的三個祕密', 'Three secrets of the aye-aye’s hunt')}</h2>
          <div class="steps">
            <article><div class="ico">👂</div><h3>${T('敲一敲、聽一聽', 'Tap and listen')}</h3><p>${T('指猴用細長的中指<b>很快地敲</b>樹皮（大約每秒 8–10 下），再用像蝙蝠一樣的<b>大耳朵</b>聽。木頭裡有空的蟲道或不一樣的東西，聲音就不一樣。馬達加斯加沒有啄木鳥，這個工作由指猴來做。', 'The aye-aye <b>taps</b> bark rapidly with its thin middle finger (about 8–10 times a second) and listens with its bat-like <b>big ears</b>. A hollow tunnel or something different inside the wood changes the sound. Madagascar has no woodpeckers, so the aye-aye does that job.')}</p></article>
            <article><div class="ico">🦷</div><h3>${T('咬開、勾出來', 'Gnaw and hook')}</h3><p>${T('指猴的門牙像老鼠一樣<b>一輩子一直長</b>，可以咬開樹皮。中指連到手掌的地方是<b>球窩關節</b>，可以轉來轉去，伸進彎彎的蟲道把甲蟲幼蟲勾出來。', 'Its front teeth <b>keep growing all its life</b>, like a rodent’s, so it can gnaw through bark. The middle finger sits on a <b>ball-and-socket joint</b> that swivels, so it can reach into winding tunnels and hook out beetle grubs.')}</p></article>
            <article><div class="ico">✋</div><h3>${T('第六根手指和被誤解的精靈', 'A sixth finger and a misunderstood elf')}</h3><p>${T('2019 年，科學家在指猴拇指旁邊發現了小小的<b>偽拇指</b>。指猴晚上才出來，長得又特別，有些地方的人以為牠會帶來壞運氣（<b>fady</b> 禁忌）。現在牠是<b>瀕危動物</b>，大家正一起保護牠住的森林。', 'In 2019 scientists found a tiny <b>pseudothumb</b> beside the aye-aye’s thumb. Because it comes out at night and looks unusual, some people think it brings bad luck (a <b>fady</b>, or taboo). It is now <b>endangered</b>, and people are working together to protect its forests.')}</p></article>
          </div>
          <p class="more">${T('小朋友不要學指猴咬木頭，也不要把手指伸進樹洞（裡面可能有會咬人或螫人的蟲）。在野外看到野生動物，要保持距離、安靜觀察。', 'Please do not copy the aye-aye by biting wood or poking fingers into tree holes (something inside might bite or sting). If you meet wild animals, keep your distance and watch quietly.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：長得像拼湊出來的指猴、敲擊找蟲的魔指、會變暖的中指、藏起來的第六根手指，還有被誤解的 fady 傳說。', 'This experiment game goes with this episode of Science Good Listen: the mix-and-match aye-aye, its magic tapping finger, a finger that warms up, a hidden sixth finger and the misunderstood fady legends.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的雨林島聽故事', 'Listen on Rainforest Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit).replace(/\n/g, "<br>")}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); playKey = ''; labKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    // 畫布：點一下＝敲；按住不動＝咬開（洞口：伸中指）；按著滑動＝一路敲過去
    const press = { id: null, x0: 0, timer: 0, lastX: -1 };
    const posX = (e) => { const r = canvas.getBoundingClientRect(); return xw(e.clientX - r.left); };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'hunt') {
        if (cg.stage === 'ready') { startRun(); return; }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        const x = posX(e), s = cg.s;
        press.id = e.pointerId; press.x0 = e.clientX; press.lastX = x;
        if (s.mode === 'hole' && Math.abs(x - s.hole.x) < 0.12) { cg.holdCv = true; return; }
        cg.x = x; cg.tapQ = true;
        clearTimeout(press.timer); press.timer = setTimeout(() => { if (press.id !== null && Math.abs(cg.x - press.lastX) < 0.001) cg.holdCv = true; }, 300);
      } else {
        const r = canvas.getBoundingClientRect(), [x, y] = toView(e.clientX - r.left, e.clientY - r.top);
        if (rs.st === 'thumb') thumbTap(x, y);
        else if (rs.st === 'warm') { rs.forage = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      }
    };
    canvas.onpointermove = (e) => {
      if (tab !== 'hunt' || press.id !== e.pointerId || cg.stage !== 'play' || cg.holdCv) return;
      if (Math.abs(e.clientX - press.x0) < 10) return;
      const x = posX(e); clearTimeout(press.timer);
      if (Math.abs(x - press.lastX) >= 0.035 && cg.s.cool <= 0) { cg.x = x; press.lastX = x; cg.tapQ = true; }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { press.id = null; clearTimeout(press.timer); cg.holdCv = false; if (tab === 'lab' && rs.st === 'warm') rs.forage = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .fady, #act, #forage')) return;
    if (tab !== 'hunt') return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) { cg.x = clamp(cg.x - 0.03, 0.02, 0.98); e.preventDefault(); }
      else if (['ArrowRight', 'd', 'D'].includes(e.key)) { cg.x = clamp(cg.x + 0.03, 0.02, 0.98); e.preventDefault(); }
      else if (e.key === ' ' && onBody) { cg.tapQ = true; e.preventDefault(); }
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { cg.holdKey = true; e.preventDefault(); }
      else if (e.key === 'l' || e.key === 'L') cg.listenQ = true;
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') cg.holdKey = false; });
  window.addEventListener('blur', () => { cg.holdKey = cg.holdBtn = cg.holdCv = false; rs.forage = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'hunt') { stepRun(dt); drawRun(); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      const was = rs.temp - M.THERM.rest >= 5.5;
      rs.temp = M.warmStep(rs.temp, rs.forage, dt);
      if (rs.forage) { rs.tapT += dt; if (rs.tapT > 0.12) { rs.tapT = 0; tone('sine', 300, 200, 0.04, 0.06); } }
      if (!was && rs.temp - M.THERM.rest >= 5.5 && rs.st === 'warm') { ding(); renderPanel(); }
      if (rs.st === 'mosaic') drawMosaic(); else if (rs.st === 'warm') drawWarm(); else if (rs.st === 'thumb') drawThumb(); else drawFady();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetRun(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__tapwood = { cg, rs, M, startRun, retry, demo, selectLevel, setTab, setStation, play(i) { if (tab !== 'hunt') setTab('hunt'); if (cg.stage === 'play') resetRun(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetRun(); startRun('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
