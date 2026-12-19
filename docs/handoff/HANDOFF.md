# 交接文件：宇宙島＋實驗遊戲（2026-12-19，從雲端工作階段換到本地端）

這份給「接手的人或本地端的 Claude Code」看。先讀這份，再讀兩個專案的 `CLAUDE.md`（規則以 CLAUDE.md 為準，這裡講的是**怎麼做**和**做到哪**）。

---

## 1. 兩個專案

| | 宇宙島（play.kidsci.app） | 實驗遊戲（lab.kidsci.app） |
|---|---|---|
| GitHub | `tarotw/play.kidsci.app` | `tarotw/lab.kidsci.app` |
| 正式網站 | `main` 分支（GitHub Pages） | `main` 分支（GitHub Pages） |
| 規則 | 根目錄 `CLAUDE.md` | 根目錄 `CLAUDE.md`、計劃與進度 `PLAN.md` |
| Actions | `status.yml`（每天台灣 07:43 抓新集數）、`functional.yml`（功能回歸，約 10 分鐘）、`indexnow.yml`、pages | `indexnow.yml`、pages |

- **本地端直接在 `main` 上做、推 `main`**，兩個專案都一樣。雲端用的 `claude/affectionate-turing-p1vut5` 分支是雲端環境規定的，本地不用（已全部併進 main，可以不理它）。
- commit 訊息結尾加 `Co-Authored-By`（和雲端時一樣，本地 Claude Code 會自己加）。
- **兩個專案要放在同一層資料夾**，而且要有 `universe.kidsci.app` 這個名字：實驗遊戲的 `register.py`／`sync.py`／`merge.py`／`vip_lock.py` 會去改 `../universe.kidsci.app/data/labs.json`（宇宙島以前的名字）。

```bash
mkdir -p ~/kidsci && cd ~/kidsci && git clone https://github.com/tarotw/play.kidsci.app && git clone https://github.com/tarotw/lab.kidsci.app && ln -s play.kidsci.app universe.kidsci.app
```

## 2. 本地環境要準備的

```bash
python3 -m pip install pillow
```

```bash
cd lab.kidsci.app/tools/og && npm init -y && npm install playwright && npx playwright install chromium
```

- 雲端是用 `/opt/node-tools/node_modules` 的捷徑；本地照上面裝在 `tools/og/node_modules`（已在 `.gitignore`）。
- `tools/playcheck.cjs` 也要 playwright：在專案根目錄跑時加 `NODE_PATH=tools/og/node_modules`。
- 宇宙島的 `tools/build_episode_icons.mjs`、`node --test` 只要 Node；隊長語音要能連 `speech.platform.bing.com`，動畫要能連 YouTube（本地一般都可以）。
- 本地端**可以真的打開資料來源網頁**（雲端打不開，R5–R9 的來源只用搜尋結果比對過，見第 6 節）。
- 測 3D 島要 WebGL：本地瀏覽器直接開就好；headless 要加 `--use-angle=swiftshader --enable-unsafe-swiftshader`。

## 3. 每日新集數（宇宙島）

照宇宙島 `CLAUDE.md`「集數有更新」1～7 步做。重點：

1. `git pull origin main`（Action 已經把新集數抓進 `data/catalog.json`）。
2. `python3 tools/new_episodes.py` 列出待辦（結束碼 1＝有待辦）。
3. `data/placements.json` 決定住哪座島；`data/episode-icon-review.json` 加圖示（讀完整簡介，選那一集真正的主角）；`node tools/build_episode_icons.mjs`。
4. 重建並檢查：

```bash
python3 tools/build_catalog.py && python3 tools/cache_episode_artwork.py && python3 tools/build_notifications.py && python3 tools/build_seo.py
```

```bash
python3 tools/new_episodes.py; node --test tests/*.test.mjs; python3 -m unittest discover -s tests -p 'test_*.py'
```

5. `git pull --rebase origin main` 再推；推完看**所有** Actions 最新一次是否成功（`gh run list --repo tarotw/play.kidsci.app --limit 8`）。偶爾外部來源 502 失敗，重跑失敗的工作就好（`gh run rerun <id> --failed`）。
6. 目前的狀態：`new_episodes.py` 會列 **hs12（好奇號太陽系第 12 集）沒有 Apple 連結**，這是正常的，等 Apple 上架後把 `source` 換成 Apple 網址。

