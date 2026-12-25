const{film,pic}=require('./hands.cjs'),fs=require('fs');(async()=>{
await film(async p=>{await p.ev(()=>{calm();Start.wake();run(120);const l=G.land;goTo(l.wake[0]+(l.side<0?6:-6),l.wake[1]-3);for(let i=0;i<12;i++)run(10);run(2);return{sprig:G.sprig,me:[G.me.x,G.me.y]}});await p.screenshot({path:pic('h1')}).catch(e=>console.log('no picture'));
 await p.ev(()=>{Game.sleep();for(let i=0;i<300;i++)Game.frame(1/30);calm();run(4);return{day:G.day,sprig:G.sprig,pop:G.land.pop,me:[G.me.x-G.land.pod[0],G.me.y-G.land.pod[1]],soft:[...Array(G.land.N).keys()].filter(i=>Start.takes(G.land,i)).length}});await p.screenshot({path:pic('h2')}).catch(e=>console.log('no picture'));
 await p.ev(()=>{for(let k=0;k<9;k++){Game.sleep();for(let i=0;i<200;i++)Game.frame(1/30);calm()}Game.save();return{day:G.day,sprig:G.sprig,pop:G.land.pop,soft:[...Array(G.land.N).keys()].filter(i=>Start.takes(G.land,i)).length}});
 fs.writeFileSync(__dirname+'/held.json',await p.evaluate(()=>JSON.stringify({...localStorage})))},{seed:4});
await film(async p=>{await p.ev(()=>{run(10);const l=G.land;return{loaded:1,day:G.day,sprig:G.sprig,pop:l.pop,v3:l.v3,me:[G.me.x,G.me.y],wake:l.wake}});await p.screenshot({path:pic('h3')}).catch(e=>console.log('no picture'));
 await p.ev(()=>{const l=G.land,a=l.soft[1];hand(a[0],a[1]);run(400);return{sprig:G.sprig,home:[l.homeI%l.W,l.homeI/l.W|0],soft:a}});
 await p.ev(()=>{for(let k=0;k<3;k++){Game.sleep();for(let i=0;i<200;i++)Game.frame(1/30);calm()}run(3);const l=G.land;Game.save();return{day:G.day,pop:l.pop,age:l.age[l.homeI],ripe:Seeds.ripe(l,l.homeI),hint:$('#hint').textContent}});await p.screenshot({path:pic('h4')}).catch(e=>console.log('no picture'));
 fs.writeFileSync(__dirname+'/planted.json',await p.evaluate(()=>JSON.stringify({...localStorage})))},{save:'held.json'});
await film(async p=>{await p.ev(()=>{const l=G.land;return{home:[l.homeI%l.W,l.homeI/l.W|0],pop:l.pop,plantAt:l.plantAt,sprig:G.sprig}})},{save:'planted.json'})})();
