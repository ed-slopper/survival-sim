'use strict';
// ---------- lands of the third kind. Natural earth and nothing else: flats, hills, gullies, stones, one ledge to sleep under, one spring.
// You wake with a headache and a plant in your hands. No tools. What was built lies deep. Halfway, the ground sinks a little at l.sink, and that is all: l.sunk=[{x,y,v}] says where and which place lies under it, cave.js does the rest
// l.v3 marks such a land. l.spring=[x,y]; l.low: how high each tile lies, 0 to 1, smaller is lower, made from the seed.
// In the save: G.sprig (1 while the plant is in your hands), G.tip (hint of the first day), G.tools (missing: everything owned),
// land.ex.st={home,out:{key:day},at:{key:[x,y]},g:[gourds lying about],lit}
const Start=(()=>{
const ab=Math.abs,rd=Math.round,fl=Math.floor,mn=Math.min,mx=Math.max;
const LINES=['Your head hurts.'];
const TIP={hold:'Click soft ground to plant it.',water:'It is dry. Your hands hold a little water.',bed:'It is getting cold. It is out of the wind under the ledge.'};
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
