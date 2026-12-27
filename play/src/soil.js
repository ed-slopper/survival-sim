'use strict';
// ---------- the ground. The dried mud was farmland once and has everything in it except life. Living things put that back, tile by tile.
// land.soil[i] 0..1 is how alive a tile is: under .2 dead crust, then loosened, from .45 crumbly (plants take), from .75 dark living soil.
// Stone (land.floor) never takes a plant. Other parts may call Soil.ok(l,i), Soil.feed(l,x,y,r,k) and Soil.cue(i).
const Soil={life(l,v){if(!l.v3||l.deep)return v;const x=Start.stOf(l);if(x.pc===undefined)x.pc=l.pop<60?1:0;return x.pc?Math.max(v,Math.min(1,1.75*Math.sqrt(v))):v},LOOSE:.2,CRUMB:.45,RICH:.75,RATE:.45,DRY:.028,THICK:5,HUSK:.12,DRIFT:.8,FAR:9,GUST:.19,REACH:13, // THICK: a dense stand works this many times faster than one plant. HUSK: a seed that dies on dead ground leaves this much behind

 // will the ground at this tile take a plant? Water and chasms have rules of their own and are not judged here
 ok(l,i){return!!l.can[i]||!!l.water[i]||!l.floor[i]&&l.soil[i]>=this.CRUMB},
 stage(l,i){const s=l.soil[i];return l.floor[i]?-1:s<this.LOOSE?0:s<this.CRUMB?1:s<this.RICH?2:3},
 why(l,i){if(l.deep||l.water[i]||l.can[i]||this.ok(l,i))return'';return l.floor[i]?'Nothing takes root in stone':l.soil[i]<this.LOOSE?'This ground is dead. It wakes up around living plants':'Not alive enough yet. Give the plants nearby another day or two'},
 WILD:.006,LONE:.15,CROWD:8,
 holds(l,i){if(!l.v3)return 1;const W=l.W;let n=-1;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const j=i+a+b*W;if(j>=0&&j<l.N&&l.live[j])n++}const s=l.soil[i];const p=l.pop||0;return Math.max(this.WILD*(1+Math.min(25,Math.max(0,p-60)/100)),this.LONE/(1+p/4))*(s>=this.RICH?1:s>=this.CRUMB?.5:.2)*(l.wet[i]>.3?1.4:1)*Math.max(.03,1-n/this.CROWD)},
 mood(l){const x=l.ex=l.ex||{};return x.soil=x.soil||{dung:[],moss:[]}},
 moss(l){if(!l._moss){l._moss=new Uint8Array(l.N);for(const[i,v]of this.mood(l).moss)l._moss[i]=v}return l._moss},
 // something rotted, was dropped or was dug in here
 feed(l,x,y,r=1.5,k=.1){if(!(l instanceof Land))return;const R0=Math.ceil(r);for(let b=-R0;b<=R0;b++)for(let a=-R0;a<=R0;a++){const X=Math.floor(x)+a,Y=Math.floor(y)+b;if(!l.in(X,Y))continue;const i=Y*l.W+X,d=Math.hypot(X+.5-x,Y+.5-y);if(d>r+.5||l.floor[i]||l.can[i]||l.water[i])continue;l.soil[i]=Math.min(1,l.soil[i]+k*clamp(1.25-d/(r+.5)))}l.dirty=true},
 // the first plant stands in open earth: whatever was paved here has long since gone
 lay(l){const[x0,y0]=l.plantAt,sd=l.seed%50;for(let b=-5;b<6;b++)for(let a=-6;a<7;a++){const x=x0+a,y=y0+b;if(!l.in(x,y))continue;const i=y*l.W+x,d=Math.hypot(a/1.22,b*1.02)+(fbm(x*.7+sd,y*.7)-.5)*1.5;if(d<3.6)l.floor[i]=0;if(l.floor[i]||l.can[i]||l.water[i])continue;l.soil[i]=Math.max(l.soil[i],clamp(1.04-d*.17,0,.95)*(d<4.6?1:0))}},
 // one breath: roots and fallen leaves improve the ground round everything alive. Faster when damp, faster with mixed company
 work(l,boost=1){const{W,N}=l,S=G.species,f=l._f||(l._f=new Float32Array(N)),v=l._v||(l._v=new Uint8Array(N)),p1=l._p||(l._p=new Uint16Array(N)),p2=l._q||(l._q=new Uint16Array(N)),K=this.K||(this.K=(()=>{const o=[];for(let b=-3;b<4;b++)for(let a=-3;a<4;a++){const d=Math.hypot(a,b);if(d<3.2)o.push([a,b,d<.5?1:Math.max(.06,1.04-d*.31)])}return o})());
  f.fill(0);v.fill(0);p1.fill(0);p2.fill(0);const kin=S.map(s=>[1+(hasGene(s,'rot')?1:0),speciesPower(s,4,{cold:0,dark:0})>.25?1:0]);const moss=this.moss(l);let mk=0;
  for(let i=0;i<N;i++){const id=l.live[i];if(!id||!kin[id-1])continue;const x=i%W,y=i/W|0,g=Math.min(1,.3+l.age[i]*.07)*kin[id-1][0];for(const[a,b,k]of K){const X=x+a,Y=y+b;if(X<1||Y<1||X>=W-1||Y>=l.H-1)continue;const j=Y*W+X;f[j]+=g*k;if(p1[j]!==id&&p2[j]!==id){v[j]++;p2[j]=p1[j];p1[j]=id}if(l.floor[j]&&kin[id-1][1]&&k>.6&&moss[j]<230&&rnd()<.12*boost){moss[j]+=12;mk=1}}}
  // leaves blow a long way from a thick stand. They loosen the crust ahead of it, but never finish the job alone
  const D=this.far(l,this.FAR);
  const q=boost/6*(typeof Game!=='undefined'&&Game.demo?3:1),up=this.RATE*q,dn=this.DRY*q,dr=this.DRIFT*q;
  for(let i=0;i<N;i++){if(l.floor[i]||l.can[i]||l.water[i])continue;const s=l.soil[i],e=f[i];if(e>.05){const top=Math.min(1,.42+e*.42);if(s<top)l.soil[i]=Math.min(top,s+up*(.6+Math.min(this.THICK,e))*(l.wet[i]>.3||l.rain?1.5:1)*(1+.18*Math.min(3,v[i]-1))*(Math.max(l.need[1][i],l.need[2][i])>.42?.65:1))}else if(D[i]<.02&&s>0)l.soil[i]=Math.max(0,s-dn);if(D[i]>.02&&l.soil[i]<.38)l.soil[i]=Math.min(.38,l.soil[i]+dr*Math.min(1,D[i]*5))}
  if(l._pk)for(let i=0;i<N;i++)if(l._pk[i]&&l.soil[i]<this.OLD)l.soil[i]=this.OLD;
  if(mk){const o=this.mood(l).moss=[];for(let i=0;i<N;i++)if(moss[i])o.push([i,moss[i]])}l.dirty=true},
 // share of grown plants in the square of ground within r tiles
 far(l,r){const{W,H,N}=l,a=l._d||(l._d=new Float32Array(N)),b=l._e||(l._e=new Float32Array(N)),n=(2*r+1)*(2*r+1);for(let y=0;y<H;y++){let c=0;const o=y*W;for(let x=-r;x<W;x++){if(x+r<W&&l.live[o+x+r]&&l.age[o+x+r]>5)c++;if(x-r-1>=0&&l.live[o+x-r-1]&&l.age[o+x-r-1]>5)c--;if(x>=0)a[o+x]=c}}for(let x=0;x<W;x++){let c=0;for(let y=-r;y<H;y++){if(y+r<H)c+=a[(y+r)*W+x];if(y-r-1>=0)c-=a[(y-r-1)*W+x];if(y>=0)b[y*W+x]=c/n}}return b},
 // wind takes a few seeds well past the edge. On dead ground they only leave a crumb of themselves; where the crust is already loose that can be enough for the next one
 gust(l,boost){const S=G.species,W=l.W,o=[];for(let i=0;i<l.N;i++)if(l.live[i]&&l.age[i]>7)o.push(i);const n=(o.length*this.GUST+Math.sqrt(o.length)*.16)*boost,near=o.length<60;let c=0;for(let k=Math.floor(n)+(rnd()<n%1?1:0);k>0;k--){const i=o[rnd()*o.length|0],id=l.live[i];if(!S[id-1])continue;const a=rnd()*TAU,d=near?1.5+rnd()*4:4+rnd()*(this.REACH-4),x=i%W+Math.round(Math.cos(a)*d),y=(i/W|0)+Math.round(Math.sin(a)*d);if(!l.in(x,y))continue;const j=y*W+x,s=S[id-1];if(l.live[j]||l.plots.has(j)||!l.canGrow(j,s)||l.miss(j,s)>.45)continue;l.live[j]=id;l.age[j]=0;l.root[j]=20;c++}if(c)l.count()},
 // saves from before the ground mattered: what stands is standing in living soil, and what broke through old paving broke it
 adopt(l){const{W,N}=l,o=Float32Array.from(l.soil);for(let i=0;i<N;i++)if(l.live[i]||l.plots.has(i)){const x=i%W,y=i/W|0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(l.in(x+a,y+b)){const j=i+a+b*W,d=Math.hypot(a,b);o[j]=Math.max(o[j],d<.5?Math.min(.95,.6+l.age[i]*.012):d<1.5?.5:d<2.3?.3:.12)}}for(let i=0;i<N;i++)if((!l.floor[i]||l.live[i])&&!l.can[i]&&!l.water[i])l.soil[i]=o[i]},
 init(){for(const l of G.lands){if(!G.soilV)this.adopt(l);for(let i=0;i<l.N;i++)if(l.floor[i]&&(l.live[i]||l.plots.has(i)))l.floor[i]=0;l._moss=null;l.ok=0;l.count();l.dirty=true}G.soilV=1;for(const l of G.lands){l._pk=null;this.pockets(l);l.count()}
  if(!this.tied&&typeof Game!=='undefined'){this.tied=1;const use=Game.useAt;Game.useAt=function(o,tool,first){const l=L(),i=o.i,w=l.water[i],r=use.call(this,o,tool,first);if(tool==='shovel'&&l===G.land&&!l.solid[i]&&!l.can[i]&&G.me.swT===G.time){if(!w&&l.water[i])Soil.feed(l,o.x+.5,o.y+.5,1.7,.2);else if(!l.floor[i]&&!l.water[i]&&l.soil[i]<Soil.LOOSE+.04){l.soil[i]=Soil.LOOSE+.04;l.dirty=true}}return r}}},
 // droppings feed the ground for four mornings. Old wood and fallen fruit do the same, slower
 drop(l,x,y,k){const D=this.mood(l).dung,i=l.I(x,y);if(D.length>39||l.floor[i]||l.water[i]||l.can[i]||l.solid[i]||l.busy[i]||l.keep[i]||D.some(d=>Math.hypot(d.x-x,d.y-y)<1))return;D.push({x:+x.toFixed(2),y:+y.toFixed(2),d:0,k});this.feed(l,x,y,1.2,.08)},
 SIZE:{rabbit:0,hare:0,bird:0,fowl:0,owl:0,frog:0,turtle:0,fox:1,deer:1,runner:2,boar:2,bull:2},
 morning(l){const m=this.mood(l);for(const d of m.dung){d.d++;this.feed(l,d.x,d.y,1.3+.4*d.k,.09+.05*d.k)}m.dung=m.dung.filter(d=>d.d<4);
  const o=[...l.beasts.map(b=>[b.kind,b.x,b.y]),...(typeof Wild!=='undefined'&&Wild.on===l?Wild.list:[]).map(b=>[b.k,b.x,b.y])].filter(b=>this.SIZE[b[0]]!==undefined);for(let k=0;k<8&&o.length;k++){const b=o.splice(rnd()*o.length|0,1)[0];this.drop(l,clamp(b[1]+(rnd()-.5)*3,2,l.W-3),clamp(b[2]+(rnd()-.5)*2,2,l.H-3),this.SIZE[b[0]])}
  for(const p of l.props)if(p.t==='deadtree'&&l.soil[l.I(p.x,p.y-.5)]>.1)this.feed(l,p.x,p.y-.5,1.4,.03)},
 tick(l,dt){if(!G.land._pk&&!Game.busy)this.pockets(G.land);if((this.t=(this.t||0)-dt)>0||l!==G.land)return;this.t=.5;for(const d of Drops.list)if(d.k==='fruit'&&d.t>88&&!d.rot){d.rot=1;this.feed(l,d.x,d.y,1.2,.07)}for(const b of l.beasts)if(!b.mv&&this.SIZE[b.kind]!==undefined&&rnd()<.0025)this.drop(l,b.x+(b.flip?-.4:.4),b.y+.05,this.SIZE[b.kind])},
 // the tile under your hand. Bright where a plant will take, dull and closed where it will not
 aims(){if(G.cup>0)return false;const t=G.inv.trims.length>0;return G.tool==='seed'?!!G.sprig||t||seedCount()>0:G.tool==='trim'?t:G.tool==='charm'?G.inv.charm>0:G.tool==='grow'&&!!G.part},
 takes(l,i){return G.tool==='grow'?Parts.can(i,G.part):Plant.canPlot(i)},
 cue(i){const l=L();if(!this.aims()||l.deep||l.live[i]||l.water[i]||l.plots.has(i))return null;return this.takes(l,i)?null:[.74,.66,.66]},
 draw(l,e){if(l.deep)return;for(const d of this.mood(l).dung){if(d.x<e.x0||d.x>e.x1||d.y<e.y0||d.y>e.y1)continue;GL.sprite(Atlas.get('dung'+d.k+(d.d>1?1:0),()=>dungArt(d.k,d.d>1)),d.x*TS,d.y*TS,{sink:0,flat:1,z:d.y*TS-6})}
  this.drawPockets(l,e);
  const o=Game.over;if(!o||UI.open||Game.paused||Game.demo||!this.aims()||G.tool==='grow'||l.live[o.i]||l.water[o.i]||l.plots.has(o.i)||Game.thing(o))return;/* faded where nothing can be planted */GL.sprite(Atlas.get('takes',takesArt),(o.x+.5)*TS,(o.y+.8)*TS,{sink:0,flat:1,z:o.y*TS,a:this.takes(l,o.i)?1:.3})},
 // ---- what the graphics card needs: r life, g moss in the cracks, b damp
 send(l){const N=l.N,a=l.tS||(l.tS=new Uint8Array(N*4)),m=this.moss(l);for(let i=0;i<N;i++){const k=i*4;a[k]=l.soil[i]*255;a[k+1]=0;a[k+2]=(l.rain?1:l.wet[i])*255;/* the last number tells the picture which squares take a seed: those always look like soil, and no others do */a[k+3]=!l.floor[i]&&l.soil[i]>=this.CRUMB?180:l._pk&&l._pk[i]?100:255}GL.data('dS',l.W,l.H,a,true);this.on=l}
};
const dungArt=(k,old)=>mk(9,7,p=>{const m=old?['#3a2a26','#54402f','#6d5640','#86704f','#9c8763']:['#2a1a1c','#432a24','#5c3c2c','#785238','#94694a'];if(!k)for(const[x,y]of[[2.5,4.5],[5,5.2],[4,3],[6.8,3.8]])p.ball(x,y,1.05,.95,m,{});else{p.ball(4.5,4.6,k>1?3.6:2.7,1.7,m,{});p.ball(4.7,3.2,k>1?2.2:1.7,1.3,m,{z:3})}if(old)p.stroke([[5,3],[5.6,1]],.4,.3,M.leaf,{z:8})}),
 takesArt=()=>mk(11,9,p=>{p.ball(5.5,6.4,3.6,1.5,['#1c1016','#2b1a1c','#3a2422','#4b3029','#5f4033'],{});for(const[x,y]of[[1.2,6.6],[9.6,6.2],[8.4,7.6],[2.6,7.7]])p.ball(x,y,.8,.7,['#4a2f28','#65433a','#7d5544','#977055','#b38b68'],{z:2});p.stroke([[5.5,6.6],[5.5,3.6]],.5,.5,M.leaf,{z:5});p.stroke([[5.5,3.8],[2.9,2.2]],.9,.2,M.leaf,{leaf:1,z:7});p.stroke([[5.5,3.8],[8.1,2.2]],.9,.2,M.leaf,{leaf:1,z:7})});
