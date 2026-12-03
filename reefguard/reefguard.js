'use strict';
// 珊瑚礁守護隊——在陽光照得到的地方種珊瑚、派釉彩蠟膜蝦翻倒棘冠海星、撐過海洋熱浪（珊瑚礁守護隊），
// 再當一次藍指海星：把胃吐出來吃飯、斷臂逃走、一隻手臂長成新海星（海星的超能力）。規則和數字來自 reefguard-model.js。
(() => {
  const C = window.CONFIG, M = window.ReefguardModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'reef';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const fmt1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const mobile = () => matchMedia('(max-width: 860px)').matches;

  // ---------- 文字 ----------
  const TYPE_TEXT = {
    table: { name: ['桌形珊瑚', 'Table coral'], short: ['桌形', 'Table'], trait: ['快・擋光', 'Fast · shady'] },
    stag: { name: ['鹿角珊瑚', 'Staghorn coral'], short: ['鹿角', 'Staghorn'], trait: ['快・易碎', 'Fast · fragile'] },
    brain: { name: ['腦珊瑚', 'Brain coral'], short: ['腦珊瑚', 'Brain'], trait: ['慢・堅固', 'Slow · tough'] },
    super: { name: ['超級珊瑚', 'Super coral'], short: ['超級', 'Super'], trait: ['耐熱', 'Heat-proof'] },
  };
  const TYPE_SVG = {
    table: '<svg viewBox="0 0 44 34" aria-hidden="true"><rect x="19" y="14" width="6" height="18" rx="2" fill="#3f8f7f"/><path d="M3 14 Q22 4 41 14 Q22 19 3 14Z" fill="#62c7ad"/><path d="M6 13 Q22 7 38 13" stroke="#b7f0dd" stroke-width="1.5" fill="none"/></svg>',
    stag: '<svg viewBox="0 0 44 34" aria-hidden="true"><g stroke="#c77dbb" stroke-width="4" stroke-linecap="round" fill="none"><path d="M22 33 V8"/><path d="M22 22 L12 12 L9 4"/><path d="M22 18 L32 9 L35 2"/><path d="M12 12 L5 10"/><path d="M32 9 L39 11"/></g><g fill="#f4c6ec"><circle cx="22" cy="7" r="2.4"/><circle cx="9" cy="4" r="2.4"/><circle cx="35" cy="2.5" r="2.4"/></g></svg>',
    brain: '<svg viewBox="0 0 44 34" aria-hidden="true"><path d="M4 32 Q4 6 22 6 Q40 6 40 32Z" fill="#d6a640"/><path d="M9 28 Q12 16 17 22 Q21 12 26 20 Q30 11 35 26" stroke="#8a6418" stroke-width="2" fill="none"/></svg>',
    super: '<svg viewBox="0 0 44 34" aria-hidden="true"><g stroke="#f0b93a" stroke-width="4" stroke-linecap="round" fill="none"><path d="M22 33 V9"/><path d="M22 22 L12 13 L10 5"/><path d="M22 18 L32 10 L34 3"/></g><path d="M36 14 l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#fff3b0"/></svg>',
  };
  const LEVEL_TEXT = {
    build: { ico: '🪸', name: ['蓋一座珊瑚礁', 'Build a reef'], short: ['蓋礁', 'Build'] },
    cots: { ico: '🌟', name: ['棘冠海星來了', 'Crown-of-thorns!'], short: ['海星', 'Starfish'] },
    heat: { ico: '🌡️', name: ['海洋熱浪', 'Marine heatwave'], short: ['熱浪', 'Heatwave'] },
    y2024: { ico: '📅', name: ['2024 年的大堡礁', 'The Great Barrier Reef, 2024'], short: ['2024', '2024'] },
  };
  const READY = {
    build: ['珊瑚蟲很小，但牠們身體裡住著<b>共生藻</b>：共生藻曬太陽做出養分，分給珊瑚。先選一種珊瑚，再<b>點海底的空位</b>種下去。太陽圖示越多，那裡越亮！一年後，礁要長過<b>綠線</b>。', 'Coral polyps are tiny, but tiny <b>algae</b> live inside them. The algae use sunlight to make food and share it with the coral. Pick a coral, then <b>tap an empty spot</b> on the sea floor to plant it. More suns means more light! After one year the reef must reach the <b>green line</b>.'],
    cots: ['小心！<b>棘冠海星</b>會從石頭縫爬出來吃珊瑚。<b>點牠</b>（或按 🦐），派<b>釉彩蠟膜蝦夫妻</b>去把牠翻過來！珊瑚死掉會變成碎石，<b>藍指海星</b>清乾淨之後才能再種。', 'Watch out! <b>Crown-of-thorns starfish</b> crawl out of cracks to eat coral. <b>Tap one</b> (or press 🦐) to send the <b>harlequin shrimp couple</b> to flip it over! Dead coral turns into rubble, and you can only replant after the <b>blue sea star</b> has cleaned it up.'],
    heat: ['預報說今年會有<b>海洋熱浪</b>。水太熱，珊瑚會把共生藻趕出去、變成白色，這叫<b>白化</b>。鹿角和桌形最怕熱；這一關可以種耐熱的<b>超級珊瑚</b>！', 'The forecast says a <b>marine heatwave</b> is coming. When the water is too hot, coral pushes its algae out and turns white. That is <b>bleaching</b>. Staghorn and table corals hate the heat most. This level you can plant heat-proof <b>super coral</b>!'],
    y2024: ['<b>2024 年</b>的大堡礁：範圍最大的一次白化，又碰上棘冠海星大爆發！科學家<b>人工繁育</b>的第二對蝦夫妻也來幫忙。撐過這一年，讓礁留在<b>綠線</b>以上！', '<b>2024</b> on the Great Barrier Reef: the most widespread bleaching ever, plus a crown-of-thorns outbreak! A second shrimp couple, <b>bred by scientists</b>, has come to help. Get through the year and keep the reef above the <b>green line</b>!'],
  };
  const FAIL = {
    murky: ['<b>珊瑚餓死了！</b>河口的泥水太濁，陽光照不進去，共生藻做不出養分。', '<b>The coral starved!</b> The muddy river water is too cloudy, so sunlight cannot get in and the algae cannot make food.'],
    deep: ['<b>那裡太深、太暗了！</b>右邊的深坡陽光照不到，共生藻做不出養分，珊瑚就餓死了。', '<b>Too deep and too dark!</b> Sunlight does not reach the deep slope on the right, so the algae make no food and the coral starves.'],
    cots: ['<b>珊瑚被棘冠海星吃掉了！</b>牠爬到珊瑚上，就一直吃一直吃。', '<b>The crown-of-thorns ate the coral!</b> Once it climbs onto a coral it just keeps eating.'],
    heat: ['<b>熱浪把珊瑚熱死了！</b>白化太久，珊瑚沒有共生藻給的養分，就餓死了。', '<b>The heatwave killed the coral!</b> Bleached for too long, the coral got no food from its algae and starved.'],
    idle: ['<b>一年過去了，海底還是空空的。</b>', '<b>A whole year went by and the sea floor is still empty.</b>'],
    small: ['<b>礁還不夠大！</b>種得太少、太慢，或是都種長得慢的腦珊瑚。', '<b>The reef is not big enough!</b> Too few corals, planted too late, or only slow-growing brain coral.'],
  };
  const FIX = {
    murky: ['改進：種在<b>中間清澈的淺海</b>，太陽圖示多的地方。', 'Fix: plant in the <b>clear shallow middle</b>, where there are lots of suns.'],
    deep: ['改進：種在<b>中間清澈的淺海</b>，太陽圖示多的地方。', 'Fix: plant in the <b>clear shallow middle</b>, where there are lots of suns.'],
    cots: ['改進：海星一爬出來就<b>馬上點牠</b>，蝦夫妻要一點時間才翻得過來；多種一些堅固的<b>腦珊瑚</b>。', 'Fix: <b>tap a starfish as soon as it appears</b>, because the shrimp need time to flip it, and plant some tough <b>brain coral</b>.'],
    heat: ['改進：熱浪來之前，在空位種<b>超級珊瑚</b>和<b>腦珊瑚</b>；熱浪過後，在清好的空位趕快補種。', 'Fix: before the heatwave, plant <b>super coral</b> and <b>brain coral</b> in the empty spots, and replant quickly in cleaned spots afterwards.'],
    idle: ['改進：先選一種珊瑚，再<b>點海底的空位</b>把它種下去。', 'Fix: pick a coral, then <b>tap an empty spot</b> on the sea floor to plant it.'],
    small: ['改進：一開始就把清澈淺海的空位種滿，長得快的<b>桌形</b>和<b>鹿角</b>多種一點。', 'Fix: fill the clear shallow spots right away, with plenty of fast-growing <b>table</b> and <b>staghorn</b> coral.'],
  };
  const WIN = {
    build: ['<b>珊瑚礁蓋好了！</b>大堡礁就是一代又一代的小珊瑚蟲，蓋了好久好久才蓋出來的。它是世界上最大的珊瑚礁系統，大到從太空都看得到！', '<b>Your reef is built!</b> The Great Barrier Reef was built by generation after generation of tiny polyps over a very, very long time. It is the largest coral reef system in the world, big enough to see from space!'],
    cots: ['<b>守住了！</b>釉彩蠟膜蝦夫妻合作，把比自己大很多的海星翻成肚子朝上，再從軟軟的<b>管足</b>開始吃。', '<b>Reef saved!</b> The harlequin shrimp couple work together to flip a starfish much bigger than themselves onto its back, then start eating its soft <b>tube feet</b>.'],
    heat: ['<b>撐過熱浪了！</b>耐熱的珊瑚活下來；白化的珊瑚只要熱浪不要太久，也能把共生藻找回來。', '<b>You got through the heatwave!</b> The heat-proof corals survived, and bleached corals can take their algae back if the heat does not last too long.'],
    y2024: ['<b>你守住了 2024 年的珊瑚礁！</b>真的大堡礁在那年發生範圍最大的一次白化。科學家正在培育耐熱的珊瑚、清除棘冠海星，一起幫忙。', '<b>You saved the reef through 2024!</b> That year the real Great Barrier Reef had its most widespread bleaching ever. Scientists are breeding heat-tolerant corals and removing crown-of-thorns starfish to help.'],
  };
  const NOTE = {
    nofrag: ['<b>珊瑚寶寶用完了</b>，等一下會再長出來（看上面的數字）。', '<b>Out of baby corals.</b> More will come soon (watch the number).'],
    rubble: ['那裡是碎石，要等<b>藍指海星</b>清乾淨才能種。藍指海星已經出發了！', 'That spot is rubble. The <b>blue sea star</b> must clean it before you can plant. It is on its way!'],
    taken: ['那裡已經有珊瑚了，換一個空位。', 'There is already a coral there. Try an empty spot.'],
    murky: ['那裡<b>水太濁</b>，陽光照不進去……看看會怎麼樣。', 'The water there is <b>too cloudy</b> for sunlight… let us see what happens.'],
    deep: ['那裡<b>太深太暗</b>了……看看會怎麼樣。', 'It is <b>too deep and dark</b> there… let us see what happens.'],
    fish: ['<b>魚搬進來了！</b>雀鯛躲在鹿角的枝枒裡、石斑躲在桌子底下、前鰭鮋趴在腦珊瑚旁邊偽裝：每種魚都有自己的縫隙和飯碗。', '<b>Fish are moving in!</b> Damselfish hide in staghorn branches, groupers under the table, and scorpionfish lie camouflaged by the brain coral. Every fish has its own nook and its own way to eat.'],
    shade: ['<b>桌形珊瑚</b>長大會像桌子一樣擋住旁邊的陽光，旁邊的太陽變少了！', 'A growing <b>table coral</b> shades the spots next to it like a tabletop: fewer suns there now!'],
  };
  const REC = {
    gbr: { ico: '🛰️', name: ['從太空看得到的礁', 'Seen from space'], text: ['大堡礁是世界上最大的珊瑚礁系統，由兩千九百多個珊瑚礁組成，面積大約是台灣的 9 倍，大到從太空都看得到。', 'The Great Barrier Reef is the largest coral reef system in the world. It is made of more than 2,900 reefs, covers about nine times the area of Taiwan and is big enough to see from space.'], how: ['過第 1 關', 'Clear level 1'] },
    cots2010: { ico: '🌟', name: ['第四波海星大爆發', 'Fourth starfish outbreak'], text: ['大堡礁發生過好幾次棘冠海星大爆發，這一波（第四波）在 2010 年第一次被發現。一隻大海星一年可以吃掉大約 10 平方公尺的珊瑚。', 'The Great Barrier Reef has had several crown-of-thorns outbreaks. The current one, the fourth, was first spotted in 2010. One big starfish can eat about 10 square metres of coral a year.'], how: ['過第 2 關', 'Clear level 2'] },
    bleach2016: { ico: '🤍', name: ['連續兩年大白化', 'Two years of bleaching'], text: ['2016 和 2017 年，大堡礁連續兩年大白化，影響了大約三分之二的大堡礁。', 'In 2016 and 2017 the Great Barrier Reef bleached two years in a row, affecting about two-thirds of the reef.'], how: ['失敗一次', 'Fail once'] },
    super: { ico: '🧪', name: ['培育超級珊瑚', 'Breeding super coral'], text: ['科學家正在試著培育比較耐熱的珊瑚，也試著給珊瑚換上耐熱的共生藻。有的有效、有的沒效，研究還在進行。', 'Scientists are trying to breed corals that cope better with heat and to give corals heat-tolerant algae. Some attempts help and some do not; the research is still going on.'], how: ['種一棵超級珊瑚', 'Plant a super coral'] },
    y2024: { ico: '📅', name: ['2024 範圍最大的白化', '2024: widest bleaching'], text: ['2024 年，大堡礁發生到那時為止範圍最大的一次白化，南、中、北三區都有珊瑚嚴重白化。', 'In 2024 the Great Barrier Reef had its most widespread bleaching up to then, with severe bleaching in the southern, central and northern regions.'], how: ['過第 4 關', 'Clear level 4'] },
    comet: { ico: '☄️', name: ['一隻手臂變海星', 'An arm becomes a star'], text: ['藍指海星的親戚，斷掉的一隻手臂可以長成一整隻新海星。長出小芽時像拖著尾巴的彗星，所以叫「彗星形態」。在夏威夷的紀錄裡，斷了大約 10 個月，才長出半個盤和四隻 1 公分的小手臂。', 'In the blue sea star’s genus, a single lost arm can grow into a whole new sea star. With tiny new arms budding at one end it looks like a comet with a tail, so it is called the “comet form”. One record from Hawai‘i found that about 10 months after breaking off, an arm had grown half a disc and four little arms about 1 cm long.'], how: ['完成海星任務 3', 'Finish sea star mission 3'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-reefguard-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-reefguard-levels', {}); if (typeof cleared !== 'object' || !cleared || Array.isArray(cleared)) cleared = {};
  let starDone = load('kidsci-reefguard-star', {}); if (typeof starDone !== 'object' || !starDone) starDone = {};
  const clearedIdx = () => Object.keys(cleared).map(Number).filter((i) => M.LEVELS[i]);
  const unlockedLevel = () => { const c = clearedIdx(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const rg = { lv: 0, s: M.start(0), stage: 'ready', sel: 'table', cursor: 4, tries: 1, fails: 0, demo: false, auto: false, acc: 0, endT: 0, note: '', noteT: 0, showRec: null, fresh: null, seenFish: false, seenShade: false, demoT: 0, speed: 1, result: null, fishA: [] };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); rg.fresh = id; save('kidsci-reefguard-records', records);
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
  // 海底的小音效
  function blub(n = 3) { for (let i = 0; i < n; i++) tone('sine', 300 + rnd(300), 900 + rnd(500), 0.09, 0.05, i * 0.07 + rnd(0.03)); }
  function snip() { burst('highpass', 5200, 3000, 0.04, 0.12); tone('square', 1700, 1100, 0.04, 0.04, 0.05); }
  function crunch() { burst('bandpass', 1500, 600, 0.09, 0.1, 0, 3); }
  function buzz() { tone('square', 220, 150, 0.18, 0.08); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false; // 畫布很窄（手機）時，畫布上的字縮小
  const VIEW = { reef: { x0: -300, x1: 300, y0: -236, y1: 236 }, star: { x0: -300, x1: 300, y0: -150, y1: 200 } };
  const view = { ...VIEW.reef };
  let cam = { s: 1, ox: 0, oy: 0 };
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
    narrow = cw < 470;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  /** 飄出來的字：一樣的字不重複（重新播一次），不一樣的字往下錯開，不會疊在一起。 */
  const floats = new Map();
  function floatText(text, x, y, cls = '') {
    const box = $('#float'); if (!box) return;
    const old = floats.get(text);
    if (old && old.el.isConnected) { old.el.style.animation = 'none'; void old.el.offsetWidth; old.el.style.animation = ''; clearTimeout(old.timer); old.timer = setTimeout(() => { old.el.remove(); floats.delete(text); }, 1600); return; }
    const el = document.createElement('span');
    el.textContent = text; if (cls) el.className = cls;
    const live = [...floats.values()].filter((f) => f.el.isConnected).length;
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 90, ch - 60) + live * 40}px`;
    box.append(el);
    const f = { el, timer: setTimeout(() => { el.remove(); floats.delete(text); }, 1600) };
    floats.set(text, f);
  }
  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mixCol(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return `rgb(${Math.round(mix(A[0], B[0], t))},${Math.round(mix(A[1], B[1], t))},${Math.round(mix(A[2], B[2], t))})`; }

  // ---------- 粒子：氣泡、碎屑、彩帶、火花、沙 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bub') { p.vx = Math.sin(p.life * 6 + p.rot) * 12; }
      else if (p.kind === 'confetti') { p.vy += 60 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'bit' || p.kind === 'sand') { p.vy += 60 * dt; p.vx *= 1 - dt * 2; }
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = Math.min(1, p.life / p.max * 2);
      if (p.kind === 'bub') { ctx.strokeStyle = `rgba(225,248,255,${0.75 * a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.25, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,240,150,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'bit') { ctx.fillStyle = p.col || `rgba(240,220,200,${a})`; ctx.globalAlpha = a; ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); ctx.globalAlpha = 1; }
      else if (p.kind === 'sand') { ctx.fillStyle = `rgba(220,200,160,${0.7 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function bubbles(x, y, n = 8, spread = 14) { for (let i = 0; i < n; i++) puff(x + rnd(-spread, spread), y + rnd(-6, 6), 0, rnd(-70, -30), 'bub', rnd(1.5, 4.5), rnd(1, 2)); }
  function confetti(x, y, n = 60) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#5a9cff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(60, 220); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(2.5, 5), rnd(1.4, 2.4), cols[i % cols.length]); }
  }
  function sparks(x, y, n = 14) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 130); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.2, 2.6), rnd(0.3, 0.7)); } }

  // ---------- 畫動物和珊瑚 ----------
  /** 藍指海星：五隻長長的圓手臂、手臂尖端有紅色的小眼睛。arms 是每隻手臂的長度（0～1，再生時會變短）。 */
  function drawBlueStar(x, y, R, { ang = 0, arms = [1, 1, 1, 1, 1], squash = 1, curl = 0, walk = 0, red = -1, belly = false, disk = 1 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, squash); ctx.rotate(ang);
    for (let i = 0; i < 5; i++) {
      const len = R * arms[i]; if (len <= 0.5) continue;
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5 + Math.sin(walk * 3 + i * 1.7) * 0.06 * (walk ? 1 : 0);
      const w0 = R * 0.2, w1 = Math.max(R * 0.09, w0 * 0.55), bend = curl * 0.5 * (i % 2 ? 1 : -1);
      ctx.save(); ctx.rotate(a + bend);
      const g = ctx.createLinearGradient(0, -w0, 0, w0);
      const base = i === red ? (Math.sin(time * 18) > 0 ? '#ff5a5a' : '#ff9b8a') : belly ? '#f3a65f' : '#3a7ff0';
      g.addColorStop(0, i === red ? base : belly ? '#ffd2a0' : '#7fb3ff'); g.addColorStop(0.5, base); g.addColorStop(1, i === red ? base : belly ? '#c8742e' : '#1f4fb8');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, -w0); ctx.quadraticCurveTo(len * 0.6, -w1 * 1.2, len, -w1 * 0.6); ctx.arc(len, 0, w1 * 0.6, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(len * 0.6, w1 * 1.2, 0, w0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = belly ? 'rgba(255,240,220,.6)' : 'rgba(200,225,255,.45)';
      for (let d = R * 0.25; d < len - R * 0.08; d += R * 0.14) { ctx.beginPath(); ctx.arc(d, Math.sin(d) * w1 * 0.3, Math.max(0.8, R * 0.025), 0, 7); ctx.fill(); }
      if (!belly && arms[i] > 0.3) { ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(len + w1 * 0.25, 0, Math.max(1, R * 0.035), 0, 7); ctx.fill(); }
      else { ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let d = R * 0.2; d < len; d += R * 0.08) { ctx.beginPath(); ctx.arc(d, w1 * 0.25, R * 0.022, 0, 7); ctx.arc(d, -w1 * 0.25, R * 0.022, 0, 7); ctx.fill(); } }
      ctx.restore();
    }
    ctx.fillStyle = belly ? '#e08a42' : '#2f6fe0'; ctx.beginPath(); ctx.arc(0, 0, R * mix(0.2, 0.26, disk), 0, 7); ctx.fill();
    if (disk >= 0.99) { ctx.fillStyle = belly ? '#7a3a16' : 'rgba(170,210,255,.5)'; ctx.beginPath(); ctx.arc(0, 0, R * (belly ? 0.07 : 0.1), 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 棘冠海星：十幾隻手臂、全身是刺。flip 0→1 是被翻過來（露出橘色的肚子和管足）。 */
  function drawCots(x, y, r, flip = 0, eating = false, sq = 0.5) {
    ctx.save(); ctx.translate(x, y);
    const f = Math.min(1, flip), sy2 = Math.cos(f * Math.PI) * sq, under = sy2 < 0;
    ctx.scale(1, Math.abs(sy2) < 0.06 ? 0.06 : Math.abs(sy2));
    if (eating && !reduce) ctx.rotate(Math.sin(time * 6) * 0.05);
    const n = 13;
    for (let i = 0; i < n; i++) {
      const a = i * Math.PI * 2 / n + time * 0.05, len = r * (1 + 0.08 * Math.sin(i * 2.3)), w = r * 0.2;
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = under ? '#f0a35e' : i % 2 ? '#8e3b6e' : '#7a3160';
      ctx.beginPath(); ctx.moveTo(0, -w); ctx.lineTo(len, -w * 0.3); ctx.arc(len, 0, w * 0.3, -Math.PI / 2, Math.PI / 2); ctx.lineTo(0, w); ctx.fill();
      if (!under) { ctx.strokeStyle = '#ffb27a'; ctx.lineWidth = Math.max(0.8, r * 0.05); for (let d = r * 0.35; d < len; d += r * 0.22) { ctx.beginPath(); ctx.moveTo(d, -w * 0.5); ctx.lineTo(d + r * 0.05, -w * 1.25); ctx.moveTo(d, w * 0.5); ctx.lineTo(d + r * 0.05, w * 1.25); ctx.stroke(); } }
      else { ctx.fillStyle = '#fff1dc'; for (let d = r * 0.3; d < len; d += r * 0.14) { ctx.beginPath(); ctx.arc(d, 0, r * 0.05, 0, 7); ctx.fill(); } }
      ctx.restore();
    }
    ctx.fillStyle = under ? '#d9803c' : '#9c4a7c'; ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, 7); ctx.fill();
    if (!under) { ctx.fillStyle = '#ffcf9a'; for (let i = 0; i < 9; i++) { const a = i * 0.7; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, r * 0.06, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  /** 釉彩蠟膜蝦：白色像瓷器、身上有藍邊的粉紫色大斑點，一對扁扁的大螯像花瓣。 */
  function drawShrimp(x, y, k, dir = 1, phase = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * k, k);
    const wig = reduce ? 0 : Math.sin(time * 9 + phase) * 0.08;
    ctx.strokeStyle = '#f2e4ee'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-4 + i * 4, 4); ctx.lineTo(-6 + i * 4, 10 + Math.sin(time * 10 + i + phase) * 1.5); ctx.stroke(); }
    // 尾巴和身體
    ctx.fillStyle = '#fff8f2'; ctx.strokeStyle = '#d6c4d8'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(-14, -9, 0, -7); ctx.quadraticCurveTo(10, -6, 12, -1); ctx.quadraticCurveTo(8, 5, -4, 5); ctx.quadraticCurveTo(-14, 5, -18, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-25, -5); ctx.lineTo(-24, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const [px, py, pr] of [[-11, -3, 3.2], [-3, -4, 3.6], [5, -3, 2.8], [-21, 0, 2]]) { ctx.fillStyle = '#d0569b'; ctx.strokeStyle = '#4b5be0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fill(); ctx.stroke(); }
    // 大螯（像花瓣）
    ctx.save(); ctx.translate(12, -4); ctx.rotate(-0.5 + wig);
    ctx.fillStyle = '#fff8f2'; ctx.strokeStyle = '#d6c4d8'; ctx.beginPath(); ctx.ellipse(9, -2, 10, 5.5, -0.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d0569b'; ctx.strokeStyle = '#4b5be0'; ctx.beginPath(); ctx.arc(10, -2.5, 2.6, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(11, 0); ctx.rotate(0.1 - wig);
    ctx.fillStyle = '#fff8f2'; ctx.strokeStyle = '#d6c4d8'; ctx.beginPath(); ctx.ellipse(9, 1, 9, 5, 0.2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    // 眼睛和扁扁的觸角
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(11, -8, 1.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#e9b8d8'; ctx.beginPath(); ctx.ellipse(16, -12, 4, 1.6, -0.6, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawPair(x, y, k, dir, busy) {
    const j = busy && !reduce ? Math.sin(time * 14) * 1.2 : 0;
    drawShrimp(x - 9 * dir, y + 2 + j, k, dir, 0);
    drawShrimp(x + 6 * dir, y - 4 - j, k * 0.86, dir, 1.7);
  }
  const COL = { table: ['#5fc0a8', '#2f7f6f'], stag: ['#c77dbb', '#8a4a86'], brain: ['#d6a640', '#8a6418'], super: ['#f0b93a', '#b07a10'] };
  const BRANCH = Array.from({ length: 10 }, (_, k) => { const r = M.rng(k * 97 + 13); return Array.from({ length: 5 }, () => ({ a: -Math.PI / 2 + (r() - 0.5) * 1.5, l: 0.55 + r() * 0.45, at: 0.25 + r() * 0.5 })); });
  function coralColor(type, c, k, dark = 0) {
    const [a, b] = COL[type];
    let top = mixCol(a, '#f6f3ec', c.b), low = mixCol(b, '#d9d3c8', c.b);
    if (dark > 0) { top = mixCol(top.startsWith('#') ? top : rgbHex(top), '#5e5648', dark); low = mixCol(rgbHex(low), '#3f392f', dark); }
    return [top, low];
  }
  function rgbHex(rgb) { const m = rgb.match(/\d+/g); return '#' + m.slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join(''); }
  function drawCoral(k, c, dark) {
    const sl = M.SLOTS[k], x = 0, y = 0, z = clamp(c.size, 0, 1), [top, low] = coralColor(c.type, c, k, dark);
    ctx.save(); ctx.translate(sl.x, sl.y); ctx.scale(1.3, 1.3);
    const sway = reduce ? 0 : Math.sin(time * 1.4 + k) * 0.03;
    if (c.type === 'table') {
      const h = 10 + 38 * z, w = 12 + 30 * z;
      ctx.fillStyle = low; ctx.fillRect(x - 3 - z * 2, y - h, 6 + z * 4, h);
      ctx.fillStyle = low; ctx.beginPath(); ctx.ellipse(x, y - h + 3, w, 4 + 3 * z, 0, 0, 7); ctx.fill();
      ctx.fillStyle = top; ctx.beginPath(); ctx.ellipse(x, y - h, w, 3 + 3 * z, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(x + i * w * 0.27, y - h - 1 + Math.sin(time * 3 + i) * 0.4, 1, 0, 7); ctx.fill(); }
    } else if (c.type === 'stag' || c.type === 'super') {
      const h = 14 + 44 * z;
      ctx.strokeStyle = low; ctx.lineCap = 'round'; ctx.lineWidth = 3.5 + z * 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sway * 30, y - h * 0.5); ctx.stroke();
      ctx.strokeStyle = top; ctx.lineWidth = 2.5 + z * 1.6;
      for (const b of BRANCH[k]) {
        const bx = x + sway * 30 * b.at * 2, by = y - h * b.at, ex = bx + Math.cos(b.a + sway) * h * b.l * 0.7, ey = by + Math.sin(b.a + sway) * h * b.l * 0.75;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = c.type === 'super' ? '#fff3b0' : mixCol('#f7c8ee', '#ffffff', c.b); ctx.beginPath(); ctx.arc(ex, ey, 1.6 + z, 0, 7); ctx.fill();
      }
      if (c.type === 'super' && c.b < 0.5) { ctx.fillStyle = `rgba(255,240,150,${0.5 + 0.5 * Math.sin(time * 4 + k)})`; ctx.beginPath(); ctx.arc(x + 10, y - h * 0.9, 2.2, 0, 7); ctx.fill(); }
    } else if (c.type === 'brain') {
      const r = 8 + 20 * z;
      ctx.fillStyle = low; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.85, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = top; ctx.beginPath(); ctx.ellipse(x, y - 1, r * 0.92, r * 0.78, 0, Math.PI, 0); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, y - 1, r * 0.92, r * 0.78, 0, Math.PI, 0); ctx.clip();
      ctx.strokeStyle = low; ctx.lineWidth = 1.2;
      for (let j = 0; j < 4; j++) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const px = x - r + (i / 10) * 2 * r, py = y - r * 0.15 - j * r * 0.2 + Math.sin(i * 1.6 + j * 2) * r * 0.08; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function drawRubble(k) {
    const sl = M.SLOTS[k];
    ctx.fillStyle = '#9b958a'; for (const [dx, dy, r, a] of [[-10, -2, 6, 0.3], [2, -4, 7, -0.4], [12, -1, 5, 0.8], [-3, -8, 4, 1.2]]) { ctx.save(); ctx.translate(sl.x + dx, sl.y + dy); ctx.rotate(a); ctx.fillRect(-r, -r * 0.4, r * 2, r * 0.8); ctx.restore(); }
    ctx.fillStyle = 'rgba(110,140,70,.6)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(sl.x - 12 + i * 5, sl.y - 5 - (i % 2) * 3, 1.6, 0, 7); ctx.fill(); }
  }
  function drawFish(kind, x, y, k, a, dir = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(dir, 1);
    if (kind === 'damsel') {
      ctx.fillStyle = '#4fa8ff'; ctx.beginPath(); ctx.ellipse(0, 0, 4.5 * k, 2.6 * k, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd84d'; ctx.beginPath(); ctx.moveTo(-4 * k, 0); ctx.lineTo(-7.5 * k, -2.4 * k); ctx.lineTo(-7.5 * k, 2.4 * k); ctx.fill();
    } else if (kind === 'grouper') {
      ctx.fillStyle = '#8a5a3a'; ctx.beginPath(); ctx.ellipse(0, 0, 13 * k, 5.5 * k, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-11 * k, 0); ctx.lineTo(-17 * k, -5 * k); ctx.lineTo(-17 * k, 5 * k); ctx.fill();
      ctx.fillStyle = '#e8c27a'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc((-7 + i * 3) * k, (i % 2 ? -1.6 : 1.6) * k, 0.9 * k, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(9 * k, -1.5 * k, 0.9 * k, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = '#b4573e'; ctx.beginPath(); ctx.ellipse(0, 0, 10 * k, 4 * k, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#d98c62'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc((-6 + i * 3) * k, -2 * k + (i % 2) * 2.5 * k, 1.3 * k, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(200,90,60,.85)'; ctx.beginPath(); ctx.moveTo(-3 * k, -3 * k); ctx.lineTo(1 * k, -8 * k - Math.sin(time * 2 + k) * k); ctx.lineTo(5 * k, -3 * k); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(7 * k, -1 * k, 0.8 * k, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function sunIcon(x, y, r, on) {
    ctx.fillStyle = on ? '#ffd34d' : 'rgba(255,255,255,.18)'; ctx.strokeStyle = on ? '#ffd34d' : 'rgba(255,255,255,.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); ctx.lineTo(x + Math.cos(a) * r * 1.8, y + Math.sin(a) * r * 1.8); ctx.stroke(); }
  }
  const sunCount = (g) => (g >= 0.6 ? 3 : g >= 0.3 ? 2 : g > 0 ? 1 : 0);

  // ---------- 玩法一：珊瑚礁守護隊 ----------
  const DT = 1 / 60;
  const lvNow = () => M.level(rg.lv);
  const ROCKS = Array.from({ length: 26 }, (_, i) => { const r = M.rng(i * 7 + 3); const x = -320 + r() * 640; return { x, dy: 4 + r() * 30, r: 3 + r() * 7, c: r() }; });
  const SILT = Array.from({ length: 40 }, () => ({ x: rnd(-320, -130), y: rnd(-190, 60), r: rnd(0.8, 2.2), w: rnd(6.28) }));
  function resetReef() {
    rg.s = M.start(rg.lv, (Math.random() * 1e9) | 0);
    Object.assign(rg, { stage: 'ready', demo: false, auto: false, acc: 0, endT: 0, noteT: 0, result: null, demoT: 0 });
    rg.fishA = M.SLOTS.map(() => 0);
    if (!lvNow().types.includes(rg.sel)) rg.sel = 'table';
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || rg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); rg.lv = i; rg.tries = 1; rg.showRec = null; resetReef(); pop(560, 0.1); renderPanel();
  }
  function startReef(demo = false) {
    if (rg.stage === 'play') return;
    ac(); if (rg.stage !== 'ready') resetReef();
    rg.demo = !!demo; rg.stage = 'play'; rg.showRec = null; rg.fresh = null;
    blub(5); tone('sine', 300, 600, 0.3, 0.08); setSticky(true); renderPanel();
    if (mobile()) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (rg.stage === 'play') return; rg.tries++; resetReef(); startReef(); }
  function demo() { if (rg.stage === 'play') return; resetReef(); startReef(true); }
  function note(key) { rg.note = key; rg.noteT = 3.2; updateReef(true); }
  function choose(type) { if (!lvNow().types.includes(type)) return; ac(); rg.sel = type; pop(700, 0.06); document.querySelectorAll('[data-type]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === type))); }
  function tryPlant(k) {
    if (rg.stage !== 'play' || rg.demo) return;
    ac(); const s = rg.s, r = M.plant(s, k, rg.sel); rg.cursor = k;
    if (r === 'ok') { const g = M.growthAt(s, k); if (g < 0.2) note(M.SLOTS[k].tag === 'deep' ? 'deep' : 'murky'); }
    else if (r === 'nofrag') { note('nofrag'); buzz(); }
    else if (r === 'rubble') { M.cleanFirst(s, k); note('rubble'); pop(400, 0.06); }
    else if (r === 'taken') { note('taken'); buzz(); }
  }
  function sendTo(id) {
    if (rg.stage !== 'play') return false;
    ac(); const ok = M.sendShrimp(rg.s, id); if (ok) { snip(); blub(2); } return ok;
  }
  function sendNext() { const c = M.nextThreat(rg.s); if (c) sendTo(c.id); else buzz(); }
  function finishReef() {
    const r = rg.s.result, lv = lvNow(); rg.result = r; rg.endT = 0; setSticky(false);
    if (r.win) {
      rg.stage = 'win'; confetti(0, -80, 90); ding(); setTimeout(() => ding(), 240); blub(6);
      floatText(T(`過關！${'★'.repeat(r.stars)}`, `Cleared! ${'★'.repeat(r.stars)}`), 0, -60);
      if (!rg.demo) {
        cleared[rg.lv] = Math.max(cleared[rg.lv] || 0, r.stars); save('kidsci-reefguard-levels', cleared);
        if (lv.id === 'build') unlock('gbr'); if (lv.id === 'cots') unlock('cots2010'); if (lv.id === 'y2024') unlock('y2024');
      }
    } else {
      rg.stage = 'fail'; rg.fails++; tone('sine', 380, 160, 0.6, 0.12); setTimeout(() => tone('sine', 300, 120, 0.6, 0.1), 200);
      floatText(T('沒過關……', 'Not this time…'), 0, -60);
      if (!rg.demo) unlock('bleach2016');
    }
    renderPanel();
  }
  function reefEvents() {
    const s = rg.s;
    for (const e of s.events) {
      if (e.type === 'plant') { const sl = M.SLOTS[e.k]; bubbles(sl.x, sl.y - 10, 10); pop(620, 0.1); blub(2); if (e.kind === 'super' && !rg.demo && unlock('super')) { floatText(T('新紀錄卡！', 'New card!'), sl.x, -60); renderPanel(); } }
      else if (e.type === 'spawn') { tone('triangle', 160, 110, 0.25, 0.08); }
      else if (e.type === 'eat') { crunch(); }
      else if (e.type === 'grab') { snip(); setTimeout(snip, 120); }
      else if (e.type === 'flip') { ding(); sparks(e.x, e.y - 10, 16); floatText(T('翻過來了！', 'Flipped!'), e.x, e.y - 70); }
      else if (e.type === 'die') { const sl = M.SLOTS[e.k]; for (let i = 0; i < 14; i++) puff(sl.x + rnd(-14, 14), sl.y - rnd(4, 30), rnd(-30, 30), rnd(-40, 0), 'bit', rnd(1.5, 3.5), rnd(0.6, 1.2), 'rgba(235,230,220,1)'); tone('sine', 260, 90, 0.4, 0.12); floatText(e.why === 'cots' ? T('被吃光了', 'Eaten!') : e.why === 'dark' ? T('餓死了', 'Starved!') : T('熱死了', 'Cooked!'), sl.x, sl.y - 80); }
      else if (e.type === 'clean') { const sl = M.SLOTS[e.k]; sparks(sl.x, sl.y - 6, 10); pop(900, 0.06); }
      else if (e.type === 'bleach') { if (!rg.bleachSaid) { rg.bleachSaid = true; floatText(T('白化了！', 'Bleaching!'), M.SLOTS[e.k].x, -40); } }
      else if (e.type === 'heat') { rg.bleachSaid = false; tone('sawtooth', 300, 420, 0.5, 0.05); tone('sawtooth', 420, 300, 0.5, 0.05, 0.5); floatText(T('熱浪來了！', 'Heatwave!'), 0, -120); }
      else if (e.type === 'cool') { ding(); floatText(T('熱浪過去了', 'The heat is over'), 0, -120); }
    }
    s.events.length = 0;
  }
  function stepReef(dt) {
    stepParts(dt);
    rg.noteT = Math.max(0, rg.noteT - dt);
    const s = rg.s;
    if (rg.stage === 'play') {
      rg.acc += dt;
      while (rg.acc >= DT && rg.stage === 'play') {
        rg.acc -= DT;
        if (rg.demo || rg.auto) {
          rg.demoT -= DT;
          for (const a of M.autopilot(s)) {
            if (a.send !== undefined) M.sendShrimp(s, a.send);
            if (a.plant !== undefined && rg.demoT <= 0) { rg.sel = a.type; if (M.plant(s, a.plant, a.type) === 'ok') rg.demoT = rg.auto ? 0.1 : 0.7; }
          }
        }
        M.step(s, DT);
        if (s.done) { reefEvents(); finishReef(); break; }
      }
      if (rg.stage === 'play') {
        reefEvents();
        const fi = M.fish(s);
        if (fi.total > 0 && !rg.seenFish) { rg.seenFish = true; note('fish'); chime(); }
        if (!rg.seenShade && s.slots.some((c, k) => c.kind === 'coral' && c.type === 'table' && c.size >= 0.4 && [k - 1, k + 1].some((j) => s.slots[j]?.kind === 'empty'))) { rg.seenShade = true; if (!rg.seenFish) note('shade'); }
        for (const c of s.cots) if (c.eating !== null && Math.random() < dt * 8) { const sl = M.SLOTS[c.eating]; puff(sl.x + rnd(-8, 8), sl.y - rnd(8, 26), rnd(-20, 20), rnd(-30, -5), 'bit', rnd(1, 2.2), rnd(0.4, 0.8), 'rgba(250,240,230,1)'); }
        if (s.blue.target !== null && s.blue.clean > 0 && Math.random() < dt * 10) bubbles(s.blue.x, s.blue.y - 4, 1, 8);
      }
    } else rg.endT += dt;
    for (let k = 0; k < M.SLOTS.length; k++) { const want = s.slots[k].kind === 'coral' && M.fishOf(s.slots[k]) ? 1 : 0; rg.fishA[k] = mix(rg.fishA[k] || 0, want, Math.min(1, dt * 1.5)); }
    updateReef();
  }
  function chime() { [660, 880, 1100].forEach((f, i) => setTimeout(() => pop(f, 0.07), i * 90)); }

  function drawReef() {
    const s = rg.s, lv = lvNow(), hi = M.heatInfo(s);
    // 海水
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#59c9ea'); g.addColorStop(0.45, '#1a7fb8'); g.addColorStop(1, '#0a2a55');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 天空和太陽
    ctx.fillStyle = '#cdeeff'; ctx.fillRect(-2000, -2000, 4000, 2000 + M.SURFACE);
    ctx.fillStyle = '#fff2b0'; ctx.beginPath(); ctx.arc(150, -226, 18, 0, 7); ctx.fill();
    // 海面
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(-2000, M.SURFACE + 4);
    for (let x = -340; x <= 340; x += 10) ctx.lineTo(x, M.SURFACE + Math.sin(x * 0.05 + time * 2) * 2.5);
    ctx.lineTo(2000, M.SURFACE + 4); ctx.lineTo(2000, M.SURFACE - 2); ctx.lineTo(-2000, M.SURFACE - 2); ctx.fill();
    // 陽光的光束（越深越淡）
    for (let i = 0; i < 7; i++) {
      const x0 = -280 + i * 88 + Math.sin(time * 0.4 + i) * 12;
      const gr = ctx.createLinearGradient(0, M.SURFACE, 0, 180);
      gr.addColorStop(0, 'rgba(255,255,230,.22)'); gr.addColorStop(1, 'rgba(255,255,230,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x0, M.SURFACE); ctx.lineTo(x0 + 26, M.SURFACE); ctx.lineTo(x0 + 96, 180); ctx.lineTo(x0 + 44, 180); ctx.fill();
    }
    // 右邊越深越暗
    const dk = ctx.createLinearGradient(90, 0, 300, 0);
    dk.addColorStop(0, 'rgba(3,12,40,0)'); dk.addColorStop(1, 'rgba(3,12,40,.62)');
    ctx.fillStyle = dk; ctx.fillRect(90, M.SURFACE, 2000, 2400);
    // 左邊河口的泥水
    const mg = ctx.createRadialGradient(-330, -60, 10, -330, -60, 250);
    mg.addColorStop(0, 'rgba(150,112,60,.78)'); mg.addColorStop(0.55, 'rgba(150,112,60,.42)'); mg.addColorStop(1, 'rgba(150,112,60,0)');
    ctx.fillStyle = mg; ctx.fillRect(-2000, M.SURFACE, 2000 + 0, 2400);
    ctx.fillStyle = 'rgba(120,90,50,.5)'; for (const p of SILT) { ctx.beginPath(); ctx.arc(p.x + Math.sin(time * 0.5 + p.w) * 6, p.y + Math.cos(time * 0.4 + p.w) * 4, p.r, 0, 7); ctx.fill(); }
    // 熱浪：水變暖色
    if (hi && (hi.on || hi.soon)) { const a = hi.on ? 0.22 + 0.06 * Math.sin(time * 3) : 0.08 * (1 - hi.left / M.FORECAST); ctx.fillStyle = `rgba(255,110,40,${a})`; ctx.fillRect(-2000, M.SURFACE, 4000, 2400); }
    // 海底
    ctx.fillStyle = '#d8c08b'; ctx.beginPath(); ctx.moveTo(-2000, 2000); ctx.lineTo(-2000, M.FLOOR[0][1]);
    for (const [x, y] of M.FLOOR) ctx.lineTo(x, y);
    ctx.lineTo(2000, M.FLOOR[M.FLOOR.length - 1][1]); ctx.lineTo(2000, 2000); ctx.fill();
    const fl = ctx.createLinearGradient(0, 0, 0, 260); fl.addColorStop(0, 'rgba(120,90,50,0)'); fl.addColorStop(1, 'rgba(40,30,20,.55)');
    ctx.fillStyle = fl; ctx.fill();
    for (const r of ROCKS) { const y = M.floorY(r.x) + r.dy; ctx.fillStyle = r.c > 0.5 ? '#b49a6c' : '#9c8460'; ctx.beginPath(); ctx.ellipse(r.x, y, r.r, r.r * 0.6, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = dk; ctx.fillRect(90, -10, 2000, 2400);
    // 位置、珊瑚、魚
    const playing = rg.stage === 'play' || rg.stage === 'ready';
    for (let k = 0; k < M.SLOTS.length; k++) {
      const sl = M.SLOTS[k], c = s.slots[k], gk = M.growthAt(s, k);
      ctx.fillStyle = '#8f7f68'; ctx.beginPath(); ctx.ellipse(sl.x, sl.y + 2, 22, 6, 0, 0, 7); ctx.fill();
      if (c.kind === 'empty' && playing) {
        const n = sunCount(gk), col = n >= 2 ? '#8ff0b0' : n === 1 ? '#ffd36b' : '#ff8a7a', pulse = rg.stage === 'play' && !rg.demo ? 0.5 + 0.5 * Math.sin(time * 4 + k) : 0.6;
        ctx.setLineDash([5, 4]); ctx.strokeStyle = col; ctx.globalAlpha = 0.55 + 0.45 * pulse; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sl.x, sl.y - 14, 14, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = col; ctx.fillRect(sl.x - 5, sl.y - 15, 10, 2.4); ctx.fillRect(sl.x - 1.2, sl.y - 19, 2.4, 10); ctx.globalAlpha = 1;
        for (let i = 0; i < 3; i++) sunIcon(sl.x - 12 + i * 12, sl.y - 40, 3.2, i < n);
      } else if (c.kind === 'rubble') drawRubble(k);
      else if (c.kind === 'coral') drawCoral(k, c, gk < 0 ? clamp(-gk * 1.6, 0, 0.6) : 0);
      if (rg.kbd && rg.stage === 'play' && rg.cursor === k) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sl.x, sl.y - 18, 26, 0, 7); ctx.stroke(); }
    }
    for (let k = 0; k < M.SLOTS.length; k++) {
      const a = rg.fishA[k] || 0; if (a < 0.02) continue;
      const c = s.slots[k], sl = M.SLOTS[k], type = c.kind === 'coral' ? c.type : 'stag', z = c.kind === 'coral' ? c.size : 0.5;
      const kind = M.TYPES[type].fish;
      if (kind === 'damsel') for (let i = 0; i < 3; i++) { const ph = time * (1.2 + i * 0.3) + i * 2 + k; drawFish('damsel', sl.x + Math.cos(ph) * 18, sl.y - 32 - 32 * z + Math.sin(ph * 1.3) * 8, 1, a, Math.sin(ph) > 0 ? -1 : 1); }
      else if (kind === 'grouper') { const ph = time * 0.5 + k; drawFish('grouper', sl.x + Math.sin(ph) * 12, sl.y - 7, 1.1, a, Math.cos(ph) > 0 ? 1 : -1); }
      else drawFish('scorp', sl.x + 25, sl.y - 3, 0.9, a, -1);
    }
    // 藍指海星（清道夫）
    drawBlueStar(s.blue.x, s.blue.y, 13, { squash: 0.42, walk: s.blue.target !== null ? time : 0, ang: time * 0.05 });
    // 棘冠海星
    for (const c of s.cots) {
      const queued = s.queue.includes(c.id) || s.shrimp.some((p) => p.target === c.id);
      drawCots(c.x, c.y - 6, 15, c.flip, c.eating !== null);
      if (rg.stage === 'play' && !c.flip) {
        if (queued) { ctx.setLineDash([4, 4]); ctx.strokeStyle = '#ffe6f4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.x, c.y - 8, 24, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
        else if (!rg.demo) { const p = 0.5 + 0.5 * Math.sin(time * 7); ctx.strokeStyle = `rgba(255,90,80,${0.4 + 0.5 * p})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(c.x, c.y - 8, 22 + p * 4, 0, 7); ctx.stroke(); }
        if (time - (c.shownAt ?? (c.shownAt = time)) < 1.2) label('!', c.x, c.y - 40, { size: 22, color: '#ff8a7a' });
      }
    }
    // 蝦夫妻
    for (const p of s.shrimp) { const tgt = p.target !== null ? s.cots.find((o) => o.id === p.target) : null; drawPair(p.x, p.y - 4, 0.9, tgt ? Math.sign(tgt.x - p.x) || 1 : 1, p.flip > 0); }
    drawParts();
    // 標籤
    label(T('河口的泥水', 'Muddy river water'), -236, -34, { size: narrow ? 11 : 12, color: '#f3dcb5' });
    label(T('深坡（暗）', 'Deep slope (dark)'), 232, 120, { size: narrow ? 11 : 12, color: '#b9cbe6' });
    if (rg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「開始」', 'Press “Start”'), 0, -100, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (rg.demo && rg.stage === 'play') label(T('隊長示範中', 'Captain’s demo'), 0, -150, { size: 15, color: '#ffe08a' });
    reefHud();
  }
  function reefHud() {
    screen();
    const s = rg.s, lv = lvNow(), hi = M.heatInfo(s), size = M.reefSize(s);
    const w = Math.min(cw - 70, narrow ? 236 : 300), x0 = 8, y0 = 8, h = lv.heat ? 78 : 62, fs = narrow ? 11.5 : 13;
    ctx.fillStyle = 'rgba(5,16,34,.74)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = `800 ${fs + 1}px ${FONT}`; ctx.fillStyle = '#fff';
    ctx.fillText(`${T(`第 ${rg.lv + 1} 關`, `Level ${rg.lv + 1}`)}：${L(LEVEL_TEXT[lv.id].name)}`, x0 + 10, y0 + 13);
    // 時間（一年）
    const bx = x0 + (narrow ? 42 : 50), bw = w - (bx - x0) - 10, p = clamp(s.t / lv.T, 0, 1);
    ctx.font = `700 ${fs}px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('一年', 'Year'), x0 + 10, y0 + 32);
    ctx.fillStyle = '#0b1a30'; ctx.fillRect(bx, y0 + 28, bw, 8);
    if (lv.heat) { ctx.fillStyle = 'rgba(255,120,50,.75)'; ctx.fillRect(bx + bw * lv.heat.start / lv.T, y0 + 28, bw * (lv.heat.end - lv.heat.start) / lv.T, 8); }
    ctx.fillStyle = '#94dfe1'; ctx.fillRect(bx, y0 + 30, bw * p, 4);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx + bw * p, y0 + 32, 4.5, 0, 7); ctx.fill();
    // 礁的大小
    const max = lv.target * 1.6, ok = size >= lv.target;
    ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('礁', 'Reef'), x0 + 10, y0 + 50);
    const rw = bw - (narrow ? 64 : 72);
    ctx.fillStyle = '#0b1a30'; ctx.fillRect(bx, y0 + 45, rw, 10);
    ctx.fillStyle = ok ? '#ffd34d' : '#5fc0a8'; ctx.fillRect(bx, y0 + 45, rw * clamp(size / max, 0, 1), 10);
    const tx = bx + rw * lv.target / max; ctx.fillStyle = '#6dff9c'; ctx.fillRect(tx - 1.5, y0 + 41, 3, 18);
    ctx.font = `800 ${fs - 1}px ${FONT}`; ctx.textAlign = 'right'; ctx.fillStyle = ok ? '#ffe58a' : '#e6f2ff';
    ctx.fillText(`${fmt1(size)} / ${fmt1(lv.target)}`, x0 + w - 12, y0 + 50 - 0.5);
    if (lv.heat) {
      ctx.textAlign = 'left'; ctx.font = `800 ${fs}px ${FONT}`;
      const txt = hi.on ? T('熱浪中！珊瑚在白化', 'Heatwave! Coral is bleaching') : hi.soon ? T(`熱浪 ${Math.ceil(hi.left)} 秒後來！`, `Heatwave in ${Math.ceil(hi.left)} s!`) : s.t >= lv.heat.end ? T('熱浪過去了', 'The heat has passed') : T('熱浪會在橘色那一段來', 'Heat comes in the orange part');
      ctx.fillStyle = hi.on ? (Math.sin(time * 6) > 0 ? '#ffb27a' : '#ff7a50') : hi.soon ? '#ffd9a8' : '#c6d3e0';
      ctx.fillText(txt, x0 + 10, y0 + 68);
    }
    world();
  }

  // ---------- 玩法二：海星的超能力 ----------
  const HOME = { x: -60, y: 20 };
  const sf = { m: 0, star: { x: HOME.x, y: HOME.y, ang: 0, arms: [1, 1, 1, 1, 1], walk: 0, curl: 0, belly: 0 }, patches: [], goal: null, at: null, evert: 0, hold: { btn: false, cv: false, key: false }, meals: 0, pink: false, pinkSeen: false, bites: 0, fish: { phase: 'none', t: 0, x: 0, y: 0, side: 1 }, fishClock: 7,
    started: false, round: 0, g: { phase: 'idle', t: 0, arm: -1, side: 1, sx: 0, sy: 0, wrong: 0, drop: null }, escapes: 0, flips: 0,
    c: { run: false, month: 0, food: 1, fish: [], fail: false, uid: 1, spawn: 1.2 }, nips: 0, note: '', noteT: 0, auto: false };
  function resetStar(m = 0) {
    Object.assign(sf, { m, goal: null, at: null, evert: 0, note: '', noteT: 0, started: false });
    sf.star = { x: m === 0 ? HOME.x : 0, y: m === 0 ? HOME.y : 30, ang: 0, arms: [1, 1, 1, 1, 1], walk: 0, curl: 0, belly: 0 };
    sf.patches = M.PATCHES.map((p) => ({ ...p, left: 1, done: false }));
    sf.hold = { btn: false, cv: false, key: false };
    if (m === 0) Object.assign(sf, { meals: 0, pink: false, pinkSeen: false, bites: 0, fishClock: 7, fish: { phase: 'none', t: 0, x: 0, y: 0, side: 1 } });
    if (m <= 1) Object.assign(sf, { round: 0, escapes: 0, g: { phase: 'idle', t: 0, arm: -1, side: 1, sx: 0, sy: 0, wrong: 0, drop: null } });
    sf.c = { run: false, month: 0, food: M.storeAfter(m === 0 ? 0 : M.MEALS), fish: [], fail: false, uid: 1, spawn: 1.2 };
    parts.length = 0;
  }
  function starNote(key, t = 3.4) { sf.note = key; sf.noteT = t; updateStar(true); }
  const holding = () => sf.hold.btn || sf.hold.cv || sf.hold.key;
  function walkTo(id) {
    if (sf.m !== 0) return;
    const p = sf.patches.find((o) => o.id === id); if (!p || p.done) return;
    ac(); if (sf.evert > 0.05) { starNote('stomach'); buzz(); return; }
    sf.goal = p.id; sf.at = null; sf.started = true; pop(520, 0.06); setSticky(true);
    if (p.kind === 'coralline') starNote('pinkwarn', 5);
  }
  function stepEat(dt) {
    const st = sf.star;
    st.curl = Math.max(0, st.curl - dt);
    const goal = sf.patches.find((o) => o.id === sf.goal);
    if (goal && sf.at !== goal.id && sf.evert <= 0.02) {
      const tx = goal.x, ty = goal.y - 22, dx = tx - st.x, dy = ty - st.y, d = Math.hypot(dx, dy);
      if (d < 2) { sf.at = goal.id; updateStar(true); }
      else { const v = Math.min(d, M.STAR_SPEED * dt); st.x += dx / d * v; st.y += dy / d * v; st.walk += dt; st.ang += Math.sign(dx) * dt * 0.08; if (Math.random() < dt * 4) puff(st.x + rnd(-30, 30), st.y + 26, rnd(-8, 8), rnd(-6, 0), 'sand', rnd(1, 2), rnd(0.4, 0.8)); }
    }
    const at = sf.patches.find((o) => o.id === sf.at && !o.done);
    if (holding() && at && st.curl <= 0) sf.evert = Math.min(1, sf.evert + dt / M.EVERT_TIME);
    else sf.evert = Math.max(0, sf.evert - dt * 2.2);
    if (at && sf.evert >= 1) {
      at.left -= M.DIGEST * dt;
      if (Math.random() < dt * 12) bubbles(at.x + rnd(-24, 24), at.y + rnd(-6, 6), 1, 4);
      if (at.left <= 0) {
        at.done = true; at.left = 0; sf.evert = 0; sf.goal = null; sf.at = null;
        if (at.kind === 'detritus') { sf.meals++; chime(); floatText(T(`吃飽 ${sf.meals} / ${M.MEALS}`, `Meal ${sf.meals} / ${M.MEALS}`), at.x, at.y - 60); starNote(sf.meals >= M.MEALS ? 'full' : 'meal'); }
        else { sf.pink = true; tone('sine', 400, 220, 0.4, 0.1); starNote('pink', 6); }
        if (sf.meals >= M.MEALS) completeEat();
        renderPanel();
      }
    }
    // 路過的魚：看到牠來就放開，把胃縮回來
    const f = sf.fish;
    if (f.phase === 'none') { if (sf.started) sf.fishClock -= dt; if (sf.fishClock <= 0) { f.phase = 'warn'; f.t = M.FISH_WARN; f.side = Math.random() < 0.5 ? -1 : 1; f.x = st.x + f.side * 330; f.y = st.y - 50; tone('triangle', 500, 700, 0.15, 0.06); } }
    else if (f.phase === 'warn') {
      f.t -= dt; const k = 1 - f.t / M.FISH_WARN; f.x = mix(st.x + f.side * 330, st.x + f.side * 46, ease(clamp(k, 0, 1))); f.y = mix(st.y - 50, st.y - 6, k);
      if (f.t <= 0) {
        const bitten = sf.evert > 0.3;
        if (bitten) { const p = sf.patches.find((o) => o.id === sf.at); if (p && !p.done) p.left = Math.min(1, p.left + M.BITE); sf.evert = 0; st.curl = 1.2; sf.bites++; boom(0.25); floatText(T('胃被咬一口！', 'Stomach bitten!'), st.x, st.y - 70); starNote('bitten'); }
        else { floatText(T('咬不到！', 'Missed me!'), st.x, st.y - 70); pop(760, 0.08); }
        f.phase = 'leave'; f.t = 1.3; sf.fishClock = M.FISH_EVERY[Math.min(sf.meals, M.FISH_EVERY.length - 1)] + rnd(-0.8, 0.8);
      }
    } else if (f.phase === 'leave') { f.t -= dt; f.x += f.side * 220 * dt; f.y -= 40 * dt; if (f.t <= 0) f.phase = 'none'; }
  }
  function completeEat() {
    starDone.eat = true; if (!sf.pink) starDone.nopink = true; save('kidsci-reefguard-star', starDone);
    confetti(sf.star.x, sf.star.y - 40, 50); ding();
    sf.m = 1; sf.started = false; sf.goal = null; sf.at = null; sf.fish.phase = 'leave'; sf.noteT = 0;
    setSticky(false); renderPanel();
  }
  // 任務 2：斷臂逃走
  function startEscape() { if (sf.m !== 1 || sf.started) return; ac(); sf.started = true; sf.noteT = 0; rg.fresh = null; sf.g = { phase: 'idle', t: 0.8, arm: -1, side: 1, sx: 0, sy: 0, wrong: 0, drop: null }; sf.star = { x: 0, y: 30, ang: 0, arms: [1, 1, 1, 1, 1], walk: 0, curl: 0, belly: 0 }; setSticky(true); pop(600, 0.08); renderPanel(); }
  const armTip = (i, R = 92) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5 + sf.star.ang; return { x: sf.star.x + Math.cos(a) * R * 0.75, y: sf.star.y + Math.sin(a) * R * 0.75 }; };
  function tapArm(i) {
    const g = sf.g; if (sf.m !== 1 || g.phase !== 'grab') return;
    ac();
    if (i !== g.arm) { g.wrong = 0.4; buzz(); floatText(T('不是這隻！', 'Not that one!'), armTip(i).x, armTip(i).y - 40); return; }
    const tip = armTip(i);
    g.phase = 'drop'; g.t = 1.8; g.drop = { i, x: sf.star.x, y: sf.star.y, a: -Math.PI / 2 + i * Math.PI * 2 / 5 + sf.star.ang }; sf.star.arms[i] = 0.05; sf.escapes++;
    snip(); blub(3); sparks(tip.x, tip.y, 10); floatText(T('斷臂逃走！', 'Dropped it!'), 0, -110);
    updateStar(true); renderPanel();
  }
  function stepEscape(dt) {
    const g = sf.g, st = sf.star; if (!sf.started) return;
    g.wrong = Math.max(0, g.wrong - dt);
    if (g.phase === 'idle') { g.t -= dt; if (g.t <= 0) { g.phase = 'come'; g.t = 1.3; g.side = Math.random() < 0.5 ? -1 : 1; g.sx = g.side * 360; g.sy = -40; tone('triangle', 200, 260, 0.2, 0.06); } }
    else if (g.phase === 'come') {
      g.t -= dt;
      if (g.arm < 0) { const cand = [0, 1, 2, 3, 4].sort((a, b) => Math.cos(-Math.PI / 2 + b * 1.2566) * g.side - Math.cos(-Math.PI / 2 + a * 1.2566) * g.side); g.arm = cand[Math.floor(Math.random() * 2)]; }
      const tip = armTip(g.arm, 118); g.sx = mix(g.sx, tip.x + g.side * 4, Math.min(1, dt * 4)); g.sy = mix(g.sy, tip.y, Math.min(1, dt * 4));
      if (g.t <= 0) { g.phase = 'grab'; g.t = M.GRAB_WINDOW[sf.round]; snip(); setTimeout(snip, 100); updateStar(true); renderPanel(); }
    } else if (g.phase === 'grab') {
      g.t -= dt; const tip = armTip(g.arm, 118); g.sx = tip.x; g.sy = tip.y;
      if (sf.auto && g.t < M.GRAB_WINDOW[sf.round] - 0.5) { tapArm(g.arm); return; }
      if (g.t <= 0) { g.phase = 'flipped'; g.t = 2; st.belly = 0; sf.flips++; boom(0.3); floatText(T('被翻過來了！', 'Flipped over!'), 0, -110); updateStar(true); renderPanel(); }
    } else if (g.phase === 'flipped') {
      g.t -= dt; st.belly = Math.min(1, st.belly + dt * 2.5);
      if (g.t <= 0) { st.belly = 0; g.phase = 'idle'; g.t = 0.8; g.arm = -1; sf.started = false; setSticky(false); renderPanel(); }
    } else if (g.phase === 'drop') {
      g.t -= dt; g.sx += g.side * 120 * dt; g.sy -= 30 * dt; if (g.drop) { g.drop.x += g.side * 120 * dt; g.drop.y -= 30 * dt; }
      st.x = mix(st.x, -g.side * 120, Math.min(1, dt * 1.5)); st.walk += dt;
      if (g.t <= 0) { g.phase = 'regrow'; g.t = 1.6; g.drop = null; }
    } else if (g.phase === 'regrow') {
      g.t -= dt; st.arms[g.arm] = Math.min(1, 0.05 + (1 - g.t / 1.6) * 0.95); st.x = mix(st.x, 0, Math.min(1, dt * 2));
      if (g.t <= 0) {
        st.arms[g.arm] = 1; sf.round++; g.arm = -1; chime();
        if (sf.round >= M.GRAB_WINDOW.length) { starDone.escape = true; save('kidsci-reefguard-star', starDone); confetti(0, -40, 50); ding(); sf.m = 2; sf.started = false; sf.c = { run: false, month: 0, food: M.storeAfter(sf.meals), fish: [], fail: false, uid: 1, spawn: 1.2 }; setSticky(false); renderPanel(); }
        else { g.phase = 'idle'; g.t = 0.9; renderPanel(); }
      }
    }
  }
  // 任務 3：一隻手臂變一隻新海星（彗星形態）
  function startComet() { if (sf.m !== 2 || sf.c.run) return; ac(); sf.noteT = 0; rg.fresh = null; sf.c = { run: true, month: 0, food: M.storeAfter(sf.meals), fish: [], fail: false, uid: 1, spawn: 1.4 }; sf.nips = 0; sf.started = true; setSticky(true); pop(600, 0.08); renderPanel(); }
  const COMET = { x: 20, y: 40 };
  function shoo(id) {
    const c = sf.c, f = c.fish.find((o) => o.id === id && o.state === 'come'); if (!f) return false;
    ac(); f.state = 'flee'; f.vx = Math.sign(f.x - COMET.x) * 260 || 260; pop(880, 0.08); floatText(T('嚇跑了！', 'Shoo!'), f.x, f.y - 40); return true;
  }
  function shooNearest() { const f = [...sf.c.fish].filter((o) => o.state === 'come').sort((a, b) => Math.hypot(a.x - COMET.x, a.y - COMET.y) - Math.hypot(b.x - COMET.x, b.y - COMET.y))[0]; if (f) shoo(f.id); }
  function stepComet(dt) {
    const c = sf.c; if (!c.run) return;
    const before = M.cometStage(c.month);
    c.month = Math.min(M.COMET_MONTHS, c.month + dt / M.MONTH_SEC);
    c.food = Math.max(0, c.food - M.FOOD_DRAIN * dt);
    const stg = M.cometStage(c.month);
    if (stg !== before) { chime(); sparks(COMET.x - 60, COMET.y, 12); starNote(`stage${stg}`, 4); }
    c.spawn -= dt;
    if (c.spawn <= 0 && c.month < M.COMET_MONTHS - 0.6) { c.spawn = rnd(1.9, 2.9); const side = Math.random() < 0.5 ? -1 : 1; c.fish.push({ id: c.uid++, x: side * 340, y: rnd(-120, 140), side, state: 'come', vx: 0 }); }
    for (const f of c.fish) {
      if (f.state === 'come') {
        const dx = COMET.x - 40 - f.x, dy = COMET.y - f.y, d = Math.hypot(dx, dy), v = 78 * dt;
        f.x += dx / d * v; f.y += dy / d * v;
        if (sf.auto && d < 160) shoo(f.id);
        if (d < 26) { f.state = 'flee'; f.vx = -Math.sign(dx) * 200; c.food = Math.max(0, c.food - M.FISH_NIP); sf.nips++; boom(0.2); floatText(T('被咬一口！', 'Nibbled!'), COMET.x - 40, COMET.y - 60); }
      } else { f.x += f.vx * dt; f.y -= 30 * dt; }
    }
    c.fish = c.fish.filter((f) => Math.abs(f.x) < 420);
    if (c.food <= 0) { c.run = false; c.fail = true; sf.started = false; tone('sine', 380, 160, 0.6, 0.12); starNote('starve', 99); setSticky(false); renderPanel(); return; }
    if (c.month >= M.COMET_MONTHS) {
      c.run = false; sf.m = 3; sf.started = false; starDone.comet = true; save('kidsci-reefguard-star', starDone);
      unlock('comet'); confetti(COMET.x, COMET.y - 40, 90); ding(); setTimeout(ding, 250); blub(5);
      floatText(T('一隻變兩隻！', 'One became two!'), 0, -110); sf.noteT = 0; setSticky(false); renderPanel();
    }
  }
  function stepStar(dt) {
    stepParts(dt);
    sf.noteT = Math.max(0, sf.noteT - dt);
    if (sf.m === 0) stepEat(dt); else if (sf.m === 1) stepEscape(dt); else if (sf.m === 2) stepComet(dt);
    if (sf.auto && sf.m === 0 && !sf.goal && !sf.at) { const p = sf.patches.find((o) => !o.done && o.kind === 'detritus'); if (p) walkTo(p.id); }
    if (sf.auto && sf.m === 0) { const danger = sf.fish.phase === 'warn' && sf.fish.t < 0.9; sf.hold.key = !danger; }
    if (sf.auto && sf.m === 1 && !sf.started) startEscape();
    if (sf.auto && sf.m === 2 && !sf.c.run) startComet();
    updateStar();
  }
  function drawRock(x, y, w, h, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, Math.PI, 0); ctx.fill(); }
  function drawStarScene() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#2a9ccf'); g.addColorStop(0.6, '#13608f'); g.addColorStop(1, '#0b3a5e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    for (let i = 0; i < 5; i++) { const x0 = -260 + i * 130 + Math.sin(time * 0.4 + i) * 10; ctx.fillStyle = 'rgba(255,255,230,.07)'; ctx.beginPath(); ctx.moveTo(x0, -400); ctx.lineTo(x0 + 30, -400); ctx.lineTo(x0 + 110, 220); ctx.lineTo(x0 + 50, 220); ctx.fill(); }
    // 礁岩地面
    ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.moveTo(-2000, 2000); ctx.lineTo(-2000, 70); for (let x = -340; x <= 340; x += 20) ctx.lineTo(x, 66 + Math.sin(x * 0.03) * 6); ctx.lineTo(2000, 70); ctx.lineTo(2000, 2000); ctx.fill();
    drawRock(-280, 76, 60, 70, '#8e7d64'); drawRock(285, 78, 54, 90, '#857459'); drawRock(-120, 72, 30, 18, '#9d8c70');
    // 背景的珊瑚
    for (const [x, t, z] of [[-250, 'stag', 0.8], [250, 'table', 0.9], [-170, 'brain', 0.6], [180, 'brain', 0.5]]) { ctx.save(); ctx.translate(x - (M.SLOTS[3].x), 66 - M.SLOTS[3].y); ctx.globalAlpha = 0.75; drawCoral(3, { type: t, size: z, b: 0 }, 0); ctx.restore(); }
    ctx.globalAlpha = 1;
    if (sf.m === 0) drawEat(); else if (sf.m === 1) drawEscape(); else drawComet();
    drawParts();
    starHud();
  }
  function drawPatch(p) {
    const k = Math.max(0, p.left), r = 30 * (0.25 + 0.75 * k);
    if (p.done) { ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 26, 7, 0, 0, 7); ctx.fill(); return; }
    if (p.kind === 'detritus') {
      ctx.fillStyle = '#7a6a3c'; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.32, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#a89257'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(p.x + Math.cos(i * 2.1) * r * 0.7, p.y + Math.sin(i * 1.7) * r * 0.2, 2.2, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#5e7a3a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(p.x - r * 0.5 + i * r * 0.25, p.y - 3, 1.8, 0, 7); ctx.fill(); }
    } else {
      ctx.fillStyle = '#e88aa8'; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.34, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f7b9cc'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(p.x + Math.cos(i * 2.4) * r * 0.65, p.y + Math.sin(i * 1.9) * r * 0.2, 3, 0, 7); ctx.fill(); }
    }
    if (sf.m === 0 && !sf.goal && !sf.at && !p.done) { const q = 0.5 + 0.5 * Math.sin(time * 4 + p.x); ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.5 * q})`; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.x, p.y, 40, 15, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    label(p.kind === 'detritus' ? T('碎屑', 'Detritus') : T('石灰藻', 'Coralline algae'), p.x, p.y + 26, { size: narrow ? 11 : 12, color: p.kind === 'detritus' ? '#f3e6c0' : '#ffd0de' });
  }
  function drawStomach(x, y, e) {
    if (e <= 0.02) return;
    const r = 8 + e * 34, wob = reduce ? 0 : 2;
    ctx.fillStyle = `rgba(255,214,226,${0.45 + 0.3 * e})`; ctx.strokeStyle = `rgba(255,170,200,${0.7 * e})`; ctx.lineWidth = 2;
    ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, rr = r * (1 + Math.sin(a * 5 + time * 4) * 0.06 * wob); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.35; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function drawEat() {
    for (const p of sf.patches) drawPatch(p);
    const st = sf.star, at = sf.patches.find((o) => o.id === sf.at);
    if (at) drawStomach(at.x, at.y, sf.evert);
    drawBlueStar(st.x, st.y, 66, { ang: st.ang, walk: st.walk, curl: st.curl > 0 ? Math.min(1, st.curl) : 0, squash: 0.62 });
    if (at && sf.evert > 0.05) { ctx.strokeStyle = 'rgba(255,190,210,.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(st.x, st.y + 4); ctx.lineTo(at.x, at.y - 2); ctx.stroke(); }
    const f = sf.fish;
    if (f.phase !== 'none') {
      drawTrigger(f.x, f.y, 1.3, f.phase === 'leave' ? f.side : -f.side);
      if (f.phase === 'warn') { const b = Math.sin(time * 14) > 0; label('!', f.x, f.y - 34, { size: 30, color: b ? '#ff5a4a' : '#ffd34d' }); }
    }
    if (at && !at.done && sf.evert < 0.05 && sf.star.curl <= 0 && sf.m === 0) { const q = 0.5 + 0.5 * Math.sin(time * 5); label(T('按住：把胃吐出來', 'Hold: push out stomach'), st.x, st.y - 64, { size: narrow ? 14 : 16, color: `rgba(255,236,200,${0.6 + 0.4 * q})` }); }
    if (st.curl > 0) label(T('好痛，縮起來了', 'Ouch, curled up'), st.x, st.y - 64, { size: 14, color: '#ffb2a8' });
  }
  /** 炮彈魚：會咬東西的黃黑色小魚 */
  function drawTrigger(x, y, k, dir) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * k, k);
    ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(4, -14, -10, -8); ctx.lineTo(-14, 0); ctx.lineTo(-10, 8); ctx.quadraticCurveTo(4, 14, 14, 0); ctx.fill();
    ctx.fillStyle = '#23303f'; ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(4, -12); ctx.lineTo(6, 10); ctx.lineTo(-4, 9); ctx.fill();
    ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-22, -7 + Math.sin(time * 12) * 2); ctx.lineTo(-22, 7 - Math.sin(time * 12) * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(8, -3, 2.6, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(8.6, -3, 1.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8683a'; ctx.fillRect(12, -1, 3, 3);
    ctx.restore();
  }
  function drawEscape() {
    const st = sf.star, g = sf.g;
    // 躲藏的石縫
    ctx.fillStyle = '#5c4f3e'; ctx.beginPath(); ctx.ellipse(-g.side * 150, 66, 46, 22, 0, Math.PI, 0); ctx.fill();
    if (g.drop) drawBlueStar(g.drop.x, g.drop.y, 92, { arms: [1, 0, 0, 0, 0], ang: g.drop.a + Math.PI / 2, squash: 0.8, disk: 0 });
    const flip = g.phase === 'flipped' ? st.belly : 0;
    drawBlueStar(st.x, st.y, 92, { arms: st.arms, ang: st.ang, walk: st.walk, squash: Math.max(0.05, 0.8 * Math.abs(1 - 2 * flip)), red: g.phase === 'grab' ? g.arm : -1, belly: flip > 0.5 });
    if (g.phase === 'grab') {
      const tip = armTip(g.arm, 118), k = g.t / M.GRAB_WINDOW[sf.round];
      ctx.strokeStyle = k > 0.35 ? '#ffd34d' : '#ff5a4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(tip.x, tip.y, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
      label(T('點這隻！', 'Tap this arm!'), tip.x, tip.y + 52, { size: narrow ? 15 : 17, color: '#ffe0a0' });
    }
    if (['come', 'grab', 'drop', 'flipped'].includes(g.phase)) drawPair(g.sx + g.side * 26, g.sy - 6, 1.9, -g.side, g.phase === 'grab' || g.phase === 'flipped');
    if (g.phase === 'regrow') label(T('幾個月後……手臂長回來了', 'Months later… the arm grows back'), 0, -120, { size: narrow ? 14 : 16, color: '#cfe9ff' });
    if (!sf.started && sf.m === 1) label(T('按「準備好了」開始', 'Press “Ready”'), 0, -120, { size: narrow ? 15 : 17, color: '#ffe6b0' });
  }
  function drawComet() {
    const c = sf.c, stg = M.cometStage(c.month), m = c.month;
    // 慢慢長出來的四隻小手臂（第 3 個月冒芽，第 10 個月長到大約一半長）
    const bud = m < 3 ? 0 : 0.14 + 0.3 * clamp((m - 3) / 7, 0, 1);
    if (sf.m === 3) drawBlueStar(-190, 6, 80, { squash: 0.62, ang: 0.3 });
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(COMET.x, COMET.y + 34, 130, 14, 0, 0, 7); ctx.fill();
    drawBlueStar(COMET.x - 40, COMET.y, 150, { arms: [0.95, bud, bud, bud, bud], ang: Math.PI / 2 + 0.25, squash: 0.62, disk: stg >= 4 ? 1 : stg >= 3 ? 0.6 : 0 });
    if (stg >= 1 && stg < 2) { ctx.fillStyle = 'rgba(235,245,255,.85)'; ctx.beginPath(); ctx.arc(COMET.x - 40, COMET.y, 11, 0, 7); ctx.fill(); }
    if (stg < 4) { ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(COMET.x + 60 + i * 26, COMET.y - 4 + Math.sin(time * 2 + i) * 2, 6 - i * 1.5, 0, 7); ctx.fill(); } }
    for (const f of c.fish) drawTrigger(f.x, f.y, 1.1, f.state === 'come' ? Math.sign(COMET.x - f.x) || 1 : Math.sign(f.vx) || 1);
    for (const f of c.fish) if (f.state === 'come' && Math.hypot(f.x - COMET.x, f.y - COMET.y) < 200) label('!', f.x, f.y - 26, { size: 22, color: '#ff7a62' });
    const names = [T('剛斷掉的手臂', 'Freshly broken arm'), T('傷口封起來了', 'The wound has sealed'), T('冒出四個小芽', 'Four tiny buds'), T('彗星形態', 'Comet form'), T('新的小海星！', 'A new little sea star!')];
    label(names[stg], COMET.x - 40, COMET.y + 64, { size: narrow ? 14 : 16, color: '#e6f2ff' });
    if (!c.run && sf.m === 2) label(c.fail ? T('養分用完了……再試一次', 'Out of food… try again') : T('按「開始長大」', 'Press “Start growing”'), 0, -120, { size: narrow ? 15 : 17, color: '#ffe6b0' });
  }
  function starHud() {
    screen();
    const w = Math.min(cw - 70, narrow ? 230 : 290), x0 = 8, y0 = 8, fs = narrow ? 11.5 : 13;
    ctx.fillStyle = 'rgba(5,16,34,.74)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, sf.m === 2 ? 64 : 46, 12); ctx.fill();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = `800 ${fs + 1}px ${FONT}`; ctx.fillStyle = '#fff';
    const titles = [T('任務 1：把胃吐出來吃飯', 'Mission 1: eat with your stomach out'), T('任務 2：斷臂逃走', 'Mission 2: drop an arm and escape'), T('任務 3：一隻手臂變海星', 'Mission 3: an arm becomes a star'), T('全部完成！', 'All done!')];
    ctx.fillText(titles[Math.min(3, sf.m)], x0 + 10, y0 + 14);
    ctx.font = `700 ${fs}px ${FONT}`; ctx.fillStyle = '#c6d3e0';
    if (sf.m === 0) ctx.fillText(T(`吃飽：${sf.meals} / ${M.MEALS}　被咬：${sf.bites}`, `Meals: ${sf.meals} / ${M.MEALS}   Bitten: ${sf.bites}`), x0 + 10, y0 + 33);
    else if (sf.m === 1) ctx.fillText(T(`逃走：${sf.escapes} / ${M.GRAB_WINDOW.length}　被翻：${sf.flips}`, `Escapes: ${sf.escapes} / ${M.GRAB_WINDOW.length}   Flipped: ${sf.flips}`), x0 + 10, y0 + 33);
    else if (sf.m === 2) {
      ctx.fillText(T(`第 ${Math.floor(sf.c.month)} / ${M.COMET_MONTHS} 個月`, `Month ${Math.floor(sf.c.month)} / ${M.COMET_MONTHS}`), x0 + 10, y0 + 33);
      ctx.fillText(T('養分', 'Food'), x0 + 10, y0 + 51);
      const bx = x0 + (narrow ? 44 : 50), bw = w - (bx - x0) - 12;
      ctx.fillStyle = '#0b1a30'; ctx.fillRect(bx, y0 + 46, bw, 10);
      ctx.fillStyle = sf.c.food > 0.3 ? '#5be28a' : '#ff6b5a'; ctx.fillRect(bx, y0 + 46, bw * sf.c.food, 10);
    } else ctx.fillText(T('你是海星超能力博士！', 'You are a sea star super-power expert!'), x0 + 10, y0 + 33);
    world();
  }

  // ---------- 版面 ----------
  const STAR_NOTE = {
    intro: ['我是<b>藍指海星</b>，珊瑚礁的掃地機器人！我沒有大腦，靠肚子下面好多<b>管足</b>慢慢走。<b>點一塊咖啡色的碎屑</b>，我就走過去。', 'I am a <b>blue sea star</b>, the reef’s robot vacuum! I have no brain, and I creep along on lots of <b>tube feet</b> under my body. <b>Tap a brown patch of detritus</b> and I will crawl over.'],
    walking: ['慢慢走……管足一步一步往前。', 'Creeping… one tube foot after another.'],
    arrive: ['到了！<b>按住「吐出胃」</b>：我會把胃從嘴巴推出來，蓋在食物上，在<b>身體外面</b>把它溶掉再吸回來！', 'Here! <b>Hold “Stomach out”</b>: I push my stomach out of my mouth, cover the food and dissolve it <b>outside my body</b>, then soak it up!'],
    digest: ['消化中……胃會分泌消化液把碎屑溶掉。<b>看到魚的驚嘆號就放開</b>，把胃縮回來！', 'Digesting… my stomach releases juices that dissolve the detritus. <b>When you see a fish’s “!”, let go</b> and pull the stomach back in!'],
    warn: ['<b>有魚來了！放開，把胃縮回來！</b>', '<b>A fish is coming! Let go and pull your stomach in!</b>'],
    bitten: ['<b>哎呀，胃被咬了一口！</b>吐在外面的胃很嫩，魚來的時候要先縮回去。', '<b>Ouch, the stomach got bitten!</b> A stomach outside the body is soft, so pull it in when a fish comes.'],
    stomach: ['胃還在外面，<b>先放開把胃縮回來</b>才能走路。', 'The stomach is still out. <b>Let go to pull it in</b> before walking.'],
    meal: ['<b>吃到了！</b>養分存進每一隻手臂裡。再找下一塊碎屑。', '<b>Got it!</b> The food is stored in every arm. Find the next patch.'],
    full: ['<b>吃飽了！</b>手臂裡都存滿了養分，等一下會用到。', '<b>I’m full!</b> All my arms are stocked with food. That will matter soon.'],
    pinkwarn: ['這塊粉紅色的是<b>石灰藻</b>。珊瑚寶寶要找到它才肯落腳長大，吃掉它，其實會害到珊瑚。要不要換一塊碎屑？', 'This pink crust is <b>coralline algae</b>. Baby corals need it to settle down and grow, so eating it can hurt the reef. Maybe pick a detritus patch instead?'],
    pink: ['你吃掉了<b>石灰藻</b>。藍指海星真的偶爾會吃它，所以牠在珊瑚礁的角色很複雜：是清道夫，有時也會搶走珊瑚寶寶的家。', 'You ate the <b>coralline algae</b>. Blue sea stars really do nibble it sometimes, so their role on the reef is complicated: a cleaner, but sometimes they take away a baby coral’s landing spot.'],
    escape: ['<b>釉彩蠟膜蝦</b>來了！牠們最愛吃海星。被抓住的手臂會<b>閃紅光</b>，快<b>點那隻手臂</b>把它放掉（這叫<b>自割</b>），身體就能逃走！', '<b>Harlequin shrimp</b> are coming! They love eating sea stars. The arm they grab will <b>flash red</b>. Quickly <b>tap that arm</b> to let it go (this is called <b>autotomy</b>) and the body escapes!'],
    grab: ['<b>就是那隻！快點它！</b>', '<b>That one! Tap it, quick!</b>'],
    dropped: ['<b>逃走了！</b>蝦夫妻只拿到一隻手臂。過幾個月，海星會把手臂長回來。', '<b>Escaped!</b> The shrimp only got one arm. In a few months the sea star will grow it back.'],
    flipped: ['<b>被翻過來了！</b>釉彩蠟膜蝦會把海星翻成肚子朝上，讓牠動不了。下次動作快一點！', '<b>Flipped over!</b> Harlequin shrimp turn a sea star onto its back so it cannot move. Be quicker next time!'],
    comet: ['有一天，大浪打下來一塊碎石，<b>壓斷了另一隻手臂</b>。這隻手臂<b>沒有嘴巴</b>，只能靠裡面存的養分活下去。<b>點靠近的魚把牠嚇跑</b>，陪它長成新海星！', 'One day a big wave knocks a chunk of rubble down and <b>breaks off another arm</b>. That arm has <b>no mouth</b>, so it must live on the food stored inside it. <b>Tap fish that come close to scare them away</b> and help it grow into a new star!'],
    stage1: ['<b>傷口封起來了。</b>手臂靠存的養分撐著。', '<b>The wound has sealed.</b> The arm lives on its stored food.'],
    stage2: ['<b>冒出四個小芽！</b>像不像拖著長尾巴的<b>彗星</b>？', '<b>Four tiny buds!</b> Doesn’t it look like a <b>comet</b> with a long tail?'],
    stage3: ['這就是<b>彗星形態</b>：小手臂一天一天長大。', 'This is the <b>comet form</b>: the little arms grow day by day.'],
    stage4: ['<b>長出嘴巴和中間的盤了！</b>', '<b>It has a mouth and a central disc now!</b>'],
    starve: ['<b>養分用完了……</b>魚咬太多口，手臂撐不下去。再試一次，魚一靠近就點牠！', '<b>Out of food…</b> The fish took too many bites and the arm could not hold on. Try again, and tap each fish as it comes close!'],
    done: ['<b>一隻手臂變成一隻新海星！</b>現在礁上有兩隻藍指海星了。真的長出來要好幾個月，遊戲把時間變快了。', '<b>One arm became a whole new sea star!</b> Now the reef has two blue sea stars. In real life this takes many months; the game speeds it up.'],
  };
  function reefTalk() {
    const lv = lvNow(), s = rg.s;
    if (rg.stage === 'ready') return L(READY[lv.id]);
    if (rg.stage === 'win') return rg.demo ? T('看到了嗎？<b>先種在清澈的淺海</b>，海星一出來<b>馬上派蝦</b>，熱浪來之前<b>種耐熱的珊瑚</b>。<b>換你試試看！</b>', 'See? <b>Plant in the clear shallows first</b>, <b>send the shrimp</b> as soon as a starfish appears, and <b>plant heat-proof coral</b> before the heatwave. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (rg.stage === 'fail') return `${L(FAIL[rg.result.why])} ${L(FIX[rg.result.why])}${rg.fresh === 'bleach2016' ? T(' 真的大堡礁也受過重傷，你拿到一張<b>紀錄卡</b>！', ' The real reef has been badly hurt too. You got a <b>record card</b>!') : ''}`;
    if (rg.noteT > 0 && NOTE[rg.note]) return L(NOTE[rg.note]);
    if (rg.demo) return T('看隊長示範：<b>種在清澈的淺海</b>、<b>海星一出來就派蝦</b>、熱浪前<b>種超級珊瑚</b>。', 'Watch the Captain: <b>plant in the clear shallows</b>, <b>send the shrimp the moment a starfish appears</b>, and plant <b>super coral</b> before the heat.');
    const hi = M.heatInfo(s);
    const eating = s.cots.some((c) => c.eating !== null && !c.flip && !s.queue.includes(c.id) && !s.shrimp.some((p) => p.target === c.id));
    if (eating) return T('<b>棘冠海星在吃珊瑚！</b>快點牠，派蝦夫妻去！', '<b>A crown-of-thorns is eating coral!</b> Tap it and send the shrimp!');
    if (hi?.soon) return T('<b>熱浪快來了！</b>趁現在在空位種<b>超級珊瑚</b>或<b>腦珊瑚</b>。', '<b>The heatwave is almost here!</b> Plant <b>super coral</b> or <b>brain coral</b> in empty spots now.');
    if (hi?.on) return T('<b>好熱！</b>珊瑚把共生藻趕出去、變白了。白化的珊瑚不會長大，熱太久就會餓死。撐住！', '<b>So hot!</b> The coral has pushed out its algae and turned white. Bleached coral stops growing and starves if the heat lasts too long. Hang on!');
    if (s.cots.some((c) => !c.flip && !s.queue.includes(c.id) && !s.shrimp.some((p) => p.target === c.id))) return T('有棘冠海星爬出來了，<b>點牠</b>派蝦夫妻去！', 'A crown-of-thorns has crawled out. <b>Tap it</b> to send the shrimp!');
    if (lv.heat && s.t >= lv.heat.end && s.slots.some((c) => c.kind === 'empty' || c.kind === 'rubble')) return T('熱浪過去了，活下來的珊瑚會把共生藻找回來。趕快在<b>清好的空位</b>補種！', 'The heat has passed and surviving coral will take its algae back. Replant in the <b>cleaned spots</b>, quick!');
    if (s.frags >= 1 && s.slots.some((c, k) => c.kind === 'empty' && M.growthAt(s, k) >= 0.3)) return T(`還有<b>珊瑚寶寶</b>，把亮亮的空位種滿！礁要長過綠線（${fmt1(lv.target)}）。`, `You still have <b>baby corals</b>. Fill the bright spots! The reef must pass the green line (${fmt1(lv.target)}).`);
    return T('珊瑚長大中……共生藻正在曬太陽做養分。看好有沒有棘冠海星！', 'The coral is growing… the algae are busy making food from sunlight. Keep an eye out for starfish!');
  }
  function starTalk() {
    if (sf.noteT > 0 && STAR_NOTE[sf.note]) return L(STAR_NOTE[sf.note]);
    if (sf.m === 0) {
      if (sf.fish.phase === 'warn' && sf.evert > 0.05) return L(STAR_NOTE.warn);
      if (sf.evert >= 1) return L(STAR_NOTE.digest);
      if (sf.at) return L(STAR_NOTE.arrive);
      if (sf.goal) return L(STAR_NOTE.walking);
      return L(STAR_NOTE.intro);
    }
    if (sf.m === 1) { if (sf.g.phase === 'grab') return L(STAR_NOTE.grab); if (sf.g.phase === 'flipped') return L(STAR_NOTE.flipped); if (sf.g.phase === 'drop' || sf.g.phase === 'regrow') return L(STAR_NOTE.dropped); return L(STAR_NOTE.escape); }
    if (sf.m === 2) return sf.c.fail ? L(STAR_NOTE.starve) : L(STAR_NOTE.comet);
    return L(STAR_NOTE.done);
  }
  function dexHtml(fresh) {
    const show = rg.showRec;
    return `<div class="dex"><h3>${T('珊瑚礁紀錄卡', 'Reef record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${fresh === r.id ? ' fresh' : ''}${show === r.id ? ' on' : ''}" aria-pressed="${show === r.id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${show ? `<p class="fact">${REC[show].ico} ${records.includes(show) ? L(REC[show].text) : T(`還沒拿到。${L(REC[show].how)}就會得到這張卡。`, `Not yet. ${L(REC[show].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function starsHtml(n) { return `<span class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`; }
  function setSticky(on) { $('.lab')?.classList.toggle('free', !on); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id || (document.activeElement?.dataset?.type ? `type-${document.activeElement.dataset.type}` : '');
    if (tab === 'reef') {
      const lv = lvNow(), top = unlockedLevel(), st = rg.stage, r = rg.result;
      panel.innerHTML = `
        ${st === 'play' ? `<div class="picker" role="group" aria-label="${T('選一種珊瑚', 'Pick a coral')}" style="--n:${lv.types.length + 1}">
            ${lv.types.map((t) => `<button type="button" id="type-${t}" data-type="${t}" aria-pressed="${rg.sel === t}" ${rg.demo ? 'disabled' : ''}>${TYPE_SVG[t]}<b>${L(TYPE_TEXT[t].short)}</b><small>${L(TYPE_TEXT[t].trait)}</small></button>`).join('')}
            <button type="button" id="shrimp" class="shrimpbtn" ${rg.demo ? 'disabled' : ''}><span class="big">🦐</span><b>${T('派蝦', 'Shrimp')}</b><small id="shrimpn"></small></button>
          </div>
          <div class="fragrow"><span>${T('珊瑚寶寶', 'Baby corals')}</span><b id="frags"></b><i class="fragbar"><em id="fragbar"></em></i></div>` : ''}
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🌊 ${T('開始！', 'Start!')}</button>${rg.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'play' ? `<p class="keys">${T('鍵盤：1–4 選珊瑚、← → 選位置、Enter 種下去、S 派蝦', 'Keyboard: 1–4 pick coral, ← → pick a spot, Enter to plant, S to send shrimp')}</p>` : ''}
        ${st === 'win' || st === 'fail' ? `<div class="result ${st}"><div class="head"><span class="big">${st === 'win' ? '🏆' : '🌧️'}</span><h3>${st === 'win' ? T('過關！', 'Level cleared!') : T('還差一點', 'Not quite')}${st === 'win' ? starsHtml(r.stars) : ''}<small>${T(`礁的大小 ${fmt1(r.size)}（目標 ${fmt1(lv.target)}）・魚 ${r.fish} 條・${r.kinds} 種魚`, `Reef size ${fmt1(r.size)} (goal ${fmt1(lv.target)}) · ${r.fish} fish · ${r.kinds} kinds`)}</small></h3></div>
          ${st === 'win' ? `<p class="real">${T('★ 過關　★ 礁比目標大三成　★ 三種魚都搬進來（三種珊瑚都要有）', '★ Clear　★ Reef 30% over the goal　★ All three kinds of fish (needs all three corals)')}</p>` : ''}</div>` : ''}
        ${st === 'win' ? (rg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : rg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[rg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[rg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：海星的超能力 →', 'Next: sea star super powers →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再蓋一次', 'Fixed it, try again')}</button>${rg.fails >= 2 && !rg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="meters">
          <div class="meter"><span>🪸 ${T('礁的大小', 'Reef size')}</span><b id="m-size"></b><span class="bar"><i id="m-sbar"></i><em style="left:${100 / 1.6}%"></em></span></div>
          <div class="meter"><span>🐟 ${T('住進來的魚', 'Fish living here')}</span><b id="m-fish"></b><span class="small" id="m-kinds"></span></div>
        </div>
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared[i] ? 'got' : ''}" aria-pressed="${rg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${cleared[i] ? `<i>${'★'.repeat(cleared[i])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml(rg.fresh)}`;
      $('#go')?.addEventListener('click', () => startReef());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(rg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('star'));
      $('#shrimp')?.addEventListener('click', sendNext);
      panel.querySelectorAll('[data-type]').forEach((b) => { b.onclick = () => choose(b.dataset.type); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      reefKey = ''; updateReef(true);
    } else {
      const m = sf.m, g = sf.g;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${m === 0 ? `<button class="cta hold" id="evert" type="button">🫃 ${T('按住：把胃吐出來', 'Hold: stomach out')}</button>
          <div class="patchrow" role="group" aria-label="${T('走去哪一塊', 'Crawl to')}">${sf.patches.map((p, i) => `<button type="button" data-patch="${p.id}" class="${p.kind}${p.done ? ' done' : ''}" ${p.done ? 'disabled' : ''} aria-pressed="${sf.goal === p.id || sf.at === p.id}"><span class="dot"></span>${i + 1}. ${p.kind === 'detritus' ? T('碎屑', 'Detritus') : T('石灰藻', 'Algae')}</button>`).join('')}</div>
          <p class="keys">${T('鍵盤：1–4 走到那一塊、按住空白鍵吐出胃', 'Keyboard: 1–4 to crawl there, hold Space for stomach out')}</p>` : ''}
        ${m === 1 ? (sf.started ? `<button class="cta grab" id="drop" type="button" ${g.phase === 'grab' ? '' : 'disabled'}>✂️ ${T('放掉被抓住的手臂！', 'Let go of the grabbed arm!')}</button><p class="keys">${T('鍵盤：空白鍵或 Enter', 'Keyboard: Space or Enter')}</p>` : `<button class="cta" id="esc" type="button">🦐 ${sf.flips ? T('再來一次！', 'Try again!') : T('準備好了，開始！', 'Ready, go!')}</button>`) : ''}
        ${m === 2 ? (sf.c.run ? `<button class="cta grab" id="shoo" type="button">👋 ${T('嚇跑最近的魚', 'Scare off the nearest fish')}</button><p class="keys">${T('直接點畫面上的魚也可以；鍵盤：空白鍵', 'Or tap the fish on screen; keyboard: Space')}</p>` : `<button class="cta" id="grow" type="button">⏩ ${sf.c.fail ? T('再試一次', 'Try again') : T('開始長大！', 'Start growing!')}</button>`) : ''}
        ${m === 3 ? `<div class="badge"><span class="big">🏅</span><b>${T('海星超能力博士', 'Sea star super-power expert')}</b><span>${T('吐胃吃飯、斷臂逃走、一隻變兩隻！', 'Stomach out, drop an arm, one star becomes two!')}</span></div><button class="ghost" id="staragain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${m > 0 || starDone.eat ? 'done' : ''}">${T('把胃吐出來，吃掉 3 塊碎屑', 'Push your stomach out and eat 3 patches')}<em>${Math.min(sf.meals, M.MEALS)} / ${M.MEALS}</em></li>
          <li class="${m > 1 || starDone.escape ? 'done' : ''}">${T('被蝦抓住時斷臂逃走 3 次', 'Drop an arm to escape the shrimp 3 times')}<em>${sf.escapes} / ${M.GRAB_WINDOW.length}</em></li>
          <li class="${m > 2 || starDone.comet ? 'done' : ''}">${T('讓斷掉的手臂長成新海星', 'Grow the broken arm into a new star')}</li>
          <li class="bonus ${(m > 0 && !sf.pink) || starDone.nopink ? 'done' : ''}">${T('加分：把石灰藻留給珊瑚寶寶', 'Bonus: leave the coralline algae for baby corals')}</li>
        </ul>
        ${dexHtml(rg.fresh)}`;
      bindHold($('#evert'), (on) => { sf.hold.btn = on; if (on && !sf.at) starNote(sf.goal ? 'walking' : 'intro', 2); });
      panel.querySelectorAll('[data-patch]').forEach((b) => { b.onclick = () => { walkTo(b.dataset.patch); renderPanel(); }; });
      $('#drop')?.addEventListener('click', () => tapArm(sf.g.arm));
      $('#esc')?.addEventListener('click', startEscape);
      $('#grow')?.addEventListener('click', startComet);
      $('#shoo')?.addEventListener('click', shooNearest);
      $('#staragain')?.addEventListener('click', () => { resetStar(0); renderPanel(); });
      starKey = ''; updateStar(true);
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { rg.showRec = rg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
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
  let reefKey = '', starKey = '';
  function updateReef(force = false) {
    if (tab !== 'reef' || !$('#talk')) return;
    const s = rg.s, lv = lvNow(), talk = reefTalk(), size = M.reefSize(s), fi = M.fish(s);
    const threats = s.cots.filter((c) => !c.flip && !s.queue.includes(c.id) && !s.shrimp.some((p) => p.target === c.id)).length;
    const key = `${talk}|${s.frags}|${Math.round(size * 10)}|${fi.total}|${fi.kinds}|${threats}|${Math.round(s.fragT * 10)}|${rg.stage}`;
    if (!force && key === reefKey) return; reefKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const sz = $('#m-size'); if (sz) sz.innerHTML = `${fmt1(size)} <small>/ ${fmt1(lv.target)}</small>`;
    const bar = $('#m-sbar'); if (bar) { bar.style.width = `${clamp(size / (lv.target * 1.6), 0, 1) * 100}%`; bar.classList.toggle('ok', size >= lv.target); }
    const mf = $('#m-fish'); if (mf) mf.textContent = fi.total;
    const mk = $('#m-kinds'); if (mk) mk.textContent = T(`${fi.kinds} / 3 種`, `${fi.kinds} / 3 kinds`);
    const fr = $('#frags'); if (fr) fr.textContent = `🪸 × ${s.frags}`;
    const fb = $('#fragbar'); if (fb) fb.style.width = `${s.frags >= M.FRAG_MAX ? 100 : (s.fragT / lv.regen) * 100}%`;
    const sn = $('#shrimpn'); if (sn) sn.textContent = threats ? T(`${threats} 隻海星！`, `${threats} starfish!`) : T('待命中', 'Standing by');
    $('#shrimp')?.classList.toggle('alert', threats > 0);
    canvas?.setAttribute('aria-label', T(`珊瑚礁剖面圖。${L(LEVEL_TEXT[lv.id].name)}：礁的大小 ${fmt1(size)}，目標 ${fmt1(lv.target)}；${fi.total} 條魚；${s.cots.length} 隻棘冠海星。`, `Reef cross-section. ${L(LEVEL_TEXT[lv.id].name)}: reef size ${fmt1(size)}, goal ${fmt1(lv.target)}; ${fi.total} fish; ${s.cots.length} crown-of-thorns.`));
  }
  function updateStar(force = false) {
    if (tab !== 'star' || !$('#talk')) return;
    const talk = starTalk(), key = `${talk}|${sf.m}|${sf.g.phase}|${!!sf.at}|${sf.c.run}`;
    if (!force && key === starKey) return; starKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const ev = $('#evert'); if (ev) { const can = !!sf.at && sf.star.curl <= 0; ev.classList.toggle('ready', can); }
    const dr = $('#drop'); if (dr) { dr.disabled = sf.g.phase !== 'grab'; dr.classList.toggle('alert', sf.g.phase === 'grab'); }
    canvas?.setAttribute('aria-label', T(`藍指海星。任務 ${Math.min(3, sf.m + 1)}。`, `Blue sea star. Mission ${Math.min(3, sf.m + 1)}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (rg.stage === 'play') resetReef();
    sf.hold = { btn: false, cv: false, key: false };
    tab = next; stopRoar(); $('#float').replaceChildren(); floats.clear(); parts.length = 0; rg.fresh = null;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    setSticky(tab === 'star' ? sf.started : false);
    renderPanel();
    if (mobile()) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    const EPS = [['241', 'EP.241', ['大堡礁與珊瑚蟲', 'The Great Barrier Reef and coral polyps']], ['242', 'EP.242', ['珊瑚礁極限求生', 'Survival on the coral reef']], ['254', 'EP.254', ['釉彩蠟膜蝦與棘冠海星', 'Harlequin shrimp vs crown-of-thorns']], ['256', 'EP.256', ['藍指海星', 'The blue sea star']]];
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', 'Experiment game')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 EP.241・242・254・256 · ${T('海底大城市', 'A city under the sea')}</p>
          <h1>${T('珊瑚礁<em>守護隊</em>', 'Coral reef <em>guardians</em>')}</h1>
          <p class="sub">${T('小小的珊瑚蟲和共生藻一起，蓋出從太空都看得到的大堡礁。你能幫牠們蓋一片礁，再守住它嗎？', 'Tiny coral polyps, working with their algae, built a Great Barrier Reef you can see from space. Can you build a reef and keep it safe?')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="reef" aria-selected="${tab === 'reef'}"><span class="n">1</span><span class="t">🪸 ${T('珊瑚礁守護隊', 'Reef guardians')}<small>${T('種珊瑚、派蝦、撐過熱浪', 'Plant, send shrimp, beat the heat')}</small></span></button>
          <button type="button" role="tab" data-tab="star" aria-selected="${tab === 'star'}"><span class="n">2</span><span class="t">⭐ ${T('海星的超能力', 'Sea star super powers')}<small>${T('吐胃吃飯、斷臂重生', 'Stomach out, regrow an arm')}</small></span></button>
        </div>
        <div class="lab free">
          <section class="stage" aria-label="${T('珊瑚礁', 'Coral reef')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('珊瑚礁的三個祕密', 'Three secrets of the coral reef')}</h2>
          <div class="steps">
            <article><div class="ico">🪸</div><h3>${T('珊瑚蟲和共生藻', 'Polyps and their algae')}</h3><p>${T('珊瑚是很小很小的動物「珊瑚蟲」，身體裡住著共生藻。共生藻曬太陽做出養分分給珊瑚，最多能給珊瑚大約九成的能量。所以造礁珊瑚只住在水清、溫暖、陽光照得到的淺海。', 'Coral is made of tiny animals called polyps, with algae living inside them. The algae make food from sunlight and share it, giving the coral up to about 90% of its energy. That is why reef-building corals live only in clear, warm, sunny shallow seas.')}</p></article>
            <article><div class="ico">🏙️</div><h3>${T('海裡的熱帶雨林', 'Rainforest of the sea')}</h3><p>${T('珊瑚礁只佔海底不到百分之一，卻住了大約四分之一的海洋生物。擁擠的海底城市裡，每一種魚都有自己的縫隙和找飯吃的方法。大堡礁大到從太空都看得到。', 'Coral reefs cover less than 1% of the ocean floor but are home to about a quarter of all ocean species. In this crowded city each kind of fish has its own nook and its own way to eat. The Great Barrier Reef is big enough to see from space.')}</p></article>
            <article><div class="ico">🌡️</div><h3>${T('白化和海星大爆發', 'Bleaching and starfish outbreaks')}</h3><p>${T('海水太熱，珊瑚會把共生藻趕出去、變成白色，熱太久就會餓死。棘冠海星大爆發會吃掉一大片珊瑚；科學家認為和流進海裡的養分、天敵變少等很多原因有關，到現在還在研究。', 'When the water is too hot, coral pushes out its algae and turns white, and it starves if the heat lasts. Crown-of-thorns outbreaks eat huge patches of coral; scientists think many causes are involved, such as extra nutrients washing into the sea and fewer predators, and are still studying them.')}</p></article>
          </div>
          <p class="more">${T('釉彩蠟膜蝦常常一公一母住在一起，合作把比自己大很多的海星翻過來，先吃軟軟的管足。藍指海星沒有大腦，手臂尖端有很簡單的眼睛；牠會把胃吐出來在體外消化，斷掉的手臂還能長成新海星。', 'Harlequin shrimp often live as a male–female pair and work together to flip a much bigger starfish, eating its soft tube feet first. The blue sea star has no brain but has simple eyes at the tips of its arms; it pushes its stomach out to digest food outside its body, and a lost arm can grow into a new star.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》四集深海島的故事：大堡礁和珊瑚蟲、珊瑚礁裡的求生大戰、釉彩蠟膜蝦大戰棘冠海星，還有藍指海星的奇妙生存術。', 'This experiment game goes with four Deep Sea Island episodes of Science Good Listen: the Great Barrier Reef and its polyps, survival on the reef, harlequin shrimp versus crown-of-thorns, and the amazing blue sea star.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽故事', 'Listen on Deep Sea Island')}</a>${EPS.slice(1).map(([code, ep, t]) => `<a class="link-btn alt" href="https://play.kidsci.app/ep/${code}/">${ep}｜${L(t)}</a>`).join('')}</div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); reefKey = ''; starKey = '';
    canvas.style.touchAction = 'manipulation';
    setSticky(tab === 'reef' ? rg.stage === 'play' : sf.started);
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
      rg.kbd = false;
      if (tab === 'reef') reefTap(x, y);
      else starTap(x, y, e);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { sf.hold.cv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  function reefTap(x, y) {
    if (rg.stage === 'ready') { startReef(); return; }
    if (rg.stage !== 'play' || rg.demo) return;
    const s = rg.s, rc = Math.max(28, 22 / cam.s);
    let best = null, bd = rc;
    for (const c of s.cots) { if (c.flip) continue; const d = Math.hypot(c.x - x, c.y - 8 - y); if (d < bd) { bd = d; best = c; } }
    if (best) { if (!sendTo(best.id)) pop(400, 0.05); return; }
    let k = -1; bd = Math.max(34, 24 / cam.s);
    for (let i = 0; i < M.SLOTS.length; i++) { const d = Math.hypot(M.SLOTS[i].x - x, M.SLOTS[i].y - 18 - y); if (d < bd) { bd = d; k = i; } }
    if (k >= 0) tryPlant(k);
  }
  function starTap(x, y, e) {
    ac();
    if (sf.m === 0) {
      let hit = null; for (const p of sf.patches) if (!p.done && Math.abs(p.x - x) < 52 && Math.abs(p.y - y) < 40) hit = p;
      if (hit && hit.id !== sf.at && hit.id !== sf.goal) { walkTo(hit.id); renderPanel(); return; }
      if (sf.at) { sf.hold.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    } else if (sf.m === 1) {
      if (!sf.started) { startEscape(); return; }
      if (sf.g.phase !== 'grab') return;
      let best = -1, bd = 70; for (let i = 0; i < 5; i++) { if (sf.star.arms[i] < 0.5) continue; const t = armTip(i, 92); const d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; best = i; } }
      if (best >= 0) tapArm(best);
    } else if (sf.m === 2) {
      if (!sf.c.run) { startComet(); return; }
      let best = null, bd = Math.max(44, 30 / cam.s); for (const f of sf.c.fish) { if (f.state !== 'come') continue; const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; } }
      if (best) shoo(best.id);
    }
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], input')) return;
    const onBtn = t.tagName === 'BUTTON';
    if (tab === 'reef') {
      if (rg.stage === 'ready' && !onBtn && (e.key === ' ' || e.key === 'Enter')) { startReef(); e.preventDefault(); return; }
      if (rg.stage !== 'play' || rg.demo) return;
      const types = lvNow().types;
      if (/^[1-4]$/.test(e.key) && types[+e.key - 1]) { choose(types[+e.key - 1]); e.preventDefault(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { rg.kbd = true; rg.cursor = clamp(rg.cursor + (e.key === 'ArrowLeft' ? -1 : 1), 0, M.SLOTS.length - 1); pop(500, 0.04); e.preventDefault(); }
      else if ((e.key === 'Enter' || e.key === ' ') && !onBtn) { rg.kbd = true; tryPlant(rg.cursor); e.preventDefault(); }
      else if (e.key === 's' || e.key === 'S' || e.key === 'x' || e.key === 'X') { sendNext(); e.preventDefault(); }
    } else {
      if (sf.m === 0) {
        if (/^[1-4]$/.test(e.key)) { const p = sf.patches[+e.key - 1]; if (p) { walkTo(p.id); renderPanel(); } e.preventDefault(); }
        else if (e.key === ' ' && !onBtn) { sf.hold.key = true; e.preventDefault(); }
      } else if (sf.m === 1 && (e.key === ' ' || e.key === 'Enter') && !onBtn) { if (!sf.started) startEscape(); else tapArm(sf.g.arm); e.preventDefault(); }
      else if (sf.m === 2 && (e.key === ' ' || e.key === 'Enter') && !onBtn) { if (!sf.c.run) startComet(); else shooNearest(); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ') sf.hold.key = false; });
  window.addEventListener('blur', () => { sf.hold = { btn: false, cv: false, key: false }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0) * rg.speed; last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'reef') { stepReef(dt); drawReef(); } else { stepStar(dt); drawStarScene(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  rg.fishA = M.SLOTS.map(() => 0);
  if (clearedIdx().length) { rg.lv = unlockedLevel(); rg.s = M.start(rg.lv); }
  resetStar(starDone.comet ? 0 : starDone.escape ? 2 : starDone.eat ? 1 : 0);
  if (starDone.eat) sf.meals = M.MEALS;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__reefguard = { rg, sf, M, startReef, retry, demo, selectLevel, setTab, choose, tryPlant, sendTo, sendNext, walkTo, tapArm, startEscape, startComet, shoo, shooNearest, resetStar,
    play(i) { if (i !== undefined) { rg.lv = i; } resetReef(); rg.auto = true; startReef(); },
    autoStar(on = true) { sf.auto = on; },
    set speed(v) { rg.speed = v; }, get speed() { return rg.speed; },
    get records() { return records; }, get cleared() { return cleared; }, get starDone() { return starDone; }, get cam() { return cam; }, get tab() { return tab; } };
})();
