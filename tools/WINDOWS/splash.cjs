module.exports=async({p})=>{const N=process.env.NAME;await p.waitForFunction(()=>Game.ready&&G.me,null,{timeout:30000});
const r=await p.evaluate(()=>{calm();UI.menu(null);G.hour=11;const l=G.land;l.rain=0;const[sx,sy]=l.spring,D=Game.draw;Game.draw=()=>{};Game.aimMouse=()=>{};
const S={live:l.live.slice(),soil:l.soil.slice(),fl:l.floor.slice(),plots:[...l.plots]};const reset=()=>{l.live.set(S.live);l.soil.set(S.soil);l.floor.set(S.fl);l.plots.clear();for(const[k,v]of S.plots)l.plots.set(k,{...v});G.cup=0;G.me.go=null;G.me.sw=0};
const id=G.species[0].id,out=[];const at=(x,y,u=.5)=>({x,y,i:l.I(x,y),wx:x+u,wy:y+.6});
const tap=(o,k=14)=>{Game.over=o;Game.click(true);for(let q=0;q<k;q++){Game.over=o;Game.frame(.05)}};
for(const mode of['seed','trim','hand'])for(const free of[0,1]){out.push(mode+(free?' opened':' as is')+' rows above to below the spring, * spring');for(let y=sy-3;y<=sy+1;y++){let s='';for(let x=sx-2;x<=sx+2;x++){reset();const i=l.I(x,y);if(l.solid[i]){s+=' #';continue}if(free&&!l.water[i]&&!l.live[i]&&!l.plots.has(i)){l.soil[i]=.8;l.floor[i]=0}G.inv.seeds={[id]:9};G.seedSel=id;G.inv.trims=mode==='trim'?[id,id]:[];G.tool=mode;G.me.x=x+.5;G.me.y=y+1.9;const n0=l.plots.size,had=l.live[i]||l.plots.has(i);tap(at(x,y));s+=' '+(l.plots.size>n0?'P':G.cup>0?(l.water[i]?'*':'w'):had?'o':'.')}out.push(s)}}
// the splash: beds on a 5 by 5 square of bare land, each amount of water
if(Water.spread){reset();let X=0,Y=0;for(let y=sy+3;y<l.H-9&&!X;y++)for(let x=sx+8;x<sx+30&&!X;x++){let k=1;for(let b=0;b<5;b++)for(let a=0;a<5;a++){const i=l.I(x+a,y+b);if(l.solid[i]||l.water[i]||l.live[i]||l.plots.has(i)||l.can[i]||l.busy[i])k=0}if(k){X=x;Y=y}}
const bed=()=>{for(let b=0;b<5;b++)for(let a=0;a<5;a++){const i=l.I(X+a,Y+b);l.wet[i]=0;l.plots.set(i,{i,kind:'seed',sp:id,days:0,dry:0,wet:0,need:5,mut:null,ready:false,born:0,opening:0,step:0})}};
for(const c of[70,30,8])for(const u of[.2,.8]){reset();bed();G.tool='hand';G.me.x=X+2.5;G.me.y=Y+3.4;G.cup=c;const W=[];tap(at(X+2,Y+2,u),1);for(let b=0;b<5;b++)for(let a=0;a<5;a++)if(l.plots.get(l.I(X+a,Y+b)).wet)W.push(a+','+b);out.push('hands '+c+' pointer '+u+' wets '+W.length+': '+W.join(' ')+' left '+G.cup)}
// leans to the thirsty one
reset();const i0=l.I(X+2,Y+2);for(const j of[i0,i0-1])l.plots.set(j,{i:j,kind:'seed',sp:id,days:0,dry:0,wet:0,need:5,mut:null,ready:false,born:0,opening:0,step:0});G.cup=30;tap(at(X+2,Y+2,.8),1);out.push('one thirsty neighbour on the left, pointer right: '+[i0,i0-1].map(j=>l.plots.get(j).wet?'wet':'dry').join(' '));
// grown plants count as watered
reset();for(const j of[i0,i0+1,i0+l.W,i0+l.W+1]){l.live[j]=id;l.age[j]=20}G.tool='hand';G.cup=70;tap(at(X+2,Y+2,.8),1);out.push('four grown: still thirsty '+[i0,i0+1,i0+l.W,i0+l.W+1].filter(j=>Tend.thirsty(l,j)).length)}
Game.draw=D;reset();return out.join('\n')});console.log(r.split('\n').map(x=>'|'+x).join('\n'))}
