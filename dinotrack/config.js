window.CONFIG={
  "id": "B14",
  "path": "dinotrack",
  "status": "complete",
  "topic": "animal",
  "icon": "🦕",
  "title": [
    "恐龍腳印偵探",
    "Dinosaur footprint detective"
  ],
  "question": [
    "泥地上一串大腳印：牠的腿有多高？是用走的還是用跑的？拿尺量一量就知道，再看看恐龍骨頭要過幾關才能變成化石！",
    "A line of giant footprints in the mud: how tall were its legs? Was it walking or running? Measure them to find out, then see how many lucky steps a dinosaur bone needs to become a fossil!"
  ],
  "extras": [
    "dinotrack-model.js",
    "dinotrack.css",
    "dinotrack.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次腳印偵探，再變成那隻恐龍！潮水正在漲：先認出是誰的腳印，拖動尺量腳印長度（腿高大約是腳印的 4 倍）和步幅，筆記本算出牠是走還是跑、時速多少。接著按住加速、放開減速，讓速度表的指針停在綠色，每一步才會剛好踩進牠的腳印；走太慢步子太小，跑太快會跨過頭。四關由慢慢走的長脖子、快跑的小獵人、越跑越快的腳印，到最後一關英國的「恐龍高速公路」，有三顆星和紀錄卡。第二個玩法幫一隻倒下的恐龍選擇接下來發生的事，連過五關才會變成被發現的化石，收集六種結局。",
    "Be a footprint detective, then become the dinosaur! The tide is coming in: name the track maker, drag a tape to measure the footprint (leg height is about 4 times its length) and the stride, and the notebook works out whether it walked or ran and how fast. Then hold to speed up and let go to slow down, keeping the speed meter's needle in the green so every step lands in a footprint: too slow and your steps fall short, too fast and you overshoot. Four levels run from a strolling giant and a quick little hunter to tracks that speed up and, finally, Britain's real “dinosaur highway”, with three stars and record cards to collect. In the second activity you choose what happens to a dinosaur that has just died. It takes five lucky steps in a row to become a fossil that someone finds, and there are six endings to collect."
  ],
  "keywords": "恐龍,腳印,足跡化石,步幅,速度,斑龍,蜥腳類,獸腳類,恐龍高速公路,化石,化石怎麼形成,鳥是恐龍,腳印追蹤,遊戲,古生物學,dinosaur,footprint,trackway,stride length,speed,Megalosaurus,sauropod,theropod,dinosaur highway,fossil,fossilization,birds are dinosaurs,track game,paleontology",
  "sources": [
    [
      "https://www.ox.ac.uk/news/2025-01-02-major-new-footprint-discoveries-britain-s-dinosaur-highway",
      "牛津大學：英國「恐龍高速公路」發現大批新腳印（五道足跡、斑龍和蜥腳類交叉）",
      "University of Oxford: major new footprint discoveries on Britain’s “dinosaur highway” (five trackways, Megalosaurus and sauropod tracks crossing)"
    ],
    [
      "https://www.npr.org/2025/01/04/nx-s1-5248283/jurassic-footprints-dinosaur-highway",
      "NPR：斑龍腳印的大小、步幅和估算出來的速度",
      "NPR: the size, stride and estimated speed of the Megalosaurus tracks"
    ],
    [
      "https://www.nature.com/articles/261129a0.pdf",
      "Alexander（1976）《自然》期刊：估算恐龍速度的公式",
      "Alexander (1976), Nature: “Estimates of speeds of dinosaurs”"
    ],
    [
      "https://www.amnh.org/explore/curriculum-collections/dinosaurs-activities-and-lesson-plans/relative-speed-of-dinosaurs",
      "美國自然史博物館：用腳印長和步幅判斷恐龍走多快（教學活動）",
      "American Museum of Natural History: judging dinosaur speed from footprint length and stride (classroom activity)"
    ],
    [
      "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8660891/",
      "Navarro-Lorbés 等（2021）：西班牙拉里奧哈跑得很快的獸腳類足跡",
      "Navarro-Lorbés et al. (2021): fast-running theropod tracks from La Rioja, Spain"
    ],
    [
      "https://www.npr.org/2022/08/25/1119331502/dinosaur-tracks-texas-drought",
      "NPR：2022 年德州乾旱讓河床露出恐龍腳印",
      "NPR: the 2022 Texas drought reveals dinosaur tracks in a riverbed"
    ],
    [
      "https://digitalatlasofancientlife.org/learn/nature-fossil-record/the-process-of-fossilization/",
      "古生物研究所 Digital Atlas of Ancient Life：化石是怎麼形成的",
      "Paleontological Research Institution, Digital Atlas of Ancient Life: the process of fossilization"
    ]
  ],
  "podcast": {
    "ep": "好奇號・恐龍 1",
    "title": [
      "化石偵探營：時光機啟動！恐龍高速公路和琥珀裡的羽毛",
      "Fossil detective camp: start the time machine! The dinosaur highway and feathers in amber"
    ],
    "url": "https://play.kidsci.app/ep/hd1/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "量腳印（R. McNeill Alexander，1976）\n腿（臀部）的高度 ≈ 腳印長 × 4\n步幅＝同一隻腳前後兩個腳印的距離\n速度（公尺／秒）≈ 0.25 × g^0.5 × 步幅^1.67 × 腿高^-1.17，g＝9.81\n步幅 ÷ 腿高：小於 2 是走；2 到 2.9 當作小跑；大於 2.9 當作奔跑\n\n變成恐龍（遊戲的設定）\n同一條公式倒過來用：速度決定步幅。腳落地的位置＝上一個腳印＋這個速度的一步（步幅的一半）\n按住加速、放開減速：每秒增減「該有的速度」的 0.6 倍，速度在該有的 0.3 到 2.1 倍之間\n踩中的範圍：離腳印中心 (0.14 × 一步 + 0.15 × 腳印長) 以內（第 1 關放寬 15%，第 4 關收緊 10%）；速度表的綠色就是踩得中的速度\n踩歪 3 次就失敗；跑太快的小恐龍用慢動作播放（第 2 關 ×0.4、第 3 關 ×0.42），速度表顯示的還是真的速度\n潮水：第 1–4 關分別 45、40、46、36 秒淹到腳印（認錯、量錯不扣時間，但會多花時間）\n三顆星：量得準（沒有認錯、量錯）、踩得準（一個都沒踩歪）、夠快（潮水過 60% 的黃旗前量好）；過關至少一顆\n\n四關（遊戲的設定）\n1 長脖子：腳印 90 公分、步幅 2.6 公尺 → 腿高 3.6 公尺、時速約 3 公里（走）\n2 小獵人：腳印 25 公分、步幅 2.5 公尺 → 腿高 1 公尺、時速約 13 公里（小跑）\n3 加速：腳印 30 公分，步幅從約 1.7 公尺變成約 3.7 公尺 → 時速約 5 公里加速到約 20 公里\n4 恐龍高速公路的斑龍：腳印 65 公分、步幅 2.7 公尺 → 腿高 2.6 公尺、時速約 5 公里；沒有「腳會踩到這裡」的提示\n\n骨頭變化石\n五關各有兩條路：很快被泥沙埋起來／留在岸邊；越堆越厚／只有薄薄一層；礦物質的水／酸的水；岩層被推高、磨開／一直埋在深處；有人發現／沒人發現\n選錯就走到那一關的結局；五關都過，再把沙子刷掉 85% 才算挖出來\n結局是照這些條件寫好的故事，不是算出來的",
    "Measuring tracks (R. McNeill Alexander, 1976)\nLeg (hip) height ≈ footprint length × 4\nStride = the distance between two prints in a row made by the same foot\nSpeed (m/s) ≈ 0.25 × g^0.5 × stride^1.67 × leg height^-1.17, with g = 9.81\nStride ÷ leg height: under 2 is walking; 2 to 2.9 is treated as trotting; over 2.9 as running\n\nBecoming the dinosaur (game settings)\nThe same formula used backwards: speed sets the stride. A foot lands at the previous print plus one step (half a stride) at the current speed\nHold to speed up, let go to slow down: the speed changes by 0.6 × the right speed per second and stays between 0.3 and 2.1 × the right speed\nA step counts if it lands within (0.14 × step + 0.15 × footprint length) of the print's centre (15% wider on level 1, 10% narrower on level 4). The green zone on the speed meter is the range of speeds that land\nThree missed steps and you fail. The fast little dinosaurs are played in slow motion (×0.4 on level 2, ×0.42 on level 3); the speed meter still shows the real speed\nTide: it reaches the prints after 45, 40, 46 and 36 seconds on levels 1–4 (wrong answers cost no time, but they slow you down)\nThree stars: measured right (no wrong answers), every step landed, and fast (measured before the tide passes the yellow flag at 60%). Clearing a level always earns at least one\n\nThe four levels (game settings)\n1 Giant: 90 cm print, 2.6 m stride → legs 3.6 m, about 3 km/h (walking)\n2 Little hunter: 25 cm print, 2.5 m stride → legs 1 m, about 13 km/h (trotting)\n3 Speeding up: 30 cm print, stride growing from about 1.7 m to about 3.7 m → about 5 km/h rising to about 20 km/h\n4 The dinosaur-highway Megalosaurus: 65 cm print, 2.7 m stride → legs 2.6 m, about 5 km/h; no landing hint\n\nBone to fossil\nFive steps with two paths each: buried quickly in mud / left on the bank; mud piling up thick / one thin layer; mineral-rich water / acidic water; rock pushed up and worn open / staying deep down; someone finds it / nobody comes\nA wrong choice leads to that step's ending. Pass all five, then brush away 85% of the sand to dig it out\nThe endings are stories written to match these conditions, not calculated"
  ],
  "limit": [
    "這是幫助理解的簡化模型。Alexander 的公式是從現在還活著的動物歸納出來的，他自己也說這個方法談不上精確；後來的研究發現，在軟泥上用腳印算出來的速度常常偏快，「腿高是腳印的 4 倍」也只是粗略的規則，不同種類的恐龍比例不一樣（這裡連蜥腳類也用 4 倍）。所以算出來的速度只能當作「大概」。走和跑以步幅是腿高的 2 倍為界是 Alexander 提出的；2.9 倍這條「小跑／奔跑」的線是後來研究者常用的分法，我們沒有找到可以直接引用的公開網頁，請當作遊戲的設定。「變成恐龍」用同一條公式倒過來，讓速度決定步幅；真的動物還會改變步態和步伐的節奏，不是只有一條線那麼簡單。踩中的範圍、潮水的秒數、慢動作和星星都是遊戲的設定。潮水把新腳印抹平是遊戲的情節：真實的腳印如果很快被一層細泥沙輕輕蓋住，反而比較容易保存下來。第 4 關的數字（腳印約 65 公分、步幅約 2.7 公尺、時速約 5 公里）和「斑龍跟蜥腳類的腳印有一段交叉」取自 2024 年英國牛津郡 Dewars Farm 採石場的報導，畫面上交叉的方式和位置是示意的；其他三關的數字是為了遊戲編的。畫面上的恐龍畫得比真的短很多（真的斑龍身長大約 6 到 9 公尺），在小螢幕上，小腳印會畫得比實際比例大一點才看得清楚。紀錄卡的拉里奧哈足跡速度是論文估算的範圍（時速 31.7 到 44.6 公里），德州的腳印是 2022 年乾旱時露出來的報導。「骨頭變化石」把幾百萬年的事縮成五個選擇：真實的過程沒有這麼整齊，礦物質多半是填滿骨頭裡的小洞、只換掉一部分，很多恐龍骨頭還留著原本的成分。腳印不是骨頭，而是「生痕化石」，但同樣要很快被泥沙蓋住才留得下來。",
    "This is a simplified model to build intuition. Alexander's formula was worked out from living animals, and he said himself that the method cannot claim to be accurate. Later studies found that speeds calculated from tracks in soft mud tend to come out too fast, and “leg height is four times footprint length” is only a rough rule that differs between kinds of dinosaur (here it is used even for the sauropod). Treat every speed as a rough estimate. Alexander put the change from walking to running at a stride of about twice the leg height. The 2.9 line between trotting and running is a division later researchers often use; we did not find an open web page to cite for it, so take it as a game setting. “Becoming the dinosaur” runs the same formula backwards so that speed sets the stride; real animals also change their gait and rhythm, which is more complicated than a single curve. The landing zone, the tide times, the slow motion and the stars are game settings. The tide wiping out fresh prints is part of the game's story: in reality, prints that are quickly and gently covered by fine mud are more likely to be preserved. The numbers on level 4 (print about 65 cm, stride about 2.7 m, about 5 km/h) and the fact that the Megalosaurus and sauropod trackways cross come from reports on the 2024 finds at Dewars Farm Quarry in Oxfordshire, England; how and where they cross on screen is only illustrative. The other three levels were made up for the game. The dinosaurs on screen are drawn much shorter than real ones (a real Megalosaurus was about 6 to 9 m long), and small footprints are drawn a little larger than scale on small screens so they can be seen. The La Rioja record card gives the speed range estimated in the paper (31.7 to 44.6 km/h); the Texas card is based on reports of tracks exposed by the 2022 drought. “Bone to fossil” squeezes millions of years into five choices. The real process is far less tidy: minerals mostly fill the tiny holes in a bone and replace only part of it, and many dinosaur bones still keep some of their original material. Footprints are not bones but “trace fossils”, yet they too survive only if mud covers them quickly."
  ]
};
