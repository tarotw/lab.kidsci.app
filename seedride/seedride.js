'use strict';
// 大犀鳥爸爸的雨林快遞——當犀鳥爸爸，摘果子從樹洞縫口餵封在裡面的媽媽和寶寶，把吞下的大種子帶到遠方種成新樹（雨林快遞）；
// 再到犀鳥研究站：盔突化妝、蒸汽火車翅膀、封洞留縫、種子要飛多遠（研究站）。規則和數字來自 seedride-model.js。
(() => {
  const C = window.CONFIG, M = window.SeedrideModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'fly';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    fig: { ico: '🟣', name: ['找無花果餵一家', 'Figs for the family'], short: ['無花果', 'Figs'] },
    seed: { ico: '🌰', name: ['大種子種大樹', 'Big seeds, new trees'], short: ['大種子', 'Big seeds'] },
    chick: { ico: '🐣', name: ['寶寶孵出來了', 'The chick hatches'], short: ['寶寶', 'Chick'] },
    danger: { ico: '⚠️', name: ['村子邊的獵人', 'Hunters at the village edge'], short: ['獵人', 'Hunters'] },
    hnap: { ico: '🛡️', name: ['犀鳥巢領養計畫', 'Nest Adoption Program'], short: ['守護巢', 'Guard'] },
  };
  const READY = {
    fig: ['犀鳥媽媽把自己<b>封在樹洞裡</b>，只留一條細縫，全家都靠你這個爸爸！<b>點一下畫面</b>就飛過去：飛進<b>樹冠</b>摘無花果（一次最多含 4 顆），再飛到<b>樹洞的縫口</b>餵她們。上面的肚子條不能空掉！', 'The hornbill mum has <b>sealed herself in a tree hole</b> with only a narrow slit, and the whole family depends on you, dad! <b>Tap the screen</b> to fly there: fly into a <b>tree crown</b> to pick figs (up to 4 at a time), then fly to <b>the slit in the nest</b> to feed them. Do not let the tummy bar at the top run empty!'],
    seed: ['無花果不夠了，去吃<b>大種子的果子</b>（橘色）！摘的時候你會自己<b>吞一顆</b>，過幾秒把種子<b>吐出來</b>：在哪裡吐，就掉在哪裡。看地上的顏色：<b>綠色</b>會長成新樹，<b>紅色</b>是大樹底下太擠。種出 3 棵樹！', 'The figs are running low, so eat <b>big-seeded fruit</b> (orange)! While picking you <b>swallow one</b> yourself and <b>bring the seed up</b> a few seconds later: it falls wherever you are. Watch the ground: <b>green</b> grows a new tree, <b>red</b> is too crowded under a big tree. Grow 3 trees!'],
    chick: ['<b>寶寶孵出來了！</b>兩張嘴，肚子空得更快。森林裡還有<b>稻田</b>和<b>河</b>，種子掉進去就長不成樹。餵飽一家、種出 4 棵樹！', '<b>The chick has hatched!</b> Two mouths, so the tummies empty faster. The forest also has <b>rice fields</b> and a <b>river</b> where seeds cannot grow. Keep the family fed and grow 4 trees!'],
    danger: ['村子邊結了好多果子，可是有<b>獵人</b>拿彈弓丟石頭！被打到會暈、含著的果子全掉；打中 3 次，爸爸受傷，<b>封在洞裡的媽媽和寶寶就沒人餵了</b>。離紅色的村子遠一點！', 'The village edge is full of fruit, but <b>hunters</b> are throwing stones with slingshots! A hit stuns you and you drop all your fruit; 3 hits and dad is hurt, and <b>nobody can feed the sealed-in mum and chick</b>. Keep away from the red village!'],
    hnap: ['真實的故事！在印度阿魯納恰爾邦，<b>犀鳥巢領養計畫</b>請村民當<b>巢守護者</b>，從 3 月到 8 月守護每一個犀鳥巢。撐過整個繁殖季：巢守護者會陸續<b>趕走獵人</b>。餵到寶寶離巢、種出 6 棵樹！', 'A true story! In Arunachal Pradesh, India, the <b>Hornbill Nest Adoption Program</b> pays villagers to be <b>nest protectors</b>, guarding every hornbill nest from March to August. Make it through the whole breeding season: the protectors will <b>drive the hunters away</b> one by one. Feed the chick until it fledges and grow 6 trees!'],
  };
  const FAIL = {
    hungry: ['<b>媽媽和寶寶餓壞了！</b>她們封在樹洞裡出不來，只能從縫口一直叫：「咕！咕！」', '<b>Mum and chick are starving!</b> Sealed in the hole, they cannot get out and can only call through the slit: “Kok! Kok!”'],
    time: ['<b>時間到了，還沒餵夠！</b>', '<b>Time is up and they have not had enough!</b>'],
    forest: ['<b>一家吃飽了，可是森林沒有長大。</b>種子掉在大樹底下、稻田或河裡，長不成樹。', '<b>The family is fed, but the forest did not grow.</b> The seeds fell under big trees, in rice fields or in the river, where they cannot grow.'],
    hurt: ['<b>爸爸受傷了！</b>封在樹洞裡的媽媽和寶寶只靠爸爸一個人餵；爸爸一出事，全家都有危險。', '<b>Dad is hurt!</b> The sealed-in mum and chick depend on dad alone; if anything happens to him, the whole family is in danger.'],
  };
  const FIX = {
    hungry: ['改進：肚子條變黃就<b>先回家餵</b>；挑<b>離巢近</b>的果樹，一次含滿 4 顆再回來。', 'Fix: when the tummy bar turns yellow, <b>go home and feed first</b>; pick fruit trees <b>close to the nest</b> and carry a full load of 4.'],
    time: ['改進：一次<b>含滿 4 顆</b>再回家，少飛冤枉路。', 'Fix: <b>carry a full load of 4</b> before heading home, so you waste fewer trips.'],
    forest: ['改進：看頭上的🌰倒數，快吐的時候飛到<b>地上是綠色</b>的地方，<b>離大樹遠一點</b>。', 'Fix: watch the 🌰 countdown above your head; just before it pops out, fly over <b>green ground</b>, <b>away from big trees</b>.'],
    hurt: ['改進：<b>別貪村子邊的果子</b>；看到石頭飛來就往旁邊閃。', 'Fix: <b>do not be greedy about the village fruit</b>; when a stone flies at you, dodge sideways.'],
  };
  const CLEAR = {
    fig: ['<b>一家吃飽了！</b>大犀鳥最愛<b>無花果</b>：雨林裡一年到頭總有某棵無花果樹在結果，是犀鳥的「便利商店」。爸爸把好幾顆果子含在喉嚨裡，回到縫口再一顆一顆吐出來餵。', '<b>The family is fed!</b> Great hornbills love <b>figs</b>: all year round some fig tree in the rainforest is fruiting, like a hornbill “corner shop”. Dad carries several fruits in his throat and brings them up one by one at the slit.'],
    seed: ['<b>你種出新樹了！</b>大犀鳥吞得下<b>很大的種子</b>，很少動物做得到。種子在肚子裡待一會兒才吐出或排出來，落在離母樹很遠的地方，比掉在母樹底下更有機會長大。所以犀鳥被叫做<b>「雨林農夫」</b>。', '<b>You grew new trees!</b> Great hornbills can swallow <b>very big seeds</b>, which few animals can. The seeds stay inside for a while before being brought up or passed out, landing far from the parent tree, where they have a better chance than right underneath it. That is why hornbills are called <b>“rainforest farmers”</b>.'],
    chick: ['<b>寶寶長大了！</b>媽媽在樹洞裡換掉飛羽、下蛋、孵蛋大約 40 天，再一起照顧寶寶；這段時間全家的食物都是爸爸從縫口送進來的。', '<b>The chick is growing!</b> In the hole, mum moults her flight feathers, lays her eggs and incubates them for about 40 days, then looks after the chick; all that time, every bit of food comes from dad through the slit.'],
    danger: ['<b>平安回家！</b>在印度東北部，犀鳥以前常被獵捕。雄鳥一被抓走，封在洞裡的雌鳥和寶寶就可能餓死，所以<b>保護爸爸＝保護全家</b>。', '<b>Home safe!</b> In Northeast India hornbills used to be hunted a lot. If a male is caught, the female and chick sealed in the hole may starve, so <b>protecting dad = protecting the family</b>.'],
    hnap: ['<b>寶寶離巢了！</b>你撐過了一整個繁殖季。2011 年起，印度的 Nature Conservation Foundation 和村民合作「犀鳥巢領養計畫」：城市的人出錢「領養」一個巢，以前也會打獵的村民當巢守護者，到 2024 年大約幫助 220 隻小犀鳥離巢。', '<b>The chick has fledged!</b> You made it through a whole breeding season. Since 2011 India’s Nature Conservation Foundation has run the Hornbill Nest Adoption Program with villagers: people in cities pay to “adopt” a nest, and villagers, some from hunting communities, work as nest protectors. By 2024 it had helped about 220 chicks fledge.'],
  };
  const MISS = {
    under: ['🐀 大樹底下太擠，種子被吃掉了', '🐀 Too crowded under a big tree: eaten!'],
    sap: ['🌱 跟小樹擠在一起了', '🌱 Too close to a sapling'],
    farm: ['🌾 掉進稻田，長不成樹', '🌾 Fell in a rice field'],
    river: ['💧 掉進河裡沖走了', '💧 Washed away by the river'],
    hunt: ['🏘️ 掉在村子裡', '🏘️ Fell in the village'],
    edge: ['掉到森林外面了', 'Fell outside the forest'],
  };
  const REC = {
    fig: { ico: '🟣', name: ['無花果便利商店', 'The fig shop'], text: ['大犀鳥吃很多種果子，其中最重要的是<b>無花果</b>：不同的無花果樹在不同時候結果，一年到頭都找得到。爸爸會把好幾顆果子含在喉嚨裡帶回巢。', 'Great hornbills eat many fruits, and the most important are <b>figs</b>: different fig trees fruit at different times, so there are always some. Dad carries several in his throat back to the nest.'], how: ['過第 1 關', 'Clear level 1'], date: ['食物', 'Food'] },
    seed: { ico: '🌰', name: ['大種子快遞', 'Big-seed delivery'], text: ['大犀鳥能吞下像肉豆蔻那樣的<b>大種子</b>，很多小鳥吞不下。研究（2019）發現，大犀鳥常把種子帶到幾百公尺外，有時好幾公里外。', 'Great hornbills can swallow <b>big seeds</b> like nutmegs that many smaller birds cannot. A 2019 study found they often carry seeds a few hundred metres away, sometimes several kilometres.'], how: ['過第 2 關', 'Clear level 2'], date: ['2019', '2019'] },
    chick: { ico: '🐣', name: ['樹洞裡的一家', 'Family in a tree hole'], text: ['雌鳥封在樹洞裡，換掉全部飛羽，下 1～2 顆蛋，孵大約 38～40 天。全家在洞裡待好幾個月，食物都靠雄鳥從縫口送進去。', 'The female seals herself in, moults all her flight feathers, lays 1–2 eggs and incubates them for about 38–40 days. The family stays inside for months, and all the food comes from the male through the slit.'], how: ['過第 3 關', 'Clear level 3'], date: ['育雛', 'Nesting'] },
    dad: { ico: '🦅', name: ['爸爸是生命線', 'Dad is the lifeline'], text: ['雄鳥一天要來回送餐很多趟，連續好幾個月。他如果被獵捕或受傷，封在洞裡的雌鳥和寶寶就沒有食物，所以保護雄鳥就是保護全家。', 'The male makes many feeding trips a day for months. If he is hunted or hurt, the sealed-in female and chick have no food, so protecting the male protects the whole family.'], how: ['過第 4 關', 'Clear level 4'], date: ['雄鳥', 'Male'] },
    hnap: { ico: '🛡️', name: ['犀鳥巢領養計畫', 'Nest Adoption Program'], text: ['印度 Nature Conservation Foundation 和當地社團、森林局從 2011 年起，在帕克老虎保護區旁的森林請村民當<b>巢守護者</b>，每年 3 月到 8 月守護犀鳥巢；計畫說到 2024 年大約守過 40 個巢、220 隻小犀鳥離巢。', 'Since 2011, India’s Nature Conservation Foundation, a local society and the forest department have paid villagers to be <b>nest protectors</b> in forests beside Pakke Tiger Reserve, guarding hornbill nests from March to August; the program reports about 40 nests protected and 220 chicks fledged by 2024.'], how: ['過第 5 關', 'Clear level 5'], date: ['2011', '2011'] },
    hunt: { ico: '⚠️', name: ['危險的村子邊', 'Danger at the edge'], text: ['在印度東北部，犀鳥以前常被獵捕（為了肉、羽毛和盔突）。現在大犀鳥受到法律保護，很多村子也從打獵變成守護。', 'In Northeast India hornbills were once widely hunted (for meat, feathers and casques). Great hornbills are now protected by law, and many villages have switched from hunting to guarding.'], how: ['被石頭打到一次（失敗也能拿到）', 'Get hit by a stone once (you get this even for failing)'], date: ['保育', 'Protection'] },
    casque: { ico: '💛', name: ['盔突化妝師', 'Casque make-up'], text: ['盔突是嘴上面空心、很輕的「頭盔」，作用還在研究（可能吸引伴侶、打鬥或讓叫聲更響）。它的黃色主要來自尾巴上方<b>尾脂腺的油</b>，犀鳥理毛時自己抹上去。', 'The casque is a hollow, light “helmet” on top of the bill; scientists are still studying what it is for (maybe attracting mates, fighting or making calls louder). Its yellow comes mainly from <b>preen-gland oil</b> near the tail, which the bird spreads on itself while preening.'], how: ['研究站：盔突化妝', 'Lab: casque make-up'], date: ['盔突', 'Casque'] },
    wing: { ico: '🚂', name: ['蒸汽火車翅膀', 'Steam-train wings'], text: ['大犀鳥翅膀下面<b>沒有覆羽</b>遮住飛羽的根部，空氣從縫穿過，每拍一下就「呼！呼！」，遠遠就聽得到，像蒸汽火車開動。', 'Great hornbills have <b>no coverts</b> under the wing to hide the bases of the flight feathers, so air rushes through the gaps: every wingbeat goes “whoosh!”, heard from far away, like a steam train pulling out.'], how: ['研究站：蒸汽火車', 'Lab: steam train'], date: ['飛行', 'Flight'] },
    wall: { ico: '🧱', name: ['糞便做的牆', 'A wall of droppings'], text: ['研究者在野外觀察大犀鳥的巢 183 小時（2007），發現牠們封洞<b>不用泥巴</b>，牆主要是糞便混著食物殘渣，只留一條縫給爸爸餵食。', 'Researchers watched wild great hornbill nests for 183 hours (2007) and found they <b>do not use mud</b>: the wall is mainly droppings mixed with food remains, leaving just a slit for dad to feed through.'], how: ['研究站：封洞', 'Lab: seal the nest'], date: ['2007', '2007'] },
    farmer: { ico: '🌳', name: ['雨林農夫', 'Rainforest farmer'], text: ['種子落在哪裡，要看吐出來那時候犀鳥飛到哪裡；在肚子裡待越久<b>不一定</b>越遠。研究：繁殖期的大犀鳥種子散播距離中位數大約 300 公尺，最遠大約 2.5 公里。', 'Where a seed lands depends on where the hornbill is when it comes out; staying inside longer does <b>not always</b> mean farther. Research: in the breeding season, great hornbills dispersed seeds a median of about 300 m, up to about 2.5 km.'], how: ['研究站：種子飛多遠', 'Lab: how far seeds go'], date: ['距離', 'Distance'] },
  };
  const ST_TEXT = {
    casque: { ico: '💛', name: ['盔突化妝', 'Casque make-up'] },
    wing: { ico: '🚂', name: ['蒸汽火車', 'Steam train'] },
    wall: { ico: '🧱', name: ['封洞', 'Seal the nest'] },
    farmer: { ico: '🌳', name: ['種子飛多遠', 'Seed distance'] },
  };
  const STATIONS = ['casque', 'wing', 'wall', 'farmer'];

  // ---------- 狀態 ----------
  let records = load('kidsci-seedride-records', []).filter((k) => REC[k]);
  let best = load('kidsci-seedride-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-seedride-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', target: null, down: false, keys: { l: 0, r: 0, u: 0, d: 0 }, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, seed: 1, flapP: 0, eats: 0, result: null };
  const rs = { st: 'casque', painted: {}, oil: null, knockT: 0, casQ: null, flapping: false, flapP: 0, flaps: 0, wingQ: null, wallN: 0, wallDone: false, wallT: 0, wallMsg: null, wallQ: null, drops: [], flyM: null, flyTo: 0, farmQ: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-seedride-records', records);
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
  const chuff = (gain = 0.07) => { hiss(900, 260, 0.2, gain); hiss(500, 180, 0.14, gain * 0.6, 0.09); };   // 蒸汽火車的「呼！」
  const gulp = () => { tone('sine', 300, 120, 0.2, 0.12); tone('sine', 180, 90, 0.15, 0.08, 0.12); };
  const ptoo = () => { tone('square', 700, 260, 0.12, 0.05); hiss(2500, 900, 0.1, 0.06); };
  const knock = () => { tone('sine', 330, 300, 0.35, 0.2); tone('triangle', 660, 640, 0.25, 0.06); tone('sine', 330, 300, 0.3, 0.16, 0.22); };
  function thud(big) { tone('sine', big ? 150 : 220, 50, big ? 0.4 : 0.22, big ? 0.4 : 0.22); hiss(900, 200, 0.15, 0.12); buzz(big ? [80, 40, 80] : 40); }
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  function sprout() { [660, 880, 1175].forEach((f, i) => tone('sine', f, f * 1.02, 0.18, 0.08, i * 0.07)); buzz(30); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 440;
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
    if (live.length > 2) live[0].remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, Math.min(150, cw / 2), Math.max(cw / 2, cw - 150))}px`; el.style.top = `${clamp(py, tab === 'fly' ? 120 : 60, Math.max(122, ch - 60)) + Math.min(2, live.length) * 32}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  // 粒子（螢幕座標）：彩帶、蒸氣、葉子、閃光
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti' || p.kind === 'fruit') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'steam') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 18; } else if (p.kind === 'leaf') { p.vy += 40 * dt; p.vx = Math.sin(p.rot) * 30; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'steam') { ctx.globalAlpha = 0.55 * a; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'fruit') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = a; ctx.fillStyle = p.col || '#5fbf5a'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'heart') { ctx.globalAlpha = a; text('❤️', p.x, p.y, { size: p.r, outline: null }); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd23f', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }

  // ---------- 大犀鳥（側面，面向右；s 是大小，1 ≈ 身體 70 像素長） ----------
  const YEL = '#ffd23f', YEL2 = '#f2a81d', PALE = '#efe9da';
  function hornbill(x, y, s, face, flapA, o = {}) {
    const paint = o.paint || { casque: true, bill: true, wing: true, neck: true };
    ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s); if (o.tilt) ctx.rotate(o.tilt);
    const col = (on) => (on ? YEL : PALE);
    // 尾巴：白色，有一條黑帶
    ctx.fillStyle = '#f4f1e8'; ctx.beginPath(); ctx.moveTo(-26, -4); ctx.lineTo(-92, 2); ctx.lineTo(-90, 16); ctx.lineTo(-24, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#121418'; ctx.beginPath(); ctx.moveTo(-62, 0); ctx.lineTo(-74, 1); ctx.lineTo(-73, 14); ctx.lineTo(-61, 12); ctx.closePath(); ctx.fill();
    // 身體
    ctx.fillStyle = '#16181d'; ctx.beginPath(); ctx.ellipse(0, 0, 36, 17, -0.08, 0, 7); ctx.fill();
    ctx.fillStyle = '#f1ede2'; ctx.beginPath(); ctx.ellipse(-8, 10, 22, 6, 0, 0, 7); ctx.fill();
    // 脖子（化妝會染黃）
    ctx.fillStyle = paint.neck ? '#f6e3a0' : '#f3efe4'; ctx.beginPath(); ctx.ellipse(28, -10, 13, 13, -0.6, 0, 7); ctx.fill();
    // 頭
    ctx.fillStyle = '#16181d'; ctx.beginPath(); ctx.arc(40, -22, 11, 0, 7); ctx.fill();
    // 嘴
    ctx.fillStyle = col(paint.bill); ctx.beginPath(); ctx.moveTo(46, -29); ctx.quadraticCurveTo(76, -29, 95, -3); ctx.lineTo(91, -1); ctx.quadraticCurveTo(72, -15, 47, -15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = paint.bill ? '#e0602a' : '#d9cdb5'; ctx.beginPath(); ctx.moveTo(88, -9); ctx.quadraticCurveTo(93, -6, 95, -3); ctx.lineTo(91, -1); ctx.closePath(); ctx.fill();
    // 盔突（嘴上面的頭盔）
    ctx.fillStyle = col(paint.casque); ctx.beginPath(); ctx.moveTo(43, -31); ctx.quadraticCurveTo(47, -48, 70, -43); ctx.quadraticCurveTo(78, -40, 76, -33); ctx.quadraticCurveTo(62, -30, 46, -28); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a2016'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(76, -33); ctx.quadraticCurveTo(78, -40, 70, -43); ctx.stroke();
    if (o.cut) { ctx.fillStyle = 'rgba(80,60,30,.55)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(52 + i * 4, -37 + (i % 2) * 2, 2.2, 0, 7); ctx.fill(); } }
    // 眼睛（雄鳥是紅色）
    ctx.fillStyle = '#d23b2a'; ctx.beginPath(); ctx.arc(41, -24, 2.8, 0, 7); ctx.fill(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(41.5, -24, 1.2, 0, 7); ctx.fill();
    // 嘴裡含的果子
    if (o.carry) for (let i = 0; i < o.carry; i++) { ctx.fillStyle = o.carryCol?.[i] || '#8e3b8c'; ctx.beginPath(); ctx.arc(40 + i * 5, -8 + (i % 2) * 3, 4.2, 0, 7); ctx.fill(); }
    // 翅膀：黑色，中間一條寬寬的黃白帶
    ctx.save(); ctx.translate(4, -6); ctx.rotate(-0.15 - flapA);
    ctx.fillStyle = '#121418'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(-14, -34, -62, -30); ctx.lineTo(-58, -18); ctx.quadraticCurveTo(-28, -8, -6, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = paint.wing ? '#f6e08a' : '#f1ede2'; ctx.beginPath(); ctx.moveTo(4, -6); ctx.quadraticCurveTo(-18, -26, -40, -26); ctx.lineTo(-38, -19); ctx.quadraticCurveTo(-18, -16, 0, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#121418'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-56 + k * 2, -28 + k * 3); ctx.lineTo(-68 + k * 1.5, -34 + k * 5 - flapA * 6); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
  }

  // ---------- 玩法一：雨林快遞 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  let sc = 1, camX = 0, TOP = 88, BOT = 24;
  const sxw = (x) => (x - camX) * sc;
  const syw = (y) => TOP + (y - 50) * sc;
  const toWorld = (px, py) => [camX + px / sc, 50 + (py - TOP) / sc];
  function resetFly() {
    cg.seed = (cg.seed * 1103515245 + 12345 + Date.now()) >>> 0;
    Object.assign(cg, { s: M.start(cg.lv, cg.seed), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, target: null, down: false, demo: false, auto: false, result: null, eats: 0 });
    cg.keys = { l: 0, r: 0, u: 0, d: 0 };
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetFly(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startFly(mode) {
    if (cg.stage === 'fly') return;
    ac(); if (cg.stage !== 'ready') resetFly();
    const fixed = cg.lv * 7919 + 11;
    if (mode === 'auto') { cg.auto = true; cg.s = M.start(cg.lv, fixed); }
    cg.demo = mode === 'demo'; if (cg.demo) cg.s = M.start(cg.lv, fixed);
    cg.stage = 'fly'; cg.showRec = null; cg.fresh = null;
    chuff(0.1); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'fly') return; cg.tries++; resetFly(); startFly(); }
  function demo() { if (cg.stage === 'fly') return; resetFly(); startFly('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.down = false; cg.keys = { l: 0, r: 0, u: 0, d: 0 };
    cg.result = res;
    if (res === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s);
      confetti(cw / 2, ch * 0.45); fanfare();
      floatText(cg.lv === 4 ? T('🐣 寶寶離巢了！', '🐣 The chick has fledged!') : T('一家吃飽了！', 'Family fed!'), cw / 2, ch * 0.32, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest || cg.auto) { best[cg.lv] = Math.max(best[cg.lv] || 0, cg.stars); save('kidsci-seedride-stars', best); }
        unlock(['fig', 'seed', 'chick', 'dad', 'hnap'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.4;
      floatText({ hungry: T('😫 餓壞了！', '😫 Starving!'), time: T('⏰ 時間到！', '⏰ Time up!'), forest: T('🍂 森林沒長大', '🍂 No new forest'), hurt: T('🩹 爸爸受傷了', '🩹 Dad is hurt') }[res], cw / 2, ch * 0.32, true);
    }
    renderPanel();
  }
  function flyInput() {
    if (cg.demo || cg.auto) return M.autopilot(cg.s);
    const kx = cg.keys.r - cg.keys.l, ky = cg.keys.d - cg.keys.u;
    if (kx || ky) { cg.target = null; return { kx, ky }; }
    return cg.target ? { tx: cg.target[0], ty: cg.target[1] } : null;
  }
  function onEvents(ev) {
    const s = cg.s, b = s.bird, bx = sxw(b.x), by = syw(b.y);
    for (const e of ev) {
      if (e.type === 'pick') { pop(e.kind === 'big' ? 620 : 760, 0.08); for (let i = 0; i < 4; i++) puff(bx + rnd(-10, 10), by - 10, rnd(-40, 40), rnd(-80, -20), 'leaf', rnd(4, 7), 0.7); }
      else if (e.type === 'eat') { gulp(); cg.eats++; if (cg.eats <= 2 || cg.lv === 1) floatText(T('咕嚕！吞下大種子 🌰', 'Gulp! Swallowed a big seed 🌰'), bx, by - 60); }
      else if (e.type === 'feed') { ding(); for (let i = 0; i < 3; i++) puff(sxw(M.slit(lvNow()).x) + rnd(-10, 10), syw(M.slit(lvNow()).y) - 20, rnd(-30, 30), rnd(-70, -30), 'heart', 16, 0.9); }
      else if (e.type === 'drop') { ptoo(); }
      else if (e.type === 'plant') { sprout(); for (let i = 0; i < 18; i++) { const a = rnd(-Math.PI, 0), v = rnd(60, 180); puff(sxw(e.x), syw(M.GROUND), Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.4, 0.9), '#b6ff9a'); } floatText(T('🌱 長出新樹！', '🌱 A new tree!'), sxw(e.x), syw(M.GROUND) - 80); }
      else if (e.type === 'miss') { tone('square', 260, 160, 0.2, 0.05); floatText(L(MISS[e.why] || MISS.edge), sxw(e.x), syw(M.GROUND) - 80); }
      else if (e.type === 'throw') { hiss(1800, 700, 0.25, 0.05); }
      else if (e.type === 'hit') {
        thud(true); shake = 0.35; floatText(e.lost ? T(`💥 被石頭打到！掉了 ${e.lost} 顆果子`, `💥 Hit by a stone! Dropped ${e.lost} fruit`) : T('💥 被石頭打到！', '💥 Hit by a stone!'), bx, by - 60);
        for (let i = 0; i < e.lost; i++) puff(bx, by, rnd(-60, 60), rnd(-60, 0), 'fruit', 5, 1.2, '#8e3b8c');
        if (!cg.demo && !cg.auto) unlock('hunt');
      } else if (e.type === 'guard') { fanfare(); floatText(T('🛡️ 巢守護者趕走了獵人！', '🛡️ Nest protectors drove the hunters away!'), cw / 2, ch * 0.3, true); }
    }
  }
  function stepFly(dt) {
    stepParts(dt);
    if (cg.stage !== 'fly') { if (cg.stage !== 'ready') cg.endT += dt; updateFly(); return; }
    const reps = cg.auto ? 2 : 1;
    cg.acc += dt * reps;
    while (cg.acc >= DT && cg.stage === 'fly') {
      cg.acc -= DT;
      M.step(cg.s, flyInput(), DT);
      if (cg.s.ev.length) onEvents(cg.s.ev);
      if (cg.s.res) { finish(cg.s.res); break; }
    }
    // 拍翅膀：飛得快才會「呼！呼！」
    const b = cg.s.bird, sp = Math.hypot(b.vx, b.vy), prev = cg.flapP;
    cg.flapP += dt * (sp > 60 ? 5.5 : 2.2) * (cg.s.stun > 0 ? 0 : 1);
    if (Math.floor(cg.flapP) !== Math.floor(prev) && sp > 140 && cg.stage === 'fly') {
      chuff(0.035 + Math.min(0.04, sp / 9000));
      for (let i = 0; i < 3; i++) puff(sxw(b.x) - b.face * 20 * sc, syw(b.y) - 10 * sc, -b.face * rnd(20, 60) - b.vx * 0.1 * sc, rnd(-30, 10), 'steam', rnd(4, 7), 0.7);
    }
    updateFly();
  }

  // ---------- 畫「雨林快遞」 ----------
  const hash = (i) => { let h = (i * 2654435761) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1274126177) >>> 0; return (h % 10000) / 10000; };
  function drawBg() {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#79c3c8'); g.addColorStop(0.55, '#cfeccf'); g.addColorStop(1, '#a8d79a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 遠山
    for (const [par, col, h0, amp] of [[0.18, '#8fc6a8', 0.5, 40], [0.35, '#6fb08a', 0.62, 30]]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, ch);
      for (let x = 0; x <= cw + 20; x += 20) { const wx = (x / sc + camX * par) * 0.01; ctx.lineTo(x, syw(600 * h0) - (Math.sin(wx) * 0.6 + Math.sin(wx * 2.3 + 1) * 0.4) * amp * sc); }
      ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    }
    // 遠處的樹（視差）
    const par = 0.55, step = 70, x0 = Math.floor(camX * par / step) - 1, x1 = Math.ceil((camX * par + cw / sc) / step) + 1;
    ctx.fillStyle = '#4f9a63';
    for (let i = x0; i <= x1; i++) { const wx = i * step + hash(i) * 40, px = (wx - camX * par) * sc, r = (40 + hash(i + 7) * 30) * sc, py = syw(330 + hash(i + 3) * 70); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.arc(px + r * 0.7, py + r * 0.3, r * 0.8, 0, 7); ctx.fill(); ctx.fillRect(px - 3 * sc, py, 6 * sc, syw(M.GROUND) - py); }
  }
  function drawGround() {
    const Lv = lvNow(), s = cg.s, gy = syw(M.GROUND);
    ctx.fillStyle = '#5a4528'; ctx.fillRect(0, gy, cw, ch - gy);
    ctx.fillStyle = '#3f8a3a'; ctx.fillRect(0, gy - 4, cw, 8);
    for (const z of Lv.zones) {
      const a = sxw(z.x0), bw = (z.x1 - z.x0) * sc; if (a > cw || a + bw < 0) continue;
      if (z.kind === 'farm') { ctx.fillStyle = '#b7d36a'; ctx.fillRect(a, gy - 6, bw, ch - gy + 6); ctx.strokeStyle = '#8fae44'; ctx.lineWidth = 2; for (let x = a + 6; x < a + bw; x += 12) { ctx.beginPath(); ctx.moveTo(x, gy - 6); ctx.lineTo(x, ch); ctx.stroke(); } for (let x = a + 10; x < a + bw - 6; x += 18) text('🌾', x, gy - 12, { size: 14 * Math.max(0.8, sc), outline: null }); text(T('稻田', 'Rice field'), a + bw / 2, gy + 16, { size: 12, color: '#fff' }); }
      else if (z.kind === 'river') { ctx.fillStyle = '#3d8fd0'; ctx.fillRect(a, gy - 6, bw, ch - gy + 6); ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = a; x <= a + bw; x += 6) ctx.lineTo(x, gy + 6 + k * 8 + Math.sin(x * 0.1 + time * 3 + k) * 2); ctx.stroke(); } text(T('河', 'River'), a + bw / 2, gy + 16, { size: 12 }); }
      else if (z.kind === 'hunt') {
        const on = M.zoneOn(z, s.t);
        ctx.fillStyle = on ? '#b58a5a' : '#a59a6a'; ctx.fillRect(a, gy - 6, bw, ch - gy + 6);
        if (on) { ctx.fillStyle = 'rgba(255,60,40,.10)'; ctx.fillRect(a, syw(60), bw, gy - syw(60)); ctx.strokeStyle = 'rgba(255,80,60,.5)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 2; ctx.strokeRect(a, syw(60), bw, gy - syw(60)); ctx.setLineDash([]); }
        for (let k = 0; k < Math.max(1, Math.floor(bw / (140 * sc))); k++) { const hx = a + 30 * sc + k * 140 * sc; hut(hx, gy); }
      }
    }
  }
  /** 獵人／巢守護者：畫在樹的前面，大一點才看得清楚。 */
  function drawPeople() {
    const Lv = lvNow(), s = cg.s, gy = syw(M.GROUND), k = Math.max(0.65, sc) * 1.35;
    for (const z of Lv.zones) {
      if (z.kind !== 'hunt') continue;
      const on = M.zoneOn(z, s.t), bx = s.bird.x, hx = clamp(bx + (bx < (z.x0 + z.x1) / 2 ? 120 : -120), z.x0 + 30, z.x1 - 30), px = sxw(on && bx > z.x0 - 40 && bx < z.x1 + 40 ? hx : (z.x0 + z.x1) / 2);
      if (px < -60 || px > cw + 60) continue;
      person(px, gy, on ? '#7a3b2a' : '#2f8a4a', on, k);
      text(on ? T('⚠️ 獵人', '⚠️ Hunter') : T('🛡️ 巢守護者', '🛡️ Nest protector'), px, gy - 78 * k, { size: 13, color: on ? '#ffd0c4' : '#d8ffd8' });
    }
  }
  function hut(x, gy) { const k = Math.max(0.6, sc); ctx.fillStyle = '#8b5e34'; ctx.fillRect(x, gy - 26 * k, 40 * k, 26 * k); ctx.fillStyle = '#c9a46a'; ctx.beginPath(); ctx.moveTo(x - 8 * k, gy - 24 * k); ctx.lineTo(x + 20 * k, gy - 46 * k); ctx.lineTo(x + 48 * k, gy - 24 * k); ctx.closePath(); ctx.fill(); }
  function person(x, gy, shirt, sling, k = Math.max(0.65, sc)) {
    ctx.fillStyle = '#3a2a1e'; ctx.fillRect(x - 6 * k, gy - 18 * k, 4 * k, 18 * k); ctx.fillRect(x + 2 * k, gy - 18 * k, 4 * k, 18 * k);
    ctx.fillStyle = shirt; rrect(x - 9 * k, gy - 40 * k, 18 * k, 24 * k, 5 * k); ctx.fill();
    ctx.fillStyle = '#c98a5a'; ctx.beginPath(); ctx.arc(x, gy - 47 * k, 7 * k, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 3 * k; ctx.lineCap = 'round';
    if (sling) { const a = Math.sin(time * 6) * 0.3; ctx.beginPath(); ctx.moveTo(x + 8 * k, gy - 34 * k); ctx.lineTo(x + 18 * k, gy - 50 * k + a * 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 14 * k, gy - 56 * k); ctx.lineTo(x + 18 * k, gy - 50 * k); ctx.lineTo(x + 22 * k, gy - 56 * k); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(x + 8 * k, gy - 34 * k); ctx.lineTo(x + 18 * k, gy - 48 * k + Math.sin(time * 4) * 4 * k); ctx.stroke(); }
  }
  /** 種子會不會長成樹：地上畫綠色／紅色（肚子裡有種子時才亮起來）。 */
  function drawBand() {
    const s = cg.s, Lv = lvNow(); if (!Lv.plant) return;
    const due = M.dueIn(s), on = s.belly.length > 0, gy = syw(M.GROUND), step = 8;
    const alpha = on ? (due < 2.6 ? 0.75 + 0.25 * Math.sin(time * 10) : 0.65) : 0.22;
    ctx.globalAlpha = alpha;
    for (let px = 0; px < cw; px += step) { const wx = camX + (px + step / 2) / sc, g = M.ground(s, wx); ctx.fillStyle = g === 'ok' ? '#5be28a' : '#ff6b5b'; ctx.fillRect(px, gy - 3, step + 0.5, 9); }
    ctx.globalAlpha = 1;
  }
  function crown(x, y, r, dark, light) {
    ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.arc(x - r * 0.75, y + r * 0.2, r * 0.72, 0, 7); ctx.arc(x + r * 0.75, y + r * 0.2, r * 0.72, 0, 7); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.55, 0, 7); ctx.fill();
  }
  function trunk(x, top, w, col = '#6b4a2c') { const gy = syw(M.GROUND); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w / 2, top); ctx.lineTo(x + w / 2, top); ctx.lineTo(x + w * 0.8, gy); ctx.lineTo(x + w * 1.6, gy + 2); ctx.lineTo(x - w * 1.6, gy + 2); ctx.lineTo(x - w * 0.8, gy); ctx.closePath(); ctx.fill(); }
  function drawTrees() {
    const s = cg.s;
    for (const tr of s.trees) {
      const px = sxw(tr.x), py = syw(tr.y), r = tr.r * sc;
      if (px < -r * 2 || px > cw + r * 2) continue;
      trunk(px, py, 16 * sc);
      crown(px, py, r, tr.kind === 'fig' ? '#2e7a3c' : '#2a6e45', tr.kind === 'fig' ? '#45a052' : '#3f9161');
      const n = Math.floor(tr.n);
      for (let i = 0; i < tr.max; i++) {
        const a = hash(tr.id * 31 + i) * 6.28, d = (0.25 + hash(tr.id * 17 + i) * 0.6) * r, fx = px + Math.cos(a) * d * 1.2, fy = py + Math.sin(a) * d * 0.8;
        if (i >= n) continue;
        if (tr.kind === 'fig') { ctx.fillStyle = '#8e3b8c'; ctx.beginPath(); ctx.arc(fx, fy, 6 * Math.max(0.7, sc), 0, 7); ctx.fill(); ctx.fillStyle = '#c56fbf'; ctx.beginPath(); ctx.arc(fx - 1.5, fy - 1.5, 2 * Math.max(0.7, sc), 0, 7); ctx.fill(); }
        else { ctx.fillStyle = '#ef8a2a'; ctx.beginPath(); ctx.ellipse(fx, fy, 7.5 * Math.max(0.7, sc), 9.5 * Math.max(0.7, sc), 0.3, 0, 7); ctx.fill(); ctx.fillStyle = '#7a3d14'; ctx.beginPath(); ctx.arc(fx + 1, fy + 1, 3 * Math.max(0.7, sc), 0, 7); ctx.fill(); }
      }
      if (cg.lv === 0 || (cg.lv === 1 && tr.kind === 'big')) text(tr.kind === 'fig' ? T('無花果', 'Figs') : T('大種子果樹', 'Big seeds'), px, py - r - 10, { size: 12.5, color: tr.kind === 'fig' ? '#ffd9ff' : '#ffe0b8' });
    }
  }
  function drawNest() {
    const Lv = lvNow(), s = cg.s, nx = sxw(Lv.nest), sl = M.slit(Lv), gy = syw(M.GROUND);
    if (nx < -200 || nx > cw + 200) return;
    trunk(nx, syw(150), 34 * sc, '#5e4027');
    crown(nx, syw(150), 95 * sc, '#2b6f37', '#3f9a4a');
    // 樹洞和糞便做的牆（留一條縫）
    const hx = nx, hy = syw(sl.y), hw = 20 * sc, hh = 34 * sc;
    ctx.fillStyle = '#20140b'; ctx.beginPath(); ctx.ellipse(hx, hy, hw, hh, 0, 0, 7); ctx.fill();
    const open = cg.stage === 'win' && cg.lv === 4 ? Math.min(1, cg.endT / 1.2) : 0;
    ctx.fillStyle = '#8a6a3e';
    ctx.beginPath(); ctx.ellipse(hx - hw * (0.55 + open * 0.6), hy, hw * 0.5, hh * 0.98, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + hw * (0.55 + open * 0.6), hy, hw * 0.5, hh * 0.98, 0, 0, 7); ctx.fill();
    // 媽媽的嘴從縫裡伸出來
    const want = cg.stage === 'fail' && cg.result === 'hungry' ? 1 : s.carry > 0 && Math.hypot(s.bird.x - sl.x, s.bird.y - sl.y) < 160 ? 0.9 : 0.3 + 0.15 * Math.sin(time * 2);
    const bill = want * 16 * sc, dir = s.bird.x < sl.x ? -1 : 1;
    ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(hx, hy - 6 * sc); ctx.lineTo(hx + dir * bill, hy - 2 * sc + (cg.result === 'hungry' ? Math.sin(time * 20) * 2 : 0)); ctx.lineTo(hx, hy + 3 * sc); ctx.closePath(); ctx.fill();
    if (cg.stage === 'fail' && cg.result === 'hungry') text(T('咕！咕！', 'Kok! Kok!'), hx + dir * 50 * sc, hy - 30 * sc + Math.sin(time * 9) * 3, { size: 15, color: '#ffd0c4' });
    else if (cg.lv >= 2 && Math.sin(time * 3) > 0.6) text(T('嘰嘰', 'cheep'), hx - dir * 34 * sc, hy - 34 * sc, { size: 12, color: '#fff3c4' });
    // 巢樹底下：媽媽丟出來的大種子
    for (let i = 0; i < Math.min(30, s.pile); i++) { ctx.fillStyle = '#7a3d14'; ctx.beginPath(); ctx.ellipse(nx - 30 * sc + hash(i + 50) * 60 * sc, gy - 2 - hash(i + 90) * 4, 3.4 * Math.max(0.7, sc), 2.4 * Math.max(0.7, sc), 0, 0, 7); ctx.fill(); }
    text(T('🏠 樹洞', '🏠 Nest'), nx, hy - hh - 14, { size: 13, color: '#fff3c4' });
    // 縫口的提示圈
    if (s.carry > 0 && cg.stage === 'fly') { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(hx, hy, M.SLIT_R * sc + Math.sin(time * 6) * 3, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    // 第 5 關過關：寶寶飛出來
    if (cg.stage === 'win' && cg.lv === 4 && cg.endT > 1) { const k = Math.min(1, (cg.endT - 1) / 2); hornbill(hx + k * 160 * sc, hy - k * 120 * sc, 0.45 * Math.max(0.7, sc), 1, Math.sin(time * 14) * 0.7, { paint: { casque: false, bill: true, wing: true, neck: false } }); }
  }
  function drawSaplings() {
    const gy = syw(M.GROUND);
    for (const sp of cg.s.saplings) {
      const px = sxw(sp.x); if (px < -40 || px > cw + 40) continue;
      const k = Math.min(1, sp.age / 1.2), h = (14 + 34 * k) * Math.max(0.7, sc);
      ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px, gy - h); ctx.stroke();
      ctx.fillStyle = '#5fd06a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(px + (i - 1) * 9 * k, gy - h + Math.abs(i - 1) * 6, 9 * k + 3, 5 * k + 2, (i - 1) * 0.6, 0, 7); ctx.fill(); }
    }
    for (const f of cg.s.falling) { ctx.fillStyle = '#7a3d14'; ctx.beginPath(); ctx.ellipse(sxw(f.x), syw(f.y), 4.5, 3.4, 0, 0, 7); ctx.fill(); }
    for (const st of cg.s.stones) { ctx.fillStyle = 'rgba(80,80,80,.35)'; ctx.beginPath(); ctx.arc(sxw(st.x - st.vx * 0.03), syw(st.y - st.vy * 0.03), 4, 0, 7); ctx.fill(); ctx.fillStyle = '#6f6a64'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sxw(st.x), syw(st.y), 8 * Math.max(0.7, sc), 0, 7); ctx.fill(); ctx.stroke(); }
  }
  function drawBird() {
    const s = cg.s, b = s.bird, px = sxw(b.x), py = syw(b.y), bs = clamp(sc * 1.05, 0.52, 1.15);
    // 肚子裡的種子：往下的虛線和落點（綠＝會長成樹、紅＝不會）
    if (s.belly.length && cg.stage === 'fly') {
      const g = M.ground(s, b.x), ok = g === 'ok', gy = syw(M.GROUND), due = M.dueIn(s);
      ctx.strokeStyle = ok ? 'rgba(91,226,138,.9)' : 'rgba(255,107,91,.9)'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(px, py + 20 * bs); ctx.lineTo(px, gy - 6); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = ok ? '#5be28a' : '#ff6b5b'; ctx.beginPath(); ctx.ellipse(px, gy, 16, 5, 0, 0, 7); ctx.fill();
      text(ok ? '✓' : '✗', px, gy - 14, { size: 15, color: ok ? '#d9ffe4' : '#ffe0db' });
      // 倒數圈
      const sd = s.belly.reduce((a, c) => (c.t < a.t ? c : a)), frac = clamp(sd.t / sd.max, 0, 1), cx = px, cy = py - 74 * bs;
      ctx.fillStyle = 'rgba(8,14,26,.75)'; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, 7); ctx.fill();
      ctx.strokeStyle = due < 2 ? '#ff8a3d' : '#ffd23f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, 16, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
      text(`🌰${Math.ceil(due)}`, cx, cy + 1, { size: 12, outline: null });
      if (s.belly.length > 1) text('×2', cx + 24, cy - 10, { size: 11, color: '#ffd23f' });
    }
    // 目標點
    if (cg.target && cg.stage === 'fly' && !cg.demo && !cg.auto) { const tx = sxw(cg.target[0]), ty = syw(cg.target[1]); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tx, ty, 10 + Math.sin(time * 6) * 2, 0, 7); ctx.stroke(); }
    let flapA = Math.sin(cg.flapP * Math.PI * 2) * 0.8, tilt = clamp(b.vy / 900, -0.3, 0.3) * b.face;
    if (s.stun > 0) { tilt = Math.sin(time * 14) * 0.4; flapA = 0.3; }
    let yy = py;
    if (cg.stage === 'fail' && cg.result === 'hurt') { yy = py + Math.min(1, cg.endT) * (syw(M.GROUND) - 20 - py); tilt = 0.5; flapA = -0.2; }
    hornbill(px, yy, bs, b.face, flapA, { tilt, carry: s.carry, carryCol: s.lost.map((k) => (k === 'big' ? '#ef8a2a' : '#8e3b8c')) });
    if (s.stun > 0 || (cg.stage === 'fail' && cg.result === 'hurt')) for (let i = 0; i < 3; i++) { const a = time * 5 + i * 2.1; text('💫', px + Math.cos(a) * 26, yy - 40 * bs + Math.sin(a) * 8, { size: 14, outline: null }); }
    if (cg.stage === 'fail' && cg.result === 'hurt') text('🩹', px + 10, yy - 30 * bs, { size: 18, outline: null });
    if (s.carry >= M.CAP && cg.stage === 'fly' && Math.sin(time * 6) > -0.3) text(T('滿了！回家餵', 'Full! Go home'), px, py - (s.belly.length ? 104 : 56) * bs, { size: 13, color: '#ffd23f' });
  }
  function drawHud() {
    const s = cg.s, Lv = lvNow(), pad = 10, w = cw - pad * 2 - 54, hgr = s.hunger / 100;
    ctx.fillStyle = 'rgba(8,14,26,.75)'; rrect(pad, pad, w, 28, 14); ctx.fill();
    ctx.fillStyle = '#2a1d12'; rrect(pad + 32, pad + 6, w - 40, 16, 8); ctx.fill();
    const col = hgr > 0.45 ? '#7ee081' : hgr > 0.25 ? '#ffd23f' : '#ff6b5b';
    ctx.fillStyle = col; rrect(pad + 32, pad + 6, Math.max(14, (w - 40) * hgr), 16, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; const x30 = pad + 32 + (w - 40) * 0.3; ctx.beginPath(); ctx.moveTo(x30, pad + 6); ctx.lineTo(x30, pad + 22); ctx.stroke();
    text(cg.lv >= 2 ? '🐣' : '🍽️', pad + 17, pad + 14, { size: 15, outline: null });
    if (!narrow) text(cg.lv >= 2 ? T('媽媽和寶寶的肚子', 'Mum & chick tummies') : T('媽媽的肚子', 'Mum’s tummy'), pad + 32 + (w - 40) / 2, pad + 14, { size: 12, color: '#fff' });
    if (hgr < 0.25 && cg.stage === 'fly' && Math.sin(time * 8) > 0) { ctx.strokeStyle = '#ff6b5b'; ctx.lineWidth = 3; rrect(pad, pad, w, 28, 14); ctx.stroke(); }
    // 第二行：餵了幾顆、種了幾棵、時間
    const y2 = pad + 60, fs = narrow ? 12.5 : 14, items = [`🍈 ${s.fed}/${Lv.goal}`];
    if (Lv.plant) items.push(`🌱 ${s.planted}/${Lv.plant}`);
    items.push(Lv.months ? `🗓 ${M.month(s)}${T('月', '')}${lang ? ' ' + ['', '', '', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'][M.month(s)] : ''}` : `⏱ ${Math.max(0, Lv.T - s.t).toFixed(0)}${T(' 秒', 's')}`);
    if (lang && Lv.months) items[items.length - 1] = `🗓 ${['', '', '', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'][M.month(s)]}`;
    ctx.font = `800 ${fs}px ${FONT}`;
    const ws = items.map((t) => ctx.measureText(t).width + 20), gap = 6; let x = pad;
    items.forEach((t, i) => {
      const warn = (i === items.length - 1 && !Lv.months && Lv.T - s.t < 10) || (t.startsWith('🌱') && s.planted < Lv.plant && s.fed >= Lv.goal);
      ctx.fillStyle = warn ? 'rgba(110,30,30,.85)' : 'rgba(8,14,26,.75)'; rrect(x, y2 - 13, ws[i], 26, 13); ctx.fill();
      text(t, x + 10, y2, { size: fs, align: 'left', color: t.startsWith('🍈') && s.fed >= Lv.goal ? '#9fe3b4' : t.startsWith('🌱') && s.planted >= Lv.plant ? '#9fe3b4' : '#fff' });
      x += ws[i] + gap;
    });
    // 被打中幾次
    if (Lv.zones.some((z) => z.kind === 'hunt')) { const hx = cw - pad - 70; ctx.fillStyle = 'rgba(8,14,26,.75)'; rrect(hx, y2 - 13, 70, 26, 13); ctx.fill(); text(`🩹 ${s.hits}/${M.HURT}`, hx + 35, y2, { size: narrow ? 12.5 : 14, align: 'center', color: s.hits ? '#ffb3a7' : '#fff' }); }
  }
  function drawMinimap() {
    const s = cg.s, Lv = lvNow(), x0 = 10, w = cw - 20, y = ch - BOT + 5, h = 12, k = w / Lv.W;
    ctx.fillStyle = 'rgba(8,14,26,.7)'; rrect(x0 - 4, y - 4, w + 8, h + 8, 8); ctx.fill();
    ctx.fillStyle = '#2f6b3a'; ctx.fillRect(x0, y, w, h);
    for (const z of Lv.zones) { ctx.fillStyle = z.kind === 'farm' ? '#b7d36a' : z.kind === 'river' ? '#3d8fd0' : M.zoneOn(z, s.t) ? '#d0503a' : '#a59a6a'; ctx.fillRect(x0 + z.x0 * k, y, (z.x1 - z.x0) * k, h); }
    for (const tr of s.trees) { ctx.fillStyle = tr.n >= 1 ? (tr.kind === 'fig' ? '#d36fd0' : '#ff9f43') : '#55606a'; ctx.beginPath(); ctx.arc(x0 + tr.x * k, y + h / 2, 3.2, 0, 7); ctx.fill(); }
    for (const sp of s.saplings) { ctx.fillStyle = '#8dff9a'; ctx.fillRect(x0 + sp.x * k - 1, y + 2, 2, h - 4); }
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.strokeRect(x0 + camX * k, y - 2, (cw / sc) * k, h + 4);
    text('🏠', x0 + Lv.nest * k, y + h / 2, { size: 11, outline: null });
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(x0 + s.bird.x * k, y + h / 2, 4, 0, 7); ctx.fill(); ctx.strokeStyle = '#000'; ctx.stroke();
  }
  /** 巢在畫面外面：邊邊畫一個箭頭指回家。 */
  function drawHomeArrow() {
    const Lv = lvNow(), nx = sxw(Lv.nest); if (nx > 0 && nx < cw) return;
    const s = cg.s, left = nx < 0, x = left ? 26 : cw - 26, y = syw(M.slit(Lv).y), urgent = s.carry >= M.CAP || s.hunger < 30;
    ctx.fillStyle = urgent ? `rgba(255,210,63,${0.7 + 0.3 * Math.sin(time * 8)})` : 'rgba(8,14,26,.6)';
    ctx.beginPath(); if (left) { ctx.moveTo(8, y); ctx.lineTo(30, y - 18); ctx.lineTo(30, y + 18); } else { ctx.moveTo(cw - 8, y); ctx.lineTo(cw - 30, y - 18); ctx.lineTo(cw - 30, y + 18); } ctx.closePath(); ctx.fill();
    text('🏠', left ? x + 18 : x - 18, y, { size: 16, outline: null });
  }
  function drawFly() {
    screen();
    TOP = 86; BOT = 24;
    sc = clamp((ch - TOP - BOT - 34) / (M.GROUND - 50), 0.35, 1.25);
    const Lv = lvNow(), viewW = cw / sc;
    camX = clamp(cg.s.bird.x - viewW / 2, 0, Math.max(0, Lv.W - viewW));
    if (viewW > Lv.W) camX = -(viewW - Lv.W) / 2;
    const j = shake > 0 && !reduce ? 7 * Math.min(1, shake * 3) : 0;
    ctx.save(); if (j) ctx.translate(rnd(-j, j), rnd(-j, j));
    drawBg(); drawGround(); drawBand(); drawTrees(); drawNest(); drawPeople(); drawSaplings(); drawBird();
    ctx.restore();
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,26,.5)'; ctx.fillRect(0, 0, cw, ch);
      text(`${LEVEL_TEXT[Lv.id].ico} ${cg.lv + 1}. ${L(LEVEL_TEXT[Lv.id].name)}`, cw / 2, ch * 0.38, { size: narrow ? 20 : 26 });
      text(T('👆 點一下開始', '👆 Tap to start'), cw / 2, ch * 0.38 + 40, { size: narrow ? 16 : 19, color: '#ffd23f' });
    } else { drawHud(); drawHomeArrow(); }
    drawMinimap();
    if (cg.stage === 'fly' && cg.s.t < 4 && cg.lv === 0 && !cg.demo && !cg.auto && !cg.target) text(T('👆 點樹冠，飛過去摘果子', '👆 Tap a tree crown to fly there'), cw / 2, ch * 0.5, { size: narrow ? 15 : 18, color: '#ffd23f' });
    drawParts();
  }

  // ---------- 玩法二：犀鳥研究站 ----------
  const VIEW = { w: 1000, h: 640 };
  let vs = 1, vx = 0, vy = 0;
  const CROP = { casque: [60, 900] };   // 手機（直的畫面）：盔突那一站只看鳥的部分，畫得大一點
  function fitView() { const c = cw < 600 && CROP[rs.st]; const x0 = c ? c[0] : 0, w = c ? c[1] - c[0] : VIEW.w; vs = Math.min(cw / w, ch / VIEW.h); vx = (cw - w * vs) / 2 - x0 * vs; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const toView = (px, py) => [(px - vx) / vs, (py - vy) / vs];
  function vtext(str, x, y, o = {}) {
    const size = (o.size || 14) * clamp(vs, 0.62, 1.2); screen();
    ctx.font = `${o.weight || 800} ${size}px ${FONT}`; const half = ctx.measureText(str).width / 2 + 6;
    text(str, clamp(vx + x * vs, half, Math.max(half, cw - half)), vy + y * vs, { ...o, size }); view();
  }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; rs.oil = null; rs.flapping = false; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-seedride-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function answer(q, i, right) { if (rs[q] === right) return; rs[q] = i; if (i === right) { ding(); return true; } tone('square', 220, 160, 0.2, 0.05); renderPanel(); return false; }
  // 盔突化妝：大犀鳥放大在畫面中間（view 座標）
  const BIRD = { x: 470, y: 360, s: 4.2 };
  const PARTS = { casque: [BIRD.x + 60 * BIRD.s, BIRD.y - 40 * BIRD.s], bill: [BIRD.x + 72 * BIRD.s, BIRD.y - 15 * BIRD.s], wing: [BIRD.x - 20 * BIRD.s, BIRD.y - 22 * BIRD.s], neck: [BIRD.x + 28 * BIRD.s, BIRD.y - 10 * BIRD.s] };
  const GLAND = [BIRD.x - 30 * BIRD.s, BIRD.y - 4 * BIRD.s];
  const paintedN = () => ['casque', 'bill', 'wing'].filter((k) => rs.painted[k]).length;
  function paintAt(x, y) {
    for (const [k, [px, py]] of Object.entries(PARTS)) if (!rs.painted[k] && Math.hypot(x - px, y - py) < 70) {
      rs.painted[k] = true; ding(); buzz(25);
      floatText({ casque: T('💛 盔突變黃了！', '💛 The casque is yellow!'), bill: T('💛 嘴變黃了！', '💛 The bill is yellow!'), wing: T('💛 翅膀的帶子變黃了！', '💛 The wing band is yellow!'), neck: T('💛 脖子也染黃了', '💛 The neck too') }[k], cw / 2, ch * 0.22);
      for (let i = 0; i < 12; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(vx + px * vs, vy + py * vs, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), 0.6, YEL); }
      renderPanel();
    }
  }
  function drawCasque(dt) {
    view();
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#1a3a2c'); g.addColorStop(1, '#0e2018'); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#4a3420'; ctx.fillRect(80, BIRD.y + 70, 840, 22);
    hornbill(BIRD.x, BIRD.y, BIRD.s, 1, -0.2, { paint: rs.painted, cut: rs.knockT > 0 });
    if (rs.knockT > 0) { rs.knockT = Math.max(0, rs.knockT - dt); const [cx, cy] = PARTS.casque; ctx.strokeStyle = `rgba(255,255,255,${rs.knockT})`; ctx.lineWidth = 4; for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(cx, cy, 40 * k * (1.4 - rs.knockT), -1.2, 0.2); ctx.stroke(); } }
    // 尾脂腺：會發光的油
    const [gx, gy] = GLAND, pulse = 0.6 + 0.4 * Math.sin(time * 5);
    ctx.fillStyle = `rgba(255,190,60,${0.35 * pulse})`; ctx.beginPath(); ctx.arc(gx, gy, 46, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb63c'; ctx.beginPath(); ctx.arc(gx, gy, 16, 0, 7); ctx.fill();
    vtext(T('尾脂腺（油）', 'Preen gland (oil)'), gx, gy + 66, { size: 17, color: '#ffd27a' });
    if (paintedN() < 3 && !rs.oil) {
      ctx.strokeStyle = 'rgba(255,210,63,.75)'; ctx.lineWidth = 4; ctx.setLineDash([10, 10]); ctx.lineDashOffset = -time * 30;
      for (const k of ['casque', 'bill', 'wing']) if (!rs.painted[k]) { const [px, py] = PARTS[k]; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo((gx + px) / 2, Math.min(gy, py) - 120, px, py); ctx.stroke(); }
      ctx.setLineDash([]); ctx.lineDashOffset = 0;
    }
    if (rs.oil) { const [ox, oy] = rs.oil; ctx.fillStyle = '#ffc83c'; ctx.beginPath(); ctx.arc(ox, oy, 18, 0, 7); ctx.fill(); ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(ox - 5, oy - 5, 6, 0, 7); ctx.fill(); }
    vtext(paintedN() < 3 ? T('👆 從尾巴的油腺「拖」油，抹到盔突、嘴和翅膀上', '👆 Drag oil from the gland near the tail onto the casque, bill and wing') : T('👆 點一下盔突，敲敲看', '👆 Tap the casque to knock on it'), 500, 50, { size: 20, color: '#ffd23f' });
    vtext(T('盔突', 'Casque'), PARTS.casque[0] + 30, PARTS.casque[1] - 110, { size: 17 });
  }
  // 蒸汽火車翅膀：左邊一般的鳥（有覆羽）、右邊大犀鳥（羽毛根部露出縫）
  function wingDraw(cx, cy, covered, flap) {
    ctx.save(); ctx.translate(cx, cy + flap * 30); ctx.scale(1, 1 - Math.abs(flap) * 0.22);
    // 飛羽：一根一根垂下來
    for (let i = 0; i < 10; i++) {
      const fx = -135 + i * 30, len = 150 - Math.abs(i - 4.5) * 9;
      ctx.fillStyle = '#1d2027'; ctx.beginPath(); ctx.ellipse(fx, 18 + len / 2, 14, len / 2, (i - 4.5) * 0.03, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3a3e48'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, 22); ctx.lineTo(fx, 14 + len); ctx.stroke();
    }
    if (covered) {
      // 覆羽：一片片蓋住羽毛根部
      for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) { ctx.fillStyle = (i + r) % 2 ? '#6a707c' : '#7b818d'; ctx.beginPath(); ctx.ellipse(-150 + i * 30 + r * 15, 20 + r * 24, 22, 30, 0, 0, 7); ctx.fill(); }
    } else {
      // 沒有覆羽：羽毛根部之間看得到縫，空氣從縫穿過
      for (let i = 0; i < 9; i++) {
        const gx = -120 + i * 30;
        ctx.fillStyle = 'rgba(160,200,255,.18)'; ctx.fillRect(gx - 3, 10, 6, 60);
        if (rs.flapping) { ctx.strokeStyle = 'rgba(230,245,255,.85)'; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.lineDashOffset = -time * 160; ctx.beginPath(); ctx.moveTo(gx, -40); ctx.lineTo(gx, 110); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; }
      }
    }
    if (covered && rs.flapping) { ctx.strokeStyle = 'rgba(230,245,255,.5)'; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.lineDashOffset = -time * 160; for (const sx of [-175, 175]) { ctx.beginPath(); ctx.moveTo(sx, -40); ctx.quadraticCurveTo(sx * 1.08, 60, sx * 0.9, 180); ctx.stroke(); } ctx.setLineDash([]); ctx.lineDashOffset = 0; }
    // 前緣（翅膀的骨頭那一邊）
    ctx.fillStyle = '#121418'; rrect(-170, -30, 340, 40, 20); ctx.fill();
    ctx.fillStyle = '#f6e08a'; rrect(-120, -22, 150, 12, 6); ctx.fill();
    ctx.restore();
  }
  function drawWing(dt) {
    view();
    ctx.fillStyle = '#132232'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    if (rs.flapping) {
      const prev = rs.flapP; rs.flapP += dt * 2.4;
      if (Math.floor(rs.flapP) !== Math.floor(prev)) { rs.flaps++; chuff(0.12); hiss(400, 300, 0.12, 0.015, 0.02); buzz(30); if (rs.flaps === 4) renderPanel(); }
      if (Math.random() < dt * 40) puff(vx + rnd(630, 870) * vs, vy + rnd(330, 420) * vs, rnd(-30, 30), rnd(80, 200), 'steam', rnd(3, 6), 0.6);
    }
    const flap = Math.sin(rs.flapP * Math.PI * 2) * (rs.flapping ? 1 : 0.1);
    wingDraw(250, 230, true, flap); wingDraw(750, 230, false, flap);
    vtext(T('一般的鳥：覆羽蓋住羽毛根部', 'Most birds: coverts hide the feather bases'), 250, 470, { size: 17 });
    vtext(T('大犀鳥：羽毛根部有縫', 'Great hornbill: gaps at the feather bases'), 750, 470, { size: 17, color: '#ffd23f' });
    // 聲音計
    const loud = rs.flapping ? 0.5 + 0.5 * Math.abs(Math.sin(rs.flapP * Math.PI * 2)) : 0;
    for (const [x, k, lab] of [[250, 0.18, T('小聲', 'quiet')], [750, 1, T('呼！呼！', 'WHOOSH!')]]) {
      ctx.fillStyle = '#0a1420'; rrect(x - 150, 520, 300, 30, 15); ctx.fill();
      ctx.fillStyle = k > 0.5 ? '#ff8a3d' : '#94dfe1'; rrect(x - 150, 520, Math.max(30, 300 * loud * k), 30, 15); ctx.fill();
      if (loud > 0.3) vtext(lab, x, 590, { size: 20 + loud * k * 10, color: k > 0.5 ? '#ffb27a' : '#bfefff' });
    }
    if (rs.flapping) vtext('🚂', 750 + Math.sin(time * 9) * 6, 110, { size: 40, outline: null });
    vtext(rs.flapping ? `${T('拍了', 'Flaps')} ${rs.flaps}` : T('👆 按住畫面（或下面的按鈕）拍翅膀', '👆 Hold the screen (or the button below) to flap'), 500, 50, { size: 20, color: '#ffd23f' });
  }
  // 封洞：點樹洞，一層一層糊上牆，留一條縫
  function addWall() {
    if (rs.wallDone) return;
    if (rs.wallN >= M.WALL_N) return;
    rs.wallN++; rs.wallMsg = null; hiss(500, 200, 0.18, 0.12); tone('sine', 200, 120, 0.12, 0.08); buzz(20);
    if (rs.wallN >= M.WALL_N) { rs.wallMsg = 'closed'; tone('square', 220, 160, 0.25, 0.06); }
    renderPanel();
  }
  function wallDig() { rs.wallN = M.WALL_OK[0]; rs.wallMsg = null; pop(500); renderPanel(); }
  function wallCheck() {
    const st = M.wallState(rs.wallN);
    if (st === 'slit') { rs.wallDone = true; rs.wallT = 0; rs.wallMsg = 'ok'; fanfare(); }
    else { rs.wallMsg = st; tone('square', 220, 160, 0.25, 0.06); }
    renderPanel();
  }
  const WALL_STEPS = [['🪶', '媽媽換掉飛羽', 'Mum moults her flight feathers'], ['🥚', '下 1～2 顆蛋', 'Lays 1–2 eggs'], ['🔥', '孵蛋大約 40 天', 'Incubates for about 40 days'], ['🐣', '寶寶孵出來了', 'The chick hatches'], ['🦅', '爸爸從縫口送餐好幾個月', 'Dad feeds them through the slit for months'], ['🎉', '敲開牆，飛出去！', 'Break the wall and fly out!']];
  function drawWall(dt) {
    view();
    ctx.fillStyle = '#16301f'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#5e4027'; ctx.fillRect(330, 0, 340, VIEW.h);
    ctx.strokeStyle = '#4a321e'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(350 + i * 42, 0); ctx.quadraticCurveTo(340 + i * 42 + Math.sin(i) * 20, 320, 352 + i * 42, VIEW.h); ctx.stroke(); }
    const hx = 500, hy = 320, hw = 78, hh = 130;
    ctx.fillStyle = '#1b110a'; ctx.beginPath(); ctx.ellipse(hx, hy, hw, hh, 0, 0, 7); ctx.fill();
    // 洞裡的媽媽
    if (rs.wallDone) rs.wallT += dt;
    const stepI = rs.wallDone ? Math.min(WALL_STEPS.length - 1, Math.floor(rs.wallT / 1.3)) : -1, out = stepI === WALL_STEPS.length - 1;
    ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, hw, hh, 0, 0, 7); ctx.clip();
    hornbill(hx - 10, hy + 30, 1.3, 1, 0.1, { paint: { casque: true, bill: true, wing: stepI < 0, neck: true } });
    if (stepI >= 1 && stepI < 3) { ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.ellipse(hx - 20, hy + 105, 12, 15, 0, 0, 7); ctx.fill(); }
    if (stepI >= 3) hornbill(hx - 40, hy + 95, 0.5, 1, 0.3, { paint: { casque: false, bill: true, wing: true, neck: false } });
    ctx.restore();
    // 牆：從左右兩邊往中間糊
    const n = out ? Math.max(0, M.WALL_N - 1 - (rs.wallT - 6.5) * 6) : rs.wallN, open = 1 - n / M.WALL_N;
    ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, hw, hh, 0, 0, 7); ctx.clip();
    const side = hw * (1 - open);
    for (const sg of [-1, 1]) { ctx.fillStyle = '#8a6a3e'; ctx.fillRect(sg < 0 ? hx - hw : hx + hw - side, hy - hh, side, hh * 2); ctx.fillStyle = 'rgba(60,40,20,.5)'; for (let i = 0; i < n * 4; i++) { ctx.beginPath(); ctx.arc((sg < 0 ? hx - hw : hx + hw - side) + hash(i * 3 + (sg > 0 ? 100 : 0)) * side, hy - hh + hash(i * 7 + 1) * hh * 2, 6, 0, 7); ctx.fill(); } }
    ctx.restore();
    ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(hx, hy, hw, hh, 0, 0, 7); ctx.stroke();
    if (rs.wallDone && stepI >= 4 && !out) hornbill(hx + 180, hy - 10 + Math.sin(time * 3) * 4, 1.4, -1, Math.sin(time * 10) * 0.6, {});
    if (!rs.wallDone) {
      vtext(T('👆 點樹洞，糊一層牆', '👆 Tap the hole to add a layer'), 500, 40, { size: 20, color: '#ffd23f' });
      vtext(`${T('糊了', 'Layers')} ${rs.wallN} / ${M.WALL_N}`, 820, 320, { size: 22 });
      vtext(open > 0.3 ? T('洞還太大', 'Hole too big') : open > 0.01 ? T('剩一條縫 ✓', 'Just a slit ✓') : T('全封死了！', 'Sealed shut!'), 820, 360, { size: 18, color: open > 0.3 ? '#ffcf8a' : open > 0.01 ? '#9fe3b4' : '#ff8a7a' });
    } else {
      for (let i = 0; i <= stepI; i++) { const [ico, zh, en] = WALL_STEPS[i]; vtext(`${ico} ${lang ? en : zh}`, 165, 120 + i * 70, { size: 17, color: i === stepI ? '#ffd23f' : '#cfe3f1' }); }
      if (out) { for (let i = 0; i < 2; i++) hornbill(hx + (rs.wallT - 7.8) * 150 * (i ? 1 : 0.8), hy - 40 - (rs.wallT - 7.8) * 60 - i * 40, i ? 0.6 : 1.2, 1, Math.sin(time * 12 + i) * 0.7, {}); }
    }
  }
  // 種子要飛多遠：從上面看的地圖（假想路線）
  const MAP = { x: 150, y: 330, k: 1.1 };
  const mapPt = (m) => { const p = M.routeAt(m); return [MAP.x + p.x * MAP.k, MAP.y - p.y * 1.5]; };
  function dropSeed(m) {
    if (rs.flyM !== null || rs.drops.some((d) => d.m === m)) return;
    ac(); rs.flyM = 0; rs.flyTo = m; gulp(); renderPanel();
  }
  function stepFarm(dt) {
    if (rs.flyM === null) return;
    rs.flyM = Math.min(rs.flyTo, rs.flyM + dt * 70);
    if (Math.floor(rs.flyM / 10) !== Math.floor((rs.flyM - dt * 70) / 10)) chuff(0.04);
    if (rs.flyM >= rs.flyTo) { rs.drops.push({ m: rs.flyTo, d: M.seedDist(rs.flyTo) }); rs.flyM = null; ptoo(); ding(); renderPanel(); }
  }
  function drawFarm() {
    view();
    ctx.fillStyle = '#244d2c'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    for (let i = 0; i < 70; i++) { ctx.fillStyle = i % 3 ? '#2d5e35' : '#336b3c'; ctx.beginPath(); ctx.arc(hash(i) * VIEW.w, hash(i + 300) * VIEW.h, 22 + hash(i + 600) * 26, 0, 7); ctx.fill(); }
    // 路線
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.beginPath();
    for (let m = 0; m <= M.ROUTE_MIN; m += 2) { const [x, y] = mapPt(m); if (m) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
    for (const m of [30, 90]) { const [x, y] = mapPt(m), [x2, y2] = mapPt(m + 3), a = Math.atan2(y2 - y, x2 - x); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); ctx.lineTo(x + Math.cos(a + 2.5) * 12, y + Math.sin(a + 2.5) * 12); ctx.lineTo(x + Math.cos(a - 2.5) * 12, y + Math.sin(a - 2.5) * 12); ctx.fill(); }
    // 母樹
    ctx.fillStyle = '#ef8a2a'; ctx.beginPath(); ctx.arc(MAP.x, MAP.y, 36, 0, 7); ctx.fill(); ctx.fillStyle = '#2a6e45'; ctx.beginPath(); ctx.arc(MAP.x, MAP.y, 26, 0, 7); ctx.fill();
    vtext(T('母樹', 'Parent tree'), MAP.x, MAP.y + 58, { size: 17 });
    for (const [i, d] of rs.drops.entries()) {
      const [x, y] = mapPt(d.m);
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(MAP.x, MAP.y); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#7a3d14'; ctx.beginPath(); ctx.ellipse(x, y, 10, 7, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke();
      vtext(`${d.m}${T(' 分', ' min')} → ${d.d}${T(' 公尺', ' m')}`, x, y + (i % 2 ? 34 : -30), { size: 16, color: '#ffe9a8' });
    }
    if (rs.flyM !== null) { const [x, y] = mapPt(rs.flyM), [x2] = mapPt(rs.flyM + 1); hornbill(x, y, 0.8, x2 >= x ? 1 : -1, Math.sin(time * 14) * 0.6, {}); vtext(`${Math.round(rs.flyM)} ${T('分鐘', 'min')}`, x, y - 50, { size: 16 }); }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(60, 600); ctx.lineTo(60 + 100 * MAP.k, 600); ctx.stroke();
    vtext(T('100 公尺（假想地圖）', '100 m (imaginary map)'), 60 + 55 * MAP.k + 40, 580, { size: 14 });
    vtext(T('犀鳥吃了母樹的果子，飛出去再繞回來（120 分鐘）', 'The hornbill eats at the parent tree, flies out and loops back (120 min)'), 500, 40, { size: 18, color: '#ffd23f' });
  }

  // ---------- 版面 ----------
  function flyTalk() {
    const Lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[Lv.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>含滿 4 顆再回家</b>；肚子裡有種子時，等它快出來再飛到<b>綠色</b>的地方。換你！', 'See? <b>Carry a full load of 4 home</b>; with a seed inside, wait until it is about to pop out and fly over <b>green</b> ground. Your turn!') : L(CLEAR[Lv.id]);
    if (cg.stage === 'fail' && cg.result === 'hungry' && cg.lv < 2) return `${T('<b>媽媽餓壞了！</b>她封在樹洞裡出不來，只能從縫口一直叫：「咕！咕！」', '<b>Mum is starving!</b> Sealed in the hole, she cannot get out and can only call through the slit: “Kok! Kok!”')} ${L(FIX.hungry)}`;
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'hunt' ? T(' 你拿到一張<b>收集卡</b>：危險的村子邊。', ' You got a <b>collector card</b>: danger at the edge.') : ''}`;
    if (cg.demo) return T('看隊長示範：摘滿果子就<b>回家餵</b>，肚子裡的種子快出來時，飛到<b>綠色</b>的地上。', 'Watch the Captain: with a full load, <b>go home and feed</b>; when a seed is about to pop out, fly over <b>green</b> ground.');
    if (s.stun > 0) return T('<b>被石頭打到了！</b>暈頭轉向……快離開紅色的村子邊。', '<b>Hit by a stone!</b> Dizzy… get away from the red village edge.');
    const due = M.dueIn(s);
    if (due < 3) return M.ground(s, s.bird.x) === 'ok' ? T('<b>種子快出來了！</b>下面是綠色，很好，就在這裡吐！', '<b>The seed is coming!</b> Green ground below, great: drop it here!') : T('<b>種子快出來了！</b>下面是紅色，快飛到<b>綠色</b>的森林空地上！', '<b>The seed is coming!</b> Red ground below: fly over <b>green</b> forest ground, quick!');
    if (s.hunger < 30) return T('<b>肚子快空了！</b>快把果子送到樹洞的縫口。', '<b>The tummies are nearly empty!</b> Rush the fruit to the slit in the nest.');
    if (s.carry >= M.CAP) return T('<b>含滿 4 顆了！</b>跟著 🏠 回家，飛到縫口（黃色虛線圈）。', '<b>Full load of 4!</b> Follow the 🏠 home to the slit (yellow dashed circle).');
    if (Lv.zones.some((z) => z.kind === 'hunt' && M.zoneOn(z, s.t) && s.bird.x > z.x0 - 40 && s.bird.x < z.x1 + 40)) return T('<b>小心！</b>這裡有獵人，石頭飛來就閃開！', '<b>Careful!</b> Hunters here: dodge the stones!');
    if (s.belly.length) return T('肚子裡有 🌰 大種子，看頭上的<b>倒數</b>：它會在你<b>那時候飛到的地方</b>掉下去。', 'There is a 🌰 big seed inside you. Watch the <b>countdown</b> above your head: it falls <b>wherever you are at that moment</b>.');
    if (s.fed >= Lv.goal && s.planted < Lv.plant) return T('一家吃飽了，可是<b>樹還不夠</b>！去吃<b>橘色</b>的大種子果子，再把種子吐在綠色的地上。', 'The family is fed, but there are <b>not enough trees</b>! Eat the <b>orange</b> big-seeded fruit and drop the seeds on green ground.');
    if (s.carry > 0) return T('含著果子了！再摘幾顆，或直接回家餵。', 'Fruit in your throat! Pick a few more or go home to feed.');
    return T('<b>點樹冠</b>飛過去摘果子；按住拖著走也可以。', '<b>Tap a tree crown</b> to fly there and pick fruit; you can also hold and drag.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'casque') {
      if (rs.casQ === 1) return T('<b>答對了！</b>大犀鳥尾巴上方有<b>尾脂腺</b>，分泌黃色的油，牠理毛時把油抹到盔突、嘴和羽毛上，像在<b>化妝</b>。盔突裡面大多是空的，敲起來「咚咚」響！', '<b>Right!</b> Near its tail a great hornbill has a <b>preen gland</b> that makes yellow oil, and it spreads the oil on its casque, bill and feathers while preening, like putting on <b>make-up</b>. The casque is mostly hollow, so it sounds “tok tok” when knocked!');
      if (rs.casQ === 0) return T('再想想：你剛剛是從<b>哪裡</b>拖油過去的？', 'Think again: <b>where</b> did you just drag the oil from?');
      if (paintedN() >= 3) return T('變漂亮了！猜猜看：真的大犀鳥，盔突的黃色是哪裡來的？（也可以<b>點盔突</b>敲敲看）', 'Looking good! Guess: on a real great hornbill, where does the casque’s yellow come from? (You can also <b>tap the casque</b> to knock on it.)');
      return T('大犀鳥頭上頂著一個大大的<b>盔突</b>。現在它是白白的……從<b>尾巴上方的油腺</b>拖油出來，幫牠抹上黃色！', 'A great hornbill wears a big <b>casque</b> on its head. Right now it is pale… drag oil from <b>the gland near its tail</b> and make it yellow!');
    }
    if (st === 'wing') {
      if (rs.wingQ === 1) return T('<b>答對了！</b>大犀鳥翅膀下面<b>沒有覆羽</b>遮住飛羽的根部，空氣從縫穿過，每拍一下就「呼！呼！」，像<b>蒸汽火車</b>開動，遠遠就聽得到。', '<b>Right!</b> A great hornbill has <b>no coverts</b> under the wing to hide the bases of its flight feathers, so air rushes through the gaps and every beat goes “whoosh!”, like a <b>steam train</b> pulling out, heard from far away.');
      if (rs.wingQ !== null) return T('再聽一次：兩邊翅膀拍得一樣快，差在<b>羽毛根部</b>有沒有被蓋住。', 'Listen again: both wings flap the same, but the <b>feather bases</b> are covered on one and not the other.');
      if (rs.flaps >= 4) return T('聽到了嗎？右邊的大犀鳥吵多了！為什麼？', 'Did you hear that? The hornbill on the right is much louder! Why?');
      return T('大犀鳥飛過頭頂時，會發出像<b>蒸汽火車</b>的「呼！呼！」聲。<b>按住</b>拍翅膀，比一比兩邊！', 'When a great hornbill flies overhead it goes “whoosh! whoosh!” like a <b>steam train</b>. <b>Hold</b> to flap, and compare the two wings!');
    }
    if (st === 'wall') {
      if (rs.wallQ === 1) return T('<b>答對了！</b>研究者在野外看了 183 小時，發現大犀鳥<b>不用泥巴</b>，牆主要是糞便混著食物殘渣。媽媽和寶寶在牆後面好幾個月，<b>只靠爸爸</b>；爸爸一出事，全家都有危險。', '<b>Right!</b> Researchers watched wild nests for 183 hours and found great hornbills <b>do not use mud</b>: the wall is mainly droppings mixed with food remains. Mum and chick stay behind it for months, <b>depending only on dad</b>; if anything happens to him, the whole family is in danger.');
      if (rs.wallQ === 0) return T('很多書這樣寫，可是研究者真的去看，看到的不是泥巴喔！牠們用的是自己身上「出來」的東西……', 'Many books say so, but when researchers actually watched, it was not mud! They use something that comes out of their own bodies…');
      if (rs.wallDone && rs.wallT > 8) return T('寶寶飛出去了！問題來了：大犀鳥的牆是用什麼糊的？', 'The chick is out! Question: what do great hornbills build the wall with?');
      if (rs.wallDone) return T('<b>剛剛好！</b>留一條縫：蛇和猴子進不來，爸爸的嘴伸得進來。看看牆後面發生什麼事……', '<b>Just right!</b> A slit: snakes and monkeys cannot get in, but dad’s bill can. Watch what happens behind the wall…');
      if (rs.wallMsg === 'closed') return T('<b>全封死了！</b>爸爸的嘴伸不進來，媽媽會餓壞。挖開一點點！', '<b>Sealed shut!</b> Dad’s bill cannot get in and mum will starve. Dig a little opening!');
      if (rs.wallMsg === 'open') return T('<b>洞還太大！</b>蛇和猴子會伸進來偷蛋。再糊幾層。', '<b>The hole is too big!</b> Snakes and monkeys could reach in for the eggs. Add more layers.');
      return T('犀鳥媽媽要躲進樹洞，把洞口<b>糊起來</b>，只留<b>一條縫</b>。點樹洞一層一層糊，覺得剛好就按「封好了」！', 'The hornbill mum hides in a tree hole and <b>walls up</b> the entrance, leaving <b>just a slit</b>. Tap the hole to add layers, and press “Done” when it looks right!');
    }
    if (rs.farmQ === 1) return T('<b>沒錯！</b>種子落在哪裡，看的是吐出來<b>那時候</b>犀鳥飛到哪裡。犀鳥會飛回來，所以在肚子裡最久的那顆反而離母樹比較近。真的大犀鳥，繁殖期大多把種子帶到幾百公尺外，最遠大約 2.5 公里。', '<b>Exactly!</b> Where a seed lands depends on where the hornbill is <b>at the moment</b> it comes out. The bird loops back, so the seed kept longest actually lands closer to the parent. Real great hornbills in the breeding season mostly carry seeds a few hundred metres, up to about 2.5 km.');
    if (rs.farmQ === 0) return T('看看地圖上的數字：110 分鐘那顆，真的最遠嗎？', 'Look at the numbers on the map: is the 110-minute seed really the farthest?');
    if (rs.drops.length >= 3) return T('三顆都落地了！比一比距離。', 'All three seeds have landed! Compare the distances.');
    return T('犀鳥吞下母樹的果子，種子在肚子裡待一段時間才出來。選<b>種子在肚子裡待多久</b>，看它落在離母樹多遠！三個都試試。', 'The hornbill swallows fruit at the parent tree, and the seed stays inside for a while. Choose <b>how long the seed stays inside</b> and see how far from the parent it lands! Try all three.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('犀鳥收集卡', 'Hornbill cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'fly' ? cg.stage === 'fly' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function goalHtml() {
    const s = cg.s, Lv = lvNow();
    return `<div class="goal-row"><div><span>${T('餵了', 'Fed')}</span><b id="g-fed">${s.fed}/${Lv.goal}</b></div><div><span>${T('種出新樹', 'New trees')}</span><b id="g-pl">${Lv.plant ? `${s.planted}/${Lv.plant}` : '—'}</b></div><div><span>${T('含著', 'Carrying')}</span><b id="g-carry">${s.carry}/${M.CAP}</b></div></div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'fly') {
      const top = unlockedLevel(), st = cg.stage, Lv = lvNow();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦅 ${T('出發送餐！', 'Off to deliver!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'fly' ? `${goalHtml()}
          <p class="fly-note">${T('<b>點畫面</b>就飛過去（按住可以拖著走）。飛進樹冠會自動摘果子，飛到縫口會自動餵。<span class="kb">鍵盤：方向鍵或 WASD</span>', '<b>Tap the screen</b> to fly there (hold to drag). Flying into a crown picks fruit, and flying to the slit feeds automatically. <span class="kb">Keyboard: arrow keys or WASD</span>')}</p>
          ${Lv.plant ? `<p class="legend"><span><i class="g"></i>${T('會長成樹', 'Grows a tree')}</span><span><i class="r"></i>${T('樹下太擠／稻田／河／村子', 'Crowded / field / river / village')}</span></p>` : ''}` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : cg.lv === 4 ? T('寶寶離巢了！', 'The chick fledged!') : T('一家吃飽了！', 'Family fed!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ ${M.PAR[cg.lv]} 秒內（你用了 ${cg.s.t.toFixed(0)} 秒）　★ 肚子一直不低於 30（最低 ${Math.round(cg.s.minHunger)}）`, `★ Clear　★ Within ${M.PAR[cg.lv]} s (you took ${cg.s.t.toFixed(0)} s)　★ Tummies never below 30 (lowest ${Math.round(cg.s.minHunger)})`)}${cg.s.planted ? T(`　🌱 種出 ${cg.s.planted} 棵樹`, `　🌱 ${cg.s.planted} new trees`) : ''}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：犀鳥研究站 →', 'Next: the hornbill lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startFly());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      flyKey = ''; updateFly();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'casque') {
        body = `<div class="chips">${['casque', 'bill', 'wing'].map((k) => `<span class="${rs.painted[k] ? 'on' : ''}">${{ casque: T('盔突', 'Casque'), bill: T('嘴', 'Bill'), wing: T('翅膀', 'Wing') }[k]}</span>`).join('')}</div>
          <div class="two-btn"><button class="ghost wide" id="autopaint" type="button" ${paintedN() >= 3 ? 'disabled' : ''}>🖌️ ${T('幫我抹一處', 'Paint one for me')}</button><button class="ghost wide" id="knock" type="button">🔔 ${T('敲敲盔突', 'Knock the casque')}</button></div>
          ${paintedN() >= 3 ? `<fieldset class="quiz"><legend><i>?</i>${T('真的大犀鳥，盔突的黃色是哪裡來的？', 'On a real great hornbill, where does the casque’s yellow come from?')}</legend>
            ${[T('🦴 天生就是黃色的骨頭', '🦴 It is born as yellow bone'), T('🧴 尾巴上方尾脂腺的油，自己抹上去', '🧴 Oil from the preen gland near the tail, spread on by the bird')].map((t, i) => `<button type="button" data-q="casQ" data-i="${i}" class="${rs.casQ === i ? (i === 1 ? 'right' : 'wrong') : ''}" ${rs.casQ === 1 ? 'disabled' : ''}>${t}</button>`).join('')}</fieldset>` : ''}`;
      } else if (st === 'wing') {
        body = `<button class="cta small hold" id="flap" type="button">🪽 ${T('按住拍翅膀', 'Hold to flap')}</button>
          ${rs.flaps >= 4 ? `<fieldset class="quiz"><legend><i>?</i>${T('大犀鳥飛起來為什麼這麼吵？', 'Why is a flying great hornbill so loud?')}</legend>
            ${[T('📣 牠一邊飛一邊大叫', '📣 It shouts while flying'), T('🌬️ 翅膀下沒有覆羽，空氣從羽毛根部的縫穿過', '🌬️ No coverts under the wing: air rushes through gaps at the feather bases'), T('🌳 翅膀一直打到樹枝', '🌳 Its wings keep hitting branches')].map((t, i) => `<button type="button" data-q="wingQ" data-i="${i}" class="${rs.wingQ === i ? (i === 1 ? 'right' : 'wrong') : ''}" ${rs.wingQ === 1 ? 'disabled' : ''}>${t}</button>`).join('')}</fieldset>` : ''}`;
      } else if (st === 'wall') {
        body = !rs.wallDone ? `<div class="two-btn"><button class="ghost wide" id="addwall" type="button" ${rs.wallN >= M.WALL_N ? 'disabled' : ''}>🧱 ${T('糊一層', 'Add a layer')}</button>${rs.wallN >= M.WALL_N ? `<button class="ghost wide" id="dig" type="button">⛏️ ${T('挖開一點', 'Dig a little')}</button>` : `<button class="cta small" id="walldone" type="button">✔ ${T('封好了', 'Done')}</button>`}</div>`
          : rs.wallT > 8 ? `<fieldset class="quiz"><legend><i>?</i>${T('野生大犀鳥的牆，主要是用什麼糊的？', 'What is a wild great hornbill’s wall mainly made of?')}</legend>
            ${[T('🟤 河邊挖來的泥巴', '🟤 Mud from the riverbank'), T('💩 自己的糞便，混一些果子渣', '💩 Their own droppings, mixed with bits of fruit')].map((t, i) => `<button type="button" data-q="wallQ" data-i="${i}" class="${rs.wallQ === i ? (i === 1 ? 'right' : 'wrong') : ''}" ${rs.wallQ === 1 ? 'disabled' : ''}>${t}</button>`).join('')}</fieldset>` : `<p class="fly-note">${T('牆後面的幾個月……', 'Months behind the wall…')}</p>`;
      } else {
        body = `<div class="three-btn" role="group" aria-label="${T('種子在肚子裡多久', 'How long the seed stays inside')}">${M.DELAYS.map((m) => `<button type="button" data-m="${m}" class="${rs.drops.some((d) => d.m === m) ? 'done' : ''}" ${rs.flyM !== null || rs.drops.some((d) => d.m === m) ? 'disabled' : ''}>🌰 ${m}<br>${T('分鐘', 'min')}</button>`).join('')}</div>
          ${rs.drops.length >= 3 ? `<fieldset class="quiz"><legend><i>?</i>${T('種子在肚子裡待越久，就一定落得越遠嗎？', 'Does a seed that stays inside longer always land farther away?')}</legend>
            ${[T('✅ 一定，時間越久越遠', '✅ Yes, longer always means farther'), T('🔄 不一定，要看那時候鳥飛到哪裡', '🔄 Not always: it depends on where the bird is then')].map((t, i) => `<button type="button" data-q="farmQ" data-i="${i}" class="${rs.farmQ === i ? (i === 1 ? 'right' : 'wrong') : ''}" ${rs.farmQ === 1 ? 'disabled' : ''}>${t}</button>`).join('')}</fieldset>` : ''}`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('casque') ? 'done' : ''}">${T('幫盔突、嘴和翅膀化妝', 'Put make-up on the casque, bill and wing')}</li>
          <li class="${done('wing') ? 'done' : ''}">${T('聽出翅膀為什麼像蒸汽火車', 'Find out why the wings sound like a steam train')}</li>
          <li class="${done('wall') ? 'done' : ''}">${T('幫媽媽糊牆、留一條縫', 'Wall up the nest for mum, leaving a slit')}</li>
          <li class="${done('farmer') ? 'done' : ''}">${T('找出種子落在哪裡', 'Find out where the seeds land')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>犀鳥博士</b>。<a href="${C.podcast.url}">聽 EP.224</a> 聽更多大犀鳥的故事。`, `All four stations done! You are a <b>hornbill doctor</b>. <a href="${C.podcast.url}">Listen to EP.224</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-q]').forEach((b) => {
        b.onclick = () => {
          const q = b.dataset.q, i = +b.dataset.i, right = 1;
          if (answer(q, i, right)) setTimeout(() => labCard({ casQ: 'casque', wingQ: 'wing', wallQ: 'wall', farmQ: 'farmer' }[q]), 350);
        };
      });
      panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => dropSeed(+b.dataset.m); });
      $('#autopaint')?.addEventListener('click', () => { ac(); const k = ['casque', 'bill', 'wing'].find((p) => !rs.painted[p]); if (k) paintAt(...PARTS[k]); });
      $('#knock')?.addEventListener('click', () => { ac(); knock(); rs.knockT = 1; floatText(T('咚咚！空空的', 'Tok tok! Hollow'), cw / 2, ch * 0.25); });
      bindHold($('#flap'), (on) => { ac(); rs.flapping = on; });
      $('#addwall')?.addEventListener('click', () => { ac(); addWall(); });
      $('#dig')?.addEventListener('click', wallDig);
      $('#walldone')?.addEventListener('click', wallCheck);
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let flyKey = '', labKey = '';
  function updateFly() {
    if (tab !== 'fly' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow();
    const set = (id, v) => { const el = $('#' + id); if (el && el.textContent !== v) el.textContent = v; };
    set('g-fed', `${s.fed}/${Lv.goal}`); set('g-pl', Lv.plant ? `${s.planted}/${Lv.plant}` : '—'); set('g-carry', `${s.carry}/${M.CAP}`);
    const talk = flyTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === flyKey) return; flyKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：犀鳥爸爸含著 ${s.carry} 顆果子，餵了 ${s.fed}／${Lv.goal}，種出 ${s.planted} 棵樹，肚子 ${Math.round(s.hunger)}。`, `${L(LEVEL_TEXT[Lv.id].name)}: the hornbill dad carries ${s.carry} fruit, has fed ${s.fed}/${Lv.goal}, grown ${s.planted} trees; tummies at ${Math.round(s.hunger)}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}|${rs.wallDone && rs.wallT > 8}`;
    if (key === labKey) return;
    const needPanel = labKey && labKey.endsWith('false') && key.endsWith('true');
    labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`犀鳥研究站：${L(ST_TEXT[rs.st].name)}`, `Hornbill lab: ${L(ST_TEXT[rs.st].name)}`));
    if (needPanel) renderPanel();
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'fly') resetFly();
    tab = next; $('#float').replaceChildren(); parts.length = 0; rs.flapping = false; rs.oil = null;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('雨林中的重裝轟炸機', 'The rainforest’s heavy bomber')}</p>
          <h1>${T('大犀鳥爸爸的<em>雨林快遞</em>', 'The great hornbill dad’s <em>rainforest delivery</em>')}</h1>
          <p class="sub">${T('媽媽和寶寶封在樹洞裡，全家都靠爸爸從一條細縫送餐！當犀鳥爸爸，摘無花果餵飽一家，再把吞下的大種子帶到遠方種成新樹。', 'Mum and chick are sealed in a tree hole, and the family depends on dad delivering food through a narrow slit! Be the hornbill dad: pick figs to keep everyone fed, and carry swallowed big seeds far away to grow new trees.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="fly" aria-selected="${tab === 'fly'}"><span class="n">1</span><span class="t">🦅 ${T('雨林快遞', 'Rainforest delivery')}<small>${T('送餐、種樹、躲獵人', 'Feed, plant, dodge hunters')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('犀鳥研究站', 'Hornbill lab')}<small>${T('盔突、翅膀、封洞、種子', 'Casque, wings, nest, seeds')}</small></span></button>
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
          <h2>${T('大犀鳥的三個祕密', 'Three secrets of the great hornbill')}</h2>
          <div class="steps">
            <article><div class="ico">💛</div><h3>${T('會化妝的頭盔', 'A helmet with make-up')}</h3><p>${T('嘴上面的<b>盔突</b>是空心、很輕的構造，作用還在研究（可能吸引伴侶、打鬥或讓叫聲更響）。黃色主要是<b>尾脂腺的油</b>，牠理毛時自己抹上去。飛起來「呼！呼！」像<b>蒸汽火車</b>，因為翅膀下面沒有覆羽遮住羽毛根部。', 'The <b>casque</b> on top of the bill is hollow and light, and scientists are still studying its purpose (maybe attracting mates, fighting or louder calls). Its yellow is mainly <b>preen-gland oil</b> the bird spreads on itself. Its flight goes “whoosh!” like a <b>steam train</b> because no coverts hide the bases of the flight feathers.')}</p></article>
            <article><div class="ico">🧱</div><h3>${T('封在樹洞裡的一家', 'A family walled in')}</h3><p>${T('媽媽躲進大樹的洞，用<b>糞便和果子渣</b>把洞口糊起來，只留一條縫。她在裡面換羽、下蛋、孵蛋、照顧寶寶好幾個月，食物<b>全靠爸爸</b>從縫口送進去。爸爸一出事，全家都有危險。', 'Mum climbs into a hole in a big tree and walls up the entrance with <b>droppings and fruit scraps</b>, leaving only a slit. Inside she moults, lays, incubates and raises the chick for months, and <b>all the food comes from dad</b> through the slit. If anything happens to him, the whole family is in danger.')}</p></article>
            <article><div class="ico">🌳</div><h3>${T('雨林農夫', 'Rainforest farmer')}</h3><p>${T('大犀鳥吃很多<b>無花果</b>，也吞得下很大的種子。種子在肚子裡待一會兒才出來，落在離母樹很遠的地方，比較有機會長成新樹。研究發現，大犀鳥常把種子帶到幾百公尺外，有時好幾公里。', 'Great hornbills eat lots of <b>figs</b> and can swallow very big seeds. The seeds stay inside for a while and come out far from the parent tree, where they have a better chance of growing. Research found great hornbills often carry seeds a few hundred metres, sometimes several kilometres.')}</p></article>
          </div>
          <p class="more">${T('在印度阿魯納恰爾邦，Nature Conservation Foundation 和村民一起做「<b>犀鳥巢領養計畫</b>」：城市裡的人出錢領養一個巢，村民當巢守護者，每年 3 月到 8 月守著犀鳥巢。看到野生犀鳥要保持距離，不要靠近或打擾鳥巢。', 'In Arunachal Pradesh, India, the Nature Conservation Foundation and villagers run the <b>Hornbill Nest Adoption Program</b>: people in cities pay to adopt a nest, and villagers work as nest protectors, guarding hornbill nests every year from March to August. If you see wild hornbills, keep your distance and never approach or disturb a nest.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：頂著黃色頭盔、會自己化妝的大犀鳥，飛起來像蒸汽火車；媽媽把自己封在樹洞裡，把命交給爸爸；還有傳播種子的雨林農夫和守護犀鳥巢的村民。', 'This experiment game goes with this episode of Science Good Listen: the great hornbill with its yellow helmet and its own make-up, flying like a steam train; a mum who seals herself in a tree hole and trusts her life to dad; and the rainforest farmer that spreads seeds, plus the villagers who guard hornbill nests.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的雨林島聽故事', 'Listen on Rainforest Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); flyKey = ''; labKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const pt = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.onpointerdown = (e) => {
      ac();
      const [px, py] = pt(e);
      if (tab === 'fly') {
        if (cg.stage === 'ready') { startFly(); return; }
        if (cg.stage === 'fly' && !cg.demo && !cg.auto) { cg.down = true; cg.target = toWorld(px, py); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      const [x, y] = toView(px, py);
      if (rs.st === 'casque') {
        if (paintedN() < 3 && Math.hypot(x - GLAND[0], y - GLAND[1]) < 90) { rs.oil = [x, y]; tone('sine', 500, 700, 0.12, 0.06); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        else if (Math.hypot(x - PARTS.casque[0], y - PARTS.casque[1]) < 90) { knock(); rs.knockT = 1; floatText(T('咚咚！空空的', 'Tok tok! Hollow'), cw / 2, ch * 0.25); }
      } else if (rs.st === 'wing') { rs.flapping = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (rs.st === 'wall') { if (!rs.wallDone && Math.hypot((x - 500) / 1.2, (y - 320) / 1.8) < 110) addWall(); }
      else if (rs.st === 'farmer') { const next = M.DELAYS.find((m) => !rs.drops.some((d) => d.m === m)); if (next !== undefined) dropSeed(next); }
    };
    canvas.onpointermove = (e) => {
      const [px, py] = pt(e);
      if (tab === 'fly' && cg.down && cg.stage === 'fly') cg.target = toWorld(px, py);
      else if (tab === 'lab' && rs.oil) { const [x, y] = toView(px, py); rs.oil = [x, y]; paintAt(x, y); }
    };
    canvas.onpointerup = canvas.onpointercancel = (e) => {
      cg.down = false;
      if (rs.oil) { const [x, y] = toView(...pt(e)); paintAt(x, y); rs.oil = null; }
      if (tab === 'lab' && rs.st === 'wing') rs.flapping = false;
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const KEYS = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .three-btn')) return;
    if (tab === 'fly') {
      if (cg.stage === 'fly' && !cg.demo && !cg.auto && KEYS[e.key]) { cg.keys[KEYS[e.key]] = 1; e.preventDefault(); }
      else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startFly(); e.preventDefault(); }
    } else if (rs.st === 'wall' && onBody && e.key === ' ') { addWall(); e.preventDefault(); }
    else if (rs.st === 'wing' && onBody && e.key === ' ' && !e.repeat) { ac(); rs.flapping = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (KEYS[e.key]) cg.keys[KEYS[e.key]] = 0;
    if (e.key === ' ' && tab === 'lab' && rs.st === 'wing') rs.flapping = false;
  });
  window.addEventListener('blur', () => { cg.keys = { l: 0, r: 0, u: 0, d: 0 }; cg.down = false; rs.flapping = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'fly') { stepFly(dt); drawFly(); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = { casque: '#122a1f', wing: '#132232', wall: '#16301f', farmer: '#244d2c' }[rs.st]; ctx.fillRect(0, 0, cw, ch);
      stepFarm(dt);
      if (rs.st === 'casque') drawCasque(dt); else if (rs.st === 'wing') drawWing(dt); else if (rs.st === 'wall') drawWall(dt); else drawFarm();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetFly(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__seedride = { cg, rs, M, startFly, retry, demo, selectLevel, setTab, setStation, addWall, wallCheck, dropSeed, paintAt, toScreen(x, y) { const r = canvas.getBoundingClientRect(); return [r.left + sxw(x), r.top + syw(y)]; }, viewPt(x, y) { const r = canvas.getBoundingClientRect(); return [r.left + vx + x * vs, r.top + vy + y * vs]; }, play(i) { if (cg.stage === 'fly') resetFly(); if (tab !== 'fly') setTab('fly'); if (i !== undefined) cg.lv = i; resetFly(); startFly('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
