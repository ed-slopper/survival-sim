import sys
f=sys.argv[1]+'/src/ways.js';s=open(f,encoding='utf8',newline='').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b)
r("d:mn(.24,r*.017+mn(.07,q*.006))}}","d:mn(.24,r*.017+mn(.11,q*.01))}}\n// where rain has stood at its foot the ground there turns soft, a little more each day: something can be planted, and its roots go in\nfunction soak(l){const T=l.throat,W=l.W,w=typeof Water!=='undefined'&&Water.of?Water.of(l):null;for(let b=-5;b<6;b++)for(let a=0;a<4;a++){if(Math.hypot(a*.9,b*.75)+vnoise(a*1.7+b,l.seed%41)*1.6>4.2)continue;const i=l.I(PX+PW+a,rd(T.c(PX+PW)+1)+b);if(l.solid[i]||l.water[i]||l.floor[i]||l.soil[i]>=.56)continue;l.soil[i]=mn(.56,l.soil[i]+.14);if(w&&w._s0)w._s0[i]=mx(w._s0[i],l.soil[i])}}")
r("if(f.d<=0)continue;","if(f.d<=0)continue;if(f.q>3)soak(x);")
open(f,'w',encoding='utf8',newline='').write(s)
