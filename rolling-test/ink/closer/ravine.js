const E=require('./engine.js'),T=require('./things.js'),P=require('./paint.js'),F=require('./folk.js'),Q=require('./more.js'),NR=require('./near.js');const {R,rr,pick,clamp,ss,Ink,spline,wob,circ,blob,ns,n1,inside}=E,PI=Math.PI,LC=P.LC;
E.srand(21);E.cfg.lw=.72;const sc=new E.Scene(1920,1080),W=1920,H=1080;
P.land(sc,{pal:{sky:[[.70,.70,.66],[.90,.82,.66]],sun:[1,.93,.74],far:[.86,.74,.56],mid:[.70,.51,.34],near:[.42,.28,.19],a:[.80,.62,.42],b:[.54,.37,.26],light:[.92,.76,.54]},sx:1000,sy:140,lx:960,ly:640,lw:420,lh:230});const hz=sc.hz;
const CL=require('./cliff.js');E.srand(33);const L=CL.layers();
const mist=(y0,h,a,c=[.9,.82,.68])=>sc.veil((x,y,b,m)=>{const q=(y-(hz(x)+y0))/h;return a*Math.exp(-q*q)*(1+.28*b)},c);
const pl=(x,y)=>CL.plain(L,x,y),co=(x,y,d,m)=>CL.corner(L,x,y,d,m);
CL.face(sc,L,pl(540,268),co(905,268,1,2),{pale:.76,ink:.4,top:1.9,lb:1,big:2});CL.face(sc,L,co(860,262,-1,2),pl(1400,262),{pale:.8,ink:.38,top:1.45,big:2.4});mist(-50,110,.5,[.88,.84,.74]);
{const c=co(1040,300,-1,1.6);CL.face(sc,L,c,pl(1400,300),{pale:.52,ink:.6,top:1.25,la:1,big:1.5});const d=co(840,310,1,1.6);CL.face(sc,L,pl(500,310),d,{pale:.5,ink:.6,top:1.0,lb:1,big:1.5})}mist(10,100,.42);
P.rolls(sc,110,null,{cols:[[.84,.66,.5],[.78,.58,.44],[.88,.74,.56]]});
Q.cracks(sc,[[[0,300],[W,300],[W,700],[0,700]]],44,.4,(x,y)=>clamp(.35+ns(E.F.big,x,y)*.5)*ss(320,480,y),1);Q.cracks(sc,[[[0,690],[W,690],[W,H],[0,H]]],82,.42,(x,y)=>clamp(.4+ns(E.F.big,x,y)*.5),1.3);
E.cfg.lw=.9;const PA=[],PB=[];
// right side: three blocks, far to near. light reaches the faces that look left
{const K=[[1205,415,1168,352,.82],[1310,545,1250,430,.93],[1590,850,1440,615,1.2]];for(const[x,y,x2,y2,t]of K){const c=co(x,y,-1),f=co(x2,y2,-1,.7);PA.push(...CL.face(sc,L,f,c,{sky:0,top:t,shade:.0,lean:2.1,la:1}).all,...CL.face(sc,L,c,pl(1990,y),{sky:y<500?0:1,top:t,shade:.62,la:1,lean:1.25}).all);if(y<600)CL.fan(sc,x+(y<500?12:38),y+8,y<500?46:92,y<500?34:80,-.1)}}
{const K=[[748,405,775,345,.7],[640,520,700,420,1.02],[350,880,520,620,1.2]];for(const[x,y,x2,y2,t]of K){const c=co(x,y,1),f=co(x2,y2,1,.7);PB.push(...CL.face(sc,L,c,f,{sky:0,top:t,shade:.95,lean:1.05,lb:1}).all,...CL.face(sc,L,pl(-60,y),c,{sky:y<500?0:1,top:t,shade:.38,lb:1,lean:1.9}).all);if(y<600)CL.fan(sc,x-(y<500?8:40),y+8,y<500?50:100,y<500?38:92,.15)}}
CL.fan(sc,455,745,120,120,-.2);CL.fan(sc,1735,900,210,170,.1);CL.fan(sc,170,930,230,150,-.15);
const A={all:[]},B={all:[]};const inW=(x,y)=>inside(PA,x,y)||inside(PB,x,y)||x<330+(900-y)*.5&&y<960||x>1600-(900-y)*.5&&y<960;
E.cfg.lw=1;
sc.veil((x,y,b,m)=>{const q=(y-(hz(x)+20))/90;return .36*Math.exp(-q*q)*(1+.28*b)*ss(700,790,x)*ss(1230,1160,x)},[.9,.82,.68]);
function rock(x,y,a,h){sc.lay([blob(x+a*.7,y+2,a*1.5,h*.22,.15)],P.VS,1,{soft:3,disp:3});const m=11,pt=[];for(let i=0;i<m;i++){const t=PI+i/(m-1)*PI;pt.push([x+Math.cos(t)*a*rr(.86,1.1),y+Math.sin(t)*h*rr(.86,1.08)])}pt.push([x+a*.7,y+h*.12],[x-a*.6,y+h*.12]);const q=wob(spline(pt,true,3),2,.05,true);sc.lay([q],[.86,.76,.64],1,{knock:1,edge:.4,eR:6,flow:.4});sc.lay([[[x-a*.15,y-h*1.3],[x+a*1.3,y-h*1.3],[x+a*1.3,y+h*.4],[x-a*1.2,y+h*.4],[x-a*.5,y-h*.25],[x+a*.12,y-h*.55]]],P.VS,.85,{clip:[q],soft:2,disp:3});const I=new Ink(sc);I.contour(q,1.5,{seg:50,gap:.4});I.flush();for(let i=0;i<4;i++){const u=rr(-.7,.7);I.contour(wob(spline([[x+u*a,y-h*rr(.5,.95)],[x+(u+.1)*a,y-h*.4],[x+(u-.05)*a,y]]),2,.1),1)}I.flush({clip:[q]});I.hatch([q],(u,v)=>PI/2+(u-x)/a*-.5,3.6,h*.42,.65,(u,v)=>clamp((u-x)/a*.8+(v-y+h*.5)/h*.8+.15),{d:.8})}
rock(1200,650,70,84);rock(720,560,30,30);rock(1330,770,34,30);
for(let i=0;i<60;i++){const x=rr(480,1420),y=rr(420,1000),s=(y-240)/500;if(inW(x,y)||Math.abs(x-960)<90&&Math.abs(y-600)<130)continue;const b=blob(x,y,rr(3,11)*s,rr(2,6)*s,.2,8);sc.lay([b],[.8,.7,.6],1,{knock:.9});sc.lay([b.map(p=>[p[0]+2,p[1]+2])],P.VS,.8,{clip:[b],disp:.4});const I=new Ink(sc);I.contour(b,.8,{gap:.6});I.flush()}
// one dead tree, holding on
{const t=P.bigTree(sc,1475,835,{seed:14,R:26,H:170,n:8,twist:2,moss:0,limbs:[{h:160,a:-2.1,len:150,w:14},{h:160,a:-.8,len:170,w:15},{h:110,a:-.2,len:110,w:9}]})}
for(let i=0;i<14;i++){const x=rr(420,1450),y=rr(520,960);if(inW(x,y)||Math.abs(x-960)<120||Math.hypot(x-1210,y-600)<110)continue;P.thicket(sc,x,y,rr(18,36),{fern:0,blades:14,cols:[[.88,.78,.5],[.7,.58,.36],[.5,.38,.28]]})}
sc.lay([blob(1015,675,96,15,.1)],P.VS,1.1,{soft:3,disp:3});E.cfg.lw=1;F.figure(F.kit(sc,960,460,.85,0,.8),'q',{hold:1.15});E.cfg.lw=.72;
P.shaft(sc,{x:560,y:-120,a:1.05,w0:70,sp:.12,len:1250,s:.42,c:[1,.94,.76]});P.shaft(sc,{x:800,y:-100,a:1.13,w0:22,sp:.05,len:1000,s:.26,c:[1,.94,.76]});
E.srand(6);const dry=[[.5,.38,.25],[.36,.26,.19],[.27,.18,.15]];for(let i=0;i<14;i++){const u=pick([rr(0,.3),rr(.7,1)]);P.thicket(sc,u*W,1080+rr(8,30),rr(110,190),{cols:dry,fern:0,blades:46,leaf:9})}
{for(const[x,a,h]of[[60,190,120],[1850,200,140]])rock(x,1100,a,h)}
sc.glaze((x,y,b)=>.95*ss(860,1080,y+b*16)*(.4+.6*Math.min(1,Math.abs(x-960)/700))+.45*ss(520,960,Math.abs(x-960)+b*30),[.56,.42,.4]);
require('./ui.js')(sc);sc.save('ravine.png');
