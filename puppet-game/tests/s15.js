const lib=require('./lib.js');module.exports=async({p,shot})=>{await lib(p);let n=[];const s=async(k,f)=>{const r=await p.evaluate(f);if(r!==undefined)console.log(k,JSON.stringify(r));await p.waitForTimeout(300);await shot(k);n.push(k);lib.sheet(n.join(' '),'x15')};
await s('x1',()=>{up();mute(900);run(6);return document.querySelector('#hint').textContent});
await p.evaluate(()=>{const l=G.land,g=l.homeI;G.sprig=null;G.tip=0;UI.help();l.live[g]=l.live[g]||1;l.age[g]=14;day(2)});
await s('x2',()=>{const l=G.land,g=l.homeI;l.age[g]=16;Seeds.start(l);G.me.x=g%l.W-.7;G.me.y=(g/l.W|0)+1.3;Stage.cut=1;run(26,.05);for(let i=0;i<18;i++){run(1,.3);if((Stage.t+hash2(g,9)*9)%5.2>.2&&(Stage.t+hash2(g,9)*9)%5.2<.35)break}return[Seeds.ripe(l,g),Seeds.on(l,g).length]});
await s('x3',()=>{G.me.x+=2;Plant.shake(G.land.homeI);run(20,.06);return[Drops.list.length]});
}
