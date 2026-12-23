const {film}=require('./lib.cjs');film(async p=>{
await p.ev(()=>{document.querySelector('#hint').style.display='none';const l=G.land;G.inv.clay=99;for(const k of['berry','fruit','meat'])G.food[k]=90;const day=()=>{Game.newDay();G.hour=10;run(3);UI.cards=[];UI.untalk()};let q=Family.wakeSleeper(5,l);for(let d=0;d<20;d++)day();q=P(q.id);if(q.mate){P(q.mate).mate=0;q.mate=0}q.love=9;Family.ask(q);Family.raise();for(let d=0;d<6;d++)day();const names=['Wren','Ivo'];for(let r=0;r<2;r++){const kids=P(G.self).kids||[];kids.forEach((k,i)=>{P(k).name=names[i]||P(k).name});G.naming=0;if(r===0){for(let d=0;d<4;d++)day();try{Family.raise()}catch(e){}for(let d=0;d<6;d++)day()}}for(let d=0;d<27;d++){for(const k of['berry','fruit','meat'])G.food[k]=90;day();G.naming=0}Drops.list=[];run(20);calm();window.K=P(P(G.self).kids[0]);return{day:G.day,mate:P(G.self).mate,kids:P(G.self).kids.map(k=>[P(k).name,Family.age(P(k))|0,P(k).adapt])}});
await p.rec('h1',1.6,(i)=>{UI.cards=[];if(i===2)UI.menu('Family')});
const n=p.locator('#menu *:visible',{hasText:new RegExp('^'+await p.evaluate(()=>K.name)+'$')});await n.last().click();await p.waitForTimeout(200);
await p.rec('h2',1.4);
const c=p.locator('#menu button:visible',{hasText:/carry on|sure/i});for(let i=0;i<2&&await c.count();i++){console.log(await c.first().innerText());await c.first().click();await p.waitForTimeout(250)}
await p.ev(()=>{const n=P(G.self).name;return{self:n,gen:G.gen}});
await p.rec('h3',2.8,(i)=>{if(i>40)UI.cards=[];keys.d=i>30&&i<60?1:0});
},{save:'s72/d028.json'})
