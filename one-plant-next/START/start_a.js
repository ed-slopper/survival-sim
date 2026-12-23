'use strict';
// ---------- the first morning. Version 3 of the first land: a plant in your hands, and almost nothing round you.
// l.v3 marks such a land. What waits in the ground (steps, stone heads, buried places, a hearth, timber, old earth, jars)
// comes up one thing at a time when plants are near, some days apart, and nothing is said about it.
// Kept in the save: G.sprig (1 while the plant is still in your hands), G.tip, and land.ex.st = {home,out:{key:day},at:{key:[x,y]},last}
const Start=(()=>{
const ab=Math.abs,rd=Math.round,fl=Math.floor,mn=Math.min,mx=Math.max;
const LINES=['You wake up.','You are holding a plant.'];
const TIP={hold:['Click soft ground to plant it.',''],water:['It is dry. There is water by the wall.','<b>2</b> the can'],bed:['It is getting cold. It is out of the wind under the ledge.','']};
const st=l=>{const x=l.ex=l.ex||{};return x.st=x.st||{out:{},at:{},last:0}};
const v3=l=>!!(l&&l.v3&&!l.deep&&!l.kind);
const hid=(l,k)=>v3(l)&&!st(l).out[k];
// ---------- art
const rough=(x,s,k=7)=>(vnoise(x/k+s*7,s)-.5);
const A={
 // a shelf of old mudstone, eaten out from below by the wind. You lie in the hollow. fl: the long end runs left
 ledge:(v,D,fl_)=>{const W=252,H=100,q=new Sculpt(W,H,v+3),B=94,cx=88,F=x=>fl_?W-1-x:x,p={set:(x,y,z,nx,ny,m,t,f)=>q.set(F(x),y,z,fl_?-nx:nx,ny,m,t,f),ball:(x,y,a,b,m,o)=>q.ball(F(x),y,a,b,m,o)},K=[mix(D[0],'#3a2c3c',.5),mix(D[1],'#5c4a52',.45),mix(D[2],'#8c7468',.4),mix(D[3],'#b89a80',.35),mix(D[4],'#e2c8a0',.3)],sh=['#120c18','#1a1220','#261a28','#35242e','#4a3338'],
  pts=[[3,74],[12,50],[26,36],[52,29],[84,27],[118,16],[150,10],[168,15],[180,33],[204,38],[214,55],[232,62],[248,84]],
  lin=(P,x)=>{for(let i=1;i<P.length;i++)if(x<=P[i][0]){const u=(x-P[i-1][0])/(P[i][0]-P[i-1][0]);return lerp(P[i-1][1],P[i][1],clamp(u))}return 999},
  top=x=>x<3||x>248?999:lin(pts,x+rough(x,v+13,8)*5)+rough(x,v+1,9)*6+rough(x,v+2,3)*2,
  lip=x=>lin([[3,80],[14,58],[30,48],[60,45],[110,43],[140,38],[166,36],[182,50],[206,54],[216,68],[236,73],[249,86]],x)+rough(x,v+5,13)*9+rough(x,v+8,3)*2,
  roof=x=>{const u=(x-cx)/42;return ab(u)>=1?999:57+u*3-7*Math.sqrt(1-u*u)+rough(x,v+9,5)*5+(ab(u)>.82?(ab(u)-.82)*90:0)},
  foot=x=>B-(x<18?(18-x)*.7:x>150?(x-150)*.09:0)-(x>228?(x-228)*.25:0)+rough(x,v+4,6)*4;
  const beds=[];for(let y=26,k=0;y<110;k++){beds.push(y);y+=4+hash2(k,v+31)*10}
  for(let x=0;x<W;x++){const t=top(x),L=mx(t+3,lip(x)),R0=roof(x),ft=foot(x);
   for(let y=mx(0,rd(t));y<ft;y++){const g=hash2(x*3+v,y*5);
    if(y<L){ // the top of it is the same ground, only higher
     const c=vnoise(x/17+v*3,y/6),k=ab(vnoise(x/9+v,y/5)-.5)<.03;p.set(x,y,40,rough(x,v+1,9)*.4,-.55,D,-.1+(c-.5)*1.3+(y-t<1.3?.9:0)+(L-y<2?.7:0)-(k?1.2:0)+(g>.97?-.8:0));continue}
    if(y>R0){ // the hollow: dry sand on its floor, a back wall that takes a little light
     const d=(y-R0)/(B-R0),e=1-Math.pow(ab((x-cx)/42),3);if(y>B-10-e*4){p.set(x,y,2,0,-.5,D,-1.6+(y-(B-14))*.12+(g>.93?.6:0));continue}
     p.set(x,y,1,0,0,sh,-1.1+d*2.2+(vnoise(x/6,y/3)-.5)*1.2,0,1);continue}
    const yy=y+vnoise(x/23,v+2)*14+rough(x,v+7,4)*2,b=beds.findIndex(q=>q>yy),y0=beds[b-1]||20,z=yy-y0,n=beds[b]-y0,h=hash2(b,v+11),j=vnoise(x/7+b*5,b+v),un=y-L<4,seam=z<1.1&&vnoise(x/6+b*9,v)>.45,bul=vnoise(x/15+v,y/11);
    p.set(x,y,un?34:26+h*5+bul*12,rough(x,b+3,10)*1.2+(vnoise((x+2)/15+v,y/11)-bul)*-3,z<2?-.4:z>n-2?.4:.02,K,(h-.5)*.8+(bul-.5)*1.1+(z<2.2&&!seam?.4:0)-(seam?1:0)+(j>.68?-.5:j<.28?.3:0)+(un?-1.2+(y-L)*.28:0)-(R0<999&&R0-y<3?.8:0)-(y-L)*.012+(g>.97?.7:0))}
   if(R0<999)for(let k=0;k<2;k++)p.set(x,rd(R0)-k,44,0,.5,K,-1.1+k*.7)}
  for(const[x,y,n]of[[24,46,34],[140,42,46],[170,40,42],[209,60,26]]){let X=x;for(let k=0;k<n;k++){const i=(y+k)*W+F(X|0);if(q.has(F(X|0),y+k)&&q.z[i]>20)q.t[i]-=1.5;if(hash2(k,x)<.45)X+=hash2(x,k)<.5?1:-1}}
  for(const[x,r]of[[9,4],[20,2.6],[136,3],[147,5.5],[156,2.6],[199,3.6],[224,5],[238,3]])p.ball(x,foot(x)-r*.4,r+1.6,r*.85+.6,K,{z:60,t:-.15});
  const du=(a,b,y,h,s)=>fl_?dust(q,W-b,W-a,y,h,s,D):dust(q,a,b,y,h,s,D);du(1,50,B+3,8,v+3);du(126,W-1,B+2,9,v+6);return q.bake()},
 // what is left of a wall. One arch, up to its waist in mud. The opening is 32 wide, 8 to the right of the middle
 arch:(v,D,fl_)=>{const W=152,H=96,p=new Sculpt(W,H,v+5),B=90,M_=x=>fl_?W-1-x:x,cx=fl_?68:84,rx=16,sp=54,s=['#4a4048','#75645f','#9c8674','#c2aa8c','#e4d0a8'];
  const pr=[66,62,64,56,58,47,49,31,18,14,15,20,16,23,33,62,65,70,76],top=x=>{const X=fl_?x-68+84-(x-68)*2:x,c=fl((X-6)/7);return c<0||c>=pr.length?999:pr[c]+rd(hash2(c,v)*4)+rough(x,v+1,3)*2.5};
  for(let x=4;x<W-4;x++)for(let y=mx(0,rd(top(x)));y<B;y++){const dx=x+.5-cx,dy=y-sp,d=dy<0?Math.hypot(dx/rx,dy/(rx*1.12)):ab(dx)/rx;if(d<1)continue;const ring=dy<3&&d<1.36,row=fl(y/7),X=x+(row%2)*7,id=hash2(fl(X/14)+v*9,row);
   if(ring){const a=fl(Math.atan2(dy,dx)*4.2);p.set(x,y,9,dx/rx*.25,.1,s,.55+(hash2(a,v)-.5)*.9-(d<1.09?1.1:0)-(ab((Math.atan2(dy,dx)*4.2)-a)<.12?1.4:0));continue}
   p.set(x,y,3+id*2,X%14<1?-.4:X%14>12?.4:0,y%7<1?-.55:y%7>5?.45:0,s,(id-.5)*1.1+(y%7===0?-1.2:0)+(X%14===0?-1:0)+(vnoise(x/5+v*4,y/5)>.7?-.7:0)-(y>B-26?.25:0))}
  // the thickness of the wall inside the arch
  for(let y=34;y<B;y++)for(let k=0;k<5;k++){const dy=y-sp,w=dy<0?rx*Math.sqrt(mx(0,1-(dy/(rx*1.12))**2)):rx;if(w<3)continue;p.set(cx-w+k,y,1,.6,0,s,-1.5+(y%7===0?-.5:0)+k*.05)}
  for(let x=4;x<W-4;x++){const t=rd(top(x));if(p.has(x,t+1))for(let k=0;k<2;k++)p.set(x,t+k,20,rough(x,v,4),-.7,s,1-k*.6)}
  for(const[a,r]of[[11,3.4],[23,2.4],[122,3],[136,4],[143,2.2],[54,2]])p.ball(M_(a),B-1+hash2(a,v)*3,r+1.2,r*.75,s,{z:50,t:-.2-hash2(a,9)*.5});
  const du=(a,b,h,q)=>fl_?dust(p,W-b,W-a,B+5,h,q,D):dust(p,a,b,B+5,h,q,D);du(1,78,20,v+1);du(94,W-1,16,v+4);du(56,112,6,v+8);return p.bake()},
 // a jar with one shoulder out of the ground. v 1: opened
 jar:(v,D)=>{const p=new Sculpt(30,30,4+v),m=ramp(20,.42,.42);p.ball(15,19,8,9,m,{});for(let y=9;y<13;y++)for(let a=-4;a<4;a++)p.set(15+a,y,9,a/5,0,m,y<10?.9:.1);p.ball(15,9,4.6,1.7,m,{z:12,t:.6});p.ball(15,9,3.1,1,M.dark,{z:16,t:-1.4});for(let a=-7;a<7;a++)if(hash2(a,3)>.2)p.px(15+a,17+(a%2?1:0),m,-1.4,{z:30,flat:0});if(!v){p.ball(15,8.6,3.4,1.5,M.stone2,{z:22,t:.2})}else p.stroke([[19,14],[17,18],[20,22]],.4,.4,M.dark,{z:32});dust(p,1,28,29,8,v+2,D);return p.bake()},
 // beams that floated in on the mud, and a door
 timber:(v,D)=>{const p=new Sculpt(62,34,6),w=['#3a2a32','#5e4644','#86665a','#ab8a72','#d2b594'];for(const[a,b,c,d,t]of[[4,26,50,14,0],[10,31,57,22,-.3],[7,19,42,24,.2]])p.stroke([[a,b],[c,d]],3,2.7,w,{z:6+t*9,t});for(const[x,y]of[[50,14],[57,22]])p.ball(x,y,2.6,2.9,w,{z:20,t:.9});for(let y=5;y<22;y++)for(let x=18;x<32;x++)p.set(x+(22-y)*.4,y,3,0,0,w,(x%5===0?-1.1:.1)+(y===5?.9:0));dust(p,-2,64,33,10,3,D);return p.bake()},
 // a ring of stones with old ash in it
 hearth:D=>{const p=new Sculpt(26,14,3);p.ball(13,8,8,3.4,['#1e1720','#2c222b','#40343c','#5c4e54','#7d6f70'],{t:-.3});for(let i=0;i<9;i++){const a=i/9*TAU;p.ball(13+Math.cos(a)*9,8+Math.sin(a)*3.7,2.9,2.4,M.stone2,{z:Math.sin(a)*4+6})}return p.bake()},
 // one crack that runs a long way
 rift:(v,D)=>{const W=230,H=70,p=new Sculpt(W,H,v+1),dk=['#1c1218','#2a1a20','#40282a','#5c3c38','#80584a'],go=(x,y,a,n,w)=>{for(let i=0;i<n;i++){a+=(hash2(i*3+v,n+w*9)-.5)*.75-(a-(v%2?.22:-.2))*.07;x+=Math.cos(a);y+=Math.sin(a)*.8;const e=w*mn(1,i/14,(n-i)/22);for(let k=0;k<=e*1.5;k++)p.set(x,y+k,2,0,0,dk,-1.2+k*.3);p.set(x,y+e*1.5+1,1,0,-.6,D,1.3);if(e>.5&&k9(i,v))p.set(x,y-1,1,0,.5,D,-.9);if(w>.9&&hash2(i,v+n)<.035)go(x,y,a+(hash2(i,2)<.5?1:-1)*(.6+hash2(i,4)*.6),18+hash2(i,6)*34|0,w*.55)}},k9=(i,v)=>hash2(i>>2,v)>.3;go(4,v%2?14:50,v%2?.2:-.2,W-14,1.7);return p.bake({line:0})},
 // the plant as you carry it: a clod of earth, a stem, one leaf
 sprig:()=>{const p=new Sculpt(16,20,4),s=SP(1),L=s?leafRamp(s):M.leaf;p.ball(8,15.5,4.6,3.2,['#2a1a20','#412a2a','#5e3e34','#7e5842','#a07a58'],{});for(const[x,y]of[[5,18],[8,19],[11,18]])p.px(x,y,'#8a6a52',0);p.stroke([[8,14],[7.6,10],[8.4,6]],.7,.5,L,{z:9});p.stroke(p.curve(8,7,-.55,7,-.6),2,0,L,{leaf:1,z:14,t:.5});return p.bake()}};
// mud that has blown up against something, thin at both ends
function dust(p,x0,x1,y,h,s,m){for(let x=mx(0,fl(x0));x<mn(p.w,x1);x++){const u=clamp((x-x0)/(x1-x0)),H=q=>h*Math.pow(Math.sin(clamp((q-x0)/(x1-x0))*Math.PI),.8)*(.7+vnoise(q/15+s*3,s)*.6),t=H(x),sl=(H(x+1)-H(x-1))*.5,wb=vnoise(x/6+s,s*3)*3;for(let k=0;k<t+1;k++){const Y=rd(y-t+k-wb*clamp(k/(t+1))),g=hash2(x*5+s,Y*3);p.set(x,Y,80+k*.1,clamp(-sl*.5,-.5,.5),k<2?-.7:-.2,m,(k<1?.7:0)+(g>.95?-1:g<.04?.7:0)-k/(t+2)*.5-.2)}}}
const sprite=(k,f)=>Atlas.get('st_'+k,f),scrap=(k,D,s)=>typeof Why!=='undefined'&&Why.bitArt?Why.bitArt(k,D,s):(()=>{const p=new Sculpt(k==='dust'?72:26,k==='dust'?34:16,3);for(let i=0;i<(k==='dust'?26:4);i++)p.rect(2+hash2(i,k+1)*(p.w-6),2+hash2(k+3,i)*(p.h-5),2,1,M.iron,{t:hash2(i,9)-.8});return p.bake()})();
Object.assign(PROPS,{st_jar:v=>A.jar(v&1,LANDS[0].dirt),st_timber:()=>A.timber(0,LANDS[0].dirt),st_arch:v=>A.arch(v&1,LANDS[0].dirt,v>1)});
// ---------- the ground, before anything has grown
function gen(l,r){const{W,H,N}=l;l.v3=true;l.marks=[];l.spots=[];l.rooms=[];l.relics=[];l.faces=[];const side=r.chance(.5)?1:-1,hx=41,hy=57,X=d=>hx+d*side,home=l.home=[hx,hy],sd=l.seed%50;
 const place=(d,a)=>[clamp(hx+Math.cos(a)*d*1.25,14,W-15)|0,clamp(hy+Math.sin(a)*d,13,H-13)|0],Z=l.zones=[[2,48,-1.85,17,.86],[1,46,.62,15,.7],[3,56,-.5,11,.8]].map(([nd,d,a,s,q])=>[nd,...place(d,a),s,q]),canX=l.canX=W*.63;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=l.I(x,y),hd=Math.hypot(x-hx,y-hy);l.need[0][i]=clamp(.42+.4*fbm(x/18+sd,y/18)-clamp(1-hd/16)*.18);l.need[4][i]=clamp(.2+.52*fbm(x/14+40+sd,y/14)-clamp(1-hd/14)*.25);for(const[nd,cx,cy,s,q]of Z)if(Math.hypot(x-cx,(y-cy)*1.1)<s*2.1)l.need[nd][i]=mx(l.need[nd][i],q*l.blob(x,y,cx,cy,s));if(hd<18)l.need[2][i]*=clamp((hd-11)/7)*.4+.55;
  const c=canX+7*Math.sin(y/14+sd)+2.5*Math.sin(y/5);if(ab(x-c)<5.2+1.6*Math.sin(y/9))l.can[i]=1;if(x<2||y<2||x>=W-2||y>=H-2)l.solid[i]=1}
 const each=(x,y,w,h,f)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(l.in(x+a,y+b))f(l.I(x+a,y+b),x+a,y+b)};
 l.block=(x,y,w,h,v=1)=>each(x,y,w,h,i=>l.solid[i]=v);l.put=(t,x,y,o={})=>{const p={t,x,y,v:o.v||0,...o};l.props.push(p);if(o.b)l.block(fl(x-o.b[0]/2+.5),fl(y-o.b[1]+.01),o.b[0],o.b[1]);return p};
 // one piece of wall, one ledge, one puddle, some earth that is still soft, and the place you woke
 const cx=X(-5),cy=hy-5;l.church=[cx,cy-3];l.churchBox=[cx-4,cy-5,9,6];l.put('st_arch',cx+.5,cy,{v:side>0?0:2});for(const a of side>0?[-4,-3,-2,-1,2,3]:[4,3,2,1,-2,-3])l.solid[l.I(cx+a,cy-1)]=1;
 const px=X(6),py=hy-6;l.pod=[px+.5,py+.4];l.side=side;for(let b=-3;b<1;b++)for(let a=-5;a<=9;a++)if((a<-2||a>2||b<-1)&&!(a===-5&&b<-1)&&!(a===9&&b<-1)&&!(a>7&&b<-2))l.solid[l.I(px+a*side,py+b)]=1;
 const wx=X(-11),wy=hy+3;for(let y=-5;y<6;y++)for(let x=-7;x<8;x++)if(Math.hypot(x/1.7,y)+(fbm((wx+x)/2.6,(wy+y)/2.6)-.5)*1.1<1.9||ab(x)<2&&ab(y)<2)l.water[l.I(wx+x,wy+y)]=1;l.pond=[wx,wy];
 l.plantAt=[X(-3),hy+1];l.soft=[l.plantAt,[X(-8),hy+7],[X(2),hy+4]];soften(l);
 l.wake=[X(10)+.5,hy+7.5];l.fire=[-60,-60];l.hearth=[X(4)+.5,hy+.6];l.stairs=[X(15),hy-11];l.gate=[mn(W-9,mx(canX+17,edge(l,rd(H*.45))+6)|0),rd(H*.45)];each(l.gate[0]-3,l.gate[1]-3,7,6,i=>{l.solid[i]=0;l.can[i]=0});
 for(let i=0,t=0;i<3&&t<900;t++){const p=place(r.range(16,30),r.range(0,TAU));if(p[0]<edge(l,p[1],1)-3&&open(l,p[0]-1,p[1]-1,3,3)&&l.faces.every(f=>Math.hypot(f.x-p[0],f.y-p[1])>9)&&Math.hypot(p[0]-l.wake[0],p[1]-l.wake[1])>9){l.faces.push({x:p[0]+.5,y:p[1]+1,id:i,hid:1});i++}}
 // stones, far off, in a few small falls. Never where you wake
 for(let c=0,t=0;c<6&&t<400;t++){const x=6+r.int(W-14),y=8+r.int(H-14);if(mn(Math.hypot(x-hx,y-hy),Math.hypot(x-l.wake[0],y-l.wake[1]))<21||!open(l,x-3,y-2,7,5)||l.props.some(p=>p.rock&&Math.hypot(p.x-x,p.y-y)<14))continue;c++;const n=2+r.int(3);for(let k=0;k<n;k++){const X=x+k,Y=y+r.int(2);if(open(l,X,Y,1,1))l.put('rock',X+.5,Y+1,{v:r.int(8),b:[1,1],rock:1})}}
 // the ground's own marks: a few very long cracks
 const flat=(t,a,x,y)=>l.marks.push({t,a,x,y,f:1});for(let i=0,t=0;i<9&&t<300;t++){const x=10+r.int(W-20),y=9+r.int(H-16);if(x>edge(l,y,1)-9&&x<edge(l,y)+9||l.marks.some(m=>ab(m.x-x)<17&&ab(m.y-y)<8)||Math.hypot((x-hx)/1.6,y-hy)<9)continue;flat('st_rift',[r.int(4)],x,y);i++}
 l.marks.sort((a,b)=>a.y-b.y);
 each(fl(l.pod[0])-2,py,5,2,i=>l.keep[i]=1);l.start()}
