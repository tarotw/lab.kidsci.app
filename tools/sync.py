"""重做既有的實驗之後，把新標題、問題、圖示同步到首頁、目錄和宇宙島的 data/labs.json（宇宙島要放在 ../universe.kidsci.app）。\n用法（在專案根目錄）：python3 tools/sync.py <代號> <舊中文標題> <舊英文標題> <舊中文問題> <舊英文問題>"""
import json,html,hashlib,re,sys
slug,ot0,ot1,oq0,oq1=sys.argv[1:6]
cfg=open(f'{slug}/config.js',encoding='utf-8').read(); C=json.loads(cfg[cfg.index('{'):cfg.rindex('}')+1])
J=lambda x: json.dumps(x,ensure_ascii=False)
p='catalog/data.js'; s=open(p,encoding='utf-8').read()
i=s.index(f'"id": "{C["id"]}"'); j=s.index(f'"href": "../{slug}/"',i); blk=s[i:j]
for o,n in zip([ot0,ot1,oq0,oq1], C['title']+C['question']):
    if J(n) in blk and J(o) not in blk: continue
    assert blk.count(J(o))==1, o; blk=blk.replace(J(o),J(n))
k=s.index('"icon": "',j); k2=s.index('"',k+9)
s=s[:i]+blk+s[j:k]+f'"icon": "{C["icon"]}'+s[k2:]
open(p,'w',encoding='utf-8').write(s)
p='catalog/index.html'; t=open(p,encoding='utf-8').read()
a=f'"name": "{ot0} / {ot1}"'; assert t.count(a)==1 or C['title'][0] in t, a; t=t.replace(a,f'"name": "{C["title"][0]} / {C["title"][1]}"')
t=re.sub(r'data\.js\?v=[0-9a-f]+','data.js?v='+hashlib.sha256(s.encode()).hexdigest()[:12],t); open(p,'w',encoding='utf-8').write(t)
p='index.html'; s=open(p,encoding='utf-8').read()
i=s.index(f'<a class="card new-card" href="/{slug}/"'); j=s.index('</a>',i); card=s[i:j]
m=re.search(r'data-search="[^"]*"',card); tail=re.search(r' (\S+ \S+)"$',m.group(0)).group(1)
e=lambda x: html.escape(x,quote=True)
new=card.replace(m.group(0), f'data-search="{C["id"].lower()} {e(C["title"][0].lower())} {e(C["title"][1].lower())} {e(C["question"][0].lower())} {e(C["question"][1].lower())} {tail}"')
h=re.search(r'<h3>(\S+) ',new).group(1)
new=new.replace(f'<h3>{h} {ot0}</h3>',f'<h3>{C["icon"]} {C["title"][0]}</h3>').replace(f'>{e(ot1)}</p>',f'>{e(C["title"][1])}</p>').replace(f'<p>{oq0}</p>',f'<p>{C["question"][0]}</p>').replace(f'>{e(oq1)}</p>',f'>{e(C["question"][1])}</p>')
assert (ot0 in C['title'][0] or ot0 not in new) and (oq0 in C['question'][0] or oq0 not in new) and C['title'][0] in new and e(C['question'][1]) in new, new[:900]
open(p,'w',encoding='utf-8').write(s[:i]+new+s[j:])
p='../universe.kidsci.app/data/labs.json'; s=open(p,encoding='utf-8').read()
for o,n,key in ((ot0,C['title'][0],'title'),(oq0,C['question'][0],'question')):
    a=f'"{key}": {J(o)}'; assert s.count(a)==1 or J(n) in s, a; s=s.replace(a,f'"{key}": {J(n)}')
L=json.loads(s)
for l in L:
    if l['slug']==slug: l['game']=True   # 重做成新版＝實驗遊戲
s=json.dumps(L,ensure_ascii=False,indent=1)+'\n'
open(p,'w',encoding='utf-8').write(s)
print('synced', slug, tail)

# 重建 sitemap.xml／robots.txt
import subprocess as _sp; _sp.run(["python3", "tools/build_sitemap.py"], check=True); _sp.run(["python3", "tools/seo_about.py"], check=True); _sp.run(["python3", "tools/share_inject.py"], check=True); _sp.run(["python3", "tools/vip_lock.py"], check=True)
