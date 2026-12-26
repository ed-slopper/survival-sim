'use strict';
// ---------- lands of the third kind. Natural earth and nothing else: flats, hills, gullies, stones, one ledge to sleep under, one spring.
// You wake with a headache and a plant in your hands. No tools. What was built lies deep. Halfway, the ground sinks a little at l.sink, and that is all: l.sunk=[{x,y,v}] says where and which place lies under it, cave.js does the rest
// l.v3 marks such a land. l.spring=[x,y]; l.low: how high each tile lies, 0 to 1, smaller is lower, made from the seed.
// In the save: G.sprig (1 while the plant is in your hands), G.tip (hint of the first day), G.tools (missing: everything owned),
// land.ex.st={home,out:{key:day},at:{key:[x,y]},g:[gourds lying about],lit}
const Start=(()=>{
const ab=Math.abs,rd=Math.round,fl=Math.floor,mn=Math.min,mx=Math.max;
const LINES=[]; // no words at the start: the blur tells it
const TIP={hold:'Click soft ground to plant it.'};
const st=l=>{const e=l.ex=l.ex||{},x=e.st=e.st||{};x.out=x.out||{};x.at=x.at||{};return x};
const v3=l=>!!(l&&l.v3&&!l.deep&&!l.kind);
const W_=()=>typeof Water!=='undefined'?Water:null;
// what people made is under the ground in such a land and stays there
const hid=l=>v3(l);
// has the ground sunk yet? From here on the place belongs to cave.js
const sunk=l=>v3(l)&&!!(l.sunk&&l.sunk.length);
// ---------- each land its own earth. can: a chasm. z: hard ground. crag: which shapes stand about, how many. dune, stone: how many
const EARTH=[
 {home:[41,57],can:.63,wig:1,gy:.45,z:[[2,48,-1.85,17,.86],[1,46,.62,15,.7],[3,56,-.5,11,.8]],crag:['mesa','shelf'],n:6,dune:5,stone:6,rift:9},
 {home:[48,62],can:0,gy:.6,z:[[1,27,-.2,19,.78],[1,36,2.6,15,.76],[2,46,-2,12,.75]],crag:['shelf'],n:4,dune:26,stone:4,rift:3},
 {home:[46,55],can:.63,wig:0,gy:.5,z:[[3,24,-1.2,24,.86],[3,38,.7,24,.92],[1,42,2.7,13,.75]],crag:['tooth','tooth','mesa'],n:15,dune:3,stone:9,rift:8},
 {home:[52,80],can:0,gate:[104,14],z:[[2,28,-1.57,20,.56],[2,42,.4,16,.58],[3,46,2.7,11,.66]],crag:['shelf','step'],n:13,dune:12,stone:5,rift:4},
 {home:[52,62],can:.64,wig:2,gy:.45,z:[[1,36,-2.5,17,.85],[2,38,-.8,17,.9],[3,42,.8,18,.9],[4,36,2.4,16,.9]],crag:['cliff','mesa','cliff'],n:11,dune:4,stone:9,rift:7}];
// ---------- rock. One hand for all of it, so what stops you always looks the same: a face of layered stone, dark at the foot
const rough=(x,s,k=7)=>(vnoise(x/k+s*7,s)-.5);
const lin=(P,x)=>{if(x<P[0][0]||x>P[P.length-1][0])return 999;for(let i=1;i<P.length;i++)if(x<=P[i][0])return lerp(P[i-1][1],P[i][1],(x-P[i-1][0])/(P[i][0]-P[i-1][0]));return 999};
const SHAPE={
 // [width, height, outline of the top from left to right (y), how deep the flat top is]
 ledge:[252,100,[[3,74],[12,50],[26,36],[52,29],[84,27],[118,16],[150,10],[168,15],[180,33],[204,38],[214,55],[232,62],[248,84]],22],
 mesa:[176,92,[[3,80],[8,58],[13,40],[34,34],[38,20],[70,15],[104,11],[110,24],[142,28],[147,46],[166,51],[172,80]],20],
 den:[190,108,[[3,88],[20,46],[52,15],[96,5],[152,14],[176,36],[180,70],[187,94]],10],
 shelf:[226,62,[[3,50],[7,36],[40,30],[45,20],[92,16],[128,14],[133,25],[180,22],[186,34],[216,37],[222,50]],13],
 step:[250,78,[[3,66],[8,46],[64,40],[70,22],[130,17],[172,13],[178,33],[238,40],[246,66]],14],
 tooth:[74,104,[[3,94],[9,60],[18,52],[22,20],[33,8],[44,12],[48,38],[60,46],[64,70],[71,94]],8],
 cliff:[190,132,[[3,116],[8,70],[24,62],[29,28],[64,18],[104,10],[138,14],[144,50],[176,58],[187,116]],18]};
const outline=(k,v)=>{const[W,H,P,d]=SHAPE[k],B=H-3;return{W,H,B,d,top:x=>x<3||x>W-4?999:lin(P,clamp(x+rough(x,v+13,8)*5,3,P[P.length-1][0]))+rough(x,v+1,9)*6+rough(x,v+2,3)*2,foot:x=>B-(x<18?(18-x)*.7:x>W*.6?(x-W*.6)*.09:0)-(x>W-24?(x-W+24)*.25:0)+rough(x,v+4,6)*4}};
function rock(k,v,D,flip,cave){const o=outline(k,v),{W,H,B}=o,q=new Sculpt(W,H,v+3),F=x=>flip?W-1-x:x,p=(x,y,z,nx,ny,m,t,f)=>q.set(F(x),y,z,flip?-nx:nx,ny,m,t,f),cx=88,
  K=[mix(D[0],'#3a2c3c',.5),mix(D[1],'#5c4a52',.45),mix(D[2],'#8c7468',.4),mix(D[3],'#b89a80',.35),mix(D[4],'#e2c8a0',.3)],sh=['#120c18','#1a1220','#261a28','#35242e','#4a3338'],
  lip=x=>o.top(x)*.35+mn(o.foot(x)-5,(x<30?(30-x)*.8:x>W-34?(x-W+34)*.8:0)+(cave?lin([[0,46],[60,45],[110,43],[140,36],[170,36],[186,48],[252,70]],x)-8:SHAPE[k][2][3][1]+o.d+6))*.65+rough(x,v+5,13)*9+rough(x,v+8,3)*2,
  roof=x=>{if(!cave)return 999;const u=(x-cx)/42;if(u<-1.12||u>1.3)return 999;const f=lin([[-1.12,1],[-.9,.62],[-.62,.34],[-.2,.06],[.1,0],[.45,.2],[.72,.3],[1,.66],[1.3,1]],u);return 50+(B-52)*f+rough(x,v+9,5)*7+rough(x,v+4,2)*2};
 const beds=[];for(let y=6,j=0;y<H+20;j++){beds.push(y);y+=4+hash2(j,v+31)*10}
 for(let x=0;x<W;x++){const t=o.top(x),L=mx(t+3,lip(x)),R0=roof(x),ft=o.foot(x);
  for(let y=mx(0,rd(t));y<ft;y++){const g=hash2(x*3+v,y*5);
   if(y<L){ // the top of it is the same ground, only higher
    const c=vnoise(x/17+v*3,y/6),j=ab(vnoise(x/9+v,y/5)-.5)<.03;p(x,y,40,rough(x,v+1,9)*.4,-.55,D,-.1+(c-.5)*1.3+(y-t<1.3?.9:0)+(L-y<2?.7:0)-(j?1.2:0)+(g>.97?-.8:0));continue}
   if(y>R0){ // the hollow: dry sand on its floor, a back wall that takes a little light
    const d=(y-R0)/(B-R0),f0=B-9-rough(x,v+6,9)*7-rough(x,v+2,3)*2;if(y>f0){p(x,y,2,0,-.5,D,-1.7+(y-f0)*.13+(vnoise(x/5,y/2)-.5)*.7+(g>.93?.6:0));continue}
    p(x,y,1,0,0,sh,-1.1+d*2.2+(vnoise(x/6,y/3)-.5)*1.2,0,1);continue}
   const yy=y+vnoise(x/23,v+2)*14+rough(x,v+7,4)*2,b=beds.findIndex(q=>q>yy),y0=beds[b-1]||0,z=yy-y0,n=(beds[b]||y0+8)-y0,h=hash2(b,v+11),j=vnoise(x/7+b*5,b+v),un=y-L<4,seam=z<1.1&&vnoise(x/6+b*9,v)>.45,bul=vnoise(x/15+v,y/11);
   p(x,y,un?34:26+h*5+bul*12,rough(x,b+3,10)*1.2+(vnoise((x+2)/15+v,y/11)-bul)*-3,z<2?-.4:z>n-2?.4:.02,K,(h-.5)*.8+(bul-.5)*1.1+(z<2.2&&!seam?.4:0)-(seam?1:0)+(j>.68?-.5:j<.28?.3:0)+(un?-1.2+(y-L)*.28:0)-(R0<999&&R0-y<3?.8:0)-(y-L)*.012+(g>.97?.7:0))}
  if(R0<999)for(let j=0;j<2;j++)p(x,rd(R0)-j,44,0,.5,K,-1.1+j*.7)}
 for(let c=0;c<W/50;c++){let X=20+hash2(c,v)*(W-40);if(cave&&ab(X-cx)<48)continue;const y=rd(lip(X)),n=(B-y)*(.4+hash2(v,c)*.5);for(let j=0;j<n;j++){const i=(y+j)*W+F(X|0);if(q.has(F(X|0),y+j)&&q.z[i]>20)q.t[i]-=1.5;if(hash2(j,X|0)<.45)X+=hash2(X|0,j)<.5?1:-1}}
 for(let c=0;c<W/28;c++){const x=6+hash2(c,v+20)*(W-12),r=2+hash2(c,v+21)*3.5;if(cave&&ab(x-cx)<48)continue;q.ball(F(x),mn(H-3,o.foot(x)-r*.4),r+1.6,r*.85+.6,K,{z:60,t:-.15})}
 const du=(a,b,h,s)=>flip?dust(q,W-b,W-a,H-1,h,s,D):dust(q,a,b,H-1,h,s,D);if(cave){du(1,50,8,v+3);du(126,W-1,9,v+6)}else{du(2,W*.45|0,7,v+3);du(W*.38|0,W-2,k==='tooth'?6:9,v+8)}
 for(let x=0;x<W;x++){let y=H-1;while(y>H-22&&!q.has(x,y))y--;for(let j=0;j<2;j++)if(q.has(x,y-j)&&hash2((x>>1)*3+v,j*7)>.45+j*.3)q.m[(y-j)*W+x]=0}return q.bake({line:0})}
// tiles a rock stands on, read off its own outline, so that what is drawn is what stops you. f(dx,dy): tiles from the middle of its foot
const tiles=(k,v,flip,off,f)=>{const o=outline(k,v);for(let a=-9;a<10;a++)for(let b=-8;b<2;b++){let x=o.W/2+a*TS+off;const y=o.H-3+b*TS+8;if(flip)x=o.W-1-x;if(x<5||x>o.W-6)continue;if(y>o.top(x)+7&&y<o.foot(x)+3)f(a,b)}};
// where you sleep: one great block that has tipped over and leans on a smaller stone. Under it a low, dry, crooked corner
function den(v,D,flip){const W=190,H=108,q=new Sculpt(W,H,v+3),G_=H-4,F=x=>flip?W-1-x:x,K=[mix(D[0],'#3a2c3c',.5),mix(D[1],'#5c4a52',.45),mix(D[2],'#8c7468',.4),mix(D[3],'#b89a80',.35),mix(D[4],'#e2c8a0',.3)];
 // a block: its corners going round, and the flat faces it was broken into [middle x, y, tilt x, tilt y, height]
 const block=(P,Q,z0,s,tone,shade)=>{const n=P.length;let x0=1e9,x1=0,y0=1e9,y1=0;for(const[x,y]of P){x0=mn(x0,x);x1=mx(x1,x);y0=mn(y0,y);y1=mx(y1,y)}
  for(let y=y0-2|0;y<=y1+2;y++)for(let x=x0-2|0;x<=x1+2;x++){const X=x+rough(y,s,6)*3+rough(x+y,s+2,3)*1.2,Y=y+rough(x,s+1,7)*4+rough(x-y,s+4,3)*1.2;let e=1e9,ex=0,ey=0,in_=false;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((X-a[0])*dx+(Y-a[1])*dy)/(dx*dx+dy*dy)),vx=X-a[0]-dx*u,vy=Y-a[1]-dy*u,d=Math.hypot(vx,vy);if((a[1]>Y)!==(b[1]>Y)&&X<dx*(Y-a[1])/dy+a[0])in_=!in_;if(d<e){e=d;ex=vx/(d+.01);ey=vy/(d+.01)}}if(!in_)continue;
   let h=1e9,nx=0,ny=0,k=0,h2=1e9;Q.forEach((f,i)=>{const t=f[4]-(X-f[0])*f[2]-(Y-f[1])*f[3];if(t<h){h2=h;h=t;nx=f[2];ny=f[3];k=i}else h2=mn(h2,t)});const rim=e*6+3;if(rim<h){nx=lerp(-ex,nx,.35)*.8;ny=lerp(-ey,ny,.35)*.8}
   const g=hash2(x*3+s,y*5),c=vnoise(X/13+s,Y/9),j=ab(vnoise(X/21+s*3,Y/8+X/40)-.5),cr=j<.012&&e>3,ar=h2-h<1.1&&rim>h;q.set(F(x),y,z0+mn(h,rim)*.5,flip?-nx:nx,ny,K,tone+(c-.5)*1.1+(vnoise(X/3,Y/2.4+s)-.5)*.7+(k&1?-.35:.25)+(ar?.9:0)-(cr?1.5:0)+(e<1.6&&ey>.4?.9:0)-(e<3&&ey<-.4?.9:0)+(g>.97?.6:g<.03?-.6:0)+(shade?shade(x,y):0))}};
 // the corner under it: stone at the back that gets a little light from the front. Its floor is left open, so the ground there is the same cracked earth as everywhere
 for(let x=60;x<140;x++){const f=G_-15-rough(x,v+6,9)*7-rough(x,v+2,3)*3;for(let y=62;y<f;y++)q.set(F(x),y,1,0,0,K,-2.5+clamp((y-62)/36)*.9+(vnoise(x/7,y/5+v)-.5)*.9-(f-y<2?.8:0))}
 const w=(hash2(v,3)-.5)*6;
 block([[128,G_],[121,84],[132,62],[158,57],[180,70],[188,94],[180,G_+1]],[[146,66,-.15,-.8,24],[130,88,-.7,.1,20],[156,90,.0,.25,27],[178,88,.75,.1,20]],12,v+21,-.1);
 block([[11,G_],[3,86],[20,44],[52,13],[96,2],[152,12],[177,35],[172,50],[146,58],[112,72+w*.4],[82,93],[70,G_-1],[40,G_+1]],[[96,10,.03,-1,30],[24,66,-.75,-.1,30],[70,52,-.22,.2,39],[122,40,.3,.12,38],[162,34,.85,-.1,26],[52,92,.05,.55,30]],30,v+7,.05,(x,y)=>x>80&&y>30?-clamp((y-(70-(x-80)*.24)+16)/16)*1.3:0);
 for(const[x,r]of[[8,3.4],[52,2.6],[182,3],[116,2.2],[171,4]])q.ball(F(x+hash2(v,x)*4),G_-r*.3,r+1.4,r*.8+.6,K,{z:70,t:-.15});
 for(let x=0;x<W;x++){let y=H-1;while(y>H-22&&!q.has(x,y))y--;for(let j=0;j<2;j++)if(q.has(x,y-j)&&hash2((x>>1)*3+v,j*7)>.45+j*.3)q.m[(y-j)*W+x]=0}return q.bake({line:0})}
// the foot of the stone at the back, a dark line that throws the same soft shade on the ground as everything that stands
const denFoot=()=>{const p=new Sculpt(76,3,1),d=['#1a1018','#241720','#2c1c26','#35242e','#40303a'];for(let x=0;x<76;x++)for(let y=0;y<3;y++)if(y===(hash2(x>>2,5)*3|0)&&hash2(x>>1,y)>.3)p.set(x,y,1,0,0,d,-.5);return p.bake({line:0})};
const A={
 // a ring of stones with old ash in it
 hearth:D=>{const p=new Sculpt(26,14,3);p.ball(13,8,8,3.4,['#1e1720','#2c222b','#40343c','#5c4e54','#7d6f70'],{t:-.3});for(let i=0;i<9;i++){const a=i/9*TAU;p.ball(13+Math.cos(a)*9,8+Math.sin(a)*3.7,2.9,2.4,M.stone2,{z:Math.sin(a)*4+6})}return p.bake()},
 // one crack that runs a long way
 rift:(v,D)=>{const W=230,H=70,p=new Sculpt(W,H,v+1),dk=['#1c1218','#2a1a20','#40282a','#5c3c38','#80584a'],go=(x,y,a,n,w)=>{for(let i=0;i<n;i++){a+=(hash2(i*3+v,n+w*9)-.5)*.75-(a-(v%2?.22:-.2))*.07;x+=Math.cos(a);y+=Math.sin(a)*.8;const e=w*mn(1,i/14,(n-i)/22);for(let k=0;k<=e*1.5;k++)p.set(x,y+k,2,0,0,dk,-1.2+k*.3);p.set(x,y+e*1.5+1,1,0,-.6,D,1.3);if(e>.5&&k9(i,v))p.set(x,y-1,1,0,.5,D,-.9);if(w>.9&&hash2(i,v+n)<.035)go(x,y,a+(hash2(i,2)<.5?1:-1)*(.6+hash2(i,4)*.6),18+hash2(i,6)*34|0,w*.55)}},k9=(i,v)=>hash2(i>>2,v)>.3;go(4,v%2?14:50,v%2?.2:-.2,W-14,1.7);return p.bake({line:0})},
 // the plant as you carry it: a clod of earth, a stem, one leaf
 sprig:()=>{const p=new Sculpt(16,20,4),s=SP(1),L=s?leafRamp(s):M.leaf;p.ball(8,15.5,4.6,3.2,['#2a1a20','#412a2a','#5e3e34','#7e5842','#a07a58'],{});for(const[x,y]of[[5,18],[8,19],[11,18]])p.px(x,y,'#8a6a52',0);p.stroke([[8,14],[7.6,10],[8.4,6]],.7,.5,L,{z:9});p.stroke(p.curve(8,7,-.55,7,-.6),2,0,L,{leaf:1,z:14,t:.5});return p.bake()},
 // a low long back of sand, light on one side
 dune:(v,D)=>{const W=190,H=44,p=new Sculpt(W,H,v+2);for(let x=0;x<W;x++){const u=x/(W-1),cy=22+Math.sin(u*3+v*1.7)*5+rough(x,v,11)*3,h=Math.sin(u*Math.PI)*(9+vnoise(x/40,v)*7);for(let k=-h;k<h;k++){const q=k/h,y=rd(cy+k),e=1-ab(q);if(hash2(x,y)>e*2.2+.1*Math.sin(u*Math.PI)||hash2(y,x+7)>Math.sin(u*Math.PI)*2.4)continue;const rip=Math.sin((y*1.1+x*.12+vnoise(x/14,y/6)*5));p.set(x,y,1,0,q<0?-.25:.4,D,(q<0?.5:-.35)*e+(rip>.7?.35:rip<-.8?-.25:0)+(ab(k)<1?.35:0))}}return p.bake({line:0})},
 // two tall stones the wind has left. Between them the land goes on
 pass:(v,D)=>rock('tooth',v+4,D,v),
 // a grey trunk that came down with the mud
 trunk:D=>{const p=new Sculpt(76,30,6),w=['#3a2f36','#5c4e50','#857368','#ab9882','#cfbea0'];p.stroke([[8,21],[30,18],[62,15]],5.6,4,w,{z:8});p.stroke([[46,16],[54,6]],1.9,1,w,{z:10});p.stroke([[24,18],[20,8]],1.6,.8,w,{z:10});p.ball(8,21,3.6,5,w,{z:14,t:.7});p.ball(8,21,1.8,2.8,w,{z:16,t:-.8});for(let i=0;i<9;i++)p.px(16+i*5,18+hash2(i,2)*4,w,-1.2,{z:30,flat:0});dust(p,0,75,28,8,3,D);return p.bake()},
 // a gourd: k how big (2 to 6), d 0 green, 1 half dry, 2 dry
 gourd:(k=3,d=2)=>{const z=.72+k*.1,p=new Sculpt(24,26,3),m=[['#22402e','#3a6438','#608c44','#8fb35a','#c8d88a'],['#3e3f28','#666034','#948a4a','#bcaf6a','#e0d69a'],['#4e3424','#7a5634','#a87e48','#d0a868','#eed59a']][d],b=23-5.6*z;p.ball(12,b,5.6*z,5.2*z,m,{});p.ball(12,b-6.2*z,3.1*z,3.3*z,m,{z:3});p.stroke([[12,b-9*z],[13.4,b-11.6*z]],.8,.5,d>1?M.wood||m:m,{z:9});p.ball(12-2.4*z,b-1.4*z,1,1.5*z,m,{z:14,t:1.3});if(d<2)for(const a of[-3,0,3])p.stroke([[12+a*z*.5,b-4*z],[12+a*z,b],[12+a*z*.6,b+4*z]],.4,.3,m,{z:12,t:-.9});return p.bake()},
 // a flat piece, bent at one end, good enough for earth
 // the same, small, as it lies in its hole: no wider than one tile
 plateS:()=>{const C=['#a9b2b2','#a3aaaa','#98a3a3','#959e9e','#8e9899','#b58560','#848b8e','#7c8080','#6c5b56'],R='.......ac...../.......eeib.../.......dddcdbb/......eaaccbag/......gdcddba./.....hhecdddi./....hhhhgeeei./...dddgghhgh../.bddccddehhi../ggeddddccdg.../..hccabbbh..../....gfffi...../.....hfi......'.split('/'),p=new Sculpt(14,13,3);R.forEach((r,y)=>{for(let x=0;x<14;x++)if(r[x]!=='.')p.px(x,y,C[r.charCodeAt(x)-97])});return p.bake({line:0})},
 // the flat piece of metal, drawn by hand: one letter for each colour
 plate:()=>{const C=['#c6cecf','#aeb7b7','#a4adad','#9ca5a5','#96a0a1','#8c9798','#969995','#818a8c','#b58662','#797d7d','#9c7055','#5e5453'],R='..............bb........../.............befgl......../.............ehfgliba...../.............ffeggeedbh.../............ffeeggeeeffbb./............hhbdeeeedebccj/............fdaaeeeeebbbdl/...........fhfcdeeeefcbch./...........hffeeeefeddcbl./..........hjhfeeefddeekk../..........jjjhfeeeekggkl../.........jjkjjhfeefgefk.../.......fhjjjjjjjhfhffhj.../.....kefefefhhjjjjhhhfl.../....kkegeeefeefhjkjjhj..../..bkkgfcfddeeefehjjjhl..../bcdddeffddeeeeeeehhfj...../jedhhcdfeeegkgeeegdh....../..lldeeeeeccedccech......./....lecddcbcidcbcj......../.....lfdbdkcdicil........./.......llkiiiiil........../.........liiiil.........../...........jll............'.split('/'),p=new Sculpt(26,24,3);R.forEach((r,y)=>{for(let x=0;x<26;x++)if(r[x]!=='.')p.px(x,y,C[r.charCodeAt(x)-97])});return p.bake({line:0})},
 blade:()=>{const p=new Sculpt(20,20,3),m=['#3c3a48','#5e5e70','#8a8a98','#b4b2b6','#dcd8d0'];for(let k=0;k<13;k++)for(let a=0;a<6-(k<3?3-k:0)*.8;a++)p.set(4+k*.85+a*.6,15.5-k*.85+a*.62-2,3,(a-3)/8,-.3,m,(a<1?.8:a>4?-.7:.1)+(hash2(k,a)>.85?-.8:0));return p.bake()},
 dirt:D=>{const p=new Sculpt(20,20,3);p.ball(10,14,7.5,4.4,D,{});p.ball(8,10.5,4,3,D,{z:4,t:.3});for(let i=0;i<8;i++)p.px(4+hash2(i,1)*12,9+hash2(1,i)*8,D,i%2?1.2:-1.4,{z:20,flat:0});return p.bake()},
 // ground that has sunk a little and lets water through: worn steps down to a dark soft middle, cracks running in from outside
 sink:(v,D)=>{const W=176,H=104,p=new Sculpt(W,H,v+3),cx=88,cy=52,M=[mix(D[0],'#140e18',.6),mix(D[0],'#1e1620',.4),mix(D[0],'#2c2028',.2),mix(D[1],'#3a2a30',.2),mix(D[2],D[1],.5)],T=[mix(D[0],'#2c2028',.15),D[1],mix(D[1],D[2],.5),D[2],mix(D[2],D[3],.6)];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=Math.atan2((y-cy)*1.7,x-cx),n=(vnoise(Math.cos(a)*1.7+v*3+9,Math.sin(a)*1.7+9)-.5)*.42+(vnoise(x/9+v,y/6)-.5)*.16+(vnoise(x/3,y/3+v)-.5)*.05,d=Math.hypot((x-cx)/84,(y-cy)/49)+n;if(d>1.02)continue;
   const E=[.2,.42,.62,.8],k=E.findIndex(e=>d<e),kk=k<0?4:k,e=kk<4?E[kk]:9,in_=e-d,top=y<cy+4,q=hash2(x,y);if(kk===4&&q<(d-.78)*4.2)continue;
   const cr=ab(vnoise(a*3+v+20,d*1.6)-.5)<.03&&d>.24||ab(vnoise(x/11+v,y/7+4)-.5)<.022&&kk>0,face=in_<(top?.07:.028)&&kk<4&&vnoise(a*5+kk*7,2)>.22;
   p.set(x,y,1,0,face?(top?-.2:.3):0,kk<1?M:kk<2?M.slice(1).concat(D[1]):T,(kk<1?-.4:kk<2?-.1:-.1+kk*.14)+(vnoise(x/7,y/4+v)-.5)*1.1+(face?(top?-1.15:.55):0)-(cr?1.1:0)+(q>.97?.5:q<.03?-.5:0),0)}
  for(const[x,y,l]of[[80,53,6],[90,56,9],[86,50,4],[97,52,4]])for(let i=0;i<l;i++)p.px(x+i,y,i===1||i===l-2?'#7f9aa8':'#5c7484',.5);return p.bake({line:0})}};
