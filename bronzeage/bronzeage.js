'use strict';
// 青銅商船大冒險——倒銅加錫、拉風箱、倒進模子、開商船載錫、失蠟法、烏魯布倫號（青銅工坊＋商船），再到金屬偵探（成分儀、星際刀、后母戊鼎）。規則和數字來自 bronzeage-model.js。
(() => {
  const C = window.CONFIG, M = window.BronzeageModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'forge';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const pct = (v) => `${(Math.round(v * 10) / 10).toFixed(1)}%`;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    mix: { ico: '🗡️', name: ['第一把青銅劍', 'Your first bronze sword'], short: ['配方', 'Recipe'] },
    heat: { ico: '🔥', name: ['自己拉風箱', 'Work the bellows'], short: ['風箱', 'Bellows'] },
    tin: { ico: '⛵', name: ['開船去載錫', 'Sail for tin'], short: ['載錫', 'Tin run'] },
    wax: { ico: '🕯️', name: ['失蠟法小銅牛', 'A lost-wax bronze ox'], short: ['失蠟法', 'Lost wax'] },
    ulu: { ico: '🚢', name: ['大挑戰：烏魯布倫號', 'Big challenge: the Uluburun ship'], short: ['烏魯布倫', 'Uluburun'] },
  };
  const READY = {
    mix: ['你是青銅匠！<b>按住「🟤 銅」</b>倒進坩堝，再<b>按住「⚪ 錫」</b>加一點點。上面的指針到<b>綠色區</b>，就<b>點「倒進模子」</b>！', 'You are a bronzesmith! <b>Hold “🟤 Copper”</b> to fill the crucible, then <b>hold “⚪ Tin”</b> to add a little. When the pointer at the top is in the <b>green zone</b>, <b>tap “Pour into the mould”</b>!'],
    heat: ['這次要自己<b>拉風箱</b>：點一下送一次風，火就更旺。溫度進到溫度計的<b>綠色區</b>再倒；超過<b>紅線</b>就太燙了！真的熔化的金屬超過一千度，小朋友千萬不要自己做。', 'This time you work the <b>bellows</b> yourself: each tap blows air and the fire gets hotter. Pour when the thermometer is in the <b>green zone</b>; above the <b>red line</b> is too hot! Real molten metal is over a thousand degrees, so never try this yourself.'],
    tin: ['錫用完了！錫礦很少，要<b>開船</b>去遠方載。先<b>點錫錠</b>搬上船（至少 4 塊），看船越來越低；再出海，<b>躲開礁石和暴風雨</b>！', 'Out of tin! Tin is rare, so you must <b>sail</b> far away for it. First <b>tap the tin ingots</b> to load them (at least 4) and watch the ship sink lower. Then head out to sea and <b>dodge the reefs and storms</b>!'],
    wax: ['這次要鑄一隻<b>小青銅牛</b>：先<b>捏蠟模</b>、<b>包泥</b>，再<b>加熱</b>讓蠟流出來，留下空空的模子，倒進青銅，最後<b>敲開泥殼</b>！', 'This time you cast a <b>little bronze ox</b>: <b>shape it in wax</b>, <b>cover it in clay</b>, <b>heat it</b> so the wax runs out and leaves a hollow mould, pour in the bronze, then <b>crack the clay open</b>!'],
    ulu: ['大挑戰：西元前 1300 年左右的<b>烏魯布倫號</b>！把<b>銅錠和錫錠</b>搬上船，要能做青銅（大約 <b>10 比 1</b>），又不能超重；再繞過危險的<b>烏魯布倫海角</b>！', 'The big challenge: the <b>Uluburun ship</b>, around 1300 BC! Load <b>copper and tin ingots</b> in the right amounts for bronze (about <b>10 to 1</b>) without overloading, then sail round the dangerous <b>Uluburun cape</b>!'],
  };
  const FAIL = {
    short: ['<b>模子沒填滿！</b>青銅不夠，倒出來是一把小短劍，連木樁都碰不到。', '<b>The mould was not full!</b> There was not enough bronze, so you got a tiny stub of a sword that cannot even reach the post.'],
    cold: ['<b>太冷了！</b>金屬在半路就凝固，劍只有半截，坑坑疤疤，一砍就斷。', '<b>Too cold!</b> The metal froze halfway, so the sword is half-made and lumpy, and it breaks at the first chop.'],
    hot: ['<b>太燙了！</b>金屬冒泡、吸進好多氣，冷了以後劍裡都是小洞（氣孔），一砍就斷。', '<b>Too hot!</b> The metal bubbled and soaked up gas, so the cooled sword is full of tiny holes and snaps at the first chop.'],
    bend: ['<b>劍彎了！</b>錫太少，金屬太軟，一砍木樁就彎得像麵條。', '<b>The sword bent!</b> Too little tin left the metal soft, so it folded like a noodle on the post.'],
    snap: ['<b>劍碎了！</b>錫太多，青銅變得又硬又脆，一砍就裂成好幾塊。', '<b>The sword shattered!</b> Too much tin made the bronze hard but brittle, and it cracked into pieces.'],
    wax: ['<b>噗嘶——！</b>模子裡還有蠟，滾燙的青銅一倒進去，蠟變成煙噴出來，小牛全是破洞。', '<b>Pfsssht!</b> There was still wax in the mould. The hot bronze turned it into smoke that blasted out, and the ox is full of holes.'],
    crack: ['<b>啪！泥殼烤裂了！</b>蠟早就流光了，你還一直烤，泥殼裂開，青銅會漏出來。', '<b>Crack! The clay split!</b> The wax had already run out but you kept heating, so the clay cracked and would leak bronze.'],
    storm: ['<b>船沉了！</b>船吃水太深，大浪一直打進船裡，水手來不及舀。', '<b>The ship sank!</b> It sat too low in the water and the big waves kept pouring in faster than the crew could bail.'],
    reef: ['<b>撞到礁石，破了好幾個洞，船沉了！</b>', '<b>You hit the reefs, the hull was holed and the ship sank!</b>'],
    over: ['<b>咕嚕咕嚕……還沒出港就沉了！</b>貨太重，水淹過了船邊的<b>紅色載重線</b>。', '<b>Glug glug… it sank before leaving port!</b> The cargo was too heavy and the water rose over the <b>red load line</b>.'],
  };
  const FIX = {
    short: ['改進：坩堝裡的金屬要超過<b>虛線</b>再倒。', 'Fix: fill the crucible past the <b>dashed line</b> before you pour.'],
    cold: ['改進：<b>拉風箱</b>，等溫度進到<b>綠色區</b>再倒。加了錫，熔點會變低喔！', 'Fix: <b>work the bellows</b> until the temperature is in the <b>green zone</b>. Adding tin lowers the melting point!'],
    hot: ['改進：溫度一進<b>綠色區</b>就放開風箱、馬上倒，不要超過紅線。', 'Fix: as soon as you reach the <b>green zone</b>, stop pumping and pour. Do not go past the red line.'],
    bend: ['改進：多加一點<b>錫</b>，讓指針到<b>綠色區</b>（大約九份銅一份錫）。', 'Fix: add a little more <b>tin</b> until the pointer is in the <b>green zone</b> (about nine parts copper to one part tin).'],
    snap: ['改進：<b>多加銅</b>把比例拉回綠色區，或按「倒掉重來」。', 'Fix: <b>add more copper</b> to bring the mix back to the green zone, or press “Start over”.'],
    wax: ['改進：一直<b>加熱</b>，等蠟條<b>歸零</b>再去倒青銅。', 'Fix: keep <b>heating</b> until the wax bar reaches <b>zero</b>, then pour the bronze.'],
    crack: ['改進：蠟條一歸零，就<b>放開加熱</b>，按「去倒青銅」。', 'Fix: when the wax bar hits zero, <b>stop heating</b> and press “Pour the bronze”.'],
    storm: ['改進：<b>開出深色的暴風雨</b>，從風平浪靜的地方走；或少載一點，讓船邊高出水面多一點。', 'Fix: <b>steer out of the dark storms</b> into calm water, or carry a little less so the ship sits higher.'],
    reef: ['改進：<b>按住 ⬆ ⬇ 或用手指拖船</b>，從礁石的縫鑽過去。貨越重轉得越慢，要早一點轉！', 'Fix: <b>hold ⬆ ⬇ or drag the ship</b> through the gaps. A heavy ship turns slowly, so turn early!'],
    over: ['改進：少載一點，讓水面停在<b>紅線以下</b>。', 'Fix: load less so the water stays <b>below the red line</b>.'],
  };
  const CLEAR = {
    mix: ['<b>噹！好硬的青銅劍！</b>純銅太軟，加大約十分之一的錫，就變成又硬又不容易斷的<b>青銅</b>。這是人類最早的「混搭實驗」！', '<b>Clang! A tough bronze sword!</b> Pure copper is too soft, but add about one part tin to nine of copper and you get hard, tough <b>bronze</b>: one of humanity’s first great mixing experiments!'],
    heat: ['<b>鑄得漂亮！</b>加了錫，熔點從純銅的 1085 度降到大約 1000 度，比較好熔、也比較好倒進模子。', '<b>Beautiful casting!</b> Adding tin lowers the melting point from 1085 °C for pure copper to about 1000 °C, so it melts and pours more easily.'],
    tin: ['<b>錫運到了！</b>錫礦很少，只在少數地方有。為了錫，古人開出了好幾千公里的貿易路線，這是人類最早的「全球化」！', '<b>The tin has arrived!</b> Tin ore is rare and found in only a few places. For tin, ancient people opened trade routes thousands of kilometres long: the first “globalisation”!'],
    wax: ['<b>小青銅牛出爐！</b>失蠟法可以鑄出好複雜的形狀。蠟模用一次就沒了，所以每一隻都是獨一無二的。', '<b>Your bronze ox is ready!</b> Lost-wax casting can make very complicated shapes. Each wax model is used up, so every ox is one of a kind.'],
    ulu: ['<b>你繞過海角了！</b>真正的烏魯布倫號沒那麼幸運，大約 3300 年前在這附近沉了。1982 年潛水員發現它：大約 10 噸銅、1 噸錫，剛好 10 比 1！', '<b>You rounded the cape!</b> The real Uluburun ship was not so lucky: it sank near here about 3,300 years ago. Divers found it in 1982 with about 10 tonnes of copper and 1 tonne of tin: exactly 10 to 1!'],
  };
  const REC = {
    bronze: { ico: '🗡️', name: ['九份銅一份錫', 'Nine copper, one tin'], text: ['純銅很軟，加大約十分之一的錫就變成青銅：比較硬、不容易斷，熔點也比較低、好鑄造。錫太多反而會變脆。', 'Pure copper is soft. Add about one part tin to nine parts copper and you get bronze: harder, tougher, and easier to cast because it melts at a lower temperature. Too much tin makes it brittle.'], how: ['過第 1 關', 'Clear level 1'], date: ['約 5000 年前', 'c. 5,000 years ago'] },
    tin: { ico: '🐫', name: ['錫之路', 'The tin road'], text: ['2022 年的研究發現，烏魯布倫號的錫大約三分之一來自幾千公里外的中亞（烏茲別克的礦場），其他來自土耳其的山區。錫是一站一站換手運來的。', 'A 2022 study found that about a third of the Uluburun tin came from Central Asia, thousands of kilometres away (a mine in Uzbekistan), and the rest from the mountains of Turkey. It changed hands many times on the way.'], how: ['過第 3 關', 'Clear level 3'], date: ['2022 研究', '2022 study'] },
    wax: { ico: '🕯️', name: ['失蠟法', 'Lost-wax casting'], text: ['用蠟做出形狀、包上泥、加熱讓蠟流出來，留下空的模子，再倒進青銅，最後敲開泥殼。一個蠟模只能鑄一次，但可以做出很複雜的形狀。', 'Make the shape in wax, cover it in clay, heat it so the wax runs out, pour bronze into the hollow and crack the clay away. Each wax model is used once, but the shapes can be very detailed.'], how: ['過第 4 關', 'Clear level 4'], date: ['古代', 'Ancient'] },
    wreck: { ico: '🚢', name: ['烏魯布倫號', 'The Uluburun ship'], text: ['大約西元前 1300 年，一艘商船沉在土耳其的烏魯布倫海角。1982 年，採海綿的潛水員說看到「有耳朵的金屬餅乾」，其實是牛皮形的銅錠！船上大約有 10 噸銅、1 噸錫，還有玻璃、象牙、烏木和很多國家的東西。', 'Around 1300 BC a merchant ship sank off Cape Uluburun in Turkey. In 1982 a sponge diver reported “metal biscuits with ears”: oxhide-shaped copper ingots! It carried about 10 tonnes of copper, 1 tonne of tin, plus glass, ivory, ebony and goods from many lands.'], how: ['沉船一次，或過第 5 關', 'Sink once, or clear level 5'], date: ['約前 1300', 'c. 1300 BC'] },
    collapse: { ico: '🏚️', name: ['青銅時代大崩潰', 'The Bronze Age collapse'], text: ['大約西元前 1200 年，長期乾旱、飢荒、戰亂和貿易斷掉一起發生，錫運不過來，地中海東邊很多王國在幾十年內倒下。之後，人類開始大量用鐵（下一集 SP.39）。', 'Around 1200 BC long droughts, famine, wars and broken trade routes all struck together. Tin stopped arriving and many kingdoms around the eastern Mediterranean fell within a few decades. Afterwards people turned to iron (next episode, SP.39).'], how: ['過第 5 關', 'Clear level 5'], date: ['約前 1200', 'c. 1200 BC'] },
    dagger: { ico: '🌠', name: ['圖坦卡門的星際刀', 'Tutankhamun’s space dagger'], text: ['埃及法老圖坦卡門的墓裡有一把鐵刀。2016 年科學家用 X 光螢光分析，發現刀刃的鎳大約 11%、還有鈷，是隕石做的。2022 年的研究推測它是用比較低的溫度鍛造的。', 'Tutankhamun’s tomb held an iron dagger. In 2016 scientists used X-ray fluorescence and found the blade has about 11% nickel plus some cobalt: it was made from a meteorite. A 2022 study suggests it was forged at a fairly low temperature.'], how: ['金屬偵探：找出天上來的刀', 'Metal detective: find the sky dagger'], date: ['2016 研究', '2016 study'] },
    ding: { ico: '🏺', name: ['后母戊鼎', 'The Houmuwu ding'], text: ['商朝的大方鼎，重 832.84 公斤，是目前知道最重的古代青銅器之一，現在收藏在中國國家博物館。它是用好幾塊泥範拼起來鑄的（塊範法）。', 'A huge square cauldron from the Shang dynasty, weighing 832.84 kg: one of the heaviest ancient bronzes known, now in the National Museum of China. It was cast in a mould made of many clay pieces fitted together.'], how: ['金屬偵探：鑄好大鼎', 'Metal detective: cast the ding'], date: ['商朝', 'Shang dynasty'] },
  };
  // 金屬偵探
  const ART = {
    axe: { ico: '🪓', name: ['冰人奧茨的銅斧', 'Ötzi the Iceman’s axe'], fact: ['5000 多年前冰人奧茨帶在身上的斧頭，斧刃幾乎是純銅（99.7%）。', 'The axe Ötzi the Iceman carried over 5,000 years ago. Its blade is almost pure copper (99.7%).'] },
    sword: { ico: '🗡️', name: ['青銅劍', 'A bronze sword'], fact: ['一把青銅劍（遊戲的例子）：大約九份銅、一份錫。', 'A bronze sword (a game example): about nine parts copper to one part tin.'] },
    tut: { ico: '🌠', name: ['圖坦卡門的匕首', 'Tutankhamun’s dagger'], fact: ['鐵裡有大約 11% 的鎳：這是<b>隕鐵</b>，從天上掉下來的！', 'The iron holds about 11% nickel: this is <b>meteoritic iron</b>, fallen from the sky!'] },
    knife: { ico: '🔪', name: ['鐵器時代的鐵刀', 'An Iron Age knife'], fact: ['從礦石煉出來的鐵（遊戲的例子）：鎳很少，不到 4%。', 'Iron smelted from ore (a game example): very little nickel, under 4%.'] },
    ding: { ico: '🏺', name: ['后母戊鼎的成分', 'The Houmuwu ding'], fact: ['商朝的后母戊鼎：銅大約 85%、錫大約 12%，還有一點鉛。', 'The Shang Houmuwu ding: about 85% copper and 12% tin, plus a little lead.'] },
  };
  const CLS = {
    cu: { ico: '🟤', name: ['純銅', 'Copper'] },
    bronze: { ico: '🟡', name: ['青銅', 'Bronze'] },
    iron: { ico: '⚫', name: ['一般的鐵', 'Iron'] },
    meteor: { ico: '🌠', name: ['隕鐵', 'Meteorite iron'] },
  };
  const EL = { Cu: ['銅', 'copper', '#d9773a'], Sn: ['錫', 'tin', '#cfd6da'], Fe: ['鐵', 'iron', '#8a95a3'], Ni: ['鎳', 'nickel', '#7fd6a8'], Co: ['鈷', 'cobalt', '#6f8cff'], Pb: ['鉛', 'lead', '#9a8fb8'] };
  const WRONG = {
    cu: ['銅很多、錫很少（不到 5%）才是<b>純銅</b>。', '<b>Copper</b> means lots of copper and almost no tin (under 5%).'],
    bronze: ['銅裡加了不少錫（超過 5%）才是<b>青銅</b>。', '<b>Bronze</b> is copper with quite a lot of tin (over 5%).'],
    iron: ['主要是鐵、鎳很少（不到 4%），才是<b>一般的鐵</b>。', '<b>Ordinary iron</b> is mostly iron with very little nickel (under 4%).'],
    meteor: ['主要是鐵、而且<b>鎳很多（超過 4%）</b>，才是隕鐵。', '<b>Meteorite iron</b> is mostly iron with <b>lots of nickel (over 4%)</b>.'],
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-bronzeage-records', []).filter((k) => REC[k]);
  let best = load('kidsci-bronzeage-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let detDone = load('kidsci-bronzeage-detective', {}); if (typeof detDone !== 'object' || !detDone || Array.isArray(detDone)) detDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, stage: 'ready', phase: 'forge', fs: null, ws: null, vs: null, cargo: {}, held: {}, keys: {}, req: {}, ty: null, demo: false, auto: false, memo: {}, endT: 0, aT: 0, result: null, stars: 0, newBest: false, fresh: null, showRec: null, tries: 1, crack: 0, revealT: 0, flowT: 0, slow: 0, wreckLog: false };
  const fr = { stage: 'scan', sel: null, scanT: 0, scanned: {}, sorted: {}, wrong: null, cu: 0, sn: 0, res: null, castT: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-bronzeage-records', records);
    return true;
  }
  const lvNow = () => M.level(cg.lv);

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, roar: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6;
        audio.out.connect(comp).connect(a.destination);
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
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.35, 0.2, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function clang() { tone('triangle', 1250, 1180, 0.9, 0.16); tone('sine', 1870, 1800, 1.1, 0.1); tone('sine', 2630, 2500, 0.6, 0.06); burst('highpass', 3000, 2000, 0.12, 0.2); buzz(60); }
  function thud() { tone('sine', 140, 50, 0.4, 0.4); burst('lowpass', 500, 80, 0.4, 0.4); buzz([80, 40, 80]); }
  function crash() { burst('highpass', 2500, 900, 0.5, 0.45); tone('triangle', 900, 300, 0.3, 0.12); tone('triangle', 1400, 500, 0.25, 0.1, 0.06); buzz([60, 30, 120]); }
  function hiss(d = 0.6, g = 0.12) { burst('highpass', 4000, 2500, d, g); }
  function splash() { burst('bandpass', 900, 300, 0.6, 0.35, 0, 0.8); }
  /** 持續的聲音（火、海浪）：level 0 就慢慢關掉。 */
  function setRoar(level, cutoff = 300) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start();
      audio.roar = { src, f, g };
    }
    const r = audio.roar;
    r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(Math.max(0.0001, level), t, 0.15);
    r.f.frequency.setTargetAtTime(cutoff, t, 0.15);
  }
  const stopRoar = () => setRoar(0);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRoar(); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, flash = 0;
  const VH = 640; let VW = 1000;
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() { VW = clamp((VH * cw) / ch, 560, 1100); const s = Math.min(cw / VW, ch / VH); cam = { s, ox: (cw - VW * s) / 2, oy: (ch - VH * s) / 2 }; }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 && !reduce ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 在世界座標寫字（字的大小也是世界單位），會自動不超出畫面左右。 */
  function txt(text, x, y, { size = 22, color = '#fff', align = 'center', weight = 800, outline = 'rgba(10,8,6,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width;
    const lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = VW - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const px = clamp(x, lo, Math.max(lo, hi));
    if (outline) { ctx.lineWidth = size * 0.22; ctx.strokeStyle = outline; ctx.strokeText(text, px, y); }
    ctx.fillStyle = color; ctx.fillText(text, px, y);
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 60, ch - 50) + live.length * 36}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vx *= 1 - dt; p.vy *= 1 - dt * 0.5; p.r += dt * 30; }
      else if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark' || p.kind === 'drop' || p.kind === 'chip') p.vy += 600 * dt;
      else if (p.kind === 'ingot') { p.vy += 900 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'smoke') { ctx.globalAlpha = a * 0.5; ctx.fillStyle = p.col || '#cfc8c0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#ffd36a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = p.col || '#bfe6ff'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.7, p.r, 0, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti' || p.kind === 'chip' || p.kind === 'ingot') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#e0a64a'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 520); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(5, 9), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 26; i++) { const a = rnd(6.28), v = rnd(80, 260); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function sparks(x, y, n = 30, col) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0.3), v = rnd(120, 420); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.5), rnd(0.3, 0.9), col); } }
  function smoke(x, y, n = 14, col) { for (let i = 0; i < n; i++) puff(x + rnd(-20, 20), y + rnd(-10, 10), rnd(-40, 40), rnd(-120, -40), 'smoke', rnd(10, 22), rnd(0.9, 1.8), col); }

  // ---------- 顏色 ----------
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const lerpCol = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], clamp(t, 0, 1)))).join(',')})`; };
  /** 金屬的顏色：純銅偏紅，10% 錫是金黃色的青銅，錫越多越白。 */
  const metalCol = (p) => (p <= 10 ? lerpCol('#c8632f', '#d9a441', p / 10) : lerpCol('#d9a441', '#d8d6c6', (p - 10) / 12));
  const hotCol = (T) => (T < 700 ? null : T < 1000 ? lerpCol('#7a1d0c', '#ff5a1f', (T - 700) / 300) : lerpCol('#ff5a1f', '#fff2a8', (T - 1000) / 350));

  // ---------- 玩法一：工坊的位置 ----------
  function P() {
    const cx = VW / 2, side = Math.min(250, VW * 0.28), pw = Math.min(150, VW * 0.22);
    return { cx, cu: { x: cx - side, y: 185, w: pw, h: 100 }, sn: { x: cx + side, y: 185, w: pw, h: 100 }, cru: { x: cx, y: 405 }, bel: { x: cx - Math.min(190, VW * 0.27), y: 520, w: 110, h: 70 }, mold: { x: cx + Math.min(170, VW * 0.16), y: 606, len: Math.min(230, VW * 0.3) }, th: { x: VW - 30, y0: 255, y1: 520 } };
  }
  const inRect = (x, y, r, pad = 14) => Math.abs(x - r.x) <= r.w / 2 + pad && Math.abs(y - r.y) <= r.h / 2 + pad;
  const Tmin = 650, Tmax = 1400;
  const thY = (T, th) => mix(th.y1, th.y0, clamp((T - Tmin) / (Tmax - Tmin), 0, 1));

  // ---------- 玩法一：流程 ----------
  const DT = 1 / 120;
  function resetLevel() {
    const l = lvNow();
    Object.assign(cg, { stage: 'ready', endT: 0, aT: 0, result: null, stars: 0, newBest: false, demo: false, auto: false, memo: {}, crack: 0, revealT: 0, flowT: 0, slow: 0, ty: null, held: {}, keys: {}, req: {}, testT: 0 });
    cg.phase = l.kind === 'voyage' ? 'load' : l.kind === 'wax' ? 'wax' : 'forge';
    cg.fs = l.kind === 'voyage' ? null : M.forgeStart(cg.lv);
    cg.ws = l.kind === 'wax' ? M.waxStart() : null;
    cg.cargo = l.kind === 'voyage' ? Object.fromEntries(M.voy(cg.lv).goods.map((g) => [g.k, 0])) : {};
    cg.vs = null;
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || cg.stage === 'test' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startLevel(demo = false) {
    if (cg.stage === 'play' || cg.stage === 'test') return;
    ac(); if (cg.stage !== 'ready') resetLevel();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play' || cg.stage === 'test') return; cg.tries++; resetLevel(); startLevel(); }
  function demo() { if (cg.stage === 'play' || cg.stage === 'test') return; resetLevel(); startLevel(true); }
  const ctrl = () => cg.stage === 'play' && !cg.demo && !cg.auto;
  function req(k) { if (!ctrl()) return; ac(); cg.req[k] = (cg.req[k] || 0) + 1; }
  // 載貨
  function addCargo(k, d) {
    if (cg.stage !== 'play' || cg.phase !== 'load') return;
    const g = M.voy(cg.lv).goods.find((x) => x.k === k); if (!g) return;
    const v = clamp((cg.cargo[k] || 0) + d, 0, g.max);
    if (v === cg.cargo[k]) { pop(220, 0.06); return; }
    cg.cargo[k] = v;
    if (d > 0) { tone('triangle', 260, 180, 0.12, 0.12); tone('sine', 90, 60, 0.2, 0.15, 0.05); buzz(25); const sh = shipDock(); puff(sh.x + rnd(-60, 60), sh.y - 120, 0, 0, 'ingot', 11, 0.35, k === 'cu' ? '#c8632f' : '#d8dde0'); }
    else pop(400, 0.06);
    renderPanel();
  }
  function depart() {
    if (cg.stage !== 'play' || cg.phase !== 'load' || M.loadProblem(cg.lv, cg.cargo)) return;
    cg.vs = M.voyStart(cg.lv, cg.cargo); cg.phase = 'sail'; cg.memo = {}; cg.ty = null;
    tone('sine', 300, 600, 0.4, 0.1);
    if (cg.vs.res === 'over') { cg.phase = 'load'; cg.result = 'over'; cg.stage = 'test'; cg.testT = 0; hiss(1.2, 0.08); tone('sine', 300, 80, 1.6, 0.2); }
    renderPanel();
  }
  function finish(win) {
    stopRoar(); cg.held = {}; cg.keys = {};
    const l = lvNow();
    if (win) {
      cg.stage = 'win';
      cg.stars = l.kind === 'voyage' ? M.voyStars(cg.vs, cg.lv) : M.forgeStars(cg.fs, cg.lv, cg.ws);
      confetti(VW / 2, 300); ding(); setTimeout(ding, 240); setTimeout(() => pop(1560, 0.1), 480); buzz([40, 40, 80]);
      floatText(l.kind === 'voyage' ? T('平安到港！', 'Safe in port!') : T('成功了！', 'Success!'), VW / 2, 200, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-bronzeage-stars', best); }
        if (l.id === 'mix') unlock('bronze');
        if (l.id === 'tin') unlock('tin');
        if (l.id === 'wax') unlock('wax');
        if (l.id === 'ulu') { unlock('wreck'); unlock('collapse'); }
      }
    } else {
      cg.stage = 'fail';
      tone('sine', 600, 200, 0.5, 0.12); setTimeout(() => tone('triangle', 180, 120, 0.25, 0.16), 300);
      if (!cg.demo && l.kind === 'voyage') unlock('wreck');
    }
    renderPanel();
  }
  /** 倒進模子：工坊的狀態已經有結果了，開始播放「鑄出來、試砍」的動畫。 */
  function afterPour() {
    cg.stage = 'test'; cg.testT = 0; cg.result = cg.fs.res;
    hiss(0.9, 0.1); tone('sine', 220, 120, 0.6, 0.1);
    if (cg.result === 'wax') { const p = P(); setTimeout(() => { hiss(1.3, 0.3); thud(); shake = 0.5; smoke(p.mold.x, p.mold.y - 80, 30, '#e8e2da'); }, 350); }
    renderPanel();
  }
  /** 失蠟法：泥殼敲開以後才知道結果。 */
  function crackTap() {
    if (cg.stage !== 'reveal' || cg.crack >= M.W.CRACK) return;
    ac(); cg.crack++; thud(); shake = 0.2;
    const c = oxPos();
    for (let i = 0; i < 10; i++) puff(c.x + rnd(-70, 70), c.y + rnd(-60, 30), rnd(-260, 260), rnd(-380, -120), 'chip', rnd(6, 12), rnd(0.8, 1.4), ['#a0694a', '#8b5a3c', '#b67b55'][i % 3]);
    if (cg.crack >= M.W.CRACK) { cg.revealT = 0.001; if (cg.result === 'ok') { clang(); sparks(c.x, c.y - 30, 30); } else if (cg.result === 'snap') crash(); else thud(); }
    renderPanel();
  }
  function oxPos() { return { x: VW / 2, y: 430 }; }

  function stepGame(dt) {
    const l = lvNow();
    if (cg.stage === 'play') {
      const auto = cg.demo || cg.auto;
      cg.aT += dt;
      if (cg.phase === 'forge') {
        let inp;
        if (auto) inp = M.forgeAuto(cg.fs, cg.lv);
        else inp = { cu: !!(cg.held.cu || cg.keys.cu), sn: !!(cg.held.sn || cg.keys.sn), pump: cg.req.pump || 0, pumpHold: !!(cg.held.pump || cg.keys.pump), pour: !!cg.req.pour, dump: !!cg.req.dump };
        cg.req = {};
        const before = cg.fs;
        let first = true; cg.acc = (cg.acc || 0) + dt;
        while (cg.acc >= DT) { cg.acc -= DT; cg.fs = M.forgeStep(cg.fs, first ? inp : { ...inp, pump: 0, pour: false, dump: false }, DT, cg.lv); first = false; if (cg.fs.res) break; }
        const s = cg.fs, p = P();
        if (s.pumps > before.pumps) { tone('sine', 120, 70, 0.25, 0.22); burst('lowpass', 900, 200, 0.35, 0.25); for (let i = 0; i < 6; i++) puff(p.cru.x + rnd(-40, 40), p.cru.y + 90, rnd(-60, 60), rnd(-160, -60), 'spark', rnd(2, 3.5), rnd(0.3, 0.7)); cg.belT = 0.35; }
        if (s.dumps > before.dumps) { burst('lowpass', 1200, 200, 0.5, 0.3); floatText(T('倒掉重來', 'Start over'), p.cx, 300); }
        if (s.cu > before.cu && Math.random() < dt * 14) puff(p.cu.x + rnd(-20, 20), p.cu.y - 10, (p.cru.x - p.cu.x) * 1.6 + rnd(-20, 20), -330, 'ingot', 7, 0.6, '#c8632f');
        if (s.sn > before.sn && Math.random() < dt * 10) puff(p.sn.x + rnd(-20, 20), p.sn.y - 10, (p.cru.x - p.sn.x) * 1.6 + rnd(-20, 20), -330, 'ingot', 6, 0.6, '#d8dde0');
        if ((s.cu > before.cu || s.sn > before.sn) && Math.random() < dt * 8) tone('triangle', rnd(500, 800), 300, 0.06, 0.04);
        // 火的聲音：越燙越大
        setRoar(0.05 + clamp((s.T - 700) / 700, 0, 1) * 0.18, 250 + (s.T - 700) * 0.8);
        if (s.res) afterPour();
      } else if (cg.phase === 'wax') {
        let inp;
        if (auto) { inp = M.waxAuto(cg.ws); if (cg.ws.ph === 'wax' || cg.ws.ph === 'clay') { inp = { tap: cg.aT > 0.42 }; if (inp.tap) cg.aT = 0; } }
        else inp = { tap: !!cg.req.tap, heat: !!(cg.held.heat || cg.keys.heat), next: !!cg.req.next };
        cg.req = {};
        const before = cg.ws;
        cg.ws = M.waxStep(cg.ws, inp, dt);
        const w = cg.ws, c = oxPos();
        if (w.taps !== before.taps || w.ph !== before.ph) { if (before.ph === 'wax' || before.ph === 'clay') { pop(before.ph === 'wax' ? 700 : 300, 0.12); tone('sine', 160, 90, 0.15, 0.2); buzz(20); for (let i = 0; i < 6; i++) puff(c.x + rnd(-60, 60), c.y + rnd(-40, 20), rnd(-120, 120), rnd(-200, -60), 'chip', rnd(3, 6), 0.6, before.ph === 'wax' ? '#f1d98a' : '#a0694a'); } }
        if (w.ph === 'bake' && inp.heat) { setRoar(0.16, 500); if (w.waxLeft <= 0 && Math.random() < dt * 6) smoke(c.x, c.y - 70, 1, '#9b8f86'); }
        else setRoar(0);
        if (before.waxLeft > 0 && w.waxLeft <= 0) { ding(); floatText(T('蠟流光了！', 'All the wax is out!'), c.x, c.y - 150); }
        if (w.res === 'crack') { crash(); shake = 0.4; cg.result = 'crack'; cg.stage = 'test'; cg.testT = 0; renderPanel(); }
        else if (w.ph === 'cast') { cg.phase = 'forge'; cg.fs = M.forgeStart(cg.lv, w.waxLeft); pop(600, 0.1); renderPanel(); }
        else if (w.ph !== before.ph) renderPanel();
      } else if (cg.phase === 'load') {
        if (auto) {
          const want = M.autoCargo(cg.lv), k = Object.keys(want).find((key) => (cg.cargo[key] || 0) < want[key]);
          if (cg.aT > 0.3) { cg.aT = 0; if (k) addCargo(k, 1); else depart(); }
        }
      } else if (cg.phase === 'sail') {
        const inp = auto ? M.voyAuto(cg.vs, cg.lv, cg.memo) : cg.ty !== null ? { ty: cg.ty } : { dir: (cg.held.down || cg.keys.down ? 1 : 0) - (cg.held.up || cg.keys.up ? 1 : 0) };
        const before = cg.vs;
        cg.acc = (cg.acc || 0) + dt;
        while (cg.acc >= DT) { cg.acc -= DT; cg.vs = M.voyStep(cg.vs, inp, DT, cg.lv); if (cg.vs.res) break; }
        const s = cg.vs;
        if (s.hits > before.hits) { crash(); thud(); shake = 0.45; flash = 0.25; floatText(T('砰！撞到礁石', 'Crunch! A reef!'), shipX(), laneY(s.y) - 60, true); for (let i = 0; i < 14; i++) puff(shipX() + 40, laneY(s.y), rnd(-200, 200), rnd(-300, -80), 'chip', rnd(4, 8), 1, '#8b5a3c'); }
        if (s.splash > 0 && Math.random() < dt * 12) { for (let i = 0; i < 3; i++) puff(shipX() + rnd(-40, 40), laneY(s.y) + rnd(-20, 20), rnd(-60, 60), rnd(-220, -80), 'drop', rnd(3, 6), 0.6); if (Math.random() < 0.3) splash(); }
        const storm = M.waveAt(cg.lv, s.x, s.y, s.t);
        setRoar(0.06 + storm * 0.35, 300 + storm * 900);
        if (storm > 0.3 && Math.random() < dt * 0.25) { flash = 0.3; tone('sine', 70, 30, 1.4, 0.4); burst('lowpass', 600, 60, 1.6, 0.5); }
        if (s.res === 'port') finish(true);
        else if (s.res === 'sink') { cg.result = s.cause === 'reef' ? 'reef' : 'storm'; cg.stage = 'test'; cg.testT = 0; hiss(1.4, 0.1); splash(); renderPanel(); }
      }
    } else if (cg.stage === 'test') {
      // 慢動作：試砍的那一下
      const k = l.kind === 'forge' && cg.testT > 1.9 && cg.testT < 2.3 ? 0.3 : 1;
      const prev = cg.testT; cg.testT += dt * k;
      if (l.kind === 'voyage' || cg.result === 'crack' || cg.result === 'wax') {
        if (cg.testT > (cg.result === 'over' ? 2.4 : 1.8)) finish(false);
      } else if (l.kind === 'wax') {
        if (cg.testT > 1.4) { cg.stage = 'reveal'; cg.crack = 0; cg.aT = 0; renderPanel(); }
      } else {
        if (prev < 2.05 && cg.testT >= 2.05) hitFx();
        if (cg.testT > 3.0) finish(cg.result === 'ok');
      }
    } else if (cg.stage === 'reveal') {
      if ((cg.demo || cg.auto) && cg.crack < M.W.CRACK) { cg.aT += dt; if (cg.aT > 0.35) { cg.aT = 0; crackTap(); } }
      if (cg.revealT > 0) { cg.revealT += dt; if (cg.revealT > 1.3) finish(cg.result === 'ok'); }
    }
    if (cg.belT) cg.belT = Math.max(0, cg.belT - dt);
    stepParts(dt);
    updatePanel();
  }
  /** 試砍木樁的那一下。 */
  function hitFx() {
    const r = cg.result, x = VW / 2 + 70, y = 330;
    if (r === 'ok') { clang(); sparks(x, y, 40); flash = 0.25; shake = 0.25; floatText(T('噹！', 'Clang!'), x, y - 90, true); for (let i = 0; i < 12; i++) puff(x + 40, y + rnd(-30, 30), rnd(60, 260), rnd(-260, -40), 'chip', rnd(5, 10), 1.2, '#b98a55'); }
    else if (r === 'bend') { thud(); floatText(T('彎掉了！', 'Boing! It bent!'), x, y - 90, true); }
    else if (r === 'short') { tone('sine', 500, 300, 0.3, 0.1); floatText(T('揮不到！', 'Too short!'), x, y - 90, true); }
    else { crash(); shake = 0.35; flash = 0.15; sparks(x, y, 20, '#cfcfcf'); floatText(r === 'snap' ? T('碎掉了！', 'Shattered!') : T('斷掉了！', 'Snapped!'), x, y - 90, true); }
  }

  // ---------- 畫：工坊 ----------
  function bgWorkshop() {
    const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#2a1a14'); g.addColorStop(0.6, '#3a241a'); g.addColorStop(1, '#1b120d');
    ctx.fillStyle = g; ctx.fillRect(-400, -200, VW + 800, VH + 400);
    // 牆上的木頭和磚
    ctx.strokeStyle = 'rgba(255,220,180,.05)'; ctx.lineWidth = 2;
    for (let y = 30; y < 560; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VW, y); ctx.stroke(); for (let x = (y / 36) % 2 ? 0 : 40; x < VW; x += 80) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 36); ctx.stroke(); } }
    ctx.fillStyle = '#20150f'; ctx.fillRect(-400, 560, VW + 800, 200);
    ctx.fillStyle = '#4a3122'; ctx.fillRect(-400, 556, VW + 800, 6);
  }
  function pile(r, col, col2, label, held, k) {
    // 架子
    ctx.fillStyle = '#5b3a24'; ctx.fillRect(r.x - r.w / 2 - 8, r.y + r.h / 2 - 6, r.w + 16, 10);
    const n = 6;
    for (let i = 0; i < n; i++) {
      const row = i < 3 ? 0 : i < 5 ? 1 : 2, col0 = i < 3 ? i : i < 5 ? i - 3 : 0, cnt = row === 0 ? 3 : row === 1 ? 2 : 1;
      const w = r.w / 3.4, x = r.x + (col0 - (cnt - 1) / 2) * (w + 4), y = r.y + r.h / 2 - 22 - row * 22;
      ingot(x, y, w, 20, col, col2, k);
    }
    if (held) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 4; rr(r.x - r.w / 2 - 6, r.y - r.h / 2 - 6, r.w + 12, r.h + 12, 14); ctx.stroke(); }
    txt(label, r.x, r.y - r.h / 2 - 2, { size: 24 });
    if (cg.fs) { const v = k === 'cu' ? cg.fs.cu : cg.fs.sn; if (v > 0.05) txt(`${T('已倒', 'in')} ${Math.round(v)}`, r.x, r.y + r.h / 2 + 52, { size: 17, color: '#ffe7c2', weight: 700 }); }
  }
  /** 錠：銅錠畫成牛皮形（四個角翹起來），錫錠是一般的長方塊。 */
  function ingot(x, y, w, h, col, col2, k) {
    ctx.fillStyle = col;
    if (k === 'cu') {
      ctx.beginPath(); ctx.moveTo(x - w / 2 - 4, y - h / 2 - 3); ctx.quadraticCurveTo(x, y - h / 2 + 4, x + w / 2 + 4, y - h / 2 - 3); ctx.quadraticCurveTo(x + w / 2 - 3, y, x + w / 2 + 4, y + h / 2 + 3); ctx.quadraticCurveTo(x, y + h / 2 - 4, x - w / 2 - 4, y + h / 2 + 3); ctx.quadraticCurveTo(x - w / 2 + 3, y, x - w / 2 - 4, y - h / 2 - 3); ctx.fill();
    } else { rr(x - w / 2, y - h / 2, w, h, 4); ctx.fill(); }
    ctx.fillStyle = col2; ctx.fillRect(x - w / 2 + 4, y - h / 2 + 3, w - 8, 3);
  }
  function crucibleShape(x, y, w, h) { ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x + w / 2, y - h / 2); ctx.lineTo(x + w * 0.36, y + h / 2); ctx.quadraticCurveTo(x, y + h / 2 + 14, x - w * 0.36, y + h / 2); ctx.closePath(); }
  function drawCrucible(x, y, tilt, s) {
    const w = 124, h = 104;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    crucibleShape(0, 0, w, h); ctx.fillStyle = '#6b5b52'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#3d322c'; ctx.stroke();
    // 金屬
    const metal = s.cu + s.sn, f = clamp(metal / M.F.CAP, 0, 1), p = M.tinPct(s.cu, s.sn);
    if (metal > 0.2) {
      ctx.save(); crucibleShape(0, 0, w - 14, h - 12); ctx.clip();
      const top = h / 2 - 2 - f * (h - 14);
      const liq = M.liquidus(p), molten = s.T > liq;
      ctx.fillStyle = metalCol(p); ctx.fillRect(-w, top, w * 2, h);
      if (molten) { const hc = hotCol(s.T); ctx.globalAlpha = 0.75; ctx.fillStyle = hc; ctx.fillRect(-w, top, w * 2, h); ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,220,.55)'; ctx.fillRect(-w, top, w * 2, 4); }
      else { ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 6; i++) ctx.fillRect(-w / 2 + i * 22, top + 4, 16, 8); }
      ctx.restore();
    }
    // 虛線：要倒滿模子需要的量
    const need = lvNow().need || 60, ny = h / 2 - 2 - (need / M.F.CAP) * (h - 14);
    ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-w / 2 + 4, ny); ctx.lineTo(w / 2 - 4, ny); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  function furnace(x, T) {
    // 爐子（泥和石頭）
    ctx.fillStyle = '#5a4034'; rr(x - 120, 440, 240, 122, 18); ctx.fill();
    ctx.fillStyle = '#3e2c24'; rr(x - 92, 456, 184, 60, 12); ctx.fill();
    // 炭火
    const glow = clamp((T - 650) / 650, 0, 1);
    const g = ctx.createRadialGradient(x, 490, 4, x, 490, 130); g.addColorStop(0, `rgba(255,${180 + glow * 60},80,${0.5 + glow * 0.4})`); g.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 160, 380, 320, 200);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? lerpCol('#5a1a0a', '#ffb040', glow) : lerpCol('#2a1208', '#ff6a1a', glow); ctx.beginPath(); ctx.arc(x - 76 + i * 19, 500 + (i % 3) * 5, 11, 0, 7); ctx.fill(); }
    // 火焰
    for (let i = 0; i < 5; i++) {
      const fx = x - 60 + i * 30, fh = (26 + glow * 50) * (0.7 + 0.3 * Math.sin(time * 9 + i * 1.7));
      ctx.fillStyle = `rgba(255,${150 + glow * 90},60,.8)`; ctx.beginPath(); ctx.moveTo(fx - 12, 488); ctx.quadraticCurveTo(fx, 488 - fh * 1.3, fx + 12, 488); ctx.fill();
    }
  }
  function bellows(b, on) {
    const k = cg.belT ? 1 - cg.belT / 0.35 : 1, squash = on || cg.belT ? 0.55 + 0.45 * Math.abs(Math.cos(k * Math.PI)) : 1;
    ctx.save(); ctx.translate(b.x, b.y);
    // 風管接到爐子
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(b.w / 2 - 10, 0); ctx.lineTo(P().cx - 110 - b.x, -20); ctx.stroke();
    // 皮囊
    ctx.fillStyle = '#9b6b43'; ctx.beginPath(); ctx.moveTo(-b.w / 2, -b.h / 2 * squash); ctx.lineTo(b.w / 2 - 10, -6); ctx.lineTo(b.w / 2 - 10, 6); ctx.lineTo(-b.w / 2, b.h / 2 * squash); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5b3a24'; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { const xx = -b.w / 2 + i * (b.w / 4); ctx.beginPath(); ctx.moveTo(xx, -b.h / 2 * squash * (1 - i / 5)); ctx.lineTo(xx, b.h / 2 * squash * (1 - i / 5)); ctx.stroke(); }
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-b.w / 2 - 14, -b.h / 2 * squash - 6, 24, 10); ctx.fillRect(-b.w / 2 - 14, b.h / 2 * squash - 4, 24, 10);
    ctx.restore();
  }
  function thermometer(th, s, autoHeat) {
    const p = M.tinPct(s.cu, s.sn), liq = M.liquidus(s.cu + s.sn > 0 ? p : 10);
    ctx.fillStyle = '#120c09'; rr(th.x - 14, th.y0 - 10, 28, th.y1 - th.y0 + 20, 14); ctx.fill();
    // 區域：太冷（藍）、可以倒（綠）、最好（亮綠）、太燙（紅）
    const yOk = thY(liq + M.F.POUR, th), yHot = thY(M.F.HOT, th), yN0 = thY(liq + M.F.NICE[0], th), yN1 = thY(liq + M.F.NICE[1], th);
    ctx.fillStyle = '#2a5d8a'; ctx.fillRect(th.x - 9, yOk, 18, th.y1 - yOk);
    ctx.fillStyle = '#2f8a4a'; ctx.fillRect(th.x - 9, yHot, 18, yOk - yHot);
    ctx.fillStyle = '#5be28a'; ctx.fillRect(th.x - 9, yN1, 18, yN0 - yN1);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(th.x - 9, th.y0, 18, yHot - th.y0);
    // 熔點
    const yl = thY(liq, th); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(th.x - 22, yl); ctx.lineTo(th.x + 12, yl); ctx.stroke(); ctx.setLineDash([]);
    // 指針
    const y = thY(s.T, th), z = M.heatZone(s);
    ctx.fillStyle = z === 'hot' ? '#ff6b5b' : z === 'cold' ? '#94c8ff' : '#fff7c2';
    ctx.beginPath(); ctx.moveTo(th.x - 16, y); ctx.lineTo(th.x - 34, y - 11); ctx.lineTo(th.x - 34, y + 11); ctx.fill();
    txt(`${Math.round(s.T)}°C`, th.x - 40, y, { size: 22, align: 'right', color: z === 'hot' ? '#ff8f80' : '#fff' });
    txt(T('熔點', 'melts'), th.x - 26, yl + 14, { size: 15, align: 'right', color: '#ddd', weight: 700 });
    txt(T('太燙', 'too hot'), th.x - 18, th.y0 + 6, { size: 15, align: 'right', color: '#ffb0a6', weight: 700 });
    if (autoHeat) txt(T('師傅幫你顧火', 'The master keeps the fire'), th.x - 22, th.y1 + 22, { size: 15, align: 'right', color: '#ffd9a8', weight: 700 });
  }
  function ratioBar(s) {
    const x0 = 50, x1 = VW - 140, y = 62, w = x1 - x0, MAXP = 20, px = (p) => x0 + (clamp(p, 0, MAXP) / MAXP) * w;
    ctx.fillStyle = '#120c09'; rr(x0 - 8, y - 16, w + 16, 32, 16); ctx.fill();
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(x0, y - 9, px(M.OK_RANGE[0]) - x0, 18);
    ctx.fillStyle = '#2f8a4a'; ctx.fillRect(px(M.OK_RANGE[0]), y - 9, px(M.OK_RANGE[1]) - px(M.OK_RANGE[0]), 18);
    ctx.fillStyle = '#5be28a'; ctx.fillRect(px(M.GOOD[0]), y - 9, px(M.GOOD[1]) - px(M.GOOD[0]), 18);
    ctx.fillStyle = '#8a8f96'; ctx.fillRect(px(M.OK_RANGE[1]), y - 9, x1 - px(M.OK_RANGE[1]), 18);
    txt(T('太軟（會彎）', 'soft (bends)'), (x0 + px(M.OK_RANGE[0])) / 2, y + 32, { size: 16, color: '#ffc9a0', weight: 700 });
    txt(T('剛好', 'just right'), px(10), y + 32, { size: 17, color: '#a8ffc4' });
    txt(T('太脆（會碎）', 'brittle'), (px(M.OK_RANGE[1]) + x1) / 2, y + 32, { size: 16, color: '#dfe3e8', weight: 700 });
    const metal = s.cu + s.sn;
    if (metal > 0.5) {
      const p = M.tinPct(s.cu, s.sn), x = px(p);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x - 11, y - 18); ctx.lineTo(x + 11, y - 18); ctx.fill();
      txt(`${T('錫', 'tin')} ${pct(p)}`, x, y - 30, { size: 20 });
    } else txt(T('錫占多少？', 'How much tin?'), VW / 2, y - 30, { size: 19, color: '#ffd9a8' });
  }
  function swordMold(m, fill, s, result) {
    ctx.fillStyle = '#7d6a55'; rr(m.x - m.len / 2 - 20, m.y - 34, m.len + 40, 44, 8); ctx.fill();
    ctx.fillStyle = '#bfa888'; rr(m.x - m.len / 2 - 14, m.y - 30, m.len + 28, 36, 6); ctx.fill();
    swordPath(m.x - m.len / 2, m.y - 12, m.len, 1); ctx.fillStyle = '#2a1d14'; ctx.fill();
    if (fill > 0) {
      ctx.save(); swordPath(m.x - m.len / 2, m.y - 12, m.len, 1); ctx.clip();
      const p = M.tinPct(s.cu, s.sn), cool = clamp((cg.testT - 0.6) / 0.6, 0, 1);
      ctx.fillStyle = lerpCol('#fff2a8', '#ff7a2a', cool * 0.6); if (cool > 0.5) ctx.fillStyle = lerpCol('#ff7a2a', metalCol(p), (cool - 0.5) * 2);
      ctx.fillRect(m.x - m.len / 2 - 10, m.y - 40, (m.len + 20) * fill, 60); ctx.restore();
    }
  }
  /** 劍的形狀：從左邊的劍柄到右邊的劍尖。 */
  function swordPath(x, y, len, k) {
    const hilt = len * 0.22, bl = (len - hilt) * k;
    ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + hilt, y - 4); ctx.lineTo(x + hilt, y - 12); ctx.lineTo(x + hilt + 6, y - 7); ctx.lineTo(x + hilt + bl - 12, y - 6); ctx.lineTo(x + hilt + bl, y); ctx.lineTo(x + hilt + bl - 12, y + 6); ctx.lineTo(x + hilt + 6, y + 7); ctx.lineTo(x + hilt, y + 12); ctx.lineTo(x + hilt, y + 4); ctx.lineTo(x, y + 4); ctx.closePath();
  }
  function clayMold(x, y, fill, wax) {
    ctx.fillStyle = '#8b5a3c'; ctx.beginPath(); ctx.ellipse(x, y - 40, 70, 56, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6e452d'; ctx.beginPath(); ctx.moveTo(x - 18, y - 96); ctx.lineTo(x + 18, y - 96); ctx.lineTo(x + 8, y - 80); ctx.lineTo(x - 8, y - 80); ctx.fill();
    if (wax > M.F.WAX_OK) { ctx.fillStyle = 'rgba(241,217,138,.85)'; ctx.beginPath(); ctx.ellipse(x, y - 40, 36, 26, 0, 0, 7); ctx.fill(); txt(T('還有蠟！', 'Wax inside!'), x, y - 110, { size: 16, color: '#f1d98a' }); }
    if (fill > 0) { ctx.fillStyle = `rgba(255,180,80,${0.3 + fill * 0.5})`; ctx.beginPath(); ctx.ellipse(x, y - 40, 40 * fill, 30 * fill, 0, 0, 7); ctx.fill(); }
  }
  function drawForge() {
    const s = cg.fs, p = P(), l = lvNow(), playing = cg.stage === 'play' && cg.phase === 'forge';
    bgWorkshop();
    const testing = cg.stage === 'test' || cg.stage === 'win' || cg.stage === 'fail';
    const tt = testing ? cg.testT : 0;
    // 試砍的畫面（第 1、2 關）
    if (testing && l.kind === 'forge' && tt > 1.1) { drawTest(); return; }
    furnace(p.cru.x, s.T);
    bellows(p.bel, !!(cg.held.pump || cg.keys.pump) && playing);
    if (!l.autoHeat) txt(T('風箱', 'bellows'), p.bel.x, p.bel.y - 54, { size: 18, color: '#ffd9a8' });
    pile(p.cu, '#c8632f', '#e9955e', T('🟤 銅', '🟤 Copper'), playing && (cg.held.cu || cg.keys.cu), 'cu');
    pile(p.sn, '#c9d0d4', '#f2f5f6', T('⚪ 錫', '⚪ Tin'), playing && (cg.held.sn || cg.keys.sn), 'sn');
    // 模子：劍或泥模
    const pourK = testing ? ease(tt / 0.5) : 0;
    const fill = testing ? clamp((tt - 0.25) / 0.5, 0, 1) * (cg.result === 'short' ? (s.cu + s.sn) / l.need : cg.result === 'cold' ? 0.55 : 1) : 0;
    if (l.kind === 'wax') clayMold(p.mold.x, p.mold.y, fill, s.wax); else swordMold(p.mold, fill, s, testing);
    // 坩堝：倒的時候夾起來、移到模子上面、傾斜
    const cx = mix(p.cru.x, p.mold.x - 70, pourK), cy = mix(p.cru.y, p.mold.y - 190, pourK), tilt = pourK * 1.15 * (testing && tt > 0.9 ? 1 - clamp((tt - 0.9) / 0.3, 0, 1) * 0.6 : 1);
    if (testing && tt > 0.2 && tt < 0.95 && s.cu + s.sn > 0) {
      ctx.strokeStyle = hotCol(Math.max(1100, s.T)) || '#ff9a3a'; ctx.lineWidth = 12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + 55, cy + 5); ctx.quadraticCurveTo(cx + 85, cy + 30, p.mold.x - (l.kind === 'wax' ? 0 : p.mold.len / 4), p.mold.y - (l.kind === 'wax' ? 96 : 16)); ctx.stroke(); ctx.lineCap = 'butt';
    }
    drawCrucible(cx, cy, tilt, s);
    if (testing && pourK > 0) { ctx.strokeStyle = '#2a211c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 60, cy - 40); ctx.lineTo(cx - 160, cy - 120); ctx.moveTo(cx - 50, cy - 20); ctx.lineTo(cx - 160, cy - 100); ctx.stroke(); }
    thermometer(p.th, s, l.autoHeat);
    ratioBar(s);
    drawParts();
    // 畫面上的操作提示
    if (playing && !cg.demo && !cg.auto) {
      const a = 0.55 + 0.45 * Math.sin(time * 5);
      ctx.globalAlpha = a;
      if (s.cu + s.sn < l.need) txt(T('👆 按住倒銅', '👆 Hold to add'), p.cu.x, p.cu.y + p.cu.h / 2 + 24, { size: 18, color: '#ffd34d' });
      else if (M.tinPct(s.cu, s.sn) < M.OK_RANGE[0]) txt(T('👆 按住加錫', '👆 Hold to add tin'), p.sn.x, p.sn.y + p.sn.h / 2 + 24, { size: 18, color: '#ffd34d' });
      else if (!l.autoHeat && M.heatZone(s) === 'cold') txt(T('👆 點一點拉風箱', '👆 Tap to pump'), p.bel.x, p.bel.y + 52, { size: 18, color: '#ffd34d' });
      else if (M.heatZone(s) !== 'hot' && M.tinPct(s.cu, s.sn) <= M.OK_RANGE[1]) txt(T('👆 點坩堝倒進模子', '👆 Tap the crucible to pour'), p.cru.x, p.cru.y - 78, { size: 19, color: '#ffd34d' });
      ctx.globalAlpha = 1;
    }
  }
  function drawTest() {
    const tt = cg.testT, r = cg.result, s = cg.fs, p = M.tinPct(s.cu, s.sn), l = lvNow();
    const g = ctx.createRadialGradient(VW / 2, 330, 40, VW / 2, 330, 520); g.addColorStop(0, '#4a3324'); g.addColorStop(1, '#140d09');
    ctx.fillStyle = g; ctx.fillRect(-400, -200, VW + 800, VH + 400);
    ctx.fillStyle = '#20150f'; ctx.fillRect(-400, 520, VW + 800, 200);
    // 木樁
    const px = VW / 2 + 110, cut = r === 'ok' && tt > 2.05;
    ctx.fillStyle = '#8a5a33'; rr(px - 34, 300, 68, 222, 8); ctx.fill();
    ctx.fillStyle = '#6b4424'; for (let i = 0; i < 4; i++) ctx.fillRect(px - 30 + i * 18, 300, 4, 222);
    if (!cut) { ctx.fillStyle = '#8a5a33'; rr(px - 34, 230, 68, 76, 8); ctx.fill(); ctx.fillStyle = '#c99a63'; ctx.beginPath(); ctx.ellipse(px, 232, 34, 10, 0, 0, 7); ctx.fill(); }
    else { const k = clamp((tt - 2.05) / 0.6, 0, 1); ctx.save(); ctx.translate(px + 40 * k, 268 + 230 * k * k); ctx.rotate(k * 1.4); ctx.fillStyle = '#8a5a33'; rr(-34, -38, 68, 76, 8); ctx.fill(); ctx.restore(); }
    // 揮劍：從左上舉起，砍向木樁
    const len = l.kind === 'forge' ? 300 : 260, swing = ease((tt - 1.5) / 0.55), ang = mix(-1.25, 0.05, swing);
    const hx = VW / 2 - 200, hy = 340;
    const k = r === 'short' ? 0.32 : r === 'cold' ? 0.55 : 1;
    const bendA = r === 'bend' && tt > 2.05 ? clamp((tt - 2.05) / 0.3, 0, 1) * 1.1 : 0;
    const broken = (r === 'snap' || r === 'hot' || r === 'cold') && tt > 2.05;
    const col = metalCol(p);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    // 手
    ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(len * 0.1, 0, 20, 0, 7); ctx.fill();
    if (!broken && !bendA) { swordPath(0, 0, len, k); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.stroke(); }
    else if (bendA) {
      // 彎掉：前半段往下彎
      const hilt = len * 0.22, mid = hilt + (len - hilt) * 0.45;
      ctx.fillStyle = col; ctx.fillRect(0, -4, hilt, 8); ctx.fillRect(hilt, -8, mid - hilt, 16);
      ctx.save(); ctx.translate(mid, 0); ctx.rotate(bendA); ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo((len - mid) - 12, -6); ctx.lineTo(len - mid, 0); ctx.lineTo((len - mid) - 12, 6); ctx.lineTo(0, 8); ctx.fill(); ctx.restore();
    } else {
      const hilt = len * 0.22; ctx.fillStyle = col; ctx.fillRect(0, -4, hilt, 8); ctx.fillRect(hilt, -8, (len - hilt) * 0.25, 16);
    }
    if (r === 'hot' && !broken) { ctx.fillStyle = '#1b120d'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(len * 0.3 + i * 22, (i % 2 ? -2 : 3), 3, 0, 7); ctx.fill(); } }
    if (r === 'cold' && !broken) { ctx.fillStyle = col; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(len * 0.25 + i * 26, (i % 2 ? -7 : 6), 6, 0, 7); ctx.fill(); } }
    ctx.restore();
    if (broken) {
      const kk = clamp((tt - 2.05) / 0.9, 0, 1);
      for (let i = 0; i < (r === 'snap' ? 5 : 3); i++) { ctx.save(); ctx.translate(VW / 2 + 20 + i * 30 + kk * (60 + i * 40), 330 + kk * kk * (150 + i * 30)); ctx.rotate(kk * (2 + i)); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(22, -4); ctx.lineTo(28, 3); ctx.lineTo(-20, 7); ctx.fill(); ctx.restore(); }
    }
    // 說明：硬度和韌性
    meterBar(40, 70, T('硬度', 'Hardness'), M.hardness(p), M.BEND, '#ffb36b', T('太軟', 'soft'));
    meterBar(40, 130, T('韌性（不容易碎）', 'Toughness'), M.toughness(p), M.SNAP, '#94dfe1', T('太脆', 'brittle'));
    txt(`${T('錫', 'Tin')} ${pct(p)} · ${T('倒的溫度', 'Poured at')} ${Math.round(s.pourT)}°C`, VW / 2, 210, { size: 20, color: '#ffe7c2' });
    drawParts();
  }
  function meterBar(x, y, label, v, line, col, low) {
    const w = Math.min(320, VW * 0.5);
    txt(label, x, y - 16, { size: 17, align: 'left', color: '#f3e3cf' });
    ctx.fillStyle = '#120c09'; rr(x, y, w, 18, 9); ctx.fill();
    ctx.fillStyle = v < line ? '#ff6b5b' : col; rr(x, y, (w * clamp(v, 0, 100)) / 100, 18, 9); ctx.fill();
    const lx = x + (w * line) / 100; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, y - 4); ctx.lineTo(lx, y + 22); ctx.stroke();
    txt(low, lx - 4, y + 34, { size: 14, align: 'right', color: '#ccc', weight: 700 });
    txt(String(Math.round(v)), x + w + 10, y + 9, { size: 18, align: 'left' });
  }

  // ---------- 畫：失蠟法 ----------
  function drawOx(x, y, k, col, opts = {}) {
    // k：0–3 捏到第幾步
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = col;
    if (k <= 0) { ctx.beginPath(); ctx.ellipse(0, 10, 70, 46, 0, 0, 7); ctx.fill(); ctx.restore(); return; }
    const sag = opts.sag || 0;
    // 身體
    ctx.beginPath(); ctx.ellipse(0, sag * 20, 72, 40, 0, 0, 7); ctx.fill();
    // 腳
    for (const lx of [-50, -26, 26, 50]) { ctx.save(); ctx.translate(lx, 28 + sag * 20); ctx.rotate(sag * (lx > 0 ? 0.6 : -0.6)); ctx.fillRect(-8, 0, 16, 44 - sag * 14); ctx.restore(); }
    if (k >= 2 && !opts.noHead) {
      ctx.beginPath(); ctx.ellipse(78, -14 + sag * 24, 30, 24, -0.3, 0, 7); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(70, -32 + sag * 24); ctx.quadraticCurveTo(60, -60, 80, -66); ctx.moveTo(92, -30 + sag * 24); ctx.quadraticCurveTo(104, -56, 122, -56); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.arc(90, -18 + sag * 24, 4, 0, 7); ctx.fill();
    }
    if (k >= 3) { ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-70, -6); ctx.quadraticCurveTo(-96, 10, -90, 40); ctx.stroke(); }
    if (opts.holes) { ctx.fillStyle = '#1b120d'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(-60 + (i * 37) % 130, -20 + (i * 23) % 50, 5 + (i % 3) * 2, 0, 7); ctx.fill(); } }
    if (opts.crackLine) { ctx.strokeStyle = '#1b120d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, -44); ctx.lineTo(8, -10); ctx.lineTo(-6, 14); ctx.lineTo(12, 48); ctx.stroke(); }
    if (opts.shine) { ctx.fillStyle = 'rgba(255,255,230,.35)'; ctx.beginPath(); ctx.ellipse(-16, -18, 40, 10, -0.2, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawWax() {
    const w = cg.ws, c = oxPos();
    bgWorkshop();
    // 桌子
    ctx.fillStyle = '#6b4424'; ctx.fillRect(c.x - 260, 530, 520, 22); ctx.fillStyle = '#4a2f19'; ctx.fillRect(c.x - 240, 552, 26, 60); ctx.fillRect(c.x + 214, 552, 26, 60);
    const sw = Math.min(160, (VW - 110) / 5), x0 = 14 + sw / 2, wide = sw >= 140;
    const steps = wide ? [T('① 捏蠟模', '① Shape wax'), T('② 包泥', '② Add clay'), T('③ 烤出蠟', '③ Melt wax'), T('④ 倒青銅', '④ Pour'), T('⑤ 敲開', '⑤ Crack')] : [T('① 蠟', '① Wax'), T('② 泥', '② Clay'), T('③ 烤', '③ Bake'), T('④ 倒', '④ Pour'), T('⑤ 敲', '⑤ Crack')];
    const cur = w.ph === 'wax' ? 0 : w.ph === 'clay' ? 1 : 2;
    steps.forEach((t, i) => { const x = x0 + i * sw; ctx.fillStyle = i === cur ? '#ff8a3d' : i < cur ? '#2f8a4a' : '#3a2a20'; rr(x - sw / 2 + 3, 30, sw - 6, 40, 12); ctx.fill(); txt(t, x, 50, { size: 18, outline: null, color: i === cur ? '#2a1206' : '#f3e3cf' }); });
    if (w.ph === 'wax') {
      drawOx(c.x, c.y, w.taps, '#f1d98a');
      txt(`${w.taps} / ${M.W.SHAPE}`, c.x, c.y + 120, { size: 22 });
      if (!cg.demo && !cg.auto && cg.stage === 'play') { ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 5); txt(T('👆 點蠟塊捏一下', '👆 Tap the wax to shape it'), c.x, c.y - 110, { size: 20, color: '#ffd34d' }); ctx.globalAlpha = 1; }
    } else if (w.ph === 'clay') {
      drawOx(c.x, c.y, 3, '#f1d98a');
      ctx.fillStyle = `rgba(139,90,60,${0.35 + w.taps * 0.22})`; ctx.beginPath(); ctx.ellipse(c.x + 10, c.y, 120 + w.taps * 6, 92 + w.taps * 5, 0, 0, 7); ctx.fill();
      txt(`${w.taps} / ${M.W.CLAY}`, c.x, c.y + 130, { size: 22 });
      if (!cg.demo && !cg.auto && cg.stage === 'play') { ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 5); txt(T('👆 點一下包一層泥', '👆 Tap to add a layer of clay'), c.x, c.y - 120, { size: 20, color: '#ffd34d' }); ctx.globalAlpha = 1; }
    } else {
      // 烤模：泥模倒過來放在火上，蠟從下面的洞流出來
      const heat = !!(cg.held.heat || cg.keys.heat) || ((cg.demo || cg.auto) && w.waxLeft > 0);
      for (let i = 0; i < 5; i++) { const fx = c.x - 60 + i * 30, fh = (heat ? 60 : 22) * (0.7 + 0.3 * Math.sin(time * 9 + i)); ctx.fillStyle = 'rgba(255,170,60,.85)'; ctx.beginPath(); ctx.moveTo(fx - 13, 520); ctx.quadraticCurveTo(fx, 520 - fh * 1.4, fx + 13, 520); ctx.fill(); }
      ctx.fillStyle = '#3e2c24'; rr(c.x - 110, 510, 220, 20, 6); ctx.fill();
      // 泥殼
      ctx.fillStyle = w.over > 0 ? lerpCol('#8b5a3c', '#c75a2a', w.over / M.W.OVER) : '#8b5a3c'; ctx.beginPath(); ctx.ellipse(c.x, c.y - 30, 128, 98, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.ellipse(c.x, c.y - 30, 128, 98, 0, 0, 7); ctx.clip();
      ctx.globalAlpha = 0.25 + 0.75 * (w.waxLeft / 100); drawOx(c.x, c.y - 30, 3, '#f1d98a'); ctx.globalAlpha = 1;
      if (w.waxLeft < 100) { ctx.globalAlpha = 1 - w.waxLeft / 100; ctx.fillStyle = 'rgba(30,18,12,.75)'; ctx.globalCompositeOperation = 'source-atop'; drawOx(c.x, c.y - 30, 3, 'rgba(30,18,12,.8)'); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      ctx.restore();
      // 裂痕
      if (w.over > 0.3) { ctx.strokeStyle = '#2a1208'; ctx.lineWidth = 4; const k = clamp(w.over / M.W.OVER, 0, 1); ctx.beginPath(); ctx.moveTo(c.x - 40, c.y - 120); ctx.lineTo(c.x - 40 + 30 * k, c.y - 90 + 40 * k); ctx.lineTo(c.x - 50 + 20 * k, c.y - 40 + 60 * k); ctx.moveTo(c.x + 60, c.y - 100); ctx.lineTo(c.x + 60 - 20 * k, c.y - 60 + 50 * k); ctx.stroke(); }
      // 接蠟的碗
      ctx.fillStyle = '#4a5560'; ctx.beginPath(); ctx.ellipse(c.x + 170, 520, 46, 14, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f1d98a'; ctx.beginPath(); ctx.ellipse(c.x + 170, 516, 38 * (1 - w.waxLeft / 100), 8, 0, 0, 7); ctx.fill();
      if (heat && w.waxLeft > 0) { ctx.strokeStyle = '#f1d98a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(c.x + 100, c.y + 20); ctx.quadraticCurveTo(c.x + 150, c.y + 40, c.x + 166, 510); ctx.stroke(); }
      // 蠟條
      const bx = 30, by = 140, bh = 300;
      ctx.fillStyle = '#120c09'; rr(bx, by, 30, bh, 12); ctx.fill();
      ctx.fillStyle = '#f1d98a'; rr(bx + 4, by + 4 + (bh - 8) * (1 - w.waxLeft / 100), 22, (bh - 8) * (w.waxLeft / 100), 8); ctx.fill();
      txt(T('蠟', 'wax'), bx + 15, by - 18, { size: 18 }); txt(`${Math.round(w.waxLeft)}`, bx + 15, by + bh + 18, { size: 18, color: w.waxLeft <= 0 ? '#a8ffc4' : '#fff' });
      if (w.waxLeft <= 0) { const k = w.over / M.W.OVER; txt(T('⚠️ 再烤會裂！', '⚠️ It will crack!'), c.x, c.y - 160, { size: 22, color: k > 0.3 ? '#ff8f80' : '#ffd34d' }); }
      else if (!cg.demo && !cg.auto && cg.stage === 'play') { ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 5); txt(T('👇 按住「加熱」讓蠟流出來', '👇 Hold “Heat” to melt out the wax'), c.x, c.y - 160, { size: 20, color: '#ffd34d' }); ctx.globalAlpha = 1; }
    }
    drawParts();
  }
  function drawReveal() {
    const c = oxPos(), s = cg.fs, p = M.tinPct(s.cu, s.sn), r = cg.result;
    bgWorkshop();
    ctx.fillStyle = '#6b4424'; ctx.fillRect(c.x - 260, 530, 520, 22);
    const done = cg.crack >= M.W.CRACK;
    if (done) {
      const k = clamp(cg.revealT / 0.4, 0, 1);
      const opts = { shine: r === 'ok', holes: r === 'hot', sag: r === 'bend' ? k : 0, noHead: r === 'short' || r === 'cold', crackLine: r === 'snap' };
      if (r === 'ok') { const g = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, 220); g.addColorStop(0, `rgba(255,220,120,${0.35 * k})`); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(c.x - 260, c.y - 240, 520, 480); }
      drawOx(c.x, c.y, r === 'cold' ? 1 : 3, metalCol(p), opts);
    } else {
      ctx.fillStyle = '#8b5a3c'; ctx.beginPath(); ctx.ellipse(c.x, c.y - 10, 128 - cg.crack * 10, 98 - cg.crack * 8, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3e2414'; ctx.lineWidth = 4;
      for (let i = 0; i < cg.crack; i++) { ctx.beginPath(); ctx.moveTo(c.x - 80 + i * 50, c.y - 90); ctx.lineTo(c.x - 60 + i * 50, c.y - 30); ctx.lineTo(c.x - 84 + i * 50, c.y + 30); ctx.stroke(); }
      txt(`🔨 ${cg.crack} / ${M.W.CRACK}`, c.x, c.y + 140, { size: 24 });
      if (!cg.demo && !cg.auto) { ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 5); txt(T('👆 點泥殼，敲開它！', '👆 Tap the clay to crack it!'), c.x, c.y - 150, { size: 21, color: '#ffd34d' }); ctx.globalAlpha = 1; }
    }
    drawParts();
  }

  // ---------- 畫：開船 ----------
  const SCALE = 52;   // 一格航程是幾個畫面單位
  const shipX = () => VW * 0.26;
  const laneY = (y) => 150 + y * 440;
  function shipDock() { return { x: VW / 2, y: 400 }; }
  function drawLoad() {
    const v = M.voy(cg.lv), lf = M.loadFrac(cg.lv, cg.cargo), sh = shipDock();
    const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#7fb6d9'); g.addColorStop(0.55, '#cfe3ec'); g.addColorStop(0.56, '#2d6f96'); g.addColorStop(1, '#173f5c');
    ctx.fillStyle = g; ctx.fillRect(-400, -200, VW + 800, VH + 400);
    const sea = VH * 0.56;
    // 碼頭
    ctx.fillStyle = '#8a6a48'; ctx.fillRect(-400, sea - 30, 120 + 400, 30); ctx.fillStyle = '#5e4630'; for (let i = 0; i < 3; i++) ctx.fillRect(20 + i * 40, sea, 12, 140);
    ctx.fillRect(VW - 120, sea - 30, 520, 30); for (let i = 0; i < 3; i++) ctx.fillRect(VW - 100 + i * 40, sea, 12, 140);
    // 船（側面）：貨越重吃水越深
    const draft = mix(26, 96, clamp(lf, 0, 1.2)) + (cg.stage === 'test' || (cg.stage === 'fail' && cg.result === 'over') ? clamp(cg.testT / 2.2, 0, 1) * 150 : 0), hullTop = sea - 100 + draft, W2 = Math.min(230, VW * 0.3);
    ctx.save();
    ctx.fillStyle = '#7a4b2a'; ctx.beginPath(); ctx.moveTo(sh.x - W2, hullTop); ctx.lineTo(sh.x + W2, hullTop); ctx.quadraticCurveTo(sh.x + W2 * 0.95, hullTop + 100, sh.x + W2 * 0.6, hullTop + 120); ctx.lineTo(sh.x - W2 * 0.6, hullTop + 120); ctx.quadraticCurveTo(sh.x - W2 * 0.95, hullTop + 100, sh.x - W2, hullTop); ctx.fill();
    ctx.strokeStyle = '#5a361d'; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sh.x - W2 * (1 - i * 0.05), hullTop + i * 26); ctx.lineTo(sh.x + W2 * (1 - i * 0.05), hullTop + i * 26); ctx.stroke(); }
    // 載重線（紅線）：滿載時水面剛好在這裡
    const redY = hullTop + (sea - (sea - 100 + mix(26, 96, 1)));
    ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sh.x - W2 * 0.4, redY); ctx.lineTo(sh.x + W2 * 0.4, redY); ctx.stroke();
    txt(T('載重線', 'load line'), sh.x + W2 * 0.4 + 8, redY, { size: 16, align: 'left', color: '#ffd0cc' });
    // 桅杆、帆
    ctx.fillStyle = '#5a361d'; ctx.fillRect(sh.x - 5, hullTop - 210, 10, 210);
    ctx.fillStyle = '#f2ead8'; rr(sh.x - 90, hullTop - 200, 180, 110, 6); ctx.fill(); ctx.fillStyle = '#c0392b'; for (let i = 0; i < 4; i++) ctx.fillRect(sh.x - 90, hullTop - 190 + i * 26, 180, 8);
    // 貨
    let n = 0; const ox = sh.x - W2 * 0.8;
    const other = Math.round(v.other / 0.5);
    for (let i = 0; i < other; i++, n++) { ctx.fillStyle = ['#2c6e8f', '#d8c48a', '#3b2a1e'][i % 3]; rr(ox + (n % 10) * (W2 * 0.16), hullTop - 22 - Math.floor(n / 10) * 22, W2 * 0.14, 20, 4); ctx.fill(); }
    for (const gd of v.goods) for (let i = 0; i < (cg.cargo[gd.k] || 0); i++, n++) ingot(ox + (n % 10) * (W2 * 0.16) + W2 * 0.07, hullTop - 12 - Math.floor(n / 10) * 22, W2 * 0.13, 16, gd.k === 'cu' ? '#c8632f' : '#d8dde0', gd.k === 'cu' ? '#e9955e' : '#ffffff', gd.k);
    ctx.restore();
    // 水面（蓋在船上）
    ctx.fillStyle = 'rgba(45,111,150,.75)'; ctx.beginPath(); ctx.moveTo(-400, sea); for (let x = -400; x <= VW + 400; x += 20) ctx.lineTo(x, sea + 4 * Math.sin(x * 0.04 + time * 2)); ctx.lineTo(VW + 400, VH + 200); ctx.lineTo(-400, VH + 200); ctx.fill();
    // 貨堆（點了搬上船）
    const piles = loadPiles();
    for (const pl of piles) { for (let i = 0; i < 4; i++) ingot(pl.x + (i % 2 - 0.5) * 46, pl.y + 12 - Math.floor(i / 2) * 22, 42, 19, pl.k === 'cu' ? '#c8632f' : '#d8dde0', pl.k === 'cu' ? '#e9955e' : '#fff', pl.k); txt(pl.label, pl.x, pl.y - 40, { size: 18 }); }
    // 資訊
    const wgt = M.weight(cg.lv, cg.cargo);
    txt(`${T('重量', 'Load')} ${wgt.toFixed(1)} / ${v.cap} ${T('噸', 't')}`, VW / 2, 40, { size: 24, color: lf > 1 ? '#ff8f80' : '#fff' });
    if (v.ratio) { const r = M.ratio(cg.lv, cg.cargo); txt(`${T('銅：錫', 'Copper : tin')} = ${Number.isFinite(r) ? r.toFixed(1) : '—'} : 1`, VW / 2, 76, { size: 21, color: r >= v.ratio[0] && r <= v.ratio[1] ? '#a8ffc4' : '#ffd9a8' }); }
    else txt(`${T('錫錠', 'Tin ingots')} ${cg.cargo.sn || 0}`, VW / 2, 76, { size: 21 });
    if (v.other) txt(T('其他貨：玻璃、象牙、烏木、陶罐', 'Other goods: glass, ivory, ebony, jars'), VW / 2, 108, { size: 15, color: '#24405a', outline: 'rgba(255,255,255,.6)', weight: 700 });
    drawParts();
    if (cg.stage === 'play' && !cg.demo && !cg.auto) { ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 5); txt(T('👆 點貨堆，搬上船', '👆 Tap a pile to load it'), piles[0].x, piles[0].y + 40, { size: 17, color: '#ffd34d', align: 'left' }); ctx.globalAlpha = 1; }
  }
  function loadPiles() {
    const v = M.voy(cg.lv), sea = VH * 0.56;
    return v.goods.map((g, i) => ({ k: g.k, x: v.goods.length === 1 ? 60 : i === 0 ? 60 : VW - 60, y: sea - 54, label: g.k === 'cu' ? T('🟤 銅錠 1 噸', '🟤 Copper 1 t') : v.goods.length === 1 ? T('⚪ 錫錠', '⚪ Tin') : T('⚪ 錫錠 0.5 噸', '⚪ Tin 0.5 t') }));
  }
  function drawSail() {
    const s = cg.vs, v = M.voy(cg.lv), ox = s.x * SCALE - shipX();
    const X = (x) => x * SCALE - ox;
    // 海
    const g = ctx.createLinearGradient(0, 100, 0, VH); g.addColorStop(0, '#2c7fa8'); g.addColorStop(1, '#13405e');
    ctx.fillStyle = g; ctx.fillRect(-400, -200, VW + 800, VH + 400);
    // 波紋
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const wx0 = ((i * 137) % 1400) - ((ox * 0.9) % 1400), wy0 = 160 + ((i * 89) % 440); for (const dx of [0, 1400]) { const x = wx0 + dx; if (x < -60 || x > VW + 60) continue; ctx.beginPath(); ctx.arc(x, wy0, 18, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } }
    // 暴風雨
    for (const st of v.storms) {
      const x0 = X(st.x0), x1 = X(st.x1); if (x1 < -100 || x0 > VW + 100) continue;
      const y0 = laneY(Math.max(0, st.y0)), y1 = laneY(Math.min(1, st.y1));
      ctx.fillStyle = 'rgba(20,28,40,.55)'; rr(x0, y0, x1 - x0, y1 - y0, 30); ctx.fill();
      ctx.strokeStyle = 'rgba(200,220,255,.35)'; ctx.lineWidth = 2;
      for (let i = 0; i < 26; i++) { const rx = x0 + ((i * 53 + time * 260) % Math.max(1, x1 - x0)), ry = y0 + ((i * 71 + time * 420) % Math.max(1, y1 - y0)); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) { const wy0 = y0 + ((i + 0.5) / 6) * (y1 - y0), ph = time * 2.3 + i; ctx.beginPath(); for (let x = x0 + 10; x < x1 - 10; x += 14) ctx.lineTo(x, wy0 + Math.sin(x * 0.05 + ph) * 10 * st.h * 2); ctx.stroke(); }
      txt('⛈️', (x0 + x1) / 2, y0 - 4 < 130 ? y1 + 22 : y0 - 18, { size: 30, outline: null });
    }
    // 岸邊（上面）
    ctx.fillStyle = '#d9c38f'; ctx.beginPath(); ctx.moveTo(-400, 0); ctx.lineTo(-400, 140);
    for (let x = -20; x <= VW + 20; x += 20) { const wx2 = (x + ox) / SCALE; let bump = 10 * Math.sin(wx2 * 0.7); if (v.cape && wx2 > v.cape[0] - 6 && wx2 < v.cape[1] + 4) bump += 26 * Math.sin(((wx2 - v.cape[0] + 6) / (v.cape[1] - v.cape[0] + 10)) * Math.PI); ctx.lineTo(x, 132 + bump); }
    ctx.lineTo(VW + 400, 140); ctx.lineTo(VW + 400, 0); ctx.fill();
    ctx.fillStyle = '#7a9a5a'; ctx.fillRect(-400, 0, VW + 800, 108);
    if (v.cape) { const cx = X((v.cape[0] + v.cape[1]) / 2); if (cx > -200 && cx < VW + 200) txt(T('烏魯布倫海角', 'Cape Uluburun'), cx, 118, { size: 20, color: '#fff3d6' }); }
    // 礁石
    for (const [rx, ry] of v.reefs) {
      const x = X(rx), y = laneY(ry); if (x < -80 || x > VW + 80) continue;
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(x, y, M.V.REEF_X * SCALE + 12 + 4 * Math.sin(time * 3 + rx), M.V.REEF_Y * 440 + 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5b5148'; ctx.beginPath(); ctx.ellipse(x - 8, y + 2, M.V.REEF_X * SCALE * 0.8, M.V.REEF_Y * 440 * 0.8, 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = '#7d7268'; ctx.beginPath(); ctx.ellipse(x + 10, y - 4, M.V.REEF_X * SCALE * 0.5, M.V.REEF_Y * 440 * 0.55, -0.3, 0, 7); ctx.fill();
    }
    // 終點港口
    const px = X(v.len) + 80; if (px < VW + 200) { ctx.fillStyle = '#8a6a48'; ctx.fillRect(px, 140, 40, 500); txt('🏛️', px + 60, 360, { size: 46, outline: null }); }
    // 船
    const sy = laneY(s.y), shx = shipX(), lf = clamp(s.lf, 0, 1.2), sinking = cg.stage === 'test' ? clamp(cg.testT / 1.6, 0, 1) : 0;
    const steer = cg.stage === 'play' ? clamp((cg.ty !== null ? cg.ty - s.y : 0) * 4 + ((cg.held.down || cg.keys.down ? 1 : 0) - (cg.held.up || cg.keys.up ? 1 : 0)) * 0.25, -0.3, 0.3) : 0;
    ctx.save(); ctx.translate(shx, sy); ctx.rotate(steer + sinking * 0.5); ctx.scale(1 - sinking * 0.3, 1 - sinking * 0.3); ctx.globalAlpha = 1 - sinking * 0.8;
    // 船的尾跡
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(-50, -14); ctx.lineTo(-140, -30); ctx.lineTo(-140, 30); ctx.lineTo(-50, 14); ctx.fill();
    ctx.fillStyle = s.inv > 0 && Math.floor(time * 12) % 2 ? '#c0392b' : '#7a4b2a';
    ctx.beginPath(); ctx.moveTo(-52, -20); ctx.lineTo(30, -22); ctx.quadraticCurveTo(62, -12, 70, 0); ctx.quadraticCurveTo(62, 12, 30, 22); ctx.lineTo(-52, 20); ctx.quadraticCurveTo(-60, 0, -52, -20); ctx.fill();
    ctx.fillStyle = '#a87448'; ctx.beginPath(); ctx.moveTo(-44, -14); ctx.lineTo(26, -15); ctx.quadraticCurveTo(52, -8, 58, 0); ctx.quadraticCurveTo(52, 8, 26, 15); ctx.lineTo(-44, 14); ctx.fill();
    // 船裡的水
    if (s.water > 1) { ctx.fillStyle = `rgba(80,170,230,${0.3 + (s.water / 100) * 0.6})`; ctx.beginPath(); ctx.ellipse(-6, 0, 44 * (0.3 + s.water / 140), 13 * (0.3 + s.water / 140), 0, 0, 7); ctx.fill(); }
    // 貨
    const nCargo = Math.min(10, Math.round(lf * 10));
    for (let i = 0; i < nCargo; i++) { ctx.fillStyle = i % 4 === 3 ? '#d8dde0' : '#c8632f'; ctx.fillRect(-36 + (i % 5) * 13, i < 5 ? -11 : 2, 11, 8); }
    // 帆
    ctx.fillStyle = '#f2ead8'; ctx.fillRect(0, -40, 9, 80); ctx.fillStyle = '#c0392b'; for (let i = 0; i < 4; i++) ctx.fillRect(0, -36 + i * 20, 9, 7);
    ctx.restore(); ctx.globalAlpha = 1;
    drawParts();
    // ---- 上面的資訊列 ----
    ctx.fillStyle = 'rgba(10,20,30,.72)'; ctx.fillRect(-400, 0, VW + 800, 54);
    const bx0 = 50, bx1 = VW - 50, by = 27;
    ctx.fillStyle = '#2a3b4d'; rr(bx0, by - 6, bx1 - bx0, 12, 6); ctx.fill();
    for (const st of v.storms) { ctx.fillStyle = 'rgba(160,170,190,.7)'; ctx.fillRect(mix(bx0, bx1, st.x0 / v.len), by - 6, ((st.x1 - st.x0) / v.len) * (bx1 - bx0), 12); }
    if (v.cape) { ctx.fillStyle = '#ff8a3d'; ctx.fillRect(mix(bx0, bx1, v.cape[0] / v.len), by - 6, ((v.cape[1] - v.cape[0]) / v.len) * (bx1 - bx0), 12); }
    const ulu = lvNow().voy === 'ulu'; txt(ulu ? '🏝️' : '⚒️', bx0 - 22, by, { size: 22, outline: null }); txt(ulu ? '🏛️' : '⛏️', bx1 + 22, by, { size: 22, outline: null });
    txt('⛵', mix(bx0, bx1, clamp(s.x / v.len, 0, 1)), by - 2, { size: 26, outline: null });
    // 進水的水桶
    const wx0 = 24, wy0 = VH - 225, wh = 150;
    ctx.fillStyle = 'rgba(10,20,30,.7)'; rr(wx0 - 8, wy0 - 34, 62, wh + 60, 14); ctx.fill();
    ctx.fillStyle = '#0b1626'; rr(wx0, wy0, 46, wh, 8); ctx.fill();
    ctx.fillStyle = s.water > 70 ? '#ff6b5b' : '#5ab4e6'; rr(wx0 + 3, wy0 + 3 + (wh - 6) * (1 - s.water / 100), 40, (wh - 6) * (s.water / 100), 6); ctx.fill();
    txt(T('進水', 'water'), wx0 + 23, wy0 - 16, { size: 16 });
    txt(`${Math.round(s.water)}`, wx0 + 23, wy0 + wh + 14, { size: 16 });
    // 乾舷：船邊高出浪多少（右下角的小圖）
    const fx = VW - 120, fy = VH - 140, fb = M.freeboard(s.lf), wv = M.waveAt(cg.lv, s.x, s.y, s.t);
    ctx.fillStyle = 'rgba(10,20,30,.72)'; rr(fx - 92, fy - 70, 196, 150, 14); ctx.fill();
    txt(T('船邊 vs 浪', 'Side vs wave'), fx + 6, fy - 52, { size: 15 });
    const base = fy + 46, hk = 120;
    ctx.fillStyle = '#7a4b2a'; ctx.fillRect(fx - 60, base - fb * hk, 50, fb * hk + 20);
    ctx.fillStyle = wv > fb ? '#ff6b5b' : '#5ab4e6'; ctx.fillRect(fx + 10, base - wv * hk, 50, wv * hk + 20);
    txt(T('船', 'ship'), fx - 35, base + 22, { size: 14, weight: 700 }); txt(T('浪', 'wave'), fx + 35, base + 22, { size: 14, weight: 700 });
    if (cg.stage === 'play' && !cg.demo && !cg.auto && s.t < 4) { ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 5); txt(T('👆 用手指拖船，或按住 ⬆ ⬇', '👆 Drag the ship, or hold ⬆ ⬇'), VW / 2 + 40, laneY(s.y) + 70, { size: 19, color: '#ffd34d' }); ctx.globalAlpha = 1; }
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(-400, -200, VW + 800, VH + 400); }
  }
  function drawGame() {
    const l = lvNow();
    if (l.kind === 'voyage') { if (cg.phase === 'load' || cg.stage === 'ready') drawLoad(); else drawSail(); }
    else if (cg.stage === 'reveal' || ((cg.stage === 'win' || cg.stage === 'fail') && l.kind === 'wax' && cg.result !== 'crack' && cg.result !== 'wax')) drawReveal();
    else if (cg.phase === 'wax' || cg.result === 'crack') drawWax();
    else drawForge();
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(10,6,4,.55)'; ctx.fillRect(-400, -200, VW + 800, VH + 400);
      txt(`${LEVEL_TEXT[l.id].ico} ${M.LEVELS.indexOf(l) + 1}. ${L(LEVEL_TEXT[l.id].name)}`, VW / 2, VH / 2 - 30, { size: 34 });
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4); txt(T('點一下開始', 'Tap to start'), VW / 2, VH / 2 + 22, { size: 22, color: '#ffd34d' }); ctx.globalAlpha = 1;
    }
    if (flash > 0 && l.kind !== 'voyage') { ctx.fillStyle = `rgba(255,250,220,${flash})`; ctx.fillRect(-400, -200, VW + 800, VH + 400); }
  }

  // ---------- 玩法二：金屬偵探 ----------
  function artPos(i) {
    const n = M.ARTIFACTS.length, narrow = VW < 760;
    if (!narrow) return { x: VW / 2 + (i - (n - 1) / 2) * Math.min(190, (VW - 80) / n), y: 330 };
    const row = i < 3 ? 0 : 1, cnt = row ? 2 : 3, k = row ? i - 3 : i;
    return { x: VW / 2 + (k - (cnt - 1) / 2) * 180, y: row ? 440 : 250 };
  }
  function drawArtifact(id, x, y, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (id === 'axe') { ctx.fillStyle = '#8a5a33'; ctx.fillRect(-6, -60, 12, 120); ctx.fillStyle = '#c8632f'; ctx.beginPath(); ctx.moveTo(4, -56); ctx.lineTo(48, -70); ctx.lineTo(48, -16); ctx.lineTo(4, -30); ctx.fill(); }
    else if (id === 'sword') { ctx.rotate(-0.9); swordPath(-70, 0, 150, 1); ctx.fillStyle = '#d9a441'; ctx.fill(); }
    else if (id === 'tut') { ctx.rotate(-0.9); ctx.fillStyle = '#e3b23c'; ctx.fillRect(-70, -7, 40, 14); ctx.beginPath(); ctx.arc(-74, 0, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#7d8590'; ctx.beginPath(); ctx.moveTo(-30, -9); ctx.lineTo(60, -4); ctx.lineTo(74, 0); ctx.lineTo(60, 4); ctx.lineTo(-30, 9); ctx.fill(); ctx.fillStyle = '#4aa3c8'; ctx.fillRect(-60, -3, 6, 6); }
    else if (id === 'knife') { ctx.rotate(-0.9); ctx.fillStyle = '#5b3a24'; ctx.fillRect(-66, -7, 44, 14); ctx.fillStyle = '#8a95a3'; ctx.beginPath(); ctx.moveTo(-22, -10); ctx.lineTo(56, -6); ctx.lineTo(66, 4); ctx.lineTo(-22, 8); ctx.fill(); }
    else if (id === 'ding') { ctx.fillStyle = '#5f8a6f'; ctx.fillRect(-44, -30, 88, 54); ctx.fillRect(-36, -46, 12, 18); ctx.fillRect(24, -46, 12, 18); for (const lx of [-34, 26]) ctx.fillRect(lx, 24, 10, 30); ctx.fillStyle = '#3e6450'; ctx.fillRect(-36, -18, 72, 6); ctx.fillRect(-36, 4, 72, 6); }
    ctx.restore();
  }
  function drawDetective() {
    const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#16222f'); g.addColorStop(1, '#0b121a');
    ctx.fillStyle = g; ctx.fillRect(-400, -200, VW + 800, VH + 400);
    if (fr.stage === 'ding' || fr.stage === 'done') { drawDing(); return; }
    // 桌子
    ctx.fillStyle = '#3a2a1e'; rr(20, 150, VW - 40, 420, 24); ctx.fill(); ctx.fillStyle = '#4a3626'; rr(30, 160, VW - 60, 400, 20); ctx.fill();
    txt(T('🔍 金屬偵探：點一件寶物，用成分儀掃描', '🔍 Metal detective: tap a treasure to scan it'), VW / 2, 60, { size: 22 });
    txt(T('哪一把刀是從天上掉下來的？', 'Which blade fell from the sky?'), VW / 2, 98, { size: 20, color: '#ffd34d' });
    M.ARTIFACTS.forEach((a, i) => {
      const p = artPos(i), sel = fr.sel === a.id, done = fr.sorted[a.id];
      ctx.fillStyle = sel ? 'rgba(148,223,225,.22)' : 'rgba(0,0,0,.25)'; rr(p.x - 78, p.y - 88, 156, 170, 18); ctx.fill();
      if (sel) { ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; rr(p.x - 78, p.y - 88, 156, 170, 18); ctx.stroke(); }
      drawArtifact(a.id, p.x, p.y - 8, 0.8);
      txt(done ? `${CLS[M.classify(a.comp)].ico} ${L(CLS[M.classify(a.comp)].name)}` : `${'ABCDE'[i]}`, p.x, p.y + 64, { size: done ? 17 : 24, color: done ? '#a8ffc4' : '#fff' });
      if (sel && fr.scanT < 1.2) {
        const k = fr.scanT / 1.2, yy = p.y - 80 + k * 150;
        ctx.strokeStyle = '#7fffd4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p.x - 74, yy); ctx.lineTo(p.x + 74, yy); ctx.stroke();
        ctx.fillStyle = 'rgba(127,255,212,.15)'; ctx.fillRect(p.x - 74, p.y - 84, 148, yy - p.y + 84);
      }
    });
    // 成分儀的結果
    if (fr.sel && fr.scanT >= 1.2) {
      const a = M.ARTIFACTS.find((x) => x.id === fr.sel), keys = Object.keys(a.comp);
      const bx = 40, by = VH - 52, bw = VW - 80;
      ctx.fillStyle = '#0b1626'; rr(bx, by - 18, bw, 36, 10); ctx.fill();
      let x = bx + 4; const tot = keys.reduce((s, k) => s + a.comp[k], 0);
      for (const k of keys) { const w = ((bw - 8) * a.comp[k]) / Math.max(100, tot); ctx.fillStyle = EL[k][2]; ctx.fillRect(x, by - 14, Math.max(2, w), 28); if (w > 70) txt(`${L(EL[k])} ${a.comp[k]}%`, x + w / 2, by, { size: 16, color: '#111', outline: null }); x += w; }
      const small = keys.filter((k) => ((bw - 8) * a.comp[k]) / 100 <= 70).map((k) => `${L(EL[k])} ${a.comp[k]}%`).join('  ');
      if (small) txt(small, VW - 44, by - 34, { size: 17, align: 'right', color: '#cfe3f1' });
    }
    drawParts();
  }
  function drawDing() {
    const c = { x: VW / 2, y: 380 }, done = fr.res !== null, k = done ? clamp(fr.castT / 1.4, 0, 1) : 0, r = fr.res;
    ctx.fillStyle = '#2a1a14'; ctx.fillRect(-400, 520, VW + 800, 200);
    txt(T('🏺 幫后母戊鼎配料：832.84 公斤', '🏺 Mix the metal for the Houmuwu ding: 832.84 kg'), VW / 2, 60, { size: 22 });
    const total = fr.cu + fr.sn, p = M.tinPct(fr.cu, fr.sn);
    txt(`🟤 ${T('銅', 'copper')} ${fr.cu} kg ＋ ⚪ ${T('錫', 'tin')} ${fr.sn} kg ＝ ${total} kg${total ? ` · ${T('錫', 'tin')} ${pct(p)}` : ''}`, VW / 2, 100, { size: 20, color: '#ffe7c2' });
    // 重量條
    const x0 = 60, x1 = VW - 60, y = 140, px = (v) => x0 + clamp(v / 1000, 0, 1) * (x1 - x0);
    ctx.fillStyle = '#120c09'; rr(x0, y - 10, x1 - x0, 20, 10); ctx.fill();
    ctx.fillStyle = '#2f8a4a'; ctx.fillRect(px(M.DING.kg), y - 10, px(M.DING.MAX) - px(M.DING.kg), 20);
    ctx.fillStyle = '#c8632f'; ctx.fillRect(x0, y - 7, px(fr.cu) - x0, 14); ctx.fillStyle = '#d8dde0'; ctx.fillRect(px(fr.cu), y - 7, px(total) - px(fr.cu), 14);
    txt('832.84', px(M.DING.kg), y + 24, { size: 15, color: '#a8ffc4' });
    // 鼎
    const sag = r === 'soft' ? k : 0, leg = r === 'short' ? 1 : 0;
    ctx.save(); ctx.translate(c.x, c.y);
    const col = done && k > 0.6 ? metalCol(p) : '#8b5a3c';
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-130, -110); ctx.lineTo(130, -110); ctx.lineTo(120 - sag * 20, 40 + sag * 30); ctx.lineTo(-120 + sag * 20, 40 + sag * 30); ctx.fill();
    ctx.fillRect(-110, -160, 34, 54); ctx.fillRect(76, -160, 34, 54);
    for (const [lx, i] of [[-100, 0], [-40, 1], [40, 2], [100, 3]]) { if (leg && i === 3 && done && k > 0.6) continue; ctx.fillRect(lx - 14, 40 + sag * 30, 28, 90 - sag * 40); }
    if (done && k > 0.6) {
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-110, -80, 220, 10); ctx.fillRect(-110, -20, 220, 10);
      if (r === 'ok') { ctx.fillStyle = 'rgba(255,255,230,.3)'; ctx.fillRect(-120, -100, 60, 120); }
      if (r === 'brittle') { ctx.strokeStyle = '#1b120d'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-20, -110); ctx.lineTo(10, -50); ctx.lineTo(-14, 0); ctx.lineTo(20, 40); ctx.stroke(); }
    }
    if (done && k < 0.6) { ctx.fillStyle = `rgba(255,170,60,${0.4 + k})`; ctx.fillRect(-120, 40 - k * 250, 240, k * 250); }
    ctx.restore();
    if (r === 'spill' && k > 0.4) { ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.ellipse(c.x, 540, 120 + k * 200, 20, 0, 0, 7); ctx.fill(); }
    drawParts();
  }
  // 金屬偵探的動作
  function pickArt(id) {
    if (fr.stage !== 'scan') return;
    ac(); fr.sel = id; fr.wrong = null; fr.scanT = fr.scanned[id] ? 1.2 : 0;
    if (!fr.scanned[id]) { tone('sine', 600, 1400, 1.1, 0.06); }
    renderPanel();
  }
  function sortArt(cls) {
    if (fr.stage !== 'scan' || !fr.sel || fr.scanT < 1.2) return;
    const a = M.ARTIFACTS.find((x) => x.id === fr.sel), right = M.classify(a.comp);
    if (cls === right) {
      fr.sorted[a.id] = true; fr.wrong = null; ding(); const p = artPos(M.ARTIFACTS.indexOf(a)); sparks(p.x, p.y - 20, 20, '#a8ffc4');
      if (a.id === 'tut') { confetti(p.x, p.y - 40); clang(); floatText(T('天上掉下來的！', 'From the sky!'), p.x, p.y - 100, true); unlock('dagger'); }
      if (Object.keys(fr.sorted).length === M.ARTIFACTS.length) { detDone.sort = true; save('kidsci-bronzeage-detective', detDone); }
    } else { fr.wrong = cls; tone('square', 220, 160, 0.2, 0.06); buzz(40); }
    renderPanel();
  }
  function toDing() { fr.stage = 'ding'; fr.res = null; fr.castT = 0; pop(600, 0.1); renderPanel(); }
  function dingAdd(k, d) { if (fr.stage !== 'ding' || fr.res !== null) return; ac(); const step = k === 'cu' ? M.DING.CU : M.DING.SN; fr[k] = clamp(fr[k] + d * step, 0, k === 'cu' ? 1200 : 300); tone('triangle', k === 'cu' ? 300 : 700, 200, 0.1, 0.1); renderPanel(); }
  function castDing() {
    if (fr.stage !== 'ding' || fr.res !== null || fr.cu + fr.sn <= 0) return;
    ac(); fr.res = M.dingCheck(fr.cu, fr.sn); fr.castT = 0; hiss(1.2, 0.1); setRoar(0.15, 400); renderPanel();
  }
  function dingAgain() { fr.res = null; fr.castT = 0; renderPanel(); }
  function resetDetective() { Object.assign(fr, { stage: 'scan', sel: null, scanT: 0, scanned: {}, sorted: {}, wrong: null, cu: 0, sn: 0, res: null, castT: 0 }); parts.length = 0; renderPanel(); }
  function stepDetective(dt) {
    if (fr.stage === 'scan' && fr.sel && fr.scanT < 1.2) { fr.scanT += dt; if (fr.scanT >= 1.2) { fr.scanned[fr.sel] = true; ding(); if (Object.keys(fr.scanned).length === M.ARTIFACTS.length) { detDone.scan = true; save('kidsci-bronzeage-detective', detDone); } renderPanel(); } }
    if ((fr.stage === 'ding') && fr.res !== null && fr.castT < 1.6) {
      const prev = fr.castT; fr.castT += dt;
      if (prev < 1.4 && fr.castT >= 1.4) {
        stopRoar();
        if (fr.res === 'ok') { clang(); confetti(VW / 2, 300); floatText(T('鑄好了！', 'Cast!'), VW / 2, 200, true); unlock('ding'); detDone.ding = true; save('kidsci-bronzeage-detective', detDone); fr.stage = 'done'; }
        else if (fr.res === 'brittle') crash(); else thud();
        renderPanel();
      }
    }
    stepParts(dt); updatePanel();
  }

  // ---------- 版面 ----------
  function forgeTalk() {
    const l = lvNow(), s = cg.fs;
    if (cg.stage === 'ready') return L(READY[l.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>銅倒到虛線、錫加到綠色區、溫度在綠色區就倒。</b>換你試試看！', 'See? <b>Copper to the dashed line, tin into the green zone, pour when the temperature is green.</b> Your turn!') : `${L(CLEAR[l.id])}${l.id === 'ulu' ? T(' 你拿到兩張紀錄卡：<b>烏魯布倫號</b>和<b>大崩潰</b>。', ' You earned two record cards: <b>the Uluburun ship</b> and <b>the collapse</b>.') : ''}`;
    if (cg.stage === 'fail') { const r = cg.result; return `${L(FAIL[r])} ${L(FIX[r])}${cg.fresh === 'wreck' ? T(' 你拿到一張<b>紀錄卡</b>：真正的烏魯布倫號也沉了，3300 年後才被找到！', ' You got a <b>record card</b>: the real Uluburun ship sank too, and was found 3,300 years later!') : ''}`; }
    if (cg.stage === 'test') return l.kind === 'voyage' ? T('糟糕……', 'Oh no…') : T('倒進去了！冷卻以後……拿起來試試看！', 'Poured! Once it cools… let us test it!');
    if (cg.stage === 'reveal') return cg.crack < M.W.CRACK ? T(`<b>敲開泥殼！</b>點 ${M.W.CRACK} 下（${cg.crack}/${M.W.CRACK}）。`, `<b>Crack the clay!</b> Tap ${M.W.CRACK} times (${cg.crack}/${M.W.CRACK}).`) : T('看看鑄出來的是什麼……', 'Let us see what came out…');
    if (cg.demo) return T('看隊長示範一次。', 'Watch the Captain.');
    if (cg.phase === 'wax') {
      const w = cg.ws;
      if (w.ph === 'wax') return T(`<b>點一下捏一下</b>，把蠟捏成小牛（${w.taps}/${M.W.SHAPE}）。蠟軟軟的，很好塑形。`, `<b>Tap to shape</b> the wax into an ox (${w.taps}/${M.W.SHAPE}). Wax is soft and easy to shape.`);
      if (w.ph === 'clay') return T(`<b>包上泥</b>（${w.taps}/${M.W.CLAY}），上面留一個倒青銅的洞。`, `<b>Cover it in clay</b> (${w.taps}/${M.W.CLAY}), leaving a hole on top for the bronze.`);
      if (w.waxLeft > 0) return T(`<b>按住「🔥 加熱」</b>，蠟會融化從洞口流出來（還剩 ${Math.round(w.waxLeft)}）。`, `<b>Hold “🔥 Heat”</b>: the wax melts and runs out of the hole (${Math.round(w.waxLeft)} left).`);
      return T('<b>蠟流光了！</b>快放開加熱，按「➡️ 去倒青銅」，不然泥殼會烤裂！', '<b>All the wax is out!</b> Stop heating and press “➡️ Pour the bronze”, or the clay will crack!');
    }
    if (cg.phase === 'load') {
      const pr = M.loadProblem(cg.lv, cg.cargo), lf = M.loadFrac(cg.lv, cg.cargo);
      if (pr === 'min-sn') return T(`至少要載 <b>${M.voy(cg.lv).min.sn} 塊錫錠</b>才能鑄劍。<b>點錫錠</b>搬上船！`, `You need at least <b>${M.voy(cg.lv).min.sn} tin ingots</b> to make swords. <b>Tap the tin</b> to load it!`);
      if (pr === 'min-cu') return T('先搬<b>銅錠</b>（牛皮形的）上船，至少 8 噸。', 'Load the <b>copper ingots</b> (the oxhide-shaped ones) first: at least 8 tonnes.');
      if (pr === 'ratio-cu') return T('<b>錫太少了！</b>銅和錫要大約 <b>10 比 1</b> 才能做青銅，多搬一點錫。', '<b>Not enough tin!</b> Bronze needs about <b>10 to 1</b> copper to tin. Load more tin.');
      if (pr === 'ratio-sn') return T('<b>錫太多了！</b>錫很貴，又會讓青銅變脆。要大約 <b>10 比 1</b>。', '<b>Too much tin!</b> Tin is precious and too much makes bronze brittle. Aim for about <b>10 to 1</b>.');
      if (lf > 1) return T('<b>太重了！</b>水面已經超過<b>紅色載重線</b>，這樣出港會沉喔！', '<b>Too heavy!</b> The water is above the <b>red load line</b>. It will sink if you leave like this!');
      return lf > 0.85 ? T('可以出發了！貨很重，船<b>吃水很深</b>，浪比較容易打進來，轉彎也比較慢。', 'Ready to sail! The ship is heavy and <b>sits low</b>, so waves splash in more easily and it turns slowly.') : T('可以出發了！船還有點高，<b>多載一點</b>可以多賺星星，但浪會比較容易打進來。', 'Ready to sail! The ship sits fairly high. <b>Load more</b> for an extra star, but waves will get in more easily.');
    }
    if (cg.phase === 'sail') {
      const v = cg.vs, vv = M.voy(cg.lv);
      if (vv.cape && v.x > vv.cape[0] - 8 && v.x < vv.cape[1]) return T('<b>烏魯布倫海角</b>到了！真正的烏魯布倫號大約 3300 年前就在這附近沉了，小心！', '<b>Cape Uluburun!</b> The real Uluburun ship sank near here about 3,300 years ago. Careful!');
      if (v.water > 60) return T('<b>船快滿水了！</b>水手在拚命舀水，快離開大浪！', '<b>The ship is filling up!</b> The crew are bailing hard. Get out of the big waves!');
      if (v.splash > 0) return T('<b>浪打進船裡了！</b>貨越重，船邊離水面越近。開出<b>深色的暴風雨</b>！', '<b>Waves are coming aboard!</b> The heavier the cargo, the lower the sides. Steer out of the <b>dark storm</b>!');
      return T('<b>用手指拖船，或按住 ⬆ ⬇</b>，躲開礁石和暴風雨。', '<b>Drag the ship, or hold ⬆ ⬇</b> to dodge the reefs and storms.');
    }
    // 工坊
    const metal = s.cu + s.sn, p = M.tinPct(s.cu, s.sn), z = M.heatZone(s);
    if (l.kind === 'wax' && s.wax > M.F.WAX_OK) return T('模子裡還有蠟喔……現在倒會怎樣呢？', 'There is still wax in the mould… what will happen if you pour?');
    if (metal < l.need) return T(`<b>按住「🟤 銅」</b>倒進坩堝，要超過<b>虛線</b>（${l.need} 格）。`, `<b>Hold “🟤 Copper”</b> to fill the crucible past the <b>dashed line</b> (${l.need}).`);
    if (p < M.OK_RANGE[0]) return T(`現在<b>太軟</b>（錫 ${pct(p)}）。<b>按住「⚪ 錫」</b>加一點，到綠色區。`, `Too <b>soft</b> right now (tin ${pct(p)}). <b>Hold “⚪ Tin”</b> to add a little, into the green zone.`);
    if (p > M.OK_RANGE[1]) return T('<b>錫太多了</b>，會變脆！<b>多加銅</b>，或按「倒掉重來」。', '<b>Too much tin</b>: it will be brittle! <b>Add copper</b>, or press “Start over”.');
    if (!l.autoHeat && z === 'cold') return T(`比例好了！<b>點「🔥 風箱」</b>讓火變旺，溫度要進<b>綠色區</b>（現在 ${Math.round(s.T)} 度）。`, `Good mix! <b>Tap “🔥 Bellows”</b> to fan the fire into the <b>green zone</b> (now ${Math.round(s.T)} °C).`);
    if (z === 'hot') return T('<b>太燙了！</b>放開風箱，等溫度降回綠色區。', '<b>Too hot!</b> Stop pumping and let it cool back into the green zone.');
    return T('<b>就是現在！點「🫗 倒進模子」！</b>', '<b>Now! Tap “🫗 Pour”!</b>');
  }
  function detTalk() {
    if (fr.stage === 'scan') {
      if (!fr.sel) return T('桌上有 5 件古代寶物。<b>點一件</b>，用成分儀看看裡面有哪些金屬！', 'Five ancient treasures are on the table. <b>Tap one</b> and use the analyser to see what metals are inside!');
      const a = M.ARTIFACTS.find((x) => x.id === fr.sel);
      if (fr.scanT < 1.2) return T('掃描中……', 'Scanning…');
      if (fr.sorted[a.id]) return `${ART[a.id].ico} <b>${L(ART[a.id].name)}</b>：${L(ART[a.id].fact)}`;
      if (fr.wrong) return `${T('再看看成分：', 'Check the elements again: ')}${L(WRONG[fr.wrong])}`;
      return T('看下面的長條：主要是<b>銅</b>還是<b>鐵</b>？有沒有<b>錫</b>或<b>鎳</b>？選一個答案！', 'Look at the bar below: is it mostly <b>copper</b> or <b>iron</b>? Is there <b>tin</b> or <b>nickel</b>? Pick an answer!');
    }
    if (fr.stage === 'ding') {
      if (fr.res === null) return T('商朝的后母戊鼎重 <b>832.84 公斤</b>。加銅（50 公斤一籃）和錫（10 公斤一籃），總重要<b>超過 832.84</b>，錫大約<b>十分之一</b>，再按「鑄鼎」！', 'The Shang Houmuwu ding weighs <b>832.84 kg</b>. Add copper (50 kg a basket) and tin (10 kg a basket) until the total is <b>over 832.84</b> with about <b>one tenth tin</b>, then press “Cast”!');
      if (fr.castT < 1.4) return T('倒青銅……', 'Pouring the bronze…');
      return { short: T('<b>少一隻腳！</b>金屬不夠，鼎沒鑄滿。總重要超過 832.84 公斤。', '<b>A leg is missing!</b> Not enough metal to fill the mould. The total must be over 832.84 kg.'), spill: T('<b>溢出來了！</b>金屬太多，滿地都是。不要超過 950 公斤。', '<b>It overflowed!</b> Too much metal spilled everywhere. Stay under 950 kg.'), soft: T('<b>鼎軟掉、凹下去了！</b>錫太少。', '<b>The ding sagged!</b> Too little tin.'), brittle: T('<b>鼎裂開了！</b>錫太多，太脆。', '<b>The ding cracked!</b> Too much tin made it brittle.') }[fr.res] || '';
    }
    return T('<b>你是金屬偵探！</b>銅加錫做出青銅，隕鐵的鎳很多。青銅時代結束後，人類開始大量用<b>鐵</b>，下一集 SP.39 見！', '<b>You are a metal detective!</b> Copper plus tin makes bronze, and meteorite iron is full of nickel. After the Bronze Age people turned to <b>iron</b>: see you in SP.39!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('青銅時代紀錄卡', 'Bronze Age record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function starRules() {
    const l = lvNow();
    if (l.kind === 'voyage') return l.voy === 'tin' ? T('★ 平安到港　★ 載 7 塊以上的錫　★ 沒撞到礁石', '★ Reach port　★ Carry 7+ tin ingots　★ Never hit a reef') : T('★ 平安到港　★ 銅和錫剛好 10 比 1　★ 沒撞到礁石', '★ Reach port　★ Exactly 10 to 1 copper to tin　★ Never hit a reef');
    if (l.autoHeat) return T(`★ 鑄成功　★ 錫 8–12%　★ ${l.par} 秒內`, `★ Success　★ Tin 8–12%　★ Within ${l.par} s`);
    return l.kind === 'wax' ? T('★ 鑄成功　★ 錫 8–12%　★ 烤得剛好、倒的溫度在亮綠色區', '★ Success　★ Tin 8–12%　★ Baked just right and poured in the bright green zone') : T('★ 鑄成功　★ 錫 8–12%　★ 倒的溫度在亮綠色區', '★ Success　★ Tin 8–12%　★ Poured in the bright green zone');
  }
  function setFree() {
    const playing = tab === 'forge' ? cg.stage !== 'win' && cg.stage !== 'fail' : fr.stage !== 'done';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'forge') {
      const l = lvNow(), top = unlockedLevel(), st = cg.stage, dis = cg.demo || cg.auto ? 'disabled' : '';
      let controls = '';
      if (st === 'play') {
        if (cg.phase === 'forge') controls = `<div class="pad three">
            <button class="pm hold" id="b-cu" type="button" ${dis}><span class="big">🟤</span><span>${T('按住倒銅', 'Hold: copper')}</span></button>
            <button class="pm hold" id="b-pump" type="button" ${dis || (l.autoHeat ? 'disabled' : '')}><span class="big">🔥</span><span>${l.autoHeat ? T('師傅顧火', 'Master’s fire') : T('風箱', 'Bellows')}</span></button>
            <button class="pm hold" id="b-sn" type="button" ${dis}><span class="big">⚪</span><span>${T('按住倒錫', 'Hold: tin')}</span></button>
          </div>
          <button class="cta" id="b-pour" type="button" ${dis}>🫗 ${T('倒進模子', 'Pour into the mould')}</button>
          <button class="ghost" id="b-dump" type="button" ${dis}>🗑️ ${T('倒掉重來', 'Start over')}</button>
          <p class="keys">${T('鍵盤：按住 ← 倒銅、按住 → 倒錫、空白鍵拉風箱、Enter 倒進模子', 'Keyboard: hold ← copper, hold → tin, Space bellows, Enter to pour')}</p>`;
        else if (cg.phase === 'wax') {
          const w = cg.ws;
          controls = w.ph === 'bake' ? `<div class="pad two"><button class="cta hold" id="b-heat" type="button" ${dis}>🔥 ${T('按住加熱', 'Hold to heat')}</button><button class="cta next" id="b-next" type="button" ${dis}>➡️ ${T('去倒青銅', 'Pour the bronze')}</button></div><p class="keys">${T('鍵盤：按住空白鍵加熱、Enter 去倒青銅', 'Keyboard: hold Space to heat, Enter to pour')}</p>`
            : `<button class="cta" id="b-tap" type="button" ${dis}>${w.ph === 'wax' ? `👐 ${T('捏一下', 'Shape')}` : `🟫 ${T('包一層泥', 'Add clay')}`}</button><p class="keys">${T('鍵盤：空白鍵', 'Keyboard: Space')}</p>`;
        } else if (cg.phase === 'load') {
          const v = M.voy(cg.lv), pr = M.loadProblem(cg.lv, cg.cargo);
          controls = `<div class="loadrows">${v.goods.map((g) => `<div class="loadrow"><span>${g.k === 'cu' ? `🟤 ${T('銅錠', 'Copper')}` : `⚪ ${T('錫錠', 'Tin')}`}<small>${g.w} ${T('噸', 't')}</small></span><button type="button" class="round-btn" data-cargo="${g.k}" data-d="-1" ${dis} aria-label="${T('少一塊', 'One less')}">−</button><b>${cg.cargo[g.k] || 0}</b><button type="button" class="round-btn" data-cargo="${g.k}" data-d="1" ${dis} aria-label="${T('多一塊', 'One more')}">＋</button></div>`).join('')}</div>
            <button class="cta" id="b-go" type="button" ${dis || (pr ? 'disabled' : '')}>⛵ ${T('出發！', 'Set sail!')}</button>`;
        } else if (cg.phase === 'sail') controls = `<div class="pad two"><button class="pm hold" id="b-up" type="button" ${dis}><span class="big">⬆️</span><span>${T('往岸邊', 'To shore')}</span></button><button class="pm hold" id="b-down" type="button" ${dis}><span class="big">⬇️</span><span>${T('往外海', 'To sea')}</span></button></div><p class="keys">${T('鍵盤：按住 ↑ ↓；也可以用手指或滑鼠拖船', 'Keyboard: hold ↑ ↓, or drag the ship')}</p>`;
      }
      if (st === 'reveal') controls = `<button class="cta" id="b-crack" type="button" ${dis}>🔨 ${T('敲開泥殼', 'Crack the clay')}（${cg.crack}/${M.W.CRACK}）</button>`;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">${LEVEL_TEXT[l.id].ico} ${l.kind === 'voyage' ? T('開始載貨！', 'Start loading!') : T('開始鑄造！', 'Start casting!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${controls}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : l.kind === 'voyage' ? T('平安到港！', 'Safe in port!') : T('鑄造成功！', 'Cast it!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${starRules()}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<p class="fact">🏚️ ${L(REC.collapse.text)}</p><button class="cta next" id="next" type="button">${T('下一步：金屬偵探 →', 'Next: metal detective →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((lv, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' || st === 'test' || st === 'reveal' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[lv.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[lv.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startLevel());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('detect'));
      bindHold($('#b-cu'), (on) => { cg.held.cu = on; });
      bindHold($('#b-sn'), (on) => { cg.held.sn = on; });
      bindHold($('#b-pump'), (on) => { cg.held.pump = on; if (on) req('pump'); });
      bindHold($('#b-heat'), (on) => { cg.held.heat = on; });
      bindHold($('#b-up'), (on) => { cg.held.up = on; if (on) cg.ty = null; });
      bindHold($('#b-down'), (on) => { cg.held.down = on; if (on) cg.ty = null; });
      $('#b-pour')?.addEventListener('click', () => req('pour'));
      $('#b-dump')?.addEventListener('click', () => req('dump'));
      $('#b-tap')?.addEventListener('click', () => req('tap'));
      $('#b-next')?.addEventListener('click', () => req('next'));
      $('#b-go')?.addEventListener('click', depart);
      $('#b-crack')?.addEventListener('click', crackTap);
      panel.querySelectorAll('[data-cargo]').forEach((b) => { b.onclick = () => addCargo(b.dataset.cargo, +b.dataset.d); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      talkKey = '';
    } else {
      const sel = fr.sel && M.ARTIFACTS.find((x) => x.id === fr.sel), allSorted = Object.keys(fr.sorted).length === M.ARTIFACTS.length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${fr.stage === 'scan' && sel && fr.scanT >= 1.2 && !fr.sorted[sel.id] ? `<fieldset class="quiz"><legend><i>?</i>${T(`寶物 ${'ABCDE'[M.ARTIFACTS.indexOf(sel)]} 是什麼金屬？`, `What metal is treasure ${'ABCDE'[M.ARTIFACTS.indexOf(sel)]}?`)}</legend><div class="two">${Object.keys(CLS).map((k) => `<button type="button" data-cls="${k}" class="${fr.wrong === k ? 'wrong' : ''}">${CLS[k].ico} ${L(CLS[k].name)}</button>`).join('')}</div></fieldset>` : ''}
        ${fr.stage === 'scan' && !sel ? `<div class="pick-row">${M.ARTIFACTS.map((a, i) => `<button type="button" class="ghost" data-art="${a.id}">${fr.sorted[a.id] ? '✅' : '🔍'} ${'ABCDE'[i]}</button>`).join('')}</div>` : ''}
        ${fr.stage === 'scan' && sel && (fr.sorted[sel.id] || fr.scanT < 1.2) ? `<div class="pick-row">${M.ARTIFACTS.map((a, i) => `<button type="button" class="ghost" data-art="${a.id}" aria-pressed="${fr.sel === a.id}">${fr.sorted[a.id] ? '✅' : '🔍'} ${'ABCDE'[i]}</button>`).join('')}</div>` : ''}
        ${fr.stage === 'scan' && allSorted ? `<button class="cta next" id="toding" type="button">${T('下一步：幫后母戊鼎配料 →', 'Next: mix the metal for the great ding →')}</button>` : ''}
        ${fr.stage === 'ding' && fr.res === null ? `<div class="loadrows"><div class="loadrow"><span>🟤 ${T('銅', 'Copper')}<small>50 kg</small></span><button type="button" class="round-btn" data-ding="cu" data-d="-1" aria-label="${T('少一籃', 'One less')}">−</button><b>${fr.cu}</b><button type="button" class="round-btn" data-ding="cu" data-d="1" aria-label="${T('多一籃', 'One more')}">＋</button></div>
            <div class="loadrow"><span>⚪ ${T('錫', 'Tin')}<small>10 kg</small></span><button type="button" class="round-btn" data-ding="sn" data-d="-1" aria-label="${T('少一籃', 'One less')}">−</button><b>${fr.sn}</b><button type="button" class="round-btn" data-ding="sn" data-d="1" aria-label="${T('多一籃', 'One more')}">＋</button></div></div>
          <button class="cta" id="cast" type="button" ${fr.cu + fr.sn ? '' : 'disabled'}>🔥 ${T('鑄鼎！', 'Cast the ding!')}</button>` : ''}
        ${fr.stage === 'ding' && fr.res !== null && fr.res !== 'ok' && fr.castT >= 1.4 ? `<button class="cta" id="dagain" type="button">🔁 ${T('調整再鑄一次', 'Adjust and cast again')}</button>` : ''}
        ${fr.stage === 'done' ? `<div class="badge"><span class="big">🔍</span><b>${T('金屬偵探', 'Metal detective')}</b><span>${T('寶物分好了、大鼎也鑄好了！', 'Treasures sorted and the great ding cast!')}</span></div><button class="ghost" id="detagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${Object.keys(fr.scanned).length === M.ARTIFACTS.length || detDone.scan ? 'done' : ''}">${T('用成分儀掃描 5 件寶物', 'Scan all 5 treasures')}<em>${Object.keys(fr.scanned).length} / ${M.ARTIFACTS.length}</em></li>
          <li class="${allSorted || detDone.sort ? 'done' : ''}">${T('分出純銅、青銅、鐵和隕鐵', 'Sort copper, bronze, iron and meteorite iron')}<em>${Object.keys(fr.sorted).length} / ${M.ARTIFACTS.length}</em></li>
          <li class="${fr.sorted.tut || records.includes('dagger') ? 'done' : ''}">${T('找到天上掉下來的刀', 'Find the blade that fell from the sky')}</li>
          <li class="${fr.stage === 'done' || detDone.ding ? 'done' : ''}">${T('幫后母戊鼎配好銅和錫', 'Mix copper and tin for the Houmuwu ding')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-art]').forEach((b) => { b.onclick = () => pickArt(b.dataset.art); });
      panel.querySelectorAll('[data-cls]').forEach((b) => { b.onclick = () => sortArt(b.dataset.cls); });
      panel.querySelectorAll('[data-ding]').forEach((b) => { b.onclick = () => dingAdd(b.dataset.ding, +b.dataset.d); });
      $('#toding')?.addEventListener('click', toDing);
      $('#cast')?.addEventListener('click', castDing);
      $('#dagain')?.addEventListener('click', dingAgain);
      $('#detagain')?.addEventListener('click', resetDetective);
      talkKey = '';
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree(); updatePanel();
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
  let talkKey = '';
  function updatePanel() {
    const t = $('#talk'); if (!t) return;
    const talk = tab === 'forge' ? forgeTalk() : detTalk();
    let extra = '';
    if (tab === 'forge' && cg.stage === 'play' && cg.phase === 'forge') { const z = M.heatZone(cg.fs); extra = `${z}|${M.tinPct(cg.fs.cu, cg.fs.sn) > 0}`; }
    const key = `${talk}|${extra}|${lang}`;
    if (key === talkKey) return; talkKey = key;
    if (t.innerHTML !== talk) t.innerHTML = talk;
    if (tab === 'forge' && cg.stage === 'play' && cg.phase === 'forge') {
      const s = cg.fs, l = lvNow(), p = M.tinPct(s.cu, s.sn), z = M.heatZone(s), metal = s.cu + s.sn;
      $('#b-cu')?.classList.toggle('alert', metal < l.need || p > M.OK_RANGE[1]);
      $('#b-sn')?.classList.toggle('alert', metal >= l.need && p < M.OK_RANGE[0]);
      $('#b-pump')?.classList.toggle('alert', !l.autoHeat && metal >= l.need && z === 'cold');
      $('#b-pour')?.classList.toggle('ready', metal >= l.need && p >= M.OK_RANGE[0] && p <= M.OK_RANGE[1] && (z === 'ok' || z === 'nice'));
    }
    canvas?.setAttribute('aria-label', tab === 'forge' ? T(`遊戲畫面：${L(LEVEL_TEXT[lvNow().id].name)}。`, `Game screen: ${L(LEVEL_TEXT[lvNow().id].name)}.`) + (t.textContent || '') : T('金屬偵探的桌子。', 'The metal detective’s table.') + (t.textContent || ''));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play' || cg.stage === 'test' || cg.stage === 'reveal') resetLevel();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0; cg.held = {}; cg.keys = {};
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    fit(); renderPanel();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('人類演化特輯 5 · 人類第一場全球化', 'Human evolution special 5 · the first globalisation')}</p>
          <h1>${T('青銅<em>商船大冒險</em>', 'Bronze <em>merchant ship adventure</em>')}</h1>
          <p class="sub">${T('純銅太軟，加一點錫就變成又硬又韌的青銅！可是錫好稀少，要開船到遠方去載。當青銅匠、當船長，再重現 3300 年前的烏魯布倫號！', 'Pure copper is too soft, but add a little tin and you get hard, tough bronze! Tin is rare, though, so you must sail far to fetch it. Be a bronzesmith and a sea captain, then relive the Uluburun voyage of 3,300 years ago!')}</p>
          <p class="safety" role="note">⚠️ ${T('熔化的青銅超過 <b>1000 度</b>，會噴濺、會嚴重燙傷；刀和劍也很危險。小朋友<b>千萬不要自己熔金屬、做刀子</b>，在遊戲裡玩就好！', 'Molten bronze is over <b>1,000 °C</b>: it spatters and causes terrible burns, and blades are dangerous too. Kids must <b>never melt metal or make knives themselves</b>. Play it here instead!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="forge" aria-selected="${tab === 'forge'}"><span class="n">1</span><span class="t">⚒️ ${T('青銅工坊＋商船', 'Workshop & ship')}<small>${T('配方、風箱、出海、失蠟法', 'Recipe, bellows, voyages, lost wax')}</small></span></button>
          <button type="button" role="tab" data-tab="detect" aria-selected="${tab === 'detect'}"><span class="n">2</span><span class="t">🔍 ${T('金屬偵探', 'Metal detective')}<small>${T('成分儀、星際刀、大鼎', 'Analyser, space dagger, great ding')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('青銅時代的三個祕密', 'Three secrets of the Bronze Age')}</h2>
          <div class="steps">
            <article><div class="ico">🗡️</div><h3>${T('銅＋錫＝青銅', 'Copper + tin = bronze')}</h3><p>${T('純銅很軟，做成劍一砍就彎。加大約<b>十分之一的錫</b>，就變成又硬又不容易斷的<b>青銅</b>，熔點也從 1085 度降到大約 1000 度，比較好鑄。錫太多反而會變脆。', 'Pure copper is soft: a copper sword bends at the first chop. Add about <b>one tenth tin</b> and you get <b>bronze</b>, hard and tough, which melts at about 1000 °C instead of 1085 °C and is easier to cast. Too much tin makes it brittle.')}</p></article>
            <article><div class="ico">⛵</div><h3>${T('為了錫，開出貿易路線', 'Trade routes for tin')}</h3><p>${T('錫礦很少，只在少數地方有，於是人們開出幾千公里長的貿易路線。土耳其外海的<b>烏魯布倫號</b>（大約西元前 1300 年）載了大約 <b>10 噸銅和 1 噸錫</b>，剛好是青銅的比例，還有很多國家的貨，是一個水下時光膠囊。', 'Tin ore is rare, so people opened trade routes thousands of kilometres long. The <b>Uluburun ship</b> (about 1300 BC), wrecked off Turkey, carried about <b>10 tonnes of copper and 1 tonne of tin</b> (just the bronze recipe) and goods from many lands: an underwater time capsule.')}</p></article>
            <article><div class="ico">🌠</div><h3>${T('天上掉下來的鐵', 'Iron from the sky')}</h3><p>${T('圖坦卡門墓裡的鐵刀，<b>鎳</b>大約有 11%。古代從礦石煉出來的鐵，鎳都很少（不到 4%），所以這把刀是用<b>隕石</b>做的！', 'The iron dagger from Tutankhamun’s tomb holds about 11% <b>nickel</b>. Iron smelted from ore in ancient times has very little nickel (under 4%), so this blade was made from a <b>meteorite</b>!')}</p></article>
          </div>
          <p class="more">${T('青銅可以倒進模子「鑄造」，同一個模子能做出很多一樣的工具；失蠟法能做出很複雜的形狀。商朝的后母戊鼎重 832.84 公斤，是用好幾塊泥範拼起來鑄的。誰控制了礦產和貿易路線，誰就更有力量；青銅農具讓糧食變多，文字、法律和宗教跟著發展。大約西元前 1200 年，乾旱、戰亂、貿易斷掉，錫運不過來，很多王國倒下，之後鐵器時代來了。', 'Bronze can be poured into moulds, so one mould can make many identical tools, and lost-wax casting makes very detailed shapes. The Shang Houmuwu ding weighs 832.84 kg and was cast in a mould of many clay pieces. Whoever controlled the mines and trade routes held power; bronze farm tools meant more food, and writing, law and religion grew. Around 1200 BC drought, war and broken trade cut off the tin, many kingdoms fell, and the Iron Age followed.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》人類演化特輯：銅和錫的混搭、跨越幾千公里的錫貿易、烏魯布倫號沉船、失蠟法、后母戊鼎、圖坦卡門的隕鐵刀，還有青銅時代的大崩潰。', 'This experiment game goes with the human evolution special of Science Good Listen: mixing copper and tin, tin trade over thousands of kilometres, the Uluburun shipwreck, lost-wax casting, the Houmuwu ding, Tutankhamun’s meteorite dagger and the Bronze Age collapse.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); talkKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = onDown;
    canvas.onpointermove = (e) => { if (canvasHold === 'drag') { const r = canvas.getBoundingClientRect(); cg.ty = clamp((wy(e.clientY - r.top) - 150) / 440, 0.02, 0.98); } };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { if (canvasHold && canvasHold !== 'drag') cg.held[canvasHold] = false; if (canvasHold === 'drag') cg.ty = null; canvasHold = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  let canvasHold = null;
  function onDown(e) {
    const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
    ac();
    const cap = () => { try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } };
    if (tab === 'detect') {
      if (fr.stage === 'scan') M.ARTIFACTS.forEach((a, i) => { const p = artPos(i); if (Math.abs(x - p.x) < 80 && Math.abs(y - p.y) < 90) pickArt(a.id); });
      return;
    }
    if (cg.stage === 'ready') { startLevel(); return; }
    if (cg.stage === 'reveal') { crackTap(); return; }
    if (!ctrl()) return;
    if (cg.phase === 'forge') {
      const p = P();
      if (inRect(x, y, p.cu)) { cg.held.cu = true; canvasHold = 'cu'; cap(); }
      else if (inRect(x, y, p.sn)) { cg.held.sn = true; canvasHold = 'sn'; cap(); }
      else if (!lvNow().autoHeat && inRect(x, y, p.bel, 30)) { cg.held.pump = true; canvasHold = 'pump'; req('pump'); cap(); }
      else if (Math.hypot(x - p.cru.x, y - p.cru.y) < 90 || inRect(x, y, { x: p.mold.x, y: p.mold.y - 20, w: p.mold.len + 40, h: 80 })) req('pour');
    } else if (cg.phase === 'wax') {
      if (cg.ws.ph === 'bake') { cg.held.heat = true; canvasHold = 'heat'; cap(); } else req('tap');
    } else if (cg.phase === 'load') {
      for (const pl of loadPiles()) if (Math.abs(x - pl.x) < 70 && Math.abs(y - pl.y) < 60) addCargo(pl.k, 1);
    } else if (cg.phase === 'sail') { canvasHold = 'drag'; cap(); cg.ty = clamp((y - 150) / 440, 0.02, 0.98); }
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .loadrows, .pick-row')) return;
    if (tab !== 'forge') return;
    if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startLevel(); e.preventDefault(); return; }
    if (cg.stage === 'reveal' && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { crackTap(); e.preventDefault(); return; }
    if (!ctrl()) return;
    if (t.closest && t.closest('.pad, .panel .cta, .panel .ghost') && (e.key === ' ' || e.key === 'Enter')) return;
    if (cg.phase === 'forge') {
      if (isKey(e, ['ArrowLeft', 'a', 'A'])) { cg.keys.cu = true; e.preventDefault(); }
      else if (isKey(e, ['ArrowRight', 'd', 'D'])) { cg.keys.sn = true; e.preventDefault(); }
      else if (isKey(e, [' ', 'ArrowUp', 'w', 'W'])) { if (!e.repeat) { req('pump'); cg.keys.pump = true; } e.preventDefault(); }
      else if (isKey(e, ['Enter', 'ArrowDown', 's', 'S']) && !e.repeat) { req('pour'); e.preventDefault(); }
      else if (e.key === 'Backspace' && !e.repeat) { req('dump'); e.preventDefault(); }
    } else if (cg.phase === 'wax') {
      if (cg.ws.ph === 'bake') { if (e.key === ' ') { cg.keys.heat = true; e.preventDefault(); } else if (e.key === 'Enter' && !e.repeat) { req('next'); e.preventDefault(); } }
      else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { req('tap'); e.preventDefault(); }
    } else if (cg.phase === 'sail') {
      if (isKey(e, ['ArrowUp', 'w', 'W'])) { cg.keys.up = true; cg.ty = null; e.preventDefault(); }
      else if (isKey(e, ['ArrowDown', 's', 'S'])) { cg.keys.down = true; cg.ty = null; e.preventDefault(); }
    } else if (cg.phase === 'load' && e.key === 'Enter' && !e.repeat) { depart(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, ['ArrowLeft', 'a', 'A'])) cg.keys.cu = false;
    if (isKey(e, ['ArrowRight', 'd', 'D'])) cg.keys.sn = false;
    if (isKey(e, [' ', 'ArrowUp', 'w', 'W'])) { cg.keys.pump = false; cg.keys.heat = false; cg.keys.up = false; }
    if (isKey(e, ['ArrowDown', 's', 'S'])) cg.keys.down = false;
  });
  window.addEventListener('blur', () => { cg.keys = {}; cg.held = {}; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt * 1.5);
      fit();
      if (tab === 'forge') { stepGame(dt); world(); drawGame(); } else { stepDetective(dt); world(); drawDetective(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) cg.lv = unlockedLevel();
  resetLevel();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__bronzeage = { cg, fr, M, startLevel, retry, demo, selectLevel, setTab, addCargo, depart, crackTap, pickArt, sortArt, toDing, dingAdd, castDing, dingAgain, resetDetective,
    play(i) { if (tab !== 'forge') setTab('forge'); if (i !== undefined) cg.lv = i; resetLevel(); cg.auto = true; startLevel(); },
    get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
