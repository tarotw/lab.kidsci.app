'use strict';
// 小丑魚的隱形斗篷——慢慢碰觸手做斗篷、躲大魚、趕走蝴蝶魚、爸爸變媽媽、夜裡搧水（海葵裡的家），
// 再到條紋偵探：數白紋守地盤、三條白紋也不一定同一種、房東與房客（條紋偵探）。規則和數字來自 reefpair-model.js。
(() => {
  const C = window.CONFIG, M = window.ReefpairModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'home';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const EP = C.podcast.url, ISLE = C.podcast.island;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    dance: { ico: '🛡️', name: ['適應之舞', 'The acclimation dance'], short: ['適應', 'Cloak'] },
    hide: { ico: '🐟', name: ['躲進毒堡壘', 'Hide in the fortress'], short: ['躲大魚', 'Hide'] },
    guard: { ico: '🦋', name: ['海葵保鑣', 'Anemone bodyguard'], short: ['保鑣', 'Guard'] },
    mom: { ico: '👑', name: ['爸爸變媽媽', 'Dad becomes Mum'], short: ['變媽媽', 'Mum'] },
    night: { ico: '🌙', name: ['紅海的夜晚', 'A Red Sea night'], short: ['夜晚', 'Night'] },
  };
  const READY = {
    dance: ['你是剛長出白條紋的小丑魚。海葵的觸手有<b>刺絲胞</b>，會螫人！先游到觸手<b>尖端</b>（黃色虛線），<b>慢慢</b>碰一碰，讓黏液變成<b>隱形斗篷</b>。斗篷滿了，再躲進去。', 'You are a young clownfish that has just grown its white bars. Anemone tentacles have <b>stinging cells</b>! Swim to the <b>tips</b> (yellow dashes) and touch them <b>gently</b> so your mucus becomes an <b>invisible cloak</b>. When the cloak is full, hide inside.'],
    hide: ['珊瑚礁上有<b>大魚</b>想吃你！海葵是有毒的堡壘：看到「<b>！</b>」就<b>躲進觸手裡面</b>。可是斗篷還沒做好就鑽進去，會被螫喔，快去做斗篷！躲過 3 次就過關。', 'A <b>big fish</b> on the reef wants to eat you! The anemone is a stinging fortress: when you see “<b>!</b>”, <b>hide among the tentacles</b>. But diving in before your cloak is ready hurts, so make your cloak fast! Dodge 3 times to win.'],
    guard: ['你住進海葵了，要付「房租」：當<b>保鑣</b>！<b>蝴蝶魚</b>會來偷吃觸手，<b>游過去碰牠</b>就會嚇跑。大魚來了還是要躲好。趕走 6 隻就過關。', 'You live in the anemone now, so you pay “rent”: be its <b>bodyguard</b>! <b>Butterflyfish</b> come to nibble the tentacles. <b>Swim at them</b> to scare them off, and still hide when the big fish comes. Chase away 6 to win.'],
    mom: ['小丑魚的家族裡，<b>最大的是媽媽</b>，第二大的是爸爸。媽媽不見了！你是爸爸，快<b>吃浮游生物長大</b>，長成最大的就會<b>變成媽媽</b>。也別忘了保護海葵、躲大魚。', 'In a clownfish family the <b>biggest is the mother</b> and the second biggest the father. Mum has gone! You are Dad: <b>eat plankton to grow</b>, and once you are the biggest you <b>become Mum</b>. Keep guarding the anemone and hiding from the big fish.'],
    night: ['真實的實驗：2013 年，科學家在<b>紅海</b>邊，晚上量小丑魚和海葵用掉多少氧氣。晚上海葵也要呼吸！在觸手之間<b>游來游去搧水</b>，別讓氧氣條見底，撐到天亮。', 'A real experiment: in 2013 scientists by the <b>Red Sea</b> measured how much oxygen clownfish and anemones used at night. Anemones breathe at night too! <b>Swim back and forth among the tentacles</b> to fan the water, keep the oxygen bar up, and last until sunrise.'],
  };
  const FAIL = {
    sting: ['<b>被螫麻了！</b>斗篷還沒做好就鑽進觸手深處，或是用衝的，好多小魚叉一起射出來。', '<b>Stung stiff!</b> You went deep into the tentacles, or dashed in, before your cloak was ready, and lots of tiny harpoons fired at once.'],
    eaten: ['<b>咕嚕！被大魚吃掉了！</b>大魚衝過來的時候，你還在海葵外面。', '<b>Gulp! The big fish ate you!</b> You were still outside the anemone when it lunged.'],
    bald: ['<b>海葵被吃光了！</b>蝴蝶魚把觸手一口一口咬掉，海葵縮成一團。', '<b>The anemone got eaten!</b> The butterflyfish nibbled the tentacles away bite by bite, and the anemone shrank into a ball.'],
    o2: ['<b>海葵喘不過氣了！</b>晚上海葵也要用氧氣，水不流動，氧氣就不夠。', '<b>The anemone is gasping!</b> Anemones use oxygen at night too, and without moving water there is not enough.'],
  };
  const FIX = {
    sting: ['改進：先在<b>黃色虛線</b>的觸手尖端慢慢碰，藍色斗篷條滿了，再往裡面躲。', 'Fix: touch the tips on the <b>yellow dashes</b> slowly, and only go deeper when the blue cloak bar is full.'],
    eaten: ['改進：看到「<b>！</b>」就馬上游進<b>綠色虛線</b>裡面。', 'Fix: as soon as you see “<b>!</b>”, swim inside the <b>green dashes</b>.'],
    bald: ['改進：看到蝴蝶魚靠近就<b>游過去碰牠</b>，牠就會嚇跑。', 'Fix: when a butterflyfish comes near, <b>swim right at it</b> and it flees.'],
    o2: ['改進：在觸手裡<b>一直游來游去</b>，像扇子一樣搧水。', 'Fix: <b>keep swimming back and forth</b> among the tentacles, fanning like a fan.'],
  };
  const WIN = {
    dance: ['<b>隱形斗篷完成！</b>海葵不螫你了。2025 年的研究發現：刺絲胞會偵測黏液裡一種叫<b>唾液酸</b>的糖，小丑魚的黏液裡很少。', '<b>Cloak complete!</b> The anemone no longer stings you. A 2025 study found that stinging cells sense a sugar called <b>sialic acid</b> in mucus, and clownfish mucus has very little.'],
    hide: ['<b>大魚被螫跑了！</b>毒堡壘保護了你。這就是小丑魚得到的好處：<b>安全的家</b>。', '<b>The big fish got stung and fled!</b> The fortress protected you. That is what the clownfish gets: <b>a safe home</b>.'],
    guard: ['<b>好保鑣！</b>你趕走了吃海葵的蝴蝶魚。小丑魚吃剩的食物和便便，還能當海葵的<b>肥料</b>。', '<b>Great bodyguard!</b> You chased off the butterflyfish that eat anemones. Clownfish leftovers and poo even <b>fertilise</b> the anemone.'],
    mom: ['<b>你變成媽媽了！</b>小丑魚生下來都是男生，家族裡最大的才會變成女生。第二大的小魚會長大，當新的爸爸。', '<b>You became Mum!</b> Clownfish all start life as males, and only the biggest in the family turns female. The next biggest grows up to be the new dad.'],
    night: ['<b>天亮了！</b>2013 年的實驗發現：晚上小丑魚和海葵在一起，用掉的氧氣是分開時的 <b>1.4 倍</b>。科學家認為小丑魚在觸手間游動、搧水，幫海葵換新鮮的水。', '<b>Sunrise!</b> The 2013 experiment found that at night clownfish and anemone together used <b>1.4 times</b> as much oxygen as apart. The scientists think the fish’s swimming and fanning brings the anemone fresh water.'],
  };
  const BONUS = {
    dance: ['15 秒內完成', 'Within 15 s'], hide: ['第一隻大魚衝過來前做好斗篷', 'Cloak ready before the first lunge'], guard: ['海葵一直有 60 以上', 'Anemone stays above 60'], mom: ['18 秒內長大', 'Grow up within 18 s'], night: ['氧氣一直在 30 以上', 'Oxygen never below 30'],
  };
  const REC = {
    sting: { ico: '🔱', name: ['刺絲胞的小魚叉', 'Stinging harpoons'], text: ['海葵的觸手上有好多<b>刺絲胞</b>，一碰到就像小魚叉一樣射出去，把毒打進小魚身體，再把牠拉進嘴巴。', 'Anemone tentacles are covered in <b>stinging cells</b>. When touched they fire like tiny harpoons, inject venom into a small fish and pull it towards the mouth.'], how: ['失敗一次', 'Fail once'] },
    cloak: { ico: '🛡️', name: ['隱形斗篷的祕密', 'Secret of the cloak'], text: ['2025 年的研究：刺絲胞會偵測黏液裡的<b>唾液酸</b>。小丑魚的黏液裡唾液酸很少；剛孵出來、還沒長白條紋的小魚比較多，靠近海葵會被螫。', 'A 2025 study: stinging cells sense <b>sialic acid</b>, a sugar in mucus. Clownfish mucus has very little; young larvae without white bars have normal amounts and get stung if they come close.'], how: ['過第 1 關', 'Clear level 1'] },
    mom: { ico: '👑', name: ['爸爸變媽媽', 'Dad becomes Mum'], text: ['小丑魚生下來都是男生。家族裡最大的是媽媽、第二大的是爸爸；媽媽不見了，爸爸會在幾個星期裡慢慢變成媽媽。', 'Clownfish all start life as males. The biggest in a family is the mother and the second biggest the father; if she disappears, he slowly turns female over several weeks.'], how: ['過第 4 關', 'Clear level 4'] },
    night: { ico: '🌙', name: ['夜裡的搧水', 'Fanning at night'], text: ['2013 年在紅海邊的實驗：晚上小丑魚和海葵在一起，用掉的氧氣是分開時的 <b>1.4 倍</b>。紅外線攝影機拍到小丑魚整晚在觸手間游來游去。', 'A 2013 experiment by the Red Sea: at night, clownfish and anemone together used <b>1.4 times</b> as much oxygen as apart. Infrared cameras showed the fish moving among the tentacles most of the night.'], how: ['過第 5 關', 'Clear level 5'] },
    bars: { ico: '🔢', name: ['小丑魚會數條紋？', 'Do clownfish count?'], text: ['2024 年，科學家給公子小丑看畫了 0 到 3 條白紋的假魚模型：牠們最常攻擊 <b>3 條白紋</b>、跟自己一樣的。科學家認為牠們會「數」白紋，認出搶地盤的同類。', 'In 2024 scientists showed ocellaris clownfish model fish painted with 0 to 3 white bars. They attacked the ones with <b>three bars</b>, like themselves, the most. The scientists think they “count” bars to spot rivals of their own kind.'], how: ['完成數條紋守地盤', 'Finish the bar-count guard'] },
    warn: { ico: '🌡️', name: ['海洋的隱憂', 'Trouble in the ocean'], text: ['2016 年海水太熱，法屬玻里尼西亞的海葵<b>白化</b>，住在裡面的小丑魚生的卵少了大約 <b>73%</b>。2019 年的實驗：晚上一直開燈，小丑魚的卵<b>一顆都沒孵化</b>。', 'In 2016 hot water <b>bleached</b> anemones in French Polynesia, and the clownfish living in them produced about <b>73%</b> fewer eggs. In a 2019 experiment, with lights on at night, <b>not one</b> clownfish egg hatched.'], how: ['答對三題', 'Answer three questions'] },
  };
  const QUIZ = [
    { q: ['不同的小丑魚住不同的海葵。<b>番茄小丑</b>的家通常是？', 'Different clownfish live in different anemones. The <b>tomato clownfish</b> usually lives in…'],
      a: [['🫧 奶嘴海葵（觸手尖端圓圓的像小泡泡）', '🫧 The bubble-tip anemone (tentacle tips like little bubbles)'], ['🌊 公主海葵（長在水流很強的地方）', '🌊 The magnificent anemone (where currents are strong)'], ['🪨 隨便一塊石頭都可以', '🪨 Any old rock will do']],
      ok: 0, why: [['對！番茄小丑和奶嘴海葵是一對；公子小丑則住在公主海葵或地毯海葵。小丑魚離開海葵就活不久。', 'Right! The tomato clownfish pairs with the bubble-tip anemone, while the ocellaris clownfish lives in magnificent or giant carpet anemones. Clownfish do not last long without an anemone.'], ['公主海葵是<b>公子小丑</b>的家喔。番茄小丑找的是觸手圓圓的那一種。', 'The magnificent anemone is home to the <b>ocellaris clownfish</b>. The tomato clownfish looks for the one with round tips.'], ['小丑魚離開海葵，很快就會被吃掉。牠們很挑房東！', 'Without an anemone a clownfish is soon eaten. They are picky about their landlord!']] },
    { q: ['小丑魚的卵通常<b>天黑以後</b>孵化。如果海邊的燈整晚亮著，會怎樣？', 'Clownfish eggs usually hatch <b>after dark</b>. What if lights by the sea stay on all night?'],
      a: [['💡 卵不會孵化', '💡 The eggs do not hatch'], ['⚡ 孵化得更快', '⚡ They hatch faster'], ['🤷 沒有影響', '🤷 Nothing changes']],
      ok: 0, why: [['沒錯！2019 年的實驗：晚上一直開燈的水缸，卵一顆都沒孵化；關燈以後才又孵化。這叫<b>光害</b>。', 'Yes! In a 2019 experiment, tanks lit all night had no eggs hatch at all, and hatching came back when the lights went off. That is <b>light pollution</b>.'], ['不是喔，天黑是孵化的訊號。燈一直亮，小魚就等不到天黑。', 'No. Darkness is the signal to hatch. With the light always on, the babies never get their signal.'], ['有影響喔！燈光蓋掉了「天黑」這個訊號。', 'It does matter! The light hides the “it is dark now” signal.']] },
    { q: ['海水太熱，海葵<b>白化</b>（變白）了。住在裡面的小丑魚會？', 'The sea gets too hot and the anemone <b>bleaches</b> (turns white). The clownfish living in it…'],
      a: [['😰 壓力變大，生的卵變少', '😰 Get stressed and lay fewer eggs'], ['😎 更開心，生更多卵', '😎 Get happier and lay more eggs'], ['🏃 馬上搬到冰山', '🏃 Move to an iceberg']],
      ok: 0, why: [['對！2016 年的熱浪，海葵白化的小丑魚，壓力荷爾蒙變高，卵少了大約 73%。海水降溫幾個月後才慢慢恢復。', 'Right! In the 2016 heatwave, fish in bleached anemones had more stress hormone and about 73% fewer eggs. They recovered a few months after the water cooled.'], ['剛好相反，白化的海葵讓小丑魚壓力很大。', 'The opposite: a bleached anemone stresses its clownfish.'], ['小丑魚住在熱帶的海裡，離不開海葵喔。', 'Clownfish live in tropical seas and cannot leave their anemones.']] },
  ];
  const SP = { O: ['公子小丑', 'Ocellaris'], P: ['真小丑', 'Percula'], unsure: ['還不確定', 'Not sure yet'] };
  const KIND = { model: ['假魚模型', 'model fish'], ocellaris: ['公子小丑', 'ocellaris clownfish'], frenatus: ['番茄小丑', 'tomato clownfish'] };

  // ---------- 狀態 ----------
  let records = load('kidsci-reefpair-records', []).filter((k) => REC[k]);
  let best = load('kidsci-reefpair-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let detDone = load('kidsci-reefpair-detective', {}); if (typeof detDone !== 'object' || !detDone) detDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', target: null, keys: { x: 0, y: 0 }, tries: 1, fails: 0, demo: false, auto: false, endT: 0, acc: 0, stars: 0, newBest: false, showRec: null, fresh: null, slow: 0, stingT: 0, grow: 0 };
  const dt2 = { stage: 'guard', i: 0, x: -460, t: 0, judged: null, score: 0, wait: 0, flee: 0, si: 0, counted: [], picked: null, wrong: null, q: 0, qPicked: null, qWrong: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-reefpair-records', records);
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
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.16) => tone('sine', freq, freq * 0.35, 0.2, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const bubble = () => tone('sine', rnd(500, 900), rnd(1200, 1800), 0.09, 0.08);
  const buzz = () => tone('square', 220, 150, 0.25, 0.08);
  function zap(big = false) { tone('square', big ? 1500 : 1900, big ? 300 : 900, big ? 0.3 : 0.08, big ? 0.14 : 0.05); burst('highpass', 4000, 2500, big ? 0.25 : 0.06, big ? 0.25 : 0.08); vib(big ? [60, 30, 90] : 15); }
  function gulp() { tone('sine', 160, 50, 0.5, 0.4); burst('lowpass', 600, 80, 0.6, 0.4); setTimeout(() => { for (let i = 0; i < 4; i++) setTimeout(bubble, i * 90); }, 350); vib([120, 50, 200]); }
  function whoosh() { burst('bandpass', 300, 1200, 0.5, 0.22, 0, 1.2); tone('sine', 90, 60, 0.6, 0.16); }
  function vib(p) { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const view = { x0: -400, x1: 400, y0: -260, y1: 240 };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const wide = cw / ch > 1.25;
    Object.assign(view, wide ? { x0: -360, x1: 360 } : { x0: -310, x1: 310 }, { y0: -205, y1: 240 });
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    // 多出來的高度放在上面（海底貼著畫面下緣）
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch - view.y1 * s - Math.max(0, (ch - h * s) * 0.15) };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const toWorld = (px, py) => ({ x: (px - cam.ox) / cam.s, y: (py - cam.oy) / cam.s });
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 560;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 在螢幕座標寫字（px, py 是螢幕上的點）。 */
  function text(str, px, py, { size = 13, color = '#fff', align = 'center', weight = 700 } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(str).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const x = clamp(px, lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(4,16,32,.85)'; ctx.strokeText(str, x, py);
    ctx.fillStyle = color; ctx.fillText(str, x, py);
    world();
  }
  const label = (str, x, y, o) => text(str, sx(x), sy(y), o);
  function floatText(str, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span'); if (big) el.className = 'big';
    el.textContent = str; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 60, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy -= 30 * dt; p.vx = Math.sin(p.life * 6 + p.rot) * 12; }
      else if (p.kind === 'confetti') { p.vy += 60 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
      else if (p.kind === 'bit') { p.vy += 40 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${0.7 * a})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,250,170,${a})`; ctx.beginPath(); ctx.moveTo(p.x, p.y - p.r * 2); ctx.lineTo(p.x + p.r * 0.5, p.y); ctx.lineTo(p.x, p.y + p.r * 2); ctx.lineTo(p.x - p.r * 0.5, p.y); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'bit') { ctx.fillStyle = `rgba(${p.col},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'glow') { ctx.fillStyle = `rgba(148,223,225,${0.6 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (2 - a), 0, 7); ctx.fill(); }
    }
  }
  function sparks(x, y, n = 8) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.2, 0.45)); } }
  function bubbles(x, y, n = 6) { for (let i = 0; i < n; i++) puff(x + rnd(-10, 10), y + rnd(-6, 6), 0, rnd(-60, -20), 'bubble', rnd(2, 6), rnd(0.8, 1.8)); }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }

  // ---------- 畫：海、海葵、魚 ----------
  const RAYS = Array.from({ length: 6 }, (_, i) => ({ x: -360 + i * 150 + rnd(-30, 30), w: rnd(30, 70), s: rnd(0.2, 0.5) }));
  const CORALS = [[-360, 44, '#d86a7a'], [-300, 30, '#e8a24a'], [-250, 52, '#8f6fd1'], [250, 40, '#e8a24a'], [310, 58, '#d86a7a'], [370, 34, '#5fb6a8']];
  function sea(night = 0) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    if (night > 0.5) { g.addColorStop(0, '#040c22'); g.addColorStop(1, '#071a33'); }
    else { g.addColorStop(0, '#2a8fc4'); g.addColorStop(0.55, '#14608f'); g.addColorStop(1, '#0b3a5c'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    if (night < 0.5) { // 陽光
      for (const r of RAYS) { const x = r.x + Math.sin(time * r.s) * 30; ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.moveTo(x - r.w / 2, -400); ctx.lineTo(x + r.w / 2, -400); ctx.lineTo(x + r.w * 1.6, M.FLOOR); ctx.lineTo(x - r.w * 0.4, M.FLOOR); ctx.fill(); }
    } else { // 月亮
      ctx.fillStyle = 'rgba(255,250,220,.9)'; ctx.beginPath(); ctx.arc(230, -150, 16, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,250,220,.08)'; ctx.beginPath(); ctx.arc(230, -150, 40, 0, 7); ctx.fill();
    }
    // 遠方的珊瑚
    for (const [x, h, col] of CORALS) { ctx.fillStyle = night > 0.5 ? '#16243c' : col; ctx.globalAlpha = night > 0.5 ? 1 : 0.55; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.ellipse(x + k * 12, M.FLOOR - h * (k ? 0.6 : 1) / 2, 7, h * (k ? 0.6 : 1) / 2, k * 0.3, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    // 沙地
    ctx.fillStyle = night > 0.5 ? '#2a2c3a' : '#d9c189'; ctx.beginPath(); ctx.moveTo(-1200, 600); ctx.lineTo(-1200, M.FLOOR + 6);
    for (let x = -600; x <= 600; x += 40) ctx.lineTo(x, M.FLOOR + 4 * Math.sin(x * 0.03)); ctx.lineTo(1200, M.FLOOR); ctx.lineTo(1200, 600); ctx.fill();
    ctx.fillStyle = night > 0.5 ? '#1d1f2c' : '#bda26a'; ctx.fillRect(-1200, M.FLOOR + 26, 2400, 600);
  }
  /** 海葵：從底部長出好多觸手，尖端在圓頂上。health：0–1，越少越白、越短。 */
  const TENT = Array.from({ length: 30 }, (_, i) => ({ a: 0.12 + (i / 29) * (Math.PI - 0.24), ph: rnd(6.28), len: rnd(0.92, 1.06), back: i % 2 }));
  function anemone(cx, cy, sc, { health = 1, night = 0, flash = null, bulb = false, bleach = 0, closed = 0, front = 0 } = {}) {
    const pale = clamp(1 - health, 0, 1) * 0.7 + bleach;
    const col = (l) => { const r = Math.round(232 + (240 - 232) * pale), g = Math.round(110 + (235 - 110) * pale) + l, b = Math.round(170 + (235 - 170) * pale); return night > 0.5 ? `rgb(${r * 0.55 | 0},${g * 0.5 | 0},${b * 0.7 | 0})` : `rgb(${r},${Math.min(255, g)},${b})`; };
    const shrink = (0.55 + 0.45 * health) * (1 - 0.45 * closed);
    for (const t of TENT) {
      if (front !== 0 && t.back !== (front > 0 ? 0 : 1)) continue;
      const sway = Math.sin(time * 1.6 + t.ph) * 0.06;
      const q = 1.02 * t.len * shrink, a = t.a + sway;
      const ex = cx + M.RX * sc * q * Math.cos(a), ey = cy - M.RY * sc * q * Math.sin(a);
      const bx = cx + Math.cos(t.a) * 50 * sc, by = cy - 6 * sc;
      const mx = (bx + ex) / 2 + Math.sin(time * 2 + t.ph) * 8 * sc, my = (by + ey) / 2;
      ctx.globalAlpha = front > 0 ? 0.82 : 1;
      ctx.strokeStyle = col(t.back ? -20 : 0); ctx.lineWidth = 11 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
      let tip = night > 0.5 ? 'rgba(190,140,230,.95)' : bulb ? '#ff9fc6' : '#ffd0e4';
      if (flash && Math.hypot(ex - flash.x, ey - flash.y) < 70 * sc) tip = '#fff8a8';
      ctx.fillStyle = tip; ctx.beginPath(); ctx.arc(ex, ey, (bulb ? 9 : 6.5) * sc, 0, 7); ctx.fill();
      if (night > 0.5) { ctx.fillStyle = 'rgba(200,150,255,.18)'; ctx.beginPath(); ctx.arc(ex, ey, 14 * sc, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if (front >= 0) { ctx.fillStyle = night > 0.5 ? '#3a2440' : '#a2486e'; ctx.beginPath(); ctx.ellipse(cx, cy, 62 * sc, 14 * sc, 0, 0, 7); ctx.fill(); }
  }
  /** 小丑魚：(x, y) 是身體中間，len 是身長，face 1 往右、-1 往左。bars 白紋數，body 身體顏色。 */
  function clown(x, y, len, face = 1, { bars = 3, body = '#ff7a1a', cloak = 0, stiff = false, crown = false, alpha = 1, model = false } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(face * len / 50, len / 50); ctx.globalAlpha = alpha;
    const wag = stiff ? 0 : Math.sin(time * 14 + x * 0.05) * 0.18;
    if (cloak > 0) { ctx.fillStyle = `rgba(148,235,255,${0.18 + 0.18 * Math.sin(time * 5)})`; ctx.globalAlpha = alpha * cloak; ctx.beginPath(); ctx.ellipse(0, 0, 33, 21, 0, 0, 7); ctx.fill(); ctx.globalAlpha = alpha; }
    // 尾巴
    ctx.save(); ctx.translate(-22, 0); ctx.rotate(wag);
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(-10, -14, -16, -12); ctx.quadraticCurveTo(-11, 0, -16, 12); ctx.quadraticCurveTo(-10, 14, 2, 0); ctx.fill();
    ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 1.6; ctx.stroke();
    if (bars >= 3) { ctx.fillStyle = '#fff'; ctx.fillRect(-4, -4, 3, 8); }
    ctx.restore();
    // 背鰭、腹鰭
    ctx.fillStyle = body; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-14, -11); ctx.quadraticCurveTo(-4, -24, 8, -12); ctx.quadraticCurveTo(-2, -16, -14, -11); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, 11); ctx.quadraticCurveTo(-2, 20, 6, 11); ctx.fill(); ctx.stroke();
    // 身體
    ctx.beginPath(); ctx.ellipse(0, 0, 25, 13.5, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.clip();
    const B = bars === 3 ? [12, -2, -17] : bars === 2 ? [12, -4] : bars === 1 ? [12] : [];
    for (const bx of B) { ctx.fillStyle = '#1b1b1b'; ctx.fillRect(bx - 4.6, -16, 9.2, 32); ctx.fillStyle = '#fff'; ctx.fillRect(bx - 3, -16, 6, 32); }
    ctx.restore();
    ctx.lineWidth = 1.8; ctx.strokeStyle = '#1b1b1b'; ctx.beginPath(); ctx.ellipse(0, 0, 25, 13.5, 0, 0, 7); ctx.stroke();
    // 胸鰭
    ctx.save(); ctx.translate(4, 4); ctx.rotate(stiff ? 0.2 : Math.sin(time * 18) * 0.4); ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(-3, 3, 6, 3.2, 0.6, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    // 眼睛、嘴巴
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(17, -3, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(stiff ? 17 : 18, -3, stiff ? 1 : 2.2, 0, 7); ctx.fill();
    if (stiff) { ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(15, -5); ctx.lineTo(19, -1); ctx.moveTo(19, -5); ctx.lineTo(15, -1); ctx.stroke(); }
    ctx.strokeStyle = '#4a1d08'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(22, 3, 2.4, 0.2, 2.2); ctx.stroke();
    if (model) { ctx.strokeStyle = '#d7d2c4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, -60); ctx.stroke(); }
    ctx.restore();
    if (crown) text('👑', sx(x), sy(y - len * 0.42), { size: Math.max(14, len * cam.s * 0.5) });
  }
  /** 大魚（石斑魚）：open 0–1 嘴巴張多大。 */
  function grouper(x, y, face, open = 0, night = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(face, 1);
    const body = night > 0.5 ? '#3c4a5a' : '#7a6a48', spot = night > 0.5 ? '#2a3442' : '#5a4c30';
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-100, -26 + Math.sin(time * 6) * 4); ctx.lineTo(-100, 26 + Math.sin(time * 6) * 4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-40, -30); ctx.quadraticCurveTo(0, -58, 40, -30); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 76, 36, 0, 0, 7); ctx.fill();
    ctx.fillStyle = spot; for (const [a, b] of [[-40, -10], [-20, 12], [0, -14], [20, 8], [-52, 8], [36, -16]]) { ctx.beginPath(); ctx.arc(a, b, 5, 0, 7); ctx.fill(); }
    // 嘴巴
    ctx.fillStyle = '#2a0f14'; ctx.beginPath(); ctx.moveTo(78, 2); ctx.lineTo(54, 4 - 20 * open); ctx.lineTo(54, 8 + 20 * open); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(46, -12, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(48, -12, 4, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** 蝴蝶魚：黃色、圓圓扁扁、眼睛上有黑帶、尖尖的嘴。 */
  function butterfly(x, y, face, scared = false, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(face * k, k);
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-28, -9 + Math.sin(time * 16) * 2); ctx.lineTo(-28, 9 + Math.sin(time * 16) * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 17, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e8a21a'; ctx.lineWidth = 1.2; for (let k = -10; k <= 10; k += 5) { ctx.beginPath(); ctx.moveTo(k, -15); ctx.lineTo(k + 6, 15); ctx.stroke(); }
    ctx.fillStyle = '#111'; ctx.fillRect(8, -16, 5, 32);
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.moveTo(18, -3); ctx.lineTo(29, 0); ctx.lineTo(18, 3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(11, -4, 2.6, 0, 7); ctx.fill();
    ctx.restore();
    if (scared) label('💦', x - face * 18, y - 22, { size: 14 });
  }
  function plankton(x, y) {
    if (narrow) { ctx.save(); ctx.translate(x, y); ctx.scale(1.4, 1.4); ctx.translate(-x, -y); plankton2(x, y); ctx.restore(); return; }
    plankton2(x, y);
  }
  function plankton2(x, y) {
    ctx.fillStyle = 'rgba(190,255,230,.25)'; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8fff0'; ctx.beginPath(); ctx.ellipse(x, y, 5, 3.5, 0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d8fff0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 4, y - 2); ctx.lineTo(x + 10, y - 7); ctx.moveTo(x + 4, y - 1); ctx.lineTo(x + 11, y - 2); ctx.stroke();
  }
  function ring(d, color, dash = [10, 8], w = 2.5) {
    const q = 1 - d; ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.ellipse(M.AX, M.AY, M.RX * q, M.RY * q, 0, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]);
  }

  // ---------- 玩法一：海葵裡的家 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const VIS = () => (narrow ? 1.6 : 1.4); // 魚畫得比碰撞範圍大一點，小螢幕也看得清楚
  const fishLen = () => { const id = lvNow().id; return VIS() * (id === 'dance' || id === 'hide' ? 36 : id === 'night' ? 54 : 44 + 10 * clamp(cg.s.size / 100, 0, 1) + (cg.stage === 'win' && id === 'mom' ? 6 * cg.grow : 0)); };
  function resetPlay() {
    Object.assign(cg, { s: M.start(cg.lv, (Math.random() * 1e9) >>> 0), stage: 'ready', result: null, target: null, endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, slow: 0, stingT: 0, grow: 0 });
    cg.keys = { x: 0, y: 0 }; parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetPlay(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startPlay(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetPlay();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null;
    tone('sine', 300, 700, 0.3, 0.1); bubbles(cg.s.x, cg.s.y, 5); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetPlay(); startPlay(); }
  function demo() { if (cg.stage === 'play') return; resetPlay(); startPlay(true); }
  function finish(r) {
    const s = cg.s, lv = lvNow(); cg.endT = 0; cg.fresh = null; cg.target = null;
    if (r === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s, cg.lv);
      confetti(s.x, s.y - 30); ding(); setTimeout(ding, 260);
      floatText(lv.id === 'mom' ? T('變成媽媽了！', 'You are Mum!') : lv.id === 'night' ? T('天亮了！', 'Sunrise!') : T('過關！', 'Cleared!'), s.x, s.y - 60, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-reefpair-stars', best); }
        if (lv.id === 'dance') unlock('cloak');
        if (lv.id === 'mom') unlock('mom');
        if (lv.id === 'night') unlock('night');
      }
    } else {
      cg.stage = 'fail'; cg.result = r; if (!cg.demo) cg.fails++;
      if (r === 'sting') { zap(true); sparks(s.x, s.y, 18); if (!reduce) shake = 0.4; floatText(T('被螫麻了！', 'Zapped!'), s.x, s.y - 40, true); }
      else if (r === 'eaten') { gulp(); bubbles(s.x, s.y, 14); if (!reduce) shake = 0.5; floatText(T('咕嚕！', 'Gulp!'), s.x, s.y - 50, true); }
      else if (r === 'bald') { buzz(); floatText(T('海葵縮起來了…', 'The anemone shrank…'), 0, 60, true); }
      else { tone('sine', 400, 120, 0.8, 0.14); floatText(T('喘不過氣…', 'Gasping…'), 0, 40, true); }
      if (!cg.demo) unlock('sting');
    }
    renderPanel();
  }
  function handleEvents(ev) {
    const s = cg.s, P = s.pred;
    for (const e of ev) {
      if (e === 'bump') { zap(true); sparks(s.x, s.y, 14); if (!reduce) shake = 0.25; floatText(T('太快了！好痛！', 'Too fast! Ouch!'), s.x, s.y - 40); }
      else if (e === 'sting') { if (cg.stingT <= 0) { zap(false); sparks(s.x + rnd(-14, 14), s.y + rnd(-10, 10), 3); cg.stingT = 0.22; } }
      else if (e === 'cloak') { ding(); for (let i = 0; i < 16; i++) puff(s.x + rnd(-30, 30), s.y + rnd(-20, 20), rnd(-20, 20), rnd(-40, -10), 'glow', rnd(4, 8), rnd(0.6, 1.2)); floatText(T('🛡️ 隱形斗篷完成！', '🛡️ Cloak complete!'), s.x, s.y - 50, true); }
      else if (e === 'warn') { whoosh(); }
      else if (e === 'strike') { tone('sawtooth', 120, 60, 0.4, 0.08); }
      else if (e === 'dodge') { zap(true); sparks(P.x + P.side * -60, P.y, 12); cg.slow = 0.6; floatText(T('大魚被螫到：哎喲！', 'The big fish: OUCH!'), P.x, P.y - 50); floatText(T(`躲過了 ${s.dodges} 次`, `Dodged ${s.dodges}`), s.x, s.y + 70); }
      else if (e === 'chase') { pop(700, 0.14); setTimeout(() => pop(500, 0.1), 80); floatText(T('走開！', 'Shoo!'), s.x, s.y - 40); vib(25); }
      else if (e === 'nibble') { if (Math.random() < 0.5) { burst('bandpass', 1800, 1200, 0.05, 0.05, 0, 3); const f = s.flies.find((q) => q.phase === 'eat'); if (f) puff(f.x, f.y, rnd(-20, 20), rnd(-20, 0), 'bit', 2.5, 0.8, '255,190,220'); } }
      else if (e === 'eat') { bubble(); pop(900, 0.08); floatText('+', s.x, s.y - 30); }
    }
  }
  function stepPlay(dt) {
    stepParts(dt); cg.stingT -= dt;
    if (cg.stage === 'play') {
      if (cg.slow > 0) { cg.slow -= dt; dt *= 0.35; }
      let input = null;
      if (cg.demo || cg.auto) input = M.autopilot(cg.s, cg.lv);
      else if (cg.keys.x || cg.keys.y) input = { kx: cg.keys.x, ky: cg.keys.y };
      else if (cg.target) input = { tx: clamp(cg.target.x, view.x0 + 25, view.x1 - 25), ty: Math.max(view.y0 + 25, cg.target.y) };
      cg.acc += dt;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        M.step(cg.s, input, DT, cg.lv);
        if (cg.s.ev.length) handleEvents(cg.s.ev);
        if (cg.s.res) { finish(cg.s.res); break; }
      }
      if (cg.stage === 'play' && Math.random() < dt * (cg.s.v > 60 ? 6 : 1.5)) puff(cg.s.x - cg.s.face * 18, cg.s.y, 0, -20, 'bubble', rnd(1.5, 3.5), rnd(0.8, 1.4));
    } else if (cg.stage === 'win' || cg.stage === 'fail') {
      cg.endT += dt; cg.grow = Math.min(1, cg.grow + dt * 0.8);
      if (cg.stage === 'fail' && cg.result === 'sting') cg.s.y -= 10 * dt;
    }
    updatePlay();
  }
  function drawPlay() {
    const lv = lvNow(), s = cg.s, night = lv.night ? 1 : 0, P = s.pred, len = fishLen();
    sea(night);
    // 提示線：做斗篷的時候畫黃色（尖端），做好了畫綠色（躲這裡）
    if (cg.stage !== 'fail') {
      if (s.cloak < 100) { ring(0.02, 'rgba(255,214,90,.9)'); ring(M.TIP, 'rgba(255,214,90,.55)', [4, 8], 1.5); }
      if (s.cloak >= 100 || P.phase === 'warn' || P.phase === 'strike') ring(M.HIDE, P.phase === 'warn' || P.phase === 'strike' ? `rgba(110,255,150,${0.6 + 0.4 * Math.sin(time * 12)})` : 'rgba(110,255,150,.6)', [10, 8], P.phase === 'warn' ? 4 : 2.5);
    }
    const health = s.health / 100, closed = cg.stage === 'fail' && cg.result === 'o2' ? Math.min(1, cg.endT) : night ? clamp((40 - s.o2) / 40, 0, 0.6) : 0;
    const flash = cg.stingT > 0.1 ? { x: s.x, y: s.y } : null;
    anemone(M.AX, M.AY, 1, { health: cg.stage === 'fail' && cg.result === 'bald' ? Math.max(0, 0.3 - cg.endT * 0.3) : health, night, flash, front: -1, closed });
    // 家族
    const fam = lv.id === 'guard' ? [[60, 160, 56, -1, false], [-58, 168, 26, 1, false]] : lv.id === 'mom' ? [[50, 168, cg.stage === 'win' ? 26 + 18 * cg.grow : 28, -1, false], [-46, 172, 22, 1, false]] : lv.id === 'night' ? [[-50, 165, 42, 1, false]] : [];
    for (const [fx, fy, fl, fc] of fam) clown(fx + Math.sin(time * 1.3 + fx) * 8, fy - 12 + Math.cos(time * 1.7 + fx) * 3, fl * VIS() * 0.85, fc * (Math.sin(time * 0.4 + fx) > 0 ? 1 : -1));
    // 蝴蝶魚、浮游生物
    for (const f of s.flies) butterfly(f.x, f.y + Math.sin(time * 5 + f.x) * 2, f.phase === 'flee' ? f.side : Math.sign(f.tx - f.x) || 1, f.phase === 'flee', VIS() * 0.95);
    for (const f of s.food) plankton(f.x, f.y);
    // 小丑魚
    const gone = cg.stage === 'fail' && cg.result === 'eaten' && cg.endT > 0.25;
    if (!gone) clown(s.x, s.y, len, s.face, { cloak: s.cloak / 100, stiff: cg.stage === 'fail' && cg.result === 'sting', crown: (lv.id === 'mom' && cg.stage === 'win') || lv.id === 'night' });
    // 前面的觸手（讓魚看起來躲在裡面）
    anemone(M.AX, M.AY, 1, { health: cg.stage === 'fail' && cg.result === 'bald' ? Math.max(0, 0.3 - cg.endT * 0.3) : health, night, flash, front: 1, closed });
    // 大魚
    if (P.phase !== 'off') {
      const open = P.phase === 'strike' ? Math.min(1, P.t / 0.25) : cg.stage === 'fail' && cg.result === 'eaten' ? Math.max(0, 1 - cg.endT * 4) : 0;
      const face = P.phase === 'leave' ? P.side : -P.side;
      grouper(P.x + (P.phase === 'strike' || cg.result === 'eaten' ? -face * 50 : 0), P.y, face, open, night);
      if (P.phase === 'warn') { const k = 0.5 + 0.5 * Math.sin(time * 14); label('❗', P.x, P.y - 70, { size: 30 + 6 * k }); label(T('大魚來了！快躲！', 'Big fish! Hide!'), P.side < 0 ? P.x + 140 : P.x - 140, P.y - 70, { size: 15, color: '#ffd6c6' }); }
    }
    drawParts();
    if (night && cg.stage !== 'fail') { // 夜裡在觸手間游動：畫水流
      if (s.inside > 0.05 && s.v > 35) for (let k = 0; k < 3; k++) { const a = time * 3 + k * 2; ctx.strokeStyle = 'rgba(150,230,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, 30 + k * 10 + (a % 1) * 10, a, a + 1); ctx.stroke(); }
    }
    // 衝太快：速度線
    if (cg.stage === 'play' && s.v > M.FAST && s.cloak < 100) { ctx.strokeStyle = 'rgba(255,120,90,.8)'; ctx.lineWidth = 2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(s.x - s.face * 30, s.y + k * 7); ctx.lineTo(s.x - s.face * (50 + rnd(10)), s.y + k * 7); ctx.stroke(); } label(T('太快！', 'Too fast!'), s.x, s.y - 30, { size: 13, color: '#ffb4a0' }); }
    // 提示文字
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); text(T('👆 按一下開始，拖著小丑魚游', '👆 Tap to start, then drag the clownfish'), cw / 2, ch * 0.42, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    if (cg.stage === 'play' && s.cloak < 100 && s.t < 6 && !cg.demo) label(T('輕輕碰觸手尖端', 'Gently touch the tips'), M.AX, M.AY - M.RY - 22, { size: 13, color: '#ffe08a' });
    if (cg.target && cg.stage === 'play' && !cg.demo) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cg.target.x, cg.target.y, 10, 0, 7); ctx.stroke(); }
    hud();
  }
  function bar(x, y, w, h, frac, col, back = '#0b1626') { ctx.fillStyle = back; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(frac, 0, 1), h); }
  function hud() {
    screen();
    const lv = lvNow(), s = cg.s, rows = [];
    rows.push(['🛡️', T('斗篷', 'Cloak'), s.cloak / 100, s.cloak >= 100 ? '#7df0ff' : '#4fb8d8', s.cloak >= 100 ? 'OK' : `${Math.floor(s.cloak)}`]);
    rows.push(['😣', T('痛痛', 'Ouch'), s.pain / 100, s.pain > 60 ? '#ff5a4a' : '#ff9a6a', `${Math.round(s.pain)}`]);
    if (lv.id === 'hide') rows.push(['🐟', T('躲過', 'Dodged'), s.dodges / lv.need, '#9fe3b4', `${s.dodges}/${lv.need}`]);
    if (lv.fly) rows.push(['🌺', T('海葵', 'Anemone'), s.health / 100, s.health < 40 ? '#ff6b8a' : '#ed9fba', `${Math.round(s.health)}`]);
    if (lv.id === 'guard') rows.push(['🦋', T('趕走', 'Chased'), s.chased / lv.need, '#ffd94d', `${s.chased}/${lv.need}`]);
    if (lv.id === 'mom') rows.push(['🦐', T('長大', 'Grow'), s.size / 100, '#9fe3b4', `${Math.round(s.size)}`]);
    if (lv.night) { rows.push(['🫧', T('氧氣', 'Oxygen'), s.o2 / 100, s.o2 < 30 ? '#ff6b5a' : '#94dfe1', `${Math.round(s.o2)}`]); rows.push(['🌅', T('天亮', 'Dawn'), s.t / lv.night, '#ffc46b', `${Math.max(0, Math.ceil(lv.night - s.t))}s`]); }
    const rh = narrow ? 19 : 22, w = narrow ? 126 : lang ? 214 : 196, x0 = 8, y0 = 8, h = rows.length * rh + 8;
    ctx.fillStyle = 'rgba(4,14,30,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 10); ctx.fill();
    ctx.textBaseline = 'middle';
    const bx = x0 + (narrow ? 24 : lang ? 88 : 70), bw = w - (bx - x0) - (narrow ? 36 : 42);
    rows.forEach(([ico, name, frac, col, val], k) => {
      const y = y0 + 4 + k * rh + rh / 2;
      ctx.font = `${narrow ? 12 : 14}px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(ico, x0 + 5, y);
      if (!narrow) { ctx.font = `700 12.5px ${FONT}`; ctx.fillStyle = '#dbe8f3'; ctx.fillText(name, x0 + 25, y); }
      bar(bx, y - 4, bw, 8, frac, col);
      ctx.font = `800 ${narrow ? 11 : 12.5}px ${FONT}`; ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.fillText(val, x0 + w - 6, y);
    });
    // 關卡名稱：在資訊框和聲音按鈕中間
    const lt = `${LEVEL_TEXT[lv.id].ico} ${T(`第 ${cg.lv + 1} 關`, `Level ${cg.lv + 1}`)}${narrow ? '' : `：${L(LEVEL_TEXT[lv.id].name)}`}`;
    ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`; const tw = ctx.measureText(lt).width, cx = clamp((x0 + w + cw - 56) / 2, x0 + w + 8 + tw / 2, cw - 56 - tw / 2);
    text(lt, cx, 24, { size: narrow ? 13 : 15 });
    if (cg.demo) text(T('👀 隊長示範中', '👀 Captain demo'), cx, 44, { size: 12, color: '#ffd9a8' });
    else text(T(`第 ${cg.tries} 次`, `Try ${cg.tries}`), cx, 44, { size: 12, color: '#ffd9a8' });
    world();
  }

  // ---------- 玩法二：條紋偵探 ----------
  let GX = 230; // 我的海葵在右邊（窄螢幕往中間一點）
  function guardStart() { Object.assign(dt2, { stage: 'guard', i: 0, x: -470, t: 0, judged: null, score: 0, wait: 0, flee: 0 }); }
  function judge(act) {
    if (dt2.stage !== 'guard' || dt2.judged || dt2.i >= M.GUARD.length) return;
    ac(); const g = M.GUARD[dt2.i], ok = M.guardAnswer(g) === act;
    dt2.judged = { act, ok }; dt2.wait = 1.3; if (ok) dt2.score++;
    if (ok) { ding(); floatText(act === 'chase' ? T('✔ 3 條，是搶地盤的！', '✔ 3 bars: a rival!') : T('✔ 不是同類，放行', '✔ Not my kind: pass'), dt2.x, -40); }
    else { buzz(); vib(40); floatText(act === 'chase' ? T(`✘ 只有 ${g.bars} 條，冤枉牠了`, `✘ Only ${g.bars}: wrongly chased`) : T('✘ 3 條！地盤被搶了', '✘ 3 bars! It took your spot'), dt2.x, -40); }
    renderPanel();
  }
  function nextIntruder() {
    dt2.i++; dt2.judged = null; dt2.x = -470; dt2.t = 0;
    if (dt2.i >= M.GUARD.length) {
      if (dt2.score >= M.GUARD_PASS) { detDone.guard = true; save('kidsci-reefpair-detective', detDone); cg.fresh = null; unlock('bars'); ding(); setTimeout(ding, 200); confetti(GX, -40); }
      else buzz();
    }
    renderPanel();
  }
  function toSort() { Object.assign(dt2, { stage: 'sort', si: 0, counted: [], picked: null, wrong: null }); pop(600, 0.1); renderPanel(); }
  function pickSort(a) {
    if (dt2.stage !== 'sort' || dt2.picked) return;
    ac(); const c = M.SORT[dt2.si], ok = M.sortAnswer(c.spines) === a;
    if (ok) { dt2.picked = a; dt2.wrong = null; ding(); } else { dt2.wrong = a; buzz(); }
    renderPanel();
  }
  function nextSort() {
    if (!dt2.picked) return;
    dt2.si++; dt2.picked = null; dt2.wrong = null; dt2.counted = [];
    if (dt2.si >= M.SORT.length) { dt2.stage = 'quiz'; dt2.q = 0; dt2.qPicked = null; dt2.qWrong = null; detDone.sort = true; save('kidsci-reefpair-detective', detDone); ding(); }
    pop(600, 0.08); renderPanel();
  }
  function answer(i) {
    if (dt2.stage !== 'quiz' || dt2.qPicked === QUIZ[dt2.q].ok) return;
    ac(); if (i === QUIZ[dt2.q].ok) { dt2.qPicked = i; dt2.qWrong = null; ding(); } else { dt2.qWrong = i; buzz(); }
    renderPanel();
  }
  function nextQuestion() {
    if (dt2.qPicked !== QUIZ[dt2.q].ok) return;
    dt2.q++; dt2.qPicked = null; dt2.qWrong = null;
    if (dt2.q >= QUIZ.length) { dt2.stage = 'done'; detDone.quiz = true; save('kidsci-reefpair-detective', detDone); cg.fresh = null; unlock('warn'); ding(); confetti(0, -60); }
    pop(600, 0.08); renderPanel();
  }
  function resetDet() { guardStart(); parts.length = 0; renderPanel(); }
  function stepDet(dt) {
    stepParts(dt);
    if (dt2.stage === 'guard' && dt2.i < M.GUARD.length) {
      if (!dt2.judged) {
        dt2.t += dt; dt2.x = -470 + (GX - 110 + 470) * Math.min(1, dt2.t / M.SWIM_T);
        if (dt2.t >= M.SWIM_T) judge('pass');
      } else { dt2.wait -= dt; if (dt2.judged.act === 'chase') dt2.x -= 380 * dt; else if (dt2.judged.ok) dt2.x += 40 * dt; if (dt2.wait <= 0) nextIntruder(); }
    }
    updateDet();
  }
  /** 條紋偵探的大魚卡：背鰭的硬棘（spines 根），counted 是已經數過的。 */
  function spinePos(n) { const out = []; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = -128 + u * 200, base = -89 * Math.sqrt(1 - (x / 165) ** 2) + 8; out.push({ x, y: base, tip: base - 46 - Math.sin(u * Math.PI) * 12 }); } return out; }
  function drawDet() {
    GX = narrow ? 175 : 230;
    sea(0);
    if (dt2.stage === 'guard') {
      anemone(GX, M.FLOOR, 0.75, { front: -1 });
      clown(GX + Math.sin(time * 1.4) * 14, M.FLOOR - 40 + Math.cos(time * 1.8) * 4, 46, -1);
      anemone(GX, M.FLOOR, 0.75, { front: 1 });
      label(T('我的家', 'My home'), GX, M.FLOOR - 120, { size: 13, color: '#fff3d6' });
      if (dt2.i < M.GUARD.length) {
        const g = M.GUARD[dt2.i], y = -30 + Math.sin(time * 2) * 6, len = narrow ? 120 : 104;
        const face = dt2.judged && dt2.judged.act === 'chase' ? -1 : 1;
        clown(dt2.x, y, len, face, { bars: g.bars, body: g.kind === 'frenatus' ? '#d8401c' : '#ff7a1a', model: g.kind === 'model' });
        label(L(KIND[g.kind]), dt2.x, y + len * 0.42, { size: 13, color: '#e6f2ff' });
        if (dt2.judged) label(dt2.judged.ok ? '✔' : '✘', dt2.x, y - len * 0.6, { size: 30, color: dt2.judged.ok ? '#7dffa6' : '#ff7a62' });
        // 我的魚看到 3 條：生氣
        if (!dt2.judged && dt2.t > 1.2) label('❓', GX - 30, M.FLOOR - 82, { size: 20 });
      }
    } else if (dt2.stage === 'sort') {
      const c = M.SORT[Math.min(dt2.si, M.SORT.length - 1)], sp = spinePos(c.spines);
      clown(0, 0, 330, 1, { bars: 3 });
      // 背鰭的硬棘（畫在魚上面）
      ctx.fillStyle = '#ff9d4d'; ctx.beginPath(); ctx.moveTo(sp[0].x - 14, sp[0].y + 10); for (const p of sp) ctx.lineTo(p.x, p.tip + 6); ctx.lineTo(sp[sp.length - 1].x + 16, sp[sp.length - 1].y + 10); ctx.fill();
      sp.forEach((p, k) => {
        const on = dt2.counted.includes(k);
        ctx.strokeStyle = on ? '#ffd34d' : '#1b1b1b'; ctx.lineWidth = on ? 6 : 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y + 6); ctx.lineTo(p.x, p.tip); ctx.stroke();
        if (on && !narrow) label(String(dt2.counted.indexOf(k) + 1), p.x, p.tip - 14, { size: 14, color: '#ffd34d' });
      });
      label(T('👆 點一下畫面，數一根背鰭的刺', '👆 Tap the picture to count one back-fin spine'), 0, 130, { size: narrow ? 13 : 15, color: '#fff3d6' });
      label(T(`數到 ${dt2.counted.length} 根`, `Counted ${dt2.counted.length}`), 0, 158, { size: 18, color: '#ffd34d' });
    } else {
      const q = dt2.stage === 'quiz' ? dt2.q : 2;
      if (q === 0) {
        anemone(-190, M.FLOOR, 0.8, { front: -1 }); clown(-190, M.FLOOR - 42, 40, 1); anemone(-190, M.FLOOR, 0.8, { front: 1 });
        anemone(190, M.FLOOR, 0.8, { front: -1, bulb: true }); clown(190, M.FLOOR - 42, 40, -1, { bars: 1, body: '#d8401c' }); anemone(190, M.FLOOR, 0.8, { front: 1, bulb: true });
        ctx.strokeStyle = 'rgba(220,240,255,.35)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const y = -40 + i * 22, x = ((time * 160 + i * 70) % 260) - 330; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40, y); ctx.stroke(); }
        label(T('公主海葵＋公子小丑', 'Magnificent + ocellaris'), -190, M.FLOOR - 140, { size: 13 }); label(T('奶嘴海葵＋？', 'Bubble-tip + ?'), 190, M.FLOOR - 140, { size: 13 });
      } else if (q === 1) {
        screen(); ctx.fillStyle = 'rgba(2,8,24,.55)'; ctx.fillRect(0, 0, cw, ch); world();
        anemone(0, M.FLOOR, 0.9, { front: -1, night: 1 }); anemone(0, M.FLOOR, 0.9, { front: 1, night: 1 });
        for (let k = 0; k < 14; k++) { ctx.fillStyle = '#ff9d4d'; ctx.beginPath(); ctx.arc(150 + (k % 5) * 9, M.FLOOR - 8 - Math.floor(k / 5) * 8, 4, 0, 7); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,240,170,.18)'; ctx.beginPath(); ctx.moveTo(-260, -240); ctx.lineTo(-120, M.FLOOR); ctx.lineTo(260, M.FLOOR); ctx.lineTo(-200, -240); ctx.fill();
        label('💡', -230, -235, { size: 30 }); label(T('卵', 'Eggs'), 168, M.FLOOR - 40, { size: 13 });
      } else {
        anemone(0, M.FLOOR, 0.95, { front: -1, bleach: dt2.stage === 'done' ? 0 : 0.6 }); clown(20, M.FLOOR - 50, 46, -1); anemone(0, M.FLOOR, 0.95, { front: 1, bleach: dt2.stage === 'done' ? 0 : 0.6 });
        label('🌡️', -250, -170, { size: 34 });
        if (dt2.stage === 'done') { label('🏅', 0, -150, { size: 40 }); }
      }
    }
    drawParts();
  }

  // ---------- 版面 ----------
  function playTalk() {
    const lv = lvNow(), s = cg.s, P = s.pred;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？先在尖端<b>慢慢碰</b>、做好斗篷，大魚來就<b>躲進去</b>，平常出來<b>趕蝴蝶魚</b>。<b>換你試試看！</b>', 'See? <b>Touch the tips slowly</b> to build the cloak, <b>hide</b> when the big fish comes, and come out to <b>chase butterflyfish</b>. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'sting' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>慢慢</b>游、在尖端輕輕碰，危險的時候躲進觸手。', 'Watch the Captain: swim <b>slowly</b>, brush the tips gently, and hide among the tentacles when there is danger.');
    if (P.phase === 'warn' || P.phase === 'strike') return s.inside >= M.HIDE ? T('<b>躲好了！</b>大魚咬不到你，牠反而會被螫。', '<b>Well hidden!</b> The big fish cannot get you, and it will get stung instead.') : T('<b>大魚來了！快躲進綠色虛線裡！</b>', '<b>Big fish! Get inside the green dashes!</b>');
    if (s.pain > 55) return T('<b>好痛！</b>先退到外面，痛痛會慢慢好。', '<b>Ouch!</b> Back out for a moment and the pain fades.');
    if (s.cloak < 100) {
      if (s.v > M.FAST && s.inside > 0) return T('<b>太快了！</b>用衝的會被螫，<b>慢慢</b>游。', '<b>Too fast!</b> Dashing in gets you stung. Swim <b>slowly</b>.');
      if (s.inside >= M.TIP) return T('斗篷還沒做好，太裡面會被螫！退到<b>尖端</b>。', 'Your cloak is not ready, and deep inside you get stung! Back out to the <b>tips</b>.');
      if (s.inside > 0) return T(`很好，<b>慢慢碰</b>……斗篷 ${Math.floor(s.cloak)}%`, `Good, <b>gently</b>… cloak ${Math.floor(s.cloak)}%`);
      return T('游到觸手<b>尖端</b>（黃色虛線），手指<b>慢慢</b>拖，讓小丑魚輕輕碰。', 'Swim to the tentacle <b>tips</b> (yellow dashes). Drag <b>slowly</b> so the fish touches them gently.');
    }
    if (lv.id === 'dance') return s.inside >= M.HIDE ? T(`躲好了，再等一下……`, 'Hidden, hold on…') : T('斗篷做好了！<b>躲進綠色虛線裡面</b>。', 'Cloak ready! <b>Hide inside the green dashes</b>.');
    if (lv.night) return s.o2 < 35 ? T('<b>氧氣快不夠了！</b>在觸手裡<b>游來游去</b>！', '<b>Oxygen is running low!</b> <b>Swim back and forth</b> among the tentacles!') : T('在觸手之間<b>游來游去</b>，幫海葵搧水送氧氣。', '<b>Swim back and forth</b> among the tentacles to fan oxygen to the anemone.');
    const eating = s.flies.some((f) => f.phase === 'eat');
    if (eating) return T('<b>蝴蝶魚在吃海葵！</b>游過去碰牠，把牠趕走！', '<b>A butterflyfish is eating the anemone!</b> Swim at it and chase it off!');
    if (lv.id === 'mom') return T('吃<b>浮游生物</b>（發光的小點）長大，長成最大的就會變成媽媽！', 'Eat the <b>plankton</b> (glowing dots) to grow. The biggest becomes Mum!');
    if (lv.id === 'hide') return T('斗篷做好了，在海葵旁邊等大魚，看到「！」就躲。', 'Cloak ready. Wait near the anemone and hide when you see “!”.');
    return T('保護海葵：蝴蝶魚來了就趕走，大魚來了就躲。', 'Guard the anemone: chase off butterflyfish, hide from big fish.');
  }
  function detTalk() {
    if (dt2.stage === 'guard') {
      if (dt2.i >= M.GUARD.length) return dt2.score >= M.GUARD_PASS ? T(`<b>守住地盤了！</b>答對 ${dt2.score} / ${M.GUARD.length}。2024 年的實驗：公子小丑最常攻擊 <b>3 條白紋</b>的假魚，好像會「數」條紋，認出跟自己一樣、會來搶海葵的同類。`, `<b>Home defended!</b> ${dt2.score} / ${M.GUARD.length} right. In the 2024 experiment, ocellaris clownfish attacked model fish with <b>three bars</b> the most, as if they “count” bars to spot their own kind, who would compete for the anemone.`) : T(`答對 ${dt2.score} / ${M.GUARD.length}，要 ${M.GUARD_PASS} 隻以上。記得：<b>3 條白紋</b>才是來搶家的同類！`, `${dt2.score} / ${M.GUARD.length} right; you need ${M.GUARD_PASS}. Remember: <b>three bars</b> means a rival of your own kind!`);
      if (dt2.judged) return dt2.judged.ok ? T('答對了！', 'Right!') : T(`這隻有 <b>${M.GUARD[dt2.i].bars} 條</b>白紋喔。`, `This one has <b>${M.GUARD[dt2.i].bars}</b> white bars.`);
      return T('你是公子小丑（<b>3 條白紋</b>）。數一數游來的魚有幾條白紋：<b>3 條</b>是來搶家的同類，<b>點牠</b>或按「趕走」；其他的放行。', 'You are an ocellaris clownfish (<b>three white bars</b>). Count the bars on each visitor: <b>three</b> means a rival of your kind, so <b>tap it</b> or press “Chase”. Let the others pass.');
    }
    if (dt2.stage === 'sort') {
      const c = M.SORT[dt2.si];
      if (dt2.picked) return dt2.picked === 'unsure' ? T('對！10 根兩種都有可能，這時候說「<b>還不確定</b>」才是好偵探。還要看別的特徵。', 'Right! Both kinds can have 10, so a good detective says “<b>not sure yet</b>” and checks other features.') : T(`對！${c.spines} 根只有${L(SP[dt2.picked])}會有。`, `Right! Only the ${L(SP[dt2.picked])} has ${c.spines}.`);
      if (dt2.wrong) return T('再數一次背鰭的刺。<b>公子小丑 10–11 根、真小丑 9–10 根</b>。', 'Count the back-fin spines again. <b>Ocellaris 10–11, percula 9–10</b>.');
      return dt2.si === 0 ? T('公子小丑和<b>真小丑</b>都有 3 條白紋、都是橘色！只看條紋分不出來。數數<b>背鰭的刺</b>：公子小丑 10–11 根，真小丑 9–10 根。', 'The ocellaris and the <b>percula</b> both have three white bars and are both orange! Bars alone cannot tell them apart. Count the <b>back-fin spines</b>: ocellaris 10–11, percula 9–10.') : T('下一隻：數數背鰭的刺。', 'Next fish: count the spines.');
    }
    if (dt2.stage === 'quiz') { const Q = QUIZ[dt2.q]; if (dt2.qPicked === Q.ok) return L(Q.why[Q.ok]); if (dt2.qWrong !== null) return L(Q.why[dt2.qWrong]); return dt2.q === 0 ? T('<b>你數得真好！</b>最後是「房東與房客」：看圖，答答看。', '<b>Great counting!</b> Last part, “landlords and tenants”: look at the picture and answer.') : T('看圖，答答看。', 'Look at the picture and answer.'); }
    return T('<b>你是珊瑚礁偵探了！</b>小丑魚和海葵互相幫忙，可是海水變熱、夜裡的燈光，都在威脅牠們。', '<b>You are a reef detective!</b> Clownfish and anemones help each other, but warming water and lights at night threaten them both.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('海底紀錄卡', 'Reef record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.date || '—'}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'home' ? cg.stage === 'play' || cg.stage === 'ready' : dt2.stage === 'guard' || dt2.stage === 'sort'; $('.lab')?.classList.toggle('free', !playing); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'home') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐠 ${T('開始游！', 'Start swimming!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<p class="drag">👆 ${T('在畫面上<b>按住拖</b>，小丑魚會游向你的手指。手指離魚<b>越遠，游得越快</b>。', '<b>Press and drag</b> on the picture and the clownfish swims to your finger. The <b>further</b> your finger, the <b>faster</b> it swims.')}</p>
          <p class="keys">${T('鍵盤：方向鍵或 WASD 慢慢游', 'Keyboard: arrow keys or WASD to swim slowly')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : LEVEL_TEXT[lv.id].ico}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('過關了！', 'Level cleared!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ 痛痛沒超過 40（最高 ${Math.round(cg.s.maxPain)}）　★ ${L(BONUS[lv.id])}`, `★ Clear it　★ Ouch never above 40 (top ${Math.round(cg.s.maxPain)})　★ ${L(BONUS[lv.id])}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：條紋偵探 →', 'Next: stripe detective →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startPlay());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('detect'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      playKey = ''; updatePlay();
    } else {
      const st = dt2.stage, Q = QUIZ[Math.min(dt2.q, QUIZ.length - 1)];
      const gDone = dt2.i >= M.GUARD.length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'guard' && !gDone ? `<div class="pad two"><button class="cta" id="chase" type="button" ${dt2.judged ? 'disabled' : ''}>🚫 ${T('趕走', 'Chase')}</button><button class="cta pass" id="pass" type="button" ${dt2.judged ? 'disabled' : ''}>👋 ${T('放行', 'Let pass')}</button></div>
          <div class="score"><span>${T(`第 ${Math.min(dt2.i + 1, M.GUARD.length)} / ${M.GUARD.length} 隻`, `Visitor ${Math.min(dt2.i + 1, M.GUARD.length)} / ${M.GUARD.length}`)}</span><b>✔ ${dt2.score}</b></div>` : ''}
        ${st === 'guard' && gDone ? (dt2.score >= M.GUARD_PASS ? `<div class="badge"><span class="big">🔢</span><b>${T('數條紋守門員', 'Bar-counting guard')}</b><span>${dt2.score} / ${M.GUARD.length}</span></div><button class="cta next" id="tosort" type="button">${T('下一步：3 條白紋就一定同一種？ →', 'Next: do three bars mean one species? →')}</button>` : `<button class="cta" id="regard" type="button">🔁 ${T('再守一次', 'Guard again')}</button>`) : ''}
        ${st === 'sort' ? `<div class="pad three">${['O', 'P', 'unsure'].map((a) => `<button type="button" data-sp="${a}" class="${dt2.picked === a ? 'right' : dt2.wrong === a ? 'wrong' : ''}" ${dt2.picked ? 'disabled' : ''}>${a === 'unsure' ? '🤔 ' : '🐠 '}${L(SP[a])}<small>${a === 'O' ? T('10–11 根', '10–11') : a === 'P' ? T('9–10 根', '9–10') : T('兩種都可能', 'could be either')}</small></button>`).join('')}</div>
          <div class="score"><span>${T(`第 ${dt2.si + 1} / ${M.SORT.length} 隻`, `Fish ${dt2.si + 1} / ${M.SORT.length}`)}</span><b>${T(`數到 ${dt2.counted.length} 根`, `${dt2.counted.length} counted`)}</b></div>
          ${dt2.picked ? `<button class="cta next" id="nextsort" type="button">${dt2.si < M.SORT.length - 1 ? T('下一隻 →', 'Next fish →') : T('完成！ →', 'Done! →')}</button>` : ''}` : ''}
        ${st === 'quiz' ? `<fieldset class="quiz"><legend><i>${dt2.q + 1}</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-ans="${i}" class="${dt2.qPicked === i ? 'right' : dt2.qWrong === i ? 'wrong' : ''}" ${dt2.qPicked === Q.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${dt2.qPicked === Q.ok ? `<button class="cta next" id="nextq" type="button">${dt2.q < QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🏅</span><b>${T('珊瑚礁偵探', 'Reef detective')}</b><span>${T('三關都完成了！', 'All three done!')}</span></div><button class="ghost" id="detagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${detDone.guard ? 'done' : ''}">${T('數白紋守地盤（答對 6 隻以上）', 'Guard by counting bars (6 or more right)')}<em>${st === 'guard' ? dt2.score : detDone.guard ? '✔' : 0} / ${M.GUARD.length}</em></li>
          <li class="${detDone.sort ? 'done' : ''}">${T('數背鰭的刺，分出公子小丑和真小丑', 'Count back-fin spines: ocellaris or percula?')}<em>${st === 'sort' ? dt2.si : detDone.sort ? M.SORT.length : 0} / ${M.SORT.length}</em></li>
          <li class="${detDone.quiz ? 'done' : ''}">${T('房東與房客：答對三題', 'Landlords and tenants: three questions')}<em>${st === 'quiz' ? dt2.q : detDone.quiz ? QUIZ.length : 0} / ${QUIZ.length}</em></li>
        </ul>
        ${dexHtml()}`;
      $('#chase')?.addEventListener('click', () => judge('chase'));
      $('#pass')?.addEventListener('click', () => judge('pass'));
      $('#regard')?.addEventListener('click', resetDet);
      $('#tosort')?.addEventListener('click', toSort);
      $('#nextsort')?.addEventListener('click', nextSort);
      $('#nextq')?.addEventListener('click', nextQuestion);
      $('#detagain')?.addEventListener('click', resetDet);
      panel.querySelectorAll('[data-sp]').forEach((b) => { b.onclick = () => pickSort(b.dataset.sp); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      detKey = ''; updateDet();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  let playKey = '', detKey = '';
  function updatePlay() {
    if (tab !== 'home' || !$('#talk')) return;
    const s = cg.s, talk = playTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === playKey) return; playKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`珊瑚礁上的海葵和小丑魚。${L(LEVEL_TEXT[lvNow().id].name)}：斗篷 ${Math.floor(s.cloak)}、痛痛 ${Math.round(s.pain)}。`, `An anemone and a clownfish on the reef. ${L(LEVEL_TEXT[lvNow().id].name)}: cloak ${Math.floor(s.cloak)}, ouch ${Math.round(s.pain)}.`));
  }
  function updateDet() {
    if (tab !== 'detect' || !$('#talk')) return;
    const talk = detTalk(), key = `${talk}|${dt2.stage}|${lang}`;
    if (key === detKey) return; detKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', dt2.stage === 'guard' && dt2.i < M.GUARD.length ? T(`一隻有 ${M.GUARD[dt2.i].bars} 條白紋的${L(KIND[M.GUARD[dt2.i].kind])}游過來。`, `A ${L(KIND[M.GUARD[dt2.i].kind])} with ${M.GUARD[dt2.i].bars} white bars swims up.`) : dt2.stage === 'sort' ? T(`一隻有 3 條白紋的小丑魚，背鰭有 ${M.SORT[dt2.si].spines} 根刺。`, `A three-barred clownfish whose back fin has ${M.SORT[dt2.si].spines} spines.`) : T('海葵和小丑魚', 'Anemones and clownfish'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetPlay();
    tab = next; $('#float').replaceChildren(); parts.length = 0; cg.target = null;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'home' ? 'none' : 'manipulation';
    if (tab === 'detect' && dt2.stage === 'guard' && dt2.i >= M.GUARD.length) guardStart();
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function detTap(px, py) {
    const p = toWorld(px, py);
    if (dt2.stage === 'guard' && !dt2.judged && dt2.i < M.GUARD.length) {
      if (Math.abs(p.x - dt2.x) < 80 && Math.abs(p.y - -30) < 70) judge('chase');
    } else if (dt2.stage === 'sort' && !dt2.picked) {
      const n = M.SORT[dt2.si].spines;
      if (dt2.counted.length < n) { ac(); dt2.counted.push(dt2.counted.length); pop(500 + dt2.counted.length * 60, 0.1); renderPanel(); }
    }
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('海洋中的毒堡壘', 'A stinging fortress in the sea')}</p>
          <h1>${T('小丑魚的<em>隱形斗篷</em>', 'The clownfish’s <em>invisible cloak</em>')}</h1>
          <p class="sub">${T('海葵的觸手會螫死小魚，小丑魚卻住在裡面！牠要先跳一支「適應之舞」，穿上黏液做的隱形斗篷。當一隻小丑魚試試看！', 'Anemone tentacles can sting a small fish to death, yet clownfish live inside them! First the fish does an “acclimation dance” and puts on an invisible cloak made of mucus. Be a clownfish and try it!')}</p>
          <p class="safety" role="note">⚠️ ${T('真的海葵有毒，有些也會螫人。到海邊或水族館<b>不要用手摸</b>海葵和珊瑚，也不要把小丑魚和海葵帶回家。', 'Real anemones are venomous and some can sting people. At the beach or an aquarium, <b>do not touch</b> anemones or corals, and never take clownfish or anemones home.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="home" aria-selected="${tab === 'home'}"><span class="n">1</span><span class="t">🐠 ${T('海葵裡的家', 'Home in the anemone')}<small>${T('做斗篷、躲大魚、當保鑣', 'Cloak up, hide, guard')}</small></span></button>
          <button type="button" role="tab" data-tab="detect" aria-selected="${tab === 'detect'}"><span class="n">2</span><span class="t">🔢 ${T('條紋偵探', 'Stripe detective')}<small>${T('數白紋、數背鰭的刺', 'Count bars and spines')}</small></span></button>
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
          <h2>${T('小丑魚和海葵的三個祕密', 'Three secrets of clownfish and anemones')}</h2>
          <div class="steps">
            <article><div class="ico">🛡️</div><h3>${T('毒堡壘和隱形斗篷', 'Stinging fortress, invisible cloak')}</h3><p>${T('海葵的觸手布滿<b>刺絲胞</b>，像小魚叉一樣射出毒液。小丑魚會先試探、輕輕碰觸手，身上的<b>黏液</b>就像隱形斗篷。2025 年的研究發現，刺絲胞會偵測黏液裡的<b>唾液酸</b>，小丑魚的黏液裡很少。', 'Anemone tentacles are packed with <b>stinging cells</b> that fire venom like tiny harpoons. A clownfish first tests them with gentle touches, and its <b>mucus</b> works like an invisible cloak. A 2025 study found that stinging cells sense <b>sialic acid</b> in mucus, and clownfish mucus has very little.')}</p></article>
            <article><div class="ico">🤝</div><h3>${T('互相幫忙的房租', 'Rent paid in help')}</h3><p>${T('海葵給小丑魚一個<b>安全的家</b>；小丑魚當<b>保鑣</b>趕走吃海葵的蝴蝶魚，吃剩的食物和便便當<b>肥料</b>，晚上還在觸手間游動、<b>搧水</b>。這叫<b>互利共生</b>。', 'The anemone gives the clownfish a <b>safe home</b>. The clownfish is a <b>bodyguard</b> against anemone-eating butterflyfish, its leftovers and poo become <b>fertiliser</b>, and at night it swims among the tentacles <b>fanning water</b>. This is called <b>mutualism</b>.')}</p></article>
            <article><div class="ico">🔢</div><h3>${T('數條紋和家族', 'Counting bars, family rules')}</h3><p>${T('2024 年的實驗：公子小丑最常攻擊 <b>3 條白紋</b>、跟自己一樣的假魚。小丑魚的家族裡<b>最大的是媽媽</b>，媽媽不見了，爸爸會<b>變成媽媽</b>。', 'A 2024 experiment: ocellaris clownfish attacked model fish with <b>three bars</b>, like themselves, the most. In a clownfish family the <b>biggest is the mother</b>, and if she disappears the father <b>turns into the mother</b>.')}</p></article>
          </div>
          <p class="more">${T('不同的小丑魚住不同的海葵：公子小丑住公主海葵或地毯海葵，番茄小丑住奶嘴海葵。海水變熱讓海葵白化，小丑魚的卵就變少；夜裡海邊的燈光，也會讓小丑魚的卵孵不出來。', 'Different clownfish live in different anemones: ocellaris clownfish in magnificent or giant carpet anemones, tomato clownfish in bubble-tip anemones. Warming seas bleach anemones and their clownfish lay fewer eggs, and lights by the sea at night can stop clownfish eggs from hatching.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：海葵的毒堡壘、小丑魚的適應之舞和隱形斗篷、專屬的配對、小丑魚付的房租、會數條紋的小丑魚，還有海水變熱和光害。', 'This experiment game goes with this episode of Science Good Listen: the anemone’s stinging fortress, the clownfish’s acclimation dance and invisible cloak, special pairings, the rent clownfish pay, bar-counting clownfish, and the threats of warming seas and light pollution.')}</p>
            <div class="links"><a class="link-btn" href="${EP}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${ISLE}">🐋 ${T('深海島', 'Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); playKey = ''; detKey = '';
    canvas.style.touchAction = tab === 'home' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.onpointerdown = (e) => {
      const [px, py] = pos(e);
      if (tab === 'home') {
        if (cg.stage === 'ready') { startPlay(); }
        if (cg.stage === 'play' && !cg.demo) { ac(); cg.target = toWorld(px, py); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else detTap(px, py);
    };
    canvas.onpointermove = (e) => { if (tab === 'home' && cg.target && cg.stage === 'play') { const [px, py] = pos(e); cg.target = toWorld(px, py); } };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.target = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：方向鍵或 WASD 游；空白鍵或 Enter 開始
  const KEYS = { ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0], ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1] };
  const held = new Set();
  function keyVec() { let x = 0, y = 0; for (const k of held) { x += KEYS[k][0]; y += KEYS[k][1]; } cg.keys = { x: clamp(x, -1, 1), y: clamp(y, -1, 1) }; }
  window.addEventListener('keydown', (e) => {
    if (tab !== 'home' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (cg.stage === 'play' && !cg.demo && KEYS[e.key]) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], input')) return;
      held.add(e.key); keyVec(); e.preventDefault();
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startPlay(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (KEYS[e.key]) { held.delete(e.key); keyVec(); } });
  window.addEventListener('blur', () => { held.clear(); keyVec(); cg.target = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt); fit(); world();
      if (tab === 'home') { stepPlay(dt); drawPlay(); } else { stepDet(dt); drawDet(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetPlay(); }
  guardStart();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__reefpair = { cg, dt2, M, startPlay, retry, demo, selectLevel, setTab, judge, toSort, pickSort, nextSort, answer, nextQuestion, resetDet, QUIZ, play(i) { if (i !== undefined) cg.lv = i; resetPlay(); cg.auto = true; startPlay(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; }, get cam() { return cam; }, toWorld };
})();