const edge=(l,y,left)=>{y=clamp(rd(y),0,l.H-1);if(left){for(let x=0;x<l.W;x++)if(l.can[l.I(x,y)])return x;return l.W}for(let x=l.W-1;x>0;x--)if(l.can[l.I(x,y)])return x+1;return 0};
const open=(l,x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++){if(!l.in(x+a,y+b))return false;const i=l.I(x+a,y+b);if(l.solid[i]||l.can[i]||l.water[i]||l.floor[i]||l.busy[i]||l.keep[i])return false}return true};
// earth that will take the plant: in the lee of the wall, by the water, in a dip on the way
function soften(l){const sd=l.seed%50;for(let k=0;k<l.soft.length;k++){const[x0,y0]=l.soft[k],R0=k?1.5:2.6;for(let b=-6;b<7;b++)for(let a=-7;a<8;a++){const x=x0+a,y=y0+b;if(!l.in(x,y))continue;const i=l.I(x,y);if(l.can[i]||l.water[i]||l.floor[i])continue;const d=Math.hypot(a/1.3,b)+(fbm(x*.7+sd,y*.7)-.5)*1.6;l.soil[i]=mx(l.soil[i],clamp(.5+(R0-d)*.22,0,k?.56:.62))}}}
// ---------- the plant in your hands
const holding=()=>!!(G.sprig&&!G.deep&&v3(G.land)),takes=(l,i)=>!l.solid[i]&&!l.water[i]&&!l.can[i]&&!l.busy[i]&&!l.keep[i]&&!l.plots.has(i)&&!l.live[i]&&!l.floor[i]&&(typeof Soil==='undefined'||l.soil[i]>=Soil.CRUMB);
function lift(){const l=G.land;if(!v3(l)||G.sprig)return;l.live[l.homeI]=0;l.age[l.homeI]=0;l.root[l.homeI]=0;Seeds.of(l)[l.homeI]=0;for(let b=-7;b<8;b++)for(let a=-8;a<9;a++){const x=l.plantAt[0]+a,y=l.plantAt[1]+b;if(l.in(x,y))l.soil[l.I(x,y)]=0}soften(l);l.dirty=true;G.sprig=1;G.tip='hold';G.tipT=0;G.water=0;l.count()}
function plant(i,quiet){const l=G.land,x=i%l.W,y=i/l.W|0,s=st(l);if(!takes(l,i))return false;G.sprig=0;donT=G.time;if(l.homeI!==i){l.live[l.homeI]=0}l.homeI=i;l.plantAt=[x,y];s.home=i;l.live[i]=G.species[0].id;l.age[i]=quiet?30:2;l.root[i]=255;if(typeof Soil!=='undefined')Soil.lay(l);l.flow();l.count();l.dirty=true;s.last=G.day;if(!quiet){Juice.dust(x+.5,y+.9,14,l.L.dirt[1]);Juice.sound('plant');G.tip=l.rain?'bed':'water';UI.sig='';UI.bar();UI.help();if(!Game.manual)setTimeout(()=>Game.save(),60)}return true}
let noT=-9,donT=-9;const hard=(x,y)=>{Juice.dust(x,y,3,G.land.L.dirt[3]);if(G.time-noT>4){noT=G.time;say('Too hard here.')}};
// the nearest tile that would take it, within r steps
const near=(x,y,r=1.6)=>{const l=G.land;let b=-1,bd=r;for(let c=-2;c<3;c++)for(let a=-2;a<3;a++){const X=fl(x)+a,Y=fl(y)+c;if(!l.in(X,Y))continue;const i=l.I(X,Y),d=Math.hypot(X+.5-x,Y+.6-y);if(d<bd&&takes(l,i)){bd=d;b=i}}return b};
// ---------- waking on the ground
let lie=null;const LIE=3.4,lying=()=>!!(lie&&v3(G.land)&&!G.deep&&G.time-lie<LIE&&G.time>=lie);
function wake(){const l=G.land,m=G.me;m.x=l.wake[0]-.4;m.y=l.wake[1]+.9;m.vx=m.vy=0;m.dir=0;Game.cam=null;lie=G.time}
// ---------- what the ground gives back. [key, plants alive before it can come]
const QUEUE=[['jar0',7],['old',10],['hearth',14],['old',22],['stairs',32],['timber',46],['old',60],['face0',80],['page',95],['old',120],['vault0',150],['jar1',190],['face1',240],['old',300],['page',360],['vault1',430],['old',520],['face2',620],['page',740],['vault2',880],['old',1000],['gate',1150],['page',1300],['old',1500],['old',1700],['page',1900],['page',2200],['old',2500],['old',2800]];
const FOOT={jar:[0,-1,1,1],old:null,hearth:[-1,-1,3,3],stairs:[-1,-2,3,4],timber:[-2,-1,4,3],face:[-1,-1,3,3],vault:[-3,-5,7,8]};
const flood=l=>{const W=l.W,o=new Uint8Array(l.N),q=[l.I(l.pod[0],l.pod[1]+1.2)];o[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(j<0||j>=l.N||o[j]||l.solid[j]||l.water[j]||l.can[j]||l.need[2][j]>.7)continue;o[j]=1;q.push(j)}return o};
const taken=l=>{const x=st(l),o=[];for(const k in x.at)if(x.out[k])o.push(x.at[k]);for(const p of(l.ex.soil&&l.ex.soil.pk)||[])o.push([p.x+1,p.y]);for(const h of G.homes||[])if(h.land===l.n)o.push([h.x,h.y-2]);for(const k in(G.lore&&G.lore.at)||{}){const a=G.lore.at[k];if(a[2]===l.n)o.push(a)}o.push(l.pod,l.church);return o};
// somewhere just past the edge of what grows, that you can walk to
function site(l,box){const[a0,b0,w,h]=box,live=[],see=flood(l),tk=taken(l);for(let i=0;i<l.N;i++)if(l.live[i]&&l.age[i]>4)live.push(i);if(!live.length)return null;let best=null;for(let t=0;t<700;t++){const i=live[rnd()*live.length|0],a=rnd()*TAU,d=2.5+rnd()*(t<350?4.5:8),x=rd(i%l.W+Math.cos(a)*d*1.2),y=rd((i/l.W|0)+Math.sin(a)*d);if(!l.in(x+a0-1,y+b0-1)||!l.in(x+a0+w,y+b0+h))continue;let ok=1,g=0;for(let b=0;b<h&&ok;b++)for(let c=0;c<w;c++){const j=l.I(x+a0+c,y+b0+b);if(l.solid[j]||l.can[j]||l.water[j]||l.floor[j]||l.busy[j]||l.keep[j]||l.plots.has(j)||l.parts.has(j)||j===l.homeI||l.root[j]>120){ok=0;break}if(l.live[j])g++}
  if(!ok||!see[l.I(x,mn(l.H-3,y+b0+h))])continue;const D=mn(...tk.map(q=>Math.hypot(q[0]-x,(q[1]-y)*1.2)));if(D<(w>5?10:7)||Math.hypot(x-l.homeI%l.W,y-(l.homeI/l.W|0))<5)continue;const q=rnd()*3-g*.5+mn(D,16)*.12-ab(Math.hypot(x-G.me.x,y-G.me.y)-9)*.03;if(!best||q>best[0])best=[q,x,y]}return best&&[best[1],best[2]]}
