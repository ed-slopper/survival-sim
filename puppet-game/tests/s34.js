const lib=require('./lib.js');module.exports=async({p,shot})=>{await lib(p);const tap=async(k,f)=>{const q=await p.evaluate(f);await p.touchscreen.tap(q[0],q[1]);console.log(k,q.map(v=>v|0).join(),JSON.stringify(await p.evaluate(()=>{for(let i=0;i<6;i++){run(3);mute(22)}run(8,.05);return[!!(G.deep&&G.deep.hm),G.me.x.toFixed(1),G.me.y.toFixed(1),G.me.pose||'',UI.talking?'talk':'']})));await p.waitForTimeout(200);await shot(k)};
await p.evaluate(()=>{up();mute(300);G.sprig=null;G.tip=0;day(1);const h=window.HH=Homes.own(G.land,{});G.me.x=h.x+.5;G.me.y=h.y+4;G.me.go=null;Stage.cut=1});for(let i=0;i<30;i++){if(await p.evaluate(()=>Stage.kin>1))break;await p.waitForTimeout(700)}await p.evaluate(()=>run(8,.05));
await tap('w1',()=>Stage.toPage(HH.x+.5,HH.y+.4,.7));
await tap('w2',()=>{const q=Stage.toPage(G.me.x-1,G.me.y-3);return q});
await tap('w3',()=>[200,560]);await tap('w4',()=>[200,600]);console.log(await p.evaluate(()=>[!!G.deep,G.me.x-HH.x,G.me.y-HH.y].join()));
lib.sheet('w1 w2 w3 w4','h33')}
