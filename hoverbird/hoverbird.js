'use strict';
// 當一天蜂鳥——懸停吸花蜜、記住花什麼時候補好、趕走對手、天黑前存夠能量再蟄伏（活在餓死邊緣），
// 再戴上「蜂鳥眼睛」找出人眼看不出來的顏色（看見看不見的顏色）。規則和數字來自 hoverbird-model.js。
(() => {
  const C = window.CONFIG, M = window.HoverbirdModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hover';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const hyp = (x, y) => Math.sqrt(x * x + y * y);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mixHex = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return `#${A.map((v, i) => Math.round(mix(v, B[i], clamp(t, 0, 1))).toString(16).padStart(2, '0')).join('')}`; };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    sip: { ico: '🌺', name: ['第一口花蜜', 'First sip'], short: ['花蜜', 'Nectar'] },
    refill: { ico: '⏳', name: ['花蜜會補回來', 'Flowers refill'], short: ['補花蜜', 'Refill'] },
    night: { ico: '🌙', name: ['天黑要蟄伏', 'Torpor at night'], short: ['蟄伏', 'Torpor'] },
    rival: { ico: '⚔️', name: ['起風了，還有對手', 'Wind and a rival'], short: ['搶地盤', 'Rival'] },
    andes: { ico: '🏔️', name: ['安地斯高山的寒夜', 'A freezing Andes night'], short: ['高山寒夜', 'Andes'] },
  };
  const READY = {
    sip: ['你是一隻蜂鳥，肚子好餓！<b>點一朵花</b>（或用手指拖著蜂鳥）飛過去，把嘴巴伸進花裡、<b>停穩</b>，就能吸到花蜜。能量存到 <b>★ 線</b>就過關！', 'You are a hungry hummingbird! <b>Tap a flower</b> (or drag the bird with your finger) to fly there. Put your beak in the flower and <b>hold still</b> to sip nectar. Fill your energy up to the <b>★ line</b> to win!'],
    refill: ['這些花很小，一下就吸光了。吸光的花要<b>等一下才會補回來</b>（看花旁邊的小時鐘）。等待的時候，<b>停在樹枝上休息</b>比在空中懸停省力！', 'These flowers are small and empty fast. An emptied flower <b>takes a while to refill</b> (watch the little clock beside it). While you wait, <b>rest on the branch</b>: it uses much less energy than hovering!'],
    night: ['這次要過夜！天黑前把能量存到 <b>🌙 月亮線</b>以上。<b>黃昏</b>一到就飛回樹枝，按 <b>💤 蟄伏</b>：體溫和心跳降下來，才撐得過夜晚。', 'This time you must survive the night! Store energy above the <b>🌙 moon line</b> before dark. When <b>dusk</b> comes, fly back to the branch and press <b>💤 Torpor</b> so your temperature and heartbeat drop. That is how you last the night.'],
    rival: ['<b>起風了</b>，會把你吹離花朵：手指要往<b>風吹來的方向</b>多擺一點。還有<b>別的蜂鳥</b>來偷喝你的花，<b>飛過去碰牠</b>就能把牠趕走！', 'The <b>wind</b> is blowing you away from the flowers: lean your finger a little <b>into the wind</b>. And <b>another hummingbird</b> is sneaking in to drink your flowers. <b>Fly into it</b> to chase it away!'],
    andes: ['最後一關：<b>南美洲安地斯高山</b>。風很大、花很少、還有對手，晚上冷到結霜，要存更多能量（<b>月亮線比較高</b>）。天黑前存夠，再蟄伏！', 'Last level: the <b>high Andes of South America</b>. Strong wind, few flowers, a rival, and a night so cold it freezes, so you need more energy (<b>the moon line is higher</b>). Store enough before dark, then go into torpor!'],
  };
  const FAIL = {
    starve: ['<b>沒力氣了！</b>懸停非常耗能量，蜂鳥一直活在餓死的邊緣。', '<b>Out of energy!</b> Hovering burns energy so fast that hummingbirds always live on the edge of starving.'],
    time: ['<b>太陽下山了，還沒吃飽！</b>', '<b>The sun went down before you were full!</b>'],
    dark: ['<b>天黑了還在外面飛！</b>看不見花，也找不到樹枝。', '<b>It got dark while you were still flying!</b> You cannot see the flowers or find the branch.'],
    awake: ['<b>沒有蟄伏，一個晚上就把能量燒光了！</b>心跳還是那麼快，身體還要保持溫暖，太耗能量。', '<b>Without torpor, the night burned up all your energy!</b> Your heart kept racing and your body stayed warm, which costs far too much.'],
    cold: ['<b>存的能量不夠過夜……</b>蟄伏很省，可是晚上還是要用掉一些。', '<b>Not enough energy for the night…</b> Torpor saves a lot, but the night still uses some.'],
  };
  const FIX = {
    starve: ['改進：一吸完就飛去<b>下一朵還有花蜜的花</b>；花都空了，就<b>停在樹枝上休息</b>。', 'Fix: when a flower is empty, fly to the <b>next one with nectar</b>. If all are empty, <b>rest on the branch</b>.'],
    time: ['改進：別在空的花前面等，去<b>花蜜還滿的</b>那一朵；記住哪朵快補好了。', 'Fix: do not wait at an empty flower. Go to one that is <b>still full</b> and remember which will refill next.'],
    dark: ['改進：畫面變橘色就是<b>黃昏</b>，馬上飛回<b>樹枝</b>按 💤。', 'Fix: when the sky turns orange it is <b>dusk</b>. Fly straight back to the <b>branch</b> and press 💤.'],
    awake: ['改進：停好在樹枝上之後，記得按 <b>💤 蟄伏</b>。', 'Fix: once you are on the branch, remember to press <b>💤 Torpor</b>.'],
    cold: ['改進：天黑前多吸幾朵，能量要在 <b>🌙 月亮線</b>以上再回樹枝。', 'Fix: sip more flowers before dark, and only head to the branch once your energy is above the <b>🌙 moon line</b>.'],
  };
  const WIN = {
    sip: ['<b>吃飽了！</b>你停在空中的本領，靠的是翅膀畫<b>橫的 8 字形</b>：往前拍、往回拍都有升力，所以能停住，還能倒退飛。', '<b>Full!</b> Your hovering trick comes from wings that trace a <b>sideways figure 8</b>: both the forward and the backward stroke make lift, so you can hold still and even fly backwards.'],
    refill: ['<b>過關！</b>真的蜂鳥也會記住每朵花什麼時候補好，算好時間再回去。', '<b>Cleared!</b> Real hummingbirds also remember when each flower will refill and come back at the right time.'],
    night: ['<b>天亮了，你活下來了！</b>蟄伏的時候體溫和心跳都降下來，省下一大半能量。', '<b>Morning, and you made it!</b> In torpor your temperature and heartbeat dropped and you saved most of your energy.'],
    rival: ['<b>守住地盤，也撐過夜晚了！</b>最後一關：安地斯高山的寒夜。', '<b>You defended your flowers and got through the night!</b> Last level: a freezing night in the Andes.'],
    andes: ['<b>你撐過安地斯的寒夜了！</b>真的安地斯蜂鳥蟄伏時，體溫可以降到大約 3.3°C，差不多跟冰箱裡一樣冷。', '<b>You survived the Andes night!</b> Real Andean hummingbirds in torpor can let their body temperature fall to about 3.3 °C, about as cold as a fridge.'],
  };
  const REC = {
    hungry: { ico: '🍯', name: ['活在餓死邊緣', 'Life on the edge'], text: ['蜂鳥的心跳最快每分鐘大約 1,200 下，翅膀每秒可以拍到 80 次左右（依種類不同），能量燒得超快。一天喝下的花蜜比自己的體重還多，有的資料說 1.5 倍、有的說 2 倍。', 'A hummingbird’s heart can beat up to about 1,200 times a minute and its wings up to about 80 times a second (depending on the species), so it burns energy incredibly fast. In a day it drinks more nectar than its own body weight: some sources say 1.5 times, some twice.'], how: ['失敗一次', 'Fail once'] },
    refill: { ico: '🌸', name: ['記得花什麼時候補好', 'Remembers refill times'], text: ['2006 年，科學家在加拿大洛磯山脈給野生棕煌蜂鳥 8 朵假花：4 朵吸光後 10 分鐘補糖水、4 朵 20 分鐘才補。蜂鳥回來的時間跟著變，記得每朵花多久會補好！', 'In 2006, scientists in the Canadian Rockies gave wild rufous hummingbirds 8 fake flowers: 4 refilled 10 minutes after being emptied and 4 after 20 minutes. The birds timed their returns to match, remembering how long each flower took!'], how: ['過第 2 關', 'Clear level 2'] },
    torpor: { ico: '🌙', name: ['晚上蟄伏', 'Night torpor'], text: ['晚上蜂鳥會進入蟄伏：體溫降下來、心跳變得很慢，像關掉大部分的電燈。研究估計可以省下六到九成以上的能量。', 'At night hummingbirds go into torpor: their temperature drops and their heart slows right down, like switching off most of the lights. Studies estimate it saves 60% to more than 90% of their energy.'], how: ['過第 3 關', 'Clear level 3'] },
    dive: { ico: '🎵', name: ['尾羽唱歌', 'Singing tail feathers'], text: ['安娜蜂鳥的公鳥會飛得高高的再俯衝下來，在最低點把尾羽張開一下，風讓最外面的尾羽抖動，發出「啾！」的一聲（2008 年加州大學柏克萊分校的研究）。用來追求母鳥，也用來嚇跑對手。', 'A male Anna’s hummingbird climbs high and dives, and at the bottom it flicks open its tail: the air makes the outer tail feathers flutter and “chirp!” (UC Berkeley research, 2008). The dive is for impressing females and for scaring off rivals.'], how: ['趕走對手一次', 'Chase off a rival'] },
    andes: { ico: '🏔️', name: ['安地斯寒夜', 'Andes night'], text: ['安地斯高山上的蜂鳥，晚上蟄伏時體溫降得很低：黑金屬尾蜂鳥（black metaltail）可以降到大約 3.3°C。蟄伏了 12 小時的蜂鳥，一個晚上體重只掉了大約 2%。', 'Hummingbirds high in the Andes let their temperature fall very low in torpor: the black metaltail can drop to about 3.3 °C. Birds that stayed in torpor for 12 hours lost only about 2% of their weight overnight.'], how: ['過第 5 關', 'Clear level 5'] },
    uv: { ico: '🌈', name: ['看見非光譜色', 'Nonspectral colours'], text: ['2020 年，科學家在美國科羅拉多的高山草原，發現野生寬尾蜂鳥分得出紫外線＋綠、紫外線＋紅、紫外線＋黃這些彩虹裡沒有的顏色。他們估計大約三成的羽毛顏色和三成五的植物顏色，在蜂鳥眼裡是這種顏色。', 'In 2020, in a Colorado mountain meadow, scientists found that wild broad-tailed hummingbirds can tell apart colours that are not in the rainbow, such as ultraviolet + green, ultraviolet + red and ultraviolet + yellow. They estimated that about 30% of feather colours and 35% of plant colours look like this to hummingbirds.'], how: ['完成第 2 個玩法', 'Finish game 2'] },
  };
  const COLOR_NAME = { off: ['暗的', 'dark'], uv: ['紫外線', 'ultraviolet'], green: ['綠色', 'green'], uvgreen: ['紫外線＋綠', 'ultraviolet + green'], red: ['紅色', 'red'], uvred: ['紫外線＋紅', 'ultraviolet + red'], yellow: ['黃色', 'yellow'], uvyellow: ['紫外線＋黃', 'ultraviolet + yellow'] };
  const ROUND_TEXT = {
    uv: { ico: '🟣', name: ['看見紫外線', 'See ultraviolet'], ready: ['人的眼睛有 <b>3 種</b>感光的「顏色細胞」，蜂鳥有 <b>4 種</b>，多的那一種看得到<b>紫外線</b>！這些燈管在你眼裡都是暗的。<b>拖著「蜂鳥眼睛」圓圈</b>看看，找出亮著紫外線的 3 盞，點一下，那裡是糖水。', 'People have <b>3 kinds</b> of colour cells in their eyes; hummingbirds have <b>4</b>, and the extra one sees <b>ultraviolet</b>! To you, all these lights look dark. <b>Drag the “hummingbird eyes” circle</b> around, find the 3 lights shining ultraviolet and tap them: that is where the sugar water is.'] },
    uvgreen: { ico: '🟢', name: ['紫外線＋綠', 'Ultraviolet + green'], ready: ['2020 年，科學家在美國科羅拉多的高山草原做了這個實驗：一盞<b>綠色</b>、一盞<b>紫外線＋綠色</b>。在人眼裡一模一樣，野生的寬尾蜂鳥卻分得出來！找出 3 盞<b>紫外線＋綠</b>。', 'In 2020, scientists did this experiment in a Colorado mountain meadow: one light <b>green</b>, one <b>ultraviolet + green</b>. They look exactly the same to people, but wild broad-tailed hummingbirds could tell them apart! Find the 3 <b>ultraviolet + green</b> lights.'] },
    mix: { ico: '🔴', name: ['混在一起', 'All mixed up'], ready: ['這次顏色混在一起，而且每找到一盞，燈管就會<b>換位置</b>，只能靠顏色！找出 3 盞<b>紫外線＋紅</b>：不是紅色，也不是只有紫外線。', 'This time the colours are mixed, and every time you find one the lights <b>swap places</b>, so only colour can help you! Find the 3 <b>ultraviolet + red</b> lights: not plain red, and not ultraviolet alone.'] },
  };
  const SECRET = [
    ['🌀', ['翅膀畫 8 字形', 'Wings draw a figure 8'], ['蜂鳥懸停時，翅膀尖畫出橫躺的 8 字形，往前拍、往回拍都有升力。2005 年的高速攝影量到：往下（往前）拍撐起大約 75% 的體重、往回拍大約 25%。所以牠能停在空中、垂直起降，還能倒退飛。', 'When a hummingbird hovers, its wingtips trace a sideways figure 8 and both the forward and the backward stroke make lift. High-speed filming in 2005 measured about 75% of the weight held up on the downstroke and about 25% on the upstroke. That is how it can hang in mid-air, take off straight up and even fly backwards.']],
    ['🔥', ['活在餓死邊緣', 'Life on the edge'], ['懸停超級耗能量：蜂鳥心跳最快每分鐘大約 1,200 下，一天要喝下比自己體重還多的花蜜，還要記住每朵花什麼時候補好。到了晚上，牠們會「蟄伏」，讓體溫和心跳降下來，才撐得到天亮。', 'Hovering costs a huge amount of energy: a hummingbird’s heart can beat about 1,200 times a minute, it drinks more than its own weight in nectar each day and remembers when every flower will refill. At night it goes into “torpor”, letting its temperature and heartbeat drop, so it can last until morning.']],
    ['🌈', ['眼裡多一種顏色', 'One more colour'], ['人的眼睛有 3 種感光的視錐細胞，鳥有 4 種，多的那種看得到紫外線。所以蜂鳥看得到「紫外線＋綠」這種彩虹裡沒有的「非光譜色」。人只有一種非光譜色：紫色（紅＋藍）。', 'People have 3 kinds of colour-sensing cone cells; birds have 4, and the extra kind sees ultraviolet. So hummingbirds see “nonspectral” colours that are not in the rainbow, such as ultraviolet + green. People have only one nonspectral colour: purple (red + blue).']],
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-hoverbird-records', []).filter((k) => REC[k]);
  let best = load('kidsci-hoverbird-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let uvDone = load('kidsci-hoverbird-uv', []).filter((k) => M.ROUNDS.some((r) => r.id === k));
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared().length ? Math.max(...cleared()) + 1 : 0);
  const hs = { lv: 0, s: M.start(0), stage: 'ready', tgt: { x: M.PERCH.x, y: M.PERCH.y }, keys: { x: 0, y: 0 }, drag: false, finger: null, wantTorpor: false, tries: 1, fails: 0, demo: false, auto: false, endT: 0, face: 1, backShown: false, fresh: null, showRec: null, acc: 0, note: '', noteT: 0, sipT: 0, flyT: 0, stars: 0, heart: 0 };
  const uv = { r: 0, stage: 'ready', time: 0, found: 0, items: [], lens: { x: 0, y: 40 }, bird: { x: -250, y: -120, tx: -250, ty: -120, go: -1, t: 0, face: 1 }, note: '', noteT: 0, focus: 0, drag: null, wrongs: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); hs.fresh = id; save('kidsci-hoverbird-records', records);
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
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小
  // 世界座標：x 往右、y 往下
  const VIEW = { hover: { x0: -340, x1: 320, y0: -212, y1: 250 }, uv: { x0: -300, x1: 300, y0: -205, y1: 205 } };
  const view = { ...VIEW.hover };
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
  /** 飄出來的字：一樣的字只留一個（重新飄），不一樣的字往下錯開，不會疊在一起。 */
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    for (const el of [...box.children]) if (el.textContent === text) el.remove();
    const left = clamp(sx(x), 90, cw - 90), now = performance.now();
    // 舊的字會一邊往上飄，用「現在大概在哪」來算；水平靠近、垂直不到 52px 就換個位置
    const used = [...box.children].map((el) => ({ y0: parseFloat(el.style.top), y: parseFloat(el.style.top) - 105 * Math.min(1, (now - +el.dataset.t0) / 1500), x: parseFloat(el.style.left) }));
    // 在舊字下面：只要離舊字現在的位置 52px；在舊字上面：舊字會往上飄追上來，要離它的起點 160px 以上
    const clash = (tp) => used.some((u) => Math.abs(left - u.x) < 320 && (tp >= u.y ? tp - u.y < 52 : u.y0 - tp < 160));
    let top = clamp(sy(y), 70, ch - 40);
    if (clash(top)) {
      let found = false;
      for (let k = 1; k < 10 && !found; k++) for (const d of [k * 52, -k * 52]) { const tp = top + d; if (tp >= 70 && tp <= ch - 40 && !clash(tp)) { top = tp; found = true; break; } }
      if (!found) { box.firstElementChild?.remove(); top = clamp(sy(y), 70, ch - 40); }
    }
    const el = document.createElement('span'); el.dataset.t0 = String(now);
    el.textContent = text; el.style.left = `${left}px`; el.style.top = `${top}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.55, r: rnd(0.6, 1.7), w: rnd(6.28) }));
  function skyFill(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function stars(alpha) {
    if (alpha <= 0.01) return;
    screen();
    for (const s of STARS) { ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }
  function clouds(list, speed, alpha = 0.8) {
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    for (const [x, y, w] of list) { const cx = ((x + time * speed + 1600) % 1600) - 800; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 5, 0.7], [0.5, 4, 0.75]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 11 * k, 0, 0, 7); ctx.fill(); } }
  }

  // ---------- 粒子：花蜜亮點、彩帶、Zzz、雪花 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'drop') p.vy += 300 * dt;
      else if (p.kind === 'sparkle') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'sparkle') { ctx.fillStyle = p.col || `rgba(255,226,120,${a})`; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(200,236,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'z') { ctx.globalAlpha = Math.min(1, a * 1.5); ctx.fillStyle = '#d8e6ff'; ctx.font = `800 ${p.r}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('z', p.x, p.y); ctx.globalAlpha = 1; }
      else if (p.kind === 'snow') { ctx.fillStyle = `rgba(255,255,255,${0.8 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#c58bff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }

  // ---------- 畫蜂鳥 ----------
  const PLAYER = { back: '#26b36b', back2: '#0f7a52', belly: '#eef6ea', throat: ['#ff2d6f', '#ff9a3d', '#b31a5a'], tail: '#1c6a4a' };
  const RIVAL = { back: '#d9772b', back2: '#9e4a14', belly: '#fbe6cf', throat: ['#ff7a1a', '#ffe14d', '#c2410c'], tail: '#9e4a14' };
  /** (x, y) 是嘴巴尖端；face 1 朝右、-1 朝左。o：perched、torpor、col、scale、flap（拍翅的相位）、trail（畫 8 字形）。 */
  function drawBird(x, y, face, o = {}) {
    const col = o.col || PLAYER, sc = o.scale || 1, tor = o.torpor ? 1 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(face * sc, sc);
    if (o.angle) ctx.rotate(o.angle);
    const perched = !!o.perched, puffy = 1 + tor * 0.3;
    const bx = -35, by = 6, tilt = perched ? 0.25 : 0.6;
    // 8 字形的翅膀軌跡
    if (o.trail && !perched) {
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 3]); ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const a = (k / 40) * Math.PI * 2; const px = -33 + 24 * Math.sin(a), py = -12 + 7 * Math.sin(2 * a); if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    // 尾巴
    ctx.fillStyle = col.tail;
    ctx.save(); ctx.translate(bx - 9, by + 7); ctx.rotate(tilt + 0.25);
    for (const d of [-0.28, 0, 0.28]) { ctx.save(); ctx.rotate(d); ctx.beginPath(); ctx.moveTo(0, -2.5); ctx.lineTo(-19, -3.5); ctx.lineTo(-21, 0); ctx.lineTo(-19, 3.5); ctx.lineTo(0, 2.5); ctx.fill(); ctx.restore(); }
    ctx.restore();
    // 身體
    ctx.save(); ctx.translate(bx, by); ctx.rotate(tilt);
    const g = ctx.createLinearGradient(0, -9 * puffy, 0, 9 * puffy);
    g.addColorStop(0, col.back2); g.addColorStop(0.45, col.back); g.addColorStop(0.62, col.belly); g.addColorStop(1, col.belly);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 14 * puffy, 8.5 * puffy, 0, 0, 7); ctx.fill();
    ctx.restore();
    // 頭和嘴
    ctx.fillStyle = '#1d1d22'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-17, -2.4); ctx.lineTo(-17, 0.8); ctx.closePath(); ctx.fill();
    const hg = ctx.createRadialGradient(-25, -5, 1, -23, -2, 9);
    hg.addColorStop(0, col.back); hg.addColorStop(1, col.back2);
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(-23, -2, 7.6 * (1 + tor * 0.1), 0, 7); ctx.fill();
    // 喉嚨的結構色：亮度跟著時間和角度閃
    const shimmer = 0.5 + 0.5 * Math.sin(time * 2.2 + x * 0.03);
    ctx.fillStyle = shimmer > 0.66 ? col.throat[1] : shimmer > 0.25 ? col.throat[0] : col.throat[2];
    ctx.beginPath(); ctx.ellipse(-20.5, 4, 6.2, 4.6, 0.35, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-19 + shimmer * 2, 3, 2, 1, 0.3, 0, 7); ctx.fill();
    // 眼睛
    if (tor) { ctx.strokeStyle = '#0d0d10'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(-21.5, -4.5, 2, 0.2, Math.PI - 0.2); ctx.stroke(); }
    else { ctx.fillStyle = '#0d0d10'; ctx.beginPath(); ctx.arc(-21.5, -4.5, 2.1, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-21, -5.2, 0.7, 0, 7); ctx.fill(); }
    // 翅膀
    if (perched) {
      ctx.fillStyle = col.back2; ctx.save(); ctx.translate(-30, 0); ctx.rotate(tilt + 0.1); ctx.beginPath(); ctx.ellipse(-10, 2, 15, 4.5, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-34, 13 * puffy); ctx.lineTo(-35, 18); ctx.moveTo(-38, 12 * puffy); ctx.lineTo(-40, 18); ctx.stroke();
    } else {
      const ph = o.flap ?? time * Math.PI * 2 * 9;
      for (let k = 2; k >= 0; k--) {
        const a = ph - k * 0.45, tx = -33 + 24 * Math.sin(a), ty = -12 + 7 * Math.sin(2 * a);
        ctx.globalAlpha = k === 0 ? 0.75 : 0.28 / k;
        ctx.fillStyle = k === 0 ? 'rgba(210,240,230,.9)' : 'rgba(210,240,230,.6)';
        ctx.beginPath(); ctx.moveTo(-31, -1); ctx.quadraticCurveTo((-31 + tx) / 2 - 4, (ty - 1) / 2 - 5, tx, ty); ctx.quadraticCurveTo((-31 + tx) / 2 + 4, (ty - 1) / 2 + 4, -35, 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (tor) { ctx.fillStyle = 'rgba(140,180,255,.22)'; ctx.beginPath(); ctx.ellipse(-30, 2, 22, 16, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  // ---------- 玩法一：活在餓死邊緣 ----------
  const DT = 1 / 120, GROUND = 170;
  const FLOWER_COL = ['#ff3b5c', '#ff7a2f', '#d23bd8', '#ff4f8b', '#f25a3a'];
  const lvNow = () => M.level(hs.lv);
  let humT = 0, sipSnd = 0;
  function resetFlight() {
    Object.assign(hs, { s: M.start(hs.lv), stage: 'ready', tgt: { x: M.PERCH.x, y: M.PERCH.y }, drag: false, finger: null, wantTorpor: false, demo: false, auto: false, endT: 0, face: 1, backShown: false, acc: 0, noteT: 0, flyT: 0, stars: 0 });
    hs.keys = { x: 0, y: 0 };
    parts.length = 0; stopRoar(); $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hs.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); hs.lv = i; hs.tries = 1; hs.showRec = null; resetFlight(); pop(560, 0.1); renderPanel();
  }
  function startFlight(demo = false) {
    if (hs.stage === 'fly') return;
    ac(); if (hs.stage !== 'ready') resetFlight();
    hs.demo = !!demo; hs.stage = 'fly'; hs.showRec = null;
    tone('sine', 600, 1200, 0.25, 0.08); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (hs.stage === 'fly') return; hs.tries++; resetFlight(); startFlight(); }
  function demo() { if (hs.stage === 'fly') return; resetFlight(); startFlight(true); }
  function pressTorpor() {
    if (hs.stage !== 'fly' || hs.demo) return;
    ac(); hs.wantTorpor = true;
  }
  /** 失敗或成功。 */
  function finish(r) {
    const lv = lvNow(); hs.endT = 0; stopRoar(); hs.drag = false;
    hs.fresh = null;
    if (r === 'ok') {
      hs.stage = 'won'; hs.stars = M.stars(hs.s, lv);
      confetti(hs.s.x - 30, hs.s.y); ding(); setTimeout(() => ding(), 260); setTimeout(() => tone('sine', 1320, 1760, 0.3, 0.08), 520);
      floatText(lv.night ? T('天亮了！活下來了！', 'Morning! You made it!') : T('吃飽了！', 'Full!'), 0, -60);
      if (!hs.demo) {
        if ((best[hs.lv] || 0) < hs.stars) { best[hs.lv] = hs.stars; save('kidsci-hoverbird-stars', best); }
        if (lv.id === 'refill') unlock('refill');
        if (lv.id === 'night') unlock('torpor');
        if (lv.id === 'andes') unlock('andes');
      }
    } else {
      hs.stage = 'fail'; if (!hs.demo) hs.fails++;
      tone('sine', 440, 180, 0.7, 0.14); setTimeout(() => tone('sine', 300, 120, 0.6, 0.1), 260);
      try { if (!reduce && navigator.vibrate) navigator.vibrate([90, 60, 90]); } catch { /* 沒有震動也沒關係 */ }
      floatText({ starve: T('沒力氣了…', 'Out of energy…'), time: T('天黑了…', 'Sunset…'), dark: T('天黑了！', 'Dark!'), awake: T('好冷…', 'So cold…'), cold: T('能量不夠…', 'Not enough…') }[r], 0, -60);
      if (!hs.demo) unlock('hungry');
    }
    renderPanel();
  }
  function onEvent(e) {
    const lv = lvNow(), s = hs.s, [kind, idx] = e.split(':'), f = idx !== undefined ? lv.flowers[+idx] : null;
    if (kind === 'sip') { hs.sipT = 0; }
    else if (kind === 'empty') { pop(380, 0.08); floatText(T('吸光了', 'All gone'), f.x, f.y - 50); }
    else if (kind === 'refill') { tone('sine', 1500, 2100, 0.14, 0.05); tone('sine', 2000, 2600, 0.12, 0.04, 0.09); for (let k = 0; k < 10; k++) puff(f.x - f.dir * 20, f.y, rnd(-60, 60), rnd(-60, 30), 'sparkle', rnd(1.5, 3), rnd(0.4, 0.8)); }
    else if (kind === 'stolen') { tone('square', 300, 200, 0.2, 0.05); floatText(T('被偷喝光了！', 'Stolen!'), f.x, f.y - 50); }
    else if (kind === 'rival') { tone('sine', 2600, 3400, 0.12, 0.05); floatText(T('有對手！', 'A rival!'), 200, -150); }
    else if (kind === 'chase') {
      burst('highpass', 2500, 7000, 0.28, 0.08); tone('sine', 3800, 4600, 0.09, 0.08, 0.22); tone('sine', 4400, 3900, 0.07, 0.06, 0.3);
      floatText(T('啾！趕走了！', 'Chirp! Chased off!'), s.x, s.y - 50);
      if (!hs.demo && unlock('dive')) renderPanel();
    }
    else if (kind === 'perch') { pop(700, 0.06); }
    else if (kind === 'takeoff') { burst('bandpass', 900, 1600, 0.15, 0.05); }
    else if (kind === 'full') { if (hs.noteT <= 0) { hs.note = 'full'; hs.noteT = 2; } }
    else if (kind === 'dusk') { tone('triangle', 520, 390, 0.7, 0.08); floatText(T('黃昏了！', 'Dusk!'), M.PERCH.x + 60, -120); }
    else if (kind === 'early') { hs.note = 'early'; hs.noteT = 2.4; tone('square', 300, 260, 0.1, 0.05); }
    else if (kind === 'notperched') { hs.note = 'notperched'; hs.noteT = 2.4; tone('square', 300, 260, 0.1, 0.05); }
    else if (kind === 'torpor') {
      floatText(T('💤 蟄伏', '💤 Torpor'), M.PERCH.x + 40, M.PERCH.y - 50);
      for (let k = 0; k < 5; k++) tone('sine', 90, 55, 0.14, 0.22, k * (0.35 + k * 0.12));
      renderPanel();
    }
    else if (kind === 'night') { tone('sine', 330, 220, 1.2, 0.06); renderPanel(); }
    else if (kind === 'end') finish(s.result);
  }
  function playerInput() {
    const k = hs.keys;
    if (k.x || k.y) { hs.tgt.x = clamp(hs.tgt.x + k.x * 260 * DT, M.X0, M.X1); hs.tgt.y = clamp(hs.tgt.y + k.y * 260 * DT, M.Y0, M.Y1); }
    const inp = { tx: hs.tgt.x, ty: hs.tgt.y, torpor: hs.wantTorpor };
    hs.wantTorpor = false;
    return inp;
  }
  function stepHover(dt) {
    stepParts(dt);
    hs.noteT = Math.max(0, hs.noteT - dt);
    const lv = lvNow(), s = hs.s;
    if (hs.stage === 'fly') {
      hs.flyT += dt;
      hs.acc += dt;
      while (hs.acc >= DT && hs.stage === 'fly') {
        hs.acc -= DT;
        const inp = hs.demo || hs.auto ? M.autopilot(s, lv) : playerInput();
        if (hs.demo || hs.auto) { hs.tgt.x = inp.tx; hs.tgt.y = inp.ty; }
        for (const e of M.step(s, inp, DT, lv)) onEvent(e);
      }
      // 面向：吸花蜜時對著花；靠近花時看著花；不然看飛的方向
      let near = null, nd = 1e9;
      lv.flowers.forEach((f) => { const d = hyp(f.x - s.x, f.y - s.y); if (d < nd) { nd = d; near = f; } });
      if (s.perched) hs.face = 1;
      else if (near && nd < 90) hs.face = -near.dir;
      else if (Math.abs(s.vx) > 70) hs.face = Math.sign(s.vx);
      if (!s.perched && !hs.backShown && near && nd < 110 && s.vx * hs.face < -90) { hs.backShown = true; floatText(T('倒退飛！', 'Flying backwards!'), s.x, s.y - 46); }
      // 聲音：翅膀的嗡嗡聲、吸花蜜的咕嘟聲
      if (!s.perched && !s.torpor && s.phase === 'day') setRoar(0.06, 520, 0.3); else setRoar(0, 300, 0.3);
      if (s.sip >= 0) {
        sipSnd -= dt; if (sipSnd <= 0) { sipSnd = 0.2; tone('sine', 700 + rnd(200), 1150, 0.07, 0.045); }
        if (Math.random() < dt * 30) { const f = lv.flowers[s.sip]; puff(f.x - f.dir * 14 + rnd(-4, 4), f.y + rnd(-4, 4), -f.dir * rnd(-80, -20), rnd(-40, 10), 'sparkle', rnd(1.2, 2.4), rnd(0.25, 0.5)); }
      }
      if (s.torpor && Math.random() < dt * 1.6) puff(M.PERCH.x - 20, M.PERCH.y - 26, rnd(4, 14), rnd(-24, -14), 'z', rnd(9, 15), rnd(1.4, 2));
    } else if (hs.stage === 'won' || hs.stage === 'fail') {
      hs.endT += dt;
      if (hs.stage === 'fail' && (s.result === 'starve' || s.result === 'time') && !s.perched) { s.y = Math.min(GROUND - 6, s.y + dt * 160 * Math.min(1, hs.endT * 2)); }
      if (s.torpor && Math.random() < dt * 1.2 && hs.stage === 'fail') puff(M.PERCH.x - 20, M.PERCH.y - 26, rnd(4, 14), rnd(-24, -14), 'z', rnd(9, 15), rnd(1.4, 2));
    }
    if (lv.id === 'andes' && Math.random() < dt * (hs.s.phase === 'night' ? 30 : 6)) puff(rnd(-300, 300), -215, rnd(-30, 10) + (hs.s.wind || 0) * 0.1, rnd(30, 60), 'snow', rnd(1, 2.4), rnd(4, 7));
    updateHover();
  }
  /** 天空的顏色：白天 → 黃昏 → 晚上 →（過關）天亮。 */
  function skyMix() {
    const lv = lvNow(), s = hs.s;
    const dusk = lv.night ? clamp((s.t - (lv.day - M.DUSK)) / M.DUSK, 0, 1) : hs.stage === 'fail' && s.result === 'time' ? clamp(hs.endT, 0, 1) : 0;
    let night = s.phase === 'night' ? clamp(s.nightT / 0.8, 0, 1) : 0;
    if (hs.stage === 'fail' && s.result === 'dark') night = clamp(hs.endT / 0.8, 0, 1);
    const dawn = hs.stage === 'won' && lv.night ? clamp(hs.endT / 1.4, 0, 1) : 0;
    return { dusk, night: night * (1 - dawn), dawn };
  }
  function drawHover() {
    const lv = lvNow(), s = hs.s, andes = lv.id === 'andes';
    const { dusk, night, dawn } = skyMix();
    const DAY = andes ? ['#3f7fd0', '#a9d1ee', '#e8f1f4'] : ['#4f9fe0', '#9fd3f0', '#f4efd6'];
    const DUSK = ['#2f2f6e', '#d96f86', '#ffb066'], NIGHT = ['#050a22', '#101a44', '#23284f'], DAWN = ['#4a6fb8', '#f3a9a0', '#ffe3a6'];
    const cols = [0, 1, 2].map((k) => mixHex(mixHex(mixHex(DAY[k], DUSK[k], dusk), NIGHT[k], night), DAWN[k], dawn));
    skyFill(...cols);
    stars(Math.max(night, dusk * 0.3) * (1 - dawn));
    // 太陽、月亮
    const f = lv.night ? clamp(s.t / lv.day, 0, 1) : clamp(s.t / lv.day, 0, 1) * 0.6 + 0.2;
    if (night < 1 && !(dawn > 0)) { const sxp = -250 + 500 * f, syp = -170 + 20 - 70 * Math.sin(Math.PI * clamp(f, 0, 1)) + 80 * dusk; const sg = ctx.createRadialGradient(sxp, syp, 4, sxp, syp, 44); sg.addColorStop(0, `rgba(255,248,200,${1 - night})`); sg.addColorStop(0.4, `rgba(255,214,120,${0.6 * (1 - night)})`); sg.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sxp, syp, 44, 0, 7); ctx.fill(); ctx.fillStyle = mixHex('#fff3b0', '#ff9a5a', dusk); ctx.globalAlpha = 1 - night; ctx.beginPath(); ctx.arc(sxp, syp, 15, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    if (dawn > 0) { const syp = mix(40, -60, dawn); ctx.fillStyle = 'rgba(255,230,150,.9)'; ctx.beginPath(); ctx.arc(-200, syp, 15, 0, 7); ctx.fill(); }
    if (night > 0) { ctx.globalAlpha = night; ctx.fillStyle = '#f4f1dc'; ctx.beginPath(); ctx.arc(210, -150, 16, 0, 7); ctx.fill(); ctx.fillStyle = cols[0]; ctx.beginPath(); ctx.arc(218, -155, 14, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    clouds([[-500, -150, 120], [100, -175, 90], [480, -130, 110]], lv.wind ? 22 : 6, 0.55 * (1 - night * 0.7));
    // 遠山
    const dark = Math.max(night, dusk * 0.5) * (1 - dawn);
    if (andes) {
      ctx.fillStyle = mixHex('#7d8db0', '#1d2342', dark); ctx.beginPath(); ctx.moveTo(-320, GROUND); for (const [x, y] of [[-300, 20], [-220, -90], [-150, -10], [-70, -130], [10, -30], [90, -110], [170, -20], [250, -100], [320, 0]]) ctx.lineTo(x, y); ctx.lineTo(320, GROUND); ctx.fill();
      ctx.fillStyle = mixHex('#ffffff', '#9aa5c8', dark); for (const [x, y] of [[-220, -90], [-70, -130], [90, -110], [250, -100]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 26, y + 34); ctx.lineTo(x - 8, y + 26); ctx.lineTo(x + 4, y + 36); ctx.lineTo(x + 24, y + 30); ctx.closePath(); ctx.fill(); }
    } else {
      ctx.fillStyle = mixHex('#8ccf8a', '#1f2b40', dark); ctx.beginPath(); ctx.moveTo(-320, GROUND); for (let x = -320; x <= 320; x += 20) ctx.lineTo(x, 70 + 24 * Math.sin(x * 0.012 + 1) + 12 * Math.sin(x * 0.031)); ctx.lineTo(320, GROUND); ctx.fill();
    }
    // 地面
    ctx.fillStyle = mixHex(andes ? '#8fa86a' : '#5fae4f', '#1a2a24', dark); ctx.fillRect(-400, GROUND - 6, 800, 300);
    ctx.fillStyle = mixHex(andes ? '#a7bd82' : '#79c463', '#22352c', dark); for (let x = -300; x < 300; x += 14) { ctx.beginPath(); ctx.moveTo(x, GROUND - 4); ctx.lineTo(x + 4, GROUND - 14 - (x * 7 % 6)); ctx.lineTo(x + 8, GROUND - 4); ctx.fill(); }
    // 風
    if (lv.wind && s.phase === 'day') { const w = s.wind || 0, d = Math.sign(w) || 1, k = Math.min(1, Math.abs(w) / 400); ctx.strokeStyle = `rgba(255,255,255,${0.12 + 0.3 * k})`; ctx.lineWidth = 2; for (let i = 0; i < 14; i++) { const y = -190 + i * 26 + (i % 3) * 7, x = (((i * 151 + time * (120 + 260 * k) * d) % 680) + 680) % 680 - 340; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (20 + 40 * k) * d, y); ctx.stroke(); } }
    drawTree(dark);
    lv.flowers.forEach((fl, i) => drawFlower(fl, s.flowers[i], i, dark));
    // 目標（手指的位置）
    if (hs.stage === 'fly' && !hs.demo && !s.perched && !s.torpor && s.phase === 'day') {
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(hs.tgt.x, hs.tgt.y, 9, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (hs.finger) { ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.moveTo(hs.finger.x, hs.finger.y); ctx.lineTo(hs.tgt.x, hs.tgt.y); ctx.stroke(); }
    }
    // 對手
    const r = s.rival;
    if (r && r.on) drawBird(r.x, r.y, r.flee ? 1 : r.target >= 0 ? -lv.flowers[r.target].dir : -1, { col: RIVAL, scale: 0.92, flap: time * Math.PI * 2 * 10 + 1 });
    // 玩家的蜂鳥
    const fallen = hs.stage === 'fail' && (s.result === 'starve' || s.result === 'time') && !s.perched;
    drawBird(s.x, s.y, hs.face, { scale: 1.15, perched: s.perched || fallen, torpor: s.torpor, trail: lv.id === 'sip' && !s.perched && hs.stage === 'fly', angle: fallen ? 0.9 * Math.min(1, hs.endT * 2) : 0 });
    if (fallen) label('💫', s.x - 30 * hs.face, s.y - 30, { size: 20 });
    if (s.sip >= 0 && hs.stage === 'fly') { ctx.strokeStyle = 'rgba(255,226,120,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(lv.flowers[s.sip].x, lv.flowers[s.sip].y, 13 + 2 * Math.sin(time * 12), 0, 7); ctx.stroke(); }
    drawParts();
    // 晚上的冷：發抖、雪花
    if (s.phase === 'night' && !s.torpor && hs.stage === 'fly') label('🥶', s.x - 30, s.y - 34, { size: 20 });
    if (hs.stage === 'fail' && (s.result === 'awake' || s.result === 'cold')) label('🥶', s.x - 30, s.y - 34, { size: 22 });
    if (hs.stage === 'fail' && s.result === 'dark') label('❓', s.x - 30 * hs.face, s.y - 34, { size: 22 });
    // 文字
    const titleY = wy(narrow ? 16 : 18);
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${hs.lv + 1} 關：`, `Level ${hs.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, narrow ? wx(10) : wx(cw / 2), titleY, { size: narrow ? 13 : 15, align: narrow ? 'left' : 'center' });
    if (hs.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      label(T('按「🐦 起飛！」', 'Press “🐦 Fly!”'), 10, cw < 560 ? -172 : -95, { size: narrow ? 16 : 19, color: `rgba(255,243,214,${0.55 + 0.45 * k})` });
      if (hs.lv === 0) label(T('👆 點花，蜂鳥就飛過去', '👆 Tap a flower to fly there'), cw < 560 ? 10 : 60, cw < 560 ? -130 : -60, { size: narrow ? 12 : 14, color: '#fff3d6' });
    }
    if (hs.stage === 'fly' && hs.flyT < 4 && hs.lv === 0 && !hs.demo) label(T('👆 點花或拖著蜂鳥飛', '👆 Tap a flower or drag the bird'), cw < 560 ? 10 : 60, cw < 560 ? -130 : -60, { size: narrow ? 12 : 14, color: '#fff3d6' });
    if (lv.id === 'sip' && !s.perched && hs.stage === 'fly') label(T('翅膀畫 8 字形', 'Wings trace an 8'), s.x - 33 * hs.face, s.y - 34, { size: 11, color: '#e6fff4' });
    if (s.phase === 'night' && hs.stage === 'fly') label(s.torpor ? T('🌙 夜晚：蟄伏中……', '🌙 Night: in torpor…') : T('🌙 夜晚：沒有蟄伏！', '🌙 Night: no torpor!'), 0, -110, { size: narrow ? 15 : 18, color: '#e6ecff' });
    hud();
  }
  function drawTree(dark) {
    const P = M.PERCH;
    ctx.fillStyle = mixHex('#6b4a2e', '#241a14', dark);
    ctx.beginPath(); ctx.moveTo(-318, GROUND); ctx.lineTo(-300, -120); ctx.lineTo(-282, -120); ctx.lineTo(-272, GROUND); ctx.fill();
    // 樹枝：蜂鳥的腳踩在這裡
    ctx.strokeStyle = mixHex('#7a5434', '#2a1e16', dark); ctx.lineCap = 'round';
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-292, -10); ctx.quadraticCurveTo(-262, -22, P.x - 18, P.y + 19); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(P.x - 30, P.y + 20); ctx.lineTo(P.x - 4, P.y + 14); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = mixHex('#3f9a4a', '#16281f', dark);
    for (const [x, y, r] of [[-300, -140, 34], [-270, -160, 28], [-318, -110, 26], [-250, -128, 22], [-286, -100, 22]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = mixHex('#58b85f', '#1c3326', dark); for (const [x, y] of [[-208, P.y + 10], [-240, -12]]) { ctx.beginPath(); ctx.ellipse(x, y, 8, 4, -0.5, 0, 7); ctx.fill(); }
    const lv = lvNow(), s = hs.s;
    if (hs.stage === 'fly' && M.isDusk(s, lv) && !s.torpor && s.phase === 'day') {
      const k = 0.5 + 0.5 * Math.sin(time * 6);
      ctx.strokeStyle = `rgba(255,214,120,${0.5 + 0.5 * k})`; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(P.x - 24, P.y + 2, 30 + 3 * k, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      label(s.perched ? T('按 💤 蟄伏！', 'Press 💤 Torpor!') : T('🪹 回這裡', '🪹 Back here'), P.x - 10, P.y - 46, { size: narrow ? 13 : 15, color: '#ffe0a0' });
    } else if (hs.lv <= 1 && hs.stage !== 'won') label(T('樹枝（休息）', 'Branch (rest)'), P.x - 22, P.y + 44, { size: 11.5, color: '#fff3d6' });
  }
  function drawFlower(f, fl, i, dark) {
    const d = f.dir, full = fl.n / f.cap, col = mixHex(FLOWER_COL[i % FLOWER_COL.length], '#8d8288', fl.n === 0 ? 0.55 : 0);
    const cx = f.x - d * 40, cy = f.y - 9; // 花萼
    // 莖和葉子
    ctx.strokeStyle = mixHex('#3c8a3a', '#1a3020', dark); ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx - d * 6, GROUND); ctx.quadraticCurveTo(cx - d * 22, (cy + GROUND) / 2, cx, cy); ctx.stroke();
    ctx.fillStyle = mixHex('#4fa84a', '#1a3020', dark);
    for (const k of [0.45, 0.72]) { const ly = mix(cy, GROUND, k), lx = cx - d * 10; ctx.beginPath(); ctx.ellipse(lx - d * 10, ly, 12, 4.5, d * 0.5, 0, 7); ctx.fill(); }
    // 花：花萼 → 細長的花筒 → 花口往外翻
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(-d, 1);
    ctx.fillStyle = mixHex('#2f7a36', '#1a3020', dark); ctx.beginPath(); ctx.ellipse(40, -9, 7, 5, 0.3, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(0, -10, 0, 8); g.addColorStop(0, mixHex(col, '#ffffff', 0.25)); g.addColorStop(1, mixHex(col, '#000000', 0.25 + dark * 0.4));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(38, -13); ctx.quadraticCurveTo(18, -12, 4, -9); ctx.lineTo(-3, -14); ctx.quadraticCurveTo(-6, -2, -3, 10); ctx.lineTo(4, 7); ctx.quadraticCurveTo(18, 4, 38, -5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mixHex(col, '#000000', 0.45); ctx.beginPath(); ctx.ellipse(-1, -1, 2.6, 7, 0, 0, 7); ctx.fill();
    // 雄蕊
    ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(-10, 4); ctx.stroke(); ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(-10, 4, 1.8, 0, 7); ctx.fill();
    ctx.restore();
    // 花蜜量：花旁邊的小圓（金色）；吸光了就變成補充的小時鐘
    const gx = f.x - d * 44, gy = f.y - 32, R = 9;
    ctx.fillStyle = 'rgba(10,20,34,.75)'; ctx.beginPath(); ctx.arc(gx, gy, R + 2, 0, 7); ctx.fill();
    if (fl.n > 0) { ctx.fillStyle = '#ffcf3d'; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.arc(gx, gy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * full); ctx.closePath(); ctx.fill(); }
    else {
      const k = 1 - fl.wait / f.refill;
      ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx, gy, R - 1.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
      ctx.strokeStyle = '#e6f2ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.sin(k * 6.28) * 5, gy - Math.cos(k * 6.28) * 5); ctx.stroke();
    }
  }
  /** 畫面最下面（草地上）的能量條：★／🌙 線、數字、心跳。 */
  function hud() {
    screen();
    const lv = lvNow(), s = hs.s, line = lv.night ? lv.line : lv.goal;
    const H = narrow ? 44 : 48, y0 = ch - H - 8, x0 = 8, w = Math.min(cw - 16, narrow ? cw - 16 : 420);
    ctx.fillStyle = 'rgba(7,14,28,.76)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, H, 14); ctx.fill();
    // 心跳：飛的時候超快、休息慢一點、蟄伏很慢
    const rate = s.torpor ? 0.8 : s.perched ? 4 : 10;
    hs.heart += (1 / 60) * rate;
    const beat = reduce ? 1 : 1 + 0.2 * Math.max(0, Math.sin(hs.heart * Math.PI * 2)) ** 6;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `${Math.round((narrow ? 16 : 18) * beat)}px ${FONT}`; ctx.fillText(s.torpor ? '💙' : '❤️', x0 + 20, y0 + H / 2 - 6);
    ctx.font = `700 ${narrow ? 9.5 : 10.5}px ${FONT}`; ctx.fillStyle = '#ffd9e3';
    ctx.fillText(s.torpor ? T('很慢', 'slow') : s.perched ? T('休息', 'rest') : T('超快', 'racing'), x0 + 20, y0 + H / 2 + 13);
    // 能量條
    const bx = x0 + 42, bw = w - 42 - (narrow ? 44 : 52), bh = 14, by = y0 + H / 2 + 2;
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 7); ctx.fill();
    const e = clamp(s.E / M.EMAX, 0, 1);
    ctx.fillStyle = s.E < 20 ? '#ff6b5a' : s.E < line ? '#ffc34d' : '#5be28a';
    if (e > 0.01) { ctx.beginPath(); ctx.roundRect(bx, by, Math.max(8, bw * e), bh, 7); ctx.fill(); }
    const lx = bx + bw * (line / M.EMAX);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(lx, by - 4); ctx.lineTo(lx, by + bh + 3); ctx.stroke();
    ctx.font = `800 ${narrow ? 11 : 12}px ${FONT}`; ctx.fillStyle = '#fff3d6';
    ctx.textAlign = 'left'; ctx.fillText(T('能量', 'Energy'), bx + 2, y0 + 11);
    ctx.textAlign = 'center'; ctx.fillText(lv.night ? T(`🌙 過夜線 ${line}`, `🌙 night ${line}`) : T(`★ 目標 ${line}`, `★ goal ${line}`), clamp(lx, bx + 60, bx + bw - 40), y0 + 11);
    ctx.font = `900 ${narrow ? 17 : 19}px ${FONT}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(s.E)}`, x0 + w - 10, y0 + H / 2 + 1);
    // 時間：還有幾秒天黑
    const left = Math.max(0, Math.ceil(lv.day - s.t));
    world();
    if (s.phase === 'day' && hs.stage !== 'won') {
      const txt = lv.night ? (M.isDusk(s, lv) ? T(`🌇 黃昏！還有 ${left} 秒天黑`, `🌇 Dusk! ${left} s to dark`) : T(`☀️ 還有 ${left} 秒天黑`, `☀️ ${left} s until dark`)) : T(`⏱ 還有 ${left} 秒`, `⏱ ${left} s left`);
      label(txt, narrow ? wx(10) : wx(cw / 2), wy(narrow ? 38 : 42), { size: narrow ? 12 : 13.5, color: M.isDusk(s, lv) ? '#ffd08a' : '#e6f2ff', align: narrow ? 'left' : 'center' });
    }
  }

  // ---------- 玩法二：看見看不見的顏色 ----------
  const MEADOW = -30;  // 草原的地平線
  const BASE_COL = { off: '#3b4150', green: '#3fd45e', red: '#ff4a3a', yellow: '#ffd33a' };
  const roundNow = () => M.round(uv.r);
  /** 燈管的位置：分前後兩排。 */
  function slots(n) {
    const back = Math.floor(n / 2), front = n - back, out = [];
    for (let i = 0; i < front; i++) out.push({ x: front === 1 ? 0 : -240 + (480 / (front - 1)) * i, base: 186, sc: 1.22 });
    for (let i = 0; i < back; i++) out.push({ x: back === 1 ? 0 : -200 + (400 / (back - 1)) * i, base: 74, sc: 1 });
    return out;
  }
  function uvSetup(r) {
    const R = M.round(r), sl = slots(R.items.length);
    // 每次都打亂順序，不能靠記位置
    const order = R.items.map((_, i) => i).sort(() => Math.random() - 0.5);
    Object.assign(uv, { r, stage: 'ready', time: R.time, found: 0, wrongs: 0, noteT: 0, focus: 0, drag: null });
    uv.items = R.items.map((kind, i) => { const s = sl[order[i]]; return { kind, x: s.x, base: s.base, sc: s.sc, tx: s.x, tbase: s.base, tsc: s.sc, picked: null, pop: 0 }; });
    uv.lens = { x: 0, y: 40 };
    uv.bird = { x: 232, y: -72, tx: 232, ty: -72, go: -1, t: 0, face: -1, spit: 0 };
    parts.length = 0;
  }
  function uvStart() {
    if (uv.stage === 'play') return;
    ac(); if (uv.stage !== 'ready') uvSetup(uv.r);
    uv.stage = 'play'; tone('sine', 700, 1100, 0.2, 0.07); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  const portOf = (it) => ({ x: it.x - 2 * it.sc, y: it.base - 64 * it.sc });
  function uvPick(j) {
    const it = uv.items[j];
    if (uv.stage !== 'play' || !it || it.picked || uv.bird.go >= 0) return;
    ac(); uv.focus = j; uv.lens.x = it.x; uv.lens.y = it.base - 85 * it.sc;
    const p = portOf(it); uv.bird.go = j; uv.bird.tx = p.x - 4; uv.bird.ty = p.y; uv.bird.t = 0;
    burst('bandpass', 900, 1700, 0.18, 0.05);
  }
  /** 蜂鳥飛到燈管下面的餵食器，喝一口才知道是糖水還是白開水。 */
  function uvArrive(j) {
    const it = uv.items[j], R = roundNow(), res = M.pick(uv.r, it.kind);
    it.picked = res; it.pop = 1;
    if (res === 'sugar') {
      uv.found++; ding(); floatText(T('甜！是糖水', 'Sweet! Sugar water'), it.x, it.base - 140 * it.sc);
      for (let k = 0; k < 14; k++) puff(it.x, it.base - 64 * it.sc, rnd(-90, 90), rnd(-120, -20), 'sparkle', rnd(1.5, 3), rnd(0.5, 0.9));
      if (uv.found >= M.targets(uv.r)) { uvWin(); return; }
      if (R.swap) uvShuffle();
    } else {
      uv.time = Math.max(0, uv.time - M.PENALTY); uv.wrongs++; uv.bird.spit = 0.6; uv.note = 'water'; uv.noteT = 3;
      tone('square', 260, 180, 0.22, 0.07); floatText(T(`白開水！−${M.PENALTY} 秒`, `Plain water! −${M.PENALTY} s`), it.x, it.base - 140 * it.sc);
      for (let k = 0; k < 8; k++) puff(it.x - 20, it.base - 64 * it.sc, rnd(-120, -30), rnd(-80, 0), 'drop', rnd(1.5, 2.5), rnd(0.4, 0.7));
    }
    renderPanel();
  }
  function uvShuffle() {
    const free = uv.items.filter((it) => !it.picked), sl = free.map((it) => ({ x: it.tx, base: it.tbase, sc: it.tsc })).sort(() => Math.random() - 0.5);
    free.forEach((it, i) => { it.tx = sl[i].x; it.tbase = sl[i].base; it.tsc = sl[i].sc; });
    burst('bandpass', 600, 1400, 0.4, 0.05); uv.note = 'swap'; uv.noteT = 2.2;
  }
  function uvWin() {
    uv.stage = 'win'; stopRoar();
    const R = roundNow();
    confetti(0, -60); ding(); setTimeout(() => ding(), 240);
    floatText(T('過關！', 'Cleared!'), 0, -80);
    if (!uvDone.includes(R.id)) { uvDone.push(R.id); save('kidsci-hoverbird-uv', uvDone); }
    if (uv.r === M.ROUNDS.length - 1) { uv.stage = 'done'; hs.fresh = null; unlock('uv'); setTimeout(() => tone('sine', 1320, 1760, 0.3, 0.08), 480); }
    renderPanel();
  }
  function uvLose() { uv.stage = 'lose'; tone('sine', 440, 200, 0.6, 0.12); floatText(T('時間到！', 'Time’s up!'), 0, -80); if (!records.includes('hungry')) { hs.fresh = null; } renderPanel(); }
  function uvNext() { if (uv.stage !== 'win') return; uvSetup(Math.min(M.ROUNDS.length - 1, uv.r + 1)); pop(600, 0.08); renderPanel(); }
  function uvRetry() { uvSetup(uv.r); uvStart(); }
  function uvSelect(i) { if (uv.stage === 'play' || !M.ROUNDS[i] || i > uvUnlocked()) return; uvSetup(i); pop(560, 0.1); renderPanel(); }
  const uvUnlocked = () => Math.min(M.ROUNDS.length - 1, M.ROUNDS.findIndex((r) => !uvDone.includes(r.id)) < 0 ? M.ROUNDS.length - 1 : M.ROUNDS.findIndex((r) => !uvDone.includes(r.id)));
  function stepUV(dt) {
    stepParts(dt);
    uv.noteT = Math.max(0, uv.noteT - dt);
    for (const it of uv.items) { const k = reduce ? 1 : 1 - Math.exp(-dt * 7); it.x += (it.tx - it.x) * k; it.base += (it.tbase - it.base) * k; it.sc += (it.tsc - it.sc) * k; it.pop = Math.max(0, it.pop - dt * 2); }
    const b = uv.bird;
    b.spit = Math.max(0, b.spit - dt);
    if (b.go >= 0) { const p = portOf(uv.items[b.go]); b.tx = p.x - 4; b.ty = p.y; }
    const dx = b.tx - b.x, dy = b.ty - b.y, d = hyp(dx, dy), mv = 520 * dt;
    if (Math.abs(dx) > 4) b.face = Math.sign(dx);
    if (d > mv) { b.x += (dx / d) * mv; b.y += (dy / d) * mv; } else { b.x = b.tx; b.y = b.ty; }
    if (b.go >= 0 && d <= mv) { b.t += dt; b.face = 1; if (b.t > 0.25) { const j = b.go; b.go = -1; uvArrive(j); b.tx = b.x - 40; b.ty = b.y - 50; } }
    if (uv.stage === 'play') {
      uv.time -= dt;
      if (uv.time <= 0) { uv.time = 0; uvLose(); }
      setRoar(0.04, 520, 0.3);
    } else setRoar(0, 300, 0.3);
    updateUV();
  }
  /** 畫一盞燈管＋餵食器。bird：用蜂鳥的眼睛看（看得到紫外線）。 */
  function drawLight(it, bird, idx) {
    const L0 = M.LIGHTS[it.kind], s = it.sc, x = it.x, base = it.base, top = base - 112 * s;
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s); ctx.translate(-x, -base);
    // 柱子
    ctx.fillStyle = '#6d5a48'; ctx.fillRect(x - 3, base - 76, 6, 76);
    // 餵食器
    ctx.fillStyle = 'rgba(220,240,255,.55)'; ctx.beginPath(); ctx.roundRect(x - 9, base - 74, 18, 20, 6); ctx.fill();
    ctx.fillStyle = '#e8423a'; ctx.beginPath(); ctx.ellipse(x, base - 56, 14, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd33a'; ctx.beginPath(); ctx.arc(x - 2, base - 62, 3.2, 0, 7); ctx.fill();
    // 燈管
    const lit = L0.base !== 'off', c = BASE_COL[L0.base];
    if (lit) { const g = ctx.createRadialGradient(x, top + 20, 2, x, top + 20, 34); g.addColorStop(0, c + 'cc'); g.addColorStop(1, c + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, top + 20, 34, 0, 7); ctx.fill(); }
    if (bird && L0.uv) {
      const k = 0.75 + 0.25 * Math.sin(time * 5 + idx);
      const g = ctx.createRadialGradient(x, top + 20, 4, x, top + 20, 46); g.addColorStop(0, `rgba(196,110,255,${0.85 * k})`); g.addColorStop(0.55, `rgba(160,70,255,${0.45 * k})`); g.addColorStop(1, 'rgba(150,60,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, top + 20, 46, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#20242c'; ctx.beginPath(); ctx.roundRect(x - 12, top - 4, 24, 52, 6); ctx.fill();
    const tg = ctx.createLinearGradient(x - 9, 0, x + 9, 0);
    const tc = lit ? c : '#4a5060';
    tg.addColorStop(0, mixHex(tc, '#000000', 0.25)); tg.addColorStop(0.4, mixHex(tc, '#ffffff', lit ? 0.45 : 0.1)); tg.addColorStop(1, mixHex(tc, '#000000', 0.3));
    ctx.fillStyle = tg; ctx.beginPath(); ctx.roundRect(x - 9, top, 18, 44, 5); ctx.fill();
    if (bird && L0.uv) {
      // 紫外線：用紫色條紋和亮點「代表」（我們看不到真正的樣子）
      ctx.save(); ctx.beginPath(); ctx.roundRect(x - 9, top, 18, 44, 5); ctx.clip();
      ctx.strokeStyle = lit ? 'rgba(200,120,255,.95)' : 'rgba(210,140,255,1)'; ctx.lineWidth = lit ? 3.2 : 5;
      for (let k = -2; k < 6; k++) { const y = top + k * 10 + ((time * 14) % 10); ctx.beginPath(); ctx.moveTo(x - 12, y + 8); ctx.lineTo(x + 12, y - 4); ctx.stroke(); }
      ctx.restore();
      for (let k = 0; k < 3; k++) { const a = time * 1.6 + k * 2.1 + idx; const px = x + Math.cos(a) * 20, py = top + 20 + Math.sin(a) * 26; ctx.fillStyle = '#f1dcff'; ctx.beginPath(); for (let q = 0; q < 8; q++) { const rr = q % 2 ? 1.2 : 4; const aa = (q / 8) * Math.PI * 2; ctx.lineTo(px + Math.cos(aa) * rr, py + Math.sin(aa) * rr); } ctx.fill(); }
    }
    // 選過的記號
    if (it.picked) {
      const ok = it.picked === 'sugar', r = 11 + 6 * it.pop;
      ctx.fillStyle = ok ? '#2fbf71' : '#e2542a'; ctx.beginPath(); ctx.arc(x + 15, top - 6, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath();
      if (ok) { ctx.moveTo(x + 9, top - 6); ctx.lineTo(x + 13, top - 1); ctx.lineTo(x + 21, top - 12); } else { ctx.moveTo(x + 10, top - 11); ctx.lineTo(x + 20, top - 1); ctx.moveTo(x + 20, top - 11); ctx.lineTo(x + 10, top - 1); }
      ctx.stroke();
    }
    ctx.restore();
  }
  function uvScene(bird) {
    // 高山草原（像美國科羅拉多的研究站）
    ctx.fillStyle = bird ? '#7f8fc4' : '#8a9cc0'; ctx.beginPath(); ctx.moveTo(-320, MEADOW); for (const [x, y] of [[-300, -90], [-230, -150], [-160, -95], [-90, -160], [-10, -100], [70, -170], [150, -110], [230, -150], [320, -90]]) ctx.lineTo(x, y); ctx.lineTo(320, MEADOW); ctx.fill();
    ctx.fillStyle = '#f4f7fb'; for (const [x, y] of [[-230, -150], [-90, -160], [70, -170], [230, -150]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 18, y + 24); ctx.lineTo(x + 2, y + 16); ctx.lineTo(x + 18, y + 22); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = bird ? '#4f9a52' : '#5fae4f'; ctx.fillRect(-400, MEADOW, 800, 400);
    // 野花：蜂鳥眼睛看得到花瓣上的紫外線花紋（示意）
    for (let i = 0; i < 22; i++) { const x = -290 + ((i * 97) % 580), y = MEADOW + 12 + ((i * 53) % 190); ctx.fillStyle = ['#ffd33a', '#ffffff', '#ff7aa8'][i % 3]; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); if (bird && i % 3 === 0) { ctx.fillStyle = 'rgba(170,80,255,.9)'; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); } }
    const order = uv.items.map((it, i) => i).sort((a, b) => uv.items[a].base - uv.items[b].base);
    for (const i of order) drawLight(uv.items[i], bird, i);
  }
  function drawUV() {
    const R = roundNow();
    skyFill('#5aa0e0', '#a9d6f2', '#e9f4ee');
    clouds([[-500, -180, 110], [60, -190, 80], [420, -170, 100]], 5, 0.7);
    uvScene(false);
    // 蜂鳥眼睛的圓圈：圈裡面用蜂鳥的眼睛看
    const lr = (narrow ? 54 : 78) / cam.s, L0 = uv.lens;
    ctx.save(); ctx.beginPath(); ctx.arc(L0.x, L0.y, lr, 0, 7); ctx.clip();
    ctx.fillStyle = '#3d2f6e'; ctx.fillRect(L0.x - lr, L0.y - lr, lr * 2, lr * 2);
    ctx.globalAlpha = 1; ctx.save(); ctx.globalAlpha = 0.92; skyLens(L0, lr); ctx.restore();
    uvScene(true);
    ctx.fillStyle = 'rgba(140,70,255,.08)'; ctx.fillRect(L0.x - lr, L0.y - lr, lr * 2, lr * 2);
    ctx.restore();
    ctx.strokeStyle = '#1b1430'; ctx.lineWidth = 7 / cam.s; ctx.beginPath(); ctx.arc(L0.x, L0.y, lr, 0, 7); ctx.stroke();
    ctx.strokeStyle = uv.stage === 'play' ? '#d6a6ff' : '#b58be0'; ctx.lineWidth = 3.5 / cam.s; ctx.beginPath(); ctx.arc(L0.x, L0.y, lr, 0, 7); ctx.stroke();
    label(T('🐦 蜂鳥眼睛', '🐦 Hummingbird eyes'), L0.x, L0.y - lr - 12 / cam.s, { size: narrow ? 11.5 : 13, color: '#f1dcff' });
    // 蜂鳥
    const b = uv.bird;
    drawBird(b.x, b.y, b.face, { scale: 0.9 });
    if (b.spit > 0) label(T('呸！', 'Bleh!'), b.x - 20, b.y - 30, { size: 15, color: '#cfefff' });
    drawParts();
    // 上方：要找的顏色、時間、找到幾盞
    uvHud(R);
  }
  /** 圓圈裡的天空：稍微不一樣，提醒這是「別的眼睛」。 */
  function skyLens(L0, lr) {
    const g = ctx.createLinearGradient(0, L0.y - lr, 0, L0.y + lr);
    g.addColorStop(0, '#6b7fe0'); g.addColorStop(1, '#c9b8f2');
    ctx.fillStyle = g; ctx.fillRect(L0.x - lr, L0.y - lr, lr * 2, lr * 2);
    clouds([[-500, -180, 110], [60, -190, 80], [420, -170, 100]], 5, 0.7);
  }
  function uvHud(R) {
    screen();
    const x0 = 8, y0 = 8, w = narrow ? 128 : 150, h = narrow ? 64 : 70;
    ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    ctx.font = `800 ${narrow ? 11.5 : 12.5}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe9a8';
    ctx.fillText(T('🍯 糖水的顏色', '🍯 Sugar colour'), x0 + 8, y0 + 13);
    ctx.font = `700 ${narrow ? 10.5 : 11.5}px ${FONT}`;
    const L0 = M.LIGHTS[R.target], c = L0.base === 'off' ? '#4a5060' : BASE_COL[L0.base];
    const sw = (cx, cy, uvOn) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(cx - 6, cy - 11, 12, 22, 4); ctx.fill(); if (uvOn) { ctx.strokeStyle = '#d08cff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(cx - 8, cy - 13, 16, 26, 5); ctx.stroke(); ctx.fillStyle = '#f1dcff'; ctx.beginPath(); ctx.arc(cx + 9, cy - 11, 2.4, 0, 7); ctx.fill(); } };
    sw(x0 + 18, y0 + 44, false); sw(x0 + w / 2 + 12, y0 + 44, true);
    ctx.fillStyle = '#d6e2ee'; ctx.fillText(T('你看', 'You'), x0 + 30, y0 + 44); ctx.fillStyle = '#f1dcff'; ctx.fillText(T('蜂鳥', 'Bird'), x0 + w / 2 + 25, y0 + 44);
    // 計時條
    const tw = Math.min(cw - w - 90, 260), tx = x0 + w + 12 + Math.max(0, (cw - w - 90 - tw) / 2 - 20), ty = y0 + 8;
    if (tw > 60) {
      ctx.fillStyle = 'rgba(7,14,28,.7)'; ctx.beginPath(); ctx.roundRect(tx, ty, tw, 16, 8); ctx.fill();
      const k = clamp(uv.time / R.time, 0, 1);
      ctx.fillStyle = k > 0.35 ? '#5be28a' : k > 0.15 ? '#ffc34d' : '#ff6b5a'; ctx.beginPath(); ctx.roundRect(tx + 2, ty + 2, (tw - 4) * k, 12, 6); ctx.fill();
      ctx.font = `800 ${narrow ? 12 : 13}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
      if (!narrow) ctx.fillText(`⏱ ${Math.ceil(uv.time)}${T(' 秒', ' s')}   🍯 ${uv.found} / ${M.targets(uv.r)}`, tx + tw / 2, ty + 30);
    }
    world();
    const RT = ROUND_TEXT[R.id];
    if (!narrow) label(`${RT.ico} ${T(`第 ${uv.r + 1} 關：`, `Round ${uv.r + 1}: `)}${L(RT.name)}`, 0, wy(ch - 18), { size: 14 });
    if (uv.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🔍 開始找！」', 'Press “🔍 Start!”'), 0, -40, { size: narrow ? 16 : 19, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (uv.stage === 'play' && R.time - uv.time < 3.5 && uv.r === 0) label(T('👆 拖著圓圈看，找到就點燈管', '👆 Drag the circle, tap a light'), 0, -40, { size: narrow ? 12.5 : 15, color: '#fff3d6' });
  }

  // ---------- 版面 ----------
  function hoverTalk() {
    const lv = lvNow(), s = hs.s;
    if (hs.stage === 'ready') return L(READY[lv.id]);
    if (hs.stage === 'won') {
      if (hs.demo) return T('看到了嗎？<b>一吸完就換下一朵</b>，花都空了就回樹枝休息，黃昏一到就回樹枝<b>蟄伏</b>。<b>換你試試看！</b>', 'See? <b>Move on as soon as a flower is empty</b>, rest on the branch when they all are, and at dusk go back and <b>go into torpor</b>. <b>Your turn!</b>');
      return `${L(WIN[lv.id])}${hs.fresh && REC[hs.fresh] ? T(` 你拿到一張<b>紀錄卡</b>：${L(REC[hs.fresh].name)}！`, ` You got a <b>record card</b>: ${L(REC[hs.fresh].name)}!`) : ''}`;
    }
    if (hs.stage === 'fail') return `${L(FAIL[s.result])} ${L(FIX[s.result])}${hs.fresh === 'hungry' ? T(' 真的蜂鳥也一直活在餓死的邊緣，你拿到一張<b>紀錄卡</b>！', ' Real hummingbirds live on the edge of starving too. You got a <b>record card</b>!') : ''}`;
    if (hs.demo) return T('看隊長示範：挑<b>花蜜多、又近</b>的花；吸光了就換一朵；有對手就趕走；黃昏回樹枝<b>蟄伏</b>。', 'Watch the Captain: pick flowers that are <b>full and close</b>, move on when one is empty, chase off rivals, and at dusk go back to the branch for <b>torpor</b>.');
    if (s.phase === 'night') return s.torpor ? T('<b>蟄伏中</b>：體溫降下來、心跳變得很慢，只用掉一點點能量……撐到天亮！', '<b>In torpor</b>: your temperature drops and your heart slows right down, using only a little energy… hold on until morning!') : T('<b>沒有蟄伏！</b>心跳還是好快，身體要一直保持溫暖，能量掉得好快……', '<b>No torpor!</b> Your heart is still racing and your body has to stay warm, so your energy is draining fast…');
    if (s.torpor) return T('<b>💤 蟄伏了</b>，黃昏剩下的時間快轉，晚上要來了……', '<b>💤 In torpor</b>. The rest of dusk speeds by and night is coming…');
    if (hs.noteT > 0 && hs.note === 'early') return T('<b>還沒天黑！</b>天空變橘色的<b>黃昏</b>才能蟄伏，現在先去吃東西。', '<b>It is not dark yet!</b> You can only go into torpor at <b>dusk</b>, when the sky turns orange. Go and eat first.');
    if (hs.noteT > 0 && hs.note === 'notperched') return T('要先<b>停在樹枝上</b>才能蟄伏！', 'You must be <b>sitting on the branch</b> before you can go into torpor!');
    if (M.isDusk(s, lv)) {
      if (!s.perched) return s.E < lv.line ? T('<b>黃昏了！</b>能量還沒到 🌙 線，快再吸一朵，然後<b>飛回樹枝</b>！', '<b>Dusk!</b> Your energy is below the 🌙 line. Grab one more flower, then <b>fly back to the branch</b>!') : T('<b>黃昏了！</b>能量夠了，快<b>飛回樹枝</b>！', '<b>Dusk!</b> You have enough energy. <b>Fly back to the branch</b>!');
      return T('<b>停好了！按 💤 蟄伏！</b>', '<b>On the branch! Press 💤 Torpor!</b>');
    }
    if (s.E < 18) return T('<b>好餓！能量快沒了！</b>快去有花蜜（金色圓圈）的花！', '<b>So hungry! Energy almost gone!</b> Get to a flower with nectar (gold circle)!');
    if (hs.noteT > 0 && hs.note === 'full') return T('<b>肚子裝滿了</b>，吸不下了！去樹枝上休息一下吧。', '<b>Your belly is full</b> and cannot hold any more! Rest on the branch for a bit.');
    const r = s.rival;
    if (r && r.on && !r.flee) return r.sip ? T('<b>有蜂鳥在偷喝你的花！</b>飛過去<b>碰牠</b>，把牠趕走！', '<b>Another hummingbird is drinking your flowers!</b> Fly over and <b>touch it</b> to chase it away!') : T('橘色的<b>對手</b>來搶地盤了！飛過去把牠趕走。', 'An orange <b>rival</b> is invading! Fly over and chase it away.');
    if (s.sip >= 0) return T('<b>咕嘟咕嘟！</b>嘴巴伸進花裡、<b>停穩</b>，就一直吸得到。', '<b>Glug glug!</b> Keep your beak in the flower and <b>hold still</b> to keep sipping.');
    if (lv.wind && !s.perched) {
      const near = lv.flowers.some((f, i) => s.flowers[i].n > 0 && hyp(f.x - s.x, f.y - s.y) < 46);
      if (near) return T('風把你吹開了！手指往<b>風吹來的方向</b>多擺一點點。', 'The wind is pushing you away! Move your finger a little <b>into the wind</b>.');
    }
    if (s.flowers.every((f) => f.n === 0)) return s.perched ? T('花都在補花蜜。<b>停在樹枝上休息</b>最省力，看小時鐘，快補好了再飛過去！', 'All the flowers are refilling. <b>Resting on the branch</b> saves the most energy. Watch the little clocks and go when one is nearly full!') : T('花都空了！在空中等很耗能量，<b>去樹枝上休息</b>，等花補好。', 'All the flowers are empty! Waiting in the air burns energy, so <b>rest on the branch</b> until they refill.');
    if (s.perched) return lv.night ? T(`把能量存到 <b>🌙 月亮線</b>以上（${lv.line}），天黑前回到樹枝蟄伏。`, `Store energy above the <b>🌙 moon line</b> (${lv.line}) and be back on the branch for torpor before dark.`) : T('在樹枝上休息比較省力。<b>點一朵有花蜜的花</b>飛過去吧！', 'Resting on the branch saves energy. <b>Tap a flower with nectar</b> to fly there!');
    return T('懸停很耗能量，能量一直在掉！找<b>金色圓圈</b>還滿的花。', 'Hovering burns energy, and it keeps dropping! Find a flower whose <b>gold circle</b> is still full.');
  }
  function uvTalk() {
    const R = roundNow();
    if (uv.stage === 'ready') return L(ROUND_TEXT[R.id].ready);
    if (uv.stage === 'win') return T('<b>找到了！</b>在人眼裡一模一樣的燈管，用蜂鳥的眼睛一看就不一樣。下一關！', '<b>Found them!</b> Lights that look identical to human eyes look different through hummingbird eyes. Next round!');
    if (uv.stage === 'done') return T('<b>你看到「非光譜色」了！</b>紫外線＋綠、紫外線＋紅這種顏色，在彩虹（光譜）裡找不到，因為它們來自光譜上不相鄰的兩種光。人只有一種非光譜色：<b>紫色</b>（紅＋藍）；蜂鳥多了好幾種。', '<b>You saw “nonspectral” colours!</b> Colours like ultraviolet + green and ultraviolet + red are not in the rainbow (the spectrum), because they mix two kinds of light that are not next to each other. People have only one nonspectral colour, <b>purple</b> (red + blue); hummingbirds have several more.');
    if (uv.stage === 'lose') return T('<b>時間到！</b>別一盞一盞亂試，先用<b>蜂鳥眼睛</b>的圓圈看清楚，找到亮紫色條紋的再點。', '<b>Time’s up!</b> Do not just try lights at random: look through the <b>hummingbird eyes</b> circle first and only tap the ones with the violet stripes.');
    if (uv.noteT > 0 && uv.note === 'water') return T(`<b>呸！白開水。</b>你看起來一樣，蜂鳥看起來不一樣喔：用圓圈看清楚，要找<b>${L(COLOR_NAME[R.target])}</b>。`, `<b>Bleh! Plain water.</b> It looks the same to you but not to a hummingbird. Use the circle and find <b>${L(COLOR_NAME[R.target])}</b>.`);
    if (uv.noteT > 0 && uv.note === 'swap') return T('<b>燈管換位置了！</b>只能靠顏色找。', '<b>The lights swapped places!</b> Only colour can help you now.');
    return T(`拖著<b>蜂鳥眼睛</b>的圓圈看看，找到<b>${L(COLOR_NAME[R.target])}</b>就點那盞燈管。`, `Drag the <b>hummingbird eyes</b> circle around and tap a light when you find <b>${L(COLOR_NAME[R.target])}</b>.`);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('蜂鳥紀錄卡', 'Hummingbird record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${hs.fresh === id ? ' fresh' : ''}${hs.showRec === id ? ' on' : ''}" aria-pressed="${hs.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hs.showRec ? `<p class="fact">${REC[hs.showRec].ico} ${records.includes(hs.showRec) ? L(REC[hs.showRec].text) : T(`還沒拿到。${L(REC[hs.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[hs.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function setLoose(on) { $('.stage')?.classList.toggle('loose', !!on); if (canvas) canvas.style.touchAction = on ? 'manipulation' : 'none'; }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'hover') {
      const lv = lvNow(), top = unlockedLevel(), st = hs.stage, s = hs.s;
      setLoose(st !== 'fly');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐦 ${T('起飛！', 'Fly!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'fly' && lv.night ? `<button class="cta torpor" id="torpor" type="button" ${hs.demo || s.torpor || s.phase !== 'day' ? 'disabled' : ''}>💤 ${s.torpor ? T('蟄伏中……', 'In torpor…') : T('蟄伏', 'Torpor')}<small id="torpor-why"></small></button>` : ''}
        ${st === 'fly' ? `<p class="keys">${T('操作：點一下或拖著手指，蜂鳥就飛過去；鍵盤 ← ↑ → ↓ 移動', 'Controls: tap or drag and the bird flies there; keyboard ← ↑ → ↓ to move')}${lv.night ? T('、空白鍵蟄伏', ', Space for torpor') : ''}</p>` : ''}
        ${st === 'won' ? `${!hs.demo ? `<div class="result"><div class="head"><span class="big">${lv.night ? '🌅' : '🌺'}</span><h3>${lv.night ? T('活過一天！', 'You survived the day!') : T('吃飽了！', 'Full!')}<small>${lv.night ? T(`天黑時能量 ${Math.round(s.eNight)}，比 🌙 線多 ${Math.round(s.eNight - lv.line)}`, `Energy at nightfall ${Math.round(s.eNight)}, ${Math.round(s.eNight - lv.line)} above the 🌙 line`) : T(`用了 ${Math.round(s.t)} 秒`, `In ${Math.round(s.t)} s`)}</small></h3><span class="stars" aria-label="${T(`${hs.stars} 顆星`, `${hs.stars} stars`)}">${starStr(hs.stars)}</span></div></div>` : ''}
          ${hs.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : hs.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hs.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[hs.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次（拿更多星星）', 'Play again (more stars)')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：看見看不見的顏色 →', 'Next: see invisible colours →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再飛一次', 'Fly again')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${hs.lv === i}" ${i > top || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i>${best[i] ? starStr(best[i]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startFlight());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hs.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('uv'));
      $('#torpor')?.addEventListener('click', pressTorpor);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      hoverKey = ''; updateHover();
    } else {
      const st = uv.stage, R = roundNow();
      setLoose(st !== 'play');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="uvgo" type="button">🔍 ${T('開始找！', 'Start!')}</button>` : ''}
        ${st === 'play' ? `<div class="meters"><div class="meter"><span>⏱ ${T('剩下', 'Time left')}</span><b id="uv-time">${Math.ceil(uv.time)}<small> ${T('秒', 's')}</small></b></div><div class="meter"><span>🍯 ${T('找到糖水', 'Sugar found')}</span><b id="uv-found">${uv.found} / ${M.targets(uv.r)}</b></div></div>
          <p class="keys">${T('鍵盤：← → 換燈管、Enter 選', 'Keyboard: ← → to move between lights, Enter to pick')}</p>` : ''}
        ${st === 'win' ? `<button class="cta next" id="uvnext" type="button">${T(`下一關：${L(ROUND_TEXT[M.ROUNDS[uv.r + 1].id].name)} →`, `Next: ${L(ROUND_TEXT[M.ROUNDS[uv.r + 1].id].name)} →`)}</button>` : ''}
        ${st === 'lose' ? `<button class="cta" id="uvretry" type="button">🔁 ${T('再找一次', 'Try again')}</button>` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🏅</span><b>${T('色彩偵探', 'Colour detective')}</b><span>${T('三關都找到了！', 'All three rounds solved!')}</span></div>
          <div class="result"><div class="head"><span class="big">🌈</span><h3>${T('人有 3 種顏色細胞，蜂鳥有 4 種', 'People have 3 kinds of colour cells, hummingbirds 4')}<small>${T('多的那一種看得到紫外線', 'The extra kind sees ultraviolet')}</small></h3></div>
          <p class="real">${T('科學家估計，大約三成的羽毛顏色和三成五的植物顏色，在蜂鳥眼裡是「非光譜色」。花和羽毛在牠們眼裡，比我們看到的更繽紛！', 'Scientists estimate that about 30% of feather colours and 35% of plant colours are “nonspectral” to hummingbirds. Flowers and feathers look even more colourful to them than to us!')}</p></div>
          <button class="ghost" id="uvagain" type="button">⟲ ${T('從第 1 關再玩一次', 'Play again from round 1')}</button>` : ''}
        <div class="levels three" role="group" aria-label="${T('關卡', 'Rounds')}">${M.ROUNDS.map((r, i) => `<button type="button" data-round="${i}" class="${uvDone.includes(r.id) ? 'got' : ''}" aria-pressed="${uv.r === i}" ${i > uvUnlocked() || st === 'play' ? 'disabled' : ''}><span class="big">${i > uvUnlocked() ? '🔒' : ROUND_TEXT[r.id].ico}</span><span>${i + 1}. ${L(ROUND_TEXT[r.id].name)}</span><i>${uvDone.includes(r.id) ? '★' : ''}</i></button>`).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">${M.ROUNDS.map((r) => `<li class="${uvDone.includes(r.id) ? 'done' : ''}">${T(`找出 ${M.targets(M.ROUNDS.indexOf(r))} 盞${L(COLOR_NAME[r.target])}`, `Find ${M.targets(M.ROUNDS.indexOf(r))} ${L(COLOR_NAME[r.target])} lights`)}</li>`).join('')}</ul>
        ${dexHtml()}`;
      $('#uvgo')?.addEventListener('click', uvStart);
      $('#uvnext')?.addEventListener('click', uvNext);
      $('#uvretry')?.addEventListener('click', uvRetry);
      $('#uvagain')?.addEventListener('click', () => { uvSetup(0); renderPanel(); });
      panel.querySelectorAll('[data-round]').forEach((b) => { b.onclick = () => uvSelect(+b.dataset.round); });
      uvKey = ''; updateUV();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hs.showRec = hs.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let hoverKey = '', uvKey = '';
  function updateHover() {
    if (tab !== 'hover' || !$('#talk')) return;
    const lv = lvNow(), s = hs.s, talk = hoverTalk(), can = M.canTorpor(s, lv);
    const why = !lv.night || s.torpor || s.phase !== 'day' ? '' : can ? '' : !M.isDusk(s, lv) ? T('黃昏才能按', 'only at dusk') : T('先停到樹枝上', 'land on the branch first');
    const key = `${talk}|${can}|${why}|${hs.stage}`;
    if (key === hoverKey) return; hoverKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const tb = $('#torpor');
    if (tb) { tb.classList.toggle('alert', can && !hs.demo); const w = $('#torpor-why'); if (w) w.textContent = why; }
    canvas?.setAttribute('aria-label', T(`花園裡的蜂鳥。${L(LEVEL_TEXT[lv.id].name)}：能量 ${Math.round(s.E)}，${lv.night ? `月亮線 ${lv.line}，還有 ${Math.max(0, Math.ceil(lv.day - s.t))} 秒天黑` : `目標 ${lv.goal}`}。`, `A hummingbird in a garden. ${L(LEVEL_TEXT[lv.id].name)}: energy ${Math.round(s.E)}, ${lv.night ? `moon line ${lv.line}, ${Math.max(0, Math.ceil(lv.day - s.t))} s until dark` : `goal ${lv.goal}`}.`));
  }
  function updateUV() {
    if (tab !== 'uv' || !$('#talk')) return;
    const talk = uvTalk(), key = `${talk}|${uv.stage}|${Math.ceil(uv.time)}|${uv.found}`;
    if (key === uvKey) return; uvKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const t = $('#uv-time'); if (t) t.innerHTML = `${Math.ceil(uv.time)}<small> ${T('秒', 's')}</small>`;
    const f = $('#uv-found'); if (f) f.textContent = `${uv.found} / ${M.targets(uv.r)}`;
    const R = roundNow();
    canvas?.setAttribute('aria-label', T(`高山草原上的 ${R.items.length} 盞燈管，要找 ${M.targets(uv.r)} 盞${L(COLOR_NAME[R.target])}，找到 ${uv.found} 盞，還有 ${Math.ceil(uv.time)} 秒。`, `${R.items.length} lights in a mountain meadow. Find ${M.targets(uv.r)} ${L(COLOR_NAME[R.target])} lights: ${uv.found} found, ${Math.ceil(uv.time)} s left.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (hs.stage === 'fly') resetFlight();
    if (uv.stage === 'play') uvSetup(uv.r);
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('蜂鳥特種部隊', 'Hummingbird special forces')}</p>
          <h1>${T('當一天<em>蜂鳥</em>', 'Be a <em>hummingbird</em> for a day')}</h1>
          <p class="sub">${T('停在空中吸花蜜、記住花什麼時候補好、天黑前存夠能量再蟄伏。再用蜂鳥的眼睛，看見人看不見的顏色！', 'Hover to sip nectar, remember when flowers refill, store enough energy before dark and then go into torpor. Then see colours people cannot see, through hummingbird eyes!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hover" aria-selected="${tab === 'hover'}"><span class="n">1</span><span class="t">🌺 ${T('活在餓死邊緣', 'On the edge')}<small>${T('懸停吸花蜜、天黑前蟄伏', 'Hover, sip, survive the night')}</small></span></button>
          <button type="button" role="tab" data-tab="uv" aria-selected="${tab === 'uv'}"><span class="n">2</span><span class="t">🌈 ${T('看不見的顏色', 'Invisible colours')}<small>${T('用蜂鳥的眼睛找糖水', 'Find sugar with bird eyes')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('蜂鳥的花園', 'Hummingbird garden')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('蜂鳥的三個祕密', 'Three hummingbird secrets')}</h2>
          <div class="steps">${SECRET.map(([ico, h, p]) => `<article><div class="ico">${ico}</div><h3>${L(h)}</h3><p>${L(p)}</p></article>`).join('')}</div>
          <p class="more">${T('🎵 還有：安娜蜂鳥的公鳥求偶時會從高空俯衝，在最低點張開尾羽，讓風吹得尾羽抖動發出「啾！」的聲音——牠是用尾巴唱歌的。喉嚨那片亮紅色也不是顏料，是羽毛裡一層層微小的結構反射光，換個角度看可能變得黑黑的。', '🎵 And: a male Anna’s hummingbird courts by diving from high up and flicking open its tail at the bottom, so the air makes the tail feathers flutter and “chirp!”: it sings with its tail. The bright red throat is not pigment either: tiny layered structures in the feathers reflect the light, and from another angle it can look almost black.')}</p>
          <p class="stage-note-inline">${T('畫面是示意圖，沒有照真實比例；紫外線用紫色光暈代表。', 'The pictures are illustrations, not to scale; ultraviolet is shown as a violet glow.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：蜂鳥的 8 字形拍翅、尾羽唱歌、活在餓死邊緣的新陳代謝、看得見紫外線的眼睛，還有會換顏色的喉嚨羽毛。', 'This experiment game goes with this episode of Science Good Listen: figure-8 wingbeats, singing tail feathers, a metabolism on the edge of starvation, eyes that see ultraviolet and throat feathers that change colour.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的天空冰原島聽故事', 'Listen on Sky & Ice Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); hoverKey = ''; uvKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; };
    canvas.onpointerdown = (e) => {
      const p = toWorld(e);
      if (tab === 'hover') {
        if (hs.stage === 'ready') { startFlight(); }
        if (hs.stage !== 'fly' || hs.demo) return;
        ac(); hs.drag = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        const off = e.pointerType === 'touch' ? 34 / cam.s : 0;
        hs.finger = e.pointerType === 'touch' ? p : null; hs.tgt = { x: clamp(p.x, M.X0, M.X1), y: clamp(p.y - off, M.Y0, M.Y1) };
        e.preventDefault();
      } else {
        if (uv.stage === 'ready') { uvStart(); }
        uv.drag = { x0: e.clientX, y0: e.clientY, moved: false };
        if (uv.stage === 'play') { try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } uv.lens = { x: p.x, y: p.y }; }
      }
    };
    canvas.onpointermove = (e) => {
      const p = toWorld(e);
      if (tab === 'hover') {
        if (!hs.drag || hs.stage !== 'fly') return;
        const off = e.pointerType === 'touch' ? 34 / cam.s : 0;
        hs.finger = e.pointerType === 'touch' ? p : null; hs.tgt = { x: clamp(p.x, M.X0, M.X1), y: clamp(p.y - off, M.Y0, M.Y1) };
      } else if (uv.drag && uv.stage === 'play') {
        if (hyp(e.clientX - uv.drag.x0, e.clientY - uv.drag.y0) > 10) uv.drag.moved = true;
        uv.lens = { x: clamp(p.x, -300, 300), y: clamp(p.y, -200, 200) };
      } else if (e.pointerType === 'mouse' && uv.stage === 'play') uv.lens = { x: clamp(p.x, -300, 300), y: clamp(p.y, -200, 200) };
    };
    canvas.onpointerup = (e) => {
      if (tab === 'hover') { hs.drag = false; hs.finger = null; return; }
      const d = uv.drag; uv.drag = null;
      if (!d || d.moved || uv.stage !== 'play') return;
      const p = toWorld(e), j = hitLight(p);
      if (j >= 0) uvPick(j);
    };
    canvas.onpointercancel = () => { hs.drag = false; hs.finger = null; uv.drag = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  /** 點到哪一盞燈管（燈管、柱子、餵食器都算）。 */
  function hitLight(p) {
    let best = -1, bd = 1e9;
    uv.items.forEach((it, i) => {
      if (it.picked) return;
      const top = it.base - 116 * it.sc, dx = Math.abs(p.x - it.x);
      if (dx < 30 * it.sc && p.y > top - 10 && p.y < it.base) { const d = dx + Math.abs(p.y - (it.base - 85 * it.sc)) * 0.2; if (d < bd) { bd = d; best = i; } }
    });
    return best;
  }
  // 鍵盤：玩法一用方向鍵移動、空白鍵蟄伏；玩法二用 ← → 換燈管、Enter 選
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-round], .panel button')) {
      if (!(tab === 'hover' && hs.stage === 'fly' && t.id === 'torpor' && e.key.startsWith('Arrow'))) return;
    }
    if (tab === 'hover') {
      if (hs.stage === 'fly' && !hs.demo) {
        const map = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
        const m = map[e.key] || map[e.key.toLowerCase?.()];
        if (m) { if (m[0]) hs.keys.x = m[0]; if (m[1]) hs.keys.y = m[1]; e.preventDefault(); return; }
        if (e.key === ' ' || e.key === 'Enter' || e.key === 'z' || e.key === 'Z') { if (!e.repeat) pressTorpor(); e.preventDefault(); }
      } else if (hs.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startFlight(); e.preventDefault(); }
    } else {
      if (uv.stage === 'play') {
        const free = uv.items.map((it, i) => i).filter((i) => !uv.items[i].picked).sort((a, b) => uv.items[a].x - uv.items[b].x || uv.items[a].base - uv.items[b].base);
        if (!free.length) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          const at = free.indexOf(uv.focus), k = at < 0 ? 0 : (at + (e.key === 'ArrowRight' ? 1 : free.length - 1)) % free.length;
          uv.focus = free[k]; const it = uv.items[uv.focus]; uv.lens = { x: it.x, y: it.base - 85 * it.sc }; e.preventDefault();
        } else if (e.key === 'Enter' || e.key === ' ') { if (!e.repeat) uvPick(free.includes(uv.focus) ? uv.focus : free[0]); e.preventDefault(); }
      } else if (uv.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { uvStart(); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if ((k === 'ArrowLeft' || k === 'a') && hs.keys.x === -1) hs.keys.x = 0;
    if ((k === 'ArrowRight' || k === 'd') && hs.keys.x === 1) hs.keys.x = 0;
    if ((k === 'ArrowUp' || k === 'w') && hs.keys.y === -1) hs.keys.y = 0;
    if ((k === 'ArrowDown' || k === 's') && hs.keys.y === 1) hs.keys.y = 0;
  });
  window.addEventListener('blur', () => { hs.keys = { x: 0, y: 0 }; hs.drag = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'hover') { stepHover(dt); drawHover(); } else { stepUV(dt); drawUV(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { hs.lv = unlockedLevel(); hs.s = M.start(hs.lv); }
  uvSetup(uvUnlocked());
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__hoverbird = { hs, uv, M, startFlight, retry, demo, selectLevel, setTab, pressTorpor, uvStart, uvPick, uvNext, uvRetry, uvSelect, uvSetup, play(i) { if (i !== undefined) hs.lv = i; resetFlight(); hs.auto = true; startFlight(); }, uvSolve() { const R = roundNow(); const j = uv.items.findIndex((it) => !it.picked && it.kind === R.target); if (j >= 0) uvPick(j); return j; }, uvWrong() { const R = roundNow(); const j = uv.items.findIndex((it) => !it.picked && it.kind !== R.target); if (j >= 0) uvPick(j); return j; }, get records() { return records; }, get best() { return best; }, get uvDone() { return uvDone; }, get cam() { return cam; } };
})();
