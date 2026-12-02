"""產生 sitemap.xml 和 robots.txt（在專案根目錄執行：python3 tools/build_sitemap.py）。

列進去的：首頁、目錄，以及每個有 index.html 的第一層資料夾（每個實驗一個）。
不列的：deployment/、tools/、轉址頁（meta refresh）、標了 noindex 的頁面。
lastmod 用 git 裡那個資料夾最後一次提交的日期；還沒提交的用今天。
register.py／sync.py 會自動呼叫它；它也會順便跑 build_llms.py 更新 llms.txt。
"""
import datetime, pathlib, re, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://lab.kidsci.app/"
SKIP = {"deployment", "tools", "batch01"}  # batch01：舊的批次總覽頁，首頁和目錄都沒連到


def lastmod(path):
    out = subprocess.run(["git", "log", "-1", "--format=%cs", "--", path], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    return out or datetime.date.today().isoformat()


def indexable(html):
    head = html[:4000]
    return not re.search(r'http-equiv=["\']refresh', head, re.I) and not re.search(r'name=["\']robots["\'][^>]*noindex', head, re.I)


def main():
    rows = [(SITE, lastmod("index.html"), "1.0")]
    for d in sorted(p for p in ROOT.iterdir() if p.is_dir() and not p.name.startswith(".") and p.name not in SKIP):
        f = d / "index.html"
        if not f.exists() or not indexable(f.read_text(encoding="utf-8", errors="ignore")):
            continue
        rows.append((f"{SITE}{d.name}/", lastmod(d.name), "0.9" if d.name == "catalog" else "0.8"))
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    xml += [f"  <url><loc>{u}</loc><lastmod>{m}</lastmod><priority>{p}</priority></url>" for u, m, p in rows]
    xml.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(xml) + "\n", encoding="utf-8")
    (ROOT / "robots.txt").write_text(
        "User-agent: *\nAllow: /\nDisallow: /deployment/\nDisallow: /tools/\n\nSitemap: " + SITE + "sitemap.xml\n", encoding="utf-8")
    print(f"sitemap.xml：{len(rows)} 個網址（首頁、目錄、{len(rows) - 2} 個實驗）")
    subprocess.run(["python3", str(ROOT / "tools" / "build_llms.py")], check=True)  # AI 搜尋用的 llms.txt


if __name__ == "__main__":
    main()
