'use strict';
// ---------- drift: small plain properties of a kind (a little hollow, a bit sour, heavier than its parent). Nobody has decided what they are for.
// The rules below are the same for every plant and only speak of matter: wind over a hollow stem, weight on a shallow root, sun on a shiny leaf.
// What comes of it when several meet, in one plant or between neighbours, is up to the garden.
const Drift=(()=>{
// [part, more of it, less of it, name when more, name when less, how readily it shows up]. Without a word for less it stops at nothing
const P={hollow:['The stem is','hollow','dense','Hollow','Dense',1.3],heavy:['The stem is','heavy','light','Heavy','Light',1.3],springy:['The stem is','springy','','Springy','',1.2],sticky:['The leaves are','sticky','','Sticky','',1.1],waxy:['The leaves are','waxy','','Waxy','',1.1],hairy:['The leaves are','hairy','','Hairy','',1.1],
oily:['The leaves are','oily','','Oily','',.9],brittle:['The stem is','brittle','','Brittle','',1],magnetic:['The roots are','magnetic','','Iron','',.6],warm:['The leaves are','warm to the touch','cold to the touch','Warm','Cold',1],thirsty:['The roots are','thirsty','slow to drink','Thirsty','Sparing',1],salty:['The leaves are','salty','','Salty','',.9],sour:['The sap is','sour','','Sour','',.9],
sweet:['The flowers are','sweet smelling','','Sweet','',1],foul:['The leaves are','foul smelling','','Rank','',.8],shiny:['The leaves are','shiny','dull','Shiny','Dull',1.2],clear:['The leaves are','see-through','','Clear','',.8],bitter:['The leaves are','bitter','','Bitter','',.8],loud:['The leaves are','noisy when they rub together','','Rustling','',1.1],
twist:['The stem is','twisted','','Twisted','',1.1],stiff:['The stem is','stiff','limp','Stiff','Limp',1.2],slick:['The leaves are','slippery','','Slippery','',.9],night:['The leaves are','pale in the dark','','Pale','',.7],early:['The buds are','early','late','Early','Late',.9],deep:['The roots are','deep','shallow','Deep','Shallow',1],knotty:['The roots are','knotted','','Knotted','',1]};
const KEYS=Object.keys(P),EMPTY={},MAX=1.2,r2=v=>Math.round(v*100)/100,sgn=v=>v<0?-1:1;
const of=s=>s&&s.dr||EMPTY;
// ---------- what follows from what. Each line is a sum of properties; past a half it starts to happen, and more of it happens more often
const SUM={
 whistle:{hollow:1,loud:.35,stiff:.2,sticky:-.4,hairy:-.3},rub:{loud:1,stiff:.35,brittle:.25,slick:-.5,oily:-.4},squeak:{loud:1,springy:.3,oily:-.5},drum:{hollow:1,heavy:.3,springy:.4,sticky:-.3},hum:{hollow:.8,clear:.7,brittle:.3,hairy:-.5},
 spring:{springy:1,stiff:.25,heavy:-.2,brittle:-.4},topple:{heavy:1,deep:-.6,brittle:.25,stiff:-.3},blow:{heavy:-1,deep:-.6,hollow:.3,sticky:-.4},stick:{sticky:1,hairy:.4,slick:-.6,waxy:-.4},shed:{waxy:1,slick:.3,hairy:-.4,oily:.4},dew:{hairy:1,warm:-.4,waxy:-.4},burn:{oily:1,brittle:.3,thirsty:.3},
 shine:{shiny:1,waxy:.3,hairy:-.5,clear:-.3},lens:{clear:1,heavy:.3,waxy:.3,hairy:-.4},metal:{magnetic:1},melt:{warm:1,salty:.35},freeze:{warm:-1,clear:.25},drink:{thirsty:1,deep:.3},hold:{thirsty:-1,waxy:.3,sticky:.2},lick:{salty:1,sweet:.6,bitter:-1,foul:-.6},shun:{foul:1,bitter:.8,sweet:-.7,salty:-.5},flies:{foul:1,sweet:.3,bitter:-.3},
 loosen:{sour:1,deep:.3},creep:{twist:1,heavy:-.4,deep:-.4},slip:{slick:1,oily:.4,hairy:-.5,sticky:-.6},glow:{night:1,clear:.3},early:{early:1,warm:.2},late:{early:-1},crack:{brittle:1,stiff:.3,springy:-.7},droop:{stiff:-1,heavy:.3},lift:{deep:1,thirsty:.3}};
const NAME=Object.keys(SUM),cache=new WeakMap();
const sums=s=>{const d=s&&s.dr;if(!d)return null;let o=cache.get(d);if(o===undefined){o={};let n=0;for(const k of NAME){let v=0;for(const p in SUM[k])v+=SUM[k][p]*(d[p]||0);if(v>.5){o[k]=v;n++}}cache.set(d,o=n?o:null)}return o};
// what somebody standing there would say, once; and what the kind has been doing, for its descendants
const TELL={whistle:['It whistled when the wind came up.','gust>play a note>plants around'],rub:['It creaked against the plant beside it.','gust>play a note>nearest plant'],squeak:['It squeaked when someone brushed past.','passer-by>play a note>plants around'],drum:['Something bumped it and it sounded like a drum.','pushed>play a note>plants around'],hum:['It hummed back at a sound.','note heard>repeat a note>plants around'],
 spring:['It pushed back when it was brushed.','passer-by>push>the cause'],bounce:['A falling seed bounced off it.','passer-by>bounce>loose seeds'],topple:['It fell over.','gust>push>nearest plant'],blow:['The wind moved it one step over.','gust>hop a tile>itself'],stick:['A seed got stuck to it.','gust>pull>loose seeds'],held:['A mud creature was stuck to it for a moment.','mud near>slow>mud creatures'],
 shed:['The rain ran off it onto the plant beside it.','rain>wet>nearest plant'],dew:['It was wet with dew before anything else was.','dawn>wet>ground'],burn:['It caught fire for a moment and went out again.','by fire>warm>plants around'],shine:['It threw a patch of sunlight onto the plant beside it.','lit>light>nearest plant'],lens:['The sun came through it in one hot spot.','lit>warm>nearest plant'],
 metal:['Something metal had gathered at its foot.','dawn>pull>stones'],melt:['The snow had melted around it.','frost>warm>ground'],ice:['There was frost under it when there was none anywhere else.','night>cool>ground'],drink:['The ground around it had gone dry.','dawn>drain ground>ground'],hold:['The ground under it was still damp.','dry spell>wet>ground'],
 lick:['An animal stopped to lick it.','animal near>lure>animals'],shun:['An animal turned away from it.','animal near>frighten>animals'],flies:['A mud creature went straight to it.','night>lure>mud creatures'],loosen:['The rubble beside it had gone soft.','rain>feed ground>ground'],creep:['It was not where it had stood the day before.','dawn>hop a tile>itself'],slip:['Someone slipped on its leaves.','passer-by>push>people'],
 glow:['It gave off a little light after dark.','dusk>light>plants around'],early:['It opened long before it was light.','dawn>open>itself'],late:['It opened in the middle of the night.','night>open>itself'],crack:['A piece of it snapped off.','pushed>drop seeds>ground'],droop:['It lay flat in the rain.','rain>close>itself'],lift:['The ground under it was damp in dry weather.','dry spell>wet>plants around']};
const did=(s,k,n=1)=>{const q=TELL[k];if(!q)return;const d=s.did||(s.did={});d[q[1]]=Math.min(999,(d[q[1]]||0)+n);const K=Object.keys(d);if(K.length>6)delete d[K.reduce((a,b)=>d[b]<d[a]?b:a)]};
// ---------- on the page
const lvl=v=>{v=Math.abs(v);return v<.25?'slightly ':v<.45?'a little ':v<.8?'':'very '};
const noun=(k,v)=>v<0?P[k][2]:P[k][1];
const notes=s=>Object.entries(of(s)).filter(q=>P[q[0]]&&Math.abs(q[1])>=.08).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3).map(([k,v])=>P[k][0]+' '+lvl(v)+noun(k,v)+'.');
// every one of them, and what became of them on the way from the parent
const all=s=>Object.entries(of(s)).filter(q=>P[q[0]]&&Math.abs(q[1])>=.02&&noun(q[0],q[1])).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).map(([k,v])=>P[k][0]+' '+(Math.abs(v)<.12?'very slightly ':lvl(v))+noun(k,v)+'.');
const versus=(s,p)=>{const a=of(s),b=of(p),o=[];for(const k of KEYS){const x=a[k]||0,y=b[k]||0;if(Math.abs(x-y)<.02)continue;const nx=noun(k,x)||noun(k,1),up=Math.abs(x)>Math.abs(y)||x*y<0;if(up&&noun(k,x))o.push(P[k][0]+(y&&x*y>0?' more '+nx+' than before.':' '+(Math.abs(x)<.12?'very slightly ':lvl(x))+nx+' now.'));else if(noun(k,y))o.push(P[k][0]+(x?' less ':' no longer ')+noun(k,y)+'.')}return o};
// ---------- how it shows. Colours through the look, the rest when it is drawn
const TINT={shiny:[0,.05,.03],waxy:[4,-.02,.03],oily:[-8,.05,-.03],foul:[-14,-.05,-.03],sour:[-12,.05,.02],salty:[8,-.07,.04],warm:[-12,.04,.01],hairy:[4,-.07,.03],clear:[8,-.08,.06],magnetic:[14,-.07,-.05],bitter:[-6,.02,-.05],thirsty:[-10,-.03,0],night:[10,-.03,.05],heavy:[3,.02,-.03],hollow:[-5,-.03,.02],sticky:[-6,.05,0],brittle:[-9,-.05,.02],slick:[6,.04,0],twist:[3,0,-.02],deep:[4,.02,-.02],springy:[-3,.04,.02],stiff:[3,-.02,-.02],loud:[-4,0,.01],knotty:[7,.05,-.04]};
const FLAG={hairy:'woolly',sticky:'sticky',twist:'curl',clear:'crystal',night:'glow'},FULL=.75;
const look=(L,dr,was={})=>{const o={};let h=0,s=0,l=0,b=0;for(const k of new Set([...Object.keys(dr),...Object.keys(was)])){const d=(dr[k]||0)-(was[k]||0),t=TINT[k];if(!d)continue;if(t){h+=t[0]*d;s+=t[1]*d;l+=t[2]*d}if(k==='sweet')b+=22*d;if(k==='foul')b-=26*d;if(k==='early')b-=14*d;const f=FLAG[k];if(f){if((dr[k]||0)>=FULL&&(was[k]||0)<FULL&&!L[f])o[f]=1;else if((dr[k]||0)<FULL&&(was[k]||0)>=FULL&&L[f]===1)o[f]=0}}
 if(h)o.hue=clamp((L.hue||100)+h*1.6,58,200);if(s)o.sat=clamp((L.sat||.42)+s*1.6,.24,.64);if(l)o.lit=clamp((L.lit||.41)+l*1.5,.31,.53);if(b)o.bloom=((L.bloom||0)+b+360)%360;return o};
