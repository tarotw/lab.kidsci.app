window.CONFIG={
  "id": "I16",
  "path": "tidespin",
  "status": "complete",
  "topic": "physics",
  "icon": "🌀",
  "title": [
    "甩出去！轉圈圈和月亮的拔河",
    "Let go! Spinning, the Moon and the tides"
  ],
  "question": [
    "繩子拉著小球轉圈圈，一放手，球會往外飛，還是直直往前跑？抓準時機把球甩進目標！再當潮汐指揮家：拖著月亮繞地球，讓海水鼓起來，幫漁船出港、找大潮的螃蟹！",
    "A rope swings a ball round and round. Let go, and does it fly outwards or run straight on? Time it and sling the ball into the target! Then become the tide conductor: drag the Moon around the Earth, make the sea bulge, float the fishing boat and find the spring-tide crabs!"
  ],
  "extras": [
    "tidespin-model.js",
    "tidespin.css",
    "tidespin.js"
  ],
  "date": "2026-11-28",
  "description": [
    "轉圈圈大挑戰：按住讓繩子甩著球越轉越快，看著拉力表別讓繩子斷掉，等白色虛線（球現在放手會走的路）碰到目標就放手——球不是往外飛，是沿著切線直直跑！四關由簡到難：小球進籃子、重重的鐵球、在冰上收短繩子轉更快（像花式滑冰選手收手），最後讓旋轉太空站轉到跟地球一樣重並穩住 3 秒。放太早、太晚、不夠快、繩子斷、燃料用完，隊長都會說原因，三顆星、隊長示範、紀錄卡。潮汐指揮家：拖著月亮繞地球，看海水在面向和背對月亮的兩邊鼓起來，完成六個任務：漲潮讓漁船出港、數數一天漲潮幾次、排成一直線的大潮找螃蟹、差一個直角的小潮保護沙堡、讓芬迪灣潮差超過 15 公尺，最後把月亮拿走看看海會怎樣。",
    "Spin challenge: hold to swing a ball on a rope faster and faster, watch the pull meter so the rope does not snap, and let go when the white dashed line (the path the ball would take right now) touches the target. The ball does not fly outwards, it runs straight on along the tangent! Four levels from easy to hard: a ball into a basket, a heavy iron ball, pulling the rope in on ice to spin faster (like a figure skater pulling in their arms), and finally spinning a space station until it feels as heavy as Earth and holding it steady for 3 seconds. Too early, too late, too slow, a snapped rope or running out of fuel: the Captain explains every failure, with three stars, a Captain demo and record cards. Tide conductor: drag the Moon around the Earth, watch the sea bulge on the sides facing towards and away from the Moon, and finish six missions: float the fishing boat at high tide, count the high tides in a day, line up for a spring tide to find the crabs, make a right angle for a neap tide to save a sandcastle, make the Bay of Fundy's range more than 15 metres, and finally take the Moon away to see what happens to the sea."
  ],
  "keywords": "向心力,離心力,假想力,切線,慣性,轉圈圈,圓周運動,繩子,拉力,角動量守恆,花式滑冰,洗衣機脫水,人造重力,旋轉太空站,史丹佛環,潮汐,漲潮,退潮,大潮,小潮,引力,月亮,太陽,新月,滿月,芬迪灣,潮差,潮間帶,centripetal force,centrifugal force,fictitious force,tangent,inertia,circular motion,tension,angular momentum,figure skating,spin cycle,artificial gravity,rotating space station,Stanford torus,tides,high tide,low tide,spring tide,neap tide,gravity,Moon,Sun,Bay of Fundy,tidal range",
  "sources": [
    [
      "https://oceanservice.noaa.gov/education/tutorial_tides/tides02_cause.html",
      "NOAA 潮汐教學：月亮是潮汐的主角，太陽的潮汐力大約是月亮的一半",
      "NOAA tides tutorial: the Moon drives the tides, and the Sun's tide-generating force is about half the Moon's"
    ],
    [
      "https://oceanservice.noaa.gov/facts/springtide.html",
      "NOAA：太陽、月亮、地球排成一直線是大潮，差一個直角是小潮，每個月各兩次",
      "NOAA: when the Sun, Moon and Earth line up there are spring tides, at right angles neap tides, twice a month each"
    ],
    [
      "https://ocean.si.edu/planet-ocean/tides-currents/bay-fundy",
      "史密森尼海洋入口網：芬迪灣的潮差從 3.5 公尺到 16 公尺",
      "Smithsonian Ocean: the Bay of Fundy's tidal range runs from 3.5 m to 16 m"
    ],
    [
      "https://physicslabs.colorado.edu/demos/mechanics/motion-in-two-dimensions/centrifugal-escape",
      "科羅拉多大學物理示範：轉圈的東西一放開，會沿著切線直直走",
      "University of Colorado physics demo: an object released from circular motion travels in a straight line along the tangent"
    ],
    [
      "https://ntrs.nasa.gov/citations/19770014162",
      "NASA 技術報告 SP-413《太空殖民地：設計研究》（1975 年夏季研究，甜甜圈太空城）",
      "NASA technical report SP-413, Space Settlements: A Design Study (the 1975 summer study and its torus)"
    ]
  ],
  "podcast": {
    "ep": "EP.72",
    "title": [
      "月亮在對你拉勾勾？潮汐與引力的神祕律動",
      "Is the Moon hooking pinkies with you? The mysterious rhythm of tides and gravity"
    ],
    "url": "https://play.kidsci.app/ep/72/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "轉圈圈大挑戰（遊戲的設定，單位是遊戲格和秒，不是公尺）\n速度 = 角速度 × 繩長；繩子的拉力（向心力）= 質量 × 速度² ÷ 繩長\n小球：質量 1、繩長 110，按住每秒角速度多 1.1、放開每秒少 0.25，拉力超過 1425 繩子就斷\n鐵球：質量 2（一樣快時拉力變 2 倍），按住每秒多 0.8，拉力超過 1850 就斷\n冰上：一開始繩長 160、角速度 0.9，不能再推；按住每秒收短 45 格，角速度 × 繩長² 保持不變（角動量守恆），拉力超過 1258 就斷\n放手後球沿切線直直滑，每秒慢 80 格，可以滑「速度² ÷ 160」格\n速度表的綠色＝從最好的放手點滑得到目標、又不會拉斷繩子\n星星：球離目標正中間的距離不到目標半徑的 35% 三顆、70% 兩顆，其他一顆\n\n旋轉太空站（遊戲的設定）\n體重 = 地球上的體重 × (角速度 ÷ 1)²：角速度 1 時跟在地球上一樣重（遊戲裡大約 6 秒轉一圈，真的設計大約一分鐘一圈）\n綠色 0.9～1.1 倍要不按按鈕撐 3 秒；超過 1.5 倍算太重；燃料 6 秒，加速、減速都會用\n星星：剩下的燃料 40% 以上三顆、20% 以上兩顆\n\n潮汐指揮家（遊戲的設定）\n港口的水位 = cos(2 ×（港口和月亮的角度差）) + 0.5 × cos(2 ×（港口和太陽的角度差）)\n所以海水在面向月亮和背對月亮的兩邊一樣高；太陽的效果是月亮的一半\n一天裡最高和最低的差：排成一直線 ±1.5（大潮）、差一個直角 ±0.5（小潮）\n遊戲裡地球轉一圈（一個「月亮日」，大約 24 小時 50 分）只要 4 秒；轉的時候月亮停著不動\n任務門檻：漁船出港水位 0.8；大潮找螃蟹 −1.3 以下；沙堡在 0.75；芬迪灣 1 單位 = 16 ÷ 3 ≈ 5.3 公尺，潮差要 15 公尺以上（最多 16 公尺）",
    "Spin challenge (game settings, in game units and seconds, not metres)\nSpeed = spin rate × rope length; the pull on the rope (centripetal force) = mass × speed² ÷ rope length\nBall: mass 1, rope 110; holding adds 1.1 to the spin rate each second and letting go loses 0.25; the rope snaps above a pull of 1425\nIron ball: mass 2 (twice the pull at the same speed); holding adds 0.8 each second; snaps above 1850\nOn ice: rope 160 and spin rate 0.9 to start, no more pushing; holding pulls in 45 units a second, and spin rate × rope length² stays the same (conservation of angular momentum); snaps above 1258\nOnce released the ball slides straight along the tangent, slowing by 80 units a second each second, so it slides speed² ÷ 160 units\nGreen on the speed meter = fast enough to reach the target from the best release point, without snapping the rope\nStars: missing the centre by less than 35% of the target's radius earns three, less than 70% two, otherwise one\n\nSpinning space station (game settings)\nWeight = weight on Earth × (spin rate ÷ 1)²: at a spin rate of 1 you weigh the same as on Earth (one turn in about 6 seconds in the game; the real design turns about once a minute)\nHold 0.9–1.1 times without pressing a button for 3 seconds; more than 1.5 times is too heavy; 6 seconds of fuel, used both to speed up and to slow down\nStars: 40% fuel left for three, 20% for two\n\nTide conductor (game settings)\nHarbour water level = cos(2 × angle between harbour and Moon) + 0.5 × cos(2 × angle between harbour and Sun)\nSo the sea is equally high on the sides facing towards and away from the Moon, and the Sun's effect is half the Moon's\nHighest to lowest in a day: lined up ±1.5 (spring tide), at right angles ±0.5 (neap tide)\nIn the game one turn of the Earth (a lunar day, about 24 hours 50 minutes) takes 4 seconds, and the Moon stays still meanwhile\nMission targets: boat floats at 0.8; spring-tide crabs below −1.3; sandcastle at 0.75; Bay of Fundy 1 unit = 16 ÷ 3 ≈ 5.3 m, range of 15 m or more (16 m at most)"
  ],
  "limit": [
    "這是幫助理解的簡化模型。轉圈圈的部分從上往下看，忽略了重力讓球往下掉和空氣阻力，速度、拉力、繩子會斷的大小都是遊戲的數字；真的放手後，球在空中會一邊直直往前一邊往下掉。「離心力」只有跟著一起轉的人才感覺得到，從外面看，球放手後就是沿切線直直走，所以物理學家把離心力叫做「假想力」。花式滑冰轉更快的原因是角動量守恆，遊戲用「收短繩子」來表現。旋轉太空站是 1975 年 NASA 和史丹佛大學夏季研究的設計（甜甜圈直徑大約 1.6～1.8 公里、大約一分鐘轉一圈、可以住一萬人），到現在還沒有建造；遊戲把轉速加快很多。潮汐的部分只算月亮和太陽的「兩邊鼓起來」，沒有算海岸形狀、海底深度、大洋盆地的共振，所以真的港口漲潮的時間和高度會差很多，有些地方一天只漲一次；芬迪灣潮差特別大，是因為海灣的形狀和潮汐的節奏剛好合拍，大部分資料說大潮時大約 16 公尺，各來源的數字略有不同（平均大潮潮差約 14.5 公尺，最高紀錄更高）。太陽的潮汐力大約是月亮的一半（NOAA）。月亮每年離地球大約 4 公分（NASA），潮汐也讓地球的自轉非常非常慢地變慢。去海邊看潮間帶要有大人陪，注意漲潮時間，不要被海水困住。",
    "This is a simplified model to build intuition. The spinning part is seen from above and ignores gravity pulling the ball down and air resistance; the speeds, pulls and breaking points are game numbers. In real life a released ball moves straight on while also falling. “Centrifugal force” is felt only by someone spinning along; seen from outside, a released ball simply travels straight along the tangent, which is why physicists call centrifugal force a fictitious force. Figure skaters speed up because of conservation of angular momentum, shown in the game by shortening the rope. The spinning space station is the design from the 1975 NASA–Stanford summer study (a ring about 1.6–1.8 km across, turning about once a minute, for 10,000 people), which has never been built; the game spins it much faster. The tides part only models the Moon's and Sun's “two bulges” and leaves out coastline shape, water depth and ocean-basin resonance, so the timing and height of real tides vary a lot from place to place, and some places get only one tide a day. The Bay of Fundy's tides are huge because the bay's shape matches the rhythm of the tide; most sources give about 16 m at spring tide, with figures differing slightly between sources (a mean spring range of about 14.5 m, and higher records). The Sun's tidal force is about half the Moon's (NOAA). The Moon moves about 4 cm further from Earth each year (NASA), and tides very, very slowly slow down Earth's spin. Visit tide pools with a grown-up and check the tide times so the sea does not cut you off."
  ]
};
