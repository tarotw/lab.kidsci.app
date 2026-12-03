'use strict';
// 深海巨眼大魷魚——當巨烏賊和大王酸漿魷在漆黑深海抓魚、看遠方的光暈躲抹香鯨（深海巨怪），
// 再當科學家用紅光和電子水母把巨烏賊請到鏡頭前（美杜莎攝影機）。規則和數字來自 glowsquid-model.js。
(() => {
  const C = window.CONFIG, M = window.GlowsquidModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";

  // ---------- 文字 ----------
  const LV_TEXT = {
    lantern: { ico: '✨', name: ['抓發光小魚', 'Catch glowing fish'], short: ['發光魚', 'Glow fish'] },
    halo: { ico: '🐋', name: ['遠方的光暈', 'A glow far away'], short: ['光暈', 'Far glow'] },
    light: { ico: '🔦', name: ['開燈抓大魚', 'Headlights on'], short: ['探照燈', 'Headlights'] },
    trade: { ico: '⚖️', name: ['開燈還是關燈？', 'Lights on or off?'], short: ['開關燈', 'On or off'] },
    final: { ico: '🌊', name: ['南冰洋大狩獵', 'Southern Ocean showdown'], short: ['大狩獵', 'Showdown'] },
  };
  const WHO_TEXT = { giant: ['巨烏賊', 'Giant squid'], colossal: ['大王酸漿魷', 'Colossal squid'] };
  const READY = {
    lantern: ['你是<b>巨烏賊</b>！深海一片漆黑，只看得到小魚身上<b>一閃一閃的藍點</b>。<b>按畫面</b>游過去，靠近了按 <b>🦑 抓！</b> 小心：魚<b>正在扭</b>的時候，鋸齒吸盤會滑掉。抓 5 條！', 'You are a <b>giant squid</b>! The deep sea is pitch black. All you can see are the <b>blinking blue dots</b> on little fish. <b>Tap the screen</b> to swim, and press <b>🦑 Grab!</b> when one is close. Careful: if a fish is <b>wriggling</b>, your toothed suckers slip off. Catch 5!'],
    halo: ['巨烏賊有<b>足球大的眼睛</b>。抹香鯨游過時會把會發光的小生物攪亮，遠方出現<b>藍綠色光暈</b>，就是牠來了！<b>往牠路線的旁邊游</b>，別被牠的聲納找到。', 'A giant squid has eyes <b>as big as a football</b>. When a sperm whale swims by it stirs up tiny glowing creatures, so a <b>blue-green glow</b> in the distance means it is coming! <b>Swim off to the side of its path</b> so its sonar does not find you.'],
    light: ['換你當<b>大王酸漿魷</b>！南冰洋的大魚身上不會發光，按 <b>💡 探照燈</b>，眼睛上的發光器會像車燈照亮前面。你的<b>鉤爪會旋轉</b>，魚再怎麼扭都抓得住！', 'Now you are a <b>colossal squid</b>! The big fish of the Southern Ocean do not glow, so press <b>💡 Headlights</b> and the light organs on your eyes light up the way ahead. Your <b>hooks can swivel</b>, so even a wriggling fish cannot escape!'],
    trade: ['開燈抓魚很方便，可是眼睛被亮光照著，<b>遠方很暗的光暈就看不見</b>了（只看得到藍色虛線圈裡面）。要常常<b>關燈看一下遠方</b>！', 'Hunting with your headlights on is easy, but with light in your eyes <b>you cannot see a faint glow far away</b> (only inside the dotted blue circle). <b>Switch off now and then</b> to look into the distance!'],
    final: ['最後一關：抹香鯨會<b>一隻接一隻</b>來，還會轉彎找你。開燈抓 8 條魚、關燈看光暈；要是被聲納找到，等牠的嘴<b>衝進紅圈</b>再按 <b>💨 噴水</b>閃開！', 'Final level: sperm whales come <b>one after another</b> and turn to look for you. Light up to catch 8 fish and switch off to watch for glows. If the sonar finds you, wait until its mouth <b>enters the red ring</b>, then press <b>💨 Jet</b> to dodge!'],
  };
  const WIN = {
    lantern: ['<b>吃飽了！</b>巨烏賊的吸盤裡有一圈<b>鋸齒硬環</b>，抓得很牢；可是魚扭得太厲害，還是會滑掉。下一關：小心抹香鯨！', '<b>Full up!</b> Each giant squid sucker has a ring of <b>tiny teeth</b> that grips hard, but a fish that wriggles too much can still slip away. Next level: watch out for sperm whales!'],
    halo: ['<b>你躲過抹香鯨了！</b>巨眼看得到很遠的光暈——比抹香鯨用聲納找到魷魚的距離還遠，可以先溜。你拿到一張紀錄卡！', '<b>You escaped the sperm whale!</b> Giant eyes can see a glow from further away than the whale’s sonar can find a squid, so you can slip away first. You got a record card!'],
    light: ['<b>開燈抓魚成功！</b>大王酸漿魷的眼睛朝前、眼睛上有發光器；鉤爪會跟著轉，大魚扭也逃不掉。', '<b>Headlight hunting works!</b> A colossal squid’s eyes face forward and carry light organs, and its hooks swivel, so even a wriggling fish cannot get away.'],
    trade: ['<b>開燈、關燈你都會了！</b>要抓魚就開燈，要看遠方就關燈。最後一關：南冰洋大狩獵！', '<b>You can do lights on and lights off!</b> Lights on to hunt, lights off to look far away. Last level: the Southern Ocean showdown!'],
    final: ['<b>你是南冰洋霸主！</b>2025 年，科學家第一次拍到活的大王酸漿魷——只是一隻大約 30 公分的透明小寶寶。長大的大王酸漿魷怎麼生活，還有好多祕密！', '<b>You rule the Southern Ocean!</b> In 2025 scientists filmed a living colossal squid for the first time: a see-through baby only about 30 cm long. How the grown-ups live is still full of secrets!'],
  };
  const FAIL = {
    lit: ['<b>被抹香鯨找到了！</b>你一直開著燈，眼睛看不到遠方的光暈，等你發現，牠已經很近了。', '<b>The sperm whale found you!</b> Your headlights were on the whole time, so you could not see the glow far away until it was very close.'],
    nodash: ['<b>被抹香鯨咬到了！</b>被牠的聲納找到以後，只靠游泳是逃不掉的。', '<b>The sperm whale got you!</b> Once its sonar has found you, swimming alone is too slow to escape.'],
    early: ['<b>噴水太早了！</b>抹香鯨還沒衝過來，轉個彎又追上你。', '<b>You jetted too early!</b> The whale had not lunged yet, so it turned and caught up with you.'],
    late: ['<b>被抹香鯨追上了！</b>你游進了牠的聲納前面。', '<b>The sperm whale caught you!</b> You swam right in front of its sonar.'],
    time: ['<b>時間到，肚子還是餓的。</b>', '<b>Time is up, and you are still hungry.</b>'],
  };
  const FIX = {
    lit: ['改進：<b>常常關燈</b>看一下遠方，看到藍綠色光暈就往旁邊游。', 'Fix: <b>switch off often</b> to look far away, and swim aside when you see a blue-green glow.'],
    nodash: ['改進：牠的嘴衝進<b>紅圈</b>時，按 <b>💨 噴水</b>往旁邊閃。', 'Fix: when its mouth enters the <b>red ring</b>, press <b>💨 Jet</b> to dodge sideways.'],
    early: ['改進：等牠的嘴衝進<b>紅圈</b>再噴水。', 'Fix: wait until its mouth is <b>inside the red ring</b> before you jet.'],
    late: ['改進：看到光暈就<b>先往牠路線的旁邊</b>游，不是往前或往後；被找到了就等紅圈再噴水。', 'Fix: when you see the glow, swim <b>to the side of its path</b>, not forwards or back. If it finds you, jet when it reaches the red ring.'],
    timeGiant: ['改進：等魚<b>不扭</b>的時候再抓，鋸齒吸盤才不會滑掉。', 'Fix: wait until the fish <b>stops wriggling</b> before you grab, so your toothed suckers hold.'],
    timeColossal: ['改進：<b>開燈</b>才看得到大魚，照到了再游過去抓。', 'Fix: <b>turn on your headlights</b> to see the big fish, then swim over and grab.'],
  };
  const REC = {
    beak: { ico: '🐋', name: ['抹香鯨胃裡的線索', 'A clue in a whale'], text: ['1925 年，科學家從一隻抹香鯨的胃裡找到兩團大魷魚的手臂，第一次描述了大王酸漿魷。抹香鯨真的很愛吃大魷魚！', 'In 1925 scientists described the colossal squid for the first time, from two clusters of arms found in a sperm whale’s stomach. Sperm whales really do eat giant squid!'], how: ['被抹香鯨抓到一次', 'Get caught once'] },
    photo: { ico: '📷', name: ['第一張活巨烏賊照片', 'First live photo'], text: ['2004 年 9 月 30 日，日本小笠原群島外海 900 公尺深，綁著釣餌的相機第一次拍到活的巨烏賊。牠被纏住四個多小時，最後弄斷一條觸手才逃走。', 'On 30 September 2004, 900 m deep off Japan’s Ogasawara Islands, a camera on a baited line took the first photos of a living giant squid. It was stuck for over four hours before it broke off a tentacle and escaped.'], how: ['過第 2 關', 'Clear level 2'] },
    video: { ico: '🎥', name: ['第一段野生巨烏賊影片', 'First wild video'], text: ['2012 年，小笠原群島外海：美杜莎攝影機用紅光和電子水母，第一次在深海拍到野生巨烏賊的影片。同一趟，潛水艇也在大約 630 公尺深拍到牠。', 'In 2012, off the Ogasawara Islands, the Medusa camera with its red light and electronic jellyfish filmed a wild giant squid in the deep sea for the first time. On the same trip a submersible also filmed one about 630 m down.'], how: ['完成 2012 任務', 'Finish the 2012 mission'] },
    gulf: { ico: '🌊', name: ['墨西哥灣的巨烏賊', 'Gulf of Mexico squid'], text: ['2019 年 6 月 19 日，墨西哥灣 759 公尺深，美杜莎又拍到一隻 3 公尺多的年輕巨烏賊。牠靠近電子水母，發現不能吃就游走了。這是美國海域第一次。', 'On 19 June 2019, 759 m deep in the Gulf of Mexico, Medusa filmed a young giant squid over 3 m long. It came up to the electronic jellyfish, found it was not food and swam away. It was the first time in US waters.'], how: ['完成 2019 任務', 'Finish the 2019 mission'] },
    colossal: { ico: '🦑', name: ['第一次拍到活的大王酸漿魷', 'First live colossal squid'], text: ['2025 年，南大西洋的南三明治群島附近，遙控潛水機第一次拍到活的大王酸漿魷——一隻大約 30 公分、身體透明的小寶寶。', 'In 2025, near the South Sandwich Islands in the South Atlantic, a remotely operated vehicle filmed a living colossal squid for the first time: a see-through baby about 30 cm long.'], how: ['過第 5 關', 'Clear level 5'] },
  };
  const LAMP_TEXT = {
    white: { ico: '⚪', name: ['白光', 'White light'] },
    red: { ico: '🔴', name: ['紅光', 'Red light'] },
    none: { ico: '⚫', name: ['不開燈', 'No light'] },
  };
  const PAT_TEXT = {
    steady: { ico: '🔵', name: ['一直亮', 'Steady glow'] },
    random: { ico: '✨', name: ['亂亂閃', 'Random blinks'] },
    pinwheel: { ico: '🌀', name: ['轉圈警報', 'Spinning alarm'] },
  };
  const TRIP_TEXT = {
    japan: { ico: '🇯🇵', name: ['2012 小笠原群島', '2012 Ogasawara'], depth: 700 },
    gulf: { ico: '🇺🇸', name: ['2019 墨西哥灣', '2019 Gulf of Mexico'], depth: 759 },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-glowsquid-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-glowsquid-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let tripsDone = load('kidsci-glowsquid-trips', []).filter((k) => M.TRIPS.some((t) => t.id === k));
  const hg = { lv: 0, w: M.create(0, 1), stage: 'ready', mem: {}, demo: false, auto: false, tries: 1, fails: 0, light: false, target: null, keys: { dx: 0, dy: 0 }, grabQ: false, dashQ: false, acc: 0, endT: 0, camX: 0, camY: 0, lastScan: 0, slips: 0, showRec: null, fresh: null, glow: [], snow: [], sonarT: 0, seed: 1 };
  const md = { trip: 'japan', stage: 'lamp', lamp: null, tried: {}, trialT: 0, pattern: null, flashing: false, dist: 1, holdT: 0, patT: 0, t: 0, shots: [], shootT: 0, shutterCd: 0, leaveT: 0, sx: 0.9, flashT: 0, lost: false, released: false };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); hg.fresh = id; save('kidsci-glowsquid-records', records);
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
  /** 抹香鯨的聲納「喀、喀、喀」 */
  function click(gain = 0.07) { tone('square', 2200, 1400, 0.025, gain); }
  function whoosh() { burst('bandpass', 500, 2400, 0.35, 0.3, 0, 1.2); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, s = 1;
  let narrow = false;
  // 深海巨怪：鏡頭跟著魷魚；美杜莎攝影機：固定的畫面
  let ox = 0, oy = 0;   // 世界座標 (0,0) 在螢幕上的位置
  function fitView() {
    if (tab === 'hunt') { s = Math.min(cw / 820, ch / 520); if (narrow) s *= 1.12; ox = cw / 2 - hg.camX * s; oy = ch / 2 - hg.camY * s; }
    else if (narrow) { s = Math.min(cw / 820, ch / 560); ox = cw / 2 - 15 * s; oy = ch / 2; }   // 手機：裁掉兩邊的空水，畫面大一點
    else { s = Math.min(cw / 1000, ch / 600); ox = cw / 2; oy = ch / 2; }
  }
  const sx = (x) => ox + x * s, sy = (y) => oy + y * s;
  const wx = (px) => (px - ox) / s, wy = (py) => (py - oy) / s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fitView();
  }
  function world() { const j = shake > 0 ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (ox + rnd(-j, j)), dpr * (oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  /** 世界座標的標籤（會被夾在畫面裡） */
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(4,10,24,.88)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi)), py = clamp(sy(y), size, ch - size);
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, py);
    ctx.fillStyle = color; ctx.fillText(text, px, py);
    world();
  }
  /** 螢幕座標的標籤 */
  const slabel = (text, px, py, o) => label(text, wx(px), wy(py), o);
  // 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開
  const floats = [];
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const now = performance.now();
    for (let i = floats.length - 1; i >= 0; i--) if (now - floats[i].t > 1500 || !floats[i].el.isConnected) floats.splice(i, 1);
    const same = floats.find((f) => f.text === text);
    if (same) { same.el.style.animation = 'none'; void same.el.offsetWidth; same.el.style.animation = ''; same.t = now; return; }
    const el = document.createElement('span');
    const slot = floats.length;
    el.textContent = text;
    // 位置固定在畫面上方三分之一，第二句、第三句往下排，不會疊在一起
    void x; void y;
    el.style.left = `${cw / 2}px`; el.style.top = `${clamp(ch * 0.3 + slot * (narrow ? 38 : 48), 60, ch - 40)}px`;
    box.append(el); floats.push({ text, el, t: now });
    setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：氣泡、亮點、彩帶 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy -= 40 * dt; p.vx *= 1 - dt * 2; }
      else if (p.kind === 'confetti') { p.vy += 90 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(190,230,255,${0.7 * a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(${p.col || '150,255,230'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, n = 14, col) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(30, 130); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.5), rnd(0.4, 0.9), col); } }
  function bubbles(x, y, n = 10, ax = 0, ay = 0) { for (let i = 0; i < n; i++) puff(x + rnd(-12, 12), y + rnd(-12, 12), -ax * rnd(60, 160) + rnd(-30, 30), -ay * rnd(60, 160) + rnd(-30, 30), 'bubble', rnd(2, 5), rnd(0.6, 1.2)); }

  // ---------- 畫魷魚、魚、抹香鯨 ----------
  /** 魷魚：(0,0) 是頭，+x 是手臂伸出去的方向。who: giant / colossal。strike：觸手要抓的點（本地座標） */
  function drawSquid(who, t, { strike = null, tint = null, glow = true, speed = 0 } = {}) {
    const giant = who === 'giant';
    const body = tint || (giant ? ['#e0745a', '#9c3a2c'] : ['#c9506e', '#6e2140']);
    const sw = Math.sin(t * 5) * (0.5 + Math.min(1, speed / 100));
    // 觸手（兩條長的）
    for (const d of [-1, 1]) {
      let tx = giant ? 150 : 112, ty = d * (10 + 6 * Math.sin(t * 3 + d));
      if (strike) { tx = strike.x; ty = strike.y + d * 6; }
      ctx.strokeStyle = body[1]; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(10, d * 4); ctx.quadraticCurveTo(tx * 0.5, d * 8 + sw * 8 * d, tx, ty); ctx.stroke();
      ctx.fillStyle = body[0]; ctx.beginPath(); ctx.ellipse(tx, ty, giant ? 11 : 13, 4.5, Math.atan2(ty - d * 8, tx * 0.5), 0, 7); ctx.fill();
      if (!giant) { ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 1.2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(tx + k * 5, ty - 1, 2.4, Math.PI * 0.2, Math.PI * 1.3); ctx.stroke(); } }
      else { ctx.fillStyle = '#ffd9c4'; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(tx + k * 5, ty, 1.5, 0, 7); ctx.fill(); } }
    }
    // 八隻手臂
    for (let k = 0; k < 8; k++) {
      const a = (k - 3.5) * 0.11, len = 46 + (k % 3) * 6, wig = Math.sin(t * 4 + k) * 5;
      ctx.strokeStyle = body[0]; ctx.lineWidth = 4.2 - Math.abs(k - 3.5) * 0.3;
      ctx.beginPath(); ctx.moveTo(8, a * 30); ctx.quadraticCurveTo(len * 0.55, a * len + wig, len, a * len * 1.3 - wig * 0.6); ctx.stroke();
    }
    // 身體（外套膜）和鰭
    const g = ctx.createLinearGradient(0, -16, 0, 16); g.addColorStop(0, body[0]); g.addColorStop(1, body[1]);
    ctx.fillStyle = g;
    const len = giant ? 104 : 92, wid = giant ? 15 : 21;
    ctx.beginPath(); ctx.moveTo(-6, -wid); ctx.quadraticCurveTo(-len * 0.6, -wid * 1.15, -len, 0); ctx.quadraticCurveTo(-len * 0.6, wid * 1.15, -6, wid); ctx.closePath(); ctx.fill();
    ctx.fillStyle = body[1];
    if (giant) { ctx.beginPath(); ctx.moveTo(-len + 24, 0); ctx.quadraticCurveTo(-len + 8, -17 - sw * 2, -len - 4, 0); ctx.quadraticCurveTo(-len + 8, 17 + sw * 2, -len + 24, 0); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(-len + 40, 0); ctx.quadraticCurveTo(-len + 10, -36 - sw * 3, -len - 6, 0); ctx.quadraticCurveTo(-len + 10, 36 + sw * 3, -len + 40, 0); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.ellipse(-len * 0.45, -wid * 0.45, len * 0.32, 3, 0, 0, 7); ctx.fill();
    // 頭
    ctx.fillStyle = body[0]; ctx.beginPath(); ctx.ellipse(4, 0, 16, giant ? 15 : 17, 0, 0, 7); ctx.fill();
    // 眼睛：巨烏賊長在兩邊；大王酸漿魷朝前，旁邊有發光器
    for (const d of [-1, 1]) {
      const ex = giant ? 3 : 9, ey = d * (giant ? 13 : 9), er = giant ? 8.5 : 8;
      if (!giant && glow) { const gg = ctx.createRadialGradient(ex - 4, ey, 0, ex - 4, ey, 22); gg.addColorStop(0, 'rgba(160,230,255,.55)'); gg.addColorStop(1, 'rgba(160,230,255,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ex - 4, ey, 22, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, 7); ctx.fill();
      ctx.fillStyle = '#10131c'; ctx.beginPath(); ctx.arc(ex + (giant ? 0 : 3), ey + (giant ? d * 2.5 : 0), er * 0.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 1.5, ey - 2, 1.6, 0, 7); ctx.fill();
      if (!giant) { ctx.fillStyle = glow ? '#bff1ff' : '#55707a'; ctx.beginPath(); ctx.roundRect(ex - 12, ey - 2, 7, 4, 2); ctx.fill(); }
    }
  }
  function drawFish(f, kind, a, wig) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.h + (wig ? Math.sin(time * 34) * 0.4 : 0)); ctx.globalAlpha = a;
    if (kind === 'lantern') {
      ctx.scale(1.35, 1.35);
      ctx.fillStyle = '#3b4a66'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 6, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-22, -6); ctx.lineTo(-22, 6); ctx.fill();
      ctx.fillStyle = '#e6ecf5'; ctx.beginPath(); ctx.arc(9, -1.5, 2.6, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = '#7c7f86'; ctx.beginPath(); ctx.ellipse(0, 0, 27, 9, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-36, -10); ctx.lineTo(-36, 10); ctx.fill();
      ctx.fillStyle = '#5f6168'; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(4, -15); ctx.lineTo(10, -8); ctx.fill();
      ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.arc(17, -2.5, 3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3e3f45'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(26, 2); ctx.lineTo(16, 4); ctx.stroke();
    }
    if (wig) { ctx.strokeStyle = 'rgba(255,240,170,.9)'; ctx.lineWidth = 1.6; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-4, d * 12); ctx.quadraticCurveTo(0, d * 17, 4, d * 12); ctx.quadraticCurveTo(8, d * 7, 12, d * 12); ctx.stroke(); } }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  /** 燈籠魚身上的發光點 */
  function drawPhotophores(f, a) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.h); ctx.scale(1.35, 1.35);
    for (let k = 0; k < 5; k++) {
      const px = -8 + k * 4.2, py = 4.5, g = ctx.createRadialGradient(px, py, 0, px, py, 9);
      g.addColorStop(0, `rgba(150,240,255,${0.95 * a})`); g.addColorStop(1, 'rgba(80,200,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  /** 抹香鯨：(0,0) 是嘴巴前端，+x 是前面 */
  function drawWhale(open, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = '#2c3646';
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(4, -6, 0, 18); ctx.lineTo(-110, 34); ctx.quadraticCurveTo(-200, 30, -250, 8); ctx.lineTo(-250, -2); ctx.quadraticCurveTo(-190, -34, -110, -40); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-246, 2); ctx.lineTo(-290, -26); ctx.quadraticCurveTo(-276, 4, -290, 32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3d4a5e'; ctx.beginPath(); ctx.ellipse(-60, -22, 52, 8, 0, 0, 7); ctx.fill();
    // 下巴
    ctx.save(); ctx.translate(-80, 22); ctx.rotate(open ? 0.45 : 0.04);
    ctx.fillStyle = '#3a4659'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(74, -2); ctx.lineTo(74, 4); ctx.lineTo(0, 10); ctx.fill();
    ctx.fillStyle = '#f4efe2'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(18 + k * 8, -2); ctx.lineTo(21 + k * 8, -8); ctx.lineTo(24 + k * 8, -2); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#0c0f16'; ctx.beginPath(); ctx.arc(-74, 10, 3, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // ---------- 玩法一：深海巨怪 ----------
  const DT = 1 / 60;
  const lvNow = () => M.level(hg.lv);
  const who = () => lvNow().who;
  function resetDive() {
    hg.seed = (hg.seed * 31 + 7 + hg.tries) % 100000;
    Object.assign(hg, { w: M.create(hg.lv, hg.demo ? 3 : hg.seed), stage: 'ready', mem: {}, demo: false, auto: false, target: null, grabQ: false, dashQ: false, acc: 0, endT: 0, camX: 0, camY: 0, lastScan: 0, slips: 0, glow: [], sonarT: 0 });
    hg.light = false; hg.keys = { dx: 0, dy: 0 };
    parts.length = 0; stopRoar(); setPlaying();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); hg.lv = i; hg.tries = 1; hg.showRec = null; resetDive(); pop(560, 0.1); renderPanel();
  }
  function startDive(demo = false) {
    if (hg.stage === 'play') return;
    ac(); if (hg.stage !== 'ready' || demo) resetDive();
    if (demo) hg.w = M.create(hg.lv, 3);
    hg.demo = !!demo; hg.stage = 'play'; hg.showRec = null; hg.fresh = null;
    hg.light = false; hg.lastScan = 0;
    tone('sine', 220, 90, 0.8, 0.12); bubbles(0, 0, 14); setRoar(0.06, 140, 1.2);
    setPlaying(); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (hg.stage === 'play') return; hg.tries++; resetDive(); startDive(); }
  function demo() { if (hg.stage === 'play') return; resetDive(); startDive(true); }
  function grab() { if (hg.stage !== 'play' || hg.demo) return; ac(); hg.grabQ = true; }
  function dash() { if (hg.stage !== 'play' || hg.demo || !lvNow().whale) return; ac(); hg.dashQ = true; }
  function toggleLight(on) {
    if (hg.stage !== 'play' || hg.demo || !M.WHO[who()].lamp) return;
    ac(); hg.light = on === undefined ? !hg.light : !!on;
    if (!hg.light) hg.lastScan = hg.w.t;
    tone('sine', hg.light ? 700 : 420, hg.light ? 1100 : 260, 0.12, 0.07);
    $('#lamp')?.setAttribute('aria-pressed', String(hg.light));
    hgKey = ''; updateHunt();
  }
  function finish(r) {
    const w = hg.w; hg.endT = 0; stopRoar(); hg.fresh = null;
    if (r === 'win') {
      hg.stage = 'win';
      confetti(w.sq.x, w.sq.y - 40); ding(); setTimeout(() => ding(), 260);
      floatText(T('吃飽了！', 'Full up!'), w.sq.x, w.sq.y - 120);
      if (!hg.demo) {
        if (!cleared.includes(hg.lv)) { cleared.push(hg.lv); save('kidsci-glowsquid-levels', cleared); }
        if (lvNow().id === 'halo') unlock('photo');
        if (lvNow().id === 'final') unlock('colossal');
      }
    } else {
      hg.stage = 'fail'; hg.fails++;
      if (r === 'eaten') { boom(0.8); if (!reduce) shake = 0.6; sparks(w.sq.x, w.sq.y, 30, '255,140,120'); bubbles(w.sq.x, w.sq.y, 30); if (!hg.demo) unlock('beak'); }
      else tone('sine', 400, 160, 0.6, 0.14);
    }
    setPlaying(); renderPanel();
  }
  function huntInput() {
    const w = hg.w;
    if (hg.demo || hg.auto) { const inp = M.autopilot(w, hg.mem); hg.light = !!inp.light; return inp; }
    const inp = { light: hg.light, grab: hg.grabQ, dash: hg.dashQ };
    hg.grabQ = false; hg.dashQ = false;
    if (hg.keys.dx || hg.keys.dy) { inp.dx = hg.keys.dx; inp.dy = hg.keys.dy; hg.target = null; }
    else if (hg.target) { inp.tx = hg.target.x; inp.ty = hg.target.y; }
    return inp;
  }
  function onEvent(e) {
    const w = hg.w;
    if (e.type === 'catch') {
      ding(); sparks(e.x, e.y, 16, '255,230,150');
      floatText(e.hooks && e.wiggle ? T('鉤爪轉一下，抓住！', 'Hooks swivel, got it!') : '+1 🐟', e.x, e.y - 40);
    } else if (e.type === 'slip') { hg.slips++; tone('sine', 700, 260, 0.25, 0.12); floatText(T('滑掉了！', 'It slipped!'), e.x, e.y - 40); }
    else if (e.type === 'miss') { burst('highpass', 2600, 1200, 0.12, 0.05); }
    else if (e.type === 'spot') { tone('sine', 1320, 1760, 0.5, 0.06); setTimeout(() => tone('sine', 1760, 1320, 0.5, 0.05), 160); floatText(T('✨ 遠方有光暈！', '✨ A glow out there!'), w.sq.x, w.sq.y - 150); }
    else if (e.type === 'detect') { for (let k = 0; k < 6; k++) setTimeout(() => click(0.09), k * 70); floatText(T('被聲納找到了！', 'Sonar found you!'), w.sq.x, w.sq.y - 150); }
    else if (e.type === 'lunge') { tone('sawtooth', 90, 50, 0.6, 0.12); }
    else if (e.type === 'dash') { whoosh(); bubbles(e.x, e.y, 18, e.ax, e.ay); }
    else if (e.type === 'dodge') { pop(880, 0.1); floatText(T('閃開了！', 'Dodged!'), w.sq.x, w.sq.y - 120); }
  }
  function stepHunt(dt) {
    stepParts(dt);
    const w = hg.w;
    // 鏡頭慢慢跟著魷魚
    const k = reduce ? 1 : 1 - Math.exp(-dt * 4);
    hg.camX += (w.sq.x - hg.camX) * k; hg.camY += (w.sq.y - hg.camY) * k;
    // 抹香鯨攪亮的發光小生物
    for (const wh of w.whales) {
      if (wh.state === 'gone') continue;
      const n = wh.state === 'cruise' || wh.state === 'leave' ? 3 : 5;
      for (let i = 0; i < n; i++) if (Math.random() < dt * 30) { const back = rnd(0, 260), side = rnd(-55, 55); hg.glow.push({ x: wh.x - Math.cos(wh.h) * back - Math.sin(wh.h) * side, y: wh.y - Math.sin(wh.h) * back + Math.cos(wh.h) * side, life: rnd(1.6, 2.8), max: 2.8, r: rnd(4, 11) }); }
    }
    for (let i = hg.glow.length - 1; i >= 0; i--) { hg.glow[i].life -= dt; if (hg.glow[i].life <= 0) hg.glow.splice(i, 1); }
    if (hg.glow.length > 900) hg.glow.splice(0, hg.glow.length - 900);
    if (hg.stage === 'play') {
      hg.acc += dt * (hg.speed || 1);   // speed 只給測試用
      while (hg.acc >= DT && hg.stage === 'play') {
        hg.acc -= DT;
        w.events = [];
        M.step(w, huntInput(), DT);
        for (const e of w.events) onEvent(e);
        if (w.result) { finish(w.result); break; }
      }
      // 聲納：被找到之後「喀喀喀」越來越快
      const h = M.threat(w);
      if (h) { hg.sonarT -= dt; if (hg.sonarT <= 0) { const d = M.dist(h, w.sq); hg.sonarT = clamp(d / 900, 0.05, 0.3); click(0.05); } }
      if (Math.hypot(w.sq.vx, w.sq.vy) > 40 && Math.random() < dt * 12) puff(w.sq.x - Math.cos(w.sq.h) * 90 + rnd(-8, 8), w.sq.y - Math.sin(w.sq.h) * 90 + rnd(-8, 8), rnd(-10, 10), rnd(-10, 10), 'spark', rnd(1, 2.2), rnd(0.5, 1.1), '120,230,255');
    } else if (hg.stage === 'win' || hg.stage === 'fail') hg.endT += dt;
    updateHunt();
  }
  const SNOW = Array.from({ length: 90 }, () => ({ x: Math.random() * 1400, y: Math.random() * 1000, r: rnd(0.6, 1.8), v: rnd(4, 12) }));
  function marineSnow(camX, camY, alpha = 0.5) {
    const W = 1400, H = 1000;
    ctx.fillStyle = `rgba(200,220,235,${alpha})`;
    for (const p of SNOW) {
      const x = ((p.x - camX * 0.6) % W + W) % W - W / 2 + camX, y = ((p.y + time * p.v - camY * 0.6) % H + H) % H - H / 2 + camY;
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, 7); ctx.fill();
    }
  }
  function background(top, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, top); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function drawHunt() {
    const w = hg.w, sq = w.sq, lv = lvNow(), wo = M.WHO[lv.who], eye = M.eyeRange({ light: hg.light });
    fitView(); world();
    background(lv.who === 'giant' ? '#04112a' : '#06102a', '#010409');
    marineSnow(hg.camX, hg.camY, 0.35);
    // 抹香鯨攪亮的光暈：只畫眼睛看得到的那些
    ctx.globalCompositeOperation = 'lighter';
    for (const p of hg.glow) {
      const d = Math.hypot(p.x - sq.x, p.y - sq.y), v = clamp((eye + 30 - d) / 70, 0, 1);
      if (v <= 0) continue;
      const a = (p.life / p.max) * v * 0.7, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.4);
      g.addColorStop(0, `rgba(120,255,225,${a})`); g.addColorStop(1, 'rgba(60,200,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.4, 0, 7); ctx.fill();
    }
    // 探照燈
    if (hg.light && wo.lamp) {
      const g = ctx.createRadialGradient(sq.x, sq.y, 10, sq.x, sq.y, M.LIGHT_R);
      g.addColorStop(0, 'rgba(200,240,255,.34)'); g.addColorStop(0.6, 'rgba(140,210,255,.12)'); g.addColorStop(1, 'rgba(140,210,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sq.x, sq.y); ctx.arc(sq.x, sq.y, M.LIGHT_R, sq.h - M.LIGHT_ANG, sq.h + M.LIGHT_ANG); ctx.closePath(); ctx.fill();
    }
    // 自己身邊看得到的一小圈
    { const g = ctx.createRadialGradient(sq.x, sq.y, 0, sq.x, sq.y, M.NEAR + 40); g.addColorStop(0, 'rgba(120,160,200,.10)'); g.addColorStop(1, 'rgba(120,160,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sq.x, sq.y, M.NEAR + 40, 0, 7); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
    // 開燈時：看得到光暈的範圍縮成一小圈
    if (hg.light && wo.lamp && lv.whale) {
      ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(120,220,255,.55)'; ctx.lineWidth = 2 / s; ctx.beginPath(); ctx.arc(sq.x, sq.y, M.EYE_LIT, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      label(T('👁️ 開燈：只看得到這一圈裡的光', '👁️ Lights on: you only see glows in here'), sq.x, sq.y + M.EYE_LIT + 14 / s, { size: narrow ? 11 : 12.5, color: '#bfeaff' });
    }
    // 魚
    for (const f of w.fish) {
      const vis = M.fishVisible(w, f) ? 1 : 0;
      f.va = (f.va ?? 0) + (vis - (f.va ?? 0)) * 0.15;
      const blink = lv.fish === 'lantern' && M.blinking(f, w.t), d = Math.hypot(f.x - sq.x, f.y - sq.y);
      if (blink && d < M.EYE_FAR) { ctx.globalCompositeOperation = 'lighter'; drawPhotophores(f, clamp((M.EYE_FAR * 0.75 - d) / 80, 0.15, 1)); ctx.globalCompositeOperation = 'source-over'; }
      if (f.va < 0.03) continue;
      const lit = lv.fish === 'lantern' ? Math.max(0.25, d < M.NEAR ? 1 : 0.55) : 1;
      drawFish(f, lv.fish, f.va * lit, M.thrashing(f, w.t) && d < 260);
    }
    // 抹香鯨的身體：很近、被攪亮的小生物照到，或被探照燈照到才看得到
    for (const wh of w.whales) {
      if (wh.state === 'gone') continue;
      const d = M.dist(wh, sq), hunting = wh.state === 'hunt' || wh.state === 'lunge';
      let a = clamp((Math.min(eye, 260) - d) / 120, 0, 1) * 0.75;
      if (hunting && d < eye + 60) a = Math.max(a, 0.6);
      if (a <= 0.02) continue;
      ctx.save(); ctx.translate(wh.x, wh.y); ctx.rotate(wh.h); if (Math.cos(wh.h) < 0) ctx.scale(1, -1);
      drawWhale(wh.state === 'lunge', a);
      ctx.restore();
    }
    // 魷魚
    drawParts();
    ctx.save(); ctx.translate(sq.x, sq.y); ctx.rotate(sq.h);
    let strike = null;
    if (w.strike) { const lx = w.strike.x - sq.x, ly = w.strike.y - sq.y, c = Math.cos(-sq.h), sn = Math.sin(-sq.h); strike = { x: lx * c - ly * sn, y: lx * sn + ly * c }; }
    if (hg.stage === 'fail' && w.result === 'eaten') ctx.globalAlpha = Math.max(0, 1 - hg.endT * 1.5);
    drawSquid(lv.who, time, { strike, glow: wo.lamp ? hg.light : false, speed: Math.hypot(sq.vx, sq.vy) });
    ctx.restore(); ctx.globalAlpha = 1;
    // 紅圈：被聲納找到時，抹香鯨的嘴進到這裡就要噴水
    const h = M.threat(w);
    if (h && hg.stage === 'play') {
      const d = M.dist(h, sq), inside = d < M.DODGE_R, pulse = 0.5 + 0.5 * Math.sin(time * 18);
      ctx.setLineDash(inside ? [] : [10, 8]); ctx.strokeStyle = inside ? `rgba(255,90,70,${0.7 + 0.3 * pulse})` : 'rgba(255,110,90,.7)'; ctx.lineWidth = (inside ? 4 : 2.5) / s;
      ctx.beginPath(); ctx.arc(sq.x, sq.y, M.DODGE_R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (inside) label(T('💨 噴水！', '💨 Jet!'), sq.x, sq.y - M.DODGE_R - 16 / s, { size: narrow ? 17 : 20, color: '#ffd0c4' });
      else if (!hg.demo) label(T('等牠衝進紅圈……', 'Wait for the red ring…'), sq.x, sq.y - M.DODGE_R - 14 / s, { size: narrow ? 12 : 13.5, color: '#ffc0b0' });
    }
    // 畫面外的光暈：在邊邊畫箭頭
    for (const wh of w.whales) {
      if (wh.state === 'gone' || !M.haloVisible({ ...w, light: hg.light }, wh)) continue;
      const px = sx(wh.x), py = sy(wh.y);
      if (px > 20 && px < cw - 20 && py > 20 && py < ch - 20) continue;
      const a = Math.atan2(py - ch / 2, px - cw / 2), m = 26;
      const ex = clamp(cw / 2 + Math.cos(a) * cw, m, cw - m), ey = clamp(ch / 2 + Math.sin(a) * ch, m + 20, ch - m);
      screen();
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(a);
      const pulse = 0.6 + 0.4 * Math.sin(time * 8);
      ctx.fillStyle = `rgba(120,255,225,${pulse})`; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -11); ctx.lineTo(-3, 0); ctx.lineTo(-8, 11); ctx.closePath(); ctx.fill();
      ctx.restore(); world();
      slabel(T('光暈', 'Glow'), clamp(ex - Math.cos(a) * 34, 30, cw - 30), clamp(ey - Math.sin(a) * 26, 24, ch - 20), { size: 12, color: '#bfffee' });
    }
    // 上面的字
    slabel(`${LV_TEXT[lv.id].ico} ${T(`第 ${hg.lv + 1} 關：`, `Level ${hg.lv + 1}: `)}${L(LV_TEXT[lv.id].name)}`, narrow ? 10 : 14, 18, { size: narrow ? 13 : 15, align: 'left' });
    slabel(`${L(WHO_TEXT[lv.who])} · 🐟 ${w.score} / ${lv.need}`, narrow ? 10 : 14, 40, { size: narrow ? 12.5 : 14, align: 'left', color: '#ffe6a8' });
    // 時間條
    screen();
    const tl = clamp(1 - w.t / lv.time, 0, 1), bx = narrow ? 10 : 14, bw = Math.min(narrow ? 120 : 170, cw - 80), by = 56;
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 7, 4); ctx.fill();
    ctx.fillStyle = tl > 0.3 ? '#94dfe1' : '#ff8a6a'; ctx.beginPath(); ctx.roundRect(bx, by, bw * tl, 7, 4); ctx.fill();
    world();
    if (hg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🦑 開始潛水」', 'Press “🦑 Dive!”'), hg.camX, hg.camY + 150, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (hg.demo && hg.stage === 'play') slabel(T('👀 隊長示範中', '👀 Captain’s demo'), cw / 2, ch - 22, { size: 13, color: '#ffe6a8' });
    // 手指要去的地方
    if (hg.target && hg.stage === 'play' && !hg.demo) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5 / s; ctx.beginPath(); ctx.arc(hg.target.x, hg.target.y, 10 + 3 * Math.sin(time * 6), 0, 7); ctx.stroke(); }
  }

  // ---------- 玩法二：美杜莎攝影機 ----------
  const tripNow = () => M.trip(md.trip);
  const CAM = { x: -300, y: 30 }, JELLY = { x: -110, y: 130 }, VIEW = { x: 110, y: 10, w: 300, h: 230 };
  function resetMedusa(trip = md.trip) {
    Object.assign(md, { trip, stage: trip === 'japan' && !tripsDone.includes('japan') ? 'lamp' : 'lure', lamp: trip === 'japan' && !tripsDone.includes('japan') ? null : 'red', tried: {}, trialT: 0, pattern: null, flashing: false, dist: 1, holdT: 0, patT: 0, t: 0, shots: [], shootT: 0, shutterCd: 0, leaveT: 0, sx: 0.9, flashT: 0, lost: false, released: false });
    parts.length = 0; setPlaying();
  }
  function chooseTrip(id) { if (!M.TRIPS.some((t) => t.id === id)) return; if (id === 'gulf' && !tripsDone.includes('japan')) return; ac(); pop(600, 0.1); resetMedusa(id); renderPanel(); }
  function chooseLamp(id) {
    if (md.stage !== 'lamp' || (md.lamp && md.trialT < 2.2)) return;
    ac(); md.lamp = id; md.trialT = 0; md.tried[id] = true;
    if (id === 'white') { tone('sine', 900, 1400, 0.2, 0.08); }
    else if (id === 'red') { ding(); }
    else tone('sine', 300, 200, 0.3, 0.08);
    renderPanel();
  }
  function choosePattern(id) { if (md.stage !== 'lure' || !M.PATTERNS.some((p) => p.id === id)) return; ac(); md.pattern = id; md.patT = 0; pop(700, 0.08); renderPanel(); }
  function setFlash(on) {
    if (md.stage !== 'lure' || !md.pattern) { md.flashing = false; return; }
    if (on && !md.flashing) { ac(); md.released = false; }
    if (!on && md.flashing && md.dist < 0.9) md.released = true;
    md.flashing = !!on; $('#flash')?.classList.toggle('down', md.flashing);
  }
  function shoot() {
    if (md.stage !== 'shoot' || md.shutterCd > 0) return;
    ac(); md.shutterCd = 0.45;
    tone('square', 1800, 900, 0.05, 0.08); setTimeout(() => tone('square', 1200, 700, 0.05, 0.06), 70);
    md.flashT = 0.25;
    if (M.inFrame(md.sx)) {
      md.shots.push(thumb());
      ding(); floatText(T(`拍到了！${md.shots.length} / ${tripNow().shots}`, `Got it! ${md.shots.length} / ${tripNow().shots}`), VIEW.x, VIEW.y - 60);
      if (md.shots.length >= tripNow().shots) { md.stage = 'leave'; md.leaveT = 0; md.flashing = false; setPlaying(); }
      renderPanel();
    } else { tone('sine', 300, 180, 0.25, 0.1); floatText(T('沒對準，只拍到水！', 'Missed, just water!'), VIEW.x, VIEW.y - 60); }
  }
  /** 把現在的畫面縮成小照片 */
  function thumb() {
    try {
      const c = document.createElement('canvas'); c.width = 150; c.height = 100;
      const x0 = sx(VIEW.x - VIEW.w / 2) * dpr, y0 = sy(VIEW.y - VIEW.h / 2) * dpr, w0 = VIEW.w * s * dpr, h0 = VIEW.h * s * dpr;
      c.getContext('2d').drawImage(canvas, x0, y0, w0, h0, 0, 0, 150, 100);
      return c.toDataURL('image/jpeg', 0.7);
    } catch { return ''; }
  }
  function finishTrip() {
    md.stage = 'done'; setPlaying();
    if (!tripsDone.includes(md.trip)) { tripsDone.push(md.trip); save('kidsci-glowsquid-trips', tripsDone); }
    hg.fresh = null; unlock(md.trip === 'japan' ? 'video' : 'gulf');
    ding(); setTimeout(() => ding(), 240); confetti(VIEW.x, VIEW.y - 40);
    renderPanel();
  }
  function stepMedusa(dt) {
    stepParts(dt);
    const tp = tripNow();
    md.flashT = Math.max(0, md.flashT - dt); md.shutterCd = Math.max(0, md.shutterCd - dt);
    if (md.stage === 'lamp' && md.lamp) {
      const before = md.trialT; md.trialT += dt;
      if (md.lamp === 'white' && before < 1.1 && md.trialT >= 1.1) { burst('bandpass', 400, 1600, 0.4, 0.25); floatText(T('嚇跑了！', 'Scared away!'), VIEW.x + 120, VIEW.y - 40); }
      if (md.lamp === 'red' && md.trialT >= 2.2) { md.stage = 'lure'; renderPanel(); }
      if (before < 2.2 && md.trialT >= 2.2) renderPanel();
    } else if (md.stage === 'lure') {
      md.patT += md.flashing ? dt : 0;
      if (md.flashing) md.holdT += dt;
      const before = md.dist;
      md.dist = M.approachStep(md.dist, md.flashing, md.pattern, tp, dt);
      md.t += dt; md.sx = mix(md.sx, 0.6 * M.squidSwing(md.t, tp) + 0.2, dt);
      if (md.flashing && md.pattern === 'pinwheel' && Math.random() < dt * 4) tone('sine', 1500 + rnd(300), 1700, 0.08, 0.02);
      if (md.dist <= 0) { md.stage = 'shoot'; md.shootT = 0; md.flashing = false; md.lost = false; tone('sine', 220, 440, 0.5, 0.12); setPlaying(); renderPanel(); }
      else if (Math.floor(before * 10) !== Math.floor(md.dist * 10)) updateMedusa(true);
    } else if (md.stage === 'shoot') {
      md.t += dt; md.shootT += dt;
      md.sx = M.squidSwing(md.t, tp);
      if (md.shootT >= tp.stay) { md.stage = 'lure'; md.dist = 0.55; md.lost = true; md.flashing = false; tone('sine', 500, 200, 0.5, 0.1); setPlaying(); renderPanel(); }
    } else if (md.stage === 'leave') {
      md.leaveT += dt; md.t += dt;
      if (md.leaveT >= 2.6) finishTrip();
    }
    updateMedusa();
  }
  function drawEJelly(x, y, r) {
    // 電子水母：一圈 16 顆藍色 LED
    ctx.fillStyle = '#1b2433'; ctx.beginPath(); ctx.arc(x, y, r + 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#46546a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#0d131d'; ctx.beginPath(); ctx.arc(x, y, r - 8, 0, 7); ctx.fill();
    const on = md.flashing || (md.stage === 'shoot' && md.pattern === 'pinwheel');
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2, lx = x + Math.cos(a) * r, ly = y + Math.sin(a) * r;
      let b = 0;
      if (on) {
        if (md.pattern === 'steady') b = 0.7;
        else if (md.pattern === 'random') b = (Math.sin(time * 13 + k * 7.3) * Math.sin(time * 5.1 + k * 2.1)) > 0.35 ? 1 : 0.1;
        else { const head = (time * 9) % 16, dd = (head - k + 16) % 16; b = dd < 5 ? 1 - dd / 5 : 0.05; }
      }
      if (b > 0.05) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 18); g.addColorStop(0, `rgba(90,170,255,${b})`); g.addColorStop(1, 'rgba(40,120,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 18, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = b > 0.05 ? `rgb(${150 + 100 * b},${200 + 55 * b},255)` : '#2a3a52'; ctx.beginPath(); ctx.arc(lx, ly, 3.4, 0, 7); ctx.fill();
    }
  }
  function drawMedusa() {
    const tp = tripNow();
    fitView(); world();
    background('#06142e', '#010307');
    marineSnow(0, 0, 0.3);
    const lamp = md.stage === 'lamp' ? md.lamp : 'red';
    // 攝影機的燈光
    if (lamp === 'white' || lamp === 'red') {
      const white = lamp === 'white', a = white ? 0.42 : 0.26;
      const g = ctx.createRadialGradient(CAM.x + 40, CAM.y - 26, 10, CAM.x + 40, CAM.y - 26, 720);
      g.addColorStop(0, white ? `rgba(255,255,240,${a})` : `rgba(255,60,50,${a})`); g.addColorStop(1, white ? 'rgba(255,255,240,0)' : 'rgba(255,40,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(CAM.x + 40, CAM.y - 26); ctx.lineTo(560, -300); ctx.lineTo(560, 320); ctx.closePath(); ctx.fill();
    }
    // 吊著的繩子和攝影機架
    ctx.strokeStyle = '#8b97a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(CAM.x - 30, -320); ctx.lineTo(CAM.x - 30, CAM.y - 40); ctx.stroke();
    ctx.fillStyle = '#d9a43a'; ctx.fillRect(CAM.x - 80, CAM.y - 44, 120, 8);       // 浮力材
    ctx.fillStyle = '#566275'; ctx.fillRect(CAM.x - 76, CAM.y - 36, 6, 110); ctx.fillRect(CAM.x + 30, CAM.y - 36, 6, 110); ctx.fillRect(CAM.x - 76, CAM.y + 70, 112, 6);
    ctx.fillStyle = '#c9ced6'; ctx.beginPath(); ctx.roundRect(CAM.x - 60, CAM.y - 8, 86, 30, 10); ctx.fill();            // 攝影機
    ctx.fillStyle = '#20252e'; ctx.beginPath(); ctx.arc(CAM.x + 28, CAM.y + 7, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#4fa3ff'; ctx.beginPath(); ctx.arc(CAM.x + 30, CAM.y + 5, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#9aa3b0'; ctx.beginPath(); ctx.roundRect(CAM.x - 50, CAM.y + 32, 70, 22, 8); ctx.fill();               // 電池
    ctx.fillStyle = '#3a404b'; ctx.beginPath(); ctx.roundRect(CAM.x + 18, CAM.y - 36, 26, 18, 5); ctx.fill();               // 燈
    ctx.fillStyle = lamp === 'white' ? '#ffffee' : lamp === 'red' ? '#ff4a3a' : '#2a2f38'; ctx.beginPath(); ctx.arc(CAM.x + 44, CAM.y - 27, 6, 0, 7); ctx.fill();
    // 電子水母的桿子
    ctx.strokeStyle = '#566275'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(CAM.x + 30, CAM.y + 72); ctx.lineTo(JELLY.x - 30, JELLY.y); ctx.stroke();
    drawEJelly(JELLY.x, JELLY.y, 30);
    label(T('電子水母', 'E-Jelly'), JELLY.x, JELLY.y + 58, { size: narrow ? 11 : 12.5, color: '#b8d8ff' });
    label(T('美杜莎攝影機', 'Medusa camera'), CAM.x - 18, CAM.y + 100, { size: narrow ? 11 : 12.5, color: '#e6ecf5' });
    // 巨烏賊
    let sqx = null, sqy = 0, sqa = 0, sqs = 0.9, sqDir = Math.PI;
    if (md.stage === 'lamp' && md.lamp === 'white') {
      const k = md.trialT;
      if (k < 1.1) { sqx = mix(560, 240, Math.sqrt(k / 1.1)); sqa = Math.min(1, k * 2); }
      else { sqx = 240 + (k - 1.1) * 900; sqa = Math.max(0, 1 - (k - 1.1) * 2); sqDir = 0; }
    } else if (md.stage === 'lure' || md.stage === 'shoot' || md.stage === 'leave' || md.stage === 'done') {
      const far = md.stage === 'lure' ? md.dist : 0;
      sqx = VIEW.x + md.sx * (VIEW.w * 0.9) + far * 420; sqy = VIEW.y + Math.sin(md.t * 0.9) * 30 + far * -60; sqa = clamp(1.25 - far * 1.4, 0, 1); sqs = mix(0.95, 0.45, far);
      if (md.stage === 'leave' || md.stage === 'done') {
        const k = md.stage === 'done' ? 3 : md.leaveT;
        if (md.trip === 'japan') { const reach = k < 1.2 ? k / 1.2 : Math.max(0, 1 - (k - 1.2) / 0.6); sqx = mix(sqx, JELLY.x + 150, Math.min(1, k)); sqy = mix(sqy, JELLY.y - 10, Math.min(1, k)); if (k > 1.6) { sqx += (k - 1.6) * 500; sqa = Math.max(0, 1 - (k - 1.6) * 1.2); sqDir = 0; } md.reach = reach; }
        else { sqx += k * k * 130; sqa = Math.max(0, 1 - k * 0.5); if (k > 0.6) sqDir = 0; }
      }
    }
    if (sqx !== null && sqa > 0.02) {
      ctx.save(); ctx.translate(sqx, sqy); ctx.rotate(sqDir); ctx.scale(sqs, sqs * (sqDir === 0 ? 1 : -1)); ctx.globalAlpha = sqa;
      const tint = lamp === 'white' ? ['#f0a089', '#a8503a'] : ['#c2443c', '#5c1c1c'];
      const strike = md.stage === 'leave' && md.trip === 'japan' && md.reach > 0 ? { x: mix(150, (sqx - (JELLY.x + 30)) / sqs, md.reach), y: 0 } : null;
      drawSquid('giant', time, { tint, strike, speed: 60 });
      ctx.restore(); ctx.globalAlpha = 1;
    }
    // 取景框（攝影機看到的畫面中間）
    if (md.stage === 'shoot' || md.stage === 'lure' || md.stage === 'leave') {
      const ok = md.stage === 'shoot' && M.inFrame(md.sx);
      // 牠的頭在中間這一段（|sx| ≤ FRAME）時，整隻都在框框裡
      const bx = VIEW.x - M.FRAME * VIEW.w * 0.9 - 30, fw = M.FRAME * VIEW.w * 1.8 + 150, by = VIEW.y - VIEW.h / 2, bh = VIEW.h, c = 26;
      ctx.strokeStyle = ok ? '#6dff9c' : 'rgba(255,255,255,.55)'; ctx.lineWidth = (ok ? 4 : 2) / s;
      for (const [x0, y0, dx, dy] of [[bx, by, 1, 1], [bx + fw, by, -1, 1], [bx, by + bh, 1, -1], [bx + fw, by + bh, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x0 + dx * c, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, y0 + dy * c); ctx.stroke(); }
      if (md.stage === 'shoot') { const blink = Math.sin(time * 6) > 0; if (blink) { ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(bx + 14, by + 14, 6, 0, 7); ctx.fill(); } label('REC', bx + 36, by + 14, { size: 12, color: '#ffb0a8', align: 'left' }); }
      if (ok) label(T('📸 就是現在！', '📸 Now!'), bx + fw / 2, by + bh + 20, { size: narrow ? 15 : 17, color: '#b6ffcd' });
    }
    drawParts();
    // 不開燈：一片黑
    if (md.stage === 'lamp' && md.lamp === 'none') {
      screen(); ctx.fillStyle = `rgba(0,0,0,${Math.min(0.85, md.trialT)})`; ctx.fillRect(0, 0, cw, ch); world();
      label(T('🎥 黑漆漆，什麼都拍不到……', '🎥 Pitch black, nothing to film…'), 0, 0, { size: narrow ? 15 : 19, color: '#cfd8e6' });
    }
    // 快門閃一下（紅色）
    if (md.flashT > 0) { screen(); ctx.fillStyle = `rgba(255,90,80,${md.flashT * 0.8})`; ctx.fillRect(0, 0, cw, ch); world(); }
    // 上面的字
    slabel(`${TRIP_TEXT[md.trip].ico} ${L(TRIP_TEXT[md.trip].name)} · ${T(`水深 ${TRIP_TEXT[md.trip].depth} 公尺`, `${TRIP_TEXT[md.trip].depth} m deep`)}`, narrow ? 10 : 14, 18, { size: narrow ? 12.5 : 15, align: 'left' });
    if (md.stage === 'lure') {
      // 距離表
      screen();
      const bx = narrow ? 10 : 14, bw = Math.min(narrow ? 130 : 180, cw - 90), by = 40;
      ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 10, 5); ctx.fill();
      ctx.fillStyle = '#ff8a6a'; ctx.beginPath(); ctx.roundRect(bx, by, bw * (1 - md.dist), 10, 5); ctx.fill();
      world();
      slabel(T(`🦑 靠近了 ${Math.round((1 - md.dist) * 100)}%`, `🦑 ${Math.round((1 - md.dist) * 100)}% closer`), (narrow ? 10 : 14), 62, { size: 12, align: 'left', color: '#ffd0c4' });
    }
    if (md.stage === 'shoot') {
      screen();
      const left = clamp(1 - md.shootT / tp.stay, 0, 1), bx = narrow ? 10 : 14, bw = Math.min(narrow ? 130 : 180, cw - 90), by = 40;
      ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 8, 4); ctx.fill();
      ctx.fillStyle = left > 0.3 ? '#94dfe1' : '#ff8a6a'; ctx.beginPath(); ctx.roundRect(bx, by, bw * left, 8, 4); ctx.fill();
      world();
      slabel(T(`📸 ${md.shots.length} / ${tp.shots} 張`, `📸 ${md.shots.length} / ${tp.shots} shots`), narrow ? 10 : 14, 60, { size: 12.5, align: 'left', color: '#e6f2ff' });
    }
  }

  // ---------- 版面 ----------
  function huntTalk() {
    const lv = lvNow(), w = hg.w, wo = M.WHO[lv.who], sq = w.sq;
    if (hg.stage === 'ready') return L(READY[lv.id]) + (hg.fails >= 2 && !hg.demo ? T(' 卡住了嗎？可以先<b>看隊長示範一次</b>。', ' Stuck? <b>Watch the Captain</b> first.') : '');
    if (hg.stage === 'win') return hg.demo ? T('看到了嗎？<b>關燈看遠方、看到光暈往旁邊游</b>，開燈抓魚，被找到就等紅圈再噴水。<b>換你試試看！</b>', 'See? <b>Lights off to look far, swim aside from a glow</b>, lights on to hunt, and jet at the red ring. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (hg.stage === 'fail') {
      const r = w.result === 'time' ? 'time' : w.cause || 'late';
      const fix = r === 'time' ? (wo.hooks ? FIX.timeColossal : FIX.timeGiant) : FIX[r];
      return `${L(FAIL[r])} ${L(fix)}${hg.fresh === 'beak' ? T(' 你拿到一張<b>紀錄卡</b>：抹香鯨真的會吃大魷魚！', ' You got a <b>record card</b>: sperm whales really do eat giant squid!') : ''}`;
    }
    if (hg.demo) return T('看隊長示範：<b>常常關燈看遠方</b>，看到光暈往旁邊游；開燈抓魚；被找到就等紅圈再<b>噴水</b>。', 'Watch the Captain: <b>switch off to look far</b>, swim aside from a glow, light up to hunt, and <b>jet</b> at the red ring.');
    const h = M.threat(w);
    if (h) return M.dist(h, sq) < M.DODGE_R ? T('<b>就是現在！按 💨 噴水！</b>', '<b>Now! Press 💨 Jet!</b>') : T('<b>被聲納找到了！</b>喀喀喀……等牠的嘴衝進<b>紅圈</b>再按 <b>💨 噴水</b>！', '<b>The sonar found you!</b> Click-click-click… wait until its mouth enters the <b>red ring</b>, then press <b>💨 Jet</b>!');
    if (w.whales.some((x) => x.state === 'cruise' && M.haloVisible({ ...w, light: hg.light }, x))) return T('<b>遠方有藍綠色光暈！</b>抹香鯨來了，往牠路線的<b>旁邊</b>游！', '<b>A blue-green glow out there!</b> A sperm whale is coming. Swim <b>to the side</b> of its path!');
    if (wo.lamp && hg.light && lv.whale && w.t - hg.lastScan > 4) return T('開著燈太久了！<b>關燈看一下遠方</b>有沒有光暈。', 'Your lights have been on a while! <b>Switch off and look</b> for a glow.');
    const near = w.fish.filter((f) => M.dist(f, sq) <= M.REACH);
    if (near.length) {
      if (!wo.hooks && near.every((f) => M.thrashing(f, w.t))) return T('牠在<b>扭</b>！等一下下，不扭了再抓……', 'It is <b>wriggling</b>! Wait a moment until it stops…');
      return T('<b>夠近了！按 🦑 抓！</b>', '<b>Close enough! Press 🦑 Grab!</b>');
    }
    if (wo.lamp && !hg.light) return T('黑漆漆的，大魚身上不會發光。按 <b>💡 探照燈</b>照亮前面！', 'Pitch black, and big fish do not glow. Press <b>💡 Headlights</b> to light the way!');
    if (hg.slips >= 2 && !wo.hooks) return T('吸盤的鋸齒環抓不住<b>正在扭</b>的魚。等牠身邊的「〰」不見了再抓！', 'Toothed suckers cannot hold a fish that is <b>wriggling</b>. Wait until the “〰” marks stop!');
    return wo.lamp ? T('看<b>燈照到的地方</b>，找大魚，<b>按畫面</b>游過去。', 'Look where your <b>lights shine</b> for a big fish and <b>tap</b> to swim to it.') : T('找<b>一閃一閃的藍點</b>，<b>按畫面</b>游過去。', 'Look for <b>blinking blue dots</b> and <b>tap</b> to swim over.');
  }
  function medusaTalk() {
    const tp = tripNow();
    if (md.stage === 'lamp') {
      if (!md.lamp) return T('你是深海科學家！先幫<b>美杜莎攝影機</b>選一盞燈。巨烏賊住在幾乎沒有陽光的深海，可是不開燈，攝影機又什麼都拍不到……', 'You are a deep-sea scientist! First choose a light for the <b>Medusa camera</b>. Giant squid live where there is almost no sunlight, but without a light the camera films nothing…');
      if (md.lamp === 'white') return T('<b>白光太亮了！</b>巨烏賊一看到就逃走了。深海動物的眼睛對藍光特別敏感，白光裡就有藍光，突然這麼亮會嚇到牠。<b>換一盞燈！</b>', '<b>White light is too bright!</b> The giant squid fled as soon as it saw it. Deep-sea eyes are very sensitive to blue light, white light contains blue, and such a sudden glare scares them. <b>Try another light!</b>');
      if (md.lamp === 'none') return T('<b>黑漆漆的，什麼都拍不到！</b>攝影機也需要一點光。<b>換一盞燈！</b>', '<b>Pitch black, nothing to film!</b> The camera needs a little light too. <b>Try another light!</b>');
      return T('<b>答對了！</b>深海動物大多<b>看不到紅光</b>，可是攝影機看得到。巨烏賊不知道自己被拍了！', '<b>Right!</b> Most deep-sea animals <b>cannot see red light</b>, but the camera can. The giant squid will not know it is being filmed!');
    }
    if (md.stage === 'lure') {
      if (md.lost) return T('<b>牠游走了！</b>巨烏賊不會一直待著。再<b>按住閃光</b>叫牠回來，這次看準框框再拍。', '<b>It swam off!</b> A giant squid does not stay around for long. <b>Hold Flash</b> to call it back, and aim for the frame this time.');
      if (!md.pattern) return T('現在要請巨烏賊過來。這個圓盤是<b>電子水母</b>，有一圈 16 顆藍色 LED。先選一種<b>閃法</b>，再<b>按住閃光</b>。', 'Now invite the giant squid over. This disc is the <b>electronic jellyfish</b>, with a ring of 16 blue LEDs. Choose a <b>flash pattern</b>, then <b>hold Flash</b>.');
      if (!md.flashing) return md.released ? T('放開了，牠又慢慢退回黑暗裡。<b>按住</b>不要放！', 'You let go, and it is drifting back into the dark. <b>Keep holding!</b>') : T(`選好了：${PAT_TEXT[md.pattern].ico} ${L(PAT_TEXT[md.pattern].name)}。<b>按住閃光</b>，看看巨烏賊會不會來。`, `Chosen: ${PAT_TEXT[md.pattern].ico} ${L(PAT_TEXT[md.pattern].name)}. <b>Hold Flash</b> and see if the giant squid comes.`);
      if (md.pattern === 'steady') return md.patT > 1.5 ? T('一直亮著……巨烏賊<b>沒興趣</b>。深海水母遇到危險時不是這樣閃的，<b>換一種閃法</b>。', 'A steady glow… the giant squid is <b>not interested</b>. A jellyfish in danger does not flash like this. <b>Try another pattern</b>.') : T('一直亮……', 'Glowing steadily…');
      if (md.pattern === 'random') return md.patT > 1.5 ? T('有<b>一點點</b>好奇，可是不夠，牠還是不肯靠近。試試<b>轉圈的光</b>？', 'A <b>tiny bit</b> curious, but not enough to come close. Try the <b>spinning light</b>?') : T('亂亂閃……', 'Blinking randomly…');
      return T('<b>防盜警報響了！</b>深海水母被咬的時候，會發出一圈<b>轉來轉去的藍光</b>，把更大的掠食者叫來。巨烏賊以為有東西吃！<b>繼續按住……</b>', '<b>The burglar alarm is on!</b> When a deep-sea jellyfish is attacked it makes a <b>spinning ring of blue light</b> that calls in bigger hunters. The giant squid thinks there is food! <b>Keep holding…</b>');
    }
    if (md.stage === 'shoot') return T(`<b>牠來了！</b>等牠游進<b>框框中間</b>，框框變綠色再按 <b>📸 拍！</b>（還要 ${tp.shots - md.shots.length} 張）`, `<b>Here it comes!</b> Wait until it swims into the <b>middle of the frame</b> and the frame turns green, then press <b>📸 Shoot!</b> (${tp.shots - md.shots.length} to go)`);
    if (md.stage === 'leave') return md.trip === 'japan' ? T('牠伸出長長的觸手抓向電子水母，以為那是好吃的東西呢！', 'It shoots out its long tentacles at the electronic jellyfish, thinking it is something tasty!') : T('牠靠近一看，發現電子水母<b>不能吃</b>，就游回黑暗裡了。', 'It takes a close look, finds the electronic jellyfish is <b>not food</b>, and swims back into the dark.');
    return md.trip === 'japan' ? T('<b>任務完成，你拿到一張紀錄卡！</b>紅光讓巨烏賊看不到攝影機，電子水母的防盜警報把牠叫過來。下一個任務：2019 年的墨西哥灣，牠待得更短喔！', '<b>Mission complete, you got a record card!</b> Red light kept the camera hidden and the E-Jelly’s burglar alarm called the squid in. Next mission: the Gulf of Mexico in 2019, where it stays for an even shorter time!')
      : T('<b>兩個任務都完成了！</b>巨烏賊一百多年來只在海面或漁網裡看過，靠著紅光和電子水母，科學家終於在深海裡看到牠活著的樣子。', '<b>Both missions complete!</b> For over a century giant squid were only seen at the surface or in nets. With red light and an electronic jellyfish, scientists finally saw them alive in the deep.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('深海紀錄卡', 'Deep-sea record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id), d = r.date.split('-'); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${hg.fresh === r.id ? ' fresh' : ''}${hg.showRec === r.id ? ' on' : ''}" aria-pressed="${hg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${d.length > 1 ? `${d[0]}/${+d[1]}/${+d[2]}` : d[0]}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hg.showRec ? `<p class="fact">${REC[hg.showRec].ico} ${records.includes(hg.showRec) ? L(REC[hg.showRec].text) : T(`還沒拿到。${L(REC[hg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[hg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function setPlaying() {
    const on = tab === 'hunt' ? hg.stage === 'play' : md.stage === 'lure' || md.stage === 'shoot' || md.stage === 'leave' || (md.stage === 'lamp' && !!md.lamp);
    document.body.classList.toggle('playing', on);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    setPlaying();
    const focus = document.activeElement?.id;
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hg.stage, wo = M.WHO[lv.who];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦑 ${T(`開始潛水！（當${L(WHO_TEXT[lv.who])}）`, `Dive! (as a ${L(WHO_TEXT[lv.who]).toLowerCase()})`)}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad${wo.lamp ? ' three' : ''}${lv.whale ? '' : ' nodash'}">
            <button class="cta grab" id="grab" type="button" ${hg.demo ? 'disabled' : ''}>🦑 ${T('抓！', 'Grab!')}</button>
            ${lv.whale ? `<button class="cta jet" id="dash" type="button" ${hg.demo ? 'disabled' : ''}>💨 ${T('噴水', 'Jet')}</button>` : ''}
            ${wo.lamp ? `<button class="lamp" id="lamp" type="button" aria-pressed="${hg.light}" ${hg.demo ? 'disabled' : ''}><span>💡</span>${T('探照燈', 'Headlights')}</button>` : ''}
          </div>
          <p class="keys">${T('按畫面或方向鍵游泳、空白鍵抓', 'Tap the picture or use arrow keys to swim, Space to grab')}${lv.whale ? T('、X 噴水', ', X to jet') : ''}${wo.lamp ? T('、L 開關燈', ', L for lights') : ''}</p>` : ''}
        ${st === 'win' ? (hg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : hg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LV_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`, `Next level: ${L(LV_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：美杜莎攝影機 →', 'Next: the Medusa camera →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再潛一次', 'Dive again')}</button>${hg.fails >= 2 && !hg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st !== 'play' || !matchMedia('(max-width: 860px)').matches ? `<div class="levels five" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${hg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LV_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LV_TEXT[l.id].short)}</span>${cleared.includes(i) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${dexHtml()}` : ''}`;
      $('#go')?.addEventListener('click', () => startDive());
      $('#retry')?.addEventListener('click', retry);
      panel.querySelectorAll('#demo').forEach((b) => b.addEventListener('click', demo));
      $('#nextlv')?.addEventListener('click', () => selectLevel(hg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('medusa'));
      $('#grab')?.addEventListener('click', grab);
      $('#dash')?.addEventListener('click', dash);
      $('#lamp')?.addEventListener('click', () => toggleLight());
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      hgKey = ''; updateHunt();
    } else {
      const st = md.stage, tp = tripNow();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${medusaTalk()}</p></div>
        ${st === 'lamp' ? `<div class="choices" role="group" aria-label="${T('攝影機的燈', 'Camera light')}">${M.LAMPS.map((l) => `<button type="button" data-lamp="${l.id}" aria-pressed="${md.lamp === l.id}" class="${md.tried[l.id] ? (l.ok ? 'right' : 'wrong') : ''}" ${md.lamp && md.trialT < 2.2 ? 'disabled' : ''}><span class="big">${LAMP_TEXT[l.id].ico}</span>${L(LAMP_TEXT[l.id].name)}</button>`).join('')}</div>` : ''}
        ${st === 'lure' ? `<div class="choices pats" role="group" aria-label="${T('電子水母的閃法', 'Flash pattern')}">${M.PATTERNS.map((p) => `<button type="button" data-pat="${p.id}" aria-pressed="${md.pattern === p.id}"><span class="big">${PAT_TEXT[p.id].ico}</span>${L(PAT_TEXT[p.id].name)}</button>`).join('')}</div>
          <button class="cta hold flashbtn" id="flash" type="button" ${md.pattern ? '' : 'disabled'}>🔵 ${T('按住：電子水母閃光', 'Hold: flash the E-Jelly')}</button>
          <p class="keys">${T('鍵盤：按住空白鍵閃光', 'Keyboard: hold Space to flash')}</p>` : ''}
        ${st === 'shoot' ? `<button class="cta grab" id="shoot" type="button">📸 ${T('拍！', 'Shoot!')}</button><p class="keys">${T('鍵盤：空白鍵拍照', 'Keyboard: Space to shoot')}</p>` : ''}
        ${st === 'done' ? `<div class="result"><div class="head"><span class="big">${md.trip === 'japan' ? '🎥' : '🌊'}</span><h3>${T('拍到活的巨烏賊了！', 'You filmed a living giant squid!')}<small>${L(TRIP_TEXT[md.trip].name)}</small></h3></div>
            <div class="shots">${md.shots.map((u, i) => (u ? `<img src="${u}" alt="${T(`巨烏賊照片 ${i + 1}`, `Giant squid photo ${i + 1}`)}" width="150" height="100">` : '')).join('')}</div>
            <p class="real">${L(REC[md.trip === 'japan' ? 'video' : 'gulf'].text)}</p></div>
          <div class="badge"><span class="big">🏅</span><b>${T('深海攝影師', 'Deep-sea filmmaker')}</b><span>${T('紅光、電子水母、按快門，全部做對了！', 'Red light, electronic jellyfish, perfect shots!')}</span></div>
          ${md.trip === 'japan' ? `<button class="cta next" id="gulf" type="button">${T('下一個任務：2019 墨西哥灣 →', 'Next mission: 2019 Gulf of Mexico →')}</button>` : ''}<button class="ghost" id="again" type="button">⟲ ${T('再拍一次', 'Film again')}</button>` : ''}
        ${st !== 'shoot' && st !== 'lure' ? `<div class="levels two" role="group" aria-label="${T('任務', 'Missions')}">${M.TRIPS.map((t) => `<button type="button" data-trip="${t.id}" class="${tripsDone.includes(t.id) ? 'got' : ''}" aria-pressed="${md.trip === t.id}" ${t.id === 'gulf' && !tripsDone.includes('japan') ? 'disabled' : ''}><span class="big">${t.id === 'gulf' && !tripsDone.includes('japan') ? '🔒' : TRIP_TEXT[t.id].ico}</span><span>${L(TRIP_TEXT[t.id].name)}</span>${tripsDone.includes(t.id) ? '<i>★</i>' : ''}</button>`).join('')}</div>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${md.stage !== 'lamp' || md.lamp === 'red' ? 'done' : ''}">${T('選一盞巨烏賊看不到的燈', 'Pick a light the squid cannot see')}</li>
          <li class="${['shoot', 'leave', 'done'].includes(st) ? 'done' : ''}">${T('用電子水母的「防盜警報」把巨烏賊叫過來', 'Call the squid with the E-Jelly “burglar alarm”')}</li>
          <li class="${['leave', 'done'].includes(st) ? 'done' : ''}">${T(`拍到 ${tp.shots} 張清楚的照片`, `Take ${tp.shots} clear shots`)}<em>${md.shots.length} / ${tp.shots}</em></li>
        </ul>
        ${st !== 'shoot' && st !== 'lure' ? dexHtml() : ''}`;
      panel.querySelectorAll('[data-lamp]').forEach((b) => { b.onclick = () => chooseLamp(b.dataset.lamp); });
      panel.querySelectorAll('[data-pat]').forEach((b) => { b.onclick = () => choosePattern(b.dataset.pat); });
      panel.querySelectorAll('[data-trip]').forEach((b) => { b.onclick = () => chooseTrip(b.dataset.trip); });
      bindHold($('#flash'), setFlash);
      $('#shoot')?.addEventListener('click', shoot);
      $('#gulf')?.addEventListener('click', () => chooseTrip('gulf'));
      $('#again')?.addEventListener('click', () => chooseTrip(md.trip));
      mdKey = ''; updateMedusa(true);
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hg.showRec = hg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let hgKey = '', mdKey = '';
  function updateHunt() {
    if (tab !== 'hunt' || !$('#talk')) return;
    const w = hg.w, talk = huntTalk(), h = M.threat(w);
    const near = hg.stage === 'play' && w.fish.some((f) => M.dist(f, w.sq) <= M.REACH && (M.WHO[who()].hooks || !M.thrashing(f, w.t)));
    const jet = hg.stage === 'play' && h && M.dist(h, w.sq) < M.DODGE_R;
    const key = `${talk}|${near}|${jet}|${hg.light}|${hg.stage}|${w.dashCd > 0}`;
    if (key === hgKey) return; hgKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#grab')?.classList.toggle('alert', near);
    $('#dash')?.classList.toggle('alert', !!jet);
    if ($('#dash')) $('#dash').classList.toggle('cool', w.dashCd > 0);
    $('#lamp')?.setAttribute('aria-pressed', String(hg.light));
    canvas?.setAttribute('aria-label', T(`漆黑的深海。你是${L(WHO_TEXT[who()])}，抓到 ${w.score} / ${lvNow().need} 條魚${hg.light ? '，探照燈開著' : ''}${h ? '，抹香鯨正衝過來' : ''}。`, `The dark deep sea. You are a ${L(WHO_TEXT[who()]).toLowerCase()} with ${w.score} of ${lvNow().need} fish${hg.light ? ', headlights on' : ''}${h ? ', and a sperm whale is charging' : ''}.`));
  }
  function updateMedusa(force) {
    if (tab !== 'medusa' || !$('#talk')) return;
    const talk = medusaTalk(), ok = md.stage === 'shoot' && M.inFrame(md.sx);
    const key = `${talk}|${ok}|${md.stage}`;
    if (key === mdKey && !force) return; mdKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#shoot')?.classList.toggle('alert', ok);
    canvas?.setAttribute('aria-label', T(`深海 ${TRIP_TEXT[md.trip].depth} 公尺，美杜莎攝影機和電子水母。${md.stage === 'lure' ? `巨烏賊靠近了 ${Math.round((1 - md.dist) * 100)}%。` : ''}${md.stage === 'shoot' ? `拍了 ${md.shots.length} 張。` : ''}`, `${TRIP_TEXT[md.trip].depth} m deep: the Medusa camera and the electronic jellyfish.${md.stage === 'lure' ? ` The giant squid is ${Math.round((1 - md.dist) * 100)}% closer.` : ''}${md.stage === 'shoot' ? ` ${md.shots.length} shots taken.` : ''}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (hg.stage === 'play') resetDive();
    if (md.stage === 'lure' || md.stage === 'shoot') { md.flashing = false; }
    tab = next; stopRoar(); $('#float').replaceChildren(); floats.length = 0; parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    setPlaying(); renderPanel();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('深海巨怪的發光大對決', 'Glowing giants of the deep')}</p>
          <h1>${T('深海<em>巨眼</em>大魷魚', 'Giant <em>eyes</em> in the deep')}</h1>
          <p class="sub">${T('巨烏賊連觸手可以超過 12 公尺，大王酸漿魷是最重的無脊椎動物。牠們有動物界最大的眼睛，在漆黑的深海裡，要看什麼呢？', 'A giant squid can be over 12 m long with its tentacles, and the colossal squid is the heaviest invertebrate known. They have the biggest eyes in the animal kingdom. What do they look for in the pitch-black deep?')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">🦑 ${T('深海巨怪', 'Deep-sea giant')}<small>${T('抓魚、看光暈、躲抹香鯨', 'Hunt, spot the glow, dodge the whale')}</small></span></button>
          <button type="button" role="tab" data-tab="medusa" aria-selected="${tab === 'medusa'}"><span class="n">2</span><span class="t">🎥 ${T('美杜莎攝影機', 'Medusa camera')}<small>${T('用電子水母請牠上鏡頭', 'Lure it to the camera')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('深海', 'The deep sea')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('深海巨眼大魷魚的三個祕密', 'Three secrets of the giant squid')}</h2>
          <div class="steps">
            <article><div class="ico">👁️</div><h3>${T('足球大的眼睛', 'Eyes as big as a football')}</h3><p>${T('大王酸漿魷的眼睛直徑大約 27 公分，是動物界最大的眼睛，巨烏賊的也差不多大。2012 年科學家算出：這麼大的眼睛，能在 120 公尺外看見抹香鯨游過時攪亮的發光小生物——比抹香鯨用聲納找到魷魚的距離還遠。', 'The colossal squid’s eye is about 27 cm across, the biggest in the animal kingdom, and the giant squid’s is nearly as big. In 2012 scientists calculated that such huge eyes could spot the glowing creatures a sperm whale stirs up from 120 m away, further than the whale’s sonar can find a squid.')}</p></article>
            <article><div class="ico">🪝</div><h3>${T('鋸齒吸盤和旋轉鉤爪', 'Toothed suckers and swivel hooks')}</h3><p>${T('巨烏賊每個吸盤裡都有一圈帶細細鋸齒的硬環；大王酸漿魷的長觸手末端有兩排會旋轉的鉤爪，一共大約 22 到 25 個。魚扭來扭去，鉤爪也會跟著轉。', 'Every giant squid sucker holds a hard ring lined with tiny teeth. The colossal squid has two rows of swivelling hooks on the ends of its long tentacles, about 22 to 25 in all, so they turn as a fish twists.')}</p></article>
            <article><div class="ico">🔦</div><h3>${T('自己帶的燈', 'Built-in lights')}</h3><p>${T('大王酸漿魷的眼睛朝前，眼睛上還有發光器。博物館的科學家猜：牠把眼睛轉向前方時，發光器像車燈一樣照亮獵物。另一種深海魷魚「章魚魷」攻擊前，手臂末端的大發光器會「啪」地閃一下。', 'The colossal squid’s eyes face forward and carry light organs. Museum scientists think that when it turns its eyes forward, the lights shine on prey like headlights. Another deep-sea squid, the octopus squid, flashes the big light organs on its arm tips just before it attacks.')}</p></article>
          </div>
          <p class="more">${T('科學家怎麼拍到牠們？美杜莎攝影機用深海動物大多看不到的<b>紅光</b>；旁邊的<b>電子水母</b>是一圈 16 顆藍色 LED，模仿深海水母遇到危險時的「防盜警報」——一圈轉來轉去的藍光，把更大的掠食者叫來。', 'How do scientists film them? The Medusa camera uses <b>red light</b>, which most deep-sea animals cannot see. Next to it the <b>electronic jellyfish</b>, a ring of 16 blue LEDs, copies the “burglar alarm” of a jellyfish in danger: a spinning ring of blue light that calls in bigger hunters.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：巨烏賊和大王酸漿魷有多大、吸盤和鉤爪、足球大的眼睛怎麼躲抹香鯨、深海的發光器，還有人類怎麼第一次拍到牠們。', 'This experiment game goes with this episode of Science Good Listen: how big giant and colossal squid are, suckers and hooks, how football-sized eyes help them escape sperm whales, deep-sea lights, and how people first filmed them.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽故事', 'Listen on Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((x) => `<li><a href="${x[0]}" target="_blank" rel="noopener">${lang ? x[2] : x[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); hgKey = ''; mdKey = '';
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let held = false;
    const aim = (e) => { const r = canvas.getBoundingClientRect(); hg.target = { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; };
    canvas.onpointerdown = (e) => {
      if (tab === 'hunt') {
        if (hg.stage === 'ready') { startDive(); return; }
        if (hg.stage === 'play' && !hg.demo) { ac(); held = true; aim(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (md.stage === 'shoot') shoot();
      else if (md.stage === 'lure' && md.pattern) { setFlash(true); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointermove = (e) => { if (held && tab === 'hunt' && hg.stage === 'play') aim(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { held = false; if (tab === 'medusa' && md.flashing) setFlash(false); };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：方向鍵游泳、空白鍵抓、X 噴水、L 開關燈；美杜莎：按住空白鍵閃光、空白鍵拍照
  const K = { left: ['ArrowLeft', 'a', 'A'], right: ['ArrowRight', 'd', 'D'], up: ['ArrowUp', 'w', 'W'], down: ['ArrowDown', 's', 'S'], grab: [' ', 'Enter'], dash: ['x', 'X', 'Shift'], light: ['l', 'L', 'f', 'F'] };
  const has = (e, k) => K[k].includes(e.key);
  const dirKeys = new Set();
  function keyDir() { hg.keys.dx = (dirKeys.has('right') ? 1 : 0) - (dirKeys.has('left') ? 1 : 0); hg.keys.dy = (dirKeys.has('down') ? 1 : 0) - (dirKeys.has('up') ? 1 : 0); }
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-lamp], [data-pat], [data-trip], #flash')) return;
    if (tab === 'hunt') {
      if (hg.stage === 'play' && !hg.demo) {
        let used = true;
        if (has(e, 'left')) dirKeys.add('left'); else if (has(e, 'right')) dirKeys.add('right'); else if (has(e, 'up')) dirKeys.add('up'); else if (has(e, 'down')) dirKeys.add('down');
        else if (has(e, 'grab')) { if (!e.repeat) grab(); }
        else if (has(e, 'dash')) { if (!e.repeat) dash(); }
        else if (has(e, 'light')) { if (!e.repeat) toggleLight(); }
        else used = false;
        if (used) { keyDir(); e.preventDefault(); }
      } else if (hg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startDive(); e.preventDefault(); }
    } else if (e.key === ' ' && (onBody || (t.closest && t.closest('#panel')))) {
      if (md.stage === 'lure' && md.pattern) { if (!e.repeat) setFlash(true); e.preventDefault(); }
      else if (md.stage === 'shoot') { if (!e.repeat) shoot(); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    for (const k of ['left', 'right', 'up', 'down']) if (has(e, k)) dirKeys.delete(k);
    keyDir();
    if (e.key === ' ' && tab === 'medusa' && md.flashing) setFlash(false);
  });
  window.addEventListener('blur', () => { dirKeys.clear(); keyDir(); if (md.flashing) setFlash(false); });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'hunt') { stepHunt(dt); drawHunt(); } else { stepMedusa(dt); drawMedusa(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { hg.lv = unlockedLevel(); hg.w = M.create(hg.lv, 1); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__glowsquid = { hg, md, M, resetDive, startDive, retry, demo, grab, dash, toggleLight, selectLevel, setTab, chooseLamp, choosePattern, setFlash, shoot, chooseTrip, resetMedusa, play(i) { if (i !== undefined) hg.lv = i; resetDive(); hg.auto = true; startDive(); hg.auto = true; }, get records() { return records; }, get cleared() { return cleared; }, get trips() { return tripsDone; } };
})();
