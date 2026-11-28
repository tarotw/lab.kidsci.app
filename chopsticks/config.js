window.CONFIG={
  "id": "K16",
  "path": "chopsticks",
  "status": "complete",
  "topic": "space",
  "icon": "🥢",
  "title": [
    "用筷子夾火箭",
    "Catch a rocket with chopsticks"
  ],
  "question": [
    "火箭從天上掉回來，發射塔要用一雙巨大的「筷子」把它夾在半空中！點火減速、對準、夾！再算算看：火箭用一次就丟和回收再飛，哪一個省？",
    "A rocket falls back from the sky, and the launch tower has to grab it in mid-air with a giant pair of “chopsticks”! Fire the engines to slow down, line up and catch! Then work it out: is it cheaper to throw a rocket away after one flight or to catch it and fly it again?"
  ],
  "extras": [
    "chopsticks-model.js",
    "chopsticks.css",
    "chopsticks.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次星艦基地的發射指揮：助推器和星艦從天上掉回來，按住點火讓它減速、用左右噴嘴對準兩支機械手臂，在夠慢、夠準的時候按「夾！」。太快會撞壞、太早點火燃料會不夠、沒對準會擦過去，每次失敗隊長都會說原因，像真的工程師一樣「飛、出問題、找原因、改、再飛」。再比一比火箭用一次就丟和回收再飛，飛 10 次各要花多少遊戲幣，答答看為什麼不伸腳而要用筷子夾，收集四張真實的試飛紀錄卡。",
    "Be launch control at Starbase. A booster and then Starship fall back from the sky: hold to fire the engines and slow down, use the side jets to line up between the two mechanical arms, and press “Catch!” when it is slow and centred. Too fast and it smashes, fire too early and the fuel runs out, miss the middle and it scrapes past. After every failure the Captain explains why, just like real engineers who fly, find the problem, work out why, fix it and fly again. Then compare throwing a rocket away after each flight with catching it and flying it again, count the game coins for 10 flights, find out why the rocket is caught instead of landing on legs and collect four real test-flight record cards."
  ],
  "keywords": "星艦,Starship,SpaceX,超重型助推器,Super Heavy,筷子,機甲哥吉拉,Mechazilla,發射塔,火箭回收,重複使用,獵鷹九號,試飛,推力,重力,燃料,登月,阿提米絲,rocket catch,chopsticks,launch tower,reusable rocket,Falcon 9,test flight,thrust,gravity,fuel,Artemis",
  "sources": [
    [
      "https://www.scientificamerican.com/article/spacex-catches-a-falling-starship-a-first-in-spaceflight-history/",
      "Scientific American：2026 年 11 月，發射塔第一次夾住從軌道回來的星艦",
      "Scientific American: in November 2026 the launch tower caught a Starship returning from orbit for the first time"
    ],
    [
      "https://www.universetoday.com/168874/spacexs-mechazilla-catches-starship-booster/",
      "Universe Today：2024 年 10 月 13 日，「機甲哥吉拉」第一次夾住助推器",
      "Universe Today: on 13 October 2024 “Mechazilla” caught a booster for the first time"
    ],
    [
      "https://www.planetary.org/articles/starship-first-integrated-test-flight",
      "行星學會：2023 年 4 月 20 日星艦第一次試飛，在空中炸掉",
      "The Planetary Society: Starship's first test flight on 20 April 2023 ended in an explosion"
    ],
    [
      "https://www.space.com/space-exploration/launches-spacecraft/the-worlds-biggest-rocket-how-spacexs-new-starship-v3-differs-from-its-predecessors",
      "Space.com：第三代星艦疊起來大約 124 公尺高",
      "Space.com: the third-generation Starship stands about 124 metres tall when stacked"
    ]
  ],
  "podcast": {
    "ep": "C.37",
    "title": [
      "用筷子夾住太空船！星艦 Starship 第一次從太空回家被「接住」",
      "Catching a spaceship with chopsticks! Starship is caught for the first time on its way home from space"
    ],
    "url": "https://play.kidsci.app/ep/c37/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "筷子夾火箭（遊戲的設定，單位是遊戲格和秒，不是公尺）\n重力：每秒往下多 10 格的速度；按住點火：往上推 22，所以每秒可以減速 12\n燃料：助推器 9 秒、有風的那關 8 秒、星艦 7 秒，點火才會用掉；左右噴嘴不用燃料\n星艦一開始躺著掉（最快每秒 40 格），點火後 0.8 秒翻成直立\n夾得住的條件（綠框）：離筷子上下 22 格以內、速度每秒 14 格以下、左右偏 16 格以內\n畫面上的「點火線」＝從這裡開始一直點火，剛好在筷子上方停下來的高度\n\n丟掉還是回收（遊戲幣，示意用的數字，不是真的價錢）\n做一枚新的火箭 100、加燃料 2、回收後檢查 3\n用一次就丟：每次 100 + 2，飛 10 次 = 1,020\n回收再飛：第一枚 100，之後每次 2 + 3，飛 10 次 = 100 + 50 = 150（大約便宜 7 倍）\n就算有一次沒夾到、要重做一枚：100 × 2 + 50 = 250，還是便宜很多",
    "Catch a rocket (game settings, in game units and seconds, not metres)\nGravity: falling 10 units a second faster every second; holding the engines on pushes up with 22, so you slow down by 12 every second\nFuel: 9 seconds for the booster, 8 on the windy level, 7 for Starship, used only while the engines are firing; the side jets use no fuel\nStarship starts by falling flat (at most 40 units a second) and takes 0.8 seconds to flip upright after firing\nTo be caught (green box): within 22 units above or below the chopsticks, slower than 14 units a second and within 16 units left or right\nThe “fire line” on screen is the height where firing all the way down stops the rocket just above the chopsticks\n\nThrow away or reuse (game coins, made-up numbers for comparing, not real prices)\nBuilding a new rocket 100, fuel 2, checking after a catch 3\nThrow away each time: 100 + 2 a flight, 10 flights = 1,020\nCatch and reuse: 100 for the first one, then 2 + 3 a flight, 10 flights = 100 + 50 = 150 (about 7 times cheaper)\nEven if one catch fails and a new booster is needed: 250, still far cheaper"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的助推器和星艦會用好幾具引擎、柵格翼和電腦自動控制，速度、高度、燃料和夾的條件都比遊戲複雜得多，也不是人按按鈕夾的；遊戲只保留「重力往下、推力往上、燃料有限、要夠慢夠準才夾得住」。星艦先躺著（腹部朝下）往下掉、最後點火翻身也是大大簡化的版本。遊戲幣的價錢是為了比大小編的，真的火箭要花多少錢、回收要花多少整理費，各家說法不一，這裡不寫真的數字。2026 年 11 月第十五次試飛的細節（繞地球 14 圈、大約 22 小時、同一次的助推器沒能回到發射塔）依新聞報導和節目內容；疊起來的高度大約 124 公尺（第三代）。火箭燃料和引擎非常危險，小朋友不要自己點火做會噴火的火箭。",
    "This is a simplified model to build intuition. Real boosters and Starships use many engines, grid fins and computers that fly them automatically; their speeds, heights, fuel and catch conditions are far more complicated than in the game, and nobody presses a button to catch them. The game keeps only “gravity pulls down, thrust pushes up, fuel runs out, and it must be slow and centred to be caught”. Starship falling flat on its belly and flipping upright at the end is also greatly simplified. The coin prices are made up for comparing; what real rockets and refurbishment cost varies between sources, so no real figures are used. Details of the 15th test flight in November 2026 (14 orbits, about 22 hours, and the booster from the same flight not making it back to the tower) follow news reports and the episode; the stacked height of about 124 metres is for the third version. Rocket fuel and engines are extremely dangerous: children must never light or build a rocket that shoots out fire."
  ]
};
