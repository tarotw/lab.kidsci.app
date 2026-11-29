window.CONFIG={
  "id": "K09",
  "path": "moonface",
  "status": "complete",
  "topic": "space",
  "icon": "🌗",
  "title": [
    "月亮變臉秀：永遠看不到的背面",
    "The Moon's changing face and its hidden side"
  ],
  "question": [
    "月亮為什麼一下圓、一下彎？我們為什麼永遠看不到月亮的背面？讓月亮一邊繞地球一邊轉、守住背面，再到天文台把月亮拖到對的月相，就知道了！",
    "Why does the Moon change shape, and why can we never see its far side? Spin the Moon as it circles Earth to keep its far side hidden, then drag it into the right phase at the observatory to find out!"
  ],
  "extras": [
    "moonface-model.js",
    "moonface.css",
    "moonface.js"
  ],
  "date": "2026-11-28",
  "description": [
    "月亮自己繞著地球走，你按住按鈕讓它自轉：繞一整圈，地球上的小朋友只能看到笑臉，不能看到背面！轉太慢臉被甩在後面、轉太快轉過頭，都會被看到「後腦勺」。四關由簡到難：慢慢繞、越跑越快、橢圓軌道（近地球跑得快、遠了跑得慢），最後一關是嫦娥四號降落在背面，要讓著陸器一直對準鵲橋中繼衛星，把照片傳回地球。過關拿星星和月球背面紀錄卡。第二個玩法是月相天文台：訂單一張張來，在時間內把月亮拖到會看到上弦月、滿月、殘月……的位置，收齊八種月相。",
    "The Moon travels round the Earth on its own, and you hold a button to make it spin: for a whole trip, the child on Earth may only see its smiling face, never the far side! Spin too slowly and the face gets left behind; too fast and it spins past. Either way Earth sees the back of its head. Four levels get harder: nice and slow, faster and faster, an oval orbit (fast near Earth, slow far away), and finally Chang'e 4 landing on the far side, where the lander must stay pointed at the Queqiao relay satellite to send its photos home. Earn stars and far-side record cards. The second game is the Moon-phase observatory: orders arrive one by one, and you drag the Moon to where Earth sees a first quarter, full Moon, waning crescent and more before time runs out, collecting all eight phases."
  ],
  "keywords": "月亮,月球,月相,新月,眉月,上弦月,滿月,下弦月,殘月,凸月,潮汐鎖定,同步自轉,月球背面,嫦娥四號,鵲橋中繼衛星,月球三號,阿波羅8號,橢圓軌道,天秤動,月球遠離地球,雷射測距,阿波羅,寧靜海,好奇號,科學好好聽,Moon,Moon phases,new Moon,crescent,first quarter,full Moon,last quarter,gibbous,tidal locking,synchronous rotation,far side of the Moon,Chang'e 4,Queqiao,Luna 3,Apollo 8,elliptical orbit,libration,Moon receding,lunar laser ranging,Apollo,Sea of Tranquility",
  "sources": [
    [
      "https://moon.nasa.gov/moon-in-motion/overview",
      "NASA：月亮怎麼動（潮汐鎖定，大約 27.3 天自轉一圈也繞地球一圈）",
      "NASA: the Moon in motion (tidal locking: it spins once and orbits once in about 27.3 days)"
    ],
    [
      "https://svs.gsfc.nasa.gov/10836",
      "NASA 科學視覺化工作室：月亮的晃動（軌道是橢圓、速度會變，前前後後看得到大約 59% 的月面）",
      "NASA Scientific Visualization Studio: Moon wobble (an oval orbit with changing speed lets us see about 59% of the surface)"
    ],
    [
      "https://www.planetary.org/space-missions/change-4",
      "行星學會：嫦娥四號和玉兔二號（2019 年 1 月 3 日第一次降落在月球背面，靠鵲橋中繼衛星傳訊）",
      "The Planetary Society: Chang'e-4 and Yutu-2 (the first far-side landing on 3 January 2019, relayed through Queqiao)"
    ],
    [
      "https://www.nasa.gov/missions/apollo/part-3-apollo-8-the-far-side/",
      "NASA：阿波羅 8 號繞到月球背面（第一批親眼看到背面的人）",
      "NASA: Apollo 8, the far side (the first people to see it with their own eyes)"
    ],
    [
      "https://science.nasa.gov/moon/moon-phases/",
      "NASA：月相（亮的一半朝著太陽，八種月相大約每 29.5 天輪一次）",
      "NASA: Moon phases (the sunlit half, and eight phases about every 29.5 days)"
    ],
    [
      "https://www.jpl.nasa.gov/news/apollo-11-experiment-continues-to-return-valuable-data/",
      "NASA JPL：阿波羅 11 號留下的雷射反射鏡，量出月亮每年遠離地球大約 3.8 公分",
      "NASA JPL: the Apollo 11 laser reflector shows the Moon moving away by about 3.8 cm a year"
    ]
  ],
  "podcast": {
    "ep": "好奇號・太陽系 2",
    "title": [
      "好奇號登月！月亮的身世、變臉秀和離家出走的秘密",
      "The Curiosity lands on the Moon! Where the Moon came from, its changing face and the secret of it leaving home"
    ],
    "url": "https://play.kidsci.app/ep/hs2/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "守住背面\n臉偏離「正對地球」的角度 = 月亮自己轉了多少 − 月亮繞地球走了多少\n按住：月亮自轉的速度 = 平均繞行速度 × 2（第 1 關）、× 2.4（第 2 關）、× 3.2（第 3 關）、× 2.6（第 4 關）；放開：不轉\n臉偏不到 25° 是綠色；偏超過 90°（第 1 關）或 70°（第 2、4 關）、60°（第 3 關），地球就看到背面，這一次失敗\n第 1 關：繞一圈 20 秒；第 2 關：繞兩圈，從 15 秒一圈越跑越快到 6 秒一圈\n第 3 關：橢圓軌道（離心率 0.45），用克卜勒方程式算位置：近地點跑得比平均快大約 3 倍、遠地點只有大約 0.4 倍\n第 4 關：橢圓軌道（離心率 0.2）；臉偏 25° 以內，背面的著陸器才對得到鵲橋，每對準 1 秒傳回 1 張照片，要 12 張\n星星：臉在綠色裡的時間 85% 以上三顆、60% 以上兩顆，過關至少一顆\n以上秒數、角度、倍數都是遊戲的設定\n真的月亮：自轉一圈和繞地球一圈都大約 27.3 天；軌道離心率大約 0.055\n\n月相天文台\n看到亮的比例 =（1 − cos 角度）÷ 2，角度是「太陽—地球—月亮」從新月開始算\n新月 0°、眉月 45°、上弦月 90°、盈凸月 135°、滿月 180°、虧凸月 225°、下弦月 270°、殘月 315°\n離月相角度 10° 以內、停住 0.45 秒就算拍照交貨\n第 k 張訂單的時間 = 12 − 0.8 × k 秒，最少 6 秒；漏掉 3 張天文台就關門（這些都是遊戲的設定）\n一輪月相大約 29.5 天，相簿上的「第幾天」是用角度換算的大約天數",
    "Hide the far side\nHow far the face is turned from Earth = how much the Moon has spun − how far it has travelled round the Earth\nHolding: the Moon spins at its average orbit speed × 2 (level 1), × 2.4 (level 2), × 3.2 (level 3), × 2.6 (level 4); let go: no spin\nWithin 25° is green; beyond 90° (level 1), 70° (levels 2 and 4) or 60° (level 3) Earth sees the far side and the run fails\nLevel 1: one trip in 20 seconds. Level 2: two trips, speeding up from 15 seconds a trip to 6\nLevel 3: an oval orbit (eccentricity 0.45) worked out with Kepler's equation: about 3 times the average speed near Earth and only about 0.4 times far away\nLevel 4: an oval orbit (eccentricity 0.2); only within 25° can the far-side lander reach Queqiao, sending 1 photo per second on target, 12 needed\nStars: face in the green 85%+ of the time for three, 60%+ for two, at least one for clearing\nAll these seconds, angles and multiples are game settings\nThe real Moon spins once and orbits once in about 27.3 days each; its orbit's eccentricity is about 0.055\n\nMoon-phase observatory\nFraction seen lit = (1 − cos angle) ÷ 2, where the angle is Sun–Earth–Moon counted from new Moon\nNew 0°, waxing crescent 45°, first quarter 90°, waxing gibbous 135°, full 180°, waning gibbous 225°, last quarter 270°, waning crescent 315°\nWithin 10° of a phase, holding still for 0.45 s takes the photo and delivers the order\nOrder k gets 12 − 0.8 × k seconds, at least 6; miss 3 orders and the observatory closes (all game settings)\nA full round of phases takes about 29.5 days; the “day” in the album is converted from the angle"
  ],
  "limit": [
    "這是幫助理解的簡化模型，大小和距離都沒有照比例：真的太陽遠得多、大得多，月亮離地球也比畫面上遠很多。真的月亮不用人去轉：地球的引力在很久以前就把它「鎖」成自轉和繞行一樣快（潮汐鎖定），自轉的速度幾乎不變。遊戲裡讓你按住才轉、放開就停，是為了讓你親手找出「要轉多快」。真的月亮軌道只有一點點橢圓（離心率大約 0.055），第 3、4 關故意畫得扁很多，才看得出近的時候快、遠的時候慢；也因為這樣，真的月亮的臉會左右晃一點點（天秤動），從地球前前後後總共看得到大約 59% 的月面，不是剛好一半。第 4 關「臉偏太多，著陸器就對不到鵲橋」是遊戲的規則：真的月亮不會晃那麼多，鵲橋在地月 L2 點附近繞著大圈圈飛，大約離月亮 6 萬 5 千公里，同時看得到背面和地球，幾乎可以一直傳話；照片張數也是遊戲的設定。月相的名字和亮在哪一邊，是照台灣（北半球）看到的樣子；在南半球，左右會反過來。月亮表面暗暗的「海」是古老的熔岩平原，這裡把它們畫得有一點像一張臉，方便看出月亮有沒有轉；背面的「另一張臉」是為了好玩畫的，真的背面幾乎沒有大片的海、坑洞很多。望遠鏡裡為了看清楚臉，在守住背面的玩法把整個月亮都照亮了，沒有畫出月相。月亮每年遠離大約 3.8 公分是現在的速度，過去幾十億年並不是一直都這麼快。",
    "This is a simplified model to build intuition, and sizes and distances are not to scale: the real Sun is much farther away and much bigger, and the Moon is much farther from Earth than shown. Nobody has to spin the real Moon: long ago Earth's gravity locked it so that it spins exactly as fast as it orbits (tidal locking), and its spin speed hardly changes. In the game it only spins while you hold the button, so that you can discover for yourself how fast it has to turn. The real orbit is only slightly oval (eccentricity about 0.055); levels 3 and 4 make it much more oval so you can see it moving fast when close and slowly when far. Because of this, the real Moon's face wobbles a little (libration), and over time we can see about 59% of its surface from Earth, not exactly half. In level 4, “turn too far and the lander loses Queqiao” is a game rule: the real Moon does not wobble that much, and Queqiao flies a big loop near the Earth–Moon L2 point, about 65,000 km beyond the Moon, where it can see both the far side and Earth and relay almost all the time; the number of photos is also a game setting. Phase names and which side is lit follow the view from Taiwan (the northern hemisphere); in the southern hemisphere left and right are swapped. The dark “seas” on the Moon are ancient lava plains, drawn here to look a little like a face so you can tell whether the Moon has turned. The “other face” on the far side is just for fun: the real far side has hardly any large seas and is covered in craters. In the spinning game the whole Moon is shown lit inside the telescope so the face is easy to see, without phases. The Moon's drift of about 3.8 cm a year is today's rate; it has not always been this fast over billions of years."
  ]
};
