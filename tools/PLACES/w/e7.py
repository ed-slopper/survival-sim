p='/home/user/game-plan/one-plant-next/PLACES/places.js';t=open(p).read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:80]);t=t.replace(a,b)
sub("if(near(X,Y,1)||spare(R,X,Y))continue;","if(s.solid[i]||s.water[i]||near(X,Y,1)||spare(R,X,Y))continue;")
sub("reduce((n,i)=>n+(s.can[i]?14:b(i)?5:0),0)","reduce((n,i)=>n+(s.can[i]?14:s.bk[i]||s.led[i]||s.wild[i]?5:b(i)?1e6:0),0)")
sub("if(s.solid[j]||s.water[j]){s.solid[j]=s.can","if(s.can[j]||s.bk[j]||s.led[j]||s.wild[j]){s.solid[j]=s.can")
sub("t:[[1,.55,4,5],[2,.7,4,3],[3,.86,3,3]],led:[9,.0,.55,.36]","t:[[1,.55,3,4],[2,.8,3,3],[3,.86,3,3]],led:[9,.0,.5,.3]")
open(p,'w').write(t)
p='/home/user/game-plan/one-plant-next/PLACES/patch.py';t=open(p).read()
sub('''sub(V," // ---- placing things\\n"," if("+P+"PL)Places.eat(s,v,seed);\\n // ---- placing things\\n")''','''sub(V," // ---- order of work:"," if("+P+"PL){Places.eat(s,v,seed);B.re()}\\n // ---- order of work:")''')
open(p,'w').write(t)
