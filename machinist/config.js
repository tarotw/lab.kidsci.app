window.CONFIG={
  "id": "I13",
  "path": "machinist",
  "status": "complete",
  "topic": "physics",
  "icon": "🏗️",
  "title": [
    "簡單機械大力士",
    "Simple machine strongman"
  ],
  "question": [
    "你只有 30 公斤的力氣，卻要翹起大石頭、把西瓜推上卡車、騎車爬陡坡，還要像阿基米德一樣拉動大船！槓桿、斜坡、齒輪和滑輪怎麼讓你變大力士？省了力，又要付出什麼？",
    "You can only push with 30 kg, yet you must lever up a boulder, push watermelons onto a truck, ride up steep hills and haul a ship like Archimedes! How do levers, ramps, gears and pulleys make you a strongman, and what do you pay for the force you save?"
  ],
  "extras": [
    "machinist-model.js",
    "machinist.css",
    "machinist.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次工地大力士：你的力氣只有 30 公斤。拖動支點翹起 120 公斤的大石頭救出小貓；拉長斜坡，在卡車開走前把 150 公斤的西瓜箱推上去（中途放手會滑下來）；騎腳踏車一邊爬坡一邊換檔，在下雨前把小貓送回家；最後像傳說中的阿基米德，用滑輪組拉動要 240 公斤力氣的大船，繩子太少會斷、太多又來不及。太重會累趴、太慢會錯過，每次失敗隊長都說原因，三顆星看你省力又快。再當「力的偵探」：在冰上推牆、丟球，用反作用力停在旗子上；選對鞋子走過深雪；把菜刀磨利切斷紅蘿蔔，收集八張簡單機械紀錄卡。",
    "Be the strongman on a building site, with only 30 kg of pushing power. Drag the fulcrum to lever up a 120 kg boulder and free a kitten; lengthen the ramp to push a 150 kg crate of watermelons onto a truck before it leaves (let go halfway and it slides back); shift gears as you ride up and down hills to get the kitten home before the rain; and finally, like the legendary Archimedes, rig a pulley block to haul a ship that needs 240 kg of force: too few rope strands and the rope snaps, too many and time runs out. Too heavy and you collapse, too slow and you miss out, and the Captain explains every failure; three stars for saving force and being quick. Then be a force detective: push off a wall and throw balls on the ice to stop on the flag using reaction forces, pick the right footwear to cross deep snow, and sharpen a knife to slice a carrot, collecting eight simple-machine record cards."
  ],
  "keywords": "簡單機械,槓桿,支點,施力臂,抗力臂,斜面,斜坡,楔子,螺旋,輪軸,齒輪,腳踏車變速,滑輪,滑輪組,機械利益,省力,費距離,功,能量守恆,阿基米德,給我一個支點,古埃及,金字塔,牛頓三大定律,作用力與反作用力,壓力,雪鞋,菜刀,simple machines,lever,fulcrum,inclined plane,ramp,wedge,screw,wheel and axle,gears,bicycle gears,pulley,block and tackle,mechanical advantage,work,Archimedes,Newton's third law,pressure,snowshoes",
  "sources": [
    [
      "https://openstax.org/books/physics/pages/9-3-simple-machines",
      "OpenStax《物理》9.3 簡單機械：機械利益＝輸出的力 ÷ 輸入的力；斜坡的理想倍數是長 ÷ 高；滑輪組數撐住重物的繩子段數；省了力要多走距離",
      "OpenStax Physics 9.3 Simple machines: mechanical advantage = output force ÷ input force; a ramp’s ideal advantage is length ÷ height; for pulleys, count the strands holding the load; saving force costs distance"
    ],
    [
      "https://mathshistory.st-andrews.ac.uk/DSB/Archimedes.pdf",
      "聖安德魯斯大學數學史（科學傳記辭典）：阿基米德、「給我一個站的地方」的說法（帕普斯記載），以及普魯塔克寫的希倫王大船故事",
      "MacTutor, University of St Andrews (Dictionary of Scientific Biography): Archimedes, the “place to stand” saying recorded by Pappus, and Plutarch’s story of King Hiero’s ship"
    ],
    [
      "https://www.archaeology.org/news/2018/10/31/181031-egypt-quarry-ramp/",
      "Archaeology 雜誌：2018 年在埃及哈特努布採石場找到約 4,500 年前的陡斜坡，兩邊有階梯和木樁洞",
      "Archaeology magazine: a steep ramp about 4,500 years old, with stairs and post holes, found at Egypt’s Hatnub quarry in 2018"
    ],
    [
      "https://www.grc.nasa.gov/www/k-12/BGP/newton3.html",
      "NASA 格倫研究中心：牛頓第三定律——每一個作用力都有一樣大、方向相反的反作用力，火箭就是靠它飛",
      "NASA Glenn Research Center: Newton’s third law, for every action there is an equal and opposite reaction, which is how rockets fly"
    ]
  ],
  "podcast": {
    "ep": "EP.65",
    "title": [
      "生活中的小小超級英雄：解密「簡單機械」的力量",
      "Tiny superheroes all around us: the power of simple machines"
    ],
    "url": "https://play.kidsci.app/ep/65/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "大力士工地（遊戲的設定；力和重量都用「公斤」，其實是公斤重；沒有摩擦力的理想機械）\n你的力氣最多 30 公斤；用力超過力氣撐 1.6 秒就累趴\n要出的力 = 重量 ÷ 倍數；手要走的距離 = 東西升高（移動）的距離 × 倍數；手的速度固定\n第 1 關槓桿：石頭 120 公斤、要翹高 0.2 公尺；木板 3 公尺、支點高 0.25 公尺；倍數 = 支點到你的距離 ÷ 支點到石頭的距離，支點離石頭 0.6 公尺以內（倍數 4 以上）才推得動\n第 2 關斜坡：箱子 150 公斤、卡車車斗高 1 公尺、14 秒後開走；倍數 = 斜坡長 ÷ 高，要 5 公尺以上才推得動；推的速度每秒 0.6 公尺，太長會來不及；放手會往下滑\n第 3 關齒輪：路長 132 公尺、32 秒內到；檔位 1～5，速度 = 每秒 1.6 公尺 × 檔位，踏板要出的力 = 坡的阻力 × 檔位（平路 4、緩坡 8、陡坡 13），所以陡坡只能用 1、2 檔，平路可以用 5 檔\n第 4 關滑輪：船要 240 公斤的力才拉得動、要拉 2 公尺、22 秒；每段繩子最多撐 20 公斤（超過 0.5 秒就斷）；倍數 = 撐住船的繩子段數，要 12 段以上繩子才不會斷；拉繩子每秒 1.6 公尺\n星星：過關一顆；沒有用力過頭（沒累、繩子沒吱吱叫）一顆；在 8、12、27、19 秒內完成一顆\n\n力的偵探（遊戲的設定）\n冰上丟球：冰面 10 公尺、旗子區 6.6～7.6 公尺；推牆一次速度加每秒 1 公尺（只有貼著牆才推得到）；丟一顆球速度改變每秒 0.9 公尺、方向和球相反；冰面摩擦每秒慢 0.15 公尺；4 顆球\n雪地走路：人加背包 35 公斤；壓力 = 35,000 公克 ÷ 一隻腳的面積；雪每平方公分撐得住 45 公克；超過的話每多 1 公克每一步多陷 0.05 公分，陷到 40 公分卡住；要走 10 步\n腳尖 20、球鞋 150、雪靴 260、雪鞋 1,100 平方公分 → 每平方公分 1,750、233、135、32 公克\n磨刀切菜：手最多壓 10 公斤；刀口長 8 公分，一開始寬 2 公釐，磨一下細 0.2 公釐；壓力 = 力 ÷（刀口寬 × 刀口長），要每平方公分 15 公斤才切得斷（刀口 0.8 公釐以下）",
    "Strongman site (game settings; force and weight are both in “kg”, really kilograms-force; ideal machines with no friction)\nYou can push with at most 30 kg; push harder than that for 1.6 s and you collapse\nForce needed = weight ÷ multiplier; distance your hands move = distance the load rises (or moves) × multiplier; your hands move at a fixed speed\nLevel 1, lever: 120 kg rock to raise 0.2 m; 3 m plank, fulcrum 0.25 m high; multiplier = fulcrum-to-you ÷ fulcrum-to-rock, so the fulcrum must be within 0.6 m of the rock (multiplier 4 or more)\nLevel 2, ramp: 150 kg crate, truck bed 1 m high, truck leaves after 14 s; multiplier = ramp length ÷ height, so the ramp must be at least 5 m; you push at 0.6 m/s so a very long ramp is too slow; let go and the crate slides back\nLevel 3, gears: 132 m road, 32 s; gears 1–5, speed = 1.6 m/s × gear, pedal force = hill resistance × gear (flat 4, gentle 8, steep 13), so steep hills need gear 1 or 2 and the flat allows gear 5\nLevel 4, pulleys: the ship needs 240 kg of force and must move 2 m in 22 s; each rope strand holds at most 20 kg (more for 0.5 s and it snaps); multiplier = strands holding the ship, so 12 or more are needed; you pull rope at 1.6 m/s\nStars: one for clearing; one for never pushing too hard (no straining, no creaking rope); one for finishing within 8, 12, 27 or 19 s\n\nForce detective (game settings)\nIce throw: 10 m of ice, flag zone 6.6–7.6 m; pushing the wall adds 1 m/s (only when touching it); each ball changes your speed by 0.9 m/s, opposite to the throw; ice friction slows you by 0.15 m/s each second; 4 balls\nSnow walk: you plus backpack 35 kg; pressure = 35,000 g ÷ the area of one foot; the snow holds 45 g per cm²; every extra gram sinks you 0.05 cm more each step, and 40 cm deep means stuck; 10 steps to the cabin\nTiptoe 20, sneaker 150, snow boot 260, snowshoe 1,100 cm² → 1,750, 233, 135 and 32 g per cm²\nSharp knife: your hand presses at most 10 kg; the edge is 8 cm long and starts 2 mm wide, each stroke takes off 0.2 mm; pressure = force ÷ (edge width × length), and it takes 15 kg per cm² to cut (an edge of 0.8 mm or less)"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的槓桿、斜坡、滑輪和腳踏車都有摩擦力，會比理想的倍數多花一點力；遊戲裡的重量、力氣、時間、坡的阻力、繩子撐得住的力、雪和紅蘿蔔撐得住的壓力都是為了好玩設定的數字，不是真的量出來的。「力 × 距離」一樣（能量守恆）只在沒有摩擦力的時候剛好成立。阿基米德「給我一個站的地方，我就能移動地球」是幾百年後帕普斯記下來的說法；用滑輪拉動大船的故事來自普魯塔克，寫在阿基米德死後三百多年，細節可能被誇大，也有古書說他用的是螺旋。古埃及哈特努布的斜坡大約 4,500 年前，考古學家推測用繩子繞木樁拉雪橇，但金字塔是不是這樣蓋的，學者還在討論。小朋友不要自己去撬很重的石頭、推重物或爬上卡車，用刀要有大人在旁邊。",
    "This is a simplified model to build intuition. Real levers, ramps, pulleys and bikes have friction, so they need a little more force than the ideal multiplier says. The weights, strength, times, hill resistance, rope strength and the pressures snow and carrots can take are all made-up game numbers, not measurements. Force × distance staying the same (conservation of energy) is exact only without friction. Archimedes’ “Give me a place to stand and I will move the Earth” was recorded by Pappus centuries later; the story of him moving a ship with pulleys comes from Plutarch, written more than 300 years after Archimedes died, so details may be exaggerated, and one ancient writer says he used a screw instead. The Hatnub ramp in Egypt is about 4,500 years old and archaeologists think sledges were hauled up with ropes around posts, but whether the pyramids were built this way is still debated. Children should not try to lever heavy rocks, push heavy loads or climb onto trucks on their own, and should only use knives with a grown-up nearby."
  ]
};
