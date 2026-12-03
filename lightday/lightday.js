'use strict';
// 一光日外的修理工——指令要走 1 天、回音再走 1 天，預先想好再送（一光日外的修理工），
// 再當新視野號抓時機拍冥王星、判斷它是不是行星（飛掠冥王星）。規則和數字來自 lightday-model.js。
(() => {
  const C = window.CONFIG, M = window.LightdayModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'fix';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    hello: { ico: '👋', name: ['第一次通話', 'Say hello'], short: ['你好', 'Hello'] },
    power: { ico: '🔋', name: ['省電大挑戰', 'The power squeeze'], short: ['省電', 'Power'] },
    thruster: { ico: '💨', name: ['喚醒推進器', 'Wake the thrusters'], short: ['推進器', 'Thrusters'] },
    memory: { ico: '🧩', name: ['記憶體壞了', 'Broken memory'], short: ['記憶體', 'Memory'] },
    lost: { ico: '📡', name: ['真實事件：失聯 48 小時', 'True story: 48 hours of silence'], short: ['失聯', 'Silence'] },
  };
  const READY = {
    hello: ['航海家 1 號遠到<b>連光都要走一整天</b>！先跟它說聲你好。地球會轉，<b>坎培拉的大天線轉到綠色區</b>才送得出去。送出以後……耐心等！', 'Voyager 1 is so far away that <b>even light takes a whole day</b> to get there! Start by saying hello. The Earth spins, and you can only send when <b>the big Canberra dish turns into the green zone</b>. After that… be patient!'],
    power: ['航海家的核電池<b>每年少大約 4 瓦</b>。儀器開越久，量到的科學越多；可是電不夠，太空船就會當機！<b>電快不夠之前</b>關掉一台儀器，撐到 2027 年。', 'Voyager’s nuclear battery loses <b>about 4 watts every year</b>. The longer the instruments run, the more science you collect, but if the power runs out the spacecraft shuts down! Switch off an instrument <b>just before the power runs short</b> and keep going until 2027.'],
    thruster: ['推進器快塞住了，<b>天線慢慢歪掉</b>，偏 2 度就對不到地球！要換一組睡了很久的推進器。可是它們冷冰冰的，要<b>先開加熱器、暖一陣子</b>才噴得動。坎培拉天線過幾天還要<b>停機升級</b>！', 'The thrusters are clogging up and <b>the antenna is slowly drifting</b>. At 2 degrees it loses the Earth! You must switch to thrusters that have slept for years. But they are freezing: <b>turn the heaters on and let them warm up</b> first. And in a few days the Canberra dish <b>goes offline for upgrades</b>!'],
    memory: ['航海家傳回來的資料變成<b>一堆亂碼</b>！它電腦裡有一顆記憶體晶片壞了，可是不知道是哪一顆。要把一段程式<b>切成 5 段搬家</b>，避開壞掉的地方。', 'Voyager’s data has turned into <b>gibberish</b>! A memory chip in its computer has broken, but nobody knows which one. You must <b>split some code into 5 pieces and move it</b> around the broken spot.'],
    lost: ['<b>2026 年 10 月。</b>三座大天線輪流聽航海家：地球轉到哪座看得到，就換哪座聽。<b>綠色弧快走完時</b>，按「換下一座天線」！聽說……會有怪事發生。', '<b>October 2026.</b> Three big dishes take turns listening to Voyager: whichever one the spinning Earth turns towards it does the listening. <b>When the green arc is nearly used up</b>, press “Next dish”! And they say… something strange is about to happen.'],
  };
  const CMD = {
    hello: ['👋', ['說「你好」', 'Say hello']],
    heat: ['🔥', ['打開加熱器', 'Heaters on']],
    thr: ['💨', ['換推進器', 'Switch thrusters']],
    peek: ['📋', ['把記憶體讀給我看', 'Read out the memory']],
    patch: ['🧩', ['上傳搬好的程式', 'Upload the moved code']],
    revert: ['🔁', ['叫它換回原來的推進器', 'Switch the thrusters back']],
    reboot: ['🔃', ['全部重新開機', 'Restart everything']],
  };
  const DOWN = {
    reply: ['👋', ['航海家說：「收到！你好！」', 'Voyager says: “Got it! Hello!”'], ['收到回音！', 'Reply in!']],
    warm: ['🔥', ['加熱器開了，推進器慢慢變暖', 'Heaters on, the thrusters are warming up'], ['加熱器開了', 'Heaters on']],
    fixed: ['✅', ['推進器醒了！天線對準地球', 'The thrusters are awake! Antenna back on Earth'], ['推進器醒了！', 'Thrusters awake!']],
    cold: ['🧊', ['推進器太冷，噴不出來，天線更歪了', 'Too cold to fire, and the antenna drifted more'], ['太冷了，噴不出來', 'Too cold to fire']],
    map: ['📋', ['記憶體地圖到了：紅色的晶片壞了', 'Memory map in: the red chip is broken'], ['記憶體地圖到了', 'Memory map in']],
    garbled: ['❓', ['還是一堆亂碼……程式放到壞掉的地方了', 'Still gibberish… some code landed on the broken chip'], ['還是亂碼', 'Still gibberish']],
    clean: ['✅', ['資料又看得懂了！', 'The data makes sense again!'], ['資料看得懂了！', 'Data readable!']],
  };
  const FAIL = {
    late: ['<b>等太久了！</b>指令一直沒送到，任務時間用完了。', '<b>Too slow!</b> The command never got there in time.'],
    power: ['<b>電不夠了！</b>航海家的故障保護把太空船關到只剩最基本的功能，科學儀器全停了。', '<b>Out of power!</b> Voyager’s fault protection shut everything down to the bare minimum, and all the science stopped.'],
    nosci: ['<b>儀器全部關掉了！</b>航海家變成一台什麼都不量的太空船。', '<b>Every instrument is off!</b> Voyager has become a spacecraft that measures nothing.'],
    drift: ['<b>天線沒對準地球，訊號斷了！</b>偏了 2 度，地球就聽不到它了。', '<b>The antenna lost the Earth and the signal is gone!</b> At 2 degrees off, Earth can no longer hear it.'],
    offline: ['<b>坎培拉天線停機升級了！</b>還沒收到「修好了」的回音，接下來好幾個月都不能送指令。', '<b>The Canberra dish has gone offline for upgrades!</b> “Fixed” never arrived, and no commands can be sent for months.'],
    deaf: ['<b>漏聽太多了！</b>天線轉到地球另一邊、看不到航海家，卻沒有換別座天線接著聽。', '<b>Too much was missed!</b> The dish turned away to the other side of the Earth and no other dish took over.'],
    tangle: ['<b>你的指令和故障保護打架了！</b>航海家正在自己換推進器、找地球，你的指令一到，它又被轉錯方向。', '<b>Your command clashed with fault protection!</b> Voyager was busy swapping thrusters and finding Earth by itself, and your command turned it the wrong way.'],
  };
  const FIX = {
    hello: ['改進：天線一轉進<b>綠色區</b>，馬上按「說你好」。', 'Fix: as soon as the dish turns into the <b>green zone</b>, press “Say hello”.'],
    power: ['改進：看上面的電力線，<b>快碰到紅線之前</b>關一台；轉身那幾天要<b>多留 2 瓦</b>。', 'Fix: watch the power line at the top and switch one off <b>just before it touches the red line</b>. Keep <b>2 W extra</b> for the roll.'],
    nosci: ['改進：一次只關一台，<b>真的快不夠了</b>再關下一台；記得按「大爆炸」。', 'Fix: switch off one at a time, only when power is <b>really running short</b>, and remember the “Big Bang”.'],
    drift: ['改進：<b>先送「加熱器」</b>，等它暖好再讓「換推進器」到——兩個一起送，推進器會太冷。', 'Fix: <b>send “Heaters on” first</b>, and make “Switch thrusters” arrive after they have warmed up. Send both together and the thrusters are too cold.'],
    offline: ['改進：送出去 1 天、回音 1 天，<b>要早一點開始</b>；加熱器一開，下一次綠燈就送推進器。', 'Fix: 1 day there and 1 day back, so <b>start earlier</b>. Once the heaters are on, send the thrusters at the next green light.'],
    memory: ['改進：<b>先送「讀記憶體」</b>，地圖回來就知道紅色的壞晶片在哪，避開它。', 'Fix: <b>send “Read out the memory” first</b>. When the map comes back you will see the red broken chip, so stay clear of it.'],
    deaf: ['改進：綠色弧<b>快走完的時候</b>，就按「🔄 換下一座天線」。', 'Fix: when the green arc is <b>nearly used up</b>, press “🔄 Next dish”.'],
    tangle: ['改進：訊號不見的時候，太空船可能正在<b>自己處理</b>。先別亂送指令，<b>繼續聽</b>！', 'Fix: when the signal vanishes, the spacecraft may be <b>sorting itself out</b>. Do not rush to send commands. <b>Keep listening</b>!'],
  };
  const WIN = {
    hello: ['<b>聽到回音了！</b>送出去 1 天、回來 1 天，一共 2 天。就像專案經理蘇珊·多德說的：「送出訊息，回家，等兩天。」', '<b>The reply is in!</b> One day there and one day back: two days in all. As project manager Suzanne Dodd put it: “Send your message, go home and wait two days.”'],
    power: ['<b>撐過來了！</b>真的工程師 2025 年 2 月關掉宇宙射線儀器、2026 年 4 月關掉低能量帶電粒子儀器，9 月又一次換上三個省電裝置。現在只剩磁場和電漿波兩台在量星際空間。', '<b>You made it!</b> The real engineers switched off the cosmic ray instrument in February 2025 and the low-energy charged particle instrument in April 2026, then swapped in three lower-power devices that September. Now just two instruments, magnetic field and plasma waves, measure interstellar space.'],
    thruster: ['<b>推進器醒了！</b>2017 年工程師喚醒了 37 年沒用的推進器；2025 年又在坎培拉天線停機前，救回被當成「已經死掉」20 年的推進器。', '<b>The thrusters are awake!</b> In 2017 engineers woke thrusters that had not been used for 37 years, and in 2025, before the Canberra dish went offline, they revived thrusters thought dead for 20 years.'],
    memory: ['<b>資料又看得懂了！</b>2024 年 4 月，工程師把程式切成好幾段、搬到別的地方，4 月 20 日收到看得懂的資料。在幾百億公里外修電腦！', '<b>The data makes sense again!</b> In April 2024 engineers split the code into pieces, moved them elsewhere and got readable data back on 20 April. They fixed a computer billions of kilometres away!'],
    lost: ['<b>訊號自己回來了！</b>10 月 20 日，航海家的故障保護自己換上備用推進器、找回地球。你沒有亂送指令、一直聽著，做對了！', '<b>The signal came back by itself!</b> On 20 October, Voyager’s fault protection swapped to the backup thrusters and found the Earth on its own. You kept listening and did not rush in with commands. Well done!'],
  };
  const REC = {
    launch: { ico: '🚀', name: ['航海家 1 號出發', 'Voyager 1 launches'], text: ['1977 年 9 月 5 日出發，比雙胞胎航海家 2 號晚兩週，可是走比較快的路，先到木星和土星，所以叫 1 號。', 'It launched on 5 September 1977, two weeks after its twin Voyager 2, but took a faster path and reached Jupiter and Saturn first, so it is number 1.'], how: ['過第 1 關', 'Clear level 1'] },
    crs: { ico: '🔋', name: ['關掉宇宙射線儀器', 'Cosmic ray instrument off'], text: ['2025 年 2 月 25 日，為了省電關掉宇宙射線儀器。核電池每年少大約 4 瓦，2026 年 4 月又關掉一台。', 'On 25 February 2025 the cosmic ray instrument was switched off to save power. The nuclear battery loses about 4 watts a year, and another instrument went off in April 2026.'], how: ['過第 2 關', 'Clear level 2'] },
    tcm: { ico: '💨', name: ['推進器醒了', 'Thrusters wake up'], text: ['2017 年 11 月 28 日，航海家 1 號點燃了 37 年沒用過的推進器（上一次是 1980 年飛過土星），而且一次就成功！', 'On 28 November 2017 Voyager 1 fired thrusters it had not used for 37 years (the last time was at Saturn in 1980), and they worked first time!'], how: ['過第 3 關', 'Clear level 3'] },
    fds: { ico: '🧩', name: ['程式搬家成功', 'The code moves house'], text: ['2023 年 11 月一顆記憶體晶片壞了，資料變成亂碼。2024 年 4 月 20 日，搬家後的程式送回第一批看得懂的資料。', 'In November 2023 a memory chip failed and the data turned to gibberish. On 20 April 2024 the moved code sent back the first readable data.'], how: ['過第 4 關', 'Clear level 4'] },
    lightday: { ico: '🌌', name: ['一光日！', 'One light-day!'], text: ['2026 年 11 月 18 日，航海家 1 號離地球大約 259 億公里，連光都要走一整天，是第一個這麼遠的人造物體。它還帶著一張金唱片，上面有 55 種語言的問候，包括閩南語！', 'On 18 November 2026 Voyager 1 was about 25.9 billion km from Earth, so far that light takes a whole day: the first human-made object ever that far. It carries a Golden Record with greetings in 55 languages, including Hokkien (Amoy)!'], how: ['過第 5 關', 'Clear level 5'] },
    shout: { ico: '📢', name: ['對著太空大喊', 'A shout across space'], text: ['2023 年 7 月，一個指令讓航海家 2 號的天線偏了 2 度，聽不到了。坎培拉用最大的力氣「大喊」一個指令，8 月 4 日終於重新聯絡上。', 'In July 2023 a command turned Voyager 2’s antenna 2 degrees away and it went quiet. Canberra “shouted” a command at full power, and contact was restored on 4 August.'], how: ['失敗一次', 'Fail once'] },
    pluto1930: { ico: '🔭', name: ['湯博的小點', 'Tombaugh’s dot'], text: ['1930 年，24 歲的湯博比對兩張星空照片，發現一個會移動的小點，就是冥王星！名字是 11 歲的英國女孩薇妮夏想的。', 'In 1930, 24-year-old Clyde Tombaugh compared two photos of the sky and spotted a dot that moved: Pluto! The name came from an 11-year-old English girl, Venetia.'], how: ['拍到一個小點', 'Photograph a dot'] },
    nh2015: { ico: '🛰️', name: ['新視野號飛過冥王星', 'New Horizons at Pluto'], text: ['2015 年 7 月 14 日，新視野號高速飛過冥王星，身上帶著一小撮湯博的骨灰。照片花了大約 15 個月才全部傳回地球。', 'On 14 July 2015 New Horizons sped past Pluto carrying a small portion of Clyde Tombaugh’s ashes. Sending all its pictures home took about 15 months.'], how: ['三張照片都拍到', 'Get all three photos'] },
    iau2006: { ico: '🧊', name: ['冥王星變成矮行星', 'Pluto becomes a dwarf planet'], text: ['2006 年 8 月 24 日，國際天文聯合會訂出行星的三個條件。冥王星沒有把軌道附近清乾淨，變成「矮行星」。', 'On 24 August 2006 the International Astronomical Union set three rules for a planet. Pluto had not cleared its orbit, so it became a “dwarf planet”.'], how: ['判斷冥王星是什麼', 'Decide what Pluto is'] },
    arrokoth: { ico: '⛄', name: ['紅色雪人 Arrokoth', 'Arrokoth, the red snowman'], text: ['2019 年元旦，新視野號飛過更遠的 Arrokoth：兩顆圓圓的冰塊黏在一起，像一個扁扁的紅色雪人，比冥王星還紅。', 'On New Year’s Day 2019 New Horizons flew past Arrokoth, much further out: two round lumps of ice stuck together like a flattened red snowman, even redder than Pluto.'], how: ['只用 3 張就全拍到', 'All three in just 3 shots'] },
  };
  const INST_TEXT = {
    crs: ['🌌', ['宇宙射線', 'Cosmic rays'], ['讓出 4 瓦', 'frees 4 W']],
    lecp: ['⚡', ['低能量帶電粒子', 'Charged particles'], ['讓出 4 瓦', 'frees 4 W']],
    mag: ['🧲', ['磁場', 'Magnetic field'], ['讓出 2.5 瓦', 'frees 2.5 W']],
    pws: ['〰️', ['電漿波', 'Plasma waves'], ['讓出 2.5 瓦', 'frees 2.5 W']],
  };
  const STATION_TEXT = { canberra: ['坎培拉', 'Canberra'], madrid: ['馬德里', 'Madrid'], goldstone: ['金石', 'Goldstone'] };
  const SHOT_TEXT = {
    heart: ['❤️', ['冰凍的心', 'Frozen heart'], ['拍到冰凍的心！那是一大片氮冰平原，冰會像牙膏一樣慢慢流動。', 'You got the frozen heart! It is a huge plain of nitrogen ice that flows slowly, like toothpaste.']],
    mountain: ['🏔️', ['冰山', 'Ice mountains'], ['拍到冰山！冥王星的山是水結成的冰，最高大約 6 公里，比富士山還高。', 'You got the ice mountains! Pluto’s mountains are made of water ice, up to about 6 km high: taller than Mount Fuji.']],
    haze: ['🔵', ['藍色的天空', 'Blue sky'], ['拍到藍色的天空！太陽在冥王星後面，照亮了大氣裡一層一層的霧霾，是藍色的。', 'You got the blue sky! With the Sun behind Pluto, its layers of haze light up blue.']],
    dot: ['⚫', ['一個小點', 'A tiny dot'], ['只拍到一個小點！離太遠了。湯博 1930 年看到的冥王星也只是一個小點喔。', 'Just a tiny dot! Too far away. When Tombaugh found Pluto in 1930 it was only a tiny dot too.']],
    plain: ['🪨', ['冥王星', 'Pluto'], ['拍到冥王星了，可是不是任務要的那一張。看下面小地圖上的記號！', 'That is Pluto, but not one of the mission shots. Watch the marks on the little map below!']],
  };
  const RULE_TEXT = {
    sun: [['繞著太陽轉', 'Goes round the Sun'], ['看畫面：它有沒有繞著太陽？', 'Look: does it circle the Sun?']],
    round: [['夠大，被自己的重力拉成圓球', 'Big enough for gravity to pull it round'], ['看你拍的照片：它是圓的嗎？', 'Look at your photos: is it round?']],
    clear: [['把軌道附近清乾淨了', 'Has cleared the space around its orbit'], ['看畫面：它的路上還有很多冰塊嗎？', 'Look: are there lots of icy bodies on its path?']],
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-lightday-records', []); records = Array.isArray(records) ? records.filter((k) => REC[k]) : [];
  let cleared = load('kidsci-lightday-levels', []); cleared = Array.isArray(cleared) ? cleared.filter((i) => Number.isInteger(i) && M.LEVELS[i]) : [];
  let best = load('kidsci-lightday-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let flyDone = load('kidsci-lightday-fly', {}); if (typeof flyDone !== 'object' || !flyDone || Array.isArray(flyDone)) flyDone = {};
  const g = { lv: 0, s: M.start(0), stage: 'ready', tries: 1, fails: 0, demo: false, auto: false, fresh: null, showRec: null, log: [], seed: 0, endT: 0, finale: 0, autoT: 0, hints: {} };
  const fly = { stage: 'ready', x: -1, shots: 0, photos: {}, used: [], last: null, lastT: 0, dl: 0, answers: {}, checked: false, verdict: null, demo: false, flash: 0, sweep: 0 };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); g.fresh = id; save('kidsci-lightday-records', records);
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
  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  const VIEW = { fix: { x0: -500, x1: 500, y0: -272, y1: 285 }, pluto: { x0: -500, x1: 500, y0: -300, y1: 300 } };
  const view = { ...VIEW.fix };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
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
  // 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開，不會疊在一起
  function floatText(text, x, y, kind = '') {
    const box = $('#float'); if (!box) return;
    const same = [...box.children].find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const n = box.children.length;
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (kind) el.className = kind;
    el.style.left = `${clamp(sx(x), Math.min(cw / 2, 110), Math.max(cw / 2, cw - 110))}px`; el.style.top = `${clamp(sy(y) + n * 38, 50, ch - 30)}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.5, 1.6), w: rnd(6.28) }));
  function space(top = '#040816', low = '#0b1430') {
    screen();
    const g2 = ctx.createLinearGradient(0, 0, 0, ch);
    g2.addColorStop(0, top); g2.addColorStop(1, low);
    ctx.fillStyle = g2; ctx.fillRect(0, 0, cw, ch);
    // 銀河
    const mw = ctx.createLinearGradient(0, ch * 0.1, cw, ch * 0.7);
    mw.addColorStop(0, 'rgba(120,110,200,0)'); mw.addColorStop(0.5, 'rgba(150,140,220,.06)'); mw.addColorStop(1, 'rgba(120,110,200,0)');
    ctx.fillStyle = mw; ctx.beginPath(); ctx.moveTo(0, ch * 0.92); ctx.lineTo(cw, ch * 0.02); ctx.lineTo(cw, ch * 0.2); ctx.lineTo(0, ch * 1.1); ctx.fill();
    for (const st of STARS) { ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(time * 1.1 + st.w)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.x * cw, st.y * ch, st.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'gas') { p.vx *= 1 - dt * 1.5; p.vy *= 1 - dt * 1.5; p.r += dt * 14; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'gas') { ctx.fillStyle = `rgba(${p.col || '220,236,255'},${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(${p.col || '255,230,120'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, n, col, v = 120) { for (let i = 0; i < n; i++) { const a = rnd(6.28), s2 = rnd(v * 0.3, v); puff(x, y, Math.cos(a) * s2, Math.sin(a) * s2, 'spark', rnd(1.5, 3.2), rnd(0.3, 0.8), col); } }

  // ---------- 畫航海家 1 號（大碟子朝左，對著地球） ----------
  function drawVoyager(x, y, sc, ang, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(ang);
    // 磁力計長桿（往右上）
    ctx.strokeStyle = '#9aa6b5'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(8, -10); ctx.lineTo(96, -112); ctx.stroke();
    ctx.fillStyle = o.mag === false ? '#4b5563' : '#cfd8e3'; ctx.fillRect(92, -118, 8, 8);
    if (o.mag !== false && o.glow) { ctx.fillStyle = 'rgba(150,240,255,.5)'; ctx.beginPath(); ctx.arc(96, -114, 7 + Math.sin(time * 4) * 1.5, 0, 7); ctx.fill(); }
    // 電漿波天線（兩根細細的往左下）
    ctx.strokeStyle = o.pws === false ? '#4b5563' : '#e6edf5'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(4, 16); ctx.lineTo(-48, 96); ctx.moveTo(8, 16); ctx.lineTo(-20, 104); ctx.stroke();
    if (o.pws !== false && o.glow) { ctx.strokeStyle = `rgba(160,230,255,${0.3 + 0.3 * Math.sin(time * 6)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, 16); ctx.lineTo(-48, 96); ctx.stroke(); }
    // 科學儀器長桿（往右）和儀器平台
    ctx.strokeStyle = '#9aa6b5'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(16, -4); ctx.lineTo(70, -18); ctx.stroke();
    ctx.fillStyle = o.crs === false ? '#4b5563' : '#e9eef4'; ctx.fillRect(56, -34, 16, 14);   // 宇宙射線
    ctx.fillStyle = o.lecp === false ? '#4b5563' : '#d6dde6'; ctx.beginPath(); ctx.arc(76, -14, 7, 0, 7); ctx.fill();   // 低能量帶電粒子（會轉的圓盤）
    if (o.lecp !== false && o.glow) { ctx.strokeStyle = '#7a8594'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(76, -14); ctx.lineTo(76 + 6 * Math.cos(time * 3), -14 + 6 * Math.sin(time * 3)); ctx.stroke(); }
    ctx.fillStyle = '#4b5563'; ctx.fillRect(64, -8, 14, 10);   // 1990 年就關掉的相機
    // 核電池長桿（往右下），三顆有散熱鰭片的圓筒，會發一點紅光
    ctx.strokeStyle = '#9aa6b5'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, 12); ctx.lineTo(80, 48); ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const cx2 = 40 + k * 16, cy2 = 24 + k * 8.5;
      ctx.save(); ctx.translate(cx2, cy2); ctx.rotate(0.5);
      ctx.fillStyle = `rgba(255,${110 + 40 * Math.sin(time * 2 + k)},60,${o.rtgGlow ?? 0.35})`; ctx.beginPath(); ctx.ellipse(0, 0, 13, 11, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5f6875'; ctx.fillRect(-7, -6, 14, 12);
      ctx.strokeStyle = '#3d444f'; ctx.lineWidth = 1; for (let f = -5; f <= 5; f += 2.5) { ctx.beginPath(); ctx.moveTo(f, -8); ctx.lineTo(f, 8); ctx.stroke(); }
      ctx.restore();
    }
    // 本體（十角形）和金唱片
    ctx.fillStyle = '#c3cbd5'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283; ctx.lineTo(4 + 20 * Math.cos(a), 20 * Math.sin(a) * 0.9); } ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7d8794'; ctx.lineWidth = 1; ctx.stroke();
    const gg = ctx.createRadialGradient(8, 2, 1, 8, 2, 9); gg.addColorStop(0, '#fff3b0'); gg.addColorStop(0.6, '#f4c26f'); gg.addColorStop(1, '#b07a1e');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(8, 2, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#8a5a12'; ctx.beginPath(); ctx.arc(8, 2, 1.8, 0, 7); ctx.fill();
    // 推進器噴氣
    if (o.puff) { ctx.fillStyle = 'rgba(230,240,255,.85)'; ctx.beginPath(); ctx.moveTo(22, -14); ctx.lineTo(44, -26); ctx.lineTo(40, -6); ctx.fill(); }
    // 加熱器（紅紅的推進器）
    if (o.heat) { ctx.fillStyle = `rgba(255,120,60,${o.warm ? 0.9 : 0.45 + 0.25 * Math.sin(time * 6)})`; ctx.beginPath(); ctx.arc(22, -12, 4.5, 0, 7); ctx.arc(22, 14, 4.5, 0, 7); ctx.fill(); }
    // 大碟子（高增益天線），朝左
    ctx.fillStyle = '#f4f7fb'; ctx.beginPath(); ctx.ellipse(-22, 0, 13, 46, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d5dce5'; ctx.beginPath(); ctx.ellipse(-24, 0, 8, 38, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#9aa6b5'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-24, -36); ctx.lineTo(-52, 0); ctx.lineTo(-24, 36); ctx.stroke();
    ctx.fillStyle = '#cfd8e3'; ctx.fillRect(-56, -4, 8, 8);
    ctx.restore();
  }
  /** 天線送出去的光束（朝左的圓錐） */
  function beam(x, y, sc, ang, alpha, col = '148,223,225') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const len = 240 * sc, g2 = ctx.createLinearGradient(-52 * sc, 0, -52 * sc - len, 0);
    g2.addColorStop(0, `rgba(${col},${0.32 * alpha})`); g2.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(-52 * sc, -6 * sc); ctx.lineTo(-52 * sc - len, -40 * sc); ctx.lineTo(-52 * sc - len, 40 * sc); ctx.lineTo(-52 * sc, 6 * sc); ctx.fill();
    ctx.restore();
  }

  // ---------- 玩法一：一光日外的修理工 ----------
  const EX = -400, ER = 70, VX = 392, PY = -18, P0 = EX + ER + 12, P1 = VX - 64;
  const TL = { x0: -455, x1: 455, y: 236 };
  const lvNow = () => M.level(g.lv);
  const dayX = (f) => mix(P0, P1, f);
  const DATE0 = { hello: null, thruster: [2025, 4, 29], memory: [2024, 4, 16], lost: [2026, 10, 16] };
  const WEEK = [['週一', 'Mon'], ['週二', 'Tue'], ['週三', 'Wed'], ['週四', 'Thu'], ['週五', 'Fri'], ['週六', 'Sat'], ['週日', 'Sun']];
  /** 遊戲的第 t 天是哪一天幾點 */
  function clockText(t, withHour = true) {
    const id = g.s.id, hr = Math.floor(((t % 1) + 1) % 1 * 24), base = id === 'hello' ? 8 : 0;
    const h2 = (hr + base) % 24, extra = Math.floor((t * 24 + base) / 24);
    const hh = `${String(h2).padStart(2, '0')}:00`;
    if (id === 'hello') return `${L(WEEK[extra % 7])}${withHour ? ` ${hh}` : ''}`;
    const d0 = DATE0[id];
    if (!d0) return T(`第 ${t.toFixed(1)} 天`, `Day ${t.toFixed(1)}`);
    const dt = new Date(Date.UTC(d0[0], d0[1] - 1, d0[2] + Math.floor(t)));
    const md = `${dt.getUTCMonth() + 1}/${dt.getUTCDate()}`;
    return withHour ? `${md} ${hh}` : md;
  }
  function resetLevel() {
    g.seed = (g.seed + 1 + Math.floor(Math.random() * 2)) % 3;
    Object.assign(g, { s: M.start(g.lv, g.seed), stage: 'ready', demo: false, auto: false, log: [], endT: 0, finale: 0, autoT: 0 });
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || g.stage === 'play' || !M.LEVELS[i]) return;
    ac(); g.lv = i; g.tries = 1; g.fails = 0; g.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function startLevel(demo = false) {
    if (g.stage === 'play') return;
    ac(); if (g.stage !== 'ready') resetLevel();
    g.demo = !!demo; g.stage = 'play'; g.showRec = null; g.fresh = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (g.stage === 'play') return; g.tries++; resetLevel(); startLevel(); }
  function demo() { if (g.stage === 'play') return; resetLevel(); startLevel(true); }
  function addLog(kind, html) { g.log.unshift({ kind, html, id: Math.random() }); g.log.length = Math.min(g.log.length, 4); renderLog(); }
  // ---- 玩家的動作 ----
  function sendCmd(cmd, auto = false) {
    if (g.stage !== 'play' || (g.demo && !auto)) return;
    ac();
    const r = M.send(g.s, cmd);
    if (r === 'closed') {
      tone('square', 180, 120, 0.18, 0.08);
      floatText(T('坎培拉還沒轉過來！', 'Canberra is not facing it yet!'), EX + 40, -150, 'bad');
      const k = $(`[data-cmd="${cmd}"]`); if (k) { k.classList.remove('shake'); void k.offsetWidth; }
    } else if (r === 'no' && cmd === 'patch') { floatText(T('先把 5 段程式放好！', 'Place all 5 pieces first!'), 0, -150, 'bad'); tone('square', 180, 120, 0.18, 0.08); }
    drainEvents(); updateFix(true);
  }
  function placeCell(c) {
    if (g.stage !== 'play' || g.s.id !== 'memory') return;
    ac(); const r = M.place(g.s, c);
    if (r === 'put') pop(700 + g.s.placed.length * 60, 0.1); else if (r === 'take') pop(420, 0.08); else tone('square', 160, 120, 0.12, 0.06);
    renderMem(); updateFix(true);
  }
  function earSwap(auto = false) {
    if (g.stage !== 'play' || g.s.id !== 'lost' || (g.demo && !auto)) return;
    ac(); const r = M.handover(g.s);
    if (r === 'notyet') { tone('square', 180, 120, 0.15, 0.06); floatText(T('下一座還沒轉過來', 'The next dish is not up yet'), EX, -150, 'bad'); }
    drainEvents(); updateFix(true);
  }
  function waitOn(auto = false) {
    if (g.stage !== 'play' || (g.demo && !auto)) return;
    if (M.wait(g.s) === 'ok') { ding(); addLog('dn', T('⏳ 決定：<b>先別亂送指令</b>，繼續聽', '⏳ Decision: <b>no rushed commands</b>, keep listening')); renderPanel(); }
  }
  function instOff(id, auto = false) {
    if (g.stage !== 'play' || (g.demo && !auto)) return;
    ac(); if (M.turnOff(g.s, id) === 'ok') { drainEvents(); renderPanel(); }
  }
  function bang(auto = false) {
    if (g.stage !== 'play' || (g.demo && !auto)) return;
    ac(); if (M.bigBang(g.s) === 'ok') { drainEvents(); renderPanel(); }
  }
  /** 把模型發生的事變成聲音、字和紀錄 */
  function drainEvents() {
    const s = g.s, ev = s.events.splice(0);
    for (const e of ev) {
      if (e.type === 'sent') {
        const c = s.cmds[s.cmds.length - 1];
        burst('bandpass', 2400, 600, 0.5, 0.18); tone('sine', 500, 1400, 0.3, 0.07);
        sparks(EX + ER * 0.8, PY, 14, '255,180,90', 110);
        addLog('up', `<em>${clockText(c.sent)}</em>📤 ${T(`送出「${L(CMD[e.cmd][1])}」→ <b>${clockText(c.arrive)}</b> 才到`, `Sent “${L(CMD[e.cmd][1])}” → arrives <b>${clockText(c.arrive)}</b>`)}`);
        floatText(T('以光速出發！', 'Off at light speed!'), EX + 120, -110, 'info');
      } else if (e.type === 'arrive') {
        sparks(VX - 40, PY, 18, '255,200,110', 90); pop(1200, 0.05);
      } else if (e.type === 'down') {
        const D = DOWN[e.kind]; if (!D) continue;
        const bad = e.kind === 'cold' || e.kind === 'garbled';
        if (bad) { tone('sawtooth', 300, 120, 0.4, 0.08); if (!reduce) shake = 0.25; } else ding();
        sparks(EX + ER * 0.6, PY, 16, bad ? '255,120,100' : '148,223,225', 110);
        addLog(bad ? 'warn' : 'dn', `<em>${clockText(s.t)}</em>📥 ${D[0]} ${L(D[1])}`);
        floatText(`${D[0]} ${L(D[2])}`, EX + 150, -70, bad ? 'bad' : 'good');
      } else if (e.type === 'note') {
        if (e.kind === 'back') { ding(); setTimeout(ding, 200); floatText(T('📡 訊號回來了！', '📡 The signal is back!'), EX + 140, -100, 'good'); addLog('dn', `<em>${clockText(s.t, false)}</em>📡 ${T('<b>訊號回來了！</b>它自己回來的', '<b>The signal is back!</b> All by itself')}`); }
        else { tone('square', 660, 440, 0.25, 0.1); tone('square', 660, 440, 0.25, 0.1, 0.32); if (!reduce) shake = 0.35; floatText(T('❗ 收不到訊號！', '❗ No signal!'), EX + 140, -100, 'bad'); addLog('warn', `<em>${clockText(s.t, false)}</em>❗ ${e.kind === 'silent1' ? T('<b>收不到航海家的訊號！</b>', '<b>No signal from Voyager!</b>') : T('<b>又收不到！</b>已經 1 整天了', '<b>Still nothing!</b> A whole day now')}`); }
        renderPanel();
      } else if (e.type === 'set') {
        tone('triangle', 520, 300, 0.2, 0.08);
      } else if (e.type === 'ear') {
        pop(760, 0.12); floatText(T(`👂 換${L(STATION_TEXT[M.STATIONS[e.k]])}聽`, `👂 ${L(STATION_TEXT[M.STATIONS[e.k]])} listening`), EX + 60, -150, 'info');
      } else if (e.type === 'off') {
        tone('square', 300, 90, 0.25, 0.1); burst('lowpass', 600, 100, 0.3, 0.2);
        floatText(`${INST_TEXT[e.id][0]} ${T('關掉了', 'off')}`, -60, 110, 'info');
        addLog('up', `<em>${Math.floor(s.y)}</em>🔌 ${T(`關掉「${L(INST_TEXT[e.id][1])}」，多出 ${M.INST.find((I) => I.id === e.id).w} 瓦`, `Switched off “${L(INST_TEXT[e.id][1])}”: +${M.INST.find((I) => I.id === e.id).w} W`)}`);
      } else if (e.type === 'big') {
        boom(0.35); confetti(0, 60);
        floatText(T('💥 大爆炸！省電 3 瓦', '💥 Big Bang! +3 W'), 0, 0, 'good');
        addLog('up', `<em>${Math.floor(s.y)}</em>💥 ${T('「大爆炸」：一次換上三個省電零件', '“Big Bang”: three lower-power parts at once')}`);
      } else if (e.type === 'win' || e.type === 'fail') finish();
    }
  }
  function finish() {
    const s = g.s, ok = s.result === 'ok';
    g.stage = ok ? 'win' : 'fail'; g.endT = 0; stopRoar(); g.fresh = null;
    if (ok) {
      confetti(0, -80); ding(); setTimeout(ding, 260); tone('triangle', 520, 1040, 0.5, 0.1, 0.1);
      floatText(T('任務成功！', 'Mission accomplished!'), 0, -120, 'good');
      if (!g.demo) {
        if (!cleared.includes(g.lv)) { cleared.push(g.lv); save('kidsci-lightday-levels', cleared); }
        if ((best[s.id] || 0) < s.stars) { best[s.id] = s.stars; save('kidsci-lightday-stars', best); }
        unlock({ hello: 'launch', power: 'crs', thruster: 'tcm', memory: 'fds', lost: 'lightday' }[s.id]);
      }
      if (s.id === 'lost') g.finale = 0.001;
    } else {
      g.fails++; if (!g.demo) g.hints[g.lv] = true;
      tone('sawtooth', 260, 70, 0.9, 0.12); burst('lowpass', 700, 80, 1.2, 0.35); if (!reduce) shake = 0.5;
      floatText(T('任務失敗……', 'Mission failed…'), 0, -120, 'bad');
      if (!g.demo) unlock('shout');
    }
    renderPanel();
  }
  let autoGap = 0;
  function stepFix(dt) {
    stepParts(dt);
    if (g.finale > 0) g.finale += dt;
    if (g.stage !== 'play') { g.endT += dt; return; }
    const s = g.s, Lv = lvNow();
    if (g.demo || g.auto) {
      autoGap -= dt;
      if (autoGap <= 0) {
        const a = M.autopilot(s);
        if (a) {
          autoGap = a.place !== undefined ? 0.35 : 0.12;
          if (a.send) sendCmd(a.send, true); else if (a.place !== undefined) { M.place(s, a.place); pop(760, 0.08); renderMem(); } else if (a.handover) earSwap(true); else if (a.off) instOff(a.off, true); else if (a.big) bang(true); else if (a.wait) waitOn(true);
        }
      }
    }
    let left = dt / Lv.sec;
    while (left > 1e-9 && !s.result) { const d = Math.min(0.01, left); M.step(s, d); left -= d; if (s.events.length) drainEvents(); }
    drainEvents();
    updateFix();
  }

  // ---- 畫：地球（從北極往下看，往逆時針轉） ----
  function stationAngle(s, k, W) { const p = s.id === 'lost' ? M.stPhase(s, k) : M.phase(s); return -2 * Math.PI * (p - W / 2); }
  function drawEarth(s) {
    const lost = s.id === 'lost', W = lost ? M.VIS : M.WIN;
    const rot = stationAngle(s, 0, W);
    // 看得到航海家的範圍（右邊的綠色扇形）
    const open = lost ? M.visible(s, s.ear) : M.open(s);
    ctx.fillStyle = open ? 'rgba(90,230,140,.16)' : 'rgba(90,230,140,.07)';
    ctx.beginPath(); ctx.moveTo(EX, PY); ctx.arc(EX, PY, ER + 34, -Math.PI * W, Math.PI * W); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = open ? '#6dff9c' : 'rgba(140,240,170,.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(EX, PY, ER + 30, -Math.PI * W, Math.PI * W); ctx.stroke();
    // 海和陸地
    const og = ctx.createRadialGradient(EX - 20, PY - 24, 10, EX, PY, ER);
    og.addColorStop(0, '#5fb4f2'); og.addColorStop(1, '#1b4f9a');
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(EX, PY, ER, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(EX, PY, ER, 0, 7); ctx.clip();
    ctx.translate(EX, PY); ctx.rotate(rot);
    ctx.fillStyle = '#5fae5a';
    for (const [a, r, w, h] of [[0.2, 46, 26, 16], [1.6, 40, 30, 20], [2.6, 50, 22, 26], [3.6, 36, 34, 16], [4.7, 48, 20, 22], [5.5, 30, 18, 12]]) { ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, w, h, a, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(EX, PY, 16, 0, 7); ctx.fill();   // 北極
    ctx.fillStyle = 'rgba(0,10,30,.35)'; ctx.beginPath(); ctx.arc(EX, PY, ER, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    // 大天線
    const ks = lost ? [0, 1, 2] : [0];
    for (const k of ks) {
      const a = stationAngle(s, k, W), x = EX + Math.cos(a) * ER, y = PY + Math.sin(a) * ER;
      const on = lost ? k === s.ear : true, vis = lost ? M.visible(s, k) : M.open(s);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.fillStyle = on ? (vis ? '#fff3d6' : '#ff9c8a') : '#9aa6b5';
      ctx.beginPath(); ctx.arc(6, 0, 9, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.fillRect(-2, -2, 8, 4);
      ctx.restore();
      if (on && vis) { ctx.strokeStyle = 'rgba(255,243,214,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14 + 3 * Math.sin(time * 5), 0, 7); ctx.stroke(); }
      const lx = EX + Math.cos(a) * (ER + 36), ly = PY + Math.sin(a) * (ER + 30);
      if (!narrow || on) label(L(STATION_TEXT[M.STATIONS[k]]) + (lost && on ? ' 👂' : ''), lx, ly, { size: narrow ? 10.5 : 12, color: on ? (vis ? '#fff3d6' : '#ffb3a6') : '#aab6c4' });
    }
    label(T('地球', 'Earth'), EX, PY + ER + (s.id === 'lost' ? 74 : 26), { size: 13, color: '#cfe9ff' });
  }
  // ---- 畫：光走的路、指令和消息 ----
  function drawPath(s) {
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.setLineDash([6, 9]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P0, PY); ctx.lineTo(P1, PY); ctx.stroke(); ctx.setLineDash([]);
    if (s.kind !== 'day') return;
    for (let k = 1; k <= 3; k++) { const x = dayX(k / 4); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, PY - 7); ctx.lineTo(x, PY + 7); ctx.stroke(); if (!narrow) label(T(`${k * 6} 小時`, `${k * 6} h`), x, PY + 18 / cam.s, { size: 11, color: '#93a6ba' }); }
    label(T('⚡ 光速：走完這條路要 24 小時', '⚡ Light speed: 24 hours end to end'), 0, PY + 40 / cam.s, { size: narrow ? 11 : 12.5, color: '#c6d3e0' });
    // 航海家一直在發的訊號（往左跑的點點）
    for (let f = 0.02; f < 1; f += 0.04) {
      const Te = s.t - f; if (Te < -1) continue;
      let col = 'rgba(148,223,225,.55)', glyph = null;
      if (s.id === 'lost' && !M.emitting(s, Te)) continue;
      if (s.id === 'thruster') { const h = M.at(s, Te); if (h.lost) continue; }
      if (s.id === 'memory') { const h = M.at(s, Te); if (!h.fixed) { col = 'rgba(255,120,100,.75)'; glyph = (Math.floor(f * 50 + time) % 3) === 0 ? '?' : (Math.floor(f * 25) % 2 ? '1' : '0'); } }
      const x = dayX(1 - f);
      if (glyph && !narrow) { ctx.font = `800 12px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(glyph, x, PY + 12); }
      else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, PY + 12, 2.4, 0, 7); ctx.fill(); }
    }
    // 你送出的指令（橘色）
    for (const c of s.cmds) {
      if (c.done) continue;
      const f = clamp((s.t - c.sent) / M.LIGHT, 0, 1), x = dayX(f);
      const gl = ctx.createRadialGradient(x, PY, 1, x, PY, 22); gl.addColorStop(0, 'rgba(255,240,200,1)'); gl.addColorStop(0.4, 'rgba(255,160,70,.8)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, PY, 22, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,170,80,.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Math.max(P0, x - 60), PY); ctx.lineTo(x, PY); ctx.stroke();
      label(CMD[c.cmd][0], x, PY - 0, { size: 16 });
      label(T(`還要 ${Math.max(0, (c.arrive - s.t) * 24).toFixed(0)} 小時`, `${Math.max(0, (c.arrive - s.t) * 24).toFixed(0)} h to go`), x, PY - 30 / cam.s, { size: 11.5, color: '#ffd9a8' });
    }
    // 回來的消息（藍色）
    for (const d of s.downs) {
      if (d.done || s.t < d.sent) continue;
      const f = clamp((s.t - d.sent) / M.LIGHT, 0, 1), x = dayX(1 - f);
      const bad = d.kind === 'cold' || d.kind === 'garbled', c1 = bad ? '255,140,120' : '160,240,255';
      const gl = ctx.createRadialGradient(x, PY, 1, x, PY, 22); gl.addColorStop(0, 'rgba(255,255,255,1)'); gl.addColorStop(0.4, `rgba(${c1},.8)`); gl.addColorStop(1, `rgba(${c1},0)`);
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, PY, 22, 0, 7); ctx.fill();
      label(DOWN[d.kind][0], x, PY, { size: 16 });
    }
  }
  // ---- 畫：航海家（1 天前的樣子） ----
  function drawShip(s) {
    const h = M.at(s, s.t - M.LIGHT), sc = narrow ? 1.05 : 1;
    let ang = 0, o = { glow: true };
    if (s.id === 'thruster') { ang = (h.pt || 0) * 0.16; o = { ...o, heat: h.heat, warm: h.warm }; if (h.lost) ang = 0.38; }
    const ok = s.id === 'thruster' ? !h.lost : s.id === 'lost' ? !h.quiet : true;
    if (ok) beam(VX, PY, sc, ang, 0.8 + 0.2 * Math.sin(time * 3), s.id === 'memory' && !h.fixed ? '255,140,120' : '148,223,225');
    if (s.id === 'thruster' && h.fixed && s.t - M.LIGHT - s.fixT < 0.3) o.puff = Math.sin(time * 30) > 0;
    if (s.id === 'lost' && h.busy && Math.sin(time * 9) > 0.2) o.puff = true;
    drawVoyager(VX, PY, sc, ang, o);
    label(T('航海家 1 號', 'Voyager 1'), VX - 10, PY - 112 - 12 / cam.s, { size: 14, color: '#fff3d6' });
    label(T('（你看到的是 1 天前的它）', '(what you see is 1 day old)'), VX - 10, PY - 112 + 6 / cam.s, { size: 11.5, color: '#a9bacb' });
    if (s.id === 'thruster') {
      const p = Math.min(M.TH.LIM, h.pt || 0), x0 = VX - 70, y0 = PY + 92, w = 150;
      ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(x0 - 8, y0 - 16, w + 16, 40, 10); ctx.fill();
      ctx.fillStyle = '#0b1626'; ctx.fillRect(x0, y0, w, 10);
      ctx.fillStyle = p > 1.5 ? '#ff6b5a' : p > 1 ? '#ffc34d' : '#5be28a'; ctx.fillRect(x0, y0, (p / M.TH.LIM) * w, 10);
      label(T(`天線偏了 ${p.toFixed(1)}°（2° 就斷線）`, `Antenna off by ${p.toFixed(1)}° (lost at 2°)`), VX + 5, PY + 82, { size: 11.5, color: '#ffe2cc' });
      if (h.heat) label(h.warm ? T('🔥 推進器暖好了', '🔥 Thrusters warm') : T('🔥 加熱中…', '🔥 Warming…'), VX + 5, PY + 122, { size: 12, color: '#ffc58a' });
    }
    if (s.id === 'lost' && h.busy) label(T('⚙️ ？？？', '⚙️ ???'), VX, PY + 92, { size: 13, color: '#ffd9a8' });
  }
  // ---- 畫：下面的時間軸 ----
  function drawTimeline(s) {
    const Lv = lvNow(), lim = Lv.limit, X = (t) => mix(TL.x0, TL.x1, clamp(t / lim, 0, 1)), y = TL.y;
    ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(TL.x0 - 14, y - 30, TL.x1 - TL.x0 + 28, 66, 14); ctx.fill();
    // 坎培拉看得到的時間（綠色）
    if (s.id !== 'lost') {
      for (let t = 0; t < lim; t += 0.01) if (M.open(s, t)) { ctx.fillStyle = 'rgba(90,230,140,.45)'; ctx.fillRect(X(t), y - 6, X(t + 0.01) - X(t) + 0.5, 12); }
    } else { ctx.fillStyle = 'rgba(148,223,225,.18)'; ctx.fillRect(X(0), y - 6, X(lim) - X(0), 12); }
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.strokeRect(X(0), y - 6, X(lim) - X(0), 12);
    for (let d = 0; d <= Math.floor(lim); d++) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(X(d) - 0.75, y - 10, 1.5, 20); if (!narrow || d % 2 === 0) label(clockText(d, false), X(d), y + 22, { size: narrow ? 10 : 11, color: '#a9bacb' }); }
    // 截止
    label(s.id === 'thruster' ? T('🛑 坎培拉停機', '🛑 Canberra offline') : '🏁', X(lim), y - 20, { size: 11.5, color: '#ffb3a6', align: 'right' });
    // 指令：送出 → 到達
    for (const c of s.cmds) {
      const a = X(c.sent), b = X(c.arrive);
      ctx.strokeStyle = 'rgba(255,170,80,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.stroke();
      ctx.fillStyle = '#ff9a4a'; ctx.beginPath(); ctx.arc(a, y, 4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(b, y, 5, 0, 7); ctx.fill();
      label(CMD[c.cmd][0], b, y - 16, { size: 12 });
    }
    for (const d of s.downs) { ctx.fillStyle = d.kind === 'cold' || d.kind === 'garbled' ? '#ff7a62' : '#94dfe1'; ctx.beginPath(); ctx.arc(X(d.arrive), y, 4.5, 0, 7); ctx.fill(); }
    // 提示（失敗過或示範）：加熱器暖好的時間
    if (s.id === 'thruster' && (g.hints[g.lv] || g.demo)) { const hc = s.cmds.find((c) => c.cmd === 'heat'); if (hc) { const x = X(hc.arrive + M.TH.WARM); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#ffc58a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 10); ctx.stroke(); ctx.setLineDash([]); label(T('暖好', 'warm'), x, y - 20, { size: 11, color: '#ffc58a' }); } }
    // 現在
    const nx = X(s.t);
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(nx, y - 9); ctx.lineTo(nx - 6, y - 19); ctx.lineTo(nx + 6, y - 19); ctx.fill();
    ctx.fillRect(nx - 1, y - 9, 2, 18);
  }
  function drawHud(s) {
    const Lv = lvNow(), lt = LEVEL_TEXT[Lv.id];
    label(`${lt.ico} ${T(`第 ${g.lv + 1} 關：`, `Level ${g.lv + 1}: `)}${L(lt.name)}`, 0, wy(18), { size: narrow ? 13.5 : 15 });
    if (s.kind === 'day') {
      label(`🕒 ${clockText(s.t)}`, view.x0, wy(42), { size: narrow ? 12.5 : 14, color: '#fff3d6', align: 'left' });
      label(T(`⏩ 快轉：1 天＝${Lv.sec} 秒`, `⏩ 1 day = ${Lv.sec} s`), view.x0, wy(62), { size: 11, color: '#93a6ba', align: 'left' });
    }
  }
  // ---- 第 5 關：正在聽的天線還能聽多久 ----
  function drawEarMeter(s) {
    const left = M.earLeft(s), frac = clamp(left / M.VIS, 0, 1), x = EX, y = PY - ER - 52;
    ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(x - 70, y - 14, 140, 28, 10); ctx.fill();
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x - 60, y - 4, 120, 8);
    ctx.fillStyle = frac > 0.3 ? '#5be28a' : frac > 0 ? (Math.sin(time * 12) > 0 ? '#ff6b5a' : '#ffc34d') : '#ff6b5a'; ctx.fillRect(x - 60, y - 4, 120 * frac, 8);
    label(left > 0 ? (frac < 0.3 ? T('快下山了！換人聽！', 'Setting! Switch dish!') : T('👂 正在聽', '👂 Listening')) : T('❗ 沒有天線在聽', '❗ Nobody listening'), x, y - 24, { size: 12, color: frac < 0.3 ? '#ffb3a6' : '#cfe9ff' });
    // 有沒有收到訊號（像心電圖）
    const present = M.emitting(s, s.t - M.LIGHT), on = present && left > 0;
    ctx.strokeStyle = on ? '#6dff9c' : 'rgba(255,255,255,.3)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const xx = x - 60 + i * 2, yy = PY + ER + 50 + (on ? Math.sin(i * 0.9 + time * 14) * 6 * (i % 7 < 3 ? 1 : 0.25) : 0); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
  }
  function drawFix() {
    const s = g.s;
    space();
    if (s.kind === 'year') { drawPower(s); drawParts(); drawHud(s); return; }
    drawPath(s);
    drawEarth(s);
    drawShip(s);
    if (s.id === 'lost') drawEarMeter(s);
    drawTimeline(s);
    drawParts();
    drawHud(s);
    if (g.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 開始任務」', 'Press “▶ Start”'), 0, 80, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (g.finale > 0 && g.finale < 8) {
      const a = clamp(g.finale / 0.6, 0, 1) * clamp(8 - g.finale, 0, 1);
      screen(); ctx.fillStyle = `rgba(4,8,22,${0.78 * a})`; ctx.fillRect(0, 0, cw, ch); world();
      label(T('🌌 2026 年 11 月 18 日', '🌌 18 November 2026'), 0, -70, { size: narrow ? 16 : 22, color: `rgba(255,243,214,${a})` });
      label(T('航海家 1 號：一光日！', 'Voyager 1: one light-day!'), 0, -30, { size: narrow ? 22 : 34, color: `rgba(255,211,77,${a})`, weight: 900 });
      label(T('連光都要走一整天，人類做的東西第一次這麼遠', 'Light takes a whole day: the farthest humans have ever sent anything'), 0, 10, { size: narrow ? 11.5 : 14, color: `rgba(207,233,255,${a})` });
      if (g.finale > 0.6 && g.finale < 0.65) { confetti(0, -40); boom(0.25); }
    }
  }
  // ---- 第 2 關：電力圖和航海家 ----
  const PC = { x0: -440, x1: 440, y0: -165, y1: -20, wMax: 12 };
  function drawPower(s) {
    const Lv = lvNow(), X = (y) => mix(PC.x0, PC.x1, (y - Lv.y0) / (Lv.goal - Lv.y0)), Y = (w) => mix(PC.y1, PC.y0, clamp(w / PC.wMax, -0.15, 1));
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(PC.x0 - 30, PC.y0 - 34, PC.x1 - PC.x0 + 60, PC.y1 - PC.y0 + 74, 14); ctx.fill();
    // 紅線（電不夠）和轉身那幾天
    ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(PC.x0, Y(0)); ctx.lineTo(PC.x1, Y(0)); ctx.stroke();
    label(T('電不夠', 'Out of power'), PC.x1, Y(0) - 11 / cam.s, { size: 11, color: '#ffb3a6', align: 'right' });
    const sp = M.PW.SPIKE; ctx.fillStyle = 'rgba(255,107,90,.25)'; ctx.fillRect(X(sp.y), Y(sp.w), Math.max(4, X(sp.y + sp.len) - X(sp.y)), Y(0) - Y(sp.w));
    label(T('🔄 轉身', '🔄 Roll'), X(sp.y), Y(sp.w) - 12, { size: 11.5, color: '#ffc58a' });
    const bx = X(M.PW.BIG.from); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(244,194,111,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx, PC.y0); ctx.lineTo(bx, PC.y1); ctx.stroke(); ctx.setLineDash([]);
    label(T('💥 可以大爆炸', '💥 Big Bang ready'), bx, PC.y0 - 12, { size: 11, color: '#f4c26f' });
    for (let y = Math.ceil(Lv.y0); y <= Lv.goal; y++) { label(`${y}`, X(y), PC.y1 + 14 / cam.s, { size: 11, color: '#a9bacb' }); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(X(y), PC.y1 - 4, 1, 8); }
    label('🏁', X(Lv.goal), PC.y0 - 12, { size: 14 });
    // 預測：照現在這樣，會在哪裡碰到紅線（虛線）
    ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let y = s.y; y <= Lv.goal + 1e-6; y += 0.01) { const v = M.spare(s, y); y === s.y ? ctx.moveTo(X(y), Y(v)) : ctx.lineTo(X(y), Y(v)); if (v < 0) break; }
    ctx.stroke(); ctx.setLineDash([]);
    // 走過的路（實線）
    ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3.5; ctx.beginPath();
    g.ptrail = g.ptrail && g.ptrail.lv === g.lv && g.ptrail.s === s ? g.ptrail : { lv: g.lv, s, pts: [] };
    const pts = g.ptrail.pts; if (!pts.length || s.y - pts[pts.length - 1][0] > 0.004) pts.push([s.y, M.spare(s)]);
    pts.forEach(([y, v], i) => (i ? ctx.lineTo(X(y), Y(v)) : ctx.moveTo(X(y), Y(v)))); ctx.stroke();
    const v = M.spare(s), ro = M.runOut(s), warn = ro < Lv.goal && ro - s.y < M.PW.WARN;
    ctx.fillStyle = warn ? (Math.sin(time * 12) > 0 ? '#ff6b5a' : '#ffc34d') : '#94dfe1'; ctx.beginPath(); ctx.arc(X(s.y), Y(v), 7, 0, 7); ctx.fill();
    label(T(`多出來的電 ${v.toFixed(1)} 瓦`, `Spare power ${v.toFixed(1)} W`), PC.x0 - 10, PC.y0 - 14, { size: narrow ? 12 : 13.5, color: warn ? '#ffb3a6' : '#cfe9ff', align: 'left' });
    if (warn && g.stage === 'play') label(T('⚠️ 電快不夠了！', '⚠️ Power running out!'), X(s.y), Y(v) - 22, { size: 14, color: '#ffb3a6' });
    // 航海家
    const on = s.on;
    const vx = -60, vy = 170, vs = narrow ? 1.15 : 1;
    drawVoyager(vx, vy, vs, 0, { glow: g.stage === 'play', crs: on.crs, lecp: on.lecp, mag: on.mag, pws: on.pws, rtgGlow: 0.25 + 0.3 * clamp(v / 8, 0, 1) });
    label(`${Math.floor(s.y)} ${T('年', '')}${['', T('春', 'spring'), T('夏', 'summer'), T('秋', 'autumn'), T('冬', 'winter')][1 + Math.floor((s.y % 1) * 4)]}`, view.x0, wy(42), { size: 14, color: '#fff3d6', align: 'left' });
    label(T('⏩ 快轉：1 年＝5 秒', '⏩ 1 year = 5 s'), view.x0, wy(62), { size: 11, color: '#93a6ba', align: 'left' });
    label(T(`📊 科學分數 ${s.sci.toFixed(1)}`, `📊 Science ${s.sci.toFixed(1)}`), 0, wy(44), { size: 13.5, color: '#9dffbf' });
    const tag = [['crs', 64, -34, 22, -8, 'left'], ['lecp', 76, -14, 22, 10, 'left'], ['mag', 96, -114, 14, 0, 'left'], ['pws', -48, 96, -10, 8, 'right']];
    for (const [id, lx, ly, dx, dy, al] of tag) label(`${INST_TEXT[id][0]} ${L(INST_TEXT[id][1])}${on[id] ? '' : T('（關）', ' (off)')}`, vx + lx * vs + dx, vy + ly * vs + dy, { size: narrow ? 11 : 12, color: on[id] ? '#e8fbff' : '#6b7f94', align: al });
    label(T('🔋 核電池（鈽）', '🔋 Nuclear battery (plutonium)'), vx + 90 * vs, vy + 62 * vs, { size: 11.5, color: '#ffc58a', align: 'left' });
  }

  // ---------- 玩法二：新視野號飛掠冥王星 ----------
  function startFly(demoRun = false) {
    if (fly.stage === 'fly') return;
    ac(); Object.assign(fly, { stage: 'fly', x: -1, shots: 0, used: [], last: null, lastT: 0, demo: !!demoRun, flash: 0 });
    fly.photosRun = {};
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function snap() {
    if (fly.stage !== 'fly' || fly.shots >= M.FLY.SHOTS) return;
    ac(); fly.shots++; fly.flash = 1;
    const r = M.shoot(fly.x), S = SHOT_TEXT[r.id];
    fly.last = r; fly.lastT = 2.2; fly.used.push(r.id);
    burst('highpass', 4000, 2000, 0.08, 0.25); tone('square', 1800, 900, 0.05, 0.05, 0.05);
    if (r.id === 'heart' || r.id === 'mountain' || r.id === 'haze') {
      const fresh = !fly.photosRun[r.id]; fly.photosRun[r.id] = true; fly.photos[r.id] = true;
      if (fresh) { ding(); floatText(`${S[0]} ${L(S[1])}！`, 0, -120, 'good'); } else floatText(T('這張拍過了', 'Already got that one'), 0, -120, 'info');
    } else {
      tone('sine', 300, 180, 0.3, 0.1); floatText(`${S[0]} ${L(S[1])}`, 0, -120, r.id === 'dot' ? 'bad' : 'info');
      if (r.id === 'dot' && !fly.demo) unlock('pluto1930');
    }
    renderPanel();
  }
  function endFly() {
    const got = ['heart', 'mountain', 'haze'].filter((k) => fly.photosRun[k]);
    fly.stage = 'review';
    if (got.length === 3 && !fly.demo) {
      flyDone.photos = true; save('kidsci-lightday-fly', flyDone); unlock('nh2015');
      if (fly.shots <= 3) unlock('arrokoth');
      confetti(0, -60); ding(); setTimeout(ding, 240);
    } else if (got.length === 3) { confetti(0, -60); ding(); }
    else tone('sawtooth', 260, 90, 0.6, 0.1);
    renderPanel();
  }
  function toDownlink() { if (fly.stage !== 'review') return; fly.stage = 'dl'; fly.dl = 0; pop(600, 0.1); renderPanel(); }
  function toClassify() { fly.stage = 'classify'; fly.answers = {}; fly.checked = false; fly.verdict = null; fly.sweep = 0; pop(600, 0.1); renderPanel(); }
  function answerRule(rule, yes) {
    if (fly.stage !== 'classify' || fly.verdict === 'dwarf') return;
    ac(); fly.answers[rule] = yes; fly.checked = false; pop(640, 0.08);
    if (Object.keys(fly.answers).length === 3) { fly.checked = true; if (M.PLANET_RULES.every((k) => fly.answers[k] === M.PLUTO[k])) ding(); else tone('sine', 300, 180, 0.3, 0.12); }
    renderPanel();
  }
  function verdict(v) {
    if (fly.stage !== 'classify' || !fly.checked || !M.PLANET_RULES.every((k) => fly.answers[k] === M.PLUTO[k])) return;
    ac(); fly.verdict = v;
    if (v === M.classify(M.PLUTO)) { fly.stage = 'done'; flyDone.classified = true; save('kidsci-lightday-fly', flyDone); unlock('iau2006'); confetti(0, -60); ding(); setTimeout(ding, 220); boom(0.2); }
    else tone('sine', 300, 180, 0.3, 0.12);
    renderPanel();
  }
  function resetFly() { Object.assign(fly, { stage: 'ready', x: -1, shots: 0, used: [], last: null, lastT: 0, demo: false, flash: 0 }); renderPanel(); }
  let flyAuto = 0;
  function stepFly(dt) {
    stepParts(dt);
    fly.flash = Math.max(0, fly.flash - dt * 3); fly.lastT = Math.max(0, fly.lastT - dt);
    if (fly.stage === 'fly') {
      fly.x += M.flySpeed(fly.x) * dt;
      if (fly.demo) { flyAuto -= dt; const r = M.shoot(fly.x); if (flyAuto <= 0 && ['heart', 'mountain', 'haze'].includes(r.id) && !fly.photosRun[r.id] && r.q > 0.5) { snap(); flyAuto = 0.5; } }
      if (fly.x >= 1) endFly();
      updateFly();
    } else if (fly.stage === 'dl') {
      fly.dl += dt / 3;
      if (fly.dl >= 1) toClassify();
    } else if (fly.stage === 'classify' || fly.stage === 'done') fly.sweep += dt;
  }
  // ---- 畫：冥王星 ----
  function plutoDisk(cx, cy, R, lit) {
    const g2 = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    g2.addColorStop(0, lit ? '#f0d7b8' : '#3b3340'); g2.addColorStop(1, lit ? '#a87b5a' : '#120e18');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    if (!lit) return;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    ctx.fillStyle = 'rgba(60,28,22,.75)'; ctx.beginPath(); ctx.ellipse(cx - R * 0.55, cy + R * 0.35, R * 0.55, R * 0.28, -0.3, 0, 7); ctx.fill();   // 暗暗的「鯨魚」
    // 冰凍的心
    const hx = cx + R * 0.18, hy = cy + R * 0.12, hs = R * 0.42;
    ctx.fillStyle = 'rgba(255,250,240,.95)'; ctx.beginPath();
    ctx.moveTo(hx, hy + hs * 0.9);
    ctx.bezierCurveTo(hx - hs * 1.3, hy + hs * 0.1, hx - hs * 0.9, hy - hs * 0.9, hx - hs * 0.1, hy - hs * 0.45);
    ctx.bezierCurveTo(hx + hs * 0.6, hy - hs * 1.0, hx + hs * 1.25, hy - hs * 0.2, hx, hy + hs * 0.9);
    ctx.fill();
    const sh = ctx.createLinearGradient(cx - R * 0.2, cy, cx + R, cy); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.6, 'rgba(0,0,0,.25)'); sh.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
  }
  function drawFly() {
    space('#02040c', '#070b1c');
    screen();
    const m = Math.min(cw, ch), cx = cw / 2, cy = ch * 0.44, x = fly.stage === 'fly' ? fly.x : fly.stage === 'ready' ? -1 : 1;
    if (fly.stage === 'classify' || fly.stage === 'done') { drawOrbits(); world(); return; }
    const d = M.dist(x), R = m * 0.0433 / (d * d);
    if (fly.stage === 'dl') {
      plutoDisk(cx, cy, m * 0.2, true);
      const w = Math.min(cw * 0.7, 420), x0 = cx - w / 2, y0 = ch * 0.78;
      ctx.fillStyle = 'rgba(7,14,28,.8)'; ctx.beginPath(); ctx.roundRect(x0 - 12, y0 - 40, w + 24, 70, 14); ctx.fill();
      ctx.fillStyle = '#0b1626'; ctx.fillRect(x0, y0, w, 12); ctx.fillStyle = '#94dfe1'; ctx.fillRect(x0, y0, w * fly.dl, 12);
      world(); label(T(`📡 照片慢慢傳回地球……第 ${Math.min(15, Math.ceil(fly.dl * 15))} 個月`, `📡 Sending the photos home… month ${Math.min(15, Math.ceil(fly.dl * 15))}`), 0, wy(y0 - 18), { size: 14, color: '#cfe9ff' });
      return;
    }
    if (x < 0.12) {
      if (R > m * 1.1) {
        // 太近了：表面特寫，冰山一座一座飛過去
        const sky = ctx.createLinearGradient(0, 0, 0, ch); sky.addColorStop(0, '#050713'); sky.addColorStop(0.55, '#2a2135'); sky.addColorStop(1, '#d9b48f');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
        const off = (x + 0.12) * 9000;
        ctx.fillStyle = '#efe3d0'; ctx.beginPath(); ctx.moveTo(0, ch);
        for (let px = 0; px <= cw + 20; px += 10) { const u = (px + off) * 0.006; const tri = (v) => 1 - Math.abs(((v % 2) + 2) % 2 - 1) * 2, hgt = 0.12 + 0.22 * Math.max(0, tri(u * 0.5)) ** 2 * (0.6 + 0.4 * Math.abs(Math.sin(u * 0.37))) + 0.025 * Math.abs(tri(u * 2.3)); ctx.lineTo(px, ch * (0.86 - hgt)); }
        ctx.lineTo(cw, ch); ctx.fill();
        ctx.fillStyle = 'rgba(160,140,170,.45)'; ctx.beginPath(); ctx.moveTo(0, ch);
        for (let px = 0; px <= cw + 20; px += 10) { const u = (px + off * 1.6) * 0.004; ctx.lineTo(px, ch * (0.9 - 0.08 * Math.abs(Math.sin(u)))); }
        ctx.lineTo(cw, ch); ctx.fill();
      } else plutoDisk(cx, cy, R, true);
    } else {
      // 飛過去了：回頭看，太陽在冥王星後面，藍色的霧霾亮起來
      const glow = ctx.createRadialGradient(cx + R * 0.2, cy, R * 0.8, cx, cy, R * 2.4);
      glow.addColorStop(0, 'rgba(255,250,220,.0)'); glow.addColorStop(0.4, 'rgba(255,246,200,.18)'); glow.addColorStop(1, 'rgba(255,246,200,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 2.4, 0, 7); ctx.fill();
      const hz = ctx.createRadialGradient(cx, cy, R * 0.97, cx, cy, R * 1.16); hz.addColorStop(0, 'rgba(150,200,255,.95)'); hz.addColorStop(0.35, 'rgba(90,150,255,.6)'); hz.addColorStop(1, 'rgba(60,110,255,0)'); ctx.fillStyle = hz; ctx.beginPath(); ctx.arc(cx, cy, R * 1.16, 0, 7); ctx.fill();
      plutoDisk(cx, cy, R, false);
    }
    world();
    // 取景框
    screen();
    const fr = Math.min(cw, ch) * 0.36;
    const r0 = M.shoot(x), good = ['heart', 'mountain', 'haze'].includes(r0.id) && !(fly.photosRun || {})[r0.id];
    ctx.strokeStyle = fly.stage === 'fly' && good ? '#6dff9c' : 'rgba(255,255,255,.55)'; ctx.lineWidth = fly.stage === 'fly' && good ? 3.5 : 2;
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(cx + dx * fr, cy + dy * (fr - 22)); ctx.lineTo(cx + dx * fr, cy + dy * fr); ctx.lineTo(cx + dx * (fr - 22), cy + dy * fr); ctx.stroke(); }
    if (fly.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${fly.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    world();
    drawMiniMap(x);
    label(T('🛰️ 新視野號的相機', '🛰️ New Horizons camera'), 0, wy(18), { size: narrow ? 13.5 : 15 });
    if (fly.stage === 'fly' && good) label(T('📸 就是現在！', '📸 Now!'), 0, wy(cy + fr + 18), { size: 16, color: '#9dffbf' });
    if (fly.stage === 'fly') label(`${'📷'.repeat(M.FLY.SHOTS - fly.shots)}${'▫️'.repeat(fly.shots)}`, view.x0, wy(42), { size: 15, align: 'left' });
    if (fly.stage === 'fly' && Math.abs(x) < 0.12) label(T('🐢 慢動作', '🐢 Slow motion'), view.x0, wy(64), { size: 13, color: '#ffd9a8', align: 'left' });
    if (fly.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚀 開始飛掠」', 'Press “🚀 Fly past”'), 0, 30, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }

    drawParts();
  }
  /** 右下角的小地圖：太陽、冥王星、新視野號走的路和三個拍照的時機 */
  function drawMiniMap(x) {
    screen();
    const w = Math.min(cw * 0.46, 230), h = w * 0.42, x0 = cw - w - 10, y0 = ch - h - 10;
    ctx.fillStyle = 'rgba(7,14,28,.82)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 10); ctx.fill();
    const px = x0 + w / 2, py = y0 + h * 0.42, X = (u) => px + u * w * 0.44, Yp = py + h * 0.22;
    ctx.fillStyle = '#d8b28c'; ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(-1), Yp); ctx.lineTo(X(1), Yp); ctx.stroke();
    for (const S of M.SHOT) { ctx.strokeStyle = { heart: '#ff8fb0', mountain: '#e8f0ff', haze: '#6aa8ff' }[S.id]; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X(S.from), Yp); ctx.lineTo(X(S.to), Yp); ctx.stroke(); ctx.font = `12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(SHOT_TEXT[S.id][0], X((S.from + S.to) / 2), Yp + 13); }
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(X(clamp(x, -1, 1)), Yp, 5, 0, 7); ctx.fill();
    ctx.font = `700 11px ${FONT}`; ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'left'; ctx.fillText(T('☀️ 太陽在這邊', '☀️ Sun this way'), x0 + 6, y0 + 11);
    world();
  }
  /** 判斷的時候：太陽、海王星的軌道、冥王星的軌道和一大堆古柏帶的冰塊 */
  const KBO = Array.from({ length: 150 }, () => ({ a: rnd(6.28), r: rnd(0.9, 1.1), s: rnd(1.2, 2.8) }));
  function drawOrbits() {
    const m = Math.min(cw, ch), cx = cw * 0.5, cy = ch * 0.5, R = m * 0.36;
    const hl = fly.sweep;
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,211,77,.18)'; ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.fill();
    // 地球的軌道：乾乾淨淨
    ctx.strokeStyle = 'rgba(120,190,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R * 0.18, 0, 7); ctx.stroke();
    const ea = time * 0.9; ctx.fillStyle = '#5fb4f2'; ctx.beginPath(); ctx.arc(cx + Math.cos(ea) * R * 0.18, cy + Math.sin(ea) * R * 0.18, 4, 0, 7); ctx.fill();
    // 海王星
    ctx.strokeStyle = 'rgba(110,150,255,.55)'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.82, 0, 7); ctx.stroke();
    const na = time * 0.12; ctx.fillStyle = '#4b70dd'; ctx.beginPath(); ctx.arc(cx + Math.cos(na) * R * 0.82, cy + Math.sin(na) * R * 0.82, 7, 0, 7); ctx.fill();
    // 冥王星的軌道（橢圓，有一段跑進海王星裡面）
    ctx.strokeStyle = 'rgba(216,178,140,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx + R * 0.2, cy, R * 0.98, R * 0.9, 0, 0, 7); ctx.stroke();
    // 古柏帶的冰塊
    for (const k of KBO) { const a = k.a + time * 0.05; ctx.fillStyle = `rgba(205,215,235,${0.6 + 0.35 * Math.sin(hl * 3 + k.a * 5)})`; ctx.beginPath(); ctx.arc(cx + R * 0.2 + Math.cos(a) * R * 0.98 * k.r, cy + Math.sin(a) * R * 0.9 * k.r, k.s, 0, 7); ctx.fill(); }
    const pa = time * 0.08, plx = cx + R * 0.2 + Math.cos(pa) * R * 0.98, ply = cy + Math.sin(pa) * R * 0.9; ctx.fillStyle = '#e7c9a6'; ctx.beginPath(); ctx.arc(plx, ply, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(plx, ply, 11 + 2 * Math.sin(time * 5), 0, 7); ctx.stroke();
    world();
    const wx = (px) => (px - cam.ox) / cam.s;
    label(T('冥王星', 'Pluto'), wx(plx), wy(ply - 22), { size: 12.5, color: '#fff3d6' });
    label(T('海王星', 'Neptune'), wx(cx + Math.cos(na) * R * 0.82), wy(cy + Math.sin(na) * R * 0.82 + 18), { size: 11.5, color: '#9fb6ff' });
    label(T('太陽', 'Sun'), (cx - cam.ox) / cam.s, wy(cy + 24), { size: 12, color: '#ffd34d' });
    label(T('地球的路：乾乾淨淨', 'Earth’s path: all clear'), (cx - cam.ox) / cam.s, wy(cy - R * 0.18 - 14), { size: 11.5, color: '#9fd0ff' });
    label(T('冥王星的路：好多冰塊鄰居，還和海王星交叉', 'Pluto’s path: crowded with icy neighbours, and it crosses Neptune’s'), 0, wy(cy + R * 0.9 + 26), { size: narrow ? 11 : 12.5, color: '#f0d7b8' });
    label(T('🪐 冥王星是什麼？', '🪐 What is Pluto?'), 0, wy(18), { size: narrow ? 13.5 : 15 });
    drawParts();
  }

  // ---------- 版面 ----------
  function fixTalk() {
    const s = g.s, id = s.id;
    if (g.stage === 'ready') return L(READY[id]);
    if (g.stage === 'win') return g.demo ? T('看到了嗎？<b>先想好什麼時候會到</b>，再送出去。<b>換你試試看！</b>', 'See? <b>Work out when it will arrive</b> before you send it. <b>Your turn!</b>') : L(WIN[id]);
    if (g.stage === 'fail') { const key = s.result === 'late' ? (id === 'memory' ? 'memory' : 'hello') : s.result; return `${L(FAIL[s.result])} ${L(FIX[key] || FIX.hello)}${g.fresh === 'shout' ? T(' 真的航海家 2 號也曾經天線歪掉、聯絡不上。你拿到一張<b>紀錄卡</b>！', ' Real Voyager 2 once lost contact when its antenna turned away too. You got a <b>record card</b>!') : ''}`; }
    if (g.demo) return T('看隊長示範：<b>指令要走 1 天</b>，所以要算好它什麼時候到。', 'Watch the Captain: <b>commands take 1 day</b>, so work out when each one will arrive.');
    const open = M.open(s), inflight = s.cmds.filter((c) => !c.done), back = s.downs.filter((d) => !d.done);
    if (id === 'hello') {
      if (!s.cmds.length) return open ? T('坎培拉轉過來了！<b>快按「👋 說你好」</b>', 'Canberra is facing it! <b>Press “👋 Say hello” now</b>') : T('等地球轉一轉，<b>坎培拉的天線轉進綠色區</b>才送得出去。', 'Wait for the Earth to spin until <b>the Canberra dish is in the green zone</b>.');
      if (inflight.length) return T('你的「你好」正以<b>光速</b>飛過去……要飛<b>整整 1 天</b>！', 'Your “hello” is flying at <b>light speed</b>… and it takes <b>a whole day</b>!');
      return T('航海家收到了！它的回答正在飛回來，<b>再等 1 天</b>。', 'Voyager got it! Its answer is on the way back. <b>Another day to wait</b>.');
    }
    if (id === 'power') {
      const ro = M.runOut(s), Lv = lvNow();
      if (ro < Lv.goal && ro - s.y < M.PW.WARN) return T('<b>電快不夠了！</b>快關掉一台儀器！', '<b>Power is running out!</b> Switch an instrument off now!');
      if (s.y >= M.PW.BIG.from && !s.big) return T('2026 年 9 月：工程師想到一個方法，<b>一次換上三個省電零件</b>！按「💥 大爆炸」！', 'September 2026: the engineers found a way to <b>swap in three lower-power parts at once</b>! Press “💥 Big Bang”!');
      if (s.y < M.PW.SPIKE.y && M.PW.SPIKE.y - s.y < 0.5) return T('前面要<b>轉身</b>（滾轉）一下，那幾天要<b>多用 2 瓦</b>。電夠嗎？', 'A <b>roll</b> is coming up, and it needs <b>2 W extra</b> for a few days. Is there enough?');
      return T('電<b>一年少 4 瓦</b>。儀器開越久，📊 科學分數越多；可是碰到紅線就完了。', 'Power drops <b>4 W a year</b>. The longer instruments run, the more 📊 science you get, but touching the red line is game over.');
    }
    if (id === 'thruster') {
      const heat = s.cmds.find((c) => c.cmd === 'heat'), thr = s.cmds.filter((c) => c.cmd === 'thr');
      if (s.downs.some((d) => d.kind === 'cold' && d.done) && s.fixT === null) return T('<b>推進器太冷了！</b>加熱器要先暖一陣子。下一次綠燈<b>再送一次</b>「換推進器」！', '<b>The thrusters were too cold!</b> The heaters need time to warm them. <b>Send “Switch thrusters” again</b> at the next green light!');
      if (!heat) return T('先送<b>「🔥 打開加熱器」</b>！冷冰冰的推進器噴不動。', 'First send <b>“🔥 Heaters on”</b>! Frozen thrusters will not fire.');
      if (!thr.length) {
        const warmAt = heat.arrive + M.TH.WARM, arriveIfNow = s.t + M.LIGHT;
        if (open && arriveIfNow >= warmAt) return T('現在送「💨 換推進器」，<b>1 天後到的時候加熱器已經暖好了</b>！', 'If you send “💨 Switch thrusters” now, <b>the heaters will be warm when it arrives a day later</b>!');
        return T(`加熱器在 <b>${clockText(heat.arrive)}</b> 才會打開，還要暖大約半天。換推進器的指令要在那<b>之後才到</b>——想想什麼時候送？`, `The heaters only switch on at <b>${clockText(heat.arrive)}</b> and then need about half a day to warm up. “Switch thrusters” must arrive <b>after that</b>: when should you send it?`);
      }
      if (back.some((d) => d.kind === 'fixed')) return T('推進器噴了！好消息正在飛回來……', 'The thrusters fired! The good news is on its way back…');
      return T('指令在路上了。<b>看下面的時間軸</b>：它什麼時候到？那時候推進器暖了嗎？', 'The command is on its way. <b>Look at the timeline</b>: when does it arrive, and will the thrusters be warm by then?');
    }
    if (id === 'memory') {
      const peek = s.cmds.find((c) => c.cmd === 'peek');
      if (s.downs.some((d) => d.kind === 'garbled' && d.done) && s.fixT === null && !s.mapKnown) return T('<b>還是亂碼！</b>程式放到壞掉的地方了。先送「📋 讀記憶體」看看是哪一顆壞了！', '<b>Still gibberish!</b> Some code landed on the broken chip. Send “📋 Read out the memory” to see which one!');
      if (!peek && !s.mapKnown) return T('資料變成<b>一堆亂碼</b>！要怎麼知道哪一顆晶片壞了？先送<b>「📋 讀記憶體」</b>問問它。也可以先在下面排程式。', 'The data is <b>gibberish</b>! How can you find which chip broke? Send <b>“📋 Read out the memory”</b> to ask. You can start arranging the code below too.');
      if (!s.mapKnown) return T('問題正在飛過去……記憶體地圖要 <b>2 天</b>才回得來。先在下面<b>點空格</b>排好 5 段程式。', 'The question is flying out… the memory map takes <b>2 days</b> to come back. Meanwhile <b>tap empty cells</b> below to place the 5 pieces.');
      const bad = s.placed.some((c) => s.broken.includes(c));
      if (bad) return T('有程式放在<b>紅色壞掉的晶片</b>上！點它拿起來，換到別的空格。', 'Some code is sitting on the <b>broken red chip</b>! Tap it to pick it up and move it elsewhere.');
      if (s.placed.length < M.PIECES) return T('紅色的是壞掉的晶片。<b>點空格</b>把 5 段程式放好，避開紅色！', 'The red cells are the broken chip. <b>Tap empty cells</b> to place all 5 pieces, avoiding the red!');
      if (!s.cmds.some((c) => c.cmd === 'patch')) return open ? T('放好了！<b>快按「🧩 上傳」</b>！', 'All placed! <b>Press “🧩 Upload” now</b>!') : T('放好了！等坎培拉轉進綠色區就上傳。', 'All placed! Upload when Canberra turns into the green zone.');
      return T('新程式在路上……1 天到、再 1 天回來。', 'The new code is on its way… a day there and a day back.');
    }
    if (id === 'lost') {
      const left = M.earLeft(s);
      if (s.t < 2) return left < 0.12 ? T('<b>天線快下山了！</b>按「🔄 換下一座天線」！', '<b>The dish is about to set!</b> Press “🔄 Next dish”!') : T('每天都聽得到航海家。地球在轉，<b>綠色快走完時</b>換下一座天線接著聽！', 'Voyager can be heard every day. The Earth is spinning: <b>when the green runs out</b>, hand over to the next dish!');
      if (s.t < 4) {
        if (s.waited) return T('好，<b>先不送指令，繼續聽</b>。工程師也是這樣：先想清楚，不要急著亂按。記得換天線！', 'OK: <b>no commands for now, keep listening</b>. Real engineers do the same: think first and do not rush. Keep switching dishes!');
        return s.t < 3 ? T('<b>10 月 18 日：收不到訊號！</b>天線明明在聽……航海家出事了嗎？要送指令，還是<b>先等等、繼續聽</b>？', '<b>18 October: no signal!</b> The dish is listening… has something happened to Voyager? Send a command, or <b>wait and keep listening</b>?') : T('<b>10 月 19 日：又收不到！</b>已經一整天了。你要怎麼做？', '<b>19 October: still nothing!</b> A whole day now. What will you do?');
      }
      return T('<b>10 月 20 日：訊號回來了！</b>繼續聽，把它的消息收完！', '<b>20 October: the signal is back!</b> Keep listening and get the whole message!');
    }
    return '';
  }
  function flyTalk() {
    if (fly.stage === 'ready') return T('2015 年，<b>新視野號</b>要高速飛過冥王星，<b>只有一次機會</b>！記憶體只夠拍 <b>4 張</b>。看右下角的小地圖，在對的時候按<b>📸 拍照</b>：冰凍的心、冰山、藍色的天空。', 'In 2015 <b>New Horizons</b> races past Pluto, with <b>only one chance</b>! The memory holds just <b>4 photos</b>. Watch the little map at the bottom right and press <b>📸 Snap</b> at the right moments: the frozen heart, ice mountains and blue sky.');
    if (fly.stage === 'fly') {
      if (fly.last && fly.lastT > 0) return L(SHOT_TEXT[fly.last.id][2]);
      if (fly.x < -0.5) return T('冥王星還是<b>小小的一點</b>……等它變大！', 'Pluto is still <b>a tiny dot</b>… wait for it to grow!');
      if (fly.x < 0.07) return T('越來越近了！先拍<b>冰凍的心</b>，最近的時候拍<b>冰山</b>！', 'Closer and closer! Get the <b>frozen heart</b> first, then the <b>ice mountains</b> at closest approach!');
      return T('飛過去了！<b>回頭看</b>，太陽在冥王星後面——<b>藍色的天空</b>出現了！', 'We are past it! <b>Look back</b> with the Sun behind Pluto: the <b>blue sky</b> appears!');
    }
    if (fly.stage === 'review') {
      const miss = ['heart', 'mountain', 'haze'].filter((k) => !fly.photosRun[k]);
      if (!miss.length) return T('<b>三張都拍到了！</b>真的新視野號 2015 年 7 月 14 日飛過冥王星，身上還帶著發現冥王星的湯博的骨灰。', '<b>All three!</b> The real New Horizons flew past Pluto on 14 July 2015, carrying some ashes of Clyde Tombaugh, who discovered Pluto.');
      return T(`還少了 ${miss.map((k) => SHOT_TEXT[k][0]).join('')}。真的太空船只有一次機會，可是遊戲可以<b>再飛一次</b>！`, `Still missing ${miss.map((k) => SHOT_TEXT[k][0]).join('')}. A real spacecraft gets one chance, but in the game you can <b>fly again</b>!`);
    }
    if (fly.stage === 'dl') return T('新視野號離地球好遠，傳得好慢，照片花了<b>大約 15 個月</b>才全部傳回來！', 'New Horizons is so far away and sends so slowly that all the photos took <b>about 15 months</b> to come home!');
    if (fly.stage === 'classify') {
      if (fly.checked && !M.PLANET_RULES.every((k) => fly.answers[k] === M.PLUTO[k])) return T('有一個不對喔！<b>看看畫面</b>：冥王星的路上是不是有好多冰塊？它是圓的嗎？', 'One of those is not right! <b>Look at the picture</b>: are there lots of icy bodies on Pluto’s path? Is it round?');
      if (fly.checked) return fly.verdict === 'planet' ? T('三個條件<b>都要有</b>才是行星喔！冥王星少了一個……', 'A planet needs <b>all three</b>! Pluto is missing one…') : T('三個條件都對了！那冥王星是<b>行星</b>還是<b>矮行星</b>？', 'All three checked! So is Pluto a <b>planet</b> or a <b>dwarf planet</b>?');
      return T('2006 年，天文學家訂出<b>行星的三個條件</b>。用你拍的照片和畫面，一個一個檢查冥王星！', 'In 2006 astronomers set <b>three rules for a planet</b>. Use your photos and the picture to check Pluto, one rule at a time!');
    }
    return T('<b>冥王星是矮行星！</b>它繞太陽、也是圓的，可是軌道附近還有好多古柏帶的冰塊鄰居，沒有清乾淨。不過它一點都不無聊：有會流動的冰凍之心、冰山和藍色的天空！', '<b>Pluto is a dwarf planet!</b> It goes round the Sun and it is round, but its orbit is still crowded with icy Kuiper Belt neighbours. It is far from boring, though: a flowing frozen heart, ice mountains and a blue sky!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('真實紀錄卡', 'Real record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id), d = r.date.split('-'); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${g.fresh === r.id ? ' fresh' : ''}${g.showRec === r.id ? ' on' : ''}" aria-pressed="${g.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${d[0]}/${+d[1]}/${+d[2]}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${g.showRec ? `<p class="fact">${REC[g.showRec].ico} ${records.includes(g.showRec) ? L(REC[g.showRec].text) : T(`還沒拿到。${L(REC[g.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[g.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starRow = (n) => `<div class="starrow" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'on' : ''}">★</i>`).join('')}</div>`;
  function cmdButtons(s) {
    const Lv = lvNow();
    if (s.id === 'lost') return '';
    return `<div class="uplink" id="uplink"><i></i><span></span></div><div class="cmds">${Lv.cmds.map((c, i) => `<button type="button" class="cmd" data-cmd="${c}" ${g.demo ? 'disabled' : ''}><span class="big">${CMD[c][0]}</span>${L(CMD[c][1])}<small>${T(`按 ${i + 1}`, `key ${i + 1}`)}</small></button>`).join('')}</div>`;
  }
  function memHtml(s) {
    return `<div class="memgrid" id="mem" role="grid" aria-label="${T('航海家的記憶體', 'Voyager’s memory')}"></div><p class="memnote" id="memnote"></p>`;
  }
  function renderMem() {
    const box = $('#mem'); if (!box) return;
    const s = g.s;
    box.innerHTML = Array.from({ length: M.MEM_W * M.MEM_H }, (_, c) => {
      if (M.occupied(c)) return `<button type="button" class="occ" disabled aria-label="${T('別的程式', 'Other code')}"></button>`;
      const k = s.placed.indexOf(c), br = s.mapKnown && s.broken.includes(c);
      return `<button type="button" data-cell="${c}" class="${k >= 0 ? 'put' : ''}${br ? ' broken' : ''}" aria-label="${br ? T('壞掉的晶片', 'Broken chip') : T('空位', 'Empty')}${k >= 0 ? ` ${k + 1}` : ''}" ${g.demo ? 'disabled' : ''}>${k >= 0 ? k + 1 : br ? '✖' : ''}</button>`;
    }).join('');
    box.querySelectorAll('[data-cell]').forEach((b) => { b.onclick = () => placeCell(+b.dataset.cell); });
    const note = $('#memnote');
    if (note) note.innerHTML = T(`程式切成 <b>5 段</b>（放了 ${s.placed.length} 段）。最長的空位只有 ${M.longestRun()} 格，放不下一整段，所以要切開。${s.mapKnown ? '' : '還不知道哪一顆晶片壞了……'}`, `The code is split into <b>5 pieces</b> (${s.placed.length} placed). The longest gap is only ${M.longestRun()} cells, too short for the whole thing, so it has to be split. ${s.mapKnown ? '' : 'Nobody knows which chip is broken yet…'}`);
  }
  function renderLog() {
    const box = $('#log'); if (!box) return;
    box.innerHTML = g.log.map((l) => `<li class="${l.kind}">${l.html}</li>`).join('');
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id || (document.activeElement?.dataset?.cmd ? `cmd-${document.activeElement.dataset.cmd}` : '');
    $('.stage')?.classList.toggle('free', tab === 'fix' ? g.stage !== 'play' : fly.stage !== 'fly');
    if (tab === 'fix') {
      const s = g.s, top = unlockedLevel(), st = g.stage, lt = LEVEL_TEXT[s.id];
      let play = '';
      if (st === 'play') {
        if (s.id === 'power') {
          play = `<div class="inst" role="group" aria-label="${T('科學儀器', 'Science instruments')}">${M.INST.map((I) => `<button type="button" data-inst="${I.id}" class="${s.on[I.id] ? '' : 'off'}" ${!s.on[I.id] || g.demo ? 'disabled' : ''}><span class="big">${INST_TEXT[I.id][0]}</span><span>${s.on[I.id] ? T('關掉 ', 'Turn off ') : T('已關 ', 'Off: ')}${L(INST_TEXT[I.id][1])}<small>${L(INST_TEXT[I.id][2])}</small></span></button>`).join('')}</div>
            ${s.y >= M.PW.BIG.from && !s.big ? `<button type="button" class="cta bang" id="bang" ${g.demo ? 'disabled' : ''}>💥 ${T('大爆炸：換省電零件', 'Big Bang: low-power parts')}</button>` : ''}`;
        } else if (s.id === 'lost') {
          play = `<button type="button" class="cta ear" id="ear" ${g.demo ? 'disabled' : ''}>🔄 ${T('換下一座天線', 'Next dish')}</button>
            ${s.t >= 2 && s.t < 4 && !s.waited ? `<div class="decide"><p>❓ ${T('收不到訊號，你要怎麼做？', 'No signal. What will you do?')}</p><button type="button" class="cmd wait" id="wait" ${g.demo ? 'disabled' : ''}><span class="big">⏳</span>${T('先別送指令，繼續聽', 'No commands yet, keep listening')}</button><div class="cmds">${['revert', 'reboot'].map((c) => `<button type="button" class="cmd bad" data-cmd="${c}" ${g.demo ? 'disabled' : ''}><span class="big">${CMD[c][0]}</span>${L(CMD[c][1])}</button>`).join('')}</div></div>` : ''}`;
        } else play = cmdButtons(s) + (s.id === 'memory' ? memHtml(s) : '');
        play += `<p class="keys">${s.id === 'lost' ? T('鍵盤：空白鍵換天線', 'Keyboard: Space for next dish') : s.id === 'power' ? T('鍵盤：1～4 關儀器、B 大爆炸', 'Keyboard: 1–4 switch off, B for Big Bang') : T('鍵盤：1、2 送指令', 'Keyboard: 1, 2 to send')}</p>
          <ul class="log" id="log" aria-live="polite"></ul>`;
      }
      const res = st === 'win' ? `<div class="result"><div class="head"><span class="big">${lt.ico}</span><h3>${g.demo ? T('隊長示範完成', 'The Captain’s demo') : T('任務成功！', 'Mission accomplished!')}<small>${L(lt.name)}</small></h3></div>${g.demo ? '' : starRow(s.stars)}</div>` : '';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">▶ ${T('開始任務', 'Start the mission')}</button>${g.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${play}${res}
        ${st === 'win' ? (g.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : g.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次拿更多星星', 'Play again for more stars')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：新視野號飛掠冥王星 →', 'Next: New Horizons at Pluto →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('想好了，再試一次', 'Got it, try again')}</button>${g.fails >= 2 && !g.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${g.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><span class="st">${'★'.repeat(best[l.id] || 0)}</span></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startLevel());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(g.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('pluto'));
      $('#ear')?.addEventListener('click', () => earSwap());
      $('#wait')?.addEventListener('click', () => waitOn());
      $('#bang')?.addEventListener('click', () => bang());
      panel.querySelectorAll('[data-cmd]').forEach((b) => { b.id = `cmd-${b.dataset.cmd}`; b.onclick = () => sendCmd(b.dataset.cmd); });
      panel.querySelectorAll('[data-inst]').forEach((b) => { b.onclick = () => instOff(b.dataset.inst); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      renderMem(); renderLog();
      fixKey = ''; updateFix(true);
    } else {
      const st = fly.stage, run = fly.photosRun || {};
      const album = `<div class="album">${['heart', 'mountain', 'haze'].map((k) => `<div class="${(st === 'ready' ? fly.photos[k] : run[k]) ? 'got' : ''}"><span class="big">${SHOT_TEXT[k][0]}</span>${L(SHOT_TEXT[k][1])}</div>`).join('')}</div>`;
      const ok = M.PLANET_RULES.every((k) => fly.answers[k] === M.PLUTO[k]);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${flyTalk()}</p></div>
        ${st === 'ready' ? `<button class="cta" id="flygo" type="button">🚀 ${T('開始飛掠', 'Fly past Pluto')}</button>` : ''}
        ${st === 'fly' ? `<button class="cta snap" id="snap" type="button" ${fly.demo || fly.shots >= M.FLY.SHOTS ? 'disabled' : ''}>📸 ${T('拍照！', 'Snap!')}</button><div class="film" aria-label="${T(`還能拍 ${M.FLY.SHOTS - fly.shots} 張`, `${M.FLY.SHOTS - fly.shots} shots left`)}">${Array.from({ length: M.FLY.SHOTS }, (_, i) => `<i class="${i < M.FLY.SHOTS - fly.shots ? 'on' : ''}">📷</i>`).join('')}</div><p class="keys">${T('鍵盤：空白鍵拍照', 'Keyboard: Space to snap')}</p>` : ''}
        ${st === 'fly' || st === 'review' || st === 'ready' ? album : ''}
        ${st === 'review' ? `<button class="cta next" id="todl" type="button">${T('下一步：冥王星是行星嗎？ →', 'Next: is Pluto a planet? →')}</button><button class="ghost wide" id="flyagain" type="button">🔁 ${T('再飛一次', 'Fly again')}</button>` : ''}
        ${st === 'classify' || st === 'done' ? `<div class="rules">${M.PLANET_RULES.map((k, i) => { const a = fly.answers[k], cls = fly.checked ? (a === M.PLUTO[k] ? 'right' : 'wrong') : ''; return `<div class="rule ${cls}"><p>${i + 1}. ${L(RULE_TEXT[k][0])}<small>${L(RULE_TEXT[k][1])}</small></p><div class="yn"><button type="button" data-rule="${k}" data-yes="1" aria-pressed="${a === true}" ${st === 'done' ? 'disabled' : ''}>✓ ${T('有', 'Yes')}</button><button type="button" data-rule="${k}" data-yes="0" aria-pressed="${a === false}" ${st === 'done' ? 'disabled' : ''}>✗ ${T('沒有', 'No')}</button></div></div>`; }).join('')}</div>
          ${fly.checked && ok ? `<div class="verdict">${[['planet', '🪐', ['行星', 'Planet']], ['dwarf', '🧊', ['矮行星', 'Dwarf planet']]].map(([v, ico, t]) => `<button type="button" data-verdict="${v}" class="${fly.verdict === v ? (v === 'dwarf' ? 'right' : 'wrong') : ''}" ${st === 'done' ? 'disabled' : ''}><span class="big">${ico}</span>${L(t)}</button>`).join('')}</div>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🏅</span><span><b>${T('行星偵探', 'Planet detective')}</b><span>${T('拍到冥王星、也判斷出它是矮行星！', 'You photographed Pluto and worked out it is a dwarf planet!')}</span></span></div><button class="ghost" id="flyreset" type="button">⟲ ${T('再飛一次', 'Fly again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          ${['heart', 'mountain', 'haze'].map((k) => `<li class="${fly.photos[k] ? 'done' : ''}">${T('拍到', 'Photograph the ')}${L(SHOT_TEXT[k][1])} ${SHOT_TEXT[k][0]}</li>`).join('')}
          <li class="${flyDone.classified || st === 'done' ? 'done' : ''}">${T('用三個條件判斷冥王星是什麼', 'Use the three rules to decide what Pluto is')}</li>
        </ul>
        ${dexHtml()}`;
      $('#flygo')?.addEventListener('click', () => startFly());
      $('#snap')?.addEventListener('click', snap);
      $('#todl')?.addEventListener('click', toDownlink);
      $('#flyagain')?.addEventListener('click', () => { fly.stage = 'ready'; startFly(); });
      $('#flyreset')?.addEventListener('click', resetFly);
      panel.querySelectorAll('[data-rule]').forEach((b) => { b.onclick = () => answerRule(b.dataset.rule, b.dataset.yes === '1'); });
      panel.querySelectorAll('[data-verdict]').forEach((b) => { b.onclick = () => verdict(b.dataset.verdict); });
      updateFly(true);
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { g.showRec = g.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let fixKey = '', lastDecide = null;
  function updateFix(force = false) {
    if (tab !== 'fix' || !$('#talk')) return;
    const s = g.s, talk = fixTalk(), open = s.kind === 'day' && M.open(s);
    const urgent = s.id === 'lost' && g.stage === 'play' && M.earLeft(s) < 0.12;
    const decide = s.id === 'lost' && g.stage === 'play' && s.t >= 2 && s.t < 4 && !s.waited;
    if (lastDecide !== null && decide !== lastDecide && g.stage === 'play') { lastDecide = decide; renderPanel(); return; }
    lastDecide = decide;
    const bang2 = s.id === 'power' && g.stage === 'play' && s.y >= M.PW.BIG.from && !s.big && !$('#bang');
    if (bang2) { renderPanel(); return; }
    const key = `${talk}|${open}|${urgent}|${g.stage}|${s.placed?.length}|${s.mapKnown}`;
    if (!force && key === fixKey) return; fixKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    document.querySelectorAll('.cmd[data-cmd]').forEach((b) => b.classList.toggle('open', open && !g.demo));
    $('#ear')?.classList.toggle('urgent', urgent && !g.demo);
    const up = $('#uplink');
    if (up) { up.classList.toggle('on', open); up.querySelector('span').innerHTML = open ? T('<b>坎培拉對準了！</b>現在送得出去', '<b>Canberra is lined up!</b> Commands can go now') : T(`坎培拉還沒轉過來（大約 <b>${Math.round(M.untilOpen(s) * 24)} 小時</b>後）`, `Canberra is not facing it yet (about <b>${Math.round(M.untilOpen(s) * 24)} hours</b>)`); }
    canvas?.setAttribute('aria-label', s.kind === 'year' ? T(`${Math.floor(s.y)} 年，多出來的電 ${M.spare(s).toFixed(1)} 瓦。`, `Year ${Math.floor(s.y)}, spare power ${M.spare(s).toFixed(1)} W.`) : T(`地球和航海家 1 號，中間的訊號要走 1 天。現在是${clockText(s.t)}，坎培拉${open ? '對準了' : '還沒對準'}。`, `Earth and Voyager 1, with signals taking 1 day between them. It is ${clockText(s.t)} and Canberra is ${open ? 'lined up' : 'not lined up'}.`));
  }
  let flyKey = '';
  function updateFly(force = false) {
    if (tab !== 'pluto' || !$('#talk')) return;
    const talk = flyTalk(), r = M.shoot(fly.x), good = fly.stage === 'fly' && ['heart', 'mountain', 'haze'].includes(r.id) && !(fly.photosRun || {})[r.id];
    const key = `${talk}|${good}|${fly.stage}`;
    if (!force && key === flyKey) return; flyKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#snap')?.classList.toggle('alert', good);
    canvas?.setAttribute('aria-label', T('新視野號的相機看到的冥王星，右下角是飛行路線的小地圖。', 'Pluto through New Horizons’ camera, with a little map of the flight path at the bottom right.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (g.stage === 'play') resetLevel();
    if (fly.stage === 'fly') { fly.stage = 'ready'; }
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · SP.23 · ${T('送出訊息，回家，等兩天', 'Send it, go home, wait two days')}</p>
          <h1>${T('<em>一光日</em>外的修理工', 'The repair crew <em>one light-day</em> away')}</h1>
          <p class="sub">${T('航海家 1 號飛了快五十年，遠到連光都要走一整天。你送出的每一個指令，都要 1 天才到、再 1 天才聽到回音！', 'Voyager 1 has flown for almost fifty years and is so far away that light takes a whole day. Every command you send takes a day to arrive and another day before you hear back!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="fix" aria-selected="${tab === 'fix'}"><span class="n">1</span><span class="t"><span class="ti">🛰️ </span>${T('一光日外的修理工', 'Repairs a light-day away')}<small>${T('預先想好再送出', 'Plan ahead, then send')}</small></span></button>
          <button type="button" role="tab" data-tab="pluto" aria-selected="${tab === 'pluto'}"><span class="n">2</span><span class="t"><span class="ti">📸 </span>${T('飛掠冥王星', 'Pluto flyby')}<small>${T('只有一次機會', 'Only one chance')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('任務控制中心', 'Mission control')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('一光日的三個祕密', 'Three secrets of a light-day')}</h2>
          <div class="steps">
            <article><div class="ico">⚡</div><h3>${T('一光日有多遠', 'How far is a light-day')}</h3><p>${T('光一秒可以繞地球大約 7 圈半，到月球只要 1.3 秒、到太陽 8 分多鐘。航海家 1 號在 2026 年 11 月 18 日離地球大約 259 億公里，光要走一整天：跟它說「你好」，要等兩天才聽到回答。', 'In one second light could go round the Earth about 7½ times; it reaches the Moon in 1.3 seconds and the Sun in just over 8 minutes. On 18 November 2026 Voyager 1 was about 25.9 billion km away, a whole day for light: say “hello” and you wait two days for the answer.')}</p></article>
            <article><div class="ico">🔋</div><h3>${T('一年少 4 瓦的核電池', 'A battery that loses 4 W a year')}</h3><p>${T('太陽太遠了，太陽能板沒有用。航海家靠三顆核電池：鈽慢慢衰變會發熱，再把熱變成電。電每年少大約 4 瓦，工程師只好一台一台關掉儀器，現在只剩量磁場和電漿波的兩台。', 'The Sun is too far away for solar panels. Voyager runs on three nuclear batteries: plutonium slowly decays and gives off heat, which is turned into electricity. The power drops by about 4 W a year, so engineers switch instruments off one by one. Now just two are left, measuring magnetic fields and plasma waves.')}</p></article>
            <article><div class="ico">❤️</div><h3>${T('冥王星的冰凍之心（SP.23）', 'Pluto’s frozen heart (SP.23)')}</h3><p>${T('冥王星 2006 年變成矮行星，可是一點都不無聊！新視野號 2015 年飛過，看到一顆巨大的愛心：那是一片會慢慢流動的氮冰平原，旁邊還有水冰做的高山，和藍色的天空。', 'Pluto became a dwarf planet in 2006, but it is anything but boring! When New Horizons flew past in 2015 it saw a giant heart: a plain of nitrogen ice that slowly flows, with mountains of water ice beside it and a blue sky above.')} <a href="https://play.kidsci.app/ep/s23/">${T('聽 SP.23', 'Listen to SP.23')}</a></p></article>
          </div>
          <p class="more">${T('航海家 1 號還帶著一張鍍金的唱片，上面有 55 種語言的問候（包括國語、粵語和閩南語）、音樂、海浪和鯨魚的聲音。就算電用完了，它也會帶著唱片在銀河裡飛好幾萬年。如果你能放一個聲音進去，你會放什麼？', 'Voyager 1 also carries a gold-plated record with greetings in 55 languages (including Mandarin, Cantonese and Hokkien), music, and the sounds of waves and whales. Even after its power runs out, it will carry the record through the galaxy for tens of thousands of years. If you could add one sound, what would it be?')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這兩集：航海家 1 號怎麼飛到一光日、拍過哪些驚奇的照片、工程師怎麼從幾百億公里外修好它；還有 SP.23〈冥王星的復仇：我才不是死掉的石頭！〉，聽冥王星為什麼變成矮行星、新視野號看到了什麼。', 'This experiment game goes with two episodes of Science Good Listen: how Voyager 1 reached a light-day, the amazing pictures it took and how engineers fix it from billions of kilometres away; and SP.23, “Pluto’s revenge: I am not a dead rock!”, about why Pluto became a dwarf planet and what New Horizons saw.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的行星島聽故事', 'Listen on Planet Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/s23/">${T('SP.23 冥王星的復仇', 'SP.23 Pluto’s revenge')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}<li><a href="https://play.kidsci.app/ep/s23/">${T('科學好好聽 SP.23：冥王星的復仇', 'Science Good Listen SP.23: Pluto’s revenge')}</a></li></ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); fixKey = ''; flyKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = () => {
      if (tab === 'fix') { if (g.stage === 'ready') startLevel(); else if (g.stage === 'play' && g.s.id === 'lost') earSwap(); }
      else if (fly.stage === 'ready') startFly(); else if (fly.stage === 'fly') snap();
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, input, [role=tab], .switch, [data-lv], [data-rec], .memgrid, .rules, .verdict') && !onBody) return;
    if (tab === 'fix') {
      const s = g.s;
      if (g.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startLevel(); e.preventDefault(); return; }
      if (g.stage !== 'play' || g.demo) return;
      if (s.id === 'lost' && e.key === ' ') { earSwap(); e.preventDefault(); return; }
      if (s.id === 'power') { const k = +e.key; if (k >= 1 && k <= 4) { instOff(M.INST[k - 1].id); e.preventDefault(); } else if (e.key === 'b' || e.key === 'B') { bang(); e.preventDefault(); } return; }
      const k = +e.key, cmds = lvNow().cmds; if (s.id !== 'lost' && k >= 1 && k <= cmds.length) { sendCmd(cmds[k - 1]); e.preventDefault(); }
    } else if ((e.key === ' ' || e.key === 'Enter') && onBody) {
      if (fly.stage === 'fly') { snap(); e.preventDefault(); } else if (fly.stage === 'ready') { startFly(); e.preventDefault(); }
    } else if (e.key === ' ' && fly.stage === 'fly' && !(t.closest && t.closest('button'))) { snap(); e.preventDefault(); }
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'fix') { stepFix(dt); drawFix(); } else { stepFly(dt); drawFly(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { g.lv = unlockedLevel(); g.s = M.start(g.lv); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__lightday = { g, fly, M, startLevel, selectLevel, retry, demo, sendCmd, placeCell, earSwap, waitOn, instOff, bang, setTab, startFly, snap, toDownlink, toClassify, answerRule, verdict, resetFly, play(i) { if (i !== undefined) { g.lv = i; } resetLevel(); g.auto = true; startLevel(); }, flyDemo() { fly.stage = 'ready'; startFly(true); }, get records() { return records; }, get cleared() { return cleared; }, get best() { return best; }, set lang(v) { lang = v; render(); } };
})();
