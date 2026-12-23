module.exports=async({p,shot,log,tap,ev})=>{
await ev(()=>{calm();const l=G.land,m=G.me;G.hour=10;G.inv.trims=[1,1,1];for(const s of G.species.slice(0,3))G.inv.seeds[s.id]=30;G.water=20;G.maxWater=20;
 // an open field with a wall to go round
 let b=[-1e9];for(let y=12;y<l.H-12;y++)for(let x=18;x<l.W-18;x++){let v=0;for(let b=-7;b<8;b++)for(let a=-14;a<15;a++){const i=l.I(x+a,y+b);v-=l.solid[i]+l.water[i]*2+l.can[i]*3+l.busy[i]*3}if(v>b[0])b=[v,x,y]}window.C=b.slice(1);
 l.props=l.props.filter(q=>Math.hypot(q.x-C[0],q.y-C[1])>17);l.plots.clear();
 for(let y=-10;y<11;y++)for(let x=-16;x<17;x++){const i=l.I(C[0]+x,C[1]+y);l.solid[i]=l.water[i]=l.can[i]=l.floor[i]=l.live[i]=l.busy[i]=0;l.soil[i]=.8;if(l.gk){l.gk[i]=x<0?1:0;l.gh[i]=x<0?200:0}}
 for(let y=-3;y<4;y++)l.solid[l.I(C[0]+3,C[1]+y)]=1;for(let y=-3;y<4;y+=1)l.props.push({t:'rock',x:C[0]+3.5,y:C[1]+y+1,v:1});if(l.flora)l.flora.f&&(l.flora.f.g=l.flora.f.g.filter(g=>Math.hypot(g.x-C[0],g.y-C[1])>18));l.finds=[];l.beasts=[];l.pods=[];if(Wild.list)Wild.list.length=0;Herd.land(l).a=[];Herd.land(l).d=[];l._low=null;l.ok=0;l.count();l.dirty=true;G.speed=1;G.known.dewcap=1;G.known.vine=1;Wild.spawn=()=>{};Wild.raid=()=>{};
 G.sword=1;G.toolBy=G.toolBy||{};G.gear={...(G.gear||{}),axe:1,spear:1,bow:1,rod:1};G.wild.arrows=9;G.food.meal=3;G.hp=1;G.inv.honey=3;G.inv.wood=3; });
console.log(await ev(()=>{UI.sig='';UI.bar();return UI.slots.map(s=>s.k+':'+s.t).join(' | ')}));
const list=(process.env.TL||'shovel,can,snips,seed,trim,charm,grow,gseed,hay,axe,blade,rod,spear,bow,meal,honey').split(',');
for(const tool of list)for(const[nm,dx,dy]of[['near',1.1,.4],['beside',-1.6,0],['far',-7,-1],['wall',6,0],['far up',-5,-4]]){
 const q=await ev(([tool,dx,dy])=>{calm();const l=G.land,m=G.me;m.go=null;m.x=C[0]+.5;m.y=C[1]+.5;m.vx=m.vy=m.sw=0;G.inv.hay=9;G.inv.gs={2:9};G.inv.charm=9;G.part='dewcap';G.water=10;G.inv.trims=[1,1,1];G.dry=0;
  const x=C[0]+.5+dx,y=C[1]+.5+dy,i=l.I(x,y);l.plots.delete(i);l.parts.delete(i);l.busy[i]=0;l.live[i]=0;l.wet[i]=0;l.solid[i]=0;if(l.gk){l.gk[i]=tool=='gseed'?1:tool=='snips'?1:0;l.gh[i]=200}l.soil[i]=tool=='shovel'?.05:.8;
  if(!UI.slots.some(s=>s.k==tool))return null;G.tool=tool;UI.sig='';Game.cam=null;run(.1);calm();window.Touch&&Touch.size&&Touch.size();window.T0={i,s:JSON.stringify([l.plots.has(i),l.parts.has(i),l.wet[i]>.5,l.gk&&l.gk[i],l.gh&&l.gh[i],G.inv.hay,Math.round(l.soil[i]*50)])};window.N=0;if(!window.UA){window.UA=1;const u=Game.useAt;Game.useAt=function(o,t,f){N++;window.LU=[o.i,G.me.x,G.me.y,t];return u.apply(this,arguments)}}
  const k=GL.scale;return[(x*TS-Game.cam[0])*k,(y*TS-Game.cam[1])*k,i]},[tool,dx,dy]);if(!q){console.log(tool,'not in the bar');break}
 const el=await ev(([x,y])=>{const e=document.elementFromPoint(x,y);return e&&(e.id||e.className||e.tagName)},q);
 if(process.env.DESK){await p.mouse.move(q[0],q[1]);await ev(()=>run(.05));await p.mouse.down();await ev(()=>run(.05));await p.mouse.up()}else await tap(q[0],q[1]);await ev(()=>{const d=Game.draw;Game.draw=function(){const m=G.me;this.cam=[m.x*TS-GL.w/2,(m.y-.8)*TS-GL.h/2]};window.BU=[];run(9);Game.draw=d;calm()});if(process.env.SHOT&&nm=='far')await shot('b_'+tool+'.png');
 console.log(tool.padEnd(7),nm.padEnd(7),el,await ev(()=>{const l=G.land,i=T0.i,m=G.me,s=JSON.stringify([l.plots.has(i),l.parts.has(i),l.wet[i]>.5,l.gk&&l.gk[i],l.gh&&l.gh[i],G.inv.hay,Math.round(l.soil[i]*50)]);const x=i%l.W+.5,y=(i/l.W|0)+.7;return(s==T0.s?'NOTHING':'done '+s)+' uses '+N+' me off '+Math.hypot(m.x-x,m.y-y).toFixed(1)+' sw '+(m.swT||0).toFixed(1)}))}
}
