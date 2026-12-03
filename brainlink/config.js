window.CONFIG={
  "id": "L11",
  "path": "brainlink",
  "status": "complete",
  "topic": "biology",
  "icon": "🧠",
  "title": [
    "大腦接線員：幫記憶找到路",
    "Brain switchboard: help memories find their way"
  ],
  "question": [
    "看到蛋糕，為什麼會想起生日派對？把訊號從「看到」一站一站送到「想起來」，常走的路會變成高速公路！斑塊和糾結擋路時，你還找得到路嗎？再教一個小小 AI 分水果，看看線斷了它會怎麼亂講！",
    "Why does seeing a cake make you remember a birthday party? Pass a signal, stop by stop, from “see” to “remember”, and the paths you use become highways! Can you still find a way when plaques and tangles block the road? Then teach a tiny AI to sort fruit and see how it makes things up when a wire breaks!"
  ],
  "extras": [
    "brainlink-model.js",
    "brainlink.css",
    "brainlink.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次大腦的接線員：眼睛看到蛋糕、小狗或音樂，用手指從發亮的圖畫一條路，經過一個一個神經元，把訊號送到對的記憶。粗的路跑得快，太細太長的路訊號會在半路熄掉；每走一次那條路就變粗（突觸可塑性），不用的路會慢慢變細。後面的關卡長出黃色的類澱粉蛋白斑塊和打結的 Tau 蛋白糾結，要繞路、在時間內想起來，失敗時隊長會說原因。再教一個小小 AI：點連線調整權重，讓它分對蘋果、香蕉和檸檬，最後找出斷掉的線，看它怎麼很有自信地說錯（AI 的幻覺），收集四張真實的科學紀錄卡。",
    "Be the brain’s switchboard operator. Your eyes see a cake, a puppy or some music: draw a path with your finger from the glowing picture through neuron after neuron to send the signal to the right memory. Thick paths are fast, and on thin, long paths the signal fades out halfway. Every trip makes the path thicker (synaptic plasticity), and paths you stop using slowly thin out. Later levels grow yellow amyloid plaques and knotted tau tangles, so you must find a way around and remember in time, and after every failure the Captain explains why. Then teach a tiny AI: tap its wires to set the weights so it sorts apples, bananas and lemons, and finally find the broken wires and watch it confidently get things wrong (an AI hallucination). Collect four real science record cards."
  ],
  "keywords": "大腦,神經元,樹突,軸突,突觸,突觸可塑性,記憶,學習,高速公路,類神經網路,人工智慧,AI,權重,AI幻覺,阿茲海默症,失智症,類澱粉蛋白,斑塊,Tau蛋白,糾結,海馬迴,赫布,感知器,brain,neuron,dendrite,axon,synapse,synaptic plasticity,memory,learning,neural network,artificial intelligence,weights,AI hallucination,Alzheimer's disease,dementia,amyloid plaques,tau tangles,hippocampus,Hebb,perceptron",
  "sources": [
    [
      "https://qbi.uq.edu.au/node/2157",
      "昆士蘭大學腦科學研究所：神經元是什麼（樹突、細胞本體、軸突、突觸）",
      "Queensland Brain Institute: what is a neuron (dendrites, cell body, axon, synapse)"
    ],
    [
      "https://www.mcgill.ca/neuro/about/donald-hebb-phd",
      "麥基爾大學神經研究所：赫布和他 1949 年提出的「細胞集合」與連結變強的想法",
      "The Neuro, McGill University: Donald Hebb and his 1949 ideas about cell assemblies and connections growing stronger"
    ],
    [
      "https://www.nia.nih.gov/health/alzheimers-causes-and-risk-factors/what-happens-brain-alzheimers-disease",
      "美國國家老化研究所：阿茲海默症時大腦發生什麼事（斑塊、糾結、神經元失去連結）",
      "US National Institute on Aging: what happens to the brain in Alzheimer’s disease (plaques, tangles, neurons losing connections)"
    ],
    [
      "https://www.alz.org/getmedia/76e51bb6-c003-4d84-8019-e0779d8c4e8d/alzheimers-facts-and-figures.pdf",
      "阿茲海默症協會 2024 年報告：斑塊在神經元外面、糾結在裡面，干擾突觸的通訊",
      "Alzheimer’s Association, 2024 Facts and Figures: plaques outside neurons and tangles inside interfere with communication at synapses"
    ],
    [
      "https://psychology.cornell.edu/news/professors-perceptron-paved-way-ai-60-years-too-soon",
      "康乃爾大學：羅森布拉特 1958 年的感知器，早期的類神經網路",
      "Cornell University: Frank Rosenblatt’s 1958 Perceptron, an early neural network"
    ]
  ],
  "podcast": {
    "ep": "C.9",
    "title": [
      "腦袋裡的雲端硬碟：從AI晶片看透阿茲海默症",
      "The cloud drive in your head: understanding Alzheimer’s disease through AI chips"
    ],
    "url": "https://play.kidsci.app/ep/c9/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "記憶接線員（遊戲的設定，單位是遊戲格和秒，不是真的大腦的數字）\n每條路的粗細是 0 到 1；還沒練習過的路是 0.15\n訊號的速度：420 ×（0.3 + 粗細）格／秒，所以粗的路快大約 3 倍\n訊號一出發有 1 份亮度；每走 1 格掉 0.000375 ÷（粗細 + 0.15）份，掉光就在半路熄掉\n訊號每走完一段路，那段路變粗 0.2（最多到 1）；熄掉的那一段也會變粗 0.1\n第 2 關起：一段路 3 秒沒用，就每秒變細 0.015，最細回到 0.15\n斑塊：長在兩個神經元之間，那段路的粗細慢慢變成 0，訊號過不去；糾結：長在神經元上，訊號到了就卡住\n每一關 3 顆愛心；看到圖之後要在 12、10、11、12 秒內想起來，不然少一顆愛心\n過關要想起 3、5、6、8 次；最後一關每想起一次就多長一個斑塊或糾結（最多 6 個），但一定留一條走得通的路\n\n教小小 AI（遊戲的設定）\n每條線的權重是 0、1、2、3（點一下加 1，到 3 再點回到 0）\n水果有的特徵算 1，沒有算 0；每種水果的分數 = 有的特徵 × 那條線的權重，全部加起來\n分數最高的就是小小 AI 的答案；一樣高的時候它用猜的（這時候不算答對）\n蘋果＝紅色＋圓圓的；香蕉＝黃色＋長長的；檸檬＝黃色＋圓圓的\n任務 3 的小小 AI 本來的權重：紅→蘋果 3、圓→蘋果 1、黃→香蕉 1、長→香蕉 3、黃→檸檬 2、圓→檸檬 2；三回合各剪斷一兩條（變成 0）",
    "Memory switchboard (game settings, in game units and seconds, not real brain numbers)\nEach path has a thickness from 0 to 1; a path that has never been practised is 0.15\nSignal speed: 420 × (0.3 + thickness) units a second, so thick paths are about 3 times faster\nA signal starts with 1 unit of brightness and loses 0.000375 ÷ (thickness + 0.15) for every unit it travels; when it runs out, it fades halfway\nEvery time a signal finishes a stretch of path, that stretch gets 0.2 thicker (up to 1); the stretch where it fades gets 0.1 thicker\nFrom level 2: a stretch unused for 3 seconds thins by 0.015 a second, down to 0.15\nPlaque: grows between two neurons; that stretch’s thickness drops to 0 and no signal gets past. Tangle: grows on a neuron, and a signal that arrives gets stuck\nEach level has 3 hearts; after a picture lights up you have 12, 10, 11 or 12 seconds to remember, or you lose a heart\nRemember 3, 5, 6 or 8 times to clear a level; on the last level every memory grows another plaque or tangle (at most 6), but one working path is always left\n\nTeach the tiny AI (game settings)\nEach wire has a weight of 0, 1, 2 or 3 (each tap adds 1; after 3 it goes back to 0)\nA feature the fruit has counts as 1, one it lacks as 0; each fruit’s score = features × weights, all added up\nThe highest score is the tiny AI’s answer; if there is a tie it guesses (which does not count as correct)\nApple = red + round; banana = yellow + long; lemon = yellow + round\nThe trained tiny AI in mission 3 starts with red→apple 3, round→apple 1, yellow→banana 1, long→banana 3, yellow→lemon 2, round→lemon 2; each of three rounds cuts one or two wires (sets them to 0)"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的大腦裡沒有人在「畫路線」，一個想法會同時用到成千上萬個神經元；訊號在軸突上是電的，到了突觸變成化學物質傳過去。「一起用的連結會變強、不用的會變弱」（突觸可塑性，赫布在 1949 年提出的想法）是真的研究方向，但實際的機制比「走一次變粗一點」複雜得多，遊戲裡的粗細、速度、亮度和時間都是遊戲的設定。類神經網路的「權重」是受大腦啟發的數字，AI 學習的方法（例如反向傳播）和大腦並不一樣。節目把「AI 的幻覺」和「阿茲海默症忘記事情」放在一起比較，這是一個幫助理解「連結很重要」的比喻，不是同一個原理：大型語言模型的幻覺通常是因為它依照學過的資料「猜」出聽起來合理的句子，不是因為某條線斷掉；遊戲裡把權重歸零造成答錯，只是示意。阿茲海默症初期常先出現突觸和連結的問題，但隨著病情發展，神經元也會大量受損、死亡；類澱粉蛋白和 Tau 蛋白到底怎麼造成症狀，科學家還在研究。遊戲裡可以繞路、多練習就過關，但真實的阿茲海默症目前不能靠練習治好；陪伴、耐心和找醫師幫忙才是重要的。AI 正被用來分析腦部影像和資料、研究早期發現的方法，大多還在研究階段。",
    "This is a simplified model to build intuition. Nobody “draws a path” in a real brain; a single thought uses many thousands of neurons at once, and the signal is electrical along the axon and chemical across the synapse. “Connections used together get stronger and unused ones weaken” (synaptic plasticity, an idea Donald Hebb put forward in 1949) is a real line of research, but the actual mechanisms are far more complex than “one trip makes it a bit thicker”; the thickness, speed, brightness and timing in the game are game settings. The “weights” in an artificial neural network are numbers inspired by the brain, and the way AIs learn (for example backpropagation) is not how brains learn. The episode compares “AI hallucination” with forgetting in Alzheimer’s disease as a metaphor to show that connections matter; it is not the same mechanism. A large language model usually hallucinates because it generates plausible-sounding text from patterns in its training data, not because a wire is cut; setting weights to zero in the game is only an illustration. Early in Alzheimer’s disease, problems with synapses and connections often come first, but as the disease progresses many neurons are damaged and die, and exactly how amyloid and tau cause the symptoms is still being researched. In the game, going around and practising wins the level, but real Alzheimer’s disease cannot currently be cured by practice; company, patience and a doctor’s help are what matter. AI is being used to study brain scans and data and to look for earlier ways to detect the disease, mostly still at the research stage."
  ]
};
