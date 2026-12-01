'use strict';
// 能量變身大接力——按住蓄能量、放開出發，在對的時機接力，讓能量一路變身（能量接力），
// 再坐時光機，看人類從火堆一路用到太陽能（能量時光機）。規則和數字來自 energyswap-model.js。
(() => {
  const C = window.CONFIG, M = window.EnergyswapModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'relay';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const FORM = {
    elastic: { ico: '🌀', col: '#c39bff', name: ['彈力位能', 'Elastic energy'] },
    grav: { ico: '⛰️', col: '#a08cff', name: ['位能', 'Height energy'] },
    kin: { ico: '💨', col: '#ff9d3d', name: ['動能', 'Motion energy'] },
    sound: { ico: '🔔', col: '#6fc8ff', name: ['聲能', 'Sound energy'] },
    elec: { ico: '⚡', col: '#ffe14d', name: ['電能', 'Electric energy'] },
    light: { ico: '💡', col: '#fff7c9', name: ['光能', 'Light energy'] },
    chem: { ico: '🍎', col: '#7ee081', name: ['化學能', 'Chemical energy'] },
    heat: { ico: '♨️', col: '#ff5a4a', name: ['熱能', 'Heat'] },
  };
  const LEVEL_TEXT = {
    bell: { ico: '🔔', name: ['叫醒賴床貓', 'Wake the sleepy cat'], short: ['鬧鐘', 'Alarm'] },
    bulb: { ico: '💡', name: ['點亮帳篷燈', 'Light the tent'], short: ['燈泡', 'Bulb'] },
    route: { ico: '🔀', name: ['近路還是遠路', 'Short or long way'], short: ['選路', 'Route'] },
    sun: { ico: '☀️', name: ['太陽大老闆', 'The Sun is the boss'], short: ['太陽', 'Sun'] },
    hydro: { ico: '🏭', name: ['1882 水力發電廠', '1882 hydro plant'], short: ['1882', '1882'] },
  };
  const READY = {
    bell: ['貓咪在賴床！<b>按住</b>把彈簧壓緊，在<b>綠色</b>的時候放開。球滾到鐵鎚、<b>圈圈縮到正中間</b>時，按 <b>⚡ 接力！</b>敲響鈴鐺。', 'The cat will not get up! <b>Hold</b> to squeeze the spring and let go in the <b>green</b>. When the ball reaches the hammer and the <b>ring shrinks to the middle</b>, press <b>⚡ Relay!</b> to ring the bell.'],
    bulb: ['小熊想在帳篷裡看書。<b>按住</b>把球拉高（越高，位能越多），放開讓它滾下去轉發電機；每到一站，<b>圈圈縮到中間</b>就按 <b>⚡ 接力！</b>', 'Little Bear wants to read in the tent. <b>Hold</b> to lift the ball (the higher, the more height energy), let go so it rolls down and spins the generator. At each stop, press <b>⚡ Relay!</b> when the <b>ring reaches the middle</b>.'],
    route: ['這次有<b>兩條路</b>！遠路要經過電風扇和小風車，好好玩……可是能量夠嗎？<b>數數看要變身幾次</b>，再決定走哪一條。', 'This time there are <b>two ways</b>! The long way goes past a fan and a little windmill. Fun… but is there enough energy? <b>Count how many times the energy changes</b>, then choose.'],
    sun: ['太陽是能量的<b>大老闆</b>！<b>按住</b>讓陽光照在蘋果樹上（雲擋住就收不到），在<b>太陽下山前</b>放開。蘋果給你吃，再踩腳踏車點亮車燈回家。', 'The Sun is the <b>big boss</b> of energy! <b>Hold</b> to let sunlight shine on the apple tree (clouds block it) and let go <b>before sunset</b>. You eat the apple, then pedal to light your bike lamp on the way home.'],
    hydro: ['最後一關回到 <b>1882 年</b>的美國阿普爾頓！<b>按住</b>讓河水裝滿水壩，放開讓水衝下去轉水車和發電機。這次<b>比較快</b>，電線上的電還會<b>忽快忽慢</b>！', 'Last level: <b>1882</b>, Appleton, USA! <b>Hold</b> to fill the dam with river water, then let go so it rushes down to turn the water wheel and generator. It is <b>faster</b> this time, and the electricity on the wire <b>speeds up and slows down</b>!'],
  };
  const OVER = {
    bell: ['<b>蹦！彈簧壓太緊，彈飛了！</b>', '<b>Boing! The spring was squeezed too hard and flew off!</b>'],
    bulb: ['<b>球拉太高，從後面滾下去了！</b>', '<b>The ball went too high and rolled off the back!</b>'],
    route: ['<b>球拉太高，從後面滾下去了！</b>', '<b>The ball went too high and rolled off the back!</b>'],
    sun: ['<b>蘋果長太大，樹枝「啪」一聲斷了！</b>', '<b>The apple grew too big and snap went the branch!</b>'],
    hydro: ['<b>水太滿，衝出水壩了！</b>', '<b>Too much water, it spilled over the dam!</b>'],
  };
  const WEAK = {
    bell: ['<b>鈴聲太小，貓咪翻個身又睡了。</b>', '<b>The bell was too quiet. The cat rolled over and went back to sleep.</b>'],
    bulb: ['<b>燈只閃了一下就暗了。</b>', '<b>The lamp flickered and went dark.</b>'],
    route: ['<b>燈太暗，小熊看不到字。</b>', '<b>The lamp is too dim for Little Bear to read.</b>'],
    sun: ['<b>車燈太暗，看不到回家的路。</b>', '<b>The bike lamp is too dim to see the way home.</b>'],
    hydro: ['<b>電燈太暗，羅傑斯先生的家沒亮起來。</b>', '<b>The lamps are too dim. Mr Rogers’ house did not light up.</b>'],
  };
  const CLEAR = {
    bell: ['<b>叮噹！貓咪醒了！</b>彈力位能 → 動能 → 聲能。看左上角的帳本：<b>有用的＋熱＝一開始的能量</b>，一點都沒少！', '<b>Ding-dong! The cat is up!</b> Elastic energy → motion → sound. Look at the ledger: <b>useful + heat = what you started with</b>. Nothing was lost!'],
    bulb: ['<b>燈亮了！</b>位能 → 動能 → 電能 → 光能，四種能量接力成功！可是每變身一次，都有一些變成<b>熱</b>跑掉了。', '<b>The lamp is on!</b> Height → motion → electric → light: four kinds of energy in one relay! But every change sent some away as <b>heat</b>.'],
    route: ['<b>走近路就對了！</b>變身的次數越少，漏掉的熱就越少，最後留下的能量越多。', '<b>The short way wins!</b> The fewer the changes, the less heat leaks away and the more energy is left at the end.'],
    sun: ['<b>車燈亮了！</b>這些能量一開始都是<b>太陽</b>給的：陽光 → 蘋果 → 你的腿 → 電 → 光。你跑步的力氣，也是跟太陽「借」來的！', '<b>The bike lamp is on!</b> All this energy started with the <b>Sun</b>: sunlight → apple → your legs → electricity → light. The energy you run with is “borrowed” from the Sun too!'],
    hydro: ['<b>你點亮了 1882 年！</b>那年 9 月 30 日，福克斯河的水推動水車、轉動愛迪生的發電機，點亮了造紙廠老闆羅傑斯的家和兩間造紙廠。', '<b>You lit up 1882!</b> On 30 September that year, the Fox River turned a water wheel and an Edison generator, lighting paper-mill owner Mr Rogers’ house and two paper mills.'],
  };
  const FAIL = {
    miss: ['<b>接力斷了！</b>能量到站沒人接，全部變成<b>熱</b>散掉了。', '<b>The relay broke!</b> Nobody took the energy at the stop, so all of it turned into <b>heat</b> and drifted away.'],
    long: ['<b>遠路要變身 5 次！</b>每變身一次就漏掉一些熱，就算每一站都按得完美，最後還是不夠。', '<b>The long way changes the energy 5 times!</b> Each change leaks some heat, so even with perfect timing there is not enough left.'],
  };
  const FIX = {
    over: ['改進：看左上角的能量表，在<b>綠色</b>的時候就放開。', 'Fix: watch the energy meter at the top left and let go while it is <b>green</b>.'],
    weakLow: ['改進：你只蓄了 {e}。<b>蓄多一點</b>，到綠色上面再放開。', 'Fix: you only stored {e}. <b>Store more</b> and let go near the top of the green.'],
    weakTime: ['改進：接力不夠準，多漏了熱。<b>圈圈碰到中心</b>再按，拿「完美」！', 'Fix: the relay timing was off, so extra heat leaked. Press when the <b>ring touches the centre</b> for a “Perfect”!'],
    miss: ['改進：<b>圈圈縮到正中間</b>的時候按「⚡ 接力！」，太早太晚都不行。', 'Fix: press “⚡ Relay!” when the <b>ring shrinks to the middle</b>, not too early and not too late.'],
    long: ['改進：按「<b>🔀 走近路</b>」，只要變身 3 次。', 'Fix: press “<b>🔀 Short way</b>”: just 3 changes.'],
  };
  const GRADE_TEXT = { perfect: ['完美！', 'Perfect!'], good: ['很好！', 'Great!'], ok: ['還可以', 'OK'] };
  const REC = {
    joule: { ico: '🌡️', name: ['焦耳的攪水實驗', "Joule's paddle wheel"], text: ['1845 年，焦耳讓重物往下掉，帶動水裡的槳輪攪水，水溫高了一點點。他發現：動能沒有不見，是變成了熱！能量的單位「焦耳」就是紀念他。', 'In 1845 Joule let falling weights turn a paddle wheel in water, and the water got a tiny bit warmer. Motion energy had not vanished: it had turned into heat! The energy unit, the joule, is named after him.'], how: ['失敗一次', 'Fail once'] },
    watt: { ico: '🚂', name: ['瓦特的冷凝器', "Watt's condenser"], text: ['1769 年 1 月 5 日，瓦特的「分開的冷凝器」拿到專利：讓蒸汽到另一個地方變冷，汽缸就不用一直冷了又熱，少浪費很多熱，省下很多煤。', 'On 5 January 1769 James Watt patented his separate condenser: the steam was cooled somewhere else, so the cylinder no longer had to be cooled and reheated every stroke. Much less heat was wasted, and much less coal was burned.'], how: ['時光機：蒸汽機那站', 'Time machine: steam stop'] },
    hydro: { ico: '🏭', name: ['水力發電廠', 'Hydro plant'], text: ['1882 年 9 月 30 日，美國威斯康辛州阿普爾頓的火神街發電廠開始發電：福克斯河推動水車，用皮帶和齒輪轉動愛迪生的發電機。', 'On 30 September 1882 the Vulcan Street Plant in Appleton, Wisconsin, began making electricity: the Fox River turned a water wheel, which spun an Edison generator through belts and gears.'], how: ['過第 5 關', 'Clear level 5'] },
    sun: { ico: '☀️', name: ['太陽大老闆', 'The Sun is boss'], text: ['植物用陽光長大，我們吃的食物、燒的木頭，能量都是太陽來的；風會吹、雨會下，也是太陽在幫忙。你的力氣，是跟太陽「借」來的！', 'Plants grow with sunlight, so the energy in our food and in firewood comes from the Sun. The Sun even drives the wind and the rain. Your own strength is “borrowed” from the Sun!'], how: ['過第 4 關', 'Clear level 4'] },
    led: { ico: '💡', name: ['省電的燈', 'The thrifty lamp'], text: ['舊的燈泡會把大約 9 成的能量變成熱，只有一點點變成光；LED 燈至少省下 75% 的電。同樣的亮，漏掉的熱少很多！', 'Old-style bulbs give off about 90% of their energy as heat and only a little as light. LED lamps use at least 75% less electricity. Same light, far less heat leaking away!'], how: ['時光機：關掉沒人用的電器', 'Time machine: switch off waste'] },
  };
  // 時光機
  const ERA_TEXT = {
    fire: { when: ['很久很久以前', 'Long, long ago'], ico: '🔥', task: ['天黑了，野獸在附近，肉也還是生的！要用什麼？', 'It is dark, wild animals are near and the meat is still raw! What do you use?'], fact: ['火讓祖先能<b>把食物煮熟</b>、晚上取暖、嚇走野獸。木頭裡的能量，是樹用<b>陽光</b>做出來的！', 'Fire let our ancestors <b>cook food</b>, keep warm at night and scare off wild animals. The energy in wood was made by the tree from <b>sunlight</b>!'], chain: [['🌳', '木頭', 'Wood', 'chem'], ['🔥', '熱和光', 'Heat & light', 'heat']] },
    animal: { when: ['古時候', 'In olden times'], ico: '🐂', task: ['要種田了，可是土好硬！誰來幫忙犁田？', 'Time to plant, but the soil is so hard! Who can help plough the field?'], fact: ['牛和馬吃草，把草裡的<b>化學能</b>變成拉犁、拉車的力氣。馬還能幫忙送信！', 'Oxen and horses eat grass and turn its <b>chemical energy</b> into the strength to pull ploughs and carts. Horses even carried the mail!'], chain: [['🌾', '草', 'Grass', 'chem'], ['🐂', '肌肉', 'Muscles', 'chem'], ['🪨', '犁動起來', 'Plough moves', 'kin']] },
    wind: { when: ['古時候', 'In olden times'], ico: '🌀', task: ['麥子收成了！要把好多好多麥子磨成麵粉。', 'The wheat is in! Lots and lots of it must be ground into flour.'], fact: ['風車、水車、帆船都用大自然的力氣。<b>風</b>是太陽把空氣曬得不一樣熱，才吹起來的。', 'Windmills, water wheels and sailing boats all use nature’s strength. <b>Wind</b> blows because the Sun warms the air unevenly.'], chain: [['☀️', '太陽曬熱空氣', 'Sun warms air', 'light'], ['🌬️', '風', 'Wind', 'kin'], ['🌀', '風車轉', 'Sails turn', 'kin'], ['🍞', '磨成麵粉', 'Flour', 'kin']] },
    steam: { when: ['1700 年代', '1700s'], ico: '🚂', task: ['煤礦淹水了！要把水抽出來，才能繼續挖煤。', 'The coal mine is flooded! The water must be pumped out before anyone can dig.'], fact: ['早期的蒸汽機常用來把礦坑的水抽出來。<b>1769 年</b>，瓦特讓蒸汽到另一個地方變冷，少浪費很多熱，省下很多煤。工業革命開始了！', 'Early steam engines were often used to pump water out of mines. In <b>1769</b> James Watt cooled the steam somewhere else, wasting far less heat and saving lots of coal. The Industrial Revolution was on its way!'], chain: [['⛏️', '煤', 'Coal', 'chem'], ['🔥', '熱', 'Heat', 'heat'], ['💨', '蒸汽推活塞', 'Steam pushes', 'kin'], ['💧', '抽水', 'Pumps water', 'kin']] },
    oil: { when: ['1900 年代', '1900s'], ico: '⛽', task: ['農場的蔬菜要送到很遠的城市，還要新鮮！', 'The farm’s vegetables must reach a faraway city while they are still fresh!'], fact: ['汽油、柴油都是從<b>石油</b>做的，讓汽車、卡車、飛機跑得又快又遠。可是燒的時候會排出廢氣。', 'Petrol and diesel are made from <b>oil</b>, so cars, lorries and planes can go far and fast. But burning them gives off exhaust gases.'], chain: [['🛢️', '石油', 'Oil', 'chem'], ['🔥', '引擎裡燃燒', 'Burns in engine', 'heat'], ['🛞', '輪子轉', 'Wheels turn', 'kin']] },
    nuclear: { when: ['1950 年代起', 'From the 1950s'], ico: '⚛️', task: ['城市長大了，晚上需要很多很多電，又不想冒黑煙。', 'The city has grown. It needs lots and lots of electricity at night, without black smoke.'], fact: ['<b>一點點</b>核燃料就能放出很多很多能量，可是用過的<b>核廢料</b>要非常小心地保存很久很久。', 'A <b>tiny</b> amount of nuclear fuel gives off a huge amount of energy, but used fuel, called <b>nuclear waste</b>, must be stored very carefully for a very long time.'], chain: [['⚛️', '核能', 'Nuclear', 'chem'], ['🔥', '熱', 'Heat', 'heat'], ['💨', '蒸汽轉渦輪', 'Steam turbine', 'kin'], ['⚡', '電', 'Electricity', 'elec']] },
    renew: { when: ['現在', 'Today'], ico: '☀️', task: ['我們想要<b>用不完</b>、發電時又<b>不冒煙</b>的電！', 'We want electricity that <b>never runs out</b> and makes <b>no smoke</b>!'], fact: ['太陽能、風能、海浪能用了還會再來，叫做<b>再生能源</b>，發電的時候不冒煙！', 'Solar, wind and wave energy keep coming back, so they are called <b>renewable energy</b>, and they make electricity without smoke!'], chain: [['☀️', '陽光／風', 'Sun / wind', 'light'], ['⚡', '電', 'Electricity', 'elec'], ['🏠', '家裡的燈', 'Lights at home', 'light']] },
    saver: { when: ['你家', 'Your home'], ico: '🏠', task: ['家電越來越多！沒人用的電器自己開著，電一直被浪費掉。', 'More and more gadgets! Some are left on with nobody using them, wasting electricity.'], fact: ['沒人用就關掉，是每個人都做得到的<b>省電超能力</b>！', 'Switching off what nobody is using is a <b>power-saving superpower</b> everyone has!'], chain: [] },
  };
  const CHOICE = {
    fire: ['🔥', '生火', 'Make a fire'], bulb: ['💡', '開電燈', 'Switch on a lamp'], ox: ['🐂', '找一頭牛', 'Fetch an ox'], tractor: ['🚜', '開拖拉機', 'Drive a tractor'],
    mill: ['🌀', '蓋風車', 'Build a windmill'], nuke: ['⚛️', '核電廠', 'Nuclear plant'], solar: ['☀️', '太陽能板', 'Solar panels'], steam: ['🚂', '燒煤的蒸汽機', 'Coal steam engine'],
    truck: ['🚚', '柴油卡車', 'Diesel lorry'], oxcart: ['🐃', '牛車', 'Ox cart'], coal: ['⛏️', '燒更多煤', 'Burn more coal'], windt: ['🌬️', '風力發電機', 'Wind turbines'],
  };
  const WHY = {
    'fire.bulb': ['那時候還沒有電燈，連電都還沒有人會用呢！', 'There were no lamps then. Nobody even knew how to use electricity!'],
    'fire.ox': ['牛沒辦法幫你把肉煮熟，也趕不走野獸。', 'An ox cannot cook your meat or scare off wild animals.'],
    'animal.fire': ['火堆不會走路，沒辦法拉犁。', 'A fire cannot walk, so it cannot pull a plough.'],
    'animal.tractor': ['拖拉機還要等很久很久以後才會發明喔！', 'Tractors will not be invented for a long, long time!'],
    'wind.nuke': ['那時候還沒有核電廠！', 'There were no nuclear plants back then!'],
    'wind.fire': ['火會把麥子燒焦，沒辦法磨成麵粉。', 'Fire would burn the wheat. It cannot grind flour.'],
    'steam.ox': ['礦坑太深、水太多，要好多好多匹馬輪流拉，又慢又累。', 'The mine is deep and full of water. It would take lots and lots of horses, slowly and wearily.'],
    'steam.solar': ['那時候還沒有太陽能板。', 'There were no solar panels back then.'],
    'oil.mill': ['風車不會跑，沒辦法載菜。', 'A windmill cannot drive anywhere with vegetables.'],
    'oil.oxcart': ['牛車太慢了，走到城市菜都壞掉了。', 'An ox cart is too slow. The vegetables would go bad on the way.'],
    'nuclear.fire': ['火堆不會發電，也太小了。', 'A campfire cannot make electricity, and it is far too small.'],
    'nuclear.ox': ['牛跑到累倒，也發不了一座城市的電。', 'Even an exhausted ox could not power a whole city.'],
    'renew.coal': ['煤會用完，燒的時候還會冒煙。', 'Coal runs out, and burning it makes smoke.'],
  };
  const DEVICES = [['💡', '燈', 'Lamp'], ['📺', '電視', 'TV'], ['💡', '燈', 'Lamp'], ['🌀', '電風扇', 'Fan'], ['💻', '電腦', 'Computer'], ['💡', '燈', 'Lamp'], ['❄️', '冷氣', 'Air con'], ['🔊', '音響', 'Speaker']];

  // ---------- 狀態 ----------
  let records = load('kidsci-energyswap-records', []).filter((k) => REC[k]);
  let best = load('kidsci-energyswap-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let erasDone = load('kidsci-energyswap-eras', []).filter((i) => Number.isInteger(i) && M.ERAS[i]);
  let saverDone = !!load('kidsci-energyswap-saver', false);
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const rl = { lv: 0, route: 'long', stage: 'ready', c: 0, chT: 0, e0: 0, k: 0, legT: 0, legs: [], stops: [], grades: [], pend: null, result: null, stars: 0, endT: 0, demo: false, auto: null, tries: 1, fails: 0, hit: [], note: '', noteT: 0, fresh: null, showRec: null, holding: false, spin: 0, hidden: false };
  const hints = {};
  const tm = { i: 0, stage: 'ask', wrong: null, picked: null, p: 0, warp: 0, saver: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); rl.fresh = id; save('kidsci-energyswap-records', records);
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
  function bell(power = 1) { for (const [f, g] of [[1046, 0.2], [2093, 0.08], [2637, 0.05]]) tone('sine', f, f * 0.995, 0.6 + power * 1.2, g * (0.3 + power)); }
  function hiss() { burst('highpass', 4200, 2600, 0.35, 0.05); }
  function buzz() { tone('square', 150, 110, 0.22, 0.07); }
  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, slow = 0;
  const VIEW = { x0: 0, x1: 800, y0: 0, y1: 500 };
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
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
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
  /** 畫表情符號（大小用世界座標，跟著畫面縮放） */
  function emo(ch_, x, y, size, alpha = 1, rot = 0) {
    screen();
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(sx(x), sy(y)); if (rot) ctx.rotate(rot);
    ctx.font = `${Math.max(8, size * cam.s)}px 'Noto Color Emoji', 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch_, 0, 0);
    ctx.restore(); world();
  }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 60, ch - 30)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  // 畫布上飄起來的小字（例如「♨ −16」）
  const ftexts = [];
  function heatText(text, x, y, color = '255,138,106') { ftexts.push({ text, x, y, t: 0, color }); }
  function drawFtexts(dt) {
    for (let i = ftexts.length - 1; i >= 0; i--) {
      const f = ftexts[i]; f.t += dt; if (f.t > 1.6) { ftexts.splice(i, 1); continue; }
      const a = f.t < 0.2 ? f.t / 0.2 : 1 - (f.t - 0.2) / 1.4;
      label(f.text, f.x, f.y - f.t * 40, { size: 14, color: `rgba(${f.color},${a.toFixed(2)})`, outline: `rgba(8,20,36,${(0.85 * a).toFixed(2)})` });
    }
  }
  function sky(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  const STARS = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random() * 0.5, r: rnd(0.6, 1.6), w: rnd(6.28) }));
  function stars(alpha) {
    if (alpha <= 0) return;
    screen();
    for (const s of STARS) { ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }
  function ground(y, top, bottom) {
    ctx.fillStyle = top; ctx.fillRect(-600, y, 2000, 8);
    ctx.fillStyle = bottom; ctx.fillRect(-600, y + 8, 2000, 600);
  }

  // ---------- 粒子：熱、火花、彩帶、水花 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6), w: rnd(6.28) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'heat') { p.vy -= 20 * dt; p.x += Math.sin(time * 6 + p.w) * 18 * dt; }
      else if (p.kind === 'confetti') { p.vy += 140 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'drop' || p.kind === 'debris') p.vy += 420 * dt;
      else if (p.kind === 'spark') p.vy += 120 * dt;
      else if (p.kind === 'trail') { p.r *= 1 - dt * 1.5; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'heat') {
        ctx.strokeStyle = `rgba(255,${90 + 60 * a | 0},70,${0.85 * a})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); for (let k = 0; k <= 6; k++) { const yy = p.y + k * 4, xx = p.x + Math.sin(k * 1.3 + time * 8 + p.w) * 4; if (k) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke();
      } else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark' || p.kind === 'trail') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#ffe68a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(150,215,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'debris') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || '#c9ced6'; ctx.globalAlpha = Math.min(1, a * 2); ctx.fillRect(-p.r, -p.r * 0.4, p.r * 2, p.r * 0.8); ctx.restore(); ctx.globalAlpha = 1; }
    }
  }
  function heatPuff(x, y, n = 6) { for (let i = 0; i < n; i++) puff(x + rnd(-18, 18), y + rnd(-10, 10), rnd(-10, 10), rnd(-40, -20), 'heat', 3, rnd(0.9, 1.6)); }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 300); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, col, n = 16) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.2), rnd(0.3, 0.7), col); } }

  // ---------- 路線 ----------
  function path(pts) {
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, lens, total: lens[lens.length - 1] || 1 };
  }
  function at(p, u) {
    const d = clamp(u, 0, 1) * p.total;
    let i = 1; while (i < p.pts.length - 1 && p.lens[i] < d) i++;
    const a = p.pts[i - 1], b = p.pts[i], seg = (p.lens[i] - p.lens[i - 1]) || 1, k = (d - p.lens[i - 1]) / seg;
    return { x: mix(a[0], b[0], k), y: mix(a[1], b[1], k), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  // 每一關的機關位置（世界座標 800 × 500，往下是正的）
  const GROUND = 440;
  const towerY = (c) => mix(420, 150, clamp(c / M.BREAK, 0, 1));
  const LAY = {
    bell: { stops: [{ x: 560, y: 402 }], goal: { x: 728, y: 392 },
      legs: () => [[[176, 402], [320, 402], [392, 382], [462, 402], [560, 402]], [[560, 402], [606, 296], [668, 300], [716, 352]]] },
    bulb: { stops: [{ x: 470, y: 392 }, { x: 610, y: 178 }], goal: { x: 724, y: 396 },
      legs: (c) => [[[96, towerY(c) - 18], [128, towerY(c) - 18], [380, 408], [470, 392]], [[490, 372], [520, 300], [556, 220], [610, 178]], [[610, 178], [670, 280], [712, 370]]] },
    route: { stops: [{ x: 330, y: 392 }, { x: 560, y: 150 }], long: [{ x: 330, y: 392 }, { x: 446, y: 412 }, { x: 600, y: 370 }, { x: 560, y: 150 }], goal: { x: 728, y: 396 },
      legs: (c, r) => r === 'long'
        ? [[[86, towerY(c) - 18], [116, towerY(c) - 18], [280, 408], [330, 392]], [[340, 380], [380, 432], [446, 412]], [[470, 404], [600, 370]], [[606, 350], [620, 260], [560, 150]], [[560, 150], [660, 280], [716, 370]]]
        : [[[86, towerY(c) - 18], [116, towerY(c) - 18], [280, 408], [330, 392]], [[350, 372], [380, 300], [440, 190], [560, 150]], [[560, 150], [660, 280], [716, 370]]] },
    sun: { stops: [{ x: 320, y: 384 }, { x: 436, y: 386 }, { x: 544, y: 338 }], goal: { x: 724, y: 380 },
      legs: () => [[[132, 292], [150, 380], [220, 410], [306, 396]], [[320, 384], [380, 330], [436, 386]], [[436, 386], [470, 404], [516, 346], [544, 338]], [[560, 340], [640, 360], [712, 380]]] },
    hydro: { stops: [{ x: 452, y: 392 }, { x: 676, y: 300 }], goal: { x: 712, y: 338 },
      legs: () => [[[174, 404], [240, 410], [306, 392], [340, 360], [440, 390]], [[462, 362], [520, 250], [600, 210], [676, 300]], [[676, 300], [712, 338]]] },
  };
  const SWITCH = { x: 250, y: 300 };   // 第 3 關的路線切換器
  const lvNow = () => M.level(rl.lv);
  const routeNow = () => (lvNow().long ? rl.route : 'short');
  const formsNow = () => [lvNow().release, ...M.tapsOf(lvNow(), routeNow())];
  const stopsNow = () => (routeNow() === 'long' ? LAY[lvNow().id].long : LAY[lvNow().id].stops);
  const ringTime = () => (lvNow().id === 'hydro' ? 0.85 : 1.0);
  const legDur = (k) => (k === rl.legs.length - 1 ? 0.8 : M.legTime(lvNow()));

  // ---------- 玩法一：能量接力 ----------
  function resetRun() {
    Object.assign(rl, { stage: 'ready', c: 0, chT: 0, e0: 0, k: 0, legT: 0, legs: [], grades: [], pend: null, result: null, stars: 0, endT: 0, demo: false, auto: null, hit: [], noteT: 0, holding: false, hidden: false });
    rl.useful = 0; rl.heat = 0; parts.length = 0; ftexts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || !M.LEVELS[i] || rl.stage === 'charge' || rl.stage === 'run') return;
    ac(); rl.lv = i; rl.tries = 1; rl.fails = 0; rl.showRec = null; rl.route = M.LEVELS[i].long ? 'long' : 'short'; resetRun(); pop(560, 0.1); renderPanel();
  }
  function toggleRoute() {
    if (!lvNow().long || rl.stage !== 'ready') return;
    ac(); rl.route = rl.route === 'long' ? 'short' : 'long'; tone('square', 420, 640, 0.08, 0.06); renderPanel();
  }
  function press() {
    if (tab !== 'relay') return;
    if (rl.stage === 'ready') {
      ac(); rl.stage = 'charge'; rl.holding = true; rl.c = 0; rl.chT = 0; rl.showRec = null;
      tone('sine', 220, 330, 0.2, 0.08); updateRelay(true);
      if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
      return;
    }
    if (rl.stage === 'run' && !rl.demo && !rl.auto) tap();
  }
  function release() {
    if (rl.stage !== 'charge') return;
    rl.holding = false; stopRoar();
    const lv = lvNow();
    rl.e0 = Math.round(rl.c);
    if (rl.c > M.FULL) { finish('over'); return; }
    rl.legs = LAY[lv.id].legs(rl.c, routeNow()).map(path);
    rl.stops = stopsNow();
    rl.stage = 'run'; rl.k = 0; rl.legT = 0; rl.grades = []; rl.pend = null; rl.hit = [];
    rl.useful = rl.e0 * M.EFF; rl.heat = rl.e0 - rl.useful;
    const p0 = rl.legs[0].pts[0];
    heatPuff(p0[0], p0[1] - 10, 5); heatText(`♨ −${Math.round(rl.heat)}`, p0[0], p0[1] - 40);
    tone('sine', 520, 180, 0.35, 0.12); burst('bandpass', 1200, 300, 0.4, 0.12);
    if (lv.id === 'hydro') burst('lowpass', 1500, 200, 1.6, 0.25);
    updateRelay(true);
  }
  /** 按「接力」：跟能量到站的時間比一比 */
  function tap() {
    if (rl.stage !== 'run' || rl.k >= rl.legs.length - 1 || rl.pend) return;
    ac();
    const err = rl.legT - legDur(rl.k), g = M.grade(err, lvNow());
    if (g === 'early' || g === 'none') { rl.note = g === 'early' ? 'early' : 'none'; rl.noteT = 1.4; buzz(); updateRelay(); return; }
    if (!g) return;
    rl.pend = g;
    if (rl.legT >= legDur(rl.k)) convert();
    else tone('square', 300, 360, 0.05, 0.05);
  }
  /** 到站、接力成功：變身一次，漏掉一些熱 */
  function convert() {
    const g = rl.pend, s = rl.stops[rl.k];
    rl.grades.push(g); rl.pend = null;
    const keep = rl.useful * M.EFF * M.GRADE[g], lost = rl.useful - keep;
    rl.useful = keep; rl.heat += lost; rl.hit[rl.k] = time;
    heatPuff(s.x, s.y - 20, g === 'perfect' ? 5 : 9); heatText(`♨ −${Math.round(lost)}`, s.x, s.y - 54);
    const form = formsNow()[rl.k + 1];
    sparks(s.x, s.y, FORM[form].col, g === 'perfect' ? 26 : 12);
    floatText(L(GRADE_TEXT[g]), s.x, s.y - 90);
    if (g === 'perfect') { ding(); } else if (g === 'good') pop(760, 0.12); else pop(420, 0.12);
    hiss();
    if (form === 'sound') bell(rl.useful / 60);
    if (form === 'elec') tone('sawtooth', 120, 180, 0.4, 0.04);
    rl.legT -= legDur(rl.k); rl.k++;
    updateRelay(true);
  }
  function arrive() {
    const lv = lvNow(), r = M.outcome(rl.e0, rl.grades, lv, routeNow());
    finish(r);
  }
  function finish(r) {
    const lv = lvNow(); rl.result = r; rl.endT = 0; stopRoar(); rl.holding = false;
    rl.fresh = null;
    if (r === 'ok') {
      rl.stage = 'win'; rl.stars = M.stars(rl.e0, rl.grades, lv, routeNow());
      const g = LAY[lv.id].goal; confetti(g.x, g.y - 60); ding(); setTimeout(() => ding(), 240); if (!reduce) slow = 0.7;
      if (lv.id === 'bell') bell(1.2);
      floatText('★'.repeat(rl.stars) + '☆'.repeat(3 - rl.stars), g.x - 60, g.y - 120);
      if (!rl.demo) {
        if ((best[rl.lv] || 0) < rl.stars) { best[rl.lv] = rl.stars; save('kidsci-energyswap-stars', best); }
        if (lv.id === 'sun') unlock('sun');
        if (lv.id === 'hydro') unlock('hydro');
      }
    } else {
      rl.stage = 'fail'; rl.fails++;
      if (!rl.demo) hints[rl.lv] = true;
      if (r === 'over') { rl.hidden = true; const p = srcPoint(); boom(0.4); if (!reduce) shake = 0.5; for (let i = 0; i < 18; i++) puff(p.x, p.y, rnd(-160, 160), rnd(-260, -60), lv.id === 'hydro' ? 'drop' : 'debris', rnd(3, 6), rnd(0.8, 1.5), FORM[lv.src].col); heatPuff(p.x, p.y, 10); }
      else if (r === 'miss') { const s = rl.stops[rl.k] || LAY[lv.id].goal; rl.hidden = true; heatPuff(s.x, s.y, 16); heatText(`♨ −${Math.round(rl.useful)}`, s.x, s.y - 50); rl.heat += rl.useful; rl.useful = 0; burst('highpass', 3000, 400, 0.8, 0.2); tone('sine', 400, 120, 0.6, 0.12); }
      else { tone('sine', 440, 160, 0.9, 0.12); }
      if (!rl.demo) unlock('joule');
    }
    renderPanel();
  }
  function retry() { if (rl.stage === 'charge' || rl.stage === 'run') return; rl.tries++; resetRun(); renderPanel(); }
  function demo() { if (rl.stage === 'charge' || rl.stage === 'run') return; resetRun(); if (lvNow().long) rl.route = 'short'; rl.auto = { charge: M.DEMO_CHARGE, taps: true }; rl.demo = true; press(); renderPanel(); }
  /** 測試用：自動玩一次（charge 蓄多少、taps 要不要按、err 按的時間差） */
  function play(i, opt = {}) {
    if (i !== undefined && M.LEVELS[i]) rl.lv = i;
    resetRun(); rl.route = opt.route || 'short';
    rl.auto = { charge: opt.charge ?? M.DEMO_CHARGE, taps: opt.taps ?? true, err: opt.err ?? 0 };
    renderPanel(); press();
  }
  function srcPoint() {
    const id = lvNow().id;
    if (id === 'bell') return { x: 150, y: 400 };
    if (id === 'sun') return { x: 120, y: 290 };
    if (id === 'hydro') return { x: 100, y: towerY(rl.c) + 20 };
    return { x: id === 'route' ? 86 : 96, y: towerY(rl.c) - 18 };
  }
  function stepRelay(dt) {
    stepParts(dt);
    rl.noteT = Math.max(0, rl.noteT - dt);
    const lv = lvNow();
    rl.spin += dt * (rl.stage === 'run' ? 1 : 0.15);
    if (rl.stage === 'charge') {
      rl.chT += dt;
      rl.c = M.charge(rl.c, lv, rl.chT, dt);
      setRoar(0.12 + 0.25 * clamp(rl.c / M.BREAK, 0, 1), 120 + rl.c * 9, 0.2);
      const a = rl.auto;
      if (a && rl.c >= a.charge) release();
      else if (rl.c >= M.BREAK) { rl.e0 = Math.round(rl.c); finish('over'); }
      else if (lv.sunset && rl.chT >= lv.sunset) release();
    } else if (rl.stage === 'run') {
      rl.legT += dt;
      const last = rl.k >= rl.legs.length - 1, dur = legDur(rl.k);
      if (!last) {
        const a = rl.auto;
        if (a && a.taps && !rl.pend && rl.legT >= dur + (a.err || 0)) tap();
        if (rl.pend && rl.legT >= dur) convert();
        else if (!rl.pend && rl.legT > dur + M.WIN.ok * (lv.win || 1) + 0.02) finish('miss');
      } else if (rl.legT >= dur) arrive();
      if (rl.stage === 'run' && Math.random() < dt * 30) { const p = orbPos(); if (p) puff(p.x + rnd(-4, 4), p.y + rnd(-4, 4), rnd(-10, 10), rnd(-10, 10), 'trail', rnd(3, 6), rnd(0.3, 0.6), FORM[formsNow()[rl.k]].col); }
    } else if (rl.stage === 'win' || rl.stage === 'fail') rl.endT += dt;
    updateRelay();
  }
  function orbPos() {
    if (rl.stage !== 'run' || !rl.legs[rl.k]) return null;
    const u = clamp(rl.legT / legDur(rl.k), 0, 1);
    return at(rl.legs[rl.k], M.legPos(lvNow(), rl.k, u, rl.legs.length));
  }

  // ---------- 畫：每一關的機關 ----------
  function rail(pts, col = '#b07a46', w = 7) {
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = w + 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 14) : ctx.moveTo(x, y + 14))); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 14) : ctx.moveTo(x, y + 14))); ctx.stroke();
  }
  function legStyle(form, p, on, dim) {
    const pts = p.pts, a = dim ? 0.35 : 1;
    ctx.globalAlpha = a;
    if (form === 'kin' && lvNow().id === 'hydro' && tab === 'relay' && pts[0][0] < 200) { ctx.strokeStyle = '#4a6b8a'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 8) : ctx.moveTo(x, y + 8))); ctx.stroke(); ctx.strokeStyle = '#3a9ae0'; ctx.lineWidth = 9; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 6) : ctx.moveTo(x, y + 6))); ctx.stroke(); }
    else if (form === 'kin' || form === 'chem') rail(pts, form === 'chem' ? '#6b8f3a' : '#b07a46');
    else if (form === 'elec') {
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      ctx.strokeStyle = on ? '#ffd36b' : '#c9773a'; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    } else if (form === 'light') {
      if (on) { ctx.strokeStyle = 'rgba(255,246,190,.25)'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
      ctx.setLineDash([3, 9]); ctx.strokeStyle = 'rgba(255,246,190,.55)'; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
    } else if (form === 'sound') {
      ctx.setLineDash([2, 10]); ctx.strokeStyle = 'rgba(140,210,255,.6)'; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
  }
  function spring(x, y, len) {
    ctx.fillStyle = '#5a4a6e'; ctx.fillRect(x - 70, y - 30, 14, 44);
    ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 56, y - 8);
    const n = 9; for (let i = 1; i <= n; i++) ctx.lineTo(x - 56 + (len * i) / n, y - 8 + (i % 2 ? -16 : 16) * (i === n ? 0 : 1));
    ctx.stroke();
    ctx.fillStyle = '#8f7bb0'; ctx.fillRect(x - 56 + len, y - 26, 10, 38);
  }
  function ball(x, y, r = 16, col = '#e2542a') {
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, 2, x, y, r);
    g.addColorStop(0, '#fff2d6'); g.addColorStop(0.35, col); g.addColorStop(1, '#5a1d0c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function wheel(x, y, r, ang, col = '#8a5a34') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillStyle = col; ctx.fillRect(-3, -r - 12, 6, 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r); ctx.lineWidth = 3; ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
  }
  function generator(x, y, on) {
    ctx.fillStyle = '#3d4a5e'; ctx.beginPath(); ctx.roundRect(x - 26, y - 22, 52, 44, 8); ctx.fill();
    ctx.strokeStyle = on ? '#ffd36b' : '#c9773a'; ctx.lineWidth = 3; for (let i = -16; i <= 16; i += 6) { ctx.beginPath(); ctx.moveTo(x + i, y - 18); ctx.lineTo(x + i, y + 18); ctx.stroke(); }
    if (on) { ctx.fillStyle = `rgba(255,225,77,${0.3 + 0.3 * Math.sin(time * 20)})`; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.fill(); }
  }
  function lamp(x, y, glow) {
    if (glow > 0) { const g = ctx.createRadialGradient(x, y, 4, x, y, 40 + 120 * glow); g.addColorStop(0, `rgba(255,246,190,${Math.min(0.9, 0.5 + glow * 0.4)})`); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 40 + 120 * glow, 0, 7); ctx.fill(); }
    ctx.fillStyle = glow > 0.05 ? '#fff6c2' : '#d9dde3'; ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = '#a07a40'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 5, y + 6); ctx.lineTo(x - 2, y - 4); ctx.lineTo(x + 2, y + 2); ctx.lineTo(x + 5, y - 6); ctx.stroke();
    ctx.fillStyle = '#7b828e'; ctx.fillRect(x - 9, y + 15, 18, 12);
  }
  function tent(x, y, glow) {
    ctx.fillStyle = glow > 0.05 ? `rgb(${mix(120, 255, glow) | 0},${mix(70, 196, glow) | 0},${mix(40, 90, glow) | 0})` : '#7a4a2c';
    ctx.beginPath(); ctx.moveTo(x - 70, y + 44); ctx.lineTo(x, y - 60); ctx.lineTo(x + 70, y + 44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = glow > 0.05 ? `rgba(255,236,170,${glow})` : '#2a1a10'; ctx.beginPath(); ctx.moveTo(x - 22, y + 44); ctx.lineTo(x, y - 8); ctx.lineTo(x + 22, y + 44); ctx.fill();
    emo(glow > 0.6 ? '🐻' : '🐻', x, y + 26, 30, glow > 0.05 ? 1 : 0.5);
    if (glow > 0.6) emo('📖', x + 22, y + 34, 20);
  }
  function ring(s, rem, rt) {
    const k = clamp(rem / rt, 0, 1), core = 26, r = core + 80 * k;
    const lv = lvNow(), w = M.WIN.perfect * (lv.win || 1);
    const now = Math.abs(rem) <= w * 1.5;
    ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(s.x, s.y, core, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (rem < -0.02) { ctx.strokeStyle = `rgba(255,110,90,${0.6 + 0.4 * Math.sin(time * 30)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(s.x, s.y, core + 4, 0, 7); ctx.stroke(); return; }
    ctx.strokeStyle = now ? '#6dff9c' : k < 0.35 ? '#ffe08a' : 'rgba(255,255,255,.9)'; ctx.lineWidth = now ? 7 : 4.5;
    ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.stroke();
  }
  function drawSource() {
    const lv = lvNow(), id = lv.id, c = rl.stage === 'ready' ? 0 : rl.c, charging = rl.stage === 'charge';
    const gone = rl.hidden && rl.result === 'over';
    if (id === 'bell') {
      const len = mix(120, 30, clamp(c / M.BREAK, 0, 1));
      ctx.fillStyle = '#4b3a5e'; ctx.fillRect(60, 420, 140, 10);
      if (!gone) spring(130, 404, rl.stage === 'run' || rl.stage === 'win' || (rl.stage === 'fail' && rl.result !== 'over') ? 110 : len);
      if (rl.stage === 'ready' || charging) ball(84 + len + 26 + 6, 402, 16);
    } else if (id === 'bulb' || id === 'route') {
      const x = id === 'route' ? 70 : 80, y = towerY(c);
      ctx.fillStyle = '#5b4632'; ctx.fillRect(x - 30, 140, 12, 300); ctx.fillRect(x + 18, 140, 12, 300);
      ctx.strokeStyle = '#7d6247'; ctx.lineWidth = 3; for (let yy = 150; yy < 440; yy += 30) { ctx.beginPath(); ctx.moveTo(x - 18, yy); ctx.lineTo(x + 18, yy + 30); ctx.stroke(); }
      ctx.fillStyle = '#c9a46c'; ctx.fillRect(x - 32, y, 64, 8);
      ctx.strokeStyle = '#ddd'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 132); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = '#8a6a4a'; ctx.beginPath(); ctx.arc(x, 132, 10, 0, 7); ctx.fill();
      if ((rl.stage === 'ready' || charging) && !gone) ball(x + 4, y - 16, 16);
      if (gone && rl.endT < 1.2) ball(x - 30 - rl.endT * 60, y - 16 + rl.endT * rl.endT * 300, 16);
      // 斜坡（從球的高度接到下面）
      const ry = rl.stage === 'ready' ? towerY(70) : y;
      ctx.globalAlpha = rl.stage === 'ready' ? 0.4 : 1; rail(id === 'route' ? [[x + 30, ry - 18], [280, 408], [300, 406]] : [[x + 30, ry - 18], [380, 408], [432, 404]]); ctx.globalAlpha = 1;
    } else if (id === 'sun') {
      const g = clamp(rl.chT / (lv.sunset || 9), 0, 1);
      ctx.fillStyle = '#6b4a2a'; ctx.fillRect(104, 300, 18, 140);
      ctx.fillStyle = '#3f8f4a'; for (const [dx, dy, r] of [[0, -20, 60], [-40, 0, 40], [40, 4, 42], [0, 20, 44]]) { ctx.beginPath(); ctx.arc(113 + dx, 270 + dy, r, 0, 7); ctx.fill(); }
      if ((rl.stage === 'ready' || charging) && !gone) { const r = 6 + 22 * clamp(c / M.BREAK, 0, 1); ctx.fillStyle = c > M.FULL ? '#ff3b2a' : c > 30 ? '#e8403a' : '#8bd16a'; ctx.beginPath(); ctx.arc(132, 280 + r, r, 0, 7); ctx.fill(); ctx.fillStyle = '#4a3'; ctx.fillRect(130, 274, 4, 8); }
      if (charging && M.cloud(rl.chT) < 0.5) { ctx.strokeStyle = 'rgba(255,236,140,.45)'; ctx.lineWidth = 4; const sxp = sunX(g), syp = sunY(g); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sxp, syp); ctx.lineTo(110 + i * 14, 230 + i * 6); ctx.stroke(); } }
    } else if (id === 'hydro') {
      const y = towerY(c) + 20;
      ctx.fillStyle = '#4a6b8a'; ctx.fillRect(10, 150, 150, 290);
      if (!gone) { ctx.fillStyle = '#2f7fc0'; ctx.fillRect(10, (rl.stage === 'ready' ? 380 : rl.stage === 'charge' ? y : 400), 150, 440 - (rl.stage === 'ready' ? 380 : rl.stage === 'charge' ? y : 400)); }
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let xx = 10; xx <= 160; xx += 10) ctx.lineTo(xx, (rl.stage === 'charge' ? y : 380) + Math.sin(xx * 0.1 + time * 3) * 2); ctx.stroke();
      ctx.fillStyle = '#6a5a4a'; ctx.fillRect(158, 140, 18, 300);
      label(T('水壩', 'Dam'), 85, 170, { size: 12, color: '#e6f2ff' });
      ctx.fillStyle = rl.stage === 'run' || rl.stage === 'win' ? '#3a2a1a' : '#8a6a3a'; ctx.fillRect(160, rl.stage === 'run' || rl.stage === 'win' ? 360 : 392, 14, 40);
    }
  }
  const sunX = (g) => mix(170, 720, g), sunY = (g) => 80 + 260 * Math.pow(g * 2 - 1, 2) * (g > 0.5 ? 1.2 : 0.5) + (g > 0.5 ? 0 : 0);
  function drawStops() {
    const lv = lvNow(), id = lv.id, run = rl.stage === 'run' || rl.stage === 'win' || rl.stage === 'fail';
    const forms = formsNow(), hitAgo = (k) => (rl.hit[k] ? time - rl.hit[k] : 99), passed = (k) => rl.hit[k] !== undefined;
    const glowEnd = rl.stage === 'win' ? clamp(rl.endT * 2, 0, 1) * clamp(M.finalEnergy(rl.e0, rl.grades, lv, routeNow()) / lv.need, 0.5, 1.4) : 0;
    // 軌道（顯示目前要走的路）
    const legs = run && rl.legs.length ? rl.legs : LAY[id].legs(rl.stage === 'charge' ? rl.c : 70, routeNow()).map(path);
    if (id === 'route') {
      const other = LAY.route.legs(rl.stage === 'charge' ? rl.c : 70, routeNow() === 'long' ? 'short' : 'long').map(path);
      const of = ['kin', ...M.tapsOf(lv, routeNow() === 'long' ? 'short' : 'long')];
      other.forEach((p, i) => { if (i) legStyle(of[i], p, false, true); });
    }
    legs.forEach((p, i) => { if (i || id === 'bell' || id === 'sun' || id === 'hydro') legStyle(forms[i], p, run && rl.k > i - 1 && rl.stage !== 'fail', false); });
    const spin = rl.spin;
    if (id === 'bell') {
      const s = LAY.bell.stops[0], swing = passed(0) ? Math.max(0, 1 - hitAgo(0) * 2) : 0;
      ctx.fillStyle = '#6a4a2a'; ctx.fillRect(600, 300, 10, 140);
      ctx.save(); ctx.translate(605, 290); ctx.rotate(Math.sin(time * 30) * 0.2 * swing + (rl.stage === 'win' ? Math.sin(time * 26) * 0.12 * Math.max(0, 1 - rl.endT / 2) : 0));
      ctx.fillStyle = '#f4c26f'; ctx.beginPath(); ctx.moveTo(-26, 30); ctx.quadraticCurveTo(-24, -20, 0, -24); ctx.quadraticCurveTo(24, -20, 26, 30); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#b8862a'; ctx.fillRect(-28, 28, 56, 6); ctx.restore();
      ctx.save(); ctx.translate(s.x + 10, s.y + 8); ctx.rotate(-0.9 + swing * 0.9); ctx.fillStyle = '#8a8f99'; ctx.fillRect(-4, -86, 8, 86); ctx.fillStyle = '#4e545e'; ctx.fillRect(-12, -96, 24, 16); ctx.restore();
    }
    if (id === 'bulb' || id === 'route') {
      const s0 = (id === 'route' ? LAY.route.stops : LAY.bulb.stops)[0];
      wheel(s0.x, s0.y - 2, 34, passed(0) ? spin * 9 : spin * 0.5); generator(s0.x + 44, s0.y - 30, passed(0) && rl.stage !== 'fail');
      const sl = (id === 'route' ? LAY.route.stops : LAY.bulb.stops)[1];
      ctx.fillStyle = '#5b5f6a'; ctx.fillRect(sl.x - 3, sl.y + 26, 6, GROUND - sl.y - 26);
      const lastK = forms.length - 2;
      lamp(sl.x, sl.y, rl.stage === 'win' ? 0.4 + glowEnd * 0.6 : passed(lastK) && run ? (rl.stage === 'fail' ? Math.max(0, 0.6 - rl.endT) * (Math.sin(time * 40) > 0 ? 1 : 0.2) : 0.5) : 0);
      if (id === 'route') {
        const l = LAY.route.long, on = routeNow() === 'long', fanOn = on && passed(1), pinOn = on && passed(2);
        ctx.globalAlpha = on ? 1 : 0.4;
        ctx.fillStyle = '#4a6d8c'; ctx.beginPath(); ctx.arc(l[1].x, l[1].y - 6, 26, 0, 7); ctx.fill(); ctx.fillStyle = '#2b3d50'; ctx.fillRect(l[1].x - 4, l[1].y + 16, 8, 20);
        ctx.save(); ctx.translate(l[1].x, l[1].y - 6); ctx.rotate(fanOn ? time * 20 : 0); ctx.fillStyle = '#cfe9f1'; for (let i = 0; i < 3; i++) { ctx.rotate(2.09); ctx.beginPath(); ctx.ellipse(0, -12, 6, 12, 0, 0, 7); ctx.fill(); } ctx.restore();
        ctx.fillStyle = '#7d6247'; ctx.fillRect(l[2].x - 3, l[2].y, 6, GROUND - l[2].y);
        ctx.save(); ctx.translate(l[2].x, l[2].y); ctx.rotate(pinOn ? time * 12 : 0.3); const cols = ['#ff8a3d', '#94dfe1', '#ed9fba', '#ffd34d']; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(28, -6); ctx.lineTo(10, 10); ctx.fill(); } ctx.restore();
        ctx.globalAlpha = 1;
        // 路線切換器
        const sw = SWITCH;
        ctx.fillStyle = '#26303f'; ctx.beginPath(); ctx.roundRect(sw.x - 30, sw.y - 18, 60, 36, 10); ctx.fill(); ctx.strokeStyle = rl.stage === 'ready' ? `rgba(255,211,77,${0.6 + 0.4 * Math.sin(time * 5)})` : '#556'; ctx.lineWidth = 3; ctx.stroke();
        label(routeNow() === 'long' ? '↘' : '↗', sw.x, sw.y, { size: Math.max(14, 26 * cam.s), color: '#ffd34d' });
        label(T(`近路：變身 ${M.conversions(lv, 'short')} 次`, `Short: ${M.conversions(lv, 'short')} changes`), 440, 226, { size: 12, color: routeNow() === 'short' ? '#fff3d6' : '#9fb0c2' });
        label(T(`遠路：變身 ${M.conversions(lv, 'long')} 次`, `Long: ${M.conversions(lv, 'long')} changes`), 520, 470, { size: 12, color: routeNow() === 'long' ? '#fff3d6' : '#9fb0c2' });
      }
      const g = LAY[id].goal; tent(g.x, g.y, rl.stage === 'win' ? Math.min(1, glowEnd) : rl.stage === 'fail' && (rl.result === 'weak' || rl.result === 'long') ? Math.max(0, 0.4 - rl.endT * 0.3) * (Math.sin(time * 30) > 0 ? 1 : 0) : 0);
    }
    if (id === 'bell') {
      const g = LAY.bell.goal, awake = rl.stage === 'win', hop = awake ? Math.abs(Math.sin(rl.endT * 6)) * 30 * Math.max(0, 1 - rl.endT / 2.4) : 0;
      ctx.fillStyle = '#a0522d'; ctx.beginPath(); ctx.ellipse(g.x, g.y + 34, 52, 16, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffb3c7'; ctx.beginPath(); ctx.ellipse(g.x, g.y + 28, 44, 10, 0, 0, 7); ctx.fill();
      emo(awake ? '🙀' : '🐱', g.x, g.y + 6 - hop, 50);
      if (!awake) emo('💤', g.x + 34, g.y - 34 - Math.sin(time * 2) * 6, 26, 0.85);
    }
    if (id === 'sun') {
      const st = LAY.sun.stops, riding = passed(0) && rl.stage !== 'fail', rot = riding ? spin * 8 : 0;
      const R = [420, 404], F = [530, 404], Cr = [468, 404], S = [452, 352], H = [516, 348];
      wheel(R[0], R[1], 30, rot, '#2b3d50'); wheel(F[0], F[1], 30, rot, '#2b3d50');
      ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...R); ctx.lineTo(...Cr); ctx.lineTo(...S); ctx.lineTo(...R); ctx.moveTo(...S); ctx.lineTo(...H); ctx.lineTo(...Cr); ctx.moveTo(...H); ctx.lineTo(...F); ctx.moveTo(...H); ctx.lineTo(H[0] - 6, H[1] - 16); ctx.lineTo(H[0] + 10, H[1] - 18); ctx.stroke();
      ctx.fillStyle = '#2b2b33'; ctx.fillRect(S[0] - 12, S[1] - 6, 24, 6);
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(st[1].x, st[1].y, 8, 0, 7); ctx.fill();
      if (riding) emo('😋', S[0] + 4, S[1] - 30, 44); else emo('🧒', st[0].x - 4, st[0].y - 22, 48);
      lamp(st[2].x, st[2].y, rl.stage === 'win' ? 0.3 + glowEnd * 0.5 : passed(2) && run ? 0.4 : 0);
      const g = LAY.sun.goal;
      ctx.fillStyle = '#6b4a35'; ctx.beginPath(); ctx.moveTo(g.x - 50, g.y + 60); ctx.lineTo(g.x - 50, g.y); ctx.lineTo(g.x, g.y - 40); ctx.lineTo(g.x + 50, g.y); ctx.lineTo(g.x + 50, g.y + 60); ctx.fill();
      ctx.fillStyle = rl.stage === 'win' ? '#ffd36b' : '#2a2030'; ctx.fillRect(g.x - 14, g.y + 24, 28, 36);
    }
    if (id === 'hydro') {
      const st = LAY.hydro.stops, on = passed(0) && rl.stage !== 'fail', turning = rl.stage === 'run' || rl.stage === 'win';
      wheel(330, 372, 46, turning ? spin * 6 : 0, '#7a5434');
      ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(330, 326); ctx.lineTo(st[0].x, st[0].y - 22); ctx.moveTo(330, 418); ctx.lineTo(st[0].x, st[0].y + 22); ctx.stroke();
      generator(st[0].x, st[0].y, on);
      label('Edison K', st[0].x, st[0].y + 40, { size: 11, color: '#cfd9e3' });
      ctx.fillStyle = '#5b4632'; for (const px of [520, 600]) ctx.fillRect(px - 3, px === 520 ? 250 : 210, 6, GROUND - (px === 520 ? 250 : 210));
      const g = LAY.hydro.goal, lit = rl.stage === 'win' ? glowEnd : passed(1) && run ? 0.4 : 0;
      ctx.fillStyle = '#8a5a44'; ctx.beginPath(); ctx.moveTo(620, 440); ctx.lineTo(620, 300); ctx.lineTo(680, 252); ctx.lineTo(760, 300); ctx.lineTo(760, 440); ctx.fill();
      ctx.fillStyle = '#5a3a2c'; ctx.fillRect(730, 240, 14, 40);
      for (const [x, y] of [[640, 320], [700, 320], [640, 380], [700, 380]]) { ctx.fillStyle = lit > 0.05 ? `rgba(255,${200 + 30 * lit | 0},110,${0.35 + 0.65 * Math.min(1, lit)})` : '#1d2230'; ctx.fillRect(x, y, 34, 34); ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 34, 34); }
      if (lit > 0.3) { const gg = ctx.createRadialGradient(g.x, g.y, 10, g.x, g.y, 140 * lit); gg.addColorStop(0, 'rgba(255,220,130,.35)'); gg.addColorStop(1, 'rgba(255,220,130,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(g.x, g.y, 140 * lit, 0, 7); ctx.fill(); }
      label(T('羅傑斯的家', "Rogers' house"), 690, 466, { size: 11.5, color: '#fff3d6' });
      lamp(st[1].x, st[1].y - 6, 0);
    }
    // 時機圈圈
    if (rl.stage === 'run' && rl.k < rl.legs.length - 1) ring(rl.stops[rl.k], legDur(rl.k) - rl.legT, ringTime());
    else if (rl.stage === 'ready' || rl.stage === 'charge') { const s = stopsNow()[0]; ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, 26, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    // 需要多少
    const g = LAY[id].goal;
    label(T(`需要 ${lv.need}`, `Needs ${lv.need}`), g.x, id === 'hydro' ? 236 : g.y - 92, { size: 13, color: '#bff5d0' });
  }
  function drawOrb() {
    const p = orbPos(); if (!p || rl.hidden) return;
    const form = formsNow()[rl.k], col = FORM[form].col, e = rl.useful, r = 9 + 14 * Math.sqrt(clamp(e / 100, 0, 1));
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, r * 2.4);
    g.addColorStop(0, col); g.addColorStop(0.4, col + 'aa'); g.addColorStop(1, col + '00');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, r - 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#1d2433'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(p.x + d * r * 0.32, p.y - r * 0.12, Math.max(1.6, r * 0.13), 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#1d2433'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(p.x, p.y + r * 0.12, r * 0.3, 0.2, Math.PI - 0.2); ctx.stroke();
    label(`${FORM[form].ico} ${Math.round(e)}`, p.x, p.y - r - 16, { size: 13, color: '#fff' });
  }
  function background() {
    const id = lvNow().id;
    if (id === 'bell') {
      sky('#3b2a4a', '#5a3d5c', '#2a1f2e');
      ctx.fillStyle = '#4a3550'; ctx.fillRect(-600, 0, 2000, GROUND);
      ctx.fillStyle = '#ffe6a8'; ctx.fillRect(330, 70, 120, 90); ctx.fillStyle = '#ffc46b'; ctx.fillRect(386, 70, 8, 90); ctx.fillRect(330, 112, 120, 6);
      ctx.fillStyle = 'rgba(255,230,160,.12)'; ctx.beginPath(); ctx.moveTo(330, 160); ctx.lineTo(450, 160); ctx.lineTo(520, GROUND); ctx.lineTo(260, GROUND); ctx.fill();
      ground(GROUND, '#8a5a3a', '#5a3a2a');
    } else if (id === 'bulb' || id === 'route') {
      sky('#0b1636', '#1d2d5a', '#2b3550'); stars(0.9);
      ctx.fillStyle = '#f4f1de'; ctx.beginPath(); ctx.arc(700, 70, 22, 0, 7); ctx.fill(); ctx.fillStyle = '#1d2d5a'; ctx.beginPath(); ctx.arc(710, 64, 20, 0, 7); ctx.fill();
      ctx.fillStyle = '#16324a'; ctx.beginPath(); ctx.moveTo(-600, GROUND); for (let x = -100; x <= 900; x += 100) ctx.lineTo(x, GROUND - 60 - 30 * Math.sin(x * 0.02)); ctx.lineTo(1400, GROUND); ctx.fill();
      ground(GROUND, '#2f5a36', '#1e3a24');
    } else if (id === 'sun') {
      const g = clamp(rl.stage === 'ready' ? 0 : rl.stage === 'charge' ? rl.chT / (lvNow().sunset || 9) : 1, 0, 1);
      sky(`rgb(${mix(80, 30, g) | 0},${mix(160, 40, g) | 0},${mix(230, 100, g) | 0})`, `rgb(${mix(150, 220, g) | 0},${mix(210, 110, g) | 0},${mix(240, 120, g) | 0})`, `rgb(${mix(220, 120, g) | 0},${mix(230, 80, g) | 0},${mix(200, 90, g) | 0})`);
      stars(g > 0.8 ? (g - 0.8) * 4 : 0);
      const sxp = sunX(g), syp = sunY(g);
      if (syp < GROUND + 30) { ctx.fillStyle = `rgba(255,${mix(230, 150, g) | 0},80,.35)`; ctx.beginPath(); ctx.arc(sxp, syp, 52, 0, 7); ctx.fill(); ctx.fillStyle = `rgb(255,${mix(220, 140, g) | 0},${mix(80, 60, g) | 0})`; ctx.beginPath(); ctx.arc(sxp, syp, 34, 0, 7); ctx.fill(); }
      if (rl.stage === 'charge' || rl.stage === 'ready') {
        const t = rl.stage === 'charge' ? rl.chT : 0, cv = M.cloud(t);
        for (const [a, b] of M.CLOUDS) { const mid = (a + b) / 2, x = sxp + (mid - t) * 130; cloudShape(x, syp + 6, 46 + (b - a) * 18); }
        if (cv > 0.5 && rl.stage === 'charge') label(T('☁️ 雲擋住了！', '☁️ Cloud!'), sxp, syp + 60, { size: 13, color: '#fff' });
      }
      ctx.fillStyle = '#3b6b3a'; ctx.beginPath(); ctx.moveTo(-600, GROUND); for (let x = -100; x <= 900; x += 80) ctx.lineTo(x, GROUND - 40 - 20 * Math.sin(x * 0.03)); ctx.lineTo(1400, GROUND); ctx.fill();
      ground(GROUND, '#5a7a3a', '#3a5228');
    } else {
      sky('#6fa6d6', '#c9dff0', '#e9e2cf');
      ctx.fillStyle = '#8fa9a0'; for (const [x, w, h] of [[440, 60, 90], [500, 40, 60], [250, 50, 70]]) { ctx.fillRect(x, GROUND - 40 - h, w, h + 40); }
      ctx.fillStyle = '#5b6b5e'; ctx.fillRect(470, GROUND - 190, 14, 60);
      // 河
      ctx.fillStyle = '#3a86c8'; ctx.fillRect(160, GROUND - 6, 300, 40);
      ground(GROUND, '#7a8a5a', '#56603e');
      ctx.fillStyle = '#3a86c8'; ctx.fillRect(160, GROUND + 2, 300, 30);
      label(T('福克斯河', 'Fox River'), 300, 474, { size: 11.5, color: '#e6f2ff' });
    }
  }
  function cloudShape(x, y, w) { ctx.fillStyle = 'rgba(245,248,255,.95)'; for (const [dx, dy, k] of [[0, 0, 1], [-0.5, 8, 0.75], [0.55, 6, 0.8]]) { ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy, w * 0.55 * k, 22 * k, 0, 0, 7); ctx.fill(); } }
  function hud() {
    screen();
    const lv = lvNow(), w = clamp(cw * 0.42, 150, 250), x0 = 8, y0 = 8, h = 54;
    ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    ctx.font = "800 12.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const bx = x0 + 10, bw = w - 20, by = y0 + 30, bh = 14;
    if (rl.stage === 'ready' || rl.stage === 'charge' || (rl.stage === 'fail' && rl.result === 'over')) {
      const c = rl.stage === 'ready' ? 0 : rl.c, k = (v) => bx + (bw * v) / M.BREAK;
      ctx.fillStyle = '#cfe0ee'; ctx.fillText(`${FORM[lv.src].ico} ${T('蓄能量', 'Store energy')}  ${Math.round(c)}`, bx, y0 + 14);
      ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = 'rgba(91,226,138,.35)'; ctx.fillRect(k(M.GREEN), by, k(M.FULL) - k(M.GREEN), bh);
      ctx.fillStyle = 'rgba(255,90,70,.35)'; ctx.fillRect(k(M.FULL), by, k(M.BREAK) - k(M.FULL), bh);
      ctx.fillStyle = c > M.FULL ? '#ff6b5a' : c >= M.GREEN ? '#5be28a' : FORM[lv.src].col; ctx.fillRect(bx, by + 3, k(Math.min(c, M.BREAK)) - bx, bh - 6);
      if (hints[rl.lv]) { const tx = k(clamp(M.needCharge(lv, 'short') + 4, M.GREEN, 98)); ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(tx, by - 1); ctx.lineTo(tx - 5, by - 8); ctx.lineTo(tx + 5, by - 8); ctx.fill(); }
      if (lv.sunset && rl.stage === 'charge') { ctx.textAlign = 'right'; ctx.fillStyle = '#ffd9a8'; ctx.fillText(`🌇 ${Math.max(0, Math.ceil(lv.sunset - rl.chT))}`, x0 + w - 10, y0 + 14); }
    } else {
      const tot = Math.max(1, rl.e0), uw = (bw * rl.useful) / M.FULL, hw = (bw * rl.heat) / M.FULL;
      const sum = `${Math.round(rl.useful)} + ${Math.round(rl.heat)} = ${Math.round(tot)}`, title = T('能量帳本', 'Energy ledger');
      if (ctx.measureText(title).width + ctx.measureText(sum).width + 34 < w) { ctx.fillStyle = '#cfe0ee'; ctx.fillText(title, bx, y0 + 14); ctx.textAlign = 'right'; ctx.fillStyle = '#fff3d6'; ctx.fillText(sum, x0 + w - 10, y0 + 14); }
      else { ctx.fillStyle = '#fff3d6'; ctx.fillText(`⚖️ ${sum}`, bx, y0 + 14); }
      ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, bh);
      const f = rl.stage === 'run' ? formsNow()[rl.k] : formsNow()[formsNow().length - 1];
      ctx.fillStyle = FORM[f].col; ctx.fillRect(bx, by, uw, bh);
      ctx.fillStyle = '#ff5a4a'; ctx.fillRect(bx + uw, by, hw, bh);
      ctx.font = "800 10.5px system-ui, sans-serif"; ctx.textAlign = 'left';
      ctx.fillStyle = f === 'kin' || f === 'grav' || f === 'elastic' ? '#fff' : '#1d2433';
      if (uw > 30) ctx.fillText(T('有用', 'Useful'), bx + 3, by + bh / 2);
      ctx.fillStyle = '#fff';
      if (hw > 24) ctx.fillText(`♨ ${T('熱', 'Heat')}`, bx + uw + 3, by + bh / 2);
    }
    if (cw > 560) {
      ctx.textAlign = 'center'; ctx.font = "800 15px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
      ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,20,36,.85)'; const t = `${LEVEL_TEXT[lv.id].ico} ${T(`第 ${rl.lv + 1} 關：`, `Level ${rl.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`;
      ctx.strokeText(t, cw / 2 + 60, 24); ctx.fillStyle = '#fff'; ctx.fillText(t, cw / 2 + 60, 24);
    }
    world();
  }
  function drawRelay(dt) {
    background();
    drawSource();
    drawStops();
    drawParts();
    drawOrb();
    drawFtexts(dt);
    if (rl.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按住「🔋 蓄能量」', 'Hold “🔋 Store”'), 400, 170, { size: 17, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (rl.noteT > 0 && rl.stage === 'run') { const s = rl.stops[rl.k]; if (s) label(rl.note === 'early' ? T('太早了！', 'Too early!') : T('還沒到！', 'Not yet!'), s.x, s.y + 60, { size: 15, color: '#ffb27a' }); }
    hud();
  }

  // ---------- 玩法二：能量時光機 ----------
  const eraNow = () => M.era(tm.i);
  const eraUnlocked = () => Math.min(M.ERAS.length - 1, erasDone.length ? Math.max(...erasDone) + 1 : 0);
  function goEra(i) {
    if (i > eraUnlocked() || !M.ERAS[i]) return;
    ac(); tm.i = i; tm.wrong = null; tm.picked = null; tm.p = 0; tm.warp = reduce ? 0 : 1; tm.saver = null;
    tm.stage = M.ERAS[i].id === 'saver' ? 'saver' : 'ask';
    if (tm.stage === 'saver') tm.saver = newSaver();
    tone('sine', 300, 900, 0.5, 0.08); tone('sine', 900, 300, 0.5, 0.05, 0.2);
    parts.length = 0; renderPanel();
  }
  function pick(choice) {
    if (tm.stage !== 'ask') return;
    ac();
    if (M.isRight(tm.i, choice)) {
      tm.picked = choice; tm.wrong = null; tm.stage = 'right'; tm.p = 0;
      ding(); confetti(400, 200);
      if (!erasDone.includes(tm.i)) { erasDone.push(tm.i); save('kidsci-energyswap-eras', erasDone); }
      rl.fresh = null;
      if (eraNow().id === 'steam') unlock('watt');
    } else { tm.wrong = choice; buzz(); if (!reduce) shake = 0.25; }
    renderPanel();
  }
  function nextEra() { if (tm.stage !== 'right' || tm.i >= M.ERAS.length - 1) return; goEra(tm.i + 1); }
  // 珍惜能源小遊戲
  function newSaver() { return { stage: 'intro', t: 0, on: Array(M.SAVER.devices).fill(false), waste: 0, n: 0, next: 0.6, who: 0, whoT: 5, off: 0, oops: 0 }; }
  const roomOf = (d) => Math.floor(d / 2);
  function startSaver() { const s = tm.saver; if (!s || s.stage === 'play') return; ac(); Object.assign(s, newSaver(), { stage: 'play' }); s.on[s.who * 2] = true; pop(700, 0.1); renderPanel(); }
  function saverTap(d) {
    const s = tm.saver; if (!s || s.stage !== 'play' || !DEVICES[d]) return;
    ac();
    if (!s.on[d]) return;
    if (roomOf(d) === s.who && d === s.who * 2) { s.oops++; s.waste += 6; buzz(); s.noteT = 1.4; updateSaver(); return; }
    s.on[d] = false; s.off++; pop(900, 0.1); sparks(devPos(d).x, devPos(d).y, '#ffe68a', 8); updateSaver();
  }
  function stepSaver(dt) {
    const s = tm.saver; if (!s || s.stage !== 'play') return;
    s.t += dt; s.noteT = Math.max(0, (s.noteT || 0) - dt);
    s.whoT -= dt;
    if (s.whoT <= 0) { s.on[s.who * 2] = false; s.who = (s.who + 1) % 4; s.on[s.who * 2] = true; s.whoT = 5; }
    s.next -= dt;
    if (s.next <= 0) {
      s.next = M.SAVER.every;
      for (let tries = 0; tries < M.SAVER.devices; tries++) { const d = M.saverPick(s.n++); if (!s.on[d] && roomOf(d) !== s.who) { s.on[d] = true; tone('triangle', 520, 560, 0.08, 0.05); break; } }
    }
    const wasted = s.on.filter((o, d) => o && !(d === s.who * 2)).length;
    s.waste += M.wasteRate(wasted) * dt;
    if (s.waste >= M.SAVER.limit) { s.stage = 'fail'; tone('sine', 400, 120, 0.8, 0.12); renderPanel(); return; }
    if (s.t >= M.SAVER.time) {
      s.stage = 'win'; saverDone = true; save('kidsci-energyswap-saver', true);
      rl.fresh = null; unlock('led'); if (!erasDone.includes(tm.i)) { erasDone.push(tm.i); save('kidsci-energyswap-eras', erasDone); }
      confetti(400, 150); ding(); setTimeout(() => ding(), 250); renderPanel(); return;
    }
    updateSaver();
  }
  const ROOMS = [[120, 120], [440, 120], [120, 300], [440, 300]];
  const devPos = (d) => { const [x, y] = ROOMS[roomOf(d)]; return { x: x + (d % 2 ? 170 : 60), y: y + 70 }; };
  function drawSaverScene() {
    const s = tm.saver;
    sky('#26304a', '#3a4a6a', '#2a3550');
    ctx.fillStyle = '#8a5a44'; ctx.beginPath(); ctx.moveTo(90, 120); ctx.lineTo(400, 30); ctx.lineTo(710, 120); ctx.fill();
    ctx.fillStyle = '#e9dcc4'; ctx.fillRect(100, 110, 600, 360);
    ctx.strokeStyle = '#7a5a44'; ctx.lineWidth = 6; ctx.strokeRect(100, 110, 600, 360); ctx.beginPath(); ctx.moveTo(400, 110); ctx.lineTo(400, 470); ctx.moveTo(100, 290); ctx.lineTo(700, 290); ctx.stroke();
    ground(470, '#5a7a3a', '#3a5228');
    for (let r = 0; r < 4; r++) {
      const [x, y] = ROOMS[r], dark = !s || !(s.on[r * 2] || s.on[r * 2 + 1]);
      if (dark) { ctx.fillStyle = 'rgba(20,24,40,.35)'; ctx.fillRect(r % 2 ? 403 : 103, r < 2 ? 113 : 293, 294, 174); }
    }
    for (let d = 0; d < DEVICES.length; d++) {
      const p = devPos(d), on = s && s.on[d];
      if (on) { const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 70); g.addColorStop(0, 'rgba(255,230,140,.6)'); g.addColorStop(1, 'rgba(255,230,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 70, 0, 7); ctx.fill(); }
      ctx.fillStyle = on ? '#fff3c4' : '#c9c2b2'; ctx.beginPath(); ctx.arc(p.x, p.y, 34, 0, 7); ctx.fill();
      ctx.strokeStyle = on ? '#ffb02e' : '#8a8070'; ctx.lineWidth = 3; ctx.stroke();
      emo(DEVICES[d][0], p.x, p.y, 38, on ? 1 : 0.35);
      if (on && s.stage === 'play' && d !== s.who * 2) label('⚡', p.x + 28, p.y - 28 - Math.abs(Math.sin(time * 8)) * 6, { size: 14, color: '#ffd34d' });
    }
    if (s) { const [x, y] = ROOMS[s.who]; emo('🧒', x + 115, y + 110, 46); if (s.stage === 'play') label(T('有人', 'In use'), x + 115, y + 150, { size: 11, color: '#2a1a10', outline: 'rgba(255,255,255,.7)' }); }
    if (s && s.stage !== 'intro') {
      screen();
      const w = clamp(cw * 0.42, 150, 240);
      ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(8, 8, w, 54, 12); ctx.fill();
      ctx.font = "800 12.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#cfe0ee';
      ctx.fillText(`${T('浪費的電', 'Wasted')} ${Math.round(s.waste)} / ${M.SAVER.limit}`, 18, 22);
      ctx.textAlign = 'right'; ctx.fillStyle = '#ffd9a8'; ctx.fillText(`⏱ ${Math.max(0, Math.ceil(M.SAVER.time - s.t))}`, 8 + w - 10, 22);
      ctx.fillStyle = '#0b1626'; ctx.fillRect(18, 38, w - 20, 14);
      ctx.fillStyle = s.waste > 70 ? '#ff6b5a' : '#ffc34d'; ctx.fillRect(18, 38, ((w - 20) * Math.min(s.waste, M.SAVER.limit)) / M.SAVER.limit, 14);
      world();
    }
  }
  function drawEra(dt) {
    const e = eraNow(), id = e.id, p = tm.stage === 'right' ? ease(clamp(tm.p, 0, 1)) : 0, right = tm.stage === 'right';
    if (id === 'saver') { drawSaverScene(); }
    else if (id === 'fire') {
      sky('#070b1c', '#141a36', '#1e1a2a'); stars(1);
      ctx.fillStyle = '#2a2230'; ctx.beginPath(); ctx.moveTo(-600, GROUND); ctx.lineTo(0, 140); ctx.quadraticCurveTo(200, 60, 360, 160); ctx.lineTo(420, GROUND); ctx.fill();
      ctx.fillStyle = '#0d0a12'; ctx.beginPath(); ctx.ellipse(180, GROUND, 140, 160, 0, Math.PI, 0); ctx.fill();
      ground(GROUND, '#3a3040', '#241e2a');
      if (right) { const r = 60 + 300 * p; const g = ctx.createRadialGradient(330, 400, 10, 330, 400, r); g.addColorStop(0, 'rgba(255,180,80,.55)'); g.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(330, 400, r, 0, 7); ctx.fill(); emo('🔥', 330, 396, 50 + 30 * p); }
      else { ctx.fillStyle = '#5a3a24'; for (const a of [-0.4, 0.4]) { ctx.save(); ctx.translate(330, 424); ctx.rotate(a); ctx.fillRect(-30, -4, 60, 8); ctx.restore(); } }
      emo('🧒', 250, 398, 56); emo(right && p > 0.6 ? '🍖' : '🥩', 290, 360, 34);
      const wolfX = right ? 640 + 300 * p : 640; emo('🐺', wolfX, 392, 60, right ? 1 - p : 0.9);
      if (!right) { ctx.fillStyle = '#ffd34d'; for (const x of [560, 720]) { ctx.beginPath(); ctx.arc(x, 300 + Math.sin(time * 2 + x) * 4, 3, 0, 7); ctx.arc(x + 12, 300 + Math.sin(time * 2 + x) * 4, 3, 0, 7); ctx.fill(); } }
    } else if (id === 'animal') {
      sky('#7ec0ee', '#bfe3f5', '#f3e9c9');
      ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(680, 80, 34, 0, 7); ctx.fill();
      ground(GROUND - 80, '#8a6a3a', '#7a5a30');
      ctx.strokeStyle = '#5e4424'; ctx.lineWidth = 4; const furrow = right ? 100 + 560 * p : 100;
      for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.moveTo(100, 380 + r * 24); ctx.lineTo(furrow, 380 + r * 24); ctx.stroke(); }
      if (right) { for (let x = 120; x < furrow - 40; x += 60) emo('🌱', x, 368, 22); emo('🐂', furrow + 40, 400, 70); }
      else emo('🪨', 400, 400, 30, 0.8);
      emo('🧑‍🌾', right ? furrow - 30 : 140, 330, 50);
    } else if (id === 'wind') {
      sky('#8ac6f0', '#cfe8f7', '#f1e6c0');
      ctx.fillStyle = '#7ab05a'; ctx.beginPath(); ctx.moveTo(-600, GROUND); ctx.quadraticCurveTo(400, 200, 1400, GROUND); ctx.fill();
      ground(GROUND, '#6a9a4a', '#4a7a34');
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const y = 90 + i * 30, x = ((i * 157 + time * 120) % 900) - 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 8, x + 60, y); ctx.stroke(); }
      if (right) {
        ctx.fillStyle = '#e9dcc4'; ctx.beginPath(); ctx.moveTo(370, 380); ctx.lineTo(385, 230); ctx.lineTo(415, 230); ctx.lineTo(430, 380); ctx.fill(); ctx.fillStyle = '#8a5a44'; ctx.beginPath(); ctx.moveTo(380, 232); ctx.lineTo(400, 205); ctx.lineTo(420, 232); ctx.fill();
        ctx.save(); ctx.translate(400, 230); ctx.rotate(time * 2 * p); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#7a5a44'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-8, -110 * p, 16, 100 * p); ctx.strokeRect(-8, -110 * p, 16, 100 * p); } ctx.restore();
      }
      emo('🌾', 200, 400, 50); emo('🌾', 250, 410, 44);
      emo(right && p > 0.7 ? '🍞' : '🧺', 560, 400, 50);
    } else if (id === 'steam') {
      sky('#6a6a7a', '#9a9aa8', '#c9b9a0');
      ground(300, '#6a5a44', '#4a3a2a');
      ctx.fillStyle = '#2a2018'; ctx.fillRect(470, 300, 90, 200);
      const water = right ? mix(320, 470, p) : 320; ctx.fillStyle = '#3a7ab8'; ctx.fillRect(470, water, 90, 500 - water);
      emo(right && p > 0.8 ? '⛏️' : '😟', 515, right && p > 0.8 ? 460 : 340, 34);
      if (right) {
        ctx.fillStyle = '#5a4a3a'; ctx.fillRect(200, 210, 120, 90); ctx.fillStyle = '#3a2a20'; ctx.fillRect(220, 110, 26, 100);
        ctx.fillStyle = '#8a3a2a'; ctx.beginPath(); ctx.ellipse(260, 250, 50, 30, 0, 0, 7); ctx.fill();
        ctx.save(); ctx.translate(390, 200); ctx.rotate(Math.sin(time * 4) * 0.2 * p); ctx.fillStyle = '#4a3a2a'; ctx.fillRect(-110, -8, 220, 16); ctx.restore();
        ctx.fillStyle = '#4a3a2a'; ctx.fillRect(384, 200, 12, 100);
        ctx.strokeStyle = '#6a5a4a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(500, 200 + Math.sin(time * 4) * 22 * p); ctx.lineTo(515, 330); ctx.stroke();
        if (Math.random() < dt * 8) puff(233, 106, rnd(-10, 10), rnd(-50, -30), 'spark', rnd(6, 12), rnd(1.2, 2), 'rgba(80,80,90,.5)');
        emo('🔥', 260, 280, 30);
        if (p > 0.4) for (let i = 0; i < 2; i++) if (Math.random() < dt * 6) puff(560, 300, rnd(20, 60), rnd(-30, 10), 'drop', rnd(2, 4), rnd(0.6, 1));
      } else emo('⛏️', 300, 270, 40, 0.6);
      label(T('煤礦坑', 'Coal mine'), 515, 290, { size: 12, color: '#fff3d6' });
    } else if (id === 'oil') {
      sky('#7ec0ee', '#bfe3f5', '#e8e2cf');
      ground(GROUND - 60, '#7a9a5a', '#5a7a44');
      ctx.fillStyle = '#4a4e58'; ctx.fillRect(-600, 400, 2000, 40); ctx.strokeStyle = '#ffd34d'; ctx.setLineDash([20, 16]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-600, 420); ctx.lineTo(1400, 420); ctx.stroke(); ctx.setLineDash([]);
      emo('🏡', 90, 330, 70); emo('🥬', 150, 370, 30);
      ctx.fillStyle = '#6a7a9a'; for (const [x, h] of [[640, 160], [690, 220], [740, 130]]) { ctx.fillRect(x, 380 - h, 44, h); ctx.fillStyle = '#ffe08a'; for (let y = 390 - h; y < 370; y += 22) ctx.fillRect(x + 10, y, 8, 10); ctx.fillStyle = '#6a7a9a'; }
      if (right) { const x = mix(150, 600, p); emo('🚚', x, 396, 70); if (Math.random() < dt * 14) puff(x - 40, 396, rnd(-40, -10), rnd(-20, -5), 'spark', rnd(4, 8), rnd(0.6, 1.2), 'rgba(90,90,100,.45)'); }
    } else if (id === 'nuclear') {
      sky('#0b1636', '#1d2d5a', '#2b3550'); stars(0.8);
      ground(GROUND, '#2a3a3a', '#1a2626');
      ctx.fillStyle = '#c9ced6'; ctx.beginPath(); ctx.moveTo(110, GROUND); ctx.quadraticCurveTo(140, 330, 120, 260); ctx.lineTo(220, 260); ctx.quadraticCurveTo(200, 330, 230, GROUND); ctx.fill();
      if (right) { for (let i = 0; i < 2; i++) if (Math.random() < dt * 10) puff(170 + rnd(-30, 30), 255, rnd(-6, 6), rnd(-30, -18), 'spark', rnd(10, 18), rnd(1.4, 2.4), 'rgba(230,236,245,.35)'); emo('⚛️', 170, 360, 40, p); }
      const lit = right ? p : 0;
      for (let b = 0; b < 6; b++) { const x = 360 + b * 70, h = 80 + ((b * 53) % 120); ctx.fillStyle = '#2a3450'; ctx.fillRect(x, GROUND - h, 56, h); for (let y = GROUND - h + 10; y < GROUND - 10; y += 22) for (const xx of [x + 8, x + 32]) { ctx.fillStyle = (b * 7 + y) % 3 < lit * 3 ? '#ffe08a' : '#141a2a'; ctx.fillRect(xx, y, 14, 10); } }
      ctx.strokeStyle = right ? '#ffd36b' : '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(230, 300); ctx.quadraticCurveTo(300, 260, 360, 330); ctx.stroke();
      if (right && p > 0.8) emo('🛢️', 270, GROUND - 20, 30);
      if (right && p > 0.8) label(T('☢️ 核廢料要小心保存', '☢️ Store the waste safely'), 270, GROUND + 26, { size: 12, color: '#ffd9a8' });
    } else if (id === 'renew') {
      sky('#6fb4ea', '#bfe3f5', '#e8f0d8');
      ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.arc(120, 80, 36, 0, 7); ctx.fill();
      ctx.fillStyle = '#7ab05a'; ctx.beginPath(); ctx.moveTo(-600, GROUND); ctx.quadraticCurveTo(300, 260, 1400, GROUND); ctx.fill();
      ground(GROUND, '#6a9a4a', '#4a7a34');
      for (const x of [520, 620, 720]) { ctx.fillStyle = '#eef2f6'; ctx.fillRect(x - 3, 200, 6, GROUND - 200); ctx.save(); ctx.translate(x, 200); ctx.rotate(right ? time * 2.4 * p : 0.4); ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { ctx.rotate(2.094); ctx.beginPath(); ctx.ellipse(0, -36, 5, 36, 0, 0, 7); ctx.fill(); } ctx.restore(); }
      for (let i = 0; i < 4; i++) { const x = 160 + i * 70; ctx.fillStyle = right ? `rgb(${mix(40, 70, p) | 0},${mix(70, 130, p) | 0},${mix(140, 220, p) | 0})` : '#3a4a6a'; ctx.beginPath(); ctx.moveTo(x, 400); ctx.lineTo(x + 56, 400); ctx.lineTo(x + 46, 370); ctx.lineTo(x - 10, 370); ctx.fill(); }
      if (!right) for (let i = 0; i < 2; i++) if (Math.random() < dt * 6) puff(400 + rnd(-10, 10), 250, rnd(-8, 8), rnd(-30, -18), 'spark', rnd(10, 16), rnd(1.4, 2.4), 'rgba(80,80,90,.45)');
      if (!right) { ctx.fillStyle = '#5a5a60'; ctx.fillRect(388, 260, 24, 120); }
      emo('🏘️', 420, 400, 60);
    }
    drawParts();
    drawFtexts(dt);
    if (id !== 'saver' || cw >= 560) label(`🕰️ ${L(ERA_TEXT[id].when)}`, 400, wy(22), { size: 16, color: '#fff3d6' });
    if (tm.warp > 0) {
      screen(); const a = tm.warp;
      ctx.fillStyle = `rgba(20,10,40,${a * 0.8})`; ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = `rgba(148,223,225,${a})`; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(cw / 2, ch / 2, (1 - a) * 40 + i * 30 * (1 + (1 - a) * 3), time * 3 + i, time * 3 + i + 4); ctx.stroke(); }
      world();
    }
  }
  function stepEra(dt) {
    stepParts(dt);
    tm.warp = Math.max(0, tm.warp - dt * 1.4);
    if (tm.stage === 'right' && tm.p < 1) tm.p = Math.min(1, tm.p + dt / 2.4);
    if (eraNow().id === 'saver') stepSaver(dt);
  }

  // ---------- 版面 ----------
  function relayTalk() {
    const lv = lvNow(), st = rl.stage;
    if (st === 'ready') return (rl.demo ? '' : L(READY[lv.id])) + (lv.long ? (rl.route === 'long' ? T(' 現在走的是<b>遠路</b>。', ' You are on the <b>long way</b>.') : T(' 現在走的是<b>近路</b>。', ' You are on the <b>short way</b>.')) : '');
    if (st === 'charge') {
      if (rl.demo) return T('看隊長示範：蓄到<b>綠色上面</b>就放開……', 'Watch the Captain: let go near the <b>top of the green</b>…');
      if (rl.c > M.FULL) return T('<b>紅色了！快放開！</b>', '<b>Red! Let go now!</b>');
      if (lv.clouds && M.cloud(rl.chT) > 0.5) return T('雲擋住太陽了，陽光進不來……', 'A cloud is blocking the Sun…');
      if (rl.c >= M.GREEN) return T('<b>綠色了！</b>可以放開了（再多一點也可以，別到紅色）。', '<b>Green!</b> You can let go now (a bit more is fine, but not red).');
      return T(`繼續按住……能量 ${Math.round(rl.c)}`, `Keep holding… energy ${Math.round(rl.c)}`);
    }
    if (st === 'run') {
      if (rl.demo) return T('隊長每一站都等<b>圈圈碰到中心</b>才按。', 'The Captain waits until the <b>ring touches the centre</b> at every stop.');
      if (rl.noteT > 0) return rl.note === 'early' ? T('<b>太早了！</b>等圈圈縮到中間再按。', '<b>Too early!</b> Wait for the ring to reach the middle.') : T('能量還在路上，<b>等它到站</b>。', 'The energy is still on its way. <b>Wait for it</b>.');
      const form = formsNow()[rl.k];
      return T(`能量現在是<b>${FORM[form].name[0]}</b>，還剩 ${Math.round(rl.useful)}。每變身一次，都會有一些變成<b>熱</b>漏掉！`, `The energy is now <b>${FORM[form].name[1].toLowerCase()}</b>, ${Math.round(rl.useful)} left. Every change leaks some away as <b>heat</b>!`);
    }
    if (st === 'win') return rl.demo ? T('看到了嗎？<b>蓄到綠色、圈圈碰到中心再按</b>。換你試試看！', 'See? <b>Store into the green and press when the ring touches the centre</b>. Your turn!') : L(CLEAR[lv.id]);
    if (st === 'fail') {
      const r = rl.result;
      let msg = r === 'over' ? L(OVER[lv.id]) : r === 'weak' ? L(WEAK[lv.id]) : L(FAIL[r]);
      let fix = r === 'weak' ? (rl.e0 < M.needCharge(lv, 'short') ? L(FIX.weakLow).replace('{e}', rl.e0) : L(FIX.weakTime)) : L(FIX[r]);
      if (r === 'weak' || r === 'long') msg += T(` 最後只剩 ${Math.round(rl.useful)}，需要 ${lv.need}。`, ` Only ${Math.round(rl.useful)} was left; it needs ${lv.need}.`);
      return `${msg} ${fix}${rl.fresh === 'joule' ? T(' 漏掉的熱跑去哪了？你拿到一張<b>紀錄卡</b>！', ' Where did the heat go? You got a <b>record card</b>!') : ''}`;
    }
    return '';
  }
  function eraTalk() {
    const e = eraNow(), X = ERA_TEXT[e.id];
    if (e.id === 'saver') {
      const s = tm.saver;
      if (!s || s.stage === 'intro') return T(`${L(X.task)}<b>點一下</b>沒人用的電器把它關掉，撐過 ${M.SAVER.time} 秒，浪費的電不能超過 ${M.SAVER.limit}。<b>有人在的房間</b>，燈要留著喔！`, `${L(X.task)} <b>Tap</b> gadgets nobody is using to switch them off. Last ${M.SAVER.time} seconds without wasting more than ${M.SAVER.limit}. Leave the light on in the <b>room someone is in</b>!`);
      if (s.stage === 'play') return s.noteT > 0 ? T('<b>有人在用！</b>那盞燈要留著。', '<b>Someone is using that!</b> Leave that light on.') : T('有電器自己開著，<b>快去關掉！</b>', 'Something is on with nobody using it. <b>Switch it off!</b>');
      if (s.stage === 'fail') return T('<b>浪費太多電了！</b>沒人在的房間一亮就馬上關掉，再試一次。', '<b>Too much wasted!</b> Switch things off as soon as they light up in empty rooms. Try again.');
      return T(`<b>你是省電高手！</b>${L(X.fact)} 想一想：舊燈泡大部分的電都變成熱漏掉了，所以換成 LED 也很省電。`, `<b>You are a power-saving pro!</b> ${L(X.fact)} Think about it: old bulbs leak most of their electricity as heat, so switching to LEDs saves a lot too.`);
    }
    if (tm.stage === 'right') return `${L(X.fact)}${rl.fresh === 'watt' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    if (tm.wrong) return `${L(WHY[`${e.id}.${tm.wrong}`] || ['再想想看！', 'Think again!'])} ${T('再選一次！', 'Pick again!')}`;
    return `<b>${T(`任務 ${tm.i + 1}／${M.ERAS.length}`, `Mission ${tm.i + 1}/${M.ERAS.length}`)}</b>：${L(X.task)}`;
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('能量紀錄卡', 'Energy record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${rl.fresh === r.id ? ' fresh' : ''}${rl.showRec === r.id ? ' on' : ''}" aria-pressed="${rl.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.date.slice(0, 4)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${rl.showRec ? `<p class="fact">${REC[rl.showRec].ico} ${records.includes(rl.showRec) ? L(REC[rl.showRec].text) : T(`還沒拿到。${L(REC[rl.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[rl.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => `${'★'.repeat(n)}${'☆'.repeat(3 - n)}`;
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'relay') {
      const lv = lvNow(), top = unlockedLevel(), st = rl.stage, busy = st === 'charge' || st === 'run';
      const end = st === 'win' || st === 'fail';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${lv.long && !end ? `<button class="route${rl.route === 'short' ? ' short' : ''}" id="route" type="button" ${st !== 'ready' ? 'disabled' : ''}>🔀 ${rl.route === 'long' ? T(`現在走遠路（變身 ${M.conversions(lv, 'long')} 次）→ 換近路`, `Long way now (${M.conversions(lv, 'long')} changes) → switch to short`) : T(`現在走近路（變身 ${M.conversions(lv, 'short')} 次）→ 換遠路`, `Short way now (${M.conversions(lv, 'short')} changes) → switch to long`)}</button>` : ''}
        ${!end ? `<button class="cta hold act" id="act" type="button" ${rl.demo ? 'disabled' : ''}></button>
          <p class="keys">${T('鍵盤：按住空白鍵蓄能量、放開出發；到站時再按空白鍵接力', 'Keyboard: hold Space to store, release to go; tap Space to relay at each stop')}</p>` : ''}
        ${end ? `<div class="result"><div class="head"><span class="big">${st === 'win' ? LEVEL_TEXT[lv.id].ico : rl.result === 'over' ? '💥' : '♨️'}</span><h3>${st === 'win' ? `${T('成功！', 'Success!')} <span class="stars">${starStr(rl.stars)}</span>` : T('再試一次！', 'Try again!')}<small>${rl.e0 && rl.result !== 'over' ? T(`一開始 ${rl.e0}，最後留下 ${Math.round(rl.useful)}（需要 ${lv.need}），變成熱 ${Math.round(rl.heat)}`, `Started with ${rl.e0}, ${Math.round(rl.useful)} left (needs ${lv.need}), ${Math.round(rl.heat)} became heat`) : ''}</small></h3></div>
            ${rl.grades.length ? `<p class="grades">${rl.grades.map((g) => `<span class="g-${g}">${L(GRADE_TEXT[g])}</span>`).join('')}</p>` : ''}
            ${rl.e0 && rl.result !== 'over' ? `<p class="real">♨️ ${T(`有用的 ${Math.round(rl.useful)} ＋ 熱 ${Math.round(rl.heat)} ＝ ${rl.e0}：能量一點都沒有消失，只是變成了熱！`, `Useful ${Math.round(rl.useful)} + heat ${Math.round(rl.heat)} = ${rl.e0}: no energy vanished, some just turned into heat!`)}</p>` : ''}</div>` : ''}
        ${st === 'win' ? (rl.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : rl.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[rl.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[rl.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次拿更多星星', 'Play again for more stars')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一個玩法：能量時光機 →', 'Next: the energy time machine →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${rl.fails >= 2 && !rl.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${rl.lv === i}" ${i > top || busy ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i>${best[i] ? starStr(best[i]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#route')?.addEventListener('click', toggleRoute);
      $('#nextlv')?.addEventListener('click', () => selectLevel(rl.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('time'));
      const act = $('#act');
      if (act) {
        act.addEventListener('pointerdown', (e) => { if (act.disabled) return; e.preventDefault(); try { act.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } press(); act.classList.add('down'); });
        const up = () => { act.classList.remove('down'); release(); };
        act.addEventListener('pointerup', up); act.addEventListener('pointercancel', up); act.addEventListener('lostpointercapture', up);
        act.addEventListener('contextmenu', (e) => e.preventDefault());
      }
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      relayKey = ''; updateRelay(true);
    } else {
      const e = eraNow(), X = ERA_TEXT[e.id], top = eraUnlocked(), s = tm.saver;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${eraTalk()}</p></div>
        ${tm.stage === 'ask' ? `<div class="choices">${e.choices.map((c) => `<button type="button" data-pick="${c}" class="${tm.wrong === c ? 'wrong' : ''}"><span class="big">${CHOICE[c][0]}</span>${lang ? CHOICE[c][2] : CHOICE[c][1]}</button>`).join('')}</div>` : ''}
        ${tm.stage === 'right' ? `<ol class="chain" aria-label="${T('能量變身', 'Energy changes')}">${X.chain.map((c, i) => `<li style="--d:${i * 0.35}s;--c:${FORM[c[3]].col}"><span>${c[0]}</span>${lang ? c[2] : c[1]}</li>`).join('')}</ol>
          ${tm.i < M.ERAS.length - 1 ? `<button class="cta next" id="nextera" type="button">${tm.i === M.ERAS.length - 2 ? T('最後一站：你家 →', 'Last stop: your home →') : T('坐時光機到下一站 →', 'Time machine to the next stop →')}</button>` : ''}` : ''}
        ${tm.stage === 'saver' ? `${!s || s.stage === 'intro' ? `<button class="cta" id="saverGo" type="button">🔌 ${T('開始關電器！', 'Start switching off!')}</button>` : ''}
          ${s && s.stage === 'play' ? `<div class="devices" role="group" aria-label="${T('電器', 'Gadgets')}">${DEVICES.map((d, i) => `<button type="button" data-dev="${i}" id="dev${i}"></button>`).join('')}</div>` : ''}
          ${s && s.stage === 'fail' ? `<button class="cta" id="saverGo" type="button">🔁 ${T('再試一次', 'Try again')}</button>` : ''}
          ${s && s.stage === 'win' ? `<div class="badge"><span class="big">🏅</span><b>${T('能量時光旅人', 'Energy time traveller')}</b><span>${T('從火堆一路玩到你家！', 'From campfire all the way to your home!')}</span></div><button class="ghost" id="saverGo" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}` : ''}
        <div class="strip" role="group" aria-label="${T('時光機的站', 'Time machine stops')}">${M.ERAS.map((x, i) => `<button type="button" data-era="${i}" class="${erasDone.includes(i) ? 'got' : ''}" aria-pressed="${tm.i === i}" aria-label="${L(ERA_TEXT[x.id].when)}" ${i > top ? 'disabled' : ''}>${i > top ? '🔒' : ERA_TEXT[x.id].ico}</button>`).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${erasDone.filter((i) => i < 7).length >= 7 ? 'done' : ''}">${T('坐時光機完成 7 個任務', 'Finish 7 time-machine missions')}<em>${erasDone.filter((i) => i < 7).length} / 7</em></li>
          <li class="${saverDone ? 'done' : ''}">${T('在你家關掉沒人用的電器', 'Switch off unused gadgets at home')}</li>
          <li class="${records.length >= M.RECORDS.length ? 'done' : ''}">${T('收集全部紀錄卡', 'Collect every record card')}<em>${records.length} / ${M.RECORDS.length}</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => pick(b.dataset.pick); });
      panel.querySelectorAll('[data-era]').forEach((b) => { b.onclick = () => goEra(+b.dataset.era); });
      panel.querySelectorAll('[data-dev]').forEach((b) => { b.onclick = () => saverTap(+b.dataset.dev); });
      $('#nextera')?.addEventListener('click', nextEra);
      $('#saverGo')?.addEventListener('click', startSaver);
      updateSaver(true);
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { rl.showRec = rl.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let relayKey = '';
  function updateRelay(force) {
    if (tab !== 'relay' || !$('#talk')) return;
    const talk = relayTalk(), st = rl.stage;
    const ringNow = st === 'run' && rl.k < rl.legs.length - 1 && Math.abs(legDur(rl.k) - rl.legT) <= M.WIN.good;
    const key = `${talk}|${st}|${ringNow}|${rl.holding}`;
    if (key === relayKey && !force) return; relayKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const act = $('#act');
    if (act) {
      act.textContent = st === 'run' ? `⚡ ${T('接力！', 'Relay!')}` : st === 'charge' ? `🚀 ${T('放開出發！', 'Let go to start!')}` : `🔋 ${T('按住蓄能量', 'Hold to store energy')}`;
      act.classList.toggle('grab', st === 'run'); act.classList.toggle('alert', ringNow); act.classList.toggle('on', st === 'charge');
      act.disabled = !!rl.demo || !!rl.auto;
    }
    const busy = st === 'charge' || st === 'run';
    document.querySelectorAll('#panel [data-lv]').forEach((b) => { b.disabled = busy || +b.dataset.lv > unlockedLevel(); });
    const rb = $('#route'); if (rb) rb.disabled = st !== 'ready';
    canvas?.setAttribute('aria-label', T(`第 ${rl.lv + 1} 關 ${L(LEVEL_TEXT[lvNow().id].name)}。${st === 'run' ? `能量是${FORM[formsNow()[rl.k]].name[0]}，還剩 ${Math.round(rl.useful)}，熱 ${Math.round(rl.heat)}。` : ''}`, `Level ${rl.lv + 1}: ${L(LEVEL_TEXT[lvNow().id].name)}. ${st === 'run' ? `Energy is ${FORM[formsNow()[rl.k]].name[1]}, ${Math.round(rl.useful)} left, heat ${Math.round(rl.heat)}.` : ''}`));
  }
  let saverKey = '';
  function updateSaver(force) {
    if (tab !== 'time') return;
    const s = tm.saver;
    const talk = eraTalk(); if ($('#talk') && $('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    if (!s || s.stage !== 'play') return;
    const key = s.on.join() + s.who; if (key === saverKey && !force) return; saverKey = key;
    DEVICES.forEach((d, i) => { const b = $(`#dev${i}`); if (!b) return; const on = s.on[i], used = i === s.who * 2; b.innerHTML = `<span class="big">${d[0]}</span>${lang ? d[2] : d[1]}<small>${used ? T('有人在用', 'In use') : on ? T('沒人用！', 'Nobody!') : T('關著', 'Off')}</small>`; b.className = on ? (used ? 'used' : 'on') : ''; b.setAttribute('aria-pressed', String(on)); });
    canvas?.setAttribute('aria-label', T(`你家的四個房間，${s.on.filter(Boolean).length} 個電器開著，浪費了 ${Math.round(s.waste)}。`, `Four rooms of your home: ${s.on.filter(Boolean).length} gadgets on, ${Math.round(s.waste)} wasted.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (rl.stage === 'charge' || rl.stage === 'run') resetRun();
    if (tm.saver && tm.saver.stage === 'play') tm.saver = newSaver();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0; ftexts.length = 0;
    if (tab === 'time' && !erasDone.length && tm.i === 0) tm.warp = reduce ? 0 : 1;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('.stage').dataset.tab = tab;
    canvas.style.touchAction = tab === 'relay' ? 'none' : 'manipulation';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', '<span class="gp-l">Experiment game</span><span class="gp-s">Game</span>')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 EP.75＋EP.76 · ${T('能量變身秀', 'The energy shape-shifting show')}</p>
          <h1>${T('能量<em>變身</em>大接力', 'The great energy <em>relay</em>')}</h1>
          <p class="sub">${T('能量是變身大師：彈簧、滾動的球、電、光、聲音……它一直換衣服，卻從來不會不見。可是每變身一次，都會偷偷漏掉一些熱！', 'Energy is a master of disguise: a spring, a rolling ball, electricity, light, sound… It keeps changing costume but never disappears. Yet every change quietly leaks a little heat!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="relay" aria-selected="${tab === 'relay'}"><span class="n">1</span><span class="t">⚡ ${T('能量接力', 'Energy relay')}<small>${T('蓄能量、抓時機接力！', 'Store it, then relay it on time!')}</small></span></button>
          <button type="button" role="tab" data-tab="time" aria-selected="${tab === 'time'}"><span class="n">2</span><span class="t">🕰️ ${T('能量時光機', 'Energy time machine')}<small>${T('從火堆到太陽能', 'From campfire to solar power')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" data-tab="${tab}" aria-label="${T('能量機關', 'Energy machine')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，數字是遊戲的設定', 'Illustration; numbers are game settings')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('能量變身的三個祕密', 'Three secrets of shape-shifting energy')}</h2>
          <div class="steps">
            <article><div class="ico">🎭</div><h3>${T('能量會變身', 'Energy changes form')}</h3><p>${T('動能、位能、熱能、光能、聲能、電能、化學能，都是同一位變身大師。能量的單位叫「焦耳」：把一顆大約 100 公克的小蘋果舉高 1 公尺，差不多就用掉 1 焦耳。', 'Motion, height, heat, light, sound, electric and chemical energy are all the same master of disguise. Energy is measured in joules: lifting a small apple of about 100 grams by 1 metre takes roughly 1 joule.')}</p></article>
            <article><div class="ico">♨️</div><h3>${T('能量不會不見', 'Energy never vanishes')}</h3><p>${T('這叫「能量守恆」：能量不會憑空出現，也不會消失，只會變身。可是每變身一次，總有一部分變成熱散掉，很難再用。舊的燈泡就把大約 9 成的能量變成熱！', 'This is the conservation of energy: energy is never made from nothing and never disappears, it only changes form. But every change turns some into heat that drifts away and is hard to use again. Old-style bulbs turn about 90% of their energy into heat!')}</p></article>
            <article><div class="ico">☀️</div><h3>${T('太陽是大老闆', 'The Sun is the boss')}</h3><p>${T('植物用陽光長大，我們吃的食物、燒的木頭，能量都來自太陽；煤和石油是很久很久以前的生物變成的，裡面也是古老的陽光。你跑步的力氣，是跟太陽「借」來的！', 'Plants grow with sunlight, so the energy in our food and firewood comes from the Sun. Coal and oil formed from living things long, long ago, so they hold ancient sunlight too. The energy you run with is “borrowed” from the Sun!')}</p></article>
          </div>
          <p class="more">${T('課後挑戰：從早上起床到現在，你身邊的能量變身了幾次？鬧鐘的電變成聲音、早餐變成你走路的力氣、陽光照進窗戶變成熱……數數看！', 'Challenge: how many times has energy changed form around you since you woke up? The alarm clock turned electricity into sound, breakfast became the energy to walk, sunlight through the window became heat… Count them!')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》兩集：EP.75 認識能量變身大師、焦耳和能量守恆；EP.76 從火堆、牛馬、風車水車、蒸汽機、石油、核能一路講到再生能源。', 'This experiment game goes with two episodes of Science Good Listen: EP.75 meets the master of disguise, the joule and the conservation of energy; EP.76 travels from campfires, oxen, windmills and water wheels, steam engines, oil and nuclear power to renewable energy.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的力與能量島聽 EP.75', 'Listen to EP.75 on Force & Energy Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/76/">${T('聽 EP.76：從火堆到發電廠', 'EP.76: from campfire to power plant')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); relayKey = ''; saverKey = '';
    canvas.style.touchAction = tab === 'relay' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
      if (tab === 'relay') {
        if (lvNow().long && rl.stage === 'ready' && Math.hypot(x - SWITCH.x, y - SWITCH.y) < 60) { toggleRoute(); return; }
        if (rl.stage === 'ready' || rl.stage === 'run') { try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } press(); }
      } else if (tm.saver && tm.saver.stage === 'play') {
        let bestD = -1, bd = 70; for (let d = 0; d < DEVICES.length; d++) { const p = devPos(d), dd = Math.hypot(p.x - x, p.y - y); if (dd < bd) { bd = dd; bestD = d; } }
        if (bestD >= 0) saverTap(bestD);
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { if (tab === 'relay') release(); };
    $('.stage').dataset.tab = tab;
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵（或 Enter、↑）按住蓄能量、放開出發；跑起來以後每按一下就是接力
  const K_ACT = [' ', 'Enter', 'ArrowUp'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'relay' || e.altKey || e.ctrlKey || e.metaKey || !K_ACT.includes(e.key)) return;
    const t = e.target, ok = t === document.body || t === canvas || t?.id === 'act';
    if (!ok) return;
    e.preventDefault();
    if (e.repeat) return;
    press();
  });
  window.addEventListener('keyup', (e) => { if (K_ACT.includes(e.key) && rl.stage === 'charge') { e.preventDefault(); release(); } });
  window.addEventListener('pointerup', () => { if (rl.stage === 'charge' && !rl.auto) release(); });
  window.addEventListener('blur', () => { if (rl.stage === 'charge' && !rl.auto) release(); });

  function frame(now) {
    let dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (slow > 0) { slow = Math.max(0, slow - dt); dt *= 0.35; }
    time += dt;
    if (ctx && cw > 1) {
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'relay') { stepRelay(dt); drawRelay(dt); } else { stepEra(dt); drawEra(dt); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  { const c = cleared(); if (c.length) { rl.lv = unlockedLevel(); rl.route = M.LEVELS[rl.lv].long ? 'long' : 'short'; } }
  { const u = eraUnlocked(); tm.i = u; if (M.ERAS[u].id === 'saver') { tm.stage = 'saver'; tm.saver = newSaver(); } }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__energyswap = { rl, tm, M, press, release, tap, selectLevel, toggleRoute, retry, demo, play, setTab, goEra, pick, nextEra, startSaver, saverTap, renderPanel, hints, get records() { return records; }, get best() { return best; }, get erasDone() { return erasDone; }, get cam() { return cam; } };
})();