// mud that has blown up against something, thin at both ends
function dust(p,x0,x1,y,h,s,m){for(let x=mx(0,fl(x0));x<mn(p.w,x1);x++){const u=clamp((x-x0)/(x1-x0)),H=q=>h*Math.pow(Math.sin(clamp((q-x0)/(x1-x0))*Math.PI),.8)*(.7+vnoise(q/15+s*3,s)*.6),t=H(x),sl=(H(x+1)-H(x-1))*.5,wb=vnoise(x/6+s,s*3)*3;for(let k=0;k<t+1;k++){const Y=rd(y-t+k-wb*clamp(k/(t+1))),g=hash2(x*5+s,Y*3);p.set(x,Y,80+k*.1,clamp(-sl*.5,-.5,.5),k<2?-.7:-.2,m,(k<1?.7:0)+(g>.95?-1:g<.04?.7:0)-k/(t+2)*.5-.2)}}}
const sprite=(k,f)=>Atlas.get('st_'+k,f),scrap=(k,D,s)=>typeof Why!=='undefined'&&Why.bitArt?Why.bitArt(k,D,s):(()=>{const p=new Sculpt(k==='dust'?72:26,k==='dust'?34:16,3);for(let i=0;i<(k==='dust'?26:4);i++)p.rect(2+hash2(i,k+1)*(p.w-6),2+hash2(k+3,i)*(p.h-5),2,1,M.iron,{t:hash2(i,9)-.8});return p.bake()})();
Object.assign(PROPS,{st_trunk:v=>A.trunk(LANDS[v%5].dirt)});
const open=(l,x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++){if(!l.in(x+a,y+b))return false;const i=l.I(x+a,y+b);if(l.solid[i]||l.can[i]||l.water[i]||l.busy[i]||l.keep[i])return false}return true};
// the only earth that will take a plant: a few steps of it, beside the spring. It stays soft as long as the plant is in your hands
function soften(l){for(const[x0,y0]of l.soft)for(let b=-2;b<3;b++)for(let a=-3;a<4;a++){const x=x0+a,y=y0+b;if(!l.in(x,y))continue;const i=l.I(x,y),d=Math.hypot(a/1.35,b)+(hash2(x,y)-.5)*.5;if(!l.solid[i]&&!l.can[i]&&d<2.2)l.soil[i]=mx(l.soil[i],d<1.35?.55:.3)}}
const dry=l=>{const[x0,y0]=l.plantAt;for(let b=-8;b<9;b++)for(let a=-9;a<10;a++)if(l.in(x0+a,y0+b))l.soil[l.I(x0+a,y0+b)]=0};
// ---------- a big land in a small save. Every byte is guessed from the one before it and from the row above, and only the surprise is written down.
// Text that starts with ~ is written this way; everything older is read as it always was
const Pack=(()=>{const TOP=0x1000000;
 function put(b,W){const n=b.length,P=new Uint16Array(65536).fill(2048),Z=new Uint16Array(16).fill(2048);let o=new Uint8Array(1024+(n>>1)),k=0,lo=0,rg=0xffffffff,cache=0,cs=1;
  const shift=()=>{if(lo<0xff000000||lo>=4294967296){const c=lo>=4294967296?1:0;if(k+cs+8>o.length){const q=new Uint8Array(o.length*2+cs);q.set(o);o=q}let t=cache;do{o[k++]=(t+c)&255;t=255}while(--cs);cache=(lo/16777216)&255}cs++;lo=(lo%16777216)*256},bit=(A,i,v)=>{const p=A[i],m=(rg>>>12)*p;if(v){lo+=m;rg-=m;A[i]=p-(p>>4)}else{rg=m;A[i]=p+((4096-p)>>4)}while(rg<TOP){rg=(rg*256)>>>0;shift()}};
  let pz=0;for(let s=0;s<n;s+=32){const e=Math.min(n,s+32),q=s?b[s-1]:0;let same=1;for(let i=s;i<e;i++)if(b[i]!==q){same=0;break}bit(Z,pz,same);pz=(pz*2+same)&7;if(same)continue;for(let i=s;i<e;i++){const v=b[i],a=i?b[i-1]:0,u=i>=W?b[i-W]:0,c=((a===u?a^(a>>4)*3:(a*7+u*13)|128)&255)<<8;let t=1;for(let j=7;j>=0;j--){const x=(v>>j)&1;bit(P,c|t,x);t=t*2+x}}}
  for(let i=0;i<5;i++)shift();let S='~'+n.toString(36)+'.'+W.toString(36)+'.',acc=0,nb=0;const cs2=[];for(let i=1;i<k;i++){acc=acc<<8|o[i];nb+=8;while(nb>=15){nb-=15;cs2.push(((acc>>>nb)&32767)+48);if(cs2.length>8000){S+=String.fromCharCode(...cs2);cs2.length=0}}acc&=(1<<nb)-1}if(nb)cs2.push(((acc<<(15-nb))&32767)+48);return S+String.fromCharCode(...cs2)}
 function get(s){const a=s.indexOf('.'),z=s.indexOf('.',a+1),n=parseInt(s.slice(1,a),36),W=parseInt(s.slice(a+1,z),36),b=new Uint8Array(n),P=new Uint16Array(65536).fill(2048),Z=new Uint16Array(16).fill(2048);let at=z+1,acc=0,nb=0,rg=0xffffffff,cd=0;const next=()=>{if(nb<8){acc=acc<<15|(at<s.length?s.charCodeAt(at)-48:0);at++;nb+=15}nb-=8;const v=(acc>>>nb)&255;acc&=(1<<nb)-1;return v};for(let i=0;i<4;i++)cd=(cd*256+next())>>>0;
  const bit=(A,i)=>{const p=A[i],m=(rg>>>12)*p;let v;if(cd<m){rg=m;A[i]=p+((4096-p)>>4);v=0}else{cd-=m;rg-=m;A[i]=p-(p>>4);v=1}while(rg<TOP){rg=(rg*256)>>>0;cd=(cd*256+next())>>>0}return v};
  let pz=0;for(let s=0;s<n;s+=32){const e=Math.min(n,s+32),q=s?b[s-1]:0,same=bit(Z,pz);pz=(pz*2+same)&7;if(same){b.fill(q,s,e);continue}for(let i=s;i<e;i++){const a=i?b[i-1]:0,u=i>=W?b[i-W]:0,c=((a===u?a^(a>>4)*3:(a*7+u*13)|128)&255)<<8;let t=1;while(t<256)t=t*2+bit(P,c|t);b[i]=t&255}}return b}
 // most maps are the same as at the last save: their text is kept. Two different sums over every byte say whether it still fits
 const kept=new Map(),keep=(b,W)=>{let h=0x811c9dc5,g=b.length;for(let i=0;i<b.length;i++){const v=b[i];h=Math.imul(h^v,16777619);g=Math.imul(g,31)+v|0}const k=b.length+'.'+W+'.'+(h>>>0)+'.'+(g>>>0);let v=kept.get(k);if(v===undefined)v=put(b,W);else kept.delete(k);kept.set(k,v);if(kept.size>40)kept.delete(kept.keys().next().value);return v};
 return{put:keep,get}})();
// two-byte numbers go plane by plane: the low halves, then the high ones
const packed=(a,old)=>{const W=SIZE[0];if(a.byteLength<20000)return old(a);const n=a.byteLength,b=new Uint8Array(a.buffer,a.byteOffset,n);if(a.BYTES_PER_ELEMENT!==2)return Pack.put(b,W);const q=new Uint8Array(n),h=n>>1;for(let i=0;i<h;i++){q[i]=b[i*2];q[h+i]=b[i*2+1]}return'2'+Pack.put(q,W)},
 unpacked=(s,T,old)=>{if(typeof s!=='string'||s[0]!=='~'&&s.slice(0,2)!=='2~')return old(s,T);if(s[0]==='~')return new T(Pack.get(s).buffer);const q=Pack.get(s.slice(1)),h=q.length>>1,b=new Uint8Array(q.length);for(let i=0;i<h;i++){b[i*2]=q[i];b[i*2+1]=q[h+i]}return new T(b.buffer)};
// earth nobody has touched is not written down at all: the land makes the same earth again
const soilOut=l=>{const b=Uint8Array.from(l.soil,v=>v*255);if(l.soil0)for(let i=0;i<b.length;i++)b[i]=(b[i]-l.soil0[i])&255;return b},soilIn=(l,b)=>{if(l.soil0)for(let i=0;i<b.length;i++)b[i]=(b[i]+l.soil0[i])&255;return b};
// the same reckoning as Land.miss, but what a kind can bear is worked out once per step and not again for every single plant
const missFast=(l,i,s)=>{let P=l._mp.get(s);if(P===undefined){P=s.genes.every(q=>!q.when||q.when==='always')?[0,1,2,3,4].map(k=>speciesPower(s,k,{cold:0,dark:0})):null;l._mp.set(s,P)}if(!P)return -1;const n=l.need,so=l.soil[i],g=l.green[i];let m=0,v=clamp(n[0][i]-l.wet[i]*.5-so*.35-g*.1)-.5-P[0];if(v>0)m+=v;v=n[1][i]-.16-P[1];if(v>0)m+=v;v=clamp(n[2][i]-g*.08)-.16-P[2];if(v>0)m+=v;v=n[3][i]-.16-P[3];if(v>0)m+=v;v=clamp(n[4][i]-so*.4)-.5-P[4];if(v>0)m+=v;return m};
// ---------- the walls. l.wall: how high the ground stands, in tiles, 0 the floor. relief() works out from it alone what is rock:
// l.face: rows of a face turned to you, counted up from its foot. l.bank: ground at an edge that falls away sideways or behind. Both are solid
const CH=8,near4=[[1,0],[-1,0],[0,-1]];
function relief(l){const{W,H,N,wall:w}=l,F=l.face=new Uint8Array(N),B=l.bank=new Uint8Array(N);
 for(let x=0;x<W;x++){let rem=0;for(let y=1;y<H;y++){const i=y*W+x,d=w[i-W]-w[i];rem=mx(0,rem+d);if(rem>0){F[i]=mn(255,rem);rem--}}}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(F[i]||!w[i])continue;
  if(w[i-W]<w[i]||w[i-W]===w[i]&&B[i-W]===1&&w[i-2*W]<w[i]-3)B[i]=w[i-W]<w[i]?1:2;else for(const s of[-1,1])for(let k=1;k<4;k++){const X=x+s*k;if(X<0||X>=W)break;const j=y*W+X,r=w[i]-w[j];if(F[j])break;if(r>0){if(k<=1+(r>3)+(r>11))B[i]=1;break}}}
 for(let i=0;i<N;i++)if(F[i]||B[i])l.solid[i]=1;
 // what is painted: a face only a few steps wide is no face but a crooked bit of an edge that runs away from you. It is left to the brink, or thin strips of wall stand about in the open
 const f=l.faceA=F.slice(),b=l.bankA=B.slice();for(let y=0;y<H;y++)for(let x=0;x<W;){if(!F[y*W+x]){x++;continue}let e=x;while(e<W&&F[y*W+e])e++;if(e-x<5)for(let k=y*W+x;k<y*W+e;k++){f[k]=0;b[k]=1}x=e}}
// the layers: what the mud brought down, one flood after the other. Hard ones stand out, soft ones wash back
const TONES=[['#3e3844','#5f5862','#837a7c','#a89e96','#c9bfae'],['#4f3230','#7a5238','#a17645','#c39a62','#dfc293'],['#46252c','#6b3533','#8f4c3e','#b06c50','#cf9a75'],['#372c46','#52435b','#715d73','#927d90','#b5a2ae'],['#5f5660','#857b80','#aba09b','#cdc2b3','#e8decb'],['#38333a','#584f50','#7b7068','#a09384','#c3b7a4']];
const strata=l=>{if(l._st)return l._st;const r=new Rng(l.seed%9973+5),o=[];let e=-40,p=-1;while(e<1100){let k;do k=r.pick([0,0,1,1,2,2,3,4,5]);while(k===p);p=k;const t=k===4?r.range(3,6):k===5?r.range(6,13):r.chance(.3)?r.range(26,54):r.range(7,20);o.push({e,t,k,hard:k===5||k===4?1:r.chance(.3)?1:0,b:r.next()});e+=t}
 const at=new Uint8Array(1200);for(let i=0;i<1200;i++){let k=0;while(k<o.length-1&&o[k+1].e<=i-40)k++;at[i]=k}
 const D=l.L.dirt;return l._st={o,at,m:(l.tones||TONES).map(T=>[0,1,2].map(h=>T.map((c,i)=>mix(mix(c,D[i],.3),['#6d6480','#8d849c','#aca4b4','#c8c2c8','#e0dcda'][i],h*.24))))}};
// one piece of wall, eight tiles by eight. Every point asks the ground what it is, so pieces always meet
// the smooth line where high ground ends: how far this point lies inside the ground of height hi (pixels), and which way is in
const edge=(l,n)=>{const m=l._eg||(l._eg=new Map());let v=m.get(n);if(v!==undefined)return v;const{W,N,wall:w,faceA:F}=l;let lo=99,up=w[n];for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const i=n+a+b*W;if(i<0||i>=N)continue;lo=mn(lo,w[i]);if(ab(a)<2&&ab(b)<2&&!F[i])up=mx(up,w[i])}v=w[n]>lo?[w[n],lo]:up>lo?[up,lo]:0;m.set(n,v);return v};
const line=(l,x,y,hi)=>{const{W,H,wall:w,faceA:F}=l,m=l._bl||(l._bl=new Map()),at=(X,Y)=>{const k=(Y*W+X)*32+hi;let v=m.get(k);if(v===undefined){v=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const i=clamp(Y+b,0,H-1)*W+clamp(X+a,0,W-1);if(w[i]>=hi)v+=(2-ab(a))*(2-ab(b))}v/=16;m.set(k,v)}return v},gx=x-.5,gy=y-.5,X=fl(gx),Y=fl(gy),u=gx-X,v=gy-Y,A=at(X,Y),B=at(X+1,Y),C=at(X,Y+1),D=at(X+1,Y+1),s=lerp(lerp(A,B,u),lerp(C,D,u),v),dx=lerp(B-A,D-C,v),dy=lerp(C-A,D-B,u),g=Math.hypot(dx,dy);return g<.02?[s>.5?99:-99,0,0]:[(s-.5)/g*TS,dx/g,dy/g]};
// how this land's hole broke out. s: which side the pieces fell to
const mouthOf=l=>{if(l._mo)return l._mo;const r=new Rng(l.seed*3+l.n*7+11),st=strata(l),wM=l.wall[(l.mouth[1]+1)*l.W+l.mouth[0]]*TS,Ef=e=>{const h=mx(0,e-88);return clamp(e+h*(1+h/260)+40,0,1199)|0},s=r.chance(.5)?1:-1,L=r.range(36,46),R=r.range(40,52),b=[];const put=(x,y,w,h,g)=>b.push({x,y,w,h,q:-r.range(1,3),c:Math.cos(g),z:Math.sin(g)});put(R+r.range(3,8),r.range(6,9),r.range(9,12),r.range(6.5,8.5),r.range(.22,.5));put(R+r.range(23,28),r.range(3,5),r.range(9,13),r.range(5.5,7.5),-r.range(.05,.3));put(R-r.range(9,14),r.range(0,2),r.range(6,9),r.range(4,5.5),r.range(-.2,.25));put(R+r.range(44,54),r.range(1,3),r.range(5,8),r.range(3.5,5),r.range(-.35,.3));
 const H=r.range(22,26);let sh=0,bd=1e9,tone=0,t9=9;for(let q=-34;q<35;q++){const a=st.at[Ef(wM+H+q-1)],b=st.at[Ef(wM+H+q)];if(a===b)continue;let n=0;while(st.at[Ef(wM+H+q+n)]===b)n++;const c=ab(q)+(n<9?30:0)+(n>20?8:0)+(st.o[b].k===5?20:0);if(c<bd){bd=c;sh=q;tone=st.o[b].k;t9=n}}
 return l._mo={s,tone,w:wM,sh,v:r.int(900),L,R,h:H,k:r.range(.05,.11),n:r.range(9,14),d:r.range(6,12),c:r.range(6,10),e:r.range(8,15),t:mn(16,t9),b}};
function*cliff(l,cx,cy){const{W,H,wall:w,faceA:F,bankA:B}=l,px=CH*TS,p=new Sculpt(px,px,3),st=strata(l),sd=l.seed%61,D=l.L.dirt,x0=cx*CH,y0=cy*CH;let any=0;
 const I=(x,y)=>clamp(y,0,H-1)*W+clamp(x,0,W-1),FT=new Map(),foot=(x,y)=>{const k=y*512+x;let v=FT.get(k);if(v===undefined){let s=0,n=0;for(let a=-4;a<5;a++){let q=0;for(let b=0;b<4&&!q;b++)for(const c of b?[b,-b]:[0])if(!q&&F[I(x+a,y+c)])q=y+c+F[I(x+a,y+c)];if(q&&ab(q-y-F[I(x,y)])<5){const g=5-ab(a);s+=q*g;n+=g}}v=n?s/n:y+1;FT.set(k,v)}return v};
 // the brink, evened out the same way, so it runs slanting and not in steps
 const RT=new Map(),TT=new Map(),run=(x,y)=>{const k=y*512+x;let v=RT.get(k);if(v===undefined){v=F[I(x,y-1)]?run(x,y-1):y;RT.set(k,v)}return v},brow=(x,y)=>{const k=y*512+x;let v=TT.get(k);if(v===undefined){const t0=run(x,y);let s=0,n=0;for(let a=-3;a<4;a++){let q=-1;for(let b=0;b<4&&q<0;b++)for(const c of b?[b,-b]:[0])if(q<0&&F[I(x+a,t0+c)])q=run(x+a,t0+c);if(q>=0&&ab(q-t0)<=ab(a)*1.6+.1){const g=4-ab(a);s+=q*g;n+=g}}v=n?s/n:t0;TT.set(k,v)}return v};
 // corners are cut: a point belongs to whatever most of the four tiles round it are
 const pick9=(x,y)=>{const n=I(fl(x),fl(y)),gx=x-.5,gy=y-.5,X=fl(gx),Y=fl(gy),u=gx-X,v=gy-Y,q=[I(X,Y),I(X+1,Y),I(X,Y+1),I(X+1,Y+1)],W4=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],K=q.map(i=>F[i]?-1:w[i]);if(K[0]===K[1]&&K[1]===K[2]&&K[2]===K[3])return F[n]||B[n]?n:-1;let bk=0,bw=-1;for(let a=0;a<4;a++){let s=0;for(let b=0;b<4;b++)if(K[b]===K[a])s+=W4[b];if(s>bw+1e-6){bw=s;bk=K[a]}}let m=-1,mw=-1;for(let a=0;a<4;a++)if(K[a]===bk&&W4[a]>mw){mw=W4[a];m=q[a]}return F[m]||B[m]?m:-1},mo=l.mouth;
 for(let j=0;j<px;j++){if(j&&!(j&7))yield;for(let i=0;i<px;i++){const X=x0*TS+i,Y=y0*TS+j,qx=X+(vnoise(X/9+sd,Y/6)-.5)*6+(vnoise(X/3,Y/3+sd)-.5)*2,qy=Y+(vnoise(X/7,Y/9+sd)-.5)*5+(vnoise(X/2.5+sd,Y/4)-.5)*2,g0=pick9(qx/TS,qy/TS),n0=g0>=0&&F[g0]?g0:I(fl(qx/TS),fl(qy/TS));let n=n0,spill=0;if(!F[n0]&&!B[n0])for(let k=1;k<3;k++){const m=n0-k*W;if(m>0&&F[m]){if(F[m]===1){n=m;spill=1}break}}const tx=n%W,ty=n/W|0,f=spill?1:g0>=0&&F[g0]?F[g0]:0;if(!f&&F[n])continue;
  let u,rise,e,side=0,first=0,lip=99,turn=0,tside=0,gone=0;
  if(f){const a=qx/TS-tx-.5,s=a<0?-1:1,g=foot(tx,ty),o=F[I(tx+s,ty)]?foot(tx+s,ty):g;u=lerp(g,o,ab(a))*TS-Y+(vnoise(X/19+sd,5)-.5)*9+(vnoise(X/6,8+sd)-.5)*5;if(u<=0)continue;any=1;first=f*TS-(qy-ty*TS);rise=f;for(let k=1;k<40&&F[I(tx,ty-k)];k++)rise=f+k;u=mx(0,mn(u,rise*TS));e=w[n]*TS+u;{const o=F[I(tx+s,ty)]?brow(tx+s,ty):brow(tx,ty),h=lerp(brow(tx,ty),o,ab(a))*TS+7;lip=mn(rise*TS-first,qy-h);if(lip<0)continue}
   // where a face ends it turns away from you: darker, worn back in the middle, standing in its own rubble
   for(const s of[-1,1]){let k=1;while(k<4&&F[I(tx+s*k,ty)])k++;if(k>=4||B[I(tx+s*k,ty)]||w[I(tx+s*k,ty)]>w[n])continue;const dd=s>0?(tx+k)*TS-qx:qx-(tx-k+1)*TS,h=clamp(u/(rise*TS)),nb=Math.sin(h*Math.PI)*.8+.2,cutb=(3+vnoise(Y/11,s+sd)*15+vnoise(Y/3.5,s)*4)*nb;if(dd<cutb){gone=1;break}turn=mx(turn,clamp(1-(dd-cutb)/30));tside=s}if(gone)continue}
  else continue; // edges that fall away from you are made in rim()
  // finer and paler the higher it goes. Each flood dried on its own, so each layer has its own joints and they do not run through
  let calm9=0;if(mo&&w[n]*TS>=mouthOf(l).w){const M=mouthOf(l),a=(X-(mo[0]+.5)*TS)*M.s,h=(mo[1]+.35)*TS-Y,o=mx(-M.L-a,a-M.R,0);if(o<300&&h>-120&&h<210){calm9=smooth(clamp(1.9-o/155))*smooth(clamp(1.9-ab(h-M.h)/88));if(calm9)e=lerp(e,M.w+h-(a+M.L)*M.k+M.sh,calm9)}}
  const big=rise>7,hi=mx(0,e-88),Xs=X+(vnoise(e/17+sd,X/160)-.5)*30+(vnoise(e/5,sd)-.5)*7,A=vnoise(Xs/46+sd,e/120+sd),A1=vnoise((Xs+2)/46+sd,e/120+sd),fold=((vnoise(X/150+sd,7)-.5)*34+A*17+(vnoise(X/23,e/50+sd)-.5)*8)*(1-calm9)+(vnoise(X/5,Y/9+sd)-.5)*2,E=clamp(e+hi*(1+hi/260)+fold+40,0,1199)|0,L=st.o[st.at[E]],q=E-40-L.e,up=L.t-q,hs=hash2(X,Y),jw=L.hard?17+L.b*14:9+L.b*22,jo=L.e*.37+sd,R=ab(vnoise(X/jw+jo,e/(L.hard?400:110))-.5)*2,R1=ab(vnoise((X+1.5)/jw+jo,e/(L.hard?400:110))-.5)*2,hz=clamp((u/TS-3)/10)*2.5+(hs-.5)*.9,m=st.m[L.k][big?clamp(rd(hz),0,2):0],far=big?1-clamp((u/TS-5)/11)*.5:1;
  let nx=clamp((A-A1)*13+(R-R1)*2.6,-.85,.85),ny=-.12,t=-.4+(R-.35)*1.35+(A-.5)*2+(L.b-.5)*.5+(A1-A)*9,br=vnoise(X/13+sd,L.e/9);
  if(turn){nx=clamp(nx+tside*turn*.8,-.9,.9);t-=turn*(tside>0?1.5:.8)}
  if(side===1||side===-1){nx=side*.6;t-=side>0?.55:.1;ny=-.1}
  // hard bands stand out as ledges, broken off here and there, and throw their shade on what lies under them
  {const st0=vnoise(X/21+jo,2),gone=L.hard&&st0<.3;if(L.hard&&!gone){if(up<2.2){t+=1.25;ny=-.7}else if(q<1.8)t-=1;else t+=.25;const ln=q=>q/jw+vnoise(q/29,L.e)*2.2+(vnoise(E/3.1,L.e)-.5)*.16,c=fl(ln(X)),c1=fl(ln(X+1));if(c!==c1&&q>0&&hash2(c1,L.e*3|0)>.62)t-=1.5;else t+=(vnoise(X/jw*1.3,L.e*7)-.5)*1.5}
   else{const O=st.o[mn(st.o.length-1,st.at[E]+1)],ov=O.hard&&vnoise(X/21+O.e*.37+sd,2)>=.3?5+vnoise(X/9,O.e)*9:1+br*3;if(up<ov)t-=1.55*(1-up/ov*.55);else if(up<ov+3)t-=.3}}
  // a few cracks that go right through, sharp and crooked, with a lit edge
  if(!(mo&&ab(X-(mo[0]+.5)*TS)<150&&ab(Y-mo[1]*TS)<130)){const k=fl(X/83),b9=fl((e+hash2(k,3)*20)/17),cx=(k+.2+hash2(k,sd)*.6)*83+(hash2(b9,k+sd)-.5)*13+(e/17-b9)*(hash2(b9+5,k)-.5)*3,d=X-cx;if(f&&hash2(k+4,sd)>.45&&hash2(b9+9,k)>.25&&u>14&&u<(4+hash2(k,sd+7)*9)*TS&&d>=0&&d<1.5)t-=2.2}

  t+=(vnoise(X/17+sd,(E-R*3)/2.4)-.5)*1.1+(vnoise(X/2.2,E/3+sd)-.5)*.55;
  if(L.k===5){const c=5,gx=fl(X/c),gy=fl(E/c);let b=9,bx=0,by=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const hx=(gx+x+.2+hash2(gx+x,gy+y)*.6)*c,hy=(gy+y+.2+hash2(gy+y+5,gx+x)*.6)*c,dd=Math.hypot(X-hx,E-hy)/(1.7+hash2(gx+x+9,gy+y)*1.5);if(dd<b){b=dd;bx=X-hx;by=hy-E}}if(b<1){nx=clamp(bx*.3,-.7,.7);ny=clamp(by*.3,-.8,.6);t=.35-b*.5-by*.06}else t-=.9}
  if(R<.06&&u>10&&!L.hard)t-=1.1;t=t*far+(1-far)*.35;
  // the hole: a hard bed stayed, the soft mud under it fell out. Low, wide and crooked, the broken pieces to one side of it, a dry stain below the other
  if(mo){const M=mouthOf(l),a=(X-(mo[0]+.5)*TS)*M.s,h=(mo[1]+.35)*TS-Y,q=X*M.s;if(a>-M.L-90&&a<M.R+90&&h>-9&&h<M.h+M.k*110+30){
    const sg=fl((a+M.v)/21),rf=M.h+(a+M.L)*M.k+[0,-3,1.5,0,-1.5][fl(hash2(sg,M.v)*5)]+(vnoise(X/4,M.v)-.5)*2,in0=a>-M.L+(h>M.n?M.d:0)+(hash2(fl(h/6),M.v+1)-.5)*3&&a<M.R-(h>rf-M.c?M.e:0)+(hash2(fl(h/5),M.v+2)-.5)*3;
    // broken pieces lie before the hole on one side
    let hit=0;for(const b of M.b){const x=a-b.x,y=h-b.y,u=x*b.c+y*b.z,v=y*b.c-x*b.z;if(ab(u)<b.w&&ab(v)<b.h&&(ab(u)-b.w)*.8+ab(v)<b.h-b.q){hit=1;const tp=v>b.h*.1+(u/b.w)*b.h*.25;p.set(i,j,9,b.z*M.s*.5,tp?-.75:-.05,st.m[M.tone][0],(tp?(v>b.h-1.4?1.1:.5):-.9-(v<-b.h+1.5?.8:0))+(vnoise(u/5+b.x,v/1.8)-.5)*1.1,0);break}}if(hit)continue;
    const fl0=-1.5+(hash2(fl(a/7),M.v+4)-.5)*4;
    if(in0&&h<rf&&h>fl0){p.set(i,j,2,0,0,['#07050b','#07050b','#0a070e','#0f0b13','#140f18'],rf-h<2||h-fl0<1.5?.2:-2,0,1);continue}
    if(a>-M.L-9&&a<M.R+9&&h>=rf&&h<rf+M.t)t+=h<rf+1.5?-1:.5;
    if(a>-M.L-24&&a<M.R+24&&h<rf&&h>rf-6)t-=1.6*(1-(rf-h)/7);else if(a<-M.L+5&&a>-M.L-3&&h<rf||a>M.R-5&&a<M.R+3&&h<rf)t+=.35}
   if(Y>(mo[1]+.6)*TS&&Y<(mo[1]+15)*TS&&f&&!l.keep[n]){const x=a+M.L-14,w9=13+(vnoise(Y/23,5)-.5)*7,k=ab(x)<w9?(hash2(fl((q+(vnoise(Y/19,3)-.5)*5)/3),M.v)>.45?.9:.35):0;t-=k*1.1}}
  // the end of a trunk the flood took with it
  const lx=fl(X/86),ly=fl(e/58);if(f&&hash2(lx+sd,ly*7+3)>.93){const hx=(lx+.3+hash2(lx,ly)*.4)*86,hy=(ly+.4+hash2(ly,lx+3)*.3)*58,rr=4+hash2(lx+1,ly)*3.5,dx=X-hx,dy=hy-e,an=Math.atan2(dy,dx),dd=Math.hypot(dx,dy*1.15)+(vnoise(an*2.4+9,lx+ly)-.5)*rr*.9;if(hy>20){if(dd<rr){const g=dd/rr,sp=hash2(fl(dx/1.4),lx);p.set(i,j,5,dx/rr*.4,dy/rr*.5,['#2c1d26','#4c3532','#735043','#97705a','#bd9a7c'],sp>.7&&dy<rr*.2?.9:g>.72?-.7:-.35+(sp-.5)*1.6,0);continue}if(dy>0&&dy<rr*2.1&&ab(dx-dy*.35)<rr*(1.15-dy/rr*.3))t-=1.3;else if(dd<rr+1.3)t-=.8}}
  // fallen earth along the foot
  const bare=mo&&ab(Y-mo[1]*TS)<70&&ab(X-(mo[0]+.5)*TS)<150?(q=>q<-30?.12:q<70?.12+(q+30)*.004:1)((X-(mo[0]+.5)*TS)*mouthOf(l).s):1,sc=bare*(6+turn*16+vnoise(X/31+sd,3)*24*clamp(rise/6)+vnoise(X/8,sd)*5)*clamp(rise/3)*(f?1:.6);let mt=m;if(u<sc){const v=u/sc;mt=D;t=-.75+v*.9+(hash2(fl(X/2),fl(Y/2))>.86?.9:0)+(hs>.93?-.8:0)+(vnoise(X/5,Y/3)-.5)*.9;nx*=.5;ny=-.45;if(v>.86)t-=.5}
  if(f?u<2:first<2.5)t=f?-.9:-1.6;const top=lip;if(top<2.4){t=1.15;ny=-.75;mt=D}else if(top<6&&f)t-=.7;
  p.set(i,j,4,nx,ny,mt,t,0)}}
 yield;return any?p.bake({line:0}):0}
