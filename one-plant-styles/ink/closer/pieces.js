// one upright piece, drawn on a given flat colour; pieces.py draws it on two and works out the transparency
const E=require('./engine.js'),T=require('./things.js'),P=require('./paint.js'),F=require('./folk.js'),Q=require('./more.js'),NR=require('./near.js');const {rr}=E,LC=P.LC;E.cfg.lw=.8;
const fig=(v,o)=>[330,350,sc=>{E.cfg.lw=1;F.figure(F.kit(sc,170,82,1,0,.9),v,o)},13];
const D={};for(const[v,n]of[['q','side'],['f','front'],['b','back']]){D[`player ${n}`]=fig(v,{});for(let i=0;i<4;i++)D[`player ${n} step ${i+1}`]=fig(v,{walk:i})}
D['player side shovel']=fig('q',{spade:1});D['player side holding']=fig('q',{hold:1});
D.goat=[260,230,sc=>{E.cfg.lw=1;F.goat(F.kit(sc,135,222,1.1,0,.8))},5];
const tree=(x,y,o,c)=>sc=>{const t=P.bigTree(sc,x,y,o);if(c)P.crown(sc,t.tips,c)};
const L4=(H,k)=>[{h:H*.95,a:-1.95,len:260*k,w:30*k},{h:H*.95,a:-1.0,len:290*k,w:32*k},{h:H*.7,a:-.35,len:280*k,w:24*k,dx:.5},{h:H*.76,a:-2.85,len:240*k,w:22*k,dx:-.5}];
D['tree green']=[900,940,tree(440,820,{seed:7,R:78,H:430,n:11,twist:1.4,lean:.04,limbs:L4(430,1)},{s:64,leaf:6,skip:.08}),7];
D['tree rust']=[900,900,tree(440,780,{seed:23,R:70,H:400,n:11,twist:-1.6,lean:.08,limbs:L4(400,1)},{s:58,leaf:5.6,cols:LC.rust,skip:.08}),23];
D['tree bare']=[540,600,tree(270,550,{seed:14,R:34,H:220,n:8,twist:2,moss:0,limbs:[{h:210,a:-2.1,len:180,w:18},{h:210,a:-.85,len:200,w:19},{h:140,a:-.25,len:130,w:11}]}),14];
D['tree grey']=[780,690,tree(390,630,{seed:43,R:42,H:300,n:9,twist:1.2,limbs:L4(300,.7)},{s:44,leaf:5,cols:LC.grey,skip:.1}),43];
D['tree trunk near']=[1000,1120,tree(500,960,{seed:9,R:112,H:940,n:13,twist:1.6,lean:-.03,limbs:[{h:560,a:-2.75,len:300,w:32,dx:-.6},{h:640,a:-.4,len:300,w:34,dx:.6}]},{s:60,leaf:6.5}),9];
D.ship=[420,420,sc=>{Q.pod(sc,205,360,120);for(let i=0;i<10;i++)P.lace(sc,205+rr(-135,135),378+rr(-6,14),rr(24,50),rr(9,18),{leaf:4.4,cols:LC.dark,hole:-.5});for(const[a,b]of[[-78,-136],[-26,-156],[40,-154],[92,-118]])P.lace(sc,205+a,360+b,rr(22,42),rr(7,14),{leaf:4,hole:-.3})},3];
D['lamp plant']=[620,400,sc=>require('./lamp.js')(sc,310,372,270,4),6];
const tk=(o,s=110)=>[s*2.9,s*1.5,sc=>P.thicket(sc,s*1.45,s*1.3,s,o),0];
D['undergrowth 1']=[...tk({}).slice(0,3),1];D['undergrowth 2']=[...tk({cols:LC.dark,fern:8}).slice(0,3),2];D['undergrowth 3']=[...tk({cols:LC.rust}).slice(0,3),3];D['undergrowth 4']=[...tk({cols:LC.grey,fern:3,blades:30}).slice(0,3),4];
D['fern']=[...tk({fern:13,blades:4,leaf:5},130).slice(0,3),5];D['dry grass']=[...tk({fern:0,blades:46,cols:[[.88,.78,.5],[.7,.58,.36],[.5,.38,.28]]},90).slice(0,3),6];
D['near leaves 1']=[520,300,sc=>NR.bunch(sc,260,300,1.05),7];D['near leaves 2']=[620,260,sc=>{P.thicket(sc,310,250,210,{cols:[[.4,.35,.22],[.3,.25,.17],[.22,.17,.14]],fern:10,blades:30,leaf:11})},8];
D.sprout=[120,110,sc=>{E.cfg.lw=1;F.sprout(F.kit(sc,60,95,1.6,0,.9),0,0,1.1)},9];
const n=process.argv[2];if(n==='list'){console.log(Object.keys(D).join('\n'));process.exit()}
const d=D[n],bg=process.argv[3]==='w'?[.95,.95,.95]:[.35,.35,.35];E.srand(d[3]*31+5);const sc=new E.Scene(Math.round(d[0]),Math.round(d[1]),bg);d[2](sc);sc.save(process.argv[4]);
