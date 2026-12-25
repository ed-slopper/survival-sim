const{film,pic}=require('./hands.cjs'),fs=require('fs');(async()=>{for(const seed of process.argv.slice(2).map(Number)){await film(async p=>{
await p.ev(()=>{calm();Start.wake();run(8)});await p.screenshot({path:pic('t'+seed+'a')}).catch(e=>console.log('no picture'));
// sleep before planting, save, then the rest after loading is in hold.cjs
await p.ev(()=>{const l=G.land,o={ver:l.ver,me:[G.me.x|0,G.me.y|0]};run(130);
 // can every open tile be reached, and does each blocked tile near the start have something drawn on it
 const see=Start.flood(l);let op=0,re=0,gap=0;for(let i=0;i<l.N;i++)if(Game.free(l,i%l.W,i/l.W|0)&&!l.need){}for(let y=2;y<l.H-2;y++)for(let x=2;x<l.W-2;x++){const i=l.I(x,y);if(l.can[i]||l.water[i]||l.solid[i])continue;const w=Math.min(...[0].map(()=>l.canX));if(x>w-9)continue;op++;if(see[i])re++;if(l.solid[i-1]&&l.solid[i+1]||l.solid[i-l.W]&&l.solid[i+l.W])gap++}
 o.open=op;o.reach=re;o.gap=gap;o.rocks=l.props.filter(q=>q.rock).length;o.soft=0;for(let i=0;i<l.N;i++)if(Start.takes(l,i)&&see[i])o.soft++;
 // real clicks: hard ground first
 hand(l.wake[0]+2|0,l.wake[1]+3|0);run(30);o.hard=G.sprig;
 // 60 random clicks all over the view until it is in the ground
 let n=0;while(G.sprig&&n<60){n++;hand((G.me.x+(Math.random()-.5)*30)|0,(G.me.y+(Math.random()-.5)*16)|0);run(150)}o.clicks=n;if(G.sprig){const a=l.plantAt;hand(a[0],a[1]);run(400);o.forced=1}
 o.sprig=G.sprig;o.home=[l.homeI%l.W-l.plantAt[0],(l.homeI/l.W|0)-l.plantAt[1]];o.pop=l.pop;Game.cam=null;run(2);return o});await p.screenshot({path:pic('t'+seed+'b')}).catch(e=>console.log('no picture'));
await p.ev(()=>{const l=G.land;G.me.go=null;goTo(l.pod[0],l.pod[1]+1.2);run(300);const m=G.me;Game.cam=null;run(2);return ['pod',(m.x-l.pod[0]).toFixed(1),(m.y-l.pod[1]).toFixed(1)]});await p.screenshot({path:pic('t'+seed+'c')}).catch(e=>console.log('no picture'));console.log(seed,p.errs.length)},{seed})}})();
