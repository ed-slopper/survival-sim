# HERD into the join, last. python3 herd.py <game folder>
import sys
g=sys.argv[1];P='/home/user/game-plan/pocket/src/';miss=0
def cp(f,ps):
    global miss
    t=open(P+f).read()
    for a,b in ps:
        if t.count(a)!=1: print('!!',f,t.count(a),a[:70]);miss+=1
        else: t=t.replace(a,b)
    open(g+'/src/'+f,'w').write(t)
cp('herd.js',[
 # nothing falls on a young plant, none is set back, and the cuttings somebody looks after are not eaten
 ("||l.busy[i]||l.plots.has(i))return;h.d.push(","||l.busy[i]||Herd.young(l,x,y))return;h.d.push("),
 ("if(l.live[i]&&l.age[i]<6&&i!=l.homeI&&k){l.age[i]=0;l.dirtyCount=1}",""),
 ("if(l.age[i]>14&&i!=l.homeI&&!l.root[i])l.age[i]-=2","if(l.age[i]>60&&i!=l.homeI&&!l.root[i]&&!(l._tn&&l._tn.has(i)))l.age[i]-=2"),
 # they step round a plot and a young cutting
 ("!free(l,a.x+c*.7,a.y+n*.45)||","!free(l,a.x+c*.7,a.y+n*.45)||tender(l,a.x+c*.5,a.y+n*.4)&&!tender(l,a.x,a.y)||"),
 ("const spot=(l,x,y,r,f)=>","const tender=(l,x,y)=>{const i=l.I(x,y);return l.plots.has(i)||!!l.live[i]&&l.age[i]<12&&(l.part||0)<.02||!!(l._tn&&l._tn.has(i)&&l.age[i]<25)},young=(l,x,y)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(l.in(x+a,y+b)&&tender(l,x+a,y+b))return true;return false};\nconst spot=(l,x,y,r,f)=>"),
 # new ones come out of the far end of the ravine, on the same floor as the home, not down a wall
 ("for(let t=0;t<200;t++){const v=R.int(3),x=v?v>1?4+rnd()*(W-8):W-3.5:3.5,y=v>1?H-4.5:6+rnd()*(H-12);if(","for(let t=0;t<900;t++){const v=R.int(3),u=l.v3?rnd()*TAU:0,x=l.v3?l.home[0]+cos(u)*(24+rnd()*44):v?v>1?4+rnd()*(W-8):W-3.5:3.5,y=l.v3?l.home[1]+sin(u)*(20+rnd()*30):v>1?H-4.5:6+rnd()*(H-12);if(l.v3&&(!l.in(x,y)||l.wall[l.I(x,y)]!==l.wall[l.homeI]))continue;if("),
 ("return{K,","return{young,K,")])
cp('seedbook.js',[
 # only without a model
 ("take(p,c){if(this.on&&(this.pool[this.key(p,c)]||[])[0])return","take(p,c){if(this.on)return"),
 ("roll(p,c,k){return roll(","roll(p,c,k){return !this.on&&roll("),
 ("made(p,c,k,h){const b=","made(p,c,k,h){if(this.on)return M.made.apply(this,arguments);const b=")])
f=g+'/index.html';t=open(f).read();a='<script src=src/main.js></script>'
if t.count(a)!=1: print('!! index');miss+=1
else: open(f,'w').write(t.replace(a,'<script src=src/seedbook.js></script><script src=src/herd.js></script>'+a))
print('HERD faults',miss)
