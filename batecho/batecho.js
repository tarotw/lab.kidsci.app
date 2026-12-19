'use strict';
// 蝙蝠的夜空聲納戰——當一隻蝙蝠在黑暗中抓蛾：點一下叫一聲，聲音圈碰到東西彈回來，回聲回到耳朵才看得見（夜空獵蛾）。
// 回聲越快回來＝越近；回聲還沒回來就再叫會亂掉；靠近要叫得快（進食嗡嗡聲）；會聽的蛾會俯衝；虎蛾的卡嗒聲讓距離算錯。
// 再到蝙蝠研究站：回聲尺、長鼻蝠和龍舌蘭、死亡金屬低吼、帶病毒不生病、紫外線發光（研究站）。規則和數字來自 batecho-model.js。
(() => {
  const C = window.CONFIG, M = window.BatechoModel;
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
  const fmt = (v, n = 1) => v.toFixed(n);

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    echo: { ico: '🔊', name: ['第一次聽回聲', 'First echoes'], short: ['回聲', 'Echoes'] },
    buzz: { ico: '🎵', name: ['靠近要叫得快', 'Buzz to catch'], short: ['嗡嗡聲', 'Buzz'] },
    ear: { ico: '👂', name: ['會聽的蛾和樹林', 'Moths with ears'], short: ['耳朵蛾', 'Ears'] },
    jam: { ico: '🐯', name: ['卡嗒卡嗒的虎蛾', 'The clicking tiger moth'], short: ['虎蛾', 'Tiger'] },
    y2009: { ico: '🔬', name: ['2009 實驗：干擾聲納的虎蛾', '2009: the sonar-jamming moth'], short: ['2009', '2009'] },
  };
  const READY = {
    echo: ['你是一隻<b>蝙蝠</b>，夜裡黑漆漆！<b>點一下畫面</b>＝叫一聲，蝙蝠也會往那裡飛。聲音圈碰到蛾會<b>彈回來</b>，回聲回到耳朵時，才看得見牠一下下。<b>越近，回聲越快回來</b>。抓 2 隻蛾！', 'You are a <b>bat</b>, and the night is pitch black! <b>Tap the screen</b> to call, and the bat flies that way too. The sound ring <b>bounces back</b> off a moth, and only when the echo reaches your ears do you see it for a moment. <b>The closer it is, the sooner the echo returns</b>. Catch 2 moths!'],
    buzz: ['蛾飛得更快了！回聲只告訴你牠<b>剛才</b>在哪裡。靠近時要<b>叫得很快</b>（像真蝙蝠的「進食嗡嗡聲」），回聲夠新才抓得到。可是<b>回聲還沒回來就再叫</b>，回聲會亂掉喔！抓 3 隻。', 'These moths are faster! An echo only tells you where a moth <b>was</b>. Up close, <b>call very fast</b> (like a real bat’s “feeding buzz”) so your echoes are fresh enough to catch it. But if you <b>call again before the echo is back</b>, the echoes get mixed up! Catch 3.'],
    ear: ['這些蛾<b>有耳朵</b>！聽到你的叫聲就會<b>俯衝閃躲</b>。樹林裡還有<b>看不見的樹枝</b>，也只有回聲會告訴你在哪裡，撞到就失敗。抓 3 隻。', 'These moths <b>have ears</b>! When they hear your call they <b>dive away</b>. The wood also has <b>invisible branches</b> that only echoes can show you, and hitting one ends the hunt. Catch 3.'],
    jam: ['有一隻<b>虎蛾</b>會發出「卡嗒卡嗒」聲！蝙蝠會把卡嗒聲當成回聲，<b>距離就算錯</b>（青色的假影子）。聽到一聲響，不一定是你的回聲！等卡嗒聲停下來再衝。抓 3 隻（抓到虎蛾多一顆星）。', 'A <b>tiger moth</b> here makes “click-click” sounds! The bat takes the clicks for echoes and <b>gets the distance wrong</b> (cyan fake shadows). Not every sound you hear is your own echo! Wait for the clicking to stop, then dash in. Catch 3 (catch the tiger moth for an extra star).'],
    y2009: ['真實實驗！2009 年，科學家讓<b>大棕蝠</b>在飛行室裡抓<b>綁在細線上的蛾</b>：兩隻發聲器被拿掉、不會出聲的蛾，和一隻會卡嗒的虎蛾 <b>Bertholdia trigona</b>。三隻都抓到！', 'A real experiment! In 2009 scientists let <b>big brown bats</b> hunt <b>moths tied to fine threads</b> in a flight room: two moths whose sound organs had been removed, and one clicking tiger moth, <b>Bertholdia trigona</b>. Catch all three!'],
  };
  const FAIL = {
    time: ['<b>天亮了！</b>肚子還是空空的，只好飛回山洞。', '<b>Dawn!</b> Your tummy is still empty, so it is back to the cave.'],
    crash: ['<b>砰！撞到樹枝了。</b>黑暗中的樹枝，只有<b>回聲</b>看得到。', '<b>Bonk! You hit a branch.</b> In the dark, branches only show up in <b>echoes</b>.'],
  };
  const REC = {
    echo: { ico: '🔊', name: ['回聲測距', 'Echo ranging'], date: ['÷2', '÷2'], how: ['過第 1 關', 'Clear level 1'], text: ['聲音飛出去、碰到東西、再飛回來。<b>距離＝聲速×來回時間÷2</b>（要除以 2，因為聲音走了去和回兩趟）。20°C 時聲速大約每秒 343 公尺，4 公尺外的蛾，回聲大約 23 毫秒就回來了。', 'Sound flies out, hits something and flies back. <b>Distance = speed of sound × round-trip time ÷ 2</b> (divide by 2 because the sound travelled there and back). At 20°C sound travels about 343 metres a second, so the echo from a moth 4 metres away returns in about 23 milliseconds.'] },
    buzz: { ico: '🎵', name: ['進食嗡嗡聲', 'Feeding buzz'], date: ['200/s', '200/s'], how: ['過第 2 關', 'Clear level 2'], text: ['蝙蝠找蟲時叫得慢，發現獵物後越叫越快，最後衝刺像<b>嗡嗡聲</b>，一秒可以叫到大約 200 聲（看種類）。越近，回聲越快回來，才能叫得這麼快又不會亂掉。', 'A searching bat calls slowly; once it finds prey it calls faster and faster, and the final dash sounds like a <b>buzz</b> of up to about 200 calls a second (depending on the species). The closer the prey, the sooner each echo returns, so the bat can call that fast without mixing them up.'] },
    ear: { ico: '👂', name: ['有耳朵的蛾', 'Moths with ears'], date: ['耳朵', 'Ears'], how: ['過第 3 關', 'Clear level 3'], text: ['很多蛾有<b>聽得到蝙蝠超音波的耳朵</b>。聽到蝙蝠靠近，有的急轉、繞圈，有的直直<b>俯衝</b>到草叢裡。科學家發現，同一種聲音，不同的蛾逃法不一樣，連同一種蛾的不同隻都不一樣。', 'Many moths have <b>ears that hear bat ultrasound</b>. When a bat comes near, some make sharp turns and loops and others <b>power-dive</b> into the grass. Scientists found that different moths, and even individuals of the same species, escape the same sound in different ways.'] },
    jam: { ico: '🐯', name: ['虎蛾的卡嗒聲', 'Tiger moth clicks'], date: ['卡嗒', 'Click'], how: ['過第 4 關', 'Clear level 4'], text: ['虎蛾用身體兩側的<b>鼓膜器</b>發出超音波卡嗒聲。可是卡嗒聲不只一種用途：有的是「我很難吃」的<b>警告</b>，有的讓蝙蝠<b>嚇一跳</b>，Bertholdia 虎蛾的卡嗒聲則會<b>干擾聲納</b>，讓蝙蝠把距離算錯。不是每一隻蛾都會干擾喔！', 'Tiger moths make ultrasonic clicks with <b>tymbal organs</b> on their sides. Clicks have more than one use: some say “I taste horrible” as a <b>warning</b>, some <b>startle</b> the bat, and the clicks of the Bertholdia tiger moth <b>jam the sonar</b> so the bat misjudges the distance. Not every moth jams!'] },
    y2009: { ico: '🔬', name: ['2009 飛行室實驗', 'The 2009 flight-room test'], date: ['2009', '2009'], how: ['過第 5 關', 'Clear level 5'], text: ['Corcoran 等人讓大棕蝠抓綁在細線上的 <b>Bertholdia trigona</b> 虎蛾：發聲器被拿掉的蛾很容易被抓到，會卡嗒的蛾卻常常讓蝙蝠<b>撲空</b>。2011 年的後續研究發現，卡嗒聲主要是讓蝙蝠<b>把距離算錯</b>。', 'Corcoran and colleagues let big brown bats hunt <b>Bertholdia trigona</b> tiger moths tied to threads: moths with their sound organs removed were caught easily, but clicking moths often made the bats <b>miss</b>. A 2011 follow-up found the clicks mainly make the bat <b>misjudge the distance</b>.'] },
    oops: { ico: '💫', name: ['黑暗中的意外', 'Accident in the dark'], date: ['失敗', 'Oops'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], text: ['天亮了、撞到樹枝……真蝙蝠也會出錯。牠們靠的是<b>一直叫、一直聽</b>，再把聽到的東西記在腦子裡，下次就繞得過去。', 'Dawn, a branch in the face… real bats make mistakes too. They rely on <b>calling and listening all the time</b> and remembering what they heard, so next time they fly round it.'] },
    mixup: { ico: '😵', name: ['回聲亂掉了', 'Mixed-up echoes'], date: ['太快', 'Too fast'], how: ['回聲還沒回來就再叫一次', 'Call again before an echo is back'], text: ['回聲還沒回來就又叫，蝙蝠會把<b>舊的回聲當成新的</b>，距離就算錯了。所以真蝙蝠在遠的地方叫得慢，<b>等回聲回來</b>再叫；靠近時回聲很快，才叫得快。', 'If a bat calls again before the echo is back, it takes <b>the old echo for the new one</b> and gets the distance wrong. So real bats call slowly when things are far away, <b>waiting for the echo</b>, and only call fast up close, where echoes return quickly.'] },
    ruler: { ico: '📏', name: ['回聲尺', 'Echo ruler'], date: ['343 m/s', '343 m/s'], how: ['研究站：回聲尺', 'Lab: echo ruler'], text: ['聲速會跟著<b>溫度</b>變：0°C 大約每秒 331 公尺，20°C 大約 343 公尺。天冷時聲音跑得慢一點，同樣的距離，回聲晚一點點回來。算距離時，別忘了<b>除以 2</b>！', 'The speed of sound changes with <b>temperature</b>: about 331 metres a second at 0°C and about 343 at 20°C. In the cold, sound travels a little slower, so the echo from the same distance comes back a tiny bit later. And when you work out the distance, remember to <b>divide by 2</b>!'] },
    agave: { ico: '🌵', name: ['長鼻蝠和龍舌蘭', 'Long-nosed bats and agave'], date: ['花粉', 'Pollen'], how: ['研究站：龍舌蘭', 'Lab: agave'], text: ['<b>小長鼻蝠</b>晚上用長長的舌頭喝龍舌蘭花的花蜜，臉上沾滿花粉，再帶到下一朵花，幫龍舌蘭<b>授粉</b>。可是種來做龍舌蘭酒的龍舌蘭，常在開花前就被砍掉，所以有人推動「<b>蝙蝠友善</b>」：留一些龍舌蘭開花給蝙蝠。這種蝙蝠的數量回升，2018 年從美國瀕危名單中除名。', '<b>Lesser long-nosed bats</b> drink agave nectar at night with their long tongues, get their faces covered in pollen and carry it to the next flower, <b>pollinating</b> the agave. But agaves grown for tequila are usually cut before they flower, so some growers now go “<b>bat-friendly</b>” and let some agaves bloom for the bats. The species has recovered and was taken off the US endangered list in 2018.'] },
    growl: { ico: '🤘', name: ['死亡金屬主唱', 'Death-metal singer'], date: ['2022', '2022'], how: ['研究站：死亡金屬', 'Lab: death metal'], text: ['2022 年，科學家用<b>每秒 25 萬格</b>的高速攝影看水鼠耳蝠的喉嚨：高高的回聲定位叫聲靠很薄的<b>聲膜</b>，低沉的吼聲靠<b>假聲帶</b>（室帶），跟死亡金屬歌手的低吼一樣！兩種加起來，音域大約 <b>7 個八度</b>。', 'In 2022 scientists filmed the voice boxes of Daubenton’s bats at <b>250,000 frames a second</b>: the high echolocation calls come from thin <b>vocal membranes</b>, and the low growls from the <b>false vocal folds</b> (ventricular folds), just like a death-metal singer’s growl! Together they span about <b>7 octaves</b>.'] },
    virus: { ico: '🦠', name: ['帶病毒不生病', 'Viruses without illness'], date: ['STING', 'STING'], how: ['研究站：病毒', 'Lab: viruses'], text: ['蝙蝠身上找得到很多病毒，卻常常不生病。2018 年的研究發現，蝙蝠身體裡的警報器 <b>STING</b> 有一個小突變，讓警報<b>變小聲</b>，不會一直發炎。科學家猜這和<b>飛行</b>有關：飛行很耗能，細胞裡會跑出 DNA 碎片。還在研究中。', 'Many viruses are found in bats, yet bats often do not get sick. A 2018 study found that the bat’s alarm sensor <b>STING</b> has a small mutation that <b>turns the alarm down</b>, so it does not keep causing inflammation. Scientists think this may be linked to <b>flight</b>: flying uses lots of energy and lets DNA fragments leak inside cells. It is still being studied.'] },
    glow: { ico: '🔦', name: ['會發光的翅膀', 'Glowing wings'], date: ['2025', '2025'], how: ['研究站：紫外線', 'Lab: UV light'], text: ['2025 年，科學家用<b>紫外線</b>照博物館裡六種北美蝙蝠的標本，<b>翅膀、後腳和尾巴的膜</b>都發出綠光。為什麼會發光？<b>還不知道</b>，也有科學家認為可能和標本保存的方法有關。', 'In 2025 scientists shone <b>ultraviolet light</b> on museum specimens of six North American bat species, and their <b>wings, hind legs and tail membranes</b> all glowed green. Why? <b>Nobody knows yet</b>, and some scientists think the way the specimens were preserved may play a part.'] },
  };
  const ST_TEXT = {
    ruler: { ico: '📏', name: ['回聲尺', 'Echo ruler'] },
    agave: { ico: '🌵', name: ['龍舌蘭', 'Agave'] },
    growl: { ico: '🤘', name: ['死亡金屬', 'Death metal'] },
    virus: { ico: '🦠', name: ['病毒', 'Viruses'] },
    glow: { ico: '🔦', name: ['紫外線', 'UV light'] },
  };
  const GROWL_TEXT = {
    hunt: { ico: '🦟', q: ['黑漆漆的池塘上，要找到小蟲子', 'Finding a tiny insect over a pitch-black pond'] },
    fight: { ico: '😠', q: ['另一隻蝙蝠來搶我的位置！', 'Another bat is trying to steal my spot!'] },
    tree: { ico: '🌳', q: ['飛過樹林，要知道樹枝在哪裡', 'Flying through trees and finding the branches'] },
    grump: { ico: '😤', q: ['擠在山洞裡，旁邊的蝙蝠一直推我', 'Packed in the cave, and the bat next to me keeps shoving'] },
  };
  const GLOW_TEXT = { wing: ['翅膀', 'Wings'], foot: ['後腳', 'Hind feet'], tail: ['尾巴的膜', 'Tail membrane'] };

  // ---------- 狀態 ----------
  let records = load('kidsci-batecho-records', []).filter((k) => REC[k]);
  let best = load('kidsci-batecho-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-batecho-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', tgt: null, keys: { l: 0, r: 0, u: 0, d: 0 }, callQ: false, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, said: {}, lastEv: {} };
  const rs = { st: 'ruler', ruler: { i: 0, phase: 'idle', t0: 0, ans: null, order: [0, 1, 2] }, agave: { at: -1, carry: -1, done: [], visit: [], fly: null, msg: null, q: null }, growl: { i: 0, wrong: null, play: null }, virus: { mode: 'normal', flaps: 0, hurt: 0, virus: 60, fail: false, won: false, flapT: -9, frags: [] }, glow: { found: {}, lx: 500, ly: 300, last: null } };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-batecho-records', records);
    return true;
  }

  // ---------- 聲音（可以關；超音波聽不到，用聽得到的聲音代替） ----------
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss(f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const chirp = () => tone('sine', 2900, 1700, 0.05, 0.07);
  const echoPing = (d) => { const k = clamp(d, 0, 12) * 120; tone('sine', 3800 - k, 3300 - k, 0.04, 0.05); };
  const tick = () => hiss(6000, 5000, 0.018, 0.08);
  const crunch = () => { hiss(1500, 600, 0.08, 0.12); hiss(1200, 500, 0.08, 0.1, 0.09); };
  const bonk = () => { tone('sine', 220, 60, 0.35, 0.25); hiss(500, 150, 0.3, 0.1); };
  const whoosh = () => hiss(1200, 300, 0.25, 0.08);
  const wobble = () => { tone('square', 520, 300, 0.16, 0.04); tone('square', 380, 560, 0.16, 0.03, 0.08); };
  function growlSound() { const a = ac(); if (!a) return; for (let i = 0; i < 6; i++) tone('sawtooth', 95 + rnd(-10, 10), 80, 0.12, 0.1, i * 0.09); hiss(700, 300, 0.6, 0.07); }
  function memSound() { for (let i = 0; i < 4; i++) tone('sine', 3200, 2100, 0.05, 0.07, i * 0.12); }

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
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(8,14,24,.78)', maxW = 9999 } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; let s = str;
    while (ctx.measureText(s).width + 16 > maxW && s.length > 4) s = s.slice(0, -2) + '…';
    const w = ctx.measureText(s).width + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(s, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    if (big) live.forEach((o) => { if (!o.classList.contains('big')) o.remove(); });
    else if (live.some((o) => o.classList.contains('big'))) return; // 大字（抓到了、過關）還在時，小字先不出來
    let top = clamp(py, 90, Math.max(90, ch - 50));
    el.style.left = `${clamp(px, 110, cw - 110)}px`; el.style.top = `${top}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
    // 不要跟畫面上還在的字疊在一起：疊到就往下移，移不下就把舊的拿掉
    const others = [...box.children].filter((o) => o !== el);
    const hit = () => { const r = el.getBoundingClientRect(); return others.find((o) => { const q = o.getBoundingClientRect(); return r.left < q.right && q.left < r.right && r.top < q.bottom + 4 && q.top < r.bottom + 4; }); };
    for (let i = 0; i < 4 && hit(); i++) { top += 40; el.style.top = `${top}px`; }
    for (let o = hit(); o; o = hit()) o.remove();
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'dust') { p.vy += 40 * dt; p.vx *= 1 - dt * 2; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y, n = 90) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < n / 3; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function sparks(x, y, col, n = 14) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7), col); } }

  // ---------- 畫蝙蝠和蛾（單位：翅膀張開大約 60） ----------
  /** o：flap 拍翅、open 嘴巴張開（叫）、dizzy 頭昏、nose 長鼻子、glow 發光的邊、body 顏色 */
  function bat(x, y, s, ang, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(ang);
    const f = Math.sin(o.flap || 0), body = o.body || '#5b4636', wing = o.wing || '#3a2c24';
    if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 14; }
    // 翅膀（從上面看：往兩邊張開）
    ctx.fillStyle = wing;
    for (const k of [-1, 1]) {
      const tip = 30, span = k * (22 + f * 8);
      ctx.beginPath(); ctx.moveTo(4, k * 3); ctx.quadraticCurveTo(6, span * 0.6, -2, span); ctx.quadraticCurveTo(-6, span * 0.78, -10, span * 0.72);
      ctx.quadraticCurveTo(-12, span * 0.5, -16, span * 0.55); ctx.quadraticCurveTo(-14, span * 0.3, -12, k * 4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(2, k * 3); ctx.lineTo(-2, span); ctx.moveTo(0, k * 3); ctx.lineTo(-10, span * 0.72); ctx.stroke();
      void tip;
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(-2, 0, 11, 6.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(9, 0, 5.5, 0, 7); ctx.fill();
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(10, k * 2); ctx.lineTo(16, k * 6); ctx.lineTo(11, k * 5); ctx.closePath(); ctx.fill(); }
    if (o.nose) { ctx.beginPath(); ctx.ellipse(16, 0, 6, 2.2, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = o.dizzy ? '#ff9a6a' : '#ffe9a8'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(11.5, k * 2.2, 1.2, 0, 7); ctx.fill(); }
    if (o.open) { ctx.fillStyle = '#2a0d0d'; ctx.beginPath(); ctx.arc(14, 0, 1.8, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function moth(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = o.alpha ?? 1;
    const w = Math.abs(Math.sin(time * 26 + x)) * 0.5 + 0.5, col = o.col || '#ffd56a';
    if (o.glow !== false) { ctx.shadowColor = col; ctx.shadowBlur = 12; }
    if (o.dash) { ctx.setLineDash([3, 3]); ctx.strokeStyle = col; ctx.lineWidth = 1.6; }
    for (const k of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(k * 12 * w, -9); ctx.lineTo(k * 10 * w, 3); ctx.closePath();
      ctx.moveTo(0, 1); ctx.lineTo(k * 8 * w, 9); ctx.lineTo(k * 2, 5); ctx.closePath();
      if (o.dash) ctx.stroke(); else { ctx.fillStyle = col; ctx.fill(); }
    }
    ctx.setLineDash([]); ctx.shadowBlur = 0;
    if (o.stripes && !o.dash) { ctx.strokeStyle = '#3a1a06'; ctx.lineWidth = 1.4; for (const k of [-1, 1]) for (let i = 1; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(k * 3 * i * w, -6 + i); ctx.lineTo(k * (3 * i + 2) * w, 1 + i); ctx.stroke(); } }
    ctx.fillStyle = o.dash ? col : '#5a3a18'; ctx.fillRect(-1.3, -5, 2.6, 11);
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // ---------- 玩法一：夜空獵蛾 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, tgt: null, callQ: false, demo: false, auto: false, flash: 0, result: null, said: {}, lastEv: {} });
    cg.keys = { l: 0, r: 0, u: 0, d: 0 };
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
    cg.s = M.start(cg.lv, cg.auto || cg.demo ? undefined : (Math.random() * 1e9) | 0);
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; resetGame(); startGame('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.result = res; cg.tgt = null; cg.callQ = false;
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s);
      confetti(cw / 2, ch * 0.45); fanfare(); cg.flash = 0.5;
      floatText(lvNow().id === 'y2009' ? T('🔬 實驗成功！', '🔬 Experiment done!') : T('🦇 吃飽了！', '🦇 Full tummy!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-batecho-stars', best); }
        unlock(['echo', 'buzz', 'ear', 'jam', 'y2009'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      if (res === 'crash') bonk();
      floatText(res === 'crash' ? T('💥 撞到樹枝！', '💥 Hit a branch!') : T('🌅 天亮了！', '🌅 Dawn!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) unlock('oops');
    }
    renderPanel();
  }
  function inputNow() {
    const k = cg.keys, kx = k.r - k.l, ky = k.d - k.u;
    const call = cg.callQ; cg.callQ = false;
    if (kx || ky) return { kx, ky, call };
    if (cg.tgt) return { steer: true, tx: cg.tgt.x, ty: cg.tgt.y, call };
    return { call };
  }
  function queueCall() { if (cg.stage === 'play' && !cg.demo && !cg.auto) cg.callQ = true; }
  function onEvents(ev, s) {
    const b = s.bat, bx = W.sx(b.x), by = W.sy(b.y);
    for (const e of ev) {
      if (e === 'call') chirp();
      else if (e === 'echo') { echoPing(s.lastEcho ? s.lastEcho.d : 4); }
      else if (e === 'click') { tick(); }
      else if (e === 'phantom') { if (!cg.said.phantom) { cg.said.phantom = 1; floatText(T('👻 假回聲？', '👻 A fake echo?'), bx, by - 40); } }
      else if (e === 'blur') { floatText(T('〰️ 距離糊掉了', '〰️ Range blurred'), bx, by - 50); }
      else if (e === 'garble') { wobble(); floatText(T('😵 回聲亂掉了！', '😵 Echoes mixed up!'), bx, by - 40); if (!cg.demo && !cg.auto && unlock('mixup')) renderPanel(); }
      else if (e === 'dive') { whoosh(); floatText(T('👂 蛾聽到了！俯衝！', '👂 It heard you! Dive!'), cw / 2, ch * 0.24); }
      else if (e === 'burst') { floatText(T('🐯 卡嗒卡嗒！', '🐯 Click-click!'), cw / 2, ch * 0.24); }
      else if (e === 'rest') { floatText(T('🤫 卡嗒聲停了！衝！', '🤫 Clicks stopped! Go!'), cw / 2, ch * 0.24); }
      else if (e === 'catch' || e === 'catchTiger') {
        crunch(); ding(); buzz(40); cg.flash = 0.18;
        const p = s.lastCatch; confetti(W.sx(p.x), W.sy(p.y), 40);
        floatText(e === 'catchTiger' ? T('🐯 抓到虎蛾！', '🐯 Tiger moth caught!') : T(`🦋 抓到了！${s.caught}/${lvNow().need}`, `🦋 Got it! ${s.caught}/${lvNow().need}`), W.sx(p.x), W.sy(p.y) - 40, true);
      } else if (e === 'miss') { cg.lastEv.miss = s.t; whoosh(); floatText(T('💨 撲空！回聲太舊了', '💨 Missed! Echo too old'), bx, by - 40); }
    }
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto;
    cg.acc += dt * (cg.auto ? 2 : 1);
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const inp = auto ? M.autopilot(cg.s) : inputNow();
      if (auto && inp.steer) cg.tgt = { x: inp.tx, y: inp.ty };
      M.step(cg.s, inp, DT);
      if (cg.s.ev.length) onEvents(cg.s.ev, cg.s);
      if (cg.s.res) { finish(cg.s.res); break; }
    }
    updatePlay();
  }

  // ---------- 畫「夜空獵蛾」 ----------
  const W = { ox: 0, oy: 0, sc: 1, top: 64, sx: (x) => x, sy: (y) => y };
  function layout() {
    const top = narrow ? 64 : 70, bottom = narrow ? 30 : 34;
    W.sc = Math.min(cw / M.WM, (ch - top - bottom) / M.HM);
    W.ox = (cw - M.WM * W.sc) / 2; W.oy = top + (ch - top - bottom - M.HM * W.sc) / 2; W.top = top;
    W.sx = (x) => W.ox + x * W.sc; W.sy = (y) => W.oy + y * W.sc;
  }
  const toWorld = (px, py) => ({ x: clamp((px - W.ox) / W.sc, 0.3, M.WM - 0.3), y: clamp((py - W.oy) / W.sc, 0.3, M.HM - 0.3) });
  function drawSky(L0, s) {
    const room = L0.room, dawn = cg.stage === 'fail' && cg.result === 'time' ? clamp(cg.endT / 1.5, 0, 1) : 0;
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, room ? '#0b0f17' : '#050a1c'); g.addColorStop(0.7, room ? '#0e131c' : '#0b1530'); g.addColorStop(1, room ? '#12161e' : '#101a22');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    if (dawn) { const dg = ctx.createLinearGradient(0, ch * 0.3, 0, ch); dg.addColorStop(0, 'rgba(255,170,90,0)'); dg.addColorStop(1, `rgba(255,170,90,${0.55 * dawn})`); ctx.fillStyle = dg; ctx.fillRect(0, 0, cw, ch); }
    if (!room) {
      for (let i = 0; i < 60; i++) { const x = (i * 97.3) % cw, y = (i * 53.7) % (ch * 0.8); ctx.globalAlpha = 0.25 + 0.25 * Math.sin(time * 1.5 + i); ctx.fillStyle = '#cfe0ff'; ctx.fillRect(x, y, 1.5, 1.5); }
      ctx.globalAlpha = 1;
      text('🌙', cw - 30, W.top + 26, { size: 22, outline: null });
      // 地面的草叢剪影
      ctx.fillStyle = '#04070c'; ctx.beginPath(); ctx.moveTo(0, ch);
      for (let x = 0; x <= cw + 20; x += 18) ctx.lineTo(x, W.sy(M.HM) - 4 - (Math.sin(x * 0.07) * 0.5 + 0.5) * 10);
      ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    } else {
      // 飛行室：牆、紅外線攝影機
      ctx.strokeStyle = '#2b3442'; ctx.lineWidth = 4; ctx.strokeRect(W.sx(0.1), W.sy(0.1), M.WM * W.sc - 0.2 * W.sc, M.HM * W.sc - 0.2 * W.sc);
      ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 1; i < 8; i++) ctx.fillRect(W.sx(i * 2), W.sy(0.1), 1, M.HM * W.sc - 0.2 * W.sc);
      text('📹', W.sx(0.7), W.sy(0.7), { size: 16, outline: null }); text('📹', W.sx(M.WM - 0.7), W.sy(0.7), { size: 16, outline: null });
      ctx.fillStyle = Math.sin(time * 4) > 0 ? '#ff4a4a' : '#5a1a1a'; ctx.beginPath(); ctx.arc(W.sx(1.2), W.sy(0.5), 3, 0, 7); ctx.fill();
      text(T('飛行室（紅外線攝影）', 'Flight room (infrared camera)'), W.sx(M.WM / 2), W.sy(M.HM) - 10, { size: narrow ? 10 : 12, color: '#5d6b80', outline: null });
    }
  }
  function drawRings(s) {
    const sc = W.sc, t = s.t;
    ctx.lineWidth = 2;
    for (const c of s.calls) {
      const r = M.C * (t - c.t); if (r <= 0) continue;
      ctx.strokeStyle = `rgba(255,213,106,${0.55 * (1 - r / M.RING_MAX)})`;
      ctx.beginPath(); ctx.arc(W.sx(c.x), W.sy(c.y), r * sc, 0, 7); ctx.stroke();
    }
    // 回聲：只畫朝向蝙蝠的那一段（回來的聲音）
    const b = s.bat;
    for (const e of s.refl) {
      const r = M.C * (t - e.t); if (r <= 0) continue;
      const a = Math.atan2(b.y - e.y, b.x - e.x), col = e.obj === 'branch' ? '205,150,100' : '255,240,180';
      ctx.strokeStyle = `rgba(${col},${0.85 * (1 - r / 12)})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W.sx(e.x), W.sy(e.y), r * sc, a - 0.45, a + 0.45); ctx.stroke();
    }
    // 虎蛾的卡嗒聲：青色鋸齒圈
    for (const c of s.clicks) {
      const r = M.C * (t - c.t) * sc; if (r <= 1) continue;
      ctx.strokeStyle = `rgba(120,240,255,${0.7 * (1 - r / (12 * sc))})`; ctx.lineWidth = 1.6;
      ctx.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * 6.283, rr = r + (i % 2 ? 4 : -4); ctx.lineTo(W.sx(c.x) + Math.cos(a) * rr, W.sy(c.y) + Math.sin(a) * rr); } ctx.stroke();
    }
  }
  function drawImages(s) {
    const L0 = lvNow(), t = s.t, ms = Math.max(0.5, W.sc / 26);
    // 記住的樹枝（淡淡的虛線）
    ctx.setLineDash([5, 6]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(205,150,100,.28)';
    for (const bi of Object.keys(s.seen || {})) { const br = s.branches[bi]; ctx.beginPath(); ctx.moveTo(W.sx(br[0]), W.sy(br[1])); ctx.lineTo(W.sx(br[2]), W.sy(br[3])); ctx.stroke(); }
    ctx.setLineDash([]);
    for (const im of s.images) {
      const age = t - im.t, a = 1 - age / M.LIFE[im.kind], x = W.sx(im.x), y = W.sy(im.y);
      if (im.kind === 'branch') {
        const br = s.branches[im.bi], dx = br[2] - br[0], dy = br[3] - br[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
        ctx.strokeStyle = `rgba(230,170,110,${a})`; ctx.lineWidth = Math.max(3, W.sc * 0.18); ctx.lineCap = 'round'; ctx.shadowColor = '#e0a060'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.moveTo(x - ux * 1.1 * W.sc, y - uy * 1.1 * W.sc); ctx.lineTo(x + ux * 1.1 * W.sc, y + uy * 1.1 * W.sc); ctx.stroke(); ctx.shadowBlur = 0;
      } else if (im.kind === 'moth') {
        moth(x, y, ms, { alpha: a, col: im.tiger ? '#ffa04a' : '#ffe08a', stripes: im.tiger });
        if (age < 0.9) chip(`${fmt(im.d)} m`, x + 14, y - 26, { size: 11, color: '#fff3d6', bg: `rgba(8,14,24,${0.75 * a})` });
      } else if (im.kind === 'phantom') {
        moth(x, y, ms, { alpha: a, col: '#78f0ff', dash: true }); text('?', x, y - 16 * ms, { size: 14, color: `rgba(120,240,255,${a})`, outline: null });
      } else if (im.kind === 'blur') {
        ctx.fillStyle = `rgba(255,160,74,${0.35 * a})`; ctx.beginPath(); ctx.ellipse(x, y, 34 * ms, 12 * ms, Math.atan2(im.y - s.bat.y, im.x - s.bat.x), 0, 7); ctx.fill();
        text('〰️', x, y, { size: 14, outline: null });
      } else if (im.kind === 'garble') {
        ctx.strokeStyle = `rgba(255,100,90,${a})`; ctx.setLineDash([4, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 12 * ms, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        text('?', x, y, { size: 14, color: `rgba(255,120,110,${a})`, outline: null });
      }
    }
    // 鎖定：回聲夠新的蛾
    for (const m of s.moths) {
      if (!m.alive || t - m.lockT > L0.lock) continue;
      const im = [...s.images].reverse().find((q) => q.kind === 'moth' && q.mid === m.id); if (!im) continue;
      const x = W.sx(im.x), y = W.sy(im.y), r = 16 + 3 * Math.sin(time * 18);
      ctx.strokeStyle = '#7cf0a4'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5)); ctx.lineTo(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5)); ctx.stroke(); }
    }
  }
  /** 遊戲結束：開燈，看看東西真正在哪裡。 */
  function drawReveal(s, k) {
    ctx.globalAlpha = k;
    ctx.strokeStyle = '#8a6440'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(4, W.sc * 0.2);
    for (const br of s.branches) { ctx.beginPath(); ctx.moveTo(W.sx(br[0]), W.sy(br[1])); ctx.lineTo(W.sx(br[2]), W.sy(br[3])); ctx.stroke(); }
    for (const m of s.moths) {
      if (!m.alive) continue;
      if (m.tether) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(W.sx(m.ax), W.sy(0.1)); ctx.lineTo(W.sx(m.x), W.sy(m.y)); ctx.stroke(); }
      moth(W.sx(m.x), W.sy(m.y), Math.max(0.5, W.sc / 26), { col: m.tiger ? '#ffa04a' : '#e8dcc0', stripes: m.tiger, glow: false, alpha: k });
    }
    ctx.globalAlpha = 1;
  }
  function drawTethers(s) {
    // 最後一關：細線（暗暗的，看得到線，看不到蛾）
    if (!lvNow().room) return;
    ctx.strokeStyle = 'rgba(160,180,200,.12)'; ctx.lineWidth = 1;
    for (const m of s.moths) if (m.alive && m.tether) { ctx.beginPath(); ctx.moveTo(W.sx(m.ax), W.sy(0.1)); ctx.lineTo(W.sx(m.ax), W.sy(m.ay - 0.6)); ctx.stroke(); }
  }
  function drawHud(s) {
    const L0 = lvNow(), y = 8, left = Math.max(0, L0.dur - s.t);
    chip(`⏱ ${Math.ceil(left)} ${T('秒', 's')}`, 10, y, { size: narrow ? 12.5 : 14, color: left < 10 && cg.stage === 'play' ? '#ffb4a8' : '#fff' });
    const need = `🦋 ${Math.min(s.caught, L0.need)}/${L0.need}${L0.needTiger ? `  🐯${s.tigerCaught ? '✓' : '?'}` : ''}`;
    chip(need, cw - 62, y, { align: 'right', size: narrow ? 12.5 : 14, color: '#fff3d6' });
    const e = s.lastEcho, fresh = e && s.t - e.t < 2.5;
    const eStr = fresh ? `📏 ${fmt(e.ms, 0)} ms → ${fmt(e.d)} m` : T('📏 回聲：還沒聽到', '📏 Echo: none yet');
    chip(eStr, 10, y + (narrow ? 28 : 32), { size: narrow ? 11.5 : 13, color: fresh ? '#ffe08a' : '#9fb0c8', maxW: cw * 0.56 });
    const rate = M.callRate(s), hot = rate >= 5;
    chip(`🎵 ${rate} ${T('聲/秒', '/s')}${hot ? T(' 嗡嗡！', ' buzz!') : ''}`, cw - 62, y + (narrow ? 28 : 32), { align: 'right', size: narrow ? 11.5 : 13, color: hot ? '#7cf0a4' : '#cfe3f1', maxW: cw * 0.4 });
  }
  function drawHint(s) {
    const L0 = lvNow(), y = ch - (narrow ? 40 : 44), sz = narrow ? 13 : 16;
    if (cg.stage !== 'play' || cg.demo || cg.auto) { if (cg.demo && cg.stage === 'play') text(T('👀 隊長示範中…', '👀 Captain’s demo…'), cw / 2, y, { size: sz, color: '#94dfe1' }); return; }
    let msg = null, col = '#ffd56a';
    const tiger = s.moths.find((m) => m.alive && m.tiger);
    if (s.dizzy > 0) { msg = T('😵 等回聲回來再叫！', '😵 Wait for the echo before calling!'); col = '#ff9a8a'; }
    else if (tiger && tiger.burst === 'on' && Math.hypot(tiger.x - s.bat.x, tiger.y - s.bat.y) < 7) { msg = T('🐯 卡嗒聲！青色的影子是假的', '🐯 Clicks! Cyan shadows are fake'); col = '#78f0ff'; }
    else if (!s.callN) msg = T('👆 點畫面＝叫一聲（空白鍵也可以）', '👆 Tap = call (or press Space)');
    else if (s.t - (s.lastCall ? s.lastCall.t : 0) > 2.5) msg = T('📢 叫一聲，聽聽前面有什麼', '📢 Call and listen for what is out there');
    else { const im = [...s.images].reverse().find((q) => q.kind === 'moth'); if (im && Math.hypot(im.x - s.bat.x, im.y - s.bat.y) < 3 && M.callRate(s) < 4) msg = T('🎵 靠近了！叫快一點：嗡嗡嗡', '🎵 Close! Call faster: buzz buzz'); }
    if (!msg && L0.branches.length && !Object.keys(s.seen || {}).length && s.t < 8) msg = T('🌳 黑暗中有樹枝，邊飛邊叫', '🌳 Branches in the dark: keep calling');
    if (msg) text(msg, cw / 2, y, { size: sz, color: col });
  }
  function drawGame() {
    screen(); layout();
    const s = cg.s, L0 = lvNow(), b = s.bat;
    const sx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(sx, shy);
    drawSky(L0, s); drawTethers(s);
    if (cg.stage === 'top' || cg.stage === 'fail') drawReveal(s, clamp(cg.endT / 0.6, 0, 1));
    drawRings(s); drawImages(s);
    // 要飛去哪裡
    if (cg.tgt && cg.stage === 'play' && !cg.demo && !cg.auto) { const x = W.sx(cg.tgt.x), y = W.sy(cg.tgt.y); ctx.strokeStyle = 'rgba(148,223,225,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.moveTo(x, y - 11); ctx.lineTo(x, y + 11); ctx.stroke(); }
    // 蝙蝠
    const crash = cg.stage === 'fail' && cg.result === 'crash';
    const open = s.lastCall && s.t - s.lastCall.t < 0.06;
    const bs = Math.max(0.62, W.sc / 30);
    bat(W.sx(b.x), W.sy(b.y) + (crash ? Math.min(40, cg.endT * 60) : 0), bs, Math.atan2(b.vy, b.vx) + (crash ? cg.endT * 6 : 0), { flap: cg.stage === 'play' ? time * 22 : time * 6, open, dizzy: s.dizzy > 0, glow: 'rgba(148,223,225,.7)' });
    if (s.dizzy > 0 || crash) text('💫', W.sx(b.x), W.sy(b.y) - 20 * bs, { size: 16, outline: null });
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.5})`; ctx.fillRect(0, 0, cw, ch); }
    drawHud(s); drawHint(s);
    if (cg.stage === 'top' || cg.stage === 'fail') text(T('💡 開燈看看：蛾和樹枝真正在哪裡', '💡 Lights on: where everything really was'), cw / 2, ch - (narrow ? 40 : 44), { size: narrow ? 12 : 14, color: '#cfe3f1' });
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.45)'; ctx.fillRect(0, 0, cw, ch);
      text(L(LEVEL_TEXT[L0.id].name), cw / 2, ch * 0.42, { size: narrow ? 19 : 28, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.42 + (narrow ? 28 : 36), { size: narrow ? 13 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：蝙蝠研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  const NV = () => VIEW.w < 900;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  const toView = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - vx) / vs, y: (e.clientY - r.top - vy) / vs }; };
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-batecho-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function wrong() { tone('square', 220, 160, 0.2, 0.05); buzz(30); }
  function shuffle3() { const o = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }

  // 回聲尺：叫一聲 → 慢動作看回聲 → 選距離
  const RULER_SLOW = 2.2;   // 動畫：回聲往返用 2.2 秒以內慢慢演
  function rulerCall() {
    const r = rs.ruler; if (r.i >= M.RULER.length || r.phase === 'out' || r.phase === 'back') return;
    if (r.phase === 'ask' && r.ans === null) return;
    ac(); chirp(); r.phase = 'out'; r.t0 = time; r.ans = null; r.order = shuffle3(); renderPanel();
  }
  function rulerAnswer(k) {
    const r = rs.ruler; if (r.phase !== 'ask' || r.ans === 0) return;
    r.ans = k;
    if (k === 0) { ding(); setTimeout(() => { if (rs.ruler !== r) return; r.i++; r.phase = r.i >= M.RULER.length ? 'done' : 'idle'; r.ans = null; if (r.i >= M.RULER.length) labCard('ruler'); else renderPanel(); }, 1500); }
    else wrong();
    renderPanel();
  }
  function stepRuler() {
    const r = rs.ruler; if (r.phase !== 'out' && r.phase !== 'back') return;
    const q = M.RULER[r.i], k = (time - r.t0) / (RULER_SLOW * (0.45 + q.d / 10));
    if (r.phase === 'out' && k >= 0.5) { r.phase = 'back'; }
    if (r.phase === 'back' && k >= 1) { r.phase = 'ask'; echoPing(q.d); renderPanel(); }
  }
  function drawRuler() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, r = rs.ruler, done = r.i >= M.RULER.length, q = M.RULER[Math.min(r.i, M.RULER.length - 1)];
    const g = ctx.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#101a2c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W0, Hh);
    const bx = n ? 70 : 110, by = 330, px = n ? 78 : 125;   // 每公尺多少點
    const mx = bx + q.d * px;
    // 尺
    ctx.strokeStyle = '#4a5d78'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx, 450); ctx.lineTo(bx + 6.4 * px, 450); ctx.stroke();
    for (let i = 0; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(bx + i * px, 440); ctx.lineTo(bx + i * px, 462); ctx.stroke(); vtext(`${i}`, bx + i * px, 482, { size: 18, color: '#9fb0c8', outline: null }); }
    vtext(T('公尺', 'm'), bx + 6.4 * px + 26, 482, { size: 16, color: '#9fb0c8', outline: null });
    bat(bx, by, 2.2, 0, { flap: time * 10, open: r.phase === 'out' && time - r.t0 < 0.15, glow: 'rgba(148,223,225,.7)' });
    // 溫度
    vtext(`🌡️ ${q.T}°C · ${T('聲速', 'sound')} ${fmt(M.cAir(q.T), 0)} m/s`, W0 / 2, 60, { size: n ? 24 : 26, color: q.T < 10 ? '#9fd0ff' : '#ffd56a' });
    vtext(T(`第 ${Math.min(r.i + 1, 3)} / 3 題`, `Question ${Math.min(r.i + 1, 3)} of 3`), W0 / 2, 100, { size: 18, color: '#9fb0c8', outline: null });
    const show = r.phase === 'ask' || done || r.ans === 0;
    if (r.phase === 'out' || r.phase === 'back') {
      const k = (time - r.t0) / (RULER_SLOW * (0.45 + q.d / 10)), dist = mx - bx;
      const x = r.phase === 'out' ? bx + dist * k * 2 : mx - dist * (k - 0.5) * 2;
      ctx.strokeStyle = r.phase === 'out' ? 'rgba(255,213,106,.9)' : 'rgba(255,240,180,.95)'; ctx.lineWidth = 5;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); const rr = 30 + i * 18; if (r.phase === 'out') ctx.arc(x - i * 14, by, rr, -0.6, 0.6); else ctx.arc(x + i * 14, by, rr, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke(); }
      const ms = M.realMs(q.d, q.T) * clamp(k, 0, 1);
      vtext(`⏱ ${fmt(ms)} ms`, W0 / 2, 200, { size: 40, color: '#fff' });
      if (r.phase === 'back') moth(mx, by, 2.4, { alpha: 0.25 });
    } else if (!done) {
      const ms = r.phase === 'ask' ? M.realMs(q.d, q.T) : 0;
      vtext(r.phase === 'ask' ? T(`⏱ 回聲來回 ${fmt(ms)} 毫秒`, `⏱ Round trip ${fmt(ms)} ms`) : T('📢 先叫一聲', '📢 Call first'), W0 / 2, 200, { size: n ? 32 : 40, color: r.phase === 'ask' ? '#ffe08a' : '#cfe3f1' });
      if (r.phase === 'ask') vtext(T('距離＝聲速 × 時間 ÷ 2', 'Distance = speed × time ÷ 2'), W0 / 2, 248, { size: n ? 22 : 24, color: '#94dfe1' });
    }
    if (show && !done && r.ans === 0) { moth(mx, by, 2.6, { col: '#ffe08a' }); ctx.strokeStyle = '#7cf0a4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, 420); ctx.lineTo(mx, 420); ctx.stroke(); vtext(`${fmt(q.d)} m ✓`, (bx + mx) / 2, 400, { size: 26, color: '#7cf0a4' }); }
    if (done) vtext(T('🎉 三題都答對！你會用回聲量距離了', '🎉 All three right! You can measure with echoes'), W0 / 2, 220, { size: n ? 24 : 30, color: '#fff3d6' });
  }
  // 龍舌蘭：點一株，長鼻蝠飛過去喝花蜜、帶花粉
  const AGX = (i) => (NV() ? 70 : 110) + i * (NV() ? 120 : 195);
  function agaveTap(i) {
    const a = rs.agave; if (i < 0 || i >= M.AGAVE_N || a.fly || a.done.length >= M.AGAVE_NEED) return;
    ac();
    if (a.at === i) { a.msg = 'same'; wrong(); renderPanel(); return; }
    a.fly = { from: a.at, to: i, t0: time }; tone('sine', 700, 900, 0.15, 0.06); renderPanel();
  }
  function stepAgave() {
    const a = rs.agave; if (!a.fly || time - a.fly.t0 < 0.8) return;
    const i = a.fly.to; a.fly = null; a.at = i;
    const fresh = !a.visit.includes(i);
    if (a.carry >= 0 && a.carry !== i && !a.done.includes(i)) { a.done.push(i); a.msg = 'pollinated'; ding(); sparks(AGX(i) * vs + vx, 200 * vs + vy, '#ffe06a', 24); }
    else if (!fresh) { a.msg = 'empty'; pop(400, 0.08); }
    else a.msg = 'drink';
    if (fresh) { a.visit.push(i); hiss(2400, 1800, 0.15, 0.05); }
    a.carry = i;
    renderPanel();
  }
  function agaveAnswer(k) { const a = rs.agave; if (a.q === 0) return; a.q = k; if (k === 0) setTimeout(() => labCard('agave'), 400); else wrong(); renderPanel(); }
  function drawAgave() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, a = rs.agave;
    const g = ctx.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0d1638'); g.addColorStop(1, '#3a2a3a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W0, Hh);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(time + i)})`; ctx.fillRect((i * 137) % W0, (i * 61) % 260, 2, 2); }
    ctx.fillStyle = '#5a4030'; ctx.fillRect(0, 560, W0, Hh - 560);
    for (let i = 0; i < M.AGAVE_N; i++) {
      const x = AGX(i), base = 560, top = 150 + (i % 2) * 30, done = a.done.includes(i);
      // 葉子
      ctx.fillStyle = '#5f8f8a'; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x - 10, base); ctx.quadraticCurveTo(x + k * 16, base - 60, x + k * 24, base - 90 + Math.abs(k) * 12); ctx.quadraticCurveTo(x + k * 10, base - 40, x + 10, base); ctx.fill(); }
      // 花莖
      ctx.strokeStyle = '#7a8a4a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, base - 40); ctx.lineTo(x, top); ctx.stroke();
      ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { const yy = top + 20 + k * 34; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, yy + 14); ctx.lineTo(x + sd * 28, yy); ctx.stroke(); ctx.fillStyle = done ? '#ffe06a' : '#e8d070'; ctx.beginPath(); ctx.arc(x + sd * 30, yy - 2, 9, 0, 7); ctx.fill(); } }
      if (done) { vtext('✨', x, top - 26, { size: 30, outline: null }); vtext(T('結種子', 'Seeds'), x, top - 58, { size: 16, color: '#ffe06a' }); }
      vtext(`${i + 1}`, x, 600, { size: 22, color: '#fff3d6' });
      if (!a.fly && a.done.length < M.AGAVE_NEED && a.at !== i && Math.sin(time * 4 + i) > 0.3) { ctx.strokeStyle = 'rgba(255,240,150,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, top + 60, 50, 0, 7); ctx.stroke(); }
    }
    // 長鼻蝠
    let bx2 = a.at >= 0 ? AGX(a.at) + 40 : W0 / 2, by2 = a.at >= 0 ? 200 : 90;
    if (a.fly) { const k = clamp((time - a.fly.t0) / 0.8, 0, 1), fx = a.fly.from >= 0 ? AGX(a.fly.from) + 40 : W0 / 2, fy = a.fly.from >= 0 ? 200 : 90; bx2 = lerp(fx, AGX(a.fly.to) + 40, k); by2 = lerp(fy, 200, k) - Math.sin(k * Math.PI) * 70; }
    bat(bx2, by2, n ? 1.9 : 2.3, Math.PI, { flap: time * 18, nose: true, body: '#8a6a4e', wing: '#5a4434' });
    if (!a.fly && a.at >= 0) { ctx.strokeStyle = '#ff8aa8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx2 - 34, by2); ctx.lineTo(bx2 - 48 - Math.abs(Math.sin(time * 8)) * 8, by2 + 8); ctx.stroke(); }
    if (a.carry >= 0) for (let i = 0; i < 8; i++) { ctx.fillStyle = '#ffe06a'; ctx.beginPath(); ctx.arc(bx2 - 26 + Math.cos(i * 2.1) * 10, by2 + Math.sin(i * 1.7) * 8, 3, 0, 7); ctx.fill(); }
    vtext(T(`🌵 授粉 ${a.done.length} / ${M.AGAVE_NEED} 株`, `🌵 Pollinated ${a.done.length} / ${M.AGAVE_NEED}`), W0 / 2, 44, { size: n ? 26 : 28, color: '#fff3d6' });
    if (a.done.length < M.AGAVE_NEED) vtext(T('👆 點一株龍舌蘭，長鼻蝠飛過去喝花蜜', '👆 Tap an agave and the long-nosed bat flies over to drink'), W0 / 2, 86, { size: n ? 18 : 20, color: '#cfe3f1', outline: null });
  }
  // 死亡金屬：這個情況要用哪一種聲音？
  function growlPick(k) {
    const g = rs.growl; if (g.i >= M.GROWL.length) return;
    ac(); g.play = { k, t0: time }; if (k === 'mem') memSound(); else growlSound();
    if (k === M.GROWL[g.i].ans) { g.wrong = null; setTimeout(() => { if (g.i < M.GROWL.length && M.GROWL[g.i].ans === k) { g.i++; ding(); if (g.i >= M.GROWL.length) labCard('growl'); else renderPanel(); } }, 700); }
    else { g.wrong = k; setTimeout(wrong, 500); }
    renderPanel();
  }
  function drawGrowl() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, g = rs.growl, done = g.i >= M.GROWL.length;
    ctx.fillStyle = '#16121e'; ctx.fillRect(0, 0, W0, Hh);
    const p = g.play && time - g.play.t0 < 1 ? g.play.k : null;
    // 喉嚨剖面
    const cx = n ? W0 / 2 : 300, cy = n ? 300 : 330;
    ctx.fillStyle = '#5a2a34'; rrect(cx - 120, cy - 200, 240, 400, 60); ctx.fill();
    ctx.fillStyle = '#2a0f16'; rrect(cx - 70, cy - 200, 140, 400, 40); ctx.fill();
    // 假聲帶（上面，厚）
    const fv = p === 'fold' ? Math.sin(time * 40) * 10 : 0;
    ctx.fillStyle = p === 'fold' ? '#ff8a5a' : '#c86a6a';
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + k * (46 + fv * k * 0.3), cy - 60, 34, 22, 0, 0, 7); ctx.fill(); }
    // 聲膜（下面，薄）
    const mv = p === 'mem' ? Math.sin(time * 120) * 3 : 0;
    ctx.strokeStyle = p === 'mem' ? '#94dfe1' : '#e6b0b8'; ctx.lineWidth = 4;
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + k * 70, cy + 50); ctx.quadraticCurveTo(cx + k * 30, cy + 46 + mv, cx + k * 8, cy + 56 + mv); ctx.stroke(); ctx.fillStyle = '#c86a6a'; ctx.beginPath(); ctx.ellipse(cx + k * 52, cy + 64, 22, 12, 0, 0, 7); ctx.fill(); }
    vtext(T('假聲帶（室帶）', 'False vocal folds'), cx, cy - 110, { size: n ? 20 : 20, color: '#ffb08a' });
    vtext(T('聲膜', 'Vocal membranes'), cx, cy + 110, { size: n ? 20 : 20, color: '#94dfe1' });
    // 聲波
    const wx = n ? 40 : 560, ww = n ? 540 : 400, wy = n ? 560 : 250;
    ctx.strokeStyle = p === 'mem' ? '#94dfe1' : p === 'fold' ? '#ff8a5a' : '#3a4458'; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= ww; i += 2) { const k = i / ww, amp = p === 'fold' ? 34 * (0.6 + 0.4 * Math.sin(i * 0.3)) : p === 'mem' ? 22 : 4, f = p === 'fold' ? 0.05 : 0.5; ctx.lineTo(wx + i, wy + Math.sin(i * f + time * 30) * amp * (p ? Math.sin(k * Math.PI) : 1)); }
    ctx.stroke();
    if (!n) {
      // 頻率尺（對數）：1 kHz 到 120 kHz
      const fx = (f) => 560 + Math.log(f) / Math.log(120) * 400, ry = 420;
      ctx.fillStyle = 'rgba(255,138,90,.45)'; ctx.fillRect(fx(1), ry, fx(5) - fx(1), 26);
      ctx.fillStyle = 'rgba(148,223,225,.4)'; ctx.fillRect(fx(20), ry, fx(120) - fx(20), 26);
      ctx.strokeStyle = '#9fb0c8'; ctx.lineWidth = 2; ctx.strokeRect(fx(1), ry, 400, 26);
      ctx.strokeStyle = '#fff'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(fx(20), ry - 14); ctx.lineTo(fx(20), ry + 40); ctx.stroke(); ctx.setLineDash([]);
      for (const f of [1, 5, 20, 120]) vtext(`${f}k`, fx(f), ry + 52, { size: 15, color: '#9fb0c8', outline: null });
      vtext(T('低吼 1–5 kHz', 'Growl 1–5 kHz'), fx(2.2), ry - 18, { size: 15, color: '#ffb08a', outline: null });
      vtext(T('超音波（人聽不到）', 'Ultrasound (we can’t hear)'), fx(50), ry - 18, { size: 15, color: '#94dfe1', outline: null });
      vtext(T('赫茲 Hz（一秒振動幾次）', 'Hertz: vibrations a second'), 760, ry + 82, { size: 14, color: '#6b7f94', outline: null });
    }
    // 情況
    if (!done) {
      const it = GROWL_TEXT[M.GROWL[g.i].id];
      vtext(it.ico, n ? W0 / 2 : 760, n ? 60 : 90, { size: 54, outline: null });
      const lines = wrapText(L(it.q), n ? 14 : 15, lang);
      lines.forEach((ln, i) => vtext(ln, n ? W0 / 2 : 760, (n ? 108 : 148) + i * 30, { size: n ? 22 : 22, color: '#fff' }));
      vtext(`${g.i + 1} / ${M.GROWL.length}`, n ? W0 / 2 : 760, n ? 620 : 610, { size: 18, color: '#9fb0c8', outline: null });
    } else vtext(T('🤘 你是蝙蝠死亡金屬主唱！', '🤘 Bat death-metal singer!'), n ? W0 / 2 : 760, n ? 70 : 120, { size: n ? 26 : 26, color: '#ffd56a' });
  }
  // 病毒：拍翅膀，看警報器
  function virusFlap() {
    const v = rs.virus; if (v.won) return;
    ac();
    if (v.fail) { Object.assign(v, { fail: false, flaps: 0, hurt: 0, virus: 60 }); }
    v.flaps++; v.flapT = time; tone('triangle', 180, 120, 0.12, 0.08); buzz(10);
    const bat0 = v.mode === 'bat';
    v.hurt += bat0 ? M.VIRUS.hurtBat : M.VIRUS.hurtNormal;
    v.virus = bat0 ? clamp(v.virus + rnd(-3, 3), 40, 60) : Math.max(15, v.virus - 4);
    for (let i = 0; i < 3; i++) v.frags.push({ x: rnd(-60, 60), y: rnd(-30, 40), t: time, a: rnd(6.28) });
    if (v.frags.length > 30) v.frags.splice(0, v.frags.length - 30);
    if (v.hurt >= M.VIRUS.max) { v.hurt = M.VIRUS.max; v.fail = true; sadTrombone(); floatText(T('🤒 發燒、發炎，飛不動了！', '🤒 Fever and inflammation: can’t fly!'), cw / 2, ch * 0.3, true); }
    else if (v.flaps >= M.VIRUS.flaps) { if (bat0) { v.won = true; setTimeout(() => labCard('virus'), 300); } else { v.flaps = M.VIRUS.flaps - 1; } }
    renderPanel();
  }
  function virusMode(m) { const v = rs.virus; if (v.won || v.mode === m) return; Object.assign(v, { mode: m, flaps: 0, hurt: 0, virus: 60, fail: false }); pop(m === 'bat' ? 700 : 420, 0.1); renderPanel(); }
  function stepVirus(dt) { const v = rs.virus; if (!v.fail && !v.won) v.hurt = Math.max(0, v.hurt - M.VIRUS.heal * dt); }
  function drawVirus() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, v = rs.virus, batMode = v.mode === 'bat';
    ctx.fillStyle = '#101828'; ctx.fillRect(0, 0, W0, Hh);
    const cx = n ? W0 / 2 : 330, cy = n ? 250 : 300, fl = time - v.flapT < 0.25 ? Math.sin((time - v.flapT) * 25) * 3 : Math.sin(time * 3) * 0.4;
    // 身體裡的細胞和 DNA 碎片
    ctx.fillStyle = v.hurt > 60 ? 'rgba(255,90,60,.18)' : 'rgba(148,223,225,.08)'; ctx.beginPath(); ctx.arc(cx, cy, 190, 0, 7); ctx.fill();
    bat(cx, cy, n ? 4.4 : 5.2, -Math.PI / 2, { flap: fl, body: v.hurt > 70 ? '#8a3a3a' : '#5b4636', glow: v.hurt > 70 ? 'rgba(255,90,60,.8)' : null });
    for (const f of v.frags) { const age = time - f.t; if (age > 2.5) continue; ctx.globalAlpha = 1 - age / 2.5; ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 5; i++) ctx.lineTo(cx + f.x + i * 4, cy + f.y + Math.sin(i * 1.6 + f.a) * 5 - age * 10); ctx.stroke(); ctx.globalAlpha = 1; }
    // 病毒小球
    for (let i = 0; i < Math.round(v.virus / 10); i++) { const a = i * 1.3 + time * 0.6, r = 120 + (i % 3) * 22; vtext('🦠', cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, { size: 22, outline: null }); }
    // 警報器 STING
    const ax = n ? W0 / 2 : 700, ay = n ? 520 : 170;
    const ring = !batMode && time - v.flapT < 0.6;
    ctx.fillStyle = ring ? (Math.sin(time * 30) > 0 ? '#ff5a3d' : '#ffd34d') : batMode ? '#3a6a4a' : '#6a3a3a'; ctx.beginPath(); ctx.arc(ax, ay, 46, Math.PI, 0); ctx.fill(); ctx.fillRect(ax - 56, ay, 112, 16);
    vtext(ring ? '🚨' : batMode ? '🔉' : '🔔', ax, ay - 18, { size: 30, outline: null });
    vtext(batMode ? T('STING 調小聲（蝙蝠）', 'STING turned down (bat)') : T('STING 一般音量', 'STING at normal volume'), ax, ay + 44, { size: n ? 19 : 20, color: batMode ? '#7cf0a4' : '#ffb08a' });
    // 計量條
    const mx = n ? 60 : 580, mw = n ? 500 : 360, my1 = n ? 40 : 300, my2 = my1 + 70;
    const bar = (y, lab, val, col, red) => {
      vtext(lab, mx, y - 14, { size: 18, color: '#cfe3f1', align: 'left', outline: null });
      ctx.fillStyle = '#0b1220'; rrect(mx, y, mw, 24, 12); ctx.fill();
      ctx.fillStyle = col; rrect(mx, y, Math.max(12, mw * clamp(val / 100, 0, 1)), 24, 12); ctx.fill();
      if (red) { ctx.strokeStyle = '#ff5a3d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx + mw - 2, y - 6); ctx.lineTo(mx + mw - 2, y + 30); ctx.stroke(); }
    };
    if (n) { bar(my1, T('🔥 發炎', '🔥 Inflammation'), v.hurt, v.hurt > 70 ? '#ff5a3d' : '#ffb03a', true); }
    else { bar(my1, T('🔥 發炎', '🔥 Inflammation'), v.hurt, v.hurt > 70 ? '#ff5a3d' : '#ffb03a', true); bar(my2, T('🦠 病毒', '🦠 Virus'), v.virus, '#a08af0', false); }
    vtext(T(`🪽 拍翅膀 ${v.flaps} / ${M.VIRUS.flaps}`, `🪽 Flaps ${v.flaps} / ${M.VIRUS.flaps}`), n ? W0 / 2 : 760, n ? 610 : 470, { size: 24, color: '#fff3d6' });
    if (v.won) vtext(T('🎉 飛完了，也沒有一直發炎！', '🎉 Flight done without endless inflammation!'), n ? W0 / 2 : 500, n ? 470 : 560, { size: n ? 22 : 26, color: '#7cf0a4' });
  }
  // 紫外線：手電筒照，找發光的地方
  const GLOW_SPOTS = (n) => {
    const cx = n ? 310 : 500, cy = 330, s = n ? 0.62 : 1;
    return { cx, cy, s, wing: [[cx - 210 * s, cy - 40], [cx + 210 * s, cy - 40]], foot: [[cx - 36 * s, cy + 150 * s], [cx + 36 * s, cy + 150 * s]], tail: [[cx, cy + 118 * s]] };
  };
  function glowAt(p) {
    const gs = GLOW_SPOTS(NV()); let hit = null, bd = 1e9;
    for (const id of M.GLOW) for (const [x, y] of gs[id]) { const d = Math.hypot(p.x - x, p.y - y), r = id === 'wing' ? 150 * gs.s : Math.max(50 * gs.s, 46); if (d < r && d < bd) { bd = d; hit = id; } }
    return hit;
  }
  function glowTap(p) {
    const g = rs.glow; g.lx = p.x; g.ly = p.y; ac();
    const id = glowAt(p); if (!id) { pop(300, 0.05); return; }
    if (!g.found[id]) { g.found[id] = true; g.last = id; ding(); sparks(p.x * vs + vx, p.y * vs + vy, '#7cff9a', 20); if (M.GLOW.every((k) => g.found[k])) setTimeout(() => labCard('glow'), 500); else renderPanel(); }
    else { g.last = id; pop(700, 0.06); renderPanel(); }
  }
  function drawGlow() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, g = rs.glow, gs = GLOW_SPOTS(n), s = gs.s, cx = gs.cx, cy = gs.cy;
    ctx.fillStyle = '#06060c'; ctx.fillRect(0, 0, W0, Hh);
    const drawSpecimen = (uv) => {
      const mem = uv ? '#3dff7a' : '#2a2020', fur = uv ? '#2a1a3a' : '#3a2c24';
      if (uv) { ctx.shadowColor = '#3dff7a'; ctx.shadowBlur = 24; }
      ctx.fillStyle = mem;
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + k * 30 * s, cy - 50 * s); ctx.lineTo(cx + k * 200 * s, cy - 150 * s); ctx.lineTo(cx + k * 330 * s, cy - 60 * s); ctx.quadraticCurveTo(cx + k * 260 * s, cy - 10 * s, cx + k * 280 * s, cy + 60 * s); ctx.quadraticCurveTo(cx + k * 170 * s, cy + 40 * s, cx + k * 150 * s, cy + 110 * s); ctx.quadraticCurveTo(cx + k * 80 * s, cy + 60 * s, cx + k * 34 * s, cy + 140 * s); ctx.closePath(); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(cx - 34 * s, cy + 140 * s); ctx.lineTo(cx, cy + 175 * s); ctx.lineTo(cx + 34 * s, cy + 140 * s); ctx.lineTo(cx, cy + 60 * s); ctx.closePath(); ctx.fill();
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + k * 38 * s, cy + 150 * s, 10 * s, 14 * s, 0, 0, 7); ctx.fill(); }
      ctx.shadowBlur = 0;
      ctx.strokeStyle = uv ? '#1a6a3a' : '#1a1414'; ctx.lineWidth = 4 * s;
      for (const k of [-1, 1]) for (const [ex, ey] of [[200, -150], [330, -60], [280, 60], [150, 110]]) { ctx.beginPath(); ctx.moveTo(cx + k * 30 * s, cy - 40 * s); ctx.lineTo(cx + k * ex * s, cy + ey * s); ctx.stroke(); }
      ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(cx, cy + 20 * s, 42 * s, 90 * s, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(cx, cy - 80 * s, 34 * s, 0, 7); ctx.fill();
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + k * 12 * s, cy - 104 * s); ctx.lineTo(cx + k * 30 * s, cy - 140 * s); ctx.lineTo(cx + k * 30 * s, cy - 96 * s); ctx.fill(); }
    };
    drawSpecimen(false);
    ctx.save(); ctx.beginPath(); ctx.arc(g.lx, g.ly, 95, 0, 7); ctx.clip();
    ctx.fillStyle = '#1a0a3a'; ctx.fillRect(0, 0, W0, Hh); drawSpecimen(true);
    ctx.restore();
    const lg = ctx.createRadialGradient(g.lx, g.ly, 10, g.lx, g.ly, 100); lg.addColorStop(0, 'rgba(150,90,255,.0)'); lg.addColorStop(1, 'rgba(150,90,255,.35)');
    ctx.strokeStyle = 'rgba(170,120,255,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(g.lx, g.ly, 95, 0, 7); ctx.stroke(); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(g.lx, g.ly, 100, 0, 7); ctx.fill();
    vtext('🔦', g.lx + 80, g.ly + 80, { size: 34, outline: null });
    // 找到的地方
    for (const id of M.GLOW) if (g.found[id]) { const [x, y] = gs[id][0]; vtext(`✅ ${L(GLOW_TEXT[id])}`, id === 'wing' ? x : x - 90 * s, y + (id === 'wing' ? -110 * s : 0), { size: n ? 18 : 20, color: '#7cff9a' }); }
    vtext(T(`🔦 找到 ${Object.keys(g.found).length} / 3 個發光的地方`, `🔦 Found ${Object.keys(g.found).length} of 3 glowing parts`), W0 / 2, 44, { size: n ? 24 : 28, color: '#fff3d6' });
    vtext(T('移動紫外線手電筒，點一下會發光的地方', 'Move the UV torch and tap the parts that glow'), W0 / 2, Hh - 30, { size: n ? 17 : 20, color: '#b8a8ff', outline: null });
  }
  function wrapText(str, nZh, en) {
    if (!en) { const out = []; for (let i = 0; i < str.length; i += nZh) out.push(str.slice(i, i + nZh)); return out; }
    const words = str.split(' '), out = []; let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > nZh * 1.8) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }
    if (cur.trim()) out.push(cur.trim()); return out;
  }

  // ---------- 隊長說的話 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>叫一聲，等回聲回來</b>，往影子飛；靠近了就<b>嗡嗡嗡</b>叫得很快。虎蛾卡嗒的時候先退開。換你！', 'See? <b>Call, wait for the echo</b> and fly at the shadow; up close, <b>buzz</b> fast. Back off while the tiger moth clicks. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：黑暗中的意外！', ' You got a <b>collector card</b>: accident in the dark!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>叫一聲、等回聲</b>，看到影子就往那裡飛，靠近時越叫越快。', 'Watch the Captain: <b>call, wait for the echo</b>, fly at the shadow and call faster and faster up close.');
    const tiger = s.moths.find((m) => m.alive && m.tiger);
    if (s.dizzy > 0) return T('<b>回聲亂掉了！</b>上一聲的回聲還沒回來你就又叫，蝙蝠把舊回聲當成新的，距離算錯（紅色問號）。<b>等回聲回來再叫</b>。', '<b>Echoes mixed up!</b> You called again before the last echo came back, so the bat took the old echo for the new one and got the distance wrong (red question mark). <b>Wait for the echo, then call</b>.');
    if (tiger && tiger.burst === 'on') return T('<b>卡嗒卡嗒！</b>聽到一聲響，不一定是自己的回聲。青色鋸齒圈是虎蛾自己發的聲音，青色影子是<b>假的距離</b>。先別衝，等牠停下來喘口氣！', '<b>Click-click!</b> Not every sound is your own echo. The cyan zigzag rings come from the tiger moth itself, and the cyan shadows are <b>fake distances</b>. Hold off until it stops to catch its breath!');
    if (tiger && tiger.burst === 'rest' && Math.hypot(tiger.x - s.bat.x, tiger.y - s.bat.y) < 5) return T('<b>卡嗒聲停了！</b>快叫、快衝，趁現在抓虎蛾！', '<b>The clicking stopped!</b> Call fast and dash in: catch the tiger moth now!');
    if (s.t - (cg.lastEv.miss || -9) < 1.5) return T('<b>撲空了！</b>回聲只告訴你蛾「剛才」在哪裡。靠近時要<b>叫得很快</b>，綠色的鎖定圈出現時才抓得準。', '<b>Missed!</b> An echo only shows where the moth <b>was</b>. Up close, <b>call very fast</b> and strike when the green lock ring appears.');
    if (!s.callN) return T('<b>點一下畫面</b>叫一聲！看黃色的聲音圈飛出去，等它碰到東西彈回來。', '<b>Tap the screen</b> to call! Watch the yellow sound ring fly out and wait for it to bounce back.');
    if (s.lastEcho && s.t - s.lastEcho.t < 1.2) return T(`<b>回聲回來了！</b>來回 ${fmt(s.lastEcho.ms, 0)} 毫秒，距離＝343 × ${fmt(s.lastEcho.ms / 1000, 3)} ÷ 2 ≈ <b>${fmt(s.lastEcho.d)} 公尺</b>。越近，回聲越快回來。`, `<b>Echo back!</b> Round trip ${fmt(s.lastEcho.ms, 0)} ms, so distance = 343 × ${fmt(s.lastEcho.ms / 1000, 3)} ÷ 2 ≈ <b>${fmt(s.lastEcho.d)} m</b>. The closer it is, the sooner the echo comes back.`);
    if (lv.branches.length) return T('樹枝也會反射聲音（咖啡色的影子）。蝙蝠會<b>記住</b>樹枝在哪裡（淡淡的虛線），繞開它！', 'Branches reflect sound too (brown shadows). The bat <b>remembers</b> where they are (faint dashed lines): fly round them!');
    return T('聲音圈還在飛……<b>等回聲回來</b>，才知道蛾在哪裡、多遠。', 'The sound ring is still travelling… <b>wait for the echo</b> to learn where the moth is and how far.');
  }
  function clearTalk(id) {
    return {
      echo: T('<b>抓到了！</b>你剛剛用的就是<b>回聲定位</b>：距離＝聲速×來回時間÷2。要除以 2，因為聲音走了去和回兩趟！', '<b>Got them!</b> That was <b>echolocation</b>: distance = speed of sound × round-trip time ÷ 2. Divide by 2 because the sound went there and back!'),
      buzz: T('<b>嗡嗡嗡！</b>真蝙蝠也是這樣：找蟲時叫得慢，靠近時越叫越快，最後一秒可以叫到大約 200 聲，叫做「<b>進食嗡嗡聲</b>」。', '<b>Buzz!</b> Real bats do the same: slow calls while searching, faster and faster when closing in, up to about 200 a second at the end: the “<b>feeding buzz</b>”.'),
      ear: T('<b>厲害！</b>很多蛾有聽得到超音波的耳朵，聽到蝙蝠就<b>急轉或俯衝</b>。蝙蝠和蛾就這樣一個追、一個躲，比賽了好幾千萬年。', '<b>Brilliant!</b> Many moths have ears that hear ultrasound and <b>turn or dive</b> when a bat comes. Bats and moths have been racing like this for tens of millions of years.'),
      jam: T('<b>你分得出真假回聲了！</b>不是每一聲都是自己的回聲。有的虎蛾卡嗒是「我很難吃」的<b>警告</b>，有的讓蝙蝠<b>嚇一跳</b>，有的像這隻一樣<b>干擾聲納</b>。', '<b>You can tell real echoes from fake ones!</b> Not every sound is your own echo. Some tiger moths click as a <b>warning</b> that they taste bad, some <b>startle</b> the bat, and some, like this one, <b>jam the sonar</b>.'),
      y2009: T('<b>實驗完成！</b>2009 年的真實實驗裡，大棕蝠很容易抓到不會出聲的蛾，卻常常抓不到會卡嗒的 Bertholdia 虎蛾。2011 年的研究發現，卡嗒聲主要是讓蝙蝠<b>把距離算錯</b>，就像你看到的青色影子。', '<b>Experiment complete!</b> In the real 2009 experiment, big brown bats easily caught silent moths but often missed the clicking Bertholdia. A 2011 study found the clicks mainly make the bat <b>misjudge the distance</b>, just like the cyan shadows you saw.'),
    }[id];
  }
  function fixTalk() {
    if (cg.result === 'crash') return T('改進：<b>邊飛邊叫</b>，看到咖啡色的樹枝影子就繞開。蝙蝠會記住樹枝在哪裡（淡淡的虛線）。', 'Fix: <b>keep calling as you fly</b> and steer round the brown branch shadows. The bat remembers where branches are (faint dashed lines).');
    const s = cg.s;
    if (s.garbled > 3) return T('改進：叫太快了，回聲一直亂掉。遠的時候<b>等回聲回來再叫</b>，靠近了再嗡嗡嗡。', 'Fix: you called too fast and the echoes kept mixing up. When things are far, <b>wait for the echo</b>; buzz only up close.');
    if (s.misses > 1) return T('改進：靠近蛾的時候<b>叫得很快</b>，看到綠色的鎖定圈再衝過去。', 'Fix: <b>call very fast</b> near a moth and dash in when the green lock ring appears.');
    return T('改進：<b>叫一聲，往影子飛</b>，飛到一半再叫一聲看看牠跑去哪裡。', 'Fix: <b>call, then fly at the shadow</b>, and call again halfway to see where it has gone.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'ruler') {
      const r = rs.ruler;
      if (r.i >= M.RULER.length) return T('<b>答對了！</b>距離＝聲速×時間÷2。聲速會跟著溫度變：<b>0°C 時每秒大約 331 公尺</b>，20°C 時大約 343 公尺，所以冷天裡回聲會晚一點點回來。', '<b>Right!</b> Distance = speed × time ÷ 2. The speed of sound changes with temperature: <b>about 331 metres a second at 0°C</b> and about 343 at 20°C, so in the cold the echo comes back a little later.');
      if (r.phase === 'ask' && r.ans === 1) return T('差一點！聲速×時間是聲音<b>走的整段路</b>：去一趟、回一趟。蛾的距離只有一半，要<b>除以 2</b>。', 'Close! Speed × time is <b>the whole path</b> the sound travelled: there and back. The moth is only half that far, so <b>divide by 2</b>.');
      if (r.phase === 'ask' && r.ans === 2) return T('太近了！你除了兩次。聲速×時間÷2 就好。', 'Too close! You divided twice. Speed × time ÷ 2 is enough.');
      if (r.phase === 'ask' && r.ans === 0) return T('<b>答對了！</b>', '<b>Right!</b>');
      if (r.phase === 'ask') { const q = M.RULER[r.i], o = M.rulerOpts(q); return T(`回聲來回 <b>${fmt(o.ms)} 毫秒</b>（${fmt(o.ms / 1000, 4)} 秒），聲速每秒 ${fmt(o.c, 0)} 公尺。蛾離蝙蝠多遠？`, `The echo took <b>${fmt(o.ms)} ms</b> (${fmt(o.ms / 1000, 4)} s) for the round trip, and sound travels ${fmt(o.c, 0)} m a second. How far away is the moth?`); }
      if (r.phase === 'out' || r.phase === 'back') return T('聲音飛出去……碰到蛾……再飛回來。（動畫放慢了好幾百倍）', 'The sound flies out… hits the moth… and flies back. (The animation is slowed down hundreds of times.)');
      return M.RULER[r.i].T < 10 ? T('冬天的晚上，<b>0°C</b>！聲音在冷空氣裡跑得比較慢。按「叫一聲」，量量看。', 'A winter night at <b>0°C</b>! Sound is slower in cold air. Press “Call” and measure.') : T('黑暗中有一隻蛾。按「<b>📢 叫一聲</b>」，量回聲來回要多久，再算出牠有多遠。', 'There is a moth in the dark. Press “<b>📢 Call</b>”, time the echo’s round trip and work out how far away it is.');
    }
    if (st === 'agave') {
      const a = rs.agave;
      if (a.q === 0) return T('<b>沒錯！</b>小長鼻蝠晚上喝龍舌蘭的花蜜，順便把花粉帶到別的花。可是做龍舌蘭酒的龍舌蘭常在開花前就被砍掉、多半用分株種，所以有人推動「<b>蝙蝠友善</b>」：留一些龍舌蘭開花給蝙蝠。', '<b>Exactly!</b> Long-nosed bats drink agave nectar at night and carry pollen to other flowers. But agaves grown for tequila are usually cut before flowering and mostly grown from offshoots, so some growers go “<b>bat-friendly</b>” and leave some agaves to bloom for the bats.');
      if (a.q !== null) return T('再想想：花莖被砍掉，就沒有花了。沒有花，蝙蝠喝什麼？龍舌蘭怎麼結種子？', 'Think again: cut the flower stalk and there are no flowers. Then what do the bats drink, and how does the agave make seeds?');
      if (a.done.length >= M.AGAVE_NEED) return T('<b>四株都結種子了！</b>最後一題：如果種龍舌蘭的人在<b>開花前就把花莖砍掉</b>，會怎樣？', '<b>Four plants are making seeds!</b> Last question: what happens if growers <b>cut the flower stalks before they bloom</b>?');
      if (a.msg === 'same' || a.msg === 'empty') return T('這株的花蜜喝過了！飛去<b>別的龍舌蘭</b>，才能把花粉帶過去。', 'You have already drunk here! Fly to <b>another agave</b> to carry the pollen over.');
      if (a.msg === 'pollinated') return T('<b>授粉成功！</b>你臉上的花粉沾到這株的花上，它就能結種子了。再去下一株！', '<b>Pollinated!</b> The pollen on your face rubbed onto these flowers, so this plant can make seeds. On to the next!');
      if (a.msg === 'drink') return T('<b>咕嚕咕嚕！</b>長長的舌頭伸進花裡喝花蜜，臉上沾滿黃黃的花粉。飛到<b>另一株</b>把花粉帶過去！', '<b>Slurp!</b> The long tongue reaches into the flowers for nectar, and your face gets covered in yellow pollen. Fly to <b>another plant</b> to deliver it!');
      return T('你是一隻<b>小長鼻蝠</b>，鼻子和舌頭都很長。龍舌蘭晚上開花，<b>點一株</b>飛過去喝花蜜！', 'You are a <b>lesser long-nosed bat</b>, with a long nose and an even longer tongue. Agaves bloom at night: <b>tap one</b> to fly over and drink!');
    }
    if (st === 'growl') {
      const g = rs.growl;
      if (g.i >= M.GROWL.length) return T('<b>完全正確！</b>蝙蝠喉嚨裡有兩套「樂器」：很薄的<b>聲膜</b>振動得超快，發出找蟲用的超音波；厚厚的<b>假聲帶</b>振動得慢，發出低沉的吼聲，跟死亡金屬歌手一樣！科學家猜低吼可能是在生氣或吵架。', '<b>Spot on!</b> A bat’s throat holds two “instruments”: thin <b>vocal membranes</b> vibrate incredibly fast for bug-finding ultrasound, and thick <b>false vocal folds</b> vibrate slowly for a deep growl, just like a death-metal singer! Scientists think the growls may mean anger or a squabble.');
      if (g.wrong === 'fold') return T('低吼的聲音太低、太粗，回聲分不清小蟲子。<b>找東西要用超高音</b>。', 'A growl is too low and rough to make out a tiny insect. <b>Finding things needs very high notes</b>.');
      if (g.wrong === 'mem') return T('超音波找蟲很好用，可是要嚇走別的蝙蝠呢？試試<b>低吼</b>！', 'Ultrasound is great for finding bugs, but for scaring off another bat? Try a <b>growl</b>!');
      return T('2022 年科學家發現，蝙蝠是天生的<b>死亡金屬主唱</b>！這個情況，要用哪一種聲音？', 'In 2022 scientists found that bats are born <b>death-metal singers</b>! Which sound fits this situation?');
    }
    if (st === 'virus') {
      const v = rs.virus;
      if (v.won) return T('<b>飛完了！</b>蝙蝠的警報器 <b>STING</b> 有個小突變，警報變小聲：身體不會因為飛行時跑出來的 DNA 碎片一直發炎，病毒也被控制住。這可能是蝙蝠帶著病毒卻常常不生病的原因之一（還在研究）。', '<b>Flight complete!</b> The bat’s alarm sensor <b>STING</b> has a small mutation that turns the alarm down, so the DNA fragments released during flight do not cause endless inflammation, while the virus stays under control. This may be one reason bats carry viruses without often getting sick (still being studied).');
      if (v.fail) return T('<b>警報太大聲了！</b>每拍一下，DNA 碎片就讓警報響，一直發炎就飛不動了。換成<b>蝙蝠的警報器</b>試試看！', '<b>The alarm is too loud!</b> Every flap releases DNA fragments that set it off, and nonstop inflammation stops you flying. Try <b>the bat’s alarm</b>!');
      if (v.mode === 'normal') return T('飛行很耗能，細胞裡會跑出 <b>DNA 碎片</b>（黃色）。一般哺乳動物的警報器 STING 會大響，引起<b>發炎</b>。拍 12 下翅膀，發炎不能到紅線！', 'Flying burns lots of energy and lets <b>DNA fragments</b> (yellow) leak inside cells. In most mammals the STING alarm rings loudly and causes <b>inflammation</b>. Flap 12 times without inflammation reaching the red line!');
      return T('蝙蝠的 STING <b>調小聲了</b>：碎片還在，可是不會一直發炎。繼續拍翅膀！', 'The bat’s STING is <b>turned down</b>: the fragments are still there, but there is no endless inflammation. Keep flapping!');
    }
    const g = rs.glow, nf = Object.keys(g.found).length;
    if (nf >= 3) return T('<b>全部找到！</b>2025 年的研究裡，六種北美蝙蝠的<b>翅膀、後腳和尾巴的膜</b>在紫外線下都發出綠光，毛和身體不會。為什麼？<b>科學家還不知道</b>，也有人認為可能和標本保存的方法有關。', '<b>All found!</b> In the 2025 study, six North American bat species had <b>wings, hind legs and tail membranes</b> that glowed green under UV light, while fur and body did not. Why? <b>Scientists don’t know yet</b>, and some think specimen preservation may play a part.');
    if (g.last) return T(`<b>${L(GLOW_TEXT[g.last])}</b>在紫外線下發綠光！還有別的地方會發光嗎？`, `The <b>${L(GLOW_TEXT[g.last]).toLowerCase()}</b> glow green under UV! Is anything else glowing?`);
    return T('這是博物館裡的蝙蝠標本。用<b>紫外線手電筒</b>照照看（滑鼠移動、手指拖曳），<b>點一下</b>會發光的地方！', 'This is a museum bat specimen. Shine the <b>UV torch</b> over it (move the mouse or drag your finger) and <b>tap</b> the parts that glow!');
  }

  // ---------- 版面 ----------
  function dexHtml() {
    return `<div class="dex"><h3>${T('蝙蝠收集卡', 'Bat cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) {
    return { echo: T('回聲沒亂掉超過 1 次', 'echoes mixed up at most once'), buzz: T('回聲沒亂掉超過 1 次', 'echoes mixed up at most once'), ear: T('回聲沒亂掉超過 1 次', 'echoes mixed up at most once'), jam: T('抓到虎蛾', 'catch the tiger moth'), y2009: T('回聲沒亂掉超過 2 次', 'echoes mixed up at most twice') }[M.level(lv).id];
  }
  function statsHtml() {
    const s = cg.s;
    return `<div class="ledger"><ul>
      <li>📢 ${T('叫了', 'Calls')} <b>${s.callN}</b></li><li>🦋 ${T('抓到', 'Caught')} <b>${s.caught}</b></li>
      <li>😵 ${T('回聲亂掉', 'Mixed-up echoes')} <b>${s.garbled}</b></li><li>💨 ${T('撲空', 'Misses')} <b>${s.misses}</b></li>
      ${lvNow().jamR ? `<li>👻 ${T('假回聲', 'Fake echoes')} <b>${s.fooled}</b></li><li>〰️ ${T('距離糊掉', 'Blurred ranges')} <b>${s.blurs}</b></li>` : ''}</ul>
      ${lvNow().id === 'y2009' ? `<p class="small">🔬 ${T('真實實驗：不會出聲的蛾幾乎都被抓到；會卡嗒的 Bertholdia 常常讓大棕蝠撲空（Corcoran 等人 2009）。', 'The real experiment: silent moths were almost always caught, while clicking Bertholdia often made big brown bats miss (Corcoran et al. 2009).')}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const note = $('.stage-note'); if (note) note.hidden = tab === 'lab' && rs.st !== 'ruler';
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦇 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<button class="cta callbtn" id="call" type="button" ${auto ? 'disabled' : ''}>📢 ${T('叫一聲', 'Call')}</button>
          <p class="keys">${T('點畫面＝往那裡飛＋叫一聲；滑鼠移動＝轉方向。鍵盤：方向鍵飛、空白鍵叫。', 'Tap the screen = fly there and call; move the mouse to steer. Keyboard: arrows to fly, Space to call.')}</p>
          <div class="meters">
            <div class="meter"><span>🦋 ${T('抓到', 'Caught')}</span><b id="m-c">0</b></div>
            <div class="meter"><span>🎵 ${T('叫聲速度', 'Call rate')}</span><b id="m-r">0</b></div>
            <div class="meter wide"><span>📏 ${T('上一個回聲', 'Last echo')}</span><b id="m-e">-</b><small id="m-f"></small></div>
          </div>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('任務完成！', 'Mission complete!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ 時間剩 ${M.STAR_T[cg.lv]} 秒以上（剩 ${Math.max(0, Math.floor(Lv.dur - cg.s.t))}）　★ ${starRule(cg.lv)}`, `★ Clear　★ At least ${M.STAR_T[cg.lv]} s left (you had ${Math.max(0, Math.floor(Lv.dur - cg.s.t))})　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}
            ${statsHtml()}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：蝙蝠研究站 →', 'Next: the bat lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `${statsHtml()}<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindTap($('#call'), queueCall);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'ruler') {
        const r = rs.ruler;
        if (r.i < M.RULER.length) {
          const o = M.rulerOpts(M.RULER[r.i]);
          body = `<button class="cta small" id="rcall" type="button" ${r.phase === 'out' || r.phase === 'back' || (r.phase === 'ask' && r.ans !== 1 && r.ans !== 2) ? 'disabled' : ''}>📢 ${T(r.phase === 'ask' ? '再叫一聲' : '叫一聲', r.phase === 'ask' ? 'Call again' : 'Call')}</button>
          ${r.phase === 'ask' ? `<fieldset class="quiz"><legend><i>?</i>${T('蛾離蝙蝠多遠？', 'How far away is the moth?')}</legend><div class="three">${r.order.map((k) => `<button type="button" data-ra="${k}" class="${r.ans === k ? (k === 0 ? 'right' : 'wrong') : ''}" ${r.ans === 0 ? 'disabled' : ''}>${fmt(o.opts[k])} ${T('公尺', 'm')}</button>`).join('')}</div></fieldset>` : ''}`;
        }
      } else if (st === 'agave') {
        const a = rs.agave;
        body = a.done.length < M.AGAVE_NEED ? `<div class="scenes five" role="group" aria-label="${T('龍舌蘭', 'Agaves')}">${Array.from({ length: M.AGAVE_N }, (_, i) => `<button type="button" data-ag="${i}" class="${a.done.includes(i) ? 'done' : ''}" aria-pressed="${a.at === i}"><span class="big">🌵</span><span>${i + 1}</span></button>`).join('')}</div>`
          : `<fieldset class="quiz"><legend><i>?</i>${T('開花前就把花莖砍掉，會怎樣？', 'What if the flower stalks are cut before they bloom?')}</legend>
            ${[[0, T('🦇 蝙蝠沒有花蜜喝，龍舌蘭也結不出種子', '🦇 The bats get no nectar and the agaves make no seeds')], [1, T('🍹 蝙蝠改喝龍舌蘭酒', '🍹 The bats drink tequila instead')], [2, T('🤷 沒有差別', '🤷 It makes no difference')]].map(([i, tx]) => `<button type="button" data-aq="${i}" class="${a.q === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${a.q === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>`;
      } else if (st === 'growl') {
        body = rs.growl.i < M.GROWL.length ? `<div class="two-btn"><button class="cta small mem" id="gmem" type="button">🎵 ${T('聲膜：超高音', 'Membranes: ultra-high')}</button><button class="cta small fold" id="gfold" type="button">🤘 ${T('假聲帶：低吼', 'False folds: growl')}</button></div>` : '';
      } else if (st === 'virus') {
        const v = rs.virus;
        body = v.won ? '' : `<div class="two-btn"><button type="button" class="ghost tog" id="vnorm" aria-pressed="${v.mode === 'normal'}">🔔 ${T('一般哺乳動物的警報', 'Typical mammal alarm')}</button><button type="button" class="ghost tog" id="vbat" aria-pressed="${v.mode === 'bat'}">🦇 ${T('蝙蝠的警報（小聲）', 'Bat alarm (quiet)')}</button></div>
          <button class="cta" id="flap" type="button">🪽 ${T(v.fail ? '再飛一次' : '拍翅膀', v.fail ? 'Fly again' : 'Flap')}</button>`;
      } else {
        const g = rs.glow;
        body = `<div class="scenes" role="group" aria-label="${T('發光的地方', 'Glowing parts')}">${M.GLOW.map((id) => `<button type="button" class="${g.found[id] ? 'done' : ''}" disabled><span class="big">${g.found[id] ? '💚' : '❔'}</span><span>${g.found[id] ? L(GLOW_TEXT[id]) : T('還沒找到', 'Not found')}</span></button>`).join('')}</div>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${M.STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('ruler') ? 'done' : ''}">${T('用回聲量出三隻蛾的距離', 'Measure three moths with echoes')}</li>
          <li class="${done('agave') ? 'done' : ''}">${T('當長鼻蝠，幫四株龍舌蘭授粉', 'Pollinate four agaves as a long-nosed bat')}</li>
          <li class="${done('growl') ? 'done' : ''}">${T('選對聲膜和假聲帶', 'Pick membranes or false folds')}</li>
          <li class="${done('virus') ? 'done' : ''}">${T('拍 12 下翅膀，不要一直發炎', 'Flap 12 times without endless inflammation')}</li>
          <li class="${done('glow') ? 'done' : ''}">${T('用紫外線找出三個發光的地方', 'Find three glowing parts with UV light')}</li>
        </ul>
        ${M.STATIONS.every(done) ? `<p class="fact">🎧 ${T(`五站都完成了！你是<b>蝙蝠博士</b>。<a href="${C.podcast.url}">聽 EP.205</a> 聽更多夜空搖滾巨星的故事。`, `All five stations done! You are a <b>bat doctor</b>. <a href="${C.podcast.url}">Listen to EP.205</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-ra]').forEach((b) => { b.onclick = () => rulerAnswer(+b.dataset.ra); });
      panel.querySelectorAll('[data-ag]').forEach((b) => { b.onclick = () => agaveTap(+b.dataset.ag); });
      panel.querySelectorAll('[data-aq]').forEach((b) => { b.onclick = () => agaveAnswer(+b.dataset.aq); });
      $('#rcall')?.addEventListener('click', rulerCall);
      $('#gmem')?.addEventListener('click', () => growlPick('mem'));
      $('#gfold')?.addEventListener('click', () => growlPick('fold'));
      $('#vnorm')?.addEventListener('click', () => virusMode('normal'));
      $('#vbat')?.addEventListener('click', () => virusMode('bat'));
      $('#flap')?.addEventListener('click', virusFlap);
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 一按就叫（pointerdown 比 click 快，嗡嗡聲才叫得快）。 */
  function bindTap(el, fn) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { if (el.disabled) return; ac(); e.preventDefault(); el.classList.add('down'); fn(); });
    const off = () => el.classList.remove('down');
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (!el.disabled) { el.classList.add('down'); fn(); } } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); off(); } });
    el.addEventListener('click', (e) => e.preventDefault());
  }
  let gameKey = '', labKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow();
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    set('#m-c', `${Math.min(s.caught, Lv.need)} / ${Lv.need}${Lv.needTiger ? (s.tigerCaught ? ' 🐯✓' : ' 🐯') : ''}`, s.caught >= Lv.need ? 'ok' : '');
    const rate = M.callRate(s); set('#m-r', `${rate} ${T('聲/秒', '/s')}`, rate >= 5 ? 'ok' : '');
    const e = s.lastEcho;
    set('#m-e', e ? `${fmt(e.ms, 0)} ms → ${fmt(e.d)} m` : '-', e && s.t - e.t < 2 ? 'ok' : '');
    set('#m-f', e ? `343 × ${fmt(e.ms / 1000, 3)} ÷ 2 ≈ ${fmt(e.d)} m` : T('距離＝聲速×來回時間÷2', 'distance = speed × round trip ÷ 2'));
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：抓到 ${s.caught} 隻蛾，還剩 ${Math.ceil(Math.max(0, Lv.dur - s.t))} 秒。`, `${L(LEVEL_TEXT[Lv.id].name)}: ${s.caught} moths caught, ${Math.ceil(Math.max(0, Lv.dur - s.t))} s left.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`蝙蝠研究站：${L(ST_TEXT[rs.st].name)}`, `Bat lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('夜空中的重金屬搖滾巨星', 'Heavy-metal rock stars of the night sky')}</p>
          <h1>${T('蝙蝠的<em>夜空聲納戰</em>', 'The bat’s <em>night-sky sonar battle</em>')}</h1>
          <p class="sub">${T('黑漆漆的夜裡，蝙蝠靠「叫一聲、聽回聲」抓蛾。換你當蝙蝠：回聲越快回來就越近，可是有的蛾會俯衝閃躲，虎蛾還會卡嗒卡嗒干擾你！', 'In the pitch-black night, bats catch moths by calling and listening for echoes. Be the bat: the sooner the echo returns, the closer the moth. But some moths dive away, and tiger moths click to jam you!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🦇 ${T('夜空獵蛾', 'Night moth hunt')}<small>${T('回聲、嗡嗡聲、耳朵蛾、虎蛾、2009 實驗', 'Echoes, buzz, eared moths, tiger moths, 2009')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('蝙蝠研究站', 'Bat lab')}<small>${T('回聲尺、龍舌蘭、死亡金屬、病毒、發光', 'Echo ruler, agave, death metal, viruses, glow')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖：聲音放慢很多倍，叫聲換成聽得到的聲音', 'Illustration: sound slowed right down, calls made audible')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('蝙蝠的三個超能力', 'Three bat superpowers')}</h2>
          <div class="steps">
            <article><div class="ico">🔊</div><h3>${T('用聲音看世界', 'Seeing with sound')}</h3><p>${T('蝙蝠發出人聽不到的<b>超音波</b>，聽回聲多快回來，就知道東西多遠：<b>距離＝聲速×來回時間÷2</b>。20°C 時聲速每秒大約 343 公尺，4 公尺外的蛾，回聲 23 毫秒就回來。靠近獵物時越叫越快，變成「<b>進食嗡嗡聲</b>」。', 'Bats send out <b>ultrasound</b> we cannot hear and tell how far things are from how fast the echo returns: <b>distance = speed of sound × round-trip time ÷ 2</b>. At 20°C sound travels about 343 metres a second, so the echo from a moth 4 metres away is back in 23 milliseconds. Closing in, they call faster and faster in a “<b>feeding buzz</b>”.')}</p></article>
            <article><div class="ico">🐯</div><h3>${T('聲波電子戰', 'Sonar warfare')}</h3><p>${T('蛾也有絕招：很多蛾有<b>耳朵</b>，聽到蝙蝠就俯衝；有的虎蛾會<b>卡嗒卡嗒</b>，有的是警告「我很難吃」，有的（像 <i>Bertholdia trigona</i>）會<b>干擾聲納</b>，讓蝙蝠把距離算錯。聽到一聲響，不一定是自己的回聲！', 'Moths fight back: many have <b>ears</b> and dive when they hear a bat; some tiger moths <b>click</b>, either to warn “I taste horrible” or, like <i>Bertholdia trigona</i>, to <b>jam the sonar</b> so the bat misjudges the distance. Not every sound you hear is your own echo!')}</p></article>
            <article><div class="ico">🤘</div><h3>${T('還有更多驚奇', 'And more surprises')}</h3><p>${T('蝙蝠用<b>假聲帶</b>發出死亡金屬般的低吼；小長鼻蝠幫<b>龍舌蘭</b>授粉；牠們帶著很多病毒卻常常不生病（STING 警報器變小聲）；翅膀和後腳在<b>紫外線</b>下還會發綠光。', 'Bats growl like death-metal singers with their <b>false vocal folds</b>; long-nosed bats pollinate <b>agave</b>; they carry many viruses yet often stay healthy (a quieter STING alarm); and their wings and hind legs glow green under <b>UV light</b>.')}</p></article>
          </div>
          <p class="more">${T('⚠️ 看到蝙蝠，<b>不要用手碰或抓</b>，掉在地上的蝙蝠也一樣：牠可能生病，也可能咬人、傳染病毒（例如狂犬病）。請大人聯絡動物救援單位。', '⚠️ If you see a bat, <b>never touch or pick it up</b>, even one lying on the ground: it may be ill and could bite and pass on viruses such as rabies. Ask a grown-up to call an animal rescue service.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：蝙蝠和燈蛾的聲波電子戰、死亡金屬般的叫聲、長鼻蝠和龍舌蘭、帶病毒卻不生病，還有會發光的翅膀。', 'This experiment game goes with this episode of Science Good Listen: the sonar war between bats and moths, death-metal growls, long-nosed bats and agave, carrying viruses without getting sick, and glowing wings.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的天空冰原島聽故事', 'Listen on Sky & Ice Island')}</a></div></div>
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
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top }; };
    let down = false;
    canvas.onpointerdown = (e) => {
      ac(); down = true;
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play' && !cg.demo && !cg.auto) { const p = pos(e); cg.tgt = toWorld(p.px, p.py); queueCall(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      fitView(); const p = toView(e);
      if (rs.st === 'ruler') rulerCall();
      else if (rs.st === 'virus') virusFlap();
      else if (rs.st === 'glow') glowTap(p);
      else if (rs.st === 'agave') { let bi = -1, bd = 90; for (let i = 0; i < M.AGAVE_N; i++) { const d = Math.abs(p.x - AGX(i)); if (d < bd && p.y > 100) { bd = d; bi = i; } } if (bi >= 0) agaveTap(bi); }
    };
    canvas.onpointermove = (e) => {
      if (tab === 'game') { if (cg.stage === 'play' && !cg.demo && !cg.auto && (down || e.pointerType === 'mouse')) { const p = pos(e); cg.tgt = toWorld(p.px, p.py); } return; }
      if (rs.st === 'glow' && (down || e.pointerType === 'mouse')) { fitView(); const p = toView(e); rs.glow.lx = p.x; rs.glow.ly = p.y; }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { down = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：方向鍵／WASD 飛，空白鍵叫一聲
  const KEYMAP = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .two-btn, #call, #rcall, #flap')) return;
    if (tab !== 'game') { if (onBody && (e.key === ' ' || e.key === 'Enter')) { if (rs.st === 'ruler') rulerCall(); else if (rs.st === 'virus') virusFlap(); else return; e.preventDefault(); } return; }
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      if (KEYMAP[e.key]) { cg.keys[KEYMAP[e.key]] = 1; e.preventDefault(); }
      else if (e.key === ' ' && onBody) { if (!e.repeat) queueCall(); e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (KEYMAP[e.key]) cg.keys[KEYMAP[e.key]] = 0; });
  window.addEventListener('blur', () => { cg.keys = { l: 0, r: 0, u: 0, d: 0 }; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { layout(); stepGame(dt); drawGame(); }
    else {
      stepParts(dt); stepRuler(); stepAgave(); stepVirus(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.st === 'ruler') drawRuler(); else if (rs.st === 'agave') drawAgave(); else if (rs.st === 'growl') drawGrowl(); else if (rs.st === 'virus') drawVirus(); else drawGlow();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__batecho = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, rulerCall, rulerAnswer, agaveTap, agaveAnswer, growlPick, virusMode, virusFlap, glowTap, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
