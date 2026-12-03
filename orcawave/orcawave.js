'use strict';
// 虎鯨浪花戰術——並排衝向浮冰、跟著節拍一起拍尾巴、在下潛區潛下去，把海豹沖下冰（浪花戰術），
// 再當鯊魚灣的海豚媽媽：用聲納看穿沙子、戴海綿翻碎石，最後教女兒（海豚的聰明招）。規則和數字來自 orcawave-model.js。
(() => {
  const C = window.CONFIG, M = window.OrcawaveModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'wave';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LV = {
    pair: { ico: '🐋', name: ['兩隻一起拍', 'Two in time'], short: ['兩隻', 'Pair'] },
    dive: { ico: '⤵️', name: ['抓下潛時機', 'Time the dive'], short: ['下潛', 'Dive'] },
    breath: { ico: '💨', name: ['別忘了換氣', 'Remember to breathe'], short: ['換氣', 'Breathe'] },
    big: { ico: '🧊', name: ['超大浮冰', 'A huge ice floe'], short: ['大冰', 'Big ice'] },
    real: { ico: '🦭', name: ['南極真實狩獵', 'A real Antarctic hunt'], short: ['真實', 'Real'] },
  };
  const READY = {
    pair: ['南極的虎鯨會好幾隻<b>並排</b>衝向浮冰，<b>一起拍尾巴</b>掀起大浪！按<b>🐋 衝！</b>出發，再看著小圓圈：<b>縮到最小、聽到「咚」</b>就按<b>🌊 拍尾巴</b>。這一關隊長幫你潛下去。', 'In Antarctica, orcas line up <b>side by side</b>, charge at an ice floe and <b>beat their tails together</b> to make a big wave! Press <b>🐋 Go!</b>, then watch the little circle: when it <b>shrinks to the smallest and you hear “dum”</b>, press <b>🌊 Tail beat</b>. The Captain dives for you on this level.'],
    dive: ['這次<b>你決定什麼時候潛下去</b>！小隊游進綠色的<b>下潛區</b>就按<b>⤵ 潛！</b>。越晚潛、拍越多下，浪越大；可是太晚會<b>撞到冰</b>！', 'This time <b>you decide when to dive</b>! Once the pod swims into the green <b>dive zone</b>, press <b>⤵ Dive!</b> The later you dive, the more beats you get and the bigger the wave, but too late and you <b>bump into the ice</b>!'],
    breath: ['虎鯨和我們一樣<b>用肺呼吸</b>！衝刺會用掉空氣。浮在海面時按<b>💨 換氣</b>把<b>空氣表</b>吸滿，再衝。', 'Orcas <b>breathe air with lungs</b>, just like us! Charging uses up air. While you are at the surface, press <b>💨 Breathe</b> until the <b>air meter</b> is full, then go.'],
    big: ['這塊<b>浮冰好大</b>，浪沖不過去！先用大浪把它<b>打碎</b>，海豹那一塊變小了，再把牠沖下來。', 'This <b>ice floe is huge</b>, and waves cannot wash over it! First use a big wave to <b>break it up</b>. When the seal’s piece is smaller, wash the seal off.'],
    real: ['真實的南極狩獵：<b>五隻虎鯨</b>、超大浮冰，海豹躲在<b>正中間</b>，每一波之後還會爬回中間。<b>打碎、再打碎、沖下來！</b>', 'A real Antarctic hunt: <b>five orcas</b>, a giant floe and a seal hiding <b>right in the middle</b> that crawls back after every wave. <b>Break it, break it again, wash it off!</b>'],
  };
  const OUT = {
    wash: ['<b>嘩啦！海豹被沖下浮冰了！</b>', '<b>Whoosh! The seal is washed off the ice!</b>'],
    crack: ['<b>喀啦！浮冰裂開了！</b>海豹那一塊變小了，再來一波！', '<b>Crack! The floe broke!</b> The seal’s piece is smaller now. Another wave!'],
    slide: ['海豹<b>被沖到邊邊</b>了！浪再大一點就下來了！', 'The seal <b>slid to the edge</b>! A slightly bigger wave will do it!'],
    small: ['浪<b>太小</b>，只濺起一點水花……要<b>每一拍都拍</b>，跟上的虎鯨越多，浪越高。', 'The wave was <b>too small</b>, just a little splash… Beat on <b>every beat</b>: the more orcas keep time, the higher the wave.'],
    early: ['<b>太早潛了！</b>浪自己走了好遠，到浮冰時已經變小。等游進<b>下潛區</b>再潛。', '<b>Dived too early!</b> The wave travelled a long way on its own and shrank. Wait for the <b>dive zone</b>.'],
    messy: ['<b>大家拍的時間不一樣！</b>浪高高低低互相抵消，就變小了。', '<b>Everyone beat at different times!</b> The ups and downs cancelled out and the wave shrank.'],
    air: ['<b>沒氣了！</b>虎鯨只好浮上去呼吸，這一波沒了。下次先<b>💨 換氣</b>。', '<b>Out of air!</b> The orcas had to go up to breathe and the wave was lost. <b>💨 Breathe</b> first next time.'],
    bump: ['<b>咚！撞到浮冰了！</b>沒有潛下去，浪就散掉了，海豹還嚇得躲到中間。', '<b>Bonk! You hit the ice!</b> Without diving the wave broke up, and the scared seal moved to the middle.'],
  };
  const FAIL = {
    bump: ['<b>浮冰漂走了！</b>好幾次撞到冰，浪都散掉了。', '<b>The floe drifted away!</b> The pod kept bumping into the ice and the waves broke up.'],
    air: ['<b>浮冰漂走了！</b>小隊衝到一半就沒氣，浪還沒疊好就得浮上去。', '<b>The floe drifted away!</b> The pod ran out of air halfway and had to go up before the wave was built.'],
    early: ['<b>浮冰漂走了！</b>太早潛下去，浪走到浮冰前就變小了。', '<b>The floe drifted away!</b> The pod dived too early and the waves shrank before reaching the floe.'],
    messy: ['<b>浮冰漂走了！</b>大家拍尾巴的時間不一樣，浪互相抵消。', '<b>The floe drifted away!</b> The orcas beat their tails at different times and the waves cancelled out.'],
    small: ['<b>浮冰漂走了！</b>浪一直不夠大。', '<b>The floe drifted away!</b> The waves were never big enough.'],
    close: ['<b>差一點點！浮冰漂走了。</b>海豹已經快掉下來了！', '<b>So close! The floe drifted away.</b> The seal was nearly off!'],
    drift: ['<b>浮冰漂走了！</b>小隊一直沒有出發，海豹安全了。', '<b>The floe drifted away!</b> The pod never set off, so the seal was safe.'],
  };
  const FIX = {
    bump: ['改進：在綠色<b>下潛區</b>裡就按 <b>⤵ 潛！</b>，不要等到碰到冰。', 'Fix: press <b>⤵ Dive!</b> inside the green <b>dive zone</b>, before you touch the ice.'],
    air: ['改進：每次衝之前先按 <b>💨 換氣</b>，把空氣表吸滿。', 'Fix: before every charge, press <b>💨 Breathe</b> until the air meter is full.'],
    early: ['改進：等小隊<b>游進綠色下潛區</b>、⤵ 按鈕亮起來再潛。', 'Fix: wait until the pod is <b>inside the green dive zone</b> and the ⤵ button lights up.'],
    messy: ['改進：跟著「咚」，小圓圈<b>縮到最小</b>才拍，<b>一拍按一下</b>就好。', 'Fix: follow the “dum” and beat when the circle is <b>smallest</b>, <b>one press per beat</b>.'],
    small: ['改進：一路上<b>每一拍都拍</b>，讓所有虎鯨都跟上（上面的小點都變綠）。', 'Fix: beat on <b>every beat</b> all the way so every orca joins in (all the dots turn green).'],
    close: ['改進：<b>每一拍都拍</b>、晚一點再潛，浪就會再高一點。', 'Fix: beat on <b>every beat</b> and dive a little later for a slightly bigger wave.'],
    drift: ['改進：按 <b>🐋 衝！</b>出發，再跟著節拍拍尾巴。', 'Fix: press <b>🐋 Go!</b> to set off, then beat your tails in time.'],
  };
  const WON = {
    pair: ['<b>成功了！</b>兩隻虎鯨<b>一起拍</b>，兩個浪疊在一起，就變成兩倍高。', '<b>You did it!</b> Two orcas beating <b>together</b> stack their waves into one twice as high.'],
    dive: ['<b>時機抓得好！</b>在下潛區潛下去，浪剛好整個打在浮冰上。', '<b>Great timing!</b> Diving in the zone sends the whole wave straight onto the floe.'],
    breath: ['<b>呼吸也顧到了！</b>真的虎鯨衝一次、浮上來換一次氣，一波接一波。科學家看過<b>多達 7 隻</b>並排衝！', '<b>You remembered to breathe!</b> Real orcas charge, come up for air and charge again. Scientists have seen <b>up to 7</b> charging side by side!'],
    big: ['<b>先打碎、再沖下！</b>浪把大浮冰打成小塊，海豹就沒地方躲了。', '<b>Break it, then wash it!</b> The waves broke the big floe into small pieces, leaving the seal nowhere to hide.'],
    real: ['<b>你完成了南極的浪花戰術！</b>科學家記錄到，成功的獵捕<b>平均要 4 波左右、大約半小時</b>。', '<b>You pulled off the Antarctic wave attack!</b> Scientists found that a successful hunt takes <b>about 4 waves and roughly half an hour</b> on average.'],
  };
  const REC = {
    weddell: { ico: '🦭', name: ['挑威德爾海豹', 'Weddell seals'], text: ['南極半島浮冰上的海豹，只有大約 15% 是威德爾海豹，虎鯨卻幾乎只抓牠們；數量最多的食蟹海豹（大約 82%）反而很少被挑中。', 'Only about 15% of the seals on the floes off the Antarctic Peninsula were Weddell seals, yet the orcas took them almost every time. Crabeater seals, about 82% of the seals, were mostly left alone.'], how: ['過第 1 關', 'Clear level 1'] },
    seven: { ico: '🐋', name: ['七隻並排', 'Seven abreast'], text: ['科學家看過多達 7 隻虎鯨並排衝向浮冰，掀起的浪把海豹沖下冰，或把冰打成小塊。', 'Scientists have seen up to 7 orcas charging an ice floe side by side. The wave either washes the seal off or breaks the ice into smaller pieces.'], how: ['過第 3 關', 'Clear level 3'] },
    study: { ico: '📋', name: ['2009 南極觀察', '2009 field study'], text: ['2009 年 1 月，科學家在南極半島觀察虎鯨的浪花戰術：成功的獵捕平均要 4.1 波、大約 30 分鐘。', 'In January 2009 scientists watched orcas wave-washing seals off the Antarctic Peninsula: a successful hunt took 4.1 waves and about 30 minutes on average.'], how: ['過第 5 關', 'Clear level 5'] },
    tries: { ico: '🔁', name: ['一波不夠', 'One wave is not enough'], text: ['真的虎鯨也常常失敗！同一份觀察裡，有的一波就成功，有的要 10 波；一次獵捕從 15 分鐘到 62 分鐘都有。', 'Real orcas often miss too! In the same study some hunts took one wave and some took 10; a hunt lasted anywhere from 15 to 62 minutes.'], how: ['失敗一次', 'Fail once'] },
    bladder: { ico: '🫧', name: ['魚鰾的回聲', 'Swim-bladder echo'], text: ['魚的回聲九成以上來自魚肚子裡裝空氣的「魚鰾」，所以海豚的聲納很容易找到有魚鰾的魚，就算牠躲在沙子裡。', 'Over 90% of a fish’s echo comes from its air-filled swim bladder, so a dolphin’s sonar finds fish with swim bladders easily, even when they hide in the sand.'], how: ['完成聲納任務', 'Finish the sonar mission'] },
    sponge: { ico: '🧽', name: ['海綿傳家寶', 'The sponge tradition'], text: ['澳洲鯊魚灣的海豚把海綿戴在嘴上翻找沒有魚鰾的魚。這招幾乎都是媽媽教給女兒，科學家估計至少已經傳了大約 180 年。', 'Dolphins in Shark Bay, Australia, wear sponges on their beaks to dig for fish without swim bladders. Almost always it is mothers who pass it on to daughters, and scientists estimate it has gone on for at least about 180 years.'], how: ['教會女兒', 'Teach your daughter'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-orcawave-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-orcawave-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let dolDone = load('kidsci-orcawave-dolphin', {}); if (typeof dolDone !== 'object' || !dolDone) dolDone = {};
  const cg = { lv: 0, s: M.start(0), stage: 'play', tries: 1, fails: 0, demo: false, auto: false, acc: 0, showRec: null, fresh: null, last: '', lastT: 0, started: false };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-orcawave-records', records);
    return true;
  }
  const dbg = { speed: 1 };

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
  // 這個實驗多的聲音：水花、噴氣、聲納的滴答
  function splash(power = 1) { burst('bandpass', 1400, 300, 0.35 + power * 0.4, 0.35 * power, 0, 0.8); burst('lowpass', 600, 120, 0.3 + power * 0.5, 0.3 * power, 0.03); }
  function spout() { burst('bandpass', 2400, 900, 0.32, 0.22, 0, 1.2); }
  function clicks(n = 6, muffled = false) { for (let i = 0; i < n; i++) tone('square', muffled ? 700 : 3200, muffled ? 500 : 2600, 0.025, muffled ? 0.05 : 0.07, i * 0.055); }
  function drum() { tone('sine', 150, 70, 0.16, 0.22); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  const VIEW = { wave: { x0: -330, x1: 330, y0: -170, y1: 112 }, dol: { x0: -430, x1: 440, y0: -170, y1: 235 } };
  /** 浪花戰術的鏡頭：照這一關的浮冰大小，剛好看得到出發點到浮冰 */
  const viewFor = (t) => (t === 'wave' ? { ...VIEW.wave, x0: 300 - M.level(cg.lv).S * 78 - M.D0 * 4 - 4 - 120 - M.level(cg.lv).n * 16, x1: 334 } : VIEW.dol);
  const view = { ...VIEW.wave };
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
    Object.assign(view, viewFor(tab)); fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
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
  /** 飄出來的字：一樣的字合併（重新開始），不一樣的字往下排，不會疊在一起。 */
  function floatText(text, x, y, cls = '') {
    const box = $('#float'); if (!box) return;
    const live = [...box.children], same = live.find((e) => e.dataset.t === text);
    let top = clamp(sy(y), 56, ch - 60);
    if (same) { top = parseFloat(same.style.top); same.remove(); }
    else if (live.length) { const tops = live.map((e) => parseFloat(e.style.top)); top = Math.max(top, Math.max(...tops) + 50); if (top > ch - 36) top = Math.max(40, Math.min(...tops) - 50); }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (cls) el.className = cls;
    el.style.top = `${top}px`;
    box.append(el);
    const half = Math.min(cw / 2, el.offsetWidth / 2 + 8);
    el.style.left = `${clamp(sx(x), half, cw - half)}px`;
    setTimeout(() => el.remove(), 1500);
  }

  // ---------- 粒子：水花、噴氣、碎冰、彩帶、沙 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 700) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'drop' || p.kind === 'ice') p.vy += 300 * dt;
      else if (p.kind === 'mist') { p.vy += 20 * dt; p.vx *= 1 - dt; p.r += dt * 14; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'sand') { p.vy += 30 * dt; p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 10; }
      else if (p.kind === 'bubble') { p.vy -= 40 * dt; p.x += Math.sin(time * 6 + p.rot) * 0.3; }
      else if (p.kind === 'spark') p.vy += 200 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'drop') { ctx.fillStyle = `rgba(225,245,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'mist') { ctx.fillStyle = `rgba(240,248,255,${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'ice') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = `rgba(236,248,255,${Math.min(1, a * 2)})`; ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); ctx.restore(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'sand') { ctx.fillStyle = `rgba(${p.col || '226,204,150'},${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${0.8 * a})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function spray(x, y, n, power = 1) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), v = rnd(60, 220) * power; puff(x + rnd(-12, 12), y, Math.cos(a) * v, Math.sin(a) * v, 'drop', rnd(1.5, 3.6), rnd(0.5, 1.1)); } }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }

  // ---------- 畫動物 ----------
  /** 虎鯨：(0,0) 是鼻子，身體往左大約 84，頭朝右；tail 是尾鰭往上(-)或往下(+)擺 */
  function drawOrca(x, y, sc, tail, alpha = 1, pitch = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(pitch); ctx.scale(sc, sc); ctx.globalAlpha = alpha;
    // 尾鰭
    ctx.save(); ctx.translate(-80, 0); ctx.rotate(tail * 0.55);
    ctx.fillStyle = '#10141c'; ctx.beginPath(); ctx.moveTo(4, -3); ctx.quadraticCurveTo(-8, -6, -20, -12); ctx.quadraticCurveTo(-14, -1, -21, 9); ctx.quadraticCurveTo(-8, 5, 4, 3); ctx.fill(); ctx.restore();
    // 身體
    ctx.fillStyle = '#141924';
    ctx.beginPath(); ctx.moveTo(0, 3);
    ctx.bezierCurveTo(-2, -12, -26, -17, -48, -13); ctx.bezierCurveTo(-64, -9, -76, -4, -82, -1);
    ctx.lineTo(-82, 2); ctx.bezierCurveTo(-72, 7, -58, 13, -42, 15); ctx.bezierCurveTo(-22, 17, -4, 13, 0, 3); ctx.fill();
    // 背鰭（高高的）
    ctx.beginPath(); ctx.moveTo(-30, -15); ctx.quadraticCurveTo(-33, -34, -40, -46); ctx.quadraticCurveTo(-44, -28, -50, -12); ctx.fill();
    // 白色的眼罩、肚子，背鰭後面的灰色鞍斑
    ctx.fillStyle = '#f4f7fa';
    ctx.beginPath(); ctx.ellipse(-15, -6, 6.5, 2.6, -0.15, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, 9); ctx.quadraticCurveTo(-24, 16, -44, 13); ctx.quadraticCurveTo(-26, 11, -6, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-50, 11); ctx.quadraticCurveTo(-60, 4, -66, 8); ctx.quadraticCurveTo(-58, 12, -50, 13); ctx.fill();
    ctx.fillStyle = 'rgba(160,170,184,.75)'; ctx.beginPath(); ctx.ellipse(-52, -10, 8, 2.6, 0.15, 0, 7); ctx.fill();
    // 胸鰭
    ctx.fillStyle = '#0d1118'; ctx.beginPath(); ctx.ellipse(-22, 13, 9, 3.5, 0.6, 0, 7); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  /** 威德爾海豹：(0,0) 是肚子下面中間，頭朝左 */
  function drawSeal(x, y, rot = 0, blink = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#6f7887'; ctx.beginPath(); ctx.ellipse(0, -8, 22, 9, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-20, -12, 9, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8f98a6'; ctx.beginPath(); ctx.ellipse(0, -3.5, 18, 3.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(210,216,226,.55)'; for (const [dx, dy, r] of [[-4, -13, 2.2], [6, -11, 1.8], [12, -9, 2.4], [-10, -9, 1.6], [2, -6, 1.5]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#596170'; ctx.beginPath(); ctx.moveTo(20, -8); ctx.lineTo(30, -14); ctx.lineTo(30, -2); ctx.fill();
    ctx.fillStyle = '#14181f';
    if (blink) { ctx.fillRect(-26, -15, 4, 1.2); ctx.fillRect(-19, -15, 4, 1.2); }
    else { ctx.beginPath(); ctx.arc(-24, -14, 2.2, 0, 7); ctx.arc(-17, -14, 2.2, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-23.4, -14.8, 0.8, 0, 7); ctx.arc(-16.4, -14.8, 0.8, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2b313c'; ctx.beginPath(); ctx.arc(-27.5, -10, 1.6, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(240,240,240,.7)'; ctx.lineWidth = 0.6; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-27, -9.5); ctx.lineTo(-34, -9.5 + d * 2.5); ctx.stroke(); }
    ctx.restore();
  }
  /** 瓶鼻海豚：(0,0) 是身體中間，頭朝右，sc 大小；sponge 嘴上戴海綿 */
  function drawDolphin(x, y, face, ang, sc, sponge, tailT) {
    ctx.save(); ctx.translate(x, y); ctx.scale(face, 1); ctx.rotate(ang); ctx.scale(sc, sc);
    const g = ctx.createLinearGradient(0, -16, 0, 14); g.addColorStop(0, '#5d7183'); g.addColorStop(0.55, '#8ea2b3'); g.addColorStop(1, '#dfe6ec');
    // 尾巴
    ctx.save(); ctx.translate(-46, 0); ctx.rotate(Math.sin(tailT) * 0.35);
    ctx.fillStyle = '#5d7183'; ctx.beginPath(); ctx.moveTo(4, -2); ctx.quadraticCurveTo(-8, -6, -16, -13); ctx.quadraticCurveTo(-11, 0, -16, 11); ctx.quadraticCurveTo(-8, 5, 4, 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(48, 2); ctx.quadraticCurveTo(44, -1, 34, -3); ctx.bezierCurveTo(26, -16, -10, -16, -30, -8); ctx.quadraticCurveTo(-42, -4, -48, -1);
    ctx.lineTo(-48, 2); ctx.quadraticCurveTo(-30, 10, -6, 12); ctx.bezierCurveTo(14, 13, 30, 8, 36, 4); ctx.quadraticCurveTo(44, 4, 48, 2); ctx.fill();
    ctx.fillStyle = '#566a7c'; ctx.beginPath(); ctx.moveTo(-2, -13); ctx.quadraticCurveTo(-6, -26, -14, -30); ctx.quadraticCurveTo(-14, -20, -20, -11); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, 9, 9, 3, 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#1d2530'; ctx.beginPath(); ctx.arc(26, -3, 1.9, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(40,52,64,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(36, 3.5); ctx.quadraticCurveTo(30, 5, 24, 3); ctx.stroke();
    if (sponge) { // 海綿：橘色、凹凸、套在嘴巴前面
      ctx.fillStyle = '#f0a43a'; ctx.beginPath(); ctx.moveTo(38, -6); ctx.quadraticCurveTo(52, -10, 60, -4); ctx.quadraticCurveTo(64, 2, 58, 8); ctx.quadraticCurveTo(48, 10, 38, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c97a1e'; for (const [a, b] of [[45, -3], [52, 1], [56, -2], [47, 4]]) { ctx.beginPath(); ctx.arc(a, b, 1.4, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }

  // ---------- 玩法一：虎鯨浪花戰術 ----------
  const SUB = 1 / 120;
  const FR = 300, FW = 78, PX = 4;     // 浮冰右邊固定在 300；大小 1 的浮冰寬 78；模型的 1 格畫成 4 點
  const lvNow = () => M.level(cg.lv);
  const vis = { fw: FW, tilt: 0, tiltV: 0, sealX: 0, sealFall: 0, sealRot: 0, hump: 0, hx: 0, sheet: 0, chunks: [], podA: 1, podDy: 0, tails: [], ring: 0, ringOk: 0, rank: [], blink: 0 };
  const sealTargetX = () => FR - 16 - cg.s.c * (vis.fw / 2 - 16);   // c = 0 在右邊邊緣，c = 1 在正中間
  function resetVis() {
    const s = cg.s, n = lvNow().n;
    Object.assign(vis, { fw: s.S * FW, tilt: 0, tiltV: 0, sealFall: 0, sealRot: 0, hump: 0, sheet: 0, chunks: [], podA: 1, podDy: 0, ring: 0, ringOk: 0 });
    vis.sealX = sealTargetX();
    vis.tails = Array.from({ length: n }, () => ({ a: 0, v: 0, lag: rnd(-10, 10), due: -1 }));
  }
  function resetRun() {
    cg.s = M.start(cg.lv); cg.stage = 'play'; cg.acc = 0; cg.demo = false; cg.auto = false; cg.last = ''; cg.lastT = 0; cg.started = false;
    parts.length = 0; stopRoar(); resetVis();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || !M.LEVELS[i] || (cg.stage === 'play' && cg.started && cg.s.phase !== 'surface')) return;
    ac(); cg.lv = i; cg.tries = 1; cg.fails = 0; cg.showRec = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetRun(); renderPanel(); }
  function demo() { resetRun(); cg.demo = true; cg.started = true; renderPanel(); scrollToPlay(); }
  function scrollToPlay() {
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  // 主要按鈕（右邊的大按鈕／空白鍵／點畫布）：海面上＝衝！、衝刺中＝拍尾巴
  function mainAct() {
    if (tab !== 'wave' || cg.stage !== 'play' || cg.demo || cg.auto) return;
    ac(); const s = cg.s, lv = lvNow();
    if (s.phase === 'surface') { if (M.charge(s, lv)) { if (!cg.started) { cg.started = true; scrollToPlay(); } } }
    else if (s.phase === 'charge') M.tap(s, lv);
    handleEvents();
  }
  // 旁邊的按鈕：海面上＝換氣、衝刺中＝潛！
  function sideAct() {
    if (tab !== 'wave' || cg.stage !== 'play' || cg.demo || cg.auto) return;
    ac(); const s = cg.s, lv = lvNow();
    if (s.phase === 'surface') M.breathe(s, lv);
    else if (s.phase === 'charge' && !lv.autoDive) M.dive(s);
    handleEvents();
  }
  const noseX = (x) => FR - vis.fw - x * PX - 4;
  function rowPos(r) { return { y: 24 - r * 11, sc: 1 - r * 0.07 }; }   // r = 0 最前面（最大、最低），越後面越小、越高
  function flick(i, strength = 1) { const t = vis.tails[i]; if (t) { t.v = -9 * strength; } }
  function handleEvents() {
    const s = cg.s, lv = lvNow(), n = lv.n, nx = noseX(s.x);
    for (const e of s.ev) {
      if (e.type === 'beat') { drum(); vis.ring = 1; }
      else if (e.type === 'charge') { tone('sine', 220, 440, 0.3, 0.1); burst('lowpass', 500, 120, 0.6, 0.25); }
      else if (e.type === 'good') {
        for (let i = 0; i < e.sync; i++) flick(i, 1);
        vis.ringOk = 1;
        splash(0.35 + 0.12 * e.sync); pop(420 + e.sync * 90, 0.12);
        spray(nx - 84, 12, 6 + e.sync * 3, 0.6);
        floatText(T('一起拍！', 'Together!'), nx - 40, 60);
        try { if (!reduce && navigator.vibrate) navigator.vibrate(25); } catch { /* 沒關係 */ }
      } else if (e.type === 'bad') {
        for (let i = 0; i < n; i++) { const t = vis.tails[i]; if (t) t.due = time + rnd(0, 0.35); }
        tone('triangle', 200, 110, 0.18, 0.14);
        floatText(T('亂掉了！', 'Out of step!'), nx - 40, 60);
      } else if (e.type === 'dive') {
        burst('lowpass', 1200, 200, 0.6, 0.3); tone('sine', 300, 120, 0.4, 0.12);
        if (e.early) floatText(T('太早潛了…', 'Too early…'), nx, -60);
        setRoar(0.18 + Math.min(0.3, s.Hw / 40), 220);
      } else if (e.type === 'breath') {
        spout(); for (let i = 0; i < n; i++) { const p = rowPos(i), bx = nx - 14 * p.sc + (vis.tails[i]?.lag || 0); for (let k = 0; k < 6; k++) puff(bx + rnd(-4, 4), p.y - 14, rnd(-14, 14), rnd(-120, -60), 'mist', rnd(3, 6), rnd(0.6, 1.1)); }
        floatText(T('噗！吸氣', 'Pfff! Breathe in'), nx - 30, -80);
      } else if (e.type === 'noair') { floatText(T('沒氣了，先換氣！', 'No air! Breathe first'), noseX(s.x) - 20, -80); tone('triangle', 260, 160, 0.3, 0.14); }
      else if (e.type === 'outcome') outcomeFx(e.outcome);
      else if (e.type === 'won') finish(true);
      else if (e.type === 'lost') finish(false);
      else if (e.type === 'surface') { vis.podA = 0; vis.podDy = 0; }
    }
    s.ev.length = 0;
  }
  function outcomeFx(o) {
    const s = cg.s, fl = FR - vis.fw;
    stopRoar(); cg.last = o; cg.lastT = 3.2;
    if (o === 'wash' || o === 'crack' || o === 'slide' || o === 'small' || o === 'early' || o === 'messy') {
      const p = o === 'small' || o === 'early' || o === 'messy' ? 0.4 : 1;
      vis.sheet = p; vis.tiltV -= (o === 'wash' ? 0.9 : o === 'crack' ? 0.7 : o === 'slide' ? 0.55 : 0.18);
      splash(p * 1.3); spray(fl + 10, -10, p > 0.5 ? 40 : 12, p > 0.5 ? 1.2 : 0.6);
      if (!reduce && p > 0.5) shake = 0.35;
    }
    if (o === 'crack') {
      const newW = s.S * FW, cut = vis.fw - newW;
      vis.chunks.push({ x: fl, w: cut, y: 0, vx: -26, vy: 4, rot: 0, a: 1 });
      vis.fw = newW;
      for (let i = 0; i < 18; i++) puff(fl + cut + rnd(-6, 6), rnd(-14, 0), rnd(-90, 60), rnd(-160, -40), 'ice', rnd(2, 4.5), rnd(0.6, 1.1));
      boom(0.35); burst('highpass', 3000, 800, 0.25, 0.4);
      floatText(T('喀啦！裂開了！', 'CRACK!'), fl + cut, -90);
    } else if (o === 'wash') {
      vis.sealFall = 0.0001; ding(); setTimeout(() => ding(), 260);
      floatText(T('嘩啦！沖下去了！', 'SPLASH! Washed off!'), FR - 40, -100);
    } else if (o === 'slide') floatText(T('滑到邊邊了！', 'Slid to the edge!'), FR - 40, -90);
    else if (o === 'small' || o === 'messy') floatText(T('浪太小……', 'Too small…'), fl, -80);
    else if (o === 'early') floatText(T('浪變小了……', 'The wave faded…'), fl, -80);
    else if (o === 'air') { floatText(T('沒氣了！', 'Out of air!'), noseX(s.x), -80); tone('sine', 400, 150, 0.6, 0.14); for (let i = 0; i < 16; i++) puff(noseX(s.x) - rnd(0, 80), rnd(10, 40), rnd(-10, 10), rnd(-60, -30), 'bubble', rnd(2, 4), rnd(0.8, 1.4)); }
    else if (o === 'bump') { floatText(T('咚！撞到冰了', 'BONK! Hit the ice'), fl - 20, -80); tone('square', 160, 60, 0.3, 0.2); boom(0.3); vis.tiltV += 0.25; if (!reduce) shake = 0.3; }
  }
  function finish(won) {
    const lv = lvNow();
    cg.fresh = null; stopRoar();
    if (won) {
      cg.stage = 'won'; confetti(FR - 40, -60);
      if (!cg.demo) {
        if (!cleared.includes(cg.lv)) { cleared.push(cg.lv); save('kidsci-orcawave-levels', cleared); }
        if (lv.id === 'pair') unlock('weddell');
        if (lv.id === 'breath') unlock('seven');
        if (lv.id === 'real') unlock('study');
      }
    } else {
      cg.stage = 'lost'; cg.fails++; tone('sine', 380, 140, 0.9, 0.14);
      floatText(T('浮冰漂走了……', 'The floe drifted off…'), FR - 60, -110);
      if (!cg.demo) unlock('tries');
    }
    renderPanel();
  }
  function stepWave(dt) {
    stepParts(dt);
    const s = cg.s, lv = lvNow();
    if (cg.stage === 'play' && (cg.started || cg.demo || cg.auto)) {
      cg.acc += dt;
      while (cg.acc >= SUB && cg.stage === 'play') {
        cg.acc -= SUB;
        if (cg.demo || cg.auto) { const inp = M.autopilot(s, lv); if (inp.charge) M.charge(s, lv); if (inp.breathe) M.breathe(s, lv); if (inp.tap) M.tap(s, lv); if (inp.dive) M.dive(s); }
        M.step(s, SUB, lv);
        if (s.ev.length) handleEvents();
      }
    }
    cg.lastT = Math.max(0, cg.lastT - dt);
    // 畫面的動畫
    const fwT = s.S * FW; vis.fw += (fwT - vis.fw) * Math.min(1, dt * 5);
    vis.tiltV += (-vis.tilt * 30 - vis.tiltV * 3.2) * dt; vis.tilt += vis.tiltV * dt; vis.tilt = clamp(vis.tilt, -0.35, 0.35);
    if (vis.sealFall > 0) { vis.sealFall = Math.min(1.6, vis.sealFall + dt); }
    else vis.sealX += (sealTargetX() - vis.sealX) * Math.min(1, dt * (s.phase === 'after' ? 4 : 1.5));
    vis.sheet = Math.max(0, vis.sheet - dt * 0.9);
    vis.ring = Math.max(0, vis.ring - dt * 3); vis.ringOk = Math.max(0, vis.ringOk - dt * 2.5);
    vis.blink = (time % 3.4) < 0.14;
    for (const c of vis.chunks) { c.x += c.vx * dt; c.y += c.vy * dt; c.rot -= dt * 0.12; c.a -= dt * 0.25; }
    vis.chunks = vis.chunks.filter((c) => c.a > 0);
    for (const t of vis.tails) {
      if (t.due > 0 && time >= t.due) { t.due = -1; t.v = -7; }
      t.v += (-t.a * 60 - t.v * 7) * dt; t.a += t.v * dt;
    }
    // 小隊：衝刺中浮在水面；潛下去後往下沉、淡出；回到起點時淡入
    const sinking = s.phase === 'wave' || (s.phase === 'after' && s.outcome !== 'bump' && s.outcome !== 'air');
    if (sinking) { vis.podDy = Math.min(70, vis.podDy + dt * 90); vis.podA = Math.max(0, vis.podA - dt * 1.4); }
    else if (s.phase === 'after') { vis.podA = Math.max(0, vis.podA - dt * 0.9); }
    else { vis.podDy = Math.max(0, vis.podDy - dt * 60); vis.podA = Math.min(1, vis.podA + dt * 2); }
    // 浪：衝刺時跟著小隊，潛下去以後自己往浮冰走
    const nx = noseX(s.x);
    if (s.phase === 'charge') { vis.hump += (s.H - vis.hump) * Math.min(1, dt * 10); vis.hx = nx + 22; }
    else if (s.phase === 'wave') { vis.hump += (s.Hw - vis.hump) * Math.min(1, dt * 10); vis.hx = FR - vis.fw - s.wx * PX + 8; }
    else { vis.hump = Math.max(0, vis.hump - dt * 30); vis.hx += dt * 90; }
    if (s.phase === 'charge' && Math.random() < dt * 30) puff(nx + rnd(-6, 6), rnd(-6, 0), rnd(-20, 30), rnd(-60, -10), 'drop', rnd(1, 2.4), rnd(0.3, 0.6));
    updateWave();
  }
  // 浪的形狀：水面 y（往上是負的）
  const HPX = 5;
  function surfY(x) {
    const s = cg.s, h = vis.hump * HPX, w = 34 + vis.hump * 1.2;
    let y = 2.2 * Math.sin(x * 0.045 + time * 2.2) + 1.4 * Math.sin(x * 0.11 - time * 3.1);
    if (h > 0.5) y -= h * Math.exp(-(((x - vis.hx) / w) ** 2));
    if (s.phase === 'charge') y += 4 * Math.exp(-(((x - (noseX(s.x) - 50)) / 40) ** 2)); // 小隊後面的凹陷
    return y;
  }
  function waterPath(x0, x1) {
    ctx.beginPath(); ctx.moveTo(x0, 400);
    for (let x = x0; x <= x1; x += 5) ctx.lineTo(x, surfY(x));
    ctx.lineTo(x1, 400); ctx.closePath();
  }
  function drawFloe() {
    const s = cg.s, w = vis.fw, fl = FR - w, cx = FR - w / 2;
    for (const c of vis.chunks) { // 打碎的冰塊漂走
      ctx.save(); ctx.globalAlpha = Math.max(0, c.a); ctx.translate(c.x + c.w / 2, c.y); ctx.rotate(c.rot);
      ctx.fillStyle = '#e9f5fc'; ctx.beginPath(); ctx.moveTo(-c.w / 2, -12); ctx.lineTo(c.w / 2 - 4, -12); ctx.lineTo(c.w / 2, 22); ctx.lineTo(-c.w / 2 + 6, 22); ctx.closePath(); ctx.fill();
      ctx.restore(); ctx.globalAlpha = 1;
    }
    ctx.save(); ctx.translate(cx, 0); ctx.rotate(vis.tilt); ctx.translate(-cx, 0);
    // 水下的部分（會被水蓋一層）
    ctx.fillStyle = '#b6dcef'; ctx.beginPath(); ctx.moveTo(fl + 2, 0); ctx.lineTo(FR - 2, 0); ctx.lineTo(FR - 10, 30); ctx.lineTo(fl + 12, 32); ctx.closePath(); ctx.fill();
    // 水上的部分
    const g = ctx.createLinearGradient(0, -16, 0, 4); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfe9f6');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fl, 2); ctx.lineTo(fl + 5, -13); ctx.quadraticCurveTo(cx, -17, FR - 4, -13); ctx.lineTo(FR, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,170,200,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(fl + 8, -6); ctx.lineTo(fl + w * 0.35, -9); ctx.moveTo(cx + 10, -4); ctx.lineTo(FR - 10, -7); ctx.stroke();
    // 海豹
    if (vis.sealFall <= 0) drawSeal(vis.sealX, -14, 0, vis.blink);
    // 沖過浮冰的水
    if (vis.sheet > 0) {
      const k = 1 - vis.sheet, x = mix(fl, FR + 20, ease(clamp(k * 1.6, 0, 1)));
      ctx.fillStyle = `rgba(200,236,255,${0.85 * vis.sheet})`; ctx.beginPath(); ctx.moveTo(fl - 10, -10); ctx.quadraticCurveTo((fl + x) / 2, -20 - 18 * vis.sheet, x, -12); ctx.lineTo(x, -6); ctx.lineTo(fl - 10, -4); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    if (vis.sealFall > 0) { // 被沖下浮冰：往右滑進海裡
      const k = vis.sealFall, x = vis.sealX + 40 * k + 18, y = -14 + (k > 0.4 ? (k - 0.4) * 70 : 0);
      if (k < 1.2) drawSeal(x, y, Math.min(1.4, k * 1.8), false);
      if (k > 0.5 && k < 0.55) spray(FR + 30, 0, 20, 0.8);
    }
  }
  function drawPod() {
    const s = cg.s, lv = lvNow(), n = lv.n, nx = noseX(s.x);
    for (let r = n - 1; r >= 0; r--) {
      const p = rowPos(r), t = vis.tails[r] || { a: 0, lag: 0 }, inSync = r < s.sync || s.phase !== 'charge';
      const lagX = inSync ? 0 : t.lag;
      const bob = Math.sin(time * 3 + r) * 1.5;
      const pitch = (s.phase === 'wave' || s.phase === 'after') && vis.podDy > 0 ? 0.35 : 0;
      drawOrca(nx - r * 20 + lagX, p.y + bob + vis.podDy, p.sc, t.a, vis.podA * (1 - r * 0.1), pitch);
      if (s.phase === 'charge' && cg.stage === 'play') { // 背鰭上的小點：綠色＝跟上節拍
        const dx = nx - r * 20 + lagX - 40 * p.sc, dy = p.y + bob - 54 * p.sc;
        ctx.fillStyle = inSync ? '#6dff9c' : 'rgba(255,255,255,.55)'; ctx.strokeStyle = 'rgba(8,20,36,.7)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(dx, dy, 4.2, 0, 7); ctx.fill(); ctx.stroke();
      }
    }
  }
  function drawWaveScene() {
    const s = cg.s, lv = lvNow(), n = lv.n, fl = FR - vis.fw;
    // 天空：南極的低太陽
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, sy(0));
    g.addColorStop(0, '#7fb2db'); g.addColorStop(0.7, '#d9e7f1'); g.addColorStop(1, '#f9dcc8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, Math.max(0, sy(0)) + 2);
    world();
    ctx.fillStyle = 'rgba(255,236,200,.85)'; ctx.beginPath(); ctx.arc(-200, -40, 18, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,200,.25)'; ctx.beginPath(); ctx.arc(-200, -40, 34, 0, 7); ctx.fill();
    // 遠方的平頂冰山和大冰原
    ctx.fillStyle = '#e6f2fa';
    for (const [x, w, h] of [[-320, 120, 26], [-150, 60, 14], [40, 150, 34], [200, 70, 18]]) { ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x + 6, -h); ctx.lineTo(x + w - 8, -h); ctx.lineTo(x + w, -2); ctx.fill(); }
    ctx.fillStyle = 'rgba(160,200,225,.6)'; for (const [x, w, h] of [[40, 150, 34], [-320, 120, 26]]) ctx.fillRect(x + w * 0.62, -h, w * 0.3, h - 2);
    // 海（底色）
    const sea = ctx.createLinearGradient(0, -20, 0, 200); sea.addColorStop(0, '#3a86b8'); sea.addColorStop(1, '#0b2944');
    ctx.fillStyle = sea; waterPath(view.x0 - 80, view.x1 + 80); ctx.fill();
    // 下潛區
    if (cg.stage === 'play') {
      const z0 = fl - M.ZONE_HI * PX - 4, z1 = fl - M.ZONE_LO * PX - 4, hot = s.phase === 'charge' && s.x <= M.ZONE_HI && s.x >= 0 && !lv.autoDive;
      ctx.fillStyle = hot ? `rgba(110,255,160,${0.34 + 0.12 * Math.sin(time * 12)})` : 'rgba(110,255,160,.18)';
      ctx.fillRect(z0, -6, z1 - z0, 70);
      ctx.strokeStyle = 'rgba(140,255,180,.8)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.strokeRect(z0, -6, z1 - z0, 70); ctx.setLineDash([]);
    }
    drawPod();
    drawFloe();
    // 水面蓋一層：讓水下的身體看起來在水裡
    ctx.fillStyle = 'rgba(18,78,124,.5)'; waterPath(view.x0 - 80, view.x1 + 80); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = view.x0 - 80; x <= view.x1 + 80; x += 5) { const y = surfY(x); if (x === view.x0 - 80) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    if (vis.hump > 3) { // 浪頭的白色泡沫
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.9, vis.hump / 18)})`;
      for (let k = -2; k <= 2; k++) { const x = vis.hx + 8 + k * 7; ctx.beginPath(); ctx.arc(x, surfY(x) + 2, 3 + Math.random() * 2, 0, 7); ctx.fill(); }
    }
    drawParts();
    // 節拍圈：小隊上方，縮到最小的時候拍
    if (s.phase === 'charge' && cg.stage === 'play') {
      const nx = noseX(s.x), rx = clamp(nx + 34, -290, FR - 70), ry = -92;
      const ph = (s.t % lv.P) / lv.P, toNext = 1 - ph, near = Math.min(ph, toNext) * lv.P <= lv.win && s.t > lv.P * 0.5;
      const r0 = 16, rr = r0 + 40 * toNext;
      ctx.lineWidth = 3; ctx.strokeStyle = near ? 'rgba(120,255,170,.95)' : 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.arc(rx, ry, rr, 0, 7); ctx.stroke();
      ctx.fillStyle = vis.ringOk > 0 ? `rgba(120,255,170,${0.4 + 0.5 * vis.ringOk})` : `rgba(255,255,255,${0.18 + 0.5 * vis.ring})`;
      ctx.beginPath(); ctx.arc(rx, ry, r0 + 4 * vis.ring, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(rx, ry, r0, 0, 7); ctx.stroke();
      label('🌊', rx, ry, { size: narrow ? 15 : 18 });
    }
    // 文字
    label(`${LV[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LV[lv.id].name)}`, 0, wy(18), { size: narrow ? 13.5 : 15 });
    const left = Math.max(0, lv.tries - s.used);
    label(T(`還能衝 ${left} 次`, `${left} charge${left === 1 ? '' : 's'} left`) + `  ${'🌊'.repeat(Math.min(left, 8))}`, 0, wy(38), { size: narrow ? 11.5 : 12.5, color: '#ffe9c4' });
    label(T('下潛區', 'Dive zone'), fl - (M.ZONE_HI + M.ZONE_LO) / 2 * PX - 4, 76, { size: narrow ? 11 : 12, color: '#bfffd2' });
    if (vis.sealFall <= 0) label(T('威德爾海豹', 'Weddell seal'), vis.sealX, -44, { size: narrow ? 10.5 : 11.5, color: '#f4f7ff' });
    if (cg.stage === 'play' && s.phase === 'surface' && !cg.demo) {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      const msg = lv.air && s.air < 0.95 ? T('先按「💨 換氣」吸飽', 'Press “💨 Breathe” first') : T('按「🐋 衝！」出發', 'Press “🐋 Go!”');
      label(msg, (view.x0 + view.x1) / 2 + 30, -62, { size: narrow ? 14 : 17, color: `rgba(255,243,214,${0.6 + 0.4 * k})` });
    }
    gauges();
  }
  function gauges() {
    screen();
    const s = cg.s, lv = lvNow(), tg = M.target(s);
    if (narrow || ch < 280) { compactGauges(); world(); return; }
    const h = clamp(ch * 0.3, 80, 170), x0 = 8, y0 = 56, bw = narrow ? 15 : 20, gap = narrow ? 30 : 38, cols = lv.air ? 2 : 1, w = 14 + cols * gap;
    ctx.fillStyle = 'rgba(7,14,28,.7)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 46, 12); ctx.fill();
    const by = y0 + 24, top = Math.max(tg.h * 1.45, 6);
    // 浪力表
    const c1 = x0 + 10 + bw / 2, cur = s.phase === 'wave' ? s.Hw : s.phase === 'charge' ? s.H : vis.hump;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(c1 - bw / 2, by, bw, h);
    const f = Math.min(1, cur / top), ok = cur >= tg.h;
    ctx.fillStyle = ok ? '#5be28a' : cur >= tg.h * 0.5 ? '#ffc34d' : '#94dfe1'; ctx.fillRect(c1 - bw / 2, by + h - f * h, bw, f * h);
    const ly = by + h - (tg.h / top) * h;
    ctx.strokeStyle = tg.kind === 'crack' ? '#ff9a5c' : '#ff6b8a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(c1 - bw / 2 - 4, ly); ctx.lineTo(c1 + bw / 2 + 4, ly); ctx.stroke();
    ctx.font = `800 ${narrow ? 10 : 11}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = tg.kind === 'crack' ? '#ffc29a' : '#ffb3c4';
    ctx.fillText(tg.kind === 'crack' ? '🧊' : '🦭', c1 + bw / 2 + 2, ly - 9);
    ctx.textAlign = 'center'; ctx.font = `700 ${narrow ? 10.5 : 12}px ${FONT}`; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('浪', 'Wave'), c1, by + h + 13);
    ctx.font = `800 ${narrow ? 12 : 14}px ${FONT}`; ctx.fillStyle = ok ? '#7dffa6' : '#fff'; ctx.fillText(`${Math.round(cur)}`, c1, y0 + 12);
    if (lv.air) { // 空氣表
      const c2 = c1 + gap;
      ctx.fillStyle = '#0b1626'; ctx.fillRect(c2 - bw / 2, by, bw, h);
      ctx.fillStyle = s.air > 0.3 ? '#cfefff' : '#ff6b5a'; ctx.fillRect(c2 - bw / 2, by + h - s.air * h, bw, s.air * h);
      ctx.font = `700 ${narrow ? 10.5 : 12}px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('空氣', 'Air'), c2, by + h + 13);
      ctx.font = `800 ${narrow ? 12 : 14}px ${FONT}`; ctx.fillStyle = s.air > 0.3 ? '#fff' : '#ff8a7a'; ctx.fillText(`${Math.round(s.air * 100)}`, c2, y0 + 12);
    }
    // 浮冰漂走倒數（右下角）
    const tl = clamp(1 - s.T / lv.time, 0, 1), bwid = narrow ? 82 : 106, bx = cw - bwid - 14, byy = ch - 40;
    ctx.fillStyle = 'rgba(7,14,28,.7)'; ctx.beginPath(); ctx.roundRect(bx - 6, byy - 6, bwid + 12, 36, 10); ctx.fill();
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, byy + 14, bwid, 8);
    ctx.fillStyle = tl > 0.3 ? '#94dfe1' : '#ff6b5a'; ctx.fillRect(bx, byy + 14, bwid * tl, 8);
    ctx.font = `700 ${narrow ? 10 : 11}px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = '#dbe7f2'; ctx.fillText(T('⏳ 浮冰漂走前', '⏳ Before it drifts'), bx, byy + 4);
    world();
  }

  /** 小畫面（iPhone SE）：浪、空氣、浮冰倒數改成左上角的橫條，不擋住虎鯨 */
  function compactGauges() {
    const s = cg.s, lv = lvNow(), tg = M.target(s), cur = s.phase === 'wave' ? s.Hw : s.phase === 'charge' ? s.H : vis.hump;
    const rows = [['🌊', Math.min(1, cur / Math.max(tg.h * 1.45, 6)), cur >= tg.h ? '#5be28a' : cur >= tg.h * 0.5 ? '#ffc34d' : '#94dfe1', tg.h / Math.max(tg.h * 1.45, 6)]];
    if (lv.air) rows.push(['💨', s.air, s.air > 0.3 ? '#cfefff' : '#ff6b5a', null]);
    rows.push(['⏳', clamp(1 - s.T / lv.time, 0, 1), s.T / lv.time < 0.7 ? '#94dfe1' : '#ff6b5a', null]);
    const x0 = 6, y0 = 48, bw = 64, rh = 17;
    ctx.fillStyle = 'rgba(7,14,28,.7)'; ctx.beginPath(); ctx.roundRect(x0, y0, bw + 34, rows.length * rh + 8, 9); ctx.fill();
    ctx.font = `12px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    rows.forEach(([ico, f, col, mark], i) => {
      const y = y0 + 4 + i * rh + rh / 2;
      ctx.fillStyle = '#fff'; ctx.fillText(ico, x0 + 5, y);
      ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + 26, y - 4, bw, 8);
      ctx.fillStyle = col; ctx.fillRect(x0 + 26, y - 4, bw * f, 8);
      if (mark) { ctx.fillStyle = tg.kind === 'crack' ? '#ff9a5c' : '#ff6b8a'; ctx.fillRect(x0 + 26 + bw * mark - 1, y - 7, 3, 14); }
    });
  }

  // ---------- 玩法二：海豚的聰明招 ----------
  const FLOOR = 140, SAND_EDGE = 20;
  const dg = { stage: 'play', lay: M.layout(), hearts: M.HEARTS, fish: 0, perch: 0, sponge: false, x: -380, y: 10, tx: -380, ty: 10, face: 1, ang: 0, task: null, digT: 0, digAt: null, ping: null, note: '', noteT: 0, kid: { x: -450, y: -10, face: 1, sponge: false, ang: 0, digT: 0 }, teachT: -1, rocks: [{ x: -52, has: true, t: 0 }, { x: 410, has: true, t: 0 }], tailT: 0, hurtFlash: 0 };
  function resetDol() {
    Object.assign(dg, { stage: 'play', lay: M.layout(), hearts: M.HEARTS, fish: 0, perch: 0, sponge: false, x: -380, y: 10, tx: -380, ty: 10, face: 1, ang: 0, task: null, digT: 0, digAt: null, ping: null, note: '', noteT: 0, teachT: -1, hurtFlash: 0 });
    dg.kid = { x: -450, y: -10, face: 1, sponge: false, ang: 0, digT: 0 };
    dg.rocks.forEach((r) => { r.has = true; r.t = 0; });
    parts.length = 0;
  }
  const dolBusy = () => dg.stage !== 'play' || dg.digT > 0 || dg.teachT >= 0;
  function note(id) { dg.note = id; dg.noteT = 4; }
  function sonar() {
    if (tab !== 'dol' || dolBusy() || (dg.ping && dg.ping.r < dg.ping.max)) return;
    ac();
    const max = M.sonarRange(dg.sponge), bx = dg.x + dg.face * 66, by = dg.y + 2;
    dg.ping = { x: bx, y: by, r: 0, max, a: 1 };
    clicks(dg.sponge ? 3 : 8, dg.sponge);
    if (dg.sponge) { note('muffled'); floatText(T('嗚…聲音被海綿擋住', 'Mmf… the sponge blocks the sound'), bx, by - 40); }
    renderPanel();
  }
  function toggleSponge() {
    if (tab !== 'dol' || dolBusy()) return;
    ac();
    if (dg.sponge) { // 放下：海綿沉到海底
      dg.sponge = false; pop(420, 0.1); for (let i = 0; i < 8; i++) puff(dg.x + dg.face * 80, dg.y, rnd(-20, 20), rnd(10, 40), 'sand', rnd(3, 5), rnd(0.6, 1), '240,164,58');
      note('off'); renderPanel(); return;
    }
    const rock = dg.rocks.filter((r) => r.has).sort((a, b) => Math.abs(a.x - dg.x) - Math.abs(b.x - dg.x))[0];
    if (!rock) { note('noSponge'); renderPanel(); return; }
    goTo(rock.x - 74 * Math.sign(rock.x - dg.x || 1), FLOOR - 70, { type: 'sponge', rock });
  }
  function goTo(x, y, task) { dg.tx = clamp(x, -400, 400); dg.ty = clamp(y, -110, FLOOR - 60); dg.task = task; }
  function tapSea(px, py) {
    if (tab !== 'dol' || dolBusy()) return;
    ac();
    const x = wx(px), y = wy(py);
    if (y > FLOOR - 60) {
      // 點到海綿石頭：去拿海綿
      const tol = Math.max(1, 22 / cam.s);   // 手指點的寬容：至少 22 個螢幕點
      const rock = dg.rocks.find((r) => r.has && Math.abs(r.x - x) < Math.max(34, tol) && y < FLOOR + 10);
      if (rock && !dg.sponge) { goTo(rock.x - 74 * Math.sign(rock.x - dg.x || 1), FLOOR - 70, { type: 'sponge', rock }); return; }
      const where = x < SAND_EDGE ? 'sand' : 'rubble';
      let tx = x, mound = null;
      if (where === 'rubble') { mound = dg.lay.mounds.filter((m) => !m.dug).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (mound && Math.abs(mound.x - x) < Math.max(30, tol)) tx = mound.x; else mound = null; }
      const face = tx >= dg.x ? 1 : -1;
      goTo(tx - face * 42, FLOOR - 80, { type: 'dig', x: tx, where, mound });
    } else goTo(x, y, null);
  }
  function doDig(task) {
    const { x, where, mound } = task;
    let item = null, fish = null;
    if (where === 'sand') { fish = dg.lay.fish.find((f) => !f.got && Math.abs(f.x - x) < Math.max(36, 20 / cam.s)); item = fish ? 'fish' : null; }
    else item = mound ? mound.kind : null;
    const r = M.dig(where, item, dg.sponge);
    for (let i = 0; i < 16; i++) puff(x + rnd(-10, 10), FLOOR + rnd(-4, 4), rnd(-70, 70), rnd(-90, -20), 'sand', rnd(4, 9), rnd(0.8, 1.5), where === 'rubble' ? '190,176,150' : '226,204,150');
    burst('lowpass', 700, 160, 0.3, 0.2);
    if (r === 'fish') {
      fish.got = true; dg.fish++; ding(); confetti(x, FLOOR - 20); floatText(T(`抓到了！${Math.min(dg.fish, M.GOAL_FISH)} / ${M.GOAL_FISH}`, `Got one! ${Math.min(dg.fish, M.GOAL_FISH)} / ${M.GOAL_FISH}`), x, FLOOR - 90);
      if (dg.fish === M.GOAL_FISH) { dolDone.fish = true; save('kidsci-orcawave-dolphin', dolDone); unlock('bladder'); note('fishDone'); } else note(fish.seen > 0 ? 'fish' : 'lucky');
    } else if (r === 'perch') {
      mound.dug = true; dg.perch++; ding(); confetti(x, FLOOR - 20); floatText(T(`沙鱸！${Math.min(dg.perch, M.GOAL_PERCH)} / ${M.GOAL_PERCH}`, `Sand perch! ${Math.min(dg.perch, M.GOAL_PERCH)} / ${M.GOAL_PERCH}`), x, FLOOR - 90);
      if (dg.perch === M.GOAL_PERCH) { dolDone.perch = true; save('kidsci-orcawave-dolphin', dolDone); note('perchDone'); } else note('perch');
    } else if (r === 'sting' || r === 'scrape') {
      dg.hearts--; dg.hurtFlash = 1; tone('square', 520, 180, 0.25, 0.16); if (!reduce) shake = 0.3;
      try { if (!reduce && navigator.vibrate) navigator.vibrate([60, 40, 60]); } catch { /* 沒關係 */ }
      floatText(r === 'sting' ? T('好痛！石頭魚！', 'OUCH! A stonefish!') : T('好痛！碎石刮到嘴', 'OUCH! Sharp rubble'), x, FLOOR - 90);
      if (r === 'sting' && mound) mound.seen = 3;
      note(r);
      if (dg.hearts <= 0) { dg.stage = 'hurt'; tone('sine', 380, 140, 0.9, 0.14); }
    } else if (r === 'blocked') {
      mound.dug = true; pop(300, 0.14); floatText(T('海綿擋住了刺！', 'The sponge blocked the spines!'), x, FLOOR - 90); note('blocked');
      for (let i = 0; i < 6; i++) puff(x + rnd(-6, 6), FLOOR - 10, rnd(30, 90), rnd(-40, -10), 'bubble', rnd(2, 3), rnd(0.6, 1));
    } else {
      if (mound) mound.dug = true;
      tone('sine', 300, 220, 0.25, 0.08); floatText(T('什麼都沒有', 'Nothing here'), x, FLOOR - 90); note(where === 'sand' ? 'emptySand' : 'empty');
    }
    renderPanel();
  }
  function teach() {
    if (tab !== 'dol' || dg.stage !== 'play' || dg.perch < M.GOAL_PERCH || dg.teachT >= 0 || dg.digT > 0) return;
    ac(); dg.teachT = 0; note('teach');
    if (!dg.sponge) dg.sponge = true;
    // 女兒要挖的那一堆：找一堆還沒挖的（換成一條沙鱸），沒有就在旁邊堆一個新的
    const left = dg.lay.mounds.filter((m) => !m.dug).sort((a, b) => Math.abs(a.x - 330) - Math.abs(b.x - 330))[0];
    if (left) Object.assign(left, { kind: 'perch', kid: true }); else dg.lay.mounds.push({ x: 330, y: FLOOR, kind: 'perch', dug: false, seen: 0, kid: true });
    goTo(200, FLOOR - 70, null);
    pop(660, 0.1); renderPanel();
  }
  function stepTeach(dt) {
    const k = dg.kid, t = dg.teachT; dg.teachT += dt;
    const mound = dg.lay.mounds.find((m) => m.kid);
    if (t < 2.2) { k.tx = 410 - 60; k.ty = FLOOR - 56; }         // 去拿海綿
    else if (t < 2.4) { if (!k.sponge) { k.sponge = true; pop(700, 0.1); dg.rocks[1].has = false; dg.rocks[1].t = 0; floatText(T('女兒也戴上海綿了！', 'Your daughter puts on a sponge!'), 420, FLOOR - 110); } }
    else if (t < 4.2) { k.tx = mound.x + 28; k.ty = FLOOR - 52; k.face = -1; }
    else if (t < 5.0) { k.digT = Math.min(1, (t - 4.2) / 0.8); }
    else if (!mound.dug) {
      mound.dug = true; k.digT = 0; ding(); setTimeout(() => ding(), 220); confetti(mound.x, FLOOR - 30);
      for (let i = 0; i < 16; i++) puff(mound.x + rnd(-10, 10), FLOOR, rnd(-70, 70), rnd(-90, -20), 'sand', rnd(4, 9), rnd(0.8, 1.5), '190,176,150');
      floatText(T('女兒學會了！', 'She learned it!'), mound.x, FLOOR - 100);
      dolDone.teach = true; save('kidsci-orcawave-dolphin', dolDone); unlock('sponge');
      dg.stage = 'done'; dg.teachT = -1; note('done'); renderPanel();
    }
  }
  function stepDol(dt) {
    stepParts(dt);
    dg.noteT = Math.max(0, dg.noteT - dt); dg.hurtFlash = Math.max(0, dg.hurtFlash - dt * 1.5);
    dg.tailT += dt * 7;
    for (const r of dg.rocks) if (!r.has) { r.t += dt; if (r.t > 3) r.has = true; }
    // 媽媽游過去
    if (dg.digT > 0) {
      dg.digT += dt;
      const task = dg.digAt;
      if (dg.digT > 0.45 && task && !task.done) { task.done = true; doDig(task); }
      if (dg.digT > 0.9) { dg.digT = 0; dg.digAt = null; }
    } else {
      const dx = dg.tx - dg.x, dy = dg.ty - dg.y, d = Math.hypot(dx, dy), sp = 320 * dt;
      if (d > 2) { const k = Math.min(1, sp / d); dg.x += dx * k; dg.y += dy * k; if (Math.abs(dx) > 3) dg.face = dx > 0 ? 1 : -1; dg.ang = clamp(dy / Math.max(30, d) * 0.6, -0.5, 0.5); }
      else {
        dg.ang *= 1 - Math.min(1, dt * 5);
        const task = dg.task; dg.task = null;
        if (task && task.type === 'sponge') {
          if (task.rock.has) { task.rock.has = false; task.rock.t = 0; dg.sponge = true; pop(700, 0.12); floatText(T('戴上海綿！', 'Sponge on!'), dg.x, dg.y - 50); note('on'); renderPanel(); }
        } else if (task && task.type === 'dig') { dg.face = task.x >= dg.x ? 1 : -1; dg.digT = 0.0001; dg.digAt = task; }
      }
    }
    // 女兒跟在後面（教的時候自己行動）
    const k = dg.kid;
    if (dg.teachT >= 0) stepTeach(dt);
    else { k.tx = dg.x - dg.face * 125; k.ty = dg.y + 34; }
    const kdx = k.tx - k.x, kdy = k.ty - k.y, kd = Math.hypot(kdx, kdy);
    if (kd > 2) { const kk = Math.min(1, 280 * dt / kd); k.x += kdx * kk; k.y += kdy * kk; if (Math.abs(kdx) > 3) k.face = kdx > 0 ? 1 : -1; }
    // 聲納的圈圈：碰到的東西亮起來
    const p = dg.ping;
    if (p) {
      const before = p.r; p.r += dt * 360;
      const hitR = (o) => { const d = Math.hypot(o.x - p.x, o.y - p.y); return d > before && d <= Math.min(p.r, p.max); };
      for (const f of dg.lay.fish) if (!f.got && hitR(f)) { f.seen = 6; tone('sine', 1500, 1400, 0.12, 0.08, 0.08); }
      for (const m of dg.lay.mounds) if (!m.dug && hitR({ x: m.x, y: FLOOR + 12 })) m.seen = 6;
      if (p.r > p.max) { p.a -= dt * 2.5; if (p.a <= 0) { const seenFish = dg.lay.fish.some((f) => !f.got && f.seen > 3); dg.ping = null; if (!dg.sponge) note(seenFish ? 'see' : dg.x > SAND_EDGE ? 'faint' : 'none'); renderPanel(); } }
    }
    for (const f of dg.lay.fish) f.seen = Math.max(0, f.seen - dt);
    for (const m of dg.lay.mounds) m.seen = Math.max(0, m.seen - dt);
    updateDol();
  }
  function drawSpongeRock(r) {
    ctx.fillStyle = '#6d6458'; ctx.beginPath(); ctx.ellipse(r.x, FLOOR - 4, 30, 16, 0, Math.PI, 0); ctx.fill();
    if (r.has) {
      ctx.fillStyle = '#f0a43a';
      ctx.beginPath(); ctx.moveTo(r.x - 12, FLOOR - 16); ctx.quadraticCurveTo(r.x - 16, FLOOR - 46, r.x - 4, FLOOR - 50); ctx.quadraticCurveTo(r.x + 2, FLOOR - 36, r.x + 8, FLOOR - 52); ctx.quadraticCurveTo(r.x + 18, FLOOR - 40, r.x + 12, FLOOR - 16); ctx.fill();
      ctx.fillStyle = '#c97a1e'; for (const [a, b] of [[-6, -30], [4, -38], [8, -26], [-2, -22]]) { ctx.beginPath(); ctx.arc(r.x + a, FLOOR + b, 1.8, 0, 7); ctx.fill(); }
    } else {
      const k = clamp(r.t / 3, 0, 1); ctx.fillStyle = `rgba(240,164,58,${0.3 + 0.4 * k})`; ctx.beginPath(); ctx.ellipse(r.x, FLOOR - 18, 6 + 8 * k, 4 + 10 * k, 0, 0, 7); ctx.fill();
    }
  }
  function drawBuried() {
    // 有魚鰾的魚：聲納掃到就亮起來（魚鰾＝亮亮的泡泡）
    for (const f of dg.lay.fish) {
      if (f.got || f.seen <= 0) continue;
      const a = Math.min(1, f.seen / 1.5);
      const g = ctx.createRadialGradient(f.x + 4, f.y - 2, 2, f.x + 4, f.y - 2, 40); g.addColorStop(0, `rgba(150,255,250,${0.75 * a})`); g.addColorStop(1, 'rgba(150,255,250,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x + 4, f.y - 2, 40, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(210,250,255,${0.85 * a})`; ctx.beginPath(); ctx.ellipse(f.x, f.y, 22, 8, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(f.x - 20, f.y); ctx.lineTo(f.x - 32, f.y - 8); ctx.lineTo(f.x - 32, f.y + 8); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.ellipse(f.x + 3, f.y - 1, 9, 4, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(120,255,240,${a * (0.5 + 0.5 * Math.sin(time * 8))})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x + 3, f.y - 1, 14 + 6 * Math.sin(time * 4), 0, 7); ctx.stroke();
    }
    // 碎石堆裡的東西：回聲很小，只看得到模模糊糊的影子
    for (const m of dg.lay.mounds) {
      if (m.dug || m.seen <= 0) continue;
      const a = Math.min(1, m.seen / 1.5) * 0.55;
      ctx.fillStyle = `rgba(200,220,230,${a})`; ctx.beginPath(); ctx.ellipse(m.x, FLOOR + 16, 14, 6, 0, 0, 7); ctx.fill();
      label('?', m.x, FLOOR + 16, { size: 14, color: `rgba(230,240,250,${0.4 + a})` });
    }
  }
  function drawMound(m) {
    if (m.dug) { ctx.fillStyle = 'rgba(120,106,88,.6)'; ctx.beginPath(); ctx.ellipse(m.x, FLOOR + 2, 22, 5, 0, 0, 7); ctx.fill(); return; }
    ctx.fillStyle = '#6f6556'; ctx.beginPath(); ctx.ellipse(m.x, FLOOR, 25, 21, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#a3977f'; for (const [a, b, r] of [[-14, -6, 6], [-3, -15, 7], [10, -8, 6.5], [19, -2, 4.5], [-21, -2, 4.5], [2, -4, 5]]) { ctx.beginPath(); ctx.arc(m.x + a, FLOOR + b, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#c8bca2'; for (const [a, b, r] of [[-5, -17, 2.6], [8, -11, 2.2], [-15, -8, 2]]) { ctx.beginPath(); ctx.arc(m.x + a, FLOOR + b, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#4f473d'; for (const [a, b] of [[-8, -3], [5, -9], [14, -4], [-1, -12]]) { ctx.beginPath(); ctx.arc(m.x + a, FLOOR + b, 1.8, 0, 7); ctx.fill(); }
  }
  function drawDolScene() {
    screen();
    const sea = Math.max(0, sy(-150));
    ctx.fillStyle = '#bfe3f5'; ctx.fillRect(0, 0, cw, sea + 1);
    const g = ctx.createLinearGradient(0, sea, 0, ch); g.addColorStop(0, '#2b8fb8'); g.addColorStop(0.5, '#155f86'); g.addColorStop(1, '#0a2f48');
    ctx.fillStyle = g; ctx.fillRect(0, sea, cw, ch - sea);
    world();
    // 天空：太陽、雲、遠方鯊魚灣的紅色沙丘
    ctx.fillStyle = 'rgba(255,240,190,.95)'; ctx.beginPath(); ctx.arc(330, -250, 26, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (const [x, y, w] of [[-380, -260, 70], [-120, -300, 54], [120, -240, 62]]) { const cx = x + Math.sin(time * 0.1 + x) * 10; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 5, 0.7], [0.5, 4, 0.75]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 12 * k, 0, 0, 7); ctx.fill(); } }
    ctx.fillStyle = '#d0703e'; ctx.beginPath(); ctx.moveTo(-900, -150); ctx.lineTo(-900, -166); ctx.quadraticCurveTo(-620, -186, -420, -164); ctx.quadraticCurveTo(-300, -154, -200, -160); ctx.lineTo(-160, -150); ctx.fill();
    ctx.fillStyle = '#e9e0c6'; ctx.fillRect(-900, -153, 740, 3);
    // 光線
    for (let i = 0; i < 6; i++) { const x = -460 + i * 180 + Math.sin(time * 0.4 + i) * 30; ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.beginPath(); ctx.moveTo(x, -150); ctx.lineTo(x + 50, -150); ctx.lineTo(x + 150, FLOOR); ctx.lineTo(x + 70, FLOOR); ctx.fill(); }
    ctx.strokeStyle = 'rgba(220,245,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -900; x <= 900; x += 8) ctx.lineTo(x, -150 + 3 * Math.sin(x * 0.03 + time * 2)); ctx.stroke();
    // 海底：沙地（左）和碎石堆（右），切開來看得到沙子裡面
    const sand = ctx.createLinearGradient(0, FLOOR, 0, 300); sand.addColorStop(0, '#d8bf88'); sand.addColorStop(1, '#8e7650');
    ctx.fillStyle = sand; ctx.fillRect(-900, FLOOR, 1800, 600);
    ctx.fillStyle = 'rgba(120,96,60,.35)'; for (let i = 0; i < 90; i++) { const x = -560 + ((i * 97) % 1120), y = FLOOR + 10 + ((i * 53) % 140); ctx.fillRect(x, y, 2, 2); }
    ctx.fillStyle = '#9d927c'; ctx.fillRect(SAND_EDGE, FLOOR, 900, 7);
    // 海草（鯊魚灣有很大片的海草床）
    ctx.strokeStyle = '#4e9a5a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const x of [-420, -408, -300, -170, -158, -96]) { ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.quadraticCurveTo(x + 10 * Math.sin(time + x), FLOOR - 30, x + 6 * Math.sin(time * 1.3 + x), FLOOR - 58); ctx.stroke(); }
    ctx.lineCap = 'butt';
    for (const r of dg.rocks) drawSpongeRock(r);
    for (const m of dg.lay.mounds) drawMound(m);
    drawBuried();
    // 聲納圈
    const p = dg.ping;
    if (p) {
      for (let k = 0; k < 3; k++) { const r = Math.min(p.max, p.r - k * 26); if (r <= 0) continue; ctx.strokeStyle = `rgba(150,255,250,${0.75 * p.a * (1 - r / (p.max + 1)) + 0.1 * p.a})`; ctx.lineWidth = 3 - k * 0.7; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke(); }
    }
    // 海豚：女兒（小）和媽媽
    const kd = dg.kid;
    drawDolphin(kd.x, kd.y, kd.face, kd.digT > 0 ? 1.1 : 0, 0.9, kd.sponge, dg.tailT + 1);
    const digA = dg.digT > 0 ? Math.min(1, dg.digT / 0.25) * 1.15 : 0;
    drawDolphin(dg.x, dg.y + digA * 22, dg.face, digA || dg.ang, 1.45, dg.sponge, dg.tailT);
    drawParts();
    // 文字
    label(T('沙地', 'Sand'), -250, FLOOR + 62, { size: narrow ? 12 : 14, color: '#fff3d6' });
    label(T('碎石堆', 'Rubble'), 200, FLOOR + 62, { size: narrow ? 12 : 14, color: '#fff3d6' });
    label(T('海綿', 'Sponge'), 410, FLOOR - 66, { size: 12, color: '#ffd59a' });
    label(T('媽媽', 'Mum'), dg.x, dg.y - 52, { size: 11.5, color: '#e6f2ff' });
    label(T('女兒', 'Daughter'), kd.x, kd.y - 36, { size: 11, color: '#ffd9e6' });
    if (dg.stage === 'play' && dg.fish === 0 && !dg.ping && dg.noteT <= 0 && dg.teachT < 0) label(T('按「🔊 聲納」，再點亮亮的魚', 'Press “🔊 Sonar”, then tap a glowing fish'), -60, -150, { size: narrow ? 13 : 16, color: `rgba(255,243,214,${0.7 + 0.3 * Math.sin(time * 4)})` });
    // 左上：愛心
    screen();
    ctx.font = `${narrow ? 18 : 22}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (let i = 0; i < M.HEARTS; i++) { ctx.globalAlpha = i < dg.hearts ? 1 : 0.25; ctx.fillText(i < dg.hearts ? '❤️' : '🤍', 10 + i * (narrow ? 22 : 27), 24); }
    ctx.globalAlpha = 1;
    if (dg.hurtFlash > 0) { ctx.fillStyle = `rgba(255,60,60,${0.25 * dg.hurtFlash})`; ctx.fillRect(0, 0, cw, ch); }
    world();
  }

  // ---------- 版面 ----------
  function waveTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'won') return cg.demo ? T('看到了嗎？<b>每一拍都對準</b>、所有點都變綠，游進下潛區最裡面才潛。<b>換你試試看！</b>', 'See? <b>Every beat on time</b>, every dot green, and dive at the far end of the dive zone. <b>Your turn!</b>') : L(WON[lv.id]);
    if (cg.stage === 'lost') return `${L(FAIL[s.reason] || FAIL.small)} ${L(FIX[s.reason] || FIX.small)}${cg.fresh === 'tries' ? T(' 真的虎鯨也常失敗，你拿到一張<b>紀錄卡</b>！', ' Real orcas fail a lot too. You got a <b>record card</b>!') : ''}`;
    if (cg.demo && (s.phase === 'charge' || s.phase === 'surface')) return T('看隊長示範：先<b>換氣</b>，衝刺時<b>每一拍都拍</b>，游到下潛區最裡面再<b>潛</b>。', 'Watch the Captain: <b>breathe</b> first, beat on <b>every beat</b> while charging, and <b>dive</b> at the far end of the dive zone.');
    if (s.phase === 'after' || (s.phase === 'surface' && cg.lastT > 0 && cg.last)) return L(OUT[cg.last] || OUT.small) + (s.phase === 'surface' ? '' : '');
    if (s.phase === 'wave') return T('<b>浪往浮冰衝過去了！</b>', '<b>The wave is racing towards the floe!</b>');
    if (s.phase === 'surface') {
      if (!cg.started) return L(READY[lv.id]);
      if (lv.air && s.air < 0.95) return T('浮上來了！按<b>💨 換氣</b>把空氣表吸滿，再衝。', 'Back at the surface! Press <b>💨 Breathe</b> to fill the air meter, then go again.');
      return T('準備好了！按<b>🐋 衝！</b>再來一波。', 'Ready! Press <b>🐋 Go!</b> for another wave.');
    }
    if (s.phase === 'charge') {
      if (lv.air && s.air < 0.2) return T('<b>空氣快沒了！</b>快潛下去！', '<b>Almost out of air!</b> Dive now!');
      if (!lv.autoDive && s.x <= M.ZONE_HI && s.x > 0) return T('<b>在下潛區了！</b>拍久一點浪更大，可是別撞到冰——<b>⤵ 潛！</b>', '<b>In the dive zone!</b> More beats make a bigger wave, but do not hit the ice: <b>⤵ Dive!</b>');
      if (s.sync >= lv.n) return T(`<b>${lv.n} 隻都跟上了！</b>繼續一起拍，浪越疊越高！`, `<b>All ${lv.n} orcas are in step!</b> Keep beating together and the wave keeps growing!`);
      return T('小圓圈<b>縮到最小</b>、聽到「咚」就拍！每拍對一次，就多一隻虎鯨跟上（綠點）。', 'Beat when the circle is <b>smallest</b> and you hear “dum”! Each beat on time brings one more orca into step (green dots).');
    }
    return '';
  }
  const DOL_NOTE = {
    see: ['<b>看到了！</b>亮亮的是魚肚子裡裝空氣的<b>魚鰾</b>，回聲最大聲。點那條魚去抓！', '<b>There!</b> The bright spot is the fish’s air-filled <b>swim bladder</b>, which bounces back the loudest echo. Tap the fish to catch it!'],
    none: ['這附近沒有回聲。游到別的地方再發一次聲納。', 'No echo around here. Swim somewhere else and try the sonar again.'],
    faint: ['碎石堆裡的回聲<b>好小好模糊</b>。沙鱸沒有魚鰾，聲納看不清楚——要用別的方法找！', 'The echoes in the rubble are <b>tiny and blurry</b>. Sand perch have no swim bladder, so sonar can hardly see them. You need another trick!'],
    fish: ['抓到了！再用聲納找下一條。', 'Got it! Use the sonar to find the next one.'],
    lucky: ['運氣真好，亂挖也挖到了！不過用聲納比較快喔。', 'Lucky dig! The sonar is much faster, though.'],
    fishDone: ['<b>聲納任務完成！</b>接下來去右邊的<b>碎石堆</b>找沙鱸。牠們沒有魚鰾，聲納幫不上忙，碎石又很尖……按<b>🧽 戴上海綿</b>！', '<b>Sonar mission done!</b> Next, look for sand perch in the <b>rubble</b> on the right. They have no swim bladder, so sonar will not help, and the rubble is sharp… Press <b>🧽 Put on a sponge</b>!'],
    on: ['<b>戴上海綿了！</b>現在去點碎石堆，用海綿保護嘴巴翻找。', '<b>Sponge on!</b> Now tap a rubble pile and dig with your beak protected.'],
    off: ['海綿放下了。要用聲納就得把海綿拿掉。', 'Sponge off. You have to take the sponge off to use sonar.'],
    muffled: ['<b>海綿擋住了聲音！</b>戴著海綿，聲納只看得到一點點。先<b>放下海綿</b>再發聲納。', '<b>The sponge muffles the clicks!</b> With a sponge on, sonar barely reaches. <b>Take the sponge off</b> first.'],
    noSponge: ['海綿被拿光了，等一下會再長出來。', 'All the sponges are taken. Wait a moment for one to grow back.'],
    sting: ['<b>被石頭魚刺到了！</b>石頭魚躲在碎石裡，背上的刺有毒。在碎石堆一定要<b>戴海綿</b>！', '<b>Stung by a stonefish!</b> Stonefish hide in rubble and have venomous spines. Always <b>wear a sponge</b> in the rubble!'],
    scrape: ['<b>嘴巴被尖尖的碎石刮到了！</b>沒戴海綿不能在碎石堆挖。按<b>🧽 戴上海綿</b>。', '<b>The sharp rubble scraped your beak!</b> Do not dig in the rubble without a sponge. Press <b>🧽 Put on a sponge</b>.'],
    blocked: ['<b>好險！</b>是石頭魚，可是海綿擋住了刺。換一堆找。', '<b>Phew!</b> A stonefish, but the sponge blocked its spines. Try another pile.'],
    empty: ['這堆是空的，換一堆。', 'This pile is empty. Try another.'],
    emptySand: ['沙子裡什麼都沒有。先用<b>🔊 聲納</b>看看魚躲在哪裡！', 'Nothing in the sand here. Use the <b>🔊 sonar</b> to see where the fish are hiding!'],
    perch: ['<b>找到沙鱸！</b>沒有魚鰾的魚，就靠海綿翻出來。', '<b>A sand perch!</b> Fish without swim bladders are found by digging with a sponge.'],
    perchDone: ['<b>三條沙鱸都找到了！</b>最後一個任務：鯊魚灣的海豚媽媽會把這招<b>教給女兒</b>。按<b>👧 教女兒</b>。', '<b>All three sand perch found!</b> Last mission: Shark Bay dolphin mothers <b>teach this trick to their daughters</b>. Press <b>👧 Teach your daughter</b>.'],
    teach: ['女兒在旁邊看著學：<b>拿海綿、戴在嘴上、翻碎石</b>……', 'Your daughter watches and copies: <b>take a sponge, put it on, dig in the rubble</b>…'],
    done: ['<b>女兒學會了！</b>海綿這招就是這樣<b>媽媽傳女兒</b>，在鯊魚灣至少傳了大約 180 年。這就是動物的「文化」！', '<b>She learned it!</b> This is exactly how the sponge trick passes from <b>mother to daughter</b>, for at least about 180 years in Shark Bay. That is animal “culture”!'],
  };
  function dolTalk() {
    if (dg.stage === 'hurt') return T('<b>嘴巴受傷了，先回家休息。</b>碎石堆一定要<b>戴海綿</b>才能挖；沙地是軟的，用聲納找到魚再挖。', '<b>Your beak is hurt, time to rest.</b> Always <b>wear a sponge</b> to dig in the rubble; the sand is soft, so find fish with sonar first.');
    if (dg.stage === 'done') return L(DOL_NOTE.done);
    if (dg.note && (dg.noteT > 0 || ['fishDone', 'perchDone', 'on', 'teach'].includes(dg.note))) return L(DOL_NOTE[dg.note]);
    if (dg.fish < M.GOAL_FISH) return T('這裡是澳洲的<b>鯊魚灣</b>。魚躲在沙子裡看不到！按<b>🔊 聲納</b>發出「滴答滴答」，聽回聲就能<b>看穿沙子</b>。', 'This is <b>Shark Bay</b> in Australia. The fish are hiding in the sand where you cannot see them! Press <b>🔊 Sonar</b> to send out clicks and listen to the echoes to <b>see through the sand</b>.');
    if (dg.perch < M.GOAL_PERCH) return dg.sponge ? L(DOL_NOTE.on) : L(DOL_NOTE.fishDone);
    return L(DOL_NOTE.perchDone);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('海洋紀錄卡', 'Ocean record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function setStick() {
    const playing = tab === 'wave' ? cg.stage === 'play' : dg.stage === 'play';
    $('.stage')?.classList.toggle('stick', playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'wave') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'play' ? `<div class="pad${lv.air || !lv.autoDive ? '' : ' one'}">
            <button class="cta side" id="side" type="button"></button>
            <button class="cta main hold" id="main" type="button"></button>
          </div>
          <p class="keys">${T('鍵盤：空白鍵＝衝／拍尾巴、↓ 或 Enter＝潛、↑ 或 B＝換氣；也可以點畫面拍尾巴', 'Keyboard: Space = go / tail beat, ↓ or Enter = dive, ↑ or B = breathe; you can also tap the picture to beat')}</p>` : ''}
        ${st === 'won' ? (cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LV[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LV[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：海豚的聰明招 →', 'Next: clever dolphin tricks →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${st === 'lost' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${cg.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LV[l.id].ico}</span><span>${i + 1}. ${L(LV[l.id].short)}</span>${cleared.includes(i) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('dol'));
      bindAct($('#main'), mainAct); bindAct($('#side'), sideAct);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      waveKey = ''; updateWave();
    } else {
      const st = dg.stage, ready = dg.perch >= M.GOAL_PERCH;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'play' ? `<div class="pad dol">
            <button class="cta side" id="sonar" type="button">🔊 ${T('聲納', 'Sonar')}</button>
            <button class="cta main" id="sponge" type="button">${dg.sponge ? `🧽 ${T('放下海綿', 'Take sponge off')}` : `🧽 ${T('戴上海綿', 'Put on a sponge')}`}</button>
          </div>
          ${ready ? `<button class="cta next" id="teach" type="button" ${dg.teachT >= 0 ? 'disabled' : ''}>👧 ${T('教女兒用海綿', 'Teach your daughter')}</button>` : ''}
          <p class="keys">${T('點海底：游過去用嘴挖；點海綿石頭：拿海綿。鍵盤：S＝聲納、G＝海綿、← → 游泳、↓＝挖', 'Tap the sea floor to swim there and dig; tap the sponge rock to take a sponge. Keyboard: S = sonar, G = sponge, ← → swim, ↓ = dig')}</p>` : ''}
        ${st === 'hurt' ? `<button class="cta" id="dolagain" type="button">🔁 ${T('休息好了，再來一次', 'Rested, try again')}</button>` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🏅</span><b>${T('鯊魚灣海綿達人', 'Shark Bay sponge expert')}</b><span>${T('三個任務都完成了！', 'All three missions done!')}</span></div><button class="ghost" id="dolagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${dg.fish >= M.GOAL_FISH ? 'done' : ''}">🔊 ${T('用聲納在沙地抓到 3 條魚', 'Use sonar to catch 3 fish in the sand')}<em>${Math.min(dg.fish, M.GOAL_FISH)} / ${M.GOAL_FISH}</em></li>
          <li class="${dg.perch >= M.GOAL_PERCH ? 'done' : ''}">🧽 ${T('戴海綿在碎石堆找到 3 條沙鱸', 'Wear a sponge to find 3 sand perch in the rubble')}<em>${Math.min(dg.perch, M.GOAL_PERCH)} / ${M.GOAL_PERCH}</em></li>
          <li class="${st === 'done' ? 'done' : ''}">👧 ${T('把海綿這招教給女兒', 'Teach the sponge trick to your daughter')}</li>
        </ul>
        ${dexHtml()}`;
      $('#sonar')?.addEventListener('click', sonar);
      $('#sponge')?.addEventListener('click', toggleSponge);
      $('#teach')?.addEventListener('click', teach);
      $('#dolagain')?.addEventListener('click', () => { resetDol(); renderPanel(); });
      dolKey = ''; updateDol();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setStick();
  }
  /** 按下去馬上算（節拍要準，不能等放開）；鍵盤或讀螢幕軟體的 click 也可以。 */
  function bindAct(el, fn) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { if (el.disabled) return; e.preventDefault(); el.classList.add('down'); fn(); });
    const up = () => el.classList.remove('down');
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
    el.addEventListener('click', (e) => { if (e.detail === 0) fn(); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  let waveKey = '', dolKey = '';
  function updateWave() {
    if (tab !== 'wave' || !$('#talk')) return;
    const s = cg.s, lv = lvNow(), talk = waveTalk();
    const inZone = s.phase === 'charge' && s.x <= M.ZONE_HI && !lv.autoDive;
    const key = `${talk}|${s.phase}|${inZone}|${cg.stage}|${cg.demo}|${lv.air && s.air >= 1}`;
    if (key === waveKey) return; waveKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const main = $('#main'), side = $('#side');
    if (main) {
      const charging = s.phase === 'charge';
      main.innerHTML = charging ? `🌊 ${T('拍尾巴！', 'Tail beat!')}` : `🐋 ${T('衝！', 'Go!')}`;
      main.disabled = cg.demo || !(s.phase === 'surface' || charging);
      main.classList.toggle('beat', charging);
      main.setAttribute('aria-keyshortcuts', 'Space');
    }
    if (side) {
      const charging = s.phase === 'charge';
      if (charging || (!lv.air && lv.autoDive)) side.innerHTML = lv.autoDive ? `⤵ ${T('隊長幫你潛', 'Captain dives')}` : `⤵ ${T('潛！', 'Dive!')}`;
      else side.innerHTML = lv.air ? `💨 ${T('換氣', 'Breathe')}` : `⤵ ${T('潛！', 'Dive!')}`;
      side.disabled = cg.demo || (charging ? lv.autoDive : !(s.phase === 'surface' && lv.air && s.air < 1));
      side.classList.toggle('alert', inZone);
      side.classList.toggle('air', !charging && lv.air);
    }
    canvas?.setAttribute('aria-label', T(`南極的海上，${lv.n} 隻虎鯨衝向一塊浮冰，上面有一隻威德爾海豹。浪力 ${Math.round(s.phase === 'wave' ? s.Hw : s.H)}，需要 ${Math.round(M.target(s).h)}。`, `An Antarctic sea: ${lv.n} orcas charge at an ice floe with a Weddell seal on it. Wave power ${Math.round(s.phase === 'wave' ? s.Hw : s.H)}, needed ${Math.round(M.target(s).h)}.`));
  }
  function updateDol() {
    if (tab !== 'dol' || !$('#talk')) return;
    const talk = dolTalk(), busy = dolBusy();
    const key = `${talk}|${busy}|${dg.sponge}|${!!dg.ping}`;
    if (key === dolKey) return; dolKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    if ($('#sonar')) $('#sonar').disabled = busy;
    if ($('#sponge')) { $('#sponge').disabled = busy; $('#sponge').innerHTML = dg.sponge ? `🧽 ${T('放下海綿', 'Take sponge off')}` : `🧽 ${T('戴上海綿', 'Put on a sponge')}`; }
    canvas?.setAttribute('aria-label', T(`鯊魚灣的海底：左邊是沙地、右邊是碎石堆。抓到 ${dg.fish} 條魚、${dg.perch} 條沙鱸，還有 ${dg.hearts} 顆愛心。`, `The sea floor of Shark Bay: sand on the left, rubble on the right. ${dg.fish} fish and ${dg.perch} sand perch caught, ${dg.hearts} hearts left.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play' && cg.s.phase !== 'surface') resetRun();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('海洋裡的聰明異客', 'The clever strangers of the sea')}</p>
          <h1>${T('虎鯨<em>浪花</em>戰術', 'The orca <em>wave</em> attack')}</h1>
          <p class="sub">${T('虎鯨是海豚家族裡最大的成員。在南極，牠們會排成一排、一起拍尾巴掀起大浪，把浮冰上的海豹沖下來！', 'Orcas are the biggest members of the dolphin family. In Antarctica they line up, beat their tails together and make a big wave that washes seals off the ice!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="wave" aria-selected="${tab === 'wave'}"><span class="n">1</span><span class="t">🌊 ${T('虎鯨浪花戰術', 'Orca wave attack')}<small>${T('一起拍尾巴，把浪疊高！', 'Beat together, stack the wave!')}</small></span></button>
          <button type="button" role="tab" data-tab="dol" aria-selected="${tab === 'dol'}"><span class="n">2</span><span class="t">🐬 ${T('海豚的聰明招', 'Clever dolphin tricks')}<small>${T('聲納透視、海綿工具', 'Sonar vision and sponge tools')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('海上', 'At sea')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('海洋聰明異客的三個祕密', 'Three secrets of the clever strangers of the sea')}</h2>
          <div class="steps">
            <article><div class="ico">🌊</div><h3>${T('合作造浪', 'Teamwork makes the wave')}</h3><p>${T('南極的虎鯨會好幾隻並排衝向浮冰，一起擺動尾巴，快到的時候潛下去，掀起的浪把海豹沖進海裡，或把浮冰打成小塊。科學家看過多達 7 隻一起衝。', 'Antarctic orcas charge an ice floe side by side, beating their tails together and diving just before they reach it. The wave washes the seal into the sea or breaks the floe into pieces. Scientists have seen up to 7 charging together.')}</p></article>
            <article><div class="ico">🔊</div><h3>${T('聲音透視眼', 'Seeing with sound')}</h3><p>${T('海豚發出「滴答」聲，聽回聲就能「看」到東西，連埋在沙裡的魚也找得到。回聲大多來自魚肚子裡裝空氣的魚鰾；找沒有魚鰾的魚，鯊魚灣的海豚就戴上海綿翻碎石。', 'Dolphins send out clicks and “see” by listening to the echoes, even fish buried in sand. Most of the echo comes from a fish’s air-filled swim bladder; to find fish without one, Shark Bay dolphins wear sponges and dig through the rubble.')}</p></article>
            <article><div class="ico">😴</div><h3>${T('一半大腦睡覺', 'Sleeping with half a brain')}</h3><p>${T('海豚要浮上水面才能呼吸，所以睡覺時一次只讓一半大腦休息，另一半醒著看四周、提醒牠浮上去換氣；睡著那一半對面的眼睛會閉起來，另一隻眼睛張開。', 'Dolphins must come up to the surface to breathe, so they rest one half of the brain at a time. The other half stays awake to watch around and remind them to surface for air; the eye opposite the sleeping half closes while the other stays open.')}</p></article>
          </div>
          <p class="more">${T('科學家把海豚和虎鯨比喻成「地球上的平行文明」：牠們會合作、會用工具，還會把本領一代一代教下去。', 'Scientists compare dolphins and orcas to a “parallel civilisation” on Earth: they cooperate, use tools and pass their skills from one generation to the next.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：海豚的聲音透視眼、虎鯨在南極浮冰上的戰術、一半大腦睡覺，還有海豚用海綿當工具的文化。', 'This experiment game goes with this episode of Science Good Listen: dolphins’ sound vision, orca tactics on the Antarctic ice, sleeping with half a brain, and the culture of sponge tools.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽故事', 'Listen on Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); waveKey = ''; dolKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.addEventListener('pointerdown', (e) => {
      if (tab === 'wave') { if (cg.stage === 'play') { e.preventDefault(); mainAct(); } }
      else { const r = canvas.getBoundingClientRect(); tapSea(e.clientX - r.left, e.clientY - r.top); }
    });
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    const t = e.target;
    if (t.closest && t.closest('a, summary, input, [role=tab], .switch, [data-lv], [data-rec], .pad button, #retry, #nextlv, #next, #demo, #teach, #dolagain, #sound')) return;
    const k = e.key;
    if (tab === 'wave') {
      if (cg.stage !== 'play') return;
      if (k === ' ' || k === 'w' || k === 'W') { mainAct(); e.preventDefault(); }
      else if (k === 'ArrowDown' || k === 'Enter' || k === 's' || k === 'S') { if (cg.s.phase === 'charge') sideAct(); else if (k === 'Enter') mainAct(); e.preventDefault(); }
      else if (k === 'ArrowUp' || k === 'b' || k === 'B') { if (cg.s.phase === 'surface') sideAct(); e.preventDefault(); }
    } else if (dg.stage === 'play') {
      if (k === 's' || k === 'S') { sonar(); e.preventDefault(); }
      else if (k === 'g' || k === 'G') { toggleSponge(); e.preventDefault(); }
      else if (k === 'ArrowLeft' || k === 'ArrowRight') { if (!dolBusy()) goTo(dg.x + (k === 'ArrowLeft' ? -120 : 120), dg.y, null); e.preventDefault(); }
      else if (k === 'ArrowDown' || k === 'Enter') { if (!dolBusy()) { const x = dg.x + dg.face * 40; tapSea(sx(x), sy(FLOOR + 5)); } e.preventDefault(); }
    }
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0) * dbg.speed; last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewFor(tab), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'wave') { stepWave(dt); drawWaveScene(); } else { stepDol(dt); drawDolScene(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { cg.lv = unlockedLevel(); cg.s = M.start(cg.lv); }
  resetVis();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__orcawave = { cg, dg, vis, M, dbg, mainAct, sideAct, retry, demo, selectLevel, setTab, sonar, toggleSponge, tapSea, teach, resetDol, renderPanel, play(i) { if (i !== undefined) cg.lv = i; resetRun(); cg.auto = true; cg.started = true; renderPanel(); }, digAt(x) { tapSea(sx(x), sy(FLOOR + 5)); }, swimTo(x, y) { goTo(x, y, null); }, get records() { return records; }, get cleared() { return cleared; }, get cam() { return cam; }, set lang(v) { lang = v; render(); } };
})();
