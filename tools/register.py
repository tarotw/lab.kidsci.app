"""把一個「全新」的實驗登記到首頁、目錄和宇宙島的 data/labs.json（宇宙島要放在 ../universe.kidsci.app）。
用法（在專案根目錄）：python3 tools/register.py <代號> <集數代碼…>      例：python3 tools/register.py atmos 124
標題、問題、主題、圖示都取自 <代號>/config.js。重複執行不會重複加。之後記得做分享圖（tools/og/make_og.mjs）。"""
import hashlib, html, json, re, sys

slug, episodes = sys.argv[1], sys.argv[2:]
cfg = open(f"{slug}/config.js", encoding="utf-8").read()
C = json.loads(cfg[cfg.index("{"):cfg.rindex("}") + 1])
zh, en = C["title"]; qz, qe = C["question"]; topic = C["topic"]
TOPIC = {"animal": "動物機制 / Animals", "physics": "物理與工程 / Physics", "earth": "地球與環境 / Earth", "space": "太空與天文 / Space",
         "math": "數學練習 / Math", "biology": "植物與生命 / Life", "digital": "數位與推理 / Digital"}
e = lambda s: html.escape(s, quote=True)

# 1) 目錄資料
p = "catalog/data.js"; raw = open(p, encoding="utf-8").read()
pre, post = raw[:raw.index("[")], raw[raw.rindex("]") + 1:]
arr = json.loads(raw[raw.index("["):raw.rindex("]") + 1])
if not any(a["href"] == f"../{slug}/" for a in arr):
    assert not any(a["id"] == C["id"] for a in arr), f"id {C['id']} 已經有人用了"
    i = next(k for k, a in enumerate(arr) if a["topic"] == topic)
    arr.insert(i, {"id": C["id"], "title": [zh, en], "question": [qz, qe], "href": f"../{slug}/", "topic": topic, "icon": C["icon"]})
    open(p, "w", encoding="utf-8").write(pre + json.dumps(arr, ensure_ascii=False, indent=2) + post)
h = hashlib.sha256(open(p, "rb").read()).hexdigest()[:12]

# 2) 目錄頁的結構化資料和 data.js 的版本
p = "catalog/index.html"; s = open(p, encoding="utf-8").read()
s = re.sub(r"data\.js\?v=[0-9a-f]+", "data.js?v=" + h, s)
if f'"url": "https://lab.kidsci.app/{slug}/"' not in s:
    m = re.search(r'\{"@type": "LearningResource", "name": "[^"]*", "url": "https://lab\.kidsci\.app/[^"]*"\}', s)
    item = json.dumps({"@type": "LearningResource", "name": f"{zh} / {en}", "url": f"https://lab.kidsci.app/{slug}/"}, ensure_ascii=False)
    s = s[:m.start()] + item + ", " + s[m.start():]
open(p, "w", encoding="utf-8").write(s)

# 3) 首頁卡片和數字
p = "index.html"; s = open(p, encoding="utf-8").read()
if f'class="card new-card" href="/{slug}/"' not in s:
    first = re.search(rf'<a class="card new-card" href="/[a-z0-9-]+/" data-topic="{topic}"', s)
    search = f"{C['id']} {zh} {en} {qz} {qe}".lower() + " " + TOPIC[topic].replace(" / ", " ").lower()
    card = (f'<a class="card new-card" href="/{slug}/" data-topic="{topic}" data-search="{e(search)}"><span class="kicker">{C["id"]} · {TOPIC[topic]}</span>'
            f'<h3>{C["icon"]} {e(zh)}</h3><p class="en-title" lang="en">{e(en)}</p><p>{e(qz)}</p><p class="en-question" lang="en">{e(qe)}</p><span class="go">開始探索 / Explore →</span></a>')
    s = s[:first.start()] + card + s[first.start():]
n = len(re.findall(r'class="card new-card"', s))
s = re.sub(r"\d+ 個實驗(?!遊戲)", f"{n} 個實驗", s)
s = re.sub(r"\d+ labs</p>", f"{n} labs</p>", s)
open(p, "w", encoding="utf-8").write(s)

# 4) 宇宙島
p = "../universe.kidsci.app/data/labs.json"; raw = open(p, encoding="utf-8").read(); L = json.loads(raw)
if not any(l["slug"] == slug for l in L):
    L.append({"id": C["id"], "slug": slug, "title": zh, "question": qz, "topic": topic, "url": f"https://lab.kidsci.app/{slug}/", "episodes": episodes, "game": True})
    open(p, "w", encoding="utf-8").write(json.dumps(L, ensure_ascii=False, indent=1) + ("\n" if raw.endswith("\n") else ""))
print(f"已登記 {slug}（{C['id']}）：首頁 {n} 個實驗、目錄 {len(arr)} 個、集數 {episodes}")

# 重建 sitemap.xml／robots.txt
import subprocess as _sp; _sp.run(["python3", "tools/build_sitemap.py"], check=True); _sp.run(["python3", "tools/seo_about.py"], check=True); _sp.run(["python3", "tools/share_inject.py"], check=True); _sp.run(["python3", "tools/vip_lock.py"], check=True)
