'use strict';
// 鯨鯊偵探：在鯨鯊游走前拍下牠的「身分證」，轉一轉對上資料庫（水下快拍），再把牠出現過的地方連起來（旅行地圖）。規則和數字來自 spotid-model.js。
(() => {
  const C = window.CONFIG, M = window.SpotidModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'dive';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    one: { ico: '🦈', name: ['第一隻鯨鯊', 'Your first whale shark'], short: ['一隻', 'One shark'] },
    many: { ico: '🫧', name: ['一大群一起來', 'A whole crowd'], short: ['一大群', 'A crowd'] },
    murky: { ico: '🌫️', name: ['混濁的水', 'Murky water'], short: ['混水', 'Murky'] },
    anne: { ico: '🛰️', name: ['真實事件：安妮出發那天', 'True story: the day Anne set off'], short: ['安妮', 'Anne'] },
  };
  const READY = {
    one: ['科學家需要鯨鯊的「<b>身分證照</b>」：牠<b>左邊、鰓的後面、胸鰭上方</b>那一塊斑點。<b>按住畫面</b>移動取景框，框框變<b>綠色</b>就<b>放開</b>拍下來！', 'Scientists need a whale shark’s <b>ID photo</b>: the patch of spots on its <b>left side, behind the gills and above the fin</b>. <b>Hold the screen</b> to move the viewfinder and <b>let go</b> to take the shot when it turns <b>green</b>!'],
    many: ['好多鯨鯊一起來吃浮游生物！這次要認出 <b>2 隻不一樣的</b>。別的潛水客吐的<b>氣泡</b>會擋住鏡頭喔。', 'Lots of whale sharks have come to feed on plankton! This time, identify <b>2 different sharks</b>. Watch out for other divers’ <b>bubbles</b> getting in the way.'],
    murky: ['這裡浮游生物超多，<b>水很混</b>。鯨鯊離遠一點就糊掉了，要等牠<b>游近</b>再拍。聽說還有一隻<b>從來沒被拍過</b>的……', 'There is so much plankton here that the <b>water is murky</b>. A shark that is a little far away looks blurry, so wait until it <b>comes close</b>. And someone says there is one that has <b>never been photographed</b>…'],
    anne: ['<b>真實事件！</b>2011 年 9 月 16 日，巴拿馬科伊巴島，科學家看到<b>三隻母鯨鯊</b>一起游。牠們會<b>斜斜地</b>往上、往下游。三隻都要認出來！', '<b>True story!</b> On 16 September 2011 at Coiba Island in Panama, scientists saw <b>three female whale sharks</b> swimming together. They swim <b>up and down at a slant</b>. Identify all three!'],
  };
  const SNAP = {
    ok: ['清楚！', 'Sharp!'],
    empty: ['只拍到<b>一片海水</b>！先把取景框移到鯨鯊身上。', 'Just <b>empty sea</b>! Move the viewfinder onto a whale shark first.', '只有海水', 'Just water'],
    head: ['拍到<b>大嘴巴</b>了！嘴巴每一隻都長得差不多，身分證在<b>鰓的後面</b>。', 'You got its <b>giant mouth</b>! Every mouth looks much the same. The ID patch is <b>behind the gills</b>.', '大嘴巴！', 'Big mouth!'],
    tail: ['拍到<b>身體後面和尾巴</b>了！往前一點，<b>鰓的後面、胸鰭上方</b>才是身分證。', 'You got the <b>back end and the tail</b>! Go further forward: the ID patch is <b>behind the gills, above the fin</b>.', '是尾巴！', 'A tail!'],
    fin: ['拍到<b>胸鰭</b>了！身分證在胸鰭的<b>上面</b>一點。', 'You got the <b>fin</b>! The ID patch is a little <b>above</b> it.', '是胸鰭！', 'A fin!'],
    back: ['拍到<b>背</b>了！往下一點，在胸鰭的上方。', 'You got its <b>back</b>! Go a little lower, just above the fin.', '是背！', 'Its back!'],
    right: ['這是牠的<b>右邊</b>！左右兩邊的斑點不一樣，我們的資料庫存的是<b>左邊</b>。等牠<b>往左游</b>再拍。', 'That is its <b>right side</b>! The two sides have different spots, and our database keeps the <b>left</b>. Wait until it swims <b>to the left</b>.', '右邊不算！', 'Wrong side!'],
    bubble: ['<b>氣泡擋住了！</b>等氣泡飄過去再拍。', '<b>Bubbles in the way!</b> Wait for them to float past.', '全是氣泡！', 'Bubbles!'],
    shake: ['<b>手晃了，糊掉了！</b>對準以後，停一下下再放開。', '<b>Shaky hands, it is blurred!</b> Once you are lined up, hold still for a moment before letting go.', '手晃了！', 'Shaky!'],
    far: ['<b>太遠了！</b>斑點小小的看不清楚。等牠<b>游近</b>、變大一點再拍。', '<b>Too far!</b> The spots are too small to see. Wait until it <b>swims closer</b> and looks bigger.', '太遠了！', 'Too far!'],
    murky: ['<b>水太混了！</b>浮游生物把斑點蓋住了。等牠<b>再近一點</b>。', '<b>The water is too murky!</b> The plankton hides the spots. Wait until it is <b>even closer</b>.', '看不清！', 'Too murky!'],
    aim: ['差一點！把身分證放在取景框的<b>正中間</b>。', 'Nearly! Put the ID patch right in the <b>middle</b> of the viewfinder.', '偏了！', 'Off-centre!'],
    again: ['這隻<b>剛剛認過了</b>，找<b>另一隻</b>！', 'You <b>already identified</b> this one. Find <b>another</b>!', '認過了！', 'Seen it!'],
  };
  const SNAP_ICO = { ok: '✅', empty: '🌊', head: '👄', tail: '🐟', fin: '🪽', back: '⬆️', right: '➡️', bubble: '🫧', shake: '〰️', far: '🔭', murky: '🌫️', aim: '🎯', again: '🔁' };
  const FAIL = {
    air: ['<b>咕嚕咕嚕……氧氣用完了！</b>潛水客一定要回到水面上。', '<b>Glug glug… out of air!</b> A diver must head back to the surface.'],
    card: ['<b>記憶卡滿了！</b>拍了一堆海水、尾巴和氣泡，就是沒有一張能用。', '<b>The memory card is full!</b> Lots of sea, tails and bubbles, but not one useful photo.'],
    dup: ['<b>重複登記了！</b>牠其實是資料庫裡的老朋友。同一隻登記兩次，科學家會以為鯨鯊比真的還多。', '<b>Registered twice!</b> It was an old friend already in the database. If the same shark is counted twice, scientists think there are more sharks than there really are.'],
  };
  const FIX = {
    air: ['改進：牠<b>往左游、游近</b>的時候就拍，不要一直等；比對時選一隻<b>直接轉</b>。', 'Fix: shoot as soon as it swims <b>left and close</b>, and do not wait around. When matching, pick one and <b>turn straight away</b>.'],
    card: ['改進：取景框變<b>綠色</b>才放開。', 'Fix: only let go when the viewfinder turns <b>green</b>.'],
    dup: ['改進：三隻候選都<b>轉一圈</b>試過，全部對不上，才是新面孔。', 'Fix: <b>turn all three</b> suggestions all the way round. Only if none fit is it a newcomer.'],
  };
  const WIN = {
    one: ['<b>認出來了！</b>一張清楚的照片，就是一筆鯨鯊紀錄。真的科學家就是這樣，一張一張把鯨鯊認出來。', '<b>Identified!</b> One clear photo makes one whale shark record. Real scientists identify whale sharks just like this, photo by photo.'],
    many: ['<b>兩隻都認出來了！</b>一大群鯨鯊裡也找得到每一隻，因為每一隻的斑點都不一樣。', '<b>Both identified!</b> You can pick out each one even in a crowd, because every shark has different spots.'],
    murky: ['<b>混水也難不倒你！</b>你還幫資料庫登記了一隻新鯨鯊。全世界的潛水客就是這樣，讓資料庫一隻一隻長大。', '<b>Murky water could not stop you!</b> You even added a new whale shark to the database. That is how divers around the world grow the database, one shark at a time.'],
    anne: [`<b>三隻都認出來了，其中一隻就是安妮！</b>那天科學家幫牠裝上衛星追蹤器，${M.ANNE_DAYS} 天後牠在馬里亞納海溝附近，一共游了大約 ${M.ANNE_KM.toLocaleString('zh-TW')} 公里。`, `<b>All three identified, and one of them is Anne!</b> That day scientists fitted her with a satellite tag. ${M.ANNE_DAYS} days later she was near the Mariana Trench, having swum about ${M.ANNE_KM.toLocaleString('en-US')} km.`],
  };
  const REC = {
    astro: { ico: '🔭', tag: ['2005', '2005'], name: ['借用天文學', 'Borrowed from astronomy'], text: ['2005 年，科學家借用天文學家比對星星位置的方法，讓電腦比對鯨鯊的斑點。測試的時候，同一隻鯨鯊的照片九成以上都配對成功。', 'In 2005 scientists borrowed a method astronomers use to compare star positions and let a computer compare whale shark spots. In tests it matched photos of the same shark more than nine times out of ten.'], how: ['過第 1 關', 'Clear level 1'] },
    code: { ico: '📏', tag: ['寧格魯礁', 'Ningaloo'], name: ['保持 3 公尺', 'Keep 3 metres away'], text: ['在澳洲寧格魯礁和鯨鯊一起游泳，要離牠的頭和身體至少 3 公尺、離尾巴 4 公尺，不能摸牠，也不能用閃光燈拍照。', 'When swimming with whale sharks at Ningaloo Reef in Australia, you must stay at least 3 m from the head and body and 4 m from the tail, never touch them and never use flash photography.'], how: ['過第 2 關', 'Clear level 2'] },
    left: { ico: '⬅️', tag: ['Sharkbook', 'Sharkbook'], name: ['新編號看左邊', 'New IDs need the left'], text: ['鯨鯊資料庫 Sharkbook 只用左邊的照片開新的編號；右邊的照片只能幫忙對上已經認識的鯨鯊，因為左右兩邊的斑點不一樣。', 'The Sharkbook whale shark database only gives a new number to a left-side photo. A right-side photo can only help match a shark it already knows, because the two sides have different spots.'], how: ['過第 3 關', 'Clear level 3'] },
    anne: { ico: '🛰️', tag: ['2011/9/16', '16 Sep 2011'], name: ['安妮出發', 'Anne sets off'], text: [`2011 年 9 月 16 日，巴拿馬科伊巴島有三隻母鯨鯊一起游。7 公尺長的安妮裝上衛星追蹤器，${M.ANNE_DAYS} 天游了大約 ${M.ANNE_KM.toLocaleString('zh-TW')} 公里，是紀錄到最遠的鯨鯊旅行。`, `On 16 September 2011 three female whale sharks were swimming together at Coiba Island, Panama. Anne, 7 m long, was fitted with a satellite tag and swam about ${M.ANNE_KM.toLocaleString('en-US')} km in ${M.ANNE_DAYS} days, the longest whale shark journey ever recorded.`], how: ['過第 4 關', 'Clear level 4'] },
    oblique: { ico: '📐', tag: ['30°', '30°'], name: ['斜著拍會認錯', 'Slanted photos fool it'], text: ['2005 年的研究發現，電腦沒認出來的照片，大多是斜著拍、偏了 30 度以上，斑點被壓扁了。所以潛水客要游到鯨鯊的正旁邊拍。', 'The 2005 study found that most photos the computer missed were taken at a slant of more than 30 degrees, which squashes the spots. That is why divers swim right alongside the shark to take the photo.'], how: ['失敗一次', 'Fail once'] },
  };
  const NEWNAMES = [['波波', 'Bubbles'], ['小宇', 'Cosmo'], ['糖糖', 'Sugar']];
  const TRIP_FACTS = {
    ws1: ['同一隻鯨鯊會在不同國家的海裡被拍到，所以保護鯨鯊要好幾個國家一起合作。', 'The same whale shark is photographed in the seas of different countries, so protecting whale sharks takes many countries working together.'],
    ws4: ['鯨鯊會在固定的季節，回到浮游生物特別多的海域「聚餐」，潛水客就是在那裡拍到牠們。', 'In certain seasons whale sharks return to seas rich in plankton to feast, and that is where divers photograph them.'],
    ws5: [`這條路線是照一隻真的鯨鯊「安妮」畫的：2011 年科學家在巴拿馬幫牠裝上衛星追蹤器，${M.ANNE_DAYS} 天後牠游到馬里亞納海溝附近，實際游的路大約 ${M.ANNE_KM.toLocaleString('zh-TW')} 公里，是目前紀錄到最遠的鯨鯊旅行。`, `This route follows a real whale shark called Anne: scientists in Panama fitted her with a satellite tag in 2011, and ${M.ANNE_DAYS} days later she was near the Mariana Trench. Her actual path was about ${M.ANNE_KM.toLocaleString('en-US')} km, the longest whale shark journey recorded so far.`],
  };

  // ---------- 狀態 ----------
  let best = load('kidsci-spotid-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let cleared = load('kidsci-spotid-levels', []); cleared = Array.isArray(cleared) ? cleared.filter((i) => Number.isInteger(i) && M.LEVELS[i]) : [];
  let records = load('kidsci-spotid-records', []); records = Array.isArray(records) ? records.filter((k) => REC[k]) : [];
  let newName = load('kidsci-spotid-newname', null); if (!(newName in NEWNAMES)) newName = null;
  let anne = load('kidsci-spotid-anne', false) === true;
  let trips = load('kidsci-spotid-journeys', []); trips = Array.isArray(trips) ? trips.filter((id) => M.journey(id)) : [];
  const db = () => [...M.DATABASE, ...(newName === null ? [] : ['ws7']), ...(anne ? ['ws8'] : [])];
  const nameOf = (id) => (id === 'ws7' ? (newName === null ? ['新面孔', 'Newcomer'] : NEWNAMES[newName]) : M.shark(id).name);
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  const fresh0 = () => ({ stage: 'ready', t: 0, air: 1, shots: 0, done: [], qs: [], times: [], fx: 0, fy: 0, hist: [], cool: 0, flash: 0, snapReq: false, toMatch: 0, last: null, photos: [], cand: null, cands: [], photo: [], truth: null, rot: 0, angle: 0, hold: 0, best: null, spinTo: null, moved: false, matchT: 0, tried: [], result: null, demo: false, auto: false, endT: 0, note: '', noteT: 0, stars: null, preview: null, demoT: 0, gone: 0, tmpName: false });
  const dv = { lv: 0, tries: 1, fails: 0, fresh: null, showRec: null, ...fresh0() };
  const hints = {};
  const jr = { id: 'ws1', next: 0, anim: null, note: '', fresh: false, wrong: 0 };
  const ptr = { down: false, id: null };
  const keys = { x: 0, y: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); dv.fresh = id; save('kidsci-spotid-records', records);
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
  // 水下的小聲音：快門、氣泡、警告
  function shutter() { burst('highpass', 5200, 2600, 0.05, 0.22); tone('square', 1900, 1200, 0.04, 0.05, 0.05); burst('bandpass', 1400, 900, 0.06, 0.12, 0.07, 2); }
  function blub(n = 3) { for (let i = 0; i < n; i++) tone('sine', 300 + rnd(300), 900 + rnd(500), 0.09, 0.05, i * 0.07 + rnd(0.03)); }
  function buzz() { tone('square', 220, 150, 0.18, 0.1); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  const VIEW = { shoot: { x0: -262, x1: 262, y0: -200, y1: 200 }, match: { x0: -230, x1: 230, y0: -212, y1: 216 }, matchM: { x0: -230, x1: 230, y0: -300, y1: 216 }, map: { x0: -292, x1: 292, y0: -168, y1: 168 } };
  const viewKey = () => (tab === 'map' ? 'map' : dv.stage === 'match' || dv.stage === 'name' ? (cw && cw < 640 ? 'matchM' : 'match') : 'shoot');   // 手機上比對台往下挪，讓出左上角的氧氣表
  const view = { ...VIEW.shoot };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[viewKey()]); fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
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
  function sea(top = '#2389c9', bottom = '#0c3a70') {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }

  // ---------- 粒子：彩帶、火花、氣泡 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 70 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'bub') { p.vy -= 60 * dt; p.vx = Math.sin(time * 5 + p.rot) * 18; }
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'bub') { ctx.strokeStyle = `rgba(230,248,255,${0.8 * Math.min(1, a * 2)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.28, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,236,150,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y, n = 60) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(60, 220); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
  }
  function bubbles(x, y, n = 20, spread = 30) { for (let i = 0; i < n; i++) puff(x + rnd(-spread, spread), y + rnd(-10, 10), 0, rnd(-90, -30), 'bub', rnd(2.5, 8), rnd(1.2, 2.4)); }

  // ---------- 畫鯨鯊 ----------
  // 每一隻身上其他地方的斑點和右邊的斑點：用名字當種子，固定不變
  const decor = {};
  function decorOf(id) {
    if (decor[id]) return decor[id];
    const r = M.rng(id.charCodeAt(2) * 977 + 13), body = [], right = [];
    for (let i = 0; i < 70; i++) { const x = rnd01(r, -112, 118), y = rnd01(r, -30, 22); if (Math.hypot(x - M.PATCH.x * M.BODY, y - M.PATCH.y * M.BODY) < M.PATCH.r * M.BODY + 4) continue; if (inBody(x, y)) body.push({ x, y, r: rnd01(r, 1.4, 2.8) }); }
    for (let i = 0; i < 17; i++) right.push({ x: rnd01(r, -0.9, 0.9), y: rnd01(r, -0.9, 0.9), r: rnd01(r, 0.04, 0.1) });
    return (decor[id] = { body, right });
  }
  function rnd01(r, a, b) { return a + r() * (b - a); }
  function inBody(x, y) { const top = x > 60 ? -26 - (x - 60) * 0.1 : x > -20 ? -31 : -31 + (-20 - x) * 0.25, bot = x > 60 ? 26 - (x - 60) * 0.2 : 24 - Math.max(0, -x - 20) * 0.2; return y > top + 3 && y < bot - 3; }
  function sharkPath(wig) {
    // 身體：頭在 +x（右邊），往左是尾巴
    const tw = (x) => (x < -90 ? wig * (-x - 90) * 0.35 : 0);
    ctx.beginPath();
    ctx.moveTo(126, 2);
    ctx.bezierCurveTo(126, -14, 112, -26, 88, -30);
    ctx.bezierCurveTo(60, -34, 10, -33, -24, -30);
    ctx.bezierCurveTo(-60, -26, -88, -14, -110, -7 + tw(-110));
    ctx.lineTo(-150, -54 + tw(-150));
    ctx.quadraticCurveTo(-140, -24 + tw(-140), -132, -2 + tw(-132));
    ctx.lineTo(-146, 26 + tw(-146));
    ctx.quadraticCurveTo(-126, 14 + tw(-126), -110, 7 + tw(-110));
    ctx.bezierCurveTo(-80, 16, -40, 26, 10, 29);
    ctx.bezierCurveTo(60, 31, 108, 26, 122, 12);
    ctx.closePath();
  }
  function drawShark(ps, id, alpha, showPatch) {
    const B = M.BODY, P = M.PATCH, d = decorOf(id), wig = reduce ? 0 : Math.sin(time * 3.2 + id.charCodeAt(2)) * 0.5;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.translate(ps.x, ps.y); ctx.rotate(ps.a); ctx.scale(ps.dir * ps.s, ps.s);
    // 背鰭、腹鰭（在身體後面）
    ctx.fillStyle = '#31506d';
    ctx.beginPath(); ctx.moveTo(-6, -30); ctx.quadraticCurveTo(-30, -52, -40, -68); ctx.lineTo(-48, -64); ctx.quadraticCurveTo(-50, -44, -54, -27); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-90, -14); ctx.lineTo(-104, -30); ctx.lineTo(-108, -10); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-50, 22); ctx.lineTo(-66, 38); ctx.lineTo(-72, 18); ctx.fill();
    // 身體：背深、肚子淺
    const g = ctx.createLinearGradient(0, -34, 0, 30);
    g.addColorStop(0, '#2f4f6e'); g.addColorStop(0.55, '#466d8f'); g.addColorStop(0.78, '#9fb7c7'); g.addColorStop(1, '#dfe9ee');
    ctx.fillStyle = g; sharkPath(wig); ctx.fill();
    ctx.save(); sharkPath(wig); ctx.clip();
    // 淡淡的直條紋和背上的稜線
    ctx.strokeStyle = 'rgba(220,236,246,.22)'; ctx.lineWidth = 1.6;
    for (let x = 64; x > -110; x -= 15) { ctx.beginPath(); ctx.moveTo(x, -34); ctx.lineTo(x - 3, 14); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(220,236,246,.28)'; ctx.lineWidth = 2;
    for (const k of [-20, -10]) { ctx.beginPath(); ctx.moveTo(96, k - 6); ctx.bezierCurveTo(40, k - 2, -40, k + 2, -110, k * 0.3); ctx.stroke(); }
    // 身上的白斑點
    ctx.fillStyle = 'rgba(240,248,252,.9)';
    for (const p of d.body) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    // 身分證區域：左邊是資料庫的圖樣；右邊（往右游的時候看到的那一面）是另一套斑點
    const pr = P.r * B, pcx = P.x * B, pcy = P.y * B;
    const pat = ps.dir < 0 ? M.shark(id).spots : d.right;
    for (const p of pat) { ctx.beginPath(); ctx.arc(pcx + (ps.dir < 0 ? -p.x : p.x) * pr, pcy + p.y * pr, Math.max(1.3, p.r * pr * 1.25), 0, 7); ctx.fill(); }   // 鏡像之後，左邊的斑點在畫面上和資料庫同一個方向
    ctx.restore();
    // 鰓裂、嘴巴、眼睛
    ctx.strokeStyle = 'rgba(20,36,54,.75)'; ctx.lineWidth = 1.8;
    for (let k = 0; k < 5; k++) { const x = 72 + k * 6; ctx.beginPath(); ctx.moveTo(x, -16 + k); ctx.quadraticCurveTo(x - 3, 0, x, 14 - k * 0.5); ctx.stroke(); }
    ctx.strokeStyle = '#132638'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(126, 3); ctx.quadraticCurveTo(122, 8, 108, 8); ctx.stroke();
    ctx.fillStyle = '#0d1b28'; ctx.beginPath(); ctx.arc(110, -4, 2.6, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(110.8, -4.8, 0.9, 0, 7); ctx.fill();
    // 胸鰭（在身體前面）
    ctx.fillStyle = '#3a5c7c';
    ctx.beginPath(); ctx.moveTo(66, 14); ctx.quadraticCurveTo(52, 44, 30, 62); ctx.lineTo(24, 58); ctx.quadraticCurveTo(34, 36, 40, 18); ctx.closePath(); ctx.fill();
    // 提示：身分證區域
    if (showPatch) {
      const k = 0.55 + 0.45 * Math.sin(time * 5);
      ctx.setLineDash([5, 4]); ctx.strokeStyle = `rgba(255,224,110,${k})`; ctx.lineWidth = 2.2 / ps.s;
      ctx.beginPath(); ctx.arc(pcx, pcy, pr + 3, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // ---------- 玩法一：水下快拍 ----------
  const lvNow = () => M.level(dv.lv);
  const F = M.FRAME;
  const PLANK = Array.from({ length: 120 }, () => ({ x: rnd(-300, 300), y: rnd(-220, 220), r: rnd(0.8, 2.4), v: rnd(4, 14), w: rnd(6.28) }));
  const FISH = Array.from({ length: 14 }, (_, i) => ({ dx: (i % 5) * 13 + rnd(-4, 4), dy: Math.floor(i / 5) * 9 + rnd(-3, 3) }));
  function resetDive() {
    const lv = lvNow();
    Object.assign(dv, fresh0(), { air: lv.oxygen, shots: lv.shots });
    ptr.down = false; parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || dv.stage === 'shoot' || dv.stage === 'match' || dv.stage === 'name' || !M.LEVELS[i]) return;
    ac(); dv.lv = i; dv.tries = 1; dv.showRec = null; resetDive(); pop(560, 0.1); renderPanel();
  }
  function startDive(demo = false) {
    if (dv.stage === 'shoot' || dv.stage === 'match' || dv.stage === 'name') return;
    ac(); resetDive();
    dv.demo = !!demo; dv.stage = 'shoot'; dv.showRec = null; dv.fresh = null;
    blub(5); bubbles(0, 190, 26, 120);
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (busy()) return; dv.tries++; startDive(); }
  function demo() { if (busy()) return; startDive(true); }
  const busy = () => dv.stage === 'shoot' || dv.stage === 'match' || dv.stage === 'name';
  function setFrame(x, y) {
    const v = VIEW.shoot;
    dv.fx = clamp(x, v.x0 + F * 0.4, v.x1 - F * 0.4); dv.fy = clamp(y, v.y0 + F * 0.4, v.y1 - F * 0.4);
    dv.hist.push({ t: time, x: dv.fx, y: dv.fy }); while (dv.hist.length > 12) dv.hist.shift();
  }
  function frameSpeed() {
    const h = dv.hist.filter((p) => time - p.t < 0.12);
    if (h.length < 2) return 0;
    const a = h[0], b = h[h.length - 1], dt = Math.max(0.03, b.t - a.t);
    return Math.hypot(b.x - a.x, b.y - a.y) / dt;
  }
  function snap() {
    if (dv.stage !== 'shoot' || dv.cool > 0 || dv.shots <= 0 || dv.toMatch > 0) return;
    ac(); dv.snapReq = true;
  }
  /** 在畫面畫好、取景框還沒畫上去之前呼叫：評分、把框框裡的畫面存成照片 */
  function takeShot() {
    dv.snapReq = false;
    const lv = lvNow(), g = M.grade(lv, dv.t, dv.fx, dv.fy, frameSpeed(), dv.done);
    dv.shots--; dv.cool = M.COOLDOWN; dv.flash = 1; shutter();
    let img = '';
    try {
      const c = document.createElement('canvas'); c.width = c.height = 150;
      { const c2 = c.getContext('2d'); c2.fillStyle = lvNow().murk > 0.4 ? '#1d6a72' : '#1f6fa8'; c2.fillRect(0, 0, 150, 150); }   // 框框跑出畫面外的部分是海水色
      const k = cam.s * dpr, x0 = (sx(dv.fx - F)) * dpr, y0 = (sy(dv.fy - F)) * dpr;
      c.getContext('2d').drawImage(canvas, x0, y0, 2 * F * k, 2 * F * k, 0, 0, 150, 150);
      img = c.toDataURL('image/jpeg', 0.82);
    } catch { /* 拍不到也沒關係 */ }
    dv.last = { ...g, img }; dv.photos.push({ reason: g.reason, img, q: g.q });
    if (g.ok) {
      dv.qs.push(g.q); dv.toMatch = 0.75; ding(); floatText(T('清楚！', 'Sharp!'), dv.fx, dv.fy - F - 20);
      for (let i = 0; i < 14; i++) { const a = rnd(6.28), v = rnd(60, 160); puff(dv.fx, dv.fy, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.6)); }
      dv.note = '';
    } else {
      floatText(L([SNAP[g.reason][2], SNAP[g.reason][3]]), dv.fx, dv.fy - F - 20); buzz();
      dv.note = 'snap'; dv.noteT = 5;
      if (!dv.demo) hints[dv.lv] = true;
      if (dv.shots <= 0) setTimeout(() => { if (dv.stage === 'shoot' && dv.shots <= 0 && dv.toMatch <= 0) finish('card'); }, 700);
    }
    renderPanel();
  }
  function enterMatch() {
    const g = dv.last, photo = M.photo(g.id, { rot: g.rot, drop: g.drop });
    const cands = M.rankCandidates(photo, db());
    for (let i = cands.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cands[i], cands[j]] = [cands[j], cands[i]]; }
    Object.assign(dv, { stage: 'match', truth: g.id, photo, cands, cand: null, angle: 0, hold: 0, best: null, spinTo: null, moved: false, matchT: 0, tried: [], note: '', demoT: 0 });
    ptr.down = false; pop(700, 0.08); renderPanel();
  }
  function pick(id) {
    if (dv.stage !== 'match' || !dv.cands.includes(id)) return; ac();
    dv.cand = id; dv.note = ''; dv.best = M.bestAngle(dv.photo, id); dv.hold = 0;
    if (!dv.tried.includes(id)) dv.tried.push(id);
    pop(500, 0.08); renderPanel();
  }
  function turn(d) { if (dv.stage !== 'match') return; dv.angle = wrap(dv.angle + d); dv.spinTo = null; dv.moved = true; }
  function costAir(s) { if (dv.demo) return; dv.air = Math.max(0, dv.air - s); floatText(`−${s} 🫧`, 150, -150); tone('sine', 420, 260, 0.2, 0.08); }
  function hint() {
    if (dv.stage !== 'match') return; ac();
    if (!dv.cand) { dv.note = 'pick'; renderPanel(); return; }
    costAir(M.HINT_COST);
    if (dv.best.score >= M.MATCH) { dv.spinTo = dv.best.angle; dv.note = ''; dv.moved = true; tone('sine', 400, 760, 0.5, 0.1); } else { dv.note = 'nofit'; buzz(); }
    renderPanel();
  }
  function declareNew() {
    if (dv.stage !== 'match') return; ac();
    if (db().includes(dv.truth)) { finish('dup'); return; }
    if (dv.truth === 'ws8') { if (!dv.demo) { anne = true; save('kidsci-spotid-anne', true); } matched(); return; }
    if (dv.demo) { dv.tmpName = true; matched(); return; }
    dv.stage = 'name'; ding(); floatText(T('新面孔！', 'A newcomer!'), 0, -150); renderPanel();
  }
  function nameIt(i) { if (dv.stage !== 'name' || !NEWNAMES[i]) return; ac(); newName = i; save('kidsci-spotid-newname', i); matched(); }
  function matched() {
    const id = dv.truth;
    dv.done.push(id); dv.times.push(dv.matchT);
    ding(); setTimeout(ding, 200); confetti(0, -40, 40);
    floatText(dv.tmpName ? T('新面孔！', 'Newcomer!') : `${L(nameOf(id))}！`, 0, -150);
    dv.cand = null; dv.spinTo = null;
    if (dv.done.length >= lvNow().need) { win(); return; }
    dv.stage = 'shoot'; dv.note = 'more'; dv.noteT = 4; dv.hist = []; renderPanel();
  }
  function win() {
    const lv = lvNow(), avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
    dv.stage = 'win'; dv.endT = 0; dv.result = 'ok'; dv.fresh = null;
    dv.stars = M.stars({ avgQ: avg(dv.qs), avgMatch: avg(dv.times), airLeft: dv.air / lv.oxygen });
    confetti(0, -80, 90); setTimeout(() => { ding(); pop(1560, 0.08); }, 300);
    if (!dv.demo) {
      if (!cleared.includes(dv.lv)) { cleared.push(dv.lv); save('kidsci-spotid-levels', cleared); }
      if ((best[dv.lv] || 0) < dv.stars.n) { best[dv.lv] = dv.stars.n; save('kidsci-spotid-stars', best); }
      unlock(['astro', 'code', 'left', 'anne'][dv.lv]);
    }
    renderPanel();
  }
  function finish(r) {
    if (!busy()) return;
    dv.stage = 'fail'; dv.result = r; dv.endT = 0; dv.fails++; dv.fresh = null; ptr.down = false;
    if (!dv.demo) { hints[dv.lv] = true; unlock('oblique'); }
    if (r === 'air') { blub(8); bubbles(0, 120, 50, 140); tone('sine', 300, 90, 1.2, 0.14); }
    else if (r === 'card') { buzz(); setTimeout(buzz, 220); }
    else { boom(0.35); if (!reduce) shake = 0.4; }
    renderPanel();
  }
  function stepDive(dt) {
    stepParts(dt);
    dv.flash = Math.max(0, dv.flash - dt * 3);
    dv.noteT = Math.max(0, dv.noteT - dt);
    const lv = lvNow();
    if (dv.stage === 'shoot' || dv.stage === 'match') {
      dv.t += dt; dv.air -= dt;
      if (dv.air <= 0) { dv.air = 0; finish('air'); return; }
    }
    if (dv.stage === 'shoot') {
      dv.cool -= dt;
      if (dv.toMatch > 0) { dv.toMatch -= dt; if (dv.toMatch <= 0) { enterMatch(); return; } }
      if (dv.demo || dv.auto) {
        const ap = M.autopilot(lv, dv.t, dv.fx, dv.fy, dv.done), dx = ap.tx - dv.fx, dy = ap.ty - dv.fy, d = Math.hypot(dx, dy), st = Math.min(d, 520 * dt);
        if (d > 0) setFrame(dv.fx + (dx / d) * st, dv.fy + (dy / d) * st);
        if (ap.snap && dv.toMatch <= 0) snap();
      } else if (keys.x || keys.y) setFrame(dv.fx + keys.x * 240 * dt, dv.fy + keys.y * 240 * dt);
      dv.preview = M.grade(lv, dv.t, dv.fx, dv.fy, frameSpeed(), dv.done);
      if (Math.random() < dt * 1.5) blub(1);
    } else if (dv.stage === 'match') {
      dv.matchT += dt;
      if (dv.demo || dv.auto) {
        dv.demoT += dt;
        if (dv.demoT > 0.9 && !dv.cand && dv.spinTo === null) { if (db().includes(dv.truth)) { pick(dv.truth); dv.spinTo = dv.best.angle; dv.moved = true; } else if (dv.demoT > 1.6) { declareNew(); return; } }
      }
      if (dv.spinTo !== null) { const d = wrap(dv.spinTo - dv.angle); dv.angle = wrap(dv.angle + d * Math.min(1, dt * 6)); if (Math.abs(d) < 0.004) { dv.angle = dv.spinTo; dv.spinTo = null; } }
      if (dv.cand) {
        const sc = M.score(dv.photo, dv.cand, dv.angle);
        dv.hold = sc >= M.MATCH ? dv.hold + dt : 0;
        if (dv.hold > 0.45) { if (dv.cand === dv.truth) matched(); else dv.hold = 0; }
      }
    } else if (dv.stage === 'win' || dv.stage === 'fail') {
      dv.endT += dt; dv.t += dt * 0.6;
      if (dv.stage === 'fail' && dv.result === 'air' && Math.random() < dt * 10) bubbles(rnd(-200, 200), 200, 1, 10);
    } else dv.t += dt * 0.6;   // 準備的時候鯨鯊也慢慢游
    updateDive();
  }
  function drawSeaScene(lv) {
    const murk = lv.murk;
    sea(murk > 0.4 ? '#2a8f9c' : '#2b93cf', murk > 0.4 ? '#0f4a52' : '#0b3a6e');
    // 水面和光束
    screen();
    for (let i = 0; i < 6; i++) {
      const x = ((i * 0.19 + 0.05 + (reduce ? 0 : Math.sin(time * 0.3 + i) * 0.03)) * cw), w = cw * 0.06;
      const g = ctx.createLinearGradient(0, 0, 0, ch * 0.9);
      g.addColorStop(0, `rgba(255,255,230,${0.16 - murk * 0.1})`); g.addColorStop(1, 'rgba(255,255,230,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w * 2.6 - cw * 0.05, ch * 0.9); ctx.lineTo(x + w * 0.4 - cw * 0.05, ch * 0.9); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(220,248,255,.35)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= cw; x += 12) ctx.lineTo(x, 4 + 3 * Math.sin(x * 0.04 + time * 2));
    ctx.stroke();
    world();
    // 海底：沙、珊瑚、遠方的魚群
    ctx.fillStyle = murk > 0.4 ? '#2f6a5e' : '#2f6f8f';
    ctx.beginPath(); ctx.moveTo(-400, 260); for (let x = -400; x <= 400; x += 40) ctx.lineTo(x, 196 + 8 * Math.sin(x * 0.02 + 1)); ctx.lineTo(400, 260); ctx.fill();
    ctx.fillStyle = murk > 0.4 ? '#3e7a63' : '#4c8aa0';
    for (const [x, h] of [[-230, 34], [-200, 22], [120, 40], [150, 26], [230, 30]]) { ctx.beginPath(); ctx.ellipse(x, 196, 12, h, 0, Math.PI, 0); ctx.fill(); }
    const fx0 = ((time * 22) % 760) - 380;
    ctx.fillStyle = 'rgba(200,230,250,.35)';
    for (const f of FISH) { const x = fx0 + f.dx, y = -120 + f.dy + Math.sin(time * 2 + f.dx) * 2; ctx.beginPath(); ctx.ellipse(x, y, 4.5, 2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x - 8, y - 2.5); ctx.lineTo(x - 8, y + 2.5); ctx.fill(); }
    // 別的潛水客（氣泡從他們那裡冒出來）
    for (const b of lv.bubbles) {
      ctx.fillStyle = 'rgba(14,40,60,.55)'; const x = b.x, y = 214;
      ctx.beginPath(); ctx.ellipse(x, y, 7, 6, 0, 0, 7); ctx.fill(); ctx.fillRect(x - 5, y + 4, 10, 18);
      ctx.fillStyle = 'rgba(255,214,90,.6)'; ctx.fillRect(x - 6, y - 2, 12, 3);
    }
  }
  function drawPlankton(lv, front) {
    const n = Math.round(PLANK.length * lv.plankton * (front ? 0.4 : 0.6));
    ctx.fillStyle = lv.murk > 0.4 ? 'rgba(200,240,190,.55)' : 'rgba(230,246,255,.45)';
    for (let i = front ? 60 : 0; i < (front ? 60 : 0) + n && i < PLANK.length; i++) {
      const p = PLANK[i], y = ((p.y - time * p.v + 440 * 10) % 440) - 220, x = p.x + Math.sin(time * 0.8 + p.w) * 6;
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, 7); ctx.fill();
    }
  }
  function drawShoot() {
    const lv = lvNow(), t = dv.t;
    drawSeaScene(lv);
    drawPlankton(lv, false);
    const showPatch = dv.lv === 0 || hints[dv.lv] || dv.demo;
    const list = lv.sharks.map((sh) => ({ id: sh.id, ps: M.pose(sh, t) })).filter((o) => o.ps.on).sort((a, b) => a.ps.s - b.ps.s);
    for (const o of list) {
      const haze = 1 - M.clarity(o.ps.s, lv.murk);
      drawShark(o.ps, o.id, clamp(1 - haze * 0.85 - (1 - o.ps.s) * 0.15, 0.12, 1), showPatch && o.ps.dir < 0 && !dv.done.includes(o.id) && (dv.stage === 'shoot' || dv.stage === 'ready'));
    }
    // 氣泡
    for (const b of M.bubblesAt(lv, t)) {
      ctx.fillStyle = 'rgba(220,245,255,.28)'; ctx.strokeStyle = 'rgba(240,252,255,.85)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, 7); ctx.fill();
    }
    drawPlankton(lv, true);
    if (lv.murk > 0.3) { screen(); ctx.fillStyle = `rgba(60,120,90,${lv.murk * 0.22})`; ctx.fillRect(0, 0, cw, ch); world(); }
    if (dv.snapReq) takeShot();
    drawParts();
    // 取景框
    if (dv.stage === 'shoot') {
      const g = dv.preview, ok = g && g.ok, warm = g && !ok && g.reason !== 'empty';
      const col = ok ? '#6dff9c' : warm ? '#ffc46b' : 'rgba(255,255,255,.9)';
      const x0 = dv.fx - F, y0 = dv.fy - F, k = 16, pulse = ok && !reduce ? 1 + 0.04 * Math.sin(time * 14) : 1;
      ctx.save(); ctx.translate(dv.fx, dv.fy); ctx.scale(pulse, pulse); ctx.translate(-dv.fx, -dv.fy);
      if (ok) { ctx.fillStyle = 'rgba(109,255,156,.10)'; ctx.fillRect(x0, y0, 2 * F, 2 * F); }
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 6; corners(x0, y0, k);
      ctx.strokeStyle = col; ctx.lineWidth = ok ? 4 : 3; corners(x0, y0, k);
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(dv.fx - 7, dv.fy); ctx.lineTo(dv.fx + 7, dv.fy); ctx.moveTo(dv.fx, dv.fy - 7); ctx.lineTo(dv.fx, dv.fy + 7); ctx.stroke();
      ctx.restore();
      if (ptr.down && ptr.touch) { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(dv.fx, dv.fy + F); ctx.lineTo(ptr.wx, ptr.wy); ctx.stroke(); ctx.setLineDash([]); }
      const tip = g && (dv.lv === 0 || hints[dv.lv] || dv.demo) ? (ok ? T('✓ 清楚！放開就拍', '✓ Sharp! Let go to shoot') : g.reason === 'empty' ? '' : L([SNAP[g.reason][2], SNAP[g.reason][3]])) : '';
      if (tip) label(tip, dv.fx, dv.fy + F + 14, { size: 13, color: ok ? '#9dffbf' : '#ffd9a8' });
      if (dv.photos.length === 0 && !dv.demo && !ptr.down) { const a = (time * 0.6) % 1; ctx.globalAlpha = Math.sin(a * Math.PI); ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', dv.fx + 30 + a * 40, dv.fy + 40 + a * 20); ctx.globalAlpha = 1; }
    }
    // 閃光
    if (dv.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${dv.flash * 0.75})`; ctx.fillRect(0, 0, cw, ch); world(); }
    if (dv.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🤿 下水！」', 'Press “🤿 Dive!”'), 0, -40, { size: 19, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (dv.stage === 'fail') label(dv.result === 'air' ? T('咕嚕咕嚕……', 'Glug glug…') : dv.result === 'card' ? T('💾 記憶卡滿了', '💾 Card full') : T('😵 重複登記！', '😵 Registered twice!'), 0, -40, { size: 24, color: '#ffd9a8' });
    if (dv.stage === 'win' && !dv.demo && dv.stars) { const s = '★'.repeat(dv.stars.n) + '☆'.repeat(3 - dv.stars.n); label(s, 0, -60, { size: 40, color: '#ffd34d' }); }
    hud();
  }
  function corners(x0, y0, k) {
    const x1 = x0 + 2 * F, y1 = y0 + 2 * F;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + k); ctx.lineTo(x0, y0); ctx.lineTo(x0 + k, y0);
    ctx.moveTo(x1 - k, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + k);
    ctx.moveTo(x1, y1 - k); ctx.lineTo(x1, y1); ctx.lineTo(x1 - k, y1);
    ctx.moveTo(x0 + k, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - k);
    ctx.stroke();
  }
  /** 左上角：氧氣、還能拍幾張、認出幾隻 */
  function hud() {
    if (dv.stage === 'ready') return;
    screen();
    const lv = lvNow(), x0 = 10, y0 = 10, w = Math.min(190, cw * 0.46), h = 62, f = clamp(dv.air / lv.oxygen, 0, 1);
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    ctx.font = "800 13px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillStyle = '#cfe9f1'; ctx.fillText(`🫧 ${Math.ceil(dv.air)}${T(' 秒', 's')}`, x0 + 10, y0 + 15);
    ctx.textAlign = 'right'; ctx.fillStyle = dv.shots <= 2 ? '#ff9a85' : '#fff3d6'; ctx.fillText(`📸 ×${dv.shots}`, x0 + w - 10, y0 + 15);
    const bx = x0 + 10, by = y0 + 27, bw = w - 20;
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 9, 5); ctx.fill();
    ctx.fillStyle = f > 0.3 ? '#94dfe1' : f > 0.15 ? '#ffc34d' : '#ff6b5a'; if (f < 0.15 && Math.sin(time * 12) > 0) ctx.fillStyle = '#ffb0a0';
    ctx.beginPath(); ctx.roundRect(bx, by, Math.max(4, bw * f), 9, 5); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffd34d';
    ctx.fillText(`🦈 ${T('認出', 'Found')} ${dv.done.length} / ${lv.need}`, x0 + 10, y0 + 50);
    world();
  }

  // ---------- 比對台 ----------
  const CX = 0, CY = 10, R = 168, U = 126;
  function drawMatch() {
    sea();
    const cand = dv.cand && M.shark(dv.cand);
    ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, R, 0, 7); ctx.clip();
    const g = ctx.createRadialGradient(CX, CY - 40, 20, CX, CY, R); g.addColorStop(0, '#41688b'); g.addColorStop(1, '#2a4865'); ctx.fillStyle = g; ctx.fillRect(CX - R, CY - R, R * 2, R * 2);
    ctx.save(); ctx.translate(CX, CY); ctx.rotate(dv.angle); ctx.strokeStyle = 'rgba(226,238,246,.12)'; ctx.lineWidth = 3; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 34, -300); ctx.lineTo(i * 34, 300); ctx.stroke(); } ctx.restore();
    if (cand) { ctx.strokeStyle = '#7fe0ff'; ctx.lineWidth = 2.6; for (const p of cand.spots) { ctx.beginPath(); ctx.arc(CX + p.x * U, CY + p.y * U, p.r * U + 5, 0, 7); ctx.stroke(); } }
    const hit = cand ? M.hits(dv.photo, dv.cand, dv.angle) : [];
    const pl = M.placed(dv.photo, dv.angle, 1);
    // 最大三顆斑點連成的三角形：電腦就是比這個形狀
    const b3 = pl.filter((p) => p.i < 3);
    ctx.strokeStyle = dv.hold > 0 ? 'rgba(125,255,176,.9)' : 'rgba(255,224,110,.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    ctx.beginPath(); b3.forEach((p, i) => (i ? ctx.lineTo(CX + p.x * U, CY + p.y * U) : ctx.moveTo(CX + p.x * U, CY + p.y * U))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
    if (dv.last && dv.last.drop) ctx.filter = 'blur(1.3px)';
    pl.forEach((p, i) => { ctx.fillStyle = hit[i] ? '#7dffb0' : 'rgba(240,246,250,.94)'; ctx.beginPath(); ctx.arc(CX + p.x * U, CY + p.y * U, p.r * U, 0, 7); ctx.fill(); });
    ctx.filter = 'none';
    ctx.restore();
    const n = hit.filter(Boolean).length, ok = cand && n / hit.length >= M.MATCH;
    ctx.strokeStyle = ok ? '#7dffb0' : '#ffffff66'; ctx.lineWidth = ok ? 6 : 4; ctx.beginPath(); ctx.arc(CX, CY, R, 0, 7); ctx.stroke();
    if (ok && dv.hold > 0) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(CX, CY, R + 8, -Math.PI / 2, -Math.PI / 2 + Math.min(1, dv.hold / 0.45) * Math.PI * 2); ctx.stroke(); }
    if (dv.stage === 'match') { const a = dv.angle - Math.PI / 4, kx = CX + Math.cos(a) * R, ky = CY + Math.sin(a) * R; ctx.fillStyle = '#ffd75a'; ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(kx, ky, 15, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a3500'; ctx.font = '700 18px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('↻', kx, ky + 1); }
    const topY = cw < 640 ? Math.max(CY - R - 18, (84 - cam.oy) / cam.s) : CY - R - 18;
    if (dv.stage === 'match') label(cand ? T(`對上 ${n} / ${hit.length} 顆`, `${n} of ${hit.length} spots match`) : T('點一隻候選鯨鯊來比對', 'Tap a suggested shark to compare'), CX, topY, { size: 16, color: ok ? '#7dffb0' : '#ffffff' });
    label(T('○ 藍圈：資料庫　● 白點：你的照片', '○ Blue rings: database   ● White dots: your photo'), CX, CY + R + 20, { size: 12.5, color: '#cfe3f1' });
    if (dv.stage === 'match' && !dv.moved && cand && !dv.demo) { const t = (time * 0.7) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', CX + Math.cos(t * 1.6 - 0.8) * 110, CY + Math.sin(t * 1.6 - 0.8) * 110); ctx.globalAlpha = 1; }
    drawParts();
    hud();
  }
  function thumb(cv, id) {
    const c = cv.getContext('2d'), s = cv.width, u = s * 0.44;
    c.fillStyle = '#35587a'; c.fillRect(0, 0, s, s); c.fillStyle = '#e6f0f6';
    for (const p of M.shark(id).spots) { c.beginPath(); c.arc(s / 2 + p.x * u, s / 2 + p.y * u, p.r * u, 0, 7); c.fill(); }
  }

  // ---------- 旅行地圖 ----------
  const mx = (lon) => -280 + ((((lon % 360) + 360 - 20) % 360) * 2), my = (lat) => -lat * 3.2;
  const LAND = [
    [[20, 45], [20, 36], [36, 36], [35, 31], [34, 28], [43, 13], [52, 17], [59, 22], [56, 26], [50, 30], [57, 26], [61, 25], [67, 24], [72, 21], [73, 16], [77, 8], [80, 13], [80, 16], [87, 21], [92, 21], [94, 16], [98, 8], [103, 1.5], [103, 6], [101, 13], [105, 9], [109, 12], [108, 16], [106, 20], [110, 21], [114, 22], [120, 27], [122, 31], [119, 35], [122, 37], [121, 40], [125, 39], [127, 35], [129, 36], [129, 41], [135, 45]],
    [[20, 35], [32, 31], [34, 28], [43, 12], [51, 12], [48, 5], [41, -2], [40, -10], [40, -15], [35, -24], [32, -29], [27, -34], [20, -35]],
    [[49, -12], [50, -16], [47, -25], [44, -25], [44, -17], [47, -14]],
    [[130, 31], [131, 34], [136, 35], [140, 35], [142, 40], [141, 43], [145, 44], [142, 45], [139, 41], [136, 37], [132, 35]],
    [[120.2, 23], [121, 25.3], [122, 25], [121.5, 22.5], [120.7, 21.9]],
    [[120, 18], [122, 18.5], [123.5, 13.8], [126, 9], [126, 6.5], [122, 7], [123, 10], [120, 13]],
    [[109, 1.5], [113, 3], [117, 7], [119, 5], [118, 1], [116, -4], [110, -3]],
    [[95, 5.5], [98, 3.5], [104, -2], [106, -6], [104, -6], [100, -2], [96, 2]],
    [[105, -6], [108, -6.5], [114, -7.5], [116, -8.5], [114, -8.6], [106, -7.6]],
    [[119, -1], [121, 1], [125, 1.5], [123, -1], [122, -5], [120, -5]],
    [[131, -1], [134, -1], [135, -3.4], [138, -2], [145, -5], [151, -10], [147, -9], [143, -9], [138, -8], [133, -4]],
    [[113, -22], [114, -26], [115, -34], [124, -33], [131, -31.5], [138, -35], [141, -38], [147, -39], [150, -37], [153, -28], [146, -19], [142, -11], [141, -17], [136, -15], [136, -12], [130, -12], [124, -17], [121, -19]],
    [[173, -35], [178, -38], [175, -41], [172, -44], [168, -45], [171, -42], [174, -39]],
    [[236, 45], [236, 40], [239, 35], [243, 33], [245, 31], [250, 23], [254, 20], [260, 16], [266, 14], [272, 13], [274, 10], [277, 8.4], [281, 8.6], [283, 9], [280, 11], [277, 15], [272, 16], [273, 21], [270, 21], [269, 19], [262, 22], [262, 29], [270, 30], [275, 30], [279, 25], [280, 31], [284, 35], [290, 42], [293, 45]],
    [[283, 9], [288, 12], [298, 10], [300, 8], [300, -45], [287, -45], [286, -37], [289, -30], [290, -18], [284, -14], [279, -6], [279, -2], [281, 1], [283, 8]],
  ];
  const stops = () => M.journey(jr.id).stops;
  const pinAt = (key) => { const p = M.PLACES[key]; return [mx(p.lon), my(p.lat)]; };
  const kmSoFar = () => { const legs = M.legs(jr.id); let k = 0; for (let i = 0; i < jr.next - 1; i++) k += legs[i] * (jr.anim && i === jr.next - 2 ? jr.anim.t : 1); return k; };
  function chooseTrip(id) { ac(); Object.assign(jr, { id, next: 0, anim: null, note: '', fresh: false, wrong: 0 }); pop(480, 0.08); renderPanel(); }
  function visit(key) {
    const st = stops(); if (jr.next >= st.length || jr.anim) return; ac();
    if (st[jr.next][0] !== key) { if (!st.slice(0, jr.next).some((s) => s[0] === key)) { jr.note = 'order'; jr.wrong++; buzz(); if (!reduce) shake = 0.12; renderPanel(); } return; }
    jr.note = ''; if (jr.next > 0) jr.anim = { t: 0 }; jr.next++; pop(520 + jr.next * 90, 0.1);
    if (jr.next === 1) renderPanel();
  }
  function stepMap(dt) {
    stepParts(dt);
    if (jr.anim) {
      jr.anim.t += dt / (reduce ? 0.2 : 1.3);
      if (jr.anim.t >= 1) {
        jr.anim = null;
        if (jr.next === stops().length) {
          jr.fresh = !trips.includes(jr.id); if (jr.fresh) { trips.push(jr.id); save('kidsci-spotid-journeys', trips); }
          ding(); floatText(T('旅行完成！', 'Journey complete!'), 0, -120);
          const [x, y] = pinAt(stops()[stops().length - 1][0]); confetti(x, y, trips.length >= M.JOURNEYS.length ? 90 : 40);
        }
        renderPanel();
      }
      const k = $('#m-km'); if (k) k.innerHTML = `${fmt(M.roundTo(kmSoFar(), 10))} <small>${T('公里', 'km')}</small>`;
    }
  }
  function drawMap() {
    sea();
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
    for (let lon = 40; lon < 300; lon += 20) { ctx.beginPath(); ctx.moveTo(mx(lon), -160); ctx.lineTo(mx(lon), 160); ctx.stroke(); }
    for (let lat = -40; lat <= 40; lat += 20) { ctx.beginPath(); ctx.moveTo(-290, my(lat)); ctx.lineTo(290, my(lat)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(-290, 0); ctx.lineTo(290, 0); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#86c487'; ctx.strokeStyle = '#3f7d4c'; ctx.lineWidth = 1.5; ctx.lineJoin = 'round';
    for (const poly of LAND) { ctx.beginPath(); poly.forEach(([lon, lat], i) => (i ? ctx.lineTo(mx(lon), my(lat)) : ctx.moveTo(mx(lon), my(lat)))); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    for (const [t, lon, lat] of [[T('亞洲', 'Asia'), 95, 34], [T('非洲', 'Africa'), 27, 4], [T('澳洲', 'Australia'), 134, -25], [T('美洲', 'Americas'), 292, -14], [T('太平洋', 'Pacific Ocean'), 195, -22], [T('印度洋', 'Indian Ocean'), 78, -22]]) label(t, mx(lon), my(lat), { size: 12, color: 'rgba(255,255,255,.75)', outline: 'rgba(8,20,36,.45)', weight: 600 });
    label(T('赤道', 'Equator'), 262, -8, { size: 11, color: 'rgba(255,255,255,.7)', outline: 'rgba(8,20,36,.4)', weight: 600 });
    const st = stops(), done = jr.next;
    ctx.strokeStyle = '#ffd75a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.setLineDash([2, 7]);
    let head = null;
    for (let i = 1; i < done; i++) {
      const [ax, ay] = pinAt(st[i - 1][0]), [bx, by] = pinAt(st[i][0]), t = jr.anim && i === done - 1 ? jr.anim.t : 1;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mix(ax, bx, t), mix(ay, by, t)); ctx.stroke();
      if (t < 1) head = [mix(ax, bx, t), mix(ay, by, t), bx < ax];
    }
    ctx.setLineDash([]);
    st.forEach(([key, year], i) => {
      const [x, y] = pinAt(key), seen = i < done, pulse = jr.note === 'order' && i === done;
      ctx.fillStyle = seen ? '#ffd75a' : '#ffffff'; ctx.strokeStyle = seen ? '#7a4a00' : '#0c3a70'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, y, seen ? 10 : 9 + (pulse ? 3 * Math.abs(Math.sin(time * 6)) : 0), 0, 7); ctx.fill(); ctx.stroke();
      if (seen) { ctx.fillStyle = '#5a3500'; ctx.font = '800 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), x, y + 0.5); }
      const crowded = st.some(([k2], j) => j < i && Math.hypot(pinAt(k2)[0] - x, pinAt(k2)[1] - y) < 30);   // 太靠近前一根圖釘，年份寫在下面
      label(String(year), x, crowded ? y + 21 : y - 20, { size: 13.5, color: seen ? '#ffe9a8' : '#ffffff' });
    });
    if (head) { ctx.save(); ctx.translate(head[0], head[1]); if (!head[2]) ctx.scale(-1, 1); ctx.font = '26px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🦈', 0, 0); ctx.restore(); }
    drawParts();
  }

  // ---------- 版面 ----------
  function diveTalk() {
    const lv = lvNow(), g = dv.last;
    if (dv.stage === 'ready') return L(READY[lv.id]) + (hints[dv.lv] && dv.lv ? T(' 黃色虛線圈就是<b>身分證</b>。', ' The dashed yellow ring marks the <b>ID patch</b>.') : '');
    if (dv.stage === 'win') return dv.demo ? T('看到了嗎？等牠<b>往左游、游近</b>，把框框對準<b>鰓的後面</b>，變綠色就拍；再選一隻<b>轉到斑點全部對上</b>。<b>換你試試看！</b>', 'See? Wait until it swims <b>left and close</b>, put the frame <b>behind the gills</b> and shoot when it is green. Then pick a shark and <b>turn until every spot fits</b>. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (dv.stage === 'fail') return `${L(FAIL[dv.result])} ${L(FIX[dv.result])}${dv.fresh === 'oblique' ? T(' 你拿到一張<b>紀錄卡</b>：真的科學家也常常遇到認不出來的照片！', ' You got a <b>record card</b>: real scientists get photos they cannot match too!') : ''}`;
    if (dv.stage === 'name') return T('資料庫裡的每一隻都對不上，牠是<b>第一次被拍到的新面孔</b>！快幫牠取個名字。', 'It matches no shark in the database, so this is a <b>newcomer photographed for the first time</b>! Give it a name.');
    if (dv.stage === 'match') {
      if (dv.demo) return T('看隊長示範：選一隻候選，<b>轉動照片</b>，白點全部掉進藍圈就是牠！', 'Watch the Captain: choose a suggestion and <b>turn the photo</b>. When the white dots fall into the blue rings, that is the shark!');
      if (dv.note === 'nofit') return T(`這一隻怎麼轉最多只對上 <b>${Math.round(dv.best.score * dv.photo.length)} 顆</b>，不是牠！<b>換一隻</b>；三隻都不對，就是<b>新面孔</b>。`, `However you turn it, this one matches at most <b>${Math.round(dv.best.score * dv.photo.length)} spots</b>. Not it! <b>Try another</b>. If none of the three fit, it is a <b>newcomer</b>.`);
      if (dv.note === 'pick') return T('先在下面<b>點一隻候選鯨鯊</b>，牠的斑點會變成藍圈。', 'First <b>tap one of the suggested sharks</b> below. Its spots become blue rings.');
      if (!dv.cand) return T(`照片${g && g.drop ? '<b>有點糊</b>，少了幾顆小斑點，' : '很清楚！'}電腦比了<b>最大三顆斑點排成的三角形</b>，找出 3 隻最像的。<b>點一隻</b>，再轉照片比比看！`, `${g && g.drop ? 'The photo is <b>a little blurry</b> and some small spots are missing. ' : 'A clear photo! '}The computer compared the <b>triangle made by the three biggest spots</b> and found the 3 most likely sharks. <b>Tap one</b> and turn the photo to check!`);
      return T('用手指<b>轉動照片</b>，讓白點掉進藍圈。<b>氧氣一直在減少</b>，快一點！', '<b>Turn the photo</b> with your finger so the white dots drop into the blue rings. <b>Your air keeps running down</b>, so be quick!');
    }
    // 拍照中
    if (dv.demo) return T('看隊長示範：等鯨鯊<b>往左游、游近</b>，取景框對準<b>鰓的後面、胸鰭上方</b>，變綠色就拍！', 'Watch the Captain: wait for a shark swimming <b>left and close</b>, put the viewfinder <b>behind the gills, above the fin</b> and shoot when it turns green!');
    if (dv.toMatch > 0) return T('<b>拍到了！</b>好清楚的身分證照，馬上來比對……', '<b>Got it!</b> A nice clear ID photo. Let’s match it…');
    if (dv.noteT > 0 && dv.note === 'snap' && g) return L(SNAP[g.reason]);
    if (dv.noteT > 0 && dv.note === 'more') { const left = lv.need - dv.done.length; return T(`認出<b>${L(nameOf(dv.done[dv.done.length - 1]))}</b>了！還要再認 <b>${left} 隻</b>，找一隻<b>不一樣的</b>。`, `That was <b>${L(nameOf(dv.done[dv.done.length - 1]))}</b>! <b>${left} more</b> to go, so find a <b>different</b> one.`); }
    if (dv.air / lv.oxygen < 0.2) return T('<b>氧氣快用完了！</b>快拍！', '<b>Air is running low!</b> Quick, shoot!');
    if (dv.shots <= 2) return T(`<b>記憶卡只剩 ${dv.shots} 張！</b>框框變綠色再拍。`, `<b>Only ${dv.shots} shots left on the card!</b> Wait for the green frame.`);
    const p = dv.preview;
    if (p && p.ok) return T('<b>就是現在！放開手指（或按「📸 拍！」）</b>', '<b>Now! Let go (or press “📸 Snap!”)</b>');
    if (p && p.reason === 'right') return T('那一隻正<b>往右游</b>，我們看到的是牠的<b>右邊</b>。等一隻往左游的！', 'That one is swimming <b>right</b>, so we see its <b>right side</b>. Wait for one swimming left!');
    return T('按住畫面移動<b>取景框</b>，對準<b>鰓的後面、胸鰭上方</b>，框框變<b>綠色</b>就放開！', 'Hold the screen to move the <b>viewfinder</b> onto the spot <b>behind the gills, above the fin</b>, and let go when it turns <b>green</b>!');
  }
  function mapTalk() {
    const st = stops(), n = L(nameOf(jr.id)), total = M.roundTo(M.totalKm(jr.id));
    if (jr.next >= st.length && !jr.anim) return trips.length >= M.JOURNEYS.length ? T(`三趟旅行都連好了！${n}這一趟大約 <b>${fmt(total)} 公里</b>。鯨鯊真的是環遊大海的旅行家。`, `All three journeys are joined up! This one of ${n}'s was about <b>${fmt(total)} km</b>. Whale sharks really are ocean travellers.`) : T(`${n}這一趟大約游了 <b>${fmt(total)} 公里</b>！再看看別隻去了哪裡。`, `${n} swam about <b>${fmt(total)} km</b> on this journey! Now see where the others went.`);
    if (jr.note === 'order') return T('順序不對喔。看圖釘上的<b>年份</b>，找還沒連的裡面<b>最早</b>的那一個。', 'Not in that order. Look at the <b>years</b> on the pins and find the <b>earliest</b> one not yet joined.');
    if (jr.next === 0) return T(`每認出一次，地圖上就多一根圖釘。這是<b>${n}</b>的紀錄：從<b>年份最早</b>的圖釘開始，一個一個點，把牠的旅行連起來。`, `Every identification adds a pin to the map. These are <b>${n}</b>'s records: start with the <b>earliest year</b> and tap the pins one by one to join up the journey.`);
    return T('對了！再點<b>下一個年份</b>的圖釘。', 'Yes! Now tap the pin with the <b>next year</b>.');
  }
  const starHtml = (n) => `<span class="stars">${'★'.repeat(n)}<i>${'☆'.repeat(3 - n)}</i></span>`;
  function polaroid(p, cls = '') {
    if (!p) return '';
    const ok = p.reason === 'ok';
    return `<figure class="polaroid ${ok ? 'good' : 'bad'} ${cls}">${p.img ? `<img src="${p.img}" alt="${T('你拍的照片', 'Your photo')}" width="150" height="150">` : '<span class="noimg">📷</span>'}<figcaption>${SNAP_ICO[p.reason]} ${ok ? T(`清楚 ${Math.round(p.q * 100)} 分`, `Sharp: ${Math.round(p.q * 100)}`) : L([SNAP[p.reason][2], SNAP[p.reason][3]])}</figcaption></figure>`;
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('紀錄卡', 'Record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${dv.fresh === r.id ? ' fresh' : ''}${dv.showRec === r.id ? ' on' : ''}" aria-pressed="${dv.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.tag)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${dv.showRec ? `<p class="fact">${REC[dv.showRec].ico} ${records.includes(dv.showRec) ? L(REC[dv.showRec].text) : T(`還沒拿到。${L(REC[dv.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[dv.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const note = $('#note'); if (note) note.textContent = viewKey().startsWith('match') ? '' : noteText();
    if (tab === 'dive') {
      const lv = lvNow(), top = unlockedLevel(), st = dv.stage, g = dv.last;
      const sharkNames = dv.done.map((id) => `<span class="chip">🦈 ${L(nameOf(id))}</span>`).join('');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🤿 ${T('下水！', 'Dive!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'shoot' ? `<button class="cta grab" id="snap" type="button" ${dv.demo ? 'disabled' : ''}>📸 ${T('拍！', 'Snap!')}</button>
          <div class="meters three"><div class="meter"><span>🫧 ${T('氧氣', 'Air')}</span><b id="m-air">${Math.ceil(dv.air)} <small>${T('秒', 's')}</small></b></div><div class="meter"><span>📸 ${T('還能拍', 'Shots left')}</span><b id="m-shots">${dv.shots}</b></div><div class="meter"><span>🦈 ${T('認出', 'Found')}</span><b>${dv.done.length} <small>/ ${lv.need}</small></b></div></div>
          ${g ? `<div class="lastshot">${polaroid(g)}<p>${T('上一張照片', 'Last photo')}${sharkNames ? `<br>${sharkNames}` : ''}</p></div>` : ''}
          <p class="keys">${T('鍵盤：方向鍵移動取景框、空白鍵拍照', 'Keyboard: arrow keys move the viewfinder, Space takes the photo')}</p>` : ''}
        ${st === 'match' ? `<div class="matchrow">${polaroid(g, 'small')}<div><p class="case">🖥️ ${T('電腦找出最像的 3 隻：', 'The computer’s 3 best guesses:')}</p>
            <div class="cands three" role="group" aria-label="${T('候選鯨鯊', 'Suggested sharks')}">${dv.cands.map((id) => `<button type="button" id="c-${id}" data-cand="${id}" class="${dv.cand === id ? 'on' : ''}" aria-pressed="${dv.cand === id}" ${dv.demo ? 'disabled' : ''}><canvas width="140" height="140" aria-hidden="true"></canvas><span>${L(nameOf(id))}</span></button>`).join('')}</div></div></div>
          <div class="pair"><button class="ghost" id="hint" type="button" ${dv.demo ? 'disabled' : ''}>✨ ${T(`幫我轉（−${M.HINT_COST} 秒）`, `Turn it for me (−${M.HINT_COST}s)`)}</button><button class="ghost" id="new" type="button" ${dv.demo ? 'disabled' : ''}>🆕 ${T('都不是：新面孔', 'None: a newcomer')}</button></div>
          <div class="meter"><span>${T('對上的斑點', 'Spots matched')}</span><b id="m-hit">–</b><span class="bar"><i id="m-hitbar"></i></span></div>
          <p class="keys">${T('鍵盤：← → 轉動照片', 'Keyboard: ← → turn the photo')}</p>` : ''}
        ${st === 'name' ? `<div class="names" role="group" aria-label="${T('幫牠取名字', 'Name it')}">${NEWNAMES.map((nm, i) => `<button type="button" class="cta" id="n-${i}" data-name="${i}">${L(nm)}</button>`).join('')}</div>` : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big">${dv.demo ? '👀' : '🏅'}</span><h3>${dv.demo ? T('隊長示範完成', 'Demo complete') : T(`第 ${dv.lv + 1} 關過關！`, `Level ${dv.lv + 1} cleared!`)}${dv.demo ? '' : starHtml(dv.stars.n)}<small>${sharkNames}</small></h3></div>
            ${dv.demo ? '' : `<ul class="crit"><li class="${dv.stars.clear ? 'on' : ''}">📷 ${T('照片清楚', 'Sharp photos')}</li><li class="${dv.stars.fast ? 'on' : ''}">⚡ ${T('比對很快', 'Quick matching')}</li><li class="${dv.stars.air ? 'on' : ''}">🫧 ${T('氧氣還很多', 'Air to spare')}</li></ul>`}</div>
          ${dv.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : dv.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[dv.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[dv.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再潛一次（拿更多星星）', 'Dive again (for more stars)')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：把牠們的旅行連起來 →', 'Next: join up their journeys →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再潛一次', 'Dive again')}</button>`}` : ''}
        ${st === 'fail' ? `${dv.photos.length ? `<div class="sheet" aria-label="${T('你拍的照片', 'Your photos')}">${dv.photos.slice(-6).map((p) => polaroid(p, 'tiny')).join('')}</div>` : ''}
          ${dv.result === 'dup' ? `<div class="twins"><div><canvas width="90" height="90" data-twin="${dv.truth}" aria-hidden="true"></canvas><span>${L(nameOf(dv.truth))}</span></div><b>=</b><div><canvas width="90" height="90" data-twin="${dv.truth}" aria-hidden="true"></canvas><span>${T('「新面孔」？', '“Newcomer”?')}</span></div></div>` : ''}
          <button class="cta" id="retry" type="button">🤿 ${T('再潛一次', 'Dive again')}</button>${dv.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${dv.lv === i}" ${i > top || busy() ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${starHtml(best[i] || 0)}</button>`).join('')}</div>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-cand]').forEach((b) => { thumb(b.querySelector('canvas'), b.dataset.cand); b.onclick = () => pick(b.dataset.cand); });
      panel.querySelectorAll('[data-twin]').forEach((c) => thumb(c, c.dataset.twin));
      panel.querySelectorAll('[data-name]').forEach((b) => { b.onclick = () => nameIt(+b.dataset.name); });
      $('#go')?.addEventListener('click', () => startDive());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(dv.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('map'));
      $('#snap')?.addEventListener('click', snap);
      $('#hint')?.addEventListener('click', hint);
      $('#new')?.addEventListener('click', declareNew);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      diveKey = ''; hitKey = ''; updateDive();
    } else {
      const st = stops(), order = [2, 0, 3, 1], done = jr.next >= st.length && !jr.anim, total = M.totalKm(jr.id), all = trips.length >= M.JOURNEYS.length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${mapTalk()}</p></div>
        <div class="trips" role="group" aria-label="${T('選一隻鯨鯊', 'Choose a shark')}">${M.JOURNEYS.map((j) => `<button type="button" id="t-${j.shark}" data-trip="${j.shark}" aria-pressed="${jr.id === j.shark}">🦈 ${L(nameOf(j.shark))}${trips.includes(j.shark) ? ' ✓' : ''}</button>`).join('')}</div>
        <ul class="log" aria-label="${T('被拍到的紀錄', 'Sighting records')}">${order.map((i) => { const [key, year] = st[i], seen = i < jr.next; return `<li><button type="button" id="p-${key}" data-place="${key}" class="${seen ? 'seen' : ''}" ${seen ? 'disabled' : ''}><b>${year}</b><span>${L(M.PLACES[key].name)}</span><i>${seen ? `✓ ${T(`第 ${i + 1} 站`, `Stop ${i + 1}`)}` : ''}</i></button></li>`; }).join('')}</ul>
        <div class="meters"><div class="meter"><span>${T('連起來的路', 'Distance joined')}</span><b id="m-km">${fmt(M.roundTo(kmSoFar(), 10))} <small>${T('公里', 'km')}</small></b></div>
          <div class="meter"><span>${T('圖釘', 'Pins')}</span><b>${Math.min(jr.next, st.length)} <small>/ ${st.length}</small></b></div></div>
        ${done ? `<div class="result"><div class="head"><span class="big">🗺️</span><h3>${T(`${nameOf(jr.id)[0]}的旅行`, `${nameOf(jr.id)[1]}'s journey`)}${jr.fresh ? `<span class="new">${T('完成！', 'Done!')}</span>` : ''}<small>${st[0][1]} → ${st[st.length - 1][1]}${jr.wrong === 0 ? T('・一次都沒點錯 ⭐', ' · no wrong taps ⭐') : ''}</small></h3></div>
          <p>${T(`四個地方用直線連起來大約 <b class="tall">${fmt(M.roundTo(total))} 公里</b>，差不多是繞地球 ${Math.round((total / M.EARTH_ROUND) * 100)}% 圈。真的鯨鯊不會走直線，游的路只會更長。`, `Joined by straight lines, the four places are about <b class="tall">${fmt(M.roundTo(total))} km</b> apart, around ${Math.round((total / M.EARTH_ROUND) * 100)}% of the way round the Earth. A real whale shark does not swim in straight lines, so its path is even longer.`)}</p>
          <p class="real">📍 ${L(TRIP_FACTS[jr.id])}</p></div>` : ''}
        ${all ? `<div class="badge"><span class="big">🌏</span><b>${T('環球鯨鯊偵探', 'Ocean-wide shark detective')}</b><span>${T('三趟旅行都連好了！', 'All three journeys joined!')}</span></div>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">${M.JOURNEYS.map((j) => `<li class="${trips.includes(j.shark) ? 'done' : ''}">${T(`連好${nameOf(j.shark)[0]}的旅行`, `Join up ${nameOf(j.shark)[1]}'s journey`)}<em>${M.journey(j.shark).stops[0][1]}–${M.journey(j.shark).stops[3][1]}</em></li>`).join('')}</ul>
        <p class="dex-hint">${T('旅行紀錄是為了這個遊戲編出來的；地點都是真的有鯨鯊出沒的地方。', 'The sighting records were made up for this game. The places are all real whale shark spots.')}</p>`;
      panel.querySelectorAll('[data-trip]').forEach((b) => { b.onclick = () => chooseTrip(b.dataset.trip); });
      panel.querySelectorAll('[data-place]').forEach((b) => { b.onclick = () => visit(b.dataset.place); });
      canvas?.setAttribute('aria-label', T('世界地圖，上面有寫著年份的圖釘，標出這隻鯨鯊被拍到的地方。', 'A world map with pins showing the years and places where this whale shark was photographed.'));
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { dv.showRec = dv.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let diveKey = '', hitKey = '';
  function updateDive() {
    if (tab !== 'dive' || !$('#talk')) return;
    const talk = diveTalk(), ok = dv.stage === 'shoot' && dv.preview && dv.preview.ok;
    const key = `${talk}|${ok}|${dv.stage}|${Math.ceil(dv.air)}|${dv.shots}`;
    if (key !== diveKey) {
      diveKey = key;
      if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
      $('#snap')?.classList.toggle('alert', !!ok);
      const a = $('#m-air'); if (a) { a.innerHTML = `${Math.ceil(dv.air)} <small>${T('秒', 's')}</small>`; a.classList.toggle('low', dv.air / lvNow().oxygen < 0.2); }
      const s = $('#m-shots'); if (s) s.textContent = dv.shots;
      canvas?.setAttribute('aria-label', dv.stage === 'match' ? T('圓形的比對台：白點是照片上的斑點，藍圈是候選鯨鯊的斑點。轉動照片讓它們重疊。', 'A round matching dial: white dots are the spots in the photo, blue rings are the spots of the chosen shark. Turn the photo so they overlap.') : T(`海裡有鯨鯊游過。氧氣 ${Math.ceil(dv.air)} 秒，還能拍 ${dv.shots} 張，認出 ${dv.done.length} 隻。`, `Whale sharks swim past under water. Air ${Math.ceil(dv.air)} s, ${dv.shots} shots left, ${dv.done.length} identified.`));
    }
    if (dv.stage === 'match' && $('#m-hit')) {
      const h = dv.cand ? M.hits(dv.photo, dv.cand, dv.angle) : [], n = h.filter(Boolean).length, k2 = `${dv.cand}|${n}`;
      if (k2 !== hitKey) { hitKey = k2; $('#m-hit').innerHTML = dv.cand ? `${n} <small>/ ${h.length}</small>` : '–'; $('#m-hitbar').style.width = dv.cand ? `${(n / h.length) * 100}%` : '0%'; }
    }
  }
  const noteText = () => (tab === 'map' ? T('示意圖；直線只是把地點連起來，不是真的路線', 'Illustration: the lines only join the places and are not real routes') : T('示意圖：鯨鯊、名字和斑點是遊戲編的', 'Illustration: the sharks, names and spots are made up'));
  function setTab(next) {
    if (tab === next) return;
    if (busy()) resetDive();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'dive' ? 'none' : 'manipulation';
    $('#note').textContent = noteText();
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };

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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('星空密碼和環球旅行家', 'The star code and the ocean traveller')}</p>
          <h1>${T('鯨鯊偵探：<em>牠是誰</em>？<em>游去哪</em>？', 'Whale shark detective: <em>who is it</em>, and <em>where did it go</em>?')}</h1>
          <p class="sub">${T('潛下水，在鯨鯊游走前拍下牠的「身分證」，轉一轉對上斑點認出牠是誰，再把牠去過的地方連起來。', 'Dive in, snap a whale shark’s “ID card” before it swims away, turn the photo to match the spots and find out who it is, then join up the places it has been.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="dive" aria-selected="${tab === 'dive'}"><span class="n">1</span><span class="t">📸 ${T('水下快拍', 'Underwater snap')}<small>${T('對準身分證，拍！', 'Aim at the ID patch and snap!')}</small></span></button>
          <button type="button" role="tab" data-tab="map" aria-selected="${tab === 'map'}"><span class="n">2</span><span class="t">🗺️ ${T('旅行地圖', 'Journey map')}<small>${T('把圖釘照年份連起來', 'Join the pins in order')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('海底和地圖', 'Under the sea and the map')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="note"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('鯨鯊偵探的三個祕密', 'Three secrets of a whale shark detective')}</h2>
          <div class="steps">
            <article><div class="ico">🪪</div><h3>${T('身分證在左邊', 'The ID card is on the left')}</h3><p>${T('每隻鯨鯊的斑點都不一樣，就像指紋。科學家約好都拍<b>左邊、鰓的後面、胸鰭上方</b>那一塊，因為左右兩邊的斑點不一樣；還要游到牠的正旁邊拍，斜著拍斑點會變形。', 'Every whale shark has different spots, like a fingerprint. Scientists agree to photograph the patch on the <b>left side, behind the gills and above the fin</b>, because the two sides differ. They swim right alongside, because a slanted photo distorts the spots.')}</p></article>
            <article><div class="ico">🔭</div><h3>${T('借用看星星的方法', 'A trick borrowed from stargazers')}</h3><p>${T('照片不管怎麼轉、拍得近還是遠，斑點排成的三角形形狀都不會變。科學家借用天文學家比對星星的方法，讓電腦從幾千隻鯨鯊裡找出最像的幾隻，再由人親眼確認。', 'However a photo is turned, near or far, the triangles made by the spots keep their shape. Scientists borrowed a method astronomers use to compare stars, so a computer can pick the most likely sharks out of thousands before a person checks by eye.')}</p></article>
            <article><div class="ico">🌏</div><h3>${T('游過大半個太平洋的安妮', 'Anne, who crossed most of the Pacific')}</h3><p>${T(`2011 年 9 月 16 日，科學家在巴拿馬科伊巴島幫一隻叫安妮的鯨鯊裝上衛星追蹤器。${M.ANNE_DAYS} 天後，牠出現在馬里亞納海溝附近，游了大約 ${M.ANNE_KM.toLocaleString('zh-TW')} 公里，等於繞了半個地球。`, `On 16 September 2011, at Coiba Island in Panama, scientists fitted a whale shark called Anne with a satellite tag. ${M.ANNE_DAYS} days later she turned up near the Mariana Trench, having swum about ${M.ANNE_KM.toLocaleString('en-US')} km, halfway round the Earth.`)}</p></article>
          </div>
          <p class="more">${T('還沒玩過嗎？', 'Not played it yet?')} <a href="../filter/">${T('鯨鯊的大嘴和星空密碼：當一隻鯨鯊吃飯，學會用三角形認斑點', "The whale shark's giant mouth and star code: feed like a whale shark and learn to match spots with triangles")}</a></p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：獨一無二的星空密碼、借用天文學的辨識方法，還有游上萬公里的環球旅行家。', 'This experiment game goes with this episode of Science Good Listen: the one-of-a-kind star code, an identification method borrowed from astronomy and travellers that swim tens of thousands of kilometres.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽故事', 'Listen on Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); $('#note').textContent = noteText();
    canvas.style.touchAction = tab === 'dive' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let drag = null;
    const aimAt = (e) => { const [x, y] = toWorld(e); ptr.touch = e.pointerType !== 'mouse'; ptr.wx = x; ptr.wy = y; setFrame(x, y - (ptr.touch ? 60 / cam.s : 0)); };
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'dive') {
        if (dv.stage === 'ready') { startDive(); return; }
        if (dv.stage === 'shoot' && !dv.demo) { ac(); ptr.down = true; ptr.id = e.pointerId; dv.hist = []; aimAt(e); dv.hist = []; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        else if (dv.stage === 'match' && !dv.demo) { ac(); drag = { a0: Math.atan2(y - CY, x - CX), angle0: dv.angle }; dv.spinTo = null; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else { let bestPin = null, bd = 24; for (const [key] of stops()) { const [px, py] = pinAt(key), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; bestPin = key; } } if (bestPin) visit(bestPin); }
    };
    canvas.onpointermove = (e) => {
      if (tab !== 'dive') return;
      if (dv.stage === 'shoot' && !dv.demo && (ptr.down || e.pointerType === 'mouse')) aimAt(e);
      else if (drag && dv.stage === 'match') { const [x, y] = toWorld(e); dv.angle = wrap(drag.angle0 + Math.atan2(y - CY, x - CX) - drag.a0); dv.moved = true; }
    };
    canvas.onpointerup = () => {
      if (ptr.down) { ptr.down = false; snap(); }
      if (drag && dv.best && dv.cand && dv.best.score >= M.MATCH && Math.abs(wrap(dv.best.angle - dv.angle)) < 0.16) dv.spinTo = dv.best.angle;   // 差一點點就幫忙對準
      drag = null;
    };
    canvas.onpointercancel = () => { ptr.down = false; drag = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：拍照時方向鍵移動取景框、空白鍵拍；比對時 ← → 轉動照片
  window.addEventListener('keydown', (e) => {
    if (tab !== 'dive' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-cand], [data-name], #hint, #new')) return;
    if (dv.stage === 'shoot' && !dv.demo) {
      const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (k) { if (k[0]) keys.x = k[0]; if (k[1]) keys.y = k[1]; e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) snap(); e.preventDefault(); }
    } else if (dv.stage === 'match' && !dv.demo && onBody) {
      if (e.key === 'ArrowLeft') { turn(-0.035); e.preventDefault(); } else if (e.key === 'ArrowRight') { turn(0.035); e.preventDefault(); }
    } else if (dv.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startDive(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if ((e.key === 'ArrowLeft' && keys.x < 0) || (e.key === 'ArrowRight' && keys.x > 0)) keys.x = 0;
    if ((e.key === 'ArrowUp' && keys.y < 0) || (e.key === 'ArrowDown' && keys.y > 0)) keys.y = 0;
  });
  window.addEventListener('blur', () => { keys.x = keys.y = 0; ptr.down = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[viewKey()], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'dive') { stepDive(dt); if (viewKey().startsWith('match')) drawMatch(); else drawShoot(); } else { stepMap(dt); drawMap(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) dv.lv = unlockedLevel();
  resetDive();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__spotid = { dv, jr, M, startDive, retry, demo, snap, setFrame, pick, turn, hint, declareNew, nameIt, selectLevel, setTab, chooseTrip, visit, pinAt, CX, CY, play(i) { if (i !== undefined) { dv.lv = i; } resetDive(); startDive(); dv.auto = true; }, get best() { return best; }, get records() { return records; }, get cleared() { return cleared; }, get trips() { return trips; }, get cam() { return cam; } };
})();
