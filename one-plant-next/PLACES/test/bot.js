// curious, not clever: knows what it has seen (light 7 tiles, line of sight), goes to what is nearest, brighter, wider. 4 tiles a second
process.env.GAME=process.env.GAME||__dirname+'/game';const o=require('./off.js');
globalThis.ARGS={th:(process.env.TH||'cinema,baths').split(','),nofilm:+(process.env.NOFILM||0),old:+(process.env.OLD||0),n:+(process.env.N||20),k0:+(process.env.K0||0),v:+(process.env.VERB||0)};
o.run(`(()=>{let a0=5;Math.random=()=>{a0=(a0+0x6D2B79F5)|0;let t=Math.imul(a0^a0>>>15,1|a0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
Game.fresh({name:'x',me:'they'});Game.manual=true;G.tools=G.tools||{};
const med=a=>{a=a.filter(q=>q>=0).sort((p,q)=>p-q);return a.length?Math.round(a[a.length>>1])+' ('+Math.round(a[0])+'-'+Math.round(a[a.length-1])+')':'-'};
for(const th of ARGS.th){const A=[];for(let k=0;k<ARGS.n;k++){const v={id:800+k,x:5,y:5,th,seed:7000+(k+ARGS.k0)*131,ver:4,n:0,got:{},solved:{},clear:{},lay:0,grand:1,ord:th==='baths'?1:0,gear:[]};if(!ARGS.old)v.pl=1;G.land.vaults.push(v);const s=Vaults.build(v);G.deep=s;G.time=0;const m=G.me,W=s.W;m.x=s.stair[0];m.y=s.stair[1];s.dark=1;
 const see=new Uint8Array(s.N),known=new Set(),rooms={},cross={},R={th,land:-1,end:-1,max:0,pk:{},push:{},log:[]};let t=0,last=0,stuck=0;const tried=new Map();
 const news=()=>{if(t-last>R.max){R.max=t-last;R.at=R.log[R.log.length-1]}last=t};
 const look=()=>{const px=m.x|0,py=m.y|0;for(let y=-7;y<=7;y++)for(let x=-9;x<=9;x++){if(x*x/81+y*y/49>1)continue;const n=Math.max(Math.abs(x),Math.abs(y));let ok=1;for(let i=1;i<=n;i++){const j=s.I(px+x*i/n+.5,py+y*i/n+.5);if(!s.in(px+x*i/n,py+y*i/n)){ok=0;break}see[j]|=1;if(s.can[j]||s.solid[j]&&s.doors.some(d=>d.tiles.includes(j))){ok=0;break}}}
  for(const q of s.ob)if(!q.gone&&!known.has(q)&&(q.job||q.pocket)&&Math.hypot((q.x-m.x)*.8,q.y-m.y)<7&&((q.solid||[]).some(i=>see[i])||see[s.I(q.x,q.y-.5)]||see[s.I(q.x,q.y+.6)])){known.add(q);news();if(q.pocket){R.pk[q.pocket]=t}}
  for(const d of s.doors)if(!known.has(d)&&Math.hypot((d.x-m.x)*.8,d.y-m.y)<6.5&&(see[s.I(d.x,d.y+.3)]||see[s.I(d.x,d.y-2.4)])){known.add(d);if(d.L||d.push||d===s.short)news()}
  if(s.big&&R.land<0&&Math.abs(m.y-s.big.y)<9&&Math.abs(m.x-s.big.cx-7)<11)R.land=t;const tb=s.ob.find(q=>q.t==='p_tub'||q.t==='p_load'&&q.v===1||q.round);if(tb&&R.land<0&&Math.hypot(tb.x-m.x,tb.y-m.y)<9)R.land=t};
 let lastRm=-1;const room=()=>{const r=s.rm[s.I(m.x,m.y)]-1;if(r>=0&&r!==lastRm){const q=s.rooms[r];const inn=m.y>=q.y&&m.y<q.y+q.h&&m.x>=q.x&&m.x<q.x+q.w;if(inn){if(lastRm>=0){const key=[lastRm,r].sort().join('-');cross[key]=(cross[key]||0)+1}lastRm=r;if(rooms[q.c]===undefined){rooms[q.c]=t;R.log.push(q.c+'@'+Math.round(t));news()}}}};
 const bfs=()=>{const D=new Int32Array(s.N).fill(-1),P=new Int32Array(s.N),st=s.I(m.x,m.y),Q=[st];D[st]=0;for(let h=0;h<Q.length;h++)for(const d of[1,-1,W,-W]){const j=Q[h]+d;if(D[j]<0&&see[j]&&!s.solid[j]&&!s.can[j]&&!s.water[j]&&!Places.block(s,j%W,j/W|0)){D[j]=D[Q[h]]+1;P[j]=Q[h];Q.push(j)}}return{D,P,Q}};
 const go=(F,j)=>{const p=[];for(let c=j;F.D[c]>0;c=F.P[c])p.push(c);for(const c of p.reverse()){m.x=c%W+.5;m.y=(c/W|0)+.7;t+=.25;G.time+=.25;Places.tick(s,.25);room();const n=known.size;look();if(known.size>n)return}};
 const act=T=>{for(let i=0;i<14;i++){m.sw=0;G.time+=.4;t+=.4;Vaults.do(T);if(T.door?T.door.open:T.q.gone||T.q.v&&T.q.job!=='net'||T.q.cut||T.q.done_)break;if(T.door&&!T.door.push&&!T.door.root)break;if(T.door&&T.door.push&&!Places.behind(s,T.door))break}s.eye=null};
 look();room();let held=0;for(let step=0;step<4000&&t<3600;step++){const F=bfs();let best=null;const cand=(j,w,f)=>{if(j===undefined||F.D[j]<0)return;const c=F.D[j]+w;if(!best||c<best[0])best=[c,j,f]};
  const by=(x,y,r)=>{let b,bd=1e9;for(let e=-r;e<=r;e++)for(let c=-r-1;c<=r+1;c++){const j=s.I(x+c,y+e);if(s.in(x+c,y+e)&&F.D[j]>=0&&F.D[j]+Math.hypot(c,e)*3<bd){bd=F.D[j]+Math.hypot(c,e)*3;b=j}}return b};
  // unseen edge: nearest, minus something for a wide view
  let e=0;for(const j of F.Q){let n=0;for(const d of[1,-1,W,-W,2*W,-2*W])if(!see[j+d])n++;if(n){e=1;cand(j,2-n*.8+Math.random()*3-((s.li.some(l=>l.day&&Math.hypot(l.x-j%W,l.y-(j/W|0))<3))?2:0),0)}}
  for(const q of known){if(q.gone||q.open)continue;if(q.A){// a door
    if(q===s.short&&!v.done)continue;const n=tried.get(q)||0;if(q.root&&q.L){if(!v['b'+q.L.id])continue;cand(by(q.x,(m.y<q.y?q.y-2.5:q.y+.3),1),3,()=>{for(let i=0;i<5&&!q.open;i++){G.cup=1;G.water=5;act({door:q})}t+=6;news()});continue}
    if(q.push){const a=F.D[s.I(q.x,q.v?q.y+.3:q.y-.6)],u=q.v?[[q.x,q.y-1.6],[q.x,q.y+.5]]:[[q.x-1,q.y-.6],[q.x+1,q.y-.6]];for(const[x,y]of u){const j=by(x,y,0);if(j===undefined)continue;const key=q.push+(q.v?(y<q.y-.6):(x<q.x));if(tried.has(key))continue;cand(j,4,()=>{m.x=x;m.y=y;tried.set(key,1);if(Places.behind(s,q))R.push[q.push]=t;act({door:q});news()})}continue}continue}
   if(!q.job||q.job==='seat'||q.job==='rope'||q.job==='bell'||q.job==='song'&&s.rooms[q.rm].done)continue;const Rm=s.rooms[q.rm];
   if(q.job==='mud'){cand(by(q.x,q.y-.5,2),1,()=>{act({q});news()});continue}
   if(tried.has(q))continue;let w=1,f=()=>{act({q});news()};
   if(q.job==='basin'){f=()=>{act({q});v['b'+q.rm]=1;news()}}
   else if(q.job==='carry'){if(held)continue;f=()=>{held=q.k;q.gone=1;for(const i of q.solid||[])s.solid[i]=0;news()}}
   else if(q.job==='plate'){if(!held)continue;f=()=>{held=0;q.done_=1;q.down=1;t+=2;news();if(s.ob.every(o=>o.job!=='plate'||o.rm!==q.rm||o.done_)&&!Rm.done){Vaults._.solve(s,Rm);s.eye=null}}}
   else if(q.job==='slot'){if(!held||ARGS.nofilm&&q.need==='reel')continue;f=()=>{Vaults._.solve(s,Rm);s.eye=null;held=0;t+=20;R.film=t;news()}}
   else if(q.job==='song'){f=()=>{Vaults._.solve(s,Rm);s.eye=null;t+=35;news()}}
   else if(q.job==='spout'){if(Rm.done)continue;f=()=>{let n=0;for(;n<30&&!Rm.done;n++){const g=Rm.gut,c=[g.a,g.b,g.c][Math.random()*3|0];m.sw=0;m.x=c.x;m.y=c.y+.6;G.time+=4;t+=4;Vaults._.DO.spout(s,c);G.time+=2;t+=2;Places.tick(s,.1);s.eye=null}R.turns=n;news()}}
   else if(q.job==='goal')f=()=>{v.done=1;const d=s.short;d.open=1;for(const i of d.tiles)s.solid[i]=0;q.v=1;R.goal=t;news()};
   else if(q.job==='haul'){if(!s.wet_||q.y<q.y1-.1)continue;w=0;f=()=>{act({q});if(q.gone)R.haul=t;news()}}
   else if(q.job==='winch'||q.job==='drain')f=()=>{act({q});R[q.job]=t;for(let i=0;i<14;i++){G.time+=.5;t+=.5;Places.tick(s,.5);s.eye=null}look();news()};
   else if(q.job==='net'){if(s.fall!==-1)continue;f=()=>{act({q});if(v.haul)R.haul=t;news()}}
   else if(q.job==='lum')f=()=>{act({q});if(v.haul)R.haul=t;news()};
   else if(q.job==='well')f=()=>{act({q});if(v.well)R.well=t;news()};else if(q.job==='lid')f=()=>{act({q});if(v.back)R.back=t;news()};
   cand(by(q.x,q.y,2),w,()=>{tried.set(q,1);f()})}
  if(!best)break;const j=best[1];go(F,j);if(best[2]&&s.I(m.x,m.y)===j){best[2]();look()}else if(!best[2]&&s.I(m.x,m.y)===j&&!F.D[j]){for(const d of[1,-1,W,-W,2*W,-2*W])see[j+d]|=1}}
 R.end=t;R.rooms=Object.keys(rooms).length+'/'+s.rooms.length;R.cross=Math.max(...Object.values(cross));A.push(R);if(th==='baths'&&!ARGS.old&&R.haul===undefined){const q=s.ob.find(q=>q.t==='p_tub');console.log('no tub',v.seed,JSON.stringify({x:q.x,y:q.y,y1:q.y1,wet:s.wet_,up:q.up_,rise:s.rise,known:known.has(q),tr:tried.has(q),n:q.n,t:G.time}),[0,1,2].map(b=>[-3,-2,-1,0,1,2,3].map(a=>{const i=s.I(q.x+a,q.y1+.4+b);return(s.solid[i]?'X':s.water[i]?'~':see[i]?'.':'?')}).join('')).join('|'))}if(ARGS.v)console.log(th,k,Math.round(t)+'s',R.log.join(' '),'| push',JSON.stringify(R.push),'| pk',JSON.stringify(R.pk),'worst',Math.round(R.max),'after',R.at,'cross',JSON.stringify(cross),'land',R.land,'goal',R.goal,'well',R.well,'haul',R.haul,'back',R.back)}
 const f=k=>A.filter(q=>q[k]!==undefined&&q[k]>=0).length+'/'+A.length+' at '+med(A.map(q=>q[k]===undefined?-1:q[k])),pk={},pu={};for(const q of A){for(const i in q.pk)pk[i]=(pk[i]||0)+1;for(const i in q.push)pu[i]=(pu[i]||0)+1}
 console.log(th,'| all seen after s',med(A.map(q=>q.end)),'| rooms',[...new Set(A.map(q=>q.rooms))].join(),'| landmark',f('land'),'| goal',f('goal'),'| wheel',f('well'),'| film',f('film'),'| turns',med(A.map(q=>q.turns===undefined?-1:q.turns)),'| winch',f('winch'),'| drain',f('drain'),'| haul',f('haul'),'| lid',f('back'),'| longest without news s',med(A.map(q=>q.max)),'| same passage at most',med(A.map(q=>q.cross)),'| opened from behind',JSON.stringify(pu),'| pockets',JSON.stringify(pk))}})()`);