// ---------- old earth. A few small patches outlived the mud where something kept the wind and the salt off them: a tub, a raised bed, the hollow under a fallen tree.
// They sit in the hard places, so what is planted there has to change to stay. land.ex.soil.pk = [{x,y,w,h earth, t what shelters it, v, k which hardship, f [need, value] when the place itself was not hard enough}]
const POT={bed:{w:3,h:2},bath:{w:2,h:1},pot:{w:2,h:2,b:[[-2,1,2,1]]},root:{w:3,h:2,b:[[0,-1,3,1]]},wreck:{w:3,h:2,b:[[-1,-1,5,1]]},corner:{w:2,h:2,b:[[-1,-1,4,1],[-1,0,1,2]]}},
 POTS=[['bed','pot','wreck','corner','root','bath'],['wreck','bath','pot','corner','bed'],['root','bed','root','corner','pot','bath'],['bed','pot','corner','root','bath'],['wreck','pot','corner','bath','bed']];
Object.assign(Soil,{OLD:.73,
 pockets(l){const m=this.mood(l);if(!m.pk)m.pk=this.find(l);if(l._pk)return;const N=l.N,P=l._pk=new Uint8Array(N),K=l._pb=new Uint8Array(N);
  for(const p of m.pk){this.cells(l,p,i=>{P[i]=1;l.soil[i]=Math.max(l.soil[i],this.OLD);if(p.f)l.need[p.f[0]][i]=Math.max(l.need[p.f[0]][i],p.f[1])});for(const b of POT[p.t].b||[])for(let y=0;y<b[3];y++)for(let x=0;x<b[2];x++){const i=l.I(p.x+b[0]+x,p.y+b[1]+y);if(!l.live[i]&&!l.plots.has(i)&&!l.busy[i]&&!l.keep[i]){l.solid[i]=1;K[i]=1}}}
  l.tA=null;l.ok=0;l.dirty=true},
 cells(l,p,f){for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)f(l.I(p.x+x,p.y+y))},
 // where the player can walk without a bridge
 walkable(l){const{W,N}=l,s=new Uint8Array(N),q=[l.I(l.pod[0],l.pod[1]+1.3)];s[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(j<W||j>=N-W||s[j]||l.solid[j]||l.water[j]||l.can[j]||l.need[2][j]>.74)continue;s[j]=1;q.push(j)}return s},
 find(l){const{W,H,N}=l,r=new Rng(l.seed*31+l.n*7+5),see=this.walkable(l),[hx,hy]=l.home,out=[],names=POTS[l.n%5];
  const hard=(x,y)=>{const i=l.I(x,y),n=k=>l.need[k][i],o=[],in_=v=>v>.44&&v<.68;if(in_(n(1)))o.push('salt');if(in_(n(2)))o.push('cold');if(in_(n(3)))o.push('dark');let e=false,w=false;for(let b=-3;b<4;b++)for(let a=-3;a<4;a++){const j=i+a+b*W;if(j<0||j>=N)continue;if(l.can[j])e=true;if(l.water[j]&&Math.abs(a)<3&&Math.abs(b)<3)w=true}if(e)o.push('edge');if(w)o.push('wet');if(n(0)>.64)o.push('dry');if(n(4)>.52)o.push('rubble');return o};
  const room=(x,y,t)=>{const q=POT[t],box=[[0,0,q.w,q.h],...(q.b||[])];let x0=9,y0=9,x1=-9,y1=-9;for(const b of box){x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[0]+b[2]);y1=Math.max(y1,b[1]+b[3])}let touch=0;for(let b=y0-1;b<=y1;b++)for(let a=x0-1;a<=x1;a++){const X=x+a,Y=y+b;if(!l.in(X-2,Y-2)||!l.in(X+2,Y+2))return 0;const i=l.I(X,Y);if(l.solid[i]||l.can[i]||l.water[i]||l.floor[i]||l.busy[i]||l.keep[i]||l.live[i]||l.plots.has(i)||l.worn[i]>90)return 0;if(see[i])touch++}return touch>3?2:1};
  let lax=0;const hid=(x,y)=>(l.marks||[]).some(m=>!/^(crack|track|pave|seal|ripple|stain|flow|rail|furrow|fungus|sea|cliff|ramp|wire)/.test(m.t)&&Math.abs(m.x-x-1)<(lax?3:5)&&m.y>y-1&&m.y<y+(lax?4:7));const far=(x,y,d)=>!hid(x,y)&&out.every(p=>Math.hypot(p.x-x,p.y-y)>=d)&&l.finds.every(f=>Math.abs(f.x-x-1)>3||Math.abs(f.y-y)>2)&&l.props.every(p=>p.t==='pebbles'||Math.abs(p.x-x-1)>(lax?3.2:4.6)||p.y<y-2||p.y>y+(lax?4:7))&&(l.spots||[]).every(p=>Math.abs(p.x-x)>3||Math.abs(p.y-y)>3);
  const add=(x,y,k,f,t)=>out.push({x,y,w:POT[t].w,h:POT[t].h,t,v:r.int(4),k,...(f?{f}:null)});let turn=r.int(names.length);
  // two near home, of different kinds. Close to the church the land is mild, so there the shelter itself makes the hardship
  const own={0:[1,.52,'salt'],1:[1,.52,'salt'],2:[3,.52,'dark'],3:[2,.52,'cold'],4:[3,.52,'dark']}[l.n%5],near=[[0,.8,'dry'],own];let a0=null;
  for(const[k,v,name]of near)for(let c=0;c<7000;c++){lax=c>3500?1:0;const a=r.range(0,TAU),d=r.range(8,14),x=Math.round(hx+Math.cos(a)*d),y=Math.round(hy+Math.sin(a)*d),t=names[(turn+c)%names.length];if(!l.in(x,y)||Math.hypot(x-hx,y-hy)>14||a0!==null&&Math.abs(((a-a0+Math.PI*3)%TAU)-Math.PI)<(lax?.5:1.1)||!far(x,y,c<3000?7:4)||room(x,y,t)<2)continue;add(x,y,name,[k,v],t);a0=a;turn+=c+1;break}
  // the rest, one hardship after another, as long as the land has it
  const by={};for(let c=0;c<9000;c++){const x=5+r.int(W-10),y=6+r.int(H-12);if(Math.hypot(x-hx,y-hy)<13)continue;for(const k of hard(x,y))(by[k]=by[k]||[]).push([x,y])}
  let over=0,q=0;const want=14+r.int(4);
  // tight lands (a forest of stumps, a land already grown) get a second, less fussy look
  for(lax=0;lax<2;lax++){const all={},ks=['cold','salt','dark','edge','wet','dry','rubble'].filter(k=>by[k]);for(const k of ks)all[k]=by[k].slice(0,lax?900:400);
   for(let t=0;out.length<want&&t<2600&&ks.length;t++){const k=ks[q%ks.length],s=all[k].pop();if(!s){ks.splice(q%ks.length,1);continue}if(!far(s[0],s[1],lax?6:9))continue;let type,g=0;for(let e=0;e<(lax?names.length:1)&&!g;e++)g=room(s[0],s[1],type=names[(turn+e)%names.length]);if(!g||g===1&&over>2){if(t%9===8)turn++;continue}if(g===1)over++;add(s[0],s[1],k,null,type);turn++;q++}}
  return out},
 drawPockets(l,e){for(const p of this.mood(l).pk||[]){if(p.x>e.x1+2||p.x+p.w<e.x0-2||p.y>e.y1+2||p.y+p.h<e.y0-2)continue;let gone=0;this.cells(l,p,i=>{if(l.busy[i]&&!l.parts.has(i)||l.water[i])gone=1});if(gone)continue;const X=(p.x+p.w/2)*TS,Y=p.y*TS,n=l.n%5,get=(k,f)=>Atlas.get('ok_'+k+p.t+p.v+n,()=>f(p,n)),A=POTART[p.t];
   if(A.ring)GL.sprite(get('r',A.ring),X,Y+p.h*TS+4,{flat:1,sink:0,z:Y-2});if(A.body){const o=A.at;GL.sprite(get('b',A.body),X+o[0],Y+o[1],{solid:1,band:5,sink:2,z:Y+o[1]-3,gy:Y+o[1]-2})}}}
});
const POTART=(()=>{
 const C={clay:['#4e2430','#84402f','#b5603c','#d98a55','#f2bb84'],enam:['#7a6f86','#aba3b0','#d6d0cd','#f0ebdf','#fffdf4'],rust:['#3e2028','#6b3029','#9a4a2c','#c56f38','#e6a05a'],old:['#33232e','#584049','#836660','#ab8b78','#d2b498'],brick:['#4c2632','#743a3a','#9a5244','#bd7354','#dd9e74'],bark:['#241a2a','#3c2c3a','#5a4448','#7e6256','#a98a6c'],soil:['#150c12','#24161a','#352120','#4a2f28','#664434'],straw:['#6d4a32','#9a6d3e','#c6974e','#e4c06c','#f6e2a0'],glass:['#3f5f86','#6590b0','#96c4d8','#c6e6ee','#f4fdff'],snow:['#7d8fb8','#a4b8d8','#cbdcee','#e8f2fa','#ffffff']};
 const paint=[['#27404a','#3b6468','#578a84','#86b09c','#bdd4b4'],['#4a1c2a','#752b30','#a13f38','#c8634c','#e89c74'],['#3c2f38','#66503f','#94754c','#bf9c62','#e4cb92'],['#2f3a5c','#46608a','#6a8cae','#9ab8ca','#d0e2e2'],['#46343c','#6b5552','#94796a','#bba088','#dcc9a8']];
 const rusty=(p,r,x,y,w,h,n)=>{for(let k=0;k<n;k++){let X=x+r.int(w),Y=y+r.int(h);const L=1+r.int(5);for(let q=0;q<L;q++)if(p.has(X,Y+q))p.px(X,Y+q,C.rust,q?1:2,{z:70})}};
 // dead stalks: something grew here to the end
 const stalks=(p,r,x0,x1,y,n)=>{for(let k=0;k<n;k++){const x=r.range(x0,x1),h=r.range(5,11);p.stroke(p.curve(x,y+r.range(0,2),-1.57+r.range(-.3,.3),h,r.range(-.7,.7)),.5,.35,C.straw,{z:60,t:.2});if(r.chance(.5))p.ball(x+r.range(-1,1),y-h+1,1.2,1.4,C.straw,{z:62,t:-.4})}};
 const shard=(p,r,x,y,m)=>{const w=2+r.int(3);p.rect(x,y,w,2,m,{z:20,t:.5});p.rect(x+1,y-1,w-1,1,m,{z:21,t:1.2})};
 const board=(p,x,y,w,h,m,o={})=>{for(let a=0;a<w;a++)for(let b=0;b<h;b++){const ed=b===0?1.1:b===h-1?-1:0,g=hash2((x+a)*3>>2,b*7+x)*.9-.45;p.set(x+a,y+b,o.z||30,0,b?.2:-.5,m,ed+g+(a%11===10?-1.1:0))}};
 // a long low side with bites out of it
 const side=(p,r,x,y,w,h,m,gap,k)=>{let a=0;while(a<w){const L=Math.min(w-a,m===C.brick?6:9+r.int(8));if(!(a>=gap&&a<gap+8)){const d=m===C.brick?(hash2(a,k)>.8?1:0):hash2(a,k)*2|0;board(p,x+a,y+d,L-(m===C.brick?1:0),h-d,m,{z:30+k})}a+=L}};
 const bed={ring:(p,n)=>mk(p.w*16+14,p.h*16+20,(q,r)=>{const W=p.w*16+14,H=p.h*16+20,frost=n===3,m=frost?C.enam:p.v%2?C.brick:C.old,h=m===C.brick?6:7;side(q,r,2,8,W-4,h-1,m,p.v%3===0?20:-99,1);for(const x of[1,W-6])for(let b=12;b<H-6;b++){if(hash2(x,b>>2)>.86)continue;for(let a=0;a<5;a++)q.set(x+a,b,28,a<1?-.5:a>3?.5:0,-.1,m,(a===0?.8:a===4?-1:.2)+(m===C.brick&&b%5===4?-1.4:0))}side(q,r,1,H-9,W-2,h+1,m,p.v%3===1?26:-99,2);for(const x of[2,W-6])for(const y of[2,H-14])q.rect(x,y,4,y>9?13:12,m===C.brick?C.brick:C.old,{z:44,t:.2}),q.rect(x,y,4,1,m,{z:45,t:1.4});
   if(frost){for(const x of[14,30,44])if(x<W-8){q.rect(x,9,2,p.v%2?18:26,C.enam,{z:46,t:.3})}for(const[x,y]of[[18,15],[35,12],[47,20]])if(x<W-9)for(let b=0;b<9;b++)for(let a=0;a<9-b;a++)if((a+b)%4<2)q.px(x+a,y+b,C.glass,(a+b)%8<2?3:1,{z:40})}
   stalks(q,r,10,W-10,16,frost?3:5);if(!frost)rusty(q,r,0,0,1,1,0)},p.v+11)};
 const bath={ring:(p,n)=>mk(50,34,(q,r)=>{const cx=25,cy=18,m=C.enam;for(let y=0;y<34;y++)for(let x=0;x<50;x++){const a=(x+.5-cx)/23,b=(y+.5-cy)/11.5,d=Math.pow(Math.abs(a),2.6)+Math.pow(Math.abs(b),2.4);if(d<=1&&d>.56)q.set(x,y,30,a*.7,b*.8,m,(b<0?.4:.9)-(d<.64?1.7:0));const b2=(y+.5-cy-6)/11.5,d2=Math.pow(Math.abs(a),2.6)+Math.pow(Math.abs(b2),2.4);if(d>1&&d2<=1&&y>cy)q.set(x,y,24,a*.8,.5,m,-.5-(y-cy)*.05)}
   // the taps, and a bite out of the rim
   for(const y of[8,9,10])q.rect(4,y,3,1,C.rust,{z:50,t:.4});q.stroke([[5,10],[5,4],[9,3],[10,6]],1,1,M.brass,{z:60});q.ball(3,6,1.6,1.4,M.brass,{z:62});if(p.v%2)for(let y=22;y<33;y++)for(let x=34;x<41;x++)if(vnoise(x/2,y/3)>.4)q.cut(x,y);rusty(q,r,3,8,44,20,26);stalks(q,r,16,36,15,4)},p.v+21)};
 const pot={at:[-23,35],body:(p,n)=>mk(44,46,(q,r)=>{const m=n===4?C.old:n===3?M.stone:C.clay;
   // on its side, mouth to the right, the lower lip gone and the earth run out of it
   for(let y=6;y<44;y++)for(let x=1;x<40;x++){const u=(x-3)/33,hh=9+Math.sin(Math.min(1,u*1.15+.12)*1.7)*10,b=(y-26)/hh;if(u<0||u>1||Math.abs(b)>1)continue;if(u>.62+vnoise(y/4+p.v,2)*.42&&b>-.35)continue;const band=u>.86&&u<.98;q.set(x,y,18+Math.sqrt(1-b*b)*9+(band?2:0),u<.12?-.6:0,b*.9,m,(band?.5:0)+(vnoise(x/5,y/5+p.v)-.5)*.9)}
   for(let y=14;y<42;y++)for(let x=22;x<44;x++){const a=(x-30)/13,b=(y-29)/11;if(a*a+b*b<.7+vnoise(x/3,y/3)*.5&&!q.has(x,y))q.set(x,y,10,0,-.2,C.soil,vnoise(x/2,y/2)*1.6-.2)}
   q.stroke([[8,14],[14,22],[12,30],[18,37]],.5,.4,m[0],{z:90,flat:1});for(let k=0;k<5;k++)shard(q,r,24+r.int(16),36+r.int(7),m);if(n===3)for(let x=4;x<34;x++)for(let y=0;y<30;y++)if(q.has(x,y)&&!q.has(x,y-1)){for(let k=0;k<3;k++)q.px(x,y+k,C.snow,3,{z:95});break}},p.v+31)};
 const root={at:[0,4],body:(p,n)=>mk(68,60,(q,r)=>{const cx=33,cy=33;
   // the trunk goes away behind, the plate of roots stands up like a wall
   q.stroke([[40,28],[54,16],[66,9]],7,5.5,C.bark,{z:2});for(let k=0;k<4;k++)q.stroke([[44+k*5,24-k*4],[50+k*5,14-k*3]],.8,.4,C.bark,{z:6,t:-.5});
   for(let y=8;y<58;y++)for(let x=6;x<62;x++){const a=(x-cx)/24,b=(y-cy)/22,an=Math.atan2(b,a),d=Math.hypot(a,b);if(d<.82+vnoise(an*3+9,p.v)*.3)q.set(x,y,12+(1-d)*5,a*.35,b*.35,C.soil,vnoise(x/3,y/3)*1.9-.1+(hash2(x,y)>.95?1.4:0))}
   for(let k=0;k<12;k++){const a=k/12*TAU+r.range(-.14,.14),L=r.range(15,27),c=q.curve(cx+Math.cos(a)*3,cy+Math.sin(a)*3,a,L,r.range(-1.5,1.5));q.stroke(c,2.5,.5,C.bark,{z:22,t:.5});if(r.chance(.7)){const e=c[4];q.stroke(q.curve(e[0],e[1],a+r.range(-1,1),r.range(6,12),.6),.9,.3,C.bark,{z:21,t:.3})}}q.ball(cx,cy,6,5.5,C.bark,{z:22});for(let k=0;k<5;k++)q.ball(r.range(16,50),r.range(18,50),r.range(1.6,3),r.range(1.4,2.2),M.stone2,{z:24});if(n===3)for(let x=8;x<60;x++)for(let y=0;y<34;y++)if(q.has(x,y)&&!q.has(x,y-1)){q.px(x,y,C.snow,3,{z:95});q.px(x,y+1,C.snow,2,{z:95});break}},p.v+41)};
 const wreck={at:[0,5],body:(p,n)=>n===1?mk(88,46,(q,r)=>{const m=paint[p.v%2?1:0]; // a rowing boat on its side, ribs showing
    for(let x=3;x<85;x++){const u=(x-3)/82,top=12-Math.sin(u*Math.PI)*-4-Math.pow(Math.abs(u-.5)*2,3)*11,bot=43-Math.pow(Math.abs(u-.5)*2,2.4)*14;for(let y=Math.round(top);y<bot;y++){const v=(y-top)/(bot-top),hole=u>.52&&u<.78&&v>.3&&vnoise(x/5,y/5+p.v)>.42;if(hole){if((x|0)%8<2)q.set(x,y,8,0,0,M.wood,-.6);else q.set(x,y,4,0,0,C.soil,-.6,0,0);continue}q.set(x,y,20,(u-.5)*.5,v*.6-.2,v<.1?M.wood:v>.72?C.rust:m,(y-Math.round(top))%6===5?-1.3:.2+(vnoise(x/6,y/2)-.5)*1.3)}}},p.v+51):
   mk(86,48,(q,r)=>{const m=paint[(p.v+n)%5]; // a small car, down to the sills in the dried mud
    for(let x=2;x<84;x++){const u=x/84,cab=x>22&&x<60?18*Math.min(1,(x-22)/9,(60-x)/8):0,top=24-cab+(u>.9?(u-.9)*40:u<.05?4:0);for(let y=Math.round(top);y<46;y++){const v=y-24,win=cab>5&&y>top+3&&y<22;if(win){const post=Math.abs(x-41)<2;q.set(x,y,18,0,0,post?m:hash2(x>>2,y>>2)>.72?C.glass:'#1b1326',post?.2:-.8,0,post?0:1);continue}q.set(x,y,20+(v>0?3:0),0,v<0?-.5:v<3?-.6:v>14?.5:.05,m,(v===8?-1.5:0)+(v>0&&(x===30||x===52)?-1.5:0)+(vnoise(x/7,y/4+p.v)-.5)*1.2)}}
    for(const x of[17,68])for(let y=34;y<47;y++)for(let a=-9;a<10;a++){const d=Math.hypot(a,y-46);if(d<10)q.set(x+a,y,26,0,0,d<7?C.rust:M.dark,d<7?-.6:-.9)}q.ball(80,30,2.4,2.6,M.cream,{z:30});q.rect(77,35,7,3,M.iron,{z:31,t:-.2});rusty(q,r,2,22,82,22,60);if(n===3)for(let x=3;x<83;x++)for(let y=0;y<30;y++)if(q.has(x,y)&&!q.has(x,y-1)){for(let k=0;k<3;k++)q.px(x,y+k,C.snow,3,{z:95});break}
    // mud banked against it
    for(let x=0;x<86;x++){const h=3+vnoise(x/8,p.v)*7*(1-x/130);for(let y=48-h|0;y<48;y++)q.set(x,y,60,0,-.3,LANDS[n].dirt,(y<49-h?1:0)+vnoise(x/3,y/2)-.4)}},p.v+61)};
 const corner={at:[-8,34],body:(p,n)=>mk(70,74,(q,r)=>{const m=n===0?M.stone:n===4?C.brick:n===2?M.dark:M.stone2,H=x=>30-(x/70)*17-vnoise(x/6,p.v)*10;
   for(let x=2;x<68;x++){const h=Math.max(5,H(x));for(let y=0;y<h;y++){const Y=43-y,row=y/6|0,xx=(x+(row%2)*5)%11;q.set(x,Y,10,0,y>h-2.5?-.7:.05,m,(y%6===0?-1.3:0)+(xx===0?-1.3:0)+(hash2((x+(row%2)*5)/11|0,row+p.v*9)-.5)*1.3+(y>h-2.5?.8:0))}}
   for(let y=36;y<72;y++)for(let x=2;x<14;x++){const top=y<64?1:0;const hh=(1-(y-36)/52)*8;q.set(x,y-hh|0,24+y*.1,x<4?-.5:x>11?.5:0,-.1,m,(x===2?.6:x===13?-1.2:.3)+((y%7)===0?-.5:0)+(hash2(x>>2,y/7|0)-.5));if(y>66)for(let k=0;k<5;k++)q.set(x,y-k,24,0,.3,m,-.4+(k===4?.9:0))}
   for(let k=0;k<6;k++)shard(q,r,44+r.int(20),38+r.int(5),m);for(let k=0;k<5;k++){const x=16+r.int(34);q.stroke(q.curve(x,20+r.int(8),1.4,14+r.int(9),r.range(-.6,.6)),.6,.4,C.straw,{z:40})}},p.v+71)};
 return{bed,bath,pot,root,wreck,corner}})();
