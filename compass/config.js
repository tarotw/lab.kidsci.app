window.CONFIG={
  "id": "I09",
  "path": "compass",
  "status": "complete",
  "topic": "physics",
  "icon": "🧭",
  "title": [
    "磁鐵的隱形手",
    "The magnet's invisible hand"
  ],
  "question": [
    "磁鐵不用碰到東西，就能吸、也能推！拖著磁鐵、翻面換 N 極和 S 極，把鐵珠和磁鐵球送回家、讓磁浮列車衝上時速 500 公里，再自己做一個會找北方的指南針。",
    "A magnet can pull and push without touching anything! Drag a magnet and flip between N and S to bring a steel ball and a magnet ball home, race a maglev train past 500 km/h, then make your own compass that finds north."
  ],
  "extras": [
    "compass-model.js",
    "compass.css",
    "compass.js"
  ],
  "date": "2026-11-28",
  "description": [
    "按住畫面放下磁鐵、拖著走：鐵珠會跟過來，可是靠太近就「啪」一聲黏住；磁鐵球要看極，N 對 N 推開、N 對 S 吸住，玻璃車庫只能從外面推進去。再當一次磁浮列車的司機，列車的磁鐵一越過線圈就翻面，讓後面的 N 推、前面的 S 吸，衝上時速 500 公里，挑戰 2015 年 603 公里的世界紀錄。第二個玩法自己做指南針：用磁鐵試試鐵、鎳、鋁、銅、塑膠誰會被吸，往同一個方向磨鐵針讓小磁區排整齊，放在水上的葉子找北方，最後加熱到 770 度看磁性消失，收集五張磁力紀錄卡。",
    "Press to put the magnet down and drag it: the steel ball follows, but get too close and it snaps on. The magnet ball depends on the pole: N meets N and it is pushed away, N meets S and it sticks, and the glass garage can only be filled by pushing from outside. Then drive a maglev: flip the coils each time the train's magnet passes one so the N behind pushes and the S ahead pulls, race past 500 km/h and chase the 603 km/h world record set in 2015. In the second game, make a compass: test which of iron, nickel, aluminium, copper and plastic a magnet pulls, rub a needle in one direction so its tiny domains line up, float it on a leaf to find north, then heat it to 770 °C and watch the magnetism vanish. Collect five magnet record cards."
  ],
  "keywords": "磁鐵,磁力,N極,S極,同極相斥,異極相吸,指南針,羅盤,地磁,地球磁場,磁區,居禮溫度,鐵,鈷,鎳,鋁,銅,天然磁石,磁浮列車,L0,電磁鐵,萍洲可談,magnet,magnetism,north pole,south pole,like poles repel,opposite poles attract,compass,Earth's magnetic field,magnetic domains,Curie point,iron,cobalt,nickel,lodestone,maglev,electromagnet",
  "sources": [
    [
      "https://www.guinnessworldrecords.com/world-records/fastest-maglev-train/",
      "金氏世界紀錄：2015 年 4 月 21 日，L0 系列磁浮列車在山梨實驗線跑出時速 603 公里",
      "Guinness World Records: on 21 April 2015 the L0 Series maglev reached 603 km/h on the Yamanashi test line"
    ],
    [
      "https://science.howstuffworks.com/engineering/structural/maglev-train.htm",
      "HowStuffWorks：磁浮列車的線圈不停換 N、S，前面吸、後面推",
      "HowStuffWorks: a maglev's guideway coils keep swapping N and S, pulling from ahead and pushing from behind"
    ],
    [
      "https://www.britannica.com/science/Curie-point",
      "大英百科：鐵的居禮溫度大約攝氏 770 度，超過就失去磁性",
      "Britannica: iron's Curie point is about 770 °C, above which it loses its magnetism"
    ],
    [
      "https://en.wikipedia.org/wiki/Zhu_Yu_(author)",
      "維基百科：朱彧《萍洲可談》（約 1119 年）記載船夫陰天看指南針航海",
      "Wikipedia: Zhu Yu's Pingzhou Table Talks (about 1119) records sailors using the compass on cloudy days"
    ]
  ],
  "podcast": {
    "ep": "EP.69",
    "title": [
      "誰在指揮指南針？看不見的磁力魔法",
      "Who is steering the compass? The invisible magic of magnetism"
    ],
    "url": "https://play.kidsci.app/ep/69/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "磁力闖關（遊戲的設定，單位是遊戲格和秒，不是公分）\n磁力大小 = 900 ÷ (1 + (距離 ÷ 70)²)²：離 70 格只剩四分之一、離 140 格只剩 4%（越近越強，而且強得很快）\n鐵珠：N 極、S 極都會吸它；磁鐵球（上面是 N）：同極（N 對 N）推開、異極（N 對 S）吸過來\n吸的時候球離磁鐵中心不到 26 格，就會「啪」一聲黏住（失敗）\n桌面摩擦：速度每秒剩下大約 20%；放開手指＝把磁鐵拿起來，沒有磁力\n星星：第 1、2 關 16 秒內三顆、30 秒內兩顆；第 3 關限時 90 秒，40 秒內三顆、65 秒內兩顆\n\n磁浮列車（遊戲的設定）\n軌道線圈 N、S 交替排；列車的磁鐵是 N。後面那個線圈是 N（推）、前面那個是 S（吸）＝往前；方向反過來就往後拉\n列車的磁鐵一越過線圈中心，就要把所有線圈翻面\n每秒經過 1 個線圈 = 時速 300 公里；線圈推力每秒加速 0.6 個線圈／秒（在線圈正中間最小）；空氣阻力和速度平方成正比\n時速 150 公里以上浮起來（沒有輪子的摩擦）；40 個線圈之內衝到時速 500 公里就過關，550 兩顆星、603 三顆星\n\n做一個指南針（遊戲的設定）\n鐵針裡有 24 個小磁區；往針尖磨一次，每個磁區轉向針尖大約 30%；磨回來會轉向另一邊\n排整齊的程度（0～100%）到 80% 就是夠強的磁鐵；排越整齊吸起越多迴紋針（最多 5 根）\n加熱：200 度以上磁區開始抖，超過鐵的居禮溫度 770 度就整個亂掉",
    "Magnet challenge (game settings, in game units and seconds, not centimetres)\nMagnetic pull = 900 ÷ (1 + (distance ÷ 70)²)²: a quarter at 70 units, 4% at 140 units (stronger when close, and it grows fast)\nSteel ball: both N and S pull it. Magnet ball (N on top): like poles (N to N) push it away, opposite poles (N to S) pull it in\nWhen pulling, a ball closer than 26 units to the magnet's centre snaps on (a fail)\nTable friction: about 20% of the speed is left after each second; lifting your finger picks the magnet up, so there is no pull\nStars: levels 1 and 2, three stars within 16 s and two within 30 s; level 3 has a 90 s limit, three stars within 40 s and two within 65 s\n\nMaglev (game settings)\nThe coils alternate N, S; the train's magnet is N. Coil behind is N (push) and coil ahead is S (pull) = forward; the other way round drags it back\nEach time the train's magnet passes a coil's centre, all the coils must flip\nPassing 1 coil a second = 300 km/h; the coils speed the train up by 0.6 coils per second each second (least at a coil's centre); air drag grows with the square of the speed\nAbove 150 km/h it floats (no wheel friction); reach 500 km/h within 40 coils to clear the level, 550 for two stars, 603 for three\n\nMake a compass (game settings)\nThe needle has 24 tiny domains; each stroke towards the tip turns every domain about 30% of the way towards the tip; rubbing back turns them the other way\nHow well they line up (0–100%) must reach 80% for a strong enough magnet; the better they line up, the more paper clips it lifts (up to 5)\nHeating: above 200 °C the domains start to jiggle, and above iron's Curie point of 770 °C they scramble completely"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的磁力和距離的關係比遊戲的公式複雜，會隨磁鐵的形狀和大小改變；遊戲只保留「越近越強、強得很快」「同極相斥、異極相吸」「鐵 N、S 都吸」。磁浮列車的部分把日本超導磁浮（L0 系列）的推進線圈簡化成一排會翻面的 N、S：真的列車是用交流電自動、非常快地換方向，也不是駕駛員按按鈕，浮起來靠的是另一組線圈；「時速 150 公里以上浮起來、大約 10 公分」依 SCMaglev 的公開資料，時速 500 公里是節目說的速度，也是中央新幹線預計的營運速度。磁區的數量、磨幾次會變磁鐵都是遊戲的設定，真的要磨 20～50 次不等。鋁其實會被磁鐵吸，但弱到看不出來；銅會被非常微弱地推開。「地球北邊藏著大磁鐵的 S 極」是為了說明「異極相吸」的講法：那裡叫做「北磁極」，而且和地理上的北極不在同一個地方，也會慢慢移動。1119 年《萍洲可談》的記載依維基百科朱彧條目，書寫成的年份各家說法略有不同。真的火和高溫很危險，加熱實驗一定要大人陪同，小朋友不要自己用火。",
    "This is a simplified model to build intuition. Real magnetic forces depend on distance in more complicated ways that change with a magnet's shape and size; the game keeps only “stronger when close, and fast”, “like poles repel, opposite poles attract” and “iron is pulled by both N and S”. The maglev part reduces the propulsion coils of Japan's superconducting maglev (L0 Series) to a row of flippable N and S coils: the real train swaps them automatically and very quickly with alternating current, no driver presses a button, and a separate set of coils makes it float. “Floats above 150 km/h, by about 10 cm” follows public SCMaglev data; 500 km/h is the speed in the episode and the planned service speed of the Chuo Shinkansen. The number of domains and how many strokes make a magnet are game settings; real instructions vary from 20 to 50 strokes. Aluminium is in fact pulled by a magnet, but far too weakly to notice, and copper is very weakly pushed away. “The Earth hides the S pole of its magnet in the north” is a way of explaining “opposite poles attract”: that spot is called the north magnetic pole, it is not in the same place as the geographic North Pole, and it slowly moves. The 1119 Pingzhou Table Talks record follows Wikipedia's article on Zhu Yu; sources give slightly different years for when it was written. Real flames and high temperatures are dangerous: heating experiments always need a grown-up, and children must not use fire on their own."
  ]
};
