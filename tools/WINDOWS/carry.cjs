const fs=require('fs');module.exports=async({p,log,shot})=>{await p.evaluate(fs.readFileSync(__dirname+'/common2.js','utf8'));const N=process.env.NAME;
await p.evaluate(()=>{FRESH(5);const l=G.land;let b,bd=1e9;for(let i=0;i<l.N;i++)if(Start.takes(l,i)){const d=Math.hypot(i%l.W-l.spring[0]-2,(i/l.W|0)-l.spring[1]-1);if(d<bd){bd=d;b=i}}Start.plant(b);fast(9);G.tool='seed';Game.shot=null;Game.cam=null;const s=l.spring;G.me.x=s[0]+3.5;G.me.y=s[1]+2;G.me.go=null;run(1)});
const mv=async(wx,wy)=>{const q=await p.evaluate(([x,y])=>{const s=GL.scale;return[GL.sx(x*TS-Game.cam[0]),GL.sy(y*TS-Game.cam[1])]},[wx,wy]);await p.mouse.move(...q);await p.evaluate(()=>run(.1))};const click=async()=>{await p.mouse.down();await p.evaluate(()=>run(.05));await p.mouse.up()};
const s=await p.evaluate(()=>[G.land.spring[0]+.5,G.land.spring[1]+.6]);
await mv(s[0]+9,s[1]+4);await shot(N+'1.png');
const soft=await p.evaluate(()=>{const l=G.land;for(let r=2;r<7;r++)for(let i=0;i<l.N;i++)if(Start.takes(l,i)&&Math.hypot(i%l.W-l.spring[0],(i/l.W|0)-l.spring[1])<r&&Math.hypot(i%l.W-G.me.x,(i/l.W|0)-G.me.y)>1.5)return[i%l.W+.5,(i/l.W|0)+.6]});
await mv(...soft);await log(()=>['pointing at soft ground with nothing to plant: sprout drawn?',Soil.aims(),'seeds',seedCount()]);await shot(N+'2.png');
await mv(s[0],s[1]-1.9);await shot(N+'3.png');await click();await p.evaluate(()=>{let n=0;do run(.1);while(G.me.go&&n++<60);run(.5)});await log(()=>['tap on the picture: water',Water.hands(),'pose',Water.pose()]);
await mv(s[0]+4,s[1]+2);await shot(N+'4.png');
await log(()=>{const m=G.me;keys.d=1;run(.8);const x=m.x;run(1);window.SP=(m.x-x).toFixed(2);return['steps a second with water',SP,'left',G.cup|0,'pose',Water.pose()]});await shot(N+'5.png');
await log(()=>{const m=G.me,x0=m.x;let n=0;while(G.cup>0&&n++<300)run(.05);keys.d=0;window.X0=m.x;return['ran dry after',(m.x-G.land.spring[0]).toFixed(1),'steps from the spring, pose',Water.pose()]});await p.evaluate(()=>run(.25));await shot(N+'6.png');
await log(()=>{keys.d=1;run(.4);const a=G.me.x-X0;run(.6);const x=G.me.x;run(1);keys.d=0;return['while shaking moved',a.toFixed(2),'then steps a second',(G.me.x-x).toFixed(2),'pose "'+Water.pose()+'"']});
await log(()=>{const m=G.me;Water.scoop({wx:G.land.spring[0]+.5,wy:G.land.spring[1]+.5},1,1);keys.s=1;run(.7);keys.s=0;return['front']});await shot(N+'7.png');await p.evaluate(()=>{keys.w=1;run(.5);keys.w=0});await shot(N+'8.png')}