const base=k=>k.replace(/\d/,'');
function next(l){const x=st(l);x.n=x.n||0;if(x.wait||x.n>=QUEUE.length||G.sprig)return;const gap=G.day<9?2:1;if(G.day-x.last<gap||G.day<3)return;for(let q=0;q<4&&x.n+q<QUEUE.length;q++){const k=x.n+q,[key,pop]=QUEUE[k];if(l.pop<pop||q&&x.skip&&x.skip.includes(k))continue;if(x.did&&x.did.includes(k))continue;
  let at=null,b=base(key);if(b==='old'){const Q=(l.ex.soil||{}).pkq||[];let bd=9;for(let i=0;i<Q.length;i++){const p=Q[i];let d=99;for(let c=-9;c<10;c++)for(let a=-9;a<10;a++){const X=p.x+a,Y=p.y+c;if(l.in(X,Y)&&l.live[l.I(X,Y)]){const e=Math.hypot(a,c);if(e<d)d=e}}if(d<bd&&d>=1){bd=d;at=[p.x+1,p.y,i]}}if(!at)continue}
  else if(b==='page')at=[0,0];else if(b==='gate')at=[...l.gate];else{at=site(l,FOOT[b]);if(!at)continue}
  x.did=[...(x.did||[]),k];while(x.did.includes(x.n)){x.did.splice(x.did.indexOf(x.n),1);x.n++}
  x.wait={k:key+(b==='page'||b==='old'?k:''),b,at,d:G.day};return}}
