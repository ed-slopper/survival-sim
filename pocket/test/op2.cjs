const T=process.env.TAG;module.exports=async X=>{const{p,shot,ev,tap}=X,{at}=await require('./lib2.cjs')(X);const J=async(n,f)=>console.log(n,JSON.stringify(await ev(f)));
await J('new',()=>go0());
// both hands full of water, then to the plant
const s=await ev(()=>{const l=G.land,w=Water.of(l).sp[0];let b=null,bd=9;for(let y=-3;y<4;y++)for(let x=-3;x<4;x++){const X=(w.x|0)+x,Y=(w.y|0)+y;if(l.water[l.I(X,Y)]&&Math.hypot(x,y)<bd){bd=Math.hypot(x,y);b=[X,Y]}}b=b||[w.x|0,w.y|0];stand1(b[0],b[1],1.5);G.hour=9;return b});await at(s[0]+.5,s[1]+.6,2);
await J('scooped',()=>[Water.hands(),G.me.x,G.me.y]);await shot(T+'a.png');
const h=await ev(()=>{const l=G.land,x=l.homeI%l.W,y=l.homeI/l.W|0;stand1(x+.5,y+.7,1.5);l.wet[l.homeI]=.05;return[x,y]});await at(h[0]+.5,h[1]+.6,.6);await J('poured',()=>[Water.hands(),+G.land.wet[G.land.homeI].toFixed(2)]);
// grow up, knock seeds loose, pick them up, sow
await ev(()=>{for(let d=0;d<3;d++){Game.newDay();G.hour=9}calm();cam0()});await ev(h=>stand1(h[0]+.5,h[1]+.7,1.5),h);
await J('ripe',()=>Seeds.ripe(G.land,G.land.homeI));for(let k=0;k<3;k++)await at(h[0]+.5,h[1]+.4,1.2);
for(let k=0;k<5;k++){const d=await ev(()=>{const q=Drops.list.filter(d=>d.k==='seed')[0];return q&&[q.x,q.y]});if(!d)break;await at(d[0],d[1],2.2)}
await J('seeds',()=>[G.inv.seeds,Drops.list.length,G.inv.trims.length]);await J('slots',()=>[UI.slots.map(s=>s.k),G.tool]);
const g=await ev(()=>{const l=G.land,w=l.homeI;let b=null,bd=99;for(let i=0;i<l.N;i++)if(Start.takes(l,i)){const d=Math.hypot(i%l.W-G.me.x,(i/l.W|0)-G.me.y);if(d>1&&d<bd){bd=d;b=[i%l.W,i/l.W|0,d]}}cam0();return b});
if(g){if(!await ev(()=>curSeed()))await ev(()=>{giveSeed(1,2);UI.sig='';UI.bar()});await J('seed in hand',()=>[curSeed(),G.tool,UI.slots.map(s=>s.k)]);await at(g[0]+.5,g[1]+.6,3)}await J('plots',()=>G.land.plots.size);await shot(T+'b.png');
// digging with the fingers
const dg=await ev(()=>{const l=G.land;for(let r=1;r<5;r++)for(let a=0;a<14;a++){const X=G.me.x+Math.cos(a*.45)*r|0,Y=G.me.y+Math.sin(a*.45)*r|0,i=l.I(X,Y);if(!l.solid[i]&&!l.water[i]&&!l.can[i]&&!l.busy[i]&&!l.plots.has(i)&&!l.live[i]&&!Start.takes(l,i)&&!Start.isWall(l,X,Y)){G.inv.seeds={};UI.sig='';UI.bar();return[X,Y]}}});
if(dg){for(let k=0;k<6;k++)await at(dg[0]+.5,dg[1]+.6,.7);await J('dug',()=>{const w=Water.of(G.land);return[w._dug&&(w._dug.size??w._dug.length??w._dug),Object.keys(w).filter(k=>/d/.test(k))]})}await shot(T+'c.png');
// saving and opening again
await J('saved',()=>{Game.save();return[Object.keys(localStorage),(localStorage.getItem('oneplant.half')||localStorage.getItem('oneplant')).length,G.day,G.land.homeI,G.land.plots.size]});await ev(()=>{window.SV=1});
await p.reload();await p.waitForFunction(()=>window.__up&&Game.ready&&!window.SV,null,{timeout:40000});await J('opened',()=>[G.day,G.land.homeI,G.land.plots.size,G.land.v3,!!G.land.live[G.land.homeI],!!document.querySelector('.maker.show')]);
}
