// he sits only when nothing at all is being done: not while a plant is read, the bag, pouch, book or belt is open, or the mouse moves
module.exports=async({p,log,shot})=>{await p.evaluate(()=>{try{calm()}catch(e){}UI.menu(null);Game.manual=true;Rest.show=1;G.hour=11;const l=G.land;l.rain=0;window.Hs=document.querySelector('#near');G.me.x=l.pod[0]+6;G.me.y=l.pod[1]+7;G.me.go=null;mouse.moved=-1e9;
 window.UP=()=>{KEY2('d',1);run(.2);KEY2('d',0);run(.3);Quiet.wake()};window.KEY2=(k,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k,bubbles:true}));
 window.WHEN=(n,each)=>{let t=0;while(t<n){if(each)each();run(.1);t+=.1;if(Rest.sitting())return +t.toFixed(1)}return'no'}});
await log(()=>{UP();return['nothing at all: sits after',WHEN(20)]});
await log(()=>{UP();const n=document.querySelector('#near');const r=WHEN(25,()=>{n.className='show'});n.className='';return['reading a plant 25s',r,'then after',WHEN(20)]});
await log(()=>{UP();return['mouse moving 25s',WHEN(25,()=>{mouse.moved=performance.now()})]});await p.evaluate(()=>{mouse.moved=-1e9});
await log(()=>{UP();UI.menu('Bag');const r=WHEN(25);const u=UI.open;UI.menu(null);return['book open 25s',r,u,'then after',WHEN(20)]});
await log(()=>{const a=Rest.sitting();UI.menu('Bag');run(.3);const b=Rest.sitting();UI.menu(null);return['sitting, opens the book: before',a,'after',b]});
await log(()=>{UP();if(typeof Pouch==='undefined')return['no pouch'];Pouch.open();const on=Pouch.on,r=WHEN(25);Pouch.close();return['pouch open',on,r]});
await log(()=>{UP();return['using the belt now and then 25s',WHEN(25,()=>{if(Math.random()<.05)Quiet.wake()})]});
// a real mouse resting on a real plant
await p.evaluate(()=>{UP();const l=G.land,m=G.me;let b=null,bd=99;for(let y=-6;y<7;y++)for(let x=-9;x<10;x++){const i=l.I(m.x+x,m.y+y),d=Math.hypot(x,y);if(l.live[i]&&d>1.5&&d<bd){bd=d;b=i}}window.PI=b;if(b)G.me.x=b%l.W+2.6,G.me.y=(b/l.W|0)+1;Game.cam=null;run(.5)});
const q=await p.evaluate(()=>{const l=G.land;for(let r=60;r<300;r+=10)for(let a=0;a<24;a++){const X=innerWidth/2+Math.cos(a/24*6.283)*r,Y=innerHeight/2+Math.sin(a/24*6.283)*r;mouse.x=X;mouse.y=Y;Game.aimMouse();if(Game.over&&l.live[Game.over.i])return[X,Y]}return null});await log(q=>['plant on screen at',q],q);
if(q){await p.mouse.move(q[0],q[1]);await p.waitForTimeout(100);await log(()=>{let seen=0;const r=WHEN(9,()=>{if(Hs.className)seen++;mouse.moved=performance.now()-500});return['real mouse on it: info shown',seen>0,Hs.textContent.slice(0,40),'sits',r]});await log(()=>{mouse.moved=-1e9;return['mouse left lying there: info',Hs.className,'sits',WHEN(15)]});await shot(process.env.NAME+'1.png')}}