const cliffAt=(l,cx,cy)=>{const s=l._ca||(l._ca=new Map()),k=cy*256+cx;let v=s.get(k);if(v===undefined){v=0;for(let b=-1;b<=CH&&!v;b++)for(let a=-1;a<=CH;a++){const x=cx*CH+a,y=cy*CH+b;if(l.in(x,y)&&(l.faceA[y*l.W+x]||l.bankA[y*l.W+x])){v=1;break}}s.set(k,v)}return v};
// pieces are made a little at a time, those in sight first, then those you are walking toward, so that no single frame has to wait for them
const KINDS=[['st_w',-7e4,cliff,cliffAt,1,'_ca'],['st_r',-6.99e4,(l,a,b)=>rim(l,a,b),(l,a,b)=>rimAt('_rmR')(l,a,b),1,'_rmR'],['st_u',-7.05e4,(l,a,b)=>under(l,a,b),(l,a,b)=>rimAt('_rmU')(l,a,b),.5,'_rmU'],['st_p',-7.1e4,pale,(l,a,b)=>paleAt(l,a,b),1,'_pl']];let job=null,camW=null;
let rush=0,wanting=0;
function walls(l,vx0,vx1,vy0,vy1){if(!l.faceA)return;const lim=(v,n)=>clamp(fl(v/CH),0,fl((n-1)/CH)),mid=[(vx0+vx1)/2,(vy0+vy1)/2],jump=!camW||camW[2]!==l||Math.hypot(mid[0]-camW[0],mid[1]-camW[1])>5;camW=[...mid,l];if(jump)rush=1;const T0=performance.now(),want=[],a0=lim(vx0-CH,l.W),a1=lim(vx1+CH,l.W),b0=lim(vy0-CH,l.H),b1=lim(vy1+CH,l.H);
 for(const[K,z,make,at,al,P]of KINDS)for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){if(!at(l,a,b))continue;const k=K+l.n+'_'+a+'_'+b,s=Atlas.all[k],near=(a+1)*CH>vx0&&a*CH<vx1&&(b+1)*CH>vy0&&b*CH<vy1;if(s){if(near)GL.sprite(s,(a+.5)*CH*TS,(b+1)*CH*TS,K==='st_u'?{pool:1,sink:0,a:.9}:{flat:1,sink:K==='st_p'?-1:0,z:z+b})}else want.push([(near?0:99)+(K==='st_p'&&near?20:0)+Math.hypot(a*CH+4-mid[0],b*CH+4-mid[1])/9,k,make,a,b,near,P])}
 wanting=want.filter(w=>w[5]).length;if(!want.length||Atlas.full){job=null;rush=0;return}want.sort((p,q)=>p[0]-q[0]);if(!want[0][5])rush=0;const much=jump?900:rush?45:want[0][5]?9:3.5;for(const w of want){if(job&&job.k!==w[1]&&!want.some(q=>q[1]===job.k))job=null;if(!job)job={k:w[1],g:w[2](l,w[3],w[4]),a:w[3],b:w[4],l,p:w[6]};if(jump&&!w[5])break;let v;do{v=job.g.next()}while(!v.done&&performance.now()-T0<much);if(!v.done)return;const c=v.value,K=job.k,p=l[job.p];if(c)Atlas.get(K,()=>c);else p.set(job.b*256+job.a,0);job=null;if(performance.now()-T0>=much)return}}

// a piece of the wall that came down: a body cut by a few planes, its layers lying askew. v: which one, s: how wide in tiles
function fallen(l,v,s){const w=s*TS+6,h=rd(s*TS*(.62+hash2(v,3)*.22))+8,p=new Sculpt(w,h,3),st=strata(l),D=l.L.dirt,R=(s*TS)/2,cx=w/2,ry=(h-8)*.66,cy=4+ry,Q=[];for(let k=0;k<11;k++){const a=k/11*TAU+(hash2(v,k)-.5)*.7,z=k%3===0?.75:.25+hash2(k,v)*.3,c=Math.sqrt(1-z*z);Q.push([Math.cos(a)*c,Math.sin(a)*c,z,.8+hash2(v+k,7)*.18])}Q.push([.1,-.75,.65,.62],[-.15,.2,.97,.74]);
 const an=(hash2(v,1)-.5)*2.2,ca=Math.cos(an),sa=Math.sin(an),b0=60+hash2(v,5)*300;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(i-cx+(vnoise(j/3,v)-.5)*1.6)/R,y=(j-cy+(vnoise(i/3,v+4)-.5)*1.6)/ry;let z=9,n=null,z2=9;for(const q of Q){const k=(q[3]-q[0]*x-q[1]*y)/q[2];if(k<z){z2=z;z=k;n=q}else if(k<z2)z2=k}if(z<0||j>h-4-ab(i-cx)/R*2+(vnoise(i/4,v)-.5)*3)continue;const E=clamp(b0+(x*sa+y*ca*.8-z*.5)*R*1.1,0,1100)|0,L=st.o[st.at[E]],q=E-40-L.e;let t=-n[1]*1.35-n[0]*.55-.15+(L.b-.5)*.5+(vnoise(i/2.4,j/2.4+v)-.5)*.9,m=st.m[L.k][0];if(q<1.5)t-=.55;if(z2-z<.05)t+=.55;const u=h-4-j;if(u<2+vnoise(i/4,v)*7){m=D;t=-.3+(hash2(i,j)-.5)*.8;if(u<1.2)t=-1.3}p.set(i,j,4+z*3,n[0]*.7,n[1]*.7,m,t,0)}return p.bake({})}
// where high ground falls away from you, or sideways: you look over the brink. It broke off slab by slab, so its outline is made of the slabs themselves, never a curve.
// slab: which one this point lies in, its middle, and how far off the joint to the next one is
const SL=[30,20],slab=(sd,x,y)=>{const u=x/SL[0],v=y/SL[1],X=fl(u),Y=fl(v);let a=9,b=9,k=0,cx=0,cy=0,bx=0,by=0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const gx=X+p,gy=Y+q,hx=gx+.08+hash2(gx+sd,gy*3+1)*.84,hy=gy+.08+hash2(gx*5+2,gy+sd)*.84,d=(u-hx)*(u-hx)+(v-hy)*(v-hy);if(d<a){b=a;bx=cx;by=cy;a=d;k=(gy+4096)*8192+gx+4096;cx=hx;cy=hy}else if(d<b){b=d;bx=hx;by=hy}}const w=Math.hypot((cx-bx)*SL[0],(cy-by)*SL[1])||1;return{k,x:cx*SL[0],y:cy*SL[1],j:(b-a)*SL[0]*SL[1]/w/2,sx:(bx-cx)*SL[0]/w,sy:(by-cy)*SL[1]/w}};
// near a face the outline keeps to the even line, so that both meet
const facing=(l,x,y)=>{const m=l._rmF||(l._rmF=new Map()),X=fl(x/TS),Y=fl(y/TS),k=Y*l.W+X;let v=m.get(k);if(v===undefined){v=0;for(let b=-1;b<3&&!v;b++)for(let a=-2;a<3;a++)if(l.in(X+a,Y+b)&&l.faceA[k+a+b*l.W]){v=1;break}m.set(k,v)}return v};
const deepIn=(l,x,y,hi,z=0)=>{if(facing(l,x,y))return line(l,x/TS,y/TS,hi)[0]-z*1.5;const q=slab(l.seed%61+z*37,x,y),m=l._rmS||(l._rmS=new Map()),k=(q.k*32+hi%32)*4+z;let v=m.get(k);if(v===undefined)m.set(k,v=line(l,(q.x+(hash2(q.k%983,z+3)-.5)*26+(vnoise(q.x/61+z,q.y/61)-.5)*30)/TS,(q.y+(hash2(q.k%971,z+8)-.5)*20+(vnoise(q.x/57,q.y/57+z+5)-.5)*34)/TS,hi)[0]);return v};
// the heights that meet within a few steps of a tile, highest first
const levs=(l,x,y)=>{const m=l._rmL||(l._rmL=new Map()),k=y*l.W+x;let v=m.get(k);if(v===undefined){const o=new Set();for(let b=-4;b<5;b++)for(let a=-4;a<5;a++)if(l.in(x+a,y+b)&&!l.faceA[k+a+b*l.W])o.add(l.wall[k+a+b*l.W]);v=o.size>1?[...o].sort((a,b)=>b-a):0;m.set(k,v)}return v};
const STEP=[0,11,23,36],ownLev=(l,x,y,L)=>{for(const v of L)if(v===L[L.length-1]||deepIn(l,x,y,v)>0)return v};
function*rim(l,cx,cy){const px=CH*TS,p=new Sculpt(px,px,3),{W,faceA:F}=l,sd=l.seed%61,D=l.L.dirt,st=strata(l);let any=0;for(let j=0;j<px;j++){if(j&&!(j&7))yield;for(let i=0;i<px;i++){const X=cx*px+i,Y=cy*px+j,tx=fl(X/TS),ty=fl(Y/TS);if(!l.in(tx,ty))continue;const n=ty*W+tx,L=F[n]?0:levs(l,tx,ty);if(!L)continue;
  const x=X+(vnoise(X/5+sd,Y/5)-.5)*3,y=Y+(vnoise(X/5,Y/5+sd)-.5)*3,hi=ownLev(l,x,y,L);let lo=-1;for(const v of L)if(v<hi){lo=v;break}if(lo<0)continue;
  let[,gx,gy]=line(l,X/TS,Y/TS,hi);/* deep inside there is no way in: any one will do, or the whole slab comes out in one flat colour */if(!gx&&!gy)gx=1;const fc=facing(l,x,y);if(fc&&gy<.3)continue;
  // how many steps up from the brink this point lies. A low wall has fewer
  const N=hi-lo>4?3:hi-lo>2?2:1,step=(x,y)=>{let k=0;while(k<N&&deepIn(l,x,y,hi,k+1)>STEP[k+1])k++;return k},k=step(x,y);if(k>=N){if(deepIn(l,x-gx*2,y-gy*2,hi)>0&&step(x-gx*2,y-gy*2)<N){any=1;p.set(i,j,4,0,0,D,.9,0)}continue}any=1;
  // each step is one bed: dark at the bottom, paler upward. Under the lip of the next one lies its shade
  const E=clamp(hi*TS-(N-k)*13+(vnoise(X/150+sd,Y/150)-.5)*14+40,0,1199)|0,S=st.o[st.at[E]],m=st.m[S.k][hi>9?1:0],al=X*gy-Y*gx,ac=X*gx+Y*gy;let t=-1.35+(k+3-N)*.5+(vnoise(al/16+k*7,ac/2.4)-.5)*1.5+(vnoise(X/2.6,Y/2.6+k)-.5)*.8;
  if(step(x+gx*3,y+gy*3)>k)t-=1.2;const lit=gx*.6+gy*.8;if(k?step(x-gx*1.8,y-gy*1.8)<k:deepIn(l,x-gx*1.8,y-gy*1.8,hi)<=0)t=lit>-.1?.55+k*.25:-1.5;
  // joints run across the beds, short and crooked
  const u=al/(19+k*6)+vnoise(ac/5,k*9+sd)*.35;if(hash2(fl(u)+k*31,sd)>.45&&u-fl(u)<.07)t-=1.4;
  p.set(i,j,4,0,0,m,t,0)}}return any?p.bake({line:0}):0}
// and its shade on the ground below, as long as the wall is high, with the same broken outline
function*under(l,cx,cy){const px=CH*TS,p=new Sculpt(px,px,3),{W,faceA:F}=l,K=['#140d1c','#140d1c','#140d1c','#140d1c','#140d1c'];let any=0;for(let j=0;j<px;j++){if(j&&!(j&7))yield;for(let i=0;i<px;i++){const X=cx*px+i,Y=cy*px+j,tx=fl(X/TS),ty=fl(Y/TS);if(!l.in(tx,ty))continue;const n=ty*W+tx;if(F[n])continue;const L=levs(l,tx,ty);if(!L)continue;let own=L[L.length-1];for(const v of L)if(v>own&&deepIn(l,X,Y,v)>0){own=v;break}let on=0;for(const v of L){if(v<=own||on)break;const S=mn(38,7+(v-own)*4);for(let k=2;k<=S&&!on;k+=2)if(deepIn(l,X+k*.3,Y+k,v)>0)on=1;for(let k=2;k<=S*.45&&!on;k+=2)if(deepIn(l,X-k,Y,v)>0)on=1}if(on){any=1;p.set(i,j,2,0,0,K,0,0,1)}}}return any?p.bake({line:0}):0}
const rimAt=k=>(l,cx,cy)=>{const s=l[k]||(l[k]=new Map()),K=cy*256+cx;let v=s.get(K);if(v===undefined){v=0;for(let b=-3;b<=CH+3&&!v;b++)for(let a=-3;a<=CH+2;a++){const x=cx*CH+a,y=cy*CH+b;if(l.in(x,y)&&l.bankA[y*l.W+x]){v=1;break}}s.set(K,v)}return v};
// high ground is paler: older, blown bare, and further up in the haze. One piece per eight tiles, thinner the lower it lies
function*pale(l,cx,cy){const px=CH*TS,p=new Sculpt(px,px,3),{W,H,wall:w}=l,sd=l.seed%61,D=l.L.dirt,C=[mix(D[3],'#d8c8c4',.3),mix(D[3],'#bfaeb4',.26),mix(mix(D[2],D[3],.6),'#a89cab',.24)].map(one);let any=0;for(let j=0;j<px;j++){if(j&&!(j&15))yield;for(let i=0;i<px;i++){const X=cx*px+i,Y=cy*px+j,qx=X+(vnoise(X/9+sd,Y/6)-.5)*6,qy=Y+(vnoise(X/7,Y/9+sd)-.5)*5,n=clamp(fl(qy/TS),0,H-1)*W+clamp(fl(qx/TS),0,W-1);if(l.faceA[n])continue;const L=levs(l,n%W,n/W|0),fc=facing(l,X,Y),own=L?ownLev(l,fc?qx:X,fc?qy:Y,L):w[n];if(own<3)continue;any=1;const v=vnoise(X/26+sd,Y/15)+(vnoise(X/6,Y/4)-.5)*.35;if(vnoise(X/31+sd,Y/17)*.72+vnoise(X/5,Y/3+sd)*.16+hash2(X>>1,Y)*.12<(own>9?.6:.42))p.set(i,j,2,0,0,C[v>.72?0:v>.4?1:2],0,0,1)}}return any?p.bake({line:0}):0}
const paleAt=(l,a,b)=>{const s=l._pl||(l._pl=new Map()),K=b*256+a;let v=s.get(K);if(v===undefined){v=0;for(let y=b*CH-1;y<=b*CH+CH&&!v;y++)for(let x=a*CH-1;x<=a*CH+CH;x++)if(l.in(x,y)&&w3(l,x,y)){v=1;break}s.set(K,v)}return v};
const w3=(l,x,y)=>l.wall[y*l.W+x]>2;
// ---------- the ground, before anything has grown. It is laid out like something else and then worn down until nobody would think of it:
// one wide way with long gentle bends (mid, HALF), blocks on both sides at almost even distances, each block made of lots with their own height and
// narrow gaps between them. l.blocks=[{id,side:-1 far bank|1 near bank,x,y,w,h,spur,lots:[{x,y,w,h,z}],alleys:[{x,y,w,h}]}] in tiles, before the wearing, nearest to l.mouth first
const SIZE=[400,364],HALF=128,PLAIN=16,RIM=28,SHELF=5,LEDGE=8;
const midOf=l=>{const s=(l.seed%97)/97*TAU,H=l.H;return x=>H/2+10+13*Math.sin(x/88+s)+4*Math.sin(x/37+s*2)};
function layout(l,r,hx,side){const{W}=l,mid=midOf(l),B=[],P=46;let id=0;for(const sd of[-1,1]){const off=r.int(12);for(let x=-off;x<W;x+=P+r.int(5)-2){const w=P-9,cx=x+w/2,front=rd(mid(clamp(cx,0,W))+sd*HALF),b={id:id++,side:sd,x,w,h:32,y:sd<0?front-32:front,lots:[],alleys:[],spur:0};B.push(b);
   let a=0;const low=r.chance(.34)?r.int(3):-1;for(let n=0;a<w-6;n++){let lw=mn(w-a,10+r.int(5));if(w-a-lw<9)lw=w-a;const set=r.int(6),z=n===low?(r.chance(.3)?10:SHELF):r.pick([PLAIN,PLAIN,PLAIN,20]);b.lots.push({x:x+a,y:sd<0?front-15-set:front+set,w:lw,h:15,z});b.lots.push({x:x+a,y:sd<0?front-32:front+18,w:lw,h:14,z:r.pick([PLAIN,PLAIN,PLAIN,20])});a+=lw+2;if(a<w-4)b.alleys.push({x:x+a-2,y:b.y,w:2,h:32})}
   b.alleys.push({x,y:sd<0?front-18:front+15,w,h:3})}}
 // the block that stands forward, on the far bank, a long walk from the spring
 const far=B.filter(b=>b.side<0),t=hx-side*(58+r.int(18)),s=far.reduce((a,b)=>ab(b.x+b.w/2-t)<ab(a.x+a.w/2-t)?b:a);s.spur=1;{const cx=s.x+(s.w>>1),fy=s.y+s.h+22;s.lots=s.lots.filter(q=>q.y<s.y+10);s.lots.push({x:cx-13,y:fy-10,w:28,h:10,z:LEDGE,front:1},{x:cx-22,y:fy-12,w:12,h:9,z:4,front:1},{x:cx-13,y:s.y+8,w:12,h:fy-10-s.y-8,z:PLAIN},{x:cx+1,y:s.y+8,w:13,h:fy-10-s.y-8,z:PLAIN});s.alleys.push({x:cx-1,y:s.y+8,w:2,h:fy-10-s.y-8});s.cx=cx;s.fy=fy}
 return B}
// heights from the plan, then weather: every line wanders, corners go, thin things fall
function heights(l){const{W,H,N,blocks:B}=l,mid=midOf(l),sd=l.seed%83,raw=new Uint8Array(N),M=new Float32Array(W);for(let x=0;x<W;x++)M[x]=mid(x);
 // corners toward the open are worn round, most of all where a block ends
 const cut=(b,q,x,y)=>{const v=b.side<0?q.y+q.h-y:y-q.y,L=x-q.x,R=q.x+q.w-x,o=q.front?9:0,ra=o||(q.x-b.x<3?9:3),rb=o||(b.x+b.w-q.x-q.w<3?9:3),ry=q.front?8:9,c=(d,k)=>{if(d>=k||v>=ry)return false;const m=(k-d)/k,n=(ry-v)/ry;return m*m+n*n>1};return c(L,ra)||c(R,rb)};
 // the plan itself, at any point
 const plan=(x,y)=>{const dy=y-M[clamp(x|0,0,W-1)],a=ab(dy);{const e=mn(x,W-1-x)-(1-a/HALF*a/HALF)*-14-(vnoise(y/33+sd,x<W/2?3:9)-.5)*34+(a>HALF*.62?(a-HALF*.62)*-.55:0);if(e<38)return e<22?PLAIN:e<29?10:SHELF}if(a<HALF-26&&!(dy<0&&a>HALF-36))return 0;let z=-1,ib=0;for(const b of B){if((dy<0)!==(b.side<0)||x<b.x-1||x>b.x+b.w)continue;ib=1;for(const q of b.lots)if(x>=q.x-1.2&&x<q.x+q.w+1.2&&y>=q.y&&y<q.y+q.h&&!cut(b,q,x,y))z=mx(z,q.z);if(b.spur&&z<0&&a<HALF)return 0}
  if(z>=0)return z;if(a<HALF+3)return 0;if(ib)return PLAIN;return a<HALF+11?0:a<HALF+18?5:a<HALF+25?10:PLAIN};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=ab(y-M[x]);if(a<HALF-42&&x>84&&x<W-85)continue;const wx=x+(vnoise(x/15+sd,y/13)-.5)*11+(vnoise(x/5,y/5+sd)-.5)*4,wy=y+(vnoise(x/17,y/15+sd)-.5)*10+(vnoise(x/6+sd,y/6)-.5)*3.4;raw[i]=plan(wx,wy)}
 // worn: each spot takes the height most of its neighbours have
 let a=raw,b=new Uint8Array(N);const cnt=new Uint8Array(64);for(let k=0;k<4;k++){b.set(a);for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x,v=a[i];if(a[i-2]===v&&a[i+2]===v&&a[i-2*W]===v&&a[i+2*W]===v&&a[i-2*W-2]===v&&a[i+2*W+2]===v&&a[i-2*W+2]===v&&a[i+2*W-2]===v)continue;cnt.fill(0);let best=v,bn=0;for(let q=-2;q<3;q++)for(let p=-2;p<3;p++){const z=a[i+q*W+p],n=++cnt[z];if(n>bn){bn=n;best=z}}b[i]=best}[a,b]=[b,a]}
 // mountains of mud all round
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(y<HZ+3){a[y*W+x]=PLAIN;continue}const e=mn(x,W-1-x,H-1-y);if(e<10&&e<4+(vnoise(x/14+sd,y/14)-.5)*6)a[y*W+x]=RIM}
 return a}
