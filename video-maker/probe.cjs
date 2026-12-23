const {film}=require('./lib.cjs');film(async p=>{
await p.ev(()=>{const l=G.land;return{day:G.day,home:l.home,pod:l.pod,fire:l.fire,vaults:(l.vaults||[]).map(v=>[v.th,v.cap||0,v.x|0,v.y|0,v.dig||0,v.lay,v.grand,v.ver]),plots:[...l.plots.values()].map(q=>[q.i%l.W,q.i/l.W|0,q.days,q.need,q.ready,q.mut||0]),people:G.people.length,gear:G.gear,known:Object.keys(G.known||{}),wild:G.wild&&Object.keys(G.wild),lands:G.lands.length}});
await p.ev(()=>{for(let k=0;k<STEPS;k++)G.land.step();Game.newDay();G.hour=9;run(5);const l=G.land;return{ready:[...l.plots.values()].filter(q=>q.ready).map(q=>[q.i%l.W,q.i/l.W|0,q.mut||0,q.tint]),wildlist:Wild.list.map(a=>a.k).join()}});
await p.ev(()=>{const s=Family.wakeSleeper(5,G.land);const a=Homes.grow(G.land,'',900,'');return{ho:G.homes.map(h=>[h.kind,h.x,h.y])}});
},{save:process.argv[2]})
