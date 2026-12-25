const lib=require('./lib.js');module.exports=async({p,shot})=>{await lib(p);await p.evaluate(()=>{up();mute(300);const l=G.land;const a=l.plantAt;G.me.x=a[0]+.5;G.me.y=a[1]+1.6;run(2)});
const T=async(x,y,k)=>{const q=await p.evaluate(([x,y])=>{run(1);return Stage.toPage(x,y)},[x,y]);await p.touchscreen.tap(q[0],q[1]);console.log(k,q.map(v=>v|0).join(),JSON.stringify(await p.evaluate(()=>{const o=Hand.at&&[...Hand.at];mute(40);run(1);return[o&&o.map(v=>+v.toFixed(2)),+G.me.x.toFixed(2),+G.me.y.toFixed(2),!!G.sprig,G.cup||0,G.tip,G.tool]})))};
const L=await p.evaluate(()=>[G.land.plantAt,G.land.spring]);console.log(JSON.stringify(L));
await T(L[0][0]+.5,L[0][1]+.6,'plant');for(let i=0;i<5;i++)await T(L[1][0]+.5,L[1][1]+.5,'spring');await shot('z25');
console.log(await p.evaluate(()=>{const l=G.land,s=l.spring,r=[];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)r.push([x,y,l.water[l.I(s[0]+x,s[1]+y)],l.solid[l.I(s[0]+x,s[1]+y)]].join(':'));return r.join(' ')}))}
