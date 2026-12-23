// broken, flat-faced cliffs. All blocks share one list of level layers; layers step in and out at every corner.
const E=require('./engine.js'),T=require('./things.js'),P=require('./paint.js');const {R,rr,pick,clamp,ss,Ink,ns,inside}=E,PI=Math.PI,{mix}=T;
const HY=225,HS=1500/675,h=y=>(y-HY)*HS,sc_=y=>(y-HY)/675;
const C=[[.78,.55,.42],[.9,.77,.56],[.74,.5,.38],[.7,.62,.56],[.84,.62,.44],[.72,.47,.36],[.9,.8,.62],[.68,.56,.53],[.8,.55,.4],[.88,.72,.5],[.7,.5,.42],[.78,.66,.54]];
function layers(){const L=[];let v=0,i=0;while(v<1.05){const thin=i%7>3;const hard=i%2;const t=hard?rr(.012,.034):thin?rr(.018,.04):rr(.07,.17);L.push({v,t,hard,c:C[i%C.length]});v+=t;i++}return L}
function corner(L,x,y,dir,amt=1){let fall=0,back=0;const s=sc_(y),o=[],o2=[];L.forEach((k,j)=>{if(fall>0)fall--;else if(R()<.17)fall=1+(R()<.5);if(R()<.3)back+=rr(14,46);const b=-back;const m=fall?rr(-70,-30):k.hard?rr(6,26):rr(-22,2);o.push(dir*s*amt*(b+m));o2.push(dir*s*amt*(b+m+(k.hard?rr(-8,3):rr(-34,8))))});return{x,y,out:o,o2}}
const plain=(L,x,y)=>({x,y,out:L.map(()=>0),o2:L.map(()=>0)});
// one flat face between two corners
function face(sc,L,a,b,o={}){const s=sc_((a.y+b.y)/2),W=Math.max(6,Math.hypot(b.x-a.x,b.y-a.y)),pal=o.pale||0,ink=(o.ink??1),top=o.top??1.1,sh=o.shade||0,pc=c=>mix(c,[.93,.88,.78],pal);
 const Y=(u,v)=>{const y=a.y+(b.y-a.y)*u;return y-h(y)*v},X=(u,j,t)=>{const q=Math.min(j,L.length-1),k=t?'o2':'out';return a.x+a[k][q]+(b.x+b[k][q]-a.x-a[k][q])*u};
 const n=Math.max(4,Math.round(W/(46*s+8)));
 // layer edges: straight runs with small breaks
 const edge=L.map((k,j)=>{const m=n+1,st=[];let d=0;for(let i=0;i<=m;i++){if(R()<.45)d=rr(-.0045,.0045);st.push([i/m,d+rr(-.0012,.0012)])}return st});const EV=(j,u)=>{if(j===0)return 0;const e=edge[j%L.length],i=Math.min(e.length-2,Math.floor(u*(e.length-1))),f=u*(e.length-1)-i;return L[j%L.length].v+(f<.86?e[i][1]:e[i][1]+(e[i+1][1]-e[i][1])*(f-.86)/.14)};
 const run=(j,x,u0,u1)=>{const p=[],m=Math.max(2,Math.ceil(W*(u1-u0)/6));for(let i=0;i<=m;i++){const u=u0+(u1-u0)*i/m;p.push([X(u,x,j>x),Y(u,EV(j,u))])}return p};
 // skyline: whole blocks missing
 const J=L.length-1,cells=[],all=[];const skyU=[0,rr(.18,.4),rr(.5,.8),1],skyV=[0,1,2].map(()=>top-(top>1.15||o.sky===0?0:pick([0,0,.05,.09])));
 for(let j=0;j<J;j++){if(L[j].v>top)break;let u=0,ut=0;while(u<1){let w=rr(L[j].hard?.8:1.1,L[j].hard?2.4:3.2)*105*s/W*(o.big||1);let e=u+w>1-w*.35?1:u+w;const mid=(u+e)/2,z=mid<skyU[1]?0:mid<skyU[2]?1:2;if(L[j].v<=skyV[z]){const et=e===1?1:clamp(e+rr(-.3,.3)*w,ut+.02,.98);const p=run(j,j,u,e).concat(run(j+1,j,ut,et).reverse());cells.push({j,u,e,p,t:R()});ut=et}else ut=e;u=e}}
 cells.forEach(c=>all.push(c.p));if(!cells.length)return{all};
 // the ledges themselves, seen from above or below
 {const up=[],dn=[];for(let j=0;j<J-1;j++)if(L[j+1].v<Math.min(...skyV)){const q=run(j+1,j,0,1),r=run(j+1,j+1,0,1);const p=q.concat(r.reverse());(L[j+1].v*1500<560?up:dn).push(p);all.push(p)}sc.lay([{p:up}],pc([.84,.66,.48]),1,{knock:1,disp:.6});sc.lay([{p:dn}],pc([.5,.36,.32]),1,{knock:1,disp:.6})}
 for(let j=0;j<J;j++){const q=cells.filter(c=>c.j===j);if(q.length)sc.lay([{p:q.map(c=>c.p)}],pc(L[j].c),1,{knock:1,disp:.7,edge:.35,eR:4,flow:.45,gran:.2})}
 // planes: every stone turned a little differently
 sc.lay([{p:cells.filter(c=>c.t<.3).map(c=>c.p)}],pc([.62,.47,.45]),.55,{disp:1,edge:.4,eR:3,flow:.4});sc.lay([{p:cells.filter(c=>c.t>.86).map(c=>c.p)}],pc([.97,.88,.7]),.7,{knock:.35,kcol:[.96,.88,.7],disp:1,edge:.4,eR:3,flow:.3});
 // slanting chips off some stones
 {const ch=[];for(const c of cells)if(R()<.4){const m=c.p.length>>1,l=c.p,q=R()<.5?[l[0],l[Math.floor(m*rr(.3,.7))],l[l.length-1]]:[l[m-1],l[Math.floor(m*rr(.3,.7))],l[m]];ch.push(q)}sc.lay([{p:ch}],pc([.55,.42,.42]),.5,{disp:1,edge:.3,flow:.3})}
 // hollows where stones fell out
 {const f=cells.filter(c=>c.t>.3&&c.t<.37&&!L[c.j].hard&&c.e<1&&c.u>0);if(f.length)sc.lay([{p:f.map(c=>c.p)}],pc([.36,.26,.27]),.75,{disp:1,edge:.2,flow:.4})}
 // shadow under every ledge
 for(let j=1;j<J;j++)if(L[j].hard){const t=run(j,j-1,0,1).filter(q=>inside(all,q[0],q[1]+3));if(t.length>3){const d=15*s+2;sc.lay([t.concat(t.slice().reverse().map((q,i)=>[q[0]+d*.3,q[1]+d*(.75+.35*Math.sin(i*.31))]))],pc([.4,.28,.3]),.85,{clip:all,disp:1,flow:.4})}}
 if(sh)sc.lay([{p:all}],P.VS,sh,{disp:.8,flow:.45,gran:.15});
 const I=new Ink(sc);
 for(const c of cells){const m=c.p.length>>1,l=c.p.slice(0,m),r=c.p.slice(m).reverse();if(c.j)I.contour(l,(L[c.j].hard?1.35:.95)*ink,{seg:40,gap:.5});
  if(c.e<1&&R()<.6){const A=l[l.length-1],B=r[r.length-1],q=[A,[A[0]+rr(-4,4)*s,(A[1]*2+B[1])/3],[A[0]+rr(-5,5)*s,(A[1]+B[1]*2)/3],B];const d=[];for(let k=0;k<3;k++)for(let z=0;z<7;z++)d.push([q[k][0]+(q[k+1][0]-q[k][0])*z/7,q[k][1]+(q[k+1][1]-q[k][1])*z/7]);d.push(B);I.line(d,rr(.7,1.4)*ink,{taper:.2})}
  if(R()<.55){const k=Math.floor(rr(.1,.6)*m),e=Math.min(m,k+Math.floor(rr(.2,.5)*m)+3),f=rr(.25,.8);const q=[];for(let i=k;i<e;i++)q.push([l[i][0],l[i][1]+(r[i][1]-l[i][1])*f]);if(q.length>3)I.line(q,rr(.4,.7)*ink,{taper:.4})}}
 for(let i=0;i<3+W/90;i++){let x=rr(.05,.95),v=rr(.02,top*.8);const e=v+rr(.06,.26),q=[];let dx=0;while(v<e){const j=Math.max(0,L.findIndex(k=>k.v+k.t>v));const pt=[X(x,j)+dx,Y(x,v)];if(!cells.some(c=>inside([c.p],pt[0],pt[1])))break;q.push(pt);v+=.006;dx+=rr(-1.6,1.6)*s*3;if(R()<.12)dx+=rr(-14,14)*s}if(q.length>4)I.line(q,rr(.8,1.7)*ink,{taper:.35})}
 const vert=c=>{const p=[];for(let j=0;j<J;j++){const u=c===a?0:1;const q=cells.find(k=>k.j===j&&(u?k.e===1:k.u===0));if(!q)break;const m=q.p.length>>1;const A=u?q.p[m-1]:q.p[0],B=u?q.p[m]:q.p[q.p.length-1];for(let z=0;z<=8;z++)p.push([A[0]+(B[0]-A[0])*z/8,A[1]+(B[1]-A[1])*z/8])}return p};
 if(o.la)I.contour(vert(a),1.7*ink,{seg:40});if(o.lb)I.contour(vert(b),1.7*ink,{seg:40});
 {let t=[];for(let k=0;k<=80;k++){const u=k/80,j=Math.max(...cells.filter(c=>c.u<=u&&c.e>=u).map(c=>c.j));t.push([X(u,j,1),Y(u,EV(j+1,u))])}I.line(t,1.2*ink)}
 I.flush({d:1-pal*.5});
 if(ink>.5){const dk=cells.filter(c=>c.t<.3).map(c=>c.p);if(dk.length)I.hatch(dk,o.lean??1.9,3.6,34*s+8,.7*ink,()=>.7,{d:.75});if(sh)I.hatch(all,o.lean??1.9,5,80*s+12,.8*ink,(x,y)=>clamp(.12+sh*.42+ns(E.F.big,x*1.4,y)*.35),{d:.7})}
 return{all}}
