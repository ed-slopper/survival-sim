// first minutes with real clicks: wake, walk, plant, water with hands, dig, ledge at night
const{film,pic}=require('./hands.cjs'),fs=require('fs');const seed=+process.argv[2]||5;
film(async p=>{const shot=n=>p.screenshot({path:pic(n+'_'+seed),timeout:90000}).catch(e=>console.log('no picture',n));
await p.ev(()=>{calm();Start.wake();run(20);return{tools:G.tools,slots:UI.slots.map(s=>s.k),water:G.maxWater,name:G.land.name,cls:document.body.className}});await shot('v1');
await p.ev(()=>{run(70);const l=G.land;run(200);goTo(l.spring[0]+l.side*6,l.spring[1]+2);for(let i=0;i<14;i++)run(12);return[G.me.x,G.me.y,l.spring,l.water[l.I(...l.spring)],$('#hint').textContent]});await shot('v2');
await p.ev(()=>{const l=G.land;goTo(l.wake[0],l.wake[1]);run(100);hand(l.wake[0]|0,(l.wake[1]+4)|0);const h=G.sprig;const a=l.plantAt.slice();hand(...a);run(300);for(let i=0;i<10;i++)run(6);return{h,sprig:G.sprig,home:[l.homeI%l.W,l.homeI/l.W|0],at:a,pop:l.pop,hint:$('#hint').textContent}});await shot('v3');
await p.ev(()=>{const l=G.land,x=l.homeI%l.W,y=l.homeI/l.W|0,sp=l.spring;hand(sp[0],sp[1]);run(120);const c=typeof Water!=='undefined'?Water.hands():G.cup;hand(x,y);run(90);const w=l.wet[l.homeI];
 for(let i=0;i<9;i++){hand(x+4,y+3);run(40)}return{c,w,dirt:G.inv.dirt,tip:G.tip,slots:UI.slots.map(s=>s.k),hint:$('#hint').textContent}});await shot('v4');
await p.ev(()=>{Start.calm();const l=G.land;G.hour=19.4;l.st=3;goTo(l.pod[0],l.pod[1]+1.2);run(330);for(let i=0;i<10;i++)run(6);return[G.me.x-l.pod[0],G.me.y-l.pod[1],$('#hint').textContent]});await shot('v5');
await p.ev(()=>{for(let k=0;k<4;k++){Game.sleep();for(let i=0;i<200;i++)Game.frame(1/30);calm()}const l=G.land;const T=Game.thing({x:0,y:0,i:0,wx:l.wake[0]+2.9,wy:l.wake[1]+1.5});if(T)Game.do(T);run(30);const o={day:G.day,T:T&&T.name,tools:G.tools,slots:UI.slots.map(s=>s.k+':'+s.t),pop:l.pop,ripe:Seeds.ripe(l,l.homeI),hint:$('#hint').textContent};goTo(l.homeI%l.W+2,(l.homeI/l.W|0)+2);run(300);for(let i=0;i<10;i++)run(6);return o});await shot('v6');console.log('errors',p.errs.length);
},{seed});
