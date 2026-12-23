const E=require('./engine.js');const {R,rr,pick,clamp,ss,Ink,spline,wob,circ,blob,stroke,n1,inside}=E;
const PI=Math.PI;
const tube=(p,w)=>{const L=[],Q=[];for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const h=typeof w==='function'?w(i/(p.length-1)):w[i];L.push([p[i][0]-dy*h,p[i][1]+dx*h]);Q.push([p[i][0]+dy*h,p[i][1]-dx*h])}return{poly:L.concat(Q.slice().reverse()),L,Q}};
const leafPoly=(x,y,a,len,wid,bend=0,n=7)=>{const L=[],Q=[];let px=x,py=y,t=a;for(let i=0;i<=n;i++){const k=i/n,h=wid*.5*Math.pow(Math.sin(PI*Math.min(1,Math.pow(k,.75)*1)),.9)*(i==n?0:1);L.push([px-Math.sin(t)*h,py+Math.cos(t)*h]);Q.push([px+Math.sin(t)*h,py-Math.cos(t)*h]);px+=Math.cos(t)*len/n;py+=Math.sin(t)*len/n;t+=bend/n}return L.concat(Q.reverse())};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const flat=(sc,p,col,o={})=>sc.lay([{p}],col,1,{knock:1,disp:.35,flow:.05,gran:.05,edge:.06,eR:1.5,kcol:[1,.985,.94],...o});
const G={olive:[.66,.66,.36],moss:[.52,.56,.3],deep:[.34,.4,.25],sage:[.62,.68,.52],ochre:[.86,.67,.36],rust:[.74,.42,.22],amber:[.95,.7,.28],umber:[.52,.37,.25],dun:[.72,.6,.44],blue:[.6,.7,.74],slate:[.42,.5,.56],rose:[.78,.48,.42],plum:[.55,.42,.5]};
const shadow=(sc,x,y,a,b,d=.5)=>{sc.lay([blob(x,y,a,b,.12)],[.55,.5,.46],d,{soft:1.2,disp:2.5,edge:.5,eR:3,flow:.15,gran:.06});const I=new Ink(sc);I.hatch([blob(x,y,a*.95,b*.9,.12)],-.12,2.8,a*.35,.6,()=>.5,{d:.6})};

