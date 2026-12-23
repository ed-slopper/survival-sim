// the beginning with nothing but the mouse, or nothing but the keys: true events. node two.cjs mouse|keys [use key]
const {chromium}=require('playwright'),fs=require('fs');const M=process.argv[2]==='mouse',KEY=process.argv[3]||'f';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});const p=await (await b.newContext({viewport:{width:1000,height:600}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(k=>{let a=7919*3;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};window.START_HANDS=1;if(k!=='f')localStorage.setItem('oneplant.keys',JSON.stringify({use:k}))},KEY);await p.goto('file://'+process.env.GAME+'/index.html?ai=off');await p.waitForTimeout(700);
const ev=(f,a)=>p.evaluate(f,a),st=t=>ev(t=>{const l=G.land,o=[];return t+': '+JSON.stringify({paused:Game.paused,day:G.day,h:+(G.hour||0).toFixed(1),sprig:G.sprig,tip:G.tip,cup:!!(G.cup>0),live:l&&l.live.reduce((a,v)=>a+!!v,0),seeds:Object.values(G.inv.seeds||{}).reduce((a,b)=>a+b,0),tools:G.tools,me:G.me&&[+G.me.x.toFixed(1),+G.me.y.toFixed(1)],hint:document.querySelector('#hint').textContent})},t);
if(M){const g=await p.$('.go');const r=await g.boundingBox();await p.mouse.click(r.x+r.width/2,r.y+r.height/2)}else await p.keyboard.press('Enter');await p.waitForTimeout(300);
for(let i=0;i<4;i++){if(M)await p.mouse.click(500,300);else await p.keyboard.press('Enter');await p.waitForTimeout(120)}
await ev(()=>{Game.manual=true;window.D=Game.draw;window.go=n=>{Game.draw=()=>{};for(let i=0;i<n;i++)Game.frame(1/30);Game.draw=D;Game.frame(1/60)};go(150)});console.log(await st('awake'));
// walk to a place / press on it
const near=async(x,y,r=.5)=>{for(let k=0;k<120;k++){const[dx,dy]=await ev(([x,y])=>[x-G.me.x,y-G.me.y],[x,y]);if(Math.hypot(dx,dy)<r)return true;const K=[];if(Math.abs(dx)>.25)K.push(dx>0?'d':'a');if(Math.abs(dy)>.25)K.push(dy>0?'s':'w');for(const q of K)await p.keyboard.down(q);await ev(n=>go(n),Math.max(2,Math.min(40,Math.floor(Math.hypot(dx,dy)*4))));for(const q of K)await p.keyboard.up(q)}return false};
const at=(x,y)=>ev(([x,y])=>[((x*TS)-Game.cam[0])*GL.scale,((y*TS)-Game.cam[1])*GL.scale],[x,y]);
const click=async(x,y,n=60)=>{await ev(()=>go(4));const[a,c]=await at(x,y);await p.mouse.move(a,c);await p.mouse.down();await ev(()=>go(2));await p.mouse.up();for(let k=0;k<14;k++){await ev(()=>go(30));if(await ev(()=>!G.me.go))break}await ev(n=>go(n),n)};
// face: come from the south, look north, one step before it
const use=async(x,y,k)=>{await near(x,y+1.0,.3);await p.keyboard.down('w');await ev(()=>go(1));await p.keyboard.up('w');await p.keyboard.down(k);await ev(()=>go(2));await p.keyboard.up(k);await ev(()=>go(40))};
const doit=(x,y,k=KEY)=>M?click(x,y,90):use(x,y,k);
const q=await ev(()=>{const l=G.land;return{pl:l.plantAt,sp:l.spring,pod:[l.pod[0],l.pod[1]],wk:l.wake}});
await doit(q.pl[0]+.5,q.pl[1]+.6);console.log(await st('planted'));
await doit(q.sp[0]+.5,q.sp[1]+.5);console.log(await st('water'));
await doit(q.pl[0]+.5,q.pl[1]+.6);console.log(await st('poured'));
await doit(q.wk[0]+2.9,q.wk[1]+1.7,'e');console.log(await st('metal'));
const sleep=async()=>{if(M)await click(q.pod[0],q.pod[1]-.6,200);else{await near(q.pod[0],q.pod[1]+1.2,.4);await p.keyboard.down('w');await ev(()=>go(2));await p.keyboard.up('w');await p.keyboard.press('e');await ev(()=>go(30))}await p.waitForTimeout(60);await ev(()=>{go(40);UI.untalk();UI.cards=[]});await p.waitForTimeout(500);await ev(()=>go(60))};
for(let d=0;d<3;d++){await ev(()=>{G.hour=19});await sleep();console.log(await st('slept'))}
await doit(q.pl[0]+.5,q.pl[1]+.6,'e');await ev(()=>go(60));console.log(await st('shaken'));
if(M){for(const a of[1,-1,2])await click(q.pl[0]+a,q.pl[1]+1.4,60)}else for(const a of[1,-1,2])await near(q.pl[0]+a,q.pl[1]+1.2,.4);console.log(await st('gathered'));
const soft=await ev(()=>{const l=G.land,[x,y]=l.plantAt,o=[];for(let r=1;r<9;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const X=x+a,Y=y+b,i=l.I(X,Y);if(!l.live[i]&&!l.solid[i]&&!l.water[i]&&Start.takes(l,i)&&!Game.thing({x:X,y:Y,i,wx:X+.5,wy:Y+.6})&&!Game.thing({x:X,y:Y+1,i:i+l.W,wx:X+.5,wy:Y+1.6})&&!o.some(q=>q[0]===X&&q[1]===Y))o.push([X,Y,Math.hypot(X-l.spring[0],Y-l.spring[1])])}return o.sort((a,b)=>a[2]-b[2]).slice(0,3)});console.log('soft, distance from the spring',JSON.stringify(soft));
for(const[x,y]of soft)await doit(x+.5,y+.6);console.log(await st('sown'));
// the keys and the pages
if(!M){await p.keyboard.press('Tab');await p.waitForTimeout(200);console.log('page',await ev(()=>UI.open));await p.keyboard.press('Escape');await p.waitForTimeout(100);console.log('closed',await ev(()=>!UI.open));}
await b.close()})()
