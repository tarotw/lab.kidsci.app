'use strict';
// 尼安德塔家族的冬天——顧營火、敲骨頭取骨髓、採植物、趁退潮撿貝類、剝楊樹皮治牙痛，還要照顧受傷的夥伴南迪（冰河營地），
// 再到 DNA 幽靈偵探：在 DNA 帶裡找出尼安德塔人和丹尼索瓦人的片段（DNA 幽靈偵探）。規則和數字來自 neanderkin-model.js。
(() => {
  const C = window.CONFIG, M = window.NeanderkinModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'camp';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const S37 = 'https://play.kidsci.app/ep/s37/';

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    marrow: { ico: '🦴', name: ['第 1 天：骨頭裡的寶藏', 'Day 1: Treasure inside bones'], short: ['骨髓', 'Marrow'] },
    plants: { ico: '🌿', name: ['第 2 天：不能只吃肉', 'Day 2: Not just meat'], short: ['植物', 'Plants'] },
    sea: { ico: '🦪', name: ['第 3 天：海邊大餐', 'Day 3: Seaside feast'], short: ['海鮮', 'Seafood'] },
    medicine: { ico: '🌳', name: ['第 4 天：史前藥局', 'Day 4: The Stone Age pharmacy'], short: ['藥局', 'Pharmacy'] },
    shanidar: { ico: '🏔️', name: ['大挑戰：沙尼達爾的南迪', 'Big challenge: Nandy of Shanidar'], short: ['沙尼達爾', 'Shanidar'] },
  };
  const BAR = {
    meat: { ico: '🍖', name: ['肉和骨髓', 'Meat & marrow'] },
    plant: { ico: '🌿', name: ['植物', 'Plants'] },
    sea: { ico: '🦪', name: ['海鮮', 'Seafood'] },
  };
  const READY = {
    marrow: ['冬天來了！獵人送來骨頭，骨頭裡有<b>骨髓</b>，是又香又有力氣的脂肪。<b>力道條跑到綠色時敲！</b>太輕敲不開，太大力會碎成渣。別忘了 <b>🪵 加柴</b>，火熄了大家會冷壞。', 'Winter is here! The hunters bring bones, and inside is <b>marrow</b>: rich, energy-packed fat. <b>Strike when the power bar is in the green!</b> Too soft and it will not crack, too hard and it shatters. And keep adding <b>🪵 wood</b>: if the fire goes out, everyone freezes.'],
    plants: ['這是<b>南迪</b>。他以前受了重傷，一隻眼睛看不見、一隻手不能用，不能去打獵。冬天的菜單<b>不能只吃肉</b>：點草地上冒出來的<b>植物</b>。南迪冷了餓了，就<b>點他分一點食物</b>，看看他會怎麼幫大家！', 'This is <b>Nandy</b>. He was badly hurt long ago: one eye cannot see and one arm does not work, so he cannot hunt. A winter menu is <b>not just meat</b>: tap the <b>plants</b> that pop up on the meadow. When Nandy is cold and hungry, <b>tap him to share some food</b>, and see how he helps everyone!'],
    sea: ['今天在海邊！只有<b>退潮</b>的時候才撿得到貝類和螃蟹，可是什麼時候退潮呢？<b>南迪記得！</b>照顧好他，他會喊「退潮了！」。', 'Today we are by the sea! You can only collect shellfish and crabs at <b>low tide</b>. But when is low tide? <b>Nandy remembers!</b> Look after him and he will call out “Low tide!”'],
    medicine: ['小石頭<b>牙痛</b>了！南迪認得<b>楊樹</b>，知道樹皮可能有止痛的成分。照顧好南迪，點 <b>🌳 楊樹</b>剝兩下樹皮，再點 <b>😣 小石頭</b>。小心紅色白點的<b>毒菇</b>！', 'Pebble has a <b>toothache</b>! Nandy knows the <b>poplar tree</b>, whose bark may contain a pain-relieving substance. Keep Nandy well, tap the <b>🌳 poplar</b> twice to peel some bark, then tap <b>😣 Pebble</b>. Watch out for the red, white-spotted <b>poison mushrooms</b>!'],
    shanidar: ['大挑戰：伊拉克的<b>沙尼達爾洞穴</b>，大約 4 萬多年前。最長的一天：骨頭、植物、牙痛，還有<b>暴風雪</b>！暴風雪來的時候，<b>按住南迪</b>把他扶進山洞。', 'The big challenge: <b>Shanidar Cave</b> in Iraq, more than 40,000 years ago. The longest day: bones, plants, a toothache and a <b>blizzard</b>! When the blizzard comes, <b>hold Nandy</b> to help him into the cave.'],
  };
  const FAIL = {
    cold: ['<b>火熄了！</b>大家冷得一直發抖，只好擠在一起等天亮。', '<b>The fire went out!</b> Everyone shivered and huddled together until morning.'],
    hungry: ['<b>天黑了，食物還不夠！</b>', '<b>Night fell and there was not enough food!</b>'],
    pain: ['<b>小石頭痛得哭了一整晚！</b>大家都沒睡好。', '<b>Pebble cried with toothache all night!</b> Nobody got any sleep.'],
  };
  const FIX = {
    cold: ['改進：火條變紅就按 <b>🪵 加柴</b>。照顧好南迪，他會幫忙<b>顧火</b>，火燒得慢一半！', 'Fix: when the fire bar turns red, press <b>🪵 Wood</b>. Look after Nandy and he <b>tends the fire</b>, so it burns half as fast!'],
    cold1: ['改進：火條變紅就按 <b>🪵 加柴</b>（或點柴堆、營火），一邊敲骨頭一邊看著火！', 'Fix: when the fire bar turns red, press <b>🪵 Wood</b> (or tap the woodpile or fire), and keep an eye on the fire while you crack bones!'],
    meat: ['🍖 肉和骨髓不夠：等力道條到<b>綠色</b>再敲，敲對兩下骨頭就裂開。', '🍖 Not enough meat and marrow: wait for the power bar to reach the <b>green</b>, and two good strikes crack the bone.'],
    plant: ['🌿 植物不夠：只吃肉不行！草地冒出植物就快點。', '🌿 Not enough plants: meat alone is not enough! Tap plants as soon as they pop up.'],
    sea: ['🦪 海鮮不夠：退潮的時候才撿得到，<b>南迪記得什麼時候退潮</b>。', '🦪 Not enough seafood: you can only collect it at low tide, and <b>Nandy remembers when the tide goes out</b>.'],
    pain: ['改進：只有<b>南迪認得楊樹</b>。先分食物給他，再點 🌳 剝兩下樹皮、點 😣 小石頭。', 'Fix: only <b>Nandy knows the poplar tree</b>. Share food with him first, then tap 🌳 twice to peel bark and tap 😣 Pebble.'],
    care: ['💡 <b>南迪沒人照顧</b>，就沒力氣顧火、做工具、記得哪裡有食物。分他一點食物，<b>整個家族都會更強</b>！', '💡 <b>Nobody looked after Nandy</b>, so he had no strength to tend the fire, make tools or remember where the food is. Share a little food with him and <b>the whole family gets stronger</b>!'],
  };
  const CLEAR = {
    marrow: ['<b>撐過第一天！</b>骨頭裡的骨髓和油脂是冬天最重要的能量。尼安德塔人會把骨頭敲開吃骨髓，還會把碎骨頭加水加熱，熬出油脂。', '<b>You survived day one!</b> Marrow and fat from bones were the most important winter energy. Neanderthals cracked bones for marrow, and even heated bone fragments in water to render the grease.'],
    plants: ['<b>菜單均衡！</b>科學家刮下尼安德塔人牙齒上的<b>牙結石</b>，在裡面找到煮過的植物澱粉。他們不是只吃肉！', '<b>A balanced menu!</b> Scientists scraped <b>tartar</b> off Neanderthal teeth and found cooked plant starch in it. They did not eat only meat!'],
    sea: ['<b>海鮮大餐！</b>在葡萄牙的海邊洞穴，尼安德塔人吃貽貝、螃蟹和魚。南迪記得潮汐，大家才撿得到。', '<b>A seafood feast!</b> In a seaside cave in Portugal, Neanderthals ate mussels, crabs and fish. Nandy remembered the tides, so everyone could gather them.'],
    medicine: ['<b>小石頭不痛了！</b>西班牙一位牙齒長膿包的尼安德塔人，牙結石裡有<b>楊樹</b>和<b>青黴菌</b>的 DNA。他是不是拿來當藥？科學家還在討論。', '<b>Pebble feels better!</b> A Neanderthal in Spain with a tooth abscess had <b>poplar</b> and <b>Penicillium mould</b> DNA in his tartar. Was he using them as medicine? Scientists are still debating it.'],
    shanidar: ['<b>你們一起撐過冬天了！</b>真的「南迪」叫做<b>沙尼達爾 1 號</b>：頭、手、腳都受過重傷，傷口全都癒合了，他還活了很多年。科學家認為，一定有夥伴一直照顧他。', '<b>You made it through winter together!</b> The real “Nandy” is called <b>Shanidar 1</b>. His head, arm and leg had been badly hurt, yet every wound had healed and he lived on for many years. Scientists think his companions must have looked after him.'],
  };
  const REC = {
    fat: { ico: '🦴', name: ['骨頭油脂工廠', 'The bone-fat factory'], text: ['德國 Neumark-Nord，大約 12.5 萬年前：尼安德塔人在湖邊處理了至少 172 隻大型動物（鹿、馬、原牛）的骨頭，敲成上萬片碎骨，再加水加熱熬出油脂。', 'Neumark-Nord, Germany, about 125,000 years ago: by a lake, Neanderthals processed the bones of at least 172 large animals (deer, horses, aurochs), smashed them into tens of thousands of pieces and heated them in water to render the fat.'], how: ['過第 1 關', 'Clear level 1'], date: ['約 12.5 萬年前', 'c. 125,000 yrs ago'] },
    calculus: { ico: '🦷', name: ['牙結石菜單', 'The tartar menu'], text: ['伊拉克沙尼達爾 3 號和比利時 Spy 洞穴的尼安德塔人：牙結石裡有<b>煮過</b>的澱粉粒，像大麥類的草籽、豆子和棗椰。Spy 的尼安德塔人也吃毛犀牛、野綿羊和野生菇類。', 'Neanderthals from Shanidar 3 (Iraq) and Spy Cave (Belgium): their tartar held <b>cooked</b> starch grains from barley-like grass seeds, legumes and date palms. The Spy Neanderthals also ate woolly rhinoceros, wild sheep and wild mushrooms.'], how: ['過第 2 關', 'Clear level 2'], date: ['約 4.6 萬年前', 'c. 46,000 yrs ago'] },
    seafood: { ico: '🦪', name: ['海邊的漁獵人', 'Seaside fisher-hunters'], text: ['葡萄牙 Figueira Brava 洞穴，大約 10.6 萬到 8.6 萬年前：尼安德塔人吃貽貝、帽貝、螃蟹、魚，甚至還有海豹和海豚，海鮮可能占了一半的食物。', 'Figueira Brava Cave, Portugal, about 106,000–86,000 years ago: Neanderthals ate mussels, limpets, crabs and fish, and even seals and dolphins. Seafood may have made up half of what they ate.'], how: ['過第 3 關', 'Clear level 3'], date: ['約 10 萬年前', 'c. 100,000 yrs ago'] },
    pharmacy: { ico: '🌳', name: ['史前藥局？', 'A Stone Age pharmacy?'], text: ['西班牙 El Sidrón 洞穴：一位牙齒長膿包、肚子也不舒服的尼安德塔人，牙結石裡有<b>楊樹</b>（含水楊酸，阿斯匹靈的成分）和<b>青黴菌</b>的 DNA。是不是故意拿來當藥？還沒有定論。', 'El Sidrón Cave, Spain: a Neanderthal with a tooth abscess and an upset stomach had DNA from <b>poplar</b> (which contains salicylic acid, the active ingredient in aspirin) and <b>Penicillium mould</b> in his tartar. Was it on purpose, as medicine? Nobody knows for sure.'], how: ['過第 4 關', 'Clear level 4'], date: ['約 4.9 萬年前', 'c. 49,000 yrs ago'] },
    shanidar: { ico: '🤝', name: ['沙尼達爾 1 號', 'Shanidar 1'], text: ['伊拉克沙尼達爾洞穴，1957 年挖到。他的頭受過重擊，<b>左眼可能看不見</b>；右手臂萎縮、手肘以下不見了；腳受傷走路會跛，耳朵也可能幾乎聽不見。傷都癒合了，他活到大約 35 到 50 歲。科學家認為他是靠夥伴照顧，才能活這麼多年。', 'Found in Shanidar Cave, Iraq, in 1957. A heavy blow to his head probably <b>left his left eye blind</b>; his right arm was withered and missing below the elbow; an injured leg made him limp, and he may have been nearly deaf. All the wounds had healed, and he lived to about 35–50. Scientists think his companions’ care is what kept him alive for so many years.'], how: ['過第 5 關', 'Clear level 5'], date: ['約 4–5 萬年前', 'c. 40–50,000 yrs ago'] },
    kalambo: { ico: '🪵', name: ['最古老的木頭結構', 'The oldest wooden structure'], text: ['尚比亞卡蘭博瀑布，至少 47.6 萬年前：兩根木頭用切出來的凹口交叉卡在一起，可能是平台或走道的一部分，是目前知道最古老的木頭結構。<b>不知道是哪一種人蓋的</b>，不是尼安德塔人（他們住在歐洲和西亞）。', 'Kalambo Falls, Zambia, at least 476,000 years ago: two logs joined crosswise by a cut notch, perhaps part of a platform or walkway. It is the oldest known wooden structure. <b>Nobody knows which kind of human built it</b>, but it was not Neanderthals, who lived in Europe and western Asia.'], how: ['失敗一次就拿到', 'Fail once to get it'], date: ['約 47.6 萬年前', '476,000+ yrs ago'] },
  };
  // DNA 幽靈偵探
  const CASE_TEXT = {
    eu: { ico: '🧒', name: ['小雅', 'Ava'], from: ['祖先來自歐洲', 'Family from Europe'] },
    asia: { ico: '👦', name: ['阿明', 'Ming'], from: ['祖先來自東亞', 'Family from East Asia'] },
    tibet: { ico: '🏔️', name: ['卓瑪', 'Drolma'], from: ['住在西藏高原', 'Lives on the Tibetan Plateau'] },
  };
  const MEET_TEXT = {
    sn: { ico: '👻', name: ['智人 × 尼安德塔人', 'Homo sapiens × Neanderthals'], text: ['大約 5 萬年前，走出非洲的智人遇到尼安德塔人，生了寶寶。所以現在<b>非洲以外</b>的人，DNA 裡平均大約有 <b>1–2%</b> 來自尼安德塔人（非洲的人也有一點點，比較少）。', 'About 50,000 years ago, Homo sapiens who had left Africa met Neanderthals and had babies together. That is why people <b>outside Africa</b> today carry on average about <b>1–2%</b> Neanderthal DNA (people in Africa have a little too, but less).'] },
    sd: { ico: '🏔️', name: ['智人 × 丹尼索瓦人', 'Homo sapiens × Denisovans'], text: ['智人在亞洲也遇到了丹尼索瓦人。西藏人的 <b>EPAS1</b> 基因版本就是從他們那裡來的，幫助他們在高山上生活；巴布亞紐幾內亞等大洋洲的人，丹尼索瓦 DNA 比較多。', 'Homo sapiens also met Denisovans in Asia. Tibetans’ version of the <b>EPAS1</b> gene came from them and helps them live high in the mountains, and people in Papua New Guinea and elsewhere in Oceania carry more Denisovan DNA.'] },
    nd: { ico: '👧', name: ['尼安德塔人 × 丹尼索瓦人', 'Neanderthals × Denisovans'], text: ['西伯利亞丹尼索瓦洞穴，大約 9 萬年前的女孩「丹妮」（Denisova 11）：<b>媽媽是尼安德塔人、爸爸是丹尼索瓦人</b>。', 'Denisova Cave, Siberia, about 90,000 years ago: a girl nicknamed “Denny” (Denisova 11) had a <b>Neanderthal mother and a Denisovan father</b>.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-neanderkin-records', []).filter((k) => REC[k]);
  let best = load('kidsci-neanderkin-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let dnaDone = load('kidsci-neanderkin-dna', {}); if (typeof dnaDone !== 'object' || !dnaDone || Array.isArray(dnaDone)) dnaDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, busy: 0, autoHold: false, hold: { btn: false, cv: false, key: false }, tries: 1, fresh: null, showRec: null, stars: 0, newBest: false, endT: 0, seen: {}, anim: { swing: 0, crack: 0, fireKick: 0, feed: 0, sad: 0, cure: 0, peel: 0 }, flash: 0, lastTip: '' };
  const dn = { stage: 'case', c: 0, g: M.caseStart(0, 1), sub: 'ready', flash: null, ghost: [], denny: null, meets: [], showMeet: null, climbT: 0, seed: 1, fresh: false };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-neanderkin-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, roar: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  function clack(power = 1) { burst('bandpass', 2600, 1200, 0.07, 0.5 * power, 0, 3); tone('triangle', 520, 180, 0.09, 0.25 * power); }
  function crunch() { burst('highpass', 2200, 700, 0.22, 0.55, 0, 0.6); burst('bandpass', 900, 300, 0.3, 0.4, 0.04, 2); tone('sine', 140, 50, 0.3, 0.4); buzz([40, 30, 60]); }
  function thud() { tone('sine', 160, 70, 0.18, 0.4); burst('lowpass', 500, 120, 0.15, 0.3); }
  function crackle() { for (let i = 0; i < 5; i++) burst('highpass', 3000 + rnd(2000), 1500, 0.04, 0.16, i * 0.05 + rnd(0.03), 1); burst('lowpass', 700, 200, 0.5, 0.25); }
  function sadTone() { tone('triangle', 520, 380, 0.35, 0.1); tone('triangle', 400, 300, 0.45, 0.1, 0.28); }
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.28, 0.13, i * 0.12)); setTimeout(() => ding(), 560); }
  /** 暴風雪的風聲：level 0 就慢慢關掉。 */
  function setWind(level) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), depth = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.value = 600; g.gain.value = 0.0001;
      lfo.frequency.value = 0.35; depth.gain.value = 300; lfo.connect(depth).connect(f.frequency);
      src.connect(f).connect(g).connect(audio.out); src.start(); lfo.start();
      audio.roar = { src, f, g };
    }
    audio.roar.g.gain.cancelScheduledValues(t); audio.roar.g.gain.setTargetAtTime(Math.max(0.0001, level), t, 0.3);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setWind(0); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, U = 40;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    U = Math.min(cw / 9.2, ch / 6.8);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function text(str, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 800, outline = 'rgba(10,16,30,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(2.5, size / 5); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function emoji(str, x, y, size, alpha = 1) {
    ctx.globalAlpha = alpha; ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(str, x, y); ctx.globalAlpha = 1;
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  /** 飄出來的字：一樣的字合併，不一樣的往下錯開。 */
  function floatText(str, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.top = `${clamp(y, 50, ch - 40) + (live.length % 3) * 30}px`;
    box.append(el);
    const w = el.offsetWidth || 160;   // 寬的字不要被畫面邊邊切掉
    el.style.left = `${w + 12 >= cw ? cw / 2 : clamp(x, w / 2 + 6, cw - w / 2 - 6)}px`;
    el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 220 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark' || p.kind === 'shard') p.vy += 500 * dt;
      else if (p.kind === 'smoke') { p.r += dt * 8; p.vx *= 1 - dt; }
      else if (p.kind === 'heart') p.vy -= 10 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#ffe27a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'shard') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = '#efe6cf'; ctx.beginPath(); ctx.moveTo(-p.r, -p.r * 0.4); ctx.lineTo(p.r, 0); ctx.lineTo(-p.r * 0.5, p.r * 0.5); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'smoke') { ctx.globalAlpha = 0.25 * a; ctx.fillStyle = '#c9ccd6'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'emoji') { emoji(p.col, p.x, p.y, p.r, Math.min(1, a * 2)); }
      else if (p.kind === 'heart') { emoji('❤️', p.x, p.y, p.r, Math.min(1, a * 2)); }
      ctx.globalAlpha = 1;
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 420) * k; puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6) * k, rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, n = 12, col) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(60, 240); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.2), rnd(0.3, 0.7), col); } }
  // 雪花（一直下，暴風雪時更多更斜）
  const SNOW = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.8, 2.4), v: rnd(0.04, 0.1), w: rnd(6.28) }));

  // ---------- 玩法一：冰河營地 ----------
  const DT = 1 / 60;
  const lvNow = () => M.level(cg.lv);
  // 位置（畫布寬高的比例）
  const POS = {
    fire: [0.16, 0.76], wood: [0.055, 0.9], nandy: [0.31, 0.75], nandyIn: [0.24, 0.6], kid: [0.075, 0.7],
    anvil: [0.49, 0.86], hunter: [0.415, 0.78], meter: [0.585, 0.6, 0.94], tree: [0.905, 0.62],
  };
  const P = (k) => [POS[k][0] * cw, POS[k][1] * ch];
  function plantPos(slot) {
    const sea = !!lvNow().tide;
    const pts = sea ? [[0.66, 0.66], [0.77, 0.63], [0.87, 0.67], [0.71, 0.75], [0.82, 0.74], [0.95, 0.71]] : [[0.66, 0.7], [0.77, 0.66], [0.88, 0.71], [0.7, 0.84], [0.81, 0.8], [0.93, 0.87]];
    return [pts[slot][0] * cw, pts[slot][1] * ch];
  }
  const shellPos = (slot) => [(0.645 + slot * 0.078) * cw, 0.92 * ch];
  const nandyAt = () => (cg.s.shelter && lvNow().storm && (cg.s.storm > 0 || cg.s.stormDone) ? P('nandyIn') : P('nandy'));

  function resetCamp() {
    cg.s = M.start(cg.lv, (Date.now() & 0xffff) + 1); cg.stage = 'ready'; cg.busy = 0; cg.autoHold = false;
    cg.hold = { btn: false, cv: false, key: false }; cg.endT = 0; parts.length = 0; incoming.length = 0; cg.seen = {}; cg.flash = 0;
    setWind(0); $('#float')?.replaceChildren();
  }
  function selectLevel(i) { if (cg.stage === 'play') return; cg.lv = i; cg.showRec = null; resetCamp(); renderPanel(); pop(600, 0.08); }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startCamp(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetCamp();
    cg.demo = !!demo || cg.auto; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    crackle(); tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
    floatText(L(LEVEL_TEXT[lvNow().id].name), cw / 2, ch * 0.3, true);
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; cg.auto = false; resetCamp(); startCamp(); }
  function demo() { if (cg.stage === 'play') return; resetCamp(); startCamp(true); }
  function doAct(a) {
    if (cg.stage !== 'play') return;
    ac();
    const ev = M.act(cg.s, a, []);
    handle(ev);
  }
  const userAct = (a) => { if (cg.demo) return; doAct(a); };
  function finish() {
    const s = cg.s; setWind(0);
    cg.hold = { btn: false, cv: false, key: false };
    if (s.res === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s);
      const [fx, fy] = P('fire'); confetti(fx + cw * 0.2, fy - ch * 0.2, 1); confetti(cw * 0.75, ch * 0.3, 1); cg.flash = 1.4; fanfare(); buzz([50, 40, 80]);
      floatText(T('撐過這一天了！', 'You made it through the day!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-neanderkin-stars', best); }
        unlock(M.RECORDS.find((r) => r.lv === cg.lv).id);
      }
    } else {
      cg.stage = 'fail'; shake = 0.4;
      sadTone(); buzz([80, 50, 120]);
      floatText(s.why === 'cold' ? T('🥶 火熄了！', '🥶 The fire went out!') : s.why === 'pain' ? T('😭 牙好痛！', '😭 Toothache!') : T('🌙 食物不夠！', '🌙 Not enough food!'), cw / 2, ch * 0.32, true);
      if (!cg.demo) unlock('kalambo');
    }
    renderPanel();
  }
  /** 把模型回傳的事情變成聲音、粒子和飄字。 */
  function handle(ev) {
    const [ax, ay] = P('anvil'), [fx, fy] = P('fire'), [nx, ny] = nandyAt();
    for (const e of ev) {
      switch (e.e) {
        case 'wood': crackle(); cg.anim.fireKick = 1; for (let i = 0; i < 10; i++) puff(fx + rnd(-10, 10), fy - 10, rnd(-60, 60), rnd(-260, -80), 'spark', rnd(1.5, 3), rnd(0.4, 0.9), '#ffb347'); break;
        case 'crack': clack(1); cg.anim.swing = 1; cg.anim.crack = 0.5; sparks(ax, ay - U * 0.15, 8); floatText(T('喀！', 'Crack!'), ax, ay - U * 1.3); break;
        case 'marrow': crunch(); cg.flash = 1; cg.anim.swing = 1; cg.anim.crack = 1; shake = 0.15; sparks(ax, ay - U * 0.15, 16, '#fff1c4'); puff(ax, ay - U * 0.4, 0, -60, 'emoji', U * 0.6, 1, '🍖'); floatText(T(`+${M.MARROW} 骨髓！`, `+${M.MARROW} marrow!`), ax, ay - U * 1.5, true); break;
        case 'hard': thud(); burst('highpass', 3000, 900, 0.25, 0.5); cg.anim.swing = 1; shake = 0.2; buzz(70); for (let i = 0; i < 14; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 320); puff(ax, ay - U * 0.15, Math.cos(a) * v, Math.sin(a) * v, 'shard', rnd(3, 6), rnd(0.5, 0.9)); } floatText(T('太大力！碎成渣了', 'Too hard! It shattered'), ax, ay - U * 1.3); break;
        case 'weak': thud(); cg.anim.swing = 0.6; floatText(T('咚…太輕了', 'Thunk… too soft'), ax, ay - U * 1.3); break;
        case 'nobone': if (!cg.demo) floatText(T('等獵人送骨頭來', 'Wait for a bone'), ax, ay - U * 1.2); break;
        case 'bone': tone('triangle', 240, 160, 0.08, 0.08); incoming.push({ t: 0 }); break;
        case 'plant': { const [px, py] = plantPos(e.slot); pop(760 + rnd(200), 0.12); sparks(px, py, 6, '#bff0a6'); floatText(`+${M.PLANT} 🌿`, px, py - U * 0.7); break; }
        case 'decoy': { const [px, py] = plantPos(e.slot); tone('sawtooth', 220, 110, 0.3, 0.12); buzz(90); floatText(T('🤢 毒菇！不能吃', '🤢 Poison mushroom!'), px, py - U * 0.7); break; }
        case 'shell': { const [px, py] = shellPos(e.slot); pop(980, 0.12); sparks(px, py, 6, '#bfe8ff'); floatText(`+${M.SHELL} 🦪`, px, py - U * 0.7); break; }
        case 'splash': if (!cg.demo) { burst('lowpass', 1400, 300, 0.4, 0.25); floatText(T('🌊 現在是漲潮', '🌊 The tide is in'), cw * 0.8, ch * 0.82); } break;
        case 'feed': ding(); cg.anim.feed = 1; for (let i = 0; i < 4; i++) puff(nx + rnd(-14, 14), ny - U * 0.9, rnd(-20, 20), rnd(-70, -40), 'heart', U * 0.35, rnd(0.8, 1.2)); floatText(T('❤️ 分給南迪', '❤️ Shared with Nandy'), nx, ny - U * 1.6); break;
        case 'sad': sadTone(); cg.anim.sad = 1; floatText(T('😢 南迪又冷又餓，沒力氣幫忙了', '😢 Nandy is cold and hungry, too weak to help'), nx + cw * 0.15, ny - U * 1.8); break;
        case 'hint': break;
        case 'low': burst('lowpass', 900, 300, 0.6, 0.2); floatText(T('南迪：「退潮了！快去撿！」', 'Nandy: “Low tide! Quick, go!”'), cw * 0.72, ch * 0.5, true); break;
        case 'nolow': floatText(T('🤷 退潮了嗎？沒人記得…', '🤷 Is it low tide? Nobody remembers…'), cw * 0.75, ch * 0.55); break;
        case 'high': burst('lowpass', 1200, 200, 0.7, 0.25); break;
        case 'peel': { const [tx, ty] = P('tree'); clack(0.6); cg.anim.peel = 1; floatText(T(`剝樹皮 ${e.n}/${M.BARK_PEEL}`, `Peel ${e.n}/${M.BARK_PEEL}`), tx, ty - U * 1.6); break; }
        case 'barkready': { const [tx, ty] = P('tree'); ding(); floatText(T('拿到楊樹皮了！', 'Got poplar bark!'), tx, ty - U * 2.2, true); break; }
        case 'nobark': { const [tx, ty] = P('tree'); tone('sine', 300, 250, 0.2, 0.08); floatText(T('🤔 哪棵樹能止痛？南迪才知道', '🤔 Which tree helps? Only Nandy knows'), tx - cw * 0.1, ty - U * 1.6); break; }
        case 'needbark': { const [kx, ky] = P('kid'); floatText(T('先去 🌳 剝楊樹皮', 'Peel 🌳 poplar bark first'), kx, ky - U * 1.2); break; }
        case 'cured': { const [kx, ky] = P('kid'); fanfare(); cg.anim.cure = 1; sparks(kx, ky - U * 0.4, 14, '#bff0a6'); floatText(T('😌 小石頭不痛了！', '😌 Pebble feels better!'), kx, ky - U * 1.4, true); break; }
        case 'tooth': { const [kx, ky] = P('kid'); tone('square', 660, 640, 0.12, 0.05); tone('square', 660, 640, 0.12, 0.05, 0.18); floatText(T('😣 小石頭牙好痛！', '😣 Pebble has a toothache!'), kx + cw * 0.08, ky - U * 1.4, true); break; }
        case 'storm': setWind(0.5); shake = 0.3; buzz([100, 60, 100]); floatText(T('🌨️ 暴風雪！按住南迪扶他進山洞！', '🌨️ Blizzard! Hold Nandy to help him inside!'), cw / 2, ch * 0.38, true); break;
        case 'shelter': ding(); floatText(T('🤝 南迪進山洞了！', '🤝 Nandy is safe inside!'), nx, ny - U * 1.6, true); break;
        case 'calm': setWind(0); floatText(T('暴風雪停了', 'The blizzard is over'), cw / 2, ch * 0.35); break;
        case 'win': case 'fail': cg.endT = 0.01; break;
        default: break;
      }
    }
  }
  function stepCamp(dt) {
    const s = cg.s;
    for (const k in cg.anim) cg.anim[k] = Math.max(0, cg.anim[k] - dt * 2.2);
    if (cg.stage === 'play') {
      let acc = dt;
      while (acc > 1e-6) {
        const h = Math.min(DT, acc); acc -= h;
        let hold = cg.hold.btn || cg.hold.cv || cg.hold.key;
        if (cg.demo) {
          cg.busy -= h; hold = cg.autoHold;
          if (cg.busy <= 0 && !cg.autoHold) {
            const a = M.auto(s);
            if (a && a.type === 'hold') { cg.autoHold = true; hold = true; }
            else if (a) { doAct(a); cg.busy = 0.42; }
          }
          if (s.shelter) cg.autoHold = false;
        }
        const ev = M.step(s, h, hold);
        handle(ev);
        if (s.res) break;
      }
      if (s.res && cg.stage === 'play') finish();
      updateCamp();
    }
  }
  // ---------- 畫圖：營地 ----------
  function drawSky() {
    const s = cg.s, d = cg.stage === 'ready' ? 0.15 : clamp(M.dusk(s), 0, 1), storm = M.stormOn(s);
    const g = ctx.createLinearGradient(0, 0, 0, ch * 0.62);
    const top = d < 0.75 ? '#7fb6dc' : d < 0.92 ? '#b5728a' : '#2b2d55', mid = d < 0.75 ? '#cfe6f5' : d < 0.92 ? '#f0b07c' : '#5a4a7a';
    g.addColorStop(0, storm ? '#56606e' : top); g.addColorStop(1, storm ? '#9aa3ae' : mid);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 太陽：從左邊升起、往右邊落下
    if (!storm) {
      const sx = cw * (0.42 + 0.52 * d), sy = ch * (0.34 - Math.sin(Math.PI * clamp(d * 0.9 + 0.05, 0, 1)) * 0.18);
      ctx.fillStyle = d < 0.8 ? '#fff3c4' : '#ffb067'; ctx.beginPath(); ctx.arc(sx, sy, U * 0.42, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(sx, sy, U * 0.7, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    // 遠山
    ctx.fillStyle = storm ? '#7d8796' : '#9fb4c8';
    ctx.beginPath(); ctx.moveTo(0, ch * 0.6);
    const peaks = [[0.0, 0.42], [0.18, 0.5], [0.34, 0.36], [0.52, 0.48], [0.7, 0.33], [0.86, 0.45], [1, 0.38]];
    for (const [x, y] of peaks) ctx.lineTo(x * cw, y * ch);
    ctx.lineTo(cw, ch * 0.6); ctx.fill();
    ctx.fillStyle = '#eef4fb'; // 山頂的雪
    for (const [x, y] of peaks) { ctx.beginPath(); ctx.moveTo(x * cw - U * 0.3, y * ch + U * 0.25); ctx.lineTo(x * cw, y * ch); ctx.lineTo(x * cw + U * 0.3, y * ch + U * 0.25); ctx.fill(); }
    // 雪地
    const gg = ctx.createLinearGradient(0, ch * 0.58, 0, ch);
    gg.addColorStop(0, '#e9f1f7'); gg.addColorStop(1, '#c9d8e4');
    ctx.fillStyle = gg; ctx.fillRect(0, ch * 0.6, cw, ch * 0.4);
    if (d > 0.75) { ctx.fillStyle = `rgba(20,20,60,${clamp((d - 0.75) * 2.2, 0, 0.5)})`; ctx.fillRect(0, 0, cw, ch); }
  }
  /** 遠處的松樹（只是裝飾）。 */
  function drawPines() {
    const pts = lvNow().tooth ? [[0.62, 0.6], [0.74, 0.58]] : [[0.62, 0.6], [0.74, 0.58], [0.86, 0.6], [0.97, 0.57]];
    for (const [fx, fy] of pts) {
      const x = fx * cw, y = fy * ch, h = U * 1.3;
      ctx.fillStyle = '#5a4030'; ctx.fillRect(x - U * 0.05, y - U * 0.2, U * 0.1, U * 0.22);
      for (let i = 0; i < 3; i++) { const yy = y - U * 0.15 - i * h * 0.26, ww = U * (0.45 - i * 0.1); ctx.fillStyle = '#3f6b55'; ctx.beginPath(); ctx.moveTo(x - ww, yy); ctx.lineTo(x, yy - h * 0.4); ctx.lineTo(x + ww, yy); ctx.fill(); ctx.fillStyle = '#eef4fb'; ctx.beginPath(); ctx.moveTo(x - ww * 0.45, yy - h * 0.22); ctx.lineTo(x, yy - h * 0.4); ctx.lineTo(x + ww * 0.45, yy - h * 0.22); ctx.fill(); }
    }
  }
  /** 獵人送來的骨頭：從右邊飛到石砧旁邊。 */
  const incoming = [];
  function drawIncoming(dt) {
    const [ax, ay] = P('anvil');
    for (let i = incoming.length - 1; i >= 0; i--) {
      const b = incoming[i]; b.t += dt * 1.6;
      if (b.t >= 1) { incoming.splice(i, 1); continue; }
      const x = cw * 1.05 + (ax - cw * 1.05) * b.t, y = ay - U * 0.2 - Math.sin(b.t * Math.PI) * U * 1.6;
      ctx.save(); ctx.translate(x, y); ctx.rotate(b.t * 9); emoji('🦴', 0, 0, U * 0.45); ctx.restore();
    }
  }
  function drawBeach() {
    if (!lvNow().tide) return;
    const s = cg.s, y0 = ch * 0.84;
    ctx.fillStyle = '#e8d6a8'; ctx.fillRect(cw * 0.6, y0, cw * 0.4, ch - y0);
    // 水：漲潮蓋住沙灘，退潮往右下退
    const low = M.lowTide(s), ph = M.tidePhase(s);
    const cover = s.t < 8 ? 1 : low ? 0.12 : ph < 0.5 ? clamp(1 - (ph - 0.35) / 0.15, 0.12, 1) : clamp((ph - 0.85) / 0.1, 0.12, 1);
    const wx = cw * (1 - 0.4 * cover);
    ctx.fillStyle = '#4c8fc4';
    ctx.beginPath(); ctx.moveTo(cw, y0);
    for (let i = 0; i <= 12; i++) { const yy = y0 + (ch - y0) * i / 12; ctx.lineTo(wx + Math.sin(time * 3 + i) * U * 0.12, yy); }
    ctx.lineTo(cw, ch); ctx.fill();
    ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const yy = y0 + (ch - y0) * i / 12; ctx[i ? 'lineTo' : 'moveTo'](wx + Math.sin(time * 3 + i) * U * 0.12, yy); }
    ctx.stroke();
    for (const sh of s.shells) {
      const [x, y] = shellPos(sh.slot), b = Math.sin(time * 6 + sh.slot) * 2;
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(x, y, U * 0.34, 0, 7); ctx.fill();
      emoji(['🦪', '🦀', '🐚'][sh.kind], x, y + b, U * 0.5);
    }
    if (cg.stage === 'play' && low && s.shells.length && M.helping(s)) text(T('點貝類！', 'Tap shellfish!'), cw * 0.8, y0 - U * 0.05, { size: clamp(U * 0.3, 11, 16), color: '#fff3c4' });
  }
  function drawTree() {
    if (!lvNow().tooth) return;
    const [x, y] = P('tree'), s = cg.s, h = ch * 0.34, w = U * 0.22, sway = Math.sin(time * 1.3) * U * 0.05 + (M.stormOn(s) ? Math.sin(time * 9) * U * 0.1 : 0);
    ctx.fillStyle = '#d9d3c2'; rr(x - w / 2, y - h, w, h, w / 3); ctx.fill();
    ctx.strokeStyle = '#8f8878'; ctx.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2, y - h * i / 6); ctx.lineTo(x - w / 6, y - h * i / 6 + 3); ctx.stroke(); }
    // 冬天的楊樹：細細的枝條（葉子掉光了）
    ctx.strokeStyle = '#8b7f6c'; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) { const by = y - h * (0.45 + i * 0.08), dir = i % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(x, by); ctx.quadraticCurveTo(x + dir * U * 0.4 + sway, by - U * 0.3, x + dir * U * (0.5 + 0.1 * (i % 3)) + sway, by - U * 0.6); ctx.stroke(); }
    if (s.peel || s.bark || cg.anim.peel) { ctx.fillStyle = '#7a5a3a'; rr(x - w * 0.35, y - h * 0.4, w * 0.7, h * 0.14 * (s.bark ? 2 : s.peel || 1), 3); ctx.fill(); }
    const active = s.tooth && !s.tooth.done && !s.bark && cg.stage === 'play';
    if (active) {
      const ok = M.helping(s);
      ctx.strokeStyle = ok ? `rgba(255,230,120,${0.5 + 0.5 * Math.sin(time * 8)})` : 'rgba(200,200,200,.5)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y - h * 0.35, U * 0.55, 0, 7); ctx.stroke();
      text(ok ? T('🌳 點我剝樹皮', '🌳 Tap to peel') : T('🌳 這是什麼樹？', '🌳 Which tree?'), x - U * 0.2, y - h - U * 0.25, { size: clamp(U * 0.28, 10, 15), color: ok ? '#fff3c4' : '#d6dde6', align: 'right' });
    }
    text(T('楊樹', 'Poplar'), x - w, y - h * 0.62, { size: clamp(U * 0.24, 9, 13), color: '#3d4652', outline: null, align: 'right' });
  }
  function drawCave() {
    const x = cw * 0.15, top = ch * 0.3, w = cw * 0.34;
    ctx.fillStyle = '#6e6a72';
    ctx.beginPath(); ctx.moveTo(-10, ch * 0.62); ctx.lineTo(-10, top - U * 0.6); ctx.quadraticCurveTo(x, top - U * 1.3, x + w * 0.62, top + U * 0.2); ctx.quadraticCurveTo(x + w * 0.75, ch * 0.45, x + w * 0.68, ch * 0.62); ctx.fill();
    ctx.fillStyle = '#2b2530';
    ctx.beginPath(); ctx.moveTo(cw * 0.01, ch * 0.62); ctx.quadraticCurveTo(cw * 0.02, top + U * 0.3, x, top + U * 0.15); ctx.quadraticCurveTo(x + w * 0.5, top + U * 0.3, x + w * 0.52, ch * 0.62); ctx.fill();
    ctx.fillStyle = '#eef4fb'; ctx.beginPath(); ctx.ellipse(x + w * 0.05, top - U * 0.78, w * 0.42, U * 0.16, -0.12, 0, 7); ctx.fill();
    // 洞口的地面（被火照亮）
    const f = cg.s.fire / 100, [fx, fy] = P('fire');
    const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, U * (1.6 + f * 1.6));
    glow.addColorStop(0, `rgba(255,170,80,${0.25 + f * 0.35})`); glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, cw, ch);
  }
  function drawFire() {
    const s = cg.s, [x, y] = P('fire'), f = s.fire / 100, k = cg.anim.fireKick;
    // 柴堆
    const [wx, wy] = P('wood');
    ctx.fillStyle = '#7a4d2b';
    for (let i = 0; i < 4; i++) { rr(wx - U * 0.45, wy - U * 0.14 * i - U * 0.1, U * 0.9, U * 0.14, U * 0.07); ctx.fill(); }
    ctx.fillStyle = '#c99a63'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(wx + U * 0.42, wy - U * 0.14 * i - U * 0.03, U * 0.06, 0, 7); ctx.fill(); }
    // 石圈和木頭
    ctx.fillStyle = '#5b5560'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(x + i * U * 0.22, y + U * 0.12, U * 0.13, U * 0.09, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#5a3820'; ctx.lineWidth = U * 0.12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - U * 0.35, y + U * 0.05); ctx.lineTo(x + U * 0.3, y - U * 0.1); ctx.moveTo(x + U * 0.35, y + U * 0.05); ctx.lineTo(x - U * 0.3, y - U * 0.1); ctx.stroke();
    if (f > 0) {
      const H = U * (0.35 + f * 1.15 + k * 0.4);
      for (let j = 0; j < 3; j++) {
        const w = U * (0.5 - j * 0.12) * (0.6 + f * 0.6), hh = H * (1 - j * 0.25), fl = Math.sin(time * (9 + j * 3)) * U * 0.06;
        ctx.fillStyle = ['#ff6a2b', '#ffa531', '#ffe27a'][j];
        ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.8 + fl, y - hh * 0.6, x + fl * 1.5, y - hh); ctx.quadraticCurveTo(x + w * 0.8 + fl, y - hh * 0.6, x + w, y); ctx.fill();
      }
      if (Math.random() < 0.15 + f * 0.2) puff(x + rnd(-8, 8), y - H, rnd(-10, 10), rnd(-40, -20), 'smoke', rnd(3, 6), rnd(1, 2));
    }
    // 火條
    const bw = U * 1.3, bx = x - bw / 2, by = y + U * 0.32;
    ctx.fillStyle = '#0b1626cc'; rr(bx - 2, by - 2, bw + 4, U * 0.2 + 4, 6); ctx.fill();
    ctx.fillStyle = f < 0.3 ? (Math.sin(time * 12) > 0 ? '#ff4b3a' : '#ffb347') : '#ffa531'; rr(bx, by, bw * f, U * 0.2, 4); ctx.fill();
    emoji('🔥', bx - U * 0.2, by + U * 0.1, U * 0.3);
    if (cg.stage === 'play' && f < 0.35) text(T('🪵 加柴！', '🪵 Add wood!'), x, y - U * 1.9, { size: clamp(U * 0.36, 13, 20), color: '#ffd34d' });
  }
  /** 尼安德塔人：粗壯的身體、毛皮披風、突出的眉骨和大鼻子。 */
  function person(x, y, k, o = {}) {
    const shiver = o.shiver ? Math.sin(time * 40) * k * 0.03 : 0;
    ctx.save(); ctx.translate(x + shiver, y);
    if (o.flip) ctx.scale(-1, 1);
    const s = k;
    // 腳
    ctx.fillStyle = '#4a3324';
    if (o.sit) { rr(-s * 0.42, -s * 0.12, s * 0.84, s * 0.16, s * 0.08); ctx.fill(); }
    else { rr(-s * 0.26, -s * 0.3, s * 0.18, s * 0.32, s * 0.06); ctx.fill(); rr(s * 0.08, -s * 0.3, s * 0.18, s * 0.32, s * 0.06); ctx.fill(); }
    // 身體（毛皮）
    const bodyTop = o.sit ? -s * 0.95 : -s * 1.2, bodyBot = o.sit ? -s * 0.08 : -s * 0.26;
    ctx.fillStyle = o.fur || '#8a5a36';
    ctx.beginPath(); ctx.moveTo(-s * 0.36, bodyBot); ctx.quadraticCurveTo(-s * 0.46, bodyTop + s * 0.2, -s * 0.18, bodyTop); ctx.lineTo(s * 0.18, bodyTop); ctx.quadraticCurveTo(s * 0.46, bodyTop + s * 0.2, s * 0.36, bodyBot); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6b4226'; ctx.lineWidth = Math.max(1, s * 0.03);
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.3 + i * s * 0.18, bodyBot); ctx.lineTo(-s * 0.26 + i * s * 0.18, bodyBot - s * 0.1); ctx.stroke(); }
    // 手
    ctx.strokeStyle = '#d8a27c'; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
    if (o.arm !== undefined) { const a = o.arm; ctx.beginPath(); ctx.moveTo(s * 0.22, bodyTop + s * 0.2); ctx.lineTo(s * 0.22 + Math.cos(a) * s * 0.5, bodyTop + s * 0.2 + Math.sin(a) * s * 0.5); ctx.stroke(); if (o.stone) { ctx.fillStyle = '#7d7a80'; ctx.beginPath(); ctx.ellipse(s * 0.22 + Math.cos(a) * s * 0.58, bodyTop + s * 0.2 + Math.sin(a) * s * 0.58, s * 0.16, s * 0.12, a, 0, 7); ctx.fill(); } }
    else if (!o.sling) { ctx.beginPath(); ctx.moveTo(s * 0.25, bodyTop + s * 0.2); ctx.lineTo(s * 0.34, bodyTop + s * 0.6); ctx.stroke(); }
    if (o.sling) { ctx.fillStyle = '#cdbb94'; ctx.beginPath(); ctx.moveTo(-s * 0.3, bodyTop + s * 0.15); ctx.quadraticCurveTo(0, bodyTop + s * 0.7, s * 0.3, bodyTop + s * 0.15); ctx.lineTo(s * 0.2, bodyTop + s * 0.1); ctx.quadraticCurveTo(0, bodyTop + s * 0.45, -s * 0.2, bodyTop + s * 0.1); ctx.fill(); }
    if (o.stick) { ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.moveTo(-s * 0.45, bodyTop + s * 0.15); ctx.lineTo(-s * 0.55, s * 0.02); ctx.stroke(); }
    // 頭
    const hy = bodyTop - s * 0.28, hr = s * 0.3;
    ctx.fillStyle = '#d8a27c'; ctx.beginPath(); ctx.ellipse(0, hy, hr * 1.05, hr, 0, 0, 7); ctx.fill();
    ctx.fillStyle = o.hair || '#5a3a22'; ctx.beginPath(); ctx.ellipse(-s * 0.02, hy - hr * 0.55, hr * 1.08, hr * 0.62, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-hr * 0.85, hy - hr * 0.1, hr * 0.3, hr * 0.6, 0, 0, 7); ctx.fill();
    // 眉骨
    ctx.fillStyle = '#c48b64'; rr(-hr * 0.15, hy - hr * 0.45, hr * 1.1, hr * 0.28, hr * 0.14); ctx.fill();
    // 眼睛
    const mood = o.mood ?? 1;
    ctx.fillStyle = '#2a1a10';
    ctx.beginPath(); ctx.arc(hr * 0.55, hy - hr * 0.08, Math.max(1.2, hr * 0.1), 0, 7); ctx.fill();
    if (o.patch) { ctx.strokeStyle = '#8a5a45'; ctx.lineWidth = Math.max(1, hr * 0.08); ctx.beginPath(); ctx.moveTo(hr * 0.05, hy - hr * 0.22); ctx.lineTo(hr * 0.35, hy + hr * 0.06); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(hr * 0.2, hy - hr * 0.08, Math.max(1.2, hr * 0.1), 0, 7); ctx.fill(); }
    // 大鼻子
    ctx.fillStyle = '#c4835c'; ctx.beginPath(); ctx.ellipse(hr * 0.72, hy + hr * 0.15, hr * 0.2, hr * 0.17, 0, 0, 7); ctx.fill();
    // 嘴
    ctx.strokeStyle = '#6b3a28'; ctx.lineWidth = Math.max(1, hr * 0.07); ctx.beginPath();
    if (mood > 0.5) ctx.arc(hr * 0.45, hy + hr * 0.35, hr * 0.2, 0.2, Math.PI - 0.2); else ctx.arc(hr * 0.45, hy + hr * 0.55, hr * 0.2, Math.PI + 0.3, -0.3);
    ctx.stroke();
    if (o.cheek) { ctx.fillStyle = '#ff8f8f88'; ctx.beginPath(); ctx.ellipse(hr * 0.35, hy + hr * 0.3, hr * 0.28, hr * 0.2, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    return hy;
  }
  function drawPeople() {
    const s = cg.s, l = lvNow(), k = U * 0.98;
    // 獵人（敲骨頭的人）
    const [hx, hy] = P('hunter');
    const sw = cg.anim.swing;
    // 舉起敲骨石（-1.0）→ 敲下去（0.55），sw 從 1 慢慢回到 0
    person(hx, hy, k, { arm: s.bone ? -1.0 + Math.min(1, sw * 1.6) * 1.55 + Math.sin(time * 3) * 0.05 : 0.9, stone: true, fur: '#94613a' });
    const failFace = cg.stage === 'fail' ? { cold: '🥶', hungry: '😵', pain: '😫' }[s.why] : cg.stage === 'win' ? '😋' : null;
    if (failFace) emoji(failFace, hx + k * 0.2, hy - k * 2.05 + Math.sin(time * 5) * 3, U * 0.48);
    if (cg.stage === 'fail' && s.why === 'hungry') text(T('咕嚕～', 'Grumble~'), hx + k * 0.9, hy - k * 1.2 + Math.sin(time * 7) * 3, { size: clamp(U * 0.3, 11, 16), color: '#ffd34d' });
    // 小石頭（小孩）
    const [kx, ky] = P('kid');
    const pain = s.tooth && !s.tooth.done;
    const khy = person(kx, ky, k * 0.62, { sit: true, mood: pain || cg.stage === 'fail' ? 0 : 1, fur: '#a7764c', hair: '#6b4428', shiver: (s.fire < 25 && cg.stage === 'play') || (cg.stage === 'fail' && s.why === 'cold') });
    if (cg.stage === 'fail' && s.why === 'cold') emoji('🥶', kx + k * 0.4, ky - k * 1.0, U * 0.4);
    if (pain) {
      emoji('😣', kx + k * 0.35, ky + khy * 0 - k * 0.95, U * 0.42);
      const bw = U * 0.9; ctx.fillStyle = '#0b1626cc'; rr(kx - bw / 2, ky - k * 1.35, bw, U * 0.14, 4); ctx.fill();
      ctx.fillStyle = '#ff5d5d'; rr(kx - bw / 2, ky - k * 1.35, bw * s.tooth.pain / 100, U * 0.14, 4); ctx.fill();
      if (s.bark && cg.stage === 'play') { ctx.strokeStyle = `rgba(255,230,120,${0.5 + 0.5 * Math.sin(time * 8)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(kx, ky - k * 0.4, U * 0.6, 0, 7); ctx.stroke(); text(T('點我！', 'Tap me!'), kx, ky - k * 1.6, { size: clamp(U * 0.28, 11, 15), color: '#fff3c4' }); }
    } else if (cg.anim.cure > 0) emoji('😌', kx + k * 0.35, ky - k * 0.95, U * 0.42);
    // 南迪
    if (!l.nandy) return;
    const [nx, ny] = nandyAt(), help = M.helping(s), mood = s.mood / 100;
    const outside = M.stormOn(s) && !s.shelter;
    const bob = cg.anim.feed * Math.sin(time * 20) * 3;
    person(nx, ny - bob, k, { sit: true, patch: true, sling: true, stick: true, mood: help && cg.stage !== 'fail' ? 1 : 0, fur: '#7a5236', hair: '#7d6a5a', cheek: cg.anim.feed > 0 || cg.stage === 'win', shiver: cg.stage !== 'win' && (!help || outside || (cg.stage === 'fail' && s.why === 'cold')) });
    // 心
    const hw = U * 0.95, hx2 = nx - hw / 2, hy2 = ny - k * 1.62;
    ctx.fillStyle = '#0b1626cc'; rr(hx2 - 2, hy2 - 2, hw + 4, U * 0.16 + 4, 6); ctx.fill();
    ctx.fillStyle = help ? '#ff7a9a' : (Math.sin(time * 10) > 0 ? '#5d6b80' : '#8796ab'); rr(hx2, hy2, hw * mood, U * 0.16, 4); ctx.fill();
    ctx.fillStyle = '#ffffffaa'; ctx.fillRect(hx2 + hw * M.HELP_LINE / 100 - 1, hy2 - 2, 2, U * 0.16 + 4);
    emoji(help ? '❤️' : '💙', hx2 - U * 0.2, hy2 + U * 0.08, U * 0.3);
    text(T('南迪', 'Nandy'), nx, ny + U * 0.22, { size: clamp(U * 0.26, 10, 14), color: '#fff' });
    // 南迪能幫的忙
    const helps = [['🔥', true], ['🪓', true], ['🗺️', true]];
    if (l.tide) helps.push(['🌊', true]); if (l.tooth) helps.push(['🌳', true]);
    const bs = clamp(U * 0.3, 11, 18);
    helps.forEach(([e], i) => { const bx = nx + (i - (helps.length - 1) / 2) * bs * 1.15; emoji(e, bx, hy2 - bs * 0.7 - 4, bs, help ? 1 : 0.3); });
    if (!help && cg.stage === 'play') text(T('點我分食物', 'Tap to share food'), nx, hy2 - bs * 1.75 - 6, { size: clamp(U * 0.28, 11, 15), color: Math.sin(time * 6) > 0 ? '#ffd34d' : '#fff' });
    if (outside && cg.stage === 'play') {
      const p = clamp(s.holdT / M.SHELTER, 0, 1);
      ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(nx, ny - k * 0.55, U * 0.75, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#94dfe1'; ctx.beginPath(); ctx.arc(nx, ny - k * 0.55, U * 0.75, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.stroke();
      text(T('按住扶他進山洞', 'Hold to help him in'), nx + U * 0.4, ny + U * 0.55, { size: clamp(U * 0.3, 11, 16), color: '#fff3c4' });
    }
  }
  function drawAnvil() {
    const s = cg.s, [x, y] = P('anvil');
    ctx.fillStyle = '#6d6873'; ctx.beginPath(); ctx.ellipse(x, y, U * 0.62, U * 0.26, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#85808b'; ctx.beginPath(); ctx.ellipse(x, y - U * 0.08, U * 0.55, U * 0.18, 0, 0, 7); ctx.fill();
    // 等著的骨頭
    for (let i = 1; i < s.bone; i++) emoji('🦴', x - U * (0.55 + i * 0.32), y + U * 0.18, U * 0.36);
    if (s.bone) {
      const c = cg.anim.crack;
      ctx.save(); ctx.translate(x, y - U * 0.22); ctx.rotate(-0.25);
      ctx.fillStyle = '#f1e8d2'; rr(-U * 0.42, -U * 0.07, U * 0.84, U * 0.14, U * 0.06); ctx.fill();
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * U * 0.42, -U * 0.06, U * 0.09, 0, 7); ctx.arc(sx * U * 0.42, U * 0.06, U * 0.09, 0, 7); ctx.fill(); }
      if (s.hits > 0 || c > 0) { ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-U * 0.05, -U * 0.07); ctx.lineTo(U * 0.03, 0); ctx.lineTo(-U * 0.02, U * 0.07); ctx.stroke(); }
      ctx.restore();
    } else if (cg.stage === 'play') text(T('等骨頭…', 'Waiting…'), x, y - U * 0.4, { size: clamp(U * 0.26, 10, 14), color: '#5b6470', outline: null });
    // 力道條
    const [mx, m0, m1] = POS.meter, X = mx * cw, Y0 = m0 * ch, Y1 = m1 * ch, H = Y1 - Y0, W = clamp(U * 0.32, 12, 22);
    ctx.fillStyle = '#0b1626dd'; rr(X - W / 2 - 3, Y0 - 3, W + 6, H + 6, 8); ctx.fill();
    const g = ctx.createLinearGradient(0, Y1, 0, Y0);
    g.addColorStop(0, '#6c7a8c'); g.addColorStop(0.45, '#9bb0c6'); g.addColorStop(1, '#ff5d5d');
    ctx.fillStyle = g; rr(X - W / 2, Y0, W, H, 5); ctx.fill();
    const zh = M.zoneHalf(s), zc = M.ZONE_MID;
    ctx.fillStyle = '#4fe08a'; ctx.fillRect(X - W / 2, Y1 - H * (zc + zh), W, H * zh * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.strokeRect(X - W / 2, Y1 - H * (zc + zh), W, H * zh * 2);
    if (s.bone && cg.stage === 'play') {
      const v = M.meterAt(s), my = Y1 - H * v, inz = Math.abs(v - zc) <= zh;
      ctx.fillStyle = inz ? '#ffffff' : '#ffd34d'; ctx.beginPath(); ctx.moveTo(X - W / 2 - 9, my - 7); ctx.lineTo(X - W / 2 - 1, my); ctx.lineTo(X - W / 2 - 9, my + 7); ctx.fill();
      ctx.fillRect(X - W / 2, my - 2, W, 4);
      if (inz) { ctx.strokeStyle = '#4fe08a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - U * 0.2, U * 0.7, 0, 7); ctx.stroke(); }
    }
    const fs = clamp(U * 0.22, 9, 12);
    text(T('太大力', 'Too hard'), X, Y0 - fs, { size: fs, color: '#ffb0a8' });
    text(T('敲！', 'Hit!'), X + W / 2 + 3, Y1 - H * zc, { size: fs + 1, color: '#bff5d2', align: 'left' });
  }
  function drawPlants() {
    const s = cg.s, l = lvNow();
    if (!l.plantEvery) return;
    for (const h of s.hints) {
      const [x, y] = plantPos(h.slot), a = 1 - h.t / M.HINT;
      for (let i = 0; i < 5; i++) { const r = U * (0.2 + 0.35 * a), an = time * 4 + i * 1.26; emoji('✨', x + Math.cos(an) * r, y + Math.sin(an) * r * 0.6, U * 0.22, 0.4 + a * 0.6); }
    }
    for (const p of s.plants) {
      const [x, y] = plantPos(p.slot), life = p.life, left = 1 - p.age / life, grow = clamp(p.age * 6, 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(x, y + U * 0.18, U * 0.4, U * 0.12, 0, 0, 7); ctx.fill();
      if (!p.decoy) {
        ctx.fillStyle = '#4c9a4a';
        for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(x + i * U * 0.14, y, U * 0.08, U * 0.22 * grow, i * 0.4, 0, 7); ctx.fill(); }
      }
      const icon = p.decoy ? '🍄' : ['🌰', '🫐', '🌾', '🌿'][p.kind];
      emoji(icon, x, y - U * 0.12 * grow, U * 0.48 * grow);
      // 剩下的時間（綠色圈圈）
      ctx.strokeStyle = left < 0.3 ? '#ff8a6a' : '#ffffffcc'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, y - U * 0.1, U * 0.38, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2); ctx.stroke();
    }
  }
  function drawSnow(dt) {
    const s = cg.s, storm = M.stormOn(s), n = storm ? SNOW.length : 40, wind = storm ? 0.5 : 0.04;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < n; i++) {
      const f = SNOW[i];
      f.y += f.v * dt * (storm ? 3 : 1); f.x += (wind + Math.sin(time + f.w) * 0.02) * dt;
      if (f.y > 1) { f.y -= 1; f.x = Math.random(); } if (f.x > 1) f.x -= 1;
      ctx.globalAlpha = storm ? 0.9 : 0.7; ctx.beginPath(); ctx.arc(f.x * cw, f.y * ch, f.r * (storm ? 1.3 : 1), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (storm) { ctx.fillStyle = 'rgba(220,230,240,.18)'; ctx.fillRect(0, 0, cw, ch); }
  }
  function drawHud() {
    const s = cg.s, l = lvNow(), ks = M.bars(cg.lv);
    const bw = clamp(cw * 0.3, 92, 190), rh = clamp(U * 0.36, 15, 22), x = 10;
    let y = 10;
    ctx.fillStyle = '#0b1626b8'; rr(x - 4, y - 4, bw + 56, rh * (ks.length + 1) + 8, 10); ctx.fill();
    // 白天還有多久
    const d = cg.stage === 'ready' ? 0 : clamp(M.dusk(s), 0, 1);
    emoji('☀️', x + 10, y + rh / 2, rh * 0.8);
    ctx.fillStyle = '#23344a'; rr(x + 24, y + rh * 0.25, bw, rh * 0.5, 4); ctx.fill();
    ctx.fillStyle = d > 0.8 ? '#ff9a5a' : '#ffe08a'; rr(x + 24, y + rh * 0.25, bw * (1 - d), rh * 0.5, 4); ctx.fill();
    text(`${Math.max(0, Math.ceil(l.day - s.t))}s`, x + 24 + bw + 4, y + rh / 2, { size: clamp(rh * 0.62, 10, 13), align: 'left' });
    y += rh;
    for (const k of ks) {
      const v = s.food[k], need = l.need[k], gd = M.gold(cg.lv, k), ok = v >= need;
      emoji(BAR[k].ico, x + 10, y + rh / 2, rh * 0.8);
      ctx.fillStyle = '#23344a'; rr(x + 24, y + rh * 0.18, bw, rh * 0.64, 4); ctx.fill();
      ctx.fillStyle = v >= gd ? '#ffd34d' : ok ? '#6fe09a' : k === 'meat' ? '#ff9a6a' : k === 'plant' ? '#9fd86a' : '#7cc4ff';
      rr(x + 24, y + rh * 0.18, bw * v / 100, rh * 0.64, 4); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 24 + bw * need / 100 - 1, y + 1, 2.5, rh - 2);
      ctx.fillStyle = '#ffd34d'; ctx.fillRect(x + 24 + bw * gd / 100 - 1, y + 3, 2, rh - 6);
      if (ok) text('✓', x + 24 + bw + 4, y + rh / 2, { size: clamp(rh * 0.7, 11, 15), color: '#6fe09a', align: 'left' });
      y += rh;
    }
  }
  function drawReady() {
    ctx.fillStyle = 'rgba(8,14,28,.5)'; ctx.fillRect(0, 0, cw, ch);
    const name = L(LEVEL_TEXT[lvNow().id].name);
    text(name, cw / 2, ch * 0.42, { size: clamp(U * 0.5, 17, 30), color: '#fff3d6' });
    const r = clamp(U * 0.7, 26, 44), y = ch * 0.6;
    ctx.fillStyle = `rgba(255,138,61,${0.85 + 0.15 * Math.sin(time * 4)})`; ctx.beginPath(); ctx.arc(cw / 2, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1206'; ctx.beginPath(); ctx.moveTo(cw / 2 - r * 0.3, y - r * 0.45); ctx.lineTo(cw / 2 + r * 0.5, y); ctx.lineTo(cw / 2 - r * 0.3, y + r * 0.45); ctx.fill();
    text(T('點一下開始', 'Tap to start'), cw / 2, y + r + 16, { size: clamp(U * 0.3, 12, 16) });
  }
  function drawCamp(dt) {
    drawSky(); drawPines(); drawBeach(); drawTree(); drawCave(); drawFire(); drawPlants(); drawAnvil(); drawPeople(); drawIncoming(dt);
    drawParts(); drawSnow(dt); drawHud();
    if (cg.stage === 'ready') drawReady();
    if (cg.stage === 'fail' && cg.s.why === 'cold') { ctx.fillStyle = 'rgba(120,170,230,.3)'; ctx.fillRect(0, 0, cw, ch); }
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,248,225,${Math.min(0.5, cg.flash * 0.3)})`; ctx.fillRect(0, 0, cw, ch); cg.flash = Math.max(0, cg.flash - dt * 3); }
  }
  /** 點畫布：看點到什麼。 */
  function campTap(px, py) {
    if (cg.stage === 'ready') { startCamp(); return; }
    if (cg.stage !== 'play' || cg.demo) return;
    const s = cg.s, l = lvNow(), near = (x, y, r) => Math.hypot(px - x, py - y) <= r;
    for (const p of s.plants) { const [x, y] = plantPos(p.slot); if (near(x, y - U * 0.1, U * 0.55)) { doAct({ type: 'plant', slot: p.slot }); return; } }
    for (const sh of s.shells) { const [x, y] = shellPos(sh.slot); if (near(x, y, U * 0.5)) { doAct({ type: 'shell', slot: sh.slot }); return; } }
    if (l.tide && py > ch * 0.84 && px > cw * 0.6) { doAct({ type: 'shell', slot: -1 }); return; }
    const [kx, ky] = P('kid'); if (s.tooth && !s.tooth.done && near(kx, ky - U * 0.4, U * 0.75)) { doAct({ type: 'treat' }); return; }
    const [tx, ty] = P('tree'); if (l.tooth && px > tx - U * 0.7 && px < tx + U * 0.7 && py > ty - ch * 0.4 && py < ty + U * 0.3) { doAct({ type: 'bark' }); return; }
    const [nx, ny] = nandyAt(); if (l.nandy && near(nx, ny - U * 0.6, U * 0.9)) { if (M.stormOn(s) && !s.shelter) { cg.hold.cv = true; return; } doAct({ type: 'feed' }); return; }
    const [fx, fy] = P('fire'), [wx, wy] = P('wood'); if (near(fx, fy - U * 0.4, U * 0.9) || near(wx, wy - U * 0.2, U * 0.7)) { doAct({ type: 'wood' }); return; }
    const [ax, ay] = P('anvil'); if (near(ax, ay - U * 0.2, U * 1.1) || Math.abs(px - POS.meter[0] * cw) < U * 0.5 && py > POS.meter[1] * ch) { doAct({ type: 'strike' }); return; }
  }

  // ---------- 玩法二：DNA 幽靈偵探 ----------
  const BASE_COL = ['#5bd17a', '#4aa3ff', '#ffd34d', '#ff6b6b'];   // A 綠、C 藍、G 黃、T 紅
  function resetCase(c = dn.c) {
    dn.c = c; dn.seed = (Date.now() & 0xffff) + 1; dn.g = M.caseStart(c, dn.seed); dn.sub = 'ready'; dn.flash = null; dn.ghost = []; dn.climbT = 0; dn.fresh = false;
  }
  function startCase() { ac(); if (dn.sub !== 'ready') resetCase(); dn.sub = 'play'; tone('sine', 500, 900, 0.2, 0.08); renderPanel(); scrollToGame(); }
  function gridLayout() {
    const top = clamp(ch * 0.2, 58, 96), pad = 8, cols = 10, rows = 10;
    const bw = (cw - pad * 2) / cols, bh = Math.min(bw * 0.92, (ch - top - 24) / rows);   // 下面留給「示意圖」的小字
    const gw = bw * cols, x0 = (cw - gw) / 2, y0 = top + 2;
    return { top, bw, bh, x0, y0, cols };
  }
  function drawBlock(code, x, y, w, h, o = {}) {
    ctx.fillStyle = o.bg || '#0f1d30'; rr(x + 1.5, y + 1.5, w - 3, h - 3, 5); ctx.fill();
    const bw2 = (w - 8) / 4;
    for (let k = 0; k < 4; k++) { ctx.fillStyle = BASE_COL[code[k]]; rr(x + 4 + k * bw2 + 0.8, y + 4, bw2 - 1.6, h - 8, 2); ctx.fill(); }
    if (o.ring) { ctx.strokeStyle = o.ring; ctx.lineWidth = 3; rr(x + 1.5, y + 1.5, w - 3, h - 3, 5); ctx.stroke(); }
  }
  function drawMotifCard(kind, x, y, w, h, label) {
    ctx.fillStyle = kind === 'N' ? '#3a2a4a' : '#1e3a3a'; rr(x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = kind === 'N' ? '#c9a2ff' : '#7fe0c8'; ctx.lineWidth = 2; rr(x, y, w, h, 10); ctx.stroke();
    const bw = Math.min(h * 1.3, w * 0.38);
    drawBlock(M.MOTIF[kind], x + 6, y + 5, bw, h - 10, { bg: '#0b1626' });
    text(label, x + bw + 12, y + h / 2, { size: clamp(h * 0.3, 10, 15), align: 'left', color: '#fff' });
  }
  function drawCase(dt) {
    const g = dn.g, C = M.CASES[g.c], X = CASE_TEXT[C.id], lay = gridLayout();
    ctx.fillStyle = '#0a1424'; ctx.fillRect(0, 0, cw, ch);
    // 上面：要找的花紋
    const cardH = clamp(lay.top * 0.52, 30, 50), cy = 6;
    if (C.D) {
      const w2 = (cw - 24) / 2;
      drawMotifCard('N', 8, cy, w2, cardH, T('👻 尼安德塔', '👻 Neanderthal'));
      drawMotifCard('D', 16 + w2, cy, w2, cardH, T('🏔️ 丹尼索瓦', '🏔️ Denisovan'));
    } else drawMotifCard('N', 8, cy, Math.min(cw - 16, 320), cardH, T('👻 找這個花紋：尼安德塔', '👻 Find this: Neanderthal'));
    // 生命、找到幾個、時間
    const iy = cy + cardH + (lay.top - cardH - cy) / 2;
    text(`${X.ico} ${L(X.name)}`, 10, iy, { size: clamp(U * 0.3, 11, 15), align: 'left' });
    text(`${'❤️'.repeat(Math.max(0, g.lives))}${'🖤'.repeat(C.lives - Math.max(0, g.lives))}  👻 ${g.found.length}/${M.target(g)}`, cw - 10, iy, { size: clamp(U * 0.3, 11, 15), align: 'right' });
    const left = 1 - g.t / C.time;
    ctx.fillStyle = '#23344a'; rr(10, lay.top - 6, cw - 20, 4, 2); ctx.fill();
    ctx.fillStyle = left < 0.25 ? '#ff6b6b' : '#94dfe1'; rr(10, lay.top - 6, (cw - 20) * left, 4, 2); ctx.fill();
    // DNA 帶
    g.tape.forEach((b, i) => {
      const r = Math.floor(i / lay.cols), c = i % lay.cols, x = lay.x0 + c * lay.bw, y = lay.y0 + r * lay.bh;
      const found = g.found.includes(i), fl = dn.flash && dn.flash.i === i ? dn.flash : null;
      const reveal = (g.res === 'fail' || g.res === 'timeout') && (b.kind === 'N' || b.kind === 'D');
      let ring = null, bg;
      if (found) { ring = b.kind === 'N' ? '#c9a2ff' : '#7fe0c8'; bg = b.kind === 'N' ? '#3a2a4a' : '#1e3a3a'; }
      if (reveal) ring = '#ffd34d';
      if (fl) { ring = '#ff6b6b'; bg = '#3a1a16'; }
      const jx = fl ? Math.sin(time * 60) * 3 * fl.t : 0;
      drawBlock(b.code, x + jx, y, lay.bw, lay.bh, { ring, bg });
      if (found) emoji(b.kind === 'N' ? '👻' : (C.epas ? '🏔️' : '👻'), x + lay.bw / 2, y + lay.bh / 2, Math.min(lay.bw, lay.bh) * 0.62, 0.9);
    });
    if (dn.flash) { dn.flash.t -= dt * 2.5; if (dn.flash.t <= 0) dn.flash = null; }
    if (dn.sub === 'ready') {
      ctx.fillStyle = 'rgba(8,14,28,.55)'; ctx.fillRect(0, lay.top, cw, ch - lay.top);
      text(T(`${L(X.name)}的 DNA 帶：100 段`, `${L(X.name)}’s DNA tape: 100 pieces`), cw / 2, ch * 0.5, { size: clamp(U * 0.42, 15, 24), color: '#fff3d6' });
      text(T('點一下開始找', 'Tap to start'), cw / 2, ch * 0.5 + clamp(U * 0.5, 20, 30), { size: clamp(U * 0.3, 12, 16) });
    }
    if (dn.sub === 'win' && C.epas) drawClimb(dt);
  }
  /** 卓瑪的 EPAS1：在高山上爬，呼吸還是很順。 */
  function drawClimb(dt) {
    dn.climbT = Math.min(1, dn.climbT + dt / 5);
    const t = dn.climbT, bx = cw * 0.08, by = ch * 0.95, tx = cw * 0.92, ty = ch * 0.35;
    const sky = ctx.createLinearGradient(0, 0, 0, ch); sky.addColorStop(0, '#1d4f86'); sky.addColorStop(1, '#a9d2ef');
    ctx.globalAlpha = Math.min(1, t * 6); ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch); ctx.globalAlpha = 1;
    ctx.fillStyle = '#6f7d92'; ctx.beginPath(); ctx.moveTo(0, ch); ctx.lineTo(bx, by); ctx.lineTo(tx, ty); ctx.lineTo(cw, ty + 20); ctx.lineTo(cw, ch); ctx.fill();
    ctx.fillStyle = '#eef4fb'; ctx.beginPath(); ctx.moveTo(tx - cw * 0.12, ty + ch * 0.07); ctx.lineTo(tx, ty); ctx.lineTo(cw, ty + 20); ctx.lineTo(cw, ty + ch * 0.08); ctx.fill();
    const x = bx + (tx - bx) * t, y = by + (ty - by) * t;
    person(x, y, U * 0.7, { arm: -0.6 + Math.sin(time * 8) * 0.3, mood: 1, fur: '#b8433a', hair: '#1f1a18' });
    const alt = Math.round(2000 + t * 3000);
    text(T(`海拔 ${alt.toLocaleString()} 公尺`, `${alt.toLocaleString()} m above sea level`), cw * 0.06, ch * 0.12, { size: clamp(U * 0.36, 13, 20), align: 'left', color: '#fff3d6' });
    text(T('🫁 呼吸很順！', '🫁 Breathing easy!'), cw * 0.06, ch * 0.12 + clamp(U * 0.45, 18, 26), { size: clamp(U * 0.32, 12, 18), align: 'left', color: '#7fe0c8' });
    text(T('EPAS1：丹尼索瓦人送的高山禮物', 'EPAS1: a mountain gift from the Denisovans'), cw / 2, ch * 0.28 - 10, { size: clamp(U * 0.3, 11, 16), color: '#fff' });
  }
  function caseTap(px, py) {
    if (dn.sub === 'ready') { startCase(); return; }
    if (dn.sub !== 'play') return;
    const lay = gridLayout(), c = Math.floor((px - lay.x0) / lay.bw), r = Math.floor((py - lay.y0) / lay.bh);
    if (c < 0 || c >= lay.cols || r < 0 || r >= 10) return;
    tapCase(r * lay.cols + c);
  }
  function tapCase(i) {
    if (dn.sub !== 'play') return;
    ac();
    const g = dn.g, res = M.tapBlock(g, i), lay = gridLayout();
    const x = lay.x0 + (i % lay.cols + 0.5) * lay.bw, y = lay.y0 + (Math.floor(i / lay.cols) + 0.5) * lay.bh;
    if (res === 'N' || res === 'D') {
      ding(); sparks(x, y, 14, res === 'N' ? '#c9a2ff' : '#7fe0c8'); buzz(40);
      floatText(res === 'N' ? T('👻 找到尼安德塔片段！', '👻 Neanderthal piece!') : T('🏔️ 丹尼索瓦片段：EPAS1！', '🏔️ Denisovan piece: EPAS1!'), x, y - 30, true);
    } else if (res === 'close' || res === 'human') {
      tone('sawtooth', 240, 120, 0.25, 0.1); buzz(80); dn.flash = { i, t: 1 }; shake = 0.15;
      floatText(res === 'close' ? T('差一條顏色！再比比看', 'One colour is different!') : T('這段是智人的', 'This piece is Homo sapiens'), x, y - 30);
    }
    if (g.res) endCase(); else updateDna();
  }
  function endCase() {
    const g = dn.g;
    if (g.res === 'win') {
      dn.sub = 'win'; confetti(cw / 2, ch * 0.4, 1); fanfare(); buzz([40, 30, 60]);
      const st = M.caseStars(g), key = 'c' + g.c;
      dn.fresh = st > (dnaDone[key] || 0);
      if (dn.fresh) { dnaDone[key] = st; save('kidsci-neanderkin-dna', dnaDone); }
    } else { dn.sub = 'fail'; sadTone(); floatText(g.res === 'timeout' ? T('⏰ 時間到！', '⏰ Time is up!') : T('💔 愛心用完了', '💔 Out of hearts'), cw / 2, ch * 0.4, true); }
    renderPanel();
  }
  function nextCase() {
    if (dn.c < M.CASES.length - 1) { resetCase(dn.c + 1); }
    else { dn.stage = 'denny'; dn.denny = null; }
    pop(600, 0.1); renderPanel();
  }
  function pickDenny(v) {
    if (dn.denny === 'nd') return;
    dn.denny = v;
    if (v === 'nd') { fanfare(); confetti(cw / 2, ch * 0.4, 1); dnaDone.denny = 1; save('kidsci-neanderkin-dna', dnaDone); }
    else { tone('sawtooth', 240, 120, 0.25, 0.1); buzz(80); }
    renderPanel();
  }
  function toTree() { dn.stage = 'tree'; dn.meets = []; dn.showMeet = null; pop(600, 0.1); renderPanel(); }
  function meetPos(id) {
    const ax = (ka) => cw * (0.08 + 0.84 * (1 - Math.sqrt(ka / 650))), yS = ch * 0.78, yN = ch * 0.3, yD = ch * 0.52;
    return { sn: [ax(55), yD + (yS - yD) * 0.3], sd: [ax(36), yD + (yS - yD) * 0.75], nd: [ax(90), (yN + yD) / 2] }[id];
  }
  function tapMeet(id) {
    if (dn.stage !== 'tree') return;
    dn.showMeet = id;
    if (!dn.meets.includes(id)) {
      dn.meets.push(id); ding(); const [x, y] = meetPos(id); sparks(x, y, 14, '#ffd34d');
      if (dn.meets.length === M.MEETS.length) { fanfare(); confetti(cw / 2, ch * 0.3, 1); dnaDone.tree = 1; save('kidsci-neanderkin-dna', dnaDone); setTimeout(() => { if (dn.stage === 'tree') { dn.stage = 'done'; renderPanel(); } }, 1400); }
    } else pop(700, 0.06);
    renderPanel();
  }
  function drawDenny() {
    ctx.fillStyle = '#0a1424'; ctx.fillRect(0, 0, cw, ch);
    // 丹尼索瓦洞穴
    ctx.fillStyle = '#2b2530'; ctx.beginPath(); ctx.ellipse(cw * 0.22, ch * 0.62, cw * 0.18, ch * 0.32, 0, Math.PI, 0); ctx.fill();
    person(cw * 0.22, ch * 0.62, U * 1.0, { mood: 1, fur: '#8a6a4a', hair: '#3a2a20' });
    text(T('丹妮（Denisova 11）', 'Denny (Denisova 11)'), cw * 0.22, ch * 0.7, { size: clamp(U * 0.3, 11, 16) });
    text(T('約 9 萬年前・西伯利亞', 'c. 90,000 years ago · Siberia'), cw * 0.22, ch * 0.7 + clamp(U * 0.36, 15, 22), { size: clamp(U * 0.24, 10, 13), color: '#a9bacb' });
    // 兩條 DNA（一條來自媽媽、一條來自爸爸）
    const x0 = cw * 0.44, w = cw * 0.52, bw = w / 6, bh = Math.min(bw * 0.8, ch * 0.12), ok = dn.denny === 'nd';
    [['N', ch * 0.28, T('媽媽給的', 'From mum')], ['D', ch * 0.28 + bh + clamp(U * 0.6, 26, 40), T('爸爸給的', 'From dad')]].forEach(([k, y, lab]) => {
      for (let i = 0; i < 6; i++) drawBlock(M.MOTIF[k], x0 + i * bw, y, bw, bh, { ring: ok ? (k === 'N' ? '#c9a2ff' : '#7fe0c8') : null });
      text(ok ? `${lab}：${k === 'N' ? T('尼安德塔', 'Neanderthal') : T('丹尼索瓦', 'Denisovan')}` : lab, x0, y - 10, { size: clamp(U * 0.26, 10, 14), align: 'left', color: ok ? '#fff3d6' : '#a9bacb' });
    });
    const cy = ch * 0.86, cwid = Math.min(cw * 0.25, 150);
    drawMotifCard('N', x0, cy - 18, cwid, 36, '👻');
    drawMotifCard('D', x0 + cwid + 10, cy - 18, cwid, 36, '🏔️');
  }
  function drawFamilyTree() {
    ctx.fillStyle = '#0a1424'; ctx.fillRect(0, 0, cw, ch);
    const ax = (ka) => cw * (0.08 + 0.84 * (1 - Math.sqrt(ka / 650))), yS = ch * 0.78, yN = ch * 0.3, yD = ch * 0.52, yR = ch * 0.62;
    const fs = clamp(U * 0.26, 10, 14);
    // 時間軸
    ctx.strokeStyle = '#2a3f55'; ctx.lineWidth = 1;
    for (const ka of [600, 200, 50, 0]) { const x = ax(ka); ctx.beginPath(); ctx.moveTo(x, ch * 0.16); ctx.lineTo(x, ch * 0.9); ctx.stroke(); text(ka ? T(`${ka / 10} 萬年前`, `${ka}k yrs ago`) : T('今天', 'Today'), x, ch * 0.95, { size: fs, color: '#a9bacb', outline: null }); }
    ctx.lineCap = 'round';
    const line = (pts, col) => { ctx.strokeStyle = col; ctx.lineWidth = clamp(U * 0.14, 4, 9); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
    line([[ax(650), yR], [ax(600), yR], [ax(560), yS], [ax(0), yS]], '#ffb067');
    line([[ax(600), yR], [ax(520), yR - ch * 0.06], [ax(430), (yN + yD) / 2], [ax(400), yN], [ax(40), yN]], '#c9a2ff');
    line([[ax(430), (yN + yD) / 2], [ax(400), yD], [ax(30), yD]], '#7fe0c8');
    text(T('🧑 智人（我們）', '🧑 Homo sapiens (us)'), ax(280), yS + 18, { size: fs + 1, color: '#ffd2a8' });
    text(T('👻 尼安德塔人', '👻 Neanderthals'), ax(240), yN - 16, { size: fs + 1, color: '#e2ccff' });
    text(T('🏔️ 丹尼索瓦人', '🏔️ Denisovans'), ax(240), yD - 16, { size: fs + 1, color: '#bff5e6' });
    for (const id of M.MEETS) {
      const [x, y] = meetPos(id), got = dn.meets.includes(id), on = dn.showMeet === id;
      const ends = { sn: [yS, yN], sd: [yS, yD], nd: [yN, yD] }[id];
      ctx.setLineDash([5, 5]); ctx.strokeStyle = got ? '#ffd34d' : '#ffffff55'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, ends[0]); ctx.lineTo(x, ends[1]); ctx.stroke(); ctx.setLineDash([]);
      const r = clamp(U * 0.36, 14, 24) * (on ? 1.15 : 1) * (got ? 1 : 1 + 0.08 * Math.sin(time * 5));
      ctx.fillStyle = got ? '#ffd34d' : '#ff8a3d'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      if (on) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); }
      if (got) emoji(MEET_TEXT[id].ico, x, y, r * 1.1); else text('?', x, y + 1, { size: r * 1.2, color: '#2a1206', outline: null });
    }
    text(T('點 ? 看他們在哪裡相遇', 'Tap ? to see where they met'), cw / 2, ch * 0.08, { size: clamp(U * 0.32, 12, 17), color: '#fff3d6' });
  }
  function dnaTap(px, py) {
    if (dn.stage === 'case') caseTap(px, py);
    else if (dn.stage === 'tree') { for (const id of M.MEETS) { const [x, y] = meetPos(id); if (Math.hypot(px - x, py - y) < clamp(U * 0.6, 24, 40)) { tapMeet(id); return; } } }
  }
  function stepDna(dt) {
    if (dn.stage === 'case' && dn.sub === 'play') { M.caseStep(dn.g, dt); if (dn.g.res) endCase(); }
    updateDna();
  }
  function drawDna(dt) {
    if (dn.stage === 'case') drawCase(dt);
    else if (dn.stage === 'denny') drawDenny();
    else drawFamilyTree();
    drawParts();
  }

  // ---------- 面板 ----------
  function campTalk() {
    const s = cg.s, l = lvNow(), st = cg.stage;
    if (st === 'ready') return L(READY[l.id]) + (l.id === 'marrow' ? T(' <small>（真實生活裡，生火、敲骨頭和石頭都很危險，小朋友不要自己做！）</small>', ' <small>(In real life, fires and smashing bones or stones are dangerous: kids must not try this on their own!)</small>') : l.id === 'medicine' ? T(' <small>（野外的植物、菇和樹皮可能有毒，千萬不要自己採來吃！）</small>', ' <small>(Wild plants, mushrooms and bark can be poisonous: never pick and eat them yourself!)</small>') : '');
    if (st === 'win') return L(CLEAR[l.id]);
    if (st === 'fail') {
      let t = L(FAIL[s.why]);
      if (s.why === 'hungry') t += ' ' + s.short.map((k) => L(FIX[k])).join(' ');
      else t += ' ' + L(FIX[s.why === 'cold' && !l.nandy ? 'cold1' : s.why]);
      if (M.neglected(s)) t += '<br>' + L(FIX.care);
      return t;
    }
    if (cg.demo) return T('👀 <b>隊長示範中</b>：火變小就加柴、南迪冷了就分食物、力道條到綠色才敲。', '👀 <b>Captain demo</b>: add wood when the fire drops, share food when Nandy gets cold, and strike only in the green.');
    if (s.fire < 30) return T('<b>火快熄了！</b>按 🪵 加柴！', '<b>The fire is dying!</b> Press 🪵 to add wood!');
    if (M.stormOn(s) && !s.shelter) return T('<b>暴風雪！</b>按住南迪（或「🤝 扶南迪」），扶他進山洞！', '<b>Blizzard!</b> Hold Nandy (or “🤝 Help Nandy”) to get him into the cave!');
    if (s.tooth && !s.tooth.done) return s.bark ? T('拿到楊樹皮了！點 <b>😣 小石頭</b>。', 'Got the poplar bark! Tap <b>😣 Pebble</b>.') : M.helping(s) ? T('小石頭牙痛！點 <b>🌳 楊樹</b>剝兩下樹皮。', 'Pebble has a toothache! Tap the <b>🌳 poplar</b> twice to peel bark.') : T('小石頭牙痛！可是只有<b>南迪</b>認得哪棵樹能止痛，先<b>分食物給南迪</b>！', 'Pebble has a toothache! Only <b>Nandy</b> knows which tree helps, so <b>share food with Nandy</b> first!');
    if (l.nandy && !M.helping(s)) return T('<b>南迪又冷又餓！</b>點他分一點食物，他就會顧火、做工具、記得哪裡有食物。', '<b>Nandy is cold and hungry!</b> Tap him to share some food, and he will tend the fire, make tools and remember where food is.');
    if (l.tide && M.lowTide(s) && s.shells.length) return T('<b>退潮了！</b>快點貝類和螃蟹！', '<b>Low tide!</b> Quick, tap the shellfish and crabs!');
    if (l.nandy && s.mood < 50) return T('南迪的心快到白線了，<b>點他分食物</b>。', 'Nandy’s heart is near the white line: <b>tap him to share food</b>.');
    const short = M.bars(cg.lv).find((k) => s.food[k] < l.need[k]);
    if (short === 'plant' && s.food.meat >= l.need.meat) return T('肉夠了，<b>不能只吃肉</b>！點草地上的植物。', 'Enough meat now: <b>not just meat</b>! Tap the plants on the meadow.');
    if (s.bone) return T('力道條跑到<b>綠色</b>時敲！敲對兩下，骨頭就裂開。', 'Strike when the power bar is in the <b>green</b>! Two good hits crack the bone.');
    if (!short) return T('每一條都過白線了！撐到天黑，越過<b>金線</b>可以多拿一顆星。', 'Every bar is past the white line! Hold on until dark; reach the <b>gold line</b> for another star.');
    return T('白線是天黑前要到的量。', 'The white line is how much you need before dark.');
  }
  function dnaTalk() {
    if (dn.stage === 'denny') return dn.denny === 'nd' ? L(MEET_TEXT.nd.text) + T(' 她是目前知道唯一一個「爸爸媽媽是不同種人類」的第一代混血寶寶。', ' She is the only known first-generation child of two different kinds of human.') : dn.denny ? T('再看看：上面那條是哪一張花紋卡？下面那條呢？', 'Look again: which pattern card matches the top strand? And the bottom?') : T('這是在西伯利亞洞穴找到的一小塊骨頭，科學家叫她「<b>丹妮</b>」。她的兩條 DNA，一條來自媽媽、一條來自爸爸。<b>她的爸爸媽媽是哪兩種人？</b>', 'This is a tiny bone found in a cave in Siberia, and scientists call her “<b>Denny</b>”. One copy of her DNA came from her mum and one from her dad. <b>What kinds of human were her parents?</b>');
    if (dn.stage === 'tree') return dn.showMeet ? L(MEET_TEXT[dn.showMeet].text) : T('很久以前，地球上<b>同時</b>住著好幾種人類。他們相遇的時候，有時候會生寶寶，這叫<b>人類的混血史詩</b>。點三個 <b>?</b>！', 'Long ago, several kinds of human lived on Earth <b>at the same time</b>. When they met, they sometimes had babies together: the <b>great mixing story of humankind</b>. Tap the three <b>?</b>!');
    if (dn.stage === 'done') return T('<b>你是 DNA 幽靈偵探！</b>尼安德塔人和丹尼索瓦人不是我們的祖先，而是<b>遠古親戚</b>：很多人身上帶著他們的一小段 DNA，就像住在身體裡的「幽靈」。', '<b>You are a DNA ghost detective!</b> Neanderthals and Denisovans were not our ancestors but our <b>ancient relatives</b>: many people carry a little of their DNA, like “ghosts” living in our bodies.');
    const g = dn.g, C = M.CASES[g.c], X = CASE_TEXT[C.id];
    if (dn.sub === 'ready') return C.id === 'eu' ? T(`每個人的 DNA 像一條很長的密碼帶。<b>${L(X.name)}</b>（${L(X.from)}）的密碼帶裡，藏著<b>尼安德塔人的幽靈片段</b>！找出跟上面花紋卡<b>一模一樣</b>的兩段。點錯會少一顆愛心。`, `Everyone’s DNA is like a very long code tape. <b>${L(X.name)}</b> (${L(X.from)}) has <b>Neanderthal ghost pieces</b> hidden in hers! Find the two pieces <b>exactly</b> like the pattern card. A wrong tap costs a heart.`)
      : C.id === 'asia' ? T(`<b>${L(X.name)}</b>（${L(X.from)}）：這次有更多「<b>只差一條顏色</b>」的假片段，要仔細比對！`, `<b>${L(X.name)}</b> (${L(X.from)}): this time there are more fake pieces that differ by <b>just one colour</b>. Compare carefully!`)
        : T(`<b>${L(X.name)}</b>（${L(X.from)}）住在海拔 4,000 公尺以上，空氣很稀薄。她的 DNA 裡除了尼安德塔片段，還有一段<b>丹尼索瓦人的 EPAS1</b>，幫她在高山上不容易喘。三段都找出來！`, `<b>${L(X.name)}</b> (${L(X.from)}) lives more than 4,000 metres up, where the air is thin. Besides Neanderthal pieces, her DNA has a <b>Denisovan piece called EPAS1</b> that helps her breathe easily high up. Find all three!`);
    if (dn.sub === 'play') return C.D ? T('找出 <b>2 段尼安德塔</b>和 <b>1 段丹尼索瓦</b>：每一條顏色都要一樣！', 'Find <b>2 Neanderthal</b> pieces and <b>1 Denisovan</b> piece: every colour must match!') : T(`找出 <b>${M.target(g)} 段</b>跟花紋卡一模一樣的片段：四條顏色的<b>順序</b>都要一樣！`, `Find <b>${M.target(g)} pieces</b> exactly like the pattern card: all four colours in the <b>same order</b>!`);
    if (dn.sub === 'fail') return T('沒關係！金色框的就是幽靈片段。<b>從左邊第一條顏色開始，一條一條比</b>，再試一次！', 'No problem! The gold boxes are the ghost pieces. <b>Compare one colour at a time, starting from the left</b>, and try again!');
    return C.epas ? T('<b>找到了！</b>西藏人大多帶著這個 EPAS1 版本，是很久以前從丹尼索瓦人那裡來的，幫助他們適應高山。', '<b>Found it!</b> Most Tibetans carry this version of EPAS1, which came long ago from Denisovans and helps them live high in the mountains.')
      : T(`<b>找到了！</b>100 段裡有 ${M.target(g)} 段，大約 <b>${M.percent(g)}%</b>。非洲以外的人，DNA 裡平均大約有 <b>1–2%</b> 來自尼安德塔人。`, `<b>Found them!</b> ${M.target(g)} pieces out of 100 is about <b>${M.percent(g)}%</b>. People outside Africa carry on average about <b>1–2%</b> Neanderthal DNA.`);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('遠古紀錄卡', 'Ancient record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}。`, `Not yet. ${L(REC[cg.showRec].how)}.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'camp' ? cg.stage === 'play' || cg.stage === 'ready' : dn.stage !== 'done';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'camp') {
      const l = lvNow(), top = unlockedLevel(), st = cg.stage, s = cg.s;
      const star3 = l.nandy ? T('南迪一直有人照顧', 'Nandy was always cared for') : T('火一直沒有變紅', 'The fire never turned red');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🔥 ${T('開始過冬！', 'Start the winter day!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad${l.nandy ? '' : ' two'}">
            <button class="pm" id="wood" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🪵</span><span>${T('加柴', 'Wood')}</span></button>
            <button class="cta strike" id="strike" type="button" ${cg.demo ? 'disabled' : ''}>🪨 ${T('敲骨頭！', 'Strike!')}</button>
            ${l.nandy ? `<button class="pm hold" id="nandy" type="button" ${cg.demo ? 'disabled' : ''}><span class="big" id="nandy-ico">🍖</span><span id="nandy-txt">${T('分給南迪', 'Share')}</span></button>` : ''}
          </div>
          <p class="keys">${T(`鍵盤：空白鍵敲骨頭、← 加柴${l.nandy ? '、→ 分給南迪（暴風雪時按住）' : ''}${l.plantEvery ? '、G 採植物' : ''}${l.tide ? '、S 撿貝類' : ''}${l.tooth ? '、B 剝樹皮／治牙痛' : ''}`, `Keyboard: Space to strike, ← for wood${l.nandy ? ', → to share with Nandy (hold in a blizzard)' : ''}${l.plantEvery ? ', G to pick a plant' : ''}${l.tide ? ', S for shellfish' : ''}${l.tooth ? ', B for bark / treat' : ''}`)}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('撐過這一天了！', 'You survived the day!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 撐到天黑　★ 每一條都過金線　★ ${star3}`, `★ Last until dark　★ Every bar past the gold line　★ ${star3}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：DNA 幽靈偵探 →', 'Next: DNA ghost detective →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((lv, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[lv.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[lv.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startCamp());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('dna'));
      $('#wood')?.addEventListener('click', () => userAct({ type: 'wood' }));
      $('#strike')?.addEventListener('pointerdown', (e) => { e.preventDefault(); userAct({ type: 'strike' }); });
      $('#strike')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); userAct({ type: 'strike' }); } });
      bindHold($('#nandy'), (on) => { cg.hold.btn = on; if (on && !(M.stormOn(cg.s) && !cg.s.shelter)) userAct({ type: 'feed' }); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      void s;
      campKey = ''; updateCamp();
    } else {
      const st = dn.stage, g = dn.g, C = M.CASES[g.c];
      const done = (k) => (dnaDone[k] || 0) > 0;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'case' && dn.sub === 'ready' ? `<button class="cta" id="cgo" type="button">🔍 ${T('開始找幽靈！', 'Start the ghost hunt!')}</button>` : ''}
        ${st === 'case' && dn.sub === 'play' ? `<p class="keys">${T('提示：先找第一條顏色一樣的，再看後面三條。', 'Tip: look for the first colour, then check the other three.')}</p>` : ''}
        ${st === 'case' && dn.sub === 'win' ? `<div class="result win"><div class="head"><span class="big">${C.epas ? '🏔️' : '👻'}</span><h3>${T('找到幽靈片段了！', 'Ghost pieces found!')}<small class="stars">${starsHtml(M.caseStars(g))}</small></h3></div>
            <p class="small">${T(`★ 全部找到　★ 沒有點錯　★ 在 ${M.CASES[g.c].time / 2} 秒內（你用了 ${g.t.toFixed(1)} 秒）`, `★ Find them all　★ No wrong taps　★ Within ${M.CASES[g.c].time / 2} s (you took ${g.t.toFixed(1)} s)`)}</p></div>
          <button class="cta next" id="cnext" type="button">${g.c < M.CASES.length - 1 ? T(`下一位：${L(CASE_TEXT[M.CASES[g.c + 1].id].name)} →`, `Next: ${L(CASE_TEXT[M.CASES[g.c + 1].id].name)} →`) : T('下一步：丹妮的爸爸媽媽 →', 'Next: Denny’s parents →')}</button><button class="ghost" id="cagain" type="button">⟲ ${T('再找一次', 'Search again')}</button>` : ''}
        ${st === 'case' && dn.sub === 'fail' ? `<button class="cta" id="cagain" type="button">🔁 ${T('再找一次', 'Search again')}</button>` : ''}
        ${st === 'denny' ? `<fieldset class="quiz"><legend><i>?</i>${T('丹妮的爸爸媽媽是……', 'Denny’s parents were…')}</legend>
            ${[['sn', T('👻 尼安德塔人＋🧑 智人', '👻 A Neanderthal + 🧑 a Homo sapiens')], ['nd', T('👻 尼安德塔人＋🏔️ 丹尼索瓦人', '👻 A Neanderthal + 🏔️ a Denisovan')], ['dd', T('🏔️ 兩個都是丹尼索瓦人', '🏔️ Both Denisovans')]].map(([v, t]) => `<button type="button" data-denny="${v}" class="${dn.denny === v ? (v === 'nd' ? 'right' : 'wrong') : ''}" ${dn.denny === 'nd' ? 'disabled' : ''}>${t}</button>`).join('')}</fieldset>
          ${dn.denny === 'nd' ? `<button class="cta next" id="totree" type="button">${T('下一步：人類的混血史詩 →', 'Next: the great mixing story →')}</button>` : ''}` : ''}
        ${st === 'tree' ? `<div class="meets">${M.MEETS.map((id) => `<button type="button" data-meet="${id}" class="${dn.meets.includes(id) ? 'got' : ''}" aria-pressed="${dn.showMeet === id}"><span class="big">${dn.meets.includes(id) ? MEET_TEXT[id].ico : '❔'}</span><span>${L(MEET_TEXT[id].name)}</span></button>`).join('')}</div>` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🕵️</span><b>${T('DNA 幽靈偵探', 'DNA ghost detective')}</b><span>${T('三個相遇點都點亮了！', 'All three meetings found!')}</span></div>
          <p class="fact">🎧 ${T(`史前人吃什麼、DNA 裡的遠古幽靈，聽 <a href="${S37}">SP.37〈破解史前人的冰箱〉</a>。`, `What did prehistoric people eat, and what are the ancient ghosts in our DNA? Listen to <a href="${S37}">SP.37 “Cracking the prehistoric fridge”</a>.`)}</p>
          <button class="ghost" id="dnaagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          ${M.CASES.map((c2, i) => `<li class="${done('c' + i) ? 'done' : ''}">${CASE_TEXT[c2.id].ico} ${i === 2 ? T('找出卓瑪的丹尼索瓦 EPAS1', 'Find Drolma’s Denisovan EPAS1') : T(`找出${L(CASE_TEXT[c2.id].name)}的尼安德塔片段`, `Find ${L(CASE_TEXT[c2.id].name)}’s Neanderthal pieces`)}<em><small class="stars">${starsHtml(dnaDone['c' + i] || 0)}</small></em></li>`).join('')}
          <li class="${done('denny') ? 'done' : ''}">👧 ${T('猜出丹妮的爸爸媽媽', 'Work out Denny’s parents')}</li>
          <li class="${done('tree') ? 'done' : ''}">🌳 ${T('點亮人類混血史詩的三個相遇點', 'Light up the three meetings in the mixing story')}<em>${st === 'tree' || st === 'done' ? dn.meets.length : done('tree') ? 3 : 0} / 3</em></li>
        </ul>
        <p class="fact small">🎧 ${T(`這一頁來自 <a href="${S37}">SP.37〈破解史前人的冰箱！你的 DNA 裡住著遠古幽靈？〉</a>`, `This page goes with <a href="${S37}">SP.37 “Cracking the prehistoric fridge! Are ancient ghosts living in your DNA?”</a>`)}</p>`;
      $('#cgo')?.addEventListener('click', startCase);
      $('#cnext')?.addEventListener('click', nextCase);
      $('#cagain')?.addEventListener('click', () => { resetCase(); startCase(); });
      $('#totree')?.addEventListener('click', toTree);
      $('#dnaagain')?.addEventListener('click', () => { dn.stage = 'case'; resetCase(0); renderPanel(); });
      panel.querySelectorAll('[data-denny]').forEach((b) => { b.onclick = () => pickDenny(b.dataset.denny); });
      panel.querySelectorAll('[data-meet]').forEach((b) => { b.onclick = () => tapMeet(b.dataset.meet); });
      dnaKey = ''; updateDna();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let campKey = '', dnaKey = '';
  function updateCamp() {
    if (tab !== 'camp' || !$('#talk')) return;
    const s = cg.s, talk = campTalk(), storm = M.stormOn(s) && !s.shelter;
    const key = `${talk}|${storm}|${s.fire < 30}|${M.helping(s)}|${cg.stage}|${lang}`;
    if (key === campKey) return; campKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#wood')?.classList.toggle('alert', s.fire < 30);
    const nb = $('#nandy');
    if (nb) { $('#nandy-ico').textContent = storm ? '🤝' : '🍖'; $('#nandy-txt').textContent = storm ? T('按住扶他', 'Hold: help') : T('分給南迪', 'Share'); nb.classList.toggle('alert', storm || !M.helping(s)); }
    canvas?.setAttribute('aria-label', T(`冰河營地，${L(LEVEL_TEXT[lvNow().id].name)}。火 ${Math.round(s.fire)}，${M.bars(cg.lv).map((k) => `${L(BAR[k].name)} ${Math.round(s.food[k])}／${lvNow().need[k]}`).join('，')}。`, `Ice-age camp, ${L(LEVEL_TEXT[lvNow().id].name)}. Fire ${Math.round(s.fire)}; ${M.bars(cg.lv).map((k) => `${L(BAR[k].name)} ${Math.round(s.food[k])} of ${lvNow().need[k]}`).join('; ')}.`));
  }
  function updateDna() {
    if (tab !== 'dna' || !$('#talk')) return;
    const talk = dnaTalk(), key = `${talk}|${lang}`;
    if (key === dnaKey) return; dnaKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', dn.stage === 'case' ? T('DNA 帶：100 段，每段 4 條顏色。', 'A DNA tape of 100 pieces, each with 4 colours.') : dn.stage === 'denny' ? T('丹妮的兩條 DNA。', 'Denny’s two copies of DNA.') : T('智人、尼安德塔人和丹尼索瓦人的家族樹。', 'Family tree of Homo sapiens, Neanderthals and Denisovans.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetCamp();
    tab = next; setWind(0); $('#float').replaceChildren(); parts.length = 0;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · SP.37 · ${T('溫柔的遠古親戚', 'Our gentle ancient relatives')}</p>
          <h1>${T('尼安德塔家族的<em>冬天</em>', 'A Neanderthal family’s <em>winter</em>')}</h1>
          <p class="sub">${T('冰河時期的冬天又冷又長。敲骨頭、採植物、撿貝類、顧好營火，還要照顧受傷的夥伴南迪：他不能打獵，卻讓整個家族更強！', 'Ice Age winters were long and cold. Crack bones, gather plants and shellfish, keep the fire going, and look after your injured friend Nandy: he cannot hunt, but he makes the whole family stronger!')}</p>
          <p class="safety" role="note">⚠️ ${T('生火、敲石頭和骨頭都很危險，<b>小朋友不要自己做</b>；野外的植物、菇和樹皮可能有毒，<b>千萬不要自己採來吃</b>。', 'Fires and smashing stones or bones are dangerous: <b>kids must not try them alone</b>. Wild plants, mushrooms and bark can be poisonous: <b>never pick and eat them yourself</b>.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="camp" aria-selected="${tab === 'camp'}"><span class="n">1</span><span class="t">🔥 ${T('冰河營地', 'Ice-age camp')}<small>${T('撐過冬天、照顧南迪', 'Survive winter, care for Nandy')}</small></span></button>
          <button type="button" role="tab" data-tab="dna" aria-selected="${tab === 'dna'}"><span class="n">2</span><span class="t">👻 ${T('DNA 幽靈偵探', 'DNA ghost detective')}<small>${T('找出身體裡的遠古親戚', 'Find ancient relatives in DNA')}</small></span></button>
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
          <h2>${T('尼安德塔人的三個祕密', 'Three secrets of the Neanderthals')}</h2>
          <div class="steps">
            <article><div class="ico">🤝</div><h3>${T('照顧受傷的夥伴', 'Caring for the injured')}</h3><p>${T('伊拉克沙尼達爾洞穴的「<b>沙尼達爾 1 號</b>」頭、手、腳都受過重傷，一隻眼睛可能看不見，傷口卻全都癒合了，還活了很多年。科學家認為一定有夥伴照顧他。<b>同理心</b>也是活下去的力量。', '“<b>Shanidar 1</b>” from Shanidar Cave in Iraq had badly injured his head, arm and leg, and one eye was probably blind, yet every wound healed and he lived for many more years. Scientists think companions must have cared for him. <b>Empathy</b> helps a group survive too.')}</p></article>
            <article><div class="ico">🦷</div><h3>${T('牙結石裡的菜單', 'A menu in their tartar')}</h3><p>${T('尼安德塔人不是只吃肉。他們敲開骨頭吃<b>骨髓</b>、熬骨頭油脂；牙結石裡有<b>煮過的植物</b>澱粉；海邊的人吃<b>貝類和螃蟹</b>；有人牙結石裡還有<b>楊樹</b>和<b>青黴菌</b>，是不是拿來當藥還在討論。', 'Neanderthals did not eat only meat. They cracked bones for <b>marrow</b> and rendered bone fat; their tartar holds starch from <b>cooked plants</b>; those by the sea ate <b>shellfish and crabs</b>; and one had <b>poplar</b> and <b>Penicillium mould</b> in his tartar (whether as medicine is still debated).')}</p></article>
            <article><div class="ico">👻</div><h3>${T('DNA 裡的遠古親戚', 'Ancient relatives in our DNA')}</h3><p>${T(`尼安德塔人和丹尼索瓦人是我們的<b>遠古親戚</b>，曾經和智人同時住在地球上，還生了寶寶。非洲以外的人，DNA 平均大約 <b>1–2%</b> 來自尼安德塔人；西藏人的 <b>EPAS1</b> 來自丹尼索瓦人。<a href="${S37}">SP.37 有更多故事</a>。`, `Neanderthals and Denisovans are our <b>ancient relatives</b>. They lived on Earth at the same time as Homo sapiens, and had babies with them. People outside Africa carry on average about <b>1–2%</b> Neanderthal DNA, and Tibetans’ <b>EPAS1</b> came from Denisovans. <a href="${S37}">SP.37 has more of the story</a>.`)}</p></article>
          </div>
          <p class="more">${T('節目裡的「將近 50 萬年前的史前豪宅」：2023 年科學家在非洲尚比亞的卡蘭博瀑布，找到至少 47.6 萬年前、用切出凹口的木頭搭起來的結構，是目前知道最古老的木頭結構。不過那裡沒有找到人骨，<b>不知道是哪一種人蓋的</b>，也不是尼安德塔人（他們住在歐洲和西亞）。', 'The “prehistoric mansion from nearly 500,000 years ago” in the episode: in 2023 scientists reported a structure of logs joined by a cut notch at Kalambo Falls in Zambia, at least 476,000 years old and the oldest known wooden structure. No human bones were found there, so <b>nobody knows which kind of human built it</b>, but it was not Neanderthals, who lived in Europe and western Asia.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》人類演化特輯：SP.36 講溫柔的尼安德塔人怎麼照顧受傷的夥伴，SP.37 打開史前人的「冰箱」、找出住在 DNA 裡的遠古幽靈。', 'This experiment game goes with the Science Good Listen human evolution specials: SP.36 is about how gentle Neanderthals cared for injured friends, and SP.37 opens the prehistoric “fridge” and finds the ancient ghosts living in our DNA.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽 SP.36', 'Listen to SP.36 on Universe Island')}</a><a class="link-btn alt" href="${S37}">🎧 SP.37 ${T('〈破解史前人的冰箱〉', '“Cracking the prehistoric fridge”')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); campKey = ''; dnaKey = '';
    canvas.style.touchAction = 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) setWind(0); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      ac();
      if (tab === 'camp') { campTap(x, y); if (cg.hold.cv) { try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } } }
      else dnaTap(x, y);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.hold.cv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .meets')) return;
    if (tab !== 'camp') { if (dn.stage === 'case' && dn.sub === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startCase(); e.preventDefault(); } return; }
    if (cg.stage === 'play' && !cg.demo) {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      const s = cg.s, k = e.key.toLowerCase();
      if (e.key === ' ' || k === 'arrowup' || k === 'w') { if (!e.repeat) doAct({ type: 'strike' }); e.preventDefault(); }
      else if (k === 'arrowleft' || k === 'a' || k === 'f') { if (!e.repeat) doAct({ type: 'wood' }); e.preventDefault(); }
      else if (k === 'arrowright' || k === 'd' || k === 'n') { if (!e.repeat) { if (M.stormOn(s) && !s.shelter) cg.hold.key = true; else doAct({ type: 'feed' }); } e.preventDefault(); }
      else if (k === 'g' && !e.repeat) { const p = s.plants.find((x) => !x.decoy) || s.plants[0]; if (p) doAct({ type: 'plant', slot: p.slot }); }
      else if (k === 's' && !e.repeat) { const p = s.shells[0]; doAct({ type: 'shell', slot: p ? p.slot : -1 }); }
      else if (k === 'b' && !e.repeat) doAct({ type: s.bark ? 'treat' : 'bark' });
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startCamp(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); if (k === 'arrowright' || k === 'd' || k === 'n') cg.hold.key = false; });
  window.addEventListener('blur', () => { cg.hold = { btn: false, cv: false, key: false }; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (shake > 0) ctx.translate(rnd(-5, 5) * shake * 2, rnd(-5, 5) * shake * 2);
      stepParts(dt);
      if (tab === 'camp') { stepCamp(dt); drawCamp(dt); } else { stepDna(dt); drawDna(dt); }
    }
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetCamp(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__neanderkin = { cg, dn, M, startCamp, retry, demo, doAct, selectLevel, setTab, tapCase, startCase, nextCase, resetCase, pickDenny, toTree, tapMeet, play(i) { if (i !== undefined) cg.lv = i; resetCamp(); cg.auto = true; startCamp(); cg.auto = false; }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