function leafClump(sc,cx,cy,rx,ry,o={}){
 const len=o.len||11,wd=o.wid||len*.45,cols=o.cols||[G.olive,G.moss,G.deep],n=Math.floor((o.n||2.6)*rx*ry/(len*wd)),pal=o.pale||0;
 const L=[];for(let i=0;i<n;i++){const t=rr(0,2*PI),r=Math.sqrt(R())*(R()<.12?1.15:1),lx=cx+Math.cos(t)*rx*r,ly=cy+Math.sin(t)*ry*r;const out=Math.atan2(Math.sin(t)*r+ (o.droop??.55),Math.cos(t)*r+rr(-.25,.25));L.push({x:lx,y:ly,r,s:(ly-cy)/ry*.8+(lx-cx)/rx*.45,p:leafPoly(lx-Math.cos(out)*len*.4,ly-Math.sin(out)*len*.4,out+rr(-.45,.45),len*rr(.7,1.25),wd*rr(.75,1.2),rr(-.6,.6))})}
 L.sort((a,b)=>b.y-a.y+rr(-6,6));
 const b=blob(cx,cy+ry*.05,rx*.86,ry*.86,.22);
 sc.lay([b],mix(cols[2],[.8,.8,.72],pal*.7),1.0,{knock:.95,disp:2.5,edge:.3,flow:.3});
 const lit=L.filter(l=>l.s<.75||R()<.5);
 sc.lay([{p:lit.map(l=>l.p)}],mix(cols[0],[.93,.9,.8],pal*.6),.95,{knock:.93,disp:.7,edge:.35,eR:1.5,flow:.35,gran:.15,g:(x,y)=>1+.35*clamp((y-cy)/ry,-1,1)});
 const mid=L.filter(l=>l.s>-.25+rr(-.45,.45)),dk=L.filter(l=>l.s>.45+rr(-.3,.3));
 sc.lay([{p:mid.map(l=>l.p)}],mix(cols[1],[.9,.88,.8],pal*.6),.62,{disp:.8,edge:.4,eR:2,flow:.35});
 sc.lay([{p:dk.map(l=>l.p)}],mix(cols[2],[.85,.85,.78],pal*.6),.5,{disp:.8,edge:.3,eR:2,flow:.3});
 if(o.accent){const ac=L.filter(()=>R()<(o.acc||.1));sc.lay([{p:ac.map(l=>l.p)}],o.accent,.8,{disp:.6,edge:.4,eR:1.5,flow:.3})}
 const I=new Ink(sc);const iw=(o.ink??1)*.8;
 if(iw>0){for(const l of L){I.cut(l.p.slice());const edge=l.r>.8;const pr=l.s>.15?.72:edge?.62:.2;if(R()<pr*(1-pal*.6)){const m=l.p.length,q=l.p;const h=R()<.5;I.line(h?q.slice(0,m*.62|0):q.slice(m*.38|0),iw*rr(.6,1.3),{taper:.35,shake:.2});if(R()<.55)I.line(h?q.slice(m*.5|0):q.slice(0,m*.5|0),iw*.6,{taper:.35,shake:.2});if(R()<.35)I.line([q[0],[(q[2][0]+q[m-3][0])/2,(q[2][1]+q[m-3][1])/2],[(q[4][0]+q[m-5][0])/2,(q[4][1]+q[m-5][1])/2]],iw*.45)}}
  I.flush({d:.95-pal*.5})
  if(pal<.4)I.hatch([b],1.05,2.6,ry*.5,.55,(x,y)=>clamp(((y-cy)/ry*.8+(x-cx)/rx*.5)-.25)*1.1,{d:.7})}
}
function tree(sc,x,y,h,o={}){if(o.seed)E.srand(o.seed);
 const limbs=[],tips=[],w0=(o.w||.075)*h,gn=o.gnarl??1;
 const grow=(px,py,a,len,w,dep)=>{const p=[[px,py]],ws=[w];const n=Math.max(5,Math.round(len/4));let t=a;const f=n1();const k0=rr(-1,1)*.02*gn;const kids=[];
  for(let i=1;i<=n;i++){t+=(f(i*.33)*.17*gn+k0);t+=(-PI/2-t)*.012*(dep?1.5:3);px+=Math.cos(t)*4;py+=Math.sin(t)*4;p.push([px,py]);const k=i/n;ws.push(w*(1-(dep?.68:.42)*k)*(1+.13*f(i*.9+5)));if(dep<(o.depth||3)&&k>(dep?.3:.5)&&R()<(dep?.12:.17))kids.push([px,py,t,k,i])}
  limbs.push({p,ws,dep});const we=ws[n];
  if(dep<(o.depth||3)){const s=pick([-1,1]);grow(px,py,t+s*rr(.25,.6),len*rr(.6,.8),we*.86,dep+1);grow(px,py,t-s*rr(.35,.95),len*rr(.5,.75),we*.7,dep+1);
   for(const c of kids.slice(0,2))grow(c[0],c[1],c[2]+pick([-1,1])*rr(.6,1.25),len*rr(.35,.55),ws[c[4]]*.5,dep+1);if(dep>=1)tips.push([px,py,dep])}
  else tips.push([px,py,dep])};
 grow(x,y-h*.02,-PI/2+(o.lean||rr(-.12,.12)),h*.36,w0,0);
 const tr=limbs[0];
 const nr=o.roots??7;for(let i=0;i<nr;i++){const k=(i+.5)/nr;const a=PI*(1-k)+rr(-.12,.12);const L=h*rr(.13,.3);const p=[];const f=n1();const sx=Math.cos(a)*w0*.62,up=h*rr(.1,.2);for(let j=0;j<=16;j++){const t=j/16;const r=t*t*L*.9+t*L*.1;{const hh=up*(1-t)**3;let tx=x;for(const q of tr.p)if(q[1]>=y-hh)tx=q[0];p.push([tx+sx*(1-t*.2)+Math.cos(a)*r+f(t*4)*L*.12*t,y-up*(1-t)**3+Math.sin(a)*r*.38+f(t*5+9)*L*.05*t])}}limbs.push({p,ws:p.map((_,j)=>w0*.42*(1-j/16)**.75*(.12+.88*ss(0,.3,j/16))+.6),dep:0,root:1})}
 for(const l of limbs){l.t=tube(l.p,l.ws);l.e=tube(l.p,l.ws.map(w=>Math.max(.15,w-.55)))}
 shadow(sc,x+h*.05,y+h*.02,h*.3,h*.07,.55);
 // back foliage
 const T=o.leaves===false?[]:tips.map(t=>[t[0]+rr(-4,4),t[1]+rr(-4,4),h*rr(.05,.088)*(o.fol||1)]).sort((a,b)=>a[1]-b[1]);
 const cl=t=>leafClump(sc,t[0],t[1],t[2]*1.45,t[2]*.78,{len:o.len||clamp(h*.028,5,13),wid:o.wid,cols:o.cols,pale:o.pale,ink:o.ink,accent:o.accent,n:o.n});
 const back=T.filter((_,i)=>i%3==0),front=T.filter((_,i)=>i%3);back.forEach(cl);
 const B=limbs.map(l=>l.t.poly),bc=o.bark||[.66,.54,.4],pal=o.pale||0;
 sc.lay([{p:B}],mix(bc,[.93,.9,.82],pal*.5),1,{knock:.97,disp:.7,edge:.35,eR:3,flow:.35,gran:.2});
 // shade side
 const sh=limbs.filter(l=>l.ws[0]>1.6||l.root).map(l=>{const m=l.p.map((q,i)=>[(l.t.L[i][0]+q[0]*1.2)/2.2,(l.t.L[i][1]+q[1]*1.2)/2.2]),r=l.p.map((q,i)=>[(l.t.Q[i][0]+q[0]*1.2)/2.2,(l.t.Q[i][1]+q[1]*1.2)/2.2]);const up=l.t.L[l.p.length>>1][0]>l.p[l.p.length>>1][0];return up?l.t.L.concat(m.reverse()):l.t.Q.concat(r.reverse())});
 sc.lay([{p:sh}],[.5,.4,.36],.8*(1-pal*.6),{clip:B,disp:1.4,edge:.5,eR:2,flow:.35});
 const I=new Ink(sc),iw=(o.ink??1);
 for(const l of limbs){const w=l.root?1.15:clamp(l.ws[0]*.16,.55,1.7)*iw;I.contour(l.t.L,w*1.15,{seg:26});I.contour(l.t.Q,w*.95,{seg:26})}
 I.cut(limbs.map(l=>l.e.poly));
 for(const l of limbs){const W=l.ws[0];if(W<2&&!l.root)continue;const k=Math.floor((l.root?w0*.42*.55:W*1.2)+1);const n=l.p.length;for(let j=0;j<k*2.4;j++){const u=rr(-.92,.92),a=Math.floor(rr(0,n*.75)),b=Math.min(n,a+Math.floor(rr(.12,.45)*n));if(b-a<3)continue;const f=n1();const right=(l.t.L[a][0]>l.p[a][0])==(u>0);if(!right&&R()<.55)continue;I.line(l.p.slice(a,b).map((q,i)=>{const v=clamp(u+f(i*.35)*.14,-1,1),e=v>0?l.t.L[a+i]:l.t.Q[a+i],m=Math.abs(v);return[q[0]+(e[0]-q[0])*m,q[1]+(e[1]-q[1])*m]}),rr(.45,.95)*iw,{taper:.4})}
  // bracelets on the shade side
  if(W>3)for(let i=2;i<n-1;i++)if(R()<.75){const e=l.t.L[i][0]>l.p[i][0]?l.t.L[i]:l.t.Q[i],c=l.p[i],r=rr(.35,.85);I.line([e,[e[0]+(c[0]-e[0])*r*.5,e[1]+(c[1]-e[1])*r*.5+1.2],[e[0]+(c[0]-e[0])*r,e[1]+(c[1]-e[1])*r+.6]],.6*iw,{taper:.6})}
  if(W>6&&!l.root)for(let j=0;j<2;j++){const i=Math.floor(rr(.2,.8)*n),c=l.p[i],r=W*rr(.18,.32);const e=blob(c[0]+rr(-.3,.3)*W,c[1],r*.8,r*1.2,.2,10);I.cut(e);I.loop(e,1*iw);I.loop(blob(c[0]+rr(-.3,.3)*W,c[1],r*.35,r*.6,.2,8),.8*iw);I.line(e.slice(0,e.length/2|0).map(q=>[q[0]+1.6,q[1]+1.4]),.6*iw)}}
 I.flush({d:1.05-pal*.6});
 front.forEach(cl);return{tips,limbs}
}
function tuft(sc,x,y,h,o={}){const n=o.n||9,P=[],I=new Ink(sc),col=o.col||G.moss;for(let i=0;i<n;i++){const k=(i/(n-1)-.5)*2,a=-PI/2+k*rr(.4,1)*(o.spread||.8);P.push(leafPoly(x+k*h*.16+rr(-1,1),y+rr(-1,1),a,h*rr(.55,1.1),o.w||h*.09+.8,k*rr(.3,1.1),8))}
 P.sort(()=>R()-.5);sc.lay([{p:P}],col,1,{knock:o.kn??.85,disp:.5,edge:.35,eR:1.5,flow:.35,g:(px,py)=>.75+.6*clamp((py-(y-h*.6))/h)});
 for(const p of P){I.cut(p);const m=p.length;I.line(p.slice(0,m>>1),(o.ink||.8)*rr(.6,1.1),{taper:.4});if(R()<.5)I.line(p.slice(m>>1),(o.ink||.8)*.6,{taper:.4})}I.flush({d:o.id||.95})}
