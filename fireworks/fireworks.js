'use strict';
// 煙火師的化學密碼——把金屬星火球裝進煙火彈、點引信、抓時機炸開（煙火師挑戰），
// 再分辨生活裡的變化是換衣服還是變成別人（變身偵探）。規則和數字來自 fireworks-model.js。
(() => {
  const C = window.CONFIG, M = window.FireworksModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'show';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：煙火師挑戰 ----------
  const ELT = {
    sr: { name: ['鍶', 'Strontium'] },
    na: { name: ['鈉', 'Sodium'] },
    ba: { name: ['鋇', 'Barium'] },
    cu: { name: ['銅', 'Copper'] },
  };
  const CNAME = { red: ['紅色', 'red'], yellow: ['黃色', 'yellow'], green: ['綠色', 'green'], blue: ['藍色', 'blue'], purple: ['紫色', 'purple'] };
  const wantName = (want) => want.map((c) => L(CNAME[c])).join(T('＋', ' + '));
  const LEVEL_TEXT = {
    red: { ico: '🔴', name: ['第一發：紅色', 'First shot: red'], short: ['紅色', 'Red'] },
    two: { ico: '🟢', name: ['綠加藍', 'Green and blue'], short: ['綠加藍', 'Two'] },
    purple: { ico: '🟣', name: ['神祕紫色', 'Mystery purple'], short: ['紫色', 'Purple'] },
    combo: { ico: '⏱️', name: ['三連發', 'Triple shot'], short: ['三連發', 'Triple'] },
    nye: { ico: '🏙️', name: ['跨年大秀', "New Year's Eve show"], short: ['跨年', 'New Year'] },
  };
  const READY = {
    red: ['觀眾想看<b>紅色</b>煙火！紅色的祕密是金屬<b>「鍶」</b>。把兩組鍶星火球裝進煙火彈，再按<b>🎆 開始表演</b>。', 'The crowd wants a <b>red</b> firework! The secret of red is the metal <b>strontium</b>. Load two sets of strontium stars into the shell, then press <b>🎆 Start the show</b>.'],
    two: ['這次要<b>綠色和藍色</b>一起出現！綠色是<b>鋇</b>、藍色是<b>銅</b>。小心，上面有<b>雲</b>，炸進雲裡就看不到了。', 'This time <b>green and blue</b> together! Green is <b>barium</b> and blue is <b>copper</b>. Careful: there are <b>clouds</b> up high, and a burst inside them can’t be seen.'],
    purple: ['觀眾要<b>神祕紫色</b>，可是沒有一種金屬會直接變紫！想一想：<b>紅＋藍＝？</b>', 'The crowd wants <b>mystery purple</b>, but no single metal glows purple! Think: <b>red + blue = ?</b>'],
    combo: ['<b>三連發！</b>三個訂單，每個炸開區高度都不一樣，<b>50 秒</b>內放完。手要快！', '<b>Triple shot!</b> Three orders, each with its own burst zone, in <b>50 seconds</b>. Be quick!'],
    nye: ['<b>跨年大秀！</b>像台北 101 的跨年煙火，一發接一發。四個訂單、<b>70 秒</b>，準備倒數！', "<b>New Year's Eve show!</b> Like the fireworks on Taipei 101, one after another. Four orders in <b>70 seconds</b>. Get ready to count down!"],
  };
  const FAIL = {
    low: ['<b>太低就炸開了！</b>火花差點掉到觀眾頭上，大家嚇一跳。', '<b>It burst too low!</b> Sparks nearly rained on the crowd and everyone jumped.'],
    high: ['<b>炸進雲裡了！</b>大家只看到一片亮亮的雲，看不到顏色。', '<b>It burst inside the clouds!</b> All anyone saw was a glowing cloud, with no colours.'],
    color: ['<b>顏色不對！</b>觀眾點的不是這個顏色。每一種金屬原子只會放出自己的顏色。', '<b>Wrong colour!</b> That is not what the crowd ordered. Each kind of metal atom gives off only its own colour.'],
    sodium: ['<b>鈉太搶戲了！</b>鈉的黃光太亮，把別的顏色都蓋掉，整個變成黃色。', '<b>Sodium stole the show!</b> Its yellow light is so bright that it drowned out every other colour.'],
    dud: ['<b>啞彈！</b>煙火彈一直沒炸開，「咚」一聲掉回地上冒煙。', '<b>A dud!</b> The shell never burst and fell back to the ground with a thud and a puff of smoke.'],
    slow: ['<b>時間到了！</b>觀眾等太久，都跑去買雞排了。', '<b>Time’s up!</b> The crowd waited so long they all went off to buy snacks.'],
  };
  const FIX = {
    low: ['改進：等煙火彈飛進<b>金色的炸開區</b>，再按「炸開！」。', 'Fix: wait until the shell is inside the <b>golden burst zone</b>, then press “Burst!”.'],
    high: ['改進：它還在往上飛、<b>剛進炸開區</b>就按；錯過了，也可以等它掉下來再經過炸開區時按。', 'Fix: press as soon as it <b>enters the burst zone</b> on the way up. If you miss, press as it falls back through the zone.'],
    color: ['改進：看左上角的訂單。<b>鍶＝紅、鈉＝黃、鋇＝綠、銅＝藍</b>。', 'Fix: check the order at the top left. <b>Strontium = red, sodium = yellow, barium = green, copper = blue</b>.'],
    sodium: ['改進：除了要黃色，<b>不要放鈉</b>。', 'Fix: unless you want yellow, <b>leave out the sodium</b>.'],
    dud: ['改進：煙火彈<b>掉下來之前</b>一定要按「炸開！」。', 'Fix: always press “Burst!” <b>before it falls back down</b>.'],
    slow: ['改進：先想好每個顏色要用哪種金屬，<b>裝好就點火</b>。', 'Fix: decide which metal each colour needs first, then <b>light it as soon as it is loaded</b>.'],
  };
  const CLEAR = {
    red: ['<b>好漂亮的紅色！</b>煙火燒起來好熱，鍶原子變得好興奮，把多出來的能量變成<b>紅光</b>放出來。', '<b>What a beautiful red!</b> The burning firework is so hot that the strontium atoms get excited, and they give off the extra energy as <b>red light</b>.'],
    two: ['<b>綠和藍都出來了！</b>不同的金屬，放在同一顆煙火彈裡，就會各自發出自己的顏色。', '<b>Green and blue together!</b> Put different metals in the same shell and each gives off its own colour.'],
    purple: ['<b>神祕紫色成功！</b>紫色是用紅色的<b>鍶</b>加藍色的<b>銅</b>混出來的，就像調顏料一樣。', '<b>Mystery purple done!</b> Purple is mixed from red <b>strontium</b> and blue <b>copper</b>, just like mixing paint.'],
    combo: ['<b>三連發全中！</b>你已經是真正的煙火師了。最後一關：跨年大秀！', '<b>All three hit!</b> You are a real firework maker now. Last level: the New Year’s Eve show!'],
    nye: ['<b>新年快樂！</b>2004 年底台北 101 開幕，第一次在大樓上放跨年煙火，後來變成每年的跨年大秀。', '<b>Happy New Year!</b> When Taipei 101 opened at the end of 2004, it set off its first New Year’s Eve fireworks from the building, and the show became a yearly tradition.'],
  };
  const REC = {
    red: { ico: '🔴', tag: 'Sr', name: ['紅色的鍶', 'Red strontium'], text: ['煙火裡的金屬原子被加熱，會變得好興奮，再把多出來的能量變成光。每種金屬的光都有自己的顏色：鍶是紅色。', 'Heated metal atoms in a firework get excited and give off the extra energy as light. Each metal has its own colour: strontium is red.'], how: ['過第 1 關', 'Clear level 1'] },
    oops: { ico: '💨', tag: ['啞彈', 'Dud'], name: ['第一次失敗', 'First failure'], text: ['煙火師也會失敗！專業煙火彈的延時引信要算得剛剛好，太早炸開會傷到地上的人，所以放煙火的人都離得遠遠的。', 'Firework makers fail too! A real shell’s time-delay fuse has to be just right, because a burst too close to the ground can hurt people, so the crew stays far away.'], how: ['失敗一次', 'Fail once'] },
    purple: { ico: '🟣', tag: 'Sr + Cu', name: ['紫色調色盤', 'The purple palette'], text: ['紫色要把鍶和銅放在一起。藍色是最難做的煙火顏色，因為銅太熱就不藍了，所以紫色和藍色的煙火特別珍貴。', 'Purple needs strontium and copper together. Blue is the hardest firework colour because copper stops glowing blue when it gets too hot, so blue and purple fireworks are special.'], how: ['過第 3 關', 'Clear level 3'] },
    nye: { ico: '🏙️', tag: '2004/12/31', name: ['台北 101 跨年煙火', "Taipei 101's New Year fireworks"], text: ['2004 年 12 月 31 日，台北 101 開幕那天第一次在大樓上放跨年煙火，只有大約 35 秒。後來每年跨年都有，越放越久。', 'On 31 December 2004, the day Taipei 101 opened, fireworks were set off from the tower for the first time. The show lasted only about 35 seconds, and it has returned every New Year’s Eve since, growing longer.'], how: ['過第 5 關', 'Clear level 5'] },
  };
  const REC_IDS = ['red', 'oops', 'purple', 'nye'];

  // ---------- 文字：變身偵探 ----------
  const CH = {
    ice: { a: '🧊', b: '💧', name: ['冰塊融化成水', 'Ice melts into water'], eq: ['4 H₂O（冰）→ 4 H₂O（水）', '4 H₂O (ice) → 4 H₂O (water)'], why: ['冰和水都是<b>水分子 H₂O</b>，只是從排排站變成到處溜。放回冷凍庫又能變回冰。', 'Ice and water are both <b>H₂O</b>. The molecules just go from standing in rows to sliding around. Back in the freezer it turns into ice again.'] },
    steam: { a: '💧', b: '♨️', name: ['水煮開變成水蒸氣', 'Boiling water turns to steam'], eq: ['4 H₂O（水）→ 4 H₂O（水蒸氣）', '4 H₂O (water) → 4 H₂O (steam)'], why: ['水蒸氣還是 <b>H₂O</b>，分子只是跑得更快、離得更遠。冒白白的氣不代表變成別人喔！碰到冷鍋蓋又會變回水滴。', 'Steam is still <b>H₂O</b>; the molecules just move faster and spread out. Puffing white steam does not mean it became something new! On a cold lid it turns back into drops.'] },
    paper: { a: '📄', b: '📃📃', name: ['把紙撕成兩半', 'Tearing paper in half'], eq: ['紙 → 紙＋紙', 'paper → paper + paper'], why: ['每一小片都還是紙，紙的分子一個都沒變，只是<b>分成兩堆</b>。', 'Each piece is still paper. Not one paper molecule changed; they were just <b>split into two piles</b>.'] },
    choco: { a: '🍫', b: '🥣', name: ['巧克力融化', 'Chocolate melts'], eq: ['巧克力（固體）→ 巧克力（液體）', 'chocolate (solid) → chocolate (liquid)'], why: ['融化的巧克力還是巧克力，放涼又會變硬，只是換了一件<b>「液體」的衣服</b>。', 'Melted chocolate is still chocolate, and it sets again when it cools. It just put on a <b>“liquid” outfit</b>.'] },
    clay: { a: '🟤', b: '🦕', name: ['黏土捏成恐龍', 'Shaping clay into a dinosaur'], eq: ['一團黏土 → 恐龍形狀的黏土', 'a lump of clay → a dinosaur of clay'], why: ['形狀變了，可是<b>還是同一團黏土</b>，壓扁又能捏回原來的樣子。', 'The shape changed, but it is <b>still the same clay</b>. Squash it and you can shape it again.'] },
    can: { a: '🥫', b: '🥫', squash: true, name: ['把鋁罐踩扁', 'Crushing an aluminium can'], eq: ['8 Al → 8 Al', '8 Al → 8 Al'], why: ['罐子扁了，還是一樣的<b>鋁原子</b>，只是被擠在一起，所以可以回收再做新罐子。', 'The can is flat but it is the same <b>aluminium atoms</b>, just squeezed together. That is why it can be recycled into a new can.'] },
    juice: { a: '🧃', b: '🧊', name: ['果汁冰成冰塊', 'Juice freezes'], eq: ['果汁（液體）→ 果汁冰（固體）', 'juice (liquid) → frozen juice (solid)'], why: ['冷凍讓分子<b>排整齊、不亂跑</b>，放著又會融化回果汁。', 'Freezing makes the molecules <b>line up and stay put</b>. Leave it out and it melts back into juice.'] },
    wood: { a: '🪵', b: '⬛', name: ['木頭燒成黑炭', 'Wood burns to charcoal'], eq: ['C + C + O₂ + O₂ → CO₂ + CO₂', 'C + C + O₂ + O₂ → CO₂ + CO₂'], why: ['木頭裡的碳和空氣裡的氧<b>手牽手</b>，變成二氧化碳飛走，剩下黑黑的炭和灰。<b>變不回木頭了！</b>', 'Carbon in the wood <b>joins hands</b> with oxygen from the air and flies off as carbon dioxide, leaving black charcoal and ash. <b>It can’t turn back into wood!</b>'] },
    rust: { a: '🔩', b: '🔩', rusty: true, name: ['鐵釘生鏽', 'An iron nail rusts'], eq: ['4 Fe + 3 O₂ → 2 Fe₂O₃（鐵鏽）', '4 Fe + 3 O₂ → 2 Fe₂O₃ (rust)'], why: ['鐵和空氣裡的氧（還有水氣）結合，變成紅褐色、鬆鬆的<b>鐵鏽</b>，是一種新的東西。', 'Iron joins with oxygen from the air (and moisture) and becomes crumbly red-brown <b>rust</b>, a brand-new substance.'] },
    cake: { a: '🥣', b: '🍰', name: ['麵糊烤成蛋糕', 'Batter bakes into cake'], eq: ['2 NaHCO₃ → Na₂CO₃ + H₂O + CO₂', '2 NaHCO₃ → Na₂CO₃ + H₂O + CO₂'], why: ['麵糊裡的小蘇打受熱，變出<b>二氧化碳泡泡</b>，把蛋糕撐得鬆鬆軟軟。烤好的蛋糕變不回麵糊！', 'Baking soda in the batter heats up and makes <b>carbon dioxide bubbles</b> that puff the cake up. A baked cake can’t turn back into batter!'] },
    egg: { a: '🥚', b: '🍳', name: ['煎荷包蛋', 'Frying an egg'], eq: ['蛋白質長鏈 → 黏在一起的新結構（示意）', 'protein chains → a new tangled structure (simplified)'], why: ['加熱讓蛋白質的長鏈打開、<b>互相黏在一起</b>，透明的蛋白變白、變硬，變不回生蛋。', 'Heat makes the long protein chains unfold and <b>stick to each other</b>. The clear egg white turns white and firm and can’t go back to raw.'] },
    soda: { a: '🧪', b: '🫧', name: ['小蘇打加醋冒泡泡', 'Baking soda plus vinegar fizzes'], eq: ['H⁺ + HCO₃⁻ → H₂O + CO₂', 'H⁺ + HCO₃⁻ → H₂O + CO₂'], why: ['醋和小蘇打一碰面，原子<b>重新組合</b>，變出新的二氧化碳氣泡。', 'When vinegar meets baking soda, the atoms <b>rearrange</b> and make new carbon dioxide bubbles.'] },
    firework: { a: '🧨', b: '🎆', name: ['煙火爆炸', 'A firework explodes'], eq: ['火藥＋氧 → 新的氣體＋熱＋光（示意）', 'powder + oxygen → new gases + heat + light (simplified)'], why: ['火藥燒起來，原子<b>重新組合</b>成新的氣體，還放出熱和光。燒過的煙火不能再放一次。', 'The powder burns and its atoms <b>rearrange</b> into new gases, giving off heat and light. A firework can’t be set off twice.'] },
    engine: { a: '⛽', b: '🚗', name: ['汽車引擎燒汽油', 'A car engine burns fuel'], eq: ['CH₄ + 2 O₂ → CO₂ + 2 H₂O（用最簡單的燃料示意）', 'CH₄ + 2 O₂ → CO₂ + 2 H₂O (simplest fuel)'], why: ['燃料和氧氣在引擎裡燒起來，<b>變成二氧化碳和水</b>，放出的能量推著汽車跑。', 'Fuel and oxygen burn in the engine and <b>become carbon dioxide and water</b>, and the energy pushes the car along.'] },
    digest: { a: '🍙', b: '🏃', name: ['吃飯消化變力氣', 'Digesting rice for energy'], eq: ['澱粉＋水 → 小小的糖（示意）', 'starch + water → small sugars (simplified)'], why: ['肚子裡的消化液把飯裡的澱粉<b>切成小小的糖</b>，身體再用它變出力氣。', 'Digestive juices <b>chop the starch</b> in rice into small sugars, and your body turns them into energy.'] },
    seed: { a: '🌱', b: '🌳', name: ['種子長成大樹', 'A seed grows into a tree'], eq: ['CO₂ + H₂O → CH₂O（糖）+ O₂', 'CO₂ + H₂O → CH₂O (sugar) + O₂'], why: ['植物用陽光，把二氧化碳和水<b>組合成糖</b>，一點一點長成大樹，還放出氧氣。長大也是化學變化！', 'Using sunlight, plants <b>build sugar</b> from carbon dioxide and water, growing bit by bit into a tree and giving off oxygen. Growing is a chemical change too!'] },
  };
  const CASE_TEXT = {
    rookie: { ico: '🔍', name: ['新手偵探', 'Rookie detective'], short: ['新手', 'Rookie'] },
    quick: { ico: '⏱️', name: ['快手偵探', 'Speedy detective'], short: ['快手', 'Speedy'] },
    boss: { ico: '🕵️', name: ['大魔王案件', 'The boss case'], short: ['大魔王', 'Boss'] },
  };
  const SIDE = { phys: { ico: '👕', name: ['換衣服', 'New clothes'], sci: ['物理變化', 'Physical change'] }, chem: { ico: '🦸', name: ['變成別人', 'Someone new'], sci: ['化學變化', 'Chemical change'] } };
  const ATOM_COL = { H: '#f4f6f8', O: '#ff5a4f', C: '#4a4f5c', Fe: '#d9822b', Al: '#b8c4d0', Si: '#d8b878', N: '#5b86ff', Na: '#b48cff' };
  const VALENCE = { C: 4, Si: 4, N: 3, O: 2, Fe: 3, Al: 3, Na: 1, H: 1 };

  // ---------- 狀態 ----------
  let records = load('kidsci-fireworks-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-fireworks-levels', {}); if (typeof cleared !== 'object' || !cleared || Array.isArray(cleared)) cleared = {};
  let seen = load('kidsci-fireworks-seen', []).filter((k) => ELT[k]);
  let cases = load('kidsci-fireworks-cases', {}); if (typeof cases !== 'object' || !cases || Array.isArray(cases)) cases = {};
  const isCleared = (i) => cleared[i] > 0;
  const unlockedLevel = () => { let i = 0; while (i < M.LEVELS.length - 1 && isCleared(i)) i++; return i; };
  const unlockedCase = () => { let i = 0; while (i < M.CASES.length - 1 && cases[M.CASES[i].id] !== undefined) i++; return i; };
  const fw = { lv: 0, stage: 'ready', oi: 0, slots: [], energy: 0, was: false, held: { btn: false, cv: false, key: false }, t: 0, h: 0, x: 0, result: null, perfect: false, perfects: 0, endT: 0, left: 0, tries: 1, fails: 0, demo: false, auto: false, demoT: 0, note: '', noteT: 0, info: null, fresh: null, showRec: null, stars: 0, best: false };
  const det = { ci: 0, stage: 'intro', deck: [], k: 0, hearts: M.HEARTS, combo: 0, maxCombo: 0, score: 0, left: 0, pick: null, ok: null, timeout: false, cardX: 0, drag: null, at: 0, best: false, last: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); fw.fresh = id; save('kidsci-fireworks-records', records);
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
  // 煙火專用的聲音：發射的「咚」、往上飛的哨音、炸開後劈哩啪啦、點火的嘶嘶聲
  function thump() { tone('sine', 150, 48, 0.32, 0.5); burst('lowpass', 700, 90, 0.35, 0.45); }
  function whistle(dur) { tone('sine', 620, 1500, dur, 0.035); }
  function crackle(n = 10, from = 0.35) { for (let i = 0; i < n; i++) burst('highpass', 4200, 3000, 0.04, 0.05 + Math.random() * 0.05, from + Math.random() * 1.1, 1.2); }
  function hiss() { burst('highpass', 3600, 2600, 0.12, 0.04); }
  function cheer() { burst('bandpass', 1300, 900, 1.4, 0.14, 0.1, 0.5); burst('bandpass', 2200, 1700, 1.1, 0.08, 0.2, 0.6); }
  function aww() { tone('triangle', 260, 150, 0.6, 0.12); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  // 煙火師挑戰：高度 h 往上是正的，畫的時候用 -h；地平線（河面）在 0
  const VIEW = { show: { x0: -300, x1: 300, y0: -545, y1: 125 }, det: { x0: -330, x1: 330, y0: -250, y1: 255 } };
  const view = { ...VIEW.show };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wy = (py) => (py - cam.oy) / cam.s;
  const wx = (px) => (px - cam.ox) / cam.s;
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
  const STARS = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random() * 0.6, r: rnd(0.5, 1.6), w: rnd(6.28) }));
  function sky(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function stars(alpha) {
    screen();
    for (const s of STARS) { ctx.globalAlpha = alpha * (0.4 + 0.6 * Math.abs(Math.sin(time * 1.2 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }

  // ---------- 粒子：星火、火花、煙、彩帶、閃光 ----------
  const parts = [];
  function puff(p) { if (parts.length < 900) parts.push({ rot: rnd(6.28), vr: rnd(-6, 6), r: 3, ...p, max: p.life }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'star') { const k = 1 - dt * 1.25; p.vx *= k; p.vy = p.vy * k + (p.g ?? 46) * dt; }
      else if (p.kind === 'smoke') { p.vy -= 12 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 14; }
      else if (p.kind === 'spark') p.vy += 160 * dt;
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'flash') p.r += dt * 520;
    }
  }
  function drawParts(k = 1) {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = k;
      if (p.kind === 'star') {
        const tw = a < 0.35 ? (Math.sin(time * 40 + p.rot * 10) > 0 ? 1 : 0.25) : 1;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, a * 1.6) * tw * k;
        ctx.strokeStyle = p.col; ctx.lineWidth = p.r; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.09, p.y - p.vy * 0.09); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.45, 0, 7); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      } else if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '150,146,170'},${0.4 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,214,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2) * k; ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'flash') { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(255,255,255,${0.75 * a})`); g.addColorStop(0.35, hexA(p.col, 0.35 * a)); g.addColorStop(1, hexA(p.col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
    }
    ctx.globalAlpha = 1;
  }
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
  /** 一朵煙火：colors 是顏色名稱，size 1 是正常大小。 */
  function bloom(x, y, colors, size = 1, g = 46) {
    const n = Math.round(96 * size), cols = colors.map((c) => M.HEX[c]);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(-0.04, 0.04), v = (185 + rnd(-16, 16)) * size;
      puff({ kind: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: cols[i % cols.length], life: rnd(1.5, 2.2), r: rnd(2.6, 3.6), g });
    }
    for (let i = 0; i < Math.round(30 * size); i++) { const a = rnd(6.28), v = rnd(20, 80) * size; puff({ kind: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: cols[i % cols.length], life: rnd(1, 1.6), r: 2.2, g }); }
    puff({ kind: 'flash', x, y, vx: 0, vy: 0, r: 10, life: 0.45, col: cols[0] });
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#b866ff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff({ kind: 'confetti', x: x + rnd(-30, 30), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: cols[i % cols.length], r: rnd(3, 6), life: rnd(1.5, 2.6) }); }
  }

  // ---------- 玩法一：煙火師挑戰 ----------
  const lvNow = () => M.level(fw.lv);
  const order = () => lvNow().orders[Math.min(fw.oi, lvNow().orders.length - 1)];
  const busy = () => fw.stage === 'load' || fw.stage === 'fly' || fw.stage === 'boom';
  const holding = () => fw.held.btn || fw.held.cv || fw.held.key || fw.demoHold;
  const inZone = () => fw.stage === 'fly' && fw.h >= order().band[0] && fw.h <= order().band[1];
  const fx = { cheer: 0, scare: 0, boo: 0, glow: null, finale: 0, cloudY: 440 };
  /** 有雲的關卡，雲底就在炸開區上面一點：炸開區以上都算「炸進雲裡」。 */
  const cloudAt = () => (lvNow().cloud ? order().band[1] + 8 : Infinity);
  function resetShow() {
    Object.assign(fw, { stage: 'ready', oi: 0, slots: [], energy: 0, was: false, t: 0, h: 0, result: null, perfect: false, perfects: 0, endT: 0, left: lvNow().time, demo: false, auto: false, demoT: 0, demoHold: false, info: null, noteT: 0, stars: 0, best: false });
    fw.held = { btn: false, cv: false, key: false };
    Object.assign(fx, { noCloud: false, cheer: 0, scare: 0, boo: 0, glow: null, finale: 0, cloudY: lvNow().cloud ? lvNow().orders[0].band[1] + 8 : 440 });
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || busy() || !M.LEVELS[i]) return;
    ac(); fw.lv = i; fw.tries = 1; fw.fails = 0; fw.showRec = null; resetShow(); pop(560, 0.1); renderPanel();
  }
  function startShow(demo = false) {
    if (busy()) return;
    ac(); resetShow(); fw.demo = !!demo; fw.stage = 'load'; fw.showRec = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    focusPlay();
  }
  /** 手機：把畫布捲到最上面（它會黏住），下面剛好看得到主要按鈕。 */
  function focusPlay() {
    if (!matchMedia('(max-width: 860px)').matches) return;
    const el = $('.lab'), r = el.getBoundingClientRect();
    if (Math.abs(r.top - 6) > 4) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function retry() { if (busy()) return; fw.tries++; startShow(); }
  function demo() { if (busy()) return; startShow(true); }
  function addStar(id) {
    if (fw.stage !== 'load' || fw.slots.length >= M.SLOTS || fw.energy > 0.05 || !ELT[id]) return;
    ac(); fw.slots.push(id); pop(520 + M.ELEMENTS.findIndex((e) => e.id === id) * 110, 0.12);
    renderPanel();
  }
  function removeStar(i) {
    if (fw.stage !== 'load' || fw.energy > 0.05 || fw.demo || fw.auto) return;
    if (i === undefined) fw.slots.pop(); else fw.slots.splice(i, 1);
    pop(300, 0.08); renderPanel();
  }
  function launch() {
    fw.stage = 'fly'; fw.t = 0; fw.h = 0; fw.energy = 1; fw.demoHold = false; fw.held.btn = fw.held.cv = false;
    thump(); whistle(M.flightTime(lvNow().apex) * 0.45);
    const x = order().x;
    for (let i = 0; i < 16; i++) puff({ kind: 'smoke', x: x + rnd(-10, 10), y: rnd(-6, 4), vx: rnd(-40, 40), vy: rnd(-50, -10), r: rnd(6, 12), life: rnd(0.9, 1.8) });
    for (let i = 0; i < 14; i++) puff({ kind: 'spark', x, y: -4, vx: rnd(-60, 60), vy: rnd(-160, -60), r: rnd(1.2, 2.4), life: rnd(0.3, 0.6) });
    renderPanel();
  }
  function revealSeen(slots, b) {
    const add = b.sodium ? ['na'] : b.colors.includes('purple') ? [] : slots;
    let changed = false;
    for (const id of add) if (!seen.includes(id)) { seen.push(id); changed = true; }
    if (changed) save('kidsci-fireworks-seen', seen);
  }
  function doBurst() {
    if (fw.stage !== 'fly') return;
    ac();
    const o = order(), j = M.judge(o, fw.slots, fw.h), b = M.burst(fw.slots), x = o.x, y = -fw.h;
    fw.result = j.result; fw.perfect = j.perfect; fw.info = { x, y, colors: b.colors, sodium: b.sodium };
    revealSeen(fw.slots, b);
    fw.stage = 'boom'; fw.endT = 0;
    if (j.result === 'low') { bloom(x, y, b.colors, 0.85, 90); fx.scare = 2.2; boom(0.7); crackle(8, 0.2); aww(); if (!reduce) shake = 0.5; }
    else if (j.result === 'high') { bloom(x, y, b.colors, 1); fx.glow = { x, y, col: M.HEX[b.colors[0]], t: 1.6 }; boom(0.35); aww(); }
    else {
      bloom(x, y, b.colors, 1); boom(0.55); crackle(12);
      if (j.result === 'ok') {
        fx.cheer = 2; cheer(); if (j.perfect) fw.perfects++;
        floatText(j.perfect ? T('完美！', 'Perfect!') : T('成功！', 'Nice!'), x, y + 170);
        if (!reduce) shake = 0.15;
      } else { fx.boo = 2; setTimeout(aww, 500); floatText(j.result === 'sodium' ? T('全變黃了！', 'All yellow!') : T('咦？', 'Huh?'), x, y + 170); }
    }
    renderPanel();
  }
  function dud() {
    fw.result = 'dud'; fw.stage = 'boom'; fw.endT = 0; fw.h = 0; fw.info = { x: order().x, y: 0, colors: [] };
    tone('sine', 95, 38, 0.35, 0.5); burst('lowpass', 400, 80, 0.5, 0.35);
    for (let i = 0; i < 20; i++) puff({ kind: 'smoke', x: order().x + rnd(-12, 12), y: rnd(-6, 2), vx: rnd(-30, 30), vy: rnd(-40, -8), r: rnd(6, 13), life: rnd(1.2, 2.4), col: '120,116,130' });
    floatText(T('噗……', 'Pfft…'), order().x, -90);
    renderPanel();
  }
  function afterBoom() {
    const lv = lvNow();
    if (fw.result === 'ok') {
      fw.oi++;
      if (fw.oi >= lv.orders.length) clearLevel();
      else { Object.assign(fw, { stage: 'load', slots: [], energy: 0, was: false, t: 0, h: 0, demoT: 0, demoHold: false, info: null, result: null }); pop(700, 0.08); renderPanel(); }
    } else fail(fw.result);
  }
  function fail(r) {
    fw.stage = 'fail'; fw.result = r; fw.fails++; fw.fresh = null; fw.held = { btn: false, cv: false, key: false }; fw.demoHold = false;
    if (!fw.demo) unlock('oops');
    if (r === 'slow') { aww(); fx.boo = 2; }
    renderPanel();
  }
  function clearLevel() {
    const lv = lvNow(); fw.stage = 'clear'; fw.fresh = null;
    fw.stars = M.stars(fw.perfects, lv.orders.length);
    if (!fw.demo) {
      fw.best = fw.stars > (cleared[fw.lv] || 0);
      cleared[fw.lv] = Math.max(cleared[fw.lv] || 0, fw.stars); save('kidsci-fireworks-levels', cleared);
      if (lv.id === 'red') unlock('red');
      if (lv.id === 'purple') unlock('purple');
      if (lv.id === 'nye') unlock('nye');
    }
    ding(); setTimeout(ding, 260); confetti(0, 40); fx.cheer = 3; cheer();
    if (lv.id === 'nye') fx.finale = 4.5;
    floatText(T('過關！', 'Level clear!'), 0, -300);
    renderPanel();
  }
  function stepShow(dt) {
    stepParts(dt);
    fw.noteT = Math.max(0, fw.noteT - dt);
    fx.cheer = Math.max(0, fx.cheer - dt); fx.scare = Math.max(0, fx.scare - dt); fx.boo = Math.max(0, fx.boo - dt);
    if (fx.glow) { fx.glow.t -= dt; if (fx.glow.t <= 0) fx.glow = null; }
    const lv = lvNow();
    if (lv.cloud) fx.cloudY += (cloudAt() - fx.cloudY) * Math.min(1, dt * (reduce ? 60 : 2.5));
    if ((fw.stage === 'load' || fw.stage === 'fly') && lv.time && !fw.demo) {
      fw.left -= dt;
      if (fw.left <= 0) { fw.left = 0; fail('slow'); return; }
    }
    if (fw.stage === 'load') {
      if (fw.demo || fw.auto) {
        fw.demoT += dt;
        const want = M.recipe(order().want);
        if (fw.slots.length < M.SLOTS) { if (fw.demoT > (fw.auto ? 0.15 : 0.5)) { fw.demoT = 0; addStar(want[fw.slots.length]); } } else fw.demoHold = fw.demoT > 0.3;
      }
      const full = fw.slots.length >= M.SLOTS, h = full && holding();
      fw.energy = full ? M.ignite(fw.energy, h, dt) : 0;
      if (h) {
        if (Math.random() < dt * 14) hiss();
        if (Math.random() < dt * 40) puff({ kind: 'spark', x: order().x + 14, y: -14, vx: rnd(-40, 40), vy: rnd(-90, -20), r: rnd(1, 2), life: rnd(0.2, 0.45) });
      }
      if (!h && fw.was && fw.energy > 0 && fw.energy < 1) { fw.note = 'fizzle'; fw.noteT = 2.6; burst('bandpass', 1800, 500, 0.3, 0.08); }
      fw.was = h;
      if (fw.energy >= 1) launch();
    } else if (fw.stage === 'fly') {
      fw.t += dt; fw.h = M.height(fw.t, lv.apex);
      const x = order().x;
      if (Math.random() < dt * 50) puff({ kind: 'spark', x: x + rnd(-2, 2), y: -fw.h + 6, vx: rnd(-14, 14), vy: rnd(10, 40), r: rnd(1, 2), life: rnd(0.25, 0.5) });
      if ((fw.demo || fw.auto) && fw.t >= M.burstTime(lv.apex, order().band)) doBurst();
      else if (fw.t > 0.3 && fw.h <= 0) dud();
    } else if (fw.stage === 'boom') {
      fw.endT += dt;
      if (fw.endT > (fw.result === 'ok' ? 1.4 : 1.9)) afterBoom();
    } else if (fw.stage === 'clear' && fx.finale > 0) {
      fx.finale -= dt;
      if (Math.random() < dt * 2.6) { const c = ['red', 'yellow', 'green', 'blue', 'purple'][Math.floor(rnd(5))]; bloom(rnd(-200, 200), -rnd(260, 420), [c], rnd(0.6, 0.95)); boom(0.3); crackle(5); }
    }
    updateShow();
  }
  // 遠方的城市：每棟樓的高度和窗戶固定
  const CITY = Array.from({ length: 40 }, (_, i) => ({ x: -520 + i * 26 + (i * 37) % 9, w: 18 + (i * 53) % 14, h: 34 + (i * 71) % 92 }));
  const CROWD = Array.from({ length: 38 }, (_, i) => ({ x: -490 + i * 26 + (i * 29) % 11, y: 84 + (i % 3) * 11, r: 10 + (i * 7) % 4, k: i }));
  function drawTower101() {
    // 跨年大樓（一節一節往上疊的高塔）
    const x = -238; let y = 0;
    ctx.fillStyle = '#18213d'; ctx.fillRect(x - 24, -60, 48, 60);
    y = -60;
    for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? '#1b2546' : '#1e2a4e'; ctx.beginPath(); ctx.moveTo(x - 17, y); ctx.lineTo(x - 22, y - 38); ctx.lineTo(x + 22, y - 38); ctx.lineTo(x + 17, y); ctx.fill(); ctx.fillStyle = `rgba(120,220,255,${0.35 + 0.25 * Math.sin(time * 3 + k)})`; ctx.fillRect(x - 20, y - 37, 40, 2); y -= 38; }
    ctx.fillStyle = '#1b2546'; ctx.fillRect(x - 10, y - 30, 20, 30); ctx.fillRect(x - 2, y - 74, 4, 44);
    ctx.fillStyle = `rgba(255,80,70,${0.5 + 0.5 * Math.sin(time * 4)})`; ctx.beginPath(); ctx.arc(x, y - 76, 3.5, 0, 7); ctx.fill();
  }
  function drawShellCut(cx, cy, r) {
    // 煙火彈的剖面圖：外殼、中間的炸開藥、兩組星火球、延時引信、下面的推升藥
    ctx.fillStyle = 'rgba(8,12,30,.72)'; ctx.beginPath(); ctx.roundRect(cx - r - 70, cy - r - 30, (r + 70) * 2, r * 2 + 92, 16); ctx.fill();
    ctx.fillStyle = '#c99a5b'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2dfb9'; ctx.beginPath(); ctx.arc(cx, cy, r - 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#3b3640'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.36, 0, 7); ctx.fill();
    ctx.fillStyle = '#5c5662'; for (let i = 0; i < 18; i++) { const a = i * 2.4, d = (i % 5) * r * 0.06; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.6, 0, 7); ctx.fill(); }
    for (let s = 0; s < M.SLOTS; s++) {
      const id = fw.slots[s], base = s === 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      for (let k = 0; k < 7; k++) {
        const a = base + (k - 3) * 0.42, bx = cx + Math.cos(a) * r * 0.68, by = cy + Math.sin(a) * r * 0.68;
        ctx.fillStyle = id ? '#8d8a94' : 'rgba(140,136,150,.25)'; ctx.beginPath(); ctx.arc(bx, by, r * 0.13, 0, 7); ctx.fill();
        if (id) { ctx.strokeStyle = seen.includes(id) ? M.HEX[M.el(id).color] : '#e8e2f0'; ctx.lineWidth = 2; ctx.stroke(); }
      }
      if (id) { ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(r * 0.2)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(M.el(id).sym, cx + (s === 0 ? -1 : 1) * 2, cy + (s === 0 ? r * 0.68 : -r * 0.68)); }
    }
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy + r * 0.36); ctx.lineTo(cx, cy + r + 4); ctx.stroke();
    ctx.fillStyle = '#2a2530'; ctx.beginPath(); ctx.roundRect(cx - r * 0.55, cy + r + 4, r * 1.1, 20, 6); ctx.fill();
    label(T('星火球', 'Stars'), cx - r - 36, cy - r * 0.5, { size: 12, color: '#fff3d6' });
    label(T('炸開藥', 'Burst charge'), cx + r + 40, cy - 6, { size: 12, color: '#fff3d6' });
    label(T('延時引信', 'Time fuse'), cx - r - 36, cy + r * 0.75, { size: 12, color: '#ffc58a' });
    label(T('推升藥', 'Lift charge'), cx + r + 36, cy + r + 14, { size: 12, color: '#ffc58a' });
    label(T('煙火彈剖面', 'Inside the shell'), cx, cy - r - 16, { size: 13, color: '#ffffff' });
  }
  function drawClouds(lv) {
    if (!lv.cloud || fx.noCloud) return;
    const y = -fx.cloudY;
    for (let i = 0; i < 12; i++) {
      const cx = ((i * 97 + time * 7) % 760) - 380, cy = y - 46 - (i % 3) * 18, w = 70 + (i * 31) % 50;
      ctx.fillStyle = 'rgba(58,56,92,.94)';
      for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 8, 0.72], [0.5, 6, 0.78]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, cy + dy, w * 0.55 * k, 26 * k, 0, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = 'rgba(58,56,92,.94)'; ctx.fillRect(-2000, y - 900, 4000, 860);
    ctx.fillStyle = 'rgba(140,140,190,.25)'; for (let i = 0; i < 14; i++) { const cx = ((i * 61 + time * 7) % 760) - 380; ctx.beginPath(); ctx.ellipse(cx, y - 20 - (i % 2) * 10, 44, 10, 0, 0, 7); ctx.fill(); }
    if (fx.glow) {
      const g = fx.glow, a = Math.min(1, g.t / 1.2);
      const gr = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, 200);
      gr.addColorStop(0, hexA(g.col, 0.85 * a)); gr.addColorStop(0.5, hexA(g.col, 0.3 * a)); gr.addColorStop(1, hexA(g.col, 0));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(g.x, g.y, 200, 0, 7); ctx.fill();
    }
    label(T('☁️ 雲層', '☁️ Clouds'), 150, y - 26, { size: 13, color: '#d9dbf5' });
  }
  function drawShow() {
    const lv = lvNow(), o = order();
    sky('#050822', '#16173f', '#2e2350');
    stars(0.9);
    // 月亮
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(232, -470, 18, 0, 7); ctx.fill(); ctx.fillStyle = '#16173f'; ctx.beginPath(); ctx.arc(240, -476, 16, 0, 7); ctx.fill();
    // 炸開區
    const showZone = busy() || fw.stage === 'ready';
    if (showZone && fw.stage !== 'boom') {
      const [lo, hi] = o.band, on = inZone();
      ctx.fillStyle = on ? 'rgba(255,205,90,.24)' : 'rgba(255,205,90,.1)'; ctx.fillRect(-2000, -hi, 4000, hi - lo);
      ctx.setLineDash([10, 7]); ctx.strokeStyle = on ? '#ffd76a' : 'rgba(255,215,106,.7)'; ctx.lineWidth = on ? 3 : 2;
      ctx.beginPath(); ctx.moveTo(-2000, -hi); ctx.lineTo(2000, -hi); ctx.moveTo(-2000, -lo); ctx.lineTo(2000, -lo); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,240,200,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-2000, -M.mid(o.band)); ctx.lineTo(2000, -M.mid(o.band)); ctx.stroke();
      label(T('💥 炸開區', '💥 Burst zone'), 245, -M.mid(o.band), { size: 14, color: on ? '#fff3c4' : '#ffd76a' });
    }
    // 城市和跨年大樓
    if (lv.id === 'nye') drawTower101();
    for (const b of CITY) {
      ctx.fillStyle = '#0f1430'; ctx.fillRect(b.x, -b.h, b.w, b.h);
      ctx.fillStyle = 'rgba(255,214,130,.55)';
      for (let yy = -b.h + 6; yy < -6; yy += 10) for (let xx = b.x + 4; xx < b.x + b.w - 4; xx += 7) if (((xx * 7 + yy * 13) | 0) % 5 === 0) ctx.fillRect(xx, yy, 3, 4);
    }
    drawParts();
    drawClouds(lv);
    // 河面和倒影
    ctx.fillStyle = '#0a1230'; ctx.fillRect(-2000, 0, 4000, 40);
    ctx.save(); ctx.beginPath(); ctx.rect(-2000, 0, 4000, 40); ctx.clip();
    ctx.transform(1, 0, 0, -0.075, 0, 0); drawParts(0.5); ctx.restore(); world();
    ctx.strokeStyle = 'rgba(140,170,255,.25)'; ctx.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const y = 8 + i * 5.5; ctx.beginPath(); for (let x = -330; x <= 330; x += 16) ctx.lineTo(x, y + 1.5 * Math.sin(x * 0.05 + time * 2 + i)); ctx.stroke(); }
    // 發射船和發射筒
    ctx.fillStyle = '#2a2f45'; ctx.beginPath(); ctx.moveTo(-190, 14); ctx.lineTo(190, 14); ctx.lineTo(176, 28); ctx.lineTo(-176, 28); ctx.fill();
    const tubes = [...new Set(lv.orders.map((x) => x.x))];
    for (const x of tubes) { ctx.fillStyle = '#4a4f66'; ctx.fillRect(x - 9, -6, 18, 20); ctx.fillStyle = '#1a1c28'; ctx.beginPath(); ctx.ellipse(x, -6, 9, 3, 0, 0, 7); ctx.fill(); }
    // 點引信：火柴和活化能的圈圈
    if (fw.stage === 'load' && fw.slots.length >= M.SLOTS) {
      const x = o.x, e = fw.energy;
      ctx.save(); ctx.translate(x + 30, -30); ctx.rotate(-0.7 + (holding() ? 0.25 : 0));
      ctx.fillStyle = '#e9c58b'; ctx.fillRect(-2, 0, 4, 34); ctx.fillStyle = '#d83b2a'; ctx.beginPath(); ctx.ellipse(0, -2, 4, 6, 0, 0, 7); ctx.fill();
      if (holding() || e > 0) { ctx.fillStyle = `rgba(255,200,80,${0.6 + rnd(0.4)})`; ctx.beginPath(); ctx.ellipse(0, -9, 5, 9 + rnd(3), 0, 0, 7); ctx.fill(); }
      ctx.restore(); world();
      ctx.strokeStyle = '#7b5530'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 9, -2); ctx.quadraticCurveTo(x + 20, -6, x + 16, -18); ctx.stroke();
      if (e > 0) { const g = ctx.createRadialGradient(x, -50, 0, x, -50, 70); g.addColorStop(0, `rgba(255,170,60,${0.45 * e})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, -50, 70, 0, 7); ctx.fill(); }
      ctx.lineWidth = 11; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(x, -50, 42, 0, 7); ctx.stroke();
      ctx.strokeStyle = e >= 1 ? '#6dff9c' : '#ff9a3d'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, -50, 42, -Math.PI / 2, -Math.PI / 2 + e * Math.PI * 2); ctx.stroke();
      label(e > 0 ? T(`活化能 ${Math.round(e * 100)}%`, `Activation energy ${Math.round(e * 100)}%`) : T('👇 按住點火', '👇 Hold to light'), x, -108, { size: 15, color: '#ffd9a8' });
    }
    // 飛行中的煙火彈
    if (fw.stage === 'fly') {
      const x = o.x, y = -fw.h;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 18); g.addColorStop(0, 'rgba(255,240,190,.9)'); g.addColorStop(1, 'rgba(255,180,80,0)');
      ctx.globalAlpha = fw.h > cloudAt() ? 0.35 : 1;
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.fill();
      ctx.fillStyle = '#e6c08a'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (fw.stage === 'boom' && fw.result === 'dud') { ctx.fillStyle = '#c99a5b'; ctx.beginPath(); ctx.arc(order().x, 10, 6, 0, 7); ctx.fill(); }
    // 岸邊和觀眾
    ctx.fillStyle = '#0c1024'; ctx.beginPath(); ctx.moveTo(-2000, 300); ctx.lineTo(-2000, 46); for (let x = -340; x <= 340; x += 34) ctx.lineTo(x, 44 + 3 * Math.sin(x * 0.07)); ctx.lineTo(2000, 46); ctx.lineTo(2000, 300); ctx.fill();
    const lit = parts.some((p) => p.kind === 'flash');
    for (const c of CROWD) {
      const bob = fx.cheer > 0 ? Math.abs(Math.sin(time * 9 + c.k)) * 6 : 0, y = c.y - bob;
      ctx.fillStyle = lit ? '#2a2f52' : '#151a36';
      ctx.beginPath(); ctx.ellipse(c.x, y + c.r * 1.9, c.r * 1.25, c.r * 1.2, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(c.x, y, c.r, 0, 7); ctx.fill();
      if (fx.cheer > 0 && c.k % 2 === 0) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(c.x - c.r, y + c.r * 1.2); ctx.lineTo(c.x - c.r * 1.6, y - c.r * 0.8); ctx.moveTo(c.x + c.r, y + c.r * 1.2); ctx.lineTo(c.x + c.r * 1.6, y - c.r * 0.8); ctx.stroke(); }
    }
    if (fx.scare > 0) for (const c of CROWD) if (c.k % 4 === 1) label('😱', c.x, c.y - 26 - Math.sin(time * 20 + c.k) * 2, { size: 20 });
    if (fx.boo > 0) for (const c of CROWD) if (c.k % 5 === 2) label('🤔', c.x, c.y - 26, { size: 18 });
    if (fx.cheer > 0) for (const c of CROWD) if (c.k % 6 === 3) label(T('哇！', 'Wow!'), c.x, c.y - 30 - (2 - fx.cheer) * 10, { size: 14, color: '#fff3d6' });
    // 剖面圖：裝星火球的時候
    if (fw.stage === 'load' && fw.slots.length < M.SLOTS) drawShellCut(o.x > 0 ? -170 : 170, -150, 46);
    hud();
  }
  function hud() {
    screen();
    const lv = lvNow(), o = order(), w = Math.min(196, cw * 0.56);
    ctx.fillStyle = 'rgba(8,12,32,.78)'; ctx.beginPath(); ctx.roundRect(10, 10, w, 58, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.font = "700 12.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffd9a8';
    ctx.fillText(T(`🎈 訂單 ${Math.min(fw.oi + 1, lv.orders.length)} / ${lv.orders.length}`, `🎈 Order ${Math.min(fw.oi + 1, lv.orders.length)} / ${lv.orders.length}`), 20, 25);
    let x = 22;
    for (const c of o.want) { ctx.fillStyle = M.HEX[c]; ctx.beginPath(); ctx.arc(x, 49, 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); x += 20; }
    ctx.font = "800 15px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#fff';
    ctx.fillText(wantName(o.want), x, 50, w - (x - 10) - 8);
    if (lv.time) {
      const tl = Math.ceil(fw.stage === 'ready' ? lv.time : fw.left), warn = tl <= 10 && busy();
      ctx.fillStyle = 'rgba(8,12,32,.78)'; ctx.beginPath(); ctx.roundRect(10, 74, 78, 30, 10); ctx.fill();
      ctx.font = "800 16px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = warn && Math.sin(time * 12) > 0 ? '#ff6b5a' : '#fff';
      ctx.fillText(`⏱ ${tl}`, 20, 90);
    }
    if (cw > 560) label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${fw.lv + 1} 關：`, `Level ${fw.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, 0, wy(26), { size: 15 });
    if (fw.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🎆 開始表演」', 'Press “🎆 Start the show”'), 0, -250, { size: 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (fw.stage === 'fly' && inZone()) label(T('就是現在！', 'Now!'), o.x, -fw.h - 34, { size: 17, color: '#fff3c4' });
    world();
  }

  // ---------- 玩法二：變身偵探 ----------
  const CARD_Y = -30, BIN_X = 248, BIN_Y = 120;
  const detCase = () => M.kase(det.ci);
  const card = () => det.deck[det.k];
  function shuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  function selectCase(i) {
    if (i > unlockedCase() || det.stage === 'card' || det.stage === 'reveal' || !M.CASES[i]) return;
    ac(); det.ci = i; det.stage = 'intro'; parts.length = 0; pop(560, 0.1); renderPanel();
  }
  function startCase() {
    ac(); const c = detCase();
    Object.assign(det, { stage: 'card', deck: shuffle(c.ids), k: 0, hearts: M.HEARTS, combo: 0, maxCombo: 0, score: 0, left: c.time, pick: null, ok: null, timeout: false, cardX: 0, drag: null, at: 0, best: false, last: 0 });
    parts.length = 0; tone('sine', 400, 800, 0.3, 0.1); renderPanel();
    focusPlay();
  }
  function answer(side) {
    if (det.stage !== 'card') return;
    ac(); const id = card(), c = detCase();
    det.pick = side; det.timeout = side === null; det.ok = side !== null && M.isRight(id, side);
    det.stage = 'reveal'; det.at = 0; det.drag = null; det.from = det.cardX;
    if (det.ok) {
      det.combo++; det.maxCombo = Math.max(det.maxCombo, det.combo);
      det.last = M.points(det.combo, det.left, c.time); det.score += det.last;
      ding(); if (det.combo >= 3) pop(1500, 0.06);
      floatText(`+${det.last}${det.combo >= 2 ? ` 🔥×${det.combo}` : ''}`, M.change(id).kind === 'phys' ? -BIN_X + 40 : BIN_X - 40, -150);
    } else {
      det.hearts--; det.combo = 0; det.last = 0;
      tone('square', 200, 110, 0.25, 0.14); if (!reduce) shake = 0.35;
      try { if (!reduce) navigator.vibrate?.(90); } catch { /* 沒有震動也沒關係 */ }
      floatText(det.timeout ? T('時間到！', 'Time’s up!') : T('其實是……', 'Actually…'), 0, -170);
    }
    renderPanel();
  }
  function nextCard() {
    if (det.stage !== 'reveal') return;
    ac();
    if (det.hearts <= 0) { det.stage = 'lost'; tone('sine', 300, 150, 0.6, 0.14); renderPanel(); return; }
    det.k++;
    if (det.k >= det.deck.length) {
      det.stage = 'done'; const id = detCase().id;
      det.best = cases[id] === undefined || det.score > cases[id];
      cases[id] = Math.max(cases[id] || 0, det.score); save('kidsci-fireworks-cases', cases);
      ding(); setTimeout(ding, 260); boom(0.25); confetti(0, -40);
      if (M.CASES.every((k) => cases[k.id] !== undefined)) setTimeout(() => confetti(0, -120), 400);
    } else { det.stage = 'card'; det.left = detCase().time; det.cardX = 0; det.pick = null; det.ok = null; pop(640, 0.06); }
    renderPanel();
  }
  function stepDet(dt) {
    stepParts(dt);
    if (det.stage === 'card') {
      if (!det.drag) det.cardX += (0 - det.cardX) * Math.min(1, dt * 10);
      const c = detCase();
      if (c.time) { det.left -= dt; if (det.left <= 0) { det.left = 0; answer(null); } }
    } else if (det.stage === 'reveal') det.at += dt;
    updateDet();
  }
  // 原子積木：分子的形狀（有中心原子就排成星形，不然排成一條鍊子）
  function molShape(m) {
    const n = m.length; let ci = 0, best = 0;
    m.forEach((a, i) => { if ((VALENCE[a] || 1) > best) { best = VALENCE[a] || 1; ci = i; } });
    const pts = [], bonds = [];
    if (n === 1) pts.push({ dx: 0, dy: 0 });
    else if (n <= 5 && best >= n - 1 && best > 1) {
      const others = m.map((_, i) => i).filter((i) => i !== ci), k = others.length;
      const angs = k === 1 ? [0] : k === 2 ? (m[ci] === 'O' ? [2.45, 0.69] : [Math.PI, 0]) : k === 3 ? [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6] : [Math.PI, 0, -Math.PI / 2, Math.PI / 2];
      pts[ci] = { dx: 0, dy: 0 };
      others.forEach((i, j) => { pts[i] = { dx: Math.cos(angs[j]) * 30, dy: Math.sin(angs[j]) * 30 }; bonds.push([ci, i]); });
    } else {
      const per = n > 4 ? Math.ceil(n / 2) : n;
      for (let i = 0; i < n; i++) { const row = Math.floor(i / per), col = row % 2 ? per - 1 - (i % per) : i % per; pts.push({ dx: (col - (per - 1) / 2) * 27, dy: row * 30 }); if (i) bonds.push([i - 1, i]); }
    }
    const mx = pts.reduce((s, p) => s + p.dx, 0) / n, my = pts.reduce((s, p) => s + p.dy, 0) / n;
    return { pts: pts.map((p) => ({ dx: p.dx - mx, dy: p.dy - my })), bonds };
  }
  /** 把分子排在畫面上：solid 排排站、liquid 鬆一點、gas 很開、split 分兩堆、shuffle 換形狀、squash 壓扁、row 化學變化用的。 */
  function layout(mols, arr = 'row') {
    const shapes = mols.map(molShape), n = mols.length;
    const size = Math.max(...shapes.map((s) => Math.max(...s.pts.map((p) => Math.abs(p.dx))) * 2 + 24));
    const base = size + 12;
    let cols = Math.ceil(Math.sqrt(n)), sp = base, spy = base, jit = 0;
    if (arr === 'liquid') { sp = spy = base * 1.35; jit = 9; }
    if (arr === 'gas') { sp = base * 2.1; spy = base * 1.7; jit = 22; }
    if (arr === 'squash') { cols = n; sp = base * 0.95; }
    if (arr === 'row') { cols = Math.min(n, 3); sp = base * 1.15; spy = base * 1.1; }
    const rows = Math.ceil(n / cols), atoms = [], bonds = [];
    mols.forEach((m, i) => {
      let cx = ((i % cols) - (Math.min(n, cols) - 1) / 2) * sp, cy = (Math.floor(i / cols) - (rows - 1) / 2) * spy;
      if (arr === 'split') cx += (i % cols) < cols / 2 ? -46 : 46;
      if (arr === 'shuffle') { const a = (i / n) * Math.PI * 2 - Math.PI / 2; cx = Math.cos(a) * base * 1.1; cy = Math.sin(a) * base * 0.8; }
      if (jit) { cx += Math.sin(i * 12.9) * jit; cy += Math.cos(i * 7.3) * jit; }
      const off = atoms.length;
      m.forEach((sym, j) => atoms.push({ sym, x: cx + shapes[i].pts[j].dx, y: cy + shapes[i].pts[j].dy, mol: i, wob: arr === 'gas' ? 7 : arr === 'liquid' ? 3 : 0 }));
      for (const [a, b] of shapes[i].bonds) bonds.push([off + a, off + b]);
    });
    return { atoms, bonds };
  }
  let animKey = '', anim = null;
  function buildAnim(id) {
    const c = M.change(id), b = layout(c.before, c.kind === 'phys' ? c.arr[0] : 'row'), a = layout(c.after, c.kind === 'phys' ? c.arr[1] : 'row');
    const used = new Set(), toOf = new Array(b.atoms.length), afterToBefore = [];
    a.atoms.forEach((at, j) => { const i = b.atoms.findIndex((x, k) => !used.has(k) && x.sym === at.sym); used.add(i); toOf[i] = at; afterToBefore[j] = i; });
    const all = [...b.atoms, ...a.atoms], w = Math.max(...all.map((p) => Math.abs(p.x))) * 2 + 40, h = Math.max(...all.map((p) => Math.abs(p.y))) * 2 + 40;
    return { c, b, a, toOf, afterToBefore, s: Math.min(1.75, 300 / w, 190 / h) };
  }
  function block(sym, x, y, s, alpha = 1) {
    const c = ATOM_COL[sym] || '#ccc', r = 11 * s;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x - r, y - r, r * 2, r * 2, 4 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(x + d * r * 0.45, y - r - 2 * s, 3 * s, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = ['H', 'Al', 'Si'].includes(sym) ? '#1d2433' : '#fff';
    ctx.font = `800 ${Math.round((sym.length > 1 ? 9.5 : 11.5) * s)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sym, x, y + 0.5);
    ctx.globalAlpha = 1;
  }
  function drawAtoms(id, p, cx, cy) {
    if (animKey !== id) { animKey = id; anim = buildAnim(id); }
    const { c, b, a, toOf, afterToBefore, s } = anim, chem = c.kind === 'chem';
    const pos = b.atoms.map((at, i) => {
      const to = toOf[i]; let x, y;
      if (!chem) { const e = ease(clamp(p * 1.4, 0, 1)); x = mix(at.x, to.x, e); y = mix(at.y, to.y, e); const wob = to.wob * e; x += Math.sin(time * 3 + i * 1.7) * wob; y += Math.cos(time * 2.6 + i) * wob; }
      else if (p < 0.3) { x = at.x + (p > 0.12 ? rnd(-2, 2) : 0); y = at.y; }
      else if (p < 0.5) { const e = ease((p - 0.3) / 0.2); x = at.x * mix(1, 1.35, e); y = at.y * mix(1, 1.5, e) + mix(0, -10, e); }
      else { const e = ease(clamp((p - 0.5) / 0.4, 0, 1)); x = mix(at.x * 1.35, to.x, e); y = mix(at.y * 1.5 - 10, to.y, e); }
      return { x: cx + x * s, y: cy + y * s, sym: at.sym };
    });
    const bondA = chem ? 1 - clamp((p - 0.22) / 0.1, 0, 1) : 1, bondB = chem ? clamp((p - 0.82) / 0.12, 0, 1) : 0;
    ctx.lineCap = 'round';
    if (bondA > 0) { ctx.strokeStyle = `rgba(255,255,255,${0.7 * bondA})`; ctx.lineWidth = 5 * s; for (const [i, j] of b.bonds) { ctx.beginPath(); ctx.moveTo(pos[i].x, pos[i].y); ctx.lineTo(pos[j].x, pos[j].y); ctx.stroke(); } }
    if (bondB > 0) { ctx.strokeStyle = `rgba(255,236,150,${0.85 * bondB})`; ctx.lineWidth = 5 * s; for (const [i, j] of a.bonds) { const I = afterToBefore[i], J = afterToBefore[j]; ctx.beginPath(); ctx.moveTo(pos[I].x, pos[I].y); ctx.lineTo(pos[J].x, pos[J].y); ctx.stroke(); } }
    if (chem && p > 0.3 && p < 0.55) { ctx.fillStyle = `rgba(255,240,180,${0.5 * Math.sin(((p - 0.3) / 0.25) * Math.PI)})`; ctx.beginPath(); ctx.arc(cx, cy, 150 * s, 0, 7); ctx.fill(); }
    for (const q of pos) block(q.sym, q.x, q.y, s * 1.05);
  }
  function drawBin(x, kind, hot) {
    const y = BIN_Y, glow = hot ? 1 : 0;
    ctx.save(); ctx.translate(x, y);
    if (kind === 'phys') {
      ctx.fillStyle = glow ? '#7a5236' : '#5d3f2b'; ctx.beginPath(); ctx.roundRect(-62, -96, 124, 150, 10); ctx.fill();
      ctx.fillStyle = '#2a1c14'; ctx.fillRect(-52, -86, 104, 130);
      ctx.strokeStyle = '#c9cfd8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-46, -74); ctx.lineTo(46, -74); ctx.stroke();
      const cols = ['#ff8a3d', '#94dfe1', '#ed9fba', '#ffd34d'];
      cols.forEach((c, i) => { const hx = -33 + i * 22, sw = Math.sin(time * 2 + i) * 0.06; ctx.save(); ctx.translate(hx, -74); ctx.rotate(sw); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(9, 6); ctx.lineTo(12, 48); ctx.lineTo(-12, 48); ctx.fill(); ctx.strokeStyle = '#c9cfd8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-8, 6); ctx.moveTo(0, 0); ctx.lineTo(8, 6); ctx.stroke(); ctx.restore(); });
      ctx.fillStyle = '#8a6040'; ctx.fillRect(-66, -100, 132, 8);
    } else {
      ctx.fillStyle = glow ? '#5c3a8c' : '#43286a'; ctx.beginPath(); ctx.roundRect(-62, -96, 124, 150, 60); ctx.fill();
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(200,150,255,${0.35 + 0.2 * Math.sin(time * 3 + i)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -22, 22 + i * 14, time * 1.5 + i, time * 1.5 + i + 4.2); ctx.stroke(); }
      for (let i = 0; i < 5; i++) { const a = time * 0.8 + i * 1.26; ctx.fillStyle = '#ffe58a'; ctx.beginPath(); ctx.arc(Math.cos(a) * 46, -22 + Math.sin(a) * 52, 2.6, 0, 7); ctx.fill(); }
    }
    ctx.restore();
    label(`${SIDE[kind].ico} ${L(SIDE[kind].name)}`, x, y + 70, { size: 16, color: '#fff' });
    label(L(SIDE[kind].sci), x, wy(sy(y + 70) + 19), { size: 12.5, color: '#ffd9a8' });
  }
  function drawCardFace(id, x, y, sc, rot) {
    const C2 = CH[id];
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-104, -112, 216, 232, 18); ctx.fill();
    ctx.fillStyle = '#fff8ea'; ctx.beginPath(); ctx.roundRect(-110, -118, 220, 232, 18); ctx.fill();
    ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 3; ctx.stroke();
    // 前後兩個樣子輪流出現
    const ph = (time % 2.6) / 2.6, showB = ph > 0.5, k = Math.abs(ph - 0.5) < 0.06 ? 1 - Math.abs(ph - 0.5) / 0.06 : 0;
    ctx.font = "62px 'Noto Color Emoji', 'Apple Color Emoji', 'Segoe UI Emoji', system-ui"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const em = showB ? C2.b : C2.a;
    ctx.save(); ctx.translate(0, -20);
    if (showB && C2.squash) ctx.scale(1.45, 0.42);
    ctx.fillText(em, 0, 0);
    ctx.restore();
    if (showB && C2.rusty) { ctx.fillStyle = 'rgba(176,82,30,.75)'; for (const [dx, dy, r] of [[-12, -34, 7], [6, -14, 6], [-4, 2, 8], [10, -40, 5]]) { ctx.beginPath(); ctx.arc(dx, dy - 4, r, 0, 7); ctx.fill(); } }
    if (k > 0) { ctx.fillStyle = `rgba(255,220,120,${k * 0.8})`; ctx.beginPath(); ctx.arc(0, -20, 50, 0, 7); ctx.fill(); }
    ctx.font = "24px 'Noto Color Emoji', 'Apple Color Emoji', 'Segoe UI Emoji', system-ui";
    ctx.fillText(`${C2.a} ➜ ${C2.b}`, 0, 50);
    ctx.fillStyle = '#c2410c'; ctx.font = "800 11px system-ui, sans-serif"; ctx.fillText(showB ? T('之後', 'AFTER') : T('之前', 'BEFORE'), 0, -96);
    ctx.restore();
    // 卡片的名字用外框字，畫在卡片下面
    if (sc > 0.8) label(L(C2.name), x, y + 90 * sc, { size: 15, color: '#2a1406', outline: 'rgba(255,248,234,.95)' });
  }
  function drawDet() {
    sky('#1b2546', '#2a2648', '#3a2a40');
    // 牆上的格子和桌子
    ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1; for (let x = -400; x <= 400; x += 40) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, 190); ctx.stroke(); }
    ctx.fillStyle = '#4a3326'; ctx.fillRect(-2000, 176, 4000, 400); ctx.fillStyle = '#6a4a34'; ctx.fillRect(-2000, 176, 4000, 8);
    const st = det.stage, id = card(), kind = id ? M.change(id).kind : null;
    const hotL = st === 'card' && det.cardX < -60, hotR = st === 'card' && det.cardX > 60;
    drawBin(-BIN_X, 'phys', hotL || (st === 'reveal' && kind === 'phys' && det.at < 0.8));
    drawBin(BIN_X, 'chem', hotR || (st === 'reveal' && kind === 'chem' && det.at < 0.8));
    if (st === 'intro') {
      ctx.fillStyle = '#fff8ea'; ctx.beginPath(); ctx.roundRect(-90, CARD_Y - 100, 180, 200, 18); ctx.fill(); ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 3; ctx.stroke();
      ctx.font = "800 90px system-ui, sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c2410c'; ctx.fillText('?', 0, CARD_Y + 4 + Math.sin(time * 3) * 4);
      label(`${CASE_TEXT[detCase().id].ico} ${L(CASE_TEXT[detCase().id].name)}`, 0, CARD_Y - 140, { size: 17, color: '#fff3d6' });
    }
    if (st === 'card' && id) {
      const t = (time * 1.2) % 1;
      if (!det.drag) { label('◀', -132 - t * 14, CARD_Y, { size: 26, color: `rgba(255,243,214,${1 - t})` }); label('▶', 132 + t * 14, CARD_Y, { size: 26, color: `rgba(255,243,214,${1 - t})` }); }
      drawCardFace(id, det.cardX, CARD_Y, 1, det.cardX * 0.0016);
      const c = detCase();
      if (c.time) {
        const f = det.left / c.time;
        ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.roundRect(-100, CARD_Y + 118, 200, 10, 5); ctx.fill();
        ctx.fillStyle = f > 0.35 ? '#5be28a' : '#ff6b5a'; ctx.beginPath(); ctx.roundRect(-100, CARD_Y + 118, 200 * f, 10, 5); ctx.fill();
      }
    }
    if (st === 'reveal' && id) {
      const fly = clamp(det.at / 0.5, 0, 1), tx = kind === 'phys' ? -BIN_X : BIN_X;
      if (fly < 1) drawCardFace(id, mix(det.from || 0, tx, ease(fly)), mix(CARD_Y, BIN_Y - 40, ease(fly)), mix(1, 0.25, fly), fly * (kind === 'phys' ? -0.6 : 0.6));
      const p = clamp((det.at - 0.45) / 2, 0, 1);
      if (det.at > 0.45) {
        ctx.fillStyle = 'rgba(8,12,32,.78)'; ctx.beginPath(); ctx.roundRect(-172, -182, 344, 294, 18); ctx.fill(); ctx.strokeStyle = det.ok ? 'rgba(91,226,138,.7)' : 'rgba(255,122,98,.7)'; ctx.lineWidth = 2.5; ctx.stroke();
        drawAtoms(id, p, 0, -32);
        const c = M.change(id), nb = M.totalAtoms(c.before), na = M.totalAtoms(c.after);
        label(L(CH[id].eq), 0, -160, { size: 13.5, color: '#fff3d6' });
        label(T(`🧱 原子 ${nb} 顆 → ${p > 0.9 ? na : '…'} 顆${p > 0.9 ? '，沒少！' : ''}`, `🧱 Atoms: ${nb} → ${p > 0.9 ? na : '…'}${p > 0.9 ? ', none lost!' : ''}`), 0, 92, { size: 14, color: '#9fe3b4' });
      }
    }
    if (st === 'done' || st === 'lost') {
      label(st === 'done' ? '🏅' : '💔', 0, CARD_Y - 30, { size: 70 });
      label(st === 'done' ? T('破案了！', 'Case closed!') : T('愛心用完了', 'Out of hearts'), 0, CARD_Y + 40, { size: 22, color: '#fff3d6' });
    }
    drawParts();
    // 上面：愛心、分數、連擊
    screen();
    ctx.font = "20px 'Noto Color Emoji', system-ui"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    let hs = ''; for (let i = 0; i < M.HEARTS; i++) hs += i < det.hearts ? '❤️' : '🤍';
    ctx.fillText(hs, 12, 26);
    world();
    if (st !== 'intro') label(`${T(`🏆 ${det.score} 分`, `🏆 ${det.score}`)}${det.combo >= 2 ? ` · 🔥×${det.combo}` : ''}`, 0, wy(26), { size: 17, color: '#ffd34d' });
    if (st === 'card' || st === 'reveal') label(T(`第 ${det.k + 1} / ${det.deck.length} 張`, `Card ${det.k + 1} / ${det.deck.length}`), 0, wy(ch - 16), { size: 12.5, color: '#c6d3e0' });
  }

  // ---------- 版面 ----------
  function showTalk() {
    const lv = lvNow(), o = order(), st = fw.stage;
    if (st === 'ready') return L(READY[lv.id]) + (fw.fails >= 2 ? T(' 卡住的話，可以<b>看隊長示範</b>。', ' Stuck? <b>Watch the Captain</b> do it.') : '');
    if (st === 'clear') return fw.demo ? T('看到了嗎？<b>先裝對的金屬、按住點火、在炸開區炸開。</b>換你試試看！', 'See? <b>Load the right metals, hold to light, burst in the zone.</b> Your turn!') : L(CLEAR[lv.id]);
    if (st === 'fail') return `${L(FAIL[fw.result])} ${L(FIX[fw.result])}${fw.fresh === 'oops' ? T(' 你拿到一張<b>失敗紀錄卡</b>！', ' You got a <b>failure record card</b>!') : ''}`;
    if (st === 'boom') {
      if (fw.result === 'ok') return (fw.perfect ? T('<b>完美！</b>剛好在炸開區正中間。', '<b>Perfect!</b> Right in the middle of the burst zone.') : T('<b>成功！</b>', '<b>Nice!</b>')) + (fw.oi < lv.orders.length - 1 ? T(' 下一個訂單！', ' Next order!') : '');
      if (fw.result === 'dud') return T('煙火彈掉下來了……', 'The shell is falling back…');
      return T('<b>哎呀……</b>', '<b>Oh no…</b>');
    }
    if (fw.demo) return T('看隊長示範：<b>裝對的星火球</b>、按住點引信，等煙火彈飛進<b>金色炸開區</b>就炸開！', 'Watch the Captain: <b>load the right stars</b>, hold to light the fuse, and burst as soon as the shell reaches the <b>golden zone</b>!');
    if (fw.noteT > 0 && fw.note === 'fizzle') return T('<b>沒點著！</b>要按久一點，給引信足夠的熱，這叫<b>「活化能」</b>。就像推球過小山丘，推不夠就滾回來。', '<b>It didn’t catch!</b> Hold longer to give the fuse enough heat. That push is called <b>activation energy</b>, like pushing a ball over a little hill: not enough and it rolls back.');
    if (st === 'load') {
      const need = M.SLOTS - fw.slots.length;
      if (need > 0) return T(`訂單：<b>${wantName(o.want)}</b>。點下面的金屬罐，把<b>星火球</b>裝進煙火彈（還要 ${need} 組）。`, `Order: <b>${wantName(o.want)}</b>. Tap a metal jar below to load <b>stars</b> into the shell (${need} more).`);
      if (fw.energy > 0) return T('<b>繼續按住！</b>引信越來越熱……', '<b>Keep holding!</b> The fuse is getting hotter…');
      return T('裝好了！<b>按住 🔥 點引信</b>，等圈圈滿了才會點著。', 'Loaded! <b>Hold 🔥 Light</b> until the ring is full.');
    }
    if (st === 'fly') {
      const [lo, hi] = o.band, up = M.velocity(fw.t, lvNow().apex) > 0;
      if (inZone()) return T('<b>就是現在！按「💥 炸開！」</b>', '<b>Now! Press “💥 Burst!”</b>');
      if (fw.h > hi) return T('飛太高了，<b>別在雲裡炸</b>！等它掉回炸開區。', 'Too high, <b>don’t burst in the clouds</b>! Wait for it to fall back into the zone.');
      if (up) return T('煙火彈往上飛……等它進<b>金色炸開區</b>！', 'The shell is rising… wait for the <b>golden burst zone</b>!');
      return T('<b>快！它要掉下來了！</b>', '<b>Quick! It’s falling!</b>');
    }
    return '';
  }
  function detTalk() {
    const st = det.stage, c = detCase();
    if (st === 'intro') return det.ci === 0 ? T('東西會「變身」！有的只是<b>換衣服</b>（物理變化），還是原來的東西；有的<b>變成別人</b>（化學變化），變出新的東西。把卡片<b>拖到左邊或右邊</b>！', 'Things can transform! Some just get <b>new clothes</b> (a physical change) and stay the same stuff; others become <b>someone new</b> (a chemical change). <b>Drag each card left or right!</b>') : c.time ? T(`<b>${L(CASE_TEXT[c.id].name)}</b>：每張卡只有 <b>${c.time} 秒</b>，連續答對會有連擊加分！`, `<b>${L(CASE_TEXT[c.id].name)}</b>: just <b>${c.time} seconds</b> per card, and a streak scores bonus points!`) : '';
    if (st === 'card') return T('想一想：變完以後，<b>還是原來的東西嗎？</b>還是<b>變出新的東西</b>了？', 'Think: afterwards, is it <b>still the same stuff</b>, or has <b>something new</b> been made?');
    if (st === 'reveal') {
      const id = card(), k = M.change(id).kind;
      const head = det.ok ? T('<b>答對了！</b>', '<b>Right!</b>') : det.timeout ? T(`<b>時間到！</b>這是<b>${L(SIDE[k].name)}</b>。`, `<b>Time’s up!</b> This is <b>${L(SIDE[k].name)}</b>.`) : T(`<b>其實是${L(SIDE[k].name)}！</b>`, `<b>It’s actually ${L(SIDE[k].name).toLowerCase()}!</b>`);
      return `${head} ${L(CH[id].why)}`;
    }
    if (st === 'lost') return T('<b>愛心用完了！</b>記住這個祕訣：<b>還是同一種東西＝換衣服；變出新東西、變不回去＝變成別人。</b>再辦一次！', '<b>Out of hearts!</b> Remember: <b>same stuff = new clothes; something new that can’t go back = someone new.</b> Try the case again!');
    if (st === 'done') {
      if (M.CASES.every((k) => cases[k.id] !== undefined)) return T('<b>三個案件都破了！</b>你是真正的變身偵探。不管怎麼變，<b>原子積木一顆都不會少</b>，只是換了排法。', '<b>All three cases solved!</b> You are a true change detective. However things change, <b>not a single atom block is lost</b>; they are just arranged differently.');
      return T(`<b>破案了！</b>得到 ${det.score} 分，最高連擊 ${det.maxCombo}。下一個案件更難喔！`, `<b>Case closed!</b> ${det.score} points, best streak ${det.maxCombo}. The next case is harder!`);
    }
    return '';
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('煙火紀錄卡', 'Firework record cards')}<span>${records.length} / ${REC_IDS.length}</span></h3>
      <div class="row recs">${REC_IDS.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${fw.fresh === id ? ' fresh' : ''}${fw.showRec === id ? ' on' : ''}" aria-pressed="${fw.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><b>${Array.isArray(R.tag) ? L(R.tag) : R.tag}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${fw.showRec ? `<p class="fact">${REC[fw.showRec].ico} ${records.includes(fw.showRec) ? L(REC[fw.showRec].text) : T(`還沒拿到。${L(REC[fw.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[fw.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starRow = (n, max = 3) => '★'.repeat(n) + '☆'.repeat(max - n);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'show') {
      const lv = lvNow(), top = unlockedLevel(), st = fw.stage, o = order(), playing = busy();
      const fireLabel = st === 'fly' ? `💥 ${T('炸開！', 'Burst!')}` : `🔥 ${T('按住點引信', 'Hold to light')}`;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🎆 ${T('開始表演！', 'Start the show!')}</button>` : ''}
        ${playing ? `<div class="bench">
            <div class="shell" role="group" aria-label="${T('煙火彈裡的星火球', 'Stars in the shell')}">${Array.from({ length: M.SLOTS }, (_, i) => { const id = fw.slots[i]; return `<button type="button" class="slot${id ? ' full' : ''}" data-slot="${i}" ${!id || st !== 'load' || fw.demo ? 'disabled' : ''} aria-label="${id ? T(`拿掉${L(ELT[id].name)}`, `Remove ${L(ELT[id].name)}`) : T('空的', 'Empty')}">${id ? `<span class="dot" style="background:${seen.includes(id) ? M.HEX[M.el(id).color] : '#5a6478'}"></span><b>${M.el(id).sym}</b>` : '＋'}</button>`; }).join('')}</div>
            <div class="jars" role="group" aria-label="${T('金屬罐', 'Metal jars')}">${M.ELEMENTS.map((e, i) => `<button type="button" class="jar" data-el="${e.id}" ${st !== 'load' || fw.slots.length >= M.SLOTS || fw.demo ? 'disabled' : ''}><span class="dot" style="background:${seen.includes(e.id) ? M.HEX[e.color] : '#5a6478'}">${seen.includes(e.id) ? '' : '?'}</span><b>${e.sym}</b><span>${L(ELT[e.id].name)}</span><kbd>${i + 1}</kbd></button>`).join('')}</div>
          </div>
          <button class="cta fire${st === 'fly' ? ' go' : ''}" id="fire" type="button" ${(st === 'load' && fw.slots.length >= M.SLOTS) || st === 'fly' ? '' : 'disabled'} ${fw.demo ? 'disabled' : ''}>${fireLabel}</button>
          <p class="keys">${T('鍵盤：1–4 裝星火球、⌫ 拿掉、按住空白鍵點引信、再按空白鍵炸開', 'Keyboard: 1–4 load stars, ⌫ remove, hold Space to light, press Space again to burst')}</p>` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再放一次', 'Fixed it, try again')}</button>${fw.fails >= 2 && !fw.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'clear' ? (fw.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : `<div class="result"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${T(`第 ${fw.lv + 1} 關過關！`, `Level ${fw.lv + 1} clear!`)}${fw.best ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small>${T(`完美 ${fw.perfects} / ${lv.orders.length} 發`, `${fw.perfects} / ${lv.orders.length} perfect`)}</small></h3><span class="stars" aria-label="${T(`${fw.stars} 顆星`, `${fw.stars} stars`)}">${starRow(fw.stars)}</span></div></div>
          ${fw.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[fw.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[fw.lv + 1].id].name)} →`)}</button>` : `<button class="cta next" id="next" type="button">${T('下一步：變身偵探 →', 'Next: change detective →')}</button>`}
          <button class="ghost" id="retry" type="button">⟲ ${T('再放一次，拿更多星星', 'Play again for more stars')}</button>`) : ''}
        <div class="levels five" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${isCleared(i) ? 'got' : ''}" aria-pressed="${fw.lv === i}" ${i > top || playing ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${isCleared(i) ? `<i>${'★'.repeat(cleared[i])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startShow());
      panel.querySelectorAll('#retry').forEach((b) => b.addEventListener('click', () => { if (fw.demo && fw.stage === 'clear') { fw.tries++; startShow(); } else if (fw.stage === 'clear') { startShow(); } else retry(); }));
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => { selectLevel(fw.lv + 1); });
      $('#next')?.addEventListener('click', () => setTab('det'));
      panel.querySelectorAll('[data-el]').forEach((b) => { b.onclick = () => addStar(b.dataset.el); });
      panel.querySelectorAll('[data-slot]').forEach((b) => { b.onclick = () => removeStar(+b.dataset.slot); });
      bindFire($('#fire'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      showKey = ''; updateShow();
    } else {
      const st = det.stage, c = detCase(), top = unlockedCase(), all = M.CASES.every((k) => cases[k.id] !== undefined);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${detTalk()}</p></div>
        ${st === 'intro' ? `<button class="cta" id="start" type="button">🔍 ${T(`開始辦案：${L(CASE_TEXT[c.id].name)}`, `Start: ${L(CASE_TEXT[c.id].name)}`)}</button>` : ''}
        ${st === 'card' ? `<div class="sort"><button type="button" id="phys" class="phys">👕 ${L(SIDE.phys.name)}<small>${L(SIDE.phys.sci)}</small></button><button type="button" id="chem" class="chem">🦸 ${L(SIDE.chem.name)}<small>${L(SIDE.chem.sci)}</small></button></div><p class="keys">${T('鍵盤：← 換衣服、→ 變成別人', 'Keyboard: ← new clothes, → someone new')}</p>` : ''}
        ${st === 'reveal' ? `<button class="cta next" id="nextc" type="button">${det.hearts <= 0 ? T('看結果 →', 'See result →') : det.k < det.deck.length - 1 ? T('下一張 →', 'Next card →') : T('破案！ →', 'Close the case! →')}</button>` : ''}
        ${st === 'done' ? `<div class="result"><div class="head"><span class="big">🏅</span><h3>${T(`${L(CASE_TEXT[c.id].name)}：破案！`, `${L(CASE_TEXT[c.id].name)}: solved!`)}${det.best ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small>${T(`${det.score} 分・最高連擊 ${det.maxCombo}・剩 ${det.hearts} 顆愛心`, `${det.score} points · best streak ${det.maxCombo} · ${det.hearts} hearts left`)}</small></h3></div></div>
          ${det.ci < M.CASES.length - 1 ? `<button class="cta next" id="nextcase" type="button">${T(`下一個案件：${L(CASE_TEXT[M.CASES[det.ci + 1].id].name)} →`, `Next case: ${L(CASE_TEXT[M.CASES[det.ci + 1].id].name)} →`)}</button>` : ''}
          <button class="ghost" id="again" type="button">⟲ ${T('再辦一次，挑戰高分', 'Play again for a high score')}</button>` : ''}
        ${st === 'lost' ? `<button class="cta" id="again" type="button">🔍 ${T('再辦一次', 'Try the case again')}</button>` : ''}
        ${all ? `<div class="badge"><span class="big">🕵️</span><b>${T('變身偵探', 'Change detective')}</b><span>${T('三個案件都破了！', 'All three cases solved!')}</span></div>` : ''}
        <div class="meters three">
          <div class="meter"><span>${T('愛心', 'Hearts')}</span><b>${'❤️'.repeat(Math.max(0, det.hearts))}${'🤍'.repeat(M.HEARTS - Math.max(0, det.hearts))}</b></div>
          <div class="meter"><span>${T('分數', 'Score')}</span><b>${det.score}</b></div>
          <div class="meter"><span>${T('連擊', 'Streak')}</span><b>🔥 ${det.combo}</b></div>
        </div>
        <div class="levels" role="group" aria-label="${T('案件', 'Cases')}">${M.CASES.map((k, i) => `<button type="button" data-case="${i}" class="${cases[k.id] !== undefined ? 'got' : ''}" aria-pressed="${det.ci === i}" ${i > top || st === 'card' || st === 'reveal' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : CASE_TEXT[k.id].ico}</span><span>${i + 1}. ${L(CASE_TEXT[k.id].short)}</span>${cases[k.id] !== undefined ? `<i>${cases[k.id]}</i>` : ''}</button>`).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          ${M.CASES.map((k) => `<li class="${cases[k.id] !== undefined ? 'done' : ''}">${T(`破了「${L(CASE_TEXT[k.id].name)}」`, `Solve “${L(CASE_TEXT[k.id].name)}”`)}</li>`).join('')}
          <li class="${det.maxCombo >= 5 || load('kidsci-fireworks-combo5', false) ? 'done' : ''}">${T('連續答對 5 張', 'Get 5 right in a row')}</li>
        </ul>`;
      if (det.maxCombo >= 5) save('kidsci-fireworks-combo5', true);
      $('#start')?.addEventListener('click', startCase);
      $('#phys')?.addEventListener('click', () => answer('phys'));
      $('#chem')?.addEventListener('click', () => answer('chem'));
      $('#nextc')?.addEventListener('click', nextCard);
      $('#nextcase')?.addEventListener('click', () => { selectCase(det.ci + 1); });
      $('#again')?.addEventListener('click', startCase);
      panel.querySelectorAll('[data-case]').forEach((b) => { b.onclick = () => selectCase(+b.dataset.case); });
      updateDet();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { fw.showRec = fw.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  /** 同一顆按鈕：裝好時「按住」點引信，飛起來以後「按一下」炸開。 */
  function bindFire(el) {
    if (!el) return;
    const on = (e) => {
      if (el.disabled) return; ac(); e.preventDefault();
      if (fw.stage === 'fly') { doBurst(); return; }
      try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      fw.held.btn = true; el.classList.add('down');
    };
    const off = () => { fw.held.btn = false; el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  let showKey = '';
  function updateShow() {
    if (tab !== 'show' || !$('#talk')) return;
    const talk = showTalk(), key = `${talk}|${inZone()}|${holding()}|${fw.stage}`;
    if (key === showKey) return; showKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#fire')?.classList.toggle('alert', inZone());
    $('#fire')?.classList.toggle('on', fw.stage === 'load' && holding());
    const o = order();
    canvas?.setAttribute('aria-label', T(`夜空和河邊的觀眾。訂單：${wantName(o.want)}，炸開區在 ${o.band[0]} 到 ${o.band[1]} 格高。${fw.stage === 'fly' ? `煙火彈現在 ${Math.round(fw.h)} 格高。` : ''}`, `Night sky with a crowd by the river. Order: ${wantName(o.want)}, burst zone from ${o.band[0]} to ${o.band[1]} units high.${fw.stage === 'fly' ? ` The shell is ${Math.round(fw.h)} units high.` : ''}`));
  }
  let detKey = '';
  function updateDet() {
    if (tab !== 'det') return;
    const key = `${det.stage}|${det.k}`;
    if (key === detKey) return; detKey = key;
    const id = card();
    canvas?.setAttribute('aria-label', det.stage === 'card' && id ? T(`卡片：${L(CH[id].name)}。左邊是換衣服（物理變化），右邊是變成別人（化學變化）。`, `Card: ${L(CH[id].name)}. Left is new clothes (physical change), right is someone new (chemical change).`) : T('變身偵探：左邊是換衣服的衣櫃，右邊是變成別人的變身門。', 'Change detective: a wardrobe for new clothes on the left, a transformation door for someone new on the right.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (busy()) resetShow();
    if (det.stage === 'card' || det.stage === 'reveal') det.stage = 'intro';
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0; detKey = '';
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = 'none'; $('.stage-note').hidden = tab === 'det';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', '<span class="gp-x">Experiment </span>game')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('夜空舞會', 'A dance in the night sky')}</p>
          <h1>${T('煙火師的<em>化學密碼</em>', "The firework maker's <em>chemistry code</em>")}</h1>
          <p class="sub">${T('煙火的顏色藏在金屬原子裡！裝對星火球、點引信、在對的高度炸開，再看看東西是「換衣服」還是「變成別人」。', 'Firework colours hide inside metal atoms! Load the right stars, light the fuse and burst at the right height. Then find out whether things just change clothes or become someone new.')}</p>
          <p class="safety" role="note">⚠️ ${T('煙火和火藥非常危險，小朋友<b>不要自己點煙火</b>，要有大人陪、在合法的地方遠遠地看。在這裡用手指放就好！', 'Fireworks and gunpowder are very dangerous. Kids must <b>never light fireworks</b> themselves, and should only watch from far away at legal displays with a grown-up. Set them off here, with your finger!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="show" aria-selected="${tab === 'show'}"><span class="n">1</span><span class="t">🎆 ${T('煙火師挑戰', 'Firework maker')}<small>${T('裝星火球、點引信、炸開！', 'Load, light, burst!')}</small></span></button>
          <button type="button" role="tab" data-tab="det" aria-selected="${tab === 'det'}"><span class="n">2</span><span class="t">🔄 ${T('變身偵探', 'Change detective')}<small>${T('換衣服還是變成別人？', 'New clothes or someone new?')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('夜空舞台', 'Night-sky stage')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('煙火的三個祕密', 'Three firework secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🌈</div><h3>${T('原子的變裝派對', "The atoms' costume party")}</h3><p>${T('煙火燒起來好熱，金屬原子吸了熱變得好興奮，再把多出來的能量變成光放出來。每種金屬的光有自己的顏色：鍶紅、鈉黃、鋇綠、銅藍；鍶加銅就是紫色。', 'A burning firework is very hot. Its metal atoms soak up the heat, get excited and give the extra energy off as light. Each metal has its own colour: strontium red, sodium yellow, barium green, copper blue, and strontium with copper makes purple.')}</p></article>
            <article><div class="ico">🔥</div><h3>${T('點火要「推一把」', 'Lighting needs a push')}</h3><p>${T('火藥放著不會自己燒起來，要引信給它一點熱，這叫「活化能」。就像把球推過小山丘，過了山頂就自己滾下去，一路燒完。', 'Gunpowder will not burn on its own. The fuse has to give it some heat first, called activation energy. It is like pushing a ball over a little hill: once it is over the top it rolls on by itself and burns all the way.')}</p></article>
            <article><div class="ico">🧱</div><h3>${T('原子積木不會少', 'No atom blocks go missing')}</h3><p>${T('化學變化就像把樂高積木拆開，重新組成新東西：原子的種類和數量都不變，只是換了排法。烤蛋糕、吃飯消化、汽車引擎，都是化學變化。', 'A chemical change is like taking LEGO bricks apart and building something new: the kinds and numbers of atoms stay the same, only the arrangement changes. Baking a cake, digesting food and a car engine are all chemical changes.')}</p></article>
          </div>
          <p class="more">${T('物理變化只是「換衣服」：冰融化、紙撕開，東西還是同一種，常常還能變回來；化學變化是「變成別人」：木頭燒成炭、鐵生鏽，變出了新的東西。', 'A physical change is just “new clothes”: melting ice or tearing paper leaves the same stuff, which can often change back. A chemical change makes “someone new”: wood burning to charcoal or iron rusting creates new substances.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：樂高積木的變身遊戲、點燃引信的活化能、煙火的構造、繽紛的焰色，還有生活裡的化學反應。物理變化和化學變化在 EP.54〈物質的變身遊戲〉聽得到更多。', 'This experiment game goes with this episode of Science Good Listen: LEGO-brick transformations, the activation energy of a lit fuse, how a firework is built, dazzling flame colours and the chemistry in everyday life. Hear more about physical and chemical changes in EP.54, “The transformation game of matter”.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的原子實驗島聽故事', 'Listen on Atom Lab Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/54/">🎧 EP.54 ${T('物質的變身遊戲', 'The transformation game of matter')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); showKey = ''; detKey = '';
    canvas.style.touchAction = 'none'; $('.stage-note').hidden = tab === 'det';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'show') {
        if (fw.stage === 'ready') { startShow(); return; }
        if (fw.demo) return;
        if (fw.stage === 'fly') { doBurst(); return; }
        if (fw.stage === 'load' && fw.slots.length >= M.SLOTS) { ac(); fw.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (det.stage === 'card') {
        const x = wx(px), y = wy(py);
        if (Math.abs(x - det.cardX) < 120 && Math.abs(y - CARD_Y) < 130) { ac(); det.drag = { px, start: det.cardX }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        else if (x < -150) answer('phys'); else if (x > 150) answer('chem');
      } else if (det.stage === 'intro') startCase();
      else if (det.stage === 'reveal' && det.at > 0.8) nextCard();
    };
    canvas.onpointermove = (e) => { if (det.drag && tab === 'det') { const r = canvas.getBoundingClientRect(); det.cardX = clamp(det.drag.start + (e.clientX - r.left - det.drag.px) / cam.s, -260, 260); } };
    canvas.onpointerup = canvas.onpointercancel = () => {
      fw.held.cv = false;
      if (det.drag && tab === 'det') { const x = det.cardX; det.drag = null; if (x < -95) answer('phys'); else if (x > 95) answer('chem'); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：煙火師用 1–4 裝星火球、⌫ 拿掉、空白鍵按住點引信／按一下炸開；偵探用 ← →、Enter 下一張
  const K_FIRE = [' ', 'Enter', 'ArrowUp'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, free = t === document.body || t === canvas || (t.id === 'fire');
    if (tab === 'show' && fw.stage === 'load' && !fw.demo && !(t.closest && t.closest('a, summary, input'))) {
      if (/^[1-4]$/.test(e.key)) { addStar(M.ELEMENTS[+e.key - 1].id); e.preventDefault(); return; }
      if (e.key === 'Backspace' || e.key === 'Delete') { removeStar(); e.preventDefault(); return; }
    }
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-case], [data-el], [data-slot], #retry, #go, #demo, #nextlv, #next, #start, #again, #nextc, #nextcase, #phys, #chem')) return;
    if (tab === 'show') {
      if (!free) return;
      if (K_FIRE.includes(e.key) || e.key === 'ArrowDown') {
        if (fw.stage === 'ready' && !e.repeat) { startShow(); e.preventDefault(); }
        else if (fw.stage === 'load' && !fw.demo) { fw.held.key = true; e.preventDefault(); }
        else if (fw.stage === 'fly' && !fw.demo) { if (!e.repeat) doBurst(); e.preventDefault(); }
        else if (busy()) e.preventDefault();
      }
    } else if (free) {
      if (det.stage === 'card' && (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A')) { answer('phys'); e.preventDefault(); }
      else if (det.stage === 'card' && (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D')) { answer('chem'); e.preventDefault(); }
      else if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { if (det.stage === 'reveal') nextCard(); else if (det.stage === 'intro') startCase(); else return; e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => { if (K_FIRE.includes(e.key) || e.key === 'ArrowDown') fw.held.key = false; });
  window.addEventListener('blur', () => { fw.held = { btn: false, cv: false, key: false }; det.drag = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'show') { stepShow(dt); drawShow(); } else { stepDet(dt); drawDet(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (Object.keys(cleared).length) { fw.lv = unlockedLevel(); resetShow(); }
  { const uc = unlockedCase(); det.ci = uc; }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__fireworks = { fw, det, M, startShow, retry, demo, addStar, removeStar, doBurst, selectLevel, setTab, startCase, answer, nextCard, selectCase, launch, play(i) { if (i !== undefined) { fw.lv = i; } resetShow(); fw.stage = 'ready'; startShow(); fw.auto = true; }, solve() { if (det.stage === 'card') answer(M.change(card()).kind); }, showcase() { if (tab !== 'show') setTab('show'); fw.lv = 4; resetShow(); fx.noCloud = true; fw.demo = true; fw.stage = 'clear'; fx.finale = 8; fx.cheer = 8; [['red', -170, -330], ['purple', 10, -400], ['green', 150, -300], ['yellow', -40, -250], ['blue', 200, -420]].forEach(([c, x, y], i) => setTimeout(() => bloom(x, y, [c], 0.9), i * 120)); renderPanel(); }, get records() { return records; }, get cleared() { return cleared; }, get cases() { return cases; }, get seen() { return seen; }, get cam() { return cam; } };
})();
