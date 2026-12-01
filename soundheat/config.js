window.CONFIG={
  "id": "I15",
  "path": "soundheat",
  "status": "complete",
  "topic": "physics",
  "icon": "🎵",
  "title": [
    "聲音和熱的小精靈",
    "The sprites of sound and heat"
  ],
  "question": [
    "空氣裡的小精靈推推擠擠，把聲音一路傳進耳朵；東西變熱，就是裡面的小精靈跳得更快！用手指搖動喇叭叫醒小熊、震碎冰杯、數秒算雷有多遠，再當熱的魔法師，用手心融化金屬。",
    "Sprites in the air push and squeeze to pass sound all the way to your ear, and when something heats up, the sprites inside it dance faster! Shake a speaker with your finger to wake a bear, shatter an ice cup and count how far away the thunder is, then become a heat wizard and melt a metal in your hand."
  ],
  "extras": [
    "soundheat-model.js",
    "soundheat.css",
    "soundheat.js"
  ],
  "date": "2026-11-28",
  "description": [
    "用手指左右拖動喇叭，讓空氣小精靈一個推一個，把聲音接力送到另一頭的耳朵：搖得大力聲音大、太大聲小熊會摀住耳朵；搖得快音就高，對上小冰杯的音高才震得碎，搖太慢會震破奶奶的花瓶。再讓空氣、水、木頭和真空四條跑道比賽，看誰先到；最後一關看閃電、數秒、算雷有多遠，打雷時要記得進屋。第二個玩法當熱的魔法師：用手心融化冰淇淋和金屬鎵、壓打氣筒讓空氣變熱、按噴霧罐讓它變冷，再去死亡谷、南極和絕對零度探險，收集聲音和溫度紀錄卡。",
    "Drag the speaker left and right with your finger so the air sprites push one another and relay the sound to the ear at the far end. Shake it hard and the sound is loud, too loud and the bear covers its ears; shake it fast and the pitch goes up, and only the ice cup's note will shatter it, while shaking too slowly breaks Grandma's vase. Then race four lanes of air, water, wood and empty space to see which arrives first, and on the last level watch for lightning, count the seconds and work out how far away the thunder is, remembering to go indoors. In the second game you are a heat wizard: melt ice cream and the metal gallium in your hand, pump a bicycle pump to heat the air, press a spray can to make it cold, then travel to Death Valley, Antarctica and absolute zero, collecting sound and temperature record cards."
  ],
  "keywords": "聲音,振動,疏密波,縱波,振幅,頻率,音高,大小聲,聲速,真空,打雷,閃電,數秒,熱,溫度,分子運動,融化,鎵,打氣筒,壓縮,膨脹,噴霧罐,絕對零度,死亡谷,南極,sound,vibration,compression wave,amplitude,frequency,pitch,loudness,speed of sound,vacuum,thunder,lightning,heat,temperature,molecules,melting,gallium,bicycle pump,compression,expansion,aerosol can,absolute zero,Death Valley,Antarctica",
  "sources": [
    [
      "https://hyperphysics.gsu.edu/hbase/Sound/souspe2.html",
      "HyperPhysics（喬治亞州立大學）：聲音在空氣中每秒大約 343 公尺、水裡大約 1,480 公尺、鋼裡大約 5,960 公尺",
      "HyperPhysics (Georgia State University): sound travels about 343 m/s in air, about 1,480 m/s in water and about 5,960 m/s in steel"
    ],
    [
      "https://www.nssl.noaa.gov/education/svrwx101/lightning/",
      "美國國家強風暴實驗室（NOAA）：數閃電到雷聲的秒數，除以 3 就是大約幾公里",
      "NOAA National Severe Storms Laboratory: count the seconds from the flash to the thunder and divide by 3 to get roughly how many kilometres away"
    ],
    [
      "https://edu.rsc.org/elements/gallium/2020009.article",
      "英國皇家化學學會：鎵在 29.76°C 就會融化，比手心的溫度還低",
      "Royal Society of Chemistry: gallium melts at 29.76°C, cooler than the palm of your hand"
    ],
    [
      "https://wmo.int/asu-map?map=Temp_001",
      "世界氣象組織極值紀錄：地球最高氣溫 56.7°C（1913 年 7 月 10 日，美國死亡谷）",
      "World Meteorological Organization records: Earth's highest temperature, 56.7°C (10 July 1913, Death Valley, USA)"
    ]
  ],
  "podcast": {
    "ep": "EP.85",
    "title": [
      "聲音小精靈的接力賽：推進擠擠的振動遊戲！",
      "The sound sprites' relay race: a pushing and squeezing vibration game!"
    ],
    "url": "https://play.kidsci.app/ep/85/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "聲音小精靈接力賽（遊戲的設定，距離是遊戲格）\n喇叭到耳朵 470 格。速度：空氣每秒 240 格（大約 2 秒到）；水是空氣的 4.3 倍（大約 0.46 秒）；木頭是 12 倍（大約 0.16 秒）；真空沒有小精靈，永遠到不了\n（真的聲速：空氣每秒大約 343 公尺、水大約 1,480 公尺、木頭順著紋路大約 3,300–5,000 公尺）\n振幅＝手指左右拖的一半距離（拖 70 個螢幕點算 1）；頻率＝每秒推幾次\n大小聲：振幅 0.22 以下聽不清楚；0.8 以上、超過 0.3 秒就「太大聲」\n高低音：每秒推 0.6–1.9 次是低音（大花瓶喜歡）；3 次以上是高音（小冰杯喜歡）\n聽得到的音高（赫茲）＝ 140 × 2^((每秒推幾次 − 1) ÷ 1.5)，在 110–1,400 之間\n第 1 關：剛好的大小聲累積 2.5 秒就叫醒小熊，20 秒內要完成\n第 2 關：高音累積 1.6 秒震碎冰杯；低音累積 2.4 秒會震破花瓶；25 秒內要完成\n星星：第 1 關 8 秒內 3 顆、13 秒內 2 顆；第 2 關 9 秒、15 秒；第 3、4 關看試了幾次\n第 4 關：雷聲每 3 秒走 1 公里；距離（公里）＝ 秒數 ÷ 3\n\n熱的魔法師（溫度是攝氏度）\n小精靈的平均速度和「絕對溫度」的平方根成正比：速度 ∝ √(溫度 + 273.15)\n手心 37°C；冰淇淋在遊戲裡 0°C 開始融化；鎵 29.76°C 融化\n打氣筒：空氣被壓成原來的 v 倍時，溫度（絕對溫度）× (1/v)^0.4；每壓一下，筒子變熱 2.2°C（遊戲設定）\n噴霧罐：按住每秒變冷 4°C，最冷 −20°C；−5°C 以下結霜（遊戲設定）\n死亡谷 56.7°C、南極 −89.2°C、絕對零度 −273.15°C（越接近越難降，永遠到不了）",
    "Sound sprites' relay race (game settings, distances in game units)\nSpeaker to ear: 470 units. Speeds: air 240 units a second (about 2 s); water 4.3 times faster (about 0.46 s); wood 12 times (about 0.16 s); empty space has no sprites, so the sound never arrives\n(Real speeds of sound: about 343 m/s in air, about 1,480 m/s in water and about 3,300–5,000 m/s along the grain of wood)\nAmplitude = half of how far your finger drags left and right (70 screen points counts as 1); frequency = pushes per second\nLoudness: below 0.22 it is too soft to hear clearly; above 0.8 for more than 0.3 s it is “too loud”\nPitch: 0.6–1.9 pushes a second is low (the big vase's note); 3 or more is high (the small ice cup's note)\nAudible pitch (Hz) = 140 × 2^((pushes per second − 1) ÷ 1.5), between 110 and 1,400\nLevel 1: 2.5 s of just-right loudness wakes the bear, within 20 s\nLevel 2: 1.6 s of high notes shatters the ice cup; 2.4 s of low notes breaks the vase; within 25 s\nStars: level 1, 3 stars within 8 s, 2 within 13 s; level 2, 9 s and 15 s; levels 3 and 4 count tries\nLevel 4: thunder travels 1 km every 3 s; distance (km) = seconds ÷ 3\n\nHeat wizard (temperatures in °C)\nThe sprites' average speed is proportional to the square root of the absolute temperature: speed ∝ √(temperature + 273.15)\nPalm 37°C; in the game ice cream starts to melt at 0°C; gallium melts at 29.76°C\nPump: when air is squeezed to v of its volume, its absolute temperature × (1/v)^0.4; each push warms the pump by 2.2°C (game setting)\nSpray can: holding the nozzle cools it 4°C a second, down to −20°C; frost below −5°C (game setting)\nDeath Valley 56.7°C, Antarctica −89.2°C, absolute zero −273.15°C (the closer you get, the harder it is to cool further; you can never reach it)"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的聲音每秒振動幾十到幾千次，手指搖不了那麼快，所以遊戲把手指的慢慢搖「變成」聽得到的音高，速度也放慢很多；畫面上的小精靈代表空氣、水或木頭裡的分子，真的分子小到看不見、數量多到數不完，也不會排得這麼整齊。聲音走路的速度和溫度、材料有關，木頭還要看紋路的方向，這裡只取大約的比例。真空裡沒有東西可以推，所以聲音傳不過去。數秒除以 3 是大約的算法，真正的速度會隨氣溫改變；聽得到雷聲就表示閃電夠近、可能打到你，要馬上進到屋子裡（不要躲在大樹下）。熱的部分：冰淇淋開始融化的溫度看配方，遊戲設成 0°C；打氣筒變熱，一部分是壓縮空氣、一部分是活塞摩擦，遊戲只算壓縮；噴霧罐變冷，很大一部分是罐子裡的液體變成氣體時把熱帶走，遊戲只說成「氣體膨脹變冷」。南極 −89.2°C 是 1983 年 7 月 21 日在東方站量到的世界最低氣溫（同樣是世界氣象組織的紀錄），死亡谷 56.7°C 是 1913 年量到的世界氣象組織紀錄（有專家懷疑這個數字，但目前還是官方紀錄）。在絕對零度，小精靈也不會完全停住（量子力學說還會一點點抖動），而且永遠到不了，科學家只能非常接近。很大的聲音會傷害耳朵，不要對著別人的耳朵大叫；噴霧罐不要對著人噴、不要靠近火；鎵要有大人陪著玩，玩完要洗手。",
    "This is a simplified model to build intuition. Real sounds vibrate tens to thousands of times a second, far faster than a finger can shake, so the game turns your slow shaking into an audible pitch and slows the sound down a lot. The sprites stand for the molecules in air, water or wood; real molecules are far too small to see, far too many to count and not lined up so neatly. How fast sound travels depends on temperature and material, and in wood on the direction of the grain, so only rough ratios are used. Empty space has nothing to push, so sound cannot cross it. Dividing the seconds by 3 is an approximation, because the real speed changes with air temperature; if you can hear thunder, the lightning is close enough to strike you, so go indoors straight away (not under a tree). On heat: the temperature at which ice cream starts to melt depends on the recipe, so the game uses 0°C; a bicycle pump warms up partly from squeezing the air and partly from the piston's friction, but the game counts only the squeezing; a spray can cools mostly because the liquid inside turns into gas and carries heat away, which the game simplifies to “expanding gas gets cold”. Antarctica's −89.2°C, the lowest temperature on record, was measured at Vostok on 21 July 1983 (also a World Meteorological Organization record), and Death Valley's 56.7°C, measured in 1913, is the World Meteorological Organization record (some experts doubt it, but it is still the official record). At absolute zero the sprites still would not be perfectly still (quantum physics says they keep a tiny jiggle), and it can never be reached; scientists can only get extremely close. Very loud sounds can damage your hearing, so never shout into someone's ear; never spray a can at people or near a flame; play with gallium only with a grown-up and wash your hands afterwards."
  ]
};