function fern(sc,x,y,h,o={}){const n=o.n||9,fr=[];for(let i=0;i<n;i++){const k=n>1?(i/(n-1)-.5)*2:0;const side=k+rr(-.12,.12),L=h*rr(.8,1.1);const p=[];let px=x+side*h*.05,py=y,a=-PI/2+side*.85;for(let j=0;j<=26;j++){p.push([px,py]);px+=Math.cos(a)*L/26;py+=Math.sin(a)*L/26;a+=Math.sign(side||1)*(.012+.075*(j/26)*(.5+Math.abs(side)*.8))}fr.push({p,k:Math.abs(side),L})}
 fr.sort((a,b)=>(a.k<.4?0:1)-(b.k<.4?0:1)+rr(-.4,.4));const c=o.cols||[G.olive,G.moss,G.deep];shadow(sc,x,y,h*.55,h*.13,.45);
 for(const f of fr){const lv=[];for(let j=4;j<26;j++){const t=j/26,q=f.p[j],a=Math.atan2(f.p[j+1<27?j+1:26][1]-f.p[j-1][1],f.p[j+1<27?j+1:26][0]-f.p[j-1][0]);const ll=f.L*.2*Math.pow(Math.sin(PI*Math.pow(1-t,.75)),.8)+1.5;for(const s of[-1,1])lv.push(leafPoly(q[0],q[1],a+s*(1.05-t*.35)+rr(-.1,.1),ll*rr(.85,1.1),ll*.3+1,-s*.35,5))}
  sc.lay([{p:lv}],mix(c[0],c[1],R()*.7),1,{knock:.9,disp:.6,edge:.35,eR:1.5,flow:.4,g:(px,py)=>.75+.5*clamp((py-(y-h))/h)});sc.lay([{p:lv.filter((_,i)=>i%2)}],c[2],.35,{disp:.6,flow:.3});
  const I=new Ink(sc);for(const l of lv){I.cut(l);const m=l.length;if(R()<.8)I.line(l.slice(0,m*.6|0),rr(.45,.85),{taper:.4,shake:.15});if(R()<.35)I.line(l.slice(m*.4|0),.5,{taper:.4,shake:.15})}I.line(f.p,1.2,{taper:.5});I.flush()}}
function broad(sc,x,y,h,o={}){ // big-leaved plant, cabbage-hosta
 const n=o.n||9,c=o.cols||[G.sage,G.moss,G.deep];shadow(sc,x+2,y,h*.7,h*.2,.5);const L=[];for(let i=0;i<n;i++){const k=(i/(n-1)-.5)*2;L.push({k,a:-PI/2+k*1.45,l:h*rr(.75,1)*(1-.1*Math.abs(k)),lay:Math.abs(k)})}
 for(let i=0;i<(o.inner??4);i++){const k=rr(-.6,.6);L.push({k,a:-PI/2+k,l:h*rr(.45,.6),lay:-1})}
 L.sort((a,b)=>b.lay-a.lay);for(const l of L){const q=wob(leafPoly(x+l.k*h*.08,y,l.a,l.l,l.l*(o.fat||.55),l.k*.7,16),h*.012,.25,true);
  sc.lay([q],mix(c[0],c[1],R()*.6),1,{knock:1,disp:.8,edge:.45,eR:3,flow:.4,gran:.2});const m=q.length,mid=[];for(let i=0;i<=16;i++)mid.push([(q[i][0]+q[m-1-i][0])/2,(q[i][1]+q[m-1-i][1])/2]);
  const half=(l.a>-PI/2)?q.slice(0,17):q.slice(17).reverse();const h2=half.concat(mid.slice().reverse());sc.lay([h2],c[2],.55,{disp:1.2,edge:.5,eR:2,flow:.4,clip:[q]});
  const I=new Ink(sc);I.cut(q);I.contour(q.slice(0,18),1.2,{seg:14});I.contour(q.slice(16),1,{seg:14});I.line(mid,.9,{taper:.6});for(let i=3;i<14;i+=1.6){const j=Math.floor(i);for(const s of[0,1]){const e=s?q[Math.min(16,j+2)]:q[m-1-Math.min(16,j+2)];if(R()<.8)I.line([mid[j],[(mid[j][0]+e[0])/2,(mid[j][1]+e[1])/2-.6],[mid[j][0]*.12+e[0]*.88,mid[j][1]*.12+e[1]*.88]],.5,{taper:.6})}}I.flush();
  I.hatch([h2],l.a+1.2,2.3,h*.12,.5,()=>.55,{d:.7})}}
function flower(sc,x,y,h,o={}){ // stalk with a head
 const lean=o.lean??rr(-.25,.25),top=[x+lean*h,y-h],p=spline([[x,y],[x+lean*h*.2,y-h*.5],top]),r=o.r||h*.22,col=o.col||G.rust,np=o.np||9;
 const st=tube(p,t=>h*.018+.6);sc.lay([st.poly],G.moss,1.1,{knock:.95,disp:.3});const lf=[];for(let i=0;i<(o.lv??3);i++){const q=p[Math.floor(p.length*rr(.1,.55))],s=i%2?1:-1;lf.push(leafPoly(q[0],q[1],-PI/2+s*rr(.6,1.2),h*rr(.25,.4),h*.09,s*.8,9))}
 sc.lay([{p:lf}],G.moss,1,{knock:.95,disp:.5,edge:.4,eR:1.5,flow:.4});let I=new Ink(sc);I.line(st.L,.9);I.line(st.Q,.7);for(const l of lf){I.cut(l);I.line(l.slice(0,11),.8);I.line(l.slice(8),.6)}I.flush();
 const sq=o.sq||rr(.42,.8),rt=rr(-.35,.35);const P=[];for(let i=0;i<np;i++){const a=i/np*2*PI+rr(-.15,.15);const L=r*rr(.85,1.15);const q=leafPoly(top[0]+Math.cos(a)*r*.2,top[1]+Math.sin(a)*r*.13,Math.atan2(Math.sin(a)*sq,Math.cos(a))+rt*.4,L*(sq+(1-sq)*Math.abs(Math.cos(a))),r*5.2/np*rr(.8,1.1)*(.6+.4*sq),(Math.sin(a)<0?0:1)*Math.sign(Math.cos(a))*rr(.1,.6),9);P.push({q,a})}
 P.sort((a,b)=>Math.sin(a.a)-Math.sin(b.a));sc.lay([{p:P.map(p=>p.q)}],col,.9,{knock:1,disp:.6,edge:.5,eR:2,flow:.4,g:(px,py)=>.8+.5*clamp(.5+(py-top[1])/r)});sc.lay([{p:P.filter(p=>Math.sin(p.a)>-.1).map(p=>p.q)}],mix(col,[.5,.3,.3],.4),.35,{disp:.8,edge:.4,flow:.4});
 I=new Ink(sc);for(const k of P){I.cut(k.q);I.line(k.q.slice(0,12),.8,{taper:.3});I.line(k.q.slice(9),.7,{taper:.3});I.line([[top[0]+Math.cos(k.a)*r*.35,top[1]+Math.sin(k.a)*r*.35*sq],[top[0]+Math.cos(k.a)*r*.75,top[1]+Math.sin(k.a)*r*.75*sq]],.45,{taper:.6})}
 const c=blob(top[0],top[1]-r*.04,r*.27,r*.27*(.35+.6*sq),.1,12);I.cut(c);I.flush();sc.lay([c],[.62,.42,.2],1,{knock:1,edge:.4,eR:1.5});I.loop(c,.9);for(let i=0;i<9;i++){const a=rr(0,6.28),q=Math.sqrt(R())*.22*r;const X=top[0]+Math.cos(a)*q,Y=top[1]+Math.sin(a)*q*.8;I.line([[X,Y],[X+1,Y+.8]],.9,{flat:1})}I.flush()}
