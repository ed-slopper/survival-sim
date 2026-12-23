const E=require('./engine.js'),T=require('./things.js');E.srand(3);const sc=new E.Scene(300,200);T.SIL.length=0;T.player(sc,100,180,150,'reach');const sil=T.SIL.slice();console.log(sil.length,sil.filter(p=>p.some(q=>!isFinite(q[0]+q[1]))).length,sil.map(p=>p.length).join());
const sh=(dx,dy)=>sil.map(p=>p.map(q=>[q[0]+dx,q[1]+dy]));
const s2=new E.Scene(600,200);s2.lay([{p:sil},{cut:1,p:sh(5,.6)}],[.1,.1,.1],1,{});
const mv=(d)=>sil.map(p=>p.map(q=>[q[0]+d,q[1]]));
s2.lay([{p:mv(200)},{cut:1,p:mv(205)}],[.1,.1,.1],1,{disp:0});s2.lay([{p:mv(400)},{cut:1,p:mv(405)}],[1,.84,.42],.6,{knock:.5,kcol:[1,.95,.7],disp:.8,soft:.4,edge:0});s2.save('d.png')
