'use strict';
// ---------- pale plants. What is light in colour keeps a shimmer when everything else has gone dark, the lighter the more: in a meadow at night, in the hand, in a cave.
// There is no list of plants that do it. It is worked out from the colours a plant is painted with, and those change: in shade, in the dark, and by chance.
// look.pale 0..1 how far the colours have gone toward white. Rules first (tones, shine, lamp, later, shadeDay, drifted), then how it is drawn (wash, em, moths)
const Pale=(()=>{
const LEAF=['#38474a','#6c8179','#a6baac','#d3e1cf','#f5faec'],PET=['#7b7d94','#b0b4c2','#dcdfe0','#f4f5ee','#ffffff'],RK=[.45,.6,.74,.84,.9],mn=Math.min,mx=Math.max;
const wash=(r,p)=>p>.01?r.map((c,i)=>mix(c,LEAF[i],mn(1,p*1.1)*RK[i])):r,petal=(r,p)=>p>.01?r.map((c,i)=>mix(c,PET[i],mn(.96,p*1.9))):r,of=k=>k&&k.pale||0;
// the colours of a kind: leaf and flower, in five steps from shade to light
const tones=k=>({L:wash(ramp(k.hue,k.sat||.42,k.lit||.41),of(k)),B:petal(ramp(k.bloom,.72,.57),of(k))});
// light and colourless: that is what the eye still finds at night. Full colours swallow it, whichever they are
const white=c=>{const[r,g,b]=hex(c).map(v=>v/255),l=r*.3+g*.59+b*.11,a=mx(r,g,b),s=a?(a-mn(r,g,b))/a:0;return l*(1-mn(1,s*1.5))};
const seen=new WeakMap();
function shine(s){const k=s&&s.look;if(!k)return 0;let v=seen.get(k);if(v&&v.p===of(k)&&v.h===k.hue&&v.b===k.bloom&&v.l===k.lit)return v.v;const t=tones(k),w=(white(t.L[2])+white(t.L[3])+white(t.L[4]))/3,f=(white(t.B[2])+white(t.B[3]))/2;v={p:of(k),h:k.hue,b:k.bloom,l:k.lit,v:clamp((w*.7+f*.3-.2)/.5)};if(v.v<.06)v.v=0;seen.set(k,v);return v.v}
// how far a cutting of it lights in the black. Weak at first: two steps
const lamp=s=>{const v=shine(s);return v<.1?null:{r:lerp(62,190,v),k:lerp(.62,1.15,v),c:hue(s)}};
const hue=s=>{const c=hex(tones(s.look).L[4]).map(v=>v/255),m=mx(...c);return[c[0]/m*.86,c[1]/m*.98,c[2]/m]};
// ---------- where it comes from
const names=['Pale','White','Bone','Chalk','Milk'],plain=s=>(s.base||s.name).replace(/^(Pale|White|Bone|Chalk|Milk) /,'');
function named(s){for(const n of names){const a=n+' '+plain(s);if(!G.species.some(q=>q.name===a))return a}return names[0]+' '+plain(s)+' '+(G.species.length+1)}
// the same plant, a shade lighter. One kind for each parent, so the same place teaches the same plant the same thing
function lighter(id,by,why){const s=SP(id);if(!s)return id;const to=mn(1,+(of(s.look)+by).toFixed(2));if(to<=of(s.look)+.02)return id;const b=G.species.find(q=>q.paled===id&&ab(of(q.look)-to)<.13);if(b)return b.id;
 const c=JSON.parse(JSON.stringify(s));for(const k of['id','k','tw','grew','sap','wick','saw','gift','used','usedDay','nm','ai'])delete c[k];Object.assign(c,{parent:id,paled:id,fam:s.fam||s.id,fate:'small',base:plain(s),name:named(s),note:'',count:0,best:0,day:G.day,rar:s.rar||0});c.look={...c.look,pale:to,gen:(s.look.gen||0)+1};void why;addSpecies(c);return c.id}
const ab=Math.abs;
// what stands in shade loses its colour. A little surer every day it has not happened, as with everything the ground does to a plant
const shaded=(l,i)=>{let v=l.need[3][i];const W=l.W;for(const[d,k]of[[-W,.34],[-1,.12],[1,.12],[-2*W,.16]])if(l.solid[i+d]||l.face&&l.face[i+d])v+=k;return clamp(v)};
function shadeDay(l){const x=l.ex=l.ex||{};if(l.day<(l.v3?7:2))return;let have=0;const c=[];for(let i=l.W*2;i<l.N-l.W*2;i++){const id=l.live[i];if(!id||i===l.homeI)continue;const s=SP(id);if(!s)continue;if(shine(s)>.2){have++;continue}if(l.age[i]<8||s.gift||s.look.glow)continue;c.push(i)}
 if(have>2||!c.length){x.pale=0;return}x.pale=(x.pale||0)+1;if(rnd()>.2+x.pale*.22)return;let b=-1,bv=-9;for(let k=0;k<90;k++){const i=c[fl(rnd()*c.length)],v=shaded(l,i)+rnd()*.2;if(v>bv){bv=v;b=i}}
 const id=l.live[b],to=lighter(id,.42+rnd()*.12);if(to===id||!Start.oneNew(l))return;x.pale=0;const X=b%l.W,Y=fl(b/l.W);let left=mx(1,mn(7,rd(c.length*.09)));for(const[u,v]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[-1,1],[1,-1]]){const j=l.in(X+u,Y+v)?l.I(X+u,Y+v):-1;if(j>=0&&left>0&&l.live[j]===id&&j!==l.homeI){l.live[j]=to;left--}}l.dirty=true;l.count&&l.count()}
const fl=Math.floor;
// a seedling is now and then lighter or darker than its mother, in shade mostly lighter
function drifted(par,c,r){const p=of(par.look),d=c&&c.dark||0;let q=p+(r.next()-.5)*.1+mx(0,d-.2)*.3;if(r.next()<.05+d*.12)q+=.4;else if(p>.1&&d<.15&&r.next()<.2)q-=.12;return clamp(+q.toFixed(2))}
let tied=0;function init(){if(tied)return;tied=1;if(typeof Drift!=='undefined'&&Drift.child){const was=Drift.child;Drift.child=function(par,c,r){const d=was.apply(this,arguments);if(d&&par&&par.look){r=r||R;let p=drifted(par,c,r);const n=(d.dr&&d.dr.night||0)-(par.dr&&par.dr.night||0);if(n>0)p=clamp(+(p+n*.8).toFixed(2));if(p>.02||of(par.look))d.look={...(d.look||{}),pale:p}}return d}}}
// ---------- drawing
// a brush set takes its colours from here before it paints
function paint(pen,k){const p=of(k);if(p<.02)return;for(const n of['L','L2','L3'])pen[n]=wash(pen[n],p);for(const n of['B','B2'])pen[n]=petal(pen[n],p);pen.stem=wash(pen.stem,p*.7)}
const em=(s,dark)=>{const v=dark>.3?shine(s):0;return v?v*.62*clamp((dark-.3)/.5):0};
const MOTH=v=>Atlas.get('pmoth'+v,()=>{const p=new Sculpt(7,6,3),a='#fbfaf0',b='#cfd3d8';if(v===0){for(const[x,y]of[[0,1],[1,1],[2,2],[4,2],[5,1],[6,1],[1,2],[5,2],[2,3],[4,3]])p.px(x,y,y>2?b:a,0,{e:.35})}else if(v===1){for(const[x,y]of[[2,0],[2,1],[2,2],[4,0],[4,1],[4,2]])p.px(x,y,a,0,{e:.35})}else for(const[x,y]of[[2,2],[4,2],[1,3],[2,3],[4,3],[5,3],[2,4],[4,4]])p.px(x,y,y>3?b:a,0,{e:.35});p.px(3,2,'#8d8a86',0,{z:5});p.px(3,3,'#8d8a86',0,{z:5});return p.bake({line:0})});
// white moths sit on white plants, get up when somebody comes, and settle again
const M_=new Map();function draw(l,w){if(l.deep||l.kind||l.rain||w.night<.55||!l.live)return;const t=w.t,m=G.me,a=clamp((w.night-.55)*4);let n=0;for(let y=mx(1,fl(w.y0));y<mn(l.H-1,w.y1)&&n<14;y++)for(let x=mx(1,fl(w.x0));x<mn(l.W-1,w.x1)&&n<14;x++){const i=y*l.W+x,id=l.live[i];if(!id||l.age[i]<8||hash2(x*3+1,y*5+G.day%7)>.3)continue;const s=SP(id);if(shine(s)<.16)continue;n++;
 const h=hash2(x,y),key=i;let q=M_.get(key);if(!q){if(M_.size>60)M_.clear();M_.set(key,q={u:0,p:h*9})}const near=Math.hypot(x+.5-m.x,y+.6-m.y)<1.7;q.u=clamp(q.u+(near?.06:-.008));const u=smooth(q.u),wide=.25+u*1.1,ang=t*(1.1+u*1.9)+q.p,X=x+.5+Math.cos(ang)*wide*(u>.05?1:.4*Math.sin(t*.2+h*9)),up=mn(1.4,Flora.height?Flora.height(s.look)*.75:.6)+u*(.5+.3*Math.sin(t*2.3+h*7)),fly=u>.05||Math.sin(t*.7+h*20)>.93;
 GL.sprite(MOTH(fly?fl(t*13+h*9)%2:2),X*TS,(y+.8)*TS,{lift:rd(up*TS),sink:0,flat:1,z:(y+1.1)*TS,a,glow:1})}}
const rd=Math.round;
return{tones,shine,lamp,lighter,shadeDay,shaded,drifted,paint,wash,petal,of,em,draw,init,white,morning(l){if(!l.deep&&!l.kind)shadeDay(l)}}})();
