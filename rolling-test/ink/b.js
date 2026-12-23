const E=require('./engine.js'),T=require('./things.js'),Q=require('./more.js');const {R,rr,pick,clamp,ss,Ink,spline,wob,circ,blob,n1,inside}=E,{G}=T,PI=Math.PI;
E.srand(+process.argv[2]||21);const W=790,H=580,sc=new E.Scene(W,H);
sc.glaze((x,y,b,m,p)=>.7+.14*b+.06*m+.06*p,[.88,.68,.44]);
for(let i=0;i<26;i++)sc.lay([blob(rr(0,W),rr(0,H),rr(50,150),rr(14,40),.35,14)],pick([[.82,.6,.4],[.86,.7,.46],[.78,.56,.42],[.9,.74,.5]]),rr(.3,.6),{disp:5,edge:.45,eR:5,flow:.35,gran:.2});
const clay=[{v:0,c:[.74,.45,.3],led:0,s:6},{v:.13,c:[.86,.66,.42],peb:0,led:5,out:0},{v:.19,c:[.7,.62,.52],peb:2,led:7,out:5},{v:.27,c:[.76,.44,.29],s:8,l:7,out:0},{v:.47,c:[.86,.62,.36],led:6,out:4},{v:.54,c:[.68,.4,.29],s:7,l:7},{v:.7,c:[.88,.78,.6],led:6,out:4},{v:.745,c:[.64,.55,.57],s:6,l:6},{v:.86,c:[.84,.6,.4],led:5,out:3},{v:.91,c:[.7,.6,.6],s:5,l:4}];
const ter=p=>p;
// far end of the ravine
sc.veil((x,y,b,m)=>(.8+.1*b)*(1-ss(10,150,y)),[.8,.84,.84]);
Q.wall(sc,[[330,72],[400,84],[470,70],[540,82],[640,60]],()=>120,clay.map(k=>({...k,peb:0})),{pale:.62,ink:.5,flute:6,fw:46});
sc.veil((x,y,b,m)=>(.5+.12*b)*(1-ss(40,170,y)),[.82,.85,.84]);
Q.wall(sc,[[400,118],[440,128],[470,112],[490,80]],()=>180,clay.map(k=>({...k,peb:0})),{pale:.45,ink:.65,flute:7,fw:46});Q.talus(sc,spline([[400,120],[440,130],[474,112]]),14,[.86,.72,.55]);
sc.veil((x,y,b,m)=>(.32+.1*b)*(1-ss(30,190,y)),[.84,.85,.82]);
Q.wall(sc,[[560,120],[610,170],[640,150]],()=>210,clay.map(k=>({...k,peb:0})),{pale:.4,ink:.7,flute:7,fw:60});
sc.veil((x,y,b,m)=>(.25+.1*b)*(1-ss(20,200,y)),[.86,.85,.8]);
// the floor: cracks
Q.cracks(sc,[[[0,60],[W,60],[W,H],[0,H]]],34,.5,(x,y)=>{const n=((y*2&1023)*1024+(x*2&1023));return clamp(.45+E.F.big[n]*.55)*ss(60,240,y)},1);
// right wall, going up out of view
const A=Q.wall(sc,[[612,190],[655,262],[640,330],[715,392],[800,430]],t=>330+40*t,clay,{light:'right',flute:12,fw:80});
// left wall
const B=Q.wall(sc,[[-20,452],[70,470],[150,438],[215,392],[268,330],[318,262],[350,190],[402,128],[420,70]],t=>436-150*t,clay,{flute:14,fw:86});
// top of left wall: plateau seen from above
const top=B.top;const pl=top.concat([[430,-20],[-20,-20]]);sc.lay([pl],[.86,.68,.45],1,{knock:.95,disp:1,edge:.4,eR:5,flow:.5,gran:.25});Q.cracks(sc,[pl],30,.5,()=>.55,.8);{const I=new Ink(sc);I.contour(top,1.8);I.flush();
 // roots and grass hanging over the edge
 for(let i=0;i<34;i++){const p=top[Math.floor(rr(0,top.length))],f=n1(),L=rr(14,60),q=[];for(let k=0;k<12;k++)q.push([p[0]+f(k*.4)*7,p[1]-1+k/11*L]);I.line(q,rr(.8,1.7),{taper:.7})}I.flush()}
