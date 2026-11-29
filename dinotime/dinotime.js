'use strict';
// 好奇號時光機——轉時光轉盤把每一集的明星送回牠的年代，再到恐龍超能力實驗室做三個小實驗。規則和數字來自 dinotime-model.js。
(() => {
  const C = window.CONFIG, M = window.DinotimeModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'time';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const ma = (n, suffix) => (lang ? (n <= 0 ? 'today' : `${n} million years${suffix === '' ? '' : ' ago'}`) : M.zhMa(n, suffix === '' ? '年' : suffix));
  const round5 = (n) => Math.max(5, Math.round(n / 5) * 5);

  // ---------- 文字：年代和明星 ----------
  const PERIOD = {
    tri: { name: ['三疊紀', 'Triassic'], world: ['所有大陸連成一塊「盤古大陸」，很多地方又熱又乾。', 'All the continents are joined into one, Pangaea, and much of it is hot and dry.'], map: ['盤古大陸', 'Pangaea'] },
    jur: { name: ['侏羅紀', 'Jurassic'], world: ['盤古大陸慢慢裂開，到處是高高的針葉樹、蕨類和蘇鐵。', 'Pangaea is slowly splitting apart, with tall conifers, ferns and cycads everywhere.'], map: ['大陸開始裂開', 'Splitting apart'] },
    cre: { name: ['白堊紀', 'Cretaceous'], world: ['大陸越分越開，第一批會開花的植物出現了。', 'The continents drift further apart and the first flowering plants appear.'], map: ['越分越開', 'Drifting apart'] },
    ceno: { name: ['恐龍時代以後', 'After the dinosaurs'], world: ['大滅絕以後，只剩下會飛的恐龍：鳥。哺乳動物越來越多。', 'After the great extinction only the flying dinosaurs, the birds, are left. Mammals spread everywhere.'], map: ['快到今天的樣子', 'Nearly today'] },
  };
  const STAR = {
    eorap: { ico: '🦎', name: ['早期的小恐龍（像始盜龍）', 'An early little dinosaur (like Eoraptor)'], short: ['小恐龍', 'Little dino'], fact: ['恐龍剛出現的時候，很多只有一公尺多長。在阿根廷的伊斯奇瓜拉斯托，找到的動物化石裡，恐龍只占大約 6%——那時候恐龍還不是老大！', 'When dinosaurs first appeared, many were only a metre or so long. At Ischigualasto in Argentina, dinosaurs make up only about 6% of the animal fossils found. Back then, dinosaurs were not in charge yet!'] },
    sauro: { ico: '🐊', name: ['蜥鱷（鱷魚的遠親）', 'Saurosuchus (a crocodile cousin)'], short: ['蜥鱷', 'Saurosuchus'], fact: ['', ''] },
    plateo: { ico: '🦕', name: ['板龍', 'Plateosaurus'], short: ['板龍', 'Plateosaurus'], fact: ['', ''] },
    steno: { ico: '🐬', name: ['魚龍（狹翼魚龍）', 'Ichthyosaur (Stenopterygius)'], short: ['魚龍', 'Ichthyosaur'], fact: ['魚龍<b>不是恐龍</b>，是住在海裡的爬行動物。德國南部找到很多魚龍媽媽的化石，肚子裡還有寶寶，有的寶寶正好生到一半——牠們在海裡直接生寶寶！', 'Ichthyosaurs are <b>not dinosaurs</b> but reptiles that lived in the sea. Many fossil ichthyosaur mothers from southern Germany still have babies inside, and some died halfway through giving birth: they had their babies right there in the sea!'] },
    plesio: { ico: '🦭', name: ['蛇頸龍', 'Plesiosaur'], short: ['蛇頸龍', 'Plesiosaur'], fact: ['', ''] },
    brachio: { ico: '🦕', name: ['腕龍', 'Brachiosaurus'], short: ['腕龍', 'Brachiosaurus'], fact: ['腕龍的頭可以抬到 9 公尺以上，比三層樓還高；體重的估計從 30 多噸到更重都有。牠脖子的骨頭裡有空氣，連著氣囊，就像鳥一樣。', 'Brachiosaurus could lift its head more than 9 metres up, higher than a three-storey building. Weight estimates start at over 30 tonnes and go higher. Its neck bones were full of air connected to air sacs, just like a bird’s.'] },
    diplo: { ico: '🦕', name: ['梁龍', 'Diplodocus'], short: ['梁龍', 'Diplodocus'], fact: ['', ''] },
    stego: { ico: '🦕', name: ['劍龍', 'Stegosaurus'], short: ['劍龍', 'Stegosaurus'], fact: ['劍龍背上的骨板做什麼用？很多科學家認為主要是用來「展示」給別的劍龍看，也可能幫一點忙散熱，到現在還在討論。美國猶他州還找到一塊異龍尾巴骨頭，上面的洞剛好對得上劍龍的尾刺！', 'What were the plates on its back for? Many scientists think they were mainly for showing off to other stegosaurs, and maybe helped a little with cooling, but it is still being discussed. In Utah there is even an Allosaurus tail bone with a hole that fits a Stegosaurus tail spike!'] },
    allo: { ico: '🦖', name: ['異龍', 'Allosaurus'], short: ['異龍', 'Allosaurus'], fact: ['', ''] },
    archae: { ico: '🐦', name: ['始祖鳥', 'Archaeopteryx'], short: ['始祖鳥', 'Archaeopteryx'], fact: ['', ''] },
    yutyr: { ico: '🦖', name: ['羽王龍', 'Yutyrannus'], short: ['羽王龍', 'Yutyrannus'], fact: ['羽王龍是暴龍的遠房親戚，大約 9 公尺長，化石上看得到長長的羽毛絲，是目前直接找到羽毛的恐龍裡最大的。同一片森林裡還有四隻翅膀的小盜龍！', 'Yutyrannus was a distant cousin of T. rex, about 9 metres long, and its fossils show long, thread-like feathers. It is the biggest dinosaur with feathers found directly on its fossils. Four-winged Microraptor lived in the same forests!'] },
    micro: { ico: '🪶', name: ['小盜龍', 'Microraptor'], short: ['小盜龍', 'Microraptor'], fact: ['', ''] },
    spino: { ico: '🦖', name: ['棘龍', 'Spinosaurus'], short: ['棘龍', 'Spinosaurus'], fact: ['棘龍背上有一面大帆、嘴巴長得像鱷魚，住在今天摩洛哥沙漠底下的一條大河邊。牠到底是潛水高手，還是站在淺水裡等魚的超大鷺鷥？到第 2 個玩法的實驗室，自己看證據！', 'Spinosaurus had a huge sail on its back and a crocodile-like snout, and lived by a great river under what is now the Moroccan desert. Was it a diving expert or a giant heron waiting for fish in the shallows? Look at the evidence yourself in the lab in activity 2!'] },
    carcha: { ico: '🦖', name: ['鯊齒龍', 'Carcharodontosaurus'], short: ['鯊齒龍', 'Carcharodontosaurus'], fact: ['', ''] },
    mosa: { ico: '🐊', name: ['滄龍', 'Mosasaurus'], short: ['滄龍', 'Mosasaurus'], fact: ['滄龍名字裡有「龍」，可是牠<b>不是恐龍</b>！牠是蜥蜴和蛇的遠親，嘴巴頂端還有第二排牙齒，可以把獵物往喉嚨裡送。這時候魚龍已經消失大約 2 千萬年了。', 'Mosasaurus has “saurus” in its name, but it is <b>not a dinosaur</b>! It was a distant cousin of lizards and snakes, with a second row of teeth in the roof of its mouth to help push prey down its throat. By now the ichthyosaurs had been gone for about 20 million years.'] },
    trex: { ico: '🦖', name: ['暴龍', 'Tyrannosaurus rex'], short: ['暴龍', 'T. rex'], fact: ['', ''] },
    bird: { ico: '🐦', name: ['鳥', 'Birds'], short: ['鳥', 'Birds'], fact: ['', ''] },
    human: { ico: '🧒', name: ['我們', 'Us'], short: ['我們', 'Us'], fact: ['', ''] },
  };
  const KIND = { dino: ['恐龍', 'Dinosaur'], marine: ['不是恐龍：海生爬行動物', 'Not a dinosaur: a sea reptile'], croc: ['不是恐龍：鱷魚的遠親', 'Not a dinosaur: a crocodile cousin'], bird: ['會飛的恐龍', 'Flying dinosaurs'], human: ['人類', 'Humans'] };
  const EP = {
    hd2: { n: 2, title: ['隱形泡泡出動！兩億三千萬年前，恐龍還不是老大', 'Invisible bubble, go! 230 million years ago, dinosaurs were not in charge yet'] },
    hd3: { n: 3, title: ['差點被腕龍踩扁！骨頭裡有空氣的長脖子和梁龍甩尾之謎', 'Nearly squashed by Brachiosaurus! The air-filled long neck and the mystery of the Diplodocus tail'] },
    hd4: { n: 4, title: ['劍龍大戰異龍：骨板之謎、尾刺留下的洞和化石翅膀裡的蟲鳴', 'Stegosaurus vs Allosaurus: the plate mystery, a hole left by a tail spike and an insect song from a fossil wing'] },
    hd5: { n: 5, title: ['長羽毛的恐龍森林：始祖鳥的小島、火山邊的羽王龍和四隻翅膀的小盜龍', 'The feathered dinosaur forest: Archaeopteryx’s island, Yutyrannus by the volcano and four-winged Microraptor'] },
    hd6: { n: 6, title: ['地球史上最危險的河：棘龍是潛水高手，還是超大鷺鷥？', 'The most dangerous river in Earth’s history: was Spinosaurus a diving expert or a giant heron?'] },
    hd7: { n: 7, title: ['海怪出沒注意：魚龍在海裡生小魚龍，滄龍咬住好奇號！', 'Sea monsters ahead: ichthyosaurs give birth in the sea, and a mosasaur bites the Curiosity!'] },
  };
  // 每張車票的線索（故事裡的年代）
  const CLUE = {
    t2: ['小可和小博降落在盤古大陸，今天的阿根廷，灌木叢裡跑出一隻用兩條後腿跑的小恐龍。', 'Ko and Bo land on Pangaea, in today’s Argentina, and a little dinosaur running on two back legs dashes out of the bushes.'],
    t3: ['好奇號降落在一隻大恐龍的兩隻前腳中間，牠的頭比三層樓還高！', 'The Curiosity lands right between the front feet of a giant whose head is higher than a three-storey building!'],
    t4: ['莫里森森林裡，幾隻背上有兩排骨板的恐龍正在吃蕨類。', 'In the Morrison forest, a few dinosaurs with two rows of plates on their backs are eating ferns.'],
    t5: ['中國遼寧的湖邊，一隻 9 公尺長、全身羽毛的大恐龍走過來，遠方的火山在噴灰。', 'By a lake in Liaoning, China, a 9-metre dinosaur covered in feathers walks up while a distant volcano puffs ash.'],
    t6: ['好奇號浮在今天摩洛哥沙漠底下的一條大河上，一面背帆冒出水面！', 'The Curiosity floats on a great river under today’s Moroccan desert, and a sail rises out of the water!'],
    t7a: ['好奇號第一次潛水，潛進今天德國南部的海，長得像海豚的爬行動物游過窗外。', 'The Curiosity dives for the first time, into the sea over today’s southern Germany, and a dolphin-shaped reptile swims past the window.'],
    t7b: ['一隻跟公車差不多長的海怪，一口咬住好奇號！', 'A sea monster about as long as a bus bites the Curiosity!'],
    trex: ['恐龍時代最後的大明星。先猜猜看：牠離劍龍比較近，還是離我們比較近？', 'The last big star of the dinosaur age. First guess: is it closer in time to Stegosaurus, or to us?'],
  };

  // ---------- 文字：恐龍超能力實驗室 ----------
  const STATION = {
    neck: { ico: '🦴', name: ['空氣骨頭', 'Air-filled bones'], who: ['腕龍', 'Brachiosaurus'], ep: 'hd3' },
    spino: { ico: '⛵', name: ['棘龍之謎', 'The Spinosaurus mystery'], who: ['棘龍', 'Spinosaurus'], ep: 'hd6' },
    egg: { ico: '🐣', name: ['魚龍生寶寶', 'An ichthyosaur birth'], who: ['魚龍', 'Ichthyosaur'], ep: 'hd7' },
  };
  const EVID = {
    bone: { ico: '🦴', name: ['骨頭又密又重', 'Dense, heavy bones'], look: ['把牠的腿骨切開來看：骨頭裡面幾乎是實心的，像企鵝和河馬那樣。', 'Slice a leg bone open: it is almost solid inside, like a penguin’s or a hippo’s.'],
      why: ['重重的骨頭比較容易沉下去，2022 年一個研究就用這個證據說棘龍會潛水。（另一派說：這麼大的身體，本來就需要粗重的骨頭撐著。）', 'Heavy bones make it easier to sink, and a 2022 study used this to argue Spinosaurus dived. (The other side says such a huge body simply needed thick, heavy bones to hold it up.)'] },
    tail: { ico: '🚣', name: ['尾巴像船槳', 'A paddle-like tail'], look: ['尾巴上的骨頭長長地往上、往下長，整條尾巴又高又扁。', 'The tail bones grow long spines up and down, so the whole tail is tall and flat.'],
      why: ['2020 年找到牠的尾巴，研究的人說它可以像槳一樣左右擺動推水前進。（另一派在 2022 年算過，說這條尾巴的力氣不夠。）', 'When its tail was found in 2020, the team said it could swing side to side like a paddle to push through water. (In 2022 the other side calculated that it was not strong enough.)'] },
    feet: { ico: '🦶', name: ['扁扁的腳、寬寬的爪', 'Flat feet, broad claws'], look: ['腳趾很長、爪子扁扁的，有人認為腳趾之間可能有蹼。', 'Long toes and flat claws, and some think there may have been webbing between the toes.'],
      why: ['2014 年的研究說，這樣的腳很適合在水裡划水，也不容易陷進軟泥巴。', 'The 2014 study said feet like these were good for paddling and for not sinking into soft mud.'] },
    sail: { ico: '⛵', name: ['背上的大帆', 'The great sail'], look: ['背上一根根骨頭長得好高，撐起一面大帆。', 'Very tall bones on its back hold up a huge sail.'],
      why: ['2022 年另一個研究用電腦模型算出：背著大帆在深水裡很容易翻倒，身體也太會浮，很難整隻潛下去。', 'Another 2022 study used a computer model and found that with a big sail it would tip over easily in deep water, and it floated too well to dive under completely.'] },
    neck: { ico: '🦢', name: ['長脖子、從上面往下咬', 'A long neck that strikes downward'], look: ['脖子長長的、可以往下彎，嘴巴又長又尖。', 'A long neck that can bend down, with a long, pointed snout.'],
      why: ['2021 年的研究說，這很像鷺鷥：站在淺水裡，脖子一伸、從上面往下咬魚。', 'A 2021 study said this is very like a heron: standing in shallow water and striking down at fish with its long neck.'] },
    teeth: { ico: '🐟', name: ['圓錐形的牙齒', 'Cone-shaped teeth'], look: ['牙齒圓圓尖尖的，不像暴龍那樣有鋸齒，很適合咬住滑溜溜的魚。', 'Round, pointed teeth with no saw edges like a T. rex’s, perfect for gripping slippery fish.'],
      why: ['兩派都同意棘龍吃很多魚！他們吵的是：牠是游著抓魚，還是站著抓魚。', 'Both sides agree Spinosaurus ate lots of fish! What they argue about is whether it caught them swimming or standing.'] },
  };
  const SIDE = { dive: ['🌊 潛水高手', '🌊 Diving expert'], wade: ['🦩 超大鷺鷥', '🦩 Giant heron'], both: ['🤝 兩邊都說得通', '🤝 Fits both'] };

  // ---------- 狀態 ----------
  const IDS = [...M.TICKETS.map((t) => t.id), 'trex'];
  let stamps = load('kidsci-dinotime-stamps', []); if (!Array.isArray(stamps)) stamps = []; stamps = stamps.filter((k) => IDS.includes(k) || k === 'home');
  let badges = load('kidsci-dinotime-badges', []); if (!Array.isArray(badges)) badges = []; badges = badges.filter((k) => STATION[k]);
  const firstOpen = () => IDS.find((k) => !stamps.includes(k) && (k !== 'trex' || sevenDone())) || 't2';
  const sevenDone = () => M.TICKETS.every((t) => stamps.includes(t.id));
  // tt：時光機。age 轉盤指著的年代、shown 畫面上的年代（慢慢跟上）、landed 上一次停下來的年代
  const tt = { ticket: 't2', age: M.MAX, shown: M.MAX, stage: 'dial', landed: null, verdict: null, warpT: 0, arriveT: 0, dragged: false, guess: null, fresh: false, dest: null };
  tt.ticket = firstOpen();
  if (tt.ticket === 'trex' && !tt.guess) tt.stage = 'trexq';
  const lab = {
    st: 'neck',
    neck: { air: Array(M.NECK).fill(false), ang: 0.26, trying: false, t: 0, result: null, tries: 0 },
    spino: { order: M.EVIDENCE.map((e) => e.id), placed: [], wrong: null, vote: null, bal: 0, shake: 0 },
    egg: { way: null, stage: 'pick', pushes: 0, air: M.AIR, swim: 0, last: -9, out: 0, y: 0, tried: [], note: '', t: 0, bubbles: [] },
  };
  const mark = (k) => { if (!badges.includes(k)) { badges.push(k); save('kidsci-dinotime-badges', badges); return true; } return false; };
  // ---------- 聲音（可以關）：低頻的「轟」、爆裂聲，加上噴發時持續的隆隆聲 ----------
  const audio = { on: true, ctx: null, out: null, noise: null, roar: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.62;
        audio.out.connect(comp).connect(a.destination);
        // 兩秒的雜訊，循環播放當作隆隆聲的原料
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
    src.buffer = audio.noise; src.loop = true; src.loopStart = Math.random();
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  /** 爆炸：先「啪」的一聲裂開，接著胸口會震的低頻，最後是拖很長的隆隆聲。power 0.3（小砰）到 1（超級大爆炸）。 */
  function boom(power = 1) {
    burst('highpass', 1800, 500, 0.16, 0.5 * power, 0, 0.5);          // 裂開
    tone('sine', 130, 30, 1.1 + power * 1.3, 1.1 * power);              // 低頻衝擊
    tone('triangle', 75, 26, 0.9 + power, 0.6 * power, 0.02);
    burst('lowpass', 900, 70, 1.6 + power * 2.6, 1.0 * power, 0.01);    // 隆隆
    if (power > 0.7) { tone('sine', 62, 24, 2.6, 0.7, 0.28); burst('lowpass', 500, 60, 3.4, 0.6, 0.35); } // 回音
    try { if (!reduce && navigator.vibrate) navigator.vibrate(power > 0.7 ? [220, 60, 160, 60, 320] : power > 0.4 ? [140, 50, 120] : 70); } catch { /* 沒有震動也沒關係 */ }
  }
  /** 持續的隆隆聲：level 0 就慢慢關掉。 */
  function setRoar(level, cutoff = 160, ramp = 0.6) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), depth = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; g.gain.value = 0.0001;
      lfo.frequency.value = 5.5; depth.gain.value = 0; lfo.connect(depth).connect(g.gain);
      src.connect(f).connect(g).connect(audio.out); src.start(); lfo.start();
      audio.roar = { src, f, g, lfo, depth };
    }
    const r = audio.roar;
    r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(Math.max(0.0001, level), t, ramp / 3);
    r.depth.gain.setTargetAtTime(level * 0.25, t, ramp / 3);
    r.f.frequency.setTargetAtTime(cutoff, t, ramp / 3);
  }
  function stopRoar() { setRoar(0, 100, 0.25); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRoar(); });
  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  const VIEW = { time: { x0: -272, x1: 272, y0: -230, y1: 236 }, lab: { x0: -300, x1: 300, y0: -236, y1: 206 } };
  const view = { ...VIEW.time };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  // 給動物描一圈深色的邊：先畫在暫存畫布上，再把剪影往四個方向偏一點點墊在下面
  const INK = [document.createElement('canvas'), document.createElement('canvas')];
  function inked(fn, col = 'rgba(24,30,22,.9)', w = 1.6) {
    const [a, b] = INK;
    if (a.width !== canvas.width || a.height !== canvas.height) { a.width = b.width = canvas.width; a.height = b.height = canvas.height; }
    const main = ctx, ca = a.getContext('2d'), cb = b.getContext('2d');
    ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, a.width, a.height);
    ctx = ca; world(); fn(); ctx = main;
    cb.setTransform(1, 0, 0, 1, 0, 0); cb.globalCompositeOperation = 'source-over'; cb.clearRect(0, 0, b.width, b.height); cb.drawImage(a, 0, 0);
    cb.globalCompositeOperation = 'source-in'; cb.fillStyle = col; cb.fillRect(0, 0, b.width, b.height); cb.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const d = w * dpr;
    for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) ctx.drawImage(b, dx, dy);
    ctx.drawImage(a, 0, 0); ctx.restore(); world();
  }
  // 小工具
  const ell = (x, y, rx, ry, r = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, r, 0, 7); ctx.fill(); };
  const line = (x0, y0, x1, y1, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  function eye(x, y, r = 3) { ctx.fillStyle = '#fff'; ell(x, y, r, r); ctx.fillStyle = '#16202c'; ell(x + r * 0.25, y, r * 0.55, r * 0.55); }
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  function lerpCol(stops, v) {
    // stops：[[值, '#rrggbb'], …]，值由大到小
    for (let i = 0; i < stops.length - 1; i++) {
      const [a, ca] = stops[i], [b, cb] = stops[i + 1];
      if (v <= a && v >= b) { const t = (a - v) / (a - b || 1), A = hex(ca), B = hex(cb); return `rgb(${A.map((n, k) => Math.round(mix(n, B[k], t))).join(',')})`; }
    }
    return v > stops[0][0] ? stops[0][1] : stops[stops.length - 1][1];
  }

  // ---------- 動物（都面向右邊，腳踩在 y=0） ----------
  function legPair(hx, hy, len, w, col, dark, ph, walk) {
    for (const [k, c] of [[Math.PI, dark], [0, col]]) {
      const s = Math.sin(ph + k) * walk, kx = hx + 8 + s * 6, ky = hy + len * 0.5, fx = hx + s * 12;
      ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.lineTo(fx, 0); ctx.stroke();
      ctx.lineWidth = w * 0.5; ctx.beginPath(); ctx.moveTo(fx - 3, 0); ctx.lineTo(fx + 11, 0); ctx.stroke();
    }
  }
  /** 兩條腿走路的恐龍：o.head 頭的大小、o.neck 長脖子、o.sail 背帆、o.snout 長嘴、o.fluff 羽毛 */
  function theropod(o) {
    const ph = time * (o.walk ? 5 : 1.4) + (o.ph || 0), bob = Math.sin(ph * 2) * (o.walk ? 1.5 : 0.6), wag = Math.sin(time * 1.6 + (o.ph || 0)) * 4;
    const col = o.col, dark = o.dark, hy = -46 + bob;
    // 尾巴
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-18, hy - 16); ctx.quadraticCurveTo(-70, hy - 18 + wag * 0.4, -118, hy - 10 + wag); ctx.quadraticCurveTo(-70, hy + 2, -14, hy + 10); ctx.fill();
    if (o.sail) { ctx.fillStyle = o.sail; ctx.beginPath(); ctx.moveTo(-38, hy - 12); for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.lineTo(mix(-38, 36, u), hy - 18 - Math.sin(u * Math.PI) * 62 - (i % 2) * 3); } ctx.lineTo(36, hy - 16); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 2; for (let i = 1; i < 8; i++) { const u = i / 8; ctx.beginPath(); ctx.moveTo(mix(-38, 36, u), hy - 14); ctx.lineTo(mix(-38, 36, u), hy - 16 - Math.sin(u * Math.PI) * 58); ctx.stroke(); } }
    legPair(-2, hy + 4, 44 - bob, o.legW || 12, col, dark, ph, o.walk ? 1 : 0);
    // 身體
    ctx.fillStyle = col; ell(0, hy, 42, 22, -0.12);
    ctx.fillStyle = o.belly || 'rgba(255,255,255,.18)'; ell(6, hy + 9, 30, 10, -0.12);
    // 脖子和頭
    const nx = o.neck ? 70 : 46, ny = hy - (o.neck ? 52 : 30), hs = o.head || 1;
    ctx.strokeStyle = col; ctx.lineWidth = o.neck ? 14 : 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(24, hy - 8); ctx.quadraticCurveTo(nx - 18, ny + 14, nx, ny); ctx.stroke();
    ctx.fillStyle = col;
    if (o.snout) { ctx.beginPath(); ctx.moveTo(nx - 10, ny - 10); ctx.quadraticCurveTo(nx + 30, ny - 12, nx + 62, ny - 2); ctx.lineTo(nx + 62, ny + 4); ctx.quadraticCurveTo(nx + 28, ny + 8, nx - 8, ny + 12); ctx.fill(); line(nx + 6, ny + 3, nx + 58, ny + 1, 1.6, dark); for (let i = 0; i < 6; i++) line(nx + 14 + i * 8, ny + 2, nx + 14 + i * 8, ny + 6, 2, '#fff8e6'); eye(nx + 2, ny - 5, 3.2); }
    else {
      ell(nx + 12 * hs, ny, 24 * hs, 13 * hs, 0.08);
      ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(nx - 6 * hs, ny + 5 * hs); ctx.lineTo(nx + 34 * hs, ny + 4 * hs); ctx.lineTo(nx + 28 * hs, ny + 12 * hs); ctx.lineTo(nx - 2 * hs, ny + 12 * hs); ctx.fill();
      if (o.teeth) for (let i = 0; i < 5; i++) { ctx.fillStyle = '#fff8e6'; ctx.beginPath(); const tx = nx + (4 + i * 6) * hs; ctx.moveTo(tx, ny + 4 * hs); ctx.lineTo(tx + 2.5 * hs, ny + 8 * hs); ctx.lineTo(tx + 5 * hs, ny + 4 * hs); ctx.fill(); }
      if (o.horn) { ctx.fillStyle = o.horn; ctx.beginPath(); ctx.moveTo(nx + 4 * hs, ny - 10 * hs); ctx.lineTo(nx + 10 * hs, ny - 19 * hs); ctx.lineTo(nx + 14 * hs, ny - 9 * hs); ctx.fill(); }
      eye(nx + 8 * hs, ny - 4 * hs, 3 * Math.min(1.3, hs));
    }
    // 小手
    line(26, hy + 2, 36, hy + 12 + Math.sin(ph) * 2, o.arm || 5, dark);
    if (o.fluff) { ctx.strokeStyle = o.fluff; ctx.lineWidth = 2.2; for (let i = 0; i < 16; i++) { const u = i / 15, x = mix(-112, 40, u), y = u < 0.72 ? mix(hy - 12, hy - 22, u) : mix(hy - 22, ny - 10, (u - 0.72) / 0.28); ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x - 5, y - 8 - Math.sin(time * 3 + i) * 2); ctx.stroke(); } }
  }
  /** 四條腿、長脖子：o.up 腕龍（脖子朝上）、否則梁龍（脖子往前，尾巴超長） */
  function sauropod(o) {
    const ph = time * 1.2 + (o.ph || 0), sway = Math.sin(ph) * 3, col = o.col, dark = o.dark;
    const fl = o.up ? 72 : 58, bl = o.up ? 58 : 60, by = -fl - 10;
    // 尾巴
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-50, by - 12); ctx.quadraticCurveTo(-110, by - 2 + sway, o.up ? -140 : -210, by + (o.up ? 18 : 6) + sway * 2); ctx.quadraticCurveTo(-100, by + 18, -46, by + 20); ctx.fill();
    // 遠的兩條腿
    for (const [x, len] of [[34, fl], [-34, bl]]) line(x + 8, by + 6, x + 8 + Math.sin(ph + 1) * 3, 0, 15, dark);
    // 身體
    ctx.fillStyle = col; ell(0, by, 64, 34, o.up ? -0.12 : 0);
    // 脖子
    const hx = o.up ? 86 + sway : 160, hy = o.up ? by - 128 : by - 18 + sway;
    ctx.strokeStyle = col; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(40, by - 6); ctx.quadraticCurveTo(o.up ? 74 : 100, o.up ? by - 40 : by - 34, hx, hy); ctx.stroke();
    ctx.fillStyle = col; ell(hx + 10, hy - 2, 18, 10, o.up ? -0.25 : 0.1);
    if (o.up) ell(hx + 4, hy - 9, 9, 8);
    eye(hx + 8, hy - 5, 2.6);
    // 近的兩條腿
    for (const [x, len] of [[34, fl], [-34, bl]]) { line(x, by + 4, x + Math.sin(ph) * 3, 0, 17, col); ctx.fillStyle = dark; ell(x + Math.sin(ph) * 3, -2, 11, 4); }
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ell(4, by + 14, 46, 12);
  }
  function stego(o) {
    const ph = time * 1.3 + (o.ph || 0), col = o.col, dark = o.dark, by = -48;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-46, by - 8); ctx.quadraticCurveTo(-90, by - 6, -118, by + 6 + Math.sin(ph) * 4); ctx.quadraticCurveTo(-86, by + 14, -44, by + 18); ctx.fill();
    for (const [x, y, a] of [[-104, by + 2, -0.9], [-110, by + 6, -0.4], [-100, by + 12, 0.5], [-108, by + 14, 1]]) { ctx.fillStyle = '#efe2c2'; ctx.save(); ctx.translate(x, y + Math.sin(ph) * 3); ctx.rotate(a - 1.57); ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(0, -22); ctx.lineTo(3, 0); ctx.fill(); ctx.restore(); }
    line(30, by + 10, 32, 0, 14, dark); line(-30, by + 6, -28, 0, 16, dark);
    // 骨板（兩排交錯）
    for (let i = 0; i < 9; i++) { const u = i / 8, x = mix(-50, 40, u), top = by - 22 - Math.sin(u * Math.PI) * 18, h = 16 + Math.sin(u * Math.PI) * 18, side = i % 2; ctx.fillStyle = side ? o.plate : o.plate2; ctx.beginPath(); ctx.moveTo(x - 9, top + 12); ctx.lineTo(x + (side ? 3 : -3), top - h + 12); ctx.lineTo(x + 9, top + 12); ctx.fill(); }
    ctx.fillStyle = col; ell(0, by - 6, 58, 30, -0.05);
    ctx.beginPath(); ctx.moveTo(44, by - 4); ctx.quadraticCurveTo(64, by + 4, 74, by + 22); ctx.lineTo(62, by + 30); ctx.quadraticCurveTo(52, by + 14, 38, by + 12); ctx.fill();
    ell(74, by + 26, 13, 8, 0.4); eye(76, by + 22, 2.4);
    line(34, by + 10, 36 + Math.sin(ph) * 3, 0, 14, col); line(-26, by + 6, -24 + Math.sin(ph + 2) * 3, 0, 16, col);
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ell(2, by + 8, 40, 10);
  }
  function sauro(o) {
    const ph = time * 2 + (o.ph || 0), col = o.col, dark = o.dark, by = -34;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-46, by - 8); ctx.quadraticCurveTo(-100, by - 4 + Math.sin(ph) * 3, -140, by + 8); ctx.quadraticCurveTo(-96, by + 10, -44, by + 12); ctx.fill();
    line(36, by + 8, 38, 0, 11, dark); line(-30, by + 8, -28, 0, 12, dark);
    ctx.fillStyle = col; ell(0, by, 58, 17);
    ctx.beginPath(); ctx.moveTo(46, by - 12); ctx.quadraticCurveTo(80, by - 18, 104, by - 8); ctx.lineTo(104, by + 2); ctx.quadraticCurveTo(80, by + 10, 46, by + 10); ctx.fill();
    line(60, by + 1, 102, by - 3, 1.6, dark); eye(66, by - 9, 2.8);
    ctx.fillStyle = dark; for (let i = 0; i < 9; i++) ell(-50 + i * 12, by - 15, 4, 3);
    line(34, by + 8, 34 + Math.sin(ph) * 4, 0, 12, col); line(-34, by + 8, -34 + Math.sin(ph + 2) * 4, 0, 13, col);
  }
  /** 會拍翅膀的小傢伙：o.four 四隻翅膀（小盜龍）、o.teeth 有牙齒有爪（始祖鳥）、否則是今天的鳥 */
  function flyer(o) {
    const f = Math.sin(time * (o.four ? 2 : 9) + (o.ph || 0)), col = o.col;
    ctx.fillStyle = col;
    // 尾巴
    if (o.four || o.teeth) { ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-46, -6); ctx.lineTo(-48, 6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = o.accent; ctx.lineWidth = 1.5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-14 - i * 6, 0); ctx.lineTo(-18 - i * 6, -5 - (i % 2) * 2); ctx.stroke(); } }
    else { ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-22, -5); ctx.lineTo(-22, 5); ctx.fill(); }
    // 翅膀
    const wing = (dx, dy, span, up) => { ctx.fillStyle = o.accent; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.quadraticCurveTo(dx - span * 0.3, dy - span * up, dx - span * 0.6, dy - span * up * 0.9); ctx.lineTo(dx - span * 0.1, dy + 3); ctx.fill(); };
    if (o.four) { wing(6, -2, 34, 0.35); wing(-12, 4, 26, -0.25); }
    else wing(4, -2, o.teeth ? 30 : 22, 0.5 * f + 0.2);
    ctx.fillStyle = col; ell(0, 0, 13, 7, -0.1); ell(13, -4, 7, 6);
    ctx.fillStyle = o.teeth ? col : '#f2b134'; ctx.beginPath(); ctx.moveTo(18, -5); ctx.lineTo(28, -3); ctx.lineTo(18, -1); ctx.fill();
    if (o.teeth) { ctx.fillStyle = '#fff'; for (const x of [20, 23.5]) { ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x + 1, 0.5); ctx.lineTo(x + 2, -2); ctx.fill(); } line(6, 2, 10, 8, 1.6, '#3a2a20'); }
    eye(14, -6, 1.8);
  }
  /** 海裡的爬行動物：kind 'ichthy' 魚龍、'mosa' 滄龍、'plesio' 蛇頸龍（中心在 0,0） */
  function swimmer(kind, o) {
    const ph = time * 2.4 + (o.ph || 0), w = Math.sin(ph), col = o.col, dark = o.dark;
    if (kind === 'ichthy') {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(-68, -22 + w * 4); ctx.lineTo(-60, 0); ctx.lineTo(-68, 22 + w * 4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(10, -30); ctx.lineTo(18, -10); ctx.fill();
      ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(10, 8); ctx.lineTo(0, 24 + w * 3); ctx.lineTo(20, 10); ctx.fill(); ctx.beginPath(); ctx.moveTo(-26, 8); ctx.lineTo(-34, 18); ctx.lineTo(-18, 9); ctx.fill();
      ctx.fillStyle = col; ell(0, 0, 50, 15); ctx.beginPath(); ctx.moveTo(40, -6); ctx.lineTo(82, -1); ctx.lineTo(82, 2); ctx.lineTo(40, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ell(2, 7, 40, 6); eye(36, -3, 5);
    } else if (kind === 'mosa') {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-60, -6); ctx.quadraticCurveTo(-110, w * 8, -150, 4 + w * 10); ctx.lineTo(-150, 24 + w * 10); ctx.quadraticCurveTo(-120, 10, -60, 10); ctx.fill();
      ctx.fillStyle = dark; for (const [x, y, a] of [[40, 12, 0.6], [-40, 12, 0.7]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + w * 0.2); ell(-10, 8, 20, 6); ctx.restore(); }
      ctx.fillStyle = col; ell(0, 0, 74, 15);
      ctx.beginPath(); ctx.moveTo(60, -10); ctx.quadraticCurveTo(100, -14, 122, -3); ctx.lineTo(122, 4); ctx.quadraticCurveTo(96, 12, 60, 10); ctx.fill();
      line(70, 2, 118, 0, 1.8, dark); for (let i = 0; i < 6; i++) line(76 + i * 7, 1, 76 + i * 7, 5, 2, '#fff8e6');
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ell(0, 8, 60, 5); eye(82, -6, 3.4);
    } else {
      ctx.fillStyle = dark; for (const [x, y, a] of [[18, 10, 0.5], [-20, 10, 0.7]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + w * 0.35); ell(-12, 6, 22, 6); ctx.restore(); }
      ctx.fillStyle = col; ell(0, 0, 36, 15); ctx.beginPath(); ctx.moveTo(-32, -2); ctx.lineTo(-52, 2); ctx.lineTo(-32, 6); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(26, -4); ctx.quadraticCurveTo(52, -26 + w * 3, 72, -44 + w * 4); ctx.stroke();
      ctx.fillStyle = col; ell(78, -46 + w * 4, 10, 6); eye(80, -48 + w * 4, 2.2);
    }
  }
  function person(x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    line(-6, -30, -8, 0, 7, '#2b3b5c'); line(6, -30, 8, 0, 7, '#2b3b5c');
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-13, -66, 26, 40, 8); ctx.fill();
    line(-12, -58, -24, -40 + Math.sin(time * 3) * 4, 6, col); line(12, -58, 26, -76 + Math.sin(time * 3) * 6, 6, col);
    ctx.fillStyle = '#f1c9a0'; ell(0, -80, 12, 13); ctx.fillStyle = '#3a2a20'; ell(0, -88, 13, 7);
    ctx.restore();
  }
  /** 依照 id 畫一隻明星：x, y 腳底（海裡的是中心），s 大小，dir 方向 */
  function drawStar(id, x, y, s, dir = 1, walk = false) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    const P = {
      eorap: () => theropod({ col: '#d07a3c', dark: '#9a4f22', belly: '#f3c58a', head: 0.75, walk, ph: 1, legW: 9 }),
      sauro: () => sauro({ col: '#6f7a44', dark: '#48512a' }),
      plateo: () => theropod({ col: '#c99a46', dark: '#8a6526', neck: true, head: 0.6, walk, ph: 2 }),
      brachio: () => sauropod({ col: '#6e9a52', dark: '#4a6e36', up: true }),
      diplo: () => sauropod({ col: '#b67a45', dark: '#7a4e2a', up: false, ph: 2 }),
      stego: () => stego({ col: '#7c9a3e', dark: '#54702a', plate: '#e86a2c', plate2: '#c24e1e' }),
      allo: () => theropod({ col: '#b0744c', dark: '#7a4a2c', teeth: true, horn: '#7a4a2c', walk, ph: 3 }),
      archae: () => flyer({ col: '#5a4636', accent: '#2f2620', teeth: true }),
      yutyr: () => theropod({ col: '#c8935e', dark: '#8a5c34', teeth: true, fluff: '#ead1a6', head: 1.1, walk, ph: 4 }),
      micro: () => flyer({ col: '#2f3a5e', accent: '#4c6aa8', four: true, ph: 1 }),
      spino: () => theropod({ col: '#7d6a4a', dark: '#4f402a', sail: '#d8582e', snout: true, ph: 5 }),
      carcha: () => theropod({ col: '#9a6050', dark: '#683a2e', teeth: true, head: 1.2, walk, ph: 6 }),
      trex: () => theropod({ col: '#8a6446', dark: '#5a3e28', teeth: true, head: 1.45, arm: 3.5, walk, ph: 7, legW: 15 }),
      steno: () => swimmer('ichthy', { col: '#5d86a8', dark: '#3b5f80' }),
      mosa: () => swimmer('mosa', { col: '#4f7466', dark: '#2f5045' }),
      plesio: () => swimmer('plesio', { col: '#6f92a8', dark: '#486a80', ph: 2 }),
      bird: () => flyer({ col: '#3f6fb0', accent: '#2a4f86' }),
    };
    if (P[id]) P[id]();
    ctx.restore();
    if (id === 'human') person(x, y, s * 1.6, '#e2543a');
  }

  // ---------- 玩法一：時光機停哪一站？ ----------
  const WIN = { x0: -262, x1: 262, y0: -222, y1: 94 }, HZ = -26;
  const TRACK = { x0: -250, x1: 250, y: 168, h: 22 };
  const ageX = (age) => mix(TRACK.x0, TRACK.x1, (M.MAX - age) / M.MAX);
  const xAge = (x) => M.MAX - ((x - TRACK.x0) / (TRACK.x1 - TRACK.x0)) * M.MAX;
  const PCOL = { tri: '#a65ca8', jur: '#3f9a63', cre: '#2f8fbf', ceno: '#c99a2e' };
  const SCALE = { eorap: 0.55, sauro: 0.6, plateo: 0.72, brachio: 0.8, diplo: 0.55, stego: 0.62, allo: 0.6, yutyr: 0.72, carcha: 0.72, trex: 0.82, spino: 0.78, archae: 1.2, micro: 1.1, bird: 1.1, steno: 0.85, mosa: 0.62, plesio: 0.72, human: 0.55 };
  let cast = [];
  // 陸地上每位明星站的位置 [x, 腳底 y, 方向]
  const POS = { eorap: [10, 88, 1], sauro: [-165, 66, 1], plateo: [-110, 84, 1], brachio: [-150, 82, 1], diplo: [16, 46, -1], stego: [52, 92, 1], allo: [-232, 92, 1], yutyr: [-80, 86, 1], carcha: [-120, 86, 1], spino: [160, 18, -1], trex: [-100, 88, 1], human: [-40, 88, 1] };
  const starOf = (id) => (id === 'home' ? null : M.ticket(id).star);
  function buildCast(age, main) {
    const ids = M.residents(age).sort((a, b) => (b === main) - (a === main));
    const air = [[-30, -128], [70, -160], [-150, -172]], sea = [[188, 38], [214, -2]];
    const out = []; let ai = 0, si = 0;
    for (const id of ids) {
      const w = M.STARS[id].where; let p = null;
      if (w === 'air') p = [...air[ai++], 1];
      else if (w === 'sea') p = ids.includes('spino') ? [226, 64, 1] : [...sea[si++], 1];
      else p = POS[id];
      if (!p) continue;
      out.push({ id, x: p[0], y: p[1], s: SCALE[id], dir: p[2] || 1, from: (w === 'sea' || w === 'river') ? 1 : (p[0] < 0 ? -1 : 1), main: id === main });
    }
    return out;
  }
  // 大陸：每一塊在盤古大陸時（0）和今天（1）的位置，示意用
  const LANDS = [
    { p0: [-0.18, -0.32], p1: [-0.58, -0.38], r: [0.3, 0.2] },   // 北美
    { p0: [-0.16, 0.22], p1: [-0.38, 0.36], r: [0.16, 0.26] },    // 南美
    { p0: [0.28, -0.36], p1: [0.4, -0.42], r: [0.38, 0.2] },      // 歐亞
    { p0: [0.06, 0.02], p1: [0.06, 0.12], r: [0.2, 0.26] },       // 非洲
    { p0: [0.2, 0.3], p1: [0.4, 0.02], r: [0.08, 0.1] },          // 印度
    { p0: [0.24, 0.56], p1: [0.74, 0.46], r: [0.14, 0.1] },       // 澳洲
    { p0: [0.02, 0.58], p1: [0.1, 0.84], r: [0.26, 0.1] },        // 南極
  ];
  function miniMap(x, y, w, h, age) {
    const f = Math.pow(M.drift(age), 1.15);
    ctx.fillStyle = 'rgba(10,30,55,.82)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 6); ctx.clip();
    ctx.fillStyle = '#2b6e9e'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lerpCol([[250, '#c9a063'], [150, '#8fae5f'], [0, '#7cb85a']], age);
    for (const l of LANDS) { const cx = x + w / 2 + mix(l.p0[0], l.p1[0], f) * w * 0.5, cy = y + h / 2 + mix(l.p0[1], l.p1[1], f) * h * 0.5; ell(cx, cy, l.r[0] * w * 0.5, l.r[1] * h * 0.5); }
    ctx.restore();
    label(L(PERIOD[M.periodOf(age).id].map), x + w / 2, y + h + 10, { size: 11, color: '#e8f4ff' });
  }
  function plant(kind, x, y, s, age) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const sw = Math.sin(time * 1.1 + x) * 2;
    if (kind === 'conifer') { line(0, 0, 0, -70, 6, '#6b4a2e'); ctx.fillStyle = lerpCol([[250, '#4f6b3a'], [0, '#2f6b3f']], age); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-22 + i * 4, -20 - i * 16); ctx.lineTo(sw, -52 - i * 16); ctx.lineTo(22 - i * 4, -20 - i * 16); ctx.fill(); } }
    else if (kind === 'fern') { ctx.strokeStyle = '#4f8f3a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 8, -18, i * 16 + sw, -26 + Math.abs(i) * 6); ctx.stroke(); } }
    else if (kind === 'cycad') { line(0, 0, 0, -22, 8, '#7a5a34'); ctx.strokeStyle = '#5f9a3e'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(i * 8, -40, i * 14 + sw, -30 + Math.abs(i) * 3); ctx.stroke(); } }
    else if (kind === 'flower') { line(0, 0, sw, -18, 2, '#4f8f3a'); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; ctx.fillStyle = '#f2a3c2'; ell(sw + Math.cos(a) * 4, -18 + Math.sin(a) * 4, 3.2, 3.2); } ctx.fillStyle = '#ffd45a'; ell(sw, -18, 2.4, 2.4); }
    else if (kind === 'tree') { line(0, 0, 0, -50, 7, '#6b4a2e'); ctx.fillStyle = '#4c9a46'; ell(sw, -64, 28, 22); ell(-14 + sw, -52, 18, 14); ell(14 + sw, -54, 18, 14); }
    else if (kind === 'grass') { ctx.strokeStyle = '#6fb34a'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 3, 0); ctx.lineTo(i * 4 + sw, -12 - Math.abs(i)); ctx.stroke(); } }
    ctx.restore();
  }
  function drawScene(age) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0, 22); ctx.clip();
    const sky = ctx.createLinearGradient(0, WIN.y0, 0, HZ);
    sky.addColorStop(0, lerpCol([[250, '#f0a65e'], [200, '#e9b46e'], [150, '#7fc4e4'], [100, '#73bce8'], [60, '#6fb6ea'], [0, '#6ab0f0']], age));
    sky.addColorStop(1, lerpCol([[250, '#fde0b2'], [150, '#e4f4ea'], [0, '#e9f6ff']], age));
    ctx.fillStyle = sky; ctx.fillRect(WIN.x0, WIN.y0, 600, 400);
    // 太陽、雲
    ctx.fillStyle = 'rgba(255,240,180,.9)'; ell(-190, -176, 22, 22);
    ctx.fillStyle = 'rgba(255,255,255,.78)';
    for (const [x0, y, w] of [[-120, -196, 60], [120, -184, 76], [10, -206, 48]]) { const cx = ((x0 + time * 6 + 900) % 600) - 300; ell(cx, y, w * 0.5, 10); ell(cx - w * 0.2, y + 5, w * 0.32, 8); }
    // 遠方的山、火山（遼寧那一站）
    ctx.fillStyle = lerpCol([[250, '#c98f63'], [150, '#7f9f8a'], [0, '#86a6b8']], age);
    ctx.beginPath(); ctx.moveTo(WIN.x0, HZ); for (let x = WIN.x0; x <= WIN.x1; x += 24) ctx.lineTo(x, HZ - 26 - 18 * Math.sin(x * 0.02 + 1) - 10 * Math.sin(x * 0.05)); ctx.lineTo(WIN.x1, HZ); ctx.fill();
    if (age >= 115 && age <= 135) {
      ctx.fillStyle = '#6b5a52'; ctx.beginPath(); ctx.moveTo(30, HZ); ctx.lineTo(78, HZ - 78); ctx.lineTo(98, HZ - 78); ctx.lineTo(150, HZ); ctx.fill();
      for (let i = 0; i < 6; i++) { const f = (time * 0.25 + i / 6) % 1; ctx.fillStyle = `rgba(90,86,92,${0.55 * (1 - f)})`; ell(88 + f * 40, HZ - 86 - f * 90, 12 + f * 26, 10 + f * 18); }
    }
    // 地面
    ctx.fillStyle = lerpCol([[250, '#d0a066'], [200, '#b9a560'], [150, '#7fa858'], [66, '#73a556'], [0, '#7dbb58']], age);
    ctx.fillRect(WIN.x0, HZ, 600, 200);
    ctx.fillStyle = 'rgba(0,0,0,.06)'; for (const [x, y, r] of [[-200, 20, 40], [-60, 50, 60], [60, 10, 30]]) ell(x, y, r, r * 0.25);
    // 植物：什麼年代長什麼（示意）
    for (const [x, s] of [[-238, 0.9], [-96, 1.1], [-40, 0.8], [40, 1]]) plant(age <= 60 ? 'tree' : 'conifer', x, HZ + 6, s, age);
    if (age > 66) for (const [x, s] of [[-200, 0.9], [-70, 0.8], [96, 0.9]]) plant('cycad', x, HZ + 30, s, age);
    for (const [x, y] of [[-250, 70], [-120, 90], [10, 92], [80, 60], [-180, 40]]) plant('fern', x, y, 1, age);
    if (age <= 125) for (const [x, y] of [[-216, 60], [-140, 76], [-26, 84], [40, 74], [-90, 52], [64, 92]]) plant('flower', x, y, 1, age);
    if (age <= 30) for (let x = -250; x < 100; x += 28) plant('grass', x + (x % 3) * 4, 64 + (x % 5) * 5, 1, age);
    // 海（右邊）
    const sea = ctx.createLinearGradient(0, HZ, 0, WIN.y1);
    sea.addColorStop(0, age >= 90 && age <= 105 ? '#4f8fa0' : '#3c94c8'); sea.addColorStop(1, age >= 90 && age <= 105 ? '#2c5c66' : '#16507e');
    ctx.fillStyle = sea; ctx.beginPath(); ctx.moveTo(118, HZ + 4); ctx.lineTo(WIN.x1, HZ + 4); ctx.lineTo(WIN.x1, WIN.y1); ctx.lineTo(96, WIN.y1); ctx.quadraticCurveTo(104, 30, 118, HZ + 4); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 118; x <= WIN.x1; x += 10) ctx.lineTo(x, HZ + 4 + 1.6 * Math.sin(x * 0.08 + time * 2)); ctx.stroke();
    // 住在這裡的明星
    const showCast = tt.landed !== null && tt.age === tt.landed && tt.stage !== 'warp';
    if (showCast) {
      const a = reduce ? 1 : ease(tt.arriveT / 1.1);
      const order = [...cast].sort((p, q) => p.y - q.y), wet = (c) => ['sea', 'river'].includes(M.STARS[c.id].where), off = (c) => (reduce ? 0 : (1 - a) * (wet(c) ? 200 : 340) * c.from);
      ctx.fillStyle = 'rgba(30,40,20,.2)'; for (const c of order) if (M.STARS[c.id].where === 'land') ell(c.x + off(c) + (c.id === 'brachio' ? 0 : 0), c.y + 1, 70 * c.s, 9 * c.s);
      inked(() => { for (const c of order) drawStar(c.id, c.x + off(c), c.y, c.s, c.dir, a < 1); });
      // 前面一層半透明的水，蓋住泡在水裡的部分
      ctx.fillStyle = 'rgba(40,120,175,.42)'; ctx.beginPath(); ctx.moveTo(118, HZ + 4); ctx.lineTo(WIN.x1, HZ + 4); ctx.lineTo(WIN.x1, WIN.y1); ctx.lineTo(96, WIN.y1); ctx.quadraticCurveTo(104, 30, 118, HZ + 4); ctx.fill();
      if (a > 0.9) for (const c of cast) {
        const w = M.STARS[c.id].where, top = w === 'air' ? c.y - 26 : w === 'sea' ? c.y - 34 : w === 'river' ? c.y - 100 : c.y - (c.id === 'brachio' ? 214 : c.id === 'diplo' ? 112 : c.id === 'human' ? 150 : 118) * c.s;
        label(`${STAR[c.id].ico} ${L(STAR[c.id].short)}${c.main ? ' ★' : ''}`, c.x + (c.id === 'brachio' ? 50 : c.id === 'diplo' ? -40 : 0), Math.max(WIN.y0 + 14, top), { size: c.main ? 14 : 12, color: c.main ? '#ffe9a8' : '#ffffff' });
      }
    } else {
      // 還沒到：模模糊糊的問號
      ctx.fillStyle = 'rgba(255,255,255,.16)'; ell(-40, 40, 70, 30);
      label('？', -40, 36, { size: 30, color: 'rgba(255,255,255,.75)' });
    }
    ctx.restore();
    miniMap(WIN.x0 + 12, WIN.y0 + 12, 104, 60, age);
    label(age <= 0 ? T('今天', 'Today') : L(PERIOD[M.periodOf(age).id].name), 0, WIN.y0 + 20, { size: 17, color: '#fff6dc' });
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0, 22); ctx.stroke();
  }
  function drawWarp() {
    const t = tt.warpT;
    ctx.save(); ctx.beginPath(); ctx.roundRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0, 22); ctx.clip();
    ctx.fillStyle = '#0b0f2a'; ctx.fillRect(WIN.x0, WIN.y0, 600, 400);
    const cx = 0, cy = -64;
    for (let i = 0; i < 14; i++) {
      const k = ((i / 14 + t * 1.4) % 1), r = 8 + k * k * 320;
      ctx.strokeStyle = `hsla(${(i * 37 + t * 400) % 360},90%,65%,${0.85 * (1 - k * 0.6)})`; ctx.lineWidth = 2 + k * 10;
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.62, t * 2 + i * 0.3, 0, 7); ctx.stroke();
    }
    ctx.font = '700 18px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 10; i++) { const a = i * 0.63 + t * 5, k = (t * 1.6 + i / 10) % 1; ctx.globalAlpha = 1 - k; ctx.fillText(['🕰️', '⏳', '🦖', '🌋', '🦕', '⭐'][i % 6], cx + Math.cos(a) * k * 260, cy + Math.sin(a) * k * 150); }
    ctx.globalAlpha = 1; ctx.restore();
    label(`${ma(Math.round(mix(tt.from, tt.dest, ease(t / 1.3))))}`, 0, -64, { size: 26, color: '#fff6dc' });
  }
  function drawDash() {
    ctx.fillStyle = '#13213a'; ctx.beginPath(); ctx.roundRect(WIN.x0, 102, WIN.x1 - WIN.x0, 128, 18); ctx.fill();
    // 年代色帶
    for (const p of M.PERIODS) {
      const a = ageX(Math.min(p.from, M.MAX + 2)), b = ageX(p.to);
      ctx.fillStyle = PCOL[p.id]; ctx.beginPath(); ctx.roundRect(a, TRACK.y - TRACK.h / 2, b - a, TRACK.h, p.id === 'tri' ? [10, 0, 0, 10] : p.id === 'ceno' ? [0, 10, 10, 0] : 0); ctx.fill();
      label(L(PERIOD[p.id].name), (a + b) / 2, TRACK.y, { size: 11.5, color: '#fff' });
    }
    // 刻度
    for (const [age, zh, en] of [[250, '2億5千萬', '250M'], [200, '2億', '200M'], [150, '1億5千萬', '150M'], [100, '1億', '100M'], [50, '5千萬', '50M'], [0, '今天', 'Today']]) {
      line(ageX(age), TRACK.y + 12, ageX(age), TRACK.y + 18, 2, '#8ba4c0');
      label(T(zh, en), ageX(age), TRACK.y + 29, { size: 11, color: '#c6d6e8', align: age === 250 ? 'left' : age === 0 ? 'right' : 'center' });
    }
    // 蓋好章的明星
    const seen = {};
    if (!['ruler', 'home'].includes(tt.stage)) for (const k of stamps) { if (k === 'home') continue; const at = M.snap(k === 'trex' ? 66 : M.ticket(k).at), n = seen[at] = (seen[at] || 0) + 1; ctx.font = '13px system-ui'; ctx.textAlign = 'center'; ctx.fillText(STAR[starOf(k)].ico, ageX(at), TRACK.y - 16 - (n - 1) * 13); }
    if (tt.stage === 'ruler' || tt.stage === 'home' && stamps.includes('trex')) {
      const br = (a0, a1, y, ly, col, txt) => { const x0 = ageX(a0), x1 = ageX(a1); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y + 8); ctx.lineTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1, y + 8); ctx.stroke(); line((x0 + x1) / 2, y, (x0 + x1) / 2, ly + 7, 1.5, col); label(txt, (x0 + x1) / 2, ly, { size: 13, color: col }); };
      br(M.STARS.stego.lived[1], M.STARS.trex.lived[0], 146, 114, '#ffb36b', `🦕↔🦖 ${ma(M.gapStegoTrex(), '')}`);
      br(M.STARS.trex.lived[1], 0, 146, 132, '#9fe3b4', `🦖↔🧒 ${ma(M.gapTrexNow(), '')}`);
      return;
    }
    // 時光機
    const px = ageX(tt.age), x = clamp(px, -232, 232), y = 140, glow = 0.5 + 0.5 * Math.sin(time * 4);
    ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.moveTo(px - 7, y + 14); ctx.lineTo(px + 7, y + 14); ctx.lineTo(px, y + 22); ctx.fill();
    ctx.shadowColor = '#ffd36b'; ctx.shadowBlur = 8 + glow * 10;
    ctx.fillStyle = '#e9eef6'; ctx.beginPath(); ctx.roundRect(x - 26, y - 14, 52, 28, 14); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#6fd0e8'; ell(x - 6, y - 2, 9, 8); ctx.fillStyle = '#e2543a'; ctx.beginPath(); ctx.roundRect(x + 6, y - 6, 14, 12, 4); ctx.fill();
    ctx.strokeStyle = '#8a97aa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - 26, y - 14, 52, 28, 14); ctx.stroke();
    label(ma(tt.age), x, 116, { size: 15, color: '#fff6dc' });
    if (!tt.dragged && tt.stage === 'dial') { const k = (time * 0.7) % 1; ctx.globalAlpha = Math.sin(k * Math.PI); ctx.font = '30px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', x + 10 + k * 60, y + 34); ctx.globalAlpha = 1; }
  }
  function drawTime() {
    screen(); ctx.fillStyle = '#0b1424'; ctx.fillRect(0, 0, cw, ch); world();
    if (tt.stage === 'warp') drawWarp(); else drawScene(tt.shown);
    drawDash();
  }
  function stepTime(dt) {
    if (tt.stage === 'warp') { tt.warpT += dt; if (tt.warpT > (reduce ? 0.35 : 1.3)) land(); return; }
    tt.arriveT += dt;
    tt.shown += (tt.age - tt.shown) * Math.min(1, dt * 10);
    if (Math.abs(tt.shown - tt.age) < 0.3) tt.shown = tt.age;
  }
  function setAge(age, quiet) {
    if (!['dial', 'stamp'].includes(tt.stage)) return;
    const a = M.snap(age);
    if (a === tt.age) return;
    if (tt.stage === 'stamp') { tt.stage = 'dial'; tt.fresh = false; }
    tt.age = a; tt.dragged = true;
    if (!quiet) tone('sine', 300 + (M.MAX - a) * 3, 300 + (M.MAX - a) * 3, 0.05, 0.05);
    updateTalk();
  }
  function travel() {
    if (tt.stage !== 'dial') return;
    ac(); tt.from = tt.landed ?? M.MAX; tt.dest = tt.age; tt.stage = 'warp'; tt.warpT = 0; tt.verdict = null;
    burst('bandpass', 300, 2600, 1.2, 0.5, 0, 2); tone('sawtooth', 120, 900, 1.1, 0.06); tone('sine', 1600, 400, 1.2, 0.05, 0.1);
    renderPanel();
  }
  function land() {
    tt.landed = tt.dest; tt.age = tt.dest; tt.shown = tt.dest; tt.arriveT = 0;
    if (tt.ticket === 'home') {
      cast = buildCast(0, 'bird'); tt.stage = 'home';
      if (!stamps.includes('home')) { stamps.push('home'); save('kidsci-dinotime-stamps', stamps); }
      ding(); floatText(T('回到今天！', 'Back to today!'), 0, -120); renderPanel(); return;
    }
    const star = starOf(tt.ticket);
    cast = buildCast(tt.landed, star);
    tt.verdict = M.judge(tt.ticket, tt.landed);
    if (tt.verdict.ok) {
      tt.fresh = !stamps.includes(tt.ticket);
      if (tt.fresh) { stamps.push(tt.ticket); save('kidsci-dinotime-stamps', stamps); }
      tt.stage = tt.ticket === 'trex' ? 'ruler' : 'stamp';
      boom(0.3); setTimeout(ding, 250); floatText(T('找到了！', 'Found it!'), 0, -110);
    } else {
      tt.stage = 'dial';
      tone('sine', 340, 200, 0.4, 0.12); if (!reduce) shake = 0.15;
      floatText(tt.verdict.kind === 'early' ? T('太早了！', 'Too early!') : T('太晚了！', 'Too late!'), 0, -110);
    }
    renderPanel();
  }
  function pickTicket(id) {
    if (tt.stage === 'warp') return;
    if (id === 'trex' && !sevenDone()) { tt.note = 'locked'; updateTalk(true); return; }
    ac(); pop(560, 0.08);
    tt.ticket = id; tt.verdict = null; tt.fresh = false; tt.note = '';
    tt.stage = id === 'trex' && !tt.guess ? 'trexq' : 'dial';
    renderPanel();
  }
  function guessTrex(g) { if (tt.stage !== 'trexq') return; ac(); tt.guess = g; tt.stage = 'dial'; pop(620, 0.1); renderPanel(); }
  function goHome() { if (!['ruler', 'stamp', 'dial'].includes(tt.stage)) return; tt.ticket = 'home'; tt.age = 0; tt.stage = 'dial'; travel(); }
  function nextTicket() { const k = firstOpen(); if (stamps.includes(k)) return; pickTicket(k); }
  function resetTrip() { stamps = []; save('kidsci-dinotime-stamps', stamps); Object.assign(tt, { ticket: 't2', age: M.MAX, shown: M.MAX, stage: 'dial', landed: null, verdict: null, guess: null, fresh: false, dragged: false }); cast = []; renderPanel(); }

  // ---------- 玩法二：恐龍超能力實驗室 ----------
  function labBackdrop(top, bottom) {
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
  }
  // 空氣骨頭：腕龍的脖子分成 8 節，點一節換成有空氣的骨頭
  const SH = [-105, 22], SEG = 30, REST = 0.26, TOP = 0.94;
  const segAt = (i, ang) => [SH[0] + Math.cos(ang) * SEG * (i + 0.5), SH[1] - Math.sin(ang) * SEG * (i + 0.5)];
  function drawNeck() {
    const n = lab.neck;
    labBackdrop('#8fd0ef', '#e3f4ea');
    ctx.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, y, w] of [[-220, -190, 70], [200, -120, 60]]) { const cx = ((x + time * 5 + 900) % 700) - 350; ell(cx, y, w * 0.5, 11); }
    ctx.fillStyle = '#86b860'; ctx.fillRect(-500, 150, 1000, 200);
    ctx.fillStyle = '#6f9e4c'; ctx.fillRect(-500, 150, 1000, 8);
    // 樹：低的葉子都吃光了，只剩樹頂
    line(170, 150, 165, -150, 26, '#7a5432'); line(167, -40, 220, -90, 10, '#7a5432'); line(166, -90, 110, -150, 10, '#7a5432');
    const leaf = n.result === 'win' ? '#5fa84a' : '#4f9a3e';
    ctx.fillStyle = leaf; for (const [x, y, r] of [[160, -196, 58], [84, -206, 44], [222, -164, 46], [118, -176, 40]]) ell(x + Math.sin(time + x) * 2, y, r, r * 0.8);
    ctx.fillStyle = '#7cc25a'; for (const [x, y, r] of [[146, -214, 22], [96, -222, 16], [206, -180, 18]]) ell(x, y, r, r * 0.7);
    label(T('🍃 樹頂的嫩葉', '🍃 Fresh leaves at the top'), 168, -240 + 20, { size: 12.5, color: '#f3fff0' });
    // 身體
    const col = '#6e9a52', dark = '#4a6e36';
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-230, 40); ctx.quadraticCurveTo(-300, 40, -330, 110); ctx.quadraticCurveTo(-280, 80, -220, 80); ctx.fill();
    line(-222, 70, -224, 150, 22, dark); line(-128, 60, -126, 150, 22, dark);
    ctx.fillStyle = col; ell(-172, 52, 92, 50, -0.14);
    // 脖子（透骨鏡：看得到裡面的骨頭）
    const ang = n.ang + (n.trying && neckLiftNow() < 1 ? Math.sin(time * 30) * 0.012 : 0);
    const end = segAt(M.NECK - 0.5, ang);
    ctx.strokeStyle = 'rgba(110,154,82,.6)'; ctx.lineWidth = 40; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(SH[0] - 20, SH[1] + 14); ctx.lineTo(...end); ctx.stroke();
    ctx.strokeStyle = 'rgba(93,114,72,.6)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    const nx = -Math.sin(ang), ny = -Math.cos(ang);
    for (const sgn of [1, -1]) { ctx.beginPath(); ctx.moveTo(SH[0] - 20 + nx * 20 * sgn, SH[1] + 14 + ny * 20 * sgn); ctx.lineTo(end[0] + nx * 20 * sgn, end[1] + ny * 20 * sgn); ctx.stroke(); }
    ctx.setLineDash([]);
    for (let i = 0; i < M.NECK; i++) {
      const [x, y] = segAt(i, ang), air = n.air[i];
      ctx.save(); ctx.translate(x, y); ctx.rotate(-ang);
      if (air) { ctx.fillStyle = 'rgba(160,215,245,.75)'; const pulse = 1 + 0.12 * Math.sin(time * 3 + i); ell(0, -17, 9 * pulse, 6 * pulse); ell(0, 17, 8 * pulse, 5 * pulse); }
      ctx.fillStyle = air ? '#fbf5e8' : '#eadfc4'; ctx.strokeStyle = air ? '#7cbfe0' : '#a8966f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-12, -9, 24, 18, 6); ctx.fill(); ctx.stroke();
      if (air) { ctx.fillStyle = '#9fd3ee'; ell(-5, -2, 3.6, 3); ell(4, 2, 3.2, 3); ell(-1, 5, 2.4, 2); ell(6, -4, 2.2, 2); }
      else { ctx.fillStyle = '#c9b78e'; ell(0, 0, 7, 3.4); }
      ctx.restore();
    }
    // 頭
    const hx = end[0] + Math.cos(ang) * 22, hy = end[1] - Math.sin(ang) * 22;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-ang * 0.35);
    ctx.fillStyle = col; ell(4, 0, 22, 12); ell(-2, -9, 11, 10); eye(2, -7, 3);
    if (n.result === 'win') { ctx.fillStyle = '#5fa84a'; ell(26, 2, 8, 4); }
    ctx.restore();
    // 抬到樹頂了：葉子掉下來
    if (n.result === 'win') for (let i = 0; i < 6; i++) { const f = (time * 0.5 + i / 6) % 1; ctx.fillStyle = `rgba(95,168,74,${1 - f})`; ell(hx + 10 + Math.sin(i * 3 + f * 6) * 20, hy + 10 + f * 120, 5, 3); }
    // 骨頭上的號碼（讓小朋友知道可以點）
    if (!n.trying && n.result !== 'win') for (let i = 0; i < M.NECK; i++) { const [x, y] = segAt(i, ang); label(String(i + 1), x + nx * -30, y + ny * -30, { size: 11.5, color: n.air[i] ? '#bfe9ff' : '#fff6dc' }); }
    label(T('🔍 透骨鏡：看得到脖子裡的骨頭', '🔍 X-ray scope: see the bones inside the neck'), -150, 186, { size: 12.5, color: '#21401c', outline: 'rgba(255,255,255,.75)' });
    if (!n.air.some(Boolean) && !n.trying) { const [x, y] = segAt(6, ang), k = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(k * Math.PI); ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', x + 8, y + 40 - k * 12); ctx.globalAlpha = 1; }
  }
  const neckLiftNow = () => M.neckLift(lab.neck.air);
  function stepNeck(dt) {
    const n = lab.neck;
    let target = REST;
    if (n.trying) {
      n.t += dt; const f = neckLiftNow();
      target = mix(0.04, TOP, f);
      if (n.t > 1.6) {
        n.trying = false; n.result = f >= 1 ? 'win' : 'fail';
        if (n.result === 'win') { const fresh = mark('neck'); ding(); floatText(T('吃到了！', 'Got the leaves!'), 60, -200); if (fresh) setTimeout(() => boom(0.25), 300); }
        else { tone('sine', 260, 150, 0.45, 0.14); floatText(f > 0.6 ? T('差一點！', 'So close!') : T('太重了！', 'Too heavy!'), -20, -80); }
        renderPanel();
      }
    } else if (n.result === 'win') target = TOP;
    n.ang += (target - n.ang) * Math.min(1, dt * (n.trying ? 2.2 : 3));
  }
  function toggleBone(i) {
    const n = lab.neck; if (n.trying || i < 0 || i >= M.NECK) return;
    ac(); n.air[i] = !n.air[i]; n.result = null; pop(n.air[i] ? 760 : 420, 0.08); renderPanel();
  }
  function liftNeck() {
    const n = lab.neck; if (n.trying) return;
    ac(); n.trying = true; n.t = 0; n.result = null; n.tries++;
    tone('sawtooth', 90, 140, 1.2, 0.05); renderPanel();
  }

  // 棘龍之謎：證據卡放到哪一邊
  const curEvid = () => lab.spino.order.find((id) => !lab.spino.placed.includes(id));
  const HL = { bone: [6, -26], tail: [-88, -50], feet: [8, -4], sail: [0, -98], neck: [52, -80], teeth: [104, -78] };
  function heron(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    line(-4, 0, -2, -40, 3, '#3b3b3b'); line(4, 0, 2, -40, 3, '#3b3b3b');
    ctx.fillStyle = '#f2f2ee'; ell(0, -50, 20, 11, -0.3);
    ctx.strokeStyle = '#f2f2ee'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(12, -56); ctx.quadraticCurveTo(26, -70, 14, -84); ctx.quadraticCurveTo(6, -96, 18, -100); ctx.stroke();
    ctx.fillStyle = '#e8b34a'; ctx.beginPath(); ctx.moveTo(20, -103); ctx.lineTo(44, -98); ctx.lineTo(20, -96); ctx.fill(); eye(19, -101, 1.8);
    ctx.restore();
  }
  function drawSpino() {
    const sp = lab.spino;
    labBackdrop('#f3c98a', '#fbe8c4');
    ctx.fillStyle = '#d9a86a'; ctx.beginPath(); ctx.moveTo(-400, -20); for (let x = -400; x <= 400; x += 30) ctx.lineTo(x, -40 - 14 * Math.sin(x * 0.015)); ctx.lineTo(400, -20); ctx.fill();
    // 河：左邊深、右邊淺
    const g = ctx.createLinearGradient(-300, 0, 300, 0); g.addColorStop(0, '#1f5b7a'); g.addColorStop(0.55, '#3c86a0'); g.addColorStop(1, '#79b9b8');
    ctx.fillStyle = g; ctx.fillRect(-400, -14, 800, 300);
    ctx.fillStyle = '#e0c48a'; ctx.beginPath(); ctx.moveTo(40, 220); ctx.quadraticCurveTo(160, 60, 400, 50); ctx.lineTo(400, 220); ctx.fill();
    // 深水裡游過的大魚
    const fx = ((time * 30) % 700) - 350; ctx.fillStyle = 'rgba(20,50,60,.55)'; ell(fx, 120, 34, 10); ctx.beginPath(); ctx.moveTo(fx - 30, 120); ctx.lineTo(fx - 48, 110); ctx.lineTo(fx - 48, 130); ctx.fill();
    sp.bal += (M.balance(sp.placed) - sp.bal) * 0.06;
    const k = (sp.bal + 1) / 2, x = mix(-150, 130, k), y = mix(150, 96, k) + Math.sin(time * 1.2) * 3;
    const sh = sp.shake > 0 ? Math.sin(time * 60) * 4 * sp.shake : 0;
    inked(() => { drawStar('spino', x + sh, y, 1.25, 1); heron(228, 66, 0.75); });
    // 前面一層水
    ctx.fillStyle = 'rgba(40,110,140,.48)'; ctx.fillRect(-400, -14, 800, 300);
    ctx.fillStyle = 'rgba(224,196,138,.6)'; ctx.beginPath(); ctx.moveTo(40, 220); ctx.quadraticCurveTo(160, 60, 400, 50); ctx.lineTo(400, 220); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); for (let xx = -320; xx <= 320; xx += 10) ctx.lineTo(xx, -14 + 1.8 * Math.sin(xx * 0.07 + time * 2)); ctx.stroke();
    // 證據的位置
    const id = curEvid();
    if (id && !sp.vote) { const [hx, hy] = HL[id], px = x + hx * 1.25, py = y + hy * 1.25, r = 24 + 4 * Math.sin(time * 5); ctx.strokeStyle = '#ffe36b'; ctx.lineWidth = 4; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); label(`${EVID[id].ico} ${L(EVID[id].name)}`, px, py - r - 12, { size: 13, color: '#fff3c4' }); }
    // 兩邊的牌子和放好的證據
    for (const [side, sx0] of [['dive', -205], ['wade', 205]]) {
      ctx.fillStyle = side === 'dive' ? '#1d4f6e' : '#7a5a2e'; ctx.beginPath(); ctx.roundRect(sx0 - 80, -182, 160, 34, 12); ctx.fill();
      label(L(SIDE[side]), sx0, -165, { size: 15, color: '#fff' });
      const got = sp.placed.filter((p) => M.evidence(p).side === side);
      ctx.font = '22px system-ui'; ctx.textAlign = 'center'; got.forEach((p, i) => ctx.fillText(EVID[p].ico, sx0 - (got.length - 1) * 15 + i * 30, -122));
    }
    const both = sp.placed.filter((p) => M.evidence(p).side === 'both');
    if (both.length) { ctx.font = '22px system-ui'; ctx.textAlign = 'center'; ctx.fillText(`🤝${both.map((p) => EVID[p].ico).join('')}`, 0, -158); }
    label(T('深水', 'Deep water'), -230, 190, { size: 12, color: '#d6f0ff' }); label(T('淺水', 'Shallows'), 230, 190, { size: 12, color: '#5a3f1a', outline: 'rgba(255,240,210,.8)' });
    if (sp.vote) label(T('🗣️ 科學家還在吵！', '🗣️ Scientists are still arguing!'), 0, -96, { size: 18, color: '#fff3c4' });
  }
  function stepSpino(dt) { lab.spino.shake = Math.max(0, lab.spino.shake - dt * 2); }
  function placeCard(side) {
    const sp = lab.spino, id = curEvid(); if (!id || sp.vote) return;
    ac();
    if (M.evidence(id).side === side) { sp.placed.push(id); sp.wrong = null; ding(); floatText(L(SIDE[side]), side === 'dive' ? -200 : side === 'wade' ? 200 : 0, -120); }
    else { sp.wrong = { id, side }; sp.shake = 1; tone('square', 220, 150, 0.2, 0.1); }
    renderPanel();
  }
  function vote(v) {
    const sp = lab.spino; if (curEvid() || sp.vote) return;
    ac(); sp.vote = v; const fresh = mark('spino'); ding(); if (fresh) setTimeout(() => boom(0.25), 300); renderPanel();
  }
  function resetSpino() { Object.assign(lab.spino, { placed: [], wrong: null, vote: null }); renderPanel(); }

  // 魚龍生寶寶
  const MOM = [40, 10], MOMS = 2.6, CLO = [MOM[0] - 22 * MOMS, MOM[1] + 11 * MOMS], MV = [-0.88, 0.47], BS = 0.8, BL = 104 * 0.8;
  function babyPos() {
    const e = lab.egg, p = e.out;
    const [cx, cy] = [CLO[0] + MV[0] * (p - 0.5) * BL, CLO[1] + MV[1] * (p - 0.5) * BL];
    if (e.stage === 'swim' || e.stage === 'win' || (e.stage === 'fail' && e.pushes >= M.PUSHES)) {
      const out = [CLO[0] + MV[0] * 0.5 * BL, CLO[1] + MV[1] * 0.5 * BL];
      return [mix(out[0], -130, e.y), mix(out[1], -174, e.y)];
    }
    return [cx, cy];
  }
  function drawBaby(x, y, a, flip) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (flip) ctx.scale(-1, 1); ctx.scale(BS, BS);
    swimmer('ichthy', { col: '#7fa6c4', dark: '#557c9c', ph: 3 }); ctx.restore();
  }
  function drawEgg() {
    const e = lab.egg;
    labBackdrop('#3d9fd0', '#0f3d66');
    // 水面和光
    ctx.fillStyle = 'rgba(200,235,255,.35)'; ctx.fillRect(-400, -260, 800, 44);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let x = -340; x <= 340; x += 10) ctx.lineTo(x, -216 + 2 * Math.sin(x * 0.05 + time * 2)); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 5; i++) { const x = -260 + i * 130 + Math.sin(time * 0.5 + i) * 20; ctx.beginPath(); ctx.moveTo(x, -216); ctx.lineTo(x + 40, -216); ctx.lineTo(x - 20, 220); ctx.lineTo(x - 70, 220); ctx.fill(); }
    label(T('水面：在這裡才吸得到空氣', 'Surface: the only place to breathe'), 150, -230 + 4, { size: 12, color: '#eaf7ff' });
    // 媽媽
    const bob = Math.sin(time * 1.3) * 4;
    ctx.save(); ctx.translate(MOM[0], MOM[1] + bob); ctx.scale(MOMS, MOMS); swimmer('ichthy', { col: '#5d86a8', dark: '#3b5f80' }); ctx.restore();
    // 寶寶：媽媽身體外面的部分清楚、裡面的部分用透骨鏡看
    const [bx, by] = babyPos(), born = e.pushes >= M.PUSHES;
    const flip = e.way === 'head';
    const ang = born ? 1.0 + Math.sin(time * 6) * 0.08 : Math.atan2(-MV[1], -MV[0]);
    if (e.way) {
      ctx.save(); ctx.beginPath(); ctx.rect(-500, -500, 1000, 1000); ctx.ellipse(MOM[0], MOM[1] + bob, 50 * MOMS, 15 * MOMS, 0, 0, 7); ctx.clip('evenodd');
      drawBaby(bx, by + (born ? 0 : bob), ang, born || flip); ctx.restore();
      if (!born) { ctx.save(); ctx.beginPath(); ctx.ellipse(MOM[0], MOM[1] + bob, 50 * MOMS, 15 * MOMS, 0, 0, 7); ctx.clip(); ctx.globalAlpha = 0.45; drawBaby(bx, by + bob, ang, flip); ctx.restore(); }
    } else {
      ctx.save(); ctx.beginPath(); ctx.ellipse(MOM[0], MOM[1] + bob, 50 * MOMS, 15 * MOMS, 0, 0, 7); ctx.clip(); ctx.globalAlpha = 0.4; drawBaby(MOM[0] - 20, MOM[1] + bob + 4, 0, false); ctx.restore();
      label(T('肚子裡的寶寶', 'Baby inside'), MOM[0] - 20, MOM[1] + 52, { size: 12.5, color: '#eaf7ff' });
    }
    // 憋氣表
    if (e.way && e.stage !== 'win') {
      const f = clamp(e.air / M.AIR, 0, 1), holding = M.holdingBreath(e.way, e.pushes);
      const mx = born ? bx : CLO[0] - 40, my = (born ? by : CLO[1]) - 46;
      ctx.fillStyle = 'rgba(8,30,50,.7)'; ell(mx, my, 17, 17);
      ctx.strokeStyle = f > 0.4 ? '#9fe3ff' : '#ff6b5a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(mx, my, 13, -Math.PI / 2, -Math.PI / 2 + f * 6.283); ctx.stroke();
      label(holding ? '🫧' : '😌', mx, my, { size: 13 });
    }
    for (const b of e.bubbles) { ctx.strokeStyle = `rgba(255,255,255,${b.a})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.stroke(); }
    if (e.stage === 'win') label(T('噗！第一口空氣', 'Puff! The first breath'), bx, by - 34, { size: 15, color: '#fff3c4' });
  }
  function stepEgg(dt) {
    const e = lab.egg;
    e.out += (Math.min(1, e.pushes / M.PUSHES) - e.out) * Math.min(1, dt * 7);
    const want = e.stage === 'swim' || e.stage === 'win' ? e.swim / M.SWIM : e.y;
    e.y += (want - e.y) * Math.min(1, dt * 6);
    if ((e.stage === 'push' || e.stage === 'swim') && M.holdingBreath(e.way, e.pushes)) {
      e.air -= dt;
      if (e.air <= 0) { e.air = 0; e.stage = 'fail'; if (!e.tried.includes(e.way)) e.tried.push(e.way); tone('sine', 300, 140, 0.6, 0.14); if (!reduce) shake = 0.2; renderPanel(); }
    }
    for (const b of e.bubbles) { b.y -= dt * 60; b.a -= dt * 0.5; }
    e.bubbles = e.bubbles.filter((b) => b.a > 0);
    if (e.stage === 'win' && Math.random() < dt * 3) { const [bx, by] = babyPos(); e.bubbles.push({ x: bx + rnd(-10, 10), y: by - 10, r: rnd(3, 7), a: 0.9 }); }
  }
  function chooseWay(way) {
    const e = lab.egg; if (e.stage !== 'pick') return;
    ac(); Object.assign(e, { way, stage: 'push', pushes: 0, air: M.AIR, swim: 0, last: -9, out: 0, y: 0, note: '', bubbles: [] }); pop(600, 0.1); renderPanel();
  }
  function push() {
    const e = lab.egg; if (e.stage !== 'push') return;
    ac();
    if (time - e.last < M.COOLDOWN) { e.note = 'wait'; updateTalk(); return; }
    e.last = time; e.pushes++; e.note = ''; pop(300 + e.pushes * 60, 0.12);
    e.bubbles.push({ x: CLO[0], y: CLO[1], r: 5, a: 0.8 });
    if (e.pushes >= M.PUSHES) { e.stage = 'swim'; ding(); floatText(T('生出來了！', 'Born!'), CLO[0] - 40, CLO[1] - 40); }
    renderPanel();
  }
  function swimUp() {
    const e = lab.egg; if (e.stage !== 'swim') return;
    ac(); e.swim++; tone('sine', 500 + e.swim * 120, 700 + e.swim * 120, 0.15, 0.08);
    if (e.swim >= M.SWIM) {
      e.stage = 'win'; if (!e.tried.includes(e.way)) e.tried.push(e.way);
      const fresh = mark('egg'); burst('highpass', 2000, 800, 0.3, 0.2); ding(); if (fresh) setTimeout(() => boom(0.25), 300);
    }
    renderPanel();
  }
  function eggAgain() { const e = lab.egg; Object.assign(e, { way: null, stage: 'pick', pushes: 0, air: M.AIR, swim: 0, out: 0, y: 0, note: '', bubbles: [] }); renderPanel(); }
  function setStation(k) { if (!STATION[k] || lab.st === k) return; lab.st = k; $('#float')?.replaceChildren(); pop(520, 0.06); renderPanel(); }

  // ---------- 版面 ----------
  const sName = (id) => L(STAR[id].name);
  const epLabel = (ep) => T(`好奇號・恐龍 第 ${EP[ep].n} 集`, `Curiosity dinosaurs, episode ${EP[ep].n}`);
  const listNames = (ids) => ids.map((id) => `${STAR[id].ico}${L(STAR[id].short)}`).join(T('、', ', '));
  function verdictText() {
    const v = tt.verdict, id = starOf(tt.ticket), nm = `<b>${sName(id)}</b>`, gap = `<b>${ma(round5(v.gap), '')}</b>`;
    const here = M.residents(tt.landed).filter((k) => k !== 'human');
    const seen = here.length ? T(`這裡看得到：${listNames(here)}。`, `Living here: ${listNames(here)}.`) : '';
    if (v.kind === 'early') return T(`<b>太早了！</b>這時候${nm}還沒出現，還要再過大約 ${gap}。把時光機往<b>右邊</b>（離今天近一點）拖。${seen}`, `<b>Too early!</b> ${nm} has not appeared yet. It is still about ${gap} away. Drag the time machine to the <b>right</b> (closer to today). ${seen}`);
    const over = tt.landed < 66 && M.STARS[id].kind === 'dino' ? T('恐龍時代已經結束了，只剩下會飛的恐龍：鳥。', 'The age of dinosaurs is over. Only the flying dinosaurs, the birds, are left. ') : '';
    return T(`<b>太晚了！</b>${over}${nm}已經消失大約 ${gap}了。把時光機往<b>左邊</b>（更久以前）拖。${seen}`, `<b>Too late!</b> ${over}${nm} disappeared about ${gap} ago. Drag the time machine to the <b>left</b> (further back). ${seen}`);
  }
  function timeTalk() {
    if (tt.stage === 'warp') return T('時光機出發！咻——穿過時間隧道……', 'Off we go! Whoosh, through the time tunnel…');
    if (tt.stage === 'trexq') return T('七張車票都蓋好章了！最後一個小驚喜：<b>暴龍</b>。先猜猜看：暴龍和劍龍住的年代比較近，還是暴龍和<b>我們</b>比較近？', 'All seven tickets are stamped! One last surprise: <b>T. rex</b>. First, guess: is T. rex closer in time to Stegosaurus, or to <b>us</b>?');
    if (tt.stage === 'ruler') return (tt.guess === 'us' ? T('<b>你猜對了！</b>', '<b>You guessed right!</b> ') : T('<b>很多人都猜錯喔！</b>', '<b>Lots of people get this wrong!</b> ')) + T(`就算拿最晚的劍龍和最早的暴龍比，牠們也相隔大約 <b>${ma(M.gapStegoTrex(), '')}</b>，比暴龍到今天的 <b>${ma(M.gapTrexNow(), '')}</b> 還要久。恐龍時代真的好長！`, `Even comparing the last Stegosaurus with the first T. rex, they are about <b>${ma(M.gapStegoTrex(), '')}</b> apart, longer than the <b>${ma(M.gapTrexNow(), '')}</b> from T. rex to today. The age of dinosaurs was really long!`);
    if (tt.stage === 'home') return T('回到今天了！看看天上：<b>鳥就是活著的恐龍</b>。6 千 6 百萬年前的大滅絕以後，恐龍裡只有鳥這一群活了下來。', 'Back to today! Look up: <b>birds are living dinosaurs</b>. After the great extinction 66 million years ago, the birds were the only dinosaurs that survived.');
    if (tt.stage === 'stamp') return T(`<b>找到了！</b>${sName(starOf(tt.ticket))}就住在 ${ma(tt.landed)}。蓋章！`, `<b>Found it!</b> ${sName(starOf(tt.ticket))} lived ${ma(tt.landed)}. Stamped!`);
    if (tt.note === 'locked') return T('暴龍的小驚喜，要先把<b>七張車票</b>都蓋好章才會打開喔。', 'The T. rex surprise opens once all <b>seven tickets</b> are stamped.');
    if (tt.verdict && tt.age === tt.landed) return verdictText();
    if (!tt.dragged && tt.landed === null) return T('好奇號變成時光機了！每一張車票是一集故事裡的明星。<b>拖動下面的時光機</b>，停在故事裡的年代，再按<b>出發</b>。', 'The Curiosity is now a time machine! Each ticket is a star from one episode. <b>Drag the time machine below</b> to the time in the story, then press <b>Go</b>.');
    const p = PERIOD[M.periodOf(tt.age).id];
    return tt.age === 0 ? T('轉盤指著<b>今天</b>。準備好就按<b>出發</b>！', 'The dial points to <b>today</b>. Press <b>Go</b> when ready!') : T(`轉盤指著 <b>${ma(tt.age)}</b>，是<b>${L(p.name)}</b>。${L(p.world)}準備好就按<b>出發</b>！`, `The dial points to <b>${ma(tt.age)}</b>, the <b>${L(p.name)}</b>. ${L(p.world)} Press <b>Go</b> when ready!`);
  }
  function labTalk() {
    if (lab.st === 'neck') {
      const n = lab.neck, f = neckLiftNow();
      if (n.trying) return T('嘿——咻！用力把頭抬起來……', 'Heave! Lifting the head…');
      if (n.result === 'win') return T('<b>吃到樹頂的嫩葉了！</b>有空氣的骨頭讓長脖子輕了很多。真的腕龍脖子裡的骨頭幾乎都有空氣，連著氣囊，<b>就像鳥一樣</b>。牠吃葉子不咀嚼，直接吞下去！', '<b>It reached the fresh leaves at the top!</b> Air-filled bones made the long neck much lighter. A real Brachiosaurus had air in almost all its neck bones, connected to air sacs, <b>just like a bird</b>. It swallowed leaves without chewing!');
      if (n.result === 'fail') return f > 0.6 ? T('<b>差一點！</b>試試把<b>離頭比較近</b>的骨頭換成空氣骨頭。就像蹺蹺板，越外面的東西越難抬。', '<b>So close!</b> Try the bones <b>nearer the head</b>. Like a seesaw, the further out something is, the harder it is to lift.') : T('<b>脖子太重，抬不起來！</b>點骨頭，把實心的骨頭換成<b>有空氣的骨頭</b>。', '<b>The neck is too heavy to lift!</b> Tap the bones to swap solid ones for <b>air-filled bones</b>.');
      return T('透骨鏡打開了！低的葉子都被吃光了。<b>點一節骨頭</b>，把它換成有空氣、連著氣囊的骨頭，再按<b>抬頭</b>，看吃不吃得到樹頂的葉子。', 'The X-ray scope is on! The low leaves are all eaten. <b>Tap a bone</b> to make it air-filled with an air sac, then press <b>Lift</b> and see if it can reach the leaves at the top.');
    }
    if (lab.st === 'spino') {
      const sp = lab.spino, id = curEvid();
      if (sp.vote) return T('<b>謝謝你投票！</b>其實科學家也還在吵：兩邊都拿得出證據，新的化石可能會讓答案改變。科學就是這樣一直討論、一直找證據！', '<b>Thanks for voting!</b> Scientists are still arguing too: both sides have evidence, and new fossils may change the answer. Science is all about discussing and looking for more evidence!');
      if (!id) return T('六張證據都放好了。<b>兩邊都有證據！</b>換你投票：你覺得棘龍是……？', 'All six clues are placed. <b>Both sides have evidence!</b> Your turn to vote: what do you think Spinosaurus was?');
      if (sp.wrong && sp.wrong.id === id) return T(`這張證據比較支持<b>${L(SIDE[M.evidence(id).side])}</b>喔。${L(EVID[id].why)}`, `This clue fits <b>${L(SIDE[M.evidence(id).side])}</b> better. ${L(EVID[id].why)}`);
      const lastId = sp.placed[sp.placed.length - 1];
      return (lastId ? `✔️ ${L(EVID[lastId].why)}<br>` : T('棘龍是潛水抓魚的高手，還是站在淺水等魚的超大鷺鷥？', 'Was Spinosaurus a diving fish-catcher, or a giant heron waiting in the shallows? ')) + T('看<b>發亮的地方</b>，判斷這張證據支持哪一邊。', 'Look at the <b>glowing spot</b> and decide which side this clue supports.');
    }
    const e = lab.egg;
    if (e.stage === 'pick') return T('魚龍<b>不是恐龍</b>，是住在海裡的爬行動物，牠們<b>在海裡直接生寶寶</b>。寶寶一生下來就要游到水面吸氣。你覺得<b>哪一邊先出來</b>比較安全？', 'Ichthyosaurs are <b>not dinosaurs</b> but sea reptiles, and they <b>gave birth right in the sea</b>. A newborn must swim to the surface to breathe. Which end do you think is <b>safer to come out first</b>?');
    if (e.stage === 'push') {
      if (e.note === 'wait') return T('等一下，媽媽在喘氣，<b>慢一點</b>再按！', 'Wait, mum is catching her breath. <b>A little slower!</b>');
      return e.way === 'head' && e.pushes ? T('<b>寶寶的頭已經在水裡了</b>，身體還卡著，沒辦法游上去吸氣。快！', '<b>The baby’s head is already in the water</b>, but its body is stuck and it cannot swim up to breathe. Quick!') : T('寶寶的頭還在媽媽肚子裡，<b>還不用憋氣</b>。按<b>用力</b>幫媽媽！', 'The baby’s head is still inside mum, so it <b>does not need to hold its breath yet</b>. Press <b>Push</b> to help!');
    }
    if (e.stage === 'swim') return T('生出來了！快<b>游上去</b>吸第一口空氣！', 'Born! Quick, <b>swim up</b> for the first breath!');
    if (e.stage === 'win') return T('<b>成功了！</b>化石裡的魚龍寶寶，<b>大多數是尾巴先出來</b>：頭最後才出來，一出來就能游上去吸氣，就像今天的海豚寶寶。', '<b>Success!</b> In fossils, <b>most ichthyosaur babies come out tail first</b>: the head comes out last and can swim straight up to breathe, just like a dolphin calf today.');
    return e.way === 'head' && e.pushes < M.PUSHES ? T('<b>好險！</b>頭先出來，寶寶要一直憋氣等身體出來，太危險了。不過化石裡<b>也找得到頭先出來的魚龍寶寶</b>，所以不是一定不行，只是比較冒險。', '<b>Phew, that was risky!</b> Head first, the baby has to hold its breath while the rest of it comes out. But fossils <b>also show ichthyosaur babies coming out head first</b>, so it is not impossible, just riskier.') : T('<b>寶寶憋不住氣了！</b>生出來以後要<b>快一點</b>游上水面。', '<b>The baby ran out of breath!</b> Once it is born it has to swim up <b>faster</b>.');
  }
  function updateTalk() {
    const el = $('#talk'); if (!el) return;
    const t = tab === 'time' ? timeTalk() : labTalk();
    if (el.innerHTML !== t) el.innerHTML = t;
    canvas?.setAttribute('aria-label', tab === 'time' ? T(`時光機的窗外：${ma(tt.age)}，${L(PERIOD[M.periodOf(tt.age).id].name)}。下面是時間軸，可以左右拖動時光機。`, `Outside the time machine: ${ma(tt.age)}, ${L(PERIOD[M.periodOf(tt.age).id].name)}. Below is a timeline; drag the time machine left or right.`) : L(STATION[lab.st].name));
  }
  const talkBox = () => `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
  function ticketCard(id) {
    if (id === 'home') return `<div class="ticket"><div class="tk-top"><span>🏠 ${T('回家車票', 'Ticket home')}</span></div><h3><span class="big">🧒</span>${T('今天', 'Today')}</h3><p>${T('時光機要開回今天了！', 'The time machine is heading back to today!')}</p></div>`;
    const star = starOf(id), k = M.STARS[star].kind;
    const head = id === 'trex' ? T('🦖 小驚喜車票', '🦖 Surprise ticket') : `🎫 ${epLabel(M.ticket(id).ep)}`;
    const when = id === 'trex' ? T('提示：牠是恐龍時代<b>最後</b>的大明星。', 'Hint: it was one of the <b>last</b> big stars of the dinosaur age.') : T(`故事裡的年代：<b>${ma(M.ticket(id).at)}</b>`, `When in the story: <b>${ma(M.ticket(id).at)}</b>`);
    return `<div class="ticket"><div class="tk-top"><span>${head}</span><i class="kind k-${k}">${L(KIND[k])}</i></div>
      <h3><span class="big">${STAR[star].ico}</span>${sName(star)}</h3>
      <p>${L(CLUE[id])}</p><p class="when">⏱ ${when}</p></div>`;
  }
  function passport() {
    return `<div class="dex"><h3>${T('時光護照', 'Time passport')}<span>${IDS.filter((k) => stamps.includes(k)).length} / ${IDS.length}</span></h3>
      <div class="row pass">${IDS.map((k) => { const got = stamps.includes(k), lock = k === 'trex' && !sevenDone(); return `<button type="button" data-ticket="${k}" class="${got ? 'got' : 'locked'}${tt.ticket === k ? ' on' : ''}${tt.fresh && tt.ticket === k ? ' fresh' : ''}" aria-pressed="${tt.ticket === k}" ${tt.stage === 'warp' ? 'disabled' : ''}><span class="big">${lock ? '🔒' : STAR[starOf(k)].ico}</span><span>${L(STAR[starOf(k)].short)}</span>${got ? '<i class="stamp">✔</i>' : ''}</button>`; }).join('')}</div></div>`;
  }
  function renderTime(panel) {
    const st = tt.stage, star = starOf(tt.ticket);
    let body = '';
    if (st === 'trexq') body = `${ticketCard('trex')}<div class="pair"><button class="cta pick2" id="g-stego" type="button">🦕 ${T('離劍龍比較近', 'Closer to Stegosaurus')}</button><button class="cta pick2" id="g-us" type="button">🧒 ${T('離我們比較近', 'Closer to us')}</button></div>`;
    else if (st === 'home') body = `<div class="result"><div class="head"><span class="big">🐦</span><h3>${T('鳥是活著的恐龍', 'Birds are living dinosaurs')}<small>${T('今天', 'Today')}</small></h3></div>
        <p class="real">📍 ${T('鳥和暴龍、小盜龍是同一個大家族的親戚：骨頭裡有空氣、身上有羽毛、會下蛋。下次看到麻雀和鴿子，跟牠們打聲招呼吧！', 'Birds belong to the same big family as T. rex and Microraptor: air-filled bones, feathers and eggs. Next time you see a sparrow or a pigeon, say hello to a dinosaur!')}</p></div>
        <button class="cta next" id="to-lab" type="button">${T('下一步：恐龍超能力實驗室 →', 'Next: the dinosaur superpower lab →')}</button><button class="ghost" id="again" type="button">⟲ ${T('重新坐一次時光機', 'Ride the time machine again')}</button>`;
    else if (st === 'ruler') body = `<div class="result"><div class="head"><span class="big">📏</span><h3>${T('時間尺', 'The time ruler')}${tt.fresh ? `<span class="new">${T('蓋章！', 'Stamped!')}</span>` : ''}<small>🦕 ${T('劍龍', 'Stegosaurus')} ↔ 🦖 ${T('暴龍', 'T. rex')} ↔ 🧒 ${T('我們', 'Us')}</small></h3></div>
        <p>🦕↔🦖 <b class="tall">${ma(M.gapStegoTrex(), '')}</b>　🦖↔🧒 <b class="tall">${ma(M.gapTrexNow(), '')}</b></p>
        <p class="real">📍 ${T('暴龍大約活在 6 千 8 百萬到 6 千 6 百萬年前，是最後一批恐龍；劍龍在大約 1 億 5 千萬年前就消失了。', 'T. rex lived about 68 to 66 million years ago, among the very last dinosaurs. Stegosaurus had disappeared about 150 million years ago.')}</p></div>
        <button class="cta" id="home" type="button">🏠 ${T('開時光機回家（今天）', 'Fly the time machine home (today)')}</button>`;
    else {
      body = ticketCard(tt.ticket);
      if (st === 'stamp') {
        const f = STAR[star].fact[lang];
        body += `<div class="result"><div class="head"><span class="big">${STAR[star].ico}</span><h3>${sName(star)}${tt.fresh ? `<span class="new">${T('蓋章！', 'Stamped!')}</span>` : ''}<small>${ma(tt.landed)}・${L(PERIOD[M.periodOf(tt.landed).id].name)}</small></h3></div>${f ? `<p class="real">📍 ${f}</p>` : ''}</div>`;
        const k = firstOpen();
        body += stamps.includes(k) ? `<button class="cta" id="home" type="button">🏠 ${T('開時光機回家（今天）', 'Fly the time machine home (today)')}</button>`
          : `<button class="cta" id="next-ticket" type="button">${k === 'trex' ? `🦖 ${T('打開小驚喜車票', 'Open the surprise ticket')}` : `🎫 ${T('下一張車票', 'Next ticket')}`}</button>`;
      } else {
        body += `<div class="pair"><button class="ghost" id="older" type="button" ${st !== 'dial' ? 'disabled' : ''}>◀ ${T('更久以前', 'Earlier')}</button><button class="ghost" id="newer" type="button" ${st !== 'dial' ? 'disabled' : ''}>${T('離今天近一點', 'Later')} ▶</button></div>
          <button class="cta" id="go" type="button" ${st !== 'dial' ? 'disabled' : ''}>🚀 ${st === 'warp' ? T('穿越中……', 'Travelling…') : T('出發！', 'Go!')}</button>`;
      }
    }
    panel.innerHTML = `${talkBox()}${body}${passport()}`;
    $('#g-stego')?.addEventListener('click', () => guessTrex('stego'));
    $('#g-us')?.addEventListener('click', () => guessTrex('us'));
    $('#to-lab')?.addEventListener('click', () => setTab('lab'));
    $('#again')?.addEventListener('click', resetTrip);
    $('#home')?.addEventListener('click', goHome);
    $('#next-ticket')?.addEventListener('click', nextTicket);
    $('#older')?.addEventListener('click', () => { ac(); setAge(tt.age + M.SNAP); });
    $('#newer')?.addEventListener('click', () => { ac(); setAge(tt.age - M.SNAP); });
    $('#go')?.addEventListener('click', travel);
    panel.querySelectorAll('[data-ticket]').forEach((b) => { b.onclick = () => pickTicket(b.dataset.ticket); });
  }
  function renderLab(panel) {
    const tabs = `<div class="stations" role="group" aria-label="${T('三個小實驗', 'Three mini labs')}">${Object.keys(STATION).map((k) => `<button type="button" id="st-${k}" data-st="${k}" aria-pressed="${lab.st === k}" class="${badges.includes(k) ? 'got' : ''}"><span class="big">${STATION[k].ico}</span><span>${L(STATION[k].name)}</span>${badges.includes(k) ? '<i class="stamp">✔</i>' : ''}</button>`).join('')}</div>`;
    let body = '';
    const nextSt = Object.keys(STATION).find((k) => !badges.includes(k) && k !== lab.st);
    const nextBtn = nextSt ? `<button class="cta next" id="next-st" type="button">${T(`下一個實驗：${STATION[nextSt].name[0]} →`, `Next lab: ${STATION[nextSt].name[1]} →`)}</button>` : '';
    if (lab.st === 'neck') {
      const n = lab.neck, load = M.neckLoad(n.air), f = neckLiftNow(), pct = (v) => clamp(((v - 60) / 30) * 100, 0, 100);
      body = `<div class="bones" role="group" aria-label="${T('脖子的 8 節骨頭', 'The 8 neck bones')}">${n.air.map((a, i) => `<button type="button" id="b-${i}" data-bone="${i}" aria-pressed="${a}" ${n.trying ? 'disabled' : ''}><b>${i + 1}</b><span>${a ? '🫧' : '🦴'}</span></button>`).join('')}</div>
        <p class="bones-key">🦴 ${T('實心骨頭', 'Solid bone')}　🫧 ${T('有空氣的骨頭（連著氣囊）', 'Air-filled bone (with an air sac)')}　${T('1 靠近肩膀，8 靠近頭', '1 is by the shoulder, 8 by the head')}</p>
        <div class="meter"><span>${T('抬頭要花的力氣', 'Effort to lift the head')}</span><b>${f >= 1 ? T('抬得起來！', 'Liftable!') : f > 0.6 ? T('有點吃力', 'A struggle') : T('太重了', 'Too heavy')}</b><span class="bar load"><i style="width:${pct(load)}%;background:${f >= 1 ? '#7fe0a0' : f > 0.6 ? '#ffd36b' : '#ff7a5a'}"></i><em style="left:${pct(M.STRONG)}%" title="${T('肌肉的力氣', 'Muscle strength')}"></em></span><span class="bar-key">│ ${T('肌肉最多能出的力氣', 'The most the muscles can do')}</span></div>
        ${n.result === 'win' ? `<div class="result"><div class="head"><span class="big">🦴</span><h3>${T('空氣骨頭超能力', 'Air-bone superpower')}<small>${T('腕龍・第 3 集', 'Brachiosaurus, episode 3')}</small></h3></div><p class="real">📍 ${T(`用了 ${n.air.filter(Boolean).length} 節空氣骨頭，整條脖子輕了大約 ${Math.round((1 - M.neckWeight(n.air) / M.neckWeight(Array(M.NECK).fill(false))) * 100)}%（遊戲裡算的）。研究估計，一節有空氣的頸椎可以比實心的輕大約五到六成。`, `With ${n.air.filter(Boolean).length} air-filled bones the whole neck got about ${Math.round((1 - M.neckWeight(n.air) / M.neckWeight(Array(M.NECK).fill(false))) * 100)}% lighter (game maths). Studies estimate an air-filled neck bone could be about 50–60% lighter than a solid one.`)}</p></div>${nextBtn}<button class="ghost" id="neck-reset" type="button">⟲ ${T('全部變回實心骨頭', 'Make all bones solid again')}</button>`
        : `<button class="cta" id="lift" type="button" ${n.trying ? 'disabled' : ''}>⬆️ ${T('抬頭吃樹頂的葉子', 'Lift the head to the treetop')}</button>`}`;
    } else if (lab.st === 'spino') {
      const sp = lab.spino, id = curEvid();
      if (id) body = `<p class="case">🔍 ${T(`證據 ${sp.placed.length + 1} / ${M.EVIDENCE.length}`, `Clue ${sp.placed.length + 1} / ${M.EVIDENCE.length}`)}</p>
        <div class="evid"><h3>${EVID[id].ico} ${L(EVID[id].name)}</h3><p>${L(EVID[id].look)}</p></div>
        <div class="choice3" role="group" aria-label="${T('這張證據支持哪一邊？', 'Which side does this clue support?')}">${['dive', 'both', 'wade'].map((s) => `<button type="button" id="side-${s}" data-side="${s}" class="${sp.wrong && sp.wrong.id === id && sp.wrong.side === s ? 'no' : ''}">${L(SIDE[s])}</button>`).join('')}</div>`;
      else if (!sp.vote) body = `<div class="choice3 vote" role="group" aria-label="${T('投票', 'Vote')}"><button type="button" id="v-dive" data-vote="dive">🌊 ${T('潛水高手', 'Diving expert')}</button><button type="button" id="v-wade" data-vote="wade">🦩 ${T('超大鷺鷥', 'Giant heron')}</button><button type="button" id="v-open" data-vote="open">🤔 ${T('還不能決定', 'Can’t decide yet')}</button></div>`;
      else body = `<div class="result"><div class="head"><span class="big">🗣️</span><h3>${T('科學家也會吵架', 'Scientists argue too')}<small>${T('棘龍・第 6 集', 'Spinosaurus, episode 6')}</small></h3></div>
          <ul class="years"><li><b>2014</b>${T('新化石：腳扁、骨頭密，說牠會下水', 'New fossils: flat feet and dense bones, so it went in the water')}</li><li><b>2020</b>${T('找到船槳一樣的尾巴', 'A paddle-like tail is found')}</li><li><b>2021</b>${T('另一組說：比較像大鷺鷥', 'Another team: more like a giant heron')}</li><li><b>2022</b>${T('一個研究說骨頭密度證明牠會潛水；另一個說牠太會浮、在深水裡不穩', 'One study says bone density shows it dived; another says it floated too well and was unstable in deep water')}</li></ul></div>${nextBtn}<button class="ghost" id="spino-reset" type="button">⟲ ${T('再看一次證據', 'Look at the clues again')}</button>`;
    } else {
      const e = lab.egg, air = clamp(e.air / M.AIR, 0, 1);
      if (e.stage === 'pick') body = `<div class="pair"><button class="cta pick2" id="w-tail" type="button">🐟 ${T('尾巴先出來', 'Tail first')}</button><button class="cta pick2" id="w-head" type="button">🐲 ${T('頭先出來', 'Head first')}</button></div>`;
      else {
        body = `<div class="meter"><span>🫧 ${T('寶寶的憋氣', 'Baby’s breath-hold')}</span><b>${e.stage === 'win' ? T('吸到空氣了！', 'Breathing!') : M.holdingBreath(e.way, e.pushes) ? T('憋氣中！', 'Holding!') : T('還不用憋氣', 'No need yet')}</b><span class="bar"><i style="width:${e.stage === 'win' ? 100 : air * 100}%;background:${air > 0.4 ? '' : '#ff6b5a'}"></i></span></div>`;
        if (e.stage === 'push') body += `<button class="cta" id="push" type="button">💪 ${T('用力！', 'Push!')}（${e.pushes} / ${M.PUSHES}）</button>`;
        if (e.stage === 'swim') body += `<button class="cta alert" id="swim" type="button">⬆️ ${T('游上去吸氣！', 'Swim up to breathe!')}（${e.swim} / ${M.SWIM}）</button>`;
        if (e.stage === 'win') body += `<div class="result"><div class="head"><span class="big">🐣</span><h3>${T('魚龍寶寶誕生', 'A baby ichthyosaur is born')}<small>${T('魚龍・第 7 集', 'Ichthyosaur, episode 7')}</small></h3></div><p class="real">📍 ${T('德國南部找到四十多具帶著寶寶的狹翼魚龍化石，有的寶寶正生到一半。牠們是爬行動物，卻像海豚一樣在海裡生寶寶。', 'More than forty Stenopterygius fossils with young have been found in southern Germany, and some babies were caught halfway out. They were reptiles, yet gave birth in the sea like dolphins.')}</p></div>${nextBtn}`;
        if (e.stage === 'win' || e.stage === 'fail') body += `<button class="${e.stage === 'fail' ? 'cta' : 'ghost'}" id="egg-again" type="button">⟲ ${T(e.tried.length < 2 ? '再試一次（換另一邊試試）' : '再試一次', e.tried.length < 2 ? 'Try again (try the other way)' : 'Try again')}</button>`;
      }
      body += `<ul class="missions"><li class="${e.pushes >= M.PUSHES || badges.includes('egg') ? 'done' : ''}">${T('幫媽媽把寶寶生出來', 'Help mum give birth')}</li><li class="${badges.includes('egg') ? 'done' : ''}">${T('寶寶吸到第一口空氣', 'The baby takes its first breath')}</li><li class="${e.tried.length >= 2 ? 'done' : ''}">${T('頭先、尾巴先都試試看', 'Try both head first and tail first')}</li></ul>`;
    }
    const all = Object.keys(STATION).every((k) => badges.includes(k));
    panel.innerHTML = `${tabs}${talkBox()}${body}<div class="dex"><h3>${T('超能力徽章', 'Superpower badges')}<span>${badges.length} / 3</span></h3><p class="dex-hint">${all ? T('三個徽章都拿到了！你是恐龍超能力博士！', 'All three badges! You are a doctor of dinosaur superpowers!') : T('每個實驗完成就得到一個徽章。', 'Finish each lab to earn a badge.')}</p></div>`;
    panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
    panel.querySelectorAll('[data-bone]').forEach((b) => { b.onclick = () => toggleBone(+b.dataset.bone); });
    panel.querySelectorAll('[data-side]').forEach((b) => { b.onclick = () => placeCard(b.dataset.side); });
    panel.querySelectorAll('[data-vote]').forEach((b) => { b.onclick = () => vote(b.dataset.vote); });
    $('#lift')?.addEventListener('click', liftNeck);
    $('#neck-reset')?.addEventListener('click', () => { lab.neck.air.fill(false); lab.neck.result = null; renderPanel(); });
    $('#spino-reset')?.addEventListener('click', resetSpino);
    $('#next-st')?.addEventListener('click', () => setStation(nextSt));
    $('#w-tail')?.addEventListener('click', () => chooseWay('tail'));
    $('#w-head')?.addEventListener('click', () => chooseWay('head'));
    $('#push')?.addEventListener('click', push);
    $('#swim')?.addEventListener('click', swimUp);
    $('#egg-again')?.addEventListener('click', eggAgain);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'time') renderTime(panel); else renderLab(panel);
    updateTalk();
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  const noteText = () => (tab === 'time' ? T('示意圖，沒有照真實比例；大陸的位置是簡化的', 'Illustration, not to scale; continent positions are simplified') : T('示意圖，沒有照真實比例', 'Illustration, not to scale'));
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'time' ? 'pan-y' : 'manipulation';
    $('#note').textContent = noteText();
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };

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
          <p class="eyebrow">🎧 ${T(C.podcast.ep, 'Curiosity: dinosaurs 2–7')} · ${T('🚀 好奇號時光大冒險', '🚀 Curiosity’s time adventure')}</p>
          <h1>${T('好奇號<em>時光機</em>：恐龍時代大冒險', 'The Curiosity <em>time machine</em>: a trip through the age of dinosaurs')}</h1>
          <p class="sub">${T('轉動時光轉盤，把每一集的明星送回牠的年代，再到實驗室試試恐龍的超能力。', 'Turn the time dial to send each episode’s star back to its own time, then try out dinosaur superpowers in the lab.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="time" aria-selected="${tab === 'time'}"><span class="n">1</span><span class="t">🕰️ ${T('時光機停哪一站？', 'Where does the time machine stop?')}<small>${T('把明星送回牠的年代', 'Send each star back to its time')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🧪 ${T('恐龍超能力實驗室', 'Dinosaur superpower lab')}<small>${T('空氣骨頭、棘龍之謎、魚龍寶寶', 'Air bones, Spinosaurus, ichthyosaur birth')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('時光機和實驗室', 'Time machine and lab')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="note"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('時光機帶回來的三個祕密', 'Three secrets from the time machine')}</h2>
          <div class="steps">
            <article><div class="ico">🐦</div><h3>${T('鳥是活著的恐龍', 'Birds are living dinosaurs')}</h3><p>${T('始祖鳥嘴裡有牙、翅膀有爪；小盜龍有四隻翅膀。6 千 6 百萬年前的大滅絕以後，恐龍家族只剩下鳥這一群活下來，到今天還在你家窗外飛。', 'Archaeopteryx had teeth and clawed wings, and Microraptor had four wings. After the great extinction 66 million years ago, the birds were the only dinosaurs left, and they still fly past your window today.')}</p></article>
            <article><div class="ico">🐬</div><h3>${T('魚龍和滄龍不是恐龍', 'Ichthyosaurs and mosasaurs are not dinosaurs')}</h3><p>${T('名字裡有「龍」，可是牠們是住在海裡的爬行動物。魚龍在大約 9 千萬年前就消失了；滄龍是蜥蜴和蛇的遠親，和恐龍一起在 6 千 6 百萬年前滅絕。', 'They have “dragon” or “saurus” in their names, but they were sea reptiles. Ichthyosaurs vanished about 90 million years ago. Mosasaurs, distant cousins of lizards and snakes, died out with the dinosaurs 66 million years ago.')}</p></article>
            <article><div class="ico">🗣️</div><h3>${T('科學家也會吵架', 'Scientists argue too')}</h3><p>${T('棘龍到底是潛水高手，還是站在淺水的大鷺鷥？從 2014 年吵到現在。兩邊都拿出證據、互相檢查，這就是科學一步一步找答案的方法。', 'Was Spinosaurus a diving expert or a giant heron in the shallows? Scientists have argued since 2014. Both sides bring evidence and check each other’s work: that is how science finds answers, step by step.')}</p></article>
          </div>
          <p class="more">${T('還沒玩過嗎？', 'Not played it yet?')} <a href="../dinotrack/">${T('恐龍腳印偵探：量腳印算速度，看骨頭怎麼變成化石', 'Dinosaur footprint detective: measure tracks to find speed, and see how bones become fossils')}</a></p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity: dinosaurs 2–7')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》的恐龍時光大冒險，第 2 到第 7 集：', 'This experiment game goes with episodes 2 to 7 of the dinosaur time adventure in Science Good Listen: Curiosity’s Space Adventure:')}</p>
            <ol class="eps">${Object.keys(EP).map((k) => `<li><a href="https://play.kidsci.app/ep/${k}/">${T(`第 ${EP[k].n} 集`, `Ep. ${EP[k].n}`)}：${L(EP[k].title)}</a></li>`).join('')}</ol>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的恐龍化石島聽故事', 'Listen on Dinosaur Fossil Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); $('#note').textContent = noteText();
    canvas.style.touchAction = tab === 'time' ? 'pan-y' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let drag = false;
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'time') { if (y > 100 && ['dial', 'stamp'].includes(tt.stage)) { ac(); drag = true; canvas.setPointerCapture(e.pointerId); setAge(xAge(x)); } return; }
      if (lab.st === 'neck') { let best = -1, bd = 22; for (let i = 0; i < M.NECK; i++) { const [px, py] = segAt(i, lab.neck.ang), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } } if (best >= 0) toggleBone(best); }
      else if (lab.st === 'egg') { if (lab.egg.stage === 'push') push(); else if (lab.egg.stage === 'swim') swimUp(); }
    };
    canvas.onpointermove = (e) => { if (!drag || tab !== 'time') return; setAge(xAge(toWorld(e)[0])); };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = false; };
    canvas.onkeydown = (e) => {
      if (tab === 'time') {
        if (e.key === 'ArrowLeft') { ac(); setAge(tt.age + M.SNAP); e.preventDefault(); } else if (e.key === 'ArrowRight') { ac(); setAge(tt.age - M.SNAP); e.preventDefault(); }
        else if (e.key === 'Enter') { travel(); e.preventDefault(); }
      } else if (lab.st === 'neck') { const k = parseInt(e.key, 10); if (k >= 1 && k <= M.NECK) { toggleBone(k - 1); e.preventDefault(); } else if (e.key === 'Enter') { liftNeck(); e.preventDefault(); } }
      else if (lab.st === 'egg' && (e.key === ' ' || e.key === 'Enter')) { if (lab.egg.stage === 'push') push(); else if (lab.egg.stage === 'swim') swimUp(); e.preventDefault(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'time') { stepTime(dt); drawTime(); }
      else {
        if (lab.st === 'neck') { stepNeck(dt); drawNeck(); } else if (lab.st === 'spino') { stepSpino(dt); drawSpino(); } else { stepEgg(dt); drawEgg(); }
        if (lab.st === 'egg' && (lab.egg.stage === 'push' || lab.egg.stage === 'swim')) updateEggMeter();
      }
      screen();
    }
    requestAnimationFrame(frame);
  }
  let eggKey = '';
  function updateEggMeter() {
    const i = $('.panel .meter .bar i'); if (!i) return;
    const air = clamp(lab.egg.air / M.AIR, 0, 1), key = Math.round(air * 40);
    if (key === eggKey) return; eggKey = key;
    i.style.width = `${air * 100}%`; i.style.background = air > 0.4 ? '' : '#ff6b5a';
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__dinotime = { tt, lab, M, setAge, travel, pickTicket, guessTrex, goHome, nextTicket, resetTrip, setTab, setStation, toggleBone, liftNeck, placeCard, vote, chooseWay, push, swimUp, eggAgain, ageX, get stamps() { return stamps; }, get badges() { return badges; }, get cam() { return cam; }, get tab() { return tab; } };
})();