function bells(sc,x,y,h,o={}){const s=o.s||1,p=spline([[x,y],[x-s*h*.06,y-h*.55],[x+s*h*.08,y-h*.95],[x+s*h*.38,y-h*.92],[x+s*h*.52,y-h*.74]]);const st=tube(p,t=>(1-t*.7)*h*.022+.5);
 broad(sc,x,y,h*.34,{n:7,inner:0,cols:[G.olive,G.moss,G.deep]});sc.lay([st.poly],G.moss,1.2,{knock:1,disp:.3});let I=new Ink(sc);I.line(st.L,1);I.line(st.Q,.8);I.flush();const n=o.n||5;
 for(let i=0;i<n;i++){const q=p[Math.floor(p.length*(.5+.5*i/(n-1)))-(i==n-1?1:0)]||p[p.length-1],r=h*.085*(1.15-i*.07),X=q[0]+rr(-1,1),Y=q[1]+r*.5;const b=spline([[X-r*.25,Y],[X-r*.62,Y+r*.7],[X-r*.7,Y+r*1.5],[X-r*1.05,Y+r*2.1],[X-r*.45,Y+r*1.95],[X,Y+r*2.3],[X+r*.45,Y+r*1.95],[X+r*1.05,Y+r*2.1],[X+r*.7,Y+r*1.5],[X+r*.62,Y+r*.7],[X+r*.25,Y]],true,2);
  sc.lay([b],o.col||G.amber,1,{knock:1,disp:.4,edge:.5,eR:2,flow:.3});sc.lay([[...circ(X+r*.35,Y+r*1.1,r*.5,r*1.2)]],G.rust,.6,{clip:[b],disp:1,edge:.4});I.line([q,[X,Y]],.8);I.cut(b);I.loop(b,1,{seg:20});for(const u of[-.3,0,.32])I.line([[X+u*r*.6,Y+r*.4],[X+u*r,Y+r*1.2],[X+u*r*1.5,Y+r*1.9]],.5,{taper:.5});I.flush()}}
function mushroom(sc,x,y,h,o={}){const c=o.col||[.8,.52,.36],r=o.r||h*.55;const st=spline([[x-h*.1,y-h*.6],[x-h*.09,y-h*.25],[x-h*.16,y],[x,y+h*.04],[x+h*.16,y],[x+h*.09,y-h*.25],[x+h*.1,y-h*.6]],true);shadow(sc,x+h*.1,y,r*.8,r*.22,.5);
 sc.lay([st],[.9,.82,.66],1,{knock:1,disp:.4,edge:.4,eR:2});sc.lay([[[x,y-h*.7],[x+h*.3,y-h*.7],[x+h*.3,y+h*.1],[x+h*.03,y+h*.1]]],[.6,.5,.42],.8,{clip:[st],disp:1,edge:.4});let I=new Ink(sc);I.loop(st,1);for(let i=0;i<7;i++){const X=x+rr(-.02,.1)*h;I.line([[X,y-h*.5],[X+rr(-1,1),y-h*rr(.05,.3)]],.5,{taper:.5})}I.flush();
 const g=blob(x,y-h*.58,r*.9,r*.26,.05);sc.lay([g],[.62,.48,.36],1,{knock:1,disp:.3});I.loop(g,.8);for(let i=0;i<26;i++){const a=i/26*6.283;I.line([[x+Math.cos(a)*r*.15,y-h*.6],[x+Math.cos(a)*r*.86,y-h*.58+Math.sin(a)*r*.24]],.5,{taper:.4})}I.flush();
 const cap=spline([[x-r,y-h*.56],[x-r*.86,y-h*.82],[x-r*.3,y-h*1.12],[x+r*.2,y-h*1.13],[x+r*.8,y-h*.86],[x+r,y-h*.56],[x+r*.5,y-h*.5],[x,y-h*.47],[x-r*.5,y-h*.5]],true);sc.lay([cap],c,1,{knock:1,disp:.7,edge:.5,eR:4,flow:.4,g:(px,py)=>.55+.8*clamp((py-(y-h*1.1))/(h*.6))});sc.lay([[...circ(x+r*.75,y-h*.6,r*.7,h*.45)]],mix(c,[.3,.2,.2],.5),.6,{clip:[cap],disp:2,edge:.4});
 I.cut(cap);I.loop(cap,1.3);I.flush();for(let i=0;i<7;i++){const X=x+rr(-.7,.6)*r,Y=y-h*rr(.66,1.0);const s=blob(X,Y,r*rr(.05,.11),r*rr(.04,.07),.2,9);if(!inside([cap],X,Y))continue;sc.lay([s],[.97,.9,.72],.7,{knock:.95,disp:.3});I.loop(s,.55)}I.flush();I.hatch([cap],(px,py)=>Math.atan2((py-(y-h*.3))*.8,(px-x))+PI/2,2.4,r*.4,.55,(px,py)=>clamp((px-x)/r*.8+(py-(y-h*.8))/(h*.4)-.25),{d:.8})}
