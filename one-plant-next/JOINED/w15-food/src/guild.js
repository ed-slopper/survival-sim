'use strict';
// ---------- what plants do for each other, and to each other. Only for lands of version 3; older ones never notice.
// GARDEN.md says which of it is proven. Nothing here is told to anybody: it shows in colour, size, a lean, eaten leaves, litter and insects.
// One number for every living tile, its vigour (100 is ordinary), follows from the ground and from who stands near:
//  1 knots on the roots feed the neighbours, the older the more   2 deep roots do a little of the same   3 a mixed stand does better, year by year
//  4 a thick stand of one kind gets sick, is eaten and thins out   5 the sweetest leaf is eaten first, foul and bitter ones are left alone
//  6 rough first comers fade where the ground is rich and dark    7 the rim of a stand is its best part   8 seedlings live longer beside something taller, or fed
//  9 cut leaves left lying keep the damp and feed the ground     10 a kind long in one place does better there   11 flowers bring insects and they bring seed
// Kept in land.ex.guild: leaves lying about, and where a kind has been at home. The rest is worked out again.
const Guild=(()=>{
const K={feed:22,deep:7,mix:4,sick:46,rim:10,litter:8,home:12,rough:24,sun:18,miss:55,thin:.0065,from:400,pull:.12};
const mn=Math.min,mx=Math.max,fl=Math.floor;
const on=l=>!!(l&&l.ver>2&&!l.deep&&!l.kind&&l.N&&l.need&&l.need.length===5);
class State{toJSON(){return{lit:this.lit,home:this.home}}}
// ---------- what a kind is like, read from its body and its abilities. Kept until the list of kinds changes
let kinds=[],known=0,list=null;
const read=s=>{const d=s.dr||{},g=q=>hasGene(s,q)?1:0,L=s.look||{};return{
 feed:clamp(mx((d.knotty||0)*1.4,g('rot')*.8)),deep:clamp(mx(d.deep||0,g('deep'))),sweet:(d.sweet||0)+g('sweet')*.8-(d.bitter||0)-(d.foul||0)*.6,foul:clamp((d.foul||0)+(d.bitter||0)*.5+g('thorn')*.3),
 rough:clamp(L.form==='weed'&&!(d.night>0)?.55:0+(s.tr&&s.tr.need?(s.tr.need[0]+s.tr.need[4])*.8:0)-g('moon')-g('glow')),flower:L.flowers||L.bloom!==undefined?1:0,shade:clamp(speciesPower(s,3,{cold:0,dark:.5})*1.6)}};
const kind=id=>{if(list!==G.species||known!==G.species.length){list=G.species;known=list.length;kinds=[]}return kinds[id]||(kinds[id]=SP(id)?read(SP(id)):read({genes:[]}))};
const block=(l,i)=>((i/l.W|0)>>5)*64+((i%l.W)>>5);
const homeOf=(s,id,b)=>{const h=s.home[id];return h&&h[b]?mn(1,h[b]/12):0};
function of(l){if(!on(l))return null;const x=l.ex=l.ex||{};let s=x.guild;if(s instanceof State&&s._l===l)return s;const old=s&&typeof s==='object'?s:{};s=x.guild=new State();s._l=l;
 s.lit=(Array.isArray(old.lit)?old.lit:[]).filter(q=>Array.isArray(q)&&q[0]>=0&&q[0]<l.N);s.home=old.home&&typeof old.home==='object'&&!Array.isArray(old.home)?old.home:{};
 const N=l.N;s._V=new Uint8Array(N).fill(100);s._B=new Uint8Array(N);s._P=new Uint8Array(N);s._F=new Uint8Array(N);s._K=new Uint16Array(N);s._n=0;s._todo=[];s._lt=new Map(s.lit);
 for(let i=0;i<N;i++)if(l.live[i])tile(l,s,i,1);return s}
// ---------- one tile. first: settle at once
const near=new Map();
function tile(l,s,i,first){const id=l.live[i],W=l.W,N=l.N;if(!id){s._F[i]=0;s._P[i]=0;if(s._B[i])s._B[i]=mx(0,s._B[i]-3);return}const me=kind(id),age=l.age[i],V=s._V;let same=0,live=0,feed=0,deep=0,tall=0,fl2=0,sweet=-9,foul=0,open=0;near.clear();
 for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){if(!a&&!b)continue;const j=i+a+b*W;if(j<0||j>=N)continue;const q=l.live[j];if(!q){if(!l.solid[j])open++;continue}live++;const c=1>=mx(a<0?-a:a,b<0?-b:b),k=kind(q);if(q===id)same++;else near.set(q,1);
  if(c&&l.age[j]>8){const w=mn(1,l.age[j]/60);if(k.feed)feed+=k.feed*w;if(k.deep)deep+=k.deep*w;if(l.age[j]>age+25)tall=1}
  if(l.age[j]>9){if(k.flower)fl2++;if(q!==id&&k.sweet>sweet)sweet=k.sweet;if(q!==id&&k.foul>foul)foul=k.foul}}
 // enemies of one kind gather where that kind stands thick, and take longer to go than to come
 const crowd=clamp((same-15)/8)*mn(1,age/40),t=crowd*200*(1-mn(.5,near.size*.12))*(1-me.foul*.4),B=s._B[i];s._B[i]=first||s._K[i]!==id&&!B?t:t>B?mn(t,B+7):mx(t,B-2);s._K[i]=id;const sick=s._B[i]/200;
 const pest=clamp(sick*(sweet>me.sweet+.3?.45:1)*(1-foul*.35)+(live>6&&me.sweet>.5?.3*me.sweet:0));s._P[i]=pest*200;
 // insects come for flowers, more of them for several sorts
 s._F[i]=fl2>1&&live?mn(200,(mn(fl2,10)*7+near.size*22)):0;
 let v=100+K.feed*mn(1,feed*.55)+K.deep*mn(1,deep*.5)+K.mix*mn(3,near.size)*(live>5?1:.3)-K.sick*mx(sick*.75,pest*.8)-K.miss*l.miss(i,SP(id));
 if(live>5&&open>3)v+=K.rim*(l.eff(0,i)>.55?-.4:1);if(s._lt.has(i))v+=K.litter;v+=K.home*homeOf(s,id,block(l,i));
 const so=l.soil[i];if(me.rough)v+=so>.7&&l.green[i]>.6&&near.size?-K.rough*me.rough*clamp((so-.7)*4):so<.55?8*me.rough:0;
 if(age<14){const dry=l.eff(0,i)>.45;if(dry&&l.green[i]<.3&&!tall)v-=K.sun;else if(dry&&tall)v+=6;
  if((tall&&dry||feed>.3)&&l.root[i]<2)l.root[i]=2}
 v=clamp(v,30,150);V[i]=first?v:V[i]+(v-V[i])*.5+(v>V[i]?.5:0);
 // a sick old plant in the thick of its own kind gives up now and then, and its leaves stay. Only where there are plenty
 if(!first&&V[i]<72&&crowd>.4&&age>30&&l.pop>K.from&&i!==l.homeI&&!l.root[i]&&!l.can[i]&&!l.keep[i]&&!l.busy[i]&&rnd()<K.thin*(1+sick)){l.live[i]=0;l.age[i]=0;if(G.me&&l===G.land&&Math.hypot(i%W-G.me.x,(i/W|0)-G.me.y)<34)lay(l,i);l.dirtyCount=1}}
function lay(l,i){const s=of(l);if(!s||l.water[i]||l.solid[i])return;if(s._lt.has(i))s.lit=s.lit.filter(q=>q[0]!==i);s.lit.push([i,G.day]);if(s.lit.length>220)s.lit.shift();s._lt=new Map(s.lit)}
// what is left of the round, a little in every frame, so that nobody feels it
function some(l,s,n){const T=s._todo,W=l.W,cw=s._cw;while(n-->0&&T.length){const k=T.pop(),X=k%cw*4,Y=(k/cw|0)*4;for(let y=Y;y<Y+4&&y<l.H;y++)for(let x=X;x<X+4&&x<W;x++){const i=y*W+x;if(l.live[i]||s._B[i]||s._F[i])tile(l,s,i)}}}
const tick=l=>{const s=on(l)&&l.ex&&l.ex.guild;if(s&&s._l===l&&s._todo.length)some(l,s,45)};
// ---------- six times a day, a third of the land each time, and only where something lives
function work(l){const s=of(l);if(!s)return;const w=typeof Water!=='undefined'&&Water.of(l),W=l.W,k0=s._n++%3;some(l,s,1e9);if(w&&w._list&&w._cw){const L=w._list,cw=w._cw,small=L.length<900;for(let q=0;q<L.length;q++){const k=L[q];if(small||k%3===k0)s._todo.push(k)}s._cw=cw}else for(let i=k0;i<l.N;i+=3)if(l.live[i])tile(l,s,i);
 for(const[i]of s.lit)if(!l.water[i]){if(w&&w._M?w._M[i]>.1:l.wet[i]>.1)l.wet[i]=mx(l.wet[i],.34);if(l.soil[i]>=.45&&l.soil[i]<.9)l.soil[i]=mn(.9,l.soil[i]+.006)}}
// every morning: old leaves are gone, and a kind that stands well somewhere is a little more at home there
function morning(l){const s=of(l);if(!s)return;s.lit=s.lit.filter(q=>G.day-q[1]<6);s._lt=new Map(s.lit);const n=new Map(),W=l.W;for(let i=0;i<l.N;i++){const id=l.live[i];if(id&&l.age[i]>20&&s._V[i]>94){const k=id*4096+block(l,i);n.set(k,(n.get(k)||0)+1)}}
 for(const id in s.home)for(const b in s.home[id])if(!n.has(+id*4096+ +b)){if((s.home[id][b]-=.5)<=0)delete s.home[id][b]}for(const[k,c]of n)if(c>7){const h=s.home[k/4096|0]||(s.home[k/4096|0]={});h[k%4096]=mn(12,(h[k%4096]||0)+1)}for(const id in s.home)if(!Object.keys(s.home[id]).length)delete s.home[id]}
// ---------- for others. pick: how much the wind's choice for this tile leans away from a kind (minus: towards it)
function pick(l,i,q){const s=of(l);if(!s)return 0;const k=kind(q);let v=0,n=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(l.live[i+a+b*l.W]===q)n++;v+=mx(0,n-2)*.022;if(s._K[i]===q)v+=s._B[i]/200*.1;v-=.025*homeOf(s,q,block(l,i));if(k.rough)v+=l.soil[i]<.55?-.03*k.rough:l.soil[i]>.75?.04*k.rough:0;if(k.feed&&l.soil[i]<.6)v-=.03*k.feed;return clamp(v,-K.pull,K.pull)}
const vigour=(l,i)=>{const s=of(l);return s?s._V[i]:100};
// how much more or less seed a plant bears
const seeds=(l,i)=>{const s=of(l);return s?clamp(.4+.6*s._V[i]/100,.7,1.25)*(1+.2*mn(1,s._F[i]/120)):1};
// ---------- what stands round a place, for whoever is born there
function around(l,i){const s=of(l);if(!s)return undefined;const W=l.W,o={},c={},x=i%W,y=i/W|0;let live=0,feed=0,tall=0,flo=0,cut=0,open=0,top=0,sick=0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){if(!l.in(x+a,y+b))continue;const j=i+a+b*W;if(s._lt.has(j))cut++;const q=j===i?0:l.live[j];if(!q){if(j!==i&&!l.solid[j])open++;continue}live++;c[q]=(c[q]||0)+1;if(c[q]>top)top=c[q];const k=kind(q),r=mx(Math.abs(a),Math.abs(b));if(r<2&&l.age[j]>7&&k.feed>.25)feed++;if(l.age[j]>20&&Flora.height&&Flora.height(SP(q).look)>2.4)tall++;if(k.flower&&l.age[j]>9)flo++;sick=mx(sick,s._B[j])}
 const n=Object.keys(c).length;if(top>13&&n<3||sick>110)o.crowd=1;if(feed)o.feeder=1;if(tall>1||l.need[3][i]>.5&&live>3)o.under=1;if(l.worn&&l.worn[i]>45)o.trod=1;if(cut)o.cut=1;if(live<2)o.alone=1;if(n>2&&flo>4)o.flowers=1;if(live>5&&open>5)o.rim=1;if(l.wet[i]>.4)o.damp=1;if(l.soil[i]<.62&&!feed)o.poor=1;
 o.k=['crowd','feeder','trod','under','cut','flowers','rim','alone'].find(k=>o[k])||'';return o}
