// somebody who knows nothing: carries a small light, wanders, goes on where the floor is wet if they can see it, and taps whatever shows itself. How long until water comes up above?
process.env.GAME=__dirname+'/../chk';const o=require('../../START/t/off.js');const T=[];
for(let s=+process.argv[2];s<=+process.argv[3];s++){let a=s*7919;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const q=o.run(`(()=>{window.run=(n,dt=.033)=>{for(let i=0;i<n;i++){G.time+=dt;Game.play(dt)}};Game.fresh({name:'x',me:'he'});UI.cards=[];Game.fade=0;Game.fd=null;Game.busy=false;G.hint=9;if(Start.calm)Start.calm();const l=G.land,u=Under.st(l),c=Cave.level(l,u.id,1);if(!Under.gate(c))return'no gate';if(G.tools)for(const k in G.tools)G.tools[k]=1;G.back=[l.mouth[0]+.5,l.mouth[1]+1];G.deep=c;const f=Cave.kit.foot(c);G.me.x=f[0];G.me.y=f[1];G.hour=9;
const SEE=4.2,been=new Map(),log=[];let time=0,last=null;const R=Math.random;
for(let n=0;n<2500;n++){const s=G.deep;if(!s)break;if(s!==last){last=s;log.push((s.way===undefined?'cave':s.way?'field':'way')+'@'+Math.round(time))}const m=G.me,k0=s.key||s.k,B=been.get(k0)||been.set(k0,new Map()).get(k0),key=(X,Y)=>Math.floor(X/1.5)+','+Math.floor(Y/1.5);B.set(key(m.x,m.y),(B.get(key(m.x,m.y))||0)+1);
 // whatever shows itself close by is tapped
 let t=null;for(let y=-2.6;y<1.5&&!t;y+=.4)for(let x=-2;x<=2;x+=.4){const q=Cave.find({wx:m.x+x,wy:m.y+y,x:Math.floor(m.x+x),y:Math.floor(m.y+y),i:s.I(m.x+x,m.y+y)},s);if(q&&!/uout|cup|csag|chole|clamp/.test(q.t)){t=q;break}}
 if(t){m.sw=0;Cave.do(t);run(12);time+=.4;continue}
 // floor within sight, by steps
 const st=[[Math.round(m.x*2)/2,Math.round(m.y*2)/2,null]],see=new Set(),C=[];for(let h=0;h<st.length;h++){const[x,y,p]=st[h];if(h)C.push(st[h]);for(const[a,b]of[[.5,0],[-.5,0],[0,.5],[0,-.5]]){const X=x+a,Y=y+b,k=X+','+Y;if(see.has(k)||Math.hypot(X-m.x,Y-m.y)>SEE)continue;see.add(k);const i=(Math.floor(Y*4)*s.gw+Math.floor(X*4))*4;if(Cave.stand(s,X,Y)||s.A[i+1]>70)st.push([X,Y,h])}}
 if(!C.length){m.x=f[0];break}let b=null;for(const c of C){const[x,y]=c,i=(Math.floor(y*4)*s.gw+Math.floor(x*4))*4,w=s.A[i+2]>105?1:0,v=(B.get(key(x,y))||0),q=w*1.6-v*.9+Math.hypot(x-m.x,y-m.y)*.12+R()*.8-(s.way===1&&Math.hypot(x-s.gone[0],y-s.gone[1])<4.4?3:0);if(!b||q>b[0])b=[q,c]}
 const[x,y]=b[1],d=Math.hypot(x-m.x,y-m.y),i=(Math.floor(y*4)*s.gw+Math.floor(x*4))*4;if(s.A[i+1]>70&&!Cave.stand(s,x,y))time+=1.5,Cave.kit.bite(s,x,y);time+=d/3.4;if(Cave.stand(s,x,y)){m.x=x;m.y=y}run(2);if(Space.to)run(40)}
 {const m=G.me,s=G.deep;if(s)log.push("end "+[m.x,m.y,s.gone,s.door,Under.depth(s,m.x,m.y)].join(" "))}return[Math.round(time),!G.deep&&u.sp.some(p=>p.d)?'UP':'no',...log].join(' ')})()`);T.push(q);console.log(s,q)}
