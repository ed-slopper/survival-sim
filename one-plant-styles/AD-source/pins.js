const {chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');const D=__dirname,OUT='/home/user/game-plan/pins';
const [,,L,which]=process.argv;const line=which==='line';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:line?{width:1600,height:640}:{width:1200,height:700}});p.on('pageerror',e=>console.log('ERR',e.message,e.stack));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.addInitScript(()=>{let s=12345;Math.random=()=>{s=Math.imul(s^s>>>15,2246822519)+77|0;return(s>>>0)/4294967296};Date.now=()=>1.76e12;crypto.getRandomValues=a=>a.fill(7)});await p.goto('file://'+D+'/page/index.html?new');await p.waitForTimeout(400);await p.addScriptTag({path:D+`/../${L}.js`});
console.log(await p.evaluate(([L,line,SEED,LEAN])=>{const St=eval('Style'+L);if(LEAN)St.lean=+LEAN;Game.manual=true;GL.viewH=line?160:175;GL.resize();Game.fresh({name:'Ada',skin:2,hair:1,hairC:'#5a3424',top:0,topC:'#cf5247',pantC:'#4a5a86',hat:0,body:0,me:'she'});for(const e of document.querySelectorAll('body>*:not(canvas)'))e.style.visibility='hidden';Game.paused=false;Game.fade=0;Game.fd=null;
 G.lands=[];Game.enterLand(new Land(0,+SEED,0));const l=G.land;Flora.init();const r=new Rng(5);G.homes=[];const F=line?[['fern',112,60],['berrybush',98,0],['blossom',104,340],['oak',100,40],['willow',84,60]]:[['fern',112,60],['berrybush',98,0],['sunface',98,46],['blossom',104,340]];for(const[f,h,bl]of F){const s=baseSpecies();s.name=f;s.look={form:f,hue:h,bloom:bl,seed:r.int(999),petal:r.int(3),sat:.44,lit:.42,gen:5};addSpecies(s)}
 const h=Homes.grow(l,'Reed',1010,'weaver',{kind:'stone'});G.people=[];G.hour=13.2;l.beasts=[];
 let cx,cy,put=[];
 if(!line){cx=h.x+2;cy=h.y-1.2;for(let y=-9;y<9;y++)for(let x=-13;x<14;x++){const X=h.x+x,Y=h.y+y,j=l.I(X,Y);if(l.solid[j]||l.water[j]||l.busy[j]||l.can[j])continue;l.live[j]=0;const n=vnoise(X/3+4,Y/3);if((Math.abs(x)>8||y>4||y<-3)&&hash2(X,Y)>.62&&!(y>4)){l.live[j]=2+(n*4|0);l.age[j]=30}}
  put=[['gran',-122,40],['shop',-66,60],['manWalk',2,66],['child',52,46],['hunterBack',98,62]]}
 else{let best=-1;for(let y=12;y<l.H-12;y++)for(let x=20;x<l.W-20;x++){let n=0;for(let b=-6;b<7;b++)for(let a=-14;a<15;a+=1){const i=l.I(x+a,y+b);if(!l.solid[i]&&!l.can[i]&&!l.water[i]&&!l.busy[i])n++;if(l.floor[i])n-=1;if(l.props.some&&0)n--}for(const q of l.props)if(Math.abs(q.x-x)<15&&Math.abs(q.y-y)<8)n-=6;if(n>best){best=n;cx=x;cy=y}}
  for(let y=-14;y<12;y++)for(let x=-18;x<19;x++){const X=cx+x,Y=cy+y,j=l.I(X,Y);if(!l.in(X,Y)||l.solid[j]||l.water[j]||l.busy[j]||l.can[j])continue;l.live[j]=0;if(y<-1&&y>-4&&hash2(X,Y)>.55||y<=-4&&hash2(X,Y)>.62){l.live[j]=y>-4?2+(hash2(X,3)*2|0):4+(hash2(X,Y+5)*3|0);l.age[j]=30}}
  let S=St.ORDER.map(n=>[n,St.draw(n)]);
  // pack them by their real edges
  const ext=S.map(([n,s])=>{let a=s.w,b=0;for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(s.c.data[(y*s.w+x)*4+3]){a=Math.min(a,x);b=Math.max(b,x)}return[s.w/2-a,b+1-s.w/2]});const tot=ext.reduce((a,e)=>a+e[0]+e[1],0),gap=(396-tot)/11;let X=-198+gap;S.forEach(([n],i)=>{X+=ext[i][0];put.push([n,Math.round(X),44+(gap<2?(i%2)*7:(i%3)*2)]);X+=ext[i][1]+gap});window.note='gap '+gap.toFixed(1)}
 l.count();l.finds=[];l.count=()=>{};
 for(let y=-16;y<16;y++)for(let x=-24;x<25;x++){const j=l.I(cx+x|0,cy+y|0);if(!l.in(cx+x,cy+y))continue;for(const q of l.need)q[j]=0;l.floor[j]=0;l.can[j]=0;l.worn[j]=0;l.busy[j]=0;l.root[j]=0}
 if(!line)h.yard=h.yard.filter(q=>q.y<h.y-1||q.x>h.x+4&&q.y<h.y+1);else G.homes=[];
 const near=(q,a,b,c,d)=>q.x>cx+a&&q.x<cx+b&&q.y>cy+c&&q.y<cy+d;l.props=l.props.filter(q=>q.t==='home'||(line?!near(q,-16,16,-7,16):!near(q,-14,14,1.6,14)));
 GL.data0=GL.data;const grass=()=>{for(let y=-16;y<16;y++)for(let x=-24;x<25;x++){if(!l.in(cx+x,cy+y))continue;const j=l.I(cx+x|0,cy+y|0),n=fbm(x/5+40,y/4+9);l.green[j]=line?1:Math.hypot(x+2,(y-2.4)*2.2)<9-n*5&&y>-2||(Math.abs(x+2+Math.sin(y))<1.6&&y>0)?0:1}l.dirty=true};window.grass=grass;
G.me.x=cx;G.me.y=cy+30;Game.shot=[cx,cy];Game.cam=null;const old=GL.end;GL.end=e=>{if(line)e.vig=.12;GL.lastSun=[e.sunS,e.sunK];for(const[n,x,y]of put)GL.sprite(Atlas.get('st'+n,()=>St.draw(n)),cx*TS+x,cy*TS+y,{sink:0});old(e)};
 for(let i=0;i<3;i++){grass();Game.draw(.03)}return(window.note||'')+' '+JSON.stringify(GL.lastSun)},[L,line,process.env.SEED||77,process.env.LEAN]));
await p.screenshot({path:OUT+'/'+(process.env.NAME||`people_${L}${line?'':'_game'}`)+'.png'});await b.close()})()
