const E=require('./engine.js'),F=require('./folk.js');E.srand(4);const sc=new E.Scene(1600,900);E.cfg.lw=1;
F.figure(F.kit(sc,170,120,1.15,0,.9),'q',{spade:1});F.figure(F.kit(sc,430,120,1.15,0,.9),'q',{hold:1});F.figure(F.kit(sc,640,120,1.15,0,.9),'f');F.figure(F.kit(sc,860,120,1.15,0,.9),'b');
F.goat(F.kit(sc,1230,400,2,0,.95));
for(let i=0;i<4;i++){F.figure(F.kit(sc,110+i*170,560,.9,0,.8),'q',{walk:i});F.figure(F.kit(sc,860+i*190,560,.9,0,.8),i%2?'b':'f',{walk:i})}
sc.save('ft.png');