// every edge gets the slope and the breadth weather leaves: no notch, spike or step narrower than a few strides
function ease(l,w,R=3){const{W,H,N}=l,d=new Uint8Array(N),far=(S,v)=>{for(let i=0;i<N;i++)d[i]=S[i]===v?0:99;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){if(!d[i])continue;let q=d[i];if(x&&d[i-1]+1<q)q=d[i-1]+1;if(y&&d[i-W]+1<q)q=d[i-W]+1;d[i]=q}for(let y=H-1,i=N-1;y>=0;y--)for(let x=W-1;x>=0;x--,i--){if(!d[i])continue;let q=d[i];if(x<W-1&&d[i+1]+1<q)q=d[i+1]+1;if(y<H-1&&d[i+W]+1<q)q=d[i+W]+1;d[i]=q}},S=new Uint8Array(N),o=new Uint8Array(N),lv=[...new Set(w)].filter(v=>v).sort((a,b)=>a-b);
 for(const t of lv){for(let i=0;i<N;i++)S[i]=w[i]>=t?1:0;far(S,0);for(let i=0;i<N;i++)S[i]=d[i]>R?1:0;far(S,1);for(let i=0;i<N;i++)S[i]=d[i]<=R?1:0;far(S,1);for(let i=0;i<N;i++)S[i]=d[i]<=R?1:0;far(S,0);for(let i=0;i<N;i++)if(d[i]>R)o[i]=t}w.set(o)}
function gen(l,r){if(l.ver>3&&typeof Ways!=='undefined'&&Ways.gen(l,r))return;const{W,H,N}=l,k=l.n%5,P=EARTH[k],hard=mn(.35,l.hard),sd=l.seed%50;l.v3=true;l.marks=[];l.spots=[];l.rooms=[];l.relics=[];l.faces=[];l.canX=0;l.sunk=[];l.goal=.5;
 const side=l.side=r.chance(.5)?1:-1,mid=midOf(l),hx=(W>>1)+r.int(17)-8,hy=rd(mid(hx))-2,X=d=>hx+d*side;l.home=[hx,hy];l.blocks=layout(l,r,hx,side);const w=l.wall=typeof Ways!=='undefined'?Ways.carve(l,heights(l),mid):heights(l),sp=l.blocks.find(b=>b.spur);
 // the hole in the hillside: where the terrace of the forward block meets what stands behind it, at the gap between two lots
 {let best=null;for(let x=sp.cx-9;x<sp.cx+9;x++)for(let y=sp.fy-24;y<sp.fy+4;y++){if(w[l.I(x,y)]!==LEDGE||w[l.I(x,y-1)]<=LEDGE)continue;const rise=w[l.I(x,y-1)]-LEDGE,q=-ab(x-sp.cx);if(!best||q>best[0])best=[q,x,y,rise]}
  if(best){const[,x,y,rise]=best;for(let a=-10;a<11;a++){const X=x+a,t=smooth(clamp((ab(a)-2)/8)),z=q=>w[l.I(X,q)];let e=y,k=0;for(;k<14&&!(z(e)===LEDGE&&z(e-1)>LEDGE);k++)e=y+(k%2?1:-1)*(k+1>>1);if(k>=14&&t>.4)continue;if(k>=14)e=y;let f=e;while(f<e+16&&z(f)===LEDGE)f++;const E=rd(lerp(y,e,t)),Q=rd(lerp(y+rise+2,f,t));for(let q=E-9;q<Q;q++)w[l.I(X,q)]=q<E?mx(z(q),LEDGE+rise):LEDGE;for(let q=Q;q<f;q++)w[l.I(X,q)]=0}ease(l,w);let Y=y;for(let k=0;k<14&&!(w[l.I(x,Y)]===LEDGE&&w[l.I(x,Y-1)]>LEDGE);k++)Y=y+(k%2?1:-1)*(k+1>>1);l.mouth=[x,Y+w[l.I(x,Y-1)]-LEDGE]}else{ease(l,w);l.mouth=[sp.cx,sp.fy-4]}}
 const rock=()=>{l.solid.fill(0);relief(l);for(let a=-1;a<2;a++)for(let b=0;b<2;b++)l.solid[l.I(l.mouth[0]+a,l.mouth[1]-b)]=0};rock();
 // a hollow that would let you in and not out again lets nobody in
 l.hz=HZ;l.shut=leads(l,hx,hy).o;
 const dm=b=>Math.hypot(b.x+b.w/2-l.mouth[0],b.y+b.h/2-l.mouth[1]);l.blocks.sort((a,b)=>dm(a)-dm(b));
 // what each piece of ground is like. The troubles lie far out and never between the spring and the forward block
 const place=(d,a)=>[clamp(hx+Math.cos(a)*d*2.7,24,W-25)|0,clamp(hy+Math.sin(a)*d*2.1,40,H-41)|0],ax=sp.cx-hx,ay=sp.fy-hy,al=ax*ax+ay*ay,Z=l.zones=P.z.map(([nd,d,a,s,q])=>[nd,...place(d,a),s*1.5,mn(.98,q+hard)]).filter(([,x,y,s])=>{const u=clamp(((x-hx)*ax+(y-hy)*ay)/al);return Math.hypot(x-hx-ax*u,y-hy-ay*u)>s*1.5});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,hd=Math.hypot(x-hx,y-hy);l.need[0][i]=clamp(.42+.4*fbm(x/18+sd,y/18)+hard*.3-clamp(1-hd/16)*.18-[0,.1,.12,.16,.1][k]);l.need[4][i]=clamp(.2+.52*vnoise(x/14+40+sd,y/14)-clamp(1-hd/14)*.25);for(const[nd,cx,cy,s,q]of Z)if(ab(x-cx)<s*2.1&&ab(y-cy)<s*2)l.need[nd][i]=mx(l.need[nd][i],q*l.blob(x,y,cx,cy,s));if(x<2||y<HZ+1||x>=W-2||y>=H-2)l.solid[i]=1}
 l.block=(x,y,w,h,v=1)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(l.in(x+a,y+b))l.solid[l.I(x+a,y+b)]=v};
 l.put=(t,x,y,o={})=>{const p={t,x,y,v:o.v||0,...o};l.props.push(p);if(o.b)l.block(fl(x-o.b[0]/2+.5),fl(y-o.b[1]+.01),o.b[0],o.b[1]);return p};
 // one ledge, one spring, a little soft earth beside it, and the place you woke
 const px=X(7),py=hy-6;l.pod=[px+.5,py+.4];tiles('den',l.seed%3,side<0,0,(a,b)=>{const x=px+a,y=py+b+1,d=(x-px)*side;if(ab(x-px)<3&&y>py-1||y>py)return;l.solid[l.I(x,y)]=1});
 l.spring=l.pond=[X(-8),hy+2];l.plantAt=[X(-6),hy+3];l.soft=[l.plantAt];l.wake=[X(9)+.5,hy+6.5];l.fire=[-60,-60];l.hearth=[X(3)+.5,hy-3.6];l.stairs=[-60,-60];l.church=l.gate=null;
 // the bed of the stream that cut all this: down the middle, dry
 const bed=l.bed=new Uint8Array(N),run=l.run=[],by=x=>rd(mid(x)+15+5*Math.sin(x/23+sd));{let y=by(W-26);for(let x=W-26;x>25;x--){const t=by(x);run.push(y*W+x);while(y!==t){y+=y<t?1:-1;run.push(y*W+x)}}for(const i of run)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const j=i+b*W+a;if(!l.solid[j]&&!w[j])bed[j]=1}}
 // how the land lies: down to the bed, and one long shallow trough from the foot of the forward block past the spring
 const L=l.low=new Float32Array(N),fy=sp.fy+7;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,u=clamp(((x-hx)*ax+(y-hy)*(fy-hy))/(ax*ax+(fy-hy)*(fy-hy))),g=Math.hypot(x-hx-ax*u+Math.sin(u*9+sd)*5,y-hy-(fy-hy)*u),d=Math.hypot(x-l.spring[0],y-l.spring[1]),q=ab(y-by(clamp(x,26,W-26)));L[i]=clamp(.42+mn(1,ab(y-mid(x))/HALF)*.22+(vnoise(x/21+sd*2,y/17)-.5)*.5+(vnoise(x/7+sd,y/7+9)-.5)*.2-clamp(1-g/6)*.22-clamp(1-q/4)*.3-clamp(1-d/9)*.12)}
 for(let x=26;x<W-26;x++){const y0=rd(mid(x)-19);for(let b=-1;b<2;b++){const i=l.I(x,y0+b);l.need[0][i]=clamp(l.need[0][i]-.07);l.need[4][i]=clamp(l.need[4][i]-.09)}}for(const b of l.blocks){const c=b.x+b.w+4.5;if(c<40||c>W-40)continue;const y0=rd(mid(c)),e=y0+b.side*(HALF-2);for(let y=y0+15;y!==e;y+=Math.sign(e-y)){const x=rd(c+(vnoise(y/19,b.id+sd)-.5)*7),k=.13*clamp(ab(y-hy)/40);for(let a=-1;a<2;a++){const i=l.I(x+a,y);L[i]=clamp(L[i]-(a?k*.6:k))}}}
 for(let x=30;x<W-30;x+=23){const y0=rd(mid(x)+36);for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)L[l.I(x+a,y0+b)]=clamp(L[l.I(x+a,y0+b)]-(a||b?.1:.18))}
 // the way on lies up there, beyond the rim. In a later land the way back lies on the floor
 {const wx=hx+side*rd(W*.3),wy=rd(mid(wx)-HALF-24);let tx=wx,y=wy,bd=1e9;for(let b=HZ+6;b<hy-60;b++)for(let a=20;a<W-20;a+=2){const d=ab(a-wx)+ab(b-wy)*1.5;if(d<bd&&(a-hx)*side>30&&clearAt(l,a,b,PLAIN)){bd=d;tx=a;y=b}}l.pass=[tx,y];for(let b=-2;b<3;b++)for(let a=-3;a<4;a++)l.keep[l.I(tx+a,y+b)]=1;if(l.n>0){l.back=[X(26),hy-14];for(let b=-2;b<3;b++)for(let a=-3;a<4;a++)l.keep[l.I(l.back[0]+a,l.back[1]+b)]=1}}
 // later lands have no hole in a hillside: there the ground sinks
 if(l.n>0){for(let t=0,b=null;t<900;t++){const d=r.range(40,90),a=r.range(0,TAU),x=rd(hx+Math.cos(a)*d*1.15),y=rd(hy+Math.sin(a)*d);if(!open(l,x-5,y-4,11,9)||w[l.I(x,y)]||bed[l.I(x,y)])continue;const q=L[l.I(x,y)];if(!b||q<b){b=q;l.sink=[x,y]}}if(!l.sink)l.sink=[X(-50),hy+30];for(let b=-3;b<4;b++)for(let a=-4;a<5;a++){const i=l.I(l.sink[0]+a,l.sink[1]+b);l.keep[i]=1;L[i]=mn(L[i],.05+Math.hypot(a/1.3,b)*.07)}}
 // stones: loose ones on the plain, more of them where the walls drop them, river stones in the bed
 const far=(x,y,d)=>Math.hypot(x-hx,y-hy)>d&&Math.hypot(x-l.wake[0],y-l.wake[1])>d,rocks=(x,y,n)=>{for(let j=0;j<n;j++){const X=x+j*2+(j>1?1:0),Y=y+(j?(j&1?2:-1)+r.int(2):0);if(l.in(X,Y)&&open(l,X,Y,1,1)&&(j<1||l.wall[l.I(X,Y)]===l.wall[l.I(x,y)]))l.put('rock',X+.5,Y+1,{v:r.int(8),b:[1,1],rock:1})}};
 for(let c=0,t=0;c<P.stone*4&&t<900;t++){const x=6+r.int(W-14),y=8+r.int(H-14);if(!far(x,y,22)||!open(l,x-3,y-2,8,5))continue;c++;rocks(x,y,1+r.int(3))}
 for(let c=0,t=0;c<70&&t<2500;t++){const x=22+r.int(W-44),y=30+r.int(H-60),i=l.I(x,y);if(l.solid[i]||!(l.face[i-W]||l.face[i-2*W])||ab(x-l.mouth[0])<6)continue;c++;rocks(x,y,1+r.int(2))}
 for(let c=0;c<40;c++){const i=r.pick(run);if(far(i%W,i/W|0,16))rocks(i%W,i/W|0,1)}
 // great blocks that came off the walls, close to where they came from
 l.fell=[];for(let c=0,t=0;c<46&&t<4000;t++){const s=r.pick([2,3,3,4,5]),x=24+r.int(W-54),y=26+r.int(H-50),i=l.I(x,y);let f=0;for(let b=1;b<7&&!f;b++)f=l.face[i-b*W];if(!f||f<1||l.wall[i]||ab(x-l.mouth[0])<9||l.fell.some(q=>ab(q.x-x)<9&&ab(q.y-y)<6)||!open(l,x-1,y-1,s+2,4))continue;let hi=0;for(let b=1;b<20;b++)hi=mx(hi,l.wall[i-b*W]||0);if(hi<8)continue;c++;l.fell.push({x,y,s,v:r.int(7)});l.block(x,y,s,s>3?2:1)}
 // the ground's own marks: sand and a few very long cracks
 const clear=(x,y)=>{for(let b=-3;b<4;b+=3)for(let a=-8;a<9;a+=4){const i=l.I(clamp(x+a,1,W-2),clamp(y+b,1,H-2));if(l.solid[i]||bed[i])return false}return true},apart=(x,y,a,b)=>!l.marks.some(m=>ab(m.x-x)<a&&ab(m.y-y)<b);
 for(let i=0,t=0;i<P.dune*5&&t<1500;t++){const x=9+r.int(W-18),y=8+r.int(H-14);if(L[l.I(x,y)]<.42||!clear(x,y)||Math.hypot((x-hx)/1.5,y-hy)<9||!apart(x,y,11,4))continue;l.marks.push({t:'st_dune',a:[r.int(4)],x,y,f:1});i++}
 for(let i=0,t=0;i<P.rift*4&&t<900;t++){const x=10+r.int(W-20),y=9+r.int(H-16);if(!clear(x,y)||!apart(x,y,17,8)||Math.hypot((x-hx)/1.6,y-hy)<9)continue;l.marks.push({t:'st_rift',a:[r.int(4)],x,y,f:1});i++}
 l.marks.sort((a,b)=>a.y-b.y);
 for(let b=0;b<2;b++)for(let a=-2;a<3;a++)l.keep[l.I(px+a,py+b)]=1;l.start();l.soil0=Uint8Array.from(l.soil,v=>v*255);if(typeof Ways!=='undefined')Ways.done(l)}
const clearAt=(l,x,y,z)=>{for(let b=-5;b<4;b++)for(let a=-7;a<8;a++){if(!l.in(x+a,y+b))return false;const i=l.I(x+a,y+b);if(l.solid[i]||l.wall[i]!==z)return false}return true};
// every spot from which you get home on your own feet: walking, and sliding where it goes down. o: 1 where you would not
function leads(l,hx,hy){const{W,N}=l,o=new Uint8Array(N),q=[l.I(hx,hy)];let n=0;for(let i=0;i<N;i++)o[i]=l.solid[i]?0:1;o[q[0]]=0;for(let k=0;k<q.length;k++){const i=q[k],x=i%W,y=i/W|0;for(const[a,b]of DIR){if(!l.in(x+a,y+b))continue;let j=i+a+b*W;if(l.solid[j]){const B=beyond(l,x,y,a,b,1);if(!B||B.rise<0)continue;j=l.I(B.x,B.y)}if(o[j]===1){o[j]=0;q.push(j)}}}for(let i=W*15;i<N;i++)n+=o[i];return{o,n}}
// ---------- far off. The high ground ends in the north, and beyond it lies more of the same, then hills, and on a clear day one white mountain
// The hills take their outline from l.blocks, slumped and filled in. They must read as hills and nothing else
const HZ=14,VW=1424,PV=178,FAR=.12;
const one=c=>[c,c,c,c,c],dith=(x,y)=>[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]][y&3][x&3]/16;
function ridge(l,side){const h=new Float32Array(VW),sd=l.seed%71+(side>0?40:0),mx0=VW*(side>0?.47:.42);for(const b of l.blocks)if(b.side===side)for(let k=0;k<b.lots.length;k++){const q=b.lots[k];if(q.front||k%2)continue;const c=VW/2+(q.x+q.w/2-l.W/2)*2.5,w=q.w*1.02,g=Math.exp(-Math.pow((c-mx0)/250,2)),v=(13+g*58)*(.5+.5*hash2(b.id*5+k,sd));for(let x=mx(0,fl(c-w));x<mn(VW,c+w);x++)h[x]=mx(h[x],v)}
 for(let x=0;x<VW;x++)h[x]=mx(h[x],7+vnoise(x/40,sd)*9);const blur=r=>{const o=h.slice();for(let x=0;x<VW;x++){let s=0,n=0;for(let a=-r;a<=r;a++){const X=x+a;if(X>=0&&X<VW){s+=o[X];n++}}h[x]=s/n}};
 blur(3);for(let x=1;x<VW;x++)h[x]=mx(h[x],h[x-1]-1.5);for(let x=VW-2;x>=0;x--)h[x]=mx(h[x],h[x+1]-1.9);blur(3);for(let x=0;x<VW;x++)h[x]+=(vnoise(x/13,sd+3)-.5)*9+(vnoise(x/4.5,sd+5)-.5)*3.6;return h}
const view=l=>l._vw||(l._vw={a:ridge(l,-1),b:ridge(l,1),m:l.seed%2?.8:.2});
const HILL=['#8c8ca6','#a5a2b6','#a6939f','#c0aba9','#cdb8ae','#d8c6b4'];
function hills(l,k){const p=new Sculpt(PV,HZ*TS,3),V=view(l),B=HZ*TS-46,D=l.L.dirt,H=HZ*TS;for(let i=0;i<PV;i++){const x=k*PV+i,a=V.a[x],b=V.b[x]*.8+8;for(let y=0;y<H;y++){const u=B-y,d=dith(i,y);let c=null;if(u>=0){if(u<a){const g=vnoise((x+u*.6)/7+3,u/26),t=u/60+(g-.5)*.9+(d-.5)*.35;c=t<.12?HILL[4]:t<.3?HILL[3]:g>.52?HILL[2]:mix(HILL[2],HILL[0],.55)}else if(u<b){c=u/70+(d-.5)*.3<.2?HILL[4]:mix(HILL[1],HILL[3],vnoise((x-u*.5)/9,u/20)>.5?.35:.6)}else continue}
   else{const q=-u/(H-B),e=y+(vnoise(x/60,y/5)-.5)*9,s=vnoise(x/90+y/19,e/4.2),f=clamp(q*1.05+(d-.5)*.16);c=mix(HILL[4],mix(D[3],'#c49a86',.4),f*.85);if(s>.62)c=mix(c,'#a88a92',.34-.1*q);else if(s<.28)c=mix(c,HILL[5],.45)}
   p.set(i,y,2,0,0,one(c),0,0,1)}}return p.bake({line:0})}
const sky=()=>{const p=new Sculpt(64,HZ*TS+80,3),S=['#8fa6c0','#a6b6c6','#bfc5c8','#d8d2c4','#e6d8c0'];for(let y=0;y<HZ*TS+80;y++)for(let i=0;i<64;i++){const t=clamp(y/(HZ*TS-46))*4.2+dith(i,y)-.5;p.set(i,y,1,0,0,one(S[clamp(rd(t),0,4)]),0,0,1)}return p.bake({line:0})};
// broad, old and white, nothing like the hills
const peak=l=>{const W=430,H=124,p=new Sculpt(W,H,3),sd=l.seed%31;for(let i=0;i<W;i++){const d=(i-W/2)/(W/2),q=ab(d-.03),h=clamp(1-q)*(112*Math.pow(clamp(1-q*1.02),1.35)*.78+14)+(vnoise(i/11,sd)-.5)*7*clamp(q*4)+(q<.05?-3*(1-q/.05):0);for(let y=0;y<H;y++){const u=H-y;if(u>h)continue;const cr=(vnoise(u/13,sd+9)-.5)*26*clamp((112-u)/40)+(vnoise(u/4,sd+3)-.5)*5,east=i-W*.515-cr>0;const s=u-46-(vnoise(i/8+u/30,sd+2)-.5)*34-(vnoise(i/3,u/9)-.5)*12,g=vnoise((i+(east?-u:u)*.55)/8,u/40+sd),dd=dith(i,y);let c;if(s>0)c=g+(east?-.16:.12)+(dd-.5)*.14>.47?'#eeeef0':g>.3?'#d3d9e6':'#b9c3d8';else c=g>.5?'#a9b2c8':'#9aa5be';const z=clamp(1-u/44)+(dd-.5)*.2;if(z>.75)continue;c=mix(c,'#d8d2c4',clamp(z)*.8);p.set(i,y,2,0,0,one(c),0,0,1)}}return p.bake({line:0})};
// the brink itself: a ragged edge of the ground you stand on
const brink=(l,k)=>{const p=new Sculpt(128,34,3),D=l.L.dirt,sd=l.seed%41;for(let i=0;i<128;i++){const X=k*128+i,t=15+(vnoise(X/71,sd)-.5)*13+(vnoise(X/23,sd+4)-.5)*4.5+(vnoise(X/7,sd+8)-.5)*1.8,lp=1.4+vnoise(X/19,sd+2)*1.6,dp=8+vnoise(X/37,sd+6)*8;for(let y=fl(t);y<34;y++){const u=y-t,q=u/dp;if(u<0||q>1||q>.45&&dith(X,y)<(q-.45)*1.9)continue;const st=vnoise(X/5,y*1.6+k)>.63;p.set(i,y,3,0,u<lp?-.35:0,D,u<lp?.45:u<lp+1?-.35:st?-.35:.05-q*.1,0)}}return p.bake({line:0})};
function horizon(l,vw){const c=Game.cam;if(!c||c[1]>HZ*TS+8||l.deep)return;const q=c[0]*FAR,y=HZ*TS,V=view(l);let clear=1;try{const w=Season.at(l);clear=clamp(1.15-w.cloud*1.1-w.rain*3-w.fog*2-w.snow*3-w.dust*3)}catch(e){}
 for(let x=fl(c[0]/64)*64;x<c[0]+vw;x+=64)GL.sprite(sprite('st_sky',sky),x+32,y,{flat:1,sink:0,z:-6.95e4});
 if(clear>.03)GL.sprite(sprite('st_pk'+l.seed%31,()=>peak(l)),rd(c[0]-q*.8+VW*V.m),y-46,{flat:1,sink:0,z:-6.94e4,a:clear});
 for(let k=0;k<8;k++){const x=rd(c[0]-q)+k*PV;if(x<c[0]+vw&&x+PV>c[0])GL.sprite(sprite('st_hl'+l.n+k,()=>hills(l,k)),x+PV/2,y,{flat:1,sink:0,z:-6.93e4})}
 for(let x=fl(c[0]/128)*128;x<c[0]+vw;x+=128)GL.sprite(sprite('st_br'+l.n+'_'+x/128,()=>brink(l,x/128)),x+64,y+15,{flat:1,sink:0,z:-6.92e4})}
// ---------- up and down. One rule: a full-grown plant with a stem that bears you, standing at the foot of a wall, takes you as high as it is, and an arm's length more
const ARM=1.5,STEM=2,GIANT={bough:356,willow:306,pine:452,bottle:318,shroom:326,salt:352,palm:382},DIR=[[0,-1],[1,0],[-1,0],[0,1]];
const isWall=(l,x,y)=>l.in(x,y)&&!!(l.face[y*l.W+x]||l.bank[y*l.W+x]);
// what lies beyond the wall from here in this direction: the first spot to stand on, how much higher it is, how far off the foot was
function beyond(l,x,y,dx,dy,off=2){let k=1;while(k<=off&&!isWall(l,x+dx*k,y+dy*k))k++;if(k>off)return null;const at=k;while(k<40&&isWall(l,x+dx*k,y+dy*k))k++;const X=x+dx*k,Y=y+dy*k;if(!l.in(X,Y))return null;const j=l.I(X,Y);if(l.solid[j]&&!Game.low(l,j)||l.water[j]||l.shut&&l.shut[j])return null;return{x:X,y:Y,rise:l.wall[j]-l.wall[l.I(x,y)],at}}
// how high a plant carries somebody, in tiles. 0: not at all
function bears(l,i){const id=l.live[i];if(!id)return 0;const s0=SP(id);if(!s0||l.age[i]<10||l.age[i]<90&&i!==l.homeI&&l.age[i]<mayAge(s0))return 0;const s=Flora.as?Flora.as(l,i,s0)||s0:s0;if(Flora.shown(l,i,s0)<2||Flora.tier(s.look)<STEM)return 0;const c=l._tn&&l._tn.get(i);return Flora.height(s.look)*(c&&c[1]>=12&&c[2]===id?1.12:1)}
const giants=l=>l.flora&&l.flora.f&&l.flora.f.g||[],tallG=g=>{if(g.log)return 0;const d=(G.day-g.d)*(g.r||1);return d<4?0:(GIANT[g.k]||300)*[0,.72,1,1.24][d<12?0:d<34||!g.old?2:3]/TS};
// other parts add their own holds: GRIP.push((l,x,y,dx,dy,rise)=>tiles), how many tiles up from the foot strong living plant reaches without a gap,
// at the wall whose foot tile is x,y and which lies in direction dx,dy. A vine on the face counts just like a tree beside it
const GRIP=[];
// the plant that would take you up from here, this way
function climbable(l,x,y,dx,dy){let b=null;const X=fl(x),Y=fl(y),put=(px,py,h,g,slow)=>{const B=beyond(l,px,py,dx,dy,g?4:2);if(!B||B.rise<=0||B.rise>h+ARM)return;const d=Math.hypot(px+.5-x,py+.7-y);if(!b||d<b.d)b={...B,px,py,h,d,g,slow}};
 for(let q=-2;q<2;q++)for(let p=-2;p<3;p++)if(l.in(X+p,Y+q)&&l.live[l.I(X+p,Y+q)]&&Math.hypot(X+p+.5-x,Y+q+.7-y)<1.75){const h=bears(l,l.I(X+p,Y+q));if(h)put(X+p,Y+q,h)}
 if(GRIP.length)for(const p of[0,-1,1]){const px=X+(dy?p:0),py=Y+(dx?p:0);if(!l.in(px,py)||isWall(l,px,py))continue;const B=beyond(l,px,py,dx,dy,1);if(!B||B.rise<=0)continue;for(const f of GRIP){const q=f(l,px,py,dx,dy,B.rise),h=q&&q.h||+q||0;if(h+ARM>=B.rise)put(px,py,h,0,q.slow)}}
 for(const g of giants(l))if(Math.hypot(g.x-x,g.y-y)<3.4){const h=tallG(g);if(h)put(fl(g.x),fl(g.y-.1),h,g)}return b}