function stone(sc,x,y,a,b,o={}){const na=8,ph=rr(0,6);const p=wob(spline([...Array(na)].map((_,i)=>{const t=ph+i/na*6.283+rr(-.22,.22),k=rr(.84,1.12);return[x+Math.cos(t)*a*k,y+Math.sin(t)*b*k]}),true,2),.7,.12,true),c=o.col||[.78,.67,.52];const side=p.map(q=>[q[0],q[1]+b*(o.th??.2)]);sc.lay([side],[.56,.44,.35],1,{knock:1,disp:.6,edge:.3});sc.lay([p],c,1,{knock:1,disp:.7,edge:.45,eR:3,flow:.45,gran:.25});let I=new Ink(sc);I.loop(side,o.lw||1);I.cut(p);I.loop(p,(o.lw||1)*.9);for(let i=0;i<(o.cr??2);i++){const t=rr(0,6.28);I.line(wob(spline([[x+Math.cos(t)*a*.9,y+Math.sin(t)*b*.9],[x+Math.cos(t)*a*rr(.3,.6),y+Math.sin(t)*b*rr(.2,.6)],[x+rr(-.3,.3)*a,y+rr(-.3,.3)*b]]),1,.2),.6,{taper:.6})}I.flush();I.hatch([p],.5,2.4,a*.4,.5,(px,py)=>clamp((px-x)/a*.6+(py-y)/b*.7-.35)*.9,{d:.7})}
// ---------- people: flat cel colour, one shadow tone, a cleaner line
const SIL=[];function cel(sc,p,col,sh,o={}){SIL.push(...p);flat(sc,p,col);if(sh)sc.lay([{p:sh}],o.sc||[.68,.6,.62],.8,{clip:p,disp:.4,flow:.05,gran:.05,edge:.1,eR:1.5});const I=new Ink(sc);for(const q of p)I.loop(q,(o.w||1.15)*.86,{seg:26,gap:.18,re:.4,min:.15,shake:.35});if(sh&&!o.nh){I.flush({dry:.15});for(const h of sh)I.hatch([h],o.ha??2.2,2.1*(o.w||1),7*(o.w||1),.5*(o.w||1),(x,y)=>inside(p,x,y)?.5:0,{d:.55,now:false});const ops=I.ops;I.ops=[];I.cur=null;if(ops.length)sc.lay(ops,E.INK,.6,{clip:p,disp:.2,dry:.25})};I.flush({dry:.1})}
function player(sc,x,y,h,pose='stand',o={}){let turn=0;const u=h/100,T=p=>p.map(q=>[x+(q[0]+turn*(1-Math.min(1,(q[0]/17)**2)))*u,y+q[1]*u]),sp=(p,c=true)=>spline(T(p),c,1.5),lw=o.lw||clamp(h/125,.7,1.4);let I=new Ink(sc);const L=(p,w=.8,t=.35)=>I.line(sp(p,false),w*lw,{taper:t,shake:.15});
 const col={jac:[.5,.58,.3],blu:[.42,.5,.6],boot:[.56,.37,.22],hair:[.78,.37,.17],skin:[.93,.7,.52]};
 if(!o.noShadow)shadow(sc,x+18*u,y,38*u,8*u,.95)
 // hair behind
 const cur=(cx,cy,a,b,n,k,j0=0)=>{const q=[];for(let i=0;i<n*4;i++){const t=i/(n*4)*2*PI+j0,s=1+k*Math.abs(Math.sin(i/4*PI));q.push([cx+Math.cos(t)*a*s,cy+Math.sin(t)*b*s])}return q};
 // boots & legs
 const bl=[[-19,-21],[-7,-21],[-6,-9],[-5,-2],[-9,1],[-20,1.5],[-26,-1],[-25,-6],[-18,-9]],br=[[7,-21],[19,-21],[19,-9],[26,-5],[27,0],[20,2],[9,1],[5,-2],[6,-9]];
 const leg=[[-19,-41],[19,-41],[21,-28],[20,-17],[12,-15.5],[4.5,-17],[2,-28],[0,-30],[-2,-28],[-4.5,-17],[-12,-15.5],[-20,-17],[-21,-28]];
 cel(sc,[sp(bl),sp(br)],col.boot,[T([[-12,-22],[-3,-22],[-2,3],[-16,3],[-10,-6]]),T([[14,-22],[22,-22],[30,3],[12,3],[18,-4]]) ],{w:1.2*lw});L([[-18,-15],[-13,-13.5],[-7,-15]]);L([[8,-15],[13,-13.5],[18.5,-15]]);L([[-22,-4],[-17,-5],[-15,-8]],.7);L([[22,-4],[18,-5],[16,-8]],.7);L([[-25,-1.5],[-15,-1],[-6,-1.5]],.7);L([[6,-1.5],[16,-1],[26,-1.5]],.7);I.flush();
 cel(sc,[sp(leg)],col.blu,[T([[-9,-44],[2,-42],[1,-14],[-8,-14],[-6,-28]]),T([[13,-44],[24,-44],[24,-14],[13,-14],[16,-28]])],{w:1.2*lw});L([[0,-41],[.5,-35],[0,-30]]);L([[-18,-24],[-13,-22],[-9,-24]],.7);L([[9,-23],[13,-21.5],[17,-23.5]],.7);L([[-17,-20],[-12,-18.5]],.6);L([[-15,-34],[-11,-31]],.6);L([[8,-34],[12,-32]],.6);I.flush();
 // body
 const jac=[[-13,-64],[0,-66],[13,-64],[20,-58],[24,-46],[23,-33],[12,-30.5],[0,-30],[-12,-30.5],[-23,-33],[-24,-46],[-20,-58]];
 cel(sc,[sp(jac)],col.jac,[T([[12,-70],[30,-70],[30,-25],[-24,-25],[-24,-36],[0,-34],[14,-40]])],{w:1.25*lw});
 const bib=[[-8,-57],[0,-55.5],[8,-57],[10.5,-50],[14,-40],[14,-31],[0,-29.5],[-14,-31],[-14,-40],[-10.5,-50]];
 cel(sc,[sp(bib)],col.blu,[T([[7,-60],[16,-60],[16,-26],[-14,-26],[-13,-33],[4,-35]])],{w:.95*lw});L([[-6,-45],[0,-43.5],[6,-45]],.8);L([[-6,-45],[-6,-38],[0,-36.5],[6,-38],[6,-45]],.8);L([[-8,-57],[-10,-64]],1);L([[-5.5,-57],[-7,-64]],.8);L([[8,-57],[10,-64]],1);L([[5.5,-57],[7,-64]],.8);
 I.flush();for(const s of[-1,1]){flat(sc,[circ(x+s*7*u,y-55*u,1.6*u)],G.amber);I.loop(circ(x+s*7*u,y-55*u,1.7*u),.7*lw)}
 for(const q of[[-17,-50,-20,-44],[-18,-40,-21,-36],[17,-52,19,-46],[18,-42,21,-38],[19,-36,21,-34]])L([[q[0],q[1]],[(q[0]+q[2])/2+.8,(q[1]+q[3])/2],[q[2],q[3]]],.7);I.flush();
 const arm=(p,ws,s)=>{const c=sp(p,false),t=tube(c,k=>{const i=k*(ws.length-1),a=Math.floor(i),f=i-a;return u*(ws[a]+(ws[Math.min(ws.length-1,a+1)]-ws[a])*f)});const cap=[],r0=ws[0]*u,A0=Math.atan2(t.L[0][1]-c[0][1],t.L[0][0]-c[0][0]);for(let k=1;k<8;k++){const g=A0-(-1)*k/8*PI;const dd=[Math.cos(g),Math.sin(g)];cap.push([c[0][0]+dd[0]*r0,c[0][1]+dd[1]*r0])}const back=[c[0][0]-(c[4][0]-c[0][0]),c[0][1]-(c[4][1]-c[0][1])];if(Math.hypot(cap[3][0]-back[0],cap[3][1]-back[1])>r0*1.3)for(const q of cap){const dx=c[4][0]-c[0][0],dy=c[4][1]-c[0][1],l=dx*dx+dy*dy,z=((q[0]-c[0][0])*dx+(q[1]-c[0][1])*dy)/l;q[0]-=2*z*dx;q[1]-=2*z*dy}const poly=t.poly.concat(cap.reverse());const m=c.map((q,i)=>[(q[0]*2+t[s>0?'Q':'L'][i][0])/3,(q[1]*2+t[s>0?'Q':'L'][i][1])/3]);cel(sc,[poly],col.jac,[(s>0?t.L:t.L).concat((s>0?m:c.map((q,i)=>[(q[0]*1+t.L[i][0]*2)/3,(q[1]*1+t.L[i][1]*2)/3])).slice().reverse())],{w:1.2*lw});const n=c.length;for(let i=0;i<4;i++){const a=Math.floor(n*(.38+.07*i)),e=t.L[a],g=c[a];I.line([e,[(e[0]+g[0])/2,(e[1]+g[1])/2+u*.6],[g[0]+(e[0]-g[0])*.15,g[1]+(e[1]-g[1])*.15]],.7*lw,{taper:.6})}const w=c[n-1],a=t.L[n-1],b=t.Q[n-1];I.flush();
   const cu=[a,b].map(q=>[w[0]+(q[0]-w[0])*1.2,w[1]+(q[1]-w[1])*1.2]);I.line([cu[0],[w[0]+(w[0]-c[n-4][0])*.4,w[1]+(w[1]-c[n-4][1])*.4],cu[1]],1.3*lw,{taper:.1});I.flush()};
 const hand=(hx,hy,s,fold)=>{const p=sp([[hx-4.5,hy-3],[hx,hy-4.5],[hx+4.5,hy-2.5],[hx+5.2,hy+2],[hx+2,hy+4.6],[hx-2.5,hy+4.6],[hx-5.2,hy+1.5]]);cel(sc,[p],col.skin,[T([[hx+1,hy-6],[hx+8,hy-6],[hx+8,hy+8],[hx-5,hy+8],[hx-4,hy+3],[hx+1,hy+2]])],{w:1*lw});for(let i=-1;i<=1;i++)L([[hx+i*2.4,hy+4.2],[hx+i*2.2-.2,hy+1],[hx+i*2,hy-.6]],.7,.3);L([[hx-s*4.6,hy-1],[hx-s*2,hy-2.4],[hx-s*.2,hy-1]],.8);I.flush()};
 const spade=()=>{const a=sp([[31.5,-78],[31,-40],[30,-10]],false),t=tube(a,()=>1.5*u);cel(sc,[t.poly],[.74,.55,.34],[t.L.concat(a.slice().reverse())],{w:lw});const g=sp([[25,-81],[38,-81],[38,-77],[25,-77]]);cel(sc,[g],[.66,.47,.28],null,{w:lw});const b=sp([[24,-16],[36,-16],[36.5,-6],[34,1],[30,5],[26,1],[23.5,-6]]);cel(sc,[b],[.64,.66,.64],[T([[31,-20],[40,-20],[40,8],[30,8]])],{w:1.1*lw});L([[30,-14],[30,-4],[30,1]],.7);L([[26,-12],[26.4,-5]],.5);I.flush()};
 if(pose==='spade'){spade();arm([[-18,-59],[-27,-50],[-29,-40],[-24,-33]],[6.5,7.5,6.5,5],-1);hand(-23,-29,-1);arm([[17,-59],[26,-49],[33,-45],[31.5,-52]],[6.3,6.6,5.4,4.2],1);hand(31,-56,1)}
 else if(pose==='plant'){arm([[-18,-59],[-29,-48],[-24,-38],[-13,-39]],[6.5,7.6,6.6,5],-1);arm([[18,-59],[29,-48],[24,-38],[13,-39]],[6.5,7.6,6.6,5],1);
  const cl=sp([[-11,-43],[-5,-46],[4,-46],[11,-43],[11,-36],[5,-31],[-4,-31],[-11,-36]]);
  sc.lay([cl],[.4,.27,.2],1,{knock:1,disp:.4,edge:.3});I.loop(cl,1.1*lw);for(let i=0;i<10;i++){const X=rr(-8,8),Y=rr(-43,-34);L([[X,Y],[X+2,Y+.8]],.7)}for(const r of[[-4,-31,-6,-26],[1,-31,2,-24],[5,-32,8,-27]])L([[r[0],r[1]],[(r[0]+r[2])/2+1,(r[1]+r[3])/2],[r[2],r[3]]],.8);I.flush();hand(-11,-38,-1);hand(11,-38,1);
}
 else if(pose==='reach'){arm([[-18,-59],[-30,-55],[-38,-57],[-42,-62]],[6.5,7,6,4.8],-1);hand(-44,-66,-1);arm([[18,-59],[28,-50],[29,-40],[24,-33]],[6.5,7.5,6.5,5],1);hand(23,-29,1)}
 // head
 const hy=-79;const hair=sp(cur(0,hy-1,20,18.5,13,.13));cel(sc,[hair],col.hair,[T([[8,hy-24],[30,hy-24],[30,hy+26],[-22,hy+26],[-22,hy+8],[6,hy+8]])],{w:1.2*lw});
 for(const s of[-1,1]){const e=sp([[s*15,hy-4],[s*19,hy-5],[s*19.5,hy+1],[s*16,hy+4],[s*14.5,hy+2]]);cel(sc,[e],col.skin,null,{w:lw});L([[s*17.5,hy-3],[s*16.6,hy-.5],[s*17.2,hy+1.5]],.6)}I.flush();
 const face=[[-14.5,hy-6],[-10,hy-12],[0,hy-13.5],[10,hy-12],[14.5,hy-6],[15,hy+3],[11,hy+11],[0,hy+14],[-11,hy+11],[-15,hy+3]];cel(sc,[sp(face)],col.skin,[T([[9,hy-20],[20,hy-20],[20,hy+16],[0,hy+16],[11,hy+4]])],{w:1*lw});
 // beard
 turn=o.turn??0; const bd=[];const be=[[-15.5,hy+0],[-17,hy+6],[-17,hy+12],[-13.5,hy+18],[-8,hy+22],[-3,hy+25],[2,hy+25.5],[7,hy+22.5],[13,hy+18.5],[17,hy+12],[17,hy+6],[15.5,hy+0]];const inner=[[12,hy+4],[8,hy+7.5],[3,hy+6.5],[0,hy+6],[-3,hy+6.5],[-8,hy+7.5],[-12,hy+4]];cel(sc,[sp(be.concat(inner))],col.hair,[T([[6,hy+4],[22,hy-4],[22,hy+30],[-14,hy+30],[-12,hy+19],[2,hy+18]])],{w:1.15*lw});
 for(let i=0;i<22;i++){const a=rr(.08,.92)*PI,r0=rr(10.5,16),X=-Math.cos(a)*r0*1.05,Y=hy+6+Math.sin(a)*r0*.75,l=rr(4,7);L([[X,Y],[X*1.12+rr(-1,1),Y+l*.5],[X*1.12+rr(-2.5,2.5),Y+l]],rr(.5,.85),.5)}I.flush();
 // moustache, mouth
 L([[-3.5,hy+11],[0,hy+12.2],[4,hy+10.8]],1.1);const mu=[[0,hy+5.5],[5,hy+4.5],[11,hy+7.5],[13,hy+11],[8,hy+10.5],[3,hy+9.5],[0,hy+8.5],[-3,hy+9.5],[-8,hy+10.5],[-13,hy+11],[-11,hy+7.5],[-5,hy+4.5]];cel(sc,[sp(mu)],mix(col.hair,[1,.75,.4],.18),null,{w:.95*lw});for(const s of[-1,1])for(const k of[3.5,6.5,9])L([[s*k*.7,hy+6.3],[s*k,hy+7.6],[s*k*1.2,hy+9.4]],.6);I.flush();
 // eyes
 for(const s of[-1,1]){const ex=s*6.6,ey=hy-2.4;flat(sc,[sp([[ex-2.8,ey],[ex,ey-1.8],[ex+2.8,ey],[ex,ey+1.6]])],[.98,.95,.86]);L([[ex-3.4,ey+.2],[ex,ey-2.1],[ex+3.4,ey+.2]],1.1);L([[ex-2.4,ey+1.4],[ex,ey+2.1],[ex+2.4,ey+1.4]],.55);L([[ex-3,ey+3],[ex+s*.6,ey+4.1],[ex+3,ey+2.9]],.65);L([[ex+s*4.3,ey-.6],[ex+s*6.4,ey-1.9]],.55);L([[ex+s*4.4,ey+.7],[ex+s*6.7,ey+.9]],.55);I.add(circ(T([[ex,0]])[0][0]+(o.look||0)*u,y+(ey-.1)*u,1.25*u,1.4*u));I.flush();
  const bw=sp([[ex-s*4.2,ey-3.6],[ex-s*1,ey-6],[ex+s*4.5,ey-5.6],[ex+s*6.4,ey-3],[ex+s*2,ey-4.2],[ex-s*2.5,ey-2.9]]);cel(sc,[bw],mix(col.hair,[.6,.2,.1],.2),null,{w:.8*lw})}
 L([[-6,hy-10],[0,hy-9.2],[6,hy-10]],.6);L([[-4.5,hy-7.8],[0,hy-7.2],[4.5,hy-7.8]],.55);
 L([[-10.5,hy+1.8],[-8.5,hy+4],[-8.2,hy+6]],.65);L([[10.5,hy+1.8],[8.5,hy+4],[8.2,hy+6]],.65);I.flush();
 // nose
 const no=sp([[-2.2,hy-4.5],[2.2,hy-4.5],[3.8,hy-.5],[7,hy+2.8],[6.2,hy+7],[2,hy+8.8],[-3,hy+8.6],[-6.8,hy+6.4],[-6.8,hy+2.6],[-3.6,hy-.8]]);flat(sc,[no],[.93,.62,.45]);sc.lay([T([[1.5,hy-6],[9,hy-6],[9,hy+10],[-4,hy+10],[-3,hy+5.6],[3,hy+4]])],[.7,.55,.52],.75,{clip:[no],disp:.3,edge:.1});I.line(no.slice(no.length*.2|0,no.length*.95|0),1.15*lw,{taper:.25});L([[-3.2,hy+5.6],[-1.6,hy+4.9]],.8);L([[2.2,hy+5.2],[3.6,hy+5.8]],.8);L([[-3.2,hy+1.6],[-2,hy+.6]],.5);I.flush();
 // fringe
 turn*=.6; const fr=[[-15,hy-5],[-17,hy-12],[-11,hy-18.5],[-3,hy-20],[5,hy-20],[13,hy-17],[17,hy-11],[15,hy-5],[12.5,hy-9],[9,hy-9.5],[7,hy-12.4],[3,hy-10.8],[0,hy-13],[-3.5,hy-10.6],[-7,hy-12.6],[-9.5,hy-9.2],[-12.5,hy-9]];const fq=sp(fr);cel(sc,[fq],col.hair,[T([[8,hy-22],[22,hy-20],[20,hy-2],[8,hy-8]])],{w:1.05*lw});for(let i=0;i<26;i++){const X=rr(-14,14),Y=hy-rr(15,19.5)+Math.abs(X)*.22;const s=X<0?-1:1;L([[X,Y],[X+s*2.2,Y+1.2],[X+s*2.4,Y+4]],.75,.5)}I.flush()
 turn=0;if(pose==='plant'){  const st=sp([[0,-41],[-1.5,-49],[1,-57]],false);I.line(st,1.8*lw,{flat:1});I.flush({col:[.3,.36,.16]});for(const l of[[-1,-46,-2.95,20,.9],[-1,-47,-.2,21,-.9],[1,-55,-2.2,18,.6],[1,-55,-.8,17,-.5]]){const q=leafPoly(x+l[0]*u,y+l[1]*u,l[2],l[3]*u,9.5*u,l[4],12);sc.lay([q],[.7,.8,.26],1,{knock:1,disp:.3,edge:.4,eR:1.5});I.cut(q);I.loop(q,1*lw,{re:0});const m=q.length;I.line([q[0],[(q[4][0]+q[m-5][0])/2,(q[4][1]+q[m-5][1])/2],[(q[9][0]+q[m-10][0])/2,(q[9][1]+q[m-10][1])/2]],.6*lw)}I.flush()}}
