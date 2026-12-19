"""重新產生首頁最上面的「實驗遊戲」區塊（只放新版、像遊戲的實驗）（index.html 裡 <!-- FEATURED:START --> 到 <!-- FEATURED:END --> 之間）。
用法（在專案根目錄）：python3 tools/hub_featured.py
要加一個精選實驗：在下面的 FEATURED 加一行（資料夾, 集數標籤），那個資料夾要先有 og.jpg（或在第三欄指定別的 1200×630 圖檔）。
標題和問題取自 catalog/data.js。"""
import html, json, os, re

FEATURED = [
    ("dungnav", "EP.246"),
    ("locust", "EP.248"),
    ("hoofspr", "SP.33"),
    ("wolfcare", "SP.46"),
    ("forktong", "EP.189"),
    ("foxfur", "EP.195"),
    ("platbill", "EP.196"),
    ("scales", "EP.197"),
    ("birdnav", "EP.219"),
    ("diveoxy", "EP.199"),
    ("rayfin", "EP.250"),
    ("seapadd", "EP.257"),
    ("sunwarm", "C.20"),
    ("gpsfind", "EP.79・80"),
    ("coinhunt", "C.27"),
    ("svante", "C.23"),
    ("heartpath", "C.29"),
    ("shrimp", "EP.244"),
    ("sharkel", "EP.182・184"),
    ("whalsnd", "EP.203・204"),
    ("reefpair", "EP.255"),
    ("roadrunner", "C.31"),
    ("caecilian", "SP.45"),
    ("gararmor", "SP.62"),
    ("reptilesun", "EP.188"),
    ("mammalboom", "EP.194"),
    ("baobab", "EP.243"),
    ("foxjump", "C.15"),
    ("molerat", "C.24"),
    ("pandathumb", "EP.209"),
    ("skunkspray", "EP.201"),
    ("laetoli", "SP.34"),
    ("knapfire", "SP.35"),
    ("neanderkin", "SP.36・37"),
    ("bronzeage", "SP.38"),
    ("aiplay", "SP.28・27"),
    ("wordmagic", "SP.29・30"),
    ("robocar", "C.6"),
    ("climb101", "C.10・11"),
    ("blackhole", "SP.25"),
    ("cmbecho", "EP.77"),
    ("laserstar", "EP.84・83"),
    ("lightday", "SP.64・SP.23"),
    ("cellfactory", "SP.54・C.16"),
    ("musclepull", "SP.55・56"),
    ("brainlink", "C.9"),
    ("momhero", "C.13"),
    ("wingshape", "EP.193・191"),
    ("hoverbird", "EP.222"),
    ("skypirate", "EP.215・214"),
    ("canopyhunt", "EP.216・232・206・212"),
    ("sentinel", "EP.218・202"),
    ("hyenaclan", "EP.245・239・240"),
    ("gnutrek", "EP.252"),
    ("pythonrhino", "EP.249・251"),
    ("toucan", "EP.225"),
    ("seedride", "EP.224"),
    ("tapwood", "EP.234"),
    ("tadpool", "SP.41"),
    ("slothday", "EP.198"),
    ("crop", "EP.213"),
    ("antfarm", "EP.237"),
    ("pipaback", "SP.43"),
    ("wingcol", "EP.238"),
    ("birdtime", "EP.192"),
    ("batecho", "EP.205"),
    ("kiwitip", "EP.226"),
    ("glide", "EP.227"),
    ("pengheat", "EP.228"),
    ("snowpaw", "EP.233"),
    ("ensolab", "C.17"),
    ("claw", "C.5"),
    ("headpres", "EP.211"),
    ("footpad", "EP.217"),
    ("stridel", "EP.223"),
    ("glowsquid", "C.12"),
    ("oldshark", "EP.200"),
    ("orcawave", "EP.231"),
    ("reefguard", "EP.241・242・254・256"),
    ("fossilbury", "EP.150"),
    ("dinoclan", "EP.151・152"),
    ("rexhunt", "EP.153・154・155"),
    ("seamonster", "EP.170・171・172"),
    ("reactor", "EP.56・93"),
    ("matforge", "EP.60・61・62"),
    ("fireworks", "EP.54・59"),
    ("atomlab", "EP.53・55・58"),
    ("machinist", "EP.63・65"),
    ("soundheat", "EP.85・87"),
    ("tidespin", "EP.72・C.14"),
    ("energyswap", "EP.75・76"),
    ("powertrip", "EP.91・92"),
    ("faraday", "EP.70"),
    ("compass", "EP.64・69"),
    ("zapstorm", "EP.90"),
    # (資料夾, 集數標籤, 圖檔——省略就是 og.jpg)
    ("angler", "SP.66"),
    ("chopsticks", "C.37"),
    ("minimoon", "C.39"),
    ("starlight", "EP.116・119・120"),
    ("apollo", "EP.117・118"),
    ("orbitlife", "EP.113・114"),
    ("sawfish", "C.38"),
    ("seasnake", "EP.258"),
    ("kingcrab", "C.35・36"),
    ("beaver", "EP.259"),
    ("barnacle", "SP.65"),
    ("gasrise", "EP.126・127"),
    ("filter", "EP.260"),
    ("spotid", "EP.260"),
    ("atmos", "EP.124"),
    ("earthcore", "EP.123"),
    ("magshield", "EP.122"),
    ("dinotrack", "好奇號・恐龍 1"),
    ("dinotime", "好奇號・恐龍 2–7"),
    ("titanoboa", "SP.63"),
    ("plates", "EP.128"),
    ("seisloc", "EP.129"),
    ("moonface", "好奇號・太陽系 2"),
    ("sunmaze", "好奇號・太陽系 3"),
    ("hotplanet", "好奇號・太陽系 4・5"),
    ("marsrover", "好奇號・太陽系 6"),
    ("ringrace", "好奇號・太陽系 7・8"),
    ("penplanet", "好奇號・太陽系 9・10・11"),
    ("cometchase", "好奇號・太陽系 12"),
]

raw = open("catalog/data.js", encoding="utf-8").read()
catalog = {a["href"].strip("./"): a for a in json.loads(raw[raw.index("["):raw.rindex("]") + 1])}
e = lambda s: html.escape(s, quote=True)
tiles = []
for row in FEATURED:
    slug, tag, img = row[0], row[1], (row[2] if len(row) > 2 else "og.jpg")
    c = catalog[slug]
    assert os.path.exists(f"{slug}/{img}"), f"{slug}/{img} 不存在，先做分享圖"
    tiles.append(
        f'<a class="feat" href="/{slug}/"><img src="/{slug}/{img}" width="1200" height="630" loading="lazy" decoding="async" '
        f'alt="{e(c["title"][0])}：{e(c["question"][0])}"><span class="feat-tag">🎧 {e(tag)}</span>'
        f'<span class="feat-name">{e(c["icon"])} {e(c["title"][0])}<small lang="en">{e(c["title"][1])}</small></span></a>')
block = "<!-- FEATURED:START -->\n" + "\n".join(tiles) + "\n<!-- FEATURED:END -->"
p = "index.html"
s = open(p, encoding="utf-8").read()
a, b = s.index("<!-- FEATURED:START -->"), s.index("<!-- FEATURED:END -->") + len("<!-- FEATURED:END -->")
s = s[:a] + block + s[b:]
s = re.sub(r"\d+ 個實驗遊戲", f"{len(tiles)} 個實驗遊戲", s)
open(p, "w", encoding="utf-8").write(s)
print(f"實驗遊戲 {len(tiles)} 個")
