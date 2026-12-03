window.CONFIG={
  "id": "L12",
  "path": "momhero",
  "status": "complete",
  "topic": "biology",
  "icon": "🦸‍♀️",
  "title": [
    "媽媽是超級英雄",
    "Mom is a superhero"
  ],
  "question": [
    "懷孕九個月，媽媽肚子裡的胃和腸子要一直大搬家！幫寶寶長大、也幫媽媽撐下去；再當一天新手爸媽，看看 24 小時照顧寶寶有多忙。",
    "For nine months, the stomach and intestines inside Mom have to keep moving out of the way! Help the baby grow and help Mom hang in there, then be a new parent for a day and see how busy 24 hours of baby care is."
  ],
  "extras": [
    "momhero-model.js",
    "momhero.css",
    "momhero.js"
  ],
  "date": "2026-11-28",
  "description": [
    "走進媽媽的肚子：子宮一個月一個月長大，用手指把胃和腸子搬到還放得下的地方，膀胱快滿就去廁所，再點牛奶、小魚、青菜和肉，把鈣和鐵送給寶寶又不讓媽媽缺。器官被壓扁、胃灼熱、好喘、缺鈣缺鐵都會讓媽媽撐不下去，隊長會說為什麼、怎麼改。從第 1 個月玩到第 9 個月，最後挑戰九個月的極限馬拉松。再當一天新手爸媽：看懂寶寶「找奶、扭來扭去、打哈欠」的暗號，餵奶、換尿布、哄睡，累了就換家人接班，撐過 24 小時，收集六張紀錄卡。",
    "Step inside Mom's tummy. Month by month the womb grows, and you drag the stomach and intestines to spaces that are still free, send Mom to the toilet before her bladder is full, and tap milk, little fish, greens and meat to send calcium and iron to the baby without leaving Mom short. Squashed organs, heartburn, breathlessness and running out of calcium or iron all wear Mom out, and the Captain explains why and how to fix it. Play from month 1 to month 9, then take on the nine-month marathon. Then be a new parent for a day: read the baby's signals (rooting, wriggling, yawning), feed, change and rock the baby, swap with the family when you get tired, make it through 24 hours and collect six record cards."
  ],
  "keywords": "媽媽,母親,懷孕,孕期,子宮,器官,胃灼熱,頻尿,喘,血液,心臟,鈣,鐵,營養,產後恢復,新生兒,餵奶,換尿布,哄睡,家人分工,媽媽的大腦,MRI,母親節,mother,pregnancy,womb,uterus,organs,heartburn,blood volume,heart,calcium,iron,postpartum,newborn,feeding,nappy,diaper,teamwork,mother's brain,MRI",
  "sources": [
    [
      "https://womenshealth.gov/pregnancy/youre-pregnant-now-what/body-changes-and-discomforts",
      "美國衛生部婦女健康辦公室：懷孕時身體的改變和不舒服（胃灼熱、頻尿、喘）",
      "US Office on Women's Health: body changes and discomforts in pregnancy (heartburn, needing to pee, shortness of breath)"
    ],
    [
      "https://www.cdc.gov/infant-toddler-nutrition/breastfeeding/how-much-and-how-often.html",
      "美國疾病管制與預防中心（CDC）：新生兒一天大約喝 8–12 次奶",
      "CDC: newborns feed about 8 to 12 times in 24 hours"
    ],
    [
      "https://my.clevelandclinic.org/health/body/22655-uterus-involution",
      "克里夫蘭診所：生完寶寶後，子宮大約六週縮回原來的大小",
      "Cleveland Clinic: after birth the uterus shrinks back over about six weeks"
    ],
    [
      "https://pubmed.ncbi.nlm.nih.gov/27991897/",
      "Hoekzema 等人，《自然神經科學》2016：懷孕讓媽媽的大腦結構產生長久的改變（MRI 研究）",
      "Hoekzema et al., Nature Neuroscience 2016: pregnancy leads to long-lasting changes in the mother's brain structure (MRI study)"
    ]
  ],
  "podcast": {
    "ep": "C.13",
    "title": [
      "無敵破壞王也比不上？揭開人類母親的超級英雄秘密！",
      "Stronger than Wreck-It Ralph? The superhero secrets of human mothers!"
    ],
    "url": "https://play.kidsci.app/ep/c13/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "肚子裡的大搬家（遊戲的設定，格子和秒數都是示意）\n肚子是 8 × 9 的格子，最上面一排貼著橫膈膜和肺，膀胱固定在最下面\n子宮每個月長大一次，從 2 格（像拳頭）長到 40 格（頂到肋骨下面）；長大前 2.2 秒，粉紅色虛線會先告訴你它要長到哪裡\n胃只能待在上面四排（連著食道）；腸子哪裡都可以\n舒服度每秒會掉：腸子被壓 4、胃被壓 5.5（被壓扁時也吃不下）、膀胱滿了 8、鈣或鐵用完 5、吃糖果一次 6\n小小的不舒服：最上面一排每一格 0.4（頂到肺，喘）、第 9 個月再加 0.6、胃頂到最上面 1.2；沒有大問題時，舒服度每秒會回來 3\n膀胱每秒裝 3.2 ×（被壓的程度：初期 1.5–1.8、中期 1.0–1.1、後期 1.4–2.0），去一趟廁所 0.9 秒\n寶寶每秒拿走的鈣：第 1 個月 0.8 → 第 9 個月 4.6；鐵 0.6 → 3.8。牛奶鈣 +28、小魚鈣 +22 鐵 +6、青菜鈣 +12 鐵 +14、肉鐵 +28\n四關：第 1–3 個月（每月 7 秒）、第 4–6 個月（8 秒）、第 7–9 個月（9 秒）、九個月馬拉松（每月 4.4 秒）；舒服度 60 以上三顆星、30 以上兩顆星\n\n24 小時不打烊（遊戲的設定，1 小時＝2.8 秒）\n寶寶每小時餓 28：到 60 開始「找奶」，到 85 大哭（大約每 2–3 小時要喝一次）\n醒著每小時睏 34，到 60 會打哈欠、揉眼睛；尿布濕了 0.7 小時沒換也會哭\n餵奶 0.5 小時、換尿布 0.2、哄睡 0.35；做錯一次浪費 0.15 小時\n值班的人每小時掉 2.5 力氣（夜裡 5），寶寶在哭再多掉 7；餵奶 5、換尿布 2、哄睡 3、做錯 3\n去睡覺的人每小時恢復：媽媽 10、爸爸 11；寶寶在哭時只有三成\n媽媽一開始 60、爸爸 70；爸爸有 2 瓶媽媽事先擠好的奶可以餵",
    "Moving day in the tummy (game settings; the grid and seconds are only for illustration)\nThe tummy is an 8 × 9 grid; the top row touches the diaphragm and lungs, and the bladder is fixed at the bottom\nThe womb grows once a month, from 2 squares (about a fist) to 40 squares (up under the ribs); 2.2 seconds before it grows, a pink dashed outline shows where it will go\nThe stomach must stay in the top four rows (it is joined to the food pipe); the intestines can go anywhere\nComfort drops every second: squashed intestine 4, squashed stomach 5.5 (and Mom cannot eat), full bladder 8, no calcium or iron left 5, each sweet eaten 6\nSmall discomforts: 0.4 for each square in the top row (pressing on the lungs, breathless), 0.6 more in month 9, stomach in the top row 1.2; when there is no big problem, comfort comes back by 3 a second\nThe bladder fills by 3.2 × the pressure on it (early 1.5–1.8, middle 1.0–1.1, late 1.4–2.0); a trip to the toilet takes 0.9 seconds\nCalcium the baby takes each second: 0.8 in month 1 up to 4.6 in month 9; iron 0.6 up to 3.8. Milk calcium +28, little fish calcium +22 iron +6, greens calcium +12 iron +14, meat iron +28\nFour levels: months 1–3 (7 seconds a month), 4–6 (8 s), 7–9 (9 s), and the nine-month marathon (4.4 s a month); comfort of 60 or more earns 3 stars, 30 or more 2 stars\n\n24 hours non-stop (game settings, 1 hour = 2.8 seconds)\nThe baby gets 28 hungrier every hour: rooting starts at 60 and crying at 85 (a feed about every 2–3 hours)\nAwake, the baby gets 34 sleepier every hour and yawns and rubs its eyes at 60; a wet nappy left for 0.7 hours also makes it cry\nFeeding takes 0.5 hours, changing 0.2, rocking 0.35; a wrong choice wastes 0.15 hours\nThe parent on duty loses 2.5 energy an hour (5 at night) and 7 more while the baby cries; feeding costs 5, changing 2, rocking 3, a wrong choice 3\nThe parent who is sleeping gets back 10 an hour (Mom) or 11 (Dad), but only 30% of that while the baby cries\nMom starts with 60 and Dad with 70; Dad has 2 bottles of milk Mom expressed earlier"
  ],
  "limit": [
    "這是幫助理解的簡化模型，器官的形狀、位置和格子都是示意圖，不是真的解剖。真的器官不會被「搬」，是身體自己慢慢讓出空間；胃灼熱也不只是胃被擠，懷孕的荷爾蒙會讓胃和食道之間變鬆、消化變慢；喘也和荷爾蒙讓呼吸變深變快有關。每個媽媽的懷孕都不一樣，有人很不舒服，有人幾乎沒感覺。子宮「拳頭大長到像西瓜」是常見的比喻；懷孕時血液大約多出四到五成、心臟每分鐘送出的血多三到五成，各資料的數字和時間點不太一樣，所以遊戲裡沒有寫死。寶寶需要的鈣在懷孕後期最多，媽媽的身體也會吸收得更多；吃不夠時可能動用媽媽自己的存量，遊戲把它簡化成「鈣、鐵用完媽媽會很累」，食物補多少是遊戲的數字，不是營養建議。2016 年的 MRI 研究看的是第一次當媽媽的人，大腦灰質在一些和理解別人有關的區域變少（像是修剪、重新整理），至少維持兩年，這是平均的結果，不代表每個人都一樣，也不是「變笨」或「變聰明」。新生兒一天大約喝 8–12 次奶，但每個寶寶不一樣，要看寶寶的暗號，不用照時鐘；遊戲裡寶寶的作息、力氣和換班都是設定。這個遊戲刻意不談生產過程的細節，網路上「生小孩像同時斷 20 根骨頭」之類的說法沒有可靠的科學根據。也有很多孩子是由爸爸、阿公阿嬤或其他家人照顧長大的，去抱抱照顧你的人吧！",
    "This is a simplified model to build intuition. The shapes, positions and grid of the organs are only an illustration, not real anatomy. Real organs are not “moved” by anyone; the body slowly makes room. Heartburn is not only about the stomach being squashed: pregnancy hormones relax the valve between the stomach and the food pipe and slow digestion, and breathlessness is also linked to hormones that make breathing deeper and faster. Every pregnancy is different; some mothers feel very uncomfortable and some hardly notice. “From the size of a fist to the size of a watermelon” is a common comparison. Blood volume rises by roughly 40–50% and the heart pumps roughly 30–50% more blood a minute, but sources give different figures and timings, so the game does not fix them. The baby needs the most calcium late in pregnancy and the mother's body also absorbs more; if she does not eat enough, her own stores may be used. The game simplifies this as “Mom gets very tired when calcium or iron runs out”, and the food values are game numbers, not nutrition advice. The 2016 MRI study looked at first-time mothers: grey matter became smaller in some areas linked to understanding others (like pruning and tidying up) for at least two years. This is an average result, not true for everyone, and it does not mean mothers become less or more clever. Newborns feed about 8 to 12 times a day, but every baby is different and parents follow the baby's signals rather than the clock; the baby's routine, energy and shift swapping in the game are game settings. The game deliberately leaves out the details of giving birth; online claims such as “giving birth feels like breaking 20 bones at once” have no reliable scientific basis. Many children are raised by dads, grandparents or other family: go and give the person who looks after you a hug!"
  ]
};
