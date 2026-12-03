'use strict';
// 黑洞大逃脫——抓準時機點火，從地球、白矮星、中子星和黑洞旁邊逃出去（逃出重力井），
// 再當黑洞偵探，從 X 射線和星星的軌道找出看不見的黑洞（黑洞偵探）。規則和數字來自 blackhole-model.js。
(() => {
  const C = window.CONFIG, M = window.BlackholeModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'escape';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const hyp = Math.hypot;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    earth: { ico: '🌍', name: ['離開地球', 'Leave Earth'], short: ['地球', 'Earth'], body: ['地球', 'Earth'],
      card: ['地球表面的逃離速度：<b>每秒大約 11.2 公里</b>（不算空氣阻力）。', 'Escape speed from Earth’s surface: <b>about 11.2 km every second</b> (ignoring air).'] },
    wd: { ico: '⚪', name: ['白矮星', 'White dwarf'], short: ['白矮星', 'White dwarf'], body: ['白矮星', 'White dwarf'],
      card: ['像太陽的星星老了會變成白矮星：<b>大約地球那麼大，卻有半個到一個太陽那麼重</b>。逃離速度：每秒好幾千公里。', 'A star like the Sun ends up as a white dwarf: <b>about the size of Earth but as heavy as half to one Sun</b>. Escape speed: thousands of km every second.'] },
    ns: { ico: '✨', name: ['中子星', 'Neutron star'], short: ['中子星', 'Neutron'], body: ['中子星', 'Neutron star'],
      card: ['更重的星星爆炸後，核心擠成中子星：<b>直徑大約 20 公里，卻比太陽還重</b>。逃離速度：大約光速的一半！', 'When a heavier star explodes, its core is squeezed into a neutron star: <b>about 20 km across but heavier than the Sun</b>. Escape speed: about half the speed of light!'] },
    bh: { ico: '🕳️', name: ['黑洞旁邊', 'Next to a black hole'], short: ['黑洞', 'Black hole'], body: ['黑洞', 'Black hole'],
      card: ['再重一點，核心塌成黑洞。<b>在事件視界上，逃離速度剛好等於光速</b>；進到裡面，連光都逃不掉。', 'Heavier still, and the core collapses into a black hole. <b>At the event horizon, the escape speed equals the speed of light</b>; inside it, not even light gets out.'] },
  };
  const READY = {
    earth: ['我們從地球出發！<b>按住 🔥 噴火</b>往上飛，看左邊的<b>速度條</b>：超過<b>綠色的逃離線</b>，就算放開也不會掉回來。', 'We start from Earth! <b>Hold 🔥 Fire</b> to fly up and watch the <b>speed bar</b> on the left: once it passes the <b>green escape line</b>, you can let go and you will not fall back.'],
    wd: ['我們在繞<b>白矮星</b>，它又重又小。燃料很少！等太空船衝進<b>橘色點火圈</b>、跑最快的時候再<b>按住 🔥</b>。', 'We are going around a <b>white dwarf</b>, heavy and tiny. Fuel is low! Wait until the ship dives into the <b>orange fire circle</b> and is going fastest, then <b>hold 🔥</b>.'],
    ns: ['<b>中子星</b>更重更小！太空船直直往它掉，不點火會<b>撞上去</b>。進了點火圈就按住 🔥：往前噴會讓路線往外彎，再順勢甩出去！', 'A <b>neutron star</b>: heavier and smaller! The ship is falling almost straight at it and will <b>crash</b> unless you fire. Hold 🔥 inside the fire circle: thrust bends the path outward and then slings you away!'],
    bh: ['最後一關：<b>黑洞</b>！紅色的<b>麵條區</b>比黑洞大很多，掉進去會被拉成麵條。太早點火燃料不夠，太晚就來不及。<b>進點火圈就按住！</b>', 'Last level: a <b>black hole</b>! The red <b>noodle zone</b> is much bigger than the hole itself, and anything inside gets stretched into spaghetti. Fire too early and the fuel runs out, too late and it is too late. <b>Hold as soon as you enter the fire circle!</b>'],
  };
  const FAIL = {
    fall: ['<b>咚！掉回地球了！</b>速度還沒超過逃離速度就放開，重力把你拉回來。', '<b>Bonk! Back down to Earth!</b> You let go before reaching escape speed, so gravity pulled you back.'],
    idle: ['<b>還沒出發呢！</b>不噴火，太空船就一直停在地上。', '<b>You have not left yet!</b> Without firing, the ship just sits on the ground.'],
    trapped: ['<b>燃料用完了，還是被抓著繞圈圈！</b>在遠的地方點火，太空船跑得慢，噴同樣的燃料，加的力氣少很多。', '<b>Out of fuel and still caught going round!</b> Firing far away, where the ship is slow, adds much less push for the same fuel.'],
    stuck: ['<b>一直繞圈圈，被困住了！</b>沒點火，速度永遠不夠逃出去。', '<b>Going round and round, stuck!</b> Without firing, the ship never gets fast enough to escape.'],
    crash: ['<b>撞上中子星，被壓扁了！</b>路線直直往它衝，又沒及時讓路線往外彎。', '<b>Crashed into the neutron star and squashed flat!</b> The path aimed straight at it and did not bend out in time.'],
    noodle: ['<b>被拉成麵條了！🍝</b>太靠近黑洞，靠近那頭被拉得比另一頭用力很多，整艘船被拉長，最後掉進事件視界，<b>連光都出不來</b>。', '<b>Stretched into spaghetti! 🍝</b> Too close to the black hole: the near end is pulled much harder than the far end, so the ship stretches out and falls through the event horizon, where <b>not even light gets out</b>.'],
  };
  const FIX = {
    fall: ['改進：<b>按住久一點</b>，等速度條變綠、超過逃離線再放開。', 'Fix: <b>hold longer</b> and let go only when the speed bar turns green and passes the escape line.'],
    idle: ['改進：<b>按住 🔥</b> 或按住畫面就會噴火。', 'Fix: <b>hold 🔥</b> or press and hold the picture to fire.'],
    trapped: ['改進：等太空船<b>衝進橘色點火圈</b>再按住，它跑最快的時候噴最划算（彈弓效應）。', 'Fix: wait until the ship <b>dives into the orange fire circle</b>, then hold. Firing while it is fastest gives the most push (the slingshot).'],
    stuck: ['改進：太空船進了<b>橘色點火圈</b>就按住 🔥。', 'Fix: hold 🔥 when the ship enters the <b>orange fire circle</b>.'],
    crash: ['改進：一<b>進點火圈就按住</b>，看虛線慢慢往外彎、變成綠色。', 'Fix: <b>hold as soon as you enter the fire circle</b> and watch the dotted line bend outward and turn green.'],
    noodle: ['改進：<b>一進點火圈就按住</b>，讓虛線離紅色麵條區遠一點，變綠了再放開。', 'Fix: <b>hold the moment you enter the fire circle</b> so the dotted line stays clear of the red noodle zone, and let go when it turns green.'],
  };
  const WIN = {
    earth: ['<b>你逃出地球了！</b>速度超過逃離速度以後，就算關掉引擎，地球也拉不回你。', '<b>You escaped Earth!</b> Once you are faster than the escape speed, Earth cannot pull you back even with the engine off.'],
    wd: ['<b>逃出白矮星了！</b>在最靠近、跑最快的地方點火最划算，這就是<b>彈弓效應</b>。', '<b>Away from the white dwarf!</b> Firing at the closest, fastest point gives the most push. That is the <b>slingshot</b>.'],
    ns: ['<b>逃出中子星了！</b>它直徑才 20 公里左右，卻比太陽還重，逃離速度大約是光速的一半。', '<b>Escaped the neutron star!</b> It is only about 20 km across yet heavier than the Sun, with an escape speed around half the speed of light.'],
    bh: ['<b>你從黑洞旁邊逃出來了！</b>只要還在事件視界外面，就還有機會；一進去，連光都逃不掉。', '<b>You escaped from beside a black hole!</b> Outside the event horizon there is still a chance. Once inside, not even light gets out.'],
  };
  const REC = {
    earth: { ico: '🌍', name: ['地球的逃離速度', 'Earth’s escape speed'], text: ['每秒大約 11.2 公里（不算空氣阻力）：從台北到高雄大約 300 公里，不到 30 秒就到了！星球越重、越小，逃離速度越大。', 'About 11.2 km every second (ignoring air): fast enough to cross 300 km in under 30 seconds! The heavier and smaller a world is, the higher its escape speed.'], how: ['過第 1 關', 'Clear level 1'] },
    wd: { ico: '⚪', name: ['白矮星', 'White dwarf'], text: ['像太陽這樣的星星，燒完燃料會變成白矮星：大約地球那麼大，卻有半個到一個太陽那麼重。', 'A star like the Sun becomes a white dwarf when its fuel runs out: about the size of Earth but as heavy as half to one Sun.'], how: ['過第 2 關', 'Clear level 2'] },
    ns: { ico: '✨', name: ['中子星', 'Neutron star'], text: ['比太陽重很多的星星會爆炸（超新星），核心擠成中子星：直徑大約 20 公里，卻比太陽還重。', 'A star much heavier than the Sun explodes as a supernova, and its core is squeezed into a neutron star: about 20 km across yet heavier than the Sun.'], how: ['過第 3 關', 'Clear level 3'] },
    bh: { ico: '🕳️', name: ['逃出黑洞旁邊', 'Black hole escape'], text: ['最重的星星死掉時，核心塌成黑洞。它不是一個洞，是很多東西擠在很小的地方；事件視界就是「進去就出不來」的邊界。', 'When the heaviest stars die, the core collapses into a black hole. It is not a hole but a lot of stuff squeezed into a tiny space; the event horizon is the line of no return.'], how: ['過第 4 關', 'Clear level 4'] },
    noodle: { ico: '🍝', name: ['麵條化', 'Spaghettification'], text: ['靠近小黑洞時，靠近的那頭被拉得比另一頭用力很多，東西會被拉長成麵條。科學家真的把它叫做「麵條化」！', 'Near a small black hole, the near end is pulled much harder than the far end, so things get stretched like noodles. Scientists really call it “spaghettification”!'], how: ['被拉成麵條一次', 'Get noodled once'] },
    cygx1: { ico: '🦢', name: ['天鵝座 X-1', 'Cygnus X-1'], text: ['1964 年，火箭帶上天的儀器發現它會發出 X 射線；大約十年後，科學家確定它是黑洞：它把旁邊藍色大星星的氣體拉走，氣體轉進去時熱到發出 X 射線。', 'In 1964 instruments carried up on a rocket found X-rays coming from it. About ten years later, scientists were convinced it was a black hole pulling gas off a big blue star, gas so hot as it spirals in that it glows in X-rays.'], how: ['破第 1 案', 'Solve case 1'] },
    weigh: { ico: '⚖️', name: ['看不見也秤得出來', 'Weighing the invisible'], text: ['同樣的距離，星星繞得越快，中間的東西越重。看不見黑洞，也能從星星的速度算出它多重。', 'At the same distance, the faster a star goes round, the heavier the thing in the middle. You can weigh a black hole you cannot see from the speed of its stars.'], how: ['破第 2 案', 'Solve case 2'] },
    sgra: { ico: '🌌', name: ['人馬座 A*', 'Sagittarius A*'], text: ['銀河系中心的超大質量黑洞，大約 400 萬個太陽那麼重。科學家追蹤旁邊的星星好幾十年（S2 大約 16 年繞一圈），2020 年得到諾貝爾物理獎；2022 年事件視界望遠鏡拍到它的第一張照片。', 'The supermassive black hole at the centre of our galaxy, about 4 million times the Sun’s mass. Scientists tracked nearby stars for decades (S2 goes round in about 16 years) and won the 2020 Nobel Prize in Physics; in 2022 the Event Horizon Telescope released its first image.'], how: ['破第 3 案', 'Solve case 3'] },
  };
  const CASE_TEXT = {
    xray: { ico: '🦢', name: ['X 射線雙星', 'X-ray binary'], short: ['X 射線', 'X-rays'] },
    weigh: { ico: '⚖️', name: ['誰最重？', 'Which is heaviest?'], short: ['秤秤看', 'Weigh'] },
    sgra: { ico: '🌌', name: ['銀河系的中心', 'Heart of the galaxy'], short: ['銀河中心', 'Galaxy'] },
  };
  const XQ = { q: ['藍色大星星被它拉著繞圈，它的氣體也被吃掉，可是它自己完全看不見。它最可能是什麼？', 'It pulls the big blue star round and eats its gas, but it gives off no light of its own. What is it most likely to be?'],
    a: [['🕳️ 黑洞', '🕳️ A black hole'], ['⭐ 一顆小星星', '⭐ A small star'], ['🪐 一顆行星', '🪐 A planet']], ok: 0,
    why: [['對！它重到能拉著比太陽重很多的大星星轉，自己卻不發光；氣體掉進去前熱到發出 X 射線。', 'Yes! It is heavy enough to swing a star many times heavier than the Sun, yet gives no light; the gas glows in X-rays before falling in.'], ['星星自己會發光，那麼重的星星應該很亮才對，可是那裡什麼都看不到。', 'Stars shine. A star that heavy would be bright, but there is nothing to see there.'], ['行星太輕了，拉不動這麼大的星星。', 'A planet is far too light to swing such a big star around.']] };
  const SQ = { q: ['S2 繞一圈大約 16 年，最靠近時每秒跑好幾千公里。中間的人馬座 A* 大約多重？', 'S2 goes round in about 16 years and moves thousands of km a second at its closest. Roughly how heavy is Sagittarius A* in the middle?'],
    a: [['4 個太陽', '4 Suns'], ['4,000 個太陽', '4,000 Suns'], ['400 萬個太陽', '4 million Suns']], ok: M.SGRA_OK,
    why: [['太輕了！4 個太陽拉不動跑這麼快的星星，S2 早就飛走了。', 'Too light! 4 Suns could never hold a star moving that fast. S2 would fly away.'], ['還是太輕了。要讓 S2 跑那麼快還不飛走，中間要重很多很多。', 'Still too light. To keep S2 that fast without flying off, the middle must be far, far heavier.'], ['答對了！大約 400 萬個太陽，全部擠在比太陽系還小的地方：只有黑洞做得到。', 'Right! About 4 million Suns squeezed into a space smaller than our solar system: only a black hole can do that.']] };

  // ---------- 狀態 ----------
  let records = load('kidsci-blackhole-records', []).filter((k) => REC[k]);
  let best = load('kidsci-blackhole-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let solved = load('kidsci-blackhole-cases', {}); if (typeof solved !== 'object' || !solved || Array.isArray(solved)) solved = {};
  const cleared = () => M.LEVELS.map((l, i) => (best[l.id] ? i : -1)).filter((i) => i >= 0);
  const es = { lv: 0, s: M.start(0), stage: 'ready', result: null, tries: 1, fails: 0, demo: false, auto: false, held: { btn: false, cv: false }, keys: false, endT: 0, trail: [], pred: null, acc: 0, fresh: null, showRec: null, freeShown: false, gotStars: 0, noodle: null, hit: null, burnT: 0 };
  const dt2 = { c: 0, stage: 'look', wrong: 0, spot: 0, scope: { x: 0, y: 0, on: false }, lock: 0, look: 0, year: 0, ff: false, ffBtn: false, quizPick: null, quizWrong: null, mark: null, markT: 0, picked: null, flash: 0, ring: 0 };
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const unlockedCase = () => Math.min(M.CASES.length - 1, M.CASES.filter((c) => solved[c.id]).length);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); es.fresh = id; save('kidsci-blackhole-records', records);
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
  /** 被拉成麵條：滑音往下掉，再「啵」一聲 */
  function slide() { tone('sine', 980, 110, 1.4, 0.16); tone('triangle', 490, 70, 1.5, 0.08, 0.05); setTimeout(() => pop(300, 0.12), 1350); }
  function boing() { tone('sine', 180, 520, 0.12, 0.18); tone('sine', 520, 160, 0.3, 0.14, 0.12); }
  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  const VIEW = {
    earth: { x0: -230, x1: 230, y0: -385, y1: 100 },
    wd: { x0: -265, x1: 205, y0: -225, y1: 225 },
    ns: { x0: -200, x1: 280, y0: -300, y1: 190 },
    bh: { x0: -300, x1: 215, y0: -215, y1: 225 },
    detect: { x0: -320, x1: 320, y0: -215, y1: 215 },
  };
  const viewKey = () => (tab === 'escape' ? M.level(es.lv).id : 'detect');
  /** 手機畫面窄：左邊多留一點空間給速度表和燃料表，不要蓋住太空船 */
  function viewTarget() { const v = { ...VIEW[viewKey()] }; if (tab === 'escape' && cw < 480) v.x0 -= (v.x1 - v.x0) * 0.2; return v; }
  const view = { ...VIEW.earth };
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
    Object.assign(view, viewTarget()); fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,10,28,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi)), py = clamp(sy(y), size / 2 + 4, ch - size / 2 - 4);
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, py);
    ctx.fillStyle = color; ctx.fillText(text, px, py);
    world();
  }
  // 飄出來的字：相同的字合併（重新播一次），不同的字往下錯開
  function floatText(text, x, y) {
    const box = $('#float'); if (!box || !cw) return;
    for (const el of box.children) if (el.textContent === text) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(el._t); el._t = setTimeout(() => el.remove(), 1600); return; }
    const el = document.createElement('span');
    el.textContent = text;
    box.append(el);
    const half = Math.min(cw / 2, el.offsetWidth / 2 + 8);
    el.style.left = `${clamp(sx(x), half, cw - half)}px`;
    el.style.top = `${clamp(sy(y) + (box.children.length - 1) * 48, 70, ch - 40)}px`;
    el._t = setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.5, 1.7), w: rnd(6.28), c: Math.random() < 0.15 ? '#ffd9b0' : Math.random() < 0.2 ? '#b9d4ff' : '#ffffff' }));
  function space(top, low, alpha = 1) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const s of STARS) { ctx.globalAlpha = alpha * (0.4 + 0.6 * Math.abs(Math.sin(time * 1.1 + s.w))); ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    world();
  }
  function nebula(x, y, r, col, a = 0.25) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function glow(x, y, r0, r1, stops) {
    const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    for (const [k, c] of stops) g.addColorStop(k, c);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r1, 0, 7); ctx.fill();
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vx *= 1 - dt * 1.2; p.vy *= 1 - dt * 1.2; p.r += dt * 10; }
      else if (p.kind === 'fire') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 6; }
      else if (p.kind === 'confetti') { p.vy += 90 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'dust') { p.vy += 60 * dt; p.vx *= 1 - dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '200,206,225'},${0.35 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'fire') { ctx.fillStyle = a > 0.6 ? `rgba(255,244,190,${a})` : a > 0.3 ? `rgba(255,170,60,${a})` : `rgba(220,70,40,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(${p.col || '255,230,120'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '210,190,160'},${0.7 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#b9a4ff'];
    const n = Math.round(70 * k), sc = 1 / cam.s;
    for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(60, 260) * sc; puff(x + rnd(-20, 20) * sc, y + rnd(-20, 20) * sc, Math.cos(a) * v, Math.sin(a) * v - 60 * sc, 'confetti', rnd(3, 6) * sc, rnd(1.4, 2.6), cols[i % cols.length]); }
  }

  // ---------- 玩法一：逃出重力井 ----------
  const DT = 1 / 240;
  const lvNow = () => M.level(es.lv);
  const shipPx = () => (narrow ? 22 : 26) / cam.s;   // 太空船畫成固定的螢幕大小
  function resetFlight() {
    Object.assign(es, { s: M.start(es.lv), stage: 'ready', result: null, endT: 0, demo: false, auto: false, trail: [], pred: null, acc: 0, freeShown: false, gotStars: 0, noodle: null, hit: null, burnT: 0 });
    es.held = { btn: false, cv: false }; es.keys = false;
    parts.length = 0; stopRoar();
    const box = $('#float'); if (box) box.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || es.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); es.lv = i; es.tries = 1; es.showRec = null; resetFlight(); pop(560, 0.1); renderPanel(); toTop();
  }
  /** 手機：換關或換案件後，捲回分頁那裡，讓畫面和下面的按鈕同時看得到 */
  function toTop() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs')?.getBoundingClientRect(); if (r && Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startFlight(demo = false) {
    if (es.stage === 'fly') return;
    ac(); if (es.stage !== 'ready') resetFlight();
    es.demo = !!demo; es.stage = 'fly'; es.showRec = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel(); toTop();
  }
  function retry() { if (es.stage === 'fly') return; es.tries++; resetFlight(); startFlight(); }
  function demo() { if (es.stage === 'fly') return; resetFlight(); startFlight(true); }
  function finish(r) {
    const lv = lvNow(); es.result = r; es.endT = 0; stopRoar();
    es.held = { btn: false, cv: false }; es.keys = false; es.fresh = null;
    const s = es.s;
    if (r === 'free') {
      es.stage = 'win'; es.gotStars = M.stars(s, lv);
      confetti(clamp(s.x, view.x0 + 60, view.x1 - 60), clamp(s.y, view.y0 + 60, view.y1 - 60)); ding(); setTimeout(() => ding(), 260); setTimeout(() => pop(1560, 0.08), 520);
      floatText(T('逃出去了！', 'Escaped!'), (view.x0 + view.x1) / 2, view.y0 + (view.y1 - view.y0) * 0.45);
      if (!es.demo) {
        if ((best[lv.id] || 0) < es.gotStars) { best[lv.id] = es.gotStars; save('kidsci-blackhole-stars', best); }
        unlock(lv.id);
      }
    } else {
      es.stage = 'fail'; es.fails++;
      if (r === 'fall') { es.hit = { x: s.x, y: s.y, t: 0 }; boing(); for (let i = 0; i < 26; i++) puff(s.x + rnd(-10, 10), s.y + rnd(-4, 4), rnd(-60, 60), rnd(-70, -10), 'dust', rnd(2, 5), rnd(0.6, 1.3)); floatText(T('咚！', 'Bonk!'), s.x, s.y - 40); }
      else if (r === 'crash') { const a = Math.atan2(s.y, s.x); es.hit = { x: Math.cos(a) * (lv.R + 2), y: Math.sin(a) * (lv.R + 2), a, t: 0 }; boom(0.45); if (!reduce) shake = 0.45; for (let i = 0; i < 40; i++) { const b = a + rnd(-1.4, 1.4), v = rnd(40, 160); puff(es.hit.x, es.hit.y, Math.cos(b) * v, Math.sin(b) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.8), '190,240,255'); } floatText(T('扁掉了！', 'Squashed!'), s.x, s.y - 50); }
      else if (r === 'noodle') { es.noodle = { a: Math.atan2(s.y, s.x), r: hyp(s.x, s.y), t: 0 }; slide(); floatText(T('🍝 變成麵條了！', '🍝 Noodled!'), s.x, s.y - 60); if (!es.demo) unlock('noodle'); }
      else if (r === 'trapped' || r === 'stuck') { pop(240, 0.14); setTimeout(() => pop(180, 0.12), 180); floatText(T('被抓住了！', 'Caught by gravity!'), s.x, s.y - 50); }
      else if (r === 'idle') pop(240, 0.12);
    }
    renderPanel();
  }
  function stepEscape(rdt) {
    stepParts(rdt);
    const lv = lvNow();
    if (es.stage === 'fly') {
      const inp = es.demo || es.auto ? M.autopilot(es.s, lv) : { burn: es.held.btn || es.held.cv || es.keys };
      es.acc += rdt;
      let n = 0;
      while (es.acc >= DT && es.stage === 'fly' && n++ < 40) {
        es.acc -= DT;
        es.s = M.step(es.s, inp, DT, lv);
        if (es.freeShown === false && es.s.freeAt >= 0) {
          es.freeShown = true; ding(); floatText(T('超過逃離速度！', 'Escape speed!'), es.s.x, es.s.y - 50);
        }
        const end = M.checkEnd(es.s, lv);
        if (end) { finish(end); break; }
      }
      const s = es.s;
      if (es.trail.length === 0 || hyp(s.x - es.trail[es.trail.length - 1][0], s.y - es.trail[es.trail.length - 1][1]) > 4) { es.trail.push([s.x, s.y]); if (es.trail.length > 260) es.trail.shift(); }
      if (es.stage === 'fly') {
        es.pred = M.predict(s, lv, lv.kind === 'planet' ? 5 : 7);
        if (s.burn) {
          setRoar(0.45, 300); es.burnT += rdt;
          const v = hyp(s.vx, s.vy) || 1, dx = v > 2 ? s.vx / v : s.x / hyp(s.x, s.y), dy = v > 2 ? s.vy / v : s.y / hyp(s.x, s.y), k = shipPx();
          if (Math.random() < rdt * 50) puff(s.x - dx * k * 0.9, s.y - dy * k * 0.9, -dx * 60 * k / 26 + rnd(-10, 10) * k / 26, -dy * 60 * k / 26 + rnd(-10, 10) * k / 26, 'fire', rnd(1.5, 3) * k / 26, rnd(0.25, 0.5));
        } else setRoar(0, 200, 0.25);
      }
    } else {
      es.endT += rdt;
      // 結束以後畫面繼續動一下：逃走的船繼續飛、被抓住的繼續繞
      if (es.stage === 'win' || es.result === 'trapped' || es.result === 'stuck') { es.acc += rdt; let n = 0; while (es.acc >= DT && n++ < 40) { es.acc -= DT; es.s = M.step(es.s, {}, DT, { ...lv, noPredict: true }); } }
      if (es.result === 'fall' && es.hit) es.hit.t += rdt;
      if (es.noodle) es.noodle.t += rdt;
    }
    updateEscape();
  }
  // ----- 畫天體 -----
  function drawEarth(lv) {
    const R = lv.R;
    glow(0, 0, R * 0.9, R * 1.45, [[0, 'rgba(120,190,255,.55)'], [1, 'rgba(120,190,255,0)']]);
    const g = ctx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R);
    g.addColorStop(0, '#6ec3ff'); g.addColorStop(0.6, '#2a78d0'); g.addColorStop(1, '#123b78');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.clip();
    ctx.fillStyle = '#5fbf6a';
    for (const [x, y, rx, ry, a] of [[-30, -30, 26, 16, 0.4], [26, -12, 20, 28, -0.3], [-8, 34, 30, 14, 0.1], [40, 40, 16, 10, 0.6]]) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (const [x, y, w] of [[-40, -50, 34], [10, -58, 28], [30, 10, 30], [-50, 18, 22]]) { const ox = ((x + time * 3 + 200) % 160) - 80; ctx.beginPath(); ctx.ellipse(ox, y, w * 0.5, 4, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    // 發射台
    ctx.fillStyle = '#545d70'; ctx.fillRect(-14, -R - 2, 28, 4); ctx.fillRect(-2, -R - 14, 4, 12);
  }
  function drawWD(lv) {
    const R = lv.R;
    glow(0, 0, R * 0.6, R * 4.2, [[0, 'rgba(220,240,255,.85)'], [0.35, 'rgba(150,200,255,.25)'], [1, 'rgba(120,170,255,0)']]);
    const g = ctx.createRadialGradient(-R * 0.3, -R * 0.3, 1, 0, 0, R);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#e8f3ff'); g.addColorStop(1, '#a9c8ff');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
  }
  function drawNS(lv) {
    const R = lv.R, a = time * 2.4;
    // 兩道會轉的光束（脈衝星）
    for (const d of [0, Math.PI]) {
      ctx.save(); ctx.rotate(a + d);
      const g = ctx.createLinearGradient(0, 0, 260, 0); g.addColorStop(0, 'rgba(170,230,255,.45)'); g.addColorStop(1, 'rgba(170,230,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(260, -26); ctx.lineTo(260, 26); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.strokeStyle = 'rgba(150,200,255,.28)'; ctx.lineWidth = 1.2;
    for (const k of [1.8, 2.8, 4]) for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * R * k * 0.95, 0, R * k, R * k * 0.62, 0, 0, 7); ctx.stroke(); }
    glow(0, 0, R * 0.5, R * 5, [[0, 'rgba(210,245,255,.95)'], [0.3, 'rgba(140,210,255,.3)'], [1, 'rgba(120,170,255,0)']]);
    ctx.fillStyle = '#f4fdff'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
  }
  const COMP = { x: 165, y: -150, r: 34 };  // 天鵝座 X-1 那樣的藍色大星星（只是示意的位置）
  function drawBH(lv, back) {
    const R = lv.R;
    if (back) {
      // 旁邊的藍色大星星，被拉走的氣體流
      glow(COMP.x, COMP.y, COMP.r * 0.6, COMP.r * 2.6, [[0, 'rgba(160,200,255,.7)'], [1, 'rgba(120,160,255,0)']]);
      const g = ctx.createRadialGradient(COMP.x - 10, COMP.y - 10, 2, COMP.x, COMP.y, COMP.r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#bcd6ff'); g.addColorStop(1, '#6f96ff');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(COMP.x, COMP.y, COMP.r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,190,120,.45)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(COMP.x - COMP.r * 0.8, COMP.y + COMP.r * 0.5); ctx.bezierCurveTo(90, -40, 70, 10, 30, 8); ctx.stroke();
      for (let i = 0; i < 9; i++) { const u = ((time * 0.35 + i / 9) % 1); const bx = (1 - u) ** 3 * (COMP.x - COMP.r * 0.8) + 3 * (1 - u) ** 2 * u * 90 + 3 * (1 - u) * u * u * 70 + u ** 3 * 30, by = (1 - u) ** 3 * (COMP.y + COMP.r * 0.5) + 3 * (1 - u) ** 2 * u * -40 + 3 * (1 - u) * u * u * 10 + u ** 3 * 8; ctx.fillStyle = `rgba(255,220,170,${0.8 * (1 - u)})`; ctx.beginPath(); ctx.arc(bx, by, 2.4, 0, 7); ctx.fill(); }
      // 麵條區
      ctx.fillStyle = 'rgba(255,60,80,.07)'; ctx.beginPath(); ctx.arc(0, 0, lv.tidal, 0, 7); ctx.fill();
      ctx.setLineDash([6, 5]); ctx.strokeStyle = `rgba(255,90,100,${0.6 + 0.3 * Math.sin(time * 5)})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, lv.tidal, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      // 吸積盤後半邊
      disk(R, false);
    } else {
      // 黑洞本體：光子環＋黑色的事件視界
      glow(0, 0, R * 0.95, R * 1.7, [[0, 'rgba(255,220,160,.95)'], [0.4, 'rgba(255,150,70,.45)'], [1, 'rgba(255,120,60,0)']]);
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
      disk(R, true);
      // X 射線閃光
      if (Math.sin(time * 7.3) > 0.82) { ctx.fillStyle = 'rgba(210,180,255,.55)'; ctx.beginPath(); ctx.arc(rnd(-R, R) * 1.6, rnd(-3, 3), rnd(2, 4), 0, 7); ctx.fill(); }
    }
  }
  function disk(R, front) {
    ctx.save(); ctx.scale(1, 0.32);
    for (let k = 0; k < 3; k++) {
      const r0 = R * (1.35 + k * 0.32), r1 = R * (1.65 + k * 0.32);
      ctx.beginPath();
      if (front) { ctx.arc(0, 0, r1, 0, Math.PI); ctx.arc(0, 0, r0, Math.PI, 0, true); }
      else { ctx.arc(0, 0, r1, Math.PI, 2 * Math.PI); ctx.arc(0, 0, r0, 2 * Math.PI, Math.PI, true); }
      const g = ctx.createLinearGradient(-r1, 0, r1, 0);
      const hot = 0.85 - k * 0.22;
      g.addColorStop(0, `rgba(255,${200 - k * 30},${120 - k * 30},${hot})`); g.addColorStop(1, `rgba(255,${120 - k * 20},60,${hot * 0.45})`);
      ctx.fillStyle = g; ctx.fill();
    }
    ctx.restore();
  }
  /** 太空船：鼻子朝 ang 的方向；k 是長度（世界單位） */
  function drawShip(x, y, ang, k, burn, stretch = 1, thin = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale((k / 26) * stretch, (k / 26) * thin);
    if (burn) {
      const fl = 14 + rnd(10);
      const g = ctx.createLinearGradient(-12, 0, -12 - fl, 0); g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(0.35, 'rgba(255,200,90,.95)'); g.addColorStop(1, 'rgba(255,90,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-11, -5); ctx.quadraticCurveTo(-12 - fl * 0.5, -6, -12 - fl, 0); ctx.quadraticCurveTo(-12 - fl * 0.5, 6, -11, 5); ctx.fill();
    }
    ctx.fillStyle = '#e24b3b';
    ctx.beginPath(); ctx.moveTo(-6, -5); ctx.lineTo(-13, -11); ctx.lineTo(-11, -4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, 5); ctx.lineTo(-13, 11); ctx.lineTo(-11, 4); ctx.fill();
    const g = ctx.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#dfe6f0'); g.addColorStop(1, '#9aa6b8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-11, -5.5); ctx.lineTo(4, -5.5); ctx.quadraticCurveTo(13, -4, 15, 0); ctx.quadraticCurveTo(13, 4, 4, 5.5); ctx.lineTo(-11, 5.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.moveTo(9, -3.6); ctx.quadraticCurveTo(14, -2, 15, 0); ctx.quadraticCurveTo(14, 2, 9, 3.6); ctx.fill();
    ctx.fillStyle = '#7fd6ff'; ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(1, 0, 3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function ring(r, col, dash, w = 2) { ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = w / cam.s; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  function drawEscape() {
    const lv = lvNow(), s = es.s;
    if (lv.kind === 'planet') space('#050a24', '#14244a'); else if (lv.kind === 'bh') space('#04020c', '#140a24'); else space('#060816', '#121a36');
    if (lv.kind === 'bh') { nebula(-160, 120, 220, '120,60,160', 0.18); nebula(120, -60, 200, '60,90,180', 0.14); }
    else if (lv.kind !== 'planet') nebula(-120, -80, 240, '70,80,170', 0.16);
    else { ctx.fillStyle = '#d8d4c8'; ctx.beginPath(); ctx.arc(150, -300, 16, 0, 7); ctx.fill(); ctx.fillStyle = '#bfbaae'; ctx.beginPath(); ctx.arc(146, -303, 4, 0, 7); ctx.arc(156, -295, 3, 0, 7); ctx.fill(); }
    // 點火圈
    if (lv.fireR) {
      const inside = hyp(s.x, s.y) < lv.fireR && es.stage === 'fly';
      ring(lv.fireR, inside ? 'rgba(255,170,70,.95)' : 'rgba(255,150,60,.6)', [10 / cam.s, 8 / cam.s], inside ? 3 : 2);
    }
    if (lv.kind === 'planet') drawEarth(lv); else if (lv.kind === 'wd') drawWD(lv); else if (lv.kind === 'ns') drawNS(lv); else drawBH(lv, true);
    // 走過的路線
    if (es.trail.length > 1) {
      ctx.strokeStyle = 'rgba(160,220,255,.45)'; ctx.lineWidth = 2 / cam.s; ctx.beginPath();
      es.trail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineTo(s.x, s.y); ctx.stroke();
    }
    // 接下來會怎麼飛（不再點火的話）
    if (es.pred && es.stage === 'fly' && es.pred.pts.length > 1) {
      const col = es.pred.end === 'free' ? 'rgba(110,255,160,.9)' : es.pred.end === 'hit' ? 'rgba(255,100,90,.95)' : 'rgba(255,255,255,.55)';
      ctx.setLineDash([4 / cam.s, 6 / cam.s]); ctx.strokeStyle = col; ctx.lineWidth = 2.2 / cam.s; ctx.beginPath(); ctx.moveTo(s.x, s.y);
      for (const [x, y] of es.pred.pts) ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
      if (es.pred.end === 'hit') { const [x, y] = es.pred.pts[es.pred.pts.length - 1]; label('✖', x, y, { size: 16, color: '#ff7a6a' }); }
    }
    // 太空船
    const k = shipPx();
    if (es.result === 'noodle' && es.noodle) {
      const n = es.noodle, u = clamp(n.t / 1.6, 0, 1), r = mix(n.r, lv.R * 0.6, ease(u)), a = n.a + u * 2.6;
      if (u < 1) {
        // 越靠近越長、越細，扭來扭去
        const len = 1 + 7 * u, w = Math.max(0.12, 1 - 0.85 * u);
        ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a + Math.PI);
        ctx.strokeStyle = '#f5d27a'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5 / cam.s, k * 0.35 * w);
        ctx.beginPath(); for (let i = 0; i <= 20; i++) { const q = i / 20; const px = -k * 0.5 * len + q * k * len, py = Math.sin(q * 12 + time * 14) * k * 0.12 * u; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
        ctx.restore();
      }
    } else if (es.result === 'crash' && es.hit) {
      const h = es.hit; ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a + Math.PI / 2); ctx.scale(k / 26 * 1.8, k / 26 * 0.25);
      ctx.fillStyle = '#dfe6f0'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#e24b3b'; ctx.fillRect(-14, -2, 28, 4); ctx.restore();
    } else if (es.result === 'fall' && es.hit) {
      const h = es.hit, b = Math.max(0, Math.sin(Math.min(h.t, 0.9) * 7)) * 12 * Math.max(0, 1 - h.t / 0.9);
      drawShip(h.x, h.y - b, -Math.PI / 2 + Math.min(1.2, h.t * 2.2), k, false);
    } else if (!(es.stage === 'win' && hyp(s.x, s.y) > lv.winR + 400)) {
      const v = hyp(s.vx, s.vy), ang = v > 2 ? Math.atan2(s.vy, s.vx) : Math.atan2(s.y, s.x);
      drawShip(s.x, s.y, ang, k, s.burn && es.stage === 'fly');
      if (es.stage === 'fly' && es.freeShown) { ctx.strokeStyle = `rgba(110,255,160,${0.4 + 0.3 * Math.sin(time * 8)})`; ctx.lineWidth = 2 / cam.s; ctx.beginPath(); ctx.arc(s.x, s.y, k * 0.9, 0, 7); ctx.stroke(); }
    }
    if (lv.kind === 'bh') drawBH(lv, false);
    drawParts();
    // 麵條掉進去以後：畫面慢慢變黑
    if (es.result === 'noodle' && es.noodle) {
      const u = clamp((es.noodle.t - 1.3) / 0.9, 0, 1) * (reduce ? 1 : 1);
      if (u > 0) { screen(); ctx.fillStyle = `rgba(0,0,0,${0.88 * u})`; ctx.fillRect(0, 0, cw, ch); world(); if (u > 0.5) label(T('連光都逃不出來……', 'Not even light gets out…'), 0, (view.y0 + view.y1) / 2, { size: narrow ? 16 : 20, color: `rgba(255,236,200,${u})` }); }
    }
    // 文字
    const lt = LEVEL_TEXT[lv.id];
    const tx = narrow ? wx(12) : (view.x0 + view.x1) / 2, ta = narrow ? 'left' : 'center';
    label(`${lt.ico} ${T(`第 ${es.lv + 1} 關：`, `Level ${es.lv + 1}: `)}${L(lt.name)}`, tx, wy(18), { size: narrow ? 14 : 15, align: ta });
    label(T(`第 ${es.tries} 次`, `Try ${es.tries}`), tx, wy(38), { size: 12.5, color: '#ffd9a8', align: ta });
    if (lv.kind === 'planet') label(L(lt.body), 0, 30, { size: 14, color: '#e6f4ff' });
    else if (lv.kind === 'bh') { label(T('黑洞', 'Black hole'), 0, -lv.tidal - 12 / cam.s, { size: 13, color: '#ffe2c4' }); label(T('🍝 麵條區', '🍝 Noodle zone'), 0, lv.tidal + 14 / cam.s, { size: 12.5, color: '#ff9aa0' }); label(T('藍色大星星', 'Big blue star'), COMP.x, COMP.y + COMP.r + 14 / cam.s, { size: 12, color: '#cfe0ff' }); }
    else label(L(lt.body), 0, lv.R + 16 / cam.s, { size: 13, color: '#e6f4ff' });
    if (lv.fireR) { const a = lv.kind === 'wd' ? -2.4 : lv.kind === 'ns' ? -2.3 : 2.4; label(T('🔥 點火圈', '🔥 Fire circle'), Math.cos(a) * lv.fireR, Math.sin(a) * lv.fireR, { size: 12.5, color: '#ffc58a' }); }
    if (es.stage === 'ready') { const q = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚀 出發」', 'Press “🚀 Go”'), (view.x0 + view.x1) / 2 + (narrow ? 20 : 40) / cam.s, view.y0 + (view.y1 - view.y0) * (lv.kind === 'planet' ? 0.42 : 0.2), { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * q})` }); }
    if (es.stage === 'win') { const st = es.gotStars; label('★'.repeat(st) + '☆'.repeat(3 - st), (view.x0 + view.x1) / 2, view.y0 + (view.y1 - view.y0) * 0.2, { size: narrow ? 30 : 38, color: '#ffd34d' }); }
    gauges();
  }
  function gauges() {
    screen();
    const lv = lvNow(), s = es.s, h = clamp(ch * (narrow ? 0.26 : 0.34), 80, 200), x0 = narrow ? 6 : 10, y0 = narrow ? 50 : 52, w = narrow ? 64 : 88;
    const b1 = narrow ? 9 : 12, b2 = narrow ? 39 : 54, bw = narrow ? 16 : 22;
    ctx.fillStyle = 'rgba(7,10,28,.74)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 52, 12); ctx.fill();
    const by = y0 + 26, ratio = M.escRatio(s, lv), f = clamp(ratio / 1.5, 0, 1), line = by + h - h / 1.5;
    // 速度條：到綠線就逃得掉
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + b1, by, bw, h);
    ctx.fillStyle = 'rgba(80,220,120,.22)'; ctx.fillRect(x0 + b1, by, bw, line - by);
    ctx.fillStyle = ratio >= 1 ? '#5be28a' : ratio > 0.8 ? '#ffc34d' : '#ff8a5a';
    ctx.fillRect(x0 + b1, by + h - f * h, bw, f * h);
    ctx.strokeStyle = '#6dff9c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + b1 - 4, line); ctx.lineTo(x0 + b1 + bw + 4, line); ctx.stroke();
    // 燃料
    const ff = s.fuel / lv.fuel;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + b2, by, bw, h);
    ctx.fillStyle = ff > 0.3 ? '#94dfe1' : '#ff6b5a'; ctx.fillRect(x0 + b2, by + h - ff * h, bw, ff * h);
    ctx.font = `800 ${narrow ? 11 : 14}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const c1 = x0 + b1 + bw / 2, c2 = x0 + b2 + bw / 2;
    ctx.fillStyle = ratio >= 1 ? '#7dffa6' : '#fff'; ctx.fillText(ratio >= 1 ? '✓' : `${Math.round(ratio * 100)}%`, c1, y0 + 13);
    ctx.fillStyle = '#cfe9f1'; ctx.fillText(`${Math.round(ff * 100)}%`, c2, y0 + 13);
    ctx.font = `700 ${narrow ? 11 : 12}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('速度', 'Speed'), c1, by + h + 14); ctx.fillText(T('燃料', 'Fuel'), c2, by + h + 14);
    ctx.fillStyle = '#9dffbf'; ctx.font = `800 ${narrow ? 10 : 11}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'left';
    ctx.fillText(T('逃離', 'Escape'), x0 + w + 4, line);
    world();
  }

  // ---------- 玩法二：黑洞偵探 ----------
  const caseNow = () => M.CASES[dt2.c];
  const xBH = () => caseNow().spots[dt2.spot];
  function resetCase(i = dt2.c) {
    Object.assign(dt2, { c: i, stage: 'look', wrong: 0, lock: 0, look: 0, year: 0, ff: false, ffBtn: false, quizPick: null, quizWrong: null, mark: null, markT: 0, picked: null, flash: 0, ring: 0 });
    dt2.spot = Math.floor(Math.random() * M.CASES[0].spots.length);
    dt2.scope = { x: -40, y: 40, on: false };
    parts.length = 0; const box = $('#float'); if (box) box.replaceChildren();
  }
  function selectCase(i) { if (i > unlockedCase() || !M.CASES[i]) return; ac(); resetCase(i); pop(560, 0.1); renderPanel(); toTop(); }
  /** 在 (x,y) 找黑洞（點畫面、按 Enter、或測試介面） */
  function guessAt(x, y) {
    if (tab !== 'detect' || dt2.stage !== 'look') return;
    ac(); const c = caseNow();
    if (c.id === 'xray') { dt2.scope = { x, y, on: true }; return; }
    const r = M.probe(c.id, x, y, { spot: dt2.spot });
    dt2.mark = { x, y, ok: r.hit }; dt2.markT = 1.4;
    if (c.id === 'weigh') dt2.picked = r.pick;
    if (r.hit) found(x, y);
    else {
      if (c.id === 'weigh' && !r.pick) { pop(300, 0.08); dt2.picked = null; renderPanel(); return; }   // 點到空的地方：不算錯
      dt2.wrong++; tone('sine', 300, 180, 0.3, 0.14);
      floatText(c.id === 'weigh' ? T('不是最重的！', 'Not the heaviest!') : r.d < 70 ? T('很近了！', 'Very close!') : T('這裡沒有……', 'Nothing here…'), x, y - 30);
      renderPanel();
    }
  }
  function found(x, y) {
    const c = caseNow();
    dt2.stage = c.id === 'weigh' ? 'done' : 'quiz'; dt2.flash = 1; dt2.ring = 0;
    ding(); setTimeout(() => pop(1320, 0.08), 160); confetti(x, y, 0.7);
    floatText(T('找到了！', 'Found it!'), x, y < -60 ? y + 90 : y - 40);
    if (c.id === 'weigh') solveCase();
    renderPanel();
  }
  function answer(i) {
    if (tab !== 'detect' || dt2.stage !== 'quiz') return;
    const Q = caseNow().id === 'xray' ? XQ : SQ;
    if (dt2.quizPick === Q.ok) return;
    ac(); dt2.quizPick = i;
    if (i === Q.ok) { dt2.quizWrong = null; dt2.stage = 'done'; solveCase(); }
    else { dt2.quizWrong = i; dt2.wrong++; tone('sine', 300, 180, 0.3, 0.14); }
    renderPanel();
  }
  function solveCase() {
    const c = caseNow(), st = M.caseStars(dt2.wrong); es.fresh = null;
    if ((solved[c.id] || 0) < st) { solved[c.id] = st; save('kidsci-blackhole-cases', solved); }
    unlock(c.id === 'xray' ? 'cygx1' : c.id);
    ding(); setTimeout(() => ding(), 240); boom(0.2);
    if (c.id === 'sgra') { const [x, y] = c.at; confetti(x, y, 1.2); }
  }
  function stepDetect(dt) {
    stepParts(dt);
    const c = caseNow();
    dt2.markT = Math.max(0, dt2.markT - dt); dt2.flash = Math.max(0, dt2.flash - dt); dt2.ring += dt;
    if (dt2.stage === 'look') dt2.look += dt;
    if (c.id === 'sgra') {
      const fast = dt2.ff || dt2.ffBtn;
      dt2.year += dt * (fast ? 2.4 : 0.12);
      if (fast && Math.random() < dt * 6) tone('sine', 900, 1100, 0.05, 0.02);
    }
    if (c.id === 'xray' && dt2.stage === 'look' && dt2.scope.on) {
      const [bx, by] = xBH(), d = hyp(dt2.scope.x - bx, dt2.scope.y - by);
      if (d <= c.tol) { dt2.lock += dt / 0.6; if (dt2.lock >= 1) { dt2.wrong = dt2.look > 16 ? 2 : dt2.look > 8 ? 1 : 0; found(bx, by); } }
      else dt2.lock = Math.max(0, dt2.lock - dt * 2);
    }
    updateDetect();
  }
  // X 光鏡的大小（世界單位）
  const SCOPE_R = 64;
  function drawXrayField(xray) {
    const c = caseNow(), [bx, by] = xBH();
    // 藍色大星星繞著看不見的黑洞（真正的雙星是兩個一起繞，這裡只畫星星在動）
    const ang = time * 0.5, sx0 = bx + Math.cos(ang) * 58, sy0 = by + Math.sin(ang) * 30;
    // 其他星星
    for (const [x, y, r, col] of [[-250, -150, 6, '255,220,170'], [230, -160, 5, '255,255,255'], [-60, 150, 7, '255,200,150'], [260, 120, 6, '200,220,255'], [-260, 130, 5, '255,240,220'], [20, -170, 4, '255,255,255'], [-120, 40, 5, '210,225,255'], [170, -20, 5, '255,230,200']]) {
      if (hyp(x - bx, y - by) < 70) continue;
      glow(x, y, 0, r * (xray ? 1.6 : 3.2), [[0, `rgba(${xray ? '120,90,200' : col},${xray ? 0.35 : 0.95})`], [1, `rgba(${col},0)`]]);
    }
    if (!xray) {
      glow(sx0, sy0, 2, 34, [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(170,200,255,.9)'], [1, 'rgba(110,150,255,0)']]);
      ctx.strokeStyle = 'rgba(255,200,150,.08)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.quadraticCurveTo((sx0 + bx) / 2, (sy0 + by) / 2 - 20, bx, by); ctx.stroke();
    } else {
      glow(sx0, sy0, 0, 16, [[0, 'rgba(160,140,255,.5)'], [1, 'rgba(160,140,255,0)']]);
      ctx.strokeStyle = 'rgba(220,170,255,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.quadraticCurveTo((sx0 + bx) / 2, (sy0 + by) / 2 - 20, bx, by); ctx.stroke();
      const fl = 0.7 + 0.3 * Math.sin(time * 13) * Math.sin(time * 5.3);
      glow(bx, by, 0, 30, [[0, `rgba(255,255,255,${fl})`], [0.25, `rgba(230,170,255,${0.8 * fl})`], [1, 'rgba(160,90,255,0)']]);
      ctx.save(); ctx.translate(bx, by); ctx.rotate(time * 3); ctx.strokeStyle = 'rgba(255,220,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, 5); ctx.stroke(); ctx.restore();
    }
    void c;
  }
  function drawDetect() {
    const c = caseNow();
    if (c.id === 'sgra') space('#0c0614', '#24101c'); else space('#050818', '#101a36');
    if (c.id === 'xray') {
      nebula(-150, -40, 220, '70,80,170', 0.14);
      drawXrayField(false);
      const sc = dt2.scope;
      if (sc.on || dt2.stage !== 'look') {
        const px = dt2.stage === 'look' ? sc.x : xBH()[0], py = dt2.stage === 'look' ? sc.y : xBH()[1];
        ctx.save(); ctx.beginPath(); ctx.arc(px, py, SCOPE_R, 0, 7); ctx.clip();
        ctx.fillStyle = '#12052a'; ctx.fillRect(px - SCOPE_R, py - SCOPE_R, SCOPE_R * 2, SCOPE_R * 2);
        drawXrayField(true); ctx.restore();
        ctx.strokeStyle = dt2.lock > 0 ? '#9dffbf' : '#d9b8ff'; ctx.lineWidth = 4 / cam.s; ctx.beginPath(); ctx.arc(px, py, SCOPE_R, 0, 7); ctx.stroke();
        ctx.strokeStyle = 'rgba(217,184,255,.5)'; ctx.lineWidth = 1.5 / cam.s; ctx.beginPath(); ctx.moveTo(px - 12, py); ctx.lineTo(px + 12, py); ctx.moveTo(px, py - 12); ctx.lineTo(px, py + 12); ctx.stroke();
        if (dt2.lock > 0 && dt2.stage === 'look') { ctx.strokeStyle = '#6dff9c'; ctx.lineWidth = 5 / cam.s; ctx.beginPath(); ctx.arc(px, py, SCOPE_R + 6, -Math.PI / 2, -Math.PI / 2 + dt2.lock * 6.283); ctx.stroke(); }
        label(T('X 光鏡', 'X-ray lens'), px, py - SCOPE_R - 12 / cam.s, { size: 12.5, color: '#e9d8ff' });
      } else label(T('👆 按住畫面，拖著 X 光鏡找', '👆 Press and drag the X-ray lens'), 0, 150, { size: narrow ? 14 : 16, color: '#f3e6ff' });
      if (dt2.stage !== 'look') label(T('天鵝座 X-1 這樣的黑洞', 'A black hole like Cygnus X-1'), xBH()[0], xBH()[1] + SCOPE_R + 16 / cam.s, { size: 13, color: '#fff3d6' });
    } else if (c.id === 'weigh') {
      nebula(0, 0, 300, '60,70,150', 0.12);
      const reveal = dt2.stage !== 'look';
      for (const sys of c.systems) {
        const a = time * sys.v + sys.x * 0.01, px = sys.x + Math.cos(a) * sys.r, py = sys.y + Math.sin(a) * sys.r;
        ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(200,220,255,.25)'; ctx.lineWidth = 1.5 / cam.s; ctx.beginPath(); ctx.arc(sys.x, sys.y, sys.r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        // 拖著的尾巴：越快越長
        for (let k = 1; k <= 10; k++) { const b = a - k * 0.06 * sys.v; ctx.fillStyle = `rgba(255,236,190,${0.4 * (1 - k / 10)})`; ctx.beginPath(); ctx.arc(sys.x + Math.cos(b) * sys.r, sys.y + Math.sin(b) * sys.r, 4 * (1 - k / 14), 0, 7); ctx.fill(); }
        glow(px, py, 0, 16, [[0, 'rgba(255,255,240,1)'], [0.3, 'rgba(255,220,150,.9)'], [1, 'rgba(255,180,90,0)']]);
        const picked = dt2.picked === sys.id && dt2.markT > 0;
        if (reveal) { const rr = 4 + Math.sqrt(sys.sun) * 2.2; glow(sys.x, sys.y, rr * 0.9, rr * 1.8, [[0, 'rgba(255,170,90,.8)'], [1, 'rgba(255,120,60,0)']]); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(sys.x, sys.y, rr, 0, 7); ctx.fill(); label(T(`${sys.sun} 個太陽`, `${sys.sun} Suns`), sys.x, sys.y + sys.r + 30, { size: 14, color: '#ffd34d' }); }
        else label('?', sys.x, sys.y, { size: 18, color: picked ? '#ff9a8a' : 'rgba(255,255,255,.75)' });
        label(sys.id, sys.x, sys.y - sys.r - 18, { size: 16, color: picked ? '#ff9a8a' : '#e6f0ff' });
      }
      label(T('三個黑洞，星星都在一樣遠的地方繞', 'Three black holes, each star the same distance away'), 0, 160, { size: narrow ? 12.5 : 14, color: '#cfe0ff' });
    } else {
      // 銀河系中心：很多星星、塵埃，S 星在橢圓上繞看不見的焦點
      nebula(c.at[0], c.at[1], 280, '200,90,60', 0.16); nebula(-200, -100, 200, '120,60,140', 0.15);
      for (let i = 0; i < 90; i++) { const x = ((i * 97.3) % 620) - 310, y = ((i * 53.7) % 420) - 210; ctx.fillStyle = `rgba(255,${200 + (i % 5) * 10},${150 + (i % 7) * 12},${0.25 + (i % 4) * 0.12})`; ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * 0.6, 0, 7); ctx.fill(); }
      const yr = c.year0 + dt2.year, [fx, fy] = c.at;
      for (const o of c.orbits) {
        // 走過的軌跡（最多畫一圈）
        const span = Math.min(dt2.year, o.P * 0.98), n = Math.max(2, Math.round(span * 14));
        if (span > 0.05) { ctx.strokeStyle = o.id === 'S2' ? 'rgba(255,214,120,.75)' : 'rgba(180,220,255,.5)'; ctx.lineWidth = (o.id === 'S2' ? 2.4 : 1.6) / cam.s; ctx.beginPath(); for (let k = 0; k <= n; k++) { const [x, y] = M.kepler(o, yr - span + (span * k) / n); k ? ctx.lineTo(fx + x, fy + y) : ctx.moveTo(fx + x, fy + y); } ctx.stroke(); }
        const [x, y] = M.kepler(o, yr);
        glow(fx + x, fy + y, 0, o.id === 'S2' ? 14 : 11, [[0, 'rgba(255,255,255,1)'], [0.35, o.id === 'S2' ? 'rgba(255,220,140,.9)' : 'rgba(190,220,255,.85)'], [1, 'rgba(255,255,255,0)']]);
        label(o.id, fx + x + 14, fy + y - 12, { size: 11.5, color: o.id === 'S2' ? '#ffd98a' : '#cfe0ff' });
      }
      if (dt2.stage !== 'look') {
        // 事件視界望遠鏡的照片（示意）：亮環中間黑黑的影子
        const k = clamp(dt2.ring / 1.2, 0, 1);
        glow(fx, fy, 6, 30 * k + 1, [[0, 'rgba(255,190,90,.95)'], [0.6, 'rgba(255,110,40,.5)'], [1, 'rgba(200,60,20,0)']]);
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(fx, fy, 8 * k + 0.1, 0, 7); ctx.fill();
        label(T('人馬座 A*', 'Sagittarius A*'), fx, fy + 38, { size: 14, color: '#ffd34d' });
      }
      label(T(`西元 ${Math.floor(yr)} 年`, `Year ${Math.floor(yr)}`), view.x1 - 70, view.y0 + 20 / cam.s + 40 / cam.s, { size: 14, color: '#ffe2c4' });
    }
    // 點錯／點對的記號
    if (dt2.mark && dt2.markT > 0 && c.id !== 'xray') { const m = dt2.mark, a = Math.min(1, dt2.markT); ctx.strokeStyle = m.ok ? `rgba(110,255,160,${a})` : `rgba(255,110,90,${a})`; ctx.lineWidth = 3 / cam.s; ctx.beginPath(); ctx.arc(m.x, m.y, 16 + (1.4 - dt2.markT) * 18, 0, 7); ctx.stroke(); }
    drawParts();
    const ct = CASE_TEXT[c.id];
    label(`${ct.ico} ${T(`第 ${dt2.c + 1} 案：`, `Case ${dt2.c + 1}: `)}${L(ct.name)}`, narrow ? wx(12) : 0, wy(18), { size: narrow ? 14 : 15, align: narrow ? 'left' : 'center' });
    if (dt2.cursor && dt2.stage === 'look' && c.id !== 'xray') { const { x, y } = dt2.cursor; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2 / cam.s; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.moveTo(x - 18, y); ctx.lineTo(x + 18, y); ctx.moveTo(x, y - 18); ctx.lineTo(x, y + 18); ctx.stroke(); }
  }

  // ---------- 版面 ----------
  function escapeTalk() {
    const lv = lvNow(), s = es.s, r = hyp(s.x, s.y);
    if (es.stage === 'ready') return L(READY[lv.id]);
    if (es.stage === 'win') return es.demo ? T('看到了嗎？<b>等太空船衝進點火圈再按住</b>，虛線變綠就放開。<b>換你試試看！</b>', 'See? <b>Wait until the ship enters the fire circle, then hold</b>, and let go when the dotted line turns green. <b>Your turn!</b>') : `${L(WIN[lv.id])} ${T(`得到 ${'★'.repeat(es.gotStars)}${es.gotStars < 3 ? '：剩下越多燃料，星星越多。' : '！省下好多燃料。'}`, `${'★'.repeat(es.gotStars)}${es.gotStars < 3 ? ': the more fuel left, the more stars.' : '! Lots of fuel saved.'}`)}`;
    if (es.stage === 'fail' && FAIL[es.result]) return `${L(FAIL[es.result])} ${L(FIX[es.result])}${es.fresh === 'noodle' ? T(' 你拿到一張<b>麵條化紀錄卡</b>！', ' You got the <b>spaghettification card</b>!') : ''}`;
    if (es.demo) return T('看隊長示範：<b>等太空船衝進橘色點火圈、跑最快的時候按住</b>，虛線變綠就放開。', 'Watch the Captain: <b>wait until the ship dives into the orange fire circle and is going fastest, then hold</b>. Let go when the dotted line turns green.');
    if (es.freeShown) return T('<b>超過逃離速度了！</b>可以放開，太空船自己會飛走。', '<b>Past escape speed!</b> You can let go; the ship will coast away on its own.');
    if (s.fuel <= 0) return T('<b>燃料用完了……</b>', '<b>Out of fuel…</b>');
    if (lv.kind === 'planet') return s.used > 0 ? T('繼續按住！看<b>速度條</b>：要超過<b>綠色的逃離線</b>。', 'Keep holding! Watch the <b>speed bar</b>: it has to pass the <b>green escape line</b>.') : T('<b>按住 🔥 噴火</b>，或按住畫面！', '<b>Hold 🔥 Fire</b>, or press and hold the picture!');
    if (es.pred && es.pred.end === 'hit' && r < lv.fireR * 1.05) return lv.kind === 'bh' ? T('<b>麵條警報！</b>按住 🔥 讓虛線往外彎！', '<b>Noodle alert!</b> Hold 🔥 to bend the dotted line outward!') : T('<b>要撞上了！</b>按住 🔥 讓虛線往外彎！', '<b>About to crash!</b> Hold 🔥 to bend the dotted line outward!');
    if (r < lv.fireR) return s.burn ? T('<b>噴！噴！噴！</b>跑最快的時候噴最划算。', '<b>Burn, burn, burn!</b> Firing while fastest gives the most push.') : T('<b>進點火圈了，按住 🔥！</b>', '<b>In the fire circle: hold 🔥!</b>');
    if (s.burn) return T('還在遠的地方，太空船跑得慢，<b>現在噴不划算</b>，先省著。', 'Still far out and slow: <b>firing now is a waste</b>. Save it.');
    if (lv.kind === 'bh') return es.pred && es.pred.end === 'hit' ? T('虛線直直穿進紅色的<b>麵條區</b>……等它衝進<b>點火圈</b>！', 'The dotted line runs straight into the red <b>noodle zone</b>… wait for the <b>fire circle</b>!') : T('看著太空船，等它衝進<b>橘色點火圈</b>。', 'Watch the ship and wait for the <b>orange fire circle</b>.');
    if (lv.kind === 'ns' && es.pred && es.pred.end === 'hit') return T('虛線指著中子星，<b>會撞上去</b>！等它衝進點火圈就按住。', 'The dotted line points at the neutron star: <b>a crash</b>! Hold as soon as the ship enters the fire circle.');
    return T('太空船離得遠、跑得慢。等它衝進<b>橘色點火圈</b>再按住 🔥。', 'The ship is far out and slow. Wait until it dives into the <b>orange fire circle</b>, then hold 🔥.');
  }
  function detectTalk() {
    const c = caseNow();
    if (dt2.stage === 'look') {
      if (c.id === 'xray') return dt2.lock > 0 ? T('<b>就是這裡！</b>按住別動……', '<b>That is it!</b> Hold still…') : dt2.look > 12 ? T('提示：看<b>藍色大星星在繞著什麼轉</b>，氣體被拉到哪裡？', 'Hint: what is the <b>big blue star circling</b>? Where is its gas being pulled?') : T('<b>第 1 案：</b>藍色大星星在繞著一個看不見的東西轉。黑洞看不見，可是它吃東西很難看：氣體轉進去時會熱到發出 <b>X 射線</b>。<b>按住畫面、拖著 X 光鏡</b>，找出它！', '<b>Case 1:</b> the big blue star is circling something invisible. A black hole cannot be seen, but it is a messy eater: gas spiralling in gets so hot it glows in <b>X-rays</b>. <b>Press and drag the X-ray lens</b> to find it!');
      if (c.id === 'weigh') return dt2.wrong ? T('那顆星星繞得比較慢，表示中間的東西<b>比較輕</b>。再看一次：<b>哪顆星星跑得最快？</b>', 'That star goes round more slowly, so the thing in the middle is <b>lighter</b>. Look again: <b>which star is fastest?</b>') : T('<b>第 2 案：</b>三個看不見的黑洞，星星都在<b>一樣遠</b>的地方繞。中間越重，星星就被拉得越用力、繞得越快。<b>點出最重的那一個！</b>', '<b>Case 2:</b> three invisible black holes, each with a star going round at the <b>same distance</b>. The heavier the middle, the harder it pulls and the faster the star goes. <b>Tap the heaviest one!</b>');
      if (dt2.year < 6) return T('<b>最後一案：銀河系的中心！</b>這裡有很多星星繞著一個看不見的東西轉。<b>按住「⏩ 快轉」</b>，看看星星這幾十年怎麼跑。', '<b>Final case: the centre of our galaxy!</b> Many stars here circle something invisible. <b>Hold “⏩ Fast-forward”</b> to watch the stars over the decades.');
      return dt2.wrong >= 2 ? T('提示：看黃色的 <b>S2</b>，它在哪裡<b>轉彎最急、跑最快</b>？黑洞就在那個轉角的裡面。', 'Hint: look at the yellow <b>S2</b>. Where does it <b>turn sharpest and move fastest</b>? The black hole is just inside that bend.') : dt2.wrong === 1 ? T('不在那裡。黑洞<b>不在橢圓的正中間</b>，在星星<b>最靠近時繞過的那一點</b>。', 'Not there. The black hole is <b>not in the middle of the ovals</b>; it is at the point the stars <b>swing around when closest</b>.') : T('看到了嗎？每顆星星都繞著<b>同一個看不見的點</b>轉。<b>點那個點！</b>', 'See? Every star swings around the <b>same invisible point</b>. <b>Tap that point!</b>');
    }
    if (dt2.stage === 'quiz') {
      const Q = c.id === 'xray' ? XQ : SQ;
      if (dt2.quizWrong !== null) return L(Q.why[dt2.quizWrong]);
      return c.id === 'xray' ? T('<b>找到了！</b>這裡一直閃 X 射線，可是平常的光什麼都看不到。', '<b>Found it!</b> X-rays keep flashing here, yet in ordinary light there is nothing to see.') : T('<b>找到人馬座 A* 了！</b>最後一題……', '<b>You found Sagittarius A*!</b> One last question…');
    }
    if (c.id === 'xray') return L(XQ.why[0]) + T(' 這就像 1970 年代科學家認出的<b>天鵝座 X-1</b>。', ' Just like <b>Cygnus X-1</b>, which scientists recognised in the 1970s.');
    if (c.id === 'weigh') return T('<b>B 最重！</b>同樣的距離，B 的星星跑最快，表示中間的黑洞拉得最用力。科學家就是這樣<b>秤</b>看不見的黑洞。', '<b>B is heaviest!</b> At the same distance B’s star is fastest, so its black hole pulls hardest. That is how scientists <b>weigh</b> black holes they cannot see.');
    return L(SQ.why[SQ.ok]) + T(' 2020 年，追蹤這些星星的科學家得到<b>諾貝爾物理獎</b>；2022 年事件視界望遠鏡拍到它的第一張照片。<b>你是黑洞偵探了！</b>', ' In 2020 the scientists who tracked these stars won the <b>Nobel Prize in Physics</b>, and in 2022 the Event Horizon Telescope released its first image. <b>You are a black hole detective!</b>');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('黑洞紀錄卡', 'Black hole record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${es.fresh === id ? ' fresh' : ''}${es.showRec === id ? ' on' : ''}" aria-pressed="${es.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${es.showRec ? `<p class="fact">${REC[es.showRec].ico} ${records.includes(es.showRec) ? L(REC[es.showRec].text) : T(`還沒拿到。${L(REC[es.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[es.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => (n ? '★'.repeat(n) + '☆'.repeat(3 - n) : '');
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    setLoose(false);
    if (tab === 'escape') {
      const lv = lvNow(), top = unlockedLevel(), st = es.stage, lt = LEVEL_TEXT[lv.id];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<p class="bodycard"><span class="big">${lt.ico}</span><span>${L(lt.card)}</span></p><button class="cta" id="go" type="button">🚀 ${T('出發！', 'Go!')}</button>` : ''}
        ${st === 'fly' ? `<button class="cta hold burn" id="burn" type="button" ${es.demo ? 'disabled' : ''}>🔥 ${T('按住噴火', 'Hold to fire')}</button>
          <p class="keys">${T('鍵盤：按住空白鍵或 ↑ 噴火', 'Keyboard: hold Space or ↑ to fire')}</p>` : ''}
        ${st === 'win' ? (es.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : es.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[es.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[es.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再飛一次，拿更多星星', 'Fly again for more stars')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：黑洞偵探 →', 'Next: black hole detective →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再逃一次', 'Escape again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('再試一次', 'Try again')}</button>${es.fails >= 2 && !es.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[l.id] ? 'got' : ''}" aria-pressed="${es.lv === i}" ${i > top || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i>${starStr(best[l.id] || 0)}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startFlight());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(es.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('detect'));
      bindHold($('#burn'), (on) => { es.held.btn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      escKey = ''; updateEscape();
    } else {
      const c = caseNow(), st = dt2.stage, topC = unlockedCase();
      const Q = c.id === 'xray' ? XQ : SQ;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${detectTalk()}</p></div>
        ${c.id === 'sgra' && st === 'look' ? `<button class="cta hold ff" id="ff" type="button">⏩ ${T('按住快轉時間', 'Hold to fast-forward')}</button>` : ''}
        ${st === 'look' ? `<p class="keys">${c.id === 'xray' ? T('鍵盤：方向鍵移動 X 光鏡', 'Keyboard: arrow keys move the X-ray lens') : c.id === 'sgra' ? T('鍵盤：按住 F 快轉；方向鍵移動準星、Enter 點下去', 'Keyboard: hold F to fast-forward; arrows move the crosshair, Enter to tap') : T('鍵盤：方向鍵移動準星、Enter 點下去', 'Keyboard: arrows move the crosshair, Enter to tap')}</p>` : ''}
        ${st === 'quiz' ? `<fieldset class="quiz"><legend><i>?</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-ans="${i}" class="${dt2.quizWrong === i ? 'wrong' : ''}">${L(a)}</button>`).join('')}</fieldset>` : ''}
        ${st === 'done' ? `<div class="result"><div class="head"><span class="big">${CASE_TEXT[c.id].ico}</span><h3>${T('破案了！', 'Case solved!')} <span class="stars">${starStr(M.caseStars(dt2.wrong))}</span><small>${dt2.wrong ? T('猜錯越少，星星越多', 'Fewer wrong guesses, more stars') : T('一次就找到！', 'Found first time!')}</small></h3></div></div>
          ${dt2.c < M.CASES.length - 1 ? `<button class="cta next" id="nextcase" type="button">${T(`下一案：${L(CASE_TEXT[M.CASES[dt2.c + 1].id].name)} →`, `Next case: ${L(CASE_TEXT[M.CASES[dt2.c + 1].id].name)} →`)}</button>` : `<div class="badge"><span class="big">🕵️</span><b>${T('黑洞偵探', 'Black hole detective')}</b><span>${T('三個案子都破了！', 'All three cases solved!')}</span></div>`}
          <button class="ghost" id="again" type="button">⟲ ${T('這一案再玩一次', 'Play this case again')}</button>` : ''}
        <div class="levels" role="group" aria-label="${T('案件', 'Cases')}">${M.CASES.map((k, i) => `<button type="button" data-case="${i}" class="${solved[k.id] ? 'got' : ''}" aria-pressed="${dt2.c === i}" ${i > topC ? 'disabled' : ''}><span class="big">${i > topC ? '🔒' : CASE_TEXT[k.id].ico}</span><span>${i + 1}. ${L(CASE_TEXT[k.id].short)}</span><i>${starStr(solved[k.id] || 0)}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      bindHold($('#ff'), (on) => { dt2.ffBtn = on; });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      panel.querySelectorAll('[data-case]').forEach((b) => { b.onclick = () => selectCase(+b.dataset.case); });
      $('#nextcase')?.addEventListener('click', () => selectCase(dt2.c + 1));
      $('#again')?.addEventListener('click', () => { resetCase(); renderPanel(); });
      // 破案以後下面有結果和紀錄卡：手機上不要讓畫面黏住蓋住它們
      if (st !== 'look') setLoose(true);
      detKey = ''; updateDetect();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { es.showRec = es.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (es.stage === 'win' || es.stage === 'fail') { if (tab === 'escape') setLoose(es.stage === 'win' && es.lv === M.LEVELS.length - 1); }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  function setLoose(on) { $('.stage')?.classList.toggle('loose', !!on); }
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
  let escKey = '', detKey = '';
  function updateEscape() {
    if (tab !== 'escape' || !$('#talk')) return;
    const s = es.s, talk = escapeTalk(), burn = !!s.burn && es.stage === 'fly';
    const key = `${talk}|${burn}|${es.stage}`;
    if (key === escKey) return; escKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#burn')?.classList.toggle('on', burn);
    const lv = lvNow();
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[lv.id].name)}：太空船的速度是逃離速度的 ${Math.round(M.escRatio(s, lv) * 100)}%，燃料剩 ${Math.round((s.fuel / lv.fuel) * 100)}%。`, `${L(LEVEL_TEXT[lv.id].name)}: the ship is at ${Math.round(M.escRatio(s, lv) * 100)}% of escape speed with ${Math.round((s.fuel / lv.fuel) * 100)}% fuel left.`));
  }
  function updateDetect() {
    if (tab !== 'detect' || !$('#talk')) return;
    const talk = detectTalk(), key = `${talk}|${dt2.stage}`;
    if (key === detKey) return; detKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`黑洞偵探：${L(CASE_TEXT[caseNow().id].name)}。`, `Black hole detective: ${L(CASE_TEXT[caseNow().id].name)}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (es.stage === 'fly') resetFlight();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = 'none';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('連光都逃不掉', 'Not even light escapes')}</p>
          <h1>${T('黑洞<em>大逃脫</em>', 'The great <em>black hole</em> escape')}</h1>
          <p class="sub">${T('要飛多快才逃得掉？星球越重、越小，就要飛越快。快到比光還快才逃得掉的地方，就是黑洞！', 'How fast must you go to get away? The heavier and smaller a world, the faster you need. Where you would have to beat the speed of light, that is a black hole!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="escape" aria-selected="${tab === 'escape'}"><span class="n">1</span><span class="t">🚀 ${T('逃出重力井', 'Escape the gravity well')}<small>${T('抓準時機點火！', 'Fire at the right moment!')}</small></span></button>
          <button type="button" role="tab" data-tab="detect" aria-selected="${tab === 'detect'}"><span class="n">2</span><span class="t">🕵️ ${T('黑洞偵探', 'Black hole detective')}<small>${T('找出看不見的黑洞', 'Find the invisible hole')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('太空', 'Space')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('黑洞的三個祕密', 'Three secrets of black holes')}</h2>
          <div class="steps">
            <article><div class="ico">🚀</div><h3>${T('逃離速度', 'Escape speed')}</h3><p>${T('球丟得越用力，飛得越高。如果快到每秒大約 11.2 公里，就再也不會掉回地球，這叫地球的「逃離速度」。星球越重、越小，逃離速度越大：白矮星每秒好幾千公里，中子星大約是光速的一半。', 'The harder you throw a ball, the higher it goes. At about 11.2 km per second it would never fall back to Earth: that is Earth’s escape speed. The heavier and smaller a world, the higher it gets: thousands of km per second for a white dwarf, about half the speed of light for a neutron star.')}</p></article>
            <article><div class="ico">🕳️</div><h3>${T('連光都逃不掉', 'Not even light escapes')}</h3><p>${T('如果逃離速度比光速還快，連光都跑不出來，那就是黑洞。黑洞不是洞，是很重很重的東西擠在很小的地方；「進去就出不來」的邊界叫事件視界。很重的星星死掉時，核心就可能塌成黑洞。', 'If the escape speed is faster than light, not even light can get out: that is a black hole. It is not a hole but something very, very heavy squeezed into a tiny space; the line of no return is the event horizon. When a very heavy star dies, its core can collapse into one.')}</p></article>
            <article><div class="ico">🔭</div><h3>${T('看不見怎麼找', 'Finding the invisible')}</h3><p>${T('黑洞吃東西很難看：氣體被拉進去之前，轉得又快又熱，會發出 X 射線（天鵝座 X-1 就是這樣被找到的）。旁邊的星星也會洩密：科學家追蹤銀河系中心的星星好幾十年，發現它們繞著大約 400 萬個太陽重的人馬座 A* 轉。', 'Black holes are messy eaters: gas pulled in gets so fast and hot that it glows in X-rays (that is how Cygnus X-1 was found). Nearby stars give them away too: scientists tracked stars at the centre of our galaxy for decades and found them circling Sagittarius A*, about 4 million times the Sun’s mass.')}</p></article>
          </div>
          <p class="more">${T('掉進黑洞會怎樣？靠近小黑洞時，會先被拉成長長的麵條（麵條化）；超大的黑洞（像人馬座 A*）在事件視界外拉長的力量還不大，可能不知不覺就越過邊界，可是一樣再也出不來。至於「只吐不吃」的白洞，和穿越時空的蟲洞，都<b>只是理論，還沒有被發現</b>。', 'What if you fell into a black hole? Near a small one you would be stretched into a long noodle first (spaghettification). Near a giant one like Sagittarius A*, the stretching outside the horizon is still gentle, so you might cross without noticing, but you still could never come out. As for white holes that only spit things out, and wormholes through space-time: <b>they are only ideas from theory and have never been found</b>.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：黑洞是怎麼來的、要飛多快才逃得掉、怎麼找到看不見的黑洞、掉進去會不會變成麵條，還有白洞和蟲洞的傳說。', 'This experiment game goes with this episode of Science Good Listen: where black holes come from, how fast you must go to escape, how invisible black holes are found, whether you would turn into spaghetti, and the legends of white holes and wormholes.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的星星天文台島聽故事', 'Listen on Star Observatory Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); escKey = ''; detKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const ptr = (e) => { const r = canvas.getBoundingClientRect(); return [wx(e.clientX - r.left), wy(e.clientY - r.top)]; };
    canvas.onpointerdown = (e) => {
      if (tab === 'escape') {
        if (es.stage === 'ready') { startFlight(); return; }
        if (es.stage === 'fly' && !es.demo) { ac(); es.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else {
        const [x, y] = ptr(e);
        if (caseNow().id === 'xray') { try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } dragging = true; }
        guessAt(x, y);
      }
    };
    canvas.onpointermove = (e) => { if (tab === 'detect' && dragging && caseNow().id === 'xray' && dt2.stage === 'look') { const [x, y] = ptr(e); dt2.scope = { x, y, on: true }; } };
    canvas.onpointerup = canvas.onpointercancel = () => { es.held.cv = false; dragging = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  let dragging = false;
  // 鍵盤：玩法一按住空白鍵或 ↑ 噴火；玩法二方向鍵移動 X 光鏡或準星、Enter 點、F 快轉
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-case], [data-ans], #go, #retry, #demo, #nextlv, #next, #nextcase, #again, #sound')) return;
    if (tab === 'escape') {
      if (es.stage === 'fly' && !es.demo && [' ', 'ArrowUp', 'w', 'W'].includes(e.key)) { es.keys = true; e.preventDefault(); }
      else if (es.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startFlight(); e.preventDefault(); }
      return;
    }
    if (dt2.stage !== 'look') return;
    const c = caseNow(), step = 14;
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (mv) {
      e.preventDefault();
      if (c.id === 'xray') { const sc = dt2.scope; dt2.scope = { x: clamp(sc.x + mv[0], -300, 300), y: clamp(sc.y + mv[1], -200, 200), on: true }; }
      else { const cu = dt2.cursor || { x: 0, y: 0 }; dt2.cursor = { x: clamp(cu.x + mv[0], -300, 300), y: clamp(cu.y + mv[1], -200, 200) }; }
    } else if ((e.key === 'Enter' || e.key === ' ') && c.id !== 'xray' && onBody) { e.preventDefault(); const cu = dt2.cursor || { x: 0, y: 0 }; guessAt(cu.x, cu.y); }
    else if ((e.key === 'f' || e.key === 'F') && c.id === 'sgra') { dt2.ff = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) es.keys = false;
    if (e.key === 'f' || e.key === 'F') dt2.ff = false;
  });
  window.addEventListener('blur', () => { es.keys = false; es.held = { btn: false, cv: false }; dt2.ff = false; dt2.ffBtn = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    requestAnimationFrame(frame);   // 先排好下一格：就算這一格出錯，畫面也不會停住
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'escape') { stepEscape(dt); drawEscape(); } else { stepDetect(dt); drawDetect(); }
      screen();
    }
  }
  if (cleared().length) { es.lv = unlockedLevel(); es.s = M.start(es.lv); }
  resetCase(Math.min(unlockedCase(), M.CASES.length - 1));
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__blackhole = { es, dt2, M, startFlight, retry, demo, selectLevel, setTab, selectCase, guessAt, answer, resetCase, finish, play(i) { if (i !== undefined) es.lv = i; resetFlight(); es.auto = true; startFlight(); }, hold(on) { es.held.btn = !!on; }, solveX() { const [x, y] = xBH(); dt2.scope = { x, y, on: true }; }, get records() { return records; }, get best() { return best; }, get solved() { return solved; }, get cam() { return cam; } };
})();
