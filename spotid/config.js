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
    "潛下水，在鯨鯊游走前拍下牠左邊鰓後面的「身分證」斑點，轉一轉對上資料庫，認出牠是誰；再把牠出現過的地方連起來，看牠游了多遠！",
    "Dive in and snap the “ID card” spots behind a whale shark's left gills before it swims away, turn the photo to match the database and find out who it is. Then join up the places it has been to see how far it swam!"
  ],
  "extras": [
    "spotid-model.js",
    "spotid.css",
    "spotid.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次水下攝影偵探：鯨鯊從身邊游過，按住畫面移動取景框，對準牠左邊、鰓的後面、胸鰭上方的「身分證區域」，框框變綠就放開拍下來。太遠會糊、拍到尾巴或右邊不算、會被別人的氣泡擋住，混濁的水裡要等牠游近；拍到清楚的照片，就要在氧氣用完前把照片轉一轉、對上電腦挑出的三隻候選，認出牠是誰，資料庫裡沒有的就是新面孔。四關從一隻鯨鯊、一大群、混水到真實事件「安妮出發的那一天」，看照片清楚度、比對速度和剩下的氧氣拿三顆星，收集五張真實紀錄卡。再到地圖上把同一隻鯨鯊被拍到的地方照年份連起來，算出牠游了幾千公里。",
    "Be an underwater photo detective. Whale sharks swim past: hold the screen to move the viewfinder onto the “ID patch” on the left side, behind the gills and above the fin, and let go to take the photo when the frame turns green. Too far is blurry, a tail or the right side does not count, other divers' bubbles get in the way and in murky water you must wait for the shark to come close. With a sharp photo, turn it until it matches one of the computer's three suggestions before your air runs out, or register a newcomer. Four levels go from one shark to a crowd, murky water and the true story of the day Anne set off, with three stars for sharp photos, quick matching and air to spare, and five real record cards to collect. Then join up, year by year, the places where the same shark was photographed and work out the thousands of kilometres it swam."
  ],
  "keywords": "鯨鯊,斑點辨識,照片辨識,個體辨識,水下攝影,身分證區域,左邊,鰓,胸鰭,旋轉,相似形,三角形,天文學,公民科學,潛水守則,洄游,衛星追蹤,安妮,豆腐鯊,whale shark,photo identification,spot pattern,underwater photography,reference area,left side,rotation,similarity,triangle,astronomy,citizen science,code of conduct,migration,satellite tracking,Anne",
  "sources": [
    [
      "https://ntrs.nasa.gov/citations/20050242953",
      "Arzoumanian、Holmberg、Norman（2005）：借用天文學比對星星的方法辨識鯨鯊",
      "Arzoumanian, Holmberg & Norman (2005): an astronomical pattern-matching algorithm for identifying whale sharks"
    ],
    [
      "https://sharkbook.ai/photographing.jsp",
      "Sharkbook：怎麼拍鯨鯊的辨識照片（左邊、鰓後面、保持 3 公尺）",
      "Sharkbook: how to photograph a whale shark for identification (left side, behind the gills, 3 m away)"
    ],
    [
      "https://www.dbca.wa.gov.au/wildlife-and-ecosystems/marine/whale-shark-management-western-australia",
      "西澳生物多樣性保育署：寧格魯礁和鯨鯊游泳的規定",
      "Western Australia DBCA: rules for swimming with whale sharks at Ningaloo"
    ],
    [
      "https://link.springer.com/doi/10.1186/s41200-018-0143-4",
      "Guzman 等（2018）：鯨鯊安妮橫越太平洋，紀錄到最遠的洄游",
      "Guzman et al. (2018): Anne, the longest recorded trans-Pacific migration of a whale shark"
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
    "水下快拍（遊戲的設定）\n取景框是一個正方形；身分證區域＝左邊、鰓的後面、胸鰭上方的一個圓\n要算數：身分證區域的中心在取景框裡（離中心不到框寬的 36%）、鯨鯊往左游（看到左邊）、沒有氣泡擋住、按下時框框移動不快\n照片分數 = 對準分數 × 大小分數 × 清楚度\n  大小分數：身分證區域比框寬的 15% 小就是「太遠」\n  清楚度 = 1 − 混濁度 ×（1.15 ÷ 遠近 − 1），水越混、鯨鯊越遠越糊\n照片分數 50 分以上才能用；72 分以下會糊掉 4 顆小斑點\n氧氣：4 關分別 60、80、90、105 秒；記憶卡 8、10、10、12 張；請隊長幫忙轉扣 5 秒\n\n比對\n電腦比一比最大三顆斑點排成的三角形，挑出最像的 3 隻\n你把照片轉回去，一顆白點離某個藍圈的中心夠近（不到圖樣寬度的 4%）就算對上\n對上 85% 以上，而且停住半秒，就算同一隻；三隻都對不上才是新面孔\n\n三顆星\n📷 照片平均 75 分以上　⚡ 平均每張 12 秒內比對完　🫧 氧氣剩 30% 以上\n\n旅行地圖\n兩個地點的距離用地球表面上最短的弧線（大圓距離）計算，地球半徑 6,371 公里\n一趟旅行 = 三段距離加起來，四捨五入到 100 公里\n繞地球一圈 = 40,075 公里",
    "Underwater snap (game settings)\nThe viewfinder is a square; the ID patch is a circle on the left side, behind the gills and above the fin\nA photo counts if: the patch centre is inside the frame (within 36% of the frame width from the centre), the shark is swimming left (showing its left side), no bubble is in the way and the frame was not moving fast\nPhoto score = aim score × size score × clarity\n  Size: a patch smaller than 15% of the frame width is “too far”\n  Clarity = 1 − murkiness × (1.15 ÷ nearness − 1): murkier water and a farther shark mean more blur\nA score of 50 or more is usable; below 72, four small spots are lost to blur\nAir: 60, 80, 90 and 105 seconds for the four levels; 8, 10, 10 and 12 shots; asking the Captain to turn costs 5 seconds\n\nMatching\nThe computer compares the triangle made by the three biggest spots and suggests the 3 closest sharks\nAfter you turn the photo back, a white dot close enough to the centre of a blue ring (under 4% of the pattern width) counts as matched\n85% or more matched, held for half a second, counts as the same shark; only if none of the three fit is it a newcomer\n\nThree stars\n📷 average photo score 75 or more   ⚡ 12 seconds or less per match on average   🫧 30% or more air left\n\nJourney map\nThe distance between two places is the shortest arc over the Earth's surface (great-circle distance), with an Earth radius of 6,371 km\nA journey = three legs added together, rounded to 100 km\nOnce round the Earth = 40,075 km"
  ],
  "limit": [
    "這是幫助理解的簡化模型。鯨鯊的名字、斑點、游的路線、氧氣秒數、記憶卡張數和評分方法都是遊戲的設定；地點是真的有鯨鯊出沒的地方。最後一關參考真實事件：2011 年 9 月 16 日，科學家在巴拿馬科伊巴島的 Wahoo Rock 看到三隻母鯨鯊一起游，幫其中一隻 7 公尺長、叫安妮的裝上衛星追蹤器；遊戲裡三隻的斑點和「認出牠們」的過程是編的。真的潛水員多半浮潛、不用水肺（寧格魯礁就不准用水肺和鯨鯊一起潛），要離頭和身體至少 3 公尺、離尾巴 4 公尺，也不能用閃光燈；遊戲裡沒有讓你自己游近或游遠。真的辨識不是用手轉照片，而是由電腦把幾十顆斑點組成的許多三角形拿去比對，排出最可能的幾隻，再由研究人員親眼確認；這裡只處理旋轉，照片大小由遊戲自動調好，也沒有處理斜著拍造成的變形（真實研究裡，斜了 30 度以上的照片最常認不出來）。Sharkbook 也會用右邊的照片對上已經認識的鯨鯊，只是新的編號要靠左邊；遊戲為了簡單，右邊一律不算。地圖是簡化的示意圖，海岸線很粗略；圖上的直線只是把地點連起來，真的鯨鯊會繞著陸地游、也會上下潛水，實際游的路更長（安妮的直線距離大約 13,800 公里，實際軌跡大約 20,142 公里）；「大吉」的旅行紀錄是編的，路線參考安妮。",
    "This is a simplified model to build intuition. The sharks' names, spots and routes, the seconds of air, the number of shots and the scoring are game settings; the places are real whale shark spots. The last level follows a true story: on 16 September 2011, at Wahoo Rock off Coiba Island in Panama, scientists saw three female whale sharks swimming together and fitted one of them, a 7 m shark called Anne, with a satellite tag. In the game, their spots and the way you identify them are made up. Real swimmers mostly snorkel rather than scuba dive (scuba is not allowed with whale sharks at Ningaloo), must stay at least 3 m from the head and body and 4 m from the tail, and may not use flash; the game does not let you swim closer or farther yourself. Real identification is not done by turning a photo by hand: a computer compares many triangles formed from dozens of spots, ranks the most likely sharks and a researcher confirms by eye. Here only turning is needed, the game sets the photo size for you, and the distortion of photos taken at a slant is not modelled (in real research, photos more than 30 degrees off are the ones most often missed). Sharkbook also uses right-side photos to match sharks it already knows, but new numbers need a left-side photo; to keep things simple, the game never counts the right side. The map is a simplified sketch with rough coastlines, and its straight lines only join the places. Real whale sharks swim around land and dive up and down, so their paths are longer (Anne's straight-line distance was about 13,800 km and her actual track about 20,142 km). Lucky's sighting log is made up, with a route modelled on Anne's."
  ]
};