function goat(sc,x,y,h,o={}){const u=h/60,s=o.flip?-1:1,T=p=>p.map(q=>[x+s*q[0]*u,y+q[1]*u]),sp=(p,c=true)=>spline(T(p),c,1.5),I=new Ink(sc),L=(p,w=.8)=>I.line(sp(p,false),w,{taper:.4,shake:.15});const c=[.86,.74,.54];
 sc.lay([blob(x+6*u,y-1,40*u,7*u,.1)],[.48,.42,.42],.7,{soft:1.5,disp:1,edge:.2});const lg=(a,k)=>{const q=sp([[a-4,-28],[a+4,-28],[a+3,-15],[a+2.6,-4],[a+3.4,0],[a-3,0],[a-2,-5],[a-2.6,-15]]);cel(sc,[q],k?[.68,.56,.42]:c,k?null:[T([[a+1,-30],[a+6,-30],[a+6,2],[a+.6,2]])]);const f=sp([[a-2.4,-4],[a+2.8,-4],[a+4,.5],[a-3.6,.5]]);flat(sc,[f],[.36,.27,.22]);I.loop(f,.9);L([[a-2,-15],[a,-13.8],[a+2.4,-15]],.7);I.flush()};
 lg(-13,1);lg(22,1);lg(-18,0);lg(17,0);
 const tail=sp([[26,-41],[33,-49],[35,-43],[29,-36]]);cel(sc,[tail],c,null);
 const b=sp([[-22,-41],[-10,-46],[8,-44],[24,-44],[30,-34],[27,-24],[14,-19],[-4,-17],[-18,-21],[-25,-31]]);cel(sc,[b],c,[T([[-30,-26],[0,-24],[20,-30],[36,-40],[36,-10],[-30,-10]])]);for(let i=0;i<42;i++){const X=rr(-20,26),Y=rr(-41,-20);if(R()<.45&&Y<-34)continue;L([[X,Y],[X+1.4,Y+2.2],[X+1.2,Y+4.6]],.6)}for(let i=0;i<12;i++){const X=-18+i*3.6;L([[X,-20],[X+1,-16],[X+rr(-1,1),-13]],.8)}I.flush();
 const n=sp([[-14,-44],[-26,-60],[-36,-58],[-30,-44],[-22,-28]]);cel(sc,[n],c,[T([[-30,-40],[-14,-46],[-14,-24],[-26,-26]])]);
 for(const k of[1,0]){const hr=sp([[-31+k*4,-66],[-26+k*4,-77],[-15+k*4,-80],[-8+k*4,-74]],false),t=tube(hr,a=>u*(3*(1-a)+.4));cel(sc,[t.poly],[.66,.54,.4],[t.L.concat(hr.slice().reverse())]);for(let i=3;i<hr.length-4;i+=3)I.line([t.L[i],t.Q[i]],.6);I.flush()}
 const hd=sp([[-26,-66],[-34,-69],[-42,-62],[-51,-53],[-52,-48],[-46,-46],[-38,-49],[-29,-53],[-25,-59]]);cel(sc,[hd],c,[T([[-54,-50],[-40,-52],[-28,-60],[-22,-60],[-26,-44],[-52,-42]])]);const ear=sp([[-28,-64],[-18,-65],[-13,-60],[-20,-58],[-27,-60]]);cel(sc,[ear],c,null);L([[-25,-62],[-19,-62]],.6);L([[-50,-49],[-46,-49.4],[-43,-51]],.9);L([[-51.5,-51.5],[-50,-52]],1);L([[-40,-61.5],[-37,-62.6],[-34.6,-60.6],[-37.4,-60],[-40,-61.5]],1);L([[-38,-61.6],[-36.6,-60.8]],1.5);L([[-41,-64],[-37,-65.4],[-34,-64]],.8);L([[-39,-57],[-36,-57.6]],.6);const be=sp([[-48,-48.5],[-40,-51],[-38.5,-44],[-42,-35],[-45.5,-41]]);I.flush();cel(sc,[be],[.93,.86,.7],null);L([[-43,-46],[-43,-38]],.6);I.flush()}