// it is there now. fresh: you may be near enough to see the ground move
function come(l,w,fresh){const x=st(l),[X,Y]=w.at,k=w.k;x.out[k]=G.day;x.at[k]=w.at;x.last=G.day;x.wait=null;
 if(w.b==='old'){const S_=l.ex.soil,Q=S_.pkq||[],p=Q.splice(mn(w.at[2],Q.length-1),1)[0];if(p){S_.pk.push(p);x.at[k]=[p.x+1,p.y];l._pk=null;Soil.pockets(l)}}
 else if(w.b==='page'){x.pages=(x.pages||0)+1;if(typeof Lore!=='undefined'&&Lore.morning)l._lo=undefined}
 else if(w.b==='jar')l.relics.push({x:X+.5,y:Y+.9,need:0,got:false,jar:1});
 if(w.b!=='page'&&w.b!=='old'){const f=FOOT[w.b];if(f)for(let b=0;b<f[3];b++)for(let a=0;a<f[2];a++){const i=l.I(X+f[0]+a,Y+f[1]+b);if(i!==l.homeI&&!l.plots.has(i))l.live[i]=0}}
 sync(l);l.ok=0;l.count();l.dirty=true;if(typeof Forest!=='undefined'&&Forest.clear&&l.flora&&l.flora.f&&w.b!=='page')try{Forest.clear(l,X+.5,Y+1,w.b==='vault'?5:3)}catch(e){}
 if(fresh){rise={k,x:X+.5,y:Y+.6,t:G.time};Juice.sound('dig');Juice.shake(.7);const n=w.b==='vault'||w.b==='stairs'?34:16;Juice.dust(X+.5,Y+.6,n,l.L.dirt[1])}}
