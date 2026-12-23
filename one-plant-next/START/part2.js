// ---------- the plant in your hands
const hands=()=>!!(G.tools&&!G.deep&&v3(G.land)),own=k=>!G.tools||!!G.tools[k];
const holding=()=>!!(G.sprig&&!G.deep&&v3(G.land)),takes=(l,i)=>!l.solid[i]&&!l.water[i]&&!l.can[i]&&!l.busy[i]&&!l.keep[i]&&!l.plots.has(i)&&!l.live[i]&&!l.floor[i]&&(typeof Soil==='undefined'||l.soil[i]>=Soil.CRUMB);
function lift(){const l=G.land;if(!v3(l)||G.sprig)return;l.live[l.homeI]=0;l.age[l.homeI]=0;l.root[l.homeI]=0;Seeds.of(l)[l.homeI]=0;dry(l);soften(l);l.dirty=true;G.sprig=1;G.tip='hold';G.tipT=0;l.count()}
function plant(i){const l=G.land,x=i%l.W,y=i/l.W|0,s=st(l);if(!takes(l,i))return false;G.sprig=0;donT=G.time;l.live[l.homeI]=0;l.homeI=i;l.plantAt=[x,y];s.home=i;l.live[i]=G.species[0].id;l.age[i]=2;l.root[i]=255;const w=W_();if(w&&w.lay)w.lay(l,i);else if(typeof Soil!=='undefined')Soil.lay(l);l.soil[i]=mx(l.soil[i],.6);l.flow();l.count();l.dirty=true;Juice.dust(x+.5,y+.9,14,l.L.dirt[1]);Juice.sound('plant');G.tip=l.rain?'bed':'water';UI.sig='';UI.bar();UI.help();if(!Game.manual)setTimeout(()=>Game.save(),60);return true}
let noT=-9,donT=-9;const hard=(x,y)=>{Juice.dust(x,y,3,G.land.L.dirt[3]);if(G.time-noT>4){noT=G.time;say('Too hard here.')}};
// the nearest tile that would take it, within r steps
const near=(x,y,r=1.6)=>{const l=G.land;let b=-1,bd=r;for(let c=-2;c<3;c++)for(let a=-2;a<3;a++){const X=fl(x)+a,Y=fl(y)+c;if(!l.in(X,Y))continue;const i=l.I(X,Y),d=Math.hypot(X+.5-x,Y+.6-y);if(d<bd&&takes(l,i)){bd=d;b=i}}return b};
// ---------- waking on the ground. The ache: dim edges that beat, sight that will not hold still, slow legs. It takes most of a minute to go
let lie=null,ache=0,fog=null,fk='';const LIE=3.8,ACHE=46,lying=()=>!!(lie!==null&&v3(G.land)&&!G.deep&&G.time-lie<LIE&&G.time>=lie);
function wake(){const l=G.land,m=G.me;m.x=l.wake[0]-.4;m.y=l.wake[1]+.9;m.vx=m.vy=0;m.dir=0;Game.cam=null;lie=G.time;ache=ACHE}
function pain(dt){if(ache<=0&&!fog)return;ache=mx(0,ache-dt);const u=ache/ACHE,b=Math.pow(mx(0,Math.sin(G.time*3.9)),6)+.45*Math.pow(mx(0,Math.sin(G.time*3.9-.75)),6),q=GL.q===undefined?2:GL.q,blur=q>0?Math.round((Math.pow(u,1.5)*3.2+b*u*1.6)*4)/4:0,o=Math.round((u*.62+b*u*.38)*25)/25,k=blur+'.'+o;if(k===fk&&ache>0)return;fk=k;const c=$('#g');if(!fog){fog=el('div','ache');c.after(fog)}c.style.filter=blur?'blur('+blur+'px)':'';fog.style.opacity=o;if(ache<=0){c.style.filter='';fog.remove();fog=null;fk=''}}
// ---------- what your hands do: cup water, pour it, plant, pick, dig with your fingers
let dg={i:-1,n:0};const NEED=()=>G.tools?G.tools.shovel?1:G.tools.scrap?3:5:1;
const rockAt=(l,o)=>l.props.find(p=>p.rock&&fl(p.x)===o.x&&fl(p.y-.01)===o.y),swing=t=>{G.me.sw=t;G.me.swT=G.time},belt=()=>{UI.sig='';UI.bar()},dirt=n=>{G.inv.dirt=mn(99,(G.inv.dirt||0)+n);if(G.tools&&!(G.tools.scrap||G.tools.shovel))G.inv.dirt=0};
function dig(o,need){const l=G.land,i=o.i,x=o.x+.5,y=o.y+.7,rk=rockAt(l,o);if(l.plots.has(i)||i===l.homeI||l.can[i]||l.water[i]||(l.solid[i]||l.busy[i])&&!rk)return;swing(need>3?.5:.36);if(dg.i!==i)dg={i,n:0};dg.n++;if(l.finds.some(f=>f.trail&&f.x===o.x&&f.y===o.y)&&dg.n>=need){dg.n=0;return Finds.dig(o.x,o.y)}Juice.sound('dig');Juice.dust(x,y,need>3?4:8,l.L.dirt[0]);
 {const m=heaps(l),q=m&&m.get(i);if(q&&q[1]>.3&&dg.n>=need){dg.n=0;q[1]=+mx(0,q[1]-1).toFixed(2);q[2]=0;keepH(l,m);dirt(1);Juice.sound('crumble');l.dirty=true;return belt()}}
 if(rk){rk.hit=G.time;if(need>3||dg.n<need*3)return;dg.n=0;l.props.splice(l.props.indexOf(rk),1);l.solid[i]=0;l.ok=0;(l.gone=l.gone||[]).push(i);Juice.sound('crumble');Juice.dust(x,y,16,l.L.dirt[2]);dirt(1);return belt()}
 if(dg.n<need)return;dg.n=0;const w=W_();if(l.live[i]){l.live[i]=0;l.count()}if(w&&w.dug)w.dug(l,o.x,o.y);dirt(1);Juice.shake(.5);Juice.dust(x,y,9,l.L.dirt[1]);l.dirty=true;belt()}
