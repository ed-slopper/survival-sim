const {chromium}=require('/opt/node-tools/node_modules/playwright');const D=__dirname;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1200,height:700}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+D+'/page/index.html?new');await p.waitForTimeout(500);
await p.evaluate(()=>{Game.manual=true;GL.viewH=175;GL.resize();Game.fresh({name:'Ada',skin:2,hair:1,hairC:'#5a3424',top:0,topC:'#cf5247',pantC:'#4a5a86',hat:0,body:0,me:'she'});for(const e of document.querySelectorAll('body>*:not(canvas)'))e.style.visibility='hidden';Game.paused=false;Game.fade=0;Game.fd=null;window.step=(n=1,dt=.03)=>{for(let i=0;i<n;i++)Game.frame(dt)}});
const info=await p.evaluate(()=>{const l=G.land;Flora.init();const r=new Rng(5);G.homes=[];for(const[f,h,bl]of[['fern',112,60],['berrybush',98,0],['sunface',98,46],['blossom',104,340]]){const s=baseSpecies();s.name=f;s.look={form:f,hue:h,bloom:bl,seed:r.int(999),petal:r.int(3),sat:.44,lit:.42,gen:5};addSpecies(s)}
 const h=Homes.grow(l,'Reed',1010,'weaver',{kind:'stone'});const h2=Homes.grow(l,'Ree',1255,'innkeeper',{kind:'gourd'});window.H=[h,h2];return[GL.scale,GL.w,GL.h,H.map(h=>h&&[h.kind,h.x,h.y])]});console.log(JSON.stringify(info));
for(let i=0;i<2;i++){console.log(await p.evaluate(i=>{const h=H[i];if(!h)return'none';const l=G.land;G.hour=10;G.people=[];
 for(let y=-9;y<9;y++)for(let x=-13;x<14;x++){const X=h.x+x,Y=h.y+y,j=l.I(X,Y);if(l.solid[j]||l.water[j]||l.busy[j]||l.can[j])continue;l.live[j]=0;const n=vnoise(X/3+4,Y/3);if((Math.abs(x)>8||y>4||y<-3)&&hash2(X,Y)>.62){l.live[j]=2+(n*4|0);l.age[j]=30}}
 l.count();G.me.x=h.x+.5;G.me.y=h.y+20;Game.shot=[h.x+.5+(i?0:1.5),h.y-1.2];Game.cam=null;step(3);return l.W+' '+l.H},i));await p.screenshot({path:D+`/bg${i}.png`})}
await b.close()})()
