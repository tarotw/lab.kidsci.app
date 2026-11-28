window.CONFIG={
  "id": "H08",
  "path": "spotid",
  "status": "complete",
  "topic": "animal",
  "icon": "🔎",
  "title": [
    "鯨鯊偵探：牠是誰？游去哪？",
    "Whale shark detective: who is it, and where did it go?"
  ],
  "question": [
    "潛水客從世界各地傳來鯨鯊的照片。把照片轉一轉、對上斑點，認出牠是誰，再把牠出現過的地方連起來，看牠游了多遠！",
    "Divers send whale shark photos from all over the world. Turn each photo to match the spots and find out who it is, then join up the places it has been to see how far it swam!"
  ],
  "extras": [
    "spotid-model.js",
    "spotid.css",
    "spotid.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次鯨鯊研究員：五張潛水客拍的照片，有的轉了方向、有的拍得太近或太遠、有的糊了，用手指轉動照片讓斑點對上資料庫，認出牠是誰；資料庫裡沒有的就是新面孔，幫牠取名字登記。再到地圖上把同一隻鯨鯊被拍到的地方照年份連起來，算出牠游了幾千公里，認識真的游了兩萬公里的鯨鯊安妮。",
    "Be a whale shark researcher. Five photos from divers arrive: some are turned, some were taken too near or too far and one is blurry. Turn each photo with your finger until its spots match the database and you know who it is. A shark that is not in the database is a newcomer to name and register. Then go to the map and join up, year by year, the places where the same shark was photographed, work out the thousands of kilometres it swam and meet Anne, a real whale shark that swam twenty thousand."
  ],
  "keywords": "鯨鯊,斑點辨識,照片辨識,個體辨識,旋轉,放大縮小,相似形,公民科學,洄游,衛星追蹤,安妮,豆腐鯊,whale shark,photo identification,spot pattern,rotation,scaling,similarity,citizen science,migration,satellite tracking,Anne",
  "sources": [
    [
      "https://besjournals.onlinelibrary.wiley.com/doi/full/10.1111/j.1365-2664.2005.01117.x",
      "Arzoumanian 等（2005）：用天文學的演算法比對鯨鯊斑點",
      "Arzoumanian et al. (2005): an astronomical pattern-matching algorithm for whale shark spots"
    ],
    [
      "https://www.sharkbook.ai/photographing.jsp",
      "Sharkbook：怎麼拍鯨鯊的辨識照片",
      "Sharkbook: how to photograph a whale shark for identification"
    ],
    [
      "https://link.springer.com/doi/10.1186/s41200-018-0143-4",
      "Guzman 等（2018）：鯨鯊安妮橫越太平洋，紀錄到最遠的洄游",
      "Guzman et al. (2018): Anne, the longest recorded trans-Pacific migration of a whale shark"
    ],
    [
      "https://www.smithsonianmag.com/smithsonian-institution/what-longest-known-whale-shark-migration-ever-tells-us-about-conservation-180969019/",
      "史密森尼雜誌：最遠的鯨鯊旅行告訴我們什麼",
      "Smithsonian Magazine: what the longest known whale shark migration tells us"
    ]
  ],
  "podcast": {
    "ep": "EP.260",
    "title": [
      "繁星鯊奇遇記：海洋溫柔巨人的超能力與星空密碼",
      "The starry shark: superpowers and star code of the ocean's gentle giant"
    ],
    "url": "https://play.kidsci.app/?isle=ocean",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "照片偵探\n每隻鯨鯊有 17 顆斑點；糊掉的照片少 4 顆小的\n照片 = 資料庫的圖樣轉一個角度，再放大（1.25 倍）、不變或縮小（0.8 倍）\n你把照片轉回去、選對大小之後，一顆白點離某個藍圈的中心夠近（不到圖樣寬度的 4%）就算對上\n對上 85% 以上，而且停住半秒，就算同一隻\n每一隻、每種大小、每個角度都對不到 85%，就是資料庫裡沒有的新面孔\n\n旅行地圖\n兩個地點的距離用地球表面上最短的弧線（大圓距離）計算，地球半徑 6,371 公里\n一趟旅行 = 三段距離加起來，四捨五入到 100 公里\n繞地球一圈 = 40,075 公里",
    "Photo detective\nEach whale shark has 17 spots; a blurry photo is missing 4 small ones\nA photo = the database pattern turned by some angle, then enlarged (×1.25), unchanged or reduced (×0.8)\nAfter you turn it back and choose the right size, a white dot close enough to the centre of a blue ring (under 4% of the pattern width) counts as matched\n85% or more matched, held for half a second, counts as the same shark\nIf no shark, size or angle reaches 85%, it is a newcomer that is not in the database\n\nJourney map\nThe distance between two places is the shortest arc over the Earth's surface (great-circle distance), with an Earth radius of 6,371 km\nA journey = three legs added together, rounded to 100 km\nOnce round the Earth = 40,075 km"
  ],
  "limit": [
    "這是幫助理解的簡化模型。七隻鯨鯊、牠們的名字、斑點、五張照片和三本旅行紀錄都是為了這個實驗編出來的；地點是真的有鯨鯊出沒的地方，「大吉」的路線參考了真實鯨鯊安妮的衛星追蹤紀錄（巴拿馬到馬里亞納海溝附近）。真的辨識不是用手轉照片，而是由電腦把幾十顆斑點組成的許多三角形拿去比對，排出最可能的幾隻，再由研究人員親眼確認；這裡只處理旋轉和等比例放大縮小，沒有處理斜著拍造成的變形，那種照片在真實研究裡也比較容易認錯。地圖是簡化的示意圖，海岸線很粗略；圖上的直線只是把地點連起來，真的鯨鯊會繞著陸地游、也會上下潛水，實際游的路更長（安妮的直線距離大約 13,800 公里，實際軌跡大約 20,142 公里）。",
    "This is a simplified model to build intuition. The seven sharks, their names and spots, the five photos and the three sighting logs were made up for this lab. The places are real whale shark spots, and Lucky's route follows the satellite track of a real whale shark called Anne (Panama to near the Mariana Trench). Real identification is not done by turning a photo by hand: a computer compares many triangles formed from dozens of spots, ranks the most likely sharks and a researcher confirms by eye. This lab only handles turning and uniform resizing, not the distortion of photos taken at a slant, which are easier to get wrong in real research too. The map is a simplified sketch with rough coastlines, and its straight lines only join the places. Real whale sharks swim around land and dive up and down, so their paths are longer (Anne's straight-line distance was about 13,800 km and her actual track about 20,142 km)."
  ]
};