let rise=null;
// put everything that is out where it belongs. Safe to run again, and run once after loading
function sync(l){if(!v3(l))return;const x=st(l),o=x.out,has=t=>l.props.some(p=>p.st===t),put=(k,t,X,Y,q)=>{if(!has(k))l.put(t,X,Y,{...q,st:k})},kp=(X,Y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(l.in(X+a,Y+b)){const i=l.I(X+a,Y+b);l.keep[i]=1;if(l.live[i]&&i!==l.homeI)l.live[i]=0}};
 if(x.home!==undefined){l.homeI=x.home;l.plantAt=[x.home%l.W,x.home/l.W|0]}
 if(l.ex.soil&&l.ex.soil.pk&&!l.ex.soil.pkq){}
 if(o.stairs){l.stairs=[...x.at.stairs];put('stairs','window',l.stairs[0]+.5,l.stairs[1],{v:3,b:[3,1],stairs:1});kp(l.stairs[0]-1,l.stairs[1]+1,3,1)}
 if(o.timber){l.timber=[...x.at.timber];put('timber','st_timber',l.timber[0]+.5,l.timber[1]+.6,{b:[3,1]})}
 if(o.hearth){l.hearth=[x.at.hearth[0]+.5,x.at.hearth[1]+.6];kp(x.at.hearth[0]-1,x.at.hearth[1]-1,3,2);l.busy[l.I(l.hearth[0],l.hearth[1]-.3)]=1;if(x.lit)l.fire=[...l.hearth]}
 l.faces.forEach((f,i)=>{const k='face'+i,a=x.at[k];if(!o[k]){f.hid=1;return}f.hid=0;f.x=a[0]+.5;f.y=a[1]+1;put(k,'face',f.x,f.y,{b:[1,1],face:f});kp(a[0],a[1]+1,1,1)});
 (l.vaults||[]).forEach(v=>{const a=x.at['vault'+v.id];if(a&&v.dig<1&&!v.set){v.x=a[0];v.y=a[1];v.set=1}});if(l._vx&&typeof Vaults!=='undefined')l._vx=0;
 if(o.gate&&!has('gate')){for(let b=-3;b<3;b++)for(let a=-3;a<4;a++){const i=l.I(l.gate[0]+a,l.gate[1]+b);if(!l.live[i])l.floor[i]=1}put('gate','column',l.gate[0]-1.5,l.gate[1]+.5,{v:0,b:[1,1]});l.put('column',l.gate[0]+2.5,l.gate[1]+.5,{v:0,b:[1,1]})}
 l.hugKey=null;l.dirty=true}
