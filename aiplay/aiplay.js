'use strict';
// 打敗電腦大魔王：和越算越深的機器人下圈圈叉叉，看搜尋樹長出來（大魔王），再用骨頭教 AI 小狗走回家（小狗）。規則和數字來自 aiplay-model.js。
(() => {
  const C = window.CONFIG, M = window.AiplayModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'boss';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  let speed = 1; // 測試用：動畫加速

  // ---------- 文字 ----------
  const BOTS = {
    peek: { ico: '👀', name: ['一步仔', 'One-Step'], look: ['只看 1 步', 'Looks 1 move ahead'], col: '#6fe3a0', dark: '#1f6b45' },
    block: { ico: '✋', name: ['兩步仔', 'Two-Step'], look: ['看 2 步', 'Looks 2 moves ahead'], col: '#ffb45c', dark: '#8a4a12' },
    four: { ico: '🎓', name: ['四步博士', 'Dr Four-Step'], look: ['看 4 步', 'Looks 4 moves ahead'], col: '#c59cff', dark: '#5a3592' },
    deep: { ico: '👑', name: ['深藍魔王', 'Deep Blue Boss'], look: ['全部算完', 'Works out everything'], col: '#5b9bff', dark: '#173a8a' },
  };
  const READY = {
    peek: ['第一個對手是<b>一步仔</b>：它只想著<b>自己</b>下一步要下哪裡，完全不看你。你先下 ⭕，<b>三個連成一條線</b>就贏了！', 'Your first opponent is <b>One-Step</b>: it only thinks about where <b>it</b> will go next and never looks at you. You go first with ⭕. Get <b>three in a row</b> to win!'],
    block: ['<b>兩步仔</b>會擋你！看棋盤：<b>雙頭陷阱</b>＝兩條線都只差一格，它只擋得了一條。', '<b>Two-Step</b> blocks you! Watch the board: a <b>double trap</b> = two lines each one square short. It can only block one.'],
    four: ['<b>四步博士</b>看 4 步，下一步就要成形的雙頭陷阱它看得出來。你要把陷阱<b>布得更早</b>，等它發現已經來不及！', '<b>Dr Four-Step</b> looks 4 moves ahead and can see a double trap that is one move away. Set your trap <b>earlier</b>, so by the time it notices, it is too late!'],
    deep: ['<b>最後一關：深藍魔王！</b>它把<b>每一種</b>下法都算完，而且它先下 ✖。圈圈叉叉兩邊都不出錯一定和局，所以<b>守成和局</b>就過關！', '<b>Final level: the Deep Blue Boss!</b> It works out <b>every</b> possible game, and it goes first with ✖. If nobody makes a mistake, noughts and crosses is always a draw, so <b>hold it to a draw</b> to win!'],
  };
  const WIN = {
    peek: ['<b>你贏了！</b>一步仔只看自己的下一步，<b>沒想到你要做什麼</b>，所以不會擋你。看越少步的電腦越好騙！', '<b>You won!</b> One-Step only looks at its own next move and <b>never thinks about yours</b>, so it does not block. The fewer moves a computer looks ahead, the easier it is to fool!'],
    block: ['<b>雙頭陷阱成功！</b>兩步仔看得到你<b>下一步</b>會贏，所以會擋；可是你一次有兩個地方能贏，它只擋得了一個。它要看 4 步才看得出這種陷阱。', '<b>Double trap!</b> Two-Step can see when you will win <b>next move</b>, so it blocks. But you had two ways to win and it could only block one. It would need to look 4 moves ahead to see the trap.'],
    four: ['<b>你打敗四步博士了！</b>它看 4 步，你的陷阱比 4 步還深。電腦<b>看得越深越強</b>，下一關是全部算完的深藍魔王！', '<b>You beat Dr Four-Step!</b> It looks 4 moves ahead, and your trap went deeper than that. The <b>further a computer looks, the stronger it is</b>. Next: the Deep Blue Boss, who works out everything!'],
    deep: ['<b>和局！你守住了！</b>深藍魔王把每一種下法都算完，還是贏不了你。1997 年的深藍就是靠這種<b>暴力計算</b>：每秒看上億個西洋棋局面。', '<b>A draw! You held on!</b> The Deep Blue Boss worked out every possible game and still could not beat you. In 1997 Deep Blue won with this kind of <b>brute-force calculation</b>, looking at hundreds of millions of chess positions every second.'],
  };
  const FAIL = {
    line: ['<b>電腦連成一條線了！</b>', '<b>The computer got three in a row!</b>'],
    fork: ['<b>電腦布了雙頭陷阱！</b>它同時有兩個地方能贏，你只擋得了一個。', '<b>The computer set a double trap!</b> It had two ways to win, and you could only block one.'],
    time: ['<b>時間到！</b>真的棋賽也有<b>棋鐘</b>，想太久就算輸。', '<b>Out of time!</b> Real matches have a <b>chess clock</b> too, and if you think too long you lose.'],
    draw: ['<b>和局！</b>還沒打敗它。', '<b>A draw!</b> You have not beaten it yet.'],
  };
  const FIX = {
    line: ['改進：看到電腦有<b>兩個連在一起</b>，馬上擋住第三格。', 'Fix: when the computer has <b>two in a line</b>, block the third square straight away.'],
    fork: ['改進：電腦先佔角落時，你要先佔<b>正中間</b>；不要讓它同時有兩條快連成的線。', 'Fix: when the computer takes a corner, take the <b>middle</b>, and never let it get two nearly-finished lines at once.'],
    time: ['改進：上面的時間條變紅就要快一點下。', 'Fix: move faster when the time bar at the top turns red.'],
    peek: ['改進：一步仔不會擋你，先把自己的三個連起來！', 'Fix: One-Step never blocks, so just line up your own three!'],
    block: ['改進：先佔一個<b>角落</b>，再佔<b>對面的角落</b>……做出<b>兩條</b>快連成的線，它只擋得了一條。', 'Fix: take a <b>corner</b>, then the <b>opposite corner</b>… make <b>two</b> nearly-finished lines and it can only block one.'],
    four: ['改進：先佔<b>角落</b>；它沒佔中間的話，你就有機會布下更深的陷阱。它一開始就佔中間的那盤贏不了，<b>再來一盤</b>！', 'Fix: start in a <b>corner</b>. If it does not take the middle, you can set a deeper trap. If it grabs the middle straight away, that game cannot be won, so <b>play again</b>!'],
  };
  const LV_TAG = { peek: ['一步', '1 move'], block: ['兩步', '2 moves'], four: ['四步', '4 moves'], deep: ['全部', 'All'] };
  const DOGLV = {
    yard: { ico: '🏡', name: ['小院子', 'Little yard'], short: ['小院子', 'Yard'] },
    mud: { ico: '🟤', name: ['泥巴院子', 'Muddy yard'], short: ['泥巴', 'Mud'] },
    self: { ico: '🤖', name: ['大迷宮：自己練習', 'Big maze: practise alone'], short: ['自己練', 'Practise'] },
  };
  const DOG_READY = {
    yard: ['這隻 AI 小狗<b>什麼都不會</b>。牠每走一步就會<b>回頭看你</b>：往<b>狗屋</b>靠近了就按 <b>🦴 好狗狗</b>，走錯了按 <b>✋ 不對</b>。覺得教會了，就按 <b>📝 考試</b>！', 'This AI puppy <b>knows nothing</b>. After every step it <b>looks back at you</b>: if it moved closer to the <b>kennel</b>, press <b>🦴 Good dog</b>; if not, press <b>✋ No</b>. When you think it has learned, press <b>📝 Test</b>!'],
    mud: ['院子裡有<b>泥巴</b>！小狗不知道泥巴不好。牠踩進泥巴要說 <b>✋ 不對</b>，千萬別給骨頭喔！', 'There is <b>mud</b> in this yard! The puppy does not know mud is bad. When it steps in, say <b>✋ No</b>, and never give it a bone for that!'],
    self: ['好大的迷宮，一步一步教太慢了！讓小狗<b>自己練習</b>：走到狗屋就自動有骨頭、踩到泥巴就扣分，就像 AlphaGo <b>自己跟自己下</b>、贏了就是獎勵。要練幾次才夠呢？', 'What a big maze! Teaching step by step would take forever. Let the puppy <b>practise on its own</b>: reaching the kennel gives a bone automatically and mud takes points away, just like AlphaGo <b>playing against itself</b>, where winning is the reward. How much practice is enough?'],
  };
  const DOG_FAIL = {
    clueless: ['<b>小狗停下來、歪著頭……</b>這一格牠從來沒在走對的時候拿到骨頭，經驗表是空的，牠不知道往哪走。', '<b>The puppy stops and tilts its head…</b> It never got a bone for a right step on this square, so its experience table is empty here and it does not know which way to go.'],
    loop: ['<b>小狗一直繞圈圈！</b>牠記得往回走也拿過骨頭，以為那樣是對的。', '<b>The puppy is going round in circles!</b> It remembers getting a bone for going back, so it thinks that is right.'],
    mud: ['<b>噗通！小狗跑去踩泥巴！</b>經驗表說那裡不錯，是不是牠踩泥巴的時候拿到骨頭了？', '<b>Splosh! The puppy ran into the mud!</b> Its table says that way is good. Did it get a bone while it was in the mud?'],
    lost: ['<b>小狗走太久，迷路了！</b>', '<b>The puppy wandered too long and got lost!</b>'],
    out: ['<b>散步次數用完了！</b>小狗還沒學會。', '<b>No walks left!</b> The puppy has not learned yet.'],
  };
  const DOG_FIX = {
    clueless: ['改進：多散步幾次，牠每走對一步都給 🦴，等綠色箭頭從起點連到狗屋。', 'Fix: go for more walks and give 🦴 for every right step, until green arrows join the start to the kennel.'],
    loop: ['改進：只在牠<b>往狗屋靠近</b>時給骨頭，走回頭路要按 ✋。', 'Fix: only give a bone when it moves <b>closer to the kennel</b>, and press ✋ when it turns back.'],
    mud: ['改進：牠踩進泥巴時馬上按 <b>✋ 不對</b>。', 'Fix: press <b>✋ No</b> as soon as it steps in mud.'],
    lost: ['改進：讓綠色箭頭從起點一路連到狗屋。', 'Fix: make the green arrows join up all the way from the start to the kennel.'],
    out: ['改進：重新來一次，這次牠每走對一步就給骨頭。', 'Fix: start again, and this time give a bone for every right step.'],
    few: ['改進：練習太少了，牠還沒找到路。<b>多練一點</b>再考一次！', 'Fix: not enough practice yet, it has not found the way. <b>Practise more</b> and test again!'],
  };
  const DOG_WIN = {
    yard: ['<b>牠自己走回家了！</b>你沒有寫任何規則，只是在牠做對的時候給骨頭。AI 也是這樣學的，叫做<b>強化學習</b>：做對有獎勵，慢慢就會了。', '<b>It walked home on its own!</b> You did not write any rules, you just gave a bone when it got things right. AI learns like this too. It is called <b>reinforcement learning</b>: rewards for right moves, a little better each time.'],
    mud: ['<b>繞過泥巴回家了！</b>獎勵給錯，AI 就會學錯；說「不行」也是很重要的教法。最後一關：讓牠自己練習！', '<b>Home, and no mud!</b> Give the wrong rewards and an AI learns the wrong thing; saying “no” matters too. Last level: let it practise on its own!'],
    self: ['<b>牠自己走出大迷宮了！</b>沒有人一步一步教，只靠「到家有骨頭」和非常多次練習。AlphaGo 也是這樣：自己跟自己下非常多盤，再加上很強的電腦（<b>算力</b>），練出了高手都想不到的第 37 手。', '<b>It found its own way through the big maze!</b> Nobody taught it step by step: just “a bone at home” and lots and lots of practice. AlphaGo did the same, playing huge numbers of games against itself on powerful computers (<b>computing power</b>), until it found move 37, which even experts never expected.'],
  };
  const REC = {
    kasp96: { ico: '♟️', name: ['棋王先贏一次', 'The champion wins first'], text: ['1996 年 2 月，世界西洋棋王卡斯帕洛夫第一次和 IBM 的深藍比賽，最後 4:2 贏了電腦。IBM 回去把深藍改得更強……', 'In February 1996, world chess champion Garry Kasparov played IBM’s Deep Blue for the first time and beat it 4–2. IBM went back and made Deep Blue stronger…'], how: ['打敗一步仔', 'Beat One-Step'] },
    blue97: { ico: '🖥️', name: ['深藍贏了棋王', 'Deep Blue beats the champion'], text: ['1997 年 5 月 11 日，改良後的深藍贏了第 6 局，以 3.5:2.5 打敗卡斯帕洛夫，是電腦第一次在正式比賽規則下贏了世界棋王。連世界冠軍都會輸給電腦，輸一次沒關係！', 'On 11 May 1997, the improved Deep Blue won game 6 and beat Kasparov 3½–2½, the first time a computer beat a reigning world champion in a match under tournament rules. Even a world champion lost to a computer, so losing once is fine!'], how: ['輸給電腦一次', 'Lose to a robot once'] },
    move37: { ico: '⚫', name: ['AlphaGo 第 37 手', 'AlphaGo’s move 37'], text: ['2016 年 3 月 10 日，AlphaGo 和圍棋高手李世乭的第 2 局，下出一手人類大約萬分之一才會下的棋。評論員一開始以為是失誤，後來才發現是妙招。', 'On 10 March 2016, in game 2 against Go master Lee Sedol, AlphaGo played a move a human would play only about once in 10,000 times. Commentators first thought it was a mistake, then realised it was brilliant.'], how: ['讓小狗自己練習過關', 'Clear the puppy’s self-practice level'] },
    move78: { ico: '⚪', name: ['李世乭第 78 手', 'Lee Sedol’s move 78'], text: ['2016 年 3 月 13 日第 4 局，連輸三局的李世乭下出也是萬分之一的妙手，贏回一局。AlphaGo 最後 4:1 贏了比賽，但人類也找得到電腦沒想到的棋。', 'On 13 March 2016, in game 4, Lee Sedol, who had lost three games in a row, found his own one-in-10,000 move and won. AlphaGo took the match 4–1, but a human could still find a move the computer had not expected.'], how: ['守住深藍魔王', 'Hold the Deep Blue Boss to a draw'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-aiplay-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-aiplay-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  const starsRaw = load('kidsci-aiplay-stars', {}), stars = {};
  for (const k of Object.keys(starsRaw || {})) { const v = starsRaw[k]; if (M.LEVELS[+k] && Number.isInteger(v)) stars[+k] = clamp(v, 1, 3); }
  let dogCleared = load('kidsci-aiplay-dog', []).filter((i) => Number.isInteger(i) && M.DOG[i]);
  const g = { lv: 0, b: Array(9).fill(0), stage: 'ready', result: null, reason: '', line: null, placed: Array(9).fill(-9), th: null, clock: 20, demo: false, demoT: 0, fails: 0, tries: 0, hint: {}, hintSet: [], cursor: 4, hover: -1, fork: false, total: 0, endT: 0, score: { w: 0, d: 0, l: 0 }, showRec: null, fresh: null, tick: 0, round: 0, marks: [], chal: null };
  const d = { lv: 0, m: M.mapOf(0), Q: null, stage: 'ready', k: 0, from: 0, mt: 1, trail: [], walk: 0, step: 0, waitT: 0, gave: 0, reactT: 0, exam: null, examI: 0, examT: 0, path: [], muddy: false, fails: 0, demo: false, practice: 0, train: null, flash: {}, endT: 0 };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  const unlockedDog = () => Math.min(M.DOG.length - 1, dogCleared.length ? Math.max(...dogCleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); g.fresh = id; save('kidsci-aiplay-records', records);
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
  /** 電腦在算：很快的「嘀嘀」聲 */
  function blip(k = 1) { tone('sine', rnd(900, 1700) * k, rnd(700, 1300) * k, 0.045, 0.035); }
  function buzz() { tone('square', 220, 110, 0.35, 0.09); tone('sawtooth', 160, 80, 0.45, 0.05, 0.05); }
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.22, 0.12, i * 0.11)); }
  function bark() { tone('square', 700, 420, 0.09, 0.08); tone('square', 640, 380, 0.1, 0.07, 0.13); }
  function whine() { tone('sine', 900, 500, 0.4, 0.07); }
  function splash() { burst('bandpass', 700, 180, 0.45, 0.3); }

  // ---------- 畫布（用螢幕座標畫） ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  const cam = { s: 1, ox: 0, oy: 0 };
  const sx = (x) => x, sy = (y) => y;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr, 0, 0, dpr, dpr * rnd(-j, j), dpr * rnd(-j, j)); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)', maxW = 0 } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    if (maxW) { const tw = ctx.measureText(text).width; if (tw > maxW) ctx.font = `${weight} ${Math.max(9, size * maxW / tw)}px ${FONT}`; } // 太長就縮小字，不要壓到別的東西
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  // 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開，不會疊在一起
  const floats = [];
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    for (let i = floats.length - 1; i >= 0; i--) if (!floats[i].el.isConnected) floats.splice(i, 1);
    const same = floats.find((f) => f.text === text);
    if (same) { same.el.style.animation = 'none'; void same.el.offsetWidth; same.el.style.animation = ''; clearTimeout(same.to); same.to = setTimeout(() => same.el.remove(), 1600); return; }
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(x, 80, cw - 80)}px`; el.style.top = `${clamp(y + floats.length * 40, 60, ch - 30)}px`;
    box.append(el);
    const f = { text, el, to: setTimeout(() => el.remove(), 1600) };
    floats.push(f);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vy -= 10 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 12; }
      else if (p.kind === 'confetti') { p.vy += 160 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark' || p.kind === 'drop') p.vy += 260 * dt;
      else if (p.kind === 'heart') { p.vy -= 10 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '170,176,190'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(${p.col || '255,230,120'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(120,80,40,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'heart') { ctx.globalAlpha = Math.min(1, a * 2); heart(p.x, p.y, p.r, p.col || '#ff6f91'); ctx.globalAlpha = 1; }
    }
  }
  function heart(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.4, y - r * 0.2, x - r * 0.6, y - r * 1.2, x, y - r * 0.4); ctx.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.4, y - r * 0.2, x, y + r * 0.9); ctx.fill(); }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 300); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, col, n = 18) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 170); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.8), col); } }
  function bg(top, bottom) {
    screen();
    const gr = ctx.createLinearGradient(0, 0, 0, ch);
    gr.addColorStop(0, top); gr.addColorStop(1, bottom);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ---------- 玩法一：打敗電腦大魔王 ----------
  const lvNow = () => M.level(g.lv);
  const botNow = () => BOTS[lvNow().id];
  // 版面：寬的畫面棋盤在左、機器人和搜尋樹在右；直的畫面（手機）棋盤在上、搜尋樹在下
  function layout() {
    const top = narrow ? 52 : 58, pad = narrow ? 8 : 12;
    if (ch > cw * 1.12) {
      const treeH = Math.max(150, Math.round(ch * 0.34));
      const S = Math.max(90, Math.min(cw - pad * 2 - 10, ch - top - treeH - pad - 10));
      const bx = (cw - S) / 2, by = top;
      const px = pad, py = by + S + 12, pw = cw - pad * 2, ph = ch - py - pad;
      const R = clamp(ph * 0.17, 18, 28), rx = px + Math.max(46, R + 12), ry = py + R * 1.35 + 4;
      return { top, pad, S, bx, by, cs: S / 3, vert: true, px, py, pw, ph, R, rx, ry, textX: rx, lookY: ry + R + 12, cntY: ry + R + 30, tx: px + Math.max(96, R * 2 + 40), tw: pw - Math.max(96, R * 2 + 40) - 6, ty0: py + 6, ty1: py + ph - 6 };
    }
    const colW = Math.round(cw >= 640 ? Math.min(330, cw * 0.42) : cw * 0.4);
    const avail = cw - colW - pad * 3;
    const S = Math.max(90, Math.min(ch - top - pad - 4, avail));
    const bx = pad + (avail - S) / 2, by = top + Math.max(0, (ch - top - pad - S) * 0.35);
    const px = cw - colW - pad, py = 8, pw = colW, ph = ch - 16;
    const R = clamp(colW * 0.17, 18, 34), rx = px + (colW < 230 ? Math.min(colW / 2, colW - 58 - R) : colW / 2), ry = 14 + R * 1.3;
    const lookY = ry + R + (narrow ? 12 : 14), cntY = lookY + (narrow ? 16 : 19);
    return { top, pad, S, bx, by, cs: S / 3, vert: false, px, py, pw, ph, R, rx, ry, textX: px + colW / 2, lookY, cntY, tx: px + 4, tw: colW - 8, ty0: cntY + (narrow ? 12 : 15), ty1: ch - 14 };
  }
  const cellAt = (lo, px, py) => { const c = Math.floor((px - lo.bx) / lo.cs), r = Math.floor((py - lo.by) / lo.cs); return c >= 0 && c < 3 && r >= 0 && r < 3 ? r * 3 + c : -1; };
  function resetGame() {
    Object.assign(g, { b: Array(9).fill(0), stage: 'ready', result: null, reason: '', line: null, placed: Array(9).fill(-9), th: null, clock: lvNow().time, demo: false, demoT: 0, hintSet: [], fork: false, total: 0, endT: 0, tick: 0 });
    parts.length = 0; $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || !M.LEVELS[i] || (g.stage !== 'ready' && g.stage !== 'over')) return;
    ac(); g.lv = i; g.fails = 0; g.score = { w: 0, d: 0, l: 0 }; g.showRec = null; g.round = 0; g.marks = []; g.chal = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function startGame(demo = false) {
    if (g.stage !== 'ready' && g.stage !== 'over') return;
    ac(); resetGame(); g.demo = !!demo; g.stage = 'play'; g.tries++; g.showRec = null; g.fresh = null;
    if (!g.demo) { if (!g.round || g.chal) { g.round = 1; g.marks = []; g.chal = null; } else g.round++; }
    tone('sine', 300, 700, 0.3, 0.1);
    nextTurn(); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    canvas?.focus({ preventScroll: true });
  }
  function nextTurn() {
    const r = M.result(g.b);
    if (r) { finish(r); return; }
    if (M.turn(g.b, lvNow().first) === M.BOT) { beginThink(); return; }
    g.stage = 'kid'; g.clock = lvNow().time; g.demoT = 0.9; g.tick = Math.ceil(g.clock);
    g.hintSet = g.hint[g.lv] || g.demo ? M.coachSet(g.b, g.lv).moves : [];
    if (g.b[g.cursor]) g.cursor = M.empties(g.b)[0];
    renderPanel();
  }
  function thinkDur(nodes) { return [0.9, 1.3, 1.9][g.lv] ?? clamp(1.1 + 0.48 * Math.log10(Math.max(10, nodes)), 1.4, 4); }
  function beginThink() {
    g.stage = 'think';
    const t = M.think(g.b, g.lv);
    g.th = { ...t, t: 0, dur: thinkDur(t.nodes), blipT: 0, showT: 0 };
    g.total += t.nodes;
    renderPanel();
  }
  function kidMove(i, fromDemo = false) {
    if (g.stage !== 'kid' || i < 0 || g.b[i] || (g.demo && !fromDemo)) return;
    ac(); g.b = M.play(g.b, i, M.KID); g.placed[i] = time; g.cursor = i;
    tone('triangle', 520, 700, 0.12, 0.12); const lo = layout(); sparks(lo.bx + (i % 3 + 0.5) * lo.cs, lo.by + (Math.floor(i / 3) + 0.5) * lo.cs, '255,178,110', 10);
    nextTurn();
  }
  function botPlace() {
    const i = g.th.move; g.b = M.play(g.b, i, M.BOT); g.placed[i] = time;
    tone('square', 330, 250, 0.1, 0.08); tone('sine', 880, 660, 0.12, 0.06, 0.04);
    if (M.threats(g.b, M.BOT).filter((k) => !g.b[k]).length >= 2) g.fork = true;
    g.th = null;
    nextTurn();
  }
  function finish(r) {
    const lv = lvNow(); g.result = r; g.stage = 'over'; g.endT = 0; g.line = M.winLine(g.b); g.fresh = null;
    const ok = r !== 'time' && M.passed(g.lv, r);
    if (r === 'win') g.score.w++; else if (r === 'draw') g.score.d++; else g.score.l++;
    const lo = layout(), mid = [lo.bx + lo.S / 2, lo.by + lo.S / 2];
    if (ok) {
      g.reason = 'ok'; confetti(mid[0], mid[1] - lo.S * 0.2); fanfare();
      if (r === 'win') { for (let i = 0; i < 16; i++) puff(lo.rx + rnd(-20, 20), lo.ry, rnd(-40, 40), rnd(-60, -20), 'smoke', rnd(6, 12), rnd(1, 2)); boom(0.3); }
      if (!g.demo) {
        g.marks.push('win'); g.chal = 'won';
        const st = M.starsFor(g.round); if (!(stars[g.lv] >= st)) { stars[g.lv] = st; save('kidsci-aiplay-stars', stars); }
        if (!cleared.includes(g.lv)) { cleared.push(g.lv); save('kidsci-aiplay-levels', cleared); }
        if (lv.id === 'peek') unlock('kasp96');
        if (lv.id === 'deep') unlock('move78');
      }
      floatText(r === 'win' ? T('你贏了！', 'You win!') : T('守住了！', 'Held!'), mid[0], mid[1] - lo.S * 0.25);
      if (!g.demo) floatText('⭐'.repeat(M.starsFor(g.round)), mid[0], mid[1] - lo.S * 0.25);
    } else {
      g.reason = r === 'time' ? 'time' : r === 'draw' ? 'draw' : g.fork ? 'fork' : 'line';
      if (r === 'draw') { tone('sine', 440, 330, 0.4, 0.1); floatText(T('和局', 'Draw'), mid[0], mid[1] - lo.S * 0.25); }
      else { buzz(); if (!reduce) shake = 0.35; floatText(r === 'time' ? T('時間到！', 'Time!') : T('電腦贏了', 'Robot wins'), mid[0], mid[1] - lo.S * 0.25); }
      if (!g.demo) { g.fails++; g.hint[g.lv] = true; g.marks.push('x'); if (g.round >= lv.tries) g.chal = 'lost'; if (r !== 'draw') unlock('blue97'); }
    }
    renderPanel();
  }
  function demoGame() { if (g.stage !== 'ready' && g.stage !== 'over') return; startGame(true); }
  function stepBoss(dt) {
    stepParts(dt);
    if (g.stage === 'kid') {
      if (g.demo) { g.demoT -= dt * speed; if (g.demoT <= 0) kidMove(M.coach(g.b, g.lv).move, true); return; }
      g.clock -= dt;
      const c = Math.ceil(g.clock);
      if (c < g.tick) { g.tick = c; if (c <= 5 && c > 0) tone('square', 1200, 1200, 0.04, 0.05); updateBoss(); }
      if (g.clock <= 0) finish('time');
    } else if (g.stage === 'think') {
      const th = g.th;
      if (th.t < th.dur) {
        th.t += dt * speed; th.blipT -= dt;
        if (th.blipT <= 0) { th.blipT = 0.07; blip(g.lv === 3 ? 0.8 : 1); }
        if (th.t >= th.dur) { ding(); updateBoss(true); }
      } else {
        th.showT += dt * speed;
        if (th.showT >= (g.lv === 0 ? 0.8 : 1.15)) botPlace();
      }
    } else if (g.stage === 'over') g.endT += dt;
  }
  // 臉：電腦覺得這一格會贏（笑）、會輸（哭）、看不出來（平）
  function face(x, y, r, v) {
    const kind = v > 50 ? 'win' : v < -50 ? 'lose' : 'meh';
    ctx.fillStyle = kind === 'win' ? '#5be28a' : kind === 'lose' ? '#ff6b5a' : '#9aa7b6';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#0b1626'; ctx.fillStyle = '#0b1626'; ctx.lineWidth = Math.max(1.4, r * 0.14); ctx.lineCap = 'round';
    for (const dx of [-0.35, 0.35]) { ctx.beginPath(); ctx.arc(x + dx * r, y - 0.2 * r, r * 0.12, 0, 7); ctx.fill(); }
    ctx.beginPath();
    if (kind === 'win') ctx.arc(x, y + 0.05 * r, r * 0.45, 0.15 * Math.PI, 0.85 * Math.PI);
    else if (kind === 'lose') ctx.arc(x, y + 0.6 * r, r * 0.4, 1.2 * Math.PI, 1.8 * Math.PI);
    else { ctx.moveTo(x - 0.35 * r, y + 0.32 * r); ctx.lineTo(x + 0.35 * r, y + 0.32 * r); }
    ctx.stroke(); ctx.lineCap = 'butt';
  }
  function drawO(x, y, r, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = 'rgba(255,140,60,.7)'; ctx.shadowBlur = r * 0.5;
    ctx.strokeStyle = '#ff9a4a'; ctx.lineWidth = r * 0.34; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, 7); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,236,200,.85)'; ctx.lineWidth = r * 0.09; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 3.6, 4.6); ctx.stroke();
    ctx.restore();
  }
  function drawX(x, y, r, k = 1, col = '#6fd6ff') {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = col; ctx.shadowBlur = r * 0.6; ctx.strokeStyle = col; ctx.lineWidth = r * 0.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.6); ctx.lineTo(r * 0.6, r * 0.6); ctx.moveTo(r * 0.6, -r * 0.6); ctx.lineTo(-r * 0.6, r * 0.6); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(230,250,255,.9)'; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.55); ctx.lineTo(r * 0.45, r * 0.4); ctx.stroke();
    ctx.restore();
  }
  function miniBoard(x, y, s, b, hi = -1, col = '#1a2a44') {
    rr(x - s / 2, y - s / 2, s, s, s * 0.18); ctx.fillStyle = col; ctx.fill();
    const c = s / 3.4, o = -c;
    for (let i = 0; i < 9; i++) {
      const px = x + o + (i % 3) * c, py = y + o + Math.floor(i / 3) * c;
      if (i === hi) { ctx.fillStyle = '#ffe36a'; ctx.beginPath(); ctx.arc(px, py, c * 0.42, 0, 7); ctx.fill(); }
      else if (b[i] === M.KID) { ctx.fillStyle = '#ff9a4a'; ctx.beginPath(); ctx.arc(px, py, c * 0.3, 0, 7); ctx.fill(); }
      else if (b[i] === M.BOT) { ctx.fillStyle = '#6fd6ff'; ctx.fillRect(px - c * 0.26, py - c * 0.26, c * 0.52, c * 0.52); }
    }
  }
  /** 機器人：mood = idle、think、happy（它贏了）、sad（它輸了）、meh（和局） */
  function drawBot(x, y, R, id, mood) {
    const B = BOTS[id], big = id === 'deep';
    ctx.save(); ctx.translate(x, y + (mood === 'think' && !reduce ? Math.sin(time * 18) * 1.2 : 0));
    // 天線
    ctx.strokeStyle = '#c9d3e0'; ctx.lineWidth = R * 0.08;
    const ants = id === 'block' ? [-0.4, 0.4] : [0];
    for (const a of ants) { ctx.beginPath(); ctx.moveTo(a * R, -R * 0.75); ctx.lineTo(a * R * 1.2, -R * 1.15); ctx.stroke(); const on = mood === 'think' ? (Math.sin(time * 30) > 0 ? 1 : 0.3) : 0.6 + 0.4 * Math.sin(time * 3); ctx.fillStyle = `rgba(255,${mood === 'happy' ? 90 : 220},90,${on})`; ctx.beginPath(); ctx.arc(a * R * 1.2, -R * 1.2, R * 0.13, 0, 7); ctx.fill(); }
    if (big) { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(-R * 0.62, -R * 0.78); ctx.lineTo(-R * 0.66, -R * 1.18); ctx.lineTo(-R * 0.3, -R * 0.92); ctx.lineTo(0, -R * 1.28); ctx.lineTo(R * 0.3, -R * 0.92); ctx.lineTo(R * 0.66, -R * 1.18); ctx.lineTo(R * 0.62, -R * 0.78); ctx.fill(); }
    // 耳朵
    ctx.fillStyle = B.dark; for (const s of [-1, 1]) { rr(s * R * 1.02 - R * 0.12, -R * 0.3, R * 0.24, R * 0.6, R * 0.08); ctx.fill(); }
    // 頭
    const hg = ctx.createLinearGradient(0, -R, 0, R);
    hg.addColorStop(0, B.col); hg.addColorStop(1, B.dark);
    rr(-R, -R * 0.82, R * 2, R * 1.64, R * 0.38); ctx.fillStyle = hg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = R * 0.05; ctx.stroke();
    // 螢幕臉
    rr(-R * 0.78, -R * 0.56, R * 1.56, R * 1.12, R * 0.24); ctx.fillStyle = '#081322'; ctx.fill();
    const eye = '#9ff3ff';
    ctx.strokeStyle = eye; ctx.fillStyle = eye; ctx.lineWidth = R * 0.11; ctx.lineCap = 'round';
    if (id === 'four') { ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = R * 0.06; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.36, -R * 0.08, R * 0.24, 0, 7); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-R * 0.12, -R * 0.1); ctx.lineTo(R * 0.12, -R * 0.1); ctx.stroke(); ctx.strokeStyle = eye; ctx.lineWidth = R * 0.11; }
    if (mood === 'think') {
      for (let k = 0; k < 3; k++) { const on = Math.floor(time * 10) % 3 === k; ctx.globalAlpha = on ? 1 : 0.3; ctx.beginPath(); ctx.arc((k - 1) * R * 0.36, -R * 0.08, R * 0.1, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    } else if (mood === 'happy') {
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.36, -R * 0.02, R * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, R * 0.12, R * 0.26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else if (mood === 'sad') {
      ctx.strokeStyle = '#ff8a7a';
      for (const s of [-1, 1]) { const ex = s * R * 0.36, ey = -R * 0.1, e = R * 0.13; ctx.beginPath(); ctx.moveTo(ex - e, ey - e); ctx.lineTo(ex + e, ey + e); ctx.moveTo(ex + e, ey - e); ctx.lineTo(ex - e, ey + e); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, R * 0.4, R * 0.22, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
    } else {
      const blink = mood === 'idle' && Math.sin(time * 1.7) > 0.97;
      for (const s of [-1, 1]) { if (blink) { ctx.beginPath(); ctx.moveTo(s * R * 0.36 - R * 0.12, -R * 0.08); ctx.lineTo(s * R * 0.36 + R * 0.12, -R * 0.08); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(s * R * 0.36, -R * 0.08, R * 0.12, 0, 7); ctx.fill(); } }
      ctx.beginPath(); ctx.moveTo(-R * 0.22, R * 0.28); ctx.lineTo(R * 0.22, R * 0.28); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.restore();
  }
  /** 搜尋樹：從機器人的頭往下長。第 1 層是每一個候選的小棋盤，下面是一層一層的點。 */
  const hash = (n) => { const v = Math.sin(n) * 43758.5453; return v - Math.floor(v); };
  function drawTree(lo, th, ty0, ty1) {
    const x0 = lo.tx, w = lo.tw, xs = th.scores.length;
    const layers = th.layers, nL = Math.min(layers.length, lo.vert ? 3 : 4);
    const rowH = (ty1 - ty0) / (nL + 0.6);
    const prog = clamp(th.t / th.dur, 0, 1) * (nL + 0.3);
    const rootY = ty0 + rowH * 0.3;
    miniBoard(x0 + w / 2, rootY, Math.min(26, rowH * 0.7), g.b);
    const slot = w / xs;
    const y1 = rootY + rowH;
    const shown1 = clamp(prog, 0, 1) * xs;
    // 線和第 2 層以下
    for (let k = 0; k < xs; k++) {
      if (k >= shown1) break;
      const cx = x0 + slot * (k + 0.5);
      ctx.strokeStyle = 'rgba(160,220,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + w / 2, rootY + 8); ctx.lineTo(cx, y1 - 8); ctx.stroke();
      // 往下幾層：每一層的點平均分到這個候選的格子裡
      for (let L2 = 1; L2 < nL; L2++) {
        const f = clamp(prog - L2, 0, 1); if (f <= 0) break;
        const per = layers[L2] / xs, n = Math.min(L2 === 1 ? Math.round(per) : 28, Math.max(1, Math.round(per)));
        const yy = y1 + rowH * L2, py = yy - rowH;
        const nShow = Math.ceil(n * f);
        for (let j = 0; j < nShow; j++) {
          const dx = x0 + slot * k + slot * ((j + 0.5) / n);
          const jy = L2 >= 2 ? (hash(j * 12.9898 + k * 78.233 + L2 * 3.1) - 0.5) * rowH * 0.42 : 0;
          if (L2 === 1) { ctx.strokeStyle = 'rgba(160,220,255,.22)'; ctx.beginPath(); ctx.moveTo(cx, py + 6); ctx.lineTo(dx, yy - 3); ctx.stroke(); }
          const hueA = L2 === 1 ? 0.9 : 0.6;
          ctx.fillStyle = `rgba(${L2 === 1 ? '180,235,255' : L2 === 2 ? '150,200,255' : '200,170,255'},${hueA})`;
          ctx.beginPath(); ctx.arc(dx, yy + jy, L2 === 1 ? 2.3 : 1.4, 0, 7); ctx.fill();
        }
      }
    }
    // 第 1 層的小棋盤（最後蓋在線上面）
    const s1 = Math.min(30, slot * 0.86, rowH * 0.8), done = th.t >= th.dur;
    for (let k = 0; k < xs; k++) {
      if (k >= shown1) break;
      const cx = x0 + slot * (k + 0.5), sc = th.scores[k];
      if (s1 >= 13) miniBoard(cx, y1, s1, g.b, sc.i, done && sc.i === th.move ? '#3b3a10' : '#1a2a44');
      else { ctx.fillStyle = '#ffe36a'; ctx.beginPath(); ctx.arc(cx, y1, 3, 0, 7); ctx.fill(); }
      if (done && rowH >= 40) face(cx, y1 - s1 / 2 - 6, Math.max(5, Math.min(8, s1 * 0.3)), sc.v);
      if (done && sc.i === th.move) { ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = 2; rr(cx - s1 / 2 - 3, y1 - s1 / 2 - 3, s1 + 6, s1 + 6, 5); ctx.stroke(); }
    }
    if (layers.length > nL || th.depth > nL) {
      const more = th.nodes - layers.slice(0, nL).reduce((a, b) => a + b, 0);
      if (more > 0 && prog > nL) label(T(`…再往下還有 ${fmt(more)} 個`, `…and ${fmt(more)} more below`), x0 + w / 2, Math.min(ty1 - 6, y1 + rowH * (nL - 0.4)), { size: narrow ? 10 : 11.5, color: '#c6b5ff' });
    }
  }
  /** 第 2 關開始前：棋盤上自己播一次「雙頭陷阱」（⭕ 同時有兩條線只差一格，✖ 只擋得了一條），大約 4 秒重播一次 */
  function drawForkDemo(lo) {
    const cyc = 4.2, t = reduce ? 3.4 : (time % cyc);
    const at = (i) => [lo.bx + (i % 3 + 0.5) * lo.cs, lo.by + (Math.floor(i / 3) + 0.5) * lo.cs];
    const pop = (t0) => (reduce ? 1 : 1 + 0.5 * (1 - ease(clamp((t - t0) / 0.3, 0, 1))));
    const r = lo.cs * 0.3, fade = t > cyc - 0.35 ? clamp((cyc - t) / 0.35, 0, 1) : 1;
    ctx.globalAlpha = fade;
    for (const i of [0, 8]) { const [x, y] = at(i); drawO(x, y, r, 1); }
    for (const i of [4, 2]) { const [x, y] = at(i); drawX(x, y, r, 1, '#6fd6ff'); }
    if (t > 0.5) { const [x, y] = at(6); drawO(x, y, r, pop(0.5)); }
    if (t > 1.0 && t < 2.9) {
      // 兩條「只差一格」的線一起亮
      const k = 0.6 + 0.4 * Math.sin(time * 8);
      for (const [a, b, gap] of [[0, 6, 3], [6, 8, 7]]) {
        const [ax, ay] = at(a), [bx, by] = at(b), [gx, gy] = at(gap);
        ctx.strokeStyle = `rgba(255,211,77,${0.5 * k})`; ctx.lineWidth = lo.cs * 0.1; ctx.lineCap = 'round'; ctx.setLineDash([lo.cs * 0.12, lo.cs * 0.14]);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt';
        if (!(t > 2.1 && gap === 3)) { ctx.strokeStyle = `rgba(255,227,106,${0.55 + 0.45 * k})`; ctx.lineWidth = 3; rr(gx - lo.cs * 0.42, gy - lo.cs * 0.42, lo.cs * 0.84, lo.cs * 0.84, 12); ctx.stroke(); label('!', gx, gy, { size: lo.cs * 0.42, color: '#ffe36a' }); }
      }
    }
    if (t > 2.1) { const [x, y] = at(3); drawX(x, y, r, pop(2.1), '#6fd6ff'); }
    if (t > 2.7) { const [x, y] = at(7); drawO(x, y, r, pop(2.7)); }
    if (t > 2.9) {
      const [ax, ay] = at(6), [bx, by] = at(8), f = reduce ? 1 : ease(clamp((t - 2.9) / 0.4, 0, 1));
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = lo.cs * 0.12; ctx.lineCap = 'round'; ctx.shadowColor = '#ffd34d'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mix(ax, bx, f), mix(ay, by, f)); ctx.stroke(); ctx.shadowBlur = 0; ctx.lineCap = 'butt';
    }
    ctx.globalAlpha = 1;
    const cap = t < 1.0 ? T('看：雙頭陷阱', 'Watch: a double trap') : t < 2.1 ? T('兩條線都差一格！', 'Two lines, one square short!') : t < 2.9 ? T('它只擋得了一條……', 'It can only block one…') : T('你贏了！', 'You win!');
    label(cap, lo.bx + lo.S / 2, lo.by - (narrow ? 16 : 20), { size: narrow ? 13 : 15, color: '#ffe9a8', maxW: lo.S });
  }
  function drawBoss() {
    const lo = layout(), lv = lvNow(), B = botNow();
    bg('#101a3a', '#060b18');
    // 背景的電路線
    ctx.strokeStyle = 'rgba(90,140,255,.08)'; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const y = (i + 0.5) * ch / 9; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw * 0.3, y); ctx.lineTo(cw * 0.34, y + 14); ctx.lineTo(cw, y + 14); ctx.stroke(); }
    const pulse = (time * 0.25) % 1;
    ctx.fillStyle = 'rgba(120,180,255,.35)'; ctx.beginPath(); ctx.arc(pulse * cw, ch * 0.5 / 9 + 14 * (pulse > 0.34 ? 1 : 0), 2.5, 0, 7); ctx.fill();
    // 標題
    // 標題：左上角留給 3 個機會圈圈（約 62px），標題放不下就往右挪，不縮小字
    const title = `${B.ico} ${T(`第 ${g.lv + 1} 關：`, `Level ${g.lv + 1}: `)}${L(B.name)}`, titleY = narrow ? 15 : 17, tSize = narrow ? 14 : 16, left = g.demo ? 8 : 62;
    ctx.font = `700 ${tSize}px ${FONT}`;
    const right = lo.vert ? cw - 62 : lo.px - 8, room = right - left, tw = Math.min(ctx.measureText(title).width, room);
    const titleX = clamp(lo.vert ? cw / 2 : lo.bx + lo.S / 2, left + tw / 2, right - tw / 2);
    label(title, titleX, titleY, { size: tSize, maxW: room });
    // 左上角：這次挑戰的 3 次機會（⭕ 還沒用、✖ 輸掉、★ 過關）
    if (!g.demo) {
      const cur = g.stage !== 'ready' && g.round ? g.round : 0, pr = narrow ? 6.5 : 7.5;
      for (let k = 0; k < lv.tries; k++) {
        const x = 12 + pr + k * (pr * 2 + 4), y = titleY, m = g.marks[k];
        ctx.beginPath(); ctx.arc(x, y, pr + 2, 0, 7); ctx.fillStyle = m === 'win' ? '#3a3216' : m === 'x' ? '#2a1820' : '#16243c'; ctx.fill();
        if (k === cur - 1 && !m) { ctx.strokeStyle = `rgba(255,211,77,${0.6 + 0.4 * Math.sin(time * 5)})`; ctx.lineWidth = 2; ctx.stroke(); }
        if (m === 'win') label('★', x, y + 1, { size: pr * 2, color: '#ffd34d', outline: 'rgba(0,0,0,0)' });
        else if (m === 'x') label('✖', x, y + 1, { size: pr * 1.5, color: '#ff8a7a', outline: 'rgba(0,0,0,0)' });
        else { ctx.strokeStyle = k >= cur - 1 && cur ? '#ffb26e' : 'rgba(255,178,110,.45)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, pr * 0.62, 0, 7); ctx.stroke(); }
      }
    }
    // 時間條
    const bw = lo.S, tbY = lo.by - (narrow ? 18 : 22);
    if (g.stage === 'kid' && !g.demo) {
      const f = clamp(g.clock / lv.time, 0, 1), low = g.clock <= 5;
      rr(lo.bx, tbY, bw, 8, 4); ctx.fillStyle = '#0b1626'; ctx.fill();
      rr(lo.bx, tbY, Math.max(8, bw * f), 8, 4); ctx.fillStyle = low ? (Math.sin(time * 14) > 0 ? '#ff6b5a' : '#ffb0a3') : '#5be28a'; ctx.fill();
      label(T(`輪到你 ⭕　${Math.ceil(g.clock)} 秒`, `Your turn ⭕  ${Math.ceil(g.clock)}s`), lo.bx + bw / 2, tbY - (narrow ? 9 : 10), { size: narrow ? 11.5 : 13, color: low ? '#ffb0a3' : '#d8ffe6', maxW: bw });
    } else if (g.stage === 'kid' && g.demo) label(T('隊長示範中……', 'The Captain is playing…'), lo.bx + bw / 2, tbY + 2, { size: narrow ? 11.5 : 13, color: '#ffe0a8', maxW: bw });
    else if (g.stage === 'think') label(T(`${L(B.name)}在算……`, `${L(B.name)} is thinking…`), lo.bx + bw / 2, tbY + 2, { size: narrow ? 11.5 : 13, color: B.col, maxW: bw });
    // 棋盤
    rr(lo.bx - 6, lo.by - 6, lo.S + 12, lo.S + 12, 18); ctx.fillStyle = '#0d1a33'; ctx.fill();
    ctx.strokeStyle = 'rgba(120,170,255,.35)'; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const x = lo.bx + (i % 3) * lo.cs, y = lo.by + Math.floor(i / 3) * lo.cs;
      rr(x + 4, y + 4, lo.cs - 8, lo.cs - 8, 12);
      const hov = (g.stage === 'kid' && !g.demo && !g.b[i] && (i === g.hover || i === g.cursor && kbd));
      ctx.fillStyle = hov ? '#223a63' : '#14233f'; ctx.fill();
      if (g.stage === 'kid' && !g.b[i] && g.hintSet.includes(i)) {
        const a = 0.35 + 0.25 * Math.sin(time * 5);
        ctx.strokeStyle = `rgba(255,227,106,${a + 0.3})`; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = `rgba(255,227,106,${a * 0.35})`; ctx.fill();
      }
      if (hov && i === g.cursor && kbd) { ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 2.5; ctx.stroke(); }
    }
    for (let i = 0; i < 9; i++) {
      const x = lo.bx + (i % 3 + 0.5) * lo.cs, y = lo.by + (Math.floor(i / 3) + 0.5) * lo.cs, r = lo.cs * 0.36;
      const age = time - g.placed[i], k = age < 0.3 && !reduce ? 1 + 0.5 * (1 - ease(age / 0.3)) : 1;
      if (g.b[i] === M.KID) drawO(x, y, r, k);
      else if (g.b[i] === M.BOT) drawX(x, y, r, k, BOTS[lv.id].col === '#5b9bff' ? '#7fb2ff' : '#6fd6ff');
    }
    // 它的判斷（臉）出現在每個空格上
    if (g.stage === 'think' && g.th && g.th.t >= g.th.dur) {
      for (const sc of g.th.scores) {
        const x = lo.bx + (sc.i % 3 + 0.5) * lo.cs, y = lo.by + (Math.floor(sc.i / 3) + 0.5) * lo.cs;
        face(x, y, lo.cs * 0.2, sc.v);
        if (sc.i === g.th.move) { ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, lo.cs * 0.32 + Math.sin(time * 12) * 2, 0, 7); ctx.stroke(); }
      }
    }
    // 連成線
    if (g.line) {
      const a = g.line[0], b = g.line[2], f = ease(clamp(g.endT / 0.45, 0, 1));
      const ax = lo.bx + (a % 3 + 0.5) * lo.cs, ay = lo.by + (Math.floor(a / 3) + 0.5) * lo.cs, bx = lo.bx + (b % 3 + 0.5) * lo.cs, by = lo.by + (Math.floor(b / 3) + 0.5) * lo.cs;
      const col = g.b[a] === M.KID ? '#ffd34d' : '#ff6b5a';
      ctx.strokeStyle = col; ctx.lineWidth = lo.cs * 0.12; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mix(ax, bx, f), mix(ay, by, f)); ctx.stroke(); ctx.shadowBlur = 0; ctx.lineCap = 'butt';
    }
    if (g.stage === 'ready' && lv.id === 'block') drawForkDemo(lo);
    else if (g.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 開始對戰」', 'Press “▶ Start”'), lo.bx + lo.S / 2, lo.by + lo.S / 2, { size: narrow ? 15 : 19, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    // 機器人和搜尋樹
    ctx.fillStyle = 'rgba(10,20,40,.55)'; rr(lo.px, lo.py, lo.pw, lo.ph, 16); ctx.fill();
    const R = lo.R;
    const mood = g.stage === 'think' && g.th && g.th.t < g.th.dur ? 'think' : g.stage === 'over' ? (g.result === 'lose' || g.result === 'time' ? 'happy' : g.result === 'win' ? 'sad' : 'meh') : 'idle';
    drawBot(lo.rx, lo.ry, R, lv.id, mood);
    if (mood === 'sad' && Math.random() < 0.2) puff(lo.rx + rnd(-R, R), lo.ry - R * 0.6, rnd(-10, 10), rnd(-40, -20), 'smoke', rnd(4, 8), rnd(0.8, 1.5));
    const tx = lo.vert ? lo.rx : lo.textX;
    label(`${L(B.look)}`, tx, lo.lookY, { size: narrow || lo.vert ? 11 : 12.5, color: B.col, maxW: lo.vert ? 110 : lo.pw - 10 });
    const nodes = g.th ? (g.th.t >= g.th.dur ? g.th.nodes : g.th.nodes * Math.pow(clamp(g.th.t / g.th.dur, 0, 1), 2)) : 0;
    const cnt = g.th ? (lo.vert ? fmt(nodes) : T(`算了 ${fmt(nodes)} 種`, `${fmt(nodes)} checked`)) : g.stage === 'over' ? (lo.vert ? fmt(g.total) : T(`這盤共算 ${fmt(g.total)} 種`, `${fmt(g.total)} this game`)) : T('等你下……', 'Waiting…');
    label(cnt, tx, lo.cntY, { size: narrow ? 12 : lo.vert ? 14 : 15, color: '#fff3d6', weight: 800, maxW: lo.vert ? 110 : lo.pw - 10 });
    if (lo.vert && (g.th || g.stage === 'over')) label(g.th ? T('種下法', 'moves checked') : T('這盤共算', 'this game'), tx, lo.cntY + 16, { size: 10.5, color: '#c6d3e0' });
    if (g.th) drawTree(lo, g.th, lo.ty0, lo.ty1);
    else {
      // 還沒想的時候：畫出它會往後看幾層（它下、你下、它下……）
      const rows = Math.min(4, lv.depth), ty = lo.ty0 + 14, gap = Math.min(34, (lo.ty1 - ty - 20) / (rows + 1.2));
      for (let k = 0; k <= rows; k++) {
        const n = k === 0 ? 1 : Math.min(12, 1 + k * 3), y = ty + k * gap;
        for (let j = 0; j < n; j++) { ctx.fillStyle = k ? `rgba(${k % 2 ? '120,200,255' : '255,170,110'},${0.5 + 0.1 * k})` : '#ffe36a'; ctx.beginPath(); ctx.arc(lo.tx + 34 + (lo.tw - 40) * ((j + 0.5) / n), y, k ? 2.6 : 4.5, 0, 7); ctx.fill(); }
        if (k) label(k % 2 ? T(`${k} 它`, `${k} it`) : T(`${k} 你`, `${k} you`), lo.tx + 14, y, { size: 10.5, color: k % 2 ? '#9fdcff' : '#ffc79a', align: 'left' });
      }
      if (lv.depth > 4) label(T('……一直算到最後一步', '…right to the last move'), lo.tx + lo.tw / 2, ty + (rows + 0.9) * gap, { size: narrow ? 10 : 11.5, color: '#c6b5ff' });
    }
    drawParts();
  }

  // ---------- 玩法二：訓練 AI 小狗 ----------
  const dogLv = () => M.DOG[d.lv];
  function dogLayout() {
    const m = d.m, top = narrow ? 44 : 52, pad = 10;
    const cs = Math.floor(Math.min((cw - pad * 2) / m.w, (ch - top - pad) / m.h));
    const gw = cs * m.w, gh = cs * m.h;
    return { cs, gx: (cw - gw) / 2, gy: top + (ch - top - pad - gh) / 2, gw, gh, top };
  }
  const cellXY = (lo, k) => [lo.gx + (k % d.m.w + 0.5) * lo.cs, lo.gy + (Math.floor(k / d.m.w) + 0.5) * lo.cs];
  function resetDog(keepQ = false) {
    d.m = M.mapOf(d.lv);
    if (!keepQ || !d.Q) d.Q = M.newQ(d.m);
    Object.assign(d, { stage: 'ready', k: d.m.start, from: d.m.start, mt: 1, trail: [], step: 0, waitT: 0, gave: 0, reactT: 0, exam: null, examI: 0, examT: 0, path: [], muddy: false, train: null, flash: {}, endT: 0, result: null });
    if (!keepQ) { d.walk = 0; d.practice = 0; }
    parts.length = 0; $('#float')?.replaceChildren();
  }
  function selectDog(i) {
    if (i > unlockedDog() || !M.DOG[i] || !['ready', 'pass', 'fail', 'examfail'].includes(d.stage)) return;
    ac(); d.lv = i; d.fails = 0; d.demo = false; resetDog(); pop(560, 0.1); renderPanel();
  }
  function startWalk(demo = false) {
    const lv = dogLv();
    if (lv.mode !== 'teach' || !['ready', 'examfail'].includes(d.stage) || d.walk >= lv.walks) return;
    ac(); d.demo = !!demo || d.demo; d.walk++; d.stage = 'walk'; d.k = d.m.start; d.from = d.m.start; d.mt = 1; d.trail = []; d.step = 0; d.muddy = false; d.path = []; d.exam = null; d.result = null;
    tone('sine', 500, 800, 0.15, 0.08);
    nextStep(); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function nextStep() {
    const lv = dogLv();
    if (d.k === d.m.home || d.step >= lv.steps) { endWalk(); return; }
    const a = M.choose(d.Q, d.m, d.k), n = M.move(d.m, d.k, a);
    d.trail.push({ s: d.k, a, n }); d.from = d.k; d.k = n; d.mt = 0; d.step++; d.gave = 0; d.stage = 'walk';
    pop(300 + rnd(60), 0.05);
  }
  function endWalk() {
    const lv = dogLv();
    d.stage = 'ready';
    if (d.k === d.m.home) { bark(); const lo = dogLayout(), [x, y] = cellXY(lo, d.k); for (let i = 0; i < 6; i++) puff(x + rnd(-10, 10), y - 10, rnd(-20, 20), rnd(-60, -30), 'heart', rnd(4, 7), rnd(0.8, 1.4)); }
    if (d.walk >= lv.walks) { renderPanel(); setTimeout(() => { if (d.stage === 'ready' && tab === 'dog') startExam(); }, 600 / speed); return; }
    renderPanel();
  }
  /** 給骨頭（+1）或說不行（-1）：記在小狗剛剛走的那一步 */
  function give(r) {
    if ((d.stage !== 'walk' && d.stage !== 'wait') || d.gave || !d.trail.length) return;
    ac(); d.gave = r; d.reactT = 0.55;
    M.reward(d.Q, d.m, d.trail, r);
    const last = d.trail[d.trail.length - 1]; d.flash[`${last.s},${last.a}`] = time;
    const lo = dogLayout(), [x, y] = cellXY(lo, d.k);
    if (r > 0) { bark(); for (let i = 0; i < 5; i++) puff(x + rnd(-10, 10), y - lo.cs * 0.3, rnd(-25, 25), rnd(-70, -40), 'heart', rnd(4, 7), rnd(0.7, 1.2)); floatText(T('🦴 +1', '🦴 +1'), x, y - lo.cs * 0.6); }
    else { whine(); floatText(T('✋ 不對', '✋ No'), x, y - lo.cs * 0.6); }
    if (d.stage === 'wait') d.waitT = Math.min(d.waitT, 0.55);
    updateDog(true);
  }
  function startExam() {
    if (!['ready', 'examfail'].includes(d.stage)) return;
    ac(); d.stage = 'exam'; d.k = d.m.start; d.from = d.m.start; d.mt = 1; d.muddy = false; d.trail = [];
    d.exam = M.exam(d.Q, d.m, Math.random, 3, dogLv().mode === 'self' ? -Infinity : M.SURE);
    d.examI = 0; d.examT = 0.5; d.path = [d.m.start];
    tone('triangle', 660, 880, 0.2, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function examDone() {
    const lv = dogLv(), ok = d.exam.ok, lo = dogLayout(), [x, y] = cellXY(lo, d.k);
    d.endT = 0;
    if (ok) {
      d.stage = 'pass'; d.result = 'home'; fanfare(); bark(); confetti(x, y - 20);
      floatText(T('自己到家了！', 'Home by itself!'), x, y - lo.cs);
      if (!d.demo) {
        if (!dogCleared.includes(d.lv)) { dogCleared.push(d.lv); save('kidsci-aiplay-dog', dogCleared); }
        if (lv.id === 'self') { g.fresh = null; unlock('move37'); }
      }
    } else {
      d.result = d.exam.reason; d.fails++;
      if (d.exam.reason === 'mud') { splash(); for (let i = 0; i < 14; i++) puff(x, y, rnd(-90, 90), rnd(-160, -60), 'drop', rnd(2, 4), rnd(0.5, 1)); }
      else whine();
      if (lv.mode === 'teach' && d.walk >= lv.walks) { d.stage = 'fail'; d.result = 'out:' + d.exam.reason; }
      else d.stage = 'examfail';
    }
    renderPanel();
  }
  function practice(n) {
    if (dogLv().mode !== 'self' || !['ready', 'examfail'].includes(d.stage)) return;
    ac(); d.stage = 'train'; d.result = null; d.path = []; d.k = d.m.start; d.from = d.k; d.mt = 1;
    d.train = { n, done: 0, dur: (n >= 1000 ? 4.2 : n >= 100 ? 3.2 : 2.2), t: 0, ghosts: [], blipT: 0 };
    tone('sine', 300, 900, 0.4, 0.08); renderPanel();
  }
  function stepDog(dt) {
    stepParts(dt);
    const lv = dogLv(), sdt = dt * speed;
    if (d.mt < 1) d.mt = Math.min(1, d.mt + sdt / 0.32);
    if (d.reactT > 0) d.reactT -= sdt;
    if (d.stage === 'walk') {
      if (d.mt >= 1) {
        d.stage = 'wait'; d.waitT = lv.wait;
        if (d.m.cells[d.k] === '~' && !d.muddy) { d.muddy = true; splash(); const lo = dogLayout(), [x, y] = cellXY(lo, d.k); for (let i = 0; i < 10; i++) puff(x, y, rnd(-70, 70), rnd(-130, -50), 'drop', rnd(2, 3.5), rnd(0.5, 0.9)); }
        if (d.m.cells[d.k] !== '~') d.muddy = false;
        updateDog(true);
      }
    } else if (d.stage === 'wait') {
      if (d.demo && !d.gave && d.waitT < lv.wait - 0.45) { const last = d.trail[d.trail.length - 1]; give(M.goodStep(d.m, last.s, last.n) ? M.BONE : M.NO); }
      d.waitT -= sdt;
      if (d.waitT <= 0) nextStep();
    } else if (d.stage === 'exam') {
      d.examT -= sdt;
      if (d.mt >= 1 && d.examT <= 0) {
        const ex = d.exam;
        if (d.examI + 1 < ex.path.length) { d.examI++; d.from = d.k; d.k = ex.path[d.examI]; d.mt = 0; d.path.push(d.k); d.examT = 0.42; pop(380, 0.05); }
        else examDone();
      }
    } else if (d.stage === 'train') {
      const tr = d.train; tr.t += sdt;
      const want = Math.min(tr.n, Math.round(tr.n * ease(clamp(tr.t / tr.dur, 0, 1))));
      if (want > tr.done) { M.selfTrain(d.Q, d.m, want - tr.done); tr.done = want; }
      tr.blipT -= dt; if (tr.blipT <= 0) { tr.blipT = 0.06; blip(0.7); }
      // 鬼影小狗：一隻一隻快速跑過去
      if (tr.ghosts.length < 5 && Math.random() < dt * 6) {
        const path = [d.m.start]; let k = d.m.start;
        for (let t = 0; t < 40; t++) { const a = M.choose(d.Q, d.m, k, Math.random, 0.3); k = M.move(d.m, k, a); path.push(k); if (k === d.m.home || d.m.cells[k] === '~') break; }
        tr.ghosts.push({ path, t: 0 });
      }
      for (const gh of tr.ghosts) gh.t += sdt * 14;
      tr.ghosts = tr.ghosts.filter((gh) => gh.t < gh.path.length + 2);
      if (tr.t >= tr.dur) { M.selfTrain(d.Q, d.m, tr.n - tr.done); d.practice += tr.n; d.train = null; d.stage = 'ready'; ding(); renderPanel(); }
    } else if (d.stage === 'pass' || d.stage === 'fail' || d.stage === 'examfail') d.endT += dt;
  }
  function drawDog(x, y, s, mood, dir, muddy) {
    const wag = mood === 'happy' || d.gave > 0 ? Math.sin(time * 26) * 0.6 : Math.sin(time * 4) * 0.2;
    ctx.save(); ctx.translate(x, y); if (dir < 0) ctx.scale(-1, 1);
    // 尾巴
    ctx.strokeStyle = '#c98a4a'; ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.05); ctx.quadraticCurveTo(-s * 0.5, -s * 0.1, -s * 0.48 + Math.sin(wag) * s * 0.12, -s * 0.3); ctx.stroke();
    // 身體和腳
    ctx.fillStyle = '#e8b57a'; ctx.beginPath(); ctx.ellipse(-s * 0.05, s * 0.12, s * 0.32, s * 0.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d49a5c'; for (const fx of [-0.25, -0.05, 0.12]) { rr(fx * s, s * 0.22, s * 0.09, s * 0.16, s * 0.04); ctx.fill(); }
    if (muddy) { ctx.fillStyle = 'rgba(110,70,35,.85)'; for (const [mx, my, mr] of [[-0.2, 0.18, 0.08], [0.05, 0.25, 0.07], [-0.1, 0.05, 0.05]]) { ctx.beginPath(); ctx.arc(mx * s, my * s, mr * s, 0, 7); ctx.fill(); } }
    // 頭
    const hx = s * 0.24, hy = -s * 0.08;
    ctx.fillStyle = '#f0c48e'; ctx.beginPath(); ctx.arc(hx, hy, s * 0.22, 0, 7); ctx.fill();
    ctx.fillStyle = '#9a5d2e'; const ear = mood === 'sad' ? 0.5 : 0;
    for (const ex of [-1, 1]) { ctx.save(); ctx.translate(hx + ex * s * 0.15, hy - s * 0.12); ctx.rotate(ex * (0.4 + ear)); ctx.beginPath(); ctx.ellipse(0, s * 0.08, s * 0.07, s * 0.14, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#fff3e0'; ctx.beginPath(); ctx.ellipse(hx + s * 0.06, hy + s * 0.07, s * 0.11, s * 0.08, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(hx + s * 0.12, hy + s * 0.04, s * 0.04, 0, 7); ctx.fill();
    for (const ex of [-0.07, 0.08]) { ctx.beginPath(); if (mood === 'happy') { ctx.lineWidth = s * 0.03; ctx.strokeStyle = '#2a1a10'; ctx.arc(hx + ex * s, hy - s * 0.04, s * 0.035, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } else { ctx.arc(hx + ex * s, hy - s * 0.04, s * 0.03, 0, 7); ctx.fill(); } }
    if (mood === 'happy') { ctx.fillStyle = '#ff7a8a'; ctx.beginPath(); ctx.ellipse(hx + s * 0.1, hy + s * 0.15, s * 0.04, s * 0.06, 0, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.lineCap = 'butt';
  }
  function drawDogScene() {
    const lo = dogLayout(), m = d.m, lv = dogLv();
    bg('#2c6b3a', '#173d24');
    label(`${DOGLV[lv.id].ico} ${T(`第 ${d.lv + 1} 關：`, `Level ${d.lv + 1}: `)}${L(DOGLV[lv.id].name)}`, cw / 2, narrow ? 14 : 16, { size: narrow ? 14 : 16, maxW: cw - 120 });
    const sub = lv.mode === 'teach' ? (narrow ? T(`散步 ${d.walk} / ${lv.walks}　綠＝好、紅＝不好`, `Walk ${d.walk}/${lv.walks}  green = good, red = bad`) : T(`散步 ${d.walk} / ${lv.walks}　經驗表：綠＝好、紅＝不好`, `Walk ${d.walk} / ${lv.walks}   Table: green = good, red = bad`)) : T(`自己練習了 ${fmt(d.practice + (d.train ? d.train.done : 0))} 次`, `Practised ${fmt(d.practice + (d.train ? d.train.done : 0))} times`);
    label(sub, cw / 2, narrow ? 32 : 36, { size: narrow ? 11 : 12.5, color: '#e5ffd9', maxW: cw - 120 });
    // 地面
    for (let k = 0; k < m.cells.length; k++) {
      const x = lo.gx + (k % m.w) * lo.cs, y = lo.gy + Math.floor(k / m.w) * lo.cs, c = m.cells[k];
      ctx.fillStyle = (k % m.w + Math.floor(k / m.w)) % 2 ? '#5fae5a' : '#69b864'; ctx.fillRect(x, y, lo.cs, lo.cs);
      if (c === '#') {
        ctx.fillStyle = '#2f6b2c'; rr(x + 2, y + 2, lo.cs - 4, lo.cs - 4, lo.cs * 0.3); ctx.fill();
        ctx.fillStyle = '#3f8a3a'; for (const [bx, by] of [[0.3, 0.35], [0.65, 0.4], [0.48, 0.66]]) { ctx.beginPath(); ctx.arc(x + bx * lo.cs, y + by * lo.cs, lo.cs * 0.2, 0, 7); ctx.fill(); }
      } else if (c === '~') {
        ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.ellipse(x + lo.cs / 2, y + lo.cs / 2, lo.cs * 0.42, lo.cs * 0.32, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#9a6a40'; ctx.beginPath(); ctx.ellipse(x + lo.cs * 0.42, y + lo.cs * 0.44, lo.cs * 0.16, lo.cs * 0.09, 0, 0, 7); ctx.fill();
        const bub = (time * 0.8 + k * 0.37) % 1; ctx.strokeStyle = `rgba(200,170,130,${1 - bub})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + lo.cs * 0.62, y + lo.cs * 0.58, 2 + bub * 4, 0, 7); ctx.stroke();
      }
    }
    // 起點和狗屋
    { const [sx0, sy0] = cellXY(lo, m.start); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx0, sy0, lo.cs * 0.38, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    { const [hx, hy] = cellXY(lo, m.home), s = lo.cs * 0.8;
      ctx.fillStyle = '#c0462f'; ctx.beginPath(); ctx.moveTo(hx - s * 0.55, hy - s * 0.05); ctx.lineTo(hx, hy - s * 0.5); ctx.lineTo(hx + s * 0.55, hy - s * 0.05); ctx.fill();
      ctx.fillStyle = '#e9c27a'; ctx.fillRect(hx - s * 0.42, hy - s * 0.08, s * 0.84, s * 0.5);
      ctx.fillStyle = '#3b2412'; ctx.beginPath(); ctx.arc(hx, hy + s * 0.2, s * 0.16, Math.PI, 0); ctx.fillRect(hx - s * 0.16, hy + s * 0.2, s * 0.32, s * 0.22); ctx.fill();
      ctx.fillStyle = '#fff'; rr(hx + s * 0.2, hy + s * 0.32, s * 0.28, s * 0.08, s * 0.04); ctx.fill(); }
    // 經驗表：每一格四個方向的小箭頭
    const show = lv.mode === 'teach' || d.practice > 0 || d.train;
    if (show) for (let k = 0; k < m.cells.length; k++) {
      if (m.cells[k] === '#' || k === m.home) continue;
      const [x, y] = cellXY(lo, k), q = d.Q[k];
      const as = M.actions(m, k), top = Math.max(...as.map((a) => q[a]));
      for (const a of as) {
        const v = q[a]; if (Math.abs(v) < 0.01) continue;
        if (lv.mode === 'self' && !(v === top && v > M.SURE) && v > -0.3) continue; // 自己練習的表很滿：只畫最好的方向和很不好的方向
        const [dx, dy] = M.DIRS[a], best = v === top && v > M.SURE, f = d.flash[`${k},${a}`], fl = f !== undefined && time - f < 0.8 ? 1 - (time - f) / 0.8 : 0;
        const len = lo.cs * (best ? 0.34 : 0.26), wd = lo.cs * (best ? 0.13 : 0.09);
        const al = clamp(Math.abs(v) * 1.2, 0.25, 1);
        ctx.fillStyle = v > 0 ? (best ? '#7dff8a' : `rgba(170,255,170,${al * 0.8})`) : `rgba(255,90,70,${al})`;
        if (fl) ctx.fillStyle = v > 0 ? '#fffbe0' : '#ffd0c8';
        const bx = x + dx * lo.cs * 0.12, by = y + dy * lo.cs * 0.12;
        ctx.beginPath(); ctx.moveTo(bx + dx * len, by + dy * len); ctx.lineTo(bx - dy * wd, by + dx * wd); ctx.lineTo(bx + dy * wd, by - dx * wd); ctx.closePath(); ctx.fill();
        if (best || fl) { ctx.strokeStyle = 'rgba(20,50,20,.6)'; ctx.lineWidth = 1; ctx.stroke(); }
      }
    }
    // 考試走過的路
    if (d.path.length > 1) {
      ctx.strokeStyle = d.stage === 'pass' ? 'rgba(255,230,90,.9)' : 'rgba(255,255,255,.75)'; ctx.lineWidth = lo.cs * 0.08; ctx.setLineDash([lo.cs * 0.12, lo.cs * 0.1]); ctx.lineCap = 'round';
      ctx.beginPath(); d.path.forEach((k, i) => { const [x, y] = cellXY(lo, k); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt';
    }
    // 自己練習的鬼影
    if (d.train) for (const gh of d.train.ghosts) {
      const i = Math.min(gh.path.length - 1, Math.floor(gh.t)), [x, y] = cellXY(lo, gh.path[i]);
      ctx.globalAlpha = 0.45; drawDog(x, y, lo.cs * 0.7, 'idle', 1, false); ctx.globalAlpha = 1;
    }
    // 小狗
    const [ax, ay] = cellXY(lo, d.from), [bx2, by2] = cellXY(lo, d.k), t = ease(d.mt);
    const x = mix(ax, bx2, t), y = mix(ay, by2, t) - (d.mt < 1 && !reduce ? Math.sin(t * Math.PI) * lo.cs * 0.15 : 0);
    const dir = bx2 < ax ? -1 : 1;
    const mood = d.gave > 0 && d.reactT > 0 ? 'happy' : d.gave < 0 && d.reactT > 0 ? 'sad' : d.stage === 'pass' ? 'happy' : d.stage === 'examfail' || d.stage === 'fail' ? 'sad' : 'idle';
    if (!d.train) drawDog(x, y, lo.cs * 0.95, mood, d.dir = (bx2 !== ax ? dir : d.dir || 1), d.muddy);
    // 回頭看你：問號泡泡和時間圈
    if (d.stage === 'wait' && !d.gave) {
      const r = lo.cs * 0.2, qx = x + lo.cs * 0.3, qy = y - lo.cs * 0.55;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(qx, qy, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(qx, qy, r + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(d.waitT / lv.wait, 0, 1)); ctx.stroke();
      ctx.fillStyle = '#1d2433'; ctx.font = `900 ${Math.round(r * 1.4)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', qx, qy + 1);
    }
    if ((d.stage === 'examfail' || d.stage === 'fail') && d.result && d.result.includes('clueless')) { const r = lo.cs * 0.2; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + lo.cs * 0.3, y - lo.cs * 0.55, r, 0, 7); ctx.fill(); ctx.fillStyle = '#1d2433'; ctx.font = `900 ${Math.round(r * 1.2)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('??', x + lo.cs * 0.3, y - lo.cs * 0.55); }
    if (d.stage === 'ready' && lv.mode === 'teach' && d.walk === 0) { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🐾 開始散步」', 'Press “🐾 Go for a walk”'), cw / 2, lo.gy + lo.gh / 2, { size: narrow ? 14 : 18, color: `rgba(255,255,230,${0.6 + 0.4 * k})` }); }
    drawParts();
  }

  // ---------- 版面 ----------
  function bossTalk() {
    const lv = lvNow(), B = botNow();
    if (g.stage === 'ready') return L(READY[lv.id]) + (g.hint[g.lv] ? T(' 💡 發亮的格子是隊長的提示。', ' 💡 Glowing squares are the Captain’s hints.') : '');
    if (g.stage === 'over') {
      if (g.demo) return M.passed(g.lv, g.result) ? T('看到了嗎？隊長每一步都先想：<b>電腦會怎麼回？</b>換你試試看！', 'See? Before every move the Captain thinks: <b>how will the computer answer?</b> Your turn!') : T('這一盤電腦運氣好，下對了。再看一次，或自己試試看！', 'The computer got lucky this time. Watch again or have a go yourself!');
      if (g.reason === 'ok') return L(WIN[lv.id]) + (g.fresh ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : '');
      const fix = g.reason === 'draw' ? FIX[lv.id] : FIX[g.reason];
      const left = lv.tries - g.round;
      const more = g.chal === 'lost' ? T(` ${lv.tries} 局都沒過關，<b>再挑戰一次</b>！`, ` No luck in ${lv.tries} games. <b>Try the challenge again</b>!`)
        : T(` 還有 <b>${left} 次機會</b>，下一局 <b>💡 發亮的格子</b>是隊長的提示。`, ` <b>${left} more ${left === 1 ? 'chance' : 'chances'}</b>. Next game, the <b>💡 glowing squares</b> are the Captain’s hints.`);
      return `${L(FAIL[g.reason])} ${L(fix || FIX.line)}${more}${g.fresh === 'blue97' ? T(' 1997 年連世界棋王都輸給電腦，你拿到一張<b>紀錄卡</b>！', ' In 1997 even the world champion lost to a computer. You got a <b>record card</b>!') : ''}`;
    }
    if (g.stage === 'think') {
      if (g.th && g.th.t >= g.th.dur) return T('看棋盤上的臉：<b>笑臉＝它會贏、哭臉＝它會輸、平平的＝它看不出來</b>。它選了發亮的那一格！', 'Look at the faces on the board: <b>smile = it will win, frown = it will lose, flat = it cannot tell</b>. It picks the glowing square!');
      if (lv.id === 'deep') return T('深藍魔王把<b>每一種</b>下法都算一遍：它下這裡、你下那裡、它再下……一直算到<b>最後一步</b>！', 'The Deep Blue Boss checks <b>every</b> possibility: it goes here, you go there, it goes again… all the way to <b>the very last move</b>!');
      return T(`<b>${L(B.name)}在算……</b>「我下這裡，你會下哪裡？」它往後看 <b>${lv.depth} 步</b>，右邊的樹每多一層，要算的就多好幾倍！`, `<b>${L(B.name)} is thinking…</b> “If I go here, where will you go?” It looks <b>${lv.depth} move${lv.depth > 1 ? 's' : ''}</b> ahead. Each new layer of the tree on the right means many times more to check!`);
    }
    if (g.stage === 'kid') {
      if (g.demo) return T('看隊長示範：先想一想<b>電腦會怎麼回</b>，再決定下哪裡。', 'Watch the Captain: first think about <b>how the computer will answer</b>, then choose.');
      const mine = M.threats(g.b, M.KID).filter((k) => !g.b[k]), its = M.threats(g.b, M.BOT).filter((k) => !g.b[k]);
      if (g.hint[g.lv] || g.lv === 0) {
        if (mine.length) return T('你有一個地方<b>可以連成線</b>！', 'You have a square that <b>makes three in a row</b>!');
        if (its.length) return T('<b>小心！</b>電腦快連成線了，<b>擋住它</b>！', '<b>Careful!</b> The computer nearly has three in a row. <b>Block it</b>!');
      }
      if (g.hintSet.length && g.hint[g.lv]) return T('輪到你！<b>💡 發亮的格子</b>是隊長的提示。', 'Your turn! <b>💡 Glowing squares</b> are the Captain’s hints.');
      return T('<b>輪到你！</b>點一個空格下 ⭕。', '<b>Your turn!</b> Tap an empty square to play ⭕.');
    }
    return '';
  }
  function dogTalk() {
    const lv = dogLv();
    if (d.stage === 'ready') {
      if (lv.mode === 'self') return d.practice ? T(`練了 ${fmt(d.practice)} 次了，看看經驗表的箭頭。按 <b>📝 考試</b> 試試牠，或<b>再多練一點</b>。`, `${fmt(d.practice)} practice runs so far: look at the arrows in the table. Press <b>📝 Test</b> to try it, or <b>practise more</b>.`) : L(DOG_READY.self);
      if (d.walk === 0) return L(DOG_READY[lv.id]);
      return T(`散步完了！看看<b>經驗表</b>：綠色箭頭是牠記得的好方向。再散步一次，或按 <b>📝 考試</b>。（還有 ${lv.walks - d.walk} 次散步）`, `Walk done! Look at the <b>experience table</b>: green arrows are directions it remembers as good. Go for another walk or press <b>📝 Test</b>. (${lv.walks - d.walk} walk${lv.walks - d.walk === 1 ? '' : 's'} left)`);
    }
    if (d.stage === 'walk' || d.stage === 'wait') {
      if (d.demo) return T('看隊長示範：牠<b>往狗屋靠近</b>就給 🦴，走遠了或踩泥巴就說 ✋。', 'Watch the Captain: 🦴 when it moves <b>closer to the kennel</b>, ✋ when it moves away or into mud.');
      if (d.gave > 0) return T('<b>汪！</b>經驗表上剛剛那一步變<b>綠色</b>了。', '<b>Woof!</b> That step just turned <b>green</b> in the experience table.');
      if (d.gave < 0) return T('<b>嗚……</b>那一步變<b>紅色</b>，牠下次會試別的路。', '<b>Whimper…</b> That step turned <b>red</b>, so next time it will try another way.');
      if (d.stage === 'wait' && d.m.cells[d.k] === '~') return T('牠<b>踩進泥巴</b>了！該怎麼說？', 'It <b>stepped in the mud</b>! What do you say?');
      if (d.stage === 'wait' && d.k === d.m.home) return T('<b>到狗屋了！</b>快給骨頭！', '<b>It reached the kennel!</b> Quick, give it a bone!');
      return T('牠在<b>回頭看你</b>！這一步是<b>往狗屋靠近</b>嗎？', 'It is <b>looking back at you</b>! Did that step go <b>closer to the kennel</b>?');
    }
    if (d.stage === 'exam') return T('<b>考試中：</b>這次你不能幫忙，小狗只能照<b>經驗表</b>走……', '<b>Test time:</b> no help from you now. The puppy can only follow its <b>experience table</b>…');
    if (d.stage === 'train') return T('小狗正在<b>自己練習</b>：每一隻淡淡的小狗都是一次練習。到家就記住「這條路好」，踩泥巴就記住「不好」。', 'The puppy is <b>practising on its own</b>: each faint puppy is one practice run. Reaching home teaches “this way is good”, mud teaches “bad”.');
    if (d.stage === 'pass') return d.demo ? T('看到了嗎？<b>每一步都在對的時候給骨頭</b>，經驗表就會連成一條綠色的路。換你試試看！', 'See? <b>A bone at the right moment, every step</b>, and the table forms a green path. Your turn!') : L(DOG_WIN[lv.id]) + (lv.id === 'self' && g.fresh === 'move37' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : '');
    if (d.stage === 'examfail' || d.stage === 'fail') {
      const why = (d.result || '').replace('out:', '');
      if (lv.mode === 'self') return `${L(DOG_FAIL[why] || DOG_FAIL.lost)} ${L(DOG_FIX.few)}`;
      if (d.stage === 'fail') return `${L(DOG_FAIL.out)} ${L(DOG_FAIL[why] || DOG_FAIL.lost)} ${L(DOG_FIX.out)}`;
      return `${L(DOG_FAIL[why] || DOG_FAIL.lost)} ${L(DOG_FIX[why] || DOG_FIX.lost)}`;
    }
    return '';
  }
  /** 這次挑戰的機會：⭕ 還沒用、✖ 輸掉的局、⭐ 過關的局 */
  function chanceHtml() {
    if (g.demo) return '';
    const lv = lvNow(), n = lv.tries, cur = g.stage !== 'ready' && g.round ? g.round : 0;
    const pips = Array.from({ length: n }, (_, k) => {
      const m = g.marks[k];
      if (m === 'win') return '<span class="pip win">⭐</span>';
      if (m === 'x') return '<span class="pip lost">✖</span>';
      return `<span class="pip${k === cur - 1 ? ' now' : ''}">⭕</span>`;
    }).join('');
    const head = cur ? T(`第 ${cur}/${n} 局`, `Game ${cur}/${n}`) : T(`${n} 次機會`, `${n} chances`);
    const goal = lv.goal === 'draw' ? T(`和局 1 次就過關`, 'one draw wins the level') : T('贏 1 局就過關', 'win one game to pass');
    return `<div class="chances" aria-label="${head}${T('，', ', ')}${goal}"><b>${head}</b><span class="pips">${pips}</span><small>${goal}</small></div>`;
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('人機大戰紀錄卡', 'Human vs machine record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id), dd = r.date.split('-'); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${g.fresh === r.id ? ' fresh' : ''}${g.showRec === r.id ? ' on' : ''}" aria-pressed="${g.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${dd[0]}/${+dd[1]}/${+dd[2]}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${g.showRec ? `<p class="fact">${REC[g.showRec].ico} ${records.includes(g.showRec) ? L(REC[g.showRec].text) : T(`還沒拿到。${L(REC[g.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[g.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'boss') {
      const lv = lvNow(), top = unlockedLevel(), st = g.stage, ok = st === 'over' && g.reason === 'ok';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">▶ ${T(`開始對戰：${L(botNow().name)}`, `Start: ${L(botNow().name)}`)}</button>` : ''}
        ${st === 'kid' || st === 'think' || st === 'play' ? `<p class="keys">${T('點棋盤的空格下 ⭕。鍵盤：數字 1–9，或方向鍵移動、Enter 下棋', 'Tap an empty square to play ⭕. Keyboard: number keys 1–9, or arrow keys and Enter')}</p>` : ''}
        ${st === 'over' ? (g.demo ? `<button class="cta" id="again" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : ok ? (g.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(BOTS[M.LEVELS[g.lv + 1].id].name)} →`, `Next: ${L(BOTS[M.LEVELS[g.lv + 1].id].name)} →`)}</button><button class="ghost" id="again" type="button">⟲ ${T('再下一盤', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：訓練 AI 小狗 →', 'Next: train the AI puppy →')}</button><button class="ghost" id="again" type="button">⟲ ${T('再下一盤', 'Play again')}</button>`)
      : `<button class="cta" id="again" type="button">${g.chal === 'lost' ? `🔁 ${T('再挑戰一次', 'Try again')}` : `▶ ${T(`第 ${g.round + 1} 局（還有 ${lv.tries - g.round} 次機會）`, `Game ${g.round + 1} (${lv.tries - g.round} ${lv.tries - g.round === 1 ? 'chance' : 'chances'} left)`)}`}</button>${g.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}`) : ''}
        ${st === 'over' && !g.demo ? `<div class="result"><div class="head"><span class="big">🧮</span><h3>${T(`這一盤${L(botNow().name)}一共算了 ${fmt(g.total)} 種下法`, `${L(botNow().name)} checked ${fmt(g.total)} moves this game`)}<small>${T(lv.depth > 4 ? '一直算到最後一步' : `往後看 ${lv.depth} 步`, lv.depth > 4 ? 'Looking all the way to the end' : `Looking ${lv.depth} move${lv.depth > 1 ? 's' : ''} ahead`)}</small></h3></div></div>` : ''}
        ${chanceHtml()}
        <div class="score" aria-label="${T('這一關的戰績', 'Score on this level')}"><span class="you">⭕ ${T('你', 'You')} ${g.score.w}</span><span class="tie">${T('和', 'Draws')} ${g.score.d}</span><span class="bot">${g.score.l} ${T('電腦', 'Robot')} ✖</span></div>
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${g.lv === i}" ${i > top || (st !== 'ready' && st !== 'over') ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : BOTS[l.id].ico}</span><span>${L(BOTS[l.id].name)}</span><small>${L(LV_TAG[l.id])}</small>${cleared.includes(i) ? `<i aria-label="${T(`${stars[i] || 1} 顆星`, `${stars[i] || 1} stars`)}">${'★'.repeat(stars[i] || 1)}<em>${'★'.repeat(3 - (stars[i] || 1))}</em></i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#again')?.addEventListener('click', () => startGame());
      $('#demo')?.addEventListener('click', demoGame);
      $('#nextlv')?.addEventListener('click', () => { selectLevel(g.lv + 1); });
      $('#next')?.addEventListener('click', () => setTab('dog'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      bossKey = ''; updateBoss();
    } else {
      const lv = dogLv(), top = unlockedDog(), st = d.stage, teach = lv.mode === 'teach';
      const walking = st === 'walk' || st === 'wait';
      const rewardPad = `<div class="reward"><button class="cta bone" id="bone" type="button" ${walking && !d.demo ? '' : 'disabled'}>🦴 ${T('好狗狗！', 'Good dog!')}</button><button class="cta nope" id="nope" type="button" ${walking && !d.demo ? '' : 'disabled'}>✋ ${T('不對！', 'No!')}</button></div>`;
      panel.innerHTML = `
        ${walking ? rewardPad : ''}
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${teach && (st === 'ready' || st === 'examfail') ? `${d.walk < lv.walks ? `<button class="cta" id="walk" type="button">🐾 ${T(`開始散步（第 ${d.walk + 1} / ${lv.walks} 次）`, `Go for a walk (${d.walk + 1} / ${lv.walks})`)}</button>` : ''}<button class="ghost wide" id="exam" type="button">📝 ${T('考試：讓牠自己走回家', 'Test: let it walk home alone')}</button>` : ''}
        ${walking ? `<p class="keys">${T('鍵盤：B 或空白鍵＝🦴、N 或 X＝✋', 'Keyboard: B or Space = 🦴, N or X = ✋')}</p>` : ''}
        ${teach ? `<div class="walks" aria-label="${T('散步次數', 'Walks')}">${T('散步', 'Walks')} ${Array.from({ length: lv.walks }, (_, i) => `<i class="${i < d.walk ? 'used' : ''}"></i>`).join('')}</div>` : ''}
        ${!teach && (st === 'ready' || st === 'examfail' || st === 'train') ? `<div class="practice" role="group" aria-label="${T('自己練習', 'Practice')}">${[10, 100, 1000].map((n) => `<button type="button" data-prac="${n}" ${st === 'train' ? 'disabled' : ''}>🤖 ${T(`練 ${fmt(n)} 次`, `${fmt(n)}×`)}<small>${'🔋'.repeat(n >= 1000 ? 3 : n >= 100 ? 2 : 1)}</small></button>`).join('')}</div><button class="ghost wide" id="exam" type="button" ${st === 'train' ? 'disabled' : ''}>📝 ${T('考試：讓牠自己走出迷宮', 'Test: let it find its own way')}</button>` : ''}
        ${st === 'pass' ? (d.demo ? `<button class="cta" id="redo" type="button">🙋 ${T('換我教教看', 'My turn to teach')}</button>`
    : d.lv < M.DOG.length - 1 ? `<button class="cta next" id="nextdog" type="button">${T(`下一關：${L(DOGLV[M.DOG[d.lv + 1].id].name)} →`, `Next: ${L(DOGLV[M.DOG[d.lv + 1].id].name)} →`)}</button><button class="ghost" id="redo" type="button">⟲ ${T('重新教一隻', 'Teach a new puppy')}</button>`
      : `<div class="badge"><span class="big">🏅</span><span><b>${T('AI 訓練師', 'AI trainer')}</b><span>${T('三關都過了！', 'All three levels cleared!')}</span></span></div><button class="ghost" id="redo" type="button">⟲ ${T('重新練一隻', 'Train a new puppy')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="redo" type="button">🔁 ${T('重新教一次', 'Start again')}</button>${d.fails >= 2 ? `<button class="ghost wide" id="dogdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'examfail' && teach && d.fails >= 2 ? `<button class="ghost wide" id="dogdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        <div class="levels three" role="group" aria-label="${T('關卡', 'Levels')}">${M.DOG.map((l, i) => `<button type="button" data-dog="${i}" class="${dogCleared.includes(i) ? 'got' : ''}" aria-pressed="${d.lv === i}" ${i > top || !['ready', 'pass', 'fail', 'examfail'].includes(st) ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : DOGLV[l.id].ico}</span><span>${i + 1}. ${L(DOGLV[l.id].short)}</span>${dogCleared.includes(i) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${dogCleared.includes(0) ? 'done' : ''}">${T('用骨頭教會小狗走回家', 'Teach the puppy to walk home with bones')}</li>
          <li class="${dogCleared.includes(1) ? 'done' : ''}">${T('教牠繞過泥巴', 'Teach it to avoid the mud')}</li>
          <li class="${dogCleared.includes(2) ? 'done' : ''}">${T('讓牠自己練習走出大迷宮', 'Let it practise its way through the big maze')}</li>
        </ul>
        ${dexHtml()}`;
      bindTap($('#bone'), () => give(M.BONE));
      bindTap($('#nope'), () => give(M.NO));
      $('#walk')?.addEventListener('click', () => startWalk());
      $('#exam')?.addEventListener('click', startExam);
      $('#redo')?.addEventListener('click', () => { d.demo = false; d.fails = st === 'fail' ? d.fails : 0; resetDog(); renderPanel(); });
      $('#dogdemo')?.addEventListener('click', () => { resetDog(); d.demo = true; startWalk(true); });
      $('#nextdog')?.addEventListener('click', () => selectDog(d.lv + 1));
      panel.querySelectorAll('[data-prac]').forEach((b) => { b.onclick = () => practice(+b.dataset.prac); });
      panel.querySelectorAll('[data-dog]').forEach((b) => { b.onclick = () => selectDog(+b.dataset.dog); });
      dogKey = ''; updateDog(true);
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { g.showRec = g.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  // 按下去就算（手機上比 click 快），也可以用鍵盤
  function bindTap(el, fn) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { if (el.disabled) return; e.preventDefault(); fn(); });
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); fn(); } });
  }
  let bossKey = '', dogKey = '';
  function updateBoss(force = false) {
    if (tab !== 'boss' || !$('#talk')) return;
    const talk = bossTalk(), key = `${talk}|${g.stage}`;
    if (key === bossKey && !force) return; bossKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`圈圈叉叉棋盤。${g.b.map((v, i) => `第 ${i + 1} 格${v === M.KID ? '⭕' : v === M.BOT ? '✖' : '空'}`).join('、')}。`, `Noughts and crosses board. ${g.b.map((v, i) => `square ${i + 1} ${v === M.KID ? 'O' : v === M.BOT ? 'X' : 'empty'}`).join(', ')}.`));
  }
  function updateDog(force = false) {
    if (tab !== 'dog' || !$('#talk')) return;
    const talk = dogTalk(), key = `${talk}|${d.stage}|${d.gave}`;
    if (key === dogKey && !force) return; dogKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const waiting = d.stage === 'wait' && !d.gave && !d.demo;
    $('#bone')?.classList.toggle('ready', waiting); $('#nope')?.classList.toggle('ready', waiting);
    canvas?.setAttribute('aria-label', T(`院子的地圖，小狗在第 ${d.k + 1} 格，狗屋在第 ${d.m.home + 1} 格。`, `Map of the yard. The puppy is on square ${d.k + 1}; the kennel is on square ${d.m.home + 1}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (g.stage !== 'ready' && g.stage !== 'over') resetGame();
    if (!['ready', 'pass', 'fail', 'examfail'].includes(d.stage)) { const keep = d.stage === 'train'; if (keep && d.train) { M.selfTrain(d.Q, d.m, d.train.n - d.train.done); d.practice += d.train.n; d.train = null; } d.stage = 'ready'; d.k = d.m.start; d.from = d.k; d.mt = 1; }
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  let kbd = false;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('AI 遊戲大爭霸', 'The great AI game battle')}</p>
          <h1>${T('打敗<em>電腦大魔王</em>', 'Beat the <em>computer boss</em>')}</h1>
          <p class="sub">${T('電腦下棋怎麼這麼強？深藍把接下來的每一步都算一遍，AlphaGo 自己跟自己練習。先和越算越深的機器人下圈圈叉叉，再用骨頭教一隻 AI 小狗走回家！', 'How do computers get so good at games? Deep Blue worked out move after move ahead, and AlphaGo practised against itself. Play noughts and crosses against robots that look further and further ahead, then use bones to teach an AI puppy to find its way home!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="boss" aria-selected="${tab === 'boss'}"><span class="n">1</span><span class="t">🤖 ${T('打敗電腦大魔王', 'Beat the computer boss')}<small>${T('看它算幾步', 'See how far it looks ahead')}</small></span></button>
          <button type="button" role="tab" data-tab="dog" aria-selected="${tab === 'dog'}"><span class="n">2</span><span class="t">🐶 ${T('訓練 AI 小狗', 'Train the AI puppy')}<small>${T('用骨頭教牠走回家', 'Teach it the way home with bones')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('電腦大魔王的三個祕密', 'Three secrets of the computer boss')}</h2>
          <div class="steps">
            <article><div class="ico">🧮</div><h3>${T('深藍：暴力計算', 'Deep Blue: brute force')}</h3><p>${T('1997 年 5 月，IBM 的深藍以 3.5:2.5 打敗西洋棋王卡斯帕洛夫。它每秒能看上億個棋局（IBM 說最多 2 億個），把接下來好幾步的可能都算一遍：<b>算得越深越強</b>。', 'In May 1997, IBM’s Deep Blue beat world chess champion Garry Kasparov 3½–2½. It could look at hundreds of millions of positions a second (up to 200 million, says IBM), working through the possibilities several moves ahead: <b>the deeper it looked, the stronger it played</b>.')}</p></article>
            <article><div class="ico">⚫</div><h3>${T('AlphaGo：算不完就學判斷', 'AlphaGo: too big to count, so it learned')}</h3><p>${T('圍棋的可能局面大約有 10 的 170 次方個，比宇宙裡的原子還多，怎麼算都算不完。AlphaGo 先看人類高手的棋譜，再<b>自己跟自己下</b>很多盤，學會判斷「哪裡比較好」。2016 年 3 月它 4:1 贏了李世乭。', 'Go has about 10 to the power of 170 possible positions, more than there are atoms in the universe, so no computer can check them all. AlphaGo studied games by human experts and then <b>played against itself</b> again and again, learning which moves look good. In March 2016 it beat Lee Sedol 4–1.')}</p></article>
            <article><div class="ico">🐶</div><h3>${T('AI 學東西像教小狗', 'Teaching an AI is like training a dog')}</h3><p>${T('做對了給獎勵，AI 就會慢慢調整，這叫<b>強化學習</b>。可是 AI 只是很會算、很會預測，它沒有真的心情：遊戲裡的小狗搖尾巴是畫出來的，牠心裡只有經驗表上的數字。', 'Reward the right moves and an AI slowly adjusts. This is called <b>reinforcement learning</b>. But an AI is just very good at calculating and predicting; it has no real feelings. The puppy’s wagging tail is only an animation: inside, there are just numbers in a table.')}</p></article>
          </div>
          <p class="more">${T('深藍用的是「暴力」，AlphaGo 靠的是大量資料和很強的電腦（算力）。AI 這麼會玩遊戲，其實是在練習解決更難的問題，它是人類的好戰友，不是敵人。', 'Deep Blue relied on brute force; AlphaGo relied on lots of data and powerful computers (computing power). AI gets good at games as practice for harder problems. It is a teammate for people, not an enemy.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：從只會死算的深藍，到下出外星招式的 AlphaGo，AI 怎麼越玩越強？想知道 AI 怎麼像教小狗一樣學東西，再聽 SP.27〈隱形的室友：AI 如何讀懂你的心？〉。', 'This experiment game goes with this episode of Science Good Listen: from Deep Blue’s number crunching to AlphaGo’s alien-looking moves, how did AI get so good at games? To hear how AI learns a bit like a puppy, listen to SP.27, “The invisible roommate: how does AI read your mind?”.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的未來城市島聽故事', 'Listen on Future City Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/s27/">🎧 SP.27 ${T('隱形的室友', 'The invisible roommate')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); bossKey = ''; dogKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.onpointerdown = (e) => {
      kbd = false;
      if (tab === 'boss') {
        if (g.stage === 'ready') { startGame(); return; }
        if (g.stage === 'kid') { const [x, y] = pos(e); kidMove(cellAt(layout(), x, y)); }
      } else if (d.stage === 'ready' && dogLv().mode === 'teach' && d.walk < dogLv().walks) startWalk();
    };
    canvas.onpointermove = (e) => { if (tab !== 'boss' || e.pointerType !== 'mouse') return; const [x, y] = pos(e); g.hover = cellAt(layout(), x, y); };
    canvas.onpointerleave = () => { g.hover = -1; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：玩法一用 1–9 或方向鍵＋Enter；玩法二 B／空白鍵給骨頭、N／X 說不行
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-dog], [data-prac], input')) return;
    if (tab === 'boss') {
      if (g.stage === 'kid' && !g.demo) {
        if (/^[1-9]$/.test(e.key)) { kidMove(+e.key - 1); e.preventDefault(); return; }
        const mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key];
        if (mv !== undefined && onBody) { kbd = true; const c = g.cursor, n = c + mv; if (n >= 0 && n < 9 && !(Math.abs(mv) === 1 && Math.floor(n / 3) !== Math.floor(c / 3))) g.cursor = n; e.preventDefault(); return; }
        if ((e.key === 'Enter' || e.key === ' ') && onBody) { kbd = true; kidMove(g.cursor); e.preventDefault(); }
      } else if (g.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
    } else {
      if (d.stage === 'walk' || d.stage === 'wait') {
        if (['b', 'B'].includes(e.key) || (e.key === ' ' && onBody)) { give(M.BONE); e.preventDefault(); }
        else if (['n', 'N', 'x', 'X'].includes(e.key)) { give(M.NO); e.preventDefault(); }
      }
    }
  });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      world();
      if (tab === 'boss') { stepBoss(dt); drawBoss(); } else { stepDog(dt); drawDogScene(); }
      screen();
    }
  }
  if (cleared.length) g.lv = unlockedLevel();
  if (dogCleared.length) d.lv = unlockedDog();
  resetGame(); resetDog();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__aiplay = {
      g, d, M, startGame, kidMove, selectLevel, setTab, demoGame, startWalk, give, startExam, practice, selectDog, resetDog,
      set speed(v) { speed = v; }, get speed() { return speed; },
      get records() { return records; }, get cleared() { return cleared; }, get stars() { return stars; }, get dogCleared() { return dogCleared; },
      /** 玩法一：用隊長的下法自動下一步（輪到你的時候） */
      coachMove() { if (g.stage === 'kid') kidMove(M.coach(g.b, g.lv).move); },
      /** 玩法一：隨便下一格（測試失敗） */
      badMove() { if (g.stage === 'kid') { const es = M.empties(g.b), bad = es.filter((i) => !M.coachSet(g.b, g.lv).moves.includes(i)); kidMove((bad.length ? bad : es)[0]); } },
      /** 玩法二：照對的做法給獎勵 */
      autoGive() { if ((d.stage === 'walk' || d.stage === 'wait') && !d.gave && d.trail.length) { const l = d.trail[d.trail.length - 1]; give(M.goodStep(d.m, l.s, l.n) ? M.BONE : M.NO); } },
    };
  }
})();
