const lib=require('./lib.js');module.exports=async({p,shot})=>{await lib(p);let n=[];const s=async(k,f)=>{const r=f&&await p.evaluate(f);if(r!==undefined)console.log(k,JSON.stringify(r));await p.waitForTimeout(400);await shot(k);n.push(k);lib.sheet(n.join(' '),'v20')};
await p.evaluate(()=>{up();mute(300);const l=G.land,g=l.homeI;G.sprig=null;G.tip=0;l.live[g]=l.live[g]||1;l.age[g]=l.age[g]||5;const o=[];window.O=o;for(let i=0;i<14;i++){day(1);o.push([G.day,l.pop])}});
console.log(await p.evaluate(()=>JSON.stringify([O,G.land.part])));
await s('n1',()=>{const l=G.land,g=l.homeI;G.me.x=g%l.W-1;G.me.y=(g/l.W|0)+2.2;G.tools=G.tools||{};Stage.cut=1;run(26,.05)});
await p.touchscreen.tap(34,32);await p.evaluate(()=>run(2));await s('n2',()=>UI.open||0);
const tabs=await p.evaluate(()=>[...document.querySelectorAll('#menu .tabs>*')].map(e=>{const r=e.getBoundingClientRect();return[e.textContent,r.left+r.width/2,r.top+r.height/2]}));console.log(JSON.stringify(tabs));
for(let i=1;i<Math.min(8,tabs.length);i++){await p.touchscreen.tap(tabs[i][1],tabs[i][2]);await s('n'+(i+2))}
await p.evaluate(()=>{const r=document.querySelector('#tx').getBoundingClientRect();window.XB=[r.left+r.width/2,r.top+r.height/2]});const x=await p.evaluate(()=>XB);await p.touchscreen.tap(...x);console.log('closed',await p.evaluate(()=>UI.open))}