function pile(o){const l=G.land,i=o.i;if(!(G.inv.dirt>0)||l.solid[i]||l.can[i]||l.live[i]||l.plots.has(i)||l.busy[i])return;const w=W_();if(w&&w.piled&&w.piled(l,o.x,o.y)===false)return;swing(.25);G.inv.dirt--;Juice.sound('dig');Juice.dust(o.x+.5,o.y+.7,10,l.L.dirt[2]);l.dirty=true;belt()}
// true: the hands have done something, or there was nothing to do
function bare(o,first){const l=G.land,w=W_(),i=o.i,at=w&&w.scoop?null:Math.hypot(o.x-l.spring[0],o.y-l.spring[1])<1.5;
 if(first){if(w&&w.scoop){if(w.hands()){if(!l.water[i]){swing(.25);w.pour(o.x,o.y);return true}}else if(!(curSeed()&&!l.water[i]&&takes(l,i))&&!(l.live[i]&&Seeds.ripe(l,i))&&w.scoop(o,1,1)){swing(.3);return true}}
  else if(at){G.cup=1;swing(.3);Juice.sound('fill');return true}else if(G.cup){G.cup=0;swing(.25);l.wet[i]=1;if(l.plots.has(i))Plant.water(o.x,o.y);for(let k=0;k<7;k++)Juice.drop(o.x+rnd(),o.y+.4+rnd()*.5);l.dirty=true;return true}}
 if(l.water[i])return true;if(l.live[i]||curSeed()&&takes(l,i))return false;if(w&&w.hands&&w.hands())return true;dig(o,5);return true}
const size=()=>{if(!G.tools)return;const n=G.tools.can?G.canMax||10:G.gourd?G.gourd.n:0;G.tools.gourd=G.gourd?1:0;G.maxWater=n;G.water=mn(G.water||0,n)};
function gotTool(k){if(k==='can')return;if(G.tools)G.tools[k]=G.tools[k]||1;size();belt();const s=UI.slots.find(q=>q.k===({scrap:'shovel',gourd:'can'}[k]||k));if(s){G.tool=s.k;belt();UI.name(s.t)}}
// ---------- what comes later
const WHEN=.45,MANY=250;
// ---------- gourds. Now and then a plant changes so that its fruit swells and grows a rind, sooner where it is dry, and its children mostly keep that.
// Nobody sees to it that it happens. The fruit lies at the foot of the plant, and if the ground is dry enough it turns hard and hollow
const rind=(s,dry)=>{if(s.rind!==undefined)return s.rind;const p=s.parent&&s.parent!==s.id&&SP(s.parent),h=k=>hash2(s.id*7+k,(s.look.seed|0)%997+k*3);let q=0;if(s.id>1&&h(1)<(/pumpkin/.test(s.look.form)?.4:.07+.13*dry))q={n:2+fl(h(2)*3.4),w:h(3)};if(!q&&p&&p.rind&&h(4)<.8)q={n:clamp(p.rind.n+rd(h(2)*2-1),2,6),w:clamp(p.rind.w+(h(3)-.5)*.4)};return s.rind=q};
const cold=l=>{try{return Season.at(l).temp<-1}catch(e){return false}};
function gourds(l){const x=st(l),o=x.g||(x.g=[]),first={},c=[];for(let i=0;i<l.N;i++){const id=l.live[i];if(!id)continue;const s=G.species[id-1];if(!s)continue;if(s.rind===undefined&&!first[id])first[id]=1,rind(s,clamp((l.need[0][i]-.4)*2.5));if(s.rind&&l.age[i]>10&&o.length<5&&rnd()<.12&&i!==l.homeI)c.push([i,s])}
 for(const[i,s]of c){if(o.length>=5)break;const a=[l.W,l.W+1,l.W-1,1,-1].map(k=>i+k).find(j=>j>0&&j<l.N&&!l.solid[j]&&!l.water[j]&&!o.some(g=>g.x===j%l.W&&g.y===(j/l.W|0)));if(a!==undefined)o.push({x:a%l.W,y:a/l.W|0,n:s.rind.n,w:s.rind.w,a:0,r:0})}
 for(const g of o){const i=l.I(g.x,g.y);const v=l.wet[i];if(g.a<4&&v>.9)g.r++;else g.a+=v>.5?.75:1;if(g.a>=4&&g.w<.35&&v>.55&&cold(l))g.r=99}x.g=o.filter(g=>g.r<6);
 if(G.gourd&&G.water>0&&G.gourd.w<.45&&cold(l)&&rnd()<.35){G.gourd=null;G.water=0;size();belt();Juice.sound('break')}}