function chunk(sc,x,y,r,c,I){const n=pick([5,6,7]),p=[];for(let i=0;i<n;i++){const t=(i+rr(-.25,.25))/n*2*PI;p.push([x+Math.cos(t)*r*rr(.85,1.15),y-r*.45+Math.sin(t)*r*rr(.55,.8)])}const d=[];p.forEach((q,i)=>{const e=p[(i+1)%n];for(let k=0;k<5;k++)d.push([q[0]+(e[0]-q[0])*k/5,q[1]+(e[1]-q[1])*k/5])});const m=[x+rr(-.2,.25)*r,y-r*rr(.5,.75)];
 sc.lay([[x-r*.9,y+r*.12],[x+r*1.5,y+r*.16],[x+r*1.2,y-r*.2],[x-r*.5,y-r*.3]].length?[[[x-r*.9,y+r*.1],[x+r*1.55,y+r*.2],[x+r*1.2,y-r*.25],[x-r*.5,y-r*.3]]]:[],P.VS,.7,{soft:1.5,disp:1});
 sc.lay([d],c,1,{knock:1,disp:.6,edge:.4,eR:3,flow:.35});sc.lay([[m,[x+r*2,y-r*.8],[x+r*2,y+r],[x-r*.3,y+r]]],P.VS,.75,{clip:[d],disp:.6,flow:.3});
 I.loop(d,clamp(r/14,.7,1.4),{gap:.3});if(r>8){for(const q of[p[0],p[Math.floor(n/2)],p[n-1]])I.line([m,[(m[0]+q[0])/2+rr(-1,1),(m[1]+q[1])/2],q],.7)}I.flush();if(r>12)I.hatch([d],1.1,3.2,r*.6,.6,(u,v)=>clamp((u-m[0])/r+.2),{d:.75})}