## 4. 實驗遊戲：R 批（重做舊實驗）的完整做法

使用者說「做 R10」時。一批 4 集，照 `PLAN.md` 附錄的順序。

### 4-1 準備
1. **集數大綱**：集數協作台（`PLAN.md` 第 14 行的網址，ArtifactData collection `catalog`，分成 `catalog/p0`～`p2`，每筆 `eps[id, title, summary, outline, series, young]`）。本地 Claude Code 有連 claude.ai 的 artifacts 工具就用 `db_get` 讀；沒有的話用宇宙島 `data/catalog.json` 的 `intro`，並請使用者貼大綱。每集寫成暫存資料夾的 `ep-<代碼>.md`（標題、系列、摘要、大綱）。
2. 在 `PLAN.md` 附錄找這一批的舊實驗：哪個資料夾**留下**（網址不變、保留 config 的 `id`），哪些**合併**進來。
3. 子代理說明書：複製本資料夾的 `BRIEF.md`（共用）＋`BRIEF-R.md`（重做補充），把 `<lab 專案路徑>`、`<暫存資料夾>`、範本資料夾、這一集、代號、port 填好。

### 4-2 製作（4 個子代理平行）
- 每集一個 general-purpose 子代理，背景執行，各用自己的 port（雲端用過 8111～8144），說明書寫清楚：**不要 commit、不要跑 register/sync/merge/make_og/hub_featured/build_sitemap、只能動自己的資料夾**。
- 收到回報後自己看截圖（桌機＋手機），有問題請它修或自己修。

### 4-3 整合（我自己做，順序很重要）

```bash
python3 -m http.server 8100
```

（另開一個終端機，專案根目錄）

1. 舊標題：`git show HEAD:<代號>/config.js`（在子代理改之前的版本），拿舊的中英標題和問題。
2. 登記（重做）：

```bash
python3 tools/sync.py <代號> "<舊中文標題>" "<舊英文標題>" "<舊中文問題>" "<舊英文問題>"
```

3. 合併的舊資料夾改成轉址頁：

```bash
python3 tools/merge.py <留下的代號> <舊代號1> <舊代號2>
```

4. 分享圖：在 `tools/og/make_og.mjs` 的 `PREP` 加這個遊戲的準備動作（例如 `window.__claw.play(4)` 等 12 秒，照子代理建議），再：

```bash
node tools/og/make_og.mjs <代號1> <代號2> <代號3> <代號4>
```

```bash
node tools/og/make_og.mjs --missing
```

（`--missing` 印出用法＝沒有漏）。把 4 張 og.jpg 拼成 2×2 自己看一遍：字有沒有疊、有沒有空白、英文標題有沒有怪空格。
5. 首頁精選：`tools/hub_featured.py` 的 `FEATURED` 加 4 個代號，跑 `python3 tools/hub_featured.py`。
6. 真的玩：

```bash
NODE_PATH=tools/og/node_modules node tools/playcheck.cjs <代號1> <代號2> <代號3> <代號4>
```

全部要 `ok`；另外自己用滑鼠玩第 1 關→按「下一關」→第 2 關會動。
7. `PLAN.md`：在上一個 R 行後面加 `- [x] **R10 …**（日期 完成：…）`，跟大綱有出入的寫進「待使用者確認」（放在 `## 附錄` 前面）。
8. commit、推 `main`，看 pages 部署成功。
9. 到宇宙島：`labs.json` 已被 sync 改好，照第 3 節第 4 步重建、測試、推 `main`、看 Actions。
10. 回報使用者：4 個網址、兩個玩法、合併了哪些舊實驗、跟節目大綱有出入的地方（請他到 Firstory 確認）、提醒 Facebook 分享偵錯工具。

