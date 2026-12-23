# turns book.txt into book.js. Add lines to book.txt and run: python data/make_book.py
import json,re,os
d=os.path.dirname(os.path.abspath(__file__));p={}
for l in open(d+'/book.txt',encoding='utf8'):
    l=l.strip()
    if not l or l[0]=='#':continue
    g,part,form,col,n,b=[x.strip() for x in l.split('|')];p.setdefault(g,[]).append(dict(p=part,f=form,c=col,n=n,b=b))
w=open(d+'/words.js',encoding='utf8').read();w=w[w.index('WORDS=')+6:].rstrip().rstrip(';')
open(d+'/book.js','w',encoding='utf8').write('const BOOK=Object.assign({plants:'+json.dumps(p,ensure_ascii=False)+'},'+w+');\n')
print(sum(map(len,p.values())),'plants')
