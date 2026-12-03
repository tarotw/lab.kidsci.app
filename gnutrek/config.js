window.CONFIG={
  "id": "B30",
  "path": "gnutrek",
  "status": "complete",
  "topic": "animal",
  "icon": "🐃",
  "title": [
    "牛羚大遷徙",
    "The great wildebeest trek"
  ],
  "question": [
    "一百多萬頭牛羚跟著雨走，還要渡過滿是鱷魚的馬拉河！你能帶牛羚找到新草、躲開獅子、大家一起衝過河嗎？再看看牠們怎麼當莽原的除草機，擋住野火。",
    "More than a million wildebeest follow the rain and must cross the crocodile-filled Mara River! Can you lead the herd to fresh grass, dodge the lions and charge across together? Then see how they mow the savanna and hold back wildfires."
  ],
  "extras": [
    "gnutrek-model.js",
    "gnutrek.css",
    "gnutrek.js"
  ],
  "date": "2026-11-28",
  "description": [
    "帶領一群牛羚走一趟東非大遷徙：點畫面帶路，跟著遠方的雨和雨的味道找新長出來的草；草叢裡的獅子衝出來時，馬上擠在一起，讓獅子找不到落單的；到了馬拉河，沿著河岸找水淺、流得慢、岸不陡的淺灘，擠好了再大家一起衝過去，因為鱷魚一下子只抓得到幾頭。五關由簡到難，最後一關是從南邊的塞倫蓋提一路走到北邊的大遷徙。再當一年莽原的管理員：帶牛羚把高草吃短，乾季的閃電就燒不起來；點便便派糞金龜埋進土裡，和沒有牛羚的一年比一比，收集六張莽原紀錄卡。",
    "Lead a herd on East Africa's Great Migration. Tap to lead the way and follow distant rain and the smell of rain to freshly grown grass. When a lion bursts out of the tall grass, bunch up so it cannot find a straggler. At the Mara River, walk the bank to find the ford, where the water is shallow and slow and the bank is gentle, then charge across together, because the crocodiles can only grab a few at once. Five levels get harder, ending with the full journey from the southern Serengeti to the north. Then run the savanna for a year: graze the tall grass short so dry-season lightning cannot start a fire, tap the dung to send dung beetles to bury it, compare with a year with no wildebeest and collect six savanna record cards."
  ],
  "keywords": "牛羚,角馬,大遷徙,東非大遷徙,塞倫蓋提,馬賽馬拉,馬拉河,尼羅鱷,獅子,稀釋效應,群體,降雨,莽原,草原,野火,糞金龜,碳,牛瘟,坦尚尼亞,肯亞,wildebeest,gnu,Great Migration,Serengeti,Maasai Mara,Mara River,Nile crocodile,lion,dilution effect,herd,rainfall,savanna,wildfire,dung beetle,carbon,rinderpest,Tanzania,Kenya",
  "sources": [
    [
      "https://www.snexplores.org/article/wildebeest-drownings-feed-river-ecosystem-years",
      "Science News Explores：馬拉河每年大約 6,250 頭牛羚淹死，屍體養活了河",
      "Science News Explores: about 6,250 wildebeest drown in the Mara River each year, and their bodies feed the river"
    ],
    [
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC2740867",
      "Holdo 等人（2009，PLoS Biology）：牛羚變多、野火變少、樹變多，塞倫蓋提可能變成存碳的地方",
      "Holdo et al. (2009, PLoS Biology): more wildebeest, fewer fires and more trees may have turned the Serengeti into a carbon sink"
    ],
    [
      "https://www.worldwildlife.org/stories/why-wildebeest-are-a-climate-hero-of-the-savanna",
      "WWF：為什麼牛羚是莽原的氣候英雄（數量變化、吃草減少野火、便便和土壤碳）",
      "WWF: why wildebeest are a climate hero of the savanna (numbers, grazing and fire, dung and soil carbon)"
    ],
    [
      "https://eco.confex.com/eco/2008/techprogram/P11068.HTM",
      "Holdo、Holt、Fryxell（2008 年美國生態學會）：模型中牛羚要感覺到 40–50 公里外的草才會出現大遷徙",
      "Holdo, Holt and Fryxell (ESA 2008): in their model the migration only appears if wildebeest sense grass more than 40–50 km away"
    ]
  ],
  "podcast": {
    "ep": "EP.252",
    "title": [
      "地表生存黑科技：非洲牛羚的瘋狂大遷徙與氣候守護神傳奇",
      "Survival tech of the plains: the wild Great Migration of Africa's wildebeest and their legend as climate guardians"
    ],
    "url": "https://play.kidsci.app/ep/252/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "大遷徙（遊戲的設定，單位是遊戲格和秒，不是公尺）\n草的高度 0～1：下雨的地方每秒長高 0.5；牛羚站著吃每秒吃掉一格的大約 90%，邊走邊吃只有一半，擠在一起只剩 35%\n體力每秒掉 3%，吃草才補得回來；體力用完就輸。吃到的草 🌿 滿格就過關（有河的關卡要先過河）\n「雨的味道」：離下雨的地方 560 格以內，畫面上會出現味道線；更遠的雨只看得到畫面邊邊的 ⚡\n獅子：牛羚群的邊邊離草叢 150 格以內就衝出來，1.3 秒後撲到。那時候擠得夠緊（0.65 以上）抓不到；有點鬆抓走 1 頭；散開抓走 2 頭。撲完休息 4.5 秒\n過河：要花的時間 = 1.4 秒 + 牛羚數 ×（0.012 + 0.1 ×（1 − 擠的程度））。40 頭擠好大約 1.9 秒，散開大約 5.9 秒\n鱷魚：過河的地方 115 格以內的鱷魚，第 0.8 秒抓第一頭、之後每 1.4 秒一頭，最多吃 3 頭就飽了；牛羚走近河邊時，鱷魚每秒游 30 格過來\n河段：淺灘不會被沖走；深水急流被沖走 20%；陡岸擠倒 12%\n五關：30、40、40、40、50 頭出發，至少要剩 30、36、33、36、44 頭\n\n莽原的除草機（一年 46 秒：雨季 22 秒、乾季 24 秒）\n雨季每塊草地每秒長高 0.055（埋過便便的地長得快一點，每埋一坨 +12%，最多 +60%）；乾季不長\n牛羚群每秒把一塊草地吃矮 0.17，邊吃邊每 1.5 秒拉一坨便便\n第 32 秒和第 39 秒有閃電（雷雨雲提早 6 秒出現）；草比 0.5 高才燒得起來，一塊燒 1.6 秒，再燒到旁邊一樣高的草地\n任務：燒掉的地不超過 2 塊、埋 8 坨便便、和沒有牛羚的一年比一比",
    "The great trek (game settings, in game units and seconds, not metres)\nGrass height 0–1: where it rains, grass grows 0.5 a second; standing still the herd eats about 90% of a patch a second, half that while walking, and only 35% when bunched up\nEnergy drops 3% a second and only eating refills it; if it runs out you lose. Fill the grass meter 🌿 to win (on river levels, cross first)\n“Smell of rain”: within 560 units of rain, scent lines appear; farther rain only shows as ⚡ at the edge of the picture\nLions: when the edge of the herd comes within 150 units of their grass, they charge and strike 1.3 seconds later. Bunched tightly enough (0.65 or more) they catch none; a bit loose, 1; spread out, 2. They then rest 4.5 seconds\nCrossing time = 1.4 s + number of wildebeest × (0.012 + 0.1 × (1 − bunching)). 40 bunched up take about 1.9 s, spread out about 5.9 s\nCrocodiles within 115 units of the crossing take the first one at 0.8 s and then one every 1.4 s, 3 at most before they are full; when the herd nears the river they swim towards it at 30 units a second\nRiver sections: the ford sweeps none away; deep fast water sweeps away 20%; steep banks topple 12%\nFive levels start with 30, 40, 40, 40 and 50 wildebeest and need at least 30, 36, 33, 36 and 44 left\n\nThe savanna lawnmower (a year is 46 seconds: 22 wet, 24 dry)\nIn the wet season each plot grows 0.055 a second (plots with buried dung grow faster: +12% for each pile, up to +60%); no growth in the dry season\nThe herd grazes its plot down by 0.17 a second and drops a dung pile every 1.5 seconds\nLightning strikes at 32 s and 39 s (the storm cloud appears 6 s earlier); grass taller than 0.5 can burn; a plot burns for 1.6 s, then fire spreads to tall grass next door\nMissions: no more than 2 plots burned, bury 8 dung piles, compare with a year with no wildebeest"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的大遷徙有一百多萬頭牛羚，還有斑馬和瞪羚一起走，一年繞一大圈；一頭牛羚一年走的路，不同的算法從大約 800 公里到上千公里都有，這裡不寫死。牛羚靠什麼找到遠方的雨還不確定：「聞得到 50 公里外的雨」查不到可靠的研究，目前比較接近的是一個電腦模型——牛羚要能感覺到 40–50 公里外哪裡的草比較好，才會出現大遷徙；所以遊戲裡的「雨的味道線」只是提示。節目裡「過河存活率 99%」也查不到直接的研究，這裡不寫；可以確定的是馬拉河 2011–2015 年平均每年大約 6,250 頭淹死，淹死多少和河水高低、一次有多少頭一起過、在哪裡過有關。鱷魚抓牛羚的「稀釋效應」和「吃飽效應」是生態學常用的道理，但還沒有研究直接量過馬拉河鱷魚的情形；遊戲裡獅子、鱷魚抓幾頭都是遊戲的設定。真的陡岸常常是因為太多牛羚同時擠下去才出事，遊戲把它簡化成「陡岸比較危險」。牛羚吃草讓野火變少、樹變多的研究（Holdo 等人，2009）也發現後來別的原因（例如人放的火）也有影響；「每多 10 萬頭牛羚，燒掉的面積少大約 10%」是 WWF 的估計，不是精確的數字。糞金龜很快把新鮮便便埋進土裡、讓養分回到土壤是有研究的，但埋進土裡的碳能留多久、對氣候幫多大的忙，科學家還在研究。",
    "This is a simplified model to build intuition. The real migration involves more than a million wildebeest plus zebras and gazelles moving in a great yearly loop; estimates of how far one wildebeest walks in a year range from about 800 to well over 1,000 km depending on how it is measured, so no single number is used. How wildebeest find distant rain is uncertain: we found no reliable study showing they “smell rain 50 km away”. The closest is a computer model in which the migration only appears if wildebeest can sense where grass is better 40–50 km away, so the game’s “smell of rain” lines are only a hint. We also found no direct study for the episode’s “99% survive the crossing”, so it is not used here; what is known is that an average of about 6,250 wildebeest drowned in the Mara River each year from 2011 to 2015, and that the toll depends on river height, how many cross at once and where they cross. The “dilution” and “predator satiation” effects are standard ideas in ecology, but no study has measured them directly for Mara River crocodiles; how many the lions and crocodiles take in the game are game rules. In reality steep banks are often deadly because too many animals crowd down at once; the game simplifies this to “steep banks are more dangerous”. The study linking wildebeest grazing to fewer fires and more trees (Holdo et al., 2009) has been followed by work showing other causes, such as fires set by people, matter too; “every extra 100,000 wildebeest means about 10% less area burned” is a WWF estimate, not a precise figure. There is research showing dung beetles quickly bury fresh dung and return its nutrients to the soil, but how long the buried carbon stays and how much it helps the climate are still being studied."
  ]
};
