window.CONFIG={
  "id": "K15",
  "path": "cometchase",
  "status": "complete",
  "topic": "space",
  "icon": "☄️",
  "title": [
    "追彗星！兩條尾巴和橡皮鴨",
    "Comet chase! Two tails and a rubber duck"
  ],
  "question": [
    "彗星靠近太陽會長出兩條方向不同的尾巴，有時候尾巴還跑在前面！再到像橡皮鴨的 67P 彗星上跳一跳：要多輕才不會飛進太空？",
    "Near the Sun a comet grows two tails that point different ways, and sometimes they even run out in front! Then hop on 67P, the rubber-duck comet: how gently must you jump so you don't fly off into space?"
  ],
  "extras": [
    "cometchase-model.js",
    "cometchase.css",
    "cometchase.js"
  ],
  "date": "2026-11-28",
  "description": [
    "用手指拖著 67P 彗星沿著扁扁的軌道繞太陽：遠的時候只是一顆冰凍的黑色髒雪球，靠近太陽冰變成氣體，長出彗髮、藍色的離子尾和黃白色的塵埃尾，找出尾巴最長、尾巴跑在前面的時候。再降落在像橡皮鴨的 67P 彗星上，控制小博起跳的力氣，跳得比台北 101、比玉山還高又要掉得回來，跳太大力就超過脫離速度飛進太空，最後看菲萊登陸器 2014 年怎麼彈了兩次。",
    "Drag comet 67P round its stretched-out orbit. Far from the Sun it is a frozen, dark, dirty snowball; near the Sun its ice turns to gas and it grows a coma, a blue ion tail and a yellow-white dust tail. Find when the tails are longest and when they run out in front. Then land on 67P, the rubber-duck comet, and choose how hard Bo jumps: higher than Taipei 101, higher than Jade Mountain, and still able to come back. Jump too hard and you pass escape speed and drift into space. Finally, watch how the Philae lander bounced twice in 2014."
  ],
  "keywords": "彗星,67P,丘留莫夫－格拉西緬科彗星,橡皮鴨彗星,羅塞塔號,菲萊登陸器,彗核,彗髮,離子尾,塵埃尾,太陽風,近日點,遠日點,脫離速度,重力,鹿林彗星,鹿林天文台,comet,67P/Churyumov-Gerasimenko,rubber duck comet,Rosetta,Philae lander,nucleus,coma,ion tail,dust tail,solar wind,perihelion,aphelion,escape velocity,gravity,Comet Lulin,Lulin Observatory",
  "sources": [
    [
      "https://sci.esa.int/web/rosetta/-/14615-comet-67p",
      "ESA：67P 彗星的軌道、週期和大小",
      "ESA: comet 67P's orbit, period and size"
    ],
    [
      "https://sci.esa.int/web/rosetta/-/54953-three-touchdowns-for-rosetta-s-lander",
      "ESA：菲萊登陸器碰了三次地面（兩次彈跳）",
      "ESA: three touchdowns (two bounces) for Rosetta's Philae lander"
    ],
    [
      "https://spaceplace.nasa.gov/comets/en/",
      "NASA Space Place：彗星是什麼、兩條尾巴往哪裡指",
      "NASA Space Place: what a comet is and where its two tails point"
    ],
    [
      "https://www.lulin.ncu.edu.tw/download/document/AnnualReport/Lulin_Report_2007.pdf",
      "中央大學鹿林天文台 2007 年報：發現台灣第一顆彗星（鹿林彗星 C/2007 N3）",
      "NCU Lulin Observatory 2007 annual report: Taiwan's first comet discovery (Comet Lulin, C/2007 N3)"
    ]
  ],
  "podcast": {
    "ep": "好奇號・太陽系 12",
    "title": [
      "好奇號特別任務：追彗星！",
      "Curiosity's special mission: chasing a comet!"
    ],
    "url": "https://play.kidsci.app/ep/hs12/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "長出兩條尾巴（67P 彗星的軌道）\n近日點大約 1.24 AU（1.86 億公里）、遠日點大約 5.68 AU（8.5 億公里），繞太陽一圈大約 6.45 年（AU＝地球到太陽的距離）\n彗星照克卜勒第二定律走：靠近太陽走得快，遠的時候走得慢；按「推一下」時，畫面上大約 26 秒走一圈\n離太陽 3.5 AU 以內開始冒氣、1.35 AU 以內尾巴最長（遊戲設定；真的彗星大約 3 到 4 AU 開始活躍）\n離子尾：永遠沿著「太陽→彗星」的方向直直往外\n塵埃尾：一開始也背對太陽，越遠越彎向前進方向的後面\n「尾巴跑在前面」＝彗星正在離開太陽、還有尾巴，而且背對太陽的方向和前進方向的夾角小於大約 70 度（遊戲設定）\n\n在橡皮鴨上跳一跳\n把彗星當成質量 1×10¹³ 公斤（羅塞塔號量到大約 9.98×10¹² 公斤）的一個點，小博站在離中心 2 公里的地方（遊戲設定）\n表面重力＝GM ÷ r² ≈ 0.00017 公尺／秒²，大約是地球的六萬分之一\n脫離速度＝√(2GM ÷ r) ≈ 每秒 0.82 公尺；起跳比這快就飛走\n跳多高：1 ÷ (1/r − v² ÷ 2GM) − r；在空中多久用徑向的克卜勒運動算\n例：每秒 0.38 公尺 → 大約 550 公尺高、1 小時 45 分；每秒 0.03 公尺 → 3 公尺、6 分鐘\n台北 101 是 508 公尺（起跳要每秒大約 0.37 公尺），玉山是 3952 公尺（大約每秒 0.67 公尺）\n飛行時間被快轉：畫面上幾秒鐘就是真的幾分鐘到好幾天\n\n菲萊登陸器（2014 年 11 月 12 日，世界時間）\n15:34 第一次碰到地面（大約每秒 1 公尺），魚叉沒射出去，用大約每秒 0.38 公尺彈起來\n17:25 第二次碰到地面，又用大約每秒 0.03 公尺彈一下\n17:32 停下來，停在陰暗的懸崖邊",
    "Growing two tails (comet 67P's orbit)\nClosest to the Sun about 1.24 AU (186 million km), farthest about 5.68 AU (850 million km), one orbit about every 6.45 years (AU = Earth–Sun distance)\nThe comet follows Kepler's second law: fast near the Sun, slow far away; with “Give it a push” one orbit takes about 26 seconds on screen\nGas starts to fizz inside 3.5 AU and the tails are longest inside 1.35 AU (game settings; real comets become active at roughly 3 to 4 AU)\nIon tail: always straight out along the Sun → comet direction\nDust tail: starts out pointing away from the Sun too, then curves more and more behind the direction of motion\n“Tails in front” = the comet is leaving the Sun, still has tails, and the away-from-Sun direction is within about 70 degrees of the direction of motion (game setting)\n\nHopping on the rubber duck\nThe comet is treated as a single point of mass 1×10¹³ kg (Rosetta measured about 9.98×10¹² kg), with Bo standing 2 km from the centre (game setting)\nSurface gravity = GM ÷ r² ≈ 0.00017 m/s², about 1/60,000 of Earth's\nEscape speed = √(2GM ÷ r) ≈ 0.82 m/s; jump faster and you fly away\nHeight = 1 ÷ (1/r − v² ÷ 2GM) − r; time in the air from radial Kepler motion\nExamples: 0.38 m/s → about 550 m high and 1 h 45 min; 0.03 m/s → 3 m and 6 min\nTaipei 101 is 508 m (needs about 0.37 m/s), Jade Mountain is 3,952 m (about 0.67 m/s)\nFlights are fast-forwarded: a few seconds on screen are real minutes to days\n\nThe Philae lander (12 November 2014, UTC)\n15:34 first touchdown (about 1 m/s); the harpoons did not fire and it bounced off at about 0.38 m/s\n17:25 second touchdown, then another bounce at about 0.03 m/s\n17:32 came to rest beside a shady cliff"
  ],
  "limit": [
    "這是幫助理解的簡化模型。軌道是從太陽系上方往下看，行星和彗星都畫得很大、尾巴長度也誇張了；真的 67P 尾巴比較淡，要用望遠鏡才看得到。彗星什麼時候開始冒氣、尾巴多長、怎樣算「尾巴在前面」都是遊戲的設定。真的彗星形狀不規則、還會自轉（67P 大約 12.4 小時轉一圈），所以重力和脫離速度在不同地方不一樣，各家說法從每秒 0.5 公尺到 1 公尺左右都有；這裡把它當成一個點來算，得到大約每秒 0.82 公尺。菲萊第一次彈跳的高度，有的資料說大約 1 公里、有的說幾百公尺，這裡用遊戲的規則算出來大約 550 公尺、1 小時 45 分，和真的將近 2 小時很接近。羅塞塔號聞到的氣體其實非常稀薄。鹿林彗星是林啟生在鹿林天文台拍下照片、葉泉志從照片中找到的；節目裡提到的「從別的恆星飛來的外地客人」是星際彗星（例如 2019 年的 2I/鮑里索夫、2025 年的 3I/ATLAS），這個實驗沒有做進去。",
    "This is a simplified model to build intuition. The orbit is seen from above the solar system, the planets and comet are drawn huge and the tails are exaggerated; 67P's real tails are faint and need a telescope. When gas starts to fizz, how long the tails grow and what counts as “tails in front” are game settings. A real comet is lumpy and spins (67P turns about once every 12.4 hours), so gravity and escape speed differ from place to place, and published figures range from about 0.5 to 1 metre a second; here the comet is treated as a single point, giving about 0.82 m/s. Reports of Philae's first bounce height vary from a few hundred metres to about 1 km; this game's rules give about 550 m and 1 h 45 min, close to the real flight of almost 2 hours. The gases Rosetta smelled were extremely thin. Comet Lulin was photographed by Lin Chi-Sheng at Lulin Observatory and spotted in the pictures by Ye Quanzhi. The “visitor from another star” in the episode is an interstellar comet (such as 2I/Borisov in 2019 or 3I/ATLAS in 2025), which this lab does not include."
  ]
};
