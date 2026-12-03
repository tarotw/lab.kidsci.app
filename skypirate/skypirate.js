'use strict';
// 天空海盜軍艦鳥和森林 DJ 琴鳥——當軍艦鳥在海上空中搶魚、乘熱氣流、邊飛邊打盹（天空海盜），
// 再幫琴鳥把森林裡的聲音記下來、照順序表演給母鳥聽（森林 DJ）。規則和數字來自 skypirate-model.js。
(() => {
  const C = window.CONFIG, M = window.SkypirateModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'sky';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const mobile = () => matchMedia('(max-width: 860px)').matches;

  // ---------- 文字：天空海盜 ----------
  const LEVEL_TEXT = {
    pirate: { ico: '🏴‍☠️', name: ['空中搶劫', 'Mid-air robbery'], short: ['搶魚', 'Rob'] },
    flyfish: { ico: '🐟', name: ['飛魚跳出來', 'Flying fish leap'], short: ['飛魚', 'Flyfish'] },
    gap: { ico: '☁️', name: ['沒有雲的大海', 'A sea with no clouds'], short: ['無雲', 'No cloud'] },
    nap: { ico: '😴', name: ['邊飛邊睡', 'Sleep on the wing'], short: ['打盹', 'Nap'] },
    trek: { ico: '🧭', name: ['十天海上長征', 'Ten days at sea'], short: ['長征', 'Trek'] },
  };
  const READY = {
    pirate: ['你是一隻<b>軍艦鳥</b>！羽毛<b>不防水</b>，碰到海就飛不起來。前面的鰹鳥叼著魚：<b>按住俯衝</b>，從後面追上牠，牠會嚇得把魚吐出來，<b>在魚掉進海裡之前接住</b>！', 'You are a <b>frigatebird</b>! Your feathers are <b>not waterproof</b>, so touching the sea means you can’t take off again. The booby ahead has a fish: <b>hold Dive</b>, chase it from behind, and it will cough up the fish in fright. <b>Catch it before it hits the water!</b>'],
    flyfish: ['看到海裡的黑影了嗎？是<b>鮪魚</b>在追魚！<b>飛魚</b>會跳出水面朝你滑過來。先降低，在牠們掉回海裡前接住，接完<b>拍翅膀</b>拉起來。', 'See the dark shapes in the sea? <b>Tuna</b> are hunting! <b>Flying fish</b> will leap out and glide towards you. Get low first, catch them before they drop back, then <b>flap</b> to climb away.'],
    gap: ['前面有一大片<b>沒有雲</b>的海，就沒有熱氣流可以爬升。先在雲下面<b>繞圈圈爬到最高</b>，再一路滑過去。拍翅膀很累，要省著用！', 'Ahead is a big stretch of sea with <b>no clouds</b>, so no rising air to climb in. First <b>circle up as high as you can</b> under a cloud, then glide across. Flapping is tiring, so save it!'],
    nap: ['飛了好久，<b>好睏</b>！軍艦鳥可以<b>讓一半的大腦睡覺</b>，另一半看路。飛進<b>雲下面的熱氣流</b>再按「打個盹」，邊繞圈爬升邊睡。', 'You have been flying for ages and you are <b>sleepy</b>! A frigatebird can <b>let half its brain sleep</b> while the other half watches the way. Fly into the <b>rising air under a cloud</b>, then press “Nap” to sleep while you circle up.'],
    trek: ['最後一關：<b>海上第 1 天到第 10 天</b>，一次都不能落地！要搶到 6 條魚、在熱氣流裡打盹，平安飛回小島。島上有人在等你……', 'Last level: <b>days 1 to 10 at sea</b>, without landing once! Grab 6 fish, nap in rising air, and make it back to the island. Someone is waiting for you there…'],
  };
  const FAIL = {
    splash: ['<b>掉進海裡了！</b>軍艦鳥的羽毛不防水，一泡濕就很難再飛起來。', '<b>Splash!</b> A frigatebird’s feathers are not waterproof. Once they are soaked, it can hardly take off again.'],
    weak: ['<b>沒力氣了！</b>一直拍翅膀很累，又沒吃到魚，只好慢慢往下掉。', '<b>Out of energy!</b> Flapping is tiring, and with no fish to eat you sank lower and lower.'],
    doze: ['<b>睏到睡著了！</b>兩邊的大腦一起睡著，一直往下掉，撞進海裡。', '<b>You fell asleep!</b> Both halves of the brain dozed off together and you dropped into the sea.'],
    napsea: ['<b>打盹的地方不對！</b>沒有熱氣流托著，邊睡邊往下掉。', '<b>Wrong place for a nap!</b> With no rising air to hold you up, you sank while you slept.'],
    hungry: ['<b>到島上了，可是魚不夠！</b>肚子還是空空的。', '<b>You reached the island, but not enough fish!</b> Your tummy is still empty.'],
  };
  const FIX = {
    splash: ['改進：魚在低處時，<b>俯衝到一半就放開</b>；海面變紅時馬上<b>拍翅膀</b>拉起來。', 'Fix: when the fish is low, <b>let go of Dive halfway</b>, and <b>flap</b> straight away when the sea glows red.'],
    weak: ['改進：用<b>雲下面的熱氣流</b>爬升，一點力氣都不花；力氣留給搶魚。', 'Fix: climb in the <b>rising air under the clouds</b>, which costs no energy at all. Save your strength for robbing.'],
    doze: ['改進：「睏」的條快滿之前，<b>飛到雲下面打個盹</b>。', 'Fix: before the sleepy bar fills up, <b>fly under a cloud and take a nap</b>.'],
    napsea: ['改進：先飛進<b>雲下面的熱氣流</b>，再按「打個盹」。', 'Fix: fly into the <b>rising air under a cloud</b> first, then press “Nap”.'],
    hungry: ['改進：追到鰹鳥<b>後面一點點、高度差不多</b>，牠就會把魚吐出來。', 'Fix: get <b>just behind the booby at about the same height</b> and it will cough up its fish.'],
  };
  const WIN = {
    pirate: ['<b>搶到了！</b>軍艦鳥不會潛水，也不能落在海上，所以常常追著鰹鳥，逼牠們把魚吐出來、在空中接住。', '<b>Got it!</b> A frigatebird can’t dive or land on the sea, so it often chases boobies until they cough up their fish, then catches it in mid-air.'],
    flyfish: ['<b>漂亮！</b>鮪魚和海豚從下面追，飛魚跳出水面逃命，軍艦鳥就在空中接住。', '<b>Beautiful!</b> Tuna and dolphins chase from below, flying fish leap out to escape, and the frigatebird catches them in the air.'],
    gap: ['<b>飛過去了！</b>軍艦鳥在雲下面繞圈爬升，再一路滑翔，幾乎不用拍翅膀。', '<b>You made it across!</b> A frigatebird circles up under a cloud, then glides on and on, hardly flapping at all.'],
    nap: ['<b>邊飛邊睡成功！</b>科學家發現，軍艦鳥多半在上升氣流裡繞圈時打盹，常常一次只睡半邊大腦。', '<b>Slept on the wing!</b> Scientists found frigatebirds nap mostly while circling in rising air, often with just half of the brain asleep.'],
    trek: ['<b>十天，一次都沒落地！</b>真的軍艦鳥在海上飛的時候，一天大約只睡 42 分鐘。回到島上，公鳥把紅色喉囊吹成大氣球，咚咚咚地求偶！', '<b>Ten days without landing once!</b> Real frigatebirds sleep only about 42 minutes a day while flying over the sea. Back on the island, the male blows up his red throat pouch like a balloon and drums to court a mate!'],
  };
  // ---------- 收集卡 ----------
  const CARD = {
    steal: { ico: '🏴‍☠️', name: ['空中海盜', 'Sky pirate'], how: ['搶到一條魚', 'Rob a fish'], text: ['軍艦鳥會追著鰹鳥等海鳥，逼牠們把吃下去的魚吐出來，再在空中接住。科學家叫這種行為「偷竊寄生」。不過牠們也會自己抓魚。', 'Frigatebirds chase boobies and other seabirds until they cough up their fish, then catch it in mid-air. Scientists call this “kleptoparasitism”. They also catch plenty of fish themselves.'] },
    cloud: { ico: '☁️', name: ['雲下電梯', 'Cloud elevator'], how: ['在熱氣流裡爬到雲底', 'Ride rising air to the cloud base'], text: ['溫暖的海面讓空氣往上升，形成積雲。軍艦鳥在雲下面繞圈爬升，再一路滑翔，一天可以飛大約 420 公里，有的一飛兩個月不落地。', 'Warm sea makes air rise and form cumulus clouds. A frigatebird circles up underneath, then glides on, covering about 420 km a day; some stay in the air for two months without landing.'] },
    flyfish: { ico: '🐟', name: ['接住飛魚', 'Flying fish catch'], how: ['接住一條飛魚', 'Catch a flying fish'], text: ['飛魚被鮪魚、海豚追的時候會跳出水面滑翔。軍艦鳥常常跟著這些大魚，在空中把飛魚接走。', 'When tuna or dolphins chase them, flying fish leap out and glide. Frigatebirds often follow these big hunters and snatch the flying fish out of the air.'] },
    splash: { ico: '💦', name: ['海上的旱鴨子', 'A seabird that can’t swim'], how: ['掉進海裡一次', 'Fall in the sea once'], text: ['軍艦鳥是海鳥，羽毛卻不防水，腳也不適合從水面起飛。濕透了很危險，所以牠們不會停在海面上休息。', 'Frigatebirds are seabirds, but their feathers are not waterproof and their feet are no good for taking off from water. Getting soaked is dangerous, so they never rest on the sea.'] },
    nap: { ico: '😴', name: ['半腦打盹', 'Half-brain nap'], how: ['在熱氣流裡打一個盹', 'Nap in rising air'], text: ['2016 年科學家記錄軍艦鳥的腦波：在海上連飛好幾天時，一天大約只睡 42 分鐘，一次大約 12 秒，多半只睡半邊大腦，醒著那一半連著的眼睛看著前面。', 'In 2016 scientists recorded frigatebird brainwaves: flying over the sea for days, they slept only about 42 minutes a day, roughly 12 seconds at a time, usually with half the brain, keeping the eye linked to the awake half looking ahead.'] },
    pouch: { ico: '🎈', name: ['紅色大氣球', 'The red balloon'], how: ['過第 5 關', 'Clear level 5'], text: ['求偶季節，公軍艦鳥把喉嚨的紅色喉囊吹成像愛心的大氣球，再用嘴巴敲出咚咚的鼓聲。母鳥從天上飛過時，牠們表演得更賣力！', 'In the breeding season a male frigatebird blows up his red throat pouch into a huge heart-shaped balloon and drums on it with his bill. When a female flies over, the show gets even wilder!'] },
    lyre: { ico: '🎶', name: ['森林 DJ', 'Forest DJ'], how: ['完成森林 DJ 第 5 首歌', 'Finish song 5 in Forest DJ'], text: ['琴鳥大多模仿別種鳥的叫聲，連小鳥拍翅膀的聲音都學。模仿電鋸、相機的有名例子，多半是住在人類附近的琴鳥。', 'Lyrebirds mostly copy other birds, even the sound of small birds’ wingbeats. The famous chainsaw and camera copies mostly come from lyrebirds living near people.'] },
  };
  const CARD_IDS = ['steal', 'cloud', 'flyfish', 'splash', 'nap', 'pouch', 'lyre'];

  // ---------- 文字：森林 DJ ----------
  const SND = {
    kooka: { ico: '🐦', name: ['笑翠鳥', 'Kookaburra'], at: [-372, -168] },
    whip: { ico: '🐤', name: ['鞭鳥', 'Whipbird'], at: [-392, 92] },
    bell: { ico: '🔔', name: ['鈴鐺鳥', 'Bellbird'], at: [-150, -238] },
    camera: { ico: '📷', name: ['相機快門', 'Camera'], at: [395, 40] },
    saw: { ico: '🪚', name: ['電鋸', 'Chainsaw'], at: [345, -175] },
    car: { ico: '🚨', name: ['汽車警報', 'Car alarm'], at: [150, -238] },
    alarm: { ico: '🐦🐦', name: ['鳥群警報', 'Flock alarm'], at: [0, 0] },
  };
  const DJ_FAIL = {
    left: ['<b>母鳥走掉了！</b>她想離開的時候，你沒有及時放出「鳥群警報」。', '<b>She left!</b> When she tried to go, you didn’t play the “flock alarm” in time.'],
    wrong: ['<b>唱錯太多次，母鳥覺得無聊，走掉了。</b>', '<b>Too many wrong notes. She got bored and wandered off.</b>'],
  };

  // ---------- 狀態 ----------
  let cards = load('kidsci-skypirate-cards', []).filter((k) => CARD[k]);
  let cleared = load('kidsci-skypirate-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let djDone = load('kidsci-skypirate-dj', []).filter((i) => Number.isInteger(i) && M.ROUNDS[i]);
  const fl = { lv: 0, s: M.start(0), stage: 'ready', tries: 1, fails: 0, demo: false, auto: false, held: { btn: false, cv: false, key: false }, flapQ: false, napQ: false, endT: 0, acc: 0, fresh: null, showCard: null, lastIn: { dive: false }, warnT: 0, pouch: 0, perch: null };
  const dj = { r: 0, stage: 'ready', song: [], pos: 0, play: -1, playT: 0, mistakes: 0, lit: null, litT: 0, birdT: 0, birdSnd: null, female: 0, leaveT: -1, leaving: false, stopped: false, freezeT: 0, result: null, endT: 0, hearts: 0, sung: 0 };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  const unlockedRound = () => Math.min(M.ROUNDS.length - 1, djDone.length ? Math.max(...djDone) + 1 : 0);
  function unlock(id) {
    if (cards.includes(id)) return false;
    cards.push(id); fl.fresh = id; save('kidsci-skypirate-cards', cards);
    floatText(`${CARD[id].ico} ${T('新卡片！', 'New card!')}`, 0, -420, true);
    refreshDex();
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
  // ---------- 琴鳥會學的聲音（都用 WebAudio 合成，沒有外部檔案） ----------
  function osc(type, f, dur, gain, delay = 0, fEnd = f, lfoF = 0, lfoD = 0) {
    const a = ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f, t); if (fEnd !== f) o.frequency.linearRampToValueAtTime(fEnd, t + dur);
    if (lfoF) { const l = a.createOscillator(), d = a.createGain(); l.frequency.value = lfoF; d.gain.value = lfoD; l.connect(d).connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.setValueAtTime(gain, t + Math.max(0.02, dur - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  const SYNTH = {
    // 笑翠鳥：一串「呵呵哈哈」越笑越高
    kooka() { for (let i = 0; i < 8; i++) { const f = 520 + (i % 2) * 260 + i * 45; tone('square', f, f * 0.75, 0.08, 0.05, i * 0.075); } },
    // 鞭鳥：拉長的口哨，最後「啪」一聲像甩鞭子
    whip() { osc('sine', 1300, 0.36, 0.12, 0, 1650); osc('sine', 2200, 0.06, 0.16, 0.38, 7200); burst('highpass', 5000, 3000, 0.05, 0.22, 0.4, 0.8); },
    // 鈴鐺鳥：清脆的「叮」
    bell() { for (const d of [0, 0.26]) { tone('sine', 2750, 2700, 0.32, 0.12, d); tone('sine', 5500, 5400, 0.12, 0.03, d); } },
    // 相機快門：喀嚓、捲片
    camera() { burst('highpass', 3800, 2400, 0.03, 0.4, 0); burst('highpass', 3000, 1800, 0.04, 0.36, 0.11); osc('sawtooth', 220, 0.28, 0.03, 0.2, 420); },
    // 電鋸：嗡嗡的鋸齒波，忽大忽小
    saw() { osc('sawtooth', 105, 0.62, 0.11, 0, 140, 22, 28); burst('bandpass', 1400, 1100, 0.62, 0.12, 0, 2.5); },
    // 汽車警報：兩個音一高一低
    car() { for (let i = 0; i < 5; i++) osc('square', i % 2 ? 960 : 700, 0.11, 0.05, i * 0.12); },
    // 鳥群警報：好幾種小鳥一起「有危險！」，還有拍翅膀的聲音
    alarm() { for (let i = 0; i < 12; i++) tone('triangle', rnd(3200, 5200), rnd(2600, 4200), 0.05, 0.06, i * 0.06 + rnd(0.02)); for (let i = 0; i < 9; i++) burst('bandpass', 520, 380, 0.04, 0.16, i * 0.085, 1.2); },
  };
  function playSound(id) { if (SYNTH[id]) try { SYNTH[id](); } catch { /* 沒有聲音也沒關係 */ } }
  function drum() { for (let i = 0; i < 4; i++) { tone('sine', 120, 70, 0.16, 0.36, i * 0.17); burst('lowpass', 300, 90, 0.08, 0.12, i * 0.17); } }
  function splashSnd(big = 1) { burst('bandpass', 1100, 220, 0.5 * big, 0.3 * big, 0, 0.9); burst('lowpass', 700, 120, 0.7 * big, 0.25 * big, 0.04); }
  function windSnd(level) { setRoar(level, 520, 0.4); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  // 天空海盜：畫面座標往下是正的，高度 h 往上是正的，所以畫的時候用 y = -h；鏡頭跟著軍艦鳥往右
  const VIEW = { sky: { x0: -250, x1: 650, y0: -705, y1: 70 }, dj: { x0: -500, x1: 500, y0: -330, y1: 330 } };
  const view = { ...VIEW.sky };
  let cam = { s: 1, ox: 0, oy: 0 }, camX = 0;
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wy = (py) => (py - cam.oy) / cam.s;
  const wx = (px) => (px - cam.ox) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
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
  /** 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開，不會疊在一起。 */
  const floats = [];
  function floatText(text, x, y, screenY = false) {
    const box = $('#float'); if (!box || !cw) return;
    const now = performance.now();
    for (let i = floats.length - 1; i >= 0; i--) if (now - floats[i].t > 1500 || !floats[i].el.isConnected) floats.splice(i, 1);
    const same = floats.find((f) => f.text === text);
    if (same) { same.el.style.animation = 'none'; void same.el.offsetWidth; same.el.style.animation = ''; same.t = now; return; }
    const el = document.createElement('span');
    el.textContent = text;
    const top = screenY ? ch * 0.3 : sy(y);
    el.style.left = `${clamp(screenY ? cw / 2 : sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(top + floats.length * 44, 64, ch - 40)}px`;
    box.append(el); floats.push({ text, el, t: now });
    setTimeout(() => { el.remove(); const k = floats.findIndex((f) => f.el === el); if (k >= 0) floats.splice(k, 1); }, 1600);
  }

  // ---------- 粒子：水花、閃光、彩帶、羽毛 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'drop') p.vy += 420 * dt;
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
      else if (p.kind === 'zz' || p.kind === 'note') { p.vy -= 10 * dt; }
      else if (p.kind === 'leaf') { p.vy += 60 * dt; p.vx *= 1 - dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'drop') { ctx.fillStyle = 'rgba(210,240,255,.95)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * a + 0.5, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'zz' || p.kind === 'note') { ctx.font = `800 ${p.r}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = p.col || '#dfe8ff'; ctx.fillText(p.kind === 'zz' ? 'z' : p.col === '#ffd34d' ? '♫' : '♪', p.x, p.y); }
      else if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
  }
  function splashAt(x, y, n = 26, big = 1) { for (let i = 0; i < n; i++) puff(x + rnd(-14, 14), y, rnd(-110, 110) * big, rnd(-300, -90) * big, 'drop', rnd(2, 4.5), rnd(0.6, 1.1)); }
  function sparkle(x, y, col) { for (let i = 0; i < 18; i++) { const a = rnd(6.28), v = rnd(60, 190); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.35, 0.7), col); } }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#ff5a5a'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 300); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }

  // ---------- 玩法一：天空海盜 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(fl.lv);
  function resetFlight() {
    Object.assign(fl, { s: M.start(fl.lv), stage: 'ready', demo: false, auto: false, endT: 0, acc: 0, flapQ: false, napQ: false, warnT: 0, pouch: 0, perch: null, showCard: fl.showCard });
    fl.held = { btn: false, cv: false, key: false };
    parts.length = 0; camX = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || fl.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); fl.lv = i; fl.tries = 1; fl.fails = 0; fl.showCard = null; resetFlight(); pop(560, 0.1); renderPanel();
  }
  function startFlight(demo = false) {
    if (fl.stage === 'fly') return;
    ac(); if (fl.stage !== 'ready') resetFlight();
    fl.demo = !!demo; fl.stage = 'fly'; fl.showCard = null;
    tone('sine', 380, 760, 0.3, 0.1); renderPanel();
    if (mobile()) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (fl.stage === 'fly') return; fl.tries++; resetFlight(); startFlight(); }
  function demo() { if (fl.stage === 'fly') return; resetFlight(); startFlight(true); }
  function flap() { if (fl.stage !== 'fly' || fl.demo) return; ac(); fl.flapQ = true; }
  function nap() { if (fl.stage !== 'fly' || fl.demo || !lvNow().sleep) return; ac(); fl.napQ = true; }
  function finish(r) {
    const lv = lvNow(); fl.endT = 0; stopRoar();
    fl.held = { btn: false, cv: false, key: false };
    if (r === 'ok') {
      fl.stage = 'win'; fl.perch = { x0: fl.s.x, h0: fl.s.h };
      ding(); setTimeout(() => ding(), 240);
      floatText(T('到家了！', 'Home!'), 0, 0, true);
      if (!fl.demo) {
        if (!cleared.includes(fl.lv)) { cleared.push(fl.lv); save('kidsci-skypirate-levels', cleared); }
        if (lv.id === 'trek') unlock('pouch');
      }
    } else {
      fl.stage = 'fail'; if (!fl.demo) fl.fails++;
      if (r === 'hungry') { fl.perch = { x0: fl.s.x, h0: fl.s.h }; tone('sine', 420, 220, 0.5, 0.14); }
      else { splashAt(fl.s.x, 0, 46, 1.3); splashSnd(1.2); if (!reduce) shake = 0.5; try { if (!reduce) navigator.vibrate?.([120, 60, 160]); } catch { /* 沒有震動也沒關係 */ } if (!fl.demo) unlock('splash'); }
    }
    renderPanel();
  }
  function handle(e) {
    const s = fl.s, y = (h) => -h;
    switch (e.type) {
      case 'drop': tone('sawtooth', 380, 160, 0.22, 0.07); floatText(T('吐出來了！', 'Coughed it up!'), e.x, y(e.h) - 40); break;
      case 'catch':
        ding(); sparkle(e.x, y(e.h), e.kind === 'fly' ? '#9fe3ff' : '#fff3b0');
        floatText(`+1 🐟`, e.x, y(e.h) - 50);
        if (!fl.demo) unlock(e.kind === 'fly' ? 'flyfish' : 'steal');
        break;
      case 'lost': splashAt(e.x, 0, 10, 0.5); burst('bandpass', 1400, 400, 0.25, 0.1); floatText(T('掉進海裡了', 'Lost in the sea'), e.x, -120); break;
      case 'flap': burst('lowpass', 900, 300, 0.22, 0.2); tone('sine', 180, 120, 0.15, 0.08); break;
      case 'nap': tone('sine', 520, 330, 0.5, 0.08); floatText(e.good ? T('😴 一半大腦睡覺', '😴 Half-brain nap') : T('😴 沒有熱氣流…', '😴 No rising air…'), s.x, y(s.h) - 70); if (e.good && !fl.demo) unlock('nap'); break;
      case 'doze': tone('sine', 300, 120, 0.8, 0.14); floatText(T('睡著了！', 'Fell asleep!'), s.x, y(s.h) - 70); break;
      case 'wake': pop(700, 0.06); break;
      case 'flee': splashAt(e.x, 0, 12, 0.6); burst('bandpass', 1200, 300, 0.3, 0.12); break;
      case 'tuna': floatText(T('飛魚跳出來了！', 'Flying fish!'), e.x - 200, -170); burst('bandpass', 900, 250, 0.4, 0.12); break;
      case 'end': finish(e.result); break;
      default: break;
    }
  }
  function stepSky(dt) {
    stepParts(dt);
    fl.endT += dt;
    const lv = lvNow();
    if (fl.stage === 'fly') {
      fl.acc += dt;
      let first = true;
      while (fl.acc >= DT && fl.stage === 'fly') {
        fl.acc -= DT;
        let inp;
        if (fl.demo || fl.auto) inp = M.autopilot(fl.s, lv);
        else { inp = { dive: fl.held.btn || fl.held.cv || fl.held.key, flap: first && fl.flapQ, nap: first && fl.napQ }; }
        if (first) { fl.flapQ = false; fl.napQ = false; first = false; }
        fl.lastIn = inp;
        fl.s = M.step(fl.s, inp, DT, lv);
        for (const e of fl.s.events) handle(e);
      }
      const s = fl.s;
      if (fl.stage === 'fly') {
        if (!fl.demo && s.circling && s.h >= M.CEIL - 10) unlock('cloud');
        if (s.h < 70 && s.vh < -8) { if (fl.warnT <= 0) { tone('square', 880, 860, 0.08, 0.05); fl.warnT = 0.45; } }
        fl.warnT -= dt;
        if (s.nap > 0 && Math.random() < dt * 3) puff(s.x + 20, -s.h - 30, rnd(5, 18), -20, 'zz', rnd(12, 18), 1.4, '#dfe8ff');
        if (s.doze > 0 && Math.random() < dt * 6) puff(s.x + 20, -s.h - 30, rnd(-10, 18), -25, 'zz', rnd(16, 22), 1.2, '#ffd0d0');
        windSnd(s.dive ? 0.16 : 0.05);
      }
    } else if (fl.stage === 'win' || (fl.stage === 'fail' && fl.s.result === 'hungry')) {
      // 降落在小島上；最後一關，公鳥把紅色喉囊吹成大氣球
      const p = fl.perch, k = Math.min(1, fl.endT / 1.6), tx = lv.dist + 215, th = 52;
      fl.s = { ...fl.s, x: mix(p.x0, tx, 1 - (1 - k) * (1 - k)), h: mix(p.h0, th, k * k), vh: 0, circling: false, dive: false };
      if (fl.stage === 'win' && lv.id === 'trek' && fl.endT > 1.6) {
        const before = fl.pouch; fl.pouch = Math.min(1, fl.pouch + dt / 1.8);
        if (before < 0.3 && fl.pouch >= 0.3) drum();
        if (before < 0.99 && fl.pouch >= 0.99) { drum(); confetti(fl.s.x, -fl.s.h - 40); }
      } else if (fl.stage === 'win' && fl.endT - dt < 1.6 && fl.endT >= 1.6) confetti(fl.s.x, -fl.s.h - 30);
    } else if (fl.stage === 'fail') {
      fl.s = { ...fl.s, h: Math.max(-6, fl.s.h - dt * 4) };   // 泡在海裡，慢慢沉下去一點
    }
    camX += ((fl.stage === 'ready' ? 0 : fl.s.x) - camX) * (fl.stage === 'fly' ? 1 : Math.min(1, dt * 2));
    view.x0 = camX + VIEW.sky.x0; view.x1 = camX + VIEW.sky.x1; view.y0 = VIEW.sky.y0; view.y1 = VIEW.sky.y1;
    // 降落在小島上：鏡頭慢慢拉近
    if ((fl.stage === 'win' || (fl.stage === 'fail' && fl.s.result === 'hungry')) && fl.endT > 0.6) {
      const k = Math.min(1, (fl.endT - 0.6) / 1.4), e = reduce ? 1 : k * k * (3 - 2 * k), bx = fl.s.x, by = -fl.s.h;
      const Z = { x0: bx - 250, x1: bx + 250, y0: by - 250, y1: by + 105 };
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] = mix(view[key], Z[key], e);
    }
    fit();
    updateSky();
  }

  // ---------- 畫：天空海盜 ----------
  const SKY = { day: ['#3f8fd8', '#8fd0f2', '#ffe9c4'], dusk: ['#2c2f6e', '#c4648a', '#ffb070'], night: ['#060a24', '#16204e', '#3a3a6e'] };
  function skyColors(lv, p) {
    if (lv.id === 'nap') return p < 0.5 ? SKY.dusk : SKY.night;
    if (lv.id === 'trek') { const d = (Math.sin(p * Math.PI * 2 * 4.5 - 1.2) + 1) / 2; return d > 0.55 ? SKY.day : d > 0.3 ? SKY.dusk : SKY.night; }
    return SKY.day;
  }
  function skyBg(cols, nightish) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, cols[0]); g.addColorStop(0.6, cols[1]); g.addColorStop(1, cols[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    if (nightish) for (let i = 0; i < 50; i++) { const x = ((i * 137.5 - camX * 0.05) % cw + cw) % cw, y = (i * 71) % (ch * 0.5); ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(time + i)); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1.6, 1.6); }
    ctx.globalAlpha = 1;
    world();
  }
  function cumulus(cx, w, active) {
    const base = -M.CEIL;
    // 熱氣流：從溫暖的海面一路往上升
    const g = ctx.createLinearGradient(0, 0, 0, base);
    g.addColorStop(0, 'rgba(255,200,120,.20)'); g.addColorStop(1, 'rgba(255,240,200,.05)');
    ctx.fillStyle = g; ctx.fillRect(cx - w / 2, base, w, -base);
    ctx.strokeStyle = active ? 'rgba(255,236,190,.75)' : 'rgba(255,236,190,.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const xx = cx - w / 2 + (i + 0.5) * (w / 7), yy = -(((time * 85 + i * 97) % 600) + 10);
      ctx.beginPath(); ctx.moveTo(xx - 7, yy + 8); ctx.lineTo(xx, yy); ctx.lineTo(xx + 7, yy + 8); ctx.stroke();
    }
    // 雲：底部平平的積雲
    ctx.fillStyle = '#ffffff';
    const n = Math.max(4, Math.round(w / 45));
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, r = 34 + 26 * Math.sin(u * Math.PI) + (i % 2) * 8; ctx.beginPath(); ctx.arc(cx - w / 2 - 10 + u * (w + 20), base - r * 0.7, r, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(cx, base - 90, w * 0.32, 58, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(160,180,205,.55)'; ctx.fillRect(cx - w / 2 - 6, base - 10, w + 12, 10);
  }
  function sea(lv, lowWarn) {
    const g = ctx.createLinearGradient(0, 0, 0, 80);
    g.addColorStop(0, lowWarn ? '#3f7fc0' : '#2e86c9'); g.addColorStop(1, '#0f3a6e');
    ctx.fillStyle = g; ctx.fillRect(view.x0 - 50, 0, view.x1 - view.x0 + 100, 400);
    if (lowWarn) { const k = 0.25 + 0.2 * Math.sin(time * 12); ctx.fillStyle = `rgba(255,70,60,${k})`; ctx.fillRect(view.x0 - 50, -30, view.x1 - view.x0 + 100, 34); }
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let x = Math.floor(view.x0 / 14) * 14 - 14; x <= view.x1 + 14; x += 14) ctx.lineTo(x, 2 * Math.sin(x * 0.05 + time * 2.2));
    ctx.stroke();
  }
  function island(lv) {
    const x = lv.dist + 40;
    ctx.fillStyle = '#e8d29a'; ctx.beginPath(); ctx.ellipse(x + 250, 4, 290, 40, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#3f8f4f'; ctx.beginPath(); ctx.ellipse(x + 270, -20, 240, 46, 0, Math.PI, 0); ctx.fill();
    for (const [bx, r] of [[90, 34], [150, 44], [230, 40], [320, 46], [400, 36]]) { ctx.fillStyle = '#2f7a42'; ctx.beginPath(); ctx.arc(x + bx, -36, r, Math.PI, 0); ctx.fill(); }
    // 椰子樹
    ctx.strokeStyle = '#7a5532'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x + 60, -30); ctx.quadraticCurveTo(x + 50, -100, x + 74, -150); ctx.stroke();
    ctx.fillStyle = '#2e8a4a'; for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(x + 74, -150); ctx.rotate(-2.6 + i * 0.75 + Math.sin(time + i) * 0.05); ctx.beginPath(); ctx.ellipse(28, 0, 30, 7, 0, 0, 7); ctx.fill(); ctx.restore(); }
    // 島上的公軍艦鳥（鼓著紅色喉囊）
    for (const [bx, k] of [[250, 0.7], [330, 0.85], [400, 0.6]]) drawFrigate(x + bx, -72, { scale: 0.42, perched: true, pouch: k * (0.75 + 0.25 * Math.sin(time * 2 + bx)) });
  }
  function drawBooby(b) {
    const x = b.x, y = -b.h, fear = b.state === 'fish' && b.chase > 0.15, flee = b.state === 'flee';
    ctx.save(); ctx.translate(x, y); if (cw < 520) ctx.scale(1.25, 1.25); if (flee) ctx.rotate(0.9);
    const fl2 = Math.sin(time * (fear ? 26 : 12) + b.id) * (fear ? 1 : 0.7);
    ctx.fillStyle = '#5a4030'; ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(-18, -26 * fl2); ctx.lineTo(-30, -24 * fl2 - 2); ctx.lineTo(-10, 2); ctx.fill();   // 翅膀
    ctx.fillStyle = '#f8f6ee'; ctx.beginPath(); ctx.ellipse(0, 0, 20, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a4030'; ctx.beginPath(); ctx.moveTo(-16, -2); ctx.lineTo(-30, -4); ctx.lineTo(-30, 4); ctx.lineTo(-16, 3); ctx.fill();
    ctx.fillStyle = '#f8f6ee'; ctx.beginPath(); ctx.arc(17, -4, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#9fb7c9'; ctx.beginPath(); ctx.moveTo(22, -6); ctx.lineTo(36, -2); ctx.lineTo(22, -1); ctx.fill();
    ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(19, -6, 1.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#4ab4e6'; ctx.beginPath(); ctx.ellipse(-8, 8, 6, 3, 0.3, 0, 7); ctx.fill();   // 藍腳
    if (b.state === 'fish') { ctx.fillStyle = '#d8e4ee'; ctx.beginPath(); ctx.ellipse(36, 0, 8, 3, 0.2, 0, 7); ctx.fill(); }
    ctx.restore();
    if (fear) label('❗', x + 4, y - 30, { size: 20, color: '#ffde5a' });
  }
  function drawFish(f) {
    if (f.t < 0) return;
    const ang = Math.atan2(-f.vh, f.vx);
    ctx.save(); ctx.translate(f.x, -f.h); if (cw < 520) ctx.scale(1.3, 1.3); ctx.rotate(ang);
    if (f.kind === 'fly') {
      ctx.fillStyle = 'rgba(170,220,255,.75)'; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-8, -16); ctx.lineTo(-14, -2); ctx.fill(); ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-8, 14); ctx.lineTo(-14, 2); ctx.fill();
      ctx.fillStyle = '#3d6f9e';
    } else ctx.fillStyle = '#c9d7e2';
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 4.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-20, -6); ctx.lineTo(-20, 6); ctx.fill();
    ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(8, -1, 1.4, 0, 7); ctx.fill();
    ctx.restore();
  }
  function tunaShadows(lv, s) {
    lv.fly.forEach(([fx], k) => {
      const dx = fx - s.x; if (dx > 700 || dx < -300) return;
      for (let j = 0; j < 3; j++) {
        const x = fx + 60 + j * 46 + Math.sin(time * 2 + j) * 10 - (s.spawnedFly[k] ? 0 : 40);
        ctx.fillStyle = 'rgba(8,26,54,.55)'; ctx.beginPath(); ctx.ellipse(x, 26 + j * 9, 30, 9, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x + 26, 26 + j * 9); ctx.lineTo(x + 42, 18 + j * 9); ctx.lineTo(x + 42, 34 + j * 9); ctx.fill();
      }
    });
  }
  /** 軍艦鳥（側面、面向右）：又黑又瘦、翅膀細長彎折、尾巴分叉、嘴巴尖端有鉤，公鳥喉嚨有紅色喉囊。 */
  function drawFrigate(x, y, o = {}) {
    const k = o.dive ? 0.35 : 1, sc = o.scale || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    let rot = o.dive ? 0.5 : o.doze ? Math.sin(time * 9) * 0.6 : o.circling ? Math.sin(time * 2.4) * 0.16 : 0;
    if (o.perched) rot = 0;
    ctx.rotate(rot);
    const u = o.flapping ? Math.sin(time * 22) : o.perched ? -0.15 : 0.92 + 0.08 * Math.sin(time * 1.4);
    const wing = (dark, du, dx) => {
      ctx.fillStyle = dark;
      const W = [-4 + 8 * k + dx, -36 * k * u * du], P = [-62 * k - 12 + dx, (-30 * u * du - 4) * k - 2];
      ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(W[0], W[1]); ctx.lineTo(P[0], P[1]); ctx.lineTo(W[0] - 16, W[1] + 6 * Math.sign(u || 1) * du); ctx.lineTo(-12, 3); ctx.closePath(); ctx.fill();
    };
    if (!o.perched) wing('#141821', 0.82, 6);
    // 尾巴（深深分叉）
    ctx.strokeStyle = '#141821'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-58, -9); ctx.moveTo(-22, 1); ctx.lineTo(-56, 11); ctx.stroke();
    // 身體
    ctx.fillStyle = '#1c2130'; ctx.beginPath(); ctx.ellipse(0, 0, 28, 8.5, -0.05, 0, 7); ctx.fill();
    // 紅色喉囊：平常是小小一塊，求偶時吹成大氣球
    const pz = o.pouch || 0;
    if (pz > 0.05) { const r = 6 + pz * 20; const gg = ctx.createRadialGradient(24 - r * 0.3, 10 + r * 0.4, 2, 24, 8 + r * 0.7, r); gg.addColorStop(0, '#ff8a8a'); gg.addColorStop(1, '#d01f2e'); ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(22, 6 + r * 0.75, r * 0.95, r, 0, 0, 7); ctx.fill(); }
    else if (o.female) { ctx.fillStyle = '#f2f2ee'; ctx.beginPath(); ctx.ellipse(8, 3, 14, 5.5, -0.05, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#c8303a'; ctx.beginPath(); ctx.ellipse(24, 4, 6, 3.6, 0.3, 0, 7); ctx.fill(); }
    // 頭和鉤嘴
    ctx.fillStyle = '#1c2130'; ctx.beginPath(); ctx.arc(26, -4, 7.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#a9b3bf'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(31, -4); ctx.lineTo(52, -2); ctx.quadraticCurveTo(56, -1, 53, 4); ctx.stroke();
    // 眼睛：打盹時這一邊閉起來（另一半大腦醒著，另一隻眼睛看路）
    if (o.nap || o.doze) { ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(25, -6); ctx.lineTo(31, -6); ctx.stroke(); }
    else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(28, -6, 2.6, 0, 7); ctx.fill(); ctx.fillStyle = '#10141c'; ctx.beginPath(); ctx.arc(28.8, -6, 1.4, 0, 7); ctx.fill(); }
    if (!o.perched) wing('#262c3b', 1, 0);
    else { ctx.fillStyle = '#262c3b'; ctx.beginPath(); ctx.ellipse(-6, -2, 26, 7, 0.12, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawSky() {
    const lv = lvNow(), s = fl.s, p = clamp(s.x / lv.dist, 0, 1), cols = skyColors(lv, p);
    skyBg(cols, cols === SKY.night);
    // 遠方的雲（裝飾）
    ctx.fillStyle = cols === SKY.night ? 'rgba(160,170,220,.18)' : 'rgba(255,255,255,.35)';
    for (let i = 0; i < 6; i++) { const x = camX * 0.6 + (((i * 420 - camX * 0.4) % 2520) + 2520) % 2520 - 600; ctx.beginPath(); ctx.ellipse(x, -300 - (i % 3) * 70, 70, 10, 0, 0, 7); ctx.fill(); }
    for (const [cx, w] of lv.clouds) if (cx + w > view.x0 - 100 && cx - w < view.x1 + 100) cumulus(cx, w, Math.abs(s.x - cx) <= w / 2);
    if (lv.dist - 200 < view.x1 + 100) island(lv);
    const low = fl.stage === 'fly' && s.h < 70 && s.vh < -8;
    sea(lv, low);
    tunaShadows(lv, s);
    for (const b of s.boobies) if (b.state !== 'gone' && b.x > view.x0 - 60 && b.x < view.x1 + 60) drawBooby(b);
    for (const f of s.fishes) drawFish(f);
    // 軍艦鳥
    if (!(fl.stage === 'fail' && s.result !== 'hungry' && fl.endT > 1.2)) {
      const flapping = s.flap > 0 || (fl.stage === 'win' && fl.endT < 1.4);
      const big = cw < 520 ? 1.3 : 1.05;
      if (!(fl.stage === 'win' && fl.endT > 1.5)) { const gl = ctx.createRadialGradient(s.x, -s.h, 4, s.x, -s.h, 70 * big); gl.addColorStop(0, cols === SKY.night ? 'rgba(220,230,255,.42)' : 'rgba(255,255,255,.3)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(s.x, -s.h, 70 * big, 0, 7); ctx.fill(); }
      drawFrigate(s.x, -s.h, { scale: (fl.stage === 'win' || fl.stage === 'fail') && fl.endT > 1.5 ? 0.8 : big, dive: s.dive, circling: s.circling, nap: s.nap > 0, doze: s.doze > 0, flapping, perched: (fl.stage === 'win' || fl.stage === 'fail') && fl.endT > 1.5, pouch: fl.pouch });
    }
    drawParts();
    // 字
    const first = fl.lv === 0;
    if (fl.stage === 'ready' || (first && fl.stage === 'fly' && s.t < 12)) {
      const b = s.boobies.find((q) => q.state === 'fish' && q.x > view.x0 && q.x < view.x1 - 30);
      if (b) label(T('鰹鳥（叼著魚）', 'Booby (with a fish)'), b.x, -b.h - 30, { size: 12.5, color: '#fff3d6' });
      const c = lv.clouds.find(([cx]) => cx > view.x0 && cx < view.x1);
      if (c) label(T('↑ 熱氣流', '↑ Rising air'), c[0], -360, { size: 13, color: '#fff0c8' });
    }
    if (fl.stage === 'fly' && s.circling && s.nap <= 0 && s.h < M.CEIL - 12) label(T('繞圈爬升 ↺', 'Circling up ↺'), s.x, -s.h - 46, { size: 12.5, color: '#fff0c8' });
    if (fl.stage === 'fly' && s.nap > 0) label(T('一半大腦睡覺中…', 'Half the brain asleep…'), s.x, -s.h - 50, { size: 13, color: '#dfe8ff' });
    if (fl.stage === 'fly' && s.doze > 0) label(T('兩邊都睡著了！', 'Both halves asleep!'), s.x, -s.h - 50, { size: 14, color: '#ffb0a8' });
    if (low) label(T('⚠️ 太低了！拍翅膀！', '⚠️ Too low! Flap!'), s.x + 40, -100, { size: narrow ? 13 : 15, color: '#ffd0c8' });
    if (fl.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚀 起飛」', 'Press “🚀 Take off”'), camX + 230, -250, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (fl.stage === 'win' && lv.id === 'trek' && fl.pouch > 0.2) { const fx = s.x - 300 + (fl.endT - 2) * 70; drawFrigate(fx, -s.h - 150 + Math.sin(time * 1.5) * 8, { female: true, scale: 0.8 }); label(T('母鳥', 'Female'), fx, -s.h - 195, { size: 12, color: '#fff3d6' }); }
    if (fl.stage === 'win' && lv.id === 'trek' && fl.pouch > 0.2) label(T('咚咚咚！紅色大氣球', 'Boom-boom! The red balloon'), s.x, -s.h - 70, { size: 15, color: '#ffd0d0' });
    hud(lv, s, p);
  }
  function hud(lv, s, p) {
    screen();
    const f = "800 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
    // 上面：離小島還有多遠
    const x0 = 12, x1 = cw - 64, y = 18;
    ctx.fillStyle = 'rgba(7,14,28,.55)'; ctx.beginPath(); ctx.roundRect(x0 - 4, y - 9, x1 - x0 + 8, 18, 9); ctx.fill();
    ctx.fillStyle = '#ffffff33'; ctx.beginPath(); ctx.roundRect(x0 + 4, y - 3, x1 - x0 - 26, 6, 3); ctx.fill();
    ctx.fillStyle = '#94dfe1'; ctx.beginPath(); ctx.roundRect(x0 + 4, y - 3, (x1 - x0 - 26) * p, 6, 3); ctx.fill();
    ctx.font = '15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🏝️', x1 - 10, y); ctx.fillText('🐦', x0 + 4 + (x1 - x0 - 26) * p, y - 1);
    // 左上：力氣、睏、魚
    const bx = 10, by = 34, bw = narrow ? 118 : 140, rows = lv.sleep ? 3 : 2;
    ctx.fillStyle = 'rgba(7,14,28,.62)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 10 + rows * 20, 10); ctx.fill();
    const bar = (row, ico, v, col) => {
      const yy = by + 15 + row * 20;
      ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(ico, bx + 7, yy);
      ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(bx + 28, yy - 5, bw - 38, 10, 5); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(bx + 28, yy - 5, Math.max(0, (bw - 38) * v), 10, 5); ctx.fill();
    };
    bar(0, '💪', s.e / M.E_MAX, s.e > 25 ? '#7fe0a0' : '#ff6b5a');
    if (lv.sleep) bar(1, '😴', s.s / 100, s.s < 70 ? '#b9a6ff' : '#ff6b5a');
    const yy = by + 15 + (rows - 1) * 20;
    ctx.font = f; ctx.textAlign = 'left'; ctx.fillStyle = s.fish >= lv.need ? '#7dffa6' : '#fff3d6';
    ctx.fillText(`🐟 ${s.fish} / ${lv.need}`, bx + 7, yy);
    if (lv.id === 'trek') { ctx.textAlign = 'right'; ctx.fillStyle = '#ffd9a8'; ctx.fillText(T(`第 ${Math.min(10, 1 + Math.floor(p * 10))} 天`, `Day ${Math.min(10, 1 + Math.floor(p * 10))}`), bx + bw - 8, yy); }
    // 右邊：高度
    ctx.font = "700 11px system-ui, -apple-system, 'PingFang TC', sans-serif"; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,255,255,.75)';
    if (fl.stage === 'fly' || fl.stage === 'ready') for (const h of [200, 400, 600]) { const py = sy(-h); if (py > 70 && py < ch - 20) { ctx.fillText(`${h} m`, cw - 8, py); ctx.fillRect(cw - 6, py + 8, 4, 1.5); } }
    const ph = sy(-s.h);
    if (fl.stage === 'fly') { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(cw - 2, ph); ctx.lineTo(cw - 10, ph - 5); ctx.lineTo(cw - 10, ph + 5); ctx.fill(); }
    world();
  }

  // ---------- 玩法二：森林 DJ 琴鳥 ----------
  const GAP = 0.85;   // 森林裡兩個聲音之間隔幾秒
  const femaleHome = () => 300 - Math.min(4, dj.hearts) * 28;
  function resetRound(r = dj.r) {
    Object.assign(dj, { r, stage: 'ready', song: [], pos: 0, play: -1, playT: 0, mistakes: 0, lit: null, litT: 0, birdT: 0, birdSnd: null, leaveT: -1, leaving: false, stopped: false, freezeT: 0, result: null, endT: 0, sung: 0 });
    dj.hearts = r; dj.female = femaleHome();
  }
  function selectRound(i) { if (i > unlockedRound() || dj.stage === 'listen' || !M.ROUNDS[i]) return; ac(); resetRound(i); pop(560, 0.1); renderPanel(); }
  function listen() {
    if (!['ready', 'repeat'].includes(dj.stage)) return;
    ac(); if (!dj.song.length) dj.song = M.makeSong(dj.r);
    dj.stage = 'listen'; dj.play = -1; dj.playT = 0.55; dj.pos = 0; renderPanel();
    if (mobile()) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function sing(id) {
    dj.birdSnd = id; dj.birdT = 0.7; playSound(id);
    for (let i = 0; i < 3; i++) puff(rnd(-30, 10), 60 + rnd(-10, 10), rnd(-30, 30), rnd(-90, -50), 'note', rnd(16, 22), 1.2, i % 2 ? '#ffd34d' : '#fff3d6');
  }
  function pressPad(id) {
    if (dj.stage !== 'repeat') return;
    ac();
    const R = M.ROUNDS[dj.r];
    if (id === 'alarm') {
      if (!R.leave) return;
      sing('alarm');
      if (dj.leaving) { dj.leaving = false; dj.stopped = true; dj.freezeT = 1.8; ding(); floatText(T('她停下來了！', 'She stopped!'), dj.female, 40); renderPanel(); return; }
      return mistake(T('她還沒要走呀！', 'She isn’t leaving yet!'));
    }
    if (dj.leaving) { tone('sine', 300, 220, 0.15, 0.08); floatText(T('她要走了！', 'She’s leaving!'), dj.female, 40); return; }
    sing(id);
    const r = M.judge(dj.song, dj.pos, id);
    if (r === 'wrong') return mistake(T('不對喔！', 'Not that one!'));
    dj.pos++; dj.sung++;
    if (r === 'done') {
      dj.stage = 'clear'; dj.endT = 0; dj.hearts = Math.max(dj.hearts, dj.r + 1);
      setTimeout(() => { ding(); setTimeout(() => ding(), 220); }, 500);
      floatText(T('母鳥看呆了！', 'She’s amazed!'), dj.female, 0);
      if (!djDone.includes(dj.r)) { djDone.push(dj.r); save('kidsci-skypirate-dj', djDone); }
      if (dj.r === M.ROUNDS.length - 1) { dj.stage = 'done'; fl.fresh = null; unlock('lyre'); confetti(0, 0); }
    } else if (R.leave && !dj.stopped && dj.pos === 2) {
      // 最後一首：唱到一半，母鳥轉身想走
      dj.leaving = true; dj.leaveT = M.LEAVE_WINDOW; tone('sine', 660, 440, 0.3, 0.1);
    }
    renderPanel();
  }
  function mistake(text) {
    dj.mistakes++; tone('square', 200, 120, 0.25, 0.12); floatText(text, 0, -40);
    if (!reduce) shake = 0.2;
    if (dj.mistakes >= M.MISTAKES) { failRound('wrong'); return; }
    // 再聽一次整首（從頭開始）
    dj.stage = 'listen'; dj.play = -1; dj.playT = 1.1; dj.pos = 0; dj.leaving = false; dj.stopped = false;
    renderPanel();
  }
  function failRound(why) { dj.stage = 'fail'; dj.result = why; dj.endT = 0; dj.leaving = false; tone('sine', 400, 200, 0.6, 0.12); renderPanel(); }
  function stepDj(dt) {
    stepParts(dt);
    dj.litT = Math.max(0, dj.litT - dt); dj.birdT = Math.max(0, dj.birdT - dt); dj.endT += dt; dj.freezeT = Math.max(0, dj.freezeT - dt);
    if (dj.stage === 'listen') {
      dj.playT -= dt;
      if (dj.playT <= 0) {
        dj.play++;
        if (dj.play < dj.song.length) { const id = dj.song[dj.play]; dj.lit = id; dj.litT = 0.62; playSound(id); dj.playT = GAP; renderLit(); }
        else { dj.stage = 'repeat'; dj.lit = null; dj.pos = 0; pop(880, 0.08); renderPanel(); }
      }
    }
    if (dj.stage === 'repeat' && dj.leaving) {
      dj.leaveT -= dt;
      if (dj.leaveT <= 0) failRound('left');
    }
    // 母鳥走路
    let tx = femaleHome();
    if (dj.leaving) tx = mix(femaleHome(), 470, 1 - dj.leaveT / M.LEAVE_WINDOW);
    if (dj.stage === 'fail') tx = 640;
    dj.female += (tx - dj.female) * Math.min(1, dt * (dj.stage === 'fail' ? 1.2 : 3));
    updateDj();
  }
  // ---------- 畫：森林 ----------
  function drawLyrebird(x, y, o = {}) {
    ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
    const sc = o.female ? 1.12 : 1.3; ctx.scale(sc, sc);
    const bob = o.sing ? Math.sin(time * 18) * 2 : Math.sin(time * 2) * 1;
    // 尾巴：公鳥表演時翻到頭上，像一把銀白色的扇子；兩根外側的尾羽像古代的琴
    if (o.display) {
      ctx.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const a = -2.75 + i * 0.13 + Math.sin(time * 3 + i) * 0.03, len = 120 + (i % 3) * 8;
        ctx.strokeStyle = `rgba(240,242,238,${0.55 + (i % 2) * 0.25})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-26, -4); ctx.quadraticCurveTo(-26 + Math.cos(a) * len * 0.5, -4 + Math.sin(a) * len * 0.75, -26 + Math.cos(a + 0.35) * len, -4 + Math.sin(a + 0.35) * len); ctx.stroke();
      }
      for (const d of [-1, 1]) {
        ctx.strokeStyle = '#a5582c'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-26, -4); ctx.bezierCurveTo(-26 + d * 70, -60, -26 + d * 30, -120, -26 + d * 62, -150); ctx.stroke();
        ctx.strokeStyle = '#f2d4a4'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
        ctx.beginPath(); ctx.moveTo(-26, -4); ctx.bezierCurveTo(-26 + d * 70, -60, -26 + d * 30, -120, -26 + d * 62, -150); ctx.stroke(); ctx.setLineDash([]);
      }
    } else {
      ctx.strokeStyle = o.female ? '#6f5238' : '#7d5a3c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-70, 10, -112, 30); ctx.stroke();
    }
    // 腳
    ctx.strokeStyle = '#5b5b5b'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-4, 14); ctx.lineTo(-8, 44); ctx.moveTo(8, 14); ctx.lineTo(10, 44); ctx.stroke();
    // 身體和頭
    ctx.fillStyle = o.female ? '#7a5a3e' : '#86603f'; ctx.beginPath(); ctx.ellipse(0, bob, 32, 20, -0.15, 0, 7); ctx.fill();
    ctx.fillStyle = o.female ? '#86664a' : '#93704d'; ctx.beginPath(); ctx.arc(28, -22 + bob, 11, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18, -14 + bob); ctx.lineTo(30, -16 + bob); ctx.lineTo(24, 0 + bob); ctx.fill();
    ctx.fillStyle = '#2a2a2a';
    const open = o.sing ? 0.35 + 0.25 * Math.sin(time * 30) : 0.05;
    ctx.save(); ctx.translate(37, -22 + bob); ctx.rotate(-open / 2); ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(14, 0); ctx.lineTo(0, 1); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(37, -21 + bob); ctx.rotate(open / 2); ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(12, 1); ctx.lineTo(0, 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(31, -25 + bob, 3, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(32, -25 + bob, 1.6, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawForest() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#1f4a3a'); g.addColorStop(0.55, '#2f6a45'); g.addColorStop(1, '#4b3a26');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 光線
    ctx.fillStyle = 'rgba(255,250,210,.06)';
    for (const x of [-300, -40, 260]) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x + 70, -400); ctx.lineTo(x + 190, 330); ctx.lineTo(x + 90, 330); ctx.fill(); }
    // 尤加利樹幹
    for (const [x, w, c] of [[-440, 46, '#c8c0ae'], [-250, 30, '#9e9a8a'], [-60, 22, '#7f8a78'], [210, 34, '#b7b19f'], [430, 50, '#cfc8b6']]) {
      ctx.fillStyle = c; ctx.fillRect(x - w / 2, -400, w, 620);
      ctx.fillStyle = 'rgba(90,80,60,.25)'; for (let y = -380; y < 200; y += 60) ctx.fillRect(x - w / 2 + 4, y + (x % 30), w * 0.4, 18);
    }
    // 樹冠
    for (const [x, y, r] of [[-430, -300, 120], [-220, -330, 110], [40, -330, 130], [260, -310, 120], [460, -300, 110]]) { ctx.fillStyle = '#245a3c'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#2f6e48'; ctx.beginPath(); ctx.arc(x + 20, y + 20, r * 0.7, 0, 7); ctx.fill(); }
    // 樹蕨
    for (const [x, y, s] of [[-330, 150, 1], [380, 140, 1.1], [-180, 190, 0.7], [180, 200, 0.75]]) {
      ctx.strokeStyle = '#3e8a4c'; ctx.lineWidth = 4;
      for (let i = 0; i < 9; i++) { const a = -Math.PI + i * (Math.PI / 8); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * 50 * s, y - 50 * s, x + Math.cos(a) * 90 * s, y + Math.sin(a) * 30 * s - 10); ctx.stroke(); }
    }
    // 地面和落葉
    ctx.fillStyle = '#5a4128'; ctx.beginPath(); ctx.moveTo(-700, 400); ctx.lineTo(-700, 225); for (let x = -700; x <= 700; x += 40) ctx.lineTo(x, 222 + 6 * Math.sin(x * 0.03)); ctx.lineTo(700, 400); ctx.fill();
    for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 3 ? '#8a6234' : '#a8823e'; ctx.beginPath(); ctx.ellipse(-480 + i * 25, 238 + (i * 37) % 60, 8, 3, i, 0, 7); ctx.fill(); }
    // 表演台（小土堆）
    ctx.fillStyle = '#6e5032'; ctx.beginPath(); ctx.ellipse(-10, 222, 120, 26, 0, Math.PI, 0); ctx.fill();
    // 聲音的來源
    for (const id of M.SOUNDS) {
      const S = SND[id], lit = dj.lit === id && dj.litT > 0, [x, y] = S.at;
      const avail = M.SOUNDS.indexOf(id) < M.ROUNDS[dj.r].pool;
      ctx.globalAlpha = avail ? 1 : 0.35;
      if (lit) { const k = dj.litT / 0.62; ctx.fillStyle = `rgba(255,230,120,${0.35 * k + 0.1})`; ctx.beginPath(); ctx.arc(x, y, 44 + (1 - k) * 22, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(255,240,170,${k})`; ctx.lineWidth = 3; for (const r of [52, 66]) { ctx.beginPath(); ctx.arc(x, y, r + (1 - k) * 24, -0.6, 0.6); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r + (1 - k) * 24, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke(); } }
      ctx.fillStyle = 'rgba(10,30,20,.55)'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
      ctx.font = `${lit ? 36 : 30}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
      ctx.fillText(S.ico, x, y + 1);
      ctx.globalAlpha = 1;
      if (!narrow && avail) label(L(S.name), x, y + 44, { size: 12, color: lit ? '#fff3b0' : '#d9f0dc' });
    }
    // 琴鳥和母鳥
    const performing = ['repeat', 'clear', 'done'].includes(dj.stage) || dj.birdT > 0;
    drawLyrebird(-20, 165, { display: performing, sing: dj.birdT > 0 });
    drawLyrebird(dj.female, 172, { female: true, flip: !(dj.leaving || dj.stage === 'fail'), sing: false });
    if (dj.freezeT > 0) label('❗', dj.female + 4, 108, { size: 24, color: '#ffde5a' });
    if (dj.birdT > 0 && dj.birdSnd) { ctx.font = '30px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(30, 70, 26, 0, 7); ctx.fill(); ctx.fillStyle = '#000'; ctx.fillText(SND[dj.birdSnd].ico, 30, 71); }
    drawParts();
    // 字
    label(T(`第 ${dj.r + 1} 首歌：${M.ROUNDS[dj.r].len} 個聲音`, `Song ${dj.r + 1}: ${M.ROUNDS[dj.r].len} sounds`), 0, wy(18), { size: 14 });
    if (dj.stage === 'listen') label(T('👂 森林在出題，仔細聽……', '👂 Listen to the forest…'), 0, wy(40), { size: 13, color: '#fff3b0' });
    if (dj.stage === 'repeat' && !dj.leaving) label(T(`🎤 換琴鳥表演：第 ${dj.pos + 1} 個`, `🎤 Lyrebird’s turn: sound ${dj.pos + 1}`), 0, wy(40), { size: 13, color: '#bff5c8' });
    if (dj.leaving) label(T('母鳥要走了！快放「鳥群警報」！', 'She’s leaving! Play the flock alarm!'), 0, wy(40), { size: narrow ? 12 : 15, color: '#ffb0a8' });
    label(T('母琴鳥', 'Female'), dj.female, 236, { size: 12, color: '#f5e6d0' });
    label(T('公琴鳥', 'Male'), -20, 252, { size: 12, color: '#f5e6d0' });
    // 母鳥的心
    screen();
    ctx.font = '16px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('💗'.repeat(Math.min(5, dj.hearts)) + '🤍'.repeat(Math.max(0, 5 - dj.hearts)), 12, ch - 40);
    world();
  }

  // ---------- 版面 ----------
  function skyTalk() {
    const lv = lvNow(), s = fl.s;
    if (fl.stage === 'ready') return L(READY[lv.id]);
    if (fl.stage === 'win') return L(WIN[lv.id]);
    if (fl.stage === 'fail') return `${L(FAIL[s.result] || FAIL.splash)} ${L(FIX[s.result] || FIX.splash)}`;
    if (fl.demo) return T('<b>看隊長怎麼飛：</b>在雲下面繞圈爬高，看到叼魚的鰹鳥才俯衝，接到魚就拉起來。', '<b>Watch the Captain:</b> circle up under the clouds, dive only when a booby has a fish, and pull up as soon as you catch it.');
    if (s.doze > 0) return T('<b>兩邊大腦都睡著了！</b>一直往下掉……', '<b>Both halves of the brain fell asleep!</b> Dropping…');
    if (s.nap > 0) return T('<b>一半大腦睡覺，另一半看路。</b>在熱氣流裡繞圈，睡覺也不會掉下去。', '<b>Half the brain sleeps, the other half watches.</b> Circling in rising air, you won’t drop while you nap.');
    if (s.h < 70 && s.vh < -8) return T('<b>太低了！</b>快放開俯衝、<b>拍翅膀</b>！碰到海就飛不起來了。', '<b>Too low!</b> Let go of Dive and <b>flap</b>! If you touch the sea you can’t take off again.');
    if (lv.sleep && s.s > 72) return T('<b>好睏！</b>快飛到<b>雲下面的熱氣流</b>，按「打個盹」。', '<b>So sleepy!</b> Get into the <b>rising air under a cloud</b> and press “Nap”.');
    if (s.e < 22) return T('<b>力氣快沒了！</b>去搶一條魚，或在熱氣流裡爬升（不用拍翅膀）。', '<b>Almost out of energy!</b> Rob a fish, or climb in rising air (no flapping needed).');
    if (s.fishes.some((f) => !f.done && f.t >= 0 && f.kind === 'fish')) return T('<b>魚掉下來了！</b>俯衝去接，接到就放開！', '<b>The fish is falling!</b> Dive to catch it, then let go!');
    if (s.fishes.some((f) => !f.done && f.kind === 'fly')) return T('<b>飛魚朝你滑過來了！</b>高度對準牠們。', '<b>Flying fish gliding your way!</b> Line up your height with them.');
    if (s.circling) return T('在<b>熱氣流</b>裡繞圈圈，<b>不花力氣</b>就往上升！', 'Circling in <b>rising air</b>, you climb <b>without spending energy</b>!');
    const b = s.boobies.find((q) => q.state === 'fish' && q.x - s.x > -30 && q.x - s.x < 420);
    if (b) return b.chase > 0.1 ? T('<b>追上牠了！</b>再跟一下，牠就會把魚吐出來！', '<b>Right behind it!</b> Stay close and it will cough up the fish!') : T('前面有叼著魚的<b>鰹鳥</b>。俯衝到牠<b>後面、高度差不多</b>的地方。', 'A <b>booby</b> with a fish ahead. Dive to just <b>behind it, at the same height</b>.');
    if (lv.fly.some(([fx], k) => !s.spawnedFly[k] && fx - s.x < 650 && fx - s.x > 0)) return T('海裡有<b>鮪魚</b>的黑影，飛魚快跳出來了！先降低一點。', 'Dark <b>tuna</b> shapes in the sea: flying fish will leap soon! Get a bit lower.');
    return T('滑翔中……軍艦鳥的翅膀又長又輕，<b>幾乎不用拍</b>。往前找下一朵雲！', 'Gliding… a frigatebird’s wings are long and light, so it <b>hardly needs to flap</b>. Look for the next cloud!');
  }
  function djTalk() {
    const R = M.ROUNDS[dj.r];
    if (dj.stage === 'ready') {
      if (dj.r === 0) return T('澳洲森林裡的<b>琴鳥</b>是聲音高手！先<b>聽森林出題</b>，再<b>照同樣的順序</b>按下面的按鈕，讓琴鳥表演給母鳥聽。', 'The Australian forest’s <b>lyrebird</b> is a sound master! First <b>listen to the forest</b>, then press the buttons below <b>in the same order</b> so the lyrebird can perform for the female.');
      if (R.leave) return T('最後一首！科學家發現：母鳥想離開時，公鳥會模仿<b>好幾種小鳥一起喊「有危險！」</b>，連拍翅聲都學。母鳥一轉身，就按<b>🐦🐦 鳥群警報</b>！', 'Last song! Scientists found that when a female tries to leave, the male copies <b>a whole flock of small birds shouting “danger!”</b>, wingbeats and all. The moment she turns, press <b>🐦🐦 Flock alarm</b>!');
      if (dj.r === 2) return T('這一首開始有<b>人類的聲音</b>了：相機快門！住在人類附近的琴鳥，真的會學這些聲音。', 'From this song on there are <b>human sounds</b>: a camera shutter! Lyrebirds living near people really do copy sounds like these.');
      return T(`第 ${dj.r + 1} 首歌：要記住 <b>${R.len} 個聲音</b>。準備好就按「開始聽」。`, `Song ${dj.r + 1}: remember <b>${R.len} sounds</b>. Press “Listen” when you’re ready.`);
    }
    if (dj.stage === 'listen') return dj.mistakes ? T(`再聽一次（母鳥還有 <b>${M.MISTAKES - dj.mistakes}</b> 次耐心）……`, `Listen again (she has <b>${M.MISTAKES - dj.mistakes}</b> chances of patience left)…`) : T('琴鳥的大腦很會<b>記聲音</b>，像錄音機一樣。仔細聽，記住順序！', 'A lyrebird’s brain is great at <b>remembering sounds</b>, like a recorder. Listen and remember the order!');
    if (dj.stage === 'repeat') {
      if (dj.leaving) return T('<b>母鳥轉身要走了！</b>快按<b>🐦🐦 鳥群警報</b>，讓她以為附近有危險、停下來！', '<b>She’s turning to leave!</b> Press <b>🐦🐦 Flock alarm</b> quickly so she thinks danger is near and stops!');
      if (dj.stopped && dj.freezeT > 0) return T('<b>她停下來了！</b>她以為外面有老鷹、不敢走。這就是 2021 年科學家發現的「聲音陷阱」。繼續表演！', '<b>She stopped!</b> She thinks a hawk is out there and stays put. This is the “acoustic trap” scientists described in 2021. Keep performing!');
      return T(`換琴鳥表演！按下面的按鈕，<b>照順序</b>把第 ${dj.pos + 1} 個聲音唱出來。`, `The lyrebird’s turn! Press the buttons below and sing sound ${dj.pos + 1} <b>in order</b>.`);
    }
    if (dj.stage === 'clear') return T(`<b>一模一樣！</b>母鳥看得目不轉睛，又靠近一步了。`, '<b>A perfect copy!</b> The female can’t look away and steps closer.');
    if (dj.stage === 'fail') return `${L(DJ_FAIL[dj.result] || DJ_FAIL.wrong)} ${T('再試一次！', 'Try again!')}`;
    return T('<b>你是森林 DJ 了！</b>琴鳥不只會唱歌，牠們找蟲吃的時候還會用腳一直翻土和落葉，一年可以翻動很多很多土。', '<b>You’re a forest DJ!</b> Lyrebirds don’t just sing: hunting for bugs, they keep scratching through soil and leaf litter, turning over an enormous amount each year.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('收集卡', 'Collector cards')}<span>${cards.length} / ${CARD_IDS.length}</span></h3>
      <div class="row cards">${CARD_IDS.map((id) => { const R = CARD[id], got = cards.includes(id); return `<button type="button" data-card="${id}" class="${got ? 'got' : 'locked'}${fl.fresh === id ? ' fresh' : ''}${fl.showCard === id ? ' on' : ''}" aria-pressed="${fl.showCard === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${fl.showCard ? `<p class="fact">${CARD[fl.showCard].ico} ${cards.includes(fl.showCard) ? L(CARD[fl.showCard].text) : T(`還沒拿到。${L(CARD[fl.showCard].how)}就會得到這張卡。`, `Not yet. ${L(CARD[fl.showCard].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  /** 只換掉收集卡那一塊（飛行中重畫整個面板會讓按住的按鈕失效）。 */
  function refreshDex() {
    const old = $('#panel .dex'); if (!old) return;
    const box = document.createElement('div'); box.innerHTML = dexHtml();
    const nu = box.firstElementChild; old.replaceWith(nu);
    nu.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { fl.showCard = fl.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); refreshDex(); }; });
  }
  function setLoose(on) { $('.stage')?.classList.toggle('loose', !!on); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'sky') {
      const lv = lvNow(), top = unlockedLevel(), st = fl.stage;
      panel.innerHTML = `${talk}
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🚀 ${T('起飛！', 'Take off!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'fly' ? `<div class="ctrl${lv.sleep ? ' three' : ''}">
            <button class="pm" id="flap" type="button" ${fl.demo ? 'disabled' : ''}>🪽<small>${T('拍翅膀', 'Flap')}</small></button>
            <button class="cta hold dive" id="dive" type="button" ${fl.demo ? 'disabled' : ''}>⬇ ${T('按住俯衝', 'Hold to dive')}</button>
            ${lv.sleep ? `<button class="pm" id="nap" type="button" ${fl.demo ? 'disabled' : ''}>😴<small>${T('打個盹', 'Nap')}</small></button>` : ''}
          </div>
          <p class="keys">${T(`鍵盤：按住空白鍵或 ↓ 俯衝、↑ 拍翅膀${lv.sleep ? '、Z 打盹' : ''}`, `Keyboard: hold Space or ↓ to dive, ↑ to flap${lv.sleep ? ', Z to nap' : ''}`)}</p>` : ''}
        ${st === 'win' ? (fl.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我飛飛看', 'My turn')}</button>`
    : fl.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[fl.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[fl.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再飛一次', 'Fly again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：森林 DJ 琴鳥 →', 'Next: Forest DJ lyrebird →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再飛一次', 'Fly again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('改好了，再飛一次', 'Fixed it, fly again')}</button>${fl.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'win' && lvNow().id === 'trek' && !fl.demo ? `<div class="result"><div class="head"><span class="big">🎈</span><h3>${T('紅色大氣球', 'The red balloon')}<small>${T(`這趟你打了 ${fl.s.naps} 次盹，搶到 ${fl.s.fish} 條魚`, `This trip: ${fl.s.naps} naps, ${fl.s.fish} fish`)}</small></h3></div><p>${L(CARD.pouch.text)}</p></div>` : ''}
        <div class="levels five" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${fl.lv === i}" ${i > top || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${cleared.includes(i) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startFlight());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(fl.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('dj'));
      $('#flap')?.addEventListener('pointerdown', (e) => { e.preventDefault(); flap(); });
      $('#flap')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); flap(); } });
      $('#nap')?.addEventListener('click', nap);
      bindHold($('#dive'), (on) => { fl.held.btn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      setLoose(st !== 'fly');
      skyKey = ''; updateSky();
    } else {
      const R = M.ROUNDS[dj.r], st = dj.stage, top = unlockedRound(), play = st === 'repeat';
      panel.innerHTML = `${talk}
        ${st === 'ready' ? `<button class="cta" id="listen" type="button">▶ ${T(`開始聽第 ${dj.r + 1} 首歌`, `Listen to song ${dj.r + 1}`)}</button>` : ''}
        ${st === 'listen' ? `<button class="cta" type="button" disabled>👂 ${T('仔細聽……', 'Listening…')}</button>` : ''}
        ${['ready', 'listen', 'repeat'].includes(st) ? `${R.leave ? `<button type="button" class="cta alarm${dj.leaving ? ' alert' : ''}" id="pad-alarm" data-snd="alarm" ${play ? '' : 'disabled'}>🐦🐦 ${T('鳥群警報', 'Flock alarm')}<small>${T('（好幾種小鳥一起喊「有危險！」）', '(lots of small birds shouting “danger!”)')}</small></button>` : ''}
          <div class="song" aria-label="${T('這首歌的進度', 'Song progress')}">${dj.song.length ? dj.song.map((_, i) => `<i class="${i < dj.pos ? 'on' : ''}"></i>`).join('') : Array.from({ length: R.len }, () => '<i></i>').join('')}<span>${T('母鳥的耐心', 'Her patience')} ${'❤️'.repeat(M.MISTAKES - dj.mistakes)}${'🖤'.repeat(dj.mistakes)}</span></div>
          <div class="pads" role="group" aria-label="${T('琴鳥會的聲音', 'Sounds the lyrebird can make')}">${M.SOUNDS.map((id, k) => `<button type="button" id="pad-${id}" data-snd="${id}" ${play && k < R.pool && !dj.leaving ? '' : 'disabled'} class="${k < R.pool ? '' : 'off'}${dj.lit === id && dj.litT > 0 ? ' lit' : ''}"><span class="big">${SND[id].ico}</span><span>${L(SND[id].name)}</span><kbd>${k + 1}</kbd></button>`).join('')}</div>
          ${play ? `<button class="ghost wide" id="again" type="button">👂 ${T('再聽一次', 'Listen again')}</button>` : ''}` : ''}
        ${st === 'clear' ? `<button class="cta next" id="nextr" type="button">${T(`下一首：${M.ROUNDS[dj.r + 1].len} 個聲音 →`, `Next song: ${M.ROUNDS[dj.r + 1].len} sounds →`)}</button><button class="ghost" id="replay" type="button">⟲ ${T('再唱一次這首', 'Sing this one again')}</button>` : ''}
        ${st === 'fail' ? `<button class="cta" id="retryr" type="button">🔁 ${T('再表演一次', 'Perform again')}</button>` : ''}
        ${st === 'done' ? `<div class="result"><div class="head"><span class="big">🎶</span><h3>${T('森林 DJ', 'Forest DJ')}<small>${T('五首歌都唱完了！', 'All five songs done!')}</small></h3></div><p>${T('琴鳥大多模仿別種鳥，像笑翠鳥、鞭鳥；學電鋸、相機的有名例子，多半是住在人類附近、聽慣這些聲音的琴鳥。', 'Lyrebirds mostly copy other birds, like kookaburras and whipbirds. The famous chainsaw and camera copies mostly come from lyrebirds living near people and used to those sounds.')}</p><p class="real">🌿 ${T('琴鳥用強壯的腳找蟲吃，一直翻土和落葉。研究估計，牠們一年在每公頃森林翻動大約 155 公噸的土和落葉，地上的枯葉變少，森林大火也比較不容易燒起來。', 'Lyrebirds scratch for bugs with strong feet. A study estimated they turn over about 155 tonnes of soil and leaf litter per hectare each year, leaving less dry litter on the ground, which can make forest fires less likely.')}</p></div><button class="ghost" id="replay" type="button">⟲ ${T('再唱一次最後一首', 'Sing the last song again')}</button>` : ''}
        <div class="levels five" role="group" aria-label="${T('歌', 'Songs')}">${M.ROUNDS.map((r, i) => `<button type="button" data-round="${i}" class="${djDone.includes(i) ? 'got' : ''}" aria-pressed="${dj.r === i}" ${i > top || st === 'listen' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : r.leave ? '🐦🐦' : '🎵'}</span><span>${T(`第 ${i + 1} 首`, `Song ${i + 1}`)}</span>${djDone.includes(i) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${djDone.includes(0) ? 'done' : ''}">${T('學會森林裡的鳥叫', 'Learn the forest birds’ calls')}</li>
          <li class="${djDone.includes(3) ? 'done' : ''}">${T('學會相機、電鋸和汽車警報', 'Learn the camera, chainsaw and car alarm')}</li>
          <li class="${djDone.includes(4) ? 'done' : ''}">${T('用「鳥群警報」留住母鳥', 'Keep her there with the “flock alarm”')}</li>
        </ul>
        ${dexHtml()}`;
      $('#listen')?.addEventListener('click', listen);
      $('#again')?.addEventListener('click', () => { dj.pos = 0; dj.leaving = false; dj.stopped = false; listen(); });
      $('#nextr')?.addEventListener('click', () => selectRound(dj.r + 1));
      $('#replay')?.addEventListener('click', () => { resetRound(dj.r); renderPanel(); });
      $('#retryr')?.addEventListener('click', () => { resetRound(dj.r); listen(); });
      panel.querySelectorAll('[data-snd]').forEach((b) => { b.addEventListener('pointerdown', (e) => { if (b.disabled) return; e.preventDefault(); pressPad(b.dataset.snd); }); b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); pressPad(b.dataset.snd); } }); });
      panel.querySelectorAll('[data-round]').forEach((b) => { b.onclick = () => selectRound(+b.dataset.round); });
      setLoose(!['listen', 'repeat'].includes(st));
      djKey = ''; updateDj();
    }
    panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { fl.showCard = fl.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); refreshDex(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  function renderLit() { document.querySelectorAll('.pads [data-snd]').forEach((b) => b.classList.toggle('lit', dj.lit === b.dataset.snd && dj.litT > 0)); }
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
  let skyKey = '', djKey = '';
  function updateSky() {
    if (tab !== 'sky' || !$('#talk')) return;
    const s = fl.s, talk = skyTalk(), diving = fl.stage === 'fly' && s.dive;
    const key = `${talk}|${diving}|${s.nap > 0}|${s.e <= 0}|${fl.stage}`;
    if (key === skyKey) return; skyKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#dive')?.classList.toggle('on', diving);
    const fb = $('#flap'); if (fb && !fl.demo) fb.disabled = s.e <= 0;
    const nb = $('#nap'); if (nb && !fl.demo) nb.classList.toggle('busy', s.nap > 0 || s.doze > 0);
    canvas?.setAttribute('aria-label', T(`海上的天空：${L(LEVEL_TEXT[lvNow().id].name)}。軍艦鳥高度 ${Math.round(s.h)} 公尺，力氣 ${Math.round(s.e)}，抓到 ${s.fish} 條魚，離小島還有 ${Math.max(0, Math.round(lvNow().dist - s.x))} 公尺。`, `Sky over the sea: ${L(LEVEL_TEXT[lvNow().id].name)}. Frigatebird at ${Math.round(s.h)} m, energy ${Math.round(s.e)}, ${s.fish} fish, ${Math.max(0, Math.round(lvNow().dist - s.x))} m to the island.`));
  }
  function updateDj() {
    if (tab !== 'dj' || !$('#talk')) return;
    const talk = djTalk(), key = `${talk}|${dj.leaving}|${dj.pos}`;
    if (key === djKey) return; djKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#pad-alarm')?.classList.toggle('alert', dj.leaving);
    canvas?.setAttribute('aria-label', T(`澳洲森林：公琴鳥在土堆上表演，母琴鳥在旁邊看。第 ${dj.r + 1} 首歌，${dj.song.length || M.ROUNDS[dj.r].len} 個聲音。`, `Australian forest: a male lyrebird performs on his mound while a female watches. Song ${dj.r + 1}, ${dj.song.length || M.ROUNDS[dj.r].len} sounds.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (fl.stage === 'fly') resetFlight();
    if (dj.stage === 'listen' || dj.stage === 'repeat') resetRound(dj.r);
    tab = next; stopRoar(); $('#float').replaceChildren(); floats.length = 0; parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'sky' ? 'none' : 'manipulation';
    renderPanel();
    if (mobile()) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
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
          <p class="eyebrow">🎧 EP.215・EP.214 · ${T('天空大盜和森林 DJ', 'The sky robber and the forest DJ')}</p>
          <h1>${T('天空海盜<em>軍艦鳥</em>和森林 DJ <em>琴鳥</em>', 'Sky pirate <em>frigatebird</em> and forest DJ <em>lyrebird</em>')}</h1>
          <p class="sub">${T('軍艦鳥是海鳥，羽毛卻不防水、不會潛水，牠怎麼在海上吃飯、睡覺？琴鳥又是怎麼把整座森林的聲音學起來的？', 'The frigatebird is a seabird whose feathers aren’t waterproof and which can’t dive. So how does it eat and sleep at sea? And how does the lyrebird learn the sounds of a whole forest?')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="sky" aria-selected="${tab === 'sky'}"><span class="n">1</span><span class="t">🏴‍☠️ ${T('天空海盜', 'Sky pirate')}<small>${T('空中搶魚、邊飛邊睡', 'Rob fish, sleep on the wing')}</small></span></button>
          <button type="button" role="tab" data-tab="dj" aria-selected="${tab === 'dj'}"><span class="n">2</span><span class="t">🎶 ${T('森林 DJ 琴鳥', 'Forest DJ lyrebird')}<small>${T('記住聲音、表演給母鳥聽', 'Remember sounds, perform for her')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game picture')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('天空海盜和森林 DJ 的三個祕密', 'Three secrets of the sky pirate and the forest DJ')}</h2>
          <div class="steps">
            <article><div class="ico">🪶</div><h3>${T('不會游泳的海鳥', 'A seabird that can’t swim')}</h3><p>${T('軍艦鳥的翅膀張開超過 2 公尺，體重卻只有大約 1 到 2 公斤，翅膀面積和體重比起來是所有鳥裡數一數二大的，很會滑翔。可是牠的羽毛不防水，不能停在海上，也不會潛水抓魚，只好當「空中海盜」。', 'A frigatebird’s wings stretch more than 2 metres, yet it weighs only about 1 to 2 kilograms. For its weight it has more wing than almost any bird, so it is a superb glider. But its feathers are not waterproof, so it can’t rest on the sea or dive for fish, and it becomes a “sky pirate”.')}</p></article>
            <article><div class="ico">😴</div><h3>${T('一天只睡 42 分鐘', 'Just 42 minutes of sleep a day')}</h3><p>${T('科學家在軍艦鳥頭上裝小小的腦波記錄器，發現牠們在海上連飛好幾天時，一天大約只睡 42 分鐘，一次大約 12 秒，常常只睡半邊大腦，多半是在上升氣流裡繞圈的時候。回到陸地上，一天會睡 12 個小時以上！', 'Scientists fitted frigatebirds with tiny brainwave recorders. Flying over the sea for days, they slept only about 42 minutes a day, around 12 seconds at a time, often with half the brain, mostly while circling in rising air. Back on land they sleep more than 12 hours a day!')}</p></article>
            <article><div class="ico">🎶</div><h3>${T('琴鳥的聲音陷阱', 'The lyrebird’s sound trap')}</h3><p>${T('公琴鳥會把別種鳥的叫聲串成一首歌。2021 年科學家發現，母鳥想離開表演台時，公鳥會假裝成「一群小鳥一起喊有危險」，連拍翅聲都學，可能是想讓母鳥不敢走。', 'A male lyrebird strings other birds’ calls into a song. In 2021 scientists found that when a female tries to leave his display, he fakes “a flock of small birds shouting danger”, wingbeats and all, perhaps so she stays put.')}</p></article>
          </div>
          <p class="more">${T('公軍艦鳥求偶時，會把喉嚨的紅色喉囊吹成像愛心的大氣球，再用嘴巴敲出咚咚聲。琴鳥則是森林的「園丁」：用腳找蟲吃的時候一直翻土，研究估計一年在每公頃森林翻動大約 155 公噸的土和落葉。', 'When courting, a male frigatebird blows his red throat pouch into a huge heart-shaped balloon and drums on it with his bill. The lyrebird is the forest’s gardener: scratching for bugs, it keeps turning the soil, about 155 tonnes of soil and leaf litter per hectare a year by one estimate.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》兩集：軍艦鳥的紅色氣球、不防水的羽毛、空中搶劫和邊飛邊睡，還有琴鳥這位森林裡的頂級 DJ 和聲音駭客。', 'This experiment game goes with two episodes of Science Good Listen: the frigatebird’s red balloon, its unwaterproof feathers, mid-air robbery and sleep on the wing, and the lyrebird, the forest’s top DJ and sound hacker.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的天空冰原島聽故事', 'Listen on Sky & Ice Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/214/">🎧 EP.214｜${T('到宇宙島的雨林島聽琴鳥的故事', 'Hear the lyrebird story on Rainforest Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); skyKey = ''; djKey = '';
    canvas.style.touchAction = tab === 'sky' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      if (tab === 'sky') {
        if (fl.stage === 'ready') { startFlight(); return; }
        if (fl.stage === 'fly' && !fl.demo) { ac(); fl.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (dj.stage === 'repeat') {
        const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
        const hit = M.SOUNDS.slice(0, M.ROUNDS[dj.r].pool).find((id) => Math.hypot(SND[id].at[0] - x, SND[id].at[1] - y) < 46);
        if (hit) pressPad(hit);
      } else if (dj.stage === 'ready') listen();
    };
    canvas.onpointerup = canvas.onpointercancel = () => { fl.held.cv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：天空海盜——空白鍵或 ↓ 俯衝、↑ 拍翅膀、Z 打盹；森林 DJ——1 到 6 唱聲音、7 或 A 鳥群警報
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-card], [data-round], input')) return;
    if (tab === 'sky') {
      if (fl.stage === 'fly' && !fl.demo) {
        if ([' ', 'ArrowDown', 's', 'S'].includes(e.key)) { fl.held.key = true; e.preventDefault(); }
        else if (['ArrowUp', 'w', 'W'].includes(e.key)) { if (!e.repeat) flap(); e.preventDefault(); }
        else if (['z', 'Z', 'n', 'N'].includes(e.key)) { if (!e.repeat) nap(); e.preventDefault(); }
      } else if (fl.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startFlight(); e.preventDefault(); }
    } else {
      if (dj.stage === 'repeat' && !e.repeat) {
        const k = '123456'.indexOf(e.key);
        if (k >= 0 && k < M.ROUNDS[dj.r].pool) { pressPad(M.SOUNDS[k]); e.preventDefault(); }
        else if (e.key === '7' || e.key === 'a' || e.key === 'A') { pressPad('alarm'); e.preventDefault(); }
      } else if (dj.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { listen(); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => { if ([' ', 'ArrowDown', 's', 'S'].includes(e.key)) fl.held.key = false; });
  window.addEventListener('blur', () => { fl.held = { btn: false, cv: false, key: false }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'sky') { stepSky(dt); world(); drawSky(); }
      else { Object.assign(view, VIEW.dj); fit(); stepDj(dt); world(); drawForest(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { fl.lv = unlockedLevel(); fl.s = M.start(fl.lv); }
  if (djDone.length) resetRound(unlockedRound()); else resetRound(0);
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__skypirate = {
    fl, dj, M, startFlight, retry, demo, selectLevel, setTab, flap, nap, listen, pressPad, selectRound, resetRound,
    play(i) { if (i !== undefined) fl.lv = i; resetFlight(); fl.auto = true; startFlight(); },
    answer() { if (dj.stage === 'repeat') { if (dj.leaving) pressPad('alarm'); else pressPad(dj.song[dj.pos]); } },
    get cards() { return cards; }, get cleared() { return cleared; }, get djDone() { return djDone; }, get cam() { return cam; },
  };
})();
