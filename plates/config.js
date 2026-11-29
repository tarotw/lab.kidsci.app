window.CONFIG={
  "id": "J02",
  "path": "plates",
  "status": "complete",
  "topic": "earth",
  "icon": "🧩",
  "title": [
    "推一推板塊，山就長出來",
    "Push the plates and grow a mountain"
  ],
  "question": [
    "地球表面是一塊塊會動的大拼圖。把兩塊板塊推擠、拉開、擦肩而過，看看會長出高山、火山、海溝還是大裂谷！",
    "Earth's surface is a puzzle of moving plates. Push two plates together, pull them apart or slide them past each other to make mountains, volcanoes, trenches or a great rift!"
  ],
  "extras": [
    "plates-model.js",
    "plates.css",
    "plates.js"
  ],
  "date": "2026-11-28",
  "description": [
    "你來當地球！玩法一「板塊任務」五關：按住推擠兩塊大陸，要推得比雨沖得快山才長得高；自己選對板塊才長得出一串火山島；選對動法才能把大陸撕開變成新的海；斷層卡住力量越積越多，警報一響要馬上「趴下」保護村子；最後一關是真實事件：菲律賓海板塊撞上歐亞大陸，頂著颱風和地震把台灣推到玉山 3,952 公尺。失敗會說原因，有星星、隊長示範和六張真實世界紀錄卡。玩法二「地形圖鑑」：自由推擠、拉開、擦肩，找齊六種地形。",
    "You are the Earth! In the five plate missions, hold to push two continents together and push faster than the rain washes the mountain away; pick the right plates to grow a chain of volcanic islands; pick the right motion to tear a continent into a new sea; keep a stuck fault from flattening the village by ducking the moment the alarm sounds; and in the final real event, push Taiwan up to Yushan's 3,952 m through typhoons and earthquakes as the Philippine Sea Plate rams into Eurasia. Every failure explains why, with stars, a Captain demo and six real-world record cards. Then explore freely in the landform album and find all six landforms."
  ],
  "keywords": "板塊,板塊構造,聚合,張裂,錯動,隱沒,海溝,中洋脊,裂谷,斷層,地震,地震警報,趴下掩護穩住,侵蝕,颱風,火山島,喜馬拉雅山,台灣造山運動,玉山,菲律賓海板塊,歐亞板塊,plate tectonics,convergent boundary,divergent boundary,transform fault,subduction,island arc,rift,earthquake,Drop Cover Hold On,erosion,typhoon,Taiwan orogeny,Himalayas",
  "sources": [
    [
      "https://pubs.usgs.gov/gip/dynamic/understanding.html",
      "USGS《This Dynamic Earth》：三種板塊邊界",
      "USGS This Dynamic Earth: understanding plate motions"
    ],
    [
      "https://pubs.usgs.gov/gip/dynamic/himalaya.html",
      "USGS：喜馬拉雅山是印度撞上亞洲擠出來的（大約四、五千萬年前開始）",
      "USGS: the Himalayas, two continents collide (starting about 40–50 million years ago)"
    ],
    [
      "https://www.doi.org/10.1038/NATURE02150",
      "Dadson 等人 2003（Nature）：台灣造山帶的侵蝕、颱風雨量和地震",
      "Dadson et al. 2003 (Nature): erosion, runoff variability and seismicity in the Taiwan orogen"
    ],
    [
      "https://www.usgs.gov/news/shakeout-2020-staying-safe-when-ground-starts-rumble",
      "USGS：地震時「趴下、掩護、穩住」",
      "USGS: Drop, Cover and Hold On when the ground starts to rumble"
    ]
  ],
  "podcast": {
    "ep": "EP.128",
    "title": [
      "地球大拼圖：板塊互進、告別與擦肩而過",
      "Earth's big puzzle: plates that meet, part and slide past"
    ],
    "url": "https://play.kidsci.app/?isle=volcano",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "玩法一「板塊任務」（遊戲的設定，不是真實的速度）\n每一關的時間用遊戲秒計算，畫面換成百萬年。\n山的高度：每秒 高度變化 = 推的時候往上長 − 沖矮係數 × 現在的高度\n　第 1 關：長 290 公尺／秒，沖矮係數 0.06／秒 → 一直推最高可到約 4,800 公尺；目標 3,000 公尺，大約要推 16 秒，只推七成的時間就到不了。\n　第 5 關：長 360 公尺／秒，沖矮係數 0.05／秒，颱風來時乘 2.2；目標玉山 3,952 公尺。\n第 2 關：要選兩塊海洋板塊，推 16 秒長出 3 座火山島；第 3 關：要選「拉開」，拉 18 秒變成新的海。選錯的話推到一半就看得出做出別的地形。\n斷層的力量：板塊在動的時候每秒累積 0.2（第 4 關）或 0.15（第 5 關），滿了就響警報，1.6 秒後強烈搖晃 1.3 秒。按「趴下」村民會趴 2 秒，按完要等 3 秒才能再按；搖晃開始時有趴下就平安，沒趴下就倒一間房子，三間都倒就失敗。\n星星：過關 1 顆；時間還剩兩成以上 2 顆；剩三成五以上而且房子一間都沒倒 3 顆。\n\n玩法二「地形圖鑑」\n時間 0 到 2000 萬年，板塊相對移動速度固定用每年 5 公分（真的板塊大約每年 1 到 10 公分），100 萬年 50 公里。\n推擠：兩塊大陸＝高山；海洋＋大陸＝海溝和火山山脈；兩塊海洋＝海溝和火山島\n拉開：兩塊大陸＝大裂谷；有海洋板塊＝中洋脊\n擦肩：斷層，卡住再突然滑動就是地震\n\n真實的數字：聖母峰 8,849 公尺；玉山 3,952 公尺；馬里亞納海溝最深約 11 公里；菲律賓海板塊和歐亞板塊在台灣附近每年靠近大約 7 到 9 公分；1906 年舊金山地震，聖安地列斯斷層最多錯開約 6.4 公尺（21 英尺）。",
    "Game 1, plate missions (game settings, not real rates)\nEach level runs on game seconds, shown on screen as millions of years.\nMountain height: change per second = growth while pushing − wear factor × current height\n  Level 1: grows 290 m/s, wear factor 0.06/s → holding all the time tops out near 4,800 m; the 3,000 m goal takes about 16 s of pushing, and pushing only 70% of the time never gets there.\n  Level 5: grows 360 m/s, wear factor 0.05/s, × 2.2 during a typhoon; goal Yushan, 3,952 m.\nLevel 2 needs two ocean plates (16 s of pushing for 3 islands); level 3 needs “pull apart” (18 s to make a sea). A wrong choice shows a different landform halfway through.\nFault force: builds by 0.2 per second (level 4) or 0.15 (level 5) while the plates move. When full the alarm sounds; strong shaking comes 1.6 s later and lasts 1.3 s. “Duck” keeps villagers down for 2 s and can be pressed again after 3 s. Ducking when the shaking starts keeps everyone safe; otherwise one house falls, and three fallen houses fail the level.\nStars: clear = 1; 20% of the time left = 2; 35% left with no houses down = 3.\n\nGame 2, landform album\nTime 0 to 20 million years at a fixed 5 cm per year (real plates move roughly 1 to 10 cm per year), so 50 km per million years.\nPush: two continents = mountains; ocean + continent = trench and volcanic range; two oceans = trench and volcanic islands\nPull: two continents = rift valley; with an ocean plate = mid-ocean ridge\nSlide: a fault that sticks and then slips suddenly, which is an earthquake\n\nReal numbers: Mount Everest 8,849 m; Yushan 3,952 m; Mariana Trench about 11 km deep at its deepest; near Taiwan the Philippine Sea and Eurasian plates converge by roughly 7 to 9 cm a year; in the 1906 San Francisco earthquake the San Andreas Fault shifted by up to about 6.4 m (21 ft)."
  ],
  "limit": [
    "這是幫助理解的示意遊戲，不是真實的模擬。畫面沒有照比例：真的板塊厚約一百公里、寬幾千公里；長高、沖矮、力量累積的速度和每一關的時間都是遊戲的設定，只保留真實的規則：板塊一直推山才會長高，雨水和颱風會一直把山沖矮（台灣的侵蝕非常快，山到底是不是剛好「長高＝沖矮」，科學家還在研究）；斷層卡住時力量會累積，最後一定會用地震放出來。遊戲裡沒有「讓小地震先放掉力量」的做法，因為那不是真的：要好幾千個小地震才抵得上一個大地震，小地震擋不住大地震，人類也沒辦法阻止地震。我們能做的是蓋耐震的房子、收到地震警報就「趴下、掩護、穩住」。真的地震警報大約提前幾秒到十秒左右，有時候離震央太近會來不及響，所以感覺到搖晃也要馬上趴下。台灣那一關簡化了很多：真的台灣是菲律賓海板塊上的呂宋火山島弧和歐亞大陸邊緣碰撞，北邊比南邊早撞上，碰撞大約從幾百萬年前開始，詳細過程科學家還在討論；每年靠近的速度依研究不同大約 7 到 9 公分。紀錄卡上的年代和數字都查過資料，但地震位置、火山和島的樣子都是示意，不能用來預測哪裡會發生地震或火山噴發。",
    "This is an illustrative game, not a real simulation. Nothing is to scale: real plates are about a hundred kilometres thick and thousands wide. The growth, wear and force-building rates and each level's time limit are game settings. What is real is the set of rules: mountains only grow while plates keep pushing, rain and typhoons keep wearing them down (Taiwan erodes extremely fast, and scientists still debate whether its growth and erosion are exactly balanced), and a stuck fault builds up force that is eventually released as an earthquake. The game deliberately has no way to “let small quakes release the pressure”, because that is a myth: it takes thousands of small earthquakes to equal one large one, small quakes do not prevent big ones, and people cannot stop earthquakes. What we can do is build earthquake-resistant homes and Drop, Cover and Hold On when an alert arrives. Real earthquake alerts give a few seconds up to about ten seconds of warning, and near the epicentre they may come too late, so drop down as soon as you feel shaking too. The Taiwan level is heavily simplified. In reality the Luzon volcanic arc on the Philippine Sea Plate is colliding with the edge of the Eurasian continent, earlier in the north than in the south; the collision began a few million years ago and its details are still debated; the convergence rate is about 7 to 9 cm a year depending on the study. Dates and numbers on the record cards were checked against sources, but earthquake locations and the shapes of volcanoes and islands are illustrative, and the game cannot predict where earthquakes or eruptions will happen."
  ]
};
