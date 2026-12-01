window.CONFIG={
  "id": "I18",
  "path": "fireworks",
  "status": "complete",
  "topic": "physics",
  "icon": "🎆",
  "title": [
    "煙火師的化學密碼",
    "The firework maker's chemistry code"
  ],
  "question": [
    "觀眾要紅色、紫色，還是綠加藍？把對的金屬「星火球」裝進煙火彈、按住點引信，在炸開區按「炸開！」。再當變身偵探：這是換衣服，還是變成別人？",
    "Red, purple, or green and blue? Load the right metal “stars” into the shell, hold to light the fuse and press “Burst!” in the burst zone. Then be a change detective: is it just a change of clothes, or something brand new?"
  ],
  "extras": [
    "fireworks-model.js",
    "fireworks.css",
    "fireworks.js"
  ],
  "date": "2026-11-28",
  "description": [
    "當一次煙火師：夜空下的觀眾點了紅色、綠加藍、神祕紫色的煙火。把鍶、鈉、鋇、銅做的星火球裝進煙火彈，按住火柴給引信足夠的「活化能」，煙火彈飛上天以後，在金色的炸開區按「炸開！」。顏色錯了、鈉的黃光把別人蓋掉、炸太低嚇到觀眾、炸進雲裡、變成啞彈，隊長都會說為什麼、怎麼改。五關由簡到難，最後是跨年連發大秀。再當變身偵探，把冰塊融化、木頭燒成炭、烤蛋糕、鐵生鏽等變化，拖進「換衣服（物理變化）」或「變成別人（化學變化）」，看原子積木怎麼重組、數量為什麼一顆都沒少。",
    "Be a firework maker. The crowd under the night sky orders red, green and blue, and mysterious purple. Load stars made with strontium, sodium, barium and copper into the shell, hold the match long enough to give the fuse its “activation energy”, and once the shell is flying press “Burst!” in the golden burst zone. Wrong colour, sodium's yellow drowning out the rest, bursting too low over the crowd, bursting inside the clouds or a dud: the Captain explains why and how to fix it. Five levels get harder, ending with a New Year's Eve show. Then be a change detective: drag melting ice, burning wood, baking a cake, rusting iron and more into “change of clothes (physical change)” or “someone new (chemical change)”, and watch the atom blocks rearrange with not a single one lost."
  ],
  "keywords": "煙火,焰色反應,化學變化,物理變化,原子,分子,活化能,鍶,鈉,鋇,銅,紫色煙火,星火球,引信,原子守恆,跨年煙火,fireworks,flame colour,flame test,chemical change,physical change,atom,molecule,activation energy,strontium,sodium,barium,copper,firework shell,conservation of atoms",
  "sources": [
    [
      "https://www.usgs.gov/faqs/what-minerals-produce-colors-fireworks?page=1",
      "USGS：煙火的顏色來自哪些礦物（鍶紅、鈉黃、鋇綠、銅藍、銅＋鍶薰衣草紫）",
      "USGS: which minerals make the colours in fireworks (strontium red, sodium yellow, barium green, copper blue, copper + strontium lavender)"
    ],
    [
      "https://www.pbs.org/wgbh/nova/article/fireworks-chemistry-colors",
      "NOVA：煙火的科學——原子受熱變興奮、放出特定顏色的光，藍色最難做",
      "NOVA: the science of fireworks, how heated atoms give off light of particular colours, and why blue is hardest"
    ],
    [
      "https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/18:_Kinetics/18.03:_Activation_Energy",
      "LibreTexts 化學：活化能——煙火要等引信燒到、給了熱才會開始反應",
      "LibreTexts Chemistry: activation energy, and why fireworks only react once the fuse burns down and supplies heat"
    ],
    [
      "https://education.nationalgeographic.org/resource/changes-matter-physical-vs-chemical-changes/",
      "國家地理教育：物質的變化——物理變化和化學變化",
      "National Geographic Education: changes in matter, physical versus chemical changes"
    ]
  ],
  "podcast": {
    "ep": "EP.59",
    "title": [
      "繽紛閃耀的夜空舞會：解開煙火顏色的化學密碼",
      "A dazzling dance in the night sky: cracking the chemistry code of firework colours"
    ],
    "url": "https://play.kidsci.app/ep/59/",
    "island": "https://play.kidsci.app/"
  },
  "formula": [
    "焰色（真的）\n鍶＝紅、鈉＝黃、鋇＝綠、銅＝藍；紫色＝鍶＋銅一起放\n遊戲的混色規則（簡化）：同一種＝那個顏色；鍶＋銅＝紫；有鈉又有別的＝只看得到黃色（鈉的黃光太強）；其他兩種放在一起＝兩種顏色一起出現\n\n煙火師挑戰（遊戲的設定，單位是遊戲格和秒，不是公尺）\n一顆煙火彈裝 2 組星火球\n點引信：按住 0.8 秒才點得著（活化能）；太早放開，每秒少掉 1.4 倍\n重力每秒讓煙火彈慢 100 格；第 1 關最高飛到 400 格，之後 470–480 格；第 2 關起有雲，雲底就在炸開區上面一點\n炸開區：每個訂單有自己的高度範圍（例如 290–395 格）；離正中間在炸開區高度兩成以內算「完美」\n失敗：太低（低於炸開區）、太高（炸進雲裡）、顏色不對、鈉把顏色蓋掉、啞彈（掉回地上都沒炸）、超過時間\n第 4 關 3 發要在 50 秒內完成，第 5 關 4 發要在 70 秒內完成\n星星：全部成功 1 顆，一半以上完美 2 顆，全部完美 3 顆\n\n變身偵探（遊戲的設定）\n三個案件：6 張不計時、8 張每張 9 秒、6 張每張 6 秒；3 顆愛心，分錯或超時少一顆\n分對一張 100 分，連擊每多一張 +20（最多 +200），計時案件再加剩下時間的獎勵（最多 50）\n原子積木：變化前後每一種原子的數量都一樣",
    "Flame colours (real)\nStrontium = red, sodium = yellow, barium = green, copper = blue; purple = strontium and copper together\nThe game's mixing rule (simplified): one kind = that colour; strontium + copper = purple; sodium with anything else = only yellow shows (sodium's yellow is too strong); any other two kinds = both colours appear\n\nFirework maker challenge (game settings, in game units and seconds, not metres)\nEach shell holds 2 sets of stars\nLighting the fuse: hold for 0.8 seconds to light it (activation energy); let go too early and it drains 1.4 times as fast\nGravity slows the shell by 100 units every second; on level 1 it rises to 400 units, then 470–480; from level 2 there are clouds just above the burst zone\nBurst zone: each order has its own height range (for example 290–395 units); within two tenths of the zone's height from its middle counts as “perfect”\nFailures: too low (below the zone), too high (inside the clouds), wrong colour, sodium drowning the colours, a dud (it falls back without bursting), running out of time\nLevel 4: 3 shells within 50 seconds; level 5: 4 shells within 70 seconds\nStars: all successful 1 star, at least half perfect 2 stars, all perfect 3 stars\n\nChange detective (game settings)\nThree cases: 6 cards with no timer, 8 cards at 9 seconds each, 6 cards at 6 seconds each; 3 hearts, and a wrong answer or running out of time costs one\nEach right answer scores 100, plus 20 for each card in a combo after the first (up to +200), plus a time bonus on timed cases (up to 50)\nAtom blocks: every kind of atom has the same count before and after a change"
  ],
  "limit": [
    "這是幫助理解的簡化模型。真的煙火彈靠事先算好長度的延時引信，在高空自動炸開，也常用電子點火；遊戲讓你自己按「炸開！」抓時機，是為了好玩。高度、速度、點火要按多久都是遊戲的數字，不是公尺或真的秒數。真的星火球是金屬鹽（例如硝酸鍶、氯化銅）加上燃料和黏合劑，不是純金屬；紫色煙火的濃淡要看鍶和銅的比例，藍色因為銅太熱就不藍了，是最難做的顏色。「鈉的黃光會把別的顏色蓋掉」是真的困擾，遊戲把它簡化成只看得到黃色。原子積木的圖是示意：水、二氧化碳、鐵鏽、小蘇打和光合作用的原子數量照真的化學式；蛋、消化、煙火和引擎的分子大大簡化（引擎用最簡單的燃料分子甲烷來畫）。台北 101 第一次跨年煙火是 2004 年 12 月 31 日開幕那天，大約 35 秒，依新聞報導和維基百科（也有資料寫 2005 年開始）。煙火和火藥非常危險，小朋友不要自己點，要在大人陪伴下、在合法的地方遠遠地看。",
    "This is a simplified model to build intuition. Real shells burst high up on their own thanks to a time-delay fuse cut to the right length, and electronic firing is common too; here you press “Burst!” yourself because it is more fun. Heights, speeds and how long to hold the match are game numbers, not metres or real seconds. Real stars are metal salts (such as strontium nitrate or copper chloride) mixed with fuel and binder, not pure metals. How purple a purple firework looks depends on the balance of strontium and copper, and blue is the hardest colour because copper stops glowing blue when it gets too hot. Sodium's yellow drowning out other colours is a real problem for firework makers; the game simplifies it to only yellow showing. The atom block pictures are illustrations: the atom counts for water, carbon dioxide, rust, baking soda and photosynthesis follow the real formulas, while the egg, digestion, firework and engine molecules are greatly simplified (the engine uses methane, the simplest fuel molecule). Taipei 101's first New Year's Eve fireworks were on its opening day, 31 December 2004, and lasted about 35 seconds, according to news reports and Wikipedia (some sources say the tradition began in 2005). Fireworks and gunpowder are very dangerous: children must never light them, and should only watch from far away at legal displays with a grown-up."
  ]
};
