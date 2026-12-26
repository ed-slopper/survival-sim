module.exports=async({p})=>{const P=process.env.PIC;await p.waitForFunction(()=>Game.ready&&G.me,null,{timeout:30000});
await p.evaluate(()=>{calm();UI.menu(null);G.hour=11;const k=G.species.find(s=>!s.nk)||G.species[0];G.inv.trims=[k.id,k.id];G.tool='hand';UI.sig='';UI.bar();for(let i=0;i<3;i++)Game.frame(.05)});
const S=()=>p.evaluate(()=>{const r=document.querySelector('#pouch');return r&&r.className==='show'?r.innerText.replace(/\n+/g,' / '):'nothing'});const over=async k=>{const b=await p.locator('#bar .slot[data-k='+k+']').first().boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(150)};
await over('trim');console.log('known: '+await S());await p.screenshot({path:P+'/tip.png'});await p.mouse.move(400,300);await p.waitForTimeout(100);console.log('mouse away: '+await S());
await over('trim');await p.evaluate(()=>{const s=SP(G.inv.trims[1]);s.nk=1;UI.sig='';UI.bar()});console.log('unknown: '+await S());
await p.evaluate(()=>{delete SP(G.inv.trims[1]).nk;UI.pick('trim')});await p.waitForTimeout(80);console.log('clicked: '+await S()+' tool '+await p.evaluate(()=>G.tool));
await p.evaluate(()=>{G.inv.trims=[];UI.sig='';UI.bar()});console.log('none left: '+await S());
await p.evaluate(()=>{G.inv.seeds={[G.species[0].id]:5};G.tool='seed';UI.pick('seed');Pouch.open()});console.log('seed pouch: '+await S())}
