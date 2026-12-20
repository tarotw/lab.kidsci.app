'use strict';
// 奇異鳥的喙尖雷達——當一隻奇異鳥在漆黑的紐西蘭森林地上找蟲：看不到地下，要靠喙尖的鼻孔聞、
// 喙尖的感覺小窩感覺蟲在土裡動的震動，對準了再戳下去（夜裡的喙尖雷達）。
// 再到奇異鳥研究站：蛋比一比、早成鳥寶寶、最不像鳥的身體、線索偵探（研究站）。規則和數字來自 kiwitip-model.js。
(() => {
  const C = window.CONFIG, M = window.KiwitipModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'game';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.5;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '🪱', name: ['第一頓宵夜', 'The first midnight snack'], short: ['宵夜', 'Snack'] },
    roots: { ico: '🌳', name: ['樹根和深土', 'Roots and deep soil'], short: ['樹根', 'Roots'] },
    rain: { ico: '🌧️', name: ['下雨的夜', 'A rainy night'], short: ['下雨', 'Rain'] },
    egg: { ico: '🥚', name: ['巨蛋媽媽', 'The giant-egg mum'], short: ['巨蛋', 'Big egg'] },
    wild: { ico: '🐣', name: ['2023 威靈頓：野外出生的寶寶', '2023 Wellington: a wild-born chick'], short: ['野外寶寶', 'Wild chick'] },
  };
  const READY = {
    first: ['你是一隻<b>奇異鳥</b>，晚上出來找蟲吃，可是地底下看不到！<b>鼻孔長在喙尖</b>：綠色的氣味越多，蟲越近。走路時喙尖會點地面，<b>感覺小窩</b>感覺到蟲在動，箭頭告訴你蟲在哪一邊。對準了就<b>按住「戳」</b>！吃 3 隻蟲。', 'You are a <b>kiwi</b> hunting worms at night, but you cannot see underground! Your <b>nostrils are at the tip of your bill</b>: the more green scent, the closer the worm. As you walk, your bill tip taps the ground, and its <b>sensory pits</b> feel worms wriggling; the arrow shows which side the worm is on. Line up and <b>hold “Probe”</b>! Eat 3 worms.'],
    roots: ['這裡<b>樹根</b>很多，蟲也住得比較深。戳到樹根，喙會<b>卡住</b>，要連按好幾下才拔得出來。地面<b>鼓起來</b>的地方，下面就是樹根！吃 4 隻。', 'There are lots of <b>roots</b> here, and the worms live deeper. Hit a root and your bill gets <b>stuck</b>: tap again and again to pull it free. Where the ground <b>bulges</b>, there is a root underneath! Eat 4 worms.'],
    rain: ['下雨了！雨滴打在地上也會震動，<b>三個感覺小窩一起跳</b>，分不出蟲在哪。等雨滴的震動小一點，<b>比一比左右哪邊強</b>再戳。天亮前吃 5 隻。', 'It is raining! Raindrops hitting the ground shake it too, so <b>all three sensory pits jump together</b> and you cannot tell where the worm is. Wait for a gap between drops and <b>compare left and right</b> before you probe. Eat 5 before dawn.'],
    egg: ['你是準備生蛋的<b>奇異鳥媽媽</b>！肚子裡的蛋越長越大，最後會佔你體重的 <b>20%</b>。蛋越大，肚子越擠、走得越慢，最後吃不下。趁蛋還小快點吃，吃 6 隻！', 'You are a <b>kiwi mum</b> getting ready to lay! The egg inside you keeps growing until it is <b>20%</b> of your weight. The bigger it gets, the more squashed your stomach and the slower you walk, until you cannot eat at all. Eat 6 worms while the egg is still small!'],
    wild: ['真實故事！2023 年，紐西蘭首都<b>威靈頓</b>的山上，一百多年來第一次有奇異鳥寶寶在野外孵出來。你是剛出生的寶寶，靠<b>蛋黃</b>撐著，要自己找蟲。<b>白鼬</b>是人類帶來的外來掠食者：聽到沙沙聲、看到發亮的眼睛，就快<b>躲進中間的樹洞</b>！吃 5 隻。', 'A true story! In 2023, kiwi chicks hatched in the wild in the hills of <b>Wellington</b>, New Zealand’s capital, for the first time in over a century. You are a newly hatched chick living on your <b>yolk</b>, and you must find worms by yourself. <b>Stoats</b> are predators brought by people: when you hear rustling and see glowing eyes, <b>hide in the hollow log in the middle</b>! Eat 5 worms.'],
  };
  const FAIL = {
    tired: ['<b>累壞了！</b>力氣用光了。一直戳空、卡在樹根，都很花力氣。', '<b>Worn out!</b> You have no strength left. Missing again and again and getting stuck in roots use up a lot of energy.'],
    dawn: ['<b>天亮了！</b>奇異鳥是夜行動物，天亮要回洞裡睡覺，可是還沒吃飽。', '<b>Dawn!</b> Kiwi are nocturnal and go back to their burrows at sunrise, but you are still hungry.'],
    egg: ['<b>蛋太大了！</b>肚子被蛋擠滿，吃不下東西了。真的奇異鳥媽媽生蛋前兩三天也吃不下。', '<b>The egg is too big!</b> It has squashed your stomach and you cannot eat any more. Real kiwi mums cannot eat for the last couple of days before laying, either.'],
    stoat: ['<b>白鼬撲過來了！</b>奇異鳥寶寶趕快逃回洞裡，好險！白鼬是奇異鳥寶寶最大的威脅。', '<b>The stoat pounced!</b> The chick scrambled back to its burrow just in time! Stoats are the biggest danger to kiwi chicks.'],
  };
  const REC = {
    nose: { ico: '👃', name: ['鼻孔在喙尖', 'Nostrils on the tip'], text: ['奇異鳥是<b>全世界唯一鼻孔長在喙尖端</b>的鳥。牠一邊走一邊用長長的喙探地面，像吸塵器一樣聞土裡的蟲。2015 年科學家讀了奇異鳥的基因，發現牠們<b>聞味道的基因</b>特別多樣。', 'The kiwi is <b>the only bird in the world with nostrils at the tip of its bill</b>. It walks along probing the ground, sniffing out worms in the soil like a vacuum cleaner. When scientists read the kiwi genome in 2015, they found an unusually varied set of <b>smell genes</b>.'], how: ['過第 1 關', 'Clear level 1'], date: ['鼻子', 'Nose'] },
    pits: { ico: '〰️', name: ['喙尖的感覺小窩', 'Bill-tip sensory pits'], text: ['2007 年，紐西蘭的科學家發現奇異鳥喙尖有一大群<b>感覺小窩</b>，裡面的受器感覺得到很小的<b>震動和壓力</b>，跟在沙灘上戳沙找蟲的鷸很像。奇異鳥把這種「遠距觸覺」和<b>嗅覺</b>一起用。', 'In 2007, scientists in New Zealand found that a kiwi’s bill tip is covered in <b>sensory pits</b> whose receptors feel tiny <b>vibrations and pressure</b>, much like the bills of sandpipers that probe beaches for worms. Kiwi use this “remote touch” together with <b>smell</b>.'], how: ['過第 2 關', 'Clear level 2'], date: ['2007', '2007'] },
    rain: { ico: '🌙', name: ['夜裡的獵人', 'Night hunter'], text: ['奇異鳥<b>晚上出來找吃的</b>，眼睛很小、視力不太好，主要靠<b>鼻子和喙尖</b>。2015 年的基因研究還發現，牠們有幾個<b>看顏色的基因不能用了</b>，可能是因為一直在黑暗裡生活。', 'Kiwi <b>feed at night</b>. Their eyes are small and their eyesight is poor, so they rely mainly on their <b>nose and bill tip</b>. A 2015 genome study even found that several of their <b>colour-vision genes no longer work</b>, probably because they have lived in the dark for so long.'], how: ['過第 3 關', 'Clear level 3'], date: ['2015', '2015'] },
    egg: { ico: '🥚', name: ['巨蛋之謎', 'The giant egg'], text: ['奇異鳥的蛋平均是媽媽體重的 <b>15%</b>，最大到 <b>20%</b>——像人類媽媽生一個 12 公斤的寶寶！蛋裡大約 <b>65% 是蛋黃</b>（一般鳥蛋只有三四成）。蛋太大，媽媽生蛋前兩三天肚子被擠得吃不下東西。', 'A kiwi egg is on average <b>15%</b> of the mother’s weight, and up to <b>20%</b>: like a human mum having a 12-kilogram baby! About <b>65% of the egg is yolk</b> (most bird eggs are 35–40%). The egg is so big that for the last couple of days before laying, the mother is too squashed to eat.'], how: ['過第 4 關', 'Clear level 4'], date: ['20%', '20%'] },
    wild: { ico: '🐣', name: ['威靈頓的野外寶寶', 'Wellington’s wild chicks'], text: ['2023 年 11 月，保育人員在威靈頓西邊的山上找到兩隻<b>在野外孵出來</b>的奇異鳥寶寶，是一百多年來第一次（有的報導說 150 年）。那裡放了<b>好幾千個陷阱</b>抓白鼬。在沒有保護的地方，95% 以上的寶寶活不到長大；紐西蘭的<b>「巢蛋計畫」</b>會把蛋帶去孵，等寶寶長到大約 1 公斤再放回野外。', 'In November 2023, conservationists found two kiwi chicks that had <b>hatched in the wild</b> in the hills west of Wellington, the first in over a century (some reports say 150 years). Thousands of <b>traps</b> catch stoats there. Where there is no protection, over 95% of chicks never grow up; New Zealand’s <b>Operation Nest Egg</b> hatches eggs in safety and returns the chicks to the wild at about 1 kilogram.'], how: ['過第 5 關', 'Clear level 5'], date: ['2023', '2023'] },
    oops: { ico: '🆘', name: ['奇異鳥的危機', 'Kiwi in trouble'], text: ['累壞、天亮還沒吃飽、被白鼬追——奇異鳥要靠<b>鼻子和喙尖</b>省力氣找食物；寶寶最怕人類帶來的<b>白鼬、貓和狗</b>。', 'Worn out, still hungry at dawn, chased by a stoat: kiwi save energy by finding food with their <b>nose and bill tip</b>, and their chicks are most at risk from the <b>stoats, cats and dogs</b> people brought.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['危機', 'Danger'] },
    eggs: { ico: '⚖️', name: ['蛋比一比', 'Egg sizes'], text: ['奇異鳥的蛋大約是媽媽體重的 <b>15–20%</b>；人類寶寶大約是媽媽的 <b>5.5%</b>；鴕鳥蛋雖然是最大的鳥蛋，卻<b>還不到鴕鳥媽媽體重的 2%</b>。', 'A kiwi egg is about <b>15–20%</b> of its mother’s weight, a human baby about <b>5.5%</b>, and the ostrich egg, though the biggest bird egg of all, is <b>less than 2%</b> of the ostrich mother’s weight.'], how: ['研究站：蛋比一比', 'Lab: egg sizes'], date: ['比例', 'Ratio'] },
    chick: { ico: '🐥', name: ['早成鳥寶寶', 'A ready-made chick'], text: ['奇異鳥寶寶一出生就<b>全身羽毛、眼睛張開</b>，靠肚子裡剩下的<b>大蛋黃</b>撐過頭幾天，大約一週就自己出門找吃的，爸媽不用餵。這叫<b>早成鳥</b>；麻雀寶寶出生時光溜溜、眼睛閉著，要爸媽一直餵。', 'A kiwi chick hatches <b>fully feathered with its eyes open</b>, lives on its big leftover <b>yolk</b> for the first days and goes out to find food by itself at about a week old; its parents never feed it. This is called being <b>precocial</b>. A sparrow chick hatches bare with its eyes closed and must be fed again and again.'], how: ['研究站：早成鳥寶寶', 'Lab: ready-made chicks'], date: ['早成', 'Precocial'] },
    body: { ico: '🪶', name: ['最不像鳥的鳥', 'The least bird-like bird'], text: ['鼻孔在喙尖、臉上有<b>像貓一樣的鬍鬚</b>、翅膀只有大約 <b>3 公分</b>藏在羽毛裡、羽毛鬆鬆的<b>像毛髮</b>、沒有尾巴、腳又粗又有力。難怪奇異鳥被叫做<b>「名譽哺乳動物」</b>！', 'Nostrils at the bill tip, <b>cat-like whiskers</b>, wings only about <b>3 cm</b> long hidden in its feathers, loose feathers <b>like hair</b>, no tail and big strong legs. No wonder the kiwi is called an <b>“honorary mammal”</b>!'], how: ['研究站：不像鳥的身體', 'Lab: a strange body'], date: ['3 cm', '3 cm'] },
    detect: { ico: '🔍', name: ['看不到也找得到', 'Finding the unseen'], text: ['看不到地下，還是找得到線索：<b>氣味</b>範圍大但不準，<b>震動</b>範圍小但很準，比一比左右兩邊就知道方向。震動在土裡傳一點點就變弱。兩種感覺都關掉，就只能<b>亂猜</b>了。', 'You cannot see underground, but you can still find clues: <b>smell</b> reaches far but is rough, while <b>vibration</b> reaches only a short way but is precise, and comparing left and right shows the direction. Vibrations fade quickly in soil. With both senses off, all you can do is <b>guess</b>.'], how: ['研究站：線索偵探', 'Lab: clue detective'], date: ['線索', 'Clues'] },
  };
  const ST_TEXT = {
    eggs: { ico: '⚖️', name: ['蛋比一比', 'Egg sizes'] },
    chick: { ico: '🐥', name: ['早成鳥寶寶', 'Ready-made chicks'] },
    body: { ico: '🪶', name: ['不像鳥的身體', 'A strange body'] },
    detect: { ico: '🔍', name: ['線索偵探', 'Clue detective'] },
  };
  const STATIONS = ['eggs', 'chick', 'body', 'detect'];
  const MOM_TEXT = {
    human: { ico: '🤰', name: ['人類媽媽', 'Human mum'], baby: ['寶寶', 'baby'], fact: ['3 公斤多的寶寶，媽媽大約 60 公斤：大約 <b>5.5%</b>。', 'A baby of just over 3 kg and a mum of about 60 kg: about <b>5.5%</b>.'] },
    ostrich: { ico: '🦢', name: ['鴕鳥媽媽', 'Ostrich mum'], baby: ['蛋', 'egg'], fact: ['鴕鳥蛋大約 1.4 公斤，是最大的鳥蛋，可是鴕鳥媽媽有 100 公斤左右：<b>還不到 2%</b>。', 'An ostrich egg weighs about 1.4 kg, the biggest bird egg, but the mother weighs around 100 kg: <b>less than 2%</b>.'] },
    kiwi: { ico: '🥝', name: ['奇異鳥媽媽', 'Kiwi mum'], baby: ['蛋', 'egg'], fact: ['奇異鳥蛋平均是媽媽體重的 15%，最大到 <b>20%</b>！換成人類，就像生一個 <b>12 公斤</b>的寶寶。', 'A kiwi egg is on average 15% of the mother’s weight, and up to <b>20%</b>! For a human, that would be a <b>12-kilogram</b> baby.'] },
  };
  const CHICK_TEXT = {
    feather: ['一出生就全身毛茸茸的羽毛', 'Hatches covered in fluffy feathers'],
    naked: ['剛孵出來光溜溜、眼睛還閉著', 'Hatches bare with its eyes closed'],
    yolk: ['靠肚子裡的大蛋黃，頭幾天不用吃東西', 'Lives on a big yolk inside it for the first days'],
    fed: ['張大嘴巴，等爸媽一口一口餵', 'Opens wide and waits for its parents to feed it'],
    alone: ['大約一週大就自己出門找蟲吃', 'Goes out to find worms by itself at about a week old'],
    long: ['蛋要孵兩個多月才孵出來', 'Takes over two months to hatch'],
  };
  const CHICK_WHY = {
    feather: ['奇異鳥寶寶一出生就有羽毛，是早成鳥。', 'Kiwi chicks hatch with feathers: they are precocial.'],
    naked: ['麻雀這種「晚成鳥」寶寶剛出生光溜溜的，要窩在巢裡讓爸媽保暖。', 'Sparrows are altricial: their chicks hatch bare and must be kept warm in the nest.'],
    yolk: ['奇異鳥蛋的蛋黃特別多，寶寶出生前把剩下的蛋黃吸進肚子，頭幾天靠它過活。', 'Kiwi eggs are mostly yolk; just before hatching the chick takes in the leftover yolk and lives on it for the first days.'],
    fed: ['麻雀爸媽一天要來回好多趟餵寶寶。', 'Sparrow parents make many trips a day to feed their chicks.'],
    alone: ['奇異鳥寶寶大約五天大開始出洞，一週左右就自己找吃的。', 'Kiwi chicks start leaving the burrow at about five days old and feed themselves at about a week.'],
    long: ['奇異鳥的蛋要孵 65 到 90 天，通常是爸爸孵。', 'Kiwi eggs take 65 to 90 days to hatch, usually incubated by the father.'],
  };
  const BODY_TEXT = {
    nose: { ico: '👃', name: ['喙尖的鼻孔', 'Nostrils on the tip'], fact: ['鼻孔長在<b>喙的最尖端</b>，全世界只有奇異鳥這樣！插進土裡就能直接聞到蟲。', 'The nostrils are at the <b>very tip of the bill</b>: only kiwi have this! Push it into the soil and it smells worms right there.'] },
    whisker: { ico: '🐱', name: ['像貓的鬍鬚', 'Cat-like whiskers'], fact: ['嘴巴旁邊有長長的<b>鬍鬚</b>（其實是特化的羽毛），在黑暗裡幫忙感覺四周，像貓一樣。', 'Long <b>whiskers</b> (really special feathers) grow by its mouth and help it feel its way in the dark, like a cat.'] },
    wing: { ico: '📏', name: ['3 公分的翅膀', 'A 3 cm wing'], fact: ['翅膀只有大約 <b>3 公分</b>，比你的手指還短，藏在羽毛裡看不到，當然不會飛。', 'The wing is only about <b>3 cm</b> long, shorter than your finger, and is hidden under the feathers. Of course it cannot fly.'] },
    feather: { ico: '🪶', name: ['像毛髮的羽毛', 'Hair-like feathers'], fact: ['一般鳥的羽毛有小鉤子勾在一起；奇異鳥的羽毛<b>沒有小鉤子</b>，鬆鬆的像毛髮，保暖，在樹叢裡走也很安靜。', 'Most feathers have tiny hooks that zip them together; kiwi feathers have <b>no hooks</b>, so they are loose like hair: warm, and quiet in the undergrowth.'] },
    leg: { ico: '🦵', name: ['強壯的腳', 'Strong legs'], fact: ['奇異鳥的腳又粗又有力，用來<b>挖洞</b>、跑步，遇到敵人還會用腳爪<b>踢</b>。可是牠沒有尾巴！', 'Kiwi legs are thick and strong for <b>digging burrows</b> and running, and they <b>kick</b> enemies with their claws. And there is no tail!'] },
  };
  const DET_TEXT = {
    both: ['👃 + 〰️ 鼻子和喙尖都打開', '👃 + 〰️ Nose and bill tip on'],
    touch: ['〰️ 只剩喙尖的震動', '〰️ Bill-tip vibration only'],
    none: ['🚫 兩個都關掉', '🚫 Both switched off'],
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-kiwitip-records', []).filter((k) => REC[k]);
  let best = load('kidsci-kiwitip-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-kiwitip-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0, 1), stage: 'ready', left: false, right: false, kLeft: false, kRight: false, probe: false, kProbe: false, cv: null, cvProbe: false, wig: 0, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, gulp: 0, eggT: 0 };
  const rs = { st: 'eggs', momI: 0, guess: {}, g: 0, growing: false, chickI: 0, chickWrong: null, chickLast: null, found: {}, bodySel: null, dRound: 0, dProbes: [], dCur: 50, dFound: false, dQuiz: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-kiwitip-records', records);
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
  function hiss(f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  const kiwiCall = () => { for (let i = 0; i < 3; i++) tone('sine', 1500, 3200, 0.32, 0.07, i * 0.38); };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(kiwiCall, 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const tick = () => tone('triangle', 900, 600, 0.04, 0.03);
  const sniff = () => hiss(2600, 1800, 0.12, 0.03);
  const thump = (k) => tone('sine', 90, 50, 0.12, 0.05 + 0.12 * k);
  const gulp = () => { tone('sine', 300, 900, 0.12, 0.14); tone('sine', 700, 200, 0.18, 0.12, 0.12); hiss(900, 400, 0.1, 0.06, 0.05); };
  const miss = () => { tone('sine', 160, 60, 0.25, 0.2); tone('square', 420, 300, 0.12, 0.04, 0.12); };
  const creak = () => { tone('sawtooth', 140, 95, 0.4, 0.06); hiss(500, 300, 0.3, 0.05); };
  const squeak = () => tone('triangle', 700 + rnd(300), 500, 0.07, 0.05);
  const rustle = () => { for (let i = 0; i < 4; i++) hiss(3000, 1600, 0.09, 0.05, i * 0.1); };
  const snap = () => { tone('square', 1200, 200, 0.08, 0.12); hiss(4000, 1000, 0.08, 0.1); };
  const drip = () => tone('sine', 1500 + rnd(800), 600, 0.05, 0.015);

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 460;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,14,24,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(8,14,24,.72)' } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; const w = ctx.measureText(str).width + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(str, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 110, cw - 110)}px`; el.style.top = `${clamp(py, 96, Math.max(96, ch - 50)) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; }
      else if (p.kind === 'scent') { p.vx = Math.sin(p.rot * 0.7) * 14; }
      else if (p.kind === 'dirt') { p.vy += 380 * dt; }
      else if (p.kind === 'rain') { /* 直直落 */ }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'scent') { ctx.globalAlpha = Math.min(1, a * 1.6) * (p.col || 0.7); ctx.strokeStyle = '#7dffa0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + 5, p.y - 5, p.x, p.y - 10); ctx.quadraticCurveTo(p.x - 5, p.y - 15, p.x, p.y - 20); ctx.stroke(); }
      else if (p.kind === 'ring') { const k = 1 - a; ctx.globalAlpha = a * 0.9; ctx.strokeStyle = p.col || '#ffb45c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (0.3 + k * 1.6), p.r * (0.3 + k * 1.6) * 0.55, 0, 0, 7); ctx.stroke(); }
      else if (p.kind === 'dirt') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#7a5536'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'rain') { ctx.globalAlpha = 0.55 * a; ctx.strokeStyle = '#a9d4ff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 2, p.y + 10); ctx.stroke(); }
      else if (p.kind === 'emoji') { ctx.globalAlpha = Math.min(1, a * 2); text(p.col, p.x, p.y, { size: p.r, outline: null }); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }

  // ---------- 畫一隻奇異鳥（側面；x, y＝腳踩的地面；tip＝喙尖的畫面座標） ----------
  /** o：face 朝向、s 大小、tip [x,y] 喙尖、walk 走路相位、egg 肚子裡的蛋 0–0.2、chick 寶寶、hop 轉身時跳起來、scared */
  function kiwi(x, y, o = {}) {
    const s = o.s || 1, f = o.face || 1, egg = o.egg || 0;
    const bodyR = 26 * s * (1 + egg * 0.9), bx = x, by = y - 30 * s - (o.hop || 0);
    // 腳（粗粗的）
    const ph = o.walk || 0;
    ctx.strokeStyle = '#d9c08a'; ctx.lineCap = 'round'; ctx.lineWidth = 5 * s;
    for (const k of [-1, 1]) {
      const sw = Math.sin(ph + (k > 0 ? 0 : Math.PI)) * 7 * s;
      ctx.beginPath(); ctx.moveTo(bx + k * 6 * s, by + 14 * s); ctx.lineTo(bx + k * 4 * s + sw, y - 2); ctx.stroke();
      ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(bx + k * 4 * s + sw - 5 * s, y - 1); ctx.lineTo(bx + k * 4 * s + sw + 7 * s * f, y - 1); ctx.stroke(); ctx.lineWidth = 5 * s;
    }
    // 身體：梨子形、毛茸茸
    ctx.fillStyle = o.chick ? '#9a7652' : '#7d5c3e';
    ctx.beginPath(); ctx.ellipse(bx - f * 3 * s, by, bodyR * 1.1, bodyR * 0.92, f * -0.12, 0, 7); ctx.fill();
    ctx.strokeStyle = o.chick ? '#b89370' : '#5e432b'; ctx.lineWidth = 1.6 * s;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2, r0 = bodyR * 0.95, xx = bx - f * 3 * s + Math.cos(a) * r0 * 1.1, yy = by + Math.sin(a) * r0 * 0.92;
      ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + Math.cos(a + 0.6) * 5 * s, yy + Math.sin(a + 0.6) * 5 * s + 2 * s); ctx.stroke();
    }
    // 肚子裡的蛋（第 4 關，像Ｘ光一樣看得到）
    if (egg > 0) {
      const er = bodyR * Math.sqrt(egg / 0.2) * 0.72;
      ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(bx - f * 4 * s, by + 4 * s, er * 0.82, er, f * 0.3, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // 頭
    const hx = bx + f * bodyR * 0.85, hy = by - bodyR * 0.55;
    ctx.fillStyle = o.chick ? '#a5815c' : '#866444'; ctx.beginPath(); ctx.arc(hx, hy, 11 * s, 0, 7); ctx.fill();
    // 喙（從頭到喙尖，有一點彎）
    const tx = o.tip ? o.tip[0] : hx + f * 40 * s, ty = o.tip ? o.tip[1] : y;
    const bx0 = hx + f * 8 * s, by0 = hy + 3 * s;
    ctx.strokeStyle = '#e9d6a8'; ctx.lineWidth = 4.2 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.quadraticCurveTo(lerp(bx0, tx, 0.5) + f * 4 * s, lerp(by0, ty, 0.5) - 4 * s, tx, ty); ctx.stroke();
    // 喙尖的鼻孔（小點）
    ctx.fillStyle = '#4a3a24'; ctx.beginPath(); ctx.arc(tx - f * 2 * s, ty - 2.2 * s, 1.3 * s, 0, 7); ctx.fill();
    // 鬍鬚
    ctx.strokeStyle = 'rgba(30,22,14,.8)'; ctx.lineWidth = 1;
    for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(bx0 + f * 12 * s, by0 + k * 6 * s - 4 * s); ctx.stroke(); }
    // 小眼睛
    ctx.fillStyle = '#0c0805'; ctx.beginPath(); ctx.arc(hx + f * 3 * s, hy - 3 * s, 2 * s, 0, 7); ctx.fill();
    if (o.scared) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + f * 3.6 * s, hy - 3.6 * s, 0.8 * s, 0, 7); ctx.fill(); }
  }
  function worm(x, y, s, t, col = '#ff8fa3') {
    ctx.strokeStyle = col; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) { const xx = x + (i - 4) * 3.2 * s, yy = y + Math.sin(t * 6 + i * 0.9) * 2.4 * s; if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
    ctx.stroke();
    ctx.fillStyle = '#c0566c'; ctx.beginPath(); ctx.arc(x + 4 * 3.2 * s, y + Math.sin(t * 6 + 8 * 0.9) * 2.4 * s, 2.8 * s, 0, 7); ctx.fill();
  }
  /** 白鼬：細長身體、白肚子、尾巴尖黑黑的。 */
  function stoat(x, y, s, dir, run) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
    const b = run ? Math.sin(time * 18) * 3 : 0;
    ctx.fillStyle = '#8a5a32';
    ctx.beginPath(); ctx.ellipse(0, -12 + b * 0.3, 26, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2ead8'; ctx.beginPath(); ctx.ellipse(8, -8 + b * 0.3, 14, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a5a32'; ctx.beginPath(); ctx.ellipse(26, -16 + b * 0.4, 9, 7, 0.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(22, -23, 3.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#1b1208'; ctx.beginPath(); ctx.arc(34, -15, 2, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffde59'; ctx.beginPath(); ctx.arc(28, -18, 1.8, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a5a32'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, -14); ctx.quadraticCurveTo(-36, -18 - b, -42, -10); ctx.stroke();
    ctx.strokeStyle = '#1b1208'; ctx.beginPath(); ctx.moveTo(-40, -12); ctx.lineTo(-44, -8); ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#6e4626';
    for (const k of [-14, 14]) { ctx.beginPath(); ctx.moveTo(k, -6); ctx.lineTo(k + (run ? Math.sin(time * 18 + k) * 5 : 0), 0); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- 玩法一：夜裡的喙尖雷達 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv, cg.tries), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, left: false, right: false, kLeft: false, kRight: false, probe: false, kProbe: false, cv: null, cvProbe: false, wig: 0, demo: false, auto: false, flash: 0, result: null, gulp: 0 });
    parts.length = 0;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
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
    cg.left = cg.right = cg.kLeft = cg.kRight = cg.probe = cg.kProbe = cg.cvProbe = false; cg.cv = null;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(cw / 2, ch * 0.45); fanfare(); cg.flash = 0.5;
      floatText(lvNow().id === 'wild' ? T('🐣 平安長大！', '🐣 Safe and growing!') : lvNow().id === 'egg' ? T('🥚 準備好生蛋了！', '🥚 Ready to lay!') : T('🪱 吃飽了！', '🪱 Full up!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-kiwitip-stars', best); }
        unlock(['nose', 'pits', 'rain', 'egg', 'wild'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText({ tired: T('😵 累壞了！', '😵 Worn out!'), dawn: T('🌅 天亮了！', '🌅 Dawn!'), egg: T('🥚 吃不下了！', '🥚 No room left!'), stoat: T('🦡 白鼬！', '🦡 Stoat!') }[res], cw / 2, ch * 0.3, true);
      if (!cg.demo) unlock('oops');
    }
    renderPanel();
  }
  /** 玩家的輸入：按鈕、鍵盤、畫布（手指在哪，喙尖就走到哪；手指在地底下＝走到了就戳）。 */
  function playerInput() {
    const s = cg.s;
    let move = (cg.right || cg.kRight ? 1 : 0) - (cg.left || cg.kLeft ? 1 : 0), probe = cg.probe || cg.kProbe;
    if (cg.cv !== null && !move) {
      const dx = cg.cv - M.tipX(s);
      if (Math.abs(dx) > 0.6) move = Math.sign(dx) * clamp(Math.abs(dx) / 3, 0.25, 1);
      if (cg.cvProbe && Math.abs(dx) <= 1.2) { move = 0; probe = true; }
      if (s.d > 0 && cg.cvProbe) { move = 0; probe = true; }
    }
    const wiggle = cg.wig > 0; if (wiggle) cg.wig--;
    return { move, probe, wiggle };
  }
  function demoInput() {
    const inp = M.autopilot(cg.s, cg.lv);
    if (cg.demo) inp.move = (inp.move || 0) * 0.55;
    return inp;
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt); cg.gulp = Math.max(0, cg.gulp - dt);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto, Lv = lvNow();
    cg.acc += dt * (cg.auto ? 2 : 1);
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const inp = auto ? demoInput() : playerInput();
      cg.s = M.step(cg.s, inp, DT, cg.lv);
      const s = cg.s, tx = W.sx(M.tipX(s));
      for (const e of s.ev) {
        if (e === 'tap') { tick(); if (s.read.C > 4) puff(tx, W.groundY, 0, 0, 'ring', 14 + s.read.C * 0.4, 0.45, '#ffb45c'); }
        else if (e === 'touch') { tick(); for (let i = 0; i < 4; i++) puff(tx, W.groundY, rnd(-40, 40), rnd(-120, -60), 'dirt', 2, 0.5); }
        else if (e === 'catch') { gulp(); cg.gulp = 0.7; buzz(30); floatText(T('🪱 吃到了！', '🪱 Got one!'), tx, W.groundY - 50); for (let i = 0; i < 8; i++) puff(tx, W.groundY, rnd(-60, 60), rnd(-160, -60), 'dirt', rnd(2, 3.5), 0.7); if (s.eaten >= Lv.goal - 1 && s.eaten < Lv.goal) ding(); }
        else if (e === 'miss') { miss(); shake = 0.2; buzz(60); floatText(T('💨 戳空了！好累', '💨 Missed! Tiring'), tx, W.groundY - 40); }
        else if (e === 'stuck') { creak(); shake = 0.3; buzz([40, 30, 40]); floatText(T('🌳 卡在樹根！連按拔出來', '🌳 Stuck in a root! Tap to pull'), cw / 2, ch * 0.24, true); }
        else if (e === 'wiggle') { squeak(); for (let i = 0; i < 3; i++) puff(tx, W.groundY, rnd(-30, 30), rnd(-80, -30), 'dirt', 2, 0.4); }
        else if (e === 'free') { pop(700, 0.12); floatText(T('💪 拔出來了！', '💪 Free!'), tx, W.groundY - 40); }
        else if (e === 'full') { tone('sine', 300, 200, 0.3, 0.1); floatText(T('🥚 肚子塞不下了！', '🥚 No room in my tummy!'), tx, W.groundY - 50); }
        else if (e === 'turn') { tick(); }
        else if (e === 'warn') { rustle(); buzz([30, 40, 30]); floatText(T('👀 沙沙沙…快躲進樹洞！', '👀 Rustle… hide in the log!'), cw / 2, ch * 0.22, true); }
        else if (e === 'stoat') { rustle(); }
        else if (e === 'sniff') { hiss(1200, 800, 0.4, 0.05); }
        else if (e === 'leave') { floatText(T('🦡 白鼬走掉了', '🦡 The stoat left'), cw / 2, ch * 0.22); pop(600, 0.08); }
        else if (e === 'trap') { snap(); cg.flash = 0.2; buzz(50); floatText(T('🪤 啪！陷阱抓到白鼬', '🪤 Snap! A trap caught the stoat'), cw / 2, ch * 0.22, true); }
        else if (e === 'pounce') { tone('sawtooth', 900, 1600, 0.25, 0.06); }
      }
      if (s.res) { finish(s.res); break; }
    }
    if (cg.stage !== 'play') return;
    const s = cg.s, tx = W.sx(M.tipX(s));
    // 氣味：從蟲上面的土裡飄出來（離喙尖近才看得到，左右會散開，不精準）
    for (const w of s.worms) {
      if (w.eaten) continue;
      const k = M.smellA(M.tipX(s) - w.x) / 100;
      if (k > 0.08 && Math.random() < dt * 9 * k) puff(W.sx(w.x + gauss() * 6), W.groundY - 2, 0, rnd(-26, -14), 'scent', 1, rnd(1, 1.6), 0.35 + 0.6 * k);
    }
    if (s.read.smell > 35 && Math.floor(time * 3) !== Math.floor((time - dt) * 3)) sniff();
    // 震動：喙尖碰到土的時候，感覺小窩一跳一跳
    if (s.touching && Math.floor(time * 4) !== Math.floor((time - dt) * 4)) {
      const big = Math.max(s.read.L, s.read.C, s.read.R) - (s.read.rain || 0);
      if (big > 3) { puff(tx, W.groundY + s.d * W.DY, 0, 0, 'ring', 10 + big * 0.5, 0.5, '#ffb45c'); thump(clamp(big / 50, 0, 1)); }
    }
    if (Lv.rain) {
      if (Math.random() < dt * 60) puff(rnd(cw), rnd(-20, W.groundY - 20), -20, 420, 'rain', 1, 0.4);
      if (s.touching && s.rainAmp > 20 && Math.random() < dt * 8) puff(tx + rnd(-30, 30), W.groundY, 0, 0, 'ring', 18, 0.4, '#8fc4ff');
      if (Math.random() < dt * 6) drip();
    }
    updatePlay();
  }

  // ---------- 畫「夜裡的喙尖雷達」 ----------
  const W = { groundY: 0, DY: 1, PX: 10, sx: (x) => x, U: 1 };
  function layout() {
    W.U = clamp(Math.min(cw / 640, ch / 460), 0.55, 1.3);
    W.groundY = Math.round(ch * (narrow ? 0.44 : 0.45));
    W.PX = 10; W.DY = (ch - W.groundY - 18) / 12.5;
    W.sx = (x) => W.PX + (x / 100) * (cw - 2 * W.PX);
  }
  const W2X = (px) => ((px - W.PX) / (cw - 2 * W.PX)) * 100;
  function drawScene() {
    const s = cg.s, Lv = lvNow(), gy = W.groundY, U = W.U;
    const dawn = clamp((s.t - (Lv.dur - 12)) / 12, 0, 1);
    // 夜空（快天亮時變亮）
    const g = ctx.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, mix('#070d22', '#3a4a7a', dawn)); g.addColorStop(1, mix(Lv.rain ? '#17233a' : '#152a2e', '#c98a6a', dawn));
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, gy);
    if (!Lv.rain) { for (let i = 0; i < 46; i++) { const x = (i * 97.3) % cw, y = (i * 41.7) % (gy * 0.8); ctx.globalAlpha = (1 - dawn) * (0.35 + 0.35 * Math.sin(time * 2 + i)); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1.6, 1.6); } ctx.globalAlpha = 1; }
    // 月亮
    if (!Lv.rain) { ctx.fillStyle = 'rgba(255,248,214,.9)'; ctx.beginPath(); ctx.arc(cw * 0.74, gy * 0.32, 15 * U, 0, 7); ctx.fill(); ctx.fillStyle = mix('#0c1630', '#3a4a7a', dawn); ctx.beginPath(); ctx.arc(cw * 0.74 + 6 * U, gy * 0.32 - 4 * U, 13 * U, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(40,52,74,.9)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse((i * 0.2 + 0.05) * cw, gy * 0.18 + (i % 2) * 10, 90 * U, 26 * U, 0, 0, 7); ctx.fill(); } }
    // 遠方的森林、樹蕨（紐西蘭的銀蕨）
    for (const [k, col, h] of [[0, '#0f2a24', 0.48], [1, '#0b211b', 0.7]]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, gy);
      for (let x = -40; x <= cw + 40; x += 30) ctx.lineTo(x, gy - gy * (1 - h) * 0.6 - (Math.sin(x * 0.04 + k * 2) * 0.5 + 0.5) * 34 * U);
      ctx.lineTo(cw, gy); ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 4; i++) fern(((i * 0.29 + 0.08) % 1) * cw, gy, (0.8 + (i % 2) * 0.35) * U, '#163d2c');
    // 樹（樹根從樹幹往兩邊長）
    for (const r of s.roots) {
      const cx = W.sx((r.x0 + r.x1) / 2), tw = 14 * U;
      ctx.fillStyle = '#2a1d12'; ctx.beginPath(); ctx.moveTo(cx - tw, gy + 2); ctx.lineTo(cx - tw * 0.6, 0); ctx.lineTo(cx + tw * 0.6, 0); ctx.lineTo(cx + tw, gy + 2); ctx.closePath(); ctx.fill();
    }
    // 地面和土
    const sg = ctx.createLinearGradient(0, gy, 0, ch);
    sg.addColorStop(0, Lv.rain ? '#3f2c1c' : '#4a3422'); sg.addColorStop(1, '#1d130b');
    ctx.fillStyle = sg; ctx.fillRect(0, gy, cw, ch - gy);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 70; i++) { const x = (i * 71.3) % cw, y = gy + 8 + ((i * 37.9) % (ch - gy - 10)); ctx.beginPath(); ctx.arc(x, y, 1.5 + (i % 3), 0, 7); ctx.fill(); }
    // 樹根（暗暗的，地面會鼓起來）
    for (const r of s.roots) {
      const x0 = W.sx(r.x0), x1 = W.sx(r.x1), yy = gy + r.depth * W.DY, cx = (x0 + x1) / 2;
      ctx.strokeStyle = 'rgba(120,82,48,.75)'; ctx.lineWidth = Math.max(5, 7 * U); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, yy + 4); ctx.bezierCurveTo(x0 + (x1 - x0) * 0.3, yy - 4, x1 - (x1 - x0) * 0.3, yy + 6, x1, yy); ctx.stroke();
      ctx.lineWidth = Math.max(3, 4 * U); ctx.beginPath(); ctx.moveTo(cx, gy); ctx.lineTo(cx + 4, yy); ctx.stroke();
      ctx.fillStyle = '#5a4128'; ctx.beginPath(); ctx.ellipse(cx, gy + 1, (x1 - x0) / 2 + 6, 6 * U, 0, Math.PI, 0); ctx.fill();
    }
    // 落葉層
    ctx.fillStyle = '#3c5a2a'; for (let x = 0; x < cw; x += 22) { ctx.beginPath(); ctx.ellipse(x + 8, gy + 1, 12, 4, 0, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = '#6b4a2a'; for (let x = 11; x < cw; x += 37) { ctx.beginPath(); ctx.ellipse(x, gy - 1, 5, 2, 0.4, 0, 7); ctx.fill(); }
    // 第 5 關：中間的樹洞、陷阱
    if (Lv.stoats) {
      for (const tp of M.TRAPS) { const x = W.sx(tp); ctx.fillStyle = '#7a5a34'; rrect(x - 16 * U, gy - 14 * U, 32 * U, 14 * U, 3); ctx.fill(); ctx.fillStyle = '#1a1209'; rrect(x - 6 * U, gy - 10 * U, 12 * U, 10 * U, 2); ctx.fill(); }
    }
    // 天亮
    if (dawn > 0) { ctx.fillStyle = `rgba(255,180,120,${dawn * 0.18})`; ctx.fillRect(0, 0, cw, gy); }
  }
  function fern(x, y, s, col) {
    ctx.strokeStyle = '#1d140c'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3 * s, y - 70 * s); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3 * s;
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.45; ctx.beginPath(); ctx.moveTo(x + 3 * s, y - 70 * s); ctx.quadraticCurveTo(x + 3 * s + Math.cos(a) * 30 * s, y - 70 * s + Math.sin(a) * 30 * s - 10 * s, x + 3 * s + Math.cos(a) * 52 * s, y - 70 * s + Math.sin(a) * 40 * s + 18 * s); ctx.stroke(); }
  }
  function mix(a, b, k) { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k, 0, 1)))).join(',')})`; }
  function drawLog() {
    const x = W.sx(M.BURROW), gy = W.groundY, U = W.U, w = 60 * U, h = 34 * U;
    ctx.fillStyle = '#4a3220'; rrect(x - w, gy - h, w * 2, h, h / 2); ctx.fill();
    ctx.fillStyle = '#5e4129'; ctx.beginPath(); ctx.ellipse(x + w - 4, gy - h / 2, 8 * U, h / 2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3a2616'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - w + 12 + i * 22 * U, gy - h + 4); ctx.lineTo(x - w + 20 + i * 22 * U, gy - 4); ctx.stroke(); }
    ctx.fillStyle = '#2f7a3e'; ctx.beginPath(); ctx.ellipse(x - w * 0.4, gy - h, 16 * U, 6 * U, 0, 0, 7); ctx.fill();
  }
  function drawLogHole() {
    const x = W.sx(M.BURROW), gy = W.groundY, U = W.U;
    ctx.fillStyle = '#120a05'; ctx.beginPath(); ctx.ellipse(x, gy - 2, 24 * U, 18 * U, 0, Math.PI, 0); ctx.fill();
    text('🏠', x, gy - 52 * U, { size: 15 * U + 4, outline: null });
  }
  function drawHud() {
    const s = cg.s, Lv = lvNow(), bw = Math.min(narrow ? 140 : 210, cw * 0.4), x = 10, y = 10;
    ctx.fillStyle = 'rgba(8,14,24,.78)'; rrect(x, y, bw, 30, 15); ctx.fill();
    text(Lv.chick ? '🥚' : '💪', x + 16, y + 15.5, { size: 15, outline: null });
    const bx = x + 32, bwi = bw - 74, e = clamp(s.E / 100, 0, 1);
    ctx.fillStyle = '#1b2738'; rrect(bx, y + 9, bwi, 12, 6); ctx.fill();
    ctx.fillStyle = s.E < 15 ? '#ff5a3d' : s.E < 35 ? '#ffd34d' : '#5be28a'; rrect(bx, y + 9, Math.max(6, bwi * e), 12, 6); ctx.fill();
    text(`${Math.round(s.E)}`, x + bw - 20, y + 15.5, { size: 13, outline: null, color: s.E < 15 ? '#ffb4a8' : '#fff' });
    const left = Math.max(0, Math.ceil(Lv.dur - s.t));
    chip(`${Lv.egg ? '🥚' : '🌙'} ${left} ${T('秒', 's')}`, cw - 62, y + 2, { align: 'right', size: 13, color: left < 12 ? '#ffb4a8' : '#fff' });
    chip(`🎯 ${goalText()}`, cw / 2, y + 38, { align: 'center', size: narrow ? 11.5 : 13, color: '#fff3d6' });
  }
  function goalText() {
    const s = cg.s, Lv = lvNow(), out = [`🪱 ${Math.min(s.eaten, Lv.goal)}/${Lv.goal}${s.eaten >= Lv.goal ? ' ✓' : ''}`, `💨 ${s.misses}`];
    if (Lv.egg) out.push(`🥚 ${Math.round(s.egg * 100)}%`);
    return out.join('  ·  ');
  }
  /** 左下角的感官面板：鼻子（氣味）＋三個感覺小窩（左、中、右）。 */
  function drawSense() {
    const s = cg.s, rd = s.read, w = narrow ? 150 : 178, h = 62, x = 8, y = ch - h - 8;
    ctx.fillStyle = 'rgba(8,14,24,.82)'; rrect(x, y, w, h, 12); ctx.fill();
    text('👃', x + 14, y + 17, { size: 14, outline: null });
    ctx.fillStyle = '#1b2738'; rrect(x + 28, y + 11, w - 40, 11, 5); ctx.fill();
    ctx.fillStyle = '#7dffa0'; rrect(x + 28, y + 11, Math.max(5, (w - 40) * clamp(rd.smell / 100, 0, 1)), 11, 5); ctx.fill();
    text('〰️', x + 14, y + 44, { size: 14, outline: null });
    const pw = (w - 46) / 3, rain = rd.rain || 0;
    [rd.L, rd.C, rd.R].forEach((v, i) => {
      const k = clamp(Math.sqrt(Math.max(0, v) / 50), 0, 1), px = x + 28 + i * (pw + 3), ph = 24;
      ctx.fillStyle = '#1b2738'; rrect(px, y + 32, pw, ph, 5); ctx.fill();
      ctx.fillStyle = rain > 0.45 * Math.max(rd.L, rd.C, rd.R) && rain > 2 ? '#8fc4ff' : '#ffb45c';
      rrect(px, y + 32 + ph * (1 - k), pw, Math.max(3, ph * k), 5); ctx.fill();
      text([T('左', 'L'), T('中', 'M'), T('右', 'R')][i], px + pw / 2, y + 44, { size: 10.5, color: 'rgba(255,255,255,.75)', outline: null });
    });
  }
  /** 喙尖上方的箭頭：蟲在哪一邊。 */
  function dirInfo() {
    const s = cg.s;
    if (!(s.read.fresh < 0.6)) return null;
    const d = M.vibDir(s.read);
    if (d === null) return null;
    if (d === 'rain') return { k: 'rain', txt: T('💧 雨滴在搗亂', '💧 Raindrops!') };
    if (d === 0) return { k: 'here', txt: T('⬇️ 就在下面！戳', '⬇️ Right below! Probe') };
    return { k: d, txt: d > 0 ? T('蟲在右邊 ➡️', 'Worm to the right ➡️') : T('⬅️ 蟲在左邊', '⬅️ Worm to the left') };
  }
  function drawHint() {
    const s = cg.s, Lv = lvNow(), gy = W.groundY;
    if (cg.stage === 'ready') {
      const a = 0.6 + 0.4 * Math.sin(time * 4); ctx.globalAlpha = a;
      text(T('👆 按住左右：走路　👇 按住地底下：戳', '👆 Hold left/right: walk  👇 Hold below ground: probe'), cw / 2, gy + 28, { size: narrow ? 12 : 15, color: '#ffd56a' });
      ctx.globalAlpha = 1; return;
    }
    if (cg.stage !== 'play') return;
    const tx = W.sx(M.tipX(s)), di = dirInfo();
    let msg = null, col = '#ffd56a';
    if (s.stuck) { msg = T(`🌳 卡住了！連按 ${s.stuckN} 下拔出來`, `🌳 Stuck! Tap ${s.stuckN} more times`); col = '#ff9a6a'; }
    else if (M.stoatNear(s) && !s.inBurrow) { msg = T('🦡 快躲進中間的樹洞！', '🦡 Hide in the log in the middle!'); col = '#ff9a6a'; }
    else if (s.inBurrow && M.stoatNear(s)) msg = T('🤫 躲好，別出來…', '🤫 Stay hidden…');
    else if (di) { msg = di.txt; col = di.k === 'here' ? '#7dffa0' : di.k === 'rain' ? '#8fc4ff' : '#ffd56a'; }
    else if (s.read.smell > 40) msg = T('👃 好香！慢慢走，讓喙尖點地面', '👃 Smells good! Walk slowly and tap');
    else msg = T('👃 跟著綠色的氣味走', '👃 Follow the green scent');
    // 箭頭畫在喙尖上方
    if (di && di.k !== 'rain' && !s.stuck) {
      const ay = gy - 70 * W.U;
      ctx.save(); ctx.translate(tx, ay); ctx.fillStyle = di.k === 'here' ? '#7dffa0' : '#ffd56a';
      const b = Math.sin(time * 8) * 3;
      ctx.beginPath();
      if (di.k === 'here') { ctx.moveTo(-9, -10 + b); ctx.lineTo(9, -10 + b); ctx.lineTo(0, 4 + b); }
      else { const d = di.k; ctx.moveTo(d * (12 + b), 0); ctx.lineTo(d * (-2 + b), -9); ctx.lineTo(d * (-2 + b), 9); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    if (msg) text(msg, cw / 2 + (narrow ? 40 : 0), Math.min(ch - 88, gy + 24), { size: narrow ? 13 : 16, color: col });
  }
  function drawGame() {
    screen(); layout();
    const s = cg.s, Lv = lvNow(), gy = W.groundY;
    const shx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(shx, shy);
    drawScene();
    if (Lv.stoats) drawLogHole();
    const showAll = cg.stage === 'fail' || cg.stage === 'top';
    // 結束後把蟲揭開
    for (const w of s.worms) {
      if (w.eaten) continue;
      if (showAll) { const k = clamp(cg.endT * 2, 0, 1); ctx.globalAlpha = k; worm(W.sx(w.x), gy + w.depth * W.DY, W.U * 0.9, time); ctx.globalAlpha = 1; }
    }
    // 瞄準線：喙尖往下的虛線
    const tipx = W.sx(M.tipX(s)), tipy = gy + s.d * W.DY;
    if (cg.stage === 'play' || cg.stage === 'ready') {
      ctx.strokeStyle = 'rgba(255,180,92,.55)'; ctx.setLineDash([5, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tipx, gy + 3); ctx.lineTo(tipx, gy + M.DMAX * W.DY); ctx.stroke(); ctx.setLineDash([]);
      // 喙尖感覺到的範圍（淡淡的光）
      if (s.touching) { const rg = ctx.createRadialGradient(tipx, tipy, 2, tipx, tipy, 40 * W.U); rg.addColorStop(0, 'rgba(255,200,120,.35)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(tipx, tipy, 40 * W.U, 0, 7); ctx.fill(); }
    }
    // 奇異鳥
    const kx0 = s.turn > 0 && s.turnFrom !== undefined ? lerp(s.turnFrom, s.x, 1 - s.turn / M.TURN) : s.x;
    const hop = s.turn > 0 ? Math.sin((1 - s.turn / M.TURN) * Math.PI) * 14 * W.U : 0;
    const sz = W.U * (Lv.chick ? 0.95 : 1.3);
    const inLog = s.inBurrow;
    kiwi(W.sx(kx0), gy, { s: sz, face: s.face, tip: [tipx, tipy], walk: s.x * 1.6, egg: Lv.egg ? s.egg : 0, chick: Lv.chick, hop, scared: M.stoatNear(s) || cg.result === 'stoat' });
    // 吃到的蟲掛在喙尖
    if (cg.gulp > 0) { ctx.globalAlpha = clamp(cg.gulp * 2, 0, 1); worm(tipx, gy - 6 - (0.7 - cg.gulp) * 30, W.U * 0.8, time * 2); ctx.globalAlpha = 1; }
    // 感覺小窩（喙尖的三個點）
    if (s.touching) { const rd = s.read; [rd.L, rd.C, rd.R].forEach((v, i) => { ctx.fillStyle = `rgba(255,${180 - clamp(v, 0, 60)},90,${0.4 + clamp(v / 50, 0, 0.6)})`; ctx.beginPath(); ctx.arc(tipx + (i - 1) * 5 * W.U, tipy + 3, 2.4 + clamp(v / 20, 0, 3), 0, 7); ctx.fill(); }); }
    if (Lv.stoats) { drawLog(); if (inLog) text('🥝', W.sx(M.BURROW), gy - 46 * W.U, { size: 14 * W.U + 4, outline: null }); }
    // 白鼬
    for (const q of s.stoats) {
      if (q.phase === 'warn') { const ex = q.from > 0 ? cw - 18 : 18, a = 0.5 + 0.5 * Math.sin(time * 10); ctx.fillStyle = `rgba(255,230,90,${a})`; for (const k of [-5, 5]) { ctx.beginPath(); ctx.arc(ex + k, gy - 18, 3, 0, 7); ctx.fill(); } }
      else if (q.phase === 'run' || q.phase === 'sniff' || q.phase === 'leave') stoat(W.sx(q.x), gy, W.U * 0.9, q.phase === 'leave' ? q.from : -q.from, q.phase !== 'sniff');
      else if (q.phase === 'trapped' && q.gone < 2.5) { const x = W.sx(q.x); ctx.globalAlpha = clamp(1 - (q.gone - 1.5), 0, 1); text('🪤', x, gy - 26 * W.U, { size: 22 * W.U + 4, outline: null }); text('✓', x + 18, gy - 40 * W.U, { size: 18, color: '#7dffa0' }); ctx.globalAlpha = 1; }
    }
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    drawHud(); drawSense(); drawHint();
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.35)'; ctx.fillRect(0, 0, cw, ch);
      text(L(LEVEL_TEXT[Lv.id].name), cw / 2, ch * 0.3, { size: narrow ? 19 : 28, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.3 + (narrow ? 28 : 36), { size: narrow ? 13 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：奇異鳥研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const NV = () => VIEW.w;
  function toView(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - vx) / vs, (e.clientY - r.top - vy) / vs]; }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; rs.growing = false; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-kiwitip-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function wrong() { tone('square', 220, 160, 0.2, 0.05); buzz(30); }
  function nightBg() {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#0b1730'); g.addColorStop(1, '#13261f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, NV(), VIEW.h);
  }

  // 蛋比一比
  const momNow = () => M.EGGS[Math.min(rs.momI, M.EGGS.length - 1)];
  function growStart() { if (rs.momI >= M.EGGS.length || rs.guess[momNow().id] !== undefined) return; ac(); rs.growing = true; rs.g = 0; }
  function growStop() {
    if (!rs.growing) return; rs.growing = false;
    const m = momNow(); rs.guess[m.id] = Math.round(rs.g * 10) / 10;
    if (M.eggOk(m.id, rs.g)) { ding(); confetti(cw / 2, ch * 0.45); } else wrong();
    renderPanel();
  }
  function nextMom() { if (rs.guess[momNow().id] === undefined) return; rs.momI++; pop(600, 0.1); if (rs.momI >= M.EGGS.length) labCard('eggs'); else renderPanel(); }
  function momShape(id, x, y, s) {
    // 回傳肚子的位置和大小，畫出媽媽
    if (id === 'human') {
      ctx.fillStyle = '#c9a1e8'; ctx.beginPath(); ctx.ellipse(x, y, 70 * s, 110 * s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(x, y - 150 * s, 40 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#4a2d1a'; ctx.beginPath(); ctx.arc(x, y - 162 * s, 40 * s, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#f0c8a0'; ctx.lineWidth = 16 * s; ctx.lineCap = 'round'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * 22 * s, y + 100 * s); ctx.lineTo(x + k * 26 * s, y + 175 * s); ctx.stroke(); }
      return { x, y: y + 10 * s, rx: 70 * s, ry: 110 * s };
    }
    if (id === 'ostrich') {
      ctx.strokeStyle = '#e8c9b0'; ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * 20 * s, y + 40 * s); ctx.lineTo(x + k * 28 * s, y + 175 * s); ctx.stroke(); }
      ctx.fillStyle = '#4a3d36'; ctx.beginPath(); ctx.ellipse(x, y, 95 * s, 62 * s, -0.08, 0, 7); ctx.fill();
      ctx.fillStyle = '#efe7da'; ctx.beginPath(); ctx.ellipse(x - 80 * s, y - 14 * s, 30 * s, 22 * s, 0.4, 0, 7); ctx.fill();
      ctx.strokeStyle = '#e8c9b0'; ctx.lineWidth = 12 * s; ctx.beginPath(); ctx.moveTo(x + 70 * s, y - 30 * s); ctx.quadraticCurveTo(x + 95 * s, y - 120 * s, x + 80 * s, y - 175 * s); ctx.stroke();
      ctx.fillStyle = '#e8c9b0'; ctx.beginPath(); ctx.arc(x + 82 * s, y - 182 * s, 14 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#0c0805'; ctx.beginPath(); ctx.arc(x + 86 * s, y - 186 * s, 3 * s, 0, 7); ctx.fill();
      return { x, y, rx: 95 * s, ry: 62 * s };
    }
    kiwi(x - 10 * s, y + 85 * s, { s: 2.9 * s, face: 1 });
    return { x: x - 18 * s, y: y - 2 * s, rx: 75 * s, ry: 63 * s };
  }
  function drawEggs() {
    nightBg(); view();
    const W0 = NV(), done = rs.momI >= M.EGGS.length, m = momNow(), id = m.id;
    // 左邊：現在的媽媽
    const cx = W0 < 700 ? W0 / 2 : 330, cy = W0 < 700 ? 238 : 310, s = W0 < 700 ? 0.85 : 1.15;
    if (!done) {
      const belly = momShape(id, cx, cy, s);
      const g = rs.growing ? rs.g : rs.guess[id] ?? 0;
      // 蛋（或寶寶）佔身體面積的比例 ≈ 體重比例（示意）
      const area = Math.PI * belly.rx * belly.ry, ea = (g / 100) * area * 1.3, er = Math.sqrt(ea / Math.PI);
      if (g > 0) { ctx.fillStyle = id === 'human' ? '#ffd9c0' : '#fff6e0'; ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(belly.x, belly.y, er * 0.85, er * 1.12, 0.2, 0, 7); ctx.fill(); ctx.stroke(); }
      if (rs.guess[id] !== undefined) {
        const ta = (m.pct / 100) * area * 1.3, tr = Math.sqrt(ta / Math.PI);
        ctx.setLineDash([8, 6]); ctx.strokeStyle = '#7dffa0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(belly.x, belly.y, tr * 0.85, tr * 1.12, 0.2, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        vtext(T(`真的：大約 ${m.pct}%`, `Real: about ${m.pct}%`), cx, cy + (W0 < 700 ? 200 : 215) * s, { color: '#7dffa0', size: 26 });
      }
      vtext(`${L(MOM_TEXT[id].name)}　${T('你猜', 'Your guess')} ${g.toFixed(1)}%`, cx, 40, { size: 28, color: '#fff3d6' });
    }
    // 右邊（或下面）：長條圖
    const bx = W0 < 700 ? 70 : 620, by = W0 < 700 ? 472 : 140, bw = W0 < 700 ? W0 - 140 : 330;
    vtext(T('蛋（寶寶）佔媽媽體重', 'Egg (baby) vs mum’s weight'), bx + bw / 2, by - 20, { size: 20, color: '#cfe3f1' });
    M.EGGS.forEach((e, i) => {
      const yy = by + i * (W0 < 700 ? 40 : 90), got = rs.guess[e.id] !== undefined, sc = bw / 25;
      text(MOM_TEXT[e.id].ico, bx - 26, yy + 12, { size: 26, outline: null });
      ctx.fillStyle = '#1b2738'; rrect(bx, yy, bw, 24, 8); ctx.fill();
      if (got) {
        ctx.fillStyle = '#7dffa0'; rrect(bx, yy, Math.max(6, e.pct * sc), 24, 8); ctx.fill();
        ctx.fillStyle = '#ffd56a'; ctx.fillRect(bx + Math.min(bw, rs.guess[e.id] * sc) - 2, yy - 4, 4, 32);
        vtext(`${e.pct}%`, bx + Math.min(bw - 30, e.pct * sc + 30), yy + 12, { size: 18 });
      } else vtext('?', bx + bw / 2, yy + 12, { size: 18, color: '#a9bacb' });
    });
    if (done) vfit(T('比起媽媽的體重，奇異鳥蛋大約是鴕鳥蛋的 10 倍！', 'For mum’s size, a kiwi egg is ~10× an ostrich egg!'), W0 / 2, W0 < 700 ? 300 : 560, W0 - 40, { size: 26, color: '#ffd56a' });
  }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  /** 太長就縮小字，塞進 maxW 寬。 */
  function vfit(str, x, y, maxW, o = {}) { let size = o.size || 18; ctx.font = `800 ${size}px ${FONT}`; const w = ctx.measureText(str).width; if (w > maxW) size = Math.max(10, size * maxW / w); text(str, x, y, { ...o, size }); }

  // 早成鳥寶寶
  function chickAnswer(who) {
    if (rs.chickI >= M.CHICK.length) return;
    const q = M.CHICK[rs.chickI];
    if (q.who === who) { rs.chickLast = q.id; rs.chickWrong = null; rs.chickI++; ding(); if (rs.chickI >= M.CHICK.length) labCard('chick'); else renderPanel(); }
    else { rs.chickWrong = q.id; wrong(); renderPanel(); }
  }
  function drawChick() {
    nightBg(); view();
    const W0 = NV(), n = W0 < 700, kx = n ? W0 * 0.27 : 260, sx = n ? W0 * 0.73 : 740, gy = n ? 330 : 380;
    // 洞穴裡的奇異鳥寶寶
    ctx.fillStyle = '#2a1c10'; ctx.beginPath(); ctx.ellipse(kx, gy - 40, 150, 110, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2716'; ctx.fillRect(kx - 160, gy, 320, 30);
    kiwi(kx - 10, gy, { s: 2.2, face: 1, chick: true });
    vtext(T('🥝 奇異鳥寶寶', '🥝 Kiwi chick'), kx, gy + 60, { size: 26, color: '#fff3d6' });
    // 巢裡的麻雀寶寶
    ctx.fillStyle = '#6b4a2a'; ctx.beginPath(); ctx.ellipse(sx, gy - 10, 120, 40, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(sx - 115 + i * 26, gy - 10); ctx.lineTo(sx - 100 + i * 24, gy + 25); ctx.stroke(); }
    for (const k of [-1, 1]) {
      const x = sx + k * 45, y = gy - 40 + Math.sin(time * 6 + k) * 3;
      ctx.fillStyle = '#f2b8a8'; ctx.beginPath(); ctx.ellipse(x, y, 34, 26, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + k * 6, y - 34, 18, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(x + k * 6 - 10, y - 50); ctx.lineTo(x + k * 6, y - 78); ctx.lineTo(x + k * 6 + 10, y - 50); ctx.fill();
      ctx.strokeStyle = '#5a3a30'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + k * 12, y - 36, 4, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    vtext(T('🐦 麻雀寶寶', '🐦 Sparrow chick'), sx, gy + 60, { size: 26, color: '#fff3d6' });
    // 目前的題目
    if (rs.chickI < M.CHICK.length) {
      const q = M.CHICK[rs.chickI];
      const qw = n ? W0 - 150 : 800, qx = n ? W0 / 2 - 25 : W0 / 2;
      ctx.fillStyle = 'rgba(8,14,24,.8)'; rrect(qx - qw / 2, 22, qw, 64, 20); ctx.fill();
      vfit(`${rs.chickI + 1}/${M.CHICK.length}　${L(CHICK_TEXT[q.id])}`, qx, 54, qw - 30, { size: n ? 22 : 28, color: '#ffd56a' });
    }
    // 已經答對的特徵
    const lists = { kiwi: [], sparrow: [] };
    M.CHICK.slice(0, rs.chickI).forEach((q) => lists[q.who].push(q.id));
    for (const [who, x] of [['kiwi', kx], ['sparrow', sx]]) lists[who].forEach((id, i) => vfit(`✓ ${L(CHICK_TEXT[id])}`, x, gy + 100 + i * 30, W0 * 0.45 - 12, { size: n ? 14 : 17, color: '#cfe3f1' }));
  }

  // 不像鳥的身體
  function bodySpots() {
    const W0 = NV(), cx = W0 / 2 - 30, gy = 470, s = W0 < 700 ? 4.2 : 5.2, bodyR = 26 * s, by = gy - 30 * s, hx = cx + bodyR * 0.85, hy = by - bodyR * 0.55;
    return { cx, gy, s, spots: { nose: [hx + 40 * s, gy - 4], whisker: [hx + 14 * s, hy + 1 * s], wing: [cx + 4 * s, by - 6 * s], feather: [cx - 26 * s, by + 4 * s], leg: [cx + 4 * s, gy - 10] } };
  }
  function bodyTap(id) {
    if (!BODY_TEXT[id]) return;
    rs.bodySel = id;
    if (!rs.found[id]) { rs.found[id] = true; ding(); if (M.BODY.every((k) => rs.found[k])) { setTimeout(() => labCard('body'), 300); } }
    else pop(600, 0.08);
    renderPanel();
  }
  function drawBody() {
    nightBg(); view();
    const { cx, gy, s, spots } = bodySpots(), W0 = NV();
    ctx.fillStyle = '#2a1c10'; ctx.fillRect(0, gy, W0, VIEW.h - gy);
    kiwi(cx, gy, { s, face: 1, tip: [cx + 26 * s * 0.85 + 40 * s, gy - 4] });
    // 翅膀（找到時才畫出來，旁邊有 3 公分的尺）
    if (rs.found.wing) {
      const [x, y] = spots.wing; ctx.fillStyle = '#5e432b'; ctx.beginPath(); ctx.ellipse(x, y, 3 * s, 1.6 * s, -0.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd56a'; rrect(x - 3 * s, y - 9 * s, 6 * s, 2.2 * s, 3); ctx.fill();
      for (let i = 0; i <= 3; i++) { ctx.fillStyle = '#3a2a10'; ctx.fillRect(x - 3 * s + i * 2 * s - 1, y - 9 * s, 2, 1.2 * s); }
      vtext(T('3 公分', '3 cm'), x, y - 11 * s, { size: 18, color: '#ffd56a' });
    }
    for (const id of M.BODY) {
      const [x, y] = spots[id], got = rs.found[id], sel = rs.bodySel === id, r = 26 + Math.sin(time * 4 + x) * 3;
      ctx.strokeStyle = got ? (sel ? '#ffd56a' : '#7dffa0') : '#ffffff'; ctx.lineWidth = sel ? 5 : 3; ctx.globalAlpha = got ? 0.9 : 0.6 + 0.4 * Math.sin(time * 5);
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      text(got ? BODY_TEXT[id].ico : '?', x, y, { size: got ? 24 : 26, color: '#fff' });
    }
    vtext(T(`找到 ${M.BODY.filter((k) => rs.found[k]).length} / 5 個奇怪的地方`, `Found ${M.BODY.filter((k) => rs.found[k]).length} / 5 strange features`), W0 / 2, 34, { size: 24, color: '#fff3d6' });
  }

  // 線索偵探（舊實驗「喙尖探探看」）
  const DET_GY = 230;
  function detProbe(x) {
    if (rs.dFound || rs.dRound >= M.DETECT.length) return;
    x = clamp(x, 4, 96); rs.dCur = x;
    const R = M.DETECT[rs.dRound];
    if (R.id === 'none' && rs.dProbes.length >= 4) return;
    const rd = M.probeRead(rs.dRound, x); rs.dProbes.push({ x, ...rd });
    if (rd.found) { rs.dFound = true; gulp(); confetti(cw / 2, ch * 0.5); }
    else { tick(); const big = Math.max(rd.L, rd.C, rd.R); if (big > 3) thump(clamp(big / 50, 0, 1)); }
    renderPanel();
  }
  function detNext() { if (!rs.dFound) return; rs.dRound++; rs.dProbes = []; rs.dFound = false; rs.dCur = 50; pop(600, 0.1); renderPanel(); }
  function detQuiz(i) { if (rs.dQuiz === 0) return; rs.dQuiz = i; if (i === 0) setTimeout(() => labCard('detect'), 300); else wrong(); renderPanel(); }
  const dsx = (x) => 40 + (x / 100) * (NV() - 80);
  function drawDetect() {
    nightBg(); view();
    const W0 = NV(), gy = DET_GY, R = M.DETECT[Math.min(rs.dRound, 2)], h = M.DETECT_HIDE[Math.min(rs.dRound, 2)], dy = 30;
    ctx.fillStyle = '#3a2716'; ctx.fillRect(0, gy, W0, VIEW.h - gy);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc((i * 71.3) % W0, gy + 10 + (i * 37.9) % (VIEW.h - gy - 20), 3, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#3c5a2a'; ctx.fillRect(0, gy - 6, W0, 8);
    vtext(L(DET_TEXT[R.id]), W0 / 2, 34, { size: 26, color: '#fff3d6' });
    if (R.id !== 'none') vtext(T(`點地面探一下，找出藏起來的蟲（探了 ${rs.dProbes.length} 次）`, `Tap the ground to probe and find the hidden worm (${rs.dProbes.length} probes)`), W0 / 2, 70, { size: 18, color: '#cfe3f1' });
    else vtext(T('探了也沒有任何讀數……', 'Probing gives no readings at all…'), W0 / 2, 70, { size: 18, color: '#cfe3f1' });
    // 每一次探測：喙尖插下去，上面標氣味和三個震動
    rs.dProbes.forEach((p, i) => {
      const x = dsx(p.x), recent = i === rs.dProbes.length - 1;
      ctx.globalAlpha = recent ? 1 : 0.55;
      ctx.strokeStyle = '#e9d6a8'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, gy - 30); ctx.lineTo(x, gy + 2 * dy); ctx.stroke();
      const bw = 10;
      [p.L, p.C, p.R].forEach((v, j) => { const hh = clamp(v / 45, 0, 1) * 60; ctx.fillStyle = '#ffb45c'; ctx.fillRect(x - 17 + j * (bw + 2), gy - 40 - hh, bw, Math.max(2, hh)); });
      const sh = clamp(p.smell / 100, 0, 1) * 60; ctx.fillStyle = '#7dffa0'; ctx.fillRect(x + 22, gy - 40 - sh, 8, Math.max(2, sh));
      ctx.globalAlpha = 1;
    });
    // 游標
    if (!rs.dFound && R.id !== 'none') { const x = dsx(rs.dCur); ctx.strokeStyle = 'rgba(255,214,106,.7)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, VIEW.h - 20); ctx.stroke(); ctx.setLineDash([]); }
    // 找到了、或最後一回合揭開
    if (rs.dFound || (R.id === 'none' && rs.dQuiz === 0)) { worm(dsx(h.x), gy + h.depth * dy, 2, time); vtext(T('找到了！', 'Found it!'), dsx(h.x), gy + h.depth * dy + 40, { size: 22, color: '#ffd56a' }); }
    // 圖例
    ctx.fillStyle = '#ffb45c'; ctx.fillRect(40, VIEW.h - 40, 14, 14); vtext(T('三個感覺小窩（震動）', 'Three sensory pits (vibration)'), 160, VIEW.h - 32, { size: 15, color: '#cfe3f1' });
    ctx.fillStyle = '#7dffa0'; ctx.fillRect(W0 / 2 + 40, VIEW.h - 40, 14, 14); vtext(T('鼻子（氣味）', 'Nose (smell)'), W0 / 2 + 120, VIEW.h - 32, { size: 15, color: '#cfe3f1' });
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？先跟著<b>綠色氣味</b>走，走路時喙尖點地面，看<b>震動箭頭</b>；出現「就在下面」再<b>按住戳</b>。換你！', 'See? First follow the <b>green scent</b>; tap the ground as you walk and watch the <b>vibration arrow</b>; when it says “Right below”, <b>hold Probe</b>. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：奇異鳥的危機！', ' You got a <b>collector card</b>: kiwi in trouble!') : ''}`;
    if (cg.demo) return T('看隊長示範：跟著<b>氣味</b>走過去，<b>喙尖點地面</b>感覺震動，對準了才戳。', 'Watch the Captain: follow the <b>scent</b>, <b>tap the bill tip</b> to feel vibrations, and only probe when lined up.');
    if (s.stuck) return T('<b>喙卡在樹根裡了！</b>連按「拔出來」（或左右鍵）。下次看到地面鼓起來，就別在那裡戳。', '<b>Your bill is stuck in a root!</b> Keep tapping “Pull out” (or the arrow keys). Next time, do not probe where the ground bulges.');
    if (M.stoatNear(s)) return s.inBurrow ? T('<b>躲得好！</b>白鼬聞了聞樹洞，找不到你。等牠走掉再出來。', '<b>Well hidden!</b> The stoat sniffs the log but cannot find you. Wait until it leaves.') : T('<b>白鼬來了！</b>放開「戳」，快走到中間的樹洞躲起來！奇異鳥寶寶打不過白鼬。', '<b>A stoat is coming!</b> Let go of Probe and hurry to the hollow log in the middle! A kiwi chick cannot fight a stoat.');
    if (lv.egg && s.egg > 0.15) return T(`<b>蛋已經 ${Math.round(s.egg * 100)}% 了！</b>肚子好擠，走得好慢。快吃！`, `<b>The egg is already ${Math.round(s.egg * 100)}%!</b> Your tummy is squashed and you walk so slowly. Eat quickly!`);
    if (s.E < 20) return T('<b>力氣快沒了！</b>不要亂戳：輕輕點地面不花力氣，看到「就在下面」再戳。', '<b>Almost out of strength!</b> Do not stab at random: light taps cost nothing, so probe only when it says “Right below”.');
    const di = dirInfo();
    if (di && di.k === 'rain') return T('<b>雨滴的震動！</b>三個感覺小窩一起跳，分不出來。停一下，等雨滴小一點再比一比左右。', '<b>Raindrop vibrations!</b> All three pits jump together, so you cannot tell. Pause, wait for a gap and compare left and right again.');
    if (di && di.k === 'here') return T('<b>左右一樣強，就在正下方！</b>按住「戳」插下去，插到蟲那麼深就吃得到。', '<b>Left and right are equal: it is right below!</b> Hold “Probe” and push down until you reach the worm.');
    if (di) return T('<b>一邊比較強！</b>感覺小窩左右比一比，蟲在震動比較強的那一邊。', '<b>One side is stronger!</b> Compare the left and right pits: the worm is on the stronger side.');
    if (s.read.smell > 40) return T('<b>聞到了！</b>鼻孔在喙尖，綠色的氣味飄出來的地方，下面有蟲。慢慢走，讓喙尖點地面。', '<b>You smell it!</b> Your nostrils are at the tip of your bill: there is a worm under where the green scent rises. Walk slowly and let your bill tap the ground.');
    return T('<b>按住 ◀ ▶ 走路</b>（或按住畫面），找找哪裡飄出綠色的氣味。', '<b>Hold ◀ ▶ to walk</b> (or hold the screen) and look for green scent rising.');
  }
  function clearTalk(id) {
    return {
      first: T('<b>吃飽了！</b>奇異鳥是<b>全世界唯一鼻孔長在喙尖</b>的鳥，像吸塵器一樣邊走邊聞。先聞出大概的位置，再用喙尖的感覺找準確的位置。', '<b>Full!</b> The kiwi is <b>the only bird with nostrils at the tip of its bill</b>, sniffing like a vacuum cleaner as it walks. Smell finds roughly where, and the bill tip finds exactly where.'),
      roots: T('<b>過關！</b>奇異鳥喙尖有很多<b>感覺小窩</b>，裡面的受器感覺得到土裡很小的震動和壓力，就像在沙灘上戳沙找蟲的鷸。看不到地下，也找得到蟲！', '<b>Level cleared!</b> A kiwi’s bill tip has lots of <b>sensory pits</b> whose receptors feel tiny vibrations and pressure in the soil, like sandpipers probing a beach. You can find worms without seeing underground!'),
      rain: T('<b>下雨也找得到！</b>雨滴的震動每個小窩都差不多，蟲的震動卻是<b>一邊強一邊弱</b>。比一比左右，就分得出真的蟲。', '<b>Even in the rain!</b> Raindrops shake all the pits about equally, but a worm shakes <b>one side more</b>. Comparing left and right reveals the real worm.'),
      egg: T('<b>蛋寶寶準備好了！</b>奇異鳥的蛋平均是媽媽體重的 15%，最大到 <b>20%</b>——像人類媽媽生一個 12 公斤的寶寶！鴕鳥蛋還不到媽媽體重的 2%。', '<b>The egg is ready!</b> A kiwi egg is on average 15% of the mother’s weight, and up to <b>20%</b>: like a human mum having a 12-kilogram baby! An ostrich egg is less than 2%.'),
      wild: T('<b>你平安長大了！</b>在沒有保護的地方，<b>95%</b> 以上的奇異鳥寶寶長不大，最大的原因是白鼬。威靈頓放了好幾千個陷阱，寶寶才能在野外長大。紐西蘭還有<b>「巢蛋計畫」</b>：把蛋帶去孵，寶寶長到大約 1 公斤、白鼬打不贏了，再放回野外。', '<b>You grew up safely!</b> Where there is no protection, over <b>95%</b> of kiwi chicks never grow up, mostly because of stoats. Thousands of traps around Wellington let chicks grow up in the wild. New Zealand also runs <b>Operation Nest Egg</b>: eggs are hatched in safety and the chicks go back to the wild at about 1 kilogram, when stoats can no longer beat them.'),
    }[id];
  }
  function fixTalk() {
    const r = cg.result;
    if (r === 'tired') return T('改進：先跟著<b>綠色氣味</b>找到大概的地方，再看<b>震動箭頭</b>，出現「就在下面」才按住戳。輕輕點地面不花力氣。', 'Fix: follow the <b>green scent</b> to the right area, then watch the <b>vibration arrow</b> and probe only at “Right below”. Light taps cost nothing.');
    if (r === 'dawn') return T('改進：氣味少的地方<b>快快走過</b>，氣味多了才慢下來看震動箭頭。', 'Fix: <b>walk quickly</b> where there is little scent, and slow down to read the arrow only where the scent is strong.');
    if (r === 'egg') return T('改進：<b>一開始就快吃</b>，蛋還小的時候肚子空間比較多。', 'Fix: <b>eat fast from the start</b>, while the egg is small and there is still room in your tummy.');
    return T('改進：一聽到沙沙聲、看到發亮的眼睛，<b>馬上放開「戳」</b>，走到中間的樹洞躲好，等白鼬走掉。', 'Fix: as soon as you hear rustling and see glowing eyes, <b>let go of Probe</b>, walk into the log in the middle and wait for the stoat to leave.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'eggs') {
      if (rs.momI >= M.EGGS.length) return T('<b>比完了！</b>奇異鳥的蛋大約是媽媽體重的 15–20%，人類寶寶大約 5.5%，鴕鳥蛋不到 2%。奇異鳥寶寶在大蛋裡長得很完整，一出生就能自己生活。', '<b>All compared!</b> A kiwi egg is about 15–20% of its mother’s weight, a human baby about 5.5% and an ostrich egg under 2%. Inside its huge egg, a kiwi chick grows so complete that it can look after itself from birth.');
      const m = momNow(), g = rs.guess[m.id];
      if (g !== undefined) return `${M.eggOk(m.id, g) ? T('<b>猜得很接近！</b>', '<b>Very close!</b>') : g > m.pct ? T('<b>猜太大了。</b>', '<b>Too big.</b>') : T('<b>猜太小了。</b>', '<b>Too small.</b>')} ${L(MOM_TEXT[m.id].fact)}`;
      return T(`${L(MOM_TEXT[m.id].name)}的${L(MOM_TEXT[m.id].baby)}佔她體重多少？<b>按住「讓${L(MOM_TEXT[m.id].baby)}長大」</b>，覺得差不多就放開！`, `How much of the ${L(MOM_TEXT[m.id].name).toLowerCase()}’s weight is her ${L(MOM_TEXT[m.id].baby)}? <b>Hold “Grow”</b> and let go when you think it is right!`);
    }
    if (st === 'chick') {
      if (rs.chickI >= M.CHICK.length) return L(REC.chick.text);
      if (rs.chickWrong) return T('再想一想：哪一個寶寶一出生就能自己走來走去？', 'Think again: which chick can walk about by itself as soon as it hatches?');
      if (rs.chickLast) return `${T('答對了！', 'Right!')} ${L(CHICK_WHY[rs.chickLast])}`;
      return T('剛出生的奇異鳥寶寶和麻雀寶寶很不一樣！看上面的句子，是在說<b>哪一個寶寶</b>？', 'Newly hatched kiwi and sparrow chicks are very different! Which <b>chick</b> does the sentence at the top describe?');
    }
    if (st === 'body') {
      if (rs.bodySel) return `${L(BODY_TEXT[rs.bodySel].fact)}${M.BODY.every((k) => rs.found[k]) ? T(' 五個都找到了：難怪叫「名譽哺乳動物」！', ' All five found: no wonder it is called an “honorary mammal”!') : ''}`;
      return T('奇異鳥被叫做<b>「最不像鳥的鳥」</b>。點點看身上發亮的圈圈，找出五個奇怪的地方！', 'The kiwi is called <b>“the least bird-like bird”</b>. Tap the glowing circles to find five strange features!');
    }
    const R = M.DETECT[Math.min(rs.dRound, 2)];
    if (R.id === 'none') {
      if (rs.dQuiz === 0) return L(REC.detect.text);
      if (rs.dQuiz !== null) return T('不對喔：喙不會自己指向蟲。沒有氣味、也沒有震動，就沒有任何線索。', 'Not quite: the bill does not point to worms by itself. With no smell and no vibration, there are no clues at all.');
      return T('<b>兩種感覺都關掉</b>，探一探看看。還找得到蟲嗎？', '<b>Both senses are switched off.</b> Try probing. Can you still find the worm?');
    }
    if (rs.dFound) return R.id === 'both' ? T(`<b>找到了，用了 ${rs.dProbes.length} 次！</b>綠色的氣味告訴你「大概在哪」，橘色的震動左右比一比告訴你「往哪邊」。`, `<b>Found in ${rs.dProbes.length} probes!</b> The green scent says “roughly here”, and comparing the orange vibrations left and right says “which way”.`) : T(`<b>找到了，用了 ${rs.dProbes.length} 次。</b>只靠震動比較難：震動在土裡傳一點點就變很弱，要離得夠近才感覺得到。`, `<b>Found in ${rs.dProbes.length} probes.</b> Vibration alone is harder: it fades fast in soil, so you must be close to feel anything.`);
    if (rs.dProbes.length) { const p = rs.dProbes[rs.dProbes.length - 1], d = M.vibDir(p); return d === null ? (p.smell > 20 ? T('震動感覺不到，可是<b>聞得到一點點</b>。往氣味強的方向試試。', 'No vibration, but <b>a faint smell</b>. Try towards the stronger smell.') : T('什麼都感覺不到：離蟲太遠了。換個遠一點的地方。', 'Nothing at all: too far from the worm. Try somewhere further away.')) : d === 0 ? T('左右一樣強：<b>就在附近的正下方</b>！再靠近一點點。', 'Left and right are equal: <b>it is right below, nearby</b>! Move a tiny bit closer.') : T(`震動<b>${d > 0 ? '右' : '左'}邊比較強</b>，蟲在${d > 0 ? '右' : '左'}邊。`, `The vibration is <b>stronger on the ${d > 0 ? 'right' : 'left'}</b>, so the worm is to the ${d > 0 ? 'right' : 'left'}.`); }
    return R.id === 'both' ? T('這是舊實驗「喙尖探探看」：地下藏了一隻蟲。<b>點地面</b>讓喙尖探一下，看綠色的氣味和三根橘色的震動柱。', 'This was the old “probe with the bill tip” experiment: a worm hides underground. <b>Tap the ground</b> to probe and read the green smell and three orange vibration bars.') : T('<b>鼻子關掉了</b>，只剩喙尖的震動。再找一次！', '<b>The nose is off</b>; only bill-tip vibration is left. Find it again!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('奇異鳥收集卡', 'Kiwi cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) {
    return { first: T('40 秒內吃完', 'done within 40 s'), roots: T('沒有卡在樹根', 'never stuck in a root'), rain: T('力氣剩 40 以上', 'at least 40 strength left'), egg: T('蛋還不到 16% 就吃完', 'done before the egg reaches 16%'), wild: T('蛋黃剩 35 以上', 'at least 35 yolk left') }[M.level(lv).id];
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🥝 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>${Lv.chick ? `🥚 ${T('蛋黃存糧', 'Yolk')}` : `💪 ${T('力氣', 'Strength')}`}</span><b id="m-e">0</b></div>
            <div class="meter"><span>🪱 ${T('吃到', 'Eaten')}</span><b id="m-n">0</b></div>
            <div class="meter"><span>👃 ${T('氣味', 'Smell')}</span><b id="m-s">0</b></div>
            <div class="meter"><span>〰️ ${T('震動', 'Vibration')}</span><b id="m-v" class="goal">-</b></div>
          </div>
          <div class="pad">
            <button class="pm hold" id="left" type="button" ${auto ? 'disabled' : ''} aria-label="${T('往左走', 'Walk left')}"><span class="big">◀</span>${T('左', 'Left')}</button>
            <button class="cta hold climb" id="probe" type="button" ${auto ? 'disabled' : ''}>🔻 ${T('按住：戳', 'Hold: probe')}</button>
            <button class="pm hold" id="right" type="button" ${auto ? 'disabled' : ''} aria-label="${T('往右走', 'Walk right')}"><span class="big">▶</span>${T('右', 'Right')}</button>
          </div>
          <p class="keys">${T('也可以按住畫面：手指在哪，喙尖就走到哪；按在地底下＝走到就戳。鍵盤：← → 走、↓ 或空白鍵戳', 'You can also hold the screen: the bill tip walks to your finger, and holding below ground probes when it gets there. Keyboard: ← → walk, ↓ or Space to probe')}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('任務完成！', 'Mission complete!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ 戳空不超過 ${Lv.missOk} 次（你 ${cg.s.misses} 次）　★ ${starRule(cg.lv)}`, `★ Clear　★ At most ${Lv.missOk} misses (you: ${cg.s.misses})　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：奇異鳥研究站 →', 'Next: the kiwi lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#left'), (on) => { cg.left = on; }, true);
      bindHold($('#right'), (on) => { cg.right = on; }, true);
      bindHold($('#probe'), (on) => { cg.probe = on; }, true);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'eggs') {
        const fin = rs.momI >= M.EGGS.length, m = momNow(), g = rs.guess[m.id];
        body = fin ? '' : `<div class="scenes" role="group" aria-label="${T('媽媽', 'Mums')}">${M.EGGS.map((e, i) => `<button type="button" class="${rs.guess[e.id] !== undefined ? 'done' : ''}" aria-pressed="${rs.momI === i}" disabled><span class="big">${MOM_TEXT[e.id].ico}</span><span>${L(MOM_TEXT[e.id].name)}</span></button>`).join('')}</div>
          ${g === undefined ? `<button class="cta hold" id="grow" type="button">🥚 ${T(`按住：讓${L(MOM_TEXT[m.id].baby)}長大`, `Hold: grow the ${L(MOM_TEXT[m.id].baby)}`)}</button>` : `<button class="cta next" id="nextm" type="button">${rs.momI < M.EGGS.length - 1 ? T('下一位媽媽 →', 'Next mum →') : T('看結果 →', 'See the results →')}</button>`}`;
      } else if (st === 'chick') {
        body = rs.chickI < M.CHICK.length ? `<div class="two-btn"><button class="cta small yes" id="ck" type="button">🥝 ${T('奇異鳥寶寶', 'Kiwi chick')}</button><button class="cta small no" id="cs" type="button">🐦 ${T('麻雀寶寶', 'Sparrow chick')}</button></div>` : '';
      } else if (st === 'body') {
        body = `<div class="scenes five" role="group" aria-label="${T('身體部位', 'Body parts')}">${M.BODY.map((id) => `<button type="button" data-body="${id}" class="${rs.found[id] ? 'done' : ''}" aria-pressed="${rs.bodySel === id}"><span class="big">${rs.found[id] ? BODY_TEXT[id].ico : '❔'}</span><span>${rs.found[id] ? L(BODY_TEXT[id].name) : T('找找看', 'Find it')}</span></button>`).join('')}</div>`;
      } else {
        const R = M.DETECT[Math.min(rs.dRound, 2)];
        body = R.id === 'none' ? `<div class="pad det"><button class="pm" id="dl" type="button" aria-label="${T('喙尖往左', 'Move left')}"><span class="big">◀</span></button><button class="cta small" id="dp" type="button">👇 ${T('探一下', 'Probe')}</button><button class="pm" id="dr" type="button" aria-label="${T('喙尖往右', 'Move right')}"><span class="big">▶</span></button></div>
            ${rs.dProbes.length ? `<fieldset class="quiz"><legend><i>?</i>${T('兩種感覺都關掉，還找得到蟲嗎？', 'With both senses off, can you still find the worm?')}</legend>
            ${[[0, T('🤷 找不到，只能亂猜（或挖開來看）', '🤷 No: you can only guess (or dig it up)')], [1, T('🧲 可以，喙會自動指向蟲', '🧲 Yes: the bill points to the worm by itself')]].map(([i, tx]) => `<button type="button" data-dq="${i}" class="${rs.dQuiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.dQuiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>` : ''}`
          : rs.dFound ? `<button class="cta next" id="dnext" type="button">${T('下一回合 →', 'Next round →')}</button>`
            : `<div class="pad det"><button class="pm" id="dl" type="button" aria-label="${T('喙尖往左', 'Move left')}"><span class="big">◀</span></button><button class="cta small" id="dp" type="button">👇 ${T('探一下', 'Probe')}</button><button class="pm" id="dr" type="button" aria-label="${T('喙尖往右', 'Move right')}"><span class="big">▶</span></button></div>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('eggs') ? 'done' : ''}">${T('猜猜三位媽媽的蛋（寶寶）有多大', 'Guess how big three mums’ eggs (babies) are')}</li>
          <li class="${done('chick') ? 'done' : ''}">${T('分出奇異鳥寶寶和麻雀寶寶', 'Tell kiwi chicks from sparrow chicks')}</li>
          <li class="${done('body') ? 'done' : ''}">${T('找出奇異鳥身上五個不像鳥的地方', 'Find five un-bird-like features')}</li>
          <li class="${done('detect') ? 'done' : ''}">${T('線索偵探：用氣味和震動找出藏起來的蟲', 'Clue detective: find a hidden worm by smell and vibration')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>奇異鳥博士</b>。<a href="${C.podcast.url}">聽 EP.226</a> 聽更多奇異鳥的生存黑科技。`, `All four stations done! You are a <b>kiwi doctor</b>. <a href="${C.podcast.url}">Listen to EP.226</a> for more kiwi survival tricks.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-body]').forEach((b) => { b.onclick = () => bodyTap(b.dataset.body); });
      panel.querySelectorAll('[data-dq]').forEach((b) => { b.onclick = () => detQuiz(+b.dataset.dq); });
      bindHold($('#grow'), (on) => { if (on) growStart(); else growStop(); });
      $('#nextm')?.addEventListener('click', nextMom);
      $('#ck')?.addEventListener('click', () => chickAnswer('kiwi'));
      $('#cs')?.addEventListener('click', () => chickAnswer('sparrow'));
      $('#dl')?.addEventListener('click', () => { rs.dCur = clamp(rs.dCur - 4, 4, 96); tick(); });
      $('#dr')?.addEventListener('click', () => { rs.dCur = clamp(rs.dCur + 4, 4, 96); tick(); });
      $('#dp')?.addEventListener('click', () => detProbe(rs.dCur));
      $('#dnext')?.addEventListener('click', detNext);
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 按住型的按鈕。wig：卡在樹根時，每按一下算「拔一下」。 */
  function bindHold(el, set, wig = false) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); if (wig && cg.s.stuck) cg.wig++; };
    const off = () => { if (!el.classList.contains('down')) return; set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (el.disabled) return; set(true); el.classList.add('down'); if (wig && cg.s.stuck) cg.wig++; } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let gameKey = '', labKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow();
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    set('#m-e', `${Math.round(s.E)}`, s.E < 20 ? 'hot' : s.E >= 40 ? 'ok' : '');
    set('#m-n', `${s.eaten} / ${Lv.goal}`, s.eaten >= Lv.goal ? 'ok' : '');
    set('#m-s', s.read.smell > 60 ? T('好濃！', 'Strong!') : s.read.smell > 25 ? T('有一點', 'Faint') : T('沒有', 'None'), s.read.smell > 60 ? 'ok' : '');
    const di = dirInfo();
    set('#m-v', di ? (di.k === 'rain' ? T('💧 分不出來', '💧 Can’t tell') : di.k === 'here' ? T('⬇️ 正下方', '⬇️ Below') : di.k > 0 ? T('右邊 ➡️', 'Right ➡️') : T('⬅️ 左邊', '⬅️ Left')) : '-', 'goal');
    const pb = $('#probe');
    if (pb) {
      const lab = s.stuck ? `💪 ${T(`連按拔出來（${s.stuckN}）`, `Tap to pull out (${s.stuckN})`)}` : `🔻 ${T('按住：戳', 'Hold: probe')}`;
      if (pb.textContent !== lab) pb.textContent = lab;
      pb.classList.toggle('alert', !!(di && di.k === 'here') || s.stuck);
    }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：吃到 ${s.eaten} 隻，力氣 ${Math.round(s.E)}。`, `${L(LEVEL_TEXT[Lv.id].name)}: ${s.eaten} worms eaten, strength ${Math.round(s.E)}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`奇異鳥研究站：${L(ST_TEXT[rs.st].name)}`, `Kiwi lab: ${L(ST_TEXT[rs.st].name)}`));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('最不像鳥的鳥', 'The least bird-like bird')}</p>
          <h1>${T('奇異鳥的<em>喙尖雷達</em>', 'The kiwi’s <em>bill-tip radar</em>')}</h1>
          <p class="sub">${T('地底下看不到，奇異鳥怎麼找到蟲？用長在喙尖的鼻孔聞，再用喙尖的感覺小窩感覺震動，對準了就戳下去！', 'How does a kiwi find worms it cannot see underground? It sniffs with nostrils at the tip of its bill, feels vibrations with sensory pits in the tip, and probes when it is lined up!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🥝 ${T('夜裡的喙尖雷達', 'Bill-tip radar at night')}<small>${T('聞、感覺震動、戳；樹根、雨、巨蛋、白鼬', 'Smell, feel, probe; roots, rain, a big egg, stoats')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('奇異鳥研究站', 'Kiwi lab')}<small>${T('蛋比一比、早成鳥、身體、線索偵探', 'Egg sizes, chicks, body, clue detective')}</small></span></button>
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
          <h2>${T('奇異鳥的三個黑科技', 'Three kiwi super-tricks')}</h2>
          <div class="steps">
            <article><div class="ico">👃</div><h3>${T('喙尖的鼻子和雷達', 'A nose and radar on the tip')}</h3><p>${T('奇異鳥是<b>唯一鼻孔長在喙尖</b>的鳥，插進土裡就聞得到蟲。喙尖還有一大群<b>感覺小窩</b>，感覺得到蟲在土裡動的微小震動。氣味範圍大但不準，震動範圍小但很準，<b>兩個一起用</b>，看不到也找得到。', 'The kiwi is <b>the only bird with nostrils at the tip of its bill</b>, so it can smell worms in the soil. The tip also has clusters of <b>sensory pits</b> that feel tiny vibrations from wriggling prey. Smell reaches far but is rough, vibration is short-range but precise, and <b>using both</b> finds what it cannot see.')}</p></article>
            <article><div class="ico">🥚</div><h3>${T('超級巨蛋', 'A giant egg')}</h3><p>${T('奇異鳥的蛋平均是媽媽體重的 15%，最大到 <b>20%</b>，蛋黃特別多。生蛋前媽媽被擠得吃不下東西。寶寶一出生就<b>全身羽毛、眼睛張開</b>，靠蛋黃撐過頭幾天，大約一週就自己找吃的。', 'A kiwi egg is on average 15% of the mother’s weight, and up to <b>20%</b>, packed with yolk. Before laying, the mother is too squashed to eat. The chick hatches <b>feathered with its eyes open</b>, lives on yolk for the first days and feeds itself at about a week old.')}</p></article>
            <article><div class="ico">🦡</div><h3>${T('外來的掠食者', 'Predators from elsewhere')}</h3><p>${T('紐西蘭本來沒有會吃奇異鳥的哺乳動物，人類帶來的<b>白鼬、貓、狗</b>讓奇異鳥寶寶大部分活不到長大。保育人員放陷阱、把蛋帶去孵（巢蛋計畫），2023 年首都<b>威靈頓</b>終於又有野外孵出來的奇異鳥寶寶。', 'New Zealand had no mammals that hunted kiwi until people brought <b>stoats, cats and dogs</b>, and now most chicks never grow up. Conservationists set traps and hatch eggs in safety (Operation Nest Egg), and in 2023 wild-hatched kiwi chicks returned to the capital, <b>Wellington</b>.')}</p></article>
          </div>
          <p class="more">${T('奇異鳥是紐西蘭的保育鳥類。在有奇異鳥的地方要把狗牽好、遵守保護區的規定；看到野生動物不要追、不要抓。', 'Kiwi are protected birds in New Zealand. Where kiwi live, keep dogs on a lead and follow the reserve’s rules; never chase or catch wild animals.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：紐西蘭的國寶奇異鳥，鼻孔長在喙尖、羽毛像毛髮，還會生下佔體重 20% 的巨蛋，是鳥類界的生物奇蹟。', 'This experiment game goes with this episode of Science Good Listen: New Zealand’s national bird has nostrils at the tip of its bill, hair-like feathers and an egg up to 20% of its body weight, a true wonder of the bird world.')}</p>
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
    const cvSet = (e) => { const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; cg.cv = clamp(W2X(px), 0, 100); cg.cvProbe = py > W.groundY + 6; };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play' && !cg.demo && !cg.auto) {
          if (cg.s.stuck) { cg.wig++; return; }
          cvSet(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        }
        return;
      }
      const [px, py] = toView(e);
      if (rs.st === 'body') { const { spots } = bodySpots(); for (const id of M.BODY) { const [x, y] = spots[id]; if (Math.hypot(px - x, py - y) < 40) { bodyTap(id); break; } } }
      else if (rs.st === 'detect' && py > DET_GY - 60 && py < VIEW.h - 50) { const R = M.DETECT[Math.min(rs.dRound, 2)]; if (!rs.dFound) detProbe(((px - 40) / (NV() - 80)) * 100); void R; }
      else if (rs.st === 'eggs') { growStart(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointermove = (e) => { if (cg.cv !== null && tab === 'game' && cg.stage === 'play') cvSet(e); };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.cv = null; cg.cvProbe = false; if (tab === 'lab' && rs.st === 'eggs') growStop(); };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：← → 走，↓／空白鍵 戳（卡住時每按一下拔一下）
  const KEY_L = ['ArrowLeft', 'a', 'A'], KEY_R = ['ArrowRight', 'd', 'D'], KEY_P = ['ArrowDown', 's', 'S', ' '];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .two-btn, .det')) return;
    if (tab !== 'game') return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      const isP = KEY_P.includes(e.key) && (e.key !== ' ' || onBody);
      if (KEY_L.includes(e.key) || KEY_R.includes(e.key) || isP) { e.preventDefault(); if (cg.s.stuck && !e.repeat) cg.wig++; }
      if (KEY_L.includes(e.key)) cg.kLeft = true; else if (KEY_R.includes(e.key)) cg.kRight = true; else if (isP) cg.kProbe = true;
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (KEY_L.includes(e.key)) cg.kLeft = false;
    if (KEY_R.includes(e.key)) cg.kRight = false;
    if (KEY_P.includes(e.key)) cg.kProbe = false;
  });
  window.addEventListener('blur', () => { cg.kLeft = cg.kRight = cg.kProbe = cg.left = cg.right = cg.probe = cg.cvProbe = false; cg.cv = null; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { layout(); stepGame(dt); drawGame(); }
    else {
      if (rs.growing) { rs.g = Math.min(M.GUESS_MAX, rs.g + dt * 8); if (Math.floor(rs.g) !== Math.floor(rs.g - dt * 8)) tone('sine', 300 + rs.g * 20, 300 + rs.g * 20, 0.05, 0.03); if (rs.g >= M.GUESS_MAX) growStop(); }
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.st === 'eggs') drawEggs(); else if (rs.st === 'chick') drawChick(); else if (rs.st === 'body') drawBody(); else drawDetect();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__kiwitip = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, growStart, growStop, nextMom, chickAnswer, bodyTap, detProbe, detNext, detQuiz, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
