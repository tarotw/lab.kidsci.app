window.CONFIG={
  "id": "B28",
  "path": "sentinel",
  "status": "complete",
  "topic": "animal",
  "icon": "👀",
  "title": [
    "狐獴哨兵",
    "Meerkat on guard"
  ],
  "question": [
    "站在高高的地方幫家族看著！老鷹從天上來、胡狼和蜜獾從地上來、蛇躲在草裡，每一種都要發不同的警報叫聲。叫錯會出事，亂叫大家就不信你了。再幫「平頭哥」史托菲疊東西越獄！",
    "Stand up high and keep watch for your family! Eagles come from the sky, jackals and honey badgers come over the ground and snakes hide in the grass, and each needs a different alarm call. The wrong call means trouble, and false alarms mean nobody believes you. Then help Stoffel the honey badger stack things up and escape!"
  ],
  "extras": [
    "sentinel-model.js",
    "sentinel.css",
    "sentinel.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次站崗的狐獴哨兵：家族在下面挖蠍子吃，你在土丘上幫大家看著。點畫面上的「？」看清楚來的是誰，再發對的警報：天上的老鷹要叫大家馬上鑽進最近的小洞；地上的胡狼和會挖洞的蜜獾要叫大家集合、一起跑回有很多出口的主洞；草裡的蛇要招集大家一起圍攻把牠趕走。叫錯了會出事，太早叫大家白白躲著吃不飽，沒事亂叫家族就不太相信你（狼來了）。太陽很刺眼時，狐獴的黑眼圈像太陽眼鏡；最後一關哨兵會肚子餓，要選吃最飽的家人來換班。五關由簡到難。再幫蜜獾「平頭哥」史托菲越獄：靠樹枝、疊石頭（大的放下面）、打開門閂、搓泥巴球，答對平頭哥的三個祕密，收集八張紀錄卡。",
    "Be a meerkat sentinel: your family digs for scorpions below while you keep watch from a mound. Tap the “?” to see who is coming, then give the right alarm: for an eagle in the sky everyone dives into the nearest small hole; for a jackal or a digging honey badger on the ground everyone gathers and runs back to the main burrow with many exits; for a snake in the grass everyone gangs up to drive it away. The wrong call means trouble, calling too early leaves everyone hiding and hungry, and false alarms make the family trust you less (the boy who cried wolf). When the sun is glaring, a meerkat's dark eye patches work like sunglasses, and on the last level the sentinel gets hungry and you must swap in the best-fed family member. Five levels get harder. Then help Stoffel the honey badger escape: lean a branch, stack rocks (big ones at the bottom), open the gate latches and roll mud balls, answer three honey badger questions and collect eight record cards."
  ],
  "keywords": "狐獴,哨兵,站崗,警報叫聲,天上的掠食者,地上的掠食者,圍攻,狼來了,黑眼圈,太陽眼鏡,蠍子,教學行為,日光浴鳴叫,喀拉哈里沙漠,蜜獾,平頭哥,史托菲,越獄,鬆弛的皮膚,抗蛇毒,眼鏡蛇,響蜜鴷,警戒色,胡狼,猛禽,meerkat,sentinel,guard,alarm call,aerial predator,terrestrial predator,mobbing,cry wolf,eye patches,scorpion,teaching,sunning calls,Kalahari,honey badger,ratel,Stoffel,escape artist,loose skin,venom resistance,cobra,honeyguide,warning colouration,jackal,eagle",
  "sources": [
    [
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC1088904",
      "Manser、Bell、Fletcher（2001）：狐獴對天上、地上的掠食者和蛇，叫聲不一樣，家族聽到的反應也不一樣",
      "Manser, Bell & Fletcher (2001): meerkats give different alarm calls for aerial predators, terrestrial predators and snakes, and listeners respond differently"
    ],
    [
      "https://www.cam.ac.uk/research/news/wild-meerkats-school-their-young",
      "劍橋大學：野生狐獴會教小狐獴抓蠍子（Thornton 和 McAuliffe，2006）",
      "University of Cambridge: wild meerkats teach their pups to handle scorpions (Thornton & McAuliffe, 2006)"
    ],
    [
      "https://nationalzoo.si.edu/animals/meerkat",
      "史密森尼國家動物園：狐獴眼睛周圍的黑色斑塊能減少陽光刺眼",
      "Smithsonian's National Zoo: the dark patches around a meerkat's eyes reduce the sun's glare"
    ],
    [
      "https://animals.sandiegozoo.org/animals/honey-badger-ratel",
      "聖地牙哥動物園：蜜獾又厚又鬆的皮，被咬住脖子也能轉身反咬",
      "San Diego Zoo: a honey badger's tough, loose skin lets it twist around and bite an attacker holding its neck"
    ],
    [
      "https://www.cam.ac.uk/stories/birds-and-the-badgers",
      "劍橋大學：響蜜鴷和蜜獾「合作找蜂蜜」的說法，大多數地方的人都沒看過（2023）",
      "University of Cambridge: most communities surveyed had never seen honeyguides and honey badgers working together (2023)"
    ]
  ],
  "podcast": {
    "ep": "EP.218",
    "title": [
      "沙漠裡的特種部隊：狐獴的生存黑科技與女王傳奇",
      "Special forces of the desert: the meerkat's survival tech and the legend of the queen"
    ],
    "url": "https://play.kidsci.app/ep/218/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "狐獴哨兵（遊戲的設定，秒和格子都是遊戲的單位）\n三種警報：🦅 天上（老鷹）→ 大家 0.5 秒鑽進最近的小洞；🐾 地上（胡狼、蜜獾）→ 先集合 1.4 秒、再一起跑回主洞 1.4 秒；🐍 蛇 → 集合走到蛇旁邊 1.2 秒，一起圍攻 1.8 秒蛇就離開\n從出現到撲上來：老鷹 6 秒、胡狼 8 秒、蜜獾 9 秒、蛇 7 秒；靠近到紅圈（老鷹 7 成、胡狼 5 成、蜜獾和蛇 5.5 成的路）就是「現在叫剛剛好」\n叫錯的結果：老鷹來時在空地上集合 → 老鷹俯衝變快 3.2 倍；蜜獾來時躲在小洞 → 被挖出來；圍攻胡狼或蜜獾 → 牠們不怕；蛇沒有被圍攻 → 小狐獴被嚇到\n胡狼不會挖洞：躲在小洞裡也安全，可是牠會在洞口等 5 秒，大家吃不到東西\n亂叫（沒有危險）：大家白躲 3 秒，「相信」少一顆；每少一顆，家族反應慢 0.5 秒；叫對一次又多一顆（最多 3 顆）\n食物：大家在外面找東西吃時每秒 1 份；沒有哨兵站崗時只有一半（大家要自己抬頭看）\n過關：太陽下山時至少還有 1 顆心，而且食物到達目標（13–15 份）；第 5 關哨兵每秒變餓 1/16，換班要 1 秒\n星星：過關 1 顆、沒有被撲到 1 顆、沒有亂叫 1 顆\n\n史托菲越獄（遊戲格）\n牆高 200，史托菲站起來搆得到 62\n樹枝靠牆：長的 150、短的 70\n石頭高 62／50／40／26、寬 92／68／48／30；上面的比下面寬 8 以上就會滾下來\n門閂在 150 的高度；泥巴球高 46，上面每多一顆就被壓扁 9",
    "Meerkat sentinel (game settings, in game seconds and units)\nThree alarms: 🦅 Sky (eagle) → everyone dives into the nearest small hole in 0.5 s; 🐾 Ground (jackal, honey badger) → gather for 1.4 s, then run together to the main burrow in 1.4 s; 🐍 Snake → gather at the snake in 1.2 s, mob it together for 1.8 s and it leaves\nFrom appearing to attacking: eagle 6 s, jackal 8 s, honey badger 9 s, snake 7 s; reaching the red ring (70% of the way for an eagle, 50% for a jackal, 55% for a badger or snake) means “call now”\nWrong calls: gathering in the open with an eagle overhead makes it dive 3.2 times faster; hiding in small holes from a honey badger means it digs them out; mobbing a jackal or badger fails because they are not afraid; a snake that is not mobbed frightens a pup\nJackals cannot dig: small holes are safe, but the jackal waits at the hole for 5 s and nobody eats\nFalse alarm (no danger): everyone hides for 3 s for nothing and loses one “trust”; each missing trust slows the family by 0.5 s; each correct call earns one back (3 at most)\nFood: 1 portion a second while the family forages; half as much with no sentinel on guard (everyone has to look up themselves)\nTo clear a level: at sunset at least 1 heart left and enough food (13–15 portions); on level 5 the sentinel gets 1/16 hungrier each second and a swap takes 1 s\nStars: 1 for clearing, 1 for no attacks, 1 for no false alarms\n\nStoffel's escape (game units)\nWall 200 high; standing up, Stoffel reaches 62\nBranches against the wall: long 150, short 70\nRocks 62/50/40/26 high and 92/68/48/30 wide; one more than 8 wider than the one below rolls off\nGate bolt at 150; mud balls 46 high, squashed by 9 for every ball on top"
  ],
  "limit": [
    "這是幫助理解的簡化模型。科學家（Manser 等人，2001）發現狐獴對天上的掠食者、地上的掠食者和蛇會發出不同的叫聲，也會用叫聲表示危險有多急；家族聽到天上警報會趕快躲，聽到地上警報比較會先集合、看清楚，聽到招集叫聲會一起去圍攻蛇。遊戲把它們簡化成三個按鈕，每種反應要幾秒、叫錯會怎樣、「相信」和食物的數字都是遊戲的設定。真實的狐獴遇到危險最後大多還是躲進洞裡，有時也會一起圍攻胡狼；遊戲裡「圍攻胡狼一定失敗」、「蜜獾會把小洞挖開」是為了好玩的簡化（蜜獾很會挖洞抓躲在地洞裡的動物，但狐獴遇到蜜獾的真實反應不一定像遊戲這樣）。「狼來了」（亂叫會讓家族比較不相信）在其他動物的研究比較多，用在狐獴是遊戲的設定。站崗的哨兵大多是剛吃飽的狐獴（Clutton-Brock 等人，1999），所以第 5 關要選吃最飽的換班。黑眼圈減少陽光刺眼、耳朵能關起來擋沙是動物園的資料；狐獴對蠍毒只有一部分的抵抗力，牠們也會先咬掉毒刺。2026 年的研究發現狐獴早上曬太陽時的輕聲叫，可能像用聲音維持感情，還在研究中。蜜獾鬆鬆的厚皮、對部分眼鏡蛇毒有抵抗力是真的，但不是完全不怕；被咬「睡一覺就好」的故事是個別觀察。史托菲是南非莫荷洛荷洛野生動物復育中心的蜜獾，用樹枝、石頭、耙子、泥巴球和打開門閂逃出去的故事來自紀錄片和報導，遊戲的順序和高度是編的。響蜜鴷帶蜜獾找蜂巢的說法還沒有可靠證據。狐獴是野生動物，不適合養在家裡。",
    "This is a simplified model to build intuition. Scientists (Manser et al., 2001) found that meerkats give different calls for aerial predators, terrestrial predators and snakes, and also signal how urgent the danger is; listeners hurry to hide at aerial alarms, tend to gather and look first at terrestrial alarms, and go to mob the snake at recruitment calls. The game turns these into three buttons; how many seconds each response takes, what happens after a wrong call, and the trust and food numbers are game settings. Real meerkats usually end up in a burrow and sometimes mob jackals too; in the game “mobbing a jackal always fails” and “honey badgers dig out small holes” are simplifications for play (honey badgers are skilled at digging animals out of burrows, but real meerkat responses to them may differ). The “cry wolf” rule is better studied in other animals and is a game setting here. Sentinels are usually meerkats that have just eaten (Clutton-Brock et al., 1999), which is why level 5 asks you to swap in the best-fed member. Eye patches that cut glare and ears that close against sand come from zoo fact sheets; meerkats are only partly resistant to scorpion venom and often bite off the sting first. A 2026 study suggests soft calls while sunbathing may help keep social bonds, and research continues. A honey badger's loose, tough skin and partial resistance to some cobra venom are real, but it is not completely immune; stories of a badger “sleeping it off” after a bite are individual observations. Stoffel is a honey badger at the Moholoholo Wildlife Rehabilitation Centre in South Africa; his escapes using branches, rocks, a rake, mud balls and gate latches come from a documentary and news reports, and the order and heights in the game are invented. There is no reliable evidence yet that honeyguides lead honey badgers to bees' nests. Meerkats are wild animals and do not make good pets."
  ]
};
