"""在每個實驗頁的最下面寫一段「關於這個實驗遊戲」（靜態 HTML，不用等 JavaScript）。

為什麼：實驗頁原本只有 <div id="app"></div>，搜尋引擎拿到的原始 HTML 只有一兩句話，
也沒有任何連結，Google 很難判斷這頁在講什麼，也找不到別的實驗。這裡補上：
  - 這個實驗的問題和說明（取自 config.js，和遊戲裡的文字一致）
  - 「先聽這一集」：連到宇宙島的單集頁 play.kidsci.app/ep/<代碼>/
  - 給大人：這個模型簡化了什麼（config.js 的 limit）、資料來源（sources／extraSources／moreSources）
  - 同主題的其他實驗遊戲（每頁 6 個，依目錄順序輪流，讓每個實驗都被連到）
另外把 <head> 裡 LearningResource 的 JSON-LD 補上 @id、出版者（科學好好聽）、所屬網站、
根據的單集（宇宙島單集頁的 #episode）、適合年齡，讓搜尋引擎和 AI 搜尋知道「這個遊戲＝哪一集的延伸」。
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
HOME = "https://xn--5usa33m461dd8g.app/"
PLAY = "https://play.kidsci.app/"
APPLE = "https://podcasts.apple.com/tw/podcast/id1812447277"
SITE = "https://lab.kidsci.app/"
ORG = {"@type": "Organization", "@id": "https://xn--5usa33m461dd8g.app/#organization", "name": "科學好好聽",
       "url": "https://xn--5usa33m461dd8g.app/", "logo": "https://play.kidsci.app/assets/logo-square.jpg",
       "sameAs": [APPLE, "https://open.spotify.com/show/1eyISRdcgDTwZqIqrP1qKv", PLAY, SITE]}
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


def sources(cfg):
    out = []
    for key in ("sources", "extraSources", "moreSources"):
        for item in cfg.get(key) or []:
            if isinstance(item, dict):
                url, name = item.get("url"), item.get("title") or item.get("name")
            elif isinstance(item, (list, tuple)) and item:
                url, name = item[0], (item[1] if len(item) > 1 else item[0])
            else:
                continue
            if isinstance(url, str) and url.startswith("http") and url not in [u for u, _ in out]:
                out.append((url, zh(name) if isinstance(name, list) else str(name)))
    return out[:8]


def short_desc(text, max_len=145):
    text = re.sub(r"\s+", " ", (text or "").strip())
    if len(text) <= max_len:
        return text
    cut = text[:max_len]
    for sep in ("。", "！", "？"):
        pos = cut.rfind(sep)
        if pos >= 60:
            return cut[:pos + 1]
    return cut.rstrip("，、；： ") + "…"


def patch_meta_desc(s, lab, cfg):
    """meta description 超過 160 字（例如中英整段拼一起）時，精簡為 145 字內的中文精華摘要。"""
    head, sep, body = s.partition("</head>")
    m = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', head)
    if not m or len(html.unescape(m.group(1))) <= 160:
        return s
    zh_desc = zh(cfg.get("description")) or zh(cfg.get("question")) or lab.get("question") or ""
    if not zh_desc:
        return s
    concise = short_desc(zh_desc, 145)
    head = head[:m.start()] + f'<meta name="description" content="{e(concise)}"' + head[m.end():]
    return head + sep + body


def patch_ld(s, slug, lab, cfg, eps):
    """把 head 裡的 LearningResource 補完整（重跑會得到一樣的結果）。"""
    def fix(m):
        try:
            d = json.loads(m.group(1))
        except ValueError:
            return m.group(0)
        if d.get("@type") != "LearningResource":
            return m.group(0)
        url = f"{SITE}{slug}/"
        d.update({"@id": url + "#game", "url": url, "publisher": ORG, "creator": {"@id": ORG["@id"]},
                  "isPartOf": {"@type": "WebSite", "@id": SITE + "#site", "name": "科學好好聽 實驗遊戲", "url": SITE},
                  "audience": {"@type": "EducationalAudience", "educationalRole": "student", "audienceType": "4–12 歲兒童與家長"},
                  "typicalAgeRange": "4-12", "isAccessibleForFree": True})
        if cfg.get("question"):
            d["teaches"] = zh(cfg["question"])
        if eps:
            d["isBasedOn"] = [{"@type": "PodcastEpisode", "@id": f"{PLAY}ep/{c}/#episode", "url": f"{PLAY}ep/{c}/", "name": clean(t)} for c, t in eps]
        else:
            d.pop("isBasedOn", None)
        return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + "</script>"
    head, sep, body = s.partition("</head>")
    head = re.sub(r'<script type="application/ld\+json">(.*?)</script>', fix, head, flags=re.S)
    return head + sep + body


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
    limit = zh(cfg.get("limit"))
    if isinstance(limit, str) and limit.strip():
        parts.append(f"<h3>🧑‍🏫 給大人：這個遊戲簡化了什麼</h3><p>{e(limit.strip())}</p>")
    src = sources(cfg)
    if src:
        parts.append("<h3>📚 資料來源</h3><ul>" + "".join(
            f'<li><a href="{e(u)}" rel="noopener">{e(n)}</a></li>' for u, n in src) + "</ul>")
    if related:
        parts.append(f"<h3>🎮 更多{e(TOPICS.get(lab.get('topic'), ''))}實驗遊戲</h3><ul>" + "".join(
            f'<li><a href="/{e(r["slug"])}/">{e(r["title"])}</a>：{e(r.get("question") or "")}</li>' for r in related) + "</ul>")
    parts.append('<nav><a href="/">科學好好聽 實驗遊戲首頁</a> · <a href="/catalog/">全部實驗目錄</a> · '
                 f'<a href="{PLAY}">科學好好聽-宇宙島（3D 故事地圖）</a> · '
                 f'<a href="{HOME}">科學好好聽官網（科普伴讀）</a></nav></aside>{END}')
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
        cfg = config(slug)
        new = block(lab, cfg, eps, related)
        s = patch_ld(s, slug, lab, cfg, eps)
        s = patch_meta_desc(s, lab, cfg)
        if '"LearningResource"' not in s.partition("</head>")[0]:  # 舊頁面沒有：放一份在說明區塊裡
            ld = {"@context": "https://schema.org", "@type": "LearningResource", "name": zh(cfg.get("title")) or lab["title"],
                  "description": zh(cfg.get("question")) or lab.get("question") or "", "inLanguage": "zh-Hant",
                  "learningResourceType": "Interactive simulation"}
            tag = patch_ld('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script></head>", slug, lab, cfg, eps)
            new = new.replace(END, tag.replace("</head>", "") + END)
        if START in s:
            s = re.sub(re.escape(START) + ".*?" + re.escape(END), lambda m: new, s, flags=re.S)
        else:
            s = s.replace("</body>", new + "</body>", 1)
        f.write_text(s, encoding="utf-8")
        done += 1
    print(f"seo_about：{done} 個實驗頁寫好「關於這個實驗遊戲」")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
