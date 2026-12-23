# the day's work in small pieces: while somebody is awake, a few thousandths of a second in each frame. Asleep, or before a save, all in one go
import sys
g=sys.argv[1];miss=0
def sub(f,*ps):
    global miss
    p=g+'/src/'+f;t=open(p).read()
    for a,b in ps:
        if t.count(a)!=1: print('!!',f,t.count(a),a[:90]);miss+=1
        else: t=t.replace(a,b)
    open(p,'w').write(t)
sub('water.js',
 ("function damp(l,s,b=1,all){","const run_=g=>{while(!g.next().done);};function*eachG(l,s,L,f){for(let a=0;a<L.length;a+=400){each4(l,s,L.slice(a,a+400),f);yield}}\nfunction damp(l,s,b,all){run_(dampG(l,s,b,all))}\nfunction*dampG(l,s,b=1,all){"),
 ("grid(l,s);const lk=liking(l,s),L=s._list","grid(l,s);yield;const lk=liking(l,s),L=s._list"),
 (" each4(l,s,L,(i,x,y)=>{T[i]="," yield*eachG(l,s,L,(i,x,y)=>{T[i]="),
 ("for(let k=0;k<4;k++){ch=0;for(let q=0;q<w.length;q++)sq(w[q]);if(!ch)break;ch=0;for(let q=w.length-1;q>=0;q--)sq(w[q]);if(!ch)break}","for(let k=0;k<4;k++){ch=0;for(let q=0;q<w.length;q++){sq(w[q]);if(q%250===249)yield}yield;if(!ch)break;ch=0;for(let q=w.length-1;q>=0;q--){sq(w[q]);if(q%250===249)yield}yield;if(!ch)break}"),
 ("let n=0;each4(l,s,L,i=>{const t=mn(1,T[i])","let n=0;yield*eachG(l,s,L,i=>{const t=mn(1,T[i])"),
 ("function morning(l){const s=of(l);","function morning(l){run_(morningG(l))}\nfunction*morningG(l){const s=of(l);"),
 (" big=mx(big,stream(l,s));"," yield;big=mx(big,stream(l,s));yield;"),
 ("bring(l,s);flowTo(l,s,.35);s._seen=0;damp(l,s,1);wetten(l,s);l.dirty=true}","bring(l,s);flowTo(l,s,.35);s._seen=0;yield;yield*dampG(l,s,1);wetten(l,s);l.dirty=true}"),
 ("life,morning,tick,","life,morning,morningG,tick,"),
 ("function earth(l,b=1){","function earth(l,b){run_(earthG(l,b))}\nfunction*earthG(l,b=1){"),
 (" each4(l,s,s._list,(i,x,y)=>{if(lip.has(i)"," yield*eachG(l,s,s._list,(i,x,y)=>{if(lip.has(i)"),
 (" P.step=function(b=1){if(!on(this))"," P.waterG=function*(k){const s=of(this);s._b=k;yield*dampG(this,s,k);wetten(this,s);yield;return K.spread};P.earthG=function*(k){yield*earthG(this,k)};\n P.step=function(b=1){if(!on(this))"))
