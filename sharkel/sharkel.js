'use strict';
// 鯊魚超能力大冒險——一直游才不會沉、盾鱗皮膚追過洋流、悄悄滑過去、靠電感覺找到沙裡的魚（鯊魚獵食），
// 再比一比油肝、尾巴和皮膚（鯊魚身體工作坊）。規則和數字來自 sharkel-model.js。
(() => {
  const C = window.CONFIG, M = window.SharkelModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const EP182 = 'https://play.kidsci.app/ep/182/';

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    sink: { ico: '🌊', name: ['游起來才不會沉', 'Swim or sink'], short: ['不會沉', 'Stay up'] },
    skin: { ico: '🦈', name: ['盾鱗皮膚逆流賽', 'Denticle current race'], short: ['盾鱗', 'Denticles'] },
    sneak: { ico: '🤫', name: ['悄悄滑過去', 'Sneak up quietly'], short: ['悄悄', 'Sneak'] },
    kalmijn: { ico: '⚡', name: ['1971 沙裡的電訊號', '1971: a signal in the sand'], short: ['電感覺', 'E-sense'] },
  };
  const READY = {
    sink: ['<b>按住畫面</b>，小鯊魚就往你的手指游。放開會怎樣？試試看！小心下面的<b>海膽</b>。', '<b>Hold the screen</b> and the little shark swims towards your finger. What happens when you let go? Try it! Watch out for the <b>sea urchins</b> below.'],
    skin: ['前面有<b>強強的洋流</b>，要在 21 秒內游到終點。白色的影子是<b>皮膚磨平的鯊魚</b>，牠會跟你做一模一樣的動作。', 'There is a <b>strong current</b> ahead. Reach the finish within 21 seconds. The white ghost is a shark with <b>sanded-smooth skin</b> that copies everything you do.'],
    sneak: ['魚在海底吃東西。魚身上有<b>側線</b>，感覺得到水波！尾巴一擺，藍色的水波圈就變大。快到的時候<b>放開手滑過去</b>，再按 <b>😮 咬！</b>', 'Fish are feeding on the sea floor. Fish have a <b>lateral line</b> that feels ripples in the water! When your tail beats, the blue ripple ring grows. Near the end, <b>let go and glide</b>, then press <b>😮 Bite!</b>'],
    kalmijn: ['1971 年，卡爾敏把一條比目魚藏在沙子裡的<b>洋菜盒</b>裡：看不到，味道也被管子帶到別的地方。貼著沙子游，<b>⚡ 亮起來</b>就按 <b>😮 咬！</b>', 'In 1971 Adrianus Kalmijn hid a flatfish in an <b>agar box</b> under the sand: it could not be seen, and a pipe carried its smell somewhere else. Swim close to the sand and when <b>⚡ lights up</b>, press <b>😮 Bite!</b>'],
  };
  const FAIL = {
    urchin: ['<b>哎唷！沉到海膽上了！</b>鯊魚沒有魚鰾，一停下來，胸鰭就沒有升力，身體會慢慢往下沉。', '<b>Ouch! You sank onto the urchins!</b> Sharks have no swim bladder. When they stop, the fins make no lift and the body slowly sinks.'],
    hit: ['<b>咚！撞到珊瑚了！</b>鼻子腫了一個包。', '<b>Bonk! You hit the coral!</b> That will leave a bump on the nose.'],
    net: ['<b>被廢棄的漁網纏住了！</b>真的海裡也有被丟掉的漁網，會纏住鯊魚和海龜。隊長幫你剪開了！', '<b>Tangled in a ghost net!</b> Real oceans have abandoned fishing nets too, and they trap sharks and turtles. The Captain cut you free!'],
    late: ['<b>來不及了！</b>洋流一直把你往回推，一停下來就被沖走。', '<b>Too slow!</b> The current keeps pushing you back, and the moment you stop it carries you away.'],
    spooked: ['<b>魚發現你了，全部跑光光！</b>魚身體兩邊的<b>側線</b>，感覺得到尾巴擺動的水波。', '<b>The fish noticed you and swam away!</b> The <b>lateral line</b> along each side of a fish feels the ripples from a beating tail.'],
    early: ['<b>咬太早了！</b>撲空的時候尾巴用力一擺，水波把魚嚇跑了。', '<b>You bit too early!</b> Lunging at nothing made a big splash of ripples, and the fish fled.'],
    hungry: ['<b>時間到了，肚子好餓！</b>', '<b>Time is up, and the shark is hungry!</b>'],
    sand: ['<b>咬了三口沙子！</b>呸呸呸。', '<b>Three mouthfuls of sand!</b> Yuck.'],
  };
  const FIX = {
    urchin: ['改進：<b>一直按住游</b>，速度表到<b>綠線</b>以上，胸鰭的升力才撐得住。', 'Fix: <b>keep holding to swim</b>. Above the <b>green line</b> on the speed bar, the fins lift enough to hold you up.'],
    hit: ['改進：按住的時候手指<b>往上或往下移</b>，鯊魚就往那邊游。<b>早一點轉彎</b>，對準空隙。', 'Fix: while holding, <b>move your finger up or down</b> and the shark follows. <b>Turn early</b> and aim for the gap.'],
    net: ['改進：看準網子中間的空隙，<b>早一點轉彎</b>。', 'Fix: aim for the gap in the net and <b>turn early</b>.'],
    late: ['改進：<b>一直按住游</b>，不要停。盾鱗皮膚讓你比光滑皮膚的影子快。', 'Fix: <b>keep holding to swim</b> and never stop. Your denticle skin makes you faster than the smooth ghost.'],
    spooked: ['改進：先游<b>高一點</b>，離魚還遠的時候就<b>放開手</b>，滑行的水波很小。滑的時候會慢慢沉下去，剛好往魚那邊。', 'Fix: swim <b>a bit higher</b>, and <b>let go</b> while the fish are still far away. Gliding makes tiny ripples, and you slowly sink towards the fish.'],
    early: ['改進：等鼻子碰到魚群的<b>綠圈</b>再按咬。', 'Fix: wait until your nose touches the <b>green circle</b> around the fish, then bite.'],
    hungry: ['改進：靠近的時候放開手滑過去，進了綠圈就咬。', 'Fix: glide in quietly, and bite once you are inside the green circle.'],
    hungry4: ['改進：<b>貼著沙子</b>慢慢游，⚡ 亮起來的地方停下來咬。', 'Fix: swim slowly <b>close to the sand</b>, and stop to bite where ⚡ lights up.'],
    sand: ['改進：管子冒出來的只是<b>味道</b>。看 <b>⚡ 電感應</b>：只有活的魚身上有電。', 'Fix: the pipe only gives off <b>smell</b>. Watch the <b>⚡ electric sense</b>: only the living fish gives off electricity.'],
  };
  const WIN = {
    sink: ['<b>游過珊瑚礁了！</b>鯊魚沒有魚鰾，靠<b>大大的油肝</b>變輕一點，再靠<b>胸鰭</b>像飛機翅膀一樣，游起來才有升力。', '<b>Through the reef!</b> Sharks have no swim bladder. A <b>big oily liver</b> makes them lighter, and the <b>pectoral fins</b> work like aeroplane wings, giving lift while swimming.'],
    skin: ['<b>趕上了！</b>同樣用力，光滑皮膚的影子還在後面。科學家發現：真的鯊魚皮比磨平的皮游得快 12%！', '<b>Made it!</b> Same effort, but the smooth ghost is still behind. Scientists found that real shark skin swims 12% faster than sanded skin!'],
    sneak: ['<b>悄悄抓到了！</b>滑行的水波很小，魚的側線沒發現你。節目說盾鱗像隱形戰機，讓鯊魚游得很安靜。', '<b>Caught, quietly!</b> Gliding makes tiny ripples, so the lateral lines did not notice you. The episode says denticles work like stealth-jet skin and keep sharks quiet.'],
    kalmijn: ['<b>找到了！</b>看不到、聞不到，鯊魚還是靠鼻子上的<b>羅倫氏壺腹</b>，感覺到比目魚身上微弱的電。1971 年卡爾敏就這樣證明鯊魚有「電感覺」。', '<b>Found it!</b> Without sight or smell, the shark still felt the flatfish’s faint electricity with the <b>ampullae of Lorenzini</b> on its snout. That is how Kalmijn proved in 1971 that sharks have an electric sense.'],
  };
  const REC = {
    liver: { ico: '🛢️', name: ['大大的油肝', 'Big oily liver'], text: ['科學家比較 32 種鯊魚：身體越大，肝臟越大、油越多。油比海水輕，讓鯊魚比較不會沉；深海的鯊魚肝臟特別大。', 'Scientists compared 32 shark species: the bigger the shark, the bigger and oilier its liver. Oil is lighter than seawater, so sharks sink less; deep-sea sharks have especially big livers.'], how: ['過第 1 關', 'Clear level 1'] },
    skin: { ico: '🦈', name: ['鯊魚皮游得快', 'Fast shark skin'], text: ['哈佛的科學家把真的鯊魚皮裝在會擺動的機器上：有盾鱗的皮，比磨平的皮游得快大約 12%。', 'Harvard scientists fixed real shark skin to a flapping machine: skin with denticles swam about 12% faster than sanded-smooth skin.'], how: ['過第 2 關', 'Clear level 2'] },
    quiet: { ico: '🤫', name: ['細槽變安靜', 'Quieter grooves'], text: ['柏克萊和 MIT 的工程師學盾鱗，在水下拖的管子上做細細的溝：水流的雜音少了大約 14%，阻力也變小。活鯊魚有沒有因此變安靜，還沒有人量過。', 'Engineers at Berkeley and MIT copied denticles with tiny grooves on an underwater towed tube: flow noise dropped by about 14% and drag fell too. Nobody has yet measured whether live sharks are quieter because of it.'], how: ['過第 3 關', 'Clear level 3'] },
    kalmijn: { ico: '⚡', name: ['卡爾敏的沙池', "Kalmijn's sand tank"], text: ['貓鯊找到躲在沙裡、裝在洋菜盒裡的比目魚；蓋上一層不導電的薄塑膠，牠就不理了。把兩根會放電的電極埋在沙裡，牠反而去咬電極！', 'A catshark found a flatfish hidden in an agar box under the sand. Cover the box with thin plastic that blocks electricity, and it lost interest. Bury two electrodes giving off a fish-like field, and it bit the electrodes!'], how: ['過第 4 關', 'Clear level 4'] },
    protect: { ico: '🕸️', name: ['鯊魚需要保護', 'Sharks need help'], text: ['科學家檢查了 1199 種鯊魚、魟魚和銀鮫：超過三分之一有滅絕的危險，最主要的原因是人類捕太多。', 'Scientists checked 1,199 species of sharks, rays and chimaeras: more than a third are threatened with extinction, mostly because people catch too many.'], how: ['失敗一次', 'Fail once'] },
    people: { ico: '🏖️', name: ['鯊魚很少咬人', 'Sharks rarely bite'], text: ['2025 年，全世界鯊魚沒被惹就咬人的只有 65 次。人類每年卻捕殺大約一億條鯊魚。', 'In 2025 there were only 65 unprovoked shark bites in the whole world. People, meanwhile, kill roughly 100 million sharks every year.'], how: ['完成身體工作坊', 'Finish the body lab'] },
  };

  // ---------- 鯊魚身體工作坊的文字 ----------
  const STATIONS = [['liver', '🛢️', ['肝臟', 'Liver']], ['tail', '🐟', ['尾巴', 'Tail']], ['skin', '🔬', ['皮膚', 'Skin']], ['quiz', '❓', ['答答看', 'Quiz']]];
  const LIVER_TEXT = {
    oil: ['🛢️', ['鯊魚的大油肝', "Shark's oily liver"]],
    lean: ['🥩', ['沒有油的肝', 'Liver without oil']],
    bladder: ['🎈', ['硬骨魚的魚鰾', "Bony fish's swim bladder"]],
  };
  const TAIL_TEXT = { crescent: ['🌙', ['新月形尾巴', 'Crescent tail'], ['像法拉利', 'Like a sports car']], fan: ['🪭', ['扇形尾巴', 'Fan tail'], ['像坦克車', 'Like a tank']] };
  const COURSE_TEXT = { straight: ['➡️', ['直線衝刺', 'Straight sprint']], turns: ['🔄', ['繞珊瑚轉彎', 'Twisty reef']] };
  const SKIN_TEXT = {
    smooth: ['🪨', ['磨平的光滑皮', 'Sanded smooth']],
    denticle: ['🦈', ['小盾鱗，順著水流', 'Small denticles, with the flow']],
    sideways: ['↪️', ['小盾鱗，橫著擺', 'Small denticles, sideways']],
    big: ['🧱', ['好大的鱗', 'Huge scales']],
  };
  const LAB_Q = {
    liver: { q: ['停下來以後，哪一個箭頭不見了？', 'After stopping, which arrow disappeared?'], a: [['⬆️ 浮力', '⬆️ Buoyancy'], ['⬇️ 重量', '⬇️ Weight'], ['🪽 胸鰭的升力', '🪽 Lift from the fins']], ok: 2,
      why: [['浮力還在喔！浮力來自身體排開的水，不用游也有。', 'Buoyancy is still there! It comes from the water the body pushes aside, swimming or not.'], ['重量一直都在，地球一直在拉。', 'Weight never goes away: Earth keeps pulling.'], ['對！浮力不會消失，消失的是胸鰭的<b>升力</b>：要往前游，水流過胸鰭才有。所以鯊魚停下來會慢慢沉。有些鯊魚可以趴在海底休息。', 'Right! Buoyancy stays. What vanishes is the <b>lift</b> from the fins, which only happens when water flows past them. So a stopped shark slowly sinks. Some sharks can even rest on the sea floor.']] },
    tail: { q: ['有沒有一種尾巴，兩種比賽都最快？', 'Is one tail the fastest in both races?'], a: [['🌙 有，新月形都最快', '🌙 Yes, the crescent wins both'], ['🪭 有，扇形都最快', '🪭 Yes, the fan wins both'], ['⚖️ 沒有，各有擅長', '⚖️ No, each is good at something']], ok: 2,
      why: [['新月形直線很快，可是轉彎比較笨重喔。', 'The crescent is fast in a straight line but clumsy on turns.'], ['扇形轉彎很靈活，可是直線比較慢喔。', 'The fan turns nimbly but is slower in a straight line.'], ['沒錯！大白鯊、鯖鯊、鮪魚是新月形尾巴，適合在大海裡一直快快游；寬寬的尾巴適合急轉彎。真的魚還要看身體多軟、怎麼擺、其他的鰭。', 'Exactly! White sharks, makos and tuna have crescent tails for fast cruising in open water; broad tails are better for quick turns. Real fish also depend on how bendy the body is, how it moves and the other fins.']] },
    skin: { q: ['盾鱗要怎樣才有用？', 'When do denticles help?'], a: [['🧱 越大越好', '🧱 The bigger the better'], ['🦈 小小的，而且順著水流', '🦈 Tiny, and lined up with the flow'], ['🎲 怎麼擺都一樣', '🎲 Any way round is the same']], ok: 1,
      why: [['太大的鱗反而變慢！科學家試過，最大的盾鱗讓游泳變差。', 'Huge scales actually slow you down! Scientists found the largest denticles made swimming worse.'], ['對！盾鱗要<b>很小</b>（比沙子還小），還要<b>順著水流</b>排好，才能讓水流比較平順。橫著擺就沒用了。', 'Right! Denticles must be <b>tiny</b> (smaller than grains of sand) and <b>lined up with the flow</b> to smooth the water. Turned sideways, they stop helping.'], ['不一樣喔！橫著擺就沒有好處了。', 'Not the same! Turned sideways, they stop helping.']] },
  };
  const QUIZ = [
    { q: ['鯊魚鼻子上的羅倫氏壺腹，感覺到的是什麼？', 'What do the ampullae of Lorenzini on a shark’s snout sense?'],
      a: [['⚡ 活的動物身上很微弱的電', '⚡ The faint electricity of living animals'], ['👂 心跳的聲音', '👂 The sound of a heartbeat'], ['👃 血的味道', '👃 The smell of blood']], ok: 0,
      why: [['對！呼吸、肌肉收縮、心臟跳動，活的動物身上都會漏出很微弱的電。鯊魚不是「聽到」心跳，是感覺到電。', 'Yes! Breathing, moving muscles and a beating heart all leak faint electricity from living animals. Sharks do not “hear” a heartbeat: they feel electricity.'], ['不是聲音喔！聽聲音是耳朵和側線的工作。', 'Not sound! Hearing is the job of the ears and lateral line.'], ['聞味道是鼻孔的工作。1971 年的實驗把味道用管子帶走，鯊魚還是找得到魚。', 'Smelling is the nostrils’ job. In the 1971 experiment a pipe carried the smell away and the shark still found the fish.']] },
    { q: ['全世界一年，鯊魚沒被惹就咬人，大約幾次？', 'Worldwide, how many unprovoked shark bites happen in a year?'],
      a: [['🔢 幾十次', '🔢 A few dozen'], ['🔢 幾千次', '🔢 Thousands'], ['🔢 幾十萬次', '🔢 Hundreds of thousands']], ok: 0,
      why: [['對！2025 年全世界只有 65 次。人類每年卻捕殺大約一億條鯊魚，很多鯊魚需要我們保護。', 'Right! In 2025 there were only 65 in the whole world. People, meanwhile, kill roughly 100 million sharks a year, and many sharks need our protection.'], ['少很多喔！鯊魚很少咬人。', 'Far fewer! Sharks rarely bite people.'], ['少非常多喔！鯊魚很少咬人。', 'Far, far fewer! Sharks rarely bite people.']] },
    { q: ['鯊魚的牙齒掉了，怎麼辦？', 'What happens when a shark loses a tooth?'],
      a: [['🦷 後面一排排的新牙往前補', '🦷 New teeth in the rows behind move forward'], ['😢 再也長不出來', '😢 It never grows back'], ['🪥 要去看牙醫', '🪥 It visits the dentist']], ok: 0,
      why: [['對！牙齒像輸送帶一樣，一排一排往前補。大白鯊一輩子可能用掉兩三萬顆牙（這是估計的數字）。', 'Yes! Teeth move forward row by row like a conveyor belt. A white shark may go through twenty or thirty thousand teeth in its life (an estimate).'], ['鯊魚會一直長新牙喔！', 'Sharks keep growing new teeth!'], ['海裡沒有牙醫啦！後面的新牙會往前補。', 'There are no dentists in the sea! New teeth move forward from behind.']] },
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-sharkel-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-sharkel-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let best = load('kidsci-sharkel-stars', {}); if (typeof best !== 'object' || !best) best = {};
  let labDone = load('kidsci-sharkel-lab', {}); if (typeof labDone !== 'object' || !labDone) labDone = {};
  const hg = { lv: 0, s: M.start(0), ghost: null, stage: 'ready', result: null, tries: 1, fails: 0, demo: false, auto: false, endT: 0, ptr: false, ptrTurn: 0, keys: { swim: false, up: false, down: false }, btn: { swim: false, turn: 0 }, input: { swim: false, turn: 0 }, showRec: null, fresh: null, stars: 0, acc: 0, seed: 1, note: '', noteT: 0, fishGone: 0, caught: false };
  const lab = { st: 'liver', liver: { pick: 'oil', stop: false, y: 0, tried: [], picked: null }, tail: { pick: 'crescent', course: 'straight', tried: [], run: null, last: null, picked: null }, skin: { pick: 'smooth', tried: [], run: null, last: null, picked: null }, quiz: { q: 0, picked: null, wrong: null } };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); hg.fresh = id; save('kidsci-sharkel-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, amb: null };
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
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.16) => tone('sine', freq, freq * 0.35, 0.2, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const bubble = () => tone('sine', rnd(500, 700), rnd(1200, 1600), 0.12, 0.08);
  const swish = () => burst('bandpass', 900, 380, 0.22, 0.07, 0, 1.2);
  const chomp = () => { tone('square', 220, 90, 0.12, 0.14); burst('lowpass', 1400, 200, 0.12, 0.25); };
  const zap = (k = 1) => { tone('sawtooth', 1800 + rnd(600), 900, 0.05, 0.03 * k); };
  const vib = (p) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } };
  function bonk() { tone('sine', 300, 80, 0.4, 0.4); burst('lowpass', 600, 80, 0.5, 0.5); vib([90, 40, 90]); }
  function sadTrombone() { [392, 370, 349, 311].forEach((f, i) => tone('triangle', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.12, i * 0.3)); }
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.22, 0.12, i * 0.11)); vib([40, 30, 40, 30, 120]); }
  /** 水裡的低低的「嗡——」：游的時候大一點 */
  function setAmb(level) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    if (!audio.amb) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start();
      audio.amb = { g };
    }
    audio.amb.g.gain.setTargetAtTime(Math.max(0.0001, level), a.currentTime, 0.15);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setAmb(0); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const VIEW_H = 560;           // 獵食：畫面上下看得到 -30 到 530
  let cam = { s: 1, ox: 0, oy: 0 };
  let camX = 0;
  function fitHunt() {
    const s = ch / VIEW_H;
    const target = hg.s.x - (cw / s) * 0.36;
    camX = Math.max(0, target);
    cam = { s, ox: -camX * s, oy: 30 * s };
  }
  function fitLab() {
    const w = 820, h = 540, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2, oy: ch / 2 + 10 * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 在螢幕座標寫字（會自動擠在畫面裡面） */
  function text(t, px, py, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(4,16,32,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(t).width;
    const x = align === 'center' ? clamp(px, w / 2 + 6, cw - w / 2 - 6) : align === 'left' ? clamp(px, 6, Math.max(6, cw - w - 6)) : clamp(px, w + 6, cw - 6);
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(t, x, py);
    ctx.fillStyle = color; ctx.fillText(t, x, py);
    return w;
  }
  function label(t, x, y, opt) { screen(); text(t, sx(x), sy(y), opt); world(); }
  /** 畫面最上面的字（不跟著縮放，手機上才不會擠在一起） */
  function topText(t, row, opt) { screen(); text(t, cw / 2 - (narrow ? 18 : 0), 20 + row * 21, opt); world(); }
  function floatText(t, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = t; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 70, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：泡泡、彩帶、沙、電火花、味道 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 700) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy -= 30 * dt; p.vx *= 1 - dt; }
      else if (p.kind === 'confetti') { p.vy += 90 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'sand') { p.vy += 120 * dt; p.vx *= 1 - dt * 2; }
      else if (p.kind === 'smell') { p.vy -= 6 * dt; p.vx += Math.sin(time * 2 + p.rot) * 8 * dt; p.r += dt * 8; }
      else if (p.kind === 'star') { p.vy += 60 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${0.7 * a})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'sand') { ctx.fillStyle = `rgba(226,200,150,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'smell') { ctx.fillStyle = `rgba(150,230,120,${0.22 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,240,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'star') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = `rgba(255,224,120,${a})`; ctx.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? p.r * 0.45 : p.r, an = k * Math.PI / 5; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.fill(); ctx.restore(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 20; i++) puff(x + rnd(-40, 40), y + rnd(-20, 20), rnd(-30, 30), rnd(-60, -20), 'bubble', rnd(3, 7), rnd(0.8, 1.6));
  }
  function stars(x, y) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; puff(x, y, Math.cos(a) * 90, Math.sin(a) * 90 - 40, 'star', 6, 0.9); } }

  // ---------- 畫鯊魚（可愛版） ----------
  /** 在 (0,0) 畫一條面向右邊、身長大約 92 的鯊魚。wag 尾巴擺動 -1～1，mouth 嘴巴張開 0～1 */
  function drawShark({ wag = 0, mouth = 0, ghost = false, spots = false, dizzy = false, glow = 0 } = {}) {
    const top = ghost ? 'rgba(235,245,255,.34)' : spots ? '#9b8a74' : '#6f9fc2';
    const top2 = ghost ? 'rgba(235,245,255,.22)' : spots ? '#7f6f5b' : '#4f7fa6';
    const belly = ghost ? 'rgba(255,255,255,.28)' : '#f4f1ea';
    const line = ghost ? 'rgba(255,255,255,.5)' : '#2d4c66';
    ctx.lineJoin = 'round'; ctx.lineWidth = 2; ctx.strokeStyle = line;
    // 尾巴（新月形）
    ctx.save(); ctx.translate(-40, 0); ctx.rotate(wag * 0.35);
    ctx.fillStyle = top2;
    ctx.beginPath(); ctx.moveTo(4, -4); ctx.quadraticCurveTo(-12, -14, -22, -32); ctx.quadraticCurveTo(-14, -8, -16, 0); ctx.quadraticCurveTo(-14, 8, -20, 24); ctx.quadraticCurveTo(-10, 12, 4, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // 背鰭
    ctx.fillStyle = top2; ctx.beginPath(); ctx.moveTo(-6, -15); ctx.quadraticCurveTo(-2, -36, 8, -38); ctx.quadraticCurveTo(6, -26, 14, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 身體
    ctx.fillStyle = top;
    ctx.beginPath(); ctx.moveTo(-42, -3); ctx.quadraticCurveTo(-20, -20, 14, -19); ctx.quadraticCurveTo(40, -17, 50, -2); ctx.quadraticCurveTo(52, 4, 44, 8); ctx.quadraticCurveTo(14, 20, -20, 12); ctx.quadraticCurveTo(-36, 7, -42, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 白肚子
    ctx.fillStyle = belly;
    ctx.beginPath(); ctx.moveTo(-34, 5); ctx.quadraticCurveTo(-6, 6, 22, 3); ctx.quadraticCurveTo(40, 2, 47, 5); ctx.quadraticCurveTo(30, 16, 4, 16); ctx.quadraticCurveTo(-22, 14, -34, 5); ctx.fill();
    if (spots && !ghost) { ctx.fillStyle = '#5d4f40'; for (const [x, y, r] of [[-20, -6, 2.4], [-8, -11, 2], [6, -9, 2.6], [20, -12, 2], [30, -6, 2.2], [-28, -1, 1.8], [12, -2, 1.6]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } }
    // 鰓
    ctx.strokeStyle = ghost ? 'rgba(255,255,255,.4)' : 'rgba(30,60,90,.55)'; ctx.lineWidth = 1.5;
    for (const x of [18, 22, 26]) { ctx.beginPath(); ctx.moveTo(x, -6); ctx.quadraticCurveTo(x - 2, 0, x, 5); ctx.stroke(); }
    // 胸鰭
    ctx.fillStyle = top2; ctx.strokeStyle = line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(10, 8); ctx.quadraticCurveTo(4, 22, -8, 28); ctx.quadraticCurveTo(4, 26, 20, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 羅倫氏壺腹（鼻子上的小點）
    ctx.fillStyle = glow > 0 ? `rgba(255,240,120,${0.5 + 0.5 * glow})` : ghost ? 'rgba(255,255,255,.4)' : 'rgba(30,50,70,.55)';
    for (const [x, y] of [[40, -8], [44, -5], [37, -4], [45, -1], [41, -1]]) { ctx.beginPath(); ctx.arc(x, y, glow > 0 ? 1.8 : 1.1, 0, 7); ctx.fill(); }
    if (glow > 0) { const g = ctx.createRadialGradient(44, -3, 2, 44, -3, 26); g.addColorStop(0, `rgba(255,240,120,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,240,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(44, -3, 26, 0, 7); ctx.fill(); }
    // 眼睛
    if (!ghost) {
      if (dizzy) { ctx.strokeStyle = '#1b2a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(29, -12); ctx.lineTo(36, -5); ctx.moveTo(36, -12); ctx.lineTo(29, -5); ctx.stroke(); }
      else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(32, -8, 5.5, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#16212e'; ctx.beginPath(); ctx.arc(33.5, -7.5, 3.6, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(34.6, -9, 1.3, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,140,160,.45)'; ctx.beginPath(); ctx.ellipse(30, 1, 4, 2.4, 0, 0, 7); ctx.fill();
    }
    // 嘴巴：平常是微笑；咬的時候張開（只露出圓圓的牙）
    ctx.strokeStyle = line; ctx.lineWidth = 2;
    if (mouth > 0.05) {
      ctx.fillStyle = '#7a2a3a'; ctx.beginPath(); ctx.moveTo(36, 4); ctx.quadraticCurveTo(44, 4 + mouth * 12, 50, 3); ctx.quadraticCurveTo(44, 4, 36, 4); ctx.fill();
      ctx.fillStyle = '#fff'; for (const x of [40, 44, 47]) { ctx.beginPath(); ctx.arc(x, 4.5, 1.4, 0, 7); ctx.fill(); }
    } else { ctx.beginPath(); ctx.moveTo(37, 5); ctx.quadraticCurveTo(42, 8, 46, 4.5); ctx.stroke(); }
  }
  function sharkAt(s, opts) {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.th); drawShark(opts); ctx.restore();
  }
  function fishShape(x, y, dir, size, col = '#cfe2ef') {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * size, size);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 10, 4.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-15, -5); ctx.lineTo(-15, 5); ctx.fill();
    ctx.fillStyle = '#1b2a3a'; ctx.beginPath(); ctx.arc(5, -1, 1.3, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(60,90,120,.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke(); // 側線
    ctx.restore();
  }

  // ---------- 玩法一：鯊魚獵食 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(hg.lv);
  let swishT = 0, zapT = 0, ghostSaid = false;
  function resetRun() {
    hg.seed = Math.floor(Math.random() * 1e6) + 1;
    Object.assign(hg, { s: M.start(hg.lv, hg.seed), stage: 'ready', result: null, endT: 0, demo: false, auto: false, acc: 0, note: '', noteT: 0, fishGone: 0, caught: false, ghost: null, stars: 0 });
    if (lvNow().id === 'skin') hg.ghost = M.start(hg.lv, hg.seed, 'smooth');
    hg.ptr = false; hg.ptrTurn = 0; hg.keys = { swim: false, up: false, down: false }; hg.btn = { swim: false, turn: 0 }; hg.input = { swim: false, turn: 0 };
    parts.length = 0; setAmb(0); ghostSaid = false;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hg.stage === 'swim' || !M.LEVELS[i]) return;
    ac(); hg.lv = i; hg.tries = 1; hg.showRec = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function startRun(demo = false) {
    if (hg.stage === 'swim') return;
    ac(); if (hg.stage !== 'ready') resetRun();
    hg.demo = !!demo; hg.stage = 'swim'; hg.showRec = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (hg.stage === 'swim') return; hg.tries++; resetRun(); startRun(); }
  function demo() { if (hg.stage === 'swim') return; resetRun(); startRun(true); }
  function doBite() {
    if (hg.stage !== 'swim' || hg.s.lunge > 0) return;
    const lv = lvNow();
    if (!lv.fish && !lv.mounds) return;
    ac(); chomp();
    const b = M.bite(hg.s, lv); hg.s = b.s;
    const sn = M.snout(hg.s);
    if (b.r === 'ok') { finish('ok'); return; }
    if (lv.fish) { finish('early'); return; }
    if (b.r === 'water') { hg.note = 'water'; floatText(T('咬到水', 'Just water'), sn.x, sn.y - 50); }
    else {
      for (let i = 0; i < 18; i++) puff(sn.x + rnd(-10, 10), M.FLOOR - 4, rnd(-80, 80), rnd(-160, -60), 'sand', rnd(2, 4), rnd(0.6, 1.1));
      floatText(b.r === 'pipe' ? T('只有味道！', 'Only smell!') : T('呸！是沙子', 'Yuck, sand!'), sn.x, sn.y - 50);
      hg.note = b.r; vib(60); tone('triangle', 260, 180, 0.25, 0.1);
      if (hg.s.wrong >= 3) { finish('sand'); return; }
    }
    hg.noteT = 3; updateHunt(true);
  }
  function finish(r) {
    const lv = lvNow(); hg.result = r; hg.endT = 0; setAmb(0);
    hg.ptr = false; hg.keys = { swim: false, up: false, down: false }; hg.btn = { swim: false, turn: 0 };
    hg.fresh = null;
    const sn = M.snout(hg.s);
    if (r === 'ok') {
      hg.stage = 'win'; hg.caught = true;
      hg.stars = M.stars(hg.lv, hg.s);
      confetti(sn.x, sn.y - 30); fanfare(); floatText(lv.fish || lv.mounds ? T('抓到了！', 'Got it!') : T('過關！', 'Cleared!'), sn.x, sn.y - 90);
      if (!hg.demo) {
        if (!cleared.includes(hg.lv)) { cleared.push(hg.lv); save('kidsci-sharkel-levels', cleared); }
        if ((best[hg.lv] || 0) < hg.stars) { best[hg.lv] = hg.stars; save('kidsci-sharkel-stars', best); }
        unlock(['liver', 'skin', 'quiet', 'kalmijn'][hg.lv]);
      }
    } else {
      hg.stage = 'fail'; hg.fails++;
      if (r === 'spooked' || r === 'early') hg.fishGone = 0.001;
      if (r === 'urchin' || r === 'hit' || r === 'net') { bonk(); stars(sn.x, sn.y - 10); if (!reduce) shake = 0.4; }
      else { sadTrombone(); vib(120); }
      if (!hg.demo) unlock('protect');
    }
    renderPanel();
  }
  function currentInput() {
    if (hg.demo || hg.auto) return M.autopilot(hg.s, lvNow());
    const keyTurn = (hg.keys.down ? 1 : 0) - (hg.keys.up ? 1 : 0) + hg.btn.turn;
    const swim = hg.ptr || hg.keys.swim || hg.btn.swim;
    const turn = keyTurn ? clamp(keyTurn, -1, 1) : hg.ptrTurn;
    return { swim, turn };
  }
  function stepHunt(dt) {
    stepParts(dt);
    hg.noteT = Math.max(0, hg.noteT - dt);
    const lv = lvNow();
    if (hg.stage === 'swim') {
      const inp = currentInput(); hg.input = inp;
      hg.acc += Math.min(dt, 0.05);
      while (hg.acc >= DT && hg.stage === 'swim') {
        hg.acc -= DT;
        if ((hg.demo || hg.auto) && inp.bite && hg.s.lunge <= 0) { doBite(); if (hg.stage !== 'swim') break; }
        const had = hg.s.rings.length;
        hg.s = M.step(hg.s, inp, DT, lv);
        if (hg.ghost) hg.ghost = M.step(hg.ghost, inp, DT, lv);
        if (hg.s.rings.length > had) { const r = lv.rings[hg.s.rings[hg.s.rings.length - 1]]; bubble(); setTimeout(bubble, 80); for (let i = 0; i < 14; i++) puff(r.x + rnd(-20, 20), r.y + rnd(-20, 20), rnd(-40, 40), rnd(-80, -20), 'bubble', rnd(3, 7), rnd(0.6, 1.2)); }
        if (lv.fish && M.nervous(hg.s, lv)) hg.s.nervous = true;
        const end = M.checkEnd(hg.s, lv);
        if (end) { finish(end); break; }
      }
      if (hg.stage === 'swim') {
        const s = hg.s;
        setAmb(inp.swim ? 0.08 : 0.03);
        if (inp.swim) { swishT -= dt; if (swishT <= 0) { swishT = 0.32; swish(); } }
        if (Math.random() < dt * (inp.swim ? 8 : 2)) puff(s.x - Math.cos(s.th) * 50, s.y - Math.sin(s.th) * 50, rnd(-20, 0), rnd(-20, 0), 'bubble', rnd(1.5, 3.5), rnd(0.6, 1.2));
        if (lv.mounds) {
          const e = M.sense(s, lv);
          if (e > 0.25) { zapT -= dt * Math.min(12, e * 3); if (zapT <= 0) { zapT = 1; zap(Math.min(1.5, e)); } }
          const pipeX = lv.mounds[lv.pipe];
          if (Math.random() < dt * 14) puff(pipeX + rnd(-6, 6), M.FLOOR - 26, rnd(5, 25), rnd(-30, -10), 'smell', rnd(8, 14), rnd(2.5, 4));
        }
        if (hg.ghost && !ghostSaid && hg.ghost.x < s.x - 60) { ghostSaid = true; floatText(T('光滑皮膚落後了！', 'Smooth skin falls behind!'), hg.ghost.x, hg.ghost.y - 60); }
      }
    } else if (hg.stage === 'win' || hg.stage === 'fail') {
      hg.endT += dt;
      const s = hg.s;
      if (hg.stage === 'win') { hg.s = { ...s, v: Math.max(0, s.v - dt * 200), x: s.x + s.v * Math.cos(s.th) * dt * 0.3, th: s.th * (1 - dt * 2) }; }
      if (hg.fishGone) hg.fishGone += dt;
      if (hg.ghost && hg.stage !== 'ready') hg.ghost = M.step(hg.ghost, { swim: true, turn: 0 }, dt, { ...lvNow(), gates: [] });
    }
    updateHunt();
  }
  function drawWater(dark) {
    screen();
    const g = ctx.createLinearGradient(0, sy(-60), 0, sy(M.FLOOR + 40));
    if (dark) { g.addColorStop(0, '#0b2238'); g.addColorStop(1, '#03101c'); }
    else { g.addColorStop(0, '#3fa7d6'); g.addColorStop(0.45, '#1f6f9f'); g.addColorStop(1, '#0c3253'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 光線
    if (!dark) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const x = ((i * 220 - camX * 0.3 * cam.s + time * 12) % (cw + 300)) - 100;
        const gg = ctx.createLinearGradient(0, sy(0), 0, sy(380)); gg.addColorStop(0, 'rgba(200,240,255,.12)'); gg.addColorStop(1, 'rgba(200,240,255,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(x, sy(0)); ctx.lineTo(x + 50, sy(0)); ctx.lineTo(x + 140, sy(380)); ctx.lineTo(x + 40, sy(380)); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    world();
    // 水面
    ctx.fillStyle = dark ? 'rgba(80,120,160,.25)' : 'rgba(220,245,255,.55)';
    ctx.beginPath(); ctx.moveTo(camX - 50, -60); for (let x = camX - 50; x < camX + cw / cam.s + 60; x += 30) ctx.lineTo(x, 2 + Math.sin(x * 0.03 + time * 2) * 3); ctx.lineTo(camX + cw / cam.s + 60, -60); ctx.fill();
    ctx.fillStyle = dark ? 'rgba(40,60,90,.6)' : 'rgba(170,220,250,.85)'; ctx.fillRect(camX - 50, -60, cw / cam.s + 120, 56);
    // 遠方的小魚（背景）
    if (!dark) for (let i = 0; i < 7; i++) { const x = camX + (((i * 233 - time * (20 + i * 3)) % 1200) + 1200) % 1200 - 100, y = 80 + (i * 71) % 260; ctx.globalAlpha = 0.25; fishShape(x * 1, y, -1, 0.7, '#aee0ff'); ctx.globalAlpha = 1; }
  }
  function drawFloor(lv) {
    const x0 = camX - 60, x1 = camX + cw / cam.s + 60;
    ctx.fillStyle = lv.dark ? '#3c3528' : '#d9c08c';
    ctx.beginPath(); ctx.moveTo(x0, 620); for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, M.FLOOR + 4 * Math.sin(x * 0.02)); ctx.lineTo(x1, 620); ctx.fill();
    ctx.fillStyle = lv.dark ? '#2e281e' : '#c2a571'; ctx.fillRect(x0, M.FLOOR + 22, x1 - x0, 200);
    if (lv.floor === 'urchin') {
      for (let x = Math.floor(x0 / 34) * 34; x < x1; x += 34) {
        const y = M.FLOOR - 4, r = 10 + (Math.abs(Math.sin(x)) * 4);
        ctx.strokeStyle = '#4b2a5e'; ctx.lineWidth = 2;
        for (let k = 0; k < 10; k++) { const a = Math.PI + k / 9 * Math.PI; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9); ctx.stroke(); }
        ctx.fillStyle = '#6a3b84'; ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill();
      }
    } else if (!lv.dark) {
      for (let x = Math.floor(x0 / 90) * 90; x < x1; x += 90) { ctx.strokeStyle = '#3f8f5a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const d of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(x + d, M.FLOOR); ctx.quadraticCurveTo(x + d + Math.sin(time * 1.5 + x + d) * 10, M.FLOOR - 30, x + d + Math.sin(time * 1.5 + x) * 6, M.FLOOR - 50 - (d === 0 ? 14 : 0)); ctx.stroke(); } ctx.lineCap = 'butt'; }
    }
  }
  function drawGates(lv) {
    const net = lv.id === 'skin';
    for (const g of lv.gates) {
      const segs = [];
      if (g.top > 0) segs.push([net ? 0 : -60, g.top, true]);
      if (g.bot < M.FLOOR) segs.push([g.bot, M.FLOOR + 10, false]);
      for (const [y0, y1, fromTop] of segs) {
        if (net) {
          ctx.strokeStyle = 'rgba(200,215,205,.75)'; ctx.lineWidth = 1.6;
          for (let x = g.x; x <= g.x + M.GATE_W; x += 15) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + Math.sin(time + x) * 3, y1); ctx.stroke(); }
          for (let y = y0; y <= y1; y += 15) { ctx.beginPath(); ctx.moveTo(g.x, y); ctx.lineTo(g.x + M.GATE_W, y + Math.sin(time * 1.2 + y) * 2); ctx.stroke(); }
          ctx.fillStyle = '#f0a040'; const fy = y0; for (let x = g.x + 8; x < g.x + M.GATE_W; x += 26) { ctx.beginPath(); ctx.arc(x, fy, 5, 0, 7); ctx.fill(); }
        } else if (fromTop) {
          // 從水面冒出來的岩石小島：上面是灰色的岩石，水面下長著珊瑚
          ctx.fillStyle = '#6d6a72'; ctx.beginPath(); ctx.moveTo(g.x - 10, 4); ctx.lineTo(g.x + 14, -34); ctx.lineTo(g.x + 46, -46); ctx.lineTo(g.x + 78, -30); ctx.lineTo(g.x + M.GATE_W + 10, 4); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#5a7a4a'; ctx.beginPath(); ctx.ellipse(g.x + 44, -42, 22, 7, 0, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#c0626e'; ctx.beginPath(); ctx.roundRect(g.x, 0, M.GATE_W, y1, 26); ctx.fill();
          ctx.fillStyle = '#7d6b72'; ctx.fillRect(g.x, 0, M.GATE_W, 14);
          ctx.fillStyle = '#e48a7a'; for (let y = 30; y < y1 - 10; y += 34) for (const dx of [18, 46, 72]) { ctx.beginPath(); ctx.arc(g.x + dx, y + (dx % 3) * 4, 9, 0, 7); ctx.fill(); }
          ctx.fillStyle = '#f6c34a'; for (const dx of [14, 44, 74]) { ctx.beginPath(); ctx.arc(g.x + dx, y1 - 6, 6, 0, 7); ctx.fill(); }
        } else {
          ctx.fillStyle = '#c0626e';
          ctx.beginPath(); ctx.roundRect(g.x, y0, M.GATE_W, y1 - y0, 26); ctx.fill();
          ctx.fillStyle = '#e48a7a'; for (let y = y0 + 18; y < y1 - 10; y += 34) for (const dx of [18, 46, 72]) { ctx.beginPath(); ctx.arc(g.x + dx, y + (dx % 3) * 4, 9, 0, 7); ctx.fill(); }
          ctx.fillStyle = '#f6c34a'; const ey = fromTop ? y1 - 6 : y0 + 6; for (const dx of [14, 44, 74]) { ctx.beginPath(); ctx.arc(g.x + dx, ey, 6, 0, 7); ctx.fill(); }
        }
      }
    }
  }
  function drawRings(lv) {
    lv.rings.forEach((r, k) => {
      if (hg.s.rings.includes(k)) return;
      const k2 = 1 + Math.sin(time * 4 + k) * 0.06;
      ctx.strokeStyle = 'rgba(220,250,255,.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(r.x, r.y, 14 * k2, 34 * k2, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,230,120,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(r.x, r.y, 10 * k2, 28 * k2, 0, 0, 7); ctx.stroke();
    });
  }
  function drawFinish(lv) {
    if (lv.fish || lv.mounds) return;
    const x = lv.len;
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x, -60, 8, M.FLOOR + 60);
    for (let y = 0; y < M.FLOOR; y += 24) { ctx.fillStyle = (y / 24) % 2 ? '#fff' : '#22303f'; ctx.fillRect(x - 6, y, 12, 12); ctx.fillStyle = (y / 24) % 2 ? '#22303f' : '#fff'; ctx.fillRect(x + 6, y, 12, 12); }
    ctx.font = `22px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏁', x + 6, -16);
  }
  function drawCurrent(lv) {
    if (!lv.current) return;
    ctx.strokeStyle = 'rgba(220,245,255,.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 22; i++) {
      const y = 30 + (i * 53) % 420, base = camX + (((i * 197 - time * lv.current * 1.4) % 1100) + 1100) % 1100 - 100;
      ctx.beginPath(); ctx.moveTo(base, y); ctx.lineTo(base - 40, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(base - 40, y); ctx.lineTo(base - 32, y - 5); ctx.moveTo(base - 40, y); ctx.lineTo(base - 32, y + 5); ctx.stroke();
    }
  }
  function drawFish(lv) {
    const f = M.fishPos(lv, hg.s.t);
    if (!f) return;
    if (hg.caught) return;
    const gone = hg.fishGone;
    const nerv = hg.stage === 'swim' && M.nervous(hg.s, lv);
    if (hg.stage === 'swim' || hg.stage === 'ready') {
      ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(120,255,160,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y, M.BITE_R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9, dx = Math.cos(a + time * 0.8) * 26, dy = Math.sin(a * 1.7 + time) * 12;
      let x = f.x + dx, y = f.y + dy, dir = Math.cos(a + time * 0.8 + 1.57) > 0 ? -1 : 1;
      if (gone) { x += gone * (320 + k * 60); y += (k - 3) * gone * 50 - gone * 40; dir = 1; }
      if (nerv) x += Math.sin(time * 40 + k) * 2;
      fishShape(x, y, dir, 1.15);
    }
    if (nerv && !gone) label('❗', f.x, f.y - 46, { size: 20, color: '#ffd34d' });
  }
  function drawWake(s, lv) {
    if (!lv.fish || hg.stage !== 'swim') return;
    const R = M.wakeR(s);
    for (let k = 0; k < 3; k++) {
      const rr = R * (0.55 + 0.45 * (((time * 1.2 + k / 3) % 1)));
      ctx.strokeStyle = `rgba(140,220,255,${0.45 * (1 - ((time * 1.2 + k / 3) % 1))})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(s.x, s.y, rr, 0, 7); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(160,230,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(s.x, s.y, R, 0, 7); ctx.stroke();
  }
  function drawMounds(lv) {
    if (!lv.mounds) return;
    lv.mounds.forEach((mx, k) => {
      ctx.fillStyle = '#4a4232'; ctx.beginPath(); ctx.ellipse(mx, M.FLOOR + 2, 46, 16, 0, Math.PI, 0); ctx.fill();
      if (k === lv.pipe) {
        ctx.fillStyle = '#8b97a3'; ctx.fillRect(mx - 6, M.FLOOR - 30, 12, 30); ctx.fillStyle = '#5d6873'; ctx.fillRect(mx - 9, M.FLOOR - 33, 18, 6);
      }
      if (k === hg.s.target && (hg.caught || hg.stage === 'fail')) {
        ctx.strokeStyle = 'rgba(200,240,255,.7)'; ctx.lineWidth = 2; ctx.strokeRect(mx - 30, M.FLOOR - 4, 60, 18);
        ctx.save(); ctx.translate(mx, M.FLOOR + 5); ctx.fillStyle = '#b99a6a'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#1b2a3a'; ctx.beginPath(); ctx.arc(10, -3, 1.6, 0, 7); ctx.arc(14, -3, 1.6, 0, 7); ctx.fill(); ctx.restore();
      }
    });
  }
  /** 只有鯊魚鼻子感覺得到的電場：比目魚附近的電場線 */
  function drawField(lv, s) {
    if (!lv.mounds || s.target < 0) return;
    const e = M.sense(s, lv);
    const show = Math.min(1, e / 1.2);
    if (show < 0.05 && !hg.caught) return;
    const mx = lv.mounds[s.target], my = M.FLOOR - 2;
    const a = hg.caught ? 0.7 : show;
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 1; k <= 5; k++) {
      ctx.strokeStyle = `rgba(255,230,110,${0.55 * a * (1 - k / 7)})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(mx - k * 9, my, k * 15, k * 13, 0, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(mx + k * 9, my, k * 15, k * 13, 0, Math.PI, 0); ctx.stroke();
    }
    if (Math.random() < show * 0.5) { const sn = M.snout(s); puff(sn.x + rnd(-8, 8), sn.y + rnd(-8, 8), rnd(-30, 30), rnd(-30, 30), 'spark', rnd(1.2, 2.4), 0.3); }
    ctx.globalCompositeOperation = 'source-over';
  }
  function drawDark(s) {
    screen();
    const px = sx(s.x + 20), py = sy(s.y), r = 180 * cam.s;
    const g = ctx.createRadialGradient(px, py, r * 0.35, px, py, r * 1.7);
    g.addColorStop(0, 'rgba(2,8,16,0)'); g.addColorStop(0.5, 'rgba(2,8,16,.5)'); g.addColorStop(1, 'rgba(2,8,16,.86)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function drawHunt() {
    const lv = lvNow(), s = hg.s;
    fitHunt();
    drawWater(lv.dark);
    world();
    drawCurrent(lv);
    drawFinish(lv);
    drawGates(lv);
    drawRings(lv);
    drawFloor(lv);
    drawMounds(lv);
    drawFish(lv);
    drawWake(s, lv);
    if (hg.ghost) { sharkAt(hg.ghost, { ghost: true, wag: hg.input.swim && hg.stage === 'swim' ? Math.sin(time * 14) : Math.sin(time * 3) * 0.2 }); if (sx(hg.ghost.x) > 40 && sx(hg.ghost.x) < cw - 40) label(T('光滑皮膚', 'Smooth skin'), hg.ghost.x, hg.ghost.y - 36, { size: 11, color: '#e6f2ff' }); }
    const wag = hg.stage === 'swim' ? (hg.input.swim ? Math.sin(time * 15) : Math.sin(time * 3) * 0.25) : Math.sin(time * 4) * 0.3;
    const glow = lv.mounds ? Math.min(1, M.sense(s, lv) / 1.2) : 0;
    if (lv.dark) { drawDark(s); if (lv.mounds) lv.mounds.forEach((mx) => { ctx.strokeStyle = 'rgba(200,180,140,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(mx, M.FLOOR + 2, 46, 16, 0, Math.PI, 0); ctx.stroke(); }); }
    drawParts();
    drawField(lv, s);
    sharkAt(s, { wag, mouth: s.lunge > 0 ? 1 : hg.caught ? 0.5 : 0, spots: !!lv.mounds, dizzy: hg.stage === 'fail' && ['urchin', 'hit', 'net'].includes(hg.result), glow });
    if (hg.stage === 'fail' && hg.result === 'net') { ctx.strokeStyle = 'rgba(210,220,210,.8)'; ctx.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(s.x - 40, s.y + k * 7); ctx.lineTo(s.x + 40, s.y + k * 7 + 4); ctx.stroke(); } }
    // 往下沉的提示：速度不夠、正在沉
    if (hg.stage === 'swim' && s.sink > 14 && !lv.mounds) label(T('往下沉…', 'Sinking…'), s.x, s.y + 44, { size: 12.5, color: '#ffd9a8' });
    if (hg.stage === 'swim' && hg.ptr && !hg.demo) { screen(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([4, 6]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx(s.x), sy(s.y)); ctx.lineTo(ptrPos.x, ptrPos.y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(ptrPos.x, ptrPos.y, 9, 0, 7); ctx.fill(); world(); }
    hud(lv, s);
  }
  const ptrPos = { x: 0, y: 0 };
  function hud(lv, s) {
    screen();
    const name = `${LEVEL_TEXT[lv.id].ico} ${T(`第 ${hg.lv + 1} 關：`, `Level ${hg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`;
    text(name, cw / 2, 18, { size: narrow ? 13.5 : 15 });
    let info = T(`第 ${hg.tries} 次`, `Try ${hg.tries}`);
    if (hg.stage !== 'ready') {
      const t = s.t.toFixed(1);
      info = lv.limit && lv.id === 'skin' ? T(`⏱ ${t} / ${lv.limit} 秒`, `⏱ ${t} / ${lv.limit} s`) : T(`⏱ ${t} 秒`, `⏱ ${t} s`);
      if (lv.limit && lv.id !== 'skin') info += T(`（最多 ${lv.limit}）`, ` (max ${lv.limit})`);
    }
    const late = lv.limit && s.t > lv.limit - 3 && hg.stage === 'swim';
    text(info, cw / 2, 38, { size: 12.5, color: late ? '#ff9a7a' : '#ffe3b8' });
    // 進度條（第 1、2 關）
    if (!lv.fish && !lv.mounds) {
      const w = Math.min(cw - 150, 300), x0 = cw / 2 - w / 2, y = 56;
      ctx.fillStyle = 'rgba(4,16,32,.6)'; ctx.beginPath(); ctx.roundRect(x0 - 4, y - 5, w + 8, 10, 5); ctx.fill();
      const p = clamp((s.x - lv.x0) / (lv.len - lv.x0), 0, 1);
      ctx.fillStyle = '#94dfe1'; ctx.beginPath(); ctx.roundRect(x0, y - 2, w * p, 4, 2); ctx.fill();
      if (hg.ghost) { const gp = clamp((hg.ghost.x - lv.x0) / (lv.len - lv.x0), 0, 1); ctx.fillStyle = '#ffffffaa'; ctx.beginPath(); ctx.arc(x0 + w * gp, y, 4, 0, 7); ctx.fill(); }
      ctx.font = `14px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🦈', x0 + w * p, y - 1); ctx.fillText('🏁', x0 + w + 12, y - 1);
    }
    // 左邊的表：速度（綠線＝胸鰭撐得住）、第 4 關多一支電感應
    const two = !!lv.mounds, bw = narrow ? 14 : 18, gap = narrow ? 30 : 38, x0 = 10, y0 = 70, h = clamp(ch * 0.3, 70, 170), w = (two ? gap * 2 : gap) + 12;
    ctx.fillStyle = 'rgba(4,16,32,.66)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 46, 12); ctx.fill();
    const bx = x0 + 6 + (gap - bw) / 2, by = y0 + 22;
    const vmax = 230, vf = clamp(s.v / vmax, 0, 1), lift = M.V_LIFT / vmax;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, h);
    ctx.fillStyle = 'rgba(80,220,120,.22)'; ctx.fillRect(bx, by, bw, h * (1 - lift));
    ctx.fillStyle = s.v >= M.V_LIFT ? '#5be28a' : s.v > 70 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(bx, by + h - vf * h, bw, vf * h);
    ctx.strokeStyle = '#7dffa6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx - 4, by + h * (1 - lift)); ctx.lineTo(bx + bw + 4, by + h * (1 - lift)); ctx.stroke();
    ctx.font = `800 ${narrow ? 12 : 14}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = s.v >= M.V_LIFT ? '#7dffa6' : '#fff'; ctx.fillText(`${Math.round(s.v)}`, bx + bw / 2, y0 + 11);
    ctx.font = `700 ${narrow ? 10.5 : 11.5}px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('速度', 'Speed'), bx + bw / 2, by + h + 12);
    if (two) {
      const ex = bx + gap, e = clamp(M.sense(s, lv) / 3, 0, 1);
      ctx.fillStyle = '#0b1626'; ctx.fillRect(ex, by, bw, h);
      ctx.fillStyle = e > 0.33 ? '#ffe66d' : '#8a7a3a'; ctx.fillRect(ex, by + h - e * h, bw, e * h);
      ctx.font = `800 ${narrow ? 12 : 14}px ${FONT}`; ctx.fillStyle = e > 0.33 ? '#ffe66d' : '#fff'; ctx.fillText('⚡', ex + bw / 2, y0 + 11);
      ctx.font = `700 ${narrow ? 10.5 : 11.5}px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('電', 'E'), ex + bw / 2, by + h + 12);
      // 咬錯幾次
      for (let k = 0; k < 3; k++) { ctx.fillStyle = k < s.wrong ? '#c98a4a' : 'rgba(255,255,255,.18)'; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x0 + w / 2 + (k - 1) * 13, y0 + h + 58, 5, 0, 7); ctx.fill(); ctx.stroke(); }
    }
    text(T('綠線以上不會沉', 'Above green: no sinking'), x0 + w + 6, by + h * (1 - lift), { size: 10.5, color: '#9ff0bc', align: 'left', weight: 600 });
    if (hg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); text(T('按住畫面開始游', 'Hold the screen to swim'), cw / 2 + (narrow ? 30 : 0), ch * 0.55, { size: narrow ? 16 : 19, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    world();
  }

  // ---------- 玩法二：鯊魚身體工作坊 ----------
  function labStep(dt) {
    stepParts(dt);
    const lv = lab.liver;
    const target = lv.stop ? 170 : 0;
    const sp = lv.stop ? M.sinkSpeed(lv.pick) * 0.6 : 140;
    lv.y = lv.y < target ? Math.min(target, lv.y + sp * dt) : Math.max(target, lv.y - sp * dt);
    for (const key of ['tail', 'skin']) {
      const st = lab[key];
      if (st.run) {
        st.run.t += dt;
        if (st.run.t >= st.run.dur) {
          st.last = { ...st.run }; st.run = null;
          const id = key === 'tail' ? `${st.pick}-${st.course}` : st.pick;
          if (!st.tried.includes(id)) st.tried.push(id);
          ding(); renderPanel();
        }
      }
    }
    if (Math.random() < dt * 6) puff(rnd(-400, 400), 250, rnd(-10, 10), rnd(-40, -20), 'bubble', rnd(2, 4), rnd(2, 4));
  }
  function arrow(x, y, len, col, lbl, up) {
    const d = up ? -1 : 1;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + d * (len - 12)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 12, y + d * (len - 14)); ctx.lineTo(x + 12, y + d * (len - 14)); ctx.lineTo(x, y + d * (len + 4)); ctx.fill();
    ctx.lineCap = 'butt';
    label(lbl, x + (x > 0 ? 70 : -70), y + d * len * 0.6, { size: 13, color: col });
  }
  function drawLab() {
    fitLab();
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#2c8cc0'); g.addColorStop(1, '#0d3657');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 水族箱的框
    ctx.strokeStyle = 'rgba(220,245,255,.25)'; ctx.lineWidth = 4; ctx.strokeRect(-400, -230, 800, 470);
    ctx.fillStyle = '#d9c08c'; ctx.fillRect(-398, 210, 796, 28);
    drawParts();
    const st = lab.st;
    if (st === 'liver') {
      const L1 = lab.liver, y = -40 + L1.y, swim = !L1.stop;
      const off = swim ? (time * 160) % 80 : 0;
      ctx.strokeStyle = 'rgba(220,245,255,.25)'; ctx.lineWidth = 2;
      if (swim) for (let i = 0; i < 12; i++) { const yy = -200 + (i * 37) % 380, xx = 380 - ((i * 113 + off * 6) % 780); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 30, yy); ctx.stroke(); }
      ctx.save(); ctx.translate(0, y); ctx.scale(2.2, 2.2);
      if (L1.pick === 'bladder') { fishShape(0, 0, 1, 3.6, '#c9d8b0'); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-4, -2, 12, 5, 0, 0, 7); ctx.fill(); }
      else {
        drawShark({ wag: swim ? Math.sin(time * 12) : 0 });
        ctx.fillStyle = L1.pick === 'oil' ? 'rgba(255,200,80,.85)' : 'rgba(170,70,70,.85)'; ctx.beginPath(); ctx.ellipse(0, 2, 16, 6, 0, 0, 7); ctx.fill();
      }
      ctx.restore();
      const rho = M.density(L1.pick), wl = 70 * rho / M.RHO.sea;
      arrow(-150, y - 10, 70, '#7fd3ff', T('浮力', 'Buoyancy'), true);
      arrow(150, y + 10, wl, '#ffb36b', T('重量', 'Weight'), false);
      if (swim && L1.pick !== 'bladder') arrow(40, y - 30, Math.max(8, wl - 70) + 26, '#9ff0bc', T('胸鰭升力', 'Fin lift'), true);
      topText(`${LIVER_TEXT[L1.pick][0]} ${L(LIVER_TEXT[L1.pick][1])}：${T(`每公升 ${(rho / 1000).toFixed(3)} 公斤`, `${(rho / 1000).toFixed(3)} kg per litre`)}`, 0, { size: narrow ? 13 : 14, color: '#fff3d6' });
      topText(T(`海水每公升 1.025 公斤`, 'Seawater: 1.025 kg per litre'), 1, { size: 12, color: '#cfe9f1' });
      if (L1.stop) label(M.sinkSpeed(L1.pick) > 0 ? T('往下沉…', 'Sinking…') : T('停在原地！', 'Staying put!'), 0, y + 80, { size: 15, color: '#ffd9a8' });
    } else if (st === 'tail' || st === 'skin') {
      const S = lab[st], run = S.run || S.last;
      const p = run ? Math.min(1, run.t / run.dur) : 0;
      const course = st === 'tail' ? S.course : 'straight';
      // 路線
      if (course === 'turns') {
        for (const [x, y] of [[-200, -60], [0, 60], [200, -60]]) { ctx.fillStyle = '#c0626e'; ctx.beginPath(); ctx.roundRect(x - 26, y - 70, 52, 140, 20); ctx.fill(); ctx.fillStyle = '#e48a7a'; ctx.beginPath(); ctx.arc(x, y - 40, 10, 0, 7); ctx.arc(x - 8, y + 20, 9, 0, 7); ctx.fill(); }
      }
      ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath();
      const path = (u) => (course === 'turns' ? { x: -340 + u * 680, y: Math.sin(u * Math.PI * 3) * 120 } : { x: -340 + u * 680, y: 20 });
      for (let u = 0; u <= 1.001; u += 0.02) { const q = path(u); u ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
      ctx.stroke(); ctx.setLineDash([]);
      const q = path(p), q2 = path(Math.min(1, p + 0.01));
      const ang = Math.atan2(q2.y - q.y, q2.x - q.x) || 0;
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(ang); ctx.scale(1.3, 1.3); drawShark({ wag: S.run ? Math.sin(time * 14) : 0 });
      if (st === 'tail' && S.pick === 'fan') { ctx.fillStyle = '#4f7fa6'; ctx.beginPath(); ctx.moveTo(-42, 0); ctx.arc(-42, 0, 22, Math.PI * 0.62, Math.PI * 1.38); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      // 第二條：光滑皮膚的影子（皮膚站）
      if (st === 'skin' && run) { const pg = Math.min(1, run.t / (run.dur * M.skinSpeed(S.pick) / 100)); const gq = { x: -340 + pg * 680, y: 110 }; ctx.save(); ctx.translate(gq.x, gq.y); ctx.scale(1.3, 1.3); drawShark({ ghost: true, wag: S.run ? Math.sin(time * 14) : 0 }); ctx.restore(); label(T('光滑皮膚', 'Smooth skin'), gq.x, 80, { size: 11, color: '#e6f2ff' }); }
      if (st === 'skin') {
        // 放大鏡：看皮膚
        const k = S.pick, mx = 250, my = -150;
        ctx.fillStyle = '#20405e'; ctx.beginPath(); ctx.arc(mx, my, 62, 0, 7); ctx.fill(); ctx.strokeStyle = '#e8f3ff'; ctx.lineWidth = 5; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(mx, my, 58, 0, 7); ctx.clip();
        if (k === 'smooth') { ctx.fillStyle = '#6f9fc2'; ctx.fillRect(mx - 60, my - 60, 120, 120); }
        else {
          const size = k === 'big' ? 30 : 14, rot = k === 'sideways' ? Math.PI / 2 : 0;
          ctx.fillStyle = '#5b8db4'; ctx.fillRect(mx - 60, my - 60, 120, 120);
          for (let yy = -60; yy < 60; yy += size * 0.9) for (let xx = -60; xx < 60; xx += size) {
            ctx.save(); ctx.translate(mx + xx + ((yy / size) % 2 ? size / 2 : 0), my + yy); ctx.rotate(rot);
            ctx.fillStyle = '#86b4d6'; ctx.beginPath(); ctx.moveTo(-size * 0.45, -size * 0.35); ctx.lineTo(size * 0.5, 0); ctx.lineTo(-size * 0.45, size * 0.35); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#3f6f94'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-size * 0.4, 0); ctx.lineTo(size * 0.4, 0); ctx.stroke();
            ctx.restore();
          }
        }
        // 水流線
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
        const rough = k === 'big' ? 9 : k === 'smooth' || k === 'sideways' ? 5 : 1.5;
        for (let yy = -40; yy <= 40; yy += 20) { ctx.beginPath(); for (let xx = -60; xx <= 60; xx += 6) { const w = Math.sin(xx * 0.3 + time * 8 + yy) * rough * (0.4 + 0.6 * Math.random()); xx === -60 ? ctx.moveTo(mx + xx, my + yy + w) : ctx.lineTo(mx + xx, my + yy + w); } ctx.stroke(); }
        ctx.restore();
        label(T('🔍 放大看皮膚', '🔍 Skin up close'), mx, my + 78, { size: 12.5, color: '#fff3d6' });
      }
      if (run && !S.run) topText(st === 'tail' ? T(`${L(TAIL_TEXT[run.pick][1])}：${run.dur.toFixed(1)} 秒`, `${L(TAIL_TEXT[run.pick][1])}: ${run.dur.toFixed(1)} s`) : T(`速度 ${M.skinSpeed(run.pick)}（光滑＝100）`, `Speed ${M.skinSpeed(run.pick)} (smooth = 100)`), 0, { size: narrow ? 14 : 16, color: '#ffe3b8' });
    } else {
      // 答答看：一條鯊魚和三個重點
      ctx.save(); ctx.translate(0, -10); ctx.scale(3, 3); drawShark({ wag: Math.sin(time * 3) * 0.4, glow: 0.5 + 0.5 * Math.sin(time * 3), mouth: lab.quiz.q === 2 ? 0.8 : 0 }); ctx.restore();
      label(T('⚡ 羅倫氏壺腹', '⚡ Ampullae'), 150, -90, { size: 14, color: '#ffe66d' });
      label(T('〰 側線', '〰 Lateral line'), -100, 75, { size: 14, color: '#cfe9f1' });
      label(T('🦷 一排排的牙', '🦷 Rows of teeth'), 140, 80, { size: 14, color: '#fff' });
    }
  }

  // ---------- 隊長說的話 ----------
  function huntTalk() {
    const lv = lvNow(), id = lv.id;
    if (hg.stage === 'ready') return L(READY[id]);
    if (hg.stage === 'swim') {
      if (hg.demo) return T('看隊長示範：注意速度表和什麼時候放開手。', 'Watch the Captain: keep an eye on the speed bar and when to let go.');
      if (lv.mounds) {
        if (hg.noteT > 0 && hg.note === 'pipe') return T('<b>只有味道！</b>管子冒出來的是魚的味道，魚不在這裡。', '<b>Only smell!</b> The pipe gives off the fish’s smell, but the fish is not here.');
        if (hg.noteT > 0 && hg.note === 'sand') return T(`<b>呸！是沙子。</b>這裡沒有電訊號。還可以錯 ${3 - hg.s.wrong} 次。`, `<b>Yuck, sand!</b> No electric signal here. ${3 - hg.s.wrong} more misses allowed.`);
        if (M.sense(hg.s, lv) > 0.5) return T('<b>⚡ 鼻子麻麻的！</b>附近有微弱的電。電越強，魚越近——停下來，按<b>😮 咬！</b>', '<b>⚡ Your snout tingles!</b> There is faint electricity nearby. Stronger means closer: stop and press <b>😮 Bite!</b>');
        return T('黑漆漆的看不到。<b>貼著沙子慢慢游</b>，電訊號離遠一點就弱很多。', 'It is pitch dark. <b>Swim slowly close to the sand</b>: the electric signal fades fast with distance.');
      }
      if (lv.fish) {
        if (M.nervous(hg.s, lv)) return T('<b>魚開始緊張了！</b>快<b>放開手</b>，別再擺尾巴。', '<b>The fish are getting nervous!</b> <b>Let go</b> and stop beating your tail.');
        if (!hg.input.swim) return T('<b>滑行中……</b>水波好小。慢慢沉下去，進了綠圈就<b>咬！</b>', '<b>Gliding…</b> tiny ripples. Sink down slowly and <b>bite</b> inside the green circle!');
        return T('尾巴一擺，<b>藍色的水波圈</b>就變大。別讓它碰到魚！', 'Each tail beat makes the <b>blue ripple ring</b> grow. Don’t let it touch the fish!');
      }
      if (hg.s.sink > 14) return T('<b>放開了，鯊魚在往下沉！</b>速度不夠，胸鰭就沒有升力。', '<b>You let go, and the shark is sinking!</b> Too slow, and the fins make no lift.');
      if (lv.id === 'skin' && hg.ghost && hg.ghost.x < hg.s.x - 40) return T('看！<b>光滑皮膚的影子</b>做一模一樣的動作，卻越來越落後。', 'Look! The <b>smooth-skin ghost</b> does exactly the same thing but falls further behind.');
      return T('很好！一直游，速度表在<b>綠線</b>以上就不會沉。手指往上、往下，鯊魚就跟著轉。', 'Great! Keep swimming: above the <b>green line</b> you won’t sink. Move your finger up or down to steer.');
    }
    if (hg.stage === 'win') return hg.demo ? T('看到了嗎？換你試試看！', 'Did you see? Your turn!') : L(WIN[id]);
    const r = hg.result;
    const fixKey = r === 'hungry' && lv.mounds ? 'hungry4' : r;
    return `${L(FAIL[r])}${r === 'late' && hg.ghost ? T(' 光滑皮膚的影子更慢！', ' The smooth ghost is even slower!') : ''}<br>${L(FIX[fixKey])}`;
  }
  function labTalk() {
    const st = lab.st;
    if (st === 'liver') {
      const L1 = lab.liver;
      if (L1.tried.length < 3) return T(`鯊魚<b>沒有魚鰾</b>，那牠怎麼不沉下去？選一種，再按<b>✋ 停下來</b>看看。（試過 ${L1.tried.length} / 3 種）`, `Sharks have <b>no swim bladder</b>, so how do they stay up? Pick one, then press <b>✋ Stop</b>. (Tried ${L1.tried.length} / 3)`);
      const Q = LAB_Q.liver; if (L1.picked !== null) return L(Q.why[L1.picked]);
      return T('三種都試過了！油比海水輕，<b>大油肝</b>讓鯊魚沉得很慢。最後一題：', 'All three tried! Oil is lighter than seawater, so the <b>oily liver</b> makes the shark sink slowly. One last question:');
    }
    if (st === 'tail') {
      const S = lab.tail;
      if (S.tried.length < 4) return T(`EP.182 說：新月形尾巴像<b>法拉利</b>，扇形尾巴像<b>坦克車</b>。每種尾巴都比兩種比賽！（${S.tried.length} / 4）`, `EP.182 says a crescent tail is like a <b>sports car</b> and a fan tail is like a <b>tank</b>. Race each tail on both courses! (${S.tried.length} / 4)`);
      if (S.picked !== null) return L(LAB_Q.tail.why[S.picked]);
      return T('四場都比完了！來回答：', 'All four races done! Now answer:');
    }
    if (st === 'skin') {
      const S = lab.skin;
      if (S.tried.length < 4) return T(`鯊魚皮摸起來像<b>砂紙</b>，上面是一片片像小牙齒的<b>盾鱗</b>。四種皮膚都試試看！（${S.tried.length} / 4）`, `Shark skin feels like <b>sandpaper</b>: it is covered in tiny tooth-like <b>denticles</b>. Try all four skins! (${S.tried.length} / 4)`);
      if (S.picked !== null) return L(LAB_Q.skin.why[S.picked]);
      return T('四種都試過了！來回答：', 'All four tried! Now answer:');
    }
    const Qz = lab.quiz;
    if (Qz.q >= QUIZ.length) return T('<b>你是鯊魚設計師了！</b>鯊魚很少咬人，可是很多鯊魚需要保護。去水族館看鯊魚的時候，找找牠鼻子上的小洞！', '<b>You are a shark designer!</b> Sharks rarely bite people, but many sharks need protecting. Next time you see a shark at an aquarium, look for the little pores on its snout!');
    const Q = QUIZ[Qz.q];
    if (Qz.picked === Q.ok) return L(Q.why[Q.ok]);
    if (Qz.wrong !== null) return L(Q.why[Qz.wrong]);
    return T('答答看！', 'Have a go!');
  }

  // ---------- 面板 ----------
  function starStr(n) { return '★'.repeat(n) + '☆'.repeat(3 - n); }
  function dexHtml() {
    return `<div class="dex"><h3>${T('鯊魚紀錄卡', 'Shark record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${hg.fresh === r.id ? ' fresh' : ''}${hg.showRec === r.id ? ' on' : ''}" aria-pressed="${hg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.year}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hg.showRec ? `<p class="fact">${REC[hg.showRec].ico} ${records.includes(hg.showRec) ? L(REC[hg.showRec].text) : T(`還沒拿到。${L(REC[hg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[hg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hg.stage, canBite = !!(lv.fish || lv.mounds);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦈 ${T('出發！', 'Go!')}</button>` : ''}
        ${st === 'swim' ? `<div class="pad">
            <button class="pm hold" id="up" type="button" aria-label="${T('往上', 'Up')}" ${hg.demo ? 'disabled' : ''}>▲</button>
            <button class="cta hold burn" id="swimbtn" type="button" ${hg.demo ? 'disabled' : ''}>🌊 ${T('按住游', 'Hold to swim')}</button>
            <button class="pm hold" id="down" type="button" aria-label="${T('往下', 'Down')}" ${hg.demo ? 'disabled' : ''}>▼</button>
          </div>
          ${canBite ? `<button class="cta grab" id="bite" type="button" ${hg.demo ? 'disabled' : ''}>😮 ${T('咬！', 'Bite!')}</button>` : ''}
          <p class="keys">${T(`鍵盤：空白鍵或 → 游、↑ ↓ 轉${canBite ? '、Enter 或 B 咬' : ''}`, `Keyboard: Space or → to swim, ↑ ↓ to steer${canBite ? ', Enter or B to bite' : ''}`)}</p>` : ''}
        ${st === 'win' ? `${!hg.demo ? `<div class="result"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${T('過關！', 'Cleared!')} <span class="stars" aria-label="${T(`${hg.stars} 顆星`, `${hg.stars} stars`)}">${starStr(hg.stars)}</span><small>${T(`${hg.s.t.toFixed(1)} 秒`, `${hg.s.t.toFixed(1)} s`)}${hg.ghost ? T(`・光滑皮膚的影子還差 ${Math.max(0, Math.round(lv.len - hg.ghost.x))} 格`, ` · the smooth ghost was ${Math.max(0, Math.round(lv.len - hg.ghost.x))} units behind`) : ''}</small></h3></div>
            <p class="real">${starHelp(lv)}</p></div>` : ''}
          ${hg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : hg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：鯊魚身體工作坊 →', 'Next: the shark body lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${hg.fails >= 2 && !hg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${hg.lv === i}" ${i > top || st === 'swim' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? `<i>${starStr(best[i])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRun());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      $('#bite')?.addEventListener('click', doBite);
      bindHold($('#swimbtn'), (on) => { hg.btn.swim = on; });
      bindHold($('#up'), (on) => { hg.btn.turn = on ? -1 : hg.btn.turn === -1 ? 0 : hg.btn.turn; });
      bindHold($('#down'), (on) => { hg.btn.turn = on ? 1 : hg.btn.turn === 1 ? 0 : hg.btn.turn; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      huntKey = ''; updateHunt(true);
    } else {
      const st = lab.st;
      let body = '';
      if (st === 'liver') {
        const L1 = lab.liver, Q = LAB_Q.liver;
        body = `<div class="choices">${M.LIVERS.map((l) => `<button type="button" data-liver="${l.id}" aria-pressed="${L1.pick === l.id}" class="${L1.tried.includes(l.id) ? 'tried' : ''}"><span class="big">${LIVER_TEXT[l.id][0]}</span>${L(LIVER_TEXT[l.id][1])}</button>`).join('')}</div>
          <button class="cta" id="stop" type="button">${L1.stop ? `🏊 ${T('再游起來', 'Swim again')}` : `✋ ${T('停下來', 'Stop')}`}</button>
          ${L1.tried.length >= 3 ? quizBlock(Q, L1.picked, 'lq') : ''}`;
      } else if (st === 'tail') {
        const S = lab.tail;
        body = `<div class="choices two">${Object.keys(TAIL_TEXT).map((k) => `<button type="button" data-tail="${k}" aria-pressed="${S.pick === k}"><span class="big">${TAIL_TEXT[k][0]}</span>${L(TAIL_TEXT[k][1])}<small>${L(TAIL_TEXT[k][2])}</small></button>`).join('')}</div>
          <div class="choices two">${Object.keys(COURSE_TEXT).map((k) => `<button type="button" data-course="${k}" aria-pressed="${S.course === k}"><span class="big">${COURSE_TEXT[k][0]}</span>${L(COURSE_TEXT[k][1])}</button>`).join('')}</div>
          <button class="cta" id="race" type="button" ${S.run ? 'disabled' : ''}>🏁 ${T('比賽！', 'Race!')}</button>
          <table class="grid"><tr><th></th>${Object.keys(COURSE_TEXT).map((c) => `<th>${COURSE_TEXT[c][0]} ${L(COURSE_TEXT[c][1])}</th>`).join('')}</tr>${Object.keys(TAIL_TEXT).map((t) => `<tr><th>${TAIL_TEXT[t][0]} ${L(TAIL_TEXT[t][1])}</th>${Object.keys(COURSE_TEXT).map((c) => { const done = S.tried.includes(`${t}-${c}`); const win = done && M.bestTail(c) === t; return `<td class="${win ? 'win' : ''}">${done ? `${M.tailTime(t, c).toFixed(1)} ${T('秒', 's')}${win ? ' 🏆' : ''}` : '？'}</td>`; }).join('')}</tr>`).join('')}</table>
          ${S.tried.length >= 4 ? quizBlock(LAB_Q.tail, S.picked, 'tq') : ''}`;
      } else if (st === 'skin') {
        const S = lab.skin;
        body = `<div class="choices four">${Object.keys(SKIN_TEXT).map((k) => `<button type="button" data-skin="${k}" aria-pressed="${S.pick === k}" class="${S.tried.includes(k) ? 'tried' : ''}"><span class="big">${SKIN_TEXT[k][0]}</span>${L(SKIN_TEXT[k][1])}${S.tried.includes(k) ? `<small>${T('速度', 'Speed')} ${M.skinSpeed(k)}</small>` : ''}</button>`).join('')}</div>
          <button class="cta" id="swimtest" type="button" ${S.run ? 'disabled' : ''}>🏁 ${T('游游看！', 'Test swim!')}</button>
          ${S.tried.length >= 4 ? quizBlock(LAB_Q.skin, S.picked, 'sq') : ''}`;
      } else {
        const Qz = lab.quiz;
        if (Qz.q < QUIZ.length) { const Q = QUIZ[Qz.q]; body = `<fieldset class="quiz"><legend><i>${Qz.q + 1}</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-ans="${i}" class="${Qz.picked === i ? (i === Q.ok ? 'right' : 'wrong') : Qz.wrong === i ? 'wrong' : ''}" ${Qz.picked === Q.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>${Qz.picked === Q.ok ? `<button class="cta next" id="nextq" type="button">${Qz.q < QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}`; }
      }
      const all = STATIONS.every(([k]) => labDone[k]);
      panel.innerHTML = `
        <div class="stations" role="group" aria-label="${T('工作站', 'Stations')}">${STATIONS.map(([k, ico, name]) => `<button type="button" data-st="${k}" aria-pressed="${st === k}" class="${labDone[k] ? 'got' : ''}"><span class="big">${ico}</span>${L(name)}${labDone[k] ? '<i>✓</i>' : ''}</button>`).join('')}</div>
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${labTalk()}</p></div>
        ${body}
        ${all ? `<div class="badge"><span class="big">🏅</span><b>${T('鯊魚設計師', 'Shark designer')}</b><span>${T('四個工作站都完成了！', 'All four stations done!')}</span></div>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${labDone.liver ? 'done' : ''}">${T('找出鯊魚為什麼不會一直沉', 'Find out why sharks don’t sink fast')}</li>
          <li class="${labDone.tail ? 'done' : ''}">${T('兩種尾巴各比兩場', 'Race both tails on both courses')}</li>
          <li class="${labDone.skin ? 'done' : ''}">${T('找出最快的皮膚', 'Find the fastest skin')}</li>
          <li class="${labDone.quiz ? 'done' : ''}">${T('答對三題鯊魚問答', 'Answer three shark questions')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => { lab.st = b.dataset.st; pop(600, 0.08); parts.length = 0; renderPanel(); }; });
      panel.querySelectorAll('[data-liver]').forEach((b) => { b.onclick = () => { lab.liver.pick = b.dataset.liver; lab.liver.stop = false; pop(640, 0.08); renderPanel(); }; });
      $('#stop')?.addEventListener('click', () => { const L1 = lab.liver; L1.stop = !L1.stop; if (L1.stop) { tone('sine', 500, 200, 0.4, 0.1); if (!L1.tried.includes(L1.pick)) L1.tried.push(L1.pick); } else swish(); renderPanel(); });
      panel.querySelectorAll('[data-tail]').forEach((b) => { b.onclick = () => { if (lab.tail.run) return; lab.tail.pick = b.dataset.tail; lab.tail.last = null; pop(640, 0.08); renderPanel(); }; });
      panel.querySelectorAll('[data-course]').forEach((b) => { b.onclick = () => { if (lab.tail.run) return; lab.tail.course = b.dataset.course; lab.tail.last = null; pop(640, 0.08); renderPanel(); }; });
      $('#race')?.addEventListener('click', () => { const S = lab.tail; if (S.run) return; ac(); S.run = { t: 0, dur: M.tailTime(S.pick, S.course), pick: S.pick }; swish(); renderPanel(); });
      panel.querySelectorAll('[data-skin]').forEach((b) => { b.onclick = () => { if (lab.skin.run) return; lab.skin.pick = b.dataset.skin; lab.skin.last = null; pop(640, 0.08); renderPanel(); }; });
      $('#swimtest')?.addEventListener('click', () => { const S = lab.skin; if (S.run) return; ac(); S.run = { t: 0, dur: 3.2 * 100 / M.skinSpeed(S.pick), pick: S.pick }; swish(); renderPanel(); });
      panel.querySelectorAll('[data-lq]').forEach((b) => { b.onclick = () => labAnswer('liver', +b.dataset.lq); });
      panel.querySelectorAll('[data-tq]').forEach((b) => { b.onclick = () => labAnswer('tail', +b.dataset.tq); });
      panel.querySelectorAll('[data-sq]').forEach((b) => { b.onclick = () => labAnswer('skin', +b.dataset.sq); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => quizAnswer(+b.dataset.ans); });
      $('#nextq')?.addEventListener('click', nextQuestion);
      updateLabAria();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hg.showRec = hg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  function starHelp(lv) {
    const third = lv.rings.length ? T('穿過全部泡泡圈', 'pass every bubble ring') : lv.fish ? T('魚一次都沒緊張', 'never make the fish nervous') : T('一口沙都沒咬', 'never bite sand');
    return T(`★ 過關　★ ${lv.par} 秒內　★ ${third}`, `★ clear · ★ within ${lv.par} s · ★ ${third}`);
  }
  function quizBlock(Q, picked, key) {
    return `<fieldset class="quiz"><legend><i>?</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-${key}="${i}" class="${picked === i ? (i === Q.ok ? 'right' : 'wrong') : ''}" ${picked === Q.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>`;
  }
  function markDone(k) {
    if (labDone[k]) return;
    labDone[k] = true; save('kidsci-sharkel-lab', labDone);
    confetti(0, -40); fanfare();
  }
  function labAnswer(k, i) {
    const S = lab[k], Q = LAB_Q[k];
    if (S.picked === Q.ok) return;
    S.picked = i; ac();
    if (i === Q.ok) { ding(); markDone(k); } else { tone('triangle', 300, 200, 0.25, 0.1); vib(60); }
    renderPanel();
  }
  function quizAnswer(i) {
    const Qz = lab.quiz, Q = QUIZ[Qz.q];
    if (Qz.picked === Q.ok) return;
    ac();
    if (i === Q.ok) { Qz.picked = i; ding(); } else { Qz.wrong = i; Qz.picked = null; tone('triangle', 300, 200, 0.25, 0.1); vib(60); }
    renderPanel();
  }
  function nextQuestion() {
    const Qz = lab.quiz; Qz.q++; Qz.picked = null; Qz.wrong = null;
    if (Qz.q >= QUIZ.length) { markDone('quiz'); unlock('people'); }
    renderPanel();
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
  let huntKey = '';
  function updateHunt(force) {
    if (tab !== 'hunt' || !$('#talk')) return;
    const talk = huntTalk();
    const lv = lvNow(), s = hg.s;
    const ready = hg.stage === 'swim' && ((lv.fish && Math.hypot(M.fishPos(lv, s.t).x - M.snout(s).x, M.fishPos(lv, s.t).y - M.snout(s).y) < M.BITE_R) || (lv.mounds && M.sense(s, lv) > 1.5));
    const key = `${talk}|${ready}|${hg.input.swim}|${hg.stage}`;
    if (key === huntKey && !force) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#bite')?.classList.toggle('alert', !!ready);
    $('#swimbtn')?.classList.toggle('on', !!hg.input.swim && hg.stage === 'swim');
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[lv.id].name)}：小鯊魚在深度 ${Math.round(s.y)}，速度 ${Math.round(s.v)}。`, `${L(LEVEL_TEXT[lv.id].name)}: the little shark is at depth ${Math.round(s.y)}, speed ${Math.round(s.v)}.`));
  }
  function updateLabAria() { canvas?.setAttribute('aria-label', T('鯊魚身體工作坊的水族箱', 'The shark body lab tank')); }
  function setTab(next) {
    if (tab === next) return;
    if (hg.stage === 'swim') resetRun();
    tab = next; setAmb(0); $('#float').replaceChildren(); parts.length = 0;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · EP.182 · ${T('海洋裡的游泳高手', 'Masters of swimming')}</p>
          <h1>${T('鯊魚<em>超能力</em>大冒險', 'Shark <em>superpower</em> adventure')}</h1>
          <p class="sub">${T('鯊魚沒有魚鰾，停下來就會沉！靠油肝、胸鰭和像砂紙的盾鱗游得又快又穩，最後在黑漆漆的水裡，用鼻子上的「電感覺」找到躲在沙裡的魚。', 'Sharks have no swim bladder, so they sink when they stop! An oily liver, wing-like fins and sandpapery denticles keep them fast and steady, and in pitch-dark water an electric sense on the snout finds fish hiding in the sand.')}</p>
          <p class="safety" role="note">🦈 ${T('鯊魚<b>很少咬人</b>，2025 年全世界只有 65 次；人類每年卻捕殺大約一億條鯊魚，<b>很多鯊魚需要保護</b>。在海邊要聽救生員的話，<b>不要去摸或餵</b>野生鯊魚，在水族館看就好！', 'Sharks <b>rarely bite people</b>: only 65 times worldwide in 2025. People, meanwhile, kill about 100 million sharks a year, and <b>many sharks need protecting</b>. At the beach, listen to the lifeguards and <b>never touch or feed</b> wild sharks. The aquarium is the place to watch them!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">🦈 ${T('鯊魚獵食', 'Shark hunt')}<small>${T('游、躲、用電感覺找魚', 'Swim, sneak, sense electricity')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('身體工作坊', 'Body lab')}<small>${T('比一比油肝、尾巴、皮膚', 'Compare livers, tails and skins')}</small></span></button>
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
          <h2>${T('鯊魚的三個超能力', 'Three shark superpowers')}</h2>
          <div class="steps">
            <article><div class="ico">🛢️</div><h3>${T('不會一直沉的祕密', 'Why sharks don’t sink fast')}</h3><p>${T('硬骨魚有<b>魚鰾</b>（像小氣球），鯊魚沒有。鯊魚靠<b>又大又油的肝臟</b>變輕一點，再靠像飛機翅膀的<b>胸鰭</b>，往前游的時候產生升力。大部分鯊魚還是比海水重一點，停下來會慢慢沉；有些鯊魚可以趴在海底休息。', 'Bony fish have a <b>swim bladder</b> (like a little balloon); sharks don’t. Sharks rely on a <b>big, oily liver</b> to be lighter and on wing-like <b>pectoral fins</b> that make lift as they swim forward. Most sharks are still a little heavier than seawater and slowly sink when they stop; some can rest on the sea floor.')}</p></article>
            <article><div class="ico">🦈</div><h3>${T('像砂紙的盾鱗', 'Sandpaper denticles')}</h3><p>${T('鯊魚皮上是一片片像小牙齒的<b>盾鱗</b>，上面有細細的溝，順著水流排好。科學家把真的鯊魚皮裝在機器上：比磨平的皮游得快大約 12%。工程師也學它做游泳衣、船和水下管子。', 'Shark skin is covered in tiny tooth-like <b>denticles</b> with fine grooves lined up with the flow. On a flapping machine, real shark skin swam about 12% faster than sanded skin. Engineers copy it for swimsuits, boats and underwater tubes.')}</p></article>
            <article><div class="ico">⚡</div><h3>${T('鼻子上的電感覺', 'An electric sense on the snout')}</h3><p>${T('鯊魚鼻子上有很多小洞，叫<b>羅倫氏壺腹</b>，裡面裝滿特別的果凍，連到神經。活的動物呼吸、動肌肉，身上會漏出很微弱的電，鯊魚靠近了就感覺得到——就算魚躲在沙子裡，看不到也聞不到。', 'A shark’s snout is dotted with little pores called the <b>ampullae of Lorenzini</b>, filled with a special jelly and wired to nerves. Living animals leak faint electricity as they breathe and move, and up close the shark can feel it, even when the fish hides in sand where it can’t be seen or smelled.')}</p></article>
          </div>
          <p class="more">${T('魚的身體兩邊還有一條<b>側線</b>，感覺得到水流和水波，所以魚群游泳不會撞在一起，也能發現靠近的鯊魚（EP.182）。新月形的尾巴像法拉利，適合一直快快游；寬寬的尾巴轉彎比較靈活。鯊魚的牙齒一排排往前補，大白鯊一輩子可能用掉兩三萬顆牙（估計的數字）。節目說的「量子感測器」是比喻：科學家發現壺腹裡的果凍很會導電，也有人學它做「量子材料」感測器，但還沒有證據說鯊魚用到量子效應。', 'Fish also have a <b>lateral line</b> along each side that feels currents and ripples, so a school doesn’t crash and can notice an approaching shark (EP.182). A crescent tail is like a sports car, built for fast cruising; broad tails turn more nimbly. Shark teeth move forward row by row, and a white shark may use twenty or thirty thousand in its life (an estimate). The episode’s “quantum sensor” is a figure of speech: the jelly in the ampullae conducts very well, and engineers built a “quantum material” sensor inspired by it, but there is no evidence that sharks use quantum effects.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這兩集：EP.184 講大白鯊的盾鱗、羅倫氏壺腹和一輩子換不完的牙齒；EP.182 講鯊魚的油肝和胸鰭、魚的側線雷達，還有新月形和扇形的尾巴。', 'This experiment game goes with two episodes of Science Good Listen: EP.184 on the white shark’s denticles, ampullae of Lorenzini and endless teeth; EP.182 on the shark’s oily liver and fins, the fish lateral line, and crescent versus fan tails.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽故事', 'Listen on Deep Sea Island')}</a><a class="link-btn alt" href="${EP182}">🎧 EP.182〈${T('水中超跑', 'Underwater supercars')}〉</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = '';
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) setAmb(0); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const aim = (e) => {
      const r = canvas.getBoundingClientRect(); ptrPos.x = e.clientX - r.left; ptrPos.y = e.clientY - r.top;
      hg.ptrTurn = clamp((ptrPos.y - sy(hg.s.y)) / (55 * Math.max(0.6, cam.s)), -1, 1);
    };
    canvas.onpointerdown = (e) => {
      if (tab !== 'hunt') return;
      if (hg.stage === 'ready') { startRun(); }
      if (hg.stage === 'swim' && !hg.demo) { ac(); hg.ptr = true; aim(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointermove = (e) => { if (hg.ptr) aim(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { hg.ptr = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵或 → 游、↑ ↓ 轉、Enter 或 B 咬
  const isKey = (e, list) => list.includes(e.key);
  const K_SWIM = [' ', 'ArrowRight', 'd', 'D'], K_UP = ['ArrowUp', 'w', 'W'], K_DOWN = ['ArrowDown', 's', 'S'], K_BITE = ['Enter', 'b', 'B'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'hunt' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (hg.stage === 'swim' && !hg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec]')) return;
      if (isKey(e, K_SWIM)) { hg.keys.swim = true; e.preventDefault(); }
      else if (isKey(e, K_UP)) { hg.keys.up = true; e.preventDefault(); }
      else if (isKey(e, K_DOWN)) { hg.keys.down = true; e.preventDefault(); }
      else if (isKey(e, K_BITE)) { if (!e.repeat) doBite(); e.preventDefault(); }
    } else if (hg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_SWIM)) hg.keys.swim = false;
    if (isKey(e, K_UP)) hg.keys.up = false;
    if (isKey(e, K_DOWN)) hg.keys.down = false;
  });
  window.addEventListener('blur', () => { hg.keys = { swim: false, up: false, down: false }; hg.btn = { swim: false, turn: 0 }; hg.ptr = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'hunt') { stepHunt(dt); drawHunt(); } else { labStep(dt); drawLab(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { hg.lv = unlockedLevel(); }
  resetRun();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__sharkel = { hg, lab, M, startRun, retry, demo, doBite, selectLevel, setTab, labAnswer, quizAnswer, nextQuestion, QUIZ, play(i) { if (i !== undefined) hg.lv = i; hg.stage = 'ready'; resetRun(); hg.auto = true; startRun(); }, get records() { return records; }, get cleared() { return cleared; }, get labDone() { return labDone; } };
})();
