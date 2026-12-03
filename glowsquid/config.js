window.CONFIG={
  "id": "B24",
  "path": "glowsquid",
  "status": "complete",
  "topic": "animal",
  "icon": "🦑",
  "title": [
    "深海巨眼大魷魚",
    "Giant eyes in the deep"
  ],
  "question": [
    "漆黑的深海裡，巨烏賊和大王酸漿魷用足球大的眼睛看遠方的光暈、躲開抹香鯨，再用吸盤或鉤爪抓滑溜溜的魚。換你當深海巨怪，再當科學家用電子水母把牠請到鏡頭前！",
    "In the pitch-black deep, giant and colossal squid use football-sized eyes to spot a distant glow and escape sperm whales, then grab slippery fish with suckers or hooks. Be a deep-sea giant, then be a scientist and lure one to the camera with an electronic jellyfish!"
  ],
  "extras": [
    "glowsquid-model.js",
    "glowsquid.css",
    "glowsquid.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一隻巨烏賊在漆黑的深海裡抓魚：只看得到小魚身上一閃一閃的發光點，鋸齒吸盤抓不住正在扭的魚。抹香鯨游過時會攪亮發光的小生物，用足球大的眼睛及早看到遠方的光暈，往牠路線的旁邊游，別被聲納找到。再換成大王酸漿魷：打開眼睛上的發光器當探照燈照亮大魚，會旋轉的鉤爪讓魚扭也逃不掉；可是開燈時遠方很暗的光暈就看不見，要開燈、關燈輪流用；被聲納找到時，等抹香鯨衝進紅圈再噴水閃開。五關由簡到難，失敗時隊長說為什麼、怎麼改。第二個玩法當深海科學家：替美杜莎攝影機選一盞巨烏賊看不到的紅光，用電子水母的「防盜警報」轉圈藍光把巨烏賊引過來，看準時機拍照，完成 2012 年小笠原群島和 2019 年墨西哥灣兩個任務，收集五張真實的紀錄卡。",
    "Be a giant squid hunting in the pitch-black deep: all you can see are the blinking lights on little fish, and your toothed suckers cannot hold a fish that is wriggling. A passing sperm whale stirs up glowing creatures, so use your football-sized eyes to spot the distant glow early and swim aside before its sonar finds you. Then become a colossal squid: switch on the light organs on your eyes as headlights to find big fish, and let your swivelling hooks hold even a wriggling one. But with the lights on you cannot see a faint glow far away, so switch on and off in turn, and if the sonar finds you, wait until the whale reaches the red ring and jet away. Five levels from easy to hard, and after every failure the Captain explains why and how to fix it. In the second game, be a deep-sea scientist: give the Medusa camera a red light the squid cannot see, call the squid in with the electronic jellyfish’s spinning blue “burglar alarm”, time your shots, finish the 2012 Ogasawara and 2019 Gulf of Mexico missions and collect five real record cards."
  ],
  "keywords": "巨烏賊,大王酸漿魷,大王魷魚,魷魚,頭足類,深海,抹香鯨,生物發光,發光器,巨眼,吸盤,鉤爪,聲納,美杜莎攝影機,電子水母,防盜警報,紅光,小笠原群島,墨西哥灣,南冰洋,giant squid,colossal squid,Architeuthis,Mesonychoteuthis,cephalopod,deep sea,sperm whale,bioluminescence,photophore,giant eyes,suckers,hooks,sonar,Medusa camera,e-jelly,burglar alarm,red light",
  "sources": [
    [
      "https://www.scientificamerican.com/blog/observations/giant-eyes-help-colossal-squid-spot-glowing-whales/",
      "Scientific American：巨眼幫大王酸漿魷看見抹香鯨攪亮的發光小生物（2012 年的研究）",
      "Scientific American: giant eyes help colossal squid spot the glow that sperm whales stir up (a 2012 study)"
    ],
    [
      "https://www.tepapa.govt.nz/discover-collections/read-watch-play/science/anatomy-colossal-squid/eyes-colossal-squid",
      "紐西蘭蒂帕帕博物館：大王酸漿魷朝前的眼睛和眼睛上的發光器",
      "Te Papa museum: the colossal squid’s forward-facing eyes and the light organs on them"
    ],
    [
      "https://ocean.si.edu/node/108321",
      "史密森尼學會海洋網站：第一次在深海拍到活巨烏賊的影片",
      "Smithsonian Ocean: the first video of a live giant squid in the deep sea"
    ],
    [
      "https://www.oceanexplorer.noaa.gov/explorations/04deepscope/background/eyeinsea/eyeinsea.html",
      "NOAA 海洋探索：「海中之眼」紅光攝影機和電子水母（模仿水母的防盜警報）",
      "NOAA Ocean Explorer: the “Eye-in-the-Sea” red-light camera and the electronic jellyfish that copies a jellyfish burglar alarm"
    ]
  ],
  "podcast": {
    "ep": "C.12",
    "title": [
      "深海巨怪的追蹤者：大王酸漿魷與巨烏賊的發光大對決！",
      "Trackers of the deep-sea giants: the glowing showdown between the colossal squid and the giant squid!"
    ],
    "url": "https://play.kidsci.app/ep/c12/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "深海巨怪（遊戲的設定，單位是遊戲格和秒，不是公尺）\n魷魚每秒游 100 格；觸手伸得到 88 格；噴水一下每秒 470 格、很快慢下來，之後要等 1.8 秒\n巨烏賊（鋸齒吸盤）：魚每 2.3 秒用力扭 0.8 秒，扭的時候抓會滑掉；大王酸漿魷（旋轉鉤爪）：扭也抓得住\n看得到：身邊 70 格；發光小魚每 2.4 秒亮 1.1 秒，亮的時候遠遠就看得到；開探照燈照得到前面 330 格\n光暈：抹香鯨游過時攪亮的發光小生物。燈關著看得到 560 格外的光暈；開燈時眼睛被照亮，只看得到 175 格內（遊戲的設定）\n抹香鯨每秒游 125 格，聲納只「聽」得到前面 250 格內的魷魚（比巨眼看得到的光暈近）；被找到後每秒 175 格追過來，離 140 格就直直衝（每秒 290 格）\n紅圈（150 格）：抹香鯨進到這裡再噴水就閃得開；太早噴，牠會轉彎追上\n過關：第 1、2、3 關抓 5 條、第 4 關 6 條、第 5 關 8 條，時間 75–100 秒\n\n美杜莎攝影機\n燈：白光會嚇跑巨烏賊、不開燈拍不到、紅光牠看不到但攝影機看得到\n電子水母：只有「轉圈警報」會把巨烏賊叫過來，按住才會閃，放開牠就慢慢退回去\n拍照：牠的頭在畫面中間的框框裡才拍得清楚；2012 任務要在 9 秒內拍 3 張，2019 任務只有 6 秒",
    "Deep-sea giant (game settings, in game units and seconds, not metres)\nThe squid swims 100 units a second and its tentacles reach 88 units; one jet shoots it off at 470 units a second, slows quickly and needs 1.8 seconds to recharge\nGiant squid (toothed suckers): every 2.3 seconds a fish wriggles hard for 0.8 seconds, and grabbing it then makes it slip; colossal squid (swivel hooks): holds even a wriggling fish\nYou can see 70 units around you; little glowing fish light up for 1.1 seconds every 2.4 seconds and can be seen from far away; headlights reach 330 units ahead\nGlow: the glowing creatures a sperm whale stirs up. With lights off you see a glow up to 560 units away; with lights on your eyes are dazzled and you only see one within 175 units (a game setting)\nThe sperm whale swims 125 units a second and its sonar only “hears” a squid within 250 units in front of it (closer than your eyes can see the glow). Once it finds you it chases at 175 and lunges straight at 290 from 140 units away\nRed ring (150 units): jet when the whale is inside it and you dodge; jet too early and it turns and catches you\nTo win: 5 fish on levels 1–3, 6 on level 4 and 8 on level 5, in 75–100 seconds\n\nMedusa camera\nLight: white light scares the squid away, no light films nothing, and red light is invisible to the squid but not to the camera\nElectronic jellyfish: only the “spinning alarm” brings the squid in. It flashes only while you hold it, and when you let go the squid drifts back\nShots: only sharp when the squid’s head is inside the frame in the middle; 3 shots within 9 seconds on the 2012 mission, and only 6 seconds in 2019"
  ],
  "limit": [
    "這是幫助理解的簡化模型。巨眼能及早看到抹香鯨攪亮的光暈，是 2012 年科學家用數學模型推算的（大約 120 公尺外、500 公尺以下的深海），還沒有人在深海裡直接看到這件事；抹香鯨用聲納找魷魚的距離也是估計。遊戲的距離和速度都是設定，不是公尺。大王酸漿魷眼睛上的發光器怎麼用，科學家還不確定（蒂帕帕博物館猜是像車燈照亮獵物，也有說法認為它一直亮著）；「開燈時看不到遠方的暗光」是用「眼睛被亮光照著就看不清暗處」做成的遊戲規則，沒有在大王酸漿魷身上研究過，真的魷魚也不一定能隨意開關。巨烏賊身上沒有像大王酸漿魷那樣的發光器，所以遊戲裡巨烏賊靠小魚自己發的光找食物；觸手末端會閃光的是另一種深海魷魚「章魚魷」，這裡只在說明裡介紹。噴水衝刺和「等紅圈再噴」是遊戲的設定，大型魷魚在深海裡游多快、怎麼逃，資料很少。魚會扭、吸盤會滑掉也是簡化：真的鋸齒吸盤和鉤爪都很會抓，鉤爪會不會自己控制旋轉，科學家也還不知道。大小的數字各家說法不一：巨烏賊雌的連觸手大約 12–13 公尺，眼睛最大約 27 公分；大王酸漿魷眼睛大約 27–30 公分，紐西蘭蒂帕帕博物館的標本長 4.2 公尺、重 495 公斤。紀錄卡的日期依史密森尼學會、NOAA、論文和新聞報導：2004 年 9 月 30 日小笠原群島 900 公尺深的第一張照片；2012 年小笠原群島的第一段野生影片（美杜莎在大約 700 公尺深，潛水艇在大約 630 公尺深，2013 年 1 月公開）；2019 年 6 月 19 日墨西哥灣 759 公尺深；2025 年南三明治群島附近第一次拍到活的大王酸漿魷（大約 30 公分的小寶寶）；1925 年從抹香鯨胃裡的觸腕描述大王酸漿魷。電子水母是一圈 16 顆藍色 LED；模仿的「防盜警報」主要是深海水母（例如紅水母 Atolla）的轉圈藍光，用來吸引更大的掠食者，這也是科學家的假說。",
    "This is a simplified model to build intuition. That giant eyes can spot the glow stirred up by a sperm whale early comes from a 2012 mathematical model (about 120 m away, deeper than 500 m); nobody has yet watched it happen in the deep, and how far a sperm whale’s sonar can find a squid is also an estimate. Distances and speeds in the game are settings, not metres. Scientists are not yet sure how the colossal squid uses the light organs on its eyes (Te Papa suggests they light up prey like headlights, and another account says they glow all the time). “With lights on you cannot see a faint glow far away” is a game rule built on the idea that eyes in bright light see poorly in the dark; it has not been studied in colossal squid, and a real squid may not be able to switch its light on and off at will. Giant squid do not have light organs like the colossal squid’s, so in the game the giant squid finds food by the fish’s own light. The squid that flashes the light organs on its arm tips is a different deep-sea squid, the octopus squid, and it appears only in the notes. The jet dash and “jet at the red ring” are game rules; very little is known about how fast large squid swim or how they escape in the deep. Fish wriggling free from suckers is a simplification too: real toothed suckers and hooks grip very well, and scientists do not yet know whether the hooks swivel under the squid’s control. Size figures vary between sources: female giant squid are about 12–13 m including tentacles with eyes up to about 27 cm; colossal squid eyes are about 27–30 cm, and the Te Papa specimen in New Zealand is 4.2 m long and weighs 495 kg. Record-card dates follow the Smithsonian, NOAA, papers and news reports: the first photos on 30 September 2004, 900 m deep off the Ogasawara Islands; the first wild video in 2012 off the Ogasawara Islands (Medusa at about 700 m and a submersible at about 630 m, released in January 2013); 19 June 2019, 759 m deep in the Gulf of Mexico; in 2025 the first living colossal squid filmed near the South Sandwich Islands (a baby about 30 cm long); and in 1925 the colossal squid was described from arms found in a sperm whale’s stomach. The electronic jellyfish is a ring of 16 blue LEDs; the “burglar alarm” it copies is mainly the spinning blue display of deep-sea jellyfish such as Atolla, thought to attract bigger predators, which is itself a scientific hypothesis."
  ]
};
