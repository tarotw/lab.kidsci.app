"""把分享按鈕（根目錄的 share.js）加進每一頁：首頁、目錄和每個實驗。

在 </head> 前面寫 <!--share:start--><script defer src="/share.js?v=…"></script><!--share:end-->，
?v= 是 share.js 的 sha256 前 12 碼，改了 share.js 重跑就會更新。重跑只換掉這一段。
略過 deployment/、tools/ 和轉址頁。
用法（在專案根目錄）：python3 tools/share_inject.py [代號…]   不給代號＝全部。
mkindex.py、register.py、sync.py 會自動呼叫它。
"""
import hashlib
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
START, END = "<!--share:start-->", "<!--share:end-->"
SKIP = {"deployment", "tools"}


def pages(slugs):
    if slugs:
        return [ROOT / s / "index.html" for s in slugs]
    out = [ROOT / "index.html"]
    out += sorted(p / "index.html" for p in ROOT.iterdir() if p.is_dir() and not p.name.startswith(".") and p.name not in SKIP)
    return out


def main(slugs):
    ver = hashlib.sha256((ROOT / "share.js").read_bytes()).hexdigest()[:12]
    tag = f'{START}<script defer src="/share.js?v={ver}"></script>{END}'
    n = 0
    for f in pages(slugs):
        if not f.exists():
            continue
        s = f.read_text(encoding="utf-8")
        if re.search(r'http-equiv=["\']refresh', s[:4000], re.I):
            continue
        if START in s:
            new = re.sub(re.escape(START) + r".*?" + re.escape(END), tag, s, flags=re.S)
        elif "</head>" in s:
            new = s.replace("</head>", tag + "</head>", 1)
        else:
            continue
        if new != s:
            f.write_text(new, encoding="utf-8")
            n += 1
    print(f"share_inject：{n} 頁加上／更新分享按鈕（share.js?v={ver}）")


if __name__ == "__main__":
    main(sys.argv[1:])
