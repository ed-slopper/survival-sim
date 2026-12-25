const lib=require('./lib.js');module.exports=async({p,shot})=>{await lib(p);const tap=async(k,f)=>{const q=await p.evaluate(f);await p.touchscreen.tap(q[0],q[1]);console.log(k,q.map(v=>v|0).join(),JSON.stringify(await p.evaluate(()=>{for(let i=0;i<6;i++){run(3);mute(22)}run(8,.05);return[!!(G.deep&&G.deep.hm),G.me.x.toFixed(1),G.me.y.toFixed(1),G.me.pose||'',UI.talking?'talk':'']})));await p.waitForTimeout(200);await shot(k)};
await p.evaluate(()=>{up();mute(300);G.sprig=null;G.tip=0;day(1);const h=window.HH=Homes.own(G.land,{});G.me.x=h.x+.5;G.me.y=h.y+4;G.me.go=null;Stage.cut=1});for(let i=0;i<30;i++){if(await p.evaluate(()=>Stage.kin>1))break;await p.waitForTimeout(700)}await p.evaluate(()=>run(8,.05));
await tap('w1',()=>Stage.toPage(HH.x+.5,HH.y+.4,.7));
await tap('w2',()=>Stage.toPage(G.me.x-1.5,G.me.y-3));
await tap('w3',()=>{const it=G.deep.items.find(i=>/chair|stool|bench/.test(i.t))||G.deep.items[0];console.log(it.t);return Stage.toPage(it.x+.5,it.y+.8,.2)});
await tap('w4',()=>Stage.toPage(G.deep.pl.dx+.5,G.deep.pl.dy+.6));
lib.sheet('w1 w2 w3 w4','h33')}
