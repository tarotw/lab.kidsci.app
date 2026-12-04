window.CONFIG={
  "id": "L15",
  "path": "robocar",
  "status": "complete",
  "topic": "digital",
  "icon": "🚗",
  "title": [
    "當自駕車的大腦",
    "Be the brain of a self-driving car"
  ],
  "question": [
    "晚上、大霧、下大雨，沒有人開的車子要怎麼「看」路？戴上攝影機、雷達、光達三副眼鏡，煞車、換車道、停下來讓行人！再讓紅綠燈和車子講悄悄話，排出一路綠燈的「綠波」。",
    "At night, in thick fog or in heavy rain, how does a car with no driver “see” the road? Put on three pairs of goggles (camera, radar and lidar), then brake, change lanes and stop for people! Then let traffic lights and cars whisper to each other and make a “green wave” of green lights all the way."
  ],
  "extras": [
    "robocar-model.js",
    "robocar.css",
    "robocar.js"
  ],
  "date": "2026-11-28",
  "description": [
    "你是一台自駕車的 AI 大腦！車子自己往前開，你要決定戴哪一副「眼鏡」看路：攝影機看得懂紅綠燈的顏色，卻怕黑、怕霧、怕逆光；雷達不怕霧和雨，量得出距離和速度，卻看不清形狀和顏色；光達用雷射畫出 3D 點點圖，不怕黑，但大雨大霧會變差。晴天、夜晚、大霧、雨天的怪事，到最後的綜合大考，在對的時候煞車、換車道、停讓行人；撞到東西、闖紅燈、被影子騙得亂煞車讓後車撞上來，隊長都會說為什麼。再到綠波大挑戰：點紅綠燈讓車隊一路綠燈、用 V2X 幫救護車趕到醫院，找出「每個燈要晚幾秒變綠」的祕密，收集八張紀錄卡。",
    "You are the AI brain of a self-driving car! The car drives itself; you choose which “goggles” to look through. The camera reads traffic-light colours but struggles in the dark, in fog and against the sun; radar is not bothered by fog or rain and measures distance and speed, but cannot see shapes or colours clearly; lidar draws a 3D picture out of dots with a laser and does not mind the dark, but heavy rain and fog make it worse. From sunshine, night, thick fog and strange things in the rain to the final big test, brake, change lanes and stop for people at the right moments. Crash into something, run a red light or get tricked by a shadow into braking so the car behind bumps into you, and the Captain explains why. Then take the green-wave challenge: tap traffic lights so a convoy gets green all the way, use V2X to help an ambulance reach the hospital, discover how much later each light should turn green, and collect eight record cards."
  ],
  "keywords": "自駕車,自動駕駛,無人車,人工智慧,AI,攝影機,毫米波雷達,雷達,光達,LiDAR,點雲,感測器,感測器融合,感知,預測,規劃,自駕分級,SAE,V2X,車聯網,紅綠燈,綠波,救護車,長尾,幽靈煞車,self-driving car,autonomous vehicle,driverless car,artificial intelligence,camera,radar,millimetre-wave radar,lidar,point cloud,sensor,sensor fusion,perception,prediction,planning,levels of driving automation,V2X,traffic light,green wave,ambulance,long tail,phantom braking",
  "sources": [
    [
      "https://www.nhtsa.gov/sites/nhtsa.gov/files/2022-03/Levels_of_Automation_Static_022822-v4-tag.pdf",
      "美國國家公路交通安全管理局（NHTSA）：自駕分級 0 到 5 級，第 2 級的駕駛人要一直注意、隨時接手",
      "NHTSA: the levels of driving automation from 0 to 5; at Level 2 the driver must stay engaged and ready to take over"
    ],
    [
      "https://www.laserfocusworld.com/blogs/article/14040682/safety-questions-raised-about-1550-nm-lidar",
      "Laser Focus World：905 奈米的雷射會照到視網膜，1550 奈米大多被眼睛前面吸收，可以用比較強的光，但也不是多強都安全",
      "Laser Focus World: 905 nm light can reach the retina, while 1550 nm is mostly absorbed in the front of the eye so stronger pulses are allowed, but it is not safe at any power"
    ],
    [
      "https://arxiv.org/pdf/2112.08936",
      "壞天氣下的自駕車感測器研究回顧（arXiv）：攝影機和光達遇到霧、雨會變差，77 GHz 雷達比較不怕，但看不清形狀",
      "Survey of autonomous-vehicle sensing in adverse weather (arXiv): fog and rain degrade cameras and lidar, 77 GHz radar copes better but shows shapes poorly"
    ],
    [
      "https://ops.fhwa.dot.gov/publications/fhwahop08024/chapter6.htm",
      "美國聯邦公路總署《號誌時制手冊》：讓一串紅綠燈互相配合，車子照設定的速度就能一路綠燈",
      "US Federal Highway Administration, Signal Timing Manual: coordinating a series of traffic lights so cars at the planned speed get green after green"
    ]
  ],
  "podcast": {
    "ep": "C.6",
    "title": [
      "無人車的上帝視角：當人工智慧握住方向盤",
      "A driverless car's view from above: when artificial intelligence takes the wheel"
    ],
    "url": "https://play.kidsci.app/ep/c6/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "當自駕車的大腦（遊戲的設定，單位是公尺和秒，都簡化過）\n平常速度：每秒 14 公尺（大約時速 50 公里）；按住煞車每秒少 7.5；放開後每秒慢慢加 2.4\n換車道大約 0.9 秒\n眼鏡看得多遠（公尺）：\n　攝影機 📷：晴天 100｜晚上 26（會發光的紅綠燈、車燈 100）｜大霧 20（發光的 34）｜下雨 55｜雨夜 22｜逆光 5\n　雷達 📡：任何天氣都看得到 100 公尺內的車子和紅綠燈的柱子；人 60、小朋友 50、三角錐 45、鴨子 20、球 18；看不到影子和塑膠袋；看不到顏色\n　光達 🔦：晴天、晚上 85｜大霧 22｜下雨 40（還會多出很多雨滴的假點點）；看得到形狀，看不到顏色；影子是平的，光達看不到\n會輸的情況：撞到車子或三角錐、離人太近、闖紅燈、沒有理由卻煞車超過 0.6 秒（後車撞上來）、沒有理由停超過 3.5 秒（塞車）\n星星：★ 到終點；★ 每個真正的危險都在 25 公尺外就從眼鏡裡看到（紅綠燈要看到顏色）；★ 停下來時離人或擋路的東西 5 公尺以上\n\n綠波大挑戰（遊戲的設定）\n大馬路上四個紅綠燈在 110、230、300、430 公尺，終點 520 公尺；車子在紅燈前等 5 秒，紅綠燈會照平常的時間自己變綠燈\n車隊：3 台車、每秒 15 公尺、相隔 24 公尺；點一下紅綠燈，大馬路這邊綠燈 6.5 秒\n救護車：每秒 20 公尺；V2X 告訴紅綠燈「還有幾秒到」；點一下綠燈 3.5 秒\n自動綠波：四個燈相距 120 公尺，綠燈 8 秒、一圈 24 秒\n　每個燈要晚的秒數 ＝ 距離 ÷ 車速 ＝ 120 ÷ 12 ＝ 10 秒；車速變成 24，就是 120 ÷ 24 ＝ 5 秒",
    "Be the self-driving car's brain (game settings, in metres and seconds, all simplified)\nNormal speed: 14 metres a second (about 50 km/h); holding the brake takes 7.5 off every second; let go and it speeds up by 2.4 a second\nChanging lanes takes about 0.9 seconds\nHow far each pair of goggles sees (metres):\n　Camera 📷: sunny 100 | night 26 (glowing traffic lights and car lights 100) | thick fog 20 (glowing things 34) | rain 55 | rainy night 22 | sun glare 5\n　Radar 📡: in any weather, cars and traffic-light poles within 100 m; people 60, children 50, cones 45, ducks 20, a ball 18; cannot see shadows or plastic bags; cannot see colour\n　Lidar 🔦: sunny or night 85 | thick fog 22 | rain 40 (plus lots of fake dots from raindrops); sees shapes, not colours; a shadow is flat, so lidar does not see it\nYou lose if you hit a car or cones, get too close to a person, run a red light, brake for more than 0.6 seconds with no reason (the car behind bumps into you) or stop for more than 3.5 seconds with no reason (traffic jam)\nStars: ★ reach the finish; ★ see every real danger through your goggles from more than 25 m away (traffic lights must be seen in colour); ★ stop at least 5 m from people and things in the way\n\nGreen-wave challenge (game settings)\nFour traffic lights on the avenue at 110, 230, 300 and 430 m; the finish is at 520 m; if cars wait 5 seconds at a red light, it turns green on its normal timer\nConvoy: 3 cars at 15 metres a second, 24 m apart; tap a light to give the avenue green for 6.5 seconds\nAmbulance: 20 metres a second; V2X tells each light how many seconds until it arrives; a tap gives 3.5 seconds of green\nAutomatic green wave: four lights 120 m apart, 8 seconds of green in a 24-second cycle\n　Each light should turn green later by distance ÷ speed = 120 ÷ 12 = 10 seconds; at 24 metres a second, 120 ÷ 24 = 5 seconds"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的自駕車會把攝影機、雷達、光達（有的車沒有光達）同時一起用，叫做「感測器融合」，再加上高精度地圖和定位；遊戲讓你一次只戴一副「眼鏡」，是為了看出每一種的長處和短處，不是真的車子這樣開。每種感測器在各種天氣能看多遠，會因為產品、設定和雨霧大小差很多，研究的說法也不一樣（例如 77 GHz 雷達在大雨裡比光達好多少，論文結論不同），遊戲裡的數字都是編的。車用雷達大多用 76–81 GHz（常說 77 GHz）。光達常見的波長有 905 奈米和 1550 奈米：905 奈米的光會照到視網膜，所以要限制強度；1550 奈米大多在眼睛前面就被吸收，可以用比較強的光、看得比較遠，但並不是多強都安全，也都要符合雷射安全標準。光達量距離的方法是「光飛出去再彈回來的時間」：光一秒大約跑 30 萬公里，到 30 公尺外再回來只要大約 0.0000002 秒。自駕分級依美國汽車工程師學會 SAE J3016（NHTSA 也採用）：第 2 級車子能幫忙轉方向盤和控制速度，但駕駛人要一直注意、隨時接手；第 3 到 5 級才是「自動駕駛系統」，第 5 級是在任何地方、任何天氣都不用人。真實的 V2X 會用無線電讓紅綠燈告訴車子「現在是什麼燈、還有幾秒變」，救護車也可以請紅綠燈優先變綠；遊戲把它簡化成點一下就變綠。綠波要車子照設定的速度開才有用，而且通常只顧得到一個方向。「電車難題」（一定會撞的時候要選撞誰）是自駕車常被討論的道德問題，真正的工程重點是盡量讓車子早早看見、早早慢下來，不要走到只能二選一的地步；遊戲沒有放這一題。遊戲不代表任何品牌，小朋友也不要在馬路上試驗：過馬路還是要看左右、走斑馬線。",
    "This is a simplified model to build intuition. Real self-driving cars use cameras, radar and lidar (some have no lidar) all at once, which is called sensor fusion, together with high-definition maps and positioning. The game lets you wear one pair of “goggles” at a time only so you can see each sensor's strengths and weaknesses; real cars do not drive that way. How far each sensor sees in each kind of weather varies a lot between products, settings and how heavy the rain or fog is, and studies disagree (for example on how much better 77 GHz radar is than lidar in heavy rain), so all the numbers in the game are made up. Car radar mostly uses 76–81 GHz (often called 77 GHz). Common lidar wavelengths are 905 nm and 1550 nm: 905 nm light can reach the retina, so its strength is limited; 1550 nm light is mostly absorbed in the front of the eye, so stronger pulses and longer range are possible, but it is not safe at any power and must still meet laser-safety standards. Lidar measures distance by timing how long light takes to fly out and bounce back: light travels about 300,000 km a second, so a trip to something 30 m away and back takes only about 0.0000002 seconds. The levels of driving automation follow SAE J3016 (also used by NHTSA): at Level 2 the car can help steer and control speed but the driver must pay attention all the time and be ready to take over; only Levels 3 to 5 are “automated driving systems”, and Level 5 needs no human anywhere, in any weather. Real V2X uses radio so a traffic light can tell cars which light is on and how many seconds until it changes, and an ambulance can ask lights to turn green first; the game simplifies that to a tap. A green wave only works for cars travelling at the planned speed, and usually only in one direction. The “trolley problem” (choosing whom to hit when a crash cannot be avoided) is a much-discussed ethical question for self-driving cars; the real engineering goal is to see dangers early and slow down early so the car never ends up with only bad choices, and the game leaves it out. The game does not represent any brand, and children should never test cars on a real road: look both ways and use the zebra crossing."
  ]
};
