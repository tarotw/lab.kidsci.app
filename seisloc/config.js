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
    "當一次地震預警中心的值班員：地震一來，會讓房子大搖晃的 S 波就往城市跑。測站一收到 S 波，就用 P 波和 S 波差的秒數 × 8 把圈圈拉到正確的距離，三個圈圈交會的地方放上 📍、按下 🚨 警報，要比 S 波先到！太慢城市就搖、📍 放錯警報就發錯地方。四關由簡到難：三個測站、被卡車吵到的測站、兩個地震接著來，最後是真實的 2024 年 4 月 3 日花蓮地震，警報範圍要包住台北。提早越多秒、📍 越準，星星越多。第二個玩法自己讀地震儀：在紙帶上點出 P 波和 S 波，圈圈自己長出來，再點出震央破案，收集真實事件紀錄卡。",
    "Be on duty at the earthquake warning centre. When a quake hits, the S wave that makes houses shake hard races toward the city. As soon as a station gets the S wave, multiply the gap between the P and S waves by 8 and drag its circle out to that distance. Place 📍 where three circles meet and press 🚨 before the S wave arrives! Too slow and the city shakes; put 📍 in the wrong place and the alert goes to the wrong place. Four levels get harder: three stations, a station fooled by a truck, two quakes in a row, and finally the real Hualien earthquake of 3 April 2024, where the alert area has to reach Taipei. The earlier and more precise the alert, the more stars. In the second game you read the seismographs yourself: tap the P and S waves on the strips, watch the circles grow, find the epicenter to close the case and collect real-event record cards."
  ],
  "keywords": "地震,地震波,P波,S波,震央,測站,地震儀,地震預警,國家級警報,盲區,花蓮地震,定位,三角定位,earthquake,seismic waves,P wave,S wave,epicenter,seismograph,earthquake early warning,ShakeAlert,blind zone,Hualien earthquake,triangulation",
  "sources": [
    [
      "https://www.usgs.gov/media/images/shakealert-earthquake-early-warning-basics",
      "USGS：地震預警怎麼運作（P 波先到、警報比 S 波快、離震央太近來不及）",
      "USGS: how earthquake early warning works (P waves first, alerts outrun S waves, little warning near the epicenter)"
    ],
    [
      "https://seismo.berkeley.edu/blog/2008/09/10/p-waves-and-s-waves-which-are-faster.html",
      "柏克萊地震實驗室：P 波和 S 波哪個快、晚幾秒換算多遠",
      "Berkeley Seismology Lab: which is faster, P or S, and turning the delay into a distance"
    ],
    [
      "https://www.cna.com.tw/news/ahel/202404030091.aspx",
      "中央社：0403 花蓮地震，預警估規模 6.2、6.8，台北等地沒收到國家級警報",
      "CNA: the 3 April 2024 Hualien quake, early estimates of 6.2 and 6.8, and no national alert for Taipei and other areas"
    ],
    [
      "https://www.jma.go.jp/jma/en/Activities/eew.html",
      "日本氣象廳：地震預警（2007 年 10 月 1 日開始對一般民眾發布）",
      "Japan Meteorological Agency: earthquake early warnings (for the public since 1 October 2007)"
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
    "P 波每秒大約跑 6 公里，S 波每秒大約跑 3.43 公里\nP 波幾秒到 = 距離 ÷ 6　　S 波幾秒到 = 距離 ÷ 3.43\nS 波比 P 波晚到的秒數 = 距離 × (1/3.43 − 1/6) = 距離 ÷ 8\n所以：距離（公里）= 晚到的秒數 × 8\n一個測站只知道「多遠」，所以是一個圈圈；兩個圈圈交在兩個點；三個圈圈只會交在一個點，就是震央。\n\n地震預警（遊戲的設定）\n測站收到 S 波，才知道它的圈圈要多大；圈圈拉到離正確距離 3 公里以內（第 2、3 關 2.5、第 4 關 5）就自動對準\n警報用電波傳，在遊戲裡一按就到；S 波到城市之前發出警報、📍 離真的震央 7 公里以內（第 2、3 關 6、第 4 關 12）才算成功\n播放速度：第 1 關 0.7 倍、第 2、3 關 0.8 倍、第 4 關跟真的一樣快（畫面上的秒數都是真的秒數）\n第 2 關：有一個測站被卡車吵到，「P 波」早了 1.6 到 2.4 秒，算出來的距離就錯了\n第 3 關：第一個警報發出 1.5 秒後，第二個地震開始\n第 4 關：花蓮外海的震央、台北、宜蘭、台中、花蓮的位置是把經緯度換成公里（大約）；警報範圍一開始 90 公里，要拉到包住台北、宜蘭、台中\n盲區：S 波比三個測站都收到 S 波還早到的城市，誠實的警報一定來不及，遊戲不算你失敗\n\n星星：過關 1 顆；最先被搖到的城市提早的秒數，有「三個測站一收到 S 波就馬上發」的 25% 以上再 1 顆；50% 以上、而且 📍 很準（成功範圍的一半以內）再 1 顆\n\n讀地震儀：在紙帶上點 P 波、S 波，差 0.9 秒以內算點對；點震央差 5 公里以內算找到；每一案 5 個放大鏡，點錯一次用掉一個",
    "P waves travel about 6 km per second and S waves about 3.43 km per second\nP arrival = distance ÷ 6      S arrival = distance ÷ 3.43\nS-minus-P delay = distance × (1/3.43 − 1/6) = distance ÷ 8\nSo: distance (km) = delay in seconds × 8\nOne station only knows how far, so it gives a circle. Two circles cross at two points. Three circles meet at only one point: the epicenter.\n\nEarly warning (game settings)\nA station's circle size is known only once its S wave arrives; a circle snaps into place within 3 km of the right distance (2.5 on levels 2 and 3, 5 on level 4)\nThe alert travels by radio and arrives instantly in the game; it succeeds if it is sent before the S wave reaches the town and 📍 is within 7 km of the real epicenter (6 on levels 2 and 3, 12 on level 4)\nPlayback speed: 0.7× on level 1, 0.8× on levels 2 and 3, real time on level 4 (the seconds shown are always real seconds)\nLevel 2: one station is shaken by a truck, so its “P wave” comes 1.6 to 2.4 s early and its distance is wrong\nLevel 3: the second quake starts 1.5 s after the first alert\nLevel 4: the offshore epicenter and the positions of Taipei, Yilan, Taichung and Hualien are converted from latitude and longitude to kilometres (roughly); the alert area starts at 90 km and must be stretched to cover Taipei, Yilan and Taichung\nBlind zone: a town the S wave reaches before all three stations have it cannot be warned honestly, so it does not count against you\n\nStars: 1 for succeeding; 1 more if the first town to shake was warned at least 25% as early as alerting the moment three stations had the S wave; 1 more for 50% or better with 📍 within half the success distance\n\nRead the seismograph: a P or S tap within 0.9 s counts; an epicenter tap within 5 km counts; each case has 5 magnifiers and a wrong tap uses one"
  ],
  "limit": [
    "這是幫助理解的簡化模型。第 1 到 3 關是一座虛構的小島（大約 100 × 100 公里），不是真的地方；第 4 關的台灣地圖和位置是大約畫的。這裡假設地下到處都一樣，P 波和 S 波各用一個固定的速度，震源就在地表；真的地球速度會隨深度改變，震源在地下深處。真的地震預警不用等 S 波，也不是人拉圈圈：電腦用很多測站收到 P 波的時間和 P 波最前面幾秒的大小，幾秒內算出震央和規模，再估計哪些地方會搖到多大，達到門檻才發警報；警報傳到手機也要一點時間。遊戲裡的「拉圈圈」是地震學家定位地震的經典方法，用來理解「時間差 → 距離 → 位置」。0403 花蓮地震的數字依中央社報導和研究摘要：預警第一報估規模 6.2、第二報 6.8，正式規模 7.2（氣象署的芮氏規模），大約在地震開始後 8 到 9 秒發出第一個國家級警報（不同資料差一秒），台北、新北、基隆、桃園等地實際震度達 4 級以上卻沒有收到國家級警報；氣象署後來調整了門檻。地震儀的波形是畫出來的示意圖。這個遊戲不能預測地震，也不是真的地震速報。",
    "This is a simplified model to build intuition. Levels 1 to 3 use an invented island about 100 × 100 km across, not a real place; the map of Taiwan and the positions on level 4 are approximate. It assumes the ground is the same everywhere, with one fixed speed each for P and S waves and a source right at the surface; in the real Earth speeds change with depth and earthquakes start deep underground. Real early warning does not wait for the S wave and nobody drags circles: computers use the P-wave arrival times at many stations and the size of the first few seconds of the P wave to estimate the location and magnitude within seconds, predict how hard each place will shake and send alerts where a threshold is reached; delivering alerts to phones also takes a little time. Dragging circles is the classic method seismologists use to locate earthquakes and is used here to understand “time gap → distance → location”. Figures for the 3 April 2024 Hualien earthquake follow CNA reporting and research abstracts: the early warning first estimated magnitude 6.2, then 6.8, against the official 7.2 (the agency’s local magnitude); the first national alert went out about 8 to 9 seconds after the quake began (sources differ by a second); Taipei, New Taipei, Keelung, Taoyuan and others shook at level 4 or more but received no national alert, and the agency later adjusted its thresholds. The seismograph traces are drawn illustrations. This game cannot predict earthquakes and is not a real earthquake alert."
  ]
};
