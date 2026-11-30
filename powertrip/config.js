window.CONFIG={
  "id": "I12",
  "path": "powertrip",
  "status": "complete",
  "topic": "physics",
  "icon": "⚡",
  "title": [
    "電力小精靈大冒險",
    "The power sprites’ big trip"
  ],
  "question": [
    "按下開關燈就亮，電是從哪裡來的？當一次電網調度員，讓發電跟上全城的用電；再帶電力小精靈從發電廠升壓、降壓，平安回到你家！",
    "Flip a switch and the light comes on, but where does the electricity come from? Be the grid controller and keep power in step with a whole city, then guide the power sprites from the plant, stepping up and down, safely to your home!"
  ],
  "extras": [
    "powertrip-model.js",
    "powertrip.css",
    "powertrip.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次電網調度員：一天裡大家起床、中午開冷氣、太陽下山回家煮飯，用電一直變。按 🔥＋／－ 調火力（力氣大但反應慢）、按住 💧 放水（反應超快但水有限）、按住 ⤴️ 抽水把多的電存起來，讓「發電」和「用電」兩根柱子一樣高；不夠會停電、太多會跳電，每次失敗隊長都會說原因。最後一關是真實的 2017 年 815 大停電：大電廠突然跳機，要放水、輪流停電、把火力開到最大保住電網。再玩「電的旅程」：把升壓站、變電所、巷口變壓器放在對的地方，看電力小精靈一路變裝送到工廠和你家，比一比用不同電壓送到 200 公里外各剩多少，再到公園找出高壓電的危險，收集六張電力紀錄卡。",
    "Be the grid controller for a day: people wake up, switch on air-con at noon and cook dinner after sunset, so the power used keeps changing. Press 🔥+/− for the fire plant (strong but slow), hold 💧 to release water (super fast but limited) and hold ⤴️ to pump extra power uphill, keeping the “made” and “used” bars the same height. Too little means a blackout, too much trips the grid, and the Captain explains every failure. The last level is the real 2017 “815” blackout: a big power plant suddenly trips, and you must release water, cut areas in turn and turn the fire plant up to save the grid. Then play “Power journey”: put the step-up station, substation and pole transformer in the right places, watch the power sprites change costume on the way to the factory and your home, compare how much power reaches a city 200 km away at different voltages, find the high-voltage dangers in the park, and collect six power record cards."
  ],
  "keywords": "電力,電網,發電廠,火力發電,水力發電,抽蓄水力,風力發電,太陽能,地熱,用電,尖峰,調度,停電,跳電,815大停電,513停電,大潭電廠,輪流停電,升壓,降壓,變電所,變壓器,電線桿,高壓電塔,345kV,110伏特,電壓,電流,線路損失,用電安全,electricity,power grid,power plant,hydropower,pumped storage,wind power,solar power,blackout,transformer,substation,pylon,high voltage,voltage,current,power loss,electrical safety",
  "sources": [
    [
      "https://www.taipower.com.tw/upload/351/%E5%8F%B0%E7%81%A3%E9%9B%BB%E5%8A%9B%E8%82%A1%E4%BB%BD%E6%9C%89%E9%99%90%E5%85%AC%E5%8F%B8%E8%BC%B8%E9%9B%BB%E7%B3%BB%E7%B5%B1%E8%A6%8F%E5%8A%83%E6%BA%96%E5%89%87.pdf",
      "台電輸電系統規劃準則：台灣的輸電線和變電所分成 345kV、161kV、69kV 幾個等級",
      "Taipower transmission planning criteria: Taiwan’s lines and substations run at 345 kV, 161 kV and 69 kV"
    ],
    [
      "https://pwg.gsfc.nasa.gov/Electric/-E11-reason.htm",
      "NASA 教育網頁：為什麼用很高的電壓送電——同樣多的電，電流變小，電線發熱的損失就少很多",
      "NASA education page: why power lines use high voltage — the same power with a smaller current loses far less to heating the wires"
    ],
    [
      "https://www.cna.com.tw/news/asoc/201708150270.aspx",
      "中央社：2017 年 8 月 15 日下午 4 點 51 分大潭電廠 6 部機組跳脫，少了約 400 萬瓩，分區輪流停電",
      "Central News Agency: at 4:51 pm on 15 August 2017 all six Datan units tripped, about 4 million kW was lost and areas were cut in turn"
    ],
    [
      "https://news.pts.org.tw/article/526045",
      "公視新聞：2021 年 5 月 13 日的 513 停電，大約 400 萬戶受影響",
      "Public Television Service news: the 13 May 2021 outage affected about 4 million households"
    ]
  ],
  "podcast": {
    "ep": "EP.91",
    "title": [
      "電力小精靈的大冒險：電力從哪裡來？",
      "The great adventure of the power sprites: where does electricity come from?"
    ],
    "url": "https://play.kidsci.app/ep/91/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "電網調度員（遊戲的設定，單位是「電力格」和秒，不是真的萬瓩）\n一關把幾個小時縮成 36–56 秒；用電量照每一關的預報線變（早上起床、中午冷氣、傍晚回家）\n發電 ＝ 火力 ＋ 水力 ＋ 太陽能 ＋ 風力；用電 ＝ 城市用電 ＋ 抽水 － 輪流停電的那一區\n綠色區：發電和用電差 6–9 格以內（每關不同）\n穩定度：在綠色區每秒回 5；超出時每多 1 格每秒掉 2.2（最多每秒掉 30），掉到 0 就停電（不夠）或跳電（太多）\n火力：一次調 10 格，每秒最多變 2 格（反應慢）\n水力：按住時剛好補上不夠的部分，最多 25 格，每秒能變 40 格（反應快）；水庫的水最多可以全力放 12 秒\n抽水：按住時吃掉多出來的電，最多 16 格；抽 1 秒，水庫多 0.7 秒的放水量\n太陽能：早上 6 點到傍晚 6 點半，中午最多；風力忽大忽小（每次玩都一樣）\n輪流停電：一區暫停，少用 15 格\n815 那關：16:51 火力突然少了 40 格，火力最多只剩 60 格；跳機後有 1.6 秒慢動作\n星星：穩定度最低掉到 70 以上 3 顆、35 以上 2 顆\n\n電的旅程\n電壓：發電機出來 20,000 伏特（遊戲的設定）→ 升壓站 345,000 → 變電所 22,800 → 巷口變壓器 110\n線路損失 ＝ 在正確電壓時的損失 ×（正確電壓 ÷ 實際電壓）²，最多 100%\n高壓線在 345,000 伏特時損失 2%、城市裡 3%、到家 1%（遊戲的設定）\n遠方的城市：345,000 伏特損失大約 2% → 69,000 伏特損失 40%（電流 5 倍）→ 20,000 伏特全部損失（電流 17 倍）\n家裡要 90–130 伏特、工廠要 8,000–70,000 伏特；高太多會燒壞、低太多會太弱",
    "Grid controller (game settings, in “power units” and seconds, not real kilowatts)\nEach level squeezes a few hours into 36–56 seconds; the use follows each level’s forecast line (waking up, noon air-con, coming home)\nMade = fire + water + solar + wind; Used = city + pumping − the area paused by a rolling cut\nGreen zone: made and used within 6–9 units (depends on the level)\nGrid health: +5 a second in the green zone; outside it, −2.2 a second for each extra unit (at most −30 a second). At 0 it is a blackout (too little) or a trip (too much)\nFire plant: 10 units a press, changes at most 2 units a second (slow)\nWater: while held it fills exactly the gap, up to 25 units, changing 40 units a second (fast); a full reservoir lasts 12 seconds at full power\nPumping: while held it soaks up the extra power, up to 16 units; 1 second of pumping adds 0.7 seconds of water\nSolar: from 6 am to 6:30 pm, highest at noon; wind comes and goes (the same every game)\nRolling cut: one area pauses, using 15 units less\n815 level: at 16:51 the fire plant suddenly loses 40 units and can reach only 60; 1.6 seconds of slow motion follow\nStars: lowest grid health 70+ for 3 stars, 35+ for 2\n\nPower journey\nVoltage: 20,000 V from the generator (game setting) → step-up 345,000 → substation 22,800 → pole transformer 110\nLine loss = the loss at the right voltage × (right voltage ÷ actual voltage)², at most 100%\nHigh-voltage line 2% at 345,000 V, town 3%, home 1% (game settings)\nFar city: about 2% lost at 345,000 V → 40% at 69,000 V (5× the current) → everything lost at 20,000 V (17× the current)\nHomes need 90–130 V and factories 8,000–70,000 V; far too high burns things out, far too low is too weak"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的電網有幾百部發電機組、電腦自動調整，靠「頻率」（台灣是 60 赫茲）判斷發電夠不夠，發電少了頻率會往下掉、多了會往上升；遊戲只用兩根柱子和穩定度來表示，數字都是遊戲的設定，不是真的萬瓩。火力分成燃煤、燃氣等，啟動快慢差很多；水力和抽蓄也不只一種。真的送電也比兩次變身多幾層：345,000 伏特會先降到 161,000、69,000 伏特，再到 22,800 或 11,400 伏特的配電線，最後變成家裡的 110 或 220 伏特；發電機出來的電壓也依機組而不同。線路損失的百分比是遊戲的設定，真的損失要看距離、電線和送多少電。815 大停電的時間、6 部機組和約 400 萬瓩、668 萬戶，513 停電約 400 萬戶，依新聞報導；事故原因的細節以政府調查報告為準。高壓電非常危險：遠離高壓電塔和電線，電線掉在地上不要碰，請大人通知台電。",
    "This is a simplified model to build intuition. A real grid has hundreds of generating units and computers that adjust them, and it uses the frequency (60 hertz in Taiwan) to tell whether there is enough power: too little and the frequency falls, too much and it rises. The game shows this with two bars and a health meter, and all its numbers are game settings, not real kilowatts. Fire plants include coal and gas units that start at very different speeds, and there are several kinds of hydro and pumped storage. Real delivery also has more steps than two costume changes: 345,000 volts is first lowered to 161,000 and 69,000 volts, then to 22,800- or 11,400-volt distribution lines, and finally to 110 or 220 volts at home; generator voltages also vary by unit. The line-loss percentages are game settings; real losses depend on distance, wires and load. The 815 blackout time, six units, about 4 million kW and 6.68 million households, and about 4 million households in the 513 outage, follow news reports; for the exact causes see the government investigation reports. High voltage is extremely dangerous: stay away from pylons and power lines, never touch a fallen line, and ask a grown-up to call the power company."
  ]
};
