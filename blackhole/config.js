window.CONFIG={
  "id": "K21",
  "path": "blackhole",
  "status": "complete",
  "topic": "space",
  "icon": "🕳️",
  "title": [
    "黑洞大逃脫",
    "The great black hole escape"
  ],
  "question": [
    "要飛多快才逃得出地球、白矮星、中子星和黑洞？抓準時機點火，用彈弓效應逃出重力井，小心別被拉成麵條！再當黑洞偵探，從 X 射線和星星的軌道，找出看不見的黑洞。",
    "How fast must you fly to escape Earth, a white dwarf, a neutron star and a black hole? Fire at just the right moment, use the slingshot to climb out of the gravity well and try not to get stretched into spaghetti! Then become a black hole detective and find invisible black holes from X-rays and the orbits of stars."
  ],
  "extras": [
    "blackhole-model.js",
    "blackhole.css",
    "blackhole.js"
  ],
  "date": "2026-11-28",
  "description": [
    "駕駛一艘小太空船，從越來越「重又小」的天體逃出去：地球、白矮星、中子星，最後是黑洞旁邊。按住噴火，看速度條有沒有超過綠色的逃離速度線；燃料很少，要等太空船衝進點火圈、跑最快的時候再噴（彈弓效應）。太早放開會掉回地球，太晚點火會撞上中子星，太靠近黑洞會被拉成麵條、掉進連光都出不來的事件視界。再當黑洞偵探：用 X 光鏡找出把藍色大星星的氣體吃掉的黑洞、從星星繞圈的快慢秤出哪個黑洞最重，最後快轉幾十年，從 S2 這些星星的軌道找出銀河系中心的人馬座 A*，收集八張黑洞紀錄卡。",
    "Fly a little spaceship away from worlds that get heavier and smaller: Earth, a white dwarf, a neutron star and finally a black hole. Hold to fire and watch whether the speed bar passes the green escape-speed line. Fuel is scarce, so wait until the ship dives into the fire circle and is moving fastest (the slingshot). Let go too early and you fall back to Earth, fire too late and you crash into the neutron star, get too close to the black hole and you are stretched into spaghetti and pulled through the event horizon, where not even light gets out. Then become a black hole detective: use an X-ray lens to find a black hole eating gas from a big blue star, weigh three black holes by how fast their stars go round, and fast-forward decades to find Sagittarius A* at the centre of our galaxy from the orbits of stars like S2. Collect eight black hole record cards."
  ],
  "keywords": "黑洞,白洞,蟲洞,逃離速度,宇宙速度,事件視界,光速,麵條化,潮汐力,白矮星,中子星,脈衝星,超新星,恆星演化,X射線雙星,天鵝座X-1,人馬座A*,超大質量黑洞,銀河系中心,S2,事件視界望遠鏡,彈弓效應,black hole,white hole,wormhole,escape velocity,event horizon,speed of light,spaghettification,tidal force,white dwarf,neutron star,X-ray binary,Cygnus X-1,Sagittarius A*,supermassive black hole,S2 star,Event Horizon Telescope,slingshot",
  "sources": [
    [
      "https://www.nobelprize.org/prizes/physics/2020/press-release/",
      "諾貝爾獎：2020 年物理獎，追蹤銀河系中心的星星，找到大約 400 萬個太陽重的超大質量天體",
      "The Nobel Prize: the 2020 Physics prize for tracking stars at the galaxy’s centre and finding a supermassive object of about 4 million solar masses"
    ],
    [
      "https://chandra.harvard.edu/photo/2009/cygx1/",
      "錢卓 X 射線天文台：天鵝座 X-1，1964 年發現的 X 射線源，黑洞吃旁邊藍色超巨星的氣體",
      "Chandra X-ray Observatory: Cygnus X-1, an X-ray source found in 1964, a black hole feeding on gas from a blue supergiant"
    ],
    [
      "https://science.nasa.gov/universe/black-holes/what-happens-when-something-gets-too-close-to-a-black-hole/",
      "NASA：太靠近黑洞會怎樣？潮汐力和「麵條化」",
      "NASA: what happens when something gets too close to a black hole? Tidal forces and spaghettification"
    ],
    [
      "https://www.jpl.nasa.gov/infographics/neutron-stars",
      "NASA 噴射推進實驗室：中子星直徑大約 20 公里，卻比太陽還重",
      "NASA JPL: a neutron star is about 20 km across yet heavier than the Sun"
    ]
  ],
  "podcast": {
    "ep": "SP.25",
    "title": [
      "黑洞與白洞：光都逃不掉的宇宙怪獸與時空隧道",
      "Black holes and white holes: the cosmic monsters even light cannot escape, and tunnels through space-time"
    ],
    "url": "https://play.kidsci.app/ep/s25/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "逃出重力井（遊戲的設定，單位是遊戲格和秒，不是公里）\n重力：一直往天體中心拉，大小 = mu ÷ 距離²（mu 越大代表越重）\n逃離速度 = √(2 × mu ÷ 距離)：越重、越靠近，逃離速度越大\n速度條 = 你的速度 ÷ 這裡的逃離速度；到綠色的逃離線（100%）就逃得掉，放開也不會被拉回來\n引擎：按住時往前進的方向推（停在地上時往上推）。往前推的時候，跑得越快，加的能量越多（能量增加 = 推力 × 速度 × 時間），所以在最靠近、跑最快的地方點火最划算\n燃料（按住才會用）：地球 3.5 秒、白矮星 0.8 秒、中子星 0.75 秒、黑洞 0.55 秒\n橘色點火圈：白矮星 150 格、中子星 160 格、黑洞 120 格；黑洞的紅色麵條區 36 格，事件視界 14 格\n虛線：現在放開的話，接下來會怎麼飛（綠色＝逃得掉、紅色＝會撞上或掉進麵條區）\n輸的條件：掉回地面、撞上表面、進到麵條區、燃料用完還不夠快、繞兩圈都沒逃出去、地球那關 7 秒都沒出發\n星星（逃出去時剩下的燃料）：地球 50%／30% 以上、白矮星 15%／5%、中子星 20%／8%、黑洞 12%／5% 以上分別是 ★★★／★★\n\n黑洞偵探\n第 1 案：X 光鏡的中心停在 X 射線閃光上 0.6 秒算找到；8 秒內找到 ★★★、16 秒內 ★★\n第 2 案：三顆星星離中間一樣遠（62 格），繞的速度不同；同樣距離時，中間的質量和「速度²」成正比；8、30、15 個太陽是遊戲編的數字\n第 3 案：星星沿著橢圓繞，黑洞在橢圓的焦點（不是正中間）；點在離黑洞 24 格以內算找到\n星星：猜錯 0 次 ★★★、1 次 ★★、2 次以上 ★",
    "Escape the gravity well (game settings, in game units and seconds, not kilometres)\nGravity always pulls toward the centre with strength mu ÷ distance² (a bigger mu means heavier)\nEscape speed = √(2 × mu ÷ distance): heavier and closer means a higher escape speed\nSpeed bar = your speed ÷ the escape speed where you are; reaching the green escape line (100%) means you can let go and will not be pulled back\nEngine: holding pushes in the direction of travel (straight up when sitting on the ground). Pushing forward adds more energy the faster you go (energy gained = thrust × speed × time), so firing at the closest, fastest point is best\nFuel (used only while holding): Earth 3.5 s, white dwarf 0.8 s, neutron star 0.75 s, black hole 0.55 s\nOrange fire circle: white dwarf 150 units, neutron star 160, black hole 120; the black hole’s red noodle zone is 36 units and its event horizon 14\nDotted line: where the ship would go if you let go now (green = escapes, red = crashes or enters the noodle zone)\nYou lose if you fall back, hit the surface, enter the noodle zone, run out of fuel while still too slow, go round twice without escaping, or never take off on Earth within 7 seconds\nStars (fuel left on escape): Earth 50% / 30%, white dwarf 15% / 5%, neutron star 20% / 8%, black hole 12% / 5% or more for ★★★ / ★★\n\nBlack hole detective\nCase 1: keep the X-ray lens centred on the X-ray flashes for 0.6 s; within 8 s ★★★, within 16 s ★★\nCase 2: three stars circle at the same distance (62 units) at different speeds; at the same distance the mass in the middle is proportional to speed²; 8, 30 and 15 Suns are made-up game numbers\nCase 3: stars follow ellipses with the black hole at a focus (not the centre); a tap within 24 units counts\nStars: 0 wrong guesses ★★★, 1 ★★, 2 or more ★"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的太空船飛不了這麼快，遊戲裡用的是「魔法引擎」，速度、燃料、天體大小和距離都換成遊戲格，沒有照真實比例。真實的逃離速度：地球表面大約每秒 11.2 公里（不算空氣阻力）；白矮星依大小和重量不同，大約每秒 5,000 到 7,000 公里；中子星大約光速的一半；黑洞在事件視界上剛好等於光速。這是用牛頓重力的簡單算法，靠近中子星和黑洞要用愛因斯坦的廣義相對論才算得準，遊戲的重力只用牛頓的。「麵條區」的大小只是示意：被拉長在多近發生，要看黑洞多重——小的恆星黑洞在事件視界外就會把東西拉長，超大質量黑洞（例如人馬座 A*）在事件視界外反而拉得不大。在最靠近、跑最快的地方點火最划算是真的（科學家叫它歐伯特效應），這裡為了好懂和「借重力甩出去」一起叫彈弓效應。恆星死後變成白矮星、中子星還是黑洞，主要看它有多重，各資料寫的界線不完全一樣，所以這裡不寫數字。天鵝座 X-1 的黑洞比太陽重很多倍，各研究估計不同，畫面上的藍色大星星位置只是示意，真的是兩個一起繞。人馬座 A* 大約 400 萬個太陽重，S2 大約 16 年繞一圈、2018 年最靠近；其他 S 星的軌道是畫來練習的。白洞和蟲洞是從方程式推出來的想法，只是理論，還沒有被發現。",
    "This is a simplified model to build intuition. No real spaceship can fly this fast: the game uses a “magic engine”, and speeds, fuel, sizes and distances are in game units, not to scale. Real escape speeds: about 11.2 km per second from Earth’s surface (ignoring air); roughly 5,000 to 7,000 km per second for a white dwarf, depending on its size and mass; about half the speed of light for a neutron star; and exactly the speed of light at a black hole’s event horizon. That is the simple Newtonian calculation; near neutron stars and black holes you need Einstein’s general relativity to be accurate, while the game uses only Newton’s gravity. The size of the “noodle zone” is only illustrative: how close the stretching starts depends on the black hole’s mass. A small stellar black hole stretches things outside its event horizon, while a supermassive one such as Sagittarius A* stretches surprisingly little outside it. Firing at the closest, fastest point really is most efficient (scientists call it the Oberth effect); here it is called a slingshot along with borrowing gravity to swing away. Whether a dead star becomes a white dwarf, a neutron star or a black hole depends mainly on its mass, and sources give slightly different limits, so no numbers are used. The black hole in Cygnus X-1 is many times heavier than the Sun, with estimates that vary between studies; the blue star’s position is illustrative, and really the two circle each other. Sagittarius A* is about 4 million solar masses; S2 goes round in about 16 years and was closest in 2018; the other S-star orbits are drawn for practice. White holes and wormholes are ideas that come out of the equations: they are only theory and have never been found."
  ]
};