for(let i=0;i<9;i++){const p=top[Math.floor(rr(0,top.length))];T.tuft(sc,p[0],p[1]+2,rr(14,24),{n:7,col:[.76,.68,.38]})}
// slumped earth at the feet of the walls
Q.talus(sc,B.bot,34);Q.talus(sc,A.bot,30);
function boulder(x,y,a,h){T.shadow(sc,x+a*.6,y+2,a*1.35,h*.24,.85);const o=spline([[x-a,y-h*.1],[x-a*.92,y-h*.62],[x-a*.5,y-h*.98],[x+a*.35,y-h],[x+a*.85,y-h*.72],[x+a,y-h*.2],[x+a*.6,y+h*.08],[x-a*.5,y+h*.08]],true,3).map((p,i)=>p),q=wob(o,1.6,.06,true);sc.lay([q],[.84,.74,.6],1,{knock:1,disp:1,edge:.5,eR:5,flow:.4,gran:.2});const f=[[x-a*1.2,y-h*.5],[x-a*.4,y-h*.6],[x+a*.2,y-h*.52],[x+a*.6,y-h*.68],[x+a*1.2,y-h*.9],[x+a*1.2,y+h*.3],[x-a*1.2,y+h*.3]];sc.lay([f],[.62,.5,.5],.85,{clip:[q],disp:3,edge:.55,eR:3});const I=new Ink(sc);I.loop(q,1.6);I.contour(wob(spline(f.slice(0,5)),2,.1),1.1);I.contour(wob(spline([[x+a*.2,y-h*.52],[x+a*.28,y-h*.2],[x+a*.12,y+h*.1]]),2,.15),1);I.contour(wob(spline([[x-a*.4,y-h*.6],[x-a*.55,y-h*.3],[x-a*.4,y]]),2,.15),.8);I.flush({clip:[q]});I.loop(q,1);I.flush();I.hatch([q],1.1,2.8,h*.3,.65,(u,v)=>clamp((v-(y-h*.5))/h*1.3+(u-x)/a*.35),{d:.85});I.hatch([q],2.3,3.2,h*.25,.55,(u,v)=>clamp((v-(y-h*.35))/h+(u-x)/a*.5-.25),{d:.8})}
boulder(560,352,48,62);boulder(505,470,30,32);
for(let i=0;i<34;i++){const x=rr(0,W),y=rr(250,H);if(Math.abs(x-395)<45&&Math.abs(y-300)<70)continue;if(inside([A.all,B.all],x,y))continue;T.stone(sc,x,y,rr(2,7),rr(1.4,4),{cr:0,th:.4,lw:.6})}
for(const[x,y]of[[300,372],[470,215],[120,520],[600,470],[690,520]])T.tuft(sc,x,y,rr(16,24),{n:7,col:[.8,.7,.42]});
T.tree(sc,655,505,120,{seed:104,leaves:false,gnarl:2,w:.07,roots:6,bark:[.72,.6,.48]});T.tuft(sc,628,508,16,{n:7,col:[.8,.7,.42]});
{const f=(x,y,s)=>{T.stone(sc,x,y,s,s*.5,{th:.5,cr:1});T.stone(sc,x+s*1.5,y+3,s*.6,s*.35,{th:.5,cr:0})};f(180,520,15);f(470,395,9);f(335,455,10)}
T.player(sc,395,338,98,'plant',{lw:.85});
Q.finish(sc,{v:.75});Q.bar(sc,W/2,H-38,8,34);Q.dial(sc,W-46,46,25);Q.frame(sc,7);sc.save('b.png');
