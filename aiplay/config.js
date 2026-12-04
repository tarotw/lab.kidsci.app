window.CONFIG={
  "id": "L13",
  "path": "aiplay",
  "status": "complete",
  "topic": "digital",
  "icon": "🤖",
  "title": [
    "打敗電腦大魔王：從深藍到 AlphaGo",
    "Beat the computer boss: from Deep Blue to AlphaGo"
  ],
  "question": [
    "電腦下棋為什麼這麼強？和越算越深的機器人下圈圈叉叉，看它的搜尋樹一枝一枝長出來；再用骨頭教一隻 AI 小狗自己走回家！",
    "Why are computers so good at games? Play noughts and crosses against robots that look further and further ahead and watch their search trees grow branch by branch, then use bones to teach an AI puppy to find its own way home!"
  ],
  "extras": [
    "aiplay-model.js",
    "aiplay.css",
    "aiplay.js"
  ],
  "date": "2026-11-28",
  "description": [
    "和四個機器人下圈圈叉叉：一步仔只看自己的下一步，兩步仔會擋你，四步博士看得到簡單的陷阱，深藍魔王把每一種下法都算完。電腦想的時候，畫面上會長出一棵搜尋樹、數字一直跳（「我算了 549,945 種下法！」），每個空格還會冒出它的判斷：會贏、會輸、還是看不出來。每一關有 3 局機會：前三關要布下「雙頭陷阱」贏一局，最後一關守成和局就過關；輸了隊長會說為什麼，下一局亮出提示，越早過關星星越多。再當一次 AI 訓練師：小狗每走一步就回頭看你，走對了給骨頭、走錯了說不行，看牠的經驗表一格一格亮起來，最後讓牠像 AlphaGo 一樣自己練習 10 次、100 次、1,000 次走出大迷宮，收集四張真實的人機大戰紀錄卡。",
    "Play noughts and crosses against four robots: One-Step only thinks about its own next move, Two-Step blocks you, Dr Four-Step can spot simple traps and the Deep Blue Boss works out every possible game. While a robot thinks, a search tree grows on screen and a counter races up (“I checked 549,945 moves!”), and every empty square shows its verdict: a win, a loss or no idea. Each level gives you 3 games: set a “double trap” to win one against the first three robots, and hold the last one to a draw; after a loss the Captain explains why and shows a hint next game, and the sooner you pass, the more stars you get. Then become an AI trainer: after every step the puppy looks back at you, so give it a bone when it is right and say no when it is wrong, watch its experience table light up square by square, and finally let it practise on its own 10, 100 or 1,000 times, like AlphaGo, to find its way through a big maze. Collect four real human-versus-machine record cards."
  ],
  "keywords": "人工智慧,AI,深藍,Deep Blue,卡斯帕洛夫,西洋棋,AlphaGo,李世乭,圍棋,第37手,DeepMind,IBM,搜尋樹,暴力計算,強化學習,獎勵,自我對弈,圈圈叉叉,井字棋,演算法,算力,大數據,artificial intelligence,Kasparov,chess,Lee Sedol,Go,move 37,search tree,brute force,minimax,reinforcement learning,reward,self-play,noughts and crosses,tic-tac-toe,algorithm,computing power",
  "sources": [
    [
      "https://ibm.com/history/deep-blue",
      "IBM：深藍每秒可以評估 2 億個西洋棋局面，1997 年打敗世界棋王卡斯帕洛夫",
      "IBM: Deep Blue could evaluate 200 million chess positions a second and beat world champion Garry Kasparov in 1997"
    ],
    [
      "https://deepmind.google/research/alphago/",
      "Google DeepMind：AlphaGo 4:1 贏了李世乭、第 37 手、圍棋的可能局面比宇宙的原子還多",
      "Google DeepMind: AlphaGo beat Lee Sedol 4–1, move 37, and Go has more possible positions than there are atoms in the universe"
    ],
    [
      "https://research.google/pubs/mastering-the-game-of-go-with-deep-neural-networks-and-tree-search/",
      "Nature 論文（2016）：AlphaGo 先學人類高手的棋譜，再自己跟自己下來學習",
      "Nature paper (2016): AlphaGo learned from human expert games and then from playing against itself"
    ],
    [
      "https://www.npr.org/sections/thetwo-way/2016/03/13/470284113/after-three-losses-master-go-player-scores-a-win-against-computer",
      "NPR：連輸三局後，李世乭在第 4 局用第 78 手贏回一局",
      "NPR: after three losses, Lee Sedol won game 4 with his move 78"
    ],
    [
      "https://alumni.umich.edu/education-gateway/what-is-reinforcement-learning-an-ai-researcher-explains-a-key-method-of-teaching-machines-and-how-it-relates-to-training-your-dog/",
      "密西根大學：強化學習是什麼？和訓練小狗有什麼像",
      "University of Michigan: what reinforcement learning is, and how it is like training your dog"
    ]
  ],
  "podcast": {
    "ep": "SP.28",
    "title": [
      "AI 遊戲大爭霸：從深藍到 AlphaGo 的進化史",
      "The great AI game battle: from Deep Blue to AlphaGo"
    ],
    "url": "https://play.kidsci.app/ep/s28/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "打敗電腦大魔王（圈圈叉叉，遊戲的設定）\n電腦往後看幾步：一步仔 1 步、兩步仔 2 步、四步博士 4 步、深藍魔王全部（最多 9 步）\n看得到的輸贏才算數：會贏 +100 分以上（越快贏越高）、會輸 -100 分以下、看不出來 0 分；分數一樣的格子隨便選一個\n兩步仔和四步博士的第一手：一樣好的時候，邊邊（上下左右中間那格）被選中的機會是別的格子的 5 倍（看得淺，分不出邊邊比較差）\n深藍魔王一樣好的時候，一半的機會挑「你最容易下錯」的那一格\n「算了幾種下法」＝不剪枝、一個一個數，往後看那幾步會經過的局面數。空棋盤全部算完是 549,945 個\n過關：每次挑戰有 3 局機會，前三關贏 1 局、最後一關和局 1 次就過關；第 1 局過關 3 顆星、第 2 局 2 顆、第 3 局 1 顆。每一步 20 秒（最後一關 15 秒），時間到算輸\n輸過一次以後，會亮出「💡 提示」格子（過關機會最高的下法）\n\n訓練 AI 小狗（強化學習的簡化版）\n經驗表：每一格記 4 個數字（往上、右、下、左好不好），一開始都是 0\n散步時：大部分照經驗表最大的方向走，四次裡大約有一次亂試\n給骨頭 +1、說不行 -1，只記在剛剛走的那一步：新數字 = 舊數字 + 0.6 ×（獎勵 + 0.3 × 下一格最大的數字 - 舊數字）\n考試：只照經驗表走；這一格的數字都不到 0.02 就是「不知道往哪走」\n自己練習（第 3 關）：到家 +1、踩泥巴 -1、每走一步 -0.02，下一格的經驗算 9 成，四次裡大約有一次亂試",
    "Beat the computer boss (noughts and crosses, game settings)\nHow far ahead each robot looks: One-Step 1 move, Two-Step 2, Dr Four-Step 4, the Deep Blue Boss all of them (up to 9)\nOnly wins and losses it can see count: a win scores over +100 (more for a quicker win), a loss under -100, and “no idea” 0; between equal squares it picks at random\nFor Two-Step's and Dr Four-Step's first move, among equally good squares an edge square (the middle of a side) is 5 times as likely to be picked (they look too shallow to see that edges are weaker)\nWhen moves are equally good, half the time the Deep Blue Boss picks the one where you are most likely to go wrong\n“Moves checked” = the positions it passes through when it looks that far ahead, counted one by one with no shortcuts. Working out everything from an empty board is 549,945\nTo win a level: each challenge gives you 3 games; win one against the first three robots, or get one draw against the last. Passing in game 1 earns 3 stars, game 2 earns 2 and game 3 earns 1. 20 seconds a move (15 on the last level), and running out of time loses\nAfter one loss, “💡 hint” squares light up (the moves most likely to win the level)\n\nTraining the AI puppy (a simplified version of reinforcement learning)\nExperience table: four numbers for every square (how good up, right, down and left are), all 0 to start\nOn a walk: it mostly goes the way with the biggest number and tries something random about one time in four\nA bone is +1 and “no” is -1, recorded only for the step it just took: new = old + 0.6 × (reward + 0.3 × best number on the next square - old)\nTest: it only follows the table; if every number on a square is below 0.02 it does not know which way to go\nPractising on its own (level 3): reaching home +1, mud -1, every step -0.02; the next square's experience counts 90%, and about one try in four is random"
  ],
  "limit": [
    "這是幫助理解的簡化模型。遊戲裡的機器人只是用很小的搜尋樹下圈圈叉叉，不是真的深藍或 AlphaGo。真的深藍是 IBM 專門為西洋棋做的超級電腦，IBM 說它每秒可以評估 2 億個局面；比賽時實際的平均速度比較低（設計者後來的論文寫大約每秒 1 億多個），所以這裡寫「上億個」。深藍也不是什麼都算到底：西洋棋太大了，它往後算很多步，再用人寫好的規則判斷局面好壞。圍棋可能局面「大約 10 的 170 次方」是 DeepMind 的說法，這個數字有時被當成「可能的下法」，兩者不一樣。AlphaGo 用神經網路學「哪裡看起來比較好」，再配合搜尋；它先學人類高手的棋譜，再自己跟自己下來進步，這裡說的「直覺」是比喻。第 37 手「人類大約萬分之一會這樣下」是 DeepMind 依它的程式估計的機率。AI 小狗的經驗表是強化學習最簡單的樣子（類似 Q 學習），數字和規則是遊戲的設定；真的小狗靠的是大腦，不是表格。AI 很會預測和模仿，但沒有真的心情，小狗搖尾巴只是畫面效果。相關的一集：SP.27〈隱形的室友：AI 如何讀懂你的心？〉（https://play.kidsci.app/ep/s27/）。",
    "This is a simplified model to build intuition. The robots in the game play noughts and crosses with tiny search trees; they are not the real Deep Blue or AlphaGo. The real Deep Blue was a supercomputer IBM built just for chess, and IBM says it could evaluate 200 million positions a second; its average speed during the match was lower (its designers later wrote of a bit over 100 million a second), so the game says “hundreds of millions”. Deep Blue did not work everything out either: chess is far too big, so it searched many moves ahead and then judged positions with rules written by people. “About 10 to the power of 170” possible Go positions is DeepMind's figure; it is sometimes mixed up with the number of possible games, which is different. AlphaGo used neural networks to learn which moves look promising, combined with search. It learned from human expert games first and then improved by playing against itself; calling this “intuition” is a metaphor. “About a 1 in 10,000 chance that a human would play move 37” is DeepMind's estimate from its own program. The puppy's experience table is the simplest form of reinforcement learning (similar to Q-learning), and its numbers and rules are game settings; a real dog learns with its brain, not a table. AI is very good at predicting and imitating but has no real feelings; the wagging tail is just an animation. Related episode: SP.27, “The invisible roommate: how does AI read your mind?” (https://play.kidsci.app/ep/s27/)."
  ]
};