// ---------- the rule, laid over the parts that put plants in the ground
{const P=Land.prototype,start=P.start,step=P.step,grow=P.canGrow,count=P.count,up=P.upload;
 const ctx=P.ctx;
 // what a seed meets here: the place as it is. Only soil that has gone dark and rich takes the edge off it. Newly woken ground is poor, and that counts for something
 P.ctx=function(i){const c=ctx.call(this,i),s=this.soil[i],g=Math.max(0,s-Soil.RICH),n=c.need;n[0]=clamp(this.need[0][i]-this.wet[i]*.5-g*1.2);n[4]=clamp(this.need[4][i]-g*1.5);c.hard=Math.max(n[1],n[2],n[3],c.edge?.6:0,n[0]>.68||n[4]>.62?.45:0,this._pk&&this._pk[i]?.6:0);c.poor=s<Soil.RICH;c.old=!!(this._pk&&this._pk[i]);return c};
 P.start=function(){Soil.lay(this);return start.call(this)};
 P.step=function(b=1){Soil.work(this,b);this._wild=1;const r=step.call(this,b);Soil.gust(this,b);this._wild=0;return r};
 P.canGrow=function(i,s){if(Soil.ok(this,i))return grow.call(this,i,s);if(this._wild&&!this.floor[i])Soil.feed(this,i%this.W+.5,(i/this.W|0)+.5,1,Soil.HUSK);return false};
 P.count=function(){if(!this.ok){let k=0;for(let i=0;i<this.N;i++)if(!this.solid[i]&&!this.can[i]&&!this.water[i]&&!this.floor[i])k++;this.ok=k}const r=count.call(this);for(let i=0;i<this.N;i++)if(this.floor[i]&&this.green[i]>.24)this.green[i]=.24;return r};
 P.upload=function(){const r=up.call(this);if(this instanceof Land)Soil.send(this);return r}}
{const can=Plant.canPlot,put=Plant.put,trim=Plant.trim,pc=Parts.can,pp=Parts.place;let last=-9;
 const no=(l,i)=>{const w=Soil.why(l,i);if(!w)return false;Juice.sound('no');if(G.time-last>4||last>G.time){last=G.time;say(w)}return true},open=(l,i)=>!l.solid[i]&&!l.busy[i]&&!l.plots.has(i);
 Plant.canPlot=function(i){return can.call(this,i)&&Soil.ok(L(),i)};
 Plant.put=function(i,k,id){const l=L();if(open(l,i)&&no(l,i))return false;return put.call(this,i,k,id)};
 // what you snip off is not all kept: the rest falls and rots where the plant stands
 Plant.trim=function(i){const l=L(),a=l.age[i],r=trim.call(this,i);if(a>l.age[i])Soil.feed(l,i%l.W+.5,(i/l.W|0)+.5,1.6,.07);return r};
 // machines are plants too. The mould pot and the dewcap can start on bare dirt, since mending it is their work. Helpers walk
 Parts.can=function(i,t){const l=L();return pc.call(this,i,t)&&(t==='rootling'||!l.floor[i]&&(t==='rotter'||t==='dewcap'||t==='vine'||Soil.ok(l,i)))};
 Parts.place=function(i,t,d){const l=L();if(open(l,i)&&!this.can(i,t)&&no(l,i))return false;return pp.call(this,i,t,d)}}