sub('world.js',
 (" step(boost=1){"," step(boost){for(const _ of this.baseG(boost));}\n *baseG(boost=1){"),
 ("for(let i=0;i<N;i++){const id=this.live[i];if(!id)continue;const s=S[id-1],m=this.miss(i,s)","for(let i=0;i<N;i++){if(i%6000===5999)yield;const id=this.live[i];if(!id)continue;const s=S[id-1];if(!s)continue;const m=this.miss(i,s)"),
 ("for(let q=0;q<born.length;q+=2){","yield;for(let q=0;q<born.length;q+=2){if(q%3000===2998)yield;"),
 # the same sum, row by row, and none where nothing grows
 ("for(let y=1;y<this.H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;g[i]=clamp((raw[i]*2.2+raw[i-1]+raw[i+1]+raw[i-W]+raw[i+W]+(raw[i-W-1]+raw[i-W+1]+raw[i+W-1]+raw[i+W+1])*.5)/5)}",
  "const H=this.H,sm=this._sum||(this._sum=new Float32Array(N)),has=this._has||(this._has=new Uint8Array(H));for(let y=0;y<H;y++){let v=0;const o=y*W;for(let x=0;x<W;x++)if(raw[o+x]){v=1;break}if(v)for(let x=1;x<W-1;x++)sm[o+x]=raw[o+x-1]+2*raw[o+x]+raw[o+x+1];else if(has[y])sm.fill(0,o,o+W);has[y]=v}for(let y=1;y<H-1;y++){const o=y*W;if(!has[y]&&!has[y-1]&&!has[y+1]){g.fill(0,o+1,o+W-1);continue}for(let i=o+1,e=o+W-1;i<e;i++){const v=(.5*(sm[i-W]+sm[i+W])+sm[i]+.2*raw[i])*.2;g[i]=v>1?1:v}}"))
sub('guild.js',("P.step=function(b=1){const r=st.call(this,b)","P.guildWork=function(){if(on(this))work(this)};P.step=function(b=1){const r=st.call(this,b)"))
sub('season.js',
 ("function run(l,s,to,quiet){","function run(l,s,to,quiet){for(const _ of runG(l,s,to,quiet));}\nfunction*runG(l,s,to,quiet){"),
 ("strip(l,s,w,h,0,l.N);sums(l,s,w,h);cover(l,s);","for(let a=0;a<l.N;a+=l.W*60){strip(l,s,w,h,a,Math.min(l.N,a+l.W*60));yield}sums(l,s,w,h);cover(l,s);yield;"),
 ("function dawn(l0){","function dawn(l0){const g=dawnG(l0);let r;while(!(r=g.next()).done);return r.value}\nfunction*dawnG(l0){"),
 ("if(T>s.T)run(l,s,T);const w=calc(","if(T>s.T)yield*runG(l,s,T);const w=calc("),
 (" heat(l,s);sweepSteps(l,s);figures(l,s);"," yield;heat(l,s);yield;sweepSteps(l,s);figures(l,s);yield;"),
 ("fruitNow,dawn,tick,","fruitNow,dawn,dawnG,tick,"))
F='forest.js'
sub(F,
 ("const settle=(l,first)=>{","const settle=(l,first)=>{for(const _ of settleG(l,first));};\nconst settleG=function*(l,first){"),
 ("l._fd=blur(l,blur(l,l._fm,2),2);if(first)","yield;const b1=blur(l,l._fm,2);yield;l._fd=blur(l,b1,2);yield;if(first)"),
 ("else sprout(l);if(!l._logs||first||G.day%3===0){l._logs=[];mark(l);logs(l)}mark(l);safe(l);","else sprout(l);yield;if(!l._logs||first||G.day%3===0){l._logs=[];mark(l);logs(l)}mark(l);yield;safe(l);yield;"),
 (" shade(l);f.d=G.day;f.m=b64(l._fm);"," yield;shade(l);yield;f.d=G.day;f.m=b64(l._fm);"),
 ("me.morning=l=>{if(!l.live||l.deep)return;if(!l._fm)return ready(l);","me.morning=l=>{for(const _ of me.morningG(l));};\nme.morningG=function*(l){if(!l.live||l.deep)return;if(!l._fm)return ready(l);"),
 ("if(!l._cam)l._cam=0;settle(l)}","yield;if(!l._cam)l._cam=0;yield*settleG(l)}"))
sub('mutate.js',
 ("function morning(l){stray(l);creep(l);","function morning(l){for(const _ of morningG(l));}\nfunction*morningG(l){stray(l);yield;creep(l);yield;"),
 ("thin(l);const a=duds(l);","thin(l);yield;const a=duds(l);"),
 ("init,morning,draw,plot,odds","init,morning,morningG,draw,plot,odds"))
