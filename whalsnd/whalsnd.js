'use strict';
// 藍鯨大口吞・抹香鯨喀答——玩法一：當藍鯨，抓時機衝進磷蝦群（能量帳）、浮上去換氣、在船的噪音裡唱歌；
// 玩法二：抹香鯨的喀答節奏（Coda）：照著點、學速度、漸慢和裝飾音，最後聽節奏找家人。規則和數字來自 whalsnd-model.js。
(() => {
  const C = window.CONFIG, M = window.WhalsndModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'blue';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const EP204 = 'https://play.kidsci.app/ep/204/';
  const sgn = (v) => (v >= 0 ? `+${v}` : `−${Math.abs(v)}`);

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    gulp: { ico: '🦐', name: ['第一口：大口吞', 'First gulp'], short: ['大口吞', 'Gulp'] },
    sparse: { ico: '⚖️', name: ['密的還是稀的', 'Dense or sparse?'], short: ['能量帳', 'Ledger'] },
    deep: { ico: '💓', name: ['深潛換氣', 'Dive deep, breathe'], short: ['深潛', 'Deep dive'] },
    ship: { ico: '🚢', name: ['船來了：唱歌給同伴聽', 'Ships: sing to a friend'], short: ['船的噪音', 'Ship noise'] },
    calif: { ico: '🌊', name: ['大挑戰：南加州外海', 'Big challenge: off Southern California'], short: ['南加州', 'California'] },
  };
  const READY = {
    gulp: ['你是一隻<b>藍鯨</b>，肚子好餓！磷蝦群游進<b>橘色圈</b>的時候，按<b>😮 大口吞</b>：衝過去、張大嘴，一口吞下一大池水。用 <b>⬆️ ⬇️</b> 上下游。', 'You are a hungry <b>blue whale</b>! When a krill swarm drifts into the <b>orange ring</b>, press <b>😮 Gulp</b>: surge forward, open wide and swallow a pool of water. Use <b>⬆️ ⬇️</b> to swim up and down.'],
    sparse: ['每吞一口都要花力氣（<b>能量 −5</b>）。磷蝦<b>密密麻麻</b>就賺很多；<b>稀稀疏疏</b>的，吞一整口也會<b>虧本</b>。只挑划算的吃！', 'Every gulp costs energy (<b>−5</b>). <b>Thick</b> krill pays a lot, but a gulp of <b>thin</b> krill <b>loses energy</b>, even a perfect one. Only eat what pays!'],
    deep: ['密的磷蝦在<b>好深的地方</b>。潛下去吃，可是要注意<b>氧氣</b>：鯨魚用肺呼吸，氧氣快沒了就要<b>⬆️ 浮上水面換氣</b>。看看你的<b>心跳</b>會怎麼變！', 'The thick krill is <b>deep down</b>. Dive for it, but watch your <b>oxygen</b>: whales breathe air, so <b>⬆️ swim up to the surface</b> before it runs out. Watch what your <b>heartbeat</b> does!'],
    ship: ['吃飽之外，還要<b>唱兩首歌</b>給 8 公里外的同伴聽。<b>按住 🎵 唱歌 3 秒</b>。大船開過來時海裡很吵，歌會被<b>蓋住</b>：看右下角的噪音計，<b>綠色</b>才唱。在水面也要小心船！', 'Eat your fill and also <b>sing two songs</b> to a friend 8 km away: <b>hold 🎵 Sing for 3 seconds</b>. When a big ship passes the sea gets noisy and your song is <b>drowned out</b>. Sing only when the noise meter at the bottom right is <b>green</b>. Watch out for ships at the surface!'],
    calif: ['大挑戰！<b>南加州外海</b>：深處有密的磷蝦，水面有繁忙的航道。肚子很餓，同伴在 15 公里外，要唱<b>三首歌</b>。分配好氧氣、避開船、等安靜再唱！', 'The big challenge: <b>off Southern California</b>. Thick krill lies deep, busy shipping lanes run above. You are very hungry and your friend is 15 km away: sing <b>three songs</b>. Plan your oxygen, dodge the ships and wait for quiet to sing!'],
  };
  const FAIL = {
    hungry: ['<b>肚子扁扁，游不動了！</b>每吞一口都要花力氣，吞到稀的磷蝦或是一口空水，就虧本了。', '<b>Too hungry to swim!</b> Every gulp costs energy, so a gulp of thin krill or empty water loses energy.'],
    air: ['<b>憋不住氣了！</b>鯨魚是哺乳類，用肺呼吸，一定要浮上水面換氣。', '<b>Out of breath!</b> Whales are mammals that breathe air, so they must come up to the surface.'],
    ship: ['<b>差點被船撞到！</b>你在水面太久，大船開過來了。', '<b>Nearly hit by a ship!</b> You stayed at the surface while a big ship came by.'],
  };
  const FIX = {
    hungry: ['改進：等<b>密密麻麻</b>的磷蝦游進<b>橘色圈</b>再按 😮，稀稀的就跳過。', 'Fix: wait until a <b>thick</b> swarm is inside the <b>orange ring</b> before pressing 😮, and skip the thin ones.'],
    air: ['改進：氧氣剩一半左右就開始 <b>⬆️ 上浮</b>；每吞一口也會用掉一些氧氣。', 'Fix: start to <b>⬆️ swim up</b> when your oxygen is about half full. Each gulp uses oxygen too.'],
    ship: ['改進：右邊的 🚢 越來越近時，先 <b>⬇️ 潛到深一點</b>，等船開走再上來換氣。', 'Fix: when the 🚢 on the right gets close, <b>⬇️ dive a little deeper</b> and come up to breathe after it has passed.'],
  };
  const CLEAR = {
    gulp: ['<b>吃飽了！</b>藍鯨一口可以吞下比自己身體還大的水和磷蝦，再用嘴裡的<b>鯨鬚</b>把水擠出去，只留下磷蝦。', '<b>Full!</b> A blue whale can swallow more water and krill than its own body in one gulp, then squeeze the water out through its <b>baleen</b>, keeping only the krill.'],
    sparse: ['<b>你只挑划算的吃！</b>科學家發現，磷蝦很密時藍鯨一次潛水連吞好幾口；很稀時就少吞、省力氣和氧氣。', '<b>You only ate what paid!</b> Scientists found that blue whales gulp many times per dive when krill is thick, and fewer times, saving energy and oxygen, when it is thin.'],
    deep: ['<b>潛得好！</b>深潛時藍鯨的心跳會變得超慢，最慢<b>每分鐘只跳 2 下</b>，省下氧氣；浮上水面喘氣時變成每分鐘 25 到 37 下。', '<b>Great diving!</b> On a deep dive a blue whale’s heart slows right down, to as few as <b>2 beats a minute</b>, saving oxygen. Back at the surface it races at 25 to 37 beats a minute.'],
    ship: ['<b>同伴聽到了！</b>藍鯨的歌又低又響，可以傳很遠。可是大船的噪音也是<b>低頻</b>的，會把歌聲蓋住，所以要等船開遠、海裡安靜一點再唱。', '<b>Your friend heard you!</b> Blue whale songs are deep and loud and travel far. But big ships make <b>low-pitched</b> noise too, which drowns out the songs, so you waited for the ship to move away.'],
    calif: ['<b>你在南加州外海活下來了！</b>這裡夏天有很多藍鯨來吃磷蝦，也有繁忙的航道。科學家在這裡錄音研究藍鯨；美國海洋署（NOAA）說船撞是藍鯨最大的威脅之一，請船在鯨魚附近<b>開慢一點</b>。', '<b>You survived off Southern California!</b> Many blue whales feed on krill here in summer, right next to busy shipping lanes. Scientists record the whales here, and NOAA says ship strikes are one of the biggest threats to blue whales, so it asks ships to <b>slow down</b> near whales.'],
  };
  const REC = {
    krill: { ico: '🦐', name: ['一口吞下一池水', 'A pool in one gulp'], text: ['藍鯨衝刺時張大嘴，一口吞下比自己身體還大的水和磷蝦，再用鯨鬚把水擠出去。科學家用模型估計：磷蝦很密時，一口吃到的能量比衝刺花掉的多很多倍；太稀就不划算。', 'A blue whale surges with its mouth wide open and swallows more water and krill than its own body, then pushes the water out through its baleen. Models show that with thick krill one gulp gives back many times the energy the surge cost; with thin krill it does not pay.'], how: ['過第 1 關', 'Clear level 1'], date: ['2011', '2011'] },
    hazen: { ico: '📊', name: ['看密度決定吃幾口', 'Count gulps by density'], text: ['科學家在加州外海幫 55 隻藍鯨貼上吸盤標籤，同時量磷蝦有多密：磷蝦密的時候，藍鯨一次潛水連吞好幾口；稀的時候少吞幾口，省下氧氣。', 'Off California, scientists put suction-cup tags on 55 blue whales and measured how thick the krill was. With thick krill the whales gulped many times per dive; with thin krill they gulped less and saved oxygen.'], how: ['過第 2 關', 'Clear level 2'], date: ['2015', '2015'] },
    heart: { ico: '💓', name: ['每分鐘 2 下的心跳', 'Two beats a minute'], text: ['科學家在美國蒙特利灣，用吸盤標籤第一次量到野生藍鯨的心跳（2019 年發表）。深潛時最慢每分鐘 2 下，衝刺吃東西時快一點，浮上水面喘氣時每分鐘 25 到 37 下。', 'In Monterey Bay, USA, scientists used a suction-cup tag to record a wild blue whale’s heartbeat for the first time (published 2019). On deep dives it fell as low as 2 beats a minute, rose a little during lunges, and reached 25 to 37 at the surface.'], how: ['過第 3 關', 'Clear level 3'], date: ['2019', '2019'] },
    calif: { ico: '🛳️', name: ['南加州的鯨和船', 'Whales and ships off California'], text: ['南加州外海有藍鯨覓食，也有繁忙的航道。2012 年的研究在這裡用水下麥克風錄音，發現附近有軍艦聲納時，藍鯨比較少發出叫聲。美國海洋署說，船撞是藍鯨最大的威脅之一。', 'Blue whales feed off Southern California, right beside busy shipping lanes. A 2012 study recorded them with underwater microphones there and found they called less when navy sonar was nearby. NOAA says ship strikes are one of the biggest threats to blue whales.'], how: ['過第 5 關', 'Clear level 5'], date: ['2012', '2012'] },
    breath: { ico: '💨', name: ['鯨魚用肺呼吸', 'Whales breathe air'], text: ['藍鯨是哺乳類，不能在水裡呼吸。牠浮上水面，從頭頂的噴氣孔用力吐氣，噴出高高的水霧，再吸一大口氣潛下去。', 'Blue whales are mammals and cannot breathe underwater. They come up, blow hard through the blowholes on top of the head, making a tall misty spout, then take a big breath and dive again.'], how: ['失敗一次也能拿到', 'Fail once to get it'], date: ['哺乳類', 'Mammal'] },
    mask: { ico: '🔇', name: ['被蓋住的歌聲', 'A drowned-out song'], text: ['大船的噪音大多是低頻的，剛好和大型鯨魚的叫聲重疊，會讓牠們聽不清楚彼此，這叫<b>遮蔽</b>。噪音越大，能聽到同伴的範圍就越小。', 'Big ships make mostly low-pitched noise, the same range as big whales’ calls, so the whales struggle to hear each other. This is called <b>masking</b>. The louder the noise, the smaller the area where a friend can be heard.'], how: ['歌被蓋住一次，或過第 4 關', 'Get a song drowned out, or clear level 4'], date: ['遮蔽', 'Masking'] },
    clan: { ico: '👪', name: ['1+1+3 家族暗號', 'The 1+1+3 family code'], text: ['東加勒比海的抹香鯨，最常見的家族常用「1+1+3」：兩下慢的喀答、再三下快的。另一個比較少見的家族多半用別的節奏。家族不同，暗號（方言）也不同。', 'In the Eastern Caribbean, the most common sperm whale clan often uses “1+1+3”: two slow clicks, then three quick ones. A rarer clan mostly uses other rhythms. Different clans, different codes (dialects).'], how: ['在玩法二找到家人', 'Find your family in activity 2'], date: ['2016', '2016'] },
    alphabet: { ico: '🔤', name: ['抹香鯨的字母表', 'A sperm whale alphabet'], text: ['2024 年，科學家分析了將近 9,000 段 Coda，發現<b>節奏、速度、漸慢漸快、多加一下</b>可以組合出很多種，像一套「語音字母表」。不過牠們在說什麼，現在還不知道。', 'In 2024 scientists analysed nearly 9,000 codas and found that <b>rhythm, tempo, slowing or speeding up, and an extra click</b> combine into many kinds, like a “phonetic alphabet”. What the whales are saying is still unknown.'], how: ['學會四種節奏', 'Learn the four rhythm skills'], date: ['2024', '2024'] },
  };
  // 玩法二
  const ROUND_TEXT = {
    rhythm: { ico: '🥁', name: ['節奏', 'Rhythm'], intro: ['抹香鯨用一串「喀答」聊天，這叫 <b>Coda</b>。媽媽說的是家族暗號 <b>1+1+3</b>：喀……喀……喀喀喀。先<b>👂 聽</b>，再照著<b>點 5 下</b>！', 'Sperm whales chat with strings of clicks called <b>codas</b>. Mum is saying the family code <b>1+1+3</b>: click… click… click-click-click. <b>👂 Listen</b>, then <b>tap it 5 times</b>!'] },
    tempo: { ico: '⏩', name: ['速度', 'Tempo'], intro: ['一樣的節奏也可以<b>說快一點</b>。這次連<b>速度</b>也要一樣：點得跟媽媽一樣快！', 'The same rhythm can be said <b>faster</b>. This time match the <b>tempo</b> too: tap as fast as Mum!'] },
    rubato: { ico: '🐢', name: ['漸慢', 'Slowing'], intro: ['媽媽一段比一段<b>慢</b>（科學家叫它 rubato）。猜猜看，下一段要比最後一段<b>再慢一點</b>！', 'Mum says each coda a little <b>slower</b> than the last (scientists call it rubato). Guess the next one: a bit <b>slower still</b>!'] },
    orn: { ico: '✨', name: ['多一下', 'Extra click'], intro: ['這次最後<b>多加一下</b>（科學家叫它裝飾音）。數清楚：<b>6 下</b>！', 'This time there is <b>one extra click</b> at the end (scientists call it ornamentation). Count carefully: <b>6 taps</b>!'] },
    family: { ico: '👪', name: ['找家人', 'Find family'], intro: ['你在黑漆漆的深海迷路了！三隻抹香鯨都在喀答。聽一聽，<b>哪一隻說的是你家的 1+1+3？</b>', 'You are lost in the dark deep sea! Three sperm whales are clicking. Listen: <b>which one is saying your family’s 1+1+3?</b>'] },
  };
  const KIND_TEXT = { '5R': ['五下一樣快（別的家族）', 'Five even clicks (another clan)'], '4R': ['四下一樣快（別的家庭）', 'Four even clicks (another family)'], '3+1+1': ['先快後慢，順序反了', 'Quick then slow: backwards'], '6R': ['六下一樣快', 'Six even clicks'], '1+1+3': ['1+1+3', '1+1+3'], '1+1+3+': ['1+1+3 再多一下', '1+1+3 plus an extra click'] };

  // ---------- 狀態 ----------
  const okObj = (v) => (typeof v === 'object' && v && !Array.isArray(v) ? v : {});
  let records = load('kidsci-whalsnd-records', []).filter((k) => REC[k]);
  let best = okObj(load('kidsci-whalsnd-stars', {}));
  let codaDone = okObj(load('kidsci-whalsnd-coda', {}));
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const wg = { lv: 0, s: M.start(0), stage: 'ready', held: { up: false, down: false, sing: false }, keys: { up: false, down: false, sing: false }, steer: null, lungeReq: false, tries: 1, demo: false, auto: false, endT: 0, stars: 0, newBest: false, showRec: null, fresh: null, acc: 0, lastGulpT: -9, maskT: -9, songT: -9, heardT: -9, beat: 0, beatK: 0, spoutT: -9, arcs: [], gulpFx: null, result: null };
  const cd = { r: 0, phase: 'intro', seq: [], playEnd: 0, taps: [], lastTap: 0, verdict: null, pick: 0, picked: null, wrong: null, demo: false, who: -1, glow: [0, 0, 0, 0], rings: [], judgeT: 0, prevTotal: 0, nextRound: false };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); wg.fresh = id; save('kidsci-whalsnd-records', records);
    return true;
  }

  // ---------- 聲音 ----------
  const audio = { on: true, ctx: null, out: null, noise: null, roar: null, song: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.62;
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
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function gulpSnd(good) { burst('lowpass', 700, 90, 0.7, 0.55); tone('sine', 160, 60, 0.5, 0.45, 0.05); if (good) setTimeout(() => pop(660, 0.09), 380); else setTimeout(() => { tone('triangle', 330, 300, 0.22, 0.1); tone('triangle', 262, 180, 0.45, 0.1, 0.22); }, 380); }
  function spoutSnd() { burst('bandpass', 1400, 500, 0.9, 0.35, 0, 0.6); }
  function click(gain = 0.32, pitch = 1) { burst('highpass', 3200 * pitch, 2200 * pitch, 0.035, gain, 0, 0.9); tone('square', 1500 * pitch, 900, 0.025, 0.05); }
  /** 船的轟轟聲：level 0 就慢慢關掉。 */
  function setRoar(level, cutoff = 160) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start();
      audio.roar = { src, f, g };
    }
    audio.roar.g.gain.setTargetAtTime(Math.max(0.0001, level), t, 0.2);
    audio.roar.f.frequency.setTargetAtTime(cutoff, t, 0.2);
  }
  /** 鯨歌：低沉、慢慢滑下去的長音（真的藍鯨歌更低，手機喇叭播不出來，所以調高）。 */
  function songOn(on) {
    const a = on ? ac() : audio.ctx; if (!a) return;
    const t = a.currentTime;
    if (on && !audio.song) {
      const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), dep = a.createGain();
      o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = 150; o2.frequency.value = 300;
      o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(110, t + 3);
      o2.frequency.setValueAtTime(340, t); o2.frequency.exponentialRampToValueAtTime(220, t + 3);
      lfo.frequency.value = 5; dep.gain.value = 3; lfo.connect(dep); dep.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.3);
      const g2 = a.createGain(); g2.gain.value = 0.25; o.connect(g); o2.connect(g2).connect(g); g.connect(audio.out);
      o.start(); o2.start(); lfo.start();
      audio.song = { o, o2, g, lfo };
    } else if (!on && audio.song) {
      const s = audio.song; audio.song = null;
      s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0.0001, t, 0.08);
      setTimeout(() => { try { s.o.stop(); s.o2.stop(); s.lfo.stop(); } catch { /* 已經停了 */ } }, 400);
    }
  }
  function stopAll() { setRoar(0); songOn(false); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAll(); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 440;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { const j = shake > 0 && !reduce ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr, 0, 0, dpr, dpr * rnd(-j, j), dpr * rnd(-j, j)); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(4,14,30,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width;
    const px = align === 'center' ? clamp(x, w / 2 + 6, Math.max(w / 2 + 6, cw - w / 2 - 6)) : align === 'left' ? clamp(x, 6, Math.max(6, cw - w - 6)) : clamp(x, w + 6, cw - 6);
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, y);
    ctx.fillStyle = color; ctx.fillText(text, px, y);
  }
  /** 飄出來的字：一樣的字合併，不一樣的往下錯開。 */
  function floatText(text, x, y, big = false, cls = '') {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1700); return; }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; el.className = `${big ? 'big' : ''} ${cls}`.trim();
    el.style.left = `${clamp(x, 100, cw - 100)}px`; el.style.top = `${clamp(y, 70, ch - 50) + live.length * 36}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1700);
  }
  // 粒子
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt, drift = 0) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += (p.vx - (p.kind === 'confetti' || p.kind === 'spray' ? 0 : drift)) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy -= 30 * dt; p.vx *= 1 - dt; }
      else if (p.kind === 'confetti') { p.vy += 160 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spray') { p.vy += 120 * dt; p.vx *= 1 - dt * 2; }
      else if (p.kind === 'jet') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(210,240,255,${0.7 * a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'spray' || p.kind === 'jet') { ctx.fillStyle = `rgba(230,246,255,${0.8 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.6 - a * 0.6), 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'heart') { ctx.globalAlpha = Math.min(1, a * 2); ctx.font = `${p.r}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.col, p.x, p.y); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 380); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  const SNOW = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.6, 1.8), s: rnd(0.3, 1) }));
  function seaSnow(scroll) {
    ctx.fillStyle = 'rgba(220,235,255,.35)';
    for (const p of SNOW) { const x = (((p.x * cw - scroll * p.s * 40) % cw) + cw) % cw, y = (p.y * ch + time * 6 * p.s) % ch; ctx.globalAlpha = 0.25 + 0.4 * p.s; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  // ---------- 藍鯨 ----------
  /** 畫一隻藍鯨（往右游）。(hx, hy) 是嘴尖，len 是身長；mouth 0–1 張嘴、pouch 0–1 喉嚨鼓起來。 */
  function blueWhale(hx, hy, len, ang, mouth = 0, pouch = 0, alpha = 1, tint = null) {
    const Tk = len * 0.17, fl = Math.sin(time * 3.2) * 0.35;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.globalAlpha = alpha;
    // 尾鰭
    ctx.fillStyle = tint || '#4c7396';
    ctx.save(); ctx.translate(-len * 0.97, 0); ctx.rotate(fl);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-len * 0.06, -Tk * 0.9, -len * 0.12, -Tk * 1.1); ctx.quadraticCurveTo(-len * 0.07, -Tk * 0.2, -len * 0.03, 0); ctx.quadraticCurveTo(-len * 0.07, Tk * 0.2, -len * 0.12, Tk * 1.1); ctx.quadraticCurveTo(-len * 0.06, Tk * 0.9, 0, 0); ctx.fill();
    ctx.restore();
    // 喉嚨鼓起來（吞了一大池水）
    if (pouch > 0.01) {
      const px = -len * 0.2, py = Tk * 0.42, rx = len * (0.14 + 0.08 * pouch), ry = Tk * (0.35 + 1.05 * pouch);
      ctx.fillStyle = '#b9d2e3'; ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(90,120,150,.55)'; ctx.lineWidth = Math.max(1, len * 0.006);
      for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(px, py, rx * 0.95, ry * (0.2 + 0.12 * (k + 3)), 0, 0.15, Math.PI - 0.15); ctx.stroke(); }
    }
    // 身體
    const g = ctx.createLinearGradient(0, -Tk * 0.6, 0, Tk * 0.6);
    g.addColorStop(0, tint || '#557fa5'); g.addColorStop(0.55, tint || '#7da2c2'); g.addColorStop(1, tint || '#a9c3d8');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -Tk * 0.02);
    ctx.bezierCurveTo(-len * 0.04, -Tk * 0.35, -len * 0.14, -Tk * 0.5, -len * 0.32, -Tk * 0.52);
    ctx.bezierCurveTo(-len * 0.6, -Tk * 0.5, -len * 0.8, -Tk * 0.25, -len * 0.97, -Tk * 0.06);
    ctx.lineTo(-len * 0.97, Tk * 0.06);
    ctx.bezierCurveTo(-len * 0.8, Tk * 0.3, -len * 0.55, Tk * 0.55, -len * 0.3, Tk * 0.52);
    ctx.bezierCurveTo(-len * 0.16, Tk * 0.5, -len * 0.05, Tk * 0.3, 0, Tk * 0.06);
    ctx.closePath(); ctx.fill();
    // 斑點
    if (!tint) { ctx.fillStyle = 'rgba(200,220,236,.25)'; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.ellipse(-len * (0.28 + k * 0.065), -Tk * (0.15 + 0.12 * Math.sin(k * 2.3)), len * 0.012, Tk * 0.06, 0.4, 0, 7); ctx.fill(); } }
    // 喉嚨的摺痕
    if (!tint) { ctx.strokeStyle = 'rgba(70,100,130,.35)'; ctx.lineWidth = Math.max(0.8, len * 0.004); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-len * 0.03, Tk * (0.12 + k * 0.08)); ctx.lineTo(-len * 0.3, Tk * (0.32 + k * 0.05)); ctx.stroke(); } }
    // 小小的背鰭、胸鰭
    ctx.fillStyle = tint || '#4c7396';
    ctx.beginPath(); ctx.moveTo(-len * 0.74, -Tk * 0.34); ctx.lineTo(-len * 0.79, -Tk * 0.52); ctx.lineTo(-len * 0.81, -Tk * 0.3); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-len * 0.26, Tk * 0.36); ctx.quadraticCurveTo(-len * 0.32, Tk * (0.9 + 0.15 * Math.sin(time * 2)), -len * 0.37, Tk * 0.95); ctx.quadraticCurveTo(-len * 0.33, Tk * 0.55, -len * 0.3, Tk * 0.4); ctx.fill();
    // 嘴巴：下巴往下打開，看得到鯨鬚
    if (mouth > 0.02) {
      const a = mouth * 0.5, hingeX = -len * 0.2;
      ctx.save(); ctx.translate(hingeX, Tk * 0.03);
      ctx.fillStyle = '#3a1f2a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-hingeX, -Tk * 0.05); ctx.lineTo(Math.cos(a) * -hingeX, Math.sin(a) * -hingeX); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = Math.max(1, len * 0.005);
      for (let k = 1; k < 9; k++) { const x = (-hingeX * k) / 9; ctx.beginPath(); ctx.moveTo(x, -Tk * 0.04); ctx.lineTo(x, -Tk * 0.04 + Tk * 0.18); ctx.stroke(); }
      ctx.rotate(a); ctx.fillStyle = tint || '#a9c3d8'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-hingeX, 0); ctx.lineTo(-hingeX * 0.95, Tk * 0.18); ctx.lineTo(0, Tk * 0.3); ctx.fill();
      ctx.restore();
    } else if (!tint) { ctx.strokeStyle = 'rgba(30,50,70,.6)'; ctx.lineWidth = Math.max(1, len * 0.006); ctx.beginPath(); ctx.moveTo(-len * 0.005, Tk * 0.05); ctx.quadraticCurveTo(-len * 0.1, Tk * 0.12, -len * 0.21, Tk * 0.02); ctx.stroke(); }
    // 眼睛
    ctx.fillStyle = '#132233'; ctx.beginPath(); ctx.arc(-len * 0.205, -Tk * 0.04, Math.max(1.5, len * 0.009), 0, 7); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // ---------- 玩法一：藍鯨大口吞 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(wg.lv);
  let map = { X0: 0, GU: 1, ys: 0, k: 1 };
  function fitBlue() {
    const ys = 46 + Math.max(26, ch * 0.07);
    map = { X0: cw * (narrow ? 0.3 : 0.27), GU: cw / (narrow ? 9.5 : 10.5), ys, k: (ch - ys - 18) / lvNow().maxD };
  }
  const px = (x) => map.X0 + x * map.GU;
  const py = (y) => map.ys + y * map.k;
  const whaleLen = () => clamp(cw * 0.3, 128, 300);
  function resetBlue() {
    Object.assign(wg, { s: M.start(wg.lv), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, lungeReq: false, steer: null, lastGulpT: -9, maskT: -9, songT: -9, heardT: -9, spoutT: -9, arcs: [], gulpFx: null, result: null });
    wg.held = { up: false, down: false, sing: false }; wg.keys = { up: false, down: false, sing: false };
    parts.length = 0; stopAll();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || wg.stage === 'swim' || !M.LEVELS[i]) return;
    ac(); wg.lv = i; wg.tries = 1; wg.showRec = null; resetBlue(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startSwim(demo = false) {
    if (wg.stage === 'swim') return;
    ac(); if (wg.stage !== 'ready') resetBlue();
    wg.demo = !!demo; wg.stage = 'swim'; wg.showRec = null; wg.fresh = null;
    tone('sine', 300, 600, 0.3, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (wg.stage === 'swim') return; wg.tries++; resetBlue(); startSwim(); }
  function demo() { if (wg.stage === 'swim') return; resetBlue(); startSwim(true); }
  function lunge() { if (wg.stage !== 'swim' || wg.demo || wg.auto) return; ac(); wg.lungeReq = true; }
  function finish(res) {
    const s = wg.s; wg.endT = 0; stopAll(); wg.result = res;
    wg.held = { up: false, down: false, sing: false }; wg.keys = { up: false, down: false, sing: false }; wg.steer = null;
    if (res === 'full') {
      wg.stage = 'win'; wg.stars = M.stars(s, wg.lv);
      confetti(cw * 0.5, ch * 0.35); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480); buzz([40, 40, 80]);
      floatText(T('🎉 過關！', '🎉 Level clear!'), cw / 2, ch * 0.3, true);
      if (!wg.demo) {
        wg.newBest = wg.stars > (best[wg.lv] || 0);
        if (wg.newBest) { best[wg.lv] = wg.stars; save('kidsci-whalsnd-stars', best); }
        const id = lvNow().id;
        if (id === 'gulp') unlock('krill');
        if (id === 'sparse') unlock('hazen');
        if (id === 'deep') unlock('heart');
        if (id === 'ship') unlock('mask');
        if (id === 'calif') unlock('calif');
      }
    } else {
      wg.stage = 'fail';
      tone('sine', 500, 150, 0.6, 0.14); setTimeout(() => tone('triangle', 160, 90, 0.4, 0.16), 300); buzz([80, 50, 120]);
      shake = 0.4;
      if (res === 'air') { wg.spoutT = time; for (let i = 0; i < 40; i++) puff(px(0.6), map.ys, rnd(-60, 60), rnd(-260, -120), 'spray', rnd(2, 5), rnd(0.8, 1.4)); spoutSnd(); }
      floatText(res === 'air' ? T('噗哈！憋不住了！', 'Gasp! Out of breath!') : res === 'ship' ? T('🚢 好險！', '🚢 Close call!') : T('肚子扁扁……', 'Tummy empty…'), cw / 2, ch * 0.35, true);
      if (!wg.demo) unlock('breath');
    }
    renderPanel();
  }
  function onEvent(e) {
    const s = wg.s, hx = px(M.MOUTH), hy = py(s.y);
    if (e.k === 'lunge') { burst('lowpass', 300, 900, 0.5, 0.35); for (let i = 0; i < 10; i++) puff(hx - whaleLen() * rnd(0.3, 0.9), hy + rnd(-10, 10), rnd(-80, -20), rnd(-20, 20), 'bubble', rnd(2, 5), rnd(0.6, 1.2)); }
    else if (e.k === 'gulp') {
      wg.lastGulpT = time; wg.gulpFx = { ...e, t: time };
      const good = e.net >= 0;
      gulpSnd(good); buzz(good ? 50 : [30, 40, 30]);
      const txt = `${sgn(Math.round(e.gain))} ${T('收入', 'in')} −${e.cost} ${T('支出', 'out')} = ${sgn(Math.round(e.net))}`;
      floatText(`${good ? (e.f > 0.6 ? '😋' : '🙂') : '😖'} ${txt}`, hx + 40, hy - 70, e.net > 12, good ? '' : 'bad');
      if (!good && e.gain < 1) floatText(T('一口空水！', 'Just water!'), hx + 40, hy - 30, false, 'bad');
    } else if (e.k === 'breathe') { wg.spoutT = time; for (let i = 0; i < 26; i++) puff(px(-0.25) + rnd(-4, 4), map.ys - 6, rnd(-40, 40), rnd(-220, -110), 'spray', rnd(2, 4.5), rnd(0.7, 1.2)); spoutSnd(); }
    else if (e.k === 'fed') { ding(); floatText(T('🍽️ 吃飽了！', '🍽️ Full!'), cw / 2, ch * 0.3, true); }
    else if (e.k === 'singstart') { songOn(true); wg.songT = time; }
    else if (e.k === 'songcut') { songOn(false); floatText(T('🎵 歌沒唱完', '🎵 Song cut short'), hx + 30, hy - 60); }
    else if (e.k === 'song') {
      songOn(false);
      if (e.heard) { wg.heardT = time; ding(); setTimeout(() => tone('sine', 220, 150, 1.2, 0.12), 500); floatText(T('💙 同伴聽到了！', '💙 Your friend heard you!'), cw * 0.6, ch * 0.45, true); for (let i = 0; i < 8; i++) puff(cw - 40 + rnd(-20, 10), ch * 0.5 + rnd(-30, 30), rnd(-60, -10), rnd(-40, -10), 'heart', 18, 1.6, '💙'); }
      else { wg.maskT = time; tone('sawtooth', 120, 70, 0.6, 0.06); floatText(T('🚢 被噪音蓋住了…', '🚢 Drowned out…'), cw * 0.6, ch * 0.45, true, 'bad'); if (!wg.demo) unlock('mask'); }
    }
  }
  function stepBlue(dt) {
    stepParts(dt, wg.stage === 'swim' ? map.GU * M.SPEED : 0);
    const lv = wg.lv;
    if (wg.stage === 'swim') {
      const s0 = wg.s;
      let inp;
      if (wg.demo || wg.auto) inp = M.autopilot(s0, lv);
      else {
        const up = wg.held.up || wg.keys.up || (wg.steer !== null && wg.steer < s0.y - 3);
        const down = wg.held.down || wg.keys.down || (wg.steer !== null && wg.steer > s0.y + 3);
        inp = { up, down, lunge: wg.lungeReq, sing: wg.held.sing || wg.keys.sing };
      }
      wg.lungeReq = false;
      wg.acc += dt;
      let first = true;
      while (wg.acc >= DT && wg.stage === 'swim') {
        wg.acc -= DT;
        wg.s = M.step(wg.s, first ? inp : { ...inp, lunge: false }, DT, lv); first = false;
        for (const e of wg.s.ev) onEvent(e);
        if (wg.s.res) { finish(wg.s.res); break; }
      }
      // 船的聲音
      const sh = wg.s.ship;
      if (sh && sh.on && wg.stage === 'swim') { const d = Math.abs(sh.x); setRoar(clamp(0.5 - d / 40, 0, 0.45), 140 + 200 * clamp(1 - d / 20, 0, 1)); } else setRoar(0);
      // 唱歌的聲波
      if (wg.s.sing > 0 && Math.random() < dt * 4) wg.arcs.push({ x: px(M.MOUTH), y: py(wg.s.y), r: 10, ok: M.snrNow(wg.s, lv) >= M.NEED_SNR });
    } else wg.endT += dt;
    for (const a of wg.arcs) a.r += dt * 260;
    wg.arcs = wg.arcs.filter((a) => a.r < cw);
    // 心跳
    wg.beat += dt * (wg.s.hr / 60); if (wg.beat >= 1) { wg.beat -= 1; wg.beatK = 1; }
    wg.beatK = Math.max(0, wg.beatK - dt * 4);
    updateBlue();
  }
  function drawSwarm(w) {
    const cx = px(w.x), cy = py(w.y), rx = w.rx * map.GU, ry = w.ry * map.k;
    if (cx < -rx - 10 || cx > cw + rx + 10) return;
    const n = Math.round(6 + 80 * w.d);
    if (w.d > 0.5) { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry) * 1.2); g.addColorStop(0, 'rgba(255,140,120,.28)'); g.addColorStop(1, 'rgba(255,140,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.3, ry * 1.3, 0, 0, 7); ctx.fill(); }
    let a = w.seed;
    const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    const sz = Math.max(1.4, Math.min(2.6, map.GU / 30));
    for (let i = 0; i < n; i++) {
      const ang = r() * 6.283, rr = Math.sqrt(r()), ph = r() * 6.28;
      const x = cx + Math.cos(ang) * rr * rx + Math.sin(time * 2 + ph) * 2, y = cy + Math.sin(ang) * rr * ry + Math.cos(time * 1.7 + ph) * 2;
      ctx.fillStyle = i % 3 ? '#ff9c86' : '#ffc8a8';
      ctx.fillRect(x - sz, y - sz * 0.5, sz * 2, sz);
    }
  }
  function drawShip(sh) {
    const x = px(sh.x), y = map.ys;
    // 噪音圈（在水裡擴散）
    const near = Math.abs(sh.x) < 30;
    if (near) {
      const base = clamp(x, -40, cw + 40);
      for (let k = 0; k < 5; k++) {
        const r = ((time * 90 + k * 60) % 300) + 20, al = (1 - r / 320) * 0.5 * clamp(1 - Math.abs(sh.x) / 30, 0.15, 1);
        ctx.strokeStyle = `rgba(255,120,80,${al})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(base - 10, y + 8, r, 0.05, Math.PI - 0.05); ctx.stroke();
      }
    }
    if (x > -120 && x < cw + 120) {
      const w = clamp(cw * 0.28, 120, 240), hgt = w * 0.18;
      ctx.fillStyle = '#c84b3a'; ctx.beginPath(); ctx.moveTo(x - w * 0.5, y - hgt * 0.4); ctx.lineTo(x + w * 0.55, y - hgt * 0.4); ctx.lineTo(x + w * 0.45, y + hgt * 0.45); ctx.lineTo(x - w * 0.45, y + hgt * 0.45); ctx.fill();
      ctx.fillStyle = '#2b3f55'; ctx.fillRect(x - w * 0.5, y - hgt * 0.75, w * 1.0, hgt * 0.38);
      const cols = ['#e8a33d', '#4f8fc0', '#7cc08a', '#d66a5b'];
      for (let k = 0; k < 7; k++) { ctx.fillStyle = cols[k % 4]; ctx.fillRect(x - w * 0.4 + k * w * 0.11, y - hgt * 1.25, w * 0.1, hgt * 0.5); }
      ctx.fillStyle = '#f1f1f1'; ctx.fillRect(x - w * 0.48, y - hgt * 1.7, w * 0.12, hgt * 0.95);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + w * 0.5 + k * 14 + (time * 30) % 14, y + 2, 5 - k, 0, 7); ctx.fill(); }
    } else if (sh.x > 0) label(`🚢 ${Math.round(sh.x)} km`, cw - 64, y - 12, { size: 13, color: '#ffd0c0', align: 'right' });
  }
  function drawBlue() {
    fitBlue();
    const s = wg.s, lv = lvNow(), ys = map.ys;
    // 天空
    let g = ctx.createLinearGradient(0, 0, 0, ys); g.addColorStop(0, '#79b6e6'); g.addColorStop(1, '#cfe6f3');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ys);
    // 海
    g = ctx.createLinearGradient(0, ys, 0, ch); g.addColorStop(0, '#1d78a8'); g.addColorStop(0.35, '#0f4a78'); g.addColorStop(1, lv.maxD > 200 ? '#030d24' : '#07254a');
    ctx.fillStyle = g; ctx.fillRect(0, ys, cw, ch - ys);
    // 陽光
    ctx.fillStyle = 'rgba(200,240,255,.05)';
    for (let k = 0; k < 5; k++) { const x0 = ((k * 0.23 + 0.05 - time * 0.01) % 1.2) * cw; ctx.beginPath(); ctx.moveTo(x0, ys); ctx.lineTo(x0 + 40, ys); ctx.lineTo(x0 - 60, ys + (ch - ys) * 0.6); ctx.lineTo(x0 - 120, ys + (ch - ys) * 0.6); ctx.fill(); }
    seaSnow(time * (wg.stage === 'swim' ? 1 : 0.2));
    // 水面波浪
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= cw; x += 8) ctx.lineTo(x, ys + Math.sin(x * 0.04 + time * 3) * 2.2);
    ctx.stroke();
    // 深度刻度
    ctx.font = `600 ${narrow ? 10 : 11}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(190,220,240,.5)';
    for (let d = 50; d < lv.maxD - 10; d += lv.maxD > 200 ? 100 : 50) { ctx.fillRect(0, py(d), 8, 1); ctx.fillText(`${d} m`, 10, py(d)); }
    // 磷蝦
    for (const w of s.swarms) drawSwarm(w);
    // 同伴（右邊很遠）
    if (lv.friend) {
      const fy = py(Math.min(lv.maxD * 0.4, 110));
      blueWhale(cw - whaleLen() * 0.4, fy, whaleLen() * 0.36, Math.PI, 0, 0, 0.6, '#6d8fb0');
      label(T(`同伴在 ${lv.friend} km 外 →`, `Friend ${lv.friend} km away →`), cw - 8, fy + 24, { size: narrow ? 11 : 12, color: '#cfe8ff', align: 'right' });
      if (time - wg.heardT < 2.5) for (let k = 0; k < 3; k++) { const r = ((time - wg.heardT) * 200 + k * 40); ctx.strokeStyle = `rgba(255,170,210,${0.7 - r / 600})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cw + 10, fy, r, Math.PI * 0.7, Math.PI * 1.3); ctx.stroke(); }
    }
    // 船
    if (s.ship && s.ship.on) drawShip(s.ship);
    // 歌聲
    for (const a of wg.arcs) { ctx.strokeStyle = a.ok ? `rgba(140,220,255,${0.8 - a.r / cw})` : `rgba(150,150,160,${0.55 - a.r / (cw * 1.4)})`; ctx.lineWidth = 3; ctx.setLineDash(a.ok ? [] : [6, 8]); ctx.beginPath(); ctx.arc(a.x, a.y, a.r, -0.5, 0.5); ctx.stroke(); ctx.setLineDash([]); }
    // 橘色圈：現在按，嘴巴會衝到這裡
    const busy = s.surge > 0 || s.filter > 0;
    if (wg.stage === 'swim' || wg.stage === 'ready') {
      const bx = px(M.BRK), by = py(s.y), r = Math.max(14, Math.min(0.62 * map.GU, 20 * map.k));
      ctx.strokeStyle = busy ? 'rgba(255,170,90,.25)' : `rgba(255,160,60,${0.65 + 0.3 * Math.sin(time * 6)})`; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.ellipse(bx, by, r, Math.max(14, 20 * map.k * 0.6), 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (!busy && wg.lv === 0) label('😮', bx, by, { size: 15 });
      // 有一團密的磷蝦正好在圈裡：圈變亮
      const inRing = s.swarms.some((w) => Math.abs(w.x - M.BRK) < w.rx * 0.6 && Math.abs(w.y - s.y) < w.ry * 0.5 && w.d > 0.3);
      if (inRing && !busy && wg.stage === 'swim') { ctx.fillStyle = 'rgba(255,190,90,.18)'; ctx.beginPath(); ctx.ellipse(bx, by, r, Math.max(14, 20 * map.k * 0.6), 0, 0, 7); ctx.fill(); }
    }
    // 鯨魚
    const surge = s.surge > 0 ? 1 - s.surge / M.SURGE_T : 0;
    const mouth = s.surge > 0 ? Math.min(1, surge * 1.8) : 0;
    const pouch = s.filter > 0 ? Math.min(1, s.filter / M.FILTER_T * 1.3) : s.surge > 0 ? surge * 0.8 : 0;
    const lunge = s.surge > 0 ? surge * map.GU * 0.9 : s.filter > 0 ? (s.filter / M.FILTER_T) * map.GU * 0.9 : 0;
    const ang = clamp(s.vy / M.V_DIVE, -1, 1) * 0.35;
    let wy = py(s.y);
    if (wg.stage === 'fail' && wg.result === 'air') wy = mix(wy, map.ys, Math.min(1, wg.endT * 2));
    if (wg.stage === 'fail' && wg.result === 'hungry') wy = Math.min(ch - 50, wy + Math.min(30, wg.endT * 20));
    blueWhale(px(M.MOUTH) + lunge, wy, whaleLen(), wg.stage === 'fail' && wg.result === 'hungry' ? 0.12 * Math.sin(time * 2) : ang, mouth, pouch);
    // 濾水：水從嘴邊噴出去
    if (s.filter > 0 && Math.random() < 0.6) puff(px(M.MOUTH) + lunge - whaleLen() * 0.1, wy + whaleLen() * 0.04, rnd(-40, 60), rnd(-30, 30), 'jet', rnd(1.5, 3), rnd(0.3, 0.6));
    if (wg.stage === 'fail' && wg.result === 'hungry') label('💫', px(M.MOUTH) - whaleLen() * 0.2, wy - 28, { size: 22 });
    if (wg.stage === 'fail' && wg.result === 'ship') label('😱', px(M.MOUTH) - whaleLen() * 0.18, wy - 26, { size: 24 });
    drawParts();
    // 標題（開始前、結束後）
    if (wg.stage !== 'swim') {
      label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${wg.lv + 1} 關：`, `Level ${wg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, cw / 2, 60, { size: narrow ? 13 : 15, color: '#0d2b45', outline: 'rgba(255,255,255,.85)' });
    }
    if (wg.demo) label(T('👀 隊長示範', '👀 Captain demo'), cw / 2, ys + 18, { size: 13, color: '#fff3d6' });
    if (wg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('磷蝦進橘色圈就按 😮', 'Press 😮 when krill is in the ring'), cw / 2, ys + (ch - ys) * 0.72, { size: narrow ? 14 : 17, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    hud(); if (lv.friend) noiseMeter();
  }
  /** 上面一條：能量、氧氣、心跳、深度。 */
  function hud() {
    const s = wg.s, h = 40, y0 = 4, right = cw - 58;
    ctx.fillStyle = 'rgba(5,16,32,.78)'; ctx.beginPath(); ctx.roundRect(4, y0, right - 4, h, 12); ctx.fill();
    const bw = narrow ? 62 : 104, fs = narrow ? 11 : 12.5;
    const bar = (x, ico, v, col, text) => {
      ctx.font = `${narrow ? 15 : 17}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(ico, x, y0 + h / 2);
      const bx = x + (narrow ? 20 : 24), by = y0 + 13, bh = 14;
      ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 7); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(0, (bw * v) / 100), bh, 7); ctx.fill();
      ctx.font = `800 ${fs}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeText(text, bx + bw / 2, by + bh / 2 + 0.5); ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5);
      return bx + bw + (narrow ? 6 : 12);
    };
    let x = 10;
    x = bar(x, '🍽️', s.E, s.fed ? '#f4c26f' : s.E > 50 ? '#5be28a' : s.E > 25 ? '#ffc34d' : '#ff6b5a', s.fed ? T('飽', 'Full') : `${Math.round(s.E)}`);
    const lowO = s.O < 30 && s.y >= M.SURF;
    x = bar(x, '🫁', s.O, lowO ? `rgba(255,107,90,${0.7 + 0.3 * Math.sin(time * 10)})` : '#5fd0f0', `${Math.round(s.O)}`);
    // 心跳
    const k = 1 + 0.35 * wg.beatK;
    ctx.save(); ctx.translate(x + 9, y0 + h / 2); ctx.scale(k, k); ctx.font = `${narrow ? 15 : 17}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💓', 0, 0); ctx.restore();
    ctx.font = `800 ${fs}px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd6e0';
    const hrT = `${Math.round(s.hr)}${narrow ? '' : T(' 下/分', '/min')}`;
    ctx.fillText(hrT, x + 20, y0 + h / 2);
    x += 22 + ctx.measureText(hrT).width + (narrow ? 6 : 12);
    ctx.fillStyle = '#cfe8ff'; const dT = `↓${Math.round(s.y)} m`;
    if (x + ctx.measureText(dT).width < right) ctx.fillText(dT, x, y0 + h / 2);
  }
  /** 右下角：同伴那裡，歌聲和噪音誰比較大。 */
  function noiseMeter() {
    const s = wg.s, lv = lvNow(), w = narrow ? 138 : 178, h = narrow ? 70 : 78, x0 = cw - w - 8, y0 = ch - h - 8;
    const song = M.songAt(lv.friend), noise = s.ship && s.ship.on ? M.noiseAt(Math.abs(s.ship.x - lv.friend)) : M.NL0, snr = song - noise, ok = snr >= M.NEED_SNR;
    ctx.fillStyle = 'rgba(5,16,32,.8)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    ctx.strokeStyle = ok ? '#5be28a' : '#ff6b5a'; ctx.lineWidth = 2; ctx.stroke();
    const fs = narrow ? 10.5 : 12;
    ctx.font = `800 ${fs}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e6f2ff';
    ctx.fillText(`🎵 ${T('唱給同伴', 'Songs')} ${s.songs}/${lv.songs}`, x0 + 8, y0 + 11);
    const lo = 80, hi = 130, bx = x0 + 26, bw = w - 34;
    const row = (y, ico, v, col) => { ctx.font = `${fs + 1}px ${FONT}`; ctx.fillText(ico, x0 + 7, y); ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, y - 5, bw, 10); ctx.fillStyle = col; ctx.fillRect(bx, y - 5, bw * clamp((v - lo) / (hi - lo), 0, 1), 10); ctx.fillStyle = '#e6f2ff'; };
    row(y0 + (narrow ? 28 : 31), '🎵', song, '#8cdcff');
    row(y0 + (narrow ? 42 : 46), '🚢', noise, '#ff8a6a');
    ctx.font = `800 ${fs}px ${FONT}`; ctx.fillStyle = ok ? '#7ff0a5' : '#ff9b8a';
    ctx.fillText(ok ? T(`✅ 聽得到（+${Math.round(snr)} dB）`, `✅ Can hear (+${Math.round(snr)} dB)`) : T(`❌ 太吵了（${snr >= 0 ? '+' : '−'}${Math.abs(Math.round(snr))} dB）`, `❌ Too noisy (${snr >= 0 ? '+' : '−'}${Math.abs(Math.round(snr))} dB)`), x0 + 8, y0 + h - 11);
  }

  // ---------- 玩法二：抹香鯨喀答 ----------
  const round = () => M.ROUNDS[cd.r];
  const nowMs = () => performance.now();
  function resetCoda(r = cd.r) {
    Object.assign(cd, { r, phase: 'intro', seq: [], playEnd: 0, taps: [], lastTap: 0, verdict: null, pick: 0, picked: null, wrong: null, demo: false, who: -1, rings: [], judgeT: 0, nextRound: false });
  }
  /** 排好要播放的喀答：list 是 [[誰, 間隔陣列], …]。 */
  function playSeq(list) {
    ac();
    const t0 = nowMs() + 500; let t = t0;
    cd.seq = [];
    list.forEach(([who, gaps], idx) => {
      const times = M.demoTimes(gaps);
      for (const dt of times) cd.seq.push({ t: t + dt, who, idx });
      t += times[times.length - 1] + (idx < list.length - 1 ? 1100 : 0);
    });
    cd.playEnd = t + 200; cd.taps = []; cd.verdict = null;
  }
  function listen() {
    const R = round();
    if (R.id === 'family') { const P = M.PICKS[cd.pick]; playSeq(P.opts.map((g, i) => [i + 1, g])); cd.phase = 'listen'; cd.wrong = null; cd.picked = null; }
    else { playSeq(R.play.map((g) => [1, g])); cd.phase = 'listen'; }
    renderPanel();
  }
  function tap() {
    if (tab !== 'coda') return;
    ac();
    if (cd.phase === 'intro' || cd.phase === 'judge') return;
    if (cd.phase !== 'tap' || cd.demo) return;
    const t = nowMs();
    cd.taps.push(t); cd.lastTap = t; click(0.36, 0.85); cd.glow[0] = 1; cd.rings.push({ who: 0, r: 0 });
    buzz(12);
    if (cd.taps.length >= round().copy.length + 1) setTimeout(() => judge(), 180);
    updateCoda();
  }
  function judge() {
    if (cd.phase !== 'tap' || !cd.taps.length) return;
    const R = round(), prev = R.play[R.play.length - 1].reduce((a, b) => a + b, 0);
    const v = M.codaCheck(cd.taps.map((t) => t - cd.taps[0]), R.copy, R.check, prev);
    cd.verdict = v; cd.phase = 'judge'; cd.judgeT = time;
    if (v.ok) {
      ding(); setTimeout(() => pop(1320, 0.1), 220); buzz([30, 40, 60]);
      for (let i = 0; i < 10; i++) puff(cw / 2 + rnd(-60, 60), ch * 0.3 + rnd(-20, 20), rnd(-40, 40), rnd(-80, -20), 'heart', 18, 1.6, '💙');
      if (!cd.demo) {
        codaDone[R.id] = true; save('kidsci-whalsnd-coda', codaDone);
        if (['rhythm', 'tempo', 'rubato', 'orn'].every((k) => codaDone[k])) unlock('alphabet');
      }
    } else { tone('triangle', 300, 200, 0.3, 0.1); buzz([40, 40, 40]); }
    renderPanel();
  }
  function codaDemo() {
    if (cd.phase === 'listen') return;
    const R = round(); if (R.id === 'family') return;
    ac(); cd.demo = true; cd.phase = 'tap'; cd.taps = []; cd.verdict = null;
    const times = M.demoTimes(R.copy), t0 = nowMs() + 400;
    cd.seq = times.map((dt) => ({ t: t0 + dt, who: 0, demo: true }));
    cd.playEnd = t0 + times[times.length - 1] + 300;
    renderPanel();
  }
  function pickWhale(i) {
    if (tab !== 'coda' || round().id !== 'family' || cd.phase !== 'pick') return;
    const P = M.PICKS[cd.pick];
    if (i === P.fam) {
      cd.picked = i; ding(); buzz([30, 40, 60]);
      for (let k = 0; k < 10; k++) puff(whalePos(i + 1).x + rnd(-30, 30), whalePos(i + 1).y - 30, rnd(-40, 40), rnd(-90, -30), 'heart', 18, 1.6, '💙');
      if (cd.pick < M.PICKS.length - 1) { cd.phase = 'picked'; }
      else { cd.phase = 'done'; codaDone.family = true; save('kidsci-whalsnd-coda', codaDone); unlock('clan'); confetti(cw / 2, ch * 0.4); setTimeout(() => ding(), 250); }
    } else { cd.wrong = i; tone('triangle', 260, 180, 0.35, 0.12); buzz([40, 40, 40]); cd.phase = 'wrongpick'; }
    renderPanel();
  }
  function nextPick() { cd.pick++; cd.picked = null; cd.wrong = null; listen(); }
  function nextRound() {
    const n = cd.r + 1;
    if (n < M.ROUNDS.length) { resetCoda(n); pop(600, 0.1); renderPanel(); }
  }
  function stepCoda(dt) {
    stepParts(dt);
    const t = nowMs();
    // 播放排好的喀答
    while (cd.seq.length && cd.seq[0].t <= t) {
      const c = cd.seq.shift();
      cd.glow[c.who] = 1; cd.rings.push({ who: c.who, r: 0 }); cd.who = c.who;
      click(c.demo ? 0.36 : 0.32, c.who === 0 ? 0.85 : round().id === 'family' ? [1, 1, 0.8, 1.15][c.who] : 1);
      if (c.demo) cd.taps.push(c.t);
    }
    if (cd.phase === 'listen' && !cd.seq.length && t > cd.playEnd) {
      cd.who = -1;
      cd.phase = round().id === 'family' ? 'pick' : 'tap'; cd.taps = [];
      renderPanel();
    }
    if (cd.demo && cd.phase === 'tap' && !cd.seq.length && t > cd.playEnd) { judge(); cd.demo = false; renderPanel(); }
    if (cd.phase === 'tap' && !cd.demo && cd.taps.length && t - cd.lastTap > 1600) judge();
    for (let i = 0; i < 4; i++) cd.glow[i] = Math.max(0, cd.glow[i] - dt * 3);
    for (const r of cd.rings) r.r += dt * 260;
    cd.rings = cd.rings.filter((r) => r.r < 260);
    updateCoda();
  }
  function whalePos(who) {
    if (who === 0) return { x: cw * 0.5, y: ch * (narrow ? 0.66 : 0.68), s: 0.8, dir: 1 };
    if (round().id !== 'family') return { x: cw * 0.5, y: ch * 0.3, s: 1.25, dir: -1 };
    const xs = [0.2, 0.5, 0.8];
    return { x: cw * xs[who - 1], y: ch * (who === 2 ? 0.25 : 0.4), s: cw < 360 ? 0.62 : narrow ? 0.72 : 1, dir: who === 1 ? 1 : who === 3 ? -1 : 1 };
  }
  /** 抹香鯨：大大的方頭。 */
  function spermWhale(x, y, sc, dir, glow, mood = '') {
    const L0 = clamp(cw * 0.24, 110, 230) * sc, H = L0 * 0.26;
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    if (glow > 0) { const g = ctx.createRadialGradient(L0 * 0.35, 0, 0, L0 * 0.35, 0, L0 * 0.5); g.addColorStop(0, `rgba(140,220,255,${0.35 * glow})`); g.addColorStop(1, 'rgba(140,220,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(L0 * 0.35, 0, L0 * 0.5, 0, 7); ctx.fill(); }
    const fl = Math.sin(time * 2.5 + x) * 0.3;
    ctx.fillStyle = '#4b5360';
    ctx.save(); ctx.translate(-L0 * 0.5, H * 0.1); ctx.rotate(fl);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-L0 * 0.08, -H * 0.7, -L0 * 0.14, -H * 0.75); ctx.lineTo(-L0 * 0.04, 0); ctx.lineTo(-L0 * 0.14, H * 0.75); ctx.quadraticCurveTo(-L0 * 0.08, H * 0.7, 0, 0); ctx.fill(); ctx.restore();
    const g = ctx.createLinearGradient(0, -H, 0, H); g.addColorStop(0, '#5d6878'); g.addColorStop(1, '#3c434f');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(L0 * 0.5, -H * 0.55); ctx.lineTo(L0 * 0.5, H * 0.3);
    ctx.quadraticCurveTo(L0 * 0.48, H * 0.5, L0 * 0.4, H * 0.5);
    ctx.lineTo(L0 * 0.05, H * 0.5); ctx.quadraticCurveTo(-L0 * 0.3, H * 0.45, -L0 * 0.5, H * 0.12);
    ctx.lineTo(-L0 * 0.5, -H * 0.05); ctx.quadraticCurveTo(-L0 * 0.25, -H * 0.4, 0, -H * 0.5);
    ctx.quadraticCurveTo(L0 * 0.3, -H * 0.62, L0 * 0.45, -H * 0.6); ctx.quadraticCurveTo(L0 * 0.5, -H * 0.58, L0 * 0.5, -H * 0.55); ctx.fill();
    ctx.fillStyle = '#d9dde3'; ctx.beginPath(); ctx.moveTo(L0 * 0.42, H * 0.42); ctx.lineTo(L0 * 0.05, H * 0.46); ctx.lineTo(L0 * 0.05, H * 0.56); ctx.lineTo(L0 * 0.4, H * 0.52); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1.2; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-L0 * (0.05 + k * 0.08), -H * 0.38); ctx.quadraticCurveTo(-L0 * (0.07 + k * 0.08), 0, -L0 * (0.05 + k * 0.08), H * 0.35); ctx.stroke(); }
    ctx.fillStyle = '#4b5360'; ctx.beginPath(); ctx.moveTo(L0 * 0.08, H * 0.42); ctx.quadraticCurveTo(L0 * 0.02, H * 0.85, -L0 * 0.04, H * 0.8); ctx.quadraticCurveTo(L0 * 0.0, H * 0.5, L0 * 0.02, H * 0.42); ctx.fill();
    ctx.fillStyle = '#10151c'; ctx.beginPath(); ctx.arc(L0 * 0.18, H * 0.12, Math.max(2, L0 * 0.016), 0, 7); ctx.fill();
    if (mood === 'happy') { ctx.strokeStyle = '#10151c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(L0 * 0.25, H * 0.34, L0 * 0.04, 0.2, Math.PI - 0.2); ctx.stroke(); }
    ctx.restore();
    if (mood === 'huh') label('❓', x + dir * L0 * 0.4, y - H * 1.1 + Math.sin(time * 6) * 3, { size: 24 });
    if (mood === 'happy') label('💙', x + dir * L0 * 0.4, y - H * 1.1 + Math.sin(time * 4) * 3, { size: 20 });
  }
  /** 下面的時間軸：白點是要模仿的，橘點是你點的。 */
  function timeline() {
    const R = round(); if (R.id === 'family') return;
    const x0 = narrow ? 64 : 90, x1 = cw - 16, y2 = ch - (narrow ? 34 : 40), y1 = y2 - (narrow ? 22 : 26);
    ctx.fillStyle = 'rgba(5,16,32,.72)'; ctx.beginPath(); ctx.roundRect(6, y1 - 16, cw - 12, y2 - y1 + 32, 12); ctx.fill();
    const want = R.copy, wTimes = M.demoTimes(want), wTot = wTimes[wTimes.length - 1];
    const v = cd.verdict, mine = cd.taps.length ? cd.taps.map((t) => t - cd.taps[0]) : [];
    // 比節奏：各自除以自己的總長；比速度：用同一把尺
    const absScale = R.check === 'tempo' || R.check === 'rubato';
    const span = absScale ? Math.max(wTot, mine.length ? mine[mine.length - 1] : 0, 1) * 1.05 : 1;
    const X = (t, tot) => x0 + (x1 - x0 - 10) * (absScale ? t / span : t / (tot || 1));
    ctx.font = `700 ${narrow ? 11 : 12}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#cfe8ff'; ctx.fillText(R.id === 'rubato' ? T('下一段', 'Next') : T('媽媽', 'Mum'), 12, y1);
    ctx.fillStyle = '#ffc89a'; ctx.fillText(T('你', 'You'), 12, y2);
    const showWant = cd.phase === 'judge' || R.id !== 'rubato';
    if (showWant) wTimes.forEach((t, i) => { ctx.fillStyle = v && !v.ok && v.why === 'rhythm' && (i === v.worst || i === v.worst + 1) ? '#ff9b8a' : '#ffffff'; ctx.beginPath(); ctx.arc(X(t, wTot), y1, narrow ? 5 : 6, 0, 7); ctx.fill(); });
    else { ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillText('? ? ?', X(0, 1), y1); }
    const mTot = mine.length ? mine[mine.length - 1] : 1;
    mine.forEach((t, i) => { ctx.fillStyle = '#ff9a4d'; ctx.beginPath(); ctx.arc(mine.length === 1 ? x0 : X(t, mTot), y2, narrow ? 5 : 6, 0, 7); ctx.fill(); });
    if (cd.phase === 'tap' && !cd.demo) { ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'right'; ctx.fillText(`${cd.taps.length} / ${want.length + 1}`, x1, y2 - 13); }
  }
  function drawCoda() {
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#0b2a4a'); g.addColorStop(1, '#020812');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    seaSnow(time * 0.2);
    const R = round(), fam = R.id === 'family';
    const P = fam ? M.PICKS[cd.pick] : null;
    // 喀答圈
    for (const r of cd.rings) { const p = whalePos(r.who), L0 = clamp(cw * 0.24, 110, 230) * p.s; ctx.strokeStyle = r.who === 0 ? `rgba(255,170,90,${1 - r.r / 260})` : `rgba(160,225,255,${1 - r.r / 260})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x + p.dir * L0 * 0.5, p.y - L0 * 0.08, 8 + r.r * 0.6, 0, 7); ctx.stroke(); }
    if (fam) {
      for (let i = 1; i <= 3; i++) {
        const p = whalePos(i), on = cd.who === i && cd.phase === 'listen';
        const mood = cd.picked === i - 1 ? 'happy' : cd.wrong === i - 1 ? 'huh' : '';
        spermWhale(p.x, p.y, p.s, p.dir, Math.max(cd.glow[i], on ? 0.4 : 0), mood);
        label(['A', 'B', 'C'][i - 1], p.x, p.y + clamp(cw * 0.24, 110, 230) * p.s * 0.28 + 12, { size: 15, color: cd.phase === 'pick' ? '#ffd34d' : '#a9c4dc' });
        if (cd.wrong === i - 1) label(L(KIND_TEXT[P.kinds[i - 1]]), p.x, p.y - clamp(cw * 0.24, 110, 230) * p.s * 0.45, { size: narrow ? 11 : 12.5, color: '#ffcbbf' });
      }
    } else {
      const p = whalePos(1), v = cd.verdict;
      spermWhale(p.x, p.y, p.s, p.dir, cd.glow[1], cd.phase === 'judge' ? (v && v.ok ? 'happy' : 'huh') : '');
      label(T('媽媽', 'Mum'), p.x, p.y - clamp(cw * 0.24, 110, 230) * p.s * 0.38, { size: 13, color: '#cfe8ff' });
    }
    const me = whalePos(0);
    spermWhale(me.x, me.y, me.s, 1, cd.glow[0], cd.phase === 'done' || (cd.verdict && cd.verdict.ok && cd.phase === 'judge') ? 'happy' : '');
    label(T('你（小抹香鯨）', 'You (calf)'), me.x, me.y + clamp(cw * 0.24, 110, 230) * me.s * 0.32 + 8, { size: 12, color: '#ffd9b8' });
    drawParts();
    // 上方提示
    const head = cd.phase === 'listen' ? T('👂 仔細聽……', '👂 Listen carefully…') : cd.phase === 'tap' ? (cd.demo ? T('👀 隊長示範', '👀 Captain demo') : T('👆 換你！點畫面或按空白鍵', '👆 Your turn! Tap the screen or press Space')) : cd.phase === 'pick' ? T('哪一隻是你的家人？點牠！', 'Which one is your family? Tap it!') : '';
    if (head) label(head, cw / 2, 22, { size: narrow ? 14 : 17, color: '#fff3d6' });
    label(`${ROUND_TEXT[R.id].ico} ${T(`第 ${cd.r + 1} 題：`, `Task ${cd.r + 1}: `)}${L(ROUND_TEXT[R.id].name)}${fam ? ` ${cd.pick + 1}/${M.PICKS.length}` : ''}`, 12, head ? 46 : 22, { size: narrow ? 12 : 13.5, color: '#a9d6ff', align: 'left' });
    timeline();
  }

  // ---------- 版面 ----------
  function blueTalk() {
    const lv = lvNow(), s = wg.s, id = lv.id;
    if (wg.stage === 'ready') return L(READY[id]);
    if (wg.stage === 'win') return wg.demo ? T('看到了嗎？<b>等密的磷蝦進橘色圈才吞、氧氣一半就上去換氣、船遠了才唱歌。</b>換你試試看！', 'See? <b>Gulp only thick krill in the ring, go up for air at half oxygen, and sing when the ship is far.</b> Your turn!') : L(CLEAR[id]);
    if (wg.stage === 'fail') return `${L(FAIL[wg.result])} ${L(FIX[wg.result])}${wg.fresh === 'breath' ? T(' 你拿到一張<b>紀錄卡</b>：鯨魚用肺呼吸！', ' You got a <b>record card</b>: whales breathe air!') : ''}`;
    if (wg.demo) return T('看隊長示範：<b>挑密的磷蝦、算好時間衝刺，氧氣不夠就上去換氣。</b>', 'Watch the Captain: <b>pick thick krill, time the surge, and go up for air in time.</b>');
    if (s.ship && M.shipNear(s, wg.lv, 3.5) && s.y < M.STRIKE_Y + 6) return T('<b>🚢 船來了！</b>先 <b>⬇️ 潛深一點</b>，等船開過去。', '<b>🚢 A ship is coming!</b> <b>⬇️ Dive a little deeper</b> and let it pass.');
    if (s.O < 30 && s.y >= M.SURF) return T('<b>氧氣快沒了！</b>按住 <b>⬆️ 上浮</b>，到水面換氣！', '<b>Oxygen is running out!</b> Hold <b>⬆️ Up</b> and breathe at the surface!');
    if (s.y < M.SURF && s.O < 96) return T('噗～<b>在水面換氣</b>，氧氣回來了。你的心跳變快了：每分鐘 ' + Math.round(s.hr) + ' 下。', `Pfff~ <b>breathing at the surface</b>, oxygen coming back. Your heart is racing: ${Math.round(s.hr)} beats a minute.`);
    if (s.sing > 0) return T('🎵 唱歌中……<b>按住不要放</b>，唱滿 3 秒。', '🎵 Singing… <b>keep holding</b> for 3 seconds.');
    if (time - wg.maskT < 4) return T('歌聲<b>被船的噪音蓋住了</b>！大船的噪音也很低沉，同伴聽不清楚。等噪音計變<b>綠色</b>再唱。', 'Your song was <b>drowned out by the ship</b>! Ship noise is deep too, so your friend could not hear. Wait for the meter to turn <b>green</b>.');
    if (time - wg.heardT < 3.5) return T('<b>同伴聽到了！</b>藍鯨的歌又低又響，在安靜的海裡可以傳很遠。', '<b>Your friend heard you!</b> Blue whale songs are deep and loud and travel far in a quiet sea.');
    const g = wg.gulpFx;
    if (g && time - wg.lastGulpT < 3) {
      if (g.gain < 1) return T('<b>一口空水！</b>白白花了能量和氧氣。等磷蝦進<b>橘色圈</b>再按。', '<b>Just water!</b> That cost energy and oxygen for nothing. Wait until the krill is in the <b>orange ring</b>.');
      if (g.net < 0) return T(`<b>虧本了！</b>磷蝦太稀，收入 +${Math.round(g.gain)}，可是支出 −${g.cost}。稀稀的那團<b>跳過</b>不吃比較划算。`, `<b>A loss!</b> The krill was too thin: you gained +${Math.round(g.gain)} but spent −${g.cost}. It pays to <b>skip</b> thin swarms.`);
      if (g.f < 0.6) return T('只咬到<b>邊邊</b>。等磷蝦群正好在橘色圈中間再按！', 'You only got the <b>edge</b>. Press when the swarm is right in the middle of the ring!');
      return T(`<b>好大一口！</b>收入 +${Math.round(g.gain)}、支出 −${g.cost}，淨賺 ${sgn(Math.round(g.net))}。`, `<b>What a gulp!</b> Gained +${Math.round(g.gain)}, spent −${g.cost}: net ${sgn(Math.round(g.net))}.`);
    }
    if (s.fed && s.songs < lv.songs) return T(`吃飽了！現在要唱 <b>${lv.songs - s.songs} 首歌</b>：等噪音計變綠，<b>按住 🎵 唱歌</b>。`, `Full! Now sing <b>${lv.songs - s.songs} more song${lv.songs - s.songs > 1 ? 's' : ''}</b>: wait for green, then <b>hold 🎵 Sing</b>.`);
    if (s.y > 120) return T(`好深！你的心跳變慢了：<b>每分鐘只跳 ${Math.round(s.hr)} 下</b>，可以省氧氣。`, `So deep! Your heart has slowed to <b>${Math.round(s.hr)} beats a minute</b> to save oxygen.`);
    if (id === 'sparse') return T('<b>密密麻麻</b>的才吃；<b>稀稀疏疏</b>的吞一整口也虧本。', 'Eat only <b>thick</b> swarms. A whole gulp of <b>thin</b> krill still loses energy.');
    if (id === 'deep' || id === 'calif') return T('密的磷蝦在<b>深處</b>：按住 <b>⬇️ 下潛</b>。看著氧氣，留一些游回水面。', 'The thick krill is <b>deep</b>: hold <b>⬇️ Down</b>. Watch your oxygen and save some for the trip up.');
    if (id === 'ship') return T('先吃東西，也要找<b>安靜的時候</b>唱歌。看右下角的噪音計。', 'Eat, and find a <b>quiet moment</b> to sing. Watch the noise meter at the bottom right.');
    return T('用 <b>⬆️ ⬇️</b> 游到磷蝦的高度，磷蝦進<b>橘色圈</b>就按 <b>😮 大口吞</b>！', 'Use <b>⬆️ ⬇️</b> to reach the krill, then press <b>😮 Gulp</b> when it is inside the <b>orange ring</b>!');
  }
  function codaTalk() {
    const R = round(), v = cd.verdict;
    if (cd.phase === 'intro') return L(ROUND_TEXT[R.id].intro);
    if (cd.phase === 'listen') return R.id === 'family' ? T('三隻鯨魚輪流喀答：A、B、C。哪一隻是<b>喀……喀……喀喀喀</b>？', 'Three whales click in turn: A, B, C. Which one goes <b>click… click… click-click-click</b>?') : T('👂 仔細聽媽媽的節奏……', '👂 Listen to Mum’s rhythm…');
    if (cd.phase === 'tap') return cd.demo ? T('看隊長示範：<b>喀……喀……喀喀喀</b>。', 'Watch the Captain: <b>click… click… click-click-click</b>.') : R.id === 'rubato' ? T(`換你！點 <b>${R.copy.length + 1} 下</b>，要比媽媽最後一段<b>再慢一點</b>。`, `Your turn! Tap <b>${R.copy.length + 1} times</b>, a bit <b>slower</b> than Mum’s last coda.`) : T(`換你！照著節奏點 <b>${R.copy.length + 1} 下</b>${R.check === 'tempo' ? '，<b>速度也要一樣</b>' : ''}。`, `Your turn! Tap the rhythm <b>${R.copy.length + 1} times</b>${R.check === 'tempo' ? ', <b>at the same speed</b>' : ''}.`);
    if (cd.phase === 'judge' && v) {
      if (v.ok) return R.id === 'orn' ? T('<b>對了！</b>多一下的喀答也是 Coda 的一部分。媽媽聽懂了 💙', '<b>Right!</b> The extra click is part of the coda too. Mum understood 💙') : R.id === 'rubato' ? T('<b>對了！</b>你接著媽媽<b>慢下來</b>。科學家發現，抹香鯨聊天時會這樣一段一段慢慢改變速度。', '<b>Right!</b> You <b>slowed down</b> along with Mum. Scientists found sperm whales gradually change speed like this as they chat.') : R.id === 'tempo' ? T('<b>對了！</b>節奏一樣、速度不一樣，對抹香鯨來說可能是<b>不同的 Coda</b>。', '<b>Right!</b> Same rhythm at a different speed can be a <b>different coda</b> to a sperm whale.') : T('<b>對了！</b>你說出了家族暗號 1+1+3。媽媽聽懂了 💙', '<b>Right!</b> You said the family code 1+1+3. Mum understood 💙');
      const fix = T('看下面的點點：白色是媽媽，橘色是你。', 'Look at the dots below: white is Mum, orange is you.');
      if (v.why === 'few' || v.why === 'many') return T(`喀答？媽媽歪著頭……你點了 <b>${v.n} 下</b>，要 <b>${v.need} 下</b>喔！`, `Click? Mum tilts her head… you tapped <b>${v.n} times</b>, it needs <b>${v.need}</b>!`);
      if (v.why === 'rhythm') return T(`節奏不太對：第 <b>${v.worst + 1}</b> 個空檔<b>${v.long ? '太長' : '太短'}</b>了。${fix}`, `The rhythm is off: gap <b>${v.worst + 1}</b> is <b>too ${v.long ? 'long' : 'short'}</b>. ${fix}`);
      if (v.why === 'tempo') return v.slow ? T(`節奏對了，可是<b>太慢</b>了！你用了 ${(v.total / 1000).toFixed(1)} 秒，要差不多 ${(v.want / 1000).toFixed(1)} 秒。`, `Right rhythm, but <b>too slow</b>! You took ${(v.total / 1000).toFixed(1)} s; aim for about ${(v.want / 1000).toFixed(1)} s.`) : T(`節奏對了，可是<b>太快</b>了！你用了 ${(v.total / 1000).toFixed(1)} 秒，要差不多 ${(v.want / 1000).toFixed(1)} 秒。`, `Right rhythm, but <b>too fast</b>! You took ${(v.total / 1000).toFixed(1)} s; aim for about ${(v.want / 1000).toFixed(1)} s.`);
      if (v.why === 'rubato') return T('節奏對了，但要比媽媽最後一段<b>更慢</b>一點！', 'Right rhythm, but go a little <b>slower</b> than Mum’s last coda!');
    }
    if (cd.phase === 'pick') return T('聽完了！<b>點你的家人</b>（A、B 或 C）。', 'Done listening! <b>Tap your family</b> (A, B or C).');
    if (cd.phase === 'wrongpick') { const P = M.PICKS[cd.pick]; return T(`那隻說的是「${L(KIND_TEXT[P.kinds[cd.wrong]])}」，不是 1+1+3。再聽一次！`, `That one said “${L(KIND_TEXT[P.kinds[cd.wrong]])}”, not 1+1+3. Listen again!`); }
    if (cd.phase === 'picked') { const P = M.PICKS[cd.pick]; return P.kinds[P.fam] === '1+1+3+' ? T('<b>找到了！</b>家人多加了一下裝飾，可是 1+1+3 的節奏還在。', '<b>Found them!</b> Your family added an extra click, but the 1+1+3 rhythm was still there.') : P.opts[P.fam] !== M.CODAS['1+1+3'] ? T('<b>找到了！</b>就算說得快一點，1+1+3 的節奏還是聽得出來。', '<b>Found them!</b> Even said faster, the 1+1+3 rhythm still shows.') : T('<b>找到了！</b>喀……喀……喀喀喀，是你家的暗號！', '<b>Found them!</b> Click… click… click-click-click: your family code!'); }
    if (cd.phase === 'done') return T('<b>你找到家人了！</b>抹香鯨用不同的節奏當作家族的<b>方言</b>。科學家已經找到牠們的「字母」，可是<b>還不知道牠們在說什麼</b>。', '<b>You found your family!</b> Sperm whale clans use different rhythms like <b>dialects</b>. Scientists have found their “alphabet”, but <b>still do not know what they are saying</b>.');
    return '';
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('鯨魚紀錄卡', 'Whale record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${wg.fresh === r.id ? ' fresh' : ''}${wg.showRec === r.id ? ' on' : ''}" aria-pressed="${wg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${wg.showRec ? `<p class="fact">${REC[wg.showRec].ico} ${records.includes(wg.showRec) ? L(REC[wg.showRec].text) : T(`還沒拿到。${L(REC[wg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[wg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'blue' ? wg.stage === 'swim' || wg.stage === 'ready' : cd.phase !== 'done';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'blue') {
      const lv = lvNow(), top = unlockedLevel(), st = wg.stage, s = wg.s;
      const third = lv.songs ? T('歌沒有被蓋住', 'No song drowned out') : T('每一口都划算', 'Every gulp paid');
      panel.innerHTML = `${talk}
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐋 ${T('開始覓食！', 'Start feeding!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'swim' ? `<div class="pad">
            <button class="pm hold" id="up" type="button" ${wg.demo ? 'disabled' : ''}><span class="big">⬆️</span><span>${T('上浮', 'Up')}</span></button>
            <button class="cta gulp" id="gulp" type="button" ${wg.demo ? 'disabled' : ''}>😮 ${T('大口吞', 'Gulp')}</button>
            <button class="pm hold" id="down" type="button" ${wg.demo ? 'disabled' : ''}><span class="big">⬇️</span><span>${T('下潛', 'Down')}</span></button>
          </div>
          ${lv.songs ? `<button class="sing hold" id="sing" type="button" ${wg.demo ? 'disabled' : ''}><span class="fill" id="singfill"></span><span class="lbl">🎵 ${T('按住唱歌（3 秒）', 'Hold to sing (3 s)')}</span></button>` : ''}
          <p class="ledger" id="ledger"></p>
          <p class="keys">${T(`鍵盤：↑ ↓ 上下游、空白鍵大口吞${lv.songs ? '、按住 M 唱歌' : ''}；也可以在畫面上按住拖曳上下`, `Keyboard: ↑ ↓ to swim, Space to gulp${lv.songs ? ', hold M to sing' : ''}. You can also drag up and down on the picture`)}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${wg.demo ? '👀' : '🏆'}</span><h3>${wg.demo ? T('隊長示範完成', 'Captain demo done') : T('過關了！', 'Level clear!')}<small class="stars">${starsHtml(wg.demo ? 0 : wg.stars)}</small></h3></div>
            ${wg.demo ? '' : `<p class="small">${T(`★ 吃飽${lv.songs ? '、唱完歌' : ''}　★ ${M.PAR[wg.lv]} 秒內（你用了 ${s.t.toFixed(1)} 秒）　★ ${third}（吞了 ${s.gulps} 口，虧本 ${s.losers} 口${lv.songs ? `，被蓋住 ${s.masked} 首` : ''}）`, `★ Full${lv.songs ? ' and songs sung' : ''}　★ Within ${M.PAR[wg.lv]} s (you took ${s.t.toFixed(1)} s)　★ ${third} (${s.gulps} gulps, ${s.losers} losses${lv.songs ? `, ${s.masked} drowned out` : ''})`)}${wg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${wg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : wg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[wg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[wg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：抹香鯨喀答 →', 'Next: sperm whale clicks →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!wg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${wg.lv === i}" ${i > top || st === 'swim' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startSwim());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(wg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('coda'));
      $('#gulp')?.addEventListener('pointerdown', (e) => { e.preventDefault(); lunge(); });
      $('#gulp')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); lunge(); } });
      bindHold($('#up'), (on) => { wg.held.up = on; });
      bindHold($('#down'), (on) => { wg.held.down = on; });
      bindHold($('#sing'), (on) => { wg.held.sing = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      blueKey = ''; updateBlue();
    } else {
      const R = round(), ph = cd.phase, fam = R.id === 'family';
      panel.innerHTML = `${talk}
        ${ph === 'intro' ? `<button class="cta" id="listen" type="button">👂 ${fam ? T('聽三隻鯨魚', 'Listen to the three whales') : T('聽媽媽喀答', 'Listen to Mum')}</button>` : ''}
        ${ph === 'listen' ? `<button class="cta" type="button" disabled>👂 ${T('聽……', 'Listening…')}</button>` : ''}
        ${ph === 'tap' ? `<button class="cta clicker" id="tap" type="button" ${cd.demo ? 'disabled' : ''}>🫧 ${T('喀答！', 'Click!')}</button><div class="two-btn"><button class="ghost" id="again" type="button" ${cd.demo ? 'disabled' : ''}>👂 ${T('再聽一次', 'Listen again')}</button><button class="ghost" id="cdemo" type="button" ${cd.demo ? 'disabled' : ''}>👀 ${T('看隊長示範', 'Captain demo')}</button></div>` : ''}
        ${ph === 'judge' && cd.verdict?.ok ? (cd.r < M.ROUNDS.length - 1 ? `<button class="cta next" id="nextr" type="button">${T(`下一題：${L(ROUND_TEXT[M.ROUNDS[cd.r + 1].id].name)} →`, `Next: ${L(ROUND_TEXT[M.ROUNDS[cd.r + 1].id].name)} →`)}</button>` : '') : ''}
        ${ph === 'judge' && cd.verdict && !cd.verdict.ok ? `<button class="cta" id="again" type="button">🔁 ${T('再聽一次、再試', 'Listen and try again')}</button><button class="ghost wide" id="cdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${ph === 'pick' ? `<div class="picks">${['A', 'B', 'C'].map((k, i) => `<button type="button" data-pick="${i}">🐋 ${k}</button>`).join('')}</div><button class="ghost wide" id="again" type="button">👂 ${T('再聽一次', 'Listen again')}</button>` : ''}
        ${ph === 'wrongpick' ? `<button class="cta" id="again" type="button">🔁 ${T('再聽一次', 'Listen again')}</button>` : ''}
        ${ph === 'picked' ? `<button class="cta next" id="npick" type="button">${T('下一群鯨魚 →', 'Next group →')}</button>` : ''}
        ${ph === 'done' ? `<div class="badge"><span class="big">🎵</span><b>${T('喀答節奏高手', 'Click rhythm expert')}</b><span>${T('找到家人了！', 'Family found!')}</span></div>
          <p class="fact">🎧 ${T(`想知道抹香鯨的大頭、龍涎香和直立睡覺？聽 <a href="${EP204}">EP.204〈深海巨獸的溫柔秘密〉</a>。`, `Want to hear about the sperm whale’s giant head, ambergris and sleeping upright? Listen to <a href="${EP204}">EP.204 “The gentle secret of the deep-sea giant”</a>.`)}</p>
          <button class="ghost" id="codaagain" type="button">⟲ ${T('從第一題再玩', 'Play from task 1')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">${M.ROUNDS.map((r, i) => `<li class="${codaDone[r.id] ? 'done' : ''}${cd.r === i ? ' now' : ''}"><button type="button" data-round="${i}" ${i > 0 && !codaDone[M.ROUNDS[i - 1].id] && !codaDone[r.id] ? 'disabled' : ''}>${ROUND_TEXT[r.id].ico} ${i + 1}. ${L(ROUND_TEXT[r.id].name)}</button></li>`).join('')}</ul>
        ${dexHtml()}`;
      $('#listen')?.addEventListener('click', listen);
      $('#again')?.addEventListener('click', () => { cd.demo = false; listen(); });
      $('#cdemo')?.addEventListener('click', codaDemo);
      $('#nextr')?.addEventListener('click', nextRound);
      $('#npick')?.addEventListener('click', nextPick);
      $('#codaagain')?.addEventListener('click', () => { resetCoda(0); renderPanel(); });
      $('#tap')?.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
      $('#tap')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); tap(); } });
      panel.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => pickWhale(+b.dataset.pick); });
      panel.querySelectorAll('[data-round]').forEach((b) => { b.onclick = () => { if (cd.phase === 'listen') return; resetCoda(+b.dataset.round); pop(600, 0.08); renderPanel(); }; });
      codaKey = ''; updateCoda();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { wg.showRec = wg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let blueKey = '', codaKey = '';
  function updateBlue() {
    if (tab !== 'blue' || !$('#talk')) return;
    const s = wg.s, talk = blueTalk();
    const g = wg.gulpFx;
    const key = `${talk}|${wg.stage}|${s.gulps}|${s.songs}|${s.masked}|${Math.round(s.sing * 10)}|${lang}`;
    if (key === blueKey) return; blueKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const led = $('#ledger');
    if (led) led.innerHTML = g ? `${T('能量帳：', 'Ledger: ')}🦐 ${T('收入', 'in')} <b class="in">+${Math.round(g.gain)}</b> − ${T('支出', 'out')} <b class="out">${g.cost}</b> = <b class="${g.net >= 0 ? 'in' : 'out'}">${sgn(Math.round(g.net))}</b> <span>${T(`划算 ${s.good}・虧本 ${s.losers}`, `paid ${s.good} · lost ${s.losers}`)}</span>` : `${T('能量帳：', 'Ledger: ')}${T(`每吞一口支出 <b class="out">${M.LUNGE_E}</b>，收入看你吞到多少磷蝦。`, `each gulp costs <b class="out">${M.LUNGE_E}</b>; what you gain depends on how much krill you catch.`)}`;
    const f = $('#singfill'); if (f) f.style.width = `${clamp(s.sing / M.SONG_T, 0, 1) * 100}%`;
    $('#up')?.classList.toggle('alert', s.O < 30 && s.y >= M.SURF);
    canvas?.setAttribute('aria-label', T(`海裡的藍鯨。${L(LEVEL_TEXT[lvNow().id].name)}：深度 ${Math.round(s.y)} 公尺，能量 ${Math.round(s.E)}，氧氣 ${Math.round(s.O)}，心跳每分鐘 ${Math.round(s.hr)} 下。`, `A blue whale in the sea. ${L(LEVEL_TEXT[lvNow().id].name)}: depth ${Math.round(s.y)} m, energy ${Math.round(s.E)}, oxygen ${Math.round(s.O)}, heart ${Math.round(s.hr)} beats a minute.`));
  }
  function updateCoda() {
    if (tab !== 'coda' || !$('#talk')) return;
    const talk = codaTalk();
    const key = `${talk}|${cd.phase}|${lang}`;
    if (key === codaKey) return; codaKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T('黑漆漆的深海裡，抹香鯨用喀答聲聊天。', 'Sperm whales chatting with clicks in the dark deep sea.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (wg.stage === 'swim') resetBlue();
    tab = next; stopAll(); $('#float').replaceChildren(); parts.length = 0;
    if (cd.phase === 'listen' || cd.phase === 'tap') { cd.seq = []; cd.phase = 'intro'; cd.demo = false; }
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'blue' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · EP.204 · ${T('深海巨獸的聲音', 'Voices of the deep-sea giants')}</p>
          <h1>${T('藍鯨<em>大口吞</em>・抹香鯨<em>喀答</em>', 'Blue whale <em>gulps</em>, sperm whale <em>clicks</em>')}</h1>
          <p class="sub">${T('藍鯨是地球上最大的動物，卻吃小小的磷蝦。當一隻藍鯨：抓準時機一口吞、算好能量帳、浮上去換氣，再在船的噪音裡唱歌給同伴聽。最後學抹香鯨用「喀答」節奏找家人！', 'The blue whale is the biggest animal on Earth, yet it eats tiny krill. Be a blue whale: time your gulps, keep your energy ledger, come up for air and sing to a friend through ship noise. Then learn to find your family with sperm whale click rhythms!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="blue" aria-selected="${tab === 'blue'}"><span class="n">1</span><span class="t">🐋 ${T('藍鯨大口吞', 'Blue whale gulp')}<small>${T('能量帳、換氣、鯨歌與噪音', 'Energy, breathing, songs and noise')}</small></span></button>
          <button type="button" role="tab" data-tab="coda" aria-selected="${tab === 'coda'}"><span class="n">2</span><span class="t">🎵 ${T('抹香鯨喀答', 'Sperm whale clicks')}<small>${T('節奏密碼、找家人', 'Rhythm codes, find family')}</small></span></button>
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
          <h2>${T('深海巨獸的三個祕密', 'Three secrets of the deep-sea giants')}</h2>
          <div class="steps">
            <article><div class="ico">🦐</div><h3>${T('一口一口算能量帳', 'An energy ledger, gulp by gulp')}</h3><p>${T('藍鯨衝刺、張大嘴，一口吞下比自己身體還大的水，再用<b>鯨鬚</b>把水擠掉、留下磷蝦。每吞一口都要花很多力氣：磷蝦<b>密</b>的時候大賺，<b>稀</b>的時候可能虧本，所以藍鯨會挑密的地方連吞好幾口。', 'A blue whale surges, opens wide and swallows more water than its own body, then pushes it out through its <b>baleen</b>, keeping the krill. Every gulp costs a lot of energy: <b>thick</b> krill pays well, <b>thin</b> krill can lose energy, so blue whales gulp again and again where krill is thick.')}</p></article>
            <article><div class="ico">💓</div><h3>${T('超慢的心跳、超大的心臟', 'A super-slow beat, a super-big heart')}</h3><p>${T('鯨魚用肺呼吸，要浮上水面換氣。藍鯨的心臟大約 <b>180 公斤</b>，深潛時心跳慢到<b>每分鐘 2 下</b>來省氧氣，浮上水面喘氣時又變成每分鐘 25 到 37 下。', 'Whales breathe air and must come up to the surface. A blue whale’s heart weighs about <b>180 kilograms</b>. On deep dives it slows to <b>2 beats a minute</b> to save oxygen, then races at 25 to 37 beats a minute back at the surface.')}</p></article>
            <article><div class="ico">🔊</div><h3>${T('海裡的聲音', 'Sound in the sea')}</h3><p>${T('藍鯨的歌非常<b>低沉又響亮</b>（估計可達 188 分貝，這是水下的分貝，不能和空氣中的比），可以傳很遠。聲音離得越遠越小（距離變 2 倍，小 6 分貝），大船的低頻噪音又會把它<b>蓋住</b>。抹香鯨則用一串串「<b>喀答</b>」聊天，不同家族有不同的節奏。', 'Blue whale songs are very <b>deep and loud</b> (estimated up to 188 decibels, measured underwater, so not comparable with decibels in air) and travel far. Sound gets weaker with distance (6 decibels quieter each time the distance doubles), and the low rumble of big ships can <b>drown it out</b>. Sperm whales chat in strings of <b>clicks</b>, with a different rhythm for each clan.')}</p></article>
          </div>
          <p class="more">${T('還有一個謎：科學家從 1989 年起聽到一隻用 <b>52 赫茲</b>唱歌的鯨魚，比一般藍鯨的歌高很多，到現在還不知道牠是什麼鯨魚。抹香鯨會在水面下<b>直立著睡覺</b>，每次十幾分鐘；牠們聊天用的 Coda，科學家已經找到像字母一樣的組合規則，可是還不知道意思。', 'One more mystery: since 1989 scientists have heard a whale singing at <b>52 hertz</b>, much higher than a typical blue whale, and still do not know what kind of whale it is. Sperm whales <b>sleep upright</b> just below the surface for ten-odd minutes at a time. Scientists have found alphabet-like rules in their codas, but not yet what they mean.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這兩集：EP.203 講藍鯨的大心臟、能量帳、188 分貝的歌聲和 52 赫茲的孤獨鯨魚；EP.204 講抹香鯨的大頭、喀答聲和 Project CETI 的新發現。', 'This experiment game goes with two episodes of Science Good Listen: EP.203 on the blue whale’s huge heart, its energy ledger, its 188-decibel songs and the lonely 52-hertz whale; EP.204 on the sperm whale’s giant head, its clicks and Project CETI’s new findings.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('聽 EP.203', 'Listen to EP.203')}</a><a class="link-btn alt" href="${EP204}">🎧 EP.204 ${T('〈聽懂抹香鯨的悄悄話〉', '“Understanding sperm whale whispers”')}</a><a class="link-btn alt" href="${C.podcast.island}">${T('到宇宙島的海洋島', 'Visit Ocean Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); blueKey = ''; codaKey = '';
    canvas.style.touchAction = tab === 'blue' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopAll(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const toDepth = (e) => { const r = canvas.getBoundingClientRect(); return clamp((e.clientY - r.top - map.ys) / map.k, 0, lvNow().maxD); };
    canvas.onpointerdown = (e) => {
      if (tab === 'blue') {
        if (wg.stage === 'ready') { startSwim(); return; }
        if (wg.stage === 'swim' && !wg.demo) { ac(); wg.steer = toDepth(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (cd.phase === 'tap') tap();
      else if (cd.phase === 'pick') {
        const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        let hit = -1, bestD = 1e9; for (let i = 1; i <= 3; i++) { const p = whalePos(i), d = Math.hypot(p.x - x, p.y - y); if (d < bestD) { bestD = d; hit = i - 1; } }
        if (hit >= 0 && bestD < cw * 0.2) pickWhale(hit);
      } else if (cd.phase === 'intro') listen();
    };
    canvas.onpointermove = (e) => { if (tab === 'blue' && wg.steer !== null) wg.steer = toDepth(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { wg.steer = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_UP = ['ArrowUp', 'w', 'W'], K_DOWN = ['ArrowDown', 's', 'S'], K_SING = ['m', 'M'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-round], [data-pick], .links')) return;
    if (tab === 'blue') {
      if (wg.stage === 'swim' && !wg.demo) {
        if (t.closest && t.closest('.pad, .sing') && (e.key === ' ' || e.key === 'Enter')) return;
        if (isKey(e, K_UP)) { wg.keys.up = true; e.preventDefault(); }
        else if (isKey(e, K_DOWN)) { wg.keys.down = true; e.preventDefault(); }
        else if (e.key === ' ') { if (!e.repeat) lunge(); e.preventDefault(); }
        else if (isKey(e, K_SING)) { wg.keys.sing = true; e.preventDefault(); }
      } else if (wg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startSwim(); e.preventDefault(); }
    } else if (cd.phase === 'tap' && e.key === ' ' && !e.repeat) {
      if (t.closest && t.closest('#tap')) return;
      tap(); e.preventDefault();
    } else if (cd.phase === 'pick' && ['a', 'b', 'c', 'A', 'B', 'C', '1', '2', '3'].includes(e.key)) { pickWhale('abc123'.indexOf(e.key.toLowerCase()) % 3); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_UP)) wg.keys.up = false;
    if (isKey(e, K_DOWN)) wg.keys.down = false;
    if (isKey(e, K_SING)) wg.keys.sing = false;
  });
  window.addEventListener('blur', () => { wg.keys = { up: false, down: false, sing: false }; wg.held = { up: false, down: false, sing: false }; wg.steer = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      screen();
      if (tab === 'blue') { stepBlue(dt); screen(); drawBlue(); } else { stepCoda(dt); screen(); drawCoda(); }
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { wg.lv = unlockedLevel(); resetBlue(); }
  { const firstOpen = M.ROUNDS.findIndex((r) => !codaDone[r.id]); if (firstOpen > 0) cd.r = firstOpen; }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__whalsnd = { wg, cd, M, startSwim, retry, demo, lunge, selectLevel, setTab, listen, tap, judge, codaDemo, pickWhale, nextRound, nextPick, resetCoda, render: () => renderPanel(), play(i) { if (tab !== 'blue') setTab('blue'); if (i !== undefined) wg.lv = i; resetBlue(); wg.auto = true; startSwim(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; }, setLang(l) { lang = l; render(); } };
})();
