'use strict';
// 狐獴哨兵——看清楚來的是誰，發對的警報叫聲（狐獴哨兵），
// 再幫蜜獾「平頭哥」史托菲疊東西越獄（平頭哥大挑戰）。規則和數字來自 sentinel-model.js。
(() => {
  const C = window.CONFIG, M = window.SentinelModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'guard';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const mobile = () => matchMedia('(max-width: 860px)').matches;

  // ---------- 文字 ----------
  const KIND_TEXT = {
    eagle: { ico: '🦅', name: ['猛鵰', 'Eagle'], where: ['天上', 'sky'] },
    jackal: { ico: '🐺', name: ['胡狼', 'Jackal'], where: ['地上', 'ground'] },
    badger: { ico: '🦡', name: ['蜜獾', 'Honey badger'], where: ['地上', 'ground'] },
    snake: { ico: '🐍', name: ['眼鏡蛇', 'Cobra'], where: ['草裡', 'grass'] },
    hornbill: { ico: '🐦', name: ['犀鳥（沒事）', 'Hornbill (harmless)'], where: ['天上', 'sky'] },
    springbok: { ico: '🦌', name: ['跳羚（沒事）', 'Springbok (harmless)'], where: ['遠方', 'far away'] },
    squirrel: { ico: '🐿️', name: ['地松鼠（鄰居）', 'Ground squirrel (neighbour)'], where: ['草裡', 'grass'] },
  };
  const CALL_TEXT = {
    air: { ico: '🦅', name: ['天上！', 'Sky!'], what: ['快鑽最近的小洞', 'Dive into a hole'] },
    ground: { ico: '🐾', name: ['地上！', 'Ground!'], what: ['集合、跑回主洞', 'Gather, run home'] },
    mob: { ico: '🐍', name: ['蛇！', 'Snake!'], what: ['大家來圍攻', 'Gang up on it'] },
  };
  const LEVEL_TEXT = {
    eagle: { ico: '🦅', name: ['天上的老鷹', 'Eagle in the sky'], short: ['老鷹', 'Eagle'] },
    jackal: { ico: '🐺', name: ['地上的胡狼', 'Jackal on the ground'], short: ['胡狼', 'Jackal'] },
    snake: { ico: '🐍', name: ['草裡的蛇・逆光', 'Snake in the grass · glare'], short: ['蛇', 'Snake'] },
    badger: { ico: '🦡', name: ['平頭哥來了', 'Here comes the honey badger'], short: ['蜜獾', 'Badger'] },
    shift: { ico: '🔄', name: ['哨兵換班大挑戰', 'Changing the guard'], short: ['換班', 'Swap'] },
  };
  const READY = {
    eagle: ['你是站在土丘上的<b>狐獴哨兵</b>，家族在下面挖蠍子吃。天上出現「？」就<b>點它</b>看清楚；是<b>老鷹</b>，等牠飛進<b>紅圈</b>開始往下衝時，按<b>🦅 天上！</b>大家會馬上鑽進最近的小洞。', 'You are the <b>meerkat sentinel</b> on the mound while your family digs for scorpions below. When a “?” appears in the sky, <b>tap it</b> to see what it is. If it is an <b>eagle</b>, wait until it turns <b>red</b> and starts to dive, then press <b>🦅 Sky!</b> and everyone dives into the nearest hole.'],
    jackal: ['這次地上也會有<b>胡狼</b>跑來。地上來的要按<b>🐾 地上！</b>大家先集合、再一起跑回有很多出口的<b>主洞</b>，要 3 秒，所以胡狼一變紅就要叫。有些「？」只是路過的鳥，<b>看清楚再叫</b>！', 'Now <b>jackals</b> come over the ground too. For ground danger press <b>🐾 Ground!</b>: everyone gathers, then runs together to the <b>main burrow</b> with many exits. That takes 3 seconds, so call as soon as the jackal turns red. Some “?” are just passing birds: <b>look before you call</b>!'],
    snake: ['<b>蛇</b>會躲在草裡，要<b>點草裡的「？」</b>才看得到。看到蛇按<b>🐍 蛇！</b>大家一起蓬毛、跳、叫，把蛇趕走。今天太陽很低很刺眼，老鷹會從<b>太陽那邊</b>來：點太陽附近看一看，狐獴的<b>黑眼圈</b>像太陽眼鏡！', '<b>Snakes</b> hide in the grass: <b>tap the “?” in the grass</b> to spot them. For a snake press <b>🐍 Snake!</b> and everyone fluffs up, jumps and calls to drive it away. The sun is low and glaring today and eagles come <b>out of the sun</b>: tap near the sun to look. A meerkat’s <b>dark eye patches</b> work like sunglasses!'],
    badger: ['<b>蜜獾「平頭哥」</b>來了！牠很會挖洞，<b>躲小洞會被挖出來</b>，也不怕狐獴圍攻。看到蜜獾要按<b>🐾 地上！</b>大家跑回主洞，從別的出口溜走。', '<b>The honey badger</b> is here! It is a great digger, so <b>small holes get dug open</b>, and it is not afraid of a meerkat mob. For a honey badger press <b>🐾 Ground!</b> so everyone runs to the main burrow and slips out of another exit.'],
    shift: ['最後一關：什麼都會來，<b>你也會肚子餓</b>！哨兵的肚子空了就會下去吃東西，沒有人站崗。肚子快空時，點下面<b>吃最飽的家人</b>來換班。', 'Last level: everything comes, and <b>you get hungry too</b>! When the sentinel’s belly is empty it goes down to eat and nobody is on guard. Before that, tap the <b>best-fed family member</b> below to swap.'],
  };
  const WIN = {
    eagle: ['<b>太陽下山了，大家都平安吃飽！</b>對付天上來的，最重要的是<b>快</b>：老鷹俯衝一下下就到了。', '<b>Sunset, and everyone is safe and fed!</b> Against danger from the sky, <b>speed</b> matters most: an eagle’s dive is over in a moment.'],
    jackal: ['<b>過關！</b>真的狐獴也會對天上和地上的敵人發出<b>不一樣的叫聲</b>，家族聽了就知道要怎麼逃。', '<b>Cleared!</b> Real meerkats also give <b>different calls</b> for danger from the sky and from the ground, so the family knows how to escape.'],
    snake: ['<b>過關！</b>狐獴遇到蛇會一起<b>圍攻</b>：蓬起毛、翹尾巴、跳來跳去一起叫，常常就把蛇趕走了。', '<b>Cleared!</b> Meerkats <b>mob</b> snakes together: fluffed up, tails high, jumping and calling, which often drives the snake away.'],
    badger: ['<b>平頭哥被你騙過去了！</b>主洞有很多出口，蜜獾在這頭挖，大家從那頭溜走。', '<b>You outsmarted the honey badger!</b> The main burrow has many exits: while it digs at one end, everyone slips out of the other.'],
    shift: ['<b>你是最棒的哨兵隊長！</b>科學家發現，去站崗的常常是<b>剛吃飽</b>的狐獴：肚子飽了，站崗最划算。', '<b>You are the best sentinel captain!</b> Scientists found that sentinels are often meerkats that have <b>just eaten</b>: with a full belly, standing guard makes the most sense.'],
  };
  const FAIL = {
    late: ['<b>太晚叫了！</b>危險已經撲上來，大家來不及逃，嚇得四處亂跑。', '<b>Too late!</b> The danger was already on them and nobody had time to escape.'],
    open: ['<b>叫錯了，老鷹撲下來！</b>天上有老鷹時叫大家出來集合，就像在空地上擺一大盤點心。', '<b>Wrong call, the eagle swooped!</b> Gathering everyone in the open with an eagle overhead is like laying out a big snack.'],
    dig: ['<b>蜜獾把小洞挖開了！</b>小洞很淺，蜜獾是挖洞高手。', '<b>The honey badger dug the hole open!</b> Small holes are shallow and badgers are expert diggers.'],
    mobbig: ['<b>圍攻錯對象了！</b>胡狼和蜜獾比狐獴大很多，平頭哥更是一點都不怕。', '<b>Wrong thing to mob!</b> Jackals and honey badgers are much bigger than meerkats, and a honey badger is not scared at all.'],
    snake: ['<b>蛇嚇到小狐獴了！</b>蛇躲在草裡，沒有人去把牠趕走。', '<b>The snake scared a pup!</b> It was hiding in the grass and nobody drove it away.'],
    hungry: ['<b>太陽下山了，可是大家還很餓……</b>躲太久、亂叫太多次，就沒時間吃東西了。', '<b>The sun has set but everyone is still hungry…</b> Too much hiding and too many false alarms left no time to eat.'],
  };
  const FIX = {
    late: ['改進：一看到「？」就<b>點它</b>看清楚；變成<b>紅圈</b>就馬上叫。', 'Fix: <b>tap</b> every “?” as soon as it appears, and call the moment it turns <b>red</b>.'],
    open: ['改進：天上有老鷹時，先按<b>🦅 天上！</b>躲好，等老鷹走了再叫別的。', 'Fix: with an eagle overhead, press <b>🦅 Sky!</b> first and wait until it leaves before any other call.'],
    dig: ['改進：看到蜜獾要按<b>🐾 地上！</b>跑回主洞，不要躲小洞。', 'Fix: for a honey badger press <b>🐾 Ground!</b> to run to the main burrow, not into a small hole.'],
    mobbig: ['改進：<b>🐍 圍攻只對蛇</b>；胡狼和蜜獾要按<b>🐾 地上！</b>', 'Fix: <b>🐍 mobbing is only for snakes</b>; for jackals and badgers press <b>🐾 Ground!</b>'],
    snake: ['改進：<b>點草裡的「？」</b>，看到蛇就按<b>🐍 蛇！</b>', 'Fix: <b>tap the “?” in the grass</b>, and press <b>🐍 Snake!</b> when you see a snake.'],
    hungry: ['改進：<b>看清楚再叫</b>，等危險變紅再叫，不要一看到就叫。', 'Fix: <b>look before you call</b>, and wait until the danger turns red instead of calling the moment you see it.'],
  };
  const NOTE = {
    miss: ['<b>老鷹撲空了！</b>大家都躲好了。', '<b>The eagle missed!</b> Everyone was safely hidden.'],
    sniff: ['在主洞口聞了聞，<b>大家早就從別的出口溜走了</b>。', 'It sniffed at the burrow, but <b>everyone had slipped out of another exit</b>.'],
    wait: ['大家躲在小洞裡很安全，可是<b>胡狼守在洞口</b>，誰都不能出來吃東西。下次叫<b>🐾 地上！</b>', 'Everyone is safe in the small holes, but <b>the jackal is waiting outside</b> and nobody can eat. Next time call <b>🐾 Ground!</b>'],
    mobbed: ['<b>蛇被趕走了！</b>大家一起蓬毛、跳、叫，好勇敢！', '<b>The snake was driven off!</b> Everyone fluffed up, jumped and called together. So brave!'],
    snakewait: ['大家躲起來了，可是<b>蛇還在草裡</b>不走，誰都不敢回去吃。下次叫<b>🐍 蛇！</b>一起把牠趕走。', 'Everyone hid, but <b>the snake stays in the grass</b> and nobody dares go back to eat. Next time call <b>🐍 Snake!</b> and drive it away.'],
    false: ['<b>沒有危險，你亂叫了！</b>大家白白躲起來，也<b>比較不相信你</b>了（狼來了），下次會反應慢一點。', '<b>There was no danger, a false alarm!</b> Everyone hid for nothing and now <b>trusts you a bit less</b> (the boy who cried wolf), so they will react more slowly.'],
    trust: ['叫得好！家族<b>更相信你</b>了。', 'Good call! The family <b>trusts you more</b>.'],
    glare: ['😎 狐獴眼睛周圍的<b>黑眼圈</b>能減少刺眼的陽光，盯著太陽那邊也看得到！', '😎 The <b>dark patches</b> around a meerkat’s eyes cut the glare, so you can still see towards the sun!'],
    hungry: ['<b>哨兵肚子好餓！</b>點下面<b>吃最飽的家人</b>來換班。', '<b>The sentinel is starving!</b> Tap the <b>best-fed family member</b> below to swap.'],
    leave: ['<b>哨兵餓到下去吃東西了，沒有人站崗！</b>大家只好一邊吃一邊抬頭看，吃得很慢。快換班！', '<b>The sentinel went down to eat and nobody is on guard!</b> Everyone has to keep looking up and eats slowly. Swap now!'],
    swap: ['換班中……新的哨兵爬上土丘。', 'Changing the guard… the new sentinel climbs the mound.'],
    swaplow: ['新哨兵肚子不太飽，<b>很快又要換班</b>了。', 'The new sentinel is not very full and will <b>need swapping again soon</b>.'],
    open: ['<b>老鷹看到空地上的大家，衝下來了！</b>', '<b>The eagle saw everyone in the open and is diving!</b>'],
    same: ['大家已經在做了！', 'They are already doing that!'],
    nothing: ['那裡沒有東西，再看看別的地方。', 'Nothing there. Look somewhere else.'],
  };
  const REC = {
    guard: { ico: '👀', name: ['第一次站崗', 'First watch'], text: ['狐獴哨兵會站在土丘或樹叢上，用後腳站直往四周看。哨兵站崗時會一直輕聲叫，下面的家族聽到就比較不用抬頭，可以專心吃東西。', 'A meerkat sentinel stands up on a mound or bush and scans all around. While on guard it keeps calling softly, so the family below can look up less and concentrate on eating.'], how: ['過第 1 關', 'Clear level 1'] },
    calls: { ico: '🔊', name: ['天上地上不一樣', 'Sky ≠ ground'], text: ['2001 年，Manser 等科學家發現狐獴對天上的猛禽、地上的掠食者和蛇，叫聲不一樣；把錄音放給狐獴聽，牠們的反應也不一樣。', 'In 2001, Manser and colleagues found that meerkats give different calls for birds of prey, ground predators and snakes, and that meerkats react differently when the recordings are played back.'], how: ['過第 2 關', 'Clear level 2'] },
    mob: { ico: '🐍', name: ['一起圍攻蛇', 'Mobbing a snake'], text: ['狐獴遇到蛇會發出招集的叫聲，大家圍過來蓬毛、翹尾巴、跳來跳去一起叫，常常就把蛇趕走。', 'When meerkats find a snake they give a recruitment call, gather round, fluff up, raise their tails and jump and call together, often driving the snake away.'], how: ['過第 3 關', 'Clear level 3'] },
    badger: { ico: '🦡', name: ['挖洞高手平頭哥', 'Digging champion'], text: ['蜜獾有又長又硬的爪子，很會挖開地洞抓躲在裡面的動物。狐獴的主洞有很多出口，比淺淺的小洞安全。', 'Honey badgers have long, strong claws and are great at digging animals out of burrows. A meerkat’s main burrow has many exits, so it is safer than a shallow bolt hole.'], how: ['過第 4 關', 'Clear level 4'] },
    selfish: { ico: '🍽️', name: ['吃飽了才站崗', 'Guard on a full belly'], text: ['1999 年，Clutton-Brock 等科學家發現，狐獴常常是吃飽以後才去站崗：肚子飽了，站崗最划算，也最安全。', 'In 1999, Clutton-Brock and colleagues found that meerkats often go on guard once they have eaten their fill: with a full belly, guarding pays off best and is safest.'], how: ['過第 5 關', 'Clear level 5'] },
    wolf: { ico: '🐺', name: ['狼來了', 'Cried wolf'], text: ['一直亂叫，大家就不想理你了。很多動物（還有人）都會漸漸不理常常叫錯的警報，所以哨兵要先看清楚再叫。', 'Keep raising false alarms and nobody listens any more. Many animals (and people) slowly ignore alarms that are often wrong, so a sentinel should look before calling.'], how: ['失敗一次或亂叫一次', 'Fail once or raise a false alarm'] },
    stoffel: { ico: '🪜', name: ['越獄大師史托菲', 'Stoffel the escape artist'], text: ['南非莫荷洛荷洛野生動物復育中心的蜜獾史托菲，會打開門閂、把耙子靠在牆上、疊石頭和泥巴球爬出去。管理員拿走什麼，牠就找別的東西。', 'Stoffel, a honey badger at the Moholoholo Wildlife Rehabilitation Centre in South Africa, opened gate latches, leaned a rake against the wall and stacked rocks and mud balls to climb out. Whatever the keepers took away, he found something else.'], how: ['逃出 4 次', 'Escape 4 times'] },
    guide: { ico: '🐦', name: ['響蜜鴷之謎', 'The honeyguide puzzle'], text: ['很多書說響蜜鴷會帶蜜獾去找蜂巢。2023 年科學家訪問非洲 11 個社區，大多數人都沒看過，只有坦尚尼亞少數地方有人說看過，證據還不夠。', 'Many books say honeyguide birds lead honey badgers to bees’ nests. In 2023 scientists asked 11 African communities: most had never seen it, and only a few places in Tanzania reported it, so the evidence is still thin.'], how: ['三題都答對', 'Answer all three'] },
  };
  const ROUND_TEXT = {
    branch: { ico: '🌿', name: ['樹枝', 'Branches'], ready: ['史托菲又想出去玩了！把<b>夠長的樹枝</b>拖到牆邊靠著，牠就能爬出去。', 'Stoffel wants out again! Drag a <b>long enough branch</b> to the wall and lean it there so he can climb out.'], gone: ['管理員把院子裡的樹枝全都拿走了……', 'The keeper took every branch out of the yard…'] },
    rocks: { ico: '🪨', name: ['疊石頭', 'Rock pile'], ready: ['樹枝沒了，可是還有<b>石頭</b>！把石頭疊在牆邊，疊得夠高。小心：<b>上面的比下面寬就會滾下來</b>。', 'No branches, but there are <b>rocks</b>! Stack them by the wall until they are high enough. Careful: <b>a rock wider than the one below rolls off</b>.'], gone: ['管理員把牆加高，只留下一扇有門閂的門。', 'The keeper raised the wall and left only a gate with latches.'] },
    gate: { ico: '🚪', name: ['開門閂', 'Gate latches'], ready: ['牆太高了，可是有一扇門！門有<b>兩個門閂</b>：下面的史托菲搆得到；上面的太高，要先<b>疊石頭</b>站上去。點門閂打開它。', 'The wall is too high now, but there is a gate! It has <b>two latches</b>: Stoffel can reach the lower one, but the upper one is too high, so <b>stack rocks</b> to stand on first. Tap a latch to open it.'], gone: ['管理員把石頭全都搬走、門也鎖上了。可是下雨了……', 'The keeper took all the rocks and locked the gate. But then it rained…'] },
    mud: { ico: '🟤', name: ['泥巴球', 'Mud balls'], ready: ['什麼都沒了，只剩下雨後的<b>泥巴</b>！點泥巴坑搓泥巴球，再疊在牆邊。泥巴軟軟的，<b>上面越多顆，下面被壓得越扁</b>。', 'Nothing left but <b>mud</b> after the rain! Tap the mud puddle to roll mud balls and stack them by the wall. Mud is soft: <b>the more balls on top, the flatter the ones below</b>.'], gone: ['', ''] },
  };
  const ITEM_TEXT = {
    log: ['長樹枝', 'Long branch'], twig: ['短樹枝', 'Short branch'], rock1: ['大石頭', 'Big rock'], rock2: ['中石頭', 'Medium rock'], rock3: ['小石頭', 'Small rock'], rock4: ['小小石', 'Pebble'], mud: ['泥巴球', 'Mud ball'],
  };
  const QUIZ = [
    { q: ['眼鏡蛇從後面咬住蜜獾的脖子，蜜獾怎麼辦？', 'A cobra grabs a honey badger by the back of its neck. What can the badger do?'],
      a: [['🔄 在又鬆又厚的皮裡轉身，反咬回去', '🔄 Twist round inside its loose, thick skin and bite back'], ['🙈 裝死不動', '🙈 Play dead'], ['🪽 飛走', '🪽 Fly away']],
      ok: 0, why: [['沒錯！蜜獾的皮又厚又鬆，被咬住脖子也能在皮裡轉身反咬。蜜蜂叮、豪豬的刺也不容易穿過去。', 'Right! A honey badger’s skin is thick and loose, so even held by the neck it can twist round and bite back. Bee stings and porcupine quills have trouble getting through too.'], ['蜜獾才不會裝死呢！想想牠的皮……', 'A honey badger never plays dead! Think about its skin…'], ['蜜獾不會飛喔！', 'Honey badgers cannot fly!']] },
    { q: ['蜜獾被眼鏡蛇咬了，為什麼常常沒事？', 'Why does a honey badger often survive a cobra bite?'],
      a: [['🧬 身體裡接收蛇毒的地方長得不一樣，毒比較黏不上去', '🧬 The spot in its body where the venom attacks is shaped differently, so the venom sticks less'], ['💪 因為牠很勇敢', '💪 Because it is brave'], ['🍯 因為牠吃很多蜂蜜', '🍯 Because it eats lots of honey']],
      ok: 0, why: [['對！2015 年科學家發現，蜜獾身上被蛇毒攻擊的地方有一點點不一樣，所以對一部分眼鏡蛇毒有抵抗力。可是不是完全不怕，還是可能被咬到昏過去。', 'Yes! In 2015 scientists found that the place cobra venom attacks is slightly different in honey badgers, giving them partial resistance. But they are not completely immune and can still be knocked out by a bite.'], ['勇敢擋不住毒液喔，是身體構造不一樣。', 'Bravery cannot stop venom. It is their body chemistry.'], ['吃蜂蜜不能解蛇毒！', 'Honey does not cure snake venom!']] },
    { q: ['「響蜜鴷會帶蜜獾去找蜂巢」是真的嗎？', 'Do honeyguide birds really lead honey badgers to bees’ nests?'],
      a: [['🔍 還沒有可靠證據，大多數地方的人都沒看過', '🔍 There is no reliable evidence yet; most people have never seen it'], ['✅ 千真萬確，每天都在發生', '✅ Definitely, it happens every day'], ['🦡 是蜜獾帶鳥去', '🦡 No, the badger leads the bird']],
      ok: 0, why: [['答對了！響蜜鴷會帶「人」去找蜂巢是真的，但帶蜜獾的說法證據很少；有名的影片還可能是安排好的。科學家說要再研究。', 'Correct! Honeyguides really do lead people to bees’ nests, but there is little evidence they lead badgers, and a famous film of it may have been staged. Scientists say more study is needed.'], ['很多書都這樣寫，可是 2023 年的調查發現，大多數人都沒看過。', 'Many books say so, but a 2023 survey found most people had never seen it.'], ['沒有人看過蜜獾帶路喔！', 'Nobody has seen a badger lead the way!']] },
  ];
  // 正確答案不要都在第一個
  const PERM = [[1, 0, 2], [1, 2, 0], [1, 0, 2]];
  QUIZ.forEach((Q, k) => { const p = PERM[k]; Q.a = p.map((i) => Q.a[i]); Q.why = p.map((i) => Q.why[i]); Q.ok = p.indexOf(0); });

  // ---------- 狀態 ----------
  let records = load('kidsci-sentinel-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-sentinel-levels', []); if (!Array.isArray(cleared)) cleared = [];
  cleared = M.LEVELS.map((_, i) => (Number.isInteger(cleared[i]) ? clamp(cleared[i], 0, 3) : 0));
  let escDone = load('kidsci-sentinel-escape', {}); if (typeof escDone !== 'object' || !escDone) escDone = {};
  const sg = { lv: 0, s: M.start(0, 1), stage: 'ready', demo: false, auto: false, fails: 0, tries: 1, result: null, note: '', noteT: 0, fresh: null, showRec: null, speed: 1, gaze: null, callFx: null, fam: [], seed: 1, endT: 0, flash: 0 };
  const esc = { round: escDone.rounds >= M.ROUNDS.length ? M.ROUNDS.length - 1 : (escDone.rounds || 0), stack: [], ground: [], phase: 'build', low: false, high: false, drag: null, st: { x: -230, y: 0, vx: 0, mode: 'walk', t: 0 }, out: 0, fall: null, note: '', noteT: 0, falls: 0, moves: 0, mudLeft: 0, q: 0, picked: null, wrong: null, quiz: false, done: !!escDone.quiz };
  const unlockedLevel = () => { let k = 0; while (k < M.LEVELS.length - 1 && cleared[k] > 0) k++; return k; };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); sg.fresh = id; save('kidsci-sentinel-records', records);
    return true;
  }

  // ---------- 聲音（可以關）：低頻的「轟」、爆裂聲，加上噴發時持續的隆隆聲 ----------
  const audio = { on: true, ctx: null, out: null, noise: null, roar: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.62;
        audio.out.connect(comp).connect(a.destination);
        // 兩秒的雜訊，循環播放當作隆隆聲的原料
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < n; i++) { const white = Math.random() * 2 - 1; lastOut = (lastOut + 0.02 * white) / 1.02; d[i] = lastOut * 3.2 + white * 0.25; }
        audio.noise = buf;
      }
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return audio.ctx;
    } catch { return null; }
  }
  function tone(type, f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; src.loopStart = Math.random();
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  /** 爆炸：先「啪」的一聲裂開，接著胸口會震的低頻，最後是拖很長的隆隆聲。power 0.3（小砰）到 1（超級大爆炸）。 */
  function boom(power = 1) {
    burst('highpass', 1800, 500, 0.16, 0.5 * power, 0, 0.5);          // 裂開
    tone('sine', 130, 30, 1.1 + power * 1.3, 1.1 * power);              // 低頻衝擊
    tone('triangle', 75, 26, 0.9 + power, 0.6 * power, 0.02);
    burst('lowpass', 900, 70, 1.6 + power * 2.6, 1.0 * power, 0.01);    // 隆隆
    if (power > 0.7) { tone('sine', 62, 24, 2.6, 0.7, 0.28); burst('lowpass', 500, 60, 3.4, 0.6, 0.35); } // 回音
    try { if (!reduce && navigator.vibrate) navigator.vibrate(power > 0.7 ? [220, 60, 160, 60, 320] : power > 0.4 ? [140, 50, 120] : 70); } catch { /* 沒有震動也沒關係 */ }
  }
  /** 持續的隆隆聲：level 0 就慢慢關掉。 */
  function setRoar(level, cutoff = 160, ramp = 0.6) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), depth = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; g.gain.value = 0.0001;
      lfo.frequency.value = 5.5; depth.gain.value = 0; lfo.connect(depth).connect(g.gain);
      src.connect(f).connect(g).connect(audio.out); src.start(); lfo.start();
      audio.roar = { src, f, g, lfo, depth };
    }
    const r = audio.roar;
    r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(Math.max(0.0001, level), t, ramp / 3);
    r.depth.gain.setTargetAtTime(level * 0.25, t, ramp / 3);
    r.f.frequency.setTargetAtTime(cutoff, t, ramp / 3);
  }
  function stopRoar() { setRoar(0, 100, 0.25); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRoar(); });
  /** 三種警報叫聲：天上＝又尖又急、地上＝低低的沙啞叫、蛇＝一直嘰嘰喳喳招集大家（聲音是示意的，不是錄音） */
  function alarmSound(type) {
    if (type === 'air') { for (let i = 0; i < 3; i++) { tone('square', 2100, 1500, 0.07, 0.07, i * 0.09); } }
    else if (type === 'ground') { for (let i = 0; i < 2; i++) { burst('bandpass', 900, 600, 0.18, 0.32, i * 0.22, 2.5); tone('sawtooth', 520, 380, 0.16, 0.05, i * 0.22); } }
    else { for (let i = 0; i < 5; i++) tone('triangle', 900 + (i % 2) * 300, 1300 + (i % 2) * 200, 0.08, 0.08, i * 0.08); }
  }
  function screech() { tone('sawtooth', 2600, 1700, 0.45, 0.05); tone('sine', 2300, 1500, 0.4, 0.05, 0.03); }
  function hiss() { burst('highpass', 4200, 3000, 0.6, 0.12, 0, 0.6); }
  function scuffle() { for (let i = 0; i < 4; i++) burst('bandpass', 600 + i * 90, 300, 0.09, 0.14, i * 0.07, 1.4); }
  function buzz() { tone('sine', 300, 180, 0.3, 0.14); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  const VIEW = { guard: { x0: -380, x1: 380, y0: -290, y1: 196 }, escape: { x0: -360, x1: 360, y0: -250, y1: 200 } };
  const view = { ...VIEW.guard };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 380;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  // 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開
  const floats = new Map();
  function floatText(text, x, y, cls = '') {
    const box = $('#float'); if (!box) return;
    const old = floats.get(text);
    if (old && old.el.isConnected) { old.el.style.animation = 'none'; void old.el.offsetWidth; old.el.style.animation = ''; clearTimeout(old.timer); old.timer = setTimeout(() => { old.el.remove(); floats.delete(text); }, 1600); return; }
    const el = document.createElement('span');
    el.textContent = text; if (cls) el.className = cls;
    const live = [...floats.values()].filter((f) => f.el.isConnected).length;
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 70, ch - 60) + live * 38}px`;
    box.append(el);
    const f = { el, timer: setTimeout(() => { el.remove(); floats.delete(text); }, 1600) };
    floats.set(text, f);
  }

  // ---------- 粒子：沙、羽毛、彩帶、火花、泥巴 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'sand' || p.kind === 'mud') p.vy += 420 * dt;
      else if (p.kind === 'feather') { p.vy += 40 * dt; p.vx *= 1 - dt * 1.2; p.vy = Math.min(p.vy, 50); }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'ring') p.r += 120 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'sand') { ctx.fillStyle = `rgba(214,150,86,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'mud') { ctx.fillStyle = `rgba(110,72,40,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'feather') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#d8c3a0'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.35, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'ring') { ctx.strokeStyle = p.col ? `rgba(${p.col},${a})` : `rgba(255,255,255,${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function sandPuff(x, y, n = 8) { for (let i = 0; i < n; i++) puff(x + rnd(-6, 6), y, rnd(-70, 70), rnd(-160, -60), 'sand', rnd(1.5, 3.2), rnd(0.4, 0.8)); }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function feathers(x, y) { for (let i = 0; i < 14; i++) puff(x, y, rnd(-120, 120), rnd(-140, 20), 'feather', rnd(4, 8), rnd(1.2, 2), i % 2 ? '#8b5a2b' : '#e9dcc0'); }

  // ---------- 畫動物 ----------
  /** 狐獴：(0,0) 是腳底。pose：dig 低頭挖、stand 站起來、run 跑、fluff 蓬毛（圍攻）。s 大小、d 面向（1 右、-1 左） */
  const FS = 1.35; // 家族成員畫大一點
  function meerkat(x, y, pose = 'stand', s = 1, d = 1, opt = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(d * s, s);
    const fur = opt.dark ? '#2a2420' : '#c99a62', belly = opt.dark ? '#2a2420' : '#e8cfa0', dark = '#3a2a1e';
    const bob = pose === 'run' ? Math.abs(Math.sin(time * 18)) * 3 : pose === 'fluff' ? Math.abs(Math.sin(time * 9 + x)) * 6 : 0;
    ctx.translate(0, -bob);
    const fl = pose === 'fluff' ? 1.25 : 1;
    // 尾巴
    ctx.strokeStyle = fur; ctx.lineWidth = 3.4 * fl; ctx.lineCap = 'round';
    ctx.beginPath();
    if (pose === 'fluff') { ctx.moveTo(-6, -10); ctx.quadraticCurveTo(-16, -24, -12, -40); }
    else if (pose === 'stand') { ctx.moveTo(-5, -3); ctx.quadraticCurveTo(-16, 0, -22, -2); }
    else { ctx.moveTo(-10, -8); ctx.quadraticCurveTo(-22, -6, -26, -14); }
    ctx.stroke();
    ctx.strokeStyle = dark; ctx.lineWidth = 3.4 * fl; ctx.beginPath();
    if (pose === 'fluff') { ctx.moveTo(-12.5, -36); ctx.lineTo(-12, -41); } else if (pose === 'stand') { ctx.moveTo(-19, -1.5); ctx.lineTo(-22, -2); } else { ctx.moveTo(-24, -11); ctx.lineTo(-26, -14); }
    ctx.stroke();
    if (pose === 'stand') {
      // 站直：身體細長
      ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, -16, 7, 16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(2.5, -15, 4, 12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(1, -35, 6, 6.5, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(4, -38); ctx.quadraticCurveTo(11, -35, 10, -32.5); ctx.lineTo(4, -31); ctx.fill();
      ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(10, -33, 1.4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(3.6, -36.2, 2.6, 2.1, 0.3, 0, 7); ctx.fill();             // 黑眼圈
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(4, -36.6, 0.8, 0, 7); ctx.fill();
      ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(-3, -38.5, 2, 0, 7); ctx.fill();          // 耳朵
      ctx.strokeStyle = fur; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(2, -24); ctx.lineTo(5, -19); ctx.stroke();  // 手
      ctx.strokeStyle = 'rgba(80,55,30,.45)'; ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-6.5, -20 + k * 4); ctx.lineTo(-3.5, -21 + k * 4); ctx.stroke(); }
      ctx.fillStyle = fur; ctx.fillRect(-4, -2, 3, 2.5); ctx.fillRect(1, -2, 3, 2.5);
    } else {
      // 四腳著地：挖、跑、蓬毛
      const legs = pose === 'run' ? Math.sin(time * 18) * 4 : pose === 'dig' ? Math.sin(time * 14 + x) * 2.5 : 0;
      ctx.strokeStyle = fur; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-8 - legs, 0); ctx.moveTo(8, -6); ctx.lineTo(8 + legs, 0); ctx.stroke();
      ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, -10, 13 * fl, 7 * fl, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(80,55,30,.45)'; ctx.lineWidth = 1; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-7 + k * 4, -15 * fl); ctx.lineTo(-8 + k * 4, -12 * fl); ctx.stroke(); }
      const hy = pose === 'dig' ? -3 : pose === 'fluff' ? -16 : -12, hx = 13;
      ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(hx, hy, 5.5, 5.2, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(hx + 3, hy - 3); ctx.quadraticCurveTo(hx + 10, hy, hx + 9, hy + 2); ctx.lineTo(hx + 3, hy + 3); ctx.fill();
      ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(hx + 9, hy + 1.6, 1.3, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx + 2.8, hy - 1, 2.4, 1.9, 0.3, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(hx - 3.5, hy - 3, 1.8, 0, 7); ctx.fill();
      if (pose === 'fluff') { ctx.strokeStyle = fur; ctx.lineWidth = 1.2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 5, -16 * fl); ctx.lineTo(k * 5 + 1, -19 * fl); ctx.stroke(); } }
    }
    if (opt.mouth) { ctx.fillStyle = '#7a1f1f'; ctx.beginPath(); ctx.arc(pose === 'stand' ? 9 : 20, pose === 'stand' ? -31 : -10, 1.6, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function scorpion(x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.ellipse(0, 0, 4, 2.4, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-9, -1, -8, -6); ctx.quadraticCurveTo(-6, -8, -4, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -1); ctx.lineTo(7, -3); ctx.moveTo(3, 1); ctx.lineTo(7, 3); ctx.stroke();
    ctx.restore();
  }
  function eagle(x, y, d, dive, sil) {
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
    const flap = dive ? -0.2 : Math.sin(time * 6) * 0.5;
    const body = sil ? '#1a1410' : '#6b4a2e', light = sil ? '#1a1410' : '#efe6d4', wing = sil ? '#1a1410' : '#4e3520';
    ctx.fillStyle = wing;
    for (const s of [-1, 1]) { ctx.save(); ctx.scale(1, s); ctx.rotate(flap * s); ctx.beginPath(); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-10, dive ? -16 : -34, dive ? -2 : -30, dive ? -22 : -42); ctx.lineTo(8, -4); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 20, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(2, 2.5, 12, 3.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(28, 0); ctx.lineTo(18, 4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-18, -3); ctx.lineTo(-30, -7); ctx.lineTo(-30, 7); ctx.lineTo(-18, 3); ctx.fill();
    if (!sil) { ctx.fillStyle = '#f4c542'; ctx.beginPath(); ctx.moveTo(27, -2); ctx.lineTo(33, 1); ctx.lineTo(27, 2); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(22, -1.5, 1.4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function hornbill(x, y, d, sil) {
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
    const flap = Math.sin(time * 9) * 0.6, c = sil ? '#1a1410' : '#2a2a2e';
    ctx.fillStyle = c; ctx.save(); ctx.rotate(flap); ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(-6, -18, -16, -22); ctx.lineTo(6, -3); ctx.fill(); ctx.restore();
    ctx.fillStyle = sil ? c : '#f2efe8'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 5.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(-2, -1.5, 9, 3.6, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(-24, -1); ctx.lineTo(-12, 3); ctx.fill();
    ctx.fillStyle = sil ? c : '#f6c430'; ctx.beginPath(); ctx.moveTo(10, -3); ctx.quadraticCurveTo(22, -2, 26, 5); ctx.quadraticCurveTo(18, 2, 10, 2); ctx.fill();
    ctx.restore();
  }
  function quad(x, y, d, kind, sil, step = 0, dig = false) {
    // 四隻腳的：胡狼、蜜獾、跳羚。(0,0) 是腳底
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
    const L = Math.sin(step) * 5;
    if (kind === 'jackal') {
      const c = sil ? '#1a1410' : '#c27c3e', back = sil ? '#1a1410' : '#3b3330';
      ctx.strokeStyle = c; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-13, -16); ctx.lineTo(-13 - L, 0); ctx.moveTo(-8, -16); ctx.lineTo(-8 + L, 0); ctx.moveTo(10, -16); ctx.lineTo(10 + L, 0); ctx.moveTo(14, -16); ctx.lineTo(14 - L, 0); ctx.stroke();
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -20, 19, 8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = back; ctx.beginPath(); ctx.ellipse(-2, -25, 15, 4.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-17, -22); ctx.quadraticCurveTo(-32, -22, -34, -10); ctx.quadraticCurveTo(-26, -16, -17, -17); ctx.fill();
      ctx.fillStyle = back; ctx.beginPath(); ctx.arc(-33, -11, 2.5, 0, 7); ctx.fill();
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(14, -24); ctx.lineTo(22, -36); ctx.lineTo(32, -27); ctx.lineTo(36, -23); ctx.lineTo(26, -20); ctx.fill();
      ctx.beginPath(); ctx.moveTo(20, -32); ctx.lineTo(20, -42); ctx.lineTo(25, -34); ctx.moveTo(25, -33); ctx.lineTo(27, -42); ctx.lineTo(29, -32); ctx.fill();
      if (!sil) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(28, -29, 1.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(36, -23, 1.6, 0, 7); ctx.fill(); }
    } else if (kind === 'badger') {
      const c = sil ? '#1a1410' : '#1f1d1c', top = sil ? '#1a1410' : '#d9d6cf';
      ctx.fillStyle = c;
      const dy = dig ? Math.sin(time * 20) * 2 : 0;
      for (const [lx, ph] of [[-11, 0], [-5, 1], [8, 1], [13, 0]]) { ctx.beginPath(); ctx.ellipse(lx + (ph ? L : -L) * 0.6, -4, 3.4, 5, 0, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(0, -11 + dy, 20, 9, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(19, -9 + dy, 8, 6.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = top; ctx.beginPath(); ctx.moveTo(-19, -14 + dy); ctx.quadraticCurveTo(0, -24 + dy, 22, -14 + dy); ctx.quadraticCurveTo(0, -18 + dy, -19, -12 + dy); ctx.fill();
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-19, -12); ctx.lineTo(-26, -15); ctx.lineTo(-20, -8); ctx.fill();
      if (!sil) { ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.arc(22, -11 + dy, 1.2, 0, 7); ctx.fill(); ctx.strokeStyle = '#d9d6cf'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(24, -2); ctx.lineTo(28, 0); ctx.moveTo(22, -2); ctx.lineTo(25, 1); ctx.stroke(); }
    } else {
      const c = sil ? '#1a1410' : '#c8925a';
      ctx.strokeStyle = sil ? c : '#b07a45'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-12, -22); ctx.lineTo(-12 - L * 0.6, 0); ctx.moveTo(-8, -22); ctx.lineTo(-8 + L * 0.6, 0); ctx.moveTo(10, -22); ctx.lineTo(10 + L * 0.6, 0); ctx.moveTo(13, -22); ctx.lineTo(13 - L * 0.6, 0); ctx.stroke();
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -27, 17, 8, 0, 0, 7); ctx.fill();
      if (!sil) { ctx.fillStyle = '#5a3720'; ctx.fillRect(-15, -27, 30, 2.4); ctx.fillStyle = '#f5efe4'; ctx.beginPath(); ctx.ellipse(0, -22, 14, 3.5, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(13, -31); ctx.lineTo(19, -46); ctx.lineTo(27, -42); ctx.lineTo(18, -28); ctx.fill();
      ctx.strokeStyle = sil ? c : '#3a2a1e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, -46); ctx.quadraticCurveTo(18, -56, 23, -58); ctx.moveTo(23, -45); ctx.quadraticCurveTo(23, -55, 28, -56); ctx.stroke();
    }
    ctx.restore();
  }
  function snake(x, y, d, hood, sil, wig = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
    const c = sil ? '#1a1410' : '#c98f3a', dark = sil ? '#1a1410' : '#8a5a22';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const body = () => { ctx.beginPath(); ctx.moveTo(-34, 0); for (let k = 0; k <= 8; k++) { const u = k / 8; ctx.lineTo(-34 + u * 34, Math.sin(u * 8 + wig) * 4 * (1 - u)); } if (hood) ctx.quadraticCurveTo(6, -6, 6, -22); else ctx.lineTo(10, -2); };
    if (!sil) { ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 9; body(); ctx.stroke(); }
    ctx.strokeStyle = c; ctx.lineWidth = 6; body(); ctx.stroke();
    if (hood) {
      ctx.fillStyle = c; ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(6, -24, 7, 10, 0, 0, 7); ctx.fill(); if (!sil) ctx.stroke();
      ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(6, -22, 3, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(9, -33, 4.5, 3.4, 0, 0, 7); ctx.fill();
      if (!sil) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(11, -34, 1.1, 0, 7); ctx.fill(); ctx.strokeStyle = '#c33'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(13, -32); ctx.lineTo(17, -31 + Math.sin(time * 20) * 1.5); ctx.stroke(); }
    } else { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(12, -2, 5, 3.6, 0, 0, 7); ctx.fill(); if (!sil) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(14, -3, 1.1, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  function squirrel(x, y, d, sil) {
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
    const c = sil ? '#1a1410' : '#9a8a78';
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(-12, -14, 7, 12, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -8, 9, 7, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(8, -12, 5, 4.5, 0, 0, 7); ctx.fill();
    if (!sil) { ctx.fillStyle = '#f1ece4'; ctx.fillRect(-6, -10, 10, 1.6); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(10, -13, 1.1, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function grassTuft(x, y, h = 14, sway = 0, col = '#b9a35a') {
    ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * 2, y); ctx.quadraticCurveTo(x + k * 3 + sway * 0.5, y - h * 0.6, x + k * 4 + sway, y - h * (0.7 + (k % 2 ? 0.2 : 0.35))); ctx.stroke(); }
  }
  function acacia(x, y, s) {
    ctx.fillStyle = '#5a3f2a'; ctx.beginPath(); ctx.moveTo(x - 3 * s, y); ctx.lineTo(x - 1 * s, y - 34 * s); ctx.lineTo(x - 14 * s, y - 46 * s); ctx.lineTo(x - 11 * s, y - 47 * s); ctx.lineTo(x + 1 * s, y - 37 * s); ctx.lineTo(x + 12 * s, y - 48 * s); ctx.lineTo(x + 14 * s, y - 46 * s); ctx.lineTo(x + 3 * s, y - 33 * s); ctx.lineTo(x + 3 * s, y); ctx.fill();
    ctx.fillStyle = '#6f7a3a'; ctx.beginPath(); ctx.ellipse(x, y - 50 * s, 34 * s, 9 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7f8a45'; ctx.beginPath(); ctx.ellipse(x - 6 * s, y - 53 * s, 24 * s, 6 * s, 0, 0, 7); ctx.fill();
  }

  // ---------- 玩法一：狐獴哨兵 ----------
  const DT = 1 / 60;
  const MOUND = { x: -70, y: 34 };    // 哨兵站的土丘頂（主洞就在土丘下面）
  const SPOTS = [{ x: -215, y: 128 }, { x: -30, y: 150 }, { x: 105, y: 128 }, { x: 240, y: 150 }];
  const lvNow = () => M.level(sg.lv);
  const vis = new Map();   // 每個威脅在畫面上的位置（離開時慢慢走掉）
  let acc = 0, swapFx = null, hurtFx = [], lastFood = 0;
  function resetFam() { sg.fam = SPOTS.map((p, k) => ({ x: p.x, y: p.y, v: 1, pose: 'dig', d: k % 2 ? -1 : 1, hole: nearestHole(p), wob: rnd(6.28), scorp: 0 })); }
  function nearestHole(p) { let b = M.HOLES[0], bd = Infinity; for (const h of M.HOLES) { const d = Math.hypot(h.x - p.x, h.y - p.y); if (d < bd) { bd = d; b = h; } } return b; }
  function resetLevel() {
    sg.seed = (sg.seed * 31 + 7) % 100000 || 1;
    sg.s = M.start(sg.lv, sg.seed);
    Object.assign(sg, { stage: 'ready', result: null, noteT: 0, demo: false, auto: false, gaze: null, callFx: null, endT: 0, flash: 0 });
    vis.clear(); acc = 0; swapFx = null; hurtFx = []; lastFood = 0; parts.length = 0; resetFam();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || sg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); sg.lv = i; sg.tries = 1; sg.fails = 0; sg.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function startLevel(demo = false) {
    if (sg.stage === 'play') return;
    ac(); if (sg.stage !== 'ready') resetLevel();
    sg.demo = !!demo; sg.stage = 'play'; sg.showRec = null; sg.fresh = null;
    tone('sine', 400, 800, 0.3, 0.1); renderPanel(); setSticky(true);
    if (mobile()) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (sg.stage === 'play') return; sg.tries++; resetLevel(); startLevel(); }
  function demo() { if (sg.stage === 'play') return; resetLevel(); startLevel(true); }
  function note(key, sec = 2.6) { sg.note = key; sg.noteT = sec; }
  /** 盯著看：點到的「？」 */
  function lookAt(id) {
    if (sg.stage !== 'play') return false;
    const th = sg.s.threats.find((t) => t.id === id); if (!th) return false;
    const ok = M.look(sg.s, id);
    if (ok) { const P = M.pos(th); sg.gaze = { x: P.x, y: P.y - 14, t: 0.6 }; pop(900, 0.07); }
    return ok;
  }
  function lookNext() {
    if (sg.stage !== 'play' || !sg.s.guard.on) return false;
    const list = sg.s.threats.filter((t) => t.state === 'come' && !t.seen).sort((a, b) => b.p - a.p);
    if (!list.length) { note('nothing', 1.4); return false; }
    return lookAt(list[0].id);
  }
  function callAlarm(type) {
    if (sg.stage !== 'play' || (sg.demo && !sg.auto)) return;
    doCall(type);
  }
  function doCall(type) {
    ac();
    const r = M.call(sg.s, type);
    if (r === 'off') { note('leave', 2); buzz(); return r; }
    if (r === 'same') { note('same', 1.2); pop(420, 0.05); return r; }
    if (r === 'bad' || r === 'done') return r;
    alarmSound(type); sg.callFx = { type, t: 0 };
    floatText(`${CALL_TEXT[type].ico} ${L(CALL_TEXT[type].name)}`, MOUND.x, MOUND.y - 110);
    updatePanelState(true);
    return r;
  }
  function doSwap(k) {
    if (sg.stage !== 'play') return false;
    ac(); const ok = M.swap(sg.s, k);
    if (ok) { swapFx = { k, t: 0, from: { x: sg.fam[k].x, y: sg.fam[k].y } }; pop(700, 0.08); }
    updatePanelState(true);
    return ok;
  }
  /** 處理模型丟出來的事件：音效、飄字、隊長的話 */
  function handle(ev) {
    const s = sg.s, th = ev.id ? s.threats.find((t) => t.id === ev.id) : null, P = th ? (vis.get(th.id) || M.pos(th)) : null;
    switch (ev.type) {
      case 'spawn': if (ev.kind === 'eagle') { if (!lvNow().glare) screech(); } else if (ev.kind === 'snake' || ev.kind === 'squirrel') { /* 草裡沙沙聲 */ burst('highpass', 3000, 2600, 0.3, 0.04); } break;
      case 'seen': if (ev.glare) note('glare', 3); if (ev.auto && th && M.KINDS[th.kind].real) pop(700, 0.06); break;
      case 'miss': note('miss', 2.2); floatText(T('撲空了！', 'Missed!'), P ? P.x : 0, (P ? P.y : 0) - 30); pop(980, 0.08); feathers(P ? P.x : 0, P ? P.y : 0); break;
      case 'sniff': note('sniff', 2.6); floatText(T('溜走了！', 'Slipped away!'), M.DEN.x, M.DEN.y - 40); break;
      case 'wait': note('wait', 3.2); floatText(T('守在洞口……', 'Waiting at the hole…'), P ? P.x : 0, (P ? P.y : 0) - 40, 'warn'); break;
      case 'snakewait': note('snakewait', 3.2); break;
      case 'mobbed': note('mobbed', 2.4); floatText(T('趕走了！', 'Driven off!'), P ? P.x : 0, (P ? P.y : 0) - 40); ding(); hiss(); break;
      case 'away': if (th && th.kind === 'badger' && !th.hurt) floatText(T('挖不到！', 'Gave up!'), P ? P.x : 0, (P ? P.y : 0) - 40); break;
      case 'false': note('false', 3.4); floatText(T('亂叫！', 'False alarm!'), MOUND.x, MOUND.y - 70, 'warn'); buzz(); if (!sg.demo && unlock('wolf')) floatText(T('🐺 新紀錄卡', '🐺 New card'), 0, -120); break;
      case 'trust': if (sg.noteT <= 0) note('trust', 1.6); break;
      case 'rush': note('open', 2); screech(); break;
      case 'hurt': {
        sg.flash = 1; if (!reduce) shake = 0.45;
        const k = nearestMember(P || { x: 0, y: 120 });
        hurtFx.push({ k, t: 0, kind: ev.kind });
        floatText(T('好險！', 'Yikes!'), P ? P.x : 0, (P ? P.y : 0) - 40, 'bad');
        tone('square', 700, 220, 0.35, 0.1); if (ev.kind === 'eagle') { screech(); feathers(sg.fam[k].x, sg.fam[k].y - 20); } else if (ev.kind === 'badger') { scuffle(); sandPuff(P ? P.x : 0, P ? P.y : 0, 18); } else if (ev.kind === 'snake') hiss(); else scuffle();
        try { if (!reduce && navigator.vibrate) navigator.vibrate(120); } catch { /* 沒有震動也沒關係 */ }
        sg.note = ''; sg.noteT = 0;
        break;
      }
      case 'hungry': note('hungry', 3); tone('sine', 300, 200, 0.3, 0.08); break;
      case 'leave': note('leave', 3); buzz(); break;
      case 'swap': note(ev.belly < 0.45 ? 'swaplow' : 'swap', 1.6); break;
      case 'onduty': pop(800, 0.08); break;
      case 'end': finish(); break;
      default: break;
    }
  }
  function nearestMember(P) { let k = 0, bd = Infinity; sg.fam.forEach((m, i) => { const d = Math.hypot(m.x - P.x, m.y - P.y); if (d < bd) { bd = d; k = i; } }); return k; }
  function finish() {
    const r = sg.s.result; sg.result = r; sg.endT = 0;
    sg.fresh = null;
    if (r.ok) {
      sg.stage = 'win'; confetti(0, 40); ding(); setTimeout(() => ding(), 240);
      floatText(T('過關！', 'Cleared!'), 0, -60);
      if (!sg.demo) {
        if (r.stars > cleared[sg.lv]) { cleared[sg.lv] = r.stars; save('kidsci-sentinel-levels', cleared); }
        unlock(['guard', 'calls', 'mob', 'badger', 'selfish'][sg.lv]);
      }
    } else {
      sg.stage = 'fail'; sg.fails++;
      tone('sine', 400, 150, 0.6, 0.12);
      if (!sg.demo) unlock('wolf');
    }
    setSticky(false);
    renderPanel();
  }
  function famTarget(m, k, ph, s) {
    const f = s.fam, sp = SPOTS[k];
    switch (ph) {
      case 'forage': return { x: sp.x + Math.sin(time * 0.4 + m.wob) * 26, y: sp.y + Math.cos(time * 0.3 + m.wob) * 6, pose: 'dig', sp: 60, v: 1 };
      case 'react': return { x: m.x, y: m.y, pose: 'stand', sp: 0, v: 1 };
      case 'dive': case 'hole': return { x: m.hole.x, y: m.hole.y, pose: 'run', sp: 330, v: 0, hide: true };
      case 'gather': return { x: -70 + (k - 1.5) * 24, y: 112 + (k % 2) * 8, pose: 'stand', sp: 190, v: 1 };
      case 'run': case 'den': return { x: M.DEN.x + (k - 1.5) * 4, y: M.DEN.y, pose: 'run', sp: 200, v: 0, hide: true };
      case 'mobgo': case 'mob': {
        const sn = s.threats.find((t) => t.id === f.target);
        const c = sn ? M.pos(sn) : { x: 0, y: 132 }, a = (k / 4) * Math.PI * 2 + 0.6;
        return { x: c.x + Math.cos(a) * 44, y: clamp(c.y + Math.sin(a) * 14, 100, 175), pose: ph === 'mob' ? 'fluff' : 'run', sp: 220, v: 1 };
      }
      default: return { x: m.x, y: m.y, pose: 'stand', sp: 0, v: 1 };
    }
  }
  function stepFam(dt) {
    const s = sg.s, ph = M.famPhase(s);
    sg.fam.forEach((m, k) => {
      if (swapFx && swapFx.k === k && swapFx.t < 1) return;
      const tg = famTarget(m, k, ph, s);
      const dx = tg.x - m.x, dy = tg.y - m.y, d = Math.hypot(dx, dy);
      if (tg.sp > 0 && d > 1) { const st = Math.min(d, tg.sp * dt); m.x += dx / d * st; m.y += dy / d * st; if (Math.abs(dx) > 2) m.d = Math.sign(dx); }
      m.pose = d > 6 && tg.sp > 80 ? 'run' : tg.pose;
      if (tg.hide) m.v = Math.max(0, m.v - (d < 10 ? dt * 6 : 0)); else m.v = Math.min(1, m.v + dt * 5);
      if (ph === 'forage' && Math.random() < dt * 0.25) { m.scorp = 1.2; }
      m.scorp = Math.max(0, m.scorp - dt);
      if (ph === 'forage' && Math.random() < dt * 3) puff(m.x + m.d * 18, m.y - 2, rnd(-30, 30), rnd(-90, -30), 'sand', rnd(1, 2), rnd(0.3, 0.6));
    });
    if (swapFx) { swapFx.t += dt / M.SWAP_T; if (swapFx.t >= 1.3) { const m = sg.fam[swapFx.k]; m.x = MOUND.x + 20; m.y = MOUND.y + 30; swapFx = null; } }
    hurtFx = hurtFx.filter((h) => (h.t += dt) < 1.2);
  }
  function stepVis(dt) {
    const s = sg.s, keep = new Set();
    for (const th of s.threats) {
      keep.add(th.id);
      let v = vis.get(th.id);
      const P = M.pos(th);
      if (!v) { v = { x: P.x, y: P.y, a: 1, step: 0 }; vis.set(th.id, v); }
      if (th.state === 'come') { v.step += dt * 10; v.x = P.x; v.y = P.y; v.a = 1; }
      else if (th.state === 'wait') {
        v.step += dt * 4;
        if (th.kind === 'jackal' && M.famPhase(s) === 'hole') { const h = nearestHole(P); v.x += (h.x + 34 * th.side - v.x) * Math.min(1, dt * 3); v.y += (h.y - 4 - v.y) * Math.min(1, dt * 3); }
        else if (th.kind === 'badger') { const tg = th.hurt ? nearestHole(P) : M.DEN; v.x += (tg.x + 26 * th.side - v.x) * Math.min(1, dt * 3); v.y += (tg.y + 6 - v.y) * Math.min(1, dt * 3); if (Math.random() < dt * 14) sandPuff(v.x - 16 * th.side, v.y - 4, 2); }
      } else if (th.state === 'leave') {
        v.step += dt * 12; v.a = Math.max(0, v.a - dt * 0.7);
        const K = M.KINDS[th.kind];
        if (K.path === 'sky') { v.x += th.side * 160 * dt; v.y -= 220 * dt; }
        else if (th.kind === 'snake') { v.x += th.side * 50 * dt; v.a = Math.max(0, v.a - dt); }
        else { v.x += th.side * 260 * dt; }
      }
    }
    for (const id of [...vis.keys()]) if (!keep.has(id)) vis.delete(id);
  }
  function stepGuard(dt) {
    stepParts(dt);
    sg.noteT = Math.max(0, sg.noteT - dt); sg.flash = Math.max(0, sg.flash - dt * 2);
    if (sg.gaze) { sg.gaze.t -= dt; if (sg.gaze.t <= 0) sg.gaze = null; }
    if (sg.callFx) { sg.callFx.t += dt; if (sg.callFx.t > 1.2) sg.callFx = null; }
    if (sg.stage === 'play') {
      acc += dt;
      while (acc >= DT && sg.stage === 'play') {
        acc -= DT;
        if (sg.demo || sg.auto) for (const [a, b] of M.autopilot(sg.s)) { if (a === 'look') lookAt(b); else if (a === 'call') doCall(b); else if (a === 'swap') doSwap(b); }
        M.step(sg.s, DT);
        const evs = sg.s.ev.splice(0);
        for (const e of evs) handle(e);
      }
      if (Math.floor(sg.s.food) > lastFood) { lastFood = Math.floor(sg.s.food); if (lastFood % 3 === 0) pop(1200 + lastFood * 10, 0.03); }
    } else if (sg.stage === 'win' || sg.stage === 'fail') sg.endT += dt;
    stepFam(dt); stepVis(dt);
    updatePanelState();
  }

  function drawGuard() {
    const s = sg.s, lv = lvNow(), glare = lv.glare;
    const dusk = clamp(s.t / lv.dur, 0, 1);
    // 天空：越接近太陽下山越橘
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, `rgb(${Math.round(mix(110, 70, dusk))},${Math.round(mix(170, 90, dusk))},${Math.round(mix(225, 150, dusk))})`);
    g.addColorStop(0.5, `rgb(${Math.round(mix(240, 245, dusk))},${Math.round(mix(214, 160, dusk))},${Math.round(mix(170, 110, dusk))})`);
    g.addColorStop(1, '#e3a868');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 太陽
    const sun = glare ? M.SUN : { x: -110, y: -238, r: 0 };
    const sy0 = sun.y + (glare ? 0 : dusk * 60);
    if (glare) {
      const gg = ctx.createRadialGradient(sun.x, sy0, 10, sun.x, sy0, sun.r * 1.35);
      gg.addColorStop(0, 'rgba(255,255,250,1)'); gg.addColorStop(0.35, 'rgba(255,250,225,.95)'); gg.addColorStop(0.7, 'rgba(255,236,180,.55)'); gg.addColorStop(1, 'rgba(255,230,170,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(sun.x, sy0, sun.r * 1.35, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#fff7d6'; ctx.beginPath(); ctx.arc(sun.x, sy0, 26, 0, 7); ctx.fill();
    // 遠方的沙丘和樹
    ctx.fillStyle = '#d98b52'; ctx.beginPath(); ctx.moveTo(-2000, 10); ctx.lineTo(-2000, -10); for (let x = -420; x <= 420; x += 30) ctx.lineTo(x, -8 - 16 * Math.sin(x * 0.012 + 1) - 6 * Math.sin(x * 0.05)); ctx.lineTo(2000, -10); ctx.lineTo(2000, 10); ctx.fill();
    acacia(-300, 0, 0.9); acacia(320, -2, 0.7); acacia(150, -4, 0.45);
    // 地面
    const gr = ctx.createLinearGradient(0, -4, 0, 200);
    gr.addColorStop(0, '#d9945a'); gr.addColorStop(1, '#c97b44');
    ctx.fillStyle = gr; ctx.fillRect(-2000, -4, 4000, 2000);
    ctx.fillStyle = 'rgba(255,235,200,.18)'; for (let i = 0; i < 18; i++) { const x = -380 + i * 45, y = 20 + (i * 37) % 160; ctx.beginPath(); ctx.ellipse(x, y, 16, 2.5, 0, 0, 7); ctx.fill(); }
    for (const [x, y, h] of [[-330, 60, 16], [-120, 40, 12], [60, 52, 14], [200, 42, 12], [330, 80, 18], [-260, 175, 18], [150, 182, 16], [-10, 105, 10], [300, 112, 12]]) grassTuft(x, y, h, Math.sin(time * 1.5 + x) * 2);
    // 小洞和主洞
    for (const h of M.HOLES) { ctx.fillStyle = '#7a4524'; ctx.beginPath(); ctx.ellipse(h.x, h.y, 16, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2b160c'; ctx.beginPath(); ctx.ellipse(h.x, h.y + 1, 11, 3.6, 0, 0, 7); ctx.fill(); }
    // 土丘（主洞上面）
    ctx.fillStyle = '#b8693a'; ctx.beginPath(); ctx.moveTo(MOUND.x - 70, M.DEN.y + 8); ctx.quadraticCurveTo(MOUND.x - 40, MOUND.y - 6, MOUND.x, MOUND.y); ctx.quadraticCurveTo(MOUND.x + 40, MOUND.y - 6, MOUND.x + 70, M.DEN.y + 8); ctx.fill();
    ctx.fillStyle = '#cf7d47'; ctx.beginPath(); ctx.moveTo(MOUND.x - 50, M.DEN.y); ctx.quadraticCurveTo(MOUND.x - 20, MOUND.y + 6, MOUND.x + 10, MOUND.y + 4); ctx.quadraticCurveTo(MOUND.x - 10, MOUND.y + 24, MOUND.x - 50, M.DEN.y); ctx.fill();
    ctx.fillStyle = '#2b160c'; for (const [dx, dy, w] of [[0, 0, 15], [-44, -6, 9], [42, -4, 9]]) { ctx.beginPath(); ctx.ellipse(M.DEN.x + dx, M.DEN.y + dy, w, w * 0.42, 0, 0, 7); ctx.fill(); }
    // 躲起來的家族：洞口露出小眼睛
    const ph = M.famPhase(s);
    if (ph === 'hole' || ph === 'den' || ph === 'run' || ph === 'dive') {
      const peek = (x, y) => { ctx.fillStyle = '#c99a62'; ctx.beginPath(); ctx.ellipse(x, y - 3, 5, 3.6, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#3a2a1e'; ctx.beginPath(); ctx.arc(x - 2, y - 4, 1, 0, 7); ctx.arc(x + 2, y - 4, 1, 0, 7); ctx.fill(); };
      sg.fam.forEach((m) => { if (m.v < 0.3 && Math.sin(time * 2 + m.wob) > 0.2) peek(m.x, m.y); });
    }
    // 紅色警戒提示：老鷹開始俯衝的地方（失敗過或示範時才畫）
    // 威脅（後面的先畫）
    const order = [...s.threats].sort((a, b) => (vis.get(a.id)?.y ?? 0) - (vis.get(b.id)?.y ?? 0));
    for (const th of order) drawThreat(th, s);
    // 家族
    const hurtK = new Map(hurtFx.map((h) => [h.k, h]));
    sg.fam.forEach((m, k) => {
      if (swapFx && swapFx.k === k && swapFx.t < 1) return;
      if (m.v <= 0.02) return;
      const h = hurtK.get(k);
      ctx.save(); ctx.globalAlpha = m.v;
      let x = m.x, y = m.y;
      if (h) { const u = h.t / 1.2; y -= Math.sin(Math.min(1, u * 1.6) * Math.PI) * 30; x += Math.sin(h.t * 40) * 3; }
      // 影子
      ctx.fillStyle = 'rgba(60,30,10,.25)'; ctx.beginPath(); ctx.ellipse(m.x, m.y + 1, 19, 4, 0, 0, 7); ctx.fill();
      meerkat(x, y, h ? 'stand' : m.pose, FS, m.d);
      if (m.scorp > 0 && m.pose === 'dig') scorpion(x + m.d * 32, y - 12, 1.3);
      if (h) label('💦', x, y - 72, { size: 18 });
      ctx.restore();
      if (lvNow().hunger && sg.stage === 'play' && m.v > 0.5) belly(x, y - (m.pose === 'stand' ? 78 : 46), s.bellies[k], k);
    });
    // 換班：一隻爬上去、一隻下來
    if (swapFx && swapFx.t < 1) {
      const u = ease(clamp(swapFx.t, 0, 1));
      meerkat(mix(swapFx.from.x, MOUND.x + 6, u), mix(swapFx.from.y, MOUND.y, u), 'run', FS, Math.sign(MOUND.x - swapFx.from.x) || 1);
      meerkat(mix(MOUND.x, SPOTS[swapFx.k].x, u), mix(MOUND.y, SPOTS[swapFx.k].y, u), 'run', FS, Math.sign(SPOTS[swapFx.k].x - MOUND.x) || 1);
    }
    // 哨兵
    if (s.guard.on) {
      const lookX = sg.gaze ? sg.gaze.x : Math.sin(time * 0.7) * 200;
      const d = lookX >= MOUND.x ? 1 : -1;
      const calling = sg.callFx && sg.callFx.t < 0.8;
      meerkat(MOUND.x, MOUND.y, 'stand', 1.6, d, { mouth: calling });
      if (calling) {
        const col = sg.callFx.type === 'air' ? '255,120,90' : sg.callFx.type === 'ground' ? '255,210,90' : '150,230,140';
        for (let i = 0; i < 3; i++) { const r = 14 + ((sg.callFx.t * 90 + i * 22) % 66); ctx.strokeStyle = `rgba(${col},${Math.max(0, 1 - r / 80)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(MOUND.x + d * 15, MOUND.y - 54, r, d > 0 ? -1.1 : Math.PI - 0.6, d > 0 ? 0.6 : Math.PI + 1.1); ctx.stroke(); }
      }
      if (lvNow().hunger && sg.stage === 'play') belly(MOUND.x, MOUND.y - 84, s.guard.belly, -1);
    } else if (!swapFx || swapFx.t >= 1) {
      label(T('⚠️ 沒有哨兵！', '⚠️ No sentinel!'), MOUND.x, MOUND.y - 30, { size: narrow ? 13 : 15, color: '#ffd0c4' });
    }
    // 盯著看的目光
    if (sg.gaze) {
      const a = clamp(sg.gaze.t / 0.6, 0, 1);
      ctx.strokeStyle = `rgba(255,255,255,${0.35 * a})`; ctx.setLineDash([4, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(MOUND.x + 8, MOUND.y - 56); ctx.lineTo(sg.gaze.x, sg.gaze.y); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sg.gaze.x, sg.gaze.y, 26 + (1 - a) * 20, 0, 7); ctx.stroke();
    }
    drawParts();
    if (sg.flash > 0) { screen(); ctx.fillStyle = `rgba(255,60,40,${sg.flash * 0.22})`; ctx.fillRect(0, 0, cw, ch); world(); }
    if (sg.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${sg.lv + 1} 關：`, `Level ${sg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, 0, -150, { size: narrow ? 15 : 19 });
      label(T('點畫面或按「👀 開始站崗！」', 'Tap here or press “Start the watch!”'), 0, -150 + (narrow ? 26 : 38) / cam.s, { size: narrow ? 14 : 17, color: `rgba(255,243,214,${0.55 + 0.45 * k})` });
    }
    hud();
  }
  function belly(x, y, v, k) {
    const w = 30, h = 6, low = v < M.HUNGRY + 0.05;
    ctx.fillStyle = 'rgba(20,12,6,.7)'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, 4); ctx.fill();
    ctx.fillStyle = low ? '#ff6b5a' : v > 0.7 ? '#7be38f' : '#ffc34d'; ctx.fillRect(x - w / 2, y - h / 2, w * clamp(v, 0, 1), h);
    if (k >= 0) label(`${k + 1}`, x - w / 2 - 9, y, { size: 11, color: '#fff3d6' });
    else label('🍽️', x - w / 2 - 10, y, { size: 12 });
  }
  /** 「？」的位置：一定在畫面裡、不被左上角的計分板蓋住 */
  function markerPos(th) {
    const v = vis.get(th.id) || M.pos(th), K = M.KINDS[th.kind];
    const top = K.path === 'sky' ? v.y - 30 : K.path === 'grass' ? v.y - 44 : v.y - (th.kind === 'springbok' ? 66 : 50);
    let px = clamp(sx(v.x), 30, cw - 30), py = clamp(sy(top), 30, ch - 30);
    if (px < (narrow ? 175 : 215) && py < 90) py = 90;
    if (px > cw - 70 && py < 92) py = 92;
    return { x: wx(px), y: wy(py) };
  }
  function drawThreat(th, s) {
    const v = vis.get(th.id); if (!v) return;
    const K = M.KINDS[th.kind], glareHide = M.inGlare(s, th), sil = !th.seen;
    if (glareHide) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(v.x, v.y, 8, 0, 7); ctx.fill(); return; } // 刺眼，看不清楚
    ctx.save(); ctx.globalAlpha = v.a;
    const dive = K.path === 'sky' && th.p > 0.72 && th.state === 'come';
    if (th.kind === 'eagle') eagle(v.x, v.y, th.state === 'leave' ? th.side : (dive ? Math.sign(th.tx * 0.5 - v.x) || -th.side : -th.side), dive, sil);
    else if (th.kind === 'hornbill') hornbill(v.x, v.y, th.side, sil);
    else if (th.kind === 'jackal' || th.kind === 'badger') quad(v.x, v.y, th.state === 'leave' ? th.side : -th.side, th.kind, sil, v.step, th.kind === 'badger' && th.state === 'wait');
    else if (th.kind === 'springbok') quad(v.x, v.y, th.side, 'springbok', sil, v.step);
    else if (th.kind === 'snake' || th.kind === 'squirrel') {
      if (sil) { grassTuft(v.x, v.y + 2, 20, Math.sin(time * 9 + th.id) * 5, '#8a7a3a'); grassTuft(v.x + 10, v.y + 3, 16, Math.sin(time * 8 + th.id) * 5, '#8a7a3a'); }
      else { ctx.translate(v.x, v.y); ctx.scale(1.45, 1.45); if (th.kind === 'snake') { const mob = s.fam.mode === 'mob' && s.fam.target === th.id && M.famPhase(s) === 'mob'; snake(0, 0, -th.side, mob || th.p > 0.6 || th.state !== 'come', false, time * 6); } else squirrel(0, 0, -th.side, false); }
    }
    ctx.restore();
    if (th.state !== 'come' && th.state !== 'wait') return;
    // 名牌或「？」
    const top = K.path === 'sky' ? v.y - 30 : K.path === 'grass' ? v.y - 34 : v.y - (th.kind === 'springbok' ? 66 : 50);
    if (sil) {
      const k = 0.5 + 0.5 * Math.sin(time * 6 + th.id), q = markerPos(th);
      if (Math.abs(q.x - v.x) > 4) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(v.x, v.y); ctx.stroke(); ctx.setLineDash([]); }
      ctx.fillStyle = `rgba(255,255,255,${0.75 + 0.25 * k})`; ctx.strokeStyle = '#1d2433'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(q.x, q.y, (16 + k * 3) / Math.max(0.7, cam.s), 0, 7); ctx.fill(); ctx.stroke();
      label('？', q.x, q.y, { size: 18, color: '#1d2433', outline: 'rgba(255,255,255,.9)' });
      return;
    }
    const want = K.call, handled = want && (s.fam.mode === want && (want !== 'mob' || s.fam.target === th.id));
    const warn = K.real && th.state === 'come' && th.p >= M.WARN[th.kind] && !handled;
    if (warn) {
      const k = 0.5 + 0.5 * Math.sin(time * 14);
      ctx.strokeStyle = `rgba(255,60,50,${0.6 + 0.4 * k})`; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(v.x, v.y - (K.path === 'sky' ? 0 : 18), 30 + k * 6, 0, 7); ctx.stroke();
    }
    const q = markerPos(th);
    if (K.real || th.p < 0.9) label(`${KIND_TEXT[th.kind].ico} ${L(KIND_TEXT[th.kind].name)}${warn ? ' ❗' : ''}`, q.x, q.y - 2, { size: narrow ? 11.5 : 12.5, color: warn ? '#ffd0c4' : K.real ? '#fff3d6' : '#d6f5dc' });
  }
  function hud() {
    screen();
    const s = sg.s, lv = lvNow(), x0 = 8, y0 = 8, small = narrow;
    const w = small ? 150 : 190, h = small ? 54 : 60;
    ctx.fillStyle = 'rgba(30,16,6,.62)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    ctx.font = `700 ${small ? 14 : 16}px system-ui, -apple-system, 'Noto Color Emoji', sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (let i = 0; i < M.HEARTS; i++) { ctx.globalAlpha = i < s.hearts ? 1 : 0.25; ctx.fillText('❤️', x0 + 8 + i * (small ? 19 : 22), y0 + 15); }
    ctx.globalAlpha = 1;
    // 相信
    const tx = x0 + (small ? 70 : 84);
    ctx.font = `700 ${small ? 11 : 12}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.fillStyle = '#f3dcc0';
    ctx.fillText(T('信任', 'Trust'), tx, y0 + 15);
    for (let i = 0; i < M.TRUST_MAX; i++) { ctx.fillStyle = i < s.trust ? '#94dfe1' : 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(tx + (lang ? 40 : 32) + i * 13, y0 + 15, 4.6, 0, 7); ctx.fill(); }
    // 食物
    const fy = y0 + (small ? 36 : 40), fw = w - 50, fx = x0 + 30;
    ctx.font = `700 ${small ? 14 : 15}px system-ui, sans-serif`; ctx.fillStyle = '#fff'; ctx.fillText('🦂', x0 + 7, fy);
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.roundRect(fx, fy - 6, fw, 12, 6); ctx.fill();
    const full = lv.goal * 1.6, fv = clamp(s.food / full, 0, 1);
    ctx.fillStyle = s.food >= lv.goal ? '#ffd34d' : '#e8a05a'; ctx.beginPath(); ctx.roundRect(fx, fy - 6, Math.max(6, fw * fv), 12, 6); ctx.fill();
    const gx = fx + fw * (lv.goal / full); ctx.fillStyle = '#7dffa6'; ctx.fillRect(gx - 1.5, fy - 9, 3, 18);
    ctx.font = `800 ${small ? 11 : 12}px system-ui, sans-serif`; ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'right'; ctx.fillText(`${Math.floor(s.food)}/${lv.goal}`, x0 + w - 6, fy);
    // 太陽下山倒數：畫面最上面一條
    const left = Math.max(0, lv.dur - s.t);
    ctx.fillStyle = 'rgba(30,16,6,.35)'; ctx.fillRect(0, ch - 5, cw, 5);
    ctx.fillStyle = '#ffb45c'; ctx.fillRect(0, ch - 5, cw * (left / lv.dur), 5);
    if (sg.stage === 'play') { ctx.textAlign = 'right'; ctx.font = `800 ${small ? 12 : 13}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,16,6,.7)'; const tt = T(`☀️ 下山還有 ${Math.ceil(left)} 秒`, `☀️ Sunset in ${Math.ceil(left)} s`); ctx.strokeText(tt, cw - 10, ch - 18); ctx.fillStyle = '#fff3d6'; ctx.fillText(tt, cw - 10, ch - 18); }
    world();
  }

  // ---------- 玩法二：平頭哥大挑戰（史托菲越獄） ----------
  const GROUND = 150, WALL_X = 172, WALL_W = 30, STACK_X = 128, PUDDLE = { x: -250, y: GROUND };
  const roundNow = () => M.ROUNDS[esc.round];
  const wallH = () => roundNow().wall;
  const escUnlocked = () => Math.min(M.ROUNDS.length - 1, escDone.rounds || 0);
  function resetRound(i = esc.round) {
    esc.round = i; esc.stack = []; esc.phase = 'build'; esc.low = false; esc.high = false; esc.drag = null; esc.fall = null; esc.out = 0; esc.noteT = 0; esc.falls = 0; esc.moves = 0; esc.gateOpen = 0;
    const r = roundNow();
    esc.ground = r.items.map((name, k) => ({ id: `${name}-${k}`, name, x: -300 + k * (r.items.length > 2 ? 92 : 150) + (name === 'log' ? 40 : 0) }));
    esc.mudLeft = r.mud || 0;
    esc.st = { x: -60, y: GROUND, d: 1, mode: 'walk', t: 0, goal: rnd(-260, 40), path: null };
    parts.length = 0;
  }
  function escNote(key, sec = 3) { esc.note = key; esc.noteT = sec; }
  function itemSize(name) { const it = M.ITEMS[name]; return it; }
  /** 疊上去 */
  function place(id) {
    if (esc.phase !== 'build') return false;
    const k = esc.ground.findIndex((g) => g.id === id || g.name === id); if (k < 0) return false;
    ac(); const g = esc.ground.splice(k, 1)[0];
    esc.stack.push(g.name); esc.moves++;
    const it = M.ITEMS[g.name];
    if (it.lean) tone('sine', 300, 180, 0.15, 0.12); else if (it.soft) { burst('lowpass', 600, 200, 0.18, 0.25); } else { tone('triangle', 160, 90, 0.18, 0.22); burst('lowpass', 900, 200, 0.12, 0.2); }
    const r = M.stackHeight(esc.stack);
    if (r.fall >= 0) {
      // 滾下來
      const fallen = esc.stack.splice(r.fall), name = fallen[0];
      fallen.forEach((n, j) => esc.ground.push({ id: j ? `${n}-f${Date.now() % 1000}-${j}` : g.id, name: n, x: freeX(n) }));
      esc.fall = { name, id: g.id, t: 0, x0: STACK_X, y0: GROUND - M.stackHeight(esc.stack).h };
      esc.falls++; buzz(); escNote(M.ITEMS[name].lean || M.ITEMS[esc.stack[esc.stack.length - 1]]?.lean ? 'leanfall' : 'fall');
      for (let i = 0; i < 10; i++) puff(STACK_X, GROUND - 4, rnd(-90, 30), rnd(-120, -30), 'sand', rnd(1.5, 3), rnd(0.4, 0.8));
      renderPanel(); return false;
    }
    checkEscape();
    renderPanel(); return true;
  }
  /** 地上找一個空位放東西 */
  function freeX(name) {
    const half = (n) => (M.ITEMS[n].lean ? M.ITEMS[n].h : M.ITEMS[n].w) / 2;
    let best = -200, bd = -1;
    for (let x = -300 + half(name); x <= 30 - half(name); x += 8) {
      const d = Math.min(400, ...esc.ground.map((g) => Math.abs(g.x - x) - half(g.name) - half(name)));
      if (d > bd + 0.5) { bd = d; best = x; }
    }
    return best;
  }
  function take() {
    if (esc.phase !== 'build' || !esc.stack.length) return false;
    ac(); const name = esc.stack.pop();
    esc.ground.push({ id: `${name}-${Date.now() % 1000}-${esc.ground.length}`, name, x: freeX(name) });
    pop(500, 0.08); escNote('', 0); renderPanel(); return true;
  }
  function makeMud() {
    if (esc.phase !== 'build' || esc.mudLeft <= 0) return false;
    ac(); esc.mudLeft--;
    esc.ground.push({ id: `mud-${esc.mudLeft}`, name: 'mud', x: PUDDLE.x + 70 + (4 - esc.mudLeft) * 34 });
    burst('lowpass', 500, 150, 0.25, 0.3); for (let i = 0; i < 8; i++) puff(PUDDLE.x, GROUND - 4, rnd(-80, 80), rnd(-140, -40), 'mud', rnd(2, 4), rnd(0.4, 0.8));
    renderPanel(); return true;
  }
  function tapLatch(which) {
    if (esc.phase !== 'build' || !roundNow().gate) return false;
    ac();
    if (which === 'low') { if (!esc.low) { esc.low = true; tone('square', 900, 600, 0.08, 0.08); escNote('lowopen', 2.4); esc.st.goal = STACK_X - 30; } }
    else if (!esc.high) {
      if (M.canReachBolt(esc.stack)) { esc.high = true; tone('square', 1100, 700, 0.08, 0.08); escNote('highopen', 2.4); }
      else { buzz(); escNote('reachbolt', 3); esc.st.mode = 'reach'; esc.st.t = 0; esc.st.goal = STACK_X - 20; }
    }
    checkEscape(); renderPanel(); return true;
  }
  function checkEscape() {
    const r = roundNow();
    if (r.gate ? esc.low && esc.high : M.canClimb(esc.stack, r.wall)) {
      esc.phase = 'climb'; esc.st.mode = 'climb'; esc.st.t = 0; ding();
      escNote(r.gate ? 'gateopen' : 'climb', 3);
    } else if (!r.gate && esc.stack.length) {
      const h = M.stackHeight(esc.stack).h;
      escNote('short', 3); esc.short = Math.ceil(r.wall - h - M.REACH);
      esc.st.mode = 'reach'; esc.st.t = 0;
    }
  }
  function escaped() {
    esc.phase = 'out'; esc.out = 0;
    escDone.rounds = Math.max(escDone.rounds || 0, esc.round + 1);
    if (esc.round === 1 && esc.falls === 0) escDone.neat = true;
    save('kidsci-sentinel-escape', escDone);
    confetti(WALL_X + 80, GROUND - 60); ding(); setTimeout(() => ding(), 220);
    floatText(T('逃出去了！', 'Escaped!'), WALL_X + 60, GROUND - 120);
    sg.fresh = null;
    if (escDone.rounds >= M.ROUNDS.length) unlock('stoffel');
    renderPanel();
  }
  function nextRound() {
    if (esc.phase !== 'out') return;
    if (esc.round < M.ROUNDS.length - 1) { resetRound(esc.round + 1); escNote('', 0); pop(600, 0.08); }
    else { esc.quiz = true; esc.q = 0; esc.picked = null; esc.wrong = null; }
    renderPanel();
  }
  function selectRound(i) { if (i > escUnlocked() || esc.phase === 'climb') return; ac(); esc.quiz = false; resetRound(i); pop(560, 0.1); renderPanel(); }
  function answer(i) {
    if (!esc.quiz || esc.picked === QUIZ[esc.q].ok) return;
    ac(); esc.picked = i;
    if (i === QUIZ[esc.q].ok) { ding(); esc.wrong = null; } else { esc.wrong = i; buzz(); }
    renderPanel();
  }
  function nextQuestion() {
    if (!esc.quiz || esc.picked !== QUIZ[esc.q].ok) return;
    esc.q++; esc.picked = null; esc.wrong = null;
    if (esc.q >= QUIZ.length) { esc.quiz = false; esc.done = true; escDone.quiz = true; save('kidsci-sentinel-escape', escDone); sg.fresh = null; unlock('guide'); confetti(0, 0); ding(); }
    pop(600, 0.08); renderPanel();
  }
  /** 史托菲沿著疊好的東西爬上去的路線 */
  function climbPath() {
    const r = roundNow();
    if (r.gate) return [{ x: esc.st.x, y: GROUND }, { x: WALL_X - 20, y: GROUND }, { x: WALL_X + WALL_W + 40, y: GROUND }, { x: 420, y: GROUND }];
    const it = M.ITEMS[esc.stack[0]], pts = [{ x: esc.st.x, y: GROUND }];
    if (it.lean) {
      const len = it.h + 30, ang = Math.asin(clamp(it.h / len, 0, 0.99));
      pts.push({ x: WALL_X - 2 - len * Math.cos(ang), y: GROUND }, { x: WALL_X - 4, y: GROUND - it.h });
    } else {
      const h = M.stackHeight(esc.stack).h;
      pts.push({ x: STACK_X - 40, y: GROUND }, { x: STACK_X, y: GROUND - h });
    }
    pts.push({ x: WALL_X + WALL_W / 2, y: GROUND - r.wall - 2 }, { x: WALL_X + WALL_W + 18, y: GROUND - r.wall + 12 }, { x: WALL_X + WALL_W + 30, y: GROUND }, { x: 420, y: GROUND });
    return pts;
  }
  function stepEscape(dt) {
    stepParts(dt);
    esc.noteT = Math.max(0, esc.noteT - dt);
    if (esc.fall) { esc.fall.t += dt; if (esc.fall.t > 0.8) esc.fall = null; }
    const st = esc.st;
    st.t += dt;
    if (esc.phase === 'build') {
      if (st.mode === 'reach' && st.t > 1.6) { st.mode = 'walk'; st.goal = rnd(-260, 40); }
      if (st.mode === 'walk' || st.mode === 'reach') {
        const goal = st.mode === 'reach' ? STACK_X - 46 : st.goal;
        const dx = goal - st.x;
        if (Math.abs(dx) > 3) { st.x += Math.sign(dx) * Math.min(Math.abs(dx), 70 * dt); st.d = Math.sign(dx); }
        else if (st.mode === 'walk' && st.t > 2) { st.goal = rnd(-270, 40); st.t = 0; }
      }
    } else if (esc.phase === 'climb') {
      if (!st.path) { st.y = GROUND; st.path = climbPath(); st.seg = 0; }
      if (roundNow().gate) esc.gateOpen = Math.min(1, (esc.gateOpen || 0) + dt * 1.5);
      const target = st.path[st.seg + 1];
      if (!target) { st.path = null; escaped(); return; }
      const dx = target.x - st.x, dy = target.y - st.y, d = Math.hypot(dx, dy), sp = 110;
      if (d < 3) { st.seg++; if (st.seg === 1) scuffle(); }
      else { st.x += dx / d * Math.min(d, sp * dt); st.y += dy / d * Math.min(d, sp * dt); if (Math.abs(dx) > 1) st.d = Math.sign(dx); }
      if (Math.random() < dt * 8) puff(st.x, st.y, rnd(-30, 30), rnd(-60, -10), 'sand', 1.5, 0.4);
    } else if (esc.phase === 'out') { esc.out += dt; }
  }
  function drawItem(name, x, y, alpha = 1, rot = 0) {
    // (x, y) 是物品底部中央
    const it = M.ITEMS[name];
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot);
    if (it.lean) {
      const len = name === 'rake' ? it.h : it.h;
      if (name === 'rake') { ctx.strokeStyle = '#a5763f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-len / 2, 0); ctx.lineTo(len / 2, 0); ctx.stroke(); }
      else { ctx.strokeStyle = '#7a5532'; ctx.lineWidth = name === 'log' ? 10 : 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-len / 2, -5); ctx.lineTo(len / 2, -5); ctx.stroke(); ctx.strokeStyle = '#94704a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-len / 2 + 6, -7); ctx.lineTo(len / 2 - 6, -7); ctx.stroke(); ctx.strokeStyle = '#6f8a3a'; ctx.lineWidth = 2; for (let k = -1; k <= 1; k += 2) { ctx.beginPath(); ctx.moveTo(len * 0.2 * k, -8); ctx.lineTo(len * 0.2 * k + 8, -20); ctx.stroke(); } }
    } else if (it.soft) {
      ctx.fillStyle = '#7a4f2c'; ctx.beginPath(); ctx.ellipse(0, -it.h / 2, it.w / 2, it.h / 2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#946238'; ctx.beginPath(); ctx.ellipse(-6, -it.h * 0.62, it.w * 0.22, it.h * 0.16, -0.4, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = '#8c8a86'; ctx.beginPath(); ctx.moveTo(-it.w / 2, 0); ctx.quadraticCurveTo(-it.w / 2 - 4, -it.h * 0.7, -it.w * 0.2, -it.h); ctx.quadraticCurveTo(it.w * 0.3, -it.h - 4, it.w / 2, -it.h * 0.55); ctx.lineTo(it.w / 2, 0); ctx.fill();
      ctx.fillStyle = '#a9a7a2'; ctx.beginPath(); ctx.ellipse(-it.w * 0.15, -it.h * 0.72, it.w * 0.22, it.h * 0.14, -0.3, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-it.w * 0.1, -it.h * 0.2); ctx.lineTo(it.w * 0.15, -it.h * 0.45); ctx.stroke();
    }
    ctx.restore();
  }
  function stoffel(x, y, d, pose) {
    ctx.save(); ctx.translate(x, y); ctx.scale(-d * 1.5, 1.5);
    if (pose === 'reach') {
      ctx.fillStyle = '#1f1d1c'; ctx.beginPath(); ctx.ellipse(0, -18, 9, 18, 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = '#d9d6cf'; ctx.beginPath(); ctx.ellipse(-3, -22, 4, 16, 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = '#1f1d1c'; ctx.beginPath(); ctx.ellipse(-2, -38, 7, 6, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1f1d1c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-12, -40); ctx.stroke();
      ctx.strokeStyle = '#eee'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-12, -40); ctx.lineTo(-14, -44); ctx.moveTo(-11, -41); ctx.lineTo(-11, -45); ctx.stroke();
      ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.arc(-5, -39, 1, 0, 7); ctx.fill();
    } else {
      ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.scale(1.5, 1.5);
      quad(0, 0, d, 'badger', false, time * 10, false);
    }
    ctx.restore();
  }
  function drawEscape() {
    const r = roundNow(), wall = wallH();
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, r.id === 'mud' ? '#7d8fa3' : '#8cc4e8'); g.addColorStop(0.7, r.id === 'mud' ? '#c7c9c2' : '#f3e2bd'); g.addColorStop(1, '#d9b27a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 外面：草原、管理員的房子
    ctx.fillStyle = '#a7b45f'; ctx.fillRect(WALL_X, GROUND - 30, 2000, 40);
    acacia(300, GROUND - 20, 1.1);
    ctx.fillStyle = '#e9e0cf'; ctx.fillRect(238, GROUND - 92, 70, 62); ctx.fillStyle = '#9c4a33'; ctx.beginPath(); ctx.moveTo(230, GROUND - 92); ctx.lineTo(273, GROUND - 124); ctx.lineTo(316, GROUND - 92); ctx.fill(); ctx.fillStyle = '#6b4a2e'; ctx.fillRect(264, GROUND - 60, 18, 30);
    if (r.id === 'mud') { ctx.strokeStyle = 'rgba(220,235,255,.45)'; ctx.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const x = ((i * 97 + time * 60) % 760) - 380, y = ((i * 53 + time * 380) % 420) - 260; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 10); ctx.stroke(); } }
    // 院子的地面
    ctx.fillStyle = '#b88a55'; ctx.fillRect(-2000, GROUND, 4000, 2000);
    ctx.fillStyle = '#a57a48'; ctx.fillRect(-2000, GROUND, 4000, 6);
    for (const x of [-330, -170, 30, 250, 330]) grassTuft(x, GROUND, 12, Math.sin(time + x) * 2, '#7f8a45');
    // 泥巴坑
    if (r.mud) {
      ctx.fillStyle = '#6a4426'; ctx.beginPath(); ctx.ellipse(PUDDLE.x, GROUND + 4, 56, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(160,190,210,.35)'; ctx.beginPath(); ctx.ellipse(PUDDLE.x - 10, GROUND + 2, 30, 4, 0, 0, 7); ctx.fill();
      if (esc.mudLeft > 0 && esc.phase === 'build') { const k = 0.5 + 0.5 * Math.sin(time * 5); label(T(`👆 點泥巴坑（還有 ${esc.mudLeft} 顆）`, `👆 Tap the mud (${esc.mudLeft} left)`), PUDDLE.x + 10, GROUND - 40 - k * 4, { size: narrow ? 12 : 13.5, color: '#fff3d6' }); }
    }
    // 牆和門
    const top = GROUND - wall;
    ctx.fillStyle = '#9a8f80'; ctx.fillRect(WALL_X, top, WALL_W, wall);
    ctx.strokeStyle = 'rgba(60,50,40,.35)'; ctx.lineWidth = 1.5;
    for (let y = top + 18; y < GROUND; y += 18) { ctx.beginPath(); ctx.moveTo(WALL_X, y); ctx.lineTo(WALL_X + WALL_W, y); ctx.stroke(); }
    ctx.fillStyle = '#7d7366'; ctx.fillRect(WALL_X - 3, top - 6, WALL_W + 6, 8);
    if (r.gate) {
      const open = esc.gateOpen || 0, gh = 170;
      ctx.save(); ctx.translate(WALL_X, GROUND); ctx.transform(1 - open * 0.75, -open * 0.12, 0, 1, 0, 0);
      ctx.fillStyle = '#7a5532'; ctx.fillRect(-4, -gh, WALL_W + 8, gh);
      ctx.strokeStyle = '#5a3c22'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-4 + k * 9.5, -gh); ctx.lineTo(-4 + k * 9.5, 0); ctx.stroke(); }
      ctx.restore();
      // 兩個門閂：左邊院子這一面
      const latch = (h, on, nm) => { const y = GROUND - h; ctx.fillStyle = on ? '#7be38f' : '#e0b040'; ctx.fillRect(WALL_X - 18, y - 5, 22, 10); ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(WALL_X - 18 + (on ? 2 : 16), y, 3, 0, 7); ctx.fill(); if (esc.phase === 'build' && !on) { const k = 0.5 + 0.5 * Math.sin(time * 6); ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.5 * k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(WALL_X - 7, y, 16 + k * 3, 0, 7); ctx.stroke(); } label(nm, WALL_X - 7, y - 20, { size: 11.5, color: '#fff3d6' }); };
      latch(40, esc.low, T('下門閂', 'Low latch'));
      latch(M.GATE_BOLT, esc.high, T('上門閂', 'High bolt'));
    }
    // 牆高和搆得到的高度（虛線）
    if (esc.phase === 'build') {
      const h = M.stackHeight(esc.stack).h, reachY = GROUND - h - M.REACH;
      const goalY = r.gate ? GROUND - M.GATE_BOLT : top;
      ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,90,70,.9)'; ctx.beginPath(); ctx.moveTo(STACK_X - 60, goalY); ctx.lineTo(WALL_X, goalY); ctx.stroke();
      ctx.strokeStyle = reachY <= goalY ? 'rgba(90,230,140,.95)' : 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.moveTo(STACK_X - 60, reachY); ctx.lineTo(WALL_X - 2, reachY); ctx.stroke();
      ctx.setLineDash([]);
      label(r.gate ? T('上門閂', 'Bolt') : T('牆頂', 'Wall top'), STACK_X - 92, goalY, { size: 11.5, color: '#ffb4a8' });
      label(T('爪子搆得到', 'Can reach'), STACK_X - 100, reachY, { size: 11.5, color: reachY <= goalY ? '#9dffbf' : '#fff' });
      // 疊東西的地方
      if (!esc.stack.length) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.setLineDash([5, 5]); ctx.strokeRect(STACK_X - 44, GROUND - 60, 88, 58); ctx.setLineDash([]); label(T('拖到這裡', 'Drop here'), STACK_X, GROUND - 30, { size: 12, color: '#fff' }); }
    }
    // 疊好的東西
    let y = GROUND;
    esc.stack.forEach((name, i) => {
      const it = M.ITEMS[name];
      if (it.lean) {
        const len = it.h + 30, dx = Math.sqrt(len * len - it.h * it.h);
        ctx.save(); ctx.translate(WALL_X - 2 - dx / 2, GROUND - it.h / 2); ctx.rotate(Math.atan2(-it.h, dx)); ctx.scale(len / it.h, 1); drawItem(name, 0, 5, 1, 0); ctx.restore();
        return;
      }
      const above = esc.stack.length - 1 - i, hh = it.soft ? Math.max(it.h * 0.55, it.h - it.soft * above) : it.h;
      ctx.save(); ctx.translate(STACK_X, y); ctx.scale(it.soft ? 1 + (it.h - hh) / it.h * 0.5 : 1, hh / it.h); drawItem(name, 0, 0); ctx.restore();
      y -= hh;
    });
    // 地上的東西
    for (const gI of esc.ground) { if ((esc.drag && esc.drag.id === gI.id) || (esc.fall && esc.fall.id === gI.id)) continue; const it = M.ITEMS[gI.name]; drawItem(gI.name, gI.x, GROUND, 1, 0); if (esc.phase === 'build') label(L(ITEM_TEXT[gI.name]), gI.x, GROUND + 16, { size: 11, color: '#fff3d6' }); void it; }
    if (esc.fall) { const u = esc.fall.t / 0.8; drawItem(esc.fall.name, esc.fall.x0 - u * 120, mix(esc.fall.y0, GROUND, Math.min(1, u * 1.6)), 1 - u * 0.5, -u * 6); }
    // 史托菲
    const st = esc.st, pose = esc.phase === 'build' && st.mode === 'reach' && Math.abs(st.x - (STACK_X - 46)) < 6 ? 'reach' : 'walk';
    if (esc.phase !== 'out' || esc.out < 1.5) stoffel(st.x, esc.phase === 'climb' ? st.y : GROUND, st.d || 1, pose);
    // 拖著的東西
    if (esc.drag) { drawItem(esc.drag.name, esc.drag.x, esc.drag.y + 20, 0.9, 0); }
    // 管理員（逃出去之後出現）
    if (esc.phase === 'out') {
      const k = ease(clamp(esc.out / 0.8, 0, 1));
      const kx = mix(400, 220, k);
      ctx.fillStyle = '#4b6a3a'; ctx.fillRect(kx - 10, GROUND - 60, 20, 34); ctx.fillStyle = '#e2b48a'; ctx.beginPath(); ctx.arc(kx, GROUND - 70, 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.ellipse(kx, GROUND - 77, 14, 4, 0, 0, 7); ctx.fill(); ctx.fillRect(kx - 7, GROUND - 86, 14, 9);
      ctx.fillStyle = '#3a3a3a'; ctx.fillRect(kx - 9, GROUND - 26, 7, 26); ctx.fillRect(kx + 2, GROUND - 26, 7, 26);
      if (esc.out > 0.8) label(T('又跑掉了！😩', 'Out again! 😩'), kx, GROUND - 106, { size: narrow ? 13 : 15, color: '#fff' });
    }
    drawParts();
    label(`${ROUND_TEXT[r.id].ico} ${T(`第 ${esc.round + 1} 次越獄：`, `Escape ${esc.round + 1}: `)}${L(ROUND_TEXT[r.id].name)}`, 0, wy(20), { size: narrow ? 14 : 16 });
  }

  // ---------- 版面 ----------
  const ESC_NOTE = {
    fall: ['<b>滾下來了！</b>上面的石頭比下面的寬，站不穩。<b>大的放下面、小的放上面</b>。', '<b>It rolled off!</b> The rock on top was wider than the one below and could not balance. <b>Big ones at the bottom, small ones on top</b>.'],
    leanfall: ['<b>疊不上去！</b>斜斜靠著的樹枝上面放不了東西，樹枝要自己靠在牆上。', '<b>That will not stay!</b> Nothing can sit on a leaning branch; a branch has to lean on the wall by itself.'],
    short: ['<b>還差一點！</b>史托菲站起來也搆不到牆頂，再疊高一點。', '<b>Not quite!</b> Even standing up, Stoffel cannot reach the top of the wall. Stack it higher.'],
    climb: ['<b>搆到了！</b>史托菲爬上去了……', '<b>He can reach!</b> Up goes Stoffel…'],
    lowopen: ['<b>下門閂打開了！</b>史托菲用爪子一撥就開。還有上面那一個。', '<b>The low latch is open!</b> One flick of a claw. Now the high one.'],
    highopen: ['<b>上門閂也打開了！</b>站在石頭上就搆得到。', '<b>The high bolt is open too!</b> Standing on the rocks he can reach it.'],
    reachbolt: ['<b>上門閂太高了，搆不到！</b>先把石頭疊在門邊，讓史托菲站上去。', '<b>The high bolt is out of reach!</b> Stack rocks by the gate first so Stoffel can stand on them.'],
    gateopen: ['<b>兩個門閂都開了，門打開了！</b>', '<b>Both latches are open and the gate swings wide!</b>'],
  };
  function guardTalk() {
    const lv = lvNow(), s = sg.s;
    if (sg.stage === 'ready') return L(READY[lv.id]) + (sg.fails && !sg.demo ? T(' 想想上次<b>為什麼</b>沒過，再試一次！', ' Think about <b>why</b> it went wrong last time and try again!') : '');
    if (sg.stage === 'win') return sg.demo ? T('看到了嗎？<b>先點「？」看清楚</b>，等牠<b>變紅</b>再叫，而且<b>叫對</b>。<b>換你試試看！</b>', 'See? <b>Tap the “?” to look first</b>, wait until it <b>turns red</b>, then make the <b>right call</b>. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (sg.stage === 'fail') { const w = sg.result?.why || 'late'; return `${L(FAIL[w])} ${L(FIX[w])}${sg.fresh === 'wolf' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`; }
    if (sg.noteT > 0 && NOTE[sg.note]) return L(NOTE[sg.note]);
    if (sg.demo) return T('看隊長示範：<b>點「？」看清楚</b>，等危險<b>變紅</b>就叫對的警報。', 'Watch the Captain: <b>tap the “?” to look</b>, and when the danger <b>turns red</b>, make the right call.');
    if (lv.hunger && !s.guard.on && s.guard.swap === 0) return L(NOTE.leave);
    if (lv.hunger && s.guard.on && s.guard.belly < M.HUNGRY + 0.05) return L(NOTE.hungry);
    const come = s.threats.filter((t) => t.state === 'come');
    const ph = M.famPhase(s);
    const eagleUp = come.some((t) => t.kind === 'eagle' && t.seen);
    const red = come.filter((t) => t.seen && M.KINDS[t.kind].real && t.p >= M.WARN[t.kind] && !(s.fam.mode === M.KINDS[t.kind].call && (t.kind !== 'snake' || s.fam.target === t.id))).sort((a, b) => b.p - a.p)[0];
    if (red) {
      const c = M.KINDS[red.kind].call;
      if (c !== 'air' && eagleUp && red.kind !== 'eagle') return T(`${KIND_TEXT[red.kind].ico} ${L(KIND_TEXT[red.kind].name)}來了，可是<b>天上還有老鷹</b>！先躲好，等老鷹走了再叫。`, `${KIND_TEXT[red.kind].ico} A ${L(KIND_TEXT[red.kind].name).toLowerCase()} is coming, but <b>an eagle is still overhead</b>! Stay hidden and call once it has gone.`);
      return T(`<b>${KIND_TEXT[red.kind].ico} ${L(KIND_TEXT[red.kind].name)}靠近了！</b>現在按 <b>${CALL_TEXT[c].ico} ${L(CALL_TEXT[c].name)}</b>`, `<b>${KIND_TEXT[red.kind].ico} ${L(KIND_TEXT[red.kind].name)} close by!</b> Press <b>${CALL_TEXT[c].ico} ${L(CALL_TEXT[c].name)}</b> now`);
    }
    if (!s.guard.on) return L(NOTE.swap);
    const unseen = come.filter((t) => !t.seen && !M.inGlare(s, t));
    if (unseen.length) return T('有東西來了！<b>點畫面上的「？」</b>看清楚是誰。', 'Something is coming! <b>Tap the “?”</b> to see what it is.');
    const seen = come.find((t) => t.seen && M.KINDS[t.kind].real && !(s.fam.mode === M.KINDS[t.kind].call));
    if (seen) return T(`是<b>${L(KIND_TEXT[seen.kind].name)}</b>！等牠<b>變紅</b>再叫，太早叫大家會白白躲很久。`, `It is a <b>${L(KIND_TEXT[seen.kind].name).toLowerCase()}</b>! Wait until it <b>turns red</b>; calling too early leaves everyone hiding for ages.`);
    if (lv.glare) return T('太陽那邊亮亮的看不清楚，<b>點太陽附近</b>看一看。狐獴的黑眼圈像太陽眼鏡！', 'It is too bright to see near the sun. <b>Tap near the sun</b> to look. A meerkat’s eye patches work like sunglasses!');
    if (ph !== 'forage') return T('大家躲好了。危險走了就會出來繼續吃。', 'Everyone is hidden. They will come out to eat once the danger has gone.');
    return T('家族在挖蠍子吃，你站在高高的地方幫大家看著。<b>有「？」就點它！</b>', 'The family is digging for scorpions while you keep watch from up high. <b>Tap any “?”!</b>');
  }
  function escTalk() {
    if (esc.quiz) { const Q = QUIZ[esc.q]; if (esc.picked === Q.ok) return L(Q.why[Q.ok]); if (esc.wrong !== null) return L(Q.why[esc.wrong]); return esc.q === 0 ? T('史托菲四次都逃出去了！最後來答三題<b>平頭哥的祕密</b>。', 'Stoffel escaped four times! Finally, answer three <b>honey badger secrets</b>.') : T('下一題！', 'Next question!'); }
    if (esc.phase === 'out' && esc.done && esc.round === M.ROUNDS.length - 1) return T('🏅 你是<b>平頭哥專家</b>了！越獄四次、三題全對。想再玩可以從第 1 次越獄重來，或回去當狐獴哨兵拿三顆星。', '🏅 You are a <b>honey badger expert</b>! Four escapes and three right answers. Play the escapes again from the start, or go back and earn three stars as a meerkat sentinel.');
    if (esc.phase === 'out') return esc.round < M.ROUNDS.length - 1 ? T(`<b>逃出去了！</b>${L(ROUND_TEXT[roundNow().id].gone)}`, `<b>Escaped!</b> ${L(ROUND_TEXT[roundNow().id].gone)}`) : T('<b>泥巴球也能越獄！</b>管理員拿走什麼，史托菲就找別的東西。真的史托菲在南非的動物復育中心，讓管理員頭痛了好多年。', '<b>Even mud balls work!</b> Whatever the keepers took, Stoffel found something else. The real Stoffel lives at a wildlife rehabilitation centre in South Africa and gave his keepers headaches for years.');
    if (esc.noteT > 0 && ESC_NOTE[esc.note]) return L(ESC_NOTE[esc.note]) + (esc.note === 'short' && esc.short > 0 ? T(`（還差 ${esc.short} 格）`, ` (${esc.short} short)`) : '');
    if (esc.done && esc.round === M.ROUNDS.length - 1 && !esc.stack.length) return T('你已經是越獄專家了！想再玩可以選上面任何一次越獄。', 'You are an escape expert! Pick any escape above to play again.');
    return L(ROUND_TEXT[roundNow().id].ready);
  }
  function dexHtml() {
    const show = sg.showRec;
    return `<div class="dex"><h3>${T('狐獴和平頭哥紀錄卡', 'Meerkat & badger record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${sg.fresh === r.id ? ' fresh' : ''}${show === r.id ? ' on' : ''}" aria-pressed="${show === r.id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${show ? `<p class="fact">${REC[show].ico} ${records.includes(show) ? L(REC[show].text) : T(`還沒拿到。${L(REC[show].how)}就會得到這張卡。`, `Not yet. ${L(REC[show].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function starsHtml(n) { return `<span class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`; }
  function setSticky(on) { $('.lab')?.classList.toggle('free', !on); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    setSticky(tab === 'guard' ? sg.stage === 'play' : !esc.quiz && esc.phase !== 'out');
    const focus = document.activeElement?.id;
    if (tab === 'guard') {
      const lv = lvNow(), top = unlockedLevel(), st = sg.stage, r = sg.result;
      panel.innerHTML = `
        ${st === 'play' ? `<div class="calls" role="group" aria-label="${T('警報叫聲', 'Alarm calls')}" style="--n:${lv.calls.length}">
            ${lv.calls.map((c, i) => `<button type="button" class="call ${c}" id="call-${c}" data-call="${c}" ${sg.demo ? 'disabled' : ''}><span class="big">${CALL_TEXT[c].ico}</span><b>${L(CALL_TEXT[c].name)}</b><small>${L(CALL_TEXT[c].what)}</small><kbd>${i + 1}</kbd></button>`).join('')}
          </div>
          ${lv.hunger ? `<div class="swaps" role="group" aria-label="${T('換班', 'Swap the guard')}"><span>🔄 ${T('換班：', 'Swap:')}</span>${sg.fam.map((_, k) => `<button type="button" id="swap-${k}" data-swap="${k}" ${sg.demo ? 'disabled' : ''}><b>${k + 1}</b><i><em id="belly-${k}"></em></i></button>`).join('')}</div>` : ''}` : ''}
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">👀 ${T('開始站崗！', 'Start the watch!')}</button>${sg.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'play' ? `<p class="keys">${T('鍵盤：空白鍵看下一個「？」、1 2 3 發警報', 'Keyboard: Space to look at the next “?”, 1 2 3 to call')}</p>` : ''}
        ${st === 'win' || st === 'fail' ? `<div class="result ${st}"><div class="head"><span class="big">${st === 'win' ? '🌅' : FAIL_ICO[r.why] || '😵'}</span><h3>${st === 'win' ? T('過關！', 'Level cleared!') : T('還差一點', 'Not quite')}${st === 'win' ? starsHtml(r.stars) : ''}<small>${T(`食物 ${Math.floor(sg.s.food)}（目標 ${lv.goal}）・剩 ${sg.s.hearts} 顆心・亂叫 ${sg.s.falses} 次`, `Food ${Math.floor(sg.s.food)} (goal ${lv.goal}) · ${sg.s.hearts} hearts left · ${sg.s.falses} false alarms`)}</small></h3></div>
          ${st === 'win' ? `<p class="real">${T('★ 過關　★ 沒有被撲到　★ 沒有亂叫', '★ Clear　★ No attacks　★ No false alarms')}</p>` : ''}</div>` : ''}
        ${st === 'win' ? (sg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : sg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[sg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[sg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再站一次崗', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：平頭哥大挑戰 →', 'Next: the honey badger challenge →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再站一次崗', 'Play again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('知道了，再站一次崗', 'Got it, try again')}</button>${sg.fails >= 2 && !sg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared[i] ? 'got' : ''}" aria-pressed="${sg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${cleared[i] ? `<i>${'★'.repeat(cleared[i])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startLevel());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(sg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('escape'));
      panel.querySelectorAll('[data-call]').forEach((b) => { b.onclick = () => callAlarm(b.dataset.call); });
      panel.querySelectorAll('[data-swap]').forEach((b) => { b.onclick = () => doSwap(+b.dataset.swap); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      guardKey = ''; updatePanelState(true);
    } else {
      const r = roundNow(), top = escUnlocked(), Q = QUIZ[esc.q];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${escTalk()}</p></div>
        ${!esc.quiz && esc.phase === 'build' ? `<div class="items" role="group" aria-label="${T('拿東西疊到牆邊', 'Put things by the wall')}">
            ${esc.ground.map((g) => `<button type="button" data-item="${g.id}" id="item-${g.id}"><span class="big">${ITEM_ICO[g.name]}</span>${L(ITEM_TEXT[g.name])}<small>${T(`高 ${M.ITEMS[g.name].h}`, `h ${M.ITEMS[g.name].h}`)}${M.ITEMS[g.name].lean ? '' : T(`・寬 ${M.ITEMS[g.name].w}`, ` · w ${M.ITEMS[g.name].w}`)}</small></button>`).join('')}
            ${r.mud ? `<button type="button" id="mud" class="mudbtn" ${esc.mudLeft ? '' : 'disabled'}><span class="big">🟤</span>${T('搓泥巴球', 'Roll mud')}<small>${T(`還有 ${esc.mudLeft} 顆`, `${esc.mudLeft} left`)}</small></button>` : ''}
            ${r.gate ? `<button type="button" id="latch-low" class="latch ${esc.low ? 'done' : ''}" ${esc.low ? 'disabled' : ''}><span class="big">${esc.low ? '🔓' : '🔒'}</span>${T('下門閂', 'Low latch')}</button><button type="button" id="latch-high" class="latch ${esc.high ? 'done' : ''}" ${esc.high ? 'disabled' : ''}><span class="big">${esc.high ? '🔓' : '🔒'}</span>${T('上門閂', 'High bolt')}</button>` : ''}
          </div>
          <div class="stackrow"><span>${T('牆邊疊了', 'By the wall')}：<b>${esc.stack.length ? esc.stack.map((n) => L(ITEM_TEXT[n])).join(' + ') : T('（還沒有）', '(nothing yet)')}</b></span><button type="button" class="ghost" id="take" ${esc.stack.length ? '' : 'disabled'}>⤵️ ${T('拿下最上面', 'Take top off')}</button></div>
          <p class="keys">${T('在畫面上把東西拖到牆邊，或按上面的按鈕', 'Drag things to the wall on screen, or use the buttons above')}</p>` : ''}
        ${!esc.quiz && esc.phase === 'out' && esc.done && esc.round === M.ROUNDS.length - 1 ? `<button class="cta" id="replay" type="button">⟲ ${T('從第 1 次越獄再玩', 'Play the escapes again')}</button><button class="ghost wide" id="toguard" type="button">👀 ${T('回去當狐獴哨兵', 'Back to meerkat sentinel')}</button>` : ''}
        ${!esc.quiz && esc.phase === 'out' && !(esc.done && esc.round === M.ROUNDS.length - 1) ? `<button class="cta next" id="nextround" type="button">${esc.round < M.ROUNDS.length - 1 ? T(`下一次越獄：${L(ROUND_TEXT[M.ROUNDS[esc.round + 1].id].name)} →`, `Next escape: ${L(ROUND_TEXT[M.ROUNDS[esc.round + 1].id].name)} →`) : T('答三題平頭哥的祕密 →', 'Three honey badger questions →')}</button>` : ''}
        ${esc.quiz ? `<fieldset class="quiz"><legend><i>${esc.q + 1}</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-ans="${i}" class="${esc.picked === i ? (i === Q.ok ? 'right' : 'wrong') : esc.wrong !== null && i === esc.wrong ? 'wrong' : ''}" ${esc.picked === Q.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${esc.picked === Q.ok ? `<button class="cta next" id="nextq" type="button">${esc.q < QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${esc.done && !esc.quiz ? `<div class="badge"><span class="big">🏅</span><b>${T('平頭哥專家', 'Honey badger expert')}</b><span>${T('越獄四次、三題全對！', 'Four escapes, three right answers!')}</span></div>` : ''}
        <div class="levels four" role="group" aria-label="${T('越獄', 'Escapes')}">${M.ROUNDS.map((rr, i) => `<button type="button" data-round="${i}" class="${(escDone.rounds || 0) > i ? 'got' : ''}" aria-pressed="${esc.round === i && !esc.quiz}" ${i > top || esc.phase === 'climb' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : ROUND_TEXT[rr.id].ico}</span><span>${i + 1}. ${L(ROUND_TEXT[rr.id].name)}</span>${(escDone.rounds || 0) > i ? '<i>★</i>' : ''}</button>`).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${(escDone.rounds || 0) >= M.ROUNDS.length ? 'done' : ''}">${T('幫史托菲逃出去 4 次', 'Help Stoffel escape 4 times')}<em>${Math.min(escDone.rounds || 0, M.ROUNDS.length)} / ${M.ROUNDS.length}</em></li>
          <li class="${escDone.quiz ? 'done' : ''}">${T('答對平頭哥的三個祕密', 'Answer three honey badger secrets')}</li>
          <li class="bonus ${escDone.neat ? 'done' : ''}">${T('加分：疊石頭一次都沒滾下來', 'Bonus: stack the rocks with no roll-offs')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-item]').forEach((b) => { b.onclick = () => place(b.dataset.item); });
      panel.querySelectorAll('[data-round]').forEach((b) => { b.onclick = () => selectRound(+b.dataset.round); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      $('#mud')?.addEventListener('click', makeMud);
      $('#latch-low')?.addEventListener('click', () => tapLatch('low'));
      $('#latch-high')?.addEventListener('click', () => tapLatch('high'));
      $('#take')?.addEventListener('click', take);
      $('#nextround')?.addEventListener('click', nextRound);
      $('#nextq')?.addEventListener('click', nextQuestion);
      $('#replay')?.addEventListener('click', () => selectRound(0));
      $('#toguard')?.addEventListener('click', () => setTab('guard'));
      escKey = '';
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { sg.showRec = sg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  const FAIL_ICO = { late: '😱', open: '🦅', dig: '🦡', mobbig: '😬', snake: '🐍', hungry: '🍽️' };
  const ITEM_ICO = { log: '🪵', twig: '🌿', rock1: '🪨', rock2: '🪨', rock3: '🪨', rock4: '🪨', rake: '🧹', mud: '🟤' };
  let guardKey = '', escKey = '';
  function updatePanelState(force = false) {
    if (!$('#talk')) return;
    if (tab === 'escape') {
      const talk = escTalk(), key = `${talk}|${esc.phase}`;
      if (!force && key === escKey) return; escKey = key;
      if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
      canvas?.setAttribute('aria-label', T(`蜜獾史托菲的院子。牆高 ${wallH()}，牆邊疊了 ${esc.stack.length} 樣東西，高 ${Math.round(M.stackHeight(esc.stack).h)}。`, `Stoffel's yard. Wall ${wallH()} high; ${esc.stack.length} things stacked, ${Math.round(M.stackHeight(esc.stack).h)} high.`));
      return;
    }
    const s = sg.s, talk = guardTalk(), ph = M.famPhase(s);
    const red = new Set(s.threats.filter((t) => t.state === 'come' && t.seen && M.KINDS[t.kind].real && t.p >= M.WARN[t.kind]).map((t) => M.KINDS[t.kind].call));
    const key = `${talk}|${[...red].join()}|${s.fam.mode}|${ph}|${s.guard.on}|${s.bellies.map((b) => Math.round(b * 20)).join()}|${Math.round(s.guard.belly * 20)}|${sg.stage}`;
    if (!force && key === guardKey) return; guardKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    for (const c of M.CALLS) { const b = $(`#call-${c}`); if (!b) continue; b.classList.toggle('alert', red.has(c) && s.fam.mode !== c); b.classList.toggle('on', s.fam.mode === c); b.disabled = sg.demo || !s.guard.on; }
    s.bellies.forEach((v, k) => { const e = $(`#belly-${k}`); if (e) { e.style.width = `${Math.round(clamp(v, 0, 1) * 100)}%`; e.className = v > 0.7 ? 'full' : v < 0.3 ? 'low' : ''; } const b = $(`#swap-${k}`); if (b) { b.disabled = sg.demo || s.guard.swap > 0; b.classList.toggle('alert', !s.guard.on || s.guard.belly < M.HUNGRY + 0.05); } });
    canvas?.setAttribute('aria-label', T(`喀拉哈里沙漠，狐獴家族在找東西吃，你是站崗的哨兵。${s.hearts} 顆心、食物 ${Math.floor(s.food)}、有 ${s.threats.filter((t) => t.state === 'come').length} 個東西靠近。`, `Kalahari desert: the meerkat family is foraging and you are the sentinel. ${s.hearts} hearts, food ${Math.floor(s.food)}, ${s.threats.filter((t) => t.state === 'come').length} things approaching.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (sg.stage === 'play') resetLevel();
    tab = next; stopRoar(); $('#float').replaceChildren(); floats.clear(); parts.length = 0; sg.fresh = null;
    if (tab === 'escape' && esc.phase === 'climb') resetRound();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    setSticky(tab === 'escape' ? !esc.quiz : sg.stage === 'play');
    renderPanel();
    if (mobile()) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', 'Experiment game')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 EP.218・EP.202 · ${T('沙漠特種部隊', 'Desert special forces')}</p>
          <h1>${T('狐獴<em>哨兵</em>', 'Meerkat <em>on guard</em>')}</h1>
          <p class="sub">${T('狐獴家族低頭挖蠍子時，總有一隻站得高高的幫大家看著。天上來的、地上來的、草裡的，警報叫聲都不一樣！', 'While the meerkat family digs for scorpions, one always stands up high to keep watch. Danger from the sky, from the ground and in the grass each gets a different alarm call!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="guard" aria-selected="${tab === 'guard'}"><span class="n">1</span><span class="t">👀 ${T('狐獴哨兵', 'Meerkat sentinel')}<small>${T('看清楚、叫對警報', 'Look, then call right')}</small></span></button>
          <button type="button" role="tab" data-tab="escape" aria-selected="${tab === 'escape'}"><span class="n">2</span><span class="t">🦡 ${T('平頭哥大挑戰', 'Honey badger escape')}<small>${T('幫史托菲越獄', 'Help Stoffel break out')}</small></span></button>
        </div>
        <div class="lab free">
          <section class="stage" aria-label="${T('喀拉哈里沙漠', 'Kalahari desert')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('狐獴和平頭哥的三個祕密', 'Three secrets of meerkats and honey badgers')}</h2>
          <div class="steps">
            <article><div class="ico">🔊</div><h3>${T('天上地上不一樣的警報', 'Different alarms for sky and ground')}</h3><p>${T('科學家錄下狐獴的警報叫聲再放給牠們聽，發現狐獴對天上的猛禽、地上的掠食者和蛇，叫聲都不一樣，聽到的家族反應也不一樣：天上來的趕快躲，地上來的先集合看清楚，看到蛇就一起去圍攻。', 'Scientists recorded meerkat alarm calls and played them back, and found different calls for birds of prey, ground predators and snakes, with different reactions: hide fast from the sky, gather and look first for the ground, and gang up on a snake.')}</p></article>
            <article><div class="ico">😎</div><h3>${T('沙漠生存裝備', 'Desert survival gear')}</h3><p>${T('眼睛周圍的黑色斑塊能減少刺眼的陽光，像自帶太陽眼鏡；小小的耳朵挖洞時能關起來擋沙，眼睛還有一層透明的膜保護。狐獴對蠍毒有一點抵抗力，但牠們還是會先把毒刺咬掉。', 'The dark patches round the eyes cut the sun’s glare like built-in sunglasses; the small ears close against sand while digging, and a clear membrane protects the eyes. Meerkats resist scorpion venom a little, but still bite the sting off first.')}</p></article>
            <article><div class="ico">🦡</div><h3>${T('平頭哥為什麼不好惹', 'Why nobody messes with a honey badger')}</h3><p>${T('蜜獾的皮又厚又鬆，被咬住脖子也能轉身反咬；身上被蛇毒攻擊的地方有點不一樣，對一部分眼鏡蛇毒有抵抗力。背上白白的一片是「警戒色」，像在說：別惹我！', 'A honey badger’s skin is thick and loose, so it can twist round and bite back even when held by the neck, and the spot cobra venom attacks is slightly different, giving partial resistance. The white stripe on its back is warning colouration that says: leave me alone!')}</p></article>
          </div>
          <p class="more">${T('狐獴還是很會教的老師：2006 年劍橋大學的科學家發現，大狐獴會先給小狐獴死掉的蠍子，再給拔掉毒刺的，最後才給活的，一步一步教。2026 年的研究還發現，狐獴早上曬太陽時輕輕的叫聲，可能像用聲音幫彼此「理毛」，維持感情。狐獴是群居的野生動物，不適合養在家裡。', 'Meerkats are good teachers too: in 2006 Cambridge scientists found that adults give pups dead scorpions first, then ones with the sting removed, and finally live ones, step by step. A 2026 study suggests the soft calls meerkats make while sunbathing in the morning may work like “grooming with sound” to keep friendships. Meerkats are social wild animals and do not make good pets.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》莽原島的兩集：狐獴的沙漠生存黑科技和女王傳奇，還有「平頭哥」蜜獾的無畏傳奇。', 'This experiment game goes with two Savanna Island episodes of Science Good Listen: the meerkat’s desert survival tech and the legend of its queen, and the fearless honey badger.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的莽原島聽故事', 'Listen on Savanna Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/202/">EP.202｜${T('為什麼你絕對不想惹「平頭哥」？', 'Why you never mess with a honey badger')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); guardKey = ''; escKey = '';
    canvas.style.touchAction = 'manipulation';
    setSticky(tab === 'guard' ? sg.stage === 'play' : !esc.quiz);
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
      ac();
      if (tab === 'guard') guardTap(x, y);
      else escDown(x, y, e);
    };
    canvas.onpointermove = (e) => { if (!esc.drag) return; const r = canvas.getBoundingClientRect(); esc.drag.x = wx(e.clientX - r.left); esc.drag.y = wy(e.clientY - r.top); };
    canvas.onpointerup = canvas.onpointercancel = (e) => { if (esc.drag) escUp(e); };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  function guardTap(x, y) {
    if (sg.stage === 'ready') { startLevel(); return; }
    if (sg.stage !== 'play' || sg.demo) return;
    const s = sg.s;
    // 換班：點家族成員
    if (lvNow().hunger) { for (let k = 0; k < sg.fam.length; k++) { const m = sg.fam[k]; if (m.v > 0.5 && Math.hypot(m.x - x, m.y - 28 - y) < Math.max(32, 24 / cam.s)) { doSwap(k); return; } } }
    let best = null, bd = Math.max(48, 30 / cam.s);
    for (const th of s.threats) { if (th.state !== 'come' || th.seen) continue; if (M.inGlare(s, th)) { if (Math.hypot(x - M.SUN.x, y - M.SUN.y) < M.SUN.r) { best = th; break; } continue; } const v = vis.get(th.id) || M.pos(th), q = markerPos(th); const yy = M.KINDS[th.kind].path === 'sky' ? v.y : v.y - 20; const d = Math.min(Math.hypot(v.x - x, yy - y), Math.hypot(q.x - x, q.y - y)); if (d < bd) { bd = d; best = th; } }
    if (best) { lookAt(best.id); return; }
    sg.gaze = { x, y, t: 0.5 };
    if (lvNow().glare && Math.hypot(x - M.SUN.x, y - M.SUN.y) < M.SUN.r) note('glare', 2.4);
    else if (!s.guard.on) note('leave', 2);
  }
  function escHit(x, y) {
    for (let i = esc.ground.length - 1; i >= 0; i--) { const g = esc.ground[i], it = M.ITEMS[g.name]; const w = it.lean ? it.h : it.w, h = it.lean ? 24 : it.h; if (Math.abs(x - g.x) < w / 2 + 10 && y > GROUND - h - 14 && y < GROUND + 20) return g; }
    return null;
  }
  function escDown(x, y, e) {
    if (esc.quiz || esc.phase !== 'build') return;
    const r = roundNow();
    if (r.mud && Math.hypot((x - PUDDLE.x) / 60, (y - GROUND) / 30) < 1 && esc.mudLeft > 0) { makeMud(); return; }
    if (r.gate && Math.abs(x - (WALL_X - 7)) < 26) { if (Math.abs(y - (GROUND - 40)) < 24) { tapLatch('low'); return; } if (Math.abs(y - (GROUND - M.GATE_BOLT)) < 24) { tapLatch('high'); return; } }
    const g = escHit(x, y);
    if (g) { esc.drag = { id: g.id, name: g.name, x, y: y - 20, ox: g.x }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } pop(640, 0.05); return; }
    // 點疊好的最上面：拿下來
    if (esc.stack.length && Math.abs(x - STACK_X) < 60 && y > GROUND - M.stackHeight(esc.stack).h - 30 && y < GROUND) take();
  }
  function escUp() {
    const d = esc.drag; esc.drag = null;
    if (!d) return;
    if (d.x > STACK_X - 90 && d.x < WALL_X + 10) place(d.id);
    else { const g = esc.ground.find((q) => q.id === d.id); if (g) g.x = clamp(d.x, -330, STACK_X - 100); pop(420, 0.05); }
  }
  // 鍵盤：空白鍵看下一個「？」、1 2 3 發警報
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || tab !== 'guard') return;
    const t = e.target;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], input')) return;
    const onBtn = t.tagName === 'BUTTON';
    if (sg.stage === 'ready' && !onBtn && (e.key === ' ' || e.key === 'Enter')) { startLevel(); e.preventDefault(); return; }
    if (sg.stage !== 'play' || sg.demo) return;
    if (/^[1-3]$/.test(e.key)) { const c = lvNow().calls[+e.key - 1]; if (c) callAlarm(c); e.preventDefault(); }
    else if ((e.key === ' ' || e.key === 'l' || e.key === 'L') && !onBtn) { lookNext(); e.preventDefault(); }
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0) * sg.speed; last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'guard') { stepGuard(dt); drawGuard(); } else { stepEscape(dt); updatePanelState(); drawEscape(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  sg.lv = unlockedLevel(); resetLevel();
  resetRound(esc.round);
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__sentinel = { sg, esc, M, startLevel, retry, demo, selectLevel, setTab, lookAt, lookNext, callAlarm, doSwap, place, take, makeMud, tapLatch, nextRound, selectRound, answer, nextQuestion, QUIZ,
    play(i) { if (i !== undefined) sg.lv = i; resetLevel(); sg.auto = true; startLevel(); },
    set speed(v) { sg.speed = v; }, get speed() { return sg.speed; },
    get records() { return records; }, get cleared() { return cleared; }, get escDone() { return escDone; }, get cam() { return cam; }, get tab() { return tab; } };
})();
