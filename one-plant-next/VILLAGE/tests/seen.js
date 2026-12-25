// the same three days, once with you standing there, once with you below
const L=require('./lib.js');L.open(__dirname+'/d30n.json',5);L.o.run(L.garden);console.log(process.argv[2],L.o.run(`(()=>{const l=G.land,below=${process.argv[2]==='below'};kin([5,10,15]);garden(28,4);const h=Homes.mine();for(let k=0;k<40;k++)Works.tick(l,1);let got=0,put=0;Works.on.push((e,L_,b,d)=>{if(b.t==='table'&&e==='put')put+=d.n});const out=[];const bump={};let stuck=0,last=new Map();
for(let d=0;d<4;d++){G.hour=6.5;Family.where=null;const t=Works.list(l).find(v=>v.t==='table');G.me.x=t.x+3.5;G.me.y=t.y+3;const L_=below?{deep:1,kind:0,n:99}:l;const p0=put;let solid=0,plots=0,n=0;
 while(G.hour<20.5){G.time+=.05;G.hour+=.05*24/540;Village.tick(L_,.05);if(!below)Family.tick(l,.05);if(!below&&(n++%20)===0)for(const a of Family.near)if(!a.in&&Village.ours(a.p)){const i=l.I(a.x,a.y);if(l.solid[i]||l.water[i])solid++;if(l.plots.has(i))plots++}}
 const c=Village.house().map(p=>Family.age(p).toFixed(0)+'y '+Village.count(p)+'/'+Village.cap(p)).join(', ');
 {let o=Village.total(Food.table())-6;while(o>0){const r=Works.take(t,null,null,o);if(!r)break;o-=r.n}}
 day();out.push('day '+G.day+': '+c+' | after dawn '+Village.house().filter(p=>p.vl).map(p=>p.vl.y).join(',')+' | laid on the table '+(put-p0)+(below?'':' | stood in rock or water '+solid+' on beds '+plots))}
return out.join('\\n')+'\\n'+WARN.join('|')})()`));process.exit()
