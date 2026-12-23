import re
r=lambda f:open('v2/'+f).read() if False else open(f).read()
def sub(s,a,b,n=1):
    assert s.count(a)>=1,(a[:70]); return s.replace(a,b)
# ---- sentences
s=r('sent2.js')
i=s.index('dawn|at first'); j=s.index('water|% slosh')
AT='''dawn|at first light;as the sun comes up
dusk|at dusk;as the light goes
night|after dark;in the night
rain|in the rain;when it rains
frost|in hard frost;when it freezes
gust|in a gust;when the wind gets up
passer-by|when you walk past;as you go by
touched|when you touch it;if you brush against it
watered|when you water it;after a can of water
pushed|if you give it a shove
note heard|if somebody whistles
picked up|when you take a cutting
fired|when you fire it
noon|at midday;in full sun
'''
s=s[:i]+AT+s[j:]
s=sub(s,"TRAIT=T(`","at=k=>SEEN[k]?SEEN[k][0]:[low(Habit.words.on[k])],TRAIT=T(`")
s=sub(s,"w=q.on?SEEN[q.on][0]:w","w=q.on?at(q.on):w")
for k in ['salty|you taste salt on a finger that has touched it\n']: s=s
s=sub(s,"(when|if|before|after) /.test(X)","(when|if) /.test(X)")
# patience only for moments that come by themselves
s=sub(s,'_It does nothing all day, but @#|Most of the time nothing happens, but @#|Wait beside it, and @#|It takes some patience, but @#','_It does nothing all day, but @#|=Most of the time nothing happens, but @#|=Wait beside it, and @#|=It takes some patience, but @#|=Sit by it long enough, and @#|=It keeps still for hours, but @#')
s=sub(s,'It is a child of ~m, but @#','It is a child of ~m, and @#')
s=sub(s,"/^[!_^+]/","/^[!_^+=]/")
s=sub(s,"+(/dusk|night|3:14/.test(q.on)?'_':'')","+(/dusk|night|3:14/.test(q.on)?'_':'')+(/dawn|dusk|ni|:|[an] |dry|st$|wat|near|ed$/.test(q.on)&&!/^(tou|wate|pu|pi|fi)/.test(q.on)?'=':'')")
s=sub(s,"Nobody has seen it do anything yet, but *|","Nobody has seen it do anything yet, but *|All that can be said so far is that *|")
s=re.sub(r'^// ---------- sentences.*$','// ---------- sentences: when, and what one sees, hears or touches. What a habit leaves behind stands in Muse.SAID',s,flags=re.M)
open('sent3.js','w').write(s)
# ---- names
n=r('names2.js')
for l in ['silver|Pewter\n','ink|Ink;Sloe\n','half and half|Motley;Pied\n','gold edge|Brass\n','violet|Damson\n','pink|Pink']: n=sub(n,l,'')
open('names3.js','w').write(n)
h=r('hooks2.js')
h=sub(h,"f=D&&D.f||facts(","f=D&&D.f||last&&last.p===p.id&&last||facts(")
open('hooks3.js','w').write(h)
b=r('book.js')
b=sub(b,"f=last={id,","f=last={id,p:p.id,")
open('book3.js','w').write(b)
