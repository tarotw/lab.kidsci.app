window.CONFIG={
  "id": "B19",
  "path": "titanoboa",
  "status": "complete",
  "topic": "animal",
  "icon": "🐍",
  "title": [
    "泰坦巨蟒：比公車還長的化石溫度計",
    "Titanoboa: the bus-length snake that became a fossil thermometer"
  ],
  "question": [
    "六千萬年前有一條比公車還長的蛇。科學家只拿到幾節脊椎骨，怎麼知道牠有多長，還算出那時候的熱帶有多熱？",
    "Sixty million years ago there was a snake longer than a bus. Scientists only found some of its backbones, so how did they work out its length, and even how hot the tropics were back then?"
  ],
  "extras": [
    "titanoboa-model.js",
    "titanoboa.css",
    "titanoboa.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次古生物學家：在哥倫比亞的煤礦用卡尺量一節泰坦巨蟒的脊椎骨，推算整條蛇有多長，猜猜看牠和公車、網紋蟒、綠水蟒比起來有多大；再拉動溫度計，看冷血的大蛇在多熱的地方才長得到 13 公尺，破解古新世南美洲的溫度。接著變成泰坦巨蟒，在沼澤裡試著爬上岸、躲在水面下埋伏，抓肺魚、纏住塞雷洪鱷，還要認出咬不動的鄰居巨型煤龜。",
    "Be a palaeontologist: in a Colombian coal mine, measure a Titanoboa backbone with callipers, work out how long the whole snake was and guess how it compares with a bus, a reticulated python and a green anaconda. Then drag a thermometer to see how warm it must be for a cold-blooded snake to reach 13 metres, and crack the temperature of Palaeocene South America. Next become Titanoboa in a swamp: try crawling onto land, lie in ambush just under the water, catch lungfish, squeeze a Cerrejonisuchus crocodile and recognise the giant coal turtle you can't bite."
  ],
  "keywords": "泰坦巨蟒,史前巨蛇,古新世,塞雷洪煤礦,哥倫比亞,化石,脊椎骨,古氣候,溫室地球,變溫動物,冷血動物,代謝,絞殺,蟒蛇,塞雷洪鱷,巨型煤龜,肺魚,網紋蟒,綠水蟒,Titanoboa,Titanoboa cerrejonensis,giant snake,Paleocene,Cerrejón,Colombia,fossil,vertebra,palaeoclimate,greenhouse Earth,ectotherm,cold-blooded,metabolism,constriction,boa,Cerrejonisuchus,Carbonemys,lungfish,reticulated python,green anaconda",
  "sources": [
    [
      "https://repository.si.edu/items/072379d2-d5cb-4e86-9652-fecf24963f6b",
      "Head 等（2009，《自然》）：古新世熱帶的巨蟒，透露赤道比現在熱",
      "Head et al. (2009, Nature): a giant boid snake from the Palaeocene tropics reveals hotter equatorial temperatures"
    ],
    [
      "https://www.npr.org/2009/02/05/100262412/1-ton-snakes-once-slithered-in-the-tropics",
      "NPR：一公噸的巨蛇曾經在熱帶游動（脊椎骨大約 5 吋寬）",
      "NPR: 1-ton snakes once slithered in the tropics (backbones about 5 inches across)"
    ],
    [
      "https://www.floridamuseum.ufl.edu/science/ancient-crocodile-relative-likely-food-source-for-titanoboa",
      "佛羅里達自然史博物館：大約 2 公尺的塞雷洪鱷，可能是泰坦巨蟒的食物",
      "Florida Museum: Cerrejonisuchus, about 2 metres long, was likely food for Titanoboa"
    ],
    [
      "https://cob.silverchair.com/jeb/article-pdf/218/14/2279/1912498/jeb121384.pdf",
      "Boback 等（2015，《實驗生物學期刊》）：蛇纏繞會讓獵物的血液循環很快停住",
      "Boback et al. (2015, Journal of Experimental Biology): snake constriction rapidly induces circulatory arrest"
    ]
  ],
  "podcast": {
    "ep": "SP.63",
    "title": [
      "穿越六千萬年的綠色夢魘：解密「泰坦巨蟒」的絞殺神力、史前巨鱷獵殺戰與超級溫室地球之謎",
      "A green nightmare from sixty million years ago: Titanoboa's squeezing power, the hunt for ancient crocodiles and the mystery of a greenhouse Earth"
    ],
    "url": "https://play.kidsci.app/ep/s63/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "化石溫度計\n泰坦巨蟒最大的脊椎骨大約 12.7 公分（5 吋）寬，是現代最大水蟒的兩倍多；遊戲裡水蟒的脊椎畫成大約 5.5 公分\n遊戲規則：身長（公尺）≈ 最寬那節脊椎（公分）× 1，所以 12.7 公分 → 大約 13 公尺\n比一比：公車大約 12 公尺、網紋蟒可靠量到的最長野外紀錄大約 7 公尺、綠水蟒很少超過 6 公尺\n猜的長度在答案 1 公尺內算「神準」，3 公尺內算「很接近」\n溫度曲線：最長身長 = 13 公尺 × e^(0.124 ×（溫度 − 30 到 34°C）)，這條曲線是遊戲畫的，只對上兩個點：大約 27°C 時最長大約 7 公尺，13 公尺需要至少 30–34°C\n拉到 30–34°C 之間就算破解；高於 34°C 也撐得起，但題目問的是「至少要多熱」\n代謝快慢：每升高 10°C 大約變 2 倍（Q10 ≈ 2）\n\n沼澤生存\n在陸地上只剩水裡 18% 的速度，力氣每秒少 0.24（滿的是 1），用完就滑回水裡；回到水裡每秒恢復 0.4\n停在水面附近不動，隱身每秒增加 0.55；動得快就會被發現\n出擊時頭要離獵物夠近；肺魚要隱身 25% 以上，塞雷洪鱷要 65% 以上；巨型煤龜咬不動\n纏住鱷魚後按 5 次「纏緊」，每次讓血流少 20%，沒按的時候每秒鬆掉 12%\n過關：上岸 1.5 秒、抓到 3 條肺魚、纏住 1 隻塞雷洪鱷",
    "Fossil thermometer\nTitanoboa's largest backbones are about 12.7 cm (5 inches) wide, more than twice those of the biggest modern anaconda; in the game the anaconda backbone is drawn about 5.5 cm\nGame rule: body length (m) ≈ width of the widest backbone (cm) × 1, so 12.7 cm → about 13 m\nCompare: a bus is about 12 m, the longest reliably measured wild reticulated python is about 7 m, and green anacondas rarely exceed 6 m\nA guess within 1 m of the answer is a bullseye; within 3 m is close\nTemperature curve: longest length = 13 m × e^(0.124 × (temperature − 30 to 34 °C)). The curve is drawn for the game and only matches two points: at about 27 °C the longest is about 7 m, and 13 m needs at least 30–34 °C\nDragging to between 30 and 34 °C cracks it; above 34 °C is also warm enough, but the question asks for the minimum\nMetabolic speed: about twice as fast for every 10 °C warmer (Q10 ≈ 2)\n\nSwamp survival\nOn land you move at only 18% of your water speed and lose 0.24 strength a second (full is 1); at zero you slide back into the water; in water you regain 0.4 a second\nStaying still near the surface adds 0.55 stealth a second; moving fast gets you spotted\nTo strike, your head must be close to the prey; lungfish need 25% stealth or more and Cerrejonisuchus 65% or more; the giant coal turtle can't be bitten\nAfter grabbing a crocodile, press Squeeze 5 times; each press cuts blood flow by 20%, and the grip loosens 12% a second when you stop\nTo finish: 1.5 seconds on land, 3 lungfish and 1 Cerrejonisuchus"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真正的研究是拿泰坦巨蟒的脊椎骨，和現代蟒蚺類「脊椎在身體哪個位置、有多大、整條蛇多長」的關係來推算，得到大約 13 公尺（之後也有大約 12.8 到 14.3 公尺的估計）、大約 1,135 公斤；遊戲裡「公分 × 1 ＝ 公尺」只是方便計算的規則。用體型推算溫度的方法有爭議：有科學家認為這麼大的蛇可以靠行為調節體溫，或代謝和體型的關係算法不同，推出來的溫差可能比較小，所以 30–34°C 是一個研究的推估，不是溫度計直接量到的。遊戲裡的溫度曲線是照這兩個數字畫的示意。沼澤遊戲裡的速度、力氣、隱身和纏幾下都是遊戲的設定；泰坦巨蟒的頭骨和牙齒研究顯示牠可能主要吃魚，會不會吃塞雷洪鱷是研究人員的推測，還沒有直接證據。蛇纏繞讓血液循環停住，是用現代的蚺和大鼠做的研究，我們推想泰坦巨蟒也類似。",
    "This is a simplified model to build intuition. The real study compared Titanoboa's backbones with how backbone size, position along the body and total length relate in living boas and pythons, giving about 13 m (later estimates range from about 12.8 to 14.3 m) and about 1,135 kg. In the game, “cm × 1 = m” is just a handy rule. Using body size to estimate temperature is debated: some scientists argue a snake this large could control its body temperature by behaviour, or that metabolism scales differently, which would make the temperature difference smaller. So 30–34 °C is a research estimate, not a thermometer reading, and the game's temperature curve is an illustration drawn through those numbers. In the swamp game, speed, strength, stealth and the number of squeezes are game settings. Studies of Titanoboa's skull and teeth suggest it mainly ate fish; whether it ate Cerrejonisuchus is the researchers' suggestion, with no direct evidence yet. The finding that constriction stops blood circulation comes from studies of modern boas and rats, and we assume Titanoboa was similar."
  ]
};