// ---------- the look. Four stages, drawn clod by clod so every edge is a crumb and never a line
{let P=null;const FS=e=>e.HEAD+e.NOISE+`
in vec2 uv;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform vec2 res,cam,size;uniform float time;uniform int q;uniform sampler2D dA,dB,dC,dS;uniform vec3 dirt[5],grass[5];
vec3 pal(vec3 p[5],float l){return p[int(clamp(l,0.,4.))];}
vec2 crumb(vec2 w){return w+(vec2(h21(w+3.),h21(w+29.))-.5)*7.;} // the rim runs from clod to clod, never along a square
float takes(vec2 w){return step(abs(texelFetch(dS,ivec2(clamp(floor(w/16.),vec2(0),size-1.)),0).a-.706),.05);}
float life(vec2 w,float h){vec4 k=texelFetch(dS,ivec2(clamp(floor(crumb(w)/16.),vec2(0),size-1.)),0);float r=texture(dS,w/16./size).r;float v=(k.a<.6?max(r,k.r+.03):r)+(fbm(w/16.*1.7)-.5)*.12+(h-.5)*.1;return abs(k.a-.706)<.05?max(v,.5):min(v,.43);}
// lumps: xy the lump's name, z how far from its rim, w how high on it we are (-.5 top, .5 foot)
vec4 lump(vec2 p,vec2 z,float k){vec2 c=(p+vec2(vn(p/7.+k),vn(p/7.+k+9.))*3.)/z,q=floor(c),f=c-q;float a1=9.,a2=9.;vec2 b=q;float y=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),r=o+vec2(h21(q+o+61.+k),h21(q+o+17.+k))*.9+.05-f;float d=dot(r,r);if(d<a1){a2=a1;a1=d;b=q+o;y=r.y;}else if(d<a2)a2=d;}return vec4(b,sqrt(a2)-sqrt(a1),-y);}
uniform vec3 nest;
void main(){
 vec2 p=floor(vec2(uv.x,1.-uv.y)*res)+cam,t=p/16.,tuv=t/size;
 vec4 A=texture(dA,tuv),B=texture(dB,tuv),S=texture(dS,tuv);vec4 C=texelFetch(dC,ivec2(clamp(floor(t),vec2(0),size-1.)),0);
 float wob=(fbm(t*1.7)-.5)*.7+(vn(p/5.)-.5)*.16;
 if(A.g+wob*.3>.42||B.a+wob*.2>.42||C.b>.2)discard;
 vec3 c;vec3 nrm=vec3(0,0,1);
 if(C.r>.5){ // moss creeps along the seams of old paving and spills over the slabs
  float m=S.g;if(m<.05)discard;vec2 b=t*vec2(1.,1.25);float row=floor(b.y);b.x=b.x*.8+mod(row,2.)*.5;vec2 f=fract(b);float e=min(min(f.x*20.,(1.-f.x)*20.),min(f.y*12.8,(1.-f.y)*12.8));
  float k=m*5.2*(.35+vn(p/4.))+(vn(p/11.+40.)-.5)*3.*m;if(e>k)discard;float h=h21(p);c=pal(grass,.6+vn(p/3.)*2.2+(h>.86?1.:0.)-(e>k-1.?.9:0.))*vec3(1.02,1.,.8);nrm.y=e>k-1.?.35:-.15;
  o0=vec4(c,1);o1=vec4(normalize(nrm).xy*.5+.5,0,0.);return;}
 float g=A.r+wob*.42,worn=A.b+wob*.35;if(worn>.3)g=min(g,.3-(worn-.3)*.3);
 vec4 big=lump(p,vec2(7.,5.4),0.);float ok=takes(crumb(big.xy*vec2(7.,5.4)+vec2(3.5,2.7)));
 if(g>.34||worn>.5&&ok<.5)discard;float hc=h21(big.xy+5.),s=life(big.xy*vec2(7.,5.4)+vec2(3.5,2.7),hc),cz=B.r+wob*.35,sz=B.g+wob*.35;
 if(worn>.27)s=min(s,.58);                                             // trodden edges stay brown
 float damp=smoothstep(.3,.6,S.b+(vn(p/6.)-.5)*.3);
 if(s<.17){ // dead: hairline cracks run on across the smooth places, fainter than the great ones
  if(q<1||cz>.36||sz>.36||vn(t*.45+70.)<.42+.26*nest.z*(1.-smoothstep(27.,31.,length((t-nest.xy)*vec2(1.,1.2))+(fbm(t*.16+3.)-.5)*16.))*smoothstep(5.,8.5,length((t-nest.xy)*vec2(1.,1.2))))discard;vec4 z=lump(p,vec2(15.,11.),33.);if(z.z>.07||h21(floor(p/2.)+4.)<.2)discard;c=pal(dirt,.7);nrm.y=.3;
 }else{
  vec4 sm=lump(p,vec2(3.7,3.),20.);float hk=h21(sm.xy+11.),soft=vn(p/13.+5.);
  if(s<.44){ // loosened: the crust has let go. Broken plates, some already gone to crumbs, dark where nothing lies
   float cover=smoothstep(.13,.36,s);if(h21(big.xy+77.)>cover+.1)discard;
   if(hc<.3+s*1.1){float tn=.5+hk*1.5+(sm.w<-.12?.7:0.);c=pal(dirt,sm.z<.14||hk<.16?0.:tn);nrm.y=sm.w*.8;if(hk<.16)c*=.86;}
   else if(big.z<.13){c=pal(dirt,0.)*.86;nrm.y=.3;}
   else{c=mix(pal(dirt,1.),pal(dirt,2.),.35+hc*.6);if(big.w<-.2&&big.z<.42)c=pal(dirt,3.);else if(big.w>.24)c=pal(dirt,1.);if(hk>.9&&sm.z>.3)c*=.88;nrm.y=clamp(big.w*.9,-.4,.4);}
   if(cz>.42||sz>.42)c=mix(c,cz>.42?vec3(.6,.66,.78):vec3(.78,.7,.66),.35);
  }else{
  float rich=step(.7,s);vec3 warm=mix(pal(dirt,0.),vec3(.33,.2,.14),.6),deep=vec3(.185,.115,.105);
  float tone=.84+hk*.3+(soft-.5)*.34;                               // crumbs, no two alike, in soft patches
  if(sm.z<.16)tone*=.66;else if(sm.w<-.14)tone+=.2;else if(sm.w>.2)tone-=.12;if(hk>.92)tone*=.62;if(hc>.8&&big.w<-.05&&big.z>.12)tone+=.13;
  c=mix(warm*1.16,deep,rich)*tone;nrm.y=clamp(sm.w*.9,-.4,.4);
  // bits of leaf: ochre, rust, olive
  vec2 lc=floor(p/vec2(10.,8.));float lh=h21(lc+131.);vec2 lq=p-lc*vec2(10.,8.)-vec2(1.+floor(h21(lc+2.)*5.),1.+floor(h21(lc+6.)*4.));
  if(lh<.17+.4*smoothstep(.44,.7,s)&&lq.x>=0.&&lq.x<4.&&lq.y>=0.&&lq.y<3.){float fl=step(.5,h21(lc+8.));float yy=fl>.5?lq.y:2.-lq.y;bool leaf=(yy==0.&&lq.x>=1.&&lq.x<=2.)||(yy==1.&&lq.x<=2.)||(yy==2.&&lq.x==0.&&lh<.3)||(yy==0.&&lq.x==3.&&lh>.14);if(leaf){float w=h21(lc+44.);vec3 lf=w<.36?vec3(.72,.5,.22):w<.66?vec3(.6,.29,.17):w<.86?vec3(.45,.45,.21):vec3(.5,.36,.24);c=lf*(yy==0.?1.12:yy==1.&&lq.x==1.?.72:.9)*mix(1.,.82,rich);nrm.y=-.2;}}
  if(rich>.5){
   // white threads, thinner than roots, running from crumb to crumb
   vec2 tw=vec2(0,60.);float n1=vn(p/10.+tw),ms=vn(p/21.+12.);vec2 sl=vec2(vn((p+vec2(1,0))/10.+tw)-n1,vn((p+vec2(0,1))/10.+tw)-n1);float ln=max(length(sl),.012);
   if(ms>.46&&abs(n1-.5)<ln*.5&&h21(floor(p/3.)+5.)>.16)c=mix(c,vec3(.82,.77,.68),.62);
   else if(ms>.6&&abs(n1-.62)<ln*.5&&h21(floor(p/2.)+9.)>.4)c=mix(c,vec3(.8,.75,.66),.42);
   // a worm now and then: comes up, lies there, goes down
   vec2 wc=floor(p/vec2(30.,24.));float wh=h21(wc+211.);if(wh>.62){vec2 wq=p-wc*vec2(30.,24.)-vec2(4.+floor(h21(wc+1.)*14.),6.+floor(h21(wc+2.)*11.));float ph=fract(time*.021+wh*7.),len=9.*smoothstep(0.,.12,ph)*(1.-smoothstep(.62,.76,ph));float y=floor(sin(wq.x*.85+floor(time*1.4)*.55+wh*20.)*1.35+.5);
    if(wq.x>=0.&&wq.x<len){if(wq.y==y){c=(wq.x>=3.&&wq.x<5.?vec3(.66,.43,.37):vec3(.54,.31,.28));nrm.y=-.3;}else if(wq.y==y+1.)c=vec3(.1,.06,.06);}}
  }}
 }
 c*=mix(1.,.8,damp);
 o0=vec4(c,1);o1=vec4(normalize(nrm).xy*.5+.5,0.,0.);
}`;
GL.hook.ground.push((gl,e)=>{const l=typeof L==='function'&&L();if(!l||l.deep||Soil.on!==l||!e.data||!e.data.dS)return;if(!P)P=e.prog(e.FSV,FS(e));const u=P.u;gl.useProgram(P.p);gl.bindVertexArray(e.empty);gl.uniform2f(u.res,e.w,e.h);if(u.nest)gl.uniform3fv(u.nest,GL.nest||[0,0,0]);gl.uniform2f(u.cam,...e.cam);gl.uniform2f(u.size,l.W,l.H);gl.uniform1f(u.time,e.time);gl.uniform1i(u.q,e.q===undefined?2:e.q);e.bind(u.dA,e.data.dA,0);e.bind(u.dB,e.data.dB,1);e.bind(u.dC,e.data.dC,2);e.bind(u.dS,e.data.dS,3);gl.uniform3fv(u.dirt,l.pal.dirt);gl.uniform3fv(u.grass,l.pal.grass);gl.drawArrays(gl.TRIANGLES,0,3)})}
