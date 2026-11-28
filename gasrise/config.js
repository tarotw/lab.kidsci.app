window.CONFIG={
  "id": "J03",
  "path": "gasrise",
  "status": "complete",
  "topic": "earth",
  "icon": "🌋",
  "title": [
    "火山為什麼會爆炸？",
    "Why do volcanoes explode?"
  ],
  "question": [
    "岩漿裡的小泡泡，怎麼把一座山炸開？拉拉泡泡、調一鍋岩漿，自己噴一次！",
    "How can tiny bubbles in magma blow a mountain apart? Pull a bubble, mix your magma and make it erupt!"
  ],
  "extras": [
    "gasrise-model.js",
    "gasrise.css",
    "gasrise.js"
  ],
  "date": "2026-11-28",
  "description": [
    "把岩漿裡的泡泡從 4 公里深拉到火山口，看它變大將近一千倍；再調整氣體多寡和岩漿黏度，做出熔岩河、火噴泉、熔岩圓頂、砰砰小爆炸和超級大爆炸五種噴發。",
    "Pull a bubble from 4 km deep up to the vent and watch it grow almost a thousand times. Then change the gas and the stickiness of the magma to make five kinds of eruption: lava river, lava fountain, lava dome, popping bursts and a giant blast."
  ],
  "keywords": "火山,岩漿,氣泡,泡泡,膨脹,壓力,黏度,噴發,火山灰,熔岩,波以耳定律,volcano,magma,gas bubble,expansion,pressure,viscosity,eruption,volcanic ash,lava,Boyle's law",
  "sources": [
    [
      "https://www.usgs.gov/observatories/hvo/news/volcano-watch-now-youre-monitoring-gas",
      "USGS：岩漿上升、壓力變小，溶解的氣體變成泡泡",
      "USGS: rising magma, falling pressure and gas coming out of solution"
    ],
    [
      "https://home.nps.gov/subjects/volcanoes/volcanic-eruptions.htm",
      "NPS：黏度和氣體決定火山怎麼噴",
      "NPS: viscosity and gas decide how a volcano erupts"
    ],
    [
      "https://www.nps.gov/articles/000/strombolian-eruptions.htm",
      "NPS：斯通波利式噴發與「地中海的燈塔」",
      "NPS: Strombolian eruptions and the “lighthouse of the Mediterranean”"
    ],
    [
      "https://www.usgs.gov/volcanoes/kilauea/1959-kilauea-iki-eruption",
      "USGS：1959 年基拉韋厄伊基火噴泉約 580 公尺",
      "USGS: the 1959 Kīlauea Iki lava fountain, about 580 m"
    ],
    [
      "https://pubs.usgs.gov/fs/1997/fs113-97",
      "USGS：1991 年皮納土波火山灰柱約 35 公里",
      "USGS: the 1991 Pinatubo ash column, about 35 km"
    ],
    [
      "https://science.nasa.gov/earth/earth-observatory/tonga-volcano-plume-reached-the-mesosphere-149474/",
      "NASA：2022 年東加火山雲衝到 57–58 公里",
      "NASA: the 2022 Tonga plume reached 57–58 km"
    ],
    [
      "https://openstax.org/books/university-physics-volume-2/pages/2-1-molecular-model-of-an-ideal-gas",
      "OpenStax：理想氣體的壓力和體積",
      "OpenStax: pressure and volume of an ideal gas"
    ]
  ],
  "podcast": {
    "ep": "EP.126",
    "title": [
      "地球也會長青春痘？火山三兄弟來了！",
      "Does Earth get pimples? Meet the three volcano brothers!"
    ],
    "url": "https://play.kidsci.app/ep/126/",
    "island": "https://play.kidsci.app/?isle=volcano"
  },
  "formula": [
    "泡泡電梯\n壓力 P = 地面氣壓 0.101 MPa ＋ 岩漿密度 2500 kg/m³ × 9.81 m/s² × 深度\n（每往下 1 公里大約多 24.5 MPa，也就是約 242 個大氣壓）\n泡泡體積倍數 = P(4 公里) ÷ P(現在的深度)　← 波以耳定律：氣體一樣多、溫度一樣時，體積和壓力成反比\n4 公里深：約 969 個大氣壓 → 到火山口體積約 969 倍，半徑約 9.9 倍\n\n噴發實驗\n氣體（少／普通／超多）× 黏度（稀／黏／超稠）共 9 種配方，對到 5 種噴發類型；\n高度是那一類噴發常見的大約數字，不是算出來的。",
    "Bubble elevator\nPressure P = 0.101 MPa of air + magma density 2500 kg/m³ × 9.81 m/s² × depth\n(about 24.5 MPa, or roughly 242 atmospheres, for every kilometre down)\nBubble volume factor = P(4 km) ÷ P(current depth)  ← Boyle's law: for the same gas at the same temperature, volume is inversely proportional to pressure\nAt 4 km: about 969 atmospheres → about 969 times the volume at the vent, 9.9 times the radius\n\nEruption lab\nGas (a little / some / lots) × stickiness (runny / sticky / very thick) gives 9 recipes mapped to 5 eruption styles.\nHeights are typical rough figures for each style, not calculated."
  ],
  "limit": [
    "這是幫助理解的簡化模型。泡泡電梯只看「同一顆泡泡」：氣體量和溫度不變、當成理想氣體，壓力只算上面岩漿柱的重量；真的岩漿在上升時還會有更多溶解的氣體跑進泡泡，高壓下的氣體也不完全照理想氣體走，所以實際的膨脹和這裡的數字不會一樣，但「越靠近地面膨脹越快」是對的。噴發實驗把複雜的火山簡化成氣體多寡和黏度兩個旋鈕；真的噴發還跟岩漿上升的速度、火山管道的形狀、有沒有碰到地下水或海水有關，同一座火山也會換不同的噴法。畫面是示意圖，沒有照真實比例，噴發高度請看文字。這個實驗不能用來預測任何一座火山什麼時候噴、會多危險。",
    "This is a simplified model to build intuition. The bubble elevator follows one bubble with a fixed amount of gas at a fixed temperature, treated as an ideal gas, under the weight of the magma column above it. In real magma more dissolved gas keeps entering the bubbles as it rises, and gas at high pressure is not perfectly ideal, so real expansion differs from these numbers. What holds true is that expansion gets much faster near the surface. The eruption lab reduces a complicated volcano to two knobs, gas and stickiness. Real eruptions also depend on how fast magma rises, the shape of the conduit and whether magma meets groundwater or seawater, and one volcano can switch styles. The picture is not to scale; read the text for heights. This lab cannot predict when any volcano will erupt or how dangerous it will be."
  ]
};
