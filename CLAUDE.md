# 科學好好聽互動實驗室（lab.kidsci.app）給 Claude 的工作說明

靜態網站（GitHub Pages，`main` 分支就是正式網站）。一個資料夾一個實驗：`<代號>/index.html`。
回覆使用者一律用**繁體中文**。不要主動開 PR；直接推 `main`。commit 訊息結尾照當次系統提示加 `Co-Authored-By` 和 `Claude-Session`。
姊妹網站「宇宙島」在 `tarotw/universe.kidsci.app`（play.kidsci.app），它的 `data/labs.json` 決定哪一集連到哪個實驗。

## 名稱：「實驗遊戲」（使用者 2026-11-29 決定）
- 新版的實驗一律叫「**實驗遊戲**」（英文 Experiment game），用「遊戲」吸引小朋友：頁面標題、上方的「🎮 實驗遊戲」標籤、頁尾、分享圖的主題標籤都用這個詞。不要再寫「互動實驗室」「互動實驗」。
- 實驗室首頁叫「科學好好聽 實驗遊戲」，最上面的「🎮 實驗遊戲」區只放新版遊戲（`tools/hub_featured.py`）。
- **還沒重做的舊實驗先不改字眼**，等重做時一起改。重做或新增時用 `register.py`／`sync.py`，它們會在宇宙島 `labs.json` 標 `"game": true`，宇宙島才會顯示成「🎮 實驗遊戲」（橘色按鈕、單集頁的遊戲卡）。
- 範本（barnacle、spotid）已經改好，照著做就會是新字眼。

## 遊戲感要強（使用者 2026-11-29 要求；範本是「筷子夾火箭」chopsticks）
每一個新做或重做的實驗遊戲都要照這個標準，做完要自己對照檢查：
1. **第一個分頁就是遊戲**：小朋友直接用手控制東西（按住、拖、點、抓時機），畫面馬上動；不是調滑桿、看數字、看動畫。
2. **有目標，也會輸**：講得清楚的過關條件（夾住火箭、撐過三次風暴），還有好笑又看得懂的失敗（撞壞、太早、燃料不夠、被吃掉）。失敗時隊長說「為什麼」和「怎麼改」，一個按鈕馬上重來。
3. **關卡由簡到難**：3–5 關，每關多一個新難度（側風、時間限制、障礙），最後一關是真實事件；過關才解鎖下一關，進度存起來。
4. **科學就是遊戲規則**：要贏就得用到原理（點火太早燃料不夠、S 波過不了液體），贏了就懂了；不要把知識寫成一大段字。
5. **先玩再讀**：開始畫面字很少、一個大按鈕；有「看隊長示範一次」；操作提示畫在畫面上（例如橘色點火線）。
6. **爽快的回饋**：音效、震動、彩帶、慢動作、閃光、計時或分數；成功和失敗都要有「戲」。
7. **想再玩**：星星評分或最佳紀錄、收集卡（真實事件的紀錄卡）、失敗也能拿到卡。
8. 第二個分頁可以比較安靜（比一比、答答看、探索），但也要有任務和完成的回饋。
不夠遊戲感的現有實驗和修正批次記在 `PLAN.md` 的「遊戲感檢查」。

## 交接（2026-12-19 從雲端換到本地端）
- 完整流程、目前進度、待辦和踩過的坑在 `docs/handoff/HANDOFF.md`；子代理說明書範本在同一個資料夾。

## 改版計劃
使用者會分批叫我做實驗（「做第 N 批」「做 R2」「例行」「做即將上架」），批次和進度都在 `PLAN.md`。一次只做一批，做完在 PLAN.md 打勾。

## 每一頁都要有分享圖（OG Image）——使用者明確要求過，不能漏
- **新增或重做任何頁面，一定要有自己的 `og.jpg`（1200×630）**，`index.html` 要有 `og:image`、`og:image:width/height/type/alt`、`twitter:card=summary_large_image`、`twitter:image`。
  只放小標誌 `logo.png` **不算**有分享圖。
