const E=require('./engine.js'),T=require('./things.js'),Q=require('./more.js');const {R,rr,pick,clamp,ss,Ink,spline,wob,circ,blob,n1,inside}=E,{G}=T,PI=Math.PI;
E.srand(+process.argv[2]||11);const sc=new E.Scene(1600,900);
// ---- painted ground
sc.glaze((x,y,b,m,p)=>.55+.14*b+.05*m+.05*p,[.8,.76,.47]);
const pathP=spline([[575,400],[610,455],[700,505],[800,545],[880,610],[905,700],[960,790],[1010,910]],false,4),pathT=T.tube(pathP,t=>34+26*t+6*Math.sin(t*19));
const pond=blob(1330,640,215,92,.17,16);
for(let i=0;i<70;i++){const x=rr(-50,1650),y=rr(60,930);sc.lay([blob(x,y,rr(70,200),rr(22,60),.35,14)],pick([G.moss,G.olive,G.olive,G.sage,G.moss]),rr(.35,.7),{soft:i%3?1:5,disp:6,edge:.35,eR:6,flow:.35,gran:.2})}
sc.lay([pathT.poly],[.74,.56,.4],.95,{knock:.55,disp:3.5,edge:.5,eR:5,flow:.45,gran:.25});
// grass pen: clumps, not carpets
{const I=new Ink(sc);for(let i=0;i<420;i++){const x=rr(10,1590),y=rr(150,890);if(inside([pathT.poly,pond],x,y))continue;const n=rr(5,20)|0,W=rr(12,42);for(let k=0;k<n;k++){const a=x+rr(-1,1)*W,b=y+rr(-.28,.28)*W,h=rr(4,11)*(y/900+.35),l=rr(-.4,.4);I.line([[a,b],[a+l*h*.4,b-h*.55],[a+l*h*1.1,b-h]],rr(.5,.95),{taper:.5})}}I.flush({d:.75,col:[.3,.27,.13]})}
const obj=[];const add=(y,f)=>obj.push([y,f]);
// far, misty
for(const[x,y,h,l]of[[70,150,250,.1],[330,120,230,-.1],[800,110,220,.05],[985,120,200,.1],[1390,140,250,-.1],[1560,170,230,-.1]])add(y,()=>T.tree(sc,x,y,h,{pale:.75,ink:.55,lean:l,depth:3,fol:1.2,cols:[[.72,.74,.58],[.62,.68,.56],[.52,.6,.55]],roots:4}));
add(175,()=>{for(let i=0;i<9;i++)T.tuft(sc,rr(0,1600),rr(150,200),26,{ink:.5,col:[.7,.73,.58],id:.5})});
add(205,()=>sc.veil((x,y,b,m)=>(.6+.12*b)*(1-ss(40,330,y+b*22)),[.8,.85,.82]));
// the home
add(372,()=>Q.pod(sc,560,360,128));
add(470,()=>T.tree(sc,200,470,430,{seed:105,gnarl:1.35,lean:.14,w:.09,fol:.92,cols:[[.9,.68,.32],[.8,.45,.22],[.55,.3,.22]],accent:[.85,.4,.2],roots:9}));
add(440,()=>T.tree(sc,1160,440,480,{seed:100,gnarl:1.35,lean:-.14,w:.09,fol:.92,cols:[[.74,.73,.38],[.55,.6,.31],[.35,.43,.27]],roots:9}));
add(330,()=>Q.handPlant(sc,905,345,118));
add(300,()=>T.fern(sc,790,300,85));add(330,()=>T.broad(sc,345,345,52));add(345,()=>T.tuft(sc,720,350,44,{}));
add(300,()=>T.mushroom(sc,985,310,40));add(322,()=>T.mushroom(sc,1015,328,28,{col:[.86,.66,.42]}));
add(400,()=>T.bells(sc,365,440,135,{s:1}));
add(390,()=>T.fern(sc,1395,400,120));add(420,()=>T.flower(sc,1480,430,115,{r:28,col:[.72,.5,.6]}));add(440,()=>T.flower(sc,1530,455,95,{r:25,col:[.72,.5,.6]}));add(425,()=>T.broad(sc,1290,440,50));
// pond
add(560,()=>{sc.lay([pond.map(p=>[1330+(p[0]-1330)*1.07,642+(p[1]-640)*1.13])],[.6,.44,.3],.9,{knock:.7,disp:4,edge:.5,eR:4,flow:.5});sc.lay([pond],[.55,.65,.64],1.05,{knock:1,disp:2,edge:.6,eR:9,flow:.5,g:(x,y)=>1.55-.95*clamp((y-555)/150)});
 const I=new Ink(sc);const rf=[];for(let i=0;i<9;i++)rf.push(blob(rr(1190,1290),rr(575,640),rr(16,38),rr(3,8),.3));sc.lay([{p:rf}],[.45,.5,.36],.6,{clip:[pond],disp:4,edge:.4});
 for(let i=0;i<60;i++){const x=rr(1130,1530),y=rr(560,725),l=rr(8,40);I.line(wob(spline([[x,y],[x+l/2,y-1.2],[x+l,y]]),1,.15),rr(.5,1),{taper:.5})}I.flush({clip:[pond],d:.75,col:[.16,.2,.24]});
 const hl=[];for(let i=0;i<14;i++){const x=rr(1220,1480),y=rr(620,715);hl.push(blob(x,y,rr(6,22),1.2,.3))}sc.lay([{p:hl}],[.95,.95,.9],.6,{knock:.8,clip:[pond]});
 I.loop(pond,1.4);I.flush();I.hatch([pond],PI/2,3,16,.7,(x,y)=>1-ss(552,585,y+Math.abs(x-1330)*-.12),{d:.8});
 for(const[x,y,r]of[[1420,668,20],[1455,650,14],[1385,690,16],[1240,655,15]]){const p=blob(x,y,r,r*.45,.06);sc.lay([p],[.6,.67,.38],1,{knock:1,edge:.5});I.loop(p,1);for(let k=0;k<7;k++){const a=k*.9;I.line([[x,y],[x+Math.cos(a)*r*.85,y+Math.sin(a)*r*.38]],.5)}I.flush()}T.flower(sc,1420,667,9,{r:12,col:[.93,.72,.66],lv:0,lean:0,np:8});
 for(let i=0;i<13;i++){const q=pick(pond),x=1330+(q[0]-1330)*1.04,y=642+(q[1]-640)*1.06;T.stone(sc,x,y,rr(9,19),rr(6,10),{cr:1})}});
