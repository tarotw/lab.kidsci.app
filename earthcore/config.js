window.CONFIG={
  "id": "J10",
  "path": "earthcore",
  "status": "complete",
  "topic": "earth",
  "icon": "🧅",
  "title": [
    "地心探險記：切開洋蔥地球",
    "Journey to the centre of the onion Earth"
  ],
  "question": [
    "地球像洋蔥一樣一層一層的，可是人類最深的洞只鑽了大約 12 公里。開想像的鑽地船衝到地心，再用地震波幫神祕星球照 CT！",
    "Earth has layers like an onion, but the deepest hole people have drilled is only about 12 km deep. Ride an imaginary drill ship to the centre, then scan mystery planets with earthquake waves!"
  ],
  "extras": [
    "earthcore-model.js",
    "earthcore.css",
    "earthcore.js"
  ],
  "date": "2026-11-28",
  "description": [
    "按住畫面，開一艘想像的鑽地船穿過地殼、地函、外核和內核：深度、溫度和壓力一路變大，硬石頭要用鑽頭、液態的外核要換螺旋槳，船身太燙還得停下來散熱，沿路收集四層的樣本。再當一次地震學家：在神祕星球上製造地震，看 12 個測站哪些收不到 S 波，用「S 波過不了液體」推理出它的中心是固體還是液體、核心有多大，破解五顆星球。",
    "Press and hold to steer an imaginary drill ship through the crust, mantle, outer core and inner core. Depth, temperature and pressure climb all the way, hard rock needs the drill, the liquid outer core needs the propeller, and the hull must cool when it gets too hot while you collect a sample from each layer. Then be a seismologist: set off earthquakes on a mystery planet, see which of 12 stations miss the S waves and use “S waves cannot cross liquid” to work out whether its centre is solid or liquid and how big the core is. Solve five planets."
  ],
  "keywords": "地球內部,地心,地殼,地函,外核,內核,軟流圈,地震波,P波,S波,影子區,科拉超深鑽孔,地球磁場,發電機,壓力,Earth's interior,Earth's core,crust,mantle,outer core,inner core,asthenosphere,seismic waves,P wave,S wave,shadow zone,Kola Superdeep Borehole,magnetic field,geodynamo,pressure",
  "sources": [
    [
      "https://pubs.usgs.gov/gip/dynamic/inside.html",
      "USGS：地球裡面有哪幾層、各有多厚",
      "USGS: the layers inside the Earth and how thick they are"
    ],
    [
      "https://www.usgs.gov/media/videos/shadow-zone",
      "USGS：地震波的影子區，為什麼知道外核是液體",
      "USGS: the seismic shadow zone and how we know the outer core is liquid"
    ],
    [
      "https://www.usgs.gov/faqs/how-does-earths-core-generate-magnetic-field",
      "USGS：地核怎麼造出地球的磁場",
      "USGS: how Earth's core generates the magnetic field"
    ],
    [
      "https://www.guinnessworldrecords.com/world-records/66177-deepest-penetration-into-the-earths-crust",
      "金氏世界紀錄：人類鑽進地殼最深的洞（科拉超深鑽孔）",
      "Guinness World Records: the deepest penetration into Earth's crust (Kola Superdeep Borehole)"
    ],
    [
      "https://science.nasa.gov/sun/facts",
      "NASA：太陽表面大約攝氏 5,500 度",
      "NASA: the Sun's surface is about 5,500 °C"
    ]
  ],
  "podcast": {
    "ep": "EP.123",
    "title": [
      "地心探險記！洋蔥地球的內心戲",
      "Journey to the centre of the Earth! The inner drama of our onion planet"
    ],
    "url": "https://play.kidsci.app/ep/123/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "地心探險\n地球半徑大約 6,371 公里。四層的界線（都是大約）：地殼到 35 公里、地函到 2,900 公里、外核到 5,150 公里、內核到地心\n軟流圈：地函上面那一段，大約 100 到 700 公里深\n人類最深的洞：科拉超深鑽孔 12,262 公尺（1989 年），洞底大約 180°C，只到地心路程的大約五百分之一\n溫度：地面 15°C → 地殼底部約 500°C → 地函底部約 3,800°C → 內核表面約 5,200°C → 地心約 5,500°C（太陽表面也是大約 5,500°C）\n壓力（是地面的幾倍）：地函底部約 135 萬倍 → 內核表面約 330 萬倍 → 地心約 360 萬倍\n中間的深度是把這幾個點用直線連起來估計的\n遊戲的設定：固體的三層用鑽頭、液態的外核用螺旋槳；往下鑽時船身會變燙（越深越快），停下來大約 2 秒就涼下來；燙過頭會被推回去、休息 2.2 秒\n\n地震波掃描\n星球半徑當作 1，12 個測站平均排在表面，地震波走直線\n一條直線離星球中心最近的距離 = cos(震央到測站的角度 ÷ 2)\n這個距離比液態核心的半徑小 → 直線穿過液體 → 那個測站收不到 S 波\n影子區從哪裡開始 = 2 × arccos(核心半徑 ÷ 星球半徑)；用地球的數字（3,480 ÷ 6,371）算出來是 114 度\n你猜的核心只要蓋住每一條「S 波不見了」的路、又沒擋到「S 波有到」的路，就算對",
    "Journey to the centre\nEarth's radius is about 6,371 km. Layer boundaries (all approximate): crust to 35 km, mantle to 2,900 km, outer core to 5,150 km, inner core to the centre\nAsthenosphere: the upper part of the mantle, about 100 to 700 km deep\nDeepest hole ever drilled: the Kola Superdeep Borehole, 12,262 m (1989), about 180 °C at the bottom, only about 1/500 of the way to the centre\nTemperature: 15 °C at the surface → about 500 °C at the base of the crust → about 3,800 °C at the base of the mantle → about 5,200 °C at the surface of the inner core → about 5,500 °C at the centre (the Sun's surface is also about 5,500 °C)\nPressure (times the pressure at the surface): about 1.35 million at the base of the mantle → about 3.3 million at the surface of the inner core → about 3.6 million at the centre\nDepths in between are estimated by joining these points with straight lines\nGame settings: the three solid layers need the drill and the liquid outer core needs the propeller; the hull heats up while drilling (faster the deeper you go) and cools right down in about 2 seconds when you stop; overheating pushes the ship back and makes it rest for 2.2 seconds\n\nEarthquake scan\nThe planet's radius is 1, 12 stations are spread evenly around it and waves travel in straight lines\nClosest distance of a straight path to the centre = cos(angle from the quake to the station ÷ 2)\nIf that is smaller than the radius of the liquid core, the path crosses liquid and that station gets no S wave\nWhere the shadow zone starts = 2 × arccos(core radius ÷ planet radius); with Earth's numbers (3,480 ÷ 6,371) this gives 114°\nYour core counts as right if it covers every path where the S wave vanished and blocks no path where the S wave arrived"
  ],
  "limit": [
    "這是幫助理解的簡化模型。鑽地船是想像的：沒有任何機器能鑽到地心，工具、船身熱度和前進速度都只是遊戲的設定；畫面的深度沒有照比例（地殼照比例會薄到看不見），左上角的小圖才是真的比例。各層的厚度、溫度和壓力都是估計值，不同資料的數字不完全一樣：地殼從海底下的幾公里到高山下的大約 70 公里；外核的厚度有 2,200 到 2,270 公里的說法；內核的溫度大多估計在 5,000 到 6,000°C 之間，所以說它和太陽表面「差不多熱，甚至可能更熱」。地函是固體，只是在幾百萬年的時間裡會慢慢流動，不是液態的岩漿海。地震波掃描裡的波走直線，而且 P 波一定收得到；真的地震波會在地球裡轉彎，所以地球真正的 S 波影子區從大約 104 度開始（直線模型算出來是 114 度），P 波在大約 104 到 140 度之間也有自己的影子區。前四顆星球是編出來的，第五顆用的是地球的比例。",
    "This is a simplified model to build intuition. The drill ship is imaginary: no machine can reach the centre of the Earth, and the tools, hull heat and speeds are just game settings. Depth on screen is not to scale (a true-scale crust would be too thin to see); the small picture in the top-left corner shows the real proportions. Layer thicknesses, temperatures and pressures are estimates and sources differ: the crust runs from a few kilometres under the oceans to about 70 km under high mountains, the outer core is quoted as 2,200 to 2,270 km thick, and most estimates for the inner core lie between 5,000 and 6,000 °C, which is why we say it is “about as hot as the Sun's surface, maybe hotter”. The mantle is solid rock that creeps over millions of years, not an ocean of liquid magma. In the scan, waves travel in straight lines and P waves always arrive. Real seismic waves bend inside the Earth, so Earth's real S-wave shadow zone starts at about 104° (the straight-line model gives 114°), and P waves have their own shadow zone between about 104° and 140°. The first four planets are invented; the fifth uses Earth's proportions."
  ]
};