// ---------- what such a place makes likelier. [property, more or less, weight, and what may be said of it when it happens]
const LEAN={
 dry:[['deep',1,3,'Its roots go down past the others and bring up what they cannot reach.'],['waxy',1,2,'The leaves have a coat now. Less water gets out.'],['hairy',1,1.5,'Fine hairs on the leaves. They keep the dry air off.'],['thirsty',-1,2,'It drinks slowly and makes it last.']],
 salt:[['salty',1,3,'It puts the salt away in its leaves.'],['waxy',1,1.5,'The leaves have a coat now. The salt stays outside.']],
 cold:[['hairy',1,2.5,'Fine hairs on the leaves. They hold a little warm air.'],['warm',1,2.5,'It keeps itself a little warmer than the ground.'],['heavy',-1,1,'It stays small and close to the ground, out of the wind.']],
 dark:[['shiny',-1,2.5,'Dull leaves. It lives on what light gets through.'],['clear',1,1.5,'Its leaves are thin enough to see through. They do not cost it much.'],['night',1,1.5,'Its leaves are pale. There is not much light to be green for.']],
 rubble:[['stiff',1,2,'The stem is stiff now. Loose stones do not push it over.'],['deep',1,1.5,'Its roots have found a way down between the stones.']],
 poor:[['knotty',1,4,'There are knots on its roots. The ground round it gets better.']],
 crowd:[['early',1,2.5,'It opens before the rest and is done when they start.'],['early',-1,2,'It waits until the rest are done. Then there is room.'],['bitter',1,2.5,'Its leaves are bitter. Less has been eaten off it.'],['foul',1,2.5,'It smells bad. What eats the others goes past.'],['twist',1,2,'There was no room beside it, so it climbs.'],['deep',1,1.5,'Its roots go under the crowd.']],
 feeder:[['thirsty',1,2,'It drinks more than its parent did. This ground can afford it.'],['heavy',1,2.5,'It grew up beside something that feeds the ground, and it got heavy.'],['knotty',-1,1,'Fewer knots on its roots. The neighbour does that work.']],
 under:[['early',1,2.5,'It leafs early, before the tall ones shut out the light.'],['shiny',-1,2,'Dull leaves. It lives on what light gets through.'],['twist',1,2,'It climbs towards the light.'],['stiff',-1,1,'It lies along the ground. There is no wind down there to stand up to.']],
 trod:[['springy',1,3,'It has been walked on. It gets up again.'],['stiff',-1,2,'It lies low where people walk.']],
 cut:[['bitter',1,2.5,'What grew back after the cutting is bitter.'],['springy',1,1.5,'It was cut and came back with softer stems.']],
 flowers:[['sweet',1,3,'It smells sweeter than its parent. There are insects here to notice.'],['early',1,1.5,'It opens before the flowers round it, and gets the first insects.'],['early',-1,1.5,'It opens after the flowers round it, and gets the last insects.']],
 rim:[['sweet',1,1.5,'It smells sweeter than its parent. Everything that flies comes along this edge.'],['heavy',1,1,'It stands at the edge with light on two sides, and it got heavy.']],
 alone:[['deep',1,1.5,'Nothing stands near it to break the wind. It holds on further down.'],['heavy',-1,1.5,'It is light and gives way to the wind.'],['sweet',1,1,'It smells sweeter than its parent. Something has to find it.']],
 damp:[['thirsty',1,1.5,'It drinks as much as it likes here.'],['waxy',-1,1,'It has lost some of its coat. There is water enough.']]};
