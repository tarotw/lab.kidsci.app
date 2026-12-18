'use strict';
// 巨嘴鳥的大嘴冷氣機——按住打開嘴巴的血管，讓巨嘴鳥飛行、曬太陽、淋雨、睡覺時體溫都留在安全區（大嘴冷氣機）；
// 再到大嘴研究站看熱浪、打造輕巧大嘴、艾倫法則、鳥怎麼散熱（研究站）。規則和數字來自 toucan-model.js。
(() => {
  const C = window.CONFIG, M = window.ToucanModel;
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
    fly: { ico: '🌅', name: ['早上飛一飛', 'Morning flights'], short: ['飛行', 'Flying'] },
    sun: { ico: '☀️', name: ['中午大太陽', 'Midday sun'], short: ['太陽', 'Sun'] },
    rain: { ico: '🌧️', name: ['午後大雷雨', 'Afternoon storm'], short: ['雷雨', 'Storm'] },
    night: { ico: '🌙', name: ['晚上睡覺', 'Bedtime'], short: ['睡覺', 'Sleep'] },
    lab: { ico: '🔬', name: ['2009 巴西熱像儀實驗', '2009 thermal camera, Brazil'], short: ['熱像儀', 'Camera'] },
  };
  const ACT_TEXT = { perch: ['🌿 停下來休息', '🌿 Resting'], eat: ['🍒 吃果子', '🍒 Eating fruit'], fly: ['🪽 起飛！', '🪽 Take off!'], sun: ['☀️ 曬到太陽了', '☀️ In the sunshine'], sleep: ['🌙 該睡覺了', '🌙 Time to sleep'] };
  const READY = {
    fly: ['巨嘴鳥<b>不會流汗</b>！飛起來身體好熱，牠的大嘴巴就是<b>冷氣機</b>。<b>按住</b>：打開嘴巴的血管，熱從大嘴散出去；<b>放開</b>：關上。看左邊的溫度計，讓體溫留在<b>綠色區</b>。上面的時間軸會先告訴你什麼時候起飛。', 'Toucans <b>cannot sweat</b>! Flying makes them hot, and the big bill is their <b>air conditioner</b>. <b>Hold</b> to open the blood vessels in the bill so heat escapes; <b>let go</b> to close them. Watch the thermometer on the left and keep your temperature in the <b>green zone</b>. The timeline at the top warns you before each take-off.'],
    sun: ['中午好熱！<b>曬到太陽</b>的時候，熱一直跑進身體，要<b>打開</b>冷氣；<b>躲到樹蔭</b>休息時，記得<b>關掉</b>，不然會冷到。', 'It is hot at noon! In the <b>sunbeams</b> heat keeps pouring in, so <b>open</b> the air conditioning. When you <b>rest in the shade</b>, remember to <b>switch it off</b> or you will get cold.'],
    rain: ['午後大雷雨！嘴巴<b>淋濕又吹風</b>，散熱會變成<b>兩倍</b>，空氣也變涼。下雨時打開冷氣，一下子就冷到發抖！雨停了、飛起來了，再打開。', 'An afternoon thunderstorm! A <b>wet, windy</b> bill loses heat <b>twice as fast</b>, and the air cools down. Open the air conditioning in the rain and you will be shivering in no time! Open it again when the rain stops or you fly.'],
    night: ['天黑了，越來越冷。<b>睡著的時候體溫要降一點</b>（溫度計的綠色區會往下移）：先<b>按住打開</b>一下下，讓體溫降下來，再按<b>「🪶 塞進羽毛」</b>，把大嘴轉到背上塞進羽毛保暖！', 'Night falls and it gets colder. <b>Asleep, your temperature should drop a little</b> (the green zone moves down): first <b>hold to open</b> for a moment to cool down, then press <b>“🪶 Tuck in”</b> to turn your bill onto your back and tuck it into your feathers to keep warm!'],
    lab: ['真實實驗！2009 年，科學家在<b>巴西</b>的實驗室用<b>紅外線熱像儀</b>拍巨嘴鳥，把房間從<b>很冷慢慢變熱</b>。冷的時候關冷氣、把嘴塞進羽毛；變熱了打開。還要在 20°C 左右<b>全開一下</b>，拍到大嘴散熱<b>「休息產熱的 400%」</b>！', 'A real experiment! In 2009 scientists in a lab in <b>Brazil</b> filmed toucans with an <b>infrared thermal camera</b> while the room went from <b>cold to hot</b>. When it is cold, keep the air conditioning off and tuck your bill in; as it warms, open up. And around 20°C, <b>open fully</b> for a moment to capture the bill shedding <b>“400% of resting heat”</b>!'],
  };
  const FAIL = {
    hot: ['<b>熱昏了！</b>體溫太高，巨嘴鳥張著嘴喘氣，咚一聲倒下。鳥<b>沒有汗腺</b>，不會流汗，熱一定要從大嘴散出去。', '<b>You overheated!</b> Panting with its beak open, the toucan keeled over. Birds have <b>no sweat glands</b>, so the heat has to escape through the bill.'],
    cold: ['<b>冷到發抖！</b>體溫掉太多，巨嘴鳥膨起羽毛一直抖。冷氣開太久，大嘴把身體的熱都送走了。', '<b>You got too cold!</b> Your temperature dropped too far and the toucan fluffed up, shivering. The air conditioning ran too long and the bill carried your body heat away.'],
  };
  const REC = {
    fly: { ico: '🪽', name: ['飛行好熱', 'Flying is hot'], text: ['飛行的時候，身體產生的熱是休息時的好幾倍。鳥<b>沒有汗腺</b>，在熱帶飛來飛去，大嘴就是牠的散熱器。', 'Flying makes several times as much heat as resting. Birds have <b>no sweat glands</b>, so for a toucan flying about the tropics, the bill is its radiator.'], how: ['過第 1 關', 'Clear level 1'], date: ['飛行', 'Flight'] },
    sun: { ico: '🎚️', name: ['會開關的冷氣', 'A switchable air conditioner'], text: ['熱的時候嘴巴的血管<b>打開</b>，大嘴變熱、把熱散出去；涼的時候血管<b>關上</b>，嘴巴變得跟空氣差不多涼，熱就留在身體裡。', 'When it is hot the blood vessels in the bill <b>open</b>, so the bill warms up and sheds heat. When it is cool they <b>close</b>, the bill cools to almost air temperature and the heat stays in the body.'], how: ['過第 2 關', 'Clear level 2'], date: ['開／關', 'On/off'] },
    rain: { ico: '💧', name: ['濕濕的嘴巴', 'A wet bill'], text: ['水和風會把熱帶走得更快（游泳上岸吹風會覺得冷，就是這個道理）。嘴巴淋濕又吹風的時候，就要<b>關冷氣</b>。', 'Water and wind carry heat away faster (that is why you feel cold when the wind blows after a swim). When the bill is wet and windy, switch <b>the air conditioning off</b>.'], how: ['過第 3 關', 'Clear level 3'], date: ['雷雨', 'Storm'] },
    sleep: { ico: '🪶', name: ['塞進羽毛睡覺', 'Tucked in for the night'], text: ['研究發現，巨嘴鳥睡著時嘴巴<b>先熱一下</b>（散熱讓體溫降一點），再慢慢變冷。睡覺時牠把大嘴轉到背上、塞進羽毛，尾巴也折過來蓋住，像一顆毛球。', 'Scientists saw that as toucans fall asleep the bill <b>first warms up</b> (shedding heat so the body cools a little) and then slowly cools. A sleeping toucan turns its bill onto its back, tucks it into its feathers and folds its tail over, like a ball of fluff.'], how: ['過第 4 關', 'Clear level 4'], date: ['晚上', 'Night'] },
    lab: { ico: '📸', name: ['熱像儀實驗', 'The thermal camera'], text: ['2009 年，Tattersall、Andrade、Abe 在巴西用<b>紅外線熱像儀</b>拍巨嘴鳥：大嘴散掉的熱，可以從休息產熱的幾 % 變成大約 <b>400%</b>（四倍）！它是動物界相對身體最大的「熱窗」之一，可以和<b>大象的耳朵</b>相比。', 'In 2009 Tattersall, Andrade and Abe filmed toucans in Brazil with an <b>infrared thermal camera</b>: the bill can shed anything from a few per cent up to about <b>400%</b> (four times) of resting heat production! It is one of the largest “thermal windows” for body size in the animal kingdom, rivalling <b>elephants’ ears</b>.'], how: ['過第 5 關', 'Clear level 5'], date: ['2009', '2009'] },
    oops: { ico: '🌡️', name: ['體溫失控', 'Out of control'], text: ['鳥和我們一樣是<b>恆溫動物</b>，體溫要留在差不多的範圍（鳥大約 40–42°C）。太熱的鳥會張嘴喘氣，太冷的鳥會膨起羽毛、發抖。', 'Birds, like us, are <b>warm-blooded</b>: their body temperature must stay within a narrow range (about 40–42°C for birds). Hot birds pant with their beaks open; cold birds fluff up their feathers and shiver.'], how: ['熱昏或冷到一次（失敗也能拿到）', 'Overheat or get too cold once (you get this even for failing)'], date: ['恆溫', 'Warm-blooded'] },
    wave: { ico: '🔥', name: ['熱浪', 'Heatwave'], text: ['熱一定從<b>熱的地方跑到冷的地方</b>。空氣比身體還熱的時候，打開嘴巴的血管反而會<b>吸熱</b>！所以熱浪時要關上、躲到陰影裡。', 'Heat always flows <b>from hot to cold</b>. When the air is hotter than the body, opening the bill’s blood vessels <b>soaks up heat</b> instead! So in a heatwave, close them and find some shade.'], how: ['研究站：熱往哪裡跑', 'Lab: which way heat goes'], date: ['物理', 'Physics'] },
    foam: { ico: '🦴', name: ['泡沫骨頭', 'Bony foam'], text: ['大嘴外面是<b>角蛋白</b>（跟指甲一樣的材料）的薄片，裡面是像泡沫一樣、有很多小洞的骨頭，大部分是空氣！大嘴佔身長大約 1/3，重量卻只有全身的大約 1/20。', 'Outside, the bill is thin plates of <b>keratin</b> (the same stuff as fingernails); inside is bone full of holes, like foam, so it is mostly air! The bill is about a third of the bird’s length but only about a twentieth of its weight.'], how: ['研究站：打造輕巧大嘴', 'Lab: build a light bill'], date: ['2005', '2005'] },
    allen: { ico: '📏', name: ['艾倫法則', 'Allen’s rule'], text: ['住在越冷地方的動物，<b>耳朵、腳和嘴巴通常越短</b>，比較不會漏熱。2010 年比較 214 種鳥，也找到這個規律。天氣變熱，有些澳洲鸚鵡的嘴從 1871 年到現在大了 4–10%。', 'Animals from colder places usually have <b>shorter ears, legs and bills</b>, so they lose less heat. A 2010 study of 214 bird species found the same pattern. As the climate warms, some Australian parrots’ bills have grown 4–10% since 1871.'], how: ['研究站：艾倫法則', 'Lab: Allen’s rule'], date: ['2010', '2010'] },
    nosweat: { ico: '💦', name: ['鳥不會流汗', 'Birds can’t sweat'], text: ['鳥<b>沒有汗腺</b>。牠們用張嘴喘氣、喉嚨快速抖動，還有打開<b>嘴巴和腳</b>上的血管來散熱。', 'Birds have <b>no sweat glands</b>. They cool down by panting with the beak open, fluttering the throat, and opening the blood vessels in the <b>bill and legs</b>.'], how: ['研究站：鳥怎麼散熱', 'Lab: how birds keep cool'], date: ['散熱', 'Cooling'] },
  };
  const ST_TEXT = {
    wave: { ico: '🔥', name: ['熱往哪裡跑', 'Which way?'] },
    beak: { ico: '🦴', name: ['輕巧大嘴', 'Light bill'] },
    allen: { ico: '📏', name: ['艾倫法則', 'Allen’s rule'] },
    cool: { ico: '💦', name: ['怎麼散熱', 'Keeping cool'] },
  };
  const STATIONS = ['wave', 'beak', 'allen', 'cool'];
  const SCENE_TEXT = { cool: { ico: '🌤️', name: ['涼爽 20°C', 'Cool 20°C'] }, hot: { ico: '☀️', name: ['熱天 35°C', 'Hot 35°C'] }, wave: { ico: '🔥', name: ['熱浪 45°C', 'Heatwave 45°C'] } };
  const BEAK_TEXT = {
    bone: { ico: '🦴', name: ['實心骨頭', 'Solid bone'] },
    keratin: { ico: '💅', name: ['實心角蛋白', 'Solid keratin'] },
    shell: { ico: '🥚', name: ['只有空殼', 'Empty shell'] },
    foam: { ico: '🧽', name: ['外殼＋泡沫骨頭', 'Shell + bony foam'] },
  };
  const PLACE_TEXT = { tropic: { ico: '🌴', name: ['熱帶雨林', 'Tropical rainforest'] }, mild: { ico: '🌳', name: ['溫和的樹林', 'Mild woodland'] }, cold: { ico: '❄️', name: ['寒冷的北方', 'The cold north'] } };
  const BILL_TEXT = { S: ['小嘴', 'Small bill'], M: ['中嘴', 'Medium bill'], L: ['大嘴', 'Big bill'] };
  const COOL_TEXT = {
    sweat: { ico: '💦', q: ['全身流汗', 'Sweating all over'], why: ['鳥沒有汗腺，不會流汗！', 'Birds have no sweat glands, so they cannot sweat!'] },
    pant: { ico: '😮', q: ['張開嘴巴喘氣', 'Panting with the beak open'], why: ['對！呼出的水氣會帶走熱，像小狗喘氣。', 'Yes! Breathing out water vapour carries heat away, like a panting dog.'] },
    gular: { ico: '〰️', q: ['喉嚨快速抖動', 'Fluttering the throat'], why: ['對！很多鳥會讓喉嚨的皮膚快速抖動，加快散熱。', 'Yes! Many birds flutter the skin of the throat quickly to lose heat faster.'] },
    bill: { ico: '🦜', q: ['打開嘴巴的血管', 'Opening the bill’s blood vessels'], why: ['對！巨嘴鳥的大嘴就是最厲害的例子。', 'Yes! The toucan’s big bill is the champion example.'] },
    legs: { ico: '🦵', q: ['打開腳上的血管', 'Opening the blood vessels in the legs'], why: ['對！沒有羽毛的腳也可以散熱，冷的時候鳥會把腳縮進羽毛裡。', 'Yes! Bare legs can shed heat too; when it is cold birds pull them up into their feathers.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-toucan-records', []).filter((k) => REC[k]);
  let best = load('kidsci-toucan-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-toucan-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', held: false, key: false, tuck: false, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, scroll: 0, tk: 0, flash: 0, warnT: 0, got400: false };
  const rs = { st: 'wave', scene: 0, open: false, openT: [0, 0, 0], tried: {}, waveQ: null, beak: -1, load: 0, pressing: false, tested: {}, allenI: 0, allenWrong: null, allenPick: {}, coolI: 0, coolWrong: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-toucan-records', records);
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
  const whoosh = (open) => { hiss(open ? 500 : 1600, open ? 1800 : 400, 0.25, 0.08); tone('sine', open ? 300 : 500, open ? 520 : 260, 0.15, 0.05); };
  const shutter = () => { hiss(5000, 2500, 0.06, 0.12); hiss(3000, 1500, 0.08, 0.1, 0.07); };
  const flapSnd = () => hiss(300, 150, 0.12, 0.05);
  const beat = () => { tone('sine', 70, 50, 0.12, 0.25); tone('sine', 65, 45, 0.12, 0.2, 0.16); };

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
  // 粒子（螢幕座標）：彩帶、雨、水氣、冰晶
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'steam') { p.vx *= 1 - dt; p.r += dt * 8; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'rain') { ctx.globalAlpha = 0.55; ctx.strokeStyle = '#b9dcff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 3, p.y + 14); ctx.stroke(); }
      else if (p.kind === 'steam') { ctx.globalAlpha = 0.35 * a; ctx.fillStyle = p.col || '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'ice') { ctx.globalAlpha = a; text('❄', p.x, p.y, { size: p.r * 3, color: '#dff3ff', outline: null }); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  /** 熱像儀的假色：冷＝深藍紫，熱＝紅、黃、白。 */
  let tvLo = 12, tvHi = 42;   // 熱像儀畫面的色階範圍（相機會自動調整）
  function thermal(tc, lo = tvLo, hi = tvHi) {
    const k = clamp((tc - lo) / (hi - lo), 0, 1);
    const stops = [[0, [20, 16, 80]], [0.3, [110, 30, 150]], [0.55, [220, 40, 60]], [0.78, [255, 150, 20]], [0.92, [255, 235, 90]], [1, [255, 255, 235]]];
    for (let i = 1; i < stops.length; i++) if (k <= stops[i][0]) { const [a, ca] = stops[i - 1], [b, cb] = stops[i], u = (k - a) / (b - a); return ca.map((v, j) => Math.round(lerp(v, cb[j], u))); }
    return stops[stops.length - 1][1];
  }
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  // ---------- 畫一隻巨嘴鳥（側面，面向右；單位：身體高大約 90） ----------
  /** o：f 血管打開 0–1、tb 嘴巴溫度、pant 張嘴喘氣 0–1、puff 膨毛 0–1、fly 飛行、tuck 塞羽毛 0–1、faint 熱昏、eat 吃果子、thermalView 熱像儀假色、scaleBill 嘴巴大小 */
  function toucan(x, y, s, o = {}) {
    const f = o.f || 0, tk = o.tuck || 0, pf = o.puff || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (o.faint) ctx.rotate(Math.min(1.25, o.faint * 2.5));
    if (pf > 0.3 && !o.faint) ctx.translate(Math.sin(time * 60) * 1.4 * pf, 0);
    const TV = o.thermalView;
    const bodyCol = TV ? rgb(thermal(lerp(o.ta ?? 20, 36, 0.35))) : '#141417';
    const featherCol = TV ? rgb(thermal(lerp(o.ta ?? 20, 36, 0.25))) : '#0c0c0e';
    if (tk > 0.5) { sleepPose(f, o, TV, bodyCol, featherCol); ctx.restore(); return; }
    const bs = 1 + pf * 0.12, fly = !!o.fly;
    // 姿勢：停著（直立）或飛行（橫的）
    const G = fly
      ? { body: [0, 0, 46, 24, 0], head: [38, -16, 20], bib: [46, 0, 12, 12, 0.3], tail: [-40, -6, 1.5, 54, 22], wing: [-6, -12], red: [-38, 10], eye: [48, -20] }
      : { body: [0, 0, 28, 42, -0.12], head: [8, -46, 21], bib: [18, -25, 15, 18, -0.15], tail: [-6, 30, 0.18, 56, 24], wing: [-6, -4, 18, 32, -0.15], red: [-8, 38], eye: [18, -50] };
    // 尾巴
    ctx.fillStyle = featherCol;
    ctx.save(); ctx.translate(G.tail[0], G.tail[1]); ctx.rotate(G.tail[2]); rrect(-G.tail[4] / 2, 0, G.tail[4], G.tail[3], G.tail[4] / 2.4); ctx.fill(); ctx.restore();
    // 腳（藍灰色，兩趾向前兩趾向後）
    if (!fly) { ctx.strokeStyle = TV ? rgb(thermal(33)) : '#6d86a3'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const dx of [-6, 8]) { ctx.beginPath(); ctx.moveTo(dx, 34); ctx.lineTo(dx + 2, 50); ctx.lineTo(dx + 11, 51); ctx.moveTo(dx + 2, 50); ctx.lineTo(dx - 7, 51); ctx.stroke(); } }
    // 身體
    const [bx0, by0, brx, bry, brot] = G.body;
    ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.ellipse(bx0, by0, brx * bs, bry * bs, brot, 0, 7); ctx.fill();
    // 屁股的紅毛
    if (!TV) { ctx.fillStyle = '#d3242c'; ctx.beginPath(); ctx.ellipse(G.red[0], G.red[1], 10, 6, 0.3, 0, 7); ctx.fill(); }
    // 頭
    ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.arc(G.head[0], G.head[1], G.head[2] * bs, 0, 7); ctx.fill();
    // 白色的喉嚨
    ctx.fillStyle = TV ? rgb(thermal(lerp(o.ta ?? 20, 37, 0.5))) : '#fff6d8';
    ctx.beginPath(); ctx.ellipse(G.bib[0], G.bib[1], G.bib[2] * bs, G.bib[3] * bs, G.bib[4], 0, 7); ctx.fill();
    if (!TV) { ctx.fillStyle = '#f2c14a'; ctx.beginPath(); ctx.ellipse(G.bib[0] + 2, G.bib[1] + G.bib[3] * 0.75, G.bib[2] * 0.8, 5, 0, 0, 7); ctx.fill(); }
    // 翅膀
    if (fly) {
      const a = Math.sin(o.flap || 0) * 0.95;
      for (const [k, col] of [[0, TV ? featherCol : '#1f1f24'], [1, featherCol]]) {
        ctx.save(); ctx.translate(G.wing[0] + k * 6, G.wing[1]); ctx.scale(1, k ? 1 : 0.8); ctx.rotate(-0.2 - a * (k ? 1 : 0.7));
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-10, -50, 6, -76); ctx.quadraticCurveTo(16, -40, 18, 0); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    } else {
      ctx.fillStyle = TV ? featherCol : '#1e1e23'; ctx.beginPath(); ctx.ellipse(G.wing[0], G.wing[1], G.wing[2] * bs, G.wing[3] * bs, G.wing[4], 0, 7); ctx.fill();
      if (!TV) { ctx.strokeStyle = '#30303a'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-16 + i * 6, 6 + i * 4); ctx.lineTo(-8 + i * 6, 24); ctx.stroke(); } }
    }
    // 眼睛：橘色的皮膚、藍色的眼圈
    const [ex, ey] = G.eye;
    if (TV) { ctx.fillStyle = rgb(thermal(38)); ctx.beginPath(); ctx.arc(ex, ey, 9, 0, 7); ctx.fill(); }
    else {
      ctx.fillStyle = '#ff9a2e'; ctx.beginPath(); ctx.ellipse(ex, ey, 11, 9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#2f6fd6'; ctx.beginPath(); ctx.arc(ex + 1, ey, 5.5, 0, 7); ctx.fill();
      if (o.faint) { ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex - 3, ey - 3); ctx.lineTo(ex + 5, ey + 3); ctx.moveTo(ex + 5, ey - 3); ctx.lineTo(ex - 3, ey + 3); ctx.stroke(); }
      else if (o.sleepy) { ctx.strokeStyle = '#111'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(ex + 1, ey - 1, 4, 0.2, Math.PI - 0.2); ctx.stroke(); }
      else { ctx.fillStyle = '#0a0a0a'; ctx.beginPath(); ctx.arc(ex + 1.5, ey, 2.8, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 2.6, ey - 1.2, 1, 0, 7); ctx.fill(); }
    }
    bill(G.head[0] + 14, G.head[1] - 2, f, o, TV);
    ctx.restore();
  }
  /** 大嘴：一整根像香蕉的嘴，中間一條嘴縫分成上嘴、下嘴，裡面有血管。打開血管，血管會發亮、嘴巴變熱。 */
  const BILL_LEN = 128;
  function billUpper() { ctx.beginPath(); ctx.moveTo(-2, -15); ctx.bezierCurveTo(40, -34, 100, -22, BILL_LEN, 10); ctx.bezierCurveTo(90, 4, 40, 6, -2, 8); ctx.closePath(); }
  function billLower() { ctx.beginPath(); ctx.moveTo(-2, 8); ctx.bezierCurveTo(40, 6, 90, 4, BILL_LEN - 4, 12); ctx.bezierCurveTo(90, 20, 40, 26, -2, 24); ctx.closePath(); }
  function bill(bx, by, f, o, TV) {
    const pant = o.pant || 0, sc = o.scaleBill || 1;
    ctx.save(); ctx.translate(bx, by); ctx.scale(sc, sc);
    // 下嘴（喘氣時張開）
    ctx.save(); ctx.translate(0, 8); ctx.rotate(0.16 * pant + (o.eat ? Math.max(0, Math.sin(time * 6)) * 0.08 : 0)); ctx.translate(0, -8);
    if (pant > 0.05 && !TV) { ctx.fillStyle = '#7a1a1a'; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(70, 8); ctx.lineTo(0, 18); ctx.fill(); }
    billLower(); fillBill(f, o, TV, 0.88); billVessels(f, TV, 1);
    ctx.restore();
    // 上嘴
    ctx.save(); ctx.translate(0, 8); ctx.rotate(-0.05 * pant); ctx.translate(0, -8);
    billUpper(); fillBill(f, o, TV, 1);
    ctx.save(); billUpper(); ctx.clip();
    if (!TV) {
      ctx.fillStyle = '#121214'; ctx.beginPath(); ctx.ellipse(BILL_LEN - 4, 6, 20, 16, 0.3, 0, 7); ctx.fill();  // 嘴尖的黑斑
      ctx.strokeStyle = '#e0452a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(2, -14); ctx.bezierCurveTo(40, -32, 96, -20, BILL_LEN - 20, -1); ctx.stroke(); // 上面的紅線
      ctx.fillStyle = 'rgba(255,240,170,.45)'; ctx.beginPath(); ctx.ellipse(30, -12, 26, 4, -0.2, 0, 7); ctx.fill();  // 亮亮的反光
    }
    billVessels(f, TV, 0);
    ctx.restore(); ctx.restore();
    // 嘴巴根部的黑線
    if (!TV) { ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-1, -15); ctx.quadraticCurveTo(-5, 5, -1, 24); ctx.stroke(); }
    if (o.eat) { const h = Math.max(0, Math.sin(time * 3)); ctx.fillStyle = '#c2185b'; ctx.beginPath(); ctx.arc(BILL_LEN + 4, 8 - h * 30, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#4caf50'; ctx.fillRect(BILL_LEN + 2, 0 - h * 30, 3, 4); }
    ctx.restore();
  }
  /** 血管：從嘴巴根部分岔出去的紅線，打開就發亮，還有一顆顆流動的血。 */
  function billVessels(f, TV, lower) {
    const va = TV ? 0 : 0.16 + 0.84 * f; if (va < 0.02) return;
    ctx.strokeStyle = `rgba(${Math.round(lerp(190, 255, f))},${Math.round(lerp(60, 40, f))},${Math.round(lerp(50, 30, f))},${va})`;
    ctx.lineWidth = 1.3 + f * 1.7; ctx.lineCap = 'round';
    const rows = lower ? [14, 19] : [-8, -2, 4];
    rows.forEach((y0, k) => {
      const wob = Math.sin(time * 4 + k) * f * 1.5, x1 = 40 + k * 22;
      ctx.beginPath(); ctx.moveTo(2, y0); ctx.quadraticCurveTo(x1 * 0.5, y0 - 4 + wob, x1, y0 - 2); ctx.lineTo(x1 + 18, y0 - 7); ctx.moveTo(x1, y0 - 2); ctx.lineTo(x1 + 20, y0 + 3); ctx.moveTo(x1 * 0.6, y0 - 2); ctx.lineTo(x1 * 0.6 + 12, y0 - 8); ctx.stroke();
    });
    if (f > 0.15) {
      ctx.fillStyle = `rgba(255,235,160,${f * 0.95})`;
      rows.forEach((y0, k) => { for (let j = 0; j < 2; j++) { const u = (time * 0.9 + k * 0.27 + j * 0.5) % 1, x1 = 40 + k * 22; ctx.beginPath(); ctx.arc(2 + u * x1, y0 - 2 * u, 1.9, 0, 7); ctx.fill(); } });
    }
  }
  function fillBill(f, o, TV, shade) {
    if (TV) { ctx.fillStyle = rgb(thermal(o.tb ?? 30)); ctx.fill(); return; }
    const g = ctx.createLinearGradient(0, 0, BILL_LEN, 0);
    g.addColorStop(0, `rgb(${Math.round(250 * shade)},${Math.round(212 * shade)},${Math.round(60 * shade)})`);
    g.addColorStop(0.5, `rgb(${Math.round(253 * shade)},${Math.round(150 * shade)},${Math.round(30 * shade)})`);
    g.addColorStop(1, `rgb(${Math.round(238 * shade)},${Math.round(96 * shade)},${Math.round(26 * shade)})`);
    ctx.fillStyle = g; ctx.fill();
    if (f > 0.05) { ctx.fillStyle = rgb(thermal(o.tb ?? 30), 0.45 * f); ctx.fill(); }   // 熱起來：一層紅紅的光
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  /** 睡覺：大嘴轉到背上塞進羽毛，尾巴折過來蓋住，像一顆毛球。 */
  function sleepPose(f, o, TV, bodyCol, featherCol) {
    ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.ellipse(0, 4, 42, 38, 0, 0, 7); ctx.fill();
    if (!TV) { ctx.fillStyle = '#d3242c'; ctx.beginPath(); ctx.ellipse(-26, 26, 9, 6, 0.5, 0, 7); ctx.fill(); }
    ctx.fillStyle = TV ? rgb(thermal(lerp(o.ta ?? 20, 37, 0.45))) : '#fff6d8'; ctx.beginPath(); ctx.ellipse(26, -4, 12, 16, 0.3, 0, 7); ctx.fill();
    // 頭轉到後面，嘴巴往左躺在背上
    ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.arc(14, -26, 20, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(6, -38); ctx.scale(-0.78, 0.78); ctx.rotate(-0.12);
    bill(0, 0, f, { ...o, pant: 0, eat: false }, TV);
    ctx.restore();
    if (!TV) { ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(20, -30, 4, 0.2, Math.PI - 0.2); ctx.stroke(); }
    // 背上的羽毛蓋住嘴巴
    ctx.fillStyle = featherCol; ctx.beginPath(); ctx.ellipse(-30, -30, 38, 16, -0.15, 0, 7); ctx.fill();
    // 尾巴折過來
    ctx.save(); ctx.translate(-30, 18); ctx.rotate(-2.5); rrect(-10, 0, 20, 60, 8); ctx.fill(); ctx.restore();
    if (!TV) text('z', 44 + Math.sin(time * 2) * 3, -64 - (time * 12 % 20), { size: 16, color: '#cfe3ff', outline: null });
  }

  // ---------- 玩法一：大嘴冷氣機 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const envNow = () => M.env(cg.lv, cg.s.t);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, held: false, key: false, tuck: false, demo: false, auto: false, scroll: 0, tk: 0, flash: 0, warnT: 0, got400: false, result: null });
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
    const s = cg.s; cg.endT = 0; cg.held = false; cg.key = false; cg.result = res;
    $('#open')?.classList.remove('down');
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(cw / 2, ch * 0.45); fanfare(); cg.flash = 0.5;
      floatText(cg.lv === M.LEVELS.length - 1 ? T('📸 實驗完成！', '📸 Experiment done!') : cg.lv === 3 ? T('🌅 天亮了！', '🌅 Good morning!') : T('撐過去了！', 'You made it!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-toucan-stars', best); }
        unlock(['fly', 'sun', 'rain', 'sleep', 'lab'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText(res === 'hot' ? T('🥵 熱昏了！', '🥵 Overheated!') : T('🥶 冷到發抖！', '🥶 Too cold!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) unlock('oops');
    }
    renderPanel();
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    const e0 = envNow();
    if (e0.wet > 0.05 && tab === 'game') for (let i = 0; i < 3 * e0.wet; i++) puff(rnd(-40, cw), -10, -60, rnd(700, 900), 'rain', 1, ch / 700 + 0.1);
    cg.tk += ((cg.s.tuck ? 1 : 0) - cg.tk) * Math.min(1, dt * 6);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto;
    let inp;
    if (auto) { inp = M.autopilot(cg.s, cg.lv); cg.tuck = inp.tuck; }
    else {
      const open = cg.held || cg.key;
      if (open && cg.tuck) cg.tuck = false;   // 按住打開：嘴巴從羽毛裡伸出來
      inp = { open, tuck: cg.tuck };
    }
    const wasOpen = cg.s.f > 0.5;
    cg.acc += dt;
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const b = cg.s;
      cg.s = M.step(b, inp, DT, cg.lv);
      const s = cg.s, e = M.env(cg.lv, s.t), eb = M.env(cg.lv, b.t);
      if (e.act !== eb.act) { floatText(L(ACT_TEXT[e.act]), cw / 2, ch * 0.24); pop(e.act === 'fly' ? 760 : 520, 0.08); if (e.act === 'sleep') tone('sine', 660, 330, 0.6, 0.06); }
      if (e.rain && !eb.rain) { floatText(T('🌧️ 下大雨了！', '🌧️ Downpour!'), cw / 2, ch * 0.2); hiss(2000, 800, 1.2, 0.1); tone('sawtooth', 90, 40, 0.8, 0.08, 0.2); cg.flash = 0.25; }
      if (!e.rain && eb.rain) floatText(T('🌤️ 雨停了', '🌤️ The rain stopped'), cw / 2, ch * 0.2);
      if (lvNow().lab && s.maxPct >= 400 && !cg.got400) { cg.got400 = true; shutter(); cg.flash = 0.4; floatText(T('📸 拍到 400%！', '📸 400% captured!'), cw / 2, ch * 0.22, true); buzz(60); }
      if (s.res) { finish(s.res); break; }
    }
    const nowOpen = cg.s.f > 0.5;
    if (nowOpen !== wasOpen) whoosh(nowOpen);
    const e = envNow(), b = e.band;
    if (e.act === 'fly') { cg.scroll += dt * 280; if (Math.floor(time * 7) !== Math.floor((time - dt) * 7)) flapSnd(); }
    // 太熱、太冷：心跳聲提醒；太熱冒熱氣，太冷冒冰晶
    cg.warnT -= dt;
    if ((cg.s.T > b.hi || cg.s.T < b.lo) && cg.warnT <= 0 && cg.stage === 'play') { beat(); cg.warnT = 0.9; buzz(30); }
    updatePlay();
  }

  // ---------- 畫「大嘴冷氣機」 ----------
  let U = 1, BX = 0, BY = 0;
  function layout() { U = clamp(Math.min(cw / 380, ch / 330), 0.72, 1.85); BX = cw * (narrow ? 0.4 : 0.42); BY = ch * 0.56; }
  function skyColors(e) {
    const L0 = lvNow(), t = cg.s.t;
    if (L0.id === 'fly') return ['#ffcf9a', '#8fd0ff'];
    if (L0.id === 'sun') return ['#d8f1ff', '#3ea6f5'];
    if (L0.id === 'rain') { const k = e.wet; return [mix('#bfe6ff', '#5d6b79', k), mix('#5fb6f0', '#2e3a48', k)]; }
    if (L0.id === 'night') { const k = clamp(t / 16, 0, 1); return [mix('#ffb36b', '#16224a', k), mix('#6f8fd8', '#070b1f', k)]; }
    return ['#3a4656', '#232c38'];
  }
  function mix(a, b, k) { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], k))).join(',')})`; }
  function drawForest(e) {
    const [top, bot] = skyColors(e), L0 = lvNow();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, bot); g.addColorStop(1, top); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    const night = L0.id === 'night' ? clamp(cg.s.t / 16, 0, 1) : 0;
    if (night > 0.3) { for (let i = 0; i < 50; i++) { const x = (i * 97.3) % cw, y = (i * 53.7) % (ch * 0.5); ctx.globalAlpha = (night - 0.3) * (0.5 + 0.5 * Math.sin(time * 2 + i)); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1.6, 1.6); } ctx.globalAlpha = 1; text('🌙', cw - 70, ch * 0.2, { size: 30, outline: null }); }
    if (L0.id === 'sun' || L0.id === 'fly') { const sx = L0.id === 'sun' ? cw * 0.75 : cw * 0.85, sy = L0.id === 'sun' ? ch * 0.13 : ch * 0.3; const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, 80 * U); sg.addColorStop(0, 'rgba(255,250,200,1)'); sg.addColorStop(0.3, 'rgba(255,220,120,.6)'); sg.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 80 * U, 0, 7); ctx.fill(); }
    // 遠的樹（慢慢移動）、近的樹（飛的時候快快移動）
    const darkK = Math.max(night, e.wet * 0.5);
    for (const [k, sp, col, h] of [[0, 0.25, mix('#3f8a5a', '#10241c', darkK), 0.62], [1, 0.6, mix('#2d6b44', '#0b1a14', darkK), 0.74]]) {
      ctx.fillStyle = col; const step = 70 + k * 40, off = (cg.scroll * sp) % step;
      ctx.beginPath(); ctx.moveTo(0, ch);
      for (let x = -step; x <= cw + step; x += step / 2) { const i = Math.floor((x + off + cg.scroll * sp) / (step / 2)); const yy = ch * h - (Math.sin(i * 1.7) * 0.5 + 0.5) * 40 * U - k * 10; ctx.lineTo(x - off, yy); }
      ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    }
    // 近處的樹幹和葉子
    const trunkStep = 260 * U, off = (cg.scroll * 1.1) % trunkStep;
    for (let x = -off - trunkStep; x < cw + trunkStep; x += trunkStep) {
      ctx.fillStyle = mix('#5a3d22', '#1c130b', darkK); ctx.fillRect(x + 30 * U, ch * 0.35, 16 * U, ch);
      ctx.fillStyle = mix('#256b3a', '#0a1a10', darkK); for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.ellipse(x + 38 * U + Math.cos(j * 1.9) * 40 * U, ch * 0.3 + Math.sin(j * 2.3) * 20 * U, 46 * U, 26 * U, j, 0, 7); ctx.fill(); }
    }
  }
  /** 樹枝：休息時在腳下；飛的時候舊樹枝往左跑走，快到的時候新樹枝從右邊滑進來。 */
  function branchOffset() {
    const L0 = lvNow(), t = cg.s.t; let off = 0;
    for (let i = 0; i < L0.segs.length; i++) {
      const [t0, a] = L0.segs[i], t1 = L0.segs[i + 1] ? L0.segs[i + 1][0] : L0.dur;
      if (a === 'fly' && t >= t0 && t < t1) { const u = t - t0, v = t1 - t; off = v < 0.8 ? v * cw * 1.25 : -u * cw * 1.25; if (u > 0.8 && v >= 0.8) off = -cw * 3; }
    }
    return off;
  }
  function drawBranch(off, darkK) {
    const y = BY + 50 * U;
    ctx.save(); ctx.translate(off, 0);
    ctx.strokeStyle = mix('#6b4a2b', '#22170d', darkK); ctx.lineWidth = 13 * U; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, y + 22 * U); ctx.quadraticCurveTo(BX - 40 * U, y + 4 * U, BX + 60 * U, y); ctx.stroke();
    ctx.lineWidth = 5 * U; ctx.beginPath(); ctx.moveTo(BX + 20 * U, y); ctx.lineTo(BX + 70 * U, y - 30 * U); ctx.stroke();
    ctx.fillStyle = mix('#3c9a52', '#0d2214', darkK); for (const [dx, dy] of [[70, -36], [80, -24], [62, -44], [-10, 6], [10, 0]]) { ctx.beginPath(); ctx.ellipse(BX + dx * U, y + dy * U, 12 * U, 6 * U, 0.6, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawSunbeam(e) {
    if (e.act !== 'sun') return;
    const g = ctx.createLinearGradient(BX + 160 * U, 0, BX, BY); g.addColorStop(0, 'rgba(255,240,170,.0)'); g.addColorStop(0.4, 'rgba(255,240,170,.35)'); g.addColorStop(1, 'rgba(255,230,140,.45)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(BX + 120 * U, 0); ctx.lineTo(BX + 260 * U, 0); ctx.lineTo(BX + 110 * U, BY + 70 * U); ctx.lineTo(BX - 110 * U, BY + 70 * U); ctx.closePath(); ctx.fill();
  }
  function drawLabRoom(e) {
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#2b3542'); g.addColorStop(1, '#1a212b'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 牆上的格子、窗戶
    ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1; for (let x = 0; x < cw; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch * 0.78); ctx.stroke(); }
    ctx.fillStyle = '#151b23'; ctx.fillRect(0, ch * 0.78, cw, ch);
    // 溫度控制器：數字越來越大
    const tx = narrow ? cw - 108 : cw - 150, ty = narrow ? 78 : ch * 0.28;
    ctx.fillStyle = '#0d1117'; rrect(tx, ty, narrow ? 92 : 120, 50, 8); ctx.fill(); ctx.strokeStyle = '#4a5a6c'; ctx.lineWidth = 2; ctx.stroke();
    text(`${e.ta.toFixed(1)}°C`, tx + (narrow ? 46 : 60), ty + 22, { size: narrow ? 20 : 24, color: e.ta < 17 ? '#8fd0ff' : e.ta < 26 ? '#ffe08a' : '#ff8a6a', outline: null, weight: 900 });
    text(T('室溫', 'Room'), tx + (narrow ? 46 : 60), ty + 42, { size: 11, color: '#9fb0c2', outline: null });
    // 棲木（實驗室的木棒）
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 10 * U; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(BX - 90 * U, BY + 50 * U); ctx.lineTo(BX + 90 * U, BY + 50 * U); ctx.stroke();
    ctx.lineWidth = 6 * U; ctx.beginPath(); ctx.moveTo(BX - 70 * U, BY + 50 * U); ctx.lineTo(BX - 70 * U, ch * 0.86); ctx.moveTo(BX + 70 * U, BY + 50 * U); ctx.lineTo(BX + 70 * U, ch * 0.86); ctx.stroke();
  }
  /** 熱像儀：腳架上的相機，加上右下角的熱像畫面。 */
  function drawCamera(e) {
    const s = cg.s, iw = narrow ? 118 : 170, ih = iw * 0.72, ix = cw - iw - 10, iy = ch - ih - 30;
    ctx.fillStyle = '#05070b'; rrect(ix - 3, iy - 18, iw + 6, ih + 21, 8); ctx.fill();
    text(`📷 ${T('熱像儀', 'Thermal camera')}`, ix + 4, iy - 8, { size: 11, color: '#ffd56a', outline: null, align: 'left' });
    ctx.save(); rrect(ix, iy, iw, ih, 5); ctx.clip();
    tvLo = Math.min(e.ta, 30) - 3; tvHi = 41.5;
    const bg = thermal(e.ta); ctx.fillStyle = rgb(bg); ctx.fillRect(ix, iy, iw, ih);
    toucan(ix + iw * 0.36, iy + ih * 0.58, iw / 330, { f: s.f, tb: M.billTemp(s, e), tuck: cg.tk, thermalView: true, ta: e.ta });
    ctx.restore();
    // 色條
    for (let i = 0; i < 20; i++) { ctx.fillStyle = rgb(thermal(tvLo + i * (tvHi - tvLo) / 20)); ctx.fillRect(ix + 4 + i * (iw - 8) / 20, iy + ih - 7, (iw - 8) / 20 + 1, 4); }
    tvLo = 12; tvHi = 42;
    const pct = Math.max(0, Math.round(s.pct));
    chip(`${T('大嘴散熱', 'Bill')} ${pct}%`, ix + iw - 4, iy + 4, { align: 'right', size: 12, color: pct >= 400 ? '#ffd56a' : '#fff', bg: pct >= 400 ? 'rgba(120,60,0,.85)' : 'rgba(0,0,0,.55)' });
  }
  /** 從大嘴冒出來的熱（波浪線）；嘴巴吸熱時是往裡面的箭頭。 */
  function drawHeat(x0, y0, s, q, tuck) {
    if (tuck > 0.5) return;
    const n = clamp(q / 60, 0, 7);
    ctx.lineCap = 'round';
    for (let i = 0; i < Math.ceil(n); i++) {
      const a = Math.min(1, n - i), px = x0 + (30 + i * 16) * s, ph = (time * 1.4 + i * 0.37) % 1;
      ctx.strokeStyle = `rgba(255,${Math.round(120 + i * 12)},60,${0.75 * a * (1 - ph)})`; ctx.lineWidth = 3 * s;
      ctx.beginPath(); for (let k = 0; k <= 10; k++) { const yy = y0 - (20 + ph * 70 + k * 4) * s, xx = px + Math.sin(k * 0.9 + time * 6 + i) * 4 * s; if (k) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke();
    }
    if (q < -5) {
      const m = clamp(-q / 30, 1, 5);
      for (let i = 0; i < m; i++) { const ph = (time * 1.2 + i * 0.3) % 1, px = x0 + (40 + i * 20) * s, py = y0 - (90 - ph * 60) * s; ctx.strokeStyle = `rgba(255,90,60,${0.9 * (1 - ph)})`; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(px, py - 16 * s); ctx.lineTo(px, py); ctx.lineTo(px - 6 * s, py - 7 * s); ctx.moveTo(px, py); ctx.lineTo(px + 6 * s, py - 7 * s); ctx.stroke(); }
    }
  }
  /** 左邊的溫度計：紅色＝太熱、綠色＝舒服、黃色＝還可以、藍色＝太冷。 */
  const TMIN = 35, TMAX = 45;
  function drawThermo(e) {
    const x = 10, w = 32, y0 = 74, y1 = ch - 34, s = cg.s, b = e.band;
    const ty = (tc) => y1 - (clamp(tc, TMIN, TMAX) - TMIN) / (TMAX - TMIN) * (y1 - y0);
    ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(x - 4, y0 - 26, w + 8, y1 - y0 + 52, 14); ctx.fill();
    text(T('體溫', 'Body'), x + w / 2, y0 - 14, { size: 11, color: '#cfe3f1', outline: null });
    const zones = [[TMIN, b.failLo, '#2f55b8'], [b.failLo, b.lo, '#6fa8ff'], [b.lo, b.clo, '#e8c547'], [b.clo, b.chi, '#3fd17a'], [b.chi, b.hi, '#e8c547'], [b.hi, b.failHi, '#ff8a3d'], [b.failHi, TMAX, '#d9302a']];
    ctx.save(); rrect(x, y0, w, y1 - y0, 10); ctx.clip();
    ctx.fillStyle = '#0b1220'; ctx.fillRect(x, y0, w, y1 - y0);
    for (const [a, c2, col] of zones) { ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fillRect(x + 3, ty(c2), w - 6, ty(a) - ty(c2) - 1); }
    ctx.globalAlpha = 1; ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; rrect(x, y0, w, y1 - y0, 10); ctx.stroke();
    // 水銀
    const my = ty(s.T), hot = s.T > b.hi, cold = s.T < b.lo;
    ctx.fillStyle = hot ? '#ff3b2f' : cold ? '#5aa9ff' : '#ffffff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.5; rrect(x + w / 2 - 4, my, 8, y1 - my + 6, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w / 2, y1 + 8, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 3, my); ctx.lineTo(x + w + 3, my); ctx.stroke();
    // 目前體溫的數字
    const lab = `${s.T.toFixed(1)}°`;
    chip(lab, x + w + 6, my - 11, { size: 13, color: hot ? '#ffb4a8' : cold ? '#bfe0ff' : '#fff', bg: hot ? 'rgba(160,30,20,.85)' : cold ? 'rgba(30,70,160,.85)' : 'rgba(8,14,24,.8)' });
    text('🥵', x + w / 2, y0 + 10, { size: 14, outline: null }); text('🥶', x + w / 2, y1 - 6, { size: 14, outline: null });
  }
  /** 上面的時間軸：什麼時候起飛、曬太陽、下雨、睡覺。 */
  const ACT_COL = { perch: '#3f8f5a', eat: '#c2558a', fly: '#ff8a3d', sun: '#f2c94c', sleep: '#33457a' };
  const ACT_ICO = { perch: '🌿', eat: '🍒', fly: '🪽', sun: '☀️', sleep: '🌙' };
  function drawTimeline(e) {
    const L0 = lvNow(), x0 = 52, x1 = cw - 62, y = 10, h = 26, W = x1 - x0, s = cg.s;
    ctx.fillStyle = 'rgba(8,14,24,.7)'; rrect(x0 - 4, y - 4, W + 8, h + 8, 10); ctx.fill();
    ctx.save(); rrect(x0, y, W, h, 7); ctx.clip();
    if (L0.lab) {
      for (let i = 0; i < 40; i++) { const t = i / 40 * L0.dur; ctx.fillStyle = rgb(thermal(M.airAt(L0, t), 8, 40)); ctx.fillRect(x0 + i / 40 * W, y, W / 40 + 1, h); }
    } else {
      for (let i = 0; i < L0.segs.length; i++) { const [t0, a] = L0.segs[i], t1 = L0.segs[i + 1] ? L0.segs[i + 1][0] : L0.dur; ctx.fillStyle = ACT_COL[a]; ctx.fillRect(x0 + t0 / L0.dur * W, y, (t1 - t0) / L0.dur * W, h); }
      for (const [a, b2] of L0.rain) { ctx.fillStyle = 'rgba(90,140,220,.75)'; ctx.fillRect(x0 + a / L0.dur * W, y, (b2 - a) / L0.dur * W, h * 0.4); }
    }
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x0, y, s.t / L0.dur * W, h);
    ctx.restore();
    if (!L0.lab) for (let i = 0; i < L0.segs.length; i++) { const [t0, a] = L0.segs[i], t1 = L0.segs[i + 1] ? L0.segs[i + 1][0] : L0.dur, wpx = (t1 - t0) / L0.dur * W; if (wpx > 20) text(ACT_ICO[a], x0 + (t0 + t1) / 2 / L0.dur * W, y + h / 2 + 1, { size: 14, outline: null }); }
    for (const [a, b2] of L0.rain) if ((b2 - a) / L0.dur * W > 20) text('🌧️', x0 + (a + b2) / 2 / L0.dur * W, y + 4, { size: 11, outline: null });
    if (L0.lab) { text('10°C', x0 + 18, y + h / 2, { size: 11, color: '#fff' }); text('35°C', x1 - 18, y + h / 2, { size: 11, color: '#fff' }); }
    const mx = x0 + s.t / L0.dur * W; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(mx, y + h + 2); ctx.lineTo(mx - 6, y + h + 10); ctx.lineTo(mx + 6, y + h + 10); ctx.closePath(); ctx.fill(); ctx.fillRect(mx - 1.5, y - 2, 3, h + 4);
    // 下面一排：氣溫、時間
    chip(`🌡️ ${T('空氣', 'Air')} ${Math.round(e.ta)}°C`, x0, y + h + 12, { size: 13, color: e.ta >= s.T ? '#ffb4a8' : '#fff' });
    chip(`⏱ ${Math.floor(s.t)} / ${L0.dur} ${T('秒', 's')}`, x1, y + h + 12, { align: 'right', size: 13 });
  }
  /** 畫面上的操作提示：什麼時候要按、要放開、要塞羽毛。 */
  function drawHint(e) {
    if (cg.stage === 'ready') {
      const a = 0.6 + 0.4 * Math.sin(time * 4);
      ctx.globalAlpha = a; text(T('👆 按住：打開嘴巴的血管', '👆 Hold: open the bill’s blood vessels'), cw / 2 + 20, ch - 50, { size: narrow ? 15 : 18, color: '#ffd56a' }); ctx.globalAlpha = 1;
      return;
    }
    if (cg.stage !== 'play') return;
    const s = cg.s, b = e.band, L0 = lvNow(), n = M.nextAct(L0, s.t);
    let msg = null, col = '#ffd56a';
    if (n && n.act === 'fly' && n.t - s.t < 1.4 && e.act !== 'fly') msg = T('🪽 要起飛了！準備開冷氣', '🪽 Take-off soon! Get ready to open');
    else if (e.sleep && !s.tuck && s.T < b.chi && s.f < 0.5) msg = T('🪶 把嘴塞進羽毛！', '🪶 Tuck your bill in!');
    else if (s.T > b.chi + 0.15 && s.f < 0.5) { msg = T('🔥 好熱！按住打開', '🔥 Hot! Hold to open'); col = '#ff9a6a'; }
    else if (s.T < b.clo - 0.15 && s.f > 0.5) { msg = T('🥶 太涼了！放開關上', '🥶 Too cool! Let go'); col = '#9fd0ff'; }
    else if (e.rain && s.f > 0.5) { msg = T('🌧️ 下雨！關冷氣', '🌧️ Rain! Switch it off'); col = '#9fd0ff'; }
    else if (L0.lab && e.ta > 17 && e.ta < 21.5 && cg.s.maxPct < 400) msg = T('📸 現在全開，拍 400%！', '📸 Open fully now for 400%!');
    else if (L0.lab && e.ta < 16 && !s.tuck && s.f < 0.5) msg = T('🪶 好冷，塞進羽毛', '🪶 Cold: tuck in');
    if (msg) text(msg, cw / 2 + 20, ch - 48, { size: narrow ? 15 : 18, color: col });
  }
  function drawGame() {
    screen(); layout();
    const e = envNow(), s = cg.s, L0 = lvNow();
    const sx = shake > 0 ? rnd(-6, 6) * shake : 0, sy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(sx, sy);
    const darkK = L0.id === 'night' ? clamp(s.t / 16, 0, 1) : e.wet * 0.5;
    if (L0.lab) drawLabRoom(e); else { drawForest(e); drawSunbeam(e); const off = branchOffset(); if (off > -cw * 2) drawBranch(off, darkK); }
    // 巨嘴鳥
    const flying = e.act === 'fly' && cg.stage !== 'fail', b = e.band;
    const by = BY + (flying ? Math.sin(time * 7) * 10 * U - 20 * U : 0);
    const hot = s.T > b.hi, cold = s.T < b.lo;
    const faint = cg.stage === 'fail' && cg.result === 'hot' ? Math.min(1, cg.endT * 1.5) : 0;
    const tb = M.billTemp(s, e);
    toucan(BX, by, U, { f: s.f, tb, pant: hot || faint ? 0.6 + 0.4 * Math.sin(time * 18) : 0, puff: cold || cg.result === 'cold' ? 1 : 0, fly: flying, flap: time * 14, tuck: cg.tk, faint, eat: e.act === 'eat' && cg.stage === 'play', sleepy: e.sleep, ta: e.ta });
    if (cg.tk < 0.5) drawHeat(BX + (flying ? 52 : 22) * U, by + (flying ? -18 : -48) * U, U, s.pct, cg.tk);
    // 太熱冒熱氣、太冷冒冰晶
    if ((hot || faint) && Math.random() < 0.3) puff(BX + rnd(-30, 30) * U, by - 70 * U, rnd(-10, 10), -60, 'steam', 4 * U, 1, '#ffd0b0');
    if ((cold || cg.result === 'cold') && Math.random() < 0.15) puff(BX + rnd(-50, 60) * U, by + rnd(-80, 30) * U, 0, 20, 'ice', 4, 1);
    if (faint) for (let i = 0; i < 3; i++) text('💫', BX + Math.cos(time * 4 + i * 2.1) * 30 * U, by - 90 * U + Math.sin(time * 4 + i * 2.1) * 8 * U, { size: 16 * U, outline: null });
    if (L0.lab) drawCamera(e);
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    drawTimeline(e); drawThermo(e); drawHint(e);
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.45)'; ctx.fillRect(0, 0, cw, ch);
      text(L(LEVEL_TEXT[L0.id].name), cw / 2 + 20, ch * 0.3, { size: narrow ? 22 : 30, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2 + 20, ch * 0.3 + (narrow ? 30 : 38), { size: narrow ? 14 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：大嘴研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  const NV = () => VIEW.w < 900;   // 手機：畫面窄，用 620 寬的版面
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; rs.open = false; rs.pressing = false; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-toucan-lab', labDone); } const card = { wave: 'wave', beak: 'foam', allen: 'allen', cool: 'nosweat' }[id]; unlock(card); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  // 熱往哪裡跑
  function setScene(i) { if (!M.SCENES[i]) return; rs.scene = i; pop(500 + i * 120, 0.08); renderPanel(); }
  function stepWave(dt) {
    const sc = M.SCENES[rs.scene];
    if (rs.open) {
      rs.openT[rs.scene] += dt;
      if (rs.openT[rs.scene] > 1 && !rs.tried[sc.id]) { rs.tried[sc.id] = true; ding(); floatText(sc.id === 'wave' ? T('😱 熱跑進來了！', '😱 Heat is pouring in!') : T('✅ 記下來了', '✅ Noted'), cw / 2, ch * 0.25); renderPanel(); }
    }
  }
  function waveAnswer(i) { if (rs.waveQ === 1) return; rs.waveQ = i; if (i === 1) setTimeout(() => labCard('wave'), 400); else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
  function drawWave() {
    view();
    const sc = M.SCENES[rs.scene], q = rs.open ? M.sceneFlow(sc.ta) : 5;
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
    const cols = { cool: ['#8fd0ff', '#d9f2ff'], hot: ['#ffb45c', '#ffe7a8'], wave: ['#ff5a36', '#ffb070'] }[sc.id];
    g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    if (sc.id === 'wave') for (let i = 0; i < 8; i++) { ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 4; ctx.beginPath(); for (let k = 0; k < 30; k++) { const x = k * 36, y = 120 + i * 60 + Math.sin(k * 0.6 + time * 3 + i) * 8; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
    const n = NV(), tx = n ? 190 : 330, ty = n ? 400 : 380, ts = n ? 1.6 : 1.9, W = VIEW.w;
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, ty + 90 * ts / 1.9); ctx.lineTo(tx + 190, ty + 70 * ts / 1.9); ctx.stroke();
    const tb = rs.open ? lerp(sc.ta, M.BODY_T, 0.9) : lerp(sc.ta, M.BODY_T, 0.15);
    toucan(tx, ty, ts, { f: rs.open ? 1 : 0.05, tb, ta: sc.ta });
    if (rs.open) drawHeat(tx + 22 * ts, ty - 48 * ts, ts, q, 0);
    vtext(`${T('空氣', 'Air')} ${sc.ta}°C`, W - (n ? 205 : 140), n ? 70 : 60, { size: n ? 34 : 30, color: '#fff' });
    vtext(`${T('身體', 'Body')} ${M.BODY_T}°C`, W - (n ? 205 : 140), n ? 116 : 105, { size: n ? 28 : 24, color: '#fff3d6' });
    if (rs.open) {
      const inn = q < 0;
      vtext(inn ? T('熱從空氣跑進嘴巴！', 'Heat flows INTO the bill!') : T('熱從嘴巴跑到空氣', 'Heat flows out of the bill'), n ? W / 2 : 760, n ? 540 : 560, { size: n ? 30 : 26, color: inn ? '#ffe0d0' : '#fff' });
      vtext(inn ? T('🌡️ 身體變熱 ↑', '🌡️ Body warms ↑') : T('🌡️ 身體變涼 ↓', '🌡️ Body cools ↓'), n ? W / 2 : 760, n ? 585 : 600, { size: n ? 26 : 22, color: inn ? '#ffd0c0' : '#e3f6ff' });
    } else vtext(n ? T('👆 按住畫面：打開血管', '👆 Hold to open the vessels') : T('👆 按住畫面或按鈕：打開嘴巴的血管', '👆 Hold the screen or button to open the vessels'), W / 2, n ? 575 : 590, { size: n ? 30 : 22, color: '#1d2433', outline: 'rgba(255,255,255,.7)' });
  }
  // 打造輕巧大嘴
  function pickBeak(i) { rs.beak = i; rs.load = 0; rs.pressing = false; pop(520 + i * 80, 0.08); renderPanel(); }
  function stepBeak(dt) {
    if (rs.beak < 0) return;
    const b = M.BEAKS[rs.beak], before = rs.load;
    rs.load = clamp(rs.load + (rs.pressing ? dt / 1.4 : -dt / 0.6), 0, 1);
    if (rs.load >= 1 && before < 1) {
      const v = b.weight > M.HEAVY ? 'heavy' : b.dent ? 'dent' : 'ok';
      rs.tested[b.id] = v;
      if (v === 'ok') { setTimeout(() => labCard('beak'), 300); floatText(T('💪 又輕又不會凹！', '💪 Light and dent-free!'), cw / 2, ch * 0.25, true); }
      else { tone('square', 200, 120, 0.3, 0.06); shake = 0.3; floatText(v === 'heavy' ? T('😵 頭太重，往前栽！', '😵 Too heavy, tipping over!') : T('💥 凹下去了！', '💥 It dented!'), cw / 2, ch * 0.25, true); }
      renderPanel();
    }
    if (rs.pressing && Math.floor(time * 8) !== Math.floor((time - dt) * 8)) tone('sine', 160 + rs.load * 200, 120, 0.06, 0.04);
  }
  function drawBeak() {
    view();
    ctx.fillStyle = '#13202f'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const n = NV(), W = VIEW.w;
    if (rs.beak < 0) { vtext(n ? T('👇 先在下面選一種材料', '👇 Pick a material below') : T('👉 先在右邊選一種材料，做一張大嘴', '👉 Pick a material on the right to build a bill'), W / 2, 320, { size: n ? 34 : 26, color: '#ffd56a' }); return; }
    const b = M.BEAKS[rs.beak], ld = rs.load, verdict = rs.tested[b.id];
    // 左邊：大嘴的剖面，上面有一顆果子壓下來
    const bend = b.bend * ld * 40, dent = b.dent ? Math.max(0, ld - 0.5) * 2 : 0;
    ctx.save(); ctx.translate(n ? 50 : 70, n ? 220 : 260);
    const shellPath = () => { ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(260, -110 + dent * 70, 520, 0 + bend); ctx.quadraticCurveTo(260, 70, 0, 60); ctx.closePath(); };
    shellPath(); ctx.fillStyle = '#f59a2a'; ctx.fill();
    // 裡面
    ctx.save(); ctx.translate(0, 0); ctx.scale(0.94, 0.8); shellPath(); ctx.restore();
    ctx.save(); shellPath(); ctx.clip();
    const inner = () => { ctx.beginPath(); ctx.moveTo(10, -46); ctx.quadraticCurveTo(260, -92 + dent * 80, 500, 0 + bend); ctx.quadraticCurveTo(260, 56, 10, 46); ctx.closePath(); };
    inner();
    if (b.id === 'bone') { ctx.fillStyle = '#efe6d2'; ctx.fill(); }
    else if (b.id === 'keratin') { ctx.fillStyle = '#e08a2a'; ctx.fill(); for (let i = 0; i < 8; i++) { ctx.strokeStyle = 'rgba(120,60,10,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, -30 + i * 9); ctx.quadraticCurveTo(260, -60 + i * 9, 500, bend); ctx.stroke(); } }
    else if (b.id === 'shell') { ctx.fillStyle = '#2a1a10'; ctx.fill(); }
    else { ctx.fillStyle = '#2a1a10'; ctx.fill(); ctx.save(); inner(); ctx.clip(); ctx.strokeStyle = '#efe6d2'; ctx.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = 20 + (i * 37) % 480, y = -45 + ((i * 53) % 90), r = 10 + (i % 4) * 3; ctx.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2; ctx.lineTo(x + Math.cos(a) * r, y + bend * x / 520 + Math.sin(a) * r); } ctx.stroke(); } ctx.restore(); }
    ctx.restore();
    shellPath(); ctx.strokeStyle = '#7a3e0e'; ctx.lineWidth = 6; ctx.stroke();
    // 壓下來的果子／手指
    const fy = -120 + ld * 50 + dent * 50;
    vtext('🍈', 260, fy, { size: 54, outline: null });
    if (rs.pressing || ld > 0) { ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(260, fy + 30); ctx.lineTo(260, fy + 48); ctx.stroke(); }
    ctx.restore();
    // 右邊：巨嘴鳥戴上這張嘴：太重就往前栽
    const tilt = b.weight > M.HEAVY ? Math.min(1, ld * 1.3) * 0.9 : 0, px = n ? 470 : 800, pk = n ? 0.85 : 1.1, py = n ? 500 : 470;
    ctx.save(); ctx.translate(px, py); ctx.rotate(tilt);
    toucan(0, -6, pk, { f: 0, tb: 30, faint: 0 });
    ctx.restore();
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px - 100 * pk / 1.1, py + 55 * pk / 1.1); ctx.lineTo(W - 12, py + 55 * pk / 1.1); ctx.stroke();
    // 重量條
    const wx = n ? 40 : 640, wy = n ? 600 : 580; ctx.fillStyle = '#0b1626'; rrect(wx, wy, 320, 24, 12); ctx.fill();
    ctx.fillStyle = b.weight > M.HEAVY ? '#ff6a4d' : '#5be28a'; rrect(wx, wy, 320 * b.weight / 100, 24, 12); ctx.fill();
    ctx.strokeStyle = '#ffd56a'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx + 320 * M.HEAVY / 100, wy - 8); ctx.lineTo(wx + 320 * M.HEAVY / 100, wy + 32); ctx.stroke(); ctx.setLineDash([]);
    vtext(`${T('重量', 'Weight')} ${b.weight}`, n ? wx + 60 : wx - 70, n ? wy - 22 : wy + 12, { size: n ? 26 : 20 });
    vtext(T('太重', 'Too heavy'), wx + 320 * M.HEAVY / 100 + 46, wy - 16, { size: 15, color: '#ffd56a' });
    vtext(`${L(BEAK_TEXT[b.id].name)}`, n ? W / 2 : 330, n ? 40 : 70, { size: n ? 36 : 30, color: '#ffd56a' });
    const vy2 = n ? 375 : 470, vx2 = n ? W / 2 : 330;
    if (verdict) vtext(verdict === 'ok' ? T('✅ 輕、強、不會凹', '✅ Light, strong, no dent') : verdict === 'heavy' ? T('❌ 太重了', '❌ Too heavy') : T('❌ 一壓就凹', '❌ Dents when pressed'), vx2, vy2, { size: n ? 34 : 28, color: verdict === 'ok' ? '#9ff0b8' : '#ffb4a8' });
    else vtext(n ? T('👆 按住「壓壓看」', '👆 Hold “Press test”') : T('👆 按住「壓壓看」，用果子壓下去', '👆 Hold “Press test” to push down with a fruit'), vx2, vy2, { size: n ? 30 : 22, color: '#cfe3f1' });
  }
  // 艾倫法則
  function allenPick(k) {
    const pl = M.PLACES[rs.allenI]; if (!pl) return;
    if (k === pl.want) { rs.allenPick[pl.id] = k; rs.allenI++; rs.allenWrong = null; ding(); if (rs.allenI >= M.PLACES.length) setTimeout(() => labCard('allen'), 400); }
    else { rs.allenWrong = k; tone('square', 220, 160, 0.2, 0.05); }
    renderPanel();
  }
  function drawAllen() {
    view();
    const cols = { tropic: ['#1f6b3a', '#7fd37a'], mild: ['#3f7d5a', '#cfe9a8'], cold: ['#9fb9d6', '#f3f8ff'] };
    const n = NV(), cwid = VIEW.w / 3;
    M.PLACES.forEach((p, i) => {
      const x = i * cwid, g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, cols[p.id][1]); g.addColorStop(1, cols[p.id][0]);
      ctx.fillStyle = g; ctx.fillRect(x, 0, cwid + 1, VIEW.h);
      if (rs.allenI === i) { ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 8; ctx.strokeRect(x + 4, 4, cwid - 8, VIEW.h - 8); }
      vtext(PLACE_TEXT[p.id].ico, x + cwid / 2, n ? 110 : 48, { size: 40, outline: null });
      vtext(L(PLACE_TEXT[p.id].name), x + cwid / 2, n ? 160 : 100, { size: n ? (lang ? 19 : 26) : 26 });
      if (p.id === 'cold') for (let k = 0; k < 14; k++) vtext('❄', x + (k * 71) % (cwid - 20) + 10, 130 + ((k * 113 + time * 30) % 460), { size: 16, color: '#fff', outline: null });
      const got = rs.allenPick[p.id];
      if (got) { const sc = { S: 0.42, M: 0.7, L: 1 }[got], k = n ? 0.82 : 1.15; toucan(x + cwid * 0.3, 380, k, { f: 0, tb: 28, scaleBill: sc }); vtext(L(BILL_TEXT[got]), x + cwid / 2, 560, { size: n ? 28 : 22 }); }
      else vtext('❔', x + cwid / 2, 360, { size: 70, outline: null });
    });
    if (rs.allenI < M.PLACES.length) vtext(n ? T('👇 選一種嘴巴', '👇 Pick a bill') : T('👉 選一種嘴巴，放到發亮的地方', '👉 Pick a bill for the glowing place'), VIEW.w / 2, n ? 590 : 612, { size: n ? 30 : 22, color: '#fff3d6' });
  }
  // 鳥怎麼散熱
  function coolAnswer(yes) {
    const it = M.COOL[rs.coolI]; if (!it) return;
    if (yes === it.ok) { rs.coolI++; rs.coolWrong = null; ding(); if (rs.coolI >= M.COOL.length) setTimeout(() => labCard('cool'), 400); }
    else { rs.coolWrong = it.id; tone('square', 220, 160, 0.2, 0.05); }
    renderPanel();
  }
  function drawCool() {
    view();
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#ffcf8a'); g.addColorStop(1, '#ff9a5a'); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const it = M.COOL[Math.min(rs.coolI, M.COOL.length - 1)], done = rs.coolI >= M.COOL.length;
    const n = NV(), tx = n ? 180 : 300, ty = n ? 450 : 410, ts = n ? 1.55 : 1.9, k = ts / 1.9;
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, ty + 90 * k); ctx.lineTo(tx + 260 * k, ty + 70 * k); ctx.stroke();
    const show = done ? 'bill' : it.id;
    toucan(tx, ty, ts, { f: show === 'bill' ? 1 : 0, tb: show === 'bill' ? 39 : 32, pant: show === 'pant' || show === 'gular' ? 0.6 + 0.4 * Math.sin(time * 16) : 0 });
    if (show === 'bill') drawHeat(tx + 22 * ts, ty - 48 * ts, ts, 250, 0);
    if (show === 'gular') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(tx + 30 * k, ty - 45 * k, (30 + j * 12 + Math.sin(time * 30) * 3) * k, -0.6, 0.6); ctx.stroke(); } }
    if (show === 'legs') { ctx.strokeStyle = `rgba(255,80,60,${0.5 + 0.5 * Math.sin(time * 6)})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(tx - 5 * k, ty + 65 * k); ctx.lineTo(tx + 5 * k, ty + 95 * k); ctx.stroke(); }
    if (show === 'sweat') for (let j = 0; j < 6; j++) vtext('💧', tx - 80 * k + j * 40 * k, ty - 110 * k + ((time * 80 + j * 50) % 160) * k, { size: 26, outline: null });
    const qx = n ? VIEW.w / 2 : 760;
    if (!done) { vtext(T('鳥會用這招散熱嗎？', 'Do birds cool down like this?'), qx, n ? 50 : 160, { size: n ? 32 : 28, color: '#1d2433', outline: 'rgba(255,255,255,.8)' }); vtext(`${COOL_TEXT[it.id].ico} ${L(COOL_TEXT[it.id].q)}`, qx, n ? 110 : 240, { size: n ? (lang ? 26 : 34) : 30, color: '#fff' }); vtext(`${rs.coolI + 1} / ${M.COOL.length}`, qx, n ? 160 : 300, { size: 22, color: '#1d2433', outline: null }); }
    else vtext(T('🎉 全部分對了！', '🎉 All sorted!'), qx, n ? 80 : 200, { size: 34, color: '#fff' });
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s, e = envNow(), b = e.band;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>溫度計往上衝就打開，回到綠色就放開</b>；下雨關、睡覺塞羽毛。換你！', 'See? <b>Open when the thermometer shoots up, let go when it is back in the green</b>; close in the rain and tuck in to sleep. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：體溫失控！', ' You got a <b>collector card</b>: out of control!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>溫度計往上衝就打開，回到綠色就放開</b>。', 'Watch the Captain: <b>open when the thermometer shoots up, let go when it is back in the green</b>.');
    if (e.sleep && s.t - lv.sleepAt < 4 && s.T > b.chi) return T('<b>睡著了，體溫要降一點！</b>先按住打開，讓嘴巴把熱散掉。', '<b>Falling asleep: let your temperature drop a little!</b> Hold to open and dump some heat.');
    if (e.sleep && !s.tuck) return T('體溫降下來了，<b>按「🪶 塞進羽毛」</b>，把大嘴轉到背上保暖。', 'Your temperature has dropped: <b>press “🪶 Tuck in”</b> and turn your bill onto your back to keep warm.');
    if (e.sleep) return T('<b>呼～</b>嘴巴塞在羽毛裡，尾巴蓋過來，熱就不會從大嘴跑掉。', '<b>Zzz…</b> With the bill tucked into the feathers and the tail folded over, heat cannot escape through it.');
    if (s.T > b.hi) return T('<b>太熱了！</b>按住打開嘴巴的血管，讓熱從大嘴跑出去！', '<b>Too hot!</b> Hold to open the bill’s blood vessels and let the heat out!');
    if (s.T < b.lo) return lv.lab && e.ta < 16 ? T('<b>好冷！</b>房間還很冷，關掉冷氣，按「🪶 塞進羽毛」。', '<b>Brr!</b> The room is still cold: switch off and press “🪶 Tuck in”.') : T('<b>太冷了！</b>放開，關上嘴巴的血管，熱就會留在身體裡。', '<b>Too cold!</b> Let go to close the bill’s blood vessels and keep the heat in.');
    if (e.rain) return T('<b>下大雨！</b>嘴巴濕濕的，散熱變兩倍，小心別開太久。', '<b>Pouring rain!</b> A wet bill loses heat twice as fast, so do not open for long.');
    if (e.act === 'fly') return T('<b>飛行好熱！</b>身體產熱是休息的 5 倍，打開大嘴散熱。', '<b>Flying is hot!</b> Your body makes 5 times as much heat as at rest: open the bill.');
    if (e.act === 'sun') return T('<b>曬到太陽了！</b>熱一直跑進來，打開冷氣。', '<b>In the sunshine!</b> Heat keeps coming in: open up.');
    if (lv.lab) return e.ta < 17 ? T('房間很冷：<b>關冷氣</b>，可以把嘴塞進羽毛。', 'The room is cold: <b>air conditioning off</b>; you can tuck your bill in.') : e.ta < 26 ? T(`房間 ${Math.round(e.ta)}°C，嘴巴開始發熱了！${cg.s.maxPct < 400 ? '全開一下，拍到 <b>400%</b>！' : '你拍到 400% 了！'}`, `The room is ${Math.round(e.ta)}°C and the bill is warming up! ${cg.s.maxPct < 400 ? 'Open fully for a moment to capture <b>400%</b>!' : 'You captured 400%!'}`) : T('好熱的房間！<b>整張嘴都打開</b>，熱像儀上的大嘴亮得像燈泡。', 'A hot room! <b>Open the whole bill</b>: it glows like a light bulb on the thermal camera.');
    return T('很好！體溫在<b>綠色區</b>。看上面的時間軸，準備下一次起飛。', 'Good! Your temperature is in the <b>green zone</b>. Watch the timeline at the top for the next take-off.');
  }
  function clearTalk(id) {
    return {
      fly: T('<b>撐過一個早上了！</b>飛行時身體好熱，鳥又<b>不會流汗</b>，所以要打開大嘴的血管；休息時關上，熱才不會一直跑掉。', '<b>You made it through the morning!</b> Flying makes your body hot, and birds <b>cannot sweat</b>, so you open the bill’s blood vessels; when resting you close them so heat does not keep leaking away.'),
      sun: T('<b>太陽也難不倒你！</b>巨嘴鳥的冷氣<b>可以開、可以關</b>：熱的時候開，涼的時候關，所以叫「可以調節的散熱器」。', '<b>Not even the sun could beat you!</b> A toucan’s air conditioning <b>switches on and off</b>: on when hot, off when cool. That is why scientists call it a controllable radiator.'),
      rain: T('<b>雷雨也沒問題！</b>濕濕的嘴巴吹到風，熱跑得更快，這時候就要關冷氣。', '<b>The storm was no problem!</b> A wet bill in the wind loses heat faster, so that is the time to switch the air conditioning off.'),
      night: T('<b>一覺到天亮！</b>科學家用熱像儀看到：巨嘴鳥睡著時嘴巴先熱一下、把體溫降一點，然後關上冷氣，把嘴塞進羽毛保暖。', '<b>A good night’s sleep!</b> With a thermal camera scientists saw that as toucans fall asleep the bill first warms up to lower the body temperature, then the air conditioning goes off and the bill is tucked into the feathers.'),
      lab: T(`<b>你重現了 2009 年的實驗！</b>冷的時候大嘴在熱像儀上是暗的，變熱了就亮起來。大嘴最多可以散掉休息產熱的大約 <b>400%</b>，可以和大象的耳朵比！${cg.s.maxPct >= 400 ? '' : '再玩一次，在 20°C 左右全開，拍到 400%。'}`, `<b>You recreated the 2009 experiment!</b> When cold the bill is dark on the thermal camera; as it warms it lights up. At most the bill can shed about <b>400%</b> of resting heat production, rivalling an elephant’s ears! ${cg.s.maxPct >= 400 ? '' : 'Play again and open fully at about 20°C to capture 400%.'}`),
    }[id];
  }
  function fixTalk() {
    const e = envNow(), lv = lvNow(), hot = cg.result === 'hot';
    if (hot) {
      if (e.sleep) return T('改進：剛睡著時體溫要降一點，<b>先按住打開一下</b>，降到綠色再塞羽毛。', 'Fix: as you fall asleep your temperature must drop, so <b>hold to open for a moment</b>, then tuck in once you reach the green.');
      if (lv.lab) return T('改進：房間變熱了，<b>整張嘴打開</b>，熱才散得掉。', 'Fix: the room is warming up, so <b>open the whole bill</b> to get rid of the heat.');
      return T('改進：看時間軸，<b>起飛和曬太陽之前就按住</b>，溫度計往上衝就要開冷氣。', 'Fix: watch the timeline and <b>hold before take-off and before the sunbeams</b>; open whenever the thermometer shoots up.');
    }
    if (e.rain) return T('改進：<b>下雨時放開</b>，濕嘴巴散熱太快了。雨停或起飛時再打開。', 'Fix: <b>let go in the rain</b>: a wet bill loses heat too fast. Open again when the rain stops or you fly.');
    if (e.sleep || lv.lab) return T('改進：冷的時候<b>按「🪶 塞進羽毛」</b>，嘴巴就不會一直漏熱。', 'Fix: when it is cold <b>press “🪶 Tuck in”</b> so the bill stops leaking heat.');
    return T('改進：體溫回到綠色就<b>放開</b>，休息時不用一直開冷氣。', 'Fix: <b>let go</b> once you are back in the green; you do not need the air conditioning on while resting.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'wave') {
      if (rs.waveQ === 1) return T('<b>答對了！</b>熱一定從熱的地方跑到冷的地方。熱浪時空氣比身體還熱，打開嘴巴反而<b>吸熱</b>，所以要關上、躲陰影、張嘴喘氣。大象的耳朵也是一樣的道理！', '<b>Right!</b> Heat always flows from hot to cold. In a heatwave the air is hotter than the body, so opening the bill <b>soaks up heat</b>: close it, find shade and pant. Elephants’ ears follow the same rule!');
      if (rs.waveQ === 0) return T('再看一次：熱浪 45°C 的時候，畫面上的箭頭往哪裡跑？', 'Look again: in the 45°C heatwave, which way do the arrows go?');
      if (Object.keys(rs.tried).length >= 3) return T('三種天氣都試過了！熱浪的時候<b>空氣比身體還熱</b>，打開嘴巴會怎麼樣？', 'You tried all three! In the heatwave the <b>air is hotter than the body</b>. What happens when the bill opens?');
      return T('巨嘴鳥的身體大約 40°C。選一種天氣，<b>按住打開嘴巴的血管</b>，看熱往哪裡跑。三種天氣都要試！', 'A toucan’s body is about 40°C. Pick a weather, <b>hold to open the bill’s blood vessels</b> and see which way heat goes. Try all three!');
    }
    if (st === 'beak') {
      if (labDone.beak) return T('<b>找到了！</b>真的巨嘴鳥嘴巴就是這樣：外面一層<b>角蛋白</b>薄片，裡面是<b>泡沫狀的骨頭</b>，泡沫撐住外殼不會凹。科學家說「嘴巴大部分是空氣」，還想學它做輕巧的飛機零件！', '<b>Found it!</b> That is a real toucan bill: thin plates of <b>keratin</b> outside and <b>bony foam</b> inside, which props up the shell so it does not dent. Scientists say “the beak is mostly air” and want to copy it for light aircraft parts!');
      if (rs.beak >= 0 && rs.tested[M.BEAKS[rs.beak].id] === 'heavy') return T('<b>太重了！</b>大嘴佔身長三分之一，如果是實心的，巨嘴鳥會一直往前栽。換一種試試。', '<b>Too heavy!</b> The bill is a third of the body length; if it were solid the toucan would keep tipping forward. Try another.');
      if (rs.beak >= 0 && rs.tested[M.BEAKS[rs.beak].id] === 'dent') return T('<b>凹下去了！</b>空殼很輕，可是薄薄的殼一壓就凹。裡面要放什麼撐住，又不會太重？', '<b>It dented!</b> An empty shell is light, but a thin shell caves in when pressed. What could prop it up without adding much weight?');
      return T('巨嘴鳥的嘴巴那麼大，怎麼抬得起來？用四種材料做大嘴，<b>按住「壓壓看」</b>，找出<b>又輕又不會凹</b>的那一種！', 'How can a toucan hold up such a big bill? Build bills from four materials, <b>hold “Press test”</b> and find the one that is <b>light and does not dent</b>!');
    }
    if (st === 'allen') {
      if (rs.allenI >= M.PLACES.length) return T('<b>這就是艾倫法則！</b>越冷的地方，嘴巴、耳朵越小，比較不會漏熱；熱帶的巨嘴鳥嘴巴可以那麼大。天氣變熱，有些澳洲鸚鵡的嘴也慢慢變大了一點。', '<b>That is Allen’s rule!</b> The colder the place, the smaller the bills and ears, so less heat leaks away; in the tropics a toucan can have a huge bill. As the climate warms, some Australian parrots’ bills have grown a little too.');
      if (rs.allenWrong) return T('想一想：大嘴巴像一片大散熱器，住在<b>寒冷的地方</b>會一直漏熱，好嗎？', 'Think: a big bill is a big radiator. In a <b>cold place</b> it would keep leaking heat. Is that good?');
      return T(`大嘴是散熱器。哪一種嘴巴的鳥，最適合住在<b>${L(PLACE_TEXT[M.PLACES[rs.allenI].id].name)}</b>？`, `The bill is a radiator. Which bird suits <b>${L(PLACE_TEXT[M.PLACES[rs.allenI].id].name).toLowerCase()}</b> best?`);
    }
    if (rs.coolI >= M.COOL.length) return T('<b>全對！</b>鳥沒有汗腺，牠們用喘氣、抖喉嚨，還有<b>嘴巴和腳</b>的血管散熱。巨嘴鳥的大嘴就是最大的散熱器。', '<b>All right!</b> Birds have no sweat glands; they pant, flutter their throats and use the blood vessels in their <b>bills and legs</b>. The toucan’s bill is the biggest radiator of all.');
    if (rs.coolWrong) return L(COOL_TEXT[rs.coolWrong].why) + T(' 再選一次。', ' Try again.');
    if (rs.coolI > 0) return L(COOL_TEXT[M.COOL[rs.coolI - 1].id].why);
    return T('人熱的時候會流汗。那鳥呢？一張一張看，<b>鳥會不會用這招散熱</b>？', 'People sweat when they are hot. What about birds? Look at each one: <b>do birds cool down this way</b>?');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('巨嘴鳥收集卡', 'Toucan cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) { return M.level(lv).lab ? T('拍到 400%', 'capture 400%') : T('一直在安全區', 'never leave the safe zone'); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow(), canTuckLv = Lv.tuckFrom !== undefined;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦜 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>🌡️ ${T('體溫', 'Body temperature')}</span><b id="m-t">40.5°C</b></div>
            <div class="meter"><span>❄️ ${T('大嘴冷氣（休息產熱的）', 'Bill cooling (of resting heat)')}</span><b id="m-p">0%</b></div>
          </div>
          <button class="cta hold climb" id="open" type="button" ${auto ? 'disabled' : ''}>🔥 ${T('按住：打開嘴巴的血管', 'Hold: open the bill’s vessels')}</button>
          ${canTuckLv ? `<button class="ghost wide tuckbtn" id="tuck" type="button" aria-pressed="false" ${auto ? 'disabled' : ''}>🪶 ${T('塞進羽毛', 'Tuck in')}</button>` : ''}
          <p class="keys">${T('也可以按住畫面。鍵盤：按住空白鍵打開', 'You can also hold the screen. Keyboard: hold Space to open')}${canTuckLv ? T('，↓ 塞進羽毛', ', ↓ to tuck in') : ''}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('體溫保住了！', 'Temperature kept!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 撐到最後　★ 舒服區 60% 以上（你是 ${Math.round(M.comfort(cg.s) * 100)}%）　★ ${starRule(cg.lv)}`, `★ Last to the end　★ At least 60% in the comfort zone (you got ${Math.round(M.comfort(cg.s) * 100)}%)　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：大嘴研究站 →', 'Next: the bill lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#open'), (on) => { cg.held = on; });
      $('#tuck')?.addEventListener('click', toggleTuck);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'wave') {
        body = `<div class="scenes" role="group" aria-label="${T('天氣', 'Weather')}">${M.SCENES.map((sc, i) => `<button type="button" data-sc="${i}" aria-pressed="${rs.scene === i}" class="${rs.tried[sc.id] ? 'done' : ''}"><span class="big">${SCENE_TEXT[sc.id].ico}</span><span>${L(SCENE_TEXT[sc.id].name)}</span></button>`).join('')}</div>
          <button class="cta hold small" id="hold2" type="button">🔥 ${T('按住：打開嘴巴的血管', 'Hold: open the vessels')}</button>
          ${Object.keys(rs.tried).length >= 3 ? `<fieldset class="quiz"><legend><i>?</i>${T('熱浪 45°C，比身體還熱。打開嘴巴的血管會？', 'In a 45°C heatwave, hotter than the body, opening the bill’s vessels…')}</legend>
            <button type="button" data-q="wave" data-i="0" class="${rs.waveQ === 0 ? 'wrong' : ''}" ${rs.waveQ === 1 ? 'disabled' : ''}>❄️ ${T('一樣會變涼快', 'still cools you down')}</button>
            <button type="button" data-q="wave" data-i="1" class="${rs.waveQ === 1 ? 'right' : ''}" ${rs.waveQ === 1 ? 'disabled' : ''}>🔥 ${T('熱反而跑進身體', 'lets heat into the body')}</button></fieldset>` : ''}`;
      } else if (st === 'beak') {
        const b = rs.beak >= 0 ? M.BEAKS[rs.beak] : null;
        body = `<div class="scenes four" role="group" aria-label="${T('材料', 'Materials')}">${M.BEAKS.map((bk, i) => `<button type="button" data-bk="${i}" aria-pressed="${rs.beak === i}" class="${rs.tested[bk.id] === 'ok' ? 'done' : rs.tested[bk.id] ? 'bad' : ''}"><span class="big">${BEAK_TEXT[bk.id].ico}</span><span>${L(BEAK_TEXT[bk.id].name)}</span></button>`).join('')}</div>
          <button class="cta hold small" id="press" type="button" ${b ? '' : 'disabled'}>🍈 ${T('按住：壓壓看', 'Hold: press test')}</button>`;
      } else if (st === 'allen') {
        body = rs.allenI < M.PLACES.length ? `<div class="scenes" role="group" aria-label="${T('嘴巴', 'Bills')}">${['S', 'M', 'L'].map((k) => `<button type="button" data-bill="${k}" class="${rs.allenWrong === k ? 'bad' : ''}"><span class="big bill-${k}">🦜</span><span>${L(BILL_TEXT[k])}</span></button>`).join('')}</div>` : '';
      } else {
        body = rs.coolI < M.COOL.length ? `<div class="two-btn"><button class="cta small yes" id="cy" type="button">✅ ${T('會', 'Yes')}</button><button class="cta small no" id="cn" type="button">❌ ${T('不會', 'No')}</button></div>` : '';
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('wave') ? 'done' : ''}">${T('在三種天氣打開大嘴，答出熱浪的問題', 'Open the bill in three weathers and answer the heatwave question')}</li>
          <li class="${done('beak') ? 'done' : ''}">${T('打造又輕又不會凹的大嘴', 'Build a bill that is light and does not dent')}</li>
          <li class="${done('allen') ? 'done' : ''}">${T('把三隻鳥放到對的地方', 'Put three birds in the right places')}</li>
          <li class="${done('cool') ? 'done' : ''}">${T('分出鳥會用的散熱方法', 'Sort the ways birds keep cool')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>巨嘴鳥博士</b>。<a href="${C.podcast.url}">聽 EP.225</a> 聽更多大嘴冷氣機的故事。`, `All four stations done! You are a <b>toucan doctor</b>. <a href="${C.podcast.url}">Listen to EP.225</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-sc]').forEach((b) => { b.onclick = () => setScene(+b.dataset.sc); });
      panel.querySelectorAll('[data-bk]').forEach((b) => { b.onclick = () => pickBeak(+b.dataset.bk); });
      panel.querySelectorAll('[data-bill]').forEach((b) => { b.onclick = () => allenPick(b.dataset.bill); });
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => waveAnswer(+b.dataset.i); });
      bindHold($('#hold2'), (on) => { if (on) ac(); if (on && !rs.open) whoosh(true); rs.open = on; });
      bindHold($('#press'), (on) => { rs.pressing = on; });
      $('#cy')?.addEventListener('click', () => coolAnswer(true));
      $('#cn')?.addEventListener('click', () => coolAnswer(false));
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  function toggleTuck() {
    if (cg.stage !== 'play' || cg.demo || cg.auto || !envNow().canTuck) return;
    ac(); cg.tuck = !cg.tuck; if (cg.tuck) { cg.held = false; cg.key = false; $('#open')?.classList.remove('down'); }
    hiss(cg.tuck ? 1200 : 600, cg.tuck ? 400 : 1400, 0.3, 0.08); buzz(20);
    floatText(cg.tuck ? T('🪶 塞進羽毛', '🪶 Tucked in') : T('🦜 嘴巴伸出來', '🦜 Bill out'), cw / 2, ch * 0.24);
    updatePlay();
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
  let gameKey = '', labKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, e = envNow(), b = e.band;
    const mt = $('#m-t'); if (mt) { const v = `${s.T.toFixed(1)}°C`; if (mt.textContent !== v) mt.textContent = v; mt.className = s.T > b.hi ? 'hot' : s.T < b.lo ? 'cold' : s.T >= b.clo && s.T <= b.chi ? 'ok' : ''; }
    const mp = $('#m-p'); if (mp) { const v = `${Math.round(s.pct)}%`; if (mp.textContent !== v) mp.textContent = v; }
    const op = $('#open'); if (op) op.classList.toggle('alert', s.T > b.chi + 0.15 && s.f < 0.5 && !cg.held);
    const tb = $('#tuck'); if (tb) { const dis = cg.demo || cg.auto || !e.canTuck; if (tb.disabled !== dis) tb.disabled = dis; tb.setAttribute('aria-pressed', String(!!s.tuck)); tb.classList.toggle('alert', e.canTuck && !s.tuck && s.f < 0.5 && s.T < b.chi && (e.sleep || e.ta < 16)); }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[lvNow().id].name)}：體溫 ${s.T.toFixed(1)} 度，空氣 ${Math.round(e.ta)} 度，嘴巴的血管${s.f > 0.5 ? '打開' : '關著'}。`, `${L(LEVEL_TEXT[lvNow().id].name)}: body ${s.T.toFixed(1)} degrees, air ${Math.round(e.ta)} degrees, bill vessels ${s.f > 0.5 ? 'open' : 'closed'}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`大嘴研究站：${L(ST_TEXT[rs.st].name)}`, `Bill lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; rs.open = false; rs.pressing = false;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('自帶超級空調的大嘴巴', 'A bill with built-in air conditioning')}</p>
          <h1>${T('巨嘴鳥的<em>大嘴冷氣機</em>', 'The toucan’s <em>air-conditioned bill</em>')}</h1>
          <p class="sub">${T('鳥不會流汗！巨嘴鳥打開大嘴裡的血管散熱，晚上再把嘴塞進羽毛保暖。換你當巨嘴鳥，讓體溫一直留在安全區！', 'Birds cannot sweat! A toucan opens the blood vessels in its bill to shed heat, and at night tucks the bill into its feathers to keep warm. Be the toucan and keep your temperature in the safe zone!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🦜 ${T('大嘴冷氣機', 'Bill air conditioner')}<small>${T('飛行、太陽、雷雨、睡覺、熱像儀', 'Flying, sun, storm, sleep, thermal camera')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('大嘴研究站', 'Bill lab')}<small>${T('熱浪、輕巧大嘴、艾倫法則、散熱', 'Heatwave, light bill, Allen’s rule, cooling')}</small></span></button>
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
          <h2>${T('大嘴巴的三個祕密', 'Three secrets of the big bill')}</h2>
          <div class="steps">
            <article><div class="ico">🌡️</div><h3>${T('可以開關的冷氣', 'Air conditioning with a switch')}</h3><p>${T('鳥<b>沒有汗腺</b>，飛起來又很熱。巨嘴鳥的大嘴裡有很多血管：熱的時候<b>打開</b>，溫暖的血流到嘴巴，把熱散到空氣裡；冷的時候<b>關上</b>，熱留在身體裡。2009 年科學家用熱像儀發現，大嘴散掉的熱最多可以到休息產熱的大約<b>四倍</b>。', 'Birds have <b>no sweat glands</b>, and flying makes them hot. A toucan’s bill is full of blood vessels: when hot they <b>open</b> and warm blood flows into the bill, giving heat to the air; when cool they <b>close</b> and the heat stays inside. In 2009 scientists used a thermal camera to find that the bill can shed up to about <b>four times</b> the heat the bird makes at rest.')}</p></article>
            <article><div class="ico">🪶</div><h3>${T('晚上變暖暖包', 'A hot-water bottle at night')}</h3><p>${T('睡著的時候，巨嘴鳥先讓嘴巴熱一下、把體溫降一點，然後<b>關掉冷氣</b>，把大嘴轉到背上<b>塞進羽毛</b>，尾巴折過來蓋住。不過熱浪時空氣比身體還熱，打開嘴巴反而會<b>吸熱</b>：熱一定從熱的地方跑到冷的地方。', 'As it falls asleep the toucan lets its bill warm briefly to lower its temperature, then <b>switches the air conditioning off</b>, turns the bill onto its back and <b>tucks it into its feathers</b>, folding its tail over. But in a heatwave, when the air is hotter than the body, opening the bill <b>gains heat</b>: heat always flows from hot to cold.')}</p></article>
            <article><div class="ico">🦴</div><h3>${T('又大又輕', 'Big but light')}</h3><p>${T('大嘴外面是<b>角蛋白</b>（跟指甲一樣），裡面是像泡沫一樣的骨頭，大部分是空氣，所以大嘴佔身長三分之一，卻很輕。住在越冷地方的鳥嘴巴越短（<b>艾倫法則</b>），熱帶的巨嘴鳥才能有這麼大的嘴。', 'Outside, the bill is <b>keratin</b> (like fingernails); inside is foam-like bone that is mostly air, so a bill a third of the body length is still light. Birds from colder places have shorter bills (<b>Allen’s rule</b>), which is why a tropical toucan can have such a huge one.')}</p></article>
          </div>
          <p class="more">${T('巨嘴鳥是野生動物，在動物園或野外看到牠們，不要餵食，也不要去抓。', 'Toucans are wild animals. If you see them at a zoo or in the wild, do not feed them or try to catch them.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：巨嘴鳥的大嘴巴不是為了愛美，而是會開關的隨身冷氣機，睡覺時還能變成暖暖包；還有又輕又強的泡沫骨頭和艾倫法則。', 'This experiment game goes with this episode of Science Good Listen: the toucan’s big bill is not for show but a portable air conditioner with a switch that becomes a hot-water bottle at bedtime, plus light, strong bony foam and Allen’s rule.')}</p>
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
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play' && !cg.demo && !cg.auto) { cg.held = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (rs.st === 'wave') { rs.open = true; whoosh(true); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (rs.st === 'beak' && rs.beak >= 0) { rs.pressing = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.held = false; rs.open = false; rs.pressing = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵按住＝打開；↓ 或 T＝塞進羽毛
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .two-btn')) return;
    if (tab === 'game') {
      if (cg.stage === 'play' && !cg.demo && !cg.auto) {
        if (e.key === ' ' && onBody) { if (!e.repeat) cg.key = true; e.preventDefault(); }
        else if (['ArrowDown', 't', 'T'].includes(e.key) && !e.repeat) { toggleTuck(); e.preventDefault(); }
      } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
    } else if (onBody && e.key === ' ' && !e.repeat) { if (rs.st === 'wave') rs.open = true; else if (rs.st === 'beak' && rs.beak >= 0) rs.pressing = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ') { cg.key = false; rs.open = false; rs.pressing = false; } });
  window.addEventListener('blur', () => { cg.key = false; cg.held = false; rs.open = false; rs.pressing = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { stepGame(dt); drawGame(); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.st === 'wave') { stepWave(dt); drawWave(); } else if (rs.st === 'beak') { stepBeak(dt); drawBeak(); } else if (rs.st === 'allen') drawAllen(); else drawCool();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__toucan = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, setScene, pickBeak, allenPick, coolAnswer, waveAnswer, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