const lies=(l,g)=>g.a>=4;
const flood=l=>{const W=l.W,o=new Uint8Array(l.N),q=[l.I(l.pod[0],l.pod[1]+1.2)];o[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(j<0||j>=l.N||o[j]||l.solid[j]||l.water[j]||l.can[j])continue;o[j]=1;q.push(j)}return o};
function site(l,x0,y0,w,h,min,max,others,gap,seed){const see=flood(l),r=new Rng(seed),hx=l.homeI%l.W,hy=l.homeI/l.W|0;let best=null;for(let t=0;t<1400;t++){const a=r.next()*TAU,d=min+r.next()*(max-min),x=rd(hx+Math.cos(a)*d*1.15),y=rd(hy+Math.sin(a)*d);if(!l.in(x+x0-1,y+y0-2)||!l.in(x+x0+w,y+y0+h+1)||x<6||x>l.W-7)continue;let bad=0;for(let b=0;b<h&&!bad;b++)for(let c=0;c<w;c++){const j=l.I(x+x0+c,y+y0+b);if(l.solid[j]||l.can[j]||l.water[j]||l.busy[j]||l.keep[j]||l.plots.has(j)||l.parts.has(j)||j===l.homeI)bad=1}if(bad||!see[l.I(x,y+1)])continue;const D=mn(99,...others.map(q=>Math.hypot(q[0]-x,q[1]-y)));if(D<gap)continue;const q=r.next()*4-d*.06-ab(l.low[l.I(x,y)]-.6)*3;if(!best||q>best[0])best=[q,x,y]}return best&&[best[1],best[2]]}
const taken=l=>{const x=st(l),o=[[...l.pod],[...l.spring],...(l.sink?[[...l.sink]]:[]),[l.wake[0],l.wake[1]],[l.pass[0],l.pass[1]]];for(const k in x.at)o.push(x.at[k]);for(const h of G.homes||[])if(h.land===l.n)o.push([h.x,h.y-2]);return o};
// put everything that is out where it belongs. Safe to run again, and run once after loading
function sync(l){if(!v3(l))return;const x=st(l),kp=(X,Y,w,h,sol)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(l.in(X+a,Y+b)){const i=l.I(X+a,Y+b);l.keep[i]=1;if(sol)l.solid[i]=1;if(l.live[i]&&i!==l.homeI)l.live[i]=0}};
 if(x.home!==undefined){l.homeI=x.home;l.plantAt=[x.home%l.W,x.home/l.W|0]}
 if(x.at.timber){l.timber=[...x.at.timber];if(!l.props.some(p=>p.st==='timber'))l.put('st_trunk',l.timber[0]+.5,l.timber[1]+1,{v:l.n%5,b:[4,1],st:'timber'})}
 if(l.n===0&&l.mouth&&l.vaults&&l.vaults.length)l.mouthV=(l.vaults.find(v=>v.th==='cinema')||l.vaults[0]).id; x.sk=x.sk||[];l.sunk=x.sk;for(const q of x.sk)kp(q.x-4,q.y-3,9,7);
 if(x.lit)l.fire=[...l.hearth];l._vx=0;l.hugKey=null;l.dirty=true}