const list_=(n,g)=>{const o=[];if(n[0]>.55)o.push('dry');if(n[1]>.35)o.push('salt');if(n[2]>.35)o.push('cold');if(n[3]>.35)o.push('dark');if(n[4]>.5)o.push('rubble');for(const k in g)if(g[k]===1&&LEAN[k])o.push(k);return o};
const lines=c=>c&&c.gd?list_(c.need,c.gd).flatMap(k=>LEAN[k]):[];
// how much likelier a property is to be the one that shifts, and how likely it is to shift upwards. Without a new land both are what they always were
const lean=(p,c,v)=>{if(!c||!c.gd)return p==='knotty'?0:1;let w=1;for(const q of lines(c))if(q[0]===p){if(q[1]<0&&!(v>0)&&(p==='knotty'||p==='waxy'))w*=.3;else w+=q[2]}return mn(5,w)};
const up=(p,c)=>{if(!c||!c.gd)return.5;let a=0,b=0;for(const q of lines(c))if(q[0]===p)q[1]>0?a+=q[2]:b+=q[2];return clamp(.5+(a-b)*.17,.14,.86)};
// the reason, if the place really had to do with it. It is said of the change that did happen
const why=(k,was,is,c,r)=>{if(!is)return'';const d=is>was?1:-1,o=lines(c).filter(q=>q[0]===k&&q[1]===d&&(is>0)===(d>0));return o.length&&r.next()<.8?o[r.next()*o.length|0][3]:''};
// ---------- the same knowledge for the habits: which moments belong to such a place, and which doings
const MOMENT={crowd:/crowded|neighbour dies/,feeder:/neighbour|watered/,trod:/passer|touch|pushed/,under:/^lit$|neighbour dies|note/,cut:/touch|passer/,flowers:/neighbour flowers|animal/,rim:/gust|animal|water/,alone:/alone|gust/},
 DOES={crowd:['lift and float','hop a tile','shrink','push','frighten'],feeder:['grow','split in two','store and let go','drop nectar'],trod:['bounce','close','sink and hide'],under:['turn to face','light','open'],cut:['shrink','close','split in two'],flowers:['drop nectar','copy colour','lure','open'],rim:['throw','lure','drop seeds'],alone:['drop seeds','lure','store and let go','tie a thread']},
 WORDS={crowd:'packed tight among its own kind',feeder:'beside a plant that feeds the ground',trod:'where people walk',under:'under taller plants',cut:'where it is often cut',flowers:'among many flowers and insects',rim:'where the growth ends and the open begins',alone:'with nothing near it'};
