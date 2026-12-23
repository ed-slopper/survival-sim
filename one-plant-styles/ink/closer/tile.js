const E=require('./engine.js'),P=require('./paint.js'),Q=require('./more.js');const {rr,ns,clamp}=E;const k=process.argv[2];E.srand(k==='grass'?3:5);E.cfg.lw=.8;const g=k==='grass',sc=new E.Scene(1280,1280);sc.hz=()=>-200;
const a=g?[.74,.65,.40]:[.86,.68,.48],b=g?[.52,.48,.29]:[.72,.53,.37];
sc.paint((x,y)=>{const n=ns(E.F.big,x,y)*.6+ns(E.F.mid,x*.6,y)*.35,t=clamp(.5+n*.26),z=1+.022*ns(E.F.paper,x*2,y*2);return[0,1,2].map(i=>(b[i]+(a[i]-b[i])*t)*z)});
P.rolls(sc,70,null,g?{}:{cols:[[.84,.66,.5],[.78,.58,.44],[.88,.74,.56]]});if(g)P.meadow(sc,2600,()=>1);else Q.cracks(sc,[[[-90,-90],[1370,-90],[1370,1370],[-90,1370]]],80,.55,(x,y)=>clamp(.4+ns(E.F.big,x,y)*.5),1.2);sc.save('tile.png');
