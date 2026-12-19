'use strict';
// 企鵝的南極冬天——當帝王企鵝爸爸，腳上孵著蛋，在暴風雪裡抱團取暖：外圈迎風會冷、中間會太熱，要輪流換位置（南極的冬天）。
// 也要調好腳裡的兩條血管（逆流熱交換）、風會轉向、蛋不能掉、媽媽潛水用氣泡衝刺甩掉豹斑海豹、2013 年抱團的「波浪」。
// 再到企鵝研究站：阿德利企鵝偷石頭、頰帶企鵝一天打一萬次瞌睡、史前巨企鵝比身高。規則和數字來自 pengheat-model.js。
(() => {
  const C = window.CONFIG, M = window.PengheatModel;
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
    turns: { ico: '🐧', name: ['輪流站外圈', 'Take turns outside'], short: ['輪流', 'Turns'] },
    feet: { ico: '🦶', name: ['冰上的腳', 'Feet on the ice'], short: ['腳', 'Feet'] },
    storm: { ico: '🌪️', name: ['暴風轉向', 'The wind turns'], short: ['轉向', 'Wind'] },
    swim: { ico: '🫧', name: ['媽媽回來了：氣泡衝刺', 'Mum is back: bubble boost'], short: ['氣泡', 'Bubbles'] },
    wave: { ico: '🌊', name: ['2013 研究：抱團的波浪', '2013 study: huddle waves'], short: ['波浪', 'Waves'] },
  };
  const READY = {
    turns: ['南極的冬天，暴風雪來了！你們是<b>帝王企鵝爸爸</b>，腳上都孵著一顆蛋。大家擠成一團取暖：<b>迎風的外圈</b>會越來越冷（變藍），<b>中間</b>暖呼呼。<b>點外圈冷冰冰的企鵝</b>，牠會走到<b>背風</b>的那一邊。撐到暴風雪過去！', 'Winter in Antarctica, and a blizzard is coming! You are <b>emperor penguin dads</b>, each with an egg on your feet. Everyone squeezes into a huddle: the <b>outside facing the wind</b> gets colder and colder (turning blue), while the <b>middle</b> stays cosy. <b>Tap a cold penguin on the outside</b> and it walks round to the <b>sheltered</b> side. Hold on until the blizzard is over!'],
    feet: ['冰面冷得不得了！熱會從<b>腳</b>流到冰裡。企鵝的腳裡有兩條血管：<b>動脈</b>把暖暖的血送下去、<b>靜脈</b>把冷冷的血送回來。點右下角的<b>🦶 腳</b>，把兩條血管<b>靠近</b>，再試試<b>流的方向</b>，讓熱被帶回身體！', 'The ice is freezing! Heat flows out through your <b>feet</b> into the ice. A penguin leg has two blood vessels: an <b>artery</b> sends warm blood down and a <b>vein</b> brings cold blood back up. Tap the <b>🦶 foot</b> at the bottom right, move the vessels <b>closer together</b> and try the <b>flow direction</b>, so the heat goes back into the body!'],
    storm: ['暴風會<b>轉向</b>！看上面的<b>風向箭頭</b>：風從哪裡來，哪裡就是新的外圈。還有：企鵝走路時蛋放在腳上，<b>一次最多兩隻一起走</b>，第三隻會撞在一起、<b>蛋滾出去</b>！蛋掉了要<b>趕快點蛋</b>撿回來。', 'The wind will <b>turn</b>! Watch the <b>wind arrow</b> at the top: wherever the wind comes from is the new outside edge. Also, penguins walk with the egg on their feet, so <b>only two may walk at once</b>; a third one bumps into them and <b>the egg rolls off</b>! If an egg falls, <b>tap it quickly</b> to save it.'],
    swim: ['春天了，<b>企鵝媽媽</b>從海裡回來換班！先去海裡抓 <b>5 條魚</b>。<b>按住</b>畫面（或「⬆」）往上游，放開就往下潛。羽毛裡藏著空氣：<b>往上游的時候</b>按「🫧 氣泡衝刺」，放出一層小氣泡，一下子衝很快，可以甩掉<b>豹斑海豹</b>，最後<b>衝出水面跳上冰</b>！', 'Spring is here and <b>Mum</b> is coming back from the sea to take over! First catch <b>5 fish</b>. <b>Hold</b> the screen (or “⬆”) to swim up and let go to dive. Air is trapped in your feathers: <b>while swimming upwards</b>, press “🫧 Bubble boost” to release a layer of tiny bubbles and shoot forward, escape the <b>leopard seal</b> and finally <b>burst out of the water onto the ice</b>!'],
    wave: ['真實研究！2013 年科學家用縮時相機拍南極<b>阿特卡灣</b>的帝王企鵝，發現抱團裡會有一波一波的<b>小碎步</b>，像波浪一樣傳過去。這次抱團很大，<b>中間太熱</b>的企鵝會自己擠出去，留下一個<b>洞</b>，冷風會灌進來！看到洞就按「🌊 一起踏小碎步」（或點洞），大家一起往前挪，把洞補起來。', 'A real study! In 2013, scientists filmed emperor penguins at <b>Atka Bay</b> in Antarctica with time-lapse cameras and found that little <b>shuffling steps</b> ripple through a huddle like waves. This huddle is big, and penguins that get <b>too hot in the middle</b> push their way out, leaving a <b>hole</b> that lets cold wind in! When you see a hole, press “🌊 Shuffle together” (or tap the hole) so everyone steps forward and closes it.'],
  };
  const FAIL = {
    cold: ['<b>太冷了！</b>有一隻企鵝爸爸冷到受不了，差點要丟下蛋。迎風的外圈一直沒換人，散熱散得太快。', '<b>Too cold!</b> One penguin dad got so cold he nearly had to leave his egg. Nobody swapped places on the windy outside, so he lost heat too fast.'],
    egg: ['<b>蛋掉在冰上太久了！</b>帝王企鵝的蛋掉到冰上，很快就會凍壞。', '<b>The egg stayed on the ice too long!</b> An emperor penguin egg that falls onto the ice freezes very quickly.'],
    seal: ['<b>豹斑海豹追上來了！</b>媽媽急忙轉彎逃走，嚇了一大跳，沒帶到魚。', '<b>The leopard seal caught up!</b> Mum dodged away just in time, but got such a fright that she lost her fish.'],
    hungry: ['<b>魚還不夠！</b>媽媽跳上冰了，可是寶寶要吃的魚還不到 5 條。', '<b>Not enough fish!</b> Mum made it onto the ice, but she has fewer than 5 fish for the chick.'],
    late: ['<b>太晚了！</b>寶寶和爸爸等好久了，爸爸已經好幾個月沒吃東西。', '<b>Too late!</b> The chick and Dad have waited so long, and Dad has not eaten for months.'],
  };
  const REC = {
    turns: { ico: '🐧', name: ['輪流站外圈', 'Taking turns'], text: ['帝王企鵝爸爸在南極的冬天孵蛋，一站就是兩個多月、好幾個月不吃東西。<b>抱團</b>的時候，迎風那一邊的企鵝會沿著旁邊<b>走到背風那一邊</b>，整團慢慢往下風移動。換位置不會變出熱：熱都是每隻企鵝自己的身體做出來的，<b>輪流</b>是讓大家<b>平均分擔</b>外面的冷。', 'Emperor penguin dads incubate their eggs through the Antarctic winter, standing for over two months and going months without food. In a <b>huddle</b>, birds on the windy side shuffle along the edge to the <b>sheltered side</b>, so the whole group slowly drifts downwind. Changing places does not create heat: every bit of it comes from the penguins’ own bodies. <b>Taking turns</b> just <b>shares out</b> the cold more fairly.'], how: ['過第 1 關', 'Clear level 1'], date: ['抱團', 'Huddle'] },
    feet: { ico: '🦶', name: ['腳的逆流熱交換', 'Countercurrent feet'], text: ['企鵝腳裡往下的<b>動脈</b>和往上的<b>靜脈</b>緊緊貼在一起、<b>反方向流</b>：暖血往下時，熱一路傳給旁邊回來的冷血，被<b>帶回身體</b>。所以流到腳的血已經很冷，腳只比冰溫暖一點點，流到冰裡的熱就很少。<b>同方向流</b>最多只能交換一半；而且血管不會製造熱，只是把熱帶回去。', 'In a penguin’s leg, the <b>artery</b> going down and the <b>vein</b> coming up lie side by side and <b>flow in opposite directions</b>. As warm blood goes down, it passes its heat all the way along to the cold blood coming back, which <b>carries it back into the body</b>. So the blood that reaches the feet is already cold, the feet stay only a little warmer than the ice, and little heat is lost. <b>Flowing the same way</b> can swap at most half; and the vessels make no heat, they only carry it back.'], how: ['過第 2 關', 'Clear level 2'], date: ['逆流', 'Counterflow'] },
    storm: { ico: '🥚', name: ['腳上的蛋', 'The egg on Dad’s feet'], text: ['帝王企鵝媽媽生完蛋，就把蛋交給爸爸，然後去海裡吃東西。爸爸把蛋放在<b>腳背上</b>，蓋上肚子下面一塊暖暖的皮（孵卵囊），走路也帶著蛋小碎步前進。蛋要是<b>掉到冰上</b>，很快就會凍壞。南極冬天的暴風雪風很強、還會<b>轉向</b>。', 'After laying, the emperor penguin mum hands the egg to Dad and heads out to sea to feed. Dad keeps the egg on <b>top of his feet</b>, covered by a warm fold of belly skin (the brood pouch), and shuffles along carrying it. If the egg <b>falls onto the ice</b>, it soon freezes. Antarctic winter blizzards are fierce, and the wind can <b>change direction</b>.'], how: ['過第 3 關', 'Clear level 3'], date: ['孵蛋', 'Egg'] },
    bubble: { ico: '🫧', name: ['氣泡衝刺', 'Bubble boost'], text: ['帝王企鵝潛下去前，<b>羽毛裡藏著空氣</b>；往上游的時候，空氣變成一層<b>細細的小氣泡</b>從羽毛放出來。2011 年科學家看了好幾個小時的影片，提出：這層氣泡像潤滑油，可能讓水的<b>阻力變小</b>，企鵝衝得更快，還能<b>跳上冰</b>、躲開等在冰邊的<b>豹斑海豹</b>（這還是一個假說）。', 'Before diving, emperor penguins <b>trap air in their feathers</b>. While swimming upwards, the air streams out as a layer of <b>tiny bubbles</b>. After studying hours of film, scientists suggested in 2011 that this bubble layer works like a lubricant, probably <b>cutting drag</b> so the penguins shoot faster, <b>leap onto the ice</b> and escape the <b>leopard seals</b> waiting at the edge (this is still a hypothesis).'], how: ['過第 4 關', 'Clear level 4'], date: ['2011', '2011'] },
    wave: { ico: '🌊', name: ['抱團的波浪', 'Huddle waves'], text: ['2013 年，德國的科學家（Gerum 等人）分析南極<b>阿特卡灣</b>抱團的縮時影片，發現只要抱團裡<b>任何一隻</b>往前踏一小步（大約兩公分），旁邊的就跟著挪，像<b>波浪</b>一樣傳過整團，就像塞車時車子一台接一台往前挪。這樣抱團可以擠得很緊、又能慢慢移動，不會卡住。', 'In 2013, scientists in Germany (Gerum and colleagues) analysed time-lapse films of huddles at <b>Atka Bay</b>, Antarctica. They found that when <b>any one penguin</b> takes a small step forward (about two centimetres), its neighbours follow, and the movement travels through the huddle like a <b>wave</b>, just like cars inching forward one after another in a traffic jam. This lets the huddle stay tightly packed yet keep moving without jamming.'], how: ['過第 5 關', 'Clear level 5'], date: ['2013', '2013'] },
    oops: { ico: '🆘', name: ['擠在一起的危機', 'Danger in a crowd'], text: ['南極的冬天氣溫可以到零下四、五十度，風一吹更冷。企鵝擠在一起很溫暖，但<b>擠得很密</b>也有危險：2023 年起，<b>H5N1 禽流感</b>傳到了南極附近的島，科學家很擔心它在密密麻麻的企鵝群裡傳開。研究人員去企鵝群時都要消毒、保持距離。', 'Antarctic winters can reach minus forty or fifty degrees Celsius, and the wind makes it feel even colder. Squeezing together keeps penguins warm, but <b>crowding</b> has a danger too: since 2023, <b>H5N1 bird flu</b> has reached islands near Antarctica, and scientists worry it could spread through tightly packed colonies. Researchers disinfect their gear and keep their distance when they visit.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['危機', 'Danger'] },
    stone: { ico: '🪨', name: ['偷石頭的阿德利企鵝', 'Stone-thief Adélies'], text: ['阿德利企鵝用<b>小石頭</b>堆巢，把蛋墊高，雪融化時蛋才不會泡在冰水裡。石頭很難找，所以常常<b>偷鄰居的</b>，被抓到會被啄。科學家還看過有的母企鵝去<b>別的公企鵝家</b>示好，換到石頭帶回家，有時拿了石頭就跑。', 'Adélie penguins build nests of <b>pebbles</b> that lift the eggs up, so they do not sit in icy meltwater when the snow melts. Good stones are hard to find, so they often <b>steal from the neighbours</b>, and get pecked if they are caught. Scientists have even seen some females visit <b>other males’ nests</b> and act friendly to get stones to take home, and sometimes just grab a stone and run.'], how: ['研究站：偷石頭', 'Lab: stone thief'], date: ['石頭', 'Stones'] },
    sleep: { ico: '😴', name: ['一天一萬次瞌睡', '10,000 naps a day'], text: ['2023 年科學家在南極喬治王島幫頰帶企鵝量腦波，發現牠們孵蛋時一天打<b>一萬多次瞌睡</b>，每次平均只有<b>大約 4 秒</b>，加起來卻睡了<b>超過 11 個小時</b>！這樣隨時可以醒來，看好蛋、提防偷蛋的賊鷗。', 'In 2023, scientists recorded the brain waves of chinstrap penguins on King George Island in Antarctica. While guarding their nests they took <b>over 10,000 naps a day</b>, each lasting only <b>about 4 seconds</b> on average, yet adding up to <b>more than 11 hours</b> of sleep! That way they can wake up at any moment to guard their egg against egg-stealing skuas.'], how: ['研究站：打瞌睡', 'Lab: power naps'], date: ['2023', '2023'] },
    giant: { ico: '📏', name: ['史前巨企鵝', 'Giant ancient penguin'], text: ['大約 6000 萬年前，紐西蘭的海裡住著<b>庫米曼努巨企鵝</b>（Kumimanu），科學家從骨頭估計牠大約<b>和大人一樣高</b>（165–177 公分）、<b>100 公斤</b>。那時企鵝已經<b>不會飛</b>了：翅膀變成又硬又短的鰭，很會游泳，可是用來飛太費力。今天最大的帝王企鵝大約 1 公尺多。', 'About 60 million years ago, a penguin called <b>Kumimanu</b> swam in the seas of New Zealand. From its bones, scientists estimate it stood about <b>as tall as a grown-up</b> (165–177 cm) and weighed <b>100 kg</b>. Penguins had already <b>stopped flying</b> by then: their wings had become stiff, short flippers that are great for swimming but far too costly for flying. Today’s biggest penguin, the emperor, stands just over 1 metre.'], how: ['研究站：比身高', 'Lab: height check'], date: ['177 cm', '177 cm'] },
  };
  const ST_TEXT = {
    stone: { ico: '🪨', name: ['偷石頭', 'Stone thief'] },
    sleep: { ico: '😴', name: ['一萬次瞌睡', 'Power naps'] },
    giant: { ico: '📏', name: ['巨企鵝比身高', 'Giant penguin'] },
  };
  const STATIONS = ['stone', 'sleep', 'giant'];
  const GIANT_TEXT = {
    little: { name: ['小藍企鵝', 'Little penguin'], fact: ['最小的企鵝，大約 <b>30 多公分</b>，住在紐西蘭和澳洲。', 'The smallest penguin, a little over <b>30 cm</b> tall, from New Zealand and Australia.'] },
    adelie: { name: ['阿德利企鵝', 'Adélie penguin'], fact: ['就是愛偷石頭的那種，大約 <b>70 公分</b>。', 'The stone thief, about <b>70 cm</b> tall.'] },
    emperor: { name: ['帝王企鵝', 'Emperor penguin'], fact: ['現在最大的企鵝，大約 <b>1 公尺多</b>，二三十公斤，最重可以到 40 公斤。', 'The biggest penguin alive today, just over <b>1 metre</b> tall and 20–40 kg.'] },
    kumimanu: { name: ['庫米曼努巨企鵝（化石）', 'Kumimanu (fossil)'], fact: ['6000 萬年前的巨企鵝！科學家從骨頭估計大約 <b>165–177 公分</b>、100 公斤，跟大人一樣高。', 'A giant from 60 million years ago! From its bones, scientists estimate <b>165–177 cm</b> and 100 kg: as tall as a grown-up.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-pengheat-records', []).filter((k) => REC[k]);
  let best = load('kidsci-pengheat-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-pengheat-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0, 1), stage: 'ready', demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, mem: {}, up: false, kUp: false, cvUp: false, boostReq: false, legOpen: false, legT: 0, legDrag: false, cam: null, slow: 0 };
  const rs = { st: 'stone', stone: null, sl: null, gi: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-pengheat-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, wind: null };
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
  /** 一直吹的風聲（遊戲進行時才有）。 */
  function windOn(on, k = 0.5) {
    const a = on ? ac() : audio.ctx; if (!a) return;
    try {
      if (on && !audio.wind) {
        const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.value = 420; g.gain.value = 0.0001;
        src.connect(f).connect(g).connect(audio.out); src.start(); audio.wind = { src, f, g };
      }
      if (audio.wind) {
        const t = a.currentTime;
        audio.wind.g.gain.setTargetAtTime(on && audio.on ? 0.05 * k : 0.0001, t, 0.3);
        audio.wind.f.frequency.setTargetAtTime(300 + 400 * k + Math.sin(t * 0.7) * 80, t, 0.5);
      }
    } catch { /* 沒關係 */ }
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  const trumpet = () => { [0, 0.22].forEach((d, i) => { tone('sawtooth', 520 + i * 90, 760 + i * 60, 0.2, 0.05, d); tone('square', 260 + i * 45, 380, 0.2, 0.03, d); }); };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(trumpet, 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const tick = () => tone('triangle', 900, 600, 0.04, 0.03);
  const waddle = () => { tone('triangle', 340, 280, 0.06, 0.04); tone('triangle', 300, 240, 0.06, 0.04, 0.12); };
  const brr = () => { for (let i = 0; i < 4; i++) tone('square', 180 + (i % 2) * 30, 170, 0.05, 0.025, i * 0.06); };
  const whoosh = () => hiss(500, 2400, 0.5, 0.08);
  const bubbles = () => { for (let i = 0; i < 7; i++) tone('sine', 500 + rnd(900), 1400 + rnd(800), 0.06, 0.05, i * 0.045); hiss(3000, 5000, 0.4, 0.05); };
  const splash = () => { hiss(1800, 400, 0.45, 0.14); tone('sine', 200, 80, 0.3, 0.1); };
  const gulp = () => { tone('sine', 300, 900, 0.12, 0.12); tone('sine', 700, 200, 0.16, 0.1, 0.1); };
  const roar = () => { tone('sawtooth', 110, 70, 0.6, 0.09); hiss(400, 200, 0.5, 0.06); };
  const crack = () => { tone('square', 1300, 300, 0.07, 0.1); hiss(3500, 900, 0.1, 0.08); };
  const peck = () => { tone('square', 1500, 900, 0.05, 0.08); tone('square', 1500, 900, 0.05, 0.08, 0.09); };
  const clack = () => { tone('triangle', 1800 + rnd(400), 1200, 0.05, 0.06); tone('triangle', 1500, 1000, 0.04, 0.04, 0.06); };
  const skuaCry = () => { tone('sawtooth', 900, 600, 0.18, 0.06); tone('sawtooth', 950, 620, 0.18, 0.06, 0.22); };
  const snore = () => tone('sine', 120, 90, 0.5, 0.05);
  const wrongSnd = () => { tone('square', 220, 160, 0.2, 0.05); buzz(30); };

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
  /** 太長就縮小字，塞進 maxW 寬。 */
  function fit(str, x, y, maxW, o = {}) { let size = o.size || 18; ctx.font = `${o.weight || 800} ${size}px ${FONT}`; const w = ctx.measureText(str).width; if (w > maxW) size = Math.max(9, size * maxW / w); text(str, x, y, { ...o, size }); }
  function rrect(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(8,14,24,.72)', maxW = 9999 } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; let tw = ctx.measureText(str).width;
    if (tw > maxW - 16) { size = Math.max(9, size * (maxW - 16) / tw); ctx.font = `800 ${size}px ${FONT}`; tw = ctx.measureText(str).width; }
    const w = tw + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(str, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  /** 飄起來的字：大字（過關、失敗）還在時，小字先不出來；最多同時三個，新的排在舊的下面。 */
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    let live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (!big && live.some((el) => el.classList.contains('big'))) return;
    if (big) { live.forEach((el) => el.remove()); live = []; }
    while (live.length >= 3) { live.shift().remove(); }
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 120, cw - 120)}px`; el.style.top = `${clamp(py, 90, Math.max(90, ch - 60)) + live.length * 40}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; }
      else if (p.kind === 'bubble') { p.vy -= 60 * dt; p.vx *= 1 - dt * 2; }
      else if (p.kind === 'splash') { p.vy += 500 * dt; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'ring') { const k = 1 - a; ctx.globalAlpha = a * 0.9; ctx.strokeStyle = p.col || '#ffb45c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (0.3 + k * 1.6), p.r * (0.3 + k * 1.6) * 0.55, 0, 0, 7); ctx.stroke(); }
      else if (p.kind === 'bubble') { ctx.globalAlpha = Math.min(1, a * 1.5) * 0.85; ctx.strokeStyle = '#e6fbff'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'splash') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = '#d8f3ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'emoji') { ctx.globalAlpha = Math.min(1, a * 2); text(p.col, p.x, p.y, { size: p.r, outline: null }); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function mix(a, b, k) { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k, 0, 1)))).join(',')})`; }
  /** 暖度的顏色：冷＝藍、剛好＝白、太熱＝橘。 */
  const heatCol = (Tv) => (Tv < 50 ? mix('#5aa8ff', '#f4f1e8', Tv / 50) : Tv < 80 ? '#f4f1e8' : mix('#f4f1e8', '#ff9a5a', (Tv - 80) / 20));

  // ---------- 畫企鵝 ----------
  const KINDS = {
    emperor: { back: '#1d2430', belly: '#f6f3ea', head: '#151a22', ear: '#ffc23d', beak: '#ff9b3d' },
    adelie: { back: '#151a22', belly: '#f6f3ea', head: '#151a22', ring: true, beak: '#3a2e2a' },
    chinstrap: { back: '#2a3340', belly: '#f6f3ea', head: '#f6f3ea', cap: '#1d2430', strap: true, beak: '#151a22' },
    little: { back: '#4f6f9a', belly: '#eef2f6', head: '#4f6f9a', beak: '#2a2a2a' },
    kumimanu: { back: '#4a4a50', belly: '#e9e2d4', head: '#3a3a40', beak: '#5a4a3a', long: true },
  };
  /** 站著的企鵝（正面偏一點）。x, y＝腳踩的地方；s＝身高的一半左右（像素）。
   *  o：kind、T 暖度（身體的顏色）、egg 腳上有蛋、walk 走路相位、face 臉朝哪邊（−1…1）、eyes 'shut'|'open'、tilt。 */
  function peng(x, y, s, o = {}) {
    const K = KINDS[o.kind || 'emperor'], h = 1.9 * s, w = 0.8 * s, f = o.face || 0;
    ctx.save(); ctx.translate(x, y); if (o.tilt) ctx.rotate(o.tilt);
    // 腳
    const step = o.walk !== undefined ? Math.sin(o.walk) * 0.12 * s : 0;
    ctx.fillStyle = o.kind === 'little' ? '#f0c8c8' : o.kind === 'adelie' || o.kind === 'chinstrap' ? '#f2b8b8' : '#3a3030';
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 0.24 * s + (k > 0 ? step : -step), -0.03 * s, 0.22 * s, 0.09 * s, 0, 0, 7); ctx.fill(); }
    // 身體（背）
    ctx.fillStyle = K.back; ctx.beginPath(); ctx.ellipse(0, -h * 0.47, w, h * 0.5, 0, 0, 7); ctx.fill();
    // 鰭（翅膀）
    ctx.fillStyle = K.back;
    const flap = o.walk !== undefined ? 0.35 + Math.sin(o.walk * 2) * 0.1 : o.cold ? 0.05 : 0.18;
    for (const k of [-1, 1]) { ctx.save(); ctx.translate(k * w * 0.88, -h * 0.55); ctx.rotate(k * flap); ctx.beginPath(); ctx.ellipse(0, h * 0.18, 0.16 * s, h * 0.24, 0, 0, 7); ctx.fill(); ctx.restore(); }
    // 肚子（顏色跟著暖度）
    ctx.fillStyle = o.T !== undefined ? heatCol(o.T) : K.belly;
    ctx.beginPath(); ctx.ellipse(f * 0.08 * s, -h * 0.4, w * 0.7, h * 0.4, 0, 0, 7); ctx.fill();
    if (o.kind === 'emperor' || !o.kind) { const g = ctx.createLinearGradient(0, -h * 0.82, 0, -h * 0.55); g.addColorStop(0, 'rgba(255,214,110,.85)'); g.addColorStop(1, 'rgba(255,214,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(f * 0.08 * s, -h * 0.66, w * 0.6, h * 0.14, 0, 0, 7); ctx.fill(); }
    // 腳上的蛋（孵卵囊下面露出一點點）
    if (o.egg) { ctx.fillStyle = '#fffbea'; ctx.beginPath(); ctx.ellipse(0, -0.12 * s, 0.2 * s, 0.13 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = K.back; ctx.beginPath(); ctx.ellipse(0, -0.24 * s, 0.34 * s, 0.1 * s, 0, 0, Math.PI); ctx.fill(); }
    // 頭
    const hy = -h * 0.93, hx = f * 0.12 * s;
    ctx.fillStyle = K.head; ctx.beginPath(); ctx.arc(hx, hy, 0.42 * s, 0, 7); ctx.fill();
    if (K.cap) { ctx.fillStyle = K.cap; ctx.beginPath(); ctx.arc(hx, hy - 0.06 * s, 0.43 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); }
    if (K.strap) { ctx.strokeStyle = '#1d2430'; ctx.lineWidth = Math.max(1, 0.05 * s); ctx.beginPath(); ctx.arc(hx, hy - 0.05 * s, 0.33 * s, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }
    if (K.ear) { ctx.fillStyle = K.ear; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + k * 0.32 * s, hy + 0.14 * s, 0.11 * s, 0.2 * s, k * 0.4, 0, 7); ctx.fill(); } }
    // 眼睛
    if (o.eyes === 'shut') { ctx.strokeStyle = K.head === '#f6f3ea' ? '#1d2430' : '#e8eef6'; ctx.lineWidth = Math.max(1, 0.05 * s); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + k * 0.17 * s - 0.07 * s, hy - 0.04 * s); ctx.lineTo(hx + k * 0.17 * s + 0.07 * s, hy - 0.04 * s); ctx.stroke(); } }
    else for (const k of [-1, 1]) {
      if (K.ring) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + k * 0.17 * s, hy - 0.05 * s, 0.09 * s, 0, 7); ctx.fill(); }
      ctx.fillStyle = K.head === '#f6f3ea' ? '#1d2430' : '#0a0c10'; ctx.beginPath(); ctx.arc(hx + k * 0.17 * s + f * 0.03 * s, hy - 0.05 * s, 0.05 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + k * 0.17 * s + f * 0.03 * s + 0.02 * s, hy - 0.07 * s, 0.018 * s, 0, 7); ctx.fill();
    }
    // 嘴
    ctx.fillStyle = K.beak; ctx.beginPath();
    const bl = K.long ? 0.5 : 0.3;
    ctx.moveTo(hx - 0.08 * s, hy + 0.08 * s); ctx.lineTo(hx + f * bl * s * 0.6, hy + (0.2 + bl * 0.4) * s); ctx.lineTo(hx + 0.08 * s, hy + 0.08 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /** 游泳的企鵝（側面）。ang＝身體的角度（往上游是負的）。 */
  function swimmer(x, y, s, ang, boost) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = '#1d2430'; ctx.beginPath(); ctx.ellipse(0, 0, 1.5 * s, 0.52 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f6f3ea'; ctx.beginPath(); ctx.ellipse(0.1 * s, 0.2 * s, 1.25 * s, 0.3 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,110,.9)'; ctx.beginPath(); ctx.ellipse(0.9 * s, 0.12 * s, 0.32 * s, 0.18 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#151a22'; ctx.beginPath(); ctx.arc(1.3 * s, -0.12 * s, 0.38 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffc23d'; ctx.beginPath(); ctx.ellipse(1.28 * s, 0.05 * s, 0.1 * s, 0.17 * s, 0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff9b3d'; ctx.beginPath(); ctx.moveTo(1.6 * s, -0.16 * s); ctx.lineTo(2.15 * s, -0.04 * s); ctx.lineTo(1.6 * s, 0.02 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(1.42 * s, -0.22 * s, 0.06 * s, 0, 7); ctx.fill();
    const fl = Math.sin(time * (boost ? 26 : 12)) * 0.5;
    ctx.fillStyle = '#151a22'; ctx.save(); ctx.translate(0.4 * s, 0); ctx.rotate(0.6 + fl); ctx.beginPath(); ctx.ellipse(-0.5 * s, 0, 0.6 * s, 0.13 * s, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#3a3030'; ctx.beginPath(); ctx.ellipse(-1.5 * s, 0.05 * s, 0.25 * s, 0.1 * s, 0.3, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** 豹斑海豹：長長的灰色身體、斑點、大嘴巴。 */
  function seal(x, y, s, open) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#6b7684'; ctx.beginPath(); ctx.ellipse(-1.2 * s, 0, 3 * s, 0.85 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9d2dc'; ctx.beginPath(); ctx.ellipse(-1.2 * s, 0.35 * s, 2.6 * s, 0.4 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a535e'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-3 * s + i * 0.55 * s, -0.25 * s + ((i * 37) % 5) * 0.08 * s, 0.1 * s, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#6b7684'; ctx.beginPath(); ctx.ellipse(1.8 * s, -0.1 * s, 1.1 * s, 0.7 * s, 0, 0, 7); ctx.fill();
    const m = open ? 0.35 + 0.2 * Math.sin(time * 12) : 0.08;
    ctx.fillStyle = '#7a1f2a'; ctx.beginPath(); ctx.moveTo(1.8 * s, 0); ctx.lineTo(3 * s, -m * s); ctx.lineTo(3 * s, m * s); ctx.closePath(); ctx.fill();
    if (open) { ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(2.1 * s + i * 0.22 * s, -m * s * (0.3 + i * 0.2)); ctx.lineTo(2.2 * s + i * 0.22 * s, -m * s * (0.3 + i * 0.2) + 0.12 * s); ctx.lineTo(2.3 * s + i * 0.22 * s, -m * s * (0.3 + i * 0.2)); ctx.fill(); } }
    ctx.fillStyle = '#0a0c10'; ctx.beginPath(); ctx.arc(2 * s, -0.4 * s, 0.1 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#5b6573'; ctx.beginPath(); ctx.ellipse(-4.1 * s, 0, 0.5 * s, 0.25 * s, 0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0.2 * s, 0.7 * s, 0.6 * s, 0.18 * s, 0.6, 0, 7); ctx.fill();
    ctx.restore();
  }
  function fish(x, y, s, ph) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(ph * 4) * 0.12);
    ctx.fillStyle = '#c8dcea'; ctx.beginPath(); ctx.ellipse(0, 0, 0.7 * s, 0.25 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8fb0c8'; ctx.beginPath(); ctx.moveTo(-0.6 * s, 0); ctx.lineTo(-1 * s, -0.25 * s); ctx.lineTo(-1 * s, 0.25 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0a0c10'; ctx.beginPath(); ctx.arc(0.45 * s, -0.05 * s, 0.06 * s, 0, 7); ctx.fill();
    ctx.restore();
  }
  function skua(x, y, s, flap) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#5a4430'; const a = Math.sin(flap) * 0.5;
    for (const k of [-1, 1]) { ctx.save(); ctx.scale(k, 1); ctx.rotate(-0.2 + a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(1.2 * s, -0.6 * s, 2.2 * s, -0.1 * s); ctx.quadraticCurveTo(1.2 * s, 0.1 * s, 0, 0.25 * s); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(0, 0.1 * s, 0.45 * s, 0.3 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0.45 * s, -0.05 * s, 0.22 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.moveTo(0.62 * s, -0.05 * s); ctx.lineTo(0.9 * s, 0.03 * s); ctx.lineTo(0.62 * s, 0.06 * s); ctx.fill();
    ctx.restore();
  }

  // ======================================================================
  // 玩法一：南極的冬天
  // ======================================================================
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const isSwim = () => !!lvNow().swim;
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv, cg.tries), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, demo: false, auto: false, flash: 0, result: null, mem: {}, up: false, kUp: false, cvUp: false, boostReq: false, legOpen: false, legT: 0, legDrag: false, cam: null, slow: 0 });
    parts.length = 0; $('#float')?.replaceChildren();
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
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
  function demo() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.result = res; cg.legOpen = false; cg.legDrag = false;
    cg.up = cg.kUp = cg.cvUp = false; cg.boostReq = false;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
    windOn(false);
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(cw / 2, ch * 0.4); fanfare(); cg.flash = 0.5;
      floatText(isSwim() ? T('🐟 媽媽回來了！', '🐟 Mum is home!') : cg.lv === 4 ? T('🌊 抱團撐過冬天！', '🌊 The huddle made it!') : T('🌅 暴風雪過去了！', '🌅 The blizzard is over!'), cw / 2, ch * 0.28, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-pengheat-stars', best); }
        unlock(['turns', 'feet', 'storm', 'bubble', 'wave'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText({ cold: T('🥶 太冷了！', '🥶 Too cold!'), egg: T('🥚 蛋凍壞了！', '🥚 The egg froze!'), seal: T('🦭 被追上了！', '🦭 Caught up!'), hungry: T('🐟 魚不夠！', '🐟 Not enough fish!'), late: T('⏰ 太晚了！', '⏰ Too late!') }[res], cw / 2, ch * 0.28, true);
      if (!cg.demo) unlock('oops');
    }
    renderPanel();
  }

  // ---------- 抱團的畫面座標 ----------
  const V = { S: 30, cx: 0, cy: 0, ox: 0, oy: 0, K: 0.72 };
  function hview(dt = 0) {
    const s = cg.s;
    V.S = clamp(Math.min(cw / 13.5, (ch - 70) / 10.5), 15, 40);
    V.ox = cw / 2; V.oy = ch * 0.58;
    const [cx, cy] = M.centroid(s);
    if (!cg.cam || dt === 0) cg.cam = [cx, cy];
    else { const k = Math.min(1, dt * 1.5); cg.cam[0] += (cx - cg.cam[0]) * k; cg.cam[1] += (cy - cg.cam[1]) * k; }
    [V.cx, V.cy] = cg.cam;
  }
  const wsx = (x) => V.ox + (x - V.cx) * V.S;
  const wsy = (y) => V.oy + (y - V.cy) * V.S * V.K;
  /** 某隻企鵝現在畫在哪裡（包含波浪的滑動）。 */
  function pengPos(p) {
    let x = p.x, y = p.y;
    if (p.slide) { const k = clamp((p.slide.t - p.slide.delay) / 0.3, 0, 1), e = k * k * (3 - 2 * k); x = lerp(p.slide.x, p.x, e); y = lerp(p.slide.y, p.y, e); }
    return [wsx(x), wsy(y)];
  }
  /** 點到哪一隻（選身體中心最近的）。 */
  function hitPeng(px, py) {
    let best = null, bd = 1e9;
    for (const p of cg.s.peng) {
      const [x, y] = pengPos(p), bx = x, by = y - V.S * 0.95, dx = (px - bx) / (V.S * 0.85), dy = (py - by) / (V.S * 1.15);
      const d = dx * dx + dy * dy; if (d < 1 && d < bd) { bd = d; best = p; }
    }
    return best;
  }
  function hitEgg(px, py) { const e = cg.s.eggOut; if (!e) return false; return Math.hypot(px - wsx(e.x), py - wsy(e.y)) < Math.max(30, V.S * 1.1); }
  function hitHole(px, py) { for (const [q, r] of M.holes(cg.s)) { const [x, y] = M.pix(q, r); if (Math.hypot(px - wsx(x), (py - (wsy(y) - V.S * 0.6)) * 0.8) < V.S * 1.1) return true; } return false; }
  function tapPeng(p) {
    const s = cg.s, res = M.tap(s, p.id);
    const [x, y] = pengPos(p);
    if (res === 'ok') { waddle(); }
    else if (res === 'inner') { tick(); floatText(T('🐧 在中間，出不去', '🐧 Stuck in the middle'), x, y - V.S * 2.2); }
    else if (res === 'egg') { wrongSnd(); floatText(T('🥚 先救蛋！', '🥚 Save the egg first!'), x, y - V.S * 2.2); }
    else if (res === 'bump') { /* 事件裡處理 */ }
    handleEvents();
  }
  function sendColdest() {
    if (cg.stage !== 'play' || cg.demo || cg.auto || isSwim() || cg.legOpen) return;
    const p = M.coldestEdge(cg.s); if (p) tapPeng(p);
  }
  function doWave() {
    if (cg.stage !== 'play' || isSwim() || cg.legOpen || !lvNow().wave) return;
    const n = M.wave(cg.s); handleEvents(); if (!n && cg.s.waveCD > 0) floatText(T('🌊 沒有洞要補', '🌊 No holes to fill'), cw / 2, ch * 0.3);
  }
  function doEgg() { if (cg.stage !== 'play' || !cg.s.eggOut) return; M.saveEgg(cg.s); handleEvents(); }
  function legSet(gap, dir) { if (!lvNow().leg) return; const e0 = cg.s.eps; M.setLeg(cg.s, gap, dir); if (cg.s.eps !== e0) { tone('sine', 400 + cg.s.eps * 600, 500 + cg.s.eps * 700, 0.15, 0.08); if (cg.s.eps >= 0.8 && e0 < 0.8) { ding(); confetti(cw * 0.3, ch * 0.5); } } updatePlay(); }
  function legOpen(on) { if (!lvNow().leg || cg.stage !== 'play') return; cg.legOpen = on; cg.legDrag = false; pop(on ? 640 : 520, 0.08); renderPanel(); }
  /** 抱團的事件：聲音、飄字、特效。 */
  function handleEvents() {
    const s = cg.s; if (!s.ev || !s.ev.length) return;
    for (const e of s.ev) {
      if (e === 'walk') { /* 走路聲在點的時候 */ }
      else if (e === 'arrive') { if (Math.random() < 0.5) tick(); }
      else if (e === 'bump') {
        crack(); shake = 0.3; buzz([60, 40, 60]); cg.slow = 0.6;
        const eg = s.eggOut; if (eg) floatText(T('💥 撞到了！蛋滾出去了，快點蛋！', '💥 Bump! The egg rolled off. Tap it!'), wsx(eg.x), wsy(eg.y) - 60, true);
      }
      else if (e === 'saved') { ding(); floatText(T('🥚 呼～救回來了', '🥚 Phew, saved!'), cw / 2, ch * 0.3); }
      else if (e === 'warn') { whoosh(); buzz([30, 40, 30]); floatText(T('🌪️ 風要轉向了！', '🌪️ The wind is turning!'), cw / 2, ch * 0.28, true); }
      else if (e === 'turn') { whoosh(); shake = 0.2; }
      else if (e === 'hot') { tone('sine', 700, 300, 0.25, 0.08); floatText(T('🥵 太熱了！擠出去', '🥵 Too hot! Squeezing out'), cw / 2, ch * 0.32); }
      else if (e === 'wave') { for (let i = 0; i < 6; i++) tone('triangle', 300 + i * 60, 260 + i * 60, 0.08, 0.05, i * 0.09); floatText(T('🌊 小碎步！洞補起來了', '🌊 Shuffle! Hole closed'), cw / 2, ch * 0.3); }
      else if (e === 'wave0') { tick(); }
    }
    s.ev = [];
  }

  // ---------- 一步 ----------
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt); cg.slow = Math.max(0, cg.slow - dt);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; if (cg.stage === 'top' && isSwim()) cg.endT += 0; return; }
    const auto = cg.demo || cg.auto, Lv = lvNow();
    // 腳的機關打開時，時間停住
    if (cg.legOpen) {
      if (auto) {
        cg.legT -= dt;
        if (cg.legT <= 0) {
          const s = cg.s;
          if (s.eps < 0.8) { if (s.gap < 3) legSet(s.gap + 1); else legSet(3, 'counter'); cg.legT = 0.55; }
          else legOpen(false);
        }
      }
      return;
    }
    cg.acc += dt * (cg.auto ? 2 : 1) * (cg.slow > 0 ? 0.4 : 1);
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const s = cg.s;
      if (Lv.swim) {
        let inp;
        if (auto) inp = M.autoSwim(s);
        else { inp = { up: cg.up || cg.kUp || cg.cvUp, boost: cg.boostReq }; cg.boostReq = false; }
        M.step(s, inp, DT);
        swimEvents();
      } else {
        if (auto) {
          for (const a of M.autoHuddle(s, cg.mem)) {
            if (a.leg) { cg.legOpen = true; cg.legT = 0.6; renderPanel(); return; }
            if (a.tap !== undefined) { M.tap(s, a.tap); if (s.ev.includes('walk')) waddle(); }
            if (a.egg) M.saveEgg(s);
            if (a.wave) M.wave(s);
          }
        }
        M.step(s, {}, DT);
        handleEvents();
      }
      if (cg.s.res) { finish(cg.s.res); break; }
    }
    if (cg.stage !== 'play') return;
    if (!Lv.swim) {
      const s = cg.s;
      // 冷到發抖的聲音
      if (Math.floor(time * 1.2) !== Math.floor((time - dt) * 1.2) && s.peng.some((p) => p.T < 22)) brr();
      windOn(true, Lv.windK / 2);
    } else windOn(true, 0.25);
    updatePlay();
  }

  // ---------- 畫抱團 ----------
  const snow = [];
  /** 風「從」哪裡來（風吹的方向反過來）。 */
  function windLabel(a) {
    const deg = ((Math.atan2(-Math.sin(a), -Math.cos(a)) * 180) / Math.PI + 360) % 360; // 0＝右、90＝下（畫面座標）
    const names = [['右邊', 'the right'], ['右下', 'the bottom right'], ['下面', 'the bottom'], ['左下', 'the bottom left'], ['左邊', 'the left'], ['左上', 'the top left'], ['上面', 'the top'], ['右上', 'the top right']];
    return names[Math.round(deg / 45) % 8];
  }
  function drawIce() {
    const sky = ch * 0.17;
    const g = ctx.createLinearGradient(0, 0, 0, sky); g.addColorStop(0, '#050a1c'); g.addColorStop(1, '#1b2c4a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, sky);
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(time * 2 + i); ctx.fillStyle = '#fff'; ctx.fillRect((i * 97.3) % cw, (i * 31.7) % (sky * 0.9), 1.5, 1.5); }
    ctx.globalAlpha = 1;
    // 極光
    ctx.save(); ctx.globalAlpha = 0.35;
    for (let k = 0; k < 2; k++) {
      ctx.strokeStyle = k ? '#7dffc0' : '#5ad1ff'; ctx.lineWidth = 10 - k * 4; ctx.beginPath();
      for (let x = 0; x <= cw; x += 20) { const y = sky * (0.35 + k * 0.15) + Math.sin(x * 0.012 + time * 0.6 + k) * 10; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    }
    ctx.restore();
    const ig = ctx.createLinearGradient(0, sky, 0, ch); ig.addColorStop(0, '#9fb8d4'); ig.addColorStop(0.25, '#cfe0ee'); ig.addColorStop(1, '#e8f1f8');
    ctx.fillStyle = ig; ctx.fillRect(0, sky, cw, ch - sky);
    // 冰面上的紋路（跟著鏡頭動，看得出抱團在移動）
    ctx.strokeStyle = 'rgba(120,150,185,.35)'; ctx.lineWidth = 1.5;
    const step = 4.3, x0 = Math.floor((V.cx - cw / V.S) / step) - 1, x1 = Math.ceil((V.cx + cw / V.S) / step) + 1;
    const y0 = Math.floor((V.cy - ch / (V.S * V.K)) / step) - 1, y1 = Math.ceil((V.cy + ch / (V.S * V.K)) / step) + 1;
    for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) {
      const h = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453, fr = h - Math.floor(h);
      const wx = gx * step + fr * 3, wy = gy * step + ((fr * 7) % 1) * 3, x = wsx(wx), y = wsy(wy);
      if (y < sky + 4) continue;
      ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.quadraticCurveTo(x, y - 3, x + 12, y + 1); ctx.stroke();
    }
  }
  function stepSnow(dt, u, k) {
    const want = Math.round(70 + k * 50);
    while (snow.length < want) snow.push({ x: rnd(cw), y: rnd(ch * 0.15, ch), z: rnd(0.5, 1.3) });
    const sp = 180 + k * 160;
    for (const f of snow) {
      f.x += u[0] * sp * f.z * dt + Math.sin(time * 3 + f.y) * 10 * dt; f.y += u[1] * sp * f.z * dt * 0.72 + 12 * dt;
      if (f.x < -20) f.x += cw + 40; if (f.x > cw + 20) f.x -= cw + 40; if (f.y > ch + 10) f.y = ch * 0.15; if (f.y < ch * 0.15 - 10) f.y = ch;
    }
  }
  function drawSnow(u) {
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineCap = 'round';
    for (const f of snow) { ctx.lineWidth = 1.2 * f.z + 0.4; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - u[0] * 12 * f.z, f.y - u[1] * 9 * f.z); ctx.stroke(); }
  }
  function drawHuddle(dt) {
    const s = cg.s, Lv = lvNow(), S = V.S, u = M.windVec(s);
    drawIce();
    // 洞
    const hl = M.holes(s);
    for (const [q, r] of hl) {
      const [wx, wy] = M.pix(q, r), x = wsx(wx), y = wsy(wy);
      ctx.fillStyle = 'rgba(40,70,110,.45)'; ctx.beginPath(); ctx.ellipse(x, y, S * 0.8, S * 0.45, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const a = time * 4 + k * 2.1; ctx.beginPath(); ctx.arc(x, y - S * 0.6, S * (0.25 + k * 0.12), a, a + 1.6); ctx.stroke(); }
    }
    // 要去的地方（虛線圈）和走的路
    for (const p of s.peng) {
      if (!p.walk) continue;
      const [tx, ty] = M.pix(p.walk.to[0], p.walk.to[1]);
      ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(40,120,200,.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(wsx(tx), wsy(ty), S * 0.7, S * 0.38, 0, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wsx(p.x), wsy(p.y)); for (let i = p.walk.i + 1; i < p.walk.path.length; i++) ctx.lineTo(wsx(p.walk.path[i][0]), wsy(p.walk.path[i][1])); ctx.stroke(); ctx.setLineDash([]);
    }
    // 腳下的光暈：冷＝藍、熱＝橘
    const list = s.peng.map((p) => ({ p, xy: pengPos(p) })).sort((a, b) => a.xy[1] - b.xy[1]);
    for (const { p, xy: [x, y] } of list) {
      if (p.T < 45 || p.T > 85) {
        const cold = p.T < 45, k = cold ? clamp((45 - p.T) / 40, 0, 1) : clamp((p.T - 85) / 15, 0, 1);
        ctx.fillStyle = cold ? `rgba(60,140,255,${0.25 + 0.45 * k})` : `rgba(255,120,40,${0.25 + 0.45 * k})`;
        ctx.beginPath(); ctx.ellipse(x, y, S * 0.85, S * 0.42, 0, 0, 7); ctx.fill();
      }
    }
    // 企鵝（後面的先畫）
    const showEnd = cg.stage === 'fail' && cg.result === 'cold';
    for (const { p, xy: [x0, y] } of list) {
      const shiver = p.T < 25 && cg.stage === 'play' ? Math.sin(time * 50 + p.id) * S * 0.04 : 0;
      const walking = !!p.walk && !p.walk.wait;
      const x = x0 + shiver;
      const face = clamp(u[0] * -0.6, -1, 1) * (p.walk ? -1 : 1);
      peng(x, y, S * 0.98, { T: p.T, egg: !(cg.s.eggOut && cg.s.eggOut.id === p.id), walk: walking ? time * 9 + p.id : undefined, tilt: walking ? Math.sin(time * 9 + p.id) * 0.12 : 0, cold: p.T < 30, face });
      if (p.T < 20 || (showEnd && p.T <= 0)) text('🥶', x + S * 0.6, y - S * 2.1, { size: S * 0.7 + 4, outline: null });
      else if (p.T > 95) text('🥵', x + S * 0.6, y - S * 2.1, { size: S * 0.7 + 4, outline: null });
      if (p.T < 40 || p.T > 90) {
        const bw = S * 1.1, bx = x - bw / 2, by = y + S * 0.18;
        ctx.fillStyle = 'rgba(8,14,24,.6)'; rrect(bx, by, bw, 5, 3); ctx.fill();
        ctx.fillStyle = p.T < 20 ? '#4aa3ff' : p.T > 90 ? '#ff8a3d' : '#9fd0ff'; rrect(bx, by, Math.max(3, bw * clamp(p.T / 100, 0, 1)), 5, 3); ctx.fill();
      }
    }
    // 蛋滾出去了
    if (s.eggOut) {
      const e = s.eggOut, x = wsx(e.x), y = wsy(e.y), k = e.t / M.EGG_T, wob = Math.sin(time * 14) * 0.3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(wob);
      ctx.fillStyle = mix('#a9d6ff', '#fffbea', k); ctx.strokeStyle = '#2a4a6a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -S * 0.2, S * 0.28, S * 0.36, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = k > 0.4 ? '#ffd34d' : '#ff5a3d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y - S * 0.2, S * 0.62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
      text(T('👆 快點蛋！', '👆 Tap the egg!'), x, y - S * 1.15, { size: narrow ? 13 : 16, color: '#ffe066' });
    }
    // 雪
    if (dt) stepSnow(dt, u, Lv.windK || 1);
    drawSnow(u);
  }
  /** 上方：計時、風向、目標。 */
  function drawHudHuddle() {
    const s = cg.s, Lv = lvNow(), u = M.windVec(s);
    const left = Math.max(0, Math.ceil(Lv.dur - s.t)), bw = Math.min(narrow ? 132 : 200, cw * 0.38);
    ctx.fillStyle = 'rgba(8,14,24,.78)'; rrect(10, 10, bw, 30, 15); ctx.fill();
    text('❄️', 26, 25.5, { size: 14, outline: null });
    const bx = 42, bwi = bw - 82, k = clamp(1 - s.t / Lv.dur, 0, 1);
    ctx.fillStyle = '#1b2738'; rrect(bx, 19, bwi, 12, 6); ctx.fill();
    ctx.fillStyle = '#9fd0ff'; rrect(bx, 19, Math.max(6, bwi * k), 12, 6); ctx.fill();
    text(`${left}${T('秒', 's')}`, 10 + bw - 22, 25.5, { size: 13, outline: null });
    // 風向：箭頭＋字
    const lab = windLabel(s.windA), wx = narrow ? cw - 118 : cw - 150, wy = 25;
    const cwid = chip(`🌬️ ${T(`風從${lab[0]}吹來`, `Wind from ${lab[1]}`)}`, wx + (narrow ? 48 : 64), 10, { align: 'right', size: narrow ? 11.5 : 13, maxW: narrow ? cw - bw - 80 : 220 });
    void cwid; void wy;
    // 大箭頭（在抱團的上風那邊）
    const ax = cw / 2 - u[0] * Math.min(cw * 0.38, V.S * 6.5), ay = V.oy - V.S * 1.2 - u[1] * Math.min(ch * 0.25, V.S * 4);
    const pulse = 0.75 + 0.25 * Math.sin(time * 6);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(s.windA); ctx.globalAlpha = 0.85;
    ctx.fillStyle = `rgba(255,255,255,${pulse})`; ctx.strokeStyle = '#2a4a6a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-26, -7); ctx.lineTo(6, -7); ctx.lineTo(6, -15); ctx.lineTo(26, 0); ctx.lineTo(6, 15); ctx.lineTo(6, 7); ctx.lineTo(-26, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    if (s.warned && Lv.turns[s.turnI]) {
      const na = (Lv.turns[s.turnI].a * Math.PI) / 180, gx = cw / 2 - Math.cos(na) * Math.min(cw * 0.38, V.S * 6.5), gy = V.oy - V.S * 1.2 - Math.sin(na) * Math.min(ch * 0.25, V.S * 4);
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(na); ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time * 10);
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(-26, -7); ctx.lineTo(6, -7); ctx.lineTo(6, -15); ctx.lineTo(26, 0); ctx.lineTo(6, 15); ctx.lineTo(6, 7); ctx.lineTo(-26, 7); ctx.closePath(); ctx.fill();
      ctx.restore();
      chip(T('🌪️ 風要轉向了！看黃色箭頭', '🌪️ Wind turning! See the yellow arrow'), cw / 2, 46, { align: 'center', size: narrow ? 11.5 : 13, color: '#ffe066', bg: 'rgba(60,40,8,.85)', maxW: cw - 20 });
    } else chip(`🎯 ${goalText()}`, cw / 2, 46, { align: 'center', size: narrow ? 11.5 : 13, color: '#fff3d6', maxW: cw - 20 });
    if (Lv.leg) drawLegInset();
  }
  function goalText() {
    const s = cg.s, Lv = lvNow();
    const cold = Math.min(...s.peng.map((p) => p.T)), out = [`🥶 ${T('最冷', 'Coldest')} ${Math.max(0, Math.round(cold))}`];
    if (Lv.leg) out.push(`🦶 ${Math.round(s.eps * 100)}%`);
    if (Lv.egg) out.push(`🚶 ${s.peng.filter((p) => p.walk).length}/${M.WALK_MAX}`);
    if (Lv.wave) out.push(`🕳️ ${M.holes(s).length}`);
    if (!Lv.leg && !Lv.egg) out.push(`🔁 ${s.moves}`);
    return out.join('  ·  ');
  }
  /** 底下的提示。 */
  function drawHintHuddle() {
    const s = cg.s;
    if (cg.stage === 'ready') {
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4);
      text(T('👆 點外圈冷冰冰（藍色）的企鵝', '👆 Tap the cold (blue) penguins on the outside'), cw / 2, ch - 36, { size: narrow ? 12.5 : 15, color: '#0b3a6a', outline: 'rgba(255,255,255,.9)' });
      ctx.globalAlpha = 1; return;
    }
    if (cg.stage !== 'play' || cg.legOpen) return;
    let msg = null;
    if (s.eggOut) msg = T('🥚 蛋在冰上！快點蛋撿回來', '🥚 Egg on the ice! Tap it quickly');
    else if (lvNow().leg && s.eps < 0.8) msg = T('🦶 腳在漏熱！點右下角的腳', '🦶 Your feet leak heat! Tap the foot');
    else if (lvNow().wave && M.holes(s).length) msg = T('🕳️ 有洞！按「🌊 一起踏小碎步」或點洞', '🕳️ A hole! Press “🌊 Shuffle” or tap it');
    else if (lvNow().egg && s.peng.filter((p) => p.walk).length >= M.WALK_MAX) msg = T('🚶 兩隻在走，等一下再點', '🚶 Two are walking: wait a moment');
    else if (s.peng.some((p) => p.T < 30)) msg = T('👆 藍色的好冷！點牠走到背風處', '👆 Blue ones are freezing! Tap to move them');
    if (msg) text(msg, lvNow().leg ? cw / 2 - 50 : cw / 2, ch - 36, { size: narrow ? 12 : 15, color: '#0b3a6a', outline: 'rgba(255,255,255,.9)' });
  }
  /** 結束後：每隻吹到的冷（散掉的熱）。輪流換位置，大家分到的就比較平均。 */
  function drawFairness() {
    const s = cg.s, n = s.peng.length, k = clamp((cg.endT - 0.8) * 2, 0, 1); if (k <= 0) return;
    const h = narrow ? 86 : 96, y0 = ch - h - 26, x0 = 10, w = cw - 20;
    ctx.globalAlpha = k; ctx.fillStyle = 'rgba(8,14,24,.85)'; rrect(x0, y0, w, h, 14); ctx.fill();
    const sp = M.spread(s), ratio = sp.max / Math.max(1, sp.min);
    fit(T(`每隻吹到的冷（散掉的熱）：最多的是最少的 ${ratio.toFixed(1)} 倍`, `Cold each penguin took (heat lost): most = ${ratio.toFixed(1)}× least`), cw / 2, y0 + 15, w - 20, { size: narrow ? 12 : 14, color: '#fff3d6' });
    const bw = (w - 30) / n, base = y0 + h - 10, mh = h - 40;
    s.peng.forEach((p, i) => {
      const bh = Math.max(3, (p.loss / sp.max) * mh), x = x0 + 15 + i * bw;
      ctx.fillStyle = p.T <= 0 ? '#4aa3ff' : p.loss === sp.max ? '#ff9a5a' : '#94dfe1';
      rrect(x + bw * 0.15, base - bh, bw * 0.7, bh, 3); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  // ---------- 腳的機關（第 2 關） ----------
  function legLayout() {
    const x0 = 8, y0 = 8, w = cw - 16, h = ch - 34, side = w > 520;
    const dw = side ? w * 0.52 : w * 0.56;
    const ax = x0 + dw * 0.34, top = y0 + h * 0.2, bot = y0 + h * 0.8;
    const gapPx = [dw * 0.5, dw * 0.33, dw * 0.18, dw * 0.1];
    const s = cg.s, vx = ax + gapPx[s.gap];
    const bh = narrow ? 40 : 46, bwid = side ? 150 : Math.min(150, w - dw - 18);
    const rx = x0 + dw + 6, rw = w - dw - 14;
    return { x0, y0, w, h, dw, ax, vx, top, bot, gapPx, rx, rw, flip: { x: rx + (rw - bwid) / 2, y: y0 + h - bh * 2 - 22, w: bwid, h: bh }, ok: { x: rx + (rw - bwid) / 2, y: y0 + h - bh - 12, w: bwid, h: bh } };
  }
  function drawLegInset() {
    const s = cg.s, w = narrow ? 92 : 118, h = narrow ? 62 : 74, x = cw - w - 8, y = ch - h - 26, need = s.eps < 0.8;
    ctx.fillStyle = need ? `rgba(80,20,10,${0.75 + 0.2 * Math.sin(time * 8)})` : 'rgba(8,14,24,.8)'; rrect(x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = need ? '#ff8a3d' : '#5be28a'; ctx.lineWidth = 2; rrect(x, y, w, h, 12); ctx.stroke();
    // 小小的兩條血管
    const ax = x + 18, vx = ax + [30, 20, 12, 7][s.gap];
    ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax, y + 10); ctx.lineTo(ax, y + h - 12); ctx.stroke();
    ctx.strokeStyle = '#5aa8ff'; ctx.beginPath(); ctx.moveTo(vx, y + 10); ctx.lineTo(vx, y + h - 12); ctx.stroke();
    text(s.dir === 'counter' ? '⬆' : '⬇', vx, y + h / 2, { size: 11, outline: null });
    text(`🦶 ${Math.round(s.eps * 100)}%`, x + w - 4, y + 18, { size: narrow ? 12 : 14, align: 'right', color: need ? '#ffd0b0' : '#a8f5c4' });
    text(need ? T('點我修', 'Fix me') : T('很好', 'Good'), x + w - 4, y + h - 16, { size: narrow ? 11 : 12.5, align: 'right', color: need ? '#ffe066' : '#a8f5c4' });
  }
  const inLegInset = (px, py) => { const w = narrow ? 92 : 118, h = narrow ? 62 : 74; return px > cw - w - 8 && py > ch - h - 26 && py < ch - 26; };
  function drawLegOverlay() {
    const s = cg.s, Lg = legLayout(), P = M.legProfile(s.gap, s.dir), N = P.A.length;
    ctx.fillStyle = 'rgba(6,12,24,.92)'; rrect(Lg.x0, Lg.y0, Lg.w, Lg.h, 16); ctx.fill();
    fit(T('🦶 企鵝腳裡的兩條血管（時間暫停中）', '🦶 Two blood vessels in a penguin leg (time paused)'), Lg.x0 + Lg.w / 2, Lg.y0 + 18, Lg.w - 20, { size: narrow ? 13 : 16, color: '#fff3d6' });
    // 身體、腳、冰
    const cx = (Lg.ax + Lg.vx) / 2;
    ctx.fillStyle = '#1d2430'; ctx.beginPath(); ctx.ellipse(cx, Lg.top - 14, Math.max(50, Lg.vx - Lg.ax + 40), 24, 0, 0, 7); ctx.fill();
    text(T('身體 38°C', 'Body 38°C'), cx, Lg.top - 14, { size: narrow ? 11 : 13, color: '#ffd0b0' });
    ctx.fillStyle = '#e8b04a'; ctx.beginPath(); ctx.ellipse(cx, Lg.bot + 14, Math.max(50, Lg.vx - Lg.ax + 40), 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#cfe6f8'; ctx.fillRect(Lg.x0 + 10, Lg.bot + 26, Lg.dw - 10, 10);
    text(T('冰 −20°C', 'Ice −20°C'), Lg.x0 + 14 + 40, Lg.bot + 46, { size: narrow ? 10.5 : 12, color: '#cfe6f8' });
    // 熱從動脈跳到靜脈（小火花）
    const segH = (Lg.bot - Lg.top) / N;
    for (let i = 0; i < N; i++) {
      const q = (P.A[i] - P.V[i]) * (M.NTU[s.gap] / N) / 6, y = Lg.top + (i + 0.5) * segH;
      if (q > 0.08 && s.gap > 0) {
        const ph = (time * 1.6 + i * 0.37) % 1;
        ctx.globalAlpha = clamp(q, 0.2, 1) * (1 - ph);
        ctx.fillStyle = '#ffb45c'; ctx.beginPath(); ctx.arc(lerp(Lg.ax + 8, Lg.vx - 8, ph), y, 3 + clamp(q * 2, 0, 3), 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    // 兩條管子（顏色＝溫度）
    const tube = (x, temps, down) => {
      for (let i = 0; i < N; i++) { ctx.fillStyle = mix('#3a7bff', '#ff4a3a', temps[i] / 38); ctx.fillRect(x - 7, Lg.top + i * segH, 14, segH + 1); }
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 7, Lg.top, 14, Lg.bot - Lg.top);
      for (let k = 0; k < 4; k++) { const ph = ((time * 0.5 + k / 4) % 1), y = down ? Lg.top + ph * (Lg.bot - Lg.top) : Lg.bot - ph * (Lg.bot - Lg.top); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 5, y + (down ? -4 : 4)); ctx.lineTo(x + 5, y + (down ? -4 : 4)); ctx.lineTo(x, y + (down ? 5 : -5)); ctx.closePath(); ctx.fill(); }
    };
    tube(Lg.ax, P.A, true);
    tube(Lg.vx, P.V, s.dir !== 'counter');
    text(T('動脈', 'Artery'), Lg.ax - 10, Lg.top + 10, { size: narrow ? 10.5 : 12, align: 'right', color: '#ffb0a8' });
    text(T('靜脈', 'Vein'), Lg.vx + 10, Lg.top + 10, { size: narrow ? 10.5 : 12, align: 'left', color: '#a8d0ff' });
    text(`${Math.round(P.footIn)}°C`, Lg.ax - 10, Lg.bot - 8, { size: narrow ? 11 : 13, align: 'right', color: '#fff' });
    // 拖的提示
    if (s.gap < 3) { const a = 0.5 + 0.5 * Math.sin(time * 6); ctx.globalAlpha = a; text(T('👈 拖過來', '👈 Drag closer'), Lg.vx + 12, (Lg.top + Lg.bot) / 2, { size: narrow ? 12 : 14, align: 'left', color: '#ffe066' }); ctx.globalAlpha = 1; }
    // 右邊：讀數
    const rx = Lg.rx + 4, fs = narrow ? 12 : 15; let y = Lg.y0 + 50;
    const line = (str, col = '#e8f1f8', sz = fs) => { fit(str, rx + Lg.rw / 2, y, Lg.rw - 6, { size: sz, color: col }); y += sz + 12; };
    line(s.dir === 'counter' ? T('流向：反方向 ⬇⬆', 'Flow: opposite ⬇⬆') : T('流向：同方向 ⬇⬇', 'Flow: same way ⬇⬇'), '#fff3d6');
    line(s.gap === 0 ? T('距離：離很遠', 'Gap: far apart') : s.gap === 3 ? T('距離：貼在一起', 'Gap: touching') : T('距離：近一點了', 'Gap: closer'));
    line(T(`流到腳的血：${Math.round(P.footIn)}°C`, `Blood to the feet: ${Math.round(P.footIn)}°C`));
    line(T(`帶回身體：${Math.round(s.eps * 100)}%`, `Heat carried back: ${Math.round(s.eps * 100)}%`), s.eps >= 0.8 ? '#7dffa0' : '#ffd0b0', fs + 3);
    const bx = rx + 6, bw = Lg.rw - 16;
    ctx.fillStyle = '#1b2738'; rrect(bx, y - 6, bw, 14, 7); ctx.fill();
    ctx.fillStyle = s.eps >= 0.8 ? '#5be28a' : '#ff8a3d'; rrect(bx, y - 6, Math.max(6, bw * s.eps), 14, 7); ctx.fill();
    y += 22;
    if (s.dir !== 'counter' && s.gap === 3) line(T('同方向最多只換一半！', 'Same way: half at most!'), '#ffe066');
    // 按鈕
    const btn = (b, str, col) => { ctx.fillStyle = col; rrect(b.x, b.y, b.w, b.h, 12); ctx.fill(); fit(str, b.x + b.w / 2, b.y + b.h / 2 + 1, b.w - 12, { size: narrow ? 13 : 16, color: '#1a1206', outline: null }); };
    btn(Lg.flip, T('🔁 換流的方向', '🔁 Flip the flow'), '#94dfe1');
    btn(Lg.ok, s.eps >= 0.8 ? T('✓ 好了，回去抱團', '✓ Done, back to the huddle') : T('先回去', 'Back for now'), s.eps >= 0.8 ? '#7dffa0' : '#c9d6e2');
  }
  const inBox = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

  // ---------- 第 4 關：潛水 ----------
  const SWV = { surf: 0, dpu: 1, sx: 1, mx: 0, cam: 0 };
  function swview() {
    SWV.surf = ch * 0.24; SWV.dpu = (ch - SWV.surf - 14) / 100; SWV.sx = cw / (narrow ? 120 : 150); SWV.mx = cw * 0.3;
    SWV.cam = cg.s.x;
  }
  const sxw = (x) => SWV.mx + (x - SWV.cam) * SWV.sx;
  const syw = (y) => SWV.surf + y * SWV.dpu;
  const bubbleBtn = () => ({ x: cw - 52, y: ch - 74, r: narrow ? 36 : 40 });
  function swimEvents() {
    const s = cg.s; if (!s.ev.length) return;
    const mx = sxw(s.x), my = syw(s.y);
    for (const e of s.ev) {
      if (e === 'air') { pop(700, 0.08); floatText(T('🫧 羽毛吸飽空氣了', '🫧 Feathers full of air'), mx + 40, SWV.surf - 20); }
      else if (e === 'noair') { wrongSnd(); floatText(T('沒有空氣了！先回水面', 'No air! Go up to the surface'), cw / 2, ch * 0.3); }
      else if (e === 'notup') { wrongSnd(); floatText(T('⬆ 要往上游才有用！', '⬆ Only works swimming up!'), cw / 2, ch * 0.3); }
      else if (e === 'boost') { bubbles(); whoosh(); buzz(40); for (let i = 0; i < 40; i++) puff(mx + rnd(-30, 10), my + rnd(-10, 10), rnd(-260, -80), rnd(-40, 40), 'bubble', rnd(1.5, 4), rnd(0.5, 1.2)); }
      else if (e === 'fish') { gulp(); floatText(T(`🐟 ${s.fishN} 條！`, `🐟 ${s.fishN} fish!`), mx, my - 40); for (let i = 0; i < 8; i++) puff(mx + 20, my, rnd(-80, 80), rnd(-80, 80), 'spark', 2, 0.4, '#e6fbff'); }
      else if (e === 'warn') { roar(); buzz([40, 30, 40]); floatText(T('🦭 豹斑海豹來了！', '🦭 Leopard seal coming!'), cw / 2, ch * 0.3, true); }
      else if (e === 'seal') { roar(); shake = 0.2; }
      else if (e === 'escape') { ding(); floatText(T('💨 甩掉了！', '💨 Got away!'), cw / 2, ch * 0.3); }
      else if (e === 'bonk') { tone('sine', 120, 60, 0.25, 0.18); shake = 0.35; buzz(80); floatText(T('💥 咚！要帶著氣泡衝上去', '💥 Bonk! Boost up to leap'), cw / 2, ch * 0.3); }
      else if (e === 'leap') { splash(); for (let i = 0; i < 30; i++) puff(mx, SWV.surf, rnd(-150, 150), rnd(-380, -120), 'splash', rnd(2, 4), rnd(0.5, 1)); }
    }
    s.ev = [];
  }
  function drawSwim() {
    const s = cg.s, Lv = lvNow(), surf = SWV.surf, E = M.SW.EDGE, cliff = ch * 0.07;
    // 天空（春天的黃昏）
    const g = ctx.createLinearGradient(0, 0, 0, surf); g.addColorStop(0, '#2a3f6a'); g.addColorStop(1, '#f0b98a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, surf);
    for (let i = 0; i < 4; i++) { const bx = ((i * 0.31 + 0.1) * cw - (SWV.cam * SWV.sx * 0.15)) % (cw + 200); const x = bx < -100 ? bx + cw + 200 : bx; ctx.fillStyle = 'rgba(230,240,250,.85)'; ctx.beginPath(); ctx.moveTo(x - 40, surf); ctx.lineTo(x - 10, surf - 26 - i * 5); ctx.lineTo(x + 30, surf - 14); ctx.lineTo(x + 50, surf); ctx.closePath(); ctx.fill(); }
    // 海
    const wg = ctx.createLinearGradient(0, surf, 0, ch); wg.addColorStop(0, '#1d6f9a'); wg.addColorStop(1, '#06203a');
    ctx.fillStyle = wg; ctx.fillRect(0, surf, cw, ch - surf);
    ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff';
    for (let i = 0; i < 5; i++) { const x = ((i * 173 - SWV.cam * SWV.sx * 0.5) % (cw + 200) + cw + 200) % (cw + 200) - 100; ctx.beginPath(); ctx.moveTo(x, surf); ctx.lineTo(x + 40, surf); ctx.lineTo(x + 140, ch); ctx.lineTo(x + 60, ch); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // 浮冰的邊緣、等在冰上的爸爸和寶寶
    const ex = sxw(E);
    if (ex < cw + 40) {
      ctx.fillStyle = '#e8f4fb'; ctx.beginPath(); ctx.moveTo(ex, surf - cliff); ctx.lineTo(cw + 10, surf - cliff); ctx.lineTo(cw + 10, syw(12)); ctx.lineTo(ex + 30, syw(12)); ctx.lineTo(ex - 6, syw(4)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(160,200,230,.6)'; ctx.fillRect(ex, surf, cw + 10 - ex, 6);
      peng(ex + 70, surf - cliff, narrow ? 15 : 20, { egg: false });
      peng(ex + 100, surf - cliff, narrow ? 8 : 11, { kind: 'little', face: -1 });
      if (cg.stage === 'play' && s.x > E - 140) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 6); text(T('⬆🫧 衝上去跳！', '⬆🫧 Boost & leap!'), ex - 10, surf - cliff - 16, { size: narrow ? 12 : 15, color: '#ffe066', align: 'right' }); ctx.globalAlpha = 1; }
    }
    // 水面線
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= Math.min(cw, ex); x += 12) { const y = surf + Math.sin(x * 0.05 + time * 2) * 2; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
    // 魚
    for (const f of s.fish) if (!f.got) fish(sxw(f.x), syw(f.y + Math.sin(f.ph * 1.7) * 4), narrow ? 9 : 12, f.ph + time);
    // 豹斑海豹
    const q = s.seal, ss = narrow ? 10 : 14;
    if (q.phase === 'warn') { const a = 0.4 + 0.4 * Math.sin(time * 10); ctx.fillStyle = `rgba(0,0,0,${a * 0.5})`; ctx.beginPath(); ctx.ellipse(30, syw(60), 60, 18, 0, 0, 7); ctx.fill(); text('❗', 30, syw(60) - 30, { size: 26, outline: null }); }
    else if (q.phase === 'chase' || q.phase === 'gone') seal(sxw(q.x), syw(q.y), ss, q.phase === 'chase' && s.x - q.x < 30);
    // 媽媽
    if (cg.stage === 'top' && cg.result === 'done') {
      const k = clamp(cg.endT / 0.9, 0, 1), x0 = sxw(E - 8), x1 = ex + 30, y1 = surf - cliff;
      if (k < 1) swimmer(lerp(x0, x1, k), lerp(surf, y1, k) - Math.sin(k * Math.PI) * ch * 0.18, narrow ? 10 : 14, -0.6 + k * 1.2, true);
      else { peng(x1, y1, narrow ? 15 : 20, {}); text('🐟', x1 + 24, y1 - 30, { size: 22, outline: null }); }
    } else {
      const v = s.stun > 0 ? -12 : s.boost > 0 ? M.SW.BOOST_V : M.SW.V;
      const ang = clamp(Math.atan2(s.vy * SWV.dpu, v * SWV.sx), -1, 1);
      if (s.boost > 0 && Math.random() < 0.8) puff(sxw(s.x) - 20, syw(s.y) + rnd(-6, 6), rnd(-200, -60), rnd(-30, 30), 'bubble', rnd(1.5, 3.5), rnd(0.4, 0.9));
      if (s.boost > 0) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const y = syw(s.y) + (i - 1.5) * 8; ctx.beginPath(); ctx.moveTo(sxw(s.x) - 40 - i * 7, y); ctx.lineTo(sxw(s.x) - 80 - i * 10, y); ctx.stroke(); } }
      swimmer(sxw(s.x), syw(s.y), narrow ? 10 : 14, ang, s.boost > 0);
    }
  }
  function drawHudSwim() {
    const s = cg.s, Lv = lvNow();
    chip(`🐟 ${s.fishN}/${Lv.goal}${s.fishN >= Lv.goal ? ' ✓' : ''}`, 10, 10, { size: 14, color: s.fishN >= Lv.goal ? '#a8f5c4' : '#fff' });
    // 羽毛裡的空氣
    const bx = narrow ? 92 : 104;
    ctx.fillStyle = 'rgba(8,14,24,.72)'; rrect(bx, 10, 84, 24, 12); ctx.fill();
    for (let i = 0; i < 3; i++) { const k = clamp(s.charges - i, 0, 1); ctx.strokeStyle = '#e6fbff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(bx + 16 + i * 26, 22, 8, 0, 7); ctx.stroke(); if (k > 0) { ctx.fillStyle = `rgba(160,230,255,${0.3 + 0.6 * k})`; ctx.beginPath(); ctx.arc(bx + 16 + i * 26, 22, 8 * k, 0, 7); ctx.fill(); } }
    const left = Math.max(0, Math.ceil(Lv.dur - s.t));
    chip(`⏱️ ${left}${T('秒', 's')}`, cw - 62, 10, { align: 'right', size: 13, color: left < 15 ? '#ffb4a8' : '#fff' });
    if (cg.stage !== 'play' && cg.stage !== 'ready') return;   // 結束時不要蓋住冰上的一家人
    // 離冰邊多遠
    const pw = Math.min(cw - 40, 300), px = (cw - pw) / 2, py = 44, k = clamp(s.x / M.SW.EDGE, 0, 1);
    ctx.fillStyle = 'rgba(8,14,24,.6)'; rrect(px, py, pw, 10, 5); ctx.fill();
    ctx.fillStyle = '#94dfe1'; rrect(px, py, Math.max(6, pw * k), 10, 5); ctx.fill();
    text('🧊', px + pw + 10, py + 5, { size: 14, outline: null });
    // 氣泡按鈕（畫在畫面上）
    const b = bubbleBtn(), ready = s.charges >= 1 && s.vy < -5 && cg.stage === 'play';
    ctx.fillStyle = ready ? `rgba(120,220,255,${0.75 + 0.2 * Math.sin(time * 10)})` : 'rgba(8,14,24,.6)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e6fbff'; ctx.lineWidth = 2; ctx.stroke();
    text('🫧', b.x, b.y - 4, { size: b.r * 0.7, outline: null });
    text(ready ? T('現在！', 'Now!') : T('衝刺', 'Boost'), b.x, b.y + b.r * 0.55, { size: 11, color: ready ? '#08304a' : '#e6fbff', outline: null });
  }
  function drawHintSwim() {
    const s = cg.s;
    if (cg.stage === 'ready') { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4); text(T('👆 按住：往上游　放開：往下潛', '👆 Hold: swim up  Let go: dive'), cw / 2, ch - 38, { size: narrow ? 12.5 : 15, color: '#ffe066' }); ctx.globalAlpha = 1; return; }
    if (cg.stage !== 'play') return;
    let msg = null;
    if (s.seal.phase === 'chase') msg = s.charges >= 1 ? T('🦭 往上游，再按🫧衝刺！', '🦭 Swim up, then 🫧 boost!') : T('🦭 快去水面吸空氣！', '🦭 Get air at the surface!');
    else if (s.charges < 1) msg = T('⬆ 到水面吸氣，羽毛裝滿空氣', '⬆ Go up for air to fill your feathers');
    else if (s.fishN < lvNow().goal) msg = T('🐟 放開往下潛，去抓魚', '🐟 Let go to dive for fish');
    if (msg) text(msg, cw / 2 - 30, ch - 36, { size: narrow ? 12 : 15, color: '#ffe066' });
  }

  // ======================================================================
  // 玩法二：企鵝研究站（畫面用 1000×640 的座標，手機 620×640）
  // ======================================================================
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const NV = () => VIEW.w;
  function toView(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - vx) / vs, (e.clientY - r.top - vy) / vs]; }
  function resetStation(id) {
    if (id === 'stone') rs.stone = { n: 2, nb: 14, t: 0, busy: null, pecks: 0, steals: 0, trips: 0, lost: 0, sched: M.lookSchedule(7 + Math.floor(Math.random() * 1000)), done: false };
    if (id === 'sleep') rs.sl = { m: 0, closed: false, nap: 0, naps: 0, napSum: 0, longest: 0, sk: { ph: 'off', t: 0, next: 3.2 }, grabs: 0, scares: 0, done: false, deep: false };
    if (id === 'giant') rs.gi = { kid: 120, phase: 'set', i: 0, ans: {}, grow: 0, quiz: null, done: false, last: null };
  }
  STATIONS.forEach(resetStation);
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; if (rs.sl) rs.sl.closed = false; if (labDone[id]) resetStation(id); pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-pengheat-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  function summerBg(ground = 470) {
    const W0 = NV(), g = ctx.createLinearGradient(0, 0, 0, ground); g.addColorStop(0, '#9cc8ea'); g.addColorStop(1, '#dbeaf4');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W0, ground);
    ctx.fillStyle = '#b8cfe0'; ctx.beginPath(); ctx.moveTo(0, ground); for (let x = 0; x <= W0; x += 50) ctx.lineTo(x, ground - 60 - Math.sin(x * 0.01) * 30 - ((x * 7) % 23)); ctx.lineTo(W0, ground); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5b5550'; ctx.fillRect(0, ground, W0, VIEW.h - ground);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 90; i++) { ctx.beginPath(); ctx.arc((i * 71.3) % W0, ground + 6 + (i * 37.9) % (VIEW.h - ground - 8), 2 + (i % 3), 0, 7); ctx.fill(); }
  }

  // ---------- 偷石頭（阿德利企鵝） ----------
  function stonePos() { const W0 = NV(), n = W0 < 700; return { me: n ? 220 : 360, nb: n ? 470 : 720, beach: n ? 50 : 80, gy: 470 }; }
  function nest(x, gy, n, egg, wet) {
    const m = Math.min(n, 24), rows = Math.max(1, Math.ceil(m / 4)), h = (rows - 1) * 8;
    ctx.fillStyle = '#7a746c';
    for (let i = 0; i < m; i++) { const row = Math.floor(i / 4), col = i % 4; ctx.beginPath(); ctx.ellipse(x - 30 + col * 20 + (row % 2) * 8 - row * 2, gy + 8 - row * 8 - (i * 3 % 3), 11, 7, 0, 0, 7); ctx.fill(); }
    if (egg) { ctx.fillStyle = '#eef6e8'; ctx.beginPath(); ctx.ellipse(x, gy - h - 4, 11, 14, 0, 0, 7); ctx.fill(); if (wet) { ctx.fillStyle = 'rgba(90,170,230,.7)'; ctx.fillRect(x - 16, gy - 12, 32, 14); } }
    return gy + 4 - h;
  }
  function stoneAct(kind) {
    const st = rs.stone; if (!st || st.done || st.busy) return;
    ac();
    if (kind === 'steal') {
      const lk = M.lookAt(st.sched, st.t);
      if (lk.look || lk.turning) { st.busy = { kind: 'peck', t: 0.9, d: 0.9 }; st.pecks++; peck(); buzz([40, 30, 40]); shake = 0.25; floatText(T('😠 啄！被看到了', '😠 Peck! You were seen'), cw * 0.6, ch * 0.35); }
      else { st.busy = { kind: 'steal', t: M.STONE.STEAL_T, d: M.STONE.STEAL_T }; tick(); }
    } else { st.busy = { kind: 'beach', t: M.STONE.BEACH_T, d: M.STONE.BEACH_T, robbed: st.trips % 2 === 1 }; st.trips++; waddle(); }
    renderPanel();
  }
  function stepStone(dt) {
    const st = rs.stone; if (!st || st.done) return;
    st.t += dt;
    const b = st.busy; if (!b) return;
    const half = b.t > b.d / 2; b.t -= dt;
    if (b.kind === 'beach' && half && b.t <= b.d / 2 && b.robbed && st.n > 0) { st.n--; st.nb++; st.lost++; clack(); floatText(T('😱 不在家，被鄰居偷了一顆！', '😱 Away from home: the neighbour stole one!'), cw * 0.45, ch * 0.3); }
    if (b.t <= 0) {
      st.busy = null;
      if (b.kind === 'steal') { st.n++; st.nb = Math.max(0, st.nb - 1); st.steals++; clack(); floatText(T('🤫 偷到了！', '🤫 Got one!'), cw * 0.4, ch * 0.3); }
      else if (b.kind === 'beach') { st.n++; clack(); floatText(T('🪨 撿到一顆', '🪨 Found one'), cw * 0.4, ch * 0.3); }
      if (st.n >= M.STONE.GOAL) { st.done = true; setTimeout(() => labCard('stone'), 400); }
      renderPanel();
    }
  }
  function drawStone() {
    const st = rs.stone, P = stonePos(), gy = P.gy, W0 = NV(); summerBg(gy - 20);
    // 海邊
    ctx.fillStyle = '#3a6f9a'; ctx.fillRect(0, gy - 20, P.beach + 50, VIEW.h); ctx.fillStyle = '#7a746c';
    for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.ellipse(P.beach - 20 + (i % 5) * 14, gy + 80 + Math.floor(i / 5) * 14, 7, 5, 0, 0, 7); ctx.fill(); }
    vtext(T('🏖️ 海邊（好遠）', '🏖️ Beach (far)'), P.beach + 20, gy + 130, { size: W0 < 700 ? 18 : 20, color: '#fff' });
    // 融雪水
    ctx.fillStyle = 'rgba(90,170,230,.45)'; ctx.fillRect(P.beach + 50, gy - 6, W0, 14);
    vtext(T('融雪水', 'Meltwater'), W0 - 70, gy + 30, { size: 16, color: '#cfe6f8' });
    // 巢
    const myTop = nest(P.me, gy, st.n, true, st.n < 7), nbTop = nest(P.nb, gy, st.nb, true, false);
    const b = st.busy;
    // 我：在巢上，或去海邊，或伸長脖子去偷
    let mx = P.me, my = myTop - 6, face = 1;
    if (b && b.kind === 'beach') { const k = 1 - b.t / b.d, out = k < 0.5 ? k * 2 : (1 - k) * 2; mx = lerp(P.me, P.beach + 40, out); my = lerp(myTop - 6, gy + 60, out); face = k < 0.5 ? -1 : 1; }
    if (b && (b.kind === 'steal' || b.kind === 'peck')) { const k = 1 - b.t / b.d, out = Math.sin(k * Math.PI); mx = lerp(P.me, P.nb - 80, out * (b.kind === 'peck' ? 0.7 : 1)); }
    peng(mx, my, 44, { kind: 'adelie', face, walk: b && b.kind === 'beach' ? time * 10 : undefined, tilt: b && b.kind === 'peck' ? Math.sin(time * 30) * 0.1 : 0 });
    if (b && b.kind === 'steal') { ctx.fillStyle = '#7a746c'; ctx.beginPath(); ctx.ellipse(mx + 36, my - 70, 9, 6, 0, 0, 7); ctx.fill(); }
    // 鄰居：看著你，或轉頭整理羽毛
    const lk = M.lookAt(st.sched, st.t);
    const nf = lk.look ? -1 : lk.turning ? Math.sin(time * 20) * 0.6 : 1;
    peng(P.nb, nbTop - 6, 44, { kind: 'adelie', face: nf, tilt: !lk.look && !lk.turning ? 0.25 : 0 });
    vtext(lk.look ? '👀' : lk.turning ? '❗' : '💤', P.nb + 46, nbTop - 120, { size: 34, outline: null });
    vtext(lk.look ? T('鄰居在看！', 'Watching!') : lk.turning ? T('要轉回來了！', 'Turning back!') : T('在整理羽毛', 'Preening'), P.nb, nbTop - 160, { size: 20, color: lk.look ? '#ffb4a8' : lk.turning ? '#ffe066' : '#a8f5c4' });
    // 計數
    vtext(T(`你的石頭 ${st.n} / ${M.STONE.GOAL}`, `Your stones ${st.n} / ${M.STONE.GOAL}`), P.me, 40, { size: 26, color: '#08304a', outline: 'rgba(255,255,255,.9)' });
    if (st.n < 7) vtext(T('蛋泡在融雪水裡！堆高一點', 'Egg in meltwater! Build higher'), P.me, 76, { size: 18, color: '#08304a', outline: 'rgba(255,255,255,.9)' });
    else vtext(T('✓ 蛋墊高了，不會泡水', '✓ Egg is high and dry'), P.me, 76, { size: 18, color: '#0a5a2a', outline: 'rgba(255,255,255,.9)' });
    vtext(T(`鄰居 ${st.nb}`, `Neighbour ${st.nb}`), P.nb - (NV() < 700 ? 40 : 0), NV() < 700 ? 84 : 40, { size: 22, color: '#08304a', outline: 'rgba(255,255,255,.9)' });
  }

  // ---------- 一天一萬次瞌睡（頰帶企鵝） ----------
  function napSet(on) {
    const sl = rs.sl; if (!sl || sl.done) return;
    if (on && !sl.closed) { ac(); sl.closed = true; sl.nap = 0; snore(); }
    else if (!on && sl.closed) { sl.closed = false; sl.naps++; sl.napSum += sl.nap; sl.longest = Math.max(sl.longest, sl.nap); pop(700, 0.06); }
  }
  function stepSleep(dt) {
    const sl = rs.sl; if (!sl || sl.done) return;
    if (sl.closed) {
      sl.nap += dt; sl.m = Math.min(100, sl.m + M.SLEEP.FILL * dt);
      if (Math.floor(sl.nap * 1.2) !== Math.floor((sl.nap - dt) * 1.2)) snore();
      if (sl.nap > M.SLEEP.DEEP && !sl.deep) { sl.deep = true; floatText(T('💤 睡太熟了！', '💤 Too deeply asleep!'), cw / 2, ch * 0.3); if (sl.sk.ph === 'off') { sl.sk.ph = 'warn'; sl.sk.t = 0.8; skuaCry(); } }
    } else sl.deep = false;
    const k = sl.sk; k.t += dt;
    if (k.ph === 'off' && k.t >= k.next) { k.ph = 'warn'; k.t = 0; skuaCry(); }
    else if (k.ph === 'warn' && k.t >= M.SLEEP.SKUA_WARN) {
      k.t = 0;
      if (sl.closed) { k.ph = 'grab'; sl.grabs++; sl.m = Math.max(0, sl.m - 25); wrongSnd(); shake = 0.3; floatText(T('🦅 賊鷗來偷蛋！快睜眼！', '🦅 A skua grabs at the egg! Open your eyes!'), cw / 2, ch * 0.3); }
      else { k.ph = 'flee'; sl.scares++; ding(); floatText(T('😤 瞪走了！', '😤 Scared it off!'), cw / 2, ch * 0.3); }
    } else if (k.ph === 'grab' && k.t >= 1.2) { k.ph = 'flee'; k.t = 0; }
    else if (k.ph === 'flee' && k.t >= 1.4) { k.ph = 'off'; k.t = 0; k.next = 2.5 + Math.random() * 3.5; }
    if (sl.m >= 100) { if (sl.closed) napSet(false); sl.done = true; setTimeout(() => labCard('sleep'), 300); renderPanel(); }
  }
  function drawSleep() {
    const sl = rs.sl, W0 = NV(), gy = 500, cx = W0 / 2; summerBg(gy - 30);
    const top = nest(cx, gy, 12, true, false);
    peng(cx, top + 2, 70, { kind: 'chinstrap', eyes: sl.closed ? 'shut' : 'open', tilt: sl.closed ? Math.sin(time * 1.5) * 0.05 : 0 });
    if (sl.closed) { for (let i = 0; i < 3; i++) { const ph = (time * 0.6 + i / 3) % 1; ctx.globalAlpha = 1 - ph; vtext('z', cx + 60 + ph * 50, gy - 250 - ph * 70, { size: 20 + i * 6, color: '#fff' }); } ctx.globalAlpha = 1; }
    // 這一次瞌睡的計時圈（超過 4 秒變紅）
    if (sl.closed) { const k = clamp(sl.nap / M.SLEEP.DEEP, 0, 1); ctx.strokeStyle = k < 1 ? mix('#7dffa0', '#ffd34d', k) : '#ff5a3d'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, gy - 205, 52, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); vtext(`${sl.nap.toFixed(1)} ${T('秒', 's')}`, cx, gy - 280, { size: 22, color: k < 1 ? '#fff' : '#ffb4a8' }); }
    // 賊鷗
    const k = sl.sk;
    if (k.ph === 'warn') { const p = k.t / M.SLEEP.SKUA_WARN, x = lerp(W0 + 60, cx + 90, p), y = lerp(80, gy - 160, p * p); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, gy + 20, 40, 10, 0, 0, 7); ctx.fill(); skua(x, y, 40, time * 14); vtext(T('嘎！', 'Kaa!'), x, y - 50, { size: 24, color: '#fff' }); }
    else if (k.ph === 'grab') { skua(cx + 70, gy - 120, 40, time * 20); }
    else if (k.ph === 'flee') { const p = k.t / 1.4; skua(lerp(cx + 90, W0 + 80, p), lerp(gy - 160, 40, p), 40, time * 18); }
    // 閉眼時畫面變暗
    if (sl.closed) { ctx.fillStyle = 'rgba(5,10,25,.45)'; ctx.fillRect(0, 0, W0, VIEW.h); }
    // 睡眠條
    const bw = Math.min(W0 - 80, 600), bx = (W0 - bw) / 2;
    ctx.fillStyle = 'rgba(8,14,24,.8)'; rrect(bx - 10, 16, bw + 20, 70, 16); ctx.fill();
    ctx.fillStyle = '#1b2738'; rrect(bx, 56, bw, 18, 9); ctx.fill();
    ctx.fillStyle = '#b9a6ff'; rrect(bx, 56, Math.max(8, bw * sl.m / 100), 18, 9); ctx.fill();
    const avg = sl.naps ? sl.napSum / sl.naps : 0;
    fit(T(`😴 睡飽 ${Math.round(sl.m)}%　·　瞌睡 ${sl.naps} 次${sl.naps ? `，平均 ${avg.toFixed(1)} 秒` : ''}`, `😴 Sleep ${Math.round(sl.m)}%  ·  ${sl.naps} naps${sl.naps ? `, avg ${avg.toFixed(1)} s` : ''}`), W0 / 2, 36, bw, { size: 20, color: '#fff3d6' });
  }

  // ---------- 史前巨企鵝比身高 ----------
  const GY = 590, PXCM = 2.45;
  function giantSet(cm) { const g = rs.gi; if (!g || g.phase !== 'set') return; g.kid = clamp(Math.round(cm / 5) * 5, M.KID_MIN, M.KID_MAX); tick(); renderPanel(); }
  function giantOk() { const g = rs.gi; if (!g || g.phase !== 'set') return; g.phase = 'ask'; pop(700, 0.1); renderPanel(); }
  function giantAnswer(taller) {
    const g = rs.gi; if (!g || g.phase !== 'ask') return;
    const P = M.GIANTS[g.i], right = M.tallerThan(P.cm, g.kid) === taller;
    g.ans[P.id] = right; g.phase = 'reveal'; g.grow = 0; g.last = right;
    if (right) ding(); else wrongSnd();
    renderPanel();
  }
  function giantNext() { const g = rs.gi; if (!g || g.phase !== 'reveal') return; g.i++; g.phase = g.i >= M.GIANTS.length ? 'quiz' : 'ask'; pop(600, 0.08); renderPanel(); }
  function giantQuiz(i) { const g = rs.gi; if (!g || g.phase !== 'quiz' || g.quiz === 0) return; g.quiz = i; if (i === 0) { g.done = true; setTimeout(() => labCard('giant'), 300); } else wrongSnd(); renderPanel(); }
  function kidFigure(x, cm) {
    const h = cm * PXCM, top = GY - h, hr = h * 0.09;
    ctx.fillStyle = '#3a6fd8'; ctx.fillRect(x - h * 0.06, GY - h * 0.47, h * 0.05, h * 0.47); ctx.fillRect(x + h * 0.01, GY - h * 0.47, h * 0.05, h * 0.47);
    ctx.fillStyle = '#ff8a3d'; rrect(x - h * 0.11, top + hr * 2, h * 0.22, h * 0.36, 10); ctx.fill();
    ctx.strokeStyle = '#f0c8a0'; ctx.lineWidth = h * 0.04; ctx.lineCap = 'round'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * h * 0.1, top + hr * 2.4); ctx.lineTo(x + k * h * 0.16, top + hr * 2 + h * 0.3); ctx.stroke(); }
    ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(x, top + hr, hr, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2416'; ctx.beginPath(); ctx.arc(x, top + hr * 0.8, hr, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#1a1a1a'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(x + k * hr * 0.4, top + hr * 1.1, hr * 0.12, 0, 7); ctx.fill(); }
  }
  function drawGiant() {
    const g = rs.gi, W0 = NV(), n = W0 < 700;
    const bg = ctx.createLinearGradient(0, 0, 0, GY); bg.addColorStop(0, '#16324f'); bg.addColorStop(1, '#2d5878'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W0, GY);
    ctx.fillStyle = '#d9c9a8'; ctx.fillRect(0, GY, W0, VIEW.h - GY);
    // 尺
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, GY - 200 * PXCM, 56, 200 * PXCM);
    for (let cm = 0; cm <= 200; cm += 10) { const y = GY - cm * PXCM; ctx.fillStyle = '#cfe3f1'; ctx.fillRect(40, y - 1, cm % 50 ? 10 : 16, 2); if (cm % 50 === 0) vtext(`${cm}`, 22, y, { size: 15, color: '#cfe3f1' }); }
    const kx = n ? 120 : 170; kidFigure(kx, g.kid);
    ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,214,106,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(56, GY - g.kid * PXCM); ctx.lineTo(W0, GY - g.kid * PXCM); ctx.stroke(); ctx.setLineDash([]);
    vtext(T(`你 ${g.kid} 公分`, `You ${g.kid} cm`), kx, GY + 24, { size: 18, color: '#3a2416', outline: null });
    // 企鵝一隻一隻排過來
    const slot = n ? 112 : 190, x0 = n ? 230 : 330;
    M.GIANTS.forEach((P, i) => {
      if (i > g.i || (i === g.i && g.phase === 'set')) return;
      const x = x0 + i * slot, shown = i < g.i || g.phase === 'reveal' || g.phase === 'quiz';
      if (!shown) { ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(x - slot * 0.4, GY - 470, slot * 0.8, 470, 16); ctx.fill(); vtext('?', x, GY - 240, { size: 80, color: 'rgba(255,255,255,.6)' }); vtext(L(GIANT_TEXT[P.id].name), x, GY + 24, { size: n ? 14 : 17, color: '#3a2416', outline: null }); return; }
      const k = i === g.i && g.phase === 'reveal' ? clamp(g.grow / 0.8, 0, 1) : 1, h = P.cm * PXCM * k, s = h / 1.9;
      const sx = Math.min(1, (slot * 0.9) / Math.max(1, 1.7 * s));
      ctx.save(); ctx.translate(x, GY); ctx.scale(sx, 1); peng(0, 0, s, { kind: P.id === 'kumimanu' ? 'kumimanu' : P.id === 'adelie' ? 'adelie' : P.id === 'little' ? 'little' : 'emperor' }); ctx.restore();
      vtext(`${P.cm} ${T('公分', 'cm')}`, x, GY - h - 18, { size: n ? 16 : 20, color: '#fff3d6' });
      fit(L(GIANT_TEXT[P.id].name), x, GY + 24, slot - 6, { size: n ? 14 : 17, color: '#3a2416', outline: null });
      if (g.ans[P.id] !== undefined) vtext(g.ans[P.id] ? '✓' : '✗', x + slot * 0.32, GY - h - 18, { size: 22, color: g.ans[P.id] ? '#7dffa0' : '#ff8a6a' });
    });
    if (g.phase === 'set') vtext(T('👆 上下拖，設定你的身高', '👆 Drag up or down to set your height'), W0 / 2 + 60, 60, { size: 22, color: '#ffe066' });
  }

  // ---------- 畫玩法一 ----------
  function drawGame(dt) {
    screen();
    const shx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(shx, shy);
    if (isSwim()) { swview(); drawSwim(); } else { hview(dt); drawHuddle(dt); }
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    if (isSwim()) { drawHudSwim(); drawHintSwim(); }
    else {
      drawHudHuddle(); drawHintHuddle();
      if ((cg.stage === 'top' || cg.stage === 'fail') && !cg.demo) drawFairness();
      if (cg.legOpen) drawLegOverlay();
    }
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.42)'; ctx.fillRect(0, 0, cw, ch);
      fit(`${LEVEL_TEXT[lvNow().id].ico} ${L(LEVEL_TEXT[lvNow().id].name)}`, cw / 2, ch * 0.36, cw - 30, { size: narrow ? 21 : 30, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.36 + (narrow ? 30 : 40), { size: narrow ? 13 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 隊長說的話 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? demoDoneTalk() : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：擠在一起的危機！', ' You got a <b>collector card</b>: danger in a crowd!') : ''}`;
    if (cg.demo) return lv.swim ? T('看隊長示範：放開往下潛抓魚，<b>往上游的時候</b>才按氣泡衝刺，最後帶著氣泡衝出水面跳上冰。', 'Watch the Captain: let go to dive for fish, press boost only <b>while swimming up</b>, and finally burst out of the water onto the ice.') : lv.leg && cg.legOpen ? T('看隊長示範：先把靜脈<b>拖到動脈旁邊</b>，再把它<b>反過來流</b>。', 'Watch the Captain: first <b>drag the vein next to the artery</b>, then <b>flip its flow</b>.') : T('看隊長示範：<b>被風吹到、變藍</b>的外圈企鵝先換到背風處，大家輪流。', 'Watch the Captain: the outside penguins that are <b>hit by the wind and turning blue</b> move to the sheltered side first, and everyone takes turns.');
    if (lv.swim) {
      if (s.seal.phase === 'chase') return s.charges >= 1 ? T('<b>豹斑海豹在後面！</b>按住往上游，<b>一邊往上一邊按「🫧 氣泡衝刺」</b>：羽毛放出一層小氣泡，阻力變小，一下子衝好快！', '<b>A leopard seal is behind you!</b> Hold to swim up and, <b>while rising, press “🫧 Bubble boost”</b>: your feathers release a layer of tiny bubbles, drag drops and you shoot ahead!') : T('<b>羽毛裡沒空氣了！</b>快游到水面吸一口氣，羽毛才會再裝滿空氣。', '<b>No air left in your feathers!</b> Get to the surface quickly to breathe and fill them up again.');
      if (s.x > M.SW.EDGE - 140) return s.fishN >= lv.goal ? T('<b>冰就在前面！</b>先<b>潛深一點</b>，再按住往上游、按「🫧 氣泡衝刺」，帶著速度<b>衝出水面跳上冰</b>！', '<b>The ice is just ahead!</b> First <b>dive a little deeper</b>, then hold to swim up and press “🫧 Bubble boost” to <b>burst out of the water onto the ice</b>!') : T(`<b>魚還不夠！</b>還要 ${lv.goal - s.fishN} 條，快抓！`, `<b>Not enough fish!</b> ${lv.goal - s.fishN} more, quick!`);
      if (s.charges < 1) return T('氣泡用完了。游到<b>水面</b>吸氣，羽毛會重新裝滿空氣。', 'Out of bubbles. Swim to the <b>surface</b> to breathe and refill your feathers with air.');
      return T(`<b>放開</b>往下潛去抓魚（${s.fishN}/${lv.goal}），<b>按住</b>往上游。氣泡衝刺要留著逃命用！`, `<b>Let go</b> to dive for fish (${s.fishN}/${lv.goal}) and <b>hold</b> to swim up. Save your bubble boosts for escaping!`);
    }
    if (cg.legOpen) {
      if (s.gap < 3) return T('<b>把藍色的靜脈拖到紅色的動脈旁邊！</b>靠得越近，熱越容易從暖的血跳到冷的血。', '<b>Drag the blue vein next to the red artery!</b> The closer they are, the more easily heat jumps from the warm blood to the cold blood.');
      if (s.dir !== 'counter') return T('<b>貼在一起了，可是只換到一半！</b>同方向流，兩條血很快變一樣溫，就換不動了。按「🔁 換流的方向」試試看。', '<b>They touch, but only half the heat is swapped!</b> Flowing the same way, both bloods soon reach the same temperature and stop swapping. Press “🔁 Flip the flow” and see.') ;
      return T('<b>反方向流！</b>往下的暖血一路都碰到更冷的回流血，熱一路被<b>帶回身體</b>，流到腳的血已經很冷，腳就不太漏熱。按「✓ 好了」回去抱團。', '<b>Opposite flows!</b> All the way down, the warm blood meets even colder blood coming back, so heat keeps being <b>carried back to the body</b>. The blood reaching the feet is already cold, so the feet barely leak heat. Press “✓ Done” to get back to the huddle.');
    }
    if (s.eggOut) return T('<b>蛋滾到冰上了！</b>快點那顆蛋（或按「🥚 撿回蛋」）。一次太多隻一起走，就會像塞車一樣撞在一起。', '<b>An egg rolled onto the ice!</b> Tap the egg quickly (or press “🥚 Save the egg”). When too many walk at once, they bump into each other like a traffic jam.');
    if (lv.leg && s.eps < 0.8) return T('<b>腳在漏熱！</b>大家越來越冷了。點右下角的<b>🦶 腳</b>（或「🦶 調整腳的血管」），時間會暫停。', '<b>Your feet are leaking heat!</b> Everyone is getting colder. Tap the <b>🦶 foot</b> at the bottom right (or “🦶 Adjust the leg vessels”); time pauses while you do.');
    if (s.warned) return T('<b>風要轉向了！</b>看黃色箭頭：風從那邊來，那一邊就會變成新的<b>迎風外圈</b>。', '<b>The wind is about to turn!</b> Look at the yellow arrow: the side it comes from will be the new <b>windy outside</b>.');
    if (lv.wave && M.holes(s).length) return T('<b>中間有洞！</b>冷風從洞灌進去。按「🌊 一起踏小碎步」（或點洞），下風那一排一起往前挪一小步，把洞補起來，就像研究裡看到的波浪。', '<b>There is a hole!</b> Cold wind blows into it. Press “🌊 Shuffle together” (or tap the hole) and the row downwind steps forward to close it, like the waves seen in the study.');
    if (lv.hot && s.peng.some((p) => p.T > 90)) return T('<b>中間有企鵝快熱昏了（橘色）！</b>抱團中間可以熱到流汗。太熱的會自己擠出去，留下一個洞。', '<b>Someone in the middle is overheating (orange)!</b> The centre of a huddle can get really hot. Penguins that get too hot push their way out, leaving a hole.');
    if (lv.egg && s.peng.filter((p) => p.walk).length >= M.WALK_MAX) return T('<b>已經有兩隻在走了。</b>等牠們走到再點下一隻，不然會撞在一起、蛋滾出去。', '<b>Two are already walking.</b> Wait until they arrive before tapping another, or they will bump and an egg will roll off.');
    if (s.peng.some((p) => p.T < 30)) return T('<b>藍色的企鵝好冷！</b>牠們站在<b>迎風</b>那一邊。點牠，牠會沿著旁邊走到<b>背風</b>的那一邊。', '<b>The blue penguins are freezing!</b> They are on the <b>windy</b> side. Tap one and it walks along the edge to the <b>sheltered</b> side.');
    return T('看風從哪裡吹來：<b>迎風的外圈</b>散熱最快、<b>中間</b>最暖。外圈的換到背風處，大家<b>輪流</b>。', 'See where the wind comes from: the <b>windy outside</b> loses heat fastest, the <b>middle</b> is warmest. Move outside penguins to the sheltered side so everyone <b>takes turns</b>.');
  }
  function demoDoneTalk() { return isSwim() ? T('看到了嗎？<b>往上游的時候</b>放氣泡，才衝得快。換你！', 'See? Release bubbles <b>while swimming up</b> to go fast. Your turn!') : T('看到了嗎？<b>被風吹到的外圈</b>一隻一隻換到背風處，整團慢慢往下風走，大家都輪到中間。換你！', 'See? The <b>windy outside</b> penguins move to the sheltered side one by one, the whole huddle drifts downwind and everyone gets a turn in the middle. Your turn!'); }
  function clearTalk(id) {
    return {
      turns: T('<b>撐過暴風雪了！</b>看下面的長條：每隻吹到的冷都差不多。換位置<b>不會變出熱</b>，熱都是每隻企鵝自己身體做的；<b>輪流</b>站外圈，是讓大家平均分擔冷。', '<b>You survived the blizzard!</b> Look at the bars below: each penguin took about the same cold. Changing places <b>does not create heat</b>; it all comes from the penguins’ own bodies. <b>Taking turns</b> outside just shares the cold fairly.'),
      feet: T('<b>過關！</b>兩條血管<b>貼在一起、反方向流</b>，暖血的熱一路被回流的冷血帶回身體。腳只比冰溫暖一點點，就不太漏熱。血管沒有製造熱，只是把熱<b>帶回去</b>。', '<b>Level cleared!</b> With the vessels <b>touching and flowing in opposite directions</b>, heat from the warm blood keeps being carried back to the body by the cold returning blood. The feet stay only a little warmer than the ice and hardly leak heat. The vessels make no heat; they only <b>bring it back</b>.'),
      storm: T('<b>蛋都平安！</b>真的帝王企鵝爸爸把蛋放在腳上、蓋著肚子的皮，<b>小碎步</b>慢慢走。風轉向時，新的迎風那一邊要先換人。', '<b>Every egg is safe!</b> Real emperor dads keep the egg on their feet under a fold of belly skin and move in tiny <b>shuffling steps</b>. When the wind turns, the new windy side needs to swap first.'),
      swim: T('<b>跳上冰了！</b>帝王企鵝潛水前<b>羽毛裡藏著空氣</b>，往上游時放出一層小氣泡，科學家認為這能讓水的<b>阻力變小</b>，衝得更快、跳得更高，也甩掉等在冰邊的豹斑海豹。', '<b>You leapt onto the ice!</b> Emperor penguins <b>trap air in their feathers</b> before diving and release a layer of tiny bubbles as they rise. Scientists think this <b>reduces drag</b> so they go faster, jump higher and escape the leopard seals waiting at the edge.'),
      wave: T('<b>大抱團撐過冬天了！</b>2013 年 Gerum 等人發現：抱團裡任何一隻往前踏<b>一小步</b>，旁邊的就跟著挪，像<b>波浪</b>一樣傳過去，就像塞車時車子一台接一台往前。這樣大家擠得緊、又能慢慢移動、輪流換位置。', '<b>The big huddle survived the winter!</b> In 2013, Gerum and colleagues found that when any penguin in a huddle takes <b>one small step</b>, its neighbours follow and the movement travels through like a <b>wave</b>, the way cars inch forward one after another in a traffic jam. That keeps the huddle tight while it slowly moves and the penguins swap places.'),
    }[id];
  }
  function fixTalk() {
    const r = cg.result, lv = lvNow();
    if (r === 'cold') return lv.leg && cg.s.eps < 0.8 ? T('改進：先點右下角的<b>🦶 腳</b>，把兩條血管<b>貼在一起、反方向流</b>，熱才不會從腳流走。', 'Fix: first tap the <b>🦶 foot</b> at the bottom right and make the vessels <b>touch and flow in opposite directions</b>, so heat stops draining out of the feet.') : T('改進：一看到<b>變藍</b>的企鵝就點牠，先換<b>被風吹到</b>的那一邊。風轉向時，新的迎風那邊要先換。', 'Fix: tap penguins as soon as they <b>turn blue</b>, starting with the side the <b>wind hits</b>. When the wind turns, swap the new windy side first.');
    if (r === 'egg') return T('改進：<b>一次最多兩隻一起走</b>；蛋滾出去了要在 4 秒內點它。', 'Fix: <b>no more than two walking at once</b>; if an egg rolls off, tap it within 4 seconds.');
    if (r === 'seal') return T('改進：一看到「❗」就<b>往上游</b>，一邊往上一邊按「🫧 氣泡衝刺」；羽毛沒空氣就先回水面吸氣。', 'Fix: when you see “❗”, <b>swim upwards</b> and press “🫧 Bubble boost” on the way up; if your feathers are empty, breathe at the surface first.');
    if (r === 'hungry') return T('改進：靠近冰之前，先<b>放開往下潛</b>，把 5 條魚抓滿。', 'Fix: before reaching the ice, <b>let go and dive</b> to catch all 5 fish.');
    return T('改進：抓滿魚就往冰的方向衝，先潛深一點，再往上衝、按氣泡衝刺跳上冰。', 'Fix: once you have the fish, head for the ice: dive a little, then rise, boost and leap.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'stone') {
      const s = rs.stone;
      if (s.done) return L(REC.stone.text);
      if (s.busy && s.busy.kind === 'peck') return T('<b>被啄了！</b>鄰居正在看。等牠<b>轉頭整理羽毛（💤）</b>再偷，看到「❗」就是要轉回來了。', '<b>Pecked!</b> The neighbour was watching. Wait until it <b>turns away to preen (💤)</b>; “❗” means it is about to look back.');
      if (s.lost) return T('<b>你去海邊的時候，鄰居偷了你的石頭！</b>阿德利企鵝的巢沒人顧，石頭就會被拿走。', '<b>While you were at the beach, the neighbour stole one of your stones!</b> Leave an Adélie nest alone and its stones get taken.');
      return T('你是<b>阿德利企鵝</b>，要堆 10 顆石頭把蛋墊高，雪融化時蛋才不會泡水。<b>去海邊撿</b>很慢；<b>偷鄰居的</b>很快，可是被看到會被啄！', 'You are an <b>Adélie penguin</b> and need 10 stones to lift your egg above the meltwater. <b>Fetching from the beach</b> is slow; <b>stealing from the neighbour</b> is fast, but you get pecked if it sees you!');
    }
    if (st === 'sleep') {
      const s = rs.sl;
      if (s.done) return `${T(`<b>睡飽了！</b>你打了 ${s.naps} 次瞌睡，平均 ${(s.naps ? s.napSum / s.naps : 0).toFixed(1)} 秒。`, `<b>Fully rested!</b> You took ${s.naps} naps, averaging ${(s.naps ? s.napSum / s.naps : 0).toFixed(1)} s.`)} ${L(REC.sleep.text)}`;
      if (s.sk.ph === 'grab') return T('<b>賊鷗來偷蛋了！</b>閉著眼睛就看不到牠。聽到「嘎！」就要<b>睜開眼睛</b>。', '<b>A skua is going for the egg!</b> With your eyes shut you cannot see it. When you hear “Kaa!”, <b>open your eyes</b>.');
      if (s.deep) return T('<b>睡太熟了！</b>一次閉眼太久，賊鷗就會趁機來。真的頰帶企鵝每次只睡<b>大約 4 秒</b>。', '<b>Too deeply asleep!</b> Shut your eyes too long and a skua takes its chance. Real chinstraps nap for only <b>about 4 seconds</b> at a time.');
      return T('你是孵蛋的<b>頰帶企鵝</b>，好想睡！<b>按住「😴 閉眼」</b>打瞌睡，睡眠條會變滿。可是偷蛋的<b>賊鷗</b>隨時會來：聽到「嘎！」就放開、睜眼瞪牠。', 'You are a <b>chinstrap penguin</b> guarding your egg, and so sleepy! <b>Hold “😴 Shut eyes”</b> to nap and fill the sleep bar. But egg-stealing <b>skuas</b> can come at any moment: when you hear “Kaa!”, let go and glare at it.');
    }
    const g = rs.gi;
    if (g.phase === 'set') return T('先量量你自己：<b>上下拖畫面</b>（或按 ▲▼）設定你的身高，再按「就是這麼高！」。', 'First measure yourself: <b>drag up or down</b> on the screen (or press ▲▼) to set your height, then press “That’s me!”.');
    if (g.phase === 'ask') return T(`<b>${L(GIANT_TEXT[M.GIANTS[g.i].id].name)}</b>比你高，還是比你矮？`, `Is the <b>${L(GIANT_TEXT[M.GIANTS[g.i].id].name)}</b> taller or shorter than you?`);
    if (g.phase === 'reveal') return `${g.last ? T('<b>猜對了！</b>', '<b>Right!</b>') : T('<b>猜錯了。</b>', '<b>Not quite.</b>')} ${L(GIANT_TEXT[M.GIANTS[g.i].id].fact)}`;
    if (g.quiz === 0) return L(REC.giant.text);
    if (g.quiz !== null) return T('不對喔：再想想企鵝的翅膀現在用來做什麼？', 'Not quite: think about what penguin wings are used for now.');
    return T('最後一題：企鵝<b>為什麼不會飛</b>？', 'Last question: <b>why can’t penguins fly</b>?');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('企鵝收集卡', 'Penguin cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRules(lv) {
    const id = M.level(lv).id;
    if (id === 'swim') return [T('一次就跳上冰（沒撞到冰牆）', 'Leapt on the first try (no bonk)'), T('抓到 8 條魚', 'Caught 8 fish')];
    const warm = T('沒有企鵝冷到發抖（都在 20 以上）', 'Nobody shivered (all stayed above 20)');
    return [warm, { turns: T('每一隻都輪流站過外圈', 'Every penguin took a turn outside'), feet: T('腳把 80% 以上的熱帶回身體', 'Feet carried back over 80% of the heat'), storm: T('蛋一次都沒掉', 'No egg ever fell'), wave: T('洞加起來不超過 8 秒', 'Holes lasted 8 s or less in total') }[id]];
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow(), dis = auto ? 'disabled' : '';
      let play = '';
      if (st === 'play' && Lv.swim) {
        play = `<div class="meters">
            <div class="meter"><span>🐟 ${T('抓到的魚', 'Fish')}</span><b id="m-a">0</b></div>
            <div class="meter"><span>🫧 ${T('羽毛裡的空氣', 'Air in feathers')}</span><b id="m-b">0</b></div>
            <div class="meter"><span>⏱️ ${T('剩下', 'Time left')}</span><b id="m-c">0</b></div>
            <div class="meter"><span>🧊 ${T('離冰邊', 'To the ice')}</span><b id="m-d" class="goal">-</b></div>
          </div>
          <div class="two-btn swim">
            <button class="pm hold" id="up" type="button" ${dis}><span class="big">⬆</span>${T('按住：往上游', 'Hold: swim up')}</button>
            <button class="cta" id="boost" type="button" ${dis}>🫧 ${T('氣泡衝刺', 'Bubble boost')}</button>
          </div>
          <p class="keys">${T('也可以按住畫面往上游、點右下角的 🫧。鍵盤：↑ 或空白鍵往上游、→ 或 B 氣泡衝刺', 'You can also hold the screen to swim up and tap the 🫧 at the bottom right. Keyboard: ↑ or Space to swim up, → or B to boost')}</p>`;
      } else if (st === 'play' && cg.legOpen) {
        play = `<div class="leg-btns">
            <button class="pm" id="legnear" type="button" ${dis}><span class="big">↔</span>${T('靠近一點', 'Closer')}</button>
            <button class="pm" id="legfar" type="button" ${dis}><span class="big">↕</span>${T('離遠一點', 'Further')}</button>
            <button class="pm" id="legflip" type="button" ${dis}><span class="big">🔁</span>${T('換流的方向', 'Flip flow')}</button>
          </div>
          <button class="cta next" id="legok" type="button" ${dis}>✓ ${T('好了，回去抱團', 'Done, back to the huddle')}</button>
          <p class="keys">${T('也可以直接在畫面上拖藍色的靜脈。鍵盤：← → 距離、R 換方向、Enter 好了', 'You can also drag the blue vein on the screen. Keyboard: ← → gap, R flip, Enter done')}</p>`;
      } else if (st === 'play') {
        play = `<div class="meters">
            <div class="meter"><span>❄️ ${T('暴風雪還有', 'Blizzard left')}</span><b id="m-a">0</b></div>
            <div class="meter"><span>🥶 ${T('最冷的企鵝', 'Coldest')}</span><b id="m-b">0</b></div>
            <div class="meter"><span>${Lv.leg ? `🦶 ${T('腳帶回的熱', 'Heat kept by feet')}` : `🥵 ${T('最熱的企鵝', 'Hottest')}`}</span><b id="m-c">0</b></div>
            <div class="meter"><span>${Lv.wave ? `🕳️ ${T('洞', 'Holes')}` : Lv.egg ? `🚶 ${T('走路中', 'Walking')}` : `🔁 ${T('換位置', 'Swaps')}`}</span><b id="m-d" class="goal">-</b></div>
          </div>
          <div class="acts">
            <button class="pm" id="cold" type="button" ${dis}><span class="big">🥶</span>${T('最冷的換位置', 'Move the coldest')}</button>
            ${Lv.leg ? `<button class="pm" id="legopen" type="button" ${dis}><span class="big">🦶</span>${T('調整腳的血管', 'Adjust leg vessels')}</button>` : ''}
            ${Lv.egg ? `<button class="pm" id="egg" type="button" ${dis}><span class="big">🥚</span>${T('撿回蛋', 'Save the egg')}</button>` : ''}
            ${Lv.wave ? `<button class="pm" id="wave" type="button" ${dis}><span class="big">🌊</span>${T('一起踏小碎步', 'Shuffle together')}</button>` : ''}
          </div>
          <p class="keys">${T('直接點畫面上的企鵝最好玩！鍵盤：空白鍵＝最冷的換位置', 'Tapping the penguins on the screen is the most fun! Keyboard: Space = move the coldest')}${Lv.leg ? T('、F 腳', ', F feet') : ''}${Lv.egg ? T('、E 撿蛋', ', E egg') : ''}${Lv.wave ? T('、W 小碎步', ', W shuffle') : ''}</p>`;
      }
      const rules = starRules(cg.lv), bon = st === 'top' && !cg.demo ? M.bonus(cg.s, cg.lv) : [false, false];
      panel.classList.toggle('playing', st === 'play');   // 玩的時候隊長的話框固定高度，按鈕才不會跳來跳去
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐧 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${play}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('任務完成！', 'Mission complete!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">★ ${T('過關', 'Clear')}　${bon[0] ? '★' : '☆'} ${rules[0]}　${bon[1] ? '★' : '☆'} ${rules[1]}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：企鵝研究站 →', 'Next: the penguin lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      $('#cold')?.addEventListener('click', sendColdest);
      $('#legopen')?.addEventListener('click', () => legOpen(true));
      $('#egg')?.addEventListener('click', doEgg);
      $('#wave')?.addEventListener('click', doWave);
      $('#legnear')?.addEventListener('click', () => legSet(cg.s.gap + 1));
      $('#legfar')?.addEventListener('click', () => legSet(cg.s.gap - 1));
      $('#legflip')?.addEventListener('click', () => legSet(undefined, cg.s.dir === 'counter' ? 'para' : 'counter'));
      $('#legok')?.addEventListener('click', () => legOpen(false));
      $('#boost')?.addEventListener('click', () => { if (cg.stage === 'play' && !auto) cg.boostReq = true; });
      bindHold($('#up'), (on) => { cg.up = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'stone') {
        const s = rs.stone;
        body = s.done ? `<button class="ghost wide" id="again" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : `<div class="two-btn"><button class="cta small yes" id="steal" type="button" ${s.busy ? 'disabled' : ''}>🤫 ${T('偷鄰居的', 'Steal one')}</button><button class="cta small no" id="beach" type="button" ${s.busy ? 'disabled' : ''}>🏖️ ${T('去海邊撿', 'Go to the beach')}</button></div>`;
      } else if (st === 'sleep') {
        const s = rs.sl;
        body = s.done ? `<button class="ghost wide" id="again" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : `<button class="cta hold" id="nap" type="button">😴 ${T('按住：閉眼打瞌睡', 'Hold: shut your eyes')}</button>`;
      } else {
        const g = rs.gi;
        if (g.phase === 'set') body = `<div class="pad"><button class="pm" id="kdown" type="button" aria-label="${T('矮一點', 'Shorter')}"><span class="big">▼</span>${T('矮', 'Shorter')}</button><button class="cta small" id="kok" type="button">📏 ${T(`就是這麼高！（${g.kid} 公分）`, `That’s me! (${g.kid} cm)`)}</button><button class="pm" id="kup" type="button" aria-label="${T('高一點', 'Taller')}"><span class="big">▲</span>${T('高', 'Taller')}</button></div>`;
        else if (g.phase === 'ask') body = `<div class="two-btn"><button class="cta small yes" id="taller" type="button">⬆ ${T('比我高', 'Taller than me')}</button><button class="cta small no" id="shorter" type="button">⬇ ${T('比我矮', 'Shorter than me')}</button></div>`;
        else if (g.phase === 'reveal') body = `<button class="cta next" id="gnext" type="button">${g.i < M.GIANTS.length - 1 ? T('下一隻 →', 'Next penguin →') : T('最後一題 →', 'Last question →')}</button>`;
        else body = `<fieldset class="quiz"><legend><i>?</i>${T('企鵝為什麼不會飛？', 'Why can’t penguins fly?')}</legend>
          ${[[0, T('🌊 翅膀變成游泳用的硬鰭，很會游，但用來飛太費力', '🌊 Their wings became stiff flippers: great for swimming, too costly for flying')], [1, T('❄️ 南極太冷，翅膀凍住了', '❄️ Antarctica is too cold and their wings froze')], [2, T('🦅 怕在天上被老鷹抓', '🦅 They were scared of eagles in the sky')]].map(([i, tx]) => `<button type="button" data-gq="${i}" class="${g.quiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${g.quiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>
          ${g.done ? `<button class="ghost wide" id="again" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}`;
      }
      panel.classList.remove('playing');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('stone') ? 'done' : ''}">${T('當阿德利企鵝，堆 10 顆石頭把蛋墊高', 'As an Adélie, pile up 10 stones to lift your egg')}</li>
          <li class="${done('sleep') ? 'done' : ''}">${T('當頰帶企鵝，一下一下打瞌睡睡飽，又不讓賊鷗偷蛋', 'As a chinstrap, nap in short bursts without letting a skua take the egg')}</li>
          <li class="${done('giant') ? 'done' : ''}">${T('和四種企鵝比身高，還有史前巨企鵝', 'Compare your height with four penguins, including a giant fossil')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`三站都完成了！你是<b>企鵝博士</b>。<a href="${C.podcast.url}">聽 EP.228</a> 聽更多企鵝的生存黑科技。`, `All three stations done! You are a <b>penguin doctor</b>. <a href="${C.podcast.url}">Listen to EP.228</a> for more penguin survival tricks.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-gq]').forEach((b) => { b.onclick = () => giantQuiz(+b.dataset.gq); });
      $('#steal')?.addEventListener('click', () => stoneAct('steal'));
      $('#beach')?.addEventListener('click', () => stoneAct('beach'));
      bindHold($('#nap'), (on) => napSet(on));
      $('#kdown')?.addEventListener('click', () => giantSet(rs.gi.kid - 5));
      $('#kup')?.addEventListener('click', () => giantSet(rs.gi.kid + 5));
      $('#kok')?.addEventListener('click', giantOk);
      $('#taller')?.addEventListener('click', () => giantAnswer(true));
      $('#shorter')?.addEventListener('click', () => giantAnswer(false));
      $('#gnext')?.addEventListener('click', giantNext);
      $('#again')?.addEventListener('click', () => { resetStation(rs.st); pop(600, 0.08); renderPanel(); });
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 按住型的按鈕。 */
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { if (!el.classList.contains('down')) return; set(false); el.classList.remove('down'); };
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
    if (cg.stage === 'play') {
      if (Lv.swim) {
        set('#m-a', `${s.fishN} / ${Lv.goal}`, s.fishN >= Lv.goal ? 'ok' : '');
        set('#m-b', '🫧'.repeat(Math.floor(s.charges)) || T('沒了', 'None'), s.charges < 1 ? 'hot' : '');
        set('#m-c', `${Math.max(0, Math.ceil(Lv.dur - s.t))} ${T('秒', 's')}`, Lv.dur - s.t < 15 ? 'hot' : '');
        set('#m-d', `${Math.max(0, Math.round((M.SW.EDGE - s.x) / 10))} m`, 'goal');
        const bb = $('#boost'); if (bb) bb.classList.toggle('alert', s.charges >= 1 && s.vy < -5);
      } else if (!cg.legOpen) {
        const cold = Math.min(...s.peng.map((p) => p.T)), hot = Math.max(...s.peng.map((p) => p.T)), walking = s.peng.filter((p) => p.walk).length, nh = M.holes(s).length;
        set('#m-a', `${Math.max(0, Math.ceil(Lv.dur - s.t))} ${T('秒', 's')}`);
        set('#m-b', `${Math.max(0, Math.round(cold))}`, cold < 20 ? 'hot' : cold >= 40 ? 'ok' : '');
        set('#m-c', Lv.leg ? `${Math.round(s.eps * 100)}%` : `${Math.round(Math.min(100, hot))}`, Lv.leg ? (s.eps >= 0.8 ? 'ok' : 'hot') : hot > 92 ? 'hot' : '');
        set('#m-d', Lv.wave ? `${nh}` : Lv.egg ? `${walking} / ${M.WALK_MAX}` : `${s.moves}`, Lv.wave ? (nh ? 'goal hot' : 'goal') : 'goal');
        const eb = $('#egg'); if (eb) { eb.disabled = !s.eggOut || cg.demo || cg.auto; eb.classList.toggle('alert', !!s.eggOut); }
        const wb = $('#wave'); if (wb) wb.classList.toggle('alert', nh > 0 && s.waveCD <= 0);
        const lb = $('#legopen'); if (lb) lb.classList.toggle('alert', s.eps < 0.8);
      }
    }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', Lv.swim ? T(`${L(LEVEL_TEXT[Lv.id].name)}：抓到 ${s.fishN} 條魚。`, `${L(LEVEL_TEXT[Lv.id].name)}: ${s.fishN} fish caught.`) : T(`${L(LEVEL_TEXT[Lv.id].name)}：${s.peng.length} 隻企鵝抱團，最冷的暖度 ${Math.max(0, Math.round(Math.min(...s.peng.map((p) => p.T))))}。`, `${L(LEVEL_TEXT[Lv.id].name)}: ${s.peng.length} penguins huddling; the coldest is at ${Math.max(0, Math.round(Math.min(...s.peng.map((p) => p.T))))}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`企鵝研究站：${L(ST_TEXT[rs.st].name)}`, `Penguin lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    windOn(false); if (rs.sl) napSet(false);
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('穿著燕尾服的戰術大師', 'Tacticians in tailcoats')}</p>
          <h1>${T('企鵝的<em>南極冬天</em>', 'A penguin’s <em>Antarctic winter</em>')}</h1>
          <p class="sub">${T('零下幾十度的暴風雪，企鵝爸爸腳上孵著蛋，怎麼撐過去？大家擠成一團輪流站外圈，腳裡的血管還會把熱帶回身體！', 'How do penguin dads, with eggs on their feet, survive blizzards tens of degrees below zero? They huddle and take turns on the outside, and the blood vessels in their legs carry heat back into the body!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🐧 ${T('南極的冬天', 'Antarctic winter')}<small>${T('抱團輪流、腳的血管、風轉向、氣泡衝刺、波浪', 'Huddle turns, leg vessels, wind, bubbles, waves')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('企鵝研究站', 'Penguin lab')}<small>${T('偷石頭、一萬次瞌睡、巨企鵝比身高', 'Stone thieves, 10,000 naps, giant penguin')}</small></span></button>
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
          <h2>${T('企鵝過冬的三個黑科技', 'Three penguin winter tricks')}</h2>
          <div class="steps">
            <article><div class="ico">🐧</div><h3>${T('抱團輪流站外圈', 'Huddle and take turns')}</h3><p>${T('帝王企鵝爸爸在南極的冬天孵蛋，幾千隻<b>擠成一團</b>。迎風的外圈最冷，牠們會沿著旁邊走到<b>背風處</b>，整團慢慢往下風移動。換位置<b>不會變出熱</b>，而是讓大家<b>輪流分擔</b>冷。', 'Emperor penguin dads incubate their eggs through the Antarctic winter, thousands <b>packed together</b>. The windy outside is coldest, so birds there walk along the edge to the <b>sheltered side</b> and the whole huddle drifts downwind. Swapping places <b>creates no heat</b>; it lets everyone <b>share</b> the cold.')}</p></article>
            <article><div class="ico">🦶</div><h3>${T('腳裡的逆流熱交換', 'Countercurrent feet')}</h3><p>${T('腳裡往下的<b>動脈</b>和往上的<b>靜脈</b>貼在一起、<b>反方向流</b>，暖血的熱一路傳給回來的冷血、帶回身體。流到腳的血已經很冷，腳只比冰暖一點，熱就不會一直流到冰裡。', 'In the leg, the <b>artery</b> going down and the <b>vein</b> coming up lie together and <b>flow in opposite directions</b>, so heat from the warm blood passes to the cold returning blood all the way along and goes back to the body. The blood reaching the feet is already cold, so the feet are only a little warmer than the ice and heat does not keep draining away.')}</p></article>
            <article><div class="ico">🫧</div><h3>${T('氣泡衝刺和波浪', 'Bubble boosts and waves')}</h3><p>${T('潛水的帝王企鵝往上游時，從羽毛放出一層<b>小氣泡</b>，科學家認為它讓水的阻力變小，衝得更快、跳上冰。抱團時，一隻踏<b>小碎步</b>，旁邊的就跟著挪，像<b>波浪</b>一樣傳過整團。', 'As diving emperor penguins rise, they release a layer of <b>tiny bubbles</b> from their feathers, which scientists think reduces drag so they shoot faster and leap onto the ice. In a huddle, when one takes a <b>tiny step</b>, its neighbours follow, and the movement spreads through the group like a <b>wave</b>.')}</p></article>
          </div>
          <p class="safety">${T('⚠️ <b>看到野生企鵝或其他鳥，要保持距離、不要摸</b>。現在有禽流感，<b>看到死掉或生病的鳥千萬不要碰</b>，告訴大人或保育單位。', '⚠️ <b>Keep your distance from wild penguins and other birds, and do not touch them</b>. Bird flu is around, so <b>never touch a dead or sick bird</b>: tell a grown-up or the wildlife authorities.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：可以在零下 60 度生存、為了石頭使出各種計謀、每天打瞌睡一萬次，穿著燕尾服的企鵝藏著好多生存黑科技。', 'This experiment game goes with this episode of Science Good Listen: surviving minus 60 degrees, scheming for stones and napping ten thousand times a day, the penguin in its tailcoat is full of survival tricks.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽故事', 'Listen on Universe Island')}</a></div></div>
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
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); else windOn(false); };
    canvas.onpointerdown = (e) => {
      ac();
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        if (isSwim()) {
          const b = bubbleBtn();
          if (Math.hypot(px - b.x, py - b.y) < b.r + 8) { cg.boostReq = true; return; }
          cg.cvUp = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
          return;
        }
        if (cg.legOpen) {
          const Lg = legLayout();
          if (inBox(Lg.flip, px, py)) { legSet(undefined, cg.s.dir === 'counter' ? 'para' : 'counter'); return; }
          if (inBox(Lg.ok, px, py)) { legOpen(false); return; }
          if (Math.abs(px - Lg.vx) < 34 && py > Lg.top - 10 && py < Lg.bot + 10) { cg.legDrag = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
          return;
        }
        if (lvNow().leg && inLegInset(px, py)) { legOpen(true); return; }
        if (cg.s.eggOut && hitEgg(px, py)) { doEgg(); return; }
        const p = hitPeng(px, py);
        if (p) { tapPeng(p); return; }
        if (lvNow().wave && hitHole(px, py)) doWave();
        return;
      }
      const [vx2, vy2] = toView(e);
      if (rs.st === 'stone') { const P = stonePos(); if (Math.abs(vx2 - P.nb) < 120 && vy2 > 250) stoneAct('steal'); else if (vx2 < P.beach + 90 && vy2 > 380) stoneAct('beach'); }
      else if (rs.st === 'sleep') { if (!rs.sl.done) { napSet(true); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } } }
      else if (rs.st === 'giant' && rs.gi.phase === 'set') { cg.gDrag = true; giantSet((GY - vy2) / PXCM); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointermove = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left;
      if (tab === 'game' && cg.legDrag && cg.legOpen) {
        const Lg = legLayout(), d = px - Lg.ax; let bi = 0, bd = 1e9;
        Lg.gapPx.forEach((g, i) => { if (Math.abs(g - d) < bd) { bd = Math.abs(g - d); bi = i; } });
        if (bi !== cg.s.gap) legSet(bi);
      } else if (tab === 'lab' && cg.gDrag && rs.st === 'giant') { const [, vy2] = toView(e); const cm = clamp(Math.round((GY - vy2) / PXCM / 5) * 5, M.KID_MIN, M.KID_MAX); if (cm !== rs.gi.kid) giantSet(cm); }
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.cvUp = false; cg.legDrag = false; cg.gDrag = false; if (tab === 'lab' && rs.st === 'sleep') napSet(false); };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .two-btn, .pad, .acts, .leg-btns, #go, #demo, #retry, #nextlv, #next, #legok, #nap, #again, #gnext')) return;
    if (tab !== 'game') return;
    const k = e.key;
    if (cg.stage === 'ready' && onBody && (k === ' ' || k === 'Enter')) { startGame(); e.preventDefault(); return; }
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    if (isSwim()) {
      if (['ArrowUp', 'w', 'W', ' '].includes(k)) { cg.kUp = true; e.preventDefault(); }
      else if (['ArrowRight', 'b', 'B', 'd', 'D'].includes(k) && !e.repeat) { cg.boostReq = true; e.preventDefault(); }
      return;
    }
    if (cg.legOpen) {
      if (k === 'ArrowLeft' || k === 'ArrowRight') { legSet(cg.s.gap + (k === 'ArrowLeft' ? 1 : -1)); e.preventDefault(); }
      else if (k === 'r' || k === 'R' || k === 'ArrowUp') { legSet(undefined, cg.s.dir === 'counter' ? 'para' : 'counter'); e.preventDefault(); }
      else if (k === 'Enter' || k === 'Escape' || k === 'f' || k === 'F') { legOpen(false); e.preventDefault(); }
      return;
    }
    if (e.repeat) return;
    if (k === ' ' || k === 'Enter') { sendColdest(); e.preventDefault(); }
    else if ((k === 'w' || k === 'W') && lvNow().wave) { doWave(); e.preventDefault(); }
    else if ((k === 'e' || k === 'E') && lvNow().egg) { doEgg(); e.preventDefault(); }
    else if ((k === 'f' || k === 'F') && lvNow().leg) { legOpen(true); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (['ArrowUp', 'w', 'W', ' '].includes(e.key)) cg.kUp = false; });
  window.addEventListener('blur', () => { cg.kUp = cg.up = cg.cvUp = false; if (rs.sl) napSet(false); });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { stepGame(dt); drawGame(dt); }
    else {
      stepParts(dt);
      if (rs.st === 'stone') stepStone(dt); else if (rs.st === 'sleep') stepSleep(dt); else if (rs.gi.phase === 'reveal') rs.gi.grow += dt;
      fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      view();
      if (rs.st === 'stone') drawStone(); else if (rs.st === 'sleep') drawSleep(); else drawGiant();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__pengheat = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, stoneAct, napSet, giantSet, giantOk, giantAnswer, giantNext, giantQuiz, legSet, legOpen, doWave, doEgg, sendColdest, pengPos, legLayout, bubbleBtn, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
