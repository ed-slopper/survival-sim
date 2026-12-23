const{film}=require('./lib.cjs');const pic=n=>'/tmp/claude-0/s/948338513693/scratchpad/START/pic/'+n+'.png';const seed=+process.argv[2]||5;
const {chromium}=require('playwright');const L0=chromium.launch.bind(chromium);
chromium.launch=async a=>{const b=await L0(a);const nc=b.newContext.bind(b);b.newContext=async o=>{const c=await nc(o);await c.addInitScript(()=>{window.START_HANDS=1});return c};return b};
film(async p=>{
await p.ev(()=>{calm();Start.wake();run(8);return{day:G.day,sprig:G.sprig,ver:G.land.ver,v3:G.land.v3,me:[G.me.x,G.me.y],wake:G.land.wake,live:G.land.pop,lie:Start.lying()}});await p.screenshot({path:pic('w1_'+seed)});
await p.ev(()=>{run(70);});await p.screenshot({path:pic('w2_'+seed)});
await p.ev(()=>{run(180);const l=G.land;G.me.go=null;goTo(l.church[0]+3,l.home[1]+1);run(200);return[G.me.x,G.me.y,$('#hint').textContent]});await p.screenshot({path:pic('w3_'+seed)});
await p.ev(()=>{const l=G.land;const a=l.plantAt.slice();hand(a[0]+1,a[1]);run(80);return{sprig:G.sprig,home:[l.homeI%l.W,l.homeI/l.W|0],at:a,live:l.pop,hint:$('#hint').textContent}});await p.screenshot({path:pic('w4_'+seed)});
await p.ev(()=>{G.hour=18.6;goTo(G.land.pod[0],G.land.pod[1]+1.2);run(160);return[G.me.x,G.me.y,$('#hint').textContent]});await p.screenshot({path:pic('w5_'+seed)});
},{seed});
