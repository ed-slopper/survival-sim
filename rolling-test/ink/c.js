const E=require('./engine.js'),T=require('./things.js'),Q=require('./more.js');const {R,rr,pick,clamp,ss,Ink,spline,wob,circ,blob,n1,inside}=E,{G}=T,PI=Math.PI;
E.srand(+process.argv[2]||31);const W=790,H=580,sc=new E.Scene(W,H),LX=252,LY=262;
sc.glaze((x,y,b,m,p)=>.8+.14*b+.06*m+.08*p,[.78,.6,.44]);
for(let i=0;i<22;i++)sc.lay([blob(rr(0,W),rr(0,H),rr(50,150),rr(14,40),.35,14)],pick([[.74,.56,.42],[.8,.64,.46],[.7,.54,.46]]),rr(.3,.6),{disp:6,edge:.5,eR:5,flow:.6,gran:.25});
Q.cracks(sc,[[[0,150],[W,150],[W,H],[0,H]]],36,.5,(x,y)=>{const n=((y*2&1023)*1024+(x*2&1023));return clamp(.4+E.F.big[n]*.5)},.9);
const rock=[{v:0,c:[.66,.47,.35],s:7,l:7},{v:.22,c:[.74,.58,.42],led:6,out:5,s:5},{v:.32,c:[.6,.44,.36],s:7,l:8},{v:.6,c:[.7,.56,.44],led:7,out:5,s:5},{v:.68,c:[.54,.42,.38],s:6,l:8}];
Q.wall(sc,[[-20,330],[40,262],[90,205],[180,172],[290,160],[400,172],[510,158],[610,190],[680,250],[740,330],[810,420]],t=>260,rock,{flute:13,fw:120});
// openings: a darker passage
{const p=spline([[520,172],[522,120],[545,84],[580,80],[606,108],[616,190],[570,186]],true);sc.lay([p],[.2,.15,.15],1.2,{knock:1,disp:2,edge:.3});const I=new Ink(sc);I.loop(p,1.6);I.flush();I.hatch([p.map(q=>[(q[0]-568)*1.22+568,(q[1]-135)*1.12+128])],(x,y)=>PI/2+.25*Math.sin(x*.05),3.2,16,.8,(x,y)=>y>176?0:.6)}
// roots down from the roof
{const I=new Ink(sc);for(let i=0;i<17;i++){const x0=rr(20,770),L=rr(60,190),p=[],f=n1();let a=PI/2;for(let k=0;k<=40;k++){p.push([x0+f(k*.12)*20,-12+k/40*L])}const w=rr(2,7),t=T.tube(p,k=>w*(1-k)**.8+.5);sc.lay([t.poly],[.56,.42,.32],1,{knock:1,disp:.7,edge:.4});I.contour(t.L,1.1,{seg:20});I.contour(t.Q,1.1,{seg:20});for(let k=0;k<w;k++){const u=rr(-.7,.7),b=rr(0,20)|0;I.line(p.slice(b,b+rr(8,18)|0).map((q,j)=>[q[0]+(t.L[b+j][0]-q[0])*u,q[1]]),.6)}I.flush();for(let k=0;k<5;k++){const q=p[Math.floor(rr(15,40))],s=pick([-1,1]);I.line(spline([q,[q[0]+s*8,q[1]+10],[q[0]+s*rr(8,16),q[1]+rr(18,34)]]),.9,{taper:.7})}I.flush()}}
// stalagmites, stones
for(const[x,y,h]of[[90,300,70],[120,318,40],[655,330,80],[690,352,48],[478,196,34]]){const p=wob(spline([[x-h*.28,y],[x-h*.12,y-h*.5],[x-h*.02,y-h],[x+h*.05,y-h*.96],[x+h*.13,y-h*.45],[x+h*.3,y],[x,y+h*.08]],true),1.2,.1,true);T.shadow(sc,x+(x-LX)*.12,y,h*.5,h*.14,.7);sc.lay([p],[.72,.58,.44],1,{knock:1,disp:.8,edge:.5,eR:3});const far=x>LX;sc.lay([[[x+(far?.02:-.02)*h,y-h*1.1],[x+(far?h:-h),y-h],[x+(far?h:-h),y+h*.2],[x,y+h*.2]]],[.46,.36,.36],.8,{clip:[p],disp:2,edge:.4});const I=new Ink(sc);I.loop(p,1.3);I.flush();I.hatch([p],.25,2.8,h*.2,.65,(u,v)=>clamp((far?1:-1)*(u-x)/(h*.2)+.35),{d:.85})}
for(let i=0;i<40;i++){const x=rr(20,W-20),y=rr(240,H-60);if(Math.abs(x-395)<45&&Math.abs(y-300)<70)continue;T.stone(sc,x,y,rr(3,10),rr(2,5),{cr:0,th:.4,lw:.7,col:[.74,.62,.5]})}
for(const[x,y,h]of[[330,205,22],[352,212,15],[600,300,24],[622,312,16],[150,420,26]])T.mushroom(sc,x,y,h,{col:[.74,.62,.6]});
for(const[x,y,h]of[[196,342,30],[310,330,26],[330,286,20],[178,268,22]])T.fern(sc,x,y,h,{n:7,cols:[[.72,.72,.42],G.olive,G.moss]});
// long shadow of the player
{const s=blob(478,346,92,12,.1);sc.lay([s.map(p=>[p[0],p[1]+(p[0]-395)*.17])],[.42,.32,.32],.9,{soft:1.5,disp:2,edge:.3})}
T.SIL.length=0;T.player(sc,395,338,98,'reach',{lw:.85,turn:-2.6,look:-.8,noShadow:1});const sil=T.SIL.slice();
// ---- darkness, in laid washes away from the light
const D=(x,y)=>Math.hypot(x-LX,(y-LY)*1.18);
const nz=n1(),ny=n1();const ring=(r,j)=>{const p=[];for(let i=0;i<90;i++){const t=i/90*2*PI,k=r*(1+.07*nz(t*3+j)*Math.sin(t/2)+.05*ny(Math.cos(t)*4+j));p.push([LX+Math.cos(t)*k,LY+Math.sin(t)*k/1.12])}return p};
const box=[[-60,-60],[W+60,-60],[W+60,H+60],[-60,H+60]];
[[150,.24,[.68,.58,.54]],[215,.42,[.52,.46,.5]],[290,.55,[.4,.38,.46]],[375,.62,[.34,.34,.44]],[470,.62,[.3,.31,.42]]].forEach(([r,d,c],j)=>sc.lay([{p:[box]},{cut:1,p:[ring(r,j)]}],c,d,{disp:9,soft:3,edge:.35,eR:7,flow:.4,gran:.18}));
{const I=new Ink(sc);I.hatch([box],(x,y)=>-.75+.5*Math.sin(x*.011+y*.017)+.35*Math.sin(y*.03),3.2,14,.65,(x,y)=>D(x,y)<190||(Math.abs(x-395)<36&&Math.abs(y-292)<56)?0:ss(170,420,D(x,y))*.75*clamp(.35+E.F.big[((y*3&1023)*1024)+(x*3&1023)]*.6),{d:.75})}
// the glow
sc.veil((x,y,b,m)=>{const d=D(x,y);return .55*Math.exp(-((d/85)**2))+.26*Math.exp(-((d/170)**2))*(1+.25*b)},[1,.86,.45]);
{const sh=(dx,dy)=>sil.map(p=>p.map(q=>[q[0]+dx,q[1]+dy]));sc.lay([{p:sil},{cut:1,p:sh(-7,1)}],[.5,.42,.46],.65,{disp:.6,edge:.3});sc.lay([{p:sil},{cut:1,p:sh(5,.6)}],[1,.84,.42],.6,{knock:.5,kcol:[1,.95,.7],disp:.8,soft:.4,edge:0})}
// ---- the plant that glows
{const I=new Ink(sc);const x=LX,y=305;const gl=[.98,.84,.4];T.broad(sc,x,y,44,{n:9,inner:0,cols:[[.86,.82,.42],[.7,.72,.36],[.5,.52,.3]]});
 for(const[k,s,h]of[[0,-1,96],[1,1,84],[2,-1,58],[3,1,62]]){const p=[];let a=-PI/2+s*.34*(k<2?1:1.9),px=x+s*4,py=y-4;for(let i=0;i<80;i++){p.push([px,py]);const t=i/80;px+=Math.cos(a)*h*1.5/80*(1-t*.6);py+=Math.sin(a)*h*1.5/80*(1-t*.6);a+=s*(t<.4?-.004:.02+(t-.4)*.52)}const t=T.tube(p,q=>3.4*(1-q*.7)+.4);sc.lay([t.poly],[.8,.78,.36],1,{knock:1,disp:.3,edge:.5,eR:1.5});I.contour(t.L,.9);I.contour(t.Q,.9);I.flush();const e=p[79];const o=circ(e[0],e[1],4.2);T.flat(sc,[o],[1,.95,.62]);I.loop(o,.8);I.flush()}
 // the lamp-bud: translucent, veined, slit open
 const st=T.tube(spline([[x,y],[x-3,y-40],[x+1,y-72]]),()=>3.4);sc.lay([st.poly],[.72,.72,.36],1,{knock:1});I.line(st.L,1);I.line(st.Q,1);I.flush();
 const by=y-104,bud=spline([[x,by-44],[x-10,by-30],[x-25,by-8],[x-27,by+14],[x-14,by+31],[x,by+35],[x+15,by+31],[x+27,by+13],[x+25,by-9],[x+9,by-31]],true,2);sc.lay([bud],[.98,.74,.3],1,{knock:1,kcol:[1,.99,.88],edge:1,eR:9,flow:.3,g:(u,v)=>.15+1.1*Math.pow(clamp(Math.hypot((u-x)/27,(v-by)/38)),2)});
 for(const k of[-.75,-.38,0,.38,.75])I.line(spline([[x,by-42],[x+k*24,by-8],[x+k*25,by+12],[x+k*5,by+33]]),k?.7:.9,{taper:.4});for(let i=0;i<16;i++){const k=rr(-.8,.8),v=rr(-20,24);I.line([[x+k*24,by+v],[x+k*24+4,by+v-3],[x+k*24+8,by+v-3.4]],.45,{taper:.5})}I.flush({clip:[bud],col:[.6,.3,.1]});I.loop(bud,1.3);I.flush();
 for(const s of[-1,-.35,.35,1]){const q=T.leafPoly(x+s*3,by+36,-PI/2+s*1.1,26,11,-s*.6,9);sc.lay([q],[.7,.72,.36],1,{knock:1,edge:.5});I.cut(q);I.loop(q,.9);I.flush()}
 // seedlings of the same kind, waking
 for(const[X,Y,h]of[[318,352,24],[186,316,18],[345,238,15],[196,432,17]]){const p=spline([[X,Y],[X-1,Y-h*.5],[X+h*.18,Y-h]]);const t=T.tube(p,()=>1.1);sc.lay([t.poly],[.76,.76,.4],1,{knock:1,disp:.2});I.line(t.L,.7);I.line(t.Q,.7);for(const s of[-1,1]){const q=T.leafPoly(X,Y-1,-PI/2+s*1.1,h*.5,h*.2,s*.5,7);sc.lay([q],[.7,.72,.38],1,{knock:1,disp:.2});I.loop(q,.7,{re:0})}const b=spline([[X+h*.18,Y-h*1.45],[X+h*.02,Y-h*1.12],[X+h*.1,Y-h*.92],[X+h*.26,Y-h*.92],[X+h*.34,Y-h*1.12]],true,1.5);sc.lay([b],[1,.86,.44],1,{knock:1,kcol:[1,.98,.85],edge:.8,eR:2,disp:.2});I.loop(b,.8,{re:0});I.flush();sc.lay([circ(X+h*.18,Y-h*1.1,h*.9)],[1,.96,.8],1,{knock:.28,kcol:[1,.9,.55],soft:h*.35,flow:.1,gran:.05})}
 // motes
 for(let i=0;i<34;i++){const a=rr(0,6.28),r=rr(45,170),u=x+Math.cos(a)*r,v=by+Math.sin(a)*r*.9;sc.lay([circ(u,v,rr(.8,2.3),undefined,8)],[1,.9,.55],.8,{knock:1,kcol:[1,.95,.7],disp:.2,soft:.3})}
 const h=sc;sc.veil((u,v)=>.34*Math.exp(-(((u-x)**2+(v-by)**2)/(62**2))),[1,.93,.6])}
Q.finish(sc,{v:.35});Q.bar(sc,W/2,H-38,8,34);Q.dial(sc,W-46,46,25);Q.frame(sc,7);sc.save('c.png');