// ---------- a child: one thing or two shift a little, up or down
const fits=(k,n)=>({warm:n[2],hairy:n[2],deep:n[0]*.7+n[4]*.6,waxy:n[0]*.6+n[1]*.7,thirsty:-n[0],stiff:n[4]*.6,heavy:n[4]*.4,night:n[3],sticky:n[4]*.5,brittle:-n[4]*.5}[k]||0);
function child(par,c,r){if(!par)return null;r=r||R;const was=of(par),dr={...was},have=Object.keys(dr).filter(k=>P[k]),ch=[],n=r.next()<.42?2:1,need=c&&c.need||[0,0,0,0,0];
 for(let q=0;q<n;q++){let k='';if(have.length&&r.next()<.6)k=have[r.next()*have.length|0];else{const pw=p=>P[p][5]*(typeof Guild!=='undefined'?Guild.lean(p,c,dr[p]||0):p==='knotty'?0:1);let t=0;for(const p of KEYS)t+=pw(p);let x=r.next()*t;for(const p of KEYS)if((x-=pw(p))<=0){k=p;break}}if(!k||ch.some(e=>e[0]===k))continue;
  const v=dr[k]||0;let d=(.1+.4*Math.pow(r.next(),1.3))*(r.next()<(typeof Guild!=='undefined'?1-Guild.up(k,c):.5)?-1:1);if(!P[k][2]&&v+d<0)d=v?-v:-d;const e=r2(clamp(v+d,P[k][2]?-MAX:0,MAX));if(e===v)continue;if(Math.abs(e)<.04)delete dr[k];else dr[k]=e;ch.push([k,v,e])}
 // now and then something is simply lost
 if(have.length>3&&r.next()<.12){const k=have[r.next()*have.length|0];if(!ch.some(e=>e[0]===k)&&Math.abs(dr[k]||0)<.4)delete dr[k]}
 let K=Object.keys(dr);while(K.length>8){const w=K.filter(k=>!ch.some(e=>e[0]===k)).reduce((a,b)=>Math.abs(dr[b])<Math.abs(dr[a])?b:a);delete dr[w];K=Object.keys(dr)}
 if(!ch.length)return null;ch.sort((a,b)=>Math.abs(b[2]-b[1])-Math.abs(a[2]-a[1]));const[k,v,e]=ch[0],p=P[k],same=v&&e&&sgn(v)===sgn(e),w=noun(k,e||v);
 const wy=typeof Guild!=='undefined'&&c&&c.gd?Guild.why(k,v,e,c,r):'',say=wy?wy:!e?p[0].replace(/ (is|are)$/,(m,q)=>q==='is'?' is no longer ':' are no longer ')+w+'.':same?p[0]+' '+(Math.abs(e)>Math.abs(v)?'more ':'less ')+w+' than before.':p[0]+' '+lvl(e)+w+'.';
 return{dr,look:look(par.look||{},dr,was),say,text:say,adj:!e?'Plain':e<0?p[4]:p[3],changed:ch.map(q=>q[0])}}
