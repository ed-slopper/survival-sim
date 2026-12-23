'use strict';
// ---------- ways from one land to the next, on one's own feet. No gate, no list, no question: a way is a piece of ground, and it is open or it is not.
// Which hand made a land: VER says for which lands there is a newer plan (seed of four million or more). Lands from older games keep the plan they had.
// l.doors=[{to, at:[x,y] where one comes in, hit(m) true when one walks out here}]
// The first land runs out to the west: the bed goes through a throat in the wall, and a plug of mud sits in it. Roots split it, water softens it, one can climb over it,
// go round it up on the rim, or come out behind it from below. Kept in l.ex.ways={p: how far it has given way, 0 to 1, o: day it opened, b: open from below, r,w: what did it}
const Ways=(()=>{
const ab=Math.abs,fl=Math.floor,mn=Math.min,mx=Math.max,rd=Math.round;
const VER={0:4,1:4},SIZE={1:[232,196]};
const v4=l=>!!(l&&l.v3&&l.ver>3&&!l.deep&&!l.kind),on=()=>!!(G.lands&&v4(G.lands[0]));
const ver=n=>VER[n]||3,size=(n,v)=>v>3&&SIZE[n]||Start.SIZE,own=l=>l.ver>3&&l.n===1&&typeof Quay!=='undefined'?Quay:null;
const st=l=>{const e=l.ex=l.ex||{},w=e.ways=e.ways||{};if(!(w.p>=0))w.p=0;return w};
// ---------- the throat, cut into the heights before they are worn round
const PX=17,PW=9,PH=6; // the plug: where it begins, how thick and how high
function throat(l,mid){if(l.throat)return l.throat;const y0=rd(mid(26)+15);return l.throat={y:y0,c:x=>x>40?mid(x)+15:lerp(y0+Math.sin(x/9)*1.5,mid(40)+15,smooth(clamp((x-24)/16))),h:x=>8.8+(vnoise(x/6.5,l.seed%77)-.5)*2.4+mx(0,x-46)*.16}}
function carve(l,w,mid){if(l.n||l.ver<4)return w;const T=throat(l,mid),{W}=l;for(let x=0;x<84;x++){const c=T.c(x),h=T.h(x);for(let y=mx(2,fl(c-h-(x<30?60:15)));y<=mn(l.H-3,c+h+(x<30?60:9));y++){const i=y*W+x,d=ab(y+.5-c)-h;if(d<=0)w[i]=x>=PX&&x<PX+PW?PH:0;
  // the walls of it stand in two steps, so that it reads as cut by water
  else{const n=vnoise(x/7,9)*3;if(x<30)w[i]=y<c&&d<5+n?5:y<c&&d<27?10:mx(w[i],10);/* here the wall closes on both sides, whatever the valley does */else if(d>24)continue;else if(y<c)w[i]=mn(w[i],d<5+n?5:d<11+n?10:99);else if(d<3+n&&w[i]>10&&vnoise(x/11,4)>.38)w[i]=10}}}return w}
// after everything else stands: nothing loose in the throat, and what lies behind the plug is no trap, since the way on begins there
function done(l){if(l.n||l.ver<4||!l.throat)return;const T=l.throat,{W}=l,inT=(x,y)=>x<30&&ab(y-T.c(x))<T.h(x)+2;l.props=l.props.filter(p=>{const b=inT(p.x,p.y);if(b&&p.rock)l.solid[l.I(p.x,p.y-.01)]=0;return!b});l.fell=(l.fell||[]).filter(q=>!inT(q.x,q.y));l.marks=l.marks.filter(m=>!inT(m.x-6,m.y));
 const n1=l.need[1];for(let x=0;x<70;x++){const c=T.c(x),h=T.h(x);for(let y=fl(c-h-1);y<=c+h+1;y++){const i=y*W+x;if(l.shut&&x<PX+PW+2)l.shut[i]=0;if(l.wall[i]===0){
   // white ground behind it, and a little of it has always blown through, thinner the further in
   const v=x<PX?.95:x<PX+PW+3?.5:.62-(x-PX-PW)*.011+(vnoise(x/5,y/2.4+l.seed%31)-.5)*.5;if(x<PX||ab(y-c)<h*.8)n1[i]=mx(n1[i],clamp(v))}}}
 // no rock stands on the way out
 for(let x=0;x<3;x++)for(let y=fl(T.c(2)-T.h(2))+1;y<T.c(2)+T.h(2)-1;y++)l.solid[l.I(x,y)]=0;
 l.doors=[{to:1,at:[14.5,T.c(14)+1],hit:m=>m.x<13&&ab(m.y-T.c(m.x))<T.h(m.x)+1&&!l.wall[l.I(m.x,m.y)]}]}
const slot=T=>{const c=T.c(PX+PW/2);return[fl(c-T.h(PX+PW/2))-3,fl(c)+4]};
// the plug has given way, all of its northern part: what is left standing there would cover the way with its own face
function cut(l){const w=st(l);if(!w.o||!l.throat)return;const T=l.throat,W=l.W,[a,b]=slot(T);let any=0;for(let x=PX-3;x<PX+PW+3;x++)for(let y=a-(x%3?0:1);y<=b+(x%4?0:1);y++){const i=y*W+x;if(l.wall[i]===PH){l.wall[i]=0;any=1}}if(any)again(l,PX-6,a-8,PX+PW+6,b+12)}
// the ground has another shape now: what stops you is worked out anew, and the pictures of the walls near there are made again
function again(l,x0,y0,x1,y1){const W=l.W;for(let y=y0;y<=y1;y++)for(let x=mx(2,x0);x<=x1;x++)if(!l.busy[y*W+x])l.solid[y*W+x]=0;Start.relief(l);for(const k of['_ca','_rmR','_rmU','_pl','_eg','_bl','_rmF','_rmS','_rmL','_low','_out','_dv','_ln'])l[k]=null;l.ok=0;l.hugKey=null;l.dirty=true;
 if(typeof Atlas!=='undefined'&&Atlas.all)for(const K of['st_w','st_r','st_u','st_p'])for(let b=(y0>>3)-1;b<=(y1>>3)+1;b++)for(let a=mx(0,(x0>>3)-1);a<=(x1>>3)+1;a++)delete Atlas.all[K+l.n+'_'+a+'_'+b]}
// ---------- what works at it. Every morning the roots at its foot count, and water that stands there
function force(l){const T=l.throat,W=l.W,w=typeof Water!=='undefined'&&Water.of?Water.of(l):null;let r=0,q=0;for(let y=fl(T.y-9);y<=T.y+9;y++)for(const[x0,x1]of[[PX-3,PX],[PX+PW,PX+PW+3]])for(let x=x0;x<x1;x++){const i=y*W+x;if(l.solid[i]&&!l.live[i])continue;const id=l.live[i];if(l.water[i]||mx(l.wet[i],w&&w._M?w._M[i]:0)>.5)q++;if(!id||l.age[i]<6)continue;const s=SP(id);if(!s)continue;r+=1+(hasGene(s,'deep')||hasGene(s,'sticky')||hasGene(s,'grip')?1.5:0)+(Flora.tier(s.look)>1?1:0)}
 return{r,q,d:mn(.24,r*.017+mn(.11,q*.01))}}
// where rain has stood at its foot the ground there turns soft, a little more each day: something can be planted, and its roots go in
function soak(l){const T=l.throat,W=l.W,w=typeof Water!=='undefined'&&Water.of?Water.of(l):null;for(let b=-5;b<6;b++)for(let a=0;a<4;a++){if(Math.hypot(a*.9,b*.75)+vnoise(a*1.7+b,l.seed%41)*1.6>4.2)continue;const i=l.I(PX+PW+a,rd(T.c(PX+PW)+1)+b);if(l.solid[i]||l.water[i]||l.floor[i]||l.soil[i]>=.56)continue;l.soil[i]=mn(.56,l.soil[i]+.14);if(w&&w._s0)w._s0[i]=mx(w._s0[i],l.soil[i])}}
function morning(){for(const x of G.lands)if(v4(x)&&x.n===0){const w=st(x);if((x.vaults||[]).some(v=>v.back))w.b=1;if(w.o)continue;const f=force(x);if(f.d<=0)continue;if(f.q>3)soak(x);w.p=+mn(1,w.p+f.d).toFixed(3);if(f.q*.35>f.r)w.w=1;else w.r=1;if(w.p>=1){w.o=G.day;cut(x)}}}
// ---------- walking over
const door=(l,from)=>(l.doors||[]).find(d=>d.to===from);
function entry(l,from){const D=door(l,from);if(D){
  // over the mud, when it still stands
  if(l.n===0&&!st(l).o)return st(l).b?D.at:[PX+PW-2.5,l.throat.c(PX+PW-3)+.5];return D.at}
 const P=from>l.n?l.pass:l.back;return P?[P[0]+.5,P[1]+1.8]:[l.pod[0],l.pod[1]+1.2]}
// a land one comes to for the first time: nothing of yours grows here yet. A little soft ground by the spring, as at home
function make(n){const l=new Land(n,R.int(1e6),n>4?(n-4)*.06:0),x=Start.stOf(l);
 x.free=1;l.live[l.homeI]=0;l.age[l.homeI]=0;l.root[l.homeI]=0;for(const[x0,y0]of l.soft||[])for(let b=-2;b<3;b++)for(let a=-3;a<4;a++){const i=l.I(x0+a,y0+b),d=Math.hypot(a/1.35,b);if(!l.solid[i]&&!l.water[i]&&d<2.4)l.soil[i]=mx(l.soil[i],d<1.6?.55:.3)}l.homeI=0;x.home=0;l.flow();l.count();Seeds.of(l);return l}
let lock=0;
function go(n,at){if(Game.busy)return;const was=G.land;Start.flush();Game.busy=true;G.me.go=null;Game.fadeTo(1,.7,()=>{Drops.list=[];Foes.list=[];Foes.shots=[];was.sdDay=G.day;let l=G.lands.find(q=>q.n===n);if(!l){l=make(n);G.lands.push(l);G.lands.sort((a,b)=>a.n-b.n);Game.arr=l}else Seeds.skip(l,mn(3,mx(0,G.day-(l.sdDay||G.day)))*24);G.land=l;l.sdDay=G.day;const[x,y]=at||entry(l,was.n);G.me.x=x;G.me.y=y;G.me.vx=G.me.vy=0;GL.land=null;l.dirty=true;Game.cam=null;UI.sig='';lock=G.time+1.2;Game.save();Game.fadeTo(0,.9,()=>{Game.busy=false})})}
function tick(){const l=G.land;if(!v4(l)||G.deep||Game.busy||G.time<lock)return;for(const D of l.doors||[])if(D.hit(G.me))return go(D.to)}
// the stones up on the rim lead to the same place, without a word
function pass(l){if(!on())return false;l.awake=true;go(l.n+1);return true}
function home(l){if(!on())return false;go(l.n-1);return true}
// PLACES: somebody has opened the back way of a ruin from inside. Where does one come out?
const BACK={0:'baths',1:'pool',2:'museum',3:'mirror'};
function back(v){const l=(G.lands||[]).find(q=>q.n===v.n);if(!l||!l.v3||!on()||BACK[l.n]!==v.th)return null;v.back=1;st(l).b=1;if(l.n===0)return{land:l,x:14.5,y:l.throat.c(14)+1};return l.pass?{land:l,x:l.pass[0]+.5,y:l.pass[1]+2}:null}
// ---------- what one sees of it: cracks that widen from day to day, pale roots in them; white dust that comes through on the wind
function crackArt(k,rt,sd,D){const w=PW*TS+24,h=(11+PH)*TS,p=new Sculpt(w,h,5),dk=['#140d14','#1d141a','#2c1e24','#4a3436','#6d4e48'],RT=['#4a3428','#77573a','#a88356','#d0b07e','#ecd8aa'],r=new Rng(sd+3);
 const run=(x,y,a,n,b,q_=0)=>{const o=[];for(let i=0;i<n;i++){a+=(r.next()-.5)*.9-(a-b)*.16;x+=Math.cos(a)*2;y+=Math.sin(a)*2;o.push([x,y]);for(let q=-k*.42;q<=k*.42;q+=.5)for(let e=0;e<3;e++)p.set(x+q*.3+e,y+q,2,0,0,dk,-1+ab(q)*.3);p.set(x,y+k*.42+1,2,0,-.6,D,1.1);if(k>1&&q_<2&&r.chance(.05+k*.012))run(x,y,a+(r.chance(.5)?1:-1)*(.7+r.next()*.5),6+r.int(6+k*3),b,q_+1)}return o};
 const ps=[];for(let q=0;q<1+mn(3,k);q++)ps.push(run(w-6,h*.3+q*h*.16+r.next()*12,Math.PI,16+k*13,Math.PI));
 if(rt)for(const o of ps)if(o.length>8){p.stroke(o.filter((_,i)=>i%3===0),1.5+k*.22,.5,RT,{z:6});for(let q=6;q<o.length;q+=7)p.stroke(p.curve(o[q][0],o[q][1],r.range(-1,1)+1.6,7+k*2,r.range(-1,1),5),.8,.3,RT,{z:5,t:-.3})}
 return p.bake({line:0})}
function draw(l,w){if(!v4(l)||l.n||!l.throat)return;const T=l.throat,t=G.time;if(w.x0<PX+PW+3){const s=st(l),k=mn(5,Math.ceil(s.p*5)),c=T.c(PX+PW/2);if(!s.o&&k>0&&c>w.y0-12&&c<w.y1+16)GL.sprite(Atlas.get('wy_c'+k+(s.r?1:0),()=>crackArt(k,s.r,l.seed%97,l.L.dirt)),(PX+PW/2)*TS+8,(c+6.5)*TS,{flat:1,sink:0,z:-6.6e4});
  // the light of the open country beyond stands in the gap
  GL.light(6*TS,T.c(5)*TS,150,[1,.97,.9],.5*(1-w.night),0,40)}
 // grains of white on the wind, all the way up the bed
 if(w.x0<96&&!G.deep){const dt=clamp(t-(l._wyT||t),0,.05);l._wyT=t;if(rnd()<dt*5){const x=w.x0+4+rnd()*(w.x1-w.x0-8),y=T.c(clamp(x,0,90))+(rnd()-.5)*T.h(clamp(x,0,60))*1.5;if(x<92)Juice.bit({x,y,z:.2+rnd()*.7,vx:2.2+rnd()*2,vy:(rnd()-.5)*.3,vz:.1,g:0,c:rnd()<.6?'#f6f1ea':'#d9d5dd',w:1,l:1.3})}}}
return{VER,SIZE,PX,PW,PH,ver,size,v4,on,own,carve,throat,done,st,again,cut,force,morning,tick,draw,go,pass,home,back,entry,make,door,init(){for(const l of G.lands||[])if(v4(l))cut(l)},
 gen:(l,r)=>{const o=own(l);if(!o)return false;o.gen(l,r);return true}}})();