- 做法：專案根目錄開 `python3 -m http.server 8100`，再跑 `node tools/og/make_og.mjs <資料夾…>`（首頁用 `.`）。
  它會打開實驗、拍主畫面、用 `tools/og/card.html` 疊上標誌／標題／問題，存成 `<資料夾>/og.jpg`，並把 meta 標籤改好。
  `--missing` 會自動找出還沒有分享圖的頁面；改了版型之後用 `--all` 全部重做。
  標題和問題取自 `catalog/data.js`，所以**先把實驗登記進目錄再做圖**；不在目錄的頁面在 `make_og.mjs` 的 `EXTRA` 補文字。
  想讓畫面好看（先按開始、切到某個分頁）就在 `PREP` 加這個實驗的準備動作。
- 雲端環境：`ln -s /opt/node-tools/node_modules tools/og/node_modules` 才 import 得到 playwright；連不到 jsDelivr 時（太陽系探索要 three.js），
  先 `npm install three@0.170.0` 到暫存資料夾，再用 `CDN_MIRROR=<那個資料夾>` 執行。
- 做完用 `--missing` 再跑一次確認沒有漏（應該印出用法、沒有待辦），並實際打開幾張圖看有沒有空白或被裁掉。
- 提醒使用者：Facebook／LINE 會快取舊的分享圖，已經分享過的網址要到 Facebook「分享偵錯工具」重新抓取才會換。

## 新增一個實驗要做的事
1. `<代號>/`：`config.js`（`window.CONFIG`：id、path、topic、icon、中英 title／question／description、keywords、sources、podcast、formula、limit）、
   模型（純函式，可用 node 測）、樣式、主程式、`logo.png`、`captain.png`。可以參考 `barnacle/`、`filter/`（其他新版：gasrise、plates、seisloc、magshield、atmos、earthcore、beaver、dinotrack、spotid、moonface、sunmaze、hotplanet、marsrover、ringrace、penplanet、cometchase、angler、sawfish、seasnake、chopsticks、minimoon、starlight、kingcrab、apollo、titanoboa、orbitlife、dinotime）。
2. `python3 tools/mkindex.py <代號> <css／js 檔…>` 產生 `index.html`；之後只改 css／js 就跑 `python3 tools/stamp.py <代號>` 更新 `?v=`（sha256 前 12 碼）。
3. 登記：**全新的實驗**用 `python3 tools/register.py <代號> <集數代碼…>`，**重做既有的實驗**用 `python3 tools/sync.py <代號> <舊標題…>`，兩個都會一次改好首頁、目錄和宇宙島的 `labs.json`。它們做的事是：首頁 `index.html` 加卡片（同主題那一區，並把頁面上「N 個實驗」的數字都加一）、`catalog/data.js` 加一筆、
   `catalog/index.html` 的 JSON-LD 加一筆並更新 `data.js?v=`。最後會自動跑 `tools/build_sitemap.py` 重建根目錄的 `sitemap.xml`（首頁、目錄、每個實驗）和 `robots.txt`；手動加或刪資料夾時自己跑一次。
   它們（還有 `mkindex.py`）也會跑 `tools/seo_about.py`：在每個實驗頁最下面寫靜態的「關於這個實驗遊戲」（問題、說明、連到宇宙島單集頁 `play.kidsci.app/ep/<代碼>/`、同主題 6 個實驗、首頁／目錄／宇宙島連結），讓搜尋引擎不用跑 JavaScript 也看得懂、找得到別的實驗。手動改了宇宙島 `labs.json` 或改了 config.js 的標題／問題，就重跑 `python3 tools/seo_about.py`。
   每一頁也會由 `tools/share_inject.py` 加上根目錄的 `share.js`（「🔗 分享」按鈕：放在 `.topbar` 語言切換左邊，沒有工具列就在右下角；在宇宙島框架裡不顯示），新增資料夾後自動處理。
