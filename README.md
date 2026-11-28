# lab.kidsci.app

科學好好聽 interactive labs, served by GitHub Pages at https://lab.kidsci.app

- `/` — lab hub
- `/solar-system/` — 太陽系探索室
- `/taipei-101/` — 台北 101 風雨實驗室
- `/tesla-roaster/` — Roadster 超跑動力實驗室

Add a new lab as `<slug>/index.html` and link it from `index.html`.

`lab/` keeps a copy of the same pages from the old `kidsci.app/lab/` layout, so existing links under `/lab/` keep working.

## 工具
- `tools/mkindex.py`、`tools/stamp.py`：依 `config.js` 產生實驗的 `index.html`、更新 `?v=`。
- `tools/og/make_og.mjs`：替每一頁做 1200×630 的分享圖 `og.jpg` 並改好 meta 標籤（每一頁都要有，說明在 `CLAUDE.md`）。