// ---------- what a line has done for long enough becomes a habit. Which one is read from what it did, not chosen
function evolve(s,c,r){if(typeof Habit==='undefined'||!s||!s.did||(s.look&&s.look.gen||0)<3)return null;r=r||R;const D=of(s);let top=0;for(const k in D)top=Math.max(top,Math.abs(D[k]));if(top<.7)return null;
 let b=null,n=0;for(const k in s.did){if(s.did[k]>n&&!(s.hab||[]).some(h=>h.do===k.split('>')[1])){b=k;n=s.did[k]}}if(!b||n<14||r.next()>.3)return null;const[on,d,to]=b.split('>'),h=Habit.fix({on,do:d,to,amt:n>200?2:1});return h&&Habit.ok(h)?h:null}
// ---------- seen: only if it really happened in front of the player
let view=null,when=0;const fresh=new Set();
const inView=(x,y)=>!!(view&&G.me&&!(typeof Game!=='undefined'&&(Game.demo||Game.fade>.5))&&x>view.x0&&x<view.x1&&y>view.y0&&y<view.y1&&Math.hypot(x-G.me.x,y-G.me.y)<11);
const seen=(s,line,x,y)=>{if(!s||!line||x!==undefined&&!inView(x,y))return false;const k=s.id+line;if(fresh.has(k))return false;fresh.add(k);if(typeof Mutate!=='undefined'&&Mutate.saw)return Mutate.saw(s,line);const a=s.saw||(s.saw=[]);if(a.includes(line))return false;a.push(line);if(a.length>5)a.shift();return true};
// ---------- the world
let land=null,A=[],Q=[],St=new Map(),cd=new Map(),traces=new Map(),T=0,scanT=0,moveT=0,row=0,some=0,mv=[],mvT=0,day=0,log=null,seenAt=new WeakMap(),lastHour=0;
const N1=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
const at=(l,i)=>[i%l.W+.5,(i/l.W|0)+.8],run=l=>typeof Habit!=='undefined'?Habit.of(l):null;
const reset=l=>{land=l;A=[];Q=[];St=new Map();cd=new Map();traces=new Map();scanT=moveT=mvT=0;fresh.clear()};
const stat=i=>{let s=St.get(i);if(!s)St.set(i,s={});return s};
const ready=(i,k,t)=>{const q=i*32+NAME.indexOf(k);if((cd.get(q)||0)>T)return false;cd.set(q,T+t*(.75+rnd()*.5));return true};
const later=(t,f)=>{if(Q.length<90)Q.push({t:T+t,f})};
const beside=(l,x,y,i)=>{const o=rnd()*8|0;for(let q=0;q<8;q++){const[a,b]=N1[(q+o)%8],X=(x|0)+a,Y=(y|0)+b;if(!l.in(X,Y))continue;const j=l.I(X,Y);if(j!==i&&l.live[j]&&l.age[j]>9)return j}return-1};
// it happened: count it, let the plants around notice, and tell the page if it was seen
function happen(l,i,s,k,sig,dep=0,rk=1){const[x,y]=at(l,i);did(s,k);seen(s,TELL[k][0],x,y);const n=sig?pass(l,i,sig,x,y,dep,rk):0;if(log)log.push([k,s.id,dep,G.day,+G.hour.toFixed(1),i,n])}
function pass(l,i,sig,x,y,dep=0,rk=1){const n=typeof Habit!=='undefined'?Habit.signal(sig,x,y,rk,i):0;if(dep<4)for(const a of A)if(a.i!==i&&Math.hypot(a.x-x,a.y-y)<1.2+rk)later(.12+rnd()*.25,()=>{if(l.live[a.i]===a.id)answer(l,a,sig,x,y,dep+1)});return n}
const note=(l,s,x,y,v,rk)=>{const R0=run(l);if(R0){const n=2+(s.id*5+Math.round((of(s).heavy||0)*-4)+16)%9;R0.K.note(n,x,y);if(R0.K.fx)R0.ring(x,y-.4,.5+v*.5,'#ffd6f0')}return rk};
const lean=(i,d,t=.5)=>{const s=stat(i);s.push=[T,d,t]};
// how matter answers what reaches it
function answer(l,a,sig,x,y,dep){const{i,s,p}=a,dx=sgn(a.x-x);
 if(sig==='push'){lean(i,dx);if(p.topple&&!stat(i).down&&ready(i,'topple',20))return fall(l,a,dx,dep);if(p.drum&&ready(i,'drum',6)){note(l,s,a.x,a.y,p.drum);return happen(l,i,s,'drum','note',dep,3)}if(p.crack&&ready(i,'crack',40))return snap(l,a,dep);if(p.squeak&&ready(i,'squeak',6)){note(l,s,a.x,a.y,.4);return happen(l,i,s,'rub','note',dep,2)}if(p.spring&&ready(i,'spring',4)){lean(i,-dx,.7);pass(l,i,'push',a.x,a.y,dep,1)}}
 else if(sig==='note'){if(p.hum&&ready(i,'hum',16)){note(l,s,a.x,a.y,p.hum*.6);happen(l,i,s,'hum','note',dep,2.5)}}
 else if(sig==='light'&&G.hour>6.5&&G.hour<19){if(p.shine&&dep<3&&ready(i,'shine',14))spot(l,a,dep,.7);else if(p.lens&&ready(i,'lens',20))hot(l,a,dep)}
 else if(sig==='warm'){if(p.burn>.9&&l.wet[i]<.2&&ready(i,'burn',60))flare(l,a,dep)}}