// a trunk in front of a heap or a vine keeps nobody from it: one goes round it. Up to three tiles from the foot
function climbFar(l,x,y,dx,dy){const C=climbable(l,x,y,dx,dy);if(C)return C;for(let k=1;k<4;k++){const X=x+dx*k,Y=y+dy*k;if(!l.in(X,Y)||isWall(l,X,Y)||l.wall[l.I(X,Y)]!==l.wall[l.I(x,y)])return null;const B=climbable(l,X,Y,dx,dy);if(B&&!B.g)return B}return null}
let cl=null;const climbing=()=>!!cl;
const dismount=l=>{if(typeof Herd!=='undefined'&&Herd.ride)Herd.down(l,1)};
function climb(l,C){dismount(l);const m=G.me,up=C.rise>0;m.go=null;m.vx=m.vy=0;cl={t:0,x0:m.x,y0:m.y,bx:C.px+.5,by:C.py+1.02,x1:C.x+.5,y1:C.y+.8,dx:C.dx,dy:C.dy,r:ab(C.rise),up,i:C.g?-1:l.I(C.px,C.py),d:(.32+ab(C.rise)*.21)*(C.slow||1),l,st:0};Juice.sound('leaf')}
// a slope of mud lets you down anywhere, and only down. So nobody is ever shut out from home
function slide(l,B,dx,dy){dismount(l);const m=G.me;m.go=null;m.vx=m.vy=0;cl={t:0,slide:1,x0:m.x,y0:m.y,x1:B.x+.5,y1:B.y+.8,dx,dy,r:ab(B.rise),d:.22+ab(B.rise)*.065,l,st:0};Juice.sound('dig')}
let push=0,pd=null;
function climbTick(l,dt){const m=G.me;if(cl){if(cl.l!==l||G.deep){cl=null;return}cl.t+=dt;const u=mn(1,cl.t/cl.d),c=cl;let x,y,z=0;m.sw=0;m.mv=false;
  if(c.slide){const e=u*u*(1.4-.4*u);x=lerp(c.x0,c.x1,c.dy?e:u);y=lerp(c.y0,c.y1,e);if(!c.dy)z=Math.sin(u*Math.PI)*.5;if((c.st-=dt)<0){c.st=.06;Juice.dust(x,y,3,l.L.dirt[2])}}
  else{const a=mn(.22,.2/c.d*1.2);if(c.up){if(u<a){const q=smooth(u/a);x=lerp(c.x0,c.bx,q);y=lerp(c.y0,c.by,q)}else{const q=(u-a)/(1-a);if(c.dy<0){x=lerp(c.bx,c.x1,smooth(mx(0,q*3-2)));y=lerp(c.by,c.y1,q)}else{const h=mn(1,q/.72),s=smooth(mx(0,(q-.72)/.28));x=lerp(c.bx,c.x1,s);y=lerp(c.by,c.y1,s);z=c.r*(h-s)}}}
   else{const q=mn(1,u/(1-a));if(c.dy>0){x=lerp(c.x0,c.bx,smooth(mn(1,q*3)));y=lerp(c.y0,c.by,q)}else{const s=smooth(mn(1,q/.28)),h=1-mx(0,(q-.28)/.72);x=lerp(c.x0,c.bx,s);y=lerp(c.y0,c.by,s);z=c.r*mn(s,h)}}
   if((c.st-=dt)<0&&u>a*.8&&u<1-a*.3){c.st=.19;Juice.sound('leaf');Juice.leaves(x,y-z-.5,2,['#2f5530','#4c7a3e','#7aa851','#96bc5c','#b2cf70']);if(c.i>=0)Juice.wob(c.i,1.7)}}
  m.x=x;m.y=y;c.z=z;m.dir=c.dy?1:2;if(c.dx)m.flip=c.dx<0;if(u>=1){cl=null;m.x=c.x1;m.y=c.y1;m.dir=c.slide&&c.dy>0?0:m.dir;Juice.sound('step');Juice.dust(m.x,m.y,c.slide?14:5,l.L.dirt[3]);const i=l.I(m.x,m.y);if(l.solid[i]&&!Game.low(l,i)){const T=nearFree(l,m.x,m.y);if(T)[m.x,m.y]=T}}return}
 if(!l.face||l.deep||typeof Use!=='undefined'&&Use.moving()||Game.busy||UI.open||UI.talking||holding()&&lying()){push=0;return}
 let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);dx+=Input.ax||0;dy+=Input.ay||0;if(ab(dx)<.4&&ab(dy)<.4){push=0;return}const d=ab(dx)>ab(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)],k=d+'';if(k!==pd){pd=k;push=0}
 // only somebody who is really pressing against it
 const X=fl(m.x+d[0]*.5),Y=fl(m.y+(d[1]>0?.35:d[1]<0?-.5:-.1));if(!m.stuck&&!isWall(l,X,Y)){push=0;return}push+=dt;if(push<.16)return;const C=climbFar(l,m.x,m.y,...d);if(C){push=0;return climb(l,{...C,dx:d[0],dy:d[1]})}
 if(push>.34){push=-.3;down(l,d)}}
// from the brink: by the plant that stands below if one does, else sliding
function down(l,d){const m=G.me,x=fl(m.x),y=fl(m.y-.05),B=beyond(l,x,y,d[0],d[1],1);if(!B||B.rise>=0)return false;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const X=B.x+p,Y=B.y+q;if(!l.in(X,Y))continue;let h=bears(l,l.I(X,Y));if(!h&&!l.solid[l.I(X,Y)])for(const f of GRIP){const q=f(l,X,Y,-d[0],-d[1],-B.rise);h=mx(h,q&&q.h||+q||0)};if(h&&h+ARM>=-B.rise){const f=nearFree(l,X+.5,Y+1);if(f){climb(l,{x:fl(f[0]),y:fl(f[1]),rise:B.rise,px:X,py:Y,dx:d[0],dy:d[1]});return true}}}slide(l,B,...d);return true}
const nearFree=(l,x,y)=>{const z=l.wall[l.I(x,y)];for(let r=0;r<4;r++)for(let q=-r;q<=r;q++)for(let p=-r;p<=r;p++){if(mx(ab(p),ab(q))!==r)continue;const X=fl(x)+p,Y=fl(y)+q;if(l.in(X,Y)&&Game.free(l,X,Y)&&l.wall[l.I(X,Y)]===z)return[X+.5,Y+.8]}return null};
// for the mouse, the key and the pad: which way up or down there is right here
const wayHere=(l,ox,oy)=>{const m=G.me;for(const d of DIR){if(ox!==undefined&&(d[0]?Math.sign(ox-m.x)!==d[0]:Math.sign(oy-m.y)!==d[1]))continue;const C=climbFar(l,m.x,m.y,...d);if(C)return{...C,dx:d[0],dy:d[1]}}return null};
// some of the leaves close over whoever climbs: while somebody is in a plant, its picture is drawn once more in front, only a few clusters of it
const zOf=()=>mx(G.me.y+3.2,(cl.by||0)+.4)*TS;let into=null;
const cover=(n,mk)=>{const b=mk();if(!b||!b.c||!b.n)return b;if(!b.cut&&b.sc)Leaves.cut(b,1);const{w,h}=b,c=b.c.data,d=b.n.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;if(d[k+3]===255||vnoise(x/5.5+3,y/4.2)*.8+vnoise(x/2,y/2)*.2<.5)c[k]=c[k+1]=c[k+2]=c[k+3]=d[k]=d[k+1]=d[k+2]=d[k+3]=0}return b};
function weave(on){if(on===!!into)return;if(!on){if(GL.sprite===into.mine)GL.sprite=into.s;if(Atlas.get===into.got)Atlas.get=into.g;into=null;return}
 const w=into={s:GL.sprite,g:Atlas.get,mk:{}};Atlas.get=w.got=function(n,mk){if(n[0]==='p')w.mk[n]=mk;return w.g.call(this,n,mk)};
 GL.sprite=w.mine=function(s,X,Y,o){const r=w.s.call(this,s,X,Y,o);if(cl&&cl.i>=0&&s&&s.h>=36&&ab(X-cl.bx*TS)<15&&ab(Y-(cl.by-.4)*TS)<17&&w.mk[s.name]&&!(o&&(o.canopy||o.flat))){const n='p0stf_'+s.name,f=w.g.call(Atlas,n,()=>cover(n,w.mk[s.name]));if(f)w.s.call(this,f,X,Y,{...o,z:zOf()+2})}return r}}
function climber(l){weave(!!cl&&!cl.slide);if(!cl)return;const m=G.me,s=cl.slide?0:1,f=fl(cl.t*7)%4+1,k=cl.slide?(cl.dy?(cl.dy>0?0:1):2):cl.dy?1:2;const lk=Family.mine(),F=cl.slide?0:f,P=cl.slide?'sit':'lift';GL.sprite(Atlas.get('stc'+(G.self||0)+'_'+(lk.v||0)+(lk.age||'')+(lk.yr||'')+(lk.ad||'')+k+F+P,()=>personArt(lk,k,F,P)),m.x*TS,(m.y-(cl.z||0))*TS+(s&&f%2?-1:0),{flip:k===2&&m.flip,sink:0,flat:1,z:zOf()})}
// only where the wall meets the ground. The great shade is cast by the light itself
const shade=(l,g,K)=>{if(!l.face)return;const{W,N,wall:w,face:F,bank:B}=l;for(let i=W;i<N-W;i++){if(F[i]||B[i])continue;const v=F[i-W]?190:B[i+1]&&w[i+1]>w[i]||B[i-1]&&w[i-1]>w[i]||B[i+W]&&w[i+W]>w[i]?170:0;if(v>g[i]){g[i]=v;K[i]=2}}};
// for measuring only: which ways up stand open today, and what there is of gourds
function ways(l){const o={shelf:0,mouth:0,rim:0,out:0,low:99},W=l.W;if(!l.face)return o;if(!l._out){const m=l._out=new Uint8Array(l.N),q=[l.I(l.pass[0],l.pass[1]+1)];m[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(!m[j]&&!l.solid[j]){m[j]=1;q.push(j)}}}
 const see=(x,y,h)=>{for(const[a,b]of DIR){const B=beyond(l,x,y,a,b,2);if(!B||B.rise<=0)continue;o.low=mn(o.low,mx(0,B.rise-h-ARM));if(B.rise>h+ARM)continue;o.shelf++;if(Math.hypot(B.x-l.mouth[0],B.y-l.mouth[1])<17&&l.wall[l.I(B.x,B.y)]===LEDGE)o.mouth++;if(l.wall[l.I(B.x,B.y)]>=PLAIN)o.rim++;if(l._out[l.I(B.x,B.y)])o.out++}};
 for(let i=W*3;i<l.N-W*3;i++)if(l.live[i]&&(isWall(l,i%W,(i/W|0)-1)||isWall(l,i%W,(i/W|0)-2)||isWall(l,i%W-1,i/W|0)||isWall(l,i%W+1,i/W|0)||isWall(l,i%W-2,i/W|0)||isWall(l,i%W+2,i/W|0)||isWall(l,i%W,(i/W|0)+1)||isWall(l,i%W,(i/W|0)+2))){const h=bears(l,i);if(h)see(i%W,i/W|0,h)}for(const g of giants(l)){const h=tallG(g);if(h)see(fl(g.x),fl(g.y-.1),h)}
 const x=st(l);o.kinds=G.species.length;o.rinds=G.species.filter(s=>s.rind&&s.count>0).length;o.gourds=(x.g||[]).length;o.dry=(x.g||[]).filter(g=>lies(l,g)).length;return o}
// ---------- what care does at the foot of a wall. Leaves cut and left lying round a plant, damp ground and a neighbour of another kind: each morning of that it gains,
// and grows into the next larger form of its kind. The shade of the wall is what makes it reach. No leaves, no gain: this never happens by itself
const STEPS=[2.6,6.4,13];
// a tall kind takes its time: until then it is seen as the young thing it is and carries nobody. In sixths of a day
const YOUNG=13,mayAge=s=>Flora.tier(s.look)<STEM?10:25+mx(0,Flora.height(s.look)-2.4)*YOUNG,young=(l,i,s)=>l.age[i]<(s.use?24:100)&&i!==l.homeI&&!l.can[i]&&v3(l)&&!l.deep&&l.age[i]<mayAge(s);
const stageOf=v=>v>=STEPS[2]?3:v>=STEPS[1]?2:v>=STEPS[0]?1:0;
function tended(l){if(!v3(l)||l.deep)return null;const x=st(l);if(l._tn&&l._tn.src===x.tn)return l._tn;const m=new Map();x.tn=Array.isArray(x.tn)?x.tn:[];for(const q of x.tn)if(Array.isArray(q)&&q[0]>=0&&q[0]<l.N)m.set(q[0],q);m.src=x.tn;Object.defineProperty(l,'_tn',{value:m,configurable:true,writable:true,enumerable:false});return m}
// the larger form: at least as tall as what stands there now
function taller(l,i,s){const m=l._tn||tended(l);if(!m||!m.size)return s;const q=m.get(i);if(!q||q[2]!==(s.id|0))return s;let r=stageOf(q[1]),e=s;if(!r||typeof Forest==='undefined'||!Forest.elder)return s;for(;r>0;r--){const f=Forest.elder(s,r-1);if(f!==s&&Flora.height(f.look)>Flora.height(e.look)){e=f;break}}return e}
// a plant somebody has looked after is not lost in the crowd
const cared=(l,i)=>{const q=l._tn.get(i);return!!q&&q[1]>=1&&q[2]===l.live[i]};
// a wall close by that throws shade here: to the north or at either side, not to the south
const inShade=(l,i)=>{const W=l.W,h=l.wall[i];for(const d of[-W,-2*W,1,2,-1,-2]){const j=i+d;if(j>0&&j<l.N&&(l.face[j]||l.bank[j]||l.wall[j]>h))return true}return false};
// st.ct=[[tile, day it was cut]]. cutAt: may this one be cut today? Not before it is four days old. If so it is noted
const REGROW=3,OLD=22,oldAt=(l,i)=>Tend.on(l)?Tend.full(l,i)+4:OLD;
function cutAt(l,i,ask){if(l.age[i]<oldAt(l,i)&&i!==l.homeI)return false;const x=st(l);x.ct=(Array.isArray(x.ct)?x.ct:[]).filter(q=>Array.isArray(q)&&G.day-q[1]<REGROW&&l.live[q[0]]);if(x.ct.some(q=>q[0]===i))return false;if(ask)return true;x.ct.push([i,G.day]);return true}
function cutDay(l){const x=st(l);if(x.ct)for(const[i,d]of x.ct)if(l.live[i]&&l.age[i]<=22&&G.day-d<REGROW)l.age[i]=mn(l.age[i],4+2*(G.day-d))}
const oneNew=l=>{if(!l.v3||!l.ex)return true;const x=st(l);if(G.day-(x.nw||0)<2)return false;x.nw=G.day;return true};
function tendDay(l){cutDay(l);const m=tended(l),gd=typeof Guild!=='undefined'&&Guild.of(l),w=W_()&&W_().of(l);if(!m||!l.face)return;const W=l.W,lit=gd?gd._lt:new Map(),seen=new Set();
 for(const i of lit.keys()){const damp=mx(l.wet[i],w&&w._M?w._M[i]:0)>.25;
  // leaves on dead ground turn to earth, quicker where it is damp
  if(!l.solid[i]&&!l.water[i]&&!l.floor[i]&&l.soil[i]>.05&&l.soil[i]<Soil.CRUMB+.05)enrich(l,i,damp?.14:.05);
  for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const j=i+a+b*W;if(j>W&&j<l.N-W&&l.live[j])seen.add(j)}}
 for(const i of seen){const id=l.live[i];if(l.age[i]<6||!inShade(l,i))continue;let n=0,k=0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const j=i+a+b*W;if(lit.has(j)&&mx(ab(a),ab(b))<2)n++;const q=l.live[j];if(q&&q!==id&&l.age[j]>5)k=mx(k,gd&&Guild.kind(q).feed>.25?1:.6)}
  const damp=mx(l.wet[i],w&&w._M?w._M[i]:0)>.3,g=(.42+.1*mn(n,3)+(damp?.45:0)+.45*k)*(gd?clamp(Guild.vigour(l,i)/100,.75,1.2):1);let q=m.get(i);if(!q||q[2]!==id){q=[i,0,id];m.set(i,q)}q[1]=+mn(12,q[1]+g).toFixed(2);l.root[i]=mx(l.root[i],200);l.age[i]=mn(250,l.age[i]+rd(g*2.6))}
 for(const[i,q]of m)if(l.live[i]!==q[2])m.delete(i);const x=st(l);x.tn=[...m.values()];m.src=x.tn}
function enrich(l,i,v){l.soil[i]=mn(.7,l.soil[i]+v);const w=W_()&&W_().of(l);if(w&&w._s0)w._s0[i]=mx(w._s0[i],l.soil[i])}
// a cutting put on dead ground is no plant, it is leaves. Three of them make earth. At the foot of a plant by a wall it is leaves too: nothing there is planted over
const LEAF=['#2f5530','#4c7a3e','#7aa851','#96bc5c','#b2cf70'];
function layLeaves(l,i,id){if(typeof Guild==='undefined'||!v3(l)||l.deep||l.solid[i]||l.water[i]||l.plots.has(i)||l.floor[i]||i===l.homeI&&!l.live[i])return false;
 const wall=against(l,i),q=wall&&heaps(l).get(i),put=()=>{Guild.lay(l,i);if(wall)throwOn(l,i);l.dirty=true;Juice.sound('leaf');Juice.leaves(i%l.W+.5,(i/l.W|0)+.8,6,LEAF);return true};
 if(l.live[i])return(q||l.age[i]>5&&(wall||inShade(l,i)))&&i!==l.homeI?put():false;
 if(l.can[i]||l.busy[i]||l.keep[i])return false;const s=id&&SP(id);
 // a heap stays a heap, and where this kind could not live, it is only leaves
 if(q&&q[1]>.9||wall&&s&&Soil.ok(l,i)&&l.miss(i,s)>.25)return put();
 if(Soil.ok(l,i))return false;enrich(l,i,.16);return put()}
// ---------- the heap. Leaves thrown on leaves, at a plant that stands right against a wall: each night they sink together and rot, and the earth there is a little higher.
// One day adds only so much, however many are thrown. st.hp=[[tile, height in tiles, leaves since last morning]]
const HEAP=.5,HTOP=6.5;
function heaps(l){if(!v3(l)||l.deep)return null;const x=st(l);if(l._hp&&l._hp.src===x.hp)return l._hp;const m=new Map();x.hp=Array.isArray(x.hp)?x.hp:[];for(const q of x.hp)if(Array.isArray(q)&&q[0]>=0&&q[0]<l.N&&q[1]>=0)m.set(q[0],q);m.src=x.hp;Object.defineProperty(l,'_hp',{value:m,configurable:true,writable:true,enumerable:false});return m}
const against=(l,i)=>{const x=i%l.W,y=i/l.W|0;let b=null;for(const[a,c]of DIR)if(isWall(l,x+a,y+c)){const B=beyond(l,x,y,a,c,1);if(B&&B.rise>0&&(!b||B.rise<b.rise))b={...B,dx:a,dy:c}}return b};
const keepH=(l,m)=>{const x=st(l);x.hp=[...m.values()];m.src=x.hp};
function throwOn(l,i){const m=heaps(l);if(!m||!against(l,i))return;let q=m.get(i);if(!q){q=[i,0,0];m.set(i,q)}q[2]++;keepH(l,m)}
function heapDay(l){const m=heaps(l);if(!m||!m.size)return;const w=W_()&&W_().of(l);for(const[i,q]of m){const n=q[2],B=against(l,i);if(n){const damp=mx(l.wet[i],w&&w._M?w._M[i]:0)>.3;q[1]=+mn(HTOP,B?B.rise-.4:HTOP,q[1]+mn(HEAP,n*.2)*(damp?1.1:1)).toFixed(2);q[2]=0;enrich(l,i,.1);for(const d of[1,-1,l.W,-l.W]){const j=i+d;if(j>0&&j<l.N&&!l.solid[j]&&!l.water[j]&&!l.floor[j]&&!isWall(l,j%l.W,j/l.W|0))enrich(l,j,.08)}}else if(q[1]<.05)m.delete(i)}keepH(l,m)}
// a slope of old leaves is as good to go up as a tree, and slower
const heapAt=(l,x,y)=>{const m=heaps(l);if(!m||!m.size)return 0;const q=m.get(y*l.W+x);return q&&q[1]>.8?q[1]:0};
GRIP.push((l,x,y)=>{let h=0;const z=l.wall[l.I(x,y)];for(const[a,b]of[[0,0],...DIR])if(l.in(x+a,y+b)&&l.wall[l.I(x+a,y+b)]===z)h=mx(h,heapAt(l,x+a,y+b));return h?{h,slow:1.35}:0});
// low, wide, crumbling: dark earth inside, leaves lying every way over it, brown below and the newest on top. k: half tiles high, g: some are from today
function heapArt(k,v,D,g,dry){const h=8*k,W=rd(26+h*1.9),toe=mn(9,3+k*.7),H=rd(h+toe+5),p=new Sculpt(W+8,H+4,v*13+k),cx=W*(.5+(v%3-1)*.09)+4,L=[['#1c1416','#35241d','#553a26','#7a5834','#9c7a48'],['#241614','#46281c','#6e3e24','#96603a','#b98a58'],['#1e1c16','#38351f','#59532d','#7d7440','#a29a5e'],['#14211a','#23402a','#376034','#578441','#84a854']];if(dry){const d=j=>D.map((_,n)=>D[mx(0,mn(4,n+j))]);L[0]=d(-1);L[1]=D;L[2]=d(-1);L[3]=D}
 const S=v*7.3+k*3.1,side=x=>{const d=x+.5-cx;return ab(d)/(d<0?cx-3:W+5-cx)};
 // how high the heap is above its foot here, and where its foot lies: nearer in the middle, further back at the ends
 const top=x=>{const u=mn(1,side(x)),b=Math.pow(1-Math.pow(u,1.75),1.45);return h*b*(.8+.3*vnoise(x/8+S,4))+2.4*vnoise(x/3.1+S,9)*(1-u)},foot=x=>{const u=mn(1,side(x));return H-toe*(1-Math.sqrt(1-u*u*.96))-2*vnoise(x/5+S,21)};
 for(let x=2;x<W+6;x++){if(side(x)>=1)continue;const f=foot(x),t=f-top(x),sl=(top(mn(W+5,x+3))-top(mx(3,x-3)))/6;for(let y=fl(t);y<=f;y++){const q=(y-t)/mx(1,f-t);p.set(x,y,4+q*5,clamp(-sl*.55,-.7,.7),clamp(-.35+q*.75,-.5,.45),q>.8?D:L[0],(vnoise(x/4+S,y/3)-.5)*1.1-.35)}}
 // leaves from the top down, so that the lower ones lie over the feet of the upper ones
 const n=dry?0:rd(W*(h+toe)*.075)+8,o=[];for(let q=0;q<n;q++){const u=hash2(q*3+v,k*5+1),x=4+u*W,f=foot(x),t=f-top(x),w=Math.pow(hash2(q*7+k,v+13),1.15);if(side(x)>=.98)continue;o.push([x,t+(f-t)*w,w,q])}o.sort((a,b)=>a[1]-b[1]);
 for(const[x,y,w,q]of o){const c=hash2(q,v*3+2),e=hash2(q*11,k+7),fresh=g&&w<.42&&c<.62||w<.16&&c<.35,m=fresh?L[3]:c<.34?L[0]:c<.62?L[1]:c<.86?L[2]:D,a=(e-.5)*2.3,l=2.2+e*2.4+(k>4?.8:0),s=hash2(q,v+31)<clamp(.5+(x-cx)/W*1.3,.12,.88)?1:-1,X=x+Math.cos(a)*l*s,Y=y+Math.sin(ab(a))*l*.55+.6;p.stroke([[x,y],[(x+X)/2,(y+Y)/2-.7],[X,Y]],1.25+e*.5,.5,m,{z:12+y*.2,t:(c*7%1-.5)*.8+(1-w)*.45-w*.2})}
 if(dry)for(let q=0;q<W*(h+toe)*.05;q++){const x=4+hash2(q*3+v,k)*W,u=hash2(q*7,v+k);if(side(x)>=.97)continue;const f=foot(x),t=f-top(x),y=t+1+(f-t-1)*u,c=hash2(q,v+9),z=c>.86?2:1;for(let a=0;a<=z;a++)p.px(rd(x)+a,rd(y),D[c>.5?3:2]);for(let a=0;a<=z;a++)p.px(rd(x)+a,rd(y)+1,D[c>.3?1:0])}
 // what rolled off lies round the foot
 for(let q=0;q<7+k*2;q++){const x=clamp(rd(cx+(hash2(q*5+v,k)-.5)*W*1.06),1,W+5),y=rd(mn(H+2,foot(clamp(x,3,W+5))+hash2(q,v+4)*4)),m=q%4?L[q%3]:g?L[3]:D;p.px(x,y,m[2]);p.px(x+1,y,m[q%2?3:1]);if(q%3===0)p.px(x+1,y-1,m[3])}
 return p.bake({line:0})}
