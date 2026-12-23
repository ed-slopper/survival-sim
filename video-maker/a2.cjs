const {film}=require('./lib.cjs');film(async p=>{
await p.ev(()=>{G.hour=8;G.hint=9;UI.help();document.querySelector('#hint').style.display='none';const l=G.land;window.PL=[l.homeI%l.W,l.homeI/l.W|0];G.me.x=l.pod[0]+.5;G.me.y=l.pod[1]+1.6;Game.cam=null;run(3);return{home:PL,pod:l.pod,seeds:G.inv.seeds,finds:l.finds.length}});
await p.ev(()=>{G.me.x=PL[0]+1.5;G.me.y=PL[1]+1.4;G.me.dir=0});
await p.ev(()=>{GL.viewH=240;GL.resize();Game.shot=[PL[0]+1,PL[1]+.6];Game.cam=null;run(3)});await p.rec('a2',3,(i)=>{if(i%7===3)hand(PL[0],PL[1],'seed')});
await p.ev(()=>{window.SP_=[];const l=G.land;for(let y=2;y<4;y++)for(let x=-3;x<5;x++){const i=l.I(PL[0]+x,PL[1]+y);if(!l.solid[i]&&!l.water[i]&&!l.busy[i]&&!l.plots.has(i)&&SP_.length<4&&(x%2===0))SP_.push([PL[0]+x,PL[1]+y])}return{SP_,seeds:G.inv.seeds,w:G.water}});
await p.ev(()=>{Game.shot=[PL[0]+1.4,PL[1]+1.4]});await p.rec('a3',5,(i)=>{const k=i/16|0;if(i%16===3){if(k<3)hand(...SP_[k],'seed');else if(k<6&&k-3<3)hand(...SP_[k-3],'can')}});
})