const light=l=>{const x=st(l);if(!x.out.hearth||x.lit)return;x.lit=1;l.fire=[...l.hearth];Juice.sound('fire');Juice.sparks(l.fire[0],l.fire[1]-.4,16,'#ffb35a');l.dirty=true};
// ---------- the parts the game asks
const S={gen,hid,holding,lift,plant,takes,near,wake,lying,site,light,come,sync,next,flood,QUEUE,A,LINES,
 hold:()=>holding(),
 init(){tie();rise=null;for(const l of G.lands||[])if(v3(l)){st(l);sync(l);if(G.sprig&&l===G.land&&l.live[l.homeI]){l.live[l.homeI]=0;l.count()}if(l.live[l.homeI]===0&&!G.sprig&&!Game.demo){l.live[l.homeI]=1;l.age[l.homeI]=mx(12,l.age[l.homeI]);l.root[l.homeI]=255;l.count()}}},
 // which of the old papers and signs may lie about here. Nothing in the first land speaks
 lore(l,e){if(e.k==='call'||e.k==='tannoy')return false;const x=st(l),a=G.lore&&G.lore.at&&G.lore.at[e.id];if(a&&a[2]===l.n)return true;x.pg=x.pg||[];if(x.pg.includes(e.id))return true;if(x.pg.length<(x.pages||0)){x.pg.push(e.id);return true}return false},
 thing(o,l){if(!v3(l))return null;const x=st(l),n=(a,b,w,h)=>ab(o.wx-a)<w&&o.wy>b-h&&o.wy<b+.5;
  if(x.out.hearth&&!x.lit&&n(l.hearth[0],l.hearth[1],1,1.2))return{t:'hearth',own:S,x:l.hearth[0],y:l.hearth[1]+.8,name:'Cold ashes',sub:'Light a fire'};
  if(x.out.timber&&!(typeof Homes!=='undefined'&&Homes.mine())&&n(l.timber[0]+.5,l.timber[1]+.6,1.9,1.9)&&typeof Build!=='undefined')return{t:'crates',own:Build,x:l.timber[0]+.5,y:l.timber[1]+1.4,name:'Timber, and a door',sub:'Enough for a house. '+(G.inv.clay<Build.need?'Needs '+Build.need+' clay':'Build it here')};return null},
 do(T){if(T.t==='hearth')light(G.land)},
 morning(l){if(!v3(l))return;if(G.sprig){soften(l);l.dirty=true;return}const x=st(l);if(x.wait&&G.day-x.wait.d>=2)come(l,x.wait);if(x.out.hearth&&!x.lit&&G.day-x.out.hearth>4)light(l);next(l);if(G.tip){if(l.live[l.homeI]&&l.age[l.homeI]<10)l.age[l.homeI]=10;Seeds.of(l)[l.homeI]=3|3<<3|3<<6|3<<9;G.tip=0;UI.help()}},
 tick(l,dt){const g=G.land;if(!v3(g)||l!==g)return;const x=st(g),m=G.me;
  if(lie&&(m.mv||G.time-lie>=LIE))lie=0;
  if(G.sprig){G.tipT=(G.tipT||0)+dt;if(G.tipT>5&&!S.told){S.told=1;UI.help()}return}
  if(!g.live[g.homeI]){g.live[g.homeI]=G.species[0].id;g.root[g.homeI]=255;g.age[g.homeI]=mx(12,g.age[g.homeI]);g.count()}
  if(G.tip==='water'&&(g.wet[g.homeI]>.3||g.rain)){G.tip='bed';UI.help()}if(G.tip==='bed'){const e=G.hour>17.5||G.hour<5;if(e!==S.eve){S.eve=e;UI.help()}}
  if((S.t=(S.t||0)-dt)>0)return;S.t=.5;if(g.awake&&!x.out.gate)come(g,{k:'gate',b:'gate',at:[...g.gate]});
  if(!x.lit&&(G.people||[]).some(p=>p.land===g.n&&p.id!==G.self&&!p.dead)){if(!x.out.hearth){const a=site(g,FOOT.hearth);if(a)come(g,{k:'hearth',b:'hearth',at:a})}light(g)}
  if(!x.wait&&G.day!==x.last)next(g);const w=x.wait;if(w&&!UI.open&&!UI.talking){const d=Math.hypot(w.at[0]-m.x,w.at[1]-m.y);if(w.b==='page'||w.b==='gate')come(g,w);else if(d>2.6&&d<9)come(g,w,1)}},
 draw(l,w){if(!v3(l))return;const D=l.L.dirt,{x0,x1,y0,y1,t}=w,see=(x,y,q=8)=>x>x0-q&&x<x1+q&&y>y0-q&&y<y1+q,x=st(l),m=G.me;
  const[px,py]=l.pod;if(see(px,py)){GL.sprite(sprite('ledge'+(l.side<0?1:0),()=>A.ledge(l.seed%3,D,l.side<0)),(px+(l.side<0?-1:1)*2.375)*TS,(py+1)*TS+5,{sink:0,solid:1,band:26,z:(py-.7)*TS,gy:(py+.4)*TS})}
  if(l.wake&&see(...l.wake)){const[X,Y]=l.wake;GL.sprite(sprite('dust',()=>scrap('dust',D,1)),X*TS,Y*TS+14,{flat:1,sink:0,z:-7e8});for(const[k,a,b]of[[2,1.7,-.2],[1,-2.1,.7],[0,2.9,1.5]])GL.sprite(sprite('bit'+k,()=>scrap(k,D,k+1)),(X+a)*TS,(Y+b)*TS+4,{sink:0,z:(Y+b)*TS-6,gy:(Y+b)*TS-6})}
  for(const r of l.relics)if(r.jar&&see(r.x,r.y))GL.sprite(prop('st_jar',r.got?1:0),r.x*TS,r.y*TS,{sink:0,z:r.y*TS});
  if(x.out.hearth&&!x.lit)GL.sprite(sprite('hearth',()=>A.hearth(D)),l.hearth[0]*TS,l.hearth[1]*TS,{sink:0});
  if(rise){const u=G.time-rise.t;if(u>1.6||u<0)rise=null;else if(rnd()<.5)Juice.dust(rise.x+(rnd()-.5)*2,rise.y+rnd()*.5,1,D[2])}
  if(lying()){const u=G.time-lie,s=sprite('lie'+(u<1.9?0:1),()=>personArt(Family.mine(),0,0,u<1.9?'sleep':''));if(u<2.4)GL.sprite(s,m.x*TS+20,m.y*TS-2,{rot:-Math.PI/2,sink:0,z:m.y*TS,gy:m.y*TS,flat:1});else GL.sprite(sprite('up',()=>personArt(Family.mine(),0,0,'sit')),m.x*TS,m.y*TS+1,{z:m.y*TS+1,sink:0})}
  if(holding()&&!Game.busy){const s=sprite('sprig',A.sprig),L_=lying(),f=m.flip?-1:1,b=m.mv?(fl(m.step)%2?-1:0):0;GL.sprite(s,L_?m.x*TS+(G.time-lie<2.4?3:0):m.x*TS+(m.dir===2?7*f:0),L_?m.y*TS-(G.time-lie<2.4?3:9):(m.y-.72)*TS+b,{z:m.y*TS+(m.dir===1&&!L_?-2:3),sink:0,flat:L_?0:1,flip:m.dir===2&&m.flip})}}};
