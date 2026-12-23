module.exports=async({p,shot,log,tap,ev})=>{
await ev(()=>{calm();const l=G.land,m=G.me;G.hour=10;G.inv.trims=[1,1,1];for(const s of G.species.slice(0,3))G.inv.seeds[s.id]=30;G.water=20;G.maxWater=20;
 // an open field with a wall to go round
 let b=[-1e9];for(let y=12;y<l.H-12;y++)for(let x=18;x<l.W-18;x++){let v=0;for(let b=-7;b<8;b++)for(let a=-14;a<15;a++){const i=l.I(x+a,y+b);v-=l.solid[i]+l.water[i]*2+l.can[i]*3+l.busy[i]*3}if(v>b[0])b=[v,x,y]}window.C=b.slice(1);
 l.props=l.props.filter(q=>Math.hypot(q.x-C[0],q.y-C[1])>17);l.plots.clear();
 for(let y=-10;y<11;y++)for(let x=-16;x<17;x++){const i=l.I(C[0]+x,C[1]+y);l.solid[i]=l.water[i]=l.can[i]=l.floor[i]=l.live[i]=l.busy[i]=0;l.soil[i]=.8;if(l.gk){l.gk[i]=x<0?1:0;l.gh[i]=x<0?200:0}}
 for(let y=-3;y<4;y++)l.solid[l.I(C[0]+3,C[1]+y)]=1;for(let y=-3;y<4;y+=1)l.props.push({t:'rock',x:C[0]+3.5,y:C[1]+y+1,v:1});if(l.flora)l.flora.f&&(l.flora.f.g=l.flora.f.g.filter(g=>Math.hypot(g.x-C[0],g.y-C[1])>18));l.finds=[];l.beasts=[];l.pods=[];if(Wild.list)Wild.list.length=0;Herd.land(l).a=[];Herd.land(l).d=[];l._low=null;l.ok=0;l.count();l.dirty=true;G.speed=1;G.known.dewcap=1;G.known.vine=1;Wild.spawn=()=>{};
 G.sword=1;G.toolBy=G.toolBy||{};G.gear={...(G.gear||{}),axe:1,spear:1,bow:1,rod:1};G.wild.arrows=9;G.food.meal=3;G.hp=1;G.inv.honey=3;G.inv.wood=3; });
console.log(await ev(()=>{UI.sig='';UI.bar();return UI.slots.map(s=>s.k+':'+s.t).join(' | ')}));
await ev(()=>{const m=G.me;m.x=C[0]+.5;m.y=C[1]+.5;m.go=null;G.tool='shovel';UI.sig='';run(.1);calm()});
const q=await ev(()=>{const x=C[0]-6.5,y=C[1]+2.5,k=GL.scale;return[(x*TS-Game.cam[0])*k,(y*TS-Game.cam[1])*k]});await tap(q[0],q[1]);
for(let k=0;k<8;k++)console.log(await ev(()=>{run(.4);const m=G.me,l=L();return JSON.stringify([m.x-C[0],m.y-C[1],m.stuck,m.go&&[m.go.x-C[0],m.go.y-C[1],m.go.t,m.go.none,m.go.p.map(q=>[q[0]-C[0],q[1]-C[1]])],[-1,0,1].map(a=>blocked(l,m.x+a,m.y)),l.solid[l.I(m.x-1,m.y)],l.keep[l.I(m.x-1,m.y)],Game.busy,!!UI.open,!!UI.talking])}));await shot('far.png')}