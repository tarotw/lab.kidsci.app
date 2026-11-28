"""改了 css／js 之後，把 <資料夾>/index.html 裡的 ?v= 換成檔案目前的雜湊（sha256 前 12 碼）。用法：python3 tools/stamp.py <資料夾>"""
import hashlib,re,sys
d=sys.argv[1]; p=f'{d}/index.html'; s=open(p,encoding='utf-8').read()
s=re.sub(r'(href|src)="([\w.-]+\.(?:css|js))\?v=[0-9a-f]+"', lambda m: f'{m.group(1)}="{m.group(2)}?v={hashlib.sha256(open(f"{d}/{m.group(2)}","rb").read()).hexdigest()[:12]}"', s)
open(p,'w',encoding='utf-8').write(s)
