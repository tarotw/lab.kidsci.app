"""產生 llms.txt：給 ChatGPT、Perplexity、Claude、Gemini 這類 AI 搜尋看的網站說明（https://llmstxt.org 格式）。

內容：這個網站是什麼、給誰、每個實驗遊戲一行（標題、連結、問題、搭配的單集），依主題分組。
資料取自宇宙島的 labs.json／catalog.json 和各實驗的 config.js（和 seo_about.py 用同一套）。
build_sitemap.py 會自動呼叫它；手動：python3 tools/build_llms.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from seo_about import PLAY, SITE, TOPICS, ROOT, clean, config, play_data, zh  # noqa: E402

ORDER = ["space", "earth", "physics", "animal", "biology", "digital", "math"]


def main():
    labs = [l for l in play_data("labs.json") if (ROOT / l["slug"] / "index.html").exists()]
    titles = {x["code"]: x["title"] for x in play_data("catalog.json")["episodes"]}
    games = sum(1 for l in labs if l.get("game"))
    out = [
        "# 科學好好聽 實驗遊戲（KidSci Lab）",
        "",
        f"> 給 4 到 12 歲孩子的免費科學實驗遊戲，共 {len(labs)} 個，網址 {SITE}。每個遊戲都搭配兒童科普 Podcast《科學好好聽》的一集："
        "先聽故事，再動手玩，科學原理就是遊戲規則。不用下載、不用登入，手機和電腦的瀏覽器都能玩，有中文和英文。",
        "",
        "- 製作：《科學好好聽》（台灣的繁體中文兒童科普 Podcast，Apple Podcasts、Spotify 都能收聽）",
        f"- 每個實驗頁最下面有「給大人」：說明這個模型簡化了什麼，以及查證用的資料來源",
        f"- 姊妹網站：科學好好聽-宇宙島 {PLAY}（每一集故事的 3D 互動地圖與單集介紹）",
        f"- 全部實驗的目錄：{SITE}catalog/",
        "",
    ]
    for topic in ORDER + sorted({l.get("topic") for l in labs} - set(ORDER)):
        group = [l for l in labs if l.get("topic") == topic]
        if not group:
            continue
        out += [f"## {TOPICS.get(topic, topic)}（{len(group)} 個）", ""]
        for l in group:
            cfg = config(l["slug"])
            title = zh(cfg.get("title")) or l["title"]
            q = (zh(cfg.get("question")) or l.get("question") or "").replace("\n", " ")
            eps = [f"《{clean(titles[c])}》{PLAY}ep/{c}/" for c in l.get("episodes") or [] if c in titles]
            tag = "🎮 " if l.get("game") else ""
            line = f"- [{tag}{title}]({SITE}{l['slug']}/)：{q}"
            if eps:
                line += " 搭配節目：" + "、".join(eps)
            out.append(line)
        out.append("")
    out += ["## Optional", "", f"- [網站地圖]({SITE}sitemap.xml)", f"- [宇宙島的 llms.txt]({PLAY}llms.txt)", ""]
    (ROOT / "llms.txt").write_text("\n".join(out), encoding="utf-8")
    print(f"llms.txt：{len(labs)} 個實驗（{games} 個新版實驗遊戲）")


if __name__ == "__main__":
    main()
