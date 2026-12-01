window.CONFIG={
  "id": "I20",
  "path": "reactor",
  "status": "complete",
  "topic": "physics",
  "icon": "💥",
  "title": [
    "原子能量屋和甜甜圈跑道",
    "The atom power house and the donut racetrack"
  ],
  "question": [
    "一顆小小的中子撞上鈾原子，竟然能點亮整座城市！拖動控制棒，讓連鎖反應不多也不少；再到地底 27 公里的甜甜圈跑道，讓質子正面對撞，找出希格斯粒子！",
    "One tiny neutron hits a uranium atom, and a whole city lights up! Drag the control rods to keep the chain reaction just right, then go to the 27 km donut racetrack underground, smash protons head-on and find the Higgs boson!"
  ],
  "extras": [
    "reactor-model.js",
    "reactor.css",
    "reactor.js"
  ],
  "date": "2026-11-28",
  "description": [
    "走進原子能量屋：先用中子槍發射中子，把飄來飄去的鈾原子撞開，看它分成兩半、放出熱和 2、3 顆新中子。接著鈾原子擠在一起，一顆中子變兩三顆、再變更多，這就是連鎖反應！用手指拖動控制棒（會吸中子），讓「熱」留在綠色區：太少城市的燈會熄、太多蒸氣壓力太高，安全閥噴氣、自動停機。撐過傍晚的用電高峰，最後一關回到 1942 年芝加哥大學的壁球場，像費米一樣讓第一座反應爐自己撐下去，再把鎘棒插回去。再到地底的超級甜甜圈跑道：抓時機在加速站按加速，把兩束質子推到光速的 99.9999991%，在 ATLAS、CMS、ALICE、LHCb 四個偵測器正面對撞，從噴出的碎片裡找出兩條直直的光，認出希格斯粒子，收集七張原子收集卡。",
    "Step into the atom power house. First fire neutrons from the neutron gun to split drifting uranium atoms, and watch each one break in two, giving off heat and 2 or 3 new neutrons. Then the atoms are packed together, so one neutron becomes two or three and then many more: a chain reaction! Drag the control rods (which soak up neutrons) to keep the heat in the green zone. Too little and the city goes dark; too much and the steam pressure climbs, the safety valve lets off steam and the reactor shuts itself down. Get through the evening rush for power, and in the last level go back to a squash court at the University of Chicago in 1942 to keep the first reactor going on its own like Fermi, then push the cadmium rods back in. Then visit the super donut racetrack underground: time your presses at the booster to push two beams of protons to 99.9999991% of the speed of light, smash them head-on in the ATLAS, CMS, ALICE and LHCb detectors, spot two straight lines of light among the flying pieces to find the Higgs boson, and collect seven atom cards."
  ],
  "keywords": "原子,中子,質子,鈾,鈾-235,核分裂,連鎖反應,控制棒,鎘,硼,核電廠,核能發電,反應爐,蒸氣,渦輪,放射性,鉀-40,香蕉,核融合,太陽,芝加哥一號堆,費米,大型強子對撞機,LHC,CERN,粒子加速器,光速,超導磁鐵,ATLAS,CMS,ALICE,LHCb,希格斯粒子,夸克,atom,neutron,proton,uranium,nuclear fission,chain reaction,control rod,nuclear power,reactor,radioactivity,potassium-40,banana,nuclear fusion,Chicago Pile-1,Fermi,Large Hadron Collider,particle accelerator,Higgs boson,quark",
  "sources": [
    [
      "https://www.nrc.gov/reading-rm/basic-ref/students/science-101/what-is-a-chain-reaction.html",
      "美國核能管制委員會：什麼是連鎖反應，怎麼控制它",
      "US Nuclear Regulatory Commission: what a chain reaction is and how it is controlled"
    ],
    [
      "https://news.uchicago.edu/explainer/first-nuclear-reactor-explained",
      "芝加哥大學：1942 年 12 月 2 日，壁球場裡的第一座核反應爐（大約半瓦）",
      "University of Chicago: the first nuclear reactor, built on a squash court, 2 December 1942 (about half a watt)"
    ],
    [
      "https://www.mcgill.ca/oss/article/you-asked/it-true-banana-radioactive",
      "麥基爾大學：香蕉真的有放射性嗎？（鉀-40）",
      "McGill University: is it true that bananas are radioactive? (potassium-40)"
    ],
    [
      "https://cds.cern.ch/journal/CERNBulletin/2010/14/News%20Articles/1255150?ln=en",
      "CERN：大型強子對撞機的數字（周長、1.9 K、每秒 11,245 圈、光速的 99.9999991%）",
      "CERN: the LHC in numbers (circumference, 1.9 K, 11,245 laps a second, 99.9999991% of light speed)"
    ],
    [
      "https://home.cern/news/press-release/cern/cern-experiments-observe-particle-consistent-long-sought-higgs-boson",
      "CERN 新聞稿：2012 年 7 月 4 日，ATLAS 和 CMS 看到希格斯粒子",
      "CERN press release: on 4 July 2012 ATLAS and CMS observed the Higgs boson"
    ]
  ],
  "podcast": {
    "ep": "EP.93",
    "title": [
      "原子小積木的變身秀：核能是怎麼發電的？",
      "The atom building blocks’ magic show: how does nuclear power make electricity?"
    ],
    "url": "https://play.kidsci.app/ep/93/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "原子能量屋（遊戲的設定，單位是遊戲格和秒）\n第 1 關：6 顆鈾原子散得很開、慢慢飄；8 顆中子撞開 5 顆就過關（5 顆以內 3 顆星）\n中子撞上鈾原子就分裂：放出熱，還放出 2 或 3 顆新中子（各一半機會）\n第 2–4 關：30 顆鈾原子排成 6 × 5；五根控制棒插在中間，碰到的中子會被吸走；中子撞到爐壁有一半機會被彈回來\n每顆球代表一大群鈾原子，分裂後 0.35 秒會有新的補上；啟動中子源每 1.2 秒放出一顆中子\n控制棒每秒最多移動全長的 75%\n功率＝每秒分裂幾次（每秒 50 次＝100）；「熱」大約 1.2 秒跟上功率\n熱超過紅線：蒸氣壓力上升，安全閥噴氣，壓力滿了就自動停機\n點亮以後熱掉到綠色區下面 6 以上、連續 3 秒：城市停電\n過關：熱在綠色區累積 8 秒（第 2 關，綠色區 30–70、紅線 86）、16 秒（第 3 關，綠色區 25–55，傍晚往上移 25、紅線 88）、12 秒（第 4 關，綠色區 12–34、紅線 50，最後要把鎘棒全部插回去）\n3 顆星：安全閥幾乎沒噴氣、燈沒閃\n\n超級甜甜圈跑道\n畫面上繞一圈 7 秒到 3 秒（真的一秒繞 11,245 圈）；速度一格一格是 90%、99%、99.9%……到光速的 99.9999991%（這個最後的數字是真的，前面的格子是遊戲的設定）\n藍點或紅點在加速站（左右大約 21°）裡按加速就加一格；空按 3 次光束跑歪，要重新注入\n對撞：兩束都在偵測器左右大約 24° 以內才撞得到\nATLAS 或 CMS 每次對撞有 1/3 的機會看到希格斯粒子，第 3 次一定看到（遊戲的設定；真的希格斯粒子少見得多）",
    "Atom power house (game settings, in game units and seconds)\nLevel 1: 6 uranium atoms spread far apart and drifting; split 5 with 8 neutrons (5 or fewer for 3 stars)\nA neutron that hits a uranium atom splits it: it gives off heat and 2 or 3 new neutrons (even chance)\nLevels 2–4: 30 uranium atoms in a 6 × 5 grid; five control rods between them soak up any neutron that touches them; a neutron hitting the wall bounces back half the time\nEach ball stands for a crowd of uranium atoms, and a new one fills in 0.35 s after a split; the start-up neutron source gives off one neutron every 1.2 s\nThe rods move at most 75% of their length a second\nPower = splits per second (50 a second = 100); the heat catches up with the power in about 1.2 s\nHeat above the red line: steam pressure rises, the safety valve lets off steam and the reactor shuts down when the pressure is full\nOnce lit, heat more than 6 below the green zone for 3 s in a row: blackout\nTo clear: heat in the green zone for 8 s in total (level 2, zone 30–70, red line 86), 16 s (level 3, zone 25–55, moving up by 25 in the evening, red line 88) or 12 s (level 4, zone 12–34, red line 50, then push the cadmium rods all the way in)\n3 stars: almost no safety-valve steam and no flickering lights\n\nSuper donut racetrack\nOn screen one lap takes 7 s down to 3 s (a real one takes 1/11,245 of a second); the speed steps are 90%, 99%, 99.9%… up to 99.9999991% of light speed (the last figure is real; the steps are game settings)\nPress Boost while a blue or red dot is in the booster (about 21° either side) to add a step; 3 presses with nothing there and the beam goes off course\nCollide: both beams must be within about 24° of the detector\nEach ATLAS or CMS collision has a 1 in 3 chance of showing a Higgs, and the 3rd always does (a game setting; real Higgs bosons are far rarer)"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的核電廠裡有幾千萬億億顆鈾原子，中子跑得非常快，還要靠水或石墨讓中子慢下來才容易撞開鈾-235；真的反應爐能好好控制，也靠一小部分「晚一點才跑出來」的中子，遊戲裡都省略了。遊戲裡的數字（幾顆原子、幾秒、綠色區、紅線）都是遊戲的設定，不是真的溫度或電力。真的核電廠有很多層安全設計，由受過訓練的人員操作，不會讓小朋友用手指控制。芝加哥一號堆連續運轉了多久，不同資料說法不一，這裡不寫。香蕉的放射性非常非常小，吃香蕉很安全。大型強子對撞機的質子不是從慢慢一格一格加速上來的：它們先在一連串比較小的加速器裡加速，送進大環時已經非常接近光速；畫面上的速度格子和「繞一圈幾秒」都是為了讓孩子看得到。真的對撞機裡每一束有很多「質子團」，每秒對撞的次數不同年代、不同資料說法不一（節目說每秒六億次），所以這裡只說「每秒好幾億次」或不寫。超導電纜「可以繞地球幾圈」的說法，各資料算的是電纜還是更細的線不一樣，這裡不寫。希格斯粒子一出現就會變成別的粒子，「變成兩個光子」只是其中一種，而且非常少見。",
    "This is a simplified model to build intuition. A real power plant holds an unimaginable number of uranium atoms, its neutrons move extremely fast, and water or graphite is needed to slow them down so they split uranium-235 more easily; real reactors can be controlled partly thanks to a small share of neutrons that come out a little later. None of that is in the game. The game's numbers (how many atoms, seconds, green zone and red line) are game settings, not real temperatures or power. Real nuclear plants have many layers of safety systems and are run by trained staff, not by a child's finger. Sources differ on exactly how long Chicago Pile-1 ran on 2 December 1942, so no figure is given. A banana's radioactivity is extremely small and bananas are perfectly safe to eat. Protons in the Large Hadron Collider are not sped up from slow step by step: they are first accelerated in a chain of smaller machines and are already very close to light speed when they enter the big ring. The speed steps and lap times on screen are just to make it visible. Each real beam is made of many bunches of protons, and the number of collisions per second differs between years and sources (the episode says 600 million), so the game only says “hundreds of millions” or leaves it out. Claims about the superconducting cable “wrapping round the Earth” count different things (cable or the much finer strands) in different sources, so they are left out. A Higgs boson turns into other particles at once; two photons is only one of the ways, and it is very rare."
  ]
};
