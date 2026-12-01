'use strict';
// 靜電英雄——用頭髮摩擦氣球、電荷剛剛好才能完成任務（靜電氣球），再當雷雨守護者，用避雷針保護房子（雷雨守護者）。規則和數字來自 zapstorm-model.js。
(() => {
  const C = window.CONFIG, M = window.ZapModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'zap';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const hyp = (x, y) => Math.sqrt(x * x + y * y);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const starStr = (n) => `${'★'.repeat(n)}${'☆'.repeat(3 - n)}`;

  // ---------- 文字 ----------
  const ZLV = {
    paper: { ico: '📄', name: ['吸起紙片', 'Lift the paper bits'], short: ['紙片', 'Paper'], goal: ['把 6 張紙片吸上來', 'Lift all 6 paper bits'] },
    water: { ico: '💧', name: ['讓水流轉彎', 'Bend the water'], short: ['水流', 'Water'], goal: ['讓水流進花盆，澆滿它', 'Bend the water into the flower pot'] },
    repel: { ico: '🔔', name: ['同性相斥敲鈴鐺', 'Push to ring the bell'], short: ['相斥', 'Repel'], goal: ['不碰到它，推它敲鈴鐺 3 下', 'Ring the bell 3 times without touching'] },
    amber: { ico: '🟠', name: ['古希臘的琥珀', 'Ancient Greek amber'], short: ['琥珀', 'Amber'], goal: ['用琥珀把 3 根稻草搬進籃子', 'Carry 3 straws into the basket with amber'] },
  };
  const ZREADY = {
    paper: ['拖著氣球在<b>頭髮</b>上來回摩擦，電子會跑到氣球上！電荷表到<b>綠色</b>，就去把桌上的 6 張紙片吸起來。', 'Drag the balloon back and forth over the <b>hair</b> and electrons jump onto it! When the charge meter is <b>green</b>, go and lift the 6 paper bits on the table.'],
    water: ['浴室很潮濕，電會<b>漏得比較快</b>。把帶電的氣球靠近水流（<b>別碰到！</b>），讓水轉彎流進<b>花盆</b>。', 'The bathroom is damp, so charge <b>leaks faster</b>. Bring the charged balloon near the water (<b>don’t touch it!</b>) and bend it into the <b>flower pot</b>.'],
    repel: ['掛著的藍氣球也帶<b>負電</b>。兩顆都是負電就會<b>互相推開</b>！從旁邊推它去敲<b>鈴鐺</b> 3 下，別讓它撞到仙人掌。', 'The hanging blue balloon is <b>negative</b> too. Two negatives <b>push each other away</b>! Push it to ring the <b>bell</b> 3 times, and keep it away from the cactus.'],
    amber: ['很久以前，古希臘人發現：摩擦過的<b>琥珀</b>會吸起<b>稻草</b>。在貓咪的毛上摩擦琥珀，把 3 根稻草搬進籃子！電一直在漏，要快！', 'Long ago, the ancient Greeks found that rubbed <b>amber</b> picks up <b>straw</b>. Rub the amber on the cat’s fur and carry 3 straws into the basket! The charge keeps leaking, so be quick!'],
  };
  const ZFAIL = {
    over: ['<b>啪！電到手了！</b>摩擦太久，電子擠太多，從氣球跳過空氣，衝到你的手上。', '<b>Snap! A shock to your hand!</b> You rubbed too long, the electrons got too crowded and jumped across the air to your hand.'],
    zap: ['<b>啪！跳火花了！</b>電荷太多又靠近金屬，電子跳過空氣衝過去——這就是一道小小的閃電。', '<b>Snap! A spark!</b> Too much charge near metal, so the electrons leapt across the air. That is a tiny bolt of lightning.'],
    time: ['<b>時間到了！</b>', '<b>Time is up!</b>'],
    pop: ['<b>砰！氣球撞到仙人掌了！</b>你從右邊靠近，同性相斥把它推向左邊。', '<b>Pop! It hit the cactus!</b> You came from the right, so the push sent it to the left.'],
  };
  const ZFIX = {
    over: ['改進：摩擦到<b>綠色</b>就停手，不要衝進紅色。', 'Fix: stop rubbing once the meter is <b>green</b>. Stay out of the red.'],
    zap: ['改進：電荷在<b>紅色</b>的時候，離金屬旁邊的<b>紅圈</b>遠一點；或等它漏掉一點電再靠近。', 'Fix: when the meter is <b>red</b>, keep away from the <b>red ring</b> around metal, or wait for some charge to leak away.'],
    time: {
      paper: ['改進：先在頭髮上<b>用力來回摩擦</b>，電荷表變綠，再靠近紙片。', 'Fix: <b>rub hard back and forth</b> on the hair until the meter is green, then go near the paper.'],
      water: ['改進：氣球放在<b>水流上半段的左邊</b>，靠近但別碰到；電漏掉了就回去摩擦。', 'Fix: hold the balloon <b>to the left of the top half of the stream</b>, close but not touching. Rub again when the charge leaks away.'],
      repel: ['改進：推一下就<b>退開</b>，讓它盪回來再推，像推鞦韆一樣。', 'Fix: push, then <b>back off</b> and let it swing back before pushing again, like pushing a swing.'],
      amber: ['改進：多摩擦一點再出發，從<b>燈的上面</b>繞過去，一次搬一根。', 'Fix: rub a bit more before you set off, go <b>over the lamp</b> and carry one straw at a time.'],
    },
    pop: ['改進：從<b>左邊</b>推，讓它往右盪去敲鈴鐺。', 'Fix: push from the <b>left</b> so it swings right to the bell.'],
  };
  const ZWIN = {
    paper: ['<b>全部吸起來了！</b>帶負電的氣球靠近紙片，紙片裡的電荷重新排隊，靠近氣球的那一面變成正的，就被吸上來了。', '<b>Got them all!</b> When the negative balloon comes close, the charges inside the paper shuffle so the near side turns positive, and the paper is pulled up.'],
    water: ['<b>花喝到水了！</b>水流本身不帶電，可是水分子會轉向，靠近氣球的那一側被吸過去，整條水就彎了。', '<b>The flower got its drink!</b> The water has no overall charge, but its molecules turn around so the side near the balloon is pulled, and the whole stream bends.'],
    repel: ['<b>叮叮叮！</b>兩顆氣球都帶負電，沒碰到就互相推開：<b>同性相斥</b>！', '<b>Ding ding ding!</b> Both balloons are negative, so they push apart without touching: <b>like charges repel</b>!'],
    amber: ['<b>你就像古希臘人一樣！</b>希臘文的「琥珀」叫 ēlektron，英文的「電」electricity 就是從這個字來的。', '<b>Just like the ancient Greeks!</b> The Greek word for amber is ēlektron, and that is where the word electricity comes from.'],
  };
  const SLV = {
    one: { ico: '🏠', name: ['第一道閃電', 'The first bolt'], short: ['一間房', 'One house'] },
    drift: { ico: '💨', name: ['雲會飄', 'The drifting cloud'], short: ['雲會飄', 'Drifting'] },
    two: { ico: '⛈️', name: ['兩朵雷雨雲', 'Two storm clouds'], short: ['兩朵雲', 'Two clouds'] },
    franklin: { ico: '🔔', name: ['1752 富蘭克林的費城', 'Franklin’s Philadelphia, 1752'], short: ['1752', '1752'] },
  };
  const SREADY = {
    one: ['雲裡的冰晶和霰撞來撞去，<b>上面帶正電、下面帶負電</b>。電積滿了就會打閃電！閃電愛打<b>又高又近</b>的東西。<b>點屋頂</b>裝上避雷針！', 'Ice crystals and soft hail bump around in the cloud: <b>positive on top, negative underneath</b>. When it is full, lightning strikes! Lightning likes things that are <b>tall and close</b>. <b>Tap a roof</b> to put up a lightning rod!'],
    drift: ['風把雲吹著走，閃電會打在雲底下<b>最高的東西</b>上。你只有 1 根避雷針：雲飄到哪，就把它<b>搬</b>到哪！', 'The wind pushes the cloud along, and lightning hits the <b>tallest thing</b> underneath it. You have just 1 rod: <b>move it</b> to wherever the cloud goes!'],
    two: ['天黑了，還來了<b>兩朵</b>雷雨雲！你有 2 根避雷針。高高的鐘樓戴上避雷針，旁邊矮一點的房子也會比較安全。', 'It is getting dark, and <b>two</b> storm clouds are coming! You have 2 rods. With a rod on the tall clock tower, the lower houses near it are safer too.'],
    franklin: ['1752 年，富蘭克林在家裝了一根尖尖的鐵棒，一路接到地下，還掛了兩個<b>鈴鐺</b>：雲帶電的時候鈴鐺會響！今晚風很亂，守住費城的 5 道閃電。', 'In 1752 Franklin put a pointed iron rod on his house, wired all the way into the ground, with two <b>bells</b> that rang when a cloud was charged! The wind is wild tonight: protect Philadelphia from 5 bolts.'],
  };
  const SWIN = {
    one: ['<b>閃電打在避雷針上，順著電線跑進地下，房子沒事！</b>', '<b>The lightning hit the rod and ran down the wire into the ground. The house is fine!</b>'],
    drift: ['<b>雲飄到哪，你就守到哪！</b>你拿到「雷雨天的風箏」紀錄卡，看看富蘭克林做了什麼危險的事。', '<b>Wherever the cloud went, you were there!</b> You got the “storm kite” record card: see what dangerous thing Franklin did.'],
    two: ['<b>兩朵雲都擋住了！</b>最後一關：回到 1752 年的費城。', '<b>Both clouds stopped!</b> Last level: back to Philadelphia in 1752.'],
    franklin: ['<b>費城安全了！</b>1752 年 9 月，富蘭克林在家裝了避雷針和鈴鐺。後來尖尖的避雷針裝到很多房子上，讓房子不會被閃電燒掉。', '<b>Philadelphia is safe!</b> In September 1752 Franklin fitted his house with a rod and bells. Pointed lightning rods then went up on many buildings and stopped lightning fires.'],
  };
  const BNAME = { house: ['房子', 'House'], shed: ['小倉庫', 'Shed'], barn: ['穀倉', 'Barn'], tower: ['鐘樓', 'Clock tower'], church: ['教堂', 'Church'], franklin: ['富蘭克林的家', 'Franklin’s house'], statehouse: ['州議會大樓', 'State House'], tree: ['大樹', 'Tree'] };
  const BICO = { house: '🏠', shed: '🛖', barn: '🏚️', tower: '🕰️', church: '⛪', franklin: '🔔', statehouse: '🏛️', tree: '🌳' };
  const REC = {
    spark: { ico: '💥', era: ['每個冬天', 'Every winter'], name: ['啪！小小的閃電', 'Snap! A tiny bolt'], text: ['冬天摸門把被「電」一下，就是身上多出來的電子跳過空氣。閃電也是同一件事，只是大了非常非常多。', 'The little shock from a doorknob in winter is extra electrons jumping across the air. Lightning is the same thing, just very, very much bigger.'], how: ['跳火花失敗一次', 'Make a spark once'] },
    amber: { ico: '🟠', era: ['古希臘', 'Ancient Greece'], name: ['琥珀和「電」這個字', 'Amber and “electric”'], text: ['古希臘人就知道摩擦過的琥珀會吸起稻草和乾葉子。希臘文的琥珀叫 ēlektron；1600 年英國的吉爾伯特用它造了 electricus 這個字，後來變成 electricity（電）。', 'The ancient Greeks knew that rubbed amber picks up straw and dry leaves. The Greek word for amber is ēlektron; in 1600 William Gilbert in England built the word electricus from it, which later became electricity.'], how: ['過靜電氣球第 4 關', 'Clear Static level 4'] },
    kite: { ico: '🪁', era: ['1752', '1752'], name: ['雷雨天的風箏（危險！）', 'The storm kite (danger!)'], text: ['據說富蘭克林在雷雨天放風箏，想證明閃電就是電。風箏其實沒有被閃電直接打中，不然他很可能會死；1753 年，俄國科學家利赫曼做類似的實驗就被電死了。<b>千萬不要模仿！</b>', 'Franklin is said to have flown a kite in a thunderstorm to show that lightning is electricity. The kite was not hit directly, or he would probably have died; in 1753 the scientist Georg Richmann was killed trying a similar experiment in Russia. <b>Never try it!</b>'], how: ['過雷雨守護者第 2 關', 'Clear Storm level 2'] },
    rod: { ico: '🔔', era: ['1752', '1752'], name: ['富蘭克林的避雷針', 'Franklin’s lightning rod'], text: ['1752 年 9 月，富蘭克林在家裝了一根尖尖的鐵棒，接到地下，還掛了兩個鈴鐺；雲帶電的時候鈴鐺會自己響。避雷針讓閃電順著金屬線跑進地下，房子就不會燒起來。', 'In September 1752 Franklin put a pointed iron rod on his house, connected to the ground, with two bells that rang by themselves when a cloud was charged. A lightning rod lets the bolt run down a metal wire into the ground, so the house does not catch fire.'], how: ['過雷雨守護者第 4 關', 'Clear Storm level 4'] },
    hot: { ico: '🌡️', era: ['每一道閃電', 'Every bolt'], name: ['比太陽表面還燙', 'Hotter than the Sun’s surface'], text: ['閃電經過的空氣大約會熱到攝氏 2 萬 7 千多度，差不多是太陽表面的 5 倍！空氣一下子被加熱、膨脹，就變成轟隆隆的雷聲。', 'Lightning heats the air it passes through to about 27,000 °C (50,000 °F), roughly 5 times hotter than the surface of the Sun! The air expands so suddenly that it makes the boom of thunder.'], how: ['用避雷針接住 10 道閃電', 'Catch 10 bolts with rods'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-zapstorm-records', []).filter((k) => REC[k]);
  let zbest = load('kidsci-zapstorm-zap', {}); if (typeof zbest !== 'object' || !zbest || Array.isArray(zbest)) zbest = {};
  let sbest = load('kidsci-zapstorm-storm', {}); if (typeof sbest !== 'object' || !sbest || Array.isArray(sbest)) sbest = {};
  let rodTotal = +load('kidsci-zapstorm-rods', 0) || 0;
  const z = { lv: 0, s: M.start(0), stage: 'ready', tx: M.LEVELS[0].start.x, ty: M.LEVELS[0].start.y, demo: false, auto: false, tries: 1, fails: 0, acc: 0, endT: 0, earned: 0, hair: 0, sticks: [], note: '', noteT: 0, keys: { x: 0, y: 0, rub: false }, down: false, bolt: null, poof: 0, ring: 0, crackT: 0, rubHint: true };
  const st = { lv: 0, s: M.stormStart(0), stage: 'ready', demo: false, auto: false, tries: 1, fails: 0, acc: 0, endT: 0, earned: 0, bolts: [], fire: 0, autoT: 0, bell: 0, hint: {}, pick: -1, smoke: {} };
  let fresh = null, showRec = null;
  const zTop = () => Math.min(M.LEVELS.length - 1, M.LEVELS.findIndex((_, i) => !(zbest[i] >= 1)) < 0 ? M.LEVELS.length - 1 : M.LEVELS.findIndex((_, i) => !(zbest[i] >= 1)));
  const sTop = () => Math.min(M.STORM.length - 1, M.STORM.findIndex((_, i) => !(sbest[i] >= 1)) < 0 ? M.STORM.length - 1 : M.STORM.findIndex((_, i) => !(sbest[i] >= 1)));
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); fresh = id; save('kidsci-zapstorm-records', records);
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
  // 這個實驗多出來的聲音：劈啪、火花、鈴鐺、雷聲、氣球爆掉
  function crackle(k = 0.5) { burst('highpass', 5200, 3000, 0.035, 0.03 + 0.07 * k); }
  function snap() { burst('highpass', 6000, 1500, 0.09, 0.55); tone('square', 1900, 300, 0.12, 0.12); burst('bandpass', 2400, 700, 0.3, 0.3, 0.03, 1.2); try { if (!reduce && navigator.vibrate) navigator.vibrate([60, 30, 90]); } catch { /* 沒關係 */ } }
  function bellSound() { tone('sine', 1568, 1560, 0.9, 0.12); tone('sine', 3136, 3120, 0.5, 0.05); tone('triangle', 784, 780, 0.6, 0.05); }
  function thunder(power = 0.9) { burst('highpass', 7000, 2000, 0.12, 0.6); setTimeout(() => boom(power), reduce ? 0 : 180); }
  function balloonPop() { burst('highpass', 3500, 600, 0.14, 0.7); tone('square', 300, 60, 0.18, 0.18); }
  function sadHorn() { tone('sawtooth', 392, 370, 0.3, 0.07); tone('sawtooth', 370, 349, 0.3, 0.07, 0.3); tone('sawtooth', 349, 262, 0.7, 0.07, 0.6); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, flash = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  const VIEW = { zap: { x0: -480, x1: 420, y0: -262, y1: 252 }, storm: { x0: -400, x1: 400, y0: -335, y1: 285 } };
  const view = { ...VIEW.zap };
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
  function fillGrad(y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g; }
  function bg(top, low) { screen(); ctx.fillStyle = fillGrad(0, ch, [[0, top], [1, low]]); ctx.fillRect(0, 0, cw, ch); world(); }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 700) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vy -= 14 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 16; }
      else if (p.kind === 'fire') { p.vx *= 1 - dt * 2; p.vy -= 60 * dt; p.r *= 1 - dt * 0.8; }
      else if (p.kind === 'drop' || p.kind === 'shred') p.vy += 500 * dt;
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 200 * dt; }
      else if (p.kind === 'elec') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '90,90,100'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'fire') { ctx.fillStyle = a > 0.6 ? `rgba(255,240,170,${a})` : a > 0.3 ? `rgba(255,160,50,${a})` : `rgba(220,70,40,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(${p.col || '255,240,140'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(170,225,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'shred') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.globalAlpha = Math.min(1, a * 2); ctx.fillRect(-p.r, -p.r * 0.35, p.r * 2, p.r * 0.7); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'elec') { ctx.globalAlpha = Math.min(1, a * 1.6); minus(p.x, p.y, p.r); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 300); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  /** 鋸齒狀的閃電路徑（含分岔），一次產生，畫的時候不再變。 */
  function zigzag(x0, y0, x1, y1, n = 10, jit = 0.22) {
    const pts = [[x0, y0]], len = hyp(x1 - x0, y1 - y0);
    for (let i = 1; i < n; i++) { const t = i / n; pts.push([mix(x0, x1, t) + rnd(-1, 1) * len * jit / 2, mix(y0, y1, t) + rnd(-1, 1) * len * jit / 5]); }
    pts.push([x1, y1]);
    return pts;
  }
  function makeBolt(x0, y0, x1, y1, n = 12, branches = 3) {
    const main = zigzag(x0, y0, x1, y1, n, 0.3), br = [];
    for (let k = 0; k < branches; k++) { const i = 2 + Math.floor(rnd(n - 4)), p = main[i]; br.push(zigzag(p[0], p[1], p[0] + rnd(-90, 90), p[1] + rnd(40, 110), 5, 0.4)); }
    return { main, br };
  }
  function drawPath(pts, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
  function drawBolt(b, a = 1) {
    ctx.globalAlpha = a;
    for (const p of b.br) { drawPath(p, 5, 'rgba(170,190,255,.35)'); drawPath(p, 1.6, '#eef2ff'); }
    drawPath(b.main, 14, 'rgba(150,170,255,.35)'); drawPath(b.main, 6, 'rgba(210,225,255,.85)'); drawPath(b.main, 2.4, '#ffffff');
    ctx.globalAlpha = 1;
  }
  function plus(x, y, r = 6, col = '#ff9b8a') { ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.6, r * 0.42); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); }
  function minus(x, y, r = 6, col = '#9fd8ff') { ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.6, r * 0.42); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.stroke(); }

  // =====================================================================
  // ---------- 玩法一：靜電氣球 ----------
  // =====================================================================
  const DT = 1 / 120;
  const zlv = () => M.level(z.lv);
  function zReset() {
    const lv = zlv();
    Object.assign(z, { s: M.start(z.lv), stage: 'ready', tx: lv.start.x, ty: lv.start.y, acc: 0, endT: 0, earned: 0, hair: 0, sticks: [], noteT: 0, bolt: null, poof: 0, ring: 0, demo: false, auto: false, down: false, rubHint: true });
    z.keys = { x: 0, y: 0, rub: false };
    parts.length = 0; stopRoar();
  }
  function zSelect(i) {
    if (i > zTop() || z.stage === 'play' || !M.LEVELS[i]) return;
    ac(); z.lv = i; z.tries = 1; z.fails = 0; showRec = null; zReset(); pop(560, 0.1); renderPanel();
  }
  function zStart(demo = false) {
    if (z.stage === 'play') return;
    ac(); if (z.stage !== 'ready') zReset();
    z.demo = !!demo; z.stage = 'play'; showRec = null; fresh = null;
    tone('sine', 300, 700, 0.3, 0.1); renderPanel(); scrollToStage();
  }
  function zRetry() { if (z.stage === 'play') return; z.tries++; zReset(); zStart(); }
  function zDemo() { if (z.stage === 'play') return; zReset(); zStart(true); }
  function scrollToStage() {
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function zEnd(r) {
    const lv = zlv(), s = z.s;
    z.endT = 0; stopRoar(); z.down = false;
    if (r === 'ok') {
      z.stage = 'win'; z.earned = M.stars(s, lv);
      confetti(s.x, s.y); ding(); setTimeout(() => ding(), 240); setTimeout(() => tone('triangle', 1046, 1046, 0.4, 0.1), 480);
      floatText(T('成功了！', 'You did it!'), 0, -120);
      if (!z.demo) {
        if (!(zbest[z.lv] >= z.earned)) { zbest[z.lv] = z.earned; save('kidsci-zapstorm-zap', zbest); }
        if (lv.id === 'amber') unlock('amber');
      }
    } else {
      z.stage = 'fail'; if (!z.demo) z.fails++;
      if (r === 'zap' || r === 'over') {
        const m = r === 'zap' ? lv.metals.find((k) => k.id === s.zapAt) || lv.metals[0] : null;
        const tx = m ? m.x : s.x + 6, ty = m ? m.y : s.y + M.BR + 78;
        z.bolt = makeBolt(s.x, s.y + (m ? 0 : M.BR), tx, ty, 9, 2); z.boltT = 0.5;
        flash = reduce ? 0.4 : 1; if (!reduce) shake = 0.5; snap(); setTimeout(() => boom(0.35), 60);
        for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 260); puff(tx, ty, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.5), rnd(0.3, 0.8), '200,220,255'); }
        z.poof = 1; z.s = { ...s, q: 0 };
        if (!z.demo) unlock('spark');
      } else if (r === 'pop') {
        const h = M.pendPos(lv.pend, s.th);
        balloonPop(); if (!reduce) shake = 0.3;
        for (let i = 0; i < 26; i++) { const a = rnd(6.28), v = rnd(80, 280); puff(h.x, h.y, Math.cos(a) * v, Math.sin(a) * v - 60, 'shred', rnd(3, 7), rnd(0.8, 1.5), '#5aa7ff'); }
        z.popped = true;
      } else { sadHorn(); }
    }
    renderPanel();
  }
  function zInput() {
    const lv = zlv(), s = z.s;
    if (z.demo || z.auto) return M.autopilot(s, lv);
    // 鍵盤：方向鍵移動；在頭髮上按住空白鍵就會來回摩擦
    if (z.keys.x || z.keys.y) { z.tx = clamp(s.x + z.keys.x * 90, -400, 400); z.ty = clamp(s.y + z.keys.y * 90, -240, 200); }
    if (z.keys.rub && M.inRub(lv, s.x, s.y)) return { x: lv.rub.x + Math.sin(time * 14) * lv.rub.rx * 0.7, y: s.y };
    return { x: z.tx, y: z.ty };
  }
  function stepZap(dt) {
    stepParts(dt);
    z.noteT = Math.max(0, z.noteT - dt); z.ring = Math.max(0, z.ring - dt * 2.5); z.poof = Math.max(0, z.poof - dt * 0.25);
    if (z.boltT > 0) z.boltT -= dt;
    const lv = zlv();
    if (z.stage === 'play') {
      z.acc += dt;
      while (z.acc >= DT && z.stage === 'play') {
        z.acc -= DT;
        const inp = zInput(), q0 = z.s.q, rub = z.s.rubbed, keepRub = z.s._rub;
        const r = M.step(z.s, inp, DT, lv); z.s = r.s; z.s._rub = keepRub;
        if (z.s.rubbed > rub) {
          z.crackT -= DT; if (z.crackT <= 0) { z.crackT = 0.06 + rnd(0.05); crackle(z.s.q / 100); }
          if (Math.random() < DT * 22) { const hx = lv.rub.x + rnd(-lv.rub.rx, lv.rub.rx) * 0.7, hy = lv.rub.y + rnd(-10, 20); puff(hx, hy, (z.s.x - hx) * 3, (z.s.y - hy) * 3, 'elec', 5, 0.3); }
          if (z.s.rubbed > 300) z.rubHint = false;
        }
        for (const e of r.ev) zEvent(e, q0);
        if (z.s.result) { zEnd(z.s.result); break; }
      }
      // 電荷很多：氣球表面劈啪
      if (z.stage === 'play' && z.s.q > M.SPARK_Q && Math.random() < dt * (z.s.q - M.SPARK_Q) * 0.5) {
        const a = rnd(6.28); puff(z.s.x + Math.cos(a) * M.BR, z.s.y + Math.sin(a) * M.BR, Math.cos(a) * 40, Math.sin(a) * 40, 'spark', rnd(1, 2.2), rnd(0.1, 0.25), '210,230,255');
        if (Math.random() < 0.3) crackle(0.8);
      }
    } else z.endT += dt;
    // 頭髮（或貓毛）帶正電，會被氣球吸過去、豎起來
    const dist = hyp(z.s.x - lv.rub.x, z.s.y - lv.rub.y);
    const want = clamp(z.s.q / 70, 0, 1.2) * clamp(1.3 - dist / 320, 0.25, 1);
    z.hair += (Math.max(want, z.poof) - z.hair) * Math.min(1, dt * 6);
    updateZap();
  }
  function zEvent(e, q0) {
    const lv = zlv(), s = z.s;
    if (e === 'lift') {
      pop(900 + rnd(300), 0.08); floatText('+1', s.x, s.y - 50);
      if (lv.bits) { const b = s.bits.filter((k) => k.on).at(-1); z.sticks.push({ a: Math.atan2(b.y - s.y, b.x - s.x), col: ['#fff3a8', '#ffc2d6', '#b9f2ff', '#c9f7c0', '#ffd8a8', '#e3ccff'][z.sticks.length % 6], from: [b.x, b.y], t: 0 }); }
    } else if (e === 'ring') {
      bellSound(); z.ring = 1; floatText(T('叮！', 'Ding!'), 270, -40);
    } else if (e === 'deliver') {
      ding(); floatText('+1', lv.basket.x, lv.basket.y - 70);
    } else if (e === 'drop') {
      tone('sine', 500, 250, 0.25, 0.08); z.note = 'drop'; z.noteT = 2.5;
    } else if (e === 'wet') {
      burst('bandpass', 1400, 400, 0.4, 0.3); z.note = 'wet'; z.noteT = 3;
      for (let i = 0; i < 18; i++) puff(s.x + rnd(-20, 20), s.y + rnd(-20, 20), rnd(-160, 160), rnd(-200, 40), 'drop', rnd(2, 4), rnd(0.5, 1));
    } else if (e === 'fill') {
      if (Math.random() < 0.05) pop(700 + rnd(500), 0.03);
    }
  }

  // ---- 畫：房間、小朋友、貓 ----
  function drawRoom(lv) {
    if (lv.id === 'amber') {
      bg('#f6b26b', '#7a4a7e');
      // 古希臘：柱子、遠方的海
      ctx.fillStyle = '#6f8fc0'; ctx.fillRect(-600, 40, 1200, 60);
      ctx.fillStyle = '#ffe3a3'; ctx.beginPath(); ctx.arc(160, 30, 60, Math.PI, 0); ctx.fill();
      for (const x of [-380, -40, 360]) { ctx.fillStyle = '#efe4cf'; ctx.fillRect(x - 22, -262, 44, 460); ctx.fillStyle = '#d6c7aa'; for (let k = -12; k <= 12; k += 8) ctx.fillRect(x + k - 1.5, -240, 3, 420); ctx.fillStyle = '#f7efdc'; ctx.fillRect(x - 32, -262, 64, 22); ctx.fillRect(x - 30, 180, 60, 18); }
      ctx.fillStyle = '#c9b48d'; ctx.fillRect(-600, M.FLOOR, 1200, 120);
      ctx.strokeStyle = 'rgba(120,90,50,.35)'; ctx.lineWidth = 2; for (let x = -560; x < 600; x += 80) { ctx.beginPath(); ctx.moveTo(x, M.FLOOR); ctx.lineTo(x - 40, M.FLOOR + 60); ctx.stroke(); }
      return;
    }
    if (lv.id === 'water') {
      bg('#cfe9f2', '#9cc9da');
      ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let y = -260; y < M.FLOOR; y += 46) for (let x = -440 + ((y / 46) % 2) * 23; x < 440; x += 46) ctx.fillRect(x + 2, y + 2, 42, 42);
      ctx.fillStyle = '#7fa8b8'; ctx.fillRect(-600, M.FLOOR, 1200, 120);
      return;
    }
    bg('#ffe7c2', '#f3c993');
    ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = -440; x < 440; x += 60) ctx.fillRect(x, -262, 28, 460);
    // 窗戶
    ctx.fillStyle = '#9fd1f0'; ctx.fillRect(-40, -220, 150, 120); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.strokeRect(-40, -220, 150, 120); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(35, -220); ctx.lineTo(35, -100); ctx.moveTo(-40, -160); ctx.lineTo(110, -160); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(0 + Math.sin(time * 0.2) * 20, -190, 26, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b77b4c'; ctx.fillRect(-600, M.FLOOR, 1200, 120);
    ctx.fillStyle = '#a06a3f'; for (let x = -600; x < 600; x += 70) ctx.fillRect(x, M.FLOOR, 3, 120);
  }
  function drawKid(lv) {
    const hx = lv.rub.x, top = lv.rub.y, s = z.s, up = clamp(z.hair, 0, 1.3), poof = z.poof;
    const fx = hx, fy = top + 70;
    // 身體
    ctx.fillStyle = '#4f8fd8'; ctx.beginPath(); ctx.roundRect(fx - 62, fy + 50, 124, 200, 40); ctx.fill();
    ctx.fillStyle = '#ffd5b0'; ctx.fillRect(fx - 14, fy + 36, 28, 22);
    // 臉
    ctx.fillStyle = '#ffd5b0'; ctx.beginPath(); ctx.arc(fx, fy, 56, 0, 7); ctx.fill();
    const look = Math.atan2(s.y - fy, s.x - fx);
    for (const d of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(fx + d * 20, fy - 4, 10, 12, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2b2233'; ctx.beginPath(); ctx.arc(fx + d * 20 + Math.cos(look) * 4, fy - 4 + Math.sin(look) * 4, 5.5, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,120,120,.35)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + d * 34, fy + 14, 9, 6, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#7a3b2a'; ctx.lineWidth = 3; ctx.beginPath();
    if (z.stage === 'fail' && poof > 0.2) { ctx.ellipse(fx, fy + 24, 9, 11, 0, 0, 7); } else if (up > 0.4) ctx.arc(fx, fy + 16, 14, 0.15 * Math.PI, 0.85 * Math.PI); else ctx.arc(fx, fy + 18, 9, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    // 頭髮：一根一根，帶正電時被氣球吸過去、豎起來
    const ang = Math.atan2(s.y - (top + 30), s.x - hx);
    for (let i = 0; i < 26; i++) {
      const u = i / 25, base = Math.PI * (1.08 + u * 0.84), bx = fx + Math.cos(base) * 50, by = fy - 8 + Math.sin(base) * 50;
      const lift = clamp(up, 0, 1.2), rest = base + (u < 0.5 ? -1 : 1) * 0.9;   // 平常頭髮往兩邊垂下
      let a = mix(rest, mix(base, ang, 0.55) + (u - 0.5) * 0.4, clamp(lift, 0, 1));
      if (poof > 0.05) a = mix(a, base, poof);
      const len = 12 + lift * 38 + poof * 34 + Math.sin(i * 7.3) * 4;
      ctx.strokeStyle = poof > 0.3 ? '#3a2a22' : '#5a3a26'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.cos(mix(base, a, 0.5)) * len * 0.6, by + Math.sin(mix(base, a, 0.5)) * len * 0.6, bx + Math.cos(a) * len, by + Math.sin(a) * len); ctx.stroke();
    }
    ctx.fillStyle = '#5a3a26'; ctx.beginPath(); ctx.arc(fx, fy - 8, 54, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    if (poof > 0.2) for (let k = 0; k < 3; k++) { ctx.fillStyle = `rgba(80,80,90,${0.35 * poof})`; ctx.beginPath(); ctx.arc(fx - 30 + k * 30, top - 40 - k * 6 - (1 - poof) * 40, 16, 0, 7); ctx.fill(); }
    // 頭髮帶正電
    const n = Math.round(clamp(z.s.q / 12, 0, 8));
    for (let k = 0; k < n; k++) { const a = Math.PI * (1.15 + (k + 0.5) / 8 * 0.7); plus(fx + Math.cos(a) * 70, fy + Math.sin(a) * 70, 5.5, '#ff6b5a'); }
  }
  function drawCat(lv) {
    const cx = lv.rub.x, cy = lv.rub.y + 22, up = clamp(z.hair, 0, 1.3), poof = z.poof;
    ctx.fillStyle = '#c47a3c'; ctx.beginPath(); ctx.moveTo(cx + 80, cy + 10); ctx.quadraticCurveTo(cx + 150, cy - 10, cx + 130, cy - 60 - poof * 20); ctx.lineWidth = 12; ctx.strokeStyle = '#c47a3c'; ctx.stroke();
    // 身體＋毛（豎起來）
    ctx.fillStyle = '#e09a55'; ctx.beginPath(); ctx.ellipse(cx, cy, 92, 42, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 30; i++) {
      const u = i / 29, a = Math.PI * (1.05 + u * 0.9), bx = cx + Math.cos(a) * 90, by = cy + Math.sin(a) * 40;
      const len = 8 + up * 16 + poof * 22;
      ctx.strokeStyle = i % 3 ? '#e09a55' : '#b86a2c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len * 1.2); ctx.stroke();
    }
    ctx.strokeStyle = '#b86a2c'; ctx.lineWidth = 6; for (const k of [-40, -10, 20]) { ctx.beginPath(); ctx.moveTo(cx + k, cy - 38); ctx.lineTo(cx + k + 8, cy - 14); ctx.stroke(); }
    // 頭
    const hx = cx - 96, hy = cy - 14;
    ctx.fillStyle = '#e09a55'; ctx.beginPath(); ctx.arc(hx, hy, 34, 0, 7); ctx.fill();
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + d * 12, hy - 28); ctx.lineTo(hx + d * 30, hy - 50 - poof * 8); ctx.lineTo(hx + d * 32, hy - 16); ctx.fill(); }
    const angry = z.stage === 'fail' && poof > 0.2;
    ctx.fillStyle = '#2b2233';
    for (const d of [-1, 1]) { ctx.beginPath(); if (angry) { ctx.ellipse(hx + d * 12, hy - 4, 6, 6, 0, 0, 7); } else ctx.ellipse(hx + d * 12, hy - 4, 3.5, up > 0.3 ? 7 : 2.4, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ff8fa3'; ctx.beginPath(); ctx.moveTo(hx - 4, hy + 6); ctx.lineTo(hx + 4, hy + 6); ctx.lineTo(hx, hy + 11); ctx.fill();
    ctx.strokeStyle = '#fff5e6'; ctx.lineWidth = 1.5; for (const d of [-1, 1]) for (const k of [-4, 3]) { ctx.beginPath(); ctx.moveTo(hx + d * 10, hy + 9 + k * 0.4); ctx.lineTo(hx + d * 40, hy + 6 + k * 1.6); ctx.stroke(); }
    if (z.stage === 'play' && z.s.rubbed > 0 && hyp(z.s.x - cx, z.s.y - lv.rub.y) < 110) label(T('呼嚕～', 'purr~'), cx + 20, cy - 80, { size: 12, color: '#fff3d6' });
    if (angry) label(T('喵嗚！', 'MEOW!'), hx, hy - 66, { size: 16, color: '#ffd34d' });
    const n = Math.round(clamp(z.s.q / 12, 0, 8));
    for (let k = 0; k < n; k++) plus(cx - 70 + k * 20, cy - 64 - (k % 2) * 8, 5.5, '#ff6b5a');
  }
  // ---- 畫：氣球、琥珀 ----
  function drawBalloon(x, y, q, col = ['#ff6f7d', '#d93a52'], r = M.BR, hand = true) {
    // 線和手
    if (hand) ctx.strokeStyle = 'rgba(255,255,255,.85)', ctx.lineWidth = 1.5, ctx.beginPath(), ctx.moveTo(x, y + r + 6), ctx.bezierCurveTo(x - 10, y + r + 30, x + 10, y + r + 50, x + 2, y + r + 74), ctx.stroke();
    if (hand) { ctx.fillStyle = '#ffd5b0'; ctx.beginPath(); ctx.ellipse(x + 2, y + r + 84, 12, 10, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#e2a982'; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (q > M.SPARK_Q) { const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.9); g.addColorStop(0, `rgba(180,210,255,${0.25 + 0.4 * (q - M.SPARK_Q) / 40})`); g.addColorStop(1, 'rgba(180,210,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, 7); ctx.fill(); }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1);
    g.addColorStop(0, '#fff'); g.addColorStop(0.18, col[0]); g.addColorStop(1, col[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * 0.92, r, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col[1]; ctx.beginPath(); ctx.moveTo(x - 6, y + r + 6); ctx.lineTo(x + 6, y + r + 6); ctx.lineTo(x, y + r - 2); ctx.fill();
    // 負電：小小的「−」在氣球上跑
    const n = Math.round(clamp(q / 8, 0, 13));
    for (let k = 0; k < n; k++) { const a = k * 2.4 + time * 0.8, rr = r * (0.35 + 0.45 * ((k * 0.37) % 1)); minus(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 5, '#eaf6ff'); }
  }
  function drawAmber(x, y, q) {
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + 28); ctx.lineTo(x, y + 70); ctx.stroke();
    ctx.fillStyle = '#ffd5b0'; ctx.beginPath(); ctx.ellipse(x, y + 80, 12, 10, 0, 0, 7); ctx.fill();
    if (q > M.SPARK_Q) { const g = ctx.createRadialGradient(x, y, 20, x, y, 62); g.addColorStop(0, `rgba(255,220,150,${0.3 + 0.4 * (q - M.SPARK_Q) / 40})`); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 62, 0, 7); ctx.fill(); }
    const g = ctx.createRadialGradient(x - 10, y - 12, 3, x, y, 40);
    g.addColorStop(0, '#fff4c4'); g.addColorStop(0.3, '#ffb93b'); g.addColorStop(1, '#b8580c');
    ctx.fillStyle = g; ctx.beginPath();
    const pts = [[-30, -6], [-18, -30], [12, -33], [33, -10], [28, 22], [2, 33], [-26, 22]];
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b))); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,0,.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(80,40,0,.5)'; ctx.beginPath(); ctx.ellipse(x + 6, y + 4, 4, 2.4, 0.5, 0, 7); ctx.fill();   // 琥珀裡的小蟲
    const n = Math.round(clamp(q / 9, 0, 11));
    for (let k = 0; k < n; k++) { const a = k * 2.4 + time * 0.8, rr = 22 * ((k * 0.37) % 1); minus(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 4.5, '#fff8e0'); }
  }
  // ---- 畫：金屬和火花範圍 ----
  function drawMetal(m, lv) {
    if (m.id === 'lamp' && lv.id === 'paper') {
      ctx.fillStyle = '#7a8796'; ctx.fillRect(m.x + 20, 80, 8, 90); ctx.beginPath(); ctx.ellipse(m.x + 24, 172, 30, 8, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(-0.5);
      ctx.fillStyle = fillGrad(-20, 20, [[0, '#e9eef3'], [1, '#8d98a5']]); ctx.beginPath(); ctx.moveTo(-26, 18); ctx.lineTo(-14, -18); ctx.lineTo(14, -18); ctx.lineTo(26, 18); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,170,.9)'; ctx.beginPath(); ctx.ellipse(0, 18, 24, 6, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#7a8796'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(m.x + 24, 82); ctx.lineTo(m.x + 10, m.y + 12); ctx.stroke();
    } else if (m.id === 'lamp') {   // 古希臘的青銅油燈台
      ctx.fillStyle = fillGrad(m.y - 30, M.FLOOR, [[0, '#d99a4e'], [1, '#7a4a1c']]);
      ctx.fillRect(m.x - 5, m.y + 10, 10, M.FLOOR - m.y - 10); ctx.beginPath(); ctx.ellipse(m.x, M.FLOOR - 4, 34, 9, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(m.x, m.y + 6, 32, 12, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(m.x - 32, m.y - 2, 64, 8);
      ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.ellipse(m.x + 26, m.y - 10 - Math.sin(time * 9) * 2, 6, 12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.ellipse(m.x + 26, m.y - 6, 3, 6, 0, 0, 7); ctx.fill();
      label(T('青銅燈台', 'Bronze lamp'), m.x, m.y + 30, { size: 11, color: '#fff3d6' });
    } else if (m.id === 'tap') {
      ctx.fillStyle = fillGrad(-200, -130, [[0, '#f4f7fb'], [1, '#8f9cab']]);
      ctx.fillRect(m.x + 10, -262, 22, 80); ctx.beginPath(); ctx.roundRect(m.x - 34, -186, 70, 24, 10); ctx.fill();
      ctx.fillRect(lv.faucet.x - 9, -170, 18, 20);
      ctx.fillStyle = '#d3dbe4'; ctx.beginPath(); ctx.roundRect(m.x - 10, -206, 46, 12, 6); ctx.fill();
    } else if (m.id === 'bell') {
      const sw = Math.sin(time * 22) * 0.35 * z.ring;
      ctx.strokeStyle = '#6b5a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(m.x, -262); ctx.lineTo(m.x, m.y - 26); ctx.stroke();
      ctx.save(); ctx.translate(m.x, m.y - 26); ctx.rotate(sw);
      ctx.fillStyle = fillGrad(0, 50, [[0, '#ffe08a'], [1, '#c88a1e']]); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-20, 8, -22, 40); ctx.lineTo(22, 40); ctx.quadraticCurveTo(20, 8, 8, 0); ctx.fill();
      ctx.fillStyle = '#8a5a10'; ctx.beginPath(); ctx.arc(0, 44, 6, 0, 7); ctx.fill(); ctx.restore();
      if (z.ring > 0.1) for (const d of [-1, 1]) { ctx.strokeStyle = `rgba(255,240,170,${z.ring})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(m.x, m.y, 40 + (1 - z.ring) * 20, d > 0 ? -0.6 : Math.PI - 0.6, d > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); }
    }
  }
  function drawHalo(m, q) {
    const r = M.sparkR(q); if (r <= 0) return;
    const R = m.r + r;
    ctx.fillStyle = `rgba(255,80,70,${0.08 + 0.1 * Math.sin(time * 10) ** 2})`; ctx.beginPath(); ctx.arc(m.x, m.y, R, 0, 7); ctx.fill();
    ctx.setLineDash([8, 6]); ctx.lineDashOffset = -time * 30; ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(m.x, m.y, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    // 金屬上的小火花
    for (let k = 0; k < 3; k++) { const a = rnd(6.28); drawPath(zigzag(m.x + Math.cos(a) * m.r, m.y + Math.sin(a) * m.r, m.x + Math.cos(a) * (m.r + r * 0.5), m.y + Math.sin(a) * (m.r + r * 0.5), 3, 0.5), 1.4, 'rgba(255,230,200,.8)'); }
    label(T('⚡ 火花範圍', '⚡ Spark zone'), m.x, m.y - R - 12, { size: 12, color: '#ffb3a8' });
  }
  // ---- 各關的東西 ----
  function drawTable(x0, x1, y) {
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(x0, y, x1 - x0, 12); ctx.fillStyle = '#6e4526'; ctx.fillRect(x0 + 10, y + 12, 12, M.FLOOR - y - 12); ctx.fillRect(x1 - 22, y + 12, 12, M.FLOOR - y - 12);
  }
  function drawPaperLevel(lv) {
    drawTable(-90, 360, 178);
    z.s.bits.forEach((b, i) => {
      if (b.on) return;
      const col = ['#fff3a8', '#ffc2d6', '#b9f2ff', '#c9f7c0', '#ffd8a8', '#e3ccff'][i % 6];
      const near = z.s.q >= lv.need && hyp(b.x - z.s.x, b.y - z.s.y) - M.BR < M.reachOf(z.s.q, lv.need, lv.reach) * 1.5;
      const jig = near || (z.s.q > 5 && hyp(b.x - z.s.x, b.y - z.s.y) < 160) ? Math.sin(time * 40 + i) * 2 : 0;
      ctx.save(); ctx.translate(b.x, b.y + jig); ctx.rotate(i * 0.7 + jig * 0.05); ctx.fillStyle = col; ctx.fillRect(-10, -6, 20, 12); ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.strokeRect(-10, -6, 20, 12); ctx.restore();
    });
  }
  function drawSticks(dt) {
    // 吸上來的紙片黏在氣球表面
    for (const k of z.sticks) {
      k.t = Math.min(1, k.t + dt * 4);
      const tx = z.s.x + Math.cos(k.a) * (M.BR + 2), ty = z.s.y + Math.sin(k.a) * (M.BR + 2);
      const x = mix(k.from[0], tx, k.t), y = mix(k.from[1], ty, k.t);
      ctx.save(); ctx.translate(x, y); ctx.rotate(k.a + Math.PI / 2); ctx.fillStyle = k.col; ctx.fillRect(-9, -5, 18, 10); ctx.restore();
    }
  }
  function drawWaterLevel(lv) {
    const f = lv.faucet, p = lv.pot;
    // 洗手台
    ctx.fillStyle = '#f4f8fb'; ctx.beginPath(); ctx.roundRect(f.x - 80, lv.sinkY - 6, 170, 40, 10); ctx.fill(); ctx.fillStyle = '#bcd0dc'; ctx.beginPath(); ctx.ellipse(f.x, lv.sinkY + 2, 66, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e7eef3'; ctx.fillRect(f.x - 20, lv.sinkY + 34, 40, M.FLOOR - lv.sinkY);
    // 水流
    const w = M.stream(lv, z.stage === 'play' || z.stage === 'win' ? z.s.q : 0, z.s.x, z.s.y);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(90,170,230,.75)'; ctx.lineWidth = 9; ctx.beginPath(); w.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + Math.sin(y * 0.08 + time * 30) * 0.8, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,248,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); w.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x - 1.5, y) : ctx.moveTo(x - 1.5, y))); ctx.stroke();
    const end = w.pts.at(-1);
    if (Math.random() < 0.6) puff(end[0], Math.min(end[1], w.inPot ? p.y : lv.sinkY), rnd(-60, 60), rnd(-120, -40), 'drop', rnd(1.5, 3), rnd(0.2, 0.4));
    // 花盆和花：水越多，花開越大
    const fl = (z.s.fill || 0) / 100;
    ctx.strokeStyle = '#3f9a4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p.x, p.y + 4); ctx.quadraticCurveTo(p.x + 10 - fl * 10, p.y - 40, p.x + (1 - fl) * 30, p.y - 40 - fl * 50); ctx.stroke();
    const hx = p.x + (1 - fl) * 30, hy = p.y - 40 - fl * 50;
    ctx.fillStyle = '#5cbf5e'; ctx.beginPath(); ctx.ellipse(p.x - 14, p.y - 22, 14, 6, -0.5, 0, 7); ctx.fill();
    const pr = 7 + fl * 12;
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + time * 0.3; ctx.fillStyle = fl > 0.5 ? '#ff7aa8' : '#c08aa0'; ctx.beginPath(); ctx.ellipse(hx + Math.cos(a) * pr, hy + Math.sin(a) * pr + (1 - fl) * 6, pr * 0.7, pr * 0.42, a, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(hx, hy + (1 - fl) * 6, 6 + fl * 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#c8643a'; ctx.beginPath(); ctx.moveTo(p.x - p.w / 2, p.y); ctx.lineTo(p.x + p.w / 2, p.y); ctx.lineTo(p.x + p.w / 2 - 10, M.FLOOR); ctx.lineTo(p.x - p.w / 2 + 10, M.FLOOR); ctx.fill();
    ctx.fillStyle = '#e07a4a'; ctx.fillRect(p.x - p.w / 2 - 4, p.y - 6, p.w + 8, 12);
    // 水量
    ctx.fillStyle = '#0b1626aa'; ctx.fillRect(p.x - 30, p.y + 22, 60, 9); ctx.fillStyle = '#5ab4ff'; ctx.fillRect(p.x - 30, p.y + 22, 60 * fl, 9);
    if (w.inPot && z.stage === 'play') label(T('💧 進花盆了！', '💧 In the pot!'), p.x, p.y - 120, { size: 14, color: '#e6f6ff' });
  }
  function drawRepelLevel(lv) {
    const p = lv.pend, h = M.pendPos(p, z.s.th);
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(-200, -262, 560, 14);
    // 仙人掌
    const cxp = p.px + p.L * Math.sin(lv.cactus) - 58, cyp = M.FLOOR - 6;
    ctx.fillStyle = '#c8643a'; ctx.beginPath(); ctx.moveTo(cxp - 30, cyp - 34); ctx.lineTo(cxp + 30, cyp - 34); ctx.lineTo(cxp + 22, cyp); ctx.lineTo(cxp - 22, cyp); ctx.fill();
    ctx.fillStyle = '#3f9a4a'; ctx.beginPath(); ctx.roundRect(cxp - 16, cyp - 150, 32, 120, 16); ctx.fill(); ctx.beginPath(); ctx.roundRect(cxp - 44, cyp - 110, 16, 50, 8); ctx.fill(); ctx.fillRect(cxp - 44, cyp - 72, 30, 12); ctx.beginPath(); ctx.roundRect(cxp + 28, cyp - 130, 16, 46, 8); ctx.fill(); ctx.fillRect(cxp + 14, cyp - 96, 30, 12);
    ctx.strokeStyle = '#eaffd0'; ctx.lineWidth = 1.4; for (let k = 0; k < 14; k++) { const yy = cyp - 140 + k * 8, d = k % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(cxp + d * 16, yy); ctx.lineTo(cxp + d * 24, yy - 3); ctx.stroke(); }
    ctx.fillStyle = '#1f3a22'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(cxp + d * 6, cyp - 118, 2.6, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#1f3a22'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cxp, cyp - 108, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    // 掛著的氣球（藍色，帶負電）
    if (!(z.stage === 'fail' && z.s.result === 'pop')) {
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(h.x, h.y - p.r); ctx.stroke();
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(Math.PI);
      drawBalloon(0, 0, 0, ['#7cc4ff', '#2f7fd6'], p.r, false); ctx.restore();
      for (let k = 0; k < 5; k++) { const a = k * 1.26 + time * 0.6; minus(h.x + Math.cos(a) * 15, h.y + Math.sin(a) * 15, 5, '#eaf6ff'); }
      // 兩顆氣球之間的「推」
      if (z.s.q > 5 && z.stage === 'play') {
        const d = hyp(h.x - z.s.x, h.y - z.s.y), k = clamp(z.s.q * 40 / d, 0, 1);
        if (d < 240 && k > 0.12) { ctx.globalAlpha = k; label('⟵ ⟶', (h.x + z.s.x) / 2, (h.y + z.s.y) / 2 - 4, { size: 18, color: '#ffe08a' }); ctx.globalAlpha = 1; }
      }
    }
    ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.arc(p.px, p.py, 6, 0, 7); ctx.fill();
  }
  function drawAmberLevel(lv) {
    // 矮桌和稻草
    ctx.fillStyle = '#b07a44'; ctx.fillRect(-130, 108, 150, 10); ctx.fillStyle = '#8a5a30'; ctx.fillRect(-120, 118, 10, M.FLOOR - 118); ctx.fillRect(0, 118, 10, M.FLOOR - 118);
    // 籃子
    const b = lv.basket;
    ctx.fillStyle = '#c08a4a'; ctx.beginPath(); ctx.moveTo(b.x - b.w / 2, b.y - 20); ctx.lineTo(b.x + b.w / 2, b.y - 20); ctx.lineTo(b.x + b.w / 2 - 12, M.FLOOR); ctx.lineTo(b.x - b.w / 2 + 12, M.FLOOR); ctx.fill();
    ctx.strokeStyle = '#8a5a26'; ctx.lineWidth = 2; for (let y = b.y - 12; y < M.FLOOR; y += 10) { ctx.beginPath(); ctx.moveTo(b.x - b.w / 2 + 4, y); ctx.lineTo(b.x + b.w / 2 - 4, y); ctx.stroke(); }
    ctx.strokeStyle = '#a06a2c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(b.x, b.y - 20, b.w / 2, 8, 0, 0, 7); ctx.stroke();
    for (const w of z.s.straws) {
      if (w.st === 'in') continue;
      const wig = w.st === 'held' ? Math.sin(time * 20) * 0.08 : w.st === 'fall' ? Math.sin(time * 6) * 0.5 : 0;
      ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(wig + (w.st === 'rest' ? 0.05 : 0));
      ctx.strokeStyle = '#f2cf63'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.stroke();
      ctx.strokeStyle = '#c99a2a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(14, -2); ctx.stroke(); ctx.restore();
    }
    const n = z.s.got;
    for (let k = 0; k < n; k++) { ctx.strokeStyle = '#f2cf63'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x - 22 + k * 6, b.y - 46 + k * 3); ctx.lineTo(b.x + 18 + k * 6, b.y - 22 - k * 3); ctx.stroke(); }
    label(T('籃子', 'Basket'), b.x, M.FLOOR + 18, { size: 12, color: '#fff3d6' });
  }
  function drawZap(dt) {
    const lv = zlv(), s = z.s;
    drawRoom(lv);
    // 摩擦的地方
    if (lv.id === 'amber') drawCat(lv); else drawKid(lv);
    if (lv.bits) drawPaperLevel(lv);
    if (lv.faucet) drawWaterLevel(lv);
    if (lv.pend) drawRepelLevel(lv);
    if (lv.straws) drawAmberLevel(lv);
    for (const m of lv.metals) drawMetal(m, lv);
    if (z.stage === 'play') for (const m of lv.metals) drawHalo(m, s.q);
    // 吸力範圍
    const reach = lv.reach ? M.reachOf(s.q, lv.need, lv.reach) : 0;
    if (reach > 0 && z.stage === 'play') { ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(140,255,180,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, M.BR + reach, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    // 主角
    const over = z.stage === 'fail' && (s.result === 'over' || s.result === 'zap');
    if (lv.tool === 'amber') drawAmber(s.x, s.y, s.q); else drawBalloon(s.x, s.y, s.q, over ? ['#c9a0a8', '#7a5560'] : undefined);
    drawSticks(dt);
    drawParts();
    if (z.bolt && z.boltT > 0) drawBolt(z.bolt, clamp(z.boltT * 3, 0, 1));
    // 提示：在頭髮上來回摩擦
    if ((z.stage === 'ready' || (z.stage === 'play' && z.rubHint && !z.demo)) && lv.rub) {
      const k = Math.sin(time * 6), y = lv.rub.y - lv.rub.ry - 26;
      ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lv.rub.x - 50 + k * 8, y); ctx.lineTo(lv.rub.x + 50 + k * 8, y); ctx.stroke();
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(lv.rub.x + d * 50 + k * 8, y); ctx.lineTo(lv.rub.x + d * 40 + k * 8, y - 8); ctx.moveTo(lv.rub.x + d * 50 + k * 8, y); ctx.lineTo(lv.rub.x + d * 40 + k * 8, y + 8); ctx.stroke(); }
      // 窄螢幕（iPhone SE）：字縮小、壓到標題下面那行之下，不要疊在任務說明上
      const ny = narrow ? Math.max(y - 22, wy(44)) : y - 22;
      label(lv.id === 'amber' ? T('在貓毛上來回摩擦', 'Rub back and forth on the fur') : T('在頭髮上來回摩擦', 'Rub back and forth on the hair'), lv.rub.x + 70, ny, { size: narrow ? 12 : 15, color: '#fff3d6' });
    }
    // 上面的文字
    label(`${ZLV[lv.id].ico} ${T(`第 ${z.lv + 1} 關：`, `Level ${z.lv + 1}: `)}${L(ZLV[lv.id].name)}`, 0, wy(narrow ? 12 : 18), { size: narrow ? 13 : 15 });
    label(`${L(ZLV[lv.id].goal)} · ⏱ ${Math.ceil(s.left)}${T(' 秒', ' s')}`, 0, wy(narrow ? 28 : 38), { size: narrow ? 11 : 12.5, color: s.left < 6 && z.stage === 'play' ? '#ff9b8a' : '#ffe2b8' });
    if (z.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「⚡ 開始！」', 'Press “⚡ Start!”'), 100, narrow ? Math.max(-110, wy(66)) : -110, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (z.stage === 'play' && z.noteT > 0 && z.note === 'wet') label(T('💦 濕掉了！電被水帶走了', '💦 Wet! The water took the charge'), s.x, s.y - 60, { size: 14, color: '#e6f6ff' });
    zGauge();
  }
  function zGauge() {
    screen();
    const lv = zlv(), s = z.s, h = narrow ? clamp(ch * 0.32, 50, 90) : clamp(ch * 0.4, 90, 220), x0 = 8, y0 = narrow ? 50 : 54, w = cw < 520 ? 44 : 58;
    ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 56, 12); ctx.fill();
    const by = y0 + 28, bw = cw < 520 ? 18 : 24, bx = x0 + (w - bw) / 2, Y = (q) => by + h - (q / 100) * h;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, h);
    ctx.fillStyle = 'rgba(120,140,160,.35)'; ctx.fillRect(bx, Y(lv.need), bw, Y(0) - Y(lv.need));
    ctx.fillStyle = 'rgba(80,220,120,.32)'; ctx.fillRect(bx, Y(M.SPARK_Q), bw, Y(lv.need) - Y(M.SPARK_Q));
    ctx.fillStyle = 'rgba(255,90,70,.32)'; ctx.fillRect(bx, Y(100), bw, Y(M.SPARK_Q) - Y(100));
    const q = s.q, col = q < lv.need ? '#9fb3c8' : q < M.SPARK_Q ? '#5be28a' : '#ff6b5a';
    ctx.fillStyle = col; ctx.fillRect(bx + 4, Y(q), bw - 8, Y(0) - Y(q));
    ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 1; for (const k of [lv.need, M.SPARK_Q]) { ctx.beginPath(); ctx.moveTo(bx - 3, Y(k)); ctx.lineTo(bx + bw + 3, Y(k)); ctx.stroke(); }
    ctx.font = "800 15px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = col; ctx.fillText(`${Math.round(q)}`, x0 + w / 2, y0 + 14);
    ctx.font = "700 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('電荷', 'Charge'), x0 + w / 2, by + h + 14);
    world();
  }

  // =====================================================================
  // ---------- 玩法二：雷雨守護者 ----------
  // =====================================================================
  const slv = () => M.stormLevel(st.lv);
  function sReset() {
    Object.assign(st, { s: M.stormStart(st.lv), stage: 'ready', acc: 0, endT: 0, earned: 0, bolts: [], fire: 0, autoT: 0, bell: 0, demo: false, auto: false, smoke: {} });
    parts.length = 0; stopRoar();
  }
  function sSelect(i) {
    if (i > sTop() || st.stage === 'play' || !M.STORM[i]) return;
    ac(); st.lv = i; st.tries = 1; st.fails = 0; showRec = null; sReset(); pop(560, 0.1); renderPanel();
  }
  function sStart(demo = false) {
    if (st.stage === 'play') return;
    ac(); if (st.stage !== 'ready') sReset();
    st.demo = !!demo; st.stage = 'play'; showRec = null; fresh = null;
    burst('lowpass', 600, 200, 1.2, 0.2); renderPanel(); scrollToStage();
  }
  function sRetry() { if (st.stage === 'play') return; st.tries++; sReset(); sStart(); }
  function sDemo() { if (st.stage === 'play') return; sReset(); sStart(true); }
  function tapRod(i) {
    if (st.stage !== 'play' || st.demo || !slv().bld[i]) return;
    ac(); doTap(i);
  }
  function doTap(i) {
    const lv = slv(), b = lv.bld[i];
    if (b.k === 'tree') { tone('sine', 300, 200, 0.2, 0.08); floatText(T('樹不行！', 'Not a tree!'), b.x, M.GROUND - b.h - 40); return; }
    const had = st.s.rods.includes(i);
    st.s = M.toggleRod(st.s, lv, i);
    if (had) pop(400, 0.08); else { tone('square', 700, 1200, 0.08, 0.06); pop(1000, 0.08); }
    renderPanelSoon();
  }
  function sEnd() {
    if (st.stage !== 'ending') return;
    const lv = slv(), s = st.s; st.endT = 0; stopRoar();
    if (s.result === 'ok') {
      st.stage = 'win'; st.earned = M.stormStars(s, lv);
      confetti(0, -80); ding(); setTimeout(() => ding(), 240); setTimeout(() => tone('triangle', 1046, 1046, 0.4, 0.1), 480);
      floatText(T('暴風雨過去了！', 'The storm has passed!'), 0, -120);
      if (!st.demo) {
        if (!(sbest[st.lv] >= st.earned)) { sbest[st.lv] = st.earned; save('kidsci-zapstorm-storm', sbest); }
        if (lv.id === 'drift') unlock('kite');
        if (lv.id === 'franklin') unlock('rod');
      }
    } else {
      st.stage = 'fail'; if (!st.demo) { st.fails++; st.hint[st.lv] = true; }
      sadHorn();
    }
    renderPanel();
  }
  function sStrike(e) {
    const lv = slv(), c = st.s.clouds[e.cloud];
    let tx = e.x, ty = M.GROUND;
    if (e.i >= 0) { const b = lv.bld[e.i]; tx = b.x; ty = M.GROUND - M.topOf(lv, st.s, e.i); }
    st.bolts.push({ b: makeBolt(c.x + rnd(-30, 30), -130, tx, ty, 14, 4), t: 0.45, res: e.res, x: tx, y: ty });
    flash = reduce ? 0.35 : 1; if (!reduce) shake = e.res === 'fire' ? 0.6 : 0.35;
    thunder(e.res === 'fire' ? 1 : 0.8);
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(60, 240); puff(tx, ty, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.2), rnd(0.3, 0.8), '220,235,255'); }
    if (e.res === 'rod') {
      floatText(T('✨ 安全！', '✨ Safe!'), tx, ty - 40); setTimeout(() => ding(), 300);
      if (!st.demo) { rodTotal++; save('kidsci-zapstorm-rods', rodTotal); if (rodTotal >= 10) unlock('hot'); }
    } else if (e.res === 'fire') {
      floatText(T('🔥 著火了！', '🔥 Fire!'), tx, ty - 40); st.fire = 1;
    } else if (e.res === 'tree') {
      floatText(T('打到樹了', 'Hit a tree'), tx, ty - 40); st.smoke[e.i] = 3;
    } else floatText(T('打到空地', 'Hit the field'), tx, ty - 40);
  }
  function stepStorm(dt) {
    stepParts(dt);
    for (const b of st.bolts) b.t -= dt;
    st.bolts = st.bolts.filter((b) => b.t > 0);
    for (const k in st.smoke) st.smoke[k] = Math.max(0, st.smoke[k] - dt);
    const lv = slv();
    if (st.stage === 'play') {
      if (st.demo || st.auto) { st.autoT -= dt; if (st.autoT <= 0) { st.autoT = 0.45; const a = M.stormAuto(st.s, lv); if (a >= 0) doTap(a); } }
      st.acc += dt;
      while (st.acc >= DT && st.stage === 'play') {
        st.acc -= DT;
        const r = M.stormStep(st.s, DT, lv); st.s = r.s;
        for (const e of r.ev) if (e.type === 'strike') { sStrike(e); renderPanelSoon(); }
        if (st.s.result) { setTimeout(() => sEnd(), st.s.result === 'fire' ? 700 : 900); st.stage = 'ending'; break; }
      }
      // 雨聲
      setRoar(0.12 + 0.06 * lv.night, 1400, 1);
      // 富蘭克林的鈴鐺：雲帶電的時候會響
      const maxC = Math.max(...st.s.clouds.map((c) => c.c));
      if (lv.id === 'franklin' && maxC > 55) { st.bell += dt; if (st.bell > 0.32) { st.bell = 0; tone('sine', 2093, 2080, 0.25, 0.04); } }
      if (maxC > M.LEADER_C && Math.random() < dt * 8) crackle(0.4);
    } else if (st.stage === 'ending') { setRoar(0.12, 1400, 1); }
    else { st.endT += dt; stopRoar(); }
    if (st.fire > 0 && st.s.burnt >= 0) {
      const b = lv.bld[st.s.burnt];
      if (Math.random() < dt * 40) puff(b.x + rnd(-b.w / 3, b.w / 3), M.GROUND - b.h * 0.7 + rnd(-10, 10), rnd(-20, 20), rnd(-80, -30), 'fire', rnd(6, 13), rnd(0.5, 1.1));
      if (Math.random() < dt * 14) puff(b.x + rnd(-20, 20), M.GROUND - b.h - 10, rnd(-10, 10), rnd(-50, -20), 'smoke', rnd(10, 18), rnd(1.5, 2.6), '60,56,64');
    }
    updateStorm();
  }

  // ---- 畫：建築 ----
  function roofTop(b) { return M.GROUND - b.h; }
  function drawBuilding(b, i, lv) {
    const x = b.x, w = b.w, top = roofTop(b), G = M.GROUND, dark = lv.night;
    const shade = (c) => c;
    if (b.k === 'tree') {
      ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x - 6, G - b.h * 0.45, 12, b.h * 0.45);
      ctx.fillStyle = st.smoke[i] > 0 ? '#3d4a33' : '#3f8a4a';
      for (const [dx, dy, r] of [[0, 0.62, 0.3], [-0.28, 0.42, 0.24], [0.28, 0.44, 0.24], [0, 0.84, 0.2]]) { ctx.beginPath(); ctx.arc(x + dx * w, G - dy * b.h, r * b.h, 0, 7); ctx.fill(); }
      return;
    }
    const wallTop = b.k === 'house' || b.k === 'shed' || b.k === 'barn' || b.k === 'franklin' ? G - b.h * 0.6 : G - b.h * (b.k === 'tower' ? 0.75 : b.k === 'church' ? 0.55 : 0.5);
    const wallCol = { house: '#f2d6a8', shed: '#b98b5a', barn: '#c8463c', tower: '#d9c7a6', church: '#e9e1d2', franklin: '#b3533a', statehouse: '#b3533a' }[b.k];
    const roofCol = { house: '#d0563f', shed: '#7a5a3a', barn: '#6e2a22', tower: '#5a6b7a', church: '#55657a', franklin: '#4a3a3a', statehouse: '#3f4a5a' }[b.k];
    ctx.fillStyle = shade(wallCol); ctx.fillRect(x - w / 2, wallTop, w, G - wallTop);
    if (b.k === 'house' || b.k === 'shed' || b.k === 'barn' || b.k === 'franklin') {
      ctx.fillStyle = roofCol; ctx.beginPath(); ctx.moveTo(x - w / 2 - 8, wallTop); ctx.lineTo(x, top); ctx.lineTo(x + w / 2 + 8, wallTop); ctx.fill();
      if (b.k === 'franklin') { ctx.fillStyle = '#7a3a2a'; ctx.fillRect(x + w * 0.22, top + 18, 12, 30); }
    } else if (b.k === 'tower') {
      ctx.fillStyle = roofCol; ctx.beginPath(); ctx.moveTo(x - w / 2 - 6, wallTop); ctx.lineTo(x, top); ctx.lineTo(x + w / 2 + 6, wallTop); ctx.fill();
      ctx.fillStyle = '#fff8e0'; ctx.beginPath(); ctx.arc(x, wallTop + 30, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, wallTop + 30); ctx.lineTo(x, wallTop + 18); ctx.moveTo(x, wallTop + 30); ctx.lineTo(x + 9, wallTop + 33); ctx.stroke();
    } else if (b.k === 'church') {
      const sw = 30; ctx.fillStyle = wallCol; ctx.fillRect(x - sw / 2, top + 40, sw, wallTop - top - 40);
      ctx.fillStyle = roofCol; ctx.beginPath(); ctx.moveTo(x - sw / 2 - 4, top + 42); ctx.lineTo(x, top); ctx.lineTo(x + sw / 2 + 4, top + 42); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - w / 2 - 6, wallTop); ctx.lineTo(x - sw / 2, wallTop - 26); ctx.lineTo(x + sw / 2, wallTop - 26); ctx.lineTo(x + w / 2 + 6, wallTop); ctx.fill();
    } else if (b.k === 'statehouse') {
      // 州議會大樓（現在叫獨立廳）：紅磚＋白色鐘塔
      const tw = 34, t1 = G - b.h * 0.72;
      ctx.fillStyle = '#b3533a'; ctx.fillRect(x - tw / 2, t1, tw, wallTop - t1);
      ctx.fillStyle = '#f3efe6'; ctx.fillRect(x - tw / 2 + 4, t1 - 30, tw - 8, 30);
      ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.moveTo(x - 12, t1 - 30); ctx.lineTo(x, top); ctx.lineTo(x + 12, t1 - 30); ctx.fill();
      ctx.fillStyle = '#4a5a6a'; ctx.fillRect(x - w / 2 - 4, wallTop - 6, w + 8, 8);
    }
    // 窗戶（晚上亮燈）
    const lit = dark > 0.3;
    ctx.fillStyle = lit ? '#ffe08a' : '#9fd1f0';
    const rows = Math.max(1, Math.floor((G - wallTop - 20) / 34)), cols = Math.max(1, Math.floor(w / 34));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const wx0 = x - w / 2 + (c + 0.5) * (w / cols) - 7, wy0 = wallTop + 12 + r * 34; if (r === rows - 1 && c === Math.floor(cols / 2) && b.k !== 'tower') continue; ctx.fillRect(wx0, wy0, 14, 16); }
    ctx.fillStyle = '#5a3a26'; ctx.fillRect(x - 9, G - 26, 18, 26);
    // 富蘭克林的鈴鐺
    if (b.k === 'franklin') {
      const ring = st.stage === 'play' && Math.max(...st.s.clouds.map((c) => c.c)) > 55, sw = ring ? Math.sin(time * 30) * 0.4 : 0;
      for (const d of [-1, 1]) { ctx.save(); ctx.translate(x + d * 12 - w * 0.3, wallTop + 4); ctx.rotate(sw * d); ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(8, 12); ctx.lineTo(-8, 12); ctx.fill(); ctx.restore(); }
      if (ring) label('🔔 叮叮', x - w * 0.3, wallTop - 14, { size: 12, color: '#ffe08a' });
    }
    // 屋頂上的正電（被雲底下的負電吸引）
    const cl = st.s.clouds;
    let ind = 0; for (const c of cl) if (Math.abs(c.x - x) < M.RANGE) ind = Math.max(ind, c.c / 100 * (1 - Math.abs(c.x - x) / M.RANGE));
    if (ind > 0.15 && st.stage === 'play') { ctx.globalAlpha = clamp(ind * 1.4, 0, 1); for (let k = 0; k < Math.round(ind * 4); k++) plus(x - 16 + k * 11, top - 12 - (k % 2) * 6, 4.5, '#ff7a6a'); ctx.globalAlpha = 1; }
  }
  function drawRod(b) {
    const top = roofTop(b), G = M.GROUND;
    ctx.strokeStyle = '#8a95a5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x + 2, top); ctx.lineTo(b.x + b.w / 2 + 4, top + b.h * 0.35); ctx.lineTo(b.x + b.w / 2 + 4, G + 8); ctx.stroke();
    ctx.fillStyle = '#5a6574'; ctx.fillRect(b.x + b.w / 2 - 2, G + 6, 12, 6);
    ctx.strokeStyle = fillGrad(top - M.ROD_H, top, [[0, '#ffffff'], [1, '#9aa5b5']]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x, top + 2); ctx.lineTo(b.x, top - M.ROD_H + 6); ctx.stroke();
    ctx.fillStyle = '#e8eef5'; ctx.beginPath(); ctx.moveTo(b.x - 4, top - M.ROD_H + 8); ctx.lineTo(b.x, top - M.ROD_H - 2); ctx.lineTo(b.x + 4, top - M.ROD_H + 8); ctx.fill();
  }
  function drawCloud(c, ci, lv) {
    const x = c.x, y = -178, k = c.c / 100, fade = st.stage === 'win' ? clamp(1 - st.endT / 1.5, 0, 1) : 1;
    if (fade <= 0) return;
    ctx.globalAlpha = fade;
    // 雨：只下在雲底下（閃電可能打到的範圍），地上亮一點的那一段也是
    ctx.fillStyle = `rgba(190,210,240,${0.08 + 0.1 * k})`; ctx.beginPath(); ctx.ellipse(x, M.GROUND + 4, M.RANGE, 10, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(200,220,255,.3)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 30; i++) { const rx = x - M.RANGE + ((i * 67 + time * 40) % (M.RANGE * 2)), ry = y + 50 + ((i * 89 + time * 520) % (M.GROUND - y - 50)); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 16); ctx.stroke(); }
    const dark = mix(150, 60, k);
    ctx.fillStyle = `rgb(${dark},${dark + 6},${dark + 20})`;
    for (const [dx, dy, r] of [[-100, 16, 46], [-55, -6, 58], [0, -22, 70], [62, -6, 58], [108, 16, 44], [-20, 24, 56], [46, 26, 52]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = `rgba(255,255,255,${0.12 - 0.08 * k})`; ctx.beginPath(); ctx.arc(x - 10, y - 44, 44, Math.PI, 0); ctx.fill();
    // 雲裡：冰晶（小、往上）和霰（大、往下）碰撞
    for (let i = 0; i < 10; i++) {
      const u = (time * (0.35 + (i % 3) * 0.1) + i * 0.37) % 1;
      const ix = x - 90 + i * 20, iy = y + 40 - u * 80;
      ctx.fillStyle = 'rgba(230,248,255,.9)'; ctx.save(); ctx.translate(ix, iy); ctx.rotate(time + i); ctx.fillRect(-3, -1, 6, 2); ctx.fillRect(-1, -3, 2, 6); ctx.restore();
      const gx = x - 80 + i * 18, gy = y - 30 + ((time * 0.25 + i * 0.29) % 1) * 70;
      ctx.fillStyle = 'rgba(205,215,230,.85)'; ctx.beginPath(); ctx.arc(gx, gy, 4.2, 0, 7); ctx.fill();
    }
    // 上面正電、下面負電，越積越多
    const n = Math.round(k * 7);
    for (let j = 0; j < n; j++) { plus(x - 60 + j * 20, y - 42, 5.5, '#ff8a7a'); minus(x - 60 + j * 20, y + 48, 6, '#8fd0ff'); }
    // 電荷表（在雲的正中間）
    ctx.fillStyle = '#0b1626cc'; ctx.beginPath(); ctx.roundRect(x - 54, y + 2, 108, 14, 7); ctx.fill();
    ctx.fillStyle = k > M.LEADER_C / 100 ? '#ffd34d' : '#9fd8ff'; ctx.beginPath(); ctx.roundRect(x - 52, y + 4, 104 * clamp(k, 0, 1), 10, 5); ctx.fill();
    label(`⚡ ${Math.round(c.c)}%`, x, y - 12, { size: 12, color: '#e6f2ff' });
    // 先導：往下探路（電快滿的時候），提示（失敗過一次就出現）
    const target = M.strikeTarget(lv, st.s, x);
    const tx = target >= 0 ? lv.bld[target].x : x, ty = target >= 0 ? M.GROUND - M.topOf(lv, st.s, target) : M.GROUND;
    if (st.stage === 'play' && (st.hint[st.lv] || st.demo) && c.c > 35) {
      ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,210,90,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + 54); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
      label('🎯', tx, ty - 20, { size: 16 });
    }
    if (st.stage === 'play' && c.c > M.LEADER_C) {
      const p = (c.c - M.LEADER_C) / (100 - M.LEADER_C);
      if (!c._lead || c._leadT !== target || Math.random() < 0.08) { c._lead = zigzag(x, y + 50, tx, ty, 12, 0.35); c._leadT = target; }
      const pts = c._lead.slice(0, Math.max(2, Math.ceil(c._lead.length * p)));
      drawPath(pts, 3.5, 'rgba(200,215,255,.55)'); drawPath(pts, 1.4, 'rgba(255,255,255,.8)');
    } else c._lead = null;
    ctx.globalAlpha = 1;
  }
  function drawStorm() {
    const lv = slv(), night = lv.night;
    bg(night > 0.5 ? '#0b1030' : night > 0 ? '#2a3150' : '#56637d', night > 0.5 ? '#2b2c4a' : '#8a93a8');
    if (night > 0.5) { screen(); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(time + i)})`; ctx.fillRect((i * 97) % cw, (i * 53) % (ch * 0.3), 1.5, 1.5); } world(); }
    // 遠山和地面
    ctx.fillStyle = night > 0.5 ? '#1f2a3a' : '#4b5d6e'; ctx.beginPath(); ctx.moveTo(-600, M.GROUND); for (let x = -600; x <= 600; x += 60) ctx.lineTo(x, M.GROUND - 50 - 30 * Math.sin(x * 0.012)); ctx.lineTo(600, M.GROUND); ctx.fill();
    ctx.fillStyle = night > 0.5 ? '#2b3b2a' : '#5a8a4a'; ctx.fillRect(-600, M.GROUND, 1200, 200);
    ctx.fillStyle = night > 0.5 ? '#3a2f26' : '#7a6a50'; ctx.fillRect(-600, M.GROUND + 18, 1200, 200);
    lv.bld.forEach((b, i) => drawBuilding(b, i, lv));
    st.s.rods.forEach((i) => drawRod(lv.bld[i]));
    // 可以點的屋頂提示
    if (st.stage === 'play' && !st.demo && st.s.rods.length < lv.rods) {
      const k = 0.5 + 0.5 * Math.sin(time * 5);
      lv.bld.forEach((b, i) => { if (b.k === 'tree' || st.s.rods.includes(i)) return; ctx.strokeStyle = `rgba(255,224,138,${0.35 + 0.4 * k})`; ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(b.x, roofTop(b) - 6); ctx.lineTo(b.x, roofTop(b) - M.ROD_H); ctx.stroke(); ctx.setLineDash([]); });
    }
    st.s.clouds.forEach((c, ci) => drawCloud(c, ci, lv));
    drawParts();
    for (const b of st.bolts) drawBolt(b.b, clamp(b.t * 3, 0, 1));
    // 標籤
    lv.bld.forEach((b, i) => label(`${i + 1}`, b.x, M.GROUND + 12, { size: 12, color: '#fff3d6' }));
    label(`${SLV[lv.id].ico} ${T(`第 ${st.lv + 1} 關：`, `Level ${st.lv + 1}: `)}${L(SLV[lv.id].name)}`, 0, wy(18), { size: 15 });
    label(T(`⚡ 閃電 ${st.s.hits} / ${lv.strikes} · 🗼 避雷針 ${lv.rods - st.s.rods.length} / ${lv.rods} 根在手上`, `⚡ Bolts ${st.s.hits} / ${lv.strikes} · 🗼 ${lv.rods - st.s.rods.length} / ${lv.rods} rods in hand`), 0, wy(38), { size: 12.5, color: '#ffe2b8' });
    if (st.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「⛈️ 暴風雨來了！」', 'Press “⛈️ Here comes the storm!”'), 0, 40, { size: 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
  }

  // ---------- 版面 ----------
  function zapTalk() {
    const lv = zlv(), s = z.s;
    if (z.stage === 'ready') return L(ZREADY[lv.id]);
    if (z.stage === 'win') return z.demo ? T('看到了嗎？<b>摩擦到綠色就停</b>，再慢慢靠近目標，避開金屬旁邊的紅圈。<b>換你試試看！</b>', 'See? <b>Stop rubbing at green</b>, then move in slowly and stay out of the red rings around metal. <b>Your turn!</b>') : L(ZWIN[lv.id]);
    if (z.stage === 'fail') {
      const r = s.result, fail = L(ZFAIL[r]), fix = r === 'time' ? L(ZFIX.time[lv.id]) : L(ZFIX[r]);
      return `${fail} ${fix}${fresh === 'spark' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    }
    if (z.demo) return T('看隊長示範：<b>先摩擦到綠色</b>，再去做任務。', 'Watch the Captain: <b>rub up to green first</b>, then do the job.');
    if (z.noteT > 0 && z.note === 'wet') return T('<b>氣球碰到水了！</b>水把電帶走，電荷變成 0。回去頭髮上再摩擦，這次別碰到水。', '<b>The balloon touched the water!</b> The water carried the charge away. Rub it on the hair again, and this time don’t touch the water.');
    if (z.noteT > 0 && z.note === 'drop') return T('<b>稻草掉下來了！</b>電漏光，吸不住了。回去貓毛上再摩擦。', '<b>The straw fell!</b> The charge leaked away and it could not hold on. Rub on the cat’s fur again.');
    if (s.q >= 88) return T('<b>電荷快爆了！</b>別再摩擦了！', '<b>Way too much charge!</b> Stop rubbing!');
    if (s.q > M.SPARK_Q) return T('電荷到<b>紅色</b>了！金屬旁邊的紅圈會<b>跳火花</b>，離遠一點。', 'The charge is <b>red</b>! The red ring around metal means <b>sparks</b>, so keep away.');
    if (s.q < lv.need) return s.rubbed < 50 ? (lv.id === 'amber' ? T('把琥珀拖到<b>貓毛</b>上，<b>來回摩擦</b>！', 'Drag the amber onto the <b>cat’s fur</b> and <b>rub back and forth</b>!') : T('把氣球拖到<b>頭髮</b>上，<b>來回摩擦</b>！', 'Drag the balloon onto the <b>hair</b> and <b>rub back and forth</b>!')) : T('電荷還<b>不夠</b>，再摩擦一下，到<b>綠色</b>。', 'Not <b>enough</b> charge yet. Rub some more until it is <b>green</b>.');
    if (lv.id === 'paper') return T(`<b>綠色了！</b>帶著氣球去靠近紙片，綠色虛線圈碰到紙片就會吸上來。（${s.got} / ${s.bits.length}）`, `<b>Green!</b> Take the balloon near the paper. When the green dotted circle reaches a bit, it jumps up. (${s.got} / ${s.bits.length})`);
    if (lv.id === 'water') return T('<b>綠色了！</b>把氣球放在<b>水流左邊</b>，靠近但<b>別碰到</b>，讓水彎進花盆。', '<b>Green!</b> Hold the balloon <b>to the left of the water</b>, close but <b>not touching</b>, and bend it into the pot.');
    if (lv.id === 'repel') return s.rings ? T(`叮！<b>${s.rings} / ${lv.rings}</b>。推一下就退開，等它盪回來再推！`, `Ding! <b>${s.rings} / ${lv.rings}</b>. Push, back off, and push again when it swings back!`) : T('<b>綠色了！</b>從<b>左邊</b>慢慢靠近藍氣球，不用碰到，它就會被推開！', '<b>Green!</b> Come close to the blue balloon from the <b>left</b>. No need to touch: it gets pushed away!');
    if (lv.id === 'amber') return s.straws.some((w) => w.st === 'held') ? T('吸住了！從<b>燈台上面</b>繞過去，放進<b>籃子</b>。電在漏，快！', 'Got it! Go <b>over the lamp</b> and into the <b>basket</b>. The charge is leaking, hurry!') : T(`去吸桌上的稻草，一次一根。（${s.got} / ${s.straws.length}）`, `Go and pick up a straw from the table, one at a time. (${s.got} / ${s.straws.length})`);
    return '';
  }
  function stormTalk() {
    const lv = slv(), s = st.s;
    if (st.stage === 'ready') return L(SREADY[lv.id]) + (st.hint[st.lv] ? T(' 黃色的<b>🎯</b>會告訴你閃電要打哪裡。', ' The yellow <b>🎯</b> shows where the bolt will strike.') : '');
    if (st.stage === 'win') return st.demo ? T('看到了嗎？<b>看雲飄到哪</b>，把避雷針放在它底下<b>最高</b>的房子上。<b>換你試試看！</b>', 'See? <b>Watch where the cloud goes</b> and put the rod on the <b>tallest</b> house underneath it. <b>Your turn!</b>') : L(SWIN[lv.id]);
    if (st.stage === 'fail') return T('<b>房子被閃電打到，著火了！</b>它是雲底下<b>最高、最近</b>的東西。改進：看雲在哪，把避雷針放在它<b>底下最高</b>的屋頂上；看到往下爬的<b>先導</b>，還來得及搬！', '<b>The house was hit and caught fire!</b> It was the <b>tallest, closest</b> thing under the cloud. Fix: watch the cloud and put a rod on the <b>tallest roof underneath it</b>. When you see the leader creeping down, there is still time to move it!');
    if (st.stage === 'ending') { const r = s.log.at(-1); return r === 'fire' ? T('<b>糟糕！</b>', '<b>Oh no!</b>') : T('<b>轟隆！</b>', '<b>BOOM!</b>'); }
    if (st.demo) return T('看隊長示範：<b>看雲往哪裡飄</b>，避雷針就搬到那裡。', 'Watch the Captain: <b>see where the cloud is going</b> and move the rod there.');
    const last = s.log.at(-1);
    const maxC = Math.max(...s.clouds.map((c) => c.c));
    if (maxC > M.LEADER_C) return T('<b>先導往下爬了！閃電要來了！</b>它底下最高的屋頂有避雷針嗎？', '<b>The leader is creeping down! Lightning is coming!</b> Does the tallest roof under it have a rod?');
    if (last === 'rod' && maxC < 30) return T('<b>打中避雷針，電順著電線跑進地下！</b>雲又開始積電了，準備好。', '<b>It hit the rod and ran down the wire into the ground!</b> The cloud is charging again. Get ready.');
    if (last === 'tree' && maxC < 30) return T('閃電打到大樹了，房子沒事。所以打雷的時候<b>千萬不要躲在大樹下</b>！', 'Lightning hit the tree, so the houses are fine. That is why you must <b>never shelter under a tree</b> in a storm!');
    if (s.rods.length < lv.rods) return T('<b>點屋頂</b>放上避雷針（樹不行）。雲底下的屋頂冒出 <b>＋</b>：雲下面是負電，<b>異性相吸</b>！', '<b>Tap a roof</b> to put up a rod (not a tree). See the <b>+</b> on roofs under the cloud? The bottom of the cloud is negative, and <b>opposites attract</b>!');
    return T('雲裡的冰晶和霰一直碰撞，電越積越多。雲往哪飄？閃電會打在它<b>底下最高</b>的東西上。', 'Ice and soft hail keep colliding, so the charge builds up. Where is the cloud going? Lightning hits the <b>tallest</b> thing underneath.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('靜電紀錄卡', 'Electric record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${fresh === r.id ? ' fresh' : ''}${showRec === r.id ? ' on' : ''}" aria-pressed="${showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.era)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${showRec ? `<p class="fact">${REC[showRec].ico} ${records.includes(showRec) ? `<b>${L(REC[showRec].name)}</b>：${L(REC[showRec].text)}` : T(`還沒拿到。${L(REC[showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[showRec].how)} to get this card.`)}${showRec === 'hot' && !records.includes('hot') ? T(`（已經接住 ${rodTotal} 道）`, ` (${rodTotal} so far)`) : ''}</p>` : ''}</div>`;
  }
  let renderTimer = 0;
  function renderPanelSoon() { if (!renderTimer) renderTimer = setTimeout(() => { renderTimer = 0; renderPanel(); }, 30); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id || (document.activeElement?.dataset?.bld !== undefined ? `bld${document.activeElement.dataset.bld}` : '');
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'zap') {
      const lv = zlv(), top = zTop(), sg = z.stage, n = z.earned;
      panel.innerHTML = `${talk}
        ${sg === 'ready' ? `<button class="cta" id="go" type="button">⚡ ${T('開始！', 'Start!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${sg === 'play' ? `<div class="meters"><div class="meter"><span>⚡ ${T('電荷', 'Charge')}</span><b id="m-q">0</b><span class="bar"><i id="m-qbar"></i></span></div><div class="meter"><span>🎯 ${T('任務', 'Goal')}</span><b id="m-goal"></b><span class="small" id="m-time"></span></div></div>
          <p class="keys">${T('拖著氣球走。鍵盤：方向鍵移動，在頭髮上按住空白鍵摩擦', 'Drag the balloon. Keyboard: arrow keys to move, hold Space on the hair to rub')}</p>
          <button class="ghost" id="quit" type="button">⟲ ${T('重來', 'Restart')}</button>` : ''}
        ${sg === 'win' && !z.demo ? `<div class="result win"><div class="head"><span class="big stars">${starStr(n)}</span><h3>${T('任務完成！', 'Mission complete!')}<small>${T(`還剩 ${Math.ceil(z.s.left)} 秒`, `${Math.ceil(z.s.left)} s left`)} · ${T('剩越多時間，星星越多', 'More time left = more stars')}</small></h3></div></div>` : ''}
        ${sg === 'win' ? (z.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : z.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(ZLV[M.LEVELS[z.lv + 1].id].name)} →`, `Next level: ${L(ZLV[M.LEVELS[z.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次拿更多星', 'Play again for more stars')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：雷雨守護者 ⛈️ →', 'Next: Storm guardian ⛈️ →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次拿更多星', 'Play again for more stars')}</button>`) : ''}
        ${sg === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('知道了，再試一次', 'Got it, try again')}</button>${z.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${zbest[i] ? 'got' : ''}" aria-pressed="${z.lv === i}" ${i > top || sg === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : ZLV[l.id].ico}</span><span>${i + 1}. ${L(ZLV[l.id].short)}</span><i>${zbest[i] ? starStr(zbest[i]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => zStart());
      $('#retry')?.addEventListener('click', zRetry);
      $('#demo')?.addEventListener('click', zDemo);
      $('#quit')?.addEventListener('click', () => { zReset(); renderPanel(); });
      $('#nextlv')?.addEventListener('click', () => zSelect(z.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('storm'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => zSelect(+b.dataset.lv); });
      zKey = ''; updateZap();
    } else {
      const lv = slv(), top = sTop(), sg = st.stage, n = st.earned;
      panel.innerHTML = `${talk}
        ${sg === 'ready' ? `<button class="cta" id="go" type="button">⛈️ ${T('暴風雨來了！', 'Here comes the storm!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${sg === 'play' || sg === 'ending' ? `<fieldset class="rods"><legend>🗼 ${T(`點屋頂裝避雷針（手上 ${lv.rods - st.s.rods.length} / ${lv.rods} 根）`, `Tap a roof for a lightning rod (${lv.rods - st.s.rods.length} / ${lv.rods} in hand)`)}</legend>
            <div class="row">${lv.bld.map((b, i) => `<button type="button" id="bld${i}" data-bld="${i}" aria-pressed="${st.s.rods.includes(i)}" ${b.k === 'tree' || st.demo ? 'disabled' : ''}><span class="big">${BICO[b.k]}</span>${i + 1}${st.s.rods.includes(i) ? '<i>🗼</i>' : ''}</button>`).join('')}</div></fieldset>
          <p class="keys">${T('鍵盤：按數字鍵 1–6 裝上或拿下避雷針', 'Keyboard: press 1–6 to put up or take down a rod')}</p>
          <div class="strikes" aria-label="${T('閃電紀錄', 'Bolt log')}">${Array.from({ length: lv.strikes }, (_, k) => { const r = st.s.log[k]; return `<span class="${r || ''}">${r === 'rod' ? '✨' : r === 'fire' ? '🔥' : r === 'tree' ? '🌳' : r === 'ground' ? '🌱' : '⚡'}</span>`; }).join('')}</div>` : ''}
        ${sg === 'win' && !st.demo ? `<div class="result win"><div class="head"><span class="big stars">${starStr(n)}</span><h3>${T('暴風雨過去了！', 'The storm has passed!')}<small>${T(`避雷針接住 ${st.s.rodHits} / ${lv.strikes} 道閃電`, `Rods caught ${st.s.rodHits} / ${lv.strikes} bolts`)} · ${T('全部打在避雷針上就有三顆星', 'All on rods = 3 stars')}</small></h3></div></div>` : ''}
        ${sg === 'win' ? (st.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : st.lv < M.STORM.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(SLV[M.STORM[st.lv + 1].id].name)} →`, `Next level: ${L(SLV[M.STORM[st.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次拿更多星', 'Play again for more stars')}</button>`
      : `<div class="badge"><span class="big">🏅</span><b>${T('雷雨守護者', 'Storm guardian')}</b><span>${T('四關都守住了！', 'All four levels protected!')}</span></div><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次拿更多星', 'Play again for more stars')}</button>`) : ''}
        ${sg === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('知道了，再守一次', 'Got it, try again')}</button>${st.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.STORM.map((l, i) => `<button type="button" data-lv="${i}" class="${sbest[i] ? 'got' : ''}" aria-pressed="${st.lv === i}" ${i > top || sg === 'play' || sg === 'ending' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : SLV[l.id].ico}</span><span>${i + 1}. ${L(SLV[l.id].short)}</span><i>${sbest[i] ? starStr(sbest[i]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => sStart());
      $('#retry')?.addEventListener('click', sRetry);
      $('#demo')?.addEventListener('click', sDemo);
      $('#nextlv')?.addEventListener('click', () => sSelect(st.lv + 1));
      panel.querySelectorAll('[data-bld]').forEach((b) => { b.onclick = () => tapRod(+b.dataset.bld); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => sSelect(+b.dataset.lv); });
      sKey = ''; updateStorm();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { showRec = showRec === b.dataset.rec ? null : b.dataset.rec; fresh = null; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let zKey = '', sKey = '';
  function updateZap() {
    if (tab !== 'zap' || !$('#talk')) return;
    const lv = zlv(), s = z.s, talk = zapTalk();
    const goal = lv.bits ? `📄 ${s.got} / ${s.bits.length}` : lv.faucet ? `💧 ${Math.floor(s.fill)}%` : lv.pend ? `🔔 ${s.rings} / ${lv.rings}` : `🌾 ${s.got} / ${s.straws.length}`;
    const key = `${talk}|${Math.round(s.q)}|${goal}|${Math.ceil(s.left)}|${z.stage}`;
    if (key === zKey) return; zKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const q = $('#m-q');
    if (q) {
      q.textContent = Math.round(s.q); q.className = s.q < lv.need ? '' : s.q < M.SPARK_Q ? 'ok' : 'hot';
      $('#m-qbar').style.width = `${clamp(s.q, 0, 100)}%`; $('#m-qbar').className = q.className;
      $('#m-goal').textContent = goal; $('#m-time').textContent = T(`⏱ 還有 ${Math.ceil(s.left)} 秒`, `⏱ ${Math.ceil(s.left)} s left`);
    }
    canvas?.setAttribute('aria-label', T(`${L(ZLV[lv.id].name)}：電荷 ${Math.round(s.q)}，任務 ${goal}，還有 ${Math.ceil(s.left)} 秒。`, `${L(ZLV[lv.id].name)}: charge ${Math.round(s.q)}, goal ${goal}, ${Math.ceil(s.left)} s left.`));
  }
  function updateStorm() {
    if (tab !== 'storm' || !$('#talk')) return;
    const lv = slv(), s = st.s, talk = stormTalk();
    const key = `${talk}|${s.rods.join()}|${s.hits}|${st.stage}`;
    if (key === sKey) return; sKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`雷雨雲和小鎮。${L(SLV[lv.id].name)}：閃電 ${s.hits} / ${lv.strikes}，避雷針裝在 ${s.rods.map((i) => i + 1).join('、') || '沒有'}。`, `Storm clouds over a town. ${L(SLV[lv.id].name)}: bolts ${s.hits} / ${lv.strikes}, rods on ${s.rods.map((i) => i + 1).join(', ') || 'none'}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (z.stage === 'play') zReset();
    if (st.stage === 'play' || st.stage === 'ending') sReset();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'zap' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('大自然的電力派對', 'Nature’s electric party')}</p>
          <h1>${T('靜電<em>英雄</em>：氣球和閃電', 'Static <em>heroes</em>: balloons and lightning')}</h1>
          <p class="sub">${T('用頭髮摩擦氣球，電子就跑到氣球上！電荷要剛剛好：太少吸不動，太多會「啪」一聲跳火花——那就是一道小小的閃電。', 'Rub a balloon on your hair and electrons jump onto it! The charge has to be just right: too little and nothing moves, too much and it goes “snap” with a spark, a tiny bolt of lightning.')}</p>
          <p class="safety" role="note">⚠️ ${T('玩靜電用<b>氣球和頭髮</b>就好，<b>不要碰插座和電線</b>。打雷的時候<b>趕快進到室內</b>，不要躲在大樹下，<b>千萬不要放風箏</b>！', 'Play with static using <b>balloons and hair</b> only, and <b>never touch sockets or wires</b>. When thunder roars, <b>go indoors</b>, never shelter under a tree, and <b>never fly a kite</b> in a storm!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="zap" aria-selected="${tab === 'zap'}"><span class="n">1</span><span class="t">🎈 ${T('靜電氣球', 'Static balloon')}<small>${T('摩擦、吸、推，電荷要剛好', 'Rub, lift, push: just enough charge')}</small></span></button>
          <button type="button" role="tab" data-tab="storm" aria-selected="${tab === 'storm'}"><span class="n">2</span><span class="t">⛈️ ${T('雷雨守護者', 'Storm guardian')}<small>${T('用避雷針保護小鎮', 'Protect the town with lightning rods')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('實驗畫面', 'Experiment scene')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('靜電和閃電的三個祕密', 'Three secrets of static and lightning')}</h2>
          <div class="steps">
            <article><div class="ico">🎈</div><h3>${T('電子搬家', 'Electrons move house')}</h3><p>${T('用頭髮摩擦氣球，頭髮上小小的電子跑到氣球上：氣球帶負電，頭髮帶正電。同性相斥、異性相吸，所以頭髮會飄向氣球。', 'When you rub a balloon on your hair, tiny electrons move from the hair to the balloon: the balloon becomes negative and the hair positive. Like charges repel and opposites attract, so your hair reaches for the balloon.')}</p></article>
            <article><div class="ico">☁️</div><h3>${T('雲裡的碰撞', 'Bumping in the clouds')}</h3><p>${T('雷雨雲裡，往上衝的小冰晶和比較重的霰（軟軟的小冰雹）互相碰撞：冰晶帶正電，被風吹到雲頂；霰帶負電，留在雲的中下層。電越積越多，就會跳過空氣變成閃電。', 'Inside a thundercloud, rising ice crystals bump into heavier soft hail called graupel: the crystals turn positive and are carried to the top, while the graupel turns negative and stays in the middle and lower cloud. When enough charge builds up, it leaps across the air as lightning.')}</p></article>
            <article><div class="ico">🌡️</div><h3>${T('比太陽表面還燙', 'Hotter than the Sun’s surface')}</h3><p>${T('閃電經過的空氣大約會熱到攝氏 2 萬 7 千多度，差不多是太陽表面的 5 倍！空氣一下子膨脹，就變成轟隆隆的雷聲。', 'Lightning heats the air it passes through to about 27,000 °C (50,000 °F), roughly 5 times the temperature of the Sun’s surface! The air expands so suddenly that it makes thunder.')}</p></article>
          </div>
          <p class="more">${T('避雷針是尖尖的金屬棒，用電線一路接到地下。閃電打在避雷針上，電就順著電線跑進地下，房子不會燒起來。富蘭克林的風箏實驗非常危險，1753 年就有科學家做類似實驗被電死——<b>雷雨天千萬不要放風箏</b>。記住：<b>打雷了，就進室內！</b>', 'A lightning rod is a pointed metal rod wired all the way into the ground. When lightning hits it, the electricity runs down the wire into the earth and the house does not catch fire. Franklin’s kite experiment was extremely dangerous: in 1753 a scientist was killed trying something similar. <b>Never fly a kite in a thunderstorm.</b> Remember: <b>when thunder roars, go indoors!</b>')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：摩擦的祕密、氣球魔術、正負電、閃電有多燙、富蘭克林的風箏，還有會感應電和放電的動物。', 'This experiment game goes with this episode of Science Good Listen: the secret of rubbing, balloon tricks, positive and negative charge, how hot lightning is, Franklin’s kite, and animals that sense or make electricity.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的光與電島聽故事', 'Listen on Light & Electricity Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); zKey = ''; sKey = '';
    canvas.style.touchAction = tab === 'zap' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const pt = (e) => { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; };
    canvas.onpointerdown = (e) => {
      if (tab === 'zap') {
        if (z.stage === 'ready') { zStart(); }
        if (z.stage === 'play' && !z.demo) { ac(); z.down = true; const p = pt(e); z.tx = p.x; z.ty = p.y; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else {
        if (st.stage === 'ready') { sStart(); return; }
        if (st.stage !== 'play' || st.demo) return;
        const p = pt(e), lv = slv();
        let best = -1, bd = Infinity;
        lv.bld.forEach((b, i) => { const top = M.GROUND - b.h - M.ROD_H - 30; if (p.y < top || p.y > M.GROUND + 30) return; const d = Math.abs(p.x - b.x) - b.w / 2; if (d < 14 && d < bd) { bd = d; best = i; } });
        if (best >= 0) tapRod(best);
      }
    };
    canvas.onpointermove = (e) => { if (tab === 'zap' && z.down) { const p = pt(e); z.tx = p.x; z.ty = p.y; } };
    canvas.onpointerup = canvas.onpointercancel = () => { z.down = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：方向鍵移動氣球、空白鍵摩擦；雷雨守護者用數字鍵
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (tab === 'zap') {
      if (z.stage === 'play' && !z.demo) {
        if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], button')) return;
        const k = e.key;
        if (k === 'ArrowLeft') z.keys.x = -1; else if (k === 'ArrowRight') z.keys.x = 1; else if (k === 'ArrowUp') z.keys.y = -1; else if (k === 'ArrowDown') z.keys.y = 1; else if (k === ' ') z.keys.rub = true; else return;
        e.preventDefault();
      } else if (z.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { zStart(); e.preventDefault(); }
    } else {
      if (st.stage === 'play' && /^[1-9]$/.test(e.key) && !(t.closest && t.closest('input'))) { tapRod(+e.key - 1); e.preventDefault(); }
      else if (st.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { sStart(); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') z.keys.x = 0;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') z.keys.y = 0;
    if (e.key === ' ') z.keys.rub = false;
  });
  window.addEventListener('blur', () => { z.keys = { x: 0, y: 0, rub: false }; z.down = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'zap') { stepZap(dt); drawZap(dt); } else { stepStorm(dt); drawStorm(); }
      if (flash > 0) { screen(); ctx.fillStyle = `rgba(235,240,255,${flash * (reduce ? 0.35 : 0.75)})`; ctx.fillRect(0, 0, cw, ch); flash = Math.max(0, flash - dt * 4); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  z.lv = zTop(); zReset(); st.lv = sTop(); sReset();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__zapstorm = { z, st, M, zStart, zRetry, zDemo, zSelect, sStart, sRetry, sDemo, sSelect, tapRod, setTab, zReset, sReset,
      play(i) { if (i !== undefined) z.lv = i; zReset(); z.auto = true; zStart(); },
      storm(i) { if (i !== undefined) st.lv = i; sReset(); st.auto = true; sStart(); },
      get records() { return records; }, get zbest() { return zbest; }, get sbest() { return sbest; }, get cam() { return cam; }, get tab() { return tab; } };
  }
})();
