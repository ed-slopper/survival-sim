import sys
D='/home/user/game-plan/one-plant-next/LANDS/'
def ed(f,*prs):
    s=open(D+f,encoding='utf8').read()
    for a,b in prs:
        assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
    open(D+f,'w',encoding='utf8').write(s)
