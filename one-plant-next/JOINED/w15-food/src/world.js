'use strict';
// ---------- lands. Each is its own puzzle of hard places, with its own colours. The living part spreads by itself, tile by tile.
const P5=a=>new Float32Array(a.flatMap(h=>hex(h).map(v=>v/255)));
const LANDS=[
 {name:'The Cutting',w:120,h:90,sky:0,dirt:['#6b4844','#8f6350','#ab7d60','#c49a76','#dab891'],grass:['#2f5a3c','#437a40','#5f9a47','#84b856','#b2d46c'],desc:'Dry red earth, and wind.'},
 {name:'The Salt Quay',w:130,h:90,sky:1,dirt:['#735666','#977378','#b38f89','#c9aa9d','#dcc3b1'],grass:['#22585a','#2f7a6c','#4a9c7c','#74bd8d','#a9dba4'],desc:'A harbour with no sea. The tide went out in one afternoon and stayed out.'},
 {name:'The Dark Orchard',w:130,h:95,sky:2,dirt:['#3f3048','#57415a','#73586a','#907580','#ac9498'],grass:['#2a3f63','#345b74','#437c80','#5f9f8b','#93c69c'],desc:'Ash never settled here. Noon is as dim as dusk.'},
 {name:'Frost Terraces',w:130,h:95,sky:3,dirt:['#54527a','#6d6c92','#8886a8','#a3a1bd','#bdbbd0'],grass:['#2b5a5c','#3b7d70','#5aa082','#86c199','#c0e2b8'],desc:'Garden steps cut into ice, waiting for gardeners.'},
 {name:'The Clock City',w:140,h:100,sky:4,dirt:['#5b4a58','#7c6668','#9a8378','#b7a08a','#d3bf9f'],grass:['#345c36','#4b8042','#6da34d','#97c25f','#cbe07d'],desc:'Every tower clock stopped at the same second.'}];
