window.CONFIG={
  "id": "I11",
  "path": "zapstorm",
  "status": "complete",
  "topic": "physics",
  "icon": "⚡",
  "title": [
    "靜電英雄：氣球和閃電",
    "Static heroes: balloons and lightning"
  ],
  "question": [
    "用頭髮摩擦氣球，它就能吸起紙片、讓水流轉彎、把另一顆氣球推開！電荷要剛剛好：太少吸不動，太多會「啪」一聲跳火花。雲裡的電越積越多就變成閃電，你能用避雷針保護小鎮嗎？",
    "Rub a balloon on your hair and it can lift paper, bend water and push another balloon away! The charge must be just right: too little and nothing moves, too much and it goes “snap” with a spark. When charge builds up in a cloud it becomes lightning. Can you protect the town with lightning rods?"
  ],
  "extras": [
    "zapstorm-model.js",
    "zapstorm.css",
    "zapstorm.js"
  ],
  "date": "2026-11-28",
  "description": [
    "兩個小遊戲。靜電氣球：用手指拖著氣球在頭髮上來回摩擦，電子跑到氣球上，再去吸紙片、讓水流彎進花盆、用同性相斥把另一顆氣球推去敲鈴鐺，最後像古希臘人一樣用摩擦過的琥珀搬稻草。電荷不夠會來不及，摩擦太多或帶太多電靠近金屬就會「啪」地跳火花失敗，每次隊長都會說原因。雷雨守護者：雲裡的冰晶和霰碰撞分出正負電，電越積越多就打閃電；看雲飄到哪裡，點屋頂裝上避雷針，讓閃電打在避雷針上順著電線跑進地下，最後一關回到 1752 年富蘭克林的費城。過關拿星星，收集五張真實的靜電紀錄卡。",
    "Two mini games. Static balloon: drag the balloon back and forth over the hair so electrons jump onto it, then lift paper bits, bend a stream of water into a flower pot, push another balloon to ring a bell with like charges repelling, and finally carry straw with rubbed amber like the ancient Greeks. Too little charge and you run out of time; rub too much, or carry too much charge near metal, and it goes “snap” with a spark, and the Captain explains why. Storm guardian: ice crystals and soft hail collide in the cloud and separate the charge until lightning strikes. Watch where the cloud drifts, tap roofs to put up lightning rods, and let the bolts run down the wire into the ground, ending in Franklin’s Philadelphia in 1752. Earn stars and collect five real electricity record cards."
  ],
  "keywords": "靜電,摩擦起電,電子,正電,負電,同性相斥,異性相吸,氣球,水流轉彎,琥珀,閃電,雷雨雲,冰晶,霰,避雷針,富蘭克林,風箏實驗,雷聲,雷雨安全,static electricity,triboelectric,electron,positive charge,negative charge,like charges repel,opposites attract,balloon,bend water,amber,lightning,thundercloud,ice crystals,graupel,lightning rod,Benjamin Franklin,kite experiment,thunder,lightning safety",
  "sources": [
    [
      "https://www.scientificamerican.com/article/static-electricity-bring-science-home/",
      "Scientific American：用頭髮摩擦氣球，電子跑到氣球上，帶電的氣球能讓水流轉彎",
      "Scientific American: rubbing a balloon on hair moves electrons onto it, and the charged balloon bends a stream of water"
    ],
    [
      "https://www.weather.gov/safety/lightning-science-electrification",
      "美國國家氣象局：雷雨雲裡冰晶和霰碰撞，冰晶帶正電到雲頂、雲的中下層帶負電",
      "US National Weather Service: ice crystals and graupel collide in a thundercloud, leaving the top positive and the middle and lower cloud negative"
    ],
    [
      "https://weather.gov/safety/lightning-temperature",
      "美國國家氣象局：閃電能把空氣加熱到大約華氏 50,000 度，大約是太陽表面的 5 倍",
      "US National Weather Service: lightning can heat the air to about 50,000 °F, roughly five times hotter than the surface of the Sun"
    ],
    [
      "https://www.fi.edu/en/benjamin-franklin/kite-key-experiment",
      "富蘭克林研究所：富蘭克林的風箏實驗（1752 年）和避雷針，風箏並沒有被閃電直接打中",
      "The Franklin Institute: Franklin’s kite experiment (1752) and the lightning rod; the kite was not struck directly by lightning"
    ]
  ],
  "podcast": {
    "ep": "EP.90",
    "title": [
      "靜電英雄與閃電：大自然的電力派對",
      "Static heroes and lightning: nature’s electric party"
    ],
    "url": "https://play.kidsci.app/ep/90/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "靜電氣球（遊戲的設定，電荷用 0–100 的遊戲單位，不是庫侖）\n摩擦：氣球在頭髮上每移動 1 格，電荷 +0.05（琥珀在貓毛上 +0.034，比較難帶電）\n漏電：每秒漏掉目前電荷的 3%（浴室 9%、琥珀那關 15%）\n電荷表的綠色從 25 開始（琥珀那關 28）\n吸得起來：電荷到綠色，而且東西在吸力範圍裡；紙片的吸力範圍 = 46 格 × √(電荷 ÷ 25)，稻草 = 40 格 × √(電荷 ÷ 28)，電荷越多吸得越遠\n稻草：電荷掉到 18 以下就吸不住、飄下來\n跳火花：電荷超過 60，靠近金屬就會跳火花；火花能跳過的空氣 =（電荷 − 60）× 2.6 格；電荷到 100 會直接電到手\n水流：每一小段水被氣球吸過去的力量 ∝ 電荷 ÷（距離² + 60²）；碰到水，電荷歸零\n同性相斥：掛著的氣球被推開的力量 ∝ 兩顆氣球的電荷相乘 ÷ 距離²\n星星：剩下的時間 ≥ 45% 三顆、≥ 20% 兩顆，過關一顆\n\n雷雨守護者（遊戲的設定）\n雲的電每秒積 11–19%，到 72% 開始有向下探路的「先導」，到 100% 打一道閃電\n閃電打在雲底下左右 190 格以內「最高、最近」的東西：分數 = 高度 − 0.55 × 離雲中心的距離，分數最高的被打\n避雷針比屋頂高 44 格；打在避雷針上＝安全，打在沒有避雷針的房子＝著火（失敗），打在樹或空地不算失敗\n星星：每道閃電都打在避雷針上三顆，一半以上兩顆，過關一顆",
    "Static balloon (game settings; charge is in game units from 0 to 100, not coulombs)\nRubbing: each unit the balloon moves on the hair adds 0.05 charge (amber on cat fur adds 0.034, so it is harder to charge)\nLeaking: 3% of the charge leaks away each second (9% in the bathroom, 15% on the amber level)\nThe green part of the meter starts at 25 (28 on the amber level)\nLifting: the charge must be green and the object inside the pull range; for paper the range = 46 units × √(charge ÷ 25), for straw 40 units × √(charge ÷ 28), so more charge reaches further\nStraw: below 18 the amber cannot hold it and it floats down\nSparks: above 60, getting near metal makes a spark; the spark can jump (charge − 60) × 2.6 units of air; at 100 it shocks your hand\nWater: the pull on each bit of the stream ∝ charge ÷ (distance² + 60²); touching the water resets the charge to 0\nLike charges repel: the push on the hanging balloon ∝ the two charges multiplied ÷ distance²\nStars: 3 with at least 45% of the time left, 2 with at least 20%, 1 for clearing the level\n\nStorm guardian (game settings)\nThe cloud charges 11–19% a second; at 72% a “leader” starts creeping down, and at 100% a bolt strikes\nThe bolt hits the “tallest, closest” thing within 190 units of the cloud’s centre: score = height − 0.55 × distance from the centre, highest score is hit\nA lightning rod stands 44 units above the roof; a hit on a rod is safe, a hit on a house with no rod sets it on fire (fail), a hit on a tree or the field is not a fail\nStars: 3 if every bolt hits a rod, 2 if at least half do, 1 for clearing the level"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的靜電由材料、濕度、形狀決定，電荷、吸力和火花的數字都是遊戲設定；摩擦過的氣球很少真的跳出看得見的火花，可是冬天摸門把被「電」一下，就是同一種跳過空氣的放電。帶電的氣球吸紙片、讓水流轉彎，是因為紙和水裡的電荷重新排列（水分子會轉向），它們本身不帶電；遊戲畫成被吸過去。同性相斥那關，掛著的氣球是事先摩擦過、帶負電的。古希臘人知道琥珀摩擦後會吸稻草和乾葉子，傳統上說是泰利斯發現的，但沒有他自己留下的紀錄；遊戲裡用貓毛摩擦是好玩的設定。\n雷雨雲裡冰晶和霰碰撞的帶電方式會隨溫度和水量改變，「上正下負」是最常見的情形；閃電也不一定打最高的東西，只是在同一個範圍裡比較容易打高的東西，遊戲用「高度 − 距離」的分數簡化。避雷針不是把閃電「吸過來」，而是讓它有一條安全的路跑進地下。富蘭克林風箏實驗的日期（1752 年 6 月）是後來的人寫的，有些歷史學家懷疑細節；他在 1752 年 9 月在自己家裝了接地的鐵棒和兩個鈴鐺；1753 年俄國科學家利赫曼做類似的實驗時被電死。閃電溫度依美國國家氣象局：大約華氏 50,000 度（約攝氏 27,700 度），大約是太陽表面的 5 倍。雷雨天不要放風箏、不要躲在大樹下，聽到打雷就進室內。",
    "This is a simplified model to build intuition. Real static depends on the materials, humidity and shape, and the numbers for charge, pull and sparks are game settings. A rubbed balloon rarely makes a visible spark, but the zap from a doorknob in winter is the same kind of discharge across the air. A charged balloon lifts paper and bends water because the charges inside them rearrange (water molecules turn around); they have no overall charge themselves, but the game shows them being pulled. On the repel level the hanging balloon has already been rubbed and is negative. The ancient Greeks knew that rubbed amber picks up straw and dry leaves; tradition credits Thales, but no writing of his survives. Rubbing amber on a cat is just for fun.\nHow ice crystals and graupel charge inside a storm changes with temperature and water content; “positive on top, negative below” is the most common case. Lightning does not always hit the tallest thing, but tall things in an area are hit more often; the game simplifies this with a “height minus distance” score. A lightning rod does not “attract” lightning; it gives it a safe path into the ground. The date of Franklin’s kite experiment (June 1752) comes from later accounts and some historians doubt the details; in September 1752 he put a grounded iron rod with two bells on his own house, and in 1753 the scientist Georg Richmann was killed in Russia during a similar experiment. The lightning temperature follows the US National Weather Service: about 50,000 °F (about 27,700 °C), roughly five times the surface of the Sun. Never fly a kite or shelter under a tree in a thunderstorm; when thunder roars, go indoors."
  ]
};
