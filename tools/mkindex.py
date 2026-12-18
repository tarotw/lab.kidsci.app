"""依 <資料夾>/config.js 產生實驗的 index.html（?v= 用 sha256 前 12 碼）。
用法：python3 tools/mkindex.py <資料夾> <css／js 檔…>   例：python3 tools/mkindex.py barnacle barnacle.css barnacle-model.js barnacle.js
分享圖一律指向 <資料夾>/og.jpg（1200×630），產生頁面後要跑 node tools/og/make_og.mjs <資料夾> 把圖做出來。"""
import json,hashlib,html,sys
d=sys.argv[1]; files=sys.argv[2:]
cfg=open(f'{d}/config.js',encoding='utf-8').read(); C=json.loads(cfg[cfg.index('{'):cfg.rindex('}')+1])
h=lambda f: hashlib.sha256(open(f'{d}/{f}','rb').read()).hexdigest()[:12]
e=lambda s: html.escape(s,quote=True)
title=f"{C['title'][0]} / {C['title'][1]}"; desc=f"{C['description'][0]} / {C['description'][1]}"; slug=C['path']
zh_desc=C['description'][0].strip(); meta_desc=zh_desc if len(zh_desc)<=145 else (zh_desc[:max((zh_desc[:145].rfind(p)+1 for p in '。！？'),default=0)] or zh_desc[:145].rstrip('，、；： ')+'…')
if len(meta_desc)<60 and len(zh_desc)>145: meta_desc=zh_desc[:145].rstrip('，、；： ')+'…'
ld={"@context":"https://schema.org","@type":"LearningResource","name":title,"description":desc,"inLanguage":["zh-Hant","en"],"learningResourceType":"Interactive simulation","educationalUse":"Experiment","isAccessibleForFree":True,"dateModified":C['date'],"image":f"https://lab.kidsci.app/{slug}/og.jpg","about":C['keywords'].split(','),"citation":[s[0] for s in C['sources']],"typicalAgeRange":"4-12"}
css=[f for f in files if f.endswith('.css')]; js=['config.js']+[f for f in files if f.endswith('.js')]
tags=''.join(f'<link rel="stylesheet" href="{f}?v={h(f)}">' for f in css)+''.join(f'<script defer src="{f}?v={h(f)}"></script>' for f in js)
page=f'''<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{e(C['title'][0])}｜科學好好聽實驗遊戲</title><meta name="description" content="{e(meta_desc)}"><meta name="keywords" content="{e(C['keywords'])}"><meta name="theme-color" content="#07101e"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(meta_desc)}"><meta property="og:image" content="https://lab.kidsci.app/{slug}/og.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(C['title'][0])}：{e(C['question'][0])}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://lab.kidsci.app/{slug}/og.jpg"><meta property="og:type" content="website"><link rel="icon" href="logo.png"><script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>{tags}<link rel="canonical" href="https://lab.kidsci.app/{slug}/"><meta property="og:url" content="https://lab.kidsci.app/{slug}/"></head><body><div id="app"></div><noscript>請開啟 JavaScript。Please enable JavaScript. {e(C['question'][0])} / {e(C['question'][1])}</noscript></body></html>'''
open(f'{d}/index.html','w',encoding='utf-8').write(page)
import subprocess as _sp; _sp.run(["python3", "tools/seo_about.py", d], check=True); _sp.run(["python3", "tools/share_inject.py", d], check=True); _sp.run(["python3", "tools/vip_lock.py"], check=True)  # 頁面最下面的「關於這個實驗遊戲」
