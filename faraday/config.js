window.CONFIG={
  "id": "I10",
  "path": "faraday",
  "status": "complete",
  "topic": "physics",
  "icon": "🧲",
  "title": [
    "法拉第的發電魔術",
    "Faraday's power-up magic"
  ],
  "question": [
    "把磁鐵在線圈裡推進、拉出，燈泡就亮了！搖得越快、線圈越多圈，電就越多，可是太大力會燒斷保險絲。再讓電變成磁鐵，開一台想吸就吸、想放就放的廢鐵起重機！",
    "Push a magnet in and out of a coil and the bulb lights up! The faster you move it and the more turns of wire, the more electricity you make, but too much blows the fuse. Then turn electricity into a magnet and drive a scrapyard crane that grabs and lets go whenever you want!"
  ],
  "extras": [
    "faraday-model.js",
    "faraday.css",
    "faraday.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次法拉第：用手指把磁鐵在線圈裡來回拖，磁鐵動，電就來了。電量要剛好在綠色區，太慢燈泡不亮、太大力保險絲會燒斷；關卡從一顆燈泡、一排燈泡，到要自己決定線圈繞幾圈，最後回到 1831 年法拉第的實驗室，讓檢流計的指針往右擺、往左擺，再發現「磁鐵不動就沒電」。第二個玩法開一台電磁鐵起重機：通電才有磁性，把輸送帶上的鐵吸起來、開到鐵車上面斷電放下，鋁罐和銅片吸不起來，就讓它們滑進另一個箱子。收集五張法拉第和電磁鐵的紀錄卡。",
    "Be Michael Faraday: drag a magnet back and forth through a coil with your finger, and when the magnet moves, electricity appears. Keep the power in the green zone: too slow and the bulbs stay dark, too wild and the fuse blows. The levels go from one bulb to a row of bulbs, then you choose how many turns of wire to wind, and finally you are back in Faraday's 1831 laboratory making the galvanometer needle swing right and left and discovering that a magnet standing still makes no electricity. In the second game you drive an electromagnet crane: it is only magnetic while the current is on, so grab iron off the conveyor belt, carry it over the iron truck and switch off to drop it, while aluminium cans and copper slide on into their own bin. Collect five record cards about Faraday and electromagnets."
  ],
  "keywords": "法拉第,Michael Faraday,電磁感應,發電機,線圈,磁鐵,電磁鐵,檢流計,保險絲,燈泡,圈數,廢鐵場,起重機,回收,鐵,鋁,銅,電流,磁場,electromagnetic induction,generator,coil,magnet,electromagnet,galvanometer,fuse,light bulb,turns of wire,scrapyard,crane,recycling,iron,aluminium,copper,electric current,magnetic field",
  "sources": [
    [
      "https://www.eia.gov/energyexplained/electricity/how-electricity-is-generated.php",
      "美國能源資訊署（EIA）：大部分的電來自發電機，原理就是法拉第 1831 年發現的「磁鐵在線圈裡動，就會產生電流」",
      "U.S. Energy Information Administration: most electricity comes from generators that use Faraday's 1831 discovery that moving a magnet inside a coil of wire makes an electric current"
    ],
    [
      "https://www.aps.org/publications/apsnews/200108/history.cfm",
      "美國物理學會：1831 年 8 月 29 日法拉第的鐵環實驗，還有用手轉銅盤發電",
      "American Physical Society: Faraday's iron-ring experiment of 29 August 1831, and the copper disc he turned by hand to make a current"
    ],
    [
      "https://mathshistory.st-andrews.ac.uk/Biographies/Faraday",
      "聖安德魯斯大學 MacTutor：法拉第只上過很普通的小學，14 歲（1805 年）當裝訂書的學徒，邊裝訂邊讀書",
      "University of St Andrews, MacTutor: Faraday had only basic schooling and became a bookbinder's apprentice at 14 (1805), reading the books he bound"
    ],
    [
      "https://www.okonrecycling.com/industrial-scrap-metal-recycling/steel-and-aluminum/scrap-electromagnet/",
      "回收業者的說明：廢鐵場的電磁鐵只吸含鐵的金屬，鋁和銅不會被吸；把電關掉，東西就放下來",
      "A recycling company explains: scrapyard electromagnets pick up only metals that contain iron, not aluminium or copper, and switching the current off drops the load"
    ]
  ],
  "podcast": {
    "ep": "EP.70",
    "title": [
      "誰把電變出來了？法拉第與電磁鐵的魔術秀",
      "Who made electricity appear? Faraday and the electromagnet magic show"
    ],
    "url": "https://play.kidsci.app/ep/70/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "發電大挑戰（遊戲的設定，單位是遊戲格和秒）\n穿過線圈的磁力線 Φ(x) = 1 ÷ (1 + (x ÷ 90)²)，x 是磁鐵離線圈中心多遠\n電壓 = 圈數 ÷ 10 × 磁力線變化得多快（Φ 的斜率 × 磁鐵速度）：推進去是正、拉出來是負，磁鐵不動就是 0\n電量表 = 最近大約 0.5 秒的平均（不管正負）；手最快每秒 1,400 格\n第 1 關 1 顆燈：電量 0.6 以上算亮，超過 3.0 連續 0.8 秒保險絲燒斷，亮滿 5 秒過關，限時 25 秒\n第 2 關 3 顆燈：1.3 以上算亮、2.6 燒斷，亮滿 6 秒\n第 3 關 8 顆燈：4.5 以上算亮、8.5 燒斷，亮滿 6 秒；線圈可以選 10、30、60 圈（10 圈手再快也不夠）\n第 4 關 1831 年：檢流計的指針超過 0.4 算「有擺動」，超過 1.6 就打到底、彎掉；要做到往右擺（推進去）、往左擺（拉出來）、磁鐵停在線圈裡 1.5 秒指針回到 0，限時 30 秒\n星星：剩下一半以上的時間 3 顆、四分之一以上 2 顆，其他 1 顆\n\n電磁鐵起重機（遊戲的設定）\n通電時，電磁鐵正下方 34 格以內的鐵會被吸上來；最多吸 3 份重（大鐵塊算 3 份）\n斷電：吸著的東西直接往下掉。掉進鐵車得分，掉回輸送帶會繼續走，掉在地上、鐵跑進鋁銅箱、或把鋁銅放進鐵車都算錯\n鋁罐、鋁箔、銅片不會被吸，留在輸送帶上滑進鋁銅箱就對了\n錯 3 次就要重來；0 錯 3 顆星、1 錯 2 顆星、2 錯 1 顆星",
    "Power-up challenge (game settings, in game units and seconds)\nMagnetic field lines through the coil Φ(x) = 1 ÷ (1 + (x ÷ 90)²), where x is how far the magnet is from the middle of the coil\nVoltage = turns ÷ 10 × how fast the field lines change (slope of Φ × magnet speed): positive pushing in, negative pulling out, zero when the magnet stands still\nPower meter = average over about the last 0.5 s (ignoring the sign); the hand can move at most 1,400 units a second\nLevel 1, 1 bulb: lit at 0.6 or more, the fuse blows above 3.0 for 0.8 s, 5 s lit to win, 25 s limit\nLevel 2, 3 bulbs: lit at 1.3, fuse 2.6, 6 s lit\nLevel 3, 8 bulbs: lit at 4.5, fuse 8.5, 6 s lit; choose 10, 30 or 60 turns (10 turns is not enough however fast you go)\nLevel 4, 1831: the galvanometer needle counts as swinging above 0.4 and bends if it slams past 1.6; make it swing right (push in), left (pull out) and rest at 0 with the magnet still inside the coil for 1.5 s, 30 s limit\nStars: 3 with half the time left, 2 with a quarter left, otherwise 1\n\nElectromagnet crane (game settings)\nWith the current on, iron within 34 units below the magnet jumps up; it holds at most 3 loads (the big iron block counts as 3)\nCurrent off: everything it holds falls straight down. Into the iron truck scores; back onto the belt keeps going; on the ground, iron in the aluminium and copper bin, or aluminium or copper in the iron truck are mistakes\nAluminium cans, foil and copper are not attracted: let them ride into the aluminium and copper bin\n3 mistakes and you start again; 0 mistakes 3 stars, 1 mistake 2 stars, 2 mistakes 1 star"
  ],
  "limit": [
    "這是幫助理解的簡化模型。電壓和「圈數 × 磁力線變化得多快」成正比是真的物理（法拉第定律），但磁力線的形狀、電量、保險絲和指針會彎掉的門檻都是遊戲編的數字，不是伏特或安培；真的燈泡、保險絲和檢流計各有自己的規格。1831 年法拉第做過很多不同的實驗（8 月 29 日的鐵環、把磁鐵推進拉出線圈、在電磁鐵兩極之間轉銅盤），遊戲把它們濃縮成一關；推進去和拉出來時指針往相反方向擺、磁鐵不動就沒有電，是他觀察到的重點，指針「彎掉」是遊戲加的失敗。銅盤和磁鐵推拉實驗的確切日子各家說法不一，所以紀錄卡只寫年份。廢鐵場的電磁鐵會吸含鐵的金屬（鐵和大部分的鋼），不吸鋁和銅；有些不鏽鋼也吸不太起來，遊戲沒有放。真的回收場用另一種會變化的磁場（渦電流分選機）把鋁推開，遊戲裡改成讓鋁和銅自己滑進箱子。鴿子可能靠地球的磁場找路，科學家還在研究牠們怎麼感覺到。家裡的插座電很危險，小朋友不要拆電器、不要把電線接到插座上；做電磁鐵用乾電池就好，而且通電一下就要斷開，電線會發燙。",
    "This is a simplified model to build intuition. The voltage being proportional to “turns × how fast the field lines change” is real physics (Faraday's law), but the shape of the field, the power numbers and the limits for the fuse and the needle are made-up game numbers, not volts or amps; real bulbs, fuses and galvanometers each have their own ratings. In 1831 Faraday did many different experiments (the iron ring on 29 August, pushing a magnet in and out of a coil, turning a copper disc between the poles of an electromagnet); the game squeezes them into one level. The needle swinging opposite ways for in and out, and no current while the magnet is still, are what he observed; the needle bending is a failure added for the game. Sources differ on the exact days of the disc and magnet-and-coil experiments, so those cards show only the year. Scrapyard electromagnets pick up metals that contain iron (iron and most steel) but not aluminium or copper; some stainless steels are hardly attracted and are left out of the game. Real recycling plants push aluminium away with another, changing magnetic field (an eddy current separator); in the game aluminium and copper simply ride into their bin. Pigeons may use the Earth's magnetic field to find their way, and scientists are still studying how they sense it. Mains electricity is dangerous: children must not open appliances or connect wires to a wall socket. Make electromagnets with an ordinary battery only, and connect it just briefly, because the wire gets hot."
  ]
};
