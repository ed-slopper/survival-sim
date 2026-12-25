const{film,pic}=require('./hands.cjs');const seed=+process.argv[2]||5,ns=(process.argv[3]||'01234').split('').map(Number);
film(async p=>{const shot=n=>p.screenshot({path:pic(n)}).catch(e=>console.log('no picture',n));
await p.ev(()=>{calm();Start.wake();run(6);window.NO=1});
for(const n of ns){await p.ev(n=>{if(n){const l=new Land(n,777+n*31+G.look.skin);G.lands[n]=l;G.land=l;l.live[l.homeI]=1;l.root[l.homeI]=255;G.sprig=0;l.flow();l.count();Seeds.start(l);each('init')}const l=G.land,m=G.me;m.x=l.pod[0]+l.side*-3;m.y=l.pod[1]+4;G.hour=16.5;Start.calm();Game.cam=null;GL.land=null;l.dirty=true;run(4);
 let op=0,re=0;const see=Start.flood(l);for(let i=0;i<l.N;i++)if(!l.solid[i]&&!l.can[i]&&!l.water[i]){op++;if(see[i])re++}
 const o=[];for(let y=0;y<l.H;y+=3){let s='';for(let x=0;x<l.W;x+=2){const i=y*l.W+x;s+=Math.hypot(x-l.wake[0],y-l.wake[1])<1.6?'W':Math.hypot(x-l.spring[0],y-l.spring[1])<1.6?'S':l.can[i]?'v':l.solid[i]?'#':l.soil[i]>.45?'+':l.low[i]<.35?'.':l.low[i]>.65?'^':' '}o.push(s)}
 return JSON.stringify({n,ver:l.ver,v3:l.v3,W:l.W,H:l.H,op,re,crags:l.crags.length,rocks:l.props.filter(q=>q.rock).length,vaults:(l.vaults||[]).length})+(n<2?'\n'+o.join('\n'):'')},n);await shot('L'+n+'a');
 // the middle of the crags
 await p.ev(()=>{const l=G.land,m=G.me,c=l.crags;let b=null;for(const q of c){const k=c.filter(r=>Math.hypot(r.x-q.x,(r.y-q.y)*1.6)<20).length;if(!b||k>b[0])b=[k,q]}if(b){m.x=b[1].x;m.y=b[1].y+2.4;Game.cheat=1;Game.cam=null;run(3);m.x=b[1].x;m.y=b[1].y+2.4;Game.cam=null;run(2)}});await shot('L'+n+'b')}
},{seed});
