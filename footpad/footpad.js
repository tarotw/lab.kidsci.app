'use strict';
// 象群的大遷徙——當非洲象的女族長，帶家族走過大太陽下的莽原去找水：
// 搧大耳朵散熱（搧太快肌肉也會熱；空氣比體溫熱時搧了反而更熱，要找樹蔭和泥巴）、
// 岔路靠記憶，忘了就站著不動用腳掌「聽」地面的隆隆聲、貪玩的小象要用牠的「名字」叫回來。
// 再到大象研究站：腳墊試驗台、耳朵散熱、輸送帶換牙、萬能象鼻、蜂巢頭骨。規則和數字來自 footpad-model.js。
(() => {
  const C = window.CONFIG, M = window.FootpadModel;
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
  const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '☀️', name: ['出發找水', 'Off to find water'], short: ['找水', 'Water'] },
    fork: { ico: '👣', name: ['岔路：記憶和腳掌', 'Forks: memory and feet'], short: ['岔路', 'Forks'] },
    noon: { ico: '🔥', name: ['正中午 40°C', 'High noon, 40°C'], short: ['正中午', 'Noon'] },
    calf: { ico: '🐘', name: ['貪玩小象和雷雨', 'A playful calf and a storm'], short: ['小象', 'Calf'] },
    drought: { ico: '🏜️', name: ['1993 年大旱', 'The 1993 drought'], short: ['大旱', 'Drought'] },
  };
  const READY = {
    first: ['你是非洲象的<b>女族長</b>，要帶全家去<b>水塘</b>喝水。按<b>「前進」</b>開始走，再按一次就停下來。太陽會讓身體變熱：<b>一下一下按「搧耳朵」</b>，大耳朵裡有很多血管，風把熱帶走。可是<b>搧太快也不行</b>，肌肉自己也會發熱！', 'You are the <b>matriarch</b> of an African elephant family, leading everyone to the <b>waterhole</b>. Press <b>“Walk”</b> to start moving and press it again to stop. The sun heats you up, so <b>tap “Flap ears”</b> in a steady rhythm: your big ears are full of blood vessels, and the breeze carries the heat away. But <b>flapping too fast</b> does not help: working muscles make heat too!'],
    fork: ['出發前先看<b>女族長的記憶地圖</b>，記住每個岔路要走<b>上面</b>還是<b>下面</b>。忘了也沒關係：<b>站著不動、按住「用腳聽」</b>。水塘邊的家人會發出人聽不到的<b>隆隆聲</b>，沿著地面傳過來，大象的腳掌感覺得到！', 'First look at the <b>matriarch’s memory map</b> and remember whether each fork goes <b>up</b> or <b>down</b>. Forgot? <b>Stand still and hold “Listen with feet”</b>. Family at the waterhole give deep <b>rumbles</b> people cannot hear, and they travel through the ground to an elephant’s feet!'],
    noon: ['正中午 <b>40°C</b>，空氣比大象的體溫（大約 36°C）還熱！這時候搧耳朵，風會把外面的熱搧<b>進來</b>。要躲到<b>樹蔭</b>下休息，或走進<b>泥巴</b>裡停下來打滾：泥巴讓身體變涼，乾了還像防曬乳。', 'High noon, <b>40°C</b>: the air is hotter than an elephant’s body (about 36°C)! Flapping now fans heat <b>in</b>. Rest in the <b>shade</b> of a tree, or stop in the <b>mud</b> for a roll: mud cools you down and works like sunscreen when it dries.'],
    calf: ['小象走得比較慢，還很<b>貪玩</b>，會停下來玩泥巴、追小鳥。離太遠會走丟！看小象頭上的<b>名字叫聲</b>，按一樣的那一個叫牠回來（科學家發現大象可能用像名字的叫聲叫特定的家人）。第二個岔路不在記憶裡：遠方<b>下雷雨</b>，用腳聽聽雷聲從哪裡來，那邊就有新的水。', 'The calf is slower and very <b>playful</b>: it stops to play in mud and chase birds. Too far behind and it gets lost! Look at the <b>name call</b> above the calf and press the matching one to call it back (scientists found that elephants may use name-like calls for particular family members). The second fork is not in your memory: <b>a storm</b> is far away, so listen with your feet for where the thunder comes from. New water is that way.'],
    drought: ['真實事件：<b>1993 年坦尚尼亞塔蘭吉雷國家公園大旱</b>。每年去的水塘可能已經乾了……研究發現，<b>離開公園、走到遠方</b>的家族，小象活下來的比較多；科學家認為<b>年長的女族長</b>可能記得很久以前大旱時的水源。帶全家找到最後的水！', 'A true story: the <b>1993 drought in Tarangire National Park, Tanzania</b>. The usual waterhole may be dry… Researchers found that families that <b>left the park and travelled far</b> lost fewer calves, and they think <b>older matriarchs</b> may have remembered water from a drought long before. Lead your family to the last water!'],
  };
  const FAIL = {
    noflap: ['<b>熱昏了！</b>大太陽下一直走，身體越來越熱，大象只好趴下來休息。', '<b>Overheated!</b> Walking on and on in the sun heated you up, so you had to flop down and rest.'],
    over: ['<b>搧太快了！</b>搧耳朵的肌肉也會發熱，搧得越快、越累、越熱。', '<b>Flapping too fast!</b> Ear-flapping muscles make heat too: the faster you flap, the more tired and hotter you get.'],
    hotflap: ['<b>越搧越熱！</b>空氣比你的體溫還熱，搧耳朵是把外面的熱搧進耳朵裡。', '<b>Fanning makes it worse!</b> The air is hotter than your body, so flapping fans heat into your ears.'],
    sun: ['<b>太陽太大了！</b>下一棵樹太遠，還沒走到身體就過熱了。', '<b>The sun was too strong!</b> The next tree was too far, and you overheated before you got there.'],
    lost: ['<b>小象走丟了！</b>小象停下來玩、又走得比較慢，離媽媽太遠，找不到家人了。', '<b>The calf got lost!</b> It stopped to play and walks slowly, so it fell too far behind and lost the family.'],
  };
  const FIX = {
    noflap: ['<b>怎麼改：</b>邊走邊<b>一下一下按「搧耳朵」</b>，讓左上的指針留在綠色區；也可以在樹蔭下停一下。', '<b>Try this:</b> <b>tap “Flap ears” steadily</b> as you walk, keeping the needle at top left in the green; you can also stop in the shade.'],
    over: ['<b>怎麼改：</b>像搧扇子一樣，<b>大約一秒一下</b>就好，指針留在綠色區。', '<b>Try this:</b> flap like a fan, <b>about once a second</b>, keeping the needle in the green.'],
    hotflap: ['<b>怎麼改：</b>空氣比體溫熱時<b>不要搧</b>，趕快到<b>樹蔭</b>或<b>泥巴</b>裡停下來。', '<b>Try this:</b> when the air is hotter than you, <b>do not flap</b>; get to <b>shade</b> or <b>mud</b> and stop there.'],
    sun: ['<b>怎麼改：</b>在樹蔭下<b>多休息一下</b>，等體溫降下來再走；有泥巴就停下來滾一滾，泥巴像防曬乳。', '<b>Try this:</b> <b>rest longer</b> in the shade until you cool down before moving on; stop in mud for a roll, because mud works like sunscreen.'],
    lost: ['<b>怎麼改：</b>常常<b>回頭看小象</b>。牠停下來玩時，按牠頭上那個<b>名字叫聲</b>，牠就會跑過來；或停下來等牠。', '<b>Try this:</b> <b>keep an eye on the calf</b>. When it stops to play, press the <b>name call</b> shown above it and it runs over; or stop and wait.'],
  };
  const REC = {
    ears: { ico: '🐘', name: ['大耳朵散熱器', 'Ear radiators'], text: ['非洲象的大耳朵又薄、裡面有很多<b>血管</b>。熱熱的血流到耳朵，被風吹涼，再流回身體。<b>搧耳朵</b>讓風變大，熱散得更快——可是搧太快，搧耳朵的肌肉自己也會發熱。', 'An African elephant’s big ears are thin and full of <b>blood vessels</b>. Warm blood flows into the ears, the breeze cools it, and it flows back into the body. <b>Flapping</b> makes more breeze so heat leaves faster, but flap too fast and the flapping muscles make heat of their own.'], how: ['過第 1 關', 'Clear level 1'], date: ['36°C', '36°C'] },
    seismic: { ico: '👣', name: ['地底電話線', 'An underground phone line'], text: ['大象會發出很低、人耳聽不到的隆隆聲（<b>次聲波</b>）。聲音也會沿著<b>地面</b>傳出去，研究發現大象可能用<b>腳掌</b>和象鼻感覺地面的震動，接收兩公里以上的訊號。牠們「聽」的時候會站著不動、身體往前傾；腳墊裡也找到能感覺震動的小構造。', 'Elephants make deep rumbles too low for people to hear (<b>infrasound</b>). The sound also travels through the <b>ground</b>, and research suggests elephants feel these vibrations with their <b>feet</b> and trunk, picking up signals from more than two kilometres away. When they “listen” they stand still and lean forward, and their foot pads contain tiny structures that sense vibration.'], how: ['過第 2 關', 'Clear level 2'], date: ['<20 Hz', '<20 Hz'] },
    mud: { ico: '🟤', name: ['樹蔭和泥巴', 'Shade and mud'], text: ['熱往哪裡走要看<b>溫差</b>：空氣比體溫還熱時，熱會從空氣跑進耳朵，搧耳朵沒有用。大象會躲進<b>樹蔭</b>，或在<b>泥巴</b>裡打滾：泥巴裡的水蒸發會帶走熱，乾掉的泥巴還能擋太陽、防蟲咬。', 'Which way heat flows depends on the <b>temperature difference</b>: when the air is hotter than the body, heat flows from the air into the ears, so flapping does not help. Elephants head for <b>shade</b> or roll in <b>mud</b>: water evaporating from the mud carries heat away, and dried mud blocks the sun and bugs.'], how: ['過第 3 關', 'Clear level 3'], date: ['40°C', '40°C'] },
    names: { ico: '📣', name: ['像名字的叫聲', 'Name-like calls'], text: ['2024 年科學家分析肯亞野生非洲象的隆隆叫聲，發現有些叫聲是給<b>特定家人</b>的，像<b>名字</b>一樣；播放錄音時，大象聽到叫自己的聲音反應比較大（還要更多研究確認）。小象在媽媽肚子裡大約要待 <b>22 個月</b>，是哺乳動物裡最久的，出生後全家一起照顧。', 'In 2024 scientists analysing the rumbles of wild African elephants in Kenya found that some calls are meant for <b>particular family members</b>, like <b>names</b>; in playback tests elephants reacted more strongly to calls addressed to them (more studies are needed). A calf grows inside its mother for about <b>22 months</b>, longer than any other mammal, and the whole family helps look after it.'], how: ['過第 4 關', 'Clear level 4'], date: ['2024', '2024'] },
    matriarch: { ico: '👵', name: ['女族長的記憶', 'The matriarch’s memory'], text: ['象群由年紀大的母象——<b>女族長</b>帶領。1993 年坦尚尼亞塔蘭吉雷國家公園大旱，研究發現<b>離開公園去找水</b>的家族，小象死掉的比較少；科學家推測<b>年長的女族長</b>記得 1958–1961 年那次大旱時的水源。記憶是大象家族的寶藏。', 'Elephant families are led by an older female, the <b>matriarch</b>. In the 1993 drought in Tarangire National Park, Tanzania, families that <b>left the park to find water</b> lost fewer calves, and scientists think <b>older matriarchs</b> remembered water from the 1958–1961 drought. Memory is an elephant family’s treasure.'], how: ['過第 5 關', 'Clear level 5'], date: ['1993', '1993'] },
    flop: { ico: '🥵', name: ['大象也會累倒', 'Even elephants flop'], text: ['真正的大象很會躲熱，最熱的時候常在樹蔭下休息。牠們真正的難關是<b>乾旱</b>、住的地方變小、和<b>盜獵</b>。非洲草原象在 2021 年被列為<b>瀕危</b>動物，需要大家一起保護。', 'Real elephants are good at avoiding heat and often rest in the shade at the hottest time. Their real dangers are <b>drought</b>, shrinking homes and <b>poaching</b>. In 2021 the African savanna elephant was listed as <b>Endangered</b>, so it needs everyone’s help.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['加油', 'Go!'] },
    pad: { ico: '🦶', name: ['腳墊不是越軟越好', 'Softer is not always better'], text: ['大象其實是<b>踮著腳尖</b>走路，腳跟下面墊著厚厚的<b>脂肪墊</b>（脂肪和纖維做的），把重量分散，走路也很安靜。墊子軟一點，停下來的距離比較長、力比較小；可是<b>太軟會壓到底</b>，撞到硬底反而力最大；<b>太硬</b>一下子停住，也很痛。剛剛好最好！', 'Elephants actually walk <b>on tiptoe</b>, with a thick <b>fat pad</b> (fat and fibres) under the heel that spreads their weight and keeps their steps quiet. A softer pad stops you over a longer distance with less force, but one that is <b>too soft bottoms out</b> and hits the hard floor with the biggest force of all; one that is <b>too stiff</b> stops you suddenly, which hurts too. Just right is best!'], how: ['研究站：腳墊試驗台', 'Lab: foot pad test'], date: ['剛好', 'Just right'] },
    flap: { ico: '🌬️', name: ['搧耳的祕密', 'The secret of flapping'], text: ['熱往哪裡走看<b>溫差</b>：空氣比耳朵涼，熱就從耳朵跑出去；空氣比耳朵熱，熱反而跑進來。搧耳朵讓交換變快，<b>不會改變方向</b>，而且搧越快越費力。<b>血流</b>關掉，身體裡的熱就到不了耳朵。', 'Heat flows according to the <b>temperature difference</b>: if the air is cooler than the ear, heat leaves the ear; if it is hotter, heat flows in. Flapping speeds up the exchange but <b>does not change its direction</b>, and faster flapping costs more effort. Switch off the <b>blood flow</b> and body heat cannot reach the ear.'], how: ['研究站：耳朵散熱', 'Lab: ear cooling'], date: ['溫差', 'ΔT'] },
    teeth: { ico: '🦷', name: ['輸送帶換牙', 'Conveyor-belt teeth'], text: ['大象一生大約有 <b>6 套臼齒</b>。新的牙在嘴巴<b>後面</b>長出來，慢慢<b>往前推</b>，把磨壞的舊牙擠掉，像輸送帶一樣。牠們每天吃很多粗糙的草和樹枝，牙齒磨得很快。最後一套磨完，老大象就很難吃東西了。', 'An elephant has about <b>six sets of molars</b> in its life. New teeth form at the <b>back</b> of the jaw and slowly <b>move forward</b>, pushing out the worn ones like a conveyor belt. Elephants eat lots of rough grass and branches every day, so their teeth wear down fast. When the last set is worn out, an old elephant finds it hard to eat.'], how: ['研究站：輸送帶換牙', 'Lab: conveyor-belt teeth'], date: ['6 套', '6 sets'] },
    trunk: { ico: '👃', name: ['萬能象鼻', 'The amazing trunk'], text: ['象鼻是<b>鼻子和上唇</b>長在一起，沒有骨頭，全是肌肉：可以舉起大木頭，也能用鼻尖兩個像<b>手指</b>的突起撿起一顆小東西；可以<b>吸</b>好幾公升的水再噴進嘴巴，過河時還能舉高當<b>呼吸管</b>。', 'A trunk is the <b>nose and upper lip</b> joined together, with no bones, only muscle: it can lift a heavy log, pick up a single small thing with the two <b>finger-like</b> tips, <b>suck up</b> litres of water to squirt into the mouth, and be held up as a <b>snorkel</b> while crossing a river.'], how: ['研究站：萬能象鼻', 'Lab: the amazing trunk'], date: ['鼻＋唇', 'Nose+lip'] },
    skull: { ico: '🐝', name: ['蜂巢頭骨', 'Honeycomb skull'], text: ['大象的頭骨很大，好讓強壯的肌肉、象鼻和象牙長在上面。可是頭骨裡面有很多<b>充滿空氣的小格子</b>，像<b>蜂巢</b>一樣，所以比看起來輕很多，又夠堅固，脖子才撐得住。', 'An elephant’s skull is big, giving room for strong muscles, the trunk and the tusks. But inside it is full of <b>air-filled chambers</b>, like a <b>honeycomb</b>, so it is much lighter than it looks yet still strong, and the neck can hold it up.'], how: ['研究站：蜂巢頭骨', 'Lab: honeycomb skull'], date: ['蜂巢', 'Honeycomb'] },
  };
  const ST_TEXT = {
    pad: { ico: '🦶', name: ['腳墊試驗台', 'Foot pad test'] },
    ear: { ico: '🌬️', name: ['耳朵散熱', 'Ear cooling'] },
    teeth: { ico: '🦷', name: ['輸送帶換牙', 'Conveyor teeth'] },
    trunk: { ico: '👃', name: ['萬能象鼻', 'Amazing trunk'] },
    skull: { ico: '🐝', name: ['蜂巢頭骨', 'Honeycomb skull'] },
  };
  const STATIONS = ['pad', 'ear', 'teeth', 'trunk', 'skull'];
  const PAD_TEXT = { soft: ['軟軟的墊子', 'Soft pad'], mid: ['剛好的墊子', 'Medium pad'], hard: ['硬硬的墊子', 'Stiff pad'] };
  const PAD_ICO = { soft: '🧽', mid: '🦶', hard: '🧱' };
  const FLAP_TEXT = [['不搧', 'Still'], ['慢慢搧', 'Slow'], ['一秒一下', 'Once a second'], ['超快', 'Super fast']];
  const TR_TEXT = {
    peanut: ['地上有一顆小小的花生', 'A tiny peanut on the ground'], log: ['大木頭擋住路了', 'A heavy log blocks the path'],
    drink: ['好渴！水塘的水很淺', 'Thirsty! The water is shallow'], river: ['河水好深，要游過去', 'The river is deep: swim across'],
  };
  const TR_ACT = {
    pinch: ['🤏', ['鼻尖捏起來', 'Pinch with the tip']], lift: ['💪', ['捲起來舉高', 'Curl and lift']],
    suck: ['🥤', ['吸水再噴進嘴', 'Suck up and squirt']], snorkel: ['🤿', ['舉高當呼吸管', 'Hold up as a snorkel']],
  };
  const TR_WHY = {
    peanut: ['非洲象的鼻尖有兩個像<b>手指</b>的突起，可以捏起一顆小東西。', 'An African elephant’s trunk tip has two <b>finger-like</b> points that can pinch a single small thing.'],
    log: ['象鼻沒有骨頭，全是<b>肌肉</b>，捲起來可以舉起很重的木頭。', 'A trunk has no bones, only <b>muscle</b>, and curled around a log it can lift something very heavy.'],
    drink: ['象鼻可以<b>吸</b>進好幾公升的水，再噴進嘴巴裡喝。', 'A trunk can <b>suck up</b> litres of water and squirt it into the mouth.'],
    river: ['游過深水時，大象把鼻子舉出水面，就像<b>呼吸管</b>。', 'Swimming through deep water, an elephant holds its trunk above the surface like a <b>snorkel</b>.'],
  };
  const SKULL_TEXT = { solid: ['實心頭骨', 'Solid skull'], honey: ['蜂巢頭骨', 'Honeycomb skull'], shell: ['空心殼', 'Hollow shell'] };
  const SKULL_ICO = { solid: '🪨', honey: '🐝', shell: '🥚' };
  // 「名字」叫聲的樣子（高低起伏）
  const NAME_WAVES = [[0.2, 0.85, 0.3, 0.3], [0.75, 0.2, 0.75, 0.25], [0.3, 0.3, 0.9, 0.5]];
  const waveSvg = (i, cls = '') => { const p = NAME_WAVES[i]; let d = ''; p.forEach((v, j) => { const x = 4 + j * 18, y = 26 - v * 22; d += j ? ` S ${x - 9} ${y} ${x} ${y}` : `M ${x} ${y}`; }); return `<svg class="wave ${cls}" viewBox="0 0 64 30" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`; };

  // ---------- 狀態 ----------
  let records = load('kidsci-footpad-records', []).filter((k) => REC[k]);
  let best = load('kidsci-footpad-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-footpad-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0, 1), stage: 'ready', go: false, kGo: false, cvHold: false, listen: false, kListen: false, flapQ: false, choose: null, call: null,
    demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, earPh: 0, prints: [], heardT: 0, lightning: 0, splashT: 0 };
  const rs = { st: 'pad', padTried: {}, padSel: null, padT: 0, padQuiz: null, padRes: {},
    ta: 25, fi: 2, blood: true, earSeen: {}, earQuiz: null, earT: 0,
    teeth: { cur: 0, wear: 0, fall: 0 }, teethQuiz: null, chewT: 0,
    tr: { i: 0, pick: null, okT: 0 }, sk: { sel: null, t: 0, tried: {} }, skQuiz: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-footpad-records', records);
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
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss(f0, f1, dur, gain, delay = 0, q = 0.8) {
    const a = ac(); if (!a || !audio.noise) return;
    const t = a.currentTime + delay, src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
    src.buffer = audio.noise; bp.type = 'bandpass'; bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  const stepSnd = () => tone('sine', 70, 45, 0.12, 0.05);
  const flapSnd = () => hiss(700, 250, 0.2, 0.06, 0, 0.6);
  const rumble = () => { tone('sine', 45, 32, 1.1, 0.22); tone('triangle', 90, 60, 0.9, 0.05, 0.05); buzz([60, 60, 60, 60, 120]); };
  const thunder = () => { hiss(220, 50, 1.6, 0.16, 0, 0.5); tone('sine', 50, 30, 1.4, 0.18, 0.1); };
  const trumpet = (d = 0) => { tone('sawtooth', 420, 760, 0.25, 0.07, d); tone('sawtooth', 760, 520, 0.45, 0.07, d + 0.25); tone('square', 380, 700, 0.6, 0.02, d); };
  const squeak = (d = 0) => { tone('triangle', 900, 1300, 0.15, 0.07, d); tone('triangle', 1300, 1000, 0.2, 0.06, d + 0.15); };
  const splash = () => { hiss(2000, 500, 0.5, 0.12); hiss(900, 300, 0.4, 0.08, 0.1); };
  const squelch = () => { hiss(300, 120, 0.4, 0.14, 0, 2); tone('sine', 140, 70, 0.3, 0.08); };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); trumpet(0.5); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  function nameCall(i, d = 0) { const p = NAME_WAVES[i]; p.forEach((v, j) => tone('sawtooth', 60 + v * 80, 60 + (p[j + 1] ?? v) * 80, 0.22, 0.12, d + j * 0.2)); }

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
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(20,14,8,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function fit(str, x, y, maxW, o = {}) { let size = o.size || 14; ctx.font = `${o.weight || 800} ${size}px ${FONT}`; const w = ctx.measureText(str).width; if (w > maxW) size = Math.max(9, size * maxW / w); text(str, x, y, { ...o, size }); }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(28,18,8,.74)', maxW = 9999 } = {}) {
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
    el.style.left = `${clamp(px, 110, cw - 110)}px`; el.style.top = `${clamp(py, 150, Math.max(150, ch - 80)) + live.length * 38}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; }
      else if (p.kind === 'drop' || p.kind === 'mud' || p.kind === 'grit') { p.vy += 420 * dt; }
      else if (p.kind === 'dust') { p.vx *= 1 - dt; p.vy *= 1 - dt; p.r += dt * 8; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = '#8fd8ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'mud') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'grit') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#d9c79a'; ctx.fillRect(p.x, p.y, p.r, p.r); }
      else if (p.kind === 'dust') { ctx.globalAlpha = a * 0.45; ctx.fillStyle = '#d8b98a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'wind') { ctx.globalAlpha = a * 0.8; ctx.strokeStyle = '#e9f6ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, -0.9, 0.9); ctx.stroke(); }
      else if (p.kind === 'note') { ctx.globalAlpha = Math.min(1, a * 2); text(p.col, p.x, p.y, { size: p.r, outline: null }); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  const drops = (x, y, n = 16, v = 200) => { for (let i = 0; i < n; i++) { const a = rnd(-2.6, -0.5); puff(x, y, Math.cos(a) * rnd(40, v), Math.sin(a) * rnd(60, v), 'drop', rnd(2, 4), rnd(0.6, 1.1)); } };
  const mudSplat = (x, y, n = 14) => { for (let i = 0; i < n; i++) { const a = rnd(-2.8, -0.3); puff(x, y, Math.cos(a) * rnd(40, 160), Math.sin(a) * rnd(60, 200), 'mud', rnd(2, 4.5), rnd(0.5, 1)); } };
  const dust = (x, y, n = 6) => { for (let i = 0; i < n; i++) puff(x + rnd(-10, 10), y, rnd(-30, 30), rnd(-20, -5), 'dust', rnd(4, 8), rnd(0.6, 1.2)); };

  // ---------- 大象（側面，單位公尺；腳踩的地方是 0,0，面向右邊） ----------
  const HIDE = '#8f8a85', HIDE2 = '#77716c', HIDE3 = '#a29d97';
  function elephant(x, y, k, o = {}) {
    const sz = o.sz || 1, ph = o.ph || 0, w = o.walk ? 1 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * sz, k * sz);
    if (o.flip) ctx.scale(-1, 1);
    const flop = o.flop || 0;
    if (flop) { ctx.translate(0, flop * 0.85); ctx.rotate(flop * 0.12); }
    const legH = 1.25 * (1 - flop * 0.7), bodyY = -legH - 0.95, mud = o.mud || 0;
    const col = o.hot ? `rgb(${Math.round(143 + o.hot * 60)},${Math.round(138 - o.hot * 30)},${Math.round(133 - o.hot * 40)})` : HIDE;
    // 尾巴
    ctx.strokeStyle = HIDE2; ctx.lineWidth = 0.07; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-1.6, bodyY - 0.3); ctx.quadraticCurveTo(-1.85, bodyY + 0.2 + Math.sin(time * 3 + ph) * 0.1, -1.8, bodyY + 0.8); ctx.stroke();
    ctx.fillStyle = '#3d3935'; ctx.beginPath(); ctx.ellipse(-1.8, bodyY + 0.9, 0.06, 0.13, 0, 0, 7); ctx.fill();
    // 腳（柱子一樣直直的；遠的兩隻暗一點）
    const leg = (lx, far, phase) => {
      const sw = w * Math.sin(phase) * 0.22, lift = w * Math.max(0, Math.cos(phase)) * 0.12 + (o.lift && lx > 0 && !far ? 0.35 : 0);
      ctx.fillStyle = far ? HIDE2 : col;
      ctx.beginPath(); ctx.moveTo(lx - 0.24 + sw * 0.4, bodyY + 0.3); ctx.lineTo(lx + 0.24 + sw * 0.4, bodyY + 0.3); ctx.lineTo(lx + 0.25 + sw, -lift); ctx.lineTo(lx - 0.25 + sw, -lift); ctx.closePath(); ctx.fill();
      // 腳掌：圓圓的、有腳趾甲
      ctx.fillStyle = far ? '#5f5a55' : '#6d6762'; ctx.beginPath(); ctx.ellipse(lx + sw, -lift, 0.29, 0.07, 0, 0, 7); ctx.fill();
      if (!far) { ctx.fillStyle = '#e8e0cf'; for (const t of [-0.14, 0, 0.14]) { ctx.beginPath(); ctx.arc(lx + sw + t + 0.06, -lift - 0.08, 0.05, 0, 7); ctx.fill(); } }
      if (o.glow && !far) { ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time * 9); ctx.fillStyle = '#7cf0ff'; ctx.beginPath(); ctx.ellipse(lx + sw, -lift, 0.38, 0.11, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    };
    const t = ph;
    leg(-1.0, true, t + Math.PI); leg(0.85, true, t); leg(-1.15, false, t); leg(0.95, false, t + Math.PI);
    // 身體
    const g = ctx.createLinearGradient(0, bodyY - 1, 0, bodyY + 1); g.addColorStop(0, o.hot ? col : HIDE3); g.addColorStop(1, HIDE2);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-0.1, bodyY, 1.75, 1.0, 0, 0, 7); ctx.fill();
    // 皺紋
    ctx.strokeStyle = 'rgba(60,55,50,.35)'; ctx.lineWidth = 0.03;
    for (const wx of [-0.9, -0.5, 0.3]) { ctx.beginPath(); ctx.moveTo(wx, bodyY + 0.2); ctx.quadraticCurveTo(wx + 0.1, bodyY + 0.5, wx, bodyY + 0.8); ctx.stroke(); }
    // 頭
    const hx = 1.55, hy = bodyY - 0.35 + (o.listen ? 0.25 : 0);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(hx, hy, 0.68, 0.75, 0.15, 0, 7); ctx.fill();
    // 象鼻
    ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 0.32;
    ctx.beginPath(); ctx.moveTo(hx + 0.45, hy + 0.25);
    if (o.trunk === 'up') ctx.quadraticCurveTo(hx + 1.3, hy - 0.2, hx + 1.2, hy - 1.1);
    else if (o.trunk === 'drink') ctx.quadraticCurveTo(hx + 1.0, hy + 0.9, hx + 1.4, -0.05);
    else if (o.listen) ctx.quadraticCurveTo(hx + 0.9, hy + 0.9, hx + 0.9, -0.08);
    else ctx.quadraticCurveTo(hx + 0.85, hy + 0.7 + Math.sin(time * 2 + ph) * 0.08, hx + 0.75 + Math.sin(time * 2 + ph) * 0.12, hy + 1.6 - (flop ? 0.4 : 0));
    ctx.stroke();
    ctx.lineWidth = 0.18; ctx.strokeStyle = 'rgba(70,64,58,.4)'; ctx.stroke();
    // 象牙
    if (!o.calf) { ctx.strokeStyle = '#f3ead6'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.moveTo(hx + 0.3, hy + 0.45); ctx.quadraticCurveTo(hx + 0.8, hy + 0.85, hx + 1.0, hy + 0.55); ctx.stroke(); }
    // 眼睛
    ctx.fillStyle = '#231f1b'; ctx.beginPath(); ctx.arc(hx + 0.32, hy - 0.12, 0.07, 0, 7); ctx.fill();
    if (flop) { ctx.strokeStyle = '#231f1b'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(hx + 0.22, hy - 0.22); ctx.lineTo(hx + 0.42, hy - 0.02); ctx.moveTo(hx + 0.42, hy - 0.22); ctx.lineTo(hx + 0.22, hy - 0.02); ctx.stroke(); }
    // 大耳朵（會搧）
    const fl = clamp(o.ear || 0, 0, 1), ew = 0.95 * (1 - fl * 0.55);
    ctx.save(); ctx.translate(hx - 0.25, hy - 0.45);
    ctx.fillStyle = o.hot ? '#b69a93' : '#9c948d';
    ctx.beginPath(); ctx.moveTo(0, -0.15); ctx.bezierCurveTo(-ew * 1.1, -0.55, -ew * 1.25, 0.9, -ew * 0.35, 1.45); ctx.bezierCurveTo(-0.05, 1.3, 0.2, 0.7, 0.1, 0.1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = o.hot ? `rgba(220,60,60,${0.35 + o.hot * 0.5})` : 'rgba(170,70,70,.35)'; ctx.lineWidth = 0.035;
    for (const v of [0.2, 0.55, 0.9]) { ctx.beginPath(); ctx.moveTo(-0.05, 0.1 + v * 0.3); ctx.quadraticCurveTo(-ew * 0.6, v * 0.6, -ew * (0.6 + v * 0.3), v * 1.1); ctx.stroke(); }
    ctx.restore();
    // 泥巴外套
    if (mud > 0) { ctx.globalAlpha = 0.55 * mud; ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.ellipse(-0.1, bodyY + 0.1, 1.72, 0.95, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx, hy, 0.6, 0.65, 0.15, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  }

  // ---------- 遊戲 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv, cg.tries), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, go: false, kGo: false, cvHold: false, listen: false, kListen: false, flapQ: false, choose: null, call: null, demo: false, auto: false, flash: 0, result: null, earPh: 0, prints: [], heardT: 0, lightning: 0, splashT: 0, autoMem: {} });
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
    trumpet(); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.result = res;
    $('#float')?.replaceChildren();
    cg.go = cg.kGo = cg.cvHold = cg.listen = cg.kListen = false; cg.flapQ = false; cg.choose = null; cg.call = null;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(cw * 0.6, ch * 0.5); fanfare(); cg.flash = 0.4; cg.splashT = 0;
      floatText(T('💧 喝到水了！', '💧 Water at last!'), cw / 2, ch * 0.45, true);
      if (!cg.demo && !cg.auto) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-footpad-stars', best); }
        unlock(['ears', 'seismic', 'mud', 'names', 'matriarch'][cg.lv]);
      } else if (cg.auto) autoUnlocked.add(cg.lv + 1);
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText(res === 'lost' ? T('🐘 小象走丟了！', '🐘 The calf is lost!') : T('🥵 熱昏了！', '🥵 Overheated!'), cw / 2, ch * 0.45, true);
      if (res !== 'lost') dust(px(s.x), gy() - 4, 14);
      if (!cg.demo && !cg.auto) unlock('flop');
    }
    renderPanel();
  }
  /** 自動過關時：過了關也開放下一關（不存星星）。 */
  const autoUnlocked = new Set();
  function playerInput() {
    const inp = { go: cg.go || cg.kGo, flap: cg.flapQ, listen: cg.listen || cg.kListen, choose: cg.choose, call: cg.call };
    cg.flapQ = false; cg.choose = null; cg.call = null;
    return inp;
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt); cg.heardT = Math.max(0, cg.heardT - dt); cg.lightning = Math.max(0, cg.lightning - dt);
    cg.earPh = Math.max(0, cg.earPh - dt * 2.2);
    if (cg.stage !== 'play') {
      if (cg.stage !== 'ready') cg.endT += dt;
      if (cg.stage === 'top') { cg.splashT += dt; if (cg.splashT > 0.5) { cg.splashT = 0; drops(px(cg.s.x) + S() * 2.5, gy() - S() * 3, 8, 160); } }
      return;
    }
    const auto = cg.demo || cg.auto, Lv = lvNow();
    cg.acc += dt * (cg.auto ? 2.5 : 1);
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const inp = auto ? M.autopilot(cg.s, cg.lv, cg.autoMem) : playerInput();
      cg.s = M.step(cg.s, inp, DT, cg.lv);
      const s = cg.s, mx = px(s.x), my = gy() - pathDY(s.x) * S() * 0.6;
      for (const e of s.ev) {
        if (e === 'step') { stepSnd(); cg.prints.push(s.x); if (M.spot(Lv, s.x).kind !== 'mud') dust(mx + S() * 0.9, my - 2, 1); }
        else if (e === 'flap') { cg.earPh = 1; flapSnd(); const k = S(); for (let i = 0; i < 2; i++) puff(mx + k * 1.0, my - k * 2.9 + i * 10, -rnd(40, 80), rnd(-10, 10), 'wind', k * 0.5, 0.5); if (M.spot(Lv, s.x).ta >= M.TB) floatText(T('🔥 熱風搧進來了！', '🔥 Fanning in hot air!'), mx, my - 120); else if (s.f > M.SWEET[1] + 0.5) floatText(T('💦 太快了，肌肉在發熱', '💦 Too fast: muscles heating up'), mx, my - 120); }
        else if (e === 'fork') { pop(600, 0.08); floatText(T('🔀 岔路！上面還是下面？', '🔀 A fork! Up or down?'), mx, my - 110); }
        else if (e === 'right') { ding(); trumpet(0.1); }
        else if (e === 'wrong') { tone('square', 220, 160, 0.25, 0.06); buzz(60); floatText(T('🌵 死路！要走回來', '🌵 Dead end! Turn back'), mx, my - 110); }
        else if (e === 'back') pop(400, 0.06);
        else if (e === 'heard') { rumble(); cg.heardT = 2.5; if (Lv.forks[M.nextFork(Lv, s)]?.mark === 'storm') { thunder(); cg.lightning = 0.5; } floatText(T('👣 隆隆聲從這邊來！', '👣 The rumble comes from here!'), mx, my - 110); }
        else if (e === 'rumble') { rumble(); floatText(T('👣 家人在前面隆隆叫', '👣 Family rumbling up ahead'), mx, my - 110); }
        else if (e === 'noisy') { if (time - (cg.noisyT || 0) > 1.5) { cg.noisyT = time; floatText(T('走路的聲音太吵，先停下來', 'Too noisy while walking: stop first'), mx, my - 110); } }
        else if (e === 'mud') { squelch(); mudSplat(mx + S() * 0.5, my, 18); floatText(T('🟤 泥巴澡！好涼', '🟤 Mud bath! Cool'), mx, my - 110); }
        else if (e === 'dry') { tone('sine', 300, 150, 0.6, 0.08); buzz([80, 60, 80]); floatText(T('🏜️ 水塘乾掉了！', '🏜️ The waterhole is dry!'), cw / 2, ch * 0.42, true); }
        else if (e === 'mapdone') pop(700, 0.06);
        else if (e === 'play') { squeak(); floatText(s.calf.what === 'bird' ? T('🐦 小象跑去追小鳥了！', '🐦 The calf is chasing a bird!') : T('🟤 小象停下來玩泥巴！', '🟤 The calf stopped to play in mud!'), px(s.calf.x), my - 100); }
        else if (e === 'callok') { nameCall(s.calfName); squeak(0.7); floatText(T('📣 小象聽到名字，跑過來了！', '📣 The calf heard its name and runs over!'), mx, my - 110); }
        else if (e === 'callno') { nameCall(s.callWho); tone('sine', 200, 180, 0.3, 0.05, 0.7); floatText(T('🙄 阿姨回頭了：叫錯名字', '🙄 Auntie turned round: wrong name'), mx, my - 110); }
        else if (e === 'drink') { splash(); drops(mx + S() * 2.5, my - S() * 0.5, 30, 260); }
      }
      if (s.res) { finish(s.res === 'done' ? 'done' : s.res); break; }
    }
    if (cg.stage !== 'play') return;
    if (cg.prints.length > 60) cg.prints.splice(0, cg.prints.length - 60);
    // 遠方的雷雨：偶爾閃電
    const nf = M.nextFork(Lv, cg.s); if (nf >= 0 && Lv.forks[nf].mark === 'storm' && Math.random() < dt * 0.25) cg.lightning = 0.35;
    updatePlay();
  }

  // ---------- 畫「象群的大遷徙」 ----------
  const S = () => clamp(cw / 22, 15, 42);
  const gy = () => ch * (narrow ? 0.76 : 0.74);
  const cam = { x: -6 }; let camSnap = true;
  const px = (x) => (x - cam.x) * S();
  const FORK_L = 12, FORK_A = 1.3;
  /** 路的高低：選對的岔路會繞上去或繞下來再回到大路。 */
  function pathDY(x) {
    const Lv = lvNow(), s = cg.s;
    for (let i = 0; i < Lv.forks.length; i++) {
      const F = Lv.forks[i];
      if (x >= F.x && x <= F.x + FORK_L && s.chosen[i] === F.ans) return (F.ans === 'up' ? 1 : -1) * FORK_A * Math.sin(Math.PI * (x - F.x) / FORK_L);
    }
    return 0;
  }
  function camUpdate(dt) {
    const s = cg.s, want = s.x - (cw * (lvNow().calf ? (narrow ? 0.6 : 0.55) : narrow ? 0.42 : 0.38)) / S();
    if (camSnap) { cam.x = want; camSnap = false; } else cam.x = lerp(cam.x, want, 1 - Math.exp(-dt * 4));
  }
  function drawSky() {
    const Lv = lvNow(), sp = M.spot(Lv, cg.s.x), hot = Lv.ta >= M.TB, H = gy();
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (hot) { g.addColorStop(0, '#f6b25e'); g.addColorStop(0.6, '#f8d79a'); g.addColorStop(1, '#f3e2b5'); }
    else { g.addColorStop(0, '#5fb4e6'); g.addColorStop(0.65, '#a9dcf0'); g.addColorStop(1, '#efe3bd'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, H + 2);
    // 太陽
    const sx0 = cw * 0.78, sy0 = ch * 0.2, r = narrow ? 22 : 30;
    const sg = ctx.createRadialGradient(sx0, sy0, r * 0.4, sx0, sy0, r * 3); sg.addColorStop(0, 'rgba(255,250,210,.95)'); sg.addColorStop(0.35, 'rgba(255,220,120,.5)'); sg.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx0, sy0, r * 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(sx0, sy0, r, 0, 7); ctx.fill();
    // 遠方的雷雨雲
    const nf = M.nextFork(Lv, cg.s);
    if (nf >= 0 && Lv.forks[nf].mark === 'storm') {
      const cx = px(Lv.forks[nf].x + 18), cy = H * 0.45;
      ctx.fillStyle = 'rgba(70,78,96,.85)'; for (const [dx, dy, rr] of [[-60, 0, 40], [-10, -14, 50], [45, 0, 42], [0, 10, 46]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, rr, 0, 7); ctx.fill(); }
      ctx.strokeStyle = 'rgba(120,130,150,.6)'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 18, cy + 30); ctx.lineTo(cx + i * 18 - 12, H); ctx.stroke(); }
      if (cg.lightning > 0) { ctx.strokeStyle = '#fffbd0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy + 20); ctx.lineTo(cx - 10, cy + 60); ctx.lineTo(cx + 6, cy + 70); ctx.lineTo(cx - 6, H - 10); ctx.stroke(); }
    }
    // 遠山
    ctx.fillStyle = hot ? 'rgba(196,140,90,.45)' : 'rgba(110,140,150,.4)';
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= cw + 20; x += 20) { const wx = x / S() * 0.25 + cam.x * 0.25; ctx.lineTo(x, H - 30 - 22 * Math.sin(wx * 0.35) - 12 * Math.sin(wx * 1.1)); }
    ctx.lineTo(cw, H); ctx.fill();
    if (sp.ta >= M.TB) { ctx.globalAlpha = 0.18; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const x = (i * 137 + time * 30) % cw, y = H - 20 - (i % 3) * 18; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 6, x + 16, y); ctx.quadraticCurveTo(x + 24, y + 6, x + 32, y); ctx.stroke(); } ctx.globalAlpha = 1; }
  }
  function acacia(x, k, big = 1) {
    const H = gy();
    ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 0.35 * k * big; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, H); ctx.quadraticCurveTo(x - 0.3 * k, H - 2.5 * k * big, x + 0.2 * k, H - 4.5 * k * big); ctx.stroke();
    ctx.lineWidth = 0.18 * k * big; ctx.beginPath(); ctx.moveTo(x - 0.1 * k, H - 3.2 * k * big); ctx.lineTo(x - 1.6 * k * big, H - 4.6 * k * big); ctx.moveTo(x + 0.1 * k, H - 3.6 * k * big); ctx.lineTo(x + 1.8 * k * big, H - 4.7 * k * big); ctx.stroke();
    ctx.fillStyle = '#4f7a35'; ctx.beginPath(); ctx.ellipse(x, H - 5 * k * big, 3.6 * k * big, 0.85 * k * big, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6c9a45'; ctx.beginPath(); ctx.ellipse(x - 0.4 * k, H - 5.3 * k * big, 2.6 * k * big, 0.5 * k * big, 0, 0, 7); ctx.fill();
  }
  function baobab(x, k) {
    const H = gy();
    ctx.fillStyle = '#8a6a4e'; ctx.beginPath(); ctx.moveTo(x - 1.1 * k, H); ctx.quadraticCurveTo(x - 1.4 * k, H - 3 * k, x - 0.7 * k, H - 4.6 * k); ctx.lineTo(x + 0.7 * k, H - 4.6 * k); ctx.quadraticCurveTo(x + 1.4 * k, H - 3 * k, x + 1.1 * k, H); ctx.fill();
    ctx.strokeStyle = '#7a5c42'; ctx.lineWidth = 0.25 * k; ctx.lineCap = 'round';
    for (const [dx, dy] of [[-1.6, -1.3], [-0.6, -1.6], [0.5, -1.7], [1.5, -1.2]]) { ctx.beginPath(); ctx.moveTo(x + dx * 0.3 * k, H - 4.5 * k); ctx.lineTo(x + dx * k, H - (4.5 - dy) * k); ctx.stroke(); }
    ctx.fillStyle = '#6f8f3d'; for (const [dx, dy] of [[-1.6, -1.3], [0.5, -1.7], [1.5, -1.2]]) { ctx.beginPath(); ctx.arc(x + dx * k, H - (4.5 - dy) * k, 0.45 * k, 0, 7); ctx.fill(); }
  }
  function boulder(x, k) { const H = gy(); ctx.fillStyle = '#9a8b78'; ctx.beginPath(); ctx.ellipse(x, H - 0.9 * k, 1.6 * k, 1.1 * k, 0, Math.PI, 0); ctx.lineTo(x + 1.6 * k, H); ctx.lineTo(x - 1.6 * k, H); ctx.fill(); ctx.fillStyle = '#b3a490'; ctx.beginPath(); ctx.ellipse(x - 0.4 * k, H - 1.3 * k, 0.7 * k, 0.4 * k, -0.3, 0, 7); ctx.fill(); }
  function drawGround() {
    const Lv = lvNow(), s = cg.s, H = gy(), k = S();
    const g = ctx.createLinearGradient(0, H, 0, ch); g.addColorStop(0, Lv.id === 'drought' ? '#c9a56b' : '#c7b065'); g.addColorStop(1, Lv.id === 'drought' ? '#9c7a48' : '#8f7f45');
    ctx.fillStyle = g; ctx.fillRect(0, H, cw, ch - H);
    // 草
    ctx.strokeStyle = Lv.id === 'drought' ? 'rgba(150,120,70,.7)' : 'rgba(120,110,50,.6)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 70; i++) { const wx = Math.floor(cam.x) + i * 0.5, x = px(wx + ((i * 7919) % 10) / 20), y = H + ((i * 31) % 40) * (ch - H) / 40; if (x < -5 || x > cw + 5) continue; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2, y - 7); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 6); ctx.stroke(); }
    // 樹蔭
    for (const [a, b] of Lv.trees) { const x0 = px(a), x1 = px(b); if (x1 < -50 || x0 > cw + 50) continue; ctx.fillStyle = 'rgba(40,50,20,.28)'; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, H + 6, (x1 - x0) / 2 + 10, 12, 0, 0, 7); ctx.fill(); }
    // 泥巴
    for (const [a, b] of Lv.mud) { const x0 = px(a), x1 = px(b); if (x1 < -50 || x0 > cw + 50) continue; ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, H + 8, (x1 - x0) / 2 + 12, 13, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(160,120,80,.6)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(lerp(x0, x1, (i + 0.5) / 4) + Math.sin(time * 2 + i) * 3, H + 6 + (i % 2) * 5, 3, 0, 7); ctx.fill(); } fit('🟤', (x0 + x1) / 2, H + 30, 40, { size: 14, outline: null }); }
    // 路
    ctx.strokeStyle = 'rgba(214,190,140,.9)'; ctx.lineWidth = Math.max(8, k * 0.9); ctx.lineCap = 'round';
    ctx.beginPath(); let started = false;
    for (let x = Math.max(-2, cam.x - 1); x <= Math.min(Lv.len + 2, cam.x + cw / k + 1); x += 0.5) { const y = H + 4 - pathDY(x) * k * 0.6; if (!started) { ctx.moveTo(px(x), y); started = true; } else ctx.lineTo(px(x), y); }
    ctx.stroke();
    // 岔路
    Lv.forks.forEach((F, i) => {
      const x0 = px(F.x); if (x0 > cw + 300 || px(F.x + FORK_L) < -100) return;
      const chosen = s.chosen[i], waiting = s.fork === i;
      for (const dir of ['up', 'down']) {
        const sg = dir === 'up' ? 1 : -1, right = dir === F.ans, known = !!chosen;
        ctx.strokeStyle = dir === 'up' ? 'rgba(214,190,140,.75)' : 'rgba(214,190,140,.95)'; ctx.lineWidth = Math.max(6, k * (dir === 'up' ? 0.6 : 0.95));
        ctx.beginPath();
        const end = known ? (right ? 1 : 0.65) : 0.6;
        for (let u = 0; u <= end + 0.001; u += 0.05) { const dy = known && right ? sg * FORK_A * Math.sin(Math.PI * u) : sg * FORK_A * 1.7 * Math.sin(Math.PI * u * 0.5); const x = px(F.x + u * FORK_L), y = H + 4 - dy * k * 0.6; u ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        if (!(known && right)) ctx.stroke();
        if (known && !right) { const x = px(F.x + 0.65 * FORK_L), y = H + 4 - sg * FORK_A * 1.7 * Math.sin(Math.PI * 0.325) * k * 0.6; text('🌵', x + 6, y - 8, { size: Math.max(16, k * 0.9), outline: null }); text('✕', x + 6, y + 10, { size: 14, color: '#c0392b', outline: '#fff' }); }
        if (waiting) { const x = px(F.x + 0.45 * FORK_L), y = H + 4 - sg * FORK_A * 1.7 * Math.sin(Math.PI * 0.225) * k * 0.6; chip(dir === 'up' ? T('⬆ 上', '⬆ Up') : T('⬇ 下', '⬇ Down'), x, y - 10, { align: 'center', size: narrow ? 12 : 14, bg: 'rgba(40,24,8,.78)', color: '#ffe8b0' }); }
      }
      // 還沒選：草叢擋住，看不到哪一條通到水塘
      if (!chosen) { ctx.fillStyle = '#9c8a3c'; for (let j = 0; j < 9; j++) { const x = px(F.x + 6.5 + j * 0.55), y = H + 4 - FORK_A * 1.4 * k * 0.6 + (j % 3) * k * 0.5; ctx.beginPath(); ctx.moveTo(x - 6, y + 30); ctx.lineTo(x, y - 18 - (j % 2) * 8); ctx.lineTo(x + 6, y + 30); ctx.fill(); } }
      // 聽到隆隆聲：箭頭
      if (!chosen && s.heard[i]) { const sg = F.ans === 'up' ? 1 : -1, x = px(F.x + 0.55 * FORK_L), y = H + 4 - sg * FORK_A * 1.6 * k * 0.6 - 6; ctx.globalAlpha = 0.7 + 0.3 * Math.sin(time * 8); text(F.mark === 'storm' ? '⛈️' : '💧', x + 18, y - 4, { size: 20, outline: null }); ctx.globalAlpha = 1; ctx.strokeStyle = '#7cf0ff'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x0, H + 4); ctx.stroke(); ctx.setLineDash([]); }
    });
    // 乾掉的水塘
    if (Lv.dry) { const x0 = px(Lv.dry - 1), x1 = px(Lv.dry + 6); if (x1 > -40 && x0 < cw + 40) { ctx.fillStyle = '#b48d58'; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, H + 12, (x1 - x0) / 2, 12, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#7d5f37'; ctx.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const cx = lerp(x0, x1, (i + 0.5) / 6); ctx.beginPath(); ctx.moveTo(cx, H + 4); ctx.lineTo(cx + 6, H + 12); ctx.lineTo(cx - 3, H + 20); ctx.stroke(); } if (cg.s.dryShown) fit(T('乾掉的水塘', 'Dry waterhole'), (x0 + x1) / 2, H + 34, x1 - x0 + 40, { size: 12, color: '#fff3d6' }); } }
    // 終點的水塘
    const wx = px(Lv.len + 2.5); if (wx < cw + 200) {
      ctx.fillStyle = '#4aa3d6'; ctx.beginPath(); ctx.ellipse(wx + k * 3, H + 14, k * 6, 18, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(wx + k * 3, H + 14, k * (1 + i * 1.6 + (time % 1) * 0.6), 4 + i * 3, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      text('💧', wx + k * 3, H - 14, { size: 20, outline: null });
    }
  }
  function drawProps() {
    const Lv = lvNow(), k = S();
    for (const [a, b] of Lv.trees) { const x = px((a + b) / 2); if (x > -6 * k && x < cw + 6 * k) acacia(x, k, 1); }
    Lv.forks.forEach((F) => { const x = px(F.x - 2); if (x < -4 * k || x > cw + 4 * k) return; if (F.mark === 'baobab') baobab(x, k * 0.85); else if (F.mark === 'rock') boulder(x, k); else if (F.mark === 'acacia') acacia(x, k * 0.7, 0.8); });
  }
  function drawHerd() {
    const Lv = lvNow(), s = cg.s, k = S(), H = gy(), walking = s.walking || s.detour > 0;
    const ph = s.x * 2.2;
    const hot = clamp((s.heat - 55) / 45, 0, 1), mud = s.coat / M.COAT;
    const flop = cg.stage === 'fail' && cg.result === 'hot' ? clamp(cg.endT * 2, 0, 1) : 0;
    const Y = (x) => H + 4 - pathDY(x) * k * 0.6;
    // 兩個阿姨在後面
    const turned = s.callT > 0 && s.callWho !== s.calfName;
    for (const [d, sz] of [[11, 0.92], [6, 0.95]]) { const x = Math.max(-d, s.x - d); elephant(px(x), Y(x) - 2, k, { sz, walk: walking, ph: ph + d, ear: 0.3 + 0.3 * Math.sin(time * 1.5 + d), mud: mud * 0.6, flip: turned && d === 6 }); }
    // 小象
    if (s.calf) {
      const c = s.calf, cx = px(c.x), cy = Y(c.x) + 6, playing = c.play > 0, lost = cg.result === 'lost';
      elephant(cx, cy, k, { sz: 0.5, calf: true, walk: !playing && !lost && c.x < s.x - M.CALF_GAP - 0.05, ph: c.x * 3.5, ear: playing ? 0.5 + 0.5 * Math.sin(time * 6) : 0.2, trunk: playing ? 'up' : null, mud: playing && c.what === 'mud' ? 1 : 0 });
      if (playing && c.what === 'bird') { const bx = cx + k * 1.6 + Math.sin(time * 4) * k * 0.5, by = cy - k * 2.2 + Math.cos(time * 5) * 6; text('🐦', bx, by, { size: 16, outline: null }); }
      if (playing && c.what === 'mud') { ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.ellipse(cx, cy + 4, k * 1.3, 6, 0, 0, 7); ctx.fill(); }
      if (lost) text('😢', cx, cy - k * 2.2, { size: 20, outline: null });
      // 小象的名字（叫聲的樣子）
      if (cg.stage === 'play' || cg.stage === 'ready') {
        const bx = cx, by = cy - k * 2.1 - 16, bw = 46, bh = 24;
        ctx.fillStyle = 'rgba(255,248,230,.92)'; rrect(bx - bw / 2, by - bh / 2, bw, bh, 8); ctx.fill();
        ctx.beginPath(); ctx.moveTo(bx - 5, by + bh / 2); ctx.lineTo(bx, by + bh / 2 + 7); ctx.lineTo(bx + 5, by + bh / 2); ctx.fill();
        const p = NAME_WAVES[s.calfName]; ctx.strokeStyle = '#7b3f12'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
        p.forEach((v, j) => { const x = bx - 18 + j * 12, y = by + 8 - v * 16; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        if (playing) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 10); text('❗', bx + bw / 2 + 6, by - 4, { size: 16, outline: null }); ctx.globalAlpha = 1; }
      }
      // 小象在畫面外：左邊顯示牠在哪裡、叫什麼名字
      if (cx < 24 && (cg.stage === 'play' || cg.result === 'lost')) {
        const bx = 8, by = gy() - k * 3.6, bw = 92, bh = 50;
        ctx.fillStyle = c.play > 0 ? 'rgba(120,60,0,.9)' : 'rgba(28,18,8,.82)'; rrect(bx, by, bw, bh, 12); ctx.fill();
        if (c.play > 0) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; rrect(bx, by, bw, bh, 12); ctx.stroke(); }
        text(`◀ 🐘 ${M.gap(s).toFixed(0)} m`, bx + bw / 2, by + 14, { size: 12.5, color: '#fff3d6', outline: null });
        ctx.fillStyle = 'rgba(255,248,230,.95)'; rrect(bx + 14, by + 26, bw - 28, 19, 6); ctx.fill();
        const p = NAME_WAVES[s.calfName]; ctx.strokeStyle = '#7b3f12'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
        p.forEach((v, j) => { const x = bx + 26 + j * 13, y = by + 41 - v * 12; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        if (c.play > 0) text(c.what === 'bird' ? '🐦' : '🟤', bx + bw - 6, by + 4, { size: 16, outline: null });
      }
    } else {
      const x = Math.max(-3, s.x - 3.2); elephant(px(x), Y(x) + 6, k, { sz: 0.5, calf: true, walk: walking, ph: ph * 1.4 + 1, ear: 0.2, mud });
    }
    // 女族長
    let mx = s.x, myOff = 0;
    if (s.detour > 0) { const F = Lv.forks.find((f, i) => s.chosen[i] && s.chosen[i] !== f.ans && Math.abs(f.x - s.x) < 0.1); if (F) { const p = 1 - s.detour / M.DETOUR, u = (1 - Math.abs(1 - 2 * p)) * 0.6; mx = F.x + u * FORK_L; myOff = (s.detourDir === 'up' ? 1 : -1) * FORK_A * 1.7 * Math.sin(Math.PI * u * 0.5); } }
    const x = px(mx), y = H + 4 - (myOff || pathDY(mx)) * k * 0.6;
    const listening = s.listen > 0;
    if (listening) {
      const nf = M.nextFork(Lv, s), F = nf >= 0 && Lv.forks[nf].x - s.x < 26 ? Lv.forks[nf] : null;
      const srcX = F ? px(F.x + FORK_L * 0.9) : cw + 40, srcY = F ? H + 4 - (F.ans === 'up' ? 1 : -1) * FORK_A * 2.2 * k * 0.6 : H;
      const prog = clamp(s.listen / M.LISTEN_T, 0, 1);
      for (let i = 0; i < 4; i++) { const r = ((time * 0.9 + i / 4) % 1); ctx.globalAlpha = (1 - r) * 0.8 * prog; ctx.strokeStyle = '#7cf0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(lerp(srcX, x + k, r), lerp(srcY, y, r), 18 + r * 30, 6 + r * 8, 0, 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y - k * 4.4, 14, -Math.PI / 2, -Math.PI / 2 + prog * 6.283); ctx.stroke();
      text('👣', x, y - k * 4.4, { size: 14, outline: null });
    }
    elephant(x, y, k, { sz: 1.08, walk: walking, ph, ear: cg.earPh > 0 ? Math.sin(cg.earPh * Math.PI) : 0.12 + 0.05 * Math.sin(time * 2), hot, mud, listen: listening, lift: listening, glow: listening, flop, trunk: cg.stage === 'top' ? 'drink' : null, flip: s.detour > 0 && s.detour < M.DETOUR / 2 });
    if (flop > 0.5) text('🥵', x + k * 1.6, y - k * 3.4, { size: 24, outline: null });
  }
  function drawMap() {
    const Lv = lvNow(), s = cg.s; if (s.ph !== 'map' || cg.stage !== 'play') return;
    const old = s.mapKind === 'old', w = Math.min(cw - 20, 600), h = Math.min(ch - 40, narrow ? 200 : 250), x0 = (cw - w) / 2, y0 = Math.max(16, (ch - h) / 2);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = old ? '#e9dcc0' : '#f6ecd4'; rrect(x0, y0, w, h, 18); ctx.fill(); ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 3; ctx.stroke();
    fit(old ? T('🧠 想起來了！很久以前大旱時的路', '🧠 I remember! The route from a drought long ago') : T('🧠 女族長的記憶地圖：記住！', '🧠 The matriarch’s memory map: remember it!'), cw / 2, y0 + 22, w - 30, { size: narrow ? 15 : 18, color: '#5a3410', outline: null });
    const forks = Lv.forks.map((F, i) => ({ F, i })).filter(({ F }) => (old ? F.old : !F.old));
    const a = old ? (Lv.dry || 0) : 0, b = old ? Lv.len : (Lv.dry || Lv.len);
    const lx0 = x0 + 40, lx1 = x0 + w - 40, ly = y0 + h * 0.52, amp = h * 0.17, mx = (wx) => lerp(lx0, lx1, (wx - a) / Math.max(1, b - a));
    ctx.strokeStyle = '#a07a4a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx0, ly); ctx.lineTo(lx1, ly); ctx.stroke();
    text('🐘', lx0, ly - 18, { size: 22, outline: null });
    text(old || !Lv.dry ? '💧' : '💧', lx1, ly - 18, { size: 22, outline: null });
    if (!old && Lv.dry) fit(T('每年去的水塘', 'The usual waterhole'), lx1, ly + 22, 110, { size: 11.5, color: '#5a3410', outline: null });
    for (const { F } of forks) {
      const fx = mx(F.x);
      const known = old ? F.old : F.known;
      const ico = { baobab: '🌳', rock: '🪨', acacia: '🌿', storm: '⛈️' }[F.mark];
      text(ico, fx - 4, ly - 30, { size: 22, outline: null });
      if (known) {
        const sg = F.ans === 'up' ? -1 : 1;
        ctx.strokeStyle = '#2f8f4e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(fx, ly); ctx.quadraticCurveTo(fx + 30, ly + sg * amp * 2, fx + 60, ly); ctx.stroke();
        ctx.strokeStyle = 'rgba(160,60,40,.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx, ly); ctx.lineTo(fx + 24, ly - sg * amp * 0.75); ctx.stroke();
        text('✕', fx + 28, ly - sg * amp * 0.85, { size: 14, color: '#b03a2e', outline: null });
        text(F.ans === 'up' ? '⬆' : '⬇', fx + 30, ly + sg * (amp + 12), { size: 20, color: '#1d6b37', outline: '#fff' });
      } else { text('❓', fx + 26, ly + 2, { size: 22, outline: null }); fit(T('不記得：用腳聽', 'Not in memory: listen'), fx + 26, ly + 30, 120, { size: 11.5, color: '#5a3410', outline: null }); }
    }
    const p = clamp(s.mapT / (old ? 4.5 : 4), 0, 1);
    ctx.fillStyle = '#d8c39a'; rrect(x0 + 20, y0 + h - 22, w - 40, 8, 4); ctx.fill();
    ctx.fillStyle = '#c0582b'; rrect(x0 + 20, y0 + h - 22, (w - 40) * p, 8, 4); ctx.fill();
  }
  function drawHud() {
    const s = cg.s, Lv = lvNow(), sp = M.spot(Lv, s.x), bw = Math.min(narrow ? 150 : 200, cw * 0.42), x = 10, y = 10;
    ctx.fillStyle = 'rgba(28,18,8,.8)'; rrect(x, y, bw, 52, 14); ctx.fill();
    const bx = x + 30, bwi = bw - 42;
    // 體溫
    text('🌡', x + 15, y + 15, { size: 14, outline: null });
    ctx.fillStyle = '#3b2a1a'; rrect(bx, y + 9, bwi, 11, 5); ctx.fill();
    ctx.fillStyle = s.heat > M.WARN ? '#ff5a3d' : s.heat > 55 ? '#ffb347' : '#5be28a'; rrect(bx, y + 9, Math.max(5, bwi * s.heat / 100), 11, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(bx + bwi * M.WARN / 100 - 1, y + 6, 2, 17);
    // 搧耳速度（綠色＝剛好）
    text('👂', x + 15, y + 37, { size: 14, outline: null });
    const fmax = 4, hot = sp.ta >= M.TB;
    ctx.fillStyle = '#3b2a1a'; rrect(bx, y + 31, bwi, 11, 5); ctx.fill();
    ctx.fillStyle = hot ? 'rgba(255,90,61,.45)' : 'rgba(91,226,138,.55)'; ctx.fillRect(bx + bwi * (hot ? 0 : M.SWEET[0] / fmax), y + 31, bwi * (hot ? 1 : (M.SWEET[1] - M.SWEET[0]) / fmax), 11);
    const nx = bx + bwi * clamp(s.f / fmax, 0, 1); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(nx, y + 29); ctx.lineTo(nx - 5, y + 24); ctx.lineTo(nx + 5, y + 24); ctx.fill(); ctx.fillRect(nx - 1.5, y + 29, 3, 15);
    // 氣溫和體溫
    const tcol = hot ? '#ffb4a8' : '#b8f0ff';
    chip(T(`空氣 ${sp.ta}°C｜大象 ${M.TB}°C`, `Air ${sp.ta}°C | Elephant ${M.TB}°C`), cw - 62, y + 4, { align: 'right', size: narrow ? 11 : 13, color: tcol, maxW: cw - bw - 80 });
    chip(sp.kind === 'shade' ? T('🌳 樹蔭', '🌳 Shade') : sp.kind === 'mud' ? T('🟤 泥巴', '🟤 Mud') : T('☀️ 大太陽', '☀️ Full sun'), cw - 62, y + 32, { align: 'right', size: narrow ? 11 : 12.5, color: '#fff3d6', maxW: cw - bw - 80 });
    // 目標
    const d = Math.max(0, Lv.len - s.x);
    let goal = T(`💧 離水塘 ${d.toFixed(0)} m`, `💧 ${d.toFixed(0)} m to water`);
    if (s.calf) goal += T(`  ·  🐘 小象落後 ${M.gap(s).toFixed(0)} m`, `  ·  🐘 calf ${M.gap(s).toFixed(0)} m behind`);
    chip(goal, cw / 2, y + 60, { align: 'center', size: narrow ? 11.5 : 13, color: s.calf && M.gap(s) > 20 ? '#ffb4a8' : '#fff3d6', maxW: cw - 20 });
  }
  /** 右下角：耳朵的熱往哪裡走（身體→耳朵→空氣）。 */
  function drawEarFlow() {
    const s = cg.s, Lv = lvNow(), sp = M.spot(Lv, s.x); if (cg.stage !== 'play' || s.ph !== 'walk') return;
    const rate = M.earCool(sp.ta, s.f), w = narrow ? 124 : 160, h = narrow ? 56 : 66, x = cw - w - 8, y = ch - h - 22;
    ctx.fillStyle = 'rgba(28,18,8,.82)'; rrect(x, y, w, h, 12); ctx.fill();
    fit(T('耳朵的熱往哪走', 'Where ear heat goes'), x + w / 2, y + 11, w - 10, { size: 10.5, color: '#f3dcb5', weight: 700 });
    const cy = y + h * 0.6;
    text('🐘', x + 16, cy, { size: narrow ? 16 : 19, outline: null });
    text('👂', x + w / 2, cy, { size: narrow ? 16 : 19, outline: null });
    text(sp.ta >= M.TB ? '🔥' : '🌬️', x + w - 16, cy, { size: narrow ? 16 : 19, outline: null });
    const arrow = (x0, x1, col, wdt) => { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = wdt; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1 - Math.sign(x1 - x0) * 6, cy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x1, cy); ctx.lineTo(x1 - Math.sign(x1 - x0) * 8, cy - 6); ctx.lineTo(x1 - Math.sign(x1 - x0) * 8, cy + 6); ctx.fill(); };
    const a1 = x + 30, a2 = x + w / 2 - 14, a3 = x + w / 2 + 14, a4 = x + w - 30;
    arrow(a1, a2, '#ff7a5c', 3);
    const wdt = clamp(Math.abs(rate) * 0.8, 2, 7);
    if (rate >= 0) arrow(a3, a4, '#7cdcff', wdt); else arrow(a4, a3, '#ff5a3d', wdt);
  }
  function hint() {
    const s = cg.s, Lv = lvNow(), sp = M.spot(Lv, s.x), ahead = M.spot(Lv, s.x + 5);
    if (cg.stage === 'ready') return [T('👆 按「前進」或點畫面：往前走，再按一次停下', '👆 Press “Walk” or tap the screen to go; again to stop'), '#fff3d6'];
    if (cg.stage !== 'play' || s.ph !== 'walk') return null;
    if (s.detour > 0) return [T('🌵 走錯了，回頭……', '🌵 Wrong way, turning back…'), '#ffd0c0'];
    if (s.fork >= 0) return s.heard[s.fork] ? [T('👣 聽到了！照箭頭選路', '👣 Heard it! Follow the arrow'), '#b8f0ff'] : [T('🔀 記得嗎？不記得就按住「用腳聽」', '🔀 Remember? If not, hold “Listen”'), '#fff3d6'];
    if (s.calf && s.calf.play > 0) return [T('❗ 小象在玩！按牠的名字叫牠', '❗ The calf is playing! Call its name'), '#ffd56a'];
    if (s.calf && M.gap(s) > 20) return [T('🐘 小象落後了！叫牠或等一下', '🐘 The calf is behind! Call it or wait'), '#ffd56a'];
    if (sp.ta >= M.TB && sp.kind === 'sun') return [T('🔥 空氣比體溫熱：別搧，快找樹蔭', '🔥 Air hotter than you: do not flap, find shade'), '#ffd0c0'];
    if (sp.kind === 'mud') return s.walking ? [T('🟤 泥巴！停下來滾一滾', '🟤 Mud! Stop for a roll'), '#fff3d6'] : [T('🟤 好涼……涼了再走', '🟤 Lovely… go on when cool'), '#b8f0ff'];
    if (sp.kind === 'shade') return s.heat > 40 ? [T('🌳 樹蔭下休息：按「停」，等體溫降下來', '🌳 Rest in the shade: press Stop until you cool'), '#b8f0ff'] : [T('🌳 涼快了，出發！', '🌳 Cool enough, let’s go!'), '#b8ffcf'];
    if (s.f > M.SWEET[1] + 0.5) return [T('💦 搧太快了！慢一點', '💦 Flapping too fast! Slow down'), '#ffd0c0'];
    if (s.f < 0.3 && sp.ta < M.TB && s.heat > 45) return [T('👂 一下一下搧耳朵！', '👂 Tap to flap your ears!'), '#fff3d6'];
    if (ahead.kind === 'shade' && s.heat > 50) return [T('🌳 前面有樹蔭', '🌳 Shade ahead'), '#b8f0ff'];
    return [T('🐘 帶大家往水塘走', '🐘 Lead the family to water'), '#fff3d6'];
  }
  function drawGame(dt) {
    screen(); camUpdate(dt);
    const shx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(shx, shy);
    drawSky(); drawGround(); drawProps(); drawHerd();
    ctx.restore();
    if (cg.lightning > 0) { ctx.fillStyle = `rgba(255,255,230,${cg.lightning * 0.5})`; ctx.fillRect(0, 0, cw, ch); }
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    if (cg.stage !== 'ready') { drawHud(); drawEarFlow(); }
    const h = hint(); if (h) fit(h[0], cw / 2, narrow ? 104 : 108, cw - 24, { size: narrow ? 13 : 16, color: h[1] });
    drawMap();
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(28,18,8,.35)'; ctx.fillRect(0, 0, cw, ch);
      fit(L(LEVEL_TEXT[lvNow().id].name), cw / 2, ch * 0.34, cw - 30, { size: narrow ? 20 : 28, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.34 + (narrow ? 30 : 38), { size: narrow ? 13 : 16, color: '#ffe8c0' });
    }
  }

  // ---------- 玩法二：大象研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const NV = () => VIEW.w;
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-footpad-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function wrong() { tone('square', 220, 160, 0.2, 0.05); buzz(30); }
  function labBg(top = '#3a2a18', bot = '#5a4326') { const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, NV(), VIEW.h); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }

  // 腳墊試驗台
  function padDrop(id) {
    if (rs.padSel && rs.padT < padDur()) return;
    ac(); rs.padSel = id; rs.padT = 0; rs.padRes[id] = rs.padRes[id] || M.padDrop(id); rs.padBoom = false; pop(500, 0.08); renderPanel();
  }
  const PAD_SLOW = 5;
  const padDur = () => 0.6 * PAD_SLOW;
  function padQuiz(i) { if (rs.padQuiz === 0) return; rs.padQuiz = i; if (i === 0) setTimeout(() => labCard('pad'), 300); else wrong(); renderPanel(); }
  function drawPad(dt) {
    labBg('#2f2418', '#4c3a24');
    const W = NV(), n = W < 700, rigX = n ? 40 : 70, rigW = n ? 180 : 240, padTop = 470, padH = 80, scale = 1000;
    const r = rs.padSel ? rs.padRes[rs.padSel] : null;
    let y = -M.PAD_H, F = 0, tm = 0;
    if (r) {
      const prev = rs.padT; rs.padT = Math.min(padDur() + 1, rs.padT + dt); tm = Math.min(0.6, rs.padT / PAD_SLOW);
      const tr = r.trace; let j = 0; while (j < tr.length - 1 && tr[j + 1].t < tm) j++;
      y = tr[j].y; F = tr[j].F;
      if (prev < padDur() && rs.padT >= padDur()) { if (!rs.padTried[rs.padSel]) { rs.padTried[rs.padSel] = true; renderPanel(); } }
      if (!rs.padBoom && y > 0) { rs.padBoom = true; if (r.bottom) { shake = 0.4; tone('square', 160, 60, 0.3, 0.12); buzz([60, 30, 60]); } else if (rs.padSel === 'hard') { tone('square', 300, 120, 0.15, 0.1); buzz(50); } else { tone('sine', 140, 80, 0.3, 0.1); } }
    }
    // 地板和墊子
    ctx.fillStyle = '#6d6a66'; ctx.fillRect(rigX - 20, padTop + padH, rigW + 40, 40);
    const comp = clamp(y, 0, M.PAD_T) * scale, col = { soft: '#f7d774', mid: '#f0b35a', hard: '#c98a44' }[rs.padSel || 'mid'];
    ctx.fillStyle = col; rrect(rigX, padTop + comp, rigW, padH - comp, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(80,50,20,.4)'; ctx.lineWidth = 2; for (let i = 1; i < 4; i++) { const yy = padTop + comp + (padH - comp) * i / 4; ctx.beginPath(); ctx.moveTo(rigX + 8, yy); ctx.lineTo(rigX + rigW - 8, yy); ctx.stroke(); }
    // 象腳（重物）
    const by = padTop + y * scale;
    ctx.fillStyle = HIDE; rrect(rigX + 30, by - 150, rigW - 60, 150, 16); ctx.fill();
    ctx.fillStyle = '#e8e0cf'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(rigX + 50 + i * (rigW - 100) / 3, by - 6, 9, Math.PI, 0); ctx.fill(); }
    vtext('10 kg', rigX + rigW / 2, by - 80, { size: 22 });
    if (r && rs.padT >= padDur() * 0.25) {
      if (r.bottom) vtext(T('💥 壓到底了！', '💥 Bottomed out!'), rigX + rigW / 2, padTop - 190 + 0, { size: 24, color: '#ffb4a8' });
      else if (rs.padSel === 'hard') vtext(T('😣 太硬，好痛', '😣 Too stiff: ouch'), rigX + rigW / 2, padTop - 190, { size: 24, color: '#ffd0a0' });
      else vtext(T('😌 慢慢停住', '😌 A gentle stop'), rigX + rigW / 2, padTop - 190, { size: 24, color: '#b8ffcf' });
    }
    if (r && rs.padT < padDur()) vtext(T(`慢動作 ×${PAD_SLOW}`, `Slow motion ×${PAD_SLOW}`), rigX + rigW / 2, 60, { size: 16, color: '#ffe8c0' });
    // 力的曲線
    const gx = n ? rigX + rigW + 30 : rigX + rigW + 60, gw = W - gx - 30, gy0 = 520, gh = 380, Fmax = 7000;
    ctx.fillStyle = 'rgba(20,12,4,.5)'; rrect(gx - 10, gy0 - gh - 30, gw + 20, gh + 70, 14); ctx.fill();
    vtext(T('腳下的力（牛頓）', 'Force under the foot (N)'), gx + gw / 2, gy0 - gh - 10, { size: 16, color: '#f3dcb5' });
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy0); ctx.lineTo(gx + gw, gy0); ctx.moveTo(gx, gy0); ctx.lineTo(gx, gy0 - gh); ctx.stroke();
    const t0 = 0.2, t1 = 0.45, tx = (t) => gx + (t - t0) / (t1 - t0) * gw, fy = (f) => gy0 - clamp(f / Fmax, 0, 1.02) * gh;
    for (const p of M.PADS) {
      const rr = rs.padRes[p.id]; if (!rr || (!rs.padTried[p.id] && p.id !== rs.padSel)) continue;
      const lim = p.id === rs.padSel ? tm : 1;
      ctx.strokeStyle = { soft: '#f7d774', mid: '#7cf0a4', hard: '#ff8a6a' }[p.id]; ctx.lineWidth = p.id === rs.padSel ? 4 : 2.5; ctx.beginPath(); let st = false;
      for (const q of rr.trace) { if (q.t < t0 || q.t > t1 || q.t > lim) continue; const X = tx(q.t), Y = fy(q.F); st ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); st = true; } ctx.stroke();
      if (rs.padTried[p.id]) { const pk = rr.trace.reduce((a, q) => (q.F > a.F ? q : a), { F: 0, t: 0 }); vtext(`${PAD_ICO[p.id]} ${Math.round(rr.peak)} N`, clamp(tx(pk.t), gx + 50, gx + gw - 50), Math.max(gy0 - gh + 16, fy(rr.peak) - 16), { size: 15, color: '#fff' }); }
    }
    if (!rs.padSel) vtext(T('選一種墊子，讓象腳掉下去！', 'Pick a pad and drop the foot!'), gx + gw / 2, gy0 - gh / 2, { size: 20, color: '#ffe8c0' });
    vtext(T('時間 →', 'time →'), gx + gw - 30, gy0 + 18, { size: 13, color: '#cdb89a' });
    void F;
  }
  // 耳朵散熱
  function earPick(kind, v) {
    ac();
    if (kind === 'ta') rs.ta = v; else if (kind === 'f') rs.fi = v; else rs.blood = !rs.blood;
    const key = `${rs.ta}|${rs.fi}|${rs.blood ? 1 : 0}`; rs.earSeen[key] = true; pop(500 + rs.fi * 80, 0.07); renderPanel();
  }
  const earMissions = () => {
    const seen = (ta, fi, b = 1) => rs.earSeen[`${ta}|${fi}|${b}`];
    return {
      best: [0, 1, 2, 3].filter((i) => seen(25, i)).length >= 3 && seen(25, 2) && seen(25, 3),
      hot: [1, 2, 3].some((i) => seen(40, i)),
      blood: Object.keys(rs.earSeen).some((k) => k.endsWith('|0')),
    };
  };
  function earQuiz(i) { if (rs.earQuiz === 0) return; rs.earQuiz = i; if (i === 0) setTimeout(() => labCard('flap'), 300); else wrong(); renderPanel(); }
  function drawEar(dt) {
    labBg(rs.ta >= M.TB ? '#6a3a1c' : rs.ta > 30 ? '#4b3a22' : '#23405a', '#3a2c1a');
    rs.earT += dt;
    const W = NV(), n = W < 700, f = M.FLAPS[rs.fi], rate = M.earCool(rs.ta, f, rs.blood ? 1 : 0), cost = M.COST * f * f;
    const bx = n ? 90 : 170, ex = n ? 300 : 470, ey = 300;
    // 身體
    ctx.fillStyle = HIDE; ctx.beginPath(); ctx.ellipse(bx, ey + 40, n ? 80 : 120, n ? 140 : 170, 0, 0, 7); ctx.fill();
    vtext(T('身體 36°C', 'Body 36°C'), bx, ey + 40, { size: n ? 17 : 20 });
    // 耳朵
    const flap = f > 0 ? Math.abs(Math.sin(rs.earT * Math.PI * Math.min(f, 2.5))) : 0, ew = (n ? 150 : 210) * (1 - flap * 0.45);
    ctx.fillStyle = rs.blood ? '#b8968c' : '#9c948d'; ctx.beginPath(); ctx.moveTo(ex - 60, ey - 120); ctx.bezierCurveTo(ex + ew, ey - 200, ex + ew * 1.1, ey + 140, ex - 20, ey + 190); ctx.bezierCurveTo(ex - 70, ey + 120, ex - 80, ey, ex - 60, ey - 120); ctx.fill();
    ctx.strokeStyle = rs.blood ? 'rgba(210,40,40,.75)' : 'rgba(120,120,120,.6)'; ctx.lineWidth = 5;
    for (const v of [-0.6, -0.1, 0.4, 0.9]) { ctx.beginPath(); ctx.moveTo(ex - 50, ey + v * 80); ctx.quadraticCurveTo(ex + ew * 0.3, ey + v * 110 - 30, ex + ew * 0.7, ey + v * 140); ctx.stroke(); }
    if (rs.blood) { for (let i = 0; i < 6; i++) { const u = (rs.earT * 0.6 + i / 6) % 1; ctx.fillStyle = '#ff6a5a'; ctx.beginPath(); ctx.arc(lerp(bx + 60, ex + ew * 0.5, u), ey - 40 + Math.sin(u * 6) * 20, 6, 0, 7); ctx.fill(); } }
    // 空氣
    const ax = W - (n ? 70 : 120);
    vtext(`${rs.ta >= M.TB ? '🔥' : '🌬️'} ${T('空氣', 'Air')} ${rs.ta}°C`, ax, 90, { size: n ? 20 : 24, color: rs.ta >= M.TB ? '#ffb4a8' : '#b8f0ff' });
    // 熱流箭頭
    const arrow = (x0, y0, x1, y1, col, w) => { const a = Math.atan2(y1 - y0, x1 - x0); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * 14, y1 - Math.sin(a) * 14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - 0.5) * 24, y1 - Math.sin(a - 0.5) * 24); ctx.lineTo(x1 - Math.cos(a + 0.5) * 24, y1 - Math.sin(a + 0.5) * 24); ctx.fill(); };
    if (rs.blood) arrow(bx + 30, ey - 120, ex - 20, ey - 150, '#ff7a5c', 7);
    const aw = clamp(Math.abs(rate + cost) * 1.6, 3, 22);
    const out = rate + cost >= 0;
    if (Math.abs(rate + cost) > 0.05) { if (out) arrow(ex + ew * 0.7, ey, ax - 30, ey, '#7cdcff', aw); else arrow(ax - 30, ey, ex + ew * 0.7, ey, '#ff5a3d', aw); }
    if (cost > 0.05) { vtext(`💪 ${T('搧耳的肌肉', 'Flapping muscles')} +${f1(cost)}`, ex, ey + 240, { size: n ? 15 : 17, color: '#ffd0a0' }); }
    // 數字
    const good = rate > 0;
    ctx.fillStyle = 'rgba(20,12,4,.6)'; rrect(W / 2 - (n ? 170 : 220), 24, n ? 340 : 440, 74, 16); ctx.fill();
    vtext(good ? T(`每秒帶走的熱：${f1(rate)}`, `Heat removed per second: ${f1(rate)}`) : T(`熱反而跑進身體：${f1(-rate)}`, `Heat flowing in instead: ${f1(-rate)}`), W / 2, 50, { size: n ? 20 : 24, color: good ? '#b8ffcf' : '#ffb4a8' });
    vtext(T('（遊戲的數字，越大越涼快）', '(game numbers: bigger is cooler)'), W / 2, 80, { size: 13, color: '#e8d5b5' });
    void dt;
  }
  // 輸送帶換牙
  function chew() {
    const th = rs.teeth; if (th.cur >= M.MOLARS - 1 || th.fall > 0) return;
    ac(); th.wear++; rs.chewT = 0.25; tone('square', 180 + rnd(60), 90, 0.08, 0.06); hiss(3000, 1500, 0.08, 0.05);
    const k = Math.min(cw, ch) / 640;
    for (let i = 0; i < 6; i++) puff(cw / 2 + rnd(-30, 30) * k, ch * 0.5, rnd(-80, 80), rnd(-160, -60), 'grit', 3, 0.6, i % 2 ? '#7da44a' : '#e8e0cf');
    if (th.wear >= M.CHEWS) { th.fall = 1.1; th.wear = M.CHEWS; tone('sine', 400, 200, 0.3, 0.08); buzz(40); }
    renderPanel();
  }
  function teethQuiz(i) { if (rs.teethQuiz === 0) return; rs.teethQuiz = i; if (i === 0) setTimeout(() => labCard('teeth'), 300); else wrong(); renderPanel(); }
  function drawTeeth(dt) {
    labBg('#3d2b1a', '#5c4128');
    const th = rs.teeth, W = NV(), n = W < 700;
    if (th.fall > 0) { th.fall -= dt; if (th.fall <= 0) { th.fall = 0; th.cur++; th.wear = 0; ding(); renderPanel(); } }
    rs.chewT = Math.max(0, rs.chewT - dt);
    // 下顎
    const jx0 = n ? 40 : 110, jx1 = W - (n ? 40 : 110), jy = 400, jw = jx1 - jx0;
    ctx.fillStyle = '#e9dcc0'; ctx.beginPath(); ctx.moveTo(jx0, jy - 30); ctx.lineTo(jx1 - 40, jy - 30); ctx.quadraticCurveTo(jx1 + 10, jy - 20, jx1, jy + 50); ctx.quadraticCurveTo(jx1 - 100, jy + 150, jx0 + 60, jy + 130); ctx.quadraticCurveTo(jx0 - 30, jy + 60, jx0, jy - 30); ctx.fill();
    vtext(T('← 後面（新牙長出來）', '← Back (new teeth form)'), jx0 + (n ? 110 : 150), jy + 170, { size: n ? 14 : 17, color: '#f3dcb5' });
    vtext(T('前面（磨壞的掉出去）→', 'Front (worn teeth drop out) →'), jx1 - (n ? 120 : 170), jy + 170, { size: n ? 14 : 17, color: '#f3dcb5' });
    // 臼齒：slot 0＝最前面（用的那顆）
    const mw = n ? 150 : 230, mh = 110, slotX = (slot) => jx1 - 70 - mw / 2 - slot * (mw + 20);
    const slide = th.fall > 0 ? 1 - th.fall / 1.1 : 0;
    for (let i = th.cur; i < M.MOLARS; i++) {
      const slot = i - th.cur - slide; if (slot > 2.3) continue;
      const x = slotX(slot), emerge = clamp(slot - 1, 0, 1.3) / 1.3, y = jy - mh + 30 + emerge * 60 + (i === th.cur ? th.wear / M.CHEWS * 34 : 0);
      if (i === th.cur && th.fall > 0) { const fx = x + slide * 160, fy = y + slide * slide * 220; ctx.globalAlpha = 1 - slide; drawMolar(fx, fy, mw, mh * 0.4, 1); ctx.globalAlpha = 1; continue; }
      drawMolar(x, y, mw, mh - (i === th.cur ? th.wear / M.CHEWS * 34 : 0), i === th.cur ? th.wear / M.CHEWS : 0);
      vtext(T(`第 ${i + 1} 套`, `Set ${i + 1}`), x, jy + 80, { size: n ? 15 : 18, color: '#5a3410', outline: null });
    }
    // 上面的牙在磨
    if (rs.chewT > 0) { ctx.fillStyle = 'rgba(233,220,192,.9)'; rrect(slotX(0) - mw / 2, jy - mh - 50 + rs.chewT * 60, mw, 34, 8); ctx.fill(); }
    vtext(T(`正在用：第 ${th.cur + 1} 套 / ${M.MOLARS}`, `In use: set ${th.cur + 1} of ${M.MOLARS}`), W / 2, 60, { size: n ? 22 : 26, color: '#fff3d6' });
    vtext('🌿🌿🌿', W / 2, 110, { size: 26, outline: null });
  }
  function drawMolar(x, y, w, h, wear) {
    ctx.fillStyle = wear > 0.7 ? '#c9b893' : '#f6f0e0'; rrect(x - w / 2, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(120,100,70,.6)'; ctx.lineWidth = 3; for (let i = 1; i < 7; i++) { const xx = x - w / 2 + w * i / 7; ctx.beginPath(); ctx.moveTo(xx, y + 6); ctx.lineTo(xx - 4, y + h - 6); ctx.stroke(); }
  }
  // 萬能象鼻
  function trunkPick(id) {
    const tr = rs.tr, q = M.TRUNK[tr.i]; if (!q || tr.okT > 0) return;
    ac(); tr.pick = id;
    if (id === q.ans) { tr.okT = 1.6; ding(); if (id === 'suck') splash(); else if (id === 'lift') thud(); }
    else wrong();
    renderPanel();
  }
  const thud = () => { tone('sine', 120, 45, 0.3, 0.2); };
  function trunkNext() { const tr = rs.tr; if (tr.okT > 0 || tr.pick !== M.TRUNK[tr.i]?.ans) return; tr.i++; tr.pick = null; pop(600, 0.08); if (tr.i >= M.TRUNK.length) labCard('trunk'); else renderPanel(); }
  function drawTrunk(dt) {
    const tr = rs.tr, q = M.TRUNK[Math.min(tr.i, M.TRUNK.length - 1)], W = NV(), n = W < 700;
    labBg(q.id === 'river' ? '#2a5878' : '#5fa6d0', q.id === 'river' ? '#1d3c55' : '#c9b072');
    const done = tr.pick === q.ans; if (tr.okT > 0) tr.okT = Math.max(0, tr.okT - dt);
    const p = done ? 1 - tr.okT / 1.6 : 0, gy0 = 520;
    if (q.id !== 'river') { ctx.fillStyle = '#b99a5c'; ctx.fillRect(0, gy0, W, VIEW.h - gy0); }
    const hx = n ? 170 : 300, hy = q.id === 'river' ? 470 : 300, k = n ? 80 : 105;
    if (q.id === 'river') { ctx.fillStyle = 'rgba(60,140,200,.85)'; ctx.fillRect(0, 380, W, VIEW.h - 380); }
    if (q.id === 'drink') { ctx.fillStyle = '#4aa3d6'; ctx.beginPath(); ctx.ellipse(W - (n ? 150 : 260), gy0 + 20, n ? 130 : 200, 30, 0, 0, 7); ctx.fill(); }
    // 頭
    ctx.fillStyle = HIDE; ctx.beginPath(); ctx.ellipse(hx - k * 0.5, hy - k * 0.2, k * 1.4, k * 1.1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#9c948d'; ctx.beginPath(); ctx.ellipse(hx - k * 1.2, hy - k * 0.1, k * 0.9, k * 1.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#231f1b'; ctx.beginPath(); ctx.arc(hx + k * 0.1, hy - k * 0.5, 7, 0, 7); ctx.fill();
    // 鼻子的終點
    const obj = { peanut: [W * 0.62, gy0 - 8], log: [W * 0.62, gy0 - 30], drink: [W - (n ? 150 : 260), gy0 + 10], river: [hx + k * 1.8, 180] }[q.id];
    let tip = [hx + k * 1.3, hy + k * 1.6];
    if (done) {
      if (q.id === 'peanut') { const up = p > 0.5 ? (p - 0.5) * 2 : 0; tip = [lerp(tip[0], obj[0], Math.min(1, p * 2)), lerp(tip[1], obj[1], Math.min(1, p * 2)) - up * 200]; }
      else if (q.id === 'log') { const up = p > 0.4 ? (p - 0.4) / 0.6 : 0; tip = [lerp(tip[0], obj[0], Math.min(1, p * 2.5)), obj[1] - up * 160]; }
      else if (q.id === 'drink') { tip = p < 0.5 ? [lerp(tip[0], obj[0], p * 2), lerp(tip[1], obj[1], p * 2)] : [lerp(obj[0], hx + k * 0.6, (p - 0.5) * 2), lerp(obj[1], hy + k * 0.6, (p - 0.5) * 2)]; }
      else tip = [lerp(tip[0], obj[0], p), lerp(tip[1], obj[1], p)];
    }
    ctx.strokeStyle = HIDE; ctx.lineWidth = k * 0.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx + k * 0.6, hy); ctx.quadraticCurveTo(hx + k * 1.6, hy + k * 0.2, tip[0], tip[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,64,58,.35)'; ctx.lineWidth = k * 0.2; ctx.stroke();
    // 東西
    if (q.id === 'peanut') { const [x, y] = done && p > 0.5 ? tip : obj; text('🥜', x, y - 4, { size: 30, outline: null }); }
    if (q.id === 'log') { const [x, y] = done && p > 0.4 ? [tip[0], tip[1]] : obj; ctx.fillStyle = '#7a5230'; rrect(x - 140, y - 24, 280, 48, 22); ctx.fill(); ctx.fillStyle = '#b5885a'; ctx.beginPath(); ctx.ellipse(x + 140, y, 14, 24, 0, 0, 7); ctx.fill(); }
    if (q.id === 'drink' && done && p > 0.5) for (let i = 0; i < 3; i++) puff(cw * 0.35, ch * 0.5, rnd(-40, 40), rnd(-60, 20), 'drop', 3, 0.5);
    if (q.id === 'river') { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { const x = (i * 220 + rs.earT * 60) % W; ctx.beginPath(); ctx.moveTo(x, 390); ctx.quadraticCurveTo(x + 30, 380, x + 60, 390); ctx.stroke(); } if (done) text('💨', tip[0] + 20, tip[1] - 30, { size: 26, outline: null }); }
    rs.earT += dt;
    vtext(`${tr.i + 1} / ${M.TRUNK.length}  ${L(TR_TEXT[q.id])}`, W / 2, 50, { size: n ? 20 : 24, color: '#fff' });
  }
  // 蜂巢頭骨
  function skullPick(id) { ac(); rs.sk.sel = id; rs.sk.t = 0; rs.sk.tried[id] = true; pop(500, 0.08); renderPanel(); }
  function skullQuiz(id) { if (rs.skQuiz === 'honey') return; rs.skQuiz = id; if (id === 'honey') setTimeout(() => labCard('skull'), 300); else wrong(); renderPanel(); }
  function drawSkull(dt) {
    labBg('#2e2a2a', '#4a3a2a');
    const W = NV(), n = W < 700, sk = rs.sk, S0 = M.SKULLS.find((q) => q.id === sk.sel);
    const prevT = sk.t; sk.t += dt;
    const hx = n ? 250 : 400, hy = 300, k = n ? 1 : 1.25;
    // 脖子和身體
    ctx.fillStyle = HIDE2; ctx.fillRect(hx - 260 * k, hy - 40, 140 * k, 200);
    // 頭骨外形
    ctx.save(); ctx.translate(hx, hy); ctx.scale(k, k);
    const shape = () => { ctx.beginPath(); ctx.moveTo(-140, -60); ctx.quadraticCurveTo(-120, -190, 20, -170); ctx.quadraticCurveTo(140, -150, 140, -20); ctx.quadraticCurveTo(140, 80, 90, 120); ctx.lineTo(-60, 120); ctx.quadraticCurveTo(-150, 80, -140, -60); ctx.closePath(); };
    shape(); ctx.fillStyle = '#e9dcc0'; ctx.fill();
    if (S0) {
      ctx.save(); shape(); ctx.clip();
      if (S0.id === 'solid') { ctx.fillStyle = '#cdbb95'; ctx.fillRect(-160, -200, 320, 340); }
      else if (S0.id === 'honey') { ctx.strokeStyle = '#b8a47c'; ctx.lineWidth = 4; ctx.fillStyle = '#f9f3e3'; for (let r = -8; r < 8; r++) for (let c = -8; c < 8; c++) { const x = c * 26 + (r % 2 ? 13 : 0), y = r * 22; ctx.beginPath(); for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3 + Math.PI / 6; ctx.lineTo(x + Math.cos(an) * 13, y + Math.sin(an) * 13); } ctx.closePath(); ctx.fill(); ctx.stroke(); } }
      else { ctx.fillStyle = '#2e2a2a'; ctx.beginPath(); ctx.ellipse(0, -20, 128, 128, 0, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    shape(); ctx.strokeStyle = '#8b7a58'; ctx.lineWidth = 6; ctx.stroke();
    // 眼窩、象牙
    ctx.fillStyle = '#3a2e22'; ctx.beginPath(); ctx.ellipse(70, -40, 18, 14, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#f3ead6'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(90, 100); ctx.quadraticCurveTo(200, 180, 260, 120); ctx.stroke();
    // 撞樹測試
    if (S0) {
      const push = clamp((sk.t - 0.8) / 0.4, 0, 1);
      ctx.fillStyle = '#6a4a2a'; ctx.fillRect(268 - push * 6, -60, 36, 260);
      if (push >= 1 && S0.strong < M.NEED_STRONG) { ctx.strokeStyle = '#2a1a0a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(60, -150); ctx.lineTo(30, -90); ctx.lineTo(60, -40); ctx.lineTo(20, 20); ctx.stroke(); }
      if (prevT < 1.2 && sk.t >= 1.2) { if (S0.strong < M.NEED_STRONG) { tone('square', 300, 80, 0.3, 0.12); buzz([40, 30, 80]); shake = 0.3; } else thud(); }
    }
    ctx.restore();
    // 重量和強度
    if (S0) {
      const px0 = n ? 30 : 60, py0 = 540, bw = n ? 250 : 380;
      const bar = (yy, label, v, ok) => { vtext(label, px0, yy - 14, { size: 15, align: 'left', color: '#f3dcb5' }); ctx.fillStyle = '#1e1610'; rrect(px0, yy, bw, 16, 8); ctx.fill(); ctx.fillStyle = ok ? '#5be28a' : '#ff6a4a'; rrect(px0, yy, bw * v / 100, 16, 8); ctx.fill(); };
      bar(py0, T(`重量 ${S0.weight}`, `Weight ${S0.weight}`) + (S0.weight > M.NECK_OK ? T('（脖子好酸 😣）', ' (aching neck 😣)') : ''), S0.weight, S0.weight <= M.NECK_OK);
      bar(py0 + 52, T(`堅固 ${S0.strong}`, `Strength ${S0.strong}`) + (sk.t > 1.2 && S0.strong < M.NEED_STRONG ? T('（喀啦！裂了）', ' (crack!)') : ''), S0.strong, S0.strong >= M.NEED_STRONG);
    } else vtext(T('選一種頭骨，裝到大象頭上試試看', 'Pick a skull and try it on the elephant'), W / 2, 560, { size: 20, color: '#ffe8c0' });
  }

  // ---------- 隊長說的話 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s, sp = M.spot(lv, s.x);
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>一下一下搧耳朵</b>、熱了就在<b>樹蔭</b>和<b>泥巴</b>休息；岔路<b>記得</b>就走，不記得就<b>站著用腳聽</b>；小象落後就<b>叫牠的名字</b>。換你！', 'See? <b>Flap steadily</b>, rest in <b>shade</b> and <b>mud</b> when hot; at forks go by <b>memory</b>, or <b>stand still and listen with your feet</b>; when the calf lags, <b>call its name</b>. Your turn!')
      : `${T('全家都喝到水了！', 'The whole family made it to water!')} ${L(REC[['ears', 'seismic', 'mud', 'names', 'matriarch'][cg.lv]].text)}`;
    if (cg.stage === 'fail') { const k = cg.result === 'lost' ? 'lost' : s.cause || 'sun'; return `${L(FAIL[k])} ${L(FIX[k])}`; }
    if (s.ph === 'map') return s.mapKind === 'old' ? T('每年的水塘<b>乾掉了</b>！女族長想起很久以前大旱時，媽媽帶她走過的路……<b>記住</b>！', 'The usual waterhole is <b>dry</b>! The matriarch remembers the route her own mother took in a drought long ago… <b>Remember it</b>!') : T('<b>記住</b>每個岔路走上面還是下面！地圖等一下就不見了。', '<b>Remember</b> whether each fork goes up or down! The map will disappear soon.');
    if (s.detour > 0) return T('走到死路了，只好回頭，又多曬了好久的太陽。下次<b>不確定就先用腳聽</b>。', 'A dead end, so back you go, with more time in the sun. Next time, <b>if unsure, listen with your feet first</b>.');
    if (s.fork >= 0) {
      const F = lv.forks[s.fork];
      if (s.heard[s.fork]) return F.mark === 'storm' ? T('聽到了！<b>雷聲</b>的低沉隆隆聲也會從地面傳過來。下雨的那一邊就有新的水！', 'Got it! The deep rumble of <b>thunder</b> travels through the ground too. Where it rains, there will be fresh water!') : T('聽到了！家人的<b>隆隆聲</b>從那一邊的地面傳過來。快選那條路！', 'Got it! The family’s <b>rumble</b> is coming through the ground from that side. Take that path!');
      return M.remembered(F, s) ? T('岔路！還記得地圖嗎？想不起來就<b>站著不動、按住「用腳聽」</b>。', 'A fork! Remember the map? If not, <b>stand still and hold “Listen”</b>.') : T('這個岔路不在記憶裡。<b>站著不動、按住「用腳聽」</b>，感覺地面傳來的隆隆聲！', 'This fork is not in your memory. <b>Stand still and hold “Listen”</b> to feel the rumble through the ground!');
    }
    if (s.listen > 0) return T('站著不動、身體往前傾，用<b>腳掌</b>感覺地面的震動……腳底的厚墊子裡有能感覺震動的小構造。', 'Standing still and leaning forward, feeling the ground through your <b>feet</b>… the thick foot pads contain tiny structures that sense vibration.');
    if (s.calf && s.calf.play > 0) return T('小象停下來玩了！看牠頭上的<b>名字叫聲</b>，按一樣的那一個叫牠。', 'The calf has stopped to play! Look at the <b>name call</b> above it and press the matching one.');
    if (sp.ta >= M.TB && sp.kind === 'sun') return T(`空氣 ${sp.ta}°C，比你的體溫還熱。<b>不要搧耳朵</b>，熱會跑進來！快到<b>樹蔭</b>或<b>泥巴</b>那裡。`, `The air is ${sp.ta}°C, hotter than your body. <b>Do not flap</b>: heat would flow in! Get to <b>shade</b> or <b>mud</b>.`);
    if (sp.kind === 'mud') return T('泥巴澡！<b>停下來</b>滾一滾，水分蒸發帶走熱；身上的泥巴乾了還能<b>擋太陽</b>。', 'Mud bath! <b>Stop</b> and roll: evaporating water carries heat away, and dried mud <b>blocks the sun</b>.');
    if (sp.kind === 'shade') return T('樹蔭下比較涼，空氣也比耳朵涼，這時候<b>搧耳朵</b>最有用。等體溫降下來再出發。', 'It is cooler in the shade, and the air is cooler than your ears, so <b>flapping</b> works best here. Wait until you cool down, then go.');
    if (s.f > M.SWEET[1] + 0.5) return T('搧太快了！搧耳朵的<b>肌肉也會發熱</b>，超過綠色區反而越搧越熱。', 'Too fast! Flapping <b>muscles make heat too</b>, so past the green zone you get hotter.');
    return T('大象的腳掌下有厚厚的<b>脂肪墊</b>，走路幾乎沒有聲音。<b>一下一下搧耳朵</b>，讓左上的指針留在<b>綠色區</b>。', 'An elephant’s feet have thick <b>fat pads</b>, so its steps are almost silent. <b>Flap steadily</b> and keep the needle at top left in the <b>green zone</b>.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'pad') {
      if (labDone.pad) return L(REC.pad.text);
      if (!rs.padSel) return T('舊實驗「大象腳掌緩衝墊」的問題：<b>腳墊越軟，就一定越能緩衝嗎？</b>把 10 公斤的象腳模型丟到三種墊子上，看看腳下的力有多大。', 'The question from the old “elephant cushion lab”: <b>is a softer pad always better?</b> Drop a 10 kg foot model on three pads and see how big the force under the foot gets.');
      if (rs.padT < padDur()) return T('慢動作看墊子怎麼被壓扁……', 'Watch the pad squash in slow motion…');
      const r = rs.padRes[rs.padSel];
      if (r.bottom) return T(`<b>太軟</b>！墊子一下就被<b>壓到底</b>，撞到下面的硬地，力衝到 <b>${Math.round(r.peak)} 牛頓</b>，比其他墊子都大！`, `<b>Too soft</b>! The pad <b>bottomed out</b> and hit the hard floor: the force shot up to <b>${Math.round(r.peak)} newtons</b>, more than any other pad!`);
      if (rs.padSel === 'hard') return T(`<b>太硬</b>！只壓下去一點點就停住，停得太突然，力有 <b>${Math.round(r.peak)} 牛頓</b>。`, `<b>Too stiff</b>! It barely squashed and stopped too suddenly: <b>${Math.round(r.peak)} newtons</b>.`);
      return T(`<b>剛剛好</b>！墊子慢慢被壓下去，又沒壓到底，力最小，只有 <b>${Math.round(r.peak)} 牛頓</b>。`, `<b>Just right</b>! The pad squashed slowly without bottoming out, so the force was smallest: only <b>${Math.round(r.peak)} newtons</b>.`);
    }
    if (st === 'ear') {
      if (labDone.flap) return L(REC.flap.text);
      const m = earMissions();
      if (!m.best) return T('舊實驗「大象搧耳」的問題：<b>搧得更快，一定能帶走更多熱嗎？</b>在 25°C 試試不同的搧法，哪一個帶走的熱最多？', 'The question from the old “elephant ears” lab: <b>does faster flapping always remove more heat?</b> At 25°C, try different flapping speeds. Which removes the most heat?');
      if (!m.hot) return T('「一秒一下」最好，<b>超快</b>反而比較少：肌肉也在發熱！現在把空氣調到 <b>40°C</b>，再搧搧看。', '“Once a second” is best, and <b>super fast</b> removes less: the muscles heat up too! Now set the air to <b>40°C</b> and flap again.');
      if (!m.blood) return T('空氣比身體熱，熱<b>反過來</b>跑進耳朵了！最後把<b>血流關掉</b>，看看會怎樣。', 'The air is hotter than the body, so heat flows <b>the other way</b>, into the ear! Finally, <b>switch off the blood flow</b> and see what happens.');
      return T('血流關掉，身體的熱就<b>到不了耳朵</b>，搧再多也帶不走身體的熱。回答最後一題！', 'With the blood flow off, body heat <b>cannot reach the ear</b>, so no amount of flapping removes it. Answer the last question!');
    }
    if (st === 'teeth') {
      if (labDone.teeth) return L(REC.teeth.text);
      if (rs.teeth.cur >= M.MOLARS - 1) return T('這是<b>最後一套</b>了！新的牙是從哪裡長出來的？', 'This is the <b>last set</b>! Where did the new teeth come from?');
      return T('大象一天要吃很多粗糙的草。一直按<b>「嚼一口」</b>，看看前面的牙磨壞以後會怎樣！', 'An elephant eats lots of rough grass every day. Keep pressing <b>“Chew”</b> and see what happens when the front tooth wears out!');
    }
    if (st === 'trunk') {
      if (labDone.trunk) return L(REC.trunk.text);
      const q = M.TRUNK[rs.tr.i]; if (!q) return L(REC.trunk.text);
      if (rs.tr.pick === q.ans) return L(TR_WHY[q.id]);
      if (rs.tr.pick) return T('不對喔，再想想看：象鼻要怎麼用才做得到？', 'Not quite: how should the trunk be used to do that?');
      return T(`象鼻是<b>鼻子加上唇</b>，什麼都能做！${L(TR_TEXT[q.id])}，要怎麼用象鼻？`, `A trunk is <b>nose plus upper lip</b>, and it can do anything! ${L(TR_TEXT[q.id])}. How should the trunk help?`);
    }
    if (labDone.skull) return L(REC.skull.text);
    const sk = rs.sk, S0 = M.SKULLS.find((q) => q.id === sk.sel);
    if (!S0) return T('大象的頭非常大。如果頭骨是<b>實心</b>的，會不會太重？試試三種頭骨：要<b>夠輕</b>、脖子撐得住，又要<b>夠堅固</b>，撞樹不會裂。', 'An elephant’s head is huge. Would a <b>solid</b> skull be too heavy? Try three skulls: it must be <b>light</b> enough for the neck and <b>strong</b> enough not to crack against a tree.');
    if (Object.keys(sk.tried).length < 3) return S0.id === 'solid' ? T('實心的很堅固，可是<b>太重</b>，脖子好酸！', 'Solid is strong but <b>too heavy</b>: what an aching neck!') : S0.id === 'shell' ? T('空心殼很輕，可是<b>太脆</b>，一撞就裂！', 'A hollow shell is light but <b>too fragile</b>: it cracks at the first push!') : T('蜂巢頭骨又輕又堅固！再試試其他的比一比。', 'The honeycomb skull is light and strong! Try the others to compare.');
    return T('三種都試過了！哪一種最適合大象？', 'You tried all three! Which suits an elephant best?');
  }

  function dexHtml() {
    return `<div class="dex"><h3>${T('大象收集卡', 'Elephant cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) {
    const Lv = M.level(lv), k = Lv.star3;
    return { par: T(`${Lv.par} 秒內喝到水`, `water within ${Lv.par} s`), noWrong: T('岔路沒走錯', 'no wrong turns'), noHotFlap: T('熱空氣裡沒有亂搧耳朵', 'no flapping in hot air'), calf: T('小象沒落後超過 15 m、沒叫錯名字', 'calf never 15 m behind, no wrong names') }[k];
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = Math.max(unlockedLevel(), ...[...autoUnlocked]), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow(), hasFork = Lv.forks.length > 0, calf = !!Lv.calf;
      panel.classList.toggle('playing', st === 'play');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐘 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>🌡 ${T('體溫', 'Body heat')}</span><b id="m-h">-</b></div>
            <div class="meter"><span>👂 ${T('搧耳（每秒）', 'Flaps per second')}</span><b id="m-f">-</b></div>
            <div class="meter"><span>💧 ${T('離水塘', 'To the water')}</span><b id="m-d" class="goal">-</b></div>
            <div class="meter"><span>${calf ? `🐘 ${T('小象落後', 'Calf behind')}` : `☀️ ${T('氣溫', 'Air')}`}</span><b id="m-c">-</b></div>
          </div>
          <div class="pad">
            <button class="pm" id="flap" type="button" ${auto ? 'disabled' : ''}><span class="big">👂</span>${T('搧耳朵', 'Flap ears')}</button>
            <button class="cta climb" id="walk" type="button" aria-pressed="${!!cg.go}" ${auto ? 'disabled' : ''}>${walkLabel()}</button>
            <button class="pm hold" id="listen" type="button" ${auto ? 'disabled' : ''}><span class="big">👣</span>${T('用腳聽', 'Listen')}</button>
          </div>
          ${hasFork ? `<div class="two-btn forks"><button class="cta small up" id="fup" type="button" disabled>⬆ ${T('上面的路', 'Upper path')}</button><button class="cta small down" id="fdown" type="button" disabled>⬇ ${T('下面的路', 'Lower path')}</button></div>` : ''}
          ${calf ? `<div class="names" role="group" aria-label="${T('叫名字', 'Call a name')}"><span class="lbl">📣 ${T('叫名字', 'Call')}</span>${[0, 1, 2].map((i) => `<button type="button" class="namebtn" id="call${i}" data-call="${i}" ${auto ? 'disabled' : ''} aria-label="${T(`名字叫聲 ${i + 1}`, `Name call ${i + 1}`)}">${waveSvg(i)}</button>`).join('')}</div>` : ''}
          <p class="keys">${T(`鍵盤：空白鍵或 → 前進（按住）、Enter 走／停、F 搧耳朵、L 用腳聽（按住）${hasFork ? '、↑ ↓ 選岔路' : ''}${calf ? '、1 2 3 叫名字' : ''}。點畫面也可以走／停。`, `Keyboard: Space or → walk (hold), Enter walk/stop, F flap ears, L listen (hold)${hasFork ? ', ↑ ↓ choose a fork' : ''}${calf ? ', 1 2 3 call a name' : ''}. Tapping the screen also starts and stops walking.`)}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : cg.auto ? '🤖' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('喝到水了！', 'Water at last!')}<small class="stars">${starsHtml(cg.demo || cg.auto ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo || cg.auto ? '' : `<p class="small">${T(`★ 喝到水　★ 體溫沒超過 ${M.WARN}（最高 ${Math.round(cg.s.maxHeat)}）　★ ${starRule(cg.lv)}`, `★ Water　★ Heat under ${M.WARN} (max ${Math.round(cg.s.maxHeat)})　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：大象研究站 →', 'Next: the elephant lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindTap($('#walk'), toggleWalk);
      bindHold($('#listen'), (on) => { cg.listen = on; });
      bindTap($('#flap'), () => { cg.flapQ = true; });
      $('#fup')?.addEventListener('click', () => { cg.choose = 'up'; });
      $('#fdown')?.addEventListener('click', () => { cg.choose = 'down'; });
      panel.querySelectorAll('[data-call]').forEach((b) => bindTap(b, () => { cg.call = +b.dataset.call; }));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      panel.classList.remove('playing');
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'pad') {
        const all = M.PADS.every((p) => rs.padTried[p.id]);
        body = `<div class="scenes" role="group" aria-label="${T('三種墊子', 'Three pads')}">${M.PADS.map((p) => `<button type="button" data-pad="${p.id}" class="${rs.padTried[p.id] ? 'done' : ''}" aria-pressed="${rs.padSel === p.id}"><span class="big">${PAD_ICO[p.id]}</span><span>${L(PAD_TEXT[p.id])}</span></button>`).join('')}</div>
          ${all ? `<fieldset class="quiz"><legend><i>?</i>${T('很軟的腳墊壓到最底時，可能會怎樣？', 'When a very soft pad bottoms out, what may happen?')}</legend>
            ${[[0, T('碰到硬底，力一下子變很大', 'It hits the hard floor and the force jumps')], [1, T('一定最安全，越軟越好', 'It is always safest: softer is better')]].map(([i, tx]) => `<button type="button" data-pq="${i}" class="${rs.padQuiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.padQuiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>` : ''}`;
      } else if (st === 'ear') {
        const m = earMissions();
        body = `<div class="scenes" role="group" aria-label="${T('空氣溫度', 'Air temperature')}">${M.AIRS.map((t) => `<button type="button" data-ta="${t}" aria-pressed="${rs.ta === t}"><span class="big">${t >= M.TB ? '🔥' : t > 30 ? '☀️' : '🌬️'}</span><span>${T('空氣', 'Air')} ${t}°C</span></button>`).join('')}</div>
          <div class="scenes four" role="group" aria-label="${T('搧法', 'Flapping')}">${M.FLAPS.map((f, i) => `<button type="button" data-fi="${i}" aria-pressed="${rs.fi === i}"><span class="big">${['😐', '🙂', '👂', '🌀'][i]}</span><span>${L(FLAP_TEXT[i])}</span></button>`).join('')}</div>
          <button type="button" class="ghost wide" id="blood" aria-pressed="${!rs.blood}">${rs.blood ? T('❤️ 血流：開（按一下關掉）', '❤️ Blood flow: on (tap to switch off)') : T('🩶 血流：關（按一下打開）', '🩶 Blood flow: off (tap to switch on)')}</button>
          ${m.best && m.hot && m.blood ? `<fieldset class="quiz"><legend><i>?</i>${T('空氣比耳朵還熱的時候，搧耳朵會？', 'When the air is hotter than the ear, flapping…')}</legend>
            ${[[0, T('熱反而跑進來，要去樹蔭或泥巴', 'lets heat flow in: find shade or mud')], [1, T('一樣會變涼，搧越快越涼', 'still cools you: faster is cooler')]].map(([i, tx]) => `<button type="button" data-eq="${i}" class="${rs.earQuiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.earQuiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>` : ''}`;
      } else if (st === 'teeth') {
        const last = rs.teeth.cur >= M.MOLARS - 1;
        body = !last ? `<button class="cta" id="chew" type="button">🌿 ${T('嚼一口粗草', 'Chew some rough grass')}</button>`
          : `<fieldset class="quiz"><legend><i>?</i>${T('大象新的臼齒從哪裡長出來？', 'Where do an elephant’s new molars come from?')}</legend>
            ${[[0, T('嘴巴後面，慢慢往前推', 'The back of the jaw, moving forward')], [1, T('舊牙的下面，往上長（像人一樣）', 'Underneath, growing up (like ours)')]].map(([i, tx]) => `<button type="button" data-tq="${i}" class="${rs.teethQuiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.teethQuiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>`;
      } else if (st === 'trunk') {
        const q = M.TRUNK[rs.tr.i];
        body = !q ? '' : rs.tr.pick === q.ans ? `<button class="cta next" id="trnext" type="button" ${rs.tr.okT > 0 ? 'disabled' : ''}>${rs.tr.i < M.TRUNK.length - 1 ? T('下一題 →', 'Next →') : T('完成 →', 'Finish →')}</button>`
          : `<div class="scenes" role="group" aria-label="${T('象鼻怎麼用', 'How to use the trunk')}">${q.opts.map((id) => `<button type="button" data-tr="${id}" class="${rs.tr.pick === id ? 'wrongpick' : ''}"><span class="big">${TR_ACT[id][0]}</span><span>${L(TR_ACT[id][1])}</span></button>`).join('')}</div>`;
      } else {
        const all = Object.keys(rs.sk.tried).length >= 3;
        body = `<div class="scenes" role="group" aria-label="${T('三種頭骨', 'Three skulls')}">${M.SKULLS.map((q) => `<button type="button" data-sk="${q.id}" class="${rs.sk.tried[q.id] ? 'done' : ''}" aria-pressed="${rs.sk.sel === q.id}"><span class="big">${SKULL_ICO[q.id]}</span><span>${L(SKULL_TEXT[q.id])}</span></button>`).join('')}</div>
          ${all ? `<fieldset class="quiz"><legend><i>?</i>${T('哪一種最適合大象？', 'Which suits an elephant best?')}</legend><div class="two three">
            ${M.SKULLS.map((q) => `<button type="button" data-sq="${q.id}" class="${rs.skQuiz === q.id ? (q.id === 'honey' ? 'right' : 'wrong') : ''}" ${rs.skQuiz === 'honey' ? 'disabled' : ''}>${SKULL_ICO[q.id]} ${L(SKULL_TEXT[q.id])}</button>`).join('')}</div></fieldset>` : ''}`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id === 'ear' ? 'flap' : id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('pad') ? 'done' : ''}">${T('三種腳墊都試試，找出力最小的', 'Test three pads and find the smallest force')}</li>
          <li class="${done('flap') ? 'done' : ''}">${T('耳朵散熱：最好的搧法、熱空氣、關掉血流', 'Ear cooling: best flapping, hot air, blood off')}</li>
          <li class="${done('teeth') ? 'done' : ''}">${T('一直嚼，用到第 6 套牙', 'Keep chewing until set 6 is in use')}</li>
          <li class="${done('trunk') ? 'done' : ''}">${T('用象鼻完成四個任務', 'Do four jobs with the trunk')}</li>
          <li class="${done('skull') ? 'done' : ''}">${T('找出又輕又堅固的頭骨', 'Find a skull that is light and strong')}</li>
        </ul>
        ${['pad', 'flap', 'teeth', 'trunk', 'skull'].every(done) ? `<p class="fact">🎧 ${T(`五站都完成了！你是<b>大象博士</b>。<a href="${C.podcast.url}">聽 ${C.podcast.ep}</a> 聽更多大象的祕密。`, `All five stations done! You are an <b>elephant doctor</b>. <a href="${C.podcast.url}">Listen to ${C.podcast.ep}</a> for more elephant secrets.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-pad]').forEach((b) => { b.onclick = () => padDrop(b.dataset.pad); });
      panel.querySelectorAll('[data-pq]').forEach((b) => { b.onclick = () => padQuiz(+b.dataset.pq); });
      panel.querySelectorAll('[data-ta]').forEach((b) => { b.onclick = () => earPick('ta', +b.dataset.ta); });
      panel.querySelectorAll('[data-fi]').forEach((b) => { b.onclick = () => earPick('f', +b.dataset.fi); });
      panel.querySelectorAll('[data-eq]').forEach((b) => { b.onclick = () => earQuiz(+b.dataset.eq); });
      panel.querySelectorAll('[data-tq]').forEach((b) => { b.onclick = () => teethQuiz(+b.dataset.tq); });
      panel.querySelectorAll('[data-tr]').forEach((b) => { b.onclick = () => trunkPick(b.dataset.tr); });
      panel.querySelectorAll('[data-sk]').forEach((b) => { b.onclick = () => skullPick(b.dataset.sk); });
      panel.querySelectorAll('[data-sq]').forEach((b) => { b.onclick = () => skullQuiz(b.dataset.sq); });
      $('#blood')?.addEventListener('click', () => earPick('blood'));
      $('#chew')?.addEventListener('click', chew);
      $('#trnext')?.addEventListener('click', trunkNext);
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
  /** 一按就算一下的按鈕（搧耳朵、叫名字）：手指按下去馬上有反應。 */
  function bindTap(el, fn) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { if (el.disabled) return; ac(); e.preventDefault(); fn(); el.classList.add('down'); setTimeout(() => el.classList.remove('down'), 120); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (!el.disabled) fn(); } });
  }
  const walkLabel = () => (cg.go ? `✋ ${T('停下來', 'Stop')}` : `🐘 ${T('前進', 'Walk')}`);
  /** 「前進」是開關：按一下開始走、再按一下停下來（手就空出來搧耳朵、叫名字）。 */
  function toggleWalk() {
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    cg.go = !cg.go; tone('sine', cg.go ? 300 : 220, cg.go ? 420 : 160, 0.12, 0.06);
    const b = $('#walk'); if (b) { b.innerHTML = walkLabel(); b.setAttribute('aria-pressed', String(cg.go)); b.classList.toggle('on', cg.go); }
  }
  let gameKey = '', labKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow(), sp = M.spot(Lv, s.x), auto = cg.demo || cg.auto;
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    if (cg.stage === 'play') {
      set('#m-h', `${Math.round(s.heat)} / 100`, s.heat > M.WARN ? 'hot' : s.heat < 55 ? 'ok' : '');
      set('#m-f', f1(s.f), sp.ta >= M.TB && s.f > 0.2 ? 'hot' : s.f >= M.SWEET[0] && s.f <= M.SWEET[1] ? 'ok' : s.f > M.SWEET[1] + 0.5 ? 'hot' : '');
      set('#m-d', `${Math.max(0, Lv.len - s.x).toFixed(0)} m`, 'goal');
      if (Lv.calf) set('#m-c', `${M.gap(s).toFixed(0)} m${s.calf.play > 0 ? ' ❗' : ''}`, M.gap(s) > 20 || s.calf.play > 0 ? 'hot' : 'ok');
      else set('#m-c', `${sp.ta}°C`, sp.ta >= M.TB ? 'hot' : '');
      const atFork = s.fork >= 0 && s.detour <= 0 && s.ph === 'walk';
      for (const id of ['#fup', '#fdown']) { const b = $(id); if (b) { const dis = !atFork || auto; if (b.disabled !== dis) b.disabled = dis; b.classList.toggle('alert', atFork && !auto && (!!s.heard[s.fork] && Lv.forks[s.fork].ans === (id === '#fup' ? 'up' : 'down'))); } }
      $('#listen')?.classList.toggle('alert', atFork && !s.heard[s.fork] && !auto);
      $('#walk')?.classList.toggle('wait', atFork || s.ph !== 'walk');
      $('#walk')?.classList.toggle('alert', !auto && cg.go && sp.kind !== 'sun' && s.heat > 40);
      $('#flap')?.classList.toggle('alert', sp.ta < M.TB && s.f < 0.5 && s.heat > 45 && !auto);
      $('#flap')?.classList.toggle('idle', sp.ta >= M.TB);
      if (s.calf) document.querySelectorAll('.namebtn').forEach((b) => { b.classList.toggle('cool', s.callCd > 0); });
      $('.names')?.classList.toggle('alert', s.calf ? (s.calf.play > 0 || M.gap(s) > 20) && !auto : false);
    }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：離水塘 ${Math.max(0, Lv.len - s.x).toFixed(0)} 公尺，體溫 ${Math.round(s.heat)}。`, `${L(LEVEL_TEXT[Lv.id].name)}: ${Math.max(0, Lv.len - s.x).toFixed(0)} m to the water, heat ${Math.round(s.heat)}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const nb = $('#trnext'); if (nb && nb.disabled && rs.tr.okT <= 0) nb.disabled = false;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`大象研究站：${L(ST_TEXT[rs.st].name)}`, `Elephant lab: ${L(ST_TEXT[rs.st].name)}`));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('陸地巨獸的溫柔與智慧', 'Gentle, clever giants of the land')}</p>
          <h1>${T('象群的<em>大遷徙</em>：大耳朵、氣墊腳和地底電話', 'The elephant <em>trek</em>: big ears, cushioned feet and an underground phone')}</h1>
          <p class="sub">${T('當非洲象的女族長，帶全家走過大太陽下的莽原找水：搧耳朵散熱、用腳掌聽遠方的聲音、記住水在哪裡！', 'Be an African elephant matriarch leading the family across the sunny savanna to water: flap to cool down, listen through your feet and remember where the water is!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🐘 ${T('象群的大遷徙', 'The elephant trek')}<small>${T('散熱、岔路、小象、大旱', 'Heat, forks, the calf, drought')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('大象研究站', 'Elephant lab')}<small>${T('腳墊、耳朵、牙齒、象鼻、頭骨', 'Pads, ears, teeth, trunk, skull')}</small></span></button>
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
          <h2>${T('非洲象的三個超能力', 'Three African elephant superpowers')}</h2>
          <div class="steps">
            <article><div class="ico">🦶</div><h3>${T('柱子腿＋氣墊鞋', 'Pillar legs and cushioned shoes')}</h3><p>${T('大公象可以超過 6 噸。牠的腿骨像<b>柱子</b>一樣直直撐著，腳跟下面有厚厚的<b>脂肪墊</b>：分散重量、走路很安靜。墊子不是越軟越好，<b>太軟會壓到底</b>，太硬又緩衝不了。', 'A big bull can weigh more than 6 tonnes. Its leg bones stand straight like <b>pillars</b>, and a thick <b>fat pad</b> under each heel spreads the weight and keeps its steps quiet. Softer is not always better: <b>too soft bottoms out</b>, too stiff does not cushion.')}</p></article>
            <article><div class="ico">🐘</div><h3>${T('大耳朵和泥巴', 'Big ears and mud')}</h3><p>${T('耳朵裡很多<b>血管</b>，搧一搧讓熱跑到空氣裡。可是熱往哪裡走看<b>溫差</b>：空氣比身體熱時，搧耳朵反而把熱搧進來，就要找<b>樹蔭</b>和<b>泥巴</b>。', 'The ears are full of <b>blood vessels</b>, and flapping sends heat into the air. But heat follows the <b>temperature difference</b>: when the air is hotter than the body, flapping fans heat in, so elephants look for <b>shade</b> and <b>mud</b>.')}</p></article>
            <article><div class="ico">👵</div><h3>${T('地底電話、名字和記憶', 'Ground calls, names and memory')}</h3><p>${T('人聽不到的<b>次聲波</b>隆隆聲會沿著地面傳出去，大象可能用<b>腳掌</b>感覺；牠們可能用<b>像名字的叫聲</b>叫家人；年長的<b>女族長</b>記得哪裡有水。', 'Deep <b>infrasound</b> rumbles people cannot hear travel through the ground, and elephants may feel them with their <b>feet</b>; they may call family members with <b>name-like calls</b>; and an older <b>matriarch</b> remembers where the water is.')}</p></article>
          </div>
          <p class="more">${T('大象是受保護的野生動物。在野外看到大象要保持距離、待在車上，聽保育員的話；不要靠近小象，大象媽媽會保護牠。', 'Elephants are protected wild animals. If you see elephants in the wild, keep your distance, stay in the vehicle and follow the rangers; never go near a calf, because its mother will protect it.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：陸地上最大的動物走路竟然沒有聲音，還能用腳掌「聽」好幾公里外的聲音！', 'This experiment game goes with this episode of Science Good Listen: the biggest land animal walks almost silently and can “hear” sounds kilometres away with its feet!')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的莽原島聽故事', 'Listen on Savanna Island')}</a></div></div>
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
        if (cg.stage === 'play' && !cg.demo && !cg.auto) toggleWalk();
        return;
      }
      if (rs.st === 'teeth') chew();
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.cvHold = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵或 → 前進、F 搧耳朵、L 用腳聽、↑ ↓ 選岔路、1 2 3 叫名字
  const K_GO = [' ', 'ArrowRight'], K_FLAP = ['f', 'F'], K_LISTEN = ['l', 'L'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .ghost, .two-btn button, .namebtn, #flap, #walk, #listen')) return;
    if (tab !== 'game') return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      const isGo = K_GO.includes(e.key) && (onBody || e.key === 'ArrowRight');
      if (isGo || e.key === 'Enter' || K_FLAP.includes(e.key) || K_LISTEN.includes(e.key) || ['ArrowUp', 'ArrowDown', '1', '2', '3'].includes(e.key)) e.preventDefault();
      if (isGo) cg.kGo = true;
      else if (K_FLAP.includes(e.key) && !e.repeat) cg.flapQ = true;
      else if (e.key === 'Enter' && onBody && !e.repeat) toggleWalk();
      else if (K_LISTEN.includes(e.key)) cg.kListen = true;
      else if (e.key === 'ArrowUp') cg.choose = 'up';
      else if (e.key === 'ArrowDown') cg.choose = 'down';
      else if (['1', '2', '3'].includes(e.key) && lvNow().calf && !e.repeat) cg.call = +e.key - 1;
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (K_GO.includes(e.key)) cg.kGo = false;
    if (K_LISTEN.includes(e.key)) cg.kListen = false;
  });
  window.addEventListener('blur', () => { cg.kGo = cg.kListen = cg.go = cg.listen = cg.cvHold = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { stepGame(dt); drawGame(dt); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#1c140c'; ctx.fillRect(0, 0, cw, ch);
      view();
      const shx = shake > 0 ? rnd(-6, 6) * shake : 0; ctx.translate(shx, 0);
      ({ pad: drawPad, ear: drawEar, teeth: drawTeeth, trunk: drawTrunk, skull: drawSkull })[rs.st](dt);
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__footpad = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, padDrop, padQuiz, earPick, earQuiz, chew, teethQuiz, trunkPick, trunkNext, skullPick, skullQuiz,
    play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) { cg.lv = i; for (let j = 0; j <= i; j++) autoUnlocked.add(j); } resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
