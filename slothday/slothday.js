'use strict';
// 樹懶的慢慢生存術——當一隻三趾樹懶，按住往上爬／往下爬：慢慢動才省電、才不會被角鵰看到；
// 冷了爬到樹冠曬太陽；一週一次下樹便便；最後戴著腦波記錄器過完巴拿馬雨林的一整天（慢慢活下去）。
// 再到樹懶研究站：毛裡的農場、九節頸椎、大地懶和白沙腳印、迷思破解（研究站）。規則和數字來自 slothday-model.js。
(() => {
  const C = window.CONFIG, M = window.SlothdayModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'game';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    leaf: { ico: '🍃', name: ['慢慢爬去吃早餐', 'A slow climb to breakfast'], short: ['早餐', 'Breakfast'] },
    sun: { ico: '☀️', name: ['冷冷的早晨', 'A chilly morning'], short: ['曬太陽', 'Sunbathe'] },
    eagle: { ico: '🦅', name: ['角鵰在巡邏', 'The harpy eagle patrols'], short: ['角鵰', 'Eagle'] },
    poop: { ico: '💩', name: ['一週一次的便便大冒險', 'The weekly poop adventure'], short: ['便便', 'Poop'] },
    day: { ico: '🧠', name: ['2008 巴拿馬：戴腦波帽的一天', '2008 Panama: a day in a brain-wave cap'], short: ['一整天', 'Whole day'] },
  };
  const READY = {
    leaf: ['你是一隻<b>三趾樹懶</b>！葉子熱量很低，能量一點點而已。<b>按住「往上爬」</b>（或按住畫面上半部），放開就停住。爬到<b>三叢葉子</b>旁邊停下來吃光。<b>動作越快越耗電</b>，右邊的速度表留在<b>綠色</b>！', 'You are a <b>three-toed sloth</b>! Leaves have very little energy in them. <b>Hold “Climb up”</b> (or hold the top half of the screen) and let go to stop. Stop beside <b>three bunches of leaves</b> and eat them all. <b>The faster you move, the faster your battery drains</b>, so keep the speed gauge on the right in the <b>green</b>!'],
    sun: ['下了一夜雨，好冷！樹懶的<b>體溫會跟著天氣變</b>。太冷的時候，肚子裡的<b>發酵工廠</b>會停工，肌肉也變慢。快爬到<b>樹冠頂曬太陽</b>，暖到 32°C，再吃兩叢葉子。', 'It rained all night and it is cold! A sloth’s <b>body temperature follows the weather</b>. When it is too cold, the <b>fermentation factory</b> in its stomach stops and its muscles slow down. Climb to <b>the sunny treetop</b>, warm up to 32°C, then eat two bunches of leaves.'],
    eagle: ['樹冠頂的葉子最嫩，可是<b>角鵰</b>會在天上巡邏！角鵰看的是<b>「在動的東西」</b>。牠來的時候，速度要在<b>綠線以下</b>，或乾脆<b>停住不動</b>。吃光樹冠的三叢葉子！', 'The juiciest leaves are at the treetop, but a <b>harpy eagle</b> patrols the sky! Eagles spot <b>things that move</b>. When it comes, keep your speed <b>below the green line</b>, or simply <b>freeze</b>. Eat all three bunches at the top!'],
    poop: ['一個星期了，<b>肚子好脹</b>！三趾樹懶要<b>爬到地上</b>便便。地上有<b>豹貓</b>，待越久越危險；爬太快又耗電、會被角鵰看到。到地上<b>按住「💩 便便」</b>，再爬回<b>樹葉層（16 公尺）</b>。', 'A whole week has passed and your <b>tummy is full</b>! Three-toed sloths <b>climb down to the ground</b> to poop. An <b>ocelot</b> prowls down there, so the longer you stay the riskier it gets; but climbing fast drains energy and catches the eagle’s eye. On the ground, <b>hold “💩 Poop”</b>, then climb back to the <b>leafy layer (16 m)</b>.'],
    day: ['真實研究！2008 年，科學家在<b>巴拿馬</b>的雨林幫野生樹懶戴上<b>腦波記錄器</b>，看牠一天睡多久。過完<b>一整天</b>：早上曬太陽、吃葉子、躲角鵰，晚上在<b>樹葉層</b>停住就會睡著。猜猜看，野生樹懶要睡幾小時？', 'A real study! In 2008 scientists in a <b>Panama</b> rainforest fitted wild sloths with a <b>brain-wave recorder</b> to see how long they sleep. Get through <b>a whole day</b>: sunbathe in the morning, eat leaves, dodge the eagle, and at night stay still in the <b>leafy layer</b> to fall asleep. How many hours do you think a wild sloth sleeps?'],
  };
  const FAIL = {
    energy: ['<b>沒電了！</b>樹懶掛在樹上一動也不動，🔋 0%。葉子的能量很少，動太快、跑太遠，一下子就用光了。', '<b>Out of energy!</b> The sloth hangs there, unable to move: 🔋 0%. Leaves give very little energy, so moving too fast or too far uses it up in no time.'],
    cold: ['<b>凍僵了！</b>體溫掉太低，樹懶冷到動不了。樹懶不太會自己發熱，要靠<b>曬太陽</b>暖身。', '<b>Frozen stiff!</b> Your body temperature fell too low and the sloth is too cold to move. Sloths make little heat of their own, so they warm up by <b>sunbathing</b>.'],
    eagle: ['<b>被角鵰發現了！</b>角鵰衝下來，樹懶趕快放手掉進樹葉堆裡，好險！角鵰的眼睛最會抓<b>「在動的東西」</b>。', '<b>The harpy eagle spotted you!</b> It dived, and the sloth let go and dropped into the leaves just in time! Eagles’ eyes are best at catching <b>things that move</b>.'],
    ground: ['<b>被豹貓發現了！</b>樹懶在地上爬得超慢，只好趕快抱住樹幹往上逃。地上是樹懶最危險的地方。', '<b>The ocelot found you!</b> Sloths crawl very slowly on the ground, so it hugged the trunk and scrambled back up. The ground is the most dangerous place for a sloth.'],
    time: ['<b>時間到了！</b>太陽換位置、天色也變了，任務還沒完成。', '<b>Time is up!</b> The sun has moved on and the job is not done yet.'],
  };
  const REC = {
    leaf: { ico: '🍃', name: ['慢慢才省電', 'Slow saves energy'], text: ['三趾樹懶的每日能量花費是<b>不冬眠的哺乳動物裡最低的</b>（2016 年哥斯大黎加的研究）。葉子熱量低又難消化，樹懶的胃像<b>發酵工廠</b>，一頓葉子要好幾天才消化完；所以牠們動得少、動得慢。', 'Three-toed sloths have the <b>lowest daily energy use measured in any mammal that is not hibernating</b> (a 2016 study in Costa Rica). Leaves are low in energy and hard to digest, and the sloth’s stomach is a <b>fermentation factory</b> that takes days to process a meal, so sloths move little and slowly.'], how: ['過第 1 關', 'Clear level 1'], date: ['2016', '2016'] },
    sun: { ico: '☀️', name: ['跟著天氣變的體溫', 'Weather-made temperature'], text: ['樹懶的體溫會<b>跟著環境變</b>，冷的時候牠們會到陽光下曬太陽，讓身體暖起來。研究發現，天氣涼的時候樹懶的新陳代謝也會變慢。<b>太陽不能當飯吃</b>，但能幫肚子裡的發酵工廠動起來。', 'A sloth’s body temperature <b>changes with its surroundings</b>; when it is cool they bask in the sun to warm up. Studies found their metabolism also slows when it is cool. <b>Sunshine is not food</b>, but it helps the fermentation factory in the stomach work.'], how: ['過第 2 關', 'Clear level 2'], date: ['2018', '2018'] },
    eagle: { ico: '🦅', name: ['角鵰的獵物', 'Harpy eagle prey'], text: ['<b>角鵰</b>是美洲雨林最大的老鷹之一，樹懶是牠最常抓的獵物。2020 年巴拿馬的研究發現，<b>天氣涼的時候</b>，角鵰抓到的樹懶比較多。慢慢動、毛上長著綠色藻類，都幫樹懶<b>不被看見</b>。', 'The <b>harpy eagle</b> is one of the biggest eagles of the American rainforests, and sloths are its main prey. A 2020 study in Panama found eagles caught more sloths <b>in cool weather</b>. Moving slowly and a coat of green algae both help sloths <b>stay unseen</b>.'], how: ['過第 3 關', 'Clear level 3'], date: ['2020', '2020'] },
    poop: { ico: '💩', name: ['一週一次的冒險', 'The weekly trip'], text: ['三趾樹懶大約<b>一週下樹一次</b>，在樹下挖個小洞便便。這趟要花大約一天能量的 8%，而且研究記錄到的成年樹懶死亡，<b>超過一半</b>是在地面附近被掠食者抓到的。牠們為什麼還要冒險？可能和毛裡的蛾、藻類有關。', 'Three-toed sloths climb down <b>about once a week</b> to poop in a little hollow at the foot of the tree. The trip costs about 8% of a day’s energy, and <b>more than half</b> of the adult sloth deaths the researchers recorded were predators catching them on or near the ground. Why take the risk? It may have to do with the moths and algae in their fur.'], how: ['過第 4 關', 'Clear level 4'], date: ['2014', '2014'] },
    sleep: { ico: '😴', name: ['只睡 9.6 小時', 'Only 9.6 hours of sleep'], text: ['2008 年，科學家在巴拿馬巴羅科羅拉多島幫三隻野生三趾樹懶戴上腦波記錄器，發現牠們一天大約只睡 <b>9.6 小時</b>；動物園裡的樹懶卻睡將近 16 小時。野外有角鵰、要找食物，樹懶<b>不是懶，是很警覺</b>。', 'In 2008 scientists on Barro Colorado Island in Panama fitted three wild three-toed sloths with brain-wave recorders and found they sleep only about <b>9.6 hours</b> a day, while sloths in zoos sleep nearly 16. In the wild there are eagles to watch for and food to find: sloths are <b>not lazy, they are alert</b>.'], how: ['過第 5 關', 'Clear level 5'], date: ['2008', '2008'] },
    oops: { ico: '🆘', name: ['樹懶的危機', 'Sloth in trouble'], text: ['沒電、凍僵、被看見——樹懶的每一個習慣，都是為了躲開這些危機：<b>動得慢</b>省能量、<b>曬太陽</b>保暖、<b>停住不動</b>躲老鷹。', 'Running out of energy, freezing, being spotted: every sloth habit helps it avoid these dangers. <b>Moving slowly</b> saves energy, <b>sunbathing</b> keeps it warm and <b>keeping still</b> hides it from eagles.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['危機', 'Danger'] },
    farm: { ico: '🦠', name: ['毛裡的農場', 'A farm in the fur'], text: ['三趾樹懶的毛有<b>裂縫</b>，會吸水，綠色的<b>藻類</b>就住在裡面。蛾在樹懶的便便裡產卵，長大後飛回毛裡，帶來養分讓藻類長得更好（研究者認為樹懶可能會吃一點藻類，還沒被證實）。科學家還在樹懶毛裡找到能<b>對付瘧疾寄生蟲和細菌</b>的真菌。', 'Three-toed sloth hairs have <b>cracks</b> that soak up water, and green <b>algae</b> live inside. Moths lay eggs in sloth dung; the grown moths fly back into the fur and bring nutrients that help the algae grow (researchers think sloths may eat some algae, which is not yet proven). Scientists have even found fungi in sloth fur that <b>fight malaria parasites and bacteria</b> in the lab.'], how: ['研究站：毛裡的農場', 'Lab: the fur farm'], date: ['藻類', 'Algae'] },
    neck: { ico: '🦴', name: ['九節頸椎', 'Nine neck bones'], text: ['幾乎所有哺乳動物都有 <b>7 節頸椎</b>，連長頸鹿也是！三趾樹懶卻有 <b>8 到 9 節</b>（二趾樹懶只有 5 到 7 節），是少數打破規則的動物。多出來的頸椎讓牠的頭可以轉很大一圈，<b>身體不動就能吃到四周的葉子</b>。', 'Nearly all mammals have <b>7 neck bones</b>, even giraffes! Three-toed sloths have <b>8 or 9</b> (two-toed sloths only 5 to 7), one of the rare exceptions. Their bendy necks let them turn their heads a long way and <b>reach the leaves around them without moving their bodies</b>.'], how: ['研究站：九節頸椎', 'Lab: neck bones'], date: ['頸椎', 'Neck'] },
    giant: { ico: '🦣', name: ['大地懶', 'Giant ground sloths'], text: ['冰河時期的<b>大地懶</b>從頭到尾巴大約 6 公尺長，重好幾公噸，跟大象差不多（科學家的估計不太一樣）。牠們可能也幫<b>酪梨</b>這種大種子的果實傳播種子。巴西有很多可能是大地懶挖的<b>古地道</b>；美國白沙國家公園的腳印裡，<b>人的腳印踩在大地懶的腳印裡面</b>，大地懶還站起來轉圈揮爪，至少是一萬一千多年前的事。', 'Ice Age <b>giant ground sloths</b> were about 6 metres from nose to tail and weighed several tonnes, like an elephant (estimates vary). They may also have spread the big seeds of fruits like the <b>avocado</b>. Brazil has many <b>ancient tunnels</b> that giant sloths may have dug. At White Sands National Park in the USA, <b>human footprints sit inside giant sloth footprints</b>, and the sloth reared up and swung round with its claws, at least 11,700 years ago.'], how: ['研究站：大地懶', 'Lab: giant sloths'], date: ['冰河期', 'Ice Age'] },
    myth: { ico: '🔍', name: ['迷思破解', 'Myth busting'], text: ['樹懶<b>不懶</b>：野生樹懶一天只睡大約 9.6 小時；掛在樹上時肌肉幾乎不用出力（大家說的「死亡之握」）；牠們還是<b>游泳好手</b>；體溫會跟著天氣變。慢，是牠們省能量、躲老鷹的生存法寶。', 'Sloths are <b>not lazy</b>: wild sloths sleep only about 9.6 hours a day; while hanging, their muscles barely work (the so-called “death grip”); they are <b>good swimmers</b>; and their body temperature follows the weather. Slowness is their secret for saving energy and hiding from eagles.'], how: ['研究站：迷思破解', 'Lab: myth busting'], date: ['迷思', 'Myths'] },
  };
  const ST_TEXT = {
    farm: { ico: '🦠', name: ['毛裡的農場', 'Fur farm'] },
    neck: { ico: '🦴', name: ['九節頸椎', 'Neck bones'] },
    giant: { ico: '🦣', name: ['大地懶', 'Giant sloths'] },
    myth: { ico: '🔍', name: ['迷思破解', 'Myth busting'] },
  };
  const STATIONS = ['farm', 'neck', 'giant', 'myth'];
  const FARM_TEXT = {
    down: { ico: '💩', name: ['樹懶下樹便便', 'The sloth climbs down to poop'] },
    eggs: { ico: '🥚', name: ['蛾在便便裡產卵', 'Moths lay eggs in the dung'] },
    moth: { ico: '🦋', name: ['小蛾長大，飛回樹懶的毛', 'Young moths grow up and fly to the fur'] },
    algae: { ico: '🟢', name: ['蛾帶來養分，藻類長得更好', 'Moths bring nutrients; algae grow'] },
  };
  const FARM_SHUFFLE = ['moth', 'down', 'algae', 'eggs'];
  const NECK_TEXT = { human: { ico: '🧒', name: ['人', 'Human'] }, giraffe: { ico: '🦒', name: ['長頸鹿', 'Giraffe'] }, sloth3: { ico: '🦥', name: ['三趾樹懶', 'Three-toed sloth'] } };
  const NECK_ORDER = ['giraffe', 'human', 'sloth3'];
  const CLUE_TEXT = {
    size: { ico: '📏', name: ['有多大？', 'How big?'] },
    burrow: { ico: '🕳️', name: ['巴西古地道', 'Brazil tunnels'] },
    tracks: { ico: '👣', name: ['白沙腳印', 'White Sands tracks'] },
  };
  const MYTH_TEXT = {
    sleep20: { ico: '😴', q: ['樹懶一天睡 20 小時', 'Sloths sleep 20 hours a day'], why: ['錯！野生樹懶大約只睡 9.6 小時，動物園裡的才睡比較久。', 'False! Wild sloths sleep only about 9.6 hours; zoo sloths sleep longer.'] },
    grip: { ico: '🤝', q: ['樹懶掛在樹上，肌肉幾乎不用出力', 'Hanging in a tree, a sloth’s muscles barely work'], why: ['對！研究測到樹懶掛著時肌肉幾乎沒在用力，像鉤子一樣掛著，大家叫它「死亡之握」。', 'True! Measurements show a hanging sloth’s muscles are barely active: it hangs like a hook, the so-called “death grip”.'] },
    swim: { ico: '🏊', q: ['樹懶會游泳', 'Sloths can swim'], why: ['對！樹懶是游泳好手，會游過河到另一棵樹。', 'True! Sloths are good swimmers and cross rivers to reach other trees.'] },
    temp: { ico: '🌡️', q: ['樹懶的體溫會跟著天氣變', 'A sloth’s body temperature changes with the weather'], why: ['對！冷的時候體溫會掉，所以要曬太陽。', 'True! It drops when it is cold, which is why sloths sunbathe.'] },
    lazy: { ico: '🦥', q: ['樹懶很慢，是因為牠們很懶', 'Sloths are slow because they are lazy'], why: ['錯！慢是為了省能量、不被老鷹看見，是很厲害的生存方法。', 'False! Being slow saves energy and keeps them hidden from eagles: a clever way to survive.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-slothday-records', []).filter((k) => REC[k]);
  let best = load('kidsci-slothday-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-slothday-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', up: false, down: false, kUp: false, kDown: false, cv: 0, poopHeld: false, kPoop: false, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, warnT: 0, fastT: 0, moths: [], drop: 0 };
  const rs = { st: 'farm', farmI: 0, farmWrong: null, neckI: 0, neckN: 0, neckDone: {}, clue: 'size', clues: {}, giantQ: null, mythI: 0, mythWrong: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-slothday-records', records);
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss(f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const munch = () => { hiss(1800, 900, 0.07, 0.07); hiss(1400, 700, 0.07, 0.06, 0.09); };
  const screech = () => { tone('sawtooth', 1800, 2600, 0.25, 0.05); tone('sawtooth', 2400, 1500, 0.45, 0.05, 0.22); };
  const plop = () => { tone('sine', 300, 70, 0.3, 0.2); hiss(400, 120, 0.25, 0.08, 0.05); };
  const flutter = () => { for (let i = 0; i < 5; i++) hiss(2500, 2000, 0.04, 0.04, i * 0.06); };
  const beat = () => { tone('sine', 70, 50, 0.12, 0.25); tone('sine', 65, 45, 0.12, 0.2, 0.16); };
  const creak = () => tone('triangle', 120, 90, 0.08, 0.05);

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 460;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,14,24,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(8,14,24,.72)' } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; const w = ctx.measureText(str).width + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(str, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 110, cw - 110)}px`; el.style.top = `${clamp(py, 96, Math.max(96, ch - 50)) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'leaf') { p.vy += 60 * dt; p.vx = Math.sin(p.rot) * 30; } else if (p.kind === 'steam') { p.vx *= 1 - dt; p.r += dt * 8; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#4fae5a'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'steam') { ctx.globalAlpha = 0.35 * a; ctx.fillStyle = p.col || '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'ice') { ctx.globalAlpha = a; text('❄', p.x, p.y, { size: p.r * 3, color: '#dff3ff', outline: null }); }
      else if (p.kind === 'zzz') { ctx.globalAlpha = a; text('z', p.x, p.y, { size: p.r, color: '#e0ecff', outline: 'rgba(8,14,24,.6)' }); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function mix(a, b, k) { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k, 0, 1)))).join(',')})`; }

  // ---------- 畫一隻三趾樹懶（抱著直直的樹幹，臉朝外；單位：身體高大約 80） ----------
  /** o：phase 爬的動作、moving、sleep 睡著、cold 冷到發藍、tired 沒電、algae 毛裡的藻類 0–1、wiggle 便便舞、cap 腦波帽、look 頭轉的角度 */
  function sloth(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (o.wiggle) ctx.rotate(Math.sin(time * 14) * 0.12);
    if (o.tilt) ctx.rotate(o.tilt);
    const alg = clamp(o.algae || 0, 0, 1), cold = clamp(o.cold || 0, 0, 1);
    const fur = mix(mix('#a08a6a', '#7f8f58', alg * 0.55), '#8aa6c8', cold * 0.6), dark = mix(mix('#7a6650', '#5d6e3e', alg * 0.55), '#5f7a9e', cold * 0.6);
    const ph = o.moving ? Math.sin(o.phase || 0) : 0;
    // 腳（抱住樹幹下面）
    ctx.strokeStyle = dark; ctx.lineCap = 'round'; ctx.lineWidth = 9;
    for (const k of [-1, 1]) { const dy = k * ph * 5; ctx.beginPath(); ctx.moveTo(k * 10, 16); ctx.quadraticCurveTo(k * 20, 24 + dy, k * 15, 34 + dy); ctx.stroke(); claws(k * 15, 34 + dy, k, 0.8); }
    // 身體（毛茸茸）
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, 2, 19, 26, 0, 0, 7); ctx.fill();
    ctx.fillStyle = dark; for (let i = 0; i < 9; i++) { const a = -0.4 + i * 0.42; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 15, 2 + Math.sin(a) * 20, 5, 3, a, 0, 7); ctx.fill(); }
    if (alg > 0.05) { ctx.fillStyle = `rgba(110,170,70,${0.5 * alg})`; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * 2.4) * 12, 2 + Math.sin(i * 1.7) * 18, 2.6, 0, 7); ctx.fill(); } }
    // 手臂（往上抱住樹幹）
    ctx.strokeStyle = fur; ctx.lineWidth = 10;
    for (const k of [-1, 1]) { const dy = -k * ph * 9; ctx.beginPath(); ctx.moveTo(k * 13, -14); ctx.quadraticCurveTo(k * 24, -30 + dy, k * 14, -46 + dy); ctx.stroke(); claws(k * 14, -46 + dy, k, 1); }
    // 頭
    ctx.save(); ctx.translate(0, -24); ctx.rotate(o.look || 0);
    ctx.fillStyle = fur; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill();
    ctx.fillStyle = mix('#efe4cc', '#cfe0f2', cold * 0.6); ctx.beginPath(); ctx.ellipse(0, 1.5, 12, 9.5, 0, 0, 7); ctx.fill();
    // 眼睛旁邊的深色條紋（三趾樹懶的招牌）
    ctx.fillStyle = '#4a3626'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 6, 1, 5.5, 2.6, k * -0.35, 0, 7); ctx.fill(); }
    if (o.sleep || o.tired) { ctx.strokeStyle = '#140c06'; ctx.lineWidth = 1.6; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 5.5, 0.5, 2.2, 0.2, Math.PI - 0.2); ctx.stroke(); } }
    else { ctx.fillStyle = '#0c0805'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 5.5, 0.5, 1.9, 0, 7); ctx.fill(); } ctx.fillStyle = '#fff'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 5.5 + 0.7, -0.2, 0.6, 0, 7); ctx.fill(); } }
    ctx.fillStyle = '#2a1c12'; ctx.beginPath(); ctx.ellipse(0, 4.5, 3, 2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(0, 5.5, 3.6, 0.35, Math.PI - 0.35); ctx.stroke();
    if (o.cap) { ctx.fillStyle = '#2b6cb0'; ctx.beginPath(); ctx.arc(0, -4, 13.5, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.fillStyle = '#ffd56a'; for (const k of [-6, 0, 6]) { ctx.beginPath(); ctx.arc(k, -13, 1.8, 0, 7); ctx.fill(); } ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(10, -10); ctx.quadraticCurveTo(22, -18, 20, -28); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
  }
  function claws(x, y, k, sz) {
    ctx.save(); ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x, y + (i - 1) * 3 * sz); ctx.quadraticCurveTo(x - k * 7 * sz, y + (i - 1) * 3 * sz - 2, x - k * 8 * sz, y + (i - 1) * 3 * sz + 4); ctx.stroke(); }
    ctx.restore();
  }
  /** 角鵰（從下面看，張開翅膀）。 */
  function eagle(x, y, s, flap = 0, dive = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (dive) ctx.rotate(dive);
    const w = Math.sin(flap) * 0.25;
    ctx.fillStyle = '#3b3f46';
    for (const k of [-1, 1]) { ctx.save(); ctx.scale(k, 1); ctx.rotate(w); ctx.beginPath(); ctx.moveTo(4, -4); ctx.quadraticCurveTo(30, -18, 62, -6); ctx.lineTo(58, 0); ctx.lineTo(62, 4); ctx.lineTo(52, 6); ctx.lineTo(54, 12); ctx.quadraticCurveTo(26, 10, 4, 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5d636d'; ctx.fillRect(20, 2, 30, 3); ctx.fillStyle = '#3b3f46'; ctx.restore(); }
    ctx.fillStyle = '#f1efe9'; ctx.beginPath(); ctx.ellipse(0, 6, 9, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a2d33'; ctx.beginPath(); ctx.ellipse(0, -2, 8, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3b3f46'; ctx.beginPath(); ctx.moveTo(-7, 20); ctx.lineTo(7, 20); ctx.lineTo(10, 34); ctx.lineTo(-10, 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9aa0a8'; ctx.beginPath(); ctx.arc(0, -12, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#3b3f46'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 3, -18); ctx.lineTo(k * 9, -26); ctx.lineTo(k * 6, -16); ctx.fill(); }
    ctx.fillStyle = '#ffcf3d'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 3.4, -12, 1.6, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.moveTo(-2, -8); ctx.lineTo(2, -8); ctx.lineTo(0, -4); ctx.fill();
    ctx.restore();
  }
  function moth(x, y, s, a = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
    const w = Math.abs(Math.sin(time * 30 + x)) * 0.6 + 0.4;
    ctx.fillStyle = '#b9ab92'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 5 * w, 0, 5 * w, 3.5, k * 0.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#6b5a44'; ctx.fillRect(-1, -3, 2, 7);
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // ---------- 玩法一：慢慢活下去 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, up: false, down: false, kUp: false, kDown: false, cv: 0, poopHeld: false, kPoop: false, demo: false, auto: false, flash: 0, warnT: 0, fastT: 0, result: null, moths: [], drop: 0 });
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(mode) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.auto = mode === 'auto'; cg.demo = mode === 'demo';
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; resetGame(); startGame('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.up = cg.down = cg.kUp = cg.kDown = cg.poopHeld = cg.kPoop = false; cg.cv = 0; cg.result = res;
    document.querySelectorAll('.hold.down').forEach((b) => b.classList.remove('down'));
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(cw / 2, ch * 0.45); fanfare(); cg.flash = 0.5;
      floatText(lvNow().day ? T('🌅 過完一整天！', '🌅 A whole day done!') : lvNow().id === 'poop' ? T('🏠 平安回家！', '🏠 Safely home!') : T('任務完成！', 'Mission complete!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-slothday-stars', best); }
        unlock(['leaf', 'sun', 'eagle', 'poop', 'sleep'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText({ energy: T('🔋 沒電了！', '🔋 Out of energy!'), cold: T('🥶 凍僵了！', '🥶 Frozen stiff!'), eagle: T('🦅 被發現了！', '🦅 Spotted!'), ground: T('🐆 豹貓來了！', '🐆 Ocelot!'), time: T('⏰ 時間到！', '⏰ Time’s up!') }[res], cw / 2, ch * 0.3, true);
      if (!cg.demo) unlock('oops');
    }
    renderPanel();
  }
  function inputDir() { const u = cg.up || cg.kUp || cg.cv > 0, d = cg.down || cg.kDown || cg.cv < 0; return u && !d ? 1 : d && !u ? -1 : 0; }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    for (const m of cg.moths) { m.t += dt; }
    cg.moths = cg.moths.filter((m) => m.t < 3);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto, Lv = lvNow();
    let inp;
    if (auto) inp = M.autopilot(cg.s, cg.lv);
    else inp = { dir: inputDir(), poop: cg.poopHeld || cg.kPoop };
    cg.acc += dt * (cg.auto ? 2 : 1);
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const b = cg.s;
      cg.s = M.step(b, inp, DT, cg.lv);
      const s = cg.s, sx = W.TX, sy = W.sy(s.y);
      if (s.eaten > b.eaten) { ding(); floatText(T('🍃 吃光一叢！', '🍃 Bunch finished!'), sx, sy - 40); for (let i = 0; i < 10; i++) puff(sx + rnd(-30, 30), sy - 30, rnd(-40, 40), rnd(-60, 20), 'leaf', 5, 1.2); }
      const eNow = M.eagleOn(Lv, s.t), eWas = M.eagleOn(Lv, b.t);
      if (eNow && !eWas) { screech(); cg.flash = 0.15; floatText(T('🦅 角鵰來了！慢慢動', '🦅 Eagle! Move slowly'), cw / 2, ch * 0.22, true); buzz(40); }
      if (!eNow && eWas) floatText(T('🦅 飛走了', '🦅 It flew away'), cw / 2, ch * 0.22);
      if (s.sunning && !b.sunning) floatText(T('☀️ 曬太陽，好暖', '☀️ Sunshine, so warm'), sx, sy - 50);
      if (s.Tb >= M.T_DIG0 && b.Tb < M.T_DIG0) floatText(T('🏭 發酵工廠開工！', '🏭 Factory running!'), sx, sy - 60);
      if (s.Tb < M.T_DIG0 && b.Tb >= M.T_DIG0) floatText(T('🥶 發酵工廠停工了', '🥶 Factory stopped'), sx, sy - 60);
      if (s.y < M.GROUND && b.y >= M.GROUND && s.poop) { floatText(T('💩 到地上了！按住便便', '💩 Ground! Hold Poop'), cw / 2, ch * 0.3, true); creak(); }
      if (s.pooped && !b.pooped) { plop(); flutter(); confetti(sx, W.groundY - 10); floatText(T('🥚 蛾在便便裡產卵了！快回樹上', '🥚 Moths laid eggs! Climb back'), cw / 2, ch * 0.3, true); for (let i = 0; i < 6; i++) cg.moths.push({ t: -i * 0.12, a: rnd(6.28) }); }
      if (s.asleep && !b.asleep) { floatText(T('😴 睡著了', '😴 Asleep'), sx, sy - 50); tone('sine', 520, 260, 0.6, 0.05); }
      if (!s.asleep && b.asleep && s.still < 0.1) floatText(T('👀 醒來了', '👀 Awake'), sx, sy - 50);
      if (Lv.day) { const h0 = Math.floor(M.hourAt(b.t)), h1 = Math.floor(M.hourAt(s.t)); if (h0 !== h1 && h1 === 18) floatText(T('🌙 天黑了', '🌙 Night falls'), cw / 2, ch * 0.22); if (h0 !== h1 && h1 === 6) floatText(T('🌅 天亮了', '🌅 Dawn'), cw / 2, ch * 0.22); }
      if (s.res) { finish(s.res); break; }
    }
    const s = cg.s, sp = Math.abs(s.v);
    if (s.bite && Math.floor(time * 4) !== Math.floor((time - dt) * 4)) munch();
    if (sp > 0.05 && Math.floor(time * 2.5) !== Math.floor((time - dt) * 2.5)) creak();
    cg.fastT -= dt;
    if (sp > M.VFAST && cg.fastT <= 0 && cg.stage === 'play') { floatText(T('💨 太快了！好耗電', '💨 Too fast! Draining'), W.TX, W.sy(s.y) - 70); cg.fastT = 2.5; tone('square', 300, 200, 0.15, 0.04); }
    cg.warnT -= dt;
    if ((s.alert > 55 || s.danger > 60 || s.E < 12 || s.Tb < M.T_FREEZE + 1.5) && cg.warnT <= 0 && cg.stage === 'play') { beat(); cg.warnT = 0.9; buzz(30); }
    if (s.asleep && Math.random() < dt * 1.2) puff(W.TX + 22 * W.ss, W.sy(s.y) - 40 * W.ss, 10, -24, 'zzz', 14, 1.6);
    if (s.Tb < M.T_DIG0 - 1.5 && Math.random() < dt * 3) puff(W.TX + rnd(-30, 30), W.sy(s.y) + rnd(-50, 20), 0, 16, 'ice', 3.5, 1);
    updatePlay();
  }

  // ---------- 畫「慢慢活下去」 ----------
  const W = { TX: 0, topY: 0, groundY: 0, U: 1, ss: 1, sy: (y) => y };
  function layout() {
    W.U = clamp(Math.min(cw / 420, ch / 380), 0.68, 1.6); W.ss = 0.72 * W.U;
    W.TX = cw * 0.5; W.topY = narrow ? 104 : 96; W.groundY = ch - 26;
    const top = W.topY, gy = W.groundY; W.sy = (y) => gy - (y / M.H) * (gy - top);
  }
  function nightK(L0, t) {
    if (!L0.day) return 0;
    const h = M.hourAt(t);
    if (h >= 6 && h < 17) return 0; if (h >= 17 && h < 19) return (h - 17) / 2; if (h >= 19 || h < 5) return 1; return 1 - (h - 5);
  }
  function drawScene() {
    const s = cg.s, L0 = lvNow(), t = s.t, nk = nightK(L0, t), sun = M.sunOn(L0, t), sy = W.sy, TX = W.TX, U = W.U;
    // 天空
    const cold = L0.id === 'sun' ? 1 : 0;
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, mix(cold ? '#9fb6c8' : '#6fbfe8', '#0b1430', nk)); g.addColorStop(0.55, mix(cold ? '#c9d6dc' : '#bfe6c9', '#13203a', nk)); g.addColorStop(1, mix('#3d6b3f', '#0c1a14', nk));
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    if (nk > 0.3) { for (let i = 0; i < 40; i++) { const x = (i * 97.3) % cw, y = (i * 53.7) % (ch * 0.45); ctx.globalAlpha = (nk - 0.3) * (0.5 + 0.5 * Math.sin(time * 2 + i)); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1.6, 1.6); } ctx.globalAlpha = 1; text('🌙', cw * 0.78, sy(28), { size: 26, outline: null }); }
    // 太陽、雲
    const sunX = cw * 0.8, sunY = sy(28.4);
    if (!nk || nk < 0.6) {
      const k = sun ? 1 : 0.35;
      const sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 70 * U); sg.addColorStop(0, `rgba(255,250,200,${k})`); sg.addColorStop(0.3, `rgba(255,220,120,${0.6 * k})`); sg.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, 70 * U, 0, 7); ctx.fill();
      if (!sun) { ctx.fillStyle = 'rgba(220,226,232,.92)'; for (const [dx, dy, r] of [[-30, 4, 22], [0, -6, 28], [30, 4, 22], [0, 10, 24]]) { ctx.beginPath(); ctx.arc(sunX + dx * U, sunY + dy * U, r * U, 0, 7); ctx.fill(); } }
    }
    // 遠方的樹
    for (const [k, col, h] of [[0, mix('#4c8a58', '#10261a', nk), 0.42], [1, mix('#2f6e42', '#0a1d12', nk), 0.6]]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, ch);
      for (let x = -40; x <= cw + 40; x += 34) ctx.lineTo(x, ch * h - (Math.sin(x * 0.03 + k * 2) * 0.5 + 0.5) * 50 * U);
      ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    }
    // 晨霧（第 2 關）
    if (cold) { const fg = ctx.createLinearGradient(0, sy(16), 0, ch); fg.addColorStop(0, 'rgba(230,238,242,0)'); fg.addColorStop(1, 'rgba(230,238,242,.55)'); ctx.fillStyle = fg; ctx.fillRect(0, sy(16), cw, ch); }
    // 陽光照到樹冠頂
    if (sun && nk < 0.5) {
      const lg = ctx.createLinearGradient(sunX, sunY, TX, sy(M.CROWN)); lg.addColorStop(0, 'rgba(255,240,170,.55)'); lg.addColorStop(1, 'rgba(255,240,170,.15)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(sunX - 20 * U, sunY); ctx.lineTo(sunX + 20 * U, sunY); ctx.lineTo(TX + 90 * U, sy(M.CROWN)); ctx.lineTo(TX - 90 * U, sy(M.CROWN)); ctx.closePath(); ctx.fill();
    }
    // 地面
    ctx.fillStyle = mix('#5b4630', '#1d150d', nk); ctx.fillRect(0, W.groundY, cw, ch - W.groundY);
    ctx.fillStyle = mix('#3f7d3a', '#0f2412', nk); for (let x = 0; x < cw; x += 26) { ctx.beginPath(); ctx.ellipse(x + 8, W.groundY + 2, 16, 8, 0, Math.PI, 0); ctx.fill(); }
    // 樹幹
    const tw = 20 * U;
    const tg = ctx.createLinearGradient(TX - tw, 0, TX + tw, 0); tg.addColorStop(0, mix('#5a4128', '#1c140c', nk)); tg.addColorStop(0.5, mix('#8a6a44', '#2a1f14', nk)); tg.addColorStop(1, mix('#4e3822', '#18110a', nk));
    ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(TX - tw * 1.4, W.groundY + 4); ctx.lineTo(TX - tw * 0.8, sy(M.H) - 6); ctx.lineTo(TX + tw * 0.8, sy(M.H) - 6); ctx.lineTo(TX + tw * 1.4, W.groundY + 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = mix('#4a3520', '#120c06', nk); ctx.lineWidth = 1.5; for (let i = 0; i < 14; i++) { const yy = W.groundY - i * (W.groundY - sy(M.H)) / 14; ctx.beginPath(); ctx.moveTo(TX - tw * 0.5, yy); ctx.quadraticCurveTo(TX, yy - 6, TX + tw * 0.4, yy - 2); ctx.stroke(); }
    // 樹葉層（14–24 公尺）：後面的大葉子
    const leafy = mix('#2f7a3e', '#0b2212', nk), leafy2 = mix('#3f9a4c', '#0e2a16', nk);
    for (let i = 0; i < 9; i++) { const yy = sy(M.MID + 1 + i * 1.15), side = i % 2 ? -1 : 1; ctx.fillStyle = i % 3 ? leafy : leafy2; ctx.beginPath(); ctx.ellipse(TX + side * (60 + (i % 3) * 18) * U, yy, 74 * U, 22 * U, side * 0.15, 0, 7); ctx.fill(); }
    // 樹冠頂
    ctx.fillStyle = mix(sun ? '#6cc05a' : '#4f9a48', '#12301a', nk); for (let i = 0; i < 7; i++) { const yy = sy(M.H - 0.5 - (i % 3) * 1.6), xx = TX + (i - 3) * 30 * U; ctx.beginPath(); ctx.ellipse(xx, yy, 40 * U, 20 * U, 0, 0, 7); ctx.fill(); }
    // 高度刻度
    for (const [y, lab] of [[M.CROWN, T('☀️ 樹冠頂', '☀️ Treetop')], [M.MID, T('🌿 樹葉層', '🌿 Leafy layer')]]) {
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([5, 6]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(52, sy(y)); ctx.lineTo(cw - 52, sy(y)); ctx.stroke(); ctx.setLineDash([]);
      text(lab, 52, sy(y) - 9, { size: narrow ? 10.5 : 12, color: '#f4fff0', align: 'left' });
    }
    if (L0.goal.back) { ctx.strokeStyle = s.pooped ? '#ffd56a' : 'rgba(255,213,106,.4)'; ctx.setLineDash([8, 5]); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(TX - 80 * U, sy(L0.goal.back)); ctx.lineTo(TX + 80 * U, sy(L0.goal.back)); ctx.stroke(); ctx.setLineDash([]); text(T(`🏠 ${L0.goal.back} 公尺`, `🏠 ${L0.goal.back} m`), TX + 84 * U, sy(L0.goal.back), { size: 12, color: '#ffd56a', align: 'left' }); }
    // 葉子
    s.leaves.forEach((l, i) => drawLeaves(l, i));
    // 便便和蛾
    if (L0.id === 'poop' || s.pooped) {
      if (s.poopT > 0) { const k = clamp(s.poopT / M.POOP_NEED, 0, 1); text('💩', TX + 34 * U, W.groundY - 6, { size: 14 + 12 * k, outline: null }); }
      if (s.pooped) for (let i = 0; i < 3; i++) moth(TX + 30 * U + Math.cos(time * 3 + i * 2) * 14 * U, W.groundY - 14 - Math.abs(Math.sin(time * 2 + i)) * 12, U);
    }
  }
  function drawLeaves(l, i) {
    const sy = W.sy(l.y), side = i % 2 ? -1 : 1, U = W.U, TX = W.TX, k = l.max ? l.left / l.max : 0, near = Math.abs(cg.s.y - l.y) < 1.6;
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 5 * U; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(TX, sy + 6 * U); ctx.lineTo(TX + side * 52 * U, sy - 4 * U); ctx.stroke();
    if (k <= 0) return;
    const n = Math.ceil(7 * k);
    for (let j = 0; j < n; j++) { const a = j * 0.9; ctx.fillStyle = j % 2 ? '#5fc46a' : '#3fa553'; ctx.beginPath(); ctx.ellipse(TX + side * (30 + Math.cos(a) * 16) * U, sy - 6 * U + Math.sin(a * 1.3) * 9 * U, 9 * U, 5 * U, a, 0, 7); ctx.fill(); }
    if (cg.stage === 'play' && !near && Math.sin(time * 5) > 0) { ctx.strokeStyle = 'rgba(255,240,150,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(TX + side * 32 * U, sy - 6 * U, 24 * U, 0, 7); ctx.stroke(); }
    // 剩多少
    ctx.fillStyle = 'rgba(8,14,24,.6)'; rrect(TX + side * 32 * U - 16, sy + 12 * U, 32, 6, 3); ctx.fill(); ctx.fillStyle = '#7cf08f'; rrect(TX + side * 32 * U - 16, sy + 12 * U, 32 * k, 6, 3); ctx.fill();
  }
  /** 角鵰：巡邏的時候在樹冠上面繞圈；失敗時衝下來。 */
  function drawEagle() {
    const L0 = lvNow(), s = cg.s, on = M.eagleOn(L0, s.t), U = W.U;
    const failE = (cg.stage === 'fail' && cg.result === 'eagle');
    if (!on && !failE) {
      const n = M.nextEagle(L0, s.t);
      if (n !== null && n - s.t < 2.5 && cg.stage === 'play') text(T('🦅 角鵰快來了…', '🦅 Eagle coming…'), cw / 2, W.topY - 2, { size: narrow ? 13 : 15, color: '#ffd56a' });
      return null;
    }
    let ex = W.TX + Math.cos(time * 0.9) * cw * 0.3, ey = W.sy(M.H + 1.2) + Math.sin(time * 1.8) * 8 * U;
    if (failE) { const k = clamp(cg.endT * 1.6, 0, 1); ex = lerp(ex, W.TX + 30 * U, k); ey = lerp(ey, W.sy(s.y) - 20 * U, k); }
    // 影子
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(ex + 10, W.sy(M.CROWN + 2), 36 * U, 8 * U, 0, 0, 7); ctx.fill();
    eagle(ex, ey, 0.62 * U * (failE ? 1.3 : 1), time * (failE ? 4 : 8), failE ? 0.4 : 0);
    // 注意度：眼睛圈
    if (on && s.alert > 2) {
      const a = clamp(s.alert / 100, 0, 1), rx = ex, ry = ey + 34 * U;
      ctx.fillStyle = 'rgba(8,14,24,.7)'; ctx.beginPath(); ctx.arc(rx, ry, 15, 0, 7); ctx.fill();
      ctx.strokeStyle = a > 0.6 ? '#ff5a3d' : '#ffd56a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(rx, ry, 15, -Math.PI / 2, -Math.PI / 2 + a * Math.PI * 2); ctx.stroke();
      text('👁', rx, ry + 1, { size: 14, outline: null });
    }
    return { ex, ey };
  }
  function drawOcelot() {
    const s = cg.s, L0 = lvNow(); if (L0.id !== 'poop') return;
    const show = s.danger > 1 || (cg.stage === 'fail' && cg.result === 'ground'); if (!show) return;
    const U = W.U, k = clamp(s.danger / 100, 0, 1), gx = W.TX - (130 - 60 * k) * U, gy = W.groundY - 10;
    ctx.fillStyle = '#244a26'; for (const [dx, r] of [[-26, 22], [0, 28], [26, 22]]) { ctx.beginPath(); ctx.arc(gx + dx * U, gy, r * U, Math.PI, 0); ctx.fill(); }
    const blink = Math.sin(time * 1.3) > 0.95 ? 0.2 : 1;
    ctx.fillStyle = '#ffe14a'; for (const dx of [-8, 8]) { ctx.beginPath(); ctx.ellipse(gx + dx * U, gy - 12 * U, 5 * U, 4 * U * blink, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#111'; for (const dx of [-8, 8]) { ctx.fillRect(gx + dx * U - 1, gy - 15 * U, 2, 6 * U * blink); }
    const rx = gx, ry = gy - 42 * U;
    ctx.fillStyle = 'rgba(8,14,24,.7)'; ctx.beginPath(); ctx.arc(rx, ry, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = k > 0.6 ? '#ff5a3d' : '#ffd56a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(rx, ry, 15, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke();
    text('🐆', rx, ry + 1, { size: 13, outline: null });
  }
  /** 左邊的溫度計：藍色＝凍僵、淺藍＝發酵工廠停工、黃＝慢慢消化、綠＝暖呼呼。 */
  const TMIN = 22, TMAX = 36;
  function drawThermo() {
    const x = 10, w = 28, y0 = W.topY + 6, y1 = ch - 52, s = cg.s;
    const ty = (tc) => y1 - (clamp(tc, TMIN, TMAX) - TMIN) / (TMAX - TMIN) * (y1 - y0);
    ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(x - 4, y0 - 22, w + 8, y1 - y0 + 46, 12); ctx.fill();
    text(T('體溫', 'Body'), x + w / 2, y0 - 11, { size: 10.5, color: '#cfe3f1', outline: null });
    const zones = [[TMIN, M.T_FREEZE, '#2f55b8'], [M.T_FREEZE, M.T_DIG0, '#6fa8ff'], [M.T_DIG0, M.T_DIG1, '#e8c547'], [M.T_DIG1, TMAX, '#3fd17a']];
    ctx.save(); rrect(x, y0, w, y1 - y0, 9); ctx.clip(); ctx.fillStyle = '#0b1220'; ctx.fillRect(x, y0, w, y1 - y0);
    for (const [a, b, col] of zones) { ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fillRect(x + 3, ty(b), w - 6, ty(a) - ty(b) - 1); }
    ctx.globalAlpha = 1; ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; rrect(x, y0, w, y1 - y0, 9); ctx.stroke();
    const my = ty(s.Tb), cold = s.Tb < M.T_DIG0;
    ctx.fillStyle = cold ? '#9fd0ff' : '#ffffff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; rrect(x + w / 2 - 4, my, 8, y1 - my + 6, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w / 2, y1 + 8, 10, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 3, my); ctx.lineTo(x + w + 3, my); ctx.stroke();
    chip(`${s.Tb.toFixed(1)}°`, x + w + 5, my - 11, { size: 12, color: cold ? '#bfe0ff' : '#fff', bg: cold ? 'rgba(30,70,160,.85)' : 'rgba(8,14,24,.8)' });
    text('🏭', x + w / 2, ty(M.T_DIG1 + 1.4), { size: 12, outline: null }); text('🧊', x + w / 2, ty(TMIN + 1.2), { size: 12, outline: null });
  }
  /** 右邊的速度表：綠＝樹懶速度、黃、紅＝太快；角鵰在的時候畫出角鵰線。 */
  function drawSpeed() {
    const w = 26, x = cw - w - 12, y0 = W.topY + 6, y1 = ch - 52, s = cg.s, vm = M.VMAX;
    const ty = (v) => y1 - clamp(v / vm, 0, 1) * (y1 - y0);
    ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(x - 5, y0 - 22, w + 10, y1 - y0 + 46, 12); ctx.fill();
    text(T('速度', 'Speed'), x + w / 2, y0 - 11, { size: 10.5, color: '#cfe3f1', outline: null });
    ctx.save(); rrect(x, y0, w, y1 - y0, 9); ctx.clip(); ctx.fillStyle = '#0b1220'; ctx.fillRect(x, y0, w, y1 - y0);
    for (const [a, b, col] of [[0, M.VSLOW, '#3fd17a'], [M.VSLOW, M.VFAST, '#e8c547'], [M.VFAST, vm, '#e2542a']]) { ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fillRect(x + 3, ty(b), w - 6, ty(a) - ty(b) - 1); }
    ctx.globalAlpha = 1; ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; rrect(x, y0, w, y1 - y0, 9); ctx.stroke();
    const cap = M.vcap(M.warmth(s.Tb));
    if (cap < vm - 0.05) { ctx.fillStyle = 'rgba(120,170,255,.45)'; ctx.fillRect(x + 1, y0 + 1, w - 2, ty(cap) - y0); text('🧊', x + w / 2, (y0 + ty(cap)) / 2, { size: 12, outline: null }); }
    if (M.eagleOn(lvNow(), s.t)) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x - 6, ty(M.VEAGLE)); ctx.lineTo(x + w + 6, ty(M.VEAGLE)); ctx.stroke(); ctx.setLineDash([]); text('🦅', x - 10, ty(M.VEAGLE), { size: 13, outline: null }); }
    const sp = Math.abs(s.v), my = ty(sp);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 7, my); ctx.lineTo(x + 1, my - 6); ctx.lineTo(x + 1, my + 6); ctx.closePath(); ctx.fill();
    ctx.fillRect(x, my - 1.5, w, 3);
    text('🦥', x + w / 2, y1 + 9, { size: 13, outline: null }); text('💨', x + w / 2, y0 + 10, { size: 12, outline: null });
  }
  /** 上面：能量條、時間、目標。 */
  function goalChips() {
    const L0 = lvNow(), s = cg.s, g = L0.goal, out = [];
    if (g.eat) out.push(`🍃 ${Math.min(s.eaten, g.eat)}/${g.eat}${s.eaten >= g.eat ? ' ✓' : ''}`);
    if (g.warm) out.push(`🌡️ ≥${g.warm}°C${s.Tb >= g.warm ? ' ✓' : ''}`);
    if (g.poop) out.push(`💩 ${s.pooped ? '✓' : T('還沒', 'not yet')}`, `🏠 ${g.back}m${s.pooped && s.y >= g.back ? ' ✓' : ''}`);
    if (g.survive) out.push(`😴 ${s.sleepH.toFixed(1)} ${T('小時', 'h')}`);
    return out.join('  ·  ');
  }
  function drawHud() {
    const s = cg.s, L0 = lvNow(), bw = Math.min(narrow ? 150 : 230, cw * 0.42), x = 10, y = 10;
    ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(x, y, bw, 30, 15); ctx.fill();
    text('🔋', x + 16, y + 15.5, { size: 15, outline: null });
    const bx = x + 32, bwi = bw - 74, e = clamp(s.E / 100, 0, 1);
    ctx.fillStyle = '#1b2738'; rrect(bx, y + 9, bwi, 12, 6); ctx.fill();
    ctx.fillStyle = s.E < 15 ? '#ff5a3d' : s.E < 35 ? '#ffd34d' : '#5be28a'; rrect(bx, y + 9, Math.max(6, bwi * e), 12, 6); ctx.fill();
    text(`${Math.round(s.E)}`, x + bw - 20, y + 15.5, { size: 13, outline: null, color: s.E < 15 ? '#ffb4a8' : '#fff' });
    const tStr = L0.day ? `🕐 ${String(Math.floor(M.hourAt(s.t))).padStart(2, '0')}:${String(Math.floor((M.hourAt(s.t) % 1) * 60 / 10) * 10).padStart(2, '0')}` : `⏱ ${Math.max(0, Math.ceil(L0.dur - s.t))} ${T('秒', 's')}`;
    chip(tStr, cw - 62, y + 2, { align: 'right', size: 13, color: !L0.day && L0.dur - s.t < 10 ? '#ffb4a8' : '#fff' });
    const gs = goalChips();
    chip(`🎯 ${gs}`, cw / 2, y + 36, { align: 'center', size: narrow ? 11.5 : 13, color: '#fff3d6' });
    // 第 5 關：一天的時間軸
    if (L0.day) {
      const x0 = 52, x1 = cw - 52, yy = W.topY - 16, Wd = x1 - x0;
      ctx.fillStyle = 'rgba(8,14,24,.6)'; rrect(x0 - 3, yy - 3, Wd + 6, 10, 5); ctx.fill();
      for (let i = 0; i < 48; i++) { const tt = i / 48 * L0.dur, n = nightK(L0, tt); ctx.fillStyle = mix('#ffd56a', '#2a3a7a', n); ctx.fillRect(x0 + i / 48 * Wd, yy, Wd / 48 + 1, 4); }
      for (const [a, b] of L0.eagle) { ctx.fillStyle = '#ff6a4d'; ctx.fillRect(x0 + a / L0.dur * Wd, yy - 1, (b - a) / L0.dur * Wd, 2); }
      const mx = x0 + s.t / L0.dur * Wd; ctx.fillStyle = '#fff'; ctx.fillRect(mx - 1.5, yy - 4, 3, 12);
    }
  }
  /** 畫面上的操作提示。 */
  function drawHint() {
    const s = cg.s, L0 = lvNow(), bottom = ch - 36;
    if (cg.stage === 'ready') {
      const a = 0.6 + 0.4 * Math.sin(time * 4), sy = W.sy(s.y);
      ctx.globalAlpha = a;
      text(T('👆 按住上面：往上爬', '👆 Hold above: climb up'), W.TX, Math.max(W.topY + 20, sy - 70 * W.U), { size: narrow ? 13 : 16, color: '#ffd56a' });
      text(T('👇 按住下面：往下爬', '👇 Hold below: climb down'), W.TX, Math.min(ch - 40, sy + 60 * W.U), { size: narrow ? 13 : 16, color: '#ffd56a' });
      ctx.globalAlpha = 1; return;
    }
    if (cg.stage !== 'play') return;
    const sp = Math.abs(s.v), eag = M.eagleOn(L0, s.t), leaf = M.leafAt(s);
    let msg = null, col = '#ffd56a';
    if (eag && sp > M.VEAGLE) { msg = T('🦅 太快了！放開，停住', '🦅 Too fast! Let go and freeze'); col = '#ff9a6a'; }
    else if (s.y < M.GROUND && s.poop && !s.pooped) msg = T('💩 按住「便便」', '💩 Hold “Poop”');
    else if (s.pooped && s.y < L0.goal.back) msg = T('⬆️ 爬回樹葉層', '⬆️ Climb back to the leaves');
    else if (sp > M.VFAST) { msg = T('💨 太快了，好耗電', '💨 Too fast: draining'); col = '#ff9a6a'; }
    else if (s.Tb < M.T_DIG0 && M.sunOn(L0, s.t) && s.y < M.CROWN) { msg = T('☀️ 好冷！爬到樹冠頂曬太陽', '☀️ Cold! Climb to the sunny top'); col = '#9fd0ff'; }
    else if (leaf && sp > 0.25) msg = T('🍃 放開，停下來吃', '🍃 Let go to stop and eat');
    else if (leaf && s.bite) msg = T('😋 吃吃吃…', '😋 Munch munch…');
    else if (L0.day && M.isNight(L0, s.t) && !s.asleep) msg = T('🌙 在樹葉層停住就會睡著', '🌙 Stay still in the leaves to sleep');
    if (msg) text(msg, cw / 2, bottom - 4, { size: narrow ? 13.5 : 17, color: col });
  }
  function drawGame() {
    screen(); layout();
    const s = cg.s, L0 = lvNow();
    const sx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(sx, shy);
    drawScene();
    // 樹懶
    const fail = cg.stage === 'fail' ? cg.result : null;
    let y = W.sy(s.y) - 4 * W.U, tilt = 0;
    if (fail === 'eagle') { const k = clamp((cg.endT - 0.5) * 1.5, 0, 1); y += k * 40 * W.U; tilt = k * 0.6; }
    if (fail === 'ground') tilt = Math.sin(time * 20) * 0.08;
    const pooping = (cg.poopHeld || cg.kPoop || (cg.demo || cg.auto)) && s.y < M.GROUND && s.poop && !s.pooped && Math.abs(s.v) < 0.2 && cg.stage === 'play';
    sloth(W.TX, y, W.ss, { moving: Math.abs(s.v) > 0.05, phase: s.y * 2.2, sleep: s.asleep, tired: fail === 'energy', cold: clamp((M.T_DIG0 - s.Tb) / 4, 0, 1), algae: s.algae, wiggle: pooping, cap: L0.day, tilt, look: s.bite ? Math.sin(time * 3) * 0.35 : 0 });
    if (fail === 'energy') text('🔋0%', W.TX + 40 * W.U, y - 40 * W.U, { size: 16, color: '#ffb4a8' });
    // 蛾從毛裡飛出來
    for (const m of cg.moths) if (m.t > 0) { const k = m.t / 3; moth(W.TX + Math.cos(m.a) * 20 + Math.sin(time * 6 + m.a) * 10, y - 10 - k * 0 + Math.sin(m.a) * 10 + (W.groundY - y) * Math.min(1, k * 2), W.U * 0.9, 1 - Math.max(0, k - 0.7) * 3); }
    drawEagle(); drawOcelot();
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    drawHud(); drawThermo(); drawSpeed(); drawHint();
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.35)'; ctx.fillRect(0, 0, cw, ch);
      text(L(LEVEL_TEXT[L0.id].name), cw / 2, ch * 0.38, { size: narrow ? 19 : 28, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.38 + (narrow ? 28 : 36), { size: narrow ? 13 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：樹懶研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  const NV = () => VIEW.w < 900;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-slothday-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function wrong() { tone('square', 220, 160, 0.2, 0.05); buzz(30); }
  // 毛裡的農場
  function farmPick(id) {
    if (rs.farmI >= M.FARM.length) return;
    if (id === M.FARM[rs.farmI]) { rs.farmI++; rs.farmWrong = null; ding(); if (id === 'moth') flutter(); if (id === 'down') plop(); if (rs.farmI >= M.FARM.length) setTimeout(() => labCard('farm'), 400); }
    else { rs.farmWrong = id; wrong(); }
    renderPanel();
  }
  const FARM_POS = (n) => (n ? [[310, 170], [500, 330], [310, 490], [120, 330]] : [[640, 140], [860, 320], [640, 500], [420, 320]]);
  function drawFarm() {
    view();
    const n = NV(), W0 = VIEW.w, g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#163a2a'); g.addColorStop(1, '#0c2018'); ctx.fillStyle = g; ctx.fillRect(0, 0, W0, VIEW.h);
    const done = rs.farmI >= M.FARM.length, alg = done ? 1 : rs.farmI / M.FARM.length * 0.6;
    const pos = FARM_POS(n), cx = n ? 310 : 640, cy = 320;
    // 循環的箭頭
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 6; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.ellipse(cx, cy, n ? 190 : 220, 170, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    M.FARM.forEach((id, i) => {
      const [x, y] = pos[i], got = i < rs.farmI;
      ctx.fillStyle = got ? '#2f6b3a' : 'rgba(8,14,24,.7)'; ctx.beginPath(); ctx.arc(x, y, 62, 0, 7); ctx.fill();
      ctx.strokeStyle = got ? '#ffd56a' : 'rgba(255,255,255,.3)'; ctx.lineWidth = 4; ctx.stroke();
      vtext(got ? FARM_TEXT[id].ico : '❔', x, y - 8, { size: 44, outline: null });
      vtext(got ? `${i + 1}` : '', x + 46, y - 46, { size: 26, color: '#ffd56a' });
      if (got && !n) vtext(L(FARM_TEXT[id].name), x, y + 84, { size: 17, color: '#e6f6e8' });
    });
    if (!done) vtext(T(`第 ${rs.farmI + 1} 步是什麼？`, `What is step ${rs.farmI + 1}?`), cx, cy, { size: n ? 26 : 24, color: '#ffd56a' });
    else { sloth(cx, cy + 20, 2.1, { algae: 1 }); for (let i = 0; i < 4; i++) moth(cx + Math.cos(time * 1.5 + i * 1.6) * 80, cy - 10 + Math.sin(time * 2 + i) * 50, 2.2); }
    // 放大鏡：毛裡的裂縫和藻類
    if (!n) {
      const mx = 150, my = 150, r = 105;
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.clip(); ctx.fillStyle = '#e9e1cf'; ctx.fillRect(mx - r, my - r, r * 2, r * 2);
      for (let k = 0; k < 3; k++) { const hx = mx - 70 + k * 70; ctx.fillStyle = '#b59c78'; ctx.fillRect(hx - 18, my - r, 36, r * 2); ctx.fillStyle = '#8a7356'; for (let j = 0; j < 7; j++) { ctx.fillRect(hx - 14, my - r + 12 + j * 30, 28, 4); } ctx.fillStyle = `rgba(70,160,60,${0.25 + alg * 0.7})`; for (let j = 0; j < 7; j++) { ctx.beginPath(); ctx.ellipse(hx, my - r + 14 + j * 30, 12, 3, 0, 0, 7); ctx.fill(); } }
      ctx.restore(); ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.stroke(); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(mx + 74, my + 74); ctx.lineTo(mx + 120, my + 120); ctx.stroke();
      vtext(T('🔍 毛的裂縫裡長藻類', '🔍 Algae in the hair cracks'), mx, my + r + 30, { size: 17, color: '#e6f6e8' });
    }
  }
  // 九節頸椎
  const NECK_GEO = {
    giraffe: { n: 7, a: [0.32, 0.72], b: [0.5, 0.12] },
    human: { n: 7, a: [0.5, 0.56], b: [0.5, 0.38] },
    sloth3: { n: 9, a: [0.5, 0.64], b: [0.5, 0.3] },
  };
  function neckTap() {
    const id = NECK_ORDER[rs.neckI]; if (!id) return;
    const n = NECK_GEO[id].n; if (rs.neckN >= n) return;
    rs.neckN++; pop(440 + rs.neckN * 60, 0.1); buzz(10);
    if (rs.neckN >= n) {
      rs.neckDone[id] = true; ding(); floatText(T(`✅ ${n} 節！`, `✅ ${n} bones!`), cw / 2, ch * 0.3, true);
      setTimeout(() => { if (NECK_ORDER[rs.neckI] === id) { rs.neckI++; rs.neckN = 0; if (rs.neckI >= NECK_ORDER.length) labCard('neck'); else renderPanel(); } }, 1300);
    }
    renderPanel();
  }
  function drawNeck() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h; ctx.fillStyle = '#132538'; ctx.fillRect(0, 0, W0, Hh);
    const id = NECK_ORDER[Math.min(rs.neckI, NECK_ORDER.length - 1)], geo = NECK_GEO[id], done = rs.neckI >= NECK_ORDER.length;
    if (done) {
      NECK_ORDER.forEach((k, i) => { const x = (i + 0.5) * W0 / 3; vtext(NECK_TEXT[k].ico, x, 230, { size: n ? 70 : 90, outline: null }); vtext(L(NECK_TEXT[k].name), x, 330, { size: n ? 24 : 26 }); vtext(T(`${NECK_GEO[k].n} 節`, `${NECK_GEO[k].n} bones`), x, 380, { size: n ? 34 : 36, color: k === 'sloth3' ? '#ffd56a' : '#9ff0b8' }); });
      vtext(T('🎉 長頸鹿和你一樣是 7 節，三趾樹懶有 9 節！', '🎉 Giraffes have 7, like you; three-toed sloths have 9!'), W0 / 2, 520, { size: n ? 22 : 26, color: '#fff3d6' });
      return;
    }
    // 剪影
    const ax = geo.a[0] * W0, ay = geo.a[1] * Hh, bx = geo.b[0] * W0, by = geo.b[1] * Hh;
    ctx.fillStyle = '#2c4a66';
    if (id === 'giraffe') { ctx.beginPath(); ctx.ellipse(ax - 40, ay + 90, 150, 70, 0, 0, 7); ctx.fill(); for (const dx of [-150, -90, 20, 70]) ctx.fillRect(ax - 40 + dx, ay + 130, 22, 150); ctx.lineWidth = 64; ctx.strokeStyle = '#2c4a66'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.beginPath(); ctx.ellipse(bx + 40, by - 10, 60, 30, 0.3, 0, 7); ctx.fill(); }
    else if (id === 'human') { ctx.beginPath(); ctx.arc(bx, by - 70, 70, 0, 7); ctx.fill(); ctx.fillRect(ax - 25, by - 10, 50, ay - by + 20); rrect(ax - 110, ay, 220, 220, 50); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(bx, by - 60, 66, 0, 7); ctx.fill(); ctx.fillRect(ax - 34, by - 10, 68, ay - by + 20); ctx.beginPath(); ctx.ellipse(ax, ay + 110, 120, 120, 0, 0, 7); ctx.fill(); vtext('🦥', bx, by - 60, { size: 80, outline: null }); }
    // 頸椎珠子
    for (let i = 0; i < geo.n; i++) {
      const k = (i + 0.5) / geo.n, x = lerp(ax, bx, k), y = lerp(ay, by, k), lit = i < rs.neckN;
      ctx.fillStyle = lit ? '#fff3d6' : 'rgba(255,255,255,.25)'; ctx.strokeStyle = lit ? '#ffd56a' : 'rgba(255,255,255,.4)'; ctx.lineWidth = 3;
      const r = Math.min(26, Math.hypot(bx - ax, by - ay) / geo.n * 0.42 + 6);
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.25, r, Math.atan2(by - ay, bx - ax) + Math.PI / 2, 0, 7); ctx.fill(); ctx.stroke();
      if (lit) vtext(`${i + 1}`, x, y + 1, { size: 18, color: '#3a2a10', outline: null });
    }
    vtext(`${NECK_TEXT[id].ico} ${L(NECK_TEXT[id].name)}`, n ? W0 / 2 : 170, n ? 40 : 60, { size: n ? 30 : 30, color: '#ffd56a' });
    vtext(T(`數到 ${rs.neckN} 節`, `Counted ${rs.neckN}`), n ? W0 / 2 : 170, n ? 590 : 110, { size: n ? 26 : 24 });
    if (rs.neckN < geo.n) vtext(n ? T('👆 點畫面數一節', '👆 Tap to count') : T('👆 點畫面，一節一節數頸椎', '👆 Tap the screen to count each neck bone'), n ? W0 / 2 : 790, n ? 545 : 600, { size: n ? 24 : 22, color: '#cfe3f1' });
  }
  // 大地懶
  function pickClue(id) { if (!CLUE_TEXT[id]) return; rs.clue = id; if (!rs.clues[id]) { rs.clues[id] = true; ding(); } else pop(600, 0.08); renderPanel(); }
  function giantAnswer(i) { if (rs.giantQ === 0) return; rs.giantQ = i; if (i === 0) setTimeout(() => labCard('giant'), 400); else wrong(); renderPanel(); }
  function drawGiant() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, c = rs.clue;
    if (c === 'size') {
      const g = ctx.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#f3c98a'); g.addColorStop(1, '#d9a35f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W0, Hh);
      const gy = 540, px = n ? 52 : 70;   // 每公尺多少畫面點
      ctx.fillStyle = '#a5743f'; ctx.fillRect(0, gy, W0, Hh - gy);
      // 兩層樓的房子（6 公尺）
      const hx = n ? 30 : 60, hw = 3.2 * px; ctx.fillStyle = '#e9e1d2'; ctx.fillRect(hx, gy - 6 * px, hw, 6 * px); ctx.fillStyle = '#b5493a'; ctx.beginPath(); ctx.moveTo(hx - 12, gy - 6 * px); ctx.lineTo(hx + hw / 2, gy - 7 * px); ctx.lineTo(hx + hw + 12, gy - 6 * px); ctx.fill();
      ctx.fillStyle = '#6aa6d8'; for (const fy of [4.6, 1.8]) for (const fx of [0.5, 1.9]) ctx.fillRect(hx + fx * px, gy - fy * px, 0.8 * px, 1 * px);
      // 大地懶：大約 6 公尺長，四腳著地
      const mx = n ? hx + hw + 40 : hx + hw + 80, mw = 6 * px;
      ctx.fillStyle = '#6b4a2e';
      ctx.beginPath(); ctx.ellipse(mx + mw * 0.45, gy - 1.6 * px, mw * 0.36, 1.35 * px, -0.12, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(mx + mw * 0.12, gy - 1.6 * px); ctx.quadraticCurveTo(mx - 0.1 * px, gy - 0.6 * px, mx, gy); ctx.lineTo(mx + 0.7 * px, gy); ctx.quadraticCurveTo(mx + 0.6 * px, gy - 1 * px, mx + mw * 0.2, gy - 1 * px); ctx.fill();
      ctx.beginPath(); ctx.ellipse(mx + mw * 0.82, gy - 2.6 * px, 0.55 * px, 0.42 * px, -0.4, 0, 7); ctx.fill();
      for (const lx of [0.3, 0.42, 0.62, 0.72]) { ctx.fillRect(mx + mw * lx, gy - 1 * px, 0.36 * px, 1 * px); }
      ctx.strokeStyle = '#efe6d2'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(mx + mw * 0.74 + i * 5, gy - 0.1 * px); ctx.lineTo(mx + mw * 0.74 + i * 5 + 8, gy + 4); ctx.stroke(); }
      // 現在的樹懶、小朋友
      const kx = n ? 520 : mx + mw + 70; ctx.fillStyle = '#2c4a66'; ctx.beginPath(); ctx.arc(kx, gy - 1.15 * px, 0.14 * px, 0, 7); ctx.fill(); rrect(kx - 0.14 * px, gy - 1 * px, 0.28 * px, 1 * px, 6); ctx.fill();
      vtext(T('小朋友', 'Child'), kx, gy + 22, { size: 16, color: '#3a2a10', outline: null });
      if (!n) { sloth(kx + 90, gy - 0.35 * px, 0.4, {}); vtext(T('現在的樹懶', 'Sloth today'), kx + 90, gy + 22, { size: 16, color: '#3a2a10', outline: null }); }
      // 尺
      const ry = gy - 3.6 * px;   // 尺放在大地懶上方，不會被畫面下方的小字擋到
      ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx, ry); ctx.lineTo(mx + mw, ry); ctx.stroke();
      for (let i = 0; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(mx + i * px, ry - 8); ctx.lineTo(mx + i * px, ry + 8); ctx.stroke(); }
      vtext(T('大約 6 公尺長（估計）', 'About 6 m long (estimate)'), mx + mw / 2, ry - 28, { size: 20, color: '#3a2a10', outline: null });
      vtext(T('🦣 大地懶：好幾公噸，跟大象差不多重', '🦣 Giant ground sloth: several tonnes, as heavy as an elephant'), W0 / 2, 48, { size: n ? 21 : 26, color: '#fff' });
      vtext(T('兩層樓', 'Two storeys'), hx + hw / 2, gy - 6 * px - 50, { size: 16, color: '#3a2a10', outline: null });
    } else if (c === 'burrow') {
      ctx.fillStyle = '#b77a45'; ctx.fillRect(0, 0, W0, Hh); ctx.fillStyle = '#7cc0e8'; ctx.fillRect(0, 0, W0, 90); ctx.fillStyle = '#4f8a3a'; ctx.fillRect(0, 86, W0, 16);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? '#a86b3a' : '#c98a52'; ctx.beginPath(); ctx.arc((i * 137) % W0, 120 + (i * 71) % 500, 10 + (i % 4) * 6, 0, 7); ctx.fill(); }
      // 地道
      ctx.fillStyle = '#3b2414'; ctx.beginPath(); ctx.moveTo(40, 300); ctx.bezierCurveTo(250, 230, 500, 420, W0 - 40, 330); ctx.lineTo(W0 - 40, 480); ctx.bezierCurveTo(500, 560, 250, 380, 40, 450); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d9a06a'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const x = 90 + i * (W0 - 180) / 14, y = 330 + Math.sin(i) * 30; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * 9, y); ctx.lineTo(x + k * 9 + 14, y + 40); ctx.stroke(); } }
      ctx.fillStyle = '#2c4a66'; const px2 = n ? 300 : 520; ctx.beginPath(); ctx.arc(px2, 380, 14, 0, 7); ctx.fill(); rrect(px2 - 12, 394, 24, 60, 6); ctx.fill();
      vtext(T('🕳️ 巴西的古地道：牆上有爪痕', '🕳️ Ancient tunnels in Brazil with claw marks'), W0 / 2, 48, { size: n ? 22 : 26, color: '#fff' });
      vtext(T('可能是大地懶或巨大犰狳挖的，大人站得進去！', 'Maybe dug by giant sloths or giant armadillos: big enough for a grown-up!'), W0 / 2, 600, { size: n ? 18 : 22, color: '#fff3d6' });
    } else {
      ctx.fillStyle = '#efe9dc'; ctx.fillRect(0, 0, W0, Hh);
      for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(200,190,170,.35)'; ctx.beginPath(); ctx.arc((i * 151) % W0, (i * 89) % Hh, 3, 0, 7); ctx.fill(); }
      const path = []; for (let i = 0; i < 6; i++) path.push([90 + i * (n ? 70 : 120), 380 - i * 18 + (i % 2) * 40]);
      path.forEach(([x, y], i) => {
        ctx.fillStyle = '#b8aa90'; ctx.beginPath(); ctx.ellipse(x, y, 44, 26, -0.2, 0, 7); ctx.fill();
        ctx.fillStyle = '#8d7f66'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(x + 40, y - 14 + k * 12, 7, 4, 0, 0, 7); ctx.fill(); }
        if (i >= 1 && i <= 4) { ctx.fillStyle = '#6b5d48'; ctx.beginPath(); ctx.ellipse(x - 4, y, 14, 7, -0.2, 0, 7); ctx.fill(); for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + 10, y - 8 + k * 4, 2, 0, 7); ctx.fill(); } }
      });
      // 揮爪的圈
      const cx = n ? 470 : 860, cy = 260; ctx.strokeStyle = '#8d7f66'; ctx.lineWidth = 3; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(cx, cy, 80, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; ctx.fillStyle = '#b8aa90'; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 80, cy + Math.sin(a) * 80, 22, 13, a, 0, 7); ctx.fill(); }
      vtext(T('站起來揮爪！', 'Reared up!'), cx, cy, { size: 18, color: '#5a4a30', outline: null });
      vtext(T('👣 白沙國家公園：人的腳印在大地懶的腳印裡面', '👣 White Sands: human prints inside giant sloth prints'), W0 / 2, 48, { size: n ? 20 : 25, color: '#3a2a10', outline: 'rgba(255,255,255,.7)' });
      vtext(T('至少一萬一千七百年前的冰河時期末期', 'At least 11,700 years ago, at the end of the Ice Age'), W0 / 2, 600, { size: n ? 18 : 22, color: '#3a2a10', outline: 'rgba(255,255,255,.7)' });
    }
  }
  // 迷思破解
  function mythAnswer(yes) {
    const it = M.MYTHS[rs.mythI]; if (!it) return;
    if (yes === it.ok) { rs.mythI++; rs.mythWrong = null; ding(); if (rs.mythI >= M.MYTHS.length) setTimeout(() => labCard('myth'), 400); }
    else { rs.mythWrong = it.id; wrong(); }
    renderPanel();
  }
  function drawMyth() {
    view();
    const n = NV(), W0 = VIEW.w, g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#2a5a3a'); g.addColorStop(1, '#16301f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W0, VIEW.h);
    const done = rs.mythI >= M.MYTHS.length, it = M.MYTHS[Math.min(rs.mythI, M.MYTHS.length - 1)];
    const tx = n ? W0 / 2 : 280, ty = n ? 330 : 360;
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(tx - 14, 0, 28, VIEW.h);
    sloth(tx, ty, n ? 3.2 : 4, { algae: 0.5, sleep: !done && it.id === 'sleep20', look: Math.sin(time) * 0.15 });
    if (done) { vtext(T('🎉 迷思全破解！', '🎉 All myths busted!'), n ? W0 / 2 : 700, n ? 80 : 300, { size: 34, color: '#fff' }); return; }
    const qx = n ? W0 / 2 : 700;
    vtext(T('對還是錯？', 'True or false?'), qx, n ? 50 : 200, { size: n ? 28 : 28, color: '#ffd56a' });
    vtext(`${MYTH_TEXT[it.id].ico}`, qx, n ? 560 : 290, { size: 60, outline: null });
    const q = L(MYTH_TEXT[it.id].q); const lines = wrapText(q, n ? 14 : 16, lang);
    lines.forEach((ln, i) => vtext(ln, qx, (n ? 100 : 370) + i * 38, { size: n ? 28 : 28, color: '#fff' }));
    vtext(`${rs.mythI + 1} / ${M.MYTHS.length}`, qx, n ? 610 : 500, { size: 20, color: '#cfe3f1', outline: null });
  }
  function wrapText(str, nZh, en) {
    if (!en) { const out = []; for (let i = 0; i < str.length; i += nZh) out.push(str.slice(i, i + nZh)); return out; }
    const words = str.split(' '), out = []; let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > nZh * 1.8) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }
    if (cur.trim()) out.push(cur.trim()); return out;
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s, sp = Math.abs(s.v), eag = M.eagleOn(lv, s.t);
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>按一下、放一下</b>，速度留在綠色；角鵰來了就<b>停住</b>，冷了就去<b>曬太陽</b>。換你！', 'See? <b>Press, let go, press again</b> to keep the speed green; <b>freeze</b> when the eagle comes and <b>sunbathe</b> when cold. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：樹懶的危機！', ' You got a <b>collector card</b>: sloth in trouble!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>按一下就放開</b>，讓速度留在綠色；到葉子旁邊停下來吃。', 'Watch the Captain: <b>press briefly and let go</b> to keep the speed green, and stop beside the leaves to eat.');
    if (eag && sp > M.VEAGLE) return T('<b>角鵰在看！</b>放開，讓樹懶停住。不動的樹懶看起來像一團枯葉。', '<b>The eagle is watching!</b> Let go and freeze. A still sloth looks like a clump of dead leaves.');
    if (eag) return T('<b>角鵰在天上繞圈。</b>慢慢動（速度在 🦅 線以下），或乾脆停住，牠就看不出來。', '<b>The eagle is circling.</b> Move slowly (below the 🦅 line) or keep still and it cannot tell you are there.');
    if (s.y < M.GROUND && s.poop) return T('<b>到地上了！</b>按住「💩 便便」，跳一段便便舞。動作要快，豹貓在附近！', '<b>On the ground!</b> Hold “💩 Poop” and do the poop dance. Be quick: an ocelot is nearby!');
    if (s.pooped && s.y < lv.goal.back) return T('<b>便便完成！</b>蛾在便便裡產卵了。現在爬回樹上，地上太危險！', '<b>Done!</b> The moths have laid their eggs in the dung. Now climb back up: the ground is dangerous!');
    if (s.E < 15) return T('<b>電快沒了！</b>放開、停下來省電，肚子裡的葉子會慢慢變成能量。', '<b>Battery nearly empty!</b> Let go and stop to save energy: the leaves in your tummy will slowly turn into energy.');
    if (s.Tb < M.T_DIG0) return T('<b>好冷！</b>發酵工廠停工了，肌肉也變慢。爬到<b>樹冠頂</b>曬太陽！', '<b>So cold!</b> The fermentation factory has stopped and your muscles are slow. Climb to <b>the treetop</b> to sunbathe!');
    if (sp > M.VFAST) return T('<b>太快了！</b>速度加倍，每秒用掉的能量變成四倍。樹懶的祕訣是<b>慢</b>。', '<b>Too fast!</b> Double the speed costs four times the energy per second. A sloth’s secret is to be <b>slow</b>.');
    if (s.bite) return T('<b>嚼嚼嚼…</b>葉子進到肚子裡，要靠<b>溫暖的發酵工廠</b>慢慢消化，好幾天才消化完。', '<b>Munch munch…</b> The leaves go into the stomach, where a <b>warm fermentation factory</b> digests them slowly over several days.');
    if (lv.day && s.asleep) return T(`<b>呼～</b>睡著了，耗電變少。今天睡了 ${s.sleepH.toFixed(1)} 小時。`, `<b>Zzz…</b> Asleep, using less energy. Slept ${s.sleepH.toFixed(1)} hours today.`);
    if (lv.day && M.isNight(lv, s.t)) return T('天黑了，角鵰也睡了。在<b>樹葉層</b>停住就會睡著；睡太多可不像野生樹懶喔！', 'Night has fallen and the eagle is asleep too. Keep still in the <b>leafy layer</b> to sleep, but too much sleep is not how wild sloths live!');
    if (lv.day) return T('白天要<b>曬太陽、吃葉子</b>，也要小心角鵰（上面的紅色時段）。', 'By day <b>sunbathe and eat leaves</b>, and watch out for the eagle (the red times at the top).');
    if (sp > 0.05) return T('很好，<b>慢慢爬</b>。放開就會停住，掛著幾乎不用出力。', 'Good, <b>climb slowly</b>. Let go to stop: hanging on takes almost no effort.');
    return T('<b>按住往上或往下</b>，到發亮的葉子旁邊停下來吃。', '<b>Hold up or down</b> and stop beside the glowing leaves to eat.');
  }
  function clearTalk(id) {
    const s = cg.s;
    return {
      leaf: T('<b>吃飽了！</b>葉子熱量很低，所以樹懶<b>動得少、動得慢</b>。科學家測到三趾樹懶每天花的能量，是不冬眠的哺乳動物裡最少的！', '<b>Breakfast done!</b> Leaves are low in energy, so sloths <b>move little and slowly</b>. Scientists found three-toed sloths use less energy each day than any other mammal that is not hibernating!'),
      sun: T('<b>暖呼呼！</b>樹懶的體溫會跟著天氣變，冷的時候爬到陽光下曬太陽。太陽不能當飯吃，但讓<b>發酵工廠</b>開工、肌肉變快。', '<b>Toasty!</b> A sloth’s temperature follows the weather, so on cold mornings it climbs into the sun. Sunshine is not food, but it gets the <b>fermentation factory</b> running and the muscles moving.'),
      eagle: T('<b>角鵰沒發現你！</b>角鵰最會抓「在動的東西」。慢慢動、停住，加上毛裡綠綠的藻類，樹懶就像一團枯葉。', '<b>The eagle never saw you!</b> Eagles are best at catching moving things. Moving slowly or freezing, plus the green algae in its fur, makes a sloth look like a clump of dead leaves.'),
      poop: T('<b>平安回家！</b>三趾樹懶大約一週下樹一次便便，很危險，但蛾在便便裡產卵，長大後飛回樹懶的毛裡，毛裡的藻類就長得更好。', '<b>Safely home!</b> Three-toed sloths climb down about once a week to poop. It is risky, but moths lay eggs in the dung and the grown moths fly back to the fur, helping the algae there grow.'),
      day: T(`<b>過完一整天！</b>你睡了 <b>${s.sleepH.toFixed(1)} 小時</b>。2008 年的腦波研究發現，野生樹懶一天大約只睡 <b>9.6 小時</b>，動物園裡的卻睡將近 16 小時。樹懶不是懶，是很警覺！`, `<b>A whole day done!</b> You slept <b>${s.sleepH.toFixed(1)} hours</b>. The 2008 brain-wave study found wild sloths sleep only about <b>9.6 hours</b> a day, while zoo sloths sleep nearly 16. Sloths are not lazy: they are alert!`),
    }[id];
  }
  function fixTalk() {
    const r = cg.result, lv = lvNow();
    if (r === 'energy') return T('改進：<b>按一下就放開</b>，讓速度留在綠色。同樣的路，慢慢爬花的能量少很多。', 'Fix: <b>press briefly and let go</b> to keep the speed green. The same climb costs much less energy when slow.');
    if (r === 'cold') return T('改進：<b>先爬到樹冠頂曬太陽</b>。冷的時候可以爬快一點（黃色），太陽一照就暖了。', 'Fix: <b>climb to the sunny treetop first</b>. When it is cold, it is fine to go a bit faster (yellow); the sun warms you quickly.');
    if (r === 'eagle') return T('改進：角鵰來的時候<b>放開，停住不動</b>，速度要在 🦅 線以下。葉子旁邊停住也能邊吃邊躲。', 'Fix: when the eagle comes, <b>let go and freeze</b>; keep your speed below the 🦅 line. You can hide while eating beside the leaves.');
    if (r === 'ground') return T('改進：快到地面時<b>爬快一點</b>，一到地上馬上按住「💩」，便便完<b>立刻往上爬</b>。', 'Fix: <b>speed up</b> near the ground, hold “💩” as soon as you land, and <b>climb straight back up</b> afterwards.');
    return lv.goal.poop ? T('改進：別在半路停太久，<b>一路往下</b>，便便完再回來。', 'Fix: do not stop halfway: <b>keep going down</b>, poop, then come back.') : T('改進：先去發亮的地方，<b>路上不要停太久</b>。', 'Fix: head straight for the glowing spots and <b>do not dawdle</b>.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'farm') {
      if (rs.farmI >= M.FARM.length) return T('<b>三方契約完成！</b>樹懶下樹便便→蛾在便便裡產卵→小蛾長大飛回毛裡→蛾帶來養分，毛裡的藻類長得更好，樹懶變得綠綠的。科學家還在樹懶毛裡找到能對付瘧疾寄生蟲、細菌的<b>真菌</b>，可能是新藥的寶庫！', '<b>The three-way deal is complete!</b> The sloth climbs down to poop → moths lay eggs in the dung → young moths fly up into the fur → the moths bring nutrients and the algae grow, turning the sloth green. Scientists have even found <b>fungi</b> in sloth fur that fight malaria parasites and bacteria: a possible treasure chest of new medicines!');
      if (rs.farmWrong) return T(`不是這一步喔。想一想：蛾寶寶要在哪裡長大？第 ${rs.farmI + 1} 步是什麼？`, `Not that one. Think: where do baby moths grow up? What is step ${rs.farmI + 1}?`);
      return T('樹懶的毛有裂縫，綠色的<b>藻類</b>住在裡面，還有很多<b>蛾</b>。點下面的卡片，照順序排出這個<b>「三方契約」</b>的循環！', 'Sloth hairs have cracks where green <b>algae</b> live, along with lots of <b>moths</b>. Tap the cards below to put this <b>three-way deal</b> in order!');
    }
    if (st === 'neck') {
      if (rs.neckI >= NECK_ORDER.length) return T('<b>答對了！</b>幾乎所有哺乳動物都是 7 節頸椎，連長頸鹿也一樣，只是每一節很長。三趾樹懶有 <b>8 到 9 節</b>，頭可以轉很大一圈，<b>身體不動就吃得到葉子</b>，又省了能量！', '<b>Right!</b> Nearly all mammals have 7 neck bones, giraffes included; theirs are just very long. Three-toed sloths have <b>8 or 9</b>, so they can turn their heads a long way and <b>reach leaves without moving their bodies</b>, saving energy again!');
      const id = NECK_ORDER[rs.neckI];
      if (id === 'giraffe') return T('長頸鹿的脖子那麼長，有幾節頸椎？<b>點畫面</b>，一節一節數數看！', 'A giraffe’s neck is so long: how many neck bones does it have? <b>Tap the screen</b> to count them one by one!');
      if (id === 'human') return T('長頸鹿是 7 節！那你呢？數數看人的頸椎。', 'The giraffe has 7! What about you? Count a human’s neck bones.');
      return T('人也是 7 節，大部分哺乳動物都一樣。那<b>三趾樹懶</b>呢？', 'Humans have 7 too, like most mammals. What about the <b>three-toed sloth</b>?');
    }
    if (st === 'giant') {
      if (rs.giantQ === 0) return T('<b>沒錯！</b>白沙的腳印裡，人一步一步<b>踩在大地懶的腳印裡</b>跟著牠；大地懶站起來、轉圈揮爪，像在保護自己。科學家認為這可能是一場<b>狩獵</b>，大地懶後來在冰河時期末滅絕了。', '<b>Exactly!</b> At White Sands a person walked <b>inside the giant sloth’s footprints</b>, following it, and the sloth reared up and swung round with its claws as if defending itself. Scientists think it may have been a <b>hunt</b>; giant ground sloths died out at the end of the Ice Age.');
      if (rs.giantQ !== null) return T('再看一次「👣 白沙腳印」：小小的人腳印在哪裡？大地懶的腳印怎麼排？', 'Look again at “👣 White Sands tracks”: where are the small human prints? How are the sloth prints arranged?');
      if (Object.keys(rs.clues).length >= 3) return T('三個線索都看過了！白沙的腳印告訴我們什麼故事？', 'You have seen all three clues! What story do the White Sands footprints tell?');
      return T('樹懶的祖先是<b>冰河時期的巨獸</b>！點下面三個線索，看看大地懶有多大、留下了什麼。', 'Sloths’ relatives included <b>Ice Age giants</b>! Tap the three clues below to see how big giant ground sloths were and what they left behind.');
    }
    if (rs.mythI >= M.MYTHS.length) return T('<b>全部破解！</b>樹懶不懶：慢是為了<b>省能量、躲老鷹</b>。野生樹懶一天只睡大約 9.6 小時，掛著不太費力，還會游泳。', '<b>All busted!</b> Sloths are not lazy: slowness <b>saves energy and hides them from eagles</b>. Wild sloths sleep only about 9.6 hours a day, hang on with little effort and can swim.');
    if (rs.mythWrong) return L(MYTH_TEXT[rs.mythWrong].why) + T(' 再選一次。', ' Try again.');
    if (rs.mythI > 0) return L(MYTH_TEXT[M.MYTHS[rs.mythI - 1].id].why);
    return T('大家都說樹懶很懶、一直在睡覺。是真的嗎？一題一題判斷<b>對還是錯</b>！', 'People say sloths are lazy and sleep all the time. Is that true? Decide <b>true or false</b> for each one!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('樹懶收集卡', 'Sloth cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) {
    return { leaf: T('速度沒有變紅', 'never hit red speed'), sun: T('體溫沒掉到 26.5°C 以下', 'never colder than 26.5°C'), eagle: T('角鵰的注意不到一半', 'eagle alert under half'), poop: T('豹貓的注意不到 60%', 'ocelot alert under 60%'), day: T('睡 8 到 11.5 小時（像野生樹懶）', 'sleep 8 to 11.5 hours (like a wild sloth)') }[M.level(lv).id];
  }
  function ledgerHtml() {
    const s = cg.s, keys = [['sleep', '#5b6fd6', '😴', ['睡覺', 'Sleep']], ['rest', '#6fa0b8', '🧘', ['醒著休息', 'Awake, resting']], ['eat', '#4fae5a', '🍃', ['吃', 'Eating']], ['sun', '#f2c94c', '☀️', ['曬太陽', 'Sunbathing']], ['move', '#ff8a3d', '🦥', ['爬', 'Climbing']]];
    const tot = keys.reduce((a, [k]) => a + s.led[k], 0) || 1;
    return `<div class="ledger"><div class="bar">${keys.map(([k, col]) => `<i style="width:${(s.led[k] / tot * 100).toFixed(1)}%;background:${col}"></i>`).join('')}</div>
      <ul>${keys.map(([k, col, ico, nm]) => `<li><i style="background:${col}"></i>${ico} ${L(nm)} <b>${s.led[k].toFixed(1)}</b> ${T('小時', 'h')}</li>`).join('')}</ul>
      <div class="cmp"><span>😴 ${T('你', 'You')} <b>${s.sleepH.toFixed(1)}</b></span><span>🌳 ${T('野生樹懶', 'Wild sloth')} <b>${M.SLEEP_WILD}</b></span><span>🏠 ${T('動物園', 'Zoo')} <b>${M.SLEEP_ZOO}</b></span></div>
      <p class="small">🔋 ${T(`能量帳：花掉 ${Math.round(s.spent)}、葉子補回 ${Math.round(s.gained)}`, `Energy ledger: spent ${Math.round(s.spent)}, leaves gave back ${Math.round(s.gained)}`)}</p></div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦥 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>🔋 ${T('能量', 'Energy')}</span><b id="m-e">0</b></div>
            <div class="meter"><span>🌡️ ${T('體溫', 'Body temp')}</span><b id="m-t">0</b></div>
            <div class="meter"><span>🍃 ${T('肚子', 'Tummy')}</span><b id="m-g">0</b></div>
            <div class="meter"><span>🎯 ${T('目標', 'Goal')}</span><b id="m-goal" class="goal">-</b></div>
          </div>
          <div class="pad2">
            <button class="cta hold mv" id="down" type="button" ${auto ? 'disabled' : ''}>⬇️ ${T('按住往下', 'Hold: down')}</button>
            <button class="cta hold mv" id="up" type="button" ${auto ? 'disabled' : ''}>⬆️ ${T('按住往上爬', 'Hold: climb up')}</button>
          </div>
          ${Lv.goal.poop ? `<button class="cta hold poopbtn" id="poop" type="button" disabled>💩 ${T('按住：便便', 'Hold: poop')}</button>` : ''}
          <p class="keys">${T('也可以按住畫面（樹懶上面＝往上、下面＝往下）。鍵盤：↑ ↓', 'You can also hold the screen (above the sloth = up, below = down). Keyboard: ↑ ↓')}${Lv.goal.poop ? T('，P 便便', ', P to poop') : ''}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : Lv.day ? T('活過一整天！', 'You lived a whole day!') : T('任務完成！', 'Mission complete!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ 能量剩 ${M.STAR_E[cg.lv]} 以上（你剩 ${Math.round(cg.s.E)}）　★ ${starRule(cg.lv)}`, `★ Clear　★ At least ${M.STAR_E[cg.lv]} energy left (you had ${Math.round(cg.s.E)})　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}
            ${Lv.day ? ledgerHtml() : ''}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：樹懶研究站 →', 'Next: the sloth lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#up'), (on) => { cg.up = on; });
      bindHold($('#down'), (on) => { cg.down = on; });
      bindHold($('#poop'), (on) => { cg.poopHeld = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'farm') {
        body = rs.farmI < M.FARM.length ? `<div class="scenes two-col" role="group" aria-label="${T('循環的步驟', 'Steps of the cycle')}">${FARM_SHUFFLE.map((id) => { const used = M.FARM.indexOf(id) < rs.farmI; return `<button type="button" data-farm="${id}" class="${used ? 'done' : rs.farmWrong === id ? 'bad' : ''}" ${used ? 'disabled' : ''}><span class="big">${FARM_TEXT[id].ico}</span><span>${L(FARM_TEXT[id].name)}</span></button>`; }).join('')}</div>` : '';
      } else if (st === 'neck') {
        body = rs.neckI < NECK_ORDER.length ? `<div class="scenes" role="group" aria-label="${T('動物', 'Animals')}">${NECK_ORDER.map((id, i) => `<button type="button" class="${rs.neckDone[id] ? 'done' : ''}" aria-pressed="${rs.neckI === i}" disabled><span class="big">${NECK_TEXT[id].ico}</span><span>${L(NECK_TEXT[id].name)}${rs.neckDone[id] ? ` ${NECK_GEO[id].n}` : ''}</span></button>`).join('')}</div>
          <button class="cta small" id="count" type="button">👆 ${T('數一節', 'Count one')}</button>` : '';
      } else if (st === 'giant') {
        body = `<div class="scenes" role="group" aria-label="${T('線索', 'Clues')}">${M.CLUES.map((id) => `<button type="button" data-clue="${id}" aria-pressed="${rs.clue === id}" class="${rs.clues[id] ? 'done' : ''}"><span class="big">${CLUE_TEXT[id].ico}</span><span>${L(CLUE_TEXT[id].name)}</span></button>`).join('')}</div>
          ${Object.keys(rs.clues).length >= 3 ? `<fieldset class="quiz"><legend><i>?</i>${T('白沙的腳印告訴我們什麼？', 'What do the White Sands footprints tell us?')}</legend>
            ${[[0, T('🧍 人跟著大地懶的腳印走，大地懶站起來揮爪', '🧍 A person followed in the sloth’s footprints, and the sloth reared up and swung its claws')], [1, T('🏃 大地懶在追人', '🏃 The giant sloth was chasing people')], [2, T('🤝 人和大地懶一起散步', '🤝 People and the sloth went for a walk together')]].map(([i, tx]) => `<button type="button" data-gq="${i}" class="${rs.giantQ === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.giantQ === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>` : ''}`;
      } else {
        body = rs.mythI < M.MYTHS.length ? `<div class="two-btn"><button class="cta small yes" id="my" type="button">✅ ${T('對', 'True')}</button><button class="cta small no" id="mn" type="button">❌ ${T('錯', 'False')}</button></div>` : '';
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('farm') ? 'done' : ''}">${T('排出毛裡農場的循環', 'Put the fur-farm cycle in order')}</li>
          <li class="${done('neck') ? 'done' : ''}">${T('數長頸鹿、人和樹懶的頸椎', 'Count the neck bones of a giraffe, a human and a sloth')}</li>
          <li class="${done('giant') ? 'done' : ''}">${T('看完三個大地懶線索，答出白沙之謎', 'Check three giant-sloth clues and solve the White Sands puzzle')}</li>
          <li class="${done('myth') ? 'done' : ''}">${T('破解五個樹懶迷思', 'Bust five sloth myths')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>樹懶博士</b>。<a href="${C.podcast.url}">聽 EP.198</a> 聽更多從巨獸到隱士的故事。`, `All four stations done! You are a <b>sloth doctor</b>. <a href="${C.podcast.url}">Listen to EP.198</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-farm]').forEach((b) => { b.onclick = () => farmPick(b.dataset.farm); });
      panel.querySelectorAll('[data-clue]').forEach((b) => { b.onclick = () => pickClue(b.dataset.clue); });
      panel.querySelectorAll('[data-gq]').forEach((b) => { b.onclick = () => giantAnswer(+b.dataset.gq); });
      $('#count')?.addEventListener('click', neckTap);
      $('#my')?.addEventListener('click', () => mythAnswer(true));
      $('#mn')?.addEventListener('click', () => mythAnswer(false));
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
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (el.disabled) return; set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let gameKey = '', labKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow();
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    set('#m-e', `${Math.round(s.E)}`, s.E < 15 ? 'hot' : s.E >= 40 ? 'ok' : '');
    set('#m-t', `${s.Tb.toFixed(1)}°C`, s.Tb < M.T_DIG0 ? 'cold' : s.Tb >= M.T_DIG1 ? 'ok' : '');
    set('#m-g', `${Math.round(s.gut)}% ${s.Tb < M.T_DIG0 ? T('停工', 'stopped') : s.gut > 0.5 ? T('發酵中', 'fermenting') : ''}`.trim(), s.Tb < M.T_DIG0 ? 'cold' : '');
    set('#m-goal', goalChips(), 'goal');
    const pb = $('#poop'); if (pb) { const dis = cg.demo || cg.auto || !(s.y < M.GROUND && s.poop && !s.pooped); if (pb.disabled !== dis) { pb.disabled = dis; if (dis) { cg.poopHeld = false; pb.classList.remove('down'); } } pb.classList.toggle('alert', !dis && !cg.poopHeld); }
    const eag = M.eagleOn(Lv, s.t), sp = Math.abs(s.v);
    $('#up')?.classList.toggle('warn', (eag && sp > M.VEAGLE) || sp > M.VFAST);
    $('#down')?.classList.toggle('warn', (eag && sp > M.VEAGLE) || sp > M.VFAST);
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：樹懶在 ${s.y.toFixed(0)} 公尺，能量 ${Math.round(s.E)}，體溫 ${s.Tb.toFixed(1)} 度。`, `${L(LEVEL_TEXT[Lv.id].name)}: sloth at ${s.y.toFixed(0)} m, energy ${Math.round(s.E)}, body ${s.Tb.toFixed(1)} degrees.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`樹懶研究站：${L(ST_TEXT[rs.st].name)}`, `Sloth lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('從巨獸到隱士', 'From giants to hermits')}</p>
          <h1>${T('樹懶的<em>慢慢生存術</em>', 'The sloth’s <em>slow survival guide</em>')}</h1>
          <p class="sub">${T('樹懶不是懶，是超級省電！換你當一隻三趾樹懶：慢慢爬才不會沒電、不會被角鵰看到，冷了去曬太陽，一週一次冒險下樹便便。', 'Sloths are not lazy: they are energy-saving champions! Be a three-toed sloth: climb slowly so you do not run out of energy or catch an eagle’s eye, sunbathe when cold, and risk a trip to the ground once a week to poop.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🦥 ${T('慢慢活下去', 'Slow survival')}<small>${T('省電、曬太陽、躲角鵰、便便、一整天', 'Energy, sun, eagle, poop, a whole day')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('樹懶研究站', 'Sloth lab')}<small>${T('毛裡農場、頸椎、大地懶、迷思', 'Fur farm, neck, giant sloths, myths')}</small></span></button>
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
          <h2>${T('慢吞吞的三個祕密', 'Three secrets of being slow')}</h2>
          <div class="steps">
            <article><div class="ico">🔋</div><h3>${T('超級省電', 'Energy-saving champion')}</h3><p>${T('樹懶吃的葉子<b>熱量很低</b>又難消化，牠的胃像<b>發酵工廠</b>，一頓葉子要好幾天才消化完。所以牠動得少、動得慢；速度加倍，每秒花的能量大約變四倍。2016 年的研究發現，三趾樹懶每天花的能量是<b>不冬眠的哺乳動物裡最少的</b>。', 'Sloths eat leaves that are <b>low in energy</b> and hard to digest, and their stomach is a <b>fermentation factory</b> that takes days to process a meal. So they move little and slowly; doubling the speed roughly quadruples the energy used each second. A 2016 study found three-toed sloths use <b>less energy per day than any other non-hibernating mammal</b>.')}</p></article>
            <article><div class="ico">☀️</div><h3>${T('跟著太陽調體溫', 'Warmed by the sun')}</h3><p>${T('樹懶的<b>體溫會跟著天氣變</b>，冷的時候新陳代謝變慢，要爬到樹冠<b>曬太陽</b>。慢慢動、停住不動，再加上毛裡綠綠的<b>藻類</b>，讓最會抓「在動的東西」的<b>角鵰</b>很難發現牠。', 'A sloth’s <b>body temperature follows the weather</b>; when cold its metabolism slows and it climbs up to <b>sunbathe</b>. Moving slowly, freezing and the green <b>algae</b> in its fur make it hard for the <b>harpy eagle</b>, which hunts things that move, to spot it.')}</p></article>
            <article><div class="ico">💩</div><h3>${T('一週一次的冒險', 'A weekly adventure')}</h3><p>${T('三趾樹懶大約<b>一週下樹一次</b>便便，地上很危險。蛾在便便裡產卵，長大後飛回樹懶的毛裡，讓毛裡的藻類長得更好，像一座<b>移動的農場</b>。牠的祖先<b>大地懶</b>有 6 公尺長，冰河時期末期和人類相遇。', 'Three-toed sloths climb down <b>about once a week</b> to poop, and the ground is dangerous. Moths lay eggs in the dung and later fly back into the fur, helping the algae there grow: a <b>moving farm</b>. Their relatives, the <b>giant ground sloths</b>, were 6 metres long and met humans at the end of the Ice Age.')}</p></article>
          </div>
          <p class="more">${T('樹懶是野生動物，看到牠們不要抱、不要餵，也不要買寵物樹懶或跟樹懶拍照，這會讓牠們很緊張。', 'Sloths are wild animals. Do not hug or feed them, buy them as pets or pose for photos with them: it stresses them out.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：慢吞吞的樹懶，祖先是兩層樓高的史前巨獸；牠們身上有一座微觀農場，還用「慢」贏過演化的比賽。', 'This experiment game goes with this episode of Science Good Listen: the slow sloth’s relatives were Ice Age giants, its fur is a tiny farm, and slowness helped it win the race of evolution.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的雨林島聽故事', 'Listen on Rainforest Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); gameKey = ''; labKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const cvDir = (e) => { const r = canvas.getBoundingClientRect(); return e.clientY - r.top < W.sy(cg.s.y) - 10 * W.U ? 1 : -1; };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play' && !cg.demo && !cg.auto) { cg.cv = cvDir(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (rs.st === 'neck') neckTap();
      else if (rs.st === 'farm' && rs.farmI < M.FARM.length) {
        const r = canvas.getBoundingClientRect(), px = (e.clientX - r.left - vx) / vs, py = (e.clientY - r.top - vy) / vs;
        FARM_POS(NV()).forEach(([x, y], i) => { if (Math.hypot(px - x, py - y) < 64 && i === rs.farmI) farmPick(M.FARM[i]); });
      }
    };
    canvas.onpointermove = (e) => { if (cg.cv && tab === 'game' && cg.stage === 'play') cg.cv = cvDir(e); };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.cv = 0; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：↑／W 往上，↓／S 往下，P 便便
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .two-btn')) return;
    if (tab !== 'game') { if (onBody && rs.st === 'neck' && (e.key === ' ' || e.key === 'Enter')) { neckTap(); e.preventDefault(); } return; }
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      if (['ArrowUp', 'w', 'W'].includes(e.key)) { cg.kUp = true; e.preventDefault(); }
      else if (['ArrowDown', 's', 'S'].includes(e.key)) { cg.kDown = true; e.preventDefault(); }
      else if (['p', 'P'].includes(e.key) || (e.key === ' ' && onBody)) { cg.kPoop = true; e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (['ArrowUp', 'w', 'W'].includes(e.key)) cg.kUp = false;
    if (['ArrowDown', 's', 'S'].includes(e.key)) cg.kDown = false;
    if (['p', 'P', ' '].includes(e.key)) cg.kPoop = false;
  });
  window.addEventListener('blur', () => { cg.kUp = cg.kDown = cg.kPoop = cg.up = cg.down = cg.poopHeld = false; cg.cv = 0; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { layout(); stepGame(dt); drawGame(); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.st === 'farm') drawFarm(); else if (rs.st === 'neck') drawNeck(); else if (rs.st === 'giant') drawGiant(); else drawMyth();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__slothday = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, farmPick, neckTap, pickClue, giantAnswer, mythAnswer, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
