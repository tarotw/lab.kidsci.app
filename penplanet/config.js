window.CONFIG={
  "id": "K14",
  "path": "penplanet",
  "status": "complete",
  "topic": "space",
  "icon": "🔭",
  "title": [
    "用筆尖找行星",
    "Finding a planet with a pen"
  ],
  "question": [
    "天王星走得一下快、一下慢，好像有看不見的東西在拉它。用紙和筆算出神祕行星在哪裡、用望遠鏡找到它，再找出冥王星和卡戎一起轉圈的平衡點！",
    "Uranus keeps speeding up and slowing down, as if something unseen were tugging it. Work out where the mystery planet must be, find it with a telescope, then find the balance point Pluto and Charon spin around!"
  ],
  "extras": [
    "penplanet-model.js",
    "penplanet.css",
    "penplanet.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次 1846 年的天文學家：先看天王星 150 多年的紀錄，發現它在 1821 年以前跑得比時刻表快、之後又變慢；再把一顆看不見的神祕行星拖到外圈，用計算比對快慢的形狀，算對了就把望遠鏡對準那裡，對照星圖、比較兩個晚上，找出會動的小藍點——海王星，收集伽利略、赫歇爾、勒維耶和加勒的歷史卡片。第二個玩法把地球和月亮、冥王星和卡戎用線吊起來，找出它們一起轉圈的平衡點：一個在地球裡面，一個在太空裡。",
    "Be an astronomer in 1846. First watch more than 150 years of records showing Uranus running ahead of its timetable before 1821 and falling behind after. Then drag an unseen mystery planet around the outer Solar System and work out whether its pull matches. When it fits, point the telescope there, check a star chart and compare two nights to find the little blue dot that moves: Neptune. Collect history cards for Galileo, Herschel, Le Verrier and Galle. In the second activity, hang Earth and Moon, then Pluto and Charon, from a string and find the balance point they circle: one inside Earth, one out in space."
  ],
  "keywords": "海王星,天王星,冥王星,卡戎,崔頓,勒維耶,亞當斯,加勒,伽利略,赫歇爾,攝動,萬有引力,克卜勒第三定律,質心,平衡點,潮汐鎖定,好奇號,太陽系,Neptune,Uranus,Pluto,Charon,Triton,Le Verrier,Adams,Galle,Galileo,Herschel,perturbation,gravity,Kepler's third law,barycenter,tidal locking,Solar System",
  "sources": [
    [
      "https://www.nasa.gov/history/175-years-ago-astronomers-discover-neptune-the-eighth-planet",
      "NASA 歷史：175 年前用計算發現海王星（勒維耶、加勒，還有 1612 年就看過它的伽利略）",
      "NASA History: Neptune discovered by calculation 175 years ago (Le Verrier, Galle, and Galileo who saw it in 1612)"
    ],
    [
      "https://mathshistory.st-andrews.ac.uk/Biographies/Bouvard/",
      "聖安德魯斯大學數學史：布瓦爾的天王星表對不上；海王星在 1821 年以前讓天王星加速、之後讓它減速",
      "MacTutor (St Andrews): Bouvard’s Uranus tables failed; Neptune sped Uranus up until 1821 and held it back after"
    ],
    [
      "https://science.nasa.gov/neptune/facts",
      "NASA：海王星繞一圈大約 165 年、風速每小時超過 2,000 公里、崔頓倒著繞",
      "NASA: Neptune’s 165-year orbit, winds over 2,000 km/h and Triton’s backwards orbit"
    ],
    [
      "https://science.nasa.gov/Uranus/facts",
      "NASA：天王星自轉軸倒了大約 98 度、84 年繞一圈、兩極輪流 42 年沒有陽光",
      "NASA: Uranus tipped about 98 degrees, its 84-year orbit and poles that go 42 years without sunlight"
    ],
    [
      "https://science.nasa.gov/dwarf-planets/pluto/facts",
      "NASA：冥王星的基本資料，和常被叫作「雙星」的冥王星與卡戎",
      "NASA: Pluto facts, and why Pluto and Charon are often called a double planet"
    ]
  ],
  "podcast": {
    "ep": "好奇號・太陽系 10",
    "title": [
      "好奇號直達海王星！用筆尖發現的行星，和倒退走的崔頓",
      "Curiosity flies to Neptune! The planet found with a pen, and Triton who walks backwards"
    ],
    "url": "https://play.kidsci.app/ep/hs10/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "用筆尖找行星\n天王星離太陽大約 19.2 天文單位（太陽到地球的距離＝1），84 年繞一圈；海王星大約 30.1，165 年繞一圈\n「時刻表」只算太陽的引力；真的天王星還會被外面那顆行星拉\n只算順著天王星前進方向的拉力：快慢 ∝ r × sin(兩顆星的方向差) ÷ (兩顆星的距離)³。行星在前面就往前拉（變快），被天王星超過以後就往後拉（變慢）\n神祕行星繞一圈要「距離的 1.5 次方」年（克卜勒第三定律）\n快慢紀錄：1690 到 1843 年每 3 年一筆，1781 年以前是被當成星星的舊紀錄；照模型畫，再加一點點量測誤差\n「用筆算算看」先算出這顆行星要多重才最符合，再比形狀：相符度 86% 以上算對（遊戲的設定）\n放在真的海王星的位置，會算出大約 17 個地球重（海王星真的大約 17 個地球重）\n望遠鏡畫面的寬度被放大很多（遊戲的設定），差十幾度的預測也看得到\n\n親一下就抓住\n平衡點離大的那顆中心的距離＝兩顆星的距離 × 小的質量 ÷（兩個質量加起來）\n地球大約是月亮的 81 倍重，相距大約 384,400 公里 → 平衡點離地球中心大約 4,700 公里，地球半徑大約 6,371 公里，所以在地球裡面\n冥王星大約是卡戎的 8 倍重，相距大約 19,600 公里 → 平衡點離冥王星中心大約 2,100 公里，冥王星半徑大約 1,190 公里，所以在冥王星外面\n吊環離平衡點多近算平衡，是遊戲的設定",
    "Finding a planet with a pen\nUranus is about 19.2 AU from the Sun (AU = Sun–Earth distance) and takes 84 years per orbit; Neptune is about 30.1 AU and takes 165 years\nThe “timetable” only uses the Sun’s pull; the real Uranus is also tugged by the outer planet\nOnly the pull along Uranus’s direction of travel counts: speed change ∝ r × sin(angle between them) ÷ (distance between them)³. A planet ahead pulls it forward (faster); once Uranus has passed, it pulls back (slower)\nThe mystery planet takes (distance)^1.5 years per orbit (Kepler’s third law)\nSpeed record: one point every 3 years from 1690 to 1843; before 1781 these are old records from when Uranus was taken for a star. Drawn from the model, with a little measurement error added\n“Work it out” first finds how heavy the planet must be to fit best, then compares the shape: a match of 86% or more counts (a game rule)\nAt the real Neptune’s position it works out about 17 Earth masses (the real Neptune is about 17)\nThe telescope view is widened a lot (a game rule) so a prediction that is a dozen degrees off can still be seen\n\nA kiss that holds on\nDistance from the bigger body’s centre to the balance point = separation × smaller mass ÷ (sum of the masses)\nEarth is about 81 times the Moon’s mass, about 384,400 km apart → about 4,700 km from Earth’s centre; Earth’s radius is about 6,371 km, so it is inside Earth\nPluto is about 8 times Charon’s mass, about 19,600 km apart → about 2,100 km from Pluto’s centre; Pluto’s radius is about 1,190 km, so it is outside Pluto\nHow close the ring must be to count as balanced is a game rule"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的天王星和海王星的軌道是有點扁的橢圓、也不在完全同一個平面，太陽本身也會被拉動；這裡只用圓形軌道、同一個平面，只算順著前進方向的拉力，而且把快慢和位置的差別放大了很多很多倍才看得到（真的差別小到要用很好的望遠鏡才量得出來）。畫面上的快慢紀錄是照這個模型畫的，不是真的歷史數字，方向也不是真的星座位置。勒維耶和亞當斯也不知道新行星有多遠，他們一開始假設的距離比真的遠，算出的方向卻只差大約 1 度，這有一部分是運氣。在「親一下就抓住」裡，地球和月亮的距離被縮短了（真的大約要排 30 個地球），但平衡點在地球半徑大約四分之三的位置照比例；冥王星和卡戎的大小和距離大致照比例。用線吊起來的蹺蹺板只是比喻，太空裡沒有上下，兩顆星是靠彼此的引力一起繞著平衡點轉。",
    "This is a simplified model to build intuition. The real orbits of Uranus and Neptune are slightly squashed ellipses, not quite in the same plane, and the Sun itself gets tugged too. Here the orbits are circles in one plane, only the pull along the direction of travel counts, and the speed and position differences are exaggerated enormously so you can see them (the real ones are so small that only very good telescopes could measure them). The speed record on screen is drawn from this model, not real historical numbers, and the directions are not real constellation positions. Le Verrier and Adams did not know how far away the new planet was either; they assumed it was farther than it really is, yet their direction was only about 1 degree off, partly by luck. In “A kiss that holds on”, the Earth–Moon distance is shortened (really about 30 Earths apart), but the balance point is drawn at about three quarters of Earth’s radius, to scale; Pluto and Charon are roughly to scale. Hanging them from a string is only a comparison: there is no up or down in space, and the two worlds circle the balance point because of each other’s gravity."
  ]
};
