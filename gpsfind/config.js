window.CONFIG={
  "id": "K25",
  "path": "gpsfind",
  "status": "complete",
  "topic": "space",
  "icon": "🛰️",
  "title": [
    "GPS 偵探找小狗",
    "GPS detective: find the puppy"
  ],
  "question": [
    "GPS 衛星在 2 萬公里高的太空，怎麼知道你在哪裡？聽衛星的「逼」，用時間 × 光速算出距離、畫出圈圈，三個圈圈交在一點就找到走失的小狗！再用通訊衛星接力，把視訊送到地球另一邊。",
    "GPS satellites are 20,000 km up in space, so how do they know where you are? Listen to each satellite’s beep, turn time × the speed of light into a distance, draw the circles, and where three circles meet you will find the lost puppy! Then relay a video call to the other side of the Earth with communications satellites."
  ],
  "extras": [
    "gpsfind-model.js",
    "gpsfind.css",
    "gpsfind.js"
  ],
  "date": "2026-12-05",
  "description": [
    "小狗 Lucky 走丟了，牠的項圈裡有 GPS！點衛星聽它的「逼」，訊號用光的速度跑過來（慢動作），跑了多久就知道 Lucky 離那顆衛星多遠，畫成一個圈圈：一個圈圈不夠、兩個交在兩個點、三個只交在一點（三邊定位）。把放大鏡拖到交點，出動無人機；找錯了會找到一頭牛或一隻鴨子，天黑前沒找到也會輸。四關由簡到難：時鐘差百萬分之一秒就差 300 公尺，要拖圈圈把所有圈圈一起調到交在一點（第四位偵探幫忙對時間）；在高樓中間，有一顆衛星的訊號撞到大樓反射，要找出對不上的圈圈丟掉；最後一關是 1977 年 NTS-2 衛星真的量到的相對論：衛星時鐘每天快約 38 微秒，先修正才找得到。再到太空傳聲筒：從北極上空看地球，選對地球同步軌道上的通訊衛星，把視訊送到東京、倫敦，再接力送到巴西，看訊息上去再下來要多久；最後答三題，收集七張衛星紀錄卡。",
    "Lucky the puppy is lost, and her collar has GPS! Tap a satellite to hear its beep race over at the speed of light (in slow motion). How long it takes tells you how far Lucky is from that satellite, drawn as a circle: one circle is not enough, two cross at two points, and three meet at just one (trilateration). Drag the magnifier to the crossing and launch the drone; get it wrong and it finds a cow or a duck, and if night falls first you lose. Four levels get harder: a clock that is one millionth of a second off means 300 metres off, so you drag the circles to make them all meet (the fourth detective fixes the time); among skyscrapers one satellite’s signal bounces off a building, so you find the circle that never fits and drop it; and the last level is the relativity that the NTS-2 satellite really measured in 1977: satellite clocks gain about 38 microseconds a day and must be corrected first. Then visit the space speaking tube: looking down on the Earth from above the North Pole, choose the right geostationary communications satellite to send a video call to Tokyo and London, relay one to Brazil, and see how long a message takes to go up and back down. Finish with three questions and collect seven satellite record cards."
  ],
  "keywords": "GPS,全球定位系統,衛星定位,三邊定位,光速,時間,距離,訊號,微秒,原子鐘,手機時鐘,第四顆衛星,多路徑,大樓反射,相對論,愛因斯坦,NTS-2,通訊衛星,地球同步軌道,35786公里,延遲,微波,晨鳥衛星,Intelsat,Landsat 5,太陽能板,WiFi定位,基地台,史普尼克,導航,GPS satellites,trilateration,speed of light,time of flight,pseudorange,receiver clock,atomic clock,multipath,relativity,Einstein,communications satellite,geostationary orbit,latency,microwaves,Early Bird,Landsat 5,solar panels,Sputnik,navigation",
  "sources": [
    [
      "https://www.gps.gov/systems/gps/space/",
      "GPS.gov：GPS 衛星在大約 20,200 公里高的中軌道，一天繞地球兩圈；美國承諾至少維持 24 顆可以用（實際常常超過 30 顆）",
      "GPS.gov: GPS satellites fly in medium Earth orbit at about 20,200 km and circle the Earth twice a day; the US commits to at least 24 working satellites (usually more than 30 fly)"
    ],
    [
      "https://www.e-education.psu.edu/geog862/node/1724",
      "賓州州立大學 GEOG 862：接收器要解四個未知數——三個位置座標和自己時鐘的誤差，所以至少要 4 顆衛星",
      "Penn State GEOG 862: a receiver solves four unknowns, three position coordinates and its own clock error, so it needs at least 4 satellites"
    ],
    [
      "https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps",
      "俄亥俄州立大學 Pogge：GPS 衛星時鐘因為重力小每天快約 45 微秒、因為速度快慢約 7 微秒，合計快約 38 微秒；不修正，誤差每天約累積 10 公里",
      "Ohio State (Pogge): weaker gravity makes GPS satellite clocks gain about 45 µs a day and their speed loses about 7 µs, about 38 µs a day in all; uncorrected, errors would build up by about 10 km a day"
    ],
    [
      "https://apps.dtic.mil/sti/html/tr/ADA058591/index.html",
      "美國海軍研究實驗室（1978）：NTS-2 衛星 1977 年 6 月 23 日發射，帶著第一批上太空的銫原子鐘，量到的時鐘變快和相對論預測相符",
      "US Naval Research Laboratory (1978): NTS-2, launched 23 June 1977, carried the first caesium clocks in orbit, and its measured clock shift matched the relativity prediction"
    ],
    [
      "https://ntrs.nasa.gov/api/citations/20190034171/downloads/20190034171.pdf",
      "NASA 技術報告：在城市峽谷裡，被大樓擋住、只收到反射訊號時，路徑一定比較長，距離誤差一定是正的",
      "NASA technical report: in urban canyons, when only a reflected signal is received, the path is always longer, so the range error is always positive"
    ],
    [
      "https://www.esa.int/Our_Activities/Space_Transportation/Types_of_orbits",
      "ESA：地球同步軌道離地 35,786 公里，衛星跟著地球一起轉，看起來停在天上，通訊衛星常住在這裡",
      "ESA: geostationary orbit is 35,786 km up; satellites there turn with the Earth and seem to stay still, which suits communications satellites"
    ],
    [
      "https://www.esa.int/Science_Exploration/Space_Science/28_June",
      "ESA：1965 年的晨鳥衛星（Intelsat I）是第一顆商用地球同步通訊衛星，可以傳 240 路電話或一個黑白電視頻道",
      "ESA: Early Bird (Intelsat I), 1965, was the first commercial geostationary communications satellite, carrying 240 voice circuits or one black-and-white TV channel"
    ],
    [
      "https://space.jpl.nasa.gov/msl/QuickLooks/intelsat6QL.html",
      "NASA JPL 太空任務資料庫：Intelsat VI 能同時傳 12 萬通電話和 3 個彩色電視頻道",
      "NASA JPL Mission and Spacecraft Library: Intelsat VI could carry 120,000 telephone calls and 3 colour TV channels at once"
    ],
    [
      "https://www.usgs.gov/landsat-missions/february-11-2013-landsat-5-sets-guinness-world-record",
      "USGS：Landsat 5 在 1984 年 3 月 1 日發射，原本設計用 3 年，工作了快 29 年，傳回超過 250 萬張照片，創下金氏世界紀錄",
      "USGS: Landsat 5 launched on 1 March 1984 with a three-year design life, worked for almost 29 years, sent back more than 2.5 million images and set a Guinness World Record"
    ],
    [
      "https://timeandnavigation.si.edu/satellite-navigation/reliable-global-navigation/first-satellite-navigation-system/transit-satellites",
      "史密森尼國家航空太空博物館：1957 年科學家聽史普尼克的訊號算出它的軌道，反過來就能用衛星找出接收器在哪裡，發展出第一個衛星導航系統",
      "Smithsonian National Air and Space Museum: in 1957 scientists worked out Sputnik’s orbit from its signal, then reversed the idea to locate a receiver, leading to the first satellite navigation system"
    ],
    [
      "https://www.spaceforce.mil/News/Article/2166101/gps-celebrates-25th-year-of-operation/",
      "美國太空軍：1995 年 4 月 27 日宣布 GPS 完全運作，24 顆衛星都在自己的位置上",
      "US Space Force: GPS was declared fully operational on 27 April 1995, with 24 satellites in their assigned slots"
    ],
    [
      "https://archive.gps.gov/systems/gps/modernization/sa/",
      "GPS.gov：2000 年 5 月 1 日宣布關掉「選擇可用性」（故意加給一般使用者的誤差），當天半夜生效",
      "GPS.gov: on 1 May 2000 the US announced the end of Selective Availability, the error deliberately added for civilian users, effective at midnight"
    ],
    [
      "https://en.wikipedia.org/wiki/Navstar_7",
      "維基百科：GPS 衛星 Navstar 7 在 1981 年 12 月 18 日（美國西岸時間）發射失敗，是 Block I 衛星中唯一沒有進入軌道的",
      "Wikipedia: the GPS satellite Navstar 7 was lost in a launch failure on 18 December 1981 (US West Coast time), the only Block I satellite that did not reach orbit"
    ]
  ],
  "podcast": {
    "ep": "EP.80",
    "title": [
      "宇宙偵探找找看：GPS如何從兩萬公里的太空找到你？",
      "Space detectives: how does GPS find you from 20,000 km up?"
    ],
    "url": "https://play.kidsci.app/ep/80/",
    "island": "https://play.kidsci.app/?isle=moon"
  },
  "formula": [
    "GPS 偵探（地圖單位是格：第 1–3 關 1 格 ＝ 10 公尺，第 4 關 1 格 ＝ 50 公尺；衛星的位置是畫面上拉近的，不是真的 2 萬公里）\n光速 c ＝ 299,792 公里／秒；光走 1 微秒 ≈ 300 公尺\n項圈量到的距離 ＝ 到衛星真的距離 ＋ 項圈時鐘的錯 × c − 衛星時鐘的錯 × c ＋ 反射多走的路\n畫在地圖上的圈圈 ＝ 量到的距離 − 你撥的時鐘 × c（＋ 打開相對論修正時，把衛星時鐘快掉的部分補回來）\n顯示的訊號時間 ＝（20,200 公里 ＋ 畫面距離的差）÷ c，大約 0.067 秒（示意）\n第 1 關：3 顆衛星、時鐘準\n第 2 關：4 顆衛星，項圈時鐘快 2.5 微秒（每個圈圈大 750 公尺）\n第 3 關：4 顆衛星，時鐘慢 1.5 微秒；一顆低低的衛星只收到大樓反射的訊號，多走 800 公尺\n第 4 關：5 顆衛星，時鐘快 6 微秒；衛星沒做相對論修正，各在太空 1–3 天，每天快 38 微秒（一天 ≈ 11.4 公里）\n交在一點：至少 3 個圈圈，離同一點都不到 4 格（最小平方法找那一點）\n無人機的探照燈：落點離小狗 30 格以內就找到（第 1–3 關 300 公尺，第 4 關 1.5 公里）\n失敗：找錯地方（找到牛、鴨子……）、天黑（60、75、90、100 秒）\n星星：找到 1 顆；在標準時間內 1 顆（25、35、45、55 秒）；離小狗 10 格以內（正中紅心）1 顆\n\n太空傳聲筒\n同步軌道離地 35,786 公里，地球半徑 6,371 公里\n衛星看得到的範圍（遊戲的簡化）：經度差 76 度以內（大約仰角 5 度以上，沒有算緯度）\n衛星（示意位置）：太平洋上空 180°、印度洋上空 64°E、大西洋上空 30°W；地面站在西班牙\n一段時間 ＝（地面到衛星的直線距離 ＋ 衛星到地面的直線距離）÷ c\n直線距離 ＝ √(R² ＋ r² − 2Rr·cos 緯度·cos 經度差)\n正下方上去再下來最短 2 × 35,786 ÷ 299,792 ≈ 0.24 秒；台灣到東京約 0.26 秒、到倫敦約 0.27 秒、接力到巴西約 0.52 秒",
    "GPS detective (map units: 1 unit = 10 m on levels 1–3 and 50 m on level 4; satellites are drawn much closer than the real 20,000 km)\nSpeed of light c = 299,792 km/s; light travels about 300 m in 1 microsecond\nMeasured distance = true distance to the satellite + collar clock error × c − satellite clock error × c + extra path from a reflection\nCircle drawn on the map = measured distance − your clock setting × c (+ the satellite clock gain added back when the relativity fix is on)\nSignal time shown = (20,200 km + the on-screen difference) ÷ c, about 0.067 s (illustrative)\nLevel 1: 3 satellites, perfect clock\nLevel 2: 4 satellites, collar clock 2.5 µs fast (every circle 750 m too big)\nLevel 3: 4 satellites, clock 1.5 µs slow; one low satellite is only heard by reflection off a building, 800 m extra\nLevel 4: 5 satellites, clock 6 µs fast; satellite clocks not corrected for relativity, each up for 1–3 days, gaining 38 µs a day (≈ 11.4 km a day)\nMeeting at one point: at least 3 circles, all within 4 units of one point (found by least squares)\nDrone searchlight: found if the pin is within 30 units of the puppy (300 m on levels 1–3, 1.5 km on level 4)\nFailing: the wrong spot (a cow, a duck…), or nightfall (60, 75, 90, 100 s)\nStars: 1 for finding her, 1 within the par time (25, 35, 45, 55 s), 1 for a bullseye within 10 units\n\nSpace speaking tube\nGeostationary orbit 35,786 km up; Earth radius 6,371 km\nWhat a satellite can see (game simplification): within 76° of longitude (about 5° above the horizon, latitude ignored)\nSatellites (illustrative positions): over the Pacific 180°, over the Indian Ocean 64°E, over the Atlantic 30°W; a ground station in Spain\nOne hop = (straight-line distance up + straight-line distance down) ÷ c\nStraight-line distance = √(R² + r² − 2Rr·cos latitude·cos longitude difference)\nStraight up and down is at least 2 × 35,786 ÷ 299,792 ≈ 0.24 s; Taiwan to Tokyo about 0.26 s, to London about 0.27 s, relayed to Brazil about 0.52 s"
  ],
  "limit": [
    "這是幫助理解的簡化遊戲。真的 GPS 衛星在大約 20,200 公里高，從地面看都在天上同一邊；遊戲把地圖畫成平的，衛星拉近畫在地圖旁邊，圈圈才看得出是圓的。在平的地圖上，3 個圈圈就能同時找出位置和時鐘的錯；真的世界是立體的，圈圈變成大球，所以要 3 顆衛星找位置、第 4 顆對時間（遊戲第 2 關給 4 顆，是為了跟真的一樣）。真的手機不用「放大鏡」找交點，而是一秒算好幾次方程式，也會用到衛星廣播的軌道資料、電離層修正等等；手機時鐘的誤差也常常比遊戲大得多，但一樣會被算掉。大樓反射的誤差，研究說在高樓很多的地方可能差到好幾百公尺，遊戲用 800 公尺讓它看得出來。相對論：衛星時鐘每天快約 38 微秒（重力 +45、速度 −7），光走 38 微秒約 11 公里；常見的「不修正每天差 10 公里」是粗略的說法，如果所有時鐘都快一樣多，有一部分會被當成接收器的時鐘誤差算掉，遊戲讓每顆衛星在太空的天數不一樣，才會對不上。現在的 GPS 衛星上太空前就把時鐘頻率調慢一點點，地面控制站也會一直送修正資料。NTS-2 先讓時鐘照地面的速度走大約 20 天、量到變快後才打開修正，這是相關文章的說法；量到的數字和預測差不到 1%。地圖上的小鎮、小狗、無人機、時間限制都是遊戲設定。太空傳聲筒：地球和同步軌道的大小比例接近真的，城市只依經度排在地球邊上（沒有畫緯度），三顆通訊衛星和地面站的位置是示意；「看得到」只用經度差 76 度簡化，時間用真的直線距離算，沒算地面網路和機器處理的時間。節目大綱說 GPS 有「24 位」偵探，那是至少要有的數量，現在天上常常有 30 多顆在工作；大綱的「從兩百通到十萬通」，對照的是晨鳥衛星的 240 路電話和 Intelsat VI 的 12 萬通（Intelsat VI 也有資料寫 3 萬 3 千路）。Navstar 7 發射失敗的日期，美國西岸時間是 1981 年 12 月 18 日、世界時是 19 日。",
    "This is a simplified game to build intuition. Real GPS satellites are about 20,200 km up and, seen from the ground, are all on the sky side; the game draws a flat map with the satellites pulled in beside it so the circles visibly curve. On a flat map, 3 circles are enough to find both the position and the clock error; the real world is 3-D, so the circles become giant spheres and you need 3 satellites for the position and a 4th for the time (level 2 uses 4 to match real GPS). A real phone does not hunt for the crossing with a magnifier; it solves equations several times a second, using the orbit data the satellites broadcast, ionosphere corrections and more, and phone clock errors are often much larger than in the game but are solved for in the same way. Studies say reflections in dense city centres can cause errors of several hundred metres; the game uses 800 m so it is easy to see. Relativity: satellite clocks gain about 38 µs a day (+45 from weaker gravity, −7 from speed), and light travels about 11 km in 38 µs. The popular “10 km a day if uncorrected” is a rough figure: if every clock gained the same amount, part of it would be absorbed as receiver clock error, so in the game each satellite has been up for a different number of days. Today’s GPS clocks are set slightly slow before launch, and the ground control segment keeps uploading corrections. That NTS-2 ran at the ground rate for about 20 days before the correction was switched on comes from accounts of the experiment; the measured shift agreed with the prediction to better than 1%. The town, the puppy, the drone and the time limits are game settings. Space speaking tube: the sizes of the Earth and the geostationary orbit are close to true proportions, but cities are placed round the edge by longitude only (latitude is not drawn), and the three satellites and the ground station are illustrative; “can see” is simplified to 76° of longitude. Times use real straight-line distances and leave out ground networks and equipment delays. The episode outline mentions “24” GPS detectives: that is the minimum committed number, and usually more than 30 are working. Its “from two hundred calls to a hundred thousand” matches Early Bird’s 240 circuits and Intelsat VI’s 120,000 calls (some sources give 33,000 circuits for Intelsat VI). Navstar 7 failed on 18 December 1981 US West Coast time, which was 19 December in UTC."
  ]
};
