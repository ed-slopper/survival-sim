const {film}=require('./lib.cjs');film(async p=>{
await p.ev(()=>{document.querySelector('#hint').style.display='none';GL.viewH=240;GL.resize();const l=G.land,v=l.vaults.find(v=>v.th==='cinema');window.V1=v;G.hour=10;l.rain=0;calm();Wild.list=[];G.me.x=v.x+2.2;G.me.y=v.y+1;Game.cam=null;run(20);calm();return v});
await p.rec('c1',4.5,(i)=>{const v=V1,l=G.land;if(i===6||i===24||i===42){G.tool='shovel';UI.bar();Game.act({x:v.x,y:v.y-1,i:l.I(v.x,v.y-1),wx:v.x+.5,wy:v.y-1})}if(i===66)Game.path&&goTo(v.x+.5,v.y+.8);if(i>84)keys.w=1});
await p.ev(()=>{keys.w=1;for(let i=0;i<60&&!G.deep;i++)run(2);keys.w=0;run(40);const s=G.deep;return s?{name:s.name,rooms:s.rooms.map(R=>[R.id,R.k,R.n||R.t||'',R.x,R.y,R.w,R.h,R.dance?1:0]),by:Object.keys(s.by||{})}:'not in'});
await p.ev(()=>{const s=G.deep;s.rooms.forEach(q=>q.haz=null);Foes.list=[];s.hz=[];UI.cards=[];const R=s.by.L;GL.viewH=310;GL.resize();s.t0=G.time-9;G.me.x=R.x+R.w/2-6;G.me.y=R.y+12;Game.shot=null;Game.cam=null;run(60);calm();run(2)});
await p.rec('c2',2.4,(i)=>{keys.d=1;keys.w=i%30<8?1:0;Foes.list=[]});
await p.ev(()=>{keys.d=keys.w=0;const s=G.deep,R=s.by.A;G.me.x=R.x+R.w/2-5;G.me.y=R.y+10;Game.cam=null;const q=s.ob.filter(q=>q.job==='seat'&&q.rm===R.id).sort((a,b)=>Math.hypot(a.x-G.me.x,a.y-G.me.y)-Math.hypot(b.x-G.me.x,b.y-G.me.y))[0];s.film={t:G.time-54};Vaults.do({q,k:2});run(60);s.film={t:G.time-56};calm();run(2)});
await p.rec('c3',3,()=>{Foes.list=[]});
await p.ev(()=>{const s=G.deep;G.me.sit=0;s.sit=null;const R=s.by.K;G.me.x=R.x+5;G.me.y=R.y+R.h/2;Game.cam=null;run(90);calm();run(2)});
await p.rec('c4',2.5,()=>{Foes.list=[];keys.d=1});
},{save:'s72/d028.json'})