const begun=()=>!!(G.lore&&G.lore.seen&&Object.keys(G.lore.seen).length)||(G.lands||[]).some(l=>(l.vaults||[]).some(v=>v.seen||v.done));
const named=l=>{if(l.n===0)l.name=begun()?l.L.name:'Nowhere you know'};
const light=l=>{const x=st(l);if(x.lit)return;x.lit=1;l.fire=[...l.hearth];Juice.sound('fire');Juice.sparks(l.fire[0],l.fire[1]-.4,16,'#ffb35a');l.dirty=true};
const fuel=l=>(G.inv.wood>0||G.gear&&G.gear.axe||Object.values(G.pantry||{}).some(n=>n>0))&&!st(l).lit;
const scrapUp=l=>l.n===0&&G.tools&&!G.tools.scrap&&!G.tools.shovel&&G.day>=4&&!G.sprig;
// ---------- the parts the game asks
const S={hop:v=>{hopT=v===undefined?-1:v},posNow,resume,pieces,old:()=>!!(G.lands&&G.lands[0]&&!G.lands[0].v3),runOf,runDay,trailG,oldOnes,kinds:KINDS,building:()=>wanting>0,mayShow,keepSoon,heapArt,what2:()=>wat,what,mark,soon,flush,working,stepG,ways,heaps,heapAt,against,layLeaves,tended,taller,inShade,stOf:st,mouth:l=>mouthOf(l),missFast,packed,unpacked,soilOut,soilIn,gen,relief,walls,shade,climbable,bears,beyond,isWall,climbing,GRIP,climb,wayHere,down,SIZE,HALF,begun,hid,sunk,holding,lift,plant,takes,near,wake,lying:()=>lying()||!!cl,flood,sync,gotTool,own,dig,A,LINES,EARTH,
 hold:()=>holding(),calm(){lie=null;ache=.001;pain(1)},
 bag(o){if(holding())o.unshift({g:'To plant',t:'A small plant',ic:sprite('sprig',A.sprig),d:'One leaf. It wants soft ground.'});if(G.inv.dirt>0)o.push({g:'To build with',t:'Dirt',n:G.inv.dirt,ic:sprite('dirt'+G.land.n%5,()=>A.dirt(G.land.L.dirt)),d:'It is dirt. You can put it down again.',hold(){G.tool='dirt'}});if(G.tools&&G.tools.scrap)o.push({g:'To dig with',t:'A flat piece of metal',ic:sprite('blade',A.blade),d:'A number is stamped under it. 41.',hold(){G.tool='shovel'}})},
 // the belt holds only what you have
 belt(o){const T=G.tools,q=[];for(const x of o){if(!T)q.push(x);else if(x.k==='shovel'){if(T.shovel)q.push(x);else if(T.scrap)q.push({...x,ic:sprite('blade',A.blade),t:'A flat piece of metal'})}else if(x.k==='can'){if(T.can)q.push(x);else if(T.gourd)q.push({...x,ic:sprite('gourd'+(G.gourd?G.gourd.n:3)+2,()=>A.gourd(G.gourd?G.gourd.n:3,2)),t:'A gourd'})}else if(x.k==='snips'){if(T.snips)q.push(x)}else if(x.k==='seed'){if(curSeed())q.push(x)}else q.push(x)}if(G.inv.dirt>0&&!G.deep&&v3(G.land))q.push({k:'dirt',ic:sprite('dirt'+G.land.n%5,()=>A.dirt(G.land.L.dirt)),t:'Dirt',n:G.inv.dirt});return q},
 init(){tie();dg={i:-1,n:0};if(G.time>5)ache=0;for(const l of G.lands||[])if(v3(l)){st(l);named(l);sync(l);if(G.sprig&&l===G.land&&l.live[l.homeI]){l.live[l.homeI]=0;l.count()}if(!l.live[l.homeI]&&!G.sprig&&!Game.demo&&l===G.land){l.live[l.homeI]=G.species[0].id;l.age[l.homeI]=mx(12,l.age[l.homeI]);l.root[l.homeI]=255;l.count()}}},
 thing(o,l){if(!v3(l))return null;const x=st(l),n=(a,b,w,h)=>ab(o.wx-a)<w&&o.wy>b-h&&o.wy<b+.5;
  if(scrapUp(l)&&n(l.wake[0]+2.9,l.wake[1]+1.7,.9,.9))return{t:'scrap',own:S,x:l.wake[0]+2.9,y:l.wake[1]+1.9,name:'A flat piece of metal'};
  if(G.tools)for(const g of x.g||[])if(lies(l,g)&&n(g.x+.5,g.y+.8,.7,1))return{t:'gourd',own:S,g,x:g.x+.5,y:g.y+1,name:''};
  if(l.back&&n(l.back[0]+.5,l.back[1]+.5,3,3))return{t:'back',own:S,x:l.back[0]+.5,y:l.back[1]+1,name:''};
  if(isWall(l,o.x,o.y)&&!cl){const C=wayHere(l,o.wx,o.wy);if(C&&Math.hypot(C.px+.5-o.wx,C.py+.5-o.wy)<C.rise+2)return{t:'climb',own:S,C,x:C.px+.5,y:C.py+1,name:''}}
  if(n(l.pass[0]+.5,l.pass[1]+.5,3,3))return{t:'pass',own:S,x:l.pass[0]+.5,y:l.pass[1]+1,name:'A way through'};
  if(fuel(l)&&n(l.hearth[0],l.hearth[1],1,1.2))return{t:'hearth',own:S,x:l.hearth[0],y:l.hearth[1]+.8,name:'A ring of stones'};
  if(l.timber&&!(typeof Homes!=='undefined'&&Homes.mine())&&n(l.timber[0]+.5,l.timber[1]+1,2.2,1.8)&&typeof Build!=='undefined')return{t:'crates',own:Build,x:l.timber[0]+.5,y:l.timber[1]+1.9,name:'A grey trunk',sub:'Enough for a house. '+(G.inv.clay<Build.need?'Needs '+Build.need+' clay':'Build it here')};return null},
 do(T){const l=G.land;if(T.t==='hearth')light(l);else if(T.t==='pass'){l.awake=true;Game.gate()}else if(T.t==='back')Game.travel(G.lands[l.n-1]);else if(T.t==='climb')climb(l,T.C);else if(T.t==='scrap'){Juice.sound('pick',2);gotTool('scrap')}else if(T.t==='gourd'){const x=st(l),old=G.gourd;x.g=x.g.filter(g=>g!==T.g);if(old)x.g.push({...old,x:T.g.x,y:T.g.y,a:9,r:0});G.gourd={n:T.g.n,w:T.g.w};G.water=0;Juice.sound('pick',3);gotTool('gourd')}},
 morning(l){if(!v3(l))return;l.finds=l.finds.filter(f=>f.trail);if(G.sprig){soften(l);l.dirty=true;return}const x=st(l),goal=l.goal||.5;
  gourds(l);tendDay(l);heapDay(l);runDay(l);soon(leanG(l));
  // the ground sinks: in later lands once halfway, then once more for each place that has been found, days apart. In the first land the hillside has the first way in
  if(l.vaults&&l.vaults.length){x.sk=x.sk||[];const k=x.sk.length,V=l.vaults,m0=l.mouthV,p=k?V.find(q=>q.id===x.sk[k-1].v):m0!==undefined&&V.find(q=>q.id===m0),v=V.find(v=>v.id!==m0&&!x.sk.some(q=>q.v===v.id));if(p&&p.dig>=3&&!x.out['v'+p.id])x.out['v'+p.id]=G.day;
   if(v&&(p?G.day-(x.out['v'+p.id]||1e9)>=6:l.part>=goal*WHEN||l.pop>=MANY)){const a=k||!l.sink?site(l,-4,-3,9,7,30,80,taken(l),16,l.seed+G.day):l.sink;if(a&&Math.hypot(a[0]-G.me.x,a[1]-G.me.y)>22){x.sk.push({x:a[0],y:a[1],v:v.id,d:G.day});sync(l)}}}
  if(!x.at.timber&&l.pop>180){const a=site(l,-3,-1,7,3,12,26,taken(l),7,l.seed+G.day);if(a&&Math.hypot(a[0]-G.me.x,a[1]-G.me.y)>20){x.at.timber=a;x.out.timber=G.day;sync(l)}}
  if(G.tip){if(l.live[l.homeI]&&l.age[l.homeI]<10)l.age[l.homeI]=10;Seeds.of(l)[l.homeI]=3|3<<3|3<<6|3<<9;G.tip=0;UI.help()}},
 tick(l,dt){if(l===G.land&&l.face&&!l._ln&&!G.sprig&&!G.deep){l._ln=new Map();soon(leanG(l))}pieces(GL.q?3.5:5);pain(dt);if(G.gourd&&G.gourd.w<.3&&G.water>0)G.water=mx(0,G.water-dt*.012);if(v3(l)&&l===G.land&&!G.deep)climbTick(l,dt);if((S.kt=(S.kt||0)-dt)<0){S.kt=.15;S.sign&&S.sign()}if(S.key&&S.kT&&Game.cam)S.key.style.transform=`translate(${rd((S.kT.x*TS-Game.cam[0])*GL.scale-15)}px,${rd(((S.kT.y-2.9)*TS-Game.cam[1])*GL.scale)}px)`;const g=G.land;if(!v3(g)||l!==g)return;const x=st(g);if(lie!==null&&G.time-lie>=LIE)lie=null;
  if(G.sprig){G.tipT=(G.tipT||0)+dt;if(G.tipT>16&&!S.told){S.told=1;UI.help()}return}
  if(!g.live[g.homeI]){g.live[g.homeI]=G.species[0].id;g.root[g.homeI]=255;g.age[g.homeI]=mx(12,g.age[g.homeI]);g.count()}
  if(G.tip==='water'&&(g.wet[g.homeI]>.3||g.rain)){G.tip='bed';UI.help()}if(G.tip==='bed'){const e=G.hour>17.5||G.hour<5;if(e!==S.eve){S.eve=e;UI.help()}}
  if((S.t=(S.t||0)-dt)>0)return;S.t=1;named(g);if(!x.lit&&(G.people||[]).some(p=>p.land===g.n&&p.id!==G.self&&!p.dead))light(g)},
 draw(l,w){if(!v3(l))return;const D=l.L.dirt,{x0,x1,y0,y1,t}=w,see=(x,y,q=9)=>x>x0-q&&x<x1+q&&y>y0-q&&y<y1+q,x=st(l),m=G.me,q=l.n%5;
  const[px,py]=l.pod;if(see(px,py)){GL.sprite(sprite('ledge'+q+(l.side<0?1:0)+l.seed%3,()=>rock('ledge',l.seed%3,D,l.side<0,1)),(px+(l.side<0?-1:1)*2.375)*TS,(py+1)*TS+2,{sink:0,solid:1,band:26,z:(py-.7)*TS,gy:(py+.4)*TS})}
  if(l.n===0&&see(...l.wake)){const[X,Y]=l.wake;GL.sprite(sprite('dust',()=>scrap('dust',D,1)),X*TS,Y*TS+14,{flat:1,sink:0,z:-7e8});for(const[k,a,b]of[[2,1.7,-.2],[1,-2.1,.7],[0,2.9,1.5]])if(k||!G.tools||!(G.tools.scrap||G.tools.shovel))GL.sprite(sprite('bit'+k,()=>scrap(k,D,k+1)),(X+a)*TS,(Y+b)*TS+4,{sink:0,z:(Y+b)*TS-6,gy:(Y+b)*TS-6})}
  if(typeof Cave==='undefined'&&l.sink&&sunk(l)&&see(...l.sink))GL.sprite(sprite('sink'+q,()=>A.sink(l.seed%3,D)),(l.sink[0]+.5)*TS,(l.sink[1]+.5)*TS+52,{flat:1,sink:0,z:-8e8});
  for(const g of x.g||[])if(see(g.x,g.y)){const k=mx(2,mn(g.n,1+g.a)),d=g.a<2?0:g.a<5?1:2;GL.sprite(sprite('gourd'+k+d,()=>A.gourd(k,d)),(g.x+.5)*TS,(g.y+.9)*TS,{sink:0})}
  if(fuel(l)&&see(...l.hearth))GL.sprite(sprite('hearth',()=>A.hearth(D)),l.hearth[0]*TS,l.hearth[1]*TS,{sink:0});
  walls(l,x0,x1,y0,y1);drawRun(l,see);drawReach(l,see,D);drawDrift(l,see,D);drawHeaps(l,see,D);climber(l);if(l.face)horizon(l,GL.w);for(const c of l.fell||[])if(see(c.x,c.y,6))GL.sprite(sprite('st_f'+l.n+'_'+c.v+'_'+c.s,()=>fallen(l,c.v,c.s)),(c.x+c.s/2)*TS,(c.y+(c.s>3?2:1))*TS+3,{sink:0,solid:1,z:(c.y+(c.s>3?1.6:.7))*TS});
  for(const P of[l.pass,l.back])if(P&&see(...P))for(const s of[-1,1])GL.sprite(sprite('st_ps'+l.n+s,()=>fallen(l,s>0?4:2,s>0?4:3)),(P[0]+.5+s*3.1)*TS,(P[1]+1)*TS,{sink:0,z:(P[1]+.6)*TS});
  if(G.tip==='water'&&!G.sprig&&typeof Bag!=='undefined'&&Bag.thirst){const X=l.homeI%l.W,Y=l.homeI/l.W|0;if(see(X,Y)&&!(l.wet[l.homeI]>.3))Bag.thirst({dry:0},(X+.5)*TS,(Y+.86)*TS,t,20)}
  if(lying()){const u=G.time-lie,s=sprite('lie'+(u<2.1?0:1),()=>personArt(Family.mine(),0,0,u<2.1?'sleep':''));if(u<2.7)GL.sprite(s,m.x*TS+20,m.y*TS-2,{rot:-Math.PI/2,sink:0,z:m.y*TS,gy:m.y*TS,flat:1});else GL.sprite(sprite('up',()=>personArt(Family.mine(),0,0,'sit')),m.x*TS,m.y*TS+1,{z:m.y*TS+1,sink:0})}
  if(holding()&&!Game.busy&&!cl){const L_=lying(),f=m.flip?-1:1,b=m.mv?(fl(m.step)%2?-1:0):0,dn=L_&&G.time-lie<2.7;GL.sprite(sprite('sprig',A.sprig),L_?m.x*TS+(dn?3:0):m.x*TS+(m.dir===2?7*f:0),L_?m.y*TS-(dn?3:9):(m.y-.72)*TS+b,{z:m.y*TS+(m.dir===1&&!L_?-2:3),sink:0,flat:L_?0:1,flip:m.dir===2&&m.flip})}}};
