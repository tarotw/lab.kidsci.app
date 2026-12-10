'use strict';
// 蝗蟲變身大作戰——開無人機噴真菌，在蝗群長翅膀前阻止牠們（守護農田），再到變身實驗室摸後腿、阻斷血清素、剪掉 Or35（變身實驗室）。規則和數字來自 locust-model.js。
(() => {
  const C = window.CONFIG, M = window.LocustModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'field';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const SCAN_R = 14;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    crowd: { ico: '🦗', name: ['擠一擠就變身', 'Crowding changes them'], short: ['擠一擠', 'Crowding'] },
    smell: { ico: '💜', name: ['聚會香水 4VA', 'The party perfume 4VA'], short: ['香水', 'Perfume'] },
    march: { ico: '🦷', name: ['停不下來的大軍', 'The unstoppable army'], short: ['大軍', 'Army'] },
    radar: { ico: '🛰️', name: ['看不見的蝗蟲', 'The hidden locusts'], short: ['偵查', 'Scouting'] },
    africa: { ico: '🌍', name: ['大挑戰：2019–2020 東非蝗災', 'Big challenge: East Africa 2019–2020'], short: ['東非', 'E. Africa'] },
  };
  const READY = {
    crowd: ['沙漠下過雨，長出兩片草地。草越來越少，綠色的沙漠蝗只好<b>擠在一起</b>，後腿一直被碰到，就會<b>變身成黑黃色</b>！<b>按住畫面</b>，無人機就噴<b>真菌</b>：專噴正在變色、擠成一團的，別讓牠們聚成大軍。', 'Rain has made two patches of plants grow in the desert. As the plants shrink, the green desert locusts have to <b>crowd together</b>. When their back legs keep getting touched, they <b>change to black and yellow</b>! <b>Hold the screen</b> and the drone sprays a <b>fungus</b>: aim at locusts that are changing colour and huddling, before they form an army.'],
    smell: ['變成黑黃色的蝗蟲會放出<b>聚會香水 4VA</b>（紫色的煙），把附近的同伴吸過來，越聚越多！試試 <b>🧪 誘捕瓶</b>：它也有 4VA 的味道，把蝗蟲吸到一個地方，<b>再一次噴掉</b>。', 'Black-and-yellow locusts give off a <b>party perfume, 4VA</b> (the purple haze), which pulls nearby locusts in, so the crowd keeps growing! Try the <b>🧪 lure bottle</b>: it smells of 4VA too, so it gathers locusts in one place where you can <b>spray them all at once</b>.'],
    march: ['一支<b>蝗蟲大軍</b>已經出發了！大軍裡每一隻都<b>怕被後面的同伴咬</b>，所以只會一直往前衝。農夫蓋了圍籬……擋得住嗎？真菌要<b>好幾天</b>才發作，要<b>早一點</b>噴在大軍<b>前面的路上</b>。', 'A <b>locust army</b> is already on the move! Every locust in it <b>fears being bitten by the one behind</b>, so it can only keep charging forward. The farmer built a fence… will it hold? The fungus takes <b>several days</b> to work, so spray it <b>early</b>, on the <b>path in front of</b> the army.'],
    radar: ['草叢好高，<b>看不見</b>蝗蟲！點一下畫面，無人機飛過去就能<b>偵查</b>。🛰️ 衛星看得到哪裡長了綠草，🤖 AI 會預測<b>哪裡快孵化</b>——先飛過去噴好真菌等牠們！', 'The grass is so tall that you <b>cannot see</b> the locusts! Tap the screen and the drone flies over to <b>scout</b>. 🛰️ Satellites can see where plants are growing, and 🤖 AI forecasts <b>where eggs will hatch soon</b>. Fly there first and spray the fungus before they hatch!'],
    africa: ['2019 年底，颶風帶來大雨，沙漠蝗大量繁殖，一群群從葉門飛過亞丁灣，到索馬利亞、衣索比亞和肯亞。用上所有工具：偵查、預測、誘捕瓶和真菌，守住肯亞的農田！', 'In late 2019 cyclones brought heavy rain, desert locusts multiplied, and swarm after swarm flew from Yemen across the Gulf of Aden to Somalia, Ethiopia and Kenya. Use every tool you have, scouting, forecasts, lure bottles and fungus, to protect Kenya’s farms!'],
  };
  const FAIL = {
    eaten: ['<b>農田被吃光了！</b>🌽😱 蝗蟲大軍衝進田裡大吃特吃，一隻蝗蟲一天就吃掉跟自己差不多重的食物！', '<b>The crops are all eaten!</b>🌽😱 The locust army charged into the field and feasted. One locust eats about its own weight in food every day!'],
    swarm: ['<b>牠們長出翅膀，飛成蝗群了！</b>還有 {n} 隻黑黃色的群居蝗蟲沒被阻止，一起飛去吃別的地方的農作物。', '<b>They grew wings and flew off as a swarm!</b> {n} black-and-yellow gregarious locusts were not stopped, and they fly away together to eat crops somewhere else.'],
  };
  const FIX = {
    eaten: ['改進：真菌要好幾天才發作，所以要在大軍<b>離農田還很遠</b>時，就噴在牠們<b>前面的路上</b>。牠們停不下來，一定會走過去！', 'Fix: the fungus takes several days to work, so spray the <b>path in front of</b> the army while it is <b>still far from the farm</b>. They cannot stop, so they will walk right through it!'],
    swarm: ['改進：盯著<b>正在變色、擠成一團</b>的蝗蟲噴；自己待著的綠色蝗蟲不用管。', 'Fix: watch for locusts that are <b>changing colour and huddling together</b> and spray them. Green locusts on their own can be left alone.'],
  };
  const FIX_LV = {
    smell: ['把 🧪 誘捕瓶放在草地中間，等蝗蟲聚過來，<b>馬上</b>噴真菌。', 'Drop a 🧪 lure in the middle of a patch, wait for the locusts to gather, then spray <b>right away</b>.'],
    radar: ['跟著 🤖 AI 的橘色圈圈，在<b>孵化之前</b>就先噴好；點一點草叢偵查。', 'Follow the 🤖 AI’s orange circles and spray <b>before the eggs hatch</b>. Tap around the grass to scout.'],
    africa: ['每一群從海上飛來的蝗群都會<b>降落產卵</b>，看橘色圈圈，孵化前先噴好。', 'Every swarm that flies in from the sea <b>lands and lays eggs</b>. Watch the orange circles and spray before they hatch.'],
  };
  const CLEAR = {
    crowd: ['<b>守住了！</b>擠在一起時，蝗蟲的後腿一直被碰到，神經裡的<b>血清素</b>升高，牠就從怕生的散居型變成愛熱鬧的群居型。你在牠們聚成大軍前就阻止了！', '<b>You held them off!</b> When locusts are crowded, their back legs keep getting touched, <b>serotonin</b> rises in their nerves, and they switch from shy solitary locusts to sociable gregarious ones. You stopped them before they formed an army!'],
    smell: ['<b>香水大戰贏了！</b>2020 年，中國的科學家發現群居的飛蝗會放出 <b>4VA</b>，連散居的也會被吸過去，還可以用它做誘捕器。', '<b>You won the perfume war!</b> In 2020, scientists in China found that gregarious migratory locusts give off <b>4VA</b>, which attracts even solitary ones, and that it can be used in traps.'],
    march: ['<b>大軍被擋下了！</b>科學家發現，大軍裡的蝗蟲<b>怕被後面的同伴咬</b>，所以一直往前走、停不下來。正因為停不下來，牠們一定會走過你噴好真菌的路！', '<b>You stopped the army!</b> Scientists found that locusts in a marching band <b>fear being bitten by the ones behind</b>, so they keep walking and cannot stop. Because they cannot stop, they are sure to walk across the fungus you sprayed on their path!'],
    radar: ['<b>偵查成功！</b>現在的人用衛星看哪裡下雨、長草，用電腦預測蝗蟲會在哪裡出現，再派人和無人機去檢查、噴灑。', '<b>Scouting success!</b> Today people use satellites to see where rain has fallen and plants are growing, use computers to forecast where locusts will appear, and send teams and drones to check and spray.'],
    africa: ['<b>你守住東非的農田了！</b>2019–2020 年，颶風讓沙漠下大雨，沙漠蝗大量繁殖，飛到衣索比亞、索馬利亞和肯亞；肯亞大約是 70 年來最嚴重。各國和聯合國糧農組織（FAO）一起偵查、預測、噴灑，2021 年肯亞已經沒有沙漠蝗了。', '<b>You protected East Africa’s farms!</b> In 2019–2020, cyclones brought heavy rain to the desert, desert locusts multiplied and swarms reached Ethiopia, Somalia and Kenya, where it was the worst in about 70 years. Countries and the UN’s Food and Agriculture Organization (FAO) scouted, forecast and sprayed together, and by 2021 Kenya was free of desert locusts.'],
  };
  const REC = {
    touch: { ico: '🦵', name: ['摸後腿的實驗', 'The hind-leg test'], text: ['科學家用小刷子一直碰散居沙漠蝗的身體，發現只有碰<b>後腿大腿的外側</b>，牠才會變成群居行為；碰其他十個地方都沒用。', 'Scientists kept brushing different parts of solitary desert locusts and found that only touching the <b>outer face of a hind thigh</b> made them behave gregariously. Touching ten other places did nothing.'], how: ['在變身實驗室讓蝗蟲變身', 'Change a locust in the lab'], date: ['2001', '2001'] },
    sero: { ico: '🧠', name: ['血清素開關', 'The serotonin switch'], text: ['科學家發現，擠在一起的沙漠蝗，神經裡的<b>血清素</b>大約多了三倍；用藥把血清素擋住，摸後腿也不會變身。', 'Scientists found that crowded desert locusts had about three times as much <b>serotonin</b> in their nerves, and when they blocked serotonin with a drug, stroking the hind legs no longer changed them.'], how: ['阻斷血清素再摸摸看', 'Block serotonin and try again'], date: ['2009', '2009'] },
    va: { ico: '💜', name: ['聚會香水 4VA', 'Party perfume 4VA'], text: ['科學家發現，群居的<b>飛蝗</b>會放出 4VA 吸引同伴；用基因剪刀剪掉聞 4VA 的受器 <b>Or35</b>，牠就不會被吸過去。', 'Scientists found that gregarious <b>migratory locusts</b> give off 4VA, which attracts others. When they used gene editing to remove <b>Or35</b>, the receptor that smells 4VA, the locusts were no longer drawn in.'], how: ['過第 2 關，或做完「聞聞看」', 'Clear level 2 or finish the smell test'], date: ['2020', '2020'] },
    bite: { ico: '🦷', name: ['怕被咬的大軍', 'The army that fears bites'], text: ['科學家觀察沙漠蝗若蟲的大軍，發現牠們會咬前面同伴的屁股（同類相食）；後面有同伴靠近，就趕快往前走，整群就一直往前衝。', 'Scientists watching marching bands of young desert locusts found that they bite the rear ends of those in front (cannibalism). When one comes up from behind, the one in front hurries on, so the whole band keeps charging forward.'], how: ['過第 3 關', 'Clear level 3'], date: ['2008', '2008'] },
    eat: { ico: '🌽', name: ['大胃王', 'Big eaters'], text: ['一隻沙漠蝗成蟲一天大約吃掉跟自己一樣重的食物（約 2 公克）。1 平方公里、大約 4000 萬隻的蝗群，一天吃的跟大約 3 萬 5 千人一樣多！', 'An adult desert locust eats about its own weight in food a day (about 2 grams). A swarm of about 40 million locusts covering 1 km² eats as much in a day as about 35,000 people!'], how: ['失敗一次也能拿到', 'Fail once to get it'], date: ['FAO', 'FAO'] },
    africa: { ico: '🌍', name: ['東非蝗災', 'East Africa upsurge'], text: ['2018 年兩個颶風讓阿拉伯半島的沙漠下大雨，沙漠蝗大量繁殖，2019 年飛到東非，12 月颶風帕萬又讓索馬利亞下雨。肯亞大約 70 年來最嚴重；各國用平板回報、衛星和無人機偵查、電腦預測，在索馬利亞大量用真菌生物農藥，2021 年肯亞已經沒有沙漠蝗了。', 'In 2018 two cyclones brought heavy rain to the deserts of Arabia and desert locusts multiplied. In 2019 they reached East Africa, and in December Cyclone Pawan brought rain to Somalia. Kenya had its worst outbreak in about 70 years. Countries reported sightings on tablets, scouted with satellites and drones, forecast with computers and used fungal biopesticide widely in Somalia, and by 2021 Kenya was free of desert locusts.'], how: ['過第 5 關', 'Clear level 5'], date: ['2019–20', '2019–20'] },
  };
  // 變身實驗室：摸到的地方
  const REGION_NAME = {
    hind: ['後腿大腿', 'hind thigh'], antenna: ['觸角', 'antenna'], head: ['頭', 'head'], eye: ['眼睛', 'eye'], mouth: ['嘴巴', 'mouth'], front: ['前腳', 'front leg'],
    mid: ['中腳', 'middle leg'], back: ['背', 'back'], belly: ['肚子', 'belly'], wing: ['翅膀', 'wing'], tail: ['尾巴', 'tail end'],
  };
  const TRAIT_TEXT = {
    green: { ico: '🌿', q: ['身體綠綠的或褐色，躲在草裡不容易被看到', 'A green or brown body that hides well in the grass'], why: ['散居型靠保護色躲起來，不讓鳥和蜥蜴發現。', 'Solitary locusts rely on camouflage so birds and lizards do not spot them.'] },
    stripes: { ico: '🐝', q: ['身體黑色加黃色，好顯眼', 'A black-and-yellow body that really stands out'], why: ['群居型的若蟲是黑黃色的。擠在一起的時候，躲起來也沒用了。', 'Gregarious young locusts are black and yellow. In a big crowd, hiding does not work anyway.'] },
    avoid: { ico: '🙈', q: ['看到同伴就閃開', 'Moves away when it sees another locust'], why: ['散居型很怕生，喜歡自己待著。', 'Solitary locusts are shy and like to be alone.'] },
    crowd: { ico: '🤝', q: ['喜歡跟同伴擠在一起、一起走', 'Loves to crowd together and march along with others'], why: ['群居型會被同伴吸引，越聚越多。', 'Gregarious locusts are drawn to each other, so the crowd keeps growing.'] },
    toxic: { ico: '☠️', q: ['敢吃有毒的植物，鮮豔的顏色在說「別吃我」', 'Eats poisonous plants, and its bright colours say “do not eat me”'], why: ['科學家發現，蜥蜴吃過吃了毒草的群居型若蟲以後，就學會不吃黑黃色的蝗蟲（警戒色）。', 'Scientists found that after lizards ate gregarious young locusts that had fed on a toxic plant, they learned to avoid the black-and-yellow ones (warning colours).'] },
    night: { ico: '🌙', q: ['晚上才飛，自己安安靜靜的', 'Flies at night, quietly on its own'], why: ['散居的成蟲多半晚上飛；群居的蝗群白天一大群一起飛。', 'Solitary adults mostly fly at night; gregarious swarms fly together by day.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-locust-records', []).filter((k) => REC[k]);
  let best = load('kidsci-locust-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-locust-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const gm = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, tries: 1, ptr: { down: false, t0: 0, tx: null, ty: null }, keys: { l: 0, r: 0, u: 0, d: 0, spray: false }, sprayBtn: false, lureReq: false, endT: 0, stars: 0, newBest: false, showRec: null, fresh: null, acc: 0, msg: null, seen: new Map(), first: {}, result: null, gone: 0, sndT: {} };
  const lb = { stage: 'touch', lab: M.labStart(), ptr: null, twitch: 0, region: '', otherNote: 0, demoT: 0, q: 0, wrong: null, placed: [], why: null, smell: null, runs: { normal: null, knock: null } };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); gm.fresh = id; save('kidsci-locust-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, hiss: null };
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
    const a = ac(); if (!a || !audio.noise) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.14) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  function chomp() { burst('bandpass', 1400, 500, 0.09, 0.35, 0, 2); burst('bandpass', 1100, 400, 0.09, 0.3, 0.1, 2); }
  function boing() { tone('triangle', 300, 620, 0.18, 0.09); }
  function drum() { for (let k = 0; k < 4; k++) { tone('sine', 110, 50, 0.22, 0.35, k * 0.16); burst('lowpass', 400, 80, 0.15, 0.25, k * 0.16); } }
  function buzz(dur = 1.2, gain = 0.12) { const a = ac(); if (!a) return; const o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), g = a.createGain(), t = a.currentTime; o.type = 'sawtooth'; o.frequency.value = 180; l.frequency.value = 28; lg.gain.value = 30; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(audio.out); o.start(t); l.start(t); o.stop(t + dur + 0.05); l.stop(t + dur + 0.05); }
  function vib(p) { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } }
  /** 噴灑的「嘶——」：level 0 就關掉。 */
  function setHiss(on) {
    const a = on ? ac() : audio.ctx; if (!a || !audio.noise) return;
    if (!audio.hiss) {
      if (!on) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.6; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start(); audio.hiss = { g };
    }
    audio.hiss.g.gain.setTargetAtTime(on ? 0.12 : 0.0001, a.currentTime, 0.05);
  }
  function snd(key, gap, fn) { const now = performance.now() / 1000; if ((gm.sndT[key] || 0) + gap > now) return; gm.sndT[key] = now; fn(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setHiss(false); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false, hudH = 44;
  let cam = { s: 1, ox: 0, oy: 0 };
  const VIEW = { x0: -500, x1: 500, y0: -320, y1: 320 };   // 變身實驗室用的虛擬畫面
  let fogCv = null, fogCtx = null;
  const labView = () => (cw >= 600 ? VIEW : lb.stage === 'touch' ? { x0: -445, x1: 375, y0: -330, y1: 200 } : lb.stage === 'smell' ? { x0: -410, x1: 410, y0: -275, y1: 275 } : { x0: -500, x1: 500, y0: -300, y1: 230 });
  function fit() {
    if (tab === 'field') {
      hudH = cw < 560 ? 68 : 46;
      const avail = ch - hudH - 4, s = Math.min(cw / M.W, avail / M.H);
      cam = { s, ox: (cw - M.W * s) / 2, oy: hudH + 2 + (avail - M.H * s) / 2 };
      return;
    }
    const V = labView(), w = V.x1 - V.x0, h = V.y1 - V.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (V.x0 + w / 2) * s, oy: ch / 2 - (V.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(20,14,6,.8)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const px = clamp(sx(x), lo, Math.max(lo, hi)), py = tab === 'field' ? clamp(sy(y), hudH + size * 0.7 + 2, ch - size * 0.7) : sy(y);
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, py);
    ctx.fillStyle = color; ctx.fillText(text, px, py);
    world();
  }
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), hudH + 30, ch - 40) + Math.min(live.length, 3) * 30}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'mist') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 1.5; }
      else if (p.kind === 'confetti') { p.vy += 14 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'fuzz') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
      else if (p.kind === 'drop') p.vy += 40 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'mist') { ctx.fillStyle = `rgba(225,255,215,${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'fuzz') { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'flash') { ctx.strokeStyle = p.col; ctx.globalAlpha = a; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.6 - a), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      else if (p.kind === 'drop') { ctx.strokeStyle = `rgba(160,210,255,${a})`; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 0.3, p.y - 1.2); ctx.stroke(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(8, 26) * k; puff(x + rnd(-2, 2) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.35, 0.7) * k, rnd(1.5, 2.6), cols[i % cols.length]); }
  }

  // ---------- 畫一隻蝗蟲（從上面看） ----------
  const GREEN = [109, 187, 74], YEL = [242, 190, 48];
  const rgb = (c, k = 1) => `rgb(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)})`;
  const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  function bug(x, y, a, g, { ph = 0, sick = 0, size = 1.35, alpha = 1, wings = 0, ring = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(size, size); ctx.globalAlpha = alpha;
    const body = mixc(mixc(GREEN, YEL, g), [200, 200, 190], sick * 0.6), dark = rgb(body, 0.62);
    const k = Math.sin(ph) * 0.18;
    ctx.strokeStyle = g > 0.5 ? '#2a2318' : '#3b6b2a'; ctx.lineWidth = 0.13; ctx.lineCap = 'round';
    // 後腿（大大的 V）
    for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0.05, sgn * 0.25); ctx.lineTo(-0.55, sgn * (0.78 + k * sgn)); ctx.lineTo(-1.25, sgn * (0.45 + k * sgn)); ctx.stroke(); }
    ctx.lineWidth = 0.08;
    for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0.35, sgn * 0.28); ctx.lineTo(0.62 - k * sgn * 0.3, sgn * 0.62); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0.15, sgn * 0.28); ctx.lineTo(0.0 + k * sgn * 0.3, sgn * 0.66); ctx.stroke(); }
    if (wings > 0) { ctx.fillStyle = `rgba(255,240,200,${0.55 * wings})`; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-0.35, sgn * (0.55 + 0.25 * Math.sin(ph * 3)), 0.95 * wings, 0.35, sgn * 0.25, 0, 7); ctx.fill(); } }
    // 肚子
    ctx.fillStyle = rgb(body); ctx.beginPath(); ctx.ellipse(-0.6, 0, 0.88, 0.33, 0, 0, 7); ctx.fill();
    if (g > 0.15) { ctx.fillStyle = `rgba(25,20,14,${clamp((g - 0.15) * 1.4, 0, 0.92)})`; for (const bx of [-1.15, -0.8, -0.45]) { ctx.beginPath(); ctx.ellipse(bx, 0, 0.1, 0.3, 0, 0, 7); ctx.fill(); } }
    // 胸（背上的鞍）
    ctx.fillStyle = rgb(body); ctx.beginPath(); ctx.ellipse(0.25, 0, 0.42, 0.38, 0, 0, 7); ctx.fill();
    if (g > 0.15) { ctx.fillStyle = `rgba(25,20,14,${clamp((g - 0.15) * 1.4, 0, 0.92)})`; ctx.beginPath(); ctx.ellipse(0.22, 0, 0.3, 0.16, 0, 0, 7); ctx.fill(); }
    // 頭
    ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(0.78, 0, 0.28, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1a1a'; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.arc(0.86, sgn * 0.17, 0.08, 0, 7); ctx.fill(); }
    ctx.strokeStyle = dark; ctx.lineWidth = 0.06; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0.98, sgn * 0.1); ctx.quadraticCurveTo(1.35, sgn * 0.2, 1.5, sgn * (0.5 + k * 0.4)); ctx.stroke(); }
    if (sick > 0) { ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * sick})`; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-1.2 + i * 0.32, ((i * 37) % 5 - 2) * 0.12, 0.09 + 0.1 * sick, 0, 7); ctx.fill(); } }
    ctx.restore();
    if (ring > 0.05) { ctx.strokeStyle = `rgba(255,120,200,${0.35 + 0.5 * Math.min(1, ring)})`; ctx.lineWidth = 0.28; ctx.beginPath(); ctx.arc(x, y, 1.9 * size, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.min(1, ring)); ctx.stroke(); }
  }

  // ---------- 玩法一：守護農田 ----------
  const DT = 1 / 60;
  const lvNow = () => M.level(gm.lv);
  const DUNES = Array.from({ length: 26 }, (_, i) => ({ x: (i * 37.3) % 96 - 3, y: (i * 23.7) % 58, r: 3 + (i % 5) * 1.6 }));
  const ROCKS = Array.from({ length: 30 }, (_, i) => ({ x: (i * 53.1) % 90, y: (i * 31.9) % 57 + 1, r: 0.25 + (i % 3) * 0.18 }));
  function resetGame() {
    Object.assign(gm, { s: M.start(gm.lv), stage: 'ready', demo: false, auto: false, endT: 0, stars: 0, newBest: false, acc: 0, msg: null, result: null, lureReq: false, sprayBtn: false, gone: 0 });
    gm.ptr = { down: false, t0: 0, tx: null, ty: null }; gm.keys = { l: 0, r: 0, u: 0, d: 0, spray: false };
    gm.seen = new Map(); gm.first = {};
    parts.length = 0; setHiss(false); $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || gm.stage === 'play' || !M.LEVELS[i]) return;
    ac(); gm.lv = i; gm.tries = 1; gm.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(demo = false) {
    if (gm.stage === 'play') return;
    ac(); if (gm.stage !== 'ready') resetGame();
    gm.demo = !!demo; gm.stage = 'play'; gm.showRec = null; gm.fresh = null;
    tone('sine', 400, 900, 0.3, 0.08); buzz(0.6, 0.05); renderPanel(); scrollToGame();
  }
  function retry() { if (gm.stage === 'play') return; gm.tries++; resetGame(); startGame(); }
  function demo() { if (gm.stage === 'play') return; resetGame(); startGame(true); }
  function say(zh, en, sec = 3.2) { gm.msg = { html: T(zh, en), until: time + sec }; }
  function finish(res) {
    const s = gm.s; gm.endT = 0; setHiss(false); gm.result = res;
    gm.ptr.down = false; gm.sprayBtn = false; gm.keys.spray = false;
    if (res === 'win') {
      gm.stage = 'win'; gm.stars = M.stars(s);
      confetti(M.W / 2, 30, 1.4); ding(); setTimeout(ding, 240); setTimeout(() => pop(1560, 0.1), 480); vib([40, 40, 80]);
      floatText(T('守住農田了！', 'Farm saved!'), M.W / 2, 28, true);
      if (!gm.demo) {
        gm.newBest = gm.stars > (best[gm.lv] || 0);
        if (gm.newBest) { best[gm.lv] = gm.stars; save('kidsci-locust-stars', best); }
        const id = lvNow().id;
        if (id === 'smell') unlock('va');
        if (id === 'march') unlock('bite');
        if (id === 'africa') unlock('africa');
      }
    } else {
      gm.stage = 'fail'; shake = 0.5;
      tone('sawtooth', 300, 80, 0.7, 0.12); vib([80, 50, 120]);
      if (res === 'swarm') { buzz(2.2, 0.16); floatText(T('🪽 飛成蝗群了！', '🪽 Swarm takes off!'), M.W / 2, 25, true); }
      else { floatText(T('🌽 農田被吃光了！', '🌽 Crops eaten!'), M.W / 2, M.FARM_Y - 6, true); }
      if (!gm.demo) unlock('eat');
    }
    renderPanel();
  }
  function handleOut(s) {
    for (const e of s.out) {
      if (e.type === 'turn') {
        puff(e.x, e.y, 0, 0, 'flash', 2.2, 0.6, '#ffd34d');
        snd('turn', 0.25, boing);
        if (!gm.first.turn) { gm.first.turn = 1; floatText(T('變身了！', 'Changing!'), e.x, e.y - 4); say('看！有一隻<b>變身成黑黃色</b>了：牠擠在同伴中間，後腿一直被碰到，<b>血清素</b>升高（粉紅色的圈圈）。快噴真菌！', 'Look! One is <b>turning black and yellow</b>: squeezed among others, its back legs keep getting touched and its <b>serotonin</b> rises (the pink ring). Spray the fungus!'); }
      } else if (e.type === 'inf') {
        for (let k = 0; k < 5; k++) puff(e.x + rnd(-1, 1), e.y + rnd(-1, 1), rnd(-2, 2), rnd(-2, 2), 'fuzz', rnd(0.15, 0.3), 0.6);
        snd('inf', 0.12, () => pop(e.greg ? 980 : 620, 0.05));
        if (!e.greg && !gm.first.waste && !gm.demo && !gm.auto) { gm.first.waste = 1; say('那隻是<b>綠色、自己待著</b>的散居蝗蟲，牠不會造成蝗災，不用噴牠，省一點真菌！', 'That one was a <b>green, solitary</b> locust. It will not cause a plague, so save your fungus!', 3.5); }
      } else if (e.type === 'die') {
        for (let k = 0; k < 8; k++) puff(e.x, e.y, rnd(-3, 3), rnd(-3, 3), 'fuzz', rnd(0.15, 0.35), 0.9);
      } else if (e.type === 'bite') {
        puff(e.x, e.y, 0, 0, 'flash', 1.8, 0.45, '#ff5a4a');
        snd('bite', 0.18, chomp);
        snd('bitetxt', 0.7, () => floatText(T('咬！', 'Chomp!'), e.x, e.y - 3));
        if (!gm.first.bite) { gm.first.bite = 1; say('<b>咬！</b>大軍裡停下來的蝗蟲，會被<b>後面的同伴咬</b>。所以每一隻都拚命往前走，<b>停不下來</b>！', '<b>Chomp!</b> A locust that stops in the army gets <b>bitten by the one behind</b>. So every one of them keeps hurrying forward and <b>cannot stop</b>!', 4); }
      } else if (e.type === 'band') {
        shake = 0.4; drum(); vib([60, 40, 60]);
        floatText(T('🦗 蝗蟲大軍出發了！', '🦗 A locust army sets off!'), e.x, e.y, true);
        if (!gm.first.band) { gm.first.band = 1; say('黑黃色的聚成<b>大軍</b>了！牠們會<b>一直往農田走</b>、停不下來——噴在牠們<b>前面的路上</b>！', 'The black-and-yellow ones formed an <b>army</b>! It will <b>keep marching to the farm</b> without stopping, so spray the <b>path in front of it</b>!', 4); }
      } else if (e.type === 'fence') {
        shake = 0.6; burst('lowpass', 1200, 90, 0.6, 0.5); vib([90, 40, 90]);
        floatText(T('圍籬垮了！', 'The fence broke!'), M.W / 2, M.FENCE_Y - 3, true);
        say('<b>圍籬擋不住！</b>前面的停下來，後面的怕被咬、一直往前擠，就把圍籬擠垮了。', '<b>The fence could not hold!</b> When the front ones stopped, the ones behind kept pushing forward to avoid being bitten, and crushed the fence.', 4.5);
      } else if (e.type === 'rain') {
        burst('highpass', 3000, 1800, 1.4, 0.12);
        floatText(T('🌧️ 下雨了', '🌧️ Rain'), e.x, e.y - 6);
      } else if (e.type === 'land') {
        buzz(1, 0.1); floatText(T('🦗 蝗群降落產卵', '🦗 A swarm lands to lay eggs'), e.x, e.y - 6);
      } else if (e.type === 'hatch') {
        pop(700, 0.1); setTimeout(() => pop(820, 0.08), 90);
        floatText(T('🐣 孵化了！', '🐣 Hatched!'), e.x, e.y - 5);
      } else if (e.type === 'lure') {
        pop(500, 0.12); floatText(T('🧪 4VA 誘捕瓶', '🧪 4VA lure'), e.x, e.y - 4);
      } else if (e.type === 'refill') {
        ding(); floatText(T(`🍄 真菌補給 +${e.amount}`, `🍄 Fungus resupply +${e.amount}`), M.W / 2, 20, true);
      }
    }
  }
  function playerInput() {
    const s = gm.s, D = s.drone, k = gm.keys;
    let tx = gm.ptr.tx ?? D.x, ty = gm.ptr.ty ?? D.y;
    if (k.l || k.r || k.u || k.d) { tx = D.x + (k.r - k.l) * 6; ty = D.y + (k.d - k.u) * 6; gm.ptr.tx = null; gm.ptr.ty = null; }
    const spray = (gm.ptr.down && time - gm.ptr.t0 > 0.15) || gm.sprayBtn || k.spray;
    const inp = { tx, ty, spray, lure: gm.lureReq };
    gm.lureReq = false;
    return inp;
  }
  function stepField(dt) {
    stepParts(dt);
    const s = gm.s;
    if (gm.stage === 'play') {
      gm.acc += dt;
      let n = 0;
      while (gm.acc >= DT && gm.stage === 'play' && n < 6) {
        gm.acc -= DT; n++;
        const inp = gm.demo || gm.auto ? M.autopilot(s) : playerInput();
        M.step(s, inp, DT);
        handleOut(s);
        if (s.spraying && Math.random() < 0.7) puff(s.drone.x + rnd(-0.6, 0.6), s.drone.y + 0.6, rnd(-4, 4), rnd(2, 6), 'mist', rnd(0.4, 0.8), rnd(0.4, 0.8));
        if (s.res) { finish(s.res); break; }
      }
      if (gm.acc > 0.2) gm.acc = 0;
      setHiss(gm.stage === 'play' && s.spraying);
      if (s.eating) snd('munch', 0.35, () => { burst('bandpass', 900, 600, 0.12, 0.18, 0, 3); burst('bandpass', 700, 500, 0.1, 0.14, 0.15, 3); });
      if (lvNow().fog) for (const Lc of s.locs) if (!Lc.dead && Math.hypot(Lc.x - s.drone.x, Lc.y - s.drone.y) < SCAN_R) gm.seen.set(Lc.id, { x: Lc.x, y: Lc.y, t: time });
    } else if (gm.stage === 'fail' || gm.stage === 'win') gm.endT += dt;
    updateField();
  }

  // ---------- 畫守護農田 ----------
  function drawMap() {
    // 亞丁灣、印度洋（只是示意）
    ctx.fillStyle = '#3f7fb0';
    ctx.beginPath(); ctx.moveTo(52, -20); ctx.lineTo(120, -20); ctx.lineTo(120, 8); ctx.lineTo(88, 8); ctx.bezierCurveTo(80, 6, 72, 3, 64, 1); ctx.lineTo(52, -2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(88, 8); ctx.lineTo(120, 8); ctx.lineTo(120, 60); ctx.lineTo(86, 60); ctx.bezierCurveTo(88, 40, 89, 20, 88, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 0.25;
    for (let k = 0; k < 6; k++) { const y = 14 + k * 8; ctx.beginPath(); ctx.moveTo(89.5, y + Math.sin(time + k) * 0.4); ctx.lineTo(93, y + Math.sin(time + k) * 0.4); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(80,50,20,.35)'; ctx.setLineDash([1.2, 1]); ctx.lineWidth = 0.3;
    ctx.beginPath(); ctx.moveTo(52, 6); ctx.lineTo(48, 26); ctx.lineTo(58, 50); ctx.lineTo(60, 58); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48, 26); ctx.lineTo(28, 46); ctx.lineTo(10, 50); ctx.stroke();
    ctx.setLineDash([]);
    const fs = narrow ? 10 : 12.5;
    label(T('衣索比亞', 'Ethiopia'), 8, 30, { size: fs, color: '#fff1d0', align: 'left' });
    label(T('索馬利亞', 'Somalia'), 76, 52, { size: fs, color: '#fff1d0' });
    label(T('肯亞', 'Kenya'), 28, 56, { size: fs, color: '#fff1d0' });
    label(T('亞丁灣 ↗ 葉門', 'Gulf of Aden ↗ Yemen'), 74, 2.5, { size: fs - 1, color: '#e6f4ff', outline: 'rgba(10,40,70,.8)' });
    if (!narrow) label(T('印度洋', 'Indian Ocean'), 88, 30, { size: fs - 1, color: '#e6f4ff', outline: 'rgba(10,40,70,.8)', align: 'right' });
  }
  function drawFarm(crop) {
    const y0 = M.FARM_Y, lv = lvNow();
    ctx.fillStyle = '#6f4e2c'; ctx.fillRect(-60, y0, M.W + 120, 30);
    ctx.fillStyle = '#5d4024'; for (let r = 0; r < 6; r++) ctx.fillRect(-60, y0 + 1 + r * 2, M.W + 120, 0.5);
    // 作物：剩下的越少，被吃掉的越多（從右上開始缺）
    const cols = Math.ceil((M.W + 20) / 2.4), total = cols * 5, keep = Math.round(total * crop / 100);
    let idx = 0;
    for (let r = 0; r < 5; r++) for (let c = 0; c < cols; c++) {
      const id = (c * 7 + r * 13) % total;
      const x = -10 + c * 2.4 + (r % 2) * 1.2, y = y0 + 1.6 + r * 2.1;
      if (id >= keep) { ctx.fillStyle = 'rgba(90,60,30,.8)'; ctx.fillRect(x - 0.3, y + 0.3, 0.6, 0.25); idx++; continue; }
      const sway = Math.sin(time * 2 + c * 0.7) * 0.15;
      ctx.strokeStyle = '#3f9a3a'; ctx.lineWidth = 0.28; ctx.beginPath(); ctx.moveTo(x, y + 0.8); ctx.lineTo(x + sway, y - 0.6); ctx.stroke();
      ctx.fillStyle = '#64c25a'; ctx.beginPath(); ctx.ellipse(x - 0.35 + sway, y - 0.1, 0.45, 0.18, -0.6, 0, 7); ctx.ellipse(x + 0.35 + sway, y - 0.3, 0.45, 0.18, 0.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.ellipse(x + sway, y - 0.7, 0.2, 0.36, 0, 0, 7); ctx.fill();
    }
    void idx;
    const scared = gm.s.eating > 0 || gm.result === 'eaten';
    const fx = Math.max(3, -cam.ox / cam.s + 4);
    label(scared ? '😱' : gm.stage === 'win' ? '🥳' : '🧑‍🌾', fx, y0 + 6.5 + (scared ? Math.sin(time * 20) * 0.3 : 0), { size: narrow ? 20 : 26, outline: 'rgba(0,0,0,0)' });
    void lv;
  }
  function drawPatch(p) {
    ctx.fillStyle = 'rgba(120,170,60,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(150,200,80,.6)'; ctx.beginPath(); ctx.arc(p.x - p.r * 0.2, p.y - p.r * 0.15, p.r * 0.7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4f8a2e'; ctx.lineWidth = 0.22;
    const n = Math.round(p.r * 2.2);
    for (let k = 0; k < n; k++) { const a = k * 2.4, rr = p.r * (0.2 + ((k * 37) % 10) / 13); const x = p.x + Math.cos(a) * rr, y = p.y + Math.sin(a) * rr; ctx.beginPath(); ctx.moveTo(x - 0.3, y + 0.4); ctx.lineTo(x, y - 0.5); ctx.lineTo(x + 0.3, y + 0.4); ctx.stroke(); }
  }
  function drawDrone(D, spraying) {
    const x = D.x, y = D.y;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x + 1.1, y + 1.4, 1.8, 0.8, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a3242'; ctx.lineWidth = 0.35;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 1.2, y + dy * 1.2); ctx.stroke(); }
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.fillStyle = 'rgba(220,235,245,.55)'; ctx.beginPath(); ctx.ellipse(x + dx * 1.2, y + dy * 1.2, 0.9, 0.25 + 0.2 * Math.abs(Math.sin(time * 40 + dx)), time * 30 * dx, 0, 7); ctx.fill(); }
    ctx.fillStyle = spraying ? '#7be07a' : '#ff8a3d'; ctx.beginPath(); ctx.roundRect(x - 0.7, y - 0.55, 1.4, 1.1, 0.35); ctx.fill();
    ctx.fillStyle = `rgba(255,60,60,${0.5 + 0.5 * Math.sin(time * 7)})`; ctx.beginPath(); ctx.arc(x, y - 0.75, 0.2, 0, 7); ctx.fill();
  }
  function hudChip(x, y, w, h, ico, text, frac, col, warn = false) {
    screen();
    ctx.fillStyle = warn ? `rgba(90,20,16,${0.8 + 0.15 * Math.sin(time * 8)})` : 'rgba(12,20,30,.78)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.strokeStyle = warn ? '#ff7a62' : 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; ctx.stroke();
    const fs = h < 28 ? 11.5 : 12.5;
    ctx.font = `700 ${fs}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
    ctx.fillText(ico, x + 7, y + h / 2 + 0.5);
    const bx = x + 28, bw = w - 36;
    ctx.fillStyle = '#e8eef3'; ctx.font = `700 ${fs - 0.5}px ${FONT}`;
    let t = text; while (ctx.measureText(t).width > bw && t.length > 2) t = t.slice(0, -2) + '…';
    ctx.fillText(t, bx, y + h * 0.36);
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.roundRect(bx, y + h - 8, bw, 4, 2); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(bx, y + h - 8, Math.max(3, bw * clamp(frac, 0, 1)), 4, 2); ctx.fill();
    world();
  }
  function monthLabel(t, days) {
    const m = Math.min(6, Math.floor(t / days * 7));   // 2019/12 → 2020/6
    return m === 0 ? T('2019 年 12 月', 'Dec 2019') : T(`2020 年 ${m} 月`, `${['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][m]} 2020`);
  }
  function drawHud() {
    const s = gm.s, lv = lvNow(), g = M.gregCount(s), left = Math.max(0, Math.ceil(lv.days - s.t));
    const items = [
      ['🪽', lv.map ? `${monthLabel(s.t, lv.days)} · ${T(`${left} 天`, `${left} d`)}` : T(`長翅膀：還有 ${left} 天`, `Wings in ${left} days`), 1 - s.t / lv.days, '#94dfe1', false],
      ['🍄', T(`真菌 ${Math.round(s.tank)}`, `Fungus ${Math.round(s.tank)}`), s.tank / 100, '#9fe39a', s.tank < 15 && gm.stage === 'play'],
      ['🌽', T(`農田 ${Math.round(s.crop)}%`, `Crops ${Math.round(s.crop)}%`), s.crop / 100, '#ffd34d', s.eating > 0],
      ['🖤', T(`黑黃 ${g} / ${lv.swarmN}`, `Gregarious ${g} / ${lv.swarmN}`), g / lv.swarmN, g >= lv.swarmN ? '#ff5a4a' : '#ffb45c', g >= lv.swarmN && gm.stage === 'play'],
    ];
    if (cw < 560) {
      const w = (cw - 18) / 2, h = 28;
      items.forEach((it, k) => hudChip(6 + (k % 2) * (w + 6), 5 + Math.floor(k / 2) * (h + 4), w, h, ...it));
    } else {
      const w = Math.min(210, (cw - 12 - 18) / 4), h = 34, x0 = (cw - (w * 4 + 18)) / 2;
      items.forEach((it, k) => hudChip(x0 + k * (w + 6), 6, w, h, ...it));
    }
  }
  function drawField() {
    const s = gm.s, lv = lvNow();
    // 沙漠底色（整個畫布）
    screen();
    const g0 = ctx.createLinearGradient(0, 0, 0, ch);
    g0.addColorStop(0, lv.map ? '#d9b27a' : '#e5c48c'); g0.addColorStop(1, lv.map ? '#c89c62' : '#d6ad70');
    ctx.fillStyle = g0; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = 'rgba(255,240,205,.28)'; for (const d of DUNES) { ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 1.8, d.r * 0.5, 0.1, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(120,85,45,.35)'; for (const r of ROCKS) { ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.fill(); }
    if (lv.map) drawMap();
    drawFarm(s.crop);
    for (const p of s.patches) drawPatch(p);
    // 真菌孢子
    for (const p of s.spores) {
      const a = p.life / M.SPORE_LIFE;
      ctx.fillStyle = `rgba(215,245,200,${0.16 * a + 0.05})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let k = 0; k < s.spores.length; k += 2) { const p = s.spores[k]; for (let j = 0; j < 3; j++) { const an = k * 1.3 + j * 2.1, rr = p.r * (0.3 + 0.2 * j); ctx.beginPath(); ctx.arc(p.x + Math.cos(an) * rr, p.y + Math.sin(an) * rr, 0.16, 0, 7); ctx.fill(); } }
    // 誘捕瓶
    for (const u of s.lures) {
      const k = (time * 0.8) % 1;
      ctx.strokeStyle = `rgba(190,120,255,${0.6 * (1 - k)})`; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.arc(u.x, u.y, 3 + k * (M.LURE_R - 3), 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(190,120,255,.18)'; ctx.beginPath(); ctx.arc(u.x, u.y, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#b57bff'; ctx.beginPath(); ctx.roundRect(u.x - 0.8, u.y - 1.4, 1.6, 2.2, 0.4); ctx.fill(); ctx.fillStyle = '#e9dcff'; ctx.fillRect(u.x - 0.4, u.y - 2, 0.8, 0.7);
    }
    // 圍籬
    if (s.fence) {
      const hp = s.fence.hp / M.FENCE_HP, y = M.FENCE_Y + 0.4;
      ctx.strokeStyle = '#7a5530'; ctx.lineWidth = 0.35;
      for (let x = 2; x < M.W - 1; x += 3) {
        const broken = hp <= 0 && ((x * 7) % 5) < 3;
        const lean = broken ? 0.9 : (1 - hp) * Math.sin(x) * 0.25;
        ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.beginPath(); ctx.moveTo(0, 0.8); ctx.lineTo(0, -1.6); ctx.stroke(); ctx.restore();
      }
      if (hp > 0) { ctx.strokeStyle = `rgba(150,110,60,${0.6 + 0.4 * hp})`; ctx.lineWidth = 0.22; for (const dy of [-1.1, -0.3]) { ctx.beginPath(); ctx.moveTo(2, y + dy); ctx.lineTo(M.W - 2, y + dy); ctx.stroke(); } }
      if (hp > 0 && hp < 1) label(T(`圍籬 ${Math.round(hp * 100)}%`, `Fence ${Math.round(hp * 100)}%`), 8, M.FENCE_Y - 2.6, { size: narrow ? 10 : 11.5, color: hp < 0.4 ? '#ffb0a0' : '#fff3d6', align: 'left' });
    }
    // 4VA 紫色的煙
    if (lv.pher) for (const Lc of s.locs) if (!Lc.dead && Lc.g >= M.G_GREG && !Lc.band && (!lv.fog || visible(Lc))) { ctx.fillStyle = 'rgba(180,110,255,.07)'; ctx.beginPath(); ctx.arc(Lc.x, Lc.y, 5 + Math.sin(time * 3 + Lc.ph) * 0.6, 0, 7); ctx.fill(); }
    // 死掉的
    for (const Lc of s.locs) if (Lc.dead && Lc.deadT < 4) {
      const a = 1 - Lc.deadT / 4;
      if (Lc.how === 'fungus') { ctx.globalAlpha = a; bug(Lc.x, Lc.y, Lc.a, 0, { sick: 1, size: 1.3, alpha: a }); ctx.globalAlpha = 1; }
      else { ctx.fillStyle = `rgba(120,40,30,${0.5 * a})`; ctx.beginPath(); ctx.arc(Lc.x, Lc.y, 0.6, 0, 7); ctx.fill(); }
    }
    // 活的（飛走的特別處理）
    const flying = gm.stage === 'fail' && gm.result === 'swarm';
    for (const Lc of s.locs) {
      if (Lc.dead) continue;
      if (lv.fog && !Lc.band && !visible(Lc)) continue;
      const sick = Lc.inf >= 0 ? clamp(1 - Lc.inf / M.INCUBATE, 0.15, 1) : 0;
      let x = Lc.x, y = Lc.y, a = Lc.a, wings = 0;
      if (flying && Lc.g >= M.G_GREG && Lc.inf < 0) { const k = gm.endT; y -= k * k * 6; x += Math.sin(Lc.ph + k * 4) * k; a = -Math.PI / 2; wings = Math.min(1, k * 2); }
      bug(x, y, a, Lc.g, { ph: Lc.ph, sick, wings, ring: Lc.g < M.G_GREG && Lc.s > 0.3 ? Lc.s / M.S_TH : 0 });
    }
    // 草叢（看不見）
    if (lv.fog) drawFog();
    // AI 預測、雨、飛來的蝗群
    for (const e of s.events) {
      if (!(e.type === 'rain' || e.type === 'swarm') || e.done) continue;
      const tl = e.t - s.t;
      if (tl <= M.FORECAST) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 5);
        ctx.strokeStyle = `rgba(255,140,50,${0.55 + 0.4 * pulse})`; ctx.lineWidth = 0.4; ctx.setLineDash(e.landed ? [] : [1.2, 0.9]);
        ctx.beginPath(); ctx.arc(e.x, e.y, 7, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        const left = Math.ceil((e.landed ? e.hatchAt : e.t + M.HATCH) - s.t);
        label(e.landed ? T(`🥚 ${left} 天後孵化`, `🥚 hatch in ${left} d`) : T(`🤖 AI：${left} 天後孵化`, `🤖 AI: hatch in ${left} d`), e.x, e.y - 8.6, { size: narrow ? 10.5 : 12, color: '#ffe1b8' });
      }
      if (e.type === 'rain' && tl < 1.2 && tl > -1.5) {
        const k = clamp(1 - Math.abs(tl) / 1.5, 0, 1);
        label('🌧️', e.x, e.y - 3, { size: narrow ? 24 : 34, outline: 'rgba(0,0,0,0)' });
        if (Math.random() < 0.6 * k) puff(e.x + rnd(-6, 6), e.y - 4 + rnd(-2, 2), 0, 10, 'drop', 0.2, 0.4);
      }
      if (e.type === 'swarm' && tl > 0 && tl <= M.FLY) {
        const k = ease(1 - tl / M.FLY), cx = mix(e.from[0], e.x, k), cy = mix(e.from[1], e.y, k);
        ctx.fillStyle = 'rgba(60,40,20,.7)';
        for (let j = 0; j < 46; j++) { const an = j * 2.39 + time * 2, rr = 1 + (j % 9) * 0.7; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * rr * 1.4, cy + Math.sin(an * 1.3) * rr * 0.8, 0.32, 0, 7); ctx.fill(); }
        label(lv.map ? T('🦗 從葉門飛來的蝗群', '🦗 A swarm from Yemen') : T('🦗 蝗群', '🦗 Swarm'), cx, cy - 6, { size: narrow ? 10.5 : 12, color: '#fff3d6' });
      }
    }
    drawParts();
    if (gm.stage !== 'fail' || gm.result !== 'swarm') drawDrone(s.drone, s.spraying);
    if (lv.fog && gm.stage === 'play') { ctx.strokeStyle = 'rgba(148,223,225,.55)'; ctx.lineWidth = 0.3; ctx.setLineDash([1, 1]); ctx.beginPath(); ctx.arc(s.drone.x, s.drone.y, SCAN_R, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    if (s.tank <= 0 && gm.stage === 'play') label(T('真菌用完了', 'Out of fungus'), s.drone.x, s.drone.y - 3.2, { size: 11.5, color: '#ffb0a0' });
    // 文字
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${gm.lv + 1} 關：`, `Level ${gm.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}${gm.demo ? T(' · 👀 隊長示範', ' · 👀 Captain demo') : ''}`, M.W / 2, M.H - 0.9, { size: narrow ? 10.5 : 12, color: '#fff3d6' });
    if (gm.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      label(T('👆 按住畫面：噴真菌', '👆 Hold the screen to spray'), M.W / 2, 34, { size: narrow ? 15 : 19, color: `rgba(255,248,225,${0.6 + 0.4 * k})` });
      label(T('專噴「正在變色、擠在一起」的', 'Aim at locusts changing colour in a crowd'), M.W / 2, 39, { size: narrow ? 11.5 : 13.5, color: '#fff3d6' });
    }
    drawHud();
  }
  function visible(Lc) { const D = gm.s.drone; return Math.hypot(Lc.x - D.x, Lc.y - D.y) < SCAN_R; }
  function drawFog() {
    const w = canvas.width, h = canvas.height;
    if (!fogCv) { fogCv = document.createElement('canvas'); fogCtx = fogCv.getContext('2d'); }
    if (fogCv.width !== w || fogCv.height !== h) { fogCv.width = w; fogCv.height = h; }
    const f = fogCtx, D = gm.s.drone;
    f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over';
    f.clearRect(0, 0, w, h);
    const top = sy(0) * dpr, bot = sy(M.FARM_Y) * dpr;
    f.fillStyle = 'rgba(70,98,46,.93)'; f.fillRect(0, top, w, bot - top);
    f.strokeStyle = 'rgba(120,160,70,.7)'; f.lineWidth = 1.5 * dpr;
    for (let k = 0; k < 160; k++) { const x = ((k * 97.3) % 1) * w + ((k * 53) % w), y = top + ((k * 61.7) % (bot - top)); const sw = Math.sin(time * 1.5 + k) * 3 * dpr; f.beginPath(); f.moveTo(x % w, y + 8 * dpr); f.lineTo((x % w) + sw, y - 6 * dpr); f.stroke(); }
    f.globalCompositeOperation = 'destination-out';
    const r = SCAN_R * cam.s * dpr, gx = sx(D.x) * dpr, gy = sy(D.y) * dpr;
    const gr = f.createRadialGradient(gx, gy, r * 0.6, gx, gy, r);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    f.fillStyle = gr; f.beginPath(); f.arc(gx, gy, r, 0, 7); f.fill();
    screen(); ctx.drawImage(fogCv, 0, 0, w, h, 0, 0, cw, ch); world();
    // 衛星看得到綠草；剛剛看過的蝗蟲留下問號
    for (const p of gm.s.patches) { ctx.strokeStyle = 'rgba(170,240,110,.85)'; ctx.lineWidth = 0.3; ctx.setLineDash([0.8, 0.8]); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    if (gm.s.patches.length && !narrow) label(T('🛰️ 衛星：綠草', '🛰️ Satellite: plants'), gm.s.patches[0].x, gm.s.patches[0].y + gm.s.patches[0].r + 1.6, { size: 11, color: '#dcffc0' });
    for (const [id, v] of gm.seen) {
      const age = time - v.t; if (age > 3) { gm.seen.delete(id); continue; }
      const Lc = gm.s.locs.find((q) => q.id === id); if (!Lc || Lc.dead || visible(Lc)) continue;
      ctx.fillStyle = `rgba(255,230,160,${0.7 * (1 - age / 3)})`; ctx.beginPath(); ctx.arc(v.x, v.y, 0.7, 0, 7); ctx.fill();
    }
  }

  // ---------- 玩法二：變身實驗室 ----------
  const BUG = { // 側面的大蝗蟲（虛擬畫面座標）
    hind: { x: -75, y: -5, rx: 150, ry: 40, rot: -0.33 },
    tibia: [[-205, -48], [-120, 112]],
    abdomen: { x: -175, y: 20, rx: 185, ry: 52 },
    thorax: { x: 65, y: -5, rx: 88, ry: 72 },
    head: { x: 178, y: -2, rx: 56, ry: 64 },
    eye: { x: 196, y: -24, r: 21 },
    mouth: { x: 210, y: 48, r: 18 },
    wing: { x: -120, y: -36, rx: 220, ry: 26, rot: -0.05 },
    antenna: [[205, -56], [270, -130], [330, -185]],
    front: [[150, 45], [170, 90], [190, 125]], mid: [[80, 50], [62, 95], [44, 125]],
  };
  const inEll = (px, py, e, pad = 0) => { const c = Math.cos(-(e.rot || 0)), s2 = Math.sin(-(e.rot || 0)), dx = px - e.x, dy = py - e.y, x = dx * c - dy * s2, y = dx * s2 + dy * c; return (x * x) / ((e.rx + pad) ** 2) + (y * y) / ((e.ry + pad) ** 2) <= 1; };
  const nearLine = (px, py, pts, d) => { for (let k = 1; k < pts.length; k++) { const [x1, y1] = pts[k - 1], [x2, y2] = pts[k], vx = x2 - x1, vy = y2 - y1, t = clamp(((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy), 0, 1); if (Math.hypot(px - x1 - vx * t, py - y1 - vy * t) < d) return true; } return false; };
  function regionAt(x, y) {
    const B = BUG;
    if (inEll(x, y, B.hind, 6)) return 'hind';
    if (nearLine(x, y, B.antenna, 22)) return 'antenna';
    if (Math.hypot(x - B.eye.x, y - B.eye.y) < B.eye.r + 8) return 'eye';
    if (Math.hypot(x - B.mouth.x, y - B.mouth.y) < B.mouth.r + 10) return 'mouth';
    if (inEll(x, y, B.head, 6)) return 'head';
    if (nearLine(x, y, B.front, 20)) return 'front';
    if (nearLine(x, y, B.mid, 20)) return 'mid';
    if (inEll(x, y, B.wing, 4)) return 'wing';
    if (inEll(x, y, B.thorax, 6)) return 'back';
    if (inEll(x, y, B.abdomen, 6)) return x < -300 ? 'tail' : 'belly';
    return '';
  }
  function bigBug(lab, ox, oy, k = 1, twitch = 0) {
    const g = lab.color, body = mixc(mixc([116, 190, 80], [236, 184, 50], g), [116, 190, 80], 0), dark = rgb(body, 0.6), black = `rgba(28,22,14,${0.9 * g})`;
    ctx.save(); ctx.translate(ox, oy + Math.sin(twitch * 30) * 4 * twitch); ctx.scale(k, k);
    const B = BUG;
    const ell = (e, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(e.x, e.y, e.rx, e.ry, e.rot || 0, 0, 7); ctx.fill(); };
    const line = (pts, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); ctx.stroke(); };
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(-20, 132, 300, 14, 0, 0, 7); ctx.fill();
    line(B.mid, 13, dark); line(B.front, 13, dark);
    ell(B.abdomen, rgb(body));
    if (g > 0.05) { ctx.fillStyle = black; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(-330 + i * 50, 24, 12, 44, 0, 0, 7); ctx.fill(); } }
    for (let i = 0; i < 7; i++) { ctx.strokeStyle = rgb(body, 0.75); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-340 + i * 48, -18); ctx.lineTo(-345 + i * 48, 62); ctx.stroke(); }
    ell(B.wing, `rgba(${Math.round(mix(160, 200, g))},${Math.round(mix(200, 170, g))},${Math.round(mix(120, 110, g))},.85)`);
    ctx.strokeStyle = 'rgba(60,70,40,.35)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(90 - i * 70, -40); ctx.lineTo(70 - i * 70, -20); ctx.stroke(); }
    ell(B.thorax, rgb(body));
    if (g > 0.05) { ctx.fillStyle = black; ctx.beginPath(); ctx.ellipse(60, -30, 70, 28, 0, 0, 7); ctx.fill(); }
    ell(B.head, rgb(body, 0.92));
    ctx.fillStyle = '#2a2a22'; ctx.beginPath(); ctx.arc(B.eye.x, B.eye.y, B.eye.r, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(B.eye.x + 6, B.eye.y - 6, 5, 0, 7); ctx.fill();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(B.mouth.x, B.mouth.y, B.mouth.r, 0, 7); ctx.fill();
    line(B.antenna, 6, dark);
    // 後腿：大腿（有人字紋）＋小腿
    line(B.tibia, 12, dark);
    ell(B.hind, rgb(body, 0.95));
    ctx.save(); ctx.translate(B.hind.x, B.hind.y); ctx.rotate(B.hind.rot); ctx.strokeStyle = g > 0.4 ? 'rgba(30,25,15,.8)' : rgb(body, 0.62); ctx.lineWidth = 4;
    for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 28 - 12, -24); ctx.lineTo(i * 28, 0); ctx.lineTo(i * 28 - 12, 24); ctx.stroke(); }
    ctx.restore();
    // 血清素：胸部的神經節發光
    if (lab.sero > 0.05) { const a = Math.min(1, lab.sero); const gr = ctx.createRadialGradient(60, 10, 4, 60, 10, 60 + 30 * a); gr.addColorStop(0, `rgba(255,120,210,${0.85 * a})`); gr.addColorStop(1, 'rgba(255,120,210,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(60, 10, 90, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function meter(x, y, w, frac, col, text, mark) {
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(x, y, w, 22, 11); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, Math.max(22, w * clamp(frac, 0, 1)), 22, 11); ctx.fill();
    if (mark !== undefined) { ctx.fillStyle = '#fff'; ctx.fillRect(x + w * mark - 1.5, y - 5, 3, 32); }
    label(text, x + w / 2, y + 40, { size: narrow ? 10.5 : 12.5 });
  }
  function drawLab() {
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#20344a'); g.addColorStop(1, '#2b3d32'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    if (lb.stage === 'touch') drawTouch(); else if (lb.stage === 'sort' || lb.stage === 'done') drawSort(); else drawSmell();
    drawParts();
  }
  function drawTouch() {
    const lab = lb.lab;
    ctx.fillStyle = '#3d5a3a'; ctx.fillRect(-520, 150, 1040, 200);
    bigBug(lab, 40, 10, 1, lb.twitch);
    // 後腿提示（還沒找到的時候，偶爾閃一下）
    if (!lab.flipped && !labDone.flip && lab.rubs < 200 && lab.other > 400) { ctx.strokeStyle = `rgba(255,211,77,${0.5 + 0.5 * Math.sin(time * 6)})`; ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.ellipse(BUG.hind.x + 40, BUG.hind.y + 10, BUG.hind.rx + 14, BUG.hind.ry + 14, BUG.hind.rot, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    const mx = labView().x0 + 25;
    meter(mx, -300, 300, lab.sero / 1.8, lb.lab.block ? '#8a8fa0' : '#ff78c8', T(`🧠 血清素 ${lab.sero >= 1 ? '（超過門檻）' : ''}`, `🧠 Serotonin${lab.sero >= 1 ? ' (over the line)' : ''}`), 1 / 1.8);
    meter(mx, -222, 300, lab.g, '#ffb45c', lab.block ? T('🔒 血清素被阻斷了', '🔒 Serotonin blocked') : T('🤝 想找朋友（群居行為）', '🤝 Wants company (gregarious)'));
    // 刷子
    if (lb.ptr || lb.demoT > 0) {
      const p = lb.ptr || demoBrush();
      label('🖌️', p.x + 22, p.y - 22, { size: narrow ? 22 : 34, outline: 'rgba(0,0,0,0)' });
    }
    // 說話泡泡
    const say2 = lab.g >= M.LAB_GREG ? T('👋 有朋友嗎？一起玩！', '👋 Anyone there? Let’s hang out!') : lb.twitch > 0.1 ? T('😶 不要碰我……', '😶 Don’t touch me…') : '';
    if (say2) label(say2, narrow ? 60 : 250, narrow ? -262 : -230, { size: narrow ? 13 : 18, color: '#fff3d6' });
    if (lab.molt > 0) label(T('🌀 蛻皮中……', '🌀 Moulting…'), 40, -170, { size: narrow ? 14 : 20, color: '#e6f2ff' });
    if (lb.region && lb.ptr) label(L(REGION_NAME[lb.region] || ['', '']), lb.ptr.x, lb.ptr.y + 46, { size: narrow ? 11 : 13, color: lb.region === 'hind' ? '#ffe18a' : '#dfe8f0' });
  }
  function demoBrush() { const t = lb.demoT * 5, k = Math.sin(t); const c = Math.cos(BUG.hind.rot), s2 = Math.sin(BUG.hind.rot), ax = k * 100; return { x: 40 + BUG.hind.x + ax * c, y: 10 + BUG.hind.y + ax * s2 }; }
  function drawSort() {
    const solLab = { color: 0, sero: 0 }, gregLab = { color: 1, sero: 0 };
    ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(-490, -300, 470, 600); ctx.fillRect(20, -300, 470, 600);
    label(T('🌿 散居型', '🌿 Solitary'), -255, -275, { size: narrow ? 14 : 19, color: '#c8f5b0' });
    label(T('🖤 群居型', '🖤 Gregarious'), 255, -275, { size: narrow ? 14 : 19, color: '#ffe08a' });
    bigBug(solLab, -230, -150, 0.5); bigBug(gregLab, 280, -150, 0.5);
    lb.placed.forEach((id, k) => { const t = M.TRAITS.find((q) => q.id === id), side = t.ans === 'sol' ? -255 : 255, n = lb.placed.slice(0, k).filter((q) => M.TRAITS.find((r) => r.id === q).ans === t.ans).length; label(TRAIT_TEXT[id].ico, side - 110 + n * 110, 0, { size: narrow ? 22 : 36, outline: 'rgba(0,0,0,0)' }); });
    if (lb.stage === 'sort' && lb.q < M.TRAITS.length) { const id = M.TRAITS[lb.q].id; label(TRAIT_TEXT[id].ico, 0, 150 + 8 * Math.sin(time * 3), { size: narrow ? 34 : 60, outline: 'rgba(0,0,0,0)' }); label('❔', 50, 110, { size: narrow ? 16 : 24 }); }
    if (lb.stage === 'done') label(T('🏅 蝗蟲變身博士', '🏅 Locust transformation expert'), 0, 170, { size: narrow ? 17 : 26, color: '#ffd34d' });
  }
  function drawSmell() {
    const A = M.ARENA, st = lb.smell;
    ctx.fillStyle = '#c9a76c'; ctx.beginPath(); ctx.roundRect(-400, -260, 800, 520, 30); ctx.fill();
    ctx.strokeStyle = 'rgba(80,50,20,.4)'; ctx.setLineDash([12, 10]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -250); ctx.lineTo(0, 120); ctx.stroke(); ctx.setLineDash([]);
    const k = (time * 0.7) % 1;
    ctx.strokeStyle = `rgba(170,100,255,${0.6 * (1 - k)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(A.va.x, A.va.y, 30 + 160 * k, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(170,100,255,.18)'; ctx.beginPath(); ctx.arc(A.va.x, A.va.y, 120, 0, 7); ctx.fill();
    ctx.fillStyle = '#b57bff'; ctx.beginPath(); ctx.roundRect(A.va.x - 22, A.va.y - 36, 44, 60, 10); ctx.fill();
    ctx.fillStyle = '#e8eef3'; ctx.beginPath(); ctx.roundRect(A.air.x - 22, A.air.y - 36, 44, 60, 10); ctx.fill();
    label(T('💜 4VA', '💜 4VA'), A.va.x, A.va.y + 50, { size: narrow ? 13 : 17, color: '#f0e4ff' });
    label(T('🌬️ 乾淨空氣', '🌬️ Clean air'), A.air.x, A.air.y + 50, { size: narrow ? 13 : 17 });
    label(T('出發點', 'Start'), 0, 235, { size: narrow ? 11 : 13, color: '#fff3d6' });
    if (st) {
      for (const b of st.bugs) { ctx.save(); const S = 14; ctx.translate(b.x, b.y); ctx.scale(S, S); bug(0, 0, b.a, 0, { ph: time * 8 + b.x, size: 1 }); ctx.restore(); }
      if (st.knock) label(T('✂️ 剪掉了 Or35', '✂️ Or35 knocked out'), 0, -230, { size: narrow ? 13 : 17, color: '#ffd0c4' });
      if (st.done) label(T(`8 隻裡有 ${M.smellCount(st)} 隻走到 4VA 那邊`, `${M.smellCount(st)} of 8 went to the 4VA side`), 0, 170, { size: narrow ? 14 : 19, color: '#fff3d6' });
    }
  }
  function labRubAt(x, y, dist) {
    const r = regionAt(x - 40, y - 10);
    lb.region = r;
    if (!r) return;
    const before = lb.lab;
    lb.lab = M.labRub(lb.lab, r, dist);
    if (r === 'hind') { if (Math.random() < 0.3) puff(x + rnd(-10, 10), y + rnd(-10, 10), rnd(-40, 40), rnd(-60, -20), 'fuzz', rnd(3, 6), 0.5); snd('rub', 0.12, () => burst('bandpass', 2400, 1800, 0.07, 0.05, 0, 3)); }
    else { lb.twitch = 0.35; if (time - lb.otherNote > 1.6 && lb.lab.other - before.other > 0) { lb.otherNote = time; snd('twitch', 0.5, () => tone('triangle', 520, 300, 0.12, 0.06)); } }
  }
  function stepLab(dt) {
    stepParts(dt);
    lb.twitch = Math.max(0, lb.twitch - dt);
    if (lb.stage === 'touch') {
      if (lb.demoT > 0) { lb.demoT -= dt; const p = demoBrush(); lb.lab = M.labRub(lb.lab, 'hind', 520 * dt); if (Math.random() < 0.3) puff(p.x, p.y, rnd(-40, 40), rnd(-60, -20), 'fuzz', rnd(3, 6), 0.5); }
      const was = lb.lab;
      lb.lab = M.labStep(lb.lab, dt);
      if (!was.flipped && lb.lab.flipped) { ding(); confetti(40, -60, 14); vib([40, 30, 60]); floatText(T('變身了！', 'Changed!'), 40, -120, true); if (!labDone.flip) { labDone.flip = true; save('kidsci-locust-lab', labDone); } unlock('touch'); renderPanel(); }
      if (was.blockedTry < 1.5 && lb.lab.blockedTry >= 1.5) { pop(400, 0.1); if (!labDone.block) { labDone.block = true; save('kidsci-locust-lab', labDone); } unlock('sero'); renderPanel(); }
      if (was.color < 1 && lb.lab.color >= 1) { ding(); confetti(40, -60, 14); floatText(T('黑黃色！', 'Black and yellow!'), 40, -120, true); if (!labDone.molt) { labDone.molt = true; save('kidsci-locust-lab', labDone); } renderPanel(); }
      if (was.molt > 0 && lb.lab.molt <= 0) renderPanel();
    } else if (lb.stage === 'smell' && lb.smell && !lb.smell.done) {
      M.smellStep(lb.smell, dt);
      if (lb.smell.done) {
        const n = M.smellCount(lb.smell), key = lb.smell.knock ? 'knock' : 'normal';
        lb.runs[key] = n; ding();
        if (lb.runs.normal !== null && lb.runs.knock !== null) { if (!labDone.smell) { labDone.smell = true; save('kidsci-locust-lab', labDone); } unlock('va'); }
        renderPanel();
      }
    }
    updateLab();
  }
  function labAct(kind) {
    ac();
    if (kind === 'block') { lb.lab = { ...lb.lab, block: !lb.lab.block }; pop(lb.lab.block ? 400 : 700, 0.1); }
    else if (kind === 'molt') { if (!lb.lab.flipped || lb.lab.g < M.LAB_GREG * 0.9) { say2('molt'); return; } lb.lab = M.labMolt(lb.lab); tone('sine', 300, 900, 1.2, 0.08); }
    else if (kind === 'new') { lb.lab = M.labStart(); lb.demoT = 0; pop(600, 0.1); }
    else if (kind === 'demo') { lb.demoT = 3.5; }
    renderPanel();
  }
  function say2() { lb.note = T('牠的行為還是<b>散居型</b>，蛻皮後還是綠色的。先讓牠變身！', 'It still <b>behaves solitarily</b>, so it stays green after moulting. Change its behaviour first!'); renderPanel(); }
  function pickTrait(pick) {
    if (lb.stage !== 'sort' || lb.q >= M.TRAITS.length) return;
    ac(); const t = M.TRAITS[lb.q];
    if (M.traitOk(t.id, pick)) { lb.placed.push(t.id); lb.why = t.id; lb.wrong = null; lb.q++; ding(); confetti(pick === 'sol' ? -255 : 255, 0, 10); if (lb.q >= M.TRAITS.length && !labDone.sort) { labDone.sort = true; save('kidsci-locust-lab', labDone); } }
    else { lb.wrong = pick; tone('square', 220, 160, 0.2, 0.06); vib(40); }
    renderPanel();
  }
  function runSmell(knock) { if (lb.smell && !lb.smell.done) return; ac(); lb.smell = M.smellStart(knock, (lb.runs.normal !== null) + (lb.runs.knock !== null)); pop(600, 0.1); renderPanel(); }
  function setLabStage(st) { lb.stage = st; lb.note = ''; lb.ptr = null; lb.demoT = 0; if (st === 'sort' && lb.q >= M.TRAITS.length) { lb.q = 0; lb.placed = []; lb.why = null; } parts.length = 0; pop(560, 0.08); renderPanel(); }

  // ---------- 版面 ----------
  function fieldTalk() {
    const lv = lvNow(), s = gm.s;
    if (gm.stage === 'ready') return L(READY[lv.id]);
    if (gm.stage === 'win') return gm.demo ? T('看到了嗎？<b>專噴正在變色、擠在一起的</b>、大軍噴在<b>前面的路上</b>、快孵化的地方<b>先噴好</b>。換你試試看！', 'See? <b>Spray the ones changing colour in a crowd</b>, spray <b>in front of</b> an army, and spray hatching spots <b>in advance</b>. Your turn!') : L(CLEAR[lv.id]);
    if (gm.stage === 'fail') { const n = M.gregCount(s); return `${L(FAIL[gm.result]).replace('{n}', n)} ${L(FIX[gm.result])}${FIX_LV[lv.id] ? ' ' + L(FIX_LV[lv.id]) : ''}${gm.fresh === 'eat' ? T(' 你拿到一張<b>紀錄卡</b>：蝗蟲大胃王！', ' You got a <b>record card</b>: big eaters!') : ''}`; }
    if (gm.demo) return T('看隊長示範：<b>專噴正在變色、擠在一起的</b>，大軍就噴在牠們<b>前面的路上</b>。', 'Watch the Captain: <b>spray the ones changing colour in a crowd</b>, and spray <b>in front of</b> any army.');
    if (gm.msg && time < gm.msg.until) return gm.msg.html;
    if (s.tank <= 0) return T('<b>真菌用完了！</b>只能看著了……下次省一點，只噴正在變色的。', '<b>Out of fungus!</b> All you can do is watch… next time save it for the ones changing colour.');
    if (s.eating) return T('<b>大軍在吃農田了！</b>快噴牠們！', '<b>The army is eating the crops!</b> Spray them now!');
    const band = s.bands[0];
    if (band) return band.cy > M.FARM_Y - 20 ? T('大軍<b>快到農田了</b>！真菌要好幾天才發作，現在噴還來得及嗎？快！', 'The army is <b>nearly at the farm</b>! The fungus takes days to work. Is there still time? Quick!') : T('蝗蟲大軍一直往農田走！噴在牠們<b>前面的路上</b>，牠們停不下來，一定會走過去。', 'The army keeps marching to the farm! Spray the <b>path in front of it</b>: it cannot stop, so it will walk right through.');
    const soon = s.events.find((e) => !e.done && (e.type === 'rain' || e.type === 'swarm') && e.t - s.t <= M.FORECAST);
    if (soon) return T('🤖 <b>AI 預測</b>那裡快要孵化了（橘色圈圈）！先飛過去<b>噴好真菌</b>等牠們。', '🤖 The <b>AI forecasts</b> a hatching there soon (the orange circle)! Fly over and <b>spray the fungus</b> before they hatch.');
    if (lv.fog) return T('草叢裡看不見！<b>點一點</b>讓無人機去<b>偵查</b>綠草地，找到擠在一起、在變色的就噴。', 'You cannot see into the grass! <b>Tap around</b> to send the drone <b>scouting</b> over the plants, and spray any locusts changing colour in a crowd.');
    const turning = s.locs.some((Lc) => !Lc.dead && Lc.inf < 0 && (Lc.g > 0.3 || Lc.s > 0.8));
    if (turning) return T('有蝗蟲在<b>變身</b>（粉紅圈圈、變黑黃色）！快在牠們聚成一群之前<b>按住噴</b>。', 'Some locusts are <b>changing</b> (pink rings, turning black and yellow)! <b>Hold to spray</b> before they gather into a band.');
    if (lv.id === 'smell' && s.luresLeft > 0) return T('試試 <b>🧪 誘捕瓶</b>：放在草地中間，把蝗蟲吸過來，<b>再一次噴掉</b>。', 'Try the <b>🧪 lure</b>: drop it in a patch, let it pull the locusts together, then <b>spray them all at once</b>.');
    return T('草越來越少，蝗蟲會越擠越近。看好<b>誰在變色</b>！', 'The plants keep shrinking, so the locusts crowd closer and closer. Watch <b>who is changing colour</b>!');
  }
  function labTalk() {
    const lab = lb.lab;
    if (lb.stage === 'touch') {
      if (lb.note) return lb.note;
      if (lab.molt > 0) return T('蛻皮中……', 'Moulting…');
      if (lab.color >= 1) return T('<b>變成黑黃色了！</b>真的蝗蟲要好幾天、蛻皮才會變色；行為（想找朋友）幾個小時就變了。', '<b>Black and yellow now!</b> Real locusts need days and a moult to change colour, but their behaviour (wanting company) changes within hours.');
      if (lab.flipped && lab.g >= M.LAB_GREG) return T('<b>牠變成群居行為了！</b>想找朋友、到處跑。按 <b>⏩ 快轉到蛻皮</b>，看牠的顏色會不會變。', '<b>It now behaves gregariously!</b> It wants company and runs about. Press <b>⏩ Fast-forward to a moult</b> and see whether its colours change.');
      if (lab.block && lab.sero >= 1) return T('血清素升高了，可是<b>被阻斷劑擋住</b>，牠還是很害羞，不會變身！科學家就是這樣證明血清素是開關。', 'Serotonin went up, but the <b>blocker stops it working</b>, so the locust stays shy and does not change! This is how scientists showed that serotonin is the switch.');
      if (lab.block) return T('打了<b>血清素阻斷劑</b>。現在再摸摸<b>後腿</b>，看牠會不會變身？', 'It has had a <b>serotonin blocker</b>. Now stroke the <b>hind leg</b> again. Will it change?');
      if (lab.sero >= 1) return T('<b>血清素超過門檻了！</b>繼續摸，牠就快變身了……', '<b>Serotonin is over the line!</b> Keep stroking, it is about to change…');
      if (lab.rubs > 50) return T('對！就是<b>後腿大腿</b>！一直刷，粉紅色的<b>血清素</b>會升高。', 'Yes! The <b>hind thigh</b>! Keep brushing and the pink <b>serotonin</b> goes up.');
      if (lab.other > 300) return T('這裡摸再久也沒反應。科學家試過十一個地方，只有一個有用……再找找看！', 'Nothing happens here, however long you stroke. Scientists tried eleven places and only one worked… keep looking!');
      return T('這隻是害羞的<b>散居型</b>蝗蟲。用 🖌️ 刷子在牠身上<b>來回刷</b>（拖曳），找出哪裡會讓牠變身！', 'This is a shy <b>solitary</b> locust. <b>Drag</b> the 🖌️ brush back and forth over its body to find the spot that changes it!');
    }
    if (lb.stage === 'sort') {
      if (lb.q >= M.TRAITS.length) return T('<b>全部分好了！</b>同一種蝗蟲，擠一擠就會變成另一個樣子。下一站：牠們用什麼香水呼朋引伴？', '<b>All sorted!</b> The same kind of locust becomes a different animal after crowding. Next stop: what perfume do they use to call their friends?');
      if (lb.wrong) return T('再想想！這是比較<b>害羞</b>還是比較<b>愛熱鬧</b>的那一種？', 'Think again! Is this the <b>shy</b> kind or the <b>sociable</b> kind?');
      const prev = lb.why ? `${L(TRAIT_TEXT[lb.why].why)} ` : '';
      return `${prev}${T('這張卡是<b>散居型</b>還是<b>群居型</b>？', 'Is this card <b>solitary</b> or <b>gregarious</b>?')}`;
    }
    if (lb.stage === 'smell') {
      if (lb.smell && !lb.smell.done) return lb.smell.knock ? T('剪掉 Or35 的蝗蟲出發……牠們聞得到 4VA 嗎？', 'The Or35 knockouts set off… can they smell 4VA?') : T('普通的蝗蟲出發……', 'The ordinary locusts set off…');
      if (lb.runs.normal !== null && lb.runs.knock !== null) return T(`普通的有 <b>${lb.runs.normal}</b> 隻被 4VA 吸過去，剪掉 Or35 的只有 <b>${lb.runs.knock}</b> 隻，跟亂走差不多。<b>Or35 就是聞 4VA 的鼻子！</b>（這是在飛蝗身上做的實驗。）`, `<b>${lb.runs.normal}</b> ordinary locusts were drawn to 4VA, but only <b>${lb.runs.knock}</b> Or35 knockouts, about the same as wandering at random. <b>Or35 is the “nose” for 4VA!</b> (This experiment used migratory locusts.)`);
      if (lb.runs.normal !== null) return T(`<b>${lb.runs.normal} / 8</b> 隻走到 4VA 那邊！現在用<b>基因剪刀</b>剪掉聞 4VA 的受器 <b>Or35</b>，再放一次。`, `<b>${lb.runs.normal} of 8</b> went to the 4VA side! Now use <b>gene editing</b> to remove <b>Or35</b>, the receptor that smells 4VA, and try again.`);
      return T('群居蝗蟲會放出<b>聚會香水 4VA</b>。左邊放 4VA、右邊是乾淨空氣：放出 8 隻蝗蟲，看牠們往哪走！', 'Gregarious locusts give off a <b>party perfume, 4VA</b>. 4VA on the left, clean air on the right: release 8 locusts and see where they go!');
    }
    return T('<b>你是蝗蟲變身博士！</b>摸後腿 → 血清素 → 變群居 → 放 4VA 找同伴 → 聚成大軍。知道開關在哪裡，人類就能在蝗災開始前阻止它。', '<b>You are a locust transformation expert!</b> Touching the hind legs → serotonin → gregarious behaviour → 4VA calls others → an army forms. Knowing where the switches are helps people stop a plague before it starts.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('科學紀錄卡', 'Science record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${gm.fresh === r.id ? ' fresh' : ''}${gm.showRec === r.id ? ' on' : ''}" aria-pressed="${gm.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${gm.showRec ? `<p class="fact">${REC[gm.showRec].ico} ${records.includes(gm.showRec) ? L(REC[gm.showRec].text) : T(`還沒拿到。${L(REC[gm.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[gm.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'field' ? gm.stage === 'play' || gm.stage === 'ready' : lb.stage !== 'done';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'field') {
      const lv = lvNow(), top = unlockedLevel(), st = gm.stage, s = gm.s;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🚁 ${T('出動！守護農田', 'Take off! Guard the farm')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad two">
            <button class="pm" id="lure" type="button" ${gm.demo || gm.auto || !lv.lures ? 'disabled' : ''}><span class="big">🧪</span><span>${lv.lures ? T(`誘捕瓶 ×<i id="lure-n">${s.luresLeft}</i>`, `Lure ×<i id="lure-n">${s.luresLeft}</i>`) : T('第 2 關起', 'From level 2')}</span></button>
            <button class="cta hold spray" id="spray" type="button" ${gm.demo || gm.auto ? 'disabled' : ''}>🍄 ${T('按住噴真菌', 'Hold to spray')}</button>
          </div>
          <p class="keys">${T('畫面：點一下飛過去、按住就噴。鍵盤：方向鍵飛、空白鍵噴、L 放誘捕瓶', 'Screen: tap to fly there, hold to spray. Keyboard: arrows to fly, Space to spray, L for a lure')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${gm.demo ? '👀' : '🏆'}</span><h3>${gm.demo ? T('隊長示範完成', 'Captain demo done') : T('守住農田了！', 'You saved the farm!')}<small class="stars">${starsHtml(gm.demo ? 0 : gm.stars)}</small></h3></div>
            ${gm.demo ? '' : `<p class="small">${T(`★ 蝗群沒飛起來　★ 農田剩 ${lv.cropStar}% 以上（${Math.round(s.crop)}%）　★ 真菌剩 25 以上（${Math.round(s.tank)}）`, `★ No swarm took off　★ Crops at ${lv.cropStar}% or more (${Math.round(s.crop)}%)　★ Fungus 25 or more left (${Math.round(s.tank)})`)}${gm.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${gm.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : gm.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[gm.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[gm.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再守一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：變身實驗室 →', 'Next: the transformation lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再守一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再守一次', 'Try again')}</button>${!gm.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${gm.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(gm.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      $('#lure')?.addEventListener('click', () => { if (gm.stage === 'play' && !gm.demo && !gm.auto) { ac(); gm.lureReq = true; } });
      bindHold($('#spray'), (on) => { gm.sprayBtn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      fieldKey = ''; updateField();
    } else {
      const st = lb.stage, lab = lb.lab;
      const t = M.TRAITS[Math.min(lb.q, M.TRAITS.length - 1)], X = TRAIT_TEXT[t.id];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('實驗站', 'Lab stations')}">
          <button type="button" id="st-touch" aria-pressed="${st === 'touch'}">🖌️ ${T('摸摸看', 'Touch')}</button>
          <button type="button" id="st-sort" aria-pressed="${st === 'sort' || st === 'done'}">⚖️ ${T('比一比', 'Compare')}</button>
          <button type="button" id="st-smell" aria-pressed="${st === 'smell'}">👃 ${T('聞聞看', 'Smell')}</button>
        </div>
        ${st === 'touch' ? `<div class="tools">
            <button type="button" class="tool" id="block" aria-pressed="${lab.block}">💉 ${lab.block ? T('血清素阻斷劑：開', 'Serotonin blocker: ON') : T('血清素阻斷劑：關', 'Serotonin blocker: OFF')}</button>
            <button type="button" class="tool" id="molt" ${lab.molt > 0 || lab.color >= 1 ? 'disabled' : ''}>⏩ ${T('快轉到蛻皮', 'Fast-forward to a moult')}</button>
            <button type="button" class="tool" id="labdemo" ${lb.demoT > 0 ? 'disabled' : ''}>👀 ${T('隊長刷給你看', 'Captain shows you')}</button>
            <button type="button" class="tool" id="newbug">🔄 ${T('換一隻新的', 'A new locust')}</button>
          </div>${labDone.flip && labDone.molt ? `<button class="cta next" id="tosort" type="button">${T('下一站：比一比 →', 'Next stop: compare →')}</button>` : ''}` : ''}
        ${st === 'sort' && lb.q < M.TRAITS.length ? `<div class="case"><span class="big">${X.ico}</span><div><small>${T(`第 ${lb.q + 1} / ${M.TRAITS.length} 張`, `Card ${lb.q + 1} / ${M.TRAITS.length}`)}</small><b>${L(X.q)}</b></div></div>
          <div class="quiz"><div class="two"><button type="button" id="sol" class="${lb.wrong === 'sol' ? 'wrong' : ''}">🌿 ${T('散居型', 'Solitary')}</button><button type="button" id="greg" class="${lb.wrong === 'greg' ? 'wrong' : ''}">🖤 ${T('群居型', 'Gregarious')}</button></div></div>` : ''}
        ${st === 'sort' && lb.q >= M.TRAITS.length ? `<p class="fact">${L(TRAIT_TEXT[lb.why].why)}</p><button class="cta next" id="tosmell" type="button">${T('下一站：聞聞看 →', 'Next stop: smell test →')}</button>` : ''}
        ${st === 'smell' ? `<div class="tools">
            <button type="button" class="tool" id="runnormal" ${lb.smell && !lb.smell.done ? 'disabled' : ''}>▶ ${T('放出普通蝗蟲', 'Release ordinary locusts')}</button>
            <button type="button" class="tool" id="runknock" ${(lb.smell && !lb.smell.done) || lb.runs.normal === null ? 'disabled' : ''}>✂️ ${T('放出剪掉 Or35 的', 'Release Or35 knockouts')}</button>
          </div>${lb.runs.normal !== null && lb.runs.knock !== null ? `<button class="cta next" id="labfin" type="button">${T('完成實驗 🏅', 'Finish the lab 🏅')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🏅</span><b>${T('蝗蟲變身博士', 'Locust transformation expert')}</b><span>${T('三個實驗站都完成了！', 'All three stations done!')}</span></div>
          <p class="fact">🎧 ${T(`想知道人類怎麼用 AI 和無人機圍剿蝗蟲？聽 <a href="${C.podcast.url}">EP.248</a>。`, `How do people fight locusts with AI and drones? Listen to <a href="${C.podcast.url}">EP.248</a>.`)}</p>
          <button class="ghost" id="labagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${labDone.flip ? 'done' : ''}">${T('找到變身開關，讓蝗蟲變身', 'Find the switch and change the locust')}</li>
          <li class="${labDone.block ? 'done' : ''}">${T('打血清素阻斷劑，再摸摸看', 'Block serotonin and stroke again')}</li>
          <li class="${labDone.molt ? 'done' : ''}">${T('快轉蛻皮，看牠變成黑黃色', 'Fast-forward a moult to see it turn black and yellow')}</li>
          <li class="${labDone.sort ? 'done' : ''}">${T('比一比：分好 6 張特徵卡', 'Compare: sort 6 trait cards')}<em>${labDone.sort ? M.TRAITS.length : lb.placed.length} / ${M.TRAITS.length}</em></li>
          <li class="${labDone.smell ? 'done' : ''}">${T('剪掉 Or35，還聞得到 4VA 嗎？', 'Remove Or35: can it still smell 4VA?')}</li>
        </ul>
        ${dexHtml()}`;
      $('#st-touch')?.addEventListener('click', () => setLabStage('touch'));
      $('#st-sort')?.addEventListener('click', () => setLabStage('sort'));
      $('#st-smell')?.addEventListener('click', () => setLabStage('smell'));
      $('#block')?.addEventListener('click', () => labAct('block'));
      $('#molt')?.addEventListener('click', () => labAct('molt'));
      $('#labdemo')?.addEventListener('click', () => labAct('demo'));
      $('#newbug')?.addEventListener('click', () => labAct('new'));
      $('#tosort')?.addEventListener('click', () => setLabStage('sort'));
      $('#sol')?.addEventListener('click', () => pickTrait('sol'));
      $('#greg')?.addEventListener('click', () => pickTrait('greg'));
      $('#tosmell')?.addEventListener('click', () => setLabStage('smell'));
      $('#runnormal')?.addEventListener('click', () => runSmell(false));
      $('#runknock')?.addEventListener('click', () => runSmell(true));
      $('#labfin')?.addEventListener('click', () => { lb.stage = 'done'; confetti(0, 0, 14); ding(); renderPanel(); });
      $('#labagain')?.addEventListener('click', () => { Object.assign(lb, { stage: 'touch', lab: M.labStart(), q: 0, placed: [], why: null, wrong: null, smell: null, runs: { normal: null, knock: null }, note: '' }); renderPanel(); });
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { gm.showRec = gm.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let fieldKey = '', labKey = '';
  function updateField() {
    if (tab !== 'field' || !$('#talk')) return;
    const s = gm.s, talk = fieldTalk();
    const key = `${talk}|${gm.stage}|${s.luresLeft}|${lang}|${s.tank > 0}`;
    if (key === fieldKey) return; fieldKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const n = $('#lure-n'); if (n) n.textContent = s.luresLeft;
    if ($('#lure') && lvNow().lures) $('#lure').disabled = gm.demo || gm.auto || s.luresLeft <= 0;
    canvas?.setAttribute('aria-label', T(`沙漠和農田。第 ${gm.lv + 1} 關：真菌 ${Math.round(s.tank)}、農田 ${Math.round(s.crop)}%、黑黃色的群居蝗蟲 ${M.gregCount(s)} 隻。`, `Desert and farm. Level ${gm.lv + 1}: fungus ${Math.round(s.tank)}, crops ${Math.round(s.crop)}%, ${M.gregCount(s)} gregarious locusts.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk();
    const key = `${talk}|${lb.stage}|${lang}`;
    if (key === labKey) return; labKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', lb.stage === 'touch' ? T(`一隻大蝗蟲。血清素 ${lb.lab.sero.toFixed(1)}，群居行為 ${Math.round(lb.lab.g * 100)}%。`, `A big locust. Serotonin ${lb.lab.sero.toFixed(1)}, gregarious behaviour ${Math.round(lb.lab.g * 100)}%.`) : T('變身實驗室', 'Transformation lab'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (gm.stage === 'play') resetGame();
    tab = next; setHiss(false); $('#float').replaceChildren(); parts.length = 0; lb.ptr = null;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('動物大觀園島', 'Animal Wonderland Island')}</p>
          <h1>${T('蝗蟲<em>變身</em>大作戰', 'Locust <em>transformation</em> showdown')}</h1>
          <p class="sub">${T('害羞的綠色沙漠蝗，擠一擠、被碰到後腿，就變成黑黃色的瘋狂大軍！開無人機噴真菌，在牠們長翅膀前守住農田。', 'Shy green desert locusts get crowded, their back legs get touched, and they turn into a wild black-and-yellow army! Fly a drone, spray a fungus and save the farm before they grow wings.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="field" aria-selected="${tab === 'field'}"><span class="n">1</span><span class="t">🚁 ${T('守護農田', 'Guard the farm')}<small>${T('噴真菌、擋大軍', 'Spray fungus, stop the army')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('變身實驗室', 'Transformation lab')}<small>${T('摸後腿、血清素、4VA', 'Hind legs, serotonin, 4VA')}</small></span></button>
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
          <h2>${T('蝗蟲變身的三個祕密', 'Three secrets of the locust transformation')}</h2>
          <div class="steps">
            <article><div class="ico">🦵</div><h3>${T('摸後腿就變身', 'A touch on the hind legs')}</h3><p>${T('沙漠蝗平常是害羞的<b>散居型</b>，綠綠的、看到同伴就閃開。下過雨、草變少，牠們只好擠在一起，<b>後腿</b>一直被碰到，神經裡的<b>血清素</b>升高，幾個小時就變成愛熱鬧的<b>群居型</b>；蛻皮以後還會變成黑黃色。', 'Desert locusts are normally shy and <b>solitary</b>: green, and quick to move away from each other. After rain, when the plants dry up, they have to crowd together. Their <b>hind legs</b> keep getting touched, <b>serotonin</b> rises in their nerves, and within hours they become sociable and <b>gregarious</b>; after moulting they even turn black and yellow.')}</p></article>
            <article><div class="ico">🦷</div><h3>${T('香水和停不下來的大軍', 'Perfume and an army that cannot stop')}</h3><p>${T('群居蝗蟲會放出氣味（在飛蝗身上發現的 <b>4VA</b>）把同伴吸過來，越聚越多。若蟲聚成<b>大軍</b>後一直往前走，因為停下來就可能被<b>後面的同伴咬</b>（同類相食），所以整群停不下來。', 'Gregarious locusts give off scents (such as <b>4VA</b>, found in migratory locusts) that pull others in, so the crowd keeps growing. Young locusts in a marching <b>army</b> keep walking, because one that stops may be <b>bitten by the one behind</b> (cannibalism), so the whole band cannot stop.')}</p></article>
            <article><div class="ico">🛰️</div><h3>${T('科技守護農田', 'Technology protects the farms')}</h3><p>${T('現在的人用<b>衛星</b>看哪裡下雨長草、用<b>電腦預測</b>蝗蟲會在哪裡出現，派人和<b>無人機</b>去偵查，在蝗群形成前噴灑。<b>綠僵菌</b>生物農藥只對付蝗蟲和蚱蜢，但要一到兩週才發作。噴灑是專家的工作，小朋友不要自己噴藥。', 'Today people use <b>satellites</b> to see where rain has made plants grow, use <b>computer forecasts</b> to predict where locusts will appear, and send teams and <b>drones</b> to scout and spray before swarms form. <b>Metarhizium</b> fungus biopesticide targets only locusts and grasshoppers, but takes one to two weeks to work. Spraying is a job for experts: children should never spray chemicals themselves.')}</p></article>
          </div>
          <p class="more">${T('2019–2020 年，兩個颶風讓阿拉伯半島的沙漠下大雨，沙漠蝗大量繁殖，飛到東非；肯亞大約是 70 年來最嚴重的一次。各國和聯合國糧農組織一起偵查、預測、噴灑，到 2021 年肯亞已經沒有沙漠蝗了。', 'In 2019–2020, two cyclones brought heavy rain to the deserts of Arabia, desert locusts multiplied and flew to East Africa; for Kenya it was the worst in about 70 years. Countries and the UN Food and Agriculture Organization scouted, forecast and sprayed together, and by 2021 Kenya was free of desert locusts.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：摸大腿的魔力、散居型和群居型、聚會香水和失去嗅覺的基因、從綠色變成黑黃色、怕被同伴咬的大軍，還有 AI 和無人機守護農田。', 'This experiment game goes with this episode of Science Good Listen: the magic of a touch on the leg, solitary and gregarious locusts, the party perfume and the gene for smelling it, changing from green to black and yellow, the army that fears being bitten, and AI and drones protecting the farms.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🦁 ${T('動物大觀園島', 'Animal Wonderland Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); fieldKey = ''; labKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) setHiss(false); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'field') {
        if (gm.stage === 'ready') { startGame(); return; }
        if (gm.stage === 'play' && !gm.demo && !gm.auto) { const p = pos(e); gm.ptr = { down: true, t0: time, tx: p.x, ty: p.y }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } e.preventDefault(); }
      } else if (lb.stage === 'touch') { const p = pos(e); lb.ptr = p; labRubAt(p.x, p.y, 0); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } e.preventDefault(); }
    };
    canvas.onpointermove = (e) => {
      if (tab === 'field') {
        if (gm.stage === 'play' && !gm.demo && !gm.auto && (gm.ptr.down || e.pointerType === 'mouse')) { const p = pos(e); gm.ptr.tx = p.x; gm.ptr.ty = p.y; }
      } else if (lb.stage === 'touch' && lb.ptr) { const p = pos(e), d = Math.hypot(p.x - lb.ptr.x, p.y - lb.ptr.y); lb.ptr = p; labRubAt(p.x, p.y, Math.min(d, 120)); }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { gm.ptr.down = false; lb.ptr = null; lb.region = ''; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const KEYMAP = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .tools, .stations')) return;
    if (tab !== 'field') return;
    if (gm.stage === 'play' && !gm.demo && !gm.auto) {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      if (KEYMAP[e.key]) { gm.keys[KEYMAP[e.key]] = 1; e.preventDefault(); }
      else if (e.key === ' ') { gm.keys.spray = true; e.preventDefault(); }
      else if ((e.key === 'l' || e.key === 'L' || e.key === 'e' || e.key === 'E') && !e.repeat) { gm.lureReq = true; e.preventDefault(); }
    } else if (gm.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (KEYMAP[e.key]) gm.keys[KEYMAP[e.key]] = 0; if (e.key === ' ') gm.keys.spray = false; });
  window.addEventListener('blur', () => { gm.keys = { l: 0, r: 0, u: 0, d: 0, spray: false }; gm.sprayBtn = false; gm.ptr.down = false; });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'field') { stepField(dt); fit(); world(); drawField(); } else { stepLab(dt); fit(); world(); drawLab(); }
    screen();
  }
  if (cleared().length) { gm.lv = unlockedLevel(); resetGame(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__locust = { gm, lb, M, startGame, retry, demo, selectLevel, setTab, labAct, pickTrait, runSmell, setLabStage, play(i) { if (i !== undefined) gm.lv = i; resetGame(); gm.auto = true; startGame(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; }, get cam() { return cam; } };
})();
