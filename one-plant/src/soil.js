'use strict';
// ---------- the ground. The dried mud was farmland once and has everything in it except life. Living things put that back, tile by tile.
// land.soil[i] 0..1 is how alive a tile is: under .2 dead crust, then loosened, from .45 crumbly (plants take), from .75 dark living soil.
// Stone (land.floor) never takes a plant. Other parts may call Soil.ok(l,i), Soil.feed(l,x,y,r,k) and Soil.cue(i).
const Soil={LOOSE:.2,CRUMB:.45,RICH:.75,RATE:.5,DRY:.028,THICK:5,HUSK:.12,DRIFT:.8,FAR:9,GUST:.22,REACH:13, // THICK: a dense stand works this many times faster than one plant. HUSK: a seed that dies on dead ground leaves this much behind

 // will the ground at this tile take a plant? Water and chasms have rules of their own and are not judged here
 ok(l,i){return!!l.can[i]||!!l.water[i]||!l.floor[i]&&l.soil[i]>=this.CRUMB},
 stage(l,i){const s=l.soil[i];return l.floor[i]?-1:s<this.LOOSE?0:s<this.CRUMB?1:s<this.RICH?2:3},
 why(l,i){if(l.deep||l.water[i]||l.can[i]||this.ok(l,i))return'';return l.floor[i]?'Nothing takes root in stone':l.soil[i]<this.LOOSE?'This ground is dead. It wakes up around living plants':'Not alive enough yet. Give the plants nearby another day or two'},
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
  if(mk){const o=this.mood(l).moss=[];for(let i=0;i<N;i++)if(moss[i])o.push([i,moss[i]])}l.dirty=true},
 // share of grown plants in the square of ground within r tiles
 far(l,r){const{W,H,N}=l,a=l._d||(l._d=new Float32Array(N)),b=l._e||(l._e=new Float32Array(N)),n=(2*r+1)*(2*r+1);for(let y=0;y<H;y++){let c=0;const o=y*W;for(let x=-r;x<W;x++){if(x+r<W&&l.live[o+x+r]&&l.age[o+x+r]>5)c++;if(x-r-1>=0&&l.live[o+x-r-1]&&l.age[o+x-r-1]>5)c--;if(x>=0)a[o+x]=c}}for(let x=0;x<W;x++){let c=0;for(let y=-r;y<H;y++){if(y+r<H)c+=a[(y+r)*W+x];if(y-r-1>=0)c-=a[(y-r-1)*W+x];if(y>=0)b[y*W+x]=c/n}}return b},
 // wind takes a few seeds well past the edge. On dead ground they only leave a crumb of themselves; where the crust is already loose that can be enough for the next one
 gust(l,boost){const S=G.species,W=l.W,o=[];for(let i=0;i<l.N;i++)if(l.live[i]&&l.age[i]>7)o.push(i);const n=(o.length*this.GUST+Math.sqrt(o.length)*.16)*boost,near=o.length<60;let c=0;for(let k=Math.floor(n)+(rnd()<n%1?1:0);k>0;k--){const i=o[rnd()*o.length|0],id=l.live[i];if(!S[id-1])continue;const a=rnd()*TAU,d=near?1.5+rnd()*4:4+rnd()*(this.REACH-4),x=i%W+Math.round(Math.cos(a)*d),y=(i/W|0)+Math.round(Math.sin(a)*d);if(!l.in(x,y))continue;const j=y*W+x,s=S[id-1];if(l.live[j]||l.plots.has(j)||!l.canGrow(j,s)||l.miss(j,s)>.45)continue;l.live[j]=id;l.age[j]=0;l.root[j]=20;c++}if(c)l.count()},
 // saves from before the ground mattered: what stands is standing in living soil, and what broke through old paving broke it
 adopt(l){const{W,N}=l,o=Float32Array.from(l.soil);for(let i=0;i<N;i++)if(l.live[i]||l.plots.has(i)){const x=i%W,y=i/W|0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(l.in(x+a,y+b)){const j=i+a+b*W,d=Math.hypot(a,b);o[j]=Math.max(o[j],d<.5?Math.min(.95,.6+l.age[i]*.012):d<1.5?.5:d<2.3?.3:.12)}}for(let i=0;i<N;i++)if((!l.floor[i]||l.live[i])&&!l.can[i]&&!l.water[i])l.soil[i]=o[i]},
 init(){for(const l of G.lands){if(!G.soilV)this.adopt(l);for(let i=0;i<l.N;i++)if(l.floor[i]&&(l.live[i]||l.plots.has(i)))l.floor[i]=0;l._moss=null;l.ok=0;l.count();l.dirty=true}G.soilV=1;
  if(!this.tied&&typeof Game!=='undefined'){this.tied=1;const use=Game.useAt;Game.useAt=function(o,tool,first){const l=L(),i=o.i,w=l.water[i],r=use.call(this,o,tool,first);if(tool==='shovel'&&l===G.land&&!l.solid[i]&&!l.can[i]&&G.me.swT===G.time){if(!w&&l.water[i])Soil.feed(l,o.x+.5,o.y+.5,1.7,.2);else if(!l.floor[i]&&!l.water[i]&&l.soil[i]<Soil.LOOSE+.04){l.soil[i]=Soil.LOOSE+.04;l.dirty=true}}return r}}},
 // droppings feed the ground for four mornings. Old wood and fallen fruit do the same, slower
 drop(l,x,y,k){const D=this.mood(l).dung,i=l.I(x,y);if(D.length>39||l.floor[i]||l.water[i]||l.can[i]||l.solid[i]||l.busy[i]||l.keep[i]||D.some(d=>Math.hypot(d.x-x,d.y-y)<1))return;D.push({x:+x.toFixed(2),y:+y.toFixed(2),d:0,k});this.feed(l,x,y,1.2,.08)},
 SIZE:{rabbit:0,hare:0,bird:0,fowl:0,owl:0,frog:0,turtle:0,fox:1,deer:1,runner:2,boar:2,bull:2},
 morning(l){const m=this.mood(l);for(const d of m.dung){d.d++;this.feed(l,d.x,d.y,1.3+.4*d.k,.09+.05*d.k)}m.dung=m.dung.filter(d=>d.d<4);
  const o=[...l.beasts.map(b=>[b.kind,b.x,b.y]),...(typeof Wild!=='undefined'&&Wild.on===l?Wild.list:[]).map(b=>[b.k,b.x,b.y])].filter(b=>this.SIZE[b[0]]!==undefined);for(let k=0;k<8&&o.length;k++){const b=o.splice(rnd()*o.length|0,1)[0];this.drop(l,clamp(b[1]+(rnd()-.5)*3,2,l.W-3),clamp(b[2]+(rnd()-.5)*2,2,l.H-3),this.SIZE[b[0]])}
  for(const p of l.props)if(p.t==='deadtree'&&l.soil[l.I(p.x,p.y-.5)]>.1)this.feed(l,p.x,p.y-.5,1.4,.03)},
 tick(l,dt){if((this.t=(this.t||0)-dt)>0||l!==G.land)return;this.t=.5;for(const d of Drops.list)if(d.k==='fruit'&&d.t>88&&!d.rot){d.rot=1;this.feed(l,d.x,d.y,1.2,.07)}for(const b of l.beasts)if(!b.mv&&this.SIZE[b.kind]!==undefined&&rnd()<.0025)this.drop(l,b.x+(b.flip?-.4:.4),b.y+.05,this.SIZE[b.kind])},
 // the tile under your hand. Bright where a plant will take, dull and closed where it will not
 aims(){return G.tool==='seed'||G.tool==='trim'||G.tool==='charm'||G.tool==='grow'&&!!G.part},
 takes(l,i){return G.tool==='grow'?Parts.can(i,G.part):Plant.canPlot(i)},
 cue(i){const l=L();if(!this.aims()||l.deep||l.live[i]||l.water[i]||l.plots.has(i))return null;return this.takes(l,i)?null:[.74,.66,.66]},
 draw(l,e){if(l.deep)return;for(const d of this.mood(l).dung){if(d.x<e.x0||d.x>e.x1||d.y<e.y0||d.y>e.y1)continue;GL.sprite(Atlas.get('dung'+d.k+(d.d>1?1:0),()=>dungArt(d.k,d.d>1)),d.x*TS,d.y*TS,{sink:0,flat:1,z:d.y*TS-6})}
  const o=Game.over;if(!o||UI.open||Game.paused||Game.demo||!this.aims()||G.tool==='grow'||l.live[o.i]||l.water[o.i]||l.plots.has(o.i)||Game.thing(o))return;if(this.takes(l,o.i)){const r=Game.reach(o.x+.5,o.y+.7);GL.sprite(Atlas.get('takes',takesArt),(o.x+.5)*TS,(o.y+.8)*TS,{sink:0,flat:1,z:o.y*TS,a:r?1:.55})}},
 // ---- what the graphics card needs: r life, g moss in the cracks, b damp
 send(l){const N=l.N,a=l.tS||(l.tS=new Uint8Array(N*4)),m=this.moss(l);for(let i=0;i<N;i++){const k=i*4;a[k]=l.soil[i]*255;a[k+1]=m[i];a[k+2]=(l.rain?1:l.wet[i])*255;a[k+3]=255}GL.data('dS',l.W,l.H,a,true);this.on=l}
};
const dungArt=(k,old)=>mk(9,7,p=>{const m=old?['#3a2a26','#54402f','#6d5640','#86704f','#9c8763']:['#2a1a1c','#432a24','#5c3c2c','#785238','#94694a'];if(!k)for(const[x,y]of[[2.5,4.5],[5,5.2],[4,3],[6.8,3.8]])p.ball(x,y,1.05,.95,m,{});else{p.ball(4.5,4.6,k>1?3.6:2.7,1.7,m,{});p.ball(4.7,3.2,k>1?2.2:1.7,1.3,m,{z:3})}if(old)p.stroke([[5,3],[5.6,1]],.4,.3,M.leaf,{z:8})}),
 takesArt=()=>mk(11,9,p=>{p.ball(5.5,6.4,3.6,1.5,['#1c1016','#2b1a1c','#3a2422','#4b3029','#5f4033'],{});for(const[x,y]of[[1.2,6.6],[9.6,6.2],[8.4,7.6],[2.6,7.7]])p.ball(x,y,.8,.7,['#4a2f28','#65433a','#7d5544','#977055','#b38b68'],{z:2});p.stroke([[5.5,6.6],[5.5,3.6]],.5,.5,M.leaf,{z:5});p.stroke([[5.5,3.8],[2.9,2.2]],.9,.2,M.leaf,{leaf:1,z:7});p.stroke([[5.5,3.8],[8.1,2.2]],.9,.2,M.leaf,{leaf:1,z:7})});
