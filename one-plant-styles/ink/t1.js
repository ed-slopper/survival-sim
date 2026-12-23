const E=require('./engine.js'),T=require('./things.js');E.srand(5);const sc=new E.Scene(1000,620);
console.time('all');T.tree(sc,260,480,440);console.timeLog('all');
T.player(sc,560,560,150,'spade');T.player(sc,700,560,150,'plant');T.player(sc,860,560,100,'reach');
T.goat(sc,620,340,80);T.fern(sc,480,250,110);T.broad(sc,750,250,80);T.flower(sc,840,250,120,{r:32});T.bells(sc,900,240,150);T.mushroom(sc,720,390,60);T.tuft(sc,820,390,40);T.stone(sc,900,400,50,20);console.timeEnd('all');sc.save('t1.png');