const guard=(l,i)=>i===l.homeI||l.plots.has(i)||l.parts.has(i)||l.busy[i]||l.keep[i]||l.floor[i]||l.can[i];
function fall(l,a,d,dep){const{i,s}=a;stat(i).down=[T,d||1];Juice.sound('fall',0,a.x,a.y);Juice.dust(a.x+d*.6,a.y,6,l.L.dirt[2]);const c=Drops.list;for(const q of c)if(q.k==='seed'&&!q.fly&&Math.hypot(q.x-a.x-d*.7,q.y-a.y)<.8){q.vz=2.4;q.vx=d*1.4;q.z=.05}happen(l,i,s,'topple','push',dep,.8)}
function snap(l,a,dep){const{i,s}=a,R0=run(l);if(guard(l,i)||!R0)return;Juice.sound('snip',0,a.x,a.y);if(Juice.leaves)Juice.leaves(a.x,a.y-.5,4,leafRamp(s));if(rnd()<.3&&R0.cap('drsnap',5))Drops.add('seed',a.x,a.y-.2,{id:s.id});l.age[i]=Math.min(l.age[i],30);happen(l,i,s,'crack','touch',dep,.6)}
function spot(l,a,dep,v){const j=beside(l,a.x,a.y,a.i);if(j<0)return;const[x,y]=at(l,j);stat(a.i).beam=[T,x,y,v,4+rnd()*3];happen(l,a.i,a.s,'shine',null,dep);if(typeof Habit!=='undefined')Habit.signal('light',x,y,-.8,a.i);const b=A.find(q=>q.i===j);if(b)later(.5,()=>{if(l.live[j]===b.id)answer(l,b,'light',a.x,a.y,dep+1)})}
function hot(l,a,dep){const j=beside(l,a.x,a.y,a.i),[x,y]=j<0?[a.x+.6,a.y+.2]:at(l,j);stat(a.i).beam=[T,x,y,1,5,1];if(typeof Season!=='undefined')Season.clear(l,x,y,.6,.5);happen(l,a.i,a.s,'lens',null,dep);pass(l,a.i,'warm',x,y,dep,.2)}
function flare(l,a,dep){const R0=run(l);if(!R0)return;Juice.sound('fire',0,a.x,a.y);R0.vis({k:'flame',x:a.x,y:a.y,dur:2.2,v:rnd()*4|0});if(!guard(l,a.i)&&!l.root[a.i])l.age[a.i]=Math.min(l.age[a.i],12);if(typeof Season!=='undefined')Season.clear(l,a.x,a.y,1.2,.8);happen(l,a.i,a.s,'burn','warm',dep,1)}
// every plant near you, a few each frame
function weather(l,a,w,hr){const{i,s,p,x,y}=a,R0=run(l);if(!R0)return;const g=typeof Season!=='undefined'?Season.gustAt(x,y):0,sn=typeof Season!=='undefined'?Season.depth(l,x,y):0,sun=w.day>.4&&(w.cloud||0)<.5&&!l.deep,d=sgn(w.wind&&w.wind[0]||1),st=St.get(i);
 if(g>.45){if(p.whistle&&g>.95-p.whistle*.5&&ready(i,'whistle',14)){note(l,s,x,y,p.whistle);happen(l,i,s,'whistle','note',0,3+2*p.whistle)}
  if(p.rub&&ready(i,'rub',12)&&beside(l,x,y,i)>=0){lean(i,d);note(l,s,x,y,.4);happen(l,i,s,'rub','note',0,2)}
  if(p.topple&&!(st&&st.down)&&g>1.1-p.topple*.4&&ready(i,'topple',30))fall(l,a,d,0);
  if(p.blow&&g>.9-p.blow*.3&&!guard(l,i)&&ready(i,'blow',90)&&R0.cap('drblow',10)){const j=i+d;if(R0.shove(i,d,rnd()<.4?1:0,1)){happen(l,l.live[j]===a.id?j:i,s,'blow','push');a.gone=1;return}}
  if(p.crack&&g>.75&&ready(i,'crack',120)&&rnd()<.4)snap(l,a,0)}
 if(w.rain>.1){if(p.shed&&ready(i,'shed',14)){let j=l.I(clamp((x|0)+d,1,l.W-2),y|0);if(!l.live[j])j=beside(l,x,y,i);if(j>=0){const[X,Y]=at(l,j);l.wet[i]*=.9;if(!l.water[j])l.wet[j]=Math.max(l.wet[j],Math.min(1,l.wet[j]+.3));for(let q=0;q<3;q++)Juice.drop(x+(X-x)*(.4+q*.25),y-.5+(Y-y)*.5);happen(l,i,s,'shed');Habit.signal('wet',X,Y,-.8,i)}}if(p.droop&&ready(i,'droop',40)){stat(i).flat=T+45;happen(l,i,s,'droop')}}
 if(sun&&w.sun>.3){if(p.shine&&!(st&&st.beam&&T-st.beam[0]<st.beam[4])&&ready(i,'shine',22))spot(l,a,0,p.shine);if(p.lens&&hr>10&&hr<15.5&&ready(i,'lens',26))hot(l,a,0)}
 if(p.melt&&(sn>.04||w.temp<3)&&ready(i,'melt',7)){if(typeof Season!=='undefined')Season.clear(l,x,y,p.melt>.8?1.1:.6,.4);if(sn>.04)happen(l,i,s,'melt','warm',0,.4);else pass(l,i,'warm',x,y,0,.4)}
 if(p.freeze&&(hr>20||hr<7)&&w.temp<11&&ready(i,'freeze',30)){R0.vis({k:'frost',x,y:y-.1,r:.7,dur:26});l.need[2][i]<.6&&R0.soften(2,x,y,.5,-.01);happen(l,i,s,'ice','cold',0,.4)}
 if(p.flies&&Foes.list.length&&ready(i,'flies',5))for(const f of Foes.list){const D=Math.hypot(f.x-x,f.y-y);if(!f.dead&&D<5&&D>.8){f.vx=(f.vx||0)*.4+(x-f.x)/D*1.8;f.vy=(f.vy||0)*.4+(y-f.y)/D*1.8;happen(l,i,s,'flies');break}}
 if(p.early&&hr>3&&hr<4.8&&ready(i,'early',120)||p.late&&(hr>23.2||hr<1.5)&&ready(i,'late',120)){stat(i).open=T;happen(l,i,s,p.early?'early':'late','bloom',0,.8)}
 if(p.glow&&(hr>20.5||hr<5)&&ready(i,'glow',30))happen(l,i,s,'glow','light',0,.2);
 if(p.burn&&typeof Season!=='undefined'){let hotN=Season.fires.some(f=>f.l===l&&Math.hypot(f.x-x,f.y-y)<1.9)||R0.th.some(q=>q.k==='coal'&&Math.hypot(q.x-x,q.y-y)<1.2);if(hotN&&l.wet[i]<.6&&ready(i,'burn',40))flare(l,a,0)}
 if(p.metal&&ready(i,'metal',1.5))for(const q of R0.th)if((q.k==='bell'||q.k==='spoon')&&!q.dead){const D=Math.hypot(q.x-x,q.y-y);if(D<3+p.metal&&D>.75){q.vx=(x-q.x)/D*1.6;q.vy=(y+.2-q.y)/D*1.6;q.vz=.8;q.z=Math.max(q.z,.02);if(D<1.6)happen(l,i,s,'metal');break}}}
