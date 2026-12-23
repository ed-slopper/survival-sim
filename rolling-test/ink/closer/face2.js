const E=require('./engine.js'),F=require('./folk.js');E.srand(+process.argv[2]||4);const sc=new E.Scene(1920,1080);
const fs=require('fs');
E.cfg.lw=1;const K=F.kit(sc,960,470,5.4,.04,2.1);
if(F.bust)F.bust(K);
F.head(K);sc.veil((x,y)=>.10*Math.exp(-(((x-560)/300)**2)),[1,.88,.58]);sc.save('face2.png');
