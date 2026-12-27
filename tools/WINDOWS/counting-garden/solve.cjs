// where every plant of the counting display stands. Units: squares, the middle of segment a is 0,0
let sd=7;const rnd=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},hy=Math.hypot,pick=a=>a[rnd()*a.length|0];
const SEG={a:[0,0,1],f:[-5,4,0],b:[5,4,0],g:[0,8,1],e:[-5,12,0],c:[5,12,0],d:[0,16,1]},DIG=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcdfg'].map((q,p,A)=>A[(p+7)%10]);
const bar={},X=[];for(const s in SEG){const[x,y,h]=SEG[s];bar[s]=[];for(let k=-2;k<3;k++)bar[s].push(h?[x+k,y]:[x,y+k]);X.push(...bar[s].map(q=>[...q,s]))}
// the wet of a passing plant reaches: r 1.4 + .4 round (x+.5, y+.85), measured to the middle of a square
const wet=(p,q)=>hy(q[0]-p[0],q[1]+.5-p[1]-.85),HIT=1.4,MISS=2.05,D2=(p,q)=>hy(p[0]-q[0],p[1]-q[1]);
const used=new Set(),K=q=>q[0]+','+q[1];for(const q of X)used.add(K(q));
const W=[],D=[];for(let k=0;k<10;k++){const r=k<5,y=r?-4+k*6:20-(k-5)*6,s=r?1:-1;W.push([s*9,y]);D.push([s*11,y])}[...W,...D].forEach(q=>used.add(K(q)));
const walk=(P,st)=>{const seen=[st];let c=st,L=0;for(let n=0;n<9;n++){const o=P.filter(p=>!seen.includes(p)&&D2(p,c)<4.95).sort((a,b)=>D2(a,c)-D2(b,c));if(!o.length)break;if(o[1]&&D2(o[1],c)-D2(o[0],c)<.05)return null;L+=D2(o[0],c);c=o[0];seen.push(c)}return{seen,L}};
const warmOK=(q,k,start)=>W.every((w,j)=>start&&j===k?D2(w,q)<=2.6:D2(w,q)>3.12),out={X,W,D,S:[],Z:[]};
const in_=q=>Math.abs(q[0])<=18&&q[1]>=-6&&q[1]<=21;
// clock lines: from beside W[k] to a square that wets D[k+1]
for(let k=0;k<10;k++){const n=(k+1)%10,cross=k===4||k===9;let best=null;const st=[],en=[];for(let u=-3;u<4;u++)for(let v=-3;v<4;v++){const a=[W[k][0]+u,W[k][1]+v],b=[D[n][0]+u,D[n][1]+v];if(in_(a)&&!used.has(K(a))&&warmOK(a,k,1)&&D.every(d=>wet(a,d)>MISS))st.push(a);if(in_(b)&&!used.has(K(b))&&warmOK(b,-1)&&wet(b,D[n])<HIT)en.push(b)}
 console.log(k,"starts",st.length,"ends",en.length);for(let t=0;t<400000&&st.length&&en.length;t++){const a=pick(st),b=pick(en),m=cross?4+(rnd()*3|0):1+(rnd()*3|0),P=[a];let c=a,bad=0;for(let i=0;i<m&&!bad;i++){let q;if(cross){const f=(i+1)/(m+1);q=[Math.round(a[0]+(b[0]-a[0])*f+rnd()*3-1.5),Math.round((k===4?19:-3)+rnd()*7-3.5)]}else{const an=rnd()*6.283,r=3+rnd()*1.95;q=[Math.round(c[0]+Math.cos(an)*r),Math.round(c[1]+Math.sin(an)*r)]}if(!in_(q)||used.has(K(q))||!warmOK(q,-1)||D.some(d=>wet(q,d)<MISS)||X.some(x=>wet(q,x)<2.6)||!cross&&Math.abs(q[0])<9||P.some(p=>K(p)===K(q)))bad=1;P.push(q);c=q}if(bad)continue;P.push(b);const w=walk(P,a);if(!w||w.seen.length!==P.length||w.seen[P.length-1]!==b)continue;
  // two lines of one of the four clock kinds must never reach each other
  if(out.Z.some((z,j)=>j%5===k%5&&z.some(p=>P.some(q=>D2(p,q)<5.2))))continue;const e=Math.abs(w.L-(cross?22:15))+P.length*.1;if(!best||e<best.e)best={P,e,L:w.L}}
 if(!best){console.log('no clock line',k);process.exit(1)}out.Z.push(best.P);best.P.forEach(q=>used.add(K(q)));console.log('clock',k,'length',best.L.toFixed(1),JSON.stringify(best.P))}
