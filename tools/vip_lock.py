"""訂閱者專屬的實驗遊戲（密碼門，使用者 2026-12-18 要求）：加鎖、換密碼、解除。

密碼由科學隊長在那一集的節目裡唸出來，每個遊戲各自一組。這支工具只把密碼的 sha256 寫進根目錄的
vip.js（LOCKS），**明碼不會進 repo**：請使用者自己記好。

用法（在專案根目錄）：
  python3 tools/vip_lock.py                      重新整理：更新 vip.js 裡的標題和集數、把 <script> 加進頁面、同步宇宙島
  python3 tools/vip_lock.py set <代號> <密碼>     加鎖或換密碼（換了密碼，已經解鎖過的人要重新輸入）
  python3 tools/vip_lock.py remove <代號>         解除，變回免費
  python3 tools/vip_lock.py list                  列出上鎖的遊戲（看不到密碼）

會做的事：
- vip.js 的 LOCKS：每個遊戲的密碼雜湊、位數、中英標題、對應集數（宇宙島 data/labs.json 的 episodes、標題取自宇宙島 data/catalog.json）。
- 上鎖的遊戲頁、首頁、目錄的 </head> 前加 <!--vip:start--><script defer src="/vip.js?v=…"></script><!--vip:end-->
  （首頁、目錄用它在卡片上標「🔒 訂閱者專屬」）。解除後從遊戲頁拿掉；沒有任何鎖時首頁、目錄也拿掉。
- 宇宙島 data/labs.json 標 "vip": true（宇宙島的遊戲按鈕會顯示 🔒；記得到宇宙島重建、推送）。
mkindex.py、register.py、sync.py 會自動跑一次「重新整理」，重做頁面時不會把鎖弄掉。
"""
import hashlib
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
UNI = ROOT.parent / "universe.kidsci.app"
VIP = ROOT / "vip.js"
A, B = "/*LOCKS:START*/", "/*LOCKS:END*/"
START, END = "<!--vip:start-->", "<!--vip:end-->"


def read_locks():
    s = VIP.read_text(encoding="utf-8")
    return json.loads(s[s.index(A) + len(A):s.index(B)])


def write_locks(locks):
    s = VIP.read_text(encoding="utf-8")
    body = "{\n" + ",\n".join(f"    {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}" for k, v in sorted(locks.items())) + "\n  }" if locks else "{}"
    new = s[:s.index(A) + len(A)] + body + s[s.index(B):]
    if new != s:  # 沒變就不寫（幾個代理同時跑 mkindex 時不會互相蓋掉）
        VIP.write_text(new, encoding="utf-8")


def titles(slug):
    js = "global.window={};require(process.argv[1]);const c=window.CONFIG;const t=c.title||{};" \
         "console.log(JSON.stringify([t.zh||t[0]||t,t.en||t[1]||t]))"
    out = subprocess.run(["node", "-e", js, str(ROOT / slug / "config.js")], capture_output=True, text=True, check=True).stdout
    zh, en = json.loads(out)
    return str(zh), str(en)


def episodes(slug):
    labs = json.loads((UNI / "data/labs.json").read_text(encoding="utf-8"))
    codes = next((l["episodes"] for l in labs if l["slug"] == slug), None)
    if codes is None:
        sys.exit(f"宇宙島 data/labs.json 沒有 {slug}")
    cat = {e["code"]: e for e in json.loads((UNI / "data/catalog.json").read_text(encoding="utf-8"))["episodes"]}
    return [{"code": c, "title": cat[c]["title"] if c in cat else ""} for c in codes]


def digest(slug, pw):
    return hashlib.sha256(f"kidsci-vip|{slug}|{pw}".encode()).hexdigest()


def clean(pw):
    pw = "".join(chr(ord(c) - 0xFEE0) if "\uFF10" <= c <= "\uFF19" else c for c in pw)
    return re.sub(r"\s+", "", pw).lower()


def inject(locks):
    ver = hashlib.sha256(VIP.read_bytes()).hexdigest()[:12]
    tag = f'{START}<script defer src="/vip.js?v={ver}"></script>{END}'
    want = set(locks) | ({"", "catalog"} if locks else set())
    pages = [ROOT / "index.html", ROOT / "catalog/index.html"] + [p / "index.html" for p in ROOT.iterdir() if p.is_dir() and p.name not in {"deployment", "tools"} and not p.name.startswith(".")]
    n = 0
    for f in pages:
        if not f.exists():
            continue
        slug = "" if f.parent == ROOT else f.parent.name
        s = f.read_text(encoding="utf-8")
        old = re.sub(re.escape(START) + r".*?" + re.escape(END), "", s, flags=re.S)
        new = old.replace("</head>", tag + "</head>", 1) if slug in want else old
        if new != s:
            f.write_text(new, encoding="utf-8")
            n += 1
    return n, ver


def sync_universe(locks):
    p = UNI / "data/labs.json"
    raw = p.read_text(encoding="utf-8")
    L = json.loads(raw)
    for l in L:
        if l["slug"] in locks:
            l["vip"] = True
        else:
            l.pop("vip", None)
    new = json.dumps(L, ensure_ascii=False, indent=1) + ("\n" if raw.endswith("\n") else "")
    if new != raw:
        p.write_text(new, encoding="utf-8")
        return True
    return False


def refresh(locks):
    for slug, v in locks.items():
        v["zh"], v["en"] = titles(slug)
        v["ep"] = episodes(slug)
    write_locks(locks)
    n, ver = inject(locks)
    uni = sync_universe(locks)
    print(f"vip_lock：{len(locks)} 個訂閱者專屬遊戲；{n} 頁更新 <script>（vip.js?v={ver}）" + ("；宇宙島 labs.json 已更新（記得到宇宙島重建、推送）" if uni else ""))


def main(argv):
    locks = read_locks()
    if not argv:
        return refresh(locks)
    cmd = argv[0]
    if cmd == "list":
        for k, v in sorted(locks.items()):
            print(f"{k:12} {v['n']} 位  {v['zh']}  ←  " + "、".join(e["code"] for e in v["ep"]))
        return
    if cmd == "set" and len(argv) == 3:
        slug, pw = argv[1], clean(argv[2])
        if not (ROOT / slug / "index.html").exists():
            sys.exit(f"沒有 {slug}/index.html")
        if len(pw) < 3:
            sys.exit("密碼太短")
        locks[slug] = {"h": digest(slug, pw), "n": len(pw), "zh": "", "en": "", "ep": []}
        return refresh(locks)
    if cmd == "remove" and len(argv) == 2:
        if locks.pop(argv[1], None) is None:
            sys.exit(f"{argv[1]} 沒有上鎖")
        return refresh(locks)
    sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
