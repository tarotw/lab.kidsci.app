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
CATALOG_TOPICS = {"digital": "數位與推理", "biology": "植物與生命", "animal": "動物機制", "physics": "物理與工程",
                  "earth": "地球與環境", "space": "太空與天文", "math": "數學練習"}
# 三座早期客製化 3D 互動實驗室沒有獨立 config.js，集中補齊靜態說明、給大人與資料來源，避免被搜尋引擎判為薄頁
LEGACY_CONFIG = {
    "solar-system": {
        "icon": "🪐",
        "title": "太陽系探索室",
        "question": "走近八大行星與衛星，親手觀察行星大小比例、自轉與公轉。",
        "description": "這座互動 3D 太陽系模型讓你自由切換太陽、水星、金星、地球、火星、主小行星帶、木星、土星、天王星與海王星，調整時間流速觀察內外行星公轉快慢，也能放大比較各星球體積差異與重要衛星，適合搭配《科學好好聽》〈太陽系衝鋒號〉上下集邊聽邊探索。",
        "limit": "為了讓孩子在同一螢幕裡看清八大行星與軌道，預設「探索比例」壓縮了太陽與行星間的距離並放大了行星體積；真實宇宙中行星距離遠大於直徑。可切換「大小比較」或檢視右側數據面板對照真實半徑、自轉週期與天文單位（AU）。",
        "sources": [
            {"title": "NASA Solar System Exploration", "url": "https://science.nasa.gov/solar-system/"},
            {"title": "NASA Planetary Fact Sheet", "url": "https://nssdc.gsfc.nasa.gov/planetary/factsheet/"},
        ],
    },
    "taipei-101": {
        "icon": "🏙️",
        "title": "台北 101 風雨實驗室",
        "question": "親手召喚強風與地震，比較有沒有 660 噸金色阻尼球的大樓、人物與水杯搖晃差異。",
        "description": "這座 3D 摩天大樓實驗室讓孩子同屏比較「有阻尼球與缺角設計的台北 101」和「沒有阻尼器的方形高樓」。調整風速、觸發不同震度地震、切換風洞視角與 87–92 樓金球機房視角，就能直接看見 660 噸調諧質量阻尼器（TMD）如何靠反相擺動吸收能量、減少頂樓搖晃。",
        "limit": "真實摩天大樓有多重振動模態、鋼骨剪力牆與複雜流體力學；本模型簡化為單一主模態與雙自由度擺錘系統，並放大水平位移倍數，讓孩子用肉眼就能看清阻尼球與大樓「相反方向晃動」的減振原理。",
        "podcast": {"title": "台北101為什麼搖不倒？讓孩子親手召喚強風、啟動地震，揭開摩天大樓的秘密", "url": "https://podcasts.apple.com/tw/podcast/id1812447277?i=1000791265602"},
        "sources": [
            {"title": "TAIPEI 101 Wind Damper Overview", "url": "https://www.taipei-101.com.tw/tw/observatory"},
            {"title": "Tuned Mass Damper Engineering Principles (NIST)", "url": "https://www.nist.gov/"},
        ],
    },
    "tesla-roaster": {
        "icon": "🏎️",
        "title": "Roadster 超跑動力實驗室",
        "question": "改裝輪胎、吸地風扇、冷氣推進器、馬達與電池，看每一個零件如何改變超跑的加速與極限。",
        "description": "這座 3D 超跑動力實驗室讓孩子親手調整輪胎抓地力、主動式吸地風扇下壓力、高壓冷氣推進器、馬達功率與電池重量，在直線加速、貼牆坡道與跳躍關卡中實測牛頓第二定律（F = ma）、摩擦力極限、下壓力與推重比如何互相牽制。",
        "limit": "為了讓 4–12 歲孩子看懂單一變數的影響，模型簡化了輪胎滑移率曲線、電池熱管理與三維空氣阻力變化，聚焦在抓地力上限、吸地下壓力、推力與車重對加速度和續航的核心物理關係。",
        "sources": [
            {"title": "Newton's Laws of Motion (NASA Glenn Research Center)", "url": "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/newtons-laws-of-motion/"},
            {"title": "Aerodynamic Downforce & Tire Traction Basics", "url": "https://www.britannica.com/science/friction"},
        ],
    },
}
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
        return dict(LEGACY_CONFIG.get(slug, {}))
    s = p.read_text(encoding="utf-8")
    try:
        return json.loads(s[s.index("{"):s.rindex("}") + 1])
    except ValueError:
        return dict(LEGACY_CONFIG.get(slug, {}))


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


