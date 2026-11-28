window.CONFIG={
  "id": "K11",
  "path": "hotplanet",
  "status": "complete",
  "topic": "space",
  "icon": "🌡️",
  "title": [
    "最熱的行星是誰？",
    "Which planet is the hottest?"
  ],
  "question": [
    "水星離太陽最近，為什麼最熱的卻是金星？拖動行星、幫它蓋上二氧化碳毯子，做出水星、金星和地球，再派著陸器下去；最後幫小博在飆車的雲底下找回著陸器！",
    "Mercury is closest to the Sun, so why is Venus the hottest? Drag a planet and tuck it under a carbon-dioxide blanket to make Mercury, Venus and Earth, send a lander down, then help Bo find his lander under Venus’s racing clouds!"
  ],
  "extras": [
    "hotplanet-model.js",
    "hotplanet.css",
    "hotplanet.js"
  ],
  "date": "2026-11-28",
  "description": [
    "先猜猜看哪一顆行星最熱，再到行星實驗台動手：把行星拖近或拖遠太陽、加厚或拿掉它的大氣毯子，看白天和晚上兩支溫度計怎麼變，做出白天烤箱、晚上冰庫的水星，日夜都四百六十多度的金星，和剛剛好的地球。接著派一台著陸器到金星地面，趁它被烤壞以前拍照傳回地球。第二個玩法飛到金星上空：雲大約 4 天就繞金星一圈，地面卻要 243 天，幫小博選對地標、找回著陸器，最後看雲和地面賽跑。",
    "Guess which planet is hottest, then experiment on the planet bench: drag a planet closer to or farther from the Sun and thicken or remove its blanket of air, and watch the day and night thermometers change. Make Mercury, an oven by day and a freezer by night, Venus at over 460 °C day and night, and a just-right Earth. Then send a lander to the surface of Venus and beam photos home before it cooks. In the second activity, fly above Venus, where the clouds race around the planet in about 4 days while the ground takes 243. Help Bo choose the right landmark to find his lander, then watch the clouds race the ground."
  ],
  "keywords": "金星,水星,最熱的行星,溫室效應,二氧化碳,大氣,日夜溫差,金星號,金星13號,著陸器,超級旋轉,金星的雲,硫酸雲,逆向自轉,好奇號,太陽系,Venus,Mercury,hottest planet,greenhouse effect,carbon dioxide,atmosphere,day and night temperature,Venera 13,lander,super-rotation,Venus clouds,sulfuric acid clouds,retrograde rotation,solar system",
  "sources": [
    [
      "https://science.nasa.gov/mercury/facts/",
      "NASA：水星的溫度（白天約 430°C、晚上約 −180°C）和一天有多長",
      "NASA: Mercury's temperatures (about 430 °C by day, about −180 °C at night) and the length of its day"
    ],
    [
      "https://science.nasa.gov/venus/facts/",
      "NASA：金星表面大約 467°C、二氧化碳大氣、溫室效應失控、倒著轉",
      "NASA: Venus's surface at about 467 °C, carbon-dioxide air, a runaway greenhouse effect and backwards spin"
    ],
    [
      "https://sci.esa.int/web/venus-express/-/54065-4-super-rotation-is-speeding-up",
      "ESA 金星快車號：金星的高空大氣大約 4 個地球日繞一圈，地面要 243 天",
      "ESA Venus Express: Venus's upper atmosphere sweeps around in about 4 Earth days, the planet in 243"
    ],
    [
      "https://guinnessworldrecords.com/world-records/78367-longest-time-survived-on-venus-by-a-spacecraft",
      "金氏世界紀錄：金星 13 號（1982）在金星地面撐了 127 分鐘",
      "Guinness World Records: Venera 13 (1982) survived 127 minutes on the surface of Venus"
    ]
  ],
  "podcast": {
    "ep": "好奇號・太陽系 5",
    "title": [
      "好奇號探金星！地球的雙胞胎，竟然是會飆車的火山女王",
      "Curiosity visits Venus! Earth's twin turns out to be a speeding volcano queen"
    ],
    "url": "https://play.kidsci.app/ep/hs5/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "行星實驗台（簡化的溫度模型）\n平均溫度＝沒有大氣時的平均（地球的距離是 −18°C，離太陽越近越熱，跟距離的平方根成反比）＋毯子加的溫度\n毯子五種厚度加的溫度：沒有 0、很薄（像火星）5、剛好（像地球）33、很厚 150、超厚（像金星）440 度\n沒有毯子時：白天＝太陽正上方的地面（在水星的距離大約 430°C），晚上＝大約 −180°C\n毯子越厚，白天和晚上越接近：保留的日夜溫差是 100%、26%、5%、2%、0%\n距離吸到軌道：水星 0.39、金星 0.72、地球 1、火星 1.52（地球到太陽的距離＝1）\n做出水星＝水星的距離＋沒有毯子；金星＝金星的距離＋超厚毯子；地球＝地球的距離＋剛好的毯子\n\n金星著陸器\n真的金星 13 號原本只設計撐大約 32 分鐘，結果撐了大約 127 分鐘\n畫面上 1 秒＝10 分鐘；每傳一張照片要 15 分鐘；傳回 4 張算成功（遊戲設定）\n\n飆車的雲\n金星的高空雲大約 4 個地球日繞一圈；地面 243 個地球日才自轉一圈，而且和其他行星反方向（從北極上面看是順時針）\n三次找著陸器分別過 1、2、3 天，雲各跑了 1/4、1/2、3/4 圈；地面才轉了大約 1.5、3、4.4 度\n賽跑：地面轉一圈（243 天），雲大約跑 243 ÷ 4 ≈ 60 圈\n太陽的方向跟著金星繞太陽（224.7 天一圈）慢慢移動，所以金星上日出到下一次日出大約 117 天",
    "Planet bench (a simplified temperature model)\nAverage temperature = the airless average (−18 °C at Earth's distance, warmer closer to the Sun, inversely with the square root of distance) + the warming from the blanket\nWarming for the five blanket thicknesses: none 0, very thin (like Mars) 5, just right (like Earth) 33, thick 150, extra thick (like Venus) 440 degrees\nWith no blanket: day = ground with the Sun overhead (about 430 °C at Mercury's distance), night = about −180 °C\nThe thicker the blanket, the closer day and night become: the day–night difference kept is 100%, 26%, 5%, 2%, 0%\nDistance snaps to orbits: Mercury 0.39, Venus 0.72, Earth 1, Mars 1.52 (Earth–Sun distance = 1)\nMercury = Mercury's distance + no blanket; Venus = Venus's distance + extra-thick blanket; Earth = Earth's distance + just-right blanket\n\nVenus lander\nThe real Venera 13 was designed to last about 32 minutes and survived about 127\nOn screen 1 second = 10 minutes; each photo takes 15 minutes to send; 4 photos is a success (game rules)\n\nRacing clouds\nVenus's high clouds go around in about 4 Earth days; the ground takes 243 Earth days to spin once, and turns the opposite way from the other planets (clockwise seen from above the north pole)\nThe three lander hunts last 1, 2 and 3 days: the clouds travel 1/4, 1/2 and 3/4 of the way round, the ground only about 1.5, 3 and 4.4 degrees\nRace: while the ground turns once (243 days) the clouds go round about 243 ÷ 4 ≈ 60 times\nThe Sun's direction shifts as Venus orbits the Sun (once every 224.7 days), so sunrise to sunrise on Venus takes about 117 days"
  ],
  "limit": [
    "這是幫助理解的簡化模型，不是真的氣候計算。真的行星溫度還跟反射多少陽光（金星的白雲把大部分陽光反射掉）、自轉快慢、季節、緯度和地形有關；這裡只用「離太陽多遠」和「毯子多厚」兩個旋鈕，毯子加多少度是對著真的行星調出來的。水星的 430°C 是太陽正上方最熱的地方，−180°C 是晚上；不同資料寫的數字差幾度到幾十度。NASA 寫金星表面大約 467°C，金星 13 號量到的是大約 457°C，這裡寫「四百六十多度」。金星的雲繞一圈大約 4 天，金星快車號量到 3.9 到 5.3 天都有，風也越吹越快，所以用「大約」。為了讓小朋友看得到，畫面把著陸器、雲和地形畫得很大，雲也只畫了幾朵；真的金星整顆被雲包住，從太空用一般相機看不到地面，科學家是用雷達和紅外線看地形。找著陸器的天數、照片幾張算成功都是遊戲設定。",
    "This is a simplified model to build intuition, not a real climate calculation. Real planet temperatures also depend on how much sunlight is reflected (Venus's white clouds bounce most of it away), how fast the planet spins, seasons, latitude and terrain. Here there are only two knobs, distance from the Sun and blanket thickness, and the warming of each blanket was tuned to match the real planets. Mercury's 430 °C is the hottest spot with the Sun overhead and −180 °C is at night; sources differ by a few to a few tens of degrees. NASA gives about 467 °C for Venus's surface and Venera 13 measured about 457 °C, so we say “over 460 degrees”. Venus's clouds take about 4 days to go round, but Venus Express measured anything from 3.9 to 5.3 days and the winds have been speeding up, so we say “about”. To make things visible the lander, clouds and landforms are drawn very large and only a few clouds are shown; the real Venus is wrapped in cloud and an ordinary camera in space cannot see its ground, so scientists map it with radar and infrared. The number of days in each lander hunt and the number of photos for a success are game rules."
  ]
};
