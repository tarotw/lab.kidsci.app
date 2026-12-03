'use strict';
// 當一隻雷克斯暴龍——埋伏狩獵（暴龍狩獵），再當恐龍末日偵探（找線索、躲過撞擊冬天）。規則和數字來自 rexhunt-model.js。
(() => {
  const C = window.CONFIG, M = window.RexhuntModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：暴龍狩獵 ----------
  const LEVEL_TEXT = {
    graze: { ico: '🌿', name: ['低頭時才前進', 'Move while heads are down'], short: ['吃草的鴨嘴龍', 'Grazing herd'] },
    wind: { ico: '💨', name: ['繞到下風處', 'Get downwind'], short: ['有風', 'Windy'] },
    trike: { ico: '🌲', name: ['森林裡的三角龍', 'Triceratops in the forest'], short: ['三角龍', 'Triceratops'] },
    pack: { ico: '🤝', name: ['猶他州的暴龍家族', 'Utah tyrannosaurs'], short: ['家族狩獵', 'Family hunt'] },
  };
  const READY = {
    graze: ['你是一隻肚子餓的雷克斯暴龍！<b>點地面</b>，暴龍就走過去。埃德蒙頓龍<b>低頭吃草時前進</b>，<b>抬頭看 👀 的時候站住不動</b>。嘴巴前面的撲咬範圍<b>變綠色</b>，就按 <b>🦷 撲咬！</b>', 'You are a hungry T. rex! <b>Tap the ground</b> and T. rex walks there. <b>Move while</b> the Edmontosaurus have their heads down, and <b>freeze when they look up 👀</b>. When the bite zone in front of your jaws <b>turns green</b>, press <b>🦷 Lunge!</b>'],
    wind: ['今天有<b>風</b>！你身上的<b>氣味</b>（粉紅色）會順著風飄過去，被聞到牠們就跑了。<b>繞一大圈到下風處</b>，從風吹來的那一邊靠近。', 'It is <b>windy</b> today! Your <b>scent</b> (pink) drifts with the wind, and if they smell you they run. <b>Circle round to the downwind side</b> and come in from where the wind is blowing from.'],
    trike: ['森林裡藏著一隻<b>三角龍</b>，看不到牠！跟著<b>綠色的味道</b>往上風走，聽 <b>👂 低沉的腳步聲</b>。牠的<b>角很危險</b>，要從<b>側面或後面</b>咬。', 'A <b>Triceratops</b> is hiding in the forest where you cannot see it! Follow the <b>green scent</b> upwind and listen for <b>👂 deep footsteps</b>. Its <b>horns are dangerous</b>, so bite from the <b>side or behind</b>.'],
    pack: ['真的化石故事：猶他州找到一群<b>不同年紀的暴龍親戚</b>埋在一起。這一關要<b>抓 3 隻</b>！每一回合：先躲進獵物<b>下風處的樹叢</b>，再按 <b>📣 方向</b>，叫年輕暴龍把獵物<b>往你這邊趕</b>，跑進撲咬範圍再撲。<b>每抓到一隻，風向就會變！</b>', 'A real fossil story: in Utah a group of <b>tyrannosaur relatives of different ages</b> was found buried together. This time catch <b>3</b>! Each round: hide in a <b>bush downwind</b> of the herd, then press a <b>📣 direction</b> so the young one drives the herd <b>towards you</b>, and lunge when they run into your bite zone. <b>The wind changes after every catch!</b>'],
  };
  const FAIL = {
    seen: ['<b>被看到了！</b>埃德蒙頓龍抬頭看的時候，你還在動。', '<b>Spotted!</b> You were still moving when the Edmontosaurus looked up.'],
    smelled: ['<b>被聞到了！</b>風把你的氣味吹到牠們那裡了。', '<b>They smelled you!</b> The wind carried your scent straight to them.'],
    heard: ['<b>腳步太大聲！</b>好幾公噸的暴龍走太快，咚、咚、咚，獵物聽到就跑了。', '<b>Too loud!</b> A T. rex weighing several tonnes stomping fast goes thud, thud, thud, and the prey heard it.'],
    fell: ['<b>摔倒了！</b>暴龍太重，速度超過紅線，腳骨受不了。牠是快走者，不是短跑選手！', '<b>It fell over!</b> T. rex is too heavy: past the red line its leg bones cannot take it. It was a fast walker, not a sprinter!'],
    miss: ['<b>撲空了！</b>太遠了，咬到的只有空氣。', '<b>Missed!</b> Too far away, all you bit was air.'],
    early: ['<b>太早撲出去了！</b>獵物還沒跑到面前。', '<b>Too early!</b> The prey had not reached you yet.'],
    late: ['<b>錯過了！</b>獵物已經跑過去了。', '<b>Too late!</b> The prey had already run past.'],
    horn: ['<b>被三角龍的角頂飛了！</b>牠正對著你，兩支長角像長矛一樣。', '<b>Tossed by the Triceratops!</b> It was facing you, and its two long horns are like spears.'],
    time: ['<b>天黑了，還沒抓到……</b>肚子好餓。', '<b>Night fell and nothing caught…</b> So hungry.'],
    away: ['<b>趕錯方向了！</b>年輕暴龍把埃德蒙頓龍趕到另一邊，牠們一溜煙跑掉了。', '<b>Wrong way!</b> The young one drove the Edmontosaurus off the other way, and they got clean away.'],
  };
  const FIX = {
    seen: ['改進：看到 <b>❗</b> 就先停，牠們<b>低頭吃草</b>時再走。', 'Fix: stop as soon as you see <b>❗</b>, and only move while they <b>graze with heads down</b>.'],
    smelled: ['改進：看粉紅色的氣味往哪裡飄，<b>繞到另一邊</b>，讓風從獵物吹向你。', 'Fix: watch where the pink scent drifts and <b>go round the other side</b>, so the wind blows from the prey to you.'],
    heard: ['改進：靠近的時候<b>不要加速</b>，慢慢走就很安靜。', 'Fix: <b>do not speed up</b> when you are close. Walking slowly is quiet.'],
    fell: ['改進：<b>加速一下就放開</b>，速度表不要到紅色。', 'Fix: <b>speed up briefly, then let go</b>. Keep the speed meter out of the red.'],
    miss: ['改進：等嘴巴前面的<b>撲咬範圍變綠色</b>再按。', 'Fix: wait until the <b>bite zone</b> in front of your jaws <b>turns green</b>.'],
    early: ['改進：等埃德蒙頓龍跑進<b>綠色的撲咬範圍</b>再撲。', 'Fix: wait until an Edmontosaurus runs into the <b>green bite zone</b>.'],
    late: ['改進：撲咬範圍一<b>變綠就馬上撲</b>！', 'Fix: lunge <b>the moment the bite zone turns green</b>!'],
    horn: ['改進：從<b>側面或後面</b>靠近，等牠的頭<b>轉開</b>再咬。', 'Fix: come from the <b>side or behind</b> and bite when its head is <b>turned away</b>.'],
    time: ['改進：路上可以<b>按一下加速</b>省時間，但不要到紅色。', 'Fix: <b>speed up briefly</b> on the way to save time, but stay out of the red.'],
    away: ['改進：看清楚你躲在獵物的<b>哪一邊</b>，📣 選<b>指向你</b>的方向，年輕暴龍會從另一邊把牠們趕過來。', 'Fix: check <b>which side</b> of the herd you are on and pick the 📣 arrow <b>pointing at you</b>; the young one comes round the far side and drives them your way.'],
  };
  const CAUGHT = {
    graze: ['<b>抓到了！</b>真的有一隻鴨嘴龍的尾巴骨頭裡卡著一顆暴龍牙齒，骨頭還長好了——那一次牠逃掉了！這證明暴龍會抓活的獵物。', '<b>Caught one!</b> A real duck-billed dinosaur tail bone has a T. rex tooth stuck in it, and the bone healed: that time it got away! It shows T. rex hunted live prey.'],
    wind: ['<b>下風處偷襲成功！</b>科學家比較頭骨裡管嗅覺的「嗅球」，暴龍是吃肉恐龍裡鼻子最靈的。', '<b>A downwind ambush!</b> Comparing the smell centres (olfactory bulbs) inside skulls, scientists found T. rex had the best nose of all meat-eating dinosaurs.'],
    trike: ['<b>從側面咬中了！</b>電腦估計暴龍咬下去有 3 萬多牛頓，像 3 公噸多的東西壓下去，連骨頭都咬得碎。一塊三角龍骨盆上找到 58 個暴龍咬痕！', '<b>A bite from the side!</b> Computers estimate a T. rex bite at over 30,000 newtons, like more than 3 tonnes pressing down, enough to crush bone. One Triceratops hip bone has 58 T. rex bite marks!'],
    pack: ['<b>家族狩獵成功！</b>年輕的腿細長、跑得快，負責趕；成年的又大又有力，負責埋伏。這是科學家從猶他州化石提出的一種可能。', '<b>A family hunt!</b> The young one, with slim legs and speed, does the chasing; the big adult does the ambush. That is one idea scientists have suggested from the Utah fossils.'],
  };
  const REC = {
    tooth: { ico: '🦷', name: ['尾巴裡的暴龍牙', 'A T. rex tooth in a tail'], text: ['美國南達科他州找到一隻鴨嘴龍（很可能是埃德蒙頓龍）的尾巴骨頭，裡面卡著一顆暴龍牙齒，四周的骨頭長回來了：牠被咬以後逃掉，又活了一段時間。暴龍會獵活的動物！', 'In South Dakota, USA, a duck-billed dinosaur tail bone (probably Edmontosaurus) was found with a T. rex tooth stuck inside, and the bone had grown back around it: it escaped and lived on. T. rex hunted living animals!'], how: ['過第 1 關', 'Clear level 1'] },
    nose: { ico: '👃', name: ['最靈的鼻子', 'The best nose'], text: ['科學家比較吃肉恐龍頭骨裡「嗅球」的大小，暴龍的最大，是吃肉恐龍裡鼻子最靈的，可以跟著氣味找獵物。', 'Comparing the size of the olfactory bulbs inside meat-eating dinosaur skulls, scientists found T. rex had the largest: the best nose of them all, good for tracking prey by smell.'], how: ['過第 2 關', 'Clear level 2'] },
    fall: { ico: '💫', name: ['暴龍不會跑', 'T. rex could not run'], text: ['電腦模型算出：這麼重的暴龍要是用跑的，腳骨會受不了，所以牠是走得很快，不是用跑的。你也摔過一次了！', 'A computer model worked out that if a T. rex this heavy ran, its leg bones could not take the strain, so it walked fast instead of running. You fell over once too!'], how: ['摔倒一次', 'Fall over once'] },
    trike: { ico: '🦴', name: ['58 個咬痕', '58 bite marks'], text: ['一塊三角龍骨盆上有 58 個確定的暴龍咬痕，最深大約 3.7 公分，好像被咬了一口又一口。', 'A Triceratops hip bone has 58 definite T. rex bite marks, the deepest about 3.7 cm, as if it was bitten again and again.'], how: ['過第 3 關', 'Clear level 3'] },
    pack: { ico: '👪', name: ['猶他州的暴龍家族', 'A tyrannosaur family in Utah'], text: ['猶他州南部同一個地方找到四、五隻不同年紀的畸殺龍（暴龍的親戚），大約 7500 萬年前。科學家推測暴龍家族可能一起生活、一起打獵，還在研究中。', 'In southern Utah, four or five Teratophoneus (relatives of T. rex) of different ages were found together, about 75 million years old. Scientists think tyrannosaur families may have lived and hunted together; the research goes on.'], how: ['過第 4 關', 'Clear level 4'] },
  };

  // ---------- 文字：恐龍末日偵探 ----------
  const CLUE = {
    bones: { ico: '🦴', name: ['恐龍化石只在線下面', 'Dinosaur fossils stop at the line'], text: ['往下挖到處是恐龍骨頭，可是過了一條薄薄的線，上面再也找不到大恐龍的化石。那條線就是 6600 萬年前。', 'Dig down and there are dinosaur bones everywhere, but above one thin line there are no more big dinosaur fossils. That line is 66 million years ago.'] },
    clay: { ico: '✨', name: ['那層薄薄的黏土', 'The thin clay layer'], text: ['這層黏土裡有很多「銥」——地球表面很少、小行星裡比較多的金屬，還有撞擊噴出來的小玻璃珠。兇手之一：大約 10 公里寬的小行星，撞在墨西哥的猶加敦半島，撞出超過 180 公里寬的大坑！', 'This clay is full of iridium, a metal rare on Earth’s surface but more common in asteroids, plus tiny glass beads thrown out by the impact. Suspect one: an asteroid about 10 km wide that hit the Yucatán Peninsula in Mexico and left a crater more than 180 km across!'] },
    lava: { ico: '🌋', name: ['一層又一層的熔岩', 'Lava, layer upon layer'], text: ['印度的德干火山在撞擊前幾十萬年就開始噴發，熔岩一層一層疊起來，噴出的氣體讓氣候變來變去。地球在撞擊之前就已經「生病」了。', 'The Deccan volcanoes in India began erupting a few hundred thousand years before the impact, piling up lava layer on layer, and their gases made the climate swing about. Earth was already “sick” before the impact.'] },
    fish: { ico: '🐟', name: ['塔尼斯的魚', 'The fish of Tanis'], text: ['美國北達科他州的塔尼斯，魚鰓裡卡著撞擊噴出的小玻璃珠——牠們在撞擊後不久就被埋起來了。魚骨頭的生長紋顯示，那時候是北半球的<b>春天</b>，很多動物正在生寶寶。', 'At Tanis in North Dakota, USA, fish have impact glass beads stuck in their gills: they were buried soon after the impact. Growth lines in their bones show it was <b>spring</b> in the north, when many animals were having babies.'] },
  };
  const REFUGE = {
    river: { ico: '🏞️', name: ['河邊', 'River bank'], text: ['河裡有落葉和死掉的東西，小生物還能吃。', 'Fallen leaves and dead matter in the river still feed small creatures.'] },
    burrow: { ico: '🕳️', name: ['地洞', 'Burrow'], text: ['躲在地下比較不怕熱和冷，還能吃蟲和根。', 'Underground it is less hot and cold, with insects and roots to eat.'] },
    seeds: { ico: '🌰', name: ['種子堆', 'Seed patch'], text: ['土裡有很多硬硬的種子，放很久也不會壞。', 'The soil is full of hard seeds that keep for a long time.'] },
    forest: { ico: '🌲', name: ['森林', 'Forest'], text: ['樹會慢慢枯死，長不出新葉子。', 'The trees slowly die and grow no new leaves.'] },
    plain: { ico: '🏜️', name: ['平原', 'Open plain'], text: ['空曠又冷，什麼都長不出來。', 'Open and cold, and nothing grows.'] },
  };
  const ANIMAL = {
    rex: { ico: '🦖', name: ['暴龍', 'T. rex'], no: ['獵物一隻一隻餓死了，這麼大的身體每天要吃很多肉，躲在哪裡都撐不下去。', 'Its prey starved one by one, and such a huge body needs lots of meat every day. Nowhere was safe.'] },
    edmo: { ico: '🦕', name: ['埃德蒙頓龍', 'Edmontosaurus'], no: ['身體又大，每天要吃一大堆新鮮的葉子。植物不長了，躲到哪裡都沒得吃。', 'A big body that needs piles of fresh leaves every day. With plants not growing, there was nothing to eat anywhere.'] },
    toothbird: { ico: '🐦', tooth: true, name: ['有牙齒的鳥', 'Toothed bird'], no: ['那時候很多鳥嘴裡有牙齒，大多吃蟲和小動物。蟲和小動物變少了，這些有牙齒的鳥全都滅絕了。', 'Back then many birds had teeth and mostly ate insects and small animals. When those ran short, all the toothed birds died out.'] },
    seedbird: { ico: '🐓', name: ['沒牙齒、吃種子的鳥', 'Toothless seed-eating bird'], ok: ['尖尖的嘴沒有牙齒，可以吃硬硬的種子，種子在土裡放很久也不會壞。今天的鳥都是活下來的恐龍！', 'A toothless beak cracks hard seeds, which keep in the soil for a long time. Today’s birds are the dinosaurs that survived!'], wrong: ['這裡找不到種子……牠要去有種子的地方。', 'No seeds here… it needs somewhere with seeds.'] },
    croc: { ico: '🐊', name: ['鱷魚', 'Crocodile'], ok: ['鱷魚不用自己產生體熱，吃得很少，很久不吃也撐得住；待在河裡還找得到東西吃。', 'A crocodile does not make its own body heat, so it eats little and can go a long time without food, and the river still has food in it.'], wrong: ['離開了水，又冷又沒東西吃。鱷魚要待在水邊。', 'Away from water it was cold with nothing to eat. A crocodile belongs by the water.'] },
    turtle: { ico: '🐢', name: ['烏龜', 'Turtle'], ok: ['烏龜也吃得少。河裡靠落葉和死掉的東西撐住的小食物鏈，讓牠有東西吃。', 'Turtles eat little too. The river’s small food chain, kept going by fallen leaves and dead matter, fed it.'], wrong: ['烏龜要回到水裡才有東西吃。', 'A turtle needs to be back in the water to find food.'] },
    mammal: { ico: '🐭', name: ['小哺乳類', 'Small mammal'], ok: ['身體小、吃得少，躲在地洞裡不怕外面的熱和冷，還能吃蟲、根和種子。後來哺乳動物越來越多，才有了今天的我們！', 'Small and needing little food, it sheltered from the heat and cold in its burrow and ate insects, roots and seeds. Later mammals spread everywhere, which led to us!'], wrong: ['外面太冷了，小哺乳類要躲進地洞。', 'It was too cold out in the open. A small mammal needs a burrow.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-rexhunt-records', []).filter((k) => REC[k]);
  let best = load('kidsci-rexhunt-stars', {}); if (typeof best !== 'object' || !best) best = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] > 0);
  let dsave = load('kidsci-rexhunt-doom', {}); if (typeof dsave !== 'object' || !dsave) dsave = {};
  dsave.clues = Array.isArray(dsave.clues) ? dsave.clues.filter((c) => CLUE[c]) : [];
  dsave.seen = typeof dsave.seen === 'object' && dsave.seen ? dsave.seen : {};
  const hunt = { lv: 0, s: M.start(0), stage: 'ready', go: false, tx: 0, ty: 0, drag: false, sprintBtn: false, sprintKey: false, keys: { x: 0, y: 0 }, biteReq: false, callReq: false, tries: 1, fails: 0, demo: false, pilot: null, auto: false, endT: 0, fresh: null, showRec: null, acc: 0, stepPh: 0, prevLook: 0, ring: 0 };
  const hints = {};
  const doom = { phase: 'clues', last: null, sel: 'rex', place: {}, t: 0, month: 0, fast: false, outcome: {}, fresh: [] };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared().length ? Math.max(...cleared()) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); hunt.fresh = id; save('kidsci-rexhunt-records', records);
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
  const VIEW = { hunt: { x0: -520, x1: 520, y0: -336, y1: 330 }, doom: { x0: -505, x1: 505, y0: -318, y1: 322 } };
  const view = { ...VIEW.hunt };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  /** 畫面比較直（手機）的時候，草原只看一部分，鏡頭跟著暴龍。 */
  function viewTarget() {
    const v = VIEW[tab];
    if (tab !== 'hunt' || !hunt || cw / ch >= 1.3) return v;
    const h = v.y1 - v.y0, w = Math.max(600, h * (cw / ch)), r = hunt.s.rex;
    const live = hunt.s.prey.filter((p) => p.state !== 'caught' && Math.hypot(p.x - r.x, p.y - r.y) < 520);
    const fx = live.length ? live.reduce((t, p) => t + p.x, 0) / live.length : r.x;
    const cx = clamp(mix(r.x, fx, 0.3), v.x0 + w / 2, v.x1 - w / 2);
    return { x0: cx - w / 2, x1: cx + w / 2, y0: v.y0, y1: v.y1 };
  }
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
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)', pad = 8 } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? pad : align === 'right' ? w + pad : w / 2 + pad, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  /** 表情符號圖示：大小跟著畫面縮放，但不會小於 minPx。 */
  function glyph(text, x, y, size, minPx = 18, alpha = 1) {
    screen();
    ctx.globalAlpha = alpha; ctx.font = `${Math.max(minPx, size * cam.s)}px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(text, sx(x), sy(y)); ctx.globalAlpha = 1;
    world();
  }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.top = `${clamp(sy(y), 70, ch - 40)}px`;
    box.append(el);
    const half = Math.min(cw / 2, el.offsetWidth / 2 + 8);
    el.style.left = `${clamp(sx(x), half, cw - half)}px`;
    setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：氣味、塵土、彩帶、碎屑 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 700) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 14; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 200 * dt;
      else if (p.kind === 'ash') { p.vx += Math.sin(time * 2 + p.rot) * 6 * dt; }
    }
  }
  function drawParts(kinds) {
    for (const p of parts) {
      if (kinds && !kinds.includes(p.kind)) continue;
      const a = p.life / p.max;
      if (p.kind === 'scent' || p.kind === 'pscent') { const f = Math.min(1, (1 - a) * 6) * a; ctx.fillStyle = p.kind === 'scent' ? `rgba(255,120,190,${0.42 * f})` : `rgba(150,255,160,${0.32 * f})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.6 - a * 0.6), 0, 7); ctx.fill(); }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '196,170,120'},${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'ash') { ctx.fillStyle = `rgba(${p.col || '200,196,190'},${Math.min(1, a * 3) * 0.8})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function dustBurst(x, y, n = 26, col) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(30, 150); puff(x + rnd(-20, 20), y + rnd(-14, 14), Math.cos(a) * v, Math.sin(a) * v, 'dust', rnd(8, 16), rnd(0.6, 1.4), col); } }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 20; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7)); }
  }

  // ---------- 從上面往下看的恐龍 ----------
  // 每隻都朝 +x 方向畫，畫之前先旋轉
  function foot(x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 13 * s, 7 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(30,22,12,.6)'; for (const d of [-4, 0, 4]) { ctx.beginPath(); ctx.arc(x + 13 * s, y + d * s, 2 * s, 0, 7); ctx.fill(); } }
  /** 暴龍：s 大小、ph 走路的腳步、lunge 0–1 頭往前伸、open 嘴巴張開、col 顏色 */
  function drawRex(x, y, a, { s = 1, ph = 0, lunge = 0, open = 0, col = ['#7b6b3a', '#5a4d27', '#a8945a'], sway = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(10,20,6,.22)'; ctx.beginPath(); ctx.ellipse(-8, 8, 92, 34, 0, 0, 7); ctx.fill();
    const st = Math.sin(ph) * 12;
    foot(4 + st, -26, 1, col[1]); foot(4 - st, 26, 1, col[1]);
    // 尾巴
    ctx.fillStyle = col[0]; ctx.beginPath(); ctx.moveTo(-14, -20); ctx.quadraticCurveTo(-64, -14 + sway * 0.5, -104, sway); ctx.quadraticCurveTo(-64, 14 + sway * 0.5, -14, 20); ctx.closePath(); ctx.fill();
    // 身體和背上的花紋
    ctx.beginPath(); ctx.ellipse(0, 0, 42, 26, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = col[1]; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const k of [-30, -16, -2, 12]) { ctx.beginPath(); ctx.moveTo(k, -15); ctx.quadraticCurveTo(k + 5, 0, k, 15); ctx.stroke(); }
    for (const k of [-56, -76]) { ctx.beginPath(); ctx.moveTo(k, -9 + sway * 0.3); ctx.lineTo(k, 9 + sway * 0.3); ctx.stroke(); }
    // 小短手
    ctx.fillStyle = col[2]; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(28, d * 23, 7, 3.4, d * 0.5, 0, 7); ctx.fill(); }
    // 脖子和頭
    const hx = 58 + lunge * 34;
    ctx.fillStyle = col[0]; ctx.beginPath(); ctx.ellipse(32 + lunge * 14, 0, 18 + lunge * 8, 15, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx, 0, 27, 18, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.roundRect(hx, -12, 28, 24, 10); ctx.fill();
    if (open > 0) { // 張開的嘴：從上面看得到上下顎分開
      ctx.fillStyle = '#7a1f22'; ctx.beginPath(); ctx.ellipse(hx + 22, 0, 14 * open + 4, 9 * open + 2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff6e0'; for (let k = 0; k < 5; k++) { const yy = -8 + k * 4; ctx.beginPath(); ctx.moveTo(hx + 30 + open * 8, yy); ctx.lineTo(hx + 36 + open * 10, yy + 2); ctx.lineTo(hx + 30 + open * 8, yy + 4); ctx.fill(); }
    }
    ctx.fillStyle = col[2]; ctx.beginPath(); ctx.ellipse(hx - 4, 0, 13, 8, 0, 0, 7); ctx.fill();
    // 兩隻眼睛朝前（暴龍的雙眼視覺）
    for (const d of [-1, 1]) { ctx.fillStyle = '#fff8d8'; ctx.beginPath(); ctx.ellipse(hx + 2, d * 10, 6.5, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#20170a'; ctx.beginPath(); ctx.arc(hx + 5, d * 9.5, 3, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + 6, d * 9, 1.1, 0, 7); ctx.fill(); }
    ctx.fillStyle = col[1]; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + 26, d * 5, 2.2, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawEdmo(p, look, k) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
    const run = p.state === 'flee' || p.state === 'drive', ph = time * (run ? 16 : 2) + k, st = Math.sin(ph) * (run ? 12 : 2);
    ctx.fillStyle = 'rgba(10,20,6,.22)'; ctx.beginPath(); ctx.ellipse(-6, 7, 80, 28, 0, 0, 7); ctx.fill();
    foot(st, -21, 0.85, '#5d6638'); foot(-st, 21, 0.85, '#5d6638');
    ctx.fillStyle = '#8f9a58'; ctx.beginPath(); ctx.moveTo(-12, -16); ctx.quadraticCurveTo(-56, -10, -88, Math.sin(time * 2 + k) * 4); ctx.quadraticCurveTo(-56, 10, -12, 16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 38, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b7bf7c'; ctx.beginPath(); ctx.ellipse(-4, 0, 26, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6f7a40'; for (const x of [-22, -8, 6, 20]) { ctx.beginPath(); ctx.arc(x, -13, 3, 0, 7); ctx.arc(x, 13, 3, 0, 7); ctx.fill(); }
    // 頭：低頭吃草時伸得長長的，抬頭看的時候縮回來（從上面看比較短）
    const reach = look ? 0 : 1, hx = 44 + reach * 16;
    ctx.fillStyle = '#8f9a58'; ctx.beginPath(); ctx.ellipse(30 + reach * 8, 0, 14 + reach * 6, 10, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx, 0, 15, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9b77a'; ctx.beginPath(); ctx.roundRect(hx + 6, -9, 20, 18, 8); ctx.fill();   // 鴨嘴
    for (const d of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx - 2, d * 8, 3.6, 0, 7); ctx.fill(); ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(hx - 2 + (look ? 0 : 1), d * 8.6, 1.8, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawTrike(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
    ctx.fillStyle = 'rgba(10,20,6,.24)'; ctx.beginPath(); ctx.ellipse(-4, 8, 82, 34, 0, 0, 7); ctx.fill();
    const st = Math.sin(time * 2) * 2;
    for (const [x, y] of [[18, -27], [18, 27], [-24, -27], [-24, 27]]) foot(x + (y > 0 ? st : -st), y, 0.9, '#4f5b49');
    ctx.fillStyle = '#76866a'; ctx.beginPath(); ctx.moveTo(-26, -16); ctx.quadraticCurveTo(-60, -8, -78, 0); ctx.quadraticCurveTo(-60, 8, -26, 16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-2, 0, 44, 28, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#65745a'; for (const x of [-28, -12, 4, 20]) { ctx.beginPath(); ctx.ellipse(x, 0, 5, 18, 0, 0, 7); ctx.fill(); }
    // 頸盾
    ctx.fillStyle = '#c8643a'; ctx.beginPath(); ctx.ellipse(38, 0, 16, 36, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f0a05a'; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(30 + Math.abs(k) * 2, k * 13, 3.6, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#86966f'; ctx.beginPath(); ctx.ellipse(58, 0, 19, 14, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(70, -8); ctx.quadraticCurveTo(88, 0, 70, 8); ctx.fill();
    // 三支角：兩支長長的眉角、一支短短的鼻角
    ctx.fillStyle = '#f1e6c8'; ctx.strokeStyle = '#8a7a52'; ctx.lineWidth = 1.2;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(58, d * 5); ctx.lineTo(104, d * 14); ctx.lineTo(60, d * 12); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(74, -3); ctx.lineTo(86, 0); ctx.lineTo(74, 3); ctx.fill();
    for (const d of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(56, d * 9, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(57, d * 9, 1.8, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  // ---------- 地面和裝飾（固定的亂數，不會每一格跳來跳去） ----------
  let seed = 7;
  const srnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const TUFTS = Array.from({ length: 90 }, () => ({ x: -520 + srnd() * 1040, y: -330 + srnd() * 660, s: 0.6 + srnd() * 0.8, k: srnd() }));
  const PATCHES = Array.from({ length: 14 }, () => ({ x: -520 + srnd() * 1040, y: -330 + srnd() * 660, r: 40 + srnd() * 80, k: srnd() }));
  function ground(lv) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    const pal = lv.id === 'pack' ? ['#c9a06a', '#b88c58'] : lv.id === 'trike' ? ['#6f9a4a', '#5a8a3e'] : ['#86b257', '#73a14a'];
    g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    for (const p of PATCHES) { ctx.fillStyle = lv.id === 'pack' ? `rgba(150,100,60,${0.15 + p.k * 0.12})` : `rgba(${p.k > 0.5 ? '60,110,40' : '160,170,90'},${0.16 + p.k * 0.1})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.6, p.k * 3, 0, 7); ctx.fill(); }
    for (const t of TUFTS) {
      if (lv.walls && (t.y < lv.walls[0] || t.y > lv.walls[1])) continue;
      ctx.strokeStyle = lv.id === 'pack' ? 'rgba(110,120,60,.7)' : t.k > 0.7 ? '#3f7a2e' : '#5f9a3c'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      if (t.k > 0.82) { // 蕨類
        ctx.fillStyle = '#3c7a34'; for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28 + t.k * 3; ctx.beginPath(); ctx.ellipse(t.x + Math.cos(a) * 9 * t.s, t.y + Math.sin(a) * 9 * t.s, 9 * t.s, 3.4 * t.s, a, 0, 7); ctx.fill(); }
      } else for (const d of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(t.x + d * t.s, t.y + 4); ctx.lineTo(t.x + d * 1.6 * t.s + Math.sin(time + t.k * 9) * 1.5, t.y - 8 * t.s); ctx.stroke(); }
    }
  }
  function walls(lv) {
    if (!lv.walls) return;
    for (const [y0, y1, d] of [[-400, lv.walls[0], -1], [lv.walls[1], 420, 1]]) {
      const edge = d < 0 ? y1 : y0;
      ctx.fillStyle = '#a4532f'; ctx.beginPath(); ctx.moveTo(-560, d < 0 ? -400 : 420);
      for (let x = -560; x <= 560; x += 40) ctx.lineTo(x, edge + d * (8 + 8 * Math.sin(x * 0.05)));
      ctx.lineTo(560, d < 0 ? -400 : 420); ctx.fill();
      ctx.strokeStyle = 'rgba(255,200,150,.35)'; ctx.lineWidth = 3;
      for (let k = 1; k < 5; k++) { ctx.beginPath(); for (let x = -560; x <= 560; x += 40) ctx.lineTo(x, edge + d * (18 + k * 26 + 5 * Math.sin(x * 0.03 + k))); ctx.stroke(); }
      ctx.fillStyle = 'rgba(60,20,10,.35)'; ctx.fillRect(-560, d < 0 ? edge - 6 : edge, 1120, 6);
    }
  }
  function bush(x, y, alpha) {
    ctx.globalAlpha = alpha;
    for (const [dx, dy, r, c] of [[-40, -30, 38, '#3f6f2a'], [30, -34, 34, '#4b7d31'], [-56, 24, 36, '#3a6826'], [40, 28, 40, '#467a2e'], [-6, -4, 44, '#52893a'], [70, -4, 26, '#3f6f2a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.12)'; for (const [dx, dy] of [[-20, -18], [20, -30], [-40, 18]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, 8, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function canopy(f, alpha) {
    const [x, y, r] = f;
    ctx.globalAlpha = alpha;
    const blobs = [[0, 0, 1], [-0.45, -0.35, 0.6], [0.45, -0.3, 0.62], [-0.5, 0.35, 0.58], [0.48, 0.38, 0.6], [0, 0.55, 0.5], [0, -0.58, 0.5]];
    for (const [dx, dy, k] of blobs) { ctx.fillStyle = '#2f5d2a'; ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * k * 0.62, 0, 7); ctx.fill(); }
    for (const [dx, dy, k] of blobs) { ctx.fillStyle = '#3f7a34'; ctx.beginPath(); ctx.arc(x + dx * r - 6, y + dy * r - 6, r * k * 0.48, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(190,240,150,.18)'; for (const [dx, dy, k] of blobs) { ctx.beginPath(); ctx.arc(x + dx * r - 12, y + dy * r - 12, r * k * 0.2, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  const underCanopy = (lv, p, pad = 0) => (lv.forest || []).some(([x, y, r]) => Math.hypot(p.x - x, p.y - y) < r * 0.95 + pad);

  // ---------- 玩法一：暴龍狩獵 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(hunt.lv);
  const REACH = M.HEAD + M.LUNGE_V * M.LUNGE_T + M.CONTACT * 0.55, CONE = 0.3;
  function resetHunt() {
    Object.assign(hunt, { s: M.start(hunt.lv), stage: 'ready', go: false, drag: false, sprintBtn: false, sprintKey: false, keys: { x: 0, y: 0 }, biteReq: false, callReq: false, demo: false, pilot: null, auto: false, endT: 0, acc: 0, prevLook: 0, ring: 0, fresh: null });
    hunt.tx = hunt.s.rex.x; hunt.ty = hunt.s.rex.y;
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hunt.stage === 'play' || !M.LEVELS[i]) return;
    ac(); hunt.lv = i; hunt.tries = 1; hunt.fails = 0; hunt.showRec = null; resetHunt(); pop(560, 0.1); renderPanel();
  }
  function startHunt(demo = false) {
    if (hunt.stage === 'play') return;
    ac(); if (hunt.stage !== 'ready') resetHunt();
    hunt.demo = !!demo; hunt.pilot = demo || hunt.auto ? M.makeAutopilot(hunt.lv) : null;
    hunt.stage = 'play'; hunt.showRec = null;
    tone('sine', 140, 70, 0.5, 0.22); burst('lowpass', 500, 90, 0.6, 0.25);
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (hunt.stage === 'play') return; hunt.tries++; resetHunt(); startHunt(); }
  function demo() { if (hunt.stage === 'play') return; resetHunt(); startHunt(true); }
  function bite() { if (hunt.stage !== 'play' || hunt.demo || hunt.s.rex.lunge > 0) return; ac(); hunt.biteReq = true; }
  function callTeen(dir = 'w') { if (hunt.stage !== 'play' || hunt.demo || hunt.s.called) return; ac(); hunt.callReq = dir; }
  function stopRex() { hunt.go = false; hunt.drag = false; }
  function aimAt(x, y) { hunt.tx = clamp(x, M.W.x0 + 20, M.W.x1 - 20); hunt.ty = clamp(y, M.W.y0 + 20, M.W.y1 - 20); hunt.go = true; }
  function finishHunt(r) {
    const lv = lvNow(); hunt.endT = 0; stopRoar(); hunt.sprintBtn = false; hunt.sprintKey = false; hunt.fresh = null;
    const s = hunt.s;
    if (r === 'ok') {
      hunt.stage = 'win';
      const p = s.prey[s.caught] || s.prey[0], h = M.headPos(s.rex, 20);
      confetti(h.x, h.y); dustBurst(p.x, p.y, 18);
      burst('highpass', 2400, 700, 0.12, 0.5); tone('square', 160, 70, 0.18, 0.22); setTimeout(() => { burst('highpass', 1800, 500, 0.1, 0.4); ding(); }, 140); setTimeout(() => ding(), 420);
      if (!reduce) shake = 0.35; try { navigator.vibrate?.([60, 40, 90]); } catch { /* 沒有震動也沒關係 */ }
      floatText(T('咔嚓！抓到了！', 'CRUNCH! Got it!'), h.x, h.y - 80);
      if (!hunt.demo) {
        const st = M.stars(s); if (!(best[hunt.lv] >= st)) { best[hunt.lv] = st; save('kidsci-rexhunt-stars', best); }
        hunt.lastStars = st;
        unlock({ graze: 'tooth', wind: 'nose', trike: 'trike', pack: 'pack' }[lv.id]);
      }
    } else {
      hunt.stage = 'fail'; hunt.fails++;
      if (!hunt.demo) { (hints[hunt.lv] = hints[hunt.lv] || {})[r] = true; }
      if (r === 'fell') { boom(0.5); dustBurst(s.rex.x, s.rex.y, 34); if (!reduce) shake = 0.5; if (!hunt.demo) unlock('fall'); floatText(T('砰！摔倒了', 'THUD! Down it goes'), s.rex.x, s.rex.y - 90); }
      else if (r === 'horn') { tone('square', 300, 900, 0.25, 0.16); boom(0.35); dustBurst(s.rex.x, s.rex.y, 20); if (!reduce) shake = 0.4; floatText(T('咚！被頂飛', 'BONK! Tossed'), s.rex.x, s.rex.y - 90); }
      else if (r === 'miss' || r === 'early' || r === 'late') { tone('sine', 420, 160, 0.4, 0.16); floatText(T('啊嗚～撲空', 'CHOMP… air'), s.rex.x, s.rex.y - 90); }
      else if (r === 'time') { tone('sine', 300, 120, 0.8, 0.14); }
      else if (r === 'away') { tone('triangle', 520, 200, 0.5, 0.14); floatText(T('咻～跑掉了', 'Whoosh… gone'), lv.herd[0], lv.herd[1] - 90); }
      else { tone('triangle', 520, 260, 0.35, 0.14); floatText({ seen: T('被看到了！', 'Spotted!'), smelled: T('被聞到了！', 'Smelled!'), heard: T('被聽到了！', 'Heard!') }[r] || '!', s.prey[0].x, s.prey[0].y - 70); }
    }
    renderPanel();
  }
  function huntInput() {
    if (hunt.pilot) return hunt.pilot(hunt.s) || {};
    const r = hunt.s.rex;
    if (hunt.keys.x || hunt.keys.y) { const d = Math.hypot(hunt.keys.x, hunt.keys.y); aimAt(r.x + (hunt.keys.x / d) * 140, r.y + (hunt.keys.y / d) * 140); }
    const inp = { go: hunt.go, tx: hunt.tx, ty: hunt.ty, sprint: hunt.sprintBtn || hunt.sprintKey, bite: hunt.biteReq, call: hunt.callReq };
    hunt.biteReq = false; hunt.callReq = false;
    return inp;
  }
  function stepHunt(dt) {
    stepParts(dt);
    const lv = lvNow();
    if (hunt.stage === 'play') {
      hunt.acc += dt;
      while (hunt.acc >= DT && hunt.stage === 'play') {
        hunt.acc -= DT;
        const before = hunt.s, inp = huntInput();
        hunt.s = M.step(before, inp, DT);
        if (inp.bite && !before.rex.lunge) { tone('sawtooth', 180, 60, 0.25, 0.16); burst('bandpass', 400, 120, 0.3, 0.3, 0, 1.2); }
        if (inp.call && hunt.s.called && !before.called) { tone('sawtooth', 220, 330, 0.35, 0.14); tone('sawtooth', 330, 220, 0.35, 0.12, 0.3); floatText(T('📣 去趕牠們！', '📣 Go chase them!'), lv.herd[0], lv.herd[1] - 120); }
        if (hunt.s.got > before.got && !hunt.s.result) {
          const p = hunt.s.prey[hunt.s.caught], h = M.headPos(hunt.s.rex, 20);
          confetti(h.x, h.y); dustBurst(p.x, p.y, 14); burst('highpass', 2400, 700, 0.12, 0.45); tone('square', 160, 70, 0.18, 0.2); setTimeout(() => ding(), 160);
          if (!reduce) shake = 0.25; try { navigator.vibrate?.(50); } catch { /* 沒有震動也沒關係 */ }
          floatText(T(`咔嚓！${hunt.s.got} / ${lv.need}`, `CRUNCH! ${hunt.s.got} / ${lv.need}`), h.x, h.y - 80);
          setTimeout(() => { if (hunt.stage === 'play') floatText(T('💨 風向變了！', '💨 The wind changed!'), 0, -200); }, 900);
          renderPanel();
        }
        if (hunt.s.result) { finishHunt(hunt.s.result); break; }
        if (!hunt.go && !hunt.pilot) { /* 站著 */ }
        if (hunt.go && Math.hypot(hunt.tx - hunt.s.rex.x, hunt.ty - hunt.s.rex.y) < 8 && !hunt.drag && !(hunt.keys.x || hunt.keys.y)) hunt.go = false;
      }
      const s = hunt.s, r = s.rex;
      hunt.stepPh += r.v * dt * 0.09;
      // 腳步聲：越快越大聲
      if (r.v > 20) { hunt.foot = (hunt.foot || 0) - dt * (r.v / 60); if (hunt.foot <= 0) { hunt.foot = 1; const loud = M.kmh(r.v) > M.LOUD_KMH; tone('sine', loud ? 70 : 90, 35, loud ? 0.3 : 0.16, loud ? 0.35 : 0.08); if (loud) puff(r.x - Math.cos(r.a) * 20, r.y - Math.sin(r.a) * 20, rnd(-20, 20), rnd(-20, 20), 'dust', 10, 0.6); } }
      if (M.kmh(r.v) > M.SAFE_KMH) setRoar(0.3, 220); else setRoar(0, 200, 0.2);
      // 抬頭的時候「嗯？」一聲
      const lk = M.lookState(s); if (lk === 2 && hunt.prevLook !== 2 && lv.look && lv.look.LOOK < lv.look.P) tone('triangle', 660, 720, 0.12, 0.06); hunt.prevLook = lk;
      // 氣味：暴龍的（粉紅色）順著風飄；獵物的（綠色）在有風的關卡也看得到
      if (M.windOf(s)) {
        const [wxv, wyv] = M.windOf(s), sp = 125;
        if (Math.random() < dt * 22) { const o = rnd(-1, 1); puff(r.x + wyv * o * 30, r.y - wxv * o * 30, wxv * sp + wyv * rnd(-1, 1) * sp * M.SMELL_K, wyv * sp - wxv * rnd(-1, 1) * sp * M.SMELL_K, 'scent', rnd(7, 12), M.SMELL_R / sp); }
        for (const p of s.prey) if (p.state !== 'caught' && Math.random() < dt * 9) puff(p.x, p.y, wxv * sp + wyv * rnd(-1, 1) * 30, wyv * sp - wxv * rnd(-1, 1) * 30, 'pscent', rnd(5, 8), 3.2);
      }
      // 三角龍低沉的腳步聲（暴龍的耳朵聽得到低頻）
      if (lv.id === 'trike') { hunt.ring -= dt; if (hunt.ring <= 0) { hunt.ring = 2.4; const p = s.prey[0], d = Math.hypot(p.x - r.x, p.y - r.y); tone('sine', 62, 34, 0.45, clamp(0.4 - d / 2400, 0.08, 0.35)); hunt.ringAt = time; } }
    } else if (hunt.stage === 'win' || hunt.stage === 'fail') {
      hunt.endT += dt;
      hunt.s = M.step(hunt.s, {}, dt);
    }
    updateHunt();
  }
  function drawHunt() {
    const lv = lvNow(), s = hunt.s, r = s.rex, look = M.lookState(s), hint = hints[hunt.lv] || {};
    ground(lv); walls(lv);
    // 風
    const wind = M.windOf(s);
    if (wind) {
      const [a, b] = wind; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (let i = 0; i < 18; i++) { const u = (((i * 0.137 + time * 0.16) % 1) + 1) % 1, v = ((i * 0.618) % 1) * 2 - 1; const along = mix(-560, 560, u), across = v * 330; const x = a * along + b * across, y = b * along - a * across; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + a * 22 - b * 5, y + b * 22 + a * 5, x + a * 44, y + b * 44); ctx.stroke(); }
    }
    // 隊長畫的路線（失敗兩次以後）
    if ((hunt.fails >= 2 || hunt.demo) && lv.demo.length) {
      ctx.setLineDash([3, 14]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,243,214,.75)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(lv.rex[0], lv.rex[1]); for (const [x, y] of lv.demo) ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    }
    // 被看到的範圍：抬頭的時候畫出來（失敗過一次就一直畫淡淡的）
    const herd = s.prey.filter((p) => p.state !== 'caught' && p.kind === 'edmo');
    if (herd.length && lv.look) {
      const cx = herd.reduce((t, p) => t + p.x, 0) / herd.length, cy = herd.reduce((t, p) => t + p.y, 0) / herd.length;
      const show = look === 2 ? 1 : hint.seen || look === 1 ? 0.45 : 0;
      if (show && herd.some((p) => p.state === 'graze' || p.state === 'drive')) for (const p of herd) { ctx.fillStyle = `rgba(255,80,60,${0.05 * show})`; ctx.beginPath(); ctx.arc(p.x, p.y, M.SEE_R, 0, 7); ctx.fill(); }
      if (show && herd.some((p) => p.state === 'graze')) { ctx.setLineDash([10, 8]); ctx.strokeStyle = `rgba(255,120,90,${0.7 * show})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, M.SEE_R + 40, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    }
    // 三角龍的危險範圍（被頂過以後）
    for (const p of s.prey) if (p.kind === 'trike' && (hint.horn || hint.seen || p.state === 'guard') && p.state !== 'caught') {
      ctx.fillStyle = p.state === 'guard' ? 'rgba(255,70,50,.2)' : 'rgba(255,90,60,.1)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, M.TRIKE_SEE, p.a - M.TRIKE_CONE, p.a + M.TRIKE_CONE); ctx.closePath(); ctx.fill();
    }
    // 氣味（在動物下面）
    drawParts(['scent', 'pscent']);
    if (hint.smelled && wind) { // 氣味帶的範圍
      const [a, b] = wind, L0 = M.SMELL_W0, L1 = M.SMELL_W0 + M.SMELL_K * M.SMELL_R, R = M.SMELL_R;
      ctx.setLineDash([8, 7]); ctx.strokeStyle = 'rgba(255,140,200,.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(r.x - b * L0, r.y + a * L0); ctx.lineTo(r.x + a * R - b * L1, r.y + b * R + a * L1); ctx.lineTo(r.x + a * R + b * L1, r.y + b * R - a * L1); ctx.lineTo(r.x + b * L0, r.y - a * L0); ctx.stroke(); ctx.setLineDash([]);
    }
    const inB = M.inBush(s);
    if (lv.bushes) {
      // 提示：失敗兩次以後（或示範），把這一回合下風處的樹叢圈出來
      const g = M.goodBush(s);
      if (g >= 0 && (hunt.fails >= 2 || hunt.demo) && hunt.stage !== 'win') { const [x, y] = lv.bushes[g]; ctx.setLineDash([4, 12]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,243,214,.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 92 + 4 * Math.sin(time * 4), 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      for (const [x, y] of lv.bushes) bush(x + 10, y, 1);
    }
    // 三角龍的腳步聲圈圈
    if (lv.id === 'trike' && hunt.ringAt !== undefined && s.prey[0].state !== 'caught') {
      const u = (time - hunt.ringAt) / 1.6;
      if (u >= 0 && u < 1) { const p = s.prey[0]; for (const k of [0, 0.18]) { const v = u - k; if (v <= 0) continue; ctx.strokeStyle = `rgba(255,240,200,${0.8 * (1 - v)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, 30 + v * 320, 0, 7); ctx.stroke(); } }
    }
    // 獵物
    const hidden = (p) => p.kind === 'trike' && underCanopy(lv, p) && Math.hypot(p.x - r.x, p.y - r.y) > 190 && hunt.stage === 'play' && !hunt.demo;
    s.prey.forEach((p, k) => {
      if (hidden(p)) return;
      if (p.state === 'caught' && hunt.stage === 'win' && hunt.endT > 0.5) { ctx.globalAlpha = Math.max(0.35, 1 - (hunt.endT - 0.5)); }
      else if (p.state === 'caught' && lv.need && k !== s.caught) ctx.globalAlpha = 0.4;
      if (p.kind === 'trike') drawTrike(p); else drawEdmo(p, (look === 2 && p.state === 'graze') || p.state === 'startle', k);
      ctx.globalAlpha = 1;
    });
    if (s.teen) drawRex(s.teen.x, s.teen.y, s.teen.a, { s: 0.72, ph: time * 16, col: ['#a0884e', '#7a6634', '#c9b27a'], sway: Math.sin(time * 10) * 5 });
    // 暴龍
    const fell = s.result === 'fell', tossed = s.result === 'horn';
    let rx = r.x, ry = r.y, ra = r.a;
    if (tossed) { const u = Math.min(1, hunt.endT * 2.5); rx -= Math.cos(r.a) * 110 * ease(u); ry -= Math.sin(r.a) * 110 * ease(u); ra += u * 2.4; }
    // 撲咬範圍（雙眼對準）
    if (hunt.stage === 'play' && r.lunge <= 0) {
      const k = M.canBite(s), bad = k >= 0 && s.prey[k].kind === 'trike' && M.facing(s.prey[k], r);
      const h = M.headPos(r);
      ctx.fillStyle = k < 0 ? 'rgba(255,255,255,.13)' : bad ? 'rgba(255,80,60,.4)' : `rgba(110,255,140,${0.38 + 0.14 * Math.sin(time * 12)})`;
      ctx.strokeStyle = k < 0 ? 'rgba(255,255,255,.55)' : bad ? '#ff6a50' : '#7dffa0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.arc(r.x, r.y, REACH, r.a - CONE * 0.55, r.a + CONE * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.save();
    if (fell) { const u = Math.min(1, hunt.endT * 3); ctx.translate(rx, ry); ctx.rotate(u * 0.5); ctx.scale(1, 1 - 0.35 * u); ctx.translate(-rx, -ry); }
    drawRex(rx, ry, ra, { ph: hunt.stepPh, lunge: r.lunge > 0 ? 1 : hunt.stage === 'win' ? 1 : 0, open: r.lunge > 0 ? 1 : (s.result === 'miss' || s.result === 'early' || s.result === 'late') && hunt.endT < 0.4 ? 1 : 0, sway: Math.sin(time * 3) * 4 + Math.sin(hunt.stepPh) * 6 });
    ctx.restore();
    if (fell || tossed) for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.1; glyph(i ? '⭐' : '💫', rx + Math.cos(a) * 40, ry - 50 + Math.sin(a) * 12, 22, 14); }
    if (inB >= 0) bush(lv.bushes[inB][0] + 10, lv.bushes[inB][1] + 6, hunt.stage === 'play' && r.v > M.STILL ? 0.35 : 0.55);
    // 森林的樹冠蓋在上面（暴龍走到下面時變透明）
    for (const f of lv.forest || []) canopy(f, Math.hypot(r.x - f[0], r.y - f[1]) < f[2] + 40 ? 0.5 : 0.95);
    if (lv.id === 'trike' && hidden(s.prey[0])) { const p = s.prey[0]; for (let i = 0; i < 4; i++) { ctx.fillStyle = `rgba(150,220,110,${0.5 + 0.3 * Math.sin(time * 6 + i)})`; ctx.beginPath(); ctx.ellipse(p.x + Math.sin(time * 3 + i * 2) * 26, p.y + Math.cos(time * 2.4 + i) * 20, 9, 4, i, 0, 7); ctx.fill(); } }
    drawParts(['dust', 'confetti', 'spark']);
    // 狀態圖示
    for (const p of s.prey) {
      if (p.state === 'caught' || hidden(p)) continue;
      const ix = p.x, iy = p.y - 52;
      if (p.state === 'startle' || ((p.state === 'flee') && p.alarm < 0.8)) glyph('‼️', ix, iy, 30, 18);
      else if (p.kind === 'trike' && p.state === 'guard') glyph('😠', ix, iy, 28, 18);
      else if (p.kind === 'edmo' && p.state === 'graze' && look === 2) glyph('👀', ix, iy, 28, 18);
      else if (p.kind === 'edmo' && p.state === 'graze' && look === 1) glyph('❗', ix, iy - Math.abs(Math.sin(time * 10)) * 6, 24, 15);
    }
    if (s.scent > 0.05 && hunt.stage === 'play') {
      const p = s.prey.find((q) => q.state !== 'caught'); if (p && !hidden(p)) { glyph('👃', p.x + 40, p.y - 52, 24, 15); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(p.x + 24, p.y - 34, 34, 7); ctx.fillStyle = '#ff7ac0'; ctx.fillRect(p.x + 24, p.y - 34, 34 * Math.min(1, s.scent), 7); }
    }
    if (lv.id === 'trike' && hunt.ringAt !== undefined && time - hunt.ringAt < 0.9 && s.prey[0].state !== 'caught') label(T('👂 咚…', '👂 thump…'), s.prey[0].x, s.prey[0].y + 60, { size: 13, color: '#fff3d6' });
    // 目的地
    if (hunt.stage === 'play' && hunt.go && !hunt.pilot) { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5; const k = 10 + 3 * Math.sin(time * 8); ctx.beginPath(); ctx.arc(hunt.tx, hunt.ty, k, 0, 7); ctx.stroke(); }
    // 文字
    const lt = LEVEL_TEXT[lv.id];
    if (hunt.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      label(T('按「🦖 開始狩獵」', 'Press “🦖 Start the hunt”'), 0, -40, { size: narrow ? 15 : 19, color: `rgba(255,243,214,${0.6 + 0.4 * k})` });
      if (hunt.lv === 0) label(T('👆 點地面，暴龍就走過去', '👆 Tap the ground to walk there'), 0, -40 + (narrow ? 26 : 32) / cam.s, { size: narrow ? 12 : 14, color: '#fff' });
    }
    if (hunt.stage === 'play' && hunt.lv === 0 && s.t < 9 && r.lunge <= 0) label(T('👀 撲咬範圍', '👀 Bite zone'), r.x + Math.cos(r.a) * 150, r.y + Math.sin(r.a) * 150 - 34, { size: 12, color: '#fff3d6' });
    if (lv.bushes && hunt.stage === 'play' && !s.called) {
      if (inB >= 0) label(T('🌿 躲好了', '🌿 Hidden'), lv.bushes[inB][0], lv.bushes[inB][1] + 84, { size: 12.5, color: '#fff3d6', pad: 76 });
      const g = M.goodBush(s); if (g >= 0 && (hunt.fails >= 2 || hunt.demo) && g !== inB) label(T('下風處', 'Downwind'), lv.bushes[g][0], lv.bushes[g][1] - 100, { size: 12.5, color: '#fff3d6', pad: 76 });
    }
    if (s.result === 'time') { screen(); ctx.fillStyle = `rgba(10,14,40,${Math.min(0.6, hunt.endT * 0.6)})`; ctx.fillRect(0, 0, cw, ch); world(); glyph('🌙', 380, -250, 40, 24); }
    hud(lt);
  }
  function hud(lt) {
    screen();
    const s = hunt.s, lv = lvNow();
    // 上面：關卡名稱和時間
    ctx.font = `800 ${narrow ? 13 : 15}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const title = `${lt.ico} ${T(`第 ${hunt.lv + 1} 關：`, `Level ${hunt.lv + 1}: `)}${L(lt.name)}`;
    for (let fs = narrow ? 13 : 15; fs > 9 && ctx.measureText(title).width > cw - 136; fs -= 0.5) ctx.font = `800 ${fs}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,20,36,.85)'; ctx.strokeText(title, cw / 2, 18); ctx.fillStyle = '#fff'; ctx.fillText(title, cw / 2, 18);
    const left = Math.max(0, lv.time - s.t), bw = narrow ? 110 : 150, bx = cw / 2 - bw / 2, by = 32;
    ctx.fillStyle = 'rgba(7,14,28,.7)'; ctx.beginPath(); ctx.roundRect(bx - 30, by - 2, bw + 60, 16, 8); ctx.fill();
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by + 2, bw, 8);
    const f = left / lv.time; ctx.fillStyle = f > 0.5 ? '#ffd34d' : f > 0.25 ? '#ffb14d' : '#ff6b5a'; ctx.fillRect(bx, by + 2, bw * f, 8);
    ctx.fillStyle = '#ffffff55'; for (const q of [0.25, 0.5]) ctx.fillRect(bx + bw * q - 1, by, 2, 12);
    if (M.windOf(s)) { const [a, b] = M.windOf(s), ar = a > 0 ? '→' : a < 0 ? '←' : b > 0 ? '↓' : '↑', t = T(`💨 風往這邊吹 ${ar}`, `💨 Wind blows ${ar}`) + (lv.need ? T(`　🍖 ${s.got} / ${lv.need}`, `   🍖 ${s.got} / ${lv.need}`) : ''); ctx.font = `800 ${narrow ? 12 : 13.5}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,20,36,.85)'; ctx.strokeText(t, cw / 2, by + 26); ctx.fillStyle = '#dff3ff'; ctx.fillText(t, cw / 2, by + 26); }
    ctx.font = `700 ${narrow ? 11 : 12}px system-ui, -apple-system, sans-serif`; ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'right'; ctx.fillText('🌞', bx - 4, by + 6); ctx.textAlign = 'left'; ctx.fillText(`${Math.ceil(left)}s`, bx + bw + 4, by + 6);
    // 左邊：速度表（時速）
    const v = M.kmh(hunt.s.rex.v), vmax = 30, h = clamp(ch * 0.34, 84, 190), x0 = 10, y0 = 58, w = narrow ? 50 : 60, bx2 = x0 + (narrow ? 15 : 18), bw2 = narrow ? 20 : 24;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 50, 12); ctx.fill();
    const by2 = y0 + 26, yv = (k) => by2 + h - (k / vmax) * h;
    ctx.fillStyle = 'rgba(80,220,120,.3)'; ctx.fillRect(bx2, yv(M.LOUD_KMH), bw2, by2 + h - yv(M.LOUD_KMH));
    ctx.fillStyle = 'rgba(255,200,70,.3)'; ctx.fillRect(bx2, yv(M.SAFE_KMH), bw2, yv(M.LOUD_KMH) - yv(M.SAFE_KMH));
    ctx.fillStyle = `rgba(255,80,60,${0.35 + (v > M.SAFE_KMH ? 0.4 * Math.abs(Math.sin(time * 14)) : 0)})`; ctx.fillRect(bx2, by2, bw2, yv(M.SAFE_KMH) - by2);
    ctx.fillStyle = v > M.SAFE_KMH ? '#ff5a4a' : v > M.LOUD_KMH ? '#ffc34d' : '#5be28a'; ctx.fillRect(bx2 + 4, yv(Math.min(vmax, v)), bw2 - 8, by2 + h - yv(Math.min(vmax, v)));
    ctx.fillStyle = '#fff'; ctx.fillRect(bx2 - 3, yv(M.SAFE_KMH) - 1, bw2 + 6, 2);
    ctx.font = `800 ${narrow ? 13 : 15}px system-ui, -apple-system, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = v > M.SAFE_KMH ? '#ff8a7a' : '#fff'; ctx.fillText(`${Math.round(v)}`, x0 + w / 2, y0 + 13);
    ctx.font = `700 ${narrow ? 10 : 11}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('公里/時', 'km/h'), x0 + w / 2, by2 + h + 12);
    ctx.fillText(T('速度', 'Speed'), x0 + w / 2, by2 + h + 26);
    world();
  }

  // ---------- 玩法二：恐龍末日偵探 ----------
  const CLUE_AT = { lava: [-390, 70], clay: [150, -36], bones: [-40, 170], fish: [330, 40] };
  const ZONE = { river: [-500, -280], burrow: [-260, -95], seeds: [-75, 105], forest: [125, 300], plain: [320, 505] };
  const GROUND_Y = 120;
  const zoneX = (z) => (ZONE[z][0] + ZONE[z][1]) / 2;
  const ANIM_IDS = M.ANIMALS.map((a) => a.id);
  function findClue(id) {
    if (doom.phase !== 'clues' || !CLUE[id]) return;
    ac(); doom.last = id;
    if (!dsave.clues.includes(id)) { dsave.clues.push(id); save('kidsci-rexhunt-doom', dsave); ding(); const [x, y] = CLUE_AT[id]; confetti(x, y); floatText(`${CLUE[id].ico} ${T('找到線索！', 'Clue found!')}`, x, y - 50); }
    else pop(600, 0.08);
    renderPanel();
  }
  function goBack() {
    if (dsave.clues.length < M.CLUES.length) return;
    ac(); doom.phase = 'place'; doom.place = {}; doom.sel = ANIM_IDS[0]; doom.t = 0; doom.outcome = {}; doom.fresh = [];
    tone('sine', 900, 200, 0.8, 0.12); renderPanel();
  }
  function selectAnimal(id) { if (doom.phase !== 'place' || !ANIMAL[id]) return; ac(); doom.sel = id; pop(700, 0.07); renderPanel(); }
  function placeAt(z) {
    if (doom.phase !== 'place' || !REFUGE[z]) return;
    ac();
    if (!doom.sel) { doom.note = 'pick'; renderPanel(); return; }
    doom.place[doom.sel] = z; pop(520 + ANIM_IDS.indexOf(doom.sel) * 40, 0.1);
    const nxt = ANIM_IDS.find((a) => !doom.place[a]); doom.sel = nxt || null; doom.note = null;
    renderPanel();
  }
  function impact() {
    if (doom.phase !== 'place' || ANIM_IDS.some((a) => !doom.place[a])) return;
    ac(); doom.phase = 'impact'; doom.t = 0; doom.month = 0; doom.fast = false; doom.outcome = {}; doom.fresh = [];
    tone('sine', 1400, 300, 1.2, 0.08); burst('highpass', 3000, 800, 1.2, 0.15);
    renderPanel();
  }
  function fastForward() { if (doom.phase === 'winter') { doom.fast = true; pop(800, 0.06); } }
  function doomAgain() { if (doom.phase !== 'result') return; ac(); doom.phase = 'place'; doom.t = 0; doom.month = 0; doom.sel = ANIM_IDS.find((a) => !M.survives(a, doom.place[a]) && ANIMAL[a].ok) || ANIM_IDS[0]; doom.outcome = {}; parts.length = 0; renderPanel(); }
  function toClues() { if (doom.phase === 'winter' || doom.phase === 'impact') return; ac(); doom.phase = 'clues'; renderPanel(); }
  function stepDoom(dt) {
    stepParts(dt);
    doom.t += dt;
    if (doom.phase === 'impact') {
      if (doom.t > 1.25 && !doom.boomed) { doom.boomed = true; boom(1); if (!reduce) shake = 0.9; }
      if (doom.t > 3.2) { doom.phase = 'winter'; doom.t = 0; doom.boomed = false; renderPanel(); }
    } else if (doom.phase === 'winter') {
      const before = doom.month;
      doom.month = Math.min(M.WINTER, doom.month + dt * (doom.fast ? 9 : 2.6));
      if (Math.random() < dt * 40) puff(rnd(-520, 520), -330, rnd(-10, 10), rnd(40, 80), 'ash', rnd(1.5, 3.2), 9, doom.month > 3 ? '235,238,245' : '170,160,150');
      for (const a of ANIM_IDS) { const m = M.monthsLasted(a, doom.place[a]); if (before < m && doom.month >= m) { tone('sine', 300, 140, 0.5, 0.1); const [x, y] = animalPos(a); dustBurst(x, y, 8, '170,170,170'); } }
      if (Math.floor(doom.month) !== Math.floor(before)) updateDoom();
      if (doom.month >= M.WINTER) finishWinter();
    }
    updateDoom();
  }
  function finishWinter() {
    doom.phase = 'result'; doom.t = 0; doom.fresh = [];
    for (const a of ANIM_IDS) {
      const live = M.survives(a, doom.place[a]); doom.outcome[a] = live ? 'live' : 'dead';
      const prev = dsave.seen[a];
      if (prev !== 'live' && (live || !prev)) { dsave.seen[a] = live ? 'live' : 'dead'; doom.fresh.push(a); }
    }
    save('kidsci-rexhunt-doom', dsave);
    ding(); setTimeout(ding, 260);
    const [x, y] = animalPos(ANIM_IDS.find((a) => doom.outcome[a] === 'live') || 'rex'); confetti(x, y - 40);
    renderPanel();
  }
  function animalPos(id) {
    const z = doom.place[id]; if (!z) return [0, 0];
    const here = ANIM_IDS.filter((a) => doom.place[a] === z), k = here.indexOf(id), n = here.length;
    const [x0, x1] = ZONE[z], w = x1 - x0 - 40, x = x0 + 20 + (n === 1 ? w / 2 : (w * k) / (n - 1));
    const y = z === 'river' ? GROUND_Y + 40 + (k % 2) * 30 : z === 'burrow' ? GROUND_Y + 34 + (k % 2) * 26 : GROUND_Y - 6 + (k % 2) * 30;
    return [x, y];
  }
  // 天空的顏色：撞擊前是春天，撞擊後變暗，冬天結束慢慢變亮
  function doomSky() {
    let dark = 0;
    if (doom.phase === 'impact') dark = clamp((doom.t - 1.4) / 1.6, 0, 1);
    else if (doom.phase === 'winter') dark = 1 - clamp((doom.month - 18) / 6, 0, 1) * 0.5;
    else if (doom.phase === 'result') dark = Math.max(0, 0.5 - doom.t * 0.25);
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, `rgb(${mix(110, 40, dark)},${mix(180, 32, dark)},${mix(230, 30, dark)})`); g.addColorStop(1, `rgb(${mix(230, 90, dark)},${mix(240, 70, dark)},${mix(220, 55, dark)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    return dark;
  }
  function drawClues() {
    // 現在的懸崖：從下面往上是越來越新的岩層
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#9fd4f0'); g.addColorStop(1, '#e8f4fb'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    ctx.fillStyle = '#6aa34a'; ctx.fillRect(-600, -262, 1200, 16);
    for (let x = -500; x <= 500; x += 26) { ctx.strokeStyle = '#4f8a36'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, -262); ctx.lineTo(x + 4, -276); ctx.stroke(); }
    ctx.fillStyle = '#d9b98a'; ctx.fillRect(-600, -246, 1200, 206);   // 上面：撞擊以後
    ctx.fillStyle = 'rgba(160,120,80,.25)'; for (let k = 0; k < 4; k++) ctx.fillRect(-600, -220 + k * 46, 1200, 5);
    ctx.fillStyle = '#efe3cf'; ctx.fillRect(-600, -42, 1200, 12);       // 黏土層
    const found = (c) => dsave.clues.includes(c);
    if (found('clay')) { for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(255,${200 + (i % 3) * 20},120,${0.5 + 0.5 * Math.sin(time * 4 + i)})`; ctx.beginPath(); ctx.arc(-260 + i * 30, -36 + Math.sin(i * 3) * 3, 2.2, 0, 7); ctx.fill(); } }
    ctx.fillStyle = '#8c7660'; ctx.fillRect(-600, -30, 1200, 900);       // 下面：恐龍時代
    ctx.fillStyle = 'rgba(60,40,30,.2)'; for (let k = 0; k < 6; k++) ctx.fillRect(-600, 0 + k * 52, 1200, 6);
    // 上面的化石：小哺乳類的牙、蕨類的葉子
    ctx.fillStyle = '#f6eedd'; for (const [x, y] of [[-150, -150], [210, -190], [380, -110]]) { ctx.beginPath(); ctx.ellipse(x, y, 7, 4, 0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 10, y + 2, 5, 3, -0.3, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(80,110,60,.8)'; ctx.lineWidth = 2; for (const [x, y] of [[40, -120], [-260, -180]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50, y - 18); ctx.stroke(); for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x + k * 8, y - k * 3); ctx.lineTo(x + k * 8 + 3, y - k * 3 - 10); ctx.moveTo(x + k * 8, y - k * 3); ctx.lineTo(x + k * 8 + 7, y - k * 3 + 6); ctx.stroke(); } }
    // 下面的恐龍骨頭
    const bone = (x, y, l, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#f1e6cc'; ctx.fillRect(-l / 2, -4, l, 8); for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * l / 2, -5, 6, 0, 7); ctx.arc(d * l / 2, 5, 6, 0, 7); ctx.fill(); } ctx.restore(); };
    bone(-80, 150, 70, 0.3); bone(10, 196, 90, -0.2); bone(-150, 230, 60, 1.2); bone(120, 120, 50, 0.8); bone(-30, 260, 44, 0.1);
    // 三角龍的頭骨
    ctx.fillStyle = '#efe2c4'; ctx.beginPath(); ctx.ellipse(210, 230, 40, 30, -0.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(240, 220); ctx.lineTo(290, 196); ctx.lineTo(244, 232); ctx.fill(); ctx.fillStyle = '#8c7660'; ctx.beginPath(); ctx.arc(205, 228, 8, 0, 7); ctx.fill();
    // 塔尼斯的魚
    ctx.save(); ctx.translate(330, 40); ctx.fillStyle = '#5d4a3a'; ctx.beginPath(); ctx.ellipse(0, 0, 58, 16, 0.05, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-54, 0); ctx.lineTo(-76, -14); ctx.lineTo(-76, 14); ctx.fill();
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(48, 0); ctx.stroke(); for (let k = -40; k < 44; k += 8) { ctx.beginPath(); ctx.moveTo(k, -11); ctx.lineTo(k + 3, 11); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(52, -6); ctx.quadraticCurveTo(80, 0, 52, 6); ctx.stroke();
    if (found('fish')) for (let i = 0; i < 6; i++) { ctx.fillStyle = '#ffe58a'; ctx.beginPath(); ctx.arc(36 + (i % 3) * 5, -4 + Math.floor(i / 3) * 7, 2, 0, 7); ctx.fill(); }
    ctx.restore();
    // 左邊：印度的德干熔岩（另一個地方的岩壁）
    ctx.fillStyle = '#1d2a3a'; ctx.beginPath(); ctx.roundRect(-500, -150, 225, 330, 14); ctx.fill();
    ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 2; ctx.stroke();
    for (let k = 0; k < 7; k++) { const y = 150 - k * 40, x0 = -490 + k * 10, x1 = -285 - k * 8; ctx.fillStyle = k % 2 ? '#3b3236' : '#4a3d3f'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 8, y - 36); ctx.lineTo(x1 - 8, y - 36); ctx.lineTo(x1, y); ctx.fill(); if (found('lava')) { ctx.fillStyle = `rgba(255,110,40,${0.4 + 0.3 * Math.sin(time * 3 + k)})`; ctx.fillRect(x0 + 8, y - 4, x1 - x0 - 16, 3); } }
    label(T('印度：德干熔岩', 'India: Deccan lava'), -388, -132, { size: narrow ? 11 : 13, color: '#ffd9a8' });
    label(T('⬆ 6600 萬年前以後', '⬆ After 66 million years ago'), 160, -232, { size: narrow ? 11 : 13, color: '#4a3420', outline: 'rgba(255,245,225,.85)' });
    label(T('⬇ 恐龍時代', '⬇ Age of dinosaurs'), 160, 300, { size: narrow ? 11 : 13, color: '#fff3d6' });
    if (found('fish')) label(T('塔尼斯（美國）', 'Tanis (USA)'), 330, 76, { size: 12, color: '#fff3d6' });
    if (found('clay')) label(T('6600 萬年前', '66 million years ago'), -180, -60, { size: 12.5, color: '#3a2412', outline: 'rgba(255,245,225,.85)' });
    drawParts(['confetti', 'spark']);
  }
  function drawLand() {
    const dark = doomSky();
    // 小行星
    if (doom.phase === 'impact' && doom.t < 1.3) {
      const u = doom.t / 1.3, x = mix(520, -60, u), y = mix(-340, GROUND_Y - 160, u);
      const g = ctx.createLinearGradient(x, y, x + 260, y - 200); g.addColorStop(0, 'rgba(255,240,200,.95)'); g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 260, y - 200); ctx.stroke();
      ctx.fillStyle = '#fff6d6'; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
    }
    // 太陽
    if (dark < 0.85) { ctx.fillStyle = `rgba(255,230,120,${1 - dark})`; ctx.beginPath(); ctx.arc(300, -230, 34, 0, 7); ctx.fill(); }
    // 遠方的山（德干火山在冒煙）
    ctx.fillStyle = `rgb(${mix(120, 50, dark)},${mix(150, 50, dark)},${mix(140, 55, dark)})`; ctx.beginPath(); ctx.moveTo(-600, GROUND_Y); ctx.lineTo(-420, -10); ctx.lineTo(-330, 30); ctx.lineTo(-200, -40); ctx.lineTo(-60, 40); ctx.lineTo(120, -20); ctx.lineTo(300, 50); ctx.lineTo(460, -10); ctx.lineTo(600, GROUND_Y); ctx.fill();
    for (let i = 0; i < 4; i++) { ctx.fillStyle = `rgba(90,85,90,${0.35 - i * 0.07})`; ctx.beginPath(); ctx.arc(-200 + i * 18 + Math.sin(time + i) * 6, -60 - i * 26, 16 + i * 8, 0, 7); ctx.fill(); }
    // 地面
    const gr = Math.round(mix(118, 70, dark)), gg = Math.round(mix(170, 64, dark)), gb = Math.round(mix(80, 50, dark));
    ctx.fillStyle = `rgb(${gr},${gg},${gb})`; ctx.fillRect(-600, GROUND_Y, 1200, 900);
    ctx.fillStyle = `rgb(${mix(120, 60, dark)},${mix(95, 50, dark)},${mix(70, 40, dark)})`; ctx.fillRect(-600, GROUND_Y + 30, 1200, 900);
    // 河
    const [r0, r1] = ZONE.river; ctx.fillStyle = `rgb(${mix(70, 40, dark)},${mix(140, 60, dark)},${mix(190, 80, dark)})`; ctx.beginPath(); ctx.moveTo(r0 - 100, GROUND_Y + 6); ctx.lineTo(r1, GROUND_Y + 6); ctx.quadraticCurveTo(r1 + 10, GROUND_Y + 120, r1 - 80, GROUND_Y + 210); ctx.lineTo(r0 - 100, GROUND_Y + 210); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = r0; x < r1 - 20; x += 12) ctx.lineTo(x, GROUND_Y + 24 + k * 40 + 3 * Math.sin(x * 0.05 + time * 2 + k)); ctx.stroke(); }
    // 地洞
    ctx.fillStyle = `rgb(${mix(140, 70, dark)},${mix(110, 55, dark)},${mix(75, 40, dark)})`; ctx.beginPath(); ctx.ellipse(zoneX('burrow'), GROUND_Y + 2, 80, 26, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#2a1c12'; for (const dx of [-36, 30]) { ctx.beginPath(); ctx.ellipse(zoneX('burrow') + dx, GROUND_Y + 2, 16, 10, 0, Math.PI, 0); ctx.fill(); }
    ctx.strokeStyle = 'rgba(40,25,15,.6)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(zoneX('burrow') - 36, GROUND_Y + 8); ctx.quadraticCurveTo(zoneX('burrow'), GROUND_Y + 80, zoneX('burrow') + 30, GROUND_Y + 8); ctx.stroke();
    // 種子
    for (let i = 0; i < 26; i++) { const x = ZONE.seeds[0] + 14 + ((i * 37) % 150), y = GROUND_Y + 6 + ((i * 13) % 26); ctx.fillStyle = i % 3 ? '#a8743a' : '#d6a35a'; ctx.beginPath(); ctx.ellipse(x, y, 4, 2.6, i, 0, 7); ctx.fill(); }
    // 森林
    const deadF = doom.phase === 'winter' || doom.phase === 'result' || (doom.phase === 'impact' && doom.t > 2);
    for (const [dx, h] of [[0, 150], [60, 120], [120, 170], [30, 90]]) {
      const x = ZONE.forest[0] + 20 + dx;
      ctx.fillStyle = '#5a3d24'; ctx.fillRect(x - 5, GROUND_Y - h, 10, h);
      if (!deadF || (doom.phase === 'result' && doom.t > 1.2)) { ctx.fillStyle = deadF ? '#6a9a46' : '#3f7a34'; ctx.beginPath(); ctx.arc(x, GROUND_Y - h, deadF ? 16 : 34, 0, 7); ctx.arc(x - 20, GROUND_Y - h + 16, deadF ? 10 : 24, 0, 7); ctx.arc(x + 20, GROUND_Y - h + 16, deadF ? 10 : 24, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 4; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, GROUND_Y - h + 20); ctx.lineTo(x + d * 22, GROUND_Y - h - 6); ctx.stroke(); } }
    }
    // 平原的石頭
    ctx.fillStyle = `rgb(${mix(150, 70, dark)},${mix(140, 66, dark)},${mix(120, 60, dark)})`; for (const [x, r] of [[350, 12], [420, 18], [480, 10]]) { ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 2, r * 1.6, r, 0, Math.PI, 0); ctx.fill(); }
    // 蕨類（冬天結束後先長回來）
    if (doom.phase === 'result') { const u = clamp(doom.t / 2, 0, 1); for (let i = 0; i < 12; i++) { const x = -480 + i * 86, h2 = 26 * u; ctx.strokeStyle = '#7fc35a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 2); ctx.quadraticCurveTo(x + 6, GROUND_Y - h2, x + 14, GROUND_Y - h2 * 0.8); ctx.stroke(); } }
    // 撞擊的閃光
    if (doom.phase === 'impact' && doom.t > 1.2 && doom.t < 2.2) { screen(); ctx.fillStyle = `rgba(255,250,235,${1 - (doom.t - 1.2)})`; ctx.fillRect(0, 0, cw, ch); world(); }
    // 動物
    for (const a of ANIM_IDS) {
      if (!doom.place[a]) continue;
      const [x, y] = animalPos(a), m = M.monthsLasted(a, doom.place[a]);
      const showWinter = doom.phase === 'winter' || doom.phase === 'result';
      const dead = showWinter && doom.month >= m;
      const bob = dead ? 0 : Math.sin(time * 3 + x) * 3;
      glyph(dead ? '🦴' : ANIMAL[a].ico, x, y - 22 + bob, ANIMAL[a].ico === '🦖' || a === 'edmo' ? 64 : 48, 22, dead ? 0.85 : 1);
      if (ANIMAL[a].tooth && !dead) glyph('🦷', x + 20, y - 4, 20, 11);
      if (a === doom.sel && doom.phase === 'place') { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 22, 34, 0, 7); ctx.stroke(); }
      if (showWinter && !dead) { // 體力條
        const e = Number.isFinite(m) ? 1 - doom.month / m : doom.phase === 'result' ? Math.min(1, 0.4 + doom.t * 0.3) : 1 - 0.6 * Math.min(1, doom.month / 12);
        ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x - 22, y + 10, 44, 7); ctx.fillStyle = e > 0.45 ? '#5be28a' : e > 0.2 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(x - 22, y + 10, 44 * clamp(e, 0, 1), 7);
      }
      if (doom.phase === 'result' && doom.t > 0.4) glyph(doom.outcome[a] === 'live' ? '✅' : '❌', x + 26, y - 50, 22, 14);
    }
    drawParts(['ash', 'dust', 'confetti', 'spark']);
    // 區域名稱
    for (const z of M.REFUGES) label(`${REFUGE[z].ico} ${L(REFUGE[z].name)}`, zoneX(z), GROUND_Y + (z === 'river' || z === 'burrow' ? 170 : 150), { size: narrow ? 11 : 13, color: '#fff3d6' });
    if (doom.phase === 'winter' || doom.phase === 'result') label(doom.phase === 'result' ? T('🌱 冬天過去了', '🌱 The winter is over') : T(`☄️ 撞擊冬天：第 ${Math.ceil(doom.month)} 個月`, `☄️ Impact winter: month ${Math.ceil(doom.month)}`), 0, -270, { size: narrow ? 14 : 17, color: '#fff' });
    if (doom.phase === 'place') label(T('6600 萬年前的春天', 'Spring, 66 million years ago'), 0, -270, { size: narrow ? 14 : 17, color: '#fff' });
  }

  // ---------- 版面 ----------
  function huntTalk() {
    const lv = lvNow(), s = hunt.s, r = s.rex;
    if (hunt.stage === 'ready') return L(READY[lv.id]) + (hunt.fails >= 2 && lv.demo.length ? T(' 地上的<b>點點路線</b>是隊長的建議。', ' The <b>dotted path</b> on the ground is the Captain’s tip.') : '');
    if (hunt.stage === 'win') return hunt.demo ? T('看到了嗎？<b>牠們抬頭就停、低頭再走</b>，有風就<b>繞到下風處</b>，撲咬範圍<b>變綠</b>才撲。<b>換你試試看！</b>', 'See? <b>Freeze when they look up, move when they graze</b>, go <b>downwind</b> when it is windy, and lunge when the bite zone <b>turns green</b>. <b>Your turn!</b>') : L(CAUGHT[lv.id]);
    if (hunt.stage === 'fail') return `${L(FAIL[s.result])} ${L(FIX[s.result])}${hunt.fresh === 'fall' ? T(' 科學家的電腦模型也說：暴龍用跑的，腳骨會受不了。你拿到一張<b>紀錄卡</b>！', ' A scientists’ computer model says the same: running would overload a T. rex’s leg bones. You got a <b>record card</b>!') : ''}`;
    if (hunt.demo) return T('看隊長示範：<b>牠們抬頭就停、低頭再走</b>，撲咬範圍變綠就撲！', 'Watch the Captain: <b>freeze when they look up, move when they graze</b>, and lunge when the bite zone turns green!');
    const k = M.canBite(s);
    if (k >= 0 && s.prey[k].kind === 'trike' && M.facing(s.prey[k], r)) return T('<b>不要撲！</b>三角龍的角正對著你。等牠<b>轉頭</b>，或繞到牠的<b>側面</b>。', '<b>Don’t lunge!</b> The Triceratops’ horns are pointing at you. Wait for it to <b>turn</b>, or go round to its <b>side</b>.');
    if (k >= 0) return T('<b>就是現在！按「🦷 撲咬！」</b>', '<b>Now! Press “🦷 Lunge!”</b>');
    if (M.kmh(r.v) > M.SAFE_KMH) return T('<b>太快了，快放開加速！</b>再快腳骨會受不了！', '<b>Too fast, let go of Speed up!</b> Any faster and the leg bones give way!');
    if (s.scent > 0.3) return T('<b>牠們聞到怪味了！</b>快離開粉紅色氣味飄過去的地方！', '<b>They can smell something!</b> Get out of the path of your pink scent!');
    const look = M.lookState(s);
    if (lv.id === 'pack') {
      const W0 = M.windOf(s), wa = W0[0] > 0 ? T('右', 'right') : W0[0] < 0 ? T('左', 'left') : W0[1] > 0 ? T('下', 'down') : T('上', 'up');
      const left = lv.need - s.got, pre = s.got ? T(`抓到 ${s.got} 隻，還要 ${left} 隻！`, `${s.got} caught, ${left} to go! `) : '';
      if (s.called) return T('年輕暴龍在趕了！<b>站著別動</b>，等埃德蒙頓龍跑進<b>撲咬範圍</b>……', 'The young one is chasing! <b>Stay still</b> until an Edmontosaurus runs into your <b>bite zone</b>…');
      if (s.prey.some((p) => p.state === 'back')) return pre + T(`<b>風向變了</b>，現在往<b>${wa}</b>吹。趁牠們跑回草地，快換到<b>下風處</b>的樹叢！`, `<b>The wind has changed</b>: it now blows <b>${wa}</b>. While they run back to the meadow, move to the <b>downwind</b> bush!`);
      if (M.inBush(s) >= 0) return pre + T('躲好了！按 <b>📣 箭頭</b>選方向：叫年輕暴龍把牠們<b>往你這邊</b>趕。', 'Hidden! Press a <b>📣 arrow</b>: send the young one to drive them <b>towards you</b>.');
      if (look === 2) return T('<b>👀 牠們在看！站住不要動！</b>', '<b>👀 They are looking! Freeze!</b>');
      if (look === 1) return T('<b>❗ 快要抬頭了，準備停下來！</b>', '<b>❗ About to look up, get ready to stop!</b>');
      return pre + T(`風往<b>${wa}</b>吹。走到獵物<b>下風處</b>的樹叢躲起來（你的粉紅色味道要飄<b>離</b>牠們）。`, `The wind blows <b>${wa}</b>. Walk to the bush <b>downwind</b> of the herd (your pink scent should drift <b>away</b> from them).`);
    }
    if (look === 2) return T('<b>👀 牠們在看！站住不要動！</b>', '<b>👀 They are looking! Freeze!</b>');
    if (look === 1) return T('<b>❗ 快要抬頭了，準備停下來！</b>', '<b>❗ About to look up, get ready to stop!</b>');
    if (lv.id === 'trike') return s.prey[0].state === 'guard' ? T('三角龍<b>發現你了</b>，轉過來用角對著你！先站住，等牠放鬆。', 'The Triceratops <b>has spotted you</b> and turned its horns your way! Stand still until it relaxes.') : T('跟著<b>綠色的味道</b>往風吹來的方向走，聽 <b>👂 咚…</b> 的腳步聲。從<b>南邊（下面）</b>靠近最安全。', 'Follow the <b>green scent</b> back towards where the wind comes from, and listen for the <b>👂 thump…</b> From the <b>south (below)</b> is safest.');
    if (lv.id === 'wind') return T('你的<b>粉紅色氣味</b>往右飄。從<b>下面繞一大圈</b>，到牠們的<b>右邊</b>（下風處）再靠近。', 'Your <b>pink scent</b> drifts to the right. Go <b>round the bottom</b> and come in from their <b>right side</b> (downwind).');
    return T('牠們<b>低頭吃草</b>，現在走！<b>點地面</b>前進，<b>點暴龍</b>或按 ✋ 就停。', 'They are <b>grazing</b>, go now! <b>Tap the ground</b> to move, <b>tap T. rex</b> or ✋ to stop.');
  }
  function doomTalk() {
    if (doom.phase === 'clues') {
      const n = dsave.clues.length;
      if (n >= M.CLUES.length) return T('破案！<b>雙重打擊</b>：先是德干火山讓地球生病，再來是小行星撞擊。粉塵擋住陽光，植物沒辦法行光合作用，食物鏈從最底下垮掉。<b>回到 6600 萬年前</b>，看看誰撐得過！', 'Case solved! <b>A double blow</b>: first the Deccan volcanoes made Earth sick, then the asteroid struck. Dust blocked the sunlight, plants could not photosynthesise, and the food chain collapsed from the bottom. <b>Go back 66 million years</b> and see who makes it!');
      if (doom.last) return `${CLUE[doom.last].ico} <b>${L(CLUE[doom.last].name)}</b>：${L(CLUE[doom.last].text)}`;
      return T('偵探出動！這面岩壁像一本歷史書，<b>越下面越老</b>。6600 萬年前恐龍消失的兇手是誰？<b>點閃閃的 ❓</b>，找出 4 個線索。', 'Detective, go! This rock face is like a history book: <b>the lower, the older</b>. What killed the dinosaurs 66 million years ago? <b>Tap the glowing ❓</b> to find 4 clues.');
    }
    if (doom.phase === 'place') {
      if (doom.note === 'pick') return T('先在下面<b>選一隻動物</b>，再點牠要躲的地方。', 'First <b>pick an animal</b> below, then tap where it should hide.');
      if (doom.sel) return T(`小行星快來了！幫 <b>${ANIMAL[doom.sel].ico} ${L(ANIMAL[doom.sel].name)}</b> 選一個地方躲：點畫面上的圓圈或下面的按鈕。`, `The asteroid is coming! Choose where <b>${ANIMAL[doom.sel].ico} ${L(ANIMAL[doom.sel].name)}</b> should hide: tap a circle in the picture or a button below.`);
      return T('每一隻都找好地方了。準備好就按 <b>☄️ 小行星來了！</b>', 'Everyone has a hiding place. When you are ready, press <b>☄️ Here comes the asteroid!</b>');
    }
    if (doom.phase === 'impact') return T('<b>轟！</b>小行星撞上猶加敦半島，岩石粉塵噴上天空……', '<b>BOOM!</b> The asteroid hits the Yucatán, and rock dust shoots into the sky…');
    if (doom.phase === 'winter') return doom.month < 6 ? T('天空變暗了，粉塵擋住陽光。<b>植物沒辦法行光合作用</b>，越來越冷……', 'The sky goes dark as dust blocks the sunlight. <b>Plants cannot photosynthesise</b>, and it gets colder and colder…') : T('看看誰的<b>體力條</b>撐得住。要吃很多的大動物最先倒下……', 'Watch whose <b>energy bar</b> holds out. The big animals that need lots of food fall first…');
    const live = ANIM_IDS.filter((a) => doom.outcome[a] === 'live').length, saved = M.SURVIVORS.filter((a) => dsave.seen[a] === 'live').length;
    if (saved >= M.SURVIVORS.length) return T('<b>四種倖存者都救到了！</b>小、吃得少、躲在水邊或地下、會吃種子——這就是活下來的祕密。大恐龍躲在哪裡都撐不過，可是牠們的親戚「鳥」一直活到今天！', '<b>You saved all four survivors!</b> Small, needing little food, sheltering by water or underground, able to eat seeds: that was the secret. The big dinosaurs could not last anywhere, but their relatives, the birds, are still here today!');
    return T(`這次有 <b>${live} 種</b>撐過去了。倖存者還差 <b>${M.SURVIVORS.length - saved} 種</b>：想想看，誰<b>吃得少</b>、誰<b>會吃種子</b>、誰<b>離不開水</b>？`, `This time <b>${live}</b> made it. You still need <b>${M.SURVIVORS.length - saved}</b> more survivors: who <b>eats very little</b>, who <b>can eat seeds</b>, who <b>needs water</b>?`);
  }
  function recHtml() {
    return `<div class="dex"><h3>${T('化石紀錄卡', 'Fossil record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs five">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${hunt.fresh === r.id ? ' fresh' : ''}${hunt.showRec === r.id ? ' on' : ''}" aria-pressed="${hunt.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.year}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hunt.showRec ? `<p class="fact">${REC[hunt.showRec].ico} ${records.includes(hunt.showRec) ? L(REC[hunt.showRec].text) : T(`還沒拿到。${L(REC[hunt.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[hunt.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    // 手機：末日結果出來以後畫布不要黏在上面，才不會蓋住結果清單
    $('.stage')?.classList.toggle('flow', tab === 'doom' && doom.phase === 'result');
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hunt.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦖 ${T('開始狩獵！', 'Start the hunt!')}</button>${hunt.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'play' ? `${lv.id === 'pack' ? `<div class="drive" id="call" role="group" aria-label="${T('叫年輕暴龍把獵物趕往', 'Send the young one to drive the herd')}"><span>📣 ${T('把獵物趕往', 'Drive the herd')}</span>${[['w', '⬅️', '左邊', 'left'], ['n', '⬆️', '上面', 'up'], ['s', '⬇️', '下面', 'down'], ['e', '➡️', '右邊', 'right']].map(([d, ico, zh, en]) => `<button type="button" class="cta call" data-drive="${d}" aria-label="${T(`把獵物趕往${zh}`, `Drive the herd ${en}`)}" ${hunt.demo ? 'disabled' : ''}>${ico}</button>`).join('')}</div>` : ''}
          <div class="pad">
            <button class="pm" id="stop" type="button" ${hunt.demo ? 'disabled' : ''}>✋<small>${T('停住', 'Stop')}</small></button>
            <button class="pm hold sprint" id="sprint" type="button" ${hunt.demo ? 'disabled' : ''}>🏃<small>${T('按住加速', 'Hold: speed up')}</small></button>
          </div>
          <button class="cta grab" id="bite" type="button" ${hunt.demo ? 'disabled' : ''}>🦷 ${T('撲咬！', 'Lunge!')}</button>
          <p class="keys">${T('鍵盤：方向鍵走、Shift 加速、空白鍵撲咬', 'Keyboard: arrows to walk, Shift to speed up, Space to lunge')}${lv.id === 'pack' ? T('、J／I／K／L 叫年輕暴龍往左／上／下／右趕', ', J / I / K / L to drive the herd left / up / down / right') : ''}</p>` : ''}
        ${st === 'win' ? `${!hunt.demo ? `<div class="result"><div class="head"><span class="big">🍖</span><h3>${T('狩獵成功！', 'Successful hunt!')}<small class="stars" aria-label="${T(`${hunt.lastStars} 顆星`, `${hunt.lastStars} stars`)}">${starStr(hunt.lastStars)}</small></h3></div><p>${T(`剩下 ${Math.ceil(lv.time - hunt.s.t)} 秒天就黑了。`, `${Math.ceil(lv.time - hunt.s.t)} s of daylight left.`)}</p></div>` : ''}
          ${hunt.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : hunt.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hunt.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[hunt.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：恐龍末日偵探 →', 'Next: dinosaur doom detective →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${hunt.fails >= 2 && !hunt.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${hunt.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? `<i>${starStr(best[i])}</i>` : ''}</button>`).join('')}</div>
        ${recHtml()}`;
      $('#go')?.addEventListener('click', () => startHunt());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hunt.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('doom'));
      $('#bite')?.addEventListener('click', bite);
      panel.querySelectorAll('[data-drive]').forEach((b) => { b.onclick = () => callTeen(b.dataset.drive); });
      $('#stop')?.addEventListener('click', () => { ac(); stopRex(); pop(400, 0.06); });
      bindHold($('#sprint'), (on) => { hunt.sprintBtn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      huntKey = ''; updateHunt();
    } else {
      const ph = doom.phase, n = dsave.clues.length, saved = M.SURVIVORS.filter((a) => dsave.seen[a] === 'live').length, tried = ANIM_IDS.filter((a) => dsave.seen[a]).length;
      const allDone = n >= M.CLUES.length && saved >= M.SURVIVORS.length && tried >= ANIM_IDS.length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${doomTalk()}</p></div>
        ${ph === 'clues' ? `<ol class="clues">${M.CLUES.map((c) => `<li><button type="button" data-clue="${c}" class="${dsave.clues.includes(c) ? 'got' : ''}${doom.last === c ? ' on' : ''}"><span class="big">${dsave.clues.includes(c) ? CLUE[c].ico : '❓'}</span><span>${dsave.clues.includes(c) ? L(CLUE[c].name) : T('還沒找到', 'Not found yet')}</span></button></li>`).join('')}</ol>
          ${n >= M.CLUES.length ? `<button class="cta" id="goback" type="button">⏪ ${T('回到 6600 萬年前的春天', 'Back to spring, 66 million years ago')}</button>` : ''}` : ''}
        ${ph === 'place' ? `<fieldset class="pick animals"><legend><i>1</i>${T('選一隻動物', 'Pick an animal')}</legend><div class="row">${ANIM_IDS.map((a) => `<button type="button" data-animal="${a}" aria-pressed="${doom.sel === a}"><span class="ico">${ANIMAL[a].ico}${ANIMAL[a].tooth ? '<sup>🦷</sup>' : ''}</span><span>${L(ANIMAL[a].name)}</span><em>${doom.place[a] ? REFUGE[doom.place[a]].ico : '…'}</em></button>`).join('')}</div></fieldset>
          <fieldset class="pick refuges"><legend><i>2</i>${T('牠要躲在哪裡？', 'Where should it hide?')}</legend><div class="row">${M.REFUGES.map((z) => `<button type="button" data-refuge="${z}"><span class="ico">${REFUGE[z].ico}</span><span>${L(REFUGE[z].name)}</span></button>`).join('')}</div>
          <p class="pick-note">${T('提示：', 'Tip: ')}${L(REFUGE[doom.hover || 'river'].text)}</p></fieldset>
          <button class="cta" id="impact" type="button" ${ANIM_IDS.some((a) => !doom.place[a]) ? 'disabled' : ''}>☄️ ${T('小行星來了！看誰撐得過', 'Here comes the asteroid! Who makes it?')}</button>
          <button class="ghost" id="toclues" type="button">🔍 ${T('回去看線索', 'Back to the clues')}</button>` : ''}
        ${ph === 'winter' || ph === 'impact' ? `<div class="meters"><div class="meter wide"><span>☄️ ${T('撞擊冬天', 'Impact winter')}</span><b id="m-month"></b><span class="bar"><i id="m-monthbar"></i></span></div></div>
          <button class="ghost wide" id="fast" type="button" ${ph === 'impact' ? 'disabled' : ''}>⏩ ${T('快轉', 'Fast forward')}</button>` : ''}
        ${ph === 'result' ? `<ul class="outcomes">${ANIM_IDS.map((a) => { const live = doom.outcome[a] === 'live', A = ANIMAL[a]; return `<li class="${live ? 'live' : 'dead'}"><span class="big">${A.ico}</span><div><b>${L(A.name)} <small>${REFUGE[doom.place[a]].ico} ${L(REFUGE[doom.place[a]].name)}</small> ${live ? '✅' : '❌'}${doom.fresh.includes(a) ? `<em class="new">${T('新卡！', 'New card!')}</em>` : ''}</b><p>${live ? L(A.ok) : A.ok ? L(A.wrong) : L(A.no)}</p></div></li>`; }).join('')}</ul>
          <button class="cta" id="doomagain" type="button">🔁 ${T('換個地方再試', 'Try other hiding places')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${n >= M.CLUES.length ? 'done' : ''}">${T('找到 4 個線索', 'Find 4 clues')}<em>${n} / ${M.CLUES.length}</em></li>
          <li class="${saved >= M.SURVIVORS.length ? 'done' : ''}">${T('救到 4 種倖存者', 'Save the 4 survivors')}<em>${saved} / ${M.SURVIVORS.length}</em></li>
          <li class="${tried >= ANIM_IDS.length ? 'done' : ''}">${T('7 種動物的結局都看過', 'See how all 7 animals end up')}<em>${tried} / ${ANIM_IDS.length}</em></li>
        </ul>
        ${allDone ? `<div class="badge"><span class="big">🕵️</span><b>${T('恐龍末日偵探', 'Dinosaur doom detective')}</b><span>${T('三個任務都完成了！', 'All three missions done!')}</span></div>` : ''}
        <div class="dex"><h3>${T('末日紀錄卡', 'Doom record cards')}<span>${tried} / ${ANIM_IDS.length}</span></h3>
          <div class="row seven">${ANIM_IDS.map((a) => { const v = dsave.seen[a]; return `<button type="button" class="${v ? 'got' : 'locked'}${v === 'live' ? ' live' : ''}${doom.fresh.includes(a) ? ' fresh' : ''}" data-card="${a}" ${v ? '' : 'disabled'}><span class="big">${v ? ANIMAL[a].ico : '❔'}</span><span>${v ? (v === 'live' ? T('活下來', 'Survived') : T('撐不過', 'Died out')) : '?'}</span></button>`; }).join('')}</div>
          ${doom.card ? `<p class="fact">${ANIMAL[doom.card].ico} <b>${L(ANIMAL[doom.card].name)}</b>：${dsave.seen[doom.card] === 'live' ? L(ANIMAL[doom.card].ok) : ANIMAL[doom.card].ok ? T('牠其實活得下來，只是要躲對地方。', 'It can survive, but only in the right place.') : L(ANIMAL[doom.card].no)}</p>` : ''}</div>`;
      panel.querySelectorAll('[data-clue]').forEach((b) => { b.onclick = () => findClue(b.dataset.clue); });
      panel.querySelectorAll('[data-animal]').forEach((b) => { b.onclick = () => selectAnimal(b.dataset.animal); });
      panel.querySelectorAll('[data-refuge]').forEach((b) => { b.onclick = () => placeAt(b.dataset.refuge); b.onmouseenter = b.onfocus = () => { doom.hover = b.dataset.refuge; const n2 = panel.querySelector('.pick-note'); if (n2) n2.textContent = `${T('提示：', 'Tip: ')}${L(REFUGE[doom.hover].text)}`; }; });
      panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { doom.card = doom.card === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); }; });
      $('#goback')?.addEventListener('click', goBack);
      $('#impact')?.addEventListener('click', impact);
      $('#toclues')?.addEventListener('click', toClues);
      $('#fast')?.addEventListener('click', fastForward);
      $('#doomagain')?.addEventListener('click', doomAgain);
      updateDoom();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hunt.showRec = hunt.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    placeSpots(true);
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
  let huntKey = '';
  function updateHunt() {
    if (tab !== 'hunt' || !$('#talk')) return;
    const s = hunt.s, talk = huntTalk(), k = hunt.stage === 'play' ? M.canBite(s) : -1, fast = M.kmh(s.rex.v) > M.SAFE_KMH;
    const canCall = !hunt.demo && !s.called && s.prey.every((p) => p.state === 'graze' || p.state === 'caught');
    const key = `${talk}|${k}|${fast}|${hunt.stage}|${s.called}|${canCall}|${M.inBush(s)}`;
    if (key === huntKey) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#bite')?.classList.toggle('alert', k >= 0 && !(s.prey[k].kind === 'trike' && M.facing(s.prey[k], s.rex)));
    $('#sprint')?.classList.toggle('hot', fast);
    document.querySelectorAll('[data-drive]').forEach((b) => { b.disabled = !canCall; b.classList.toggle('alert', canCall && M.inBush(s) >= 0); });
    canvas?.setAttribute('aria-label', T(`從上面看的草原。${L(LEVEL_TEXT[lvNow().id].name)}：暴龍速度每小時 ${Math.round(M.kmh(s.rex.v))} 公里，剩下 ${Math.ceil(lvNow().time - s.t)} 秒。`, `Plain seen from above. ${L(LEVEL_TEXT[lvNow().id].name)}: T. rex speed ${Math.round(M.kmh(s.rex.v))} km/h, ${Math.ceil(lvNow().time - s.t)} s left.`));
  }
  let doomKey = '';
  function updateDoom() {
    if (tab !== 'doom') return;
    const m = $('#m-month');
    if (m) { m.innerHTML = `${T(`第 ${Math.ceil(doom.month)} 個月`, `Month ${Math.ceil(doom.month)}`)} <small>/ ${M.WINTER}</small>`; $('#m-monthbar').style.width = `${(doom.month / M.WINTER) * 100}%`; }
    const talk = doomTalk(), key = `${talk}|${doom.phase}`;
    if (key !== doomKey) { doomKey = key; const t = $('#talk'); if (t && t.innerHTML !== talk) t.innerHTML = talk; }
    canvas?.setAttribute('aria-label', doom.phase === 'clues' ? T('岩壁的剖面：下面是恐龍時代，中間一層薄薄的黏土，上面是 6600 萬年前以後；左邊是印度的德干熔岩。', 'Rock face: the age of dinosaurs below, a thin clay layer, and the time after 66 million years ago above; on the left, the Deccan lava of India.') : T('6600 萬年前的大地：河邊、地洞、種子堆、森林和平原。', 'The land 66 million years ago: river bank, burrow, seed patch, forest and open plain.'));
  }
  function placeSpots(force) {
    document.querySelectorAll('.spot').forEach((el) => {
      const kind = el.dataset.kind, id = el.dataset.id;
      const show = tab === 'doom' && ((kind === 'clue' && doom.phase === 'clues') || (kind === 'refuge' && doom.phase === 'place'));
      el.hidden = !show; if (!show && !force) return;
      const [x, y] = kind === 'clue' ? CLUE_AT[id] : [zoneX(id), GROUND_Y - (id === 'river' ? -60 : 70)];
      el.style.left = `${sx(x)}px`; el.style.top = `${sy(y)}px`;
      if (kind === 'clue') { const got = dsave.clues.includes(id); el.classList.toggle('on', got); el.firstElementChild.textContent = got ? CLUE[id].ico : '❓'; }
    });
  }
  function setTab(next) {
    if (tab === next) return;
    if (hunt.stage === 'play') resetHunt();
    if (doom.phase === 'impact' || doom.phase === 'winter') { doom.phase = 'place'; doom.t = 0; doom.month = 0; }
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    const eps = [['EP.154', ['下集：小短手、群體狩獵', 'Part 2: tiny arms, pack hunting'], 'https://play.kidsci.app/ep/154/'], ['EP.155', ['恐龍末日：6600 萬年前的滅絕密碼', 'The end of the dinosaurs'], 'https://play.kidsci.app/ep/155/']];
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', 'Experiment game')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 EP.153–155 · ${T('陸地霸主的傳奇', 'Legend of the king of the land')}</p>
          <h1>${T('當一隻<em>雷克斯暴龍</em>', 'Be a <em>T. rex</em>')}</h1>
          <p class="sub">${T('暴龍跑不快，卻是超級獵人：靠鼻子、耳朵和朝前的雙眼，躲在下風處、靠近再撲咬！最後再去破解恐龍消失的謎案。', 'T. rex was no sprinter, yet it was a super hunter: nose, ears and forward-facing eyes, staying downwind, creeping close, then lunging! Then crack the case of the vanishing dinosaurs.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">🦖 ${T('暴龍狩獵', 'T. rex hunt')}<small>${T('躲起來、靠近、撲咬！', 'Hide, creep, lunge!')}</small></span></button>
          <button type="button" role="tab" data-tab="doom" aria-selected="${tab === 'doom'}"><span class="n">2</span><span class="t">☄️ ${T('恐龍末日偵探', 'Dino doom detective')}<small>${T('誰撐得過撞擊冬天？', 'Who survives the impact winter?')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('白堊紀的北美洲', 'Cretaceous North America')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            ${M.CLUES.map((c) => `<button type="button" class="spot" data-kind="clue" data-id="${c}" id="c-${c}" aria-label="${L(CLUE[c].name)}" hidden><span>❓</span></button>`).join('')}
            ${M.REFUGES.map((z) => `<button type="button" class="spot refuge" data-kind="refuge" data-id="${z}" id="z-${z}" aria-label="${L(REFUGE[z].name)}" hidden><span>${REFUGE[z].ico}</span></button>`).join('')}
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('暴龍的三個祕密', 'Three T. rex secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🦷</div><h3>${T('碎骨機大嘴', 'A bone-crushing jaw')}</h3><p>${T('暴龍的牙齒像粗粗的香蕉，不是薄刀片。電腦估計牠後面的牙齒咬下去有 3 萬多牛頓，像 3 公噸多的東西壓下去，連骨頭都能咬碎吞下。', 'T. rex teeth are thick like bananas, not thin blades. Computers estimate its back teeth bit with over 30,000 newtons, like more than 3 tonnes pressing down, enough to crush and swallow bone.')}</p></article>
            <article><div class="ico">👃</div><h3>${T('超級感官', 'Super senses')}</h3><p>${T('管嗅覺的嗅球是吃肉恐龍裡最大的；兩眼朝前，重疊的視野大約 55 度，比老鷹還寬，能判斷距離；內耳適合聽低沉的聲音，像遠方的腳步。', 'Its smell centres were the largest of any meat-eating dinosaur; its forward-facing eyes overlapped by about 55°, wider than a hawk’s, for judging distance; and its inner ear suited deep sounds, like distant footsteps.')}</p></article>
            <article><div class="ico">💪</div><h3>${T('小短手之謎', 'The tiny-arm mystery')}</h3><p>${T('手只有大約一公尺長，卻很有力。科學家猜過：抓住伴侶、從地上撐起來、近身攻擊、慢慢退化的遺物，或是一起吃東西時避免被同伴咬斷。到現在還沒有定論！', 'Its arms were only about a metre long but strong. Scientists have guessed: holding a mate, pushing up off the ground, close-range slashing, a leftover that was shrinking away, or keeping out of the way of a hungry friend’s jaws. Nobody knows for sure yet!')}</p></article>
          </div>
          <p class="more">${T('暴龍大約 6800 萬到 6600 萬年前住在北美洲，大約 12 公尺長，估計有 5 到 9 公噸重。牠有多聰明，科學家還在吵：有人說腦細胞像狒狒，有人說比較像鱷魚。可以確定的是，暴龍的親戚後來演化成了鳥——你窗外的麻雀，就是活下來的恐龍！', 'T. rex lived in North America about 68 to 66 million years ago. It was about 12 metres long and weighed an estimated 5 to 9 tonnes. How clever it was is still argued over: some say baboon-like brain cells, others more like a crocodile. What is certain is that T. rex’s relatives evolved into birds: the sparrow outside your window is a surviving dinosaur!')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》的暴龍三部曲：上集檢查暴龍的大嘴和超級感官，下集解開小短手和群體狩獵之謎，再到 6600 萬年前的犯罪現場破解恐龍滅絕。', 'This experiment game goes with the Science Good Listen T. rex trilogy: part 1 checks out its jaws and super senses, part 2 tackles the tiny arms and pack hunting, and then we visit the crime scene of 66 million years ago to solve the dinosaur extinction.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的恐龍化石島聽故事', 'Listen on Dinosaur Fossil Island')}</a>${eps.map(([ep, t, u]) => `<a class="link-btn alt" href="${u}">🎧 ${ep}｜${L(t)}</a>`).join('')}</div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = ''; doomKey = '';
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    document.querySelectorAll('.spot').forEach((el) => { el.onclick = () => (el.dataset.kind === 'clue' ? findClue(el.dataset.id) : placeAt(el.dataset.id)); });
    const toWorld = (e) => { const b = canvas.getBoundingClientRect(); return [wx(e.clientX - b.left), wy(e.clientY - b.top)]; };
    canvas.onpointerdown = (e) => {
      if (tab !== 'hunt') return;
      if (hunt.stage === 'ready') { startHunt(); return; }
      if (hunt.stage !== 'play' || hunt.demo) return;
      ac(); const [x, y] = toWorld(e), r = hunt.s.rex;
      if (Math.hypot(x - r.x, y - r.y) < 50) { stopRex(); pop(400, 0.06); return; }
      aimAt(x, y); hunt.drag = true;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
    };
    canvas.onpointermove = (e) => { if (tab === 'hunt' && hunt.drag && hunt.stage === 'play') { const [x, y] = toWorld(e); aimAt(x, y); } };
    canvas.onpointerup = canvas.onpointercancel = () => { hunt.drag = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：方向鍵或 WASD 走、Shift 加速、空白鍵或 Enter 撲咬、J／I／K／L 叫年輕暴龍往左／上／下／右趕
  const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1], A: [-1, 0], D: [1, 0], W: [0, -1], S: [0, 1] };
  const held = new Set();
  const syncKeys = () => { let x = 0, y = 0; for (const k of held) { x += DIRS[k][0]; y += DIRS[k][1]; } const was = hunt.keys.x || hunt.keys.y; hunt.keys = { x: clamp(x, -1, 1), y: clamp(y, -1, 1) }; if (was && !hunt.keys.x && !hunt.keys.y) stopRex(); };
  window.addEventListener('keydown', (e) => {
    if (tab !== 'hunt' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (hunt.stage === 'play' && !hunt.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .pad, [data-drive]')) return;
      if (DIRS[e.key]) { held.add(e.key); syncKeys(); e.preventDefault(); }
      else if (e.key === 'Shift') { hunt.sprintKey = true; }
      else if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) bite(); e.preventDefault(); }
      else if ({ j: 1, i: 1, k: 1, l: 1 }[e.key.toLowerCase()] && lvNow().id === 'pack') callTeen({ j: 'w', i: 'n', k: 's', l: 'e' }[e.key.toLowerCase()]);
    } else if (hunt.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startHunt(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (DIRS[e.key]) { held.delete(e.key); syncKeys(); }
    if (e.key === 'Shift') hunt.sprintKey = false;
  });
  window.addEventListener('blur', () => { held.clear(); hunt.keys = { x: 0, y: 0 }; hunt.sprintKey = false; hunt.sprintBtn = false; hunt.drag = false; });

  let timeScale = 1;   // 測試用：可以快轉
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0) * timeScale; last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'hunt') { stepHunt(dt); drawHunt(); } else { stepDoom(dt); if (doom.phase === 'clues') drawClues(); else drawLand(); }
      screen(); placeSpots();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { hunt.lv = unlockedLevel(); resetHunt(); }
  hunt.tx = hunt.s.rex.x; hunt.ty = hunt.s.rex.y;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__rexhunt = { hunt, doom, M, hints, startHunt, retry, demo, bite, callTeen, aimAt, stopRex, selectLevel, setTab, findClue, goBack, selectAnimal, placeAt, impact, fastForward, doomAgain, toClues, play(i) { if (i !== undefined) hunt.lv = i; resetHunt(); hunt.auto = true; startHunt(); hunt.auto = false; }, get records() { return records; }, get best() { return best; }, get dsave() { return dsave; }, get cam() { return cam; }, set speed(v) { timeScale = v; } };
})();