def patch_catalog():
    """把 catalog/data.js 的作品靜態預先寫進 catalog/index.html 的 #gallery，讓搜尋引擎不靠 JS 也能抓到全部連結與文案，並修補 canonical、母站連結與精簡 meta description。"""
    cat_html = ROOT / "catalog" / "index.html"
    cat_data = ROOT / "catalog" / "data.js"
    if not cat_html.exists() or not cat_data.exists():
        return
    raw = cat_data.read_text(encoding="utf-8")
    arr = json.loads(raw[raw.index("["):raw.rindex("]") + 1])
    s = cat_html.read_text(encoding="utf-8")
    s = s.replace('<html lang="zh-Hant">', '<html lang="zh-Hant-TW">', 1)
    s = s.replace('href="https://gongo.app/"', f'href="{HOME}"')
    # 補 canonical 與 og:url
    if 'rel="canonical"' not in s:
        s = s.replace('<title>', '<link rel="canonical" href="https://lab.kidsci.app/catalog/">\n<meta property="og:url" content="https://lab.kidsci.app/catalog/">\n<title>', 1)
    # 精簡過長的中英併排 meta description
    s = re.sub(
        r'<meta\s+name="description"\s+content="[^"]*">',
        '<meta name="description" content="瀏覽《科學好好聽》超過 200 款免費兒童互動科學實驗遊戲，依太空、地球、動物、物理、植物與數位主題搜尋，選一個問題動手玩懂科學。">',
        s, count=1,
    )
    # 靜態預先渲染所有卡片進 #gallery（前端 app.js 載入後會以相同結構覆寫，不重複）
    cards = "".join(
        f'<a class="card" href="{e(c["href"])}">'
        f'<span class="tag">{e(CATALOG_TOPICS.get(c.get("topic", ""), c.get("topic", "")))} · {e(c.get("id", ""))}</span>'
        f'<span class="icon" aria-hidden="true">{c.get("icon", "")}</span>'
        f'<h2>{e(zh(c.get("title")))}</h2>'
        f'<p>{e(zh(c.get("question")))}</p>'
        f'<span class="go">開始探索 →</span></a>'
        for c in arr
    )
    s = re.sub(r'<p id="count" aria-live="polite">.*?</p>',
               f'<p id="count" aria-live="polite">顯示 {len(arr)} / {len(arr)} 個作品</p>', s, count=1, flags=re.S)
    s = re.sub(r'<section id="gallery" class="gallery" aria-label="互動作品">.*?</section>',
               lambda _: f'<section id="gallery" class="gallery" aria-label="互動作品">{cards}</section>', s, count=1, flags=re.S)
    # footer 補齊三站內部連結
    s = re.sub(
        r'<footer[^>]*>.*?</footer>',
        f'<footer>科學好好聽 · 先動手，再一起理解。 · <a href="/">實驗遊戲首頁</a> · <a href="{PLAY}">宇宙島（3D 故事地圖）</a> · <a href="{HOME}">科學好好聽官網（科普伴讀）</a></footer>',
        s, count=1, flags=re.S,
    )
    cat_html.write_text(s, encoding="utf-8")
    print(f"seo_about：catalog/index.html 已靜態寫入 {len(arr)} 個作品連結與 canonical")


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
    if not only:
        patch_catalog()


if __name__ == "__main__":
    main(set(sys.argv[1:]))
