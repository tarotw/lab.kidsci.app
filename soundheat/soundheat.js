'use strict';
// 聲音和熱的小精靈——拖動喇叭，讓空氣小精靈把聲音接力送到耳朵（聲音小精靈接力賽），再當熱的魔法師讓小精靈跳快跳慢（熱的魔法師）。規則和數字來自 soundheat-model.js。
(() => {
  const C = window.CONFIG, M = window.SoundheatModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'sound';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const deg = (v) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(v < -270 ? 2 : Math.abs(v) < 10 ? 1 : 0)}°C`;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    bear: { ico: '🐻', name: ['叫醒小熊', 'Wake the bear'], short: ['大小聲', 'Loud & soft'] },
    glass: { ico: '🧊', name: ['震碎冰杯', 'Shatter the ice cup'], short: ['高低音', 'High & low'] },
    race: { ico: '🏁', name: ['小精靈接力賽', 'The sprite relay race'], short: ['賽跑', 'Race'] },
    thunder: { ico: '⚡', name: ['雷有多遠？', 'How far is the thunder?'], short: ['打雷', 'Thunder'] },
  };
  const MEDIA_TEXT = {
    air: { ico: '🌫️', name: ['空氣', 'Air'] },
    water: { ico: '💧', name: ['水', 'Water'] },
    wood: { ico: '🪵', name: ['木頭桌子', 'Wooden table'] },
    vac: { ico: '🌌', name: ['真空（太空）', 'Vacuum (space)'] },
  };
  const READY = {
    bear: ['小熊睡過頭了！<b>左右拖動喇叭</b>，空氣小精靈會一個推一個，把聲音送到牠耳朵。要<b>剛好的大小聲</b>喔！', 'The bear has overslept! <b>Drag the speaker left and right</b> and the air sprites push one another to carry the sound to its ear. Make it <b>just the right loudness</b>!'],
    glass: ['冰怪把冰淇淋關在<b>小冰杯</b>裡！每個杯子都有自己喜歡的音高。<b>搖得快＝高音</b>才能震碎它；旁邊是<b>奶奶的大花瓶</b>，它喜歡低音，小心！', 'The ice monster has locked the ice cream in a <b>little ice cup</b>! Every cup has a favourite note. <b>Shake fast for a high note</b> to shatter it. Next to it is <b>Grandma\'s big vase</b>, which likes low notes. Careful!'],
    race: ['四條跑道：<b>空氣、水、木頭、真空</b>，同一個喇叭推一下，誰的小精靈最先把聲音送到？<b>先猜一條跑道！</b>', 'Four lanes: <b>air, water, wood and empty space</b>. One push of the speaker: whose sprites deliver the sound first? <b>Pick a lane first!</b>'],
    thunder: ['暴風雨來了！<b>光</b>一下子就到，<b>雷聲</b>要慢慢走。看到閃電後開始數，<b>聽到雷聲就按「🔊 聽到了」</b>，再算算閃電有多遠。', 'A storm is coming! <b>Light</b> arrives almost instantly, but <b>thunder</b> has to walk. Start counting at the flash, <b>press “🔊 Heard it” when the thunder arrives</b>, then work out how far away the lightning is.'],
  };
  const FAIL = {
    loud: ['<b>太大聲了！</b>小熊摀住耳朵：「好痛！」振幅太大，小精靈推得太用力，耳朵受不了。', '<b>Too loud!</b> The bear covers its ears: “Ouch!” The amplitude was too big, the sprites pushed too hard and its ears could not take it.'],
    soft: ['<b>太小聲了，</b>小熊還在呼呼大睡。小精靈推得太輕，耳朵聽不清楚。', '<b>Too soft,</b> and the bear is still snoring. The sprites pushed too gently for its ears to hear clearly.'],
    vase: ['<b>匡啷！奶奶的花瓶破了！</b>你搖得太慢，是<b>低音</b>，剛好是大花瓶最喜歡的音高。', '<b>Crash! Grandma\'s vase broke!</b> You shook slowly, which makes a <b>low note</b>, exactly the big vase\'s favourite.'],
    slow: ['<b>時間到，冰杯沒破。</b>小冰杯要聽到<b>高音</b>才會一直抖、抖到碎掉。', '<b>Time\'s up and the cup is still whole.</b> The little cup has to hear a <b>high note</b> to shake and shake until it shatters.'],
    air: ['<b>空氣最慢！</b>空氣小精靈離得很遠，推到下一個要走好一段路。', '<b>Air came last!</b> Air sprites are far apart, so each one has a long way to go before it bumps the next.'],
    water: ['<b>水是第二名！</b>水的小精靈擠得比較近，比空氣快，可是還有更快的。', '<b>Water came second!</b> Water sprites are packed closer, so it beats air, but something is faster.'],
    vac: ['<b>真空裡沒有小精靈！</b>沒有東西可以推，聲音根本過不去。所以在太空裡聽不到爆炸聲。', '<b>Empty space has no sprites!</b> With nothing to push, the sound cannot cross at all. That is why you cannot hear explosions in space.'],
    early: ['<b>還沒打雷呢！</b>你看到閃電的時候，雷聲才剛出發，要慢慢走過來。', '<b>No thunder yet!</b> When you saw the flash, the thunder had only just set off and still had to walk here.'],
    late: ['<b>雷聲早就到了！</b>聽到「轟隆」就要馬上按。', '<b>The thunder already arrived!</b> Press as soon as you hear the rumble.'],
    math: ['<b>算錯了！</b>雷聲<b>每 3 秒</b>大約走 1 公里，所以要把秒數<b>除以 3</b>。', '<b>Not quite!</b> Thunder travels about 1 km <b>every 3 seconds</b>, so <b>divide</b> the seconds <b>by 3</b>.'],
    safe: ['<b>危險！</b>雷聲 3 秒就到，閃電只在 1 公里外。在外面（大樹下也一樣）都可能被打到，要<b>馬上進屋</b>！', '<b>Danger!</b> The thunder arrived in 3 seconds, so the lightning is only 1 km away. Outside, even under a tree, you could be struck. <b>Go indoors right now!</b>'],
  };
  const FIX = {
    loud: ['改進：手指<b>小幅度</b>地搖，讓上面的指針停在<b>綠色</b>。', 'Fix: shake with <b>smaller</b> movements and keep the pointer in the <b>green</b>.'],
    soft: ['改進：搖<b>大一點</b>，但不要大到紅色。', 'Fix: shake a <b>bit bigger</b>, but not into the red.'],
    vase: ['改進：手指<b>快快地</b>左右搖，讓音高指針跳到上面的🧊。', 'Fix: shake your finger <b>quickly</b> so the pitch pointer jumps up to 🧊.'],
    slow: ['改進：搖<b>快一點</b>，一秒搖三下以上。', 'Fix: shake <b>faster</b>, more than three times a second.'],
    air: ['再想想：小精靈<b>擠得越緊</b>，傳得越快。', 'Think again: the <b>tighter</b> the sprites are packed, the faster they pass it on.'],
    water: ['再想想：有沒有小精靈<b>手牽手、擠得更緊</b>的跑道？', 'Think again: is there a lane where the sprites <b>hold hands and pack even tighter</b>?'],
    vac: ['再想想：聲音要有東西可以<b>推</b>才走得動。', 'Think again: sound needs something to <b>push</b>.'],
    early: ['改進：<b>聽到轟隆聲</b>再按。', 'Fix: wait until you <b>hear the rumble</b>.'],
    late: ['改進：一聽到就按！', 'Fix: press as soon as you hear it!'],
    math: ['改進：秒數 ÷ 3 ＝ 公里。', 'Fix: seconds ÷ 3 = kilometres.'],
    safe: ['記住：<b>聽得到雷聲，就快進屋！</b>', 'Remember: <b>if you can hear thunder, go indoors!</b>'],
  };
  const WIN = {
    bear: ['<b>小熊醒了！</b>「早安！」不太小聲、也不太大聲。<b>搖得越大力，振幅越大，聲音越大。</b>', '<b>The bear is awake!</b> “Good morning!” Not too soft, not too loud. <b>The bigger you shake, the bigger the amplitude and the louder the sound.</b>'],
    glass: ['<b>冰杯碎了，冰淇淋救出來了！</b>搖得快，每秒振動的次數多，<b>頻率高＝音高</b>。', '<b>The cup shattered and the ice cream is free!</b> Shaking fast means more vibrations every second: <b>high frequency = high pitch</b>.'],
    race: ['<b>猜對了，木頭最快！</b>木頭的小精靈手牽手擠在一起，一推馬上傳下去。所以耳朵貼在桌上，聽得特別清楚！', '<b>Right, wood is fastest!</b> Wood sprites hold hands and pack tightly, so a push passes along at once. That is why a tap sounds so clear with your ear on the table!'],
    thunder: ['<b>你會算雷有多遠了！</b>光幾乎一下子就到，聲音每 3 秒才走 1 公里。<b>聽得到雷聲，就快進屋！</b>', '<b>You can work out how far away thunder is!</b> Light arrives almost instantly, but sound needs 3 seconds to travel 1 km. <b>If you can hear thunder, go indoors!</b>'],
  };
  const SCARD = {
    bear: { ico: '🐻', name: ['大小聲＝振幅', 'Loudness = amplitude'], text: ['小精靈推得越用力（振幅越大），聲音就越大聲。', 'The harder the sprites push (the bigger the amplitude), the louder the sound.'], how: ['過第 1 關', 'Clear level 1'] },
    glass: { ico: '🧊', name: ['高低音＝頻率', 'Pitch = frequency'], text: ['每秒振動越多次（頻率越高），音就越高。每個杯子都有自己最喜歡的音高。', 'The more vibrations each second (the higher the frequency), the higher the note. Every glass has its own favourite note.'], how: ['過第 2 關', 'Clear level 2'] },
    race: { ico: '🏁', name: ['木頭跑最快', 'Wood is fastest'], text: ['聲音在空氣裡每秒大約 343 公尺，在水裡快 4 倍多，在木頭和鋼裡更快；真空裡完全傳不過去。', 'Sound travels about 343 m a second in air, more than 4 times faster in water and faster still in wood and steel; it cannot cross empty space at all.'], how: ['過第 3 關', 'Clear level 3'] },
    thunder: { ico: '⚡', name: ['3 秒 1 公里', '3 seconds, 1 km'], text: ['美國氣象單位教大家：數閃電到雷聲的秒數，除以 3，就是大約幾公里。聽得到雷聲就要進屋。', 'US weather scientists teach: count the seconds from flash to thunder and divide by 3 to get roughly how many kilometres. If you hear thunder, go indoors.'], how: ['過第 4 關', 'Clear level 4'] },
    loud: { ico: '🙉', name: ['保護耳朵', 'Protect your ears'], text: ['很大的聲音聽太久，會傷到耳朵裡的小毛細胞，而且壞掉就長不回來。太吵就摀耳朵、走遠一點。', 'Very loud sounds for too long can damage the tiny hair cells in your ears, and they never grow back. Cover your ears or move away when it is too loud.'], how: ['失敗一次就拿到', 'Fail once'] },
  };
  const HCARD = {
    gallium: { ico: '🥄', name: ['手心融化的金屬', 'Metal that melts in your hand'], text: ['鎵在 29.76°C 就融化，比手心的 37°C 還低，放在手上就會變成銀色的水。', 'Gallium melts at 29.76°C, cooler than your 37°C palm, so it turns into a silvery liquid in your hand.'], how: ['完成任務 2', 'Finish mission 2'] },
    deathvalley: { ico: '🏜️', name: ['死亡谷 56.7°C', 'Death Valley 56.7°C'], text: ['1913 年 7 月 10 日，美國死亡谷量到 56.7°C，是世界氣象組織記錄的地球最高氣溫。', 'On 10 July 1913 Death Valley in the USA measured 56.7°C, the highest temperature on Earth in the World Meteorological Organization\'s records.'], how: ['把溫度升到 56.7°C', 'Heat up to 56.7°C'] },
    vostok: { ico: '🐧', name: ['南極 −89.2°C', 'Antarctica −89.2°C'], text: ['1983 年 7 月 21 日，南極的東方站量到 −89.2°C，是地球最低的氣溫紀錄。', 'On 21 July 1983 Vostok Station in Antarctica measured −89.2°C, the lowest temperature ever recorded on Earth.'], how: ['把溫度降到 −89.2°C', 'Cool down to −89.2°C'] },
    zero: { ico: '🥶', name: ['絕對零度', 'Absolute zero'], text: ['−273.15°C，小精靈幾乎凍僵。可是不管怎麼冷，永遠到不了，科學家只能非常接近。', '−273.15°C: the sprites are almost frozen still. However cold you go, you can never quite reach it; scientists can only get extremely close.'], how: ['往絕對零度前進', 'Head for absolute zero'] },
  };
  const MTEXT = {
    icecream: { ico: '🍦', name: ['融化冰淇淋', 'Melt the ice cream'], short: ['冰淇淋', 'Ice cream'] },
    gallium: { ico: '🥄', name: ['手心融化金屬', 'Melt metal in your hand'], short: ['鎵', 'Gallium'] },
    pump: { ico: '🚲', name: ['打氣筒變熱', 'Hot bike pump'], short: ['打氣筒', 'Pump'] },
    spray: { ico: '🧴', name: ['噴霧罐變冷', 'Cold spray can'], short: ['噴霧罐', 'Spray'] },
    extreme: { ico: '🌡️', name: ['極端溫度大冒險', 'Extreme temperature trip'], short: ['極端溫度', 'Extremes'] },
  };

  // ---------- 狀態 ----------
  let cards = load('kidsci-soundheat-cards', []).filter((k) => SCARD[k] || HCARD[k]);
  let best = load('kidsci-soundheat-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let mdone = load('kidsci-soundheat-heat', []).filter((k) => MTEXT[k]);
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const HN = 120 * 8, DT = 1 / 120;
  const sg = {
    lv: 0, stage: 'ready', d: 0, target: 0, touching: false, tr: M.tracker(), t: 0, acc: 0, src: { amp: 0, f: 0 }, recv: { amp: 0, f: 0 },
    hd: new Float32Array(HN), ha: new Float32Array(HN), hf: new Float32Array(HN), head: 0, filled: 0,
    st: null, result: null, tries: 1, fails: 0, demo: false, auto: false, endT: 0, idle: 0, keyAmp: 0.5, relax: 0,
    bet: null, pushT: null, arrived: [], scale: 1, th: null, fresh: null, showCard: null, stars: 0, playT: 0,
  };
  const hz = { mi: 0, T: M.MISSIONS[0].start, melt: 0, hold: false, dir: 0, holdT: 0, v: 1, down: false, strokes: 0, low: false, tire: 0, barrel: 25, gasT: 25, frost: 0, hits: {}, stage: 'play', showCard: null, fresh: null, steam: 0 };
  function unlock(id) {
    if (cards.includes(id)) return false;
    cards.push(id); save('kidsci-soundheat-cards', cards);
    if (SCARD[id]) sg.fresh = id; else hz.fresh = id;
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
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stopRoar(); setVoice(0); } });
  /** 耳朵「聽到」的聲音：一個會變音高、變大小聲的柔和音（音量有上限，不會刺耳）。 */
  let voice = null;
  function setVoice(gain, hz = 220) {
    const a = gain > 0 ? ac() : audio.ctx; if (!a) return;
    const t = a.currentTime;
    if (!voice) {
      if (gain <= 0) return;
      const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), g2 = a.createGain(), f = a.createBiquadFilter();
      o.type = 'triangle'; o2.type = 'sine'; f.type = 'lowpass'; f.frequency.value = 2400; g.gain.value = 0.0001; g2.gain.value = 0.35;
      o.connect(g); o2.connect(g2).connect(g); g.connect(f).connect(audio.out); o.start(); o2.start();
      voice = { o, o2, g };
    }
    voice.g.gain.cancelScheduledValues(t); voice.g.gain.setTargetAtTime(Math.max(0.0001, Math.min(0.17, gain)), t, 0.05);
    voice.o.frequency.setTargetAtTime(hz, t, 0.04); voice.o2.frequency.setTargetAtTime(hz * 2, t, 0.04);
  }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, flash = 0;
  const VIEW = { sound: { x0: -320, x1: 320, y0: -205, y1: 205 }, heat: { x0: -320, x1: 320, y0: -205, y1: 205 } };
  const view = { ...VIEW.sound };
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
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 70, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  function bg(top, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }

  // ---------- 粒子：碎片、彩帶、水滴、星星 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-8, 8) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'shard' || p.kind === 'drop') p.vy += 420 * dt;
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'mist') { p.vx *= 1 - dt * 1.2; p.vy *= 1 - dt * 1.2; p.r += dt * 18; }
      else if (p.kind === 'note') { p.vy -= 10 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'shard') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || `rgba(200,240,255,${Math.min(1, a * 2)})`; ctx.globalAlpha = Math.min(1, a * 2); ctx.beginPath(); ctx.moveTo(-p.r, -p.r * 0.5); ctx.lineTo(p.r, 0); ctx.lineTo(-p.r * 0.3, p.r * 0.7); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'drop') { ctx.fillStyle = p.col || `rgba(255,214,230,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'mist') { ctx.fillStyle = `rgba(230,244,255,${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,236,140,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'note') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3d6'; ctx.font = `700 ${p.r}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.txt || '♪', p.x, p.y); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 20; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7)); }
  }
  function shatter(x, y, col, n = 34) {
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0.3), v = rnd(60, 260); puff(x + rnd(-14, 14), y + rnd(-20, 10), Math.cos(a) * v, Math.sin(a) * v, 'shard', rnd(3, 8), rnd(0.9, 1.6), col); }
    burst('highpass', 5200, 2200, 0.35, 0.28, 0, 0.6); tone('sine', 2600, 1800, 0.35, 0.06); tone('sine', 3400, 2900, 0.5, 0.04, 0.05);
    burst('bandpass', 3000, 900, 0.5, 0.18, 0.06, 1.4);
    if (!reduce) shake = 0.25;
  }

  // ---------- 小精靈 ----------
  /** 一個圓圓的小精靈：mood ok／squish（被擠扁）／sleep／hot／cold／wow */
  function sprite(x, y, r, body, mood = 'ok', sq = 0) {
    const rx = r * (1 - sq * 0.28), ry = r * (1 + sq * 0.12);
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(x - rx * 0.35, y - ry * 0.4, r * 0.28, 0, 7); ctx.fill();
    if (r < 3.2) return;
    const e = rx * 0.38, ey = y - r * 0.05;
    ctx.strokeStyle = '#1d2433'; ctx.fillStyle = '#1d2433'; ctx.lineWidth = Math.max(0.8, r * 0.17); ctx.lineCap = 'round';
    if (mood === 'squish') {
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * e - d * r * 0.16, ey - r * 0.16); ctx.lineTo(x + d * e + d * r * 0.06, ey); ctx.lineTo(x + d * e - d * r * 0.16, ey + r * 0.16); ctx.stroke(); }
    } else if (mood === 'sleep' || mood === 'cold') {
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * e - r * 0.14, ey); ctx.lineTo(x + d * e + r * 0.14, ey); ctx.stroke(); }
    } else {
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(x + d * e, ey, r * (mood === 'wow' ? 0.17 : 0.13), 0, 7); ctx.fill(); }
    }
    ctx.beginPath();
    if (mood === 'wow' || mood === 'hot') ctx.arc(x, y + r * 0.38, r * 0.15, 0, 7);
    else if (mood === 'cold') { ctx.moveTo(x - r * 0.25, y + r * 0.4); ctx.lineTo(x - r * 0.08, y + r * 0.32); ctx.lineTo(x + r * 0.08, y + r * 0.42); ctx.lineTo(x + r * 0.25, y + r * 0.34); }
    else ctx.arc(x, y + r * 0.22, r * 0.2, 0.2, Math.PI - 0.2);
    if (mood === 'wow' || mood === 'hot') ctx.fill(); else ctx.stroke();
    if (mood === 'hot') { ctx.fillStyle = '#9fdcff'; ctx.beginPath(); ctx.moveTo(x + rx * 0.9, y - r * 0.7); ctx.quadraticCurveTo(x + rx * 1.25, y - r * 0.2, x + rx * 0.9, y - r * 0.1); ctx.quadraticCurveTo(x + rx * 0.6, y - r * 0.2, x + rx * 0.9, y - r * 0.7); ctx.fill(); }
  }

  // ---------- 玩法一：聲音小精靈接力賽 ----------
  const SPK_X = -262, EAR_X = SPK_X + M.LANE;   // 喇叭的振動膜和耳朵（遊戲格）
  const lvNow = () => M.level(sg.lv);
  const hints = {};
  /** 往回看 back 秒的喇叭位移、振幅、頻率（還沒錄到就是 0）。 */
  function hist(back, arr) {
    const k = Math.round(back / DT);
    if (k < 0 || k >= sg.filled) return 0;
    return arr[(sg.head - 1 - k + HN * 2) % HN];
  }
  function record(d, amp, f) { sg.hd[sg.head] = d; sg.ha[sg.head] = amp; sg.hf[sg.head] = f; sg.head = (sg.head + 1) % HN; sg.filled = Math.min(HN, sg.filled + 1); }
  function clearHist() { sg.hd.fill(0); sg.ha.fill(0); sg.hf.fill(0); sg.head = 0; sg.filled = 0; }
  function resetRun() {
    const lv = lvNow();
    Object.assign(sg, { stage: 'ready', d: 0, target: 0, touching: false, tr: M.tracker(), t: 0, acc: 0, src: { amp: 0, f: 0 }, recv: { amp: 0, f: 0 }, result: null, endT: 0, idle: 0, relax: 0, bet: null, pushT: null, arrived: [], scale: 1, demo: false, auto: false, playT: 0 });
    sg.st = lv.kind === 'loud' ? { t: 0, prog: 0, loudT: 0 } : lv.kind === 'pitch' ? { t: 0, cup: 0, vase: 0 } : null;
    sg.moveT = null; sg._shake = null;
    clearHist(); parts.length = 0; setVoice(0); stopRoar(); flash = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || isLive() || !M.LEVELS[i]) return;
    ac(); sg.lv = i; sg.tries = 1; sg.fails = 0; sg.showCard = null; sg.th = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  const isLive = () => sg.stage === 'play' || sg.stage === 'bet' || sg.stage === 'race' || (sg.stage === 'storm');
  function start(demo = false) {
    if (isLive()) return;
    ac(); const keepStorm = lvNow().kind === 'thunder' && sg.th && sg.stage === 'fail';
    const th = sg.th; resetRun(); if (keepStorm) sg.th = th;
    sg.demo = !!demo; sg.auto = !!demo; sg.showCard = null; sg.fresh = null;
    const k = lvNow().kind;
    if (k === 'race') { sg.stage = 'bet'; if (demo) bet('wood'); }
    else if (k === 'thunder') startStorm(sg.th ? sg.th.i : 0);
    else sg.stage = 'play';
    tone('sine', 300, 700, 0.3, 0.08); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (isLive()) return; sg.tries++; start(); }
  function demo() { if (isLive()) return; if (lvNow().kind === 'thunder') sg.th = null; start(true); }
  function finish(r) {
    const lv = lvNow(); sg.result = r; sg.endT = 0; setVoice(0); stopRoar(); sg.touching = false; drag.id = null;
    sg.fresh = null;
    if (r === 'ok') {
      sg.stage = 'win';
      sg.stars = M.stars(lv, { time: sg.st ? sg.st.t : 0, tries: sg.tries });
      ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.08), 480);
      const at = lv.kind === 'race' ? [EAR_X, -60] : lv.kind === 'thunder' ? [200, 40] : [EAR_X + 40, 0];
      if (lv.kind === 'pitch') shatter(EAR_X + 92, 70, 'rgba(200,240,255,.95)');
      if (lv.kind === 'loud') { tone('sine', 300, 520, 0.4, 0.08); }
      confetti(at[0], at[1]);
      floatText(lv.kind === 'thunder' ? T('安全了！', 'Safe!') : T('過關！', 'Cleared!'), 0, -100);
      if (!sg.demo) {
        if (!(best[sg.lv] >= sg.stars)) { best[sg.lv] = sg.stars; save('kidsci-soundheat-stars', best); }
        unlock(lv.id);
      }
    } else {
      sg.stage = 'fail'; sg.fails++;
      if (!sg.demo) { hints[sg.lv] = true; unlock('loud'); }
      tone('sawtooth', 220, 110, 0.45, 0.05); tone('sine', 300, 150, 0.5, 0.08, 0.05);
      if (r === 'vase') shatter(EAR_X + 44, 50, '#5b7fc4', 40);
      if (r === 'loud' && !reduce) shake = 0.4;
    }
    renderPanel();
  }
  /** 手指、按鈕或鍵盤推動喇叭：target 是想要的位置，d 會很快跟上（真的振動膜也有一點點慢）。 */
  function stepSource(dt) {
    const lv = lvNow();
    if (sg.auto && sg.stage === 'play') {
      const t = sg.t;
      sg.target = lv.kind === 'loud' ? 0.48 * Math.sin(2 * Math.PI * 1.7 * t) : 0.5 * Math.sin(2 * Math.PI * 4 * t);
    } else if (sg._shake && sg.stage === 'play') sg.target = sg._shake.amp * Math.sin(2 * Math.PI * sg._shake.f * (sg.t - sg._shake.t0));   // 測試介面用的固定節奏
    if (sg.relax > 0) { sg.relax -= dt; if (sg.relax <= 0 && !sg.touching) sg.target = 0; }
    if (sg.pushT !== null && lv.kind === 'race') {
      const u = (sg.t - sg.pushT) / 0.32;
      sg.target = u < 1 ? Math.sin(Math.PI * u) * 0.8 : 0;
    }
    sg.d += (sg.target - sg.d) * Math.min(1, dt * 32);
  }
  function stepSound(dt) {
    stepParts(dt);
    const lv = lvNow();
    flash = Math.max(0, flash - dt * 2.5);
    if (lv.kind === 'thunder') { stepStorm(dt); updateSound(); return; }
    const live = sg.stage === 'play' || sg.stage === 'race' || sg.stage === 'bet';
    if (!live) {
      // 結束以後讓波慢慢散掉
      sg.endT += dt; sg.target = 0;
      const k = Math.min(1, dt * 8); sg.d += (0 - sg.d) * k;
      if (sg.stage !== 'ready') { sg.acc += dt; while (sg.acc >= DT) { sg.acc -= DT; sg.t += DT; record(sg.d, 0, 0); } }
      updateSound(); return;
    }
    const scale = lv.kind === 'race' ? sg.scale : 1;
    sg.acc += dt * scale;
    while (sg.acc >= DT && (sg.stage === 'play' || sg.stage === 'race' || sg.stage === 'bet')) {
      sg.acc -= DT; sg.t += DT;
      stepSource(DT);
      sg.tr = M.track(sg.tr, sg.t, sg.d);
      sg.src = M.measure(sg.tr, sg.t);
      record(sg.d, sg.src.amp, sg.src.f);
      if (lv.kind === 'race') { stepRace(); continue; }
      const delay = M.travelTime(lv.medium);
      sg.recv = { amp: hist(delay, sg.ha), f: hist(delay, sg.hf) };
      const r = lv.kind === 'loud' ? M.bearStep(sg.st, sg.recv, DT, lv) : M.glassStep(sg.st, sg.recv, DT, lv);
      sg.st = r.st;
      if (r.end) { finish(r.end); break; }
    }
    if (sg.stage === 'play') {
      sg.idle = Math.abs(sg.src.amp) > 0.05 ? 0 : sg.idle + dt;
      if (sg.moveT === null && sg.src.amp > 0.05) sg.moveT = sg.t;
      // 耳朵聽到的音：振幅越大越大聲，頻率越高音越高
      const a = sg.recv.amp, f = sg.recv.f;
      setVoice(a > 0.04 && f > 0 ? 0.03 + a * 0.13 : 0, M.toneHz(f || 1));
      if (lv.kind === 'loud' && a > M.LOUD.loud) setRoar(0.12, 900, 0.2); else setRoar(0, 400, 0.2);
      if (a > 0.1 && f > 0 && Math.random() < dt * (2 + f)) puff(EAR_X - 30 + rnd(-6, 6), rnd(-60, 40), rnd(-10, 10), rnd(-40, -20), 'note', rnd(13, 19), 1.2, M.pitchBand(f) === 'high' ? '#9fe7ff' : M.pitchBand(f) === 'low' ? '#ffcf8a' : '#fff3d6');
    }
    updateSound();
  }

  // ---------- 第 3 關：四條跑道 ----------
  const LANES = M.LEVELS[2].lanes, LANE_Y = (i) => -120 + i * 84;
  function bet(m) {
    if (sg.stage !== 'bet' || sg.bet || !M.MEDIA[m]) return;
    ac(); sg.bet = m; pop(640, 0.1); renderPanel();
    if (sg.auto) setTimeout(() => push(), 700);
  }
  function push() {
    if (sg.stage !== 'bet' || !sg.bet || sg.pushT !== null) return;
    ac(); sg.pushT = sg.t; sg.stage = 'race'; sg.scale = 0.3; sg.arrived = [];
    tone('sine', 160, 80, 0.25, 0.18); renderPanel();
  }
  function stepRace() {
    if (sg.pushT === null) return;
    const el = sg.t - sg.pushT;
    for (const m of LANES) {
      if (sg.arrived.includes(m) || M.MEDIA[m].v <= 0) continue;
      if (el >= M.travelTime(m) + 0.16) {
        sg.arrived.push(m); const place = sg.arrived.length;
        pop([1320, 990, 740][place - 1], 0.12); tone('triangle', M.toneHz(3 - place), M.toneHz(3 - place) * 0.98, 0.35, 0.06);
        floatText(['🥇', '🥈', '🥉'][place - 1], EAR_X - 10, LANE_Y(LANES.indexOf(m)));
      }
    }
    if (sg.arrived.length >= 2) sg.scale = Math.min(1.6, sg.scale + DT * 3);
    if (sg.arrived.length === 3 && el > M.travelTime('air') + 0.9) finish(M.raceResult(sg.bet));
  }

  // ---------- 第 4 關：數秒算打雷 ----------
  const HOUSE_X = 236, KM = 150;   // 1 公里畫成 150 格
  function startStorm(i) {
    const km = M.LEVELS[3].storms[i];
    sg.th = { i, km, phase: 'wait', t: 0, wait: rnd(1.4, 2.4), flashAt: null, arrive: null, press: null, pick: null, safe: null, wrong: null, x: HOUSE_X - km * KM, ring: -1 };
    sg.stage = 'storm';
  }
  function stepStorm(dt) {
    const th = sg.th; if (!th) return;
    if (sg.stage !== 'storm') { if (th.flashAt !== null) th.t += dt; return; }
    th.t += dt;
    if (th.phase === 'wait' && th.t >= th.wait) {
      th.phase = 'count'; th.flashAt = th.t; th.arrive = th.t + M.thunderDelay(th.km); flash = 1; th.boltT = 0.5;
      burst('highpass', 6000, 3000, 0.12, 0.08); renderPanel();
    }
    if (th.phase === 'count') {
      const el = th.t - th.flashAt;
      th.ring = el * KM / M.SEC_PER_KM;
      if (!th.heard && th.t >= th.arrive) { th.heard = true; boom(0.28 + 0.22 / th.km); if (!reduce) shake = 0.5; }
      if (sg.auto && th.t >= th.arrive + 0.35) hear();
      if (th.t > th.arrive + 3) { th.phase = 'done'; finish('late'); }
    }
    if (th.boltT > 0) th.boltT -= dt;
  }
  function hear() {
    const th = sg.th; if (sg.stage !== 'storm' || !th) return;
    ac();
    if (th.phase === 'wait') { pop(300, 0.06); sg.note = 'wait'; sg.noteT = 1.8; updateSound(); return; }
    if (th.phase !== 'count') return;
    const r = M.judgeHear(th.t, th.arrive);
    if (r !== 'ok') { th.phase = 'done'; finish(r); return; }
    th.press = th.t - th.flashAt; th.phase = 'ask'; ding(); renderPanel();
    if (sg.auto) setTimeout(() => pickKm(th.km), 800);
  }
  function pickKm(k) {
    const th = sg.th; if (sg.stage !== 'storm' || !th || th.phase !== 'ask') return;
    ac(); th.pick = k;
    if (k !== th.km) { th.phase = 'done'; finish('math'); return; }
    ding(); floatText(T(`${th.km} 公里！`, `${th.km} km!`), HOUSE_X - 60, -10);
    if (th.i < M.LEVELS[3].storms.length - 1) { th.phase = 'next'; renderPanel(); setTimeout(() => { if (sg.th === th && sg.stage === 'storm') { startStorm(th.i + 1); renderPanel(); } }, sg.auto ? 900 : 1600); }
    else { th.phase = 'safe'; renderPanel(); if (sg.auto) setTimeout(() => pickSafe('house'), 900); }
  }
  function pickSafe(c) {
    const th = sg.th; if (sg.stage !== 'storm' || !th || th.phase !== 'safe') return;
    ac(); th.safe = c;
    if (c !== 'house') { finish('safe'); return; }
    th.phase = 'done'; finish('ok');
  }

  // ---------- 畫：喇叭、跑道、小熊、杯子 ----------
  function speaker(x, top, bottom, d) {
    const h = bottom - top, cx = x - 34;
    ctx.fillStyle = '#3a2f4f'; ctx.beginPath(); ctx.roundRect(cx - 24, top - 8, 46, h + 16, 12); ctx.fill();
    ctx.fillStyle = '#4c3f66'; ctx.beginPath(); ctx.roundRect(cx - 18, top - 2, 34, h + 4, 9); ctx.fill();
    // 振動膜：會跟著手指前後動
    const off = d * 16;
    ctx.fillStyle = '#1e1830'; ctx.beginPath(); ctx.moveTo(cx + 14, top + h * 0.18); ctx.lineTo(x + off, top + 4); ctx.lineTo(x + off, bottom - 4); ctx.lineTo(cx + 14, bottom - h * 0.18); ctx.fill();
    const g = ctx.createLinearGradient(x + off - 10, 0, x + off + 10, 0); g.addColorStop(0, '#ff9e5c'); g.addColorStop(1, '#ffd38a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x + off, (top + bottom) / 2, 9, h / 2 - 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a3c1a'; ctx.beginPath(); ctx.ellipse(x + off + 2, (top + bottom) / 2, 4, Math.min(16, h * 0.12), 0, 0, 7); ctx.fill();
  }
  function hand(x, y, k) {
    // 畫在畫面上的操作提示：一隻手指左右搖
    const dx = Math.sin(time * 5) * 18;
    ctx.globalAlpha = k;
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(x - 34, y + 24); ctx.lineTo(x + 34, y + 24); ctx.stroke(); ctx.setLineDash([]);
    for (const s of [-1, 1]) { ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(x + s * 42, y + 24); ctx.lineTo(x + s * 32, y + 18); ctx.lineTo(x + s * 32, y + 30); ctx.fill(); }
    ctx.font = '30px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', x + dx, y);
    ctx.globalAlpha = 1;
  }
  /** 一條跑道的小精靈：每個小精靈在 delay 秒前收到喇叭的推動 */
  function laneSprites(m, y0, h, alive = true) {
    const med = M.MEDIA[m];
    if (med.v <= 0) return;
    const cols = Math.floor((EAR_X - SPK_X - 26) / med.spacing), rows = med.rows, rr = Math.min(med.spacing * 0.42, 7.5);
    const body = m === 'air' ? '#bfe9ff' : m === 'water' ? '#5cb8ff' : '#e0a768';
    const us = new Float32Array(cols + 2);
    for (let i = 0; i < cols + 2; i++) { const x = SPK_X + 14 + i * med.spacing; us[i] = hist((x - SPK_X) / med.v, sg.hd) * 16; }
    if (m === 'wood') { ctx.strokeStyle = 'rgba(120,70,30,.55)'; ctx.lineWidth = 1.4; }
    for (let i = 1; i <= cols; i++) {
      const x = SPK_X + 14 + i * med.spacing, u = us[i], c = -(us[i + 1] - us[i - 1]) / (2 * med.spacing);
      if (c > 0.04) { ctx.fillStyle = `rgba(255,190,100,${Math.min(0.45, c * 0.9)})`; ctx.fillRect(x + u - med.spacing / 2, y0 - h / 2, med.spacing + 1, h); }
      else if (c < -0.04) { ctx.fillStyle = `rgba(20,40,80,${Math.min(0.35, -c * 0.6)})`; ctx.fillRect(x + u - med.spacing / 2, y0 - h / 2, med.spacing + 1, h); }
      for (let j = 0; j < rows; j++) {
        const y = y0 + (j - (rows - 1) / 2) * (h / rows) + (m === 'air' ? Math.sin(time * 1.7 + i * 1.3 + j * 2.1) * 2.2 : m === 'water' ? Math.sin(time * 1.2 + i * 0.7 + j) * 1.2 : 0);
        const xx = x + u + (m === 'air' ? Math.cos(time * 1.3 + i * 2.1 + j) * 2 : 0);
        if (m === 'wood' && i < cols) { ctx.beginPath(); ctx.moveTo(xx + rr, y); ctx.lineTo(x + med.spacing + us[i + 1] - rr, y); ctx.stroke(); }
        sprite(xx, y, rr, body, !alive ? 'sleep' : c > 0.22 ? 'squish' : c < -0.22 ? 'wow' : 'ok', clamp(c * 1.6, -1, 1));
      }
    }
  }
  function bear(x, y, mood) {
    // mood: sleep / awake / ouch
    const up = mood === 'awake' ? Math.sin(time * 3) * 3 - 8 : mood === 'ouch' ? -14 + Math.sin(time * 30) * 2 : Math.sin(time * 1.5) * 2;
    ctx.fillStyle = '#8a5a3b'; ctx.beginPath(); ctx.ellipse(x, y + 24, 38, 30, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9b08c'; ctx.beginPath(); ctx.ellipse(x, y + 30, 22, 18, 0, 0, 7); ctx.fill();
    const hy = y - 18 + up;
    for (const d of [-1, 1]) { ctx.fillStyle = '#8a5a3b'; ctx.beginPath(); ctx.arc(x + d * 20, hy - 22, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#d9b08c'; ctx.beginPath(); ctx.arc(x + d * 20, hy - 22, 5, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#9b6a48'; ctx.beginPath(); ctx.arc(x, hy, 27, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8c39e'; ctx.beginPath(); ctx.ellipse(x - 2, hy + 9, 12, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.ellipse(x - 2, hy + 5, 5, 3.5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    if (mood === 'sleep') { for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(x + d * 10 - 2, hy - 4, 4, 0.2, Math.PI - 0.2); ctx.stroke(); } }
    else if (mood === 'ouch') { for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 10 - 6, hy - 8); ctx.lineTo(x + d * 10 + 2, hy - 4); ctx.lineTo(x + d * 10 - 6, hy); ctx.stroke(); } ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.ellipse(x - 2, hy + 15, 5, 6, 0, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#2a1a10'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(x + d * 10 - 2, hy - 5, 3.4, 0, 7); ctx.fill(); } ctx.beginPath(); ctx.arc(x - 2, hy + 12, 5, 0.1, Math.PI - 0.1); ctx.stroke(); }
    if (mood === 'ouch') { ctx.fillStyle = '#8a5a3b'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + d * 26, hy - 8, 9, 14, d * 0.4, 0, 7); ctx.fill(); } }
    if (mood === 'awake') { ctx.fillStyle = '#8a5a3b'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + d * 40, hy - 26 + Math.sin(time * 6) * 4, 8, 16, d * -0.5, 0, 7); ctx.fill(); } }
  }
  function cup(x, y, crack, wob, broken) {
    if (broken) return;
    const w = Math.sin(time * 40) * wob * 4;
    ctx.save(); ctx.translate(x, y); ctx.scale(1.35, 1.35); ctx.rotate(w * 0.03);
    ctx.fillStyle = 'rgba(190,235,255,.55)'; ctx.strokeStyle = '#e9fbff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-17, -40); ctx.lineTo(17, -40); ctx.lineTo(12, 0); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd1e6'; ctx.beginPath(); ctx.arc(0, -22, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#fff6d6'; ctx.beginPath(); ctx.arc(-4, -26, 4, 0, 7); ctx.fill();
    if (crack > 0.15) { ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-8, -38); ctx.lineTo(-2, -28); ctx.lineTo(-7, -18); if (crack > 0.5) { ctx.moveTo(6, -40); ctx.lineTo(2, -30); ctx.lineTo(9, -20); ctx.lineTo(4, -8); } ctx.stroke(); }
    ctx.restore();
  }
  function vase(x, y, crack, wob, broken) {
    if (broken) { ctx.fillStyle = '#5470a8'; ctx.beginPath(); ctx.ellipse(x, y - 3, 30, 6, 0, 0, 7); ctx.fill(); return; }
    const w = Math.sin(time * 18) * wob * 4;
    ctx.save(); ctx.translate(x, y); ctx.rotate(w * 0.03);
    ctx.fillStyle = '#5b7fc4'; ctx.beginPath(); ctx.moveTo(-12, -78); ctx.quadraticCurveTo(-34, -46, -24, -14); ctx.quadraticCurveTo(-18, 0, 0, 0); ctx.quadraticCurveTo(18, 0, 24, -14); ctx.quadraticCurveTo(34, -46, 12, -78); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f6efe2'; ctx.fillRect(-14, -84, 28, 7);
    ctx.fillStyle = '#ffd34d'; for (const [px, py] of [[-10, -46], [8, -34], [-4, -22]]) { for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(px + Math.cos(k * 1.26) * 4, py + Math.sin(k * 1.26) * 4, 2.6, 0, 7); ctx.fill(); } }
    if (crack > 0.15) { ctx.strokeStyle = '#1b2440'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(4, -76); ctx.lineTo(-2, -60); ctx.lineTo(6, -48); if (crack > 0.5) { ctx.lineTo(-4, -30); ctx.lineTo(2, -14); } ctx.stroke(); }
    ctx.restore();
  }
  function meterBar(x, y, w, val, zones, title) {
    // 橫的指示條：zones = [[到哪裡, 顏色, 字]…]，val 0–1
    ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(x - 8, y - 26, w + 16, 46, 10); ctx.fill();
    let a = 0;
    for (const [b, col] of zones) { ctx.fillStyle = col; ctx.fillRect(x + a * w, y - 6, (b - a) * w, 14); a = b; }
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; ctx.strokeRect(x, y - 6, w, 14);
    const px = x + clamp(val, 0, 1) * w;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px, y - 8); ctx.lineTo(px - 7, y - 18); ctx.lineTo(px + 7, y - 18); ctx.fill();
    ctx.fillRect(px - 1.5, y - 8, 3, 18);
    label(title, x + w / 2, y - 34, { size: 12, color: '#dbe8f5' });
  }
  function ring(x, y, r, p, col) {
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(p, 0, 1)); ctx.stroke();
  }
  /** 左上角的關卡名稱（窄螢幕用短一點的字，才不會壓到聲音按鈕） */
  function title(ico, n, name, zhWord, enWord) {
    const narrow = cw < 460;
    label(narrow ? `${ico} ${n}. ${name}` : `${ico} ${T(zhWord ? `第 ${n} ${zhWord}：` : `任務 ${n}：`, `${enWord} ${n}: `)}${name}`, view.x0, wy(18), { size: narrow ? 13.5 : 15, align: 'left' });
  }
  function hud() {
    const lv = lvNow();
    title(LEVEL_TEXT[lv.id].ico, sg.lv + 1, L(LEVEL_TEXT[lv.id].name), '關', 'Level');
    if (sg.st && (sg.stage === 'play' || sg.stage === 'fail' || sg.stage === 'win')) {
      const left = Math.max(0, lv.time - sg.st.t);
      label(T(`⏱ 還有 ${Math.ceil(left)} 秒`, `⏱ ${Math.ceil(left)} s left`), view.x0, wy(39), { size: 13, color: left < 5 && sg.stage === 'play' ? '#ff9d8a' : '#ffd9a8', align: 'left' });
    } else if (sg.tries > 1) label(T(`第 ${sg.tries} 次挑戰`, `Try ${sg.tries}`), view.x0, wy(39), { size: 12.5, color: '#ffd9a8', align: 'left' });
  }
  function drawWaveLevel() {
    const lv = lvNow(), st = sg.st || {};
    bg(lv.id === 'bear' ? '#16264a' : '#1c2a44', lv.id === 'bear' ? '#2f4f3a' : '#3b2f4a');
    // 地面／桌子
    if (lv.id === 'bear') {
      ctx.fillStyle = '#25402f'; ctx.fillRect(-400, 110, 800, 200);
      ctx.fillStyle = '#4a3b33'; ctx.beginPath(); ctx.moveTo(EAR_X - 60, 110); ctx.quadraticCurveTo(EAR_X - 50, -40, EAR_X + 40, -60); ctx.lineTo(400, -60); ctx.lineTo(400, 110); ctx.fill();
      ctx.fillStyle = '#1b1512'; ctx.beginPath(); ctx.ellipse(EAR_X + 26, 70, 62, 70, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(EAR_X - 36, 70, 124, 40);
      ctx.fillStyle = 'rgba(255,255,255,.7)'; for (const [x, y] of [[-200, -170], [-60, -185], [90, -165], [200, -188]]) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
    } else {
      ctx.fillStyle = '#6b4a35'; ctx.fillRect(-400, 104, 800, 26); ctx.fillStyle = '#4f3627'; ctx.fillRect(-400, 130, 800, 120);
    }
    // 空氣的「管子」：小精靈排成一排
    ctx.fillStyle = 'rgba(160,215,255,.07)'; ctx.beginPath(); ctx.roundRect(SPK_X, -82, M.LANE, 164, 30); ctx.fill();
    laneSprites('air', 0, 150, true);
    speaker(SPK_X, -72, 72, sg.d);
    drawParts();
    const a = sg.recv.amp, f = sg.recv.f;
    if (lv.id === 'bear') {
      const mood = sg.stage === 'win' ? 'awake' : sg.stage === 'fail' && sg.result === 'loud' ? 'ouch' : 'sleep';
      bear(EAR_X + 24, 30, mood);
      if (mood === 'sleep') { for (let k = 0; k < 3; k++) { const u = (time * 0.6 + k / 3) % 1; label('Z', EAR_X + 44 + u * 30, -30 - u * 50, { size: 12 + u * 10, color: `rgba(220,235,255,${1 - u})` }); } }
      ring(EAR_X + 22, -70, 18, (st.prog || 0) / lv.need, '#6dff9c');
      label('☀️', EAR_X + 22, -70, { size: 15 });
      meterBar(-60, -150, 260, a, [[M.LOUD.soft, 'rgba(140,150,170,.7)'], [M.LOUD.loud, 'rgba(90,226,140,.85)'], [1, 'rgba(255,100,80,.9)']], T('🐻 耳朵聽到的大小聲', '🐻 Loudness at the ear'));
      label(T('🔈小聲', '🔈soft'), -60 + 0.11 * 260, -122, { size: 11, color: '#c6d3e0' });
      label(T('😊剛好', '😊just right'), -60 + 0.51 * 260, -122, { size: 11, color: '#b9ffd0' });
      label(T('🙉太大', '🙉too loud'), -60 + 0.9 * 260, -122, { size: 11, color: '#ffb2a6' });
    } else {
      const lvc = lvNow();
      const cupBroken = sg.stage === 'win', vaseBroken = sg.stage === 'fail' && sg.result === 'vase';
      vase(EAR_X + 44, 104, (st.vase || 0) / lvc.vase, (st.vase || 0) / lvc.vase, vaseBroken);
      cup(EAR_X + 92, 104, (st.cup || 0) / lvc.need, (st.cup || 0) / lvc.need, cupBroken);
      if (cupBroken) label('🍨', EAR_X + 92, 70 - Math.min(50, sg.endT * 70), { size: 26 });
      label(T('奶奶的花瓶', "Grandma's vase"), EAR_X + 40, 124, { size: 11, color: '#cfe0ff' });
      if (!cupBroken) label(T('冰杯', 'Ice cup'), EAR_X + 94, 36, { size: 11, color: '#cfe9ff' });
      // 音高計：左邊低音（大花瓶喜歡）、右邊高音（小冰杯喜歡）
      const F = 5.5, pf = a >= M.LOUD.soft ? f / F : a > 0.05 ? f / F : 0;
      meterBar(-60, -150, 260, pf, [[M.PITCH.low[0] / F, 'rgba(140,150,170,.6)'], [M.PITCH.low[1] / F, 'rgba(255,180,100,.85)'], [M.PITCH.high[0] / F, 'rgba(140,150,170,.6)'], [1, 'rgba(120,215,255,.9)']], T('🎵 耳朵聽到的音高', '🎵 Pitch at the ear'));
      label(T('🏺低音', '🏺low'), -60 + (M.PITCH.low[0] + M.PITCH.low[1]) / 2 / F * 260, -122, { size: 11, color: '#ffd9a8' });
      label(T('🧊高音', '🧊high'), -60 + (M.PITCH.high[0] / F + 1) / 2 * 260, -122, { size: 11, color: '#bfeaff' });
      if (a > 0.05 && a < M.LOUD.soft) label(T('太小聲', 'too soft'), -60 + 130, -100, { size: 11, color: '#c6d3e0' });
    }
    // 耳朵到了的提示
    if (sg.stage === 'play') {
      const delay = M.travelTime(lv.medium);
      if (sg.moveT !== null && sg.t - sg.moveT < delay + 0.2) label(T('小精靈接力中……', 'Sprites relaying…'), 0, 100, { size: 13, color: '#fff3d6' });
      if (sg.idle > 0.9 && !sg.auto) hand(SPK_X + 70, 140, 0.55 + 0.45 * Math.sin(time * 4));
    }
    if (sg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); hand(SPK_X + 70, 140, 0.8); label(T('按「開始」，再左右拖動喇叭', 'Press Start, then drag the speaker'), cw < 360 ? (96 - cam.ox) / cam.s : 0, cw < 360 ? 164 : 168, { size: cw < 360 ? 13 : 15, align: cw < 360 ? 'left' : 'center', // 很窄（iPhone SE）：寫在箭頭右邊，不要疊在箭頭和下面的說明字上
       color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    label(T('喇叭', 'Speaker'), SPK_X - 34, 92, { size: 12, color: '#fff3d6' });
    label(T('空氣小精靈', 'Air sprites'), -20, 92, { size: 12, color: '#cfeaff' });
    hud();
  }
  function drawRace() {
    bg('#121a33', '#23203d');
    const lanesH = 74;
    LANES.forEach((m, i) => {
      const y = LANE_Y(i), picked = sg.bet === m;
      ctx.fillStyle = m === 'vac' ? 'rgba(10,10,25,.9)' : m === 'water' ? 'rgba(30,90,160,.35)' : m === 'wood' ? 'rgba(120,80,40,.35)' : 'rgba(160,215,255,.1)';
      ctx.beginPath(); ctx.roundRect(SPK_X, y - lanesH / 2, M.LANE, lanesH, 14); ctx.fill();
      if (picked) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]); }
      if (m === 'vac') { ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.arc(SPK_X + 30 + ((k * 97) % 430), y - 30 + ((k * 53) % 60), 1.3, 0, 7); ctx.fill(); } }
      laneSprites(m, y, lanesH - 12, true);
      // 接力棒：推擠波的最前面
      if (sg.pushT !== null && M.MEDIA[m].v > 0 && !sg.arrived.includes(m)) {
        const fx = SPK_X + 14 + M.MEDIA[m].v * Math.max(0, sg.t - sg.pushT - 0.16);
        if (fx < EAR_X + 10) { const g = ctx.createRadialGradient(fx, y, 2, fx, y, 46); g.addColorStop(0, 'rgba(255,225,120,.75)'); g.addColorStop(1, 'rgba(255,180,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, y, 46, 0, 7); ctx.fill(); }
      }
      // 終點：耳朵
      label('👂', EAR_X + 18, y, { size: 22 });
      const place = sg.arrived.indexOf(m);
      if (place >= 0) label(['🥇', '🥈', '🥉'][place], EAR_X + 44, y, { size: 22 });
      if (m === 'vac' && sg.stage !== 'bet' && sg.pushT !== null && sg.t - sg.pushT > 0.4) label(T('……沒有聲音', '…silence'), 120, y, { size: 13, color: '#b9c3d6' });
      label(`${MEDIA_TEXT[m].ico} ${L(MEDIA_TEXT[m].name)}`, SPK_X + 8, y - lanesH / 2 + 11, { size: 12, color: '#fff', align: 'left' });
    });
    speaker(SPK_X, LANE_Y(0) - 28, LANE_Y(3) + 28, sg.d);
    drawParts();
    if (sg.stage === 'race' && sg.scale < 1) label(T('🐢 慢動作', '🐢 Slow motion'), 120, wy(ch - 16), { size: 13, color: '#ffd9a8' });
    if (sg.stage === 'bet' && !sg.bet) { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('👆 點一條跑道來猜', '👆 Tap a lane to guess'), 60, wy(44), { size: 15, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    if (sg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「開始」', 'Press Start'), 60, wy(44), { size: 15, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    title(LEVEL_TEXT.race.ico, 3, L(LEVEL_TEXT.race.name), '關', 'Level');
  }
  function drawThunder() {
    const th = sg.th, km = th ? th.km : 3, cx = th ? th.x : HOUSE_X - 3 * KM;
    bg('#0b1027', '#2a2b4a');
    // 地面
    ctx.fillStyle = '#1d3326'; ctx.fillRect(-400, 120, 800, 200);
    // 距離尺
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(HOUSE_X - 3 * KM, 150); ctx.lineTo(HOUSE_X, 150); ctx.stroke();
    for (let k = 0; k <= 3; k++) { const x = HOUSE_X - k * KM; ctx.beginPath(); ctx.moveTo(x, 144); ctx.lineTo(x, 156); ctx.stroke(); label(T(`${k} 公里`, `${k} km`), x, 170, { size: 11, color: '#c6d3e0' }); }
    // 房子和小朋友
    ctx.fillStyle = '#e8d6b8'; ctx.fillRect(HOUSE_X - 10, 64, 64, 56); ctx.fillStyle = '#b5473a'; ctx.beginPath(); ctx.moveTo(HOUSE_X - 18, 66); ctx.lineTo(HOUSE_X + 22, 28); ctx.lineTo(HOUSE_X + 62, 66); ctx.fill();
    ctx.fillStyle = '#ffe08a'; ctx.fillRect(HOUSE_X + 2, 78, 16, 14); ctx.fillStyle = '#6b4a35'; ctx.fillRect(HOUSE_X + 28, 88, 16, 32);
    const inside = sg.stage === 'win';
    label(inside ? '🙂' : '🧒', inside ? HOUSE_X + 10 : HOUSE_X - 28, inside ? 85 : 104, { size: inside ? 13 : 22 });
    if (th && (th.phase === 'safe' || (sg.stage === 'fail' && sg.result === 'safe'))) { label('🌳', HOUSE_X - 110, 92, { size: 40 }); label('⚽', HOUSE_X - 56, 112, { size: 18 }); }
    // 雲和閃電
    ctx.fillStyle = '#3d4466'; for (const [dx, dy, r] of [[0, 0, 34], [-30, 8, 26], [30, 8, 28], [-10, -16, 24], [16, -14, 22]]) { ctx.beginPath(); ctx.arc(cx + dx, -120 + dy, r, 0, 7); ctx.fill(); }
    if (th && th.boltT > 0) {
      ctx.strokeStyle = '#fffbe0'; ctx.lineWidth = 4; ctx.shadowColor = '#fff6a0'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.moveTo(cx, -100);
      let y = -100, x = cx; while (y < 120) { y += 26; x += rnd(-16, 16); ctx.lineTo(x, Math.min(120, y)); } ctx.stroke(); ctx.shadowBlur = 0;
    }
    // 雷聲：從閃電的地方一圈一圈擴散（聲音的推擠波）
    if (th && th.phase !== 'wait' && th.ring > 0) {
      for (let k = 0; k < 4; k++) {
        const r = th.ring - k * 14; if (r <= 0) continue;
        ctx.strokeStyle = `rgba(255,214,140,${0.55 - k * 0.12})`; ctx.lineWidth = 4 - k * 0.8; ctx.beginPath(); ctx.arc(cx, 120, r, Math.PI, Math.PI * 2); ctx.stroke();
      }
      // 地面上的空氣小精靈，被雷聲推一下
      for (let x = cx + 20; x < HOUSE_X - 14; x += 22) {
        const dist = x - cx, u = th.ring - dist, bump = u > 0 && u < 30 ? Math.sin(u / 30 * Math.PI) * 8 : 0;
        sprite(x + bump, 40, 7, '#bfe9ff', bump > 3 ? 'squish' : 'ok', bump / 8);
      }
    } else for (let x = cx + 20; x < HOUSE_X - 14; x += 22) sprite(x, 40 + Math.sin(time * 2 + x) * 1.5, 7, '#bfe9ff', 'ok');
    label(T('閃電', 'Lightning'), cx, -168, { size: 12, color: '#fff3d6' });
    // 計時
    if (th && th.flashAt !== null && (th.phase === 'count' || th.phase === 'ask' || th.phase === 'next' || th.phase === 'safe')) {
      const el = th.press ?? (th.t - th.flashAt);
      label(`⏱ ${el.toFixed(1)} ${T('秒', 's')}`, 0, -60, { size: 30, color: th.press !== null ? '#7dffa6' : '#fff3d6' });
      if (th.phase === 'count' && hints[3]) label(T(`${Math.floor(el)} 秒 ÷ 3 = ?`, `${Math.floor(el)} s ÷ 3 = ?`), 0, -22, { size: 14, color: '#ffd9a8' });
    }
    if (th && th.phase === 'wait') label(T('盯著天空……', 'Watch the sky…'), 0, -60, { size: 18, color: '#cfe0ff' });
    if (sg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「開始」，盯著天空', 'Press Start and watch the sky'), 0, -60, { size: 16, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    drawParts();
    title(LEVEL_TEXT.thunder.ico, 4, L(LEVEL_TEXT.thunder.name), '關', 'Level');
    if (th) label(T(`第 ${th.i + 1} / 3 場暴風雨`, `Storm ${th.i + 1} / 3`), view.x0, wy(39), { size: 13, color: '#ffd9a8', align: 'left' });
    if (flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,240,${(reduce ? 0.35 : 0.75) * flash})`; ctx.fillRect(0, 0, cw, ch); world(); }
    void km;
  }
  function drawSound() {
    const k = lvNow().kind;
    if (k === 'race') drawRace(); else if (k === 'thunder') drawThunder(); else drawWaveLevel();
  }

  // ---------- 玩法二：熱的魔法師 ----------
  const MAG = { x: -140, y: -6, r: 140 };
  const OBJ_X = 120, TH_X = 282;
  const dots = [];
  function setupDots() {
    dots.length = 0;
    const n = 30, cols = 6;
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      const sxp = MAG.x + (c - (cols - 1) / 2) * 30 + (r % 2 ? 15 : 0) - 7, syp = MAG.y + 10 + (r - 2) * 26;
      dots.push({ x: sxp, y: syp, sx: sxp, sy: syp, vx: rnd(-1, 1), vy: rnd(-1, 1), ph: rnd(6.28), ph2: rnd(6.28), melt: rnd(0.05, 0.95), px: MAG.x + rnd(-80, 80), py: MAG.y + rnd(50, 98) });
    }
  }
  const mNow = () => M.mission(hz.mi);
  function selectMission(i) {
    if (!M.MISSIONS[i]) return;
    ac(); hz.mi = i; const m = M.mission(i);
    Object.assign(hz, { T: m.start, melt: 0, hold: false, dir: 0, holdT: 0, v: 1, down: false, strokes: 0, low: false, tire: 0, barrel: 25, gasT: 25, frost: 0, hits: {}, stage: 'play', showCard: null, fresh: null, steam: 0 });
    setupDots(); parts.length = 0; stopRoar(); pop(560, 0.1); renderPanel();
  }
  function missionDone() {
    if (hz.stage === 'done') return;
    hz.stage = 'done'; hz.hold = false; hz.dir = 0; hz.down = false;
    const id = mNow().id;
    if (!mdone.includes(id)) { mdone.push(id); save('kidsci-soundheat-heat', mdone); }
    if (id === 'gallium') unlock('gallium');
    ding(); setTimeout(() => ding(), 240); confetti(OBJ_X, -40);
    floatText(T('任務完成！', 'Mission done!'), OBJ_X, -120);
    if (mdone.length === M.MISSIONS.length) setTimeout(() => { boom(0.2); confetti(0, -80); }, 600);
    renderPanel();
  }
  let hissT = 0;
  function stepHeat(dt) {
    stepParts(dt);
    const m = mNow(), play = hz.stage === 'play';
    if (m.id === 'icecream' || m.id === 'gallium') {
      hz.T = M.palmStep(hz.T, play && hz.hold, m, dt);
      hz.melt = M.meltStep(hz.melt, hz.T, m, dt);
      if (play && hz.melt >= 1) missionDone();
      if (hz.melt > 0 && hz.melt < 1 && Math.random() < dt * 4 * hz.melt) puff(OBJ_X + rnd(-18, 18), m.id === 'icecream' ? 2 : 50, 0, rnd(20, 60), 'drop', rnd(2, 4), 0.6, m.id === 'icecream' ? '#ffc7de' : '#dfe8f2');
    } else if (m.id === 'pump') {
      const was = hz.v;
      hz.v = play && hz.down ? Math.max(0.42, hz.v - dt * 2.4) : Math.min(1, hz.v + dt * 2.2);
      if (hz.v < 0.55 && !hz.low) { hz.low = true; }
      if (hz.low && hz.v > 0.92 && was <= 0.92) {
        hz.low = false; hz.strokes++; hz.barrel += m.warm; hz.tire = Math.min(1, hz.strokes / m.strokes);
        burst('bandpass', 1400, 500, 0.25, 0.12, 0, 2); pop(420 + hz.strokes * 40, 0.06);
        if (play && hz.strokes >= m.strokes) missionDone();
      }
      if (hz.down && play && was > hz.v) { hissT -= dt; if (hissT <= 0) { hissT = 0.08; burst('bandpass', 900 + (1 - hz.v) * 1600, 700, 0.09, 0.03, 0, 3); } }
      hz.barrel = M.approach(hz.barrel, 25, 30, dt);
      hz.gasT = M.gasTemp(25, hz.v);
      hz.T = hz.barrel;
    } else if (m.id === 'spray') {
      const on = play && hz.hold;
      hz.T = M.sprayStep(hz.T, on, m, dt);
      hz.frost = clamp((-hz.T) / 8, 0, 1);
      if (on) { setRoar(0.07, 4200, 0.1); for (let k = 0; k < 3; k++) puff(OBJ_X - 30, -96, rnd(-260, -160), rnd(-60, 30), 'mist', rnd(3, 6), rnd(0.4, 0.8)); } else setRoar(0, 3000, 0.15);
      if (play && hz.T <= m.frost) missionDone();
    } else if (m.id === 'extreme') {
      hz.holdT = hz.dir ? hz.holdT + dt : 0;
      hz.T = M.thermoStep(hz.T, play ? hz.dir : 0, hz.holdT, dt, m);
      if (hz.dir && play) { hissT -= dt; if (hissT <= 0) { hissT = 0.12; tone('sine', hz.dir > 0 ? 300 + (hz.T + 280) * 2 : 900 - (25 - hz.T), hz.dir > 0 ? 320 + (hz.T + 280) * 2 : 860 - (25 - hz.T), 0.1, 0.03); } }
      for (const e of M.EXTREMES) {
        if (!hz.hits[e.id] && e.hit(hz.T)) {
          hz.hits[e.id] = true; unlock(e.id); ding(); confetti(OBJ_X, -40);
          floatText(`${HCARD[e.id].ico} ${L(HCARD[e.id].name)}`, OBJ_X, -110); hz.dir = 0; hz.holdT = 0; renderPanel();
          if (play && M.EXTREMES.every((x) => hz.hits[x.id])) missionDone();
        }
      }
    }
    stepDots(dt);
    updateHeat();
  }
  function dotTemp() { const m = mNow(); return m.id === 'pump' ? hz.gasT : hz.T; }
  function stepDots(dt) {
    const m = mNow(), sp = M.speed(dotTemp());
    const solidAll = m.id === 'extreme' && hz.T < -200;
    const gas = m.id === 'pump' || m.id === 'spray' || (m.id === 'extreme' && !solidAll);
    const top = m.id === 'pump' ? MAG.y + 100 - 200 * hz.v : MAG.y - MAG.r;
    for (const p of dots) {
      if (gas) {
        const v = Math.hypot(p.vx, p.vy) || 1, want = 30 + 150 * sp;
        p.vx = p.vx / v * want + rnd(-20, 20); p.vy = p.vy / v * want + rnd(-20, 20);
        p.x += p.vx * dt; p.y += p.vy * dt;
        const dx = p.x - MAG.x, dy = p.y - MAG.y, d = Math.hypot(dx, dy), lim = MAG.r - 12;
        if (d > lim) { p.x = MAG.x + dx / d * lim; p.y = MAG.y + dy / d * lim; const nx = dx / d, ny = dy / d, dot = p.vx * nx + p.vy * ny; p.vx -= 2 * dot * nx; p.vy -= 2 * dot * ny; }
        if (m.id === 'pump') { if (p.y < top + 10) { p.y = top + 10; p.vy = Math.abs(p.vy); } if (p.y > MAG.y + 100 - 8) { p.y = MAG.y + 92; p.vy = -Math.abs(p.vy); } if (Math.abs(p.x - MAG.x) > 70) { p.x = MAG.x + Math.sign(p.x - MAG.x) * 70; p.vx = -p.vx; } }
      } else {
        const free = !solidAll && (m.id === 'icecream' || m.id === 'gallium') && p.melt < hz.melt;
        const a = 1.2 + 5 * sp;
        if (free) {
          // 融化了：小精靈掉到下面，滑來滑去
          p.px += Math.sin(time * 2 + p.ph) * 40 * sp * dt; p.px = clamp(p.px, MAG.x - 80, MAG.x + 80);
          const tx = p.px + Math.sin(time * 7 * sp + p.ph) * a, ty = p.py + Math.cos(time * 6 * sp + p.ph2) * a;
          p.x += (tx - p.x) * Math.min(1, dt * 4); p.y += (ty - p.y) * Math.min(1, dt * 4);
        } else {
          const tx = p.sx + Math.sin(time * 9 * sp + p.ph) * a, ty = p.sy + Math.cos(time * 7.3 * sp + p.ph2) * a;
          p.x += (tx - p.x) * Math.min(1, dt * 10); p.y += (ty - p.y) * Math.min(1, dt * 10);
        }
      }
    }
  }
  function moodFor(Tc) { return Tc > 45 ? 'hot' : Tc < -150 ? 'sleep' : Tc < 2 ? 'cold' : Tc > 30 ? 'wow' : 'ok'; }
  function drawMagnifier() {
    const m = mNow(), Tc = dotTemp();
    ctx.save();
    ctx.beginPath(); ctx.arc(MAG.x, MAG.y, MAG.r, 0, 7); ctx.clip();
    const hot = clamp((Tc - 20) / 60, 0, 1), cold = clamp((20 - Tc) / 120, 0, 1);
    ctx.fillStyle = `rgb(${Math.round(18 + 70 * hot)},${Math.round(30 + 10 * hot + 20 * cold)},${Math.round(52 + 60 * cold)})`; ctx.fillRect(MAG.x - MAG.r, MAG.y - MAG.r, MAG.r * 2, MAG.r * 2);
    if (m.id === 'pump') {
      const top = MAG.y + 100 - 200 * hz.v;
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(MAG.x - 80, top, 160, MAG.y + 100 - top);
      ctx.fillStyle = '#9aa3b2'; ctx.fillRect(MAG.x - 84, top - 14, 168, 14); ctx.fillStyle = '#6b7280'; ctx.fillRect(MAG.x - 6, top - 160, 12, 146);
      ctx.strokeStyle = '#c9d0db'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(MAG.x - 84, MAG.y - 140); ctx.lineTo(MAG.x - 84, MAG.y + 102); ctx.lineTo(MAG.x + 84, MAG.y + 102); ctx.lineTo(MAG.x + 84, MAG.y - 140); ctx.stroke();
    }
    if ((m.id === 'icecream' || m.id === 'gallium') && hz.melt > 0) { ctx.fillStyle = m.id === 'icecream' ? 'rgba(255,190,215,.25)' : 'rgba(210,225,240,.22)'; ctx.fillRect(MAG.x - MAG.r, MAG.y + 50, MAG.r * 2, 100); }
    const body = m.id === 'icecream' ? '#ffc0da' : m.id === 'gallium' ? '#d9e3ee' : Tc < -150 ? '#a9d8ff' : '#bfe9ff';
    const mood = moodFor(Tc), sp = M.speed(Tc);
    for (const p of dots) {
      if (sp > 0.6 && !reduce) { ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06); ctx.stroke(); }
      sprite(p.x, p.y, 10, body, mood, 0);
    }
    if (m.id === 'extreme' && hz.T < -200) { ctx.strokeStyle = 'rgba(200,235,255,.35)'; ctx.lineWidth = 1; for (const p of dots) { ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, 7); ctx.stroke(); } }
    ctx.restore();
    ctx.strokeStyle = '#d9c08a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(MAG.x, MAG.y, MAG.r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(MAG.x, MAG.y, MAG.r - 8, -2.4, -1.6); ctx.stroke();
    ctx.fillStyle = '#8a6a3a'; ctx.save(); ctx.translate(MAG.x + MAG.r * 0.72, MAG.y + MAG.r * 0.72); ctx.rotate(-0.8); ctx.fillRect(-9, 0, 18, 50); ctx.restore();
    label(T('放大鏡：裡面的小精靈', 'Magnifier: the sprites inside'), MAG.x, MAG.y - MAG.r - 14, { size: 12, color: '#fff3d6' });
    const speedTxt = sp < 0.15 ? T('幾乎不動', 'barely moving') : sp < 0.8 ? T('慢慢晃', 'slow') : sp < 1.05 ? T('動來動去', 'jiggling') : T('跳得超快！', 'super fast!');
    label(`${T('小精靈：', 'Sprites: ')}${speedTxt}`, MAG.x, MAG.y + MAG.r + 16, { size: 12.5, color: sp > 1.05 ? '#ffb27a' : sp < 0.8 ? '#9fdcff' : '#fff' });
  }
  function palm(x, y) {
    ctx.fillStyle = '#f0b48c';
    ctx.beginPath(); ctx.ellipse(x, y + 20, 62, 26, 0, 0, 7); ctx.fill();
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x - 54 + k * 9, y + 2 - k * 2, 9, 22, -0.5, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(x + 62, y + 6, 10, 24, 0.7, 0, 7); ctx.fill();
    ctx.fillStyle = '#e09a72'; ctx.fillRect(x - 30, y + 40, 60, 60);
    if (hz.hold && hz.stage === 'play') { ctx.strokeStyle = `rgba(255,140,80,${0.4 + 0.3 * Math.sin(time * 6)})`; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - 30 + k * 30, y - 30); ctx.quadraticCurveTo(x - 22 + k * 30, y - 42, x - 30 + k * 30, y - 54); ctx.stroke(); } }
  }
  function drawObject() {
    const m = mNow();
    if (m.id === 'icecream') {
      palm(OBJ_X, 70);
      ctx.fillStyle = '#d99a52'; ctx.beginPath(); ctx.moveTo(OBJ_X - 22, 6); ctx.lineTo(OBJ_X + 22, 6); ctx.lineTo(OBJ_X, 76); ctx.fill();
      ctx.strokeStyle = '#a8702f'; ctx.lineWidth = 1.2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(OBJ_X + k * 9, 6); ctx.lineTo(OBJ_X - k * 2, 60); ctx.stroke(); }
      const s = 1 - hz.melt * 0.65;
      ctx.fillStyle = '#ffc0da'; ctx.beginPath(); ctx.arc(OBJ_X, 4 - 18 * s, 28 * s + 6, Math.PI, 0); ctx.lineTo(OBJ_X + 28, 8); ctx.lineTo(OBJ_X - 28, 8); ctx.fill();
      for (let k = 0; k < 4; k++) { const hgt = hz.melt * (14 + k * 9); ctx.beginPath(); ctx.ellipse(OBJ_X - 18 + k * 12, 10 + hgt / 2, 5, hgt / 2 + 3, 0, 0, 7); ctx.fill(); }
      if (hz.melt > 0.3) { ctx.fillStyle = 'rgba(255,192,218,.85)'; ctx.beginPath(); ctx.ellipse(OBJ_X + 6, 92, 20 + 30 * hz.melt, 6, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#ff5f7a'; if (hz.melt < 0.6) { ctx.beginPath(); ctx.arc(OBJ_X + 4, -20 - 18 * s + 10, 5, 0, 7); ctx.fill(); }
    } else if (m.id === 'gallium') {
      palm(OBJ_X, 70);
      const s = 1 - hz.melt;
      ctx.save(); ctx.translate(OBJ_X, 46); ctx.scale(1.5, 1.5); ctx.translate(-OBJ_X, -46);
      // 鎵：銀色方塊慢慢變成一灘
      ctx.fillStyle = '#c9d4e0'; ctx.beginPath(); ctx.roundRect(OBJ_X - 30 - 4 * (1 - s), 40 - 28 * s, 30 + 26 * (1 - s), 28 * s + 6, 4 + 10 * (1 - s)); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(OBJ_X - 26, 44 - 28 * s, 12, 3);
      ctx.fillStyle = '#5a6170'; ctx.beginPath(); ctx.roundRect(OBJ_X + 10, 18, 28, 28, 3); ctx.fill(); ctx.fillStyle = '#7a8291'; ctx.fillRect(OBJ_X + 10, 18, 28, 5);
      ctx.restore();
      label(T('鎵', 'Gallium'), OBJ_X - 22, 46 + (10 - 28 * s - 46) * 1.5 - 8, { size: 13, color: '#e7f0fa' });
      label(T('鐵', 'Iron'), OBJ_X + 36, 46 + (4 - 46) * 1.5 - 4, { size: 13, color: '#d0d4db' });
    } else if (m.id === 'pump') {
      const px = OBJ_X - 30, top = -110, bot = 100, hv = top + 40 + (1 - hz.v) * 90;
      const heat = clamp((hz.barrel - 25) / 25, 0, 1);
      ctx.fillStyle = `rgb(${Math.round(70 + 150 * heat)},${Math.round(110 - 30 * heat)},${Math.round(170 - 120 * heat)})`; ctx.beginPath(); ctx.roundRect(px - 18, top + 30, 36, bot - top - 30, 8); ctx.fill();
      ctx.fillStyle = '#2b2f3c'; ctx.fillRect(px - 30, bot - 6, 60, 10);
      ctx.fillStyle = '#9aa3b2'; ctx.fillRect(px - 3, hv - 60, 6, 70); ctx.fillStyle = '#23272f'; ctx.beginPath(); ctx.roundRect(px - 40, hv - 70, 80, 14, 7); ctx.fill();
      const tx = px + 100, tyy = 60, tr = 22 + 10 * hz.tire;
      ctx.strokeStyle = '#2b2f3c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px + 18, bot - 20); ctx.quadraticCurveTo(px + 50, bot + 10, tx - tr, tyy + 10); ctx.stroke();
      ctx.strokeStyle = '#1b1d22'; ctx.lineWidth = 8 + 5 * hz.tire; ctx.beginPath(); ctx.arc(tx, tyy, tr, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#9aa3b2'; ctx.lineWidth = 1.5; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(tx, tyy); ctx.lineTo(tx + Math.cos(k * 0.785) * (tr - 5), tyy + Math.sin(k * 0.785) * (tr - 5)); ctx.stroke(); }
      if (heat > 0.25) { ctx.strokeStyle = `rgba(255,150,90,${heat * 0.7})`; ctx.lineWidth = 2.5; for (let k = 0; k < 3; k++) { const y0 = top + 30 + ((time * 40 + k * 30) % 90); ctx.beginPath(); ctx.moveTo(px - 30, y0); ctx.quadraticCurveTo(px - 38, y0 - 10, px - 30, y0 - 20); ctx.stroke(); } }
      label(T(`打了 ${hz.strokes} / ${m.strokes} 下`, `${hz.strokes} / ${m.strokes} pumps`), px + 100, 112, { size: 12.5, color: '#fff3d6' });
      if (hz.stage === 'play' && hz.strokes < 2) { const k = 0.6 + 0.4 * Math.sin(time * 4); label(T('⬇ 往下壓', '⬇ Push down'), px, hv - 90, { size: 14, color: `rgba(255,243,214,${k})` }); }
    } else if (m.id === 'spray') {
      const x = OBJ_X + 10, top = -80, bot = 100;
      const cold = clamp((25 - hz.T) / 40, 0, 1);
      ctx.fillStyle = `rgb(${Math.round(230 - 90 * cold)},${Math.round(110 + 60 * cold)},${Math.round(90 + 150 * cold)})`; ctx.beginPath(); ctx.roundRect(x - 34, top, 68, bot - top, 12); ctx.fill();
      ctx.fillStyle = '#cfd5df'; ctx.beginPath(); ctx.moveTo(x - 30, top); ctx.quadraticCurveTo(x, top - 24, x + 30, top); ctx.fill();
      ctx.fillStyle = hz.hold && hz.stage === 'play' ? '#ffd34d' : '#f6efe2'; ctx.fillRect(x - 10, top - 32, 20, 14); ctx.fillStyle = '#2b2f3c'; ctx.fillRect(x - 18, top - 28, 8, 5);
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x - 26, top + 10, 8, bot - top - 20);
      if (hz.frost > 0) { ctx.fillStyle = `rgba(240,250,255,${0.75 * hz.frost})`; for (let k = 0; k < 18; k++) { const fx = x - 30 + ((k * 37) % 60), fy = top + 10 + ((k * 53) % 160); ctx.beginPath(); ctx.arc(fx, fy, 3 + (k % 3) * 2, 0, 7); ctx.fill(); } }
      if (hz.frost > 0.5) label('❄️', x, 30, { size: 26 });
    } else if (m.id === 'extreme') {
      const Tc = hz.T;
      // 背景小風景：熱就是沙漠，冷就是南極，非常冷就是實驗室的冰晶
      if (Tc > 35) { ctx.fillStyle = '#e8b25a'; ctx.beginPath(); ctx.ellipse(OBJ_X, 110, 120, 30, 0, Math.PI, 0); ctx.fill(); label('🌵', OBJ_X - 40, 70, { size: 34 }); label('☀️', OBJ_X + 50, -110, { size: 40 }); }
      else if (Tc < -150) { label('🧊', OBJ_X - 30, 50, { size: 40 }); label('✨', OBJ_X + 40, -40, { size: 30 }); }
      else if (Tc < -30) { ctx.fillStyle = '#eaf6ff'; ctx.beginPath(); ctx.ellipse(OBJ_X, 110, 120, 30, 0, Math.PI, 0); ctx.fill(); label('🐧', OBJ_X - 30, 60, { size: 40 }); label('❄️', OBJ_X + 50, -80, { size: 30 }); }
      else { label('🏡', OBJ_X, 60, { size: 40 }); }
      const marks = [['deathvalley', '🏜️'], ['vostok', '🐧'], ['zero', '🥶']];
      marks.forEach(([id, ico], i) => label(`${hz.hits[id] ? '✅' : '⬜'} ${ico}`, OBJ_X - 70 + i * 70, -160, { size: 15 }));
    }
  }
  function thermometer() {
    const m = mNow();
    const range = m.id === 'icecream' ? [-20, 40] : m.id === 'gallium' ? [0, 45] : m.id === 'pump' ? [10, 60] : m.id === 'spray' ? [-25, 35] : [-280, 80];
    const top = -128, bot = 112, x = TH_X, Tc = hz.T;
    const y = (v) => bot - (clamp(v, range[0], range[1]) - range[0]) / (range[1] - range[0]) * (bot - top);
    ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(x - 30, top - 14, 60, bot - top + 82, 14); ctx.fill();
    ctx.fillStyle = '#e8eef5'; ctx.beginPath(); ctx.roundRect(x - 7, top, 14, bot - top + 6, 7); ctx.fill();
    const col = Tc > 40 ? '#ff5a3c' : Tc > 15 ? '#ff8a3d' : Tc > -40 ? '#5cb8ff' : '#9fdcff';
    ctx.fillStyle = col; ctx.fillRect(x - 4, y(Tc), 8, bot - y(Tc) + 6); ctx.beginPath(); ctx.arc(x, bot + 14, 13, 0, 7); ctx.fill();
    const marks = m.id === 'icecream' ? [[0, '0°C'], [37, '✋37']] : m.id === 'gallium' ? [[29.76, '29.76'], [37, '✋37']] : m.id === 'pump' ? [[25, '25'], [45, '45']] : m.id === 'spray' ? [[0, '0'], [-5, '−5']] : [[56.7, '56.7'], [-89.2, '−89.2'], [-273.15, '−273']];
    for (const [v, t] of marks) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 12, y(v) - 1, 8, 2); label(t, x - 14, y(v), { size: 10.5, color: '#dbe8f5', align: 'right' }); }
    label(deg(Tc), x, bot + 44, { size: 14, color: '#fff' });
  }
  function drawHeat() {
    const m = mNow(), Tc = hz.T;
    const warm = clamp((Tc - 25) / 40, 0, 1), cold = clamp((25 - Tc) / 150, 0, 1);
    bg(`rgb(${Math.round(30 + 60 * warm)},${Math.round(34 + 10 * cold)},${Math.round(58 + 50 * cold)})`, `rgb(${Math.round(24 + 40 * warm)},${Math.round(22 + 20 * cold)},${Math.round(40 + 60 * cold)})`);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-400, 130, 800, 200);
    drawObject();
    drawMagnifier();
    thermometer();
    drawParts();
    title(MTEXT[m.id].ico, hz.mi + 1, L(MTEXT[m.id].name), '', 'Mission');
  }

  // ---------- 版面 ----------
  function soundTalk() {
    const lv = lvNow(), st = sg.st || {};
    if (sg.stage === 'ready') return L(READY[lv.id]) + (sg.fails && hints[sg.lv] ? T(' 上面的<b>指示條</b>會幫你。', ' The <b>meters</b> on screen will help you.') : '');
    if (sg.stage === 'win') return sg.demo ? T('看到了嗎？照著隊長的節奏搖。<b>換你試試看！</b>', 'See? Shake with the Captain\'s rhythm. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (sg.stage === 'fail') return `${L(FAIL[sg.result])} ${L(FIX[sg.result])}${sg.fresh === 'loud' ? T(' 你拿到一張<b>紀錄卡</b>：保護耳朵！', ' You got a <b>record card</b>: protect your ears!') : ''}`;
    if (sg.demo) return T('看隊長示範：<b>照著節奏左右搖</b>，看小精靈怎麼一個推一個。', 'Watch the Captain: <b>shake in a steady rhythm</b> and see the sprites push one another along.');
    if (lv.kind === 'race') {
      if (sg.stage === 'bet' && !sg.bet) return T('<b>猜猜看</b>：哪一條跑道的小精靈最先把聲音送到耳朵？', '<b>Guess</b>: in which lane will the sprites deliver the sound first?');
      if (sg.stage === 'bet') return T(`你猜 <b>${MEDIA_TEXT[sg.bet].ico} ${L(MEDIA_TEXT[sg.bet].name)}</b>！現在<b>推一下喇叭</b>，四條跑道一起出發！`, `You picked <b>${MEDIA_TEXT[sg.bet].ico} ${L(MEDIA_TEXT[sg.bet].name)}</b>! Now <b>give the speaker a push</b> and all four lanes set off!`);
      return T('小精靈<b>一個推一個</b>……看誰先到！', 'The sprites <b>push one another</b>… who will arrive first?');
    }
    if (lv.kind === 'thunder') {
      const th = sg.th; if (!th) return L(READY.thunder);
      if (sg.noteT > 0 && sg.note === 'wait') return T('還沒有閃電喔，<b>盯著天空</b>！', 'No lightning yet. <b>Watch the sky</b>!');
      if (th.phase === 'wait') return T('盯著天空……閃電一亮，<b>雷聲就出發了</b>！', 'Watch the sky… when the lightning flashes, <b>the thunder sets off</b>!');
      if (th.phase === 'count') return th.heard ? T('<b>轟隆隆！快按「🔊 聽到了」！</b>', '<b>Rumble! Press “🔊 Heard it” now!</b>') : T('閃電！光一下子就到了。<b>一起數：1、2、3……</b>聽到雷聲就按！', 'Flash! The light is already here. <b>Count: 1, 2, 3…</b> and press when you hear the thunder!');
      if (th.phase === 'ask') return T(`大約 <b>${th.km * 3} 秒</b>。雷聲每 3 秒走 1 公里，閃電離你<b>多遠</b>？`, `About <b>${th.km * 3} seconds</b>. Thunder walks 1 km every 3 seconds, so <b>how far</b> is the lightning?`);
      if (th.phase === 'next') return T(`<b>對！${th.km * 3} 秒 ÷ 3 = ${th.km} 公里。</b>暴風雨越來越近了……`, `<b>Yes! ${th.km * 3} s ÷ 3 = ${th.km} km.</b> The storm is getting closer…`);
      if (th.phase === 'safe') return T('<b>只有 1 公里！</b>雷聲 3 秒就到了。你現在要怎麼做？', '<b>Only 1 km!</b> The thunder took just 3 seconds. What do you do now?');
    }
    const a = sg.recv.amp, f = sg.recv.f, delay = M.travelTime(lv.medium);
    if (sg.src.amp < 0.05) return T('<b>左右拖動喇叭</b>（畫面或下面的長條都可以），小精靈才會推推擠擠。', '<b>Drag the speaker left and right</b> (on the picture or the strip below) so the sprites push and squeeze.');
    if (sg.moveT !== null && sg.t - sg.moveT < delay + 0.3) return T('聲音<b>要走一段路</b>才會到耳朵，小精靈正在接力！', 'The sound <b>needs time to travel</b> to the ear: the sprites are relaying it!');
    if (lv.kind === 'loud') {
      if (a > M.LOUD.loud) return T('<b>太大聲了！</b>搖小一點！', '<b>Too loud!</b> Smaller shakes!');
      if (a < M.LOUD.soft) return T('太小聲，小熊聽不到。<b>搖大一點！</b>', 'Too soft for the bear. <b>Bigger shakes!</b>');
      return T('<b>剛剛好！</b>繼續保持，小熊快醒了……', '<b>Just right!</b> Keep it up, the bear is waking…');
    }
    const band = M.pitchBand(f);
    if (st.vase > lv.vase * 0.45) return T('<b>花瓶在抖！</b>那是低音，<b>搖快一點！</b>', '<b>The vase is wobbling!</b> That is a low note. <b>Shake faster!</b>');
    if (a < M.LOUD.soft) return T('太小聲了，杯子沒感覺。搖<b>大一點、快一點</b>。', 'Too soft for the cup to notice. Shake <b>bigger and faster</b>.');
    if (band === 'high') return T('<b>高音！冰杯在抖了</b>，繼續！', '<b>High note! The ice cup is shaking</b>, keep going!');
    return T('音還不夠高，<b>搖快一點</b>，一秒三下以上！', 'Not high enough. <b>Shake faster</b>, more than three times a second!');
  }
  function heatTalk() {
    const m = mNow(), done = hz.stage === 'done';
    if (m.id === 'icecream') return done ? T('<b>冰淇淋融化了！</b>手心的熱傳給冰淇淋，裡面的小精靈動得越來越快，抓不住彼此，就從固體變成液體。', '<b>The ice cream melted!</b> Heat from your hand flowed into it, its sprites moved faster and faster until they could not hold on to each other, and the solid turned liquid.')
      : hz.melt > 0 ? T('看放大鏡：小精靈<b>開始鬆開</b>、滑來滑去了！', 'Look in the magnifier: the sprites are <b>letting go</b> and sliding around!') : hz.hold ? T('手心 37°C，熱正在<b>流進冰淇淋</b>……', 'Your palm is 37°C, and heat is <b>flowing into the ice cream</b>…') : T('熱就是小精靈的<b>能量飲料</b>！<b>按住「✋」</b>用手心捧著冰淇淋，看小精靈怎麼變。', 'Heat is the sprites\' <b>energy drink</b>! <b>Hold “✋”</b> to cup the ice cream in your hand and watch the sprites change.');
    if (m.id === 'gallium') return done ? T('<b>鎵在手心融化了！</b>它 29.76°C 就融化，比手心還涼。旁邊的<b>鐵</b>要上千度才會融化，所以動也不動。', '<b>The gallium melted in your hand!</b> It melts at 29.76°C, cooler than your palm. The <b>iron</b> next to it needs more than a thousand degrees, so it stays solid.')
      : hz.T > M.HEAT.GALLIUM ? T('超過 29.76°C 了，<b>鎵開始融化</b>，鐵還是硬硬的！', 'Above 29.76°C, <b>the gallium is melting</b> but the iron is still hard!') : T('手上放了兩塊金屬：<b>鎵</b>和<b>鐵</b>。<b>按住「✋」</b>捧著，猜猜哪一塊會融化？', 'Two metals in your hand: <b>gallium</b> and <b>iron</b>. <b>Hold “✋”</b> to warm them. Which one will melt?');
    if (m.id === 'pump') return done ? T('<b>打氣筒變熱了！</b>往下壓的時候，空氣小精靈被擠在一起、撞來撞去，動得更快，就變熱。', '<b>The pump got hot!</b> When you push down, the air sprites are squeezed together and bash into each other, moving faster, so the air heats up.')
      : hz.v < 0.7 ? T('<b>壓下去了！</b>看放大鏡，小精靈被擠得<b>跳更快</b>。', '<b>Squeezed!</b> In the magnifier the sprites are <b>moving faster</b>.') : T('幫腳踏車打氣！<b>按住「⬇ 壓」再放開</b>，打 10 下，摸摸看筒子有沒有變熱。', 'Pump up the bike tyre! <b>Hold “⬇ Push” and let go</b>, 10 times, and feel whether the pump warms up.');
    if (m.id === 'spray') return done ? T('<b>噴霧罐結霜了！</b>氣體衝出來、一下子變得很鬆（膨脹），小精靈把能量用掉，就變冷了。', '<b>The can is frosty!</b> The gas rushes out and suddenly spreads out (expands), the sprites use up energy and it gets cold.')
      : hz.hold ? T('噴出來的氣體在<b>膨脹</b>，罐子越來越冰……', 'The gas coming out is <b>expanding</b> and the can is getting colder…') : T('打氣筒是擠一擠變熱，那反過來呢？<b>按住「🧴 噴」</b>，讓罐子結霜！（不要對著人噴喔）', 'Squeezing made the pump hot, so what about the opposite? <b>Hold “🧴 Spray”</b> until the can frosts up! (Never spray at people.)');
    if (done) return T('<b>你走遍了地球最熱、最冷的地方，還去了絕對零度！</b>你是真正的熱的魔法師！', '<b>You visited the hottest and coldest places on Earth and even absolute zero!</b> You are a real heat wizard!');
    if (M.nearZero(hz.T) || hz.T < -260) return T('<b>越接近絕對零度，越難再降。</b>小精靈幾乎凍僵了，可是永遠到不了 −273.15°C！', '<b>The closer you get to absolute zero, the harder it is to cool further.</b> The sprites are almost frozen, but you can never reach −273.15°C!');
    if (!hz.hits.deathvalley) return T('魔法溫度計！<b>按住「🔥」</b>去死亡谷的 56.7°C，再<b>按住「❄️」</b>去南極和絕對零度。', 'A magic thermometer! <b>Hold “🔥”</b> to reach Death Valley\'s 56.7°C, then <b>hold “❄️”</b> for Antarctica and absolute zero.');
    if (!hz.hits.vostok) return T('<b>好熱！</b>現在<b>按住「❄️」</b>，去南極的 −89.2°C！', '<b>So hot!</b> Now <b>hold “❄️”</b> to go to Antarctica at −89.2°C!');
    return T('<b>好冷！</b>繼續<b>按住「❄️」</b>，往絕對零度前進！', '<b>So cold!</b> Keep <b>holding “❄️”</b> and head for absolute zero!');
  }
  function stars(n, max = 3) { return `<span class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`; }
  function dexHtml(list, DEF, open, fresh) {
    const got = list.filter((k) => cards.includes(k)).length;
    return `<div class="dex"><h3>${tab === 'sound' ? T('聲音紀錄卡', 'Sound record cards') : T('溫度紀錄卡', 'Temperature record cards')}<span>${got} / ${list.length}</span></h3>
      <div class="row recs c${list.length}">${list.map((id) => { const R = DEF[id], has = cards.includes(id); return `<button type="button" data-card="${id}" class="${has ? 'got' : 'locked'}${fresh === id ? ' fresh' : ''}${open === id ? ' on' : ''}" aria-pressed="${open === id}"><span class="big">${has ? R.ico : '❔'}</span><span>${has ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${open ? `<p class="fact">${DEF[open].ico} ${cards.includes(open) ? L(DEF[open].text) : T(`還沒拿到。${L(DEF[open].how)}就會得到這張卡。`, `Not yet. ${L(DEF[open].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'sound') {
      const lv = lvNow(), top = unlockedLevel(), st = sg.stage, th = sg.th;
      const drum = `<div class="drum" id="drum" role="button" tabindex="0" aria-label="${T('左右拖動這裡讓喇叭振動；或按空白鍵：按下推、放開拉', 'Drag here to shake the speaker, or press Space: down to push, up to pull')}"><span class="spk">🔊</span><span class="arrows">◀ ${T('左右拖動，讓喇叭振動', 'Drag left & right to shake')} ▶</span><i id="drum-dot"></i></div>`;
      let main = '';
      if (st === 'ready') main = `<button class="cta" id="go" type="button">${lv.kind === 'thunder' ? '⛈️' : '🎵'} ${T('開始！', 'Start!')}</button>${sg.fails ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}`;
      else if (st === 'play') main = `${drum}<button class="cta hold tap" id="tap" type="button" ${sg.demo ? 'disabled' : ''}>🥁 ${T('或者：按住＝推、放開＝拉', 'Or: hold = push, let go = pull')}</button><p class="keys">${T('鍵盤：空白鍵按下推、放開拉（按得越快，音越高）', 'Keyboard: Space down to push, up to pull (faster = higher)')}</p>`;
      else if (st === 'bet' && !sg.bet) main = `<div class="choices four" role="group" aria-label="${T('猜一條跑道', 'Pick a lane')}">${LANES.map((m) => `<button type="button" data-bet="${m}"><span class="big">${MEDIA_TEXT[m].ico}</span>${L(MEDIA_TEXT[m].name)}</button>`).join('')}</div>`;
      else if (st === 'bet') main = `<button class="cta" id="push" type="button" ${sg.auto ? 'disabled' : ''}>🥁 ${T('推一下喇叭！', 'Push the speaker!')}</button><p class="howto">${T(`你猜：${MEDIA_TEXT[sg.bet].ico} ${L(MEDIA_TEXT[sg.bet].name)}`, `Your guess: ${MEDIA_TEXT[sg.bet].ico} ${L(MEDIA_TEXT[sg.bet].name)}`)}</p>`;
      else if (st === 'race') main = `<p class="howto">🐢 ${T('慢動作播放中……', 'Playing in slow motion…')}</p>`;
      else if (st === 'storm' && th) {
        if (th.phase === 'wait' || th.phase === 'count') main = `<button class="cta grab ${th.heard ? 'alert' : ''}" id="hear" type="button" ${sg.auto ? 'disabled' : ''}>🔊 ${T('聽到雷聲了！', 'I heard the thunder!')}</button><p class="keys">${T('鍵盤：空白鍵或 Enter', 'Keyboard: Space or Enter')}</p>`;
        else if (th.phase === 'ask') main = `<fieldset class="quiz"><legend><i>?</i>${T(`${th.km * 3} 秒 ÷ 3 ＝ 幾公里？`, `${th.km * 3} s ÷ 3 = how many km?`)}</legend><div class="choices">${M.kmChoices(th.km).map((k) => `<button type="button" data-km="${k}" ${sg.auto ? 'disabled' : ''}><span class="big">${k}</span>${T('公里', 'km')}</button>`).join('')}</div></fieldset>`;
        else if (th.phase === 'safe') main = `<div class="choices">${[['house', '🏠', ['馬上進屋', 'Go indoors now']], ['ball', '⚽', ['繼續踢球', 'Keep playing']], ['tree', '🌳', ['躲到大樹下', 'Hide under a tree']]].map(([id, ico, t]) => `<button type="button" data-safe="${id}" ${sg.auto ? 'disabled' : ''}><span class="big">${ico}</span>${L(t)}</button>`).join('')}</div>`;
        else main = `<p class="howto">⛈️ ${T('下一場暴風雨……', 'Next storm…')}</p>`;
      } else if (st === 'win') {
        const nx = sg.lv < M.LEVELS.length - 1;
        main = `<div class="result"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${sg.demo ? T('隊長示範完畢', 'Demo complete') : T('過關！', 'Cleared!')} ${sg.demo ? '' : stars(sg.stars)}<small>${L(LEVEL_TEXT[lv.id].name)}${sg.fresh && !sg.demo ? `<span class="new">${T('新卡片！', 'New card!')}</span>` : ''}</small></h3></div></div>
          ${sg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>` : nx ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[sg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[sg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
    : `<button class="cta next" id="next" type="button">${T('下一個玩法：熱的魔法師 →', 'Next game: the heat wizard →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}`;
      } else if (st === 'fail') main = `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!sg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}`;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${main}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${sg.lv === i}" ${i > top || isLive() ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? stars(best[i]) : ''}</button>`).join('')}</div>
        ${dexHtml(M.SOUND_CARDS, SCARD, sg.showCard, sg.fresh)}`;
      $('#go')?.addEventListener('click', () => start());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(sg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('heat'));
      $('#push')?.addEventListener('click', push);
      $('#hear')?.addEventListener('click', hear);
      panel.querySelectorAll('[data-bet]').forEach((b) => { b.onclick = () => bet(b.dataset.bet); });
      panel.querySelectorAll('[data-km]').forEach((b) => { b.onclick = () => pickKm(+b.dataset.km); });
      panel.querySelectorAll('[data-safe]').forEach((b) => { b.onclick = () => pickSafe(b.dataset.safe); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      const drumEl = $('#drum');
      if (drumEl) { bindDrag(drumEl); drumEl.addEventListener('keydown', keyDown); drumEl.addEventListener('keyup', keyUp); }
      bindHold($('#tap'), (on) => { if (on) pushKey(); else pullKey(); });
      soundKey = ''; updateSound();
    } else {
      const m = mNow(), st = hz.stage, id = m.id;
      let ctrl = '';
      if (st === 'play') {
        if (id === 'icecream' || id === 'gallium') ctrl = `<button class="cta hold burn" id="palm" type="button">✋ ${T('按住：用手心捧著', 'Hold: cup it in your hand')}</button>`;
        else if (id === 'pump') ctrl = `<button class="cta hold burn" id="pumpbtn" type="button">⬇ ${T('按住往下壓，放開拉起來', 'Hold to push down, let go to pull up')}</button>`;
        else if (id === 'spray') ctrl = `<button class="cta hold burn" id="spraybtn" type="button">🧴 ${T('按住噴', 'Hold to spray')}</button>`;
        else ctrl = `<div class="pad two-hold"><button class="cta hold burn hot" id="hot" type="button">🔥 ${T('加熱', 'Heat')}</button><button class="cta hold burn cool" id="cool" type="button">❄️ ${T('降溫', 'Cool')}</button></div>`;
        ctrl += `<p class="keys">${id === 'extreme' ? T('鍵盤：↑ 加熱、↓ 降溫', 'Keyboard: ↑ heat, ↓ cool') : T('鍵盤：按住空白鍵', 'Keyboard: hold Space')}</p>`;
      } else {
        const nx = hz.mi < M.MISSIONS.length - 1;
        ctrl = `<div class="result"><div class="head"><span class="big">${MTEXT[id].ico}</span><h3>${T('任務完成！', 'Mission complete!')}<small>${L(MTEXT[id].name)}${hz.fresh ? `<span class="new">${T('新卡片！', 'New card!')}</span>` : ''}</small></h3></div></div>
          ${nx ? `<button class="cta next" id="nextm" type="button">${T(`下一個任務：${L(MTEXT[M.MISSIONS[hz.mi + 1].id].name)} →`, `Next mission: ${L(MTEXT[M.MISSIONS[hz.mi + 1].id].name)} →`)}</button>` : ''}
          ${mdone.length === M.MISSIONS.length ? `<div class="badge"><span class="big">🧙</span><b>${T('熱的魔法師', 'Heat wizard')}</b><span>${T('五個任務都完成了！', 'All five missions done!')}</span></div>` : ''}
          <button class="ghost" id="againm" type="button">⟲ ${T('再玩一次這個任務', 'Play this mission again')}</button>`;
      }
      const meter = id === 'icecream' || id === 'gallium' ? [T('融化了', 'Melted'), `${Math.round(hz.melt * 100)}%`, hz.melt] : id === 'pump' ? [T('打氣', 'Pumps'), `${hz.strokes} / ${m.strokes}`, hz.strokes / m.strokes] : id === 'spray' ? [T('結霜', 'Frost'), hz.T <= m.frost ? '❄️' : `${Math.round(clamp((25 - hz.T) / (25 - m.frost), 0, 1) * 100)}%`, clamp((25 - hz.T) / (25 - m.frost), 0, 1)] : [T('去過', 'Visited'), `${M.EXTREMES.filter((e) => hz.hits[e.id]).length} / 3`, M.EXTREMES.filter((e) => hz.hits[e.id]).length / 3];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${ctrl}
        <div class="meters">
          <div class="meter"><span>🌡️ ${id === 'pump' ? T('打氣筒的溫度', 'Pump temperature') : id === 'spray' ? T('罐子的溫度', 'Can temperature') : T('溫度', 'Temperature')}</span><b id="h-t">${deg(hz.T)}</b></div>
          <div class="meter"><span>${meter[0]}</span><b id="h-m">${meter[1]}</b><span class="bar"><i id="h-bar" style="width:${Math.round(meter[2] * 100)}%"></i></span></div>
        </div>
        <div class="levels five" role="group" aria-label="${T('任務', 'Missions')}">${M.MISSIONS.map((x, i) => `<button type="button" data-mi="${i}" class="${mdone.includes(x.id) ? 'got' : ''}" aria-pressed="${hz.mi === i}"><span class="big">${MTEXT[x.id].ico}</span><span>${i + 1}. ${L(MTEXT[x.id].short)}</span>${mdone.includes(x.id) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${dexHtml(M.HEAT_CARDS, HCARD, hz.showCard, hz.fresh)}`;
      bindHold($('#palm'), (on) => { hz.hold = on; });
      bindHold($('#spraybtn'), (on) => { hz.hold = on; });
      bindHold($('#pumpbtn'), (on) => { hz.down = on; });
      bindHold($('#hot'), (on) => { hz.dir = on ? 1 : hz.dir === 1 ? 0 : hz.dir; });
      bindHold($('#cool'), (on) => { hz.dir = on ? -1 : hz.dir === -1 ? 0 : hz.dir; });
      $('#nextm')?.addEventListener('click', () => selectMission(hz.mi + 1));
      $('#againm')?.addEventListener('click', () => selectMission(hz.mi));
      panel.querySelectorAll('[data-mi]').forEach((b) => { b.onclick = () => selectMission(+b.dataset.mi); });
      heatKey = ''; updateHeat();
    }
    panel.querySelectorAll('[data-card]').forEach((b) => {
      b.onclick = () => { const o = tab === 'sound' ? sg : hz; o.showCard = o.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); };
    });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { if (!el.classList.contains('down')) return; set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  // 拖動喇叭：手指左右的距離就是振動膜的位置（70 個螢幕點＝最大）
  const drag = { id: null, x0: 0, R: 70 };
  const canDrive = () => (sg.stage === 'play' && !sg.demo) || (sg.stage === 'bet' && sg.bet && !sg.auto);
  function bindDrag(el) {
    el.addEventListener('pointerdown', (e) => {
      if (tab !== 'sound') return;
      ac();
      if (!canDrive()) return;
      e.preventDefault(); drag.id = e.pointerId; drag.x0 = e.clientX; sg.touching = true; sg.target = 0;
      try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      el.classList.add('down');
    });
    el.addEventListener('pointermove', (e) => {
      if (drag.id !== e.pointerId) return;
      sg.target = clamp((e.clientX - drag.x0) / drag.R, -1, 1);
      if (sg.stage === 'bet' && Math.abs(sg.target) > 0.25) push();
      const dot = $('#drum-dot'); if (dot) dot.style.transform = `translateX(${sg.target * 60}px)`;
    });
    const end = (e) => { if (drag.id !== e.pointerId) return; drag.id = null; sg.touching = false; sg.target = 0; el.classList.remove('down'); const dot = $('#drum-dot'); if (dot) dot.style.transform = ''; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  }
  // 按鈕或鍵盤：按下＝推到前面，放開＝拉到後面，過一下回到中間
  function pushKey() { if (tab !== 'sound') return; if (sg.stage === 'bet' && sg.bet) { push(); return; } if (!canDrive()) return; sg.target = sg.keyAmp; sg.relax = 0; }
  function pullKey() { if (tab !== 'sound' || !canDrive()) return; sg.target = -sg.keyAmp; sg.relax = 0.35; }
  function keyDown(e) { if (e.key === ' ' && !e.repeat) { e.preventDefault(); e.stopPropagation(); pushKey(); } }
  function keyUp(e) { if (e.key === ' ') { e.preventDefault(); e.stopPropagation(); pullKey(); } }
  let soundKey = '', heatKey = '';
  function updateSound() {
    if (tab !== 'sound' || !$('#talk')) return;
    const talk = soundTalk(), th = sg.th;
    const key = `${talk}|${sg.stage}|${th ? th.phase + th.heard : ''}`;
    if (key === soundKey) return; soundKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#hear')?.classList.toggle('alert', !!(th && th.heard && th.phase === 'count'));
    const lv = lvNow();
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[lv.id].name)}：喇叭在左邊，小精靈排成一排把聲音傳到右邊。耳朵聽到的大小聲 ${Math.round(sg.recv.amp * 100)}%，每秒振動 ${sg.recv.f.toFixed(1)} 次。`, `${L(LEVEL_TEXT[lv.id].name)}: the speaker is on the left and a line of sprites carries the sound to the right. Loudness at the ear ${Math.round(sg.recv.amp * 100)}%, ${sg.recv.f.toFixed(1)} vibrations a second.`));
  }
  function updateHeat() {
    if (tab !== 'heat' || !$('#talk')) return;
    const t = $('#h-t'); if (t) t.textContent = deg(hz.T);
    const m = mNow();
    const val = m.id === 'icecream' || m.id === 'gallium' ? [`${Math.round(hz.melt * 100)}%`, hz.melt] : m.id === 'pump' ? [`${hz.strokes} / ${m.strokes}`, hz.strokes / m.strokes] : m.id === 'spray' ? [hz.T <= m.frost ? '❄️' : `${Math.round(clamp((25 - hz.T) / (25 - m.frost), 0, 1) * 100)}%`, clamp((25 - hz.T) / (25 - m.frost), 0, 1)] : [`${M.EXTREMES.filter((e) => hz.hits[e.id]).length} / 3`, M.EXTREMES.filter((e) => hz.hits[e.id]).length / 3];
    const mm = $('#h-m'); if (mm && mm.textContent !== val[0]) mm.textContent = val[0];
    const bar = $('#h-bar'); if (bar) bar.style.width = `${Math.round(val[1] * 100)}%`;
    const talk = heatTalk();
    if (talk === heatKey) return; heatKey = talk;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(MTEXT[m.id].name)}：溫度 ${deg(hz.T)}，放大鏡裡的小精靈${M.speed(dotTemp()) > 1.05 ? '跳得很快' : M.speed(dotTemp()) < 0.8 ? '動得很慢' : '動來動去'}。`, `${L(MTEXT[m.id].name)}: ${deg(hz.T)}; in the magnifier the sprites are ${M.speed(dotTemp()) > 1.05 ? 'moving fast' : M.speed(dotTemp()) < 0.8 ? 'moving slowly' : 'jiggling'}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (isLive()) { sg.th = null; resetRun(); }
    tab = next; stopRoar(); setVoice(0); $('#float').replaceChildren(); parts.length = 0;
    canvas.style.touchAction = tab === 'sound' ? 'none' : 'pan-y';
    if (tab === 'heat' && !dots.length) setupDots();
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
          <p class="eyebrow">🎧 EP.85 + EP.87 · ${T('小精靈的接力賽和能量派對', 'The sprites\' relay race and energy party')}</p>
          <h1>${T('聲音和熱的<em>小精靈</em>', 'The <em>sprites</em> of sound and heat')}</h1>
          <p class="sub">${T('聲音是小精靈推推擠擠的接力；熱是小精靈跳得更快的派對。用手指讓牠們動起來！', 'Sound is the sprites passing on a push; heat is the sprites dancing faster. Get them moving with your finger!')}</p>
          <p class="safety" role="note">⚠️ ${T('很大的聲音會傷耳朵，<b>不要對著別人的耳朵大叫</b>；打雷時要<b>進屋</b>；噴霧罐不要對著人噴、不要靠近火。', 'Very loud sounds hurt your ears, so <b>never shout into someone\'s ear</b>; when it thunders, <b>go indoors</b>; never spray a can at people or near a flame.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="sound" aria-selected="${tab === 'sound'}"><span class="n">1</span><span class="t">🔊 ${T('聲音小精靈接力賽', 'Sound sprite relay')}<small>${T('搖喇叭：大小聲、高低音', 'Shake the speaker: loud, soft, high, low')}</small></span></button>
          <button type="button" role="tab" data-tab="heat" aria-selected="${tab === 'heat'}"><span class="n">2</span><span class="t">🔥 ${T('熱的魔法師', 'The heat wizard')}<small>${T('讓小精靈跳快跳慢', 'Make the sprites speed up and slow down')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('實驗台', 'Lab bench')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，小精靈代表分子', 'Illustration: sprites stand for molecules')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('聲音和熱的三個祕密', 'Three secrets of sound and heat')}</h2>
          <div class="steps">
            <article><div class="ico">🫸</div><h3>${T('聲音是推推擠擠的接力', 'Sound is a pushing relay')}</h3><p>${T('喇叭往前推，前面的空氣小精靈被擠在一起，又去推下一個；往後拉，牠們又散開。這一擠一鬆的波一路傳到耳朵，我們就聽到了。真空裡沒有小精靈可以推，所以太空裡聽不到聲音。', 'A speaker pushes forward and squeezes the air sprites in front, which push the next ones; it pulls back and they spread out. This squeeze-and-stretch wave travels all the way to your ear, and you hear it. Empty space has no sprites to push, so there is no sound in space.')}</p></article>
            <article><div class="ico">🎚️</div><h3>${T('大小聲和高低音', 'Loud, soft, high and low')}</h3><p>${T('推得越用力（振幅越大），聲音越大聲；每秒推越多次（頻率越高），音就越高。人的耳朵大約聽得到每秒振動 20 次到 20,000 次的聲音。', 'The harder the push (bigger amplitude), the louder the sound; the more pushes each second (higher frequency), the higher the note. Human ears hear vibrations from roughly 20 to 20,000 times a second.')}</p></article>
            <article><div class="ico">💃</div><h3>${T('熱就是小精靈跳得快', 'Heat is sprites dancing fast')}</h3><p>${T('東西裡的原子、分子一直在動。越熱動得越快，快到抓不住彼此，固體就融化。把空氣擠在一起（打氣筒）它會變熱，讓氣體一下子膨脹（噴霧罐）它會變冷。', 'The atoms and molecules in everything are always moving. The hotter it is, the faster they go, and when they move too fast to hold on to each other the solid melts. Squeeze air (a bike pump) and it heats up; let a gas suddenly expand (a spray can) and it cools down.')}</p></article>
          </div>
          <p class="more">${T('聲音在空氣裡每秒大約走 343 公尺，在水裡大約 1,480 公尺，在鋼鐵裡大約 5,960 公尺。光快多了，所以先看到閃電、煙火，才聽到雷聲、砰聲：數秒數再除以 3，就知道大約幾公里。地球量過最熱 56.7°C（死亡谷），最冷 −89.2°C（南極）；最冷的極限是絕對零度 −273.15°C。', 'Sound travels about 343 metres a second in air, about 1,480 in water and about 5,960 in steel. Light is far faster, so you see lightning and fireworks before you hear the thunder or the bang: count the seconds and divide by 3 to get roughly how many kilometres. The hottest temperature measured on Earth is 56.7°C (Death Valley) and the coldest −89.2°C (Antarctica); the coldest possible is absolute zero, −273.15°C.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 EP.85 + EP.87｜${T('聲音小精靈的接力賽、熱的魔法師', 'The sound sprites\' relay race and the heat wizard')}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》兩集：聲音小精靈怎麼推推擠擠、大小聲和高低音、聲音在水和桌子裡跑多快；熱的魔法師怎麼讓冰淇淋融化、打氣筒變燙、噴霧罐變冷，還有手心就能融化的金屬鎵。', 'This experiment game goes with two episodes of Science Good Listen: how sound sprites push and squeeze, loud and soft, high and low, and how fast sound runs through water and tables; and how the heat wizard melts ice cream, heats a bike pump, cools a spray can and melts the metal gallium in your hand.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的力與能量島聽 EP.85', 'Listen to EP.85 on Force & Energy Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/87/">${T('聽 EP.87 熱的魔法師', 'Listen to EP.87: the heat wizard')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); soundKey = ''; heatKey = '';
    canvas.style.touchAction = tab === 'sound' ? 'none' : 'pan-y';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) { stopRoar(); setVoice(0); } audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    bindDrag(canvas);
    canvas.addEventListener('pointerdown', (e) => {
      if (tab === 'sound') {
        const k = lvNow().kind;
        if (sg.stage === 'ready') { start(); return; }
        if (sg.stage === 'bet' && !sg.bet) { const y = wy(e.clientY - canvas.getBoundingClientRect().top); const i = clamp(Math.round((y + 120) / 84), 0, 3); bet(LANES[i]); return; }
        if (sg.stage === 'storm' && k === 'thunder' && !sg.auto) hear();
      } else if (hz.stage === 'play') {
        const id = mNow().id;
        if (id === 'extreme') return;
        ac(); heatPress(true);
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      }
    });
    const up = () => { if (tab === 'heat') heatPress(false); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  function heatPress(on) { const id = mNow().id; if (id === 'pump') hz.down = on; else if (id !== 'extreme') hz.hold = on; }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-card], [data-mi], [data-bet], [data-km], [data-safe], .cta, .ghost, #drum')) return;
    if (tab === 'sound') {
      if (sg.stage === 'storm' && (e.key === ' ' || e.key === 'Enter')) { if (!e.repeat) hear(); e.preventDefault(); return; }
      if (e.key === ' ') { if (sg.stage === 'ready' && !e.repeat) { start(); e.preventDefault(); return; } if (!e.repeat) pushKey(); e.preventDefault(); }
    } else if (hz.stage === 'play') {
      const id = mNow().id;
      if (id === 'extreme') { if (e.key === 'ArrowUp') { hz.dir = 1; e.preventDefault(); } else if (e.key === 'ArrowDown') { hz.dir = -1; e.preventDefault(); } }
      else if (e.key === ' ') { heatPress(true); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (tab === 'sound' && e.key === ' ') pullKey();
    if (tab === 'heat') { if (e.key === ' ') heatPress(false); if ((e.key === 'ArrowUp' && hz.dir === 1) || (e.key === 'ArrowDown' && hz.dir === -1)) hz.dir = 0; }
  });
  window.addEventListener('blur', () => { sg.touching = false; drag.id = null; sg.target = 0; hz.hold = false; hz.down = false; hz.dir = 0; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      fit(); shake = Math.max(0, shake - dt);
      if (sg.noteT > 0) sg.noteT -= dt;
      world();
      if (tab === 'sound') { stepSound(dt); drawSound(); } else { stepHeat(dt); drawHeat(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  sg.noteT = 0; sg.note = '';
  if (cleared().length) { sg.lv = unlockedLevel(); }
  resetRun(); setupDots();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__soundheat = {
    sg, hz, M, start, retry, demo, selectLevel, setTab, bet, push, hear, pickKm, pickSafe, selectMission, missionDone, hints,
    /** 自動玩第 i 關（隊長的節奏），但會記成你自己過關 */
    play(i) { if (i !== undefined) { sg.lv = i; sg.th = null; } resetRun(); start(); sg.auto = true; if (lvNow().kind === 'race' && sg.stage === 'bet') bet('wood'); },
    /** 用固定的節奏搖喇叭：amp 振幅、f 每秒推幾次（關掉就給 0） */
    shake(amp, f) { sg.auto = false; sg._shake = amp > 0 ? { amp, f, t0: sg.t } : null; },
    heat(on) { heatPress(on); }, dir(d) { hz.dir = d; },
    get cards() { return cards; }, get best() { return best; }, get mdone() { return mdone; }, get cam() { return cam; },
  };
})();
