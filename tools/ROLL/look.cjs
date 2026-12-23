const sv=process.argv[2],out=process.argv[3]||'l';require('./lib.cjs').go('m',async p=>{
await p.evaluate(k=>window.DK=k,+(process.argv[4]||0));await p.evaluate(()=>{setT(10);calm();G.tool='seed';const l=G.land;{let b=0,bs=-1;for(let y=12;y<l.H-12;y++)for(let x=16;x<l.W-16;x++){let n=0;for(let c=-3;c<9;c++)for(let a=-10;a<11;a++){const i=l.I(x+a,y+c);if(!l.solid[i]&&!l.water[i]&&!l.busy[i]&&!l.keep[i]&&!l.can[i]&&!l.floor[i])n++}n-=Math.hypot(x-l.home[0],y-l.home[1])*.3;if(n>bs){bs=n;b=[x,y]}}l.home=b}G.me.x=l.home[0]+1;G.me.y=l.home[1]+3;
 const free=[];for(let b=-3;b<7;b++)for(let a=-9;a<10;a++){const i=l.I(l.home[0]+a,l.home[1]+b);l.soil[i]=.8;if(!l.solid[i]&&!l.water[i]&&!l.busy[i]&&!l.keep[i]&&i!==l.homeI)free.push(i)}
 const at=(a,b)=>l.I(l.home[0]+a,l.home[1]+b);window.at=at;for(const i of free)if(Math.abs((i/l.W|0)-l.home[1]-3)<4)l.live[i]=0;
 const ks=Object.keys(Mutate.DUDS());ks.filter((k,n)=>n%3==(window.DK||0)).forEach((k,n)=>{(l.ex.duds=l.ex.duds||[]).push({i:at(-9+n*3,7),id:k,day:G.day,sp:1})});
 const ctx=l.ctx(at(0,2));[['small',-6],['new',-3],['new',0],['wild',3],['wild',6]].forEach(([k,x])=>{const i=at(x,3);l.live[i]=0;const s=Mutate.child(SP(1+(G.species.length>3?2:0)),ctx,k);l.plots.set(i,{i,kind:'seed',sp:1,days:2,need:2,ready:true,wet:1,born:-9,mut:{kind:k,rar:s.rar,s}})});l.dirty=true;Game.shot=[l.home[0],l.home[1]+4];Game.cam=null;l.rain=false;run(12)});
await p.shot(out+'_buds');
await p.evaluate(()=>{const p=L().plots.get(at(3,3));Plant.open(p)});
for(const[n,f]of[[1,20],[2,20],[3,16],[4,16],[5,14],[6,30]]){await p.evaluate(f=>run(f),f);await p.shot(out+'_r'+n)}
await p.waitForTimeout(900);await p.evaluate(()=>run(20));await p.shot(out+'_card');
await p.evaluate(()=>{const p=L().plots.get(at(0,3));Plant.open(p);run(90)});await p.waitForTimeout(500);await p.evaluate(()=>{UI.cards=UI.cards.slice(-1);UI.nextCard();run(3)});await p.shot(out+'_card2');
await p.evaluate(()=>{calm();UI.menu('Plants')});await p.waitForTimeout(200);await p.shot(out+'_page');
await p.evaluate(()=>{const S=Mutate.S();Object.keys(Mutate.DUDS()).slice(0,5).forEach(k=>S.duds[k]=1);UI.menu('Plants');const b=[...document.querySelectorAll('.mutabs button')][1];b.onmousedown({stopPropagation(){}})});await p.waitForTimeout(200);await p.shot(out+'_fail');
},{save:sv&&sv!=='-'?sv:null,max:58})
