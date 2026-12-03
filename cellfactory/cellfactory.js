'use strict';
// 細胞工廠大亨——把訂單沿著生產線送出去、顧好粒線體的電、把垃圾丟給溶體（細胞工廠大亨），
// 再幫六種細胞找到最適合的工作（細胞職業介紹所）。規則和數字來自 cellfactory-model.js。
(() => {
  const C = window.CONFIG, M = window.CellFactoryModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'factory';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：工廠 ----------
  const ST_NAME = {
    nucleus: ['細胞核', 'Nucleus'], ribosome: ['核糖體', 'Ribosome'], er: ['內質網', 'ER'], golgi: ['高基氏體', 'Golgi'],
    membrane: ['細胞膜出口', 'Membrane exit'], lyso: ['溶體', 'Lysosome'], mito: ['粒線體', 'Mitochondrion'],
  };
  const ST_NUM = { nucleus: '①', ribosome: '②', er: '③', golgi: '④', membrane: '⑤', lyso: '♻️', mito: '⚡' };
  const KIND = {
    rna: ['設計圖影本', 'Blueprint copy'], chain: ['蛋白質鏈', 'Protein chain'], folded: ['摺好的蛋白質', 'Folded protein'],
    vesicle: ['囊泡包裹', 'Vesicle parcel'], sugar: ['葡萄糖', 'Glucose'], junk: ['摺壞的蛋白質', 'Misfolded protein'], oldmito: ['壞掉的粒線體', 'Worn-out mitochondrion'],
  };
  const PRODUCT = {
    insulin: { ico: '💧', col: '#4fc3f7', name: ['胰島素', 'insulin'] },
    enzyme: { ico: '🧪', col: '#9ccc65', name: ['消化酵素', 'digestive enzyme'] },
    antibody: { ico: '🛡️', col: '#ffca28', name: ['抗體', 'antibodies'] },
    albumin: { ico: '🥚', col: '#f48fb1', name: ['白蛋白', 'albumin'] },
  };
  const LEVEL_TEXT = {
    insulin: { ico: '💧', name: ['第一張訂單：胰島素', 'First order: insulin'], short: ['胰島素', 'Insulin'] },
    power: { ico: '⚡', name: ['電力危機', 'Power crisis'], short: ['電力', 'Power'] },
    trash: { ico: '🗑️', name: ['垃圾警報', 'Rubbish alert'], short: ['垃圾', 'Rubbish'] },
    starve: { ico: '🍽️', name: ['肚子餓了：細胞自噬', 'Hungry: self-eating'], short: ['餓肚子', 'Hungry'] },
  };
  const READY = {
    insulin: ['胰臟細胞接到訂單：做<b>胰島素</b>送進血液！細胞核會抄一份<b>設計圖</b>，你當<b>驅動蛋白</b>快遞員，把它<b>拖到下一個部門</b>：②核糖體 → ③內質網 → ④高基氏體 → ⑤細胞膜。', 'The pancreas cell has an order: make <b>insulin</b> for the blood! The nucleus copies a <b>blueprint</b>. You are the <b>kinesin</b> courier: <b>drag it to the next department</b>: ② ribosome → ③ ER → ④ Golgi → ⑤ membrane.'],
    power: ['這次做<b>消化酵素</b>。每一站開工都要用 <b>1 ⚡</b>，電會越用越少！看到<b>葡萄糖</b>飄進來，把它拖給<b>粒線體</b>發電。', 'This time it is <b>digestive enzyme</b>. Every station needs <b>1 ⚡</b> to start work, and the power keeps running down! When <b>glucose</b> drifts in, drag it to a <b>mitochondrion</b> to make power.'],
    trash: ['做<b>抗體</b>的細胞好忙！有些蛋白質會<b>摺壞</b>，粒線體也會<b>變老壞掉</b>。把垃圾拖到<b>♻️溶體</b>回收，地上堆到 5 個就糟了。', 'An <b>antibody</b> factory is busy! Some proteins get <b>folded wrong</b> and mitochondria <b>wear out</b>. Drag rubbish to the <b>♻️ lysosome</b>. If 5 pieces pile up, the cell is in trouble.'],
    starve: ['肚子餓了，<b>沒有葡萄糖</b>進來！可是肝細胞還是要做<b>白蛋白</b>。只剩一個辦法：把垃圾和壞掉的零件丟給<b>♻️溶體</b>拆開，回收成電——這就是<b>細胞自噬</b>！', 'You are hungry and <b>no glucose</b> is coming in! But the liver cell still has to make <b>albumin</b>. There is only one way: give rubbish and broken parts to the <b>♻️ lysosome</b> to take apart and turn back into power. This is <b>autophagy</b>, the cell eating itself!'],
  };
  const FAIL = {
    late: ['<b>訂單來不及了！</b>東西停在半路，沒有送到下一站。', '<b>The order ran out of time!</b> Things were left halfway and never reached the next station.'],
    power: ['<b>停電了！</b>ATP 用光，每一站都停工。', '<b>Blackout!</b> The ATP ran out and every station stopped.'],
    trash: ['<b>垃圾堆滿了！</b>摺壞的蛋白質和壞掉的粒線體塞滿整個細胞。', '<b>Rubbish everywhere!</b> Misfolded proteins and broken mitochondria filled up the cell.'],
    wrong: ['<b>送錯部門太多次！</b>生產線亂成一團。', '<b>Too many wrong deliveries!</b> The production line is in a muddle.'],
  };
  const FIX = {
    late: ['改進：東西一跑出來就<b>馬上拖到下一站</b>，照 ①→②→③→④→⑤ 的順序。', 'Fix: as soon as something pops out, <b>drag it straight to the next station</b>, in the order ①→②→③→④→⑤.'],
    power: ['改進：電量變<b>黃色</b>就把葡萄糖拖給粒線體，不要等到紅色。', 'Fix: when the power turns <b>yellow</b>, feed glucose to a mitochondrion. Do not wait for red.'],
    powerStarve: ['改進：<b>一有垃圾就丟給溶體</b>，拆開的零件會變成電。', 'Fix: <b>give rubbish to the lysosome as soon as it appears</b>. The recycled parts become power.'],
    trash: ['改進：垃圾一出現就<b>拖到♻️溶體</b>，不要讓它堆起來。', 'Fix: <b>drag rubbish to the ♻️ lysosome</b> as soon as it appears. Do not let it pile up.'],
    wrong: ['改進：看站上的<b>數字</b>：設計圖 → ②核糖體 → ③內質網 → ④高基氏體 → ⑤細胞膜。', 'Fix: follow the <b>numbers</b>: blueprint → ② ribosome → ③ ER → ④ Golgi → ⑤ membrane.'],
  };
  const WIN = {
    insulin: ['<b>胰島素送出去了！</b>真的胰臟細胞就是這樣：照設計圖做蛋白質、加工、包裝，再從細胞膜送進血液。', '<b>The insulin is out!</b> A real pancreas cell does just this: makes a protein from the blueprint, finishes it, packs it and sends it out through the membrane into the blood.'],
    power: ['<b>電力夠用了！</b>粒線體把葡萄糖變成 ATP，細胞裡每一個工作都要用它。', '<b>Enough power!</b> Mitochondria turn glucose into ATP, and every job in the cell uses it.'],
    trash: ['<b>細胞乾乾淨淨！</b>溶體把壞掉的東西拆開，零件還能再用。', '<b>A clean cell!</b> The lysosome takes broken things apart so the pieces can be used again.'],
    starve: ['<b>你撐過飢餓了！</b>2016 年，大隅良典因為發現細胞自噬的祕密得到諾貝爾獎：細胞餓肚子時，會把自己的零件回收再利用。你剛剛就在做這件事！', '<b>You got through the hunger!</b> In 2016 Yoshinori Ohsumi won a Nobel Prize for discovering how autophagy works: a hungry cell recycles its own parts. That is exactly what you just did!'],
  };
  const WRONG_WHY = {
    rna: ['設計圖要先給<b>②核糖體</b>，照著它把胺基酸串成蛋白質。', 'The blueprint goes to the <b>② ribosome</b> first, which strings amino acids into a protein.'],
    chain: ['剛做好的蛋白質鏈要進<b>③內質網</b>摺好、加工。', 'A new protein chain goes into the <b>③ ER</b> to be folded and finished.'],
    folded: ['摺好的蛋白質要送到<b>④高基氏體</b>包成囊泡。', 'A folded protein goes to the <b>④ Golgi</b> to be packed into a vesicle.'],
    vesicle: ['包好的囊泡要送到<b>⑤細胞膜</b>，從出口送出去。', 'A packed vesicle goes to the <b>⑤ membrane</b> to be sent out of the cell.'],
    sugar: ['葡萄糖是燃料，要給<b>好的⚡粒線體</b>燒成電。', 'Glucose is fuel: give it to a <b>working ⚡ mitochondrion</b>.'],
    junk: ['壞掉的東西要丟給<b>♻️溶體</b>回收。', 'Broken things go to the <b>♻️ lysosome</b> to be recycled.'],
  };
  WRONG_WHY.oldmito = WRONG_WHY.junk;
  const CARD = {
    insulin: { ico: '💧', name: ['胰島素包裹', 'Insulin parcel'], text: ['胰臟裡的細胞做出胰島素，從細胞膜送進血液。胰島素幫身體把血液裡的糖送進細胞。', 'Cells in the pancreas make insulin and send it out into the blood. Insulin helps sugar get from the blood into cells.'], how: ['過第 1 關', 'Clear level 1'] },
    mito: { ico: '⚡', name: ['粒線體發電廠', 'Mitochondria power plant'], text: ['粒線體有自己的 DNA，會自己分裂。很久很久以前，它可能是住進細胞裡的細菌（內共生學說）。', 'Mitochondria have their own DNA and divide by themselves. Long, long ago they were probably bacteria that moved into a cell (the endosymbiosis theory).'], how: ['過第 2 關', 'Clear level 2'] },
    lyso: { ico: '♻️', name: ['溶體回收廠', 'Lysosome recycling'], text: ['溶體像一顆裝滿「剪刀」（酵素）的小袋子，把壞掉的蛋白質和老舊的胞器剪成小零件，再拿去用。', 'A lysosome is a little bag full of enzyme “scissors” that cut broken proteins and worn-out parts into small pieces to use again.'], how: ['過第 3 關', 'Clear level 3'] },
    ohsumi: { ico: '🏅', name: ['大隅良典與細胞自噬', 'Ohsumi and autophagy'], text: ['日本科學家大隅良典讓酵母菌餓肚子，在顯微鏡下看到細胞把自己的東西包起來送去分解，還找出相關的基因，2016 年得到諾貝爾生理醫學獎。', 'Japanese scientist Yoshinori Ohsumi starved yeast cells and saw them wrap up their own parts and send them off to be broken down. He found the genes behind it and won the 2016 Nobel Prize in Physiology or Medicine.'], how: ['過第 4 關', 'Clear level 4'] },
    misfold: { ico: '💢', name: ['摺壞了沒關係', 'Folded wrong? No problem'], text: ['蛋白質要摺成對的形狀才會工作。摺壞的蛋白質會被細胞抓去回收，再做一次——就像你失敗後再試一次。', 'A protein only works when it is folded into the right shape. A cell sends misfolded ones off to be recycled and makes them again, just like you trying again after a fail.'], how: ['失敗一次', 'Fail once'] },
    kinesin: { ico: '🚶', name: ['驅動蛋白快遞員', 'Kinesin courier'], text: ['驅動蛋白有兩隻「腳」，沿著細胞骨架的軌道一步一步走，每一步大約 8 奈米，用掉 1 個 ATP，背著囊泡到處送貨。', 'Kinesin has two “feet” and walks step by step along the cytoskeleton tracks. Each step is about 8 nanometres and uses 1 ATP as it carries vesicles around.'], how: ['送貨 40 次', 'Deliver 40 times'] },
  };
  const CARD_IDS = ['insulin', 'mito', 'lyso', 'ohsumi', 'misfold', 'kinesin'];
  const LEVEL_CARD = { insulin: 'insulin', power: 'mito', trash: 'lyso', starve: 'ohsumi' };
  const KINESIN_GOAL = 40;

  // ---------- 文字：細胞職業介紹所 ----------
  const CELL = {
    rbc: { ico: '🔴', name: ['紅血球', 'Red blood cell'], power: ['軟軟扁扁、沒有細胞核', 'Soft, flat, no nucleus'],
      fact: ['紅血球沒有細胞核，扁扁的、中間凹下去，軟到能折起來擠過比自己還細的微血管。它大約活 120 天。', 'A red blood cell has no nucleus. It is a flat disc dented in the middle and so soft it can fold to squeeze through capillaries narrower than itself. It lives about 120 days.'] },
    neuron: { ico: '⚡', name: ['神經細胞', 'Nerve cell'], power: ['長長的尾巴', 'A very long tail'],
      fact: ['神經細胞的長尾巴叫「軸突」，用電訊號傳消息。從脊椎接到腳趾的神經細胞，長度可以到大約 1 公尺！', 'A nerve cell’s long tail is called an axon and carries electrical messages. Nerve cells running from the spine to the toes can be about 1 metre long!'] },
    skin: { ico: '🧱', name: ['上皮細胞', 'Epithelial cell'], power: ['一片一片排得緊緊的', 'Packs tightly like tiles'],
      fact: ['上皮細胞一個挨一個排得緊緊的，蓋住皮膚，也鋪在胃和腸子裡面，把細菌擋在外面。', 'Epithelial cells pack tightly side by side. They cover the skin and line the stomach and gut, keeping germs out.'] },
    fat: { ico: '🟡', name: ['脂肪細胞', 'Fat cell'], power: ['裝得下一大顆油滴', 'Holds one big oil droplet'],
      fact: ['脂肪細胞裡有一大顆油滴，把多的能量存起來；存得多就脹大，用掉就縮小。', 'A fat cell holds one big oil droplet that stores spare energy. It swells as it stores more and shrinks when the energy is used.'] },
    muscle: { ico: '💪', name: ['肌肉細胞', 'Muscle cell'], power: ['會用力縮短', 'Can pull itself shorter'],
      fact: ['肌肉細胞又細又長，裡面的蛋白質互相拉，整條就縮短，把骨頭拉起來。', 'A muscle cell is long and thin. Proteins inside pull on each other so the whole cell gets shorter and pulls the bone up.'] },
    wbc: { ico: '🛡️', name: ['白血球', 'White blood cell'], power: ['會變形、會吞東西', 'Changes shape and swallows things'],
      fact: ['有些白血球會變形，伸出「假腳」追上細菌，把它包起來吞掉，是身體的防衛軍。', 'Some white blood cells change shape, stretch out “false feet” to chase germs and wrap them up and swallow them. They are the body’s defence force.'] },
  };
  const JOB = {
    oxygen: { ico: '🫁', name: ['送氧氣快遞', 'Oxygen courier'], ad: ['徵<b>送氧氣快遞員</b>！要軟軟、扁扁的，擠得過<b>比自己還細的微血管</b>。', 'Wanted: <b>oxygen courier</b>! Must be soft and flat and able to squeeze through <b>capillaries narrower than itself</b>.'], fail: ['卡在微血管裡了！', 'is stuck in the capillary!'] },
    signal: { ico: '📞', name: ['長途電話線', 'Long-distance line'], ad: ['徵<b>長途電話線</b>！從脊椎一路接到<b>腳趾頭</b>，越長越好。', 'Wanted: <b>long-distance line</b>! Must reach all the way from the spine to the <b>toes</b>. The longer the better.'], fail: ['搆不到腳趾！', 'cannot reach the toes!'] },
    wall: { ico: '🧱', name: ['防水外牆', 'Waterproof wall'], ad: ['徵<b>外牆</b>！要能和鄰居<b>一片一片緊緊排好</b>，不讓細菌鑽進來。', 'Wanted: <b>outer wall</b>! Must pack <b>tightly side by side</b> with the neighbours so no germs get in.'], fail: ['留下縫，細菌溜進來了！', 'left gaps and germs sneaked in!'] },
    store: { ico: '🍔', name: ['能量倉庫', 'Energy store'], ad: ['徵<b>能量倉庫</b>！吃飽飯以後，要能把<b>一大堆油</b>存起來。', 'Wanted: <b>energy store</b>! After a big meal, must be able to store <b>lots of oil</b>.'], fail: ['裝不下，油滴掉滿地！', 'cannot hold it, oil everywhere!'] },
    pull: { ico: '🏋️', name: ['大力士', 'Strongman'], ad: ['徵<b>大力士</b>！要能<b>用力縮短</b>，把骨頭和啞鈴拉起來。', 'Wanted: <b>strongman</b>! Must <b>pull itself shorter</b> to lift the bone and the dumbbell.'], fail: ['拉不動！', 'cannot pull it!'] },
    guard: { ico: '🦠', name: ['抓細菌警察', 'Germ police'], ad: ['徵<b>抓細菌的警察</b>！要會<b>變形</b>、追上細菌、把它<b>吞掉</b>。', 'Wanted: <b>germ police</b>! Must <b>change shape</b>, catch germs and <b>swallow</b> them.'], fail: ['追不到，細菌變多了！', 'cannot catch them, and the germs multiply!'] },
  };
  const JOB_OF = Object.fromEntries(M.JOBS.map((j) => [j.need, j.id]));

  // ---------- 狀態 ----------
  let stars = load('kidsci-cellfactory-stars', {}); if (typeof stars !== 'object' || !stars || Array.isArray(stars)) stars = {};
  let cards = load('kidsci-cellfactory-cards', []).filter((k) => CARD[k]);
  let hired = load('kidsci-cellfactory-jobs', []).filter((k) => M.JOBS.some((j) => j.id === k));
  let delivered = +load('kidsci-cellfactory-deliveries', 0) || 0;
  const cleared = () => Object.keys(stars).map(Number).filter((i) => M.LEVELS[i] && stars[i] > 0);
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared().length ? Math.max(...cleared()) + 1 : 0);
  const fx = { lv: 0, s: M.create(0), stage: 'ready', demo: false, auto: false, fails: 0, tries: 1, hand: null, wait: 0, drag: null, sel: null, note: null, noteT: 0, fresh: null, showCard: null, speed: 1, lastStars: 0, endT: 0 };
  const jb = { job: 0, stage: 'pick', cell: null, t: 0, sel: null, drag: null, tries: 0, fresh: null, showCell: null };
  const hints = {};
  function unlock(id) {
    if (cards.includes(id)) return false;
    cards.push(id); fx.fresh = id; save('kidsci-cellfactory-cards', cards);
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
  function buzz() { tone('square', 200, 120, 0.22, 0.13); try { if (!reduce) navigator.vibrate?.(90); } catch { /* 沒有震動也沒關係 */ } }
  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const VIEW = { x0: -470, x1: 470, y0: -385, y1: 330 };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = VIEW.x1 - VIEW.x0, h = VIEW.y1 - VIEW.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: ch / 2 - (VIEW.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 420;
    VIEW.y0 = ch / cw > 0.8 ? -460 : -385;   // 手機的畫布比較高：上面多留一點給電池和訂單
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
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
  /** 飄出來的字：一樣的字合併（重新播一次），不一樣的字往下錯開，不會疊在一起。 */
  function floatText(text, x, y, warn = false) {
    const box = $('#float'); if (!box) return;
    for (const el of box.children) if (el.textContent === text) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(el._t); el._t = setTimeout(() => el.remove(), 1600); return; }
    const el = document.createElement('span');
    el.textContent = text; if (warn) el.className = 'warn';
    el.style.left = `${clamp(sx(x), 90, Math.max(90, cw - 90))}px`;
    el.style.top = `${clamp(sy(y) + box.children.length * 46, 70, ch - 30)}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      if (p.kind === 'seek') { const k = 1 - p.life / p.max, e = ease(k); p.x = mix(p.x0, p.tx, e) + Math.sin(k * 6 + p.rot) * 18 * (1 - k); p.y = mix(p.y0, p.ty, e) - Math.sin(k * Math.PI) * 60; continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vy -= 14 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 14; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark' || p.kind === 'bit') { p.vy += 160 * dt; p.vx *= 1 - dt; }
      else if (p.kind === 'bubble') { p.vy -= 20 * dt; }
    }
  }
  function seek(x0, y0, tx, ty, col, life = 0.8) { if (parts.length < 500) parts.push({ kind: 'seek', x: x0, y: y0, x0, y0, tx, ty, col, life, max: life, r: 6, rot: rnd(6.28) }); }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '120,120,130'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,236,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'bit' || p.kind === 'bubble') { ctx.globalAlpha = Math.min(1, a * 1.6); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'seek') { ctx.fillStyle = p.col; ctx.shadowColor = p.col; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
    }
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 300); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, n = 14) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v - 40, 'spark', rnd(2, 4), rnd(0.3, 0.7)); } }

  // =====================================================================
  // ---------- 玩法一：細胞工廠大亨 ----------
  // =====================================================================
  const RX = 445, RY = 305;   // 細胞膜（橢圓）
  const ST = {
    nucleus: { x: -275, y: 10, r: 105 }, ribosome: { x: -95, y: -195, r: 54 }, er: { x: -60, y: 40, r: 85 }, golgi: { x: 150, y: -60, r: 74 },
    membrane: { x: 405, y: 60, r: 72 }, lyso: { x: 200, y: 195, r: 54 },
    m0: { x: -205, y: 215, r: 54 }, m1: { x: 10, y: 232, r: 54 }, m2: { x: 285, y: -205, r: 54 },
  };
  const OUT = { nucleus: [-168, -112], ribosome: [-5, -150], er: [58, 62], golgi: [272, -60] };
  const SUGAR_SPOTS = [[-330, -170], [-200, -255], [60, -282], [330, -90], [300, 150], [-375, 125], [-60, 285]];
  const JUNK_SPOTS = [[-110, 160], [-20, 168], [62, 135], [112, 28], [-160, 120], [100, 85]];
  const SPREAD = [[0, 0], [44, 8], [-40, 14], [6, 46], [48, 52], [-38, 56], [-6, -42]];
  const pos = new Map();   // 東西在畫面上的位置（id → {x,y,hx,hy}）
  const anims = [];        // 被收進某一站的動畫
  const lvNow = () => M.level(fx.lv);
  const isTrash = (k) => M.TRASH.includes(k);
  const itemR = () => Math.max(46, 24 / cam.s);
  function freeSpot(list, base = 0) {
    const used = [...pos.values()];
    for (let k = 0; k < list.length; k++) { const [x, y] = list[(base + k) % list.length]; if (!used.some((p) => Math.hypot(p.hx - x, p.hy - y) < 34)) return [x, y]; }
    return list[base % list.length];
  }
  function placeItem(it) {
    let x, y, hx, hy;
    if (it.kind === 'sugar') {
      [hx, hy] = freeSpot(SUGAR_SPOTS, Math.floor((it.seed || 0) * SUGAR_SPOTS.length));
      const a = Math.atan2(hy / RY, hx / RX); x = Math.cos(a) * (RX + 60); y = Math.sin(a) * (RY + 60);
    } else if (it.kind === 'oldmito') { const s = ST[it.from]; x = hx = s.x; y = hy = s.y; }
    else if (it.kind === 'junk') { [hx, hy] = freeSpot(JUNK_SPOTS, Math.floor((it.seed || 0) * JUNK_SPOTS.length)); x = ST.er.x + 20; y = ST.er.y + 40; }
    else {
      const [bx, by] = OUT[it.from] || [0, 0];
      [hx, hy] = freeSpot(SPREAD.map(([dx, dy]) => [bx + dx, by + dy]));
      x = ST[it.from].x; y = ST[it.from].y;
    }
    pos.set(it.id, { x, y, hx, hy, born: time });
  }
  function resetRun() {
    fx.s = M.create(fx.lv, Math.floor(Math.random() * 1e6) + 1);
    Object.assign(fx, { stage: 'ready', demo: false, auto: false, hand: null, wait: 0, drag: null, sel: null, note: null, noteT: 0, endT: 0, lastStars: 0 });
    pos.clear(); anims.length = 0; parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || fx.stage === 'play' || !M.LEVELS[i]) return;
    ac(); fx.lv = i; fx.tries = 1; fx.fails = 0; fx.showCard = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function startRun(demo = false) {
    if (fx.stage === 'play') return;
    ac(); if (fx.stage !== 'ready') resetRun();
    fx.demo = !!demo; fx.stage = 'play'; fx.showCard = null; fx.fresh = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel(); toTop();
  }
  function toTop() {
    // 手機：讓畫面和按鈕同時看得到
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (fx.stage === 'play') return; fx.tries++; resetRun(); startRun(); }
  function demo() { if (fx.stage === 'play') return; resetRun(); startRun(true); }
  /** 送貨：把東西交給某一站。 */
  function deliver(id, target) {
    if (fx.stage !== 'play') return 'none';
    const it = fx.s.items.find((x) => x.id === id); if (!it) return 'none';
    const r = M.act(fx.s, id, target);
    const p = pos.get(id);
    if (r === 'ok') {
      const st = ST[target];
      if (p) anims.push({ kind: it.kind, x0: p.x, y0: p.y, x1: st.x, y1: st.y, t: 0, dur: 0.35 });
      pos.delete(id);
      if (!fx.demo && !fx.auto && !isTrash(it.kind) && it.kind !== 'sugar') { delivered++; save('kidsci-cellfactory-deliveries', delivered); if (delivered >= KINESIN_GOAL && unlock('kinesin')) { floatText(T('新卡片：驅動蛋白！', 'New card: kinesin!'), 0, -200); renderPanel(); } }
      pop(isTrash(it.kind) ? 300 : it.kind === 'sugar' ? 640 : 520 + M.LINE.indexOf(target) * 90, 0.1);
    } else if (r === 'wrong') {
      fx.note = it.kind; fx.noteT = 4; hints[fx.lv] = true;
      const st = ST[target]; if (st) for (let i = 0; i < 8; i++) puff(st.x + rnd(-30, 30), st.y + rnd(-30, 30), rnd(-60, 60), rnd(-90, -20), 'bit', rnd(3, 6), 0.6, '#ff6b5a');
      if (!reduce) shake = 0.25; buzz();
      floatText(T('送錯部門！', 'Wrong department!'), st ? st.x : 0, st ? st.y - 60 : 0, true);
    }
    if (p && r !== 'ok') { p.fly = null; }
    renderLive();
    return r;
  }
  function processEvents() {
    const s = fx.s;
    for (const e of s.events) {
      if (e.type === 'item') { placeItem(e.item); if (e.item.kind === 'oldmito') { tone('sawtooth', 220, 110, 0.4, 0.06); for (let i = 0; i < 6; i++) puff(pos.get(e.item.id).x + rnd(-20, 20), pos.get(e.item.id).y - 20, rnd(-10, 10), rnd(-40, -20), 'smoke', rnd(6, 10), rnd(1, 1.6)); } else if (e.item.kind === 'junk') tone('triangle', 300, 200, 0.25, 0.07); else if (e.item.kind !== 'sugar') pop(760, 0.07); }
      else if (e.type === 'order') { pop(990, 0.08); setTimeout(() => pop(1180, 0.08), 120); }
      else if (e.type === 'ship') {
        const g = ST.membrane; confetti(g.x + 40, g.y, 36); ding();
        for (let i = 0; i < 16; i++) { const a = rnd(-0.8, 0.8); puff(g.x + 30, g.y, Math.cos(a) * rnd(80, 200), Math.sin(a) * rnd(80, 200), 'bit', rnd(3, 5), rnd(0.8, 1.4), PRODUCT[lvNow().product].col); }
        floatText(T('送出去了！📦', 'Shipped! 📦'), 250, -20);
      } else if (e.type === 'power') {
        const m = ST[e.st]; sparks(m.x, m.y, 18); for (let i = 0; i < 3; i++) seek(m.x, m.y, wx(70), wy(26), '#ffe066', 0.7 + i * 0.12);
        tone('sine', 400, 900, 0.3, 0.09); floatText(`+${e.gain} ⚡`, m.x, m.y - 60);
      } else if (e.type === 'recycle') {
        const l = ST.lyso; for (let i = 0; i < 12; i++) puff(l.x + rnd(-20, 20), l.y + rnd(-20, 20), rnd(-50, 50), rnd(-80, -10), 'bubble', rnd(3, 7), rnd(0.6, 1.2), 'rgba(170,255,200,.8)');
        burst('bandpass', 600, 1400, 0.35, 0.12);
        if (e.gain) { for (let i = 0; i < 3; i++) seek(l.x, l.y, wx(70), wy(26), '#9fffbf', 0.8 + i * 0.12); floatText(T(`回收 +${e.gain} ⚡`, `Recycled +${e.gain} ⚡`), l.x, l.y - 70); }
      } else if (e.type === 'regrow') { const m = ST[e.st]; sparks(m.x, m.y, 10); pop(700, 0.08); floatText(T('長出新的粒線體！', 'A new mitochondrion!'), m.x, m.y - 60); }
      else if (e.type === 'sugargone') pos.delete(e.item.id);
      else if (e.type === 'win' || e.type === 'fail') finish(e.reason);
    }
    s.events.length = 0;
  }
  function finish(r) {
    stopRoar(); fx.drag = null; fx.sel = null; fx.hand = null; fx.endT = 0; $('#float')?.replaceChildren();
    const lv = lvNow(); fx.fresh = null;
    if (r === 'win') {
      fx.stage = 'win'; fx.lastStars = M.stars(fx.s);
      confetti(0, -120, 110); ding(); setTimeout(() => ding(), 260); boom(0.3);
      floatText(T('訂單全部完成！', 'All orders done!'), 0, -150);
      if (!fx.demo) {
        if ((stars[fx.lv] || 0) < fx.lastStars) { stars[fx.lv] = fx.lastStars; save('kidsci-cellfactory-stars', stars); }
        unlock(LEVEL_CARD[lv.id]);
      }
    } else {
      fx.stage = 'fail'; fx.fails++; fx.reason = r;
      if (!fx.demo) { hints[fx.lv] = true; unlock('misfold'); }
      tone('sawtooth', 300, 70, 0.9, 0.12); boom(0.35); if (!reduce) shake = 0.5;
      floatText(r === 'power' ? T('停電了！', 'Blackout!') : r === 'trash' ? T('垃圾堆滿了！', 'Rubbish everywhere!') : r === 'wrong' ? T('生產線亂掉了！', 'What a muddle!') : T('來不及了！', 'Out of time!'), 0, -120, true);
    }
    renderPanel();
  }
  function stepFactory(dt) {
    stepParts(dt);
    for (let i = anims.length - 1; i >= 0; i--) { anims[i].t += dt; if (anims[i].t >= anims[i].dur) anims.splice(i, 1); }
    fx.noteT = Math.max(0, fx.noteT - dt);
    // 東西慢慢漂到自己的位置
    for (const [id, p] of pos) {
      if ((fx.drag && fx.drag.id === id) || (fx.hand && fx.hand.id === id)) continue;
      const k = 1 - Math.exp(-dt * 5); p.x += (p.hx - p.x) * k; p.y += (p.hy - p.y) * k;
    }
    if (fx.stage !== 'play') { if (fx.stage !== 'ready') fx.endT += dt; return; }
    const sdt = dt * fx.speed;
    M.tick(fx.s, sdt);
    processEvents();
    if (fx.stage !== 'play') return;
    // 隊長示範（或測試用的自動駕駛）：拿起東西、走過去、放下
    if (fx.demo || fx.auto) {
      if (fx.hand) {
        const h = fx.hand, p = pos.get(h.id); h.t += sdt;
        if (!p || !fx.s.items.some((x) => x.id === h.id)) fx.hand = null;
        else {
          const st = ST[h.target], k = ease(clamp(h.t / h.dur, 0, 1));
          p.x = mix(h.x0, st.x, k); p.y = mix(h.y0, st.y, k) - Math.sin(k * Math.PI) * 30;
          if (h.t >= h.dur) { fx.hand = null; deliver(h.id, h.target); fx.wait = fx.demo ? 0.3 : 0.15; }
        }
      } else if ((fx.wait -= sdt) <= 0) {
        const a = M.autopilot(fx.s);
        if (a && pos.has(a.id)) { const p = pos.get(a.id); fx.hand = { id: a.id, target: a.target, t: 0, dur: fx.demo ? 1.1 : 0.6, x0: p.x, y0: p.y }; } else fx.wait = 0.1;
      }
    }
    const s = fx.s;
    if (!lvNow().auto && s.atp < 1) setRoar(0.18, 90); else setRoar(0, 100, 0.3);
    renderLive();
  }

  // ---------- 畫工廠 ----------
  function blob(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  const working = (st) => fx.s.jobs.some((j) => j.st === st && j.started);
  const waiting = (st) => fx.s.jobs.some((j) => j.st === st && !j.started);
  function jobProgress(st) { const j = fx.s.jobs.find((x) => x.st === st && x.started); return j ? j.t / j.dur : 0; }
  function ring(st, k, col = '#ffe066') {
    const p = ST[st]; ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 10, 0, 7); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 10, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke();
  }
  function glow(st, col, a) { const p = ST[st]; const g = ctx.createRadialGradient(p.x, p.y, p.r * 0.4, p.x, p.y, p.r * 1.6); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.6, 0, 7); ctx.fill(); }
  function drawCellBody(dim) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#0b2b45'); g.addColorStop(1, '#123f5c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 外面：血液裡飄著的小東西
    for (let i = 0; i < 26; i++) { const a = i * 2.4 + time * 0.05, r = 500 + (i % 5) * 26; ctx.fillStyle = 'rgba(160,220,255,.16)'; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 0.75, 3 + (i % 3) * 2, 0, 7); ctx.fill(); }
    // 細胞質
    const c = ctx.createRadialGradient(-40, -40, 40, 0, 0, RX);
    c.addColorStop(0, dim ? '#8a7a80' : '#ffe9da'); c.addColorStop(1, dim ? '#5e5058' : '#f6bfae');
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, 7); ctx.fill();
    // 細胞骨架（驅動蛋白走的軌道）
    ctx.strokeStyle = 'rgba(150,110,120,.28)'; ctx.lineWidth = 5; ctx.setLineDash([10, 5]);
    for (const a of [-2.6, -1.9, -1.2, -0.5, 0.15, 0.8, 1.5, 2.2, 2.9]) { ctx.beginPath(); ctx.moveTo(-150, 100); ctx.lineTo(Math.cos(a) * RX * 0.95, Math.sin(a) * RY * 0.95); ctx.stroke(); }
    ctx.setLineDash([]);
    // 背景的小驅動蛋白：背著囊泡沿軌道走
    const a = 0.8, k = (time * 0.07) % 1, kx = mix(-150, Math.cos(a) * RX * 0.95, k), ky = mix(100, Math.sin(a) * RY * 0.95, k);
    ctx.globalAlpha = 0.45; kinesin(kx, ky - 8, 0.6, '#c8b8ff'); ctx.globalAlpha = 1;
  }
  function membraneDraw() {
    ctx.strokeStyle = 'rgba(255,200,150,.5)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, 7); ctx.stroke();
    const n = 150;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      for (const d of [-8, 8]) { ctx.fillStyle = d > 0 ? '#ffb46b' : '#ffcf95'; ctx.beginPath(); ctx.arc(Math.cos(a) * (RX + d), Math.sin(a) * (RY + d), 3.4, 0, 7); ctx.fill(); }
    }
    // 出口：膜上的通道
    const g = ST.membrane, ga = Math.atan2(g.y / RY, 1), gx = Math.cos(ga) * RX, gy = Math.sin(ga) * RY;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.atan2(gy * RX * RX, gx * RY * RY));
    ctx.fillStyle = '#7e57c2'; ctx.beginPath(); ctx.roundRect(-16, -30, 32, 22, 8); ctx.fill(); ctx.beginPath(); ctx.roundRect(-16, 8, 32, 22, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-14, -8, 28, 16);
    ctx.restore();
  }
  function drawNucleus() {
    const n = ST.nucleus, w = working('nucleus');
    if (w) glow('nucleus', 'rgba(200,160,255,A)', 0.55);
    const g = ctx.createRadialGradient(n.x - 30, n.y - 30, 10, n.x, n.y, n.r);
    g.addColorStop(0, '#b597ff'); g.addColorStop(1, '#6a45b8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d9c8ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(n.x, n.y, n.r - 2, 0, 7); ctx.stroke();
    ctx.fillStyle = '#4a2b8a'; for (let i = 0; i < 14; i++) { const a = i * 0.45; ctx.beginPath(); ctx.arc(n.x + Math.cos(a) * (n.r - 2), n.y + Math.sin(a) * (n.r - 2), 3.2, 0, 7); ctx.fill(); }
    // DNA 盤起來
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = ['#ffd54f', '#80deea', '#ff8a80', '#b9f6ca', '#fff'][k];
      ctx.beginPath();
      for (let i = 0; i <= 30; i++) { const u = i / 30, a = u * 5 + k * 1.3 + time * 0.3 * (w ? 3 : 1); ctx.lineTo(n.x - 55 + u * 110 + Math.sin(a * 2) * 8, n.y - 50 + k * 22 + Math.sin(a) * 10); }
      ctx.stroke();
    }
    blob(n.x - 30, n.y + 34, 20, '#3d2272');
    if (w) { const k = jobProgress('nucleus'); ctx.strokeStyle = '#e4b6ff'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12; ctx.lineTo(n.x + 40 + u * 60 * k, n.y - 70 - u * 30 * k + Math.sin(u * 9 + time * 8) * 5); } ctx.stroke(); }
  }
  function drawRibosome() {
    const r = ST.ribosome, w = working('ribosome');
    if (w) glow('ribosome', 'rgba(255,140,120,A)', 0.6);
    const bob = w ? Math.sin(time * 14) * 3 : 0;
    blob(r.x, r.y + 12 + bob, 36, '#c84a4a'); blob(r.x - 2, r.y - 26 - bob, 25, '#e2776c');
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(r.x - 12, r.y + 2, 10, 6, -0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b47cff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(r.x - 60, r.y - 6); ctx.quadraticCurveTo(r.x, r.y - 14 + bob, r.x + 60, r.y - 6); ctx.stroke();
    if (w) { const k = jobProgress('ribosome'); for (let i = 0; i < Math.floor(k * 7); i++) blob(r.x + 30 + i * 9, r.y + 30 + Math.sin(i + time * 6) * 4, 4.5, ['#ff8a80', '#ffd54f', '#80deea', '#b9f6ca'][i % 4]); }
  }
  function drawER() {
    const e = ST.er, w = working('er');
    if (w) glow('er', 'rgba(255,150,200,A)', 0.55);
    ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      ctx.strokeStyle = k % 2 ? '#f48fb1' : '#ec7aa6'; ctx.lineWidth = 15;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) { const u = i / 24; ctx.lineTo(e.x - 75 + u * 150, e.y - 54 + k * 36 + Math.sin(u * 9 + k + (w ? time * 4 : 0)) * 7); }
      ctx.stroke();
      ctx.fillStyle = '#b8434a'; for (let i = 0; i <= 8; i++) { const u = i / 8; blob(e.x - 75 + u * 150, e.y - 54 + k * 36 + Math.sin(u * 9 + k + (w ? time * 4 : 0)) * 7 - 9, 3, '#b8434a'); }
    }
  }
  function drawGolgi() {
    const g = ST.golgi, w = working('golgi');
    if (w) glow('golgi', 'rgba(255,210,100,A)', 0.55);
    ctx.lineCap = 'round';
    for (let k = 0; k < 5; k++) {
      const yy = g.y - 44 + k * 22, wob = w ? Math.sin(time * 6 + k) * 3 : 0;
      ctx.strokeStyle = ['#f9c74f', '#f8b84a', '#f4a940', '#f19c3a', '#ee9036'][k]; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.ellipse(g.x, yy + 26 + wob, 62 - k * 5, 26, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    }
    blob(g.x - 62, g.y + 6, 7, '#f9d77f'); blob(g.x + 66, g.y - 6, 8, '#f9d77f');
    if (w) { const k = jobProgress('golgi'); ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(g.x + 70, g.y - 4, 4 + k * 14, 0, 7); ctx.stroke(); }
  }
  function mitoShape(x, y, s, broken, burning) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25); ctx.scale(s, s);
    ctx.fillStyle = broken ? '#8d8a90' : burning ? '#ffb347' : '#ff9248'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 25, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = broken ? '#5d5a62' : '#c2551f'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = broken ? '#6e6b74' : '#ffe0b2'; ctx.lineWidth = 3.5; ctx.beginPath();
    for (let i = 0; i <= 8; i++) ctx.lineTo(-34 + i * 8.5, i % 2 ? -12 : 12); ctx.stroke();
    if (broken) { ctx.strokeStyle = '#3e3b42'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(2, -6); ctx.lineTo(-4, 4); ctx.lineTo(6, 22); ctx.stroke(); }
    ctx.restore();
  }
  function drawMitos() {
    M.MITOS.forEach((m, k) => {
      const p = ST[m], st = fx.s.mitos[k];
      if (!st.ok) { if (st.regrow > 0) { const g = 1 - st.regrow / M.REGROW; mitoShape(p.x, p.y, 0.3 + 0.7 * g, false, false); } return; }
      const w = working(m);
      const live = lvNow().auto || w;
      if (live) glow(m, 'rgba(255,220,90,A)', w ? 0.7 : 0.3);
      mitoShape(p.x, p.y + (w ? Math.sin(time * 18) * 2 : 0), 1, false, w);
      if (w && Math.random() < 0.3) puff(p.x + rnd(-30, 30), p.y + rnd(-15, 15), rnd(-40, 40), rnd(-80, -20), 'spark', rnd(1.5, 3), 0.4);
    });
  }
  function drawLyso() {
    const l = ST.lyso, w = working('lyso');
    if (w) glow('lyso', 'rgba(120,255,170,A)', 0.6);
    const r = l.r - 6 + (w ? Math.sin(time * 12) * 4 : 0);
    const g = ctx.createRadialGradient(l.x - 14, l.y - 14, 6, l.x, l.y, r);
    g.addColorStop(0, '#b9f6ca'); g.addColorStop(1, '#3fae6a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2b7a4b'; ctx.lineWidth = 3; ctx.stroke();
    // 裡面的酵素（小剪刀）
    ctx.strokeStyle = '#1f5e38'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + time * (w ? 3 : 0.4), rr = r * 0.55; const x = l.x + Math.cos(a) * rr, y = l.y + Math.sin(a) * rr; ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x - 5, y + 5); ctx.stroke(); }
  }
  /** 驅動蛋白：兩隻腳一步一步走。(x, y) 是背的東西的下緣。 */
  function kinesin(x, y, s = 1, col = '#7fd8ff') {
    const step = Math.sin(time * 12) * 9 * s;
    ctx.strokeStyle = col; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 20 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + 20 * s); ctx.lineTo(x - 8 * s + step, y + 38 * s); ctx.moveTo(x, y + 20 * s); ctx.lineTo(x + 8 * s - step, y + 38 * s); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x - 8 * s + step, y + 40 * s, 7 * s, 4 * s, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 8 * s - step, y + 40 * s, 7 * s, 4 * s, 0, 0, 7); ctx.fill();
  }
  function drawItem(kind, x, y, k = 1, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(k, k);
    const pc = PRODUCT[lvNow().product].col;
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(0, 0, 27, 0, 7); ctx.fill();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'rna') {
      ctx.strokeStyle = '#8e44ff'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16; ctx.lineTo(-20 + u * 40, Math.sin(u * 10 + time * 4) * 6); } ctx.stroke();
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5; for (let i = 0; i <= 6; i++) { const u = i / 6, yy = Math.sin(u * 10 + time * 4) * 6; ctx.beginPath(); ctx.moveTo(-20 + u * 40, yy); ctx.lineTo(-20 + u * 40, yy + 9); ctx.stroke(); }
    } else if (kind === 'chain') {
      for (let i = 0; i < 6; i++) blob(-20 + i * 8, Math.sin(i * 1.4 + time * 3) * 7, 5.2, ['#ff8a80', '#ffd54f', '#80deea', '#b9f6ca', '#ce93d8', '#ffab91'][i]);
    } else if (kind === 'folded') {
      for (let i = 0; i < 9; i++) { const a = i * 0.75, r = 6 + i * 1.6; blob(Math.cos(a) * r, Math.sin(a) * r, 5, i % 2 ? pc : '#ffffff'); }
    } else if (kind === 'vesicle') {
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffcf95'; ctx.lineWidth = 4.5; ctx.stroke();
      if (lvNow().product === 'antibody') { ctx.strokeStyle = pc; ctx.lineWidth = 3.5; for (const [dx, dy] of [[-6, -4], [7, 3], [-2, 8]]) { ctx.beginPath(); ctx.moveTo(dx, dy + 6); ctx.lineTo(dx, dy); ctx.lineTo(dx - 4, dy - 5); ctx.moveTo(dx, dy); ctx.lineTo(dx + 4, dy - 5); ctx.stroke(); } }
      else for (const [dx, dy] of [[-7, -5], [6, -6], [0, 6], [8, 6], [-8, 6]]) blob(dx, dy, 4.2, pc);
    } else if (kind === 'sugar') {
      ctx.fillStyle = '#fff6c9'; ctx.strokeStyle = '#d9a520'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); } ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a520'; ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(T('糖', 'G'), 0, 1);
    } else if (kind === 'junk') {
      ctx.strokeStyle = '#d0453a'; ctx.lineWidth = 3.5; ctx.beginPath();
      for (let i = 0; i <= 22; i++) { const a = i * 1.7, r = 6 + (i % 5) * 3.2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke();
      ctx.fillStyle = '#7a1f19'; ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💢', 14, -14);
    } else if (kind === 'oldmito') { ctx.scale(0.62, 0.62); mitoShape(0, 0, 1, true, false); }
    ctx.restore();
  }
  function drawHUD() {
    screen();
    const s = fx.s, lv = lvNow(), x0 = 8, y0 = 8, bw = cw < 360 ? 74 : narrow ? 112 : 150, segs = M.ATP_MAX;
    // 電池
    ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(x0, y0, bw + (cw < 360 ? 24 : 50), lv.junkEvery ? 58 : 36, 10); ctx.fill();
    ctx.font = `800 ${narrow ? 12 : 14}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const lowBlink = !lv.auto && s.atp < 2.5 && Math.sin(time * 10) > 0;
    ctx.fillStyle = lowBlink ? '#ff8a80' : '#ffe066'; ctx.fillText(cw < 360 ? '⚡' : '⚡ATP', x0 + 6, y0 + 18);
    const bx = x0 + (cw < 360 ? 24 : narrow ? 46 : 52), bwid = bw - 6, sw = bwid / segs;
    for (let i = 0; i < segs; i++) {
      const f = clamp(s.atp - i, 0, 1);
      ctx.fillStyle = '#1a2a40'; ctx.fillRect(bx + i * sw, y0 + 9, sw - 2, 18);
      if (f > 0) { ctx.fillStyle = s.atp > 5 ? '#69f0ae' : s.atp > 2.5 ? '#ffd54f' : '#ff6b5a'; ctx.fillRect(bx + i * sw, y0 + 9 + 18 * (1 - f), sw - 2, 18 * f); }
    }
    if (lv.junkEvery) {
      const n = M.trashCount(s);
      ctx.fillStyle = n >= 3 && Math.sin(time * 10) > 0 ? '#ff8a80' : '#c6d3e0'; ctx.fillText(cw < 360 || lang ? '🗑️' : '🗑️垃圾', x0 + 6, y0 + 44);
      for (let i = 0; i < M.TRASH_MAX; i++) { ctx.fillStyle = i < n ? '#ff6b5a' : '#1a2a40'; ctx.beginPath(); ctx.arc(bx + 8 + i * (cw < 360 ? 13 : narrow ? 15 : 20), y0 + 44, narrow ? 5.5 : 7, 0, 7); ctx.fill(); }
    }
    // 送錯的次數
    if (s.wrong) { ctx.fillStyle = '#ff8a80'; ctx.font = `900 ${narrow ? 13 : 15}px system-ui, sans-serif`; ctx.fillText('✗'.repeat(s.wrong) + '○'.repeat(Math.max(0, M.WRONG_MAX - s.wrong)), x0 + 6, y0 + (lv.junkEvery ? 72 : 50)); }
    // 停電倒數
    if (s.blackout > 0.3) { ctx.fillStyle = `rgba(255,70,60,${0.5 + 0.5 * Math.sin(time * 12)})`; ctx.font = `900 ${narrow ? 15 : 19}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(T(`沒電了！${Math.ceil(M.BLACKOUT - s.blackout)} 秒後停電`, `No power! Blackout in ${Math.ceil(M.BLACKOUT - s.blackout)}`), cw / 2, ch - 40); }
    // 訂單
    const tiny = cw < 360, tw = tiny ? 32 : narrow ? 46 : 58, th = tiny ? 36 : narrow ? 40 : 48, gap = tiny ? 4 : 6, n = lv.orders.length;
    let tx = cw - 56 - n * (tw + gap);
    ctx.textAlign = 'center';
    for (let i = 0; i < n; i++, tx += tw + gap) {
      if (tiny) { // iPhone SE：小圓圈，外圈是剩下的時間
        const o = s.orders[i], cx = tx + tw / 2, cy = 8 + th / 2;
        ctx.fillStyle = o ? (o.done ? 'rgba(40,110,70,.95)' : 'rgba(250,244,230,.95)') : 'rgba(7,14,28,.55)'; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, 7); ctx.fill();
        ctx.font = '15px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#8aa0b8';
        ctx.fillText(o ? (o.done ? '✅' : PRODUCT[o.product].ico) : '…', cx, cy + 1);
        if (o && !o.done) { const f = o.left / lv.patience; ctx.strokeStyle = f > 0.5 ? '#43a047' : f > 0.25 ? '#f9a825' : '#e53935'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(cx, cy, 16.5, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke(); }
        continue;
      }
      const o = s.orders[i];
      ctx.fillStyle = o ? (o.done ? 'rgba(40,110,70,.9)' : o.left < 10 && Math.sin(time * 10) > 0 ? 'rgba(150,40,40,.95)' : 'rgba(250,244,230,.95)') : 'rgba(7,14,28,.55)';
      ctx.beginPath(); ctx.roundRect(tx, 8, tw, th, 8); ctx.fill();
      ctx.font = `${narrow ? 17 : 21}px system-ui, sans-serif`; ctx.textBaseline = 'middle';
      if (!o) { ctx.fillStyle = '#8aa0b8'; ctx.font = `800 ${narrow ? 13 : 15}px system-ui, sans-serif`; ctx.fillText('…', tx + tw / 2, 8 + th / 2 - 4); }
      else if (o.done) { ctx.fillText('✅', tx + tw / 2, 8 + th / 2 - 4); }
      else {
        ctx.fillText(PRODUCT[o.product].ico, tx + tw / 2, 8 + th / 2 - 5);
        const f = o.left / lv.patience; ctx.fillStyle = '#d5d0c4'; ctx.fillRect(tx + 5, 8 + th - 9, tw - 10, 5);
        ctx.fillStyle = f > 0.5 ? '#43a047' : f > 0.25 ? '#f9a825' : '#e53935'; ctx.fillRect(tx + 5, 8 + th - 9, (tw - 10) * f, 5);
      }
    }
    world();
  }
  function stationLabel(st, text, x, y) { label(text, x, y, { size: narrow ? 11.5 : 13, color: '#fffbe8' }); }
  function drawFactory() {
    const s = fx.s, dim = fx.stage === 'fail' && fx.reason === 'power';
    drawCellBody(dim);
    drawER(); drawGolgi(); drawNucleus(); drawRibosome(); drawLyso(); drawMitos();
    membraneDraw();
    // 進度圈、沒電在等的站
    for (const st of [...M.LINE.filter((x) => x !== 'membrane'), 'lyso', ...M.MITOS]) {
      if (working(st)) ring(st, jobProgress(st), st === 'lyso' ? '#69f0ae' : '#ffe066');
      else if (waiting(st)) { const p = ST[st]; label('🔌', p.x, p.y - p.r - 6, { size: 18 }); }
    }
    if (working('membrane')) { const g = ST.membrane, k = jobProgress('membrane'); drawItem('vesicle', mix(g.x - 20, g.x + 28, k), g.y, 0.9, 1 - k * 0.6); }
    // 提示：第 1 關一直有；之後送錯或失敗過才出現
    const hintOn = fx.lv === 0 || hints[fx.lv] || fx.demo;
    const held = fx.drag ? fx.drag.id : fx.sel;
    if (fx.stage === 'play' && hintOn) {
      for (const it of s.items) {
        if (held && it.id !== held) continue;
        if (!held && (isTrash(it.kind) || it.kind === 'sugar') && fx.lv === 0) continue;
        const p = pos.get(it.id); if (!p) continue;
        let tg = M.NEXT[it.kind]; if (tg === 'mito') tg = M.MITOS.find((m) => M.healthy(s, m)); if (!tg) continue;
        const t = ST[tg], k = (time * 0.8) % 1;
        if (held) { ctx.strokeStyle = `rgba(120,255,170,${0.6 + 0.4 * Math.sin(time * 8)})`; ctx.lineWidth = 6; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.arc(t.x, t.y, t.r + 18, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
        else if (it.kind !== 'sugar' && !isTrash(it.kind)) { ctx.strokeStyle = 'rgba(80,160,110,.55)'; ctx.lineWidth = 4; ctx.setLineDash([8, 10]); ctx.lineDashOffset = -k * 36; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mix(p.x, t.x, 0.82), mix(p.y, t.y, 0.82)); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; }
      }
    }
    // 站名
    const NL = (k, st) => `${ST_NUM[k]} ${L(ST_NAME[k])}`;
    stationLabel('nucleus', NL('nucleus'), ST.nucleus.x, ST.nucleus.y + ST.nucleus.r + 16);
    stationLabel('ribosome', NL('ribosome'), ST.ribosome.x - (narrow ? 0 : 0), ST.ribosome.y - ST.ribosome.r - 12);
    stationLabel('er', NL('er'), ST.er.x, ST.er.y - 84);
    stationLabel('golgi', NL('golgi'), ST.golgi.x, ST.golgi.y - 70);
    stationLabel('membrane', NL('membrane'), ST.membrane.x - 40, ST.membrane.y + 66);
    stationLabel('lyso', NL('lyso'), ST.lyso.x, ST.lyso.y + 66);
    M.MITOS.forEach((m) => { if (fx.s.mitos[M.MITOS.indexOf(m)].ok) stationLabel(m, NL('mito'), ST[m].x, ST[m].y + 46); });
    // 收進去的動畫
    for (const a of anims) { const k = ease(a.t / a.dur); drawItem(a.kind, mix(a.x0, a.x1, k), mix(a.y0, a.y1, k), 1 - k * 0.7, 1 - k * 0.5); }
    // 東西
    const big = cam.s < 0.55 ? 1.25 : 1;
    for (const it of s.items) {
      const p = pos.get(it.id); if (!p) continue;
      if ((fx.drag && fx.drag.id === it.id) || (fx.hand && fx.hand.id === it.id)) continue;
      const pop = clamp((time - p.born) * 4, 0, 1), fade = it.kind === 'sugar' ? clamp((M.SUGAR_LIFE - it.age) / 2, 0.25, 1) : 1;
      const bob = Math.sin(time * 2 + it.id) * 2.5;
      if (fx.sel === it.id) { ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y + bob, 34 * big, 0, 7); ctx.stroke(); }
      drawItem(it.kind, p.x, p.y + bob, big * (0.4 + 0.6 * pop) * (isTrash(it.kind) ? 1 + 0.06 * Math.sin(time * 9) : 1), fade);
    }
    drawParts();
    // 手上（驅動蛋白背著）的東西
    const carried = fx.drag ? fx.drag.id : fx.hand ? fx.hand.id : null;
    if (carried) {
      const it = s.items.find((x) => x.id === carried), p = pos.get(carried);
      if (it && p) {
        kinesin(p.x, p.y + 24 * big, big);
        drawItem(it.kind, p.x, p.y, big * 1.15);
        label(L(KIND[it.kind]), p.x, p.y - 44 * big, { size: narrow ? 12 : 14, color: '#fff3d6' });
        if (fx.hand && fx.demo) label('👆', p.x + 26, p.y + 20, { size: 30 });
      }
    }
    if (fx.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4), size = narrow ? 16 : 22, text = T('按「🏭 開工！」', 'Press “🏭 Start!”');
      screen(); ctx.font = `700 ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
      const w = ctx.measureText(text).width + 28, px = clamp(sx(40), w / 2 + 6, cw - w / 2 - 6);
      ctx.fillStyle = 'rgba(20,24,44,.82)'; ctx.beginPath(); ctx.roundRect(px - w / 2, sy(165) - size * 0.9, w, size * 1.8, size * 0.9); ctx.fill(); world();
      label(text, wx(px), 165, { size, color: `rgba(255,243,214,${0.6 + 0.4 * k})` });
    }
    if (fx.stage === 'play' && !fx.demo && !s.items.length && s.t < 2.5) label(T('細胞核在抄設計圖……', 'The nucleus is copying the blueprint…'), ST.nucleus.x + 40, ST.nucleus.y - 135, { size: narrow ? 12 : 14, color: '#fff3d6' });
    if (fx.demo && fx.stage === 'play') label(T('👀 隊長示範中', '👀 Captain demo'), wx(cw - 10), wy(ch - 18), { size: narrow ? 12 : 14, color: '#ffe082', align: 'right' });
    drawHUD();
  }

  // ---------- 拖拉 ----------
  function stationAt(x, y) {
    let best = null, bd = Infinity;
    for (const [id, p] of Object.entries(ST)) { const d = Math.hypot(x - p.x, y - p.y) / (p.r + 22); if (d < 1 && d < bd) { bd = d; best = id; } }
    if (!best && x > 300 && (x / RX) ** 2 + (y / RY) ** 2 > 0.8) best = 'membrane';
    return best;
  }
  function itemAt(x, y) {
    let best = null, bd = itemR() * (cam.s < 0.55 ? 1.2 : 1);
    for (const it of fx.s.items) { const p = pos.get(it.id); if (!p) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = it.id; } }
    return best;
  }
  function ptr(e) { const r = canvas.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top, x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; }
  function factoryDown(e) {
    if (fx.stage === 'ready') { startRun(); return; }
    if (fx.stage !== 'play' || fx.demo) return;
    ac(); const q = ptr(e), id = itemAt(q.x, q.y);
    if (id) { const p = pos.get(id); fx.drag = { id, dx: p.x - q.x, dy: p.y - q.y, px: q.px, py: q.py, moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } pop(820, 0.05); }
    else if (fx.sel) { const st = stationAt(q.x, q.y); if (st) carryTo(fx.sel, st); else fx.sel = null; }
  }
  function factoryMove(e) {
    if (!fx.drag) return;
    const q = ptr(e), p = pos.get(fx.drag.id); if (!p) { fx.drag = null; return; }
    if (Math.hypot(q.px - fx.drag.px, q.py - fx.drag.py) > 8) fx.drag.moved = true;
    p.x = clamp(q.x + fx.drag.dx, -460, 460); p.y = clamp(q.y + fx.drag.dy, -370, 320);
  }
  function factoryUp() {
    const d = fx.drag; if (!d) return; fx.drag = null;
    const p = pos.get(d.id); if (!p) return;
    if (!d.moved) { fx.sel = fx.sel === d.id ? null : d.id; p.x = p.hx; p.y = p.hy; return; }
    fx.sel = null;
    const st = stationAt(p.x, p.y);
    if (st) { const r = deliver(d.id, st); if (r === 'ok') return; return; }
    // 放在空地：留在那裡（不能跑出細胞）
    const n = (p.x / RX) ** 2 + (p.y / RY) ** 2; if (n > 0.8) { const k = Math.sqrt(0.8 / n); p.x *= k; p.y *= k; }
    p.hx = p.x; p.hy = p.y;
  }
  /** 點一下東西、再點一下某一站：驅動蛋白自己走過去。 */
  function carryTo(id, st) {
    const p = pos.get(id); if (!p || fx.stage !== 'play') return;
    fx.sel = null; fx.hand = { id, target: st, t: 0, dur: 0.45, x0: p.x, y0: p.y, manual: true };
  }
  function stepManualHand(dt) {
    if (!fx.hand || !fx.hand.manual) return;
    const h = fx.hand, p = pos.get(h.id); h.t += dt;
    if (!p) { fx.hand = null; return; }
    const st = ST[h.target], k = ease(clamp(h.t / h.dur, 0, 1));
    p.x = mix(h.x0, st.x, k); p.y = mix(h.y0, st.y, k) - Math.sin(k * Math.PI) * 26;
    if (h.t >= h.dur) { fx.hand = null; const r = deliver(h.id, h.target); if (r !== 'ok' && pos.get(h.id)) { const q = pos.get(h.id); q.x = q.hx; q.y = q.hy; } }
  }

  // =====================================================================
  // ---------- 玩法二：細胞職業介紹所 ----------
  // =====================================================================
  const BENCH_Y = 238, benchX = (k) => -375 + k * 150, SITE_Y = 110;
  const jobNow = () => M.JOBS[jb.job];
  function face(x, y, s, happy = true) {
    ctx.fillStyle = '#1b2530'; blob(x - 7 * s, y - 3 * s, 2.8 * s, '#1b2530'); blob(x + 7 * s, y - 3 * s, 2.8 * s, '#1b2530');
    ctx.strokeStyle = '#1b2530'; ctx.lineWidth = 2 * s; ctx.beginPath();
    if (happy) ctx.arc(x, y + 2 * s, 5 * s, 0.2, Math.PI - 0.2); else ctx.arc(x, y + 9 * s, 5 * s, Math.PI + 0.3, -0.3);
    ctx.stroke();
  }
  /** 畫一個細胞。o：sx/sy 壓扁、len 拉長（神經的軸突、肌肉的長度）、swell 脹大、happy 表情。 */
  function drawCand(kind, x, y, s = 1, o = {}) {
    const sxk = o.sx || 1, syk = o.sy || 1, happy = o.happy !== false;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'rbc') {
      ctx.fillStyle = '#d7303a'; ctx.beginPath(); ctx.ellipse(x, y, 40 * s * sxk, 40 * s * syk, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ef6a6a'; ctx.beginPath(); ctx.ellipse(x, y, 20 * s * sxk, 20 * s * syk, 0, 0, 7); ctx.fill();
      face(x, y, s * Math.min(1, syk * 1.3), happy);
    } else if (kind === 'neuron') {
      const len = o.len ?? 80 * s;
      ctx.strokeStyle = '#a77bff'; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
      ctx.fillStyle = '#ffe082'; for (let d = 34 * s; d < len - 10; d += 30 * s) { ctx.beginPath(); ctx.roundRect(x + d, y - 6 * s, 20 * s, 12 * s, 6 * s); ctx.fill(); }
      ctx.strokeStyle = '#a77bff'; ctx.lineWidth = 3.5 * s; for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(x + len, y); ctx.lineTo(x + len + Math.cos(a) * 14 * s, y + Math.sin(a) * 14 * s); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { const a = Math.PI * 0.55 + i * 0.36 * 3.3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 38 * s, y + Math.sin(a) * 38 * s); ctx.lineTo(x + Math.cos(a + 0.4) * 48 * s, y + Math.sin(a + 0.4) * 48 * s); ctx.stroke(); }
      blob(x, y, 25 * s, '#b993ff'); blob(x + 4 * s, y + 8 * s, 7 * s, '#7c4dff');
      face(x, y - 4 * s, s, happy);
    } else if (kind === 'skin') {
      const w = 92 * s * sxk, h = 52 * s * syk;
      ctx.fillStyle = '#f6b49b'; ctx.strokeStyle = '#c97a62'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 8 * s); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9c5b8f'; ctx.beginPath(); ctx.ellipse(x + 22 * s, y + 8 * s, 10 * s, 7 * s, 0, 0, 7); ctx.fill();
      face(x - 12 * s, y, s, happy);
    } else if (kind === 'fat') {
      const sw = o.swell || 1;
      ctx.fillStyle = '#fff4cf'; ctx.strokeStyle = '#e2b84a'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.arc(x, y, 46 * s * sw, 0, 7); ctx.fill(); ctx.stroke();
      blob(x, y + 2 * s, 37 * s * sw, '#ffd54f');
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(x - 14 * s * sw, y - 14 * s * sw, 9 * s, 5 * s, -0.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#9c6ade'; ctx.beginPath(); ctx.ellipse(x + 30 * s * sw, y + 28 * s * sw, 9 * s, 4.5 * s, -0.8, 0, 7); ctx.fill();
      face(x, y, s, happy);
    } else if (kind === 'muscle') {
      const len = o.len ?? 130 * s, h = (o.thick || 30) * s;
      ctx.fillStyle = '#d84f4a'; ctx.strokeStyle = '#9e2f2b'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.roundRect(x - len / 2, y - h / 2, len, h, h / 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,210,.55)'; ctx.lineWidth = 2 * s; for (let d = -len / 2 + 10; d < len / 2 - 6; d += 9 * s) { ctx.beginPath(); ctx.moveTo(x + d, y - h / 2 + 4); ctx.lineTo(x + d, y + h / 2 - 4); ctx.stroke(); }
      for (const d of [-0.32, 0.3]) { ctx.fillStyle = '#7b3f8c'; ctx.beginPath(); ctx.ellipse(x + d * len, y + h / 2 - 5 * s, 7 * s, 3.5 * s, 0, 0, 7); ctx.fill(); }
      face(x, y - 2 * s, s * 0.9, happy);
    } else if (kind === 'wbc') {
      ctx.fillStyle = '#ece6ff'; ctx.strokeStyle = '#a894ff'; ctx.lineWidth = 3 * s; ctx.beginPath();
      const wob = o.wob ?? 1;
      for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = (38 + Math.sin(a * 5 + time * 3) * 5 * wob + (o.reach && Math.cos(a - o.reachA) > 0.85 ? o.reach : 0)) * s; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const [dx, dy] of [[-12, 10], [0, 16], [12, 10]]) blob(x + dx * s, y + dy * s, 8 * s, '#8e6bd8');
      face(x, y - 8 * s, s, happy);
    }
    ctx.restore();
  }
  function pickJob(i) { if (jb.stage === 'test' || !M.JOBS[i]) return; ac(); jb.job = i; jb.stage = 'pick'; jb.cell = null; jb.sel = null; jb.fresh = null; pop(560, 0.08); renderPanel(); }
  function tryCell(cell) {
    if (jb.stage === 'test' || !M.CELLS.includes(cell)) return;
    ac(); jb.cell = cell; jb.stage = 'test'; jb.t = 0; jb.sel = null; jb.tries++; jb.fresh = null;
    tone('sine', 300, 600, 0.3, 0.1); renderPanel(); toTop();
  }
  const TEST_T = 3.2;
  function stepJobs(dt) {
    stepParts(dt);
    if (jb.stage !== 'test') return;
    const before = jb.t; jb.t += dt;
    const ok = M.hire(jobNow().id, jb.cell), j = jobNow().id;
    // 中間的音效
    if (before < 1.2 && jb.t >= 1.2) { if (ok) pop(700, 0.08); else tone('triangle', 260, 180, 0.3, 0.1); }
    if (j === 'guard' && ok) for (const k of [1.0, 1.8, 2.6]) if (before < k && jb.t >= k) { pop(420, 0.12); sparks(...guardBug(Math.round((k - 1) / 0.8)), 8); }
    if (jb.t >= TEST_T) {
      if (ok) {
        jb.stage = 'ok'; ding(); setTimeout(() => ding(), 220); confetti(0, -120, 80);
        floatText(T('錄取！', 'Hired!'), 0, -150);
        if (!hired.includes(j)) { hired.push(j); jb.fresh = jb.cell; save('kidsci-cellfactory-jobs', hired); }
        if (hired.length === M.JOBS.length) setTimeout(() => boom(0.3), 300);
      } else {
        jb.stage = 'no'; buzz(); if (!reduce) shake = 0.3;
        floatText(T('不適合……', 'Not a fit…'), 0, -150, true);
      }
      renderPanel();
    }
  }
  const GUARD_BUGS = [[-220, -220], [60, -60], [260, -230]];
  const guardBug = (i) => GUARD_BUGS[clamp(i, 0, 2)];
  function drawSite() {
    const j = jobNow().id, testing = jb.stage !== 'pick', ok = testing && M.hire(j, jb.cell), t = jb.t, k = clamp(t / TEST_T, 0, 1), end = jb.stage === 'ok' || jb.stage === 'no';
    const cell = jb.cell;
    ctx.save(); ctx.beginPath(); ctx.roundRect(-455, -372, 910, 470, 26); ctx.clip();
    if (j === 'oxygen') {
      ctx.fillStyle = '#f7c5c0'; ctx.fillRect(-460, -380, 920, 480);
      ctx.fillStyle = '#9b2335'; ctx.beginPath(); ctx.moveTo(-460, -230); ctx.lineTo(-160, -230); ctx.quadraticCurveTo(-110, -150, -60, -150); ctx.lineTo(200, -150); ctx.lineTo(200, -100); ctx.lineTo(-60, -100); ctx.quadraticCurveTo(-110, -100, -160, -20); ctx.lineTo(-460, -20); ctx.fill();
      ctx.fillStyle = '#c94356'; ctx.beginPath(); ctx.moveTo(-460, -215); ctx.lineTo(-165, -215); ctx.quadraticCurveTo(-112, -140, -60, -140); ctx.lineTo(200, -140); ctx.lineTo(200, -110); ctx.lineTo(-60, -110); ctx.quadraticCurveTo(-112, -110, -165, -35); ctx.lineTo(-460, -35); ctx.fill();
      // 需要氧氣的組織細胞
      const happy = end && ok; blob(320, -125, 70, happy ? '#ffcdd2' : '#d7c3c6'); ctx.strokeStyle = '#9c6b70'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(320, -125, 70, 0, 7); ctx.stroke(); face(320, -120, 2, happy);
      label(happy ? T('有氧氣了！', 'Oxygen!') : T('好喘……需要氧氣', 'Puff… need oxygen'), 320, -35, { size: 13, color: '#5a1d26', outline: 'rgba(255,255,255,.8)' });
      label(T('微血管（很細）', 'Capillary (very narrow)'), 70, -175, { size: 12.5, color: '#5a1d26', outline: 'rgba(255,255,255,.8)' });
      label(T('🫁 從肺來，帶著氧氣', '🫁 From the lungs with oxygen'), -310, -255, { size: 12.5, color: '#5a1d26', outline: 'rgba(255,255,255,.8)' });
      if (testing) {
        let x, y = -125, o = {};
        if (ok) { x = mix(-360, 250, k); const inCap = x > -110 && x < 220; if (inCap) o = { sx: 1.35, sy: 0.36 }; if (x > 200) o = { sx: 1, sy: 1 }; }
        else { x = Math.min(mix(-360, -150, k * 2), -150) + (k > 0.5 ? Math.sin(time * 30) * 4 : 0); o = { happy: !(k > 0.5) }; }
        drawCand(cell, x, y, 0.95, o);
        if (ok) { for (let i = 0; i < 4; i++) { const ox = x + (i - 1.5) * 12, oy = y - 2; if (x < 240) blob(ox, oy, 4, '#4fc3f7'); else { const f = clamp((x - 240) / 10 + k * 0, 0, 1); blob(mix(ox, 300 + i * 10, f), mix(oy, -130, f), 4, '#4fc3f7'); } } }
      }
    } else if (j === 'signal') {
      ctx.fillStyle = '#efe0c8'; ctx.fillRect(-460, -380, 920, 480);
      ctx.fillStyle = '#d9c7a6'; ctx.beginPath(); ctx.roundRect(-440, -360, 60, 440, 20); ctx.fill();
      for (let y = -350; y < 70; y += 46) { ctx.fillStyle = '#f5ecdc'; ctx.beginPath(); ctx.roundRect(-436, y, 52, 36, 10); ctx.fill(); }
      label(T('脊椎', 'Spine'), -410, -330, { size: 13, color: '#5b4630', outline: 'rgba(255,255,255,.8)' });
      // 腳
      const wig = end && ok ? Math.sin(time * 14) * 6 : 0;
      ctx.fillStyle = '#f2c09b'; ctx.beginPath(); ctx.ellipse(350, -110, 80, 48, 0, 0, 7); ctx.fill();
      for (let i = 0; i < 5; i++) blob(420 + (i === 0 ? 8 : 0), -150 + i * 18 + (i === 0 ? wig : wig * 0.5), i === 0 ? 15 : 11, '#f2c09b');
      label(T('腳趾', 'Toes'), 350, -40, { size: 13, color: '#5b4630', outline: 'rgba(255,255,255,.8)' });
      label(T('距離：大約 1 公尺', 'Distance: about 1 metre'), 0, -300, { size: 13, color: '#5b4630', outline: 'rgba(255,255,255,.8)' });
      if (testing) {
        const bx = -330, by = -120;
        if (cell === 'neuron') { const len = ok ? mix(80, 640, ease(clamp(k / 0.55, 0, 1))) : 80; drawCand('neuron', bx, by, 1, { len }); if (ok && k > 0.55) { const f = clamp((k - 0.55) / 0.35, 0, 1); ctx.fillStyle = '#fff59d'; ctx.shadowColor = '#fff59d'; ctx.shadowBlur = 18; blob(bx + f * 640, by, 9, '#fff59d'); ctx.shadowBlur = 0; } }
        else { const st = k < 0.5 ? 1 + k * 1.4 : Math.max(1, 1.7 - (k - 0.5) * 4); drawCand(cell, bx + 60 * (st - 1), by, 0.9, cell === 'muscle' ? { len: 130 * st } : { sx: st, happy: k < 0.5 }); if (k > 0.45) label(T('搆不到……', 'Can’t reach…'), 40, by - 70, { size: 14, color: '#8b1d1d', outline: 'rgba(255,255,255,.85)' }); }
      }
    } else if (j === 'wall') {
      ctx.fillStyle = '#bfe3f2'; ctx.fillRect(-460, -380, 920, 230);
      ctx.fillStyle = '#f8d9cf'; ctx.fillRect(-460, -150, 920, 260);
      label(T('外面（細菌很多）', 'Outside (lots of germs)'), -280, -340, { size: 13, color: '#123', outline: 'rgba(255,255,255,.85)' });
      label(T('身體裡面', 'Inside the body'), -300, 40, { size: 13, color: '#5a1d26', outline: 'rgba(255,255,255,.85)' });
      for (let i = -4; i <= 4; i++) if (i !== 0) drawCand('skin', i * 100, -150, 1.05, { happy: !(end && !ok) });
      ctx.strokeStyle = 'rgba(200,60,60,.6)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 3; if (!testing) { ctx.strokeRect(-50, -178, 100, 56); label(T('這裡缺一塊！', 'A gap here!'), 0, -205, { size: 13, color: '#8b1d1d', outline: 'rgba(255,255,255,.85)' }); } ctx.setLineDash([]);
      // 細菌
      for (let i = 0; i < 5; i++) {
        const bx = -200 + i * 100 + Math.sin(time * 2 + i) * 10; let byy = -300 + Math.sin(time * 3 + i * 2) * 10;
        if (testing) { const f = clamp(k * 1.6 - i * 0.12, 0, 1); if (ok) byy = mix(-300, -205, f) - (f >= 1 ? Math.abs(Math.sin(time * 5 + i)) * 40 : 0); else byy = i % 2 === 0 && f > 0.6 ? mix(-205, 40, (f - 0.6) / 0.4) : mix(-300, -205, f); }
        const bxx = testing && !ok && i % 2 === 0 && byy > -205 ? mix(bx, (i - 2) * 6, clamp((byy + 205) / 60, 0, 1)) : bx;
        ctx.fillStyle = '#66bb6a'; ctx.beginPath(); ctx.ellipse(bxx, byy, 16, 10, 0.3, 0, 7); ctx.fill(); face(bxx, byy, 0.7, true);
      }
      if (testing) { const y = mix(60, -150, ease(clamp(k / 0.35, 0, 1))); drawCand(cell, 0, y, cell === 'skin' ? 1.05 : 0.7, { happy: !(end && !ok) }); }
    } else if (j === 'store') {
      ctx.fillStyle = '#fff1d6'; ctx.fillRect(-460, -380, 920, 480);
      label(T('🍔 吃飽飯了，多出來的能量變成油滴', '🍔 After a big meal, spare energy becomes oil'), 0, -305, { size: 13, color: '#5b4630', outline: 'rgba(255,255,255,.85)' });
      ctx.fillStyle = '#e6cfa6'; ctx.fillRect(-460, 60, 920, 40);
      const cx = 0, cy = -90;
      if (testing) {
        const stored = ok ? clamp(k * 1.2, 0, 1) : 0;
        drawCand(cell, cx, cy, cell === 'fat' ? 1.2 : 0.95, cell === 'fat' ? { swell: 1 + stored * 0.35 } : { happy: !(k > 0.5) });
        for (let i = 0; i < 8; i++) {
          const f = clamp(k * 1.6 - i * 0.1, 0, 1); if (f <= 0) continue;
          const ox = (i - 3.5) * 40;
          if (ok) { if (f < 1) blob(mix(ox, cx, f), mix(-300, cy, f), 12, '#ffca28'); }
          else { const yy = f < 0.6 ? mix(-300, cy - 60, f / 0.6) : mix(cy - 60, 48, (f - 0.6) / 0.4); blob(f < 0.6 ? ox : ox * (1 + (f - 0.6) * 3), yy, 12, '#ffca28'); }
        }
      } else for (let i = 0; i < 6; i++) blob((i - 2.5) * 50, -290 + Math.sin(time * 3 + i) * 8, 12, '#ffca28');
    } else if (j === 'pull') {
      ctx.fillStyle = '#e8eef6'; ctx.fillRect(-460, -380, 920, 480);
      const ex = 60, ey = -60;
      const lift = testing && ok ? ease(clamp((k - 0.25) / 0.5, 0, 1)) : 0;
      const ang = -lift * 1.0;
      // 上臂骨
      ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = '#c8bda4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-380, ey - 14, ex + 380, 28, 14); ctx.fill(); ctx.stroke();
      // 前臂和啞鈴
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang);
      ctx.beginPath(); ctx.roundRect(0, -12, 300, 24, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#455a64'; ctx.fillRect(296, -6, 60, 12); ctx.fillRect(296, -36, 18, 72); ctx.fillRect(340, -36, 18, 72);
      ctx.restore();
      blob(ex, ey, 18, '#e0d5bd');
      label(T('啞鈴', 'Dumbbell'), ex + Math.cos(ang) * 330, ey + Math.sin(ang) * 330 + 60, { size: 13, color: '#263238', outline: 'rgba(255,255,255,.85)' });
      if (testing) {
        const ax = -260, ay = ey - 36, bx = ex + Math.cos(ang) * 90 + Math.sin(ang) * 30, by = ey + Math.sin(ang) * 90 - Math.cos(ang) * 30 - 6;
        if (cell === 'muscle') { const len = Math.hypot(bx - ax, by - ay), mx = (ax + bx) / 2, my = (ay + by) / 2; ctx.save(); ctx.translate(mx, my); ctx.rotate(Math.atan2(by - ay, bx - ax)); drawCand('muscle', 0, 0, 1, { len, thick: 34 + lift * 18 }); ctx.restore(); }
        else drawCand(cell, -120, ey - 70, 0.85, { happy: !(k > 0.6) });
      }
    } else if (j === 'guard') {
      ctx.fillStyle = '#fbe3e6'; ctx.fillRect(-460, -380, 920, 480);
      for (let i = 0; i < 9; i++) { blob(-400 + i * 100, 40, 40, '#f6cfd5'); }
      label(T('細菌跑進傷口了！', 'Germs got into a cut!'), 0, -300, { size: 13, color: '#5a1d26', outline: 'rgba(255,255,255,.85)' });
      const eaten = testing && ok ? Math.floor((t - 1.0) / 0.8) + 1 : 0;
      GUARD_BUGS.forEach(([x, y], i) => {
        if (testing && ok && i < eaten) return;
        const n = testing && !ok && k > 0.5 ? 2 : 1;
        for (let m = 0; m < n; m++) { const bx = x + m * 34 + Math.sin(time * 3 + i) * 14, by = y + m * 20 + Math.cos(time * 2.4 + i) * 10; ctx.fillStyle = '#66bb6a'; ctx.beginPath(); ctx.ellipse(bx, by, 18, 11, 0.4, 0, 7); ctx.fill(); face(bx, by, 0.7, true); }
      });
      if (testing) {
        let x = 0, y = -120, o = {};
        if (ok) { const seg = clamp((t - 0.2) / 0.8, 0, 3); const i = Math.min(2, Math.floor(seg)), f = ease(seg - i); const from = i === 0 ? [0, -120] : guardBug(i - 1), to = guardBug(i); x = mix(from[0], to[0], f); y = mix(from[1], to[1], f); o = { reach: 16 * Math.sin(f * Math.PI), reachA: Math.atan2(to[1] - from[1], to[0] - from[0]) }; if (t > 2.6) { x = to[0]; y = to[1]; } }
        else { x = Math.sin(time * 2) * 30; o = { happy: !(k > 0.5) }; }
        drawCand(cell, x, y, 0.95, o);
      }
    }
    ctx.restore();
    // 招聘看板
    label(`${JOB[j].ico} ${L(JOB[j].name)}`, 0, -352, { size: narrow ? 15 : 18, color: '#ffffff' });
    if (jb.stage === 'pick' && !narrow) label(T('把一個細胞拖上來試試看 ↑', 'Drag a cell up here to try ↑'), 0, 75, { size: 14, color: '#3b2d1e', outline: 'rgba(255,255,255,.85)' });
    if (jb.stage === 'no') label(`${L(CELL[cell].name)} ${L(JOB[j].fail)}`, 0, 65, { size: narrow ? 14 : 17, color: '#ffdddd', outline: 'rgba(120,20,20,.9)' });
    if (jb.stage === 'ok') label(T(`${L(CELL[cell].name)}錄取了！`, `${L(CELL[cell].name)} is hired!`), 0, 65, { size: narrow ? 15 : 18, color: '#eaffea', outline: 'rgba(20,90,40,.9)' });
  }
  function drawJobs() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#20324c'); g.addColorStop(1, '#2a2340');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    drawSite();
    // 等候區
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.roundRect(-455, 128, 910, 200, 26); ctx.fill();
    label(T('🪑 等候區：六種細胞', '🪑 Waiting room: six kinds of cell'), -300, 148, { size: narrow ? 11.5 : 13, color: '#c6d3e0', align: 'left' });
    M.CELLS.forEach((c, k) => {
      if (jb.stage !== 'pick' && jb.cell === c) return;
      if (jb.drag && jb.drag.cell === c) return;
      const x = benchX(k), y = BENCH_Y + Math.sin(time * 2 + k) * 3, h = Object.keys(JOB_OF).includes(c) && hired.includes(JOB_OF[c]);
      if (jb.sel === c) { ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 62, 0, 7); ctx.stroke(); }
      drawCand(c, c === 'neuron' ? x - 22 : x, y, c === 'muscle' ? 0.82 : c === 'neuron' ? 0.78 : 0.8, c === 'neuron' ? { len: 64 } : {});
      label(L(CELL[c].name), x, y + (cw < 360 && k % 2 ? 72 : 54), { size: narrow ? 11 : 13, color: '#fffbe8' });
      if (h) label('✅', x + 40, y - 40, { size: narrow ? 14 : 18 });
    });
    if (jb.drag) { const c = jb.drag.cell; drawCand(c, jb.drag.x, jb.drag.y, 0.9, c === 'neuron' ? { len: 64 } : {}); }
    drawParts();
  }
  function jobsDown(e) {
    if (jb.stage === 'test') return;
    ac(); const q = ptr(e);
    let hit = null; M.CELLS.forEach((c, k) => { if (Math.hypot(q.x - benchX(k), q.y - BENCH_Y) < Math.max(68, 26 / cam.s)) hit = c; });
    if (hit) { if (jb.stage !== 'pick') { jb.stage = 'pick'; jb.cell = null; renderPanel(); } jb.drag = { cell: hit, x: q.x, y: q.y, px: q.px, py: q.py, moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } pop(760, 0.05); }
    else if (jb.sel && q.y < SITE_Y) tryCell(jb.sel);
  }
  function jobsMove(e) { if (!jb.drag) return; const q = ptr(e); jb.drag.x = q.x; jb.drag.y = q.y; if (Math.hypot(q.px - jb.drag.px, q.py - jb.drag.py) > 8) jb.drag.moved = true; }
  function jobsUp() {
    const d = jb.drag; if (!d) return; jb.drag = null;
    if (!d.moved) { jb.sel = jb.sel === d.cell ? null : d.cell; renderPanel(); return; }
    if (d.y < SITE_Y) tryCell(d.cell);
  }

  // =====================================================================
  // ---------- 版面 ----------
  // =====================================================================
  function factoryTalk() {
    const lv = lvNow(), s = fx.s;
    if (fx.stage === 'ready') return L(READY[lv.id]) + (hints[fx.lv] && fx.lv ? T(' 綠色的<b>提示圈</b>會告訴你下一站。', ' A green <b>hint ring</b> shows the next station.') : '');
    if (fx.stage === 'win') return fx.demo ? T('看到了嗎？<b>東西一跑出來就送到下一站</b>；電不夠先餵粒線體，垃圾多了先回收。<b>換你試試看！</b>', 'See? <b>Move each thing to the next station as soon as it pops out.</b> Feed the mitochondria when power is low and recycle when rubbish piles up. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (fx.stage === 'fail') { const fix = fx.reason === 'power' && lv.id === 'starve' ? FIX.powerStarve : FIX[fx.reason]; return `${L(FAIL[fx.reason])} ${L(fix)}${fx.fresh === 'misfold' ? T(' 你拿到一張<b>失敗卡</b>！', ' You got a <b>try-again card</b>!') : ''}`; }
    if (fx.demo) return T('看隊長示範：<b>東西一出來就往下一站送</b>，同時顧好電和垃圾。', 'Watch the Captain: <b>move each thing on as soon as it appears</b>, while keeping an eye on power and rubbish.');
    if (fx.noteT > 0 && fx.note) return `<b>${T('送錯部門！', 'Wrong department!')}</b> ${L(WRONG_WHY[fx.note])}`;
    if (s.blackout > 0.3) return lv.id === 'starve' ? T('<b>沒電了！</b>快把垃圾丟給<b>♻️溶體</b>，回收成電！', '<b>No power!</b> Quick, give rubbish to the <b>♻️ lysosome</b> to recycle it into power!') : T('<b>沒電了！</b>快把<b>葡萄糖</b>拖給<b>⚡粒線體</b>！', '<b>No power!</b> Quick, drag <b>glucose</b> to a <b>⚡ mitochondrion</b>!');
    if (M.trashCount(s) >= 3) return T('<b>垃圾快滿了！</b>拖到<b>♻️溶體</b>回收。', '<b>Rubbish is piling up!</b> Drag it to the <b>♻️ lysosome</b>.');
    if (!lv.auto && s.atp < 3) return lv.id === 'starve' ? T('電快沒了。沒有葡萄糖，只能<b>回收垃圾</b>變成電！', 'Power is low. With no glucose, the only way is to <b>recycle rubbish</b> into power!') : T('電快沒了！把<b>葡萄糖</b>拖給<b>⚡粒線體</b>。', 'Power is low! Drag <b>glucose</b> to a <b>⚡ mitochondrion</b>.');
    if (M.pending(s).some((o) => o.left < 12)) return T('<b>訂單快來不及了！</b>動作快！', '<b>The order is nearly out of time!</b> Hurry!');
    const held = fx.drag ? fx.drag.id : fx.sel;
    if (held) { const it = s.items.find((x) => x.id === held); if (it) return T(`你背著<b>${L(KIND[it.kind])}</b>。要送去哪一站呢？`, `You are carrying a <b>${L(KIND[it.kind])}</b>. Which station does it go to?`); }
    if (s.items.some((x) => x.kind === 'oldmito')) return T('有<b>粒線體老了壞掉</b>，不會發電了。把它拖到溶體回收，會長出新的！', 'A <b>mitochondrion has worn out</b> and makes no power. Drag it to the lysosome and a new one will grow!');
    if (s.items.some((x) => x.kind === 'rna')) return T('<b>設計圖影本</b>出來了！真的 DNA 設計圖太重要，留在細胞核裡，只抄一份帶出去。拖去<b>②核糖體</b>。', 'A <b>blueprint copy</b> is out! The real DNA blueprint is too precious to leave the nucleus, so only a copy goes out. Drag it to the <b>② ribosome</b>.');
    return T('把東西<b>拖到下一站</b>：①細胞核 → ②核糖體 → ③內質網 → ④高基氏體 → ⑤細胞膜。', '<b>Drag things to the next station</b>: ① nucleus → ② ribosome → ③ ER → ④ Golgi → ⑤ membrane.');
  }
  function jobsTalk() {
    const j = jobNow().id;
    if (hired.length === M.JOBS.length && jb.stage !== 'test' && jb.stage !== 'no') return T('<b>六份工作都找到人了！</b>身體裡有 200 多種細胞，每一種的形狀都配合它的工作。你是<b>細胞人資長</b>！', '<b>All six jobs are filled!</b> Your body has over 200 kinds of cell, and each one’s shape suits its job. You are the <b>Chief Cell Recruiter</b>!');
    if (jb.stage === 'ok') return `<b>${T('錄取！', 'Hired!')}</b> ${L(CELL[jb.cell].fact)}`;
    if (jb.stage === 'no') { const fit = JOB_OF[jb.cell]; return `${L(CELL[jb.cell].name)}${T('的本領是', '’s superpower is ')}<b>${L(CELL[jb.cell].power)}</b>${T('，比較適合', ', better for ')}<b>${L(JOB[fit].name)}</b>${T('。再看看招聘條件，換一個試試！', '. Read the job advert again and try another!')}`; }
    if (jb.stage === 'test') return T('面試中……看看它做不做得到！', 'Interviewing… let’s see if it can do it!');
    return `${L(JOB[j].ad)} ${T('把<b>等候區</b>的細胞拖上去，或按下面的按鈕。', 'Drag a cell up from the <b>waiting room</b>, or press a button below.')}`;
  }
  function cardsHtml() {
    return `<div class="dex"><h3>${T('細胞工廠收集卡', 'Cell factory cards')}<span>${cards.length} / ${CARD_IDS.length}</span></h3>
      <div class="row cards">${CARD_IDS.map((id) => { const c = CARD[id], got = cards.includes(id); return `<button type="button" data-card="${id}" class="${got ? 'got' : 'locked'}${fx.fresh === id ? ' fresh' : ''}${fx.showCard === id ? ' on' : ''}" aria-pressed="${fx.showCard === id}"><span class="big">${got ? c.ico : '❔'}</span><span>${got ? L(c.name) : L(c.how)}</span></button>`; }).join('')}</div>
      ${fx.showCard ? `<p class="fact">${CARD[fx.showCard].ico} ${cards.includes(fx.showCard) ? L(CARD[fx.showCard].text) : T(`還沒拿到。${L(CARD[fx.showCard].how)}就會得到這張卡。`, `Not yet. ${L(CARD[fx.showCard].how)} to get this card.`)}${fx.showCard === 'kinesin' && !cards.includes('kinesin') ? T(`（現在 ${delivered} 次）`, ` (${delivered} so far)`) : ''}</p>` : ''}</div>`;
  }
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    $('.stage')?.classList.toggle('jobs', tab === 'jobs');
    $('.stage')?.classList.toggle('loose', (tab === 'factory' && (fx.stage === 'win' || fx.stage === 'fail')) || (tab === 'jobs' && jb.stage === 'ok' && hired.length === M.JOBS.length));
    if (tab === 'factory') {
      const lv = lvNow(), top = unlockedLevel(), st = fx.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🏭 ${T('開工！', 'Start!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<p class="keys">${T('手指按住東西拖到下一站；也可以點一下東西、再點一下站。', 'Drag things to the next station, or tap a thing and then tap a station.')}<span class="kb">${T(' 鍵盤：← → 選東西，1–5 生產線、6 溶體、7 粒線體。', ' Keyboard: ← → pick a thing, 1–5 line stations, 6 lysosome, 7 mitochondrion.')}</span></p>${fx.demo ? '' : `<button class="ghost" id="quit" type="button">⟲ ${T('重新開始這一關', 'Restart this level')}</button>`}` : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${fx.demo ? T('隊長示範完成', 'Captain demo done') : T('過關！', 'Level clear!')}<small>${L(LEVEL_TEXT[lv.id].name)}</small></h3>${fx.demo ? '' : `<span class="stars" aria-label="${fx.lastStars} ${T('顆星', 'stars')}">${starStr(fx.lastStars)}</span>`}</div>
            ${fx.demo ? '' : `<p class="real">${T(`送錯 ${fx.s.wrong} 次 · 回收 ${fx.s.recycled} 次 · 餵粒線體 ${fx.s.fed} 次`, `${fx.s.wrong} wrong · ${fx.s.recycled} recycled · ${fx.s.fed} glucose fed`)}${fx.lastStars < 3 ? T('。不送錯、動作快一點可以拿 3 顆星！', '. No wrong deliveries and a bit faster gets 3 stars!') : ''}</p>`}</div>
          ${fx.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : fx.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[fx.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[fx.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：細胞職業介紹所 →', 'Next: the cell job fair →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('再試一次', 'Try again')}</button>${fx.fails >= 2 && !fx.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${stars[i] ? 'got' : ''}" aria-pressed="${fx.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><span class="st">${stars[i] ? starStr(stars[i]) : ''}</span></button>`).join('')}</div>
        ${cardsHtml()}`;
      $('#go')?.addEventListener('click', () => startRun());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#quit')?.addEventListener('click', () => { resetRun(); renderPanel(); });
      $('#nextlv')?.addEventListener('click', () => selectLevel(fx.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('jobs'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { fx.showCard = fx.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); }; });
      liveKey = ''; renderLive();
    } else {
      const j = jobNow().id, st = jb.stage, all = hired.length === M.JOBS.length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${jobsTalk()}</p></div>
        ${st === 'ok' && !all ? `<button class="cta next" id="nextjob" type="button">${T('下一份工作 →', 'Next job →')}</button>` : ''}
        ${st === 'no' ? `<button class="cta" id="again" type="button">🔁 ${T('換一個細胞試試', 'Try another cell')}</button>` : ''}
        ${all && st !== 'test' ? `<div class="badge"><span class="big">🏅</span><b>${T('細胞人資長', 'Chief Cell Recruiter')}</b><span>${T('六份工作都找到最適合的細胞！', 'Every job has its perfect cell!')}</span></div>` : ''}
        <fieldset class="cands" ${st === 'test' ? 'disabled' : ''}><legend>${T(`派誰去「${L(JOB[j].name)}」？`, `Who should do “${L(JOB[j].name)}”?`)}</legend>
          <div class="row">${M.CELLS.map((c) => `<button type="button" data-cell="${c}" class="${jb.cell === c && st === 'no' ? 'wrong' : jb.cell === c && st === 'ok' ? 'right' : ''}"><span class="big">${CELL[c].ico}</span>${L(CELL[c].name)}</button>`).join('')}</div></fieldset>
        <ul class="missions jobs" aria-label="${T('六份工作', 'Six jobs')}">${M.JOBS.map((x, i) => `<li class="${hired.includes(x.id) ? 'done' : ''}${i === jb.job ? ' cur' : ''}"><button type="button" data-job="${i}" ${st === 'test' ? 'disabled' : ''}>${JOB[x.id].ico} ${L(JOB[x.id].name)}${hired.includes(x.id) ? `<em>${CELL[x.need].ico} ${L(CELL[x.need].name)}</em>` : ''}</button></li>`).join('')}</ul>
        ${all ? `<button class="ghost" id="resetjobs" type="button">⟲ ${T('重新面試一次', 'Interview again')}</button>` : ''}`;
      panel.querySelectorAll('[data-cell]').forEach((b) => { b.onclick = () => tryCell(b.dataset.cell); });
      panel.querySelectorAll('[data-job]').forEach((b) => { b.onclick = () => pickJob(+b.dataset.job); });
      $('#nextjob')?.addEventListener('click', () => { const n = M.JOBS.findIndex((x) => !hired.includes(x.id)); pickJob(n < 0 ? (jb.job + 1) % M.JOBS.length : n); });
      $('#again')?.addEventListener('click', () => { jb.stage = 'pick'; jb.cell = null; renderPanel(); });
      $('#resetjobs')?.addEventListener('click', () => { hired = []; save('kidsci-cellfactory-jobs', hired); pickJob(0); });
      canvas?.setAttribute('aria-label', T(`細胞職業介紹所：${L(JOB[j].name)}。${st === 'test' ? `${L(CELL[jb.cell].name)}面試中。` : ''}已錄取 ${hired.length} / 6。`, `Cell job fair: ${L(JOB[j].name)}. ${st === 'test' ? `${L(CELL[jb.cell].name)} is being interviewed. ` : ''}${hired.length} / 6 hired.`));
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let liveKey = '';
  function renderLive() {
    if (tab !== 'factory' || !$('#talk')) return;
    const s = fx.s, talk = factoryTalk(), key = `${talk}|${fx.stage}`;
    if (key === liveKey) return; liveKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`細胞工廠：${L(LEVEL_TEXT[lvNow().id].name)}。電力 ${Math.floor(s.atp)}／${M.ATP_MAX}，完成訂單 ${s.shipped}／${lvNow().orders.length}，垃圾 ${M.trashCount(s)} 個。`, `Cell factory: ${L(LEVEL_TEXT[lvNow().id].name)}. Power ${Math.floor(s.atp)} of ${M.ATP_MAX}, ${s.shipped} of ${lvNow().orders.length} orders done, ${M.trashCount(s)} rubbish.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (fx.stage === 'play') resetRun();
    if (jb.stage === 'test') { jb.stage = 'pick'; jb.cell = null; }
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('身體裡的微觀宇宙', 'The tiny universe inside you')}</p>
          <h1>${T('<em>細胞工廠</em>大亨', '<em>Cell factory</em> tycoon')}</h1>
          <p class="sub">${T('你的身體有幾十兆個細胞，每一個都是忙碌的奈米工廠。接訂單、顧電力、倒垃圾，讓工廠不停工！', 'Your body has tens of trillions of cells, and each one is a busy nano-factory. Take orders, keep the power on and take out the rubbish!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="factory" aria-selected="${tab === 'factory'}"><span class="n">1</span><span class="t">🏭 ${T('細胞工廠大亨', 'Cell factory tycoon')}<small>${T('照生產線把貨送出去', 'Ship orders down the line')}</small></span></button>
          <button type="button" role="tab" data-tab="jobs" aria-selected="${tab === 'jobs'}"><span class="n">2</span><span class="t">🧑‍💼 ${T('細胞找工作', 'Cell job fair')}<small>${T('形狀配合工作', 'Shape fits the job')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('細胞', 'Cell')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('細胞工廠的三個祕密', 'Three secrets of the cell factory')}</h2>
          <div class="steps">
            <article><div class="ico">🧬</div><h3>${T('2 公尺的設計圖', 'A 2-metre blueprint')}</h3><p>${T('每個細胞核裡的 DNA 拉直大約有 2 公尺長，摺成 46 條染色體。設計圖太重要了，不能帶出去，細胞核只抄一份「影本」交給核糖體。', 'The DNA in each nucleus would be about 2 metres long stretched out, folded into 46 chromosomes. The blueprint is too precious to leave, so the nucleus sends only a copy to the ribosomes.')}</p></article>
            <article><div class="ico">⚡</div><h3>${T('發電廠以前是細菌', 'The power plant was once a bacterium')}</h3><p>${T('粒線體把養分變成 ATP，細胞裡的工作都靠它。粒線體有自己的 DNA，科學家認為它很久以前是住進細胞的細菌。驅動蛋白送貨時，每走一步（大約 8 奈米）就用掉 1 個 ATP。', 'Mitochondria turn food into ATP, which powers the cell’s work. They have their own DNA, and scientists think they were once bacteria that moved into a cell. When kinesin carries cargo, each step (about 8 nanometres) uses 1 ATP.')}</p></article>
            <article><div class="ico">♻️</div><h3>${T('餓了就吃自己', 'Hungry? Eat yourself!')}</h3><p>${T('細胞會把壞掉的零件包起來，交給溶體拆開再利用，叫做「細胞自噬」。餓肚子時特別多。大隅良典發現它的祕密，得到 2016 年諾貝爾獎。', 'A cell wraps up its broken parts and hands them to lysosomes to take apart and reuse. This is called autophagy, and it speeds up when you are hungry. Yoshinori Ohsumi uncovered how it works and won the 2016 Nobel Prize.')}</p></article>
          </div>
          <p class="more">${T('10 歲左右的小孩大約有 17 兆個細胞，大人大約 30 多兆個（2023 年的研究）。身體每天大約換掉 3,300 億個細胞，等於每秒大約 380 萬個新細胞，大多是血球和腸子的細胞。', 'A child of about 10 has roughly 17 trillion cells and an adult over 30 trillion (a 2023 study). The body replaces about 330 billion cells a day, roughly 3.8 million new cells every second, mostly blood and gut cells.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：人體從原子、細胞、組織、器官到系統，還有看穿身體的透視超能力。VIP 的 C.16〈人體內的奈米探險〉也講了細胞工廠、粒線體和驅動蛋白！', 'This experiment game goes with this episode of Science Good Listen: the body from atoms to cells, tissues, organs and systems, plus the superpowers that let doctors see inside you. The VIP episode C.16, “A nano adventure inside the body”, explores the cell factory, mitochondria and kinesin too!')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的身體樂園島聽故事', 'Listen on Body Park Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/c16/">🎧 C.16 ${T('細胞工廠', 'The cell factory')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); liveKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => { e.preventDefault(); if (tab === 'factory') factoryDown(e); else jobsDown(e); };
    canvas.onpointermove = (e) => { if (tab === 'factory') factoryMove(e); else jobsMove(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { if (tab === 'factory') factoryUp(); else jobsUp(); };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：← → 選東西、數字鍵送到那一站
  const KEY_ST = { 1: 'nucleus', 2: 'ribosome', 3: 'er', 4: 'golgi', 5: 'membrane', 6: 'lyso' };
  window.addEventListener('keydown', (e) => {
    if (tab !== 'factory' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (fx.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); return; }
    if (fx.stage !== 'play' || fx.demo || !onBody) return;
    const list = fx.s.items.filter((x) => pos.has(x.id));
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === ' ') {
      if (!list.length) return; e.preventDefault();
      const i = list.findIndex((x) => x.id === fx.sel), d = e.key === 'ArrowLeft' ? -1 : 1;
      fx.sel = list[(i + d + list.length) % list.length].id; pop(820, 0.05); renderLive();
    } else if (fx.sel && (KEY_ST[e.key] || e.key === '7')) {
      e.preventDefault();
      const st = e.key === '7' ? (M.MITOS.find((m) => M.healthy(fx.s, m)) || 'm0') : KEY_ST[e.key];
      carryTo(fx.sel, st);
    } else if (e.key === 'Escape') fx.sel = null;
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'factory') { stepManualHand(dt); stepFactory(dt); drawFactory(); } else { stepJobs(dt); drawJobs(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { fx.lv = unlockedLevel(); fx.s = M.create(fx.lv); }
  { const n = M.JOBS.findIndex((x) => !hired.includes(x.id)); if (n > 0) jb.job = n; }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__cellfactory = { fx, jb, M, pos, ST, startRun, retry, demo, deliver, carryTo, selectLevel, setTab, pickJob, tryCell, hints, play(i, speed = 1) { if (i !== undefined) { fx.lv = i; } resetRun(); fx.auto = true; fx.speed = speed; startRun(); }, get cards() { return cards; }, get stars() { return stars; }, get hired() { return hired; }, get cam() { return cam; } };
})();