### 4-4 踩過的坑（一定要看）
- **浮動字疊在一起**（R7 蝙蝠）：大字還在時小字不要出來；浮動字會往上飄，只檢查起點不夠。已寫進 `BRIEF.md`。
- **英文標題的彎引號 `’`** 在分享圖上會變成「penguin’ s」：config.js 的英文標題用直的 `'`。**不要對 js 檔整個 sed 換引號**（會把單引號字串弄壞，R8 企鵝就是這樣），只改 config.js 和首頁／目錄裡的那一串。
- **`sync.py` 的檢查**：新標題包含舊標題時以前會誤判（R5 指猴），已修好。
- **一定要真的按按鈕玩**：`play(i)` 自動過關不算（2026-12-06 自駕車大腦：按過 ◀ 後 `false?.focus()` 出錯，動畫停住）。`frame()` 一開始就 `requestAnimationFrame(frame)`。
- 子代理有時會讓本機伺服器停掉：連不到就重開 8100。
- 大量批次重新發佈可能蓋掉手工重做的實驗，`deployment/` 不要動。

## 5. 目前進度（2026-12-19）

- **實驗遊戲**：新實驗第 1～13 批完成（第 14 批飛行基地島：先問使用者要不要做）；R1～R9 完成；首頁「🎮 實驗遊戲」共 124 個。
- 最近幾批（都已上線、Actions 全綠）：
  - R5 雨林島：toucan、seedride、tapwood、tadpool
  - R6 雨林島：slothday、crop、antfarm、pipaback
  - R7 雨林島＋天空冰原島：wingcol、birdtime、batecho、kiwitip
  - R8 天空冰原島：glide、pengheat、snowpaw、ensolab
  - R9 天空冰原島＋莽原島：claw、headpres、footpad、stridel
- **下一批 R10**（使用者說「先不用」，等他說）：莽原島 247 mound、253 flyland，接著沙漠島 207 leafmeal、208 hopbank＋tailfoot、210 wombcube、235 hareear＋camday、236 pitheat＋waterbal（以 `PLAN.md` 附錄為準）。
- 之後：行星島、力與能量島、淡水濕地島…；43 個舊實驗的集數還沒上架，等排進集數協作台 `plan` 再用「做即將上架」。
- **宇宙島**：每日更新做到 12-18；只剩 hs12 等 Apple。

## 6. 等使用者處理／確認的事

- **EP.205 蝙蝠**：宇宙島簡介寫「腳趾會發光」，研究是翅膀、尾巴的膜和後腳 → 到 Firstory 改。
- `PLAN.md`「待使用者確認」整份清單（每集跟查到的資料有出入的地方）。
- **R5～R9 的資料來源**只用搜尋結果比對（雲端打不開原始頁面）。本地可以逐一打開 `<代號>/config.js` 的 `sources` 確認網址存在、內容相符。
- hs12 等 Apple 上架；EP.128 標題錯字（之前問過，還沒回覆）；hyenaclan、musclepull 的密碼要在哪一集唸。
- 已分享過的網址，到 Facebook 分享偵錯工具重新抓取才會換新的分享圖。

## 7. 訂閱者專屬（VIP）實驗遊戲

- 10 個上鎖：chopsticks、shrimp、dungnav、orcawave、hyenaclan、foxjump、gararmor、hoverbird、musclepull、heartpath（`python3 tools/vip_lock.py list` 看對應集數）。
- **密碼只有使用者知道，不在這份文件、不在 repo、不在 commit 訊息**；repo 裡只有雜湊。換密碼：`python3 tools/vip_lock.py set <代號> <密碼>`（在終端機自己打，不要寫進任何檔案），改完到宇宙島重建、推送。

## 8. 雲端排程要處理

claude.ai 上的排程「**宇宙島網頁每日新集數**」（每天台灣 07:49 叫原本的雲端工作階段做每日更新）**已在 2026-12-19 暫停**（沒有刪，要恢復到 claude.ai 的排程頁打開）。
之後在本地說「集數有更新」就好；想要自動，可以用本地 Claude Code 的 `/loop` 或桌面版的排程每天跑（GitHub Action `status.yml` 本來就每天抓新集數，Claude 只負責放島、選圖示、檢查）。

另外兩個「Morning brief」「Heartbeat」是別的例行工作，跟這兩個網站無關。
