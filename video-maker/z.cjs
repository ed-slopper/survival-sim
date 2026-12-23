// the village: people, homes, a talk, indoors, the fire at night
const {film}=require('./lib.cjs');film(async p=>{
await p.ev(()=>{document.querySelector('#hint').style.display='none';const l=G.land;l.rain=0;for(let k=0;k<7;k++)Homes.grow(l,'',900+k*77,'');for(let i=0;i<16;i++){const q=Family.newcomer(l.n,{});q.met=1;if(!G.people.includes(q))G.people.push(q)}const hs=G.homes;G.people.forEach((q,i)=>{if(q.id!==G.self&&!q.home)q.home=hs[i%hs.length].id});for(let d=0;d<2;d++){for(let k=0;k<STEPS;k++)l.step();Game.newDay();run(5);calm()}G.hour=11;Family.place(l);window.HS=hs.map(h=>[h.kind,h.x,h.y]);
 let b=null;for(const h of hs){const n=hs.filter(q=>Math.hypot(q.x-h.x,q.y-h.y)<17).length;if(!b||n>b[0])b=[n,h]}window.H=b[1];G.me.x=H.x+1.5;G.me.y=H.y+2.4;Game.cam=null;run(150);calm();G.hour=11;run(2);return{HS,H:[H.kind,H.x,H.y],n:b[0],out:[...Family.act.values()].filter(a=>!a.in).map(a=>[a.p.name,a.x|0,a.y|0])}});
await p.ev(()=>{Drops.list=[];G.hour=17.6;GL.viewH=310;GL.resize();run(3);window.C0=[H.x-3,H.y-1]});
await p.rec('z',4.5,(i)=>{UI.cards=[];G.hour=17.6;Game.shot=[C0[0]-i*.05,C0[1]]});
},{save:'s72/d028.json'})
