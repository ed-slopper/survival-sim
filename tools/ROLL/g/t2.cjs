const O=require('./off.cjs');const r=O.run;r(`Atlas.init();Quiet.join();Game.manual=true;Game.fresh({name:'x'});for(let i=0;i<60;i++)Game.frame(1/30);0`);
console.log(r(`JSON.stringify([G.species[0].look,Flora.height(G.species[0].look),Flora.wide&&Flora.wide(G.species[0].look),Object.keys(Flora)])`));
r(`Start.plant(G.land.I(...G.land.plantAt));for(let d=0;d<14;d++){for(let k=0;k<6;k++)G.land.step();Game.newDay();G.land.wet.fill(.6);Game.busy=false}0`);
console.log(r(`G.species.map(s=>JSON.stringify([s.id,s.name,s.look,Flora.height(s.look),Flora.tier(s.look),s.count])).join('\\n')`));
console.log(r(`(()=>{const l=G.land,h=l.home;let o='';for(let y=h[1]-14;y<h[1]+10;y++){for(let x=h[0]-24;x<h[0]+24;x++){const i=l.I(x,y);o+=l.water[i]?'~':l.solid[i]?'#':l.live[i]?'p':l.gk[i]?'"':l.soil[i]>.28?':':l.bed[i]?'_':'.'}o+='\\n'}const c={};for(const v of l.wall)c[v]=(c[v]||0)+1;return o+JSON.stringify(c)+JSON.stringify(l.fell.slice(0,4))+l.fell.length})()`));