const COLD=P5(['#5f76a8','#7f9cc6','#a3bedb','#bfd3e6','#d6e4ef']),SALT=P5(['#987c86','#b59a9c','#cbb5ad','#d9c8bb','#e6d9c8']),DARK=P5(['#1c1530','#291f42','#3a2d56','#4f3f6c','#685886']);
class Land{
 constructor(n,seed,hard=0){const L=LANDS[n%LANDS.length];Object.assign(this,{n,seed,L,name:n<LANDS.length?L.name:'Farther land '+(n-LANDS.length+1),hard});
  // which hand laid this land out. Lands made before it keep the layout they had: a seed of two million or more says version 2
  if(seed<1e6&&typeof Lands!=='undefined'&&Lands.on()&&!(typeof G!=='undefined'&&G.at!==undefined&&!G.land))this.seed=seed+=(typeof Start==='undefined'?Lands.ver:3)*1e6;this.ver=Math.max(1,seed/1e6|0);const nu=this.ver>1&&typeof Lands!=='undefined',big=this.ver>2&&typeof Start!=='undefined',W=this.W=big?Start.SIZE[0]:nu&&Lands.w(n)||L.w,H=this.H=big?Start.SIZE[1]:nu&&Lands.h(n)||L.h,N=this.N=W*H;this.pal={dirt:P5(L.dirt),grass:P5(L.grass),cold:COLD,salt:SALT,dark:DARK};if(nu&&L.sky===2)for(const k of['dirt','dark'])this.pal[k]=P5(['#5a4a6c','#77608a','#967a9c','#b697ae','#d8bcc6'].map((c,j)=>k==='dark'?['#2b2850','#3b3868','#504d84','#6c69a2','#908fc4'][j]:c));
  this.need=[0,1,2,3,4].map(()=>new Float32Array(N));this.can=new Uint8Array(N);this.solid=new Uint8Array(N);this.floor=new Uint8Array(N);this.water=new Uint8Array(N);this.wet=new Float32Array(N);this.live=new Uint16Array(N);this.age=new Uint8Array(N);this.root=new Uint8Array(N);this.soil=new Float32Array(N);this.green=new Float32Array(N);this.till=new Uint8Array(N);this.busy=new Uint8Array(N);this.worn=new Uint8Array(N);this.keep=new Uint8Array(N); // busy: something built or planted here
  this.props=[];this.plots=new Map();this.parts=new Map();this.finds=[];this.faces=[];this.day=0;this.pop=0;this.goal=.5;this.peak=0;this.hist=[];this.beasts=[];this.awake=false;this.opened={};
  if(nu)Lands.gen(this,new Rng(seed));else this.gen(new Rng(seed));this.count()}
 I(x,y){return(y|0)*this.W+(x|0)}
 // the last two tiles all round fall away. Nobody could ever stand there
 rim(i){if(this.v3)return false;const x=i%this.W,y=i/this.W|0;return x<2||x>=this.W-2||y>=this.H-2||y<2&&!(this.ver>1&&this.n%5===1)}
 // a ragged lip, never more than half a tile from where you really stop
 rag(i){const x=i%this.W,y=i/this.W|0,W=this.W,H=this.H,n=(a,s)=>clamp(vnoise(a/2.3+s,this.seed%89)*1.5-.25);if(this.rim(i)){const e=x===1?n(y,1):x===W-2?n(y,9):y===1?n(x,17):y===H-2?n(x,25):0;return 255-e*110|0}const e=x===2?1-n(y,1):x===W-3?1-n(y,9):y===2&&this.rim(this.I(x,1))?1-n(x,17):y===H-3?1-n(x,25):0;return e*110|0}
 in(x,y){return x>=1&&y>=1&&x<this.W-1&&y<this.H-1}
 blob(x,y,cx,cy,r){return clamp(1.55-Math.hypot(x-cx,(y-cy)*1.1)/r+(fbm(x/9+this.seed%97,y/9)-.5))}
 gen(r){const{W,H,n}=this,home=this.home=[W*.36|0,H*.56|0],k=n%5,hard=Math.min(.35,this.hard),place=(dist,a)=>[clamp(home[0]+Math.cos(a)*dist*1.25,14,W-15)|0,clamp(home[1]+Math.sin(a)*dist,13,H-13)|0];
  // zones: [need, x, y, size, strength]. Each land leans on a different trouble
  const Z=this.zones=[];const zone=(nd,dist,a,s,st)=>Z.push([nd,...place(dist,a),s,Math.min(.98,st+hard)]);
  if(k===0){zone(2,34,-2.35,17,.86);zone(1,42,.62,15,.7);zone(3,50,-.55,11,.8)}
  if(k===1){zone(1,24,-.2,24,.84);zone(1,30,2.6,18,.8);zone(2,46,-2,12,.75)}
  if(k===2){zone(3,20,-1.2,26,.86);zone(3,36,.7,24,.92);zone(1,40,2.7,13,.75)}
  if(k===3){zone(2,16,-1.57,28,.88);zone(2,38,.4,24,.95);zone(3,44,2.7,14,.8)}
  if(k===4){zone(1,34,-2.5,17,.85);zone(2,36,-.8,17,.9);zone(3,40,.8,18,.9);zone(4,34,2.4,16,.9)}
  const canX=k===1||k===3?0:W*(k===4?.64:.63),sd=this.seed%50;this.canX=canX;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=this.I(x,y),hd=Math.hypot(x-home[0],y-home[1]);this.need[0][i]=clamp(.42+.4*fbm(x/18+sd,y/18)+hard*.3-clamp(1-hd/16)*.18+(k===2?-.12:0));this.need[4][i]=clamp(.2+.52*fbm(x/14+40+sd,y/14)-clamp(1-hd/14)*.25);for(const[nd,cx,cy,s,st]of Z)this.need[nd][i]=Math.max(this.need[nd][i],st*this.blob(x,y,cx,cy,s));if(hd<15)this.need[2][i]*=clamp((hd-9)/6)*.4+.55;
   if(canX){const c=canX+7*Math.sin(y/14+sd)+2.5*Math.sin(y/5);if(Math.abs(x-c)<5.2+1.6*Math.sin(y/9))this.can[i]=1}if(x<2||y<2||x>=W-2||y>=H-2)this.solid[i]=1}
  const clear=(x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++){const i=this.I(x+a,y+b);if(this.solid[i]||this.can[i]||this.floor[i]||this.water[i]||this.busy[i])return false}return true},block=(x,y,w,h,v=1)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(this.in(x+a,y+b))this.solid[this.I(x+a,y+b)]=v};
  this.block=block;const put=(t,x,y,o={})=>{const p={t,x,y,v:o.v||0,...o};this.props.push(p);if(o.b)block(Math.floor(x-o.b[0]/2+.5),Math.floor(y-o.b[1]+.01)+0,o.b[0],o.b[1]);return p};this.put=put;
  // the pond
  const[hx,hy]=home;const pond=(cx,cy,s)=>{for(let y=-6;y<7;y++)for(let x=-8;x<9;x++){const X=cx+x,Y=cy+y;if(this.in(X,Y)&&Math.hypot(x/1.5,y)+fbm(X/3,Y/3)*1.6<s+.8){const i=this.I(X,Y);if(!this.can[i])this.water[i]=1}}};pond(hx-12,hy+7,3.2);this.pond=[hx-12,hy+7];
  if(k===1)pond(hx+30,hy-16,3.6);if(k!==0)pond(hx+22,hy+16,2.8);
  // home: church in the first land, a smaller ruin elsewhere. The pod sits just south
  this.church=[hx-1,hy-5];const cx=hx-1,cy=hy-5;if(k===0){this.churchBox=[cx-6,cy-4,13,10];for(let y=cy;y<cy+6;y++)for(let x=cx-5;x<cx+6;x++)this.floor[this.I(x,y)]=1;put('church',cx+.5,cy+.02,{});block(cx-6,cy-2,13,2);for(let y=0;y<6;y++)for(const s of[-6,6]){if(s===6&&(y===2||y===3))continue;put('wside',cx+s+.5,cy+y+1,{v:y+(s>0?4:0)});this.solid[this.I(cx+s,cy+y)]=1}for(const a of[-5,-4,-3,3,4,5])if(hash2(a,seedOf(this))>.12){put('wfront',cx+a+.5,cy+7,{v:(a+8)*3});this.solid[this.I(cx+a,cy+6)]=1}}
  else{for(let y=cy;y<cy+4;y++)for(let x=cx-3;x<cx+4;x++)this.floor[this.I(x,y)]=1;for(const[a,b,v]of[[-4,0,0],[4,0,1],[-4,4,2],[4,4,0]])put('column',cx+a+.5,cy+b+1,{v,b:[1,1]});put('window',cx+.5,cy,{v:k,b:[3,1]})}
  this.plantAt=[hx-1,hy-3];this.pod=[hx+5.5,hy+6];block(hx+3,hy+4,5,2);this.fire=[hx-2.5,hy+6];put('crate',hx+9.5,hy+6,{b:[1,1]});put('crate',hx+10.5,hy+6.6,{b:[1,1]});
  this.stairs=[hx+15,hy-7];put('window',this.stairs[0]+.5,this.stairs[1],{v:3,b:[3,1],stairs:1});
  const free=(x,y,m=1)=>clear(x-m,y-m,m*2+1,m*2+1)&&Math.hypot(x-hx,y-hy)>9;
  // other ruins, scattered: buried windows, columns, lamps, dead trees, rocks
  const scatter=(c,fn,m=1)=>{for(let i=0,t=0;i<c&&t<c*30;t++){const x=5+r.int(W-10),y=6+r.int(H-11);if(free(x,y,m)){fn(x,y);i++}}};
  this.rooms=[];const ruin=(x,y,w,h,name)=>{if(!clear(x-1,y-2,w+2,h+3))return false;for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(r.chance(.85))this.floor[this.I(x+a,y+b)]=1;for(let a=0;a<w;a++)if(r.chance(.74)&&a!==(w>>1)){put('wfront',x+a+.5,y+1,{v:r.int(30)});this.solid[this.I(x+a,y)]=1}for(let b=1;b<h;b++)for(const s of[0,w-1])if(r.chance(.7)){put('wside',x+s+.5,y+b+1,{v:r.int(20)});this.solid[this.I(x+s,y+b)]=1}for(let a=0;a<w;a++)if(r.chance(.35)&&Math.abs(a-(w>>1))>1){put('wfront',x+a+.5,y+h,{v:r.int(3)*3});this.solid[this.I(x+a,y+h-1)]=1}this.rooms.push({x,y,w,h,name});return true};
  this.relics=[];for(const z of Z){let ok=false;for(let t=0;t<14&&!ok;t++){const x=z[1]-4+r.int(3)-1,y=z[2]-3+r.int(3)-1;ok=ruin(x,y,8,6,NEEDS[z[0]]);if(ok)this.relics.push({x:x+3.5,y:y+3.2,need:z[0],got:false})}if(!ok)this.relics.push({x:z[1]+.5,y:z[2]+.5,need:z[0],got:false})}
  for(let t=0,c=0;t<60&&c<4;t++){const w=6+r.int(4),h=5+r.int(3),x=6+r.int(W-20),y=8+r.int(H-20);if(Math.hypot(x-hx,y-hy)>16&&ruin(x,y,w,h,'a buried street'))c++}
  scatter(k===2?46:20,(x,y)=>put('deadtree',x+.5,y+1,{v:r.int(5),b:[1,1],tree:1}),1);scatter(9,(x,y)=>put('window',x+.5,y+1,{v:r.int(6),b:[3,1]}),2);scatter(9,(x,y)=>put('column',x+.5,y+1,{v:r.int(3),b:[1,1]}));scatter(k===4?16:7,(x,y)=>put('lamp',x+.5,y+1,{b:[1,1]}));scatter(44,(x,y)=>put('rock',x+.5,y+1,{v:r.int(8),b:[1,1],rock:1}),0);scatter(60,(x,y)=>put('pebbles',x+.5,y+.8,{v:r.int(5)}),0);
  // the listeners: stone heads that ask for things
  for(let i=0,t=0;i<3&&t<200;t++){const p=place(i?r.range(18,38):r.range(11,15),r.range(0,TAU));if(free(p[0],p[1],1)){const f={x:p[0]+.5,y:p[1]+1,id:i};this.faces.push(f);put('face',f.x,f.y,{b:[1,1],face:f});i++}}
  this.gate=canX?[Math.min(W-9,canX+17|0),H*.45|0]:[W-10,H*.45|0];for(let b=-3;b<3;b++)for(let a=-3;a<4;a++){const i=this.I(this.gate[0]+a,this.gate[1]+b);this.solid[i]=0;this.can[i]=0;this.floor[i]=1}this.props=this.props.filter(p=>Math.hypot(p.x-this.gate[0],p.y-this.gate[1])>4.5);put('column',this.gate[0]-1.5,this.gate[1]+.5,{v:0,b:[1,1]});put('column',this.gate[0]+2.5,this.gate[1]+.5,{v:0,b:[1,1]});
  {const kp=(x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(this.in(x+a,y+b))this.keep[this.I(x+a,y+b)]=1};kp(this.pod[0]-1.5,this.pod[1],3,2);kp(this.fire[0]-1,this.fire[1]-1,2,2);kp(this.stairs[0]-.5,this.stairs[1]+1,2,1);for(const f of this.faces)kp(f.x-.5,f.y,1,1);this.busy[this.I(this.fire[0],this.fire[1]-.3)]=1}for(let i=0;i<16;i++)this.hideFind(r);this.start()}
 start(){const i=this.I(...this.plantAt);this.live[i]=1;this.age[i]=30;this.root[i]=255;this.soil[i]=.6;this.homeI=i}
 hideFind(r=R){for(let t=0;t<40;t++){const x=4+r.int(this.W-8),y=5+r.int(this.H-9),i=this.I(x,y);if(!this.solid[i]&&!this.can[i]&&!this.water[i]&&!this.busy[i]&&!this.finds.some(f=>f.x===x&&f.y===y)){this.finds.push({x,y});return}}}
 ctx(i){const x=i%this.W;let edge=false;for(let a=-4;a<5;a++)if(this.can[clamp(i+a,0,this.N-1)])edge=true;const n=this.need.map((a,k)=>this.eff(k,i));const h=[1,2,3].reduce((m,k)=>Math.max(m,n[k]),0);return{need:n,edge,cold:n[2],dark:n[3],wet:this.wet[i],hard:Math.max(h,edge?.6:0,n[0]>.68?.45:0),x,y:i/this.W|0}}
 eff(k,i){let v=this.need[k][i];if(k===0)v-=this.wet[i]*.5+this.soil[i]*.35+this.green[i]*.1;if(k===4)v-=this.soil[i]*.4;if(k===2)v-=this.green[i]*.08;return clamp(v)}
 miss(i,s){if(this._mp){const m=Start.missFast(this,i,s);if(m>=0)return m}const c={cold:this.need[2][i],dark:this.need[3][i]};let m=0;for(let k=0;k<5;k++){const v=this.eff(k,i)-(k===0?.5:k===4?.5:.16)-speciesPower(s,k,c);if(v>0)m+=v}return m}
 // one breath of the land: plants age, spread, and give up where the ground beats them
 step(boost){for(const _ of this.baseG(boost));}
 *baseG(boost=1){this._mp=this.v3?new Map():null;const{W,N}=this,born=[],S=G.species,bee=this.has('bee')?1.55:1;for(let i=0;i<N;i++){if(i%6000===5999)yield;const id=this.live[i];if(!id)continue;const s=S[id-1];if(!s)continue;const m=this.miss(i,s);if(this.age[i]<250)this.age[i]++;if(this.root[i]&&this.root[i]<255)this.root[i]--;if(i!==this.homeI&&!(this.root[i]&&m<.45)&&rnd()<clamp(.003+.55*Math.pow(m,1.4),0,.85)){this.live[i]=0;continue}
   if(this.age[i]<5)continue;const sp=geneSum(s,'spread');let p=.17*bee*boost*(1+sp)*(G.mem||1)*Math.exp(-2.6*m);const ex=G.find&&G.find.sets.spread?1.2:1;p*=ex;while(p>0){if(rnd()<p){const far=rnd()<.06+sp*.22,d=far?3+rnd()*5:1.4,a=rnd()*TAU,x=(i%W)+Math.round(Math.cos(a)*d),y=(i/W|0)+Math.round(Math.sin(a)*d);if(this.in(x,y))born.push(this.I(x,y),id)}p-=1}}
  yield;for(let q=0;q<born.length;q+=2){if(q%3000===2998)yield;const i=born[q],id=born[q+1];if(this.canGrow(i,S[id-1])&&(!this.live[i]||(!this.root[i]&&this.miss(i,S[id-1])<this.miss(i,S[this.live[i]-1])-.05&&rnd()<.4))){if(this.miss(i,S[id-1])<.5){this.live[i]=id;this.age[i]=0;this.root[i]=0}}}
  this._mp=null;this.count()}
 canGrow(i,s){return!this.solid[i]&&(!this.water[i]||Flora.floats(s))&&!this.busy[i]&&!this.keep[i]&&(!this.can[i]||geneSum(s,'bridge')>0)}
 count(){const{W,N}=this,S=G.species||[],g=this.green;for(const s of S)s.count=0;let c=0;const raw=this._raw||(this._raw=new Float32Array(N));for(let i=0;i<N;i++){const l=this.live[i];raw[i]=l?clamp(.45+this.age[i]*.09):0;if(l){c++;if(S[l-1])S[l-1].count++}}for(const s of S)s.best=Math.max(s.best,s.count);
  const H=this.H,sm=this._sum||(this._sum=new Float32Array(N)),has=this._has||(this._has=new Uint8Array(H));for(let y=0;y<H;y++){let v=0;const o=y*W;for(let x=0;x<W;x++)if(raw[o+x]){v=1;break}if(v)for(let x=1;x<W-1;x++)sm[o+x]=raw[o+x-1]+2*raw[o+x]+raw[o+x+1];else if(has[y])sm.fill(0,o,o+W);has[y]=v}for(let y=1;y<H-1;y++){const o=y*W;if(!has[y]&&!has[y-1]&&!has[y+1]){g.fill(0,o+1,o+W-1);continue}for(let i=o+1,e=o+W-1;i<e;i++){const v=(.5*(sm[i-W]+sm[i+W])+sm[i]+.2*raw[i])*.2;g[i]=v>1?1:v}}
  if(!this.ok){let k=0;for(let i=0;i<N;i++)if(!this.solid[i]&&!this.can[i]&&!this.water[i])k++;this.ok=k}this.pop=c;this.part=c/this.ok;this.peak=Math.max(this.peak,this.part);this.dirty=true}
 flow(){ // water seeps outward from ponds and channels
  const w=this.wet,W=this.W;for(let i=0;i<this.N;i++)w[i]=this.water[i]?1:0;for(let k=0;k<5;k++)for(let y=1;y<this.H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!this.water[i])w[i]=Math.max(w[i],Math.max(w[i-1],w[i+1],w[i-W],w[i+W])*.72)}}
 has(b){return this.beasts.some(q=>q.kind===b)}
 // the ground knows what stands on it. hug: 1 under a wall, fading to 0 a few steps away. hugK: 1 lived in, 2 old stone, 3 metal
 hugs(){const{N,W,H}=this,vs=(this.vaults||[]).filter(()=>!this.v3),hs=(typeof G!=='undefined'&&G.homes||[]).filter(h=>h.land===this.n&&!this.kind),key=hs.length+'.'+this.props.length+'.'+vs.length+'.'+(this.marks||[]).length+'.'+hs.reduce((a,h)=>a+(h.yard||[]).length,0);if(this.hugKey===key)return;this.hugKey=key;const g=this.hug=new Uint8Array(N),K=this.hugK=new Uint8Array(N);if(this.kind)return;
  const near=(x0,y0,x1,y1,r,k,top=1)=>{for(let y=Math.floor(y0-r);y<=Math.ceil(y1+r);y++)for(let x=Math.floor(x0-r);x<=Math.ceil(x1+r);x++){if(!this.in(x,y))continue;const X=x+.5,Y=y+.5,d=Math.hypot(Math.max(x0-X,0,X-x1),Math.max(y0-Y,0,Y-y1)),v=clamp(1-Math.max(0,d-.15)/r)*255*top,i=this.I(x,y);if(v>g[i])g[i]=v;if(d<r+1&&(!K[i]||v>=g[i]))K[i]=k}};
  for(const h of hs){const E=typeof Homes!=='undefined'&&Homes.EXT&&Homes.EXT[h.kind];if(E)near(h.x-E.a,h.y-E.d+1,h.x+E.b+1,h.y+1,3,1);for(const q of h.yard||[]){const Y=Homes.YARD[q.t];if(Y)near(q.x+.1,q.y+.4,q.x+Y.w-.1,q.y+.95,1.3,1,.62)}}
  const R={church:[6.5,2,3,2],window:[1.5,1,2.2,2],column:[.5,.6,1.5,2],wfront:[.5,.7,1.7,2],wside:[.5,1,1.7,2],face:[.6,.6,1.8,2],lamp:[.15,.3,1,2]};for(const p of this.props){const q=R[p.t];if(q)near(p.x-q[0],p.y-q[1],p.x+q[0],p.y,q[2],q[3])}
  for(const m of this.marks||[])if(m.b)for(const b of m.b)near(b[0]+.1,b[1]+.2,b[0]+b[2]-.1,b[1]+b[3],m.cl?1.2:1.8,2,m.cl?.7:1);for(const v of vs)near(v.x-1,v.y-.6,v.x+2,v.y+.4,2.2,2);if(this.v3){near(this.pod[0]-4,this.pod[1]-2,this.pod[0]+4,this.pod[1],1.6,2,.6);Start.shade(this,g,K)}else if(this.pod)near(this.pod[0]-2.2,this.pod[1]-1.4,this.pod[0]+2.2,this.pod[1],2.4,3)}
 // tiles with something alive within about six steps: weeds by a wall are green there and dead straw anywhere else
 lush(){const{W,H,N}=this,a=this._la||(this._la=new Uint8Array(N)),b=this._lb||(this._lb=new Uint8Array(N)),r=6;if((this.pop||0)<8)return b.fill(0);for(let y=0;y<H;y++){let c=0;const o=y*W;for(let x=-r;x<W;x++){if(x+r<W&&this.green[o+x+r]>.2)c++;if(x-r-1>=0&&this.green[o+x-r-1]>.2)c--;if(x>=0)a[o+x]=c>0?1:0}}for(let x=0;x<W;x++){let c=0;for(let y=-r;y<H;y++){if(y+r<H)c+=a[(y+r)*W+x];if(y-r-1>=0)c-=a[(y-r-1)*W+x];if(y>=0)b[y*W+x]=c>0?1:0}}return b}
 // for the eye only: where things live, the grass runs right up to a wall and under it. Paths stay bare
 lawn(on){const{W,N}=this,a=this._lw||(this._lw=new Float32Array(N));a.set(this.green);for(let k=0;k<3;k++)for(let i=W;i<N-W;i++)if(on[i]&&this.hug[i]>60&&this.hugK[i]===1&&(this.solid[i]||this.busy[i]||this.keep[i])&&this.worn[i]<60){const m=Math.max(a[i-1],a[i+1],a[i-W],a[i+W])*.97;if(m>a[i])a[i]=m}return a}
 // hand the ground to the graphics card
 upload(){const{N}=this;if(this.hugs)this.hugs();const near8=this.hug&&this.lush(),vis=this.hug&&!this.kind?this.lawn(near8):this.green;if(!this.tA){this.tA=new Uint8Array(N*4);this.tB=new Uint8Array(N*4);this.tC=new Uint8Array(N*4);for(let i=0;i<N;i++){this.tB[i*4]=this.need[2][i]*255;this.tB[i*4+1]=this.need[1][i]*255;this.tB[i*4+2]=this.need[3][i]*255;this.tB[i*4+3]=this.can[i]?255:this.deep||this.kind?0:this.rag(i)}GL.data('dB',this.W,this.H,this.tB,true)}
  if(GL.land!==this){GL.land=this;GL.data('dB',this.W,this.H,this.tB,true)}for(let i=0;i<N;i++){const k=i*4,p=this.plots.get(i);this.tA[k]=vis[i]*255;this.tA[k+1]=this.water[i]*255;this.tA[k+2]=this.worn?this.worn[i]:0;this.tA[k+3]=this.hug?this.hug[i]:0;this.tC[k]=this.floor[i]*255;this.tC[k+1]=this.hug&&this.hugK[i]?(this.hugK[i]+(near8[i]?4:0))*30:0;this.tC[k+2]=p?(p.wet?255:130):0;this.tC[k+3]=255}GL.data('dA',this.W,this.H,this.tA,true);GL.data('dC',this.W,this.H,this.tC,false);this.dirty=false}
}
const seedOf=l=>l.seed%100;
