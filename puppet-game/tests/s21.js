const lib=require('./lib.js');module.exports=async({p,shot})=>{await lib(p);let n=[];const s=async(k,f)=>{const r=await p.evaluate(f);if(r!==undefined)console.log(k,JSON.stringify(r));await p.waitForTimeout(200);await shot(k);n.push(k);lib.sheet(n.join(' '),'a21')};
await p.evaluate(()=>{up();mute(300);G.sprig=null;G.tip=0;day(1);const l=G.land;G.me.x=l.pod[0]+4;G.me.y=l.pod[1]+8;l.beasts=[];const K=['bird','owl','frog','bee','rabbit','fox','deer','turtle','bird','bee'];K.forEach((k,i)=>l.beasts.push({kind:k,x:G.me.x-4.5+i%5*2.2,y:G.me.y-1.6-(i/5|0)*1.9,tx:G.me.x,ty:G.me.y,t:0,w:0}));
window.HK=[['horse',-3,-1.6],['goat',1.6,1],['goat',3,-1],['sheep',-5,-3.5]].map(q=>{const a=Herd.make(l,q[0],G.me.x+q[1],G.me.y+q[2]);return a?a.k:null})});
await s('m1',()=>{Stage.cut=1;run(12,.05);return[HK,G.land.beasts.length,Object.keys(G.land.beasts[0]).join()]});
for(let i=0;i<4;i++)console.log(i,JSON.stringify(await p.evaluate(()=>{const l=G.land;for(let k=0;k<8;k++){l.beasts.forEach((b,i)=>{const t=G.time*.7+i;b.x=G.me.x-4.5+i%5*2.2+Math.sin(t)*(i%2?1.6:.7);b.y=G.me.y-1.6-(i/5|0)*1.9+Math.cos(t)*.6;b.mv=Math.sin(t*.5)>0?1:0});mute(6,.125);run(2,.125)}return[+G.time.toFixed(1),Stage.stat().so.n]})));
await s('m2',()=>{run(2)});
console.log('kin',await p.evaluate(()=>String(Stage.kin)));
await s('m3',()=>{for(let i=0;i<4;i++){Family.newcomer(G.land.n,{me:i%2?'she':'he'})}Family.place(G.land);let i=0;for(const a of Family.act.values()){a.x=G.me.x-3+i*2;a.y=G.me.y-1.2;a.in=0;a.wait=9;a.dir=0;i++}run(16,.05);return Family.near.length})}
