window.CONFIG={
  "id": "B33",
  "path": "hoverbird",
  "status": "complete",
  "topic": "animal",
  "icon": "🐦",
  "title": [
    "當一天蜂鳥",
    "Be a hummingbird for a day"
  ],
  "question": [
    "蜂鳥能停在空中吸花蜜，可是能量燒得超快！記住哪朵花補好了、趕走來搶的蜂鳥，天黑前存夠能量再「蟄伏」過夜。再用蜂鳥的眼睛，找出人眼看不出來的顏色！",
    "Hummingbirds can hover in mid-air to sip nectar, but they burn energy incredibly fast! Remember which flowers have refilled, chase off rivals, store enough energy before dark and then go into “torpor” for the night. Then use hummingbird eyes to find colours that human eyes cannot tell apart!"
  ],
  "extras": [
    "hoverbird-model.js",
    "hoverbird.css",
    "hoverbird.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一隻蜂鳥活過一天：用手指帶著牠飛，停在花前「懸停」把嘴伸進花裡，停得穩才吸得到花蜜。能量一直往下掉，花被吸光要等一下才會補回來，停在樹枝上休息比較省力；起風了要往風吹來的方向擺，還有別的蜂鳥來偷喝，要飛過去趕走牠。黃昏一到就飛回樹枝按「蟄伏」，讓體溫和心跳降下來，存的能量要在月亮線以上才撐得過夜晚，最後一關是安地斯高山的寒夜。第二個玩法戴上「蜂鳥眼睛」，在人眼看起來一模一樣的燈管裡，找出亮著紫外線、紫外線＋綠、紫外線＋紅的糖水，就像 2020 年科學家在高山草原做的實驗，收集六張紀錄卡。",
    "Live through a day as a hummingbird: guide it with your finger, hover in front of a flower with your beak inside, and only a steady hover gets the nectar. Your energy keeps dropping, an emptied flower takes a while to refill, and resting on a branch saves energy. When the wind blows you must lean into it, and another hummingbird sneaks in to drink, so fly at it to chase it away. At dusk fly back to the branch and press “Torpor” to let your body temperature and heartbeat drop: you only survive the night if your stored energy is above the moon line, and the last level is a freezing night in the high Andes. In the second game, put on “hummingbird eyes” and among lights that look identical to people, find the sugar water marked by ultraviolet, ultraviolet + green and ultraviolet + red, just like the 2020 experiment in a mountain meadow, and collect six record cards."
  ],
  "keywords": "蜂鳥,懸停,倒退飛,8字形拍翅,升力,新陳代謝,心跳,花蜜,蟄伏,體溫,地盤,俯衝,尾羽,紫外線,非光譜色,視錐細胞,結構色,安地斯山,寬尾蜂鳥,棕煌蜂鳥,安娜蜂鳥,hummingbird,hovering,flying backwards,figure-eight wingbeat,lift,metabolism,heart rate,nectar,torpor,body temperature,territory,courtship dive,tail feathers,ultraviolet,nonspectral colours,cone cells,structural colour,Andes,broad-tailed hummingbird,rufous hummingbird,Anna's hummingbird",
  "sources": [
    [
      "https://www.sciencedaily.com/releases/2005/06/050622233134.htm",
      "ScienceDaily：2005 年用高速攝影量到，蜂鳥懸停時往下拍撐起大約 75% 的體重、往回拍撐起大約 25%",
      "ScienceDaily: high-speed filming in 2005 showed that a hovering hummingbird's downstroke supports about 75% of its weight and the upstroke about 25%"
    ],
    [
      "https://www.sciencenews.org/article/hummingbirds-can-clock-flower-refills",
      "Science News：野生的棕煌蜂鳥記得 8 朵花各是 10 分鐘還是 20 分鐘補一次糖水",
      "Science News: wild rufous hummingbirds keep track of whether each of eight flowers refills after 10 or 20 minutes"
    ],
    [
      "https://www.smithsonianmag.com/smart-news/hummingbirds-andes-go-chilly-extremes-good-nights-sleep-180975767/",
      "史密森尼雜誌：安地斯高山的蜂鳥晚上蟄伏，體溫可以降到大約 3.3°C",
      "Smithsonian Magazine: hummingbirds in the high Andes go into torpor at night and their body temperature can fall to about 3.3 °C"
    ],
    [
      "https://www.princeton.edu/news/2020/06/15/wild-hummingbirds-see-broad-range-colors-humans-can-only-imagine",
      "普林斯頓大學：2020 年野生寬尾蜂鳥分得出紫外線＋綠等「非光譜色」，鳥有四種感光的視錐細胞，人只有三種",
      "Princeton University: in 2020 wild broad-tailed hummingbirds told apart “nonspectral” colours such as ultraviolet + green; birds have four kinds of colour cone cells, people have three"
    ]
  ],
  "podcast": {
    "ep": "EP.222",
    "title": [
      "蜂鳥特種部隊：挑戰物理極限的生物戰鬥機",
      "Hummingbird special forces: living fighter jets that push the limits of physics"
    ],
    "url": "https://play.kidsci.app/ep/222/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "活在餓死邊緣（遊戲的設定，單位是遊戲格、秒和「能量點」，不是公尺或卡路里）\n能量最多 100；飛和懸停每秒用掉 2.6，停在樹枝上休息每秒 0.7，蟄伏每秒 0.15\n吸花蜜：嘴巴離花口 16 格以內、速度每秒 90 格以下，每秒吸到 18；花被吸光後要等 6～12 秒（每朵不一樣）才補滿\n第 1 關能量存到 90、第 2 關存到 95 就過關（25 秒、36 秒內）\n第 3～5 關有夜晚：天黑前 8 秒是黃昏，停在樹枝上才能按「蟄伏」（之後黃昏快轉 3 倍）\n過夜要用掉的能量（月亮線）：蟄伏 35／40／56（安地斯寒夜）；不蟄伏 120／120／150，比肚子裝得下的 100 還多，所以一定要蟄伏\n風：只往左右吹，一陣一陣的；對手蜂鳥每秒偷喝 10，飛到牠 34 格以內就會把牠趕走，過 5～6 秒再回來\n星星：前兩關看剩幾成時間（四成以上 3 顆、一成半以上 2 顆）；有夜晚的關看天黑時比月亮線多存多少（25 以上 3 顆、10 以上 2 顆）\n\n看見看不見的顏色（遊戲的設定）\n每盞燈管＝人看得到的顏色（暗、綠、紅、黃）＋有沒有紫外線；人眼只比前面那一半，蜂鳥兩個都比\n三關：找 3 盞紫外線（24 秒）、3 盞紫外線＋綠（22 秒）、3 盞紫外線＋紅（26 秒，每找到一盞燈管會換位置）；選到白開水扣 3 秒",
    "Life on the edge of starvation (game settings, in game units, seconds and “energy points”, not metres or calories)\nEnergy holds at most 100; flying and hovering use 2.6 a second, resting on the branch 0.7, torpor 0.15\nSipping: beak within 16 units of the flower opening and speed below 90 units a second gives 18 a second; an emptied flower takes 6–12 seconds (each one different) to refill\nLevel 1 is cleared at 90 energy and level 2 at 95 (within 25 and 36 seconds)\nLevels 3–5 have a night: the last 8 seconds of the day are dusk, and only on the branch can you press “Torpor” (the rest of dusk then runs 3 times faster)\nEnergy used by the night (the moon line): in torpor 35 / 40 / 56 (Andes night); without torpor 120 / 120 / 150, more than the 100 your belly can hold, so torpor is a must\nWind only blows left and right, in gusts; the rival drinks 10 a second and flees when you fly within 34 units of it, returning 5–6 seconds later\nStars: on the first two levels by the share of time left (40% or more 3 stars, 15% or more 2 stars); on night levels by how much you stored above the moon line at nightfall (25 or more 3 stars, 10 or more 2 stars)\n\nSeeing invisible colours (game settings)\nEach light = the colour people can see (dark, green, red, yellow) + whether it also shines ultraviolet; human eyes compare only the first part, hummingbird eyes compare both\nThree rounds: find 3 ultraviolet lights (24 s), 3 ultraviolet + green (22 s), 3 ultraviolet + red (26 s, the lights swap places after each find); picking plain water costs 3 seconds"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的蜂鳥不是用手指拉著飛，能量也不是一格一格的「能量點」：遊戲的耗能、花蜜量、補充時間、風和過夜要用掉的能量都是為了好玩編的數字，只保留「懸停非常耗能、要一直找花、休息比較省、晚上蟄伏可以省下一大半能量、天黑前沒存夠就撐不過夜」這些關係。懸停時往下拍撐起約 75%、往回拍約 25% 的體重，是 2005 年對棕煌蜂鳥的研究；遊戲用「靠近花時的小拉力」代表懸停能停穩，沒有真的算翅膀的力。心跳每分鐘最快約 1,200 下、翅膀每秒最多拍約 80 次、一天喝下的花蜜比自己的體重還多，依節目和科普文章，數字會因種類和活動不同，各資料說法也不一樣（有的說 1.5 倍、有的說 2 倍），所以遊戲不寫死。蟄伏能省多少，資料從六到九成以上都有；安地斯山的黑金屬尾蜂鳥（black metaltail）蟄伏時體溫可以降到大約 3.3°C。蜂鳥記得花什麼時候補好，是 2006 年在加拿大洛磯山脈對野生棕煌蜂鳥做的實驗（10 分鐘和 20 分鐘補一次），遊戲把時間縮短成幾秒。俯衝時尾羽發出聲音是 2008 年加州大學柏克萊分校 Clark 等人對安娜蜂鳥的研究。第二個玩法參考 2020 年 Stoddard 等人在美國科羅拉多高山草原對野生寬尾蜂鳥做的實驗（一盞糖水、一盞白開水，旁邊各有一盞顏色不同的燈管）；我們看不到紫外線，畫面上用紫色光暈和亮點「代表」紫外線，蜂鳥真正看到的顏色我們沒辦法想像。燈管換位置、計時和扣秒是遊戲的設定。",
    "This is a simplified model to build intuition. Real hummingbirds are not pulled along by a finger and their energy is not counted in “energy points”: the energy costs, nectar amounts, refill times, wind and the energy needed for the night are made-up game numbers that keep only the relationships “hovering costs a lot, you must keep finding flowers, resting saves energy, torpor at night saves most of the energy, and without enough stored by dark you cannot get through the night”. The downstroke supporting about 75% of the weight and the upstroke about 25% comes from a 2005 study of rufous hummingbirds; the game uses a small pull near the flower to stand for a steady hover and does not calculate wing forces. A heart rate of up to about 1,200 beats a minute, up to about 80 wingbeats a second and drinking more than their own body weight in nectar a day follow the episode and popular science articles; the numbers vary with species and activity and between sources (some say 1.5 times, some twice), so the game does not fix them. Estimates of how much torpor saves range from 60% to more than 90%; the black metaltail of the Andes can let its body temperature fall to about 3.3 °C in torpor. Hummingbirds remembering when flowers refill comes from a 2006 experiment with wild rufous hummingbirds in the Canadian Rockies (refills after 10 and 20 minutes); the game shrinks this to seconds. Tail feathers making the sound of the courtship dive comes from research by Clark and colleagues at UC Berkeley on Anna's hummingbirds in 2008. The second game is based on the 2020 experiment by Stoddard and colleagues with wild broad-tailed hummingbirds in a Colorado mountain meadow (one feeder with sugar water and one with plain water, each next to a light of a different colour); we cannot see ultraviolet, so the screen uses a violet glow and sparkles to stand for it, and what a hummingbird really sees is beyond our imagination. Lights swapping places, the timer and the time penalty are game settings."
  ]
};