function drawHeaps(l,see,D){const m=heaps(l);if(!m)return;for(const[i,q]of m){const x=i%l.W,y=i/l.W|0;if(!see(x,y,8))continue;const h=q[1]+mn(.3,q[2]*.05),k=mx(1,mn(12,rd(h*2)));if(h<.12&&!q[2])continue;const B=q[3]!==undefined?null:against(l,i),v=i%5,s=sprite('st_hp'+l.n%5+'.'+k+'.'+v+(q[2]?'g':''),()=>heapArt(k,v,D,q[2]>0));GL.sprite(s,(x+.5+(B?B.dx*.45:0))*TS,(y+(B&&B.dy>0?1.5:1.1))*TS+3,{sink:0,band:5,z:(y+.25)*TS,gy:(y+.8)*TS})}}
// ---------- the land's work, in pieces. Something that yields is run a little in every frame; if the player sleeps, travels or the game is kept, the rest of it is done at once
const WQ=[];let wf=null,flushing=0;
const working=()=>WQ.length>0;let wat='';const mark=m=>{wat=typeof m==='string'?m:Object.keys(m).slice(0,2).join()};const what=()=>WQ.length?(Array.isArray(WQ[0])?'fn':'')+wat+WQ.length:'';
function soon(g){WQ.push(g)}
function piece(){const g=WQ[0],l=wf&&wf.g===g?wf.l:null;if(Array.isArray(g)){WQ.shift();g.forEach(f=>f());return}
 // what the step keeps in mind between two pieces must not leak into what the player does meanwhile
 if(l){l._wild=wf.w;l._mp=wf.m}const r=g.next();if(r.done){if(WQ[0]===g)WQ.shift();wf=null;return}if(r.value)wf={g,l:r.value};if(wf){const l=wf.l;wf.w=l._wild;wf.m=l._mp;l._wild=0;l._mp=null}}
function flush(){if(flushing)return;flushing=1;try{while(WQ.length)piece()}finally{flushing=0}}
function pieces(ms){if(!WQ.length||flushing)return;const t=performance.now();try{do piece();while(WQ.length&&performance.now()-t<ms)}catch(e){console.warn('work',e);WQ.shift();wf=null}lastW=performance.now()-t}
// the maps go to the picture between two pieces of work, not after each and not in a frame that already worked long
let lastW=0,shown=0;const mayShow=()=>{shown++;if(WQ.length&&(lastW>9||shown<8)&&shown<24)return false;shown=0;return true};
// one breath of the land, as its parts have laid it over one another: water, season, earth, plants, wind, company. Says each time which land it is about
function*stepG(l,b=1){if(!l.v3||l.deep||!l.waterG||typeof Water==='undefined'||!Water.of(l)){l.step(b);return}const k=G.land!==l?3:1;const gr=l.grass0&&!Game.demo&&l.grass0(),b0=b;const over=function*(g){let r;while(!(r=g.next()).done)yield l;return r.value};
 b*=yield*over(l.waterG(k));if(l.ex&&l.ex.season&&typeof Season!=='undefined')b*=Season.vigor(l);yield*over(l.earthG(k));yield l;l._wild=1;yield*over(l.baseG(b));yield l;Soil.gust(l,b);l._wild=0;yield l;if(l.guildWork)l.guildWork();if(gr){yield l;yield*over(l.grassG(b0));l.count()}}
// whoever stands behind something that grows is seen: stem and trunk open round them like the leaves do, a clean gap and no mesh. a[k-1]: 1 leaves step aside, 2 all of it does
if(typeof GL!=='undefined'){const fx=GL.fx;GL.fx=(a,k,s,X,Y,o)=>{if(fx)fx(a,k,s,X,Y,o);const m=G.me;if(!m||o.canopy||Game.demo||climbing()||!GL.see||!GL.see[3])return;const n=s.name;if(a[k-1]===1){a[k-1]=2;return}
 const z=o.z===undefined?Y:o.z,my=m.y*TS;
 // and a low spreading thing, when it hangs before their face
 // plants stay whole when you are behind them, always: your outline shows through instead
 if(!n||n[0]!=='f'||n[1]!=='o'||n[2]!=='_'||n[3]!=='t'&&n[3]!=='r')return;if(z>my+1&&ab(X-m.x*TS)<s.w/2+9&&Y-my<260)a[k-1]=2}}

// keeping the game: the maps are written out beforehand, one a frame, and the save finds them ready
function*warm(){for(const l of G.lands)for(const n of['live','age','root','worn','water','soil']){if(l[n])Game.pack(n==='soil'?soilOut(l):l[n]);yield}}
const keepSoon=()=>{soon(warm());soon([()=>Game.save()])};
// ---------- the runner. The walls are far from the bed and nobody says so. From the fourth day the first plant sends a shoot over the bare ground, and it goes where the light is:
// to the wall that leads out by the cheapest way, up it, on over the shelf to the next. It takes its time. Whoever plants with purpose is long gone before it is up;
// whoever only plants and sleeps has a way out by the seventh week. Kept in x.rn = {s: day it began, p: tiles, w: walls [from, to, rise, dx, dy], g: how far it has come}
const RUN=7,ARRIVE=21,TOP=47;
const outOf=l=>{if(l._out)return l._out;const W=l.W,m=l._out=new Uint8Array(l.N),q=[l.I(l.pass[0],l.pass[1]+1)];m[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(!m[j]&&!l.solid[j]){m[j]=1;q.push(j)}}return m};
function*trailG(l){const W=l.W,s0=l.homeI,out=outOf(l),c=new Float32Array(l.N).fill(1e9),pr=new Int32Array(l.N).fill(-1),B=[[s0]];c[s0]=0;let end=-1,n=0;const put=(j,v,i)=>{if(v<c[j]){c[j]=v;pr[j]=i;const k=v|0;(B[k]=B[k]||[]).push(j)}};yield;
 for(let k=0;k<B.length&&end<0;k++){const q=B[k];if(!q)continue;for(let h=0;h<q.length;h++){const i=q[h];if((c[i]|0)<k)continue;if(out[i]){end=i;break}if(++n%1500===0)yield;const x=i%W,y=i/W|0;for(const[a,b]of DIR){const j=i+a+b*W;if(j<W*2||j>l.N-W*2)continue;
  if(isWall(l,j%W,j/W|0)){if(l.solid[i]||l.floor[i]||l.keep[i]||b>0)continue;const Q=beyond(l,x,y,a,b,1);if(Q&&Q.rise>0&&Q.rise<=9)put(l.I(Q.x,Q.y),c[i]+Q.rise*8+(Q.rise>6?400:20)+(b?0:25),i)}
  else if(!l.solid[j]&&!l.water[j])put(j,c[i]+1+hash2(j%W>>2,j/W>>2)*.6,i)}}B[k]=null}
 const p=[],w=[];if(end<0)return;for(let i=end;i>=0;i=pr[i]){p.unshift(i);const f=pr[i];if(f<0)break;const a=i%W-f%W,b=(i/W|0)-(f/W|0),m=ab(a)+ab(b);if(m>1){for(let k=1;k<m;k++)p.unshift(i-(a?Math.sign(a)*k:Math.sign(b)*k*W));w.unshift([m,l.wall[i]-l.wall[f],Math.sign(a),Math.sign(b),f])}}
 for(const q of w){const a=p.indexOf(q[4]);q[4]=a+q[0];q[0]=a;const t=q.splice(4,1)[0];q.splice(1,0,t)}
 const x=st(l);if(!x.rn)x.rn={s:G.day,p,w,g:0};l._rn=null}
// how far each step counts: a wall as much as it is high
function runOf(l){const r=l.ex&&l.ex.st&&l.ex.st.rn;if(!r)return null;let v=l._rn;if(v&&v.r===r)return v;const n=r.p.length,W=l.W,c=new Float32Array(n),X=new Float32Array(n),Y=new Float32Array(n),near=new Uint8Array(n).fill(9);for(const[a,b]of r.w)for(let k=0;k<n;k++)near[k]=mn(near[k],k<a?a-k:k>b?k-b:0);
 for(let k=1;k<n;k++){const w=r.w.find(q=>k>q[0]&&k<=q[1]);c[k]=c[k-1]+(w?w[2]/(w[1]-w[0]):1)}
 for(let k=0;k<n;k++){const z=mn(4,near[k],k,n-1-k);let sx=0,sy=0,m=0;for(let q=-z;q<=z;q++){sx+=r.p[k+q]%W;sy+=r.p[k+q]/W|0;m++}const e=mn(1,z/4)*1.5+.16;X[k]=sx/m+.5+(vnoise(k/4.3,l.seed%97)-.5)*e;Y[k]=sy/m+.6+(vnoise(k/3.7,l.seed%89+7)-.5)*e}
 v=l._rn={r,c,X,Y,T:c[n-1],F:r.w.length?c[r.w[0][0]]:c[n-1],foot:new Map(r.w.map(q=>[r.p[q[0]],q]))};return v}
function runDay(l){if(!l.face||!l.pass)return;const x=st(l);// it only goes on for a day on which you watered the plant it comes from
 if(!Tend.fed(l,l.homeI,true)){x.mis=(x.mis||0)+1;return}const cd=G.day-(x.mis||0);if(!x.rn){if(cd>=RUN&&l.live[l.homeI])soon(trailG(l));return}
 const v=runOf(l),r=v.r,g0=r.g;if(r.g>=v.T)return;if(r.g<v.F)r.g=mn(v.F,r.g+clamp((v.F-r.g)/mx(1,mx(ARRIVE,r.s+16)-cd),2,11));else r.g=mn(v.T,r.g+clamp((v.T-r.g)/mx(1,mx(TOP+l.seed%6,r.s+26)-cd),.4,6));r.g=+r.g.toFixed(2);
 // where it comes over a brink it takes root, if its kind can live there
 for(const w of r.w){const j=r.p[w[1]];if(g0<v.c[w[1]]&&r.g>=v.c[w[1]]&&!l.live[j]&&!l.solid[j]&&l.live[l.homeI]){enrich(l,j,.3);if(Soil.ok(l,j)&&l.miss(j,SP(l.live[l.homeI]))<.25){l.live[j]=l.live[l.homeI];l.age[j]=12;l.root[j]=120;l.dirty=true}}}}
// it holds like any other plant that stands against a wall
GRIP.push((l,x,y,dx,dy,rise)=>{const v=runOf(l);if(!v)return 0;let w=null;for(const q of v.r.w){const i=v.r.p[q[0]],X=i%l.W,Y=i/l.W|0;if(q[3]===dx&&q[4]===dy&&ab(X-x)<(dy?2:3)&&ab(Y-y)<(dy?3:2)&&l.wall[i]===l.wall[l.I(x,y)])w=q}if(!w)return 0;const a=v.c[w[0]];return v.r.g<=a?0:{h:mn(w[2],v.r.g-a),slow:1.15}});
const VINE=[['#1b2a20','#2c4a2c','#477038','#6c9a48','#9cc462'],['#20301f','#375a2e','#5a8a3c','#86b450','#b8da76']],STEMC=['#2a1d1c','#4a3426','#6e5236','#94744a','#b8986a'];
// one step of it. a: which way, in sixteenths; v: which one; t: 0 grown, 1 young, 2 the tip
function runArt(a,v,t){const p=new Sculpt(30,30,v*7+a),A=a/16*TAU,ca=Math.cos(A),sa=Math.sin(A),R=t===2?6:9.5,b=(hash2(v,a)-.5)*5,at=u=>[15+ca*R*u-sa*b*(1-u*u),15+sa*R*u+ca*b*(1-u*u)],L=VINE[t?1:0];
 const pts=[];for(let k=0;k<=6;k++)pts.push(at(k/3-1));if(t<2)for(const[x,y]of pts)p.set(rd(x),rd(y)+2,0,0,0,STEMC,-2,0,1);p.stroke(pts,t===0?1.1:.7,t===2?.4:t===0?1:.6,t?L:STEMC,{z:3});
 const n=t===2?2:t===1?4:5;for(let k=0;k<n;k++){const u=-.9+1.8*(k+.5)/n,s=k%2?1:-1,[x,y]=at(u),g=A+s*(1.1+hash2(k,v)*.6)-.25*sa,l=(t===2?2.6:t?4:5.2)*(.75+hash2(v+3,k)*.5);p.stroke(p.curve(x,y,g,l,s*-.5,4),t===2?.9:1.7,0,L,{leaf:1,z:6+k,t:(hash2(k,v+9)-.5)*.9})}
 if(t===2){const[x,y]=at(1);p.stroke(p.curve(x,y,A,5,3.6*(v%2?1:-1),6),.6,.35,L,{z:8,t:.8})}return p.bake({line:0})}
function drawRun(l,see){const v=runOf(l);if(!v)return;const g=v.r.g,n=v.c.length;for(let k=0;k<n-1&&v.c[k]<=g;k++){const x=(v.X[k]+v.X[k+1])/2,y=(v.Y[k]+v.Y[k+1])/2;if(!see(x,y,2))continue;const d=g-v.c[k],t=d<1.2?2:d<7?1:0,a=rd(Math.atan2(v.Y[k+1]-v.Y[k],v.X[k+1]-v.X[k])/TAU*16+16)%16,q=(k*7+l.seed)%3;GL.sprite(sprite('st_rn'+a+'.'+q+t,()=>runArt(a,q,t)),x*TS,y*TS+15,{flat:1,sink:0,z:-6.5e4+k*.01})}}
// ---------- what grows close to a wall wants up it: it leans that way, its first tendril feels for a hold, its leaves gather at the foot. l._ln: tile > [dx, dy, how far off]
function*leanG(l){const m=new Map(),W=l.W;for(let i=W*3;i<l.N-W*3;i++){if(i%9000===0)yield;if(!l.live[i]||l.age[i]<7)continue;const x=i%W,y=i/W|0;for(const[a,b]of[[0,-1],[1,0],[-1,0]]){const k=isWall(l,x+a,y+b)?1:isWall(l,x+2*a,y+2*b)?2:0;if(k&&l.wall[l.I(x+a*k,y+b*k)]>=l.wall[i]){m.set(i,[a,b,k]);break}}}l._ln=m}
if(typeof GL!=='undefined'){const fx=GL.fx;GL.fx=(a,k,s,X,Y,o)=>{if(fx)fx(a,k,s,X,Y,o);const l=G.land;if(!l||!l._ln||!l._ln.size||s.flex!==1||o.flat||o.canopy||G.deep)return;const q=l._ln.get(fl(Y/TS-.2)*l.W+fl(X/TS));if(!q)return;if(q[0])a[k-10]+=q[0]*(q[2]<2?.17:.1);else a[k-11]*=q[2]<2?1.13:1.06}}
function tendril(h,v){const p=new Sculpt(16,h+6,v+3),L=VINE[1],pts=[];for(let k=0;k<=7;k++)pts.push([8+Math.sin(k*1.15+v*2)*(1.2+v%2),h+4-k/7*h]);p.stroke(pts,.8,.4,L,{z:3});for(let k=1;k<h/4;k++){const u=k/(h/4),q=pts[mn(7,rd(u*7))],s=k%2?1:-1;p.stroke(p.curve(q[0],q[1],-1.57+s*1.2,3.2-u,s*.4,3),1.1,0,L,{leaf:1,z:5,t:.3})}const e=pts[7];p.stroke(p.curve(e[0],e[1],-1.57,4,(v%2?1:-1)*4,5),.5,.3,L,{z:6,t:.8});return p.bake({line:0})}
// what climbed here once: dry strands that still hang from some brinks, out of reach
const oldOnes=l=>{if(l._dv)return l._dv;const o=l._dv=[],W=l.W;for(let x=6;x<W-6;x+=5)for(let y=6;y<l.H-6;y++){const i=y*W+x;if(l.solid[i]||!l.face[i-W])continue;const B=beyond(l,x,y,0,-1,1);if(!B||B.rise<4||B.rise>7||hash2(x+l.seed%53,y)<.72)continue;if(o.some(q=>Math.hypot(q[0]-x,q[1]-y)<13))continue;o.push([x,B.y,B.rise])}return o};
function strands(r,v){const h=rd(r*TS*(.42+hash2(v,r)*.18)),p=new Sculpt(34,h+10,v+11),D=['#2b2020','#4b382e','#715844','#9a7d5e','#c4a884'];const n=3+v%2;for(let k=0;k<n;k++){const x0=17+(k-(n-1)/2)*5+(hash2(k,v)-.5)*4,l=h*(k===v%n?1:.35+hash2(v,k+3)*.45),pts=[];for(let q=0;q<=9;q++)pts.push([x0+(vnoise(q/2.2,k*5+v)-.5)*7*q/9,2+l*q/9]);p.stroke(pts,1,.35,D,{z:3+k,t:(hash2(k,v+5)-.5)*.6});for(let q=1;q<9;q++)if(hash2(q+k*9,v)>.45){const s=hash2(q,k+v)>.5?1:-1,e=pts[q];p.stroke(p.curve(e[0],e[1],1.57-s*.9,3+hash2(v+q,k)*4,s*.5,3),.55,.25,D,{z:4,t:.2})}}return p.bake({line:0})}
function drawReach(l,see,D){if(!l.face)return;for(const[x,y,r]of oldOnes(l))if(see(x,y,8)){const v=(x*3+y)%7;GL.sprite(sprite('st_dv'+r+'.'+v,()=>strands(r,v)),(x+.5)*TS,(y+1)*TS+strandH(r,v)+4,{flat:1,sink:0,z:-6.8e4})}
 if(!l._ln)return;const H=heaps(l);for(const[i,q]of l._ln){const x=i%l.W,y=i/l.W|0;if(q[2]>1||!see(x,y,2)||!l.live[i])continue;const k=mn(3,fl((l.age[i]-7)/8)),v=i%4,h=[5,9,14,20][k];GL.sprite(sprite('st_td'+k+v,()=>tendril(h,v)),(x+.5+q[0]*.62)*TS+(v-1.5)*2,(y+(q[1]?.05:.75))*TS+2,{flat:1,sink:0,z:-6.6e4});
  if(l.age[i]>26&&!(H&&H.has(i)))GL.sprite(sprite('st_hp'+l.n%5+'.1.'+i%5,()=>heapArt(1,i%5,D,false)),(x+.5+q[0]*.45)*TS,(y+1)*TS,{flat:1,sink:0,z:-6.55e4})}}
const strandH=(r,v)=>rd(r*TS*(.42+hash2(v,r)*.18));
// ---------- by the ledge the wind sweeps dry earth together against the rock, a little more each day, and something small uses them to get up. Nobody says a word
const hareArt=f=>{const p=new Sculpt(16,14,3),H=['#1d1820','#352b33','#54454a','#7d6a68','#b3a096'];p.px(f?1:2,f?7:9,'#efe6d6',0,{z:30});p.px(f?0:1,f?7:9,'#efe6d6',0,{z:30});if(f){p.stroke([[3,8],[8,6],[12,6]],2.3,1.8,H,{z:4});p.stroke([[3,9],[0.5,11]],1,.6,H,{z:3});p.stroke([[11,7],[14,9.5]],.8,.5,H,{z:3});p.stroke([[12,5],[9,2]],.8,.5,H,{z:6,t:-.3});p.px(13,5,'#1c1418',0,{z:20})}else{p.ball(6,9,3.6,3.2,H,{z:4});p.ball(10.5,6.5,2.2,2,H,{z:6,t:.2});p.stroke([[10,5],[9,1.2]],.8,.5,H,{z:7,t:-.2});p.stroke([[11,5],[11.2,1]],.8,.5,H,{z:5,t:-.6});p.stroke([[9,10],[10,12]],.8,.7,H,{z:7});p.px(11,6,'#1c1418',0,{z:20})}return p.bake()};
let hop=null,hopT=9;
function drawDrift(l,see,D){if(!l.pod||!l.face)return;const n=G.day-3,sd=l.side<0?-1:1;if(n<0||G.sprig)return;const k=mn(5,1+(n>>1)),x=l.pod[0]+DRIFT[0]*sd,y=l.pod[1]+DRIFT[1];if(!see(x,y,8))return;GL.sprite(sprite('st_hd'+l.n%5+'.'+k,()=>heapArt(k,2,D,false,1)),x*TS,y*TS,{sink:0,band:5,z:(y-.2)*TS,gy:y*TS});
 if(k<2)return;const T=G.time;if(!hop){if(T>hopT||hopT-T>90){hopT=T+45+rnd()*40;if(G.hour>6&&G.hour<19&&Math.hypot(G.me.x-x,G.me.y-y)>2.6)hop={t:T}}return}
 const h=k*.5,P=[[-4.4,.7,0],[-3,.45,0],[-1.7,.2,0],[-.2,0,h*.75],[1.3,-.1,DRIFT[2]],[2.7,-.3,DRIFT[2]],[4.4,-.6,DRIFT[2]]],u=(T-hop.t)/.62,i=fl(u);if(i>=P.length-1){hop=null;return}const f=u-i,q=clamp((f-.42)/.58),a=P[i],b=P[i+1],s=smooth(q),z=lerp(a[2],b[2],s)+Math.sin(q*Math.PI)*(.55+mx(0,b[2]-a[2])*.3),X=x+lerp(a[0],b[0],s)*sd,Y=y+lerp(a[1],b[1],s);GL.sprite(sprite('st_hr'+(q>0&&q<1?1:0),()=>hareArt(q>0&&q<1?1:0)),X*TS,Y*TS,{s:1.25,flip:sd<0,lift:z*TS,sink:0,flat:1,z:(y+.6)*TS+i,gy:Y*TS})}
const DRIFT=[-4.6,.5,2.2];
// ---------- where somebody was when the game was kept, and back to there. p = {l, x, y, c: [cave, level] | v: ruin | h: home, b: the way out}
const posNow=()=>{const m=G.me,s=G.deep;if(!m||!G.land||G.sprig)return null;const r=n=>+(+n).toFixed(2),p={x:r(m.x),y:r(m.y)};if(climbing()||Space.to||Game.busy)p.q=1;if(!s)return p;p.b=G.back?[r(G.back[0]),r(G.back[1])]:null;if(s.shaft){p.q=1;p.c=[Cave.scene?Cave.scene.id:Cave.mouthV(G.land)||0,Cave.levels(G.land)-1]}else if(s.cave&&!s.hall)p.c=[s.id,s.k];else if(s.v)p.v=s.v.id;else if(s.hm){p.h=s.hm.id;const b=Space.stack[0];if(b)p.b=[r(b.x),r(b.y)]}else p.o=1;return p};
// can one walk there from where one comes in, and is nobody waiting there
function safeAt(s,a,b){if(!s.in(b[0],b[1]))return false;const W=s.W,g=s.I(b[0],b[1]),q=[s.I(a[0],a[1])],n=new Uint8Array(s.N);if(s.solid[g]||s.water[g]||s.cave&&typeof Cave!=='undefined'&&!Cave.stand(s,b[0],b[1]))return false;for(const f of s.foes||[])if(Math.hypot(f[0]-b[0],f[1]-b[1])<7)return false;n[q[0]]=1;for(let h=0;h<q.length;h++){if(q[h]===g)return true;for(const d of[1,-1,W,-W]){const j=q[h]+d;if(j>=0&&j<s.N&&!n[j]&&!s.solid[j]){n[j]=1;q.push(j)}}}return false}
function resume(p){const l=G.land,m=G.me;if(!p||!l||!v3(l)||G.sprig)return;const free=(x,y)=>l.in(x,y)&&Game.free(l,fl(x),fl(y-.1)),put=(x,y)=>{if(free(x,y)){m.x=x;m.y=y;return true}if(!l.in(x,y))return false;const f=nearFree(l,x,y);if(!f)return false;[m.x,m.y]=f;return true};
 const inside=p.c||p.v!==undefined||p.h!==undefined||p.o;if(!inside){put(p.x,p.y);return}
 if(p.b)put(p.b[0],p.b[1]);G.back=[m.x,m.y];
 try{if(p.h!==undefined){const h=typeof Homes!=='undefined'&&Homes.get(p.h);if(!h)return;const s=Homes.room(h),a=[s.pl.dx+.5,s.pl.dy+.05],b=!p.q&&!s.solid[s.I(p.x,p.y)]?[p.x,p.y]:a;Space.enter(s,...b)}
  else if(p.v!==undefined){const v=l.vaults&&l.vaults.find(q=>q.id===p.v);if(!v)return;const s=Ruins.drop(l,v),a=[s.drop[0],s.drop[1]];Cave.go(s,...(!p.q&&safeAt(s,a,[p.x,p.y])?[p.x,p.y]:a))}
  else if(p.c){const s=Cave.level(l,p.c[0]||0,p.c[1]||0),a=Cave.foot(s);Cave.go(s,...(!p.q&&safeAt(s,a,[p.x,p.y])?[p.x,p.y]:a))}else return;
  if(Space.to)Space.dim=1}catch(e){console.warn('back',e);Space.to=null;Space.dim=0;G.deep=null}}