function bush(sc,x,y,r,o={}){shadow(sc,x+r*.35,y,r*1.15,r*.25,.6);const I=new Ink(sc);for(let i=0;i<6;i++){const a=-PI/2+rr(-.9,.9);I.line(wob(spline([[x+rr(-4,4),y],[x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.5],[x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.9]]),1.5,.1),rr(1.2,2.4))}I.flush();const c=[];for(let i=0;i<(o.k||8);i++){const a=rr(PI,2*PI),q=Math.sqrt(R());c.push([x+Math.cos(a)*r*q*.9,y-r*.22+Math.sin(a)*r*q*.62])}c.sort((a,b)=>a[1]-b[1]);for(const p of c)leafClump(sc,p[0],p[1],r*rr(.3,.46),r*rr(.22,.32),{len:o.len||r*.17,wid:o.wid,cols:o.cols,accent:o.accent,acc:o.acc,pale:o.pale,ink:o.ink});
 if(o.berry){const J=new Ink(sc);for(let i=0;i<r*.35;i++){const q=pick(c),b=circ(q[0]+rr(-.35,.35)*r,q[1]+rr(-.2,.24)*r,r*.045+.8,undefined,10);sc.lay([b],o.berry,1,{knock:1,disp:.2,edge:.5,eR:1});J.loop(b,.7,{re:0})}J.flush()}}
