const {film}=require('./lib.cjs');film(async p=>{
await p.ev(()=>{document.querySelector('#hint').style.display='none';GL.viewH=240;GL.resize();G.hour=9;G.land.rain=0;calm();G.me.x=30;G.me.y=37.4;Game.cam=null;run(20);calm();run(2)});
await p.ev(()=>[...G.land.plots.values()].filter(q=>q.ready).map(q=>[q.i%G.land.W,q.i/G.land.W|0]));await p.rec('b',4,(i)=>{UI.cards=[];if(i===10)hand(28,36,'seed')});
},{save:'s72/d020.json'})
