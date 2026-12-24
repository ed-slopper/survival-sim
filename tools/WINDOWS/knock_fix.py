import sys,shutil
C=sys.argv[1];D=C+'/src/';shutil.copy('knock.js',D+'knock.js')
def edit(f,*rs):
    s=open(f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s)
edit(C+'/index.html',("<script src=src/stomp.js></script>","<script src=src/knock.js></script><script src=src/stomp.js></script>"))
edit(D+'chop.js',("this.sw={t:0,air:1,hi:1,f:sgn(o.wx-G.me.x)};","{const m=G.me,Kn=typeof Knock!=='undefined'?Knock:null;let k=Kn&&Game.reach(o.wx,o.wy,2)?Kn.at(o,l):null;if(Kn&&!k){const wx=m.x+Math.cos(m.aim)*1.1,wy=m.y-.2+Math.sin(m.aim)*.9;if(l.in(wx,wy)){k=Kn.at({x:Math.floor(wx),y:Math.floor(wy),i:l.I(wx,wy),wx,wy},l);if(k&&(k.flat||k.k==='plant'))k=null}}this.sw={t:0,air:1,hi:1,f:sgn(o.wx-m.x),k,low:!!k&&(k.flat||/water|pebble|plant|fire/.test(k.k)||k.p&&k.p.t==='rock')}}"),
 ("if(s.air)return;","if(s.air){if(s.k&&Knock.hit(s.k,l,'axe'))s.hard=1;return}"),
 ("(s.log||s.st?'hew':'chop')+(","(s.log||s.st||s.low?'hew':'chop')+(s.hard&&s.t>.25?s.t<.34?2:4:"))
# bare tools that scrape: a stone answers like a stone
edit(D+'start.js',(" if(rk){rk.hit=G.time;"," if(rk){rk.hit=G.time;if(need<=3&&typeof Knock!=='undefined')Knock.hit({k:'stone',x:rk.x,y:rk.y-.2,p:rk},l,'axe');"))
edit(D+'stomp.js',
 ("A short press is what it always was.","Other things take it their own way (knock.js). A short press is what it always was."),
 ("The first plant is never one, and a trunk is work for an axe","A trunk is work for an axe"),
 ("if(i<0||i===l.homeI||l.can[i]","if(i<0||l.can[i]"),
 ("const spot=(l,i)=>","""// anything else a foot can come down on: stones, wood, puddles, bare ground. Where hands can dig, holding still digs
const other=(o,l)=>{if(!o||!l||l.deep||l!==G.land)return null;const q=Knock.at(o,l);if(!q||q.T||q.wall||q.k==='plant'||q.p&&/church|face|column|window|deadtree|wfront|wside|fire|chest|ladder/.test(q.p.t))return null;if(q.k==='earth'&&!Care.still(l,o))return null;if((q.flat||q.k==='water')&&!Game.reach(q.x,q.y,1.9))return null;return q};
// the first plant gone: the nearest one is home now. If it was the last of all, its root lives on and a sprout comes out when the ground has settled
const home=l=>{if(l.n&&typeof Drain!=='undefined'&&Drain.hold(l))return 0;const W=l.W,h=l.homeI;let b=-1,bd=1e9;for(let i=0;i<l.N;i++)if(l.live[i]&&i!==h){const d=(i%W-h%W)**2+((i/W|0)-(h/W|0))**2;if(d<bd){bd=d;b=i}}if(b>=0){l.homeI=b;l.plantAt=[b%W,b/W|0];Start.stOf(l).home=b;l.root[b]=255;return 0}l.live[h]=G.species[0].id;l.age[h]=0;l.root[h]=255;return 1};
const under=(l,i)=>{for(const q of flat)if(q.last===i+1&&q.l===l&&G.time-q.t<13&&G.time>=q.t)return true;return false};
const spot=(l,i)=>"""),
 ("function start(l,i){const m=G.me,f=spot(l,i)","function start(l,i,q){const m=G.me,f=q||spot(l,i),r=q&&!q.flat?q.w+.1:.58"),
 ("const x=f.x+d*.58,","const x=f.x+d*r,"),
 ("s={l,i,t:0,","s={l,i,q,t:0,"),
 ("Juice.sound('legup');return}h=null}","Juice.sound('legup');return}const z=h;h=null;if(z&&z.q&&z.q.k==='water'){Game.over=z.o;z.was.call(Game,true)}}"),
 ("function land(){const{l,i,fx,fy}=s,","function land(){if(s.q){s.hit=s.t;h=null;Knock.hit(s.q,s.l,'foot');s.end=s.q.k==='earth'||s.q.k==='pebble'?0:.42;return}const{l,i,fx,fy}=s,"),
 ("l.count();l.dirty=true;","if(i===l.homeI&&home(l))flat[flat.length-1].last=i+1;l.count();l.dirty=true;"),
 ("mvd||!empty()||!(l.live[h.i]||l.plots.has(h.i))","mvd||!empty()||!h.q&&!(l.live[h.i]||l.plots.has(h.i))"),
 ("const f=spot(l,h.i);if(!m.go","const f=h.q||spot(l,h.i);if(!m.go"),
 ("start(l,h.i);else","start(l,h.i,h.q);else"),
 ("if(q.t<TAP&&!s)","if((q.t<TAP||q.q&&q.q.k==='water')&&!s)"),
 (" const u=s.t-s.hit,n="," if(s.end){if(s.t-s.hit>s.end)s=null;return}\n const u=s.t-s.hit,n="),
 ("+(u<.3?4:","+(s.end?u<.12?4:7:u<.3?4:"),
 ("if(i>=0){h={i,o,t:0,was:click};","const q=i<0?other(o,l):null;if(i>=0||q){h={i,q,o,t:0,was:click};"),
 ("return{tick,","return{under,other,tick,"))
