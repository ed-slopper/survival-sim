const E=require('./engine.js'),T=require('./things.js'),P=require('./paint.js'),F=require('./folk.js'),Q=require('./more.js'),NR=require('./near.js');const {R,rr,pick,clamp,ss,Ink,spline,wob,circ,blob,ns,n1,inside}=E,PI=Math.PI,LC=P.LC;
E.srand(31);E.cfg.lw=.95;const sc=new E.Scene(1920,1080),W=1920,H=1080,LX=640,LY=480;
P.land(sc,{hz:x=>330+30*((x-960)/960)**2,pal:{sky:[[.4,.3,.2],[.4,.3,.2]],sun:[.5,.4,.3],far:[.62,.46,.30],mid:[.66,.49,.32],near:[.40,.27,.18],a:[.74,.57,.37],b:[.46,.33,.24],light:[.88,.70,.42]},sx:640,sy:200,lx:LX,ly:690,lw:380,lh:160});
const rock=[{v:0,c:[.72,.56,.44],s:7,l:9},{v:.16,c:[.8,.66,.5],led:8,out:6,s:5,l:6},{v:.25,c:[.68,.52,.43],s:8,l:11},{v:.47,c:[.78,.64,.5],led:9,out:6,s:5,l:6},{v:.55,c:[.64,.5,.44],s:7,l:11},{v:.8,c:[.7,.56,.46],led:7,s:5,l:8}];
P.rolls(sc,110,null,{cols:[[.8,.64,.5],[.72,.56,.46],[.84,.7,.54]]});Q.cracks(sc,[[[0,380],[W,380],[W,H],[0,H]]],70,.4,(x,y)=>clamp(.3+ns(E.F.big,x,y)*.5)*ss(390,520,y),1.1);
Q.wall(sc,[[-40,760],[90,620],[190,520],[330,440],[520,396],[760,402],[980,382],[1230,400],[1430,440],[1600,520],[1740,630],[1960,790]],t=>640,rock,{flute:24,fw:210});
// a way on: wide, low, broken
{const p=wob([[1180,418],[1196,376],[1240,350],[1262,322],[1330,316],[1362,336],[1432,330],[1470,362],[1520,384],[1546,440],[1500,462],[1380,440],[1290,432]].flatMap((q,i,A)=>{const n=A[(i+1)%A.length];return[0,.2,.4,.6,.8].map(t=>[q[0]+(n[0]-q[0])*t,q[1]+(n[1]-q[1])*t])}),3,.05,true);sc.lay([p],[.2,.15,.13],1.1,{knock:1,disp:2});const I=new Ink(sc);I.loop(p,1.8);I.flush()}
// roots through the roof, as cords
for(let i=0;i<20;i++){const x0=rr(40,1880),L=rr(110,360),f=n1(),p=[];for(let k=0;k<=46;k++)p.push([x0+f(k*.09)*46+k*rr(-.3,.3),-20+k/46*L]);const w=rr(4,15);P.cord(sc,p,v=>w*(1-v)**.8+.7,{col:[.68,.54,.42]});if(R()<.7){const q=p[rr(14,30)|0],s=pick([-1,1]);P.cord(sc,spline([q,[q[0]+s*18,q[1]+26],[q[0]+s*22,q[1]+66],[q[0]+s*44,q[1]+rr(90,130)]],false,3),v=>w*.45*(1-v)+.5,{col:[.68,.54,.42]})}}
// broken stones, low
const st=(x,y,a,h)=>{sc.lay([blob(x+(x-LX)*.08,y+2,a*1.4,h*.25,.15)],P.VS,1,{soft:3,disp:3});const m=9,pt=[];for(let i=0;i<m;i++){const t=PI+i/(m-1)*PI;pt.push([x+Math.cos(t)*a*rr(.82,1.12),y+Math.sin(t)*h*rr(.8,1.12)])}pt.push([x+a*.7,y+h*.14],[x-a*.6,y+h*.14]);const q=wob(spline(pt,true,3),2,.05,true),s=x>LX?1:-1;sc.lay([q],[.8,.68,.54],1,{knock:1,edge:.4,eR:5,flow:.4});sc.lay([q.map(p=>[p[0]+s*a*.55,p[1]+h*.15])],P.VS,1,{clip:[q],soft:2,disp:2});const I=new Ink(sc);I.contour(q,1.4,{seg:40,gap:.4});I.flush();I.hatch([q],(u,v)=>PI/2+(u-x)/a*-.5*s,3.4,h*.5,.65,(u,v)=>clamp(s*(u-x)/a+.35),{d:.8})};
st(300,600,60,46);st(390,632,34,24);st(1120,560,44,34);st(1500,640,90,66);st(1395,690,40,28);st(800,520,26,18);st(470,860,46,30);
for(let i=0;i<46;i++){const x=rr(200,1700),y=rr(480,980),s=(y-240)/500;if(Math.abs(x-960)<100&&Math.abs(y-600)<130)continue;const b=blob(x,y,rr(3,10)*s,rr(2,6)*s,.2,8);sc.lay([b],[.8,.7,.6],1,{knock:.9});const I=new Ink(sc);I.contour(b,.8,{gap:.6});I.flush()}
for(const[x,y,s]of[[520,650,50],[760,664,56],[430,720,44],[840,560,36],[330,560,40]])P.thicket(sc,x,y,s,{fern:5,blades:8,cols:[[.86,.8,.5],[.6,.58,.36],[.4,.36,.26]]});
{const s=blob(1140,690,190,18,.12);sc.lay([s.map(p=>[p[0],p[1]+(p[0]-960)*.12])],[.45,.34,.33],1,{soft:3,disp:3})}
E.cfg.lw=1;const K=F.kit(sc,960,460,.85,0,.8);F.figure(K,'q',{spade:1});E.cfg.lw=.72;const sil=K.sil.slice();
// darkness laid on in washes, away from the lamp plant
const D=(x,y)=>Math.hypot(x-LX,(y-LY)*1.15);const box=[[-90,-90],[W+90,-90],[W+90,H+90],[-90,H+90]],nz=n1();
[[260,.3,[.72,.58,.48]],[380,.5,[.58,.45,.4]],[520,.6,[.48,.36,.33]],[690,.7,[.4,.3,.29]],[880,.75,[.36,.27,.27]],[1080,.7,[.34,.26,.27]]].forEach(([r,d,c],j)=>{const p=[];for(let i=0;i<120;i++){const t=i/120*2*PI,k=r*(1+.09*Math.sin(t*3+j*1.7)+.05*Math.sin(t*7+j)+.03*Math.sin(t*13+j*2));p.push([LX+Math.cos(t)*k,LY+Math.sin(t)*k/1.15])}sc.lay([{p:[box]},{cut:1,p:[p]}],c,d,{disp:12,soft:16+j*4,flow:.16,gran:.1})});
{const I=new Ink(sc);I.hatch([box],(x,y)=>-.72+.4*Math.sin(x*.005+y*.007)+.3*Math.sin(y*.014),6,46,.75,(x,y)=>D(x,y)<360||(Math.abs(x-960)<100&&Math.abs(y-540)<170)?0:ss(360,900,D(x,y))*.7*clamp(.3+ns(E.F.big,x*1.3,y*1.3)*.6),{d:.7})}
{const sh=(dx,dy)=>sil.map(p=>p.map(q=>[q[0]+dx,q[1]+dy]));sc.lay([{p:sil},{cut:1,p:sh(-20,2)}],[.42,.33,.35],.9,{soft:4,clip:sil,disp:1});sc.lay([{p:sil},{cut:1,p:sh(8,2)}],[1,.86,.5],.6,{knock:.42,kcol:[1,.92,.62],soft:1.6,clip:sil,disp:1})}
sc.veil((x,y,b,m)=>{const d=D(x,y);return .3*Math.exp(-((d/210)**2))+.2*Math.exp(-((d/420)**2))*(1+.25*b)},[1,.80,.42]);
require('./lamp.js')(sc,LX,668,330,5,{glow:.3});
sc.veil((x,y)=>.2*Math.exp(-((D(x,y-0)/190)**2)),[1,.88,.55]);
for(let i=0;i<60;i++){const a=rr(0,6.28),r=rr(90,470),x=LX+Math.cos(a)*r,y=LY+Math.sin(a)*r*.7;sc.lay([circ(x,y,rr(1,2.6),undefined,8)],[1,.92,.6],.6,{knock:.85,kcol:[1,.95,.7],disp:.2,soft:.5})}
E.srand(8);NR.row(sc,{cols:[[.24,.17,.12],[.17,.12,.09],[.12,.08,.07]],c:[.2,.14,.1],at:[60,1850],gap:.4});
sc.glaze((x,y,b)=>.5*ss(820,1080,y+b*16)+.5*ss(600,960,Math.abs(x-960)+b*30),[.5,.38,.36]);
require('./ui.js')(sc);sc.save('cave.png');
