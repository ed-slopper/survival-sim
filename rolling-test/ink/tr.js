const E=require('./engine.js'),T=require('./things.js');const sc=new E.Scene(2400,1100);const RD=[[.9,.68,.32],[.8,.45,.22],[.55,.3,.22]];
for(let i=0;i<10;i++){const r=i/5|0;T.tree(sc,240+(i%5)*480,520+r*550,440,{seed:100+i+(+process.argv[2]||0),gnarl:1.35,lean:i%2?.14:-.14,w:.09,fol:.92,roots:9,...(i%2?{cols:RD,accent:[.85,.4,.2]}:{})})}
sc.save('tr.png')