// what walks past, and what lies about
// one that stands hidden under a bigger neighbour does nothing anybody could see
const shows=(l,i,s)=>typeof Flora==='undefined'||!Flora.shown||Flora.shown(l,i,s)>=2;
const plantAt=(l,x,y)=>{const X=x|0,Y=y|0;if(!l.in(X,Y))return null;const i=l.I(X,Y),id=l.live[i];if(!id||l.age[i]<10)return null;const s=SP(id),p=s&&sums(s);return p&&shows(l,i,s)?{i,id,s,p,x:X+.5,y:Y+.8}:null};
function brush(l,R0,dt){for(const m of mv){const o=m.o,q=seenAt.get(o);if(!q){seenAt.set(o,[o.x,o.y]);continue}const dx=o.x-q[0],dy=o.y-q[1],d=Math.hypot(dx,dy);if(d<.12)continue;q[0]=o.x;q[1]=o.y;if(d>2||m.k==='me'&&m.o.hz)continue;const a=plantAt(l,o.x,o.y-.1);if(!a)continue;const{i,s,p}=a;
  if(p.squeak&&ready(i,'squeak',4)){note(l,s,a.x,a.y,.4);happen(l,i,s,'squeak','note',0,2)}
  if(p.spring&&!m.big&&ready(i,'spring',2.5)){lean(i,-sgn(dx)*2,.6);R0.kick(m,-dx+(rnd()-.5)*.02,-dy,2.4+p.spring*2.2,.12);R0.vis({k:'cord',x:a.x,y:a.y,X:a.x,Y:a.y,dur:.05});happen(l,i,s,'spring','push',0,.4)}
  if(p.slip&&(m.k!=='folk'||!m.kid)&&d/dt<40&&ready(i,'slip',3)){R0.kick(m,dx,dy,4+p.slip*2.5,.18);R0.vis({k:'cord',x:a.x,y:a.y,X:a.x,Y:a.y,dur:.05});Juice.sound('squish',0,a.x,a.y);happen(l,i,s,'slip')}
  if(p.stick&&m.k==='foe'&&!m.big&&ready(i,'stick',5)){R0.K.hold(m,.8+p.stick,0);happen(l,i,s,'held')}
  if(p.topple>.8&&ready(i,'topple',30)&&!stat(i).down)fall(l,a,sgn(dx),0);else if(p.crack&&ready(i,'crack',30)&&rnd()<.5)snap(l,a,0);else if(p.drum&&!p.squeak&&ready(i,'drum',8)){note(l,s,a.x,a.y,.6);happen(l,i,s,'drum','note',0,2.5)}}
 for(const d of Drops.list){if(d.dead||d.fly||d.k!=='seed'||d.z>.7||!d.vz&&!d.vx||(d.dq||0)>1)continue;const a=plantAt(l,d.x,d.y);if(!a)continue;const{i,s,p}=a;if(p.stick&&d.vz<=0){d.vx=d.vy=d.vz=0;d.z=0;d.dq=9;d.x=a.x;d.y=a.y+.05;happen(l,i,s,'stick')}else if(p.spring&&d.vz<-1){d.vz=3+p.spring*1.6;d.vx+=(rnd()-.5)*3;d.vy+=(rnd()-.5)*2;d.dq=(d.dq||0)+1;lean(i,1,.3);happen(l,i,s,'bounce')}else if(p.drum&&d.vz<-1&&ready(i,'drum',5)){d.dq=1;note(l,s,a.x,a.y,.5);happen(l,i,s,'drum','note',0,2.5)}}}
