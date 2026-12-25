const T=process.env.TAG;module.exports=async X=>{const{p,ev,shot,tap}=X;const J=async(n,f)=>console.log(n,JSON.stringify(await ev(f)));
await ev(()=>{run(.3)});await J('asked',()=>[!!document.querySelector('#tripask'),Game.paused,G.day,G.land.n,G.lands.length,!!G.land.v3,G.species.length]);await shot(T+'0.png');
const b=async re=>{const q=await ev(r=>{const e=[...document.querySelectorAll('button')].find(b=>new RegExp(r).test(b.textContent)&&b.offsetWidth);if(!e)return null;const c=e.getBoundingClientRect();return[c.x+c.width/2,c.y+c.height/2]},re);if(!q)return console.log('no button',re);await tap(...q);await p.waitForTimeout(300)};
await b('Keep my old');await J('kept',()=>[!!document.querySelector('#tripask'),Game.paused,Object.keys(localStorage).filter(k=>/asked|old/.test(k))]);
await ev(()=>{calm();run(1);Game.newDay();G.hour=10;calm();run(1)});await shot(T+'1.png');
await J('plays',()=>{const d=G.day;Game.sleep();fast(4);Game.save();return[d,G.day,G.tool,UI.slots.map(s=>s.k).join(),G.lands.map(l=>[l.n,l.ver,l.v3?1:0])]});
// every land it has been to
await J('lands',()=>G.lands.map(l=>{try{G.land=l;l.dirty=true;GL.land=null;G.me.x=l.pod[0];G.me.y=l.pod[1]+1.3;Game.cam=null;run(.3);return l.n+' ok '+l.marks.length}catch(e){return l.n+' '+e.message}}));await shot(T+'2.png');
// a new beginning all the same, from the settings
await ev(()=>{G.land=G.lands[0];GL.land=null;run(.1);window.SV=1;localStorage.removeItem('oneplant.asked');localStorage.removeItem('oneplant.half.asked')});await p.addInitScript(()=>{});await p.reload();await p.waitForFunction(()=>window.__up&&Game.ready&&!window.SV,null,{timeout:40000});await p.waitForTimeout(500);
await ev(()=>{window.SV=1});await b('Start the new');await p.waitForFunction(()=>window.__up&&Game.ready&&!window.SV,null,{timeout:40000});await p.waitForTimeout(500);await J('after start new',()=>[!!document.querySelector('.maker.show'),Object.keys(localStorage)])}