const suits=(c,x)=>!!(c&&c.gd&&c.gd.k&&MOMENT[c.gd.k].test(x)),words=c=>c&&c.gd&&c.gd.k?', '+WORDS[c.gd.k]:'';
const tilt=(T,g)=>{if(!g||!g.k)return;for(const x of['crowded','neighbour dies','neighbour flowers','watered','passer-by','touched','pushed','lit','animal near','gust','by water','alone'])if(MOMENT[g.k].test(x))T[x]=(T[x]||1)*2.2;for(const d of DOES[g.k])T[d]=(T[d]||1)*2};
// four plain sentences for the small model. It gets the place in words as well
const SAY=' Let the place shape the plant. In dry ground it keeps water or reaches down. In shade it catches what light there is. In a crowd it climbs, stinks, or picks another hour. Beside a plant that feeds the ground it grows fat. Where it is alone it must call or travel.';
// ---------- what can be seen
const step=8,POSE=[];for(let q=0;q<20;q++){const v=q*step,u=clamp((v-104)/44),d=clamp((94-v)/50);POSE.push(!u&&!d?null:[0,1].map(f=>({dx:0,dy:0,hide:false,o:{mul:u?[1-.15*u,1+.03*u,1-.12*u]:[1+.75*d,1+.06*d,1-.35*d],sy:u?1+.07*u:1-.13*d,sx:u?1+.05*u:1-.05*d,...(d>.35?{rot:(f?1:-1)*.09*d}:0)}})))}
const both=(p,g)=>{if(!p)return g;const a=p.o||{},b=g.o;return{...p,o:{...b,...a,sx:(a.sx||1)*b.sx,sy:(a.sy||1)*b.sy,mul:a.mul?a.mul.map((v,k)=>v*b.mul[k]):b.mul}}};
function pose(l,i,p){if(!on(l)||i===l.homeI||l.can[i])return p;const s=of(l),g=POSE[s._V[i]/step|0];return g?both(p,g[i*7>>2&1]):p}
const LEAF=v=>Atlas.get('glit'+v,()=>mk(18,10,p=>{const m=['#3a2620','#5c3d2c','#84593a','#a87c4c','#c7a067'];for(let k=0;k<7;k++){const a=hash2(k+3,v*7)*6.28,x=3+hash2(k,v+2)*12,y=3+hash2(v+5,k)*5;p.stroke(p.curve(x,y,a,3.4,.5),1.1,0,m,{leaf:1,z:k*.3})}},1,{line:0}));
const BITE=v=>Atlas.get('gbit'+v,()=>mk(10,8,p=>{for(let k=0;k<4;k++){const x=1+hash2(k,v+4)*7|0,y=1+hash2(v,k+9)*5|0;p.px(x,y,'#2c3324',6);if(k&1)p.px(x+1,y,'#4a4426',6)}},1,{line:0}));
const STRAW=v=>Atlas.get('gstr'+v,()=>mk(18,12,p=>{const m=['#5a4a22','#84702f','#ac9440','#cdb65a','#e6d68a'];for(let k=0;k<8;k++){const x=2+hash2(k,v+31)*14,y=5+hash2(v+13,k)*6;p.stroke(p.curve(x,y,-1.57+(hash2(k+1,v)-.5)*1.7,3.6+hash2(v,k)*2,.4),.8,0,m,{leaf:1,z:k*.3})}},1,{line:0}));
const FLY=v=>Atlas.get('gfly'+v,()=>mk(3,3,p=>{p.px(1,1,['#2a2028','#7a4a20','#d8d4c0'][v%3],9);if(v%3)p.px(2,1,v%3>1?'#f4f0dc':'#caa23c',9)},1,{line:0}));
let flies=[],ft=0;
function draw(l,e){const s=on(l)&&l===G.land&&of(l);if(!s){flies=[];return}const{x0,x1,y0,y1,t,night}=e,W=l.W;
 for(const[i,d]of s.lit){const x=i%W,y=i/W|0;if(x<x0||x>x1||y<y0||y>y1)continue;GL.sprite(LEAF(i%3),(x+.5)*TS,(y+.92)*TS,{sink:0,flat:1,z:y*TS,flip:i&1,a:G.day-d>3?.6:1})}
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x;if(!l.live[i])continue;if(s._V[i]<82&&l.age[i]>9&&hash2(i,3)*46<88-s._V[i])GL.sprite(STRAW(i%5),(x+.2+hash2(i,8)*.6)*TS,(y+.95)*TS,{sink:0,flat:1,z:y*TS,flip:i&1});if(s._P[i]<90||l.age[i]<10||hash2(i,5)*200>s._P[i])continue;const h=Flora.height?mn(1.6,Flora.height(SP(l.live[i]).look)):1;GL.sprite(BITE(i%4),(x+.5)*TS,(y+.8-h*.45)*TS,{sink:0,flat:1,z:(y+.9)*TS+1});if(rnd()<.0009)Juice.bit({x:x+.5,y:y+.8,z:h*.6,vx:(rnd()-.5)*.5,vy:.1,vz:0,g:.9,c:'#c9b04a',w:1,l:1.6,f:1})}
 // insects: they wander from flower to flower while it is light and not raining
 const day=night<.45&&!l.rain;ft+=.016;if(day&&flies.length<16&&ft>.3){ft=0;for(let k=0;k<12;k++){const x=x0+rnd()*(x1-x0)|0,y=y0+rnd()*(y1-y0)|0,i=y*W+x;if(l.in(x,y)&&s._F[i]>70&&rnd()*200<s._F[i]){flies.push({x:x+.5,y:y+.3,i,v:rnd()*3|0,t:t+5+rnd()*9,tx:x+.5,ty:y+.3,w:0,h:0});break}}}
 flies=flies.filter(f=>day&&f.t>t&&f.x>x0-2&&f.x<x1+2&&f.y>y0-3&&f.y<y1+2);for(const f of flies){if(f.w<t){f.w=t+.5+rnd()*1.6;const j=f.i+(rnd()*5-2|0)+(rnd()*5-2|0)*W;if(l.live[j]&&s._F[j]){f.i=j;const h=Flora.height?mn(2.2,Flora.height(SP(l.live[j]).look)):1;f.tx=j%W+.2+rnd()*.6;f.ty=(j/W|0)+.8-h*(.6+rnd()*.4);f.h=h}}f.x+=(f.tx-f.x)*.05;f.y+=(f.ty-f.y)*.05;GL.sprite(FLY(f.v),f.x*TS,f.y*TS,{sink:0,flat:1,z:((f.i/W|0)+1)*TS})}}
