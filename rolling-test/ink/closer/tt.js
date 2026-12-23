const E=require('./engine.js'),P=require('./paint.js');E.cfg.lw=.8;const sc=new E.Scene(1920,1080);const PI=Math.PI;
console.time('t');let t=P.bigTree(sc,480,900,{seed:7,R:85,H:560,lean:.05,holes:[[250,-.1,.2,.32,.2]],limbs:[{h:540,a:-2.3,len:330,w:34,back:1},{h:545,a:-1.35,len:360,w:36},{h:430,a:-.5,len:300,w:26,dx:.5},{h:500,a:-2.8,len:260,w:24,dx:-.4}]});console.timeLog('t');P.crown(sc,t.tips,{s:62,leaf:6.5,skip:.1});console.timeEnd('t');
t=P.bigTree(sc,1350,820,{seed:9,R:42,H:300,lean:-.1,n:9,limbs:[{h:290,a:-2.2,len:200,w:18},{h:290,a:-1,len:210,w:18},{h:220,a:-.4,len:150,w:12}]});P.crown(sc,t.tips,{s:42,leaf:5,cols:P.LC.rust,skip:.1});
P.thicket(sc,1000,1000,130);P.thicket(sc,1450,1000,170,{cols:P.LC.dark});P.thicket(sc,1720,950,90,{cols:P.LC.grey});sc.save('tt.png');
