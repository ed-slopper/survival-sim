// pages. usage: node c.cjs up
const {open}=require('./lib.cjs'),up=+process.argv[2]||0;(async()=>{
if(!up)await open({up},async p=>{await p.shot('mk'+up)});
await open({up,save:process.argv[3]||'fin91',dpr:1},async p=>{await p.ev(()=>{calm();UI.nextCard();run(3);calm();document.querySelector('#card').className='';UI.cards=[];return[G.day,Object.keys(G.known).length,UI.slots.map(s=>s.k),(G.people||[]).length]});
 await p.waitForTimeout(500);
 const tabs=await p.evaluate(()=>{UI.menu('Bag');return[...document.querySelectorAll('.tabs button')].map(b=>b.textContent)});console.log(tabs);
 for(const t of tabs.slice(1,-1)){await p.ev(t=>{const b=[...document.querySelectorAll('.tabs button')].find(b=>b.textContent===t);b.scrollIntoView()},t);await p.tapOn('.tabs button',tabs.indexOf(t));await p.waitForTimeout(250);await p.shot('t_'+t+up);await p.ev(()=>UI.open)}
 await p.ev(()=>{UI.menu('Controls')});await p.waitForTimeout(200);await p.shot('t_ctl'+up);
 await p.tapOn('.tabs .x');await p.ev(()=>{run(2);return 'open '+UI.open});
})})()
