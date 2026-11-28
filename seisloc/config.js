window.CONFIG={
  "id": "J01",
  "path": "seisloc",
  "status": "complete",
  "topic": "earth",
  "icon": "🔍",
  "title": [
    "地震偵探：找出震央",
    "Earthquake detective: find the epicenter"
  ],
  "question": [
    "地震發生了，可是震央在哪裡？看三個測站收到的 P 波和 S 波，畫三個圈圈把它找出來！",
    "There was an earthquake, but where did it start? Read the P and S waves at three stations and draw three circles to find it!"
  ],
  "extras": [
    "seisloc-model.js",
    "seisloc.css",
    "seisloc.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次地震偵探：接收三個測站的地震波，看跑得快的 P 波和跑得慢的 S 波差幾秒到，換算成距離，在地圖上畫三個圈圈，交會的地方就是震央。每破一案就換新案件。",
    "Be an earthquake detective. Record the waves at three stations, see how many seconds the slow S wave arrives after the fast P wave, turn that into a distance and draw three circles on the map. Where they meet is the epicenter. Solve a case to get a new one."
  ],
  "keywords": "地震,地震波,P波,S波,震央,測站,地震儀,到站時間,定位,三角定位,earthquake,seismic waves,P wave,S wave,epicenter,seismograph,seismic station,arrival time,triangulation",
  "sources": [
    [
      "https://www.usgs.gov/programs/earthquake-hazards/science-earthquakes",
      "USGS：地震是怎麼來的、怎麼定位",
      "USGS: the science of earthquakes and how they are located"
    ],
    [
      "https://www.usgs.gov/center-news/locating-earthquakes-yellowstone-region",
      "USGS：實際上怎麼定位地震",
      "USGS: how earthquakes are located in practice"
    ],
    [
      "https://mgs.md.gov/seismic/education/no6.html",
      "馬里蘭州地質調查所：用 S−P 時間差和三個圈圈找震央",
      "Maryland Geological Survey: locating an epicenter with S−P times and three circles"
    ]
  ],
  "podcast": {
    "ep": "EP.129",
    "title": [
      "地底偵探隊：P波與S波的悄悄話",
      "Underground detectives: what P and S waves whisper"
    ],
    "url": "https://play.kidsci.app/?isle=volcano",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "P 波每秒大約跑 6 公里，S 波每秒大約跑 3.43 公里（P 波速度的 1.75 分之一）\nP 波幾秒到 = 距離 ÷ 6　　S 波幾秒到 = 距離 ÷ 3.43\nS 波比 P 波晚到的秒數 = 距離 × (1/3.43 − 1/6) = 距離 ÷ 8\n所以：距離（公里）= 晚到的秒數 × 8\n\n一個測站只知道「多遠」，不知道「哪個方向」，所以是一個圈圈；\n兩個圈圈交在兩個點；三個圈圈只會交在一個點，就是震央。",
    "P waves travel about 6 km per second and S waves about 3.43 km per second (P speed divided by 1.75)\nP arrival = distance ÷ 6      S arrival = distance ÷ 3.43\nS-minus-P delay = distance × (1/3.43 − 1/6) = distance ÷ 8\nSo: distance (km) = delay in seconds × 8\n\nOne station only knows how far, not which direction, so it gives a circle.\nTwo circles cross at two points. Three circles meet at only one point: the epicenter."
  ],
  "limit": [
    "這是幫助理解的簡化模型。地圖是一座虛構的島，大小 100 × 100 公里，不是真的地方，也不是真的地震。這裡假設地下到處都一樣，P 波和 S 波各用一個固定的速度，而且震源就在地表；真的地球有很多層，速度隨深度改變，震源在地下深處，所以實際定位要用幾十個測站、算出深度，而且圈圈不會剛好交在一個點，要找最合理的位置。地震儀的波形是畫出來的示意圖。這個實驗不能預測地震，也不是地震速報。",
    "This is a simplified model to build intuition. The map is an invented island 100 × 100 km across, not a real place or a real earthquake. It assumes the ground is the same everywhere, with one fixed speed each for P and S waves, and a source right at the surface. The real Earth has layers, speeds change with depth and earthquakes start deep underground, so real locations use dozens of stations, solve for depth and look for the best fit because the circles never cross at one exact point. The seismograph traces are drawn illustrations. This lab cannot predict earthquakes and is not an earthquake alert."
  ]
};
