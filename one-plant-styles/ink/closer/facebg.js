const E=require('./engine.js'),T=require('./things.js'),P=require('./paint.js');const {rr,ns,pick}=E,LC=P.LC;
module.exports=sc=>{E.srand(41);E.cfg.lw=1;P.land(sc,{hz:x=>640+40*((x-960)/960)**2,pal:{sky:[[.62,.58,.46],[.87,.75,.52]],sun:[1,.89,.6],far:[.78,.67,.45],mid:[.54,.49,.3],near:[.36,.31,.2],a:[.66,.56,.33],b:[.36,.35,.22],light:[.84,.71,.43]},sx:330,sy:300,lx:500,ly:900,lw:700,lh:240});
 const mist=(y0,h,a,c=[.9,.79,.56])=>sc.veil((x,y,b)=>{const q=(y-y0)/h;return a*Math.exp(-q*q)*(1+.28*b)},c);
 for(const[x,R0,H0,s,p]of[[180,44,700,43,.66],[560,30,560,52,.76],[1330,34,600,61,.74]]){const t=P.bigTree(sc,x,700,{seed:s,R:R0,H:H0,n:9,pale:p,moss:0,limbs:[{h:H0*.7,a:-2.6,len:260,w:R0*.5},{h:H0*.8,a:-.5,len:300,w:R0*.5},{h:H0*.95,a:-1.4,len:240,w:R0*.6}]});P.crown(sc,t.tips,{s:60,leaf:7,pale:p-.08,cols:s%2?LC.rust:LC.grey,ink:.2})}
 mist(660,120,.55);const t=P.bigTree(sc,1690,900,{seed:9,R:150,H:940,n:13,twist:1.5,pale:.2,limbs:[{h:640,a:-2.75,len:420,w:42,dx:-.6},{h:560,a:-.4,len:300,w:40,dx:.6}]});P.crown(sc,t.tips,{s:80,leaf:9,pale:.2});
 for(let i=0;i<34;i++)P.thicket(sc,pick([rr(0,760),rr(1150,1920)]),rr(760,1080),rr(80,150),{pale:.25,cols:pick([LC.summer,LC.grey,LC.dark,LC.rust]),fern:4});P.meadow(sc,900,()=>1);
 require('./lamp.js')(sc,300,960,430,4);mist(800,220,.28);
 P.shaft(sc,{x:120,y:-100,a:.75,w0:70,sp:.16,len:1500,s:.34,c:[1,.88,.58]});P.shaft(sc,{x:480,y:-100,a:.8,w0:30,sp:.08,len:1400,s:.24,c:[1,.88,.58]});sc.glaze((x,y)=>.35*E.ss(1000,1900,x),[.6,.47,.42]);E.srand(4)};
