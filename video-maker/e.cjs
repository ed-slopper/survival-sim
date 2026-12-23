// the village: people, homes, a talk, indoors, the fire at night
const {film}=require('./lib.cjs');film(async p=>{
await p.ev(()=>{document.querySelector('#hint').style.display='none';const l=G.land;l.rain=0;for(let k=0;k<7;k++)Homes.grow(l,'',900+k*77,'');for(let i=0;i<16;i++){const q=Family.newcomer(l.n,{});q.met=1;if(!G.people.includes(q))G.people.push(q)}const hs=G.homes;G.people.forEach((q,i)=>{if(q.id!==G.self&&!q.home)q.home=hs[i%hs.length].id});for(let d=0;d<2;d++){for(let k=0;k<STEPS;k++)l.step();Game.newDay();run(5);calm()}G.hour=11;Family.place(l);window.HS=hs.map(h=>[h.kind,h.x,h.y]);
 let b=null;for(const h of hs){const n=hs.filter(q=>Math.hypot(q.x-h.x,q.y-h.y)<17).length;if(!b||n>b[0])b=[n,h]}window.H=b[1];G.me.x=H.x+1.5;G.me.y=H.y+2.4;Game.cam=null;run(150);calm();G.hour=11;run(2);return{HS,H:[H.kind,H.x,H.y],n:b[0],out:[...Family.act.values()].filter(a=>!a.in).map(a=>[a.p.name,a.x|0,a.y|0])}});
await p.rec('e1',3.6,(i)=>{UI.cards=[];keys.a=i<70?1:0});
await p.ev(()=>{keys.a=0;const A=[...Family.act.values()].filter(a=>!a.in&&a.p.id!==G.self&&Family.age(a.p)>19).sort((a,b)=>Math.hypot(a.x-G.me.x,a.y-G.me.y)-Math.hypot(b.x-G.me.x,b.y-G.me.y));const a=A[0];window.A1=a;GL.viewH=240;GL.resize();G.me.x=a.x+1.4;G.me.y=a.y+.1;a.hold=99;a.mv=0;Game.cam=null;run(10);calm();run(2);return a.p.name});
await p.rec('e2',2.9,(i)=>{UI.cards=[];A1.hold=60;A1.mv=0;if(i===8)Family.do({t:'person',a:A1,p:A1.p})});
await p.ev(()=>{UI.untalk();GL.viewH=205;GL.resize();const h=G.homes.find(h=>h.kind!==H.kind)||H;G.hour=18.5;Homes.enter(h);run(90);calm();run(2);return G.deep&&G.deep.name});
await p.rec('e3',2.6,(i)=>{UI.cards=[];keys.d=i%40<16?1:0;keys.w=i%50>34?1:0});
await p.ev(()=>{keys.d=keys.w=0;Space.leave();run(60);calm();const l=G.land;G.hour=19.6;G.meals={stew:{day:G.day,n:1}};G.me.x=l.fire[0]-2.6;G.me.y=l.fire[1]+1.6;Family.place(l);Game.cam=null;for(let k=0;k<8;k++){run(50);G.hour=19.6}try{Wild.sit()}catch(e){}GL.viewH=240;GL.resize();run(30);calm();run(2)});
await p.rec('e4',3,()=>{UI.cards=[]});
},{save:'s72/d028.json'})
