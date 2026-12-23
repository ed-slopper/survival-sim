const E=require('./engine.js'),T=require('./things.js'),P=require('./paint.js'),F=require('./folk.js'),Q=require('./more.js');const {R,rr,pick,clamp,ss,Ink,spline,wob,circ,blob,ns}=E,PI=Math.PI,mix=T.mix,LC=P.LC;
E.srand(12);E.cfg.lw=.75;const sc=new E.Scene(1920,1080),W=1920,H=1080;
P.land(sc,{pal:{sky:[[.66,.62,.50],[.86,.74,.52]],sun:[1,.88,.58],far:[.80,.69,.46],mid:[.56,.50,.30],near:[.36,.30,.18],a:[.72,.60,.35],b:[.38,.37,.22],light:[.90,.76,.46]},sx:420,sy:150,lx:900,ly:600,lw:520,lh:210});
const hz=sc.hz;
const ridge=(b,amp,c,a)=>{const f=E.n1(),p=[[-20,340]];for(let x=-20;x<=1940;x+=12)p.push([x,hz(x)-b-f(x*.006)*amp-ns(E.F.mid,x*1.2,b*9)*3]);p.push([1940,340]);sc.lay([p],c,1,{knock:a,kcol:[.9,.82,.66],soft:1.5,disp:3,flow:.3})};
ridge(46,26,[.88,.86,.82],.55);ridge(16,16,[.84,.80,.7],.6);
const mist=(y0,h,a,c=[.88,.77,.55])=>sc.veil((x,y,b,m)=>{const q=(y-(hz(x)+y0))/h;return a*Math.exp(-q*q)*(1+.28*b)},c);
for(const[x,d,R0,H0,s]of[[90,18,20,190,1],[250,8,13,150,2],[690,6,13,140,3],[1240,8,16,170,4],[1480,16,22,210,5],[1800,14,18,190,6],[1060,3,9,110,8]]){const t=P.bigTree(sc,x,hz(x)+d,{seed:40+s,R:R0,H:H0,n:7,pale:.68,lean:rr(-.15,.15),moss:0,sp:5,limbs:[{h:H0*.95,a:-2.2,len:H0*.5,w:R0*.42,dep:1},{h:H0*.95,a:-1.1,len:H0*.55,w:R0*.42,dep:1},{h:H0*.7,a:-.3,len:H0*.4,w:R0*.3,dep:1},{h:H0*.75,a:-2.8,len:H0*.4,w:R0*.3,dep:1}]});P.crown(sc,t.tips,{s:R0*1.7,leaf:3.4,pale:.62,cols:s%3?LC.grey:LC.rust,ink:.15,n:2.2})}
mist(6,60,.6);mist(-90,90,.35,[.92,.8,.56]);
E.srand(77);
for(let i=0;i<16;i++)P.thicket(sc,rr(0,W),hz(i*120)+rr(22,46),rr(40,70),{pale:.5,cols:pick([LC.grey,LC.summer,LC.rust]),fern:1,blades:8});mist(30,40,.4);
{const I=new Ink(sc);for(let i=0;i<420;i++){const x=rr(0,W),y=hz(x)+rr(8,22),l=rr(6,16);if(ns(E.F.big,x*2,60)<rr(-.6,.8))continue;I.line([[x,y],[x+rr(-2,3),y-l*.6],[x+rr(-5,6),y-l]],rr(.5,.9),{taper:.5})}I.flush({d:.45});}P.rolls(sc,130);P.meadow(sc,3600,(x,y)=>1-Math.exp(-(((x-960)/150)**2)));
// path, worn by one pair of boots
const path=spline([[660,372],[740,408],[800,470],[815,545],[850,630],[930,700],[1040,790],[1080,900],[1010,1100]],false,5),pw=t=>16+92*t*t+30*t;
{const t=T.tube(path,pw);sc.lay([t.poly],[.86,.76,.62],.9,{knock:.55,kcol:[.93,.8,.58],soft:7,disp:7,flow:.4,gran:.2});const I=new Ink(sc);for(let i=0;i<150;i++){const v=Math.pow(R(),.6),k=Math.floor(v*(path.length-1)),q=path[k],w=pw(k/path.length),x=q[0]+rr(-1.1,1.1)*w,l=w*rr(.12,.5);I.line(spline([[x,q[1]],[x+l*.5,q[1]+rr(-3,3)*v],[x+l,q[1]+rr(-2,4)*v]]),rr(.4,.9),{taper:.5})}for(let i=0;i<46;i++){const v=rr(.1,1),q=path[Math.floor(v*(path.length-1))],w=pw(v),r=rr(2,9)*(.3+v),x=q[0]+pick([-1,1])*w*rr(.5,1.1),b=blob(x,q[1],r*1.5,r*.75,.2,8);sc.lay([b],[.8,.7,.58],1,{knock:.9});sc.lay([b.map(p=>[p[0]+r*.3,p[1]+r*.3])],P.VS,.7,{clip:[b],disp:.5});I.contour(b.slice(0,b.length*.65|0),.9)}I.flush({d:.75})}
// the ship that is a home, half taken back by the land
Q.pod(sc,560,372,92);sc.lay([blob(610,368,120,34,.2)],P.VS,.5,{soft:9});for(let i=0;i<9;i++)P.lace(sc,560+rr(-110,110),385+rr(-6,16),rr(20,44),rr(8,17),{leaf:4,cols:LC.dark,hole:-.5});for(const[a,b]of[[-60,-104],[-20,-120],[30,-118],[70,-90]])P.lace(sc,560+a,372+b,rr(18,34),rr(6,12),{leaf:3.6,hole:-.3});
mist(100,46,.16,[.93,.8,.54]);
// the two old trees
E.srand(33);for(let i=0;i<20;i++)P.thicket(sc,rr(1180,1920),rr(520,610),rr(50,90),{cols:pick([LC.summer,LC.dark,LC.dark,LC.rust]),fern:3});
E.srand(5);{const t=P.bigTree(sc,1520,640,{seed:9,R:104,H:660,n:13,lean:-.05,twist:1.5,limbs:[{h:400,a:-2.75,len:430,w:34,dx:-.6},{h:520,a:-2.3,len:420,w:36,dx:-.4},{h:470,a:-.35,len:400,w:36,dx:.6},{h:600,a:-1.2,len:300,w:44}]});P.crown(sc,t.tips,{s:74,leaf:6.4,skip:.12})}
{const t=P.bigTree(sc,190,590,{seed:23,R:74,H:470,n:11,lean:.12,twist:-1.6,limbs:[{h:440,a:-1.9,len:260,w:30},{h:440,a:-.9,len:300,w:32},{h:330,a:-.35,len:290,w:24,dx:.5},{h:360,a:-2.9,len:200,w:22,dx:-.5}]});P.crown(sc,t.tips,{s:56,leaf:5.6,cols:LC.rust,skip:.12})}
E.srand(31);for(let i=0;i<20;i++)P.thicket(sc,rr(0,440),rr(560,720),rr(46,86),{cols:pick([LC.summer,LC.dark,LC.dark,LC.rust]),fern:3});for(let i=0;i<9;i++)P.thicket(sc,rr(1330,1900),rr(700,790),rr(26,46),{cols:pick([LC.summer,LC.dark]),fern:2});
require('./lamp.js')(sc,400,650,230,3);
T.curl;P.thicket(sc,1215,540,70,{cols:LC.summer,fern:5});
// furrows of a small bed, only told
{const I=new Ink(sc);for(let r=0;r<3;r++){const y=700+r*44,p=spline([[210-r*50,y+16],[420-r*20,y-4],[640+r*6,y+10]],false,5);sc.lay([T.tube(p,()=>10+r*3).poly],[.56,.43,.35],.9,{knock:.35,soft:4,disp:5});for(let i=0;i<30;i++){const a=rr(0,p.length*.8)|0,b=a+rr(6,18)|0;I.line(p.slice(a,b).map(q=>[q[0],q[1]+rr(-1,1)+(i%7-3)*3]),rr(.5,1))}I.flush({d:.7});for(let i=0;i<7;i++){const q=p[Math.floor((i+.5)/7*p.length)];P.thicket(sc,q[0]+rr(-8,8),q[1],rr(20,32)+r*4,{fern:1,blades:6,cols:i%3?LC.summer:LC.grey})}}}
P.meadow(sc,3000,(x,y)=>y<430?0:Math.abs(x-960)<150?.12:1,{pen:.65});
for(let i=0;i<15;i++){const v=rr(.35,.95),q=path[Math.floor(v*(path.length-1))],s=pick([-1,-1,1]);P.thicket(sc,q[0]+s*pw(v)*rr(1.05,1.5),q[1]+4,rr(26,44)*(.5+v*.7),{fern:1,blades:22,cols:LC.summer})}
const cel=(x,y,a,b)=>{sc.lay([blob(x+a*.55,y,a,b,.1)],P.VS,1,{soft:3,disp:3})};
cel(985,675,92,15);E.cfg.lw=1;F.figure(F.kit(sc,960,460,.85,0,.8),'q',{spade:1});
cel(1290,770,120,17);F.goat(F.kit(sc,1290,772,1.12,0,.8));E.cfg.lw=.75;
for(const[x,y,s]of[[890,682,26],[1040,684,30],[1180,778,40],[1370,782,46],[1270,786,30]])P.thicket(sc,x,y,s,{fern:1,blades:9});
P.shaft(sc,{x:330,y:-60,a:.98,w0:40,sp:.16,len:1050,s:.3,c:[1,.86,.55]});P.shaft(sc,{x:560,y:-60,a:.86,w0:26,sp:.09,len:1100,s:.2,c:[1,.86,.55]});P.shaft(sc,{x:120,y:-40,a:1.05,w0:30,sp:.1,len:900,s:.26,c:[1,.86,.55]});
E.srand(8);require('./near.js').row(sc);
sc.glaze((x,y,b)=>.6*ss(800,1080,y+b*16)*(.55+.45*Math.min(1,Math.abs(x-960)/700)).valueOf()+.25*ss(700,960,Math.abs(x-960)+b*30)*ss(1100,500,y),[.6,.47,.42]);
require('./ui.js')(sc);sc.save('garden.png');
