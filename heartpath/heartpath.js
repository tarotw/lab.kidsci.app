'use strict';
// 心導管大冒險——把卡通導管從手肘的靜脈推進右心房（導管之路），再帶小紅血球走一圈心臟的四個房間（心臟四個房間）。規則和數字來自 heartpath-model.js。
(() => {
  const C = window.CONFIG, M = window.HeartpathModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'path';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    arm: { ico: '💪', name: ['手臂的靜脈', 'The arm vein'], short: ['手臂', 'Arm'] },
    shoulder: { ico: '↪️', name: ['肩膀的急轉彎', 'Sharp bends at the shoulder'], short: ['肩膀', 'Shoulder'] },
    fork: { ico: '🔀', name: ['分岔路口', 'The forks'], short: ['分岔', 'Forks'] },
    heart: { ico: '💓', name: ['進到跳動的心臟', 'Into the beating heart'], short: ['心臟', 'Heart'] },
    forssmann: { ico: '🩻', name: ['1929：福斯曼的實驗', '1929: Forssmann’s experiment'], short: ['1929', '1929'] },
  };
  const ZONE = {
    arm: ['手肘和上臂的靜脈', 'the vein in the elbow and upper arm'],
    armpit: ['腋下的靜脈', 'the vein in the armpit'],
    subclav: ['鎖骨下面的靜脈', 'the vein under the collarbone'],
    brachio: ['胸口上面的大靜脈', 'the big vein at the top of the chest'],
    svc: ['上腔靜脈（快到心臟了）', 'the superior vena cava (nearly at the heart)'],
    ra: ['右心房', 'the right atrium'],
    rv: ['右心室（太遠了）', 'the right ventricle (too far)'],
  };
  const BRANCH = {
    arm: ['🖐 手臂的小靜脈', '🖐 A small arm vein'],
    neck: ['🧠 頸靜脈：往頭', '🧠 Jugular vein: to the head'],
    right: ['💪 往右手臂', '💪 To the right arm'],
    ivc: ['🦵 下腔靜脈：往肚子和腳', '🦵 Inferior vena cava: to the belly and legs'],
  };
  const SAFETY = ['福斯曼的做法很危險！現在的醫學研究有倫理規範，<b>不可以拿自己或別人做實驗，小朋友絕對不要模仿</b>。', 'What Forssmann did was dangerous! Medical research today follows ethics rules: <b>never experiment on yourself or anyone else, and never copy this</b>.'];
  const READY = {
    arm: ['這是畫出來的卡通導管。<b>按住畫面</b>，管子就往前推；<b>手指往左右</b>，尖端就往那邊偏。沿著血管走到上面！' + ' ' + '<small>⚠️ ' + SAFETY[0] + '</small>', 'This is a cartoon catheter. <b>Hold the screen</b> to push the tube forward and <b>move your finger left or right</b> to steer the tip. Follow the vein to the top! <small>⚠️ ' + SAFETY[1] + '</small>'],
    shoulder: ['到肩膀了，彎變得好急！管子硬硬的，<b>轉彎時會往外側跑</b>，推越快跑越多。<b>彎道前先放慢</b>，手指往彎的<b>內側</b>帶。', 'The bends get sharp at the shoulder! The tube is stiff, so <b>on a bend it drifts to the outside</b>, and the faster you push the more it drifts. <b>Slow down before a bend</b> and steer to the <b>inside</b>.'],
    fork: ['前面有<b>分岔路口</b>！看小紅血球往哪裡游：靜脈的血一路<b>流回心臟</b>，跟著血流走就對了。血<b>迎面</b>流過來的岔路是錯的路，進去了就<b>拉回來</b>。', '<b>Forks</b> ahead! Watch where the red blood cells swim: vein blood flows <b>back to the heart</b>, so go with the flow. A branch where blood comes <b>at you</b> is the wrong way. If you slip in, <b>pull back</b>.'],
    heart: ['快到心臟了！心臟每跳一下，就會把管子尖端<b>推一下</b>。慢慢推，停在<b>綠色框框（右心房）</b>，再按<b>📸 照 X 光</b>確認。推太深會跑進右心室！', 'Nearly at the heart! Each heartbeat <b>knocks</b> the tip sideways. Push gently, stop in the <b>green box (the right atrium)</b> and press <b>📸 X-ray</b> to check. Push too deep and you end up in the right ventricle!'],
    forssmann: ['1929 年，年輕醫師福斯曼把 <b>65 公分</b>的管子從自己的手肘放進去。手術室裡沒有 X 光，所以一開始<b>看不到 X 光螢幕</b>，到了鎖骨要先<b>走到 X 光室</b>。全部的難關都在這裡！', 'In 1929 the young doctor Forssmann put a <b>65-centimetre</b> tube into his own elbow. There was no X-ray in the operating room, so at first you <b>cannot see the X-ray screen</b>; at the collarbone you must <b>walk to the X-ray room</b>. Every challenge is here!'],
  };
  const FAIL = {
    poke: ['<b>痛痛！戳到血管壁了！</b>推太快又撞到牆，血管壁快被戳破了。', '<b>Ouch! You poked the vein wall!</b> You pushed too fast into the wall and nearly tore it.'],
    wrong: ['<b>走錯路了！</b>這條岔路的血是迎面流過來的（逆流），它不會通到心臟。', '<b>Wrong way!</b> The blood in this branch was coming at you, so it does not lead to the heart.'],
    far: ['<b>推太深了！</b>管子穿過三尖瓣跑進右心室，心臟被搔癢，撲通撲通亂跳（心律不整）！', '<b>Too deep!</b> The tube slipped through the tricuspid valve into the right ventricle, the heart got tickled and its beat went wild (an irregular heartbeat)!'],
  };
  const FIX = {
    poke: ['改進：<b>彎道前放開</b>讓管子慢下來，手指往彎的<b>內側</b>帶；左上角的<b>痛痛值</b>變黃就放慢。', 'Fix: <b>let go before a bend</b> to slow down, and steer to the <b>inside</b> of the bend. When the <b>ouch meter</b> at the top left turns yellow, slow down.'],
    wrong: ['改進：快到分岔口時，看<b>綠色的「順流」箭頭</b>，把尖端帶到那一邊。走錯了就手指往下拉，或按<b>⏪ 拉回</b>。', 'Fix: near a fork, look for the <b>green “with the flow” arrow</b> and steer the tip that way. If you slip in, drag your finger down or press <b>⏪ Pull back</b>.'],
    far: ['改進：一進到<b>綠色框框</b>就放開，等管子停下來，馬上按<b>📸 照 X 光</b>。', 'Fix: as soon as you are in the <b>green box</b>, let go, wait for the tube to stop and press <b>📸 X-ray</b> right away.'],
  };
  const CLEAR = {
    arm: ['<b>過了手臂！</b>手臂的靜脈裡有一個個小門（靜脈瓣），只往心臟的方向開，管子往心臟走，門就讓你過。', '<b>Through the arm!</b> Arm veins have little doors (valves) that only open towards the heart, so a tube heading for the heart can pass.'],
    shoulder: ['<b>急轉彎也過了！</b>管子越硬、推越快，轉彎就越容易撞到牆。真的醫師也是一點一點慢慢推。', '<b>You got round the sharp bends!</b> The stiffer the tube and the faster you push, the easier it hits the wall. Real doctors push a little at a time, too.'],
    fork: ['<b>每個路口都選對了！</b>靜脈的血從全身流回心臟，所以從手臂的靜脈<b>跟著血流走</b>，就會到心臟。', '<b>You chose right at every fork!</b> Vein blood flows from all over the body back to the heart, so going <b>with the flow</b> from an arm vein takes you to the heart.'],
    heart: ['<b>X 光片上看到了：管子在右心房！</b>身體的血從上腔靜脈流進右心房，福斯曼的管子就是停在這裡。', '<b>The X-ray shows it: the tube is in the right atrium!</b> Blood from the body flows down the superior vena cava into the right atrium, and that is exactly where Forssmann’s tube stopped.'],
    forssmann: ['<b>你完成了 1929 年的實驗路線！</b>福斯曼拍下世界上第一張管子在活人心臟裡的 X 光片。他被人笑了好多年，27 年後（1956 年）才得到諾貝爾獎。但他的做法很危險，現在<b>絕對不可以</b>這樣做！', '<b>You followed the 1929 route!</b> Forssmann took the first X-ray of a tube inside a living person’s heart. He was laughed at for years and won the Nobel Prize only 27 years later, in 1956. But what he did was dangerous and must <b>never</b> be done today!'],
  };
  const REC = {
    nurse: { ico: '🚫', name: ['沒有被允許的實驗', 'An experiment nobody allowed'], text: ['福斯曼的主任不准他做。管消毒器材的護理師格爾妲答應幫忙，條件是做在她身上；結果福斯曼把管子放進了自己的手臂。這樣做非常危險，現在的研究要經過倫理審查和同意，絕對不可以這樣做！', 'Forssmann’s chief said no. Nurse Gerda, who looked after the sterile instruments, agreed to help if he did it on her; instead he put the tube into his own arm. It was very dangerous. Today research needs an ethics review and consent, and this must never be done!'], how: ['失敗一次', 'Fail once'], date: ['1929', '1929'] },
    circus: { ico: '🎪', name: ['像馬戲團的把戲？', 'A circus trick?'], text: ['有名的外科醫師紹爾布魯赫說，這種把戲比較適合馬戲團，不適合正經的醫院。福斯曼後來離開心臟研究，改當泌尿科醫師。', 'The famous surgeon Ferdinand Sauerbruch said tricks like this belonged in a circus, not a proper hospital. Forssmann later left heart research and became a urologist.'], how: ['過第 3 關', 'Clear level 3'], date: ['1929', '1929'] },
    xray: { ico: '🩻', name: ['第一張心導管 X 光片', 'The first catheter X-ray'], text: ['他帶著手臂裡的管子走到 X 光室，X 光片上看得到管子尖端在右心房。1929 年 11 月，他把照片和報告登在醫學期刊上。', 'He walked to the X-ray room with the tube in his arm, and the X-ray showed its tip in his right atrium. In November 1929 he published the picture and his report in a medical journal.'], how: ['過第 4 關', 'Clear level 4'], date: ['1929', '1929'] },
    nobel: { ico: '🏅', name: ['27 年後的諾貝爾獎', 'A Nobel Prize 27 years later'], text: ['1940 年代，美國的庫南德和理查茲把心導管變成安全、能幫助病人的檢查方法。1956 年，他們和福斯曼三個人一起得到諾貝爾生理醫學獎。', 'In the 1940s André Cournand and Dickinson Richards in the USA turned the heart catheter into a safe test that helps patients. In 1956 the three of them, with Forssmann, shared the Nobel Prize in Physiology or Medicine.'], how: ['過第 5 關', 'Clear level 5'], date: ['1956', '1956'] },
    today: { ico: '❤️', name: ['今天的心導管', 'Heart catheters today'], text: ['現在的心導管在導管室由醫療團隊做，先麻醉，管子常從手腕或大腿根部的血管進去，用 X 光帶路。可以檢查心臟，還能用小氣球和支架把塞住的血管撐開。', 'Today a medical team does heart catheterization in a cath lab. The skin is numbed, the tube usually goes in at the wrist or the top of the leg, and X-rays show the way. It can check the heart and even open blocked blood vessels with a tiny balloon and a stent.'], how: ['完成心臟四個房間', 'Finish the heart’s four rooms'], date: ['今天', 'Today'] },
  };
  // 心臟四個房間
  const STOP = {
    body: { ico: '🧍', name: ['全身', 'Body'] },
    ra: { ico: '🫀', name: ['右心房', 'Right atrium'] },
    rv: { ico: '🫀', name: ['右心室', 'Right ventricle'] },
    lung: { ico: '🫁', name: ['肺', 'Lungs'] },
    la: { ico: '🫀', name: ['左心房', 'Left atrium'] },
    lv: { ico: '🫀', name: ['左心室', 'Left ventricle'] },
  };
  const ARRIVE = {
    ra: ['到了<b>右心房</b>！從全身回來的血先到這裡。福斯曼的管子就是停在這個房間。', 'The <b>right atrium</b>! Blood coming back from the body arrives here first. This is the room Forssmann’s tube reached.'],
    rv: ['<b>右心室</b>：門（三尖瓣）只往下開。右心室用力一擠，要把血送去哪裡呢？', 'The <b>right ventricle</b>: the door (tricuspid valve) only opens downwards. When it squeezes, where does it send the blood?'],
    lung: ['到<b>肺</b>了！吸進來的氧氣跑進血裡，小紅血球變成<b>鮮紅色</b>，帶滿氧氣。', 'The <b>lungs</b>! Oxygen you breathe in goes into the blood and the red blood cell turns <b>bright red</b>, full of oxygen.'],
    la: ['<b>左心房</b>：帶著氧氣的血從肺回到心臟的左邊。', 'The <b>left atrium</b>: oxygen-rich blood comes back from the lungs to the left side of the heart.'],
    lv: ['<b>左心室</b>的牆最厚、力氣最大，因為它要把血送到全身。', 'The <b>left ventricle</b> has the thickest wall and the most power, because it pumps blood to the whole body.'],
    body: ['送到<b>全身</b>了！手、腳和大腦用掉氧氣，小紅血球變回<b>暗紅色</b>，再從靜脈流回心臟。', 'Out to the <b>body</b>! Hands, feet and brain use up the oxygen, the cell turns <b>dark red</b> again and flows back to the heart through the veins.'],
  };
  const HINT = {
    body: ['從身體回來的血，先回到心臟的<b>右心房</b>。', 'Blood coming back from the body goes first to the heart’s <b>right atrium</b>.'],
    ra: ['右心房的血往下流到<b>右心室</b>。', 'Blood in the right atrium flows down to the <b>right ventricle</b>.'],
    rv: ['右心室把血送去<b>肺</b>拿氧氣。', 'The right ventricle sends blood to the <b>lungs</b> to pick up oxygen.'],
    lung: ['拿到氧氣的血回到心臟的<b>左心房</b>。', 'Blood with oxygen comes back to the heart’s <b>left atrium</b>.'],
    la: ['左心房的血往下到<b>左心室</b>。', 'Blood in the left atrium goes down to the <b>left ventricle</b>.'],
    lv: ['左心室力氣最大，把血送到<b>全身</b>。', 'The left ventricle is the strongest and pumps blood to the <b>whole body</b>.'],
  };
  const NOPE = {
    valve: ['<b>砰！不能倒著走。</b>血只會往前流，心臟裡的瓣膜是只往前開的門。', '<b>Bang! No going backwards.</b> Blood only flows forwards, and the heart’s valves are doors that only open one way.'],
    wall: ['<b>撞到牆了！</b>心臟左右兩邊中間有一道牆（中隔），血不能直接穿過去。', '<b>You hit a wall!</b> A wall (the septum) separates the left and right sides of the heart, so blood cannot cross straight over.'],
    order: ['<b>不對喔！</b>', '<b>Not that way!</b>'],
    same: ['<b>已經在這裡了！</b>', '<b>You are already here!</b>'],
  };
  const QUIZ_TEXT = {
    room: { q: ['福斯曼的管子到了哪一個房間？點點看！', 'Which room did Forssmann’s tube reach? Tap it!'] },
    vein: { q: ['為什麼管子從手臂的靜脈放進去，會走到右心房？', 'Why does a tube put into an arm vein end up in the right atrium?'],
      a: [['靜脈的血一路流回心臟的右心房，跟著血流走就到了', 'Vein blood flows all the way back to the right atrium, so going with the flow gets you there'], ['手臂的血管是直的，直直通到心臟', 'The arm’s blood vessels are straight and lead straight to the heart'], ['動脈和靜脈是同一條血管', 'Arteries and veins are the same tube']],
      why: ['對！全身的靜脈都把血送回心臟。今天的醫師也會從靜脈把管子送到右心。', 'Yes! Veins all over the body carry blood back to the heart. Doctors today also reach the right side of the heart through a vein.'] },
    today: { q: ['今天的心導管常常從哪裡放進去？', 'Where does a heart catheter usually go in today?'],
      a: [['從嘴巴吞下去', 'It is swallowed through the mouth'], ['手腕或大腿根部的血管，用 X 光帶路', 'A blood vessel at the wrist or the top of the leg, guided by X-rays'], ['直接從胸口戳進去', 'Straight through the chest']],
      why: ['對！由醫療團隊在導管室做，先麻醉，用 X 光看著管子走。', 'Right! A medical team does it in a cath lab: they numb the skin and watch the tube on X-ray.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-heartpath-records', []).filter((k) => REC[k]);
  let best = load('kidsci-heartpath-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let roomsDone = load('kidsci-heartpath-rooms', {}); if (typeof roomsDone !== 'object' || !roomsDone || Array.isArray(roomsDone)) roomsDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', held: { push: false, pull: false, left: false, right: false }, keys: { push: false, pull: false, left: false, right: false }, ptr: null, xrayReq: false, tries: 1, fails: 0, demo: false, auto: false, endT: 0, stars: 0, newBest: false, fresh: null, showRec: null, cam: { x: 0, y: 0, a: -Math.PI / 2 }, film: 0, filmInfo: null, flash: 0, lastZone: '', acc: 0, ouchT: 0, contactPt: null, cells: [], seen: {} };
  const hr = { at: 'body', oxy: false, move: null, round: 1, hops: 0, t0: null, clock: 0, wrong: null, wrongN: 0, nope: null, msg: null, q: 0, picked: null, qWrong: null, done: false, fastFail: false, tapStop: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-heartpath-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.62;
        audio.out.connect(comp).connect(a.destination);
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
    const a = ac(); if (!a || !audio.noise) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  function buzz() { tone('square', 180, 120, 0.22, 0.06); }
  /** 心跳聲：撲—通。 */
  function lubdub(gain = 0.5) { tone('sine', 70, 40, 0.16, gain); tone('sine', 85, 45, 0.12, gain * 0.7, 0.2); }
  function vibe(p) { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  let U = 50, OX = 0, OY = 0, ROT = 0, SHX = 0, SHY = 0;
  const VIEW = { x0: -370, x1: 370, y0: -315, y1: 325 };   // 心臟四個房間用的虛擬畫面
  let cam2 = { s: 1, ox: 0, oy: 0 };
  function fit() {
    if (tab === 'path') { U = clamp(ch / 8.2, 26, 82); OX = cw / 2; OY = ch * 0.66; ROT = -cg.cam.a - Math.PI / 2; return; }
    const top = 30, bot = 40, w = VIEW.x1 - VIEW.x0, h = VIEW.y1 - VIEW.y0, s = Math.min(cw / w, (ch - top - bot) / h);
    cam2 = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: top + (ch - top - bot) / 2 - (VIEW.y0 + h / 2) * s };
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  /** 導管之路：鏡頭跟著管子尖端轉，讓管子一直朝上。 */
  function worldP() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.translate(OX + SHX, OY + SHY); ctx.rotate(ROT); ctx.scale(U, U); ctx.translate(-cg.cam.x, -cg.cam.y); }
  function toS(x, y) { const dx = x - cg.cam.x, dy = y - cg.cam.y, c = Math.cos(ROT), s = Math.sin(ROT); return [OX + U * (dx * c - dy * s), OY + U * (dx * s + dy * c)]; }
  /** 心臟四個房間：虛擬畫面。 */
  function world2() { ctx.setTransform(dpr * cam2.s, 0, 0, dpr * cam2.s, dpr * (cam2.ox + SHX), dpr * (cam2.oy + SHY)); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 在螢幕座標 (px, py) 寫字，會自動留在畫面裡。 */
  function text(str, px, py, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(20,6,18,.85)', alpha = 1 } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(str).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const x = clamp(px, lo, Math.max(lo, hi)), y = clamp(py, size / 2 + 2, ch - size / 2 - 2);
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, x, y);
    ctx.fillStyle = color; ctx.fillText(str, x, y);
    ctx.globalAlpha = 1;
  }
  function floatText(str, big = false, y = 0.35) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${cw / 2}px`; el.style.top = `${ch * y + live.length * 36}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子（螢幕座標）：彩帶、火花 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.5; } else if (p.kind === 'spark') p.vy += 120 * dt;
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else { ctx.fillStyle = p.col || '#ffe08a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 420); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
  }
  function sparks(x, y, n = 6, col = '#ffb45c') { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.2, 0.5), col); } }

  // ---------- 玩法一：導管之路 ----------
  const DT = 1 / 120;
  const R = () => M.route(cg.lv);
  const lvNow = () => M.level(cg.lv);
  const FLOW = 2.3;   // 小紅血球游的速度（格／秒）
  function resetCells() {
    const r = R(), s0 = cg.s.s;
    cg.cells = [];
    for (let i = 0; i < 24; i++) cg.cells.push({ s: s0 - 6 + rnd(18), off: rnd(-0.75, 0.75), ph: rnd(6.28), eyes: i % 3 === 0, br: -1 });
    r.forks.forEach((f, j) => { for (let i = 0; i < 4; i++) cg.cells.push({ s: rnd(f.len + 2), off: rnd(-0.5, 0.5), ph: rnd(6.28), eyes: i === 0, br: j }); });
  }
  function resetPath() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, film: 0, filmInfo: null, flash: 0, ouchT: 0, contactPt: null, seen: {} });
    cg.held = { push: false, pull: false, left: false, right: false }; cg.keys = { push: false, pull: false, left: false, right: false }; cg.ptr = null; cg.xrayReq = false;
    const p = M.tipPos(R(), cg.s); cg.cam = { x: p.x, y: p.y, a: p.a }; cg.lastZone = M.zoneAt(R(), 0);
    parts.length = 0; resetCells();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetPath(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startPath(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetPath();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetPath(); startPath(); }
  function demo() { if (cg.stage === 'play') return; resetPath(); startPath(true); }
  function xray() { if (cg.stage !== 'play' || cg.demo || cg.auto) return; ac(); cg.xrayReq = true; }
  function finish(res) {
    const s = cg.s; cg.endT = 0;
    cg.held = { push: false, pull: false, left: false, right: false }; cg.keys = { push: false, pull: false, left: false, right: false }; cg.ptr = null;
    const [tx, ty] = toS(M.tipPos(R(), s).x, M.tipPos(R(), s).y);
    if (res === 'top') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(tx, ty - 20); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480); vibe([40, 40, 80]);
      floatText(lvNow().heart ? T('✓ 右心房！', '✓ Right atrium!') : T('過關！', 'Made it!'), true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-heartpath-stars', best); }
        const id = lvNow().id;
        if (id === 'fork') unlock('circus');
        if (id === 'heart') unlock('xray');
        if (id === 'forssmann') unlock('nobel');
      }
    } else {
      cg.stage = 'fail'; cg.fails++; shake = 0.5;
      if (res === 'poke') { tone('sawtooth', 300, 90, 0.4, 0.08); hiss(1800, 400, 0.3, 0.2); vibe([90, 40, 120]); floatText(T('痛痛！', 'Ouch!'), true); sparks(tx, ty, 14, '#ff8a8a'); }
      else if (res === 'wrong') { tone('triangle', 520, 260, 0.35, 0.12); setTimeout(() => tone('triangle', 300, 200, 0.3, 0.1), 220); vibe([60, 40, 60]); floatText(T('走錯路！', 'Wrong way!'), true); }
      else { for (let i = 0; i < 6; i++) setTimeout(() => lubdub(0.4), i * rnd(130, 260)); vibe([50, 30, 80, 30, 50, 60, 90]); floatText(T('撲通撲通亂跳！', 'Thump-thump-thump!'), true); }
      if (!cg.demo) unlock('nurse');
    }
    cg.result = res; renderPanel();
  }
  /** 手指（或滑鼠）在畫面上：在尖端前面＝往前推，手指往左右＝尖端往那邊偏；在尖端後面＝拉回來。 */
  function pointerInput() {
    const r = R(), t = M.tipPos(r, cg.s), [tx, ty] = toS(t.x, t.y);
    const c = Math.cos(ROT), s = Math.sin(ROT);
    const hx = Math.cos(t.a) * c - Math.sin(t.a) * s, hy = Math.cos(t.a) * s + Math.sin(t.a) * c;
    const nx = -hy, ny = hx;
    const fx = cg.ptr.x - tx, fy = cg.ptr.y - ty;
    const fwd = (fx * hx + fy * hy) / U, side = (fx * nx + fy * ny) / U;
    const lim = t.w - M.TIP_R - 0.04, aim = clamp(side * 0.7, -lim, lim);
    if (fwd < -0.9) return { pull: true, aim: 0 };
    return { push: true, aim };
  }
  function stepPath(dt) {
    stepParts(dt);
    const r = R();
    if (cg.stage === 'play') {
      let inp;
      if (cg.demo || cg.auto) inp = M.autopilot(cg.s, cg.lv);
      else {
        inp = { push: cg.held.push || cg.keys.push, pull: cg.held.pull || cg.keys.pull, xray: cg.xrayReq };
        const st = (cg.held.right || cg.keys.right ? 1 : 0) - (cg.held.left || cg.keys.left ? 1 : 0);
        if (cg.ptr) Object.assign(inp, pointerInput());
        else if (st) inp.steer = st;
      }
      cg.xrayReq = false;
      cg.acc += dt;
      let first = true;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        const before = cg.s;
        cg.s = M.step(cg.s, first ? inp : { ...inp, xray: false }, DT, cg.lv); first = false;
        const s = cg.s;
        if (s.xray) { cg.flash = 0.45; cg.film = s.xray.ok ? 0 : 2.2; cg.filmInfo = s.xray; tone('sine', 2400, 1800, 0.12, 0.06); hiss(5000, 3000, 0.25, 0.1); }
        if (s.br && !before.br) { buzz(); floatText(T('⚠️ 逆流！走錯路了', '⚠️ Against the flow!')); vibe(60); }
        if (!s.br && before.br) { pop(700, 0.08); floatText(T('↩ 回到主幹道', '↩ Back on the main vein')); }
        if (s.contact && !before.contact && Math.abs(s.v) > M.SAFE) { hiss(2200, 900, 0.18, 0.12); vibe(25); }
        if (s.contact && Math.abs(s.v) > M.SAFE && time - cg.ouchT > 1.4) { cg.ouchT = time; floatText(T('輕一點！', 'Gently!')); }
        if (s.kick > before.kick) { const near = lvNow().heart ? 0.45 : 0; if (near) lubdub(near); }
        if (s.walk > 0 && !(before.walk > 0)) { pop(500, 0.08); }
        if (before.walk > 0 && s.walk <= 0) { ding(); floatText(T('🩻 X 光螢幕打開了！', '🩻 The X-ray screen is on!')); }
        const z = s.br ? cg.lastZone : M.zoneAt(r, s.s);
        if (z !== cg.lastZone) { cg.lastZone = z; floatText(`📍 ${L(ZONE[z])}`); pop(z === 'ra' ? 900 : 640, 0.06); }
        if (s.res) { finish(s.res); break; }
      }
      // 心臟附近的心跳聲（沒有被推的時候也聽得到）
    } else if (cg.stage === 'fail' || cg.stage === 'top') cg.endT += dt;
    cg.film = Math.max(0, cg.film - dt); cg.flash = Math.max(0, cg.flash - dt);
    // 鏡頭跟著尖端
    const t = M.tipPos(r, cg.s), k = reduce ? 1 : 1 - Math.exp(-dt * 9), ka = reduce ? 1 : 1 - Math.exp(-dt * 3.2);
    cg.cam.x += (t.x - cg.cam.x) * k; cg.cam.y += (t.y - cg.cam.y) * k;
    let da = t.a - cg.cam.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    cg.cam.a += da * ka;
    // 小紅血球
    const s0 = cg.s.s;
    for (const c of cg.cells) {
      if (c.br < 0) {
        c.s += FLOW * dt * (M.zoneAt(r, clamp(c.s, 0, r.len)) === 'ra' ? 0.7 : 1);
        if (c.s > s0 + 11 || c.s > r.len) c.s = Math.max(0, s0 - 7) + rnd(1);
        else if (c.s < s0 - 7) c.s = s0 + 9 + rnd(2);
      } else {
        const f = r.forks[c.br];
        c.s -= FLOW * 0.8 * dt;
        if (c.s < -0.2) c.s = f.len + 2 + rnd(1);
      }
    }
    updatePath();
  }

  // ---------- 畫導管之路 ----------
  function edge(r, s, off) { const p = M.at(r, s), e = Math.min(0, s); return [p.x + Math.cos(p.a) * e - Math.sin(p.a) * off, p.y + Math.sin(p.a) * e + Math.cos(p.a) * off]; }
  function beatPulse() { const ph = (cg.s.t % M.BEAT) / M.BEAT; return ph < 0.2 ? Math.sin((ph / 0.2) * Math.PI) : 0; }
  const isHeartZone = (z) => z === 'ra' || z === 'rv';
  function wDraw(r, s) { const p = M.at(r, s); return isHeartZone(p.z) ? p.w * (1 - 0.08 * beatPulse()) : p.w; }
  /** 主幹道的一段管子：extra＞0 畫血管壁（外圈），extra＝0 畫裡面。 */
  function tubePath(r, s0, s1, extra, k = 1) {
    ctx.beginPath();
    const st = 0.15;
    for (let s = s0; s <= s1 + 1e-6; s += st) { const [x, y] = edge(r, Math.min(s, s1), -(wDraw(r, s) * k + extra)); if (s === s0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    for (let s = s1; s >= s0 - 1e-6; s -= st) { const [x, y] = edge(r, Math.max(s, s0), wDraw(r, s) * k + extra); ctx.lineTo(x, y); }
    ctx.closePath();
  }
  function branchPath(r, f, u0, u1, extra, k = 1) {
    const b0 = M.branchAt(r, f, u0), b1 = M.branchAt(r, f, u1), nx = -Math.sin(b0.a), ny = Math.cos(b0.a), w = f.w * k + extra;
    ctx.beginPath(); ctx.moveTo(b0.x + nx * w, b0.y + ny * w); ctx.lineTo(b1.x + nx * w, b1.y + ny * w);
    ctx.arc(b1.x, b1.y, w, b0.a + Math.PI / 2, b0.a - Math.PI / 2, true);
    ctx.lineTo(b0.x - nx * w, b0.y - ny * w); ctx.closePath();
  }
  const VEIN_WALL = '#8c7bd8', HEART_WALL = '#e0607e', LUMEN = '#ffb3c2', LUMEN_HI = 'rgba(255,225,232,.55)';
  function drawPath() {
    const r = R(), s = cg.s, lv = lvNow();
    // 背景：身體裡面（軟軟的、一顆一顆的組織）
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#3a1430'); g.addColorStop(1, '#1f0a1c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    worldP();
    for (let i = 0; i < 26; i++) { const bx = Math.floor(cg.cam.x / 6) * 6 + ((i * 3.7) % 18) - 9, by = Math.floor(cg.cam.y / 6) * 6 + ((i * 5.3) % 18) - 9; ctx.fillStyle = i % 2 ? 'rgba(255,190,170,.05)' : 'rgba(255,230,200,.04)'; ctx.beginPath(); ctx.arc(bx, by, 0.9 + (i % 3) * 0.4, 0, 7); ctx.fill(); }
    const v0 = Math.max(cg.lv === 0 || lv.walk ? -4 : -9, s.s - 6.5), v1 = Math.min(r.len, s.s + 10.5);
    const raZ = r.zones.find((z) => z.z === 'ra'), split = raZ ? raZ.s0 : r.len + 1;
    const forks = r.forks.map((f, j) => ({ f, j })).filter(({ f }) => f.s > v0 - 3 && f.s < v1 + 3);
    // 外圈（血管壁）
    for (const { f } of forks) { ctx.fillStyle = f.name === 'ivc' ? HEART_WALL : VEIN_WALL; branchPath(r, f, -0.3, f.len + 2.5, 0.28); ctx.fill(); }
    if (v0 < split) { ctx.fillStyle = VEIN_WALL; tubePath(r, v0, Math.min(v1, split + 0.05), 0.28); ctx.fill(); }
    if (v1 > split) { ctx.fillStyle = HEART_WALL; tubePath(r, Math.max(v0, split), v1, 0.42); ctx.fill(); }
    // 裡面（血）
    for (const { f } of forks) { ctx.fillStyle = LUMEN; branchPath(r, f, -0.3, f.len + 2.5, 0); ctx.fill(); }
    ctx.fillStyle = LUMEN; tubePath(r, v0, v1, 0); ctx.fill();
    ctx.fillStyle = LUMEN_HI; tubePath(r, v0, v1, 0, 0.35); ctx.fill();
    // 流動的箭頭：主幹道往前（順流），岔路往外（逆流）
    const ph = (time * FLOW) % 1.6;
    ctx.lineWidth = 0.07; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let x = Math.floor(v0 / 1.6) * 1.6 + ph; x < v1; x += 1.6) { if (x < v0) continue; const [ex, ey] = edge(r, x, 0); chevron(ex, ey, M.at(r, x).a, 'rgba(255,255,255,.32)'); }
    for (const { f } of forks) for (let u = (f.len + 2) - ((time * FLOW * 0.8) % 1.2); u > 0.3; u -= 1.2) { const b = M.branchAt(r, f, u); chevron(b.x, b.y, b.a + Math.PI, 'rgba(255,90,90,.5)'); }
    // 靜脈瓣（手臂、腋下）：小門往心臟的方向開
    for (let vs = 2.2; vs < r.len; vs += 3.6) {
      if (vs < v0 || vs > v1) continue;
      const z = M.zoneAt(r, vs); if (z !== 'arm' && z !== 'armpit') continue;
      const p = M.at(r, vs), passed = s.s > vs - 0.15, open = passed ? 0.18 : 0.55 + 0.12 * Math.sin(time * 5 + vs);
      ctx.strokeStyle = '#7362c4'; ctx.lineWidth = 0.1;
      for (const side of [-1, 1]) {
        const bx = p.x - Math.sin(p.a) * side * p.w, by = p.y + Math.cos(p.a) * side * p.w;
        const ang = p.a - side * open, len = p.w * 0.55;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang) * len, by + Math.sin(ang) * len); ctx.stroke();
      }
    }
    // 心臟：三尖瓣、右心房目標框
    if (lv.heart) {
      if (r.valve > v0 && r.valve < v1) {
        const p = M.at(r, r.valve), w = wDraw(r, r.valve), ph2 = (s.t % M.BEAT) / M.BEAT, open = ph2 > 0.3 && ph2 < 0.9 ? 0.25 : 0.9;
        ctx.strokeStyle = '#fff0f4'; ctx.lineWidth = 0.14;
        for (const side of [-1, 1]) { const bx = p.x - Math.sin(p.a) * side * w, by = p.y + Math.cos(p.a) * side * w, ang = p.a - side * open; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang) * w * 0.8, by + Math.sin(ang) * w * 0.8); ctx.stroke(); }
      }
      const [t0, t1] = r.target;
      if (t1 > v0 && t0 < v1) {
        const inT = M.inTarget(r, s);
        ctx.strokeStyle = inT ? `rgba(91,226,138,${0.75 + 0.25 * Math.sin(time * 8)})` : 'rgba(91,226,138,.7)'; ctx.lineWidth = 0.09; ctx.setLineDash([0.3, 0.2]);
        ctx.beginPath();
        for (const side of [-1, 1]) { for (let x = t0; x <= t1 + 1e-6; x += 0.2) { const [ex, ey] = edge(r, x, side * (wDraw(r, x) - 0.2)); if (x === t0) ctx.moveTo(ex, ey); else ctx.lineTo(ex, ey); } }
        for (const x of [t0, t1]) { const [ax, ay] = edge(r, x, -(wDraw(r, x) - 0.2)), [bx, by] = edge(r, x, wDraw(r, x) - 0.2); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); }
        ctx.stroke(); ctx.setLineDash([]);
        if (inT) { const p = M.at(r, (t0 + t1) / 2); ctx.fillStyle = 'rgba(91,226,138,.10)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill(); }
      }
    }
    // 小紅血球
    for (const c of cg.cells) {
      let x, y, a, w;
      if (c.br < 0) { if (c.s < v0 - 1 || c.s > v1 + 1 || c.s < 0 || c.s > r.len) continue; const p = M.at(r, c.s); w = wDraw(r, c.s); a = p.a; [x, y] = edge(r, c.s, c.off * (w - 0.35)); }
      else { const f = r.forks[c.br]; if (f.s < v0 - 3 || f.s > v1 + 3 || c.s > f.len + 2.3) continue; const b = M.branchAt(r, f, c.s); a = b.a + Math.PI; x = b.x - Math.sin(b.a) * c.off * (f.w - 0.3); y = b.y + Math.cos(b.a) * c.off * (f.w - 0.3); }
      cell(x, y, a + Math.sin(time * 2 + c.ph) * 0.4, 0.26, c.eyes);
    }
    // 導管
    drawCatheter(r, s);
    // 標示：岔路的名字、分岔口的「順流／逆流」、右心房、右心室
    for (const { f } of forks) {
      const e = M.branchAt(r, f, f.len + 1.2), [ex, ey] = toS(e.x, e.y);
      if (ex > 20 && ex < cw - 20 && free(ex, ey)) text(L(BRANCH[f.name]), ex, ey, { size: narrow ? 11 : 12.5, color: '#ffd9df' });
      const ahead = f.s - s.s;
      if (cg.stage !== 'fail' && !s.br && ahead > -0.5 && ahead < 4.5) {
        const m = M.branchAt(r, f, 1.2), [mx, my] = toS(m.x, m.y), q = M.at(r, Math.min(r.len, f.s + 1.4)), [qx, qy] = toS(q.x, q.y);
        if (free(mx, my)) text(T('✗ 逆流', '✗ Against'), mx, my, { size: narrow ? 13 : 15, color: '#ff8a8a' });
        if (free(qx, qy)) text(T('✓ 順流', '✓ With flow'), qx, qy, { size: narrow ? 13 : 15, color: '#7dffaa' });
      }
    }
    if (cg.lv === 0 || lv.walk) { const [ex, ey] = edge(r, -1.2, 0), [px, py] = toS(ex, ey); if (free(px, py)) text(T('🩹 手肘：管子從這裡放進去', '🩹 Elbow: the tube goes in here'), px, py, { size: narrow ? 11 : 12.5, color: '#ffe2cc' }); }
    if (lv.heart) {
      const [t0, t1] = r.target, c = M.at(r, (t0 + t1) / 2), [cx, cy] = toS(c.x, c.y);
      if (free(cx, cy - U * 0.2)) text(T('🎯 右心房', '🎯 Right atrium'), cx, cy - U * 0.2, { size: narrow ? 13 : 15, color: '#c9ffd9' });
      const v = M.at(r, Math.min(r.len, r.valve + 1.6)), [vx, vy] = toS(v.x, v.y);
      if (free(vx, vy)) text(T('⚠️ 右心室：太遠了', '⚠️ Right ventricle: too far'), vx, vy, { size: narrow ? 11 : 12.5, color: '#ffc59a' });
    }
    // 尖端撞到牆：紅色的「！」
    const tp = M.tipPos(r, s), [tx, ty] = toS(tp.x, tp.y);
    if (cg.stage === 'play' && s.contact && Math.abs(s.v) > M.SAFE * 0.6) { if (Math.random() < 0.5) sparks(tx, ty, 2); }
    if (cg.stage === 'fail' && cg.result === 'poke') { text('🩹', tx, ty - 6, { size: 30, outline: 'rgba(0,0,0,0)' }); }
    if (cg.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      text('👆', OX + Math.sin(time * 1.6) * U * 0.6, OY - U * 2.4, { size: 34, outline: 'rgba(0,0,0,0)' });
      text(T('按住畫面往前推', 'Hold the screen to push'), OX, OY - U * 3.5, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.6 + 0.4 * k})` });
      text(T('← 手指往左右帶方向 →', '← Move your finger to steer →'), OX, OY - U * 1.5, { size: narrow ? 12 : 13.5, color: '#ffe2cc' });
    }
    if (cg.stage === 'play' && lv.heart && M.inTarget(r, s)) text(T('📸 現在照 X 光！', '📸 Take the X-ray now!'), tx, ty - U * 1.3, { size: narrow ? 16 : 19, color: `rgba(201,255,217,${0.65 + 0.35 * Math.sin(time * 7)})` });
    drawParts();
    hud();
    if (s.walk > 0) walkOverlay(1 - s.walk / M.WALK_T);
    if (cg.film > 0 && cg.filmInfo) filmOverlay(cg.filmInfo, Math.min(1, cg.film / 0.3), false);
    if (cg.stage === 'top' && lv.heart && cg.endT > 0.35) filmOverlay({ s: s.s, br: null, ok: true }, Math.min(1, (cg.endT - 0.35) / 0.3), true);
    if (cg.flash > 0) { screen(); ctx.fillStyle = `rgba(235,248,255,${cg.flash / 0.45 * 0.85})`; ctx.fillRect(0, 0, cw, ch); }
    if (cg.stage === 'fail' && cg.result === 'far') { screen(); ctx.fillStyle = `rgba(255,60,80,${0.18 * Math.abs(Math.sin(time * 9))})`; ctx.fillRect(0, 0, cw, ch); }
  }
  function chevron(x, y, a, col) {
    const c = Math.cos(a), s = Math.sin(a), k = 0.22;
    ctx.strokeStyle = col; ctx.beginPath();
    ctx.moveTo(x - c * k - s * k, y - s * k + c * k); ctx.lineTo(x + c * k * 0.6, y + s * k * 0.6); ctx.lineTo(x - c * k + s * k, y - s * k - c * k); ctx.stroke();
  }
  /** 小紅血球：中間凹下去的紅色圓餅，有些有眼睛。 */
  function cell(x, y, a, r, eyes) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#d92b45'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.82, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ef5a70'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.5, r * 0.4, 0, 0, 7); ctx.fill();
    if (eyes) { ctx.fillStyle = '#2a0a12'; ctx.beginPath(); ctx.arc(r * 0.35, -r * 0.28, r * 0.12, 0, 7); ctx.arc(r * 0.35, r * 0.28, r * 0.12, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawCatheter(r, s) {
    const pts = [];
    if (s.br) {
      const f = r.forks[s.br.i], dIn = f.side * (M.at(r, f.s).w * 0.5);
      for (let x = Math.max(0, f.s - 14); x <= f.s; x += 0.15) pts.push(edge(r, x, dIn * Math.exp(-(f.s - x) / 1.3)));
      for (let u = 0; u <= s.br.s + 1e-6; u += 0.12) { const b = M.branchAt(r, f, u), off = s.br.d * (u / Math.max(0.01, s.br.s)) + dIn * (1 - Math.min(1, u / 0.6)); pts.push([b.x - Math.sin(b.a) * off, b.y + Math.cos(b.a) * off]); }
    } else {
      for (let x = Math.max(0, s.s - 14); x < s.s; x += 0.15) pts.push(edge(r, x, s.d * Math.exp(-(s.s - x) / 1.3)));
      pts.push(edge(r, s.s, s.d));
    }
    if (pts.length < 2) pts.unshift(edge(r, 0, 0));
    const line = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
    line(0.36, '#6b5530'); line(0.25, '#fff2c6'); line(0.07, 'rgba(255,255,255,.8)');
    // 每 5 公分一條刻度
    if (!s.br) {
      const off = M.cmAt(cg.lv, 0);
      ctx.strokeStyle = '#6b5530'; ctx.lineWidth = 0.05;
      for (let cm = Math.ceil(M.cmAt(cg.lv, Math.max(0, s.s - 14)) / 5) * 5; cm < M.cmAt(cg.lv, s.s) - 0.3; cm += 5) {
        const x = cm / M.CM - off / M.CM; const d = s.d * Math.exp(-(s.s - x) / 1.3), [a1, b1] = edge(r, x, d - 0.13), [a2, b2] = edge(r, x, d + 0.13);
        ctx.beginPath(); ctx.moveTo(a1, b1); ctx.lineTo(a2, b2); ctx.stroke();
      }
    }
    const tp = M.tipPos(r, s), hot = cg.stage === 'play' && s.contact && Math.abs(s.v) > M.SAFE;
    if (hot || (cg.stage === 'fail' && cg.result === 'poke')) { ctx.fillStyle = `rgba(255,90,70,${0.35 + 0.25 * Math.sin(time * 20)})`; ctx.beginPath(); ctx.arc(tp.x, tp.y, 0.55, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#fff8dc'; ctx.strokeStyle = '#6b5530'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(tp.x, tp.y, M.TIP_R, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(148,223,225,.9)'; ctx.beginPath(); ctx.arc(tp.x - 0.06, tp.y - 0.06, 0.07, 0, 7); ctx.fill();
  }
  /** 畫面上的資訊框在哪裡（世界裡的字碰到它們就不畫，免得疊在一起）。 */
  function hudBox() {
    const w = narrow ? 70 : 92, h = clamp(ch * 0.3, 70, 170), mw = narrow ? 84 : cw < 600 ? 98 : 128, mh = Math.round(mw * 1.12);
    return { gx: 8, gy: 54, gw: w, gh: h + 54, bar: h, mx: cw - mw - 8, my: 54, mw, mh };
  }
  function free(px, py) {
    const b = hudBox();
    if (py < 50 || py > ch - 30) return false;
    if (px < b.gx + b.gw + 40 && py < b.gy + b.gh + 10) return false;
    if (px > b.mx - 40 && py < b.my + b.mh + 26) return false;
    return true;
  }
  /** 左上角：速度和血管壁痛痛值；右上角：X 光小螢幕；右下角：管子放進幾公分。 */
  function hud() {
    screen();
    const s = cg.s, lv = lvNow();
    text(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, cw / 2, 18, { size: narrow ? 13 : 15 });
    text(cg.demo ? T('👀 隊長示範', '👀 Captain demo') : T(`第 ${cg.tries} 次 · 卡通管子，不是真的`, `Try ${cg.tries} · a cartoon tube, not real`), cw / 2, 38, { size: 12, color: '#fff3d6' });
    screen();
    const HB = hudBox(), x0 = HB.gx, y0 = HB.gy, w = HB.gw, h = HB.bar, bw = narrow ? 18 : 24, b1 = narrow ? 8 : 12, b2 = narrow ? 40 : 54;
    ctx.fillStyle = 'rgba(20,6,18,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 54, 12); ctx.fill();
    const by = y0 + 26;
    ctx.fillStyle = '#12050f'; ctx.fillRect(x0 + b1, by, bw, h); ctx.fillRect(x0 + b2, by, bw, h);
    const vf = clamp(Math.abs(s.v) / M.VMAX, 0, 1);
    ctx.fillStyle = s.v < 0 ? '#94dfe1' : vf > 0.7 ? '#ffb45c' : '#9fe3b4'; ctx.fillRect(x0 + b1, by + h - vf * h, bw, vf * h);
    const sy = by + h - (M.SAFE / M.VMAX) * h; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x0 + b1 - 3, sy - 1, bw + 6, 2);
    const wf = s.wall / 100;
    ctx.fillStyle = s.wall > 60 ? '#ff6b5a' : s.wall > 30 ? '#ffc34d' : '#5be28a'; ctx.fillRect(x0 + b2, by + h - wf * h, bw, wf * h);
    ctx.fillStyle = 'rgba(255,80,60,.8)'; ctx.fillRect(x0 + b2 - 3, by - 1.5, bw + 6, 3);
    ctx.font = `800 ${narrow ? 15 : 18}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const c1 = x0 + b1 + bw / 2, c2 = x0 + b2 + bw / 2;
    ctx.fillText(s.v < -0.05 ? '⏪' : vf > 0.7 ? '🐇' : '🐢', c1, y0 + 13);
    ctx.fillText(s.wall > 60 ? '😣' : s.wall > 30 ? '😟' : '😊', c2, y0 + 13);
    ctx.font = `700 ${narrow ? 11 : 12}px ${FONT}`; ctx.fillStyle = '#e8d6e0';
    ctx.fillText(T('速度', 'Speed'), c1, by + h + 14); ctx.fillText(T('血管壁', 'Wall'), c2, by + h + 14);
    // X 光小螢幕
    const { mw, mh, mx, my } = HB;
    const canSee = M.canXray(s, cg.lv);
    drawXray(mx, my, mw, mh, canSee ? s : null, false);
    text(canSee ? T('🩻 X 光', '🩻 X-ray') : T('🩻 在 X 光室', '🩻 In X-ray room'), mx + mw / 2, my + mh + 12, { size: narrow ? 11 : 12, color: '#cfe3f1' });
    // 公分
    const cm = Math.max(0, M.cmAt(cg.lv, s.br ? M.route(cg.lv).forks[s.br.i].s + s.br.s : s.s));
    text(lv.walk ? T(`📏 管子放進 ${Math.round(cm)} / ${M.CATHETER} 公分`, `📏 Tube in: ${Math.round(cm)} / ${M.CATHETER} cm`) : T(`📏 管子放進 ${Math.round(cm)} 公分`, `📏 Tube in: ${Math.round(cm)} cm`), cw - 8, ch - 14, { size: narrow ? 12 : 13.5, align: 'right', color: '#fff3d6' });
  }
  // X 光小螢幕：身體的輪廓、骨頭、心臟、整條路線和管子走到哪裡
  const ZPATH = {
    arm: [[91, 47], [76, 40]], armpit: [[76, 40], [69, 36]], subclav: [[69, 36], [62, 32], [55, 33]], brachio: [[55, 33], [50, 35], [45, 38]],
    svc: [[45, 38], [44, 47]], ra: [[44, 47], [45, 55]], rv: [[45, 55], [51, 59]],
  };
  const BRMAP = { arm: [[0, 0], [2, 8]], neck: [[0, 0], [-1, -16]], right: [[0, 0], [-10, -4]], ivc: [[0, 0], [0, 22]] };
  function polyAt(pl, f) {
    let L2 = 0; const seg = []; for (let i = 1; i < pl.length; i++) { const l = Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]); seg.push(l); L2 += l; }
    let d = clamp(f, 0, 1) * L2;
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const t = seg[i] ? Math.min(1, d / seg[i]) : 0; return [pl[i][0] + (pl[i + 1][0] - pl[i][0]) * t, pl[i][1] + (pl[i + 1][1] - pl[i][1]) * t]; } d -= seg[i]; }
    return pl[pl.length - 1];
  }
  function mapPos(lvI, s) {
    const r = M.route(lvI), z = r.zones.find((q) => s >= q.s0 && s <= q.s1) || r.zones[r.zones.length - 1];
    return polyAt(ZPATH[z.z], (s - z.s0) / Math.max(0.01, z.s1 - z.s0));
  }
  function drawXray(x, y, w, h, st, big) {
    screen();
    const k = w / 100, X = (u) => x + u * k, Y = (v) => y + (v - 4) * k * 0.95;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, big ? 14 : 10); ctx.fillStyle = '#081a2c'; ctx.fill(); ctx.clip();
    ctx.globalAlpha = st ? 1 : 0.35;
    // 身體
    ctx.fillStyle = 'rgba(120,170,210,.22)';
    ctx.beginPath(); ctx.arc(X(50), Y(15), 9 * k, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.roundRect(X(32), Y(27), 36 * k, 80 * k, 10 * k); ctx.fill();
    ctx.beginPath(); ctx.roundRect(X(22), Y(29), 9 * k, 50 * k, 4 * k); ctx.fill();
    ctx.strokeStyle = 'rgba(120,170,210,.22)'; ctx.lineWidth = 9 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(66), Y(32)); ctx.lineTo(X(96), Y(48)); ctx.stroke();
    // 骨頭
    ctx.strokeStyle = 'rgba(210,230,245,.45)'; ctx.lineWidth = Math.max(1, 1.2 * k);
    for (let i = 0; i < 6; i++) { const yy = Y(40 + i * 7); ctx.beginPath(); ctx.ellipse(X(50), yy, 16 * k, 4 * k, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    ctx.lineWidth = Math.max(1.5, 2.5 * k); ctx.beginPath(); ctx.moveTo(X(50), Y(26)); ctx.lineTo(X(50), Y(100)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X(38), Y(31)); ctx.lineTo(X(62), Y(31)); ctx.stroke();
    // 心臟
    ctx.fillStyle = 'rgba(255,140,160,.35)'; ctx.beginPath(); ctx.ellipse(X(49), Y(56), 9 * k, 7.5 * k, -0.5, 0, 7); ctx.fill();
    // 整條路線（淡淡的）
    ctx.strokeStyle = 'rgba(148,223,225,.35)'; ctx.lineWidth = Math.max(1, 1.4 * k); ctx.setLineDash([3, 3]);
    ctx.beginPath(); let first = true;
    for (const z of ['arm', 'armpit', 'subclav', 'brachio', 'svc', 'ra']) for (const [u, v] of ZPATH[z]) { if (first) { ctx.moveTo(X(u), Y(v)); first = false; } else ctx.lineTo(X(u), Y(v)); }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    if (st) {
      // 這一關的範圍
      const r = M.route(cg.lv), from = mapPos(cg.lv, 0);
      ctx.fillStyle = 'rgba(255,243,214,.6)'; ctx.beginPath(); ctx.arc(X(from[0]), Y(from[1]), Math.max(2, 1.6 * k), 0, 7); ctx.fill();
      // 管子：從手肘一路到尖端
      ctx.strokeStyle = '#fff7c2'; ctx.lineWidth = Math.max(1.5, 1.6 * k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(X(ZPATH.arm[0][0]), Y(ZPATH.arm[0][1]));
      const sEnd = st.br !== null && st.br !== undefined && typeof st.br === 'object' ? r.forks[st.br.i].s : typeof st.br === 'number' ? r.forks[st.br].s : st.s;
      const full = M.route(M.LEVELS.length - 1), off = M.cmAt(cg.lv, 0) / M.CM;
      for (let q = 0; q <= off + sEnd; q += 0.5) { const p = mapPos(M.LEVELS.length - 1, Math.min(q, full.len)); ctx.lineTo(X(p[0]), Y(p[1])); }
      let tip = mapPos(cg.lv, sEnd);
      ctx.lineTo(X(tip[0]), Y(tip[1]));
      const bi = st.br && typeof st.br === 'object' ? st.br.i : typeof st.br === 'number' ? st.br : -1;
      if (bi >= 0) { const f = r.forks[bi], b = BRMAP[f.name], u = (st.br && typeof st.br === 'object' ? st.br.s : f.len * 0.5) / f.len; tip = [tip[0] + b[1][0] * u, tip[1] + b[1][1] * u]; ctx.lineTo(X(tip[0]), Y(tip[1])); }
      ctx.stroke();
      const ok = !!st.ok || (lvNow().heart && M.inTarget(r, cg.s) && st === cg.s);
      ctx.fillStyle = ok ? '#5be28a' : bi >= 0 ? '#ff6b5a' : `rgba(255,211,77,${0.6 + 0.4 * Math.sin(time * 6)})`;
      ctx.beginPath(); ctx.arc(X(tip[0]), Y(tip[1]), Math.max(2.5, 2.2 * k), 0, 7); ctx.fill();
    } else {
      ctx.font = `800 ${Math.round(w * 0.11)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#cfe3f1';
      ctx.fillText(T('還看不到', 'No X-ray'), x + w / 2, y + h * 0.42); ctx.fillText(T('X 光', 'yet'), x + w / 2, y + h * 0.56);
    }
    ctx.restore();
    ctx.strokeStyle = big ? '#94dfe1' : 'rgba(148,223,225,.5)'; ctx.lineWidth = big ? 2 : 1; ctx.beginPath(); ctx.roundRect(x, y, w, h, big ? 14 : 10); ctx.stroke();
  }
  /** 照 X 光：中間出現一張大 X 光片，寫管子尖端在哪裡。 */
  function filmOverlay(info, a, win) {
    screen();
    const w = Math.min(cw * (narrow ? 0.7 : 0.56), 300), h = w * 1.12, x = (cw - w) / 2, y = Math.max(52, (ch - h) / 2 - 18);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(4,10,20,.55)'; ctx.fillRect(0, 0, cw, ch);
    drawXray(x, y, w, h, info, true);
    const r = R(), zone = info.br !== null && info.br !== undefined ? null : M.zoneAt(r, info.s);
    const where = info.br !== null && info.br !== undefined ? L(BRANCH[r.forks[info.br].name]) : L(ZONE[zone]);
    text(win ? T('✓ 管子在右心房！', '✓ The tube is in the right atrium!') : T(`尖端在：${where}`, `The tip is in: ${where}`), cw / 2, y + h + 16, { size: narrow ? 14 : 16, color: win ? '#9dffbe' : '#fff3d6' });
    if (win) { ctx.save(); ctx.translate(x + w * 0.78, y + h * 0.16); ctx.rotate(-0.25); ctx.strokeStyle = '#5be28a'; ctx.lineWidth = 3; ctx.strokeRect(-36, -14, 72, 28); ctx.fillStyle = '#5be28a'; ctx.font = `900 15px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lvNow().walk ? '1929 ✓' : 'OK ✓', 0, 1); ctx.restore(); }
    ctx.globalAlpha = 1;
  }
  /** 最後一關：帶著管子走到 X 光室。 */
  function walkOverlay(p) {
    screen();
    ctx.fillStyle = '#100a18'; ctx.fillRect(0, 0, cw, ch);
    const floorY = ch * 0.72;
    ctx.fillStyle = '#3b3550'; ctx.fillRect(0, floorY, cw, ch - floorY);
    ctx.fillStyle = '#2a2540'; for (let i = 0; i < 6; i++) ctx.fillRect(cw * 0.62 + i * cw * 0.06, floorY - i * 10, cw * 0.06 + 1, i * 10 + 1);
    // 門和 X 光機
    ctx.fillStyle = '#56607a'; ctx.fillRect(cw * 0.86, floorY - 120 - 60, cw * 0.1, 120);
    ctx.font = `800 ${narrow ? 22 : 28}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🩻', cw * 0.91, floorY - 150);
    // 走路的醫師（白袍），手臂上有管子
    const x = cw * (0.12 + 0.62 * p), stepY = x > cw * 0.62 ? -Math.min(60, (x - cw * 0.62) / (cw * 0.06) * 10) : 0, y = floorY + stepY, sw = Math.sin(time * 10);
    ctx.strokeStyle = '#2d3a55'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y - 40); ctx.lineTo(x - 10 * sw, y); ctx.moveTo(x, y - 40); ctx.lineTo(x + 10 * sw, y); ctx.stroke();
    ctx.fillStyle = '#f4f4f0'; ctx.beginPath(); ctx.roundRect(x - 13, y - 86, 26, 50, 8); ctx.fill();
    ctx.fillStyle = '#f1c39b'; ctx.beginPath(); ctx.arc(x, y - 98, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.arc(x, y - 103, 12, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#f4f4f0'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x + 8, y - 78); ctx.lineTo(x + 26, y - 62); ctx.stroke();
    ctx.strokeStyle = '#fff2c6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 26, y - 62); ctx.quadraticCurveTo(x + 40, y - 40, x + 30, y - 30); ctx.stroke();
    text(T('🚶 福斯曼帶著手臂裡的管子，走到 X 光室……', '🚶 Forssmann walks to the X-ray room with the tube in his arm…'), cw / 2, ch * 0.18, { size: narrow ? 13 : 16, color: '#fff3d6' });
    text(T('（X 光機在另一個房間）', '(The X-ray machine is in another room)'), cw / 2, ch * 0.18 + 26, { size: 12, color: '#cfd6e4' });
  }

  // ---------- 玩法二：心臟四個房間 ----------
  const POS = { body: [0, 281], ra: [-130, -40], rv: [-95, 120], lung: [150, -225], la: [130, -40], lv: [95, 120] };
  const PATHS = {
    body: [[0, 281], [-330, 281], [-330, -40], [-205, -40], [-130, -40]],
    ra: [[-130, -40], [-112, 40], [-95, 120]],
    rv: [[-95, 120], [-25, 60], [-25, -150], [-150, -225], [0, -250], [150, -225]],
    lung: [[150, -225], [300, -150], [300, -40], [205, -40], [130, -40]],
    la: [[130, -40], [112, 40], [95, 120]],
    lv: [[95, 120], [175, 190], [250, 281], [0, 281]],
  };
  const VALVES = { ra: [-112, 40, 0], rv: [-25, 10, Math.PI / 2], la: [112, 40, 0], lv: [140, 157, -0.8] };   // 三尖瓣、肺動脈瓣、二尖瓣、主動脈瓣
  const POOR = { body: 1, ra: 1, rv: 1 };
  function cellPos() {
    if (!hr.move) return POS[hr.at];
    return polyAt(PATHS[hr.move.from], ease(Math.min(1, hr.move.t / hr.move.dur)));
  }
  const ease = (t) => t * t * (3 - 2 * t);
  function resetRooms(full = true) {
    Object.assign(hr, { at: 'body', oxy: false, move: null, hops: 0, t0: null, clock: 0, wrong: null, wrongN: 0, nope: null, msg: null, picked: null, qWrong: null, fastFail: false, tapStop: null });
    if (full) { hr.round = 1; hr.q = 0; hr.done = false; }
  }
  function tapStop(id) {
    if (hr.move || hr.done) return;
    ac();
    if (hr.round === 3) { if (hr.q === 0) answerRoom(id); return; }
    if (hr.round === 2 && hr.fastFail) return;
    const res = M.hop(hr.at, id);
    hr.tapStop = id;
    if (res !== 'ok') {
      hr.nope = res; hr.wrongN++; hr.msg = null; buzz(); shake = 0.25; vibe(40);
      if (res === 'valve') tone('square', 120, 80, 0.15, 0.08);
      renderPanel(); return;
    }
    if (hr.round === 2 && hr.t0 === null) hr.t0 = time;
    hr.nope = null; hr.wrongN = 0;
    hr.move = { from: hr.at, to: id, t: 0, dur: hr.round === 2 ? 0.75 : 1.2 };
    lubdub(0.5);
    renderPanel();
  }
  function arrive() {
    const to = hr.move.to; hr.at = to; hr.move = null; hr.hops++;
    hr.oxy = M.oxyAfter(to, hr.oxy); hr.msg = to;
    pop(to === 'lung' ? 1100 : 760, 0.08);
    if (to === 'lung') { const [x, y] = toS2(...POS.lung); for (let i = 0; i < 14; i++) puff(x + rnd(-30, 30), y + rnd(-14, 14), rnd(-40, 40), rnd(-80, -20), 'spark', rnd(2, 4), rnd(0.5, 1), '#bfe9ff'); }
    if (hr.hops >= 6 && to === 'body') {
      if (hr.round === 1) { roomsDone.loop = true; save('kidsci-heartpath-rooms', roomsDone); hr.round = 2; hr.hops = 0; hr.t0 = null; ding(); const [x, y] = toS2(0, 200); confetti(x, y); floatText(T('繞完一圈！', 'One full lap!'), true); }
      else if (hr.round === 2) {
        const used = time - hr.t0;
        if (used <= M.FAST) { roomsDone.fast = true; save('kidsci-heartpath-rooms', roomsDone); hr.round = 3; hr.q = 0; hr.clock = used; ding(); setTimeout(ding, 220); const [x, y] = toS2(0, 200); confetti(x, y); floatText(T(`${used.toFixed(1)} 秒！`, `${used.toFixed(1)} s!`), true); }
      }
    }
    renderPanel();
  }
  function retryFast() { resetRooms(false); hr.round = 2; renderPanel(); }
  function answerRoom(id) {
    if (id === 'ra') { hr.q = 1; hr.qWrong = null; ding(); const [x, y] = toS2(...POS.ra); confetti(x, y); }
    else { hr.qWrong = id; buzz(); }
    renderPanel();
  }
  function answerQuiz(i) {
    const Q = M.QUIZ[hr.q]; if (!Q || hr.picked !== null) return;
    if (i === Q.ok) {
      hr.picked = i; hr.qWrong = null; ding();
    } else { hr.qWrong = i; buzz(); }
    renderPanel();
  }
  function nextQuiz() {
    hr.q++; hr.picked = null; hr.qWrong = null;
    if (hr.q >= M.QUIZ.length) { hr.done = true; roomsDone.quiz = true; save('kidsci-heartpath-rooms', roomsDone); unlock('today'); const [x, y] = toS2(0, 40); confetti(x, y); ding(); setTimeout(() => pop(1560, 0.1), 300); }
    renderPanel();
  }
  const toS2 = (x, y) => [cam2.ox + x * cam2.s, cam2.oy + y * cam2.s];
  function stepRooms(dt) {
    stepParts(dt);
    if (hr.move) { hr.move.t += dt; if (hr.move.t >= hr.move.dur) arrive(); }
    if (hr.round === 2 && hr.t0 !== null && !hr.fastFail) {
      hr.clock = time - hr.t0;
      if (hr.clock > M.FAST && !hr.move) { hr.fastFail = true; tone('sine', 500, 200, 0.6, 0.12); vibe([60, 40, 60]); renderPanel(); }
    }
    updateRooms();
  }
  function drawRooms() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#20142e'); g.addColorStop(1, '#140d20');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world2();
    const beat = Math.max(0, Math.sin(time * 7.4)) ** 6;
    // 肺
    ctx.fillStyle = '#f2a3b8';
    for (const sx2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx2 * 150, -238, 118 + 4 * Math.sin(time * 1.6), 58, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(160,60,90,.45)'; ctx.lineWidth = 5;
    for (const sx2 of [-1, 1]) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sx2 * 40, -250); ctx.lineTo(sx2 * (90 + i * 35), -270 + i * 14); ctx.stroke(); }
    // 身體
    ctx.fillStyle = '#334a6b'; ctx.beginPath(); ctx.roundRect(-210, 250, 420, 62, 22); ctx.fill();
    // 血管
    for (const id of M.STOPS) {
      const pl = PATHS[id], col = POOR[id] ? '#8473d6' : '#e8485f', on = hr.move && hr.move.from === id;
      ctx.strokeStyle = col; ctx.globalAlpha = on ? 1 : 0.75; ctx.lineWidth = on ? 30 : 24; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); pl.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // 心臟
    const hs = 14 * (1 + 0.025 * beat);
    ctx.fillStyle = '#c23a55'; ctx.beginPath();
    for (let i = 0; i <= 64; i++) { const t = (i / 64) * Math.PI * 2, x = 16 * Math.sin(t) ** 3, y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); if (i) ctx.lineTo(x * hs, y * hs); else ctx.moveTo(x * hs, y * hs); }
    ctx.fill();
    ctx.strokeStyle = '#7c1f33'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, 205); ctx.stroke();
    const room = (id, rx, ry) => {
      const [x, y] = POS[id], here = hr.at === id && !hr.move, hint = hr.round < 3 && hr.wrongN >= 2 && M.NEXT[hr.at] === id && !hr.move, quiz = hr.round === 3 && hr.q === 0 && hr.qWrong === id;
      ctx.fillStyle = POOR[id] ? '#e88aa0' : '#ff9eb0'; ctx.beginPath(); ctx.ellipse(x, y, rx * (1 + 0.04 * beat), ry * (1 + 0.04 * beat), 0, 0, 7); ctx.fill();
      ctx.lineWidth = id === 'lv' ? 16 : 7; ctx.strokeStyle = quiz ? '#ff6b5a' : hint ? `rgba(255,211,77,${0.6 + 0.4 * Math.sin(time * 8)})` : here ? '#fff3d6' : '#9b2a44'; ctx.stroke();
    };
    room('ra', 78, 66); room('la', 78, 66); room('rv', 82, 74); room('lv', 82, 74);
    // 瓣膜：血流過的時候打開
    for (const [id, [vx, vy, va]] of Object.entries(VALVES)) {
      const open = hr.move && hr.move.from === id && hr.move.t / hr.move.dur > 0.2 && hr.move.t / hr.move.dur < 0.85;
      const nope = hr.nope === 'valve' && (M.NEXT[hr.tapStop] === hr.at) && hr.tapStop === id;
      ctx.strokeStyle = nope ? '#ff6b5a' : '#fff0f4'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) { const bx = vx + Math.cos(va) * sd * 22, by = vy + Math.sin(va) * sd * 22, ang = va + Math.PI / 2 + (open ? sd * 0.9 : 0), ang2 = sd < 0 ? va : va + Math.PI; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang2) * 18 * (open ? 0.3 : 1) + Math.cos(ang) * (open ? 16 : 0), by + Math.sin(ang2) * 18 * (open ? 0.3 : 1) + Math.sin(ang) * (open ? 16 : 0)); ctx.stroke(); }
    }
    // 字
    const lab = (str, x, y, size, col = '#ffffff') => { const [px, py] = toS2(x, y); text(str, px, py, { size, color: col, outline: 'rgba(60,10,24,.9)' }); };
    const fs = narrow ? 11 : cw < 600 ? 12 : 15;
    lab(T('右心房', 'R. atrium'), -130, -40, fs); lab(T('右心室', 'R. ventricle'), -95, 128, fs); lab(T('左心房', 'L. atrium'), 130, -40, fs); lab(T('左心室', 'L. ventricle'), 95, 128, fs);
    lab(T('🫁 肺', '🫁 Lungs'), -150, -232, fs + 1); lab(T('🧍 全身（手、腳、大腦）', '🧍 Body (hands, feet, brain)'), 0, 281, fs);
    // 小紅血球
    world2();
    const [cx, cy] = cellPos(), poor = !hr.oxy;
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = poor ? '#8e1a30' : '#ff3b55'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 25, 0, 0, 7); ctx.fill();
    ctx.fillStyle = poor ? '#a8344a' : '#ff7286'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a0a12'; ctx.beginPath(); ctx.arc(-9, -6, 3.5, 0, 7); ctx.arc(9, -6, 3.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a0a12'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 2, 7, 0.2, Math.PI - 0.2); ctx.stroke();
    if (!poor) { ctx.fillStyle = '#bfe9ff'; for (let i = 0; i < 3; i++) { const a = time * 2 + i * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * 40, Math.sin(a) * 34, 7, 0, 7); ctx.fill(); } }
    ctx.restore();
    if (!poor) { const [px, py] = toS2(cx + 44, cy - 34); text('O₂', px, py, { size: 11, color: '#bfe9ff' }); }
    // 圖例、計時
    screen();
    text(T('🟣 氧氣少的血（其實是暗紅色）  🔴 氧氣多的血', '🟣 Low-oxygen blood (really dark red)  🔴 Oxygen-rich blood'), cw / 2, ch - 12, { size: narrow ? 10 : 11.5, color: '#d8cfe6' });
    text(T('面對面看：他的右邊在你的左邊', 'Facing you: their right is on your left'), cw / 2, ch - 29, { size: narrow ? 10 : 11.5, color: '#bfb3d6' });
    const title = hr.round === 1 ? T('第 1 圈：帶小紅血球繞全身', 'Lap 1: take the red blood cell round the body') : hr.round === 2 ? T(`第 2 圈：${M.FAST} 秒內繞完`, `Lap 2: finish within ${M.FAST} s`) : hr.done ? T('🏅 心臟導航員', '🏅 Heart navigator') : T('第 3 關：答答看', 'Part 3: quiz');
    text(title, cw / 2, 16, { size: narrow ? 13 : 15 });
    if (hr.round === 2) text(hr.t0 === null ? T('⏱ 點第一站開始計時', '⏱ The clock starts at your first tap') : `⏱ ${Math.min(hr.clock, 99).toFixed(1)} / ${M.FAST} ${T('秒', 's')}`, cw / 2, 38, { size: narrow ? 14 : 16, color: hr.clock > M.FAST - 4 ? '#ff9b8a' : '#ffd34d' });
    if (hr.round < 3) text(`${hr.hops} / 6`, 14, 16, { size: 13, align: 'left', color: '#fff3d6' });
    if (hr.fastFail) { screen(); ctx.fillStyle = 'rgba(16,10,24,.55)'; ctx.fillRect(0, 0, cw, ch); text('🥱', cw / 2, ch * 0.42, { size: 54, outline: 'rgba(0,0,0,0)' }); text(T('太慢了！身體在等氧氣，好想睡……', 'Too slow! The body is waiting for oxygen and getting sleepy…'), cw / 2, ch * 0.58, { size: narrow ? 13 : 16, color: '#fff3d6' }); }
    drawParts();
  }
  function hitStop(px, py) {
    const x = (px - cam2.ox) / cam2.s, y = (py - cam2.oy) / cam2.s;
    if (y < -170 && Math.abs(x) < 280) return 'lung';
    if (y > 240 && Math.abs(x) < 230) return 'body';
    let bestId = null, bd = 95;
    for (const id of ['ra', 'rv', 'la', 'lv']) { const d = Math.hypot(POS[id][0] - x, POS[id][1] - y); if (d < bd) { bd = d; bestId = id; } }
    return bestId;
  }

  // ---------- 版面 ----------
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function pathTalk() {
    const lv = lvNow(), s = cg.s, r = R();
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>彎道前放慢、往內側帶，看箭頭跟著血流走，到了右心房停下來照 X 光。</b>換你試試看！', 'See? <b>Slow down before bends, steer to the inside, follow the flow arrows, and stop in the right atrium for the X-ray.</b> Your turn!') : L(CLEAR[lv.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])}${cg.result === 'wrong' && cg.s.wrong ? T(`（${L(BRANCH[cg.s.wrong])}）`, ` (${L(BRANCH[cg.s.wrong])})`) : ''} ${L(FIX[cg.result])}${cg.fresh === 'nurse' ? T(' 你拿到一張<b>歷史卡</b>：福斯曼的實驗是沒有被允許的！', ' You got a <b>history card</b>: nobody allowed Forssmann’s experiment!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>彎道前放慢、往內側帶、跟著血流走</b>。', 'Watch the Captain: <b>slow before bends, steer inside, go with the flow</b>.');
    if (s.walk > 0) return T('福斯曼帶著手臂裡的管子走到 <b>X 光室</b>。這樣做非常危險，千萬不要模仿！', 'Forssmann walks to the <b>X-ray room</b> with the tube in his arm. This was very dangerous: never copy it!');
    if (s.br) return T('<b>逆流！</b>小紅血球迎面游過來，這條不是去心臟的路。<b>手指往下拉</b>或按住<b>⏪ 拉回</b>。', '<b>Against the flow!</b> The red blood cells are swimming at you, so this is not the way to the heart. <b>Drag your finger down</b> or hold <b>⏪ Pull back</b>.');
    if (s.contact && Math.abs(s.v) > M.SAFE) return T('<b>撞到血管壁了！</b>放開讓管子慢下來，手指往<b>另一邊</b>帶。', '<b>You are hitting the wall!</b> Let go to slow down and steer to the <b>other side</b>.');
    if (lv.heart && M.inTarget(r, s)) return T('<b>在右心房裡了！</b>放開讓管子停住，按<b>📸 照 X 光</b>確認！', '<b>You are in the right atrium!</b> Let go so the tube stops, then press <b>📸 X-ray</b>!');
    const fork = r.forks.find((f) => f.s - s.s > -0.3 && f.s - s.s < 4);
    if (fork) return T('<b>分岔路口！</b>綠色「✓ 順流」那邊是往心臟的路，把尖端帶過去。', '<b>A fork!</b> The green “✓ With flow” side leads to the heart, so steer the tip that way.');
    if (lv.heart && s.s >= r.beat0) return T('感覺到了嗎？<b>心跳</b>一直把管子推來推去。慢慢推，停在綠色框框裡。', 'Feel that? Each <b>heartbeat</b> knocks the tube about. Push gently and stop inside the green box.');
    let kmax = 0; for (let x = s.s; x < Math.min(r.len, s.s + 2.5); x += 0.2) kmax = Math.max(kmax, Math.abs(M.curvAt(r, x)));
    if (kmax > 0.45) return T('<b>前面急轉彎！</b>先放開、慢下來，手指往彎的<b>內側</b>。', '<b>Sharp bend ahead!</b> Let go to slow down and steer to the <b>inside</b>.');
    if (!s.moving) return T('<b>按住畫面</b>往前推，手指往左右帶方向。', '<b>Hold the screen</b> to push and move your finger to steer.');
    return T('沿著血管往前推！左上角的<b>血管壁</b>變黃就放慢。', 'Keep pushing along the vein! When the <b>wall</b> meter at the top left turns yellow, slow down.');
  }
  function roomsTalk() {
    if (hr.done) return T('<b>你是心臟導航員！</b>福斯曼的管子到了右心房；今天的醫師用更安全的方法，讓心導管救了好多人。記得：<b>不可以拿自己或別人做實驗</b>。', '<b>You are a heart navigator!</b> Forssmann’s tube reached the right atrium; today doctors use much safer methods, and heart catheters save many lives. Remember: <b>never experiment on yourself or anyone else</b>.');
    if (hr.round === 3) {
      if (hr.q === 0) return hr.qWrong ? T('不是這一間喔！管子從手臂的靜脈回到心臟，第一個到的房間是……', 'Not that room! The tube came back through the arm vein, so the first room it reached was…') : L(QUIZ_TEXT.room.q);
      const Q = M.QUIZ[hr.q], X = QUIZ_TEXT[Q.id];
      if (hr.picked !== null) return L(X.why);
      return hr.qWrong !== null ? T('再想想看！', 'Think again!') : T('答答看：', 'Answer this:') + ' ' + L(X.q);
    }
    if (hr.fastFail) return T('<b>超過 15 秒了！</b>身體在等氧氣。記住順序：<b>身體 → 右心房 → 右心室 → 肺 → 左心房 → 左心室 → 身體</b>。', '<b>Over 15 seconds!</b> The body is waiting for oxygen. Remember the order: <b>body → right atrium → right ventricle → lungs → left atrium → left ventricle → body</b>.');
    if (hr.nope) return `${L(NOPE[hr.nope])} ${L(HINT[hr.at]).replace(/<b>.*?<\/b>/, (m) => (hr.wrongN >= 2 ? m : T('<b>？</b>', '<b>?</b>')))}`;
    if (hr.move) return T('跟著血流走……', 'Going with the flow…');
    if (hr.round === 2 && hr.hops === 0 && hr.t0 === null) return T(`<b>第 2 圈！</b>心臟一直不停地送血。這次要在 <b>${M.FAST} 秒</b>內繞完一圈，準備好就點第一站！`, `<b>Lap 2!</b> The heart never stops pumping. This time finish the lap within <b>${M.FAST} seconds</b>. Tap the first stop when ready!`);
    if (hr.msg) return `${L(ARRIVE[hr.msg])} ${T('下一站是哪裡？', 'Where next?')}`;
    return T('小紅血球從身體回來了，氧氣用完了（暗紅色）。它要回到心臟的哪一個房間？<b>點畫面或下面的按鈕</b>。', 'The red blood cell is back from the body with its oxygen used up (dark red). Which room of the heart does it go to? <b>Tap the picture or a button below</b>.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('心導管歷史卡', 'Heart catheter history cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row">${M.RECORDS.map((r) => { const X = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big" style="font-size:24px;line-height:1.2">${got ? X.ico : '❔'}</span><b style="color:var(--gold)">${L(X.date)}</b><span>${got ? L(X.name) : L(X.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function setFree() {
    const playing = tab === 'path' ? cg.stage === 'play' || cg.stage === 'ready' : !hr.done;
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'path') {
      const top = unlockedLevel(), st = cg.stage, lv = lvNow();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🫸 ${T('開始推管子！', 'Start pushing!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad">
            <button class="pm hold" id="left" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">⬅️</span><span>${T('往左', 'Left')}</span></button>
            <button class="cta hold push" id="push" type="button" ${cg.demo ? 'disabled' : ''}>🫸 ${T('按住推進', 'Hold to push')}</button>
            <button class="pm hold" id="right" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">➡️</span><span>${T('往右', 'Right')}</span></button>
          </div>
          <div class="pad2">
            <button class="pm hold" id="pull" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">⏪</span><span>${T('按住拉回', 'Hold: pull back')}</span></button>
            <button class="pm" id="xray" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">📸</span><span>${T('照 X 光', 'X-ray')}</span></button>
          </div>
          <p class="keys">${T('也可以直接按住畫面、手指往左右帶。鍵盤：↑ 或空白鍵推、↓ 拉回、← → 偏左右、X 照 X 光', 'Or just hold the game screen and move your finger. Keyboard: ↑ or Space to push, ↓ to pull back, ← → to steer, X for an X-ray')}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : lv.heart ? T('X 光確認：右心房！', 'X-ray check: right atrium!') : T('過關了！', 'Level cleared!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 到達　★ ${M.PAR[cg.lv]} 秒內（你用了 ${cg.s.t.toFixed(1)} 秒）　★ 血管壁一直在 50 以下（最高 ${Math.round(cg.s.maxWall)}）`, `★ Arrive　★ Within ${M.PAR[cg.lv]} s (you took ${cg.s.t.toFixed(1)} s)　★ Wall meter always below 50 (highest ${Math.round(cg.s.maxWall)})`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：心臟四個房間 →', 'Next: the heart’s four rooms →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startPath());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('rooms'));
      $('#xray')?.addEventListener('click', xray);
      bindHold($('#push'), (on) => { cg.held.push = on; });
      bindHold($('#pull'), (on) => { cg.held.pull = on; });
      bindHold($('#left'), (on) => { cg.held.left = on; });
      bindHold($('#right'), (on) => { cg.held.right = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      pathKey = ''; updatePath();
    } else {
      const quizStop = hr.round === 3 && hr.q === 0, Q = M.QUIZ[hr.q];
      const stopsHtml = (ids, onWrong) => `<div class="stops">${ids.map((id) => `<button type="button" data-stop="${id}" class="${!quizStop && hr.at === id ? 'here' : ''}${!quizStop && hr.wrongN >= 2 && M.NEXT[hr.at] === id ? ' hint' : ''}${onWrong === id ? ' nope' : ''}" ${hr.move || hr.fastFail ? 'disabled' : ''}><span class="big">${STOP[id].ico}</span><span>${L(STOP[id].name)}</span></button>`).join('')}</div>`;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${hr.round < 3 && !hr.fastFail ? `<p class="stops-title">${T('下一站去哪裡？', 'Where next?')}</p>${stopsHtml(['body', 'ra', 'rv', 'lung', 'la', 'lv'], hr.nope ? hr.tapStop : null)}` : ''}
        ${hr.fastFail ? `<button class="cta" id="fastagain" type="button">🔁 ${T('再跑一次第 2 圈', 'Run lap 2 again')}</button>` : ''}
        ${quizStop ? `<p class="stops-title">${L(QUIZ_TEXT.room.q)}</p>${stopsHtml(['ra', 'rv', 'la', 'lv'], hr.qWrong)}` : ''}
        ${hr.round === 3 && hr.q > 0 && !hr.done ? `<fieldset class="quiz"><legend><i>${hr.q + 1}</i>${L(QUIZ_TEXT[Q.id].q)}</legend>${QUIZ_TEXT[Q.id].a.map((a, i) => `<button type="button" data-ans="${i}" class="${hr.picked === i ? 'right' : hr.qWrong === i ? 'wrong' : ''}" ${hr.picked !== null ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${hr.picked !== null ? `<button class="cta next" id="nextq" type="button">${hr.q < M.QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${hr.done ? `<div class="badge"><span class="big">🫀</span><b>${T('心臟導航員', 'Heart navigator')}</b><span>${T('繞了兩圈、答對三題！', 'Two laps and three right answers!')}</span></div>
          <button class="ghost" id="roomsagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${roomsDone.loop ? 'done' : ''}">${T('帶小紅血球繞全身一圈', 'Take the red blood cell round the body once')}<em>${roomsDone.loop ? 6 : hr.round === 1 ? hr.hops : 6} / 6</em></li>
          <li class="${roomsDone.fast ? 'done' : ''}">${T(`${M.FAST} 秒內再繞一圈`, `Do another lap within ${M.FAST} s`)}</li>
          <li class="${roomsDone.quiz ? 'done' : ''}">${T('答對三個心導管問題', 'Answer three heart catheter questions')}<em>${hr.done || roomsDone.quiz ? 3 : hr.round === 3 ? hr.q : 0} / 3</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-stop]').forEach((b) => { b.onclick = () => tapStop(b.dataset.stop); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answerQuiz(+b.dataset.ans); });
      $('#nextq')?.addEventListener('click', nextQuiz);
      $('#fastagain')?.addEventListener('click', retryFast);
      $('#roomsagain')?.addEventListener('click', () => { resetRooms(true); renderPanel(); });
      roomsKey = ''; updateRooms();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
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
  let pathKey = '', roomsKey = '';
  function updatePath() {
    if (tab !== 'path' || !$('#talk')) return;
    const s = cg.s, r = R(), talk = pathTalk(), inT = lvNow().heart && M.inTarget(r, s);
    const key = `${talk}|${inT}|${s.moving}|${cg.stage}|${lang}|${M.canXray(s, cg.lv)}`;
    if (key === pathKey) return; pathKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#xray')?.classList.toggle('alert', inT);
    $('#xray')?.toggleAttribute('aria-disabled', !M.canXray(s, cg.lv));
    $('#pull')?.classList.toggle('alert', !!s.br);
    $('#push')?.classList.toggle('on', s.moving && s.v > 0);
    canvas?.setAttribute('aria-label', T(`血管裡面的卡通導管。${L(LEVEL_TEXT[lvNow().id].name)}：尖端在${s.br ? L(BRANCH[r.forks[s.br.i].name]) : L(ZONE[M.zoneAt(r, s.s)])}，血管壁痛痛值 ${Math.round(s.wall)}。`, `A cartoon catheter inside a vein. ${L(LEVEL_TEXT[lvNow().id].name)}: the tip is in ${s.br ? L(BRANCH[r.forks[s.br.i].name]) : L(ZONE[M.zoneAt(r, s.s)])}, wall meter ${Math.round(s.wall)}.`));
  }
  function updateRooms() {
    if (tab !== 'rooms' || !$('#talk')) return;
    const talk = roomsTalk(), key = `${talk}|${lang}`;
    if (key === roomsKey) return; roomsKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`心臟的四個房間、肺和全身。小紅血球在${L(STOP[hr.at].name)}。`, `The heart's four rooms, the lungs and the body. The red blood cell is at the ${L(STOP[hr.at].name)}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetPath();
    tab = next; $('#float').replaceChildren(); parts.length = 0; cg.ptr = null;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'path' ? 'none' : 'manipulation';
    $('.stage-note').hidden = tab !== 'path';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('心導管的生死冒險', 'The life-or-death heart catheter adventure')}</p>
          <h1>${T('一根管子，<em>通到心臟</em>', 'A tube <em>to the heart</em>')}</h1>
          <p class="sub">${T('1929 年，年輕醫師福斯曼把細細的管子從手肘的靜脈推進自己的心臟，再走到 X 光室拍照證明。他被笑了好多年，27 年後得到諾貝爾獎。換你用卡通導管走一次這條路！', 'In 1929 the young doctor Werner Forssmann pushed a thin tube from a vein at his elbow into his own heart, then walked to the X-ray room to prove it. He was laughed at for years and won the Nobel Prize 27 years later. Now follow the same path with a cartoon catheter!')}</p>
          <p class="safety" role="note">⚠️ ${T('福斯曼的做法<b>非常危險</b>，也沒有得到醫院允許。現在的醫學研究有<b>倫理規範</b>：要經過審查、受試者同意，由醫療團隊在安全的地方做。<b>不可以拿自己或別人做實驗，小朋友絕對不要模仿！</b>遊戲裡的管子是畫出來的。', 'What Forssmann did was <b>very dangerous</b>, and the hospital had not allowed it. Medical research today follows <b>ethics rules</b>: it is reviewed, volunteers agree, and a medical team does it somewhere safe. <b>Never experiment on yourself or anyone else, and never copy this!</b> The tube in this game is only a drawing.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="path" aria-selected="${tab === 'path'}"><span class="n">1</span><span class="t">🫸 ${T('導管之路', 'The catheter path')}<small>${T('轉彎、分岔、停在右心房', 'Bends, forks, stop in the right atrium')}</small></span></button>
          <button type="button" role="tab" data-tab="rooms" aria-selected="${tab === 'rooms'}"><span class="n">2</span><span class="t">🫀 ${T('心臟四個房間', 'The heart’s four rooms')}<small>${T('帶小紅血球繞一圈', 'Take a red blood cell round')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('卡通示意圖，沒有照真實比例', 'Cartoon, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('心導管的三個祕密', 'Three secrets of the heart catheter')}</h2>
          <div class="steps">
            <article><div class="ico">🩸</div><h3>${T('跟著血流走', 'Go with the flow')}</h3><p>${T('<b>靜脈</b>把全身的血送回心臟，手臂的靜脈經過腋下、鎖骨下面，接到<b>上腔靜脈</b>，再流進<b>右心房</b>。所以從手肘的靜脈往心臟推，就是順著血流的方向。手臂的靜脈裡還有只往心臟開的小門（<b>靜脈瓣</b>）。', '<b>Veins</b> carry blood from all over the body back to the heart. An arm vein runs past the armpit and under the collarbone into the <b>superior vena cava</b>, then into the <b>right atrium</b>. So pushing from an elbow vein towards the heart is going with the flow. Arm veins even have little doors (<b>valves</b>) that only open towards the heart.')}</p></article>
            <article><div class="ico">🫀</div><h3>${T('四個房間、單向的門', 'Four rooms and one-way doors')}</h3><p>${T('心臟有<b>右心房、右心室、左心房、左心室</b>。右邊把血送去肺拿氧氣，左邊把帶氧氣的血送到全身。房間之間的<b>瓣膜</b>只往前開，血就不會倒流；左右中間有一道牆（中隔）。', 'The heart has a <b>right atrium, right ventricle, left atrium and left ventricle</b>. The right side sends blood to the lungs for oxygen and the left side sends oxygen-rich blood to the body. <b>Valves</b> between the rooms only open forwards so blood cannot flow back, and a wall (the septum) separates left from right.')}</p></article>
            <article><div class="ico">🩻</div><h3>${T('X 光帶路', 'X-rays show the way')}</h3><p>${T('身體裡面看不到，所以要用 <b>X 光</b>確認管子在哪裡。福斯曼走到 X 光室，拍下管子在右心房的照片。今天的醫師在<b>導管室</b>一邊看 X 光一邊推管子，常從手腕或大腿根部進去，可以檢查心臟、撐開塞住的血管。', 'You cannot see inside the body, so <b>X-rays</b> show where the tube is. Forssmann walked to the X-ray room and photographed the tube in his right atrium. Today doctors work in a <b>cath lab</b>, watching X-rays as they guide the tube, usually from the wrist or the top of the leg, to check the heart or open blocked vessels.')}</p></article>
          </div>
          <p class="more">${T('1929 年，福斯曼的主任不准他做這個實驗，他卻在自己身上做了。後來有名的外科醫師說這是「馬戲團的把戲」，他離開了心臟研究。1940 年代，美國的庫南德和理查茲把心導管發展成安全的檢查方法；1956 年，三個人一起得到諾貝爾生理醫學獎。', 'In 1929 Forssmann’s chief refused to let him try this, but he did it on himself anyway. A famous surgeon later called it a “circus trick”, and he left heart research. In the 1940s André Cournand and Dickinson Richards in the USA developed heart catheterization into a safe test, and in 1956 the three of them shared the Nobel Prize in Physiology or Medicine.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：1920 年代「心臟碰不得」的禁忌、福斯曼的大膽猜想和自體實驗、被嘲笑後 27 年才得到諾貝爾獎，還有現代心導管和心內微創的新科技。', 'This experiment game goes with this episode of Science Good Listen: the 1920s taboo that the heart must not be touched, Forssmann’s bold idea and self-experiment, the 27 years before his Nobel Prize, and the modern catheters and minimally invasive heart treatments of today.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">${T('科學家小鎮的其他故事', 'More from the scientists’ town')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); pathKey = ''; roomsKey = '';
    canvas.style.touchAction = tab === 'path' ? 'none' : 'manipulation';
    $('.stage-note').hidden = tab !== 'path';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const pt = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    canvas.onpointerdown = (e) => {
      if (tab === 'path') {
        if (cg.stage === 'ready') { startPath(); }
        if (cg.stage === 'play' && !cg.demo) { ac(); cg.ptr = pt(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else { const id = hitStop(pt(e).x, pt(e).y); if (id) tapStop(id); }
    };
    canvas.onpointermove = (e) => { if (cg.ptr) cg.ptr = pt(e); };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.ptr = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_PUSH = [' ', 'ArrowUp', 'w', 'W'], K_PULL = ['ArrowDown', 's', 'S'], K_L = ['ArrowLeft', 'a', 'A'], K_R = ['ArrowRight', 'd', 'D'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .stops, .links')) return;
    if (tab !== 'path') return;
    if (cg.stage === 'play' && !cg.demo) {
      if (t.closest && t.closest('.pad, .pad2') && (e.key === ' ' || e.key === 'Enter')) return;
      if (isKey(e, K_PUSH)) { cg.keys.push = true; e.preventDefault(); }
      else if (isKey(e, K_PULL)) { cg.keys.pull = true; e.preventDefault(); }
      else if (isKey(e, K_L)) { cg.keys.left = true; e.preventDefault(); }
      else if (isKey(e, K_R)) { cg.keys.right = true; e.preventDefault(); }
      else if (isKey(e, ['x', 'X', 'Enter']) && !e.repeat) { xray(); e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startPath(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_PUSH)) cg.keys.push = false;
    if (isKey(e, K_PULL)) cg.keys.pull = false;
    if (isKey(e, K_L)) cg.keys.left = false;
    if (isKey(e, K_R)) cg.keys.right = false;
  });
  window.addEventListener('blur', () => { cg.keys = { push: false, pull: false, left: false, right: false }; cg.held = { push: false, pull: false, left: false, right: false }; cg.ptr = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      const j = shake > 0 && !reduce ? 7 * Math.min(1, shake * 3) : 0; SHX = rnd(-j, j); SHY = rnd(-j, j);
      if (tab === 'path') { stepPath(dt); fit(); drawPath(); } else { stepRooms(dt); fit(); drawRooms(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { cg.lv = unlockedLevel(); }
  resetPath();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__heartpath = { cg, hr, M, startPath, retry, demo, xray, selectLevel, setTab, tapStop, answerQuiz, nextQuiz, retryFast, resetRooms, play(i) { if (i !== undefined) cg.lv = i; resetPath(); cg.auto = true; startPath(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
