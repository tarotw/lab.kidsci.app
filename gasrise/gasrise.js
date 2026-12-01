'use strict';
// 火山為什麼會爆炸？——玩法一「泡泡快逃！」（按住把泡泡吸成大泡泡、往上拉，趕在岩漿到火山口前放走氣體），
// 玩法二「噴發實驗」（氣體 × 黏度 → 五種噴發）。規則和數字都來自 gasrise-model.js。
(() => {
  const C = window.CONFIG, M = window.GasriseModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'escape';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 玩法一的文字 ----------
  const LEVEL_TEXT = {
    kilauea: { ico: '💧', name: ['稀稀的岩漿', 'Runny magma'], short: ['稀稀的', 'Runny'] },
    sticky: { ico: '🍯', name: ['黏黏的岩漿', 'Sticky magma'], short: ['黏黏的', 'Sticky'] },
    thick: { ico: '🥜', name: ['超級稠的岩漿', 'Super-thick magma'], short: ['超級稠', 'Very thick'] },
    pinatubo: { ico: '🏘️', name: ['真實事件：皮納土波 1991', 'Real event: Pinatubo 1991'], short: ['皮納土波', 'Pinatubo'] },
  };
  const READY = {
    kilauea: ['岩漿正從地底往上爬，裡面一直冒出<b>氣體泡泡</b>。泡泡跑出岩漿就安全了；左邊的<b>壓力表</b>不能碰到紅線！<b>按住岩漿</b>可以把泡泡吸在一起。', 'Magma is climbing up from deep underground, and gas <b>bubbles</b> keep appearing in it. Bubbles that get out of the magma are safe, but the <b>pressure meter</b> on the left must not touch the red line! <b>Press and hold</b> on the magma to pull bubbles together.'],
    sticky: ['這次的岩漿<b>黏得像蜂蜜</b>，小泡泡幾乎爬不動！<b>按住</b>把很多小泡泡吸成一顆<b>大泡泡</b>，大泡泡跑得快多了。', 'This magma is <b>as sticky as honey</b>, and small bubbles can hardly move! <b>Hold</b> to pull lots of small bubbles into one <b>big bubble</b>. Big bubbles are much faster.'],
    thick: ['<b>超級稠</b>，像花生醬！連手指都拉不太動。先<b>吸成大泡泡</b>，再<b>往上一拉</b>，讓它衝出岩漿。', '<b>Super thick</b>, like peanut butter! Even your finger can hardly pull. First <b>make a big bubble</b>, then <b>slide up</b> so it shoots out of the magma.'],
    pinatubo: ['1991 年，菲律賓的皮納土波火山：岩漿又稠、氣體又多，<b>一定會大爆發</b>。火山學家正在疏散村民，你要<b>撐住壓力表</b>，直到 🚌 疏散完成！', 'Pinatubo in the Philippines, 1991: the magma is thick and full of gas, so <b>a giant eruption is coming</b>. Volcanologists are moving people to safety. <b>Hold off the pressure</b> until the 🚌 evacuation is done!'],
  };
  const FAIL = {
    deep: ['<b>轟！岩漿在地底就被撐破了！</b>泡泡太多、逃不出去，把岩漿炸成碎片，變成火山灰。', '<b>BOOM! The magma burst while still underground!</b> Too many bubbles were trapped, and they blew the magma into bits of ash.'],
    top: ['<b>轟！最後一段爆了！</b>快到地面的時候泡泡會瘋狂長大，岩漿裡藏不住，就炸開了。', '<b>BOOM! It blew up near the top!</b> Close to the surface the bubbles swell like crazy, the magma cannot hold them and it bursts.'],
    early: ['<b>轟！太早爆發了，村民還沒走完！</b>還好這只是遊戲。', '<b>BOOM! It erupted too early, before everyone had left!</b> Luckily this is only a game.'],
  };
  const FIX = {
    deep: ['改進：小泡泡跑太慢了。<b>按住</b>把它們吸成大泡泡，大泡泡浮得快。', 'Fix: small bubbles are too slow. <b>Hold</b> to pull them into a big one; big bubbles rise fast.'],
    top: ['改進：紅線越往上越低。快到火山口的時候，把靠近頂端的泡泡<b>吸在一起、往上拉</b>。', 'Fix: the red line drops as the magma rises. Near the top, <b>gather the bubbles close to the surface and slide them up</b>.'],
    early: ['改進：先吸<b>靠近岩漿頂端</b>那一群，吸成大泡泡就<b>往上拉</b>，再換下一群。', 'Fix: start with the group <b>closest to the top</b>, make a big bubble, <b>slide it up</b>, then move to the next group.'],
  };
  const WIN = {
    kilauea: ['<b>溫和噴發！</b>稀稀的岩漿，泡泡自己就溜走了，熔岩安靜地流下山。夏威夷的火山就是這樣，一層一層堆成又寬又平的<b>盾狀火山</b>。', '<b>A gentle eruption!</b> In runny magma the bubbles slip away by themselves, and the lava flows quietly down the mountain. That is how Hawaiian volcanoes grow, layer by layer, into broad, flat <b>shield volcanoes</b>.'],
    sticky: ['<b>過關！</b>泡泡都逃走了，黏黏的岩漿只是慢慢流出來。記住：<b>大泡泡跑得比小泡泡快</b>！', '<b>Level cleared!</b> The bubbles escaped, so the sticky magma just oozed out. Remember: <b>big bubbles rise faster than small ones</b>!'],
    thick: ['<b>你讓超稠的岩漿乖乖擠出來了！</b>氣體先跑掉，剩下的岩漿在火山口慢慢堆成<b>熔岩圓頂</b>，就像聖海倫斯火山 2004 到 2008 年那樣。', '<b>You made the super-thick magma ooze out calmly!</b> The gas left first, so the magma slowly piled up into a <b>lava dome</b>, just like Mount St. Helens from 2004 to 2008.'],
    pinatubo: ['<b>村民都安全了！</b>1991 年 6 月 15 日，皮納土波火山真的大爆發，火山灰衝到大約 35 公里高。火山學家看到小地震和火山氣體一天比一天多，提早叫大家離開，至少救了 5,000 人。', '<b>Everyone is safe!</b> On 15 June 1991 Pinatubo really did erupt, sending ash about 35 km high. Volcanologists saw small earthquakes and volcanic gas increasing day by day and moved people out in time, saving at least 5,000 lives.'],
  };
  const REC = {
    kilauea: { ico: '🌊', name: ['基拉韋厄：安靜的熔岩', 'Kīlauea: quiet lava'], text: ['夏威夷的岩漿很稀，氣體容易跑掉，常常安靜地流出熔岩。一層層流得又遠又薄的熔岩，堆成又寬又平的盾狀火山。', 'Hawaiian magma is runny, so its gas escapes easily and lava often flows out quietly. Layer upon layer of thin, far-flowing lava builds broad, gently sloping shield volcanoes.'], how: ['過第 1 關', 'Clear level 1'] },
    stromboli: { ico: '💥', name: ['斯通波利：砰！', 'Stromboli: POP!'], text: ['小泡泡合成跟火山管差不多粗的大氣泡，衝到頂端「砰」地破掉，把熔岩塊拋上天。義大利的斯通波利火山這樣噴了兩千多年，被叫做「地中海的燈塔」。', 'Small bubbles merge into a giant one almost as wide as the conduit. It bursts at the top with a POP and throws lava into the air. Stromboli in Italy has done this for more than two thousand years and is called the “lighthouse of the Mediterranean”.'], how: [`一次放走 ${M.BIG} 份氣體的大泡泡`, `Free one giant bubble of ${M.BIG}+`] },
    helens1980: { ico: '🌋', name: ['聖海倫斯大爆炸', 'Mount St. Helens blast'], text: ['美國的聖海倫斯火山，氣體困在黏黏的岩漿裡。1980 年 5 月 18 日大爆炸，山頂少了大約 400 公尺（1,300 英尺）。', 'At Mount St. Helens in the USA, gas was trapped in sticky magma. On 18 May 1980 it exploded and the mountain lost about 400 m (1,300 ft) of its height.'], how: ['爆炸一次', 'Explode once'] },
    dome: { ico: '⛰️', name: ['聖海倫斯的熔岩圓頂', 'The St. Helens lava dome'], text: ['2004 年 10 月到 2008 年 1 月，聖海倫斯火山擠出的是氣體已經跑掉的岩漿，所以很少爆炸，只在火山口慢慢堆出一座新的熔岩圓頂。', 'From October 2004 to January 2008, Mount St. Helens squeezed out magma that had already lost its gas, so there were few explosions. It slowly piled up a new lava dome in its crater.'], how: ['過第 3 關', 'Clear level 3'] },
    pinatubo: { ico: '🚌', name: ['皮納土波：提早疏散', 'Pinatubo: out in time'], text: ['菲律賓的皮納土波火山 1991 年 6 月 15 日大爆發，火山灰衝到大約 35 公里高。火山學家看到小地震和二氧化硫氣體越來越多，提早預報、疏散，至少救了 5,000 人。', 'Pinatubo in the Philippines erupted on 15 June 1991, sending ash about 35 km high. Volcanologists saw more and more small earthquakes and sulfur dioxide gas, warned people and moved them away, saving at least 5,000 lives.'], how: ['過第 4 關', 'Clear level 4'] },
  };
  const REC_DATE = { kilauea: ['夏威夷', 'Hawaii'], stromboli: ['義大利', 'Italy'], helens1980: ['1980/5/18', '1980/5/18'], dome: ['2004–2008', '2004–2008'], pinatubo: ['1991/6/15', '1991/6/15'] };
  // ---------- 文字 ----------
  const GAS = [
    { ico: '🫧', name: ['一點點', 'A little'] },
    { ico: '🫧🫧', name: ['普通', 'Some'] },
    { ico: '🫧🫧🫧', name: ['超多', 'Lots'] },
  ];
  const VISC = [
    { ico: '💧', name: ['稀稀的', 'Runny'], note: ['像糖水一樣稀，泡泡很容易溜走。', 'Thin like sugar water: bubbles slip away easily.'] },
    { ico: '🍯', name: ['黏黏的', 'Sticky'], note: ['像蜂蜜一樣黏，泡泡要用力才擠得出去。', 'Sticky like honey: bubbles have to push hard to get out.'] },
    { ico: '🥜', name: ['超級稠', 'Very thick'], note: ['像花生醬一樣稠，泡泡被困在裡面。', 'Thick like peanut butter: bubbles are trapped inside.'] },
  ];
  const TYPE = {
    flow: {
      name: ['熔岩河', 'Lava river'], sci: ['科學家叫它「溢流式噴發」', 'Scientists call it an effusive eruption'],
      why: ['氣體很少，泡泡輕輕鬆鬆就溜走了，岩漿只是安靜地流出來。', 'There is little gas and the bubbles slip away easily, so the magma just flows out quietly.'],
      real: ['夏威夷的基拉韋厄火山常常這樣流。', 'Kīlauea in Hawaii often erupts this way.'],
      hint: ['提示：氣體很少、岩漿不太稠。', 'Hint: very little gas, and magma that is not too thick.'],
    },
    dome: {
      name: ['熔岩圓頂', 'Lava dome'], sci: ['科學家叫它「熔岩穹丘」', 'Scientists call it a lava dome'],
      why: ['岩漿太稠、氣體又少，擠不遠，只能在火山口慢慢堆高，像擠不動的牙膏。', 'The magma is too thick and has little gas, so it cannot go far. It piles up at the vent like stiff toothpaste.'],
      real: ['美國聖海倫斯火山在 2004 到 2008 年擠出一座新的熔岩圓頂。', 'Mount St. Helens in the USA squeezed out a new lava dome from 2004 to 2008.'],
      hint: ['提示：氣體很少，岩漿卻稠得像花生醬。', 'Hint: very little gas, but magma as thick as peanut butter.'],
    },
    fountain: {
      name: ['火噴泉', 'Lava fountain'], sci: ['科學家叫它「夏威夷式噴發」', 'Scientists call it a Hawaiian eruption'],
      why: ['岩漿稀稀的，很多泡泡一路膨脹衝上來，把岩漿像噴泉一樣噴上天。', 'The magma is runny. Lots of bubbles swell as they rush up and spray the magma into the sky like a fountain.'],
      real: ['1959 年夏威夷基拉韋厄伊基火山口的火噴泉高達約 580 公尺，比台北 101 還高。', 'In 1959 a lava fountain at Kīlauea Iki in Hawaii reached about 580 m, taller than Taipei 101.'],
      hint: ['提示：稀稀的岩漿，加上不少氣體。', 'Hint: runny magma with a good amount of gas.'],
    },
    strombolian: {
      name: ['砰砰小爆炸', 'Popping bursts'], sci: ['科學家叫它「斯通波利式噴發」', 'Scientists call it a Strombolian eruption'],
      why: ['小泡泡在黏黏的岩漿裡合成大泡泡，每隔一會兒在火山口「砰」地破掉，把岩漿塊拋出去。', 'Small bubbles join into big ones in the sticky magma. Every little while one bursts at the vent and throws out lumps of magma.'],
      real: ['義大利的斯通波利火山這樣噴了兩千多年，晚上遠遠就看得到，被叫做「地中海的燈塔」。', 'Stromboli in Italy has done this for more than two thousand years. It glows at night and is called the “lighthouse of the Mediterranean”.'],
      hint: ['提示：氣體和黏度都選中間。', 'Hint: pick the middle for both gas and stickiness.'],
    },
    explosive: {
      name: ['超級大爆炸', 'Giant blast'], sci: ['科學家叫它「爆炸式噴發」', 'Scientists call it an explosive eruption'],
      why: ['岩漿太稠，泡泡逃不掉，在最後一段路瘋狂膨脹，把岩漿炸成碎片。這些碎片就是火山灰。', 'The magma is too thick for bubbles to escape. They swell wildly near the top and blow the magma to bits. Those bits are volcanic ash.'],
      real: [
        ['日本的櫻島火山常常有這種火山灰爆炸。', 'Sakurajima in Japan often has ash blasts like this.'],
        ['1991 年菲律賓皮納土波火山把火山灰噴到大約 35 公里高。2022 年東加海底火山的火山雲更衝到 57 公里，是量過最高的。', 'In 1991 Pinatubo in the Philippines sent ash about 35 km up. In 2022 the plume from the undersea Tonga volcano reached 57 km, the highest ever measured.'],
      ],
      hint: ['提示：很稠的岩漿，加上很多氣體。', 'Hint: very thick magma with lots of gas.'],
    },
  };
  function tallText(o) {
    if (o.type === 'flow') return o.size ? T('沒有噴上天。熔岩比較黏，流得更慢、更厚。', 'Nothing shoots up. This lava is stickier, so it flows slower and thicker.') : T('沒有噴上天，熔岩安靜地流下山。', 'Nothing shoots up. Lava flows quietly down the mountain.');
    if (o.type === 'dome') return T('沒有噴上天，在火山口慢慢堆高。', 'Nothing shoots up. It slowly piles higher at the vent.');
    if (o.type === 'fountain') return o.size ? T('噴到大約 500 公尺高，跟台北 101 差不多！', 'It sprays about 500 m high, about as tall as Taipei 101!') : T('噴到大約 50 公尺高，差不多 15 層樓。', 'It sprays about 50 m high, like a 15-storey building.');
    if (o.type === 'strombolian') return T('每一次把岩漿塊拋到大約 200 公尺高，差不多 60 層樓。', 'Each burst throws lumps about 200 m high, like a 60-storey building.');
    return o.size ? T('火山灰衝到大約 30 公里高，是聖母峰的三倍多！', 'Ash shoots about 30 km high, more than three times the height of Mount Everest!') : T('火山灰衝到大約 10 公里高，跟客機飛的高度差不多。', 'Ash shoots about 10 km high, about where passenger jets fly.');
  }
  function typeIcon(type) {
    const mountain = '<path d="M5 55 L24 27 Q32 22 40 27 L59 55 Z" fill="#54435a"/><path d="M24 27 Q32 22 40 27 L37 30 Q32 27.5 27 30 Z" fill="#2a2030"/>';
    const art = {
      flow: `${mountain}<path d="M29 28 Q24 40 15 55 h7 Q27 42 32 30 Q37 42 43 55 h6 Q40 40 35 28 Z" fill="#ff8a3d"/><ellipse cx="32" cy="27.5" rx="5.5" ry="2.2" fill="#ffd27a"/>`,
      dome: `${mountain}<path d="M21 29 Q32 6 43 29 Z" fill="#7a6468"/><path d="M27 25 l3 -7 M34 26 l2 -8 M31 28 l0 -6 M38 27 l1 -4" stroke="#ff9a4a" stroke-width="1.7" stroke-linecap="round"/>`,
      fountain: `${mountain}<g stroke="#ffb14e" stroke-width="2.8" fill="none" stroke-linecap="round"><path d="M32 27 Q30 4 20 17"/><path d="M32 27 Q34 4 44 17"/><path d="M32 27 V7"/></g><circle cx="19" cy="19" r="2.2" fill="#ff8a3d"/><circle cx="45" cy="19" r="2.2" fill="#ff8a3d"/><circle cx="32" cy="6" r="2.4" fill="#ffe08a"/>`,
      strombolian: `${mountain}<g fill="#ffb14e"><circle cx="32" cy="9" r="2.6"/><circle cx="22" cy="13" r="2.2"/><circle cx="42" cy="13" r="2.2"/><circle cx="16" cy="21" r="1.8"/><circle cx="48" cy="21" r="1.8"/><circle cx="27" cy="19" r="1.6"/><circle cx="37" cy="19" r="1.6"/></g><path d="M32 26 l-4 -5 M32 26 l4 -5 M32 26 v-7" stroke="#ffe08a" stroke-width="2" stroke-linecap="round"/>`,
      explosive: `<g fill="#a79aa3"><rect x="27" y="14" width="10" height="16"/><circle cx="32" cy="12" r="10"/><circle cx="20" cy="15" r="7.5"/><circle cx="44" cy="15" r="7.5"/><circle cx="12" cy="18" r="5"/><circle cx="52" cy="18" r="5"/></g><g fill="#d5ccd2"><circle cx="29" cy="9" r="5"/><circle cx="41" cy="12" r="3.5"/></g>${mountain}<path d="M28 28 h8 l-1.5 -5 h-5 Z" fill="#ff8a3d"/>`,
    }[type];
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#0f2033"/><clipPath id="c-${type}"><circle cx="32" cy="32" r="31"/></clipPath><g clip-path="url(#c-${type})">${art}</g></svg>`;
  }

  // ---------- 狀態 ----------
  const recipe = { gas: 1, visc: 1 };
  const run = { phase: 'idle', t: 0, out: null, front: 3.4, shown: false, burstT: 0, flowP: 0, domeR: 0, acc: {}, runs: 0 };
  let found = load('kidsci-gasrise-dex', []); if (!Array.isArray(found)) found = []; found = found.filter((t) => M.TYPES.includes(t));
  let freshType = null, dexNote = '';
  let best = load('kidsci-gasrise-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let records = load('kidsci-gasrise-records', []); if (!Array.isArray(records)) records = []; records = records.filter((k) => REC[k]);
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const esc = {
    lv: 0, s: M.start(0), stage: 'ready', result: null, stars: 0, tries: 1, fails: 0, demo: false, seed: 1, acc: 0, endT: 0,
    ptr: { on: false, x: 0, d: 0 }, cur: { x: 0, s: 0.3, on: false, seen: false }, inp: null, touched: false,
    fx: null, flowP: 0, domeR: 0, lid: null, flash: 0, slow: 0, showRec: null, fresh: null, note: '', noteT: 0, alarmT: 0, mergeT: 0,
  };
  const hints = {};
  function unlock(id) {
    if (records.includes(id) || !REC[id]) return false;
    records.push(id); esc.fresh = id; save('kidsci-gasrise-records', records);
    return true;
  }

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

  // ---------- 火山的形狀（世界座標：地面 y=0，往上是負的） ----------
  const VENT_Y = -205, RIM_Y = -234, RIM_X = 48, BASE_X = 350, CH_TOP = 330, PIPE = 26;
  const KM = (CH_TOP - VENT_Y) / M.MAX_DEPTH;
  const depthY = (km) => VENT_Y + km * KM;
  function coneY(x) {
    const a = Math.abs(x);
    if (a >= BASE_X) return 0;
    if (a >= RIM_X) return RIM_Y * (1 - (a - RIM_X) / (BASE_X - RIM_X)) ** 1.7;
    const t = Math.max(0, (a - PIPE) / (RIM_X - PIPE));
    return VENT_Y + (RIM_Y - VENT_Y) * t * t;
  }

  // 玩法一的火山（管道比較粗，好讓手指吸泡泡）：火山口 y = V1，往下每公里 KM1
  const V1 = -200, KM1 = 125, P1 = M.HALF * KM1;
  const dY = (km) => V1 + km * KM1;
  function cone1(x) {
    const shield = M.level(esc.lv).shape === 'shield', a = Math.abs(x);
    const rimX = P1 + (shield ? 34 : 22), rimY = V1 - (shield ? 8 : 34), base = shield ? 1100 : 580;
    if (a <= P1) return V1;
    if (a < rimX) return mix(V1, rimY, (a - P1) / (rimX - P1));
    if (a >= base) return 0;
    return rimY * (1 - (a - rimX) / (base - rimX)) ** (shield ? 1.1 : 1.55);
  }
  const groundY = (x) => (tab === 'escape' ? cone1(x) : coneY(x));

  // ---------- 畫布、鏡頭 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0;
  const view = { x0: -210, x1: 210, y0: -330, y1: 345 };
  let cam = { s: 1, ox: 0, oy: 0 }, shake = 0, glow = 0;
  const rect = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 });
  function viewTarget() {
    if (tab === 'escape') {
      if (esc.stage !== 'ready' && esc.stage !== 'play' && esc.endT > 0.35) {
        if (esc.fx === 'boom' || esc.fx === 'blast') return esc.fx === 'blast' ? rect(-600, 600, -1120, 200) : rect(-500, 500, -920, 190);
        if (esc.fx === 'flow') return rect(-380, 380, -430, 140);
        if (esc.fx === 'dome') return rect(-280, 280, -400, 80);
      }
      if (esc.stage === 'play' || esc.stage === 'win' || esc.stage === 'fail') {
        // 玩的時候鏡頭跟著岩漿頂端往上走，泡泡看起來大一點
        const H = 400, yf = dY(esc.s.df);
        let y1 = Math.min(dY(M.MAX_DEPTH) + 60, yf + 235), y0 = y1 - H;
        if (y0 < V1 - 130) { y0 = V1 - 130; y1 = y0 + H; }
        return rect(-165, 165, y0, y1);
      }
      return rect(-210, 210, -330, 375);
    }
    if (run.phase !== 'erupting') return rect(-480, 480, -470, 450);
    const o = run.out;
    if (o.type === 'fountain') return o.size ? rect(-640, 640, -960, 400) : rect(-480, 480, -500, 440);
    if (o.type === 'strombolian') return rect(-470, 470, -640, 330);
    if (o.type === 'explosive') return o.size ? rect(-1150, 1150, -1780, 430) : rect(-860, 860, -1200, 430);
    if (o.type === 'dome') return rect(-330, 330, -430, 250);
    return rect(-430, 430, -400, 330);
  }
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewTarget()); fit();
  }

  // 預先畫好的光暈和煙團（比每一顆都畫漸層快很多）
  function sprite(stops, size = 96) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([p, col]) => grad.addColorStop(p, col));
    g.fillStyle = grad; g.fillRect(0, 0, size, size);
    return c;
  }
  const SPR = {
    glow: sprite([[0, 'rgba(255,190,90,.9)'], [0.4, 'rgba(255,120,40,.35)'], [1, 'rgba(255,90,20,0)']]),
    ash: sprite([[0, 'rgba(150,140,150,1)'], [0.55, 'rgba(112,104,116,.95)'], [0.85, 'rgba(84,78,92,.5)'], [1, 'rgba(70,66,80,0)']]),
    ashLight: sprite([[0, 'rgba(196,186,192,1)'], [0.55, 'rgba(150,140,150,.9)'], [0.85, 'rgba(110,102,114,.45)'], [1, 'rgba(90,84,98,0)']]),
    hot: sprite([[0, 'rgba(255,200,110,1)'], [0.5, 'rgba(240,110,50,.8)'], [1, 'rgba(160,50,20,0)']]),
    steam: sprite([[0, 'rgba(255,255,255,.75)'], [0.6, 'rgba(230,240,250,.35)'], [1, 'rgba(220,235,250,0)']]),
  };
  const stars = Array.from({ length: 90 }, (_, i) => ({ u: (i * 0.618 + Math.sin(i * 12.9) * 0.2 + 1) % 1, v: ((i * 0.377 + Math.cos(i * 4.7) * 0.15 + 1) % 1) * 0.92, r: 0.5 + ((i * 7) % 5) / 4, p: i * 1.7 }));

  // ---------- 粒子 ----------
  let lava = [], puffs = [], bubbles = [], bolts = [], bits = [];
  const G = 900;
  function spawnLava(x, y, vx, vy, r) { if (lava.length < 420) lava.push({ x, y, vx, vy, r, age: 0 }); }
  function spawnPuff(p) { if (puffs.length < 380) puffs.push({ age: 0, vx: 0, vy: 0, gr: 0, rmax: 999, y0: p.y, ...p }); }
  /** 彩帶、碎石、火花（畫在世界座標） */
  function spawnBit(p) { if (bits.length < 300) bits.push({ age: 0, rot: rnd(6.28), vr: rnd(-7, 7), ...p }); }
  function clearFx() { lava = []; puffs = []; bubbles = []; bolts = []; bits = []; }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 64, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 360); spawnBit({ kind: 'confetti', x: x + rnd(-40, 40), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(3, 6), life: rnd(1.8, 2.8), col: cols[i % cols.length] }); }
  }

  // ---------- 每一格：更新 ----------
  function step(dt) {
    const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 3.4);
    for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
    fit();
    shake = Math.max(0, shake - dt);
    let wantGlow = 0.12;
    if (tab === 'erupt' && run.phase === 'erupting') wantGlow = ({ flow: 0.5, dome: 0.25, fountain: 0.8, strombolian: 0.55, explosive: 1 })[run.out.type];
    if (tab === 'escape') wantGlow = esc.fx === 'boom' || esc.fx === 'blast' ? 1 : esc.fx === 'flow' ? 0.6 : esc.fx === 'dome' ? 0.3 : 0.18;
    glow += (wantGlow - glow) * (1 - Math.exp(-dt * 2));
    if (tab === 'erupt') stepRun(dt); else stepEscape(dt);
    // 慢動作：爆炸的第一下，粒子走慢一點
    const pdt = esc.slow > 0 && tab === 'escape' ? dt * 0.3 : dt;
    for (const p of lava) { p.age += pdt; p.vy += G * pdt; p.x += p.vx * pdt; p.y += p.vy * pdt; }
    lava = lava.filter((p) => p.age < 6 && !(p.vy > 0 && p.y > groundY(p.x) - 1));
    for (const p of puffs) {
      p.age += pdt;
      if (p.kind === 'ash') {
        const h = (p.y0 - p.y) / p.top;
        p.vy = -p.v * Math.max(0.05, 1 - h ** 1.6);
        if (h > 0.78) p.vx += p.dir * 150 * pdt; else p.vx *= 0.985;
        p.vx = clamp(p.vx, -230, 230);
      } else if (p.kind === 'pdc') {
        p.speed *= 1 - 0.28 * pdt; p.x += p.dir * p.speed * pdt; p.y = groundY(p.x) - p.r * 0.45;
      } else if (p.kind === 'gas') {
        // 逃出去的氣體：在空的管道裡往上飄，出了火山口就散開
        if (p.y < V1 - 6) { p.vx += rnd(-60, 60) * pdt; p.vy *= 1 - 0.6 * pdt; p.gr = 26; }
        else p.x = clamp(p.x, -P1 + p.r * 0.5, P1 - p.r * 0.5);
      }
      if (p.kind !== 'pdc') { p.x += p.vx * pdt; p.y += p.vy * pdt; }
      p.r = Math.min(p.rmax, p.r + p.gr * pdt);
    }
    puffs = puffs.filter((p) => p.age < p.life);
    for (const b of bolts) b.t -= dt;
    bolts = bolts.filter((b) => b.t > 0);
    for (const p of bits) {
      p.age += pdt; p.x += p.vx * pdt; p.y += p.vy * pdt; p.rot += p.vr * pdt;
      if (p.kind === 'confetti') { p.vy += 160 * pdt; p.vx *= 1 - pdt * 1.4; } else { p.vy += G * 0.8 * pdt; }
      if (p.kind === 'ring') p.r += 90 * pdt;
    }
    bits = bits.filter((p) => p.age < p.life);
  }
  // ---------- 噴發實驗 ----------
  const every = (name, rate, dt, fn) => { run.acc[name] = (run.acc[name] || 0) + rate * dt; while (run.acc[name] >= 1) { run.acc[name] -= 1; fn(); } };
  function startRun() {
    run.out = M.outcome(recipe.gas, recipe.visc);
    Object.assign(run, { phase: 'rising', t: 0, front: 3.4, shown: false, calm: false, burstT: 0.5, flowP: 0, domeR: 0, acc: {} });
    clearFx(); freshType = null; dexNote = '';
    setRoar(0.16 + recipe.gas * 0.07, 110, 2.4);
    renderPanel();
  }
  function resetRun() { stopRoar(); Object.assign(run, { phase: 'idle', t: 0, out: null, front: 3.4, shown: false, flowP: 0, domeR: 0, acc: {} }); clearFx(); }
  function stepRun(dt) {
    if (run.phase === 'idle') return;
    run.t += dt;
    const { gas, visc } = recipe, start = M.bubbleStartDepth(gas);
    const riseTime = [2.3, 3, 3.8][visc];
    if (run.phase === 'rising') {
      const p = Math.min(1, run.t / riseTime);
      run.front = 3.4 * (1 - p ** 1.7);
      if (p >= 1) beginEruption();
    }
    // 管道裡的泡泡：過了某個深度才冒出來，越往上越大；岩漿越稀，泡泡跑得比岩漿快
    if (run.front < start) every('bub', [6, 15, 28][gas], dt, () => { if (bubbles.length < 110) bubbles.push({ d: start - rnd(0.25), x: rnd(-PIPE + 5, PIPE - 5), r0: rnd(2.3, 3.5), w: rnd(6.28) }); });
    const speed = [0.95, 0.6, 0.42][visc] + [0.9, 0.3, 0][visc];
    for (const b of bubbles) b.d -= speed * dt * (0.7 + 0.5 * (1 - b.d / M.MAX_DEPTH));
    bubbles = bubbles.filter((b) => {
      if (b.d > run.front + 0.02) return true;
      if (run.phase === 'rising' && visc === 2) { b.d = run.front + rnd(0.02, 0.12); return true; }
      if (run.phase === 'rising' && Math.random() < 0.5) spawnLava(b.x, depthY(run.front), rnd(-25, 25), rnd(-110, -50), 1.6);
      return false;
    });
    if (run.phase !== 'erupting') return;

    const o = run.out, ease = run.t < 9 ? 1 : Math.max(0.45, 1 - (run.t - 9) * 0.12);
    if (run.t > 9 && !run.calm) { run.calm = true; setRoar(o.type === 'explosive' ? 0.2 : 0.08, 180, 3); }
    const jet = (speed0, spread, r) => { const a = rnd(-spread, spread), v = speed0 * rnd(0.72, 1); spawnLava(rnd(-8, 8), VENT_Y - 2, Math.sin(a) * v, -Math.cos(a) * v, r); };
    if (o.type === 'flow') {
      run.flowP = Math.min(1, run.flowP + dt / (o.size ? 9 : 5));
      every('spit', 5, dt, () => jet(rnd(90, 190), 0.5, rnd(1.5, 3)));
    } else if (o.type === 'dome') {
      run.domeR = Math.min(84, run.domeR + dt * 13);
      every('steam', 3, dt, () => spawnPuff({ kind: 'steam', x: rnd(-40, 40), y: RIM_Y - run.domeR * 0.7, vx: rnd(-12, 12), vy: rnd(-50, -25), r: rnd(8, 14), gr: 14, life: rnd(2.2, 3.4) }));
    } else if (o.type === 'fountain') {
      run.flowP = Math.min(0.62, run.flowP + dt / 9);
      every('jet', (o.size ? 150 : 75) * ease, dt, () => jet(o.size ? 1060 : 520, 0.2, rnd(2.2, o.size ? 6.5 : 5)));
    } else if (o.type === 'strombolian') {
      run.burstT -= dt;
      if (run.burstT <= 0) {
        run.burstT = rnd(1.2, 1.7);
        for (let i = 0; i < 46; i++) jet(rnd(260, 800), 0.55, rnd(2, 5.5));
        for (let i = 0; i < 4; i++) spawnPuff({ kind: 'smoke', x: rnd(-14, 14), y: VENT_Y - 10, vx: rnd(-25, 25), vy: rnd(-120, -70), r: rnd(12, 20), gr: 22, life: rnd(1.6, 2.4) });
        floatText(T('砰！', 'POP!'), rnd(-60, 60), RIM_Y - 110);
        boom(0.38);
        if (!reduce) shake = 0.18;
      }
    } else {
      const top = o.size ? 1430 : 900, v = o.size ? 720 : 540;
      every('ash', (o.size ? 42 : 28) * ease, dt, () => spawnPuff({ kind: 'ash', x: rnd(-12, 12), y: VENT_Y - 6, vx: rnd(-28, 28), dir: Math.random() < 0.5 ? -1 : 1, v: v * rnd(0.8, 1.1), top: top * rnd(0.9, 1.05), r: rnd(14, 22), gr: o.size ? 56 : 40, rmax: o.size ? 150 : 100, life: o.size ? rnd(6, 7.5) : rnd(5, 6.2), light: Math.random() < 0.35 }));
      every('bomb', 18 * ease, dt, () => jet(rnd(300, 700), 0.45, rnd(1.6, 3.4)));
      if (o.size && run.t > 1.2) every('pdc', 18 * ease, dt, () => { const dir = Math.random() < 0.5 ? -1 : 1; spawnPuff({ kind: 'pdc', dir, x: dir * RIM_X, y: RIM_Y, speed: rnd(140, 230), r: rnd(20, 34), gr: 17, rmax: 78, life: rnd(3.6, 5), light: Math.random() < 0.5 }); });
      if (o.size && run.t > 1) every('bolt', 1.1, dt, () => {
        const pts = []; let x = rnd(-70, 70), y = VENT_Y - rnd(0.3, 0.75) * top;
        for (let i = 0; i < 7; i++) { pts.push([x, y]); x += rnd(-55, 55); y += rnd(40, 85); }
        bolts.push({ pts, t: 0.13 }); burst('highpass', 3000, 900, 0.22, 0.28, 0.05, 0.4); burst('lowpass', 300, 60, 1.2, 0.3, 0.25);
      });
    }
    if (!run.shown && run.t > 1.3) { run.shown = true; finishRun(); }
  }
  function beginEruption() {
    const o = run.out;
    run.phase = 'erupting'; run.t = 0; run.front = 0;
    if (o.type === 'explosive') { if (!reduce) shake = o.size ? 2.2 : 1.3; boom(o.size ? 1 : 0.7); setRoar(o.size ? 0.6 : 0.42, o.size ? 240 : 200, 0.4); floatText(T('轟！！', 'BOOM!!'), 0, RIM_Y - 160); }
    else if (o.type === 'fountain') { boom(o.size ? 0.45 : 0.3); setRoar(o.size ? 0.34 : 0.22, o.size ? 900 : 700, 0.5); }
    else if (o.type === 'strombolian') { setRoar(0.1, 140, 0.5); }
    else if (o.type === 'flow') { pop(240, 0.1); setRoar(0.09, 320, 0.8); }
    else if (o.type === 'dome') { burst('lowpass', 260, 60, 1.6, 0.35); setRoar(0.07, 90, 0.8); }
  }
  function finishRun() {
    const t = run.out.type;
    run.runs++;
    if (!found.includes(t)) {
      found.push(t); freshType = t; ding();
      try { localStorage.setItem('kidsci-gasrise-dex', JSON.stringify(found)); } catch { /* 存不了也沒關係 */ }
    }
    renderPanel();
  }

  // ---------- 畫 ----------
  function world() {
    const jx = shake > 0 ? rnd(-1, 1) * 7 * Math.min(1, shake) : 0, jy = shake > 0 ? rnd(-1, 1) * 7 * Math.min(1, shake) : 0;
    ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + jx), dpr * (cam.oy + jy));
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  /** 畫在世界座標 (x, y) 的字；字的大小用螢幕像素，左右不會超出畫面。 */
  function label(text, x, y, { size = 13, color = '#f1f5f4', align = 'center', weight = 700, outline = 'rgba(8,14,26,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  function backdrop() {
    screen();
    const sky = ctx.createLinearGradient(0, 0, 0, ch);
    sky.addColorStop(0, '#040915'); sky.addColorStop(0.65, '#0d2039'); sky.addColorStop(1, '#2b3357');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
    const horizon = sy(0);
    for (const s of stars) {
      const y = s.v * ch; if (y > horizon - 8) continue;
      ctx.globalAlpha = 0.35 + 0.4 * Math.sin(time * 1.4 + s.p) ** 2;
      ctx.fillStyle = '#e8f1ff'; ctx.beginPath(); ctx.arc(s.u * cw, y, s.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (glow > 0.01) {
      const gx = sx(0), gy = sy(tab === 'escape' ? V1 : RIM_Y), gr = 520 * cam.s * (0.6 + glow);
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      g.addColorStop(0, `rgba(255,130,50,${0.42 * glow})`); g.addColorStop(1, 'rgba(255,110,40,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    }
    world();
    ctx.fillStyle = '#0d1b30'; ctx.beginPath(); ctx.moveTo(-3200, 0);
    for (let x = -3200; x <= 3200; x += 60) ctx.lineTo(x, -(22 + 16 * Math.sin(x * 0.011) + 11 * Math.sin(x * 0.023 + 1)));
    ctx.lineTo(3200, 0); ctx.fill();
  }
  function drawLava() {
    for (const p of lava) {
      const hot = p.age < 0.5 ? '#fff3c4' : p.age < 1.3 ? '#ffb347' : p.age < 2.4 ? '#f0622a' : '#8a2a1a';
      ctx.fillStyle = hot; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5;
    for (const p of lava) if (p.r > 2.4 && p.age < 2) ctx.drawImage(SPR.glow, p.x - p.r * 4, p.y - p.r * 4, p.r * 8, p.r * 8);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    for (const b of bolts) {
      ctx.lineJoin = 'round';
      for (const [w, col] of [[9, 'rgba(190,210,255,.35)'], [2.5, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); b.pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.stroke(); }
    }
  }
  function drawBits() {
    for (const p of bits) {
      const a = Math.min(1, (1 - p.age / p.life) * 2);
      ctx.globalAlpha = a;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'rock') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = '#4a3b4e'; ctx.beginPath(); ctx.moveTo(-p.r, -p.r * 0.6); ctx.lineTo(p.r * 0.8, -p.r); ctx.lineTo(p.r, p.r * 0.7); ctx.lineTo(-p.r * 0.6, p.r); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'ring') { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'spark') { ctx.fillStyle = '#ffe58a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function conePath() {
    ctx.beginPath(); ctx.moveTo(-BASE_X, 0);
    for (let x = -BASE_X; x <= BASE_X; x += 6) ctx.lineTo(x, coneY(x));
    ctx.lineTo(BASE_X, 0); ctx.closePath();
  }
  function magmaShape() {
    ctx.beginPath();
    ctx.rect(-PIPE, VENT_Y - 5, PIPE * 2, CH_TOP - VENT_Y + 25);
    ctx.moveTo(-PIPE, 296); ctx.quadraticCurveTo(-PIPE, 332, -PIPE - 40, 338); ctx.lineTo(PIPE + 40, 338); ctx.quadraticCurveTo(PIPE, 332, PIPE, 296); ctx.closePath();
    ctx.ellipse(0, 422, 262, 94, 0, 0, Math.PI * 2);
  }
  function drawErupt() {
    const visc = tab === 'erupt' ? recipe.visc : 1, gas = tab === 'erupt' ? recipe.gas : 1;
    backdrop();
    // 煙柱畫在山的後面一點點
    drawPuffs((p) => p.kind === 'ash');
    const strata = [['#2e2337', 0], ['#291f32', 78], ['#241b2d', 178], ['#1f1728', 296], ['#1a1322', 470]];
    strata.forEach(([col, y], i) => { ctx.fillStyle = col; ctx.fillRect(-4000, y, 8000, (strata[i + 1]?.[1] ?? 4000) - y + 1); });
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1.5;
    for (const [, y] of strata.slice(1)) { ctx.beginPath(); for (let x = -1400; x <= 1400; x += 40) ctx.lineTo(x, y + 5 * Math.sin(x * 0.02 + y)); ctx.stroke(); }
    ctx.fillStyle = '#23423a'; ctx.fillRect(-4000, 0, 8000, 7);
    // 小樹和觀測小屋（讓山看起來很大）
    ctx.fillStyle = '#17332f';
    for (const [x, h] of [[395, 20], [414, 28], [436, 22], [470, 30], [-398, 24], [-560, 26], [545, 24]]) { ctx.beginPath(); ctx.moveTo(x - h * 0.32, 0); ctx.lineTo(x, -h); ctx.lineTo(x + h * 0.32, 0); ctx.fill(); }
    ctx.fillStyle = '#2b3a52'; ctx.fillRect(-470, -17, 26, 17); ctx.beginPath(); ctx.moveTo(-475, -17); ctx.lineTo(-457, -30); ctx.lineTo(-439, -17); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(-462, -12, 7, 7);
    // 山（切開來看）
    const rock = ctx.createLinearGradient(0, RIM_Y, 0, 0);
    rock.addColorStop(0, '#665468'); rock.addColorStop(1, '#3d3046');
    conePath(); ctx.fillStyle = rock; ctx.fill();
    ctx.save(); conePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(20,12,26,.35)'; ctx.lineWidth = 3;
    for (const k of [0.82, 0.64, 0.46, 0.28]) { ctx.beginPath(); for (let x = -BASE_X; x <= BASE_X; x += 8) ctx.lineTo(x * k, coneY(x) * k); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.beginPath(); ctx.moveTo(-BASE_X, 0); for (let x = -BASE_X; x <= 0; x += 8) ctx.lineTo(x, coneY(x)); ctx.lineTo(0, 0); ctx.fill();
    ctx.restore();
    // 岩漿庫和管道
    magmaShape(); ctx.fillStyle = '#1d1424'; ctx.fill();
    const level = depthY(run.front);
    ctx.save(); magmaShape(); ctx.clip();
    const pipe = ctx.createLinearGradient(-PIPE, 0, PIPE, 0);
    pipe.addColorStop(0, '#b3371c'); pipe.addColorStop(0.5, '#ffc45c'); pipe.addColorStop(1, '#b3371c');
    const pool = ctx.createRadialGradient(0, 418, 10, 0, 422, 270);
    pool.addColorStop(0, '#fff0b0'); pool.addColorStop(0.35, '#ffb347'); pool.addColorStop(0.72, '#ee5f29'); pool.addColorStop(1, '#9d2318');
    ctx.fillStyle = pool; ctx.fillRect(-270, Math.max(level, 290), 540, 240);
    if (level < 312) { ctx.fillStyle = pipe; ctx.fillRect(-PIPE, level, PIPE * 2, 312 - level); }
    ctx.fillStyle = 'rgba(255,244,190,.16)';
    for (let i = 0; i < 6; i++) { const a = time * (0.25 - visc * 0.07) + i * 1.05; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 150, 424 + Math.sin(a * 1.3) * 38, 46, 15, a * 0.3, 0, 7); ctx.fill(); }
    ctx.fillStyle = `rgba(90,12,10,${[0, 0.17, 0.34][visc]})`; ctx.fillRect(-270, level, 540, 800);
    if (tab === 'erupt' && run.phase !== 'idle') {
      // 岩漿往上流：越黏流得越慢
      ctx.fillStyle = 'rgba(255,240,190,.22)';
      for (let i = 0; i < 9; i++) { const yy = 320 - ((time * (150 - visc * 45) + i * 61) % (320 - VENT_Y)); if (yy > level + 6) { ctx.beginPath(); ctx.ellipse(((i * 13) % 30) - 15, yy, 3.5, 13, 0, 0, 7); ctx.fill(); } }
    }
    // 岩漿庫裡溶著的氣體：小亮點
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < [5, 13, 26][gas]; i++) { const a = i * 2.4 + time * 0.3, rr = 0.25 + ((i * 37) % 60) / 100; ctx.beginPath(); ctx.arc(Math.cos(a) * 235 * rr, 424 + Math.sin(a * 1.7 + i) * 70 * rr, 1.6 + (i % 3) * 0.5, 0, 7); ctx.fill(); }
    // 管道裡的泡泡
    if (tab === 'erupt') {
      const start = M.bubbleStartDepth(gas);
      for (const b of bubbles) {
        const r = Math.min(PIPE * 0.9, b.r0 * Math.cbrt(M.growth(Math.max(0, b.d), start)));
        ctx.beginPath(); ctx.arc(b.x * Math.max(0.15, 1 - r / PIPE) + Math.sin(time * 5 + b.w) * 1.5, depthY(b.d), r, 0, 7);
        ctx.fillStyle = 'rgba(255,247,220,.5)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    ctx.restore();
    if (level > VENT_Y + 4) { ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(0, level, PIPE, 4, 0, 0, 7); ctx.fill(); }

    drawEruption();
    drawPuffs((p) => p.kind !== 'ash');
    drawLava(); drawBits();
    label(T('岩漿庫', 'Magma chamber'), 0, 456, { size: 13, color: '#4a1608', weight: 800, outline: 'rgba(255,236,170,.55)' });
    screen();
  }
  function drawPuffs(test) {
    for (const p of puffs) {
      if (!test(p)) continue;
      const f = p.age / p.life, a = Math.min(1, p.age / 0.25) * (f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1);
      const img = p.kind === 'steam' || p.kind === 'gas' ? SPR.steam : p.light ? SPR.ashLight : SPR.ash;
      ctx.globalAlpha = a * (p.kind === 'steam' ? 0.55 : p.kind === 'gas' ? 0.7 : 0.92);
      ctx.drawImage(img, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      if (p.kind === 'ash' && p.age < 0.7) { ctx.globalAlpha = (1 - p.age / 0.7) * 0.85; ctx.drawImage(SPR.hot, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
    }
    ctx.globalAlpha = 1;
  }

  function drawEruption() {
    if (run.phase !== 'erupting') return;
    const o = run.out;
    if (run.flowP > 0) {
      // 熔岩順著山坡流下來
      const reach = RIM_X + run.flowP * (BASE_X - RIM_X - 20), thick = o.size ? 15 : 11;
      for (const dir of [-1, 1]) {
        const grad = ctx.createLinearGradient(dir * RIM_X, 0, dir * reach, 0);
        grad.addColorStop(0, '#ffd27a'); grad.addColorStop(0.5, '#ff8a3d'); grad.addColorStop(1, o.size ? '#b3371c' : '#e2542a');
        ctx.strokeStyle = grad; ctx.lineWidth = thick; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); for (let a = PIPE; a <= reach; a += 5) ctx.lineTo(dir * a, coneY(dir * a) + thick * 0.2 + Math.sin(a * 0.09 + dir) * 1.6); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(SPR.glow, dir * reach - 26, coneY(dir * reach) - 26, 52, 52); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.ellipse(0, VENT_Y - 3, PIPE + 6, 6, 0, 0, 7); ctx.fill();
    }
    if (run.domeR > 0) {
      const R = run.domeR;
      ctx.fillStyle = '#6f5b62'; ctx.beginPath(); ctx.ellipse(0, VENT_Y + 2, R * 0.86, R * 0.95, 0, Math.PI, 0); ctx.fill();
      for (const [dx, k] of [[-0.55, 0.5], [0.5, 0.58], [0.05, 0.42]]) { ctx.beginPath(); ctx.arc(dx * R, VENT_Y - R * (0.95 - Math.abs(dx)) * 0.72, R * k * 0.62, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(-R * 0.25, VENT_Y + 2, R * 0.5, R * 0.8, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#ff9a4a'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * 0.125), pulse = 0.55 + 0.15 * Math.sin(time * 2 + i); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 1.5 + i * 2) ** 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.3, VENT_Y + Math.sin(a) * R * 0.3); ctx.lineTo(Math.cos(a) * R * 0.86 * pulse * 1.3, VENT_Y + Math.sin(a) * R * 0.95 * pulse * 1.3); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
  }

  // =====================================================================
  // 玩法一：泡泡快逃！
  // =====================================================================
  const DT = 1 / 120;
  const lvNow = () => M.level(esc.lv);
  const demoSeeds = {};
  /** 隊長示範用的種子：挑一個隊長會成功的（同一個種子每次都一樣）。 */
  function demoSeed(i) {
    if (demoSeeds[i]) return demoSeeds[i];
    for (let seed = 1; seed < 40; seed++) { const r = M.simulate(i, M.autopilot, seed, DT).result; if (r === 'gentle' || r === 'evac') return (demoSeeds[i] = seed); }
    return (demoSeeds[i] = 1);
  }
  function resetEscape() {
    Object.assign(esc, { s: M.start(esc.lv, esc.seed), stage: 'ready', auto: false, result: null, stars: 0, demo: false, acc: 0, endT: 0, inp: null, fx: null, flowP: 0, domeR: 0, lid: null, flash: 0, slow: 0, note: '', noteT: 0, alarmT: 0, fxAcc: {}, hintAt: null, hintT: 0 });
    esc.ptr.on = false; esc.cur.on = false;
    clearFx(); stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || esc.stage === 'play' || !M.LEVELS[i]) return;
    ac(); esc.lv = i; esc.tries = 1; esc.fails = 0; esc.showRec = null; esc.fresh = null; resetEscape(); pop(560, 0.1); renderPanel();
  }
  function startEscape(demo = false) {
    if (esc.stage === 'play') return;
    ac();
    esc.seed = demo ? demoSeed(esc.lv) : 1 + Math.floor(Math.random() * 1e6);
    resetEscape();
    esc.demo = !!demo; esc.stage = 'play'; esc.showRec = null; esc.fresh = null; esc.touched = false;
    tone('sine', 220, 520, 0.4, 0.1); setRoar(0.08, 120, 1.2);
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (esc.stage === 'play') return; esc.tries++; startEscape(); }
  function demo() { if (esc.stage === 'play') return; startEscape(true); }
  function giveUp() { if (esc.stage !== 'play' || esc.demo) return; resetEscape(); renderPanel(); }

  /** 畫布上第 (px, py) 點對應的模型座標（x 公里、深度公里）。 */
  function toModel(px, py) {
    const x = wx(px) / KM1, d = (wy(py) - V1) / KM1;
    return { x: clamp(x, -M.HALF, M.HALF), d: clamp(d, esc.s.df - 0.3, M.MAX_DEPTH) };
  }
  function playerInput() {
    if (esc.ptr.on) { Object.assign(esc.ptr, toModel(esc.ptr.px, esc.ptr.py)); return { hold: true, x: esc.ptr.x, d: esc.ptr.d }; }
    if (esc.cur.on) return { hold: true, x: esc.cur.x, d: esc.s.df + esc.cur.s };
    return null;
  }
  const everyFx = (name, rate, dt, fn) => { esc.fxAcc[name] = (esc.fxAcc[name] || 0) + rate * dt; while (esc.fxAcc[name] >= 1) { esc.fxAcc[name] -= 1; fn(); } };
  function onEvents(s) {
    const yf = dY(s.df), lv = lvNow();
    for (const e of s.events) {
      if (e.type === 'merge') {
        if (time - esc.mergeT > 0.07) { esc.mergeT = time; tone('sine', 520 + Math.min(e.n, 20) * 30, 900 + Math.min(e.n, 20) * 40, 0.08, 0.035); }
        continue;
      }
      // 逃出去了：岩漿頂端「啵」一聲，氣體往火山口飄
      const x = e.x * KM1, r = M.capR(M.radius(e.n, s.df)) * KM1;
      spawnBit({ kind: 'ring', x, y: yf, vx: 0, vy: 0, r: Math.max(4, r * 0.6), life: 0.45 });
      spawnPuff({ kind: 'gas', x, y: yf - 4, vx: rnd(-10, 10), vy: -rnd(150, 210), r: clamp(r * 0.9, 8, 40), gr: 4, life: 4.2 });
      const spat = lv.visc < 3 ? 3 + e.n : Math.min(10, e.n);
      for (let i = 0; i < spat; i++) { const a = rnd(-0.7, 0.7), v = rnd(90, 160 + e.n * 12); spawnLava(x + rnd(-r, r) * 0.5, yf - 2, Math.sin(a) * v, -Math.cos(a) * v, rnd(1.4, 2.8)); }
      if (e.n >= M.BIG) {
        floatText(T('砰！', 'POP!'), e.x * KM1, yf - 60); boom(0.32); if (!reduce) shake = Math.max(shake, 0.22);
        for (let i = 0; i < 26; i++) { const a = rnd(-0.5, 0.5), v = rnd(380, 720); spawnLava(rnd(-12, 12), V1 - 4, Math.sin(a) * v, -Math.cos(a) * v, rnd(2, 4.5)); }
        if (!esc.demo && unlock('stromboli')) { esc.note = 'big'; esc.noteT = 3.2; ding(); renderPanel(); }
      } else if (time - esc.mergeT > 0.03) pop(clamp(640 - e.n * 22, 260, 640), 0.07 + Math.min(0.1, e.n * 0.01));
    }
  }
  function finish(r) {
    const lv = lvNow(), s = esc.s, win = r === 'gentle' || r === 'evac';
    esc.result = r; esc.endT = 0; esc.ptr.on = false; esc.cur.on = false; esc.fxAcc = {};
    esc.fresh = null;
    if (win) {
      esc.stage = 'win'; esc.stars = M.stars(s);
      if (lv.id !== 'pinatubo') {   // 剩下的泡泡在火山口輕輕破掉
        for (const b of s.bubs) { const x = b.x * KM1, y = dY(s.df); spawnBit({ kind: 'ring', x, y, vx: 0, vy: 0, r: 8, life: 0.5 }); spawnPuff({ kind: 'gas', x, y: y - 4, vx: rnd(-10, 10), vy: -rnd(150, 210), r: 12, gr: 4, life: 3 }); }
        s.bubs = [];
      }
      esc.fx = lv.id === 'pinatubo' ? 'blast' : lv.id === 'thick' ? 'dome' : 'flow';
      if (!esc.demo) {
        if ((best[esc.lv] || 0) < esc.stars) { best[esc.lv] = esc.stars; save('kidsci-gasrise-stars', best); }
        if (lv.id === 'kilauea') unlock('kilauea');
        if (lv.id === 'thick') unlock('dome');
        if (lv.id === 'pinatubo') unlock('pinatubo');
      }
      confetti(0, V1 - 40); ding(); setTimeout(ding, 260);
      if (esc.fx === 'blast') { boom(1); if (!reduce) shake = 1.4; esc.flash = 0.7; setRoar(0.5, 220, 0.5); floatText(T('村民都安全了！', 'Everyone is safe!'), 0, V1 - 120); }
      else { setRoar(0.12, 300, 0.8); floatText(T('溫和噴發！', 'Gentle eruption!'), 0, V1 - 90); }
    } else {
      esc.stage = 'fail'; esc.fails++;
      if (!esc.demo) { hints[esc.lv] = true; unlock('helens1980'); }
      esc.fx = 'boom'; esc.flash = 1; esc.slow = 0.7;
      boom(1); setRoar(0.55, 240, 0.4); if (!reduce) shake = 1.8;
      esc.lid = { x: 0, y: V1 - 14, vx: rnd(-90, 90), vy: -720, rot: 0, vr: rnd(-2.2, 2.2) };
      esc.roof = { x: -176, y: cone1(-176) - 22, vx: -rnd(90, 160), vy: -rnd(380, 480), rot: 0, vr: rnd(-8, -4) };
      for (let i = 0; i < 26; i++) { const a = rnd(-1.2, 1.2), v = rnd(250, 640); spawnBit({ kind: 'rock', x: rnd(-40, 40), y: V1 - 10, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, r: rnd(4, 10), life: rnd(1.6, 2.6) }); }
      floatText(T('轟！！', 'BOOM!!'), 0, V1 - 140);
    }
    renderPanel();
  }
  function stepEscape(dt) {
    const lv = lvNow();
    esc.noteT = Math.max(0, esc.noteT - dt);
    if (esc.stage === 'play') {
      if (!esc.demo) {
        // 鍵盤：方向鍵移動圓圈
        const k = keys; const v = 0.9 * dt;
        if (k.left) esc.cur.x -= v; if (k.right) esc.cur.x += v; if (k.up) esc.cur.s -= v; if (k.down) esc.cur.s += v;
        esc.cur.x = clamp(esc.cur.x, -M.HALF, M.HALF); esc.cur.s = clamp(esc.cur.s, -0.25, M.MAX_DEPTH - esc.s.df);
      }
      esc.acc += dt;
      while (esc.acc >= DT && esc.stage === 'play') {
        esc.acc -= DT;
        const inp = esc.demo || esc.auto ? M.autopilot(esc.s, lv, DT) : playerInput();
        esc.inp = inp;
        const r = M.step(esc.s, inp, DT, lv);
        onEvents(esc.s);
        if (r) { finish(r); break; }
      }
      if (esc.stage === 'play') {
        const k = esc.s.trapped / esc.s.line;
        if (k > 0.8) { esc.alarmT -= dt; if (esc.alarmT <= 0) { esc.alarmT = 0.5 - (k - 0.8) * 1.2; tone('square', 880, 860, 0.07, 0.04); } }
        setRoar(0.06 + 0.25 * clamp(k, 0, 1) ** 2, 110 + 120 * k, 0.5);
        esc.hintT -= dt;
        if (esc.hintT <= 0) { esc.hintT = 0.6; const a = M.autopilot({ ...esc.s, ap: { phase: 'lift', t: 0, x: 0, s: 0.3, s0: 0.3 } }, lv, DT); esc.hintAt = { x: a.x, s: a.d - esc.s.df }; }
      }
    } else if (esc.stage === 'win' || esc.stage === 'fail') {
      esc.endT += dt; esc.slow = Math.max(0, esc.slow - dt); esc.flash = Math.max(0, esc.flash - dt * 1.6);
      if (esc.stage === 'fail' || esc.fx === 'blast') esc.s.df = Math.max(0, esc.s.df - dt * 4);   // 碎掉的岩漿一口氣衝上火山口
      const t = esc.endT, fade = t < 7 ? 1 : Math.max(0, 1 - (t - 7) / 4);
      const jet = (speed0, spread, r) => { const a = rnd(-spread, spread), v = speed0 * rnd(0.72, 1); spawnLava(rnd(-10, 10), V1 - 2, Math.sin(a) * v, -Math.cos(a) * v, r); };
      if (esc.fx === 'flow') {
        esc.flowP = Math.min(1, esc.flowP + dt / (lv.visc > 3 ? 8 : 5));
        if (fade > 0) everyFx('jet', (lv.visc > 3 ? 6 : 26) * fade, dt, () => jet(lv.visc > 3 ? rnd(120, 220) : rnd(260, 520), 0.3, rnd(1.6, 3.6)));
      } else if (esc.fx === 'dome') {
        esc.domeR = Math.min(92, esc.domeR + dt * 15);
        everyFx('steam', 3 * fade, dt, () => spawnPuff({ kind: 'steam', x: rnd(-40, 40), y: V1 - esc.domeR * 0.7, vx: rnd(-12, 12), vy: rnd(-50, -25), r: rnd(8, 14), gr: 14, life: rnd(2.2, 3.4) }));
      } else if (esc.fx === 'boom' || esc.fx === 'blast') {
        const big = esc.fx === 'blast', top = big ? 900 : 700, k = t < 6 ? 1 : Math.max(0.3, 1 - (t - 6) * 0.15);
        everyFx('ash', (big ? 46 : 38) * k, dt, () => spawnPuff({ kind: 'ash', x: rnd(-14, 14), y: V1 - 6, vx: rnd(-30, 30), dir: Math.random() < 0.5 ? -1 : 1, v: (big ? 640 : 540) * rnd(0.8, 1.1), top: top * rnd(0.9, 1.05), r: rnd(20, 30), gr: big ? 70 : 58, rmax: big ? 175 : 140, life: big ? rnd(6, 7.5) : rnd(5, 6.4), light: Math.random() < 0.35 }));
        if (t < 5) everyFx('bomb', 16 * k, dt, () => jet(rnd(320, 720), 0.5, rnd(1.6, 3.4)));
        if (big && t > 1) everyFx('pdc', 14 * k, dt, () => { const dir = Math.random() < 0.5 ? -1 : 1; spawnPuff({ kind: 'pdc', dir, x: dir * (P1 + 20), y: V1 - 20, speed: rnd(140, 230), r: rnd(20, 34), gr: 17, rmax: 78, life: rnd(3.6, 5), light: Math.random() < 0.5 }); });
        if (t > 0.8 && t < 7) everyFx('bolt', big ? 1.2 : 0.6, dt, () => {
          const pts = []; let x = rnd(-70, 70), y = V1 - rnd(0.3, 0.75) * top;
          for (let i = 0; i < 7; i++) { pts.push([x, y]); x += rnd(-55, 55); y += rnd(40, 85); }
          bolts.push({ pts, t: 0.13 }); burst('highpass', 3000, 900, 0.22, 0.24, 0.05, 0.4);
        });
        if (t > 9 && t - dt <= 9) setRoar(0.12, 160, 3);
      }
      const pdt = esc.slow > 0 ? dt * 0.3 : dt;
      for (const o of [esc.lid, esc.roof]) if (o) { o.vy += G * 0.8 * pdt; o.x += o.vx * pdt; o.y += o.vy * pdt; o.rot += o.vr * pdt; }
    }
    updateEscape();
  }

  // ---------- 玩法一：畫 ----------
  function drawMountain1() {
    const lv = lvNow(), shield = lv.shape === 'shield';
    const strata = [['#2e2337', 0], ['#291f32', 90], ['#241b2d', 190], ['#1f1728', 300]];
    strata.forEach(([col, y], i) => { ctx.fillStyle = col; ctx.fillRect(-4000, y, 8000, (strata[i + 1]?.[1] ?? 4000) - y + 1); });
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1.5;
    for (const [, y] of strata.slice(1)) { ctx.beginPath(); for (let x = -1400; x <= 1400; x += 40) ctx.lineTo(x, y + 5 * Math.sin(x * 0.02 + y)); ctx.stroke(); }
    ctx.fillStyle = '#23423a'; ctx.fillRect(-4000, 0, 8000, 6);
    // 山（切開來看）：盾狀火山又寬又平，層狀火山又高又陡、一層熔岩一層火山灰
    const path = () => { ctx.beginPath(); ctx.moveTo(-1200, 0); for (let x = -1200; x <= 1200; x += 6) ctx.lineTo(x, cone1(x)); ctx.lineTo(1200, 0); ctx.closePath(); };
    const rock = ctx.createLinearGradient(0, V1, 0, 0);
    rock.addColorStop(0, shield ? '#4d3f4f' : '#665468'); rock.addColorStop(1, '#3a2e44');
    path(); ctx.fillStyle = rock; ctx.fill();
    ctx.save(); path(); ctx.clip();
    for (let i = 1; i < (shield ? 7 : 9); i++) {
      const k = i / (shield ? 7 : 9);
      ctx.strokeStyle = shield ? 'rgba(160,60,40,.28)' : i % 2 ? 'rgba(20,12,26,.4)' : 'rgba(200,180,190,.12)';
      ctx.lineWidth = shield ? 2 : 6;
      ctx.beginPath(); for (let x = -1200; x <= 1200; x += 10) ctx.lineTo(x, cone1(x) * (1 - k) + 2); ctx.stroke();
    }
    ctx.restore();
    // 樹、觀測小屋
    ctx.fillStyle = '#17332f';
    for (const x of [-330, -300, -268, 250, 282, 330, 372]) { const h = 22 + (Math.abs(x) % 9); const y = cone1(x); ctx.beginPath(); ctx.moveTo(x - h * 0.32, y + 1); ctx.lineTo(x, y - h); ctx.lineTo(x + h * 0.32, y + 1); ctx.fill(); }
    const hy = cone1(-176);
    ctx.fillStyle = '#2b3a52'; ctx.fillRect(-190, hy - 16, 28, 18);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(-182, hy - 11, 7, 7);
    ctx.strokeStyle = '#9fb0c6'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-166, hy - 16); ctx.lineTo(-166, hy - 34); ctx.stroke();
    ctx.fillStyle = '#ff6b5a'; ctx.beginPath(); ctx.arc(-166, hy - 35, 2.5, 0, 7); ctx.fill();
    if (!esc.roof) { ctx.fillStyle = '#c4513a'; ctx.beginPath(); ctx.moveTo(-194, hy - 16); ctx.lineTo(-176, hy - 28); ctx.lineTo(-158, hy - 16); ctx.fill(); }
    // 最後一關：山腳的村子和疏散的巴士
    if (lv.id === 'pinatubo') {
      for (const [x, c] of [[150, '#c9a46c'], [176, '#d8b27a'], [204, '#b98e5a'], [232, '#d0a873']]) {
        const y = cone1(x);
        ctx.fillStyle = c; ctx.fillRect(x - 9, y - 12, 18, 13);
        ctx.fillStyle = '#8e3b2a'; ctx.beginPath(); ctx.moveTo(x - 12, y - 12); ctx.lineTo(x, y - 21); ctx.lineTo(x + 12, y - 12); ctx.fill();
        ctx.fillStyle = esc.s.evac >= 1 ? '#3a3020' : '#ffe08a'; ctx.fillRect(x - 3, y - 9, 5, 5);
      }
      const bx = 140 + esc.s.evac * 260, by = cone1(bx);
      ctx.save(); ctx.translate(bx, by - 8); ctx.rotate(Math.atan2(cone1(bx + 4) - cone1(bx - 4), 8));
      ctx.fillStyle = '#f4c26f'; ctx.beginPath(); ctx.roundRect(-16, -9, 32, 15, 4); ctx.fill();
      ctx.fillStyle = '#7ec8ea'; for (const x of [-12, -5, 2, 9]) ctx.fillRect(x, -7, 5, 5);
      ctx.fillStyle = '#23272f'; for (const x of [-9, 9]) { ctx.beginPath(); ctx.arc(x, 7, 3.5, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  }
  function drawConduit() {
    const s = esc.s, lv = lvNow(), yf = dY(s.df), bottom = dY(M.MAX_DEPTH);
    // 岩漿庫（秘密基地）
    const pool = ctx.createRadialGradient(0, bottom + 40, 10, 0, bottom + 44, 260);
    pool.addColorStop(0, '#fff0b0'); pool.addColorStop(0.35, '#ffb347'); pool.addColorStop(0.72, '#ee5f29'); pool.addColorStop(1, '#9d2318');
    ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(0, bottom + 46, 250, 62, 0, 0, 7); ctx.fill();
    // 管道（火山的高速公路）
    ctx.fillStyle = '#120b16'; ctx.fillRect(-P1 - 5, V1 - 2, P1 * 2 + 10, bottom - V1 + 20);
    ctx.save(); ctx.beginPath(); ctx.rect(-P1, V1 - 40, P1 * 2, bottom - V1 + 80); ctx.clip();
    const g = ctx.createLinearGradient(-P1, 0, P1, 0);
    g.addColorStop(0, '#a3301a'); g.addColorStop(0.5, '#ffb14e'); g.addColorStop(1, '#a3301a');
    ctx.fillStyle = g; ctx.fillRect(-P1, yf, P1 * 2, bottom - yf + 30);
    ctx.fillStyle = `rgba(80,10,10,${[0, 0.2, 0.36][lv.visc > 10 ? 2 : lv.visc > 3 ? 1 : 0]})`; ctx.fillRect(-P1, yf, P1 * 2, bottom - yf + 30);
    // 往上流的紋路：越黏流得越慢
    ctx.fillStyle = 'rgba(255,240,190,.18)';
    const sp = lv.visc > 10 ? 18 : lv.visc > 3 ? 30 : 60;
    for (let i = 0; i < 14; i++) { const yy = bottom + 20 - ((time * sp + i * 47) % (bottom - V1 + 40)); if (yy > yf + 8) { ctx.beginPath(); ctx.ellipse(((i * 37) % (P1 * 1.6)) - P1 * 0.8, yy, 3.5, 14, 0, 0, 7); ctx.fill(); } }
    // 泡泡：越往上越大（同一份氣體，壓力小了就撐大）
    const boomK = esc.stage === 'fail' || esc.fx === 'blast' ? clamp(esc.endT / 0.7, 0, 1) : 0;
    for (const b of s.bubs) {
      const d = s.df + Math.max(0, b.s), r0 = M.capR(M.radius(b.n, d)) * KM1, r = r0 * (1 + boomK * 2.2);
      if (boomK >= 1) break;
      const x = b.x * KM1 + (reduce ? 0 : Math.sin(time * 4 + b.w) * 0.8), y = dY(d);
      ctx.globalAlpha = 1 - boomK;
      ctx.fillStyle = b.n >= M.BIG ? 'rgba(255,250,230,.62)' : 'rgba(255,247,220,.5)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = Math.max(1, 1.4 / cam.s); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.38, Math.max(1.2, r * 0.2), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // 岩漿頂端
    if ((esc.stage !== 'fail' && esc.fx !== 'blast') || esc.endT < 0.15) {
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.moveTo(-P1, yf + 3);
      for (let x = -P1; x <= P1; x += 8) ctx.lineTo(x, yf + Math.sin(x * 0.12 + time * 3) * 1.8);
      ctx.lineTo(P1, yf + 3); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#0a060c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-P1 - 1, V1); ctx.lineTo(-P1 - 1, bottom + 12); ctx.moveTo(P1 + 1, V1); ctx.lineTo(P1 + 1, bottom + 12); ctx.stroke();
  }
  function drawHand() {
    const s = esc.s, inp = esc.stage === 'play' ? esc.inp : null;
    if (inp && inp.hold) {
      const x = inp.x * KM1, y = dY(inp.d), R = M.GATHER * KM1;
      ctx.setLineDash([6, 6]); ctx.lineDashOffset = -time * 30; ctx.strokeStyle = 'rgba(148,223,225,.9)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < 8; i++) { const a = i * 0.785 + time * 2, k = 1 - ((time * 1.6 + i / 8) % 1); ctx.fillStyle = `rgba(148,223,225,${0.8 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + Math.cos(a) * R * k, y + Math.sin(a) * R * k, 2.5, 0, 7); ctx.fill(); }
      // 抓到大泡泡：畫一個往上拉的箭頭
      let nNear = 0; for (const b of s.bubs) if (Math.hypot(b.x - inp.x, b.s - (inp.d - s.df)) < M.GATHER * 0.5) nNear += b.n;
      if (nNear >= 5 && inp.d > s.df + 0.05) {
        const ty = Math.max(dY(s.df) - 26, y - 120);
        ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x, ty); ctx.moveTo(x - 10, ty + 10); ctx.lineTo(x, ty); ctx.lineTo(x + 10, ty + 10); ctx.stroke();
        label(T('往上拉！', 'Slide up!'), x, ty - 14, { size: 14, color: '#ffe08a', weight: 800 });
      }
      if (esc.demo) label('👆', x + 10, y + 16, { size: 26, outline: 'rgba(0,0,0,0)' });
    } else if (esc.stage === 'play' && esc.cur.seen && !esc.demo) {
      ctx.setLineDash([3, 6]); ctx.strokeStyle = 'rgba(148,223,225,.6)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(esc.cur.x * KM1, dY(s.df + esc.cur.s), M.GATHER * KM1, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    // 提示：還沒按過、或失敗過，就在泡泡最多的地方畫一個會閃的圈
    if (esc.stage === 'play' && !esc.demo && !(inp && inp.hold) && esc.hintAt && ((!esc.touched && s.t < 7) || hints[esc.lv])) {
      const x = esc.hintAt.x * KM1, y = dY(s.df + esc.hintAt.s), k = (time * 1.2) % 1;
      ctx.strokeStyle = `rgba(255,224,138,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 12 + k * 30, 0, 7); ctx.stroke();
      label(T('👆 按住這裡', '👆 Hold here'), x, cw < 360 ? y - 50 : y + 50, { size: 13.5, color: '#ffe08a' }); // 很窄（iPhone SE）：寫在圈的上面，不要壓到「岩漿庫」和壓力表
    }
  }
  function drawEnd1() {
    const lv = lvNow();
    if (esc.flowP > 0) {
      const reach = (P1 + 30) + esc.flowP * (lv.visc > 3 ? 160 : 320), thick = lv.visc > 3 ? 15 : 10;
      for (const dir of [-1, 1]) {
        const grad = ctx.createLinearGradient(dir * P1, 0, dir * reach, 0);
        grad.addColorStop(0, '#ffd27a'); grad.addColorStop(0.5, '#ff8a3d'); grad.addColorStop(1, lv.visc > 3 ? '#b3371c' : '#e2542a');
        ctx.strokeStyle = grad; ctx.lineWidth = thick; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); for (let a = P1 * 0.6; a <= reach; a += 5) ctx.lineTo(dir * a, cone1(dir * a) + thick * 0.2 + Math.sin(a * 0.09 + dir) * 1.6); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(SPR.glow, dir * reach - 26, cone1(dir * reach) - 26, 52, 52); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.ellipse(0, V1 - 2, P1 + 4, 6, 0, 0, 7); ctx.fill();
    }
    if (esc.domeR > 0) {
      const R = esc.domeR;
      ctx.fillStyle = '#6f5b62'; ctx.beginPath(); ctx.ellipse(0, V1 + 2, R * 1.2, R * 0.95, 0, Math.PI, 0); ctx.fill();
      for (const [dx, k] of [[-0.55, 0.5], [0.5, 0.58], [0.05, 0.42]]) { ctx.beginPath(); ctx.arc(dx * R * 1.2, V1 - R * (0.95 - Math.abs(dx)) * 0.72, R * k * 0.62, 0, 7); ctx.fill(); }
      ctx.strokeStyle = '#ff9a4a'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * 0.125), pulse = 0.55 + 0.15 * Math.sin(time * 2 + i); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 1.5 + i * 2) ** 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.3, V1 + Math.sin(a) * R * 0.3); ctx.lineTo(Math.cos(a) * R * 1.1 * pulse * 1.3, V1 + Math.sin(a) * R * 0.95 * pulse * 1.3); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    for (const o of [esc.lid, esc.roof]) {
      if (!o || o.y > 600) continue;
      ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot);
      if (o === esc.lid) { ctx.fillStyle = '#665468'; ctx.beginPath(); ctx.moveTo(-70, 26); ctx.lineTo(-22, -30); ctx.quadraticCurveTo(0, -40, 22, -30); ctx.lineTo(70, 26); ctx.quadraticCurveTo(0, 14, -70, 26); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(-70, 26); ctx.lineTo(-22, -30); ctx.lineTo(-6, -32); ctx.lineTo(-30, 22); ctx.fill(); ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.ellipse(0, 22, 46, 6, 0, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = '#c4513a'; ctx.beginPath(); ctx.moveTo(-18, 6); ctx.lineTo(0, -6); ctx.lineTo(18, 6); ctx.fill(); }
      ctx.restore();
    }
  }
  function gauges1() {
    screen();
    const s = esc.s, lv = lvNow(), h = clamp(ch * 0.4, 96, 220), x0 = 10, y0 = 50, w = 70, bx = x0 + 22, bw = 26, by = y0 + 30;
    ctx.fillStyle = 'rgba(7,14,28,.76)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 58, 12); ctx.fill();
    const k = s.trapped / s.line, fill = clamp(s.trapped / lv.N0, 0, 1), ly = by + h - (s.line / lv.N0) * h;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, h);
    ctx.fillStyle = 'rgba(255,90,70,.2)'; ctx.fillRect(bx, by, bw, ly - by);
    ctx.fillStyle = k < 0.55 ? '#5be28a' : k < 0.8 ? '#ffc34d' : '#ff6b5a';
    ctx.fillRect(bx, by + h - fill * h, bw, fill * h);
    ctx.strokeStyle = '#ff5a48'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 7, ly); ctx.lineTo(bx + bw + 7, ly); ctx.stroke();
    ctx.font = "800 13px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffb3a8'; ctx.fillText('💥', bx + bw + 13, clamp(ly, by + 6, by + h));
    ctx.font = "800 16px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
    ctx.fillStyle = k < 0.8 ? '#ffffff' : '#ffb3a8'; ctx.fillText(`🫧${s.trapped}`, x0 + w / 2, y0 + 15);
    ctx.font = "700 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('壓力表', 'Pressure'), x0 + w / 2, by + h + 14);
    ctx.fillText(T('困住的氣體', 'Trapped gas'), x0 + w / 2, by + h + 30);
    // 快爆表：畫面四周變紅
    if (esc.stage === 'play' && k > 0.8) {
      const a = (k - 0.8) * 2.2 * (0.6 + 0.4 * Math.sin(time * 12));
      const g = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
      g.addColorStop(0, 'rgba(255,40,30,0)'); g.addColorStop(1, `rgba(255,40,30,${clamp(a, 0, 0.5)})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    }
    if (lv.evac) {
      const ew = Math.min(190, cw * 0.42), ex = cw / 2 - ew / 2, ey = 58;
      ctx.fillStyle = 'rgba(7,14,28,.76)'; ctx.beginPath(); ctx.roundRect(ex - 8, ey - 6, ew + 16, 34, 10); ctx.fill();
      ctx.fillStyle = '#0b1626'; ctx.fillRect(ex, ey + 14, ew, 8);
      ctx.fillStyle = s.evac >= 1 ? '#5be28a' : '#f4c26f'; ctx.fillRect(ex, ey + 14, ew * s.evac, 8);
      ctx.font = "800 12.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#fff3d6';
      ctx.fillText(`🚌 ${T('疏散村民', 'Evacuating')} ${Math.floor(s.evac * 100)}%`, cw / 2, ey + 4);
    }
    if (esc.flash > 0) { ctx.fillStyle = `rgba(255,246,220,${esc.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    world();
  }
  function drawEscape() {
    const s = esc.s, lv = lvNow();
    backdrop();
    drawPuffs((p) => p.kind === 'ash');
    drawMountain1();
    drawConduit();
    drawEnd1();
    drawPuffs((p) => p.kind !== 'ash');
    drawLava(); drawBits();
    drawHand();
    // 文字：深度、泡泡變大的倍數
    const small = cw < 460 ? 11 : 12.5;
    if (esc.stage === 'ready' || esc.stage === 'play') {
      const roomLeft = sx(-P1 - 18) > (esc.stage === 'play' ? 150 : 140);   // 左邊放得下才寫深度（手機上讓給壓力表）
      for (const km of [1, 2, 3, 4]) {
        if (!roomLeft) break;
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-P1 - 5, dY(km)); ctx.lineTo(-P1 - 14, dY(km)); ctx.stroke();
        label(T(`${km} 公里`, `${km} km`), -P1 - 18, dY(km), { align: 'right', size: small, color: '#c9d6e2', weight: 600 });
      }
      label(T('泡泡變大', 'Bubble grows'), P1 + 14, dY(2.7), { align: 'left', size: small, color: '#f4c26f', weight: 600 });
      for (const km of [2, 1, 0.4]) label(`×${Math.round(M.growth(km))}`, P1 + 14, dY(km), { align: 'left', size: small + 1, color: '#ffe08a', weight: 800 });
      label('×970', P1 + 14, V1 - 10, { align: 'left', size: small + 1, color: '#ffe08a', weight: 900 });
      label(T('岩漿庫', 'Magma chamber'), 0, cw < 360 ? Math.min(dY(M.MAX_DEPTH) + 30, wy(ch - 36)) : dY(M.MAX_DEPTH) + 30, { size: 12.5, color: '#4a1608', weight: 800, outline: 'rgba(255,236,170,.55)' });
    }
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${esc.lv + 1} 關：`, `Level ${esc.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, 0, wy(18), { size: cw < 460 ? 13.5 : 15 });
    if (esc.stage === 'play') {
      const left = s.df;
      label(left > 0.01 ? T(`岩漿到火山口：還有 ${left >= 1 ? `${left.toFixed(1)} 公里` : `${Math.round(left * 10) * 100} 公尺`}`, `Magma to the vent: ${left >= 1 ? `${left.toFixed(1)} km` : `${Math.round(left * 10) * 100} m`} to go`) : '', 0, wy(lv.evac ? 104 : 38), { size: 12.5, color: '#ffd9a8' });
    } else if (esc.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      label(T('按「🫧 開始」', 'Press “🫧 Start”'), cw < 360 ? wx(131) : 0, dY(2.5), { size: cw < 360 ? 14 : cw < 460 ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` });
    } else if (esc.stage === 'win' && esc.endT > 0.6) {
      label('★'.repeat(esc.stars) + '☆'.repeat(3 - esc.stars), 0, wy(46), { size: 26, color: '#ffd34d', weight: 900 });
    }
    if (esc.stage === 'ready' || esc.stage === 'play') gauges1(); else if (esc.flash > 0) { screen(); ctx.fillStyle = `rgba(255,246,220,${esc.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }

  // ---------- 版面 ----------
  function escTalk() {
    const lv = lvNow(), s = esc.s, st = esc.stage;
    if (st === 'ready') return L(READY[lv.id]) + (hints[esc.lv] ? T(' 畫面上<b>黃色的圈</b>會告訴你先吸哪裡。', ' The <b>yellow circle</b> shows where to start.') : '');
    if (st === 'win') return esc.demo ? T('看到了嗎？<b>按住泡泡最多的地方</b>，吸成大泡泡，再<b>往上一拉</b>。<b>換你試試看！</b>', 'See? <b>Hold where the bubbles crowd together</b>, make a big one, then <b>slide it up</b>. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (st === 'fail') return `${L(FAIL[esc.result])} ${L(FIX[esc.result])}${esc.fresh === 'helens1980' ? T(' 真的聖海倫斯火山也這樣爆炸過，你拿到一張<b>紀錄卡</b>！', ' Mount St. Helens really did blow up like this. You got a <b>record card</b>!') : ''}`;
    if (esc.noteT > 0 && esc.note === 'big') return T('<b>砰！</b>好大的泡泡！就像斯通波利火山：小泡泡合成大氣泡，到頂端破掉。你拿到一張<b>紀錄卡</b>！', '<b>POP!</b> What a giant bubble! Just like Stromboli: small bubbles merge into a big one that bursts at the top. You got a <b>record card</b>!');
    if (esc.demo) return T('看隊長示範：<b>按住泡泡最多的地方</b>，吸成一顆大泡泡，再<b>往上一拉</b>！', 'Watch the Captain: <b>hold where the bubbles crowd together</b>, make one big bubble, then <b>slide it up</b>!');
    const k = s.trapped / s.line, inp = esc.inp;
    if (k > 0.8) return T('<b>壓力表快爆了！</b>快把泡泡吸在一起放出去！', '<b>The pressure is about to blow!</b> Gather the bubbles and let them out, quick!');
    if (inp && inp.hold) {
      let n = 0; for (const b of s.bubs) if (Math.hypot(b.x - inp.x, b.s - (inp.d - s.df)) < M.GATHER * 0.5) n += b.n;
      if (n >= 5) return T(`抓到 ${n} 份氣體的大泡泡！<b>往上拉</b>，或<b>放開</b>讓它自己衝！`, `You have a big bubble of ${n}! <b>Slide up</b>, or <b>let go</b> and watch it zoom!`);
      return T('吸吸吸……泡泡碰在一起就會<b>合成一顆</b>。', 'Pulling… bubbles that touch <b>merge into one</b>.');
    }
    if (s.df < 0.7) return T('<b>快到火山口了！</b>紅線變得好低：最後一段泡泡會瘋狂長大！', '<b>Nearly at the vent!</b> The red line is very low now: bubbles swell like crazy in the last stretch!');
    if (lv.evac) return T('撐住！小泡泡爬不動，<b>先吸靠近頂端的那一群</b>。', 'Hold on! Small bubbles barely move, so <b>start with the group near the top</b>.');
    if (lv.visc < 3) return T('看，稀稀的岩漿裡，泡泡<b>自己就溜得很快</b>。你也可以按住，把它們吸在一起。', 'Look, in runny magma the bubbles <b>slip away fast on their own</b>. You can also hold to pull them together.');
    return T('小泡泡在黏黏的岩漿裡爬好慢……<b>按住</b>把它們吸成大泡泡！', 'Small bubbles crawl so slowly in sticky magma… <b>hold</b> to pull them into a big one!');
  }
  const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function dexHtml() {
    return `<div class="dex"><h3>${T('火山紀錄卡', 'Volcano record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${esc.fresh === r.id ? ' fresh' : ''}${esc.showRec === r.id ? ' on' : ''}" aria-pressed="${esc.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(REC_DATE[r.id])}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${esc.showRec ? `<p class="fact">${REC[esc.showRec].ico} ${records.includes(esc.showRec) ? L(REC[esc.showRec].text) : T(`還沒拿到。${L(REC[esc.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[esc.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'escape') {
      const lv = lvNow(), top = unlockedLevel(), st = esc.stage, last = esc.lv === M.LEVELS.length - 1;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🫧 ${T('開始！', 'Start!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>🫧 ${T('困住的氣體', 'Trapped gas')}</span><b id="m-trap"></b><span class="bar"><i id="m-bar"></i></span></div>
            <div class="meter"><span>⛰️ ${T('岩漿到火山口', 'Magma to the vent')}</span><b id="m-dist"></b></div>
          </div>
          <p class="howto">${T('👆 <b>按住</b>岩漿：附近的泡泡被吸在一起。<br>☝️ <b>往上拉</b>或<b>放開</b>：大泡泡衝出岩漿。', '👆 <b>Hold</b> on the magma: nearby bubbles get pulled together.<br>☝️ <b>Slide up</b> or <b>let go</b>: the big bubble shoots out.')}</p>
          <p class="keys">${T('鍵盤：方向鍵移動圓圈、按住空白鍵吸泡泡', 'Keyboard: arrow keys move the circle, hold Space to pull bubbles')}</p>
          ${esc.demo ? '' : `<button class="ghost" id="giveup" type="button">⟲ ${T('重新開始這一關', 'Restart this level')}</button>`}` : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big">${lv.id === 'pinatubo' ? '🚌' : lv.id === 'thick' ? '⛰️' : '🌋'}</span><h3>${esc.demo ? T('隊長示範成功', 'The Captain made it') : lv.id === 'pinatubo' ? T('疏散完成！', 'Evacuation done!') : T('溫和噴發，過關！', 'Gentle eruption: cleared!')}<small>${T(`放走了 ${esc.s.escaped} 份氣體，最大的泡泡 ${esc.s.best} 份`, `${esc.s.escaped} gas let out; biggest bubble ${esc.s.best}`)}</small></h3></div>
            ${esc.demo ? '' : `<p class="stars" aria-label="${T(`${esc.stars} 顆星`, `${esc.stars} stars`)}">${starText(esc.stars)}<small>${esc.stars < 3 ? T('困住的氣體越少，星星越多', 'Less trapped gas, more stars') : T('滿分！', 'Perfect!')}</small></p>`}</div>
          ${esc.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : !last ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[esc.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[esc.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：自己調一鍋岩漿 →', 'Next: mix your own magma →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${esc.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i>${best[i] ? starText(best[i]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startEscape());
      $('#demo')?.addEventListener('click', demo);
      $('#retry')?.addEventListener('click', retry);
      $('#giveup')?.addEventListener('click', giveUp);
      $('#nextlv')?.addEventListener('click', () => selectLevel(esc.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('erupt'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { esc.showRec = esc.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
      escKey = ''; updateEscape();
    } else {
      const busy = run.phase === 'rising' || (run.phase === 'erupting' && !run.shown);
      const o = run.shown ? run.out : null, info = o && TYPE[o.type];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${eruptTalk()}</p></div>
        <fieldset class="pick"><legend><i>1</i>${T('岩漿裡的氣體', 'Gas in the magma')}</legend><div class="row">${GAS.map((g, i) => `<button type="button" data-gas="${i}" aria-pressed="${recipe.gas === i}" ${busy ? 'disabled' : ''}><span class="ico">${g.ico}</span>${L(g.name)}</button>`).join('')}</div></fieldset>
        <fieldset class="pick"><legend><i>2</i>${T('岩漿有多黏', 'How sticky is the magma')}</legend><div class="row">${VISC.map((v, i) => `<button type="button" data-visc="${i}" aria-pressed="${recipe.visc === i}" ${busy ? 'disabled' : ''}><span class="ico">${v.ico}</span>${L(v.name)}</button>`).join('')}</div>
          <p class="pick-note">${L(VISC[recipe.visc].note)}</p></fieldset>
        <button class="cta" id="go" type="button" ${busy ? 'disabled' : ''}>${busy ? T('岩漿上升中…', 'Magma rising…') : run.shown ? T('🌋 再噴一次', '🌋 Erupt again') : T('🌋 噴發！', '🌋 Erupt!')}</button>
        ${info ? `<div class="result" id="result"><div class="head">${typeIcon(o.type)}<h3>${resultName(o)}${freshType === o.type ? `<span class="new">${T('新發現！', 'New!')}</span>` : ''}<small>${L(info.sci)}</small></h3></div>
          <p class="tall">${tallText(o)}</p><p>${L(info.why)}</p><p class="real">📍 ${o.type === 'explosive' ? L(info.real[o.size]) : L(info.real)}</p></div>` : ''}
        <div class="dex"><h3>${T('噴發圖鑑', 'Eruption album')}<span>${found.length} / ${M.TYPES.length}</span></h3>
          <div class="row">${M.TYPES.map((t) => `<button type="button" data-dex="${t}" class="${found.includes(t) ? 'got' : 'locked'}${freshType === t ? ' fresh' : ''}" aria-label="${found.includes(t) ? L(TYPE[t].name) : T('還沒找到的噴發', 'Eruption not found yet')}">${typeIcon(t)}<span>${found.includes(t) ? L(TYPE[t].name) : '？'}</span></button>`).join('')}</div>
          <p class="dex-hint" id="dex-hint" aria-live="polite">${dexNote}</p></div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${found.some((t) => t === 'flow' || t === 'dome') ? 'done' : ''}">${T('做出一次安靜的噴發（熔岩河或熔岩圓頂）', 'Make a quiet eruption (lava river or lava dome)')}</li>
          <li class="${found.includes('explosive') ? 'done' : ''}">${T('做出一次會爆炸的噴發', 'Make an explosive eruption')}</li>
          <li class="${found.length >= M.TYPES.length ? 'done' : ''}">${T('5 種噴發全部找到', 'Find all 5 eruptions')}<em>${found.length} / ${M.TYPES.length}</em></li>
        </ul>
        ${found.length >= M.TYPES.length ? `<div class="badge"><span class="big">🏅</span><b>${T('火山泡泡專家', 'Volcano bubble expert')}</b><span>${T('5 種噴發都找到了！', 'All 5 eruptions found!')}</span></div>` : ''}`;
      panel.querySelectorAll('[data-gas]').forEach((b) => { b.onclick = () => pickRecipe('gas', Number(b.dataset.gas)); });
      panel.querySelectorAll('[data-visc]').forEach((b) => { b.onclick = () => pickRecipe('visc', Number(b.dataset.visc)); });
      panel.querySelectorAll('[data-dex]').forEach((b) => { b.onclick = () => { const t = b.dataset.dex; dexNote = found.includes(t) ? `${L(TYPE[t].name)}：${recipeText(t)}` : L(TYPE[t].hint); $('#dex-hint').textContent = dexNote; }; });
      $('#go').onclick = () => { ac(); startRun(); };
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    const banner = $('#banner'), o = tab === 'erupt' && run.shown ? run.out : null;
    banner.hidden = !o;
    if (o) banner.innerHTML = `${typeIcon(o.type)}<b>${resultName(o)}</b>${freshType === o.type ? `<i>${T('新發現！', 'New!')}</i>` : ''}`;
    describe();
  }
  function eruptTalk() {
    if (run.phase === 'rising') return T('岩漿往上衝了！注意看<b>泡泡在哪裡冒出來</b>，又怎麼越變越大。', 'The magma is rising! Watch <b>where the bubbles appear</b> and how they keep growing.');
    if (run.phase === 'erupting' && !run.shown) return T('來了來了……', 'Here it comes…');
    if (found.length >= M.TYPES.length) return T('太厲害了！<b>5 種噴發</b>都被你找到了，你已經是火山泡泡專家！', 'Amazing! You found all <b>5 eruptions</b>. You are a volcano bubble expert!');
    if (run.runs) return T(`換一種配方再試試，還有 <b>${M.TYPES.length - found.length} 種</b>噴發沒找到！`, `Try another recipe. There are still <b>${M.TYPES.length - found.length}</b> eruptions to find!`);
    return T('調一鍋你的岩漿：選氣體、選黏度，再按<b>噴發</b>！一共有 <b>5 種</b>噴發等你找出來。', 'Mix your own magma: pick the gas, pick the stickiness, then press <b>Erupt</b>! There are <b>5 kinds</b> of eruption to find.');
  }
  function recipeText(type) {
    return M.recipesFor(type).map((r) => `${L(GAS[r.gas].name)} ＋ ${L(VISC[r.visc ?? r.viscosity].name)}`).join(T('、', ', '));
  }
  function resultName(o) { return o.type === 'explosive' && !o.size ? T('火山灰大爆炸', 'Ash blast') : L(TYPE[o.type].name); }
  function pickRecipe(key, value) {
    if (recipe[key] === value && run.phase === 'idle') return;
    recipe[key] = value; pop(key === 'gas' ? 500 + value * 120 : 420 - value * 90, 0.08);
    resetRun(); renderPanel();
  }
  let escKey = '';
  function updateEscape() {
    if (tab !== 'escape' || !$('#talk')) return;
    const s = esc.s, talk = escTalk();
    if ($('#m-trap')) {
      const k = s.trapped / s.line;
      $('#m-trap').innerHTML = `${s.trapped} <small>/ ${T('紅線', 'red line')} ${Math.floor(s.line)}</small>`;
      $('#m-bar').style.width = `${clamp(k, 0.02, 1) * 100}%`;
      $('#m-bar').style.background = k < 0.55 ? '#5be28a' : k < 0.8 ? '#ffc34d' : '#ff6b5a';
      $('#m-dist').textContent = s.df >= 1 ? T(`${s.df.toFixed(1)} 公里`, `${s.df.toFixed(1)} km`) : T(`${Math.round(s.df * 10) * 100} 公尺`, `${Math.round(s.df * 10) * 100} m`);
    }
    const key = `${talk}|${esc.stage}`;
    if (key === escKey) return; escKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    describe();
  }
  function describe() {
    if (!canvas) return;
    const s = esc.s;
    canvas.setAttribute('aria-label', tab === 'escape'
      ? T(`火山剖面圖：${L(LEVEL_TEXT[lvNow().id].name)}。岩漿離火山口 ${s.df.toFixed(1)} 公里，困住的氣體 ${s.trapped} 份，紅線 ${Math.floor(s.line)}。`, `Volcano cross-section: ${L(LEVEL_TEXT[lvNow().id].name)}. Magma ${s.df.toFixed(1)} km below the vent, ${s.trapped} gas trapped, red line ${Math.floor(s.line)}.`)
      : T(`火山剖面圖：氣體${L(GAS[recipe.gas].name)}、岩漿${L(VISC[recipe.visc].name)}。${run.shown ? `噴發結果：${L(TYPE[run.out.type].name)}。` : ''}`, `Volcano cross-section: gas ${L(GAS[recipe.gas].name)}, magma ${L(VISC[recipe.visc].name)}. ${run.shown ? `Result: ${L(TYPE[run.out.type].name)}.` : ''}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (esc.stage === 'play') resetEscape();
    tab = next; clearFx(); resetRun(); stopRoar(); $('#float').replaceChildren();
    if (tab === 'escape' && esc.stage !== 'ready') resetEscape();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'escape' ? 'none' : 'pan-y pinch-zoom';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('火山三兄弟', 'The volcano brothers')}</p>
          <h1>${T('火山為什麼會<em>爆炸</em>？', 'Why do volcanoes <em>explode</em>?')}</h1>
          <p class="sub">${T('秘密藏在岩漿的小泡泡裡。快幫泡泡逃出火山！', 'The secret hides in the tiny bubbles inside magma. Help the bubbles escape!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="escape" aria-selected="${tab === 'escape'}"><span class="n">1</span><span class="t">🫧 ${T('泡泡快逃！', 'Bubbles, escape!')}<small>${T('別讓壓力表爆表', 'Do not let the pressure blow')}</small></span></button>
          <button type="button" role="tab" data-tab="erupt" aria-selected="${tab === 'erupt'}"><span class="n">2</span><span class="t">🌋 ${T('噴發實驗', 'Eruption lab')}<small>${T('調岩漿、收集 5 種噴發', 'Mix magma, collect 5 eruptions')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('火山', 'Volcano')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div id="banner" aria-hidden="true" hidden></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('火山爆炸的三個祕密', 'Three secrets of exploding volcanoes')}</h2>
          <div class="steps">
            <article><div class="ico">🥤</div><h3>${T('岩漿像一瓶汽水', 'Magma is like a bottle of soda')}</h3><p>${T('在很深的地方，上面的石頭壓得很緊，氣體只好乖乖溶在岩漿裡。岩漿往上爬、壓力變小，氣體就冒成泡泡；越靠近地面，泡泡撐得越大，到火山口可以變大將近一千倍。', 'Deep down, the rock above presses so hard that the gas stays dissolved in the magma. As magma climbs and the pressure drops, the gas forms bubbles. The closer to the surface, the bigger they swell: almost a thousand times bigger by the vent.')}</p></article>
            <article><div class="ico">🫧</div><h3>${T('大泡泡跑得快', 'Big bubbles are fast')}</h3><p>${T('泡泡越大、岩漿越稀，泡泡往上浮得越快。小泡泡碰在一起會合成大泡泡；在稀稀的岩漿裡，泡泡自己就溜走了，在黏黏的岩漿裡卻被困住。', 'The bigger the bubble and the runnier the magma, the faster it rises. Small bubbles that touch merge into big ones. In runny magma bubbles slip away by themselves; in sticky magma they get stuck.')}</p></article>
            <article><div class="ico">💥</div><h3>${T('逃不掉，就爆炸', 'No way out means a blast')}</h3><p>${T('氣體跑掉了，岩漿就安靜地流出來或慢慢堆高；氣體被困住，最後把岩漿炸成碎片，變成火山灰。稀的熔岩堆出又寬又平的盾狀火山，黏的熔岩和火山灰一層層堆出又高又陡的層狀火山。', 'If the gas gets out, the magma flows quietly or piles up slowly. If the gas is trapped, it finally blows the magma into bits of ash. Runny lava builds broad, flat shield volcanoes; sticky lava and ash, layer on layer, build tall, steep stratovolcanoes.')}</p></article>
          </div>
          <p class="more">${T('火山肚子裡有一個<b>岩漿庫</b>（秘密基地），岩漿沿著<b>主要通道</b>（火山的高速公路）往上衝到火山口。科學家看不到地底，就靠小地震、火山氣體和山有沒有鼓起來，猜猜看岩漿爬到哪裡了。', 'Inside a volcano there is a <b>magma chamber</b> (its secret base). Magma rushes up the <b>main conduit</b> (the volcano’s highway) to the vent. Scientists cannot see underground, so they watch small earthquakes, volcanic gas and whether the mountain is swelling to work out how high the magma has climbed.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》的火山故事：火山三兄弟、像汽水一樣爆炸和像熱巧克力一樣安靜的噴發，還有火山肚子裡的秘密基地和高速公路。', 'This experiment game goes with the volcano stories of Science Good Listen: the three volcano brothers, eruptions that fizz like soda or flow like hot chocolate, and the secret base and highway inside a volcano.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的火山島聽故事', 'Listen on Volcano Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); escKey = '';
    canvas.style.touchAction = tab === 'escape' ? 'none' : 'pan-y pinch-zoom';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    bindPointer();
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  // 手指／滑鼠：按住岩漿吸泡泡，拖著走
  function bindPointer() {
    const at = (ev) => { const r = canvas.getBoundingClientRect(); return { px: ev.clientX - r.left, py: ev.clientY - r.top }; };
    canvas.onpointerdown = (ev) => {
      if (tab !== 'escape') return;
      ac();
      if (esc.stage === 'ready') { startEscape(); return; }
      if (esc.stage !== 'play' || esc.demo) return;
      try { canvas.setPointerCapture(ev.pointerId); } catch { /* 沒關係 */ }
      Object.assign(esc.ptr, { on: true }, at(ev)); Object.assign(esc.ptr, toModel(esc.ptr.px, esc.ptr.py)); esc.touched = true; esc.cur.seen = false;
      tone('sine', 300, 420, 0.1, 0.05); ev.preventDefault();
    };
    canvas.onpointermove = (ev) => { if (esc.ptr.on) Object.assign(esc.ptr, at(ev)); };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { esc.ptr.on = false; };
    canvas.oncontextmenu = (e) => { if (tab === 'escape') e.preventDefault(); };
  }
  // 鍵盤：方向鍵移動圓圈、按住空白鍵吸泡泡、Enter 開始
  const keys = { left: false, right: false, up: false, down: false };
  const KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  window.addEventListener('keydown', (e) => {
    if (tab !== 'escape' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onCanvas = t === canvas || t === document.body;
    if (esc.stage === 'play' && !esc.demo && onCanvas) {
      if (KEYMAP[e.key]) { keys[KEYMAP[e.key]] = true; esc.cur.seen = true; e.preventDefault(); }
      else if (e.key === ' ') { if (!esc.cur.on) { esc.cur.on = true; esc.cur.seen = true; esc.touched = true; } e.preventDefault(); }
    } else if (esc.stage === 'ready' && t === canvas && (e.key === ' ' || e.key === 'Enter')) { startEscape(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (KEYMAP[e.key]) keys[KEYMAP[e.key]] = false;
    if (e.key === ' ') esc.cur.on = false;
  });
  window.addEventListener('blur', () => { Object.keys(keys).forEach((k) => { keys[k] = false; }); esc.cur.on = false; esc.ptr.on = false; });

  let speed = 1;   // 測試用：快轉
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) { step(dt * speed); if (tab === 'escape') drawEscape(); else drawErupt(); screen(); }
    requestAnimationFrame(frame);
  }
  esc.lv = unlockedLevel(); if (cleared().length === M.LEVELS.length) esc.lv = 0;
  resetEscape();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__gasrise = {
      esc, recipe, run, M, hints, startEscape, retry, demo, giveUp, selectLevel, setTab, startRun, pickRecipe, demoSeed,
      /** 用隊長的方法自動玩一關（測試用）；fail=true 就什麼都不做，讓它爆炸 */
      play(i, fail = false) { if (i !== undefined) esc.lv = i; startEscape(); esc.seed = demoSeed(esc.lv); esc.s = M.start(esc.lv, esc.seed); esc.auto = !fail; },
      get found() { return found; }, get records() { return records; }, get best() { return best; }, get cam() { return cam; }, set speed(v) { speed = v; },
    };
  }
})();