// ---------- joining on, once
let tied=0;function tie(){if(tied)return;tied=1;const wrap=(o,k,f)=>{const was=o[k];o[k]=function(...a){return f.call(this,was.bind(this),...a)}};
 wrap(Game,'click',function(was,first){if(!holding())return was(first);const o=this.over;if(!o||!first)return;G.me.go=null;lie=0;const T=this.thing(o);if(T&&['pod','why','crates'].includes(T.t)){this.act(o);return}const l=G.land;let i=o.i;if(!takes(l,i)){i=near(o.wx,o.wy,1.15);if(i<0)return hard(o.wx,o.wy)}const x=i%l.W,y=i/l.W|0,q={x,y,i,wx:x+.5,wy:y+.6};if(this.reach(x+.5,y+.7)){this.face(x+.5,y+.6);plant(i)}else this.walk(q,x+.5,y+.9)});
 wrap(Game,'useAt',function(was,o,tool,first){if(!holding())return G.time-donT<.5&&G.time>=donT?undefined:was(o,tool,first);if(takes(G.land,o.i)){this.face(o.x+.5,o.y+.6);plant(o.i)}});
 wrap(Game,'act',function(was,o,only){if(holding()&&o){const T=this.thing(o);if(T&&!['pod','why','crates','hearth'].includes(T.t))return false;if(!T&&only&&!mouse.down){const i=near(o.wx,o.wy,1.4);if(i>=0){plant(i);return true}hard(o.wx,o.wy);return false}}return was(o,only)});
 wrap(UI,'help',function(was){const l=G.land,h=$('#hint');if(v3(l)&&G.hint===4)G.hint=5;if(Game.demo||!v3(l)||!G.tip||G.deep)return was();let x=TIP[G.tip];if(G.tip==='hold'&&!(G.tipT>5)||G.tip==='bed'&&!(G.hour>17.5||G.hour<5))x=null;h.innerHTML=x&&!this.open?`<span>${x[0]}</span><small>${x[1]}</small>`:'';h.className=x&&!this.open?'show':''});
 wrap(UI,'bar',function(was){document.body.classList.toggle('hands',holding());return was()});
 document.head.append(Object.assign(document.createElement('style'),{textContent:'.hands #bar{opacity:0;pointer-events:none}#bar{transition:opacity .8s}'}));
 if(typeof Soil!=='undefined'){wrap(Soil,'aims',function(was){return holding()||was()});wrap(Soil,'takes',function(was,l,i){return holding()?takes(l,i):was(l,i)})}
 // old earth waits in the ground like everything else
 if(typeof Soil!=='undefined')wrap(Soil,'pockets',function(was,l){if(v3(l)){const m=this.mood(l);if(!m.pk){m.pkq=this.find(l).slice(0,12);m.pk=[]}}return was(l)});
 // nothing here calls, asks or lands
 wrap(Ships,'morning',function(was){if(!v3(G.land))return was()});
 wrap(Story,'can',function(was,k){const l=G.land;if(v3(l)){if(k==='phone')return false;const need={stairs:'stairs',gate:'gate',fire:'hearth',face0:'face0',face1:'face1',face2:'face2'};if(TRAILS[k]&&TRAILS[k].p.some(s=>s.floor&&hid(l,'stairs')||s.at&&need[s.at]&&hid(l,need[s.at])))return false}return was(k)});
 // things to dig for lie near what grows, and only from the third morning
 const hf=Land.prototype.hideFind;Land.prototype.hideFind=function(r){if(!v3(this)||r===undefined&&!this.pop)return hf.call(this,r);if(G.sprig||this.day<3||this.finds.length>4+this.pop/60)return;const q=r||R;for(let t=0;t<60;t++){const n=this.finds.length;hf.call(this,q);const f=this.finds[n];if(!f)return;let ok=0;for(let b=-6;b<7&&!ok;b+=2)for(let a=-6;a<7;a+=2)if(this.in(f.x+a,f.y+b)&&this.green[this.I(f.x+a,f.y+b)]>.1){ok=1;break}if(ok)return;this.finds.length=n}};
 wrap(Game,'story',function(was,lines,done){return was(v3(G.land)&&lines.length>2?LINES:lines,()=>{done&&done();if(v3(G.land)&&G.sprig){lie=G.time;Juice.sound('wake')}})});
 wrap(Game,'sleep',function(was){if(!holding())return was();lie=0;return was()})}
// a new game: pick the plant up and lie down. Tests that drive the game by hand get it planted for them, unless they ask to hold it (window.START_HANDS)
S.fresh=()=>{const l=G.land;if(!v3(l))return;tie();S.told=0;if(Game.manual&&!window.START_HANDS){sync(l);G.tip=0;st(l).home=l.homeI;return}lift();wake()};
return S})();