4. **做分享圖**（上面那一節）。新版（像小遊戲的）實驗要放進首頁的「精選實驗」：在 `tools/hub_featured.py` 的 `FEATURED` 加一行，再跑 `python3 tools/hub_featured.py`。
5. 用瀏覽器實際玩一輪（桌機和手機寬度、中英文、沒有 console 錯誤）再提交。**一定要用滑鼠／手指真的按按鈕玩過第 1 關、按「下一關」進到第 2 關，車子／角色真的會動**；只用 `play(i)` 自動玩不算（2026-12-06 自駕車大腦就是這樣漏掉：按過 ◀ 再過關，動畫整個停住，夜晚那關開不動，使用者發現的）。
   再跑 `NODE_PATH=/opt/node-tools/node_modules node tools/playcheck.cjs <代號…>`（伺服器 8100）：自動玩第 1、2 關時一直把焦點放在按鈕上，抓這類錯誤，要全部 ok。
   動畫迴圈 `frame()` 要在**一開始**就 `requestAnimationFrame(frame)`，這樣某一格出錯也不會讓整個遊戲停住。
6. 到宇宙島的 `data/labs.json` 加上 `{id, slug, title, question, topic, url, episodes}`，照那邊的 CLAUDE.md 重建、推送、看 Actions。
7. 推完看 GitHub Pages 的部署（`pages build and deployment`）有沒有成功。

## 搜尋引擎與 AI 搜尋（SEO／GEO，2026-12-02）
- `tools/seo_about.py`：每個實驗頁最下面的「關於這個實驗遊戲」＋「給大人」（config.js 的 limit）＋「資料來源」，並把 head 的 LearningResource JSON-LD 補上 @id、出版者、`isBasedOn`（宇宙島單集頁 `#episode`）。mkindex／register／sync 會自動跑。
- `llms.txt`：給 AI 搜尋看的網站說明，`tools/build_llms.py` 產生，`build_sitemap.py` 會自動呼叫。
- IndexNow：根目錄的 `<32 位十六進位>.txt` 是金鑰（不要刪、不要改名）；推到 main 後 `.github/workflows/indexnow.yml` 會把改到的頁面送給 Bing（ChatGPT 搜尋、Copilot 用 Bing 的索引）。整份重送：Actions → 通知 Bing… → Run workflow 勾 all。

## 🔒 訂閱者專屬的實驗遊戲（使用者 2026-12-18 要求）
- 有些實驗遊戲要密碼才能玩（Podcast 訂閱者的福利），密碼由科學隊長在那一集節目裡唸出來，**每個遊戲各自一組**。目前 10 個：chopsticks、shrimp、orcawave、foxjump、musclepull、rexhunt、glide、roadrunner、crop、fireworks（2026-12-19 Kyle 換鎖）（都只連到 VIP 集數；連到免費集數的遊戲不要上鎖，免費聽眾會被擋）。
- 根目錄 `vip.js`：上鎖的頁面顯示密碼門（遊戲在後面模糊看得到，其他東西 `inert`），首頁、目錄的卡片自動加「🔒 訂閱者專屬」。只存 sha256（`kidsci-vip|代號|密碼`），解鎖記在 localStorage `kidsci-vip`，換密碼就重新上鎖。沒有後端，懂技術的人繞得過，使用者知道。
- **一律用 `python3 tools/vip_lock.py`**：`set <代號> <密碼>` 加鎖／換密碼、`remove <代號>` 解除、`list` 列出、不帶參數＝重新整理（標題、集數、`<script>`、宇宙島 `labs.json` 的 `"vip": true`）。**明碼不要寫進 repo、commit 訊息或任何檔案**，只在對話裡告訴使用者。mkindex／register／sync 會自動跑它。改完要到宇宙島重建、推送。
- `playcheck.cjs`、`og/make_og.mjs` 會先替所有上鎖的遊戲解鎖再玩、再拍；自己寫的瀏覽器檢查也要這樣（`localStorage.kidsci-vip` 設成 `{代號: 雜湊}`，雜湊在 `vip.js` 的 LOCKS）。

## 注意
- 資料來源連結要確認真的存在、內容相符；簡化的地方寫在「給大人」區塊。
- `deployment/` 是舊的批次發佈紀錄，不要改。大量批次重新發佈可能蓋掉手工重做的實驗（gasrise、plates、seisloc、barnacle、filter、magshield、atmos、earthcore、beaver、dinotrack、spotid、moonface、sunmaze、hotplanet、marsrover、ringrace、penplanet、cometchase、angler、sawfish、seasnake、chopsticks、minimoon、starlight、kingcrab、apollo、titanoboa、orbitlife、dinotime，以及 PLAN.md 裡打勾的每一批和 R 批），動手前先確認。
