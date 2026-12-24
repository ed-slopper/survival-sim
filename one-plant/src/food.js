'use strict';
// ---------- food. Some plants can be eaten, eating heals. That is all there is to know (SIMPLE.md).
// Whether a plant is good to eat follows from what it is: look.eat arises like every other change and drifts from child to child.
// Three tastes: sweet, sour, hearty. Three vessels: jug (drinks), jar (keeps), pot (cooks). The depth is in the player's own plants, not in rules.
// 1 plants  2 foods  3 vessels  4 mouth and hand  5 animals  6 the table  7 joining on. Pictures are in food-draw.js
// For others: Food.turn(id,vessel,days,helped) name icon tint taste good likes takes, Food.from (lists of {x,y,id,n,take,table}), Food.into, Food.ripe, Food.crop,
// Food.keep (who holds ids), Food.home() who eats with you, Food.fed(), Food.table()
// Saved: look.eat={p part,v how much,f three leanings}, G.foods={n,k:{f1:{..}}}, G.house={ok fed,d last supper,g sorts eaten lately}, land.ex.food={h what lies about,e,k what grows by the houses}
const Food=(()=>{
const T=['sweet','sour','hearty'],mn=Math.min,mx=Math.max,rd=Math.round,r2=v=>rd(v*100)/100;
// each part: its tastes, days of five it hangs ripe in spring summer autumn winter, days until there is more
const PART={fruit:{t:[.5,.3,0],w:[2,3,3,0],d:4,n:'berries'},root:{t:[.2,.05,.5],w:[2,2,4,2],d:5,n:'roots'},pod:{t:[.2,.1,.45],w:[1,3,3,0],d:4,n:'beans'},nut:{t:[.15,0,.6],w:[1,2,4,1],d:6,n:'nuts'},leaf:{t:[.1,.5,.15],w:[4,3,3,1],d:3,n:'leaves'},gourd:{t:[.4,.05,.35],w:[1,2,4,0],d:6,n:'gourd'}};
const FORM={berry:'fruit',bramble:'fruit',grape:'fruit',apple:'fruit',pear:'fruit',orange:'fruit',plum:'fruit',prickle:'fruit',nut:'nut',coconut:'nut',sunseed:'nut',grain:'pod',pumpkin:'gourd'};
const X=l=>{const e=l.ex=l.ex||{},x=e.food=e.food||{};x.h=x.h||[];return x};
// ---------- 1 plants
const seen=new WeakMap(),who=new WeakMap(),top=t=>{let b=0;for(let i=1;i<3;i++)if(t[i]>t[b])b=i;return T[b]};
// what there is to eat on a kind: null, or {p part,v how much,t tastes,g how good,fx what it does for a while}
function of(s){const k=s&&s.look;if(!k)return null;const c=seen.get(s);if(c&&c.e===k.eat&&c.d===s.dr&&c.k===k)return c.r;const form=(Flora.food0||Flora.food)(k),e=FORM[form]?{p:FORM[form],v:k.eat?mx(.4,k.eat.v):.5,f:k.eat?k.eat.f:0}:k.eat;if(!e||!PART[e.p])return null;who.set(k,s);if(k.eat)who.set(k.eat,s);
 const t=PART[e.p].t.slice(),d=s.dr||{},g=n=>s.genes&&s.genes.some(q=>q.g===n)?1:0,D=n=>mx(0,d[n]||0);for(let i=0;i<3;i++)t[i]+=e.f&&e.f[i]||0;t[0]+=D('sweet')*.4+g('sweet')*.3;t[1]+=D('sour')*.4+D('bitter')*.3+D('thirsty')*.15;t[2]+=D('oily')*.3+D('heavy')*.25+g('gold')*.2;for(let i=0;i<3;i++)t[i]=clamp(t[i]);
 const r={p:e.p,v:e.v,t,main:top(t),g:clamp(e.v*.75+mx(...t)*.35-D('foul')*.5-g('rot')*.2,.05),fx:k.glow||g('moon')||typeof Pale!=='undefined'&&Pale.shine(s)>.3?'night':g('ember')||D('warm')>.45?'warm':''};
 seen.set(s,{e:k.eat,d:s.dr,k,r});return r}
// which part swells: the place has the first say, the plant the second
function part(c,s,r){const n=c&&c.need||[0,0,0,0,0],d=s.dr||{},D=k=>mx(0,d[k]||0),wet=c&&c.wet||0,w={fruit:1.1+D('sweet')+D('thirsty')*.5+wet,root:.45+n[0]*.8+n[2]*.6+D('deep')+D('knotty'),pod:.8+D('heavy')*.4+D('early')*.5,nut:.25+n[2]*.7+n[4]*.6+D('oily')*1.4,leaf:.6+n[3]*.9+D('bitter')+wet*.4,gourd:.25+n[0]*.6+D('hollow')*1.2+(s.rind?1.2:0)};let q=0;for(const k in w)q+=w[k];q*=r.next();for(const k in w)if((q-=w[k])<=0)return k;return'fruit'}
const fresh=(c,s,r)=>({p:part(c,s,r),v:r2(.2+r.next()*.28),f:[0,1,2].map(()=>r2((r.next()-.5)*.4))});
// a child bears a little more or less, a little sweeter or sourer. On good ground more often more
function drift(e,c,s,r){const need=c&&c.need||[0,0,0,0,0],good=clamp(.55-mx(...need)*.6)+(c&&c.wet>.4?.12:0),o={p:e.p,v:r2(clamp(e.v+(r.next()-.42+good*.25)*.22,.08,1)),f:(e.f||[0,0,0]).slice()},i=r.int(3);o.f[i]=r2(clamp(o.f[i]+(r.next()-.45)*.35,-.4,.5));if(r.next()<.03)o.p=part(c,s,r);return o}
const own=(a,b)=>new Rng(((a||1)*7919+(b||1)*104729+(G.day||1)*31)>>>0);
let kidN=0;
const CHILD=.03,ADJ={sweet:'Sweet',sour:'Tart',hearty:'Hearty'};
// the first two buds of a day count: while nothing here can be eaten the chance climbs from day to day, afterwards it is a rare thing again
let lk=[0,0];const luck=()=>{const x=G.land&&X(G.land);if(!x||G.day<7)return 0;if(!x.no)return CHILD;if(lk[0]!==G.day)lk=[G.day,0];return lk[1]++<2?mn(.25,(G.day-6)*.04):0};
function child(par,c,d){const l=d.look=d.look||{},r=own(par.id*(++kidN),rd((c.x||0)*97+(c.y||0)));if(par.look.eat){if(r.next()<.03&&par.look.eat.v<.3){l.eat=0;return}l.eat=drift(par.look.eat,c,par,r)}else if(!of(par)&&r.next()<luck())l.eat=fresh(c,{...par,dr:d.dr||par.dr},r)}
// a patch that stands well may begin to bear. A little surer every day it has not happened, and never certain
function arise(l){const x=X(l),n=new Map();let any=0;for(let i=0;i<l.N;i++){const id=l.live[i];if(!id)continue;let q=n.get(id);if(!q)n.set(id,q={n:0,e:of(SP(id))});q.n++}for(const q of n.values())if(q.e)any++;x.no=any?0:(x.no||0)+1;
 if(G.day<7||rnd()>(any?.08/any/any:mn(.3,(G.day-6)*.02)))return;// where plants are tended it takes one that was watered for ten days or so
 const td=Tend.on(l);let b=-1,bv=-9;const at=l.pod||l.home;for(let t=0;t<400;t++){const i=any?R.int(l.N):clamp((at[1]|0)+R.int(21)-10,1,l.H-2)*l.W+clamp((at[0]|0)+R.int(33)-16,1,l.W-2),id=l.live[i];if(!id||i===l.homeI||l.age[i]<10||td&&(l.age[i]<26||!Tend.fed(l,i,true))||of(SP(id))||SP(id).gift||SP(id).look.odd&&any)continue;const v=(l.soil[i]||0)+l.wet[i]*.4-Math.hypot(i%l.W-at[0],(i/l.W|0)-at[1])*.02+rnd()*.5;if(v>bv){bv=v;b=i}}if(b<0)return;
 const s=SP(l.live[b]),c=l.ctx(b),to=bears(s,fresh(c,s,own(s.id,b)));if(!to)return;let left=td?1:mx(1,mn(9,rd((n.get(s.id)||{n:1}).n*.12)));const X0=b%l.W,Y=b/l.W|0;for(let q=0;q<4&&left>0;q++)for(let v=-q;v<=q;v++)for(let u=-q;u<=q;u++){if(mx(Math.abs(u),Math.abs(v))!==q||left<1||!l.in(X0+u,Y+v))continue;const j=l.I(X0+u,Y+v);if(l.live[j]===s.id&&j!==l.homeI){l.live[j]=to;if(td)l.age[j]=10;left--}}l.dirty=true;l.count&&l.count()}
// birds and hares carry the seeds of what they eat, the better the farther. So a kind that bears holds its ground beside the others, up to a few dozen plants
function carried(l){if(Tend.on(l))return;const a=[];for(let i=0;i<l.N;i++){const id=l.live[i];if(id&&l.age[i]>9){const e=of(SP(id));if(e)a.push([i,e])}}const n=a.length;if(!n||n>45)return;for(let q=mn(4,n*.12+rnd()|0);q>0;q--){const[i,e]=a[R.int(n)];if(rnd()>.45+e.g*.5||!PART[e.p].w[sea(l)&3])continue;const id=l.live[i],s=SP(id);for(let t=0;t<14;t++){const x=i%l.W+R.int(9)-4,y=(i/l.W|0)+R.int(7)-3;if(!l.in(x,y))continue;const j=l.I(x,y);if(j===l.homeI||l.plots.has(j)||l._tn&&l._tn.has(j)||l.live[j]&&(of(SP(l.live[j]))||l.root[j]>100)||!l.canGrow(j,s)||l.miss(j,s)>.25)continue;l.live[j]=id;l.age[j]=4;l.dirty=true;break}}}
// a kind like this one that bears
function bears(s,e){const tw=G.species.find(q=>q.ate===s.id&&q.look.eat);if(tw)return tw.id;if(G.species.length>=78)return 0;const c=JSON.parse(JSON.stringify(s));for(const k of['id','k','tw','grew','sap','wick','saw','gift','used','usedDay','nm','ai','paled'])delete c[k];
 c.look={...c.look,eat:e,gen:(s.look.gen||0)+1};const pl=(s.base||s.name).replace(/^(Sweet|Tart|Hearty) /,'');let nm=ADJ[of(c).main]+' '+pl;while(G.species.some(q=>q.name===nm))nm+=' Too';Object.assign(c,{parent:s.id,ate:s.id,fam:s.fam||s.id,fate:'small',base:pl,name:nm,note:'',count:0,best:0,day:G.day,rar:s.rar||0});addSpecies(c);return c.id}
const sea=l=>{try{return typeof Season!=='undefined'&&l.ex&&l.ex.season?Season.at(l).season|0:1}catch(e){return 1}};
function ripe(l,i,s){const e=of(s=s||SP(l.live[i]));if(!e||l.age[i]<10||l.deep)return false;const w=PART[e.p].w[sea(l)&3];if(!w)return false;const d=G.day||1,p=G.picked&&G.picked[l.n]&&G.picked[l.n][i];if(p)return d-p>=PART[e.p].d-(l.wet[i]>.45?1:0)+(w<2?2:0);return(d+(hash2(i,77)*5|0))%5<w}
// take what hangs on it. Good ground and a good kind give more
function crop(l,i){const s=SP(l.live[i]),e=of(s);if(!e||!ripe(l,i,s))return null;((G.picked||(G.picked={}))[l.n]||(G.picked[l.n]={}))[i]=G.day;l.dirty=true;const big=e.p==='gourd',n=mx(1,rd((big?.6:2)+e.v*(big?2:3.2)+((l.soil[i]||0)>.7?1:0)+(hasGene(s,'twin')?1:0)+(s.look.giant?1:0)));return{id:key(s),n,s,e}}
// by hand: it comes down in a little shower, one after the other, and jumps into your arms
function gather(l,i){const c=crop(l,i);if(!c)return false;const x=i%l.W+.5,y=(i/l.W|0)+.95,h=c.e.p==='root'||c.e.p==='gourd'?.1:mn(2.6,Flora.height(c.s.look)*.7),w=mn(1.1,Flora.wide(c.s.look)*.7);for(let k=0;k<c.n;k++)Drops.add('fruit',x+(rnd()-.5)*w*2,y+rnd()*.3,{id:c.id,z:h*(.7+rnd()*.5)+.1,vz:h<.5?2.6+rnd():.4,vx:(rnd()-.5)*1.2,wait:k*.055});
 (Juice.rustle?Juice.rustle(i):Juice.wob(i,.4));if(c.e.p==='root')Juice.dust(x,y,9,l.L.dirt[1]);else Juice.leaves(x,y-h*.6,6,leafRamp(c.s));Juice.sound(c.e.p==='root'?'dig':'fruit');return true}
// ---------- 2 foods. A plant's number can be given away again, so a food carries all it needs itself
const B=()=>G.foods||(G.foods={n:0,k:{}});let sigs=null,sigOf=null;
const book=()=>{const b=B();if(sigOf!==b.k){sigOf=b.k;sigs=new Map();for(const id in b.k){sigs.set(b.k[id].sg,id);list(id)}}return b};
// so that the old cooking by the fire understands it too
const list=id=>{const e=B().k[id],t=e.t;W_FOOD[id]=[nameOf(e),/meat|fish/.test(e.p)?e.p:e.p==='root'||e.p==='leaf'?'root':'fruit',rd(t[0]*5),rd(t[2]*2)+(/meat|fish/.test(e.p)?2:0),rd(t[1]*5),rd(t[2]*3),e.fx==='night'?3:0]};
const reg=(sg,e)=>{const b=book();let id=sigs.get(sg);if(id&&b.k[id])return id;id='f'+(++b.n);e.sg=sg;b.k[id]=e;sigs.set(sg,id);list(id);return id};
// kinds of one family that taste alike share a basket
function key(s){const e=of(s);if(!e)return null;const n=s.base||s.name,sg=n+'|'+e.p+'|'+e.main+'|'+rd(e.g*3);book();return sigs.get(sg)||reg(sg,{b:n,p:e.p,t:e.t.map(r2),g:r2(e.g),fx:e.fx,c:hue(s,e),h:''})}
const HUEP={root:28,pod:54,nut:28,leaf:104,gourd:40};
const hue=(s,e)=>{const h=s.look.bloom||0,m=(a,b,k)=>a+(((b-a+540)%360)-180)*k,H=e.p==='fruit'?m(h,h>75&&h<190?20:h,.75):m(HUEP[e.p],h,e.p==='pod'?.3:.22);return e.p==='root'?ramp(H,.42,.6):e.p==='nut'?ramp(H,.5,.42):e.p==='pod'?ramp(H,.62,.58):e.p==='leaf'?ramp(m(s.look.hue||100,104,.4),.55,.46):ramp(H,.74,e.t[0]>.6?.55:.48)};
// anything else in the pantry: meat, fish, honey, the old berries, milk, eggs
const OLDC={milk:'#f6f0e2',egg:'#efe0c4',grape:'#7d469c',plum:'#8c4a86'};
const info=id=>{const e=B().k[id];if(e)return book()&&e;const w=typeof W_FOOD!=='undefined'&&W_FOOD[id]||['Food','fruit',2,0,1,0,0],t=[w[2]/5,w[4]/5,mx(w[3]/4,w[5]/5)].map(v=>clamp(v)),c=OLDC[id]||(typeof Wild!=='undefined'&&Wild.tint?Wild.tint(id):'#cf5247');return{b:w[0].replace(/ berries$/i,''),p:id==='milk'||id==='egg'?id:w[1]==='mush'?'leaf':w[1]==='berry'?'fruit':w[1],t,g:.45,fx:'',c:[mix(c,'#2a1428',.6),mix(c,'#3a2030',.3),c,mix(c,'#ffe8b8',.35),mix(c,'#fff6dc',.65)],h:'',old:1}};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const nameOf=e=>cap((e.a?e.a+' ':'')+(HOW[e.h]&&HOW[e.h][4]?HOW[e.h][0]:e.h?e.b+' '+HOW[e.h][0]:PART[e.p]?e.b+' '+PART[e.p].n:e.b));
const name=id=>B().k[id]?nameOf(info(id)):typeof W_FOOD!=='undefined'&&W_FOOD[id]?W_FOOD[id][0]:'Food';
// ---------- 3 put it in, wait, take it out. Anything goes into anything and always becomes something better. [word, picture, tint, how much of it, stands alone]
const HOW={wine:['wine','jug','#7a2440',.35],cider:['cider','jug','#c9a03a',.45],ale:['ale','jug','#b9782a',.55],broth:['broth','jug','#8a5a34',.5],kefir:['Sour milk','jug','#f4ecd8',.8,1],
 jam:['jam','jar','#a02a30',.2],pickle:['pickles','jar','#8a9a3a',.35],preserve:['preserves','jar','#a86a32',.35],butter:['Butter','cheese','#f6d878',.85,1],
 compote:['compote','bowl','#d8743a',.2],pie:['pie','loaf','#c98a42',.6],soup:['soup','bowl','#c98a3a',.25],stew:['stew','bowl','#7a4428',.4],pancake:['Pancakes','loaf','#e0a850',.7,1],pudding:['Pudding','bowl','#fbe8cc',.7,1],punch:['punch','bowl','#a03a3a',.2]};
// days, what it becomes by its taste, what else. Into the jug by day, ready the next morning; the pot is a matter of a minute
const V={jug:[.75,['wine','cider','ale'],{milk:'kefir',meat:'broth',fish:'broth',egg:'broth'}],jar:[.5,['jam','pickle','preserve'],{milk:'butter'}],pot:[.1,['compote','soup','stew'],{milk:'pudding',egg:'pancake',jug:'punch',jar:'pie'}]},AGE=8;
const what=(e,q)=>e.h&&q[2][HOW[e.h][1]]||!e.h&&q[2][e.p]||q[1][T.indexOf(top(e.t))];
function made(id,h,old){const e=info(id);if(e.h===h&&!old)return id;if(old){if(e.a)return id;return reg(e.sg+'>old',{...e,a:'Old',g:r2(clamp(e.g+.15))})}
 const root=e.r||id,sg=(info(root).sg||root)+'>'+h;book();if(sigs.has(sg))return sigs.get(sg);const q=HOW[h];return reg(sg,{b:e.b,p:e.p,t:e.t,g:r2(clamp(e.g+.22)),fx:e.fx||(V.pot[1].includes(h)||h==='punch'||h==='pie'?'warm':''),c:e.c.map((c,i)=>i<1?mix(mix(c,q[2],q[3]),'#2a1428',.4):mix(c,q[2],q[3])),h,a:'',r:root})}
const memo=new Map(),pic=id=>{const e=info(id);return e.h&&HOW[e.h][1]||e.p};
// what a food in a vessel is after so many days. Same answer every time, so it can be asked for time spent elsewhere too. Drinks get better with age, nothing ever spoils
function turn(id,v,days,helped=1){const q=V[v]||V.pot,d=days*(helped||1);if(d<q[0])return{id,n:1,done:false,stage:clamp(d/q[0])};const old=q===V.jug&&d>=AGE?1:0,k=id+'|'+q[0]+old;if(memo.w!==B()||memo.size>300){memo.clear();memo.w=B()}let o=memo.get(k);if(!o){o=made(id,what(info(id),q));if(old)o=made(o,0,1);memo.set(k,o)}return{id:o,n:1,done:true,stage:1}}
// how somebody likes it, -1 to 1: a favourite taste, one they leave on the plate, and one thing made that they come back for
const palate=p=>{const a=hash2(p*17+3,41)*3|0,m=Object.keys(HOW);return[T[a],T[(a+1+(hash2(p,87)*2|0))%3],m[hash2(p*5,19)*m.length|0]]};
const likes=(p,id)=>{const e=info(id),m=top(e.t),[a,b,h]=palate(typeof p==='object'?p.id:p);return clamp((m===a?.5:m===b?-.45:.1)+(e.g-.4)*.6+(e.h&&e.h===h?.4:0),-1,1)};
// ---------- 4 the mouth. Never needed. It heals; cooked things warm you a while, and what glows lets you see in the dark
const SAY={sweet:'Sweet.',sour:'Sour. Your eyes water a little.',hearty:'Hearty. That fills you.'},FX={warm:'It warms you from inside.',night:'The shadows look thinner.'};
const tells=id=>{const e=info(id);return e.old&&!OLDC[id]?'':e.y?SAY[top(e.t)]:e.old?'':'You have not tried it.'};
function eat(id){const e=info(id),m=G.me;if(!Wild.spend(id))return false;if(B().k[id])e.y=1;Juice.sound('eat');UI.sig='';if(G.hp<G.maxHp){G.hp=mn(G.maxHp,G.hp+(e.g>.6?2:1));UI.hearts();Juice.heart(m.x,m.y-1.6)}const f=e.fx;if(f){Wild.unbuff();G.buff={k:f,day:G.day,m:id,till:mn(24,G.hour+6)}}say(e.g<.2?'Not very good. But it is food.':SAY[top(e.t)]+(f?' '+FX[f]:''));return true}
// lay food somewhere: into a basket if one stands there, otherwise on the ground
function into(l,x,y,id,n,plain){if(!plain&&Food.basket){n-=Food.basket(l,x,y,id,n)||0;if(n<1)return}const h=X(l).h,q=h.find(q=>q.id===id&&Math.hypot(q.x-x,q.y-y)<.9);if(q){q.n=mn(40,q.n+n);return}h.push({x:r2(x),y:r2(y),id,n,d:G.day});if(h.length>30)h.shift()}
const thing=(o,l)=>{if(!o||l.deep||l!==G.land)return null;const q=X(l).h.find(q=>Math.hypot(q.x-o.wx,q.y-.2-o.wy)<.55);return q?{t:'heap',own:Food,q,x:q.x,y:q.y,name:name(q.id),sub:'Pick up'}:null};
function doIt(T_){const x=X(G.land),q=T_.q;if(!x.h.includes(q))return;x.h=x.h.filter(a=>a!==q);Wild.gain(q.id,q.n,q.x,q.y)}
// ---------- 5 animals know first: small ones go to whatever is ripe and nibble
let nT=0,near=[];
const small=o=>/hare|fowl|runner/.test(o.k)||/bird|rabbit|deer/.test(o.kind||'');
function tick(l,dt){if(!G.me||Game.demo||!G.land)return;if((nT-=dt)>0)return;nT=1.6;if(G.hour>=18.5&&H().d!==G.day)supper(G.land,G.day);if(l!==G.land||l.deep||!l.live)return;const m=G.me;near=[];const x0=mx(1,(m.x|0)-15),x1=mn(l.W-1,(m.x|0)+16),y0=mx(1,(m.y|0)-9),y1=mn(l.H-1,(m.y|0)+10);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*l.W+x,id=l.live[i];if(id&&l.age[i]>9){const s=SP(id);if(of(s)&&Flora.shown(l,i,s)===3)near.push({i,x:x+.5,y:y+.9,e:of(s)})}}
 if(near.length>60){const k=Math.ceil(near.length/60);near=near.filter((q,i)=>i%k===0)}if(!near.length||rnd()<.3)return;let K=null;try{K=Habit.of(l).K}catch(e){}if(!K)return;const c=K.movers().filter(w=>(w.k==='beast'||w.k==='wild')&&small(w.o));if(!c.length)return;const w=c[R.int(c.length)];let b=null,bd=12;for(const q of near){const d=Math.hypot(q.x-w.o.x,q.y-w.o.y)-q.e.g*3;if(d<bd){bd=d;b=q}}if(!b)return;
 if(Math.hypot(b.x-w.o.x,b.y-w.o.y)>1.7)return K.come(w,b.x,b.y-.3);w.o.wait=mx(w.o.wait||0,2.5);w.o.flip=b.x>w.o.x;Juice.wob(b.i,.5);if(rnd()<.08)crop(l,b.i)}
// milk: stroke an animal that trusts you and has eaten, once a day
function milk(a){if(!a||!/^(cow|goat|sheep)$/.test(a.k)||a.sex||a.tr<40||G.day-(a.fd||-9)>1||a.ml===G.day||G.day-a.b<Herd.K[a.k].grow)return;a.ml=G.day;Wild.gain('milk',a.k==='cow'?2:1,a.x,a.y);Juice.sound('pet',2)}
// geese leave an egg in the grass now and then, and it lies there a few days
function eggs(l){const x=X(l),f=typeof Wild!=='undefined'&&G.wild&&(Wild.list||[]).filter(a=>a.k==='fowl'&&a.st!=='dead');if(f&&f.length&&x.h.filter(q=>q.id==='egg').length<3&&rnd()<.5){const a=R.pick(f);if(Wild.open(l,a.x,a.y))into(l,a.x,a.y,'egg',1+R.int(2))}x.h=x.h.filter(q=>q.n>0&&G.day-q.d<(q.id==='egg'?4:12))}
// ---------- 6 the table. Whoever lives with you eats what you put on it, each evening. Everybody else looks after themselves
const from=[],hyp=(a,x,y)=>Math.hypot(a.x-x,a.y-y);
// all food standing about, in baskets and on the ground, nearest first
const around=(l,x,y,r)=>{const o=[];for(const f of from)try{for(const b of f(l)||[])if(b.n>0||b.table)o.push(b)}catch(e){console.warn('food',e)}for(const q of X(l).h)o.push({x:q.x,y:q.y,id:q.id,get n(){return q.n},take(k){q.n-=k}});return o.filter(b=>hyp(b,x,y)<r&&(b.n>0||b.table)).sort((a,b)=>hyp(a,x,y)-hyp(b,x,y))};
const H=()=>G.house||(G.house={ok:1,d:G.day-1,g:{}});
// partner, and children until they move out
const home=()=>{const m=typeof Family!=='undefined'&&Family.me&&Family.me();if(!m)return[];const h=typeof Homes!=='undefined'&&Homes.mine(),q=Family.get(m.mate),at=p=>p.home===m.home||h&&p.home===h.id||q&&p.home===q.home||!p.home&&Family.age(p)<20;return G.people.filter(p=>p.id!==m.id&&!p.dead&&p.land===m.land&&at(p)&&(p.id===m.mate||m.kids.includes(p.id)))};
const door=l=>{const h=typeof Homes!=='undefined'&&Homes.mine();return h&&h.land===l.n?[h.x+.5,h.y+1.4]:l.fire&&l.fire[0]>0?l.fire:l.home};
// the table, and whatever stands or lies near the door
const board=l=>{const d=door(l),a=around(l,d[0],d[1],60);return[...a.filter(b=>b.table),...a.filter(b=>!b.table&&hyp(b,d[0],d[1])<6.5)]};
const table=()=>{const l=G.land,b=l&&board(l),a=b&&b[0];if(!a)return null;const all=b.filter(q=>hyp(q,a.x,a.y)<1.5);return{x:a.x,y:a.y,has:all.filter(q=>q.n>0).map(q=>[q.id,q.n]),take(id,n=1){let m=0;for(const q of all)if(q.id===id&&q.n>0&&m<n){const k=mn(q.n,n-m);q.take(k);m+=k}return m},put(id,n=1){if(a.put)return a.put(id,n)||0;into(l,a.x,a.y,id,n,1);return n}}};
const grp=id=>{const e=info(id);return e.h?HOW[e.h][1]:e.p};
// fed or not fed, that is all; different things in the last days are a small extra. 1, .9 or, when they had to look for something themselves, .5
const fed=()=>!H().ok?.5:Object.keys(H().g).length>2?1:.9;
const bite=p=>{const a=Family.age(p);return a<3?0:a<12?.5:1};
function supper(l,day){const h=H(),ps=home();h.d=day;h.n=ps.length;h.need=ps.reduce((n,p)=>n+bite(p),0);if(!h.need){h.ok=1;return}let got=0,due=0;const b=board(l),last=q=>h.g[grp(q.id)]||0;for(const p of ps){const w=bite(p);if(!w)continue;due+=w;if(got<due-.01){const c=b.filter(q=>q.n>0).sort((a,c)=>last(a)-last(c)||info(c.id).g-info(a.id).g)[0];if(!c)break;c.take(1);got++;h.g[grp(c.id)]=day;h.last=name(c.id);if(typeof Village!=='undefined'&&Village.ate)Village.ate(p,c.id)}}for(const g in h.g)if(day-h.g[g]>5)delete h.g[g];
 h.ok=got>=h.need*.7?1:0;if(!h.ok){const o=bearing(l,[door(l)],14,1);for(let k=0;k<2&&o.length;k++)crop(l,o.splice(R.int(o.length),1)[0])}}
// plants near these places that bear, ripe ones only if asked. Never what you tend, never the last of a kind
function bearing(l,c,r,rp){const W=l.W,o=[],done=new Set(),n=new Set();for(const[hx,hy]of c)for(let y=mx(1,(hy|0)-(r*.7|0));y<mn(l.H-1,(hy|0)+(r*.8|0));y++)for(let x=mx(1,(hx|0)-r);x<mn(W-1,(hx|0)+r+1);x++){const i=y*W+x,id=l.live[i];if(!id||i===l.homeI||l.age[i]<10||done.has(i)||l._tn&&l._tn.has(i))continue;const s=SP(id),e=of(s);if(!e||rp&&!(ripe(l,i,s)&&Flora.shown(l,i,s)===3))continue;done.add(i);if(n.has(id)||!rp)o.push(i);n.add(id)}return o}
// the others live from their own doorsteps. More good things growing there, a little more life
function village(l){const x=X(l);if(!(G.people||[]).some(p=>p.land===l.n&&p.id!==G.self)){x.e=undefined;return}const h=(G.homes||[]).filter(h=>h.land===l.n).slice(0,12),o=bearing(l,h.length?h.map(q=>[q.x,q.y]):[l.home],11),k={};for(const i of o){const id=l.live[i];k[id]=(k[id]||0)+1}x.k=Object.keys(k).sort((a,b)=>k[b]-k[a]).slice(0,3).map(id=>key(SP(+id)));const v=clamp(o.length/40);x.e=x.e===undefined?v:r2(lerp(x.e,v,.2))}
const plenty=n=>{const l=Family.land(n),x=l&&X(l);return!x||x.e===undefined?1:.6+.4*x.e};
const TALK=[['There was not much for supper. We put a stone in the soup for company.','I went out and looked for something green this morning. I found some.','I am allowed to lick the pot. There is not much on it.'],['We eat well here. My belt says so.','There was so much {f} that I gave some to a hare.','I ate {f} until I had to lie down.']];
function line(p){const h=H();if(!h.n||!home().some(q=>q.id===p.id)||hash2(p.id*7,G.day)>(h.ok?.2:.6))return'';const s=TALK[h.ok?1:0][Family.age(p)<12?2:hash2(p.id,G.day*3)*2|0];return/\{f\}/.test(s)&&!h.last?'':s.replace(/\{f\}/g,h.last)}
// ---------- 7 joining on
const keep=[()=>Object.keys(G.pantry||{}),()=>G.lands.flatMap(l=>l.ex&&l.ex.food?[...(l.ex.food.k||[]),...(l.ex.food.h||[]).map(q=>q.id)]:[]),()=>(Drops.list||[]).map(d=>d.id)];
function tidy(){const b=book(),K=Object.keys(b.k);if(K.length<220)return;const u=new Set(keep.flatMap(f=>{try{return f()||[]}catch(e){return[]}}));for(const id of[...u])if(b.k[id]&&b.k[id].r)u.add(b.k[id].r);for(const id of K){if(u.has(id))continue;sigs.delete(b.k[id].sg);delete b.k[id];delete W_FOOD[id]}memo.clear();for(const s of G.species){const e=of(s);if(e)e.id=0}}
function morning(l){if(!l||l.deep||l.kind)return;try{if(l===G.land){arise(l);carried(l);if((H().d||0)<G.day-1)supper(l,G.day-1);eggs(l)}for(const q of G.lands)Food.village(q);tidy()}catch(e){console.warn('food',e)}}
const wrap=(o,n,f)=>{const w=o&&o[n];if(!w)return;o[n]=function(...a){return f.call(this,(...b)=>w.apply(this,b.length?b:a),...a)}};
let tied=0;
function init(){B();book();memo.clear();Object.assign(W_FOOD,{milk:W_FOOD.milk||['Milk','fruit',1,2,0,0,0],egg:W_FOOD.egg||['Egg','fruit',0,3,0,1,0]});if(tied)return;tied=1;const mine=id=>B().k[id];
 // the plant's own rules: which has food on it, when, and what falls
 Flora.food0=Flora.food;Flora.food=k=>{if(!k)return null;const s=who.get(k)||k.eat&&who.get(k.eat),e=s&&of(s);if(e)return e.id&&mine(e.id)?e.id:e.id=key(s);return k.eat?'eat':Flora.food0(k)};wrap(Flora,'kind',(w,id)=>mine(id)?'fruit':w());wrap(Flora,'ripe',(w,l,i,s)=>of(s)?ripe(l,i,s):false);// small ones that bear are always there to be seen, while there are not many of them
 wrap(Flora,'shown',(w,l,i,s)=>{const v=w();return v<2&&l.age[i]>9&&s.count<60&&of(s)&&Flora.tier(s.look)<2?Flora.ripe(l,i,s)?3:2:v});wrap(Flora,'gather',(w,l,i)=>gather(l,i));
 wrap(Flora,'thing',(w,o,l)=>{if(!l.live||l===G.deep)return null;const wx=o.wx===undefined?o.x+.5:o.wx,wy=o.wy===undefined?o.y+.5:o.wy;for(let b=9;b>=0;b--)for(let a=-3;a<4;a++){const x=o.x+a,y=o.y+b;if(!l.in(x,y))continue;const i=y*l.W+x,s=l.live[i]&&SP(l.live[i]),e=s&&of(s);if(!e)continue;const up=y+.88-wy,h=mx(.8,Flora.height(s.look));if(up<-.15||up>h||Math.abs(wx-x-.5)>mx(.5,Flora.wide(s.look)*.85))continue;if(Flora.shown(l,i,s)===3)return{t:'fruit',x:x+.5,y:y+.95,own:Flora,i,l,name:s.name,sub:e.p==='root'?'Pull':'Pick'}}return null});
 if(typeof Drift!=='undefined')wrap(Drift,'child',(w,p,c)=>{const d=w();if(d&&p&&p.look&&c)try{child(p,c,d)}catch(e){console.warn('food',e)}return d});
 wrap(Drops,'take',(w,d)=>{if(d.k!=='fruit')return w();if(typeof d.id==='number'||d.id==='eat'){const s=SP(d.id);d.id=s&&of(s)?key(s):'fruit'}if(!mine(d.id))return w();const n=G.time-(Drops.last||0)<.5?(Drops.n=(Drops.n||0)+1):(Drops.n=0);Drops.last=G.time;Juice.sound('pick',n);Juice.sparks(G.me.x,G.me.y-1.3,3,'#fff0b0');Wild.add(d.id,1);G.stat.fruit=(G.stat.fruit||0)+1;if(typeof Bag!=='undefined')Bag.last=name(d.id)});
 wrap(Wild,'eat',(w,id)=>G.pantry[id]&&(mine(id)||OLDC[id])?eat(id):w());wrap(Wild,'icon',(w,id)=>Food.icon&&(mine(id)||OLDC[id])?Food.icon(id):w());wrap(Wild,'tint',(w,id)=>mine(id)?tint(id):OLDC[id]||w());wrap(Wild,'buff',(w,k)=>w()&&!(G.buff&&G.buff.till&&G.hour>G.buff.till));
 if(typeof Herd!=='undefined')wrap(Herd,'do',(w,T_)=>{const a=T_.a,b=a&&a.st,r=w();if(a&&a.st!==b&&a.st===G.day)milk(a);return r});
 if(typeof Family!=='undefined')wrap(Family,'talk',(w,p)=>{const r=w();try{const t=line(p);if(t&&r&&!r.prob)r.doing=t+(r.doing&&r.doing.length<120?' '+r.doing:'')}catch(e){}return r})}
const tint=id=>info(id).c[2];
const peek=l=>{const x=X(l),h=H();return{e:x.e,ok:h.ok,n:h.n}};
return{T,PART,HOW,V,of,ripe,crop,gather,key,hue,info,name,tint,taste:id=>top(info(id).t),good:id=>info(id).g,likes,palate,takes:()=>true,turn,pic,say:tells,eat,into,from,keep,around,arise,bears,bearing,home,table,fed,supper,village,plenty,welcome:plenty,line,peek,sea,thing,do:doIt,tick,init,morning,land:X,near:()=>near,basket:null}})();