// ---------- the plant in your hands
const hands=()=>!!(G.tools&&!G.deep&&v3(G.land)),own=k=>!G.tools||!!G.tools[k];
const holding=()=>!!(G.sprig&&!G.deep&&v3(G.land)),takes=(l,i)=>!l.solid[i]&&!l.water[i]&&!l.can[i]&&!l.busy[i]&&!l.keep[i]&&!l.plots.has(i)&&!l.live[i]&&!l.floor[i]&&(typeof Soil==='undefined'||l.soil[i]>=Soil.CRUMB);
function lift(){const l=G.land;if(!v3(l)||G.sprig)return;l.live[l.homeI]=0;l.age[l.homeI]=0;l.root[l.homeI]=0;Seeds.of(l)[l.homeI]=0;dry(l);soften(l);l.dirty=true;G.sprig=1;G.tip='hold';G.tipT=0;l.count()}
function plant(i){const l=G.land,x=i%l.W,y=i/l.W|0,s=st(l);if(!takes(l,i))return false;G.sprig=0;donT=G.time;l.live[l.homeI]=0;l.homeI=i;l.plantAt=[x,y];s.home=i;l.live[i]=G.species[0].id;l.age[i]=2;l.root[i]=255;const w=W_();if(w&&w.lay)w.lay(l,i);else if(typeof Soil!=='undefined')Soil.lay(l);l.soil[i]=mx(l.soil[i],.6);l.flow();l.count();l.dirty=true;Juice.dust(x+.5,y+.9,14,l.L.dirt[1]);Juice.sound('plant');G.tip=l.rain?'bed':'water';UI.sig='';UI.bar();UI.help();if(!Game.manual)setTimeout(()=>Game.save(),60);return true}
let noT=-9,donT=-9;const hard=(x,y)=>{Juice.dust(x,y,3,G.land.L.dirt[3]);if(G.time-noT>4){noT=G.time;say('Too hard here.')}};
// the nearest tile that would take it, within r steps
const near=(x,y,r=1.6)=>{const l=G.land;let b=-1,bd=r;for(let c=-2;c<3;c++)for(let a=-2;a<3;a++){const X=fl(x)+a,Y=fl(y)+c;if(!l.in(X,Y))continue;const i=l.I(X,Y),d=Math.hypot(X+.5-x,Y+.6-y);if(d<bd&&takes(l,i)){bd=d;b=i}}return b};
// ---------- waking on the ground. The ache: dim edges that beat, sight that will not hold still, slow legs. It takes most of a minute to go
let lie=null,ache=0,fog=null,fk='';const LIE=6.6,ACHE=16,CLEAR=14,lying=()=>!!(lie!==null&&v3(G.land)&&!G.deep&&G.time-lie<LIE&&G.time>=lie);
// up again, and for a moment a hand goes to the head. The first step ends it
let upT=null,wkT=null;const aching=()=>{if(upT===null||!G.me||!v3(G.land)||G.deep)return'';if(G.me.mv||!holding()){upT=null;return''}const u=G.time-upT;return u>=0&&u<6.4?'ache'+(u<.25||u>6.1?0:u%1.7<1.1?1:2):''};
function wake(){const l=G.land,m=G.me;m.x=l.wake[0]-.4;m.y=l.wake[1]+.9;m.vx=m.vy=0;m.dir=0;Game.cam=null;lie=wkT=G.time;ache=ACHE;pain(0)}
function pain(dt){if(ache<=0&&!fog)return;ache=mx(0,ache-dt);const u=ache/ACHE,b=Math.pow(mx(0,Math.sin(G.time*3.9)),6)+.45*Math.pow(mx(0,Math.sin(G.time*3.9-.75)),6),q=GL.q===undefined?2:GL.q,/* flat on the ground nothing is clear yet; it comes back while you get up */low=wkT===null?0:Math.pow(clamp(1-(G.time-wkT-1)/CLEAR),1.5)*14,blur=low>.2||q>0?Math.round((low+(q>0?Math.pow(u,1.5)*2+b*u*.8:0))*4)/4:0,o=Math.round((u*.42+b*u*.26)*25)/25,k=blur+'.'+o;if(k===fk&&ache>0)return;fk=k;const c=$('#g');if(!fog){fog=el('div','ache');c.after(fog)}c.style.filter=blur?'blur('+blur+'px)':'';fog.style.opacity=o;if(ache<=0){c.style.filter='';fog.remove();fog=null;fk=''}}
// ---------- what your hands do: cup water, pour it, plant, pick, dig with your fingers
let dg={i:-1,n:0};const NEED=()=>G.tools?G.tools.shovel?1:G.tools.scrap?3:5:1;
const rockAt=(l,o)=>l.props.find(p=>p.rock&&fl(p.x)===o.x&&fl(p.y-.01)===o.y),swing=t=>{G.me.sw=t;G.me.swT=G.time},belt=()=>{UI.sig='';UI.bar()},dirt=n=>{if(!CARRY_DIRT)return;G.inv.dirt=mn(99,(G.inv.dirt||0)+n);if(G.tools&&!(G.tools.scrap||G.tools.shovel))G.inv.dirt=0};
const digs=(l,o,rk)=>{const i=o.i;return!(l.plots.has(i)||i===l.homeI&&!(l.n&&typeof Drain!=='undefined'&&Drain.on())||l.can[i]||l.water[i]||(l.solid[i]||l.busy[i])&&!rk)};
// would the metal or the shovel dig here? Then the cross is brown. A grown plant is picked from, not dug up
const digAt=(l,o)=>G.tool==='shovel'&&!l.deep&&l===G.land&&v3(l)&&!(G.cup>0)&&(own('shovel')||own('scrap'))&&Clicks.plant(o,l)<0&&!Game.thing(o)&&digs(l,o,rockAt(l,o))&&!bottom(l,o,rockAt(l,o));
// the scraps lying about where one woke: gone for good once somebody has dug under them
const junkGone=(l,s,k,X,Y)=>{if((s.jk||0)>>k&1)return true;const w=W_();if(!w||!w.depth)return false;for(const u of[-.7,0,.7])for(const v of[-.7,0]){const a=fl(X+u),b=fl(Y+v);if(l.in(a,b)&&(w.depth(l,l.I(a,b))>0||l.water[l.I(a,b)])){s.jk=(s.jk||0)|1<<k;Juice.dust(X,Y,8,l.L.dirt[1]);return true}}return false};
// the bottom: only bare ground, where nothing is left to take away
const bottom=(l,o,rk)=>{const w=W_(),i=o.i;if(rk||!w||!w.bottom||l.live[i]||!w.bottom(l,o.x,o.y))return false;const m=heaps(l),q=m&&m.get(i);return!(q&&q[1]>.3)&&!l.finds.some(f=>f.trail&&f.x===o.x&&f.y===o.y)};
function dig(o,need,first){const l=G.land,i=o.i,x=o.x+.5,y=o.y+.7,rk=rockAt(l,o);if(!digs(l,o,rk))return;if(first)dg.end=-1;if(bottom(l,o,rk)){if(dg.end===i)return;dg={i,n:0,end:i};swing(.36);Juice.sound('dink',0,x,y);Juice.shake(.8);Juice.dust(x,y,3,l.L.dirt[2]);return}swing(need>3?.5:.36);if(dg.i!==i)dg={i,n:0,end:-1};dg.n++;if(l.finds.some(f=>f.trail&&f.x===o.x&&f.y===o.y)&&dg.n>=need){dg.n=0;return Finds.dig(o.x,o.y)}Juice.sound('dig');Juice.dust(x,y,need>3?4:8,l.L.dirt[0]);
 {const m=heaps(l),q=m&&m.get(i);if(q&&q[1]>.3&&dg.n>=need){dg.n=0;q[1]=+mx(0,q[1]-1).toFixed(2);q[2]=0;keepH(l,m);dirt(1);Juice.sound('crumble');l.dirty=true;return belt()}}
 if(rk){rk.hit=G.time;if(need<=3&&typeof Knock!=='undefined')Knock.hit({k:'stone',x:rk.x,y:rk.y-.2,p:rk},l,'axe');if(need>3||dg.n<need*3)return;dg.n=0;l.props.splice(l.props.indexOf(rk),1);l.solid[i]=0;l.ok=0;(l.gone=l.gone||[]).push(i);Juice.sound('crumble');Juice.dust(x,y,16,l.L.dirt[2]);dirt(1);return belt()}
 if(dg.n<need)return;dg.n=0;const w=W_();if(l.live[i]){l.live[i]=0;l.count()}if(w&&w.dug)w.dug(l,o.x,o.y);dirt(1);Juice.shake(.5);Juice.dust(x,y,9,l.L.dirt[1]);l.dirty=true;belt()}
function pile(o){const l=G.land,i=o.i;if(!CARRY_DIRT||!(G.inv.dirt>0)||l.solid[i]||l.can[i]||l.live[i]||l.plots.has(i)||l.busy[i])return;const w=W_();if(w&&w.piled&&w.piled(l,o.x,o.y)===false)return;swing(.25);G.inv.dirt--;Juice.sound('dig');Juice.dust(o.x+.5,o.y+.7,10,l.L.dirt[2]);l.dirty=true;belt()}
// water comes before planting and shaking: a tap anywhere on the spring you see cups some, whatever the hand holds, and with water in the hands the next tap pours it, also over a grown plant
const WETS=['seed','hand','trim','','axe','wood'];
function wetAt(o){const l=G.land,w=W_();if(!o||!w||!w.scoop||!w.springAt||!G.tools||G.deep||!v3(l)||!WETS.includes(G.tool)&&!w.hands())return null;const q=(x,y)=>({x,y,i:l.I(x,y),wx:x+.5,wy:y+.6,wet:1});if(w.hands())return l.water[o.i]&&!(w.depth(l,o.i)>0)||l.solid[o.i]?null:q(o.x,o.y);if(l.water[o.i])return q(o.x,o.y);if(l.live[o.i]||l.plots.has(o.i))return null;const pl=G.tool==='seed'||G.tool===''?curSeed()||G.inv.trims.length:G.tool==='trim'?G.inv.trims.length:0;if(pl&&(G.tool!==''||takes(l,o.i)))return null;let b=null,bd=9;for(let v=-1;v<4;v++)for(let u=-1;u<2;u++){const X=o.x+u,Y=o.y+v;if(!l.in(X,Y)||!l.water[l.I(X,Y)]||!w.springAt(l,X,Y))continue;const a=Math.abs(o.wx-X-.5),c=o.wy-Y-.5,d=Math.hypot(a,c);if(a<.95&&c>-2.8&&c<.8&&d<bd){bd=d;b=q(X,Y)}}return b}
function wetDo(q){const w=W_(),l=G.land;if(w.hands()){if(!l.water[q.i]||w.depth(l,q.i)>0){swing(.25);w.pour(q.x,q.y)}}else if(w.scoop(q,1,1))swing(.3)}
// true: the hands have done something, or there was nothing to do
function bare(o,first){const l=G.land,w=W_(),i=o.i,at=w&&w.scoop?null:Math.hypot(o.x-l.spring[0],o.y-l.spring[1])<1.5;
 if(first){if(w&&w.scoop){if(w.hands()){if(!l.water[i]){swing(.25);w.pour(o.x,o.y);return true}}else if(!(curSeed()&&!l.water[i]&&takes(l,i))&&!(l.live[i]&&Seeds.ripe(l,i))&&w.scoop(o,1,1)){swing(.3);return true}}
  else if(at){G.cup=1;swing(.3);Juice.sound('fill');return true}else if(G.cup){G.cup=0;swing(.25);l.wet[i]=1;if(l.plots.has(i))Plant.water(o.x,o.y);for(let k=0;k<7;k++)Juice.drop(o.x+rnd(),o.y+.4+rnd()*.5);l.dirty=true;return true}}
 if(l.water[i])return true;if(l.live[i]||(curSeed()||G.inv.trims.length)&&takes(l,i))return false;if(w&&w.hands&&w.hands())return true;if(first&&curSeed()&&!l.solid[i]&&!l.busy[i]&&!l.plots.has(i)&&typeof Soil!=='undefined'){const y=Soil.why(l,i);if(y)say(y)}if(typeof Care!=='undefined'&&Care.still(l,o))return true;dig(o,5,first);return true}
const size=()=>{if(!G.tools)return;const n=G.tools.can?G.canMax||10:G.gourd?G.gourd.n:0;G.tools.gourd=G.gourd?1:0;G.maxWater=n;G.water=mn(G.water||0,n)};
function gotTool(k){if(k==='can')return;if(G.tools)G.tools[k]=G.tools[k]||1;size();belt();const s=UI.slots.find(q=>q.k===({scrap:'shovel',gourd:'can'}[k]||k));if(s){G.tool=s.k;belt();UI.name(s.t)}}
// ---------- what comes later
const WHEN=.45,MANY=8;
// ---------- gourds. Now and then a plant changes so that its fruit swells and grows a rind, sooner where it is dry, and its children mostly keep that.
// Nobody sees to it that it happens. The fruit lies at the foot of the plant, and if the ground is dry enough it turns hard and hollow
const rind=(s,dry)=>{if(s.rind!==undefined)return s.rind;const p=s.parent&&s.parent!==s.id&&SP(s.parent),h=k=>hash2(s.id*7+k,(s.look.seed|0)%997+k*3);let q=0;if(s.id>1&&h(1)<(/pumpkin/.test(s.look.form)?.4:.07+.13*dry))q={n:2+fl(h(2)*3.4),w:h(3)};if(!q&&p&&p.rind&&h(4)<.8)q={n:clamp(p.rind.n+rd(h(2)*2-1),2,6),w:clamp(p.rind.w+(h(3)-.5)*.4)};return s.rind=q};
const cold=l=>{try{return Season.at(l).temp<-1}catch(e){return false}};
function gourds(l){const x=st(l),o=x.g||(x.g=[]),first={},c=[];for(let i=0;i<l.N;i++){const id=l.live[i];if(!id)continue;const s=G.species[id-1];if(!s)continue;if(s.rind===undefined&&!first[id])first[id]=1,rind(s,clamp((l.need[0][i]-.4)*2.5));if(s.rind&&l.age[i]>10&&o.length<5&&rnd()<.12&&i!==l.homeI)c.push([i,s])}
 for(const[i,s]of c){if(o.length>=5)break;const a=[l.W,l.W+1,l.W-1,1,-1].map(k=>i+k).find(j=>j>0&&j<l.N&&!l.solid[j]&&!l.water[j]&&!o.some(g=>g.x===j%l.W&&g.y===(j/l.W|0)));if(a!==undefined)o.push({x:a%l.W,y:a/l.W|0,n:s.rind.n,w:s.rind.w,a:0,r:0})}
 for(const g of o){const i=l.I(g.x,g.y);const v=l.wet[i];if(g.a<4&&v>.9)g.r++;else g.a+=v>.5?.75:1;if(g.a>=4&&g.w<.35&&v>.55&&cold(l))g.r=99}x.g=o.filter(g=>g.r<6);
 if(G.gourd&&G.water>0&&G.gourd.w<.45&&cold(l)&&rnd()<.35){G.gourd=null;G.water=0;size();belt();Juice.sound('break')}}
const lies=(l,g)=>g.a>=4;
const flood=l=>{const W=l.W,o=new Uint8Array(l.N),q=[l.I(l.pod[0],l.pod[1]+1.2)];o[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(j<0||j>=l.N||o[j]||l.solid[j]||l.water[j]||l.can[j])continue;o[j]=1;q.push(j)}return o};
function site(l,x0,y0,w,h,min,max,others,gap,seed){const see=flood(l),r=new Rng(seed),hx=l.homeI%l.W,hy=l.homeI/l.W|0;let best=null;for(let t=0;t<1400;t++){const a=r.next()*TAU,d=min+r.next()*(max-min),x=rd(hx+Math.cos(a)*d*1.15),y=rd(hy+Math.sin(a)*d);if(!l.in(x+x0-1,y+y0-2)||!l.in(x+x0+w,y+y0+h+1)||x<6||x>l.W-7)continue;let bad=0;for(let b=0;b<h&&!bad;b++)for(let c=0;c<w;c++){const j=l.I(x+x0+c,y+y0+b);if(l.solid[j]||l.can[j]||l.water[j]||l.busy[j]||l.keep[j]||l.plots.has(j)||l.parts.has(j)||j===l.homeI)bad=1}if(bad||!see[l.I(x,y+1)])continue;const D=mn(99,...others.map(q=>Math.hypot(q[0]-x,q[1]-y)));if(D<gap)continue;const q=r.next()*4-d*.06-ab(l.low[l.I(x,y)]-.6)*3;if(!best||q>best[0])best=[q,x,y]}return best&&[best[1],best[2]]}
const taken=l=>{const x=st(l),o=[[...l.pod],[...l.spring],...(l.sink?[[...l.sink]]:[]),[l.wake[0],l.wake[1]],[l.pass[0],l.pass[1]]];for(const k in x.at)o.push(x.at[k]);if(x.sc)o.push([...x.sc]);for(const h of G.homes||[])if(h.land===l.n)o.push([h.x,h.y-2]);return o};
// put everything that is out where it belongs. Safe to run again, and run once after loading
// the first cave of the third land leads to the room with the radio, as the first one at home leads to the picture house. A cave somebody has already been down keeps its place
function first3(l){if(l.n!==2||l.mouthV!==undefined||!v3(l)||!l.mouth||!l.vaults||!l.vaults.length)return;const x=st(l),m=l.vaults.find(v=>v.th==='museum');if(m&&(x.rv||!(x.sk||[]).length&&!l.vaults.some(v=>v.dig||v.seen||v.done))){x.rv=1;l.mouthV=m.id}}
function sync(l){if(!v3(l))return;const x=st(l),kp=(X,Y,w,h,sol)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(l.in(X+a,Y+b)){const i=l.I(X+a,Y+b);l.keep[i]=1;if(sol)l.solid[i]=1;if(l.live[i]&&i!==l.homeI)l.live[i]=0}};
 if(x.wk)l.wake=[...x.wk];
 if(x.home!==undefined){l.homeI=x.home;l.plantAt=[x.home%l.W,x.home/l.W|0]}
 if(x.at.timber){l.timber=[...x.at.timber];if(!l.props.some(p=>p.st==='timber'))l.put('st_trunk',l.timber[0]+.5,l.timber[1]+1,{v:l.n%5,b:[4,1],st:'timber'})}
 if(l.n===0&&l.mouth&&l.vaults&&l.vaults.length)l.mouthV=(l.vaults.find(v=>v.th==='cinema')||l.vaults[0]).id; x.sk=x.sk||[];first3(l);l.sunk=x.sk;for(const q of x.sk)kp(q.x-4,q.y-3,9,7);
 if(x.lit)l.fire=[...l.hearth];l._vx=0;l.hugKey=null;l.dirty=true}
const begun=()=>!!(G.lore&&G.lore.seen&&Object.keys(G.lore.seen).length)||(G.lands||[]).some(l=>(l.vaults||[]).some(v=>v.seen||v.done));
const named=l=>{if(l.n===0)l.name=begun()?l.L.name:'Nowhere you know'};
const light=l=>{const x=st(l);if(x.lit)return;x.lit=1;l.fire=[...l.hearth];Juice.sound('fire');Juice.sparks(l.fire[0],l.fire[1]-.4,16,'#ffb35a');l.dirty=true};
const fuel=l=>(G.inv.wood>0||G.gear&&G.gear.axe||Object.values(G.pantry||{}).some(n=>n>0))&&!st(l).lit;
const scrapUp=l=>l.n===0&&G.tools&&!G.tools.scrap&&!G.tools.shovel&&!G.sprig&&!!st(l).sc;
// about forty paces from the bed: a small yard of fallen rock, closed by three tall stones, and in it a deep hole with the flat piece of metal.
// Only this opens it: 1 east, 1 east, 2 south, 1 north, 3 aside. No push in there can spoil it: all seven states lead to the metal. The stones are too tall to jump on.
//   . . # # # # . . . .      M the metal, 1 2 3 the stones
//   . . # # # # # # # .
//   . . # # . M # # # .
//   . . 1 . . 3 . # # .
//   . # # 2 . . . # # .
//   . # # . . . . # # #
//   . # # # # # # . . .
const YARD=[[-3,-2,4,5],[1,-1,2,2],[3,-1,2,0],[-3,0,2,1],[1,0,3,3],[2,1,2,4],[-4,2,2,2],[2,2,2,6],[-4,3,2,0],[2,3,3,5],[-4,4,3,3],[-1,4,3,1]],TALL=[[-3,1,1],[-2,2,3],[0,1,0]];
// the first ring, for gardens where the metal was taken out of it
// Found once for each garden and kept (x.sc); a garden where the metal is already in the bag has none
const CROP=[[-3,-3,3,2],[0,-4,4,5],[-5,-1,2,1]],SMALL=[[3,-2,1],[4,0,3],[-4,1,0],[3,2,2]],TURNED=[[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[0,1],[1,1]],THROWN=[[-2,0],[-2,1],[2,1]];
function cropSpot(l){const[px,py]=l.pod,m=G.me,to=l.mouth?Math.atan2(l.mouth[1]-py,l.mouth[0]-px):0,c=[];for(const d of[40,37,43,34,47])for(let k=0;k<36;k++){const a=to+(k%2?1:-1)*(k+1>>1)*TAU/36;c.push([rd(px+Math.cos(a)*d),rd(py+Math.sin(a)*d)])}
 const free=(x,y)=>{for(let b=-5;b<6;b++)for(let a=-6;a<7;a++){if(!l.in(x+a,y+b))return false;const i=l.I(x+a,y+b);if(l.solid[i]||l.wall[i]||l.water[i]||l.live[i]||l.plots.has(i)||l.can[i]||l.busy[i]||l.keep[i]||l.floor[i]||l.bed&&l.bed[i])return false}return!l.finds.some(f=>Math.hypot(f.x-x,f.y-y)<6)&&!(l.vaults||[]).some(v=>Math.hypot(v.x-x,v.y-y)<8)&&!(G.homes||[]).some(h=>h.land===l.n&&Math.hypot(h.x-x,h.y-y)<9)&&Math.hypot(m.x-x,m.y-y)>7};
 for(const[x,y]of c){if(!free(x,y))continue;const p=Game.path(l,px,py+1.6,x+.5,y+2.6,1.2),e=p&&p[p.length-1];if(e&&Math.hypot(e[0]-x-.5,e[1]-y-2.6)<1.6)return[x,y]}return null}
// put the stones and the hole there, once
function yard(l,[X,Y]){const w=W_(),s=w&&w.of&&w.of(l);for(const[a,b,v]of TALL){const i=l.I(X+a,Y+b);l.ex.bld.push({i,v,r:v,q:1});l.solid[i]=1}if(s){s._dug.set(l.I(X,Y),{d:4,f:0});s._seen=0}l._bs=null}
// a garden that still has the first, open ring of stones with the metal in it: it becomes the closed yard
function closeRing(l,x){const[X,Y]=x.sc,w=W_(),s=w&&w.of&&w.of(l),at=new Set(SMALL.map(([a,b])=>l.I(X+a,Y+b)));if(Math.hypot(G.me.x-X,G.me.y-Y)<9)return;for(let b=-2;b<6;b++)for(let a=-4;a<5;a++){const i=l.I(X+a,Y+b);if(l.solid[i]&&!at.has(i)||l.water[i]||l.live[i]||l.plots.has(i))return}
 for(const i of at)l.solid[i]=0;l.ex.bld=l.ex.bld.filter(b=>!at.has(b.i));if(s){for(const[a,b]of TURNED)s._dug.delete(l.I(X+a,Y+b));for(const[a,b]of THROWN)s._up.delete(l.I(X+a,Y+b))}yard(l,x.sc);x.sb=2}
const cropped=new WeakSet;function crop(l){if(cropped.has(l)||l.n!==0||!v3(l)||l.deep||l!==G.land||!l.ex||!l.ex.bld||!G.tools)return;const x=st(l),own_=G.tools.scrap||G.tools.shovel;cropped.add(l);
 if(!x.sc){if(own_)return;const c=cropSpot(l);x.sc=c||[fl(l.wake[0]+2.9),fl(l.wake[1]+1.7)];x.sb=c?2:0;if(c)yard(l,c)}else if(x.sb===1&&!own_)closeRing(l,x);
 if(x.sb){const[X,Y]=x.sc;l.fell=l.fell||[];for(const[a,b,s,v]of x.sb===2?YARD:CROP){l.fell.push({x:X+a,y:Y+b,s,v});for(let q=0;q<(s>3?2:1);q++)for(let k=0;k<s;k++)l.solid[l.I(X+a+k,Y+b+q)]=1}if(x.sb===2&&!own_)l.keep[l.I(X,Y)]=1}l.ok=0;l.dirty=true}
// may one take it? Only when one can walk up to it from here: never across a stone or a corner
const wayIn=(l,c)=>{const m=G.me,x=c[0]+.5;for(const[a,b]of[[0,1.7],[-1,.7]]){const q=Game.path(l,m.x,m.y,x+a,c[1]+b,.4),e=q&&q[q.length-1];if(q&&q.length<5&&(e?Math.hypot(e[0]-x-a,e[1]-c[1]-b)<.5:Math.hypot(m.x-x-a,m.y-c[1]-b)<.8))return true}return false};
// the hole it lies in: deep, with thrown-out earth round the edge
const pitArt=D=>{const w=16,h=15,p=new Sculpt(w,h,7);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(x+.5-w/2)/(w/2),b=(y+.5-h/2)/(h/2),d=Math.hypot(a,b)+(vnoise(x/3+3,y/3)-.5)*.2;if(d>.98)continue;if(d>.8)p.px(x,y,D,(b<0?0:1)+(hash2(x,y)>.75?1:0),{z:4});else p.px(x,y,d>.62&&b<0?'#5a3428':d>.45?'#3a2020':'#22121a',0,{z:4})}return p.bake({line:0})};
// it catches the light: a slow gleam, a star that opens and shuts, now and then a spark. It can be seen from far off
const starArt=k=>{const p=new Sculpt(15,15,3),r=1+k;for(let a=-r;a<=r;a++){const c=Math.abs(a)<r*.45?'#ffffff':'#fff1b8';p.px(7+a,7,c,0,{e:.9});p.px(7,7+a,c,0,{e:.9})}if(k>1)for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])p.px(7+a,7+b,'#fff1b8',0,{e:.9});return p.bake({line:0})};
let spk=0;function shine(l,c,t){const X=(c[0]+.5)*TS,Y=(c[1]+.8)*TS,g=Math.sin(t*2.2)*.5+.5;GL.sprite(sprite('pit'+l.n%5,()=>pitArt(l.L.dirt)),X,Y+3,{sink:0,flat:1,z:Y-14});GL.sprite(sprite('plateS',A.plateS),X,Y+1,{sink:0,flat:1,z:Y-2,mul:[.76+.18*g,.76+.18*g,.79+.2*g]});const u=t*.55%1,k=u<.36?Math.round(Math.sin(u/.36*Math.PI)*3):0,n=fl(t*.55)%3;if(k)GL.sprite(sprite('star'+k,()=>starArt(k)),X+[-3,3,-2][n],Y+[-1,-4,2][n],{sink:0,flat:1,z:1e6,glow:1});if(G.hour<6||G.hour>18.5)GL.light(X,Y-6,34,[1,.9,.62],.2+.2*g,0);
 if(G.time>spk){spk=G.time+.5+rnd()*.7;Juice.bit({x:c[0]+.2+rnd()*.6,y:c[1]+.6,z:.3+rnd()*.5,vx:(rnd()-.5)*.3,vy:0,vz:.7+rnd()*.5,g:.4,c:rnd()<.5?'#fff6d0':'#ffd97a',w:1,l:.9+rnd()*.5,e:1})}}
