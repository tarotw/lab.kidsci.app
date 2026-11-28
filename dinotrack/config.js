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
    "當一次化石偵探：在泥地上拖動尺，量恐龍腳印的長度和步幅，筆記本會算出腿有多高、牠是走還是跑、大約多快，再看恐龍照這個速度踩著腳印走過去，跟走路的人和腳踏車比一比。四個案件：英國「恐龍高速公路」的斑龍、慢慢走的長脖子大恐龍、小跑步的小獵人，還有步幅越來越大的加速腳印。第二個玩法幫一隻倒下的恐龍選擇接下來發生的事，連過五關才會變成被發現的化石，收集六種結局。",
    "Be a fossil detective: drag a tape across the mud to measure a dinosaur's footprint and stride, and the notebook works out how tall its legs were, whether it walked or ran and roughly how fast. Then watch the dinosaur step along its own tracks at that speed, next to a walking person and a bicycle. Four cases: the Megalosaurus of Britain's “dinosaur highway”, a slow long-necked giant, a trotting little hunter and a set of tracks that get further and further apart. In the second activity you choose what happens to a dinosaur that has just died. It takes five lucky steps in a row to become a fossil that someone finds, and there are six endings to collect."
  ],
  "keywords": "恐龍,腳印,足跡化石,步幅,速度,斑龍,蜥腳類,獸腳類,恐龍高速公路,化石,化石怎麼形成,鳥是恐龍,古生物學,dinosaur,footprint,trackway,stride length,speed,Megalosaurus,sauropod,theropod,dinosaur highway,fossil,fossilization,birds are dinosaurs,paleontology",
  "sources": [
    [
      "https://www.birmingham.ac.uk/news/2024/major-new-footprint-discoveries-on-britains-dinosaur-highway",
      "伯明罕大學：英國「恐龍高速公路」發現大批新腳印",
      "University of Birmingham: major new footprint discoveries on Britain's “dinosaur highway”"
    ],
    [
      "https://www.npr.org/2025/01/04/nx-s1-5248283/jurassic-footprints-dinosaur-highway",
      "NPR：斑龍腳印的大小、步幅和估算出來的速度",
      "NPR: the size, stride and estimated speed of the Megalosaurus tracks"
    ],
    [
      "https://www.amnh.org/explore/curriculum-collections/dinosaurs-activities-and-lesson-plans/relative-speed-of-dinosaurs",
      "美國自然史博物館：用腳印長和步幅判斷恐龍走多快（教學活動）",
      "American Museum of Natural History: judging dinosaur speed from footprint length and stride (classroom activity)"
    ],
    [
      "https://www.nature.com/articles/261129a0.pdf",
      "Alexander（1976）《自然》期刊：估算恐龍速度的公式",
      "Alexander (1976), Nature: “Estimates of speeds of dinosaurs”"
    ],
    [
      "https://digitalatlasofancientlife.org/learn/nature-fossil-record/the-process-of-fossilization/",
      "古生物研究所 Digital Atlas of Ancient Life：化石是怎麼形成的",
      "Paleontological Research Institution, Digital Atlas of Ancient Life: the process of fossilization"
    ],
    [
      "https://australianmuseum.net.au/The-living-dinosaurs",
      "澳洲博物館：活著的恐龍——鳥",
      "Australian Museum: the living dinosaurs (birds)"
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
    "量腳印（R. McNeill Alexander，1976）\n腿（臀部）的高度 ≈ 腳印長 × 4\n步幅＝同一隻腳前後兩個腳印的距離\n速度（公尺／秒）≈ 0.25 × g^0.5 × 步幅^1.67 × 腿高^-1.17，g＝9.81\n步幅 ÷ 腿高：小於 2 是走；2 到 2.9 當作小跑；大於 2.9 當作奔跑\n比較用的速度：大人走路大約時速 5 公里、輕鬆騎腳踏車大約時速 15 公里；鞋印 20 公分\n\n四個案件（遊戲的設定）\n斑龍：腳印 65 公分、步幅 2.7 公尺 → 腿高 2.6 公尺、時速約 5 公里\n長脖子的蜥腳類：腳印 90 公分、步幅 2.6 公尺 → 腿高 3.6 公尺、時速約 3 公里\n小獵人：腳印 25 公分、步幅 2.5 公尺 → 腿高 1 公尺、時速約 13 公里\n加速的腳印：腳印 30 公分，步幅從 1.6 公尺變成 3.8 公尺 → 時速約 5 公里加速到約 21 公里\n每個案件最多三顆星：一次認出是誰的腳印、自己把尺對準（沒按「幫我量」）、猜對牠怎麼走\n\n骨頭變化石\n五關各有兩條路：很快被泥沙埋起來／留在岸邊；越堆越厚／只有薄薄一層；礦物質的水／酸的水；岩層被推高、磨開／一直埋在深處；有人發現／沒人發現\n選錯就走到那一關的結局；五關都過，再把沙子刷掉 85% 才算挖出來\n結局是照這些條件寫好的故事，不是算出來的",
    "Measuring tracks (R. McNeill Alexander, 1976)\nLeg (hip) height ≈ footprint length × 4\nStride = the distance between two prints in a row made by the same foot\nSpeed (m/s) ≈ 0.25 × g^0.5 × stride^1.67 × leg height^-1.17, with g = 9.81\nStride ÷ leg height: under 2 is walking; 2 to 2.9 is treated as trotting; over 2.9 as running\nSpeeds for comparison: an adult walks at about 5 km/h and easy cycling is about 15 km/h; the shoe print is 20 cm\n\nThe four cases (game settings)\nMegalosaurus: 65 cm print, 2.7 m stride → legs 2.6 m, about 5 km/h\nLong-necked sauropod: 90 cm print, 2.6 m stride → legs 3.6 m, about 3 km/h\nLittle hunter: 25 cm print, 2.5 m stride → legs 1 m, about 13 km/h\nSpeeding-up tracks: 30 cm print, stride growing from 1.6 m to 3.8 m → about 5 km/h rising to about 21 km/h\nUp to three stars per case: naming the track maker first time, lining up the tape yourself (no “measure for me”), and guessing how it moved\n\nBone to fossil\nFive steps with two paths each: buried quickly in mud / left on the bank; mud piling up thick / one thin layer; mineral-rich water / acidic water; rock pushed up and worn open / staying deep down; someone finds it / nobody comes\nA wrong choice leads to that step's ending. Pass all five, then brush away 85% of the sand to dig it out\nThe endings are stories written to match these conditions, not calculated"
  ],
  "limit": [
    "這是幫助理解的簡化模型。Alexander 的公式是從現在還活著的動物歸納出來的，他自己也說這個方法談不上精確；後來的研究發現，在軟泥上用腳印算出來的速度常常偏快，「腿高是腳印的 4 倍」也只是粗略的規則，不同種類的恐龍比例不一樣（這裡連蜥腳類也用 4 倍）。所以算出來的速度只能當作「大概」。走和跑以步幅是腿高的 2 倍為界是 Alexander 提出的；2.9 倍這條「小跑／奔跑」的線是後來研究者常用的分法，我們沒有找到可以直接引用的公開網頁，請當作遊戲的設定。第一個案件的數字（腳印約 65 公分、步幅約 2.7 公尺、時速約 5 公里）取自 2024 年英國牛津郡 Dewars Farm 採石場斑龍足跡的報導，其他三個案件的數字是為了遊戲編的。畫面上的恐龍畫得比真的短很多（真的斑龍身長大約 9 公尺），在小螢幕上，小腳印會畫得比實際比例大一點才看得清楚；走路的人和腳踏車的速度也只是方便比較的大約數字。「骨頭變化石」把幾百萬年的事縮成五個選擇：真實的過程沒有這麼整齊，礦物質多半是填滿骨頭裡的小洞、只換掉一部分，很多恐龍骨頭還留著原本的成分。腳印不是骨頭，而是「生痕化石」，但同樣要很快被泥沙蓋住才留得下來。",
    "This is a simplified model to build intuition. Alexander's formula was worked out from living animals, and he said himself that the method cannot claim to be accurate. Later studies found that speeds calculated from tracks in soft mud tend to come out too fast, and “leg height is four times footprint length” is only a rough rule that differs between kinds of dinosaur (here it is used even for the sauropod). Treat every speed as a rough estimate. Alexander put the change from walking to running at a stride of about twice the leg height. The 2.9 line between trotting and running is a division later researchers often use; we did not find an open web page to cite for it, so take it as a game setting. The numbers in the first case (print about 65 cm, stride about 2.7 m, about 5 km/h) come from reports on the Megalosaurus trackway found in 2024 at Dewars Farm Quarry in Oxfordshire, England. The other three cases were made up for the game. The dinosaurs on screen are drawn much shorter than real ones (a real Megalosaurus was about 9 m long), small footprints are drawn a little larger than scale on small screens so they can be seen, and the walking and cycling speeds are only round numbers for comparison. “Bone to fossil” squeezes millions of years into five choices. The real process is far less tidy: minerals mostly fill the tiny holes in a bone and replace only part of it, and many dinosaur bones still keep some of their original material. Footprints are not bones but “trace fossils”, yet they too survive only if mud covers them quickly."
  ]
};
