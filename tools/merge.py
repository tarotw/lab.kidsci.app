"""把幾個舊實驗併進一個重做好的實驗遊戲（R 批用）：舊網址改成自動轉到新實驗，並從首頁、目錄和宇宙島的 data/labs.json 拿掉。
用法（在專案根目錄，先用 tools/sync.py 同步好留下來的那一個）：python3 tools/merge.py <留下的代號> <舊代號…>
例：python3 tools/merge.py shrimp poleye cavibub twistply
舊資料夾只留下一個轉址的 index.html（noindex，sitemap 會自動略過）；舊實驗的集數會併進留下的那一個。重複執行不會出錯。"""
import hashlib, html, json, os, re, sys

keep, olds = sys.argv[1], sys.argv[2:]
assert olds, __doc__
cfg = open(f"{keep}/config.js", encoding="utf-8").read()
C = json.loads(cfg[cfg.index("{"):cfg.rindex("}") + 1])
name = C["title"][0]

# 1) 舊資料夾 → 轉址頁
for o in olds:
    assert o != keep and os.path.isdir(o), o
    for f in os.listdir(o):
        p = os.path.join(o, f)
        if os.path.isfile(p):
            os.remove(p)
    page = (f'<!doctype html>\n<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
            f'<title>{html.escape(name)}｜科學好好聽實驗遊戲</title>\n<link rel="canonical" href="https://lab.kidsci.app/{keep}/">\n'
            f'<meta name="robots" content="noindex">\n<meta http-equiv="refresh" content="0; url=/{keep}/">\n'
            f'<script>location.replace("/{keep}/"+location.search+location.hash)</script>\n'
            f'</head><body><p><a href="/{keep}/">前往 {html.escape(name)}</a></p></body></html>\n')
    open(f"{o}/index.html", "w", encoding="utf-8").write(page)

# 2) 目錄資料
p = "catalog/data.js"; raw = open(p, encoding="utf-8").read()
pre, post = raw[:raw.index("[")], raw[raw.rindex("]") + 1:]
arr = [a for a in json.loads(raw[raw.index("["):raw.rindex("]") + 1]) if a["href"] not in [f"../{o}/" for o in olds]]
open(p, "w", encoding="utf-8").write(pre + json.dumps(arr, ensure_ascii=False, indent=2) + post)
h = hashlib.sha256(open(p, "rb").read()).hexdigest()[:12]

# 3) 目錄頁的結構化資料
p = "catalog/index.html"; s = open(p, encoding="utf-8").read()
s = re.sub(r"data\.js\?v=[0-9a-f]+", "data.js?v=" + h, s)
for o in olds:
    s = re.sub(r'(, )?\{"@type": "LearningResource", "name": "[^"]*", "url": "https://lab\.kidsci\.app/' + re.escape(o) + r'/"\}(, )?',
               lambda m: ", " if m.group(1) and m.group(2) else "", s)
open(p, "w", encoding="utf-8").write(s)

# 4) 首頁卡片和數字
p = "index.html"; s = open(p, encoding="utf-8").read()
for o in olds:
    s = re.sub(r'<a class="card new-card" href="/' + re.escape(o) + r'/".*?</a>', "", s, flags=re.S)
n = len(re.findall(r'class="card new-card"', s))
s = re.sub(r"\d+ 個實驗(?!遊戲)", f"{n} 個實驗", s)
s = re.sub(r"\d+ labs</p>", f"{n} labs</p>", s)
open(p, "w", encoding="utf-8").write(s)

# 5) 宇宙島：拿掉舊的，集數併進留下的那一個
p = "../universe.kidsci.app/data/labs.json"; raw = open(p, encoding="utf-8").read(); L = json.loads(raw)
eps = []
for l in L:
    if l["slug"] in olds:
        eps += [e for e in l.get("episodes", []) if e not in eps]
L = [l for l in L if l["slug"] not in olds]
for l in L:
    if l["slug"] == keep:
        l["episodes"] = l.get("episodes", []) + [e for e in eps if e not in l.get("episodes", [])]
        l["game"] = True
        print(f"{keep}：集數 {l['episodes']}")
open(p, "w", encoding="utf-8").write(json.dumps(L, ensure_ascii=False, indent=1) + ("\n" if raw.endswith("\n") else ""))
print(f"已把 {', '.join(olds)} 併進 {keep}：首頁 {n} 個實驗、目錄 {len(arr)} 個")

import subprocess as _sp; _sp.run(["python3", "tools/build_sitemap.py"], check=True); _sp.run(["python3", "tools/seo_about.py"], check=True)