W="popOf(l),r=this.nature(p,l.part,w.met);"
sub('wild.js',
 (" morning(land){"," morning(land){for(const _ of this.morningG(land));},\n *morningG(land){"),
 (W,W+"yield;"),("this.bullDay(l,r);this.forage(l);","yield;this.bullDay(l,r);yield;this.forage(l);yield;"),("this.settle(l);this.nightTrails(l)}","yield;this.settle(l);yield;yield*this.trailsG(l)}"),
 (" nightTrails(l){"," nightTrails(l){for(const _ of this.trailsG(l));},\n *trailsG(l){"),
 ("const p=Game.path?Game.path(l,Math.floor(from[0])","const p=Game.path&&Math.hypot(a.x-from[0],a.y-from[1])<50?Game.path(l,Math.floor(from[0])"),
 ("done[a.k]=1;c++;const from","done[a.k]=1;c++;yield;const from"))
sub('flora.js',("me.morning=l=>{const p=","me.morning=l=>{for(const _ of me.morningG(l));};\nme.morningG=function*(l){const p="),("if(OLDW())Forest.morning(l)};","if(OLDW())yield*Forest.morningG(l)};"))
# snow lies on the crown of a great tree, not across its trunk
sub('weather.js',("const up=!o.flat||o.canopy||/^fo_/.test(c.n);","const up=(!o.flat||o.canopy||/^fo_/.test(c.n))&&!/^fo_t/.test(c.n);"))
sub('forest.js',("lerp(58,GL.h*.5,smooth(","lerp(58,GL.h*.36,smooth("))
sub('main.js',
 ("if(l.dirty||GL.land!==l)l.upload();","if(GL.land!==l||l.dirty&&Start.mayShow())l.upload();"),
 ("newDay(){G.day++;const l=G.land;","newDay(){Start.flush();for(const _ of this.dayG());},*dayG(){G.day++;const l=G.land;"),
 ("if(x!==l&&x.pop&&G.day%2===0)x.step(.5);Seeds.rot(l);Season.dawn(l);Parts.morning(l);Beasts.morning(l);Ships.morning();Plant.morning(l);each('morning',l);",
  "if(x!==l&&x.pop&&G.day%2===0){yield*Start.stepG(x,.5);yield}yield;Seeds.rot(l);yield*Season.dawnG(l);Parts.morning(l);yield;Beasts.morning(l);Ships.morning();Plant.morning(l);yield;for(const m of MODS())if(m){Start.mark(m);if(m.morningG)yield*m.morningG(l);else if(m.morning)m.morning(l);yield}"),
 ("l.hideFind();l.count();l.hist","l.hideFind();yield;l.count();l.hist"),
 ("if(h0<6&&G.hour>=6&&h0>0)this.newDay();","if(h0<6&&G.hour>=6&&h0>0)Start.soon(this.dayG());"),
 ("{sur.st=stp;sur.step();this.checks()}","{sur.st=stp;Start.soon(Start.stepG(sur));Start.soon([()=>this.checks()])}"),
 ("sleep(){if(this.busy)return;","sleep(){if(this.busy)return;Start.flush();"),
 ("descend(d){if(this.busy)return;","descend(d){if(this.busy)return;Start.flush();"),
 ("travel(to,s){","travel(to,s){Start.flush();"),
 ("save(){if(this.demo||!G.land)return;","save(){if(this.demo||!G.land)return;Start.flush();"),
 ("setInterval(()=>{if(Game.demo||Game.busy||Game.manual||","setInterval(()=>{if(Start.working()||Game.demo||Game.busy||Game.manual||"),("(typeof Trip!=='undefined'&&Trip.on))return;Game.save()},60000)","(typeof Trip!=='undefined'&&Trip.on))return;Start.keepSoon()},60000)"))
print('SLICES faults',miss)
