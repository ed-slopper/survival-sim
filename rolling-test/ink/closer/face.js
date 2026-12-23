const E=require('./engine.js'),F=require('./folk.js');E.srand(+process.argv[2]||4);const sc=new E.Scene(1920,1080);
const fs=require('fs');if(fs.existsSync('facebg.js'))require('./facebg.js')(sc);
E.cfg.lw=1;const K=F.kit(sc,960,470,5.4,.04,2.1);
const B=F.kit(sc,970,456,6.1,.03,2.1);F.bust(B);K.torso=B.torso;K.sil=[];
F.head(K);sc.veil((x,y)=>.10*Math.exp(-(((x-560)/300)**2)),[1,.88,.58]);sc.save('face.png');
