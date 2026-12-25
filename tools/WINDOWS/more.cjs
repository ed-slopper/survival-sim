// the seed slot shows that there are other seeds
module.exports=async({p,log,shot})=>{const N=process.env.NAME;await p.evaluate(()=>{try{calm()}catch(e){}UI.menu(null);if(G.deep)Game.toTop();G.hour=11;Game.manual=false;Game.paused=false});await p.waitForTimeout(300);
await log(()=>G.species.map(s=>[s.id,s.fam,s.name]).slice(0,8));
const st=t=>log(()=>[JSON.stringify(G.inv.seeds),'sel',curSeed(),'num',document.querySelector('#bar .slot[data-k=seed] u').textContent,'small',document.querySelectorAll('#bar .slot[data-k=seed] .more canvas').length,'menu',Pouch.on],t);
const set=async n=>{await p.evaluate(n=>{Pouch.close();G.inv.seeds={};const f=[...new Map(G.species.map(s=>[s.name,s])).values()];for(let i=0;i<n;i++)G.inv.seeds[f[i].id]=[10,4,7,2][i];G.seedSel=f[0].id;G.tool='seed';UI.sig='';UI.bar()},n);await p.waitForTimeout(250)};
const slot=p.locator('#bar .slot[data-k=seed]');const pic=async n=>{const b=await slot.boundingBox();await p.screenshot({path:process.env.PIC+'/more_'+N+n+'.png',clip:{x:b.x-70,y:b.y-20,width:200,height:90}})};
for(const n of[1,2,4]){await set(n);await st('k'+n);await pic(n)}
await slot.click();await p.waitForTimeout(250);await st('clicked');await shot('more_'+N+'.png');
await p.locator('#pouch .pk').last().click();await p.waitForTimeout(250);await st('picked last');
await set(2);await p.evaluate(()=>{const id=Object.keys(G.inv.seeds).find(k=>+k!==curSeed());delete G.inv.seeds[id];UI.bar()});await p.waitForTimeout(150);await st('other used up')}
