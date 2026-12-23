const O=require('./off.cjs');const r=O.run;r(`Atlas.init();Quiet.join();Game.manual=true;Game.fresh({name:'x'});for(let i=0;i<60;i++)Game.frame(1/30);G.weather=0;0`);
for(const h of[6,8,10,12,15,17,19,20,22])console.log(h,r(`G.hour=${h};(()=>{Quiet.read(G.me.x-20,G.me.y-40,40,50,.1);const e=Quiet.env;return JSON.stringify([e.amb,e.sunC,e.sunK].flat().map(v=>+v.toFixed(2)))})()`));
// the game's own pace: sleep every day, water only the home plant
console.log(r(`(()=>{Start.plant&&Start.plant(G.land.I(...G.land.plantAt));const o=[];for(let d=0;d<30;d++){const l=G.land;l.wet[l.homeI]=1;for(let k=0;k<6;k++)l.step();Game.newDay();Game.busy=false;if(d%3==2)o.push([G.day,l.pop,+(l.part*100).toFixed(1),l.gk.reduce((a,b)=>a+(b?1:0),0)])}return JSON.stringify(o)})()`));
