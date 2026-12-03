window.CONFIG={
  "id": "L09",
  "path": "cellfactory",
  "status": "complete",
  "topic": "biology",
  "icon": "🏭",
  "title": [
    "細胞工廠大亨",
    "Cell factory tycoon"
  ],
  "question": [
    "你身上幾十兆個細胞，每一個都是奈米工廠！接訂單、照生產線把蛋白質送出去，還要顧好粒線體的電、把垃圾交給溶體回收。肚子餓沒有糖的時候，工廠要怎麼撐下去？",
    "Each of the tens of trillions of cells in your body is a nano-factory! Take orders, send proteins down the production line, keep the mitochondria powered and give rubbish to the lysosome. When you are hungry and no sugar comes in, how can the factory keep going?"
  ],
  "extras": [
    "cellfactory-model.js",
    "cellfactory.css",
    "cellfactory.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一天細胞工廠的老闆，你就是背著貨走路的驅動蛋白：細胞核抄出設計圖，用手指把它依序拖到核糖體、內質網、高基氏體，包成囊泡從細胞膜送出去，做出胰島素、消化酵素、抗體和白蛋白。每一站開工都要用 ATP，電不夠就把葡萄糖餵給粒線體；摺壞的蛋白質和老舊的粒線體要丟給溶體回收。最後一關肚子餓、沒有糖，只能靠細胞自噬回收零件發電撐過去。送錯部門、停電、垃圾堆滿都會失敗，隊長會說原因。再到細胞職業介紹所，替紅血球、神經細胞、上皮細胞、脂肪細胞、肌肉細胞和白血球找到最適合的工作，看形狀怎麼配合工作。",
    "Run a cell factory for a day as the kinesin motor that walks the cargo around. The nucleus copies a blueprint, and you drag it in order to the ribosome, the ER and the Golgi, then ship it out of the membrane in a vesicle, making insulin, digestive enzyme, antibodies and albumin. Every station needs ATP to work, so feed glucose to the mitochondria when power runs low, and give misfolded proteins and worn-out mitochondria to the lysosome. On the last level you are hungry with no sugar, and only autophagy, recycling your own parts into power, gets you through. Wrong deliveries, blackouts and piles of rubbish all make you fail, and the Captain explains why. Then run the cell job fair: find the perfect job for a red blood cell, a nerve cell, an epithelial cell, a fat cell, a muscle cell and a white blood cell, and see how shape fits the job."
  ],
  "keywords": "細胞,細胞工廠,胞器,細胞核,DNA,核糖體,內質網,高基氏體,囊泡,細胞膜,粒線體,ATP,溶體,細胞自噬,大隅良典,驅動蛋白,細胞骨架,胰島素,紅血球,神經細胞,白血球,人體,cell,organelle,nucleus,ribosome,endoplasmic reticulum,Golgi apparatus,vesicle,mitochondria,ATP,lysosome,autophagy,Ohsumi,kinesin,cytoskeleton,insulin,red blood cell,neuron,human body",
  "sources": [
    [
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC10523466",
      "PNAS（2023）：人體細胞的數量——大人約 28～36 兆、10 歲小孩約 17 兆",
      "PNAS (2023): how many cells are in the human body, about 28–36 trillion in adults and 17 trillion in a 10-year-old"
    ],
    [
      "https://wis-wander.weizmann.ac.il/node/11205",
      "以色列魏茨曼科學研究所：身體每天大約換掉 3,300 億個細胞",
      "Weizmann Institute of Science: the body replaces about 330 billion cells every day"
    ],
    [
      "https://ncbi.nlm.nih.gov/books/NBK26892",
      "《細胞分子生物學》（NCBI）：蛋白質從內質網、高基氏體到細胞膜送出去",
      "Molecular Biology of the Cell (NCBI): how proteins travel from the ER and Golgi to the cell surface"
    ],
    [
      "https://nobelprize.org/prizes/medicine/2016/press-release/",
      "諾貝爾獎官網：2016 年大隅良典發現細胞自噬的機制",
      "The Nobel Prize: Yoshinori Ohsumi's 2016 prize for discovering the mechanisms of autophagy"
    ]
  ],
  "podcast": {
    "ep": "SP.54",
    "title": [
      "解密人體微觀宇宙：從36兆細胞大軍到看穿皮膚的透視超能力",
      "Decoding the tiny universe of the body: from an army of 36 trillion cells to the superpower of seeing through skin"
    ],
    "url": "https://play.kidsci.app/ep/s54/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "細胞工廠大亨（遊戲的設定，時間是遊戲秒、電力是遊戲的 ⚡，不是真的數字）\n生產線：細胞核抄設計圖 1.4 秒 → 核糖體做蛋白質 1.8 秒 → 內質網摺好 1.6 秒 → 高基氏體包裝 1.6 秒 → 細胞膜送出去 0.9 秒\n每一站開工用掉 1 ⚡；電池最多 10 ⚡；第 2 關起細胞活著每秒用掉 0.06 ⚡\n粒線體燒一顆葡萄糖：1 秒後補 3 ⚡；葡萄糖 11 秒沒用就飄走\n溶體回收一個垃圾：1.4 秒；第 2、3 關補 1 ⚡，第 4 關（沒有糖）補 2.5 ⚡\n壞掉的粒線體回收後，5 秒長出新的\n失敗：訂單時間用完、電不到 1 ⚡ 連續 6 秒（停電）、地上垃圾 5 個、送錯部門 3 次\n星星：沒送錯而且每張訂單都還剩三成以上時間 3 顆；送錯不超過 1 次 2 顆；其他 1 顆\n\n關卡（訂單幾秒出現／每張訂單可以等幾秒／一開始的電）\n1 胰島素：0、12 秒／40 秒／10 ⚡，粒線體自己發電\n2 電力危機（消化酵素）：0、10、20 秒／50 秒／10 ⚡，每 2.8 秒飄進一顆葡萄糖\n3 垃圾警報（抗體）：0、10、20 秒／55 秒／9 ⚡，葡萄糖每 3 秒、垃圾大約每 6.5 秒\n4 肚子餓了（白蛋白）：0、10、20 秒／52 秒／8 ⚡，沒有葡萄糖、垃圾大約每 5 秒\n\n細胞職業介紹所\n六份工作各有一個條件，只有本領相符的細胞做得到：紅血球擠微血管、神經細胞拉長線、上皮細胞排成牆、脂肪細胞存油、肌肉細胞收縮、白血球吞細菌",
    "Cell factory tycoon (game settings: time in game seconds and power in game ⚡, not real numbers)\nProduction line: nucleus copies the blueprint 1.4 s → ribosome makes the protein 1.8 s → ER folds it 1.6 s → Golgi packs it 1.6 s → membrane ships it 0.9 s\nEach station uses 1 ⚡ to start; the battery holds 10 ⚡; from level 2 just staying alive uses 0.06 ⚡ a second\nA mitochondrion burns one glucose: +3 ⚡ after 1 s; glucose drifts away if unused for 11 s\nThe lysosome recycles one piece of rubbish in 1.4 s: +1 ⚡ on levels 2–3, +2.5 ⚡ on level 4 (no sugar)\nA new mitochondrion grows 5 s after a broken one is recycled\nYou fail if an order runs out of time, power stays below 1 ⚡ for 6 s (blackout), 5 pieces of rubbish pile up, or you make 3 wrong deliveries\nStars: 3 with no wrong deliveries and every order finished with over 30% of its time left; 2 with at most 1 wrong delivery; otherwise 1\n\nLevels (when orders arrive / how long each order waits / starting power)\n1 Insulin: 0 and 12 s / 40 s / 10 ⚡, mitochondria power themselves\n2 Power crisis (digestive enzyme): 0, 10, 20 s / 50 s / 10 ⚡, a glucose drifts in every 2.8 s\n3 Rubbish alert (antibodies): 0, 10, 20 s / 55 s / 9 ⚡, glucose every 3 s, rubbish about every 6.5 s\n4 Hungry (albumin): 0, 10, 20 s / 52 s / 8 ⚡, no glucose, rubbish about every 5 s\n\nCell job fair\nEach of the six jobs has one requirement that only the matching cell meets: red blood cells squeeze through capillaries, nerve cells stretch far, epithelial cells form a wall, fat cells store oil, muscle cells contract and white blood cells swallow germs"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的細胞裡有成千上萬個核糖體、很多個粒線體和溶體，所有工作同時進行，也不是一次只做一個包裹；蛋白質從細胞核的設計圖（DNA）抄成 RNA、在核糖體上做成，很多核糖體就貼在內質網上邊做邊送進去，這裡把它們分成幾站方便玩。真的 ATP 不是電池，「每一站用 1 ⚡」「回收補幾 ⚡」都是遊戲的規則；一顆葡萄糖在細胞裡其實可以做出三十個左右的 ATP。同一個細胞通常只專門做某幾種蛋白質（胰臟細胞做胰島素、漿細胞做抗體、肝細胞做白蛋白），遊戲為了好玩讓同一座工廠換著做。細胞自噬是大隅良典用酵母菌研究出來的，人體的肝臟等器官在飢餓時也會增加自噬，但細胞不能只靠自噬一直撐下去。細胞數量（大人約 28～36 兆、10 歲小孩約 17 兆）和每天換掉的細胞數（約 3,300 億個、每秒約 380 萬個）都是科學家估算出來的，不同研究會有差異；DNA 約 2 公尺、紅血球約活 120 天、最長的神經細胞約 1 公尺，都是教科書常用的大約數字。想聽更多細胞工廠的故事，可以再聽 C.16〈人體內的奈米探險〉。",
    "This is a simplified model to build intuition. A real cell has thousands of ribosomes and many mitochondria and lysosomes, all working at once, and it does not make one parcel at a time. Proteins are copied from the DNA blueprint into RNA and built on ribosomes, many of which sit on the ER and feed the protein straight in; here they are split into stations to make a game. ATP is not a battery, and “1 ⚡ per station” and “+⚡ from recycling” are game rules; one glucose can actually yield around thirty ATP. A real cell usually specialises in a few proteins (pancreas cells make insulin, plasma cells antibodies, liver cells albumin); here one factory switches products for fun. Autophagy was worked out by Yoshinori Ohsumi in yeast; human organs such as the liver also step it up when starved, but a cell cannot survive on autophagy forever. The cell count (about 28–36 trillion in adults, about 17 trillion in a 10-year-old) and the cells replaced each day (about 330 billion, roughly 3.8 million a second) are scientists' estimates that vary between studies. DNA of about 2 metres, red blood cells living about 120 days and the longest nerve cells reaching about 1 metre are approximate textbook figures. The VIP episode C.16, “A nano adventure inside the body”, tells more of the cell factory story."
  ]
};
