const {film}=require('./lib.cjs');film(async p=>{
await p.ev(()=>{document.querySelector('#hint').style.display='none';GL.viewH=240;GL.resize();const l=G.land;l.rain=0;G.hour=9;G.gear={spear:1,bow:1,rod:1};G.wild.arrows=30;G.tool='bow';UI.sig='';UI.bar();window.at=(x,y)=>{mouse.wx=x;mouse.wy=y;Game.aimMouse=()=>{};Game.over={x:Math.floor(x),y:Math.floor(y),i:l.I(x,y),wx:x,wy:y}};run(20);
 const c=Wild.list.filter(a=>a.k==='runner').map(a=>{let n=0;for(let y=-3;y<4;y++)for(let x=-7;x<5;x++)if(Wild.open(l,a.x+x,a.y+y)&&!l.live[l.I(a.x+x|0,a.y+y|0)])n++;return[n,a]}).sort((a,b)=>b[0]-a[0]);const a=window.AN=c[0][1];G.me.x=a.x-5;G.me.y=a.y+.3;while(!Wild.open(l,G.me.x,G.me.y))G.me.x+=.4;Game.cam=null;run(3);calm();run(1);return[c[0][0],a.hp,a.st]});
await p.rec('g',3.4,(i)=>{UI.cards=[];const a=AN;at(a.x+(a.vx||0)*.35,a.y-.6);const c=i%36;if(c===6&&a.st!=='dead'){mouse.down=true;Wild.use('bow',Game.over,true)}if(c===26)mouse.down=false});
await p.ev(()=>[AN.st,AN.hp]);
},{save:'s72/d028.json'})
