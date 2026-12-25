const lib=require('./lib.js');module.exports=async({p,shot})=>{await lib(p);let n=[];const s=async(k,f)=>{const r=await p.evaluate(f);if(r!==undefined)console.log(k,JSON.stringify(r));await p.waitForTimeout(300);await shot(k);n.push(k);lib.sheet(n.join(' '),'h32')};
await p.evaluate(()=>{up();mute(300);G.sprig=null;G.tip=0;day(1)});for(let i=0;i<30;i++){if(await p.evaluate(()=>Stage.kin>1))break;await p.waitForTimeout(700)}
await s('z1',()=>{const h=window.HH=Homes.own(G.land,{});G.me.x=h.x+.5;G.me.y=h.y+4.6;G.me.go=null;G.me.dir=1;Stage.cut=1;run(14,.05)});
await s('z2',()=>{const h=HH;G.me.x=h.x+.5;G.me.y=h.y+1.5;G.me.go=null;run(24,.05)});
await s('z3',()=>{const m=G.me;m.y=HH.y+5;Family.act.clear();for(let i=0;i<6;i++){const q=Family.newcomer(G.land.n,{me:i%2?'she':'he'});q.age0=[34,30,70,8,5,25][i]}Family.where=null;Family.place(G.land);let i=0;for(const a of Family.act.values()){a.x=a.tx=m.x+[-3,-1.6,1.6,3,-.9,.9][i%6];a.y=a.ty=m.y-[1,2,2,1,3,3][i%6];a.wait=99;a.dir=0;a.go={x:a.x,y:a.y};i++}m.go=null;Stage.cut=1;run(10,.05);
 const T=f=>{const o=[];for(let i=0;i<12;i++){const t=performance.now();f();o.push(performance.now()-t)}return +o.sort((a,b)=>a-b)[6].toFixed(1)};
 return{people:Family.near.length,stat:Stage.stat().so,jsDrawMs:T(()=>run(1,.016)),rulesMs:T(()=>mute(1))}});}
