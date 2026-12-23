# py cup_fix.py <game folder>: no sprout under the mouse with nothing to plant; cupped hands over the spring; water carried bent over
import sys
D=sys.argv[1]+'/src/'
def edit(f,*rs):
    s=open(D+f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(D+f,'w',encoding='utf8',newline='').write(s)
edit('soil.js',("aims(){return G.tool==='seed'||G.tool==='trim'||G.tool==='charm'||",
 "aims(){if(G.cup>0)return false;const t=G.inv.trims.length>0;return G.tool==='seed'?!!G.sprig||t||seedCount()>0:G.tool==='trim'?t:G.tool==='charm'?G.inv.charm>0:"))
edit('water.js',
 ("if(n<=1)G.cup=70;","if(n<=1){G.cup=FULL;lx=null;G.stat.cups=(G.stat.cups||0)+1}"),
 ("const hands=()=>G.cup>0?1:0;","""const hands=()=>G.cup>0?1:0;
// what two hands hold runs out between the fingers: slowly when you stand, a little with every step. About eleven steps, then the hands are shaken dry
const FULL=70,FLICK=.95;let lx=null,ly=0,fk=-9;
const flicking=()=>{const u=G.time-fk;return u>=0&&u<FLICK},pace=()=>flicking()?0:G.cup>0?.5:1,left=()=>G.cup>FULL*.62?3:G.cup>FULL*.28?2:1;
const pose=()=>flicking()?'flick'+(fl((G.time-fk)*9)%2):G.cup>0&&!(G.me.sw>0)?'cup'+left():'';
const where=()=>{const m=G.me,s=rnd()<.5?-1:1;return m.dir===2?[m.x+(m.flip?-.55:.55),m.y+.06,.62]:[m.x+s*(.28+rnd()*.14),m.y+(m.dir===1?-.1:.25),1.05]};
function gone(){G.cup=0;fk=G.time;const m=G.me;m.go=null;m.vx=m.vy=0;Juice.noise({f:1700,d:.13,v:.03,q:.6});Juice.noise({f:2100,d:.12,v:.025,q:.6,at:.24})}"""),
 ("function tick(l0,dt){if(G.cup>0){G.cup=G.cup-dt;if((dT-=dt)<0){dT=.5+rnd()*1.2;if(G.me)Juice.bit({x:G.me.x+(rnd()-.5)*.3,y:G.me.y+.05,z:.6,vx:0,vy:0,vz:0,g:13,c:'#8fd0dc',w:1,l:.5,d:1})}if(G.cup<=0)G.cup=0}",
  """function tick(l0,dt){if(G.cup>0&&G.me){const m=G.me,d=lx===null?0:Math.hypot(m.x-lx,m.y-ly);lx=m.x;ly=m.y;G.cup-=dt+(d<2?d*5.4:0);if((dT-=dt*(m.mv?3:1))<0){dT=.3+rnd()*.7;const[x,y,z]=where();Juice.bit({x:x+(rnd()-.5)*.16,y,z,vx:0,vy:0,vz:0,g:13,c:rnd()<.3?'#dff6f8':'#8fd0dc',w:1,l:.5,d:1})}if(G.cup<=0)gone()}else lx=null;
 if(flicking()&&rnd()<dt*34){const m=G.me,s=rnd()<.5?-1:1;Juice.bit({x:m.x+s*.42,y:m.y+.05,z:.75,vx:s*(.8+rnd()*1.6),vy:(rnd()-.5)*.8,vz:.6+rnd()*1.4,g:12,c:rnd()<.4?'#dff6f8':'#8fd0dc',w:1,l:.5,d:1})}"""),
 (" cup:()=>{const p=new Sculpt(7,4);p.rect(1,0,5,1,C[2],{flat:1,e:.1});p.rect(0,1,7,1,C[1],{flat:1});p.rect(1,2,5,1,C[0],{flat:1});p.px(2,0,C[4],0,{e:.3});return p.bake({line:0})}};",
  """ // two open hands with water in them, over the spring while yours are empty
 sign:()=>{const o='#2a1420',p=new Sculpt(23,21),R=['......w.w......','...wWWWWWWWw...','.nnBBBBBBBBBnn.','nHHnbbbbbbbnHHn','nHhHnnnnnnnHhHn','nhHHHHhnhHHHHhn','.nhhHHHnHHHhhn.','...nnhhnhhnn...'],K={n:'#6a3428',H:'#f0b48a',h:'#d08a62',b:'#4a9fc0',B:'#6cc4e0',w:'#4a9fc0',W:'#a4e2f2'};for(let y=0;y<16;y++)for(let x=0;x<23;x++){const q=Math.hypot(mx(0,ab(x-11)-7.6),mx(0,ab(y-7.5)-4.1));if(q<3.5)p.px(x,y,q>2.4?o:'#fff6dc',.35)}for(let y=0;y<4;y++)for(let x=-4+y;x<=4-y;x++)p.px(11+x,15+y,ab(x)>2-y?o:'#fff6dc',.35);R.forEach((r,y)=>[...r].forEach((c,x)=>{if(K[c])p.px(4+x,4+y,K[c],.35)}));return p.bake({line:0})},
 drop:()=>{const R=['...o...','..oWo..','..oBo..','.oWBBo.','oWBBBBo','oWBBBbo','obBBbbo','.obbbo.','..ooo..'],K={o:'#20364a',W:'#dff6f8',B:'#7cc6d6',b:'#57a3b8'},p=new Sculpt(7,9);R.forEach((r,y)=>[...r].forEach((c,x)=>{if(K[c])p.px(x,y,K[c],0,{e:.3})}));return p.bake({line:0})}};
// empty hands near a spring: the picture of what they could do. It stays away once you have done it a few times, unless you point at the water
function sign(l,s,t){const m=G.me,o=Game.over;if(!m||G.deep||G.sprig||Game.demo||Game.busy||UI.open||UI.talking||flicking())return;
 if(G.cup>0){if(o&&!l.water[o.i]&&!l.solid[o.i]&&!Game.thing(o))GL.sprite(Atlas.get('wa_drop',A.drop),(o.x+.5)*TS,(o.y+.5)*TS+rd(Math.sin(t*4)),{sink:0,flat:1,z:1e6,glow:.6,a:Game.reach(o.x+.5,o.y+.7)?1:.6});return}
 if(vesselOn())return;for(const q of s.sp){const X=q.x+.5,Y=q.y+.6,d=Math.hypot(m.x-X,m.y-Y),on=o&&Math.abs(o.wx-X)<1.1&&o.wy<Y+.8&&o.wy>Y-3.2;if(d>9||!on&&!(d<5&&(G.stat.cups||0)<6))continue;
  const k=on?1.18:1;GL.sprite(Atlas.get('wa_sign',A.sign),X*TS,(Y-1.95)*TS-q.p*8+rd(Math.sin(t*3)*1.4),{sink:0,flat:1,z:1e6,glow:on?.9:.7,sx:k,sy:k})}}
const vesselOn=()=>G.tool==='can'||!/^(seed|hand|trim|axe|wood|)$/.test(G.tool||'');"""),
 (" if(G.cup>0&&G.me&&!G.deep){const m=G.me;GL.sprite(Atlas.get('wa_cup',A.cup),m.x*TS+(m.dir===2?(m.flip?-6:6):0),(m.y-.66)*TS+(m.mv&&fl(m.step)%2?-1:0),{sink:0,flat:1,z:m.y*TS+(m.dir===1?-2:4)})}\n".replace('\n',''),
  " sign(l,s,t);"),
 ("return{K,on,of,scoop,pour,hands,","return{K,on,of,scoop,pour,hands,pace,pose,flicking,"))
edit('main.js',
 ("(typeof Drain!=='undefined'?Drain.step():1)*G.speed","(typeof Drain!=='undefined'?Drain.step():1)*(typeof Water!=='undefined'?Water.pace():1)*G.speed"),
 ("q=Math.hypot(g.x-m.x,g.y-m.y);g.t+=dt;","q=Math.hypot(g.x-m.x,g.y-m.y);g.t+=dt*(G.cup>0?.5:1);"),
 (":Chop.pose()||Wild.pose()||",":typeof Water!=='undefined'&&Water.pose()||Chop.pose()||Wild.pose()||"),
 ("||pose==='carry'?1:0,lk","||pose==='carry'||/^(cup|flick)/.test(pose)?1:0,lk"))
# the icon over the spring is part of the spring for a tap
edit('start.js',("for(let v=-1;v<3;v++)for(let u=-1;u<2;u++){const X=o.x+u","for(let v=-1;v<4;v++)for(let u=-1;u<2;u++){const X=o.x+u"),
 ("c>-1.6&&c<.8&&d<bd","c>-2.8&&c<.8&&d<bd"))
# the axe: seen only while it swings; one click on a grown plant takes a trimming, the next goes for the trunk
edit('chop.js',
 (" if(G.tool==='axe'&&G.gear.axe&&!Game.demo&&"," if(this.sw&&G.tool==='axe'&&G.gear.axe&&!Game.demo&&"),
 (" use(k,o,first){if(!o)return;const l=L();if(l!==G.land)return;const T=this.thing(o,l);",""" // which grown plant under the hand would give a trimming now. All others are left to the older ways
 clip(o,l){if(l.deep||G.inv.trims.length>=G.pocket)return-1;const q=this.find(o,l);let i=-1;if(q){if(q.i!==undefined)i=q.i;else if(q.T&&q.T.k==='live'&&!q.T.n.length)i=q.T.i;else return-1}else for(const j of[o.i,o.i+l.W])if(i<0&&l.live[j]&&!l.solid[j])i=j;return i>=0&&l.live[i]&&!l.can[i]&&Plant.grown(i)&&(!q&&(!G.tools||G.tools.snips)||Start.cutAt(l,i,1))?i:-1},
 snip(l,i,o){const m=G.me,x=i%l.W+.5,y=(i/l.W|0)+.88,sd=m.x<x?-1:1;if(!Game.reach(x,y,o?2.4:3.1)){if(!o)return;Game.walk(o,x+sd*.95,y+.1);if(m.go){m.go.none=1;this.want={i,go:m.go}}return}this.one=1;this.sw={t:0,clip:i,hi:1,f:-sd,go:[x+sd*.95,y+.06]};m.dir=2;m.flip=sd>0;m.aim=sd<0?0:Math.PI;m.sw=.36;m.swT=G.time;m.go=null;Juice.sound('swing')},
 clipped(l,s){const i=s.clip;if(!l.live[i]||!Plant.grown(i))return;const x=i%l.W,y=i/l.W|0,q=this.find({x,y,i,wx:x+.5,wy:y+.6},l),tall=!!q&&(q.i===i||!!q.T&&q.T.i===i),lim=tall||G.tools&&!G.tools.snips;if(lim&&!Start.cutAt(l,i))return;const a=l.age[i];Plant.trim(i);if(tall)l.age[i]=a;else if(lim)l.age[i]=a>36?a-6:4;Juice.sound('chop',0)},
 use(k,o,first){if(!o)return;const l=L();if(l!==G.land)return;
  if(k==='axe'){if(!first&&this.one)return;if(first&&!this.sw&&!(G.me.sw>0)){this.one=0;this.want=null;const i=this.clip(o,l);if(i>=0){this.snip(l,i,o);return}}}
  const T=this.thing(o,l);"""),
 ("l.ex.chop.own))this.left(l);const s=this.sw;","l.ex.chop.own))this.left(l);{const w=this.want;if(w&&m.go!==w.go){this.want=null;if(!m.go&&G.tool==='axe'&&!this.sw&&!(m.sw>0)&&l.live[w.i])this.snip(l,w.i)}}const s=this.sw;"),
 ("if(t0<.17&&s.t>=.17)this.hit(l,s);","if(t0<.17&&s.t>=.17){if(s.clip!==undefined)this.clipped(l,s);else this.hit(l,s)}"),
 ("T&&T.n.length?'Half cut':'Cut it down')","T&&T.n.length?'Half cut':this.clip(o,l)>=0?'Cut a trimming':'Cut it down')"))
edit('tapgo.js',("!(k==='axe'&&Chop.thing(o,l))","!(k==='axe'&&(Chop.thing(o,l)||Chop.clip(o,l)>=0))"))
edit('start.js',("function cutAt(l,i){","function cutAt(l,i,ask){"),("x.ct.some(q=>q[0]===i))return false;x.ct.push","x.ct.some(q=>q[0]===i))return false;if(ask)return true;x.ct.push"))
edit('figures.js',
 ("(b.stoop*.4)+Math.abs(p.lean||0)*.3)","(b.stoop*.4)+Math.abs(p.lean||0)*.3+(p.ty||0))"),
 ("act==='carry'||act==='lift')?fr:null","act==='carry'||act==='lift'||act==='cup')?fr:null"),
 ("'low','give'].includes(act)","'low','give','cup','flick'].includes(act)"),
 (" if(act==='low'){p.dy",""" // water in two hands: bent over it, eyes on it. n 1 to 3: how much is left. Drawn with the hands, so it can never float
 if(act==='cup'){const n=o.cup||3,y=-(b.leg+b.tor)+17.5*ka;p.dy=2.4;if(side){p.lean=5.4;p.ty=3;p.hip=-1.6;p.hx=1.4;p.hy=2.2;p.aL=[5.6,9.2];p.aR=[7.2,9.2];hn.L=hn.R='flat'}else{p.ty=back?2.6:3;p.hy=back?2.4:3;p.hL=[-2.6,y-3.4];p.hR=[2.8,y-3.4];hn.L=hn.R=back?'none':'flat'}
  if(!back)jobs.push(['top',s=>{const g=gone.arm,h=side?add(s.armL.H,.8,0):g?s.armL.H:mid(s.armL.H,s.armR.H,.5),x=Math.round(h[0]),y=Math.round(h[1])-2,w=side?2:3,q=(a,b,c)=>f.px(x+a,y+b,c,3);for(let a=-w+(n<2);a<=w-(n<2);a++){q(a,0,n>1?'#93d3dd':'#57a3b8');if(n>1&&Math.abs(a)<w)q(a,1,'#57a3b8');if(n>2&&Math.abs(a)<w)q(a,-1,'#93d3dd')}q(-1,n>2?-1:0,'#dff6f8')}])}
 // nothing left: up straight again and the hands shaken dry
 if(act==='flick'){const u=F%2;if(side){p.aL=u?[7.6,8.4]:[4.2,11];p.aR=u?[4.6,10.6]:[8,7.8]}else{p.aL=u?[-6.4,8]:[-3.4,11];p.aR=u?[6.4,8]:[3.4,11]}hn.L=hn.R=back?'rest':'open'}
 if(act==='low'){p.dy"""),
 ("}else if(act==='carry'){p.hL=[-4.2,-st-6]","}else if(act==='carry'||act==='cup'){p.hL=[-4.2,-st-6]"),
 ("else if(act==='carry'||act==='lift'){}else fr=n;","else if(act==='carry'||act==='lift'){}else if(act==='cup')o={...o,cup:n};else fr=n;"))
