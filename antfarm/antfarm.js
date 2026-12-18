'use strict';
// 切葉蟻的真菌農場——當蟻后：點植物鋪費洛蒙小路，大工蟻去切葉、搬回家，小工蟻在地下種真菌，真菌長出的小白球才是食物，
// 再用食物孵更多工蟻（蟻后的真菌農場）；再到亞馬遜研究站看王蓮、食人魚、美洲豹和 LiDAR（研究站）。規則和數字來自 antfarm-model.js。
(() => {
  const C = window.CONFIG, M = window.AntFarmModel;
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
    farm: { ico: '🍄', name: ['第一座菌園', 'The first garden'], short: ['種菌', 'Farm'] },
    weed: { ico: '🦠', name: ['菌園除草', 'Weeding the garden'], short: ['除草', 'Weeds'] },
    fly: { ico: '🪰', name: ['寄生蠅和毒葉子', 'Flies and bad leaves'], short: ['寄生蠅', 'Flies'] },
    lab: { ico: '🔬', name: ['2001 寄生菌實驗', 'The 2001 spore test'], short: ['實驗', 'Test'] },
  };
  const READY = {
    farm: ['你是<b>切葉蟻的蟻后</b>！切葉蟻<b>不吃葉子</b>：<b>點植物</b>鋪一條小路，大工蟻會去切葉搬回家；地下的<b>小工蟻</b>把葉子嚼碎<b>種真菌</b>，真菌長出的小白球才是食物。用食物<b>點🥚孵工蟻</b>，蟻群長到 10 隻就過關！', 'You are the <b>leafcutter queen</b>! Leafcutter ants <b>do not eat leaves</b>. <b>Tap a plant</b> to lay a trail and the big workers will cut leaves and carry them home. Underground, the <b>small workers</b> chew them up to <b>grow fungus</b>, and the fungus makes the little white knobs the ants eat. Spend food by <b>tapping 🥚 to hatch workers</b>. Grow the colony to 10 ants to win!'],
    weed: ['菌園長出<b>灰綠色的寄生菌</b>了！它會吃掉真菌、一直擴散。一看到就<b>點它</b>，派小工蟻去<b>除草</b>。葉子在洞口放太久也會<b>發霉</b>，變成寄生菌。', '<b>Grey-green weed fungus</b> is growing in the garden! It eats your crop and keeps spreading. <b>Tap it</b> as soon as you see it to send a small worker to <b>weed</b>. Leaves left too long at the door also <b>go mouldy</b> and turn into weeds.'],
    fly: ['小心！<b>寄生蠅</b>想在搬葉工蟻身上下蛋。看到牠盯上工蟻，<b>快點牠</b>，坐在葉片上的小工蟻會把牠趕走。還有，<b>紫色有斑點的植物</b>對真菌有毒，不要去切！', 'Look out! <b>Parasitic flies</b> want to lay eggs on the leaf carriers. When one homes in, <b>tap it fast</b> and the little worker riding on the leaf will chase it off. And <b>purple spotty plants</b> are poisonous to the fungus: do not cut them!'],
    lab: ['真實實驗！2001 年，科學家把<b>寄生菌的孢子</b>撒進切葉蟻的菌園，看工蟻怎麼辦。孢子會一大把一大把撒下來：快<b>除草</b>，也可以按<b>「🦠 白色細菌」</b>，工蟻身上的細菌會做出抗生素！', 'A real experiment! In 2001 scientists sprinkled <b>weed-fungus spores</b> into leafcutter gardens to see what the workers would do. Spores will rain down in handfuls: <b>weed</b> fast, and press <b>“🦠 White bacteria”</b>: bacteria on the workers’ bodies make antibiotics!'],
  };
  const FAIL = {
    hungry: ['<b>蟻群餓壞了！</b>食物吃光了，螞蟻們沒力氣，蟻后好餓。', '<b>The colony is starving!</b> The food ran out and the ants have no strength left. The queen is hungry.'],
    mold: ['<b>菌園被寄生菌吃光了！</b>灰綠色的寄生菌長滿整個菌園，真菌都死掉了。', '<b>The weeds ate the garden!</b> Grey-green weed fungus covered everything and the crop died.'],
    poison: ['<b>菌園中毒了！</b>有毒的葉子讓真菌生病，整座菌園垮了。', '<b>The garden was poisoned!</b> Toxic leaves made the fungus sick and the whole garden collapsed.'],
    time: ['<b>時間到！</b>蟻群還不夠大，雨季就要來了。', '<b>Time is up!</b> The colony is not big enough yet, and the rainy season is coming.'],
  };
  const REC = {
    farm: { ico: '🍄', name: ['種真菌的農夫', 'Fungus farmers'], text: ['切葉蟻<b>不吃葉子</b>！牠們把葉子嚼碎、種出真菌，真菌長出的小白球才是食物。只搬葉、沒有人種菌，葉子只會堆在那裡發霉。科學家估計，螞蟻大約在 <b>6600 萬年前</b>、恐龍滅絕後就開始種菌了。', 'Leafcutter ants <b>do not eat leaves</b>! They chew them up to grow fungus, and the fungus makes little white knobs that are their food. Carry leaves without anyone to farm them and the leaves just pile up and go mouldy. Scientists estimate ants began farming fungus about <b>66 million years ago</b>, after the dinosaurs died out.'], how: ['過第 1 關', 'Clear level 1'], date: ['農夫', 'Farmers'] },
    weed: { ico: '🧹', name: ['菌園除草', 'Garden weeding'], text: ['有一種寄生菌（<i>Escovopsis</i>）專門吃切葉蟻的菌園。工蟻會把孢子<b>舔掉</b>，還會把生病的那一塊<b>搬出去</b>，就像農夫除草。', 'A parasitic fungus (<i>Escovopsis</i>) feeds only on leafcutter gardens. Workers <b>lick the spores off</b> and <b>carry the sick pieces out</b>, just like farmers pulling weeds.'], how: ['過第 2 關', 'Clear level 2'], date: ['除草', 'Weeding'] },
    rider: { ico: '🪰', name: ['葉片上的小騎士', 'Little leaf riders'], text: ['寄生蠅會在搬葉工蟻身上產卵。最小的工蟻常常<b>坐在葉片上一起回家</b>，研究發現有小騎士的時候，寄生蠅比較少降落、攻擊。', 'Parasitic flies lay eggs on leaf carriers. The tiniest workers often <b>ride home on the leaf</b>, and studies found that with riders aboard the flies land and attack less.'], how: ['過第 3 關', 'Clear level 3'], date: ['1990', '1990'] },
    lab: { ico: '🦠', name: ['白色細菌', 'The white bacteria'], text: ['1999 年，Currie 等人發現切葉蟻身上有一層<b>白白的細菌</b>，會做出抗生素對付寄生菌。2001 年的實驗也看到：工蟻很快清掉普通的黴菌，可是專吃菌園的寄生菌<b>怎麼清也清不完</b>，要一直顧。', 'In 1999 Currie and colleagues found a <b>white coat of bacteria</b> on the ants that makes antibiotics against the weed fungus. Their 2001 experiment showed workers clear ordinary mould quickly, but the garden specialist <b>never goes away completely</b>: it needs constant care.'], how: ['過第 4 關', 'Clear level 4'], date: ['2001', '2001'] },
    oops: { ico: '😵', name: ['菌園失守', 'Garden lost'], text: ['菌園是整個蟻群的<b>糧倉</b>。菌園一出問題，全家都會餓肚子，所以工蟻會分工：切葉、種菌、除草、保護。', 'The garden is the whole colony’s <b>pantry</b>. If it fails, everyone goes hungry, which is why workers share the jobs: cutting, farming, weeding and guarding.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['分工', 'Teamwork'] },
    badleaf: { ico: '☠️', name: ['會記住的螞蟻', 'Ants that remember'], text: ['2008 年的實驗：菌園吃到對真菌有害的葉子後，大約 <b>10 小時</b>，工蟻就不再切那種植物，而且可以記住<b>好幾個星期</b>。遊戲裡為了好玩，一下子就學會了。', 'A 2008 experiment: after harmful leaves went into the garden, workers stopped cutting that plant about <b>10 hours</b> later, and remembered it for <b>weeks</b>. In the game they learn right away, for fun.'], how: ['把有毒的葉子搬回家一次', 'Bring a toxic leaf home once'], date: ['2008', '2008'] },
    lily: { ico: '🪷', name: ['王蓮的大葉子', 'Giant water lily'], text: ['王蓮的葉子背面有<b>一格一格的粗葉脈</b>，中間夾著空氣，又輕又硬。重量<b>平均分散</b>的話，可以撐住一個小小孩（不要真的去試！）。花第一天晚上是白色、香香的，把甲蟲關在裡面一夜；第二天晚上變成<b>粉紅色</b>。', 'The underside of a giant lily leaf has <b>a grid of thick ribs</b> with air trapped between them, making it light and stiff. With the weight <b>spread out evenly</b> it can hold a small child (do not try it!). The flower is white and sweet-smelling on the first night and shuts beetles inside overnight; on the second night it turns <b>pink</b>.'], how: ['研究站：王蓮', 'Lab: giant lily'], date: ['王蓮', 'Lily'] },
    piranha: { ico: '🐟', name: ['會汪汪叫的魚', 'The barking fish'], text: ['紅腹食人魚用<b>魚鰾旁邊的肌肉</b>快速收縮發出聲音：面對面時「汪汪」叫、搶食物繞圈時像打鼓、張嘴咬時發出輕輕的「咯咯」聲。牠們大多吃魚、蟲、種子和死掉的動物，是河裡的<b>清道夫</b>。', 'Red-bellied piranhas make sounds by quickly squeezing <b>muscles beside the swim bladder</b>: they bark face to face, drum while circling over food, and make a soft croak when snapping. They mostly eat fish, insects, seeds and dead animals: they are the river’s <b>clean-up crew</b>.'], how: ['研究站：食人魚', 'Lab: piranhas'], date: ['2011', '2011'] },
    jaguar: { ico: '🐆', name: ['美洲豹的短下巴', 'The jaguar’s short jaw'], text: ['用身體大小來比，美洲豹的<b>咬合力是大貓裡最強的</b>：牠的下巴比較短，槓桿比較有利，可以咬開河龜殼、咬穿凱門鱷的厚皮。美洲豹也是<b>游泳高手</b>。', 'For its size the jaguar has <b>the strongest bite of any big cat</b>: its short jaw gives better leverage, so it can crack river-turtle shells and bite through caiman hide. Jaguars are also <b>great swimmers</b>.'], how: ['研究站：美洲豹', 'Lab: jaguar'], date: ['咬合力', 'Bite'] },
    lidar: { ico: '🛰️', name: ['雷射看穿森林', 'Lasers through the forest'], text: ['飛機往下打出很多雷射光點，有些從<b>樹葉的縫</b>打到地面。把樹拿掉，就看到藏在森林下面的古代<b>土台、堤道和水池</b>：玻利維亞的卡薩拉韋文化（大約西元 500–1400 年），厄瓜多的烏帕諾河谷還有 2000 多年前的花園城市。', 'A plane fires many laser pulses downwards, and some slip <b>through gaps in the leaves</b> to the ground. Remove the trees and ancient <b>platforms, causeways and reservoirs</b> appear: the Casarabe culture of Bolivia (about AD 500–1400), and garden cities over 2,000 years old in Ecuador’s Upano Valley.'], how: ['研究站：LiDAR', 'Lab: LiDAR'], date: ['LiDAR', 'LiDAR'] },
  };
  const ST_TEXT = {
    lily: { ico: '🪷', name: ['王蓮載重', 'Lily load'] },
    piranha: { ico: '🐟', name: ['食人魚汪汪', 'Piranha barks'] },
    jaguar: { ico: '🐆', name: ['美洲豹咬', 'Jaguar bite'] },
    lidar: { ico: '🛰️', name: ['LiDAR', 'LiDAR'] },
  };
  const STATIONS = ['lily', 'piranha', 'jaguar', 'lidar'];
  const SOUND_TEXT = {
    face: { ico: '😠', name: ['兩隻面對面瞪眼', 'Two fish face to face'] },
    circle: { ico: '🔄', name: ['繞圈搶食物', 'Circling over food'] },
    snap: { ico: '😬', name: ['張嘴咬來咬去', 'Snapping jaws'] },
  };
  const JAW_TEXT = { long: { ico: '🐊', name: ['長下巴', 'Long jaw'] }, mid: { ico: '🐺', name: ['中下巴', 'Medium jaw'] }, short: { ico: '🐆', name: ['短下巴（美洲豹）', 'Short jaw (jaguar)'] } };
  const SITE_TEXT = {
    mound: ['🏯 土台：古人堆起來的平台，上面蓋房子和廣場', '🏯 A platform mound: people piled up earth to build houses and plazas on top'],
    causeway: ['🛤️ 堤道：又長又直、高起來的路，雨季淹水也能走', '🛤️ A causeway: a long, straight raised road you could walk on even in the flooded rainy season'],
    pond: ['💧 水池：四四方方的蓄水池，旁邊有土堤', '💧 A reservoir: a square pond with earth banks'],
    river: ['🌊 這是彎彎曲曲的河，是大自然的', '🌊 That is a winding river: nature made it'],
    hill: ['⛰️ 這是圓圓的小山，是大自然的', '⛰️ That is a round hill: nature made it'],
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-antfarm-records', []).filter((k) => REC[k]);
  let best = load('kidsci-antfarm-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-antfarm-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, actT: 0, result: null, flash: 0, flashCol: '#fff', cursor: 0, hand: null, slow: 0, seen: {}, lastFloat: {}, foodVis: 0 };
  const rs = { st: 'lily', bags: [], sinkT: 0, sinkAt: -1, sinkAll: false, lilyWin: false, lilyQ: null, pr: { i: 0, order: ['bark', 'drum', 'croak'].sort(() => Math.random() - 0.5), wrong: null, played: false, playT: 0, showAct: null, actT: 0, myth: null }, jaw: 2, biting: false, bite: 0, biteRes: null, cracked: false, tried: {}, scan: null, scanned: 0, stripped: false, found: {}, siteMsg: null, plane: null, scanning: false };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-antfarm-records', records);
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
  const snip = () => { hiss(4000, 2500, 0.05, 0.07); hiss(3500, 2000, 0.05, 0.06, 0.07); };
  const chew = () => { tone('triangle', 240, 160, 0.08, 0.05); tone('triangle', 200, 130, 0.08, 0.04, 0.09); };
  const flyBuzz = () => { for (let i = 0; i < 5; i++) tone('sawtooth', 210 + (i % 2) * 30, 200 + (i % 2) * 40, 0.09, 0.035, i * 0.08); };
  const swat = () => { hiss(2500, 500, 0.12, 0.15); tone('square', 900, 300, 0.1, 0.05); };
  const squish = () => { hiss(800, 200, 0.25, 0.09); tone('sine', 300, 120, 0.25, 0.06); };
  const warn = () => { tone('square', 660, 640, 0.1, 0.04); tone('square', 660, 640, 0.1, 0.04, 0.16); };

  // ---------- 畫布 ----------
  let kbd = false;   // 用過鍵盤才畫選取框
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false, U = 1;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 560;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    U = clamp(Math.min(cw / 520, ch / 460), 0.72, 1.6);
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(12,10,6,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(14,12,8,.74)' } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; const w = ctx.measureText(str).width + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(str, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  function floatText(str, px, py, big = false, key = null) {
    const box = $('#float'); if (!box) return;
    if (key) { if (time - (cg.lastFloat[key] ?? -99) < 2.5) return; cg.lastFloat[key] = time; }
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    box.append(el);
    const w = el.offsetWidth, h = el.offsetHeight;
    const x = clamp(px, Math.min(cw / 2, w / 2 + 10), Math.max(cw / 2, cw - w / 2 - 10));
    let y = clamp(py, 40, Math.max(40, ch - 50));
    // 跟還在畫面上的字錯開，不要疊在一起
    for (let k = 0; k < 4; k++) {
      const hit = live.find((o) => Math.abs((o._y ?? -999) - y) < (h + (o._h || 0)) / 2 + 4 && Math.abs((o._x ?? -999) - x) < (w + (o._w || 0)) / 2);
      if (!hit) break; y = hit._y + (h + hit._h) / 2 + 6;
    }
    el._x = x; el._y = y; el._w = w; el._h = h;
    el.style.left = `${x}px`; el.style.top = `${y}px`; el._t = setTimeout(() => el.remove(), 1600);
  }
  // 粒子（螢幕座標）
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col, extra) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6), ...extra }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      if (p.kind === 'seek') { const k = 1 - p.life / p.max; p.x = lerp(p.x0, p.x1, k); p.y = lerp(p.y0, p.y1, k) - Math.sin(k * Math.PI) * (p.arc || 0); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'leafbit') { p.vy += 120 * dt; } else if (p.kind === 'smoke') { p.r += dt * 10; } else if (p.kind === 'flyaway') { p.vy -= 60 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = 1;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'smoke') { ctx.globalAlpha = 0.45 * a; ctx.fillStyle = p.col || '#7a6a4a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'leafbit') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'seek') { ctx.globalAlpha = Math.min(1, a * 3); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'flyaway') { ctx.globalAlpha = a; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(time * 30) * 0.4); drawFlyShape(0, 0, p.r); ctx.restore(); }
      else if (p.kind === 'ring') { ctx.globalAlpha = a; ctx.strokeStyle = p.col || '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.6 - a), 0, 7); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#9fe3b4', '#ffffff', '#c7f07a'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  const sparkle = (x, y, n = 10, col = '#fff3b0') => { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7), col); } };

  // ---------- 畫螞蟻 ----------
  /** 一隻切葉蟻（側面）。sz：大工蟻 1、小工蟻 0.55；dir：1 往右、-1 往左；leaf：扛著的葉片顏色。 */
  function ant(x, y, sz, dir, o = {}) {
    const s = sz * U * (o.scale || 1), walk = o.walk ?? time * 14;
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
    const body = o.color || '#8a3a1c', dark = '#5a210e';
    ctx.strokeStyle = dark; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const lx = -3 + i * 4, sw = Math.sin(walk + i * 2.1) * 2.6;
      ctx.beginPath(); ctx.moveTo(lx, -4); ctx.lineTo(lx + sw - 2, 0); ctx.lineTo(lx + sw - 3, 4); ctx.stroke();
    }
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(-9, -6, 6, 4.6, 0.15, 0, 7); ctx.fill();   // 肚子
    ctx.beginPath(); ctx.ellipse(-1, -6.5, 4.4, 2.8, -0.1, 0, 7); ctx.fill();   // 胸
    ctx.beginPath(); ctx.arc(7, -8, o.big ? 5.2 : 4.2, 0, 7); ctx.fill();   // 頭（大工蟻的頭比較大）
    ctx.fillStyle = '#b4532a'; ctx.beginPath(); ctx.arc(-3, -8, 1.3, 0, 7); ctx.fill();   // 背上的小刺
    ctx.strokeStyle = dark; ctx.beginPath(); ctx.moveTo(9, -11); ctx.quadraticCurveTo(13, -18, 16, -16); ctx.moveTo(8, -12); ctx.quadraticCurveTo(10, -19, 13, -19); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(8.5, -9, 1, 0, 7); ctx.fill();
    if (o.white) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-1, -8, 3.5, 1.6, 0, 0, 7); ctx.fill(); }
    if (o.leaf) {
      ctx.save(); ctx.translate(10, -12); ctx.rotate(-0.5 + Math.sin(walk * 0.5) * 0.08);
      ctx.fillStyle = o.leaf; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-6, -22, -20, -26); ctx.quadraticCurveTo(-8, -8, 0, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -18, -20, -26); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -14, -18, -25); ctx.stroke();
      if (o.toxicDots) { ctx.fillStyle = '#ffe36b'; for (const [dx, dy] of [[-6, -14], [-11, -19], [-3, -9]]) { ctx.beginPath(); ctx.arc(dx, dy, 1.4, 0, 7); ctx.fill(); } }
      if (o.rider) {   // 葉片上的小騎士
        ctx.save(); ctx.translate(-12, -22); ctx.rotate(0.5); ctx.scale(0.42, 0.42);
        ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(-6, -6, 5, 4, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(5, -8, 4, 0, 7); ctx.fill();
        if (o.swat) { ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(5, -10); ctx.lineTo(10 + Math.sin(time * 40) * 6, -24); ctx.stroke(); }
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function drawFlyShape(x, y, r) {
    ctx.fillStyle = 'rgba(220,235,255,.55)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.7, r * 0.75, r * 0.38, -0.5 + Math.sin(time * 50) * 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r * 0.3, y - r * 0.7, r * 0.75, r * 0.38, 0.5 - Math.sin(time * 50) * 0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.55, r * 0.8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.55, r * 0.22, 0, 7); ctx.arc(x + r * 0.25, y - r * 0.55, r * 0.22, 0, 7); ctx.fill();
  }

  // ---------- 玩法一：蟻后的真菌農場 ----------
  const DT = 1 / 60;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, actT: 0, demo: false, auto: false, flash: 0, result: null, hand: null, slow: 0, seen: {}, lastFloat: {}, foodVis: 0 });
    cg.cursor = Math.max(0, cg.s.plants.findIndex((p) => !p.toxic));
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
    cg.endT = 0; cg.result = res;
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(cg.s);
      confetti(cw / 2, ch * 0.4); fanfare(); cg.flash = 0.5; cg.flashCol = '#fff6c8';
      floatText(cg.lv === M.LEVELS.length - 1 ? T('🔬 實驗成功！', '🔬 Experiment done!') : T('🐜 蟻群長大了！', '🐜 The colony grew!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-antfarm-stars', best); }
        unlock(['farm', 'weed', 'rider', 'lab'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText({ hungry: T('😵 餓壞了！', '😵 Starving!'), mold: T('🦠 菌園長滿寄生菌！', '🦠 Weeds everywhere!'), poison: T('☠️ 菌園中毒了！', '☠️ Garden poisoned!'), time: T('⏰ 時間到！', '⏰ Time is up!') }[res], cw / 2, ch * 0.3, true);
      if (!cg.demo) unlock('oops');
    }
    renderPanel();
  }

  // ---------- 版面座標 ----------
  let G = {};
  function geo() {
    const gy = ch * (narrow ? 0.37 : 0.4), UH = ch - gy;
    G = { gy, UH,
      cx: cw * (narrow ? 0.33 : 0.36), cy: gy + UH * 0.6, rx: cw * (narrow ? 0.28 : 0.25), ry: UH * 0.3,
      qx: cw * (narrow ? 0.81 : 0.8), qy: gy + UH * 0.56, qrx: cw * (narrow ? 0.17 : 0.14), qry: UH * 0.36,
      px: cw * 0.5, py: gy + UH * 0.17, prx: Math.max(30, cw * 0.065), pry: UH * 0.1 };
    G.eggR = clamp(Math.min(G.qrx * 0.3, G.qry * 0.2), 14, 26);
    G.eggs = { small: [G.qx - G.qrx * 0.48, G.qy + G.qry * 0.6], big: [G.qx + G.qrx * 0.48, G.qy + G.qry * 0.6] };
  }
  const sx = (x) => x * cw;
  const plantH = () => Math.min(G.gy * 0.52, 110 * U);
  const plantBox = (p) => { const w = Math.max(26, cw * 0.042), h = plantH() * (0.45 + 0.55 * p.grow); return { x0: sx(p.x) - w, x1: sx(p.x) + w, y0: G.gy - h - 10, y1: G.gy + 8 }; };
  const gFill = () => clamp(0.45 + cg.s.G / 80, 0.45, 1);
  const spotXY = (sp) => { const f = 0.55 + 0.45 * gFill(); return [G.cx + sp.x * G.rx * 0.72 * f, G.cy + G.ry * 0.12 + sp.y * G.ry * 0.6 * f]; };
  const spotR = (sp) => (8 + sp.size * 16) * U;
  function flyXY(f) { const q = cg.s.trips.find((r) => r.id === f.trip); if (!q) return null; const k = clamp(f.t / M.FLY_T, 0, 1); return [sx(q.x) + Math.sin(time * 9 + f.id) * 10 * k, G.gy - 30 * U - 52 * U * k + Math.sin(time * 23) * 2]; }

  // ---------- 玩家動作（點畫面） ----------
  function doAct(a, fromAuto) {
    const s = cg.s, before = s.ev.length;
    let xy = null;   // 隊長示範：畫一隻手指點下去
    if (fromAuto && cg.demo) {
      if (a[0] === 'plant') { const p = s.plants.find((q) => q.id === a[1]); if (p) xy = [sx(p.x), G.gy - plantH() * 0.5]; }
      else if (a[0] === 'weed') { const sp = s.spots.find((q) => q.id === a[1]); if (sp) xy = spotXY(sp); }
      else if (a[0] === 'shoo') { const f = s.flies.find((q) => q.id === a[1]); if (f) xy = flyXY(f); }
      else if (a[0] === 'hatch') xy = G.eggs[a[1]];
    }
    const ok = M.apply(s, a);
    if (ok && xy) cg.hand = { x: xy[0], y: xy[1], t: 0.7 };
    handleEvents(before);
    return ok;
  }
  function tapGame(x, y) {
    const s = cg.s;
    // 寄生蠅
    for (const f of s.flies) { const p = flyXY(f); if (p && Math.hypot(x - p[0], y - p[1]) < 34 * Math.max(1, U)) { doAct(['shoo', f.id]); return; } }
    // 蛋（孵工蟻）
    for (const k of ['small', 'big']) { const [ex, ey] = G.eggs[k]; if (Math.hypot(x - ex, y - ey) < G.eggR + 10) { if (!doAct(['hatch', k])) { floatText(T(`🍄 食物不夠：要 ${M.COST[k]} 份`, `🍄 Not enough food: needs ${M.COST[k]}`), ex, ey - 40, false, 'poor'); tone('square', 200, 160, 0.12, 0.04); } return; } }
    // 寄生菌
    let bestSp = null, bd = 1e9;
    for (const sp of s.spots) { const [px, py] = spotXY(sp), d = Math.hypot(x - px, y - py); if (d < Math.max(24, spotR(sp) + 12) && d < bd) { bd = d; bestSp = sp; } }
    if (bestSp) { if (bestSp.weeding) return; doAct(['weed', bestSp.id]); return; }
    // 植物
    for (const p of s.plants) { const b = plantBox(p); if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) { cg.cursor = s.plants.indexOf(p); doAct(['plant', p.id]); return; } }
  }
  /** 處理模型送出來的事件：音效、飄字、粒子、收集卡。 */
  function handleEvents(from = 0) {
    const s = cg.s, evs = s.ev.slice(from); if (from === 0) s.ev = [];
    else s.ev.length = from;
    for (const e of evs) {
      switch (e.type) {
        case 'trail': { pop(700, 0.08); const p = s.plants.find((q) => q.id === e.id); if (p) puff(sx(p.x), G.gy - 10, 0, 0, 'ring', 22, 0.5, '#ffe36b'); break; }
        case 'untrail': pop(380, 0.06); break;
        case 'refuse': floatText(T('❌ 螞蟻記得：這種葉子有毒', '❌ The ants remember: that one is toxic'), cw / 2, G.gy * 0.5, false, 'refuse'); tone('square', 240, 180, 0.12, 0.04); break;
        case 'cut': { snip(); const p = s.plants.find((q) => q.id === e.id); if (p) for (let i = 0; i < 4; i++) puff(sx(p.x) + rnd(-10, 10), G.gy - plantH() * 0.5, rnd(-50, 50), rnd(-80, -20), 'leafbit', 4, 0.6, p.toxic ? '#9b59b6' : '#5cbf4a'); break; }
        case 'leafin': puff(G.px, G.py, 0, 0, 'ring', 14, 0.4, e.toxic ? '#c38bff' : '#9be37a'); break;
        case 'plant': chew(); puff(0, 0, 0, 0, 'seek', 4, 0.6, '#7bd35a', { x0: G.px, y0: G.py, x1: G.cx + rnd(-G.rx * 0.4, G.rx * 0.4), y1: G.cy + rnd(-G.ry * 0.3, G.ry * 0.3), arc: 12 }); break;
        case 'rot': for (let i = 0; i < 6; i++) puff(G.px + rnd(-15, 15), G.py, rnd(-20, 20), rnd(-30, -10), 'smoke', 5, 1.2, '#6b5a35'); floatText(T('🍂 葉子堆太久，發霉了！', '🍂 Leaves left too long went mouldy!'), G.px, G.py - 30, false, 'rot'); tone('sine', 300, 140, 0.3, 0.05); break;
        case 'spot': warn(); if (!cg.seen.spot) { cg.seen.spot = 1; floatText(T('🦠 寄生菌！點它除草', '🦠 Weed fungus! Tap to weed'), G.cx, G.cy - G.ry - 20); } break;
        case 'weed': hiss(1500, 800, 0.2, 0.06); break;
        case 'weeded': sparkle(G.cx + rnd(-G.rx * 0.5, G.rx * 0.5), G.cy, 6, '#c7f07a'); if (!e.powder) pop(900, 0.06); break;
        case 'busy': floatText(T('小工蟻都在忙！孵多一點小工蟻', 'All small workers are busy! Hatch more'), G.cx, G.cy, false, 'busy'); tone('square', 200, 160, 0.12, 0.04); break;
        case 'fly': flyBuzz(); if (!cg.seen.fly) { cg.seen.fly = 1; floatText(T('🪰 寄生蠅！快點牠', '🪰 A parasitic fly! Tap it'), cw / 2, G.gy * 0.35); } break;
        case 'shoo': {
          swat(); buzz(25);
          const q = s.trips.find((r) => r.id === e.trip); const x = q ? sx(q.x) : cw / 2;
          puff(x, G.gy - 50 * U, rnd(-200, 200), -160, 'flyaway', 9 * U, 0.9);
          const near = cg.lastFlyT !== undefined && cg.lastFlyT < 0.6;
          floatText(near ? T('😮 好險！', '😮 Close one!') : T('👋 啪！趕走了', '👋 Swat! Gone'), x, G.gy * 0.45, false, 'shoo');
          if (near) cg.slow = 0.5;
          if (q) q.swatT = 0.5;
          break;
        }
        case 'strike': { sadTone(); const q = s.trips.find((r) => r.id === e.trip); const x = q ? sx(q.x) : cw / 2; for (let i = 0; i < 4; i++) puff(x, G.gy - 20, rnd(-60, 60), rnd(-90, -30), 'leafbit', 5, 0.9, '#5cbf4a'); floatText(T('🪰 寄生蠅撲下來，葉子掉了！', '🪰 The fly struck: leaf dropped!'), x, G.gy * 0.45, false, 'strike'); shake = 0.15; break; }
        case 'flyaway': break;
        case 'poison': cg.flash = 0.4; cg.flashCol = '#c38bff'; shake = 0.3; squish(); floatText(T('☠️ 這種葉子對真菌有毒！', '☠️ That leaf is poison to the fungus!'), G.cx, G.cy - G.ry - 10, true); if (!cg.demo) unlock('badleaf'); renderPanel(); break;
        case 'reject': break;
        case 'hatch': { pop(e.kind === 'big' ? 420 : 760, 0.12); ding(); const [ex, ey] = G.eggs[e.kind]; sparkle(ex, ey - 10, 12, '#fff'); floatText(e.kind === 'big' ? T('🐜 大工蟻 +1', '🐜 Big worker +1') : T('🐜 小工蟻 +1', '🐜 Small worker +1'), G.qx, G.gy + 10, false); void ey; buzz(15); break; }
        case 'burst': cg.flash = 0.35; cg.flashCol = '#d6ffd0'; warn(); hiss(3000, 600, 0.8, 0.08); floatText(T('🧪 科學家撒下寄生菌孢子！', '🧪 The scientists add spores!'), G.cx, G.cy - G.ry - 10, true); for (let i = 0; i < 40; i++) puff(G.cx + rnd(-G.rx, G.rx), G.gy + 10, rnd(-20, 20), rnd(40, 120), 'spark', 2, 1.2, '#b7d88a'); break;
        case 'powder': cg.flash = 0.3; cg.flashCol = '#ffffff'; hiss(6000, 3000, 0.6, 0.08); ding(); floatText(T('🦠 白色細菌做出抗生素！', '🦠 The white bacteria make antibiotics!'), G.cx, G.cy - G.ry - 10, true); for (let i = 0; i < 50; i++) puff(G.cx + rnd(-G.rx, G.rx), G.cy + rnd(-G.ry, G.ry), rnd(-30, 30), rnd(-30, 30), 'spark', 2.5, 1, '#ffffff'); break;
        default: break;
      }
    }
  }
  const sadTone = () => { tone('sawtooth', 330, 200, 0.35, 0.05); buzz(60); };

  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    if (cg.hand) { cg.hand.t -= dt; if (cg.hand.t <= 0) cg.hand = null; }
    for (const q of cg.s.trips) if (q.swatT) q.swatT = Math.max(0, q.swatT - dt);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    // 慢動作（差一點被寄生蠅撲到）、自動過關快轉
    let k = 1; if (cg.slow > 0) { cg.slow -= dt; k = 0.35; }
    if (cg.auto) k *= 2;
    const auto = cg.demo || cg.auto;
    cg.acc += dt * k;
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      if (auto) { cg.actT -= DT; if (cg.actT <= 0) { cg.actT = cg.demo ? 0.45 : 0.25; for (const a of M.autopilot(cg.s)) doAct(a, true); } }
      cg.lastFlyT = cg.s.flies.length ? Math.min(...cg.s.flies.map((f) => f.t)) : undefined;
      const before = cg.s.ev.length;
      M.step(cg.s, DT);
      handleEvents(before);
      cg.s.ev = [];
      if (cg.s.res) { finish(cg.s.res); break; }
    }
    // 食物小白球從菌園送到蟻后房
    if (cg.s.stats.produced - cg.foodVis >= 0.5) { cg.foodVis = cg.s.stats.produced; puff(0, 0, 0, 0, 'seek', 3.2 * U, 0.9, '#fffbe8', { x0: G.cx + G.rx * 0.5, y0: G.cy - G.ry * 0.2, x1: G.qx - G.qrx * 0.2, y1: G.qy + G.qry * 0.15, arc: 20 }); }
    updatePlay();
  }

  // ---------- 畫「蟻后的真菌農場」 ----------
  const FUNGUS = Array.from({ length: 34 }, (_, i) => { const a = i * 2.399, r = Math.sqrt((i + 0.5) / 34); return [Math.cos(a) * r, Math.sin(a) * r * 0.8, 0.18 + ((i * 37) % 10) / 60]; });
  function drawSurface() {
    const { gy } = G;
    const sky = ctx.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#0f3b2a'); sky.addColorStop(0.55, '#2f6b3c'); sky.addColorStop(1, '#4b7a3a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, gy);
    // 遠方的樹
    for (let i = 0; i < 9; i++) { const x = (i + 0.5) * cw / 9, w = cw / 7; ctx.fillStyle = i % 2 ? '#1d4f2f' : '#245a34'; ctx.beginPath(); ctx.ellipse(x, gy * 0.12, w * 0.7, gy * 0.22, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x - 4, gy * 0.15, 8, gy * 0.85); }
    // 光束
    ctx.fillStyle = 'rgba(255,250,200,.06)'; ctx.beginPath(); ctx.moveTo(cw * 0.2, 0); ctx.lineTo(cw * 0.3, 0); ctx.lineTo(cw * 0.45, gy); ctx.lineTo(cw * 0.28, gy); ctx.fill();
    // 地面
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(0, gy - 6, cw, 8);
    ctx.fillStyle = '#7d5a34'; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.ellipse((i * 97) % cw, gy - 4, 6, 2, 0, 0, 7); ctx.fill(); }
    // 蟻窩的小土堆
    ctx.fillStyle = '#8a6438'; ctx.beginPath(); ctx.ellipse(cw / 2, gy - 2, 34 * U, 14 * U, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#1a0f07'; ctx.beginPath(); ctx.ellipse(cw / 2, gy - 3, 10 * U, 5 * U, 0, 0, 7); ctx.fill();
  }
  function drawPlant(p, i) {
    const x = sx(p.x), gy = G.gy, h = plantH() * (0.45 + 0.55 * p.grow), s = cg.s;
    const known = p.toxic && s.learned;
    const fade = p.leaves <= 0 ? clamp(1 - p.gone / M.REGROW, 0.15, 1) : known ? clamp(1 - p.gone / (M.REGROW * 3), 0.3, 1) : 1;
    ctx.save(); ctx.globalAlpha = fade * p.grow;
    ctx.strokeStyle = p.toxic ? '#5a3a6a' : '#3d6b2a'; ctx.lineWidth = 3 * U; ctx.beginPath(); ctx.moveTo(x, gy - 2); ctx.quadraticCurveTo(x + 6, gy - h * 0.5, x, gy - h); ctx.stroke();
    const n = M.LEAVES;
    for (let k = 0; k < n; k++) {
      const side = k % 2 ? 1 : -1, ly = gy - h * (0.25 + 0.75 * (k / (n - 1 || 1))), has = k < p.leaves;
      ctx.save(); ctx.translate(x, ly); ctx.rotate(side * (0.7 + Math.sin(time * 1.3 + k + i) * 0.05)); ctx.scale(side, 1);
      if (has) {
        ctx.fillStyle = p.toxic ? (k % 2 ? '#8e44ad' : '#7d3c98') : (k % 2 ? '#4caf50' : '#5cbf4a');
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(12 * U, -10 * U, 26 * U, 0); ctx.quadraticCurveTo(12 * U, 10 * U, 0, 0); ctx.fill();
        if (p.toxic) { ctx.fillStyle = '#ffe36b'; for (const dx of [8, 15, 20]) { ctx.beginPath(); ctx.arc(dx * U, (dx % 3 - 1) * 2 * U, 1.8 * U, 0, 7); ctx.fill(); } }
      } else { ctx.strokeStyle = 'rgba(80,110,60,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8 * U, 0); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
    if (p.trail && p.leaves > 0) { text('🚩', x + 12 * U, gy - h - 8, { size: 15 * U, outline: null }); }
    if (known) text('❌', x, gy - h * 0.55, { size: 22 * U, outline: null });
    else if (p.toxic && cg.lv === 2 && !s.learned && p.grow > 0.9) chip(T('有毒', 'toxic'), x, gy - h - 26 * U, { align: 'center', size: 11, color: '#ffe36b', bg: 'rgba(60,20,70,.8)' });
    // 鍵盤游標
    if (kbd && document.activeElement === canvas && i === cg.cursor && cg.stage === 'play') { ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); const b = plantBox(p); rrect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 8); ctx.stroke(); ctx.setLineDash([]); }
  }
  function drawTrails() {
    const s = cg.s, gy = G.gy;
    for (const p of s.plants) {
      if (!p.trail || p.leaves <= 0) continue;
      ctx.strokeStyle = 'rgba(255,227,107,.55)'; ctx.lineWidth = 3; ctx.setLineDash([3, 7]); ctx.lineDashOffset = -time * 20 * Math.sign(p.x - 0.5);
      ctx.beginPath(); ctx.moveTo(cw / 2, gy - 1); ctx.lineTo(sx(p.x), gy - 1); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  function drawTrips() {
    const s = cg.s, gy = G.gy;
    for (const q of s.trips) {
      if (q.phase === 'down') continue;
      const dir = q.phase === 'out' ? Math.sign(q.tx - 0.5) || 1 : q.phase === 'cut' ? Math.sign(q.x - 0.5) || 1 : -(Math.sign(q.x - 0.5) || 1);
      const fast = q.phase === 'flee' ? 26 : q.leaf ? 10 : 16;
      ant(sx(q.x), gy - 2, 1.3, dir, { big: true, walk: q.phase === 'cut' ? time * 4 : time * fast + q.id, leaf: q.leaf ? (q.toxic ? '#8e44ad' : '#5cbf4a') : null, toxicDots: q.toxic, rider: q.leaf && cg.lv >= 2, swat: q.swatT > 0 });
      if (q.phase === 'cut' && Math.floor(time * 8) % 2) text('✂️', sx(q.x) + dir * 14 * U, gy - 30 * U, { size: 13 * U, outline: null });
    }
    for (const f of s.flies) {
      const p = flyXY(f); if (!p) continue;
      const k = f.t / M.FLY_T;
      ctx.strokeStyle = k < 0.35 ? '#ff5a4a' : '#ffd56a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], p[1], 24 * U, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
      drawFlyShape(p[0], p[1], 12 * U);
      if (k < 0.5 && Math.floor(time * 6) % 2) text('!', p[0] + 22 * U, p[1] - 16 * U, { size: 18 * U, color: '#ff5a4a' });
    }
  }
  function drawUnder() {
    const { gy, UH } = G, s = cg.s;
    const soil = ctx.createLinearGradient(0, gy, 0, ch); soil.addColorStop(0, '#5a3b22'); soil.addColorStop(1, '#2e1d10');
    ctx.fillStyle = soil; ctx.fillRect(0, gy, cw, UH);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((i * 131) % cw, gy + ((i * 71) % UH), 2 + (i % 3), 0, 7); ctx.fill(); }
    // 隧道
    ctx.strokeStyle = '#1c1008'; ctx.lineCap = 'round'; ctx.lineWidth = 14 * U;
    ctx.beginPath(); ctx.moveTo(cw / 2, gy); ctx.lineTo(G.px, G.py); ctx.lineTo(G.cx + G.rx * 0.4, G.cy - G.ry * 0.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(G.px, G.py); ctx.lineTo(G.qx - G.qrx * 0.6, G.qy - G.qry * 0.5); ctx.stroke();
    // 葉子堆的小房間
    ctx.fillStyle = '#1c1008'; ctx.beginPath(); ctx.ellipse(G.px, G.py, G.prx, G.pry, 0, 0, 7); ctx.fill();
    const n = Math.min(14, s.pile.length);
    for (let i = 0; i < n; i++) {
      const lf = s.pile[i], a = lf.age / M.ROT;
      const col = lf.toxic ? '#8e44ad' : a < 0.45 ? '#5cbf4a' : a < 0.75 ? '#b8b13a' : '#8a6a2a';
      ctx.save(); ctx.translate(G.px - G.prx * 0.6 + (i % 5) * G.prx * 0.3, G.py + G.pry * 0.5 - Math.floor(i / 5) * 7 * U); ctx.rotate((i * 1.7) % 1 - 0.5);
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 8 * U, 4 * U, 0, 0, 7); ctx.fill();
      if (a > 0.75) { ctx.fillStyle = 'rgba(200,220,180,.7)'; ctx.beginPath(); ctx.arc(2, -2, 2 * U, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    if (s.pile.length) chip(`🍃 ${s.pile.length}`, G.px + G.prx + 4, G.py - 10, { align: 'left', size: 12, color: s.pile.length > 4 ? '#ffd56a' : '#fff' });
    // 往下搬的工蟻
    for (const q of s.trips) if (q.phase === 'down') { const k = 1 - q.t / M.DOWN; ant(lerp(cw / 2, G.px, k), lerp(gy + 6, G.py, k), 0.9, -1, { big: true, leaf: q.leaf ? (q.toxic ? '#8e44ad' : '#5cbf4a') : null }); }
    drawGarden();
    drawQueen();
  }
  function drawGarden() {
    const s = cg.s, { cx, cy, rx, ry } = G;
    ctx.fillStyle = '#1c1008'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill();
    const fill = gFill(), hk = 1 - s.health / 100, inf = M.infection(s);
    const base = [lerp(239, 200, hk), lerp(230, 160, hk), lerp(210, 220, hk)];
    for (const [fx, fy, fr] of FUNGUS) {
      const x = cx + fx * rx * 0.86 * fill, y = cy + ry * 0.25 + fy * ry * 0.9 * fill - (1 - Math.abs(fx)) * ry * 0.2 * fill;
      const r = fr * Math.min(rx, ry * 1.6) * (0.55 + fill * 0.45);
      ctx.fillStyle = `rgb(${base.map((v) => Math.round(v * (0.82 + ((fx * 13 + fy * 7) % 0.18)))).join(',')})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    // 真菌的小白球（食物）
    ctx.fillStyle = '#fffdf2';
    for (let i = 0; i < Math.round(6 + fill * 14); i++) { const [fx, fy] = FUNGUS[i]; const tw = 0.6 + 0.4 * Math.sin(time * 3 + i); ctx.globalAlpha = tw; ctx.beginPath(); ctx.arc(cx + fx * rx * 0.8 * fill, cy + ry * 0.1 + fy * ry * 0.7 * fill, 2.2 * U, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 種菌的小工蟻
    const g = Math.min(16, M.gardeners(s));
    for (let i = 0; i < g; i++) { const a = time * (0.4 + (i % 3) * 0.15) + i * 1.9, x = cx + Math.cos(a) * rx * 0.55 * fill, y = cy + Math.sin(a * 1.3) * ry * 0.35 * fill; ant(x, y, 0.55, Math.cos(a + 1.57) > 0 ? -1 : 1, { white: lvNow().powder }); }
    // 寄生菌
    for (const sp of s.spots) {
      const [x, y] = spotXY(sp), r = spotR(sp) * (sp.weeding ? 0.8 + 0.2 * Math.sin(time * 30) : 1);
      ctx.fillStyle = s.powder > 0 ? 'rgba(160,190,140,.75)' : '#4f6a34';
      ctx.strokeStyle = 'rgba(200,255,150,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 1.05, 0, 7); ctx.stroke();
      for (let k = 0; k < 7; k++) { const a = k * 0.9 + sp.id; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.4, r * 0.55, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#2c3d20'; ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(220,240,200,.6)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * 1.6 + time) * r * 0.6, y + Math.sin(k * 1.6 + time) * r * 0.5, 1.4, 0, 7); ctx.fill(); }
      if (sp.weeding) ant(x - r * 0.3, y + r * 0.2, 0.6, 1, { walk: time * 30 });
      else if (sp.size > 0.7 && Math.floor(time * 4) % 2) { ctx.strokeStyle = '#ff7a62'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.stroke(); }
    }
    if (s.powder > 0) { ctx.fillStyle = `rgba(255,255,255,${0.12 + 0.08 * Math.sin(time * 8)})`; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill(); }
    // 菌園的牌子
    const lv = lvNow(), y0 = cy + ry + 6;
    let lbl = `🍄 ${T('菌園', 'Garden')} ${Math.round(s.G)}`;
    if (lv.spotGap || s.spots.length) lbl += `  🦠 ${Math.round(inf * 100)}%`;
    if (s.health < 99) lbl += `  ❤️ ${Math.max(0, Math.round(s.health))}`;
    chip(lbl, cx, Math.min(y0, ch - 26), { align: 'center', size: narrow ? 11.5 : 13, color: inf > 0.6 || s.health < 40 ? '#ffb0a0' : '#fff' });
  }
  function drawQueen() {
    const s = cg.s, { qx, qy, qrx, qry } = G;
    ctx.fillStyle = '#1c1008'; ctx.beginPath(); ctx.ellipse(qx, qy, qrx, qry, 0, 0, 7); ctx.fill();
    const starving = s.food <= 0.05;
    if (starving && Math.floor(time * 4) % 2) { ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(qx, qy, qrx, qry, 0, 0, 7); ctx.stroke(); }
    // 食物小白球
    const n = Math.min(30, Math.floor(s.food * 2));
    ctx.fillStyle = '#fffbe8';
    for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(qx - qrx * 0.6 + (i % 10) * qrx * 0.13, qy + qry * 0.22 - Math.floor(i / 10) * 5 * U, 2.6 * U, 0, 7); ctx.fill(); }
    // 蟻后
    ant(qx + qrx * 0.05, qy - qry * 0.15, 1.6, -1, { big: true, walk: time * 2, color: '#7a2f14' });
    text('👑', qx - qrx * 0.05, qy - qry * 0.15 - 30 * U, { size: 15 * U, outline: null });
    chip(`🍄 ${s.food.toFixed(1)}`, qx, qy - qry - 6, { align: 'center', size: narrow ? 12 : 13, color: starving ? '#ff8a6a' : '#fffbe8' });
    // 孵工蟻的蛋
    for (const k of ['small', 'big']) {
      const [ex, ey] = G.eggs[k], ok = s.food >= M.COST[k] && cg.stage === 'play', r = G.eggR;
      ctx.fillStyle = ok ? '#fff6d8' : '#6d6252'; ctx.strokeStyle = ok ? '#ffd56a' : '#4a4035'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.78, r, 0, 0, 7); ctx.fill(); ctx.stroke();
      text(k === 'small' ? T('小', 'S') : T('大', 'B'), ex, ey - 3, { size: r * 0.8, color: ok ? '#5a2a10' : '#2a2018', outline: null });
      text(`🍄${M.COST[k]}`, ex, ey + r + 8, { size: 11, color: ok ? '#fffbe8' : '#a89880' });
      if (ok && wantHatchHint(k) && Math.floor(time * 3) % 2) { ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(ex, ey, r * 1.05, r * 1.25, 0, 0, 7); ctx.stroke(); }
    }
  }
  function wantHatchHint(k) { const s = cg.s; if (cg.auto || cg.demo) return false; return k === 'small' ? s.pile.length >= 3 || (s.spots.length > 1 && M.freeSmall(s) < 1) : s.pile.length === 0 && M.idleBig(s) <= 0 && s.food > 7; }
  function drawHud() {
    const s = cg.s, lv = lvNow(), left = lv.dur - s.t;
    let x = 10;
    x += chip(`🐜 ${M.pop(s)} / ${lv.goal}`, x, 10, { size: narrow ? 13 : 15, color: '#ffe9a8' }) + 6;
    if (cg.stage === 'play') x += chip(`⏱ ${Math.max(0, Math.ceil(left))}`, x, 10, { size: narrow ? 13 : 15, color: left < 15 ? '#ff8a6a' : '#fff' }) + 6;
    // 大小工蟻
    const idle = M.idleBig(s);
    chip(`${T('大', 'Big')} ${s.big}${idle > 0 && cg.stage === 'play' ? T(`（閒 ${idle}）`, ` (${idle} idle)`) : ''} · ${T('小', 'Small')} ${s.small}`, 10, 40, { size: 12, color: '#e7d9c4' });
  }
  function drawHints() {
    const s = cg.s;
    if (cg.stage === 'ready') {
      const p = s.plants.filter((q) => !q.toxic && q.leaves > 0).sort((a, b) => Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5))[0];
      if (p) pointer(sx(p.x), G.gy - plantH() * 0.6, T('點植物', 'Tap a plant'));
      return;
    }
    if (cg.stage !== 'play' || cg.auto || cg.demo) return;
    if (!s.plants.some((p) => p.trail && p.leaves > 0) && M.idleBig(s) > 0 && s.t > 0.5) {
      const p = s.plants.filter((q) => !q.toxic && q.leaves > 0).sort((a, b) => Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5))[0];
      if (p) pointer(sx(p.x), G.gy - plantH() * 0.6, T('點植物鋪小路', 'Tap a plant'));
    } else if (cg.lv === 0 && s.t < 30 && s.food >= M.COST.small && s.pile.length >= 2) pointer(G.eggs.small[0], G.eggs.small[1] - G.eggR, T('孵小工蟻', 'Hatch'));
    else if (cg.lv === 1 && s.spots.length && !s.spots.some((p) => p.weeding) && s.stats.weeded < 2) { const [x, y] = spotXY(s.spots[0]); pointer(x, y - 6, T('點寄生菌', 'Tap the weed')); }
  }
  function pointer(x, y, label) {
    const b = Math.sin(time * 6) * 6;
    text('👆', x + 4, y + 26 + b, { size: 30 * U, outline: null });
    if (label) chip(label, x, y + 46 * U + b, { align: 'center', size: 12, color: '#2a1406', bg: 'rgba(255,213,106,.92)' });
  }
  function drawGame() {
    screen(); geo();
    ctx.save();
    if (shake > 0 && !reduce) ctx.translate(rnd(-1, 1) * shake * 14, rnd(-1, 1) * shake * 10);
    drawSurface(); drawUnder(); drawTrails();
    cg.s.plants.forEach((p, i) => drawPlant(p, i));
    drawTrips(); drawParts(); drawHud(); drawHints();
    if (cg.hand) text('👆', cg.hand.x + 4, cg.hand.y + 22, { size: 30 * U, outline: null });
    if (cg.lv === 3 && cg.stage === 'play') {   // 實驗的滴管
      const nb = M.level(3).bursts.find((b) => b[0] > cg.s.t);
      if (nb && nb[0] - cg.s.t < 3) { text('🧪', G.cx, G.gy + 14 + Math.sin(time * 10) * 3, { size: 26 * U, outline: null }); chip(T(`孢子 ${Math.ceil(nb[0] - cg.s.t)}…`, `spores in ${Math.ceil(nb[0] - cg.s.t)}…`), G.cx + 20, G.gy + 4, { size: 11, color: '#d6ffd0' }); }
    }
    if (cg.flash > 0) { ctx.globalAlpha = Math.min(0.5, cg.flash); ctx.fillStyle = cg.flashCol; ctx.fillRect(0, 0, cw, ch); ctx.globalAlpha = 1; }
    if (cg.slow > 0) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, cw - 8, ch - 8); }
    ctx.restore();
  }

  // ---------- 玩法二：亞馬遜研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 };
  let vs = 1, vx = 0, vy = 0;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const toView = (x, y) => [(x - vx) / vs, (y - vy) / vs];
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 20, ...o }); }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; rs.biting = false; rs.scanning = false; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-antfarm-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }

  // 王蓮
  const lilyGeo = () => ({ x: VIEW.w / 2, y: 330, r: Math.min(VIEW.w * 0.4, 250) });
  function lilyTap(x, y) {
    if (rs.sinkT > 0 || rs.lilyWin) return;
    const g = lilyGeo(), nx = (x - g.x) / g.r, ny = (y - g.y) / g.r;
    if (Math.hypot(nx, ny) > 1.05) return;
    if (!M.onPad(nx, ny)) { tone('sine', 300, 200, 0.12, 0.05); floatText(T('邊邊翹起來，放裡面一點', 'The rim curls up: put it further in'), cw / 2, ch * 0.2, false, 'rim'); return; }
    rs.bags.push({ x: nx, y: ny }); pop(260, 0.15); buzz(20);
    const r = M.lilyCheck(rs.bags);
    if (r.sink >= 0 || r.over) {
      rs.sinkT = 1.6; rs.sinkAt = r.sink; rs.sinkAll = r.over; squish(); buzz([60, 40, 90]);
      floatText(r.over ? T('🌊 整片太重，沉下去了！', '🌊 Too heavy overall: it sank!') : T('🌊 同一個地方太重，凹下去進水了！', '🌊 Too much in one spot: it dented and flooded!'), cw / 2, ch * 0.25, true);
      rs.tried.lilyFail = true;
    } else if (r.win) { rs.lilyWin = true; ding(); floatText(T('🪷 撐住 30 公斤！', '🪷 Holding 30 kg!'), cw / 2, ch * 0.25, true); confetti(cw / 2, ch * 0.45); }
    renderPanel();
  }
  function stepLily(dt) { if (rs.sinkT > 0) { rs.sinkT -= dt; if (rs.sinkT <= 0) { rs.bags = []; rs.sinkAt = -1; rs.sinkAll = false; renderPanel(); } } }
  function drawLily() {
    const g = lilyGeo();
    const w = ctx.createLinearGradient(0, 0, 0, VIEW.h); w.addColorStop(0, '#0f3b3a'); w.addColorStop(1, '#0a2226'); ctx.fillStyle = w; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    for (let i = 0; i < 12; i++) { ctx.strokeStyle = 'rgba(150,220,210,.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse((i * 173) % VIEW.w, (i * 97) % VIEW.h, 30 + (time * 20 + i * 10) % 40, 8, 0, 0, 7); ctx.stroke(); }
    const sink = rs.sinkT > 0 ? 1 - rs.sinkT / 1.6 : 0;
    ctx.save(); ctx.translate(g.x, g.y + (rs.sinkAll ? sink * 30 : 0));
    // 葉子
    ctx.fillStyle = '#2f7d3a'; ctx.beginPath(); ctx.arc(0, 0, g.r, 0, 7); ctx.fill();
    ctx.fillStyle = '#4caf50'; ctx.beginPath(); ctx.arc(0, 0, g.r * 0.93, 0, 7); ctx.fill();
    ctx.strokeStyle = '#a3354a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, g.r * 0.965, 0, 7); ctx.stroke();   // 翹起來的紅邊
    ctx.strokeStyle = 'rgba(30,90,40,.6)'; ctx.lineWidth = 2;
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * g.r * 0.92, Math.sin(a) * g.r * 0.92); ctx.stroke(); }
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.arc(0, 0, g.r * 0.23 * k, 0, 7); ctx.stroke(); }
    // 凹下去、進水
    if (rs.sinkT > 0 && !rs.sinkAll && rs.sinkAt >= 0) { const b = rs.bags[rs.sinkAt]; if (b) { ctx.fillStyle = `rgba(20,80,90,${0.4 + sink * 0.5})`; ctx.beginPath(); ctx.arc(b.x * g.r, b.y * g.r, g.r * (0.3 + sink * 0.35), 0, 7); ctx.fill(); } }
    if (rs.sinkAll) { ctx.fillStyle = `rgba(20,80,90,${sink * 0.8})`; ctx.beginPath(); ctx.arc(0, 0, g.r, 0, 7); ctx.fill(); }
    // 沙包
    rs.bags.forEach((b, i) => {
      const dn = rs.sinkT > 0 && (rs.sinkAll || Math.hypot(b.x - (rs.bags[rs.sinkAt]?.x ?? 9), b.y - (rs.bags[rs.sinkAt]?.y ?? 9)) < 0.4) ? sink : 0;
      ctx.save(); ctx.translate(b.x * g.r, b.y * g.r + dn * 20); ctx.globalAlpha = 1 - dn * 0.7;
      ctx.fillStyle = '#c9a26b'; rrect(-30, -22, 60, 44, 12); ctx.fill(); ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 3; ctx.stroke();
      vtext('5kg', 0, 1, { size: 20, color: '#3a2510', outline: null }); ctx.restore(); void i;
    });
    ctx.restore();
    const r = M.lilyCheck(rs.bags);
    chip(`⚖️ ${r.total} / ${M.LILY.goal} kg`, 20, 18, { size: 20, color: r.total >= M.LILY.goal ? '#9fe3b4' : '#fff' });
    if (!rs.bags.length && rs.sinkT <= 0) { vtext(T('點葉子放沙包', 'Tap the leaf to add sandbags'), g.x, g.y + g.r + 34, { size: 20, color: '#d6ffd0' }); }
    // 花
    ctx.save(); ctx.translate(VIEW.w < 700 ? 64 : 90, VIEW.h - 80); const pink = rs.lilyQ === 1 || labDone.lily;
    for (let k = 0; k < 10; k++) { ctx.rotate(Math.PI / 5); ctx.fillStyle = pink ? '#ff8fb8' : '#fff6f0'; ctx.beginPath(); ctx.ellipse(0, -26, 9, 22, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffd56a'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill(); ctx.restore();
  }
  // 食人魚
  const SOUND_ACT = { bark: 'face', drum: 'circle', croak: 'snap' };
  function playFish(id) {
    const a = ac(); rs.pr.played = true; rs.pr.playT = 1.4; rs.pr.cur = id;
    if (!a) return;
    if (id === 'bark') { for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) tone('sawtooth', 170, 130, 0.04, 0.13, k * 0.42 + i * 0.035); }
    else if (id === 'drum') { for (let i = 0; i < 9; i++) tone('sine', 85, 55, 0.07, 0.25, i * 0.085); }
    else { hiss(1800, 900, 0.05, 0.12); hiss(1500, 700, 0.06, 0.1, 0.22); tone('triangle', 400, 200, 0.05, 0.05, 0.22); }
  }
  function fishAnswer(act) {
    const pr = rs.pr; if (pr.i >= 3) return;
    const want = SOUND_ACT[pr.order[pr.i]];
    if (act === want) { pr.wrong = null; pr.showAct = act; pr.actT = 2.4; pr.i++; pr.played = false; ding(); buzz(20); }
    else { pr.wrong = act; tone('square', 220, 160, 0.2, 0.05); }
    renderPanel();
  }
  function mythAnswer(i) { if (rs.pr.myth === 1) return; rs.pr.myth = i; if (i === 1) setTimeout(() => labCard('piranha'), 400); else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
  function piranha(x, y, s, dir, mouth = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
    ctx.fillStyle = '#8a9aa8'; ctx.beginPath(); ctx.ellipse(0, 0, 40, 28, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d6453a'; ctx.beginPath(); ctx.ellipse(6, 12, 30, 14, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#6f7f8c'; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-62, -20); ctx.lineTo(-58, 0); ctx.lineTo(-62, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(24, -8, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(26, -8, 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a1010'; ctx.beginPath(); ctx.moveTo(40, 2); ctx.lineTo(28, 6 - mouth * 6); ctx.lineTo(28, 10 + mouth * 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(30 + k * 3, 5 - mouth * 4); ctx.lineTo(32 + k * 3, 9 - mouth * 4); ctx.lineTo(34 + k * 3, 5 - mouth * 4); ctx.fill(); }
    ctx.restore();
  }
  function stepFish(dt) { rs.pr.playT = Math.max(0, rs.pr.playT - dt); rs.pr.actT = Math.max(0, rs.pr.actT - dt); }
  function drawFish() {
    const w = ctx.createLinearGradient(0, 0, 0, VIEW.h); w.addColorStop(0, '#3b4a2a'); w.addColorStop(1, '#1a2414'); ctx.fillStyle = w; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    for (let i = 0; i < 20; i++) { ctx.fillStyle = 'rgba(200,190,120,.08)'; ctx.beginPath(); ctx.arc((i * 211 + time * 10) % VIEW.w, (i * 83) % VIEW.h, 3 + i % 4, 0, 7); ctx.fill(); }
    const cx = VIEW.w / 2, pr = rs.pr;
    // 水中麥克風和聲波
    ctx.strokeStyle = '#ccc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, 120); ctx.stroke();
    ctx.fillStyle = '#ffd56a'; rrect(cx - 14, 112, 28, 40, 10); ctx.fill();
    vtext('🎙️', cx, 186, { size: 26, outline: null });
    if (pr.playT > 0) {
      const id = pr.cur, k = 1 - pr.playT / 1.4;
      ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.beginPath();
      for (let x = 0; x < 360; x += 3) { const t = x / 360; let a = 0; if (id === 'bark') a = (t % 0.5 < 0.15 ? 1 : 0) * Math.sin(x * 0.9) * 40; else if (id === 'drum') a = Math.sin(x * 0.25) * 34 * (t < 0.8 ? 1 : 0); else a = ((t > 0.1 && t < 0.15) || (t > 0.55 && t < 0.6) ? 1 : 0) * Math.sin(x * 1.6) * 30; const px = cx - 180 + x; if (t > k) break; if (x === 0) ctx.moveTo(px, 250 + a); else ctx.lineTo(px, 250 + a); }
      ctx.stroke();
    }
    // 行為動畫
    const act = pr.actT > 0 ? pr.showAct : null, y = 430;
    if (act === 'face') { const d = Math.sin(time * 10) * 4; piranha(cx - 90 + d, y, 1.3, 1, 0.3); piranha(cx + 90 - d, y, 1.3, -1, 0.3); vtext(T('汪汪！', 'Bark!'), cx, y - 70, { size: 26, color: '#ffd56a' }); }
    else if (act === 'circle') { for (let k = 0; k < 2; k++) { const a = time * 3 + k * Math.PI; piranha(cx + Math.cos(a) * 120, y + Math.sin(a) * 50, 1.1, -Math.sin(a) > 0 ? 1 : -1, 0); } vtext('🍖', cx, y, { size: 30, outline: null }); vtext(T('咚咚咚…', 'Drum-drum…'), cx, y - 100, { size: 26, color: '#ffd56a' }); }
    else if (act === 'snap') { const m = Math.abs(Math.sin(time * 9)); piranha(cx - 40 + Math.sin(time * 3) * 30, y, 1.3, 1, m); piranha(cx + 120 + Math.sin(time * 3) * 30, y - 20, 1, 1, 0); vtext(T('咯！', 'Croak!'), cx, y - 80, { size: 26, color: '#ffd56a' }); }
    else { for (let k = 0; k < 3; k++) piranha(160 + k * (VIEW.w - 320) / 2, y + Math.sin(time * 2 + k) * 14, 1, k % 2 ? -1 : 1, 0); }
    chip(`🔊 ${Math.min(pr.i, 3)} / 3`, 20, 18, { size: 20 });
  }
  // 美洲豹
  function stepJaw(dt) {
    const j = M.JAWS[rs.jaw], max = M.biteForce(j.arm);
    if (rs.biting) rs.bite = Math.min(max, rs.bite + max * dt * 1.2);
    else if (rs.bite > 0) {
      if (rs.biteRes === null) {
        rs.biteRes = rs.bite >= M.SHELL ? 'crack' : 'slip'; rs.tried[j.id] = rs.biteRes;
        if (rs.biteRes === 'crack') { rs.cracked = true; squish(); hiss(3000, 400, 0.3, 0.15); shake = 0.3; buzz([40, 30, 80]); confetti(cw / 2, ch * 0.5); if (j.id === 'short') setTimeout(() => labCard('jaguar'), 500); }
        else { tone('square', 300, 200, 0.15, 0.05); floatText(T('咬不破，牙齒滑掉了！', 'Not hard enough: the teeth slipped!'), cw / 2, ch * 0.3, false, 'slip'); }
        renderPanel();
      }
      rs.bite = Math.max(0, rs.bite - dt * 80);
    }
  }
  function setJaw(i) { if (!M.JAWS[i]) return; rs.jaw = i; rs.bite = 0; rs.biteRes = null; rs.cracked = false; pop(500 + i * 120, 0.08); renderPanel(); }
  function drawJaw() {
    const w = ctx.createLinearGradient(0, 0, 0, VIEW.h); w.addColorStop(0, '#1f3a2a'); w.addColorStop(0.6, '#2e4a2e'); w.addColorStop(1, '#3a2c1a'); ctx.fillStyle = w; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const j = M.JAWS[rs.jaw], max = M.biteForce(j.arm), open = rs.biting ? 0.05 : rs.bite > 0 ? 0.1 : 0.5;
    const nar = VIEW.w < 700, ox = nar ? 150 : 190, oy = 330, sc = nar ? 22 : 36, len = j.arm * sc;   // 下巴的支點在 (ox, oy)
    // 頭（美洲豹：橘黃色、黑色梅花斑）
    ctx.fillStyle = '#e3a342'; ctx.beginPath(); ctx.ellipse(ox - 30, oy - 80, 105, 92, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(ox - 40, oy - 150); ctx.lineTo(ox - 75, oy - 205); ctx.lineTo(ox - 5, oy - 165); ctx.fill();   // 耳朵
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.moveTo(ox - 45, oy - 160); ctx.lineTo(ox - 66, oy - 192); ctx.lineTo(ox - 22, oy - 166); ctx.fill();
    // 上顎（鼻子到上排牙齒）
    ctx.fillStyle = '#e3a342'; ctx.beginPath(); ctx.moveTo(ox - 20, oy - 140); ctx.quadraticCurveTo(ox + len * 0.6, oy - 120, ox + len, oy - 50); ctx.lineTo(ox + len, oy - 8); ctx.lineTo(ox - 20, oy - 8); ctx.fill();
    ctx.fillStyle = '#f3d9a8'; ctx.beginPath(); ctx.ellipse(ox + len - 20, oy - 26, 28, 18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a2a1a'; ctx.beginPath(); ctx.ellipse(ox + len - 4, oy - 54, 12, 9, 0.4, 0, 7); ctx.fill();   // 鼻子
    ctx.fillStyle = '#2a1a10';
    for (const [dx, dy, r] of [[-90, -120, 10], [-60, -150, 8], [-110, -70, 11], [-70, -40, 9], [-30, -110, 9], [len * 0.3, -95, 7], [len * 0.55, -80, 6]]) { ctx.beginPath(); ctx.arc(ox + dx, oy + dy, r, 0, 7); ctx.fill(); ctx.fillStyle = '#c98a2e'; ctx.beginPath(); ctx.arc(ox + dx, oy + dy, r * 0.45, 0, 7); ctx.fill(); ctx.fillStyle = '#2a1a10'; }
    ctx.fillStyle = '#ffe36b'; ctx.beginPath(); ctx.ellipse(ox + len * 0.35, oy - 112, 15, 10, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(ox + len * 0.35 + 3, oy - 112, 4, 8, 0, 0, 7); ctx.fill();   // 眼睛
    // 咬肌（紅色，半透明，看得到在支點附近）
    ctx.fillStyle = rs.biting ? 'rgba(255,90,74,.85)' : 'rgba(192,57,43,.7)'; ctx.beginPath(); ctx.ellipse(ox + M.IN_ARM * sc * 0.6, oy - 45, 28, 50, -0.35, 0, 7); ctx.fill();
    vtext(T('咬肌', 'muscle'), ox + M.IN_ARM * sc * 0.6, oy - 45, { size: 15, color: '#fff' });
    // 下巴
    ctx.save(); ctx.translate(ox, oy); ctx.rotate(open * 0.6);
    ctx.fillStyle = '#d9963a'; ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(len - 6, -4); ctx.quadraticCurveTo(len + 6, 10, len - 10, 26); ctx.lineTo(-10, 34); ctx.fill();
    ctx.fillStyle = '#f3e6c8'; ctx.beginPath(); ctx.moveTo(-10, 20); ctx.lineTo(len - 14, 22); ctx.lineTo(-10, 34); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(len - 30, -4); ctx.lineTo(len - 20, -40); ctx.lineTo(len - 12, -4); ctx.fill();   // 下犬齒
    ctx.restore();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(ox + len - 26, oy - 8); ctx.lineTo(ox + len - 16, oy + 32); ctx.lineTo(ox + len - 6, oy - 8); ctx.fill();   // 上犬齒
    // 槓桿標示
    ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(ox, oy + 74); ctx.lineTo(ox + M.IN_ARM * sc, oy + 74); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ox, oy + 104); ctx.lineTo(ox + len, oy + 104); ctx.stroke(); ctx.setLineDash([]);
    vtext(T(`肌肉力臂 ${M.IN_ARM}`, `muscle arm ${M.IN_ARM}`), ox + M.IN_ARM * sc / 2 + 40, oy + 60, { size: nar ? 20 : 17, color: '#ffb0a0' }); vtext(T(`下巴長 ${j.arm}`, `jaw length ${j.arm}`), ox + len / 2 + 20, oy + 128, { size: nar ? 20 : 17, color: '#ffd56a' });
    ctx.fillStyle = '#ffd56a'; ctx.beginPath(); ctx.arc(ox, oy, 8, 0, 7); ctx.fill(); vtext(T('支點', 'pivot'), ox - 34, oy + 6, { size: 14, color: '#ffd56a' });
    // 河龜
    const tx = ox + len - 10, ty = oy + 24;
    if (rs.cracked) { ctx.fillStyle = '#6b8a3a'; for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(tx + 30 + k * 18, ty + k * 6); ctx.rotate(k * 0.6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(24, -6); ctx.lineTo(16, 18); ctx.fill(); ctx.restore(); } }
    else { ctx.fillStyle = '#5a7a30'; ctx.beginPath(); ctx.ellipse(tx + 50, ty, 60, 36, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = '#3a5a20'; ctx.lineWidth = 3; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(tx + 50 + k * 22, ty); ctx.lineTo(tx + 50 + k * 16, ty - 32); ctx.stroke(); } ctx.fillStyle = '#7a9a4a'; ctx.beginPath(); ctx.ellipse(tx + 116, ty - 6, 14, 10, 0, 0, 7); ctx.fill(); }
    // 咬力計
    const bx = VIEW.w - (nar ? 66 : 90), by = 120, bh = 360;
    ctx.fillStyle = '#0b1626'; rrect(bx, by, 44, bh, 12); ctx.fill();
    const k = rs.bite / 80; ctx.fillStyle = rs.bite >= M.SHELL ? '#7cf0a4' : '#ffd56a'; rrect(bx + 6, by + bh - 6 - (bh - 12) * clamp(k, 0, 1), 32, (bh - 12) * clamp(k, 0, 1), 8); ctx.fill();
    const ly = by + bh - 6 - (bh - 12) * (M.SHELL / 80); ctx.strokeStyle = '#ff7a62'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 10, ly); ctx.lineTo(bx + 54, ly); ctx.stroke();
    vtext(T('龜殼', 'shell'), bx - 26, ly, { size: 15, color: '#ff9a8a' });
    const my = by + bh - 6 - (bh - 12) * clamp(max / 80, 0, 1); ctx.strokeStyle = '#fff'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(bx - 6, my); ctx.lineTo(bx + 50, my); ctx.stroke(); ctx.setLineDash([]);
    vtext(`🦷 ${Math.round(rs.bite)}`, bx + 22, by - 20, { size: 18 });
  }
  // LiDAR
  function lidarGeo() { const m = 30, w = VIEW.w - m * 2, h = VIEW.h - 110; const cs = Math.min(w / M.GRID.cols, h / M.GRID.rows); return { x0: (VIEW.w - cs * M.GRID.cols) / 2, y0: 70, cs }; }
  function scanAt(vxp, vyp) {
    if (!rs.scan) rs.scan = new Array(M.GRID.cols * M.GRID.rows).fill(0);
    const g = lidarGeo(), gx = (vxp - g.x0) / g.cs, gy = (vyp - g.y0) / g.cs; let n = 0;
    for (let r = 0; r < M.GRID.rows; r++) for (let c = 0; c < M.GRID.cols; c++) if (!rs.scan[r * M.GRID.cols + c] && Math.hypot(c + 0.5 - gx, r + 0.5 - gy) < 1.9) { rs.scan[r * M.GRID.cols + c] = 1; n++; }
    if (n) { rs.scanned = rs.scan.reduce((a, b) => a + b, 0) / rs.scan.length; if (Math.random() < 0.5) tone('sine', 1400 + Math.random() * 600, 1200, 0.04, 0.02); }
    rs.plane = [vxp, vyp];
    if (rs.scanned >= M.GRID.need && !rs.tried.scanDone) { rs.tried.scanDone = true; ding(); renderPanel(); }
  }
  function autoScan() { if (rs.scanned >= M.GRID.need) return; const g = lidarGeo(); rs.autoT = 0; rs.autoScan = true; void g; }
  function stepLidar(dt) {
    if (!rs.autoScan) return;
    const g = lidarGeo(); rs.autoT += dt;
    const total = 6, k = rs.autoT / total, row = Math.floor(k * 5), along = (k * 5) % 1, x = row % 2 ? 1 - along : along;
    scanAt(g.x0 + x * g.cs * M.GRID.cols, g.y0 + (row + 0.5) * g.cs * M.GRID.rows / 5);
    if (rs.autoT >= total || rs.scanned >= 0.999) { rs.autoScan = false; rs.plane = null; }
  }
  function strip() { if (rs.scanned < M.GRID.need || rs.stripped) return; rs.stripped = true; hiss(800, 3000, 0.6, 0.08); ding(); renderPanel(); }
  function siteTap(vxp, vyp) {
    const g = lidarGeo(), site = M.siteAt((vxp - g.x0) / g.cs, (vyp - g.y0) / g.cs); if (!site) return;
    rs.siteMsg = site.id;
    if (site.human) { if (!rs.found[site.id]) { rs.found[site.id] = true; ding(); buzz(20); sparkle(cw / 2, ch / 2, 12); if (M.SITES.filter((p) => p.human).every((p) => rs.found[p.id])) setTimeout(() => labCard('lidar'), 500); } }
    else tone('square', 260, 200, 0.12, 0.04);
    renderPanel();
  }
  function drawLidar() {
    const g = lidarGeo(), { cols, rows } = M.GRID, W = cols * g.cs, H = rows * g.cs;
    ctx.fillStyle = '#0b1a12'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    if (rs.stripped) {
      // 把樹拿掉以後：地面的高低（灰色陰影圖）
      ctx.fillStyle = '#b9ab92'; ctx.fillRect(g.x0, g.y0, W, H);
      for (const s of M.SITES) {
        const x = g.x0 + s.x * g.cs, y = g.y0 + s.y * g.cs, w = s.w * g.cs, h = s.h * g.cs, hl = rs.found[s.id] || (rs.siteMsg === s.id);
        if (s.id === 'mound') { ctx.fillStyle = '#8f8270'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#d8ccb4'; ctx.fillRect(x + 6, y + 6, w - 12, h - 12); ctx.fillStyle = '#a89a82'; ctx.fillRect(x + w * 0.3, y + h * 0.3, w * 0.4, h * 0.4); }
        else if (s.id === 'causeway') { ctx.fillStyle = '#8f8270'; ctx.fillRect(x, y + h * 0.55, w, h * 0.45); ctx.fillStyle = '#ddd2bb'; ctx.fillRect(x, y, w, h * 0.55); }
        else if (s.id === 'pond') { ctx.fillStyle = '#8f8270'; ctx.fillRect(x - 5, y - 5, w + 10, h + 10); ctx.fillStyle = '#6a7d86'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8); }
        else if (s.id === 'river') { ctx.strokeStyle = '#6a7d86'; ctx.lineWidth = g.cs * 0.9; ctx.beginPath(); ctx.moveTo(x, y + h * 0.3); ctx.bezierCurveTo(x + w * 0.3, y - h * 0.3, x + w * 0.5, y + h * 1.2, x + w, y + h * 0.5); ctx.stroke(); }
        else { for (let k = 4; k > 0; k--) { ctx.fillStyle = `rgb(${150 + k * 12},${140 + k * 12},${120 + k * 12})`; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2 * k / 4, h / 2 * k / 4, 0, 0, 7); ctx.fill(); } }
        if (hl) { ctx.strokeStyle = s.human ? '#ffd56a' : '#8fc4ff'; ctx.lineWidth = 4; ctx.strokeRect(x - 8, y - 8, w + 16, h + 16); }
        if (rs.found[s.id]) vtext('✓', x + w + 4, y - 6, { size: 24, color: '#7cf0a4' });
      }
    } else {
      // 森林（從上面看）＋掃描到的地面雷射點
      ctx.save(); ctx.beginPath(); ctx.rect(g.x0, g.y0, W, H); ctx.clip();
      ctx.fillStyle = '#1d4a2a'; ctx.fillRect(g.x0, g.y0, W, H);
      for (let i = 0; i < 90; i++) { const x = g.x0 + ((i * 97) % 100) / 100 * W, y = g.y0 + ((i * 61 + i * i) % 100) / 100 * H, r = g.cs * (1 + (i % 4) * 0.35); ctx.fillStyle = ['#2a6b38', '#327a40', '#24603a', '#3c8a48'][i % 4]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.5, 0, 7); ctx.fill(); }
      if (rs.scan) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (!rs.scan[r * cols + c]) continue;
        const x = g.x0 + c * g.cs, y = g.y0 + r * g.cs, site = M.siteAt(c + 0.5, r + 0.5);
        ctx.fillStyle = 'rgba(5,15,10,.45)'; ctx.fillRect(x, y, g.cs + 0.5, g.cs + 0.5);
        ctx.fillStyle = site && site.human ? 'rgba(255,214,110,.9)' : site ? 'rgba(140,200,255,.85)' : 'rgba(255,110,90,.8)';
        for (let k = 0; k < 6; k++) { const px = x + ((k * 37 + c * 13) % 10) / 10 * g.cs, py = y + ((k * 53 + r * 17) % 10) / 10 * g.cs; ctx.fillRect(px, py, 2.5, 2.5); }
      }
      ctx.restore();
      if (rs.plane) { const [px, py] = rs.plane; ctx.strokeStyle = 'rgba(255,90,74,.7)'; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(px, py - 40); ctx.lineTo(px + rnd(-g.cs * 1.8, g.cs * 1.8), py + rnd(-g.cs * 1.8, g.cs * 1.8)); ctx.stroke(); } vtext('✈️', px, py - 44, { size: 32, outline: null }); }
      else if (!rs.scanned) vtext(T('👆 在森林上面拖來拖去，用雷射掃描', '👆 Drag over the forest to scan with lasers'), VIEW.w / 2, g.y0 + H / 2, { size: 22, color: '#fff3b0' });
    }
    chip(rs.stripped ? `🏛️ ${Object.keys(rs.found).length} / 3` : `📡 ${Math.round(rs.scanned * 100)}%`, 20, 18, { size: 20, color: rs.scanned >= M.GRID.need ? '#7cf0a4' : '#fff' });
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>一次鋪兩條小路</b>、<b>大小工蟻差不多一樣多</b>，寄生菌一冒出來就除、寄生蠅一來就趕。換你！', 'See? <b>Keep two trails going</b>, keep <b>about as many small workers as big ones</b>, weed as soon as a spot appears and swat every fly. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：菌園失守！', ' You got a <b>collector card</b>: garden lost!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>點植物</b>鋪小路，<b>點🥚</b>孵工蟻，<b>點寄生菌、寄生蠅</b>把牠們趕走。', 'Watch the Captain: <b>tap plants</b> for trails, <b>tap 🥚</b> to hatch, <b>tap weeds and flies</b> to get rid of them.');
    if (s.food <= 0.05) return s.pile.length ? T('<b>沒有食物了！</b>葉子堆在洞口，可是<b>葉子不是食物</b>，要<b>小工蟻</b>把它種成真菌！', '<b>No food left!</b> Leaves are piling up, but <b>leaves are not food</b>: you need <b>small workers</b> to farm them into fungus!') : T('<b>沒有食物了！</b>快點植物，讓大工蟻去切葉。', '<b>No food left!</b> Tap a plant so the big workers go and cut leaves.');
    if (M.infection(s) > 0.55) return T('<b>寄生菌快長滿了！</b>一塊一塊點掉，小工蟻不夠就多孵一點。', '<b>The weeds are taking over!</b> Tap them one by one, and hatch more small workers if you run short.');
    if (s.flies.length) return T('<b>寄生蠅來了！</b>點牠，葉片上的小工蟻會把牠趕走。', '<b>A parasitic fly!</b> Tap it and the little rider on the leaf will chase it off.');
    if (s.health < 70) return T('<b>菌園中毒了！</b>紫色的葉子有殺真菌的東西。螞蟻記住了，以後不會再去切那種植物。', '<b>The garden is poisoned!</b> Purple leaves contain fungus-killing chemicals. The ants remember and will not cut that plant again.');
    if (s.pile.length >= 4) return T('<b>葉子堆起來了！</b>小工蟻來不及種，放太久會發霉。<b>孵小工蟻</b>，或先收起一條小路。', '<b>Leaves are piling up!</b> The small workers cannot keep up and old leaves go mouldy. <b>Hatch small workers</b>, or take down a trail for now.');
    if (s.spots.length) return T('菌園有<b>寄生菌</b>，點它讓小工蟻去除草！', 'There is <b>weed fungus</b> in the garden: tap it to send a small worker!');
    if (!s.plants.some((p) => p.trail && p.leaves > 0)) return T('<b>點植物</b>鋪一條費洛蒙小路，大工蟻會沿著小路去切葉。', '<b>Tap a plant</b> to lay a scent trail; the big workers follow it to cut leaves.');
    if (s.food >= M.COST.big) return T(`食物夠了！<b>點🥚孵工蟻</b>：大工蟻切葉、小工蟻種菌和除草。還差 ${lvNow().goal - M.pop(s)} 隻。`, `Enough food! <b>Tap 🥚 to hatch</b>: big workers cut, small workers farm and weed. ${lvNow().goal - M.pop(s)} more to go.`);
    return T('很好！葉子進了菌園，真菌長出<b>小白球</b>，送到蟻后房就是食物。', 'Good! The leaves go into the garden and the fungus grows <b>little white knobs</b>, which become food in the queen’s room.');
  }
  function clearTalk(id) {
    return {
      farm: T('<b>第一座菌園成功了！</b>切葉蟻不吃葉子：大工蟻切葉、小工蟻把葉子種成真菌，<b>只搬葉、沒人種菌，食物不會變多</b>，葉子只會發霉。', '<b>Your first garden works!</b> Leafcutters do not eat leaves: big workers cut them and small workers farm them into fungus. <b>Carrying leaves with nobody farming does not make more food</b>; the leaves just go mouldy.'),
      weed: T('<b>菌園保住了！</b>寄生菌專門吃螞蟻的菌園，工蟻會把孢子舔掉、把生病的那塊搬出去，就像農夫除草。', '<b>The garden is safe!</b> The weed fungus attacks ant gardens, so workers lick off spores and carry out sick pieces, just like farmers weeding.'),
      fly: T('<b>小騎士好厲害！</b>最小的工蟻坐在葉片上一起回家，寄生蠅就比較不敢下手。螞蟻也會記住哪種葉子對真菌有毒。', '<b>Great riding, little ones!</b> The tiniest workers ride home on the leaves, so the flies are less likely to strike. The ants also remember which leaves poison their fungus.'),
      lab: T(`<b>你重現了 2001 年的實驗！</b>工蟻除草、舔孢子，身上的<b>白色細菌</b>還會做抗生素。可是專吃菌園的寄生菌<b>清不完</b>，要一直顧著。${M.stars(cg.s) < 3 ? '' : ''}`, '<b>You recreated the 2001 experiment!</b> The workers weed and lick off spores, and the <b>white bacteria</b> on their bodies make antibiotics. But the garden specialist <b>never goes away completely</b>: it needs constant care.'),
    }[id];
  }
  function fixTalk() {
    const s = cg.s, r = cg.result;
    if (r === 'hungry') return s.stats.rot > 0 || s.pile.length > 2 ? T('改進：<b>葉子不是食物！</b>先孵<b>小工蟻</b>把葉子種成真菌，大小工蟻差不多一樣多。', 'Fix: <b>leaves are not food!</b> Hatch <b>small workers</b> to farm them into fungus; keep about as many small as big.') : T('改進：一開始就<b>點植物</b>鋪小路，植物切光了就換一棵。食物不要一下子全花掉。', 'Fix: <b>tap a plant</b> right away, and pick a new one when it is bare. Do not spend all your food at once.');
    if (r === 'mold') return s.stats.rot > 1 ? T('改進：<b>葉子堆太多會發霉</b>，變成寄生菌。多孵小工蟻，看到寄生菌馬上點。', 'Fix: <b>piled-up leaves go mouldy</b> and turn into weeds. Hatch more small workers and tap weeds right away.') : T('改進：寄生菌<b>一冒出來就點</b>，越大越難除。小工蟻不夠就多孵幾隻。', 'Fix: <b>tap weeds as soon as they appear</b>: big ones are harder. Hatch more small workers if you run short.');
    if (r === 'poison') return T('改進：<b>紫色有黃點的植物</b>對真菌有毒，不要點它。', 'Fix: <b>purple plants with yellow dots</b> poison the fungus: do not tap them.');
    return T('改進：食物一夠就<b>孵工蟻</b>，一次鋪兩條小路，讓大工蟻一直有工作。', 'Fix: <b>hatch workers</b> as soon as you can afford them, and keep two trails going so the big workers are always busy.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'lily') {
      if (labDone.lily) return T('<b>答對了！</b>王蓮的花第一天晚上是白的、香香的，甲蟲鑽進去被關一夜，沾滿花粉；第二天晚上花變成<b>粉紅色</b>，放甲蟲出去。葉子背面一格一格的粗葉脈夾著空氣，<b>重量分散</b>就撐得住。', '<b>Right!</b> On the first night the flower is white and fragrant; beetles crawl in, are shut in overnight and get covered in pollen. On the second night the flower turns <b>pink</b> and lets them out. The grid of thick ribs under the leaf traps air, so it holds up when the <b>weight is spread out</b>.');
      if (rs.lilyWin) return T('<b>撐住了！</b>沙包分散開來，每個地方都不會太重。王蓮的葉子背面有<b>一格一格的粗葉脈</b>，中間夾著空氣。再回答一題：王蓮的花第二天晚上會變成什麼顏色？', '<b>It holds!</b> With the bags spread out, no one spot is too heavy. Under the leaf is <b>a grid of thick ribs</b> with air trapped between them. One more question: what colour is the flower on its second night?');
      if (rs.sinkT > 0) return rs.sinkAll ? T('<b>整片太重了！</b>葉子再大也有上限，40 公斤就是遊戲裡的極限。', '<b>Too heavy overall!</b> Even a giant leaf has a limit; in the game it is 40 kg.') : T('<b>同一個地方太重了！</b>沙包擠在一起，那一塊就凹下去、進水。要把重量<b>分散</b>開來。', '<b>Too much in one spot!</b> Bunched-up bags press one patch down until water floods in. <b>Spread</b> the weight out.');
      return T('亞馬遜的王蓮葉子可以超過 2 公尺寬！<b>點葉子</b>放 5 公斤的沙包，放到 <b>30 公斤</b>都不沉下去。', 'An Amazon giant lily leaf can be over 2 metres across! <b>Tap the leaf</b> to add 5 kg sandbags and load <b>30 kg</b> without sinking.');
    }
    if (st === 'piranha') {
      const pr = rs.pr;
      if (labDone.piranha) return T('<b>沒錯！</b>食人魚大多吃小魚、蟲、種子和死掉的動物，是河裡的<b>清道夫</b>，很少攻擊人。牠們成群，主要是為了<b>保護自己</b>。', '<b>Right!</b> Piranhas mostly eat small fish, insects, seeds and dead animals: they are the river’s <b>clean-up crew</b> and rarely attack people. They school mainly to <b>stay safe</b>.');
      if (pr.i >= 3) return pr.myth === 0 ? T('其實很少發生喔！再想一想：牠們平常吃什麼？', 'That rarely happens! Think again: what do they usually eat?') : T('三種聲音都聽出來了！最後一題：<b>食人魚平常吃什麼？</b>', 'You matched all three sounds! Last question: <b>what do piranhas usually eat?</b>');
      if (pr.wrong) return T('不對喔，再聽一次。提示：「汪汪」是<b>面對面</b>示威，「咚咚」是<b>繞圈搶食物</b>，輕輕的「咯」是<b>張嘴咬</b>。', 'Not quite: listen again. Hint: the bark is a <b>face-to-face</b> warning, the drumming is <b>circling over food</b>, the soft croak is <b>snapping jaws</b>.');
      if (pr.showAct && pr.actT > 0) return { face: T('<b>汪汪！</b>兩隻面對面時，食人魚用魚鰾旁邊的肌肉快速收縮，發出像狗叫的聲音。', '<b>Bark!</b> Face to face, a piranha quickly squeezes the muscles beside its swim bladder to make a dog-like bark.'), circle: T('<b>咚咚咚！</b>繞著對手搶食物的時候，聲音比較低、像打鼓。', '<b>Drum-drum!</b> When circling a rival over food the sound is lower, like drumming.'), snap: T('<b>咯！</b>張嘴咬的時候，下巴發出輕輕的聲音。', '<b>Croak!</b> When snapping, the jaws make a soft sound.') }[pr.showAct];
      return pr.played ? T('這是什麼時候的聲音？選一個！', 'When does a piranha make this sound? Pick one!') : T('科學家把<b>水中麥克風</b>放進魚缸，錄下紅腹食人魚的聲音。按<b>「🔊 聽聲音」</b>，猜猜牠在做什麼！', 'Scientists put an <b>underwater microphone</b> in a tank of red-bellied piranhas. Press <b>“🔊 Listen”</b> and guess what the fish is doing!');
    }
    if (st === 'jaguar') {
      const j = M.JAWS[rs.jaw];
      if (labDone.jaguar) return T('<b>咬開了！</b>一樣的肌肉，<b>下巴越短、咬得越用力</b>，就像剪刀越靠近支點越好剪。用身體大小來比，美洲豹是大貓裡咬合力最強的，牠會咬開河龜殼、咬穿凱門鱷的厚皮，還很會游泳！', '<b>Cracked!</b> With the same muscle, <b>a shorter jaw bites harder</b>, like cutting near the hinge of scissors. For its size the jaguar has the strongest bite of any big cat: it cracks turtle shells, bites through caiman hide, and swims well too!');
      if (rs.biteRes === 'slip') return T(`<b>咬不破！</b>${L(JAW_TEXT[j.id].name)}的咬力只有 ${Math.round(M.biteForce(j.arm))}，龜殼要 ${M.SHELL}。換一種下巴試試看？`, `<b>No crack!</b> The ${L(JAW_TEXT[j.id].name).toLowerCase()} bites with only ${Math.round(M.biteForce(j.arm))}; the shell needs ${M.SHELL}. Try another jaw?`);
      return T('河龜的殼好硬！選一種下巴，<b>按住「🦷 咬下去」</b>。咬肌都一樣大，哪一種咬得破？', 'River-turtle shells are hard! Pick a jaw and <b>hold “🦷 Bite”</b>. The muscles are all the same size: which one cracks it?');
    }
    if (labDone.lidar) return T('<b>找到三個古代遺跡！</b>以前大家以為亞馬遜是沒人住過的原始森林，LiDAR 卻找到土台、堤道和水池：古人和雨林<b>一起生活</b>了好幾千年。', '<b>All three ancient sites found!</b> People used to think the Amazon was untouched wilderness, but LiDAR revealed platforms, causeways and reservoirs: people lived <b>with</b> the rainforest for thousands of years.');
    if (rs.stripped) return rs.siteMsg ? L(SITE_TEXT[rs.siteMsg]) + T('　找出<b>三個人做的</b>東西！', '　Find the <b>three things people made</b>!') : T('樹拿掉了！地面上有什麼？<b>點三個人做的東西</b>：方方正正、直直的，通常是人做的。', 'The trees are gone! What is on the ground? <b>Tap the three things people made</b>: square or perfectly straight shapes are usually human.');
    if (rs.scanned >= M.GRID.need) return T('掃描好了！按<b>「🌳 把樹拿掉」</b>，只留下打到地面的光點。', 'Scan complete! Press <b>“🌳 Remove the trees”</b> to keep only the points that hit the ground.');
    return T('從飛機往下打雷射，有些光會從<b>樹葉的縫</b>打到地面再彈回來。在森林上面<b>拖來拖去</b>，掃描到 80%！', 'Lasers fired down from a plane slip <b>through gaps in the leaves</b> to the ground and bounce back. <b>Drag across the forest</b> to scan 80%!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('雨林收集卡', 'Rainforest cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function cleanRule(lv) { return { farm: T('沒有葉子發霉', 'no leaves go mouldy'), weed: T('寄生菌一直在 50% 以下', 'weeds stay under 50%'), fly: T('沒被寄生蠅搶走葉子、沒搬毒葉子', 'no leaves lost to flies, no toxic leaves'), lab: T('寄生菌一直在 60% 以下', 'weeds stay under 60%') }[M.level(lv).id]; }
  function cleanNow(lv) { const st = cg.s.stats; return { farm: T(`發霉 ${st.rot} 片`, `${st.rot} went mouldy`), weed: T(`最高 ${Math.round(st.maxInf * 100)}%`, `peak ${Math.round(st.maxInf * 100)}%`), fly: T(`被搶 ${st.lostFly}、毒葉 ${st.toxicIn}`, `${st.lostFly} lost, ${st.toxicIn} toxic`), lab: T(`最高 ${Math.round(st.maxInf * 100)}%`, `peak ${Math.round(st.maxInf * 100)}%`) }[M.level(lv).id]; }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐜 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="hatch">
            <button class="cta small egg" id="hatchS" type="button" ${auto ? 'disabled' : ''}>🥚 ${T('孵小工蟻', 'Hatch small')}<small>${T('種菌、除草', 'farm, weed')} · 🍄${M.COST.small}</small></button>
            <button class="cta small egg big" id="hatchB" type="button" ${auto ? 'disabled' : ''}>🥚 ${T('孵大工蟻', 'Hatch big')}<small>${T('切葉、搬葉', 'cut, carry')} · 🍄${M.COST.big}</small></button>
          </div>
          ${Lv.powder ? `<button class="ghost wide powder" id="powder" type="button" ${auto ? 'disabled' : ''}>🦠 ${T('白色細菌（抗生素）', 'White bacteria (antibiotics)')}</button>` : ''}
          <div class="meters">
            <div class="meter"><span>🍄 ${T('食物', 'Food')}</span><b id="m-food">0</b></div>
            <div class="meter"><span>🍃 ${T('等著種的葉子', 'Leaves waiting')}</span><b id="m-pile">0</b></div>
          </div>
          <p class="keys">${T('鍵盤：← → 選植物、Enter 鋪小路、1 孵小工蟻、2 孵大工蟻、W 除草、F 趕蒼蠅', 'Keyboard: ← → pick a plant, Enter for a trail, 1 hatch small, 2 hatch big, W weed, F swat')}${Lv.powder ? T('、B 白色細菌', ', B bacteria') : ''}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('蟻群長大了！', 'The colony grew!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 長到 ${Lv.goal} 隻　★ ${Lv.par} 秒內（你 ${Math.round(cg.s.t)} 秒）　★ ${cleanRule(cg.lv)}（${cleanNow(cg.lv)}）`, `★ Reach ${Lv.goal} ants　★ Within ${Lv.par} s (you: ${Math.round(cg.s.t)} s)　★ ${cleanRule(cg.lv)} (${cleanNow(cg.lv)})`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：亞馬遜研究站 →', 'Next: the Amazon lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      $('#hatchS')?.addEventListener('click', () => { if (!doAct(['hatch', 'small'])) tone('square', 200, 160, 0.12, 0.04); });
      $('#hatchB')?.addEventListener('click', () => { if (!doAct(['hatch', 'big'])) tone('square', 200, 160, 0.12, 0.04); });
      $('#powder')?.addEventListener('click', () => { doAct(['powder']); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'lily') {
        body = `<button class="ghost wide" id="lilyReset" type="button" ${rs.bags.length && rs.sinkT <= 0 && !rs.lilyWin ? '' : 'disabled'}>🔄 ${T('把沙包拿掉重來', 'Clear the sandbags')}</button>
          ${rs.lilyWin ? `<fieldset class="quiz"><legend><i>?</i>${T('王蓮的花第一天晚上是白色。第二天晚上會變成？', 'The lily flower is white on its first night. On the second night it turns…')}</legend>
            <div class="row3">${[['🤍', T('還是白色', 'still white')], ['🩷', T('粉紅色', 'pink')], ['💛', T('黃色', 'yellow')]].map(([ic, t], i) => `<button type="button" data-q="lily" data-i="${i}" class="${rs.lilyQ === i ? (i === 1 ? 'right' : 'wrong') : ''}" ${labDone.lily ? 'disabled' : ''}>${ic} ${t}</button>`).join('')}</div></fieldset>` : ''}`;
      } else if (st === 'piranha') {
        const pr = rs.pr;
        body = pr.i < 3 ? `<button class="cta small" id="listen" type="button">🔊 ${pr.played ? T('再聽一次', 'Listen again') : T('聽聲音', 'Listen')}</button>
          <div class="scenes" role="group" aria-label="${T('行為', 'Behaviour')}">${['face', 'circle', 'snap'].map((k) => `<button type="button" data-act="${k}" class="${pr.wrong === k ? 'bad' : ''}" ${pr.played ? '' : 'disabled'}><span class="big">${SOUND_TEXT[k].ico}</span><span>${L(SOUND_TEXT[k].name)}</span></button>`).join('')}</div>`
          : `<fieldset class="quiz"><legend><i>?</i>${T('食人魚平常吃什麼？', 'What do piranhas usually eat?')}</legend>
            <button type="button" data-q="myth" data-i="0" class="${pr.myth === 0 ? 'wrong' : ''}" ${pr.myth === 1 ? 'disabled' : ''}>🧍 ${T('掉進河裡的人', 'people who fall in the river')}</button>
            <button type="button" data-q="myth" data-i="1" class="${pr.myth === 1 ? 'right' : ''}" ${pr.myth === 1 ? 'disabled' : ''}>🐟 ${T('小魚、蟲、種子和死掉的動物', 'small fish, insects, seeds and dead animals')}</button></fieldset>`;
      } else if (st === 'jaguar') {
        body = `<div class="scenes" role="group" aria-label="${T('下巴', 'Jaws')}">${M.JAWS.map((j, i) => `<button type="button" data-jaw="${i}" aria-pressed="${rs.jaw === i}" class="${rs.tried[j.id] === 'crack' ? 'done' : rs.tried[j.id] ? 'bad' : ''}"><span class="big">${JAW_TEXT[j.id].ico}</span><span>${L(JAW_TEXT[j.id].name)}</span></button>`).join('')}</div>
          <button class="cta hold small" id="bite" type="button">🦷 ${T('按住：咬下去', 'Hold: bite')}</button>`;
      } else {
        body = rs.stripped ? '' : `<div class="two-btn"><button class="ghost" id="autoscan" type="button" ${rs.scanned >= M.GRID.need ? 'disabled' : ''}>✈️ ${T('自動飛一趟', 'Auto flight')}</button><button class="cta small" id="strip" type="button" ${rs.scanned >= M.GRID.need ? '' : 'disabled'}>🌳 ${T('把樹拿掉', 'Remove the trees')}</button></div>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('lily') ? 'done' : ''}">${T('在王蓮上放 30 公斤不沉下去', 'Load 30 kg onto the lily without sinking')}</li>
          <li class="${done('piranha') ? 'done' : ''}">${T('聽出食人魚的三種聲音', 'Match the three piranha sounds')}</li>
          <li class="${done('jaguar') ? 'done' : ''}">${T('咬開河龜殼', 'Crack the turtle shell')}</li>
          <li class="${done('lidar') ? 'done' : ''}">${T('用 LiDAR 找出三個古代遺跡', 'Find three ancient sites with LiDAR')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>亞馬遜探險家</b>。<a href="${C.podcast.url}">聽 EP.237</a> 聽更多雨林的故事。`, `All four stations done! You are an <b>Amazon explorer</b>. <a href="${C.podcast.url}">Listen to EP.237</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-act]').forEach((b) => { b.onclick = () => fishAnswer(b.dataset.act); });
      panel.querySelectorAll('[data-jaw]').forEach((b) => { b.onclick = () => setJaw(+b.dataset.jaw); });
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => (b.dataset.q === 'lily' ? lilyAnswer(+b.dataset.i) : mythAnswer(+b.dataset.i)); });
      $('#listen')?.addEventListener('click', () => { playFish(rs.pr.order[rs.pr.i]); renderPanel(); });
      $('#lilyReset')?.addEventListener('click', () => { rs.bags = []; pop(400, 0.08); renderPanel(); });
      $('#autoscan')?.addEventListener('click', autoScan);
      $('#strip')?.addEventListener('click', strip);
      bindHold($('#bite'), (on) => { if (on) { rs.bite = 0; rs.biteRes = null; rs.cracked = false; } rs.biting = on; });
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  function lilyAnswer(i) { if (labDone.lily) return; rs.lilyQ = i; if (i === 1) setTimeout(() => labCard('lily'), 400); else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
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
    const s = cg.s, auto = cg.demo || cg.auto;
    const mf = $('#m-food'); if (mf) { const v = s.food.toFixed(1); if (mf.textContent !== v) mf.textContent = v; mf.className = s.food <= 0.05 ? 'hot' : s.food >= M.COST.big ? 'ok' : ''; }
    const mp = $('#m-pile'); if (mp) { const v = String(s.pile.length); if (mp.textContent !== v) mp.textContent = v; mp.className = s.pile.length >= 4 ? 'hot' : ''; }
    for (const [id, k] of [['hatchS', 'small'], ['hatchB', 'big']]) { const b = $(`#${id}`); if (b) { const dis = auto || s.food < M.COST[k]; if (b.disabled !== dis) b.disabled = dis; b.classList.toggle('alert', !dis && wantHatchHint(k)); } }
    const pw = $('#powder'); if (pw) { const dis = auto || s.powderCd > 0; if (pw.disabled !== dis) pw.disabled = dis; const lbl = s.powderCd > 0 ? `🦠 ${T('白色細菌', 'White bacteria')} ${Math.ceil(s.powderCd)}s` : `🦠 ${T('白色細菌（抗生素）', 'White bacteria (antibiotics)')}`; if (pw.textContent !== lbl) pw.textContent = lbl; pw.classList.toggle('alert', !dis && M.infection(s) > 0.3); }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[lvNow().id].name)}：蟻群 ${M.pop(s)} 隻，目標 ${lvNow().goal} 隻，食物 ${s.food.toFixed(1)}，等著種的葉子 ${s.pile.length} 片，寄生菌 ${Math.round(M.infection(s) * 100)}%。`, `${L(LEVEL_TEXT[lvNow().id].name)}: ${M.pop(s)} ants of ${lvNow().goal}, food ${s.food.toFixed(1)}, ${s.pile.length} leaves waiting, weeds ${Math.round(M.infection(s) * 100)}%.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`亞馬遜研究站：${L(ST_TEXT[rs.st].name)}`, `Amazon lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; rs.biting = false; rs.scanning = false;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('亞馬遜的水陸世界', 'The Amazon’s land and water world')}</p>
          <h1>${T('切葉蟻的<em>真菌農場</em>', 'The leafcutter ants’ <em>fungus farm</em>')}</h1>
          <p class="sub">${T('切葉蟻不吃葉子！牠們在地下用葉子種真菌。當蟻后，指揮大工蟻切葉、小工蟻種菌和除草，讓蟻群長大！', 'Leafcutter ants do not eat leaves! They use them to grow fungus underground. Be the queen: send big workers to cut, small workers to farm and weed, and grow your colony!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🐜 ${T('蟻后的真菌農場', 'The queen’s fungus farm')}<small>${T('切葉、種菌、除草、趕寄生蠅', 'Cut, farm, weed, swat flies')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('亞馬遜研究站', 'Amazon lab')}<small>${T('王蓮、食人魚、美洲豹、LiDAR', 'Lily, piranha, jaguar, LiDAR')}</small></span></button>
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
          <h2>${T('雨林裡的三個生存祕密', 'Three rainforest survival secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🍄</div><h3>${T('葉子不是食物', 'Leaves are not food')}</h3><p>${T('切葉蟻把葉子切下來搬回家，可是<b>不吃葉子</b>：小工蟻把葉子嚼碎，種出一整片<b>真菌</b>，真菌長出的小白球才是食物。所以只搬葉、沒有人種菌，食物不會變多。螞蟻大約在 <b>6600 萬年前</b>就開始種菌了，比人類種田早得多。', 'Leafcutter ants cut leaves and carry them home but <b>do not eat them</b>: small workers chew them up and grow a whole garden of <b>fungus</b>, whose little white knobs are the food. So carrying leaves with nobody farming does not make more food. Ants began farming fungus about <b>66 million years ago</b>, long before people farmed.')}</p></article>
            <article><div class="ico">🛡️</div><h3>${T('菌園保衛戰', 'Defending the garden')}</h3><p>${T('工蟻會<b>分工</b>：大工蟻切葉，最小的工蟻坐在葉片上趕走<b>寄生蠅</b>，在菌園裡種菌、<b>除草</b>。牠們身上有會做抗生素的<b>白色細菌</b>；有一種切葉蟻的大工蟻身上還有一層<b>礦物盔甲</b>，打架和防黴菌都更厲害。吃到對真菌有毒的葉子，螞蟻還會<b>記住</b>、不再切那種植物。', 'Workers <b>share the jobs</b>: big ones cut leaves; the smallest ride on the leaves to chase off <b>parasitic flies</b>, farm the fungus and <b>weed</b> the garden. They carry <b>white bacteria</b> that make antibiotics, and in one leafcutter species the big workers even wear <b>mineral armour</b> that helps in fights and against fungal infection. If a plant poisons their fungus, the ants <b>remember</b> and stop cutting it.')}</p></article>
            <article><div class="ico">🌳</div><h3>${T('亞馬遜的水陸世界', 'The Amazon’s land and water')}</h3><p>${T('亞馬遜雨林差不多跟<b>澳洲</b>一樣大，全年又濕又熱。河裡有<b>黑凱門鱷</b>、會「汪汪」叫的<b>食人魚</b>和能撐住小小孩的<b>王蓮</b>；岸上有咬合力超強、很會游泳的<b>美洲豹</b>。科學家用 <b>LiDAR</b> 看穿樹葉，發現古人在雨林裡蓋了土台、堤道和水池。', 'The Amazon rainforest is about as big as <b>Australia</b> and hot and wet all year. Its rivers hold <b>black caimans</b>, <b>piranhas</b> that bark and <b>giant lilies</b> that can hold a small child; on the banks prowls the <b>jaguar</b>, with a mighty bite and great swimming skills. Using <b>LiDAR</b> to see through the leaves, scientists found that ancient people built platforms, causeways and reservoirs in the forest.')}</p></article>
          </div>
          <p class="more">${T('切葉蟻會咬人，食人魚、凱門鱷和美洲豹都是野生動物：不要用手去抓、去摸或餵牠們。王蓮的葉子也不要真的站上去。', 'Leafcutter ants bite, and piranhas, caimans and jaguars are wild animals: never grab, touch or feed them. And do not really stand on a giant lily leaf.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：跳進亞馬遜河，認識黑凱門鱷、會汪汪叫的食人魚、能載小孩的王蓮、在地下種田的切葉蟻、咬合力超強的美洲豹，還有藏在樹下的古代文明。', 'This experiment game goes with this episode of Science Good Listen: dive into the Amazon to meet black caimans, barking piranhas, giant lilies that can carry a child, leafcutter ants that farm underground, the hard-biting jaguar and ancient civilisations hidden under the trees.')}</p>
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
    const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.onpointerdown = (e) => {
      ac(); kbd = false; const [x, y] = local(e);
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); geo(); tapGame(x, y); return; }
        if (cg.stage === 'play' && !cg.demo && !cg.auto) tapGame(x, y);
        return;
      }
      const [px, py] = toView(x, y);
      if (rs.st === 'lily') lilyTap(px, py);
      else if (rs.st === 'jaguar') { rs.bite = 0; rs.biteRes = null; rs.cracked = false; rs.biting = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (rs.st === 'lidar') { if (rs.stripped) siteTap(px, py); else { rs.scanning = true; scanAt(px, py); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } } }
      else if (rs.st === 'piranha' && rs.pr.i < 3) { playFish(rs.pr.order[rs.pr.i]); renderPanel(); }
    };
    canvas.onpointermove = (e) => { if (tab === 'lab' && rs.st === 'lidar' && rs.scanning && !rs.stripped) { const [x, y] = local(e); const [px, py] = toView(x, y); scanAt(px, py); } };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { rs.biting = false; if (rs.scanning) { rs.scanning = false; rs.plane = null; renderPanel(); } };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .two-btn, .hatch, #powder, #bite, #listen')) return;
    if (tab === 'game') {
      const s = cg.s;
      if (cg.stage === 'play' && !cg.demo && !cg.auto) {
        const k = e.key.toLowerCase();
        if ((k === 'arrowleft' || k === 'arrowright') && onBody) { kbd = true; const sorted = s.plants.map((p, i) => [p.x, i]).sort((a, b) => a[0] - b[0]).map((v) => v[1]); let j = sorted.indexOf(cg.cursor); j = clamp(j + (k === 'arrowleft' ? -1 : 1), 0, sorted.length - 1); cg.cursor = sorted[j] ?? 0; e.preventDefault(); }
        else if ((k === 'enter' || k === ' ') && onBody) { const p = s.plants[cg.cursor]; if (p) doAct(['plant', p.id]); e.preventDefault(); }
        else if (k === '1') doAct(['hatch', 'small']);
        else if (k === '2') doAct(['hatch', 'big']);
        else if (k === 'w') { const sp = s.spots.filter((p) => !p.weeding).sort((a, b) => b.size - a.size)[0]; if (sp) doAct(['weed', sp.id]); }
        else if (k === 'f') { const f = [...s.flies].sort((a, b) => a.t - b.t)[0]; if (f) doAct(['shoo', f.id]); }
        else if (k === 'b') doAct(['powder']);
      } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
    } else if (onBody && e.key === ' ' && !e.repeat && rs.st === 'jaguar') { rs.bite = 0; rs.biteRes = null; rs.cracked = false; rs.biting = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ') rs.biting = false; });
  window.addEventListener('blur', () => { rs.biting = false; rs.scanning = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { geo(); stepGame(dt); drawGame(); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.st === 'lily') stepLily(dt); else if (rs.st === 'piranha') stepFish(dt); else if (rs.st === 'jaguar') stepJaw(dt); else stepLidar(dt);
      view();
      ctx.save(); if (shake > 0 && !reduce) ctx.translate(rnd(-1, 1) * shake * 14, 0);
      if (rs.st === 'lily') drawLily(); else if (rs.st === 'piranha') drawFish(); else if (rs.st === 'jaguar') drawJaw(); else drawLidar();
      ctx.restore();
      screen(); drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__antfarm = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, lilyTap, lilyAnswer, fishAnswer, mythAnswer, setJaw, autoScan, strip, siteTap, tapGame, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