// a fan of fallen stones: wide, low, its foot a quiet curve
function fan(sc,x,y,w,hh,skew=0){const lm=E.n1();w*=1.3;hh*=.62;const p=[];const N=40;for(let i=0;i<=N;i++){const u=i/N*2-1,t=clamp(1-Math.abs(u-skew)/(1+(u>skew?-skew:skew)));p.push([x+u*w,y-hh*(.8*Math.pow(ss(0,1,t),.8)+.2*t)*(1+.16*lm(u*4))])}const f=[];for(let i=0;i<=N;i++){const u=1-i/N*2;f.push([x+u*w,y+w*.13*Math.sqrt(Math.max(0,1-u*u))])}const m=p.concat(f);
 sc.lay([m],[.82,.63,.46],1,{knock:.95,disp:2.5,edge:.3,eR:5,flow:.5,gran:.25});sc.lay([[[x+w*skew,y-hh*1.1],[x+w*1.1,y-hh],[x+w*1.1,y+w*.2],[x+w*.1,y+w*.2]]],P.VS,.6,{clip:[m],disp:4,flow:.5});
 const I=new Ink(sc);I.contour(p.slice(2,-2),.8,{gap:1,seg:12});I.flush();I.hatch([m],(a,b)=>Math.atan2(1,(a-(x+w*skew))/w*1.6),4.4,hh*.22+8,.6,()=>.32,{d:.7});
 const S=[];for(let i=0;i<w*.42+10;i++){const u=rr(-.95,.95),t=clamp(1-Math.abs(u-skew)/(1+(u>skew?-skew:skew))),v=R();S.push([x+u*w,y-hh*ss(0,1,t)*(1-v)*.95+v*w*.12*Math.sqrt(1-u*u),(.6+v*1.5)*(R()<.12?rr(1.6,2.8):rr(.35,1.3))*w*.026+1.6])}S.sort((a,b)=>a[1]-b[1]);for(const q of S)chunk(sc,q[0],q[1],q[2],mix(pick(C),[.86,.7,.52],.35),I)}
module.exports={layers,corner,plain,face,chunk,fan,sc_};