// ---------- laid over the older rules, once, when everything else has been laid
let tied=0;
function init(){flies=[];kinds=[];if(!tied){tied=1;const P=Land.prototype,st=P.step;P.guildWork=function(){if(on(this))work(this)};P.step=function(b=1){const r=st.call(this,b);if(on(this)&&G.lands&&G.lands.includes(this))work(this);return r};
 const rate=Seeds.rate;Seeds.rate=function(l,i,s){return rate.call(this,l,i,s)*(on(l)?seeds(l,i):1)};
 // seed taken from the best ones counts for the kind in that place
 const drop=Seeds.drop;Seeds.drop=function(l,i,k,s,w){const q=on(l)&&of(l);if(q&&q._V[i]>112){const h=q.home[s.id]||(q.home[s.id]={}),b=block(l,i);h[b]=mn(12,(h[b]||0)+.3)}return drop.call(this,l,i,k,s,w)};
 const trim=Plant.trim;Plant.trim=function(i){const l=L(),n=G.inv.trims.length,d=Drops.list.length,a=l.age[i],r=trim.call(this,i);if(on(l)&&a>9&&l.age[i]<a)lay(l,i);return r};
 if(typeof Habit!=='undefined'){const p=Habit.pose;Habit.pose=(l,i)=>pose(l,i,p?p(l,i):null)}
 // what a place feels like, for the plants that become useful things
 if(typeof Use!=='undefined'&&Use.feel&&!Use.feel.gd){const fe=Use.feel;Use.feel=function(l,i,p){const f=fe.call(this,l,i,p),g=f&&around(l,i);if(g){const up=(k,v)=>{f[k]=mx(f[k]||0,v)};if(g.crowd)up('kin',.8);if(g.feeder)up('plants',.6);if(g.under)up('shade',.6);if(g.trod)up('trodden',.6);if(g.cut)up('trimmed',.7);if(g.alone)up('alone',.7);if(g.flowers){up('flowers',.7);up('animals',.3)}}return f};Use.feel.gd=1}}
 for(const l of G.lands||[])of(l)}
return{K,on,of,init,morning,tick,draw,work,pick,vigour,seeds,around,lay,kind,lean,up,why,lines,suits,words,tilt,SAY,LEAN,MOMENT}})();