// ---------- joining on, once
let tied=0;function tie(){if(tied)return;tied=1;const wrap=(o,k,f)=>{const was=o[k];if(was)o[k]=function(...a){return f.call(this,was.bind(this),...a)}};
 wrap(Game,'click',function(was,first){if(lying())return;if(!holding())return was(first);const o=this.over;if(!o||!first)return;G.me.go=null;const T=this.thing(o);if(T&&['pod','why'].includes(T.t)){this.act(o);return}const l=G.land;let i=o.i;if(!takes(l,i)){i=near(o.wx,o.wy,1.15);if(i<0)return hard(o.wx,o.wy)}const x=i%l.W,y=i/l.W|0,q={x,y,i,wx:x+.5,wy:y+.6};if(this.reach(x+.5,y+.7)){this.face(x+.5,y+.6);plant(i)}else this.walk(q,x+.5,y+.9)});
 wrap(Game,'useAt',function(was,o,tool,first=true){if(holding()){if(takes(G.land,o.i)){this.face(o.x+.5,o.y+.6);plant(o.i)}return}if(G.time-donT<.5&&G.time>=donT)return;const l=G.land;if(G.deep||!v3(l)||G.me.sw>0)return was(o,tool,first);const T=()=>this.face(o.x+.5,o.y+.6);
  if(tool==='dirt'){T();return pile(o)}
  if(tool==='shovel'){if(!own('shovel')&&!own('scrap'))return;T();if(typeof Season!=='undefined'&&Season.depth(l,o.x,o.y)>.1)return was(o,tool,first);return dig(o,NEED())}
  if(tool==='can'){const w=W_(),k=w&&w.fill?w.fill(o):Math.hypot(o.x-l.spring[0],o.y-l.spring[1])<1.5;if(k){if(G.tools&&!G.tools.can&&!G.gourd)return;T();size();G.water=G.maxWater;swing(.3);Juice.sound('fill');UI.bump('can');return}}
  if((tool==='seed'||tool==='hand')&&G.tools){T();if(bare(o,first))return}return was(o,tool,first)});
 // bare hands snap a cutting off a plant that has no ripe seed on it. One a day from each
 wrap(Plant,'put',function(was,i,k,id){if(k==='trim'&&layLeaves(L(),i,id))return true;return was(i,k,id)});
 wrap(Flora,'shown',function(was,l,i,s){let r=was(l,i,s);if(r<2&&l._tn&&l._tn.size&&cared(l,i)&&l.age[i]>9)r=2;return r>1&&young(l,i,s)?1:r});
 if(Flora.as)wrap(Flora,'as',function(was,l,i,s){const e=was(l,i,s),m=l._tn;if(m?!m.size||!m.has(i):0)return e;const t=taller(l,i,s);return t!==s&&(e===s||Flora.height(t.look)>Flora.height(e.look))?t:e});
 wrap(Plant,'shake',function(was,i){const l=G.land;if(hands()&&!G.tools.snips&&l.live[i]&&this.grown(i)&&!Seeds.ripe(l,i)&&G.inv.trims.length<G.pocket){if(!S.cut||S.cut.d!==G.day)S.cut={d:G.day};if(!S.cut[i]){S.cut[i]=1;const a=l.age[i];this.trim(i);l.age[i]=mx(l.age[i],a-6);return true}}return was(i)});
 wrap(Game,'act',function(was,o,only){if(holding()&&o){const T=this.thing(o);if(T&&!['pod','why'].includes(T.t))return false;if(!T&&only&&!mouse.down){const i=near(o.wx,o.wy,1.4);if(i>=0){plant(i);return true}hard(o.wx,o.wy);return false}}if(only&&!this.thing(o)&&S.kT&&!mouse.down&&!(L().live[o.i]&&Plant.grown(o.i))){const T=S.kT;this.face(T.x,T.y-.4);this.do(T);return true}return was(o,only)});
 wrap(Game,'chill',function(was,l,m){const k=was(l,m);return m!==G.me?k:lying()?0:ache>0?k*(1-.55*Math.pow(ache/ACHE,.8)):k});
 if(HINTS.length>7)HINTS.length=7; // the line about old earth is gone
 wrap(UI,'menu',function(was,...q){const r=was(...q);if(S.key)S.key.style.visibility=this.open?'hidden':'';return r});
 wrap(UI,'help',function(was){const l=G.land,h=$('#hint');if(!v3(l)||G.deep||Game.demo)return was();const put=(a,b)=>{h.innerHTML=a&&!this.open?`<span>${a}</span><small>${b||''}</small>`:'';h.className=a&&!this.open?'show':''};if(G.tip){const ev=G.hour>17.5||G.hour<5;return put(G.tip==='hold'&&!(G.tipT>16)||G.tip==='bed'&&!ev?null:TIP[G.tip])}if(G.hint===4)G.hint=5;if(!G.tools)return was();const q=HINTS[G.hint];if(G.hint===6&&!G.tools.snips)return put();put(q&&q[0],q&&G.hint===3?'':q&&this.slotKey(q[1]))});
 wrap(UI,'tools',function(was){return S.belt(was())});
 wrap(UI,'pick',function(was,k){if(this.slots.some(s=>s.k===k))return was(k)});
 wrap(UI,'bar',function(was){const r=was();document.body.classList.toggle('hands',!!G.tools&&!G.deep&&(holding()||!this.slots.length));return r});
 document.head.append(Object.assign(document.createElement('style'),{textContent:'.hands #bar{opacity:0;pointer-events:none}#bar{transition:opacity .8s}.hands #ui>.keysign,#ui>.keysign{transition:opacity .15s}.keysign{position:absolute;left:0;top:0;min-width:20px;padding:1px 5px 2px;text-align:center;font-size:15px;line-height:18px;color:#3a2430;background:#f3e2bd;border:2px solid #4a2c34;border-bottom-width:4px;border-radius:5px;opacity:0;transition:opacity .15s;pointer-events:none}.keysign.show{opacity:.92}.ache{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(20,6,14,0) 26%,rgba(20,6,14,.62) 74%,rgba(12,3,9,.93));transition:opacity .08s linear}'}));
 if(typeof Soil!=='undefined'){wrap(Soil,'aims',function(was){return holding()||was()});wrap(Soil,'takes',function(was,l,i){return holding()?takes(l,i):was(l,i)});
  // no baths and beds lying about with old earth in them
  wrap(Soil,'pockets',function(was,l){if(v3(l)){const m=this.mood(l);m.pk=[]}return was(l)})}
 // only plants and people have names over them. A thing you stand at shows the key that uses it, and no more
 const named_=T=>!T||['pluck','fruit','bud','crop'].includes(T.t)||T.own&&T.own===(typeof Family!=='undefined'&&Family)&&(T.p||T.q&&T.q.look)||T.own===Flora||!!(T.p&&T.p.name&&T.p.look);let hv=0;
 wrap(Game,'hover',function(was){hv=1;try{return was()}finally{hv=0}});
 wrap(UI,'near',function(was,t,sub){if(hv&&t){const o=Game.over,l=L(),T=o&&Game.thing(o);if(T?!named_(T):!(o&&!l.deep&&(l.plots.has(o.i)||l.live[o.i]||l.parts.has(o.i))))return was(null)}return was(t,sub)});
 S.sign=()=>{const k=S.key=S.key||$('#ui').appendChild(Object.assign(el('div','keysign'),{}));let T=null;if(!Game.demo&&!Game.busy&&!UI.open&&!UI.talking&&!Game.paused&&!G.me.go&&!holding()&&!lying()){const l=L(),m=G.me,ok=o=>{const Q=o&&o.i>=0&&Game.thing(o);return Q&&!named_(Q)&&Q.x!==undefined&&Game.reach(Q.x,Q.y,Q.t==='pod'?3.2:2.6)?Q:null},at=(a,b)=>{const wx=m.x+a,wy=m.y+b;return ok({x:fl(wx),y:fl(wy),i:l.I(wx,wy),wx,wy})};T=ok(Game.facing())||at(0,-.3)||at(0,-1.2)||at(-1.1,-.2)||at(1.1,-.2)||ok(Game.over);if(!T&&!cl&&l.face){const C=wayHere(l);if(C)T={t:'climb',own:S,C,x:C.px+.5,y:C.py+1}}}S.kT=T;if(T){const t=Input.pad?'X':Input.label('act');if(k.textContent!==t)k.textContent=t}k.classList.toggle('show',!!T&&!!Game.cam)};
 // nothing calls, asks or lands
 wrap(Ships,'morning',function(was){if(!v3(G.land))return was()});
 wrap(Story,'can',function(was,k){return v3(G.land)&&!begun()?false:was(k)});
 const home=l=>[l.pod[0],l.pod[1]+1.4];wrap(Story,'spot',function(was,at){const l=G.land;if(!v3(l))return was(at);if(at==='home'||['church','gate','fire','stairs'].includes(at)||/^face/.test(at||''))return home(l);if(at==='pond')return[l.spring[0]+.5,l.spring[1]+1.8];const p=was(at);return p&&p[0]>0?p:home(l)});
 // until the first place has been walked into there is no story, so nothing speaks of one
 wrap(UI,'card',function(was,c){if(v3(G.land)){if(c.kind==='awake')return say('Somewhere the land goes on.');if(!begun()&&c.kind!=='species')return}return was(c)});
 // holes give dirt
 const hf=Land.prototype.hideFind;Land.prototype.hideFind=function(r){if(this.v3)return;return hf.call(this,r)};
 wrap(Finds,'dig',function(was,x,y){const l=L();return v3(l)&&!l.finds.some(f=>f.trail&&f.x===x&&f.y===y)?false:was(x,y)});wrap(Finds,'pop',function(was,x,y){if(!v3(L()))return was(x,y)});
 wrap(Game,'story',function(was,lines,done){const me=v3(G.land)&&G.sprig;return was(me?LINES:lines,()=>{done&&done();if(me){lie=G.time;ache=ACHE;Juice.sound('wake')}})})}
// a new game: no tools, the plant in your hands, on the ground. Tests that drive the game by hand get it planted for them and own everything, unless they ask to hold it (window.START_HANDS)
S.fresh=()=>{const l=G.land;if(!v3(l))return;tie();S.told=0;l.finds.length=0;if(Game.manual&&!window.START_HANDS){sync(l);G.tip=0;st(l).home=l.homeI;return}G.canMax=0;G.gourd=null;G.tools={hands:1,scrap:0,gourd:0,shovel:0,can:0,snips:0};size();G.sword=0;lift();wake()};
return S})();
