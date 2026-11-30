"""在每個實驗頁的最下面寫一段「關於這個實驗遊戲」（靜態 HTML，不用等 JavaScript）。

為什麼：實驗頁原本只有 <div id="app"></div>，搜尋引擎拿到的原始 HTML 只有一兩句話，
也沒有任何連結，Google 很難判斷這頁在講什麼，也找不到別的實驗。這裡補上：
  - 這個實驗的問題和說明（取自 config.js，和遊戲裡的文字一致）
  - 「先聽這一集」：連到宇宙島的單集頁 play.kidsci.app/ep/<代碼>/
  - 同主題的其他實驗遊戲（每頁 6 個，依目錄順序輪流，讓每個實驗都被連到）
  - 回到實驗遊戲首頁、目錄、宇宙島

集數對應和標題取自宇宙島的 data/labs.json、data/catalog.json：
先找旁邊的 ../universe.kidsci.app 或 ../play.kidsci.app，沒有就從 https://play.kidsci.app/data/ 下載。
內容放在 <!--seo-about:start--> 和 <!--seo-about:end--> 之間，重跑只會換掉這一段。
用法（在專案根目錄）：python3 tools/seo_about.py [代號…]   不給代號＝全部重做。
mkindex.py、register.py、sync.py 會自動呼叫它。
"""
import html
import json
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
PLAY = "https://play.kidsci.app/"
APPLE = "https://podcasts.apple.com/tw/podcast/id1812447277"
START, END = "<!--seo-about:start-->", "<!--seo-about:end-->"
TOPICS = {"space": "太空", "animal": "動物", "physics": "物理", "earth": "地球", "biology": "生物", "digital": "數位科技", "math": "數學"}
STYLE = (".kidsci-about{max-width:760px;margin:32px auto 24px;padding:18px 20px;border-radius:16px;background:#0b1422;color:#dfe7f2;"
         "border:1px solid #24344d;font:15px/1.7 system-ui,-apple-system,'PingFang TC','Noto Sans TC','Microsoft JhengHei',sans-serif;box-sizing:border-box}"
         ".kidsci-about h2{font-size:18px;margin:0 0 8px;color:#fff}.kidsci-about h3{font-size:15px;margin:14px 0 4px;color:#f2b38a}"
         ".kidsci-about p{margin:0 0 6px}.kidsci-about a{color:#94dfe1}.kidsci-about ul{margin:0;padding-left:20px}"
         ".kidsci-about nav{margin-top:12px;font-size:14px;color:#9fb0c8}")


def e(s):
    return html.escape(str(s), quote=True)


def play_data(name):
    for sib in ("universe.kidsci.app", "play.kidsci.app"):  # register.py／sync.py 用 ../universe.kidsci.app
        p = ROOT.parent / sib / "data" / name
        if p.exists():
            return json.loads(p.read_text(encoding="utf-8"))
    with urllib.request.urlopen(f"{PLAY}data/{name}", timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def zh(v):
    return v[0] if isinstance(v, list) else (v or "")


def config(slug):
    p = ROOT / slug / "config.js"
    if not p.exists():
        return {}
    s = p.read_text(encoding="utf-8")
    try:
        return json.loads(s[s.index("{"):s.rindex("}") + 1])
    except ValueError:
        return {}


def clean(title):
    return re.sub(r"^[〈\s]+|[〉\s]+$", "", title)


def block(lab, cfg, eps, related):
    title = zh(cfg.get("title")) or lab["title"]
    question = zh(cfg.get("question")) or lab.get("question") or ""
    desc = zh(cfg.get("description"))
    icon = cfg.get("icon") or ""
    parts = [f'{START}<style>{STYLE}</style><aside class="kidsci-about" lang="zh-Hant" aria-label="關於這個實驗遊戲">',
             f"<h2>{e(icon + ' ' if icon else '')}關於「{e(title)}」</h2>"]
    if question:
        parts.append(f"<p>{e(question)}</p>")
    if desc and desc != question:
        parts.append(f"<p>{e(desc)}</p>")
    if eps:
        parts.append("<h3>🎧 先聽這一集</h3><ul>" + "".join(
            f'<li><a href="{PLAY}ep/{e(code)}/">{e(clean(t))}</a></li>' for code, t in eps) + "</ul>")
    else:  # 集數還沒上宇宙島：用 config.js 自己寫的節目標題，連到節目
        pod = cfg.get("podcast") or {}
        name = cfg.get("episodeTitle") or zh(pod.get("title"))
        if name:
            url = pod.get("url") or ""
            url = url if url.startswith("http") and url.rstrip("/") != PLAY.rstrip("/") else APPLE
            parts.append(f'<h3>🎧 搭配節目</h3><p><a href="{e(url)}" rel="noopener">《科學好好聽》{e(clean(name))}</a></p>')
    if related:
        parts.append(f"<h3>🎮 更多{e(TOPICS.get(lab.get('topic'), ''))}實驗遊戲</h3><ul>" + "".join(
            f'<li><a href="/{e(r["slug"])}/">{e(r["title"])}</a>：{e(r.get("question") or "")}</li>' for r in related) + "</ul>")
    parts.append('<nav><a href="/">科學好好聽 實驗遊戲首頁</a> · <a href="/catalog/">全部實驗目錄</a> · '
                 f'<a href="{PLAY}">科學好好聽-宇宙島（每一集都住在浮空島上）</a></nav></aside>{END}')
    return "".join(parts)


def main(only):
    labs = play_data("labs.json")
    titles = {x["code"]: x["title"] for x in play_data("catalog.json")["episodes"]}
    by_topic = {}
    for lab in labs:
        by_topic.setdefault(lab.get("topic"), []).append(lab)
    done = 0
    for lab in labs:
        slug = lab["slug"]
        f = ROOT / slug / "index.html"
        if (only and slug not in only) or not f.exists():
            continue
        s = f.read_text(encoding="utf-8")
        if re.search(r'http-equiv=["\']refresh', s[:4000], re.I):
            continue
        same = [x for x in by_topic[lab.get("topic")] if x["slug"] != slug and (ROOT / x["slug"] / "index.html").exists()]
        i = next((n for n, x in enumerate(by_topic[lab.get("topic")]) if x["slug"] == slug), 0)
        related = (same[i:] + same[:i])[:6]
        eps = [(c, titles[c]) for c in lab.get("episodes") or [] if c in titles]
        new = block(lab, config(slug), eps, related)
        if START in s:
            s = re.sub(re.escape(START) + ".*?" + re.escape(END), lambda m: new, s, flags=re.S)
        else:
            s = s.replace("</body>", new + "</body>", 1)
        f.write_text(s, encoding="utf-8")
        done += 1
    print(f"seo_about：{done} 個實驗頁寫好「關於這個實驗遊戲」")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
