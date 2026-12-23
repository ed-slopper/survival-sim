const T=process.env.TAG,HALL=process.env.HALL!=='0';module.exports=async X=>{const{p,shot,ev,tap}=X,{at}=await require('./lib2.cjs')(X);const J=async(n,f,a)=>console.log(n,JSON.stringify(await ev(f,a)));
const act=async s=>{const a=await ev(()=>{run(.4);const e=document.querySelector('#tact'),r=e.getBoundingClientRect();return e.classList.contains('on')?[r.x+r.width/2,r.y+r.height/2]:null});if(!a)return false;await tap(...a);await ev(s=>{fast(s);Game.frame(.02)},s);return true};
await J('new',()=>go0());
// a wall with a heap of leaves at its foot: find one, stand there
await J('wall',()=>{const l=G.land,S=Start;S.GRIP.push(()=>9);for(let y=60;y<l.H-9;y++)for(let x=60;x<l.W-60;x++){const i=l.I(x,y);if(l.solid[i]||l.water[i]||!Game.free(l,x,y)||!S.isWall(l,x,y-1))continue;const B=S.beyond(l,x,y,0,-1,1);if(!B||B.rise<=1||B.rise>8)continue;G.me.x=x+.5;G.me.y=y+.7;cam0();const C=S.wayHere(l,x+.5,y-.5);if(C){window.CL=[x+.5,y-.6,l.wall[i]];return[x,y,C.rise]}}return'none'});
if(await ev(()=>!!window.CL)){await J('climb sign',()=>{run(.3);return Touch.act&&Touch.act.T.t});await shot(T+'d.png');const c=await ev(()=>CL);await at(c[0],c[1],3);await J('up?',()=>[Start.climbing(),+G.me.x.toFixed(1),+G.me.y.toFixed(1),CL,G.land.wall[G.land.I(G.me.x,G.me.y)]])}
// the cave, with a white cutting
await J('cave',()=>{const l=G.land,m=Cave.mouthV(l);window.PALE=Pale.lighter(Pale.lighter(1,.5),.45);G.inv.trims=[PALE,PALE,PALE];G.tool='trim';UI.sig='';UI.bar();G.me.x=l.mouth[0]+.5;G.me.y=l.mouth[1]+1.2;G.me.vy=0;cam0();return[m,!!Cave.lit()]});
await at(...await ev(()=>[G.land.mouth[0]+.5,G.land.mouth[1]-.6]),3);await J('in',()=>[!!G.deep,G.deep&&G.deep.cave,+G.me.x.toFixed(1),+G.me.y.toFixed(1)]);
await ev(()=>{const s=G.deep;G.me.x=s.E[0];G.me.y=s.E[1]+1.2;cam0();run(.3)});await shot(T+'e.png');
const e=await ev(()=>{const s=G.deep;for(let r=1;r<2;r+=.2)for(let a=0;a<12;a++){const x=G.me.x+Math.cos(a*.52)*r,y=G.me.y+Math.sin(a*.52)*r;if(Cave.stand(s,x,y)&&Math.hypot(x-s.E[0],y-s.E[1])>.8&&s.at(x,y)<-.4)return[x,y]}});await at(...e,1);await J('planted in the dark',()=>[Cave.plants(G.deep).length,G.inv.trims.length]);
// dig a wall with a finger
const w=await ev(()=>{const s=G.deep;let b=null;for(let y=6;y<s.H-6&&!b;y+=.5)for(let x=6;x<s.W-6;x+=.5)if(Cave.stand(s,x,y)&&s.at(x+1.1,y-.15)>.05){G.me.x=x;G.me.y=y;cam0();b=[x+1.3,y-.15];break}return b});for(let k=0;k<9;k++)await at(...w,.45);await J('bites',()=>G.deep.lv.bites.length);
if(!HALL)return;
// the last floor: open the hole, a rope of two nights, and down
await J('rope',()=>{const l=G.land,id=Cave.mouthV(l),n=Cave.levels(l),c=Cave.st(l,id);for(let k=0;k<n;k++){const s=Cave.level(l,id,k);s.lv.x=Cave.full(s)}const s=Cave.level(l,id,n-1);G.deep=s;const f=Cave.foot(s);let q=null;for(let r=1.6;r<5&&!q;r+=.2)for(let a=0;a<14;a++){const x=s.X[0]+Math.cos(a*.45)*r,y=s.X[1]+Math.sin(a*.45)*r;if(Cave.stand(s,x,y)){q=[x,y];break}}G.me.x=q[0];G.me.y=q[1];Cave.put(s,q[0]+.1,q[1],PALE,3);c.pl[c.pl.length-1].ro=2;c.rope=2;GL.land=null;cam0();return[n,q]});await J('sign',()=>{run(.3);return Touch.act&&Touch.act.T.t});await shot(T+'f.png');
await at(...await ev(()=>[G.deep.X[0],G.deep.X[1]+.1]),2);await shot(T+'g.png');await ev(()=>fast(22));await J('down',()=>[!!Cave.scene,G.deep&&G.deep.kind,!!(G.deep&&(G.deep.hall||G.deep.v)),G.deep&&G.deep.v&&G.deep.v.gear]);await ev(()=>run(1));await shot(T+'h.png');
if(await ev(()=>!!G.deep.hall)){const it=await ev(()=>{const q=G.deep.items[0];G.me.x=q.x-1.1;G.me.y=q.y;cam0();run(.3);return[q.x,q.y-.6]});await shot(T+'i.png');await at(...it,1);await J('tools',()=>[G.tools,UI.slots.map(s=>s.k)]);
 await ev(()=>{G.me.x=27;G.me.y=15;cam0();run(.4)});await shot(T+'j.png')}
await J('save',()=>{Game.save();const o=JSON.parse(localStorage.getItem('oneplant.half')||localStorage.getItem('oneplant'));return o.pos});await ev(()=>{window.SV=1});await p.reload();await p.waitForFunction(()=>window.__up&&Game.ready&&!window.SV,null,{timeout:40000});await p.waitForTimeout(1200);await J('back',()=>[G.deep&&G.deep.kind,!!(G.deep&&G.deep.hall),+G.me.x.toFixed(1),+G.me.y.toFixed(1),G.tools&&G.tools.shovel]);
if(await ev(()=>!!(G.deep&&G.deep.hall))){await ev(()=>{Game.manual=true;window.run=(s,dt=.05)=>{for(let i=0;i<s/dt;i++){Input.poll();Game.frame(dt)}};Cave.up(G.deep);run(1);const c=Cave.scene;window.UPOK=!!c&&c.dir<0});await J('rope up',()=>UPOK)}
}
