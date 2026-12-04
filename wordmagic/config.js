window.CONFIG={
  "id": "L14",
  "path": "wordmagic",
  "status": "complete",
  "topic": "digital",
  "icon": "🪄",
  "title": [
    "AI 魔法棒：接龍機和雜訊畫家",
    "The AI magic wand: the word-chain robot and the noise painter"
  ],
  "question": [
    "會聊天的 AI 其實是超級接龍高手：一個詞一個詞，猜下一個最可能的詞。可是「聽起來最像」不一定是真的！幫接龍機翻書查證、別被抓到胡說八道；再念對咒語，把一整片雜訊變成你要的圖！",
    "A chatbot is really a super word-chain player: word by word, it guesses the most likely next word. But “sounds most likely” is not always true! Help the robot check its books so it is not caught talking nonsense, then say the right spell to turn a screen full of noise into the picture you want!"
  ],
  "extras": [
    "wordmagic-model.js",
    "wordmagic.css",
    "wordmagic.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次接龍機的駕駛員：每一格會跳出幾個候選詞和它們的機率條，要在時間內選一個，把故事和回答接完。機率最高的詞常常是對的，可是遇到事實（企鵝會不會飛、蜘蛛有幾隻腳、章魚有幾顆心臟），「聽起來最像」的詞可能是錯的——這就是 AI 的幻覺。按「📚 翻書」查證據（像 RAG 讓 AI 先查資料再回答），書本有限，要留給最沒把握的格子；被抓包三次就輸。最後一關，AI 代理人會自己動手排動物園行程，你要在它寫下去之前檢查。再到「雜訊變魔術」接委託：選主角、地點、風格組成提示詞，用手指刷畫面一步一步去雜訊，看圖從雜點裡冒出來；咒語沒寫清楚，就會變出好笑的混合怪獸。",
    "Drive the word-chain robot: at every blank a few candidate words pop up with probability bars, and you must pick one in time to finish a story or an answer. The most likely word is often right, but when it comes to facts (can penguins fly, how many legs does a spider have, how many hearts does an octopus have) the word that “sounds most likely” can be wrong. That is an AI hallucination. Press “📚 Check the book” to find evidence, like RAG, which lets an AI look things up before answering. Books are limited, so save them for the blanks you are least sure about; get caught three times and you lose. On the last level an AI agent plans a zoo trip by itself, and you have to check each step before it writes it down. Then take commissions in the noise-magic studio: pick a character, a place and a style to build a prompt, swipe the picture step by step to remove the noise and watch the image appear. Leave the spell unclear and you get a funny mixed-up monster."
  ],
  "keywords": "人工智慧,AI,生成式 AI,大型語言模型,LLM,ChatGPT,文字接龍,下一個詞預測,機率,幻覺,AI 幻覺,RAG,檢索增強生成,查證,擴散模型,AI 繪圖,雜訊,去雜訊,提示詞,提示工程,AI 代理人,AI agent,人機協作,媒體素養,artificial intelligence,generative AI,large language model,next-word prediction,probability,hallucination,retrieval-augmented generation,fact-checking,diffusion model,image generation,noise,denoising,prompt,prompt engineering,AI agent,human oversight",
  "sources": [
    [
      "https://openai.com/index/why-language-models-hallucinate/",
      "OpenAI：語言模型靠「猜下一個字」學習，為什麼會一本正經地講錯（幻覺）",
      "OpenAI: language models learn by predicting the next word, and why they confidently say wrong things (hallucinations)"
    ],
    [
      "https://www.ibm.com/topics/retrieval-augmented-generation",
      "IBM：什麼是 RAG——讓 AI 回答前先去查外部資料",
      "IBM: what RAG is, letting an AI look up outside knowledge before it answers"
    ],
    [
      "https://www.ibm.com/topics/diffusion-models",
      "IBM：擴散模型怎麼把隨機雜訊一步一步「去雜訊」變成圖",
      "IBM: how diffusion models turn random noise into a picture by removing noise step by step"
    ],
    [
      "https://cloud.google.com/discover/what-is-agentic-ai",
      "Google Cloud：什麼是 AI 代理人（會自己規劃、一步一步做事的 AI）",
      "Google Cloud: what agentic AI is (AI that plans and carries out tasks step by step)"
    ]
  ],
  "podcast": {
    "ep": "SP.29",
    "title": [
      "AI 魔法棒背後的秘密：從文字接龍到畫出夢境",
      "The secret behind the AI magic wand: from word chains to painting dreams"
    ],
    "url": "https://play.kidsci.app/ep/s29/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "接龍機器人（遊戲的設定）\n每一格有 3 個候選詞，旁邊的 % 是示意的機率，不是真的模型算出來的\n候選詞有三種：對的、聽起來很像但講錯事實（幻覺）、怪怪的不通順\n標 🔎 的格子是「事實」，要小心；翻書會標出哪個詞有證據，計時停 2.5 秒\n書本：第 1 關 0 本、第 2 關 1 本、第 3 關 2 本、第 4 關 3 本\n接龍（第 1～3 關）每格限時 10、9、7 秒；時間到還沒選＝太慢了，接龍機自己挑機率最高的詞\n代理人（第 4 關）每格 4 秒後會自己寫下機率最高的詞，你要在它寫之前改\n被抓包（選錯、選到怪怪的字、太慢）：第 1～3 關 3 次就輸，第 4 關 2 次就輸\n星星：沒被抓包 3 顆，被抓包 1 次 2 顆，2 次 1 顆\n\n雜訊變魔術（遊戲的設定）\n提示詞有三格：主角（可以選兩個：第一個當頭、第二個當身體）、地點、風格\n沒選的格子 AI 只好亂猜：主角變成兩種動物拼起來、地點一半一半、風格隨便挑\n去雜訊一共 8 步；第 k 步剩下的雜訊 = cos(k ÷ 8 × 90°)，前面去得慢、後面去得快\n畫面 = 圖 × √(1 − 雜訊²) + 雜點 × 雜訊；雜訊多的時候先看到模糊的大色塊，後面才有細節\n委託第一次就對 3 顆星，第二次 2 顆，之後 1 顆",
    "Word-chain robot (game settings)\nEach blank has 3 candidate words; the % next to them are made-up probabilities for illustration, not real model outputs\nThere are three kinds of candidate: right, sounds right but gets a fact wrong (a hallucination), and odd words that make no sense\nBlanks marked 🔎 are “facts”, so be careful; checking the book marks which word has evidence and pauses the timer for 2.5 seconds\nBooks: none on level 1, 1 on level 2, 2 on level 3, 3 on level 4\nWord chain (levels 1–3): 10, 9 and 7 seconds per blank; if time runs out you were too slow and the robot picks its most likely word itself\nAgent (level 4): after 4 seconds the agent writes its most likely word by itself, so you must change it before then\nGetting caught (a wrong fact, an odd word or being too slow): 3 times loses levels 1–3, 2 times loses level 4\nStars: never caught 3, caught once 2, caught twice 1\n\nNoise magic (game settings)\nThe prompt has three parts: character (you may pick two: the first becomes the head, the second the body), place and style\nAny part left empty is guessed at random: two animals stuck together, half one place and half another, or any style\nThere are 8 denoising steps; the noise left after step k = cos(k ÷ 8 × 90°), slow at first and faster at the end\nScreen = picture × √(1 − noise²) + random dots × noise; with lots of noise you first see blurry blobs of colour, and details come later\nA commission right on the first try earns 3 stars, on the second 2, after that 1"
  ],
  "limit": [
    "這是幫助理解的簡化模型。遊戲裡的機率都是示意用的數字，不是真的模型算出來的；真的大型語言模型一次猜的是一小塊字（token），會從上萬個候選裡挑，也會加一點隨機，所以同一個問題每次回答可能不一樣。「機率最高的詞剛好是錯的」是為了讓孩子看見幻覺故意設計的：真的模型在很多常識題上表現很好，可是遇到冷門的事實、最新的消息或需要精確數字的問題，仍然可能自信地講錯（OpenAI 也說幻覺不會完全消失）。RAG 的「翻書」在真的系統裡是先用搜尋從資料庫找出相關段落，再交給模型寫答案，可以減少但不能保證沒有錯誤。動物園、門票、餵食時間都是編的，只用來練習查證；企鵝、蝙蝠、蜘蛛、鯨魚、章魚、貓熊的知識是常見的生物知識。擴散模型真的是從隨機雜訊開始、一步一步去雜訊，並用提示詞引導；但真的模型是學過大量圖片的神經網路，通常在壓縮過的「潛在空間」裡做幾十步，這裡的圖是程式用簡單形狀畫好、再和雜點混在一起的示意。AI 學習大量文字和圖片時用到別人的作品，會不會侵犯著作權，各國法院和政府還在討論，有的人認為是合理的學習、也有創作者認為需要同意或付費，目前沒有定論。節目也提到 Sora 2 等 AI 影片，這個遊戲沒有做。SP.30 講的 AI 代理人（https://play.kidsci.app/ep/s30/）會主動幫忙完成一連串任務，但花錢、做重要決定之前仍要由人檢查；小朋友使用 AI 工具請和大人一起，不要把個人資料告訴 AI。",
    "This is a simplified model to build intuition. All probabilities in the game are made up for illustration, not real model outputs. A real large language model predicts a small chunk of text (a token) at a time, picks from tens of thousands of candidates and adds a little randomness, so the same question can get different answers. “The most likely word happens to be wrong” is deliberately built in so children can see a hallucination: real models do well on many common-knowledge questions but can still confidently get rare facts, recent news or exact numbers wrong (OpenAI also says hallucinations will not disappear completely). In a real RAG system, the “book check” is a search that finds relevant passages in a database and hands them to the model to write the answer; this reduces errors but cannot guarantee there are none. The zoo, ticket prices and feeding times are invented for practising fact-checking; the facts about penguins, bats, spiders, whales, octopuses and pandas are common biology. Diffusion models really do start from random noise and remove it step by step, guided by the prompt, but a real model is a neural network trained on huge numbers of images and usually works for dozens of steps in a compressed “latent space”; the pictures here are drawn from simple shapes by the program and mixed with random dots. Whether training AI on other people’s writing and art infringes copyright is still being argued in courts and by governments: some see it as fair learning, some creators say permission or payment is needed, and there is no settled answer yet. The episode also mentions AI video such as Sora 2, which this game does not cover. The AI agents in SP.30 (https://play.kidsci.app/ep/s30/) can carry out a series of tasks on their own, but a person should still check before money is spent or important decisions are made. Children should use AI tools with a grown-up and never give an AI their personal details."
  ]
};
