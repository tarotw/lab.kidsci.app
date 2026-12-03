window.CONFIG={
  "id": "B23",
  "path": "seamonster",
  "status": "complete",
  "topic": "animal",
  "icon": "🦈",
  "title": [
    "史前海洋霸主：滄龍、巨齒鯊、梅爾維爾鯨",
    "Kings of the prehistoric sea: mosasaur, megalodon and Livyatan"
  ],
  "question": [
    "輪流當三隻史前海怪去獵食！滄龍要上去換氣、溫血的巨齒鯊餓得特別快、梅爾維爾鯨在黑暗中用聲納找獵物——牠們的身體就是遊戲規則。誰能撐到最後？",
    "Take turns as three prehistoric sea monsters and go hunting! The mosasaur must come up for air, the warm-bodied megalodon gets hungry extra fast and Livyatan finds prey in the dark with sonar. Their bodies are the rules of the game. Who can last to the end?"
  ],
  "extras": [
    "seamonster-model.js",
    "seamonster.css",
    "seamonster.js"
  ],
  "date": "2026-11-28",
  "description": [
    "用手指帶著史前海怪游泳獵食，五關由簡到難：先當白堊紀的滄龍，用雙排牙咬住滑溜溜的魚和菊石，還要記得浮上海面換氣；再當溫血的巨齒鯊，肚子餓得很快，小魚不夠吃，要從鯨魚的後面、下面偷偷靠近；接著當梅爾維爾鯨，在漆黑的夜裡放聲納找鯨魚，還要和巨齒鯊搶食物；最後一關回到大約 360 萬年前，海水變冷、鯨魚往冷水跑、大白鯊和虎鯨也來搶，看巨齒鯊能不能撐過去。餓昏、沒氣、獵物被搶光都會失敗，隊長會說為什麼；收集六張紀錄卡。第二個玩法當牙齒偵探：刷開沙子挖出牙齒和脊椎化石、認出主人，再比一比誰的牙齒最長、誰的身體最大。",
    "Lead prehistoric sea monsters through the water with your finger across five levels that get harder. First be a Cretaceous mosasaur, gripping slippery fish and ammonites with a double row of teeth and remembering to come up for air. Then be a warm-bodied megalodon that gets hungry fast, where small fish are not enough and you must sneak up on whales from behind and below. Next be Livyatan, sending out sonar to find whales on a pitch-dark night, and racing a megalodon for food. The last level goes back about 3.6 million years: the sea cools, the whales move to the cold water, and great whites and orcas want the food too. Can the megalodon survive? Fainting from hunger, running out of air or losing every whale all end the game, and the Captain explains why. Collect six record cards. In the second game, be a tooth detective: brush away the sand to dig up teeth and a backbone, work out who they belonged to, then compare whose teeth were longest and whose body was biggest."
  ],
  "keywords": "巨齒鯊,梅爾維爾鯨,滄龍,蒼龍,史前海洋,海怪,化石,牙齒化石,軟骨,溫血,翼骨齒,回聲定位,聲納,中新世,上新世,白堊紀,大滅絕,小行星,大白鯊,虎鯨,抹香鯨,megalodon,Otodus megalodon,Livyatan,Livyatan melvillei,mosasaur,Mosasaurus,prehistoric sea,fossil teeth,cartilage,warm-blooded,pterygoid teeth,echolocation,Miocene,Pliocene,Cretaceous,extinction,asteroid,great white shark,orca,sperm whale",
  "sources": [
    [
      "https://newsroom.ucla.edu/releases/megalodon-warm-blooded-extinct-shark",
      "UCLA：牙齒化學證據顯示巨齒鯊的體溫比海水高大約 7°C，要吃很多，可能和牠滅絕有關",
      "UCLA: chemistry in fossil teeth shows megalodon was about 7°C warmer than the water, needed lots of food, and this may be linked to its extinction"
    ],
    [
      "https://news.ucr.edu/articles/2025/03/09/longer-sleeker-super-predator-megalodons-true-form",
      "UC Riverside：2025 年的研究說巨齒鯊比較修長，最長可能大約 24 公尺",
      "UC Riverside: a 2025 study says megalodon was slimmer, and the longest may have reached about 24 metres"
    ],
    [
      "https://www.nationalgeographic.com/science/article/behold-leviathan-the-sperm-whale-that-killed-other-whales",
      "國家地理：在祕魯發現、以《白鯨記》作者命名的梅爾維爾鯨，牙齒大約 30 多公分",
      "National Geographic: Livyatan, found in Peru and named after the author of Moby-Dick, had teeth over 30 cm long"
    ],
    [
      "https://www.nhm.ac.uk/discover/what-is-a-mosasaur.html",
      "倫敦自然史博物館：滄龍是什麼？蜥蜴和蛇的親戚、上顎的第二排牙、尾鰭",
      "Natural History Museum, London: what is a mosasaur? Relatives of lizards and snakes, a second row of teeth on the palate, and a tail fin"
    ]
  ],
  "podcast": {
    "ep": "EP.170",
    "title": [
      "深藍夢魘：重返巨齒鯊的史前戰場",
      "Nightmare in the deep blue: back to the prehistoric battlefield of the megalodon"
    ],
    "url": "https://play.kidsci.app/ep/170/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "史前海洋霸主（遊戲的設定，單位是遊戲格和秒，不是公尺）\n用手指指哪裡，海怪就游過去；按住「衝刺」游得快一倍，但肚子用得更快\n肚子（能量）一直在用：滄龍每秒 1/80、梅爾維爾鯨 1/36、巨齒鯊 1/26（溫血，最快）；肚子空了就餓昏\n冷水裡要保暖：巨齒鯊在冷海那一關，待在冷水每秒多用 1.3 倍\n空氣：滄龍可以憋 20 秒、梅爾維爾鯨 26 秒，游到海面才能換氣；巨齒鯊用鰓呼吸，不用換氣\n吃到一條魚 +10%、菊石或魷魚 +12%、一隻鯨魚 +42%\n滑溜溜的魚和魷魚：咬到時有一半機會溜走；滄龍有上顎的第二排牙（翼骨齒），咬到就不會溜走\n獵物看得到前面和上面；你從牠的後面、或從牠下面 45 格以上的暗水靠近，牠就看不到。被發現後你還在附近，牠會一直逃；第一關的獵物比較不警覺（看得到的距離只有一半）\n夜裡：獵物只有在你身邊很近才看得到；聲納一圈一圈傳出去，碰到獵物會讓牠亮 3.6 秒\n關卡目標：滄龍吃 6 隻；巨齒鯊吃 2 隻鯨魚；梅爾維爾鯨在夜裡吃 2 隻鯨魚；和巨齒鯊搶鯨魚，先吃到 2 隻（被搶走 3 隻就輸）；冷海撐過 25 秒\n星星：越快過關越多顆；冷海那一關看最後肚子還剩多少（40% 以上三顆、20% 以上兩顆）\n\n牙齒偵探\n巨齒鯊的牙齒大多 10–13 公分，最大大約 18 公分；梅爾維爾鯨的牙齒超過 36 公分\n身長是估計的範圍：滄龍（霍夫曼滄龍）大約 12–17 公尺；梅爾維爾鯨大約 13.5–17.5 公尺；巨齒鯊常見的估計是 15–20 公尺，2025 年的研究說最長可能到大約 24 公尺；校車大約 12 公尺（示意）",
    "Kings of the prehistoric sea (game settings, in game units and seconds, not metres)\nPoint with your finger and the monster swims there; hold “Dash” to swim twice as fast, but it uses food faster\nThe belly (energy) is always being used: mosasaur 1/80 a second, Livyatan 1/36, megalodon 1/26 (warm-bodied, the fastest); an empty belly means fainting\nKeeping warm in cold water: on the cold-sea level, the megalodon uses 1.3 times as much while in the cold water\nAir: the mosasaur can hold its breath for 20 seconds and Livyatan for 26, and they must reach the surface to breathe; the megalodon breathes with gills and never needs to\nA fish fills 10% of the belly, an ammonite or squid 12% and a whale 42%\nSlippery fish and squid: each bite has a one-in-two chance of slipping out; the mosasaur's second row of teeth on the roof of its mouth (pterygoid teeth) means nothing slips away\nPrey can see ahead and above; if you come from behind it, or from more than 45 units below in the dark water, it cannot see you. Once spotted, it keeps fleeing while you are close; on the first level prey are less watchful (they see only half as far)\nAt night: prey can only be seen when very close; sonar spreads out in rings, and any prey it touches lights up for 3.6 seconds\nLevel goals: the mosasaur eats 6; the megalodon eats 2 whales; Livyatan eats 2 whales at night; racing the megalodon, eat 2 whales first (lose 3 and you lose); survive 25 seconds in the cold sea\nStars: the faster you clear a level, the more stars; on the cold-sea level it depends on how full the belly is at the end (over 40% three stars, over 20% two)\n\nTooth detective\nMost megalodon teeth are 10–13 cm, the biggest about 18 cm; Livyatan teeth were more than 36 cm\nLengths are estimated ranges: mosasaur (Mosasaurus hoffmannii) about 12–17 m; Livyatan about 13.5–17.5 m; megalodon usually 15–20 m, with a 2025 study suggesting the longest may have reached about 24 m; a school bus is about 12 m (for comparison)"
  ],
  "limit": [
    "這是幫助理解的簡化模型。遊戲裡的速度、肚子、空氣、咬到幾口過關都是遊戲的設定，不是真的數字；只保留每一隻海怪身體帶來的特點：滄龍和鯨魚用肺呼吸、巨齒鯊用鰓；巨齒鯊是「局部溫血」，體溫比海水高大約 7°C，所以要吃很多；滄龍上顎有第二排牙；梅爾維爾鯨的親戚抹香鯨會用回聲定位，科學家推測梅爾維爾鯨可能也會，但還沒有定論。滄龍住在白堊紀（大約 6600 萬年前和恐龍一起消失），從來沒有遇過巨齒鯊和梅爾維爾鯨；梅爾維爾鯨（大約 900 萬到 1300 萬年前，各研究說法不同）和巨齒鯊住在同一個時代的海裡，可是沒有化石證明牠們打過架，「搶鯨魚」那一關是想像的。巨齒鯊的身長只能從牙齒和少數脊椎推算，各研究的估計差很多（大約 15 公尺到 24 公尺都有），所以寫成範圍。巨齒鯊大約 360 萬年前消失，原因可能是好幾個一起：海水變冷、獵物變少或搬家、大白鯊等對手出現，科學家還在研究；「鯨魚往極地跑」是節目裡的說法，遊戲用「鯨魚都在冷水那一邊」表示。遊戲裡的獵物不會反擊，真實的海洋複雜得多。",
    "This is a simplified model to build intuition. The speeds, belly, air and bites needed are game settings, not real figures. The game keeps only what each monster's body means: the mosasaur and whales breathe with lungs and the megalodon with gills; the megalodon was “regionally warm-blooded”, about 7°C warmer than the water, so it needed lots of food; the mosasaur had a second row of teeth on the roof of its mouth; Livyatan's relative the sperm whale uses echolocation, and scientists think Livyatan may have too, but this is not settled. The mosasaur lived in the Cretaceous (it died out with the dinosaurs about 66 million years ago) and never met the megalodon or Livyatan. Livyatan (about 9 to 13 million years ago; studies differ) lived in the same seas and times as the megalodon, but no fossil shows that they ever fought: the “race for whales” level is imagined. Megalodon's length can only be worked out from teeth and a few backbones, and estimates differ a lot (from about 15 to 24 metres), so ranges are used. The megalodon disappeared about 3.6 million years ago, probably for several reasons together: cooling seas, prey becoming scarce or moving, and rivals such as great white sharks. Scientists are still studying it. “Whales moving towards the poles” follows the episode; in the game the whales stay on the cold side. Prey in the game never fight back, and the real ocean was far more complicated."
  ]
};
