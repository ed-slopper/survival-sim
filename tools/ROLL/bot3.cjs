const fake=require('./fake3.cjs');(async()=>{const{R,W,ctx}=await fake();const seedr=+process.argv[2]||1;let q=seedr*9973;const r=()=>{q=(q*1103515245+12345)&0x7fffffff;return q/0x7fffffff};
const me=R.me;console.time('t');let inside=0,stuck=0,dist=0,far=new Set(),worst=0;const starts=[[39.9,65],[42,20],[60,50],[20,64],[48,40]];
for(const s of starts){me.x=s[0];me.y=s[1];let dir=0,next=0,still=0;for(let i=0;i<60*300;i++){if(i>=next){dir=r()*6.283;next=i+30+r()*150|0;
   // sometimes dig, so holes come in the way
   if(r()<.12&&!R.bad(me.x,me.y,.28)){const o=R.use('spade',me.x+(r()<.5?1:-1),me.y);if(!o.no&&o.k==='dig'){R.dig(o.x,o.y)}}}
  R.auto=[Math.cos(dir),Math.sin(dir)];const x=me.x,y=me.y;R.step(1/60);const d=Math.hypot(me.x-x,me.y-y);dist+=d;far.add((me.x/4|0)+','+(me.y/4|0));for(const t of W.solids)if(W.inside(t,me.x,me.y,.27))inside++;if(R.level(me.x,me.y)>1)inside+=0;
  if(d<.002)still++;else still=0;if(still===180){let ok=0;for(let a=0;a<16;a++){let p={x:me.x,y:me.y};for(let k=0;k<20;k++){const nx=p.x+Math.cos(a*.393)*.05,ny=p.y+Math.sin(a*.393)*.05;if(!R.bad(nx,ny,.28))p={x:nx,y:ny}}if(Math.hypot(p.x-me.x,p.y-me.y)>.5)ok++}if(!ok)stuck++}}
}console.log({minutes:25,inside,stuck,tiles:Math.round(dist),fields:far.size});
// where things on the land can be reached from the start: tap far places
R.auto=null;me.x=39.9;me.y=65;let bad=0;for(const[x,y]of[[42,10],[62.4,45.2],[18,62],[50,53.2],[43.4,68.4],[24,60.9]]){let i=0,o;for(;i<200;i++){const p=[me.x,me.y];const t=Math.hypot(x-p[0],y-p[1]);if(t<.6)break;const k=Math.min(1,8/t);R.send({k:'go',x:p[0]+(x-p[0])*k,y:p[1]+(y-p[1])*k});for(let j=0;j<240&&R.order;j++){R.step(1/60)}}console.log('to',x,y,'left',Math.hypot(me.x-x,me.y-y).toFixed(2),'legs',i)}console.timeEnd('t')})().catch(e=>console.log(e));
