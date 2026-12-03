window.CONFIG={
  "id": "K23",
  "path": "laserstar",
  "status": "complete",
  "topic": "space",
  "icon": "🔭",
  "title": [
    "雷射假星星：幫望遠鏡戴眼鏡",
    "Laser star: glasses for a giant telescope"
  ],
  "question": [
    "星星一直眨眼，是因為空氣把星光推來推去！用會變形的鏡子把星星拉回來、發射雷射點一顆假星星，再讓四座大望遠鏡的光在地下隧道合體！",
    "Stars twinkle because the air keeps pushing their light around! Pull the star back with a bendy mirror, fire a laser to make a fake star, then join the light of four giant telescopes in an underground tunnel!"
  ],
  "extras": [
    "laserstar-model.js",
    "laserstar.css",
    "laserstar.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次智利甚大望遠鏡（VLT）的觀測員：目鏡裡的星星被大氣亂流推得一直晃、一直糊，用手指推動會變形的鏡子，把星星拉回目標圈，累積夠多清楚的曝光才拍得到照片；糊掉太久、時間用完都會失敗。關卡越來越難：亂流變強、目標太暗要先抓準時機發射雷射，在大約 90 公里高的鈉原子層點一顆假星星，最後一關發射四道雷射拍下清楚的海王星。接著到地下隧道玩合體遊戲：推動延遲線上的小車，讓 Antu、Kueyen、Melipal、Yepun 四座望遠鏡的光走一樣長的路，條紋出現就鎖住，四座合體後看見繞著銀河中心黑洞飛的星星。還有隊長示範、星星評分、主鏡有幾隻大象重的問答和真實事件紀錄卡。",
    "Be an observer at Chile's Very Large Telescope (VLT). In the eyepiece, the air keeps shoving the star around and smearing it. Drag with your finger to push a bendy mirror and pull the star back into the target ring, and collect enough sharp exposure to take the photo; stay blurry too long or run out of time and you fail. The levels get harder: stronger turbulence, then targets too faint to see, so you must time a laser shot to light a fake star in the sodium layer about 90 km up, and in the last level fire four lasers to take a sharp photo of Neptune. Then go underground for the joining game: slide the carts on the delay lines so light from the four telescopes Antu, Kueyen, Melipal and Yepun travels exactly the same distance, lock each one when fringes appear, and with all four joined see stars racing around the black hole at the centre of our galaxy. With a Captain demo, star ratings, a quiz on how many elephants a main mirror weighs and real-event record cards."
  ],
  "keywords": "甚大望遠鏡,VLT,歐洲南方天文台,ESO,智利,帕拉納爾,自適應光學,變形鏡,雷射導星,假星星,鈉原子層,大氣亂流,星星眨眼,干涉,干涉儀,延遲線,條紋,馬普切語,Antu,Kueyen,Melipal,Yepun,海王星,銀河中心黑洞,GRAVITY,Very Large Telescope,adaptive optics,deformable mirror,laser guide star,sodium layer,atmospheric turbulence,twinkling,interferometry,delay line,fringes,Neptune,Sagittarius A*",
  "sources": [
    [
      "https://eso.org/sci/facilities/paranal/telescopes/ut/m1unit.html",
      "ESO：甚大望遠鏡的主鏡——直徑 8.2 公尺、厚 17.5 公分，背後有 150 個推桿撐著",
      "ESO: the VLT primary mirrors, 8.2 metres across and 17.5 cm thick, held by 150 actuators"
    ],
    [
      "https://eso.org/public/images/potw1307a/",
      "ESO：超薄的變形鏡，有 1170 個小推桿，每秒最多可以變形一千次",
      "ESO: the super-thin deformable mirror with 1170 actuators, reshaped up to a thousand times a second"
    ],
    [
      "https://www.eso.org/public/images/esopia_lgsf-laser-7588/",
      "ESO：雷射照亮大約 90 公里高的鈉原子，變成一顆假星星",
      "ESO: a laser lights up sodium atoms about 90 km up to make an artificial star"
    ],
    [
      "https://www.eso.org/public/teles-instr/paranal-observatory/vlt/vlti",
      "ESO：甚大望遠鏡干涉儀——四座主望遠鏡合體，最遠像一座 130 公尺的望遠鏡",
      "ESO: the VLT Interferometer, four Unit Telescopes combined like a telescope up to 130 metres across"
    ],
    [
      "https://www.eso.org/public/teles-instr/vlt/vlt-names",
      "ESO：四座主望遠鏡的馬普切語名字（太陽、月亮、南十字、金星）",
      "ESO: the Mapuche names of the four Unit Telescopes (Sun, Moon, Southern Cross, Venus)"
    ]
  ],
  "podcast": {
    "ep": "EP.84",
    "title": [
      "宇宙大眼睛的超強眼鏡：雷射假星星與地下合體遊戲！",
      "Super glasses for the universe's giant eyes: laser fake stars and the underground joining game!"
    ],
    "url": "https://play.kidsci.app/ep/84/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "幫星星戴眼鏡（遊戲的設定，單位是遊戲格和秒）\n星星在目鏡裡的位置＝亂流把它推歪的量＋變形鏡推回來的量；你的手指拖多少，鏡子就推多少\n星星在目標圈裡，照片就累積「清楚」；在圈外就累積「糊掉」\n第 1 關：清楚 4 秒過關、糊掉 6 秒失敗、時間 30 秒\n第 2 關：亂流更大更快；清楚 5 秒、糊掉 6 秒、時間 32 秒\n第 3 關：先發射 1 道雷射（雷射點要落在目標點左右 40 格以內），再清楚 6 秒、糊掉 7 秒、時間 45 秒\n第 4 關（海王星）：先發射 4 道雷射（38 格以內），再清楚 10 秒、糊掉 9 秒、時間 75 秒\n星星評分：糊掉不到上限的 1/3 是 3 顆星，不到 2/3 是 2 顆星\n\n地下合體遊戲\n每一座望遠鏡的光要走的路＝天上多走的路（星星斜斜的，光先到一座、晚到另一座）＋往下到隧道＋往右到小車＋轉回來到實驗室\n小車往右推 1 格，路就多 2 格（去和回來）\n跟 Antu 的路差 26 格以內開始看得到條紋；差 8 格以內停 0.45 秒就鎖住，之後電腦會自己移動小車跟著星星\n第 3 個任務會模擬地球自轉：星星慢慢移動，還沒鎖住的小車要自己追",
    "Glasses for a star (game settings, in game units and seconds)\nWhere the star sits in the eyepiece = how far the turbulence pushes it + how far the bendy mirror pushes it back; the mirror pushes as far as your finger drags\nWhile the star is inside the target ring the photo collects “sharp” time; outside it collects “blurry” time\nLevel 1: 4 s sharp to win, 6 s blurry to fail, 30 s in all\nLevel 2: bigger, faster turbulence; 5 s sharp, 6 s blurry, 32 s\nLevel 3: fire 1 laser first (it must land within 40 units of the target point), then 6 s sharp, 7 s blurry, 45 s\nLevel 4 (Neptune): fire 4 lasers first (within 38 units), then 10 s sharp, 9 s blurry, 75 s\nStars: blurry time under 1/3 of the limit gives 3 stars, under 2/3 gives 2\n\nThe underground joining game\nEach telescope's light path = extra distance in the sky (the star is at an angle, so its light reaches one telescope before another) + down to the tunnel + along to the cart + back to the lab\nPushing a cart 1 unit to the right adds 2 units of path (there and back)\nFringes start to show within 26 units of Antu's path; within 8 units for 0.45 s locks it, and the computer then moves the cart to follow the star\nMission 3 includes the Earth turning: the star slowly moves, so unlocked carts have to chase it"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的星光被大氣弄歪的方式很複雜，整個光的波前都會扭曲，不只是左右上下晃；真的變形鏡由電腦自動控制，每秒最多可以變形大約一千次，雷射也是電腦精準對準的，不是人抓時機按的。鈉原子層大約在 90 公里高（不同資料寫 90 到 95 公里）。主鏡的重量各家資料寫 22 到 23.5 公噸，這裡用大約 23 公噸；一隻成年非洲公象大約 6 公噸，所以說「差不多 4 隻大象」。關卡的目標（雙星、星團、暗星系）是遊戲為了好玩挑的；海王星是 2018 年 7 月 ESO 發表的真實成果（用四道雷射），銀河中心的 S2 星星是 GRAVITY 儀器把四座主望遠鏡合在一起看到的，畫面都是示意圖。地下隧道、小車的位置和光的路長都是遊戲格，不是真的公尺；真的延遲線要對到比頭髮還細得多。四座合體最遠可以像一座 130 公尺的望遠鏡，是指看細節的能力，收集的光還是四面鏡子加起來那麼多。也可以聽 EP.83「宇宙大眼睛：智利甚大望遠鏡 VLT 尋寶記」。",
    "This is a simplified model to build intuition. The real way the air bends starlight is complicated: the whole wavefront gets twisted, not just shifted up, down or sideways. The real deformable mirror is run by a computer and can change shape up to about a thousand times a second, and the lasers are aimed precisely by computers, not by someone timing a button. The sodium layer is about 90 km up (sources give 90 to 95 km). Sources give the main mirror's mass as 22 to 23.5 tonnes; we use about 23 tonnes, and an adult male African elephant is about 6 tonnes, so “about 4 elephants”. The level targets (a double star, a star cluster, a faint galaxy) were picked for the game; Neptune is a real result ESO published in July 2018 (using four lasers), and the star S2 at the centre of our galaxy was watched by the GRAVITY instrument with the four Unit Telescopes combined; the pictures are illustrations. The tunnel, cart positions and path lengths are game units, not real metres; real delay lines must match to far less than the width of a hair. Four telescopes joined can see detail like a telescope up to 130 metres across, but they still only collect as much light as their four mirrors. You can also listen to EP.83 about the VLT."
  ]
};