// animals taste and smell
function taste(l,R0){for(const m of mv){if(m.k!=='beast'&&m.k!=='wild')continue;const o=m.o;let b=null,v=0;for(const a of A){if(!a.p.lick&&!a.p.shun)continue;const d=Math.hypot(a.x-o.x,a.y-o.y);if(d>7)continue;const q=(a.p.lick||a.p.shun*(d<2?1.4:0))/(1+d*.3);if(q>v){v=q;b=a}}if(!b||rnd()>.5)continue;const d=Math.hypot(b.x-o.x,b.y-o.y);
  if(b.p.lick){if(d<1.3){if(ready(b.i,'lick',8)){if(m.k==='beast')o.wait=Math.max(o.wait||0,2.5);lean(b.i,sgn(b.x-o.x));happen(l,b.i,b.s,'lick','beast',0,.5)}}else if(o.wait===undefined||o.wait<3)if((cd.get('b'+b.i)||0)<T){cd.set('b'+b.i,T+11);R0.K.come(m,b.x,b.y-.3)}}
  else if(d<2&&ready(b.i,'shun',9)){R0.K.scare(m,b.x,b.y);happen(l,b.i,b.s,'shun')}}}
const scan=l=>{const m=G.me,o=[];if(!m)return A=o;const x0=Math.max(1,(m.x|0)-17),x1=Math.min(l.W-1,(m.x|0)+18),y0=Math.max(1,(m.y|0)-11),y1=Math.min(l.H-1,(m.y|0)+12),old=new Map(A.map(a=>[a.i,a]));for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*l.W+x,id=l.live[i];if(!id||l.age[i]<10)continue;const s=SP(id);if(!s||!s.dr)continue;const p=sums(s);if(!p||!shows(l,i,s))continue;const q=old.get(i);if(q&&q.id===id&&q.s===s){q.p=p;o.push(q)}else o.push({i,id,s,p,x:x+.5,y:y+.8})}
 // a whole field of one kind: every plant of it takes its turn, never more than this at a time
 if(o.length>240){const k=o.length/240,f=rnd()*k;A=[];for(let q=f;q<o.length;q+=k)A.push(o[q|0])}else A=o};