// ---------- the rule, laid over the parts that put plants in the ground
{const P=Land.prototype,start=P.start,step=P.step,grow=P.canGrow,count=P.count,up=P.upload;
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
float life(vec2 w,float h){return texture(dS,w/16./size).r+(fbm(w/16.*1.7)-.5)*.12+(h-.5)*.1;}
// lumps: xy the lump's name, z how far from its rim, w how high on it we are (-.5 top, .5 foot)
vec4 lump(vec2 p,vec2 z,float k){vec2 c=(p+vec2(vn(p/7.+k),vn(p/7.+k+9.))*3.)/z,q=floor(c),f=c-q;float a1=9.,a2=9.;vec2 b=q;float y=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),r=o+vec2(h21(q+o+61.+k),h21(q+o+17.+k))*.9+.05-f;float d=dot(r,r);if(d<a1){a2=a1;a1=d;b=q+o;y=r.y;}else if(d<a2)a2=d;}return vec4(b,sqrt(a2)-sqrt(a1),-y);}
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
 if(g>.34||worn>.5)discard;
 vec4 big=lump(p,vec2(7.,5.4),0.);float hc=h21(big.xy+5.),s=life(big.xy*vec2(7.,5.4)+vec2(3.5,2.7),hc),cz=B.r+wob*.35,sz=B.g+wob*.35;
 if(worn>.27)s=min(s,.58);                                             // trodden edges stay brown
 float damp=smoothstep(.3,.6,S.b+(vn(p/6.)-.5)*.3);
 if(s<.17){ // dead: hairline cracks run on across the smooth places, fainter than the great ones
  if(q<1||cz>.36||sz>.36||vn(t*.45+70.)<.42)discard;vec4 z=lump(p,vec2(15.,11.),33.);if(z.z>.07||h21(floor(p/2.)+4.)<.2)discard;c=pal(dirt,.7);nrm.y=.3;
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
GL.hook.ground.push((gl,e)=>{const l=typeof L==='function'&&L();if(!l||l.deep||Soil.on!==l||!e.data||!e.data.dS)return;if(!P)P=e.prog(e.FSV,FS(e));const u=P.u;gl.useProgram(P.p);gl.bindVertexArray(e.empty);gl.uniform2f(u.res,e.w,e.h);gl.uniform2f(u.cam,...e.cam);gl.uniform2f(u.size,l.W,l.H);gl.uniform1f(u.time,e.time);gl.uniform1i(u.q,e.q===undefined?2:e.q);e.bind(u.dA,e.data.dA,0);e.bind(u.dB,e.data.dB,1);e.bind(u.dC,e.data.dC,2);e.bind(u.dS,e.data.dS,3);gl.uniform3fv(u.dirt,l.pal.dirt);gl.uniform3fv(u.grass,l.pal.grass);gl.drawArrays(gl.TRIANGLES,0,3)})}