// ---------- the parts the game asks
const S={first3,I_:{ease,leads,clearAt,open,tiles,rock,fallen,dust},hop:v=>{hopT=v===undefined?-1:v},posNow,resume,pieces,old:()=>!!(G.lands&&G.lands[0]&&!G.lands[0].v3),runOf,runDay,trailG,oldOnes,kinds:KINDS,building:()=>wanting>0,mayShow,keepSoon,heapArt,what2:()=>wat,what,mark,soon,flush,working,stepG,cutAt,oneNew,ways,heaps,heapAt,against,layLeaves,tended,taller,inShade,stOf:st,mouth:l=>mouthOf(l),missFast,packed,unpacked,soilOut,soilIn,gen,relief,walls,shade,climbable,bears,beyond,isWall,climbing,GRIP,climb,wayHere,down,SIZE,HALF,begun,hid,sunk,holding,lift,plant,takes,near,wake,aching,lying:()=>lying()||!!cl,flood,sync,gotTool,own,dig,digAt,A,LINES,EARTH,
 hold:()=>holding(),calm(){lie=upT=wkT=null;ache=.001;pain(1)},
 bag(o){if(holding())o.unshift({g:'To plant',t:'A small plant',ic:sprite('sprig',A.sprig),d:'One leaf. It wants soft ground.'});if(CARRY_DIRT&&G.inv.dirt>0)o.push({g:'To build with',t:'Dirt',n:G.inv.dirt,ic:sprite('dirt'+G.land.n%5,()=>A.dirt(G.land.L.dirt)),d:'It is dirt. You can put it down again.',hold(){G.tool='dirt'}});if(G.tools&&G.tools.scrap)o.push({g:'To dig with',t:'A flat piece of metal',ic:sprite('plate',A.plate),d:'A number is stamped under it. 41.',hold(){G.tool='shovel'}})},
 // the belt holds only what you have
 belt(o){const T=G.tools,q=[];for(const x of o){if(!T)q.push(x);else if(x.k==='shovel'){if(T.shovel)q.push(x);else if(T.scrap)q.push({...x,ic:sprite('plate',A.plate),t:'A flat piece of metal'})}else if(x.k==='can'){if(T.can)q.push(x);else if(T.gourd)q.push({...x,ic:sprite('gourd'+(G.gourd?G.gourd.n:3)+2,()=>A.gourd(G.gourd?G.gourd.n:3,2)),t:'A gourd'})}else if(x.k==='snips'){if(T.snips)q.push(x)}else if(x.k==='seed'){if(curSeed())q.push(x)}else q.push(x)}if(CARRY_DIRT&&G.inv.dirt>0&&!G.deep&&v3(G.land))q.push({k:'dirt',ic:sprite('dirt'+G.land.n%5,()=>A.dirt(G.land.L.dirt)),t:'Dirt',n:G.inv.dirt});return q},
 init(){tie();dg={i:-1,n:0};if(G.time>5)ache=0;for(const l of G.lands||[])if(v3(l)){st(l);named(l);sync(l);if(G.sprig&&l===G.land&&l.live[l.homeI]){l.live[l.homeI]=0;l.count()}if(!l.live[l.homeI]&&!G.sprig&&!Game.demo&&l===G.land&&!(typeof Drain!=='undefined'&&Drain.hold(l))){l.live[l.homeI]=G.species[0].id;l.age[l.homeI]=mx(12,l.age[l.homeI]);l.root[l.homeI]=255;l.count()}}},
 thing(o,l){if(!v3(l))return null;const x=st(l),n=(a,b,w,h)=>ab(o.wx-a)<w&&o.wy>b-h&&o.wy<b+.5;
  {const c=scrapUp(l)&&st(l).sc;if(c&&n(c[0]+.5,c[1]+.6,.9,.9))return{t:'scrap',own:S,x:c[0]+.5,y:c[1]+.8,name:'A flat piece of metal'}}
  if(G.tools)for(const g of x.g||[])if(lies(l,g)&&n(g.x+.5,g.y+.8,.7,1))return{t:'gourd',own:S,g,x:g.x+.5,y:g.y+1,name:''};
  if(l.back&&n(l.back[0]+.5,l.back[1]+.5,3,3))return{t:'back',own:S,x:l.back[0]+.5,y:l.back[1]+1,name:''};
  if(isWall(l,o.x,o.y)&&!cl){const C=wayHere(l,o.wx,o.wy);if(C&&Math.hypot(C.px+.5-o.wx,C.py+.5-o.wy)<C.rise+2)return{t:'climb',own:S,C,x:C.px+.5,y:C.py+1,name:''}}
  if(n(l.pass[0]+.5,l.pass[1]+.5,3,3))return{t:'pass',own:S,x:l.pass[0]+.5,y:l.pass[1]+1,name:'A way through'};
  if(fuel(l)&&n(l.hearth[0],l.hearth[1],1,1.2))return{t:'hearth',own:S,x:l.hearth[0],y:l.hearth[1]+.8,name:'A ring of stones'};
  if(l.timber&&!(typeof Homes!=='undefined'&&Homes.mine())&&n(l.timber[0]+.5,l.timber[1]+1,2.2,1.8)&&typeof Build!=='undefined')return{t:'crates',own:Build,x:l.timber[0]+.5,y:l.timber[1]+1.9,name:'A grey trunk',sub:'Enough for a house. '+(G.inv.clay<Build.need?'Needs '+Build.need+' clay':'Build it here')};return null},
 do(T){const l=G.land;if(T.t==='hearth')light(l);else if(T.t==='pass'){if(!(typeof Ways!=='undefined'&&Ways.pass(l))){l.awake=true;Game.gate()}}else if(T.t==='back'){if(!(typeof Ways!=='undefined'&&Ways.home(l)))Game.travel(G.lands[l.n-1])}else if(T.t==='climb')climb(l,T.C);else if(T.t==='scrap'&&!wayIn(l,st(l).sc)){if(!(S.wk>G.time)){S.wk=G.time+.5;Juice.sound('dink',2,T.x,T.y)}}else if(T.t==='scrap'){l.keep[l.I(...st(l).sc)]=0;Juice.sound('pick',2);gotTool('scrap')}else if(T.t==='gourd'){const x=st(l),old=G.gourd;x.g=x.g.filter(g=>g!==T.g);if(old)x.g.push({...old,x:T.g.x,y:T.g.y,a:9,r:0});G.gourd={n:T.g.n,w:T.g.w};G.water=0;Juice.sound('pick',3);gotTool('gourd')}},
 morning(l){if(!v3(l))return;l.finds=l.finds.filter(f=>f.trail);if(G.sprig){soften(l);l.dirty=true;return}const x=st(l),goal=l.goal||.5;
  gourds(l);tendDay(l);heapDay(l);runDay(l);soon(leanG(l));
  // the ground sinks: in later lands once halfway, then once more for each place that has been found, days apart. In the first land the hillside has the first way in
  if(l.vaults&&l.vaults.length){first3(l);x.sk=x.sk||[];const k=x.sk.length,V=l.vaults,m0=l.mouthV,p=k?V.find(q=>q.id===x.sk[k-1].v):m0!==undefined&&V.find(q=>q.id===m0),v=V.find(v=>v.id!==m0&&!x.sk.some(q=>q.v===v.id));if(p&&p.dig>=3&&!x.out['v'+p.id])x.out['v'+p.id]=G.day;
   if(v&&(p?G.day-(x.out['v'+p.id]||1e9)>=6:l.part>=goal*WHEN||l.pop>=MANY||l.pop>3&&G.day>11)){const a=k||!l.sink?site(l,-4,-3,9,7,30,80,taken(l),16,l.seed+G.day):l.sink;if(a&&Math.hypot(a[0]-G.me.x,a[1]-G.me.y)>22&&oneNew(l)){x.sk.push({x:a[0],y:a[1],v:v.id,d:G.day});sync(l)}}}
  if(!x.at.timber&&l.pop>14){const a=site(l,-3,-1,7,3,12,26,taken(l),7,l.seed+G.day);if(a&&Math.hypot(a[0]-G.me.x,a[1]-G.me.y)>20&&oneNew(l)){x.at.timber=a;x.out.timber=G.day;sync(l)}}
  if(x.fs){x.fs=0;if(l.live[l.homeI])Seeds.of(l)[l.homeI]=Seeds.of(l)[l.homeI]&~7|3}
  if(G.tip){if(l.live[l.homeI]&&l.age[l.homeI]<10)l.age[l.homeI]=10;Seeds.of(l)[l.homeI]=2;x.fs=1;G.tip=0;UI.help()}},
 tick(l,dt){if(l===G.land&&l.face&&!l._ln&&!G.sprig&&!G.deep){l._ln=new Map();soon(leanG(l))}pieces(GL.q?3.5:5);pain(dt);if(G.gourd&&G.gourd.w<.3&&G.water>0)G.water=mx(0,G.water-dt*.012);if(v3(l)&&l===G.land&&!G.deep)climbTick(l,dt);if((S.kt=(S.kt||0)-dt)<0){S.kt=.15;S.sign&&S.sign()}const g=G.land;if(!v3(g)||l!==g)return;const x=st(g);if(lie!==null&&G.time-lie>=LIE){lie=null;upT=G.time}
  if(G.sprig){G.tipT=(G.tipT||0)+dt;if(G.tipT>16&&!S.told){S.told=1;UI.help()}return}
  if(!g.live[g.homeI]&&!(typeof Drain!=='undefined'&&Drain.hold(g))){g.live[g.homeI]=G.species[0].id;g.root[g.homeI]=255;g.age[g.homeI]=mx(12,g.age[g.homeI]);g.count()}
  if(G.tip==='water'&&(g.wet[g.homeI]>.3||g.rain)){G.tip='bed';UI.help()}if(G.tip==='bed'){const e=G.hour>17.5||G.hour<5;if(e!==S.eve){S.eve=e;UI.help()}}
  if((S.t=(S.t||0)-dt)>0)return;S.t=1;crop(g);named(g);if(!x.lit&&(G.people||[]).some(p=>p.land===g.n&&p.id!==G.self&&!p.dead))light(g)},
 draw(l,w){if(!v3(l))return;const D=l.L.dirt,{x0,x1,y0,y1,t}=w,see=(x,y,q=9)=>x>x0-q&&x<x1+q&&y>y0-q&&y<y1+q,x=st(l),m=G.me,q=l.n%5;
  const[px,py]=l.pod;if(see(px,py)){GL.sprite(sprite('den'+q+(l.side<0?1:0)+l.seed%3,()=>den(l.seed%3,D,l.side<0)),px*TS,(py+1)*TS+2,{sink:0,solid:1,band:26,z:(py-.7)*TS,gy:(py+.4)*TS})}
  GL.nest=[px,py+1.4,1];if(see(px,py))GL.sprite(sprite('denfoot',denFoot),(px+(l.side<0?-.3:.3))*TS,(py+1)*TS-13,{sink:0,band:20,z:(py-.7)*TS-1,gy:(py+1)*TS-14});
  if(l.n===0&&x.sc&&see(...x.sc)&&G.tools&&!G.tools.scrap&&!G.tools.shovel){shine(l,x.sc,t)}
  if(l.n===0&&see(...l.wake)){const[X,Y]=l.wake;GL.sprite(sprite('dust',()=>scrap('dust',D,1)),X*TS,Y*TS+14,{flat:1,sink:0,z:-7e8});for(const[k,a,b]of[[2,1.7,-.2],[1,-2.1,.7]])if(!junkGone(l,x,k,X+a,Y+b+.1))GL.sprite(sprite('bit'+k,()=>scrap(k,D,k+1)),(X+a)*TS,(Y+b)*TS+4,{sink:0,z:(Y+b)*TS-6,gy:(Y+b)*TS-6})}
  if(typeof Cave==='undefined'&&l.sink&&sunk(l)&&see(...l.sink))GL.sprite(sprite('sink'+q,()=>A.sink(l.seed%3,D)),(l.sink[0]+.5)*TS,(l.sink[1]+.5)*TS+52,{flat:1,sink:0,z:-8e8});
  for(const g of x.g||[])if(see(g.x,g.y)){const k=mx(2,mn(g.n,1+g.a)),d=g.a<2?0:g.a<5?1:2;GL.sprite(sprite('gourd'+k+d,()=>A.gourd(k,d)),(g.x+.5)*TS,(g.y+.9)*TS,{sink:0})}
  if(fuel(l)&&see(...l.hearth))GL.sprite(sprite('hearth',()=>A.hearth(D)),l.hearth[0]*TS,l.hearth[1]*TS,{sink:0});
  walls(l,x0,x1,y0,y1);drawRun(l,see);drawReach(l,see,D);drawDrift(l,see,D);drawHeaps(l,see,D);climber(l);if(l.face)(l.far||horizon)(l,GL.w);for(const c of l.fell||[])if(see(c.x,c.y,6))GL.sprite(sprite('st_f'+l.n+'_'+c.v+'_'+c.s,()=>fallen(l,c.v,c.s)),(c.x+c.s/2)*TS,(c.y+(c.s>3?2:1))*TS+3,{sink:0,solid:1,z:(c.y+(c.s>3?1.6:.7))*TS});
  for(const P of[l.pass,l.back])if(P&&see(...P))for(const s of[-1,1])GL.sprite(sprite('st_ps'+l.n+s,()=>fallen(l,s>0?4:2,s>0?4:3)),(P[0]+.5+s*3.1)*TS,(P[1]+1)*TS,{sink:0,z:(P[1]+.6)*TS});
  let hnd=null;if(lying()){const u=G.time-lie;hnd=typeof Rest==='undefined'?(GL.sprite(sprite('lie'+(u<2.1?0:1),()=>personArt(Family.mine(),0,0,u<2.1?'sleep':'sit')),m.x*TS+(u<2.1?-20:0),m.y*TS,{rot:u<2.1?Math.PI/2:0,sink:0,z:m.y*TS+1,flat:1}),[m.x*TS,m.y*TS-6]):Rest.body(m.x,m.y,1-clamp((u-4.7)/1.7)*clamp((u-4.7)/1.7)*(3-2*clamp((u-4.7)/1.7)),u<4)}
  if(holding()&&!Game.busy&&!cl){const L_=lying(),f=m.flip?-1:1,b=m.mv?(fl(m.step)%2?-1:0):0;GL.sprite(sprite('sprig',A.sprig),L_?hnd[0]:m.x*TS+(m.dir===2?7*f:0),L_?hnd[1]:(m.y-.72)*TS+b,{z:m.y*TS+(m.dir===1&&!L_?-2:3),sink:0,flat:L_?0:1,flip:m.dir===2&&m.flip})}}};
// ---------- joining on, once
let tied=0;function tie(){if(tied)return;tied=1;const wrap=(o,k,f)=>{const was=o[k];if(was)o[k]=function(...a){return f.call(this,was.bind(this),...a)}};
 wrap(Game,'click',function(was,first){if(lying())return;if(!holding()){const o=this.over,q=first&&G.me.sw<=0&&wetAt(o);if(q){const T=this.thing(o);if(!T||['pluck','fruit'].includes(T.t)){const wet=()=>{G.me.go=null;if(this.reach(q.x+.5,q.y+.7)){this.face(q.wx,q.wy);wetDo(q)}else this.walk(q,q.x+.5,q.y+.9)};if(!Stomp.take(o,wet))wet();return}}return was(first)}const o=this.over;if(!o||!first)return;G.me.go=null;const T=this.thing(o);if(T&&['pod','why'].includes(T.t)){this.act(o);return}const l=G.land;let i=o.i;if(!takes(l,i)){i=near(o.wx,o.wy,1.15);if(i<0)return Game.stand(o)||hard(o.wx,o.wy)}const x=i%l.W,y=i/l.W|0,q={x,y,i,wx:x+.5,wy:y+.6};if(this.reach(x+.5,y+.7)){this.face(x+.5,y+.6);plant(i)}else this.walk(q,x+.5,y+.9)});
 wrap(Game,'act',function(was,o,only){if(o&&o.wet){this.face(o.wx,o.wy);wetDo(o);return true}return was(o,only)});
 wrap(Game,'useAt',function(was,o,tool,first=true){if(holding()){if(takes(G.land,o.i)){this.face(o.x+.5,o.y+.6);plant(o.i)}return}if(G.time-donT<.5&&G.time>=donT)return;const l=G.land;if(G.deep||!v3(l)||G.me.sw>0)return was(o,tool,first);const T=()=>this.face(o.x+.5,o.y+.6);
  if(tool==='dirt'){T();return pile(o)}
  if(tool==='shovel'){if(!own('shovel')&&!own('scrap'))return;T();if(typeof Season!=='undefined'&&Season.depth(l,o.x,o.y)>.1)return was(o,tool,first);return dig(o,NEED(),first)}
  if(tool==='can'){const w=W_(),k=w&&w.fill?w.fill(o):Math.hypot(o.x-l.spring[0],o.y-l.spring[1])<1.5;if(k){if(G.tools&&!G.tools.can&&!G.gourd)return;T();size();G.water=G.maxWater;swing(.3);Juice.sound('fill');UI.bump('can');return}}
  if((tool==='seed'||tool==='hand')&&G.tools){T();if(bare(o,first))return}return was(o,tool,first)});
 // bare hands snap a cutting off a plant that has no ripe seed on it. One a day from each
 wrap(Plant,'put',function(was,i,k,id){if(k==='trim'&&layLeaves(L(),i,id))return true;return was(i,k,id)});
 wrap(Flora,'shown',function(was,l,i,s){let r=was(l,i,s);if(r<2&&l._tn&&l._tn.size&&cared(l,i)&&l.age[i]>9)r=2;return r>1&&young(l,i,s)?1:r});
 if(Flora.as)wrap(Flora,'as',function(was,l,i,s){const e=was(l,i,s),m=l._tn;if(m?!m.size||!m.has(i):0)return e;const t=taller(l,i,s);return t!==s&&(e===s||Flora.height(t.look)>Flora.height(e.look))?t:e});
 wrap(Plant,'shake',function(was,i){const l=G.land;if(!Tend.on(l)&&hands()&&!G.tools.snips&&l.live[i]&&this.grown(i)&&!Seeds.ripe(l,i)&&G.inv.trims.length<G.pocket){if(cutAt(l,i)){const a=l.age[i];this.trim(i);l.age[i]=a>36?a-6:4;return true}}return was(i)});
 wrap(Game,'act',function(was,o,only){if(holding()&&o){const T=this.thing(o);if(T&&!['pod','why'].includes(T.t))return false;if(!T&&only&&!mouse.down){const i=near(o.wx,o.wy,1.4);if(i>=0){plant(i);return true}hard(o.wx,o.wy);return false}}if(only&&!this.thing(o)&&S.kT&&!mouse.down&&!(L().live[o.i]&&Plant.grown(o.i))){const T=S.kT;this.face(T.x,T.y-.4);this.do(T);return true}return was(o,only)});
 wrap(Game,'chill',function(was,l,m){const k=was(l,m);return m!==G.me?k:lying()?0:ache>0?k*(1-.55*Math.pow(ache/ACHE,.8)):k});
 if(HINTS.length>7)HINTS.length=7; // the line about old earth is gone
 wrap(UI,'menu',function(was,...q){const r=was(...q);if(S.key)S.key.style.visibility=this.open?'hidden':'';return r});
 wrap(UI,'help',function(was){const l=G.land,h=$('#hint');if(!v3(l)||G.deep||Game.demo)return was();const put=(a,b)=>{h.innerHTML=a&&!this.open?`<span>${a}</span><small>${b||''}</small>`:'';h.className=a&&!this.open?'show':''};put(G.sprig&&G.tip==='hold'&&G.tipT>16?TIP.hold:null)});
 wrap(UI,'tools',function(was){return S.belt(was())});
 wrap(UI,'pick',function(was,k){if(this.slots.some(s=>s.k===k))return was(k)});
 wrap(UI,'bar',function(was){const r=was();document.body.classList.toggle('hands',typeof Belt==='undefined'&&!!G.tools&&!G.deep&&(holding()||!this.slots.length));return r});
 document.head.append(Object.assign(document.createElement('style'),{textContent:'.hands #bar{opacity:0;pointer-events:none}#bar{transition:opacity .8s}.ache{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(20,6,14,0) 26%,rgba(20,6,14,.62) 74%,rgba(12,3,9,.93));transition:opacity .08s linear}'}));
 if(typeof Soil!=='undefined'){wrap(Soil,'aims',function(was){return holding()||was()});wrap(Soil,'takes',function(was,l,i){return holding()?takes(l,i):was(l,i)});
  // no baths and beds lying about with old earth in them
  wrap(Soil,'pockets',function(was,l){if(v3(l)){const m=this.mood(l);m.pk=[]}return was(l)})}
 // only plants and people have names over them. A thing you stand at shows the key that uses it, and no more
 const named_=T=>!T||['pluck','fruit','bud','crop'].includes(T.t)||T.own&&T.own===(typeof Family!=='undefined'&&Family)&&(T.p||T.q&&T.q.look)||T.own===Flora||!!(T.p&&T.p.name&&T.p.look);let hv=0;
 wrap(Game,'hover',function(was){hv=1;try{return was()}finally{hv=0}});
 wrap(UI,'near',function(was,t,sub){if(hv&&t){const o=Game.over,l=L(),T=o&&Game.thing(o);if(T?!named_(T):!(o&&!l.deep&&(l.plots.has(o.i)||l.live[o.i]||l.parts.has(o.i))))return was(null)}return was(t,sub)});
 // what the key would do from here. Nothing is shown for it: no sign over things
S.sign=()=>{let T=null;if(!Game.demo&&!Game.busy&&!UI.open&&!$('#menu.show,#card.show')&&!UI.talking&&!Game.paused&&!(G.ride&&G.me.mv)&&!G.me.go&&!holding()&&!lying()){const l=L(),m=G.me,ok=o=>{const Q=o&&o.i>=0&&Game.thing(o);return Q&&!Q.plain&&Q.t!=='pod'&&(typeof Quiet==='undefined'||Quiet.fresh(Q))&&!named_(Q)&&Q.x!==undefined&&Game.reach(Q.x,Q.y,Q.t==='pod'?3.2:2.6)?Q:null},at=(a,b)=>{const wx=m.x+a,wy=m.y+b;return ok({x:fl(wx),y:fl(wy),i:l.I(wx,wy),wx,wy})};T=ok(Game.facing())||at(0,-.3)||at(0,-1.2)||at(-1.1,-.2)||at(1.1,-.2)||ok(Game.over);if(!T&&!cl&&l.face){const C=wayHere(l);if(C)T={t:'climb',own:S,C,x:C.px+.5,y:C.py+1}}}S.kT=T};
 // nothing calls, asks or lands
 wrap(Ships,'morning',function(was){if(!v3(G.land))return was()});
 wrap(Story,'can',function(was,k){return v3(G.land)&&!begun()?false:was(k)});
 const home=l=>[l.pod[0],l.pod[1]+1.4];wrap(Story,'spot',function(was,at){const l=G.land;if(!v3(l))return was(at);if(at==='home'||['church','gate','fire','stairs'].includes(at)||/^face/.test(at||''))return home(l);if(at==='pond')return[l.spring[0]+.5,l.spring[1]+1.8];const p=was(at);return p&&p[0]>0?p:home(l)});
 // until the first place has been walked into there is no story, so nothing speaks of one
 wrap(UI,'card',function(was,c){if(v3(G.land)){if(c.kind==='awake')return say('Somewhere the land goes on.');if(!begun()&&c.kind!=='species')return}return was(c)});
 // holes give dirt
 const hf=Land.prototype.hideFind;Land.prototype.hideFind=function(r){if(this.v3)return;return hf.call(this,r)};
 wrap(Finds,'dig',function(was,x,y){const l=L();return v3(l)&&!l.finds.some(f=>f.trail&&f.x===x&&f.y===y)?false:was(x,y)});wrap(Finds,'pop',function(was,x,y){if(!v3(L()))return was(x,y)});
 wrap(Game,'story',function(was,lines,done){const me=v3(G.land)&&G.sprig;return was(me?LINES:lines,()=>{done&&done();if(me){lie=G.time;ache=ACHE}})})}
// a new game: no tools, the plant in your hands, on the ground. Tests that drive the game by hand get it planted for them and own everything, unless they ask to hold it (window.START_HANDS)
S.fresh=()=>{const l=G.land;if(!v3(l))return;tie();S.told=0;l.finds.length=0;if(Game.manual&&!window.START_HANDS){sync(l);G.tip=0;st(l).home=l.homeI;return}G.canMax=0;G.gourd=null;G.tools={hands:1,scrap:0,gourd:0,shovel:0,can:0,snips:0};size();G.sword=0;lift();if(l.n===0){const[a,b]=l.plantAt,q=[[5,1],[5,2],[6,1],[5,0],[6,3],[4,3],[-6,1],[-6,2],[-5,3]].find(([u,v])=>[[0,0],[-1,1],[1,1],[0,1],[-1,0]].every(([c,d])=>{const X=a+u+c,Y=b+v+d;return l.in(X,Y)&&!l.solid[l.I(X,Y)]&&!l.water[l.I(X,Y)]&&!l.can[l.I(X,Y)]}));if(q){st(l).wk=[a+q[0]+.5,b+q[1]+.5];l.wake=[...st(l).wk]}}wake()};
return S})();
