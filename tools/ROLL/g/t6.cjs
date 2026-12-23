const O=require('./off.cjs');const r=O.run;r(`Atlas.init();Quiet.join();Game.manual=true;Game.fresh({name:'x'});for(let i=0;i<30;i++)Game.frame(1/30);0`);
console.log(r(`JSON.stringify((G.land.vaults||[]).map(v=>Object.keys(v).join()+' '+v.th+' '+v.W+'x'+v.H))`));
console.log(r(`Object.keys(typeof Space!=='undefined'?Space:{}).join()+' | '+Object.keys(Haunt).join()+' | '+Object.keys(Game).join()`));
