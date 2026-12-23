// the movements in a row
module.exports=async({p,shot,A})=>{await p.evaluate(()=>{Roll.manual=true;Roll.K.fill(0);Roll.near=1.7;Roll.dirty();const m=Roll.me;m.x=40;m.y=66;for(let i=0;i<20;i++)Roll.step(.016)});
const go=async(n,f)=>{await p.evaluate(f);await p.evaluate(()=>{Roll.draw()});await p.screenshot({path:'sh/m'+n+'.jpg',type:'jpeg',quality:85,clip:{x:217,y:40,width:300,height:290}})};
await go(0,()=>{Roll.hold(1);const m=Roll.me;for(let i=0;i<30;i++)Roll.step(.016);m.yaw=m.yt=.3;for(let i=0;i<10;i++){m.still=0;Roll.step(.016);Roll.draw()}});
await go(1,()=>{Roll.auto=[1,.2];for(let i=0;i<24;i++){Roll.step(.016);Roll.draw()}});
await go(2,()=>{for(let i=0;i<8;i++){Roll.step(.016);Roll.draw()}});
await go(3,()=>{Roll.auto=null;for(let i=0;i<20;i++)Roll.step(.016);const m=Roll.me;Roll.send({k:'dig',x:m.x+.8,y:m.y+.1,face:0});for(let i=0;i<18;i++){Roll.step(.016);Roll.draw()}});
await go(4,()=>{for(let i=0;i<60;i++){Roll.step(.016);Roll.draw()}Roll.hold(3);const m=Roll.me;Roll.send({k:'water',x:m.x-.8,y:m.y+.3});for(let i=0;i<22;i++){Roll.step(.016);Roll.draw()}});
await go(5,()=>{for(let i=0;i<60;i++){Roll.step(.016);Roll.draw()}Roll.hold(2);const m=Roll.me;Roll.send({k:'plant',x:m.x+.5,y:m.y+.7});for(let i=0;i<22;i++){Roll.step(.016);Roll.draw()}});}
