const fs=require('fs');module.exports=async({p,log,shot})=>{await p.evaluate(fs.readFileSync(__dirname+'/common2.js','utf8'));const N=process.env.NAME;
await p.evaluate(()=>{FRESH(5);const l=G.land;let b,bd=1e9;for(let i=0;i<l.N;i++)if(Start.takes(l,i)){const d=Math.hypot(i%l.W-l.spring[0]-3,(i/l.W|0)-l.spring[1]-1);if(d<bd){bd=d;b=i}}Start.plant(b);fast(9);G.tool='';UI.sig='';UI.bar();Game.shot=null;Game.cam=null;const s=l.spring;G.me.x=s[0]+2.5;G.me.y=s[1]+3;G.me.go=null;run(1);
 window.Z=()=>+GL.zoom.toFixed(2);window.walk=n=>{const l=G.land,m=G.me;let d=0,t=0,k=0;const K='dawsdaws';while(d<n&&t++<900){const x=m.x,y=m.y,c=K[k%4];keys[c]=1;run(.05);keys[c]=0;const s=Math.hypot(m.x-x,m.y-y);d+=s;if(s<.02)k++}return+d.toFixed(1)}});
const at=async(x,y)=>{const q=await p.evaluate(([x,y])=>[GL.sx(x*TS-Game.cam[0]),GL.sy(y*TS-Game.cam[1])],[x,y]);await p.mouse.move(...q)};
const h=await p.evaluate(()=>[G.land.homeI%G.land.W+.5,(G.land.homeI/G.land.W|0)+.5]);
await log(()=>['running 12 steps, no aiming: zoom',(walk(12),Z())]);
await p.evaluate(([x,y])=>{G.me.x=x+1.2;G.me.y=y+1;Game.cam=null;run(1)},h);await log(()=>['standing, mouse still',Z()]);
await at(h[0]+.1,h[1]);await p.evaluate(()=>run(.05));await at(h[0],h[1]);await log(()=>{const o=[];for(let k=0;k<8;k++){run(.2);o.push(Z())}return['mouse on plant, every .2 s',o]});
await log(()=>['10 s standing',(run(10),Z())]);await log(()=>['walked',walk(3),'steps',Z()]);await log(()=>{run(3);const a=walk(12);run(2.5);return['walked',a,'steps, then 2.5 s',Z()]});
await log(()=>{const s=G.land.spring;G.me.x=s[0]+.5;G.me.y=s[1]+2;Game.cam=null;Water.scoop&&0;G.cup=70;run(2);return['water in hands',Water.hands(),Z()]});
await log(()=>{const o=[];let t=0;while(Water.hands()&&t++<900){const k=(t/12|0)%2?'a':'d';keys[k]=1;run(.05);keys[k]=0}o.push(['dry, zoom',Z(),Water.pose()]);for(let k=0;k<6;k++){run(.25);o.push([Z(),Water.pose()])}return['lost the water',o]});
// how strongly the screen lines show on an even patch: the picture is replaced by one grey
}
