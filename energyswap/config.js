window.CONFIG={
  "id": "I14",
  "path": "energyswap",
  "status": "complete",
  "topic": "physics",
  "icon": "🔋",
  "title": [
    "能量變身大接力",
    "The great energy relay"
  ],
  "question": [
    "彈簧、滾動的球、電、光、聲音……能量一直變身，卻從來不會不見。那為什麼接力越長，最後能用的能量越少？蓄好能量、抓準時機接力，看看熱都跑到哪裡去了！",
    "A spring, a rolling ball, electricity, light, sound… energy keeps changing form but never disappears. So why is there less energy to use at the end of a longer relay? Store the energy, relay it on time and find out where the heat goes!"
  ],
  "extras": [
    "energyswap-model.js",
    "energyswap.css",
    "energyswap.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次能量接力的指揮：按住把彈簧壓緊、把球拉高、讓陽光照進蘋果樹、讓河水裝滿水壩，在綠色的時候放開；能量一路變身（彈力位能、位能、動能、電能、光能、聲能、化學能），每到一站，在圈圈縮到中心時按「接力！」。左上角的能量帳本會一直算給你看：有用的能量加上漏掉的熱，永遠等於一開始的能量。蓄太多會爆掉、太少或接得不準就不夠、沒接到能量就全部變成熱散掉；還要選近路還是遠路，最後回到 1882 年的第一座愛迪生水力發電廠。再坐能量時光機：從火堆、牛拉犁、風車、蒸汽機、石油、核能到再生能源，替每個時代選對能量完成任務，最後回到你家把沒人用的電器關掉，收集五張能量紀錄卡。",
    "Be the conductor of an energy relay. Hold to squeeze a spring, lift a ball, let sunlight into an apple tree or fill a dam, and let go in the green. The energy changes form along the way (elastic, height, motion, electric, light, sound and chemical energy), and at each stop you press “Relay!” as the ring shrinks to the centre. The energy ledger keeps count: useful energy plus leaked heat always equals what you started with. Store too much and it breaks, too little or sloppy timing and there is not enough, miss a stop and it all turns into heat. Choose the short or the long way, then go back to 1882 and the first Edison hydroelectric plant. Then ride the energy time machine from campfires, ox ploughs, windmills, steam engines, oil and nuclear power to renewable energy, choosing the right energy for each era, and finish at home by switching off gadgets nobody is using. Collect five energy record cards."
  ],
  "keywords": "能量,能量守恆,焦耳,動能,位能,熱能,光能,聲能,電能,化學能,能量轉換,發電機,水力發電,蒸汽機,瓦特,工業革命,石油,核能,再生能源,太陽能,風力,省電,LED,energy,conservation of energy,joule,kinetic energy,potential energy,heat,energy transformation,generator,hydroelectric,steam engine,James Watt,renewable energy,solar power,saving energy",
  "sources": [
    [
      "https://eia.gov/kids/what-is-energy/laws-of-energy.php",
      "美國能源資訊署（兒童版）：能量不會被創造也不會消失，只會改變形式；燈的電大多變成熱",
      "U.S. Energy Information Administration (Energy Kids): energy is neither created nor destroyed, it only changes form; most of a lamp's electricity becomes heat"
    ],
    [
      "https://www.aps.org/apsnews/2015/06/joule-mechanical-equivalent-heat",
      "美國物理學會：1845 年焦耳用往下掉的重物轉動水裡的槳輪，讓水變熱",
      "American Physical Society: in 1845 Joule used falling weights to turn a paddle wheel in water and warm it"
    ],
    [
      "https://blog.sciencemuseum.org.uk/james-watt-and-the-separate-condenser",
      "英國科學博物館：1769 年 1 月 5 日瓦特的「分開的冷凝器」拿到專利，省下很多煤",
      "Science Museum: James Watt's separate condenser was patented on 5 January 1769 and saved a great deal of coal"
    ],
    [
      "https://www.asce.org/about-civil-engineering/history-and-heritage/historic-landmarks/vulcan-street-plant",
      "美國土木工程師學會：1882 年 9 月 30 日，阿普爾頓的火神街水力發電廠開始運轉",
      "American Society of Civil Engineers: the Vulcan Street hydroelectric plant in Appleton began operating on 30 September 1882"
    ],
    [
      "https://www.energy.gov/energysaver/led-lighting",
      "美國能源部：舊燈泡約 90% 的能量變成熱，LED 至少省 75% 的電",
      "U.S. Department of Energy: incandescent bulbs give off about 90% of their energy as heat; LEDs use at least 75% less energy"
    ]
  ],
  "podcast": {
    "ep": "EP.75",
    "title": [
      "變身大師：無所不在的能量世界",
      "Master of disguise: the world of energy all around us"
    ],
    "url": "https://play.kidsci.app/ep/75/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "能量接力（遊戲的設定，單位是「遊戲焦耳」，不是真的機器）\n按住蓄能量：每秒加 40～52（看關卡），綠區 70～100，超過 100 是紅區，放開就失敗；蓄到 115 還不放開也會爆掉\n太陽那一關：雲擋住太陽時，每秒只加原本的一成；9 秒後太陽下山，自動放開\n每變身一次（放開那一下也算一次），最多留下 8 成，至少 2 成變成熱\n接力的時機（和能量到站差幾秒）：0.08 秒內「完美」×1、0.17 秒內「很好」×0.92、0.3 秒內「還可以」×0.78；太晚就斷掉，能量全部變成熱（第 5 關的時間窗再小一點）\n最後留下的＝蓄的能量 × 0.8 的「變身次數」次方 × 每一站的時機分數\n帳本：有用的 ＋ 熱 ＝ 一開始蓄的能量（能量守恆）\n各關需要：第 1 關 30（變身 2 次）、第 2 關 28（3 次）、第 3 關 33（近路 3 次、遠路 5 次：100 × 0.8⁵ ≈ 32.8，遠路怎樣都不夠）、第 4 關 24（4 次）、第 5 關 32（3 次，比較快）\n星星：成功 1 顆；留下的比需要的多 2 成再 1 顆；每一站都「完美」再 1 顆\n\n1 焦耳大約是把一顆 100 公克的小蘋果舉高 1 公尺（0.1 公斤 × 9.8 × 1 公尺 ≈ 1 焦耳）\n\n珍惜能源小遊戲（遊戲設定）：20 秒內，大約每 1.15 秒會有一個沒人用的電器自己打開；每個開著沒人用的電器每秒浪費 2.5，浪費超過 100 就失敗",
    "Energy relay (game settings, in “game joules”, not real machines)\nHold to store: 40–52 a second depending on the level; green is 70–100, above 100 is red and letting go there fails; holding until 115 also breaks it\nSun level: while a cloud covers the Sun you only get a tenth as much; after 9 seconds the Sun sets and it lets go by itself\nEvery change of form (including letting go) keeps at most 80%: at least 20% becomes heat\nRelay timing (seconds from the energy's arrival): within 0.08 “Perfect” ×1, within 0.17 “Great” ×0.92, within 0.3 “OK” ×0.78; later than that the relay breaks and all the energy turns into heat (the window is a little smaller on level 5)\nEnergy left at the end = energy stored × 0.8 to the power of the number of changes × each stop's timing score\nLedger: useful + heat = energy stored (conservation of energy)\nNeeded: level 1 30 (2 changes), level 2 28 (3), level 3 33 (short way 3 changes, long way 5: 100 × 0.8⁵ ≈ 32.8, so the long way can never make it), level 4 24 (4), level 5 32 (3, faster)\nStars: 1 for success, 1 more if you have 20% more than needed, 1 more if every stop is “Perfect”\n\n1 joule is about lifting a small 100-gram apple by 1 metre (0.1 kg × 9.8 × 1 m ≈ 1 J)\n\nPower-saving mini game (game settings): for 20 seconds, a gadget nobody is using switches itself on about every 1.15 seconds; each one left on wastes 2.5 a second, and more than 100 wasted means you fail"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的機器每一種漏掉的熱差很多：大型發電機可以把大部分的動能變成電，太陽能板大約只把五分之一左右的陽光變成電，舊的燈泡大約 9 成變成熱；遊戲為了讓孩子數「變身幾次」，每一次都用同一個 2 成。「接力的時機」也是遊戲加上去的規則，真的機器是靠設計、潤滑和保養來少漏一點熱。「熱」不是真的消失，只是散到四周、變得很難再拿來用。1882 年火神街發電廠的日期依美國土木工程師學會的資料；它是不是「世界第一座」水力發電站，各方說法不一，美國機械工程師學會比較保守地說它是「第一座供應一群民眾和商家用電的愛迪生水力中央電廠」，遊戲只說「第一座愛迪生水力發電廠」。時光機的年代（例如核電大約從 1950 年代開始用來發電）是大概的時間，每個地方不一樣；瓦特改良的蒸汽機能省多少煤，各來源說法不一，這裡不寫數字。插座、電線和電器內部很危險，小朋友不要自己拆開或亂插。",
    "This is a simplified model to build intuition. Real machines lose very different amounts of heat: big generators turn most motion energy into electricity, solar panels turn only about a fifth of sunlight into electricity, and old-style bulbs lose about 90% as heat. So that children can count “how many changes”, the game uses the same 20% every time. “Relay timing” is also a game rule; real machines leak less heat through good design, lubrication and maintenance. The heat does not truly disappear: it spreads into the surroundings, where it is hard to use again. The 1882 date of the Vulcan Street Plant follows the American Society of Civil Engineers. Whether it was the world's first hydroelectric station is disputed; the American Society of Mechanical Engineers more cautiously calls it the first Edison hydroelectric central station serving a system of private and commercial customers, so the game says “the first Edison hydroelectric plant”. The time-machine dates (for example nuclear power from about the 1950s) are approximate and differ from place to place; sources disagree on how much coal Watt's engine saved, so no figure is given. Sockets, wires and the insides of appliances are dangerous: children must never open them or plug things in on their own."
  ]
};