function tick(l,dt){if(!G.me||dt<=0||l!==L()||l!==G.land||typeof Game!=='undefined'&&Game.demo)return;if(land!==l){reset(l);day=G.day}T+=dt;
 if((when-=dt)<0){when=1;some=(G.species||[]).some(s=>s.count!==0&&s.dr&&sums(s))?1:0}if(!some&&!Q.length)return;const R0=run(l);if(!R0)return;
 for(let k=Q.length;k--;)if(Q[k].t<=T){const q=Q[k];Q.splice(k,1);q.f()}
 if((scanT-=dt)<0){scanT=.9;scan(l);if(cd.size>4000)for(const[k,t]of cd)if(t<T)cd.delete(k);
  for(const[i,[k,id]]of traces)if(l.live[i]!==id)traces.delete(i);else{const[x,y]=at(l,i);if(inView(x,y)&&shows(l,i,SP(id))){seen(SP(id),TELL[k][0],x,y);traces.delete(i)}}}
 const w=typeof Season!=='undefined'?Season.at(l):{rain:l.rain?.5:0,temp:15,wind:[1,0],day:1,sun:1,cloud:0},hr=G.hour,n=Math.min(A.length,Math.ceil(A.length*Math.min(dt,.05)*3)+1);
 for(let q=0;q<n;q++){row=(row+1)%A.length;const a=A[row];if(a&&!a.gone&&l.live[a.i]===a.id)weather(l,a,w,hr)}
 if((mvT-=dt)<0){mvT=.4;mv=R0.K.movers().filter(m=>Math.hypot(m.o.x-G.me.x,m.o.y-G.me.y)<18)}brush(l,R0,dt);
 if((moveT-=dt)<0){moveT=1.1;taste(l,R0)}}
// ---------- the night: everywhere, once, as a cheap sum. What helps a little where it stands spreads a little more
const good=(l,i,D)=>{let f=0;for(let k in D)f+=D[k]*fitAt(l,i,k);return f};
const fitAt=(l,i,k)=>{const n=l.need;switch(k){case'warm':return n[2][i]*.9-.1;case'hairy':return n[2][i]*.6+n[0][i]*.1;case'deep':return n[0][i]*.4+n[4][i]*.4;case'waxy':return n[0][i]*.3+n[1][i]*.6;case'thirsty':return-n[0][i]*.6;case'night':return n[3][i]*.6;case'sticky':return n[4][i]*.3;case'brittle':return-.15;case'heavy':return-n[4][i]*.2;case'sour':return n[4][i]*.4-.05;case'sweet':return.1;case'bitter':return.06;case'oily':return-.05}return 0};
function morning(l){if(!(l instanceof Land)||l.deep)return;St.clear();if(!(G.species||[]).some(s=>s.dr))return;const R0=run(l);if(!R0)return;if(land!==l&&l===G.land)reset(l);if(l===G.land)traces.clear();const w=typeof Season!=='undefined'?Season.at(l):{temp:12,rain:0},me=l===G.land&&G.me,S={};let born=0,dead=0,moved=0,iron=0,ease=0;
 const look1=i=>{const id=l.live[i];if(!id||l.age[i]<10)return;const s=SP(id);if(!s||!s.dr)return;const D=s.dr,p=sums(s),[x,y]=at(l,i),n=k=>{if((S[id+k]||0)<3){S[id+k]=(S[id+k]||0)+1;did(s,k);if(log)log.push([k,id,-1])}if(me)traces.set(i,[k,id])};
  if(p){if(p.drink){for(const[a,b]of N1){const j=i+a+b*l.W;if(j>0&&j<l.N&&!l.water[j])l.wet[j]*=1-.3*Math.min(1,p.drink)}l.wet[i]=Math.min(1,l.wet[i]+.08);n('drink')}
   if(p.hold&&l.wet[i]<.4&&l.need[0][i]>.3){l.wet[i]=Math.min(.5,l.wet[i]+.2);n('hold')}if(p.lift&&l.need[0][i]>.4&&l.wet[i]<.45){l.wet[i]=Math.max(l.wet[i],.35+.1*p.lift);n('lift')}if(p.dew&&!(w.temp<1)){l.wet[i]=Math.min(1,l.wet[i]+.25*p.dew);n('dew')}
   if(p.melt&&l.need[2][i]>.2&&rnd()<.4&&ease++<40){R0.soften(2,x,y,.8,.02*p.melt)}if(p.loosen&&l.need[4][i]>.2&&rnd()<.4&&ease++<40){R0.soften(4,x,y,.9,.035*p.loosen);n('loosen')}
   if(p.metal&&!iron&&rnd()<.02*p.metal&&R0.cap('driron',1)){iron=1;R0.thing(rnd()<.6?'spoon':'bell',x+(rnd()-.5)*.9,y+.35);n('metal')}
   if(p.creep&&moved<12&&!guard(l,i)&&rnd()<.5*p.creep){const e=N1.map(([a,b])=>{const j=i+a+b*l.W;return[j>0&&j<l.N?-l.need[3][j]+l.wet[j]*.4+rnd()*.3:-9,a,b]}).sort((a,b)=>b[0]-a[0]);for(const[,a,b]of e.slice(0,3)){const j=i+a+b*l.W;if(l.in(i%l.W+a,(i/l.W|0)+b)&&R0.can(j)&&R0.move(i,j)){moved++;if(me)traces.set(j,['creep',id]);did(s,'creep');if(log)log.push(['creep',id,-1]);return}}}}
  const f=good(l,i,D);if(!Tend.on(l)&&f>.05&&born<12&&rnd()<f*.35){const[a,b]=N1[rnd()*8|0],X=(x|0)+a,Y=(y|0)+b,j=Y*l.W+X;if(l.in(X,Y)&&!l.live[j]&&R0.can(j)&&l.canGrow(j,s)&&l.miss(j,s)<.4){l.live[j]=id;l.age[j]=0;l.root[j]=0;born++}}else if(!Tend.on(l)&&f<-.05&&dead<12&&!guard(l,i)&&!l.root[i]&&rnd()<-f*.3){l.live[i]=0;dead++}};
 const o=rnd()*l.N|0;for(let t=0;t<l.N;t++)look1((o+t*7919)%l.N);if(born||dead||moved){l.dirty=true;l.dirtyCount=1}if(log)log.push(['day',born,dead,moved])}