add(640,()=>{T.tuft(sc,1110,640,62,{n:12});T.tuft(sc,1145,672,48,{n:9});});add(600,()=>{T.tuft(sc,1545,610,85,{n:13,spread:.5});for(const d of[-12,2,15]){const I=new Ink(sc);I.line(spline([[1545+d,610],[1545+d*1.3,570],[1545+d*1.8,505]]),1.2,{flat:1});I.flush();const c=T.tube(spline([[1545+d*1.72,522],[1545+d*1.95,488]]),()=>4.2).poly;sc.lay([c],[.55,.36,.22],1,{knock:1,edge:.4});I.loop(c,1);I.flush()}});
// path stones
add(379,()=>{for(let i=0;i<24;i++){const k=Math.floor((i+.5)/24*pathP.length),p=pathP[k],s=i%2?1:-1,z=p[1]/900;T.stone(sc,p[0]+s*rr(10,34)*(.6+z*.5),p[1]+rr(-7,7),rr(17,29)*(.55+z*.6),rr(8,13)*(.55+z*.6),{cr:2,lw:.75})}});
// beds, lower left
add(520,()=>{for(let r=0;r<3;r++){const y=572+r*82,x0=150+r*18,x1=560+r*28;const b=blob((x0+x1)/2,y+4,(x1-x0)/2+34,25,.07,18);sc.lay([b],[.55,.38,.27],1,{knock:.8,disp:4,edge:.5,eR:4,flow:.5,gran:.3});const I=new Ink(sc);for(let i=0;i<46;i++){const x=rr(x0-25,x1+25),yy=y+rr(-14,24);I.line(wob(spline([[x,yy],[x+rr(8,24),yy-rr(1,5)],[x+rr(26,50),yy]]),.8,.2),rr(.5,1),{taper:.5})}I.flush({clip:[b]});I.contour(b.slice(0,b.length/2|0),1.1,{gap:.7});I.flush()}});
for(let i=0;i<6;i++)add(570,()=>T.broad(sc,170+i*76+rr(-6,6),578+rr(-4,4),rr(40,50),{cols:[[.68,.74,.6],[.52,.62,.46],[.36,.44,.33]],fat:.7,n:9}));
for(let i=0;i<6;i++)add(652,()=>T.flower(sc,180+i*78+rr(-6,6),664+rr(-10,8),rr(56,100),{r:rr(20,25),col:pick([[.86,.44,.24],[.92,.62,.3],[.8,.36,.28]]),np:pick([7,9,12,14])}));
for(let i=0;i<5;i++)add(738,()=>i%2?T.bells(sc,232+i*82,748,rr(80,96),{s:pick([-1,1])}):T.fern(sc,232+i*82,748,60,{n:8}));
// animal, player
add(600,()=>T.goat(sc,1010,612,84));
add(526,()=>T.player(sc,800,526,152,'spade',{look:.5,turn:2.2}));
add(476,()=>{const P=[],I=new Ink(sc);for(let i=0;i<120;i++){const a=rr(0,6.28),r=Math.sqrt(R());P.push(T.leafPoly(225+Math.cos(a)*r*210,480+Math.sin(a)*r*52,rr(0,6.28),rr(6,11),rr(3,5),rr(-.6,.6),5))}sc.lay([{p:P.filter((_,i)=>i%2)}],[.86,.5,.24],1,{knock:.9,edge:.4,eR:1.5});sc.lay([{p:P.filter((_,i)=>!(i%2))}],[.9,.7,.34],1,{knock:.9,edge:.4,eR:1.5});for(const p of P)if(R()<.6)I.line(p.slice(0,p.length*.6|0),.6);I.flush()});
for(const[X,Y,a]of[[330,492,170],[1290,462,190]])add(300,()=>{for(let i=0;i<9;i++)sc.lay([blob(X+rr(-1,1)*a,Y+rr(-1,1)*22,rr(26,60),rr(7,14),.3,12)],[.5,.52,.42],.55,{disp:3,edge:.35,eR:4,flow:.3})});
// borders: shrubs and drifts
const RU=[[.88,.66,.36],[.74,.46,.26],[.5,.32,.24]],SG=[[.7,.75,.6],[.52,.6,.5],[.36,.43,.38]],GR=[[.72,.72,.36],[.54,.59,.3],[.34,.42,.26]];
const dr=(x0,x1,y0,y1,n,f)=>{for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n+rr(-8,8),y=rr(y0,y1);add(y,()=>f(x,y))}};
dr(430,740,215,250,5,(x,y)=>T.bush(sc,x,y,rr(34,52),{cols:pick([GR,SG]),pale:.35}));
dr(700,960,205,262,6,(x,y)=>T.bush(sc,x,y,rr(26,44),{cols:pick([SG,RU,GR]),pale:.3}));
dr(1270,1590,240,320,6,(x,y)=>T.bush(sc,x,y,rr(34,58),{cols:pick([GR,SG,RU]),pale:.25}));
dr(10,120,300,400,3,(x,y)=>T.bush(sc,x,y,rr(34,50),{cols:pick([GR,SG]),pale:.2}));
add(385,()=>T.bush(sc,735,392,36,{cols:SG,berry:[.86,.44,.26]}));add(396,()=>T.bush(sc,398,398,40,{cols:GR,berry:[.94,.7,.3]}));
add(300,()=>T.curl(sc,850,318,92,{}));add(415,()=>T.curl(sc,1010,415,88,{n:4}));add(500,()=>T.curl(sc,60,520,110,{n:4}));
add(470,()=>T.bush(sc,1330,482,46,{cols:GR,berry:[.8,.36,.3]}));add(500,()=>T.bush(sc,1405,512,38,{cols:SG}));add(470,()=>T.bush(sc,1575,505,50,{cols:RU}));add(505,()=>T.broad(sc,1470,520,48,{fat:.7}));
dr(610,740,560,770,9,(x,y)=>pick([()=>T.flower(sc,x,y,rr(44,66),{r:rr(12,17),col:pick([[.92,.86,.7],[.72,.55,.66],[.62,.66,.78]]),np:7,lv:2}),()=>T.tuft(sc,x,y,rr(26,40)),()=>T.fern(sc,x,y,rr(40,56),{n:7})])());
dr(970,1120,470,540,6,(x,y)=>pick([()=>T.flower(sc,x,y,rr(40,60),{r:rr(11,15),col:pick([[.92,.86,.7],[.72,.55,.66]]),np:7,lv:2}),()=>T.tuft(sc,x,y,rr(24,36)),()=>T.broad(sc,x,y,rr(26,36))])());
dr(965,1110,660,770,6,(x,y)=>pick([()=>T.flower(sc,x,y,rr(44,66),{r:rr(12,16),col:pick([[.93,.76,.42],[.62,.66,.78]]),np:8,lv:2}),()=>T.tuft(sc,x,y,rr(26,40)),()=>T.fern(sc,x,y,rr(40,56),{n:7})])());
dr(1180,1540,748,800,8,(x,y)=>pick([()=>T.broad(sc,x,y,rr(36,54),{fat:.65}),()=>T.tuft(sc,x,y,rr(36,56),{n:11}),()=>T.fern(sc,x,y,rr(50,70),{n:8})])());
dr(20,140,560,680,4,(x,y)=>pick([()=>T.tuft(sc,x,y,rr(36,56),{n:11}),()=>T.fern(sc,x,y,rr(56,80),{n:8})])());
dr(460,560,480,540,4,(x,y)=>pick([()=>T.mushroom(sc,x,y,rr(22,36),{col:[.88,.7,.46]}),()=>T.tuft(sc,x,y,rr(24,36))])());
dr(260,520,810,860,5,(x,y)=>pick([()=>T.tuft(sc,x,y,rr(36,56),{n:11}),()=>T.fern(sc,x,y,rr(56,80),{n:8}),()=>T.bush(sc,x,y,rr(36,48),{cols:GR})])());
// foreground
add(800,()=>{T.mushroom(sc,1130,790,58);T.mushroom(sc,1172,806,38,{col:[.86,.62,.4]});T.tuft(sc,1085,800,40)});
add(850,()=>T.fern(sc,1430,905,170,{n:10,cols:[G.moss,[.42,.48,.28],[.3,.34,.24]]}));add(860,()=>T.broad(sc,1560,900,120,{cols:[[.5,.56,.4],G.deep,[.26,.3,.24]]}));
add(880,()=>T.broad(sc,60,900,130,{cols:[[.55,.58,.36],G.moss,[.28,.32,.22]]}));add(890,()=>T.fern(sc,190,925,130,{n:9,cols:[G.moss,[.42,.48,.28],[.3,.34,.24]]}));add(700,()=>T.tuft(sc,40,690,70,{n:12}));add(690,()=>T.tuft(sc,760,700,34));add(770,()=>T.tuft(sc,840,790,40));add(480,()=>T.tuft(sc,960,480,30));add(500,()=>T.tuft(sc,450,505,34));
obj.sort((a,b)=>a[0]-b[0]);for(const o of obj)o[1]();
sc.veil((x,y,b,m)=>{const d=(x*.62+y*.95);return .17*Math.exp(-(((d-430-30*b)/330)**2))},[1,.93,.68]);Q.finish(sc,{v:.45});
Q.bar(sc,800,836,8,56);Q.dial(sc,1522,78,44);Q.frame(sc);sc.save('a.png');
