'use strict';
// 飛鼠夜空滑翔——當一隻台灣的大赤鼯鼠，在夜裡從一棵樹滑到另一棵：爬高（高度就是燃料）、跳出去張開飛膜、
// 用尾巴抬頭低頭閃樹枝、快到樹幹時抬頭張大飛膜剎車、四腳抓樹（夜空滑翔）。
// 再到飛鼠研究站：高度換距離（舊實驗）、紫外線粉紅螢光、飛鼠裝比一比、枯立木保育任務。規則和數字來自 glide-model.js。
(() => {
  const C = window.CONFIG, M = window.GlideModel;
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
    first: { ico: '🌙', name: ['第一次滑翔', 'The first glide'], short: ['第一次', 'First'] },
    tail: { ico: '🌿', name: ['用尾巴閃樹枝', 'Dodge the branches'], short: ['樹枝', 'Branches'] },
    wind: { ico: '🍃', name: ['山風來了', 'Mountain wind'], short: ['山風', 'Wind'] },
    light: { ico: '🔦', name: ['強光和森林地圖', 'Bright lights and the forest map'], short: ['強光', 'Lights'] },
    record: { ico: '🏆', name: ['450 公尺紀錄大滑翔', 'The record 450-metre glide'], short: ['450 m', '450 m'] },
  };
  const READY = {
    first: ['你是台灣的<b>大赤鼯鼠</b>，住在樹洞裡，晚上要滑到對面的樹吃<b>嫩葉</b>。飛鼠不會飛，只會<b>滑翔</b>，一路往下降：先<b>按住 ⬆ 爬高</b>，虛線變綠色再按 <b>🦘 跳</b>。快到樹幹時，在<b>橘色剎車區按住 🪂 剎車</b>，四腳抓住樹！', 'You are a Taiwanese <b>red giant flying squirrel</b> living in a tree hole, and tonight you want the <b>young leaves</b> on the tree opposite. Flying squirrels cannot fly, only <b>glide</b>, always sinking: first <b>hold ⬆ to climb</b>, and when the dashed line turns green press <b>🦘 Leap</b>. Near the trunk, <b>hold 🪂 Brake in the orange brake zone</b> and grab the tree with all four feet!'],
    tail: ['樹枝擋路！滑翔時按 <b>⤴ 抬頭</b>（尾巴往下壓）可以拉平、從樹枝上面過去；按 <b>⤵ 低頭</b>會變快、往下衝。要滑兩次才到嫩葉樹。', 'Branches in the way! While gliding, <b>⤴ Pitch up</b> (tail pressed down) levels you out over a branch, and <b>⤵ Pitch down</b> makes you dive faster. It takes two glides to reach the leafy tree.'],
    wind: ['山上起風了。<b>樹葉往左飄＝逆風</b>：滑不遠，要爬高一點；<b>往右飄＝順風</b>：飛得快，要早一點剎車。中間還有往下吹的風！', 'The wind is up. <b>Leaves blowing left = headwind</b>: you will not glide as far, so climb higher. <b>Blowing right = tailwind</b>: you fly faster, so brake a little earlier. There is a downdraft in the middle too!'],
    light: ['這次你是<b>白面鼯鼠</b>，在大雪山的夜裡。路燈和夜觀遊客的手電筒很亮，被照到會<b>看不清楚、嚇一跳</b>。森林很黑，虛線是你<b>腦中記住的樹</b>：從<b>路燈的亮光上面</b>滑過去，<b>等手電筒轉開</b>再跳。', 'This time you are a <b>white-faced flying squirrel</b> on Dasyueshan at night. The street lamp and the night walkers’ torches are bright, and if they hit you, you are <b>dazzled and startled</b>. The forest is dark: the dashed outlines are the trees <b>you remember</b>. Glide <b>above the lamp’s glow</b> and <b>wait for the torch to swing away</b> before you leap.'],
    record: ['真實紀錄！金氏世界紀錄：<b>大鼯鼠屬</b>的飛鼠滑了 <b>450 公尺</b>，和台灣的大赤鼯鼠同一屬。從山脊上的樹出發，越過整個山谷，滑到對面山坡的嫩葉樹。要<b>爬到最高</b>才夠！小心山谷裡往下吹的風。', 'A true record! Guinness World Records lists a <b>450-metre</b> glide by a <b>giant flying squirrel</b> of the same genus as Taiwan’s red giant flying squirrel. Start from a tree on the ridge and glide right across the valley to the leafy tree on the far slope. You must <b>climb to the very top</b>! Watch out for the downdraft in the valley.'],
  };
  const FAIL_BIG = { ground: ['噗通！掉到地上了', 'Plop! On the ground'], crash: ['💥 撞樹了！', '💥 Crashed into the tree!'], branch: ['🌿 卡到樹枝！', '🌿 Snagged on a branch!'], dawn: ['🌅 天亮了！', '🌅 Dawn!'] };
  const REC = {
    glide: { ico: '🐿️', name: ['滑翔不是飛', 'Gliding, not flying'], text: ['飛鼠沒有翅膀、不會拍動，靠手腳之間的<b>飛膜</b>滑翔，一路往下降，<b>高度就是燃料</b>。科學家在印度看紅大鼯鼠滑翔 71 次：多半從大約 <b>28 公尺</b>高的樹出發，最常滑 <b>26–50 公尺</b>；國家地理說飛鼠一次可以滑 45 到 150 公尺。', 'Flying squirrels have no wings and never flap; they glide on a <b>membrane</b> between their legs and are always sinking, so <b>height is fuel</b>. Scientists watching red giant gliding squirrels in India saw 71 glides: most started from trees about <b>28 m</b> tall and covered <b>26–50 m</b>; National Geographic says a glide can reach 45 to 150 m.'], how: ['過第 1 關', 'Clear level 1'], date: ['飛膜', 'Membrane'] },
    tail: { ico: '🪶', name: ['尾巴方向舵', 'The tail rudder'], text: ['毛茸茸的長尾巴像飛機的<b>方向舵</b>和<b>平衡桿</b>：幫忙轉向、保持穩定；降落前尾巴和身體一起抬起來。抬頭可以把<b>速度換成高度</b>，短短地拉平、閃過樹枝，可是拉太久會太慢。', 'The long bushy tail works like a plane’s <b>rudder</b> and a <b>balancing pole</b>: it helps steer and keeps the glide steady, and it swings up with the body before landing. Pitching up <b>trades speed for height</b> to hop over a branch, but hold it too long and you get too slow.'], how: ['過第 2 關', 'Clear level 2'], date: ['尾巴', 'Tail'] },
    wind: { ico: '🍃', name: ['風也會推你', 'The wind pushes too'], text: ['<b>逆風</b>時往前的速度變慢，同樣的高度滑不遠，要爬高一點；<b>順風</b>時跑得快，要早一點剎車；往下吹的風會讓你掉得更快。所以野外的飛鼠會挑路線和出發的樹。', 'In a <b>headwind</b> you move forward more slowly and the same height takes you less far, so climb higher; in a <b>tailwind</b> you go faster and must brake earlier; a downdraft makes you sink faster. Wild flying squirrels choose their routes and launch trees.'], how: ['過第 3 關', 'Clear level 3'], date: ['風', 'Wind'] },
    map: { ico: '🗺️', name: ['腦中的森林地圖', 'A forest map in the head'], text: ['飛鼠每天晚上在熟悉的森林裡滑翔，要記得<b>哪棵樹多高、多遠</b>。研究發現西伯利亞飛鼠會<b>依樹的高度</b>改變滑翔的方式（2019）。強光會讓夜行動物<b>看不清楚、嚇一跳</b>，所以晚上要減少強光。', 'Flying squirrels glide through a familiar forest every night and must remember <b>how tall and how far away each tree is</b>. A 2019 study found Siberian flying squirrels change how they glide <b>depending on tree height</b>. Bright light <b>dazzles and startles</b> night animals, which is why we should cut down on strong lights at night.'], how: ['過第 4 關', 'Clear level 4'], date: ['地圖', 'Map'] },
    record: { ico: '🏆', name: ['450 公尺紀錄', 'The 450 m record'], text: ['金氏世界紀錄：2004 年，亞洲的<b>大鼯鼠</b>（Petaurista 屬，和台灣的大赤鼯鼠同一屬）滑了 <b>450 公尺</b>，大約 4 個足球場！要從很高的山坡往山谷滑才辦得到。節目說飛鼠單次可以滑超過 90 公尺。', 'Guinness World Records: in 2004 a <b>giant flying squirrel</b> in Asia (genus Petaurista, the same genus as Taiwan’s red giant flying squirrel) glided <b>450 metres</b>, about four football pitches! That takes a launch high on a slope above a valley. The episode says a single glide can be over 90 metres.'], how: ['過第 5 關', 'Clear level 5'], date: ['450 m', '450 m'] },
    oops: { ico: '🪂', name: ['降落要剎車', 'Brake to land'], text: ['科學家讓北美飛鼠跳到裝了測力器的柱子上：<b>滑得越遠，撞上去的力量越大</b>。飛鼠降落前會抬頭、把飛膜張大當<b>空氣剎車</b>。研究認為「降落時撞得輕一點」，很可能就是飛鼠演化出滑翔控制的原因（2007）。', 'Scientists had northern flying squirrels jump onto a pole with force sensors: <b>the farther they glided, the harder they hit</b>. Before landing a squirrel pitches up and spreads its membrane as an <b>air brake</b>. The researchers think softer landings were probably why flying squirrels evolved gliding control (2007).'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['剎車', 'Brake'] },
    ratio: { ico: '📐', name: ['高度換距離', 'Height buys distance'], text: ['<b>滑翔比＝往前的距離 ÷ 往下的高度</b>。沒有上升氣流時，滑翔一定一直往下降，飛膜不會自己產生力氣；想到更遠的樹就要從<b>更高的地方</b>出發，跟出發點一樣高的樹永遠滑不到。', '<b>Glide ratio = distance forward ÷ height lost</b>. Without rising air a glide always sinks, and the membrane makes no energy of its own; to reach a farther tree you must start <b>higher</b>, and a tree as high as your starting point can never be reached.'], how: ['研究站：高度換距離', 'Lab: height buys distance'], date: ['比', 'Ratio'] },
    uv: { ico: '💗', name: ['粉紅螢光', 'Pink glow'], text: ['2019 年科學家發現：在<b>紫外線</b>下，北美三種飛鼠的毛會發出<b>粉紅色螢光</b>，一起比較的灰松鼠、狐松鼠、紅松鼠都不會。為什麼會發光？<b>還不知道</b>。台灣的飛鼠會不會發光？還沒有人研究過！', 'In 2019 scientists found that under <b>ultraviolet light</b> the fur of all three North American flying squirrel species glows <b>pink</b>, while the grey, fox and red squirrels they checked did not. Why? <b>Nobody knows yet</b>. Do Taiwan’s flying squirrels glow? Nobody has checked!'], how: ['研究站：紫外線', 'Lab: ultraviolet'], date: ['UV', 'UV'] },
    suit: { ico: '🪂', name: ['人類的飛鼠裝', 'Human wingsuits'], text: ['飛鼠裝在手腳之間縫上布翼，模仿飛鼠的飛膜，滑翔比大約 <b>2.5～3</b>，時速一百多公里。可是人類沒辦法像飛鼠一樣<b>慢下來停在樹上</b>，一定要打開<b>降落傘</b>。這是受過多年訓練的專業運動，很危險。', 'A wingsuit adds fabric wings between the arms and legs, copying the flying squirrel’s membrane, and glides at about <b>2.5 to 3</b> to 1 at over 100 km/h. But people cannot <b>slow down and perch on a tree</b> like a squirrel; they must open a <b>parachute</b>. It is a dangerous professional sport that takes years of training.'], how: ['研究站：飛鼠裝', 'Lab: wingsuit'], date: ['2.5–3', '2.5–3'] },
    home: { ico: '🌳', name: ['枯立木是家', 'Dead trees are homes'], text: ['大赤鼯鼠、白面鼯鼠白天睡在<b>樹洞</b>裡。站著的枯樹（<b>枯立木</b>）常常有樹洞，留下它就是留下飛鼠的家。晚上<b>減少強光</b>；夜觀時用<b>紅光</b>、不要直照，讓飛鼠安心出門。', 'Red giant and white-faced flying squirrels sleep in <b>tree holes</b> by day. Dead trees that are still standing (<b>snags</b>) often have holes, so keeping them keeps squirrel homes. <b>Cut down bright lights</b> at night, and on night walks use <b>red light</b> and do not shine it straight at animals.'], how: ['研究站：保育任務', 'Lab: conservation'], date: ['樹洞', 'Hole'] },
  };
  const ST_TEXT = {
    ratio: { ico: '📐', name: ['高度換距離', 'Height & distance'] },
    uv: { ico: '💗', name: ['紫外線', 'Ultraviolet'] },
    suit: { ico: '🪂', name: ['飛鼠裝', 'Wingsuit'] },
    home: { ico: '🌳', name: ['保育任務', 'Conservation'] },
  };
  const STATIONS = ['ratio', 'uv', 'suit', 'home'];
  const UV_TEXT = {
    glaucomys: { name: ['北美飛鼠', 'N. American flying squirrel'], fact: ['<b>粉紅色！</b>北美的飛鼠在紫外線下發出粉紅色螢光，背上、肚子都有。', '<b>Pink!</b> North American flying squirrels glow pink under ultraviolet, on their backs and bellies.'] },
    gray: { name: ['灰松鼠', 'Grey squirrel'], fact: ['灰松鼠白天活動，<b>沒有</b>粉紅螢光。', 'Grey squirrels are active by day and do <b>not</b> glow pink.'] },
    fox: { name: ['狐松鼠', 'Fox squirrel'], fact: ['狐松鼠也<b>沒有</b>粉紅螢光。', 'Fox squirrels do <b>not</b> glow pink either.'] },
    red: { name: ['紅松鼠', 'Red squirrel'], fact: ['紅松鼠也<b>沒有</b>。研究裡只有會滑翔的飛鼠會發光。', 'Red squirrels do <b>not</b> either. In the study only the gliding squirrels glowed.'] },
    taiwan: { name: ['台灣的大赤鼯鼠', 'Taiwan’s red giant'], fact: ['<b>還沒有人研究過！</b>台灣的飛鼠會不會發出螢光，還不知道。也許你長大可以去查。', '<b>Nobody has checked yet!</b> We do not know whether Taiwan’s flying squirrels fluoresce. Maybe you can find out one day.'] },
  };
  const SUIT_TEXT = {
    skin: ['飛膜是自己的皮膚，從手腕連到腳踝', 'The membrane is its own skin, from wrist to ankle'],
    plane: ['要從飛機上或懸崖上跳下來', 'Has to jump from a plane or a cliff'],
    perch: ['快到時抬頭剎車，四腳抓住樹幹停下來', 'Pitches up to brake and perches on a trunk'],
    chute: ['不能直接降落，一定要打開降落傘', 'Cannot land by itself; must open a parachute'],
    fast: ['時速一百多公里，非常快', 'Flies at over 100 km/h'],
    tail: ['用毛茸茸的尾巴幫忙轉向和平衡', 'Uses a bushy tail to steer and balance'],
  };
  const SUIT_WHY = {
    skin: ['飛鼠的飛膜是身體的一部分，受傷了還會自己長好。', 'The membrane is part of the squirrel’s body, and it heals by itself.'],
    plane: ['人類要從很高的地方跳，才有足夠的高度滑翔。', 'People need a very high starting point to have enough height to glide.'],
    perch: ['飛鼠可以慢到抓住樹幹，這是人類的飛鼠裝做不到的。', 'A squirrel can slow down enough to grab a trunk; wingsuits cannot.'],
    chute: ['飛鼠裝太快了，最後一定要開傘。', 'A wingsuit is far too fast to land; the parachute is a must.'],
    fast: ['人比飛鼠重得多，要飛很快才有足夠的升力。', 'A person is far heavier, so it must fly very fast to get enough lift.'],
    tail: ['人類沒有尾巴，靠手腳和身體的姿勢控制。', 'People have no tail and steer with their arms, legs and body.'],
  };
  const HOME_TEXT = {
    snag: { ico: '🪵', q: ['森林裡有一棵站著的枯樹（枯立木），上面有樹洞', 'A dead tree is still standing in the forest, with holes in it'], a: [['🪓 砍掉，看起來比較整齊', '🪓 Cut it down to look tidy'], ['🏠 留下來，樹洞是飛鼠的家', '🏠 Keep it: its holes are squirrel homes']], why: [['飛鼠白天睡在樹洞裡。把枯立木砍掉，牠們就沒有家了。（如果它在步道旁可能倒下，要請管理單位評估。）', 'Flying squirrels sleep in tree holes by day. Cut the snag down and they lose their home. (If it might fall on a path, the managers should check it.)'], ['<b>對！</b>枯立木的樹洞是大赤鼯鼠、白面鼯鼠白天睡覺、養寶寶的地方。', '<b>Right!</b> The holes in snags are where red giant and white-faced flying squirrels sleep and raise their young.']] },
    lamp: { ico: '💡', q: ['森林旁邊的停車場有一盞很亮的探照燈', 'A very bright floodlight shines from a car park next to the forest'], a: [['🔆 整晚照亮整片森林', '🔆 Light up the whole forest all night'], ['🌙 晚上關掉，或只往下照地面', '🌙 Switch it off at night, or point it down at the ground']], why: [['整晚的強光會讓夜行動物看不清楚、不敢出來找吃的。', 'All-night bright light dazzles night animals and keeps them from coming out to feed.'], ['<b>對！</b>減少夜間強光，飛鼠才能安心出門滑翔。', '<b>Right!</b> Less bright light at night lets flying squirrels come out and glide safely.']] },
    torch: { ico: '🔦', q: ['夜觀的時候看到一隻飛鼠', 'You spot a flying squirrel on a night walk'], a: [['🔦 用最亮的白光直接照牠的臉', '🔦 Shine your brightest white light in its face'], ['🔴 用紅光、照旁邊，看一下就移開', '🔴 Use red light beside it, look briefly, then move it away']], why: [['強光直照會讓飛鼠嚇到、看不清楚，可能跳錯樹。', 'A bright light in its face startles and dazzles the squirrel, and it could leap the wrong way.'], ['<b>對！</b>夜觀用紅光、不要直照、不要摸，也要有大人陪。', '<b>Right!</b> Use red light, do not shine it straight at animals, never touch them, and go with an adult.']] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-glide-records', []).filter((k) => REC[k]);
  let best = load('kidsci-glide-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-glide-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', up: false, down: false, brake: false, kUp: false, kDown: false, kBrake: false, cvHold: false, jumpReq: false, brakeLock: false, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, slow: 1, dazAt: -9, autoClear: false };
  const rs = { st: 'ratio', rh: 10, rTarget: 'a', rFly: null, rDone: {}, rLast: null, rQuiz: null, uvX: 500, uvY: 300, uvSeen: {}, uvSel: null, uvQuiz: null, suitI: 0, suitWrong: null, suitLast: null, home: {}, homeSel: null, homeT: 0, rHold: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-glide-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, wind: null, windG: null };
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
  /** 滑翔時的風聲：速度越快越大聲。 */
  function windSound(on, v = 0) {
    const a = audio.on ? audio.ctx : null;
    if (!a) return;
    try {
      if (on && !audio.wind) {
        const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.6; f.frequency.value = 600; g.gain.value = 0.0001;
        src.connect(f).connect(g).connect(audio.out); src.start();
        audio.wind = { src, f, g };
      }
      if (audio.wind) {
        const t = a.currentTime, k = on ? clamp(v / 14, 0, 1) : 0;
        audio.wind.g.gain.setTargetAtTime(on ? 0.01 + 0.07 * k : 0.0001, t, 0.08);
        audio.wind.f.frequency.setTargetAtTime(400 + 1400 * k, t, 0.1);
        if (!on) { const w = audio.wind; audio.wind = null; setTimeout(() => { try { w.src.stop(); } catch { /* 已經停了 */ } }, 300); }
      }
    } catch { /* 沒有聲音也沒關係 */ }
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  const chirp = () => { for (let i = 0; i < 3; i++) tone('sine', 2400, 3400, 0.09, 0.05, i * 0.12); };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(chirp, 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const scratch = () => { hiss(3000, 2000, 0.05, 0.04); };
  const whoosh = () => hiss(500, 2400, 0.45, 0.12);
  const flap = () => { hiss(1200, 300, 0.25, 0.12); tone('sine', 220, 120, 0.2, 0.06); };
  const grab = () => { tone('triangle', 700, 900, 0.08, 0.1); scratch(); setTimeout(scratch, 60); };
  const bonk = () => { tone('sine', 180, 60, 0.3, 0.22); tone('square', 300, 200, 0.08, 0.05); };
  const crashS = () => { tone('sawtooth', 160, 50, 0.4, 0.15); hiss(1500, 200, 0.4, 0.15); };
  const rustle = () => { for (let i = 0; i < 3; i++) hiss(3200, 1500, 0.09, 0.06, i * 0.08); };
  const thud = () => tone('sine', 120, 40, 0.3, 0.2);
  const glare = () => { tone('sine', 1800, 2400, 0.3, 0.05); tone('sine', 2400, 1800, 0.3, 0.04, 0.1); };
  const tick = () => tone('triangle', 900, 600, 0.04, 0.03);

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
  /** 飄出來的字：大字還在時不出小字；新的字排在舊的下面，不會疊在一起。 */
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    let live = [...box.children];
    if (big) { live.filter((el) => !el.classList.contains('big')).forEach((el) => el.remove()); live = [...box.children]; }
    else if (live.some((el) => el.classList.contains('big'))) return;
    const same = live.find((el) => el.dataset.t === str);
    if (same) return;
    if (live.length >= 2) { live[0].remove(); live = live.slice(1); }
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    const top = clamp(py, 150, Math.max(150, ch - 90));
    const used = live.map((e) => parseFloat(e.style.top));
    let y = top; while (used.some((u) => Math.abs(u - y) < 46)) y += 48;
    el.style.left = `${clamp(px, 120, cw - 120)}px`; el.style.top = `${Math.min(y, ch - 40)}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1500);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; }
      else if (p.kind === 'leaf') { p.vy += 40 * dt; }
      else if (p.kind === 'bark') { p.vy += 380 * dt; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2) * 0.85; ctx.fillStyle = p.col || '#6fbf5a'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'bark') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#7a5536'; ctx.fillRect(p.x, p.y, p.r, p.r * 0.6); }
      else if (p.kind === 'ring') { const k = 1 - a; ctx.globalAlpha = a * 0.9; ctx.strokeStyle = p.col || '#ffd56a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.3 + k * 1.4), 0, 7); ctx.stroke(); }
      else if (p.kind === 'emoji') { ctx.globalAlpha = Math.min(1, a * 2); text(p.col, p.x, p.y, { size: p.r, outline: null }); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff9ad5', '#94dfe1', '#ff8a3d', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function mix(a, b, k) { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k, 0, 1)))).join(',')})`; }

  // ---------- 畫一隻飛鼠 ----------
  // u＝身體長度的一半（像素）。pose：glide（從上面看的滑翔姿勢）、brake（抬頭、飛膜鼓起來）、cling（抓在樹上，頭朝上）、tumble（翻滾）、sit（坐著）
  const FUR = { red: { back: '#b8542c', mem: '#c96a3f', edge: '#f0b27a', belly: '#f2c38f', tail: '#8a3a1e', tip: '#2a140b', face: '#b8542c' }, white: { back: '#5b4a42', mem: '#76605a', edge: '#d9cbbf', belly: '#e8ddd0', tail: '#3c302b', tip: '#1a1412', face: '#f6f1ea' }, glaucomys: { back: '#8a7a68', mem: '#9b8a76', edge: '#efe6d6', belly: '#f3eee3', tail: '#7a6a58', tip: '#4a3e32', face: '#8a7a68' } };
  function squirrel(x, y, u, o = {}) {
    const c = FUR[o.fur || 'red'], pose = o.pose || 'glide';
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.ang || 0);
    if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = u * 1.2; }
    if (pose === 'cling' || pose === 'sit') {
      // 頭朝上（ang 已經轉好），身體貼著樹
      const tw = o.tailUp ? -1 : 1;
      ctx.fillStyle = c.tail; ctx.beginPath(); ctx.ellipse(-u * 0.15, u * 1.25 * tw, u * 0.32, u * 0.95, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c.tip; ctx.beginPath(); ctx.ellipse(-u * 0.15, u * 2.0 * tw, u * 0.22, u * 0.3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c.back; ctx.beginPath(); ctx.ellipse(0, 0, u * 0.5, u * 0.85, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c.belly; ctx.beginPath(); ctx.ellipse(u * 0.12, u * 0.05, u * 0.3, u * 0.6, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = c.mem; ctx.lineWidth = u * 0.16; ctx.lineCap = 'round';
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(u * 0.2, k * u * 0.5); ctx.lineTo(u * 0.55, k * u * 0.7); ctx.stroke(); }
      ctx.fillStyle = c.face; ctx.beginPath(); ctx.arc(0, -u * 0.95, u * 0.36, 0, 7); ctx.fill();
      ctx.fillStyle = c.back; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * u * 0.2, -u * 1.25, u * 0.12, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#0b0705'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * u * 0.15 + u * 0.06, -u * 0.98, u * 0.1, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(u * 0.25, -u * 1.02, u * 0.035, 0, 7); ctx.fill();
      ctx.restore(); return;
    }
    if (pose === 'tumble') ctx.rotate(time * 14);
    const brake = pose === 'brake', bw = brake ? 1.25 : 1, tail = o.tail || 0;
    // 尾巴（往後，尾巴往上或往下壓）
    ctx.save(); ctx.translate(-u * 0.55, 0); ctx.rotate(tail * 0.45 + (brake ? 0.5 : 0));
    ctx.fillStyle = c.tail; ctx.beginPath(); ctx.ellipse(-u * 0.75, 0, u * 0.8, u * 0.26, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c.tip; ctx.beginPath(); ctx.ellipse(-u * 1.42, 0, u * 0.22, u * 0.18, 0, 0, 7); ctx.fill();
    ctx.restore();
    // 飛膜：前腳（手腕）到後腳（腳踝），四邊微微往內凹；剎車時鼓起來
    ctx.fillStyle = c.mem; ctx.strokeStyle = c.edge; ctx.lineWidth = Math.max(1.5, u * 0.07);
    const fx = u * 0.55, hx = -u * 0.5, wy = u * 0.95 * bw, bulge = brake ? u * 0.35 : -u * 0.12;
    ctx.beginPath();
    ctx.moveTo(fx, -u * 0.18); ctx.lineTo(fx + u * 0.12, -wy); ctx.quadraticCurveTo(0, -wy - bulge, hx - u * 0.05, -wy * 0.95);
    ctx.lineTo(hx, -u * 0.15); ctx.lineTo(hx, u * 0.15); ctx.lineTo(hx - u * 0.05, wy * 0.95);
    ctx.quadraticCurveTo(0, wy + bulge, fx + u * 0.12, wy); ctx.lineTo(fx, u * 0.18); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 小腳掌
    ctx.fillStyle = '#f2c3a8'; for (const [px, py] of [[fx + u * 0.12, -wy], [fx + u * 0.12, wy], [hx - u * 0.05, -wy * 0.95], [hx - u * 0.05, wy * 0.95]]) { ctx.beginPath(); ctx.arc(px, py, u * 0.09, 0, 7); ctx.fill(); }
    // 身體
    ctx.fillStyle = c.back; ctx.beginPath(); ctx.ellipse(0, 0, u * 0.62, u * 0.34, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(-u * 0.05, 0, u * 0.5, u * 0.12, 0, 0, 7); ctx.fill();
    // 頭：大眼睛（夜行性）、小耳朵
    ctx.fillStyle = c.face; ctx.beginPath(); ctx.ellipse(u * 0.72, 0, u * 0.3, u * 0.27, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c.back; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(u * 0.6, k * u * 0.24, u * 0.1, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#0b0705'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(u * 0.8, k * u * 0.13, u * 0.1, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#fff'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(u * 0.83, k * u * 0.13 - u * 0.03, u * 0.03, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#3a1a10'; ctx.beginPath(); ctx.arc(u * 1.0, 0, u * 0.05, 0, 7); ctx.fill();
    if (o.dazed) { text('💫', u * 0.7, -u * 0.6, { size: u * 0.7, outline: null }); }
    ctx.restore();
  }

  // ---------- 鏡頭（世界座標：公尺；畫面座標：像素） ----------
  const cam = { x: 16, y: 14, k: 10, ready: false };
  const SX = (x) => cw / 2 + (x - cam.x) * cam.k;
  const SY = (y) => ch / 2 - (y - cam.y) * cam.k;
  const WX = (px) => cam.x + (px - cw / 2) / cam.k;
  function camTarget() {
    const s = cg.s, Lv = lvNow(), TR = Lv.trees;
    let x0, x1, y0, y1;
    if (Lv.valley) {
      const W = narrow ? 70 : 100, k = cw / W, H = ch / k;
      return { x: s.x + W * (s.phase === 'climb' ? 0.3 : 0.22), y: s.y - H * (s.phase === 'climb' ? 0.18 : 0.1), k };
    }
    if (cg.stage === 'ready') { x0 = TR[0].x - 5; x1 = TR[TR.length - 1].x + 6; }
    else {
      const i = clamp(s.tree, 0, TR.length - 1), j = M.nextTree(Lv, TR[i].x);
      x0 = TR[i].x - 5; x1 = (j >= 0 ? TR[j].x : TR[i].x + 30) + 6;
      if (cg.stage !== 'play') { x0 = Math.min(x0, s.x - 6); x1 = Math.max(x1, s.x + 6); }
    }
    y0 = -0.5; y1 = Math.max(...TR.map((t) => t.base + t.h)) + 5;
    const k = Math.min(cw / (x1 - x0), (ch - 58) / (y1 - y0));
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + 22 / k, k };
  }
  function moveCam(dt, snap = false) {
    const t = camTarget(), a = snap || !cam.ready ? 1 : 1 - Math.exp(-dt * 3);
    cam.x = lerp(cam.x, t.x, a); cam.y = lerp(cam.y, t.y, a); cam.k = lerp(cam.k, t.k, a); cam.ready = true;
  }

  // ---------- 玩法一：夜空滑翔 ----------
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, up: false, down: false, brake: false, kUp: false, kDown: false, kBrake: false, cvHold: false, jumpReq: false, brakeLock: false, demo: false, auto: false, flash: 0, result: null, slow: 1, dazAt: -9 });
    parts.length = 0; windSound(false); cam.ready = false;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
  }
  function selectLevel(i) {
    if (i > unlockedLevel() && !(cg.autoClear && i === cg.lv + 1)) return;
    if (cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; cg.autoClear = false; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(mode) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.auto = mode === 'auto'; cg.demo = mode === 'demo';
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null; cg.autoClear = false;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.result = res;
    $('#float')?.replaceChildren();
    cg.up = cg.down = cg.brake = cg.kUp = cg.kDown = cg.kBrake = cg.cvHold = cg.jumpReq = false;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
    windSound(false);
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(cw / 2, ch * 0.45); fanfare(); cg.flash = 0.5;
      floatText(lvNow().id === 'record' ? T('🏆 450 公尺！', '🏆 450 metres!') : T('🍃 吃到嫩葉了！', '🍃 Leaves at last!'), cw / 2, ch * 0.3, true);
      if (cg.auto) cg.autoClear = true;
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest && !cg.auto) { best[cg.lv] = cg.stars; save('kidsci-glide-stars', best); }
        if (!cg.auto) unlock(['glide', 'tail', 'wind', 'map', 'record'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText(L(FAIL_BIG[res]), cw / 2, ch * 0.3, true);
      if (!cg.demo && !cg.auto) unlock('oops');
    }
    renderPanel();
  }
  /** 玩家的輸入。爬樹時：按住 ⬆ 或畫面＝爬；🦘／空白鍵＝跳。滑翔時：⤴⤵＝尾巴，按住 🪂、空白鍵或畫面＝剎車。 */
  function playerInput() {
    const s = cg.s;
    if (s.phase === 'climb') {
      const jump = cg.jumpReq; cg.jumpReq = false;
      return { climb: cg.up || cg.kUp || cg.cvHold, jump };
    }
    cg.jumpReq = false;
    const brake = (cg.brake || cg.kBrake || cg.cvHold) && !cg.brakeLock;
    return { up: cg.up || cg.kUp, down: cg.down || cg.kDown, brake };
  }
  function doJump() {
    if (cg.stage === 'ready') { startGame(); }
    if (cg.stage !== 'play' || cg.demo || cg.auto || cg.s.phase !== 'climb') return;
    cg.jumpReq = true; cg.brakeLock = true;
  }
  const nextX = () => { const Lv = lvNow(), i = M.nextTree(Lv, cg.s.x); return i < 0 ? Infinity : Lv.trees[i].x; };
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto, Lv = lvNow(), s0 = cg.s;
    // 慢動作：快到樹幹時
    const near = s0.phase === 'glide' && M.distNext(s0, cg.lv) < M.SLOWMO_D && s0.y > M.groundAt(Lv, s0.x) + 0.5;
    cg.slow = lerp(cg.slow, near && !cg.auto ? 0.42 : 1, 1 - Math.exp(-dt * 10));
    cg.acc += dt * cg.slow * (cg.auto ? 2 : 1) * (Lv.scale && s0.phase === 'glide' && !near ? Lv.scale : 1);
    let n = 0;
    while (cg.acc >= M.DT && cg.stage === 'play' && n++ < 1200) {
      cg.acc -= M.DT;
      const inp = auto ? M.autopilot(cg.s, cg.lv) : playerInput();
      cg.s = M.step(cg.s, inp, M.DT, cg.lv);
      const s = cg.s, px = SX(s.x), py = SY(s.y);
      for (const e of s.ev) {
        if (e === 'step') { if (Math.random() < 0.5) scratch(); if (Math.random() < 0.3) puff(px + rnd(-4, 4), py, rnd(-20, 20), rnd(0, 40), 'bark', 2.5, 0.5); }
        else if (e === 'top') { tick(); floatText(T('🌲 樹頂了！', '🌲 Treetop!'), px, py - 40); }
        else if (e === 'jump') { whoosh(); flap(); buzz(25); floatText(T('🦘 張開飛膜！', '🦘 Spread the membrane!'), px + 60, py - 30); for (let i = 0; i < 6; i++) puff(px, py, rnd(-30, 30), rnd(-40, 40), 'leaf', rnd(3, 5), 0.9); }
        else if (e === 'brake') { flap(); }
        else if (e === 'tail') { tick(); }
        else if (e === 'grab') { grab(); buzz(30); cg.flash = 0.15; floatText(T('🐾 輕輕抓住！', '🐾 Soft grab!'), px, py - 50); for (let i = 0; i < 8; i++) puff(px, py, rnd(-60, 20), rnd(-90, 20), 'bark', 3, 0.6); }
        else if (e === 'bonk') { bonk(); shake = 0.3; buzz([50, 30, 50]); floatText(T('💥 碰！好痛，還是抓住了', '💥 Bonk! Ouch, but you held on'), px, py - 50); for (let i = 0; i < 12; i++) puff(px, py, rnd(-80, 30), rnd(-120, 30), 'bark', 3, 0.7); }
        else if (e === 'crash') { crashS(); shake = 0.6; buzz([80, 40, 120]); for (let i = 0; i < 16; i++) puff(px, py, rnd(-120, 40), rnd(-160, 20), 'bark', 3.5, 0.9); for (let i = 0; i < 5; i++) puff(px, py - 10, rnd(-40, 40), rnd(-80, -30), 'emoji', 16, 1, '⭐'); }
        else if (e === 'snag') { rustle(); shake = 0.4; buzz([60, 30, 60]); for (let i = 0; i < 14; i++) puff(px, py, rnd(-80, 80), rnd(-100, 40), 'leaf', rnd(3, 6), 1.1); }
        else if (e === 'dazzle') { glare(); cg.flash = Math.max(cg.flash, 0.35); cg.dazAt = s.t; buzz(40); floatText(T('😵 好亮！看不清楚', '😵 Too bright! Can’t see'), cw / 2, ch * 0.24, true); }
        else if (e === 'ground' || e === 'thud') { thud(); shake = 0.5; }
      }
      if (s.res) { finish(s.res); break; }
    }
    if (cg.stage !== 'play') return;
    const s = cg.s;
    windSound(s.phase === 'glide', Math.hypot(s.vx, s.vy));
    // 風：葉子跟著風飄
    if (Lv.wind.length) {
      for (const [a, b, wx, wy] of Lv.wind) {
        if (Math.random() < dt * (Lv.valley ? 4 : 10) * (Math.abs(wx) + Math.abs(wy))) {
          const x = rnd(a, b), y = rnd(M.groundAt(Lv, x) + 2, M.groundAt(Lv, x) + 30);
          puff(SX(x), SY(y), wx * cam.k * 1.2 + rnd(-6, 6), -wy * cam.k * 1.2 + rnd(-6, 6), 'leaf', rnd(2.5, 4), 1.8, wy < 0 ? '#8fb8d8' : '#7fcf6a');
        }
      }
    }
    updatePlay();
  }

  // ---------- 畫「夜空滑翔」 ----------
  function drawSky(Lv) {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, Lv.dark ? '#03060f' : '#081230'); g.addColorStop(0.7, Lv.dark ? '#08101c' : '#162a44'); g.addColorStop(1, '#1b2c33');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 70; i++) { const x = ((i * 97.3 - cam.x * cam.k * 0.05) % cw + cw) % cw, y = (i * 41.7) % (ch * 0.7); ctx.globalAlpha = (Lv.dark ? 0.25 : 0.4) + 0.3 * Math.sin(time * 2 + i); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1.5, 1.5); }
    ctx.globalAlpha = 1;
    if (!Lv.dark) { const mx = cw * 0.36, my = ch * 0.2, r = narrow ? 14 : 20; const gl = ctx.createRadialGradient(mx, my, r * 0.5, mx, my, r * 4); gl.addColorStop(0, 'rgba(255,246,210,.25)'); gl.addColorStop(1, 'rgba(255,246,210,0)'); ctx.fillStyle = gl; ctx.fillRect(mx - r * 4, my - r * 4, r * 8, r * 8); ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.fill(); }
    // 遠山（視差）
    for (const [k, col, h, sp] of [[0, '#0f1f33', 0.42, 0.15], [1, '#0b1828', 0.3, 0.3]]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, ch);
      for (let x = -40; x <= cw + 40; x += 24) { const wx = x + cam.x * cam.k * sp; ctx.lineTo(x, ch * (1 - h) - (Math.sin(wx * 0.006 + k * 2) * 0.5 + 0.5) * ch * 0.18 - Math.sin(wx * 0.017 + k) * 12); }
      ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    }
  }
  function drawGround(Lv) {
    ctx.fillStyle = Lv.valley ? '#1f2a1e' : '#1c2618'; ctx.beginPath(); ctx.moveTo(0, ch + 2);
    for (let px = 0; px <= cw + 8; px += 8) ctx.lineTo(px, SY(M.groundAt(Lv, WX(px))));
    ctx.lineTo(cw, ch + 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2f4a26'; ctx.lineWidth = 3; ctx.beginPath();
    for (let px = 0; px <= cw + 8; px += 8) { const y = SY(M.groundAt(Lv, WX(px))); if (px) ctx.lineTo(px, y); else ctx.moveTo(px, y); }
    ctx.stroke();
    // 草叢
    ctx.fillStyle = '#29401f';
    for (let px = ((-cam.x * cam.k) % 26 + 26) % 26; px < cw; px += 26) { const y = SY(M.groundAt(Lv, WX(px))); ctx.beginPath(); ctx.ellipse(px, y, 12, 5, 0, Math.PI, 0); ctx.fill(); }
    if (Lv.valley) { // 溪谷的小溪
      const x0 = SX(170), x1 = SX(360), y = SY(0) - 2; ctx.strokeStyle = 'rgba(140,190,230,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    }
  }
  function drawTree(Tr, idx, Lv, ghost = 0) {
    const k = cam.k, x = SX(Tr.x), yb = SY(Tr.base), yt = SY(Tr.base + Tr.h), tw = Math.max(7, 0.9 * k);
    if (x < -120 || x > cw + 120) return;
    ctx.save();
    if (ghost) { ctx.globalAlpha = ghost; ctx.setLineDash([6, 6]); ctx.strokeStyle = '#9fc4ff'; ctx.lineWidth = 2; ctx.strokeRect(x - tw / 2, yt, tw, yb - yt); ctx.beginPath(); ctx.ellipse(x, yt - 2.5 * k * 0.4, Math.max(18, 4 * k), Math.max(10, 2.2 * k), 0, 0, 7); ctx.stroke(); ctx.restore(); return; }
    const snag = idx === 0 && !Lv.valley;
    ctx.fillStyle = snag ? '#5a4a3c' : '#3a2718'; ctx.fillRect(x - tw / 2, yt, tw, yb - yt);
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1.5;
    for (let y = yt + 8; y < yb; y += 14) { ctx.beginPath(); ctx.moveTo(x - tw * 0.3, y); ctx.lineTo(x - tw * 0.1, y + 6); ctx.stroke(); }
    // 樹冠
    const cr = Math.max(16, 4.2 * k), cy = yt - cr * 0.15;
    if (!snag) {
      const col = Tr.food ? '#4f9a3c' : '#1f4a2a';
      ctx.fillStyle = col;
      for (const [dx, dy, r] of [[-0.8, 0.2, 0.75], [0.8, 0.25, 0.7], [0, -0.3, 0.85], [-0.3, 0.5, 0.6], [0.4, 0.55, 0.6]]) { ctx.beginPath(); ctx.arc(x + dx * cr, cy + dy * cr, r * cr, 0, 7); ctx.fill(); }
      if (Tr.food) {
        ctx.fillStyle = '#b6ec7a'; for (let i = 0; i < 9; i++) { const a = i * 2.4, rr = cr * (0.3 + (i % 3) * 0.25); ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.6, 5, 2.6, a, 0, 7); ctx.fill(); }
        text(T('🍃 嫩葉', '🍃 Leaves'), x, cy - cr * 1.15, { size: narrow ? 12 : 14, color: '#d9ffb0' });
      }
    } else {
      // 枯立木：斷掉的樹頂、幾根枯枝
      ctx.strokeStyle = '#5a4a3c'; ctx.lineWidth = Math.max(3, tw * 0.4); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, yt + 10); ctx.lineTo(x + cr * 0.6, yt - cr * 0.3); ctx.moveTo(x, yt + 30); ctx.lineTo(x - cr * 0.5, yt + 8); ctx.stroke();
      ctx.fillStyle = '#5a4a3c'; ctx.beginPath(); ctx.moveTo(x - tw / 2, yt); ctx.lineTo(x - tw * 0.2, yt - 8); ctx.lineTo(x + tw * 0.1, yt - 2); ctx.lineTo(x + tw / 2, yt - 10); ctx.lineTo(x + tw / 2, yt); ctx.fill();
    }
    // 樹洞
    if (Tr.hole) { const hy = SY(Tr.base + Tr.hole); ctx.fillStyle = '#0a0604'; ctx.beginPath(); ctx.ellipse(x + tw * 0.05, hy, tw * 0.32, Math.max(6, tw * 0.5), 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#7a6550'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }
  function drawObstacles(Lv) {
    const k = cam.k;
    for (const o of Lv.obstacles) {
      if (o.k === 'seg') {
        ctx.strokeStyle = '#4a3220'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(4, 0.35 * k);
        ctx.beginPath(); ctx.moveTo(SX(o.x0), SY(o.y0)); ctx.lineTo(SX(o.x1), SY(o.y1)); ctx.stroke();
        ctx.fillStyle = '#2b5a2e';
        for (let i = 0; i <= 3; i++) { const t = i / 3, x = SX(lerp(o.x0, o.x1, t)), y = SY(lerp(o.y0, o.y1, t)); ctx.beginPath(); ctx.ellipse(x, y - 3, Math.max(5, 0.6 * k), Math.max(3, 0.35 * k), 0.3, 0, 7); ctx.fill(); }
      } else {
        const [tx, tb, tt] = o.trunk; ctx.fillStyle = '#3a2718'; ctx.fillRect(SX(tx) - Math.max(4, 0.4 * k), SY(tt), Math.max(8, 0.8 * k), SY(tb) - SY(tt));
        ctx.fillStyle = '#244d2c'; ctx.beginPath(); ctx.arc(SX(o.cx), SY(o.cy), o.r * k, 0, 7); ctx.fill();
        ctx.fillStyle = '#2f6136'; ctx.beginPath(); ctx.arc(SX(o.cx) - o.r * k * 0.3, SY(o.cy) - o.r * k * 0.3, o.r * k * 0.55, 0, 7); ctx.fill();
      }
    }
  }
  function drawLights(Lv, s) {
    const k = cam.k;
    for (const l of Lv.lamps) {
      const x = SX(l.x), y = SY(l.y), gy = SY(0);
      ctx.strokeStyle = '#8a96a6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, y); ctx.stroke();
      const gl = ctx.createRadialGradient(x, y, 2, x, y, l.r * k); gl.addColorStop(0, 'rgba(255,250,220,.75)'); gl.addColorStop(0.5, 'rgba(255,240,180,.28)'); gl.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, l.r * k, 0, 7); ctx.fill();
      ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
    }
    for (const b of Lv.beams) {
      const a = M.beamAng(b, s.t), x = SX(b.x), y = SY(b.y), len = b.len * k;
      const g = ctx.createRadialGradient(x, y, 4, x, y, len); g.addColorStop(0, 'rgba(255,255,235,.55)'); g.addColorStop(1, 'rgba(255,255,235,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, len, -a - b.half - 0.03, -a + b.half + 0.03); ctx.closePath(); ctx.fill();
      text('🧑', x - 4, SY(0) - 14, { size: Math.max(18, 2.4 * k), outline: null });
      text('🔦', x + 4, y - 2, { size: Math.max(12, 1.3 * k), outline: null });
    }
  }
  /** 剎車區：在下一棵樹幹前 2–6 公尺（橘色）。 */
  function drawBrakeZone(Lv, s) {
    if (!Lv.slab || cg.stage !== 'play' && cg.stage !== 'ready') return;
    const i = s.phase === 'climb' ? M.nextTree(Lv, Lv.trees[s.tree].x) : M.nextTree(Lv, s.x); if (i < 0) return;
    const Tr = Lv.trees[i], x0 = SX(Tr.x - 6), x1 = SX(Tr.x - 2), y0 = SY(Tr.base + Tr.h), y1 = SY(Tr.base);
    const a = 0.16 + 0.08 * Math.sin(time * 5);
    ctx.fillStyle = `rgba(255,150,60,${a})`; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeStyle = 'rgba(255,170,80,.7)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.stroke(); ctx.setLineDash([]);
    text(T('🪂 剎車區', '🪂 Brake zone'), (x0 + x1) / 2, lerp(y0, y1, 0.45), { size: narrow ? 11 : 13, color: '#ffc07a' });
  }
  function drawPredict(Lv, s) {
    if (!Lv.guide || s.phase !== 'climb' || cg.stage !== 'play' && cg.stage !== 'ready') return;
    const r = M.predict(s, cg.lv), ni = M.nextTree(Lv, Lv.trees[s.tree].x), N = Lv.trees[ni];
    const ok = r.s.tree === ni && r.s.y - N.base >= 2.5 && (r.out === 'crash' || r.out === 'soft' || r.out === 'hard');
    ctx.strokeStyle = ok ? 'rgba(125,255,160,.85)' : 'rgba(255,110,90,.85)'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 7]); ctx.lineDashOffset = -time * 30;
    ctx.beginPath(); ctx.moveTo(SX(s.x + 0.5), SY(s.y)); for (const [x, y] of r.pts) ctx.lineTo(SX(x), SY(y)); ctx.stroke(); ctx.setLineDash([]);
    const e = r.pts[r.pts.length - 1]; if (e) text(ok ? '✓' : '✗', SX(e[0]) - 10, SY(e[1]) - 12, { size: 18, color: ok ? '#7dffa0' : '#ff8a6a' });
    return ok;
  }
  function drawSquirrel(Lv, s) {
    const u = clamp(cam.k * 0.55, 11, 22), white = Lv.white ? 'white' : 'red';
    const dazed = s.dazzle > 0;
    if (s.phase === 'climb' || s.phase === 'land') {
      const Tr = Lv.trees[s.tree], tw = Math.max(7, 0.9 * cam.k);
      const right = s.phase === 'climb';   // 爬樹時在樹的右邊（準備往右跳），剛抓到時在左邊
      const x = SX(Tr.x) + (right ? 1 : -1) * (tw / 2 + u * 0.4), y = SY(s.y);
      const wob = s.phase === 'land' ? Math.sin(s.landT * 30) * (1 - s.landT / M.LAND_T) * 3 : 0;
      squirrel(x + wob, y, u, { pose: 'cling', fur: white, ang: right ? 0.08 : -0.08 });
      if (dazed) text('💫', x, y - u * 1.8, { size: u * 1.2, outline: null });
      return;
    }
    const px = SX(s.x), py = SY(s.y);
    if (s.phase === 'tumble') { squirrel(px, py, u, { pose: 'tumble', fur: white }); return; }
    const ang = Math.atan2(-s.vy, s.vx);
    const pose = s.mode === 'brake' ? 'brake' : 'glide';
    const tail = s.mode === 'up' ? 1 : s.mode === 'down' ? -1 : 0;
    squirrel(px, py, u, { pose, fur: white, ang: pose === 'brake' ? ang - 0.9 : ang, tail, dazed });
    if (s.mode === 'brake' && !reduce) { ctx.strokeStyle = 'rgba(200,230,255,.6)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const o = ((time * 4 + i / 3) % 1); ctx.beginPath(); ctx.arc(px + u * 1.6 - o * u, py - u * 0.2 + (i - 1) * u * 0.7, u * 0.4, -1, 1); ctx.stroke(); } }
  }
  function drawHud(Lv, s) {
    const bw = narrow ? 128 : 190, x = 10, y = 10;
    ctx.fillStyle = 'rgba(8,14,24,.8)'; rrect(x, y, bw, 30, 15); ctx.fill();
    text('💨', x + 15, y + 15.5, { size: 14, outline: null });
    const bx = x + 30, bwi = bw - 42, vmax = 14, sp = s.phase === 'glide' ? Math.hypot(s.vx, s.vy) : 0;
    ctx.fillStyle = '#1b2738'; rrect(bx, y + 9, bwi, 12, 6); ctx.fill();
    // 速度區：綠（輕輕抓）、黃（碰）、紅（撞）
    const zx = (v) => bx + bwi * clamp(v / vmax, 0, 1);
    ctx.fillStyle = 'rgba(91,226,138,.35)'; ctx.fillRect(bx + 3, y + 10, zx(M.SOFT_V) - bx - 3, 10);
    ctx.fillStyle = 'rgba(255,211,77,.35)'; ctx.fillRect(zx(M.SOFT_V), y + 10, zx(M.HARD_V) - zx(M.SOFT_V), 10);
    ctx.fillStyle = 'rgba(255,90,61,.3)'; ctx.fillRect(zx(M.HARD_V), y + 10, bx + bwi - 3 - zx(M.HARD_V), 10);
    const col = sp <= M.SOFT_V ? '#5be28a' : sp <= M.HARD_V ? '#ffd34d' : '#ff5a3d';
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(zx(sp), y + 15, 6.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    const left = Math.max(0, Math.ceil(Lv.dur - s.t));
    chip(`🌙 ${left} ${T('秒', 's')}`, cw - 62, y + 2, { align: 'right', size: 13, color: left < 12 ? '#ffb4a8' : '#fff' });
    chip(goalText(), cw / 2, y + 38, { align: 'center', size: narrow ? 11.5 : 13, color: '#fff3d6' });
  }
  /** 第 5 關：山谷的小地圖（左下角）。 */
  function drawMini(Lv, s) {
    if (!Lv.valley) return;
    const w = narrow ? 150 : 210, h = narrow ? 44 : 58, x = 10, y = ch - h - 62, xs = (wx) => x + 6 + (wx + 20) / 540 * (w - 12), ys = (wy) => y + h - 6 - wy / 240 * (h - 12);
    ctx.fillStyle = 'rgba(8,14,24,.8)'; rrect(x, y, w, h, 10); ctx.fill();
    ctx.fillStyle = '#2f4a26'; ctx.beginPath(); ctx.moveTo(xs(-20), y + h - 4);
    for (let wx = -20; wx <= 520; wx += 10) ctx.lineTo(xs(wx), ys(M.groundAt(Lv, wx)));
    ctx.lineTo(xs(520), y + h - 4); ctx.closePath(); ctx.fill();
    for (const t of Lv.trees) { ctx.strokeStyle = t.food ? '#b6ec7a' : '#c9a27a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xs(t.x), ys(t.base)); ctx.lineTo(xs(t.x), ys(t.base + t.h)); ctx.stroke(); }
    if (s.path.length > 1) { ctx.strokeStyle = '#ff9ad5'; ctx.lineWidth = 1.5; ctx.beginPath(); s.path.forEach(([px, py], i) => (i ? ctx.lineTo(xs(px), ys(py)) : ctx.moveTo(xs(px), ys(py)))); ctx.stroke(); }
    ctx.fillStyle = '#ffd56a'; ctx.beginPath(); ctx.arc(xs(s.x), ys(s.y), 3.5, 0, 7); ctx.fill();
  }
  function goalText() {
    const s = cg.s, Lv = lvNow(), n = Lv.trees.length - 1;
    const out = [`🍃 ${T('樹', 'Tree')} ${Math.min(s.tree, n)}/${n}`, `📏 ${Math.max(0, s.y - M.groundAt(Lv, s.x)).toFixed(0)} m`];
    if (Lv.valley) out[0] = `🏆 ${Math.max(0, Math.round(s.x))} / 450 m`;
    out.push(`⏱ ${s.t.toFixed(0)}/${Lv.par}`);
    return out.join('  ·  ');
  }
  function drawHint(Lv, s) {
    if (cg.stage === 'ready') {
      const a = 0.6 + 0.4 * Math.sin(time * 4); ctx.globalAlpha = a;
      text(T('⬆ 按住爬高　🦘 跳　🪂 按住剎車', '⬆ Hold to climb  🦘 Leap  🪂 Hold to brake'), cw / 2, ch - 40, { size: narrow ? 12 : 15, color: '#ffd56a' });
      ctx.globalAlpha = 1; return;
    }
    if (cg.stage !== 'play') return;
    let msg, col = '#ffd56a';
    const bn = Lv.id !== 'light' ? M.brakeNow(s, cg.lv) : null;
    if (s.dazzle > 0) { msg = T('😵 看不清楚…', '😵 Can’t see…'); col = '#fff'; }
    else if (s.phase === 'climb') msg = Lv.beams.length && M.simHitsLight(s, cg.lv) ? T('🔦 等手電筒轉開…', '🔦 Wait for the torch to turn away…') : T('⬆ 爬高　🦘 跳', '⬆ Climb  🦘 Leap');
    else if (s.phase === 'glide') {
      if (bn === 'soft') { msg = T('🪂 現在！按住剎車', '🪂 Now! Hold Brake'); col = '#7dffa0'; }
      else if (s.mode === 'brake') msg = T('🪂 剎車中…', '🪂 Braking…');
      else msg = T('⤴ 抬頭　⤵ 低頭　🪂 剎車', '⤴ Up  ⤵ Down  🪂 Brake');
    } else return;
    // 飛鼠本人擋到字就把字往上挪
    ctx.font = `700 ${narrow ? 13 : 16}px system-ui, sans-serif`;
    const hw = ctx.measureText(msg).width / 2 + 34, blockers = [[SX(s.x), SY(s.y)], ...Lv.beams.map((b) => [SX(b.x) - 4, SY(0) - 14])];
    let hy = ch - 40;
    for (const cand of [ch - 40, ch - 88, ch * 0.2]) { hy = cand; if (!blockers.some(([bx, by]) => Math.abs(bx - cw / 2) < hw && Math.abs(by - cand) < 40)) break; }
    text(msg, cw / 2, hy, { size: narrow ? 13 : 16, color: col });
  }
  function drawGame() {
    screen(); const s = cg.s, Lv = lvNow();
    const shx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(shx, shy);
    drawSky(Lv);
    drawGround(Lv);
    const dark = Lv.dark && cg.stage === 'play';
    Lv.trees.forEach((t, i) => drawTree(t, i, Lv));
    drawObstacles(Lv);
    drawLights(Lv, s);
    drawBrakeZone(Lv, s);
    drawPredict(Lv, s);
    // 飛過的路線
    if (s.path.length > 1 && s.phase !== 'climb') { ctx.strokeStyle = 'rgba(255,154,213,.45)'; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.beginPath(); s.path.forEach(([x, y], i) => (i ? ctx.lineTo(SX(x), SY(y)) : ctx.moveTo(SX(x), SY(y)))); ctx.lineTo(SX(s.x), SY(s.y)); ctx.stroke(); ctx.setLineDash([]); }
    drawSquirrel(Lv, s);
    // 第 4 關：黑漆漆的森林，只看得到身邊；虛線是腦中記住的樹
    if (dark) {
      const px = SX(s.x), py = SY(s.y), r = Math.max(70, 11 * cam.k);
      const g = ctx.createRadialGradient(px, py, r * 0.35, px, py, r);
      g.addColorStop(0, 'rgba(2,4,10,0)'); g.addColorStop(1, 'rgba(2,4,10,.86)');
      ctx.fillStyle = g; ctx.fillRect(-10, -10, cw + 20, ch + 20);
      drawLights(Lv, s);
      Lv.trees.forEach((t, i) => drawTree(t, i, Lv, 0.55));
    }
    if (s.dazzle > 0) { ctx.fillStyle = `rgba(255,255,240,${0.75 * s.dazzle / M.DAZZLE})`; ctx.fillRect(-10, -10, cw + 20, ch + 20); }
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.7})`; ctx.fillRect(0, 0, cw, ch); }
    if (cg.slow < 0.8) { ctx.strokeStyle = `rgba(255,154,213,${(1 - cg.slow) * 0.6})`; ctx.lineWidth = 8; ctx.strokeRect(4, 4, cw - 8, ch - 8); text(T('🐢 慢動作', '🐢 Slow motion'), cw - 14, ch - 50, { size: 12, align: 'right', color: '#ffc4e6' }); }
    drawHud(Lv, s); drawMini(Lv, s); drawHint(Lv, s);
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.35)'; ctx.fillRect(0, 0, cw, ch);
      const ty = Lv.dark && !narrow && cw > 560 ? ch * 0.2 : ch * 0.3;
      text(L(LEVEL_TEXT[Lv.id].name), cw / 2, ty, { size: narrow ? 19 : 28, color: '#fff3d6' });
      text(Lv.dark ? T('先記住樹在哪裡，再按「出發」', 'Remember where the trees are, then press Go') : T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ty + (narrow ? 28 : 36), { size: narrow ? 13 : 16, color: '#cfe3f1' });
      if (Lv.dark) Lv.trees.forEach((t) => { const cr = Math.max(16, 4.2 * cam.k); let ly = SY(t.base + t.h) - (t.food ? cr * 1.15 + 0.15 * cr + 26 : 30); const sub = ty + (narrow ? 28 : 36); if (Math.abs(SX(t.x) - cw / 2) < 160 && ly > ty - 22 && ly < sub + 22) ly = sub + 34; text(`${t.h} m`, SX(t.x), ly, { size: 13, color: '#9fc4ff' }); });
    }
  }

  // ---------- 玩法二：飛鼠研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const NV = () => VIEW.w;
  function toView(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - vx) / vs, (e.clientY - r.top - vy) / vs]; }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-glide-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function wrong() { tone('square', 220, 160, 0.2, 0.05); buzz(30); }
  function nightBg() {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#0b1430'); g.addColorStop(1, '#13261f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, NV(), VIEW.h);
  }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  function vfit(str, x, y, maxW, o = {}) { let size = o.size || 18; ctx.font = `800 ${size}px ${FONT}`; const w = ctx.measureText(str).width; if (w > maxW) size = Math.max(10, size * maxW / w); text(str, x, y, { ...o, size }); }

  // 高度換距離（舊實驗）
  const RG = () => { const W0 = NV(), k = (W0 - 150) / 48; return { W0, k, x0: 70, gy: 590, X: (d) => 70 + d * k, Y: (h) => 590 - h * k }; };
  const rTree = () => M.RATIO_TREES.find((t) => t.id === rs.rTarget);
  function rGo() {
    if (rs.rFly) return;
    ac(); const t = rTree(), arr = M.arrival(rs.rh, t.d), ok = M.reaches(rs.rh, t.d);
    rs.rFly = { p: 0, d: t.d, h: rs.rh, arr, ok, id: t.id }; whoosh(); renderPanel();
  }
  function rLand() {
    const f = rs.rFly; rs.rFly = null; rs.rLast = f;
    if (f.ok) { grab(); ding(); if (!rs.rDone[f.id]) { rs.rDone[f.id] = Math.round(f.h * 10) / 10; confetti(cw / 2, ch * 0.4); } const nx = M.RATIO_TREES.find((t) => !rs.rDone[t.id]); if (nx) rs.rTarget = nx.id; }
    else { thud(); wrong(); }
    renderPanel();
  }
  function rSet(h) { if (rs.rFly) return; const nh = clamp(Math.round(h * 2) / 2, 0, 25); if (nh !== rs.rh) { rs.rh = nh; tick(); } }
  function rQuiz(i) { if (rs.rQuiz === 0) return; rs.rQuiz = i; if (i === 0) setTimeout(() => labCard('ratio'), 300); else wrong(); renderPanel(); }
  function drawRatio(dt) {
    nightBg(); view();
    const { W0, k, x0, gy, X, Y } = RG();
    ctx.fillStyle = '#1c2618'; ctx.fillRect(0, gy, W0, VIEW.h - gy);
    // 3 公尺以下太低
    ctx.fillStyle = 'rgba(255,90,61,.12)'; ctx.fillRect(x0 + 20, Y(M.MIN_LAND), W0, gy - Y(M.MIN_LAND));
    vtext(T('3 公尺以下太低', 'Below 3 m is too low'), (X(M.RATIO_TREES[0].d) + X(M.RATIO_TREES[1].d)) / 2, Y(M.MIN_LAND) / 2 + 295, { size: 13, color: '#ff9a8a' });
    // 出發的樹（高 25 m）
    ctx.fillStyle = '#5a4a3c'; ctx.fillRect(x0 - 8, Y(25.5), 16, gy - Y(25.5));
    for (let h = 0; h <= 25; h += 5) { ctx.fillStyle = '#9fb0c8'; ctx.fillRect(x0 - 22, Y(h) - 1, 10, 2); vtext(`${h}`, x0 - 38, Y(h), { size: 13, color: '#9fb0c8' }); }
    // 目標樹
    for (const t of M.RATIO_TREES) {
      const x = X(t.d), sel = t.id === rs.rTarget, done = rs.rDone[t.id];
      ctx.fillStyle = '#3a2718'; ctx.fillRect(x - 7, Y(24), 14, gy - Y(24));
      ctx.fillStyle = sel ? '#4f9a3c' : '#24482c'; ctx.beginPath(); ctx.arc(x, Y(24) - 10, 34, 0, 7); ctx.fill();
      if (sel) { ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(x, Y(24) - 10, 40, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      vtext(`${t.d} m`, x, Y(24) - 10, { size: 17, color: sel ? '#fff3d6' : '#cfe3f1' });
      if (done) vtext(`✓ ${done} m`, x, Y(24) - 58, { size: 15, color: '#7dffa0' });
    }
    // 上次的路線
    const f = rs.rFly, lastF = rs.rLast;
    const line = (g, a) => { const end = g.ok || g.arr >= 0 ? g.d : g.h * M.RATIO; ctx.strokeStyle = a; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(X(0) + 10, Y(g.h)); ctx.lineTo(X(end) - 8, Y(Math.max(0, g.h - end / M.RATIO))); ctx.stroke(); ctx.setLineDash([]); return end; };
    if (lastF && !f) {
      const end = line(lastF, lastF.ok ? 'rgba(125,255,160,.7)' : 'rgba(255,120,100,.7)');
      vtext(lastF.ok ? T(`到的時候還有 ${lastF.arr.toFixed(1)} m 高 ✓`, `Arrived ${lastF.arr.toFixed(1)} m up ✓`) : lastF.arr >= 0 ? T(`只剩 ${lastF.arr.toFixed(1)} m，太低了`, `Only ${lastF.arr.toFixed(1)} m left: too low`) : T('半路就掉到地上了', 'Hit the ground halfway'), X(end) - 10, Y(Math.max(0, lastF.arr)) - 26, { size: 15, color: lastF.ok ? '#7dffa0' : '#ff9a8a', align: 'right' });
    }
    if (f) {
      f.p = Math.min(1, f.p + dt / 1.5);
      const end = f.ok || f.arr >= 0 ? f.d : f.h * M.RATIO, x = lerp(0, end, f.p), y = Math.max(0, f.h - x / M.RATIO);
      line(f, 'rgba(255,154,213,.6)');
      squirrel(X(x) + 10, Y(y), 16, { pose: 'glide', ang: Math.atan(1 / M.RATIO) });
      if (f.p >= 1) rLand();
    } else squirrel(x0 + 22, Y(rs.rh), 14, { pose: 'cling' });
    vtext(T(`出發高度 ${rs.rh} m`, `Launch height ${rs.rh} m`), x0 + 120, Y(rs.rh) - 4, { size: 16, color: '#ffd56a' });
    vfit(T('滑翔比 2：往前 2 公尺，往下 1 公尺', 'Glide ratio 2: 2 m forward for every 1 m down'), W0 < 700 ? W0 / 2 - 30 : W0 / 2 + 60, 34, W0 < 700 ? W0 - 180 : W0 - 220, { size: 22, color: '#fff3d6' });
  }

  // 紫外線
  const UV_POS = () => { const W0 = NV(), n = M.UV.length, gap = (W0 - 200) / (n - 1); return M.UV.map((a, i) => [90 + i * gap, 380 + (i % 2) * 40]); };
  function uvAim(i) { const p = UV_POS()[i]; rs.uvX = p[0]; rs.uvY = p[1]; rs.uvSel = M.UV[i].id; }
  function uvQuiz(i) { if (rs.uvQuiz === 0) return; rs.uvQuiz = i; if (i === 0) setTimeout(() => labCard('uv'), 300); else wrong(); renderPanel(); }
  function drawUv(dt) {
    ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, NV(), VIEW.h); view();
    const W0 = NV(), pos = UV_POS(), R = W0 < 700 ? 70 : 95;
    // 樹枝
    ctx.strokeStyle = '#1e1a22'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 470); ctx.quadraticCurveTo(W0 / 2, 430, W0, 480); ctx.stroke();
    let newly = false;
    M.UV.forEach((a, i) => {
      const [x, y] = pos[i], lit = Math.hypot(rs.uvX - x, rs.uvY - y) < R;
      if (lit) { const was = rs.uvSeen[a.id] || 0; rs.uvSeen[a.id] = was + dt; rs.uvSel = a.id; if (was < 0.5 && rs.uvSeen[a.id] >= 0.5) newly = true; }
      ctx.save(); ctx.globalAlpha = lit ? 1 : 0.28;
      const s = W0 < 700 ? 18 : 22;
      if (lit && a.glow === 'pink') {
        squirrel(x, y, s, { pose: 'sit', fur: 'glaucomys', glow: '#ff5fd0' });
        ctx.globalAlpha = 0.6; ctx.fillStyle = '#ff5fd0';
        ctx.beginPath(); ctx.ellipse(x, y, s * 0.55, s * 0.9, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - s * 0.95, s * 0.36, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x - s * 0.15, y + s * 1.25, s * 0.3, s * 0.9, 0, 0, 7); ctx.fill();
      } else squirrel(x, y, s, { pose: 'sit', fur: a.id === 'glaucomys' ? 'glaucomys' : a.id === 'gray' ? 'white' : 'red' });
      ctx.restore();
      const seen = (rs.uvSeen[a.id] || 0) >= 0.5;
      if (seen) vfit(L(UV_TEXT[a.id].name), x, y + 56, (W0 - 120) / 5, { size: 14, color: a.glow === 'pink' ? '#ff9ad5' : '#cfe3f1' });
      if (seen && a.glow === '?') vtext('❓', x + 22, y - 40, { size: 22, outline: null });
      if (seen) vtext('✓', x - 24, y - 40, { size: 16, color: '#7dffa0' });
    });
    if (newly) { ding(); renderPanel(); }
    // 紫外線手電筒的光
    const g = ctx.createRadialGradient(rs.uvX, rs.uvY, 4, rs.uvX, rs.uvY, R);
    g.addColorStop(0, 'rgba(140,90,255,.28)'); g.addColorStop(1, 'rgba(140,90,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(rs.uvX, rs.uvY, R, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(170,130,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(rs.uvX, rs.uvY, R, 0, 7); ctx.stroke();
    vtext('🔦', rs.uvX + R * 0.7, rs.uvY + R * 0.7, { size: 26, outline: null });
    const n = M.UV.filter((a) => (rs.uvSeen[a.id] || 0) >= 0.5).length;
    vfit(T(`拿紫外線手電筒照照看（${n} / 5）`, `Shine the UV torch on each one (${n} / 5)`), W0 / 2, 40, W0 - 40, { size: 24, color: '#e6d6ff' });
  }

  // 飛鼠裝比一比
  function suitAnswer(who) {
    if (rs.suitI >= M.SUIT.length) return;
    const q = M.SUIT[rs.suitI];
    if (q.who === who) { rs.suitLast = q.id; rs.suitWrong = null; rs.suitI++; ding(); if (rs.suitI >= M.SUIT.length) labCard('suit'); else renderPanel(); }
    else { rs.suitWrong = q.id; wrong(); renderPanel(); }
  }
  function wingsuit(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.25 + Math.sin(time * 2) * 0.03);
    ctx.fillStyle = '#e8572a'; ctx.beginPath(); ctx.moveTo(40 * s, -6 * s); ctx.lineTo(10 * s, -46 * s); ctx.lineTo(-38 * s, -30 * s); ctx.lineTo(-52 * s, 0); ctx.lineTo(-38 * s, 30 * s); ctx.lineTo(10 * s, 46 * s); ctx.lineTo(40 * s, 6 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(-38 * s, -14 * s); ctx.lineTo(-56 * s, 0); ctx.lineTo(-38 * s, 14 * s); ctx.fill();
    ctx.fillStyle = '#2a3b55'; ctx.beginPath(); ctx.ellipse(0, 0, 40 * s, 9 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f0f0f0'; ctx.beginPath(); ctx.arc(46 * s, 0, 9 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#222'; ctx.fillRect(46 * s, -4 * s, 6 * s, 8 * s);
    ctx.restore();
  }
  function drawSuit() {
    nightBg(); view();
    const W0 = NV(), n = W0 < 700, sx = n ? W0 * 0.27 : 260, wx = n ? W0 * 0.73 : 740, gy = n ? 260 : 300;
    squirrel(sx, gy, n ? 34 : 46, { pose: 'glide', ang: 0.3 + Math.sin(time * 2) * 0.03 });
    vtext(T('🐿️ 飛鼠', '🐿️ Flying squirrel'), sx, gy + 90, { size: 26, color: '#fff3d6' });
    wingsuit(wx, gy, n ? 1.1 : 1.5);
    vtext(T('🪂 人類的飛鼠裝', '🪂 Human wingsuit'), wx, gy + 90, { size: 26, color: '#fff3d6' });
    if (rs.suitI < M.SUIT.length) {
      const q = M.SUIT[rs.suitI], qw = n ? W0 - 150 : 800, qx = n ? W0 / 2 - 25 : W0 / 2;
      ctx.fillStyle = 'rgba(8,14,24,.8)'; rrect(qx - qw / 2, 22, qw, 64, 20); ctx.fill();
      vfit(`${rs.suitI + 1}/${M.SUIT.length}　${L(SUIT_TEXT[q.id])}`, qx, 54, qw - 30, { size: n ? 22 : 28, color: '#ffd56a' });
    } else vfit(T('滑翔比差不多（2.5～3），可是只有飛鼠會停在樹上！', 'Similar glide ratios (2.5–3), but only the squirrel can perch on a tree!'), W0 / 2, 54, W0 - 40, { size: n ? 20 : 26, color: '#ffd56a' });
    const lists = { sq: [], suit: [] };
    M.SUIT.slice(0, rs.suitI).forEach((q) => lists[q.who].push(q.id));
    for (const [who, x] of [['sq', sx], ['suit', wx]]) lists[who].forEach((id, i) => vfit(`✓ ${L(SUIT_TEXT[id])}`, x, gy + 130 + i * 32, W0 * 0.46 - 12, { size: n ? 14 : 17, color: '#cfe3f1' }));
  }

  // 保育任務
  function homeChoose(id, i) {
    if (!HOME_TEXT[id] || rs.home[id] === 1) return;
    rs.home[id] = i; rs.homeSel = id;
    if (i === 1) { ding(); if (M.HOME.every((h) => rs.home[h.id] === 1)) { rs.homeT = 0; setTimeout(() => labCard('home'), 1600); } } else wrong();
    renderPanel();
  }
  function drawHome(dt) {
    const allOk = M.HOME.every((h) => rs.home[h.id] === 1);
    const W0 = NV(), n = W0 < 700, gy = 520;
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, allOk ? '#060b1c' : '#0b1430'); g.addColorStop(1, '#13261f'); view(); ctx.fillStyle = g; ctx.fillRect(0, 0, W0, VIEW.h);
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(time * 2 + i); ctx.fillStyle = '#fff'; ctx.fillRect((i * 97.3) % W0, (i * 41.7) % 300, 2, 2); } ctx.globalAlpha = 1;
    ctx.fillStyle = '#1c2618'; ctx.fillRect(0, gy, W0, VIEW.h - gy);
    const snx = n ? 110 : 190, lmx = n ? 330 : 520, hkx = n ? 520 : 830, livex = n ? 420 : 680;
    // 枯立木
    if (rs.home.snag === 0) { ctx.fillStyle = '#5a4a3c'; ctx.fillRect(snx - 22, gy - 30, 44, 30); vtext('🪓', snx, gy - 60, { size: 30, outline: null }); }
    else {
      ctx.fillStyle = '#6a5a4c'; ctx.fillRect(snx - 20, 150, 40, gy - 150);
      ctx.strokeStyle = '#6a5a4c'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(snx, 220); ctx.lineTo(snx + 70, 170); ctx.moveTo(snx, 300); ctx.lineTo(snx - 60, 260); ctx.stroke();
      for (const hy of [250, 370]) { ctx.fillStyle = '#0a0604'; ctx.beginPath(); ctx.ellipse(snx + 2, hy, 11, 16, 0, 0, 7); ctx.fill(); }
      if (rs.home.snag === 1) { ctx.fillStyle = '#ffd56a'; for (const k of [-4, 4]) { ctx.beginPath(); ctx.arc(snx + 2 + k, 248, 2.6, 0, 7); ctx.fill(); } }
    }
    vtext(T('枯立木', 'Snag'), snx, gy + 26, { size: 16, color: '#cfe3f1' });
    // 活的樹（飛鼠要滑過去吃葉子）
    ctx.fillStyle = '#3a2718'; ctx.fillRect(livex - 14, 200, 28, gy - 200); ctx.fillStyle = '#2f6136'; ctx.beginPath(); ctx.arc(livex, 190, 70, 0, 7); ctx.fill();
    // 探照燈
    ctx.strokeStyle = '#8a96a6'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lmx, gy); ctx.lineTo(lmx, 300); ctx.stroke();
    if (rs.home.lamp === 1) { ctx.fillStyle = 'rgba(255,200,120,.22)'; ctx.beginPath(); ctx.moveTo(lmx - 6, 300); ctx.lineTo(lmx - 40, gy); ctx.lineTo(lmx + 40, gy); ctx.lineTo(lmx + 6, 300); ctx.fill(); ctx.fillStyle = '#ffcf8a'; ctx.beginPath(); ctx.arc(lmx, 300, 6, 0, 7); ctx.fill(); }
    else { const gl = ctx.createRadialGradient(lmx, 300, 5, lmx, 300, 330); gl.addColorStop(0, 'rgba(255,255,235,.6)'); gl.addColorStop(1, 'rgba(255,255,235,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(lmx, 300); ctx.arc(lmx, 300, 330, -2.6, -0.4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(lmx, 300, 9, 0, 7); ctx.fill(); }
    vtext(T('探照燈', 'Floodlight'), lmx, gy + 26, { size: 16, color: '#cfe3f1' });
    // 夜觀的人和手電筒
    vtext('🧑', hkx, gy - 30, { size: 46, outline: null });
    const tgt = [livex + 30, 250];
    if (rs.home.torch === 1) { ctx.fillStyle = 'rgba(255,60,60,.25)'; ctx.beginPath(); ctx.moveTo(hkx - 14, gy - 40); ctx.lineTo(hkx - 120, gy - 5); ctx.lineTo(hkx - 100, gy + 10); ctx.closePath(); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(255,255,230,.35)'; ctx.beginPath(); ctx.moveTo(hkx - 14, gy - 40); ctx.lineTo(tgt[0] - 10, tgt[1] - 40); ctx.lineTo(tgt[0] + 10, tgt[1] + 40); ctx.closePath(); ctx.fill(); }
    vtext(T('夜觀', 'Night walk'), hkx, gy + 26, { size: 16, color: '#cfe3f1' });
    // 樹上的飛鼠（被照到會暈）
    if (!allOk) squirrel(tgt[0], tgt[1], 16, { pose: 'cling', fur: 'white', ang: 0.1 });
    if (!allOk && rs.home.torch === 0) vtext('😵', tgt[0] + 26, tgt[1] - 30, { size: 26, outline: null });
    // 全部做對：飛鼠從枯立木的樹洞出來，滑到活的樹
    if (allOk) {
      rs.homeT += dt;
      for (const [k, fur] of [[0, 'red'], [1.3, 'white']]) {
        const p = ((rs.homeT - k) % 3.2) / 2.4; if (p < 0 || p > 1) continue;
        const x = lerp(snx + 10, livex - 20, p), y = lerp(250, 330, p) - Math.sin(p * Math.PI) * 20;
        squirrel(x, y, 16, { pose: p > 0.85 ? 'brake' : 'glide', fur, ang: 0.25 - (p > 0.85 ? 0.9 : 0) });
      }
      vfit(T('飛鼠安心出門了！', 'The flying squirrels can come out safely!'), W0 / 2, 40, W0 - 40, { size: 26, color: '#7dffa0' });
    } else vfit(T('幫飛鼠做三個決定', 'Make three choices for the flying squirrels'), W0 / 2, 40, W0 - 40, { size: 24, color: '#fff3d6' });
  }

  // ---------- 面板 ----------
  function gameTalk() {
    const s = cg.s, Lv = lvNow(), st = cg.stage;
    if (st === 'ready') return L(READY[Lv.id]);
    if (st === 'top') {
      if (cg.demo) return T('<b>示範完成！</b>先爬到夠高，跳出去張開飛膜，快到樹幹時才按住剎車。換你試試看！', '<b>Demo done!</b> Climb high enough, leap and spread the membrane, and only hold Brake when you are close to the trunk. Your turn!');
      return clearTalk(Lv.id);
    }
    if (st === 'fail') return `${failWhy()} ${fixTalk()}`;
    if (cg.demo) return T('看隊長示範：<b>先爬到夠高</b>（高度就是燃料），跳出去張開飛膜，快到樹幹時<b>按住剎車</b>，四腳抓住樹。', 'Watch the Captain: <b>climb high enough</b> (height is fuel), leap and spread the membrane, then <b>hold Brake</b> near the trunk and grab it with all four feet.');
    if (s.dazzle > 0) return T('<b>好亮！眼睛看不清楚</b>，嚇得不敢動。強光會干擾夜行動物，這就是為什麼晚上要減少強光。', '<b>Too bright! You cannot see</b> and freeze in fright. Strong light disturbs night animals, which is why we should cut down on bright lights at night.');
    if (s.phase === 'climb') {
      if (Lv.guide) {
        const r = M.predict(s, cg.lv), ni = M.nextTree(Lv, Lv.trees[s.tree].x), N = Lv.trees[ni];
        const ok = r.s.tree === ni && r.s.y - N.base >= 2.5 && ['soft', 'hard', 'crash'].includes(r.out);
        if (r.out === 'branch') return T('<b>虛線撞到樹枝了！</b>再爬高一點，從樹枝上面滑過去；或滑翔時按 ⤴ 抬頭跳過去。', '<b>The dashed line hits a branch!</b> Climb a bit higher to glide over it, or press ⤴ Pitch up in the air to hop over.');
        return ok ? T('<b>虛線變綠色了！</b>現在跳得到。按 <b>🦘 跳</b>！（爬太高會浪費時間）', '<b>The dashed line is green!</b> You can make it now. Press <b>🦘 Leap</b>! (Climbing too high wastes time.)') : T('虛線是<b>現在跳會滑到哪裡</b>：紅色＝不夠高。滑翔一定一直往下降，<b>高度就是燃料</b>，按住 ⬆ 再爬高一點！', 'The dashed line shows <b>where you would land if you leapt now</b>: red means not high enough. A glide always sinks, so <b>height is fuel</b>: hold ⬆ and climb higher!');
      }
      if (Lv.id === 'wind') return T(s.tree === 0 ? '樹葉往<b>左</b>飄＝<b>逆風</b>：往前的速度變慢，同樣的高度滑不遠，<b>多爬高一點</b>。' : '現在樹葉往<b>右</b>飄＝<b>順風</b>：會飛得比較快，<b>剎車要早一點</b>。中間還有往下吹的風！', s.tree === 0 ? 'Leaves blowing <b>left</b> = <b>headwind</b>: you move forward more slowly and glide less far, so <b>climb higher</b>.' : 'Now the leaves blow <b>right</b> = <b>tailwind</b>: you will fly faster, so <b>brake earlier</b>. Watch the downdraft in the middle!');
      if (Lv.id === 'light') return Lv.beams.length && s.tree === 1 ? T('手電筒的光<b>掃過來掃過去</b>。看準光轉開的時候再跳，不然會被照到、看不清楚！', 'The torch beam <b>sweeps back and forth</b>. Leap when it swings away, or it will dazzle you!') : T('前面有<b>路燈</b>，亮光裡會看不清楚。<b>爬高一點</b>，從亮光上面滑過去。', 'There is a <b>street lamp</b> ahead and its glow will dazzle you. <b>Climb higher</b> and glide over the glow.');
      if (Lv.valley) return T(`離對面的嫩葉樹 450 公尺！<b>爬到最高</b>（樹頂 ${Lv.trees[0].h} 公尺）再跳，高度一點都不能浪費。`, `The leafy tree is 450 metres away! <b>Climb to the very top</b> (the tree is ${Lv.trees[0].h} m tall) before you leap; you need every metre.`);
      return T('<b>按住 ⬆ 爬高</b>，夠高了按 <b>🦘 跳</b>。', '<b>Hold ⬆ to climb</b>, then press <b>🦘 Leap</b>.');
    }
    if (s.phase === 'land') return T('<b>抓住了！</b>四隻腳的爪子抓緊樹皮。', '<b>Got it!</b> All four sets of claws grip the bark.');
    if (s.phase === 'tumble') return T('<b>哎呀！</b>', '<b>Oops!</b>');
    if (s.mode === 'brake') return T('<b>剎車！</b>抬頭、把飛膜張大，像降落傘一樣兜住空氣，速度一下子變慢。太早剎車會在半路掉下去喔！', '<b>Braking!</b> Pitch up and spread the membrane wide to catch the air like a parachute. Brake too early and you will drop short!');
    const bn = Lv.id !== 'light' ? M.brakeNow(s, cg.lv) : null;
    if (bn === 'soft') return T('<b>現在！按住 🪂 剎車！</b>抬頭張大飛膜，身體立起來四腳抓樹。', '<b>Now! Hold 🪂 Brake!</b> Pitch up, spread the membrane, turn upright and grab the tree.');
    const ahead = M.simulate(s, cg.lv, 'normal', 1.4, 1 / 30);
    if (ahead.out === 'branch') return T('<b>前面有樹枝！</b>按 <b>⤴ 抬頭</b>（尾巴往下壓）用速度換一點高度跳過去，或 <b>⤵ 低頭</b>從下面鑽過。', '<b>Branch ahead!</b> Press <b>⤴ Pitch up</b> (tail pressed down) to trade speed for a little height and hop over, or <b>⤵ Pitch down</b> to slip under.');
    if (s.mode === 'up') return T('<b>抬頭中</b>：拉平了，可是速度越來越慢。太慢會往下掉，放開就好。', '<b>Pitching up</b>: you level out but keep slowing. Too slow and you will sink, so let go soon.');
    if (s.mode === 'down') return T('<b>低頭中</b>：衝得好快！高度掉得也快，到樹幹前要記得剎車。', '<b>Pitching down</b>: so fast! You lose height quickly too, so remember to brake before the trunk.');
    return Lv.slab ? T('張開飛膜滑翔中！看左上角的速度，快到<b>橘色剎車區</b>就按住 🪂 剎車。', 'Gliding with your membrane spread! Watch the speed at the top left, and hold 🪂 Brake when you reach the <b>orange brake zone</b>.') : T('張開飛膜滑翔中！看不清楚的時候，<b>想想腦中記住的樹</b>在哪裡，快到了就剎車。', 'Gliding with your membrane spread! When you cannot see, <b>think of where you remember the tree</b> and brake as you get close.');
  }
  function clearTalk(id) {
    return {
      first: T('<b>吃到嫩葉了！</b>飛鼠沒有翅膀，靠手腳之間的<b>飛膜</b>滑翔，一路往下降，所以<b>高度就是燃料</b>：爬得越高，滑得越遠。降落前抬頭剎車，才不會撞得太用力。', '<b>Leaves at last!</b> Flying squirrels have no wings: they glide on a <b>membrane</b> between their legs and are always sinking, so <b>height is fuel</b>: the higher you climb, the farther you glide. Pitching up to brake before landing stops them hitting too hard.'),
      tail: T('<b>過關！</b>飛鼠毛茸茸的長尾巴像飛機的<b>方向舵</b>和平衡桿。抬頭可以把<b>速度換成高度</b>，短短地跳過樹枝；可是一直抬頭會太慢、往下掉。', '<b>Level cleared!</b> A flying squirrel’s bushy tail works like a plane’s <b>rudder</b> and a balancing pole. Pitching up <b>trades speed for height</b> to hop a branch, but keep doing it and you get too slow and sink.'),
      wind: T('<b>風也難不倒你！</b>逆風時滑不遠，要從更高的地方出發；順風時跑得快，要早一點剎車。野外的飛鼠會挑<b>出發的樹和路線</b>。', '<b>The wind could not stop you!</b> Into a headwind you glide less far and must start higher; with a tailwind you go faster and must brake earlier. Wild flying squirrels choose their <b>launch trees and routes</b>.'),
      light: T('<b>好厲害！</b>你記住了樹在哪裡，也躲開了強光。節目說飛鼠的腦中有一張<b>森林 3D 地圖</b>，記得每棵樹多高、多遠。晚上的強光會干擾牠們，所以夜觀要用<b>紅光、不要直照</b>。', '<b>Brilliant!</b> You remembered where the trees were and dodged the lights. The episode says flying squirrels carry a <b>3D map of the forest</b> in their heads, remembering how tall and far each tree is. Bright light at night disturbs them, so use <b>red light and never shine it straight at them</b> on night walks.'),
      record: T('<b>450 公尺！</b>金氏世界紀錄裡最遠的哺乳動物滑翔，就是亞洲的<b>大鼯鼠</b>滑的，和台灣的大赤鼯鼠同一屬。從高高的山脊越過山谷才辦得到——<b>高度換距離</b>！', '<b>450 metres!</b> The farthest mammal glide in Guinness World Records was by a <b>giant flying squirrel</b> in Asia, the same genus as Taiwan’s red giant flying squirrel. Only a launch from a high ridge across a valley makes it possible: <b>height buys distance</b>!'),
    }[id];
  }
  function failWhy() {
    const r = cg.result;
    if (r === 'ground') return T('<b>掉到地上了！</b>地上有狗和黃喉貂，飛鼠在地上跑不快，很危險。', '<b>You landed on the ground!</b> Dogs and martens hunt there, and flying squirrels are slow on the ground: dangerous!');
    if (r === 'crash') return T('<b>撞樹了！</b>速度太快，爪子抓不住，被彈開掉下去。', '<b>You crashed into the tree!</b> Too fast for your claws to hold, so you bounced off and fell.');
    if (r === 'branch') return T('<b>卡到樹枝！</b>飛膜勾到樹枝，翻了一圈掉下去。', '<b>Snagged!</b> Your membrane caught on the branch and you tumbled down.');
    return T('<b>天亮了！</b>飛鼠是夜行動物，天亮前要回樹洞睡覺。', '<b>Dawn!</b> Flying squirrels are nocturnal and must be back in their holes before sunrise.');
  }
  function fixTalk() {
    const r = cg.result, s = cg.s, Lv = lvNow();
    const lit = s.t - cg.dazAt < 2.5;
    if (lit) return T('改進：被<b>強光</b>照到就看不清楚、不能控制。<b>從路燈的亮光上面</b>滑過去，<b>等手電筒轉開</b>再跳。', 'Fix: when a <b>bright light</b> hits you, you cannot see or steer. Glide <b>above the lamp’s glow</b> and <b>wait for the torch to swing away</b> before you leap.');
    if (r === 'ground') {
      const nx = nextX();
      if (s.brakeAt !== null && nx - s.brakeAt > 6.5) return T('改進：<b>剎車太早了！</b>在半路就變慢、往下掉。等到<b>快到樹幹</b>（橘色剎車區）再按住剎車。', 'Fix: <b>you braked too early!</b> You slowed down halfway and sank. Wait until you are <b>close to the trunk</b> (the orange brake zone) before holding Brake.');
      if (Lv.valley) return T('改進：要<b>爬到樹的最頂端</b>再跳，路上不要亂抬頭、低頭，正常滑翔最省高度。', 'Fix: <b>climb right to the top</b> before leaping, and do not keep pitching up or down; a normal glide saves the most height.');
      return T('改進：<b>高度不夠！</b>滑翔一定一直往下降，<b>多爬高一點</b>再跳。' + (Lv.id === 'wind' ? '逆風的時候要爬更高。' : ''), 'Fix: <b>not high enough!</b> A glide always sinks, so <b>climb higher</b> before you leap.' + (Lv.id === 'wind' ? ' Into a headwind, climb even higher.' : ''));
    }
    if (r === 'crash') return T('改進：快到樹幹時要<b>按住 🪂 剎車</b>，抬頭張大飛膜，速度掉到<b>綠色</b>再碰到樹。' + (Lv.id === 'wind' ? '順風時要早一點剎車。' : ''), 'Fix: near the trunk <b>hold 🪂 Brake</b>, pitch up and spread the membrane, and touch the tree only when the speed is <b>green</b>.' + (Lv.id === 'wind' ? ' With a tailwind, brake earlier.' : ''));
    if (r === 'branch') return T('改進：<b>爬高一點</b>從樹枝上面滑過去，或快到樹枝時按 <b>⤴ 抬頭</b>跳過去。', 'Fix: <b>climb higher</b> so you glide over the branch, or press <b>⤴ Pitch up</b> just before it to hop over.');
    return T('改進：<b>夠高就跳</b>，不要爬太久或等太久。', 'Fix: <b>leap as soon as you are high enough</b>; do not climb or wait too long.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'ratio') {
      const all = M.RATIO_TREES.every((t) => rs.rDone[t.id]);
      if (all) {
        if (rs.rQuiz === 0) return L(REC.ratio.text);
        if (rs.rQuiz !== null) return T('不對喔：飛膜不會自己產生力氣。沒有往上吹的風，滑翔<b>一定一直往下降</b>，跟出發點一樣高的樹永遠滑不到。', 'Not quite: the membrane makes no energy of its own. Without rising air a glide <b>always sinks</b>, so a tree as high as your starting point can never be reached.');
        return T('<b>三棵樹都到了！</b>最遠的 44 公尺要從 25 公尺高出發：距離 ÷ 2 ＋ 3。最後一題：', '<b>All three trees reached!</b> The farthest, 44 m away, needs a 25 m start: distance ÷ 2 + 3. One last question:');
      }
      const f = rs.rLast, t = rTree();
      if (f && !rs.rFly) {
        if (f.ok) return T(`<b>到了！</b>從 ${f.h} 公尺出發，往前 ${f.d} 公尺會往下 ${f.d / 2} 公尺，還剩 ${f.arr.toFixed(1)} 公尺高。換下一棵樹！`, `<b>Made it!</b> Starting at ${f.h} m, going ${f.d} m forward costs ${f.d / 2} m of height, leaving ${f.arr.toFixed(1)} m. Try the next tree!`);
        if (f.arr < 0) return T(`<b>半路就掉到地上了。</b>往前 ${f.d} 公尺會往下 ${f.d / 2} 公尺，可是你只從 ${f.h} 公尺出發。<b>再爬高一點</b>！`, `<b>Hit the ground halfway.</b> Going ${f.d} m forward costs ${f.d / 2} m of height, but you started at only ${f.h} m. <b>Climb higher</b>!`);
        return T(`<b>太低了。</b>往前 ${f.d} 公尺會往下 ${f.d / 2} 公尺，從 ${f.h} 公尺出發只剩 ${f.arr.toFixed(1)} 公尺，抓不到樹枝（至少要 ${M.MIN_LAND} 公尺）。<b>再爬高一點</b>！`, `<b>Too low.</b> Going ${f.d} m forward costs ${f.d / 2} m, so from ${f.h} m you would have only ${f.arr.toFixed(1)} m left: not enough to grab a branch (needs ${M.MIN_LAND} m). <b>Climb higher</b>!`);
      }
      return T(`這是舊實驗「高度換距離」：飛鼠<b>往前 2 公尺就往下 1 公尺</b>。要滑到 ${t.d} 公尺外的樹、還留 3 公尺以上，要從多高出發？用 ⬆⬇ 或拖拉樹幹調高度，再按「滑！」`, `This was the old “height buys distance” experiment: the squirrel <b>drops 1 m for every 2 m forward</b>. To reach the tree ${t.d} m away with at least 3 m to spare, how high must it start? Use ⬆⬇ or drag the trunk, then press “Glide!”`);
    }
    if (st === 'uv') {
      const n = M.UV.filter((a) => (rs.uvSeen[a.id] || 0) >= 0.5).length;
      if (n >= M.UV.length) {
        if (rs.uvQuiz === 0) return L(REC.uv.text);
        if (rs.uvQuiz !== null) return T('再想一想：這是科學家還在研究的問題。', 'Think again: scientists are still working on this one.');
        return T('<b>五隻都照過了！</b>只有北美飛鼠發出粉紅色。為什麼呢？', '<b>All five checked!</b> Only the North American flying squirrel glows pink. Why?');
      }
      if (rs.uvSel) return L(UV_TEXT[rs.uvSel].fact);
      return T('2019 年，一位科學家晚上拿<b>紫外線手電筒</b>照森林，意外發現飛鼠會發出<b>粉紅色的光</b>！在畫面上移動手電筒（或按下面的按鈕），照照看每一隻。', 'In 2019 a scientist shining an <b>ultraviolet torch</b> in a forest at night found by chance that flying squirrels glow <b>pink</b>! Move the torch on the screen (or use the buttons below) to check each animal.');
    }
    if (st === 'suit') {
      if (rs.suitI >= M.SUIT.length) return L(REC.suit.text);
      if (rs.suitWrong) return T('再想一想：哪一個是活的動物？哪一個是人穿的衣服？', 'Think again: which one is a living animal, and which is a suit a person wears?');
      if (rs.suitLast) return `${T('答對了！', 'Right!')} ${L(SUIT_WHY[rs.suitLast])}`;
      return T('人類模仿飛鼠，做出了<b>飛鼠裝</b>（翼裝）。看上面的句子，是在說<b>飛鼠</b>還是<b>飛鼠裝</b>？', 'People copied the flying squirrel and made the <b>wingsuit</b>. Does the sentence at the top describe the <b>flying squirrel</b> or the <b>wingsuit</b>?');
    }
    if (M.HOME.every((h) => rs.home[h.id] === 1)) return L(REC.home.text);
    if (rs.homeSel) { const v = rs.home[rs.homeSel]; return L(HOME_TEXT[rs.homeSel].why[v]); }
    return T('台灣的大赤鼯鼠、白面鼯鼠白天睡在<b>樹洞</b>裡，晚上出來滑翔找葉子吃。幫牠們做三個決定！', 'Taiwan’s red giant and white-faced flying squirrels sleep in <b>tree holes</b> by day and come out at night to glide and eat leaves. Make three choices for them!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('飛鼠收集卡', 'Flying squirrel cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow();
      const nextOk = cg.lv < M.LEVELS.length - 1;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐿️ ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>📏 ${T('高度', 'Height')}</span><b id="m-h">0</b></div>
            <div class="meter"><span>💨 ${T('速度', 'Speed')}</span><b id="m-v">0</b></div>
            <div class="meter"><span>🍃 ${T('到第幾棵樹', 'Trees reached')}</span><b id="m-n">0</b></div>
            <div class="meter"><span>🌙 ${T('離天亮', 'Until dawn')}</span><b id="m-t" class="goal">-</b></div>
          </div>
          <div class="pad">
            <button class="pm hold" id="up" type="button" ${auto ? 'disabled' : ''}><span class="big">⬆</span><span id="up-l">${T('爬高', 'Climb')}</span></button>
            <button class="cta hold climb" id="act" type="button" ${auto ? 'disabled' : ''}>🦘 ${T('跳！', 'Leap!')}</button>
            <button class="pm hold" id="dn" type="button" ${auto ? 'disabled' : ''}><span class="big">⤵</span><span>${T('低頭', 'Down')}</span></button>
          </div>
          <p class="keys">${T('鍵盤：↑ 爬高／抬頭、↓ 低頭、空白鍵 跳／按住剎車。也可以按住畫面：爬樹時＝爬高，滑翔時＝剎車', 'Keyboard: ↑ climb / pitch up, ↓ pitch down, Space leap / hold to brake. You can also hold the screen: climbing = climb, gliding = brake')}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('任務完成！', 'Mission complete!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ 每次都輕輕抓住（${cg.s.hard ? `碰了 ${cg.s.hard} 次` : '做到了'}）　★ ${Lv.par} 秒內（你 ${cg.s.t.toFixed(1)} 秒）`, `★ Clear　★ Soft grab every time (${cg.s.hard ? `${cg.s.hard} bonk${cg.s.hard > 1 ? 's' : ''}` : 'yes'})　★ Within ${Lv.par} s (you: ${cg.s.t.toFixed(1)} s)`)}${cg.newBest && !cg.auto ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : nextOk ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：飛鼠研究站 →', 'Next: the flying squirrel lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#up'), (on) => { cg.up = on; });
      bindHold($('#dn'), (on) => { cg.down = on; });
      bindHold($('#act'), (on) => {
        if (on) { if (cg.s.phase === 'climb') doJump(); else cg.brake = true; }
        else { cg.brake = false; cg.brakeLock = false; }
      });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; padKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'ratio') {
        const all = M.RATIO_TREES.every((t) => rs.rDone[t.id]);
        body = `<div class="scenes" role="group" aria-label="${T('目標樹', 'Target tree')}">${M.RATIO_TREES.map((t) => `<button type="button" data-rt="${t.id}" class="${rs.rDone[t.id] ? 'done' : ''}" aria-pressed="${rs.rTarget === t.id}"><span class="big">🌳</span><span>${t.d} ${T('公尺外', 'm away')}</span></button>`).join('')}</div>
          <div class="pad det"><button class="pm hold" id="rdn" type="button" aria-label="${T('降低', 'Lower')}"><span class="big">⬇</span></button><button class="cta small" id="rgo" type="button">🐿️ ${T('滑！', 'Glide!')}</button><button class="pm hold" id="rup" type="button" aria-label="${T('爬高', 'Higher')}"><span class="big">⬆</span></button></div>
          ${all ? `<fieldset class="quiz"><legend><i>?</i>${T('沒有上升氣流，穩定滑翔能一直保持起飛的高度嗎？', 'Without rising air, can a steady glide keep its launch height?')}</legend>
            ${[[0, T('📉 不能，會一直往下降', '📉 No, it keeps sinking')], [1, T('🎈 能，飛膜可以讓牠一直往上升', '🎈 Yes, the membrane can lift it forever')]].map(([i, tx]) => `<button type="button" data-rq="${i}" class="${rs.rQuiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.rQuiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>` : ''}`;
      } else if (st === 'uv') {
        const all = M.UV.every((a) => (rs.uvSeen[a.id] || 0) >= 0.5);
        body = `<div class="scenes five" role="group" aria-label="${T('照照看', 'Shine on')}">${M.UV.map((a, i) => `<button type="button" data-uv="${i}" class="${(rs.uvSeen[a.id] || 0) >= 0.5 ? 'done' : ''}" aria-pressed="${rs.uvSel === a.id}"><span class="big">🔦</span><span>${(rs.uvSeen[a.id] || 0) >= 0.5 ? L(UV_TEXT[a.id].name) : `${T('第', 'No. ')}${i + 1}${T('隻', '')}`}</span></button>`).join('')}</div>
          ${all ? `<fieldset class="quiz"><legend><i>?</i>${T('北美飛鼠為什麼會發出粉紅螢光？', 'Why do North American flying squirrels glow pink?')}</legend>
            ${[[0, T('🔬 還不知道，科學家還在研究（可能和溝通、躲天敵有關）', '🔬 Nobody knows yet; scientists are still studying it (maybe signalling or hiding from predators)')], [1, T('🍄 因為牠吃了會發光的香菇', '🍄 Because it eats glowing mushrooms')], [2, T('🔦 為了在晚上照亮路', '🔦 To light its way at night')]].map(([i, tx]) => `<button type="button" data-uq="${i}" class="${rs.uvQuiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.uvQuiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>` : ''}`;
      } else if (st === 'suit') {
        body = rs.suitI < M.SUIT.length ? `<div class="two-btn"><button class="cta small yes" id="ssq" type="button">🐿️ ${T('飛鼠', 'Squirrel')}</button><button class="cta small no" id="ssu" type="button">🪂 ${T('飛鼠裝', 'Wingsuit')}</button></div>` : '';
      } else {
        body = `<div class="decide">${M.HOME.map((h) => { const H = HOME_TEXT[h.id], v = rs.home[h.id]; return `<div class="row${v === 1 ? ' ok' : ''}"><b>${H.ico} ${L(H.q)}</b><div class="two">${[0, 1].map((i) => `<button type="button" data-home="${h.id}" data-hi="${i}" class="${v === i ? (i === 1 ? 'right' : 'wrong') : ''}" ${v === 1 ? 'disabled' : ''}>${L(H.a[i])}</button>`).join('')}</div></div>`; }).join('')}</div>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('ratio') ? 'done' : ''}">${T('算一算：從多高出發才到得了三棵樹', 'Work out how high to start to reach three trees')}</li>
          <li class="${done('uv') ? 'done' : ''}">${T('用紫外線找出會發粉紅光的飛鼠', 'Find the squirrel that glows pink under UV')}</li>
          <li class="${done('suit') ? 'done' : ''}">${T('分出飛鼠和人類飛鼠裝做得到的事', 'Sort what squirrels and wingsuits can do')}</li>
          <li class="${done('home') ? 'done' : ''}">${T('保育任務：幫飛鼠留下家、減少強光', 'Conservation: keep homes and cut bright lights')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>飛鼠博士</b>。<a href="${C.podcast.url}">聽 EP.227</a> 聽更多飛鼠的空氣動力學秘密。`, `All four stations done! You are a <b>flying squirrel expert</b>. <a href="${C.podcast.url}">Listen to EP.227</a> for more of their aerodynamic secrets.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-rt]').forEach((b) => { b.onclick = () => { if (rs.rFly) return; rs.rTarget = b.dataset.rt; rs.rLast = null; pop(600, 0.08); renderPanel(); }; });
      panel.querySelectorAll('[data-rq]').forEach((b) => { b.onclick = () => rQuiz(+b.dataset.rq); });
      panel.querySelectorAll('[data-uv]').forEach((b) => { b.onclick = () => { uvAim(+b.dataset.uv); renderPanel(); }; });
      panel.querySelectorAll('[data-uq]').forEach((b) => { b.onclick = () => uvQuiz(+b.dataset.uq); });
      panel.querySelectorAll('[data-home]').forEach((b) => { b.onclick = () => homeChoose(b.dataset.home, +b.dataset.hi); });
      bindHold($('#rup'), (on) => { rs.rHold = on ? 1 : 0; if (on) rSet(rs.rh + 0.5); });
      bindHold($('#rdn'), (on) => { rs.rHold = on ? -1 : 0; if (on) rSet(rs.rh - 0.5); });
      $('#rgo')?.addEventListener('click', rGo);
      $('#ssq')?.addEventListener('click', () => suitAnswer('sq'));
      $('#ssu')?.addEventListener('click', () => suitAnswer('suit'));
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 按住型的按鈕。 */
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } el.classList.add('down'); set(true); };
    const off = () => { if (!el.classList.contains('down')) return; el.classList.remove('down'); set(false); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (el.disabled) return; el.classList.add('down'); set(true); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let gameKey = '', labKey = '', padKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow();
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    const sp = s.phase === 'glide' ? Math.hypot(s.vx, s.vy) : 0;
    set('#m-h', `${Math.max(0, s.y - M.groundAt(Lv, s.x)).toFixed(1)} m`);
    set('#m-v', s.phase === 'glide' ? `${sp.toFixed(1)} m/s` : '-', sp > M.HARD_V ? 'hot' : sp > 0 && sp <= M.SOFT_V ? 'ok' : '');
    set('#m-n', `${s.tree} / ${Lv.trees.length - 1}`, s.tree >= Lv.trees.length - 1 ? 'ok' : '');
    set('#m-t', `${Math.max(0, Math.ceil(Lv.dur - s.t))} ${T('秒', 's')}`, 'goal');
    // 按鈕跟著現在在做什麼改字
    const climbing = s.phase === 'climb', gl = s.phase === 'glide';
    const bn = gl && Lv.id !== 'light' ? M.brakeNow(s, cg.lv) : null;
    const pk = `${s.phase}|${bn === 'soft'}|${lang}`;
    if (pk !== padKey) {
      padKey = pk;
      const act = $('#act'), up = $('#up'), dn = $('#dn');
      if (act) { act.textContent = climbing ? `🦘 ${T('跳！', 'Leap!')}` : `🪂 ${T('按住：剎車', 'Hold: brake')}`; act.classList.toggle('alert', bn === 'soft'); }
      if (up) { up.querySelector('.big').textContent = climbing ? '⬆' : '⤴'; $('#up-l').textContent = climbing ? T('爬高', 'Climb') : T('抬頭', 'Up'); }
      if (dn) dn.classList.toggle('cling', !gl);
    }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：高度 ${Math.round(s.y)} 公尺，到第 ${s.tree} 棵樹。`, `${L(LEVEL_TEXT[Lv.id].name)}: height ${Math.round(s.y)} m, reached tree ${s.tree}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`飛鼠研究站：${L(ST_TEXT[rs.st].name)}`, `Flying squirrel lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; windSound(false);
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('夜空中的滑翔翼', 'Gliders in the night sky')}</p>
          <h1>${T('飛鼠<em>夜空滑翔</em>', 'Flying squirrel <em>night glide</em>')}</h1>
          <p class="sub">${T('飛鼠沒有翅膀，怎麼從一棵樹滑到另一棵？爬高、跳出去張開飛膜，用尾巴閃樹枝，快到樹幹時抬頭剎車、四腳抓住樹！', 'Flying squirrels have no wings, so how do they get from tree to tree? Climb, leap, spread your membrane, dodge branches with your tail, then pitch up to brake and grab the trunk with all four feet!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🐿️ ${T('夜空滑翔', 'Night glide')}<small>${T('爬高、滑翔、剎車；樹枝、山風、強光、450 公尺', 'Climb, glide, brake; branches, wind, lights, 450 m')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('飛鼠研究站', 'Flying squirrel lab')}<small>${T('高度換距離、粉紅螢光、飛鼠裝、保育', 'Height & distance, pink glow, wingsuits, conservation')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，飛鼠畫得比較大', 'Illustration; squirrel enlarged')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('飛鼠的三個秘密', 'Three flying squirrel secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🪂</div><h3>${T('滑翔不是飛', 'Gliding, not flying')}</h3><p>${T('飛鼠沒有翅膀，靠手腳之間的<b>飛膜</b>滑翔，一路往下降，所以<b>高度就是燃料</b>：爬得越高滑得越遠，大鼯鼠一次可以滑超過 90 公尺。<b>尾巴</b>幫忙轉向和平衡；快到樹幹時抬頭、張大飛膜當<b>空氣剎車</b>，四腳抓住樹。', 'Flying squirrels have no wings: they glide on a <b>membrane</b> between their legs, always sinking, so <b>height is fuel</b>: the higher they start, the farther they go, and giant flying squirrels can glide over 90 m. The <b>tail</b> helps steer and balance; near the trunk they pitch up and spread the membrane as an <b>air brake</b>, then grab on with all four feet.')}</p></article>
            <article><div class="ico">💗</div><h3>${T('粉紅螢光和森林地圖', 'Pink glow and a forest map')}</h3><p>${T('2019 年科學家發現，北美的飛鼠在<b>紫外線</b>下會發出<b>粉紅色螢光</b>，原因還不知道。飛鼠每晚在熟悉的森林裡滑翔，要記得<b>每棵樹多高、多遠</b>，才能挑對路線。', 'In 2019 scientists found that North American flying squirrels glow <b>pink</b> under <b>ultraviolet light</b>; nobody yet knows why. Flying squirrels glide through a familiar forest every night and must remember <b>how tall and far away each tree is</b> to choose their route.')}</p></article>
            <article><div class="ico">🌳</div><h3>${T('台灣的飛鼠', 'Taiwan’s flying squirrels')}</h3><p>${T('台灣有<b>大赤鼯鼠</b>（最大的，紅褐色）、<b>白面鼯鼠</b>（白白的臉，住在比較高的山上）和小鼯鼠。牠們白天睡在<b>樹洞</b>裡：留下有樹洞的<b>枯立木</b>、晚上<b>減少強光</b>，就是保護飛鼠。', 'Taiwan has the <b>red giant flying squirrel</b> (the biggest, reddish brown), the <b>white-faced flying squirrel</b> (with a white face, higher in the mountains) and a small flying squirrel. They sleep in <b>tree holes</b> by day: keeping <b>dead standing trees</b> with holes and <b>cutting bright lights</b> at night protects them.')}</p></article>
          </div>
          <p class="more">${T('⚠️ 小朋友<b>不要從高處往下跳</b>模仿飛鼠；飛鼠裝是受過多年訓練的專業運動，也很危險。夜觀要有大人陪，用紅光、不要直照，不要摸或抓野生動物。', '⚠️ Children must <b>never jump from high places</b> to copy flying squirrels; wingsuit flying is a dangerous professional sport that takes years of training. Go on night walks with an adult, use red light, never shine it straight at animals, and never touch or catch wild animals.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：森林裡的忍者「飛鼠」其實不會飛，卻能滑一個足球場那麼遠，晚上還會發出粉紅色的螢光！', 'This experiment game goes with this episode of Science Good Listen: the forest ninja called the flying squirrel cannot really fly, yet it glides as far as a football pitch, and at night it can even glow pink!')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的天空冰原島聽故事', 'Listen on Sky and Ice Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); gameKey = ''; labKey = ''; padKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); else windSound(false); };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play' && !cg.demo && !cg.auto) { cg.cvHold = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      const [px, py] = toView(e);
      if (rs.st === 'uv') { rs.uvX = px; rs.uvY = py; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (rs.st === 'ratio') { const { x0, k, Y } = RG(); if (Math.abs(px - x0) < 60) { rs.rDrag = true; rSet((590 - py) / k); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } } else { const t = M.RATIO_TREES.find((q) => Math.abs(px - RG().X(q.d)) < 45 && py > Y(30)); if (t && !rs.rFly) { rs.rTarget = t.id; rs.rLast = null; pop(600, 0.08); renderPanel(); } } }
    };
    canvas.onpointermove = (e) => {
      if (tab !== 'lab') return;
      const [px, py] = toView(e);
      if (rs.st === 'uv' && (e.pointerType === 'mouse' || e.buttons)) { rs.uvX = clamp(px, 0, NV()); rs.uvY = clamp(py, 0, VIEW.h); }
      else if (rs.st === 'ratio' && rs.rDrag) rSet((590 - py) / RG().k);
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.cvHold = false; cg.brakeLock = false; rs.rDrag = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：↑ 爬高／抬頭、↓ 低頭、空白鍵 跳／按住剎車
  const KEY_U = ['ArrowUp', 'w', 'W'], KEY_D = ['ArrowDown', 's', 'S'], KEY_A = [' ', 'Enter'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, button, [role=tab], .switch, .quiz, .links, .stations, .scenes, .two-btn, .decide')) return;
    if (tab !== 'game') return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      if (KEY_U.includes(e.key)) { cg.kUp = true; e.preventDefault(); }
      else if (KEY_D.includes(e.key)) { cg.kDown = true; e.preventDefault(); }
      else if (KEY_A.includes(e.key) && onBody) { e.preventDefault(); if (e.repeat) return; if (cg.s.phase === 'climb') doJump(); else cg.kBrake = true; }
    } else if (cg.stage === 'ready' && onBody && KEY_A.includes(e.key)) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (KEY_U.includes(e.key)) cg.kUp = false;
    if (KEY_D.includes(e.key)) cg.kDown = false;
    if (KEY_A.includes(e.key)) { cg.kBrake = false; cg.brakeLock = false; }
  });
  window.addEventListener('blur', () => { cg.kUp = cg.kDown = cg.kBrake = cg.up = cg.down = cg.brake = cg.cvHold = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { stepGame(dt); moveCam(dt); drawGame(); }
    else {
      if (rs.rHold && rs.st === 'ratio') { rs.rAcc = (rs.rAcc || 0) + dt; if (rs.rAcc > 0.12) { rs.rAcc = 0; rSet(rs.rh + 0.5 * rs.rHold); } }
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.st === 'ratio') drawRatio(dt); else if (rs.st === 'uv') drawUv(dt); else if (rs.st === 'suit') drawSuit(); else drawHome(dt);
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__glide = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, rGo, rSet, rQuiz, uvAim, uvQuiz, suitAnswer, homeChoose, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