// ---------- drawing: a little lean, girth, gloss and droop, the same for every plant of the kind
const statics=new WeakMap();
const still=s=>{const D=s&&s.dr;if(!D)return null;let o=statics.get(D);if(o===undefined){const g=k=>D[k]||0,q=v=>Math.round(v*25)/25,sx=q(1+clamp(.11*g('heavy')-.05*g('hollow')-.05*g('deep')+.04*g('thirsty')*-1,-.14,.14)),sy=q(1+clamp(.08*g('stiff')+.05*g('hollow')-.06*g('heavy')+.05*g('springy'),-.14,.14)),jolt=Math.round(clamp(g('twist')*3.4+(g('stiff')<0?-g('stiff')*2.2:0),-4,4)),m=1+.1*g('shiny')+.06*g('waxy')-.05*g('foul')-.04*g('magnetic');o={};let n=0;if(sx!==1){o.sx=sx;n=1}if(sy!==1){o.sy=sy;n=1}if(jolt){o.jolt=s.id&1?jolt:-jolt;n=1}if(Math.abs(m-1)>.02){o.mul=[m+.03*g('warm'),m+.04*g('sour'),m-.03*g('oily')-.03*g('warm')];n=1}if(g('clear')>.3){o.a=1-.3*Math.min(1,g('clear'));n=1}statics.set(D,o=n?{dx:0,dy:0,hide:false,o}:null)}return o};
const pose=(l,i,h)=>{const st=l===land?St.get(i):null,b=still(SP(l.live[i]));if(!st)return b?h?join(h,b.o):b:h;const e={...(b?b.o:null)};
 if(st.push){const u=(T-st.push[0])/st.push[2];if(u<1)e.jolt=(e.jolt||0)+Math.round(st.push[1]*3*Math.cos(u*9)*(1-u))}
 if(st.down){const u=Math.min(1,(T-st.down[0])/.45);e.rot=st.down[1]*1.25*u*u*(1+.12*Math.sin(u*Math.PI));e.sink=0}
 if(st.flat>T){e.sy=(e.sy||1)*.72;e.jolt=(e.jolt||0)+(i&1?4:-4)}if(st.open!==undefined&&T-st.open<30){e.sx=(e.sx||1)*1.1;e.em=T-st.open<.6?.25:.05}
 return h?join(h,e):{dx:0,dy:0,hide:false,o:e}};
const join=(h,e)=>{if(h.hide)return h;const o={...e,...h.o};if(e.sx&&h.o.sx)o.sx=e.sx*h.o.sx;if(e.sy&&h.o.sy)o.sy=e.sy*h.o.sy;if(e.jolt&&h.o.jolt)o.jolt=e.jolt+h.o.jolt;return{dx:h.dx,dy:h.dy,hide:h.hide,o}};
if(typeof Habit!=='undefined'){const p=Habit.pose;Habit.pose=(l,i)=>pose(l,i,p(l,i))}
const dot=()=>Atlas.get('drdot',()=>{const p=new Sculpt(3,3);p.rect(1,0,1,3,'#fffbe0',{flat:1,e:.9});p.rect(0,1,3,1,'#fffbe0',{flat:1,e:.9});return p.bake({line:0})}),pool=()=>Atlas.get('drspot',()=>{const p=new Sculpt(17,9);for(let y=0;y<9;y++)for(let x=0;x<17;x++)if(Math.hypot((x-8)/8,(y-4)/4)<1)p.px(x,y,'#fff2b0',0,{e:.7});return p.bake({line:0})});
const draw=(l,e)=>{view=e;if(l!==land||!A.length)return;const w=typeof Season!=='undefined'?Season.at(l):{sun:1};for(const a of A){if(a.x<e.x0-2||a.x>e.x1+2||a.y<e.y0-1||a.y>e.y1+3||l.live[a.i]!==a.id)continue;const p=a.p,st=St.get(a.i);
  if(p.glow&&e.night>.2)GL.light(a.x*TS,(a.y-.5)*TS,20+16*p.glow,[.62,.9,.8],.55*e.night*Math.min(1.2,p.glow),0,10);
  if(p.shine&&w.sun>.25&&e.night<.4){const u=(T*.35+hash2(a.i,3)*9)%1;if(u<.07)GL.sprite(dot(),(a.x+(hash2(a.i,5)-.5)*.5)*TS,(a.y-.55)*TS,{sink:0,flat:1,sway:0,z:a.y*TS+4,glow:1})}
  if(st&&st.beam){const b=st.beam,u=(T-b[0])/b[4];if(u<1){const k=Math.min(1,u*5,(1-u)*4);GL.sprite(pool(),b[1]*TS,(b[2]-.05)*TS+3,{sink:0,flat:1,sway:0,z:b[2]*TS-2,a:(b[5]?.6:.4)*k,s:b[5]?.45:.9,glow:1});GL.light(b[1]*TS,(b[2]-.35)*TS,b[5]?20:32,b[5]?[1,.8,.45]:[1,.93,.65],.9*k*b[3],0,8);if(b[5]&&rnd()<.04)Juice.bit({x:b[1],y:b[2],z:.3,vx:.1,vy:0,vz:.5,g:-.1,c:'#e8e0d8',w:1,l:1.2})}else st.beam=0}}};
const init=()=>{reset(null);day=0};
return{all,versus,child,of,sums,look,notes,seen,evolve,happen,init,morning,tick,draw,KEYS,PROPS:P,SUM,TELL,watch:a=>log=a,near:()=>A}})();