function curl(sc,x,y,h,o={}){const I=new Ink(sc),n=o.n||3,c=o.col||[.62,.68,.4];shadow(sc,x+h*.15,y,h*.35,h*.08,.5);for(let k=0;k<n;k++){const s=k%2?-1:1,H=h*(1-k*.22),p=[];let a=-PI/2-s*.18,px=x+(k-(n-1)/2)*h*.09,py=y;for(let i=0;i<90;i++){p.push([px,py]);const t=i/90;px+=Math.cos(a)*H*1.55/90*(1-t*.55);py+=Math.sin(a)*H*1.55/90*(1-t*.55);a+=s*(t<.42?.006:.02+(t-.42)*.5)}const t=tube(p,k=>H*.042*(1.05-k*.75)+.5);sc.lay([t.poly],c,1,{knock:1,disp:.4,edge:.5,eR:2,flow:.4});sc.lay([(s>0?t.Q:t.L).concat(p.slice().reverse())],[.45,.5,.36],.6,{disp:.6,edge:.4});I.contour(t.L,1.05,{seg:26});I.contour(t.Q,1.05,{seg:26});for(let i=4;i<86;i+=3){const e=s>0?t.Q[i]:t.L[i];I.line([e,[(e[0]+p[i][0])/2,(e[1]+p[i][1])/2]],.6,{taper:.6});if(i>30&&R()<.7){const g=s>0?t.L[i]:t.Q[i],dx=g[0]-p[i][0],dy=g[1]-p[i][1];const l=Math.hypot(dx,dy)||1;I.line([g,[g[0]+dx/l*h*.035+1,g[1]+dy/l*h*.035]],.7,{taper:.6})}}I.flush()}}
module.exports={SIL,bush,curl,tube,leafPoly,mix,flat,G,shadow,leafClump,tree,tuft,fern,broad,flower,bells,mushroom,stone,cel,player,goat};
