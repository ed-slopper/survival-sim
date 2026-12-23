'use strict';
// ---------- White stones, on the floor of the second land. A tongue of wet comes down from the last water in the north. Every year somebody laid a white stone where it had got to.
// Lay the last one, let four plants live in the wet beside it, and it stops there; then it draws back, day by day, and the ground behind it turns sweet.
// How things stand is kept by Tales (stones.*); without that file it is kept in l.ex.white. l.white={x, y last stone, e where the wet ends, stones, ...}, l.wetland=list of [tile, rows from the edge]
const White=(()=>{
const ab=Math.abs,fl=Math.floor,rd=Math.round,mn=Math.min,mx=Math.max,TL=()=>typeof Tales!=='undefined'?Tales:null;
const ST={heap:['lying','held','laid'],wet:['bare','stone','rooted','held']},own=l=>{const e=l.ex=l.ex||{};return e.white=e.white||{}};
const is=(l,k)=>TL()?TL().is('stones.'+k):own(l)[k]||ST[k][0];
const go=(l,k,v)=>{if(TL())return TL().go('stones.'+k,v);own(l)[k]=v;own(l)[k+'D']=G.day;return true};
const since=l=>{if(is(l,'wet')!=='held')return-1;const s=own(l);if(s.h===undefined)s.h=G.day;return G.day-s.h};
// ---------- where it lies: a straight piece of open floor between the humps
function lay(l,r,HZ){const{W}=l,w=l.wall,bad=(x,y)=>{let n=0;for(let b=-1;b<2;b++)for(let a=-3;a<4;a++){const i=l.I(x+a,y+b);if(w[i]||l.solid[i])n++}return n};let B=null;for(let x=66;x<W-46;x+=2)for(const len of[46,40]){let n=0;for(let y=HZ+9;y<HZ+13+len+9;y+=2)n+=bad(x+rd(Math.sin(y/15)*2),y);n+=ab(x-l.home[0])*.05+(46-len)*.2;if(!B||n<B[0])B=[n,x,len]}
 const[,X,len]=B,y0=HZ+13,yl=y0+len,q=l.white={x:X,y:yl,e:yl+4,s:[],r:[]},at=y=>X+Math.sin(y/15)*2;
 // twelve big, nine small and close, twelve big
 let y=y0;const n=33,G_=[...Array(12).fill(1.72),...Array(9).fill(.95),...Array(12).fill(1.72)],k=len/G_.reduce((a,b)=>a+b,0);for(let c=0;c<n;c++){y+=G_[c]*k*(.86+r.next()*.28);const s=c>11&&c<21;q.s.push([at(y)+(r.next()-.5)*.35,mn(y,yl),s?1:0,r.int(5)])}q.s[n-1][1]=yl;q.lx=at(yl+4);q.ly=yl+4;q.s=q.s.filter(p=>!w[l.I(p[0],p[1])]);
 // the wet itself. Its edge is a tongue, furthest along the line
 const o=l.wetland=[],sd=l.seed%61;for(let x=mx(6,X-34);x<mn(W-30,X+34);x++){const E=q.e+.9-((x-q.lx)/13)**2*4+(vnoise(x/4,sd)-.5)*2.2*mn(1,ab(x-q.lx)/3);for(let y=HZ;y<E;y++){const i=l.I(x,y);if(l.water[i]||w[i])continue;const d=E-y;o.push([i,d]);l.need[1][i]=.34;l.need[0][i]=mn(l.need[0][i],.08);l.keep[i]=0}}
 for(let b=-1;b<1;b++)for(let a=-1;a<2;a++)l.keep[l.I(q.lx+a,q.ly+b)]=1;
 q.reed=[];for(let c=0;c<3;c++)for(let a=0;a<9;a++)if(r.chance(.72))q.reed.push([q.lx+3.2+a*.62+c*.2,q.ly+2.4+c*1.1,r.int(4)]);
 q.rake=[at(yl)-9,yl+9];q.heap=[l.pod[0]+4.9,l.pod[1]+1.2];q.ear=[at(y0)+5,HZ+6];q.seat=[q.lx+4,q.ly+9]}
// soil that has been under water takes a root
function soil(l){const q=l.white,h=l.hollow;l.crust=l.crust.filter(c=>!l.wetland.some(([i])=>ab(i%l.W-c.x)<5&&ab((i/l.W|0)-c.y)<2));const set=new Map(l.wetland);for(const[i,d]of l.wetland){const x=i%l.W,y=i/l.W|0;if(Math.hypot((x+.5-q.lx)/1.5,y+.5-q.ly+2)+(vnoise(x/2.2,y/2.2)-.5)*3.4<4)l.soil[i]=mx(l.soil[i],.52)}l.hollow=(x,y)=>{const d=set.get(y*l.W+x);return d===undefined?h(x,y):clamp((d-back(l))/3)*(.35+.65*vnoise(x/6,y/3.4))}}
const back=l=>{const d=since(l);return d<0?0:d*.7};
const wetAt=(l,i,d)=>clamp((d-back(l))/2.2);
let T0=-1,TL_=null;
function tick(l0){const l=G.land;if(!l||!l.wetland||G.deep)return;if(TL_===l&&G.time-T0<.7&&G.time>=T0)return;T0=G.time;TL_=l;const b=back(l),s=typeof Season!=='undefined'&&Season.state?Season.state(l):null,W=l.W;for(const[i,d]of l.wetland){const k=clamp((d-b)/2.2);if(k>0){l.wet[i]=mx(l.wet[i],.5+.45*k);if(s&&s._pd&&!l.live[i])s._pd[i]=mx(s._pd[i],clamp((d-b-1.5)/3)*clamp((vnoise((i%W)/6,(i/W|0)/3.2)-.47)*3.4)*.9)}}}
// each morning: do four plants of yours live in the wet beside the last stone?
function rooted(l){const q=l.white;let n=0;for(const[i,d]of l.wetland){if(d<0||l.age[i]<4||!l.live[i])continue;if(Math.hypot(i%l.W+.5-q.lx,(i/l.W|0)+.5-q.ly)<=3.6)n++}return n}
function morning(){for(const l of G.lands||[]){if(!l.wetland)continue;if(is(l,'wet')==='stone'&&rooted(l)>=4){if(go(l,'wet','rooted')===false&&!TL())0}else if(!TL()&&is(l,'wet')==='rooted'&&G.day-(own(l).wetD||0)>=6)own(l).wet='held';since(l)}}
// what Quay asks when the salt is counted: wet ground brings salt again, ground it has left gives it up quickly
function wash(l,A,a){const b=back(l),h=is(l,'wet')==='held';for(const[i,d]of l.wetland){if(d>b){A[i]=0;a[i]=a[i]*.8|0}else if(h)A[i]+=9}}
// ---------- looks
const C=['#6b6f86','#a3a8b8','#d2d5da','#f0efec','#ffffff'],MUD=['#2b3038','#444a50','#62686a','#868a86','#aeb0a6'],STALK=['#3d3530','#62564a','#8b7d68','#b3a489','#d3c8ac'];
const stone=(v,small)=>Atlas.get('wh_s'+v+(small?'s':'b'),()=>{const w=small?12:20,p=new Sculpt(w,14,v+9),r=new Rng(v*7+3),R_=small?3.6:7,H_=small?4:6.5+r.next()*2;const top=[];for(let x=0;x<=R_*2;x++)top.push(mn(H_,x*2.6+1.5,(R_*2-x)*1.5+1)-(x>R_*(.9+r.next()*.3)?1.4:0));for(let x=0;x<R_*2;x++){const h=mx(1,top[x]*(.88+hash2(x>>2,v)*.2));for(let y=0;y<h;y++){const u=x/(R_*2),e=y>h-1.8;p.set((w>>1)-R_+x,11-y,4,(u-.5)*1.4,e?-.8:.25,C,e?.7:u>.62?-1:-.1)}}return p.bake({line:0})});
const rake=()=>Atlas.get('wh_r',()=>{const p=new Sculpt(64,26,4);p.stroke([[6,8],[30,13],[52,17]],1.1,1,STALK,{z:3});p.rect(19,9,4,2,STALK,{z:6,t:1.6});p.rect(36,13,3,2,STALK,{z:6,t:1.5});p.stroke([[50,8],[55,23]],1.3,1.3,STALK,{z:5,t:-.6});for(let k=0;k<6;k++)p.stroke([[50.5+k,9+k*2.7],[56+k,8+k*2.7]],.6,.4,STALK,{z:5,t:-1});return p.bake({line:0})});
const reed=v=>Atlas.get('wh_d'+v,()=>{const p=new Sculpt(12,20,v+2),b=(v-1.5)*2;p.stroke([[5,18],[5+b*.3,11],[5+b,8+v]],.9,.5,STALK,{z:3});if(v&1)p.stroke([[5+b*.3,11],[9,14]],.6,.4,STALK,{z:3,t:-.5});return p.bake({line:0})});
// a wall of dried mud, one place rubbed smooth
const ear=()=>Atlas.get('wh_e',()=>{const p=new Sculpt(120,40,7);for(let x=4;x<116;x++){const u=(x-4)/112,h=22*mn(1,u*5,(1-u)*4)*(.8+vnoise(x/9,3)*.35)+(vnoise(x/2.4,8)-.5)*3;for(let y=0;y<h;y++){const s=Math.hypot((x-66)/8,(y-14)/5)<1;p.set(x,37-y,6,s?0:(vnoise(x/4,y/5)-.5)*1.6,y>h-2?-.8:.2,MUD,y>h-2?1:s?.9:-.4+(vnoise(x/6,y/3)-.5)*2.4)}}return p.bake({line:0})});
const seat=()=>Atlas.get('wh_t',()=>{const p=new Sculpt(84,30,5);for(let x=2;x<82;x++){const u=(x-2)/80,h=13*mn(1,u*4,(1-u)*6)+(vnoise(x/5,1)-.5)*4,w=x>14&&x<38?7:x>50&&x<63?6:0;for(let y=0;y<h-w*.7;y++)p.set(x,27-y,5,(vnoise(x/5,y/4)-.5),y>h-w*.7-2?-.8:.3,MUD,w&&y>h-w*.7-4?1.5:y>h-2?.9:-.1)}return p.bake({line:0})});
const heap=n=>Atlas.get('wh_h'+n,()=>{const p=new Sculpt(46,26,3),put=(x,y,r,v)=>{for(let a=-r;a<=r;a++)for(let b=0;b<r*1.25-ab(a)*.45-(hash2(a+v,3)*.9);b++)p.set(x+a,y-b,2+v*.2,a/r,b>r*1.25-ab(a)*.45-2.4?-.8:.3,C,b>r*1.25-ab(a)*.45-2.4?.7:a>r*.4?-1:-.2)};for(let k=0;k<4;k++)put(8+k*6,22,3.4,k+20);for(let k=0;k<3;k++)put(11+k*6,18,3,k+30);put(14,14,2.6,41);put(20,14,2.4,43);if(n)put(38,23,4.4,60);return p.bake({line:0})});
function draw(l,w){const q=l.white;if(!q||G.deep)return;const vis=(x,y,m=3)=>x>w.x0-m&&x<w.x1+m&&y>w.y0-m&&y<w.y1+m,S=(s,x,y,o)=>GL.sprite(s,x*TS,y*TS,o||{});
 for(const[x,y,s,v]of q.s)if(vis(x,y))S(stone(v,s),x,y+.25);if(is(l,'heap')==='laid'&&vis(q.lx,q.ly))S(stone(2,0),q.lx,q.ly+.25);
 for(const[x,y,v]of q.reed)if(vis(x,y))S(reed(v),x,y);if(vis(...q.rake,5))S(rake(),q.rake[0],q.rake[1],{flat:1,sink:0,z:-6.3e4});if(vis(...q.ear,8))S(ear(),...q.ear);if(vis(...q.seat,6))S(seat(),...q.seat);if(vis(...q.heap))S(heap(is(l,'heap')==='lying'?1:0),...q.heap);
 if(is(l,'heap')==='held')GL.sprite(stone(2,0),G.me.x*TS+5,(G.me.y-.55)*TS,{z:G.me.y*TS+3,flat:1,sink:0})}
// ---------- hands
const H={do(T){const l=G.land,q=l.white;if(T.t==='wh_take'){if(go(l,'heap','held')!==false){Juice.sound('pick',1)}}else if(T.t==='wh_lay'){if(go(l,'wet','stone')!==false){if(!TL())own(l).heap='laid';Juice.sound('stone');Juice.stop(.05);for(let k=0;k<9;k++)Juice.drop(q.lx+(rnd()-.5),q.ly+rnd()*.3)}}else if(T.t==='wh_look'&&TL())TL().go('stones.heap','held')}};
const thing=(o,l)=>{const q=l&&l.white;if(!q||G.deep)return null;const n=(p,r)=>Math.hypot(o.wx-p[0],o.wy-p[1]+.4)<r,h=is(l,'heap');if(h==='lying'&&n(q.heap,1.4))return{t:'wh_take',x:q.heap[0],y:q.heap[1]+.7,own:H,name:'White stones',sub:'Take the one set apart'};if(h==='held'&&is(l,'wet')==='bare'&&n([q.lx,q.ly],1.9))return{t:'wh_lay',x:q.lx,y:q.ly+.9,own:H,name:'The edge of the wet',sub:'Lay the stone'};return null};
return{lay,soil,tick,morning,wash,draw,thing,is,rooted,back,since}})();
