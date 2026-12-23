// 12 villages, 200 days, the same M rules as the game. Does one good end up in every pocket?
const fs=require('fs'),vm=require('vm');const V=vm.runInThisContext(fs.readFileSync(__dirname+'/../village.js','utf8')+';Village'),M=V.M;for(const a of process.argv.slice(2)){const[k,v]=a.split('=');if(k in M.cfg)M.cfg[k]=+v}
const N=+(process.env.N||14),D=200;const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let rose=0;for(let v=0;v<12;v++){const r=rng(v*977+5),I_={},goods=[];const add=(id,b,k)=>{I_[id]={b:+b.toFixed(2),k};goods.push(id)};
 const nr=2+(r()*4|0);for(let i=0;i<nr;i++){const n='raw'+i;add(n,1+r()*.6,[7,7,25,50][r()*4|0]);add(n+'+jar',1.6+r()*.6,90);add(n+'+jug',1.6+r()*.6,90);add(n+'+pot',1.6+r()*.6,6)}add('clay',.55,999);add('wood',.5,999);add('honey',1.5,999);add('egg',1.1,7);add('milk',1.1,7);add('meat',1.1,7);add('meat+jar',1.8,90);
 const I=id=>I_[id],qs=[];for(let p=0;p<N;p++){const t=['raw','raw','jar','jug','pot','clay','wood','egg','milk','meat','meat+jar'][r()*11|0];const R='raw'+(r()*nr|0);const mk=t==='raw'?R:/^(jar|jug|pot)$/.test(t)?R+'+'+t:t;const tb={};for(const g of goods)tb[g]=g==='wood'||g==='clay'?(r()<.12?.6:0):g==='honey'?.5:r()*1.5-.6;const rs=[...Array(nr).keys()].map(i=>'raw'+i);qs.push({hv:{},as:{},mk,tb,o:p*5%28,can:t==='raw'?rs:t==='jar'||t==='jug'?rs.flatMap(x=>[x+'+jar',x+'+jug']):t==='pot'?rs.map(x=>x+'+pot'):/^meat/.test(t)?['meat','meat+jar']:/egg|milk/.test(t)?['egg','milk']:[mk]})}
 const lk=(q,id)=>q.tb[id];const hist=[];let sw=0,re=0,trades=0;const day=[];for(let d=0;d<D;d++){const c={},rc={};let n=0;
  for(const q of qs)if((d+q.o)%28===27)q.mk=M.choose(q,q.can);
  for(const q of qs)if((q.hv[q.mk]||0)<7)q.hv[q.mk]=(q.hv[q.mk]||0)+1+(r()<.6?1:0);
  for(const q of qs){let b=0;q.want=0;for(const o of qs)if(o!==q&&o.mk!==q.mk){const w=I(o.mk).b*(.55+lk(q,o.mk)*.6)/(1+(q.hv[o.mk]||0));if(w>b){b=w;q.want=o.mk}}}
  for(let k=0;k<N*2;k++){const a=qs[r()*N|0],b=qs[r()*N|0];if(a!==b)M.meet(a,b,I,lk,(x,y,m,rr)=>{n++;c[x]=(c[x]||0)+1;if(rr)rc[x]=(rc[x]||0)+1})}
  for(const q of qs)M.night(q,I,lk,r);day.push({n,c,rc})}
 // the thing most often taken without wanting it, in windows of twenty days
 const win=[];for(let w=0;w<D;w+=20){const s={},c={};let n=0;for(const x of day.slice(w,w+20)){n+=x.n;for(const k in x.c)c[k]=(c[k]||0)+x.c[k];for(const k in x.rc)s[k]=(s[k]||0)+x.rc[k]}const t=Object.entries(s).sort((a,b)=>b[1]-a[1])[0]||['-',0];win.push([t[0],t[1]/Math.max(1,n),(c[t[0]]||0)/Math.max(1,n),n/20])}
 const late=win.slice(5),top={};for(const w of late)top[w[0]]=(top[w[0]]||0)+1;const T=Object.entries(top).sort((a,b)=>b[1]-a[1])[0],sh=late.filter(w=>w[0]===T[0]).reduce((a,w)=>a+w[2],0)/T[1],ok=T[1]>=4&&sh>=.35;if(ok)rose++;const hold=qs.filter(q=>q.hv[T[0]]>0).length;
 console.log('village',v+1,ok?'YES':'no ',T[0],'leads',T[1]+'/5 windows, pays in',(sh*100|0)+'% of swaps,',hold+'/'+N,'hold it, makers',qs.filter(q=>q.mk===T[0]).length,'swaps/day',(late.reduce((a,w)=>a+w[3],0)/5).toFixed(1),'| run',win.map(w=>w[0]).join(' '))}
console.log('arose in',rose,'of 12');
// flooding: worth of a jar with a long memory of being asked for, by how many one holds already
{const I=()=>({b:1.8,k:90}),q=n=>({hv:{a:n},as:{a:4}}),f=n=>M.val(q(n),'a',I,()=>-.3).toFixed(2);console.log('worth to somebody holding 0,3,8,20,40:',[0,3,8,20,40].map(f).join(' '))}
