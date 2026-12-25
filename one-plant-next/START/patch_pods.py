#!/usr/bin/env python3
"""Larger ripe pods and a star for a glint. After patch_pace.py: python3 patch_pods.py <game folder>. NEVER SEEN ON SCREEN YET."""
import sys
F=[]
def r(f,a,b,n=1):F.append((f,a,b,n))
# while few stand they are drawn larger, and the glint is a small star
r('src/main.js',"z:Y+1,s:q.st>2?.9:1});if(q.gl)GL.sprite(Atlas.get('seedgl',()=>{const p=new Sculpt(2,2);p.rect(0,0,2,2,'#fffbe8',{flat:1,e:1});return p.bake({line:0})}),sx-1,sy-1,{s:.5,","z:Y+1,s:q.st>2?(l.pop<14?1.5:1):1});if(q.gl)GL.sprite(Atlas.get('seedgl5',()=>{const p=new Sculpt(7,7);p.rect(3,0,1,7,'#fff3c4',{flat:1,e:1});p.rect(0,3,7,1,'#fff3c4',{flat:1,e:1});p.rect(2,2,3,3,'#fffbe8',{flat:1,e:1});return p.bake({line:0})}),sx-1,sy+1,{s:1,")
if __name__=='__main__':
    g=sys.argv[1].rstrip('/');T={};bad=0
    for f,a,b,n in F:
        t=T.setdefault(f,open(g+'/'+f,encoding='utf-8').read());c=t.count(a)if isinstance(a,str)else len(a.findall(t))
        if c!=n:print('NOT FOUND' if not c else 'COUNT',f,c,'for',n,str(a)[:90]);bad+=1
        T[f]=t.replace(a,b)if isinstance(a,str)else a.sub(lambda m:b,t)
    if bad:sys.exit('nothing written')
    for f,t in T.items():open(g+'/'+f,'w',encoding='utf-8').write(t)
    print('patch_pods:',len(F),'places')