// wires: hardest first
const lat={};for(const s in bar){lat[s]=[];for(const[x,y]of bar[s])for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=[x+u,y+v];if(!used.has(K(q))&&!lat[s].some(p=>K(p)===K(q)))lat[s].push(q)}}
const touch=q=>new Set(X.filter(x=>wet(q,x)<HIT).map(x=>x[2]));const near=q=>new Set(X.filter(x=>wet(q,x)<MISS).map(x=>x[2]));
out.S=Array(10);let fails=[];const base=new Set(used);
const wire=(k,N)=>{const need=[...DIG[k]];let best=null;const st=[];for(let u=-3;u<4;u++)for(let v=-3;v<4;v++){const a=[W[k][0]+u,W[k][1]+v];if(in_(a)&&!used.has(K(a))&&warmOK(a,k,1)&&D.every(d=>wet(a,d)>MISS)&&![...near(a)].some(s=>!need.includes(s)))st.push(a)}if(!st.length)return null;
 const memo=new Map(),okq=q=>{const j=K(q);if(memo.has(j))return memo.get(j);const r=in_(q)&&!used.has(j)&&warmOK(q,-1)&&D.every(d=>wet(q,d)>MISS)&&![...near(q)].some(s=>!need.includes(s));memo.set(j,r);return r};
 const L={};for(const s of need){L[s]=lat[s].filter(q=>okq(q)&&touch(q).has(s));if(!L[s].length)return null}
 for(let t=0;t<N;t++){const a=pick(st),P=[a];let c=a,left=[...need],bad=0;while(left.length&&!bad){left.sort((p,q)=>Math.min(...L[p].map(z=>D2(z,c)))-Math.min(...L[q].map(z=>D2(z,c))));const s=left.splice(rnd()<.75?0:rnd()*left.length|0,1)[0],C=[pick(L[s]),pick(L[s]),pick(L[s])].sort((p,q)=>D2(p,c)-D2(q,c)),q=C[0];
   for(let g=0;D2(c,q)>=4.95&&!bad;g++){let r=null;for(let i=0;i<8&&!r;i++){const an=Math.atan2(q[1]-c[1],q[0]-c[0])+(rnd()-.5)*2.6,e=3.4+rnd()*1.5,z=[Math.round(c[0]+Math.cos(an)*e),Math.round(c[1]+Math.sin(an)*e)];if(okq(z)&&D2(z,c)<4.95&&!P.some(p=>K(p)===K(z)))r=z}if(!r||g>4||P.length>9){bad=1;break}P.push(r);c=r}
   if(bad||P.some(p=>K(p)===K(q)))break;P.push(q);c=q}
  if(bad||left.length||P.length>10||need.some(s=>!P.some(p=>touch(p).has(s))))continue;const w=walk(P,a);if(!w||w.seen.length!==P.length)continue;const e=w.L+P.length;if(!best||e<best.e)best={P:w.seen,e,L:w.L}}return best};
let ord=[6,8,9,3,2,5,1,7,0,4],done=0;const T0=Date.now();for(let tr=0;tr<60&&!done&&Date.now()-T0<80000;tr++){used.clear();for(const q of base)used.add(q);fails=[];out.S=Array(10);let first=1;for(const k of ord){const b=wire(k,first?30000:15000);if(!b){fails.push(k);break}out.S[k]=b.P;b.P.forEach(q=>used.add(K(q)))}if(!fails.length)done=1;else ord=[...fails,...ord.filter(k=>!fails.includes(k))];console.log('try',tr,'stuck at',fails.join())}
if(done)out.S.forEach((P,k)=>console.log(k,P.length,JSON.stringify(P)));
console.log('fails',fails,'plants in all',used.size);require('fs').writeFileSync('layout.json',JSON.stringify(out));
const g=[];for(let y=-6;y<=22;y++){let r='';for(let x=-18;x<=18;x++){const q=x+','+y;r+=X.some(p=>K(p)===q)?'#':W.some(p=>K(p)===q)?'W':D.some(p=>K(p)===q)?'D':out.Z.some(z=>z.some(p=>K(p)===q))?'z':(k=>k<0?'.':k)(out.S.findIndex(z=>z&&z.some(p=>K(p)===q)))}g.push(r)}console.log(g.join('\n'))
