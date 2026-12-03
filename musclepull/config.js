window.CONFIG={
  "id": "L10",
  "path": "musclepull",
  "status": "complete",
  "topic": "biology",
  "icon": "💪",
  "title": [
    "肌肉只會拉！",
    "Muscles only pull!"
  ],
  "question": [
    "肌肉不會推，只會拉！用成對的二頭肌和三頭肌把果汁送到嘴邊、輕輕放下雞蛋，靠阿基里斯腱像彈弓一樣彈過跨欄；再拉臉上的肌肉，做出真心的笑和狗狗眼！",
    "Muscles cannot push, they only pull! Use the biceps and triceps as a team to bring juice to your mouth and set an egg down gently, bounce over hurdles with your slingshot-like Achilles tendon, then pull face muscles to make a real smile and puppy-dog eyes!"
  ],
  "extras": [
    "musclepull-model.js",
    "musclepull.css",
    "musclepull.js"
  ],
  "date": "2026-11-28",
  "description": [
    "按住二頭肌，手會彎起來；按住三頭肌，手會伸直。只用一條肌肉，手會甩過頭把果汁潑到臉上；兩條輪流拉、快到時一起用力，才能穩穩喝到果汁、輕輕把雞蛋放進巢裡。接著換腿上場：腳一碰地就讓小腿出力，阿基里斯腱像彈弓一樣存下能量再彈回來，越跳越高、省下體力，撐過九個跨欄衝到終點。第二個玩法當表情大師：拉額肌、皺眉肌、眼輪匝肌、大顴肌、口輪匝肌，做出真心的笑、禮貌的笑、驚訝和生氣，騙不騙得過表情偵探？再幫收容所的小狗在路人看過來時做出狗狗眼，最後換你當偵探找出真心的笑，收集八張肌肉卡。",
    "Hold the biceps and the arm bends; hold the triceps and it straightens. With only one muscle the arm swings too far and the juice ends up on your face, but taking turns and pulling both near the end lets you sip steadily and set an egg gently into its nest. Then it is the legs’ turn: push with the calf the moment your feet land, and the Achilles tendon stores energy and springs back like a slingshot, so you bounce higher, save energy and clear nine hurdles to the finish. In the second game you are a face master: pull the frontalis, corrugator, orbicularis oculi, zygomaticus and orbicularis oris to make a real smile, a polite smile, surprise and anger, and see if you can fool the face detective. Help a shelter puppy make puppy-dog eyes when a visitor looks over, then become the detective and spot the real smile, collecting eight muscle cards."
  ],
  "keywords": "肌肉,骨骼肌,二頭肌,三頭肌,拮抗肌,肌肉只會拉,離心收縮,共同收縮,阿基里斯腱,跟腱,小腿肌肉,肌腱,彈性能量,跳躍,表情肌,杜興微笑,真心的笑,眼輪匝肌,大顴肌,狗狗眼,眼內角提肌,鐙骨肌,人體,muscle,skeletal muscle,biceps,triceps,antagonistic pair,muscles only pull,eccentric contraction,co-contraction,Achilles tendon,calf muscle,tendon,elastic energy,jumping,facial muscles,Duchenne smile,orbicularis oculi,zygomaticus major,puppy dog eyes,levator anguli oculi medialis,stapedius,human body",
  "sources": [
    [
      "https://my.clevelandclinic.org/health/body/21887-muscle",
      "Cleveland Clinic：身體有 600 多條肌肉，分成骨骼肌、平滑肌和心肌",
      "Cleveland Clinic: the body has more than 600 muscles, in three types (skeletal, smooth and cardiac)"
    ],
    [
      "https://my.clevelandclinic.org/health/body/21927-achilles-tendon",
      "Cleveland Clinic：阿基里斯腱是全身最粗、最強壯的肌腱，把小腿肌肉接到腳跟",
      "Cleveland Clinic: the Achilles tendon is the thickest and strongest tendon, joining the calf muscles to the heel"
    ],
    [
      "https://pubmed.ncbi.nlm.nih.gov/31209036/",
      "PNAS（2019）：狗有抬起眉毛內側的肌肉，狼的這條肌肉很小或幾乎沒有",
      "PNAS (2019): dogs have a muscle that raises the inner eyebrow, which is tiny or nearly absent in wolves"
    ],
    [
      "https://www.bps.org.uk/research-digest/most-people-can-fake-genuine-duchenne-smile",
      "英國心理學會：杜興微笑會用到眼睛周圍的肌肉，不過很多人也能裝出來",
      "British Psychological Society: the Duchenne smile uses the muscle around the eyes, though many people can fake it"
    ]
  ],
  "podcast": {
    "ep": "SP.55",
    "title": [
      "啟動人體無敵引擎！微觀下的肌肉三大家族與分子彈簧",
      "Start the body’s super engine! The three muscle families and molecular springs up close"
    ],
    "url": "https://play.kidsci.app/ep/s55/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "肌肉引擎（遊戲的設定，單位是遊戲的角度、秒和「格」，不是真的生理數字）\n手臂：重力讓前臂往下 4.2；一條肌肉拉 7.5，縮得越快力量越小（縮到每秒 2.6 就拉不動），被拉長時最多 1.5 倍\n兩條一起拉：關節變硬，晃動很快停下來；每秒花 1.5 格體力（只拉一條每秒 1 格）\n送果汁：杯子到嘴邊而且夠慢，停穩 1 秒就喝到；撞到臉太快會潑出來；果汁像彈簧一樣晃，晃過杯緣就灑，剩不到 55% 算失敗；20 秒、體力 12\n放雞蛋：放進巢的速度要在綠色區裡；16 秒、體力 10\n彈簧跳：落地前 0.16 秒到落地後 0.11 秒之間按＝彈弓，下一跳高度＝這一跳 × 0.88 ＋ 16（最高 112），花 1 格體力\n太晚按＝只靠肌肉推，高度＝這一跳 × 0.85 ＋ 4，花 3 格；都沒按＝高度只剩 45%；在空中亂按每次花 0.3 格；站著起跳 40 高、花 3 格\n摘星星：跳到 50、75、95 高，18 秒、體力 20\n跨欄決賽：一跳往前一格，共 25 跳、9 個跨欄（45～86 高），這一跳的高度要比跨欄高；體力 38\n星星：送果汁看剩多少果汁，放雞蛋看放得多輕，跳躍看剩多少體力\n\n表情大師\n六條肌肉各是一個開關：額肌（抬眉毛）、皺眉肌、眼輪匝肌（眼角擠一擠）、大顴肌（嘴角往上）、口輪匝肌（抿嘴）、張嘴（其實是下巴的肌肉）\n偵探怎麼看：大顴肌＋眼輪匝肌＝真心的笑；只有大顴肌＝禮貌的笑；額肌＋張嘴＝驚訝；皺眉肌＋口輪匝肌＝生氣（其他組合會被看成別的表情）\n每張照片 18～20 秒、3 張底片\n狗狗眼：路人看過來的時候抬眉毛內側，愛心每秒＋34；沒在看的時候抬沒有用；抬眉毛的力氣一共 5 秒，16 秒內要集滿 100",
    "Muscle engine (game settings, in game angles, seconds and points, not real body numbers)\nArm: gravity pulls the forearm down with 4.2; one muscle pulls with 7.5, less the faster it shortens (nothing at 2.6 per second), and up to 1.5 times as much while being stretched\nBoth pulling together: the joint stiffens and wobbling stops quickly; it costs 1.5 energy a second (one muscle costs 1)\nJuice: the cup must reach your mouth slowly and stay there for 1 second; hitting your face too fast splashes it; the juice sloshes like a spring and spills over the rim, and less than 55% left is a fail; 20 seconds, 12 energy\nEgg: it must reach the nest within the green speed zone; 16 seconds, 10 energy\nSpring hops: pressing from 0.16 s before landing to 0.11 s after = slingshot, next hop height = this hop × 0.88 + 16 (at most 112), costing 1 energy\nToo late = muscles push alone, height = this hop × 0.85 + 4, costing 3; no press = only 45% of the height; each tap in the air costs 0.3; a standing jump reaches 40 and costs 3\nStars: reach 50, 75 and 95, 18 seconds, 20 energy\nHurdle final: one space per hop, 25 hops and 9 hurdles (45 to 86 high), and the hop must be higher than the hurdle; 38 energy\nStars: juice left, how gently the egg lands, or energy left\n\nFace master\nEach of six muscles is an on/off switch: frontalis (raises brows), corrugator, orbicularis oculi (crinkles eyes), zygomaticus major (lifts mouth corners), orbicularis oris (presses lips), open jaw (really the jaw muscles)\nHow the detective reads faces: zygomaticus + orbicularis oculi = real smile; zygomaticus alone = polite smile; frontalis + open jaw = surprise; corrugator + orbicularis oris = anger (other mixes read as other faces)\nEach photo: 18 to 20 seconds and 3 films\nPuppy eyes: lifting the inner brows while the visitor looks adds 34 hearts a second; lifting them when nobody looks does nothing; brow strength lasts 5 seconds in all, and 100 hearts are needed within 16 seconds"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的手臂有好幾條肌肉一起幫忙彎和伸，大腦會一直微調力氣，不是按鈕的開和關；「兩條一起用力讓關節變穩、但比較花力氣」是真的（共同收縮），只是比遊戲複雜得多。肌肉縮得越快力量越小、被拉長時反而比較有力，遊戲只取大概的樣子。阿基里斯腱在跑跳時能存下、還回多少能量，每個人、每種動作都不一樣，研究的數字也不一致，遊戲裡「彈弓」的比例是設定。「走一步要用到大約 200 條肌肉」是常聽到的說法，沒有精確的計數；全身肌肉的數量（常說 600 多條，也有 640、650 等說法）、臉上表情肌的數量（大約 40 條上下，有的資料寫 43 條）都因為數法和個人差異而不同，所以遊戲不寫死。鐙骨肌的長度，各研究從大約 1 毫米到 10 毫米都有，常見的說法是幾毫米；它在聲音很大時收縮，但反應需要一點時間，突然很大的聲音來不及擋，還是要保護耳朵。肌肉大約佔體重的比例也因人而異（有研究用 MRI 量到成年男性約 38%、女性約 31%）。表情的判斷大大簡化：真心的笑通常會用到眼輪匝肌，可是研究也發現很多人能裝出眼角的笑紋，所以它不是測謊機。狗狗眼的研究（2019 年）解剖的狗和狼數量不多；「人類喜歡這種表情，讓狗狗演化出來」是科學家提出的解釋；收容所裡常抬眉毛內側的狗狗比較快被領養，是 2013 年的研究結果。下一集 SP.56 提到的鳶尾素、咬肌第三層等新發現，這個遊戲沒有用到。",
    "This is a simplified model to build intuition. A real arm uses several muscles to bend and straighten, and the brain adjusts the force all the time instead of switching it on and off. Pulling both muscles to steady a joint at a higher energy cost is real (co-contraction), but much more complicated than in the game. Muscles being weaker the faster they shorten and stronger while being stretched is only roughly copied. How much energy the Achilles tendon stores and returns differs between people and movements, and studies disagree, so the slingshot numbers are game settings. “About 200 muscles per step” is a popular saying rather than a precise count; the number of muscles in the body (often “over 600”, sometimes 640 or 650) and of facial expression muscles (around 40, sometimes given as 43) depend on how they are counted and on the person, so the game avoids fixed numbers. Measured lengths of the stapedius range from about 1 mm to 10 mm, and it is usually described as a few millimetres long; it tightens with loud sounds but needs a moment to react, so sudden very loud noises still get through and ears still need protecting. The share of body weight that is muscle varies too (one MRI study measured about 38% in adult men and 31% in women). Expression reading is greatly simplified: real smiles usually involve the orbicularis oculi, but studies show many people can fake the eye crinkle, so it is no lie detector. The 2019 puppy-eyes study dissected only a few dogs and wolves; that human preference made dogs evolve the muscle is the scientists’ explanation, and the finding that shelter dogs raising their inner brows more were rehomed sooner comes from a 2013 study. The new findings in the next episode, SP.56, such as irisin and the third layer of the masseter, are not used in this game."
  ]
};
