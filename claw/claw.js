'use strict';
// 獵豹追擊——當一隻獵豹在莽原上追瞪羚（從空中往下看）：脊椎像彈簧要照節奏跑、爪子像釘鞋抓地、
// 急轉彎前先煞車（轉彎要的力跟速度平方成正比）、急轉彎甩尾巴讓身體轉向、衝刺力有限。
// 再到極速研究站：爪子和彎道、空中轉身、彈簧背、遊隼俯衝、旗魚魚雷、減阻比一比。規則和數字來自 claw-model.js。
(() => {
  const C = window.CONFIG, M = window.ClawModel;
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
  const kmh = (v) => Math.round(v * 3.6);
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const SLOW = 0.8;   // 遊戲時間放慢一點，小朋友才跟得上

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '🐆', name: ['第一次衝刺', 'The first sprint'], short: ['衝刺', 'Sprint'] },
    brake: { ico: '🛑', name: ['瞪羚急轉彎', 'The gazelle jinks'], short: ['煞車', 'Brake'] },
    tail: { ico: '〰️', name: ['甩尾巴轉身', 'Tail-flick turns'], short: ['甩尾', 'Tail'] },
    ground: { ico: '🟫', name: ['泥巴、石頭和沙', 'Mud, rock and sand'], short: ['地面', 'Ground'] },
    botswana: { ico: '📡', name: ['波札那：戴項圈的獵豹', 'Botswana: the collared cheetah'], short: ['波札那', 'Botswana'] },
  };
  const PREY = (lv) => (M.level(lv).id === 'botswana' ? T('黑斑羚', 'impala') : T('瞪羚', 'gazelle'));
  const READY = {
    first: ['你是一隻<b>獵豹</b>，前面有一隻<b>湯氏瞪羚</b>。獵豹的<b>脊椎像彈簧</b>：看左下角，彈簧<b>彎到綠色</b>時按「跑！」，一伸一彎，步伐最大。亂按太快，彈簧還沒彎好，反而跑不快！在<b>衝刺力</b>用完之前追上牠！', 'You are a <b>cheetah</b>, and a <b>Thomson’s gazelle</b> is ahead. A cheetah’s <b>spine works like a spring</b>: watch the bottom-left corner and press “Run!” when the spring <b>bends into the green</b>. Stretch, bend, and every stride is huge. Mash too fast and the spring never bends, so you run slowly! Catch it before your <b>sprint power</b> runs out!'],
    brake: ['瞪羚會<b>急轉彎</b>！地上會出現<b>速限牌</b>。轉彎要的力跟<b>速度×速度</b>成正比，太快就會打滑、翻滾。看到牌子就<b>按住「煞車」</b>，慢到牌子上的數字以下再轉。', 'The gazelle will <b>jink</b>! A <b>speed-limit sign</b> appears on the ground. The force a turn needs grows with <b>speed × speed</b>, so too fast means skidding or tumbling. When you see a sign, <b>hold “Brake”</b> until you are under its number, then turn.'],
    tail: ['這次的彎<b>更急</b>（〰）！身體要很快轉向，腳才能朝新的方向推地。快進彎時按<b>「甩尾」</b>：尾巴往外甩，身體就往內轉（反向轉）。也要記得先煞車喔。', 'These turns are <b>sharper</b> (〰)! Your body must swing round quickly so your feet can push in the new direction. Just before the turn, press <b>“Tail”</b>: the tail swings out and the body turns in (they rotate opposite ways). Brake first, too.'],
    ground: ['路上有<b>泥巴、石頭和鬆沙</b>。獵豹的爪子<b>不能完全收起來</b>，像<b>釘鞋</b>插進泥土抓地；可是石頭插不進去，泥巴和鬆沙又滑又軟。看右下角的地面，滑的地方要<b>更早煞車</b>。', 'There is <b>mud, rock and loose sand</b> on the way. A cheetah’s claws <b>cannot fully retract</b>, so they dig into soil like <b>running spikes</b>; but they cannot dig into rock, and mud and sand are slippery and soft. Watch the ground label at the bottom right and <b>brake earlier</b> where it is slippery.'],
    botswana: ['真實的研究！2013 年科學家在<b>波札那</b>幫野生獵豹戴上<b>項圈</b>（GPS＋感測器），記錄了 367 次奔跑。這次追<b>黑斑羚</b>，牠會轉好幾個彎。抓到之後看你的<b>項圈記錄</b>：最快的時候，是抓到的時候嗎？', 'Real research! In 2013 scientists in <b>Botswana</b> fitted wild cheetahs with <b>collars</b> (GPS plus motion sensors) and recorded 367 runs. This time you chase an <b>impala</b> that turns again and again. After the catch, check your <b>collar record</b>: were you fastest at the moment you caught it?'],
  };
  const FAIL = {
    tired: ['<b>跑不動了！</b>衝刺力用完，獵豹只好停下來喘氣。', '<b>Out of puff!</b> Your sprint power ran out, so the cheetah had to stop and pant.'],
    escape: ['<b>獵物跑掉了！</b>距離拉得太遠，追不到了。', '<b>It got away!</b> The gap grew too big to close.'],
    tumble: ['<b>翻滾了！</b>轉彎太快，需要的力比爪子抓得住的大太多，整隻獵豹滾了出去（還好沒受傷）。', '<b>Tumble!</b> You turned so fast that the force needed was far more than your claws could grip, and you rolled right over (unhurt).'],
    wide: ['<b>衝出彎道了！</b>轉不過去，被甩到外面，獵物不見了。', '<b>Overshot the turn!</b> You could not get round and were flung wide, and the prey vanished.'],
  };
  const REC = {
    gallop: { ico: '🦴', name: ['彈簧脊椎', 'The spring spine'], text: ['獵豹跑步時<b>脊椎一彎一伸</b>，像彈簧：彎起來時前後腳靠近，伸直時前腳往前、後腳往後伸得很遠，<b>步幅</b>就變大。速度＝步幅×步頻（一秒跑幾步）；研究發現獵豹跑越快，一秒跑的步數也越多。', 'When a cheetah runs, its <b>spine bends and stretches</b> like a spring: bent, the front and back feet come close; stretched, the front feet reach far forward and the back feet far back, so each <b>stride</b> is longer. Speed = stride length × stride frequency (strides per second), and studies found cheetahs take more strides per second as they speed up.'], how: ['過第 1 關', 'Clear level 1'], date: ['步幅×步頻', 'Stride×rate'] },
    brakes: { ico: '🛑', name: ['超級煞車', 'Super brakes'], text: ['幫野生獵豹戴項圈的研究發現，獵豹不只加速很猛，<b>煞車和轉彎</b>的力量也是陸地哺乳動物裡數一數二的。轉彎要的力跟<b>速度的平方</b>成正比：速度變兩倍，要四倍的力，所以要先慢下來。', 'Studies of collared wild cheetahs found they are not only great at speeding up: their <b>braking and turning</b> forces are among the biggest of any land mammal. The force a turn needs grows with <b>speed squared</b>: twice as fast needs four times the force, so slow down first.'], how: ['過第 2 關', 'Clear level 2'], date: ['v²', 'v²'] },
    rudder: { ico: '〰️', name: ['尾巴方向舵', 'The tail rudder'], text: ['獵豹又長又毛茸茸的尾巴，急轉彎時會甩動。尾巴往一邊甩，身體就往另一邊轉（反向轉），幫身體快一點轉向。2016 年的研究還發現，毛讓尾巴迎風的面積差不多變兩倍，速度快時空氣的力也能幫忙。', 'A cheetah swings its long, furry tail in sharp turns. When the tail swings one way, the body turns the other (counter-rotation), helping it turn quickly. A 2016 study also found the fur nearly doubles the tail’s area facing the air, so at high speed air forces can help too.'], how: ['過第 3 關', 'Clear level 3'], date: ['反向轉', 'Opposite'] },
    cleats: { ico: '🐾', name: ['釘鞋爪子', 'Spiked running shoes'], text: ['大部分的貓會把爪子收起來，獵豹的爪子<b>收不完全</b>，又短又鈍，跑步時像<b>釘鞋</b>一樣插進泥土抓地。可是爪子要插得進去才有用：硬石頭插不進去，濕泥巴和鬆沙還是會滑。', 'Most cats pull their claws in, but a cheetah’s short, blunt claws <b>cannot fully retract</b>, so they dig into soil like <b>running spikes</b>. But claws only help if they can dig in: they cannot grip hard rock, and wet mud and loose sand still slip.'], how: ['過第 4 關', 'Clear level 4'], date: ['釘鞋', 'Spikes'] },
    collar: { ico: '📡', name: ['項圈裡的祕密', 'Secrets in the collar'], text: ['2013 年 Wilson 等人在波札那幫野生獵豹戴上 GPS＋感測器項圈，記錄了 367 次奔跑：最快 25.9 m/s（大約 93 km/h），可是<b>大部分的狩獵只用中等速度</b>，加速、煞車和轉彎才是關鍵。另一個研究也發現，獵豹在最後幾秒會<b>慢下來</b>，才跟得上獵物急轉彎。', 'In 2013 Wilson and colleagues fitted wild cheetahs in Botswana with GPS and motion-sensor collars and recorded 367 runs: the top speed was 25.9 m/s (about 93 km/h), but <b>most hunts used only moderate speeds</b>; accelerating, braking and turning were what mattered. Another study found cheetahs <b>slow down</b> in the last few seconds so they can follow the prey’s sharp turns.'], how: ['過第 5 關', 'Clear level 5'], date: ['93 km/h', '93 km/h'] },
    oops: { ico: '😮‍💨', name: ['追不到也沒關係', 'Missing is normal'], text: ['真的獵豹也常常追不到，要休息、再找下一次機會。以前大家以為獵豹是因為<b>身體太熱</b>才放棄；2013 年用體溫記錄器研究野生獵豹，發現牠們放棄追捕<b>不是因為太熱</b>（反而是抓到獵物之後體溫才升高）。', 'Real cheetahs often miss and must rest and try again. People used to think cheetahs gave up because they <b>overheated</b>; but a 2013 study with body-temperature loggers on wild cheetahs found they did <b>not</b> abandon hunts because of heat (their temperature rose after a successful hunt instead).'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['不是太熱', 'Not heat'] },
    grip: { ico: '↪️', name: ['v² 的祕密', 'The v² secret'], text: ['同一個彎，<b>速度變兩倍，需要的側向力變四倍</b>（v²÷R）。抓地力＝摩擦力＋爪子插進地面的幫忙；需要的比抓得住的多，就會打滑往外滑。所以放慢就能轉過同一個彎。', 'On the same bend, <b>twice the speed needs four times the sideways force</b> (v² ÷ R). Grip = friction plus help from claws digging in; if you need more than you can grip, you skid outwards. That is why slowing down gets you round the same bend.'], how: ['研究站：爪子和彎道', 'Lab: claws and corners'], date: ['×4', '×4'] },
    spin: { ico: '🔄', name: ['空中轉身', 'The mid-air twist'], text: ['在空中沒有東西可以推，甩尾巴只能讓<b>身體轉向</b>（尾巴往一邊，身體往另一邊），整隻獵豹的<b>重心路線</b>不會因此轉彎。要讓路線轉彎，還是要靠腳爪踩在地上的摩擦力。', 'In the air there is nothing to push on, so swinging the tail can only turn the <b>body</b> (tail one way, body the other); the path of the whole cheetah’s <b>centre of mass</b> does not bend. To change the path, the feet must push on the ground with friction.'], how: ['研究站：空中轉身', 'Lab: mid-air twist'], date: ['重心', 'Centre'] },
    spine: { ico: '🌀', name: ['彈簧背比一比', 'Springy back test'], text: ['同樣的腿，<b>背會彎</b>的獵豹每一步跨得比較遠（示意）。把步頻（一秒幾步）變兩倍，每一步的長度<b>不會</b>跟著變兩倍，是速度變兩倍：速度＝步幅×步頻。', 'With the same legs, a cheetah with a <b>bending back</b> reaches further each stride (illustration). Doubling the stride rate (strides per second) does <b>not</b> double the length of each stride; it doubles the speed: speed = stride length × stride rate.'], how: ['研究站：彈簧背', 'Lab: springy back'], date: ['步幅', 'Stride'] },
    falcon: { ico: '🦅', name: ['遊隼俯衝', 'The falcon’s dive'], text: ['遊隼俯衝時把翅膀收起來，身體像<b>水滴</b>，阻力很小，速度可以超過 <b>320 km/h</b>（有一次記錄到 389 km/h）。鼻孔裡的<b>小錐子</b>（骨質突起）被認為可以讓衝進來的空氣慢下來；<b>第三眼瞼</b>像護目鏡，保護眼睛又看得到。', 'A diving peregrine tucks its wings into a <b>teardrop</b> shape with very little drag and can top <b>320 km/h</b> (one dive was clocked at 389 km/h). Little bony <b>cones in its nostrils</b> are thought to slow the rushing air; a <b>third eyelid</b> works like goggles, protecting the eye while it still sees.'], how: ['研究站：遊隼俯衝', 'Lab: falcon dive'], date: ['320+', '320+'] },
    sail: { ico: '🐟', name: ['旗魚魚雷', 'The sailfish torpedo'], text: ['旗魚衝刺時把大背鰭<b>收起來</b>，身體像魚雷，阻力變小；靠近沙丁魚群時再<b>豎起背鰭</b>，用尖嘴左右揮打。常聽說旗魚能游 110 km/h，可是 2016 年的研究估計牠最快大約 <b>30 km/h</b>；游太快還會冒出<b>空化氣泡</b>傷到鰭，大約 36–54 km/h 就是上限。', 'A sailfish <b>folds down</b> its big dorsal fin to dash like a torpedo with less drag, then <b>raises</b> it near a school of sardines and slashes with its bill. It is often said to swim at 110 km/h, but a 2016 study estimated a top speed of about <b>30 km/h</b>; swimming faster would make <b>cavitation bubbles</b> that damage the fins, limiting fish to roughly 36–54 km/h.'], how: ['研究站：旗魚魚雷', 'Lab: sailfish torpedo'], date: ['≈30 km/h', '≈30 km/h'] },
    drag: { ico: '⚖️', name: ['減阻大賽', 'The drag race'], text: ['<b>水滴形</b>的阻力只有磚塊的二十幾分之一。水比空氣重大約 800 倍，同樣形狀、同樣速度，在水裡的阻力大很多，所以旗魚再怎麼流線型，也游不到遊隼飛的速度。三位冠軍的祕密：<b>流線型減阻、摩擦力管理、結構彈性</b>。', 'A <b>teardrop</b> has about one twenty-fifth of the drag of a brick. Water is about 800 times denser than air, so the same shape at the same speed feels far more drag in water; however streamlined a sailfish is, it cannot swim as fast as a falcon flies. The champions’ secrets: <b>streamlining, managing friction, and springy structures</b>.'], how: ['研究站：減阻比一比', 'Lab: drag race'], date: ['÷25', '÷25'] },
  };
  const ST_TEXT = {
    grip: { ico: '🐾', name: ['爪子和彎道', 'Claws and corners'] },
    spin: { ico: '🔄', name: ['空中轉身', 'Mid-air twist'] },
    spine: { ico: '🌀', name: ['彈簧背', 'Springy back'] },
    falcon: { ico: '🦅', name: ['遊隼俯衝', 'Falcon dive'] },
    sail: { ico: '🐟', name: ['旗魚魚雷', 'Sailfish torpedo'] },
    drag: { ico: '⚖️', name: ['減阻比一比', 'Drag race'] },
  };
  const STATIONS = ['grip', 'spin', 'spine', 'falcon', 'sail', 'drag'];
  const GROUND_TEXT = {
    grass: { ico: '🌾', name: ['乾草地', 'Dry grass'], note: ['爪子插得進去，抓得牢', 'Claws dig in: good grip'] },
    rock: { ico: '🪨', name: ['石頭地', 'Rock'], note: ['爪子插不進去', 'Claws cannot dig in'] },
    mud: { ico: '🟫', name: ['濕泥巴', 'Wet mud'], note: ['好滑！要很早煞車', 'Slippery! Brake early'] },
    sand: { ico: '🏜️', name: ['鬆沙', 'Loose sand'], note: ['軟軟的會滑、跑不快', 'Soft, slippery and slow'] },
  };
  const SHAPE_TEXT = { brick: { ico: '🧱', name: ['磚塊', 'Brick'] }, ball: { ico: '⚽', name: ['圓球', 'Ball'] }, drop: { ico: '💧', name: ['水滴', 'Teardrop'] } };
  const MATCH_TEXT = {
    claw: { ico: '🐾', q: ['爪子像釘鞋，插進地面抓地（摩擦力管理）', 'Claws like running spikes dig into the ground (managing friction)'] },
    fold: { ico: '🐟', q: ['收起背鰭，身體變成魚雷（流線型減阻）', 'Fold the big fin down and become a torpedo (streamlining)'] },
    tuck: { ico: '💧', q: ['收起翅膀，身體變成水滴（流線型減阻）', 'Tuck the wings in and become a teardrop (streamlining)'] },
  };
  const ANIMALS = { cheetah: ['🐆', '獵豹', 'Cheetah'], falcon: ['🦅', '遊隼', 'Falcon'], sailfish: ['🐟', '旗魚', 'Sailfish'] };

  // ---------- 狀態 ----------
  let records = load('kidsci-claw-records', []).filter((k) => REC[k]);
  let best = load('kidsci-claw-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-claw-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const autoUnlocked = new Set();
  const cg = { lv: 0, s: M.start(0), stage: 'ready', tapQ: false, tailQ: false, brake: false, kBrake: false, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1,
    fresh: null, showRec: null, acc: 0, result: null, flash: 0, trail: [], trailT: 0, spineFx: null, slow: 0 };
  const rs = {
    st: 'grip',
    grip: { ground: 'grass', speed: 9, claws: true, run: null, ok: {}, q1: null, q2: null },
    spin: { round: 0, q: 0, up: false, down: false, fly: null, ok: false, last: null, quiz: null },
    spine: { run: null, tried: {}, quiz: null },
    falcon: { f: null, nose: false, lid: false, tuck: false, breath: 1, blur: 0, res: null, t: 0 },
    sail: { f: null, up: true, push: false, phase: 'start', hits: 0, res: null, quiz: null, wob: 0, t: 0, slash: 0 },
    drag: { tested: {}, sel: null, m: 0, pick: null, t: 0 },
  };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-claw-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss(f0, f1, dur, gain, delay = 0, q = 0.8) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const thump = (q) => { tone('sine', q === 'perfect' ? 150 : 110, 55, 0.12, q === 'perfect' ? 0.22 : 0.12); hiss(900, 300, 0.07, q === 'perfect' ? 0.06 : 0.03); if (q === 'perfect') tone('triangle', 880, 990, 0.08, 0.04, 0.02); };
  const whoosh = (g = 0.12) => hiss(300, 2400, 0.45, g);
  const scrape = () => { hiss(3000, 800, 0.45, 0.12, 0, 0.5); tone('sawtooth', 140, 80, 0.3, 0.05); };
  const thud = () => { tone('sine', 120, 45, 0.3, 0.25); hiss(1200, 300, 0.25, 0.12); };
  const wrong = () => { tone('square', 220, 160, 0.2, 0.05); buzz(30); };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 460;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    camSnap = true;
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,14,24,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function fit(str, x, y, maxW, o = {}) { let size = o.size || 14; ctx.font = `${o.weight || 800} ${size}px ${FONT}`; const w = ctx.measureText(str).width; if (w > maxW) size = Math.max(9, size * maxW / w); text(str, x, y, { ...o, size }); }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(8,14,24,.72)', maxW = 9999 } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; let tw = ctx.measureText(str).width; if (tw > maxW - 16) { size = Math.max(9, size * (maxW - 16) / tw); ctx.font = `800 ${size}px ${FONT}`; tw = ctx.measureText(str).width; }
    const w = tw + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(str, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  /** 飄出來的字：大字還在時不出小字；大字出現時把小字拿掉；小字最多兩個，新的排在舊的下面。 */
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    let live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (!big && live.some((el) => el.classList.contains('big'))) return;
    if (big) { live.forEach((el) => el.remove()); live = []; }
    while (live.length >= 2) live.shift().remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 110, cw - 110)}px`; el.style.top = `${clamp(py, 150, Math.max(150, ch - 110)) + live.length * 38}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 700) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; }
      else if (p.kind === 'dust' || p.kind === 'wdust') { p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; }
      else if (p.kind === 'bubble') { p.vy -= 30 * dt; }
    }
  }
  /** 畫粒子；world：在世界座標裡（灰塵），否則是螢幕座標。 */
  function drawParts(world = false) {
    for (const p of parts) {
      const isW = p.kind === 'wdust'; if (isW !== world) continue;
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'dust') { ctx.globalAlpha = a * 0.55; ctx.fillStyle = p.col || '#cdb27a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.6 - a * 0.6), 0, 7); ctx.fill(); }
      else if (p.kind === 'wdust') { ctx.globalAlpha = a * 0.5; ctx.fillStyle = p.col || '#d9c08a'; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), p.r * cam.s * (1.8 - a * 0.8), 0, 7); ctx.fill(); }
      else if (p.kind === 'bubble') { ctx.globalAlpha = a; ctx.strokeStyle = '#d8f4ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function dustAt(x, y, n, v, col) { for (let i = 0; i < n; i++) { const a = rnd(6.28), s = rnd(0.5, v); puff(x, y, Math.cos(a) * s, Math.sin(a) * s, 'wdust', rnd(0.25, 0.6), rnd(0.5, 1.1), col); } }

  // ---------- 動物 ----------
  const GOLD = '#e3ad4f', GOLD2 = '#c88f34', SPOT = '#2b1d10', BELLY = '#f3dcae';
  const TSPOTS = Array.from({ length: 16 }, (_, i) => [((i * 37) % 100) / 100 - 0.5, ((i * 61) % 100) / 100 - 0.5]);
  /** 從上面看的獵豹（頭朝 +x）。o：load 脊椎彎多少、tail 尾巴往左（+）右（−）甩、roll 翻滾角、crouch 趴低。單位：公尺（再放大 ANIM 倍）。 */
  const ANIM = 2.2;
  function topCheetah(x, y, h, S, o = {}) {
    const ld = o.load ?? 0.5, len = 1.25 * (1.08 - 0.18 * ld), run = o.run ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-h + (o.roll || 0)); ctx.scale(S * ANIM, S * ANIM);
    if (o.shadow !== false) { ctx.fillStyle = 'rgba(60,40,10,.22)'; ctx.beginPath(); ctx.ellipse(0.05, 0.12, len * 0.62, 0.28, 0, 0, 7); ctx.fill(); }
    // 尾巴（tail＞0 往左，左邊是畫面裡頭的 −y）
    const ts = clamp(o.tail || 0, -1.2, 1.2), wig = Math.sin(time * 9) * 0.08 * run;
    const tx0 = -len / 2 + 0.05, tl = 0.85;
    const ang = Math.PI - ts * 1.0 + wig;
    const tx1 = tx0 + Math.cos(ang) * tl, ty1 = -Math.sin(ang) * tl * -1;
    ctx.strokeStyle = GOLD2; ctx.lineCap = 'round'; ctx.lineWidth = 0.09;
    ctx.beginPath(); ctx.moveTo(tx0, 0); ctx.quadraticCurveTo(tx0 - 0.35, -ts * 0.12, tx1, -Math.sin(ang - Math.PI) * tl); ctx.stroke();
    void ty1;
    const tipX = tx1, tipY = -Math.sin(ang - Math.PI) * tl;
    for (const k of [0.55, 0.75, 0.92]) { const px = lerp(tx0, tipX, k), py = lerp(0, tipY, k); ctx.fillStyle = k > 0.9 ? '#f6efe2' : SPOT; ctx.beginPath(); ctx.arc(px, py, 0.045, 0, 7); ctx.fill(); }
    // 腳（伸直時前腳往前、後腳往後；彎起來時收到肚子下）
    const fx = len * 0.3, hx = -len * 0.32;
    const fReach = lerp(0.55, -0.08, ld) * run, hReach = lerp(-0.55, 0.28, ld) * run;
    ctx.strokeStyle = GOLD2; ctx.lineWidth = 0.075;
    for (const sd of [-1, 1]) {
      const off = sd * 0.04;
      ctx.beginPath(); ctx.moveTo(fx, sd * 0.12); ctx.lineTo(fx + fReach + off, sd * 0.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx, sd * 0.13); ctx.lineTo(hx + hReach - off, sd * 0.21); ctx.stroke();
      ctx.fillStyle = '#7a5a2a'; ctx.beginPath(); ctx.arc(fx + fReach + off, sd * 0.2, 0.04, 0, 7); ctx.arc(hx + hReach - off, sd * 0.21, 0.04, 0, 7); ctx.fill();
    }
    // 身體
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(0, 0, len / 2, 0.2 - 0.02 * ld, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = GOLD2; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(-len / 2 + 0.1, 0); ctx.quadraticCurveTo(0, -0.02 * ld, len / 2 - 0.1, 0); ctx.stroke();
    ctx.fillStyle = SPOT; for (const [a, b] of TSPOTS) { ctx.beginPath(); ctx.arc(a * len * 0.85, b * 0.3, 0.026, 0, 7); ctx.fill(); }
    // 頭
    const hxp = len / 2 + 0.1;
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(hxp, 0, 0.15, 0.13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = GOLD2; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(hxp - 0.08, sd * 0.11, 0.045, 0, 7); ctx.fill(); }
    ctx.strokeStyle = SPOT; ctx.lineWidth = 0.025; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hxp + 0.04, sd * 0.05); ctx.lineTo(hxp + 0.13, sd * 0.07); ctx.stroke(); }
    ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(hxp + 0.15, 0, 0.025, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** 從上面看的瞪羚。 */
  function topGazelle(x, y, h, S, o = {}) {
    const run = o.run ? 1 : 0, ph = time * 16;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-h + (o.down ? 1.2 : 0)); ctx.scale(S * ANIM, S * ANIM);
    ctx.fillStyle = 'rgba(60,40,10,.22)'; ctx.beginPath(); ctx.ellipse(0.05, 0.12, 0.6, 0.22, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a5d30'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
    for (const [lx, sd, p] of [[0.3, -1, 0], [0.3, 1, Math.PI], [-0.32, -1, Math.PI], [-0.32, 1, 0]]) { const sw = run ? Math.sin(ph + p) * 0.28 : 0; ctx.beginPath(); ctx.moveTo(lx, sd * 0.1); ctx.lineTo(lx + sw + (o.down ? 0.2 : 0), sd * 0.16); ctx.stroke(); }
    ctx.fillStyle = '#c98f4f'; ctx.beginPath(); ctx.ellipse(0, 0, 0.5, 0.16, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3b2a1c'; ctx.lineWidth = 0.04; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-0.35, sd * 0.13); ctx.quadraticCurveTo(0, sd * 0.17, 0.35, sd * 0.12); ctx.stroke(); }
    ctx.fillStyle = '#f5efe4'; ctx.beginPath(); ctx.ellipse(-0.45, 0, 0.09, 0.12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(-0.55, 0, 0.06, 0.025, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c98f4f'; ctx.beginPath(); ctx.ellipse(0.52, 0, 0.12, 0.07, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.66, 0, 0.1, 0.065, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a1f16'; ctx.lineWidth = 0.03; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0.64, sd * 0.03); ctx.quadraticCurveTo(0.56, sd * 0.09, 0.46, sd * 0.07); ctx.stroke(); }
    ctx.fillStyle = '#e8c99c'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(0.6, sd * 0.08, 0.05, 0.025, sd * 0.6, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 側面的獵豹（給脊椎彈簧的小窗和研究站）：load 0 伸直、1 彎到底；stiff 硬背。 */
  function sideCheetah(x, y, S, ld, o = {}) {
    const st = o.stiff, arch = st ? 0 : ld, reach = st ? 0.7 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(S, S); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const hip = { x: -0.42 + 0.13 * arch, y: -0.62 }, sh = { x: 0.42 - 0.13 * arch, y: -0.64 }, mid = { x: 0, y: -0.68 - 0.24 * arch };
    const ff = { x: sh.x + lerp(0.55, -0.22, ld) * reach, y: -Math.max(0, Math.sin(ld * Math.PI)) * 0.12 };
    const hf = { x: hip.x + lerp(-0.6, 0.32, ld) * reach, y: -Math.max(0, Math.sin(ld * Math.PI + 1)) * 0.1 };
    const leg = (a, f, col, w, kb) => { const kx = (a.x + f.x) / 2 + kb, ky = (a.y + f.y) / 2; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(kx, ky); ctx.lineTo(f.x, f.y); ctx.stroke(); };
    leg(sh, { x: ff.x - 0.08, y: ff.y }, GOLD2, 0.07, -0.05); leg(hip, { x: hf.x + 0.08, y: hf.y }, GOLD2, 0.08, 0.06);
    ctx.strokeStyle = GOLD2; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.quadraticCurveTo(hip.x - 0.45, hip.y + 0.15, hip.x - 0.85, hip.y - 0.1 + Math.sin(time * 6) * 0.04); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.quadraticCurveTo(mid.x, mid.y, sh.x, sh.y); ctx.stroke();
    ctx.strokeStyle = BELLY; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.moveTo(hip.x + 0.05, hip.y + 0.12); ctx.quadraticCurveTo(mid.x, mid.y + 0.16, sh.x - 0.05, sh.y + 0.12); ctx.stroke();
    ctx.fillStyle = SPOT; for (let i = 1; i < 8; i++) { const k = i / 8, qx = lerp(lerp(hip.x, mid.x, k), lerp(mid.x, sh.x, k), k), qy = lerp(lerp(hip.y, mid.y, k), lerp(mid.y, sh.y, k), k); ctx.beginPath(); ctx.arc(qx, qy - 0.06 + (i % 2) * 0.08, 0.03, 0, 7); ctx.fill(); }
    if (!st && o.spring) { ctx.strokeStyle = o.spring; ctx.lineWidth = 0.035; ctx.setLineDash([0.06, 0.05]); ctx.beginPath(); ctx.moveTo(hip.x, hip.y - 0.2); ctx.quadraticCurveTo(mid.x, mid.y - 0.2, sh.x, sh.y - 0.2); ctx.stroke(); ctx.setLineDash([]); }
    leg(sh, ff, GOLD, 0.08, -0.06); leg(hip, hf, GOLD, 0.1, 0.07);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(sh.x + 0.2, sh.y - 0.06, 0.14, 0, 7); ctx.fill();
    ctx.fillStyle = GOLD2; ctx.beginPath(); ctx.arc(sh.x + 0.15, sh.y - 0.19, 0.045, 0, 7); ctx.fill();
    ctx.strokeStyle = SPOT; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(sh.x + 0.25, sh.y - 0.09); ctx.lineTo(sh.x + 0.28, sh.y + 0.03); ctx.stroke();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(sh.x + 0.25, sh.y - 0.1, 0.02, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- 玩法一：獵豹追擊 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const usesBrake = (lv) => lv >= 1;
  const usesTail = (lv) => lv >= 2;
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, tapQ: false, tailQ: false, brake: false, kBrake: false, demo: false, auto: false, flash: 0, result: null, trail: [], trailT: 0, spineFx: null, slow: 0 });
    parts.length = 0; camSnap = true;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
  }
  function selectLevel(i) {
    if (i > Math.max(unlockedLevel(), ...autoUnlocked) || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(mode) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.auto = mode === 'auto'; cg.demo = mode === 'demo';
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.result = res;
    $('#float')?.replaceChildren();
    cg.brake = cg.kBrake = false; cg.tapQ = cg.tailQ = false;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
    const c = M.at(s.P, s.s, s.d);
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s);
      confetti(sx(c.x), sy(c.y)); fanfare(); cg.flash = 0.5; thud(); shake = 0.3;
      floatText(T(`🐆 抓到${PREY(cg.lv)}了！`, `🐆 Caught the ${PREY(cg.lv)}!`), cw / 2, ch * 0.45, true);
      if (!cg.demo && !cg.auto) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-claw-stars', best); }
        unlock(['gallop', 'brakes', 'rudder', 'cleats', 'collar'][cg.lv]);
      } else if (cg.auto) autoUnlocked.add(cg.lv + 1);
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      if (res === 'tumble' || res === 'wide') { dustAt(c.x, c.y, 40, 6); scrape(); }
      floatText({ tired: T('😮‍💨 跑不動了！', '😮‍💨 Out of puff!'), escape: T('💨 跑掉了！', '💨 It got away!'), tumble: T('🌀 翻滾了！', '🌀 Tumble!'), wide: T('↗️ 衝出彎道！', '↗️ Overshot!') }[res] || '…', cw / 2, ch * 0.45, true);
      if (!cg.demo && !cg.auto) unlock('oops');
    }
    renderPanel();
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    if (cg.spineFx) cg.spineFx.t += dt;
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto, s0 = cg.s, gap = s0.g.s - s0.s;
    cg.slow = s0.started && gap < 5 && !reduce ? 1 : 0;
    cg.acc += dt * SLOW * (cg.auto ? 1.6 : 1) * (cg.slow ? 0.4 : 1);
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const inp = auto ? M.autopilot(cg.s) : { tap: cg.tapQ, brake: cg.brake || cg.kBrake, tail: cg.tailQ };
      if (!auto) { cg.tapQ = false; cg.tailQ = false; }
      M.step(cg.s, inp, DT);
      const s = cg.s, c = M.at(s.P, s.s, s.d);
      for (const e of s.ev) {
        if (e.startsWith('stride-')) { const q = e.slice(7); thump(q); cg.spineFx = { q, t: 0 }; if (q === 'perfect') buzz(12); dustAt(c.x, c.y, 2, 1.5); }
        else if (e === 'go') whoosh(0.08);
        else if (e === 'bolt') { tone('sawtooth', 620, 540, 0.25, 0.03); floatText(T(`🦌 ${PREY(cg.lv)}發現你了，快追！`, `🦌 The ${PREY(cg.lv)} spotted you: chase!`), cw / 2, ch * 0.42); }
        else if (e === 'jink') { tone('triangle', 700, 500, 0.15, 0.05); }
        else if (e === 'skid') { scrape(); shake = 0.25; buzz(60); floatText(T('💨 打滑了！', '💨 Skidding!'), sx(c.x), sy(c.y) - 60); }
        else if (e === 'tail') { whoosh(0.07); floatText(T('〰 甩尾！', '〰 Tail flick!'), sx(c.x), sy(c.y) - 60); }
        else if (e === 'lost') tone('sine', 300, 200, 0.15, 0.04);
      }
      cg.trailT += DT;
      if (cg.trailT > 0.07 && s.started) { cg.trailT = 0; cg.trail.push({ x: c.x, y: c.y, h: c.h, k: s.skid ? 'skid' : s.brake ? 'brake' : 'run' }); if (cg.trail.length > 160) cg.trail.shift(); if (s.skid || s.brake) dustAt(c.x, c.y, s.skid ? 3 : 1, s.skid ? 3 : 1.5, s.skid ? '#c9a86a' : undefined); }
      if (s.res) { finish(s.res); break; }
    }
    if (cg.stage === 'play') updatePlay();
  }

  // ---------- 畫「獵豹追擊」 ----------
  const cam = { x: 0, y: 0, s: 8 }; let camSnap = true;
  const sx = (x) => (x - cam.x) * cam.s + cw / 2, sy = (y) => (y - cam.y) * cam.s + ch * 0.55;
  function camUpdate(dt) {
    const s = cg.s, c = M.at(s.P, s.s, s.d), g = M.at(s.P, s.g.s);
    const dist = Math.hypot(g.x - c.x, g.y - c.y);
    let mx = lerp(c.x, g.x, 0.45), my = lerp(c.y, g.y, 0.45);
    let ts = clamp(Math.min(cw * 0.78 / (dist + 16), (ch * 0.5) / (dist * 0.6 + 12)), 3.2, 15);
    if (cg.stage === 'top' && cg.endT > 0.4) { ts = Math.min(cw / 30, ch / 20); mx = lerp(c.x, g.x, 0.5); my = lerp(c.y, g.y, 0.5); }
    if (camSnap) { cam.s = ts; cam.x = mx; cam.y = my; camSnap = false; return; }
    const k = 1 - Math.exp(-dt * 3);
    cam.s = lerp(cam.s, ts, k); cam.x = lerp(cam.x, mx, k); cam.y = lerp(cam.y, my, k);
  }
  const GROUND_COL = { mud: ['#7a5634', '#5e4027'], rock: ['#a29d93', '#7f7a71'], sand: ['#ecdcab', '#d9c28a'] };
  function drawField() {
    const S = cam.s, x0 = cam.x - (cw / 2) / S, x1 = cam.x + (cw / 2) / S, y0 = cam.y - (ch * 0.55) / S, y1 = cam.y + (ch * 0.45) / S;
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#d6c07a'); g.addColorStop(1, '#c6a85e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 草叢
    const step = 4;
    ctx.strokeStyle = 'rgba(120,96,40,.45)'; ctx.lineWidth = 1.2;
    for (let i = Math.floor(x0 / step) - 1; i <= x1 / step + 1; i++) for (let j = Math.floor(y0 / step) - 1; j <= y1 / step + 1; j++) {
      const h = hash(i, j); if (h > 0.55) continue;
      const px = sx(i * step + h * 3), py = sy(j * step + hash(j, i) * 3), r = 0.35 * S;
      ctx.beginPath(); ctx.moveTo(px - r, py + r * 0.4); ctx.lineTo(px - r * 0.3, py - r * 0.6); ctx.moveTo(px, py + r * 0.4); ctx.lineTo(px + r * 0.1, py - r * 0.8); ctx.moveTo(px + r, py + r * 0.4); ctx.lineTo(px + r * 0.5, py - r * 0.5); ctx.stroke();
    }
    // 石頭和白蟻丘
    for (let i = Math.floor(x0 / 17) - 1; i <= x1 / 17 + 1; i++) for (let j = Math.floor(y0 / 17) - 1; j <= y1 / 17 + 1; j++) {
      const h = hash(i + 7, j - 3); if (h < 0.55 || h > 0.68) continue;
      const px = sx(i * 17 + h * 9), py = sy(j * 17 + hash(j, i + 2) * 9);
      ctx.fillStyle = 'rgba(70,50,20,.2)'; ctx.beginPath(); ctx.ellipse(px + 3, py + 3, 0.8 * S, 0.5 * S, 0, 0, 7); ctx.fill();
      ctx.fillStyle = h < 0.6 ? '#a49a8a' : '#b07a4a'; ctx.beginPath(); ctx.ellipse(px, py, 0.8 * S, 0.55 * S, 0.4, 0, 7); ctx.fill();
    }
    return { x0, x1, y0, y1 };
  }
  function drawTrees(v) {
    const S = cam.s, s = cg.s, near = [];
    for (let x = Math.max(0, s.s - 80); x < s.g.s + 60; x += 3) near.push(M.at(s.P, x));
    for (let i = Math.floor(v.x0 / 26) - 1; i <= v.x1 / 26 + 1; i++) for (let j = Math.floor(v.y0 / 26) - 1; j <= v.y1 / 26 + 1; j++) {
      const h = hash(i - 11, j + 5); if (h > 0.42) continue;
      const wx = i * 26 + h * 20, wy = j * 26 + hash(j + 1, i) * 20, rr = 3 + h * 5;
      if (near.some((q) => Math.hypot(q.x - wx, q.y - wy) < rr + 9)) continue;
      const px = sx(wx), py = sy(wy), r = rr * S;
      ctx.fillStyle = 'rgba(50,40,10,.25)'; ctx.beginPath(); ctx.ellipse(px + r * 0.35, py + r * 0.4, r, r * 0.8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5f7a3a'; ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.82, 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#76934a'; ctx.beginPath(); ctx.ellipse(px - r * 0.2, py - r * 0.2, r * 0.6, r * 0.45, 0.3, 0, 7); ctx.fill();
    }
  }
  function pathLine(P, a, b, stepM = 1) { ctx.beginPath(); for (let s = a; s <= b + 0.01; s += stepM) { const p = M.at(P, Math.min(s, b)); if (s === a) ctx.moveTo(sx(p.x), sy(p.y)); else ctx.lineTo(sx(p.x), sy(p.y)); } }
  function drawGroundBands() {
    const s = cg.s, Lv = lvNow(), P = s.P, S = cam.s;
    for (const [a0, b0, type] of Lv.ground) {
      const a = Math.max(a0, s.s - 60), b = Math.min(b0, s.g.s + 6); if (a >= b) continue;
      const [c1, c2] = GROUND_COL[type];
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = c2; ctx.lineWidth = 17 * S; pathLine(P, a, b); ctx.stroke();
      ctx.strokeStyle = c1; ctx.lineWidth = 14 * S; pathLine(P, a, b); ctx.stroke();
      for (let x = Math.ceil(a / 3) * 3; x < b; x += 3) {
        const p = M.at(P, x, (hash(x, 3) - 0.5) * 10);
        if (type === 'mud') { ctx.fillStyle = 'rgba(160,190,200,.55)'; ctx.beginPath(); ctx.ellipse(sx(p.x), sy(p.y), (0.9 + hash(x, 1)) * S, 0.5 * S, hash(x, 2) * 3, 0, 7); ctx.fill(); }
        else if (type === 'rock') { ctx.strokeStyle = 'rgba(80,76,70,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx(p.x) - 1.2 * S, sy(p.y)); ctx.lineTo(sx(p.x) + 1.2 * S, sy(p.y) + 0.6 * S); ctx.stroke(); }
        else { ctx.strokeStyle = 'rgba(190,160,100,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), 1.2 * S, 0.2, 1.6); ctx.stroke(); }
      }
      const lp = M.at(P, a + 2, 9);
      const ly = sy(lp.y), lx = sx(lp.x);
      if (ly > 128 && ly < ch - 140 && lx > 40 && lx < cw - 40) text(`${GROUND_TEXT[type].ico} ${L(GROUND_TEXT[type].name)}`, lx, ly, { size: narrow ? 12 : 14, color: '#fff3d6' });
    }
  }
  function drawTracks() {
    const s = cg.s, P = s.P, S = cam.s;
    // 瞪羚的蹄印
    ctx.fillStyle = 'rgba(90,60,30,.45)';
    for (let x = Math.max(0, Math.floor((s.s - 30) / 1.4) * 1.4); x < s.g.s - 0.8; x += 1.4) { const p = M.at(P, x, (Math.round(x / 1.4) % 2 ? 0.2 : -0.2)); ctx.beginPath(); ctx.ellipse(sx(p.x), sy(p.y), 0.12 * S, 0.08 * S, 0, 0, 7); ctx.fill(); }
    // 獵豹的足跡、煞車的爪痕、打滑的痕跡
    for (const t of cg.trail) {
      if (t.k === 'skid') { ctx.strokeStyle = 'rgba(80,50,20,.55)'; ctx.lineWidth = Math.max(2, 0.25 * S); ctx.beginPath(); ctx.moveTo(sx(t.x) - Math.cos(t.h) * 0.7 * S, sy(t.y) + Math.sin(t.h) * 0.7 * S); ctx.lineTo(sx(t.x), sy(t.y)); ctx.stroke(); }
      else if (t.k === 'brake') { ctx.strokeStyle = 'rgba(70,45,20,.6)'; ctx.lineWidth = 1.2; for (let i = -1.5; i <= 1.5; i++) { const ox = -Math.sin(t.h) * i * 0.08 * S, oy = -Math.cos(t.h) * i * 0.08 * S; ctx.beginPath(); ctx.moveTo(sx(t.x) + ox, sy(t.y) + oy); ctx.lineTo(sx(t.x) + ox - Math.cos(t.h) * 0.5 * S, sy(t.y) + oy + Math.sin(t.h) * 0.5 * S); ctx.stroke(); } }
      else { ctx.fillStyle = 'rgba(110,80,40,.25)'; ctx.beginPath(); ctx.arc(sx(t.x), sy(t.y), Math.max(1, 0.1 * S), 0, 7); ctx.fill(); }
    }
  }
  /** 前面的彎：虛線和速限牌。 */
  function drawArcs() {
    const s = cg.s, P = s.P, S = cam.s;
    for (const a of s.arcs) {
      if (a.s1 < s.s - 1) continue;
      const lim = M.arcLimit(s, a), over = s.v > lim + 0.3, km = Math.floor(kmh(lim) / 5) * 5;
      ctx.strokeStyle = a.tight ? 'rgba(255,90,200,.85)' : 'rgba(255,214,80,.9)'; ctx.lineWidth = Math.max(3, 0.5 * S); ctx.setLineDash([0.9 * S, 0.7 * S]);
      pathLine(P, Math.max(a.s0, s.s), a.s1, 0.7); ctx.stroke(); ctx.setLineDash([]);
      if (s.s > a.s1 - 2 || (lim >= M.VTOP * 0.98 && !a.tight)) continue;
      const p = M.at(P, a.s0, -a.dir * 5), r = clamp(1.5 * S, 15, 24), pulse = over && s.s < a.s1 ? 1 + 0.12 * Math.sin(time * 14) : 1;
      // 牌子留在畫面裡，也不要蓋到上面的儀表、提示和左下角的脊椎彈簧
      const px = clamp(sx(p.x), r + 6, cw - r - 6), py = clamp(sy(p.y), (narrow ? 122 : 128) + r, Math.max((narrow ? 122 : 128) + r, ch - (narrow ? 132 : 150) - r));
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(px + 2, py + 3, r * pulse, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, r * pulse, 0, 7); ctx.fill();
      ctx.strokeStyle = '#d92b2b'; ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.arc(px, py, r * pulse * 0.86, 0, 7); ctx.stroke();
      text(`${km}`, px, py + 1, { size: r * 0.78, color: '#111', outline: null, weight: 900 });
      if (a.tight) text('〰', px, py + r + 10, { size: 15, color: '#ff8adf' });
    }
  }
  /** 動物畫的大小（每公尺幾像素）：太遠時也至少看得清楚。 */
  const animScale = () => Math.max(cam.s * ANIM, narrow ? 30 : 36) / ANIM;
  function drawAnimals() {
    const s = cg.s, P = s.P, S = animScale(), g = M.at(P, s.g.s), c = M.at(P, s.s, s.d);
    const caught = cg.stage === 'top';
    // 瞪羚
    let gx = g.x, gy = g.y, gh = g.h;
    if (cg.stage === 'fail' && s.g.run) { const ex = cg.endT * 14; gx += Math.cos(gh) * ex; gy -= Math.sin(gh) * ex; }
    topGazelle(sx(gx), sy(gy), gh, S, { run: s.g.run && !caught, down: caught });
    if (!s.g.run && cg.stage !== 'top') text('🌿', sx(g.x) + 0.9 * ANIM * S, sy(g.y) - 0.3 * ANIM * S, { size: 14, outline: null });
    // 獵豹
    let roll = 0, cx = c.x, cy = c.y;
    if (cg.stage === 'fail' && (cg.result === 'tumble' || cg.result === 'wide')) { const k = clamp(cg.endT / 1.2, 0, 1); roll = k * 9; cx += Math.cos(c.h) * k * 4; cy -= Math.sin(c.h) * k * 4; }
    const ph = s.started ? s.ph : 0.9, ld = cg.stage === 'play' && s.started ? M.spineLoad(Math.min(ph, 1.05)) : 0.85;
    const tailSide = (s.tailT < M.TAIL_T ? -s.yaw / 0.5 * 0.9 : 0) + (s.skid ? Math.sin(time * 20) * 0.4 : 0);
    topCheetah(sx(cx), sy(cy), c.h + s.yaw, S, { load: caught ? 0.6 : ld, tail: tailSide, run: s.started && !caught && cg.stage !== 'fail' ? 1 : 0.25, roll });
    if (cg.stage === 'fail' && cg.result === 'tired') text('💦', sx(cx), sy(cy) - 1.6 * ANIM * S, { size: 22, outline: null });
    if (caught && cg.endT > 0.3) text('✨', sx(g.x), sy(g.y) - 1.4 * ANIM * S - Math.sin(time * 4) * 4, { size: 22, outline: null });
  }
  function speedLines() {
    const s = cg.s; if (cg.stage !== 'play' || s.v < 16 || reduce) return;
    const c = M.at(s.P, s.s, s.d), k = (s.v - 16) / 10;
    ctx.strokeStyle = `rgba(255,255,240,${0.25 * k})`; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) { const off = hash(i, Math.floor(time * 8)) * 2 - 1, len = 40 + 60 * k, px = sx(c.x) - Math.cos(c.h) * (30 + hash(Math.floor(time * 8), i) * 80) - Math.sin(c.h) * off * 60, py = sy(c.y) + Math.sin(c.h) * (30 + hash(Math.floor(time * 8), i) * 80) - Math.cos(c.h) * off * 60; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(c.h) * len, py + Math.sin(c.h) * len); ctx.stroke(); }
  }
  function upcomingLimit() {
    const s = cg.s, a = M.nextArc(s);
    if (!a || a.s0 - s.s > 70) return null;
    const lim = M.arcLimit(s, a); if (lim >= M.VTOP * 0.98) return null;
    return { lim, a, dist: a.s0 - s.s };
  }
  function drawHud() {
    const s = cg.s, bw = Math.min(narrow ? 152 : 206, cw * 0.44), x = 10, y = 10;
    ctx.fillStyle = 'rgba(8,14,24,.8)'; rrect(x, y, bw, 50, 14); ctx.fill();
    const bar = (yy, ico, v, col, tick, label) => {
      text(ico, x + 15, yy + 6, { size: 14, outline: null });
      const bx = x + 30, bwi = bw - 42 - (label ? 26 : 0);
      ctx.fillStyle = '#1b2738'; rrect(bx, yy, bwi, 11, 5); ctx.fill();
      ctx.fillStyle = col; rrect(bx, yy, Math.max(5, bwi * clamp(v, 0, 1)), 11, 5); ctx.fill();
      if (tick !== undefined && tick !== null) { ctx.fillStyle = '#ff4a3d'; ctx.fillRect(bx + bwi * clamp(tick, 0, 1) - 1.5, yy - 4, 3, 19); }
      if (label) text(label, x + bw - 18, yy + 6, { size: 12, color: '#fff3d6', outline: null });
    };
    bar(y + 10, '⚡', s.stam / 100, s.stam > 50 ? '#5be28a' : s.stam > 25 ? '#ffd34d' : '#ff5a3d');
    const up = upcomingLimit(), vmax = 28;
    bar(y + 30, '🐆', s.v / vmax, up && s.v > up.lim + 0.3 ? '#ff8a3d' : '#94dfe1', up ? up.lim / vmax : null, `${kmh(s.v)}`);
    const gap = Math.max(0, s.g.s - s.s);
    chip(`🦌 ${gap.toFixed(0)} m`, cw - 62, y + 4, { align: 'right', size: narrow ? 12 : 14, color: gap < 6 ? '#b8ffcf' : gap > 40 ? '#ffb4a8' : '#fff', maxW: cw - bw - 84 });
    chip(`🎯 ${goalText()}`, cw / 2, y + 58, { align: 'center', size: narrow ? 11.5 : 13, color: '#fff3d6', maxW: cw - 20 });
  }
  function goalText() {
    const Lv = lvNow(), out = [T(`抓到${PREY(cg.lv)}`, `Catch the ${PREY(cg.lv)}`)];
    out.push(starRule(cg.lv, true));
    return out.join('  ·  ');
  }
  /** 左下角：脊椎彈簧（側面看）和節奏條。 */
  function drawSpine() {
    const s = cg.s; if (cg.stage !== 'play') return;
    const w = narrow ? 134 : 178, h = narrow ? 80 : 98, x = 8, y = ch - h - 24;
    ctx.fillStyle = 'rgba(8,14,24,.84)'; rrect(x, y, w, h, 12); ctx.fill();
    const ph = s.started ? s.ph : 0.9, ld = M.spineLoad(Math.min(ph, 1.05)), inWin = ph >= M.PERFECT[0] && ph <= M.PERFECT[1];
    fit(T('🦴 脊椎彈簧', '🦴 Spring spine'), x + w / 2, y + 11, w - 10, { size: 11, color: '#cfe3f1', weight: 700 });
    const S = narrow ? 30 : 38;
    sideCheetah(x + w / 2 - 4, y + h - 22, S, s.brake ? 0.3 : ld, { spring: inWin ? '#5be28a' : '#ffd56a' });
    // 節奏條
    const bx = x + 10, bwi = w - 20, by = y + h - 14, k = clamp(ph / M.LOST, 0, 1);
    ctx.fillStyle = '#1b2738'; rrect(bx, by, bwi, 8, 4); ctx.fill();
    ctx.fillStyle = 'rgba(91,226,138,.75)'; ctx.fillRect(bx + bwi * M.PERFECT[0] / M.LOST, by, bwi * (M.PERFECT[1] - M.PERFECT[0]) / M.LOST, 8);
    ctx.fillStyle = inWin ? '#7dffa0' : '#fff'; ctx.beginPath(); ctx.arc(bx + bwi * k, by + 4, inWin ? 6.5 : 5, 0, 7); ctx.fill();
    const fx = cg.spineFx;
    if (fx && fx.t < 0.6) {
      const lbl = { perfect: [T('完美！', 'Perfect!'), '#7dffa0'], early: [T('太早', 'Too soon'), '#ffb4a8'], late: [T('太慢', 'Too late'), '#ffd56a'] }[fx.q];
      text(lbl[0], x + w - 8, y + 26, { size: narrow ? 12 : 14, color: lbl[1], align: 'right' });
    } else if (inWin && s.started && !s.brake) text('👆', x + w - 16, y + 28, { size: 16, outline: null });
  }
  function drawGroundChip() {
    const s = cg.s, Lv = lvNow(); if (cg.stage !== 'play') return;
    if (!Lv.ground.length && lvNow().id !== 'botswana') return;
    const here = M.groundAt(Lv, s.s), ahead = M.groundAt(Lv, s.s + 25) !== here && s.g.s > s.s + 25 ? M.groundAt(Lv, s.s + 25) : null;
    const t = GROUND_TEXT[here];
    chip(`${t.ico} ${L(t.name)}：${L(t.note)}`, cw - 8, ch - 50, { align: 'right', size: narrow ? 11 : 13, color: here === 'grass' ? '#b8ffcf' : '#ffd9b0', maxW: cw - (narrow ? 150 : 200) });
    if (ahead) chip(T(`前面：${L(GROUND_TEXT[ahead].name)}`, `Ahead: ${L(GROUND_TEXT[ahead].name)}`), cw - 8, ch - 76, { align: 'right', size: narrow ? 10.5 : 12, color: '#fff3d6', maxW: cw - (narrow ? 150 : 200) });
  }
  function hint() {
    const s = cg.s, Lv = lvNow();
    if (cg.stage === 'ready') return [T('👆 按「出發」，再照節奏按「跑！」', '👆 Press Go, then tap “Run!” to the rhythm'), '#ffd56a'];
    if (cg.stage !== 'play') return null;
    if (!s.started) return [T('👆 按「跑！」開始衝刺', '👆 Tap “Run!” to start sprinting'), '#ffd56a'];
    if (s.skid) return [T('💨 打滑了！太快了，先放慢', '💨 Skidding! Too fast: slow down'), '#ffb4a8'];
    const up = upcomingLimit(), cur = M.arcAt(s, s.s);
    if (usesTail(cg.lv) && s.tailCd <= 0) { const a = cur || (up && up.dist < 10 ? up.a : null); if (a && a.tight && !a.tail) return [T('〰 急轉彎：現在甩尾巴！', '〰 Sharp turn: flick your tail now!'), '#ff9ae6']; }
    if (up && s.v > up.lim + 0.3) return [usesBrake(cg.lv) ? T(`🛑 按住煞車！慢到 ${Math.floor(kmh(up.lim) / 5) * 5} 以下`, `🛑 Hold Brake! Below ${Math.floor(kmh(up.lim) / 5) * 5} km/h`) : T('↪ 轉彎了', '↪ A bend'), '#ff9a8a'];
    if (cur && s.yawLim) return [T('〰 身體轉不過來：甩尾巴！', '〰 Body too slow to turn: flick the tail!'), '#ff9ae6'];
    if (cur) return [T('↪ 轉得好！轉完再照節奏跑', '↪ Nice turn! Run again after it'), '#b8ffcf'];
    if (s.ph >= M.LOST) return [T('🦴 節奏亂了：彈簧彎到綠色就按', '🦴 Lost the rhythm: tap when the spring is green'), '#ffd56a'];
    if (s.stam < 25) return [T('⚡ 衝刺力快沒了，快抓到牠！', '⚡ Sprint power nearly gone: catch it!'), '#ffb4a8'];
    if (s.slip) return [T('🐾 地面太滑，腳在打滑：加速變慢了', '🐾 Too slippery: your feet spin and you speed up slowly'), '#ffd9b0'];
    if (s.strides > 2 && s.last === 'early') return [T('⏳ 太快按了！等彈簧彎到綠色', '⏳ Too soon! Wait for the spring to reach green'), '#ffd56a'];
    if (M.groundAt(Lv, s.s + 20) !== 'grass' && M.groundAt(Lv, s.s) === 'grass' && s.g.s > s.s + 20) return [T('👀 前面的地面不一樣了', '👀 The ground changes ahead'), '#cfe3f1'];
    return [T('🦴 彈簧彎到綠色就按「跑！」', '🦴 Tap “Run!” when the spring is green'), '#cfe3f1'];
  }
  function drawGame(dt) {
    screen(); camUpdate(dt);
    const shx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(shx, shy);
    const v = drawField(); drawGroundBands(); drawTracks(); drawArcs(); drawParts(true); drawAnimals(); drawTrees(v); speedLines();
    ctx.restore();
    drawParts(false);
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    if (cg.slow) { ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(0, 0, cw, 26); ctx.fillRect(0, ch - 26, cw, 26); }
    if (cg.stage !== 'ready') { drawHud(); drawSpine(); drawGroundChip(); }
    const h = hint(); if (h) fit(h[0], cw / 2 - (cg.stage === 'play' ? (narrow ? 22 : 30) : 0), narrow ? 102 : 106, cw - (narrow ? 70 : 200), { size: narrow ? 13 : 16, color: h[1] });
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.35)'; ctx.fillRect(0, 0, cw, ch);
      fit(L(LEVEL_TEXT[lvNow().id].name), cw / 2, ch * 0.3, cw - 30, { size: narrow ? 20 : 28, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.3 + (narrow ? 30 : 38), { size: narrow ? 13 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：極速研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const NV = () => VIEW.w;
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); scrollToGame(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-claw-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function labBg(top, bot) { const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, NV(), VIEW.h); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  function vbar(x, y, w, v, max, col, label) { ctx.fillStyle = '#1b2738'; rrect(x, y, w, 18, 9); ctx.fill(); ctx.fillStyle = col; rrect(x, y, Math.max(8, w * clamp(v / max, 0, 1)), 18, 9); ctx.fill(); vtext(label, x, y - 14, { size: 16, align: 'left', color: '#fff3d6' }); }

  // 爪子和彎道（舊實驗「獵豹的釘鞋」「獵豹急轉彎」）
  const GRIP_GROUND_COL = { grass: ['#cdb36c', '#b99b52'], rock: ['#a29d93', '#857f75'], mud: ['#7a5634', '#5e4027'] };
  function gripRun() {
    const g = rs.grip, r = M.turnTest(g.ground, g.speed, g.claws);
    g.run = { t: 0, ok: r.ok, ratio: r.ratio, v: g.speed, A: r.A, ground: g.ground, claws: g.claws, end: false };
    whoosh(0.08);
    renderPanel();
  }
  function gripEnd(run) {
    const g = rs.grip; run.end = true;
    if (run.ok) { ding(); if (run.claws) { g.ok[run.ground] = Math.max(g.ok[run.ground] || 0, run.v); } }
    else { scrape(); buzz(50); }
    renderPanel();
  }
  const gripMission = () => M.LAB_GROUNDS.every((x) => (rs.grip.ok[x] || 0) >= M.bestSpeed(x));
  function gripQuiz(which, ans) {
    const g = rs.grip;
    if (which === 1) { if (g.q1 === 'rock') return; g.q1 = ans; if (ans === 'rock') ding(); else wrong(); }
    else { if (g.q2 === 4) return; g.q2 = ans; if (ans === 4) { ding(); setTimeout(() => labCard('grip'), 300); } else wrong(); }
    renderPanel();
  }
  function drawGrip(dt) {
    const g = rs.grip, run = g.run, W0 = NV(), n = W0 < 700, k = n ? 15 : 17;
    const type = run ? run.ground : g.ground, [c1, c2] = GRIP_GROUND_COL[type];
    labBg(c1, c2); view();
    // 彎道：從下往上，再右轉 90°
    const R = M.TURN_R * k, cx = n ? 250 : 400, cy = 470, ex = cx - R, AS = k * 1.4;
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 3.2 * k; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(ex, VIEW.h + 10); ctx.lineTo(ex, cy); ctx.arc(cx, cy, R, Math.PI, Math.PI * 1.5); ctx.lineTo(W0 + 10, cy - R); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.setLineDash([14, 12]);
    ctx.beginPath(); ctx.moveTo(ex, VIEW.h + 10); ctx.lineTo(ex, cy); ctx.arc(cx, cy, R, Math.PI, Math.PI * 1.5); ctx.lineTo(W0 + 10, cy - R); ctx.stroke(); ctx.setLineDash([]);
    fit(T(`彎道半徑 ${M.TURN_R} m`, `Bend radius ${M.TURN_R} m`), cx - R * 0.45, cy - R * 0.2, R * 0.85, { size: 17, color: '#fff3d6' });
    // 跑一次的動畫
    if (run) {
      run.t += dt;
      const v = run.v * 1.1 * k, Ra = Math.max(R, run.v * run.v / run.A * k), straight = 150;
      let d = run.t * v, px, py, hd;
      if (d < straight) { px = ex; py = cy + straight - d; hd = Math.PI / 2; }
      else {
        const phi = (d - straight) / Ra, cax = ex + Ra;
        if (run.ok && phi > Math.PI / 2) { const e = (phi - Math.PI / 2) * Ra; px = cx + e; py = cy - R; hd = 0; }
        else { px = cax - Ra * Math.cos(phi); py = cy - Ra * Math.sin(phi); hd = Math.PI / 2 - phi; }
        const off = Math.hypot(px - cx, py - cy) - R;
        if (!run.ok && !run.end && (off > 2.2 * k || phi > 1.4)) { gripEnd(run); for (let i = 0; i < 16; i++) puff(px * vs + vx, py * vs + vy, rnd(-80, 80), rnd(-80, 80), 'dust', rnd(6, 12), rnd(0.5, 1)); }
        if (run.ok && !run.end && px > cx + 60) gripEnd(run);
        if (!run.ok && run.end) { px = run.px ?? px; py = run.py ?? py; hd = run.hd ?? hd; }
        if (!run.ok && !run.px && run.end) { run.px = px; run.py = py; run.hd = hd; }
      }
      if (px !== undefined) {
        topCheetah(px, py, hd, AS, { load: 0.5 + 0.5 * Math.sin(time * 14), run: run.end && !run.ok ? 0.2 : 1, tail: !run.ok && !run.end ? Math.sin(time * 20) * 0.5 : 0, roll: run.end && !run.ok ? 0.8 : 0 });
        if (run.end) vtext(run.ok ? T('✓ 轉過去了！', '✓ Made it!') : T('💨 打滑衝出去了！', '💨 Skidded off!'), clamp(px, 120, NV() - 120), py - 60, { size: 24, color: run.ok ? '#7dffa0' : '#ffb4a8' });
      }
    } else topCheetah(ex, cy + 110, Math.PI / 2, AS, { load: 0.6, run: 0.3 });
    // 力的比較
    const r = M.turnTest(g.ground, g.speed, g.claws), bx = n ? 330 : 600, bw = n ? 250 : 340, mx = 14, by0 = n ? 350 : 310;
    ctx.fillStyle = 'rgba(8,14,24,.78)'; rrect(bx - 14, by0, bw + 28, 150, 14); ctx.fill();
    vbar(bx, by0 + 40, bw, r.need, mx, r.ok ? '#94dfe1' : '#ff7a5a', T(`需要：速度²÷半徑 = ${r.need.toFixed(1)}`, `Needed: speed² ÷ radius = ${r.need.toFixed(1)}`));
    vbar(bx, by0 + 100, bw, r.A, mx, '#5be28a', T(`抓得住：摩擦${g.claws && M.GROUND[g.ground].claw ? '＋爪子' : ''} = ${r.A.toFixed(1)}`, `Grip: friction${g.claws && M.GROUND[g.ground].claw ? ' + claws' : ''} = ${r.A.toFixed(1)}`));
    vtext(T('（每公斤要幾牛頓的側向力，m/s²）', '(sideways push per kg, m/s²)'), bx + bw / 2, by0 + 136, { size: 13, color: '#a9bacb' });
    // 紀錄表
    const tx = n ? 40 : 60, ty = 30;
    ctx.fillStyle = 'rgba(8,14,24,.78)'; rrect(tx - 14, ty, (n ? 270 : 360), 190, 14); ctx.fill();
    fit(T('找到每種地面轉得過的最快速度', 'Fastest speed that works on each ground'), tx + (n ? 121 : 166), ty + 24, n ? 250 : 340, { size: n ? 15 : 17, color: '#fff3d6' });
    M.LAB_GROUNDS.forEach((x, i) => { const v = g.ok[x], done = (v || 0) >= M.bestSpeed(x); vtext(`${GROUND_TEXT[x].ico} ${L(GROUND_TEXT[x].name)}`, tx, ty + 66 + i * 42, { size: n ? 16 : 18, align: 'left' }); vtext(v ? `${kmh(v)} km/h ${done ? '★' : ''}` : '—', tx + (n ? 236 : 320), ty + 66 + i * 42, { size: n ? 16 : 18, align: 'right', color: done ? '#ffd56a' : '#cfe3f1' }); });
  }
  // 空中轉身（舊實驗「獵豹尾巴反向旋轉」）
  function spinJump() { const sp = rs.spin; if (sp.fly || sp.round >= M.SPIN_TARGETS.length) return; sp.fly = { t: 0 }; sp.q = 0; sp.last = null; whoosh(0.08); renderPanel(); }
  const FLY_T = 1.7;
  function spinStep(dt) {
    const sp = rs.spin; if (!sp.fly) return;
    sp.fly.t += dt;
    const dir = (sp.up ? 1 : 0) - (sp.down ? 1 : 0);
    sp.q = clamp(sp.q + dir * 170 * dt, -M.TAIL_MAX, M.TAIL_MAX);
    if (sp.fly.t >= FLY_T) {
      const target = M.SPIN_TARGETS[sp.round], body = M.bodyTurn(sp.q), ok = Math.abs(body - target) <= 7;
      sp.last = { ok, body, target }; sp.fly = null; sp.up = sp.down = false;
      document.querySelectorAll('.pm.down').forEach((b) => b.classList.remove('down'));
      if (ok) { ding(); sp.round++; } else { thud(); }
      renderPanel();
    }
  }
  function spinQuiz(i) { const sp = rs.spin; if (sp.quiz === 0) return; sp.quiz = i; if (i === 0) setTimeout(() => labCard('spin'), 300); else wrong(); renderPanel(); }
  function drawSpin() {
    labBg('#cdb36c', '#b99b52'); view();
    const sp = rs.spin, W0 = NV(), n = W0 < 700, gx0 = n ? 200 : 330, gx1 = n ? 420 : 670, cy = 330;
    // 小溝
    ctx.fillStyle = '#5a4630'; ctx.fillRect(gx0, 0, gx1 - gx0, VIEW.h);
    ctx.fillStyle = '#4a7aa0'; ctx.fillRect(gx0 + 30, 0, gx1 - gx0 - 60, VIEW.h);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 12; i++) ctx.fillRect(gx0 + 40 + ((i * 53 + time * 30) % (gx1 - gx0 - 80)), (i * 71) % VIEW.h, 30, 3);
    // 重心路線（直的）
    ctx.strokeStyle = '#4fe3ff'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(60, cy); ctx.lineTo(W0 - 40, cy); ctx.stroke(); ctx.setLineDash([]);
    vtext(T('青色虛線＝整隻獵豹的重心路線', 'Cyan dashes = path of the whole cheetah’s centre of mass'), W0 / 2, VIEW.h - 30, { size: n ? 15 : 18, color: '#e6fbff' });
    const done = sp.round >= M.SPIN_TARGETS.length, target = M.SPIN_TARGETS[Math.min(sp.round, M.SPIN_TARGETS.length - 1)];
    // 目標箭頭（落地後要朝向的方向）
    if (!done) {
      const ax = gx1 + (n ? 90 : 150), a = target * Math.PI / 180;
      ctx.save(); ctx.translate(ax, cy); ctx.rotate(-a); ctx.strokeStyle = '#ffd56a'; ctx.fillStyle = '#ffd56a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(40, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(62, 0); ctx.lineTo(34, -18); ctx.lineTo(34, 18); ctx.closePath(); ctx.fill(); ctx.restore();
      vtext(T(`落地時頭朝這邊（${target > 0 ? '往上' : '往下'} ${Math.abs(target)}°）`, `Land facing here (${Math.abs(target)}° ${target > 0 ? 'up' : 'down'})`), ax, cy - 90, { size: n ? 15 : 18, color: '#fff3d6' });
    }
    // 獵豹
    const k = sp.fly ? clamp(sp.fly.t / FLY_T, 0, 1) : sp.last ? 1 : 0;
    const x = lerp(gx0 - 90, gx1 + (n ? 40 : 70), k), body = M.bodyTurn(sp.q) * Math.PI / 180, S = n ? 34 : 44;
    const tailSide = clamp(sp.q / M.TAIL_MAX, -1, 1) * 1.15;
    if (sp.fly) { ctx.fillStyle = 'rgba(40,30,10,.25)'; ctx.beginPath(); ctx.ellipse(x + 20, cy + 50, 60, 18, 0, 0, 7); ctx.fill(); }
    topCheetah(x, cy, body, S / ANIM * 1.6, { load: sp.fly ? 0.2 : 0.6, tail: tailSide, run: sp.fly ? 0.3 : 0.6, shadow: !sp.fly });
    ctx.fillStyle = '#4fe3ff'; ctx.beginPath(); ctx.arc(x, cy, 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    vtext(T(`尾巴 ${sp.q > 0 ? '往上' : sp.q < 0 ? '往下' : ''} ${Math.abs(Math.round(sp.q))}° → 身體${M.bodyTurn(sp.q) > 0.5 ? '往上' : M.bodyTurn(sp.q) < -0.5 ? '往下' : ''} ${Math.abs(Math.round(M.bodyTurn(sp.q)))}°`, `Tail ${Math.abs(Math.round(sp.q))}° ${sp.q > 0 ? 'up' : sp.q < 0 ? 'down' : ''} → body ${Math.abs(Math.round(M.bodyTurn(sp.q)))}° ${M.bodyTurn(sp.q) > 0.5 ? 'up' : M.bodyTurn(sp.q) < -0.5 ? 'down' : ''}`), W0 / 2, 40, { size: n ? 17 : 21, color: '#fff' });
    if (sp.last && !sp.fly) vtext(sp.last.ok ? T('✓ 落地方向對了！', '✓ Landed facing the right way!') : T('✗ 方向不對，再跳一次', '✗ Wrong direction: jump again'), W0 / 2, 84, { size: 22, color: sp.last.ok ? '#7dffa0' : '#ffb4a8' });
    if (done) vtext(T('三次都成功！', 'All three done!'), W0 / 2, 84, { size: 24, color: '#7dffa0' });
  }
  // 彈簧背（舊實驗「獵豹的脊椎與步幅」）
  function spineRun(freq) { const sp = rs.spine; if (sp.run && sp.run.t < sp.run.dur) return; sp.run = { t: 0, freq, dur: 3 * 0.9 / freq }; whoosh(0.06); renderPanel(); }
  function spineQuiz(i) { const sp = rs.spine; if (sp.quiz === 0) return; sp.quiz = i; if (i === 0) setTimeout(() => labCard('spine'), 300); else wrong(); renderPanel(); }
  function drawSpineLab(dt) {
    labBg('#e9d7a5', '#cdb36c'); view();
    const sp = rs.spine, W0 = NV(), n = W0 < 700, run = sp.run, unit = n ? 110 : 160, x0 = 70;
    if (run) { const was = run.t; run.t = Math.min(run.dur, run.t + dt); if (was < run.dur && run.t >= run.dur) { sp.tried[run.freq] = true; ding(); renderPanel(); } }
    const lanes = [['flex', T('🦴 彈簧背（會彎）', '🦴 Springy back (bends)'), 170], ['stiff', T('🧱 硬硬的背（不會彎）', '🧱 Stiff back (no bend)'), 410]];
    for (const [id, name, gy] of lanes) {
      const stride = M.SPINE[id] * unit, cyc = run ? run.t / (0.9 / run.freq) : 0, x = x0 + cyc * stride;
      ctx.fillStyle = 'rgba(120,90,40,.35)'; ctx.fillRect(0, gy + 4, W0, 4);
      vtext(name, 20, gy - 120, { size: n ? 17 : 20, align: 'left', color: '#3a2a10', outline: 'rgba(255,255,255,.6)' });
      for (let i = 1; i <= Math.floor(cyc + 1e-6); i++) { const fx = x0 + i * stride + (n ? 50 : 70); ctx.fillStyle = '#6b4a22'; ctx.beginPath(); ctx.ellipse(fx, gy + 6, 10, 5, 0, 0, 7); ctx.fill(); }
      const ld = run && run.t < run.dur ? 0.5 - 0.5 * Math.cos(cyc * Math.PI * 2) : 0.4;
      sideCheetah(x + (n ? 40 : 60), gy, n ? 120 : 150, ld, { stiff: id === 'stiff' });
      if (run && run.t >= run.dur) {
        vtext(T(`步幅 ${M.SPINE[id].toFixed(2)}（3 步跑了 ${(M.SPINE[id] * 3).toFixed(2)}）`, `Stride ${M.SPINE[id].toFixed(2)} (3 strides = ${(M.SPINE[id] * 3).toFixed(2)})`), W0 - 20, gy + 40, { size: n ? 15 : 18, align: 'right', color: '#3a2a10', outline: 'rgba(255,255,255,.7)' });
      }
    }
    vtext(run ? T(`步頻 ×${run.freq}：${(run.dur).toFixed(1)} 秒跑 3 步`, `Stride rate ×${run.freq}: 3 strides in ${run.dur.toFixed(1)} s`) : T('按「跑三步」比一比', 'Press “Run 3 strides” to compare'), W0 / 2, 36, { size: n ? 18 : 22, color: '#3a2a10', outline: 'rgba(255,255,255,.7)' });
    vtext(T('（步幅單位是示意的格子，不是公尺）', '(stride units are illustrative, not metres)'), W0 / 2, VIEW.h - 24, { size: 14, color: '#5a4a2a', outline: null });
  }
  // 遊隼俯衝
  function falconStart() { const fa = rs.falcon; fa.f = { h: M.FALCON.H0, v: 0 }; fa.res = null; fa.breath = 1; fa.blur = 0; fa.t = 0; whoosh(0.1); renderPanel(); }
  function falconStepUI(dt) {
    const fa = rs.falcon; if (!fa.f || fa.res) return;
    fa.t += dt;
    M.falconStep(fa.f, fa.tuck, dt * 3);
    const fast = fa.f.v > M.FALCON.CHOKE;
    if (fast && !fa.nose) fa.breath = Math.max(0, fa.breath - dt * 0.9); else fa.breath = Math.min(1, fa.breath + dt * 0.5);
    if (fast && !fa.lid) fa.blur = Math.min(1, fa.blur + dt * 0.9); else fa.blur = Math.max(0, fa.blur - dt * 1.2);
    if (fa.breath <= 0) return falconEnd('choke');
    if (fa.f.h <= M.FALCON.PIGEON) {
      if (fa.f.v < M.FALCON.NEED) return falconEnd('slow');
      if (fa.blur > 0.5) return falconEnd('blur');
      return falconEnd('catch');
    }
  }
  function falconEnd(res) {
    const fa = rs.falcon; fa.res = res; fa.tuck = false;
    document.querySelectorAll('.cta.hold.down').forEach((b) => b.classList.remove('down'));
    if (res === 'catch') { thud(); setTimeout(() => labCard('falcon'), 250); } else { wrong(); }
    renderPanel();
  }
  function drawFalcon() {
    const fa = rs.falcon, f = fa.f, W0 = NV(), n = W0 < 700, h = f ? f.h : M.FALCON.H0, v = f ? f.v : 0;
    const k = h / M.FALCON.H0;
    labBg(`rgb(${lerp(140, 40, k)},${lerp(190, 90, k)},${lerp(235, 190, k)})`, `rgb(${lerp(200, 90, k)},${lerp(225, 150, k)},${lerp(245, 220, k)})`); view();
    // 雲往上飄
    for (let i = 0; i < 7; i++) { const yy = ((i * 173 - h * 1.6) % 900 + 900) % 900 - 120, xx = (i * 211) % W0; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(xx, yy, 90, 26, 0, 0, 7); ctx.ellipse(xx + 50, yy - 12, 60, 24, 0, 0, 7); ctx.fill(); }
    // 地面和鴿子
    const fy = n ? 210 : 220, pxm = 1.6, pigY = fy + (h - M.FALCON.PIGEON) * pxm;
    if (pigY < VIEW.h + 40) { const gyy = fy + h * pxm; if (gyy < VIEW.h) { ctx.fillStyle = '#6f8a4a'; ctx.fillRect(0, gyy, W0, VIEW.h); } text('🕊️', W0 / 2 + 30 + Math.sin(time * 3) * 20, pigY, { size: 40, outline: null }); }
    // 遊隼（頭朝下）
    const tuck = fa.tuck && f && !fa.res, cx = W0 / 2;
    ctx.save(); ctx.translate(cx, fy + (fa.res === 'catch' ? 0 : Math.sin(time * 20) * (v > 60 ? 2 : 0)));
    ctx.fillStyle = '#4a5260';
    if (tuck) { ctx.beginPath(); ctx.moveTo(0, 60); ctx.bezierCurveTo(34, 10, 26, -60, 0, -80); ctx.bezierCurveTo(-26, -60, -34, 10, 0, 60); ctx.fill(); ctx.fillStyle = '#5c6575'; ctx.beginPath(); ctx.moveTo(-16, -40); ctx.lineTo(-6, 40); ctx.lineTo(-2, -40); ctx.fill(); ctx.beginPath(); ctx.moveTo(16, -40); ctx.lineTo(6, 40); ctx.lineTo(2, -40); ctx.fill(); }
    else { ctx.beginPath(); ctx.ellipse(0, 0, 22, 55, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#5c6575'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 15, -20); ctx.quadraticCurveTo(sd * 90, -50, sd * 150, -10); ctx.quadraticCurveTo(sd * 80, 0, sd * 15, 20); ctx.fill(); } }
    ctx.fillStyle = '#f1ece2'; ctx.beginPath(); ctx.ellipse(0, 44, 13, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a2e36'; ctx.beginPath(); ctx.arc(0, 50, 11, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(-4, 62); ctx.lineTo(4, 62); ctx.lineTo(0, 72); ctx.fill();
    ctx.restore();
    // 風
    if (v > 20) { ctx.strokeStyle = `rgba(255,255,255,${clamp(v / 100, 0.2, 0.8)})`; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const xx = (i * 83) % W0, yy = ((i * 137 + time * v * 12) % VIEW.h); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy - 40 - v); ctx.stroke(); } }
    // 小窗：鼻孔和眼睛
    const ix = n ? 440 : 820, iy = 90;
    ctx.fillStyle = 'rgba(8,14,24,.82)'; rrect(ix - 70, iy - 60, 140, 250, 14); ctx.fill();
    vtext(T('👃 鼻孔', '👃 Nostril'), ix, iy - 40, { size: 15, color: '#cfe3f1' });
    ctx.fillStyle = '#e3c25a'; ctx.beginPath(); ctx.arc(ix, iy + 10, 32, 0, 7); ctx.fill(); ctx.fillStyle = '#2a1d10'; ctx.beginPath(); ctx.arc(ix, iy + 10, 16, 0, 7); ctx.fill();
    if (fa.nose) { ctx.fillStyle = '#f3e3b0'; ctx.beginPath(); ctx.moveTo(ix - 4, iy + 22); ctx.lineTo(ix + 4, iy + 22); ctx.lineTo(ix, iy - 2); ctx.fill(); }
    const airFast = v > M.FALCON.CHOKE;
    if (v > 10) { ctx.strokeStyle = fa.nose ? '#7dffa0' : airFast ? '#ff7a5a' : '#ffffff'; ctx.lineWidth = 3; for (let i = -1; i <= 1; i++) { const sw = fa.nose ? i * 22 : i * 6; ctx.beginPath(); ctx.moveTo(ix + i * 18, iy - 25); ctx.quadraticCurveTo(ix + i * 14, iy - 5, ix + sw, iy + 8); ctx.stroke(); } }
    vtext(T('👁 眼睛', '👁 Eye'), ix, iy + 70, { size: 15, color: '#cfe3f1' });
    ctx.fillStyle = '#ffcc33'; ctx.beginPath(); ctx.arc(ix, iy + 120, 28, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ix, iy + 120, 14, 0, 7); ctx.fill();
    if (fa.lid) { ctx.fillStyle = 'rgba(200,230,255,.55)'; ctx.beginPath(); ctx.arc(ix, iy + 120, 30, 0, 7); ctx.fill(); }
    // 高度、速度、呼吸
    const bx = 26, bh = 420, by = 120;
    ctx.fillStyle = 'rgba(8,14,24,.7)'; rrect(bx - 6, by - 10, 32, bh + 20, 14); ctx.fill();
    ctx.fillStyle = '#ffd56a'; ctx.beginPath(); ctx.arc(bx + 10, by + bh * (1 - k), 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(bx + 2, by + bh * (1 - M.FALCON.PIGEON / M.FALCON.H0) - 1, 16, 3);
    vtext(`${Math.round(h)} m`, bx + 8, by + bh + 34, { size: 16 });
    vtext(`${kmh(v)} km/h`, n ? 160 : 200, 40, { size: n ? 30 : 40, color: kmh(v) >= 300 ? '#ffd56a' : '#fff' });
    vtext(T(`要 ${Math.round(M.FALCON.NEED * 3.6)} km/h 以上才抓得到`, `Need ${Math.round(M.FALCON.NEED * 3.6)}+ km/h to catch it`), n ? 160 : 200, 84, { size: 17, color: '#fff3d6' });
    if (f && !fa.res) { vbar(n ? 80 : 120, VIEW.h - 50, n ? 200 : 260, fa.breath, 1, fa.breath > 0.4 ? '#5be28a' : '#ff5a3d', T('呼吸', 'Breath')); }
    if (fa.blur > 0.05) { ctx.fillStyle = `rgba(255,255,255,${fa.blur * 0.6})`; ctx.fillRect(0, 0, W0, VIEW.h); }
    if (fa.res) vtext({ catch: T('🎯 抓到了！', '🎯 Caught!'), choke: T('😵 喘不過氣，只好張開翅膀', '😵 Could not breathe: had to open the wings'), slow: T('🐢 太慢了，鴿子飛走了', '🐢 Too slow: the pigeon flew off'), blur: T('🌫️ 眼睛被風吹得看不清楚，沒抓到', '🌫️ Eyes blurred by the wind: missed') }[fa.res], W0 / 2, VIEW.h / 2 + 140, { size: n ? 20 : 26, color: fa.res === 'catch' ? '#7dffa0' : '#ffb4a8' });
  }
  // 旗魚魚雷
  function sailStart() { const sa = rs.sail; sa.f = { x: 0, v: 0 }; sa.phase = 'dash'; sa.t = 0; sa.res = null; sa.hits = 0; whoosh(0.06); renderPanel(); }
  function sailStepUI(dt) {
    const sa = rs.sail; sa.wob = Math.max(0, sa.wob - dt); sa.slash = Math.max(0, sa.slash - dt);
    if (sa.phase !== 'dash' || !sa.f) return;
    sa.t += dt; M.sailStep(sa.f, sa.push, sa.up, dt);
    if (sa.f.v > 3 && Math.random() < dt * 10) puff(rnd(0, 40), rnd(0, 20), -40, -10, 'bubble', rnd(2, 5), 1);
    if (sa.f.x >= M.SAIL.dist) { sa.phase = 'school'; sa.f.v = 0; sa.push = false; ding(); document.querySelectorAll('.cta.hold.down').forEach((b) => b.classList.remove('down')); renderPanel(); }
    else if (sa.t > M.SAIL.time) { sa.phase = 'late'; sa.push = false; wrong(); document.querySelectorAll('.cta.hold.down').forEach((b) => b.classList.remove('down')); renderPanel(); }
  }
  function sailToggle() { const sa = rs.sail; sa.up = !sa.up; pop(sa.up ? 500 : 700, 0.08); renderPanel(); }
  function sailSlash() {
    const sa = rs.sail; if (sa.phase !== 'school') return;
    sa.slash = 0.4; whoosh(0.07);
    if (!sa.up) { sa.wob = 0.8; wrong(); renderPanel(); return; }
    sa.hits++; ding(); buzz(30);
    if (sa.hits >= 3) { sa.phase = 'quiz'; }
    renderPanel();
  }
  function sailQuiz(i) { const sa = rs.sail; if (sa.quiz === 0) return; sa.quiz = i; if (i === 0) setTimeout(() => labCard('sail'), 300); else wrong(); renderPanel(); }
  function drawSail() {
    labBg('#0e4d74', '#06243d'); view();
    const sa = rs.sail, W0 = NV(), n = W0 < 700, f = sa.f, y = 330;
    for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.beginPath(); ctx.moveTo(i * 190 + 40, 0); ctx.lineTo(i * 190 + 100, 0); ctx.lineTo(i * 190 - 60, VIEW.h); ctx.lineTo(i * 190 - 120, VIEW.h); ctx.fill(); }
    const xs = (x) => 90 + x * (W0 - 300) / M.SAIL.dist;
    // 沙丁魚群
    const bx = xs(M.SAIL.dist) + 90, scatter = sa.phase === 'late' ? Math.min(1, time % 100) : 0;
    for (let i = 0; i < 60; i++) { const a = i * 2.4 + time * (1 + (i % 3) * 0.3), r = 30 + (i * 13) % 60 + scatter * 200, hit = sa.phase !== 'dash' && sa.phase !== 'start' && i < sa.hits * 8; ctx.fillStyle = hit ? '#ffd56a' : '#d8e6f0'; ctx.beginPath(); ctx.ellipse(bx + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, 9, 3.5, Math.cos(a + 1.6) > 0 ? 0.3 : -0.3, 0, 7); ctx.fill(); }
    // 旗魚
    const x = f ? xs(Math.min(f.x, M.SAIL.dist)) : xs(0), wob = sa.wob > 0 ? Math.sin(time * 30) * 0.25 : 0, sl = sa.slash > 0 ? Math.sin((0.4 - sa.slash) / 0.4 * Math.PI) * 0.4 : 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(wob + sl);
    ctx.fillStyle = '#2b4f86'; ctx.beginPath(); ctx.moveTo(-130, 0); ctx.quadraticCurveTo(-40, -32, 70, -6); ctx.lineTo(150, -2); ctx.lineTo(70, 6); ctx.quadraticCurveTo(-40, 30, -130, 0); ctx.fill();
    ctx.fillStyle = '#c9d6e6'; ctx.beginPath(); ctx.moveTo(-110, 4); ctx.quadraticCurveTo(-30, 26, 60, 6); ctx.quadraticCurveTo(-30, 12, -110, 4); ctx.fill();
    ctx.fillStyle = '#1d3a66'; ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(-175, -34); ctx.lineTo(-160, 0); ctx.lineTo(-175, 34); ctx.fill();
    ctx.fillStyle = sa.up ? 'rgba(60,110,200,.9)' : 'rgba(60,110,200,.9)';
    if (sa.up) { ctx.beginPath(); ctx.moveTo(-70, -16); ctx.quadraticCurveTo(-40, -110, 30, -95); ctx.lineTo(40, -14); ctx.fill(); ctx.fillStyle = '#16305a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-40 + i * 14, -60, 4, 0, 7); ctx.fill(); } }
    else { ctx.beginPath(); ctx.moveTo(-70, -18); ctx.quadraticCurveTo(-10, -30, 40, -14); ctx.lineTo(-60, -14); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(60, -4, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(61, -4, 2.5, 0, 7); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(x - 160, y); drawParts(false); ctx.restore();
    // 儀表
    const v = f ? f.v : 0;
    vtext(`${kmh(v)} km/h`, n ? 150 : 180, 44, { size: n ? 28 : 36 });
    if (sa.phase === 'dash' || sa.phase === 'late') { const left = Math.max(0, M.SAIL.time - sa.t); vbar(n ? 330 : 560, 40, n ? 250 : 380, left, M.SAIL.time, left > 3 ? '#5be28a' : '#ff8a3d', T(`沙丁魚群還在：${left.toFixed(1)} 秒`, `School still there: ${left.toFixed(1)} s`)); }
    vtext(sa.up ? T('背鰭：豎起來（阻力大）', 'Sail: UP (more drag)') : T('背鰭：收起來（魚雷）', 'Sail: DOWN (torpedo)'), W0 / 2, VIEW.h - 56, { size: n ? 17 : 21, color: sa.up ? '#ffb4a8' : '#7dffa0' });
    if (sa.phase === 'late') vtext(T('沙丁魚群散開了！', 'The school scattered!'), W0 / 2, 150, { size: 26, color: '#ffb4a8' });
    if (sa.phase === 'school') vtext(sa.up ? T(`揮尖嘴！ ${sa.hits}/3`, `Slash! ${sa.hits}/3`) : T('先把背鰭豎起來，身體才穩', 'Raise the sail first to stay steady'), W0 / 2, 150, { size: 24, color: '#fff3d6' });
    if (sa.phase === 'quiz') vtext(T('抓到了！再回答一題', 'Got some! One more question'), W0 / 2, 150, { size: 24, color: '#7dffa0' });
  }
  // 減阻比一比
  function dragTest(id) { const d = rs.drag; d.sel = id; d.tested[id] = true; d.t = 0; hiss(800, 1600, 0.6, 0.06); renderPanel(); }
  const dragAllTested = () => M.SHAPES.every((s) => rs.drag.tested[s.id]);
  function dragPick(animal) {
    const d = rs.drag; if (d.m >= M.MATCH.length) return;
    const q = M.MATCH[d.m];
    if (animal === q.ans) { ding(); d.m++; d.pick = null; if (d.m >= M.MATCH.length) setTimeout(() => labCard('drag'), 300); }
    else { d.pick = animal; wrong(); }
    renderPanel();
  }
  function drawDrag(dt) {
    labBg('#1a2a40', '#24364f'); view();
    const d = rs.drag, W0 = NV(), n = W0 < 700, cy = 230; d.t += dt;
    // 風洞
    ctx.fillStyle = '#0d1828'; rrect(30, cy - 140, W0 - 60, 280, 20); ctx.fill();
    const shape = d.sel, cd = shape ? M.SHAPES.find((s) => s.id === shape).cd : 0, cx = W0 / 2;
    for (let i = 0; i < 9; i++) {
      const yy = cy - 110 + i * 27.5, near = Math.abs(yy - cy) < 70;
      ctx.strokeStyle = 'rgba(148,223,225,.6)'; ctx.lineWidth = 2; ctx.setLineDash([16, 14]); ctx.lineDashOffset = -d.t * 160;
      ctx.beginPath(); ctx.moveTo(50, yy);
      if (shape && near) { const dy = yy < cy ? -1 : 1, bulge = (70 - Math.abs(yy - cy)) * (shape === 'drop' ? 0.5 : 0.9); ctx.quadraticCurveTo(cx - 80, yy, cx, yy + dy * bulge); if (shape === 'drop') ctx.quadraticCurveTo(cx + 120, yy, W0 - 50, yy); else { for (let x = cx; x < W0 - 50; x += 20) ctx.lineTo(x, yy + dy * bulge * Math.max(0, 1 - (x - cx) / 300) + Math.sin(x * 0.08 + d.t * 9) * cd * 18); } }
      else ctx.lineTo(W0 - 50, yy);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    if (shape) {
      ctx.fillStyle = '#e8eef5';
      if (shape === 'brick') { ctx.fillRect(cx - 50, cy - 60, 100, 120); }
      else if (shape === 'ball') { ctx.beginPath(); ctx.arc(cx, cy, 60, 0, 7); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(cx - 60, cy); ctx.bezierCurveTo(cx - 60, cy - 70, cx + 20, cy - 50, cx + 150, cy); ctx.bezierCurveTo(cx + 20, cy + 50, cx - 60, cy + 70, cx - 60, cy); ctx.fill(); }
    } else vtext(T('選一個形狀放進風洞', 'Put a shape in the wind tunnel'), cx, cy, { size: 22, color: '#cfe3f1' });
    vtext(T('風 →', 'Wind →'), 90, cy - 120, { size: 16, color: '#94dfe1' });
    // 阻力長條
    const bx = n ? 120 : 260, bw = n ? 440 : 600;
    M.SHAPES.forEach((s, i) => { const y = 420 + i * 52, tested = d.tested[s.id]; vtext(`${SHAPE_TEXT[s.id].ico} ${L(SHAPE_TEXT[s.id].name)}`, bx - 12, y + 9, { size: n ? 16 : 18, align: 'right' }); ctx.fillStyle = '#0d1828'; rrect(bx, y, bw, 18, 9); ctx.fill(); if (tested) { ctx.fillStyle = s.id === 'drop' ? '#5be28a' : s.id === 'ball' ? '#ffd34d' : '#ff7a5a'; rrect(bx, y, Math.max(8, bw * s.cd / 1.1), 18, 9); ctx.fill(); vtext(T(`阻力 ${s.cd}`, `drag ${s.cd}`), bx + Math.max(8, bw * s.cd / 1.1) + 8, y + 9, { size: 15, align: 'left', color: '#cfe3f1' }); } });
    if (dragAllTested()) vtext(T(`同樣的形狀和速度，水裡的阻力大約是空氣的 ${M.WATER_AIR} 倍！`, `Same shape, same speed: about ${M.WATER_AIR} times more drag in water!`), W0 / 2, 400, { size: n ? 15 : 18, color: '#ffd56a' });
  }

  // ---------- 版面 ----------
  function starRule(lv, short = false) {
    const Lv = M.level(lv), k = Lv.star3;
    if (short) return { rhythm: T('★完美節奏', '★perfect rhythm'), noskid: T('★不打滑', '★no skids'), tail: T('★每個〰都甩尾', '★tail on every 〰'), time: T(`★${Lv.par} 秒內`, `★within ${Lv.par} s`) }[k];
    return { rhythm: T('六成以上的步伐是「完美」', '60%+ of strides “perfect”'), noskid: T('一次都沒有打滑', 'no skids at all'), tail: T('每個急轉彎（〰）都有甩尾', 'tail flick on every sharp turn (〰)'), time: T(`${Lv.par} 秒內抓到`, `catch within ${Lv.par} s`) }[k];
  }
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？彈簧<b>彎到綠色才按</b>；看到速限牌<b>先煞車</b>；急轉彎進彎時<b>甩尾巴</b>。換你！', 'See? Tap <b>only when the spring is green</b>; <b>brake</b> when you see a speed sign; <b>flick the tail</b> as you enter a sharp turn. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])}${T('', ' ')}${fixTalk()}${cg.fresh === 'oops' ? T('你拿到一張<b>收集卡</b>：追不到也沒關係！', ' You got a <b>collector card</b>: missing is normal!') : ''}`;
    if (cg.demo) return T('看隊長示範：彈簧<b>彎到綠色</b>才按「跑」；看到速限牌就<b>按住煞車</b>；急轉彎<b>甩尾巴</b>。', 'Watch the Captain: tap Run <b>when the spring is green</b>; <b>hold Brake</b> at a speed sign; <b>flick the tail</b> on sharp turns.');
    if (!s.started) return T('<b>按「跑！」</b>開始衝刺。之後每次左下角的彈簧<b>彎到綠色</b>就再按一下。', '<b>Tap “Run!”</b> to start the sprint. After that, tap again each time the spring at the bottom left <b>turns green</b>.');
    if (s.skid) return T('<b>打滑了！</b>轉彎要的力＝速度×速度÷半徑。速度太快，爪子抓不住，就往彎的外面滑。', '<b>Skidding!</b> The force a turn needs = speed × speed ÷ radius. Too fast and your claws cannot hold, so you slide to the outside.');
    const up = upcomingLimit(), cur = M.arcAt(s, s.s);
    if (cur && cur.tight && s.yawLim) return T('<b>身體轉不過來！</b>只靠腳，身體轉得不夠快。<b>甩尾巴</b>：尾巴往外甩，身體就往內轉。', '<b>Your body cannot turn fast enough!</b> Legs alone are too slow. <b>Flick the tail</b>: the tail swings out, the body turns in.');
    if (up && s.v > up.lim + 0.3 && usesBrake(cg.lv)) return T(`<b>前面急轉彎！</b>速限 ${Math.floor(kmh(up.lim) / 5) * 5} km/h。速度變兩倍，轉彎要的力變<b>四倍</b>，所以要先<b>按住「🛑 煞車」</b>。獵豹的爪子像釘鞋，煞得很快。`, `<b>Sharp turn ahead!</b> Limit ${Math.floor(kmh(up.lim) / 5) * 5} km/h. Twice the speed needs <b>four times</b> the force to turn, so <b>hold “🛑 Brake”</b> first. Spiky claws let a cheetah brake hard.`);
    const gnd = M.groundAt(lv, s.s);
    if (gnd === 'rock') return T('<b>石頭地！</b>爪子插不進去，只剩腳掌的摩擦力。轉彎前要慢一點。', '<b>Rock!</b> Claws cannot dig in, so only paw-pad friction helps. Slow down a little before turning.');
    if (gnd === 'mud') return T('<b>濕泥巴！</b>又滑又軟，加速變慢、轉彎的速限也很低，要<b>很早就煞車</b>。', '<b>Wet mud!</b> Slippery and soft: you speed up slowly and the turn limits are low, so <b>brake very early</b>.');
    if (gnd === 'sand') return T('<b>鬆沙！</b>腳一踩沙就散開，抓地力變小，也跑不快。', '<b>Loose sand!</b> It shifts under your feet, so grip is lower and you run slower.');
    if (s.last === 'early' && s.strides > 2) return T('<b>按太快了！</b>脊椎彈簧還沒彎好，步伐很小，反而變慢。等彈簧<b>彎到綠色</b>再按。', '<b>Too fast!</b> The spine spring has not bent yet, so the stride is tiny and you slow down. Wait until the spring is <b>green</b>.');
    if (s.stam < 30) return T('<b>衝刺力快用完了！</b>獵豹只能全速跑一小段，要在短時間內抓到。', '<b>Sprint power is nearly gone!</b> A cheetah can only sprint flat out for a short time, so it must catch prey quickly.');
    return T('<b>照節奏跑！</b>脊椎一彎一伸，像彈簧一樣把步伐拉長。速度＝步幅×步頻。', '<b>Keep the rhythm!</b> The spine bends and stretches like a spring and lengthens each stride. Speed = stride length × stride rate.');
  }
  function clearTalk(id) {
    return {
      first: T('<b>抓到了！</b>獵豹的<b>脊椎像彈簧</b>，一彎一伸讓步伐變大。亂按太快沒有用：速度＝<b>步幅×步頻</b>，兩個都要大。', '<b>Got it!</b> A cheetah’s <b>spine is a spring</b>: bending and stretching makes each stride longer. Mashing does not help: speed = <b>stride length × stride rate</b>, and both must be big.'),
      brake: T('<b>漂亮的煞車！</b>轉彎要的側向力＝速度²÷半徑。速度變兩倍，要的力變四倍，所以獵豹在急轉彎前會<b>先慢下來</b>。', '<b>Great braking!</b> The sideways force a turn needs = speed² ÷ radius. Twice the speed needs four times the force, so cheetahs <b>slow down</b> before a sharp turn.'),
      tail: T('<b>甩尾巴轉身！</b>尾巴往外甩，身體就往內轉，腳才能很快朝新方向推地。可是讓整隻獵豹轉彎的，還是<b>腳爪抓地的力</b>。', '<b>Tail-flick turns!</b> The tail swings out, the body turns in, so the feet can push in the new direction sooner. But what bends the whole cheetah’s path is still the <b>grip of the feet</b>.'),
      ground: T('<b>泥巴、石頭、沙都過了！</b>獵豹的爪子收不起來，像釘鞋插進泥土；可是石頭插不進去、泥巴和沙會滑，抓地力不一樣，速限就不一樣。', '<b>Through mud, rock and sand!</b> Non-retracting claws dig into soil like spikes, but they cannot dig into rock, and mud and sand slip. Different grip means different speed limits.'),
      botswana: (() => { const tr = cg.s.trace, mx = kmh(Math.max(0, ...tr)), avg = kmh(tr.reduce((a, b) => a + b, 0) / Math.max(1, tr.length)); return T(`<b>波札那的獵豹！</b>看看你的<b>項圈記錄</b>：最快 ${mx} km/h，可是平均只有 ${avg} km/h，因為每個彎前都要煞車。真的研究也發現，野生獵豹最快到 93 km/h，可是大部分狩獵只用<b>中等速度</b>，加速、煞車和轉彎才是關鍵。`, `<b>A Botswana cheetah!</b> Look at your <b>collar record</b>: top speed ${mx} km/h, but only ${avg} km/h on average, because you braked before every turn. The real study found wild cheetahs reached 93 km/h, but most hunts used <b>moderate speeds</b>; accelerating, braking and turning were what mattered.`); })(),
    }[id];
  }
  function fixTalk() {
    const r = cg.result, s = cg.s;
    if (r === 'tired') return T('改進：照節奏按，<b>不要亂按</b>浪費力氣；轉彎前煞車，不要打滑繞遠路，追得短一點。', 'Fix: tap to the rhythm and <b>do not mash</b>, which wastes energy; brake before turns so you do not skid wide and run further than you need.');
    if (r === 'escape') return s.last === 'early' ? T('改進：等彈簧<b>彎到綠色</b>再按「跑」，按太快步伐很小，反而追不上。', 'Fix: wait until the spring is <b>green</b> before tapping Run; tapping too fast makes tiny strides and you fall behind.') : T('改進：彈簧彎到綠色就按，<b>一直保持節奏</b>；轉彎前煞車，不要打滑。', 'Fix: tap whenever the spring is green and <b>keep the rhythm going</b>; brake before turns so you do not skid.');
    if (r === 'tumble') return T('改進：看到速限牌就<b>按住「🛑 煞車」</b>，速度條低於紅線再轉；泥巴和沙要更早煞。', 'Fix: when you see a speed sign, <b>hold “🛑 Brake”</b> until the speed bar is below the red line; brake even earlier on mud and sand.');
    const tightNoTail = s.arcs.some((a) => a.tight && !a.tail && s.s >= a.s0 - 1);
    if (tightNoTail && usesTail(cg.lv)) return T('改進：急轉彎（〰）進彎時按<b>「〰 甩尾」</b>，身體才轉得夠快；也要先煞車。', 'Fix: on a sharp turn (〰), press <b>“〰 Tail”</b> as you enter it so your body turns quickly enough; brake first, too.');
    return T('改進：轉彎前<b>先煞車</b>，慢到速限以下。', 'Fix: <b>brake before the turn</b> until you are under the limit.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'grip') {
      const g = rs.grip;
      if (labDone.grip && g.q2 === 4) return L(REC.grip.text);
      if (gripMission()) {
        if (g.q1 !== 'rock') return g.q1 ? T('再看看紅綠長條：哪一種地面，<b>收起爪子</b>（按「爪子」切換）也一樣？', 'Look at the bars again: on which ground does <b>pulling the claws in</b> (toggle “Claws”) make no difference?') : T('三種地面都找到了！現在按「爪子」<b>假裝把爪子收起來</b>試試看。哪一種地面，爪子<b>完全沒有幫忙</b>？', 'All three found! Now toggle “Claws” to <b>pretend to pull them in</b>. On which ground do claws <b>not help at all</b>?');
        if (g.q2 !== 4) return g.q2 ? T('再算算：速度 6→12 是兩倍，需要的力是 6×6=36 → 12×12=144，變幾倍？', 'Work it out: 6→12 is double; the force goes from 6×6 = 36 to 12×12 = 144. How many times bigger?') : T('答對了！硬石頭<b>插不進去</b>，爪子沒有幫忙。最後一題：同一個彎，<b>速度變兩倍</b>，需要的側向力變幾倍？', 'Right! Claws <b>cannot dig into rock</b>, so they do not help. Last question: on the same bend, if the <b>speed doubles</b>, how many times more sideways force is needed?');
      }
      const run = g.run;
      if (run && run.end) return run.ok ? T(`<b>轉過去了！</b>需要 ${(run.v * run.v / M.TURN_R).toFixed(1)}，抓得住 ${run.A.toFixed(1)}。試試<b>再快一點</b>？`, `<b>Made it!</b> Needed ${(run.v * run.v / M.TURN_R).toFixed(1)}, grip ${run.A.toFixed(1)}. Try <b>a little faster</b>?`) : T(`<b>打滑了！</b>需要的力（${(run.v * run.v / M.TURN_R).toFixed(1)}）比抓得住的（${run.A.toFixed(1)}）大，獵豹往彎的外面滑出去。放慢一點。`, `<b>Skid!</b> The force needed (${(run.v * run.v / M.TURN_R).toFixed(1)}) is more than the grip (${run.A.toFixed(1)}), so the cheetah slides off the outside. Go slower.`);
      return T('這是舊實驗「獵豹的釘鞋」和「獵豹急轉彎」：選地面和速度，按「跑一次」。在<b>三種地面</b>各找出轉得過去的<b>最快速度</b>！', 'This combines the old “cheetah grip” and “cheetah cornering” experiments: pick a ground and a speed and press “Run”. On <b>each of the three grounds</b>, find the <b>fastest speed</b> that gets round!');
    }
    if (st === 'spin') {
      const sp = rs.spin;
      if (labDone.spin && sp.quiz === 0) return L(REC.spin.text);
      if (sp.round >= M.SPIN_TARGETS.length) return sp.quiz === 1 ? T('再看一次：青色的點（整隻獵豹的重心）有沒有離開虛線？', 'Look again: did the cyan dot (the whole cheetah’s centre of mass) ever leave the dashed line?') : T('三次都成功！最後一題：在空中甩尾巴，<b>青色的重心路線</b>會跟著轉彎嗎？', 'All three done! Last question: when you swing the tail in the air, does the <b>cyan centre-of-mass path</b> bend too?');
      if (sp.fly) return T('<b>在空中！</b>按住 ▲ 或 ▼ 甩尾巴，看身體往<b>反方向</b>轉。', '<b>In the air!</b> Hold ▲ or ▼ to swing the tail and watch the body turn the <b>opposite way</b>.');
      if (sp.last && !sp.last.ok) return T(`身體轉了 ${Math.round(sp.last.body)}°，目標是 ${sp.last.target}°。想讓頭往${sp.last.target > 0 ? '上' : '下'}，尾巴要往<b>${sp.last.target > 0 ? '下' : '上'}</b>甩。`, `The body turned ${Math.round(sp.last.body)}°; the target was ${sp.last.target}°. To point the head ${sp.last.target > 0 ? 'up' : 'down'}, swing the tail <b>${sp.last.target > 0 ? 'down' : 'up'}</b>.`);
      return T('這是舊實驗「獵豹尾巴反向旋轉」：獵豹跳過小溪，在空中沒有東西可以推。按「跳！」，在空中按住 ▲▼ 甩尾巴，讓頭在落地時朝黃色箭頭！', 'This was the old “tail counter-rotation” experiment: the cheetah leaps a stream with nothing to push on in the air. Press “Jump!”, then hold ▲▼ in the air to swing the tail so the head points along the yellow arrow when you land!');
    }
    if (st === 'spine') {
      const sp = rs.spine;
      if (labDone.spine && sp.quiz === 0) return L(REC.spine.text);
      if (sp.tried[1] && sp.tried[2]) return sp.quiz === 1 ? T('再看一次：步頻 ×2 的時候，腳印之間的距離有沒有變？', 'Look again: with the stride rate doubled, did the gap between footprints change?') : T('兩種步頻都跑過了！問題：<b>步頻變兩倍</b>（一秒跑的步數），<b>步幅</b>（兩個腳印的距離）會？', 'You tried both rates! Question: if the <b>stride rate doubles</b> (strides per second), what happens to the <b>stride length</b> (the gap between footprints)?');
      if (sp.tried[1]) return T('<b>彈簧背</b>每一步跨得比較遠！現在按「步頻 ×2」，看看一秒跑兩倍步數時，腳印的距離會不會變。', 'The <b>springy back</b> reaches further each stride! Now press “Rate ×2” and see whether the footprint gap changes when it takes twice as many strides per second.');
      return T('這是舊實驗「獵豹的脊椎與步幅」：兩隻獵豹的腿一樣長，一隻背會彎、一隻是硬背。按「跑三步」比一比腳印！', 'This was the old “cheetah back and stride” experiment: both cheetahs have the same legs, but one back bends and one is stiff. Press “Run 3 strides” and compare the footprints!');
    }
    if (st === 'falcon') {
      const fa = rs.falcon;
      if (labDone.falcon && fa.res === 'catch') return L(REC.falcon.text);
      if (fa.res === 'choke') return T('<b>空氣衝進鼻子，喘不過氣！</b>打開「👃 鼻孔小錐子」：鼻孔裡的小骨頭被認為可以讓衝進來的空氣慢下來。', '<b>Air blasted up the nostrils!</b> Turn on “👃 Nostril cones”: little bones in the nostrils are thought to slow the rushing air.');
      if (fa.res === 'blur') return T('<b>風太大，眼睛看不清楚！</b>打開「👁 第三眼瞼」：一層透明的眼皮，像護目鏡。', '<b>The wind blurred its eyes!</b> Turn on “👁 Third eyelid”: a clear eyelid that works like goggles.');
      if (fa.res === 'slow') return T('<b>太慢了！</b>翅膀張開阻力很大。要<b>按住「收翅俯衝」</b>，身體變成水滴，才衝得快。', '<b>Too slow!</b> Open wings make lots of drag. <b>Hold “Tuck and dive”</b> so the body becomes a teardrop.');
      if (fa.f && !fa.res) return fa.tuck ? T('<b>收起翅膀變水滴！</b>阻力變小，越掉越快。', '<b>Wings tucked into a teardrop!</b> Less drag, faster and faster.') : T('<b>翅膀張開</b>，阻力大，速度上不去。按住「收翅俯衝」！', '<b>Wings open</b>: lots of drag, no speed. Hold “Tuck and dive”!');
      return T('遊隼從 1000 公尺高往下俯衝抓鴿子！按「開始」，再<b>按住「收翅俯衝」</b>。速度超過 200 km/h 時，風會衝進鼻子和眼睛，看看遊隼有什麼祕密裝備？', 'A peregrine dives from 1,000 m to catch a pigeon! Press “Start”, then <b>hold “Tuck and dive”</b>. Above 200 km/h the wind blasts its nose and eyes: what secret gear does a falcon have?');
    }
    if (st === 'sail') {
      const sa = rs.sail;
      if (labDone.sail && sa.quiz === 0) return L(REC.sail.text);
      if (sa.phase === 'quiz') return sa.quiz === 1 ? T('再想想：2016 年的研究估計旗魚最快大約 30 km/h；游太快還會冒出傷鰭的氣泡。', 'Think again: a 2016 study estimated a sailfish top speed of about 30 km/h, and faster swimming would make fin-damaging bubbles.') : T('最後一題：常聽說旗魚能游 <b>110 km/h</b>，研究怎麼說？', 'Last question: sailfish are often said to swim at <b>110 km/h</b>. What does the research say?');
      if (sa.phase === 'late') return sa.up ? T('<b>太慢了！</b>背鰭豎起來阻力很大。按「背鰭」把它<b>收起來</b>，變成魚雷再衝。', '<b>Too slow!</b> The raised sail makes lots of drag. Toggle “Sail” to <b>fold it down</b> and dash like a torpedo.') : T('<b>太慢了！</b>要一直按住「衝！」。', '<b>Too slow!</b> Keep holding “Dash!”.');
      if (sa.phase === 'school') return sa.up ? T('<b>豎起背鰭</b>，身體比較穩，也把沙丁魚圍住。按「🗡 揮尖嘴」打三下！', '<b>Sail up</b>: steadier, and it helps herd the sardines. Press “🗡 Slash” three times!') : T('<b>身體晃來晃去，打不到！</b>靠近魚群時要把背鰭<b>豎起來</b>。', '<b>Wobbling, you missed!</b> Near the school, <b>raise the sail</b>.');
      if (sa.phase === 'dash') return sa.up ? T('背鰭豎起來<b>阻力很大</b>！按「背鰭」收起來。', 'The raised sail makes <b>lots of drag</b>! Toggle “Sail” to fold it.') : T('<b>魚雷模式！</b>背鰭收起來，阻力變小。', '<b>Torpedo mode!</b> Sail folded, less drag.');
      return T('旗魚要衝到 60 公尺外的沙丁魚群，牠們 8 秒後就散開了！按「開始」，<b>按住「衝！」</b>。背鰭要收起來還是豎起來？', 'The sailfish must reach a sardine school 60 m away before it scatters in 8 seconds! Press “Start” and <b>hold “Dash!”</b>. Should the sail be up or down?');
    }
    const d = rs.drag;
    if (labDone.drag && d.m >= M.MATCH.length) return L(REC.drag.text);
    if (dragAllTested()) {
      if (d.pick) return T('不是這隻喔，再想想誰用了這一招？', 'Not that one. Who uses this trick?');
      return T(`<b>水滴形的阻力最小！</b>第 ${d.m + 1}/3 題：這一招是哪一位冠軍的祕密？`, `<b>The teardrop has the least drag!</b> Question ${d.m + 1}/3: which champion uses this trick?`);
    }
    return T('把三種形狀放進<b>風洞</b>，看哪一個的阻力最小。（阻力係數是教科書常見的大約值）', 'Put three shapes in the <b>wind tunnel</b> and see which has the least drag. (Drag coefficients are typical textbook values.)');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('極速收集卡', 'Speed cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  /** 項圈記錄：這次追捕的速度曲線。 */
  function traceSvg() {
    const tr = cg.s.trace; if (tr.length < 3) return '';
    const W = 300, H = 74, mx = Math.max(...tr), top = 28, n = tr.length;
    const X = (i) => 6 + i / (n - 1) * (W - 12), Y = (v) => H - 6 - v / top * (H - 16);
    const pts = tr.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const im = tr.indexOf(mx), end = tr[n - 1];
    return `<figure class="trace"><figcaption>📡 ${T('項圈記錄：這次的速度', 'Collar record: your speed')}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T(`最快 ${kmh(mx)} km/h，抓到時 ${kmh(end)} km/h`, `Top ${kmh(mx)} km/h, at the catch ${kmh(end)} km/h`)}"><polyline points="${pts}" fill="none" stroke="#94dfe1" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${X(im)}" cy="${Y(mx)}" r="5" fill="#ffd56a"/><circle cx="${X(n - 1)}" cy="${Y(end)}" r="5" fill="#ff7a5a"/></svg><p><span class="k1">● ${T(`最快 ${kmh(mx)} km/h`, `Top ${kmh(mx)} km/h`)}</span> <span class="k2">● ${T(`抓到時 ${kmh(end)} km/h`, `At the catch ${kmh(end)} km/h`)}</span></p></figure>`;
  }
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); const note = $('.stage-note'); if (note) note.hidden = tab !== 'game'; }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = Math.max(unlockedLevel(), ...[...autoUnlocked]), st = cg.stage, auto = cg.demo || cg.auto, brake = usesBrake(cg.lv), tail = usesTail(cg.lv);
      panel.classList.toggle('playing', st === 'play');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐆 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>🐆 ${T('速度', 'Speed')}</span><b id="m-v">0</b></div>
            <div class="meter"><span>⚡ ${T('衝刺力', 'Sprint power')}</span><b id="m-s">100</b></div>
            <div class="meter"><span>🦌 ${T('離獵物', 'To the prey')}</span><b id="m-d" class="goal">-</b></div>
            <div class="meter"><span>🦴 ${T('完美步伐', 'Perfect strides')}</span><b id="m-p">0</b></div>
          </div>
          <div class="pad${brake && tail ? '' : brake ? ' two' : ' solo'}">
            ${brake ? `<button class="pm hold brake" id="brake" type="button" ${auto ? 'disabled' : ''} aria-label="${T('按住煞車', 'Hold to brake')}"><span class="big">🛑</span>${T('煞車', 'Brake')}</button>` : ''}
            <button class="cta climb run" id="run" type="button" ${auto ? 'disabled' : ''}>🐾 ${T('跑！', 'Run!')}</button>
            ${tail ? `<button class="pm tailb" id="tail" type="button" ${auto ? 'disabled' : ''} aria-label="${T('甩尾巴', 'Flick the tail')}"><span class="big">〰</span>${T('甩尾', 'Tail')}</button>` : ''}
          </div>
          <p class="keys">${T(`鍵盤：空白鍵 跑${brake ? '、↓ 按住煞車' : ''}${tail ? '、↑ 甩尾' : ''}。也可以點畫面跑。`, `Keyboard: Space run${brake ? ', ↓ hold to brake' : ''}${tail ? ', ↑ tail flick' : ''}. You can also tap the screen to run.`)}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : cg.auto ? '🤖' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('抓到了！', 'Caught!')}<small class="stars">${starsHtml(cg.demo || cg.auto ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo || cg.auto ? '' : `<p class="small">${T(`★ 抓到　★ 衝刺力剩 30 以上（剩 ${Math.round(cg.s.stam)}）　★ ${starRule(cg.lv)}`, `★ Catch　★ 30+ sprint power left (${Math.round(cg.s.stam)})　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}
            ${traceSvg()}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：極速研究站 →', 'Next: the speed lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindTap($('#run'), () => { cg.tapQ = true; });
      bindTap($('#tail'), () => { cg.tailQ = true; });
      bindHold($('#brake'), (on) => { cg.brake = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      panel.classList.remove('playing');
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'grip') {
        const g = rs.grip, busy = g.run && !g.run.end;
        body = `<div class="scenes" role="group" aria-label="${T('地面', 'Ground')}">${M.LAB_GROUNDS.map((x) => `<button type="button" data-gg="${x}" aria-pressed="${g.ground === x}" class="${(g.ok[x] || 0) >= M.bestSpeed(x) ? 'done' : ''}" ${busy ? 'disabled' : ''}><span class="big">${GROUND_TEXT[x].ico}</span><span>${L(GROUND_TEXT[x].name)}</span></button>`).join('')}</div>
          <div class="scenes four" role="group" aria-label="${T('進彎速度', 'Entry speed')}">${M.TURN_SPEEDS.map((v) => `<button type="button" data-gv="${v}" aria-pressed="${g.speed === v}" ${busy ? 'disabled' : ''}><span class="big">${v <= 6 ? '🐢' : v <= 9 ? '🐆' : v <= 12 ? '💨' : '🚀'}</span><span>${kmh(v)} km/h</span></button>`).join('')}</div>
          <div class="two-btn"><button class="cta small paw" id="gclaw" type="button" aria-pressed="${g.claws}" ${busy ? 'disabled' : ''}>🐾 ${g.claws ? T('爪子：伸出', 'Claws: out') : T('爪子：收起（假裝）', 'Claws: in (pretend)')}</button><button class="cta small" id="grun" type="button" ${busy ? 'disabled' : ''}>▶ ${T('跑一次', 'Run')}</button></div>
          ${gripMission() ? `<fieldset class="quiz"><legend><i>?</i>${T('哪一種地面，爪子完全沒有幫忙？', 'On which ground do claws not help at all?')}</legend><div class="three">${M.LAB_GROUNDS.map((x) => `<button type="button" data-gq1="${x}" class="${g.q1 === x ? (x === 'rock' ? 'right' : 'wrong') : ''}" ${g.q1 === 'rock' ? 'disabled' : ''}>${GROUND_TEXT[x].ico} ${L(GROUND_TEXT[x].name)}</button>`).join('')}</div></fieldset>` : ''}
          ${g.q1 === 'rock' ? `<fieldset class="quiz"><legend><i>?</i>${T('同一個彎，速度變兩倍，需要的側向力變幾倍？', 'Same bend, double the speed: how many times more sideways force?')}</legend><div class="two">${[[2, T('兩倍', 'Two times')], [4, T('四倍', 'Four times')]].map(([v, tx]) => `<button type="button" data-gq2="${v}" class="${g.q2 === v ? (v === 4 ? 'right' : 'wrong') : ''}" ${g.q2 === 4 ? 'disabled' : ''}>${tx}</button>`).join('')}</div></fieldset>` : ''}`;
      } else if (st === 'spin') {
        const sp = rs.spin, doneR = sp.round >= M.SPIN_TARGETS.length;
        body = doneR ? `<fieldset class="quiz"><legend><i>?</i>${T('在空中甩尾巴，青色的重心路線會轉彎嗎？', 'Swinging the tail in mid-air: does the cyan centre-of-mass path bend?')}</legend>${[[0, T('不會，只有身體轉向；落地後要靠腳爪抓地才能轉彎', 'No, only the body turns; the feet must grip the ground to change the path')], [1, T('會，重心路線跟著尾巴轉彎', 'Yes, the path bends along with the tail')]].map(([i, tx]) => `<button type="button" data-sq="${i}" class="${sp.quiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${sp.quiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>`
          : `<div class="pad det"><button class="pm hold" id="sup" type="button" ${sp.fly ? '' : 'disabled'} aria-label="${T('尾巴往上甩', 'Swing tail up')}"><span class="big">▲</span>${T('尾巴', 'Tail')}</button><button class="cta small" id="sjump" type="button" ${sp.fly ? 'disabled' : ''}>🦘 ${T(`跳！（${sp.round + 1}/3）`, `Jump! (${sp.round + 1}/3)`)}</button><button class="pm hold" id="sdown" type="button" ${sp.fly ? '' : 'disabled'} aria-label="${T('尾巴往下甩', 'Swing tail down')}"><span class="big">▼</span>${T('尾巴', 'Tail')}</button></div>`;
      } else if (st === 'spine') {
        const sp = rs.spine, both = sp.tried[1] && sp.tried[2];
        body = `<div class="two-btn"><button class="cta small" id="sp1" type="button">▶ ${T('跑三步（步頻 ×1）', 'Run 3 strides (rate ×1)')}</button><button class="cta small" id="sp2" type="button" ${sp.tried[1] ? '' : 'disabled'}>⏩ ${T('步頻 ×2', 'Rate ×2')}</button></div>
          ${both ? `<fieldset class="quiz"><legend><i>?</i>${T('步頻變兩倍，步幅（腳印的距離）會？', 'Double the stride rate: the stride length (footprint gap)…')}</legend><div class="two">${[[0, T('不變，是速度變兩倍', 'Stays the same; the speed doubles')], [1, T('也變兩倍', 'Doubles too')]].map(([i, tx]) => `<button type="button" data-pq="${i}" class="${sp.quiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${sp.quiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</div></fieldset>` : ''}`;
      } else if (st === 'falcon') {
        const fa = rs.falcon, flying = fa.f && !fa.res;
        body = `<div class="two-btn"><button class="cta small paw" id="fnose" type="button" aria-pressed="${fa.nose}">👃 ${fa.nose ? T('鼻孔小錐子：有', 'Nostril cones: on') : T('鼻孔小錐子：沒有', 'Nostril cones: off')}</button><button class="cta small paw" id="flid" type="button" aria-pressed="${fa.lid}">👁 ${fa.lid ? T('第三眼瞼：蓋上', 'Third eyelid: on') : T('第三眼瞼：打開', 'Third eyelid: off')}</button></div>
          ${flying ? `<button class="cta hold climb" id="ftuck" type="button">💧 ${T('按住：收翅俯衝', 'Hold: tuck and dive')}</button>` : `<button class="cta next" id="fstart" type="button">🦅 ${fa.res ? T('再俯衝一次', 'Dive again') : T('開始俯衝', 'Start the dive')}</button>`}`;
      } else if (st === 'sail') {
        const sa = rs.sail;
        body = sa.phase === 'quiz' ? `<fieldset class="quiz"><legend><i>?</i>${T('常聽說旗魚能游 110 km/h，研究怎麼說？', 'Sailfish are often said to swim at 110 km/h. What does research say?')}</legend>${[[0, T('估計最快大約 30 km/h；游太快會冒出傷鰭的氣泡', 'About 30 km/h at most; faster swimming makes fin-damaging bubbles')], [1, T('真的有 110 km/h，在氣泡裡游得更快', 'Really 110 km/h, swimming faster inside bubbles')]].map(([i, tx]) => `<button type="button" data-aq="${i}" class="${sa.quiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${sa.quiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>`
          : `<div class="two-btn"><button class="cta small paw" id="asail" type="button" aria-pressed="${sa.up}">🐟 ${sa.up ? T('背鰭：豎起來', 'Sail: up') : T('背鰭：收起來', 'Sail: down')}</button>${sa.phase === 'dash' ? `<button class="cta hold small" id="adash" type="button">💨 ${T('按住：衝！', 'Hold: dash!')}</button>` : sa.phase === 'school' ? `<button class="cta small" id="aslash" type="button">🗡 ${T('揮尖嘴', 'Slash')}</button>` : `<button class="cta small next" id="astart" type="button">▶ ${sa.phase === 'late' ? T('再一次', 'Again') : T('開始', 'Start')}</button>`}</div>`;
      } else {
        const d = rs.drag, all = dragAllTested();
        body = `<div class="scenes" role="group" aria-label="${T('形狀', 'Shapes')}">${M.SHAPES.map((s) => `<button type="button" data-shape="${s.id}" aria-pressed="${d.sel === s.id}" class="${d.tested[s.id] ? 'done' : ''}"><span class="big">${SHAPE_TEXT[s.id].ico}</span><span>${L(SHAPE_TEXT[s.id].name)}</span></button>`).join('')}</div>
          ${all && d.m < M.MATCH.length ? `<fieldset class="quiz"><legend><i>${d.m + 1}</i>${MATCH_TEXT[M.MATCH[d.m].id].ico} ${L(MATCH_TEXT[M.MATCH[d.m].id].q)}</legend><div class="three">${Object.entries(ANIMALS).map(([id, a]) => `<button type="button" data-ani="${id}" class="${d.pick === id ? 'wrong' : ''}">${a[0]} ${lang ? a[2] : a[1]}</button>`).join('')}</div></fieldset>` : ''}`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('grip') ? 'done' : ''}">${T('三種地面，找出轉得過彎的最快速度', 'Find the fastest cornering speed on three grounds')}</li>
          <li class="${done('spin') ? 'done' : ''}">${T('在空中甩尾巴，三次都朝對方向落地', 'Swing the tail mid-air and land facing right 3 times')}</li>
          <li class="${done('spine') ? 'done' : ''}">${T('比一比彈簧背和硬背的步幅', 'Compare strides of a springy and a stiff back')}</li>
          <li class="${done('falcon') ? 'done' : ''}">${T('遊隼俯衝超過 250 km/h 抓到鴿子', 'Dive at 250+ km/h and catch the pigeon')}</li>
          <li class="${done('sail') ? 'done' : ''}">${T('旗魚收鰭衝刺、豎鰭揮嘴', 'Sailfish: dash with the sail down, slash with it up')}</li>
          <li class="${done('drag') ? 'done' : ''}">${T('風洞比阻力，配對三位冠軍', 'Test drag and match the three champions')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`六站都完成了！你是<b>極速博士</b>。<a href="${C.podcast.url}">聽 ${C.podcast.ep}</a> 聽更多極速動物的祕密。`, `All six stations done! You are a <b>speed doctor</b>. <a href="${C.podcast.url}">Listen to ${C.podcast.ep}</a> for more speed secrets.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-gg]').forEach((b) => { b.onclick = () => { rs.grip.ground = b.dataset.gg; rs.grip.run = null; pop(560, 0.06); renderPanel(); }; });
      panel.querySelectorAll('[data-gv]').forEach((b) => { b.onclick = () => { rs.grip.speed = +b.dataset.gv; rs.grip.run = null; pop(560, 0.06); renderPanel(); }; });
      panel.querySelectorAll('[data-gq1]').forEach((b) => { b.onclick = () => gripQuiz(1, b.dataset.gq1); });
      panel.querySelectorAll('[data-gq2]').forEach((b) => { b.onclick = () => gripQuiz(2, +b.dataset.gq2); });
      panel.querySelectorAll('[data-sq]').forEach((b) => { b.onclick = () => spinQuiz(+b.dataset.sq); });
      panel.querySelectorAll('[data-pq]').forEach((b) => { b.onclick = () => spineQuiz(+b.dataset.pq); });
      panel.querySelectorAll('[data-aq]').forEach((b) => { b.onclick = () => sailQuiz(+b.dataset.aq); });
      panel.querySelectorAll('[data-shape]').forEach((b) => { b.onclick = () => dragTest(b.dataset.shape); });
      panel.querySelectorAll('[data-ani]').forEach((b) => { b.onclick = () => dragPick(b.dataset.ani); });
      $('#gclaw')?.addEventListener('click', () => { rs.grip.claws = !rs.grip.claws; rs.grip.run = null; pop(600, 0.06); renderPanel(); });
      $('#grun')?.addEventListener('click', gripRun);
      $('#sjump')?.addEventListener('click', spinJump);
      bindHold($('#sup'), (on) => { rs.spin.up = on; });
      bindHold($('#sdown'), (on) => { rs.spin.down = on; });
      $('#sp1')?.addEventListener('click', () => spineRun(1));
      $('#sp2')?.addEventListener('click', () => spineRun(2));
      $('#fnose')?.addEventListener('click', () => { rs.falcon.nose = !rs.falcon.nose; pop(600, 0.06); renderPanel(); });
      $('#flid')?.addEventListener('click', () => { rs.falcon.lid = !rs.falcon.lid; pop(600, 0.06); renderPanel(); });
      $('#fstart')?.addEventListener('click', falconStart);
      bindHold($('#ftuck'), (on) => { rs.falcon.tuck = on; });
      $('#asail')?.addEventListener('click', sailToggle);
      $('#astart')?.addEventListener('click', sailStart);
      $('#aslash')?.addEventListener('click', sailSlash);
      bindHold($('#adash'), (on) => { rs.sail.push = on; });
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 按住型的按鈕。 */
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { if (!el.classList.contains('down')) return; set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (el.disabled) return; set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  /** 一按就算（按下去的那一刻，不等放開）。 */
  function bindTap(el, fire) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { if (el.disabled) return; ac(); e.preventDefault(); fire(); el.classList.add('down'); setTimeout(() => el.classList.remove('down'), 110); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (el.disabled) return; fire(); } });
  }
  let gameKey = '', labKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, up = upcomingLimit();
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    set('#m-v', `${kmh(s.v)} km/h`, up && s.v > up.lim + 0.3 ? 'hot' : '');
    set('#m-s', `${Math.round(s.stam)}`, s.stam < 25 ? 'hot' : s.stam > 60 ? 'ok' : '');
    set('#m-d', `${Math.max(0, s.g.s - s.s).toFixed(1)} m`, 'goal');
    set('#m-p', `${s.perfect} / ${s.strides}`, s.strides && s.perfect / s.strides >= 0.6 ? 'ok' : '');
    const run = $('#run'); if (run) run.classList.toggle('alert', s.started && !s.brake && s.ph >= M.PERFECT[0] && s.ph <= M.PERFECT[1]);
    const br = $('#brake'); if (br) br.classList.toggle('alert', !!(up && s.v > up.lim + 0.3 && !cg.brake && !cg.kBrake));
    const tl = $('#tail'); if (tl) { const a = M.arcAt(s, s.s) || (up && up.dist < 10 ? up.a : null); tl.classList.toggle('alert', !!(a && a.tight && !a.tail && s.tailCd <= 0)); tl.classList.toggle('idle', s.tailCd > 0); }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[lvNow().id].name)}：速度 ${kmh(s.v)} km/h，離獵物 ${Math.max(0, s.g.s - s.s).toFixed(0)} 公尺，衝刺力 ${Math.round(s.stam)}。`, `${L(LEVEL_TEXT[lvNow().id].name)}: speed ${kmh(s.v)} km/h, ${Math.max(0, s.g.s - s.s).toFixed(0)} m to the prey, sprint power ${Math.round(s.stam)}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`極速研究站：${L(ST_TEXT[rs.st].name)}`, `Speed lab: ${L(ST_TEXT[rs.st].name)}`));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('極速奧運會', 'The speed Olympics')}</p>
          <h1>${T('獵豹<em>追擊</em>：極速奧運會', 'Cheetah <em>chase</em>: the speed Olympics')}</h1>
          <p class="sub">${T('當一隻獵豹追瞪羚：脊椎像彈簧、爪子像釘鞋、急轉彎先煞車、甩尾巴轉身！', 'Be a cheetah chasing a gazelle: a spring for a spine, spikes for claws, brake before sharp turns and flick your tail!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🐆 ${T('獵豹追擊', 'Cheetah chase')}<small>${T('節奏、煞車、甩尾、抓地', 'Rhythm, brakes, tail, grip')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('極速研究站', 'Speed lab')}<small>${T('爪子、尾巴、脊椎、遊隼、旗魚、阻力', 'Claws, tail, spine, falcon, sailfish, drag')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，動物畫得比較大', 'Illustration: animals drawn larger')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('三位極速冠軍的物理祕密', 'The physics secrets of three speed champions')}</h2>
          <div class="steps">
            <article><div class="ico">🐆</div><h3>${T('獵豹：彈簧、釘鞋、方向舵', 'Cheetah: spring, spikes, rudder')}</h3><p>${T('<b>脊椎像彈簧</b>讓步幅變大；收不起來的<b>爪子像釘鞋</b>抓地；轉彎要的力跟<b>速度²</b>成正比，所以先煞車；<b>尾巴</b>甩動幫身體轉向。', 'A <b>spring-like spine</b> lengthens each stride; <b>claws that never fully retract</b> grip like spikes; the force a turn needs grows with <b>speed²</b>, so it brakes first; the <b>tail</b> swings to help the body turn.')}</p></article>
            <article><div class="ico">🦅</div><h3>${T('遊隼：水滴、鼻錐、護目鏡', 'Falcon: teardrop, nose cones, goggles')}</h3><p>${T('收起翅膀變成<b>水滴形</b>，俯衝超過 320 km/h；鼻孔裡的<b>小錐子</b>被認為能讓空氣慢下來；<b>第三眼瞼</b>保護眼睛。', 'Tucked into a <b>teardrop</b>, it dives at over 320 km/h; <b>cones in its nostrils</b> are thought to slow the air; a <b>third eyelid</b> protects its eyes.')}</p></article>
            <article><div class="ico">🐟</div><h3>${T('旗魚：收鰭變魚雷', 'Sailfish: fold the fin, become a torpedo')}</h3><p>${T('衝刺時<b>收起背鰭</b>減少阻力，打獵時再豎起來。水比空氣重很多，研究估計旗魚最快大約 <b>30 km/h</b>，不是常聽到的 110 km/h。', 'It <b>folds its sail</b> to cut drag when dashing and raises it to hunt. Water is far denser than air, and research estimates its top speed at about <b>30 km/h</b>, not the often-quoted 110 km/h.')}</p></article>
          </div>
          <p class="more">${T('獵豹是需要保護的野生動物（易危）。在野外看到大型貓科動物要保持距離，不要靠近、不要餵食。', 'Cheetahs are vulnerable wild animals that need protection. If you ever see a big cat in the wild, keep your distance and never approach or feed it.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：披著毛皮的法拉利、鼻孔裡藏著噴射機科技的遊隼、會變形的旗魚，誰才是地表最強的速度冠軍？', 'This experiment game goes with this episode of Science Good Listen: a furry Ferrari, a falcon with jet-engine tech in its nostrils and a shape-shifting sailfish. Who is the real speed champion?')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的天空冰原島聽故事', 'Listen on Sky and Ice Island')}</a></div></div>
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
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play' && !cg.demo && !cg.auto) { e.preventDefault(); cg.tapQ = true; }
        return;
      }
      const r = canvas.getBoundingClientRect(), px = (e.clientX - r.left - vx) / vs;
      if (rs.st === 'grip' && !(rs.grip.run && !rs.grip.run.end)) gripRun();
      else if (rs.st === 'spin' && !rs.spin.fly && rs.spin.round < M.SPIN_TARGETS.length) spinJump();
      else if (rs.st === 'drag') { const i = Math.floor(px / (NV() / 3)); if (M.SHAPES[i]) dragTest(M.SHAPES[i].id); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵 跑、↓ 煞車、↑ 甩尾
  const K_RUN = [' ', 'Enter'], K_BRAKE = ['ArrowDown', 's', 'S'], K_TAIL = ['ArrowUp', 'w', 'W', 't', 'T'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .two-btn button, .det, #go, #demo, #retry, #nextlv, #next')) return;
    if (tab !== 'game') return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      const isRun = K_RUN.includes(e.key) && (onBody || t.id === 'run');
      if (isRun || K_BRAKE.includes(e.key) || K_TAIL.includes(e.key)) e.preventDefault();
      if (isRun && !e.repeat) cg.tapQ = true;
      else if (K_BRAKE.includes(e.key) && usesBrake(cg.lv)) cg.kBrake = true;
      else if (K_TAIL.includes(e.key) && usesTail(cg.lv) && !e.repeat) cg.tailQ = true;
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (K_BRAKE.includes(e.key)) cg.kBrake = false; });
  window.addEventListener('blur', () => { cg.kBrake = cg.brake = false; rs.spin.up = rs.spin.down = false; rs.falcon.tuck = false; rs.sail.push = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { stepGame(dt); drawGame(dt); }
    else {
      stepParts(dt); if (rs.st === 'spin') spinStep(dt); if (rs.st === 'falcon') falconStepUI(dt); if (rs.st === 'sail') sailStepUI(dt);
      fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      ({ grip: drawGrip, spin: drawSpin, spine: drawSpineLab, falcon: drawFalcon, sail: drawSail, drag: drawDrag })[rs.st](dt);
      screen(); if (rs.st !== 'sail') drawParts(false); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__claw = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, gripRun, gripQuiz, spinJump, spinQuiz, spineRun, spineQuiz, falconStart, sailStart, sailToggle, sailSlash, sailQuiz, dragTest, dragPick, labCard,
    play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) { cg.lv = i; for (let j = 0; j <= i; j++) autoUnlocked.add(j); } resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
