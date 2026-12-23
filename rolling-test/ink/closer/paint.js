const E=require('./engine.js'),T=require('./things.js');const {R,rr,pick,clamp,ss,Ink,spline,wob,circ,blob,stroke,n1,inside,F,ns,cfg}=E,{tube,leafPoly,mix}=T,PI=Math.PI;
const VS=[.55,.43,.44]; // violet brown shadow
const LC={summer:[[.84,.79,.46],[.56,.56,.33],[.33,.31,.22]],rust:[[.88,.66,.38],[.64,.42,.27],[.36,.24,.2]],grey:[[.74,.74,.58],[.55,.58,.46],[.4,.4,.35]],dark:[[.5,.46,.3],[.38,.34,.24],[.3,.25,.21]]};
// loose lacy leaves: dabs and scribble, with sky left between
function lace(sc,cx,cy,rx,ry,o={}){const L=o.leaf||6,c=o.cols||LC.summer,pal=o.pale||0,ox=rr(0,900),oy=rr(0,900),f=(x,y)=>ns(F.mid,(x*(o.nf||2.4)*7/L)+ox,(y*(o.nf||2.4)*7/L)+oy);const A=PI*rx*ry,n=Math.min(9000,A/(L*L)*(o.n||3.4));const D=[],M=[],Li=[],I=new Ink(sc);const fade=c=>mix(c,[.93,.9,.84],pal);
 for(let i=0;i<n;i++){const a=rr(0,2*PI),r=Math.pow(R(),.62),x=cx+Math.cos(a)*rx*r,y=cy+Math.sin(a)*ry*r;const v=f(x,y);if(v<-.25+r*.95+(o.hole||0))continue;const s=(y-cy)/ry*.6+(x-cx)/rx*.4-v*.28+rr(-.35,.35);const d=PI/2+rr(-1.3,1.3)+(x-cx)/rx*-.5;const p=leafPoly(x,y,d,L*rr(.7,1.5),L*rr(.4,.65),rr(-.8,.8),4);(s>.05?D:s>-.3?M:Li).push(p);
  if(R()<(o.ink??.3)*(s>0?1:.4)){const k=rr(.8,1.3)*L,b=rr(-.6,.6);I.line([[x,y],[x+Math.cos(d+b)*k*.5,y+Math.sin(d+b)*k*.5],[x+Math.cos(d-b)*k,y+Math.sin(d-b)*k]],rr(.5,1),{taper:.5,min:.1,shake:.1})}}
 sc.lay([{p:D}],fade(c[2]),1,{knock:o.kn??.8,disp:.6,edge:.25,eR:1.5,flow:.3});sc.lay([{p:M}],fade(c[1]),1,{knock:.85,disp:.6,edge:.25,eR:1.5,flow:.3});sc.lay([{p:Li}],fade(c[0]),1,{knock:.85,disp:.6,edge:.25,eR:1.5,flow:.3});I.flush({d:.9-pal*.7})}
// a tube of wood drawn with long parallel lines
function cord(sc,p,wf,o={}){const t=tube(p,wf),n=p.length,pal=o.pale||0,col=mix(o.col||[.7,.6,.47],[.95,.92,.86],pal),I=new Ink(sc);sc.lay([t.poly],col,1,{knock:o.kn??1,disp:.6,edge:.25,eR:2,flow:.3,gran:.18});
 const m=n>>1,Rt=(t.Q[m][0]+t.Q[m][1]*.5>t.L[m][0]+t.L[m][1]*.5)?t.Q:t.L,Lt=Rt===t.Q?t.L:t.Q;
 sc.lay([Rt.concat(p.map((q,i)=>[q[0]*.85+Rt[i][0]*.15,q[1]*.85+Rt[i][1]*.15]).reverse())],mix(VS,[.9,.87,.86],pal),.85*(o.sh??1),{disp:.8,soft:.8,flow:.25,clip:[t.poly]});
 sc.lay([Rt.concat(p.map((q,i)=>[q[0]*.4+Rt[i][0]*.6,q[1]*.4+Rt[i][1]*.6]).reverse())],mix(VS,[.9,.87,.86],pal),.8*(o.sh??1),{disp:.8,flow:.25,clip:[t.poly]});
 const w=o.lw||1;I.contour(Rt,1.7*w,{seg:44,gap:.2,re:.45});I.contour(Lt,.95*w,{seg:36,gap:.75,re:.2});
 const mw=wf(.55)*2,k=Math.round(mw/(o.sp||3.4)*1.5);for(let j=0;j<k;j++){const u=Math.pow(R(),.75)*2-1,a=Math.floor(rr(0,.7)*n),b=Math.min(n,a+Math.floor(rr(.2,.65)*n));if(b-a<4||(u<-.1&&R()<.6))continue;const g=n1();I.line(p.slice(a,b).map((q,i)=>{const v=clamp(u+g(i*.05)*.13,-.95,.95),e=v>0?Rt[a+i]:Lt[a+i],h=Math.abs(v);return[q[0]+(e[0]-q[0])*h,q[1]+(e[1]-q[1])*h]}),rr(.4,1.0)*w,{taper:.4,min:.1})}
 for(let i=2;i<n-2;i+=2)if(R()<.55*(mw>8?1:0)){const e=Rt[i],c=p[i],f=rr(.25,.8);I.line([e,[e[0]+(c[0]-e[0])*f*.5+1,e[1]+(c[1]-e[1])*f*.5+1.4],[e[0]+(c[0]-e[0])*f,e[1]+(c[1]-e[1])*f]],rr(.4,.7)*w,{taper:.6,min:.1})}
 I.flush({d:1-pal*.72});return t}
function hollow(sc,x,y,a,b,rot,o={}){const I=new Ink(sc),pal=o.pale||0,m=9,e=wob([...Array(m)].map((_,i)=>{const t=i/m*2*PI+rr(-.2,.2),k=rr(.78,1.15);return[x+Math.cos(t)*a*k,y+Math.sin(t)*a*k*.92]}).flatMap((q,i,A)=>{const n=A[(i+1)%m];return[0,.25,.5,.75].map(t=>[q[0]+(n[0]-q[0])*t,q[1]+(n[1]-q[1])*t])}),.8,.2,true);sc.lay([e],mix([.24,.17,.14],[.7,.66,.62],pal),1,{knock:1,disp:.8,edge:.4});I.loop(e,1.5);for(let k=0;k<9;k++){const t=rr(0,2*PI);I.line([[x+Math.cos(t)*a*1.05,y+Math.sin(t)*a],[x+Math.cos(t)*a*1.35+rr(-3,3),y+Math.sin(t)*a*1.3+rr(-3,3)]],rr(.7,1.2))}I.flush({d:1-pal*.7})}
function limbs(sc,x,y,a,len,w,dep,o,tips){const p=[[x,y]];let t=a;const f=n1(),st=Math.max(2.5,len/46),n=46,k=rr(-1,1)*.02;for(let i=1;i<=n;i++){t+=f(i*.13)*.085*(o.gn||1)+k+(o.up??-.004)*Math.sin(t+PI/2)*4;x+=Math.cos(t)*st;y+=Math.sin(t)*st;p.push([x,y])}
 const wf=v=>w*Math.pow(1-v,.72)*(1+.1*f(v*14))+.7;const kids=[];const nk=dep>1?rr(2,3.99)|0:dep>0?rr(2,4.99)|0:0;for(let i=0;i<nk;i++){const v=rr(.3,.92),q=Math.floor(v*n),b=Math.atan2(p[q][1]-p[q-1][1],p[q][0]-p[q-1][0]);kids.push([p[q],b+pick([-1,1])*rr(.4,1.05),len*rr(.38,.6),wf(v)*.72])}
 for(const c of kids)if(dep>0)limbs(sc,c[0][0],c[0][1],c[1],c[2],c[3],dep-1,o,tips);cord(sc,p,wf,{...o,sp:o.sp||3});tips.push([x,y,dep]);if(dep<=1)tips.push([p[30][0],p[30][1],dep])}
function bigTree(sc,x,y,o={}){if(o.seed)E.srand(o.seed);const Ra=o.R||80,H=o.H||700,n=o.n||11,tw=(o.twist??1.1)/H,sq=.36,ax=n1(),lean=o.lean||0,pal=o.pale||0;const axis=h=>x+lean*h+(ax(h/H*2.4)-ax(0))*Ra*.55*ss(0,.4,h/H),rad=h=>Ra*(.74+.36*Math.exp(-h/(Ra*1.1))-.22*h/H);
 sc.lay([blob(x+Ra*.9,y+Ra*.25,Ra*3.1,Ra*.62,.14)],VS,.75*(1-pal),{soft:5,disp:3});const late=[],hold=[],w0=PI*Ra/n*1.12,S=[];const tips=[];
 for(let i=0;i<n;i++)S.push({a:(i+rr(-.25,.25))/n*2*PI,r:Ra*rr(.9,2.9),h:H*rr(.9,1.05)});for(const s of S)s.d=Math.sin(s.a);S.sort((a,b)=>a.d-b.d);
 // body under the strands
 const b1=[],b2=[];for(let h=0;h<=H;h+=8){b1.push([axis(h)-rad(h)*.98,y-h]);b2.push([axis(h)+rad(h)*.98,y-h])}
 const b0=b1.concat(b2.slice().reverse());const draw=s=>{const f=n1(),p=[],w=[];const g=rr(2,4.5);const h0=Ra*.95;for(let j=0;j<=34;j++){const t=j/34,h=h0*Math.pow(t,2.6),r=rad(h)+s.r*Math.pow(1-t,1.55),a=s.a+f(t*g)*.42*(1-t);p.push([axis(h)+Math.cos(a)*r,y+Math.sin(a)*r*sq-h]);w.push(w0*(.05+.95*Math.pow(t,.62))*(1+.16*f(t*7+3)))}
  const seg=(p,w)=>{const L=w.length;if(L<8)return;for(let j=1;j<5;j++)w[L-j]*=j/5;cord(sc,p,v=>{const i=v*(L-1),a=Math.min(L-2,Math.floor(i));return w[a]+(w[a+1]-w[a])*(i-a)},o)};
  let P1=p,W1=w,first=true;for(let h=h0+6;h<s.h;h+=6){const a=s.a+tw*(h-h0)*2.2+f(h*.006)*.16;if(Math.sin(a)<-.42){if(P1.length){if(first?s.root!==false:true)late.push([P1,W1,first]);P1=[];W1=[];first=false}continue}const g=P1.length&&!first?Math.min(1,P1.length/14):first?1:.1;P1.push([axis(h)+Math.cos(a)*rad(h)*.86,y+Math.sin(a)*rad(h)*sq*.6-h]);W1.push(w0*(1-.25*h/H)*(1+.13*f(h*.02))*g)}
  if(P1.length)late.push([P1,W1,first]);const mine=late.splice(0);for(const m of mine)if(m[2])seg(m[0],m[1]);else hold.push(()=>seg(m[0],m[1]))};
 for(const s of S)if(s.d<-.15)draw(s);
 sc.lay([b0],mix([.55,.45,.36],[.95,.92,.86],pal),1,{knock:1,disp:1});
 for(const l of(o.limbs||[]))limbs(sc,axis(l.h)+(l.dx||0)*Ra*.6,y-l.h,l.a,l.len,l.w,l.dep??2,o,tips);
 for(const h of hold.splice(0))h();for(const s of S)if(s.d>=-.15)draw(s);for(const h of hold.splice(0))h();
 // round form: right side sinks, left side catches the light
 const all=b1.map((q,i)=>q);sc.lay([b1.map((q,i)=>{const h=i*8;return[axis(h)+rad(h)*.15,y-h]}).concat(b1.map((q,i)=>[axis(i*8)+rad(i*8)*1.1,y-i*8]).reverse())],mix(VS,[1,1,1],pal),.6,{soft:Ra*.09,disp:2,clip:[b0]});
 for(const q of(o.holes||[]))hollow(sc,axis(q[0])+q[1]*Ra,y-q[0],q[2]*Ra,q[3]*Ra,q[4]||0,o);
 if(o.moss!==0)for(let i=0;i<16;i++){const a=rr(0,2*PI),r=Ra*rr(1,2.1);lace(sc,x+Math.cos(a)*r,y+Math.abs(Math.sin(a))*r*sq-Ra*rr(0,.22),rr(12,30)*Ra/80,rr(4,9)*Ra/80,{leaf:rr(3,4.4)*Math.max(.7,Ra/90),cols:LC.dark,pale:pal,ink:.25})}
 return{tips,axis,rad}}
function crown(sc,tips,o={}){const T2=tips.slice().sort((a,b)=>a[1]-b[1]);for(const t of T2){if(R()<(o.skip||0))continue;const s=(o.s||60)*rr(.6,1.25);lace(sc,t[0]+rr(-.3,.3)*s,t[1]+rr(-.25,.3)*s,s*1.35,s*.62,o)}}
// undergrowth: one flowing mass, a few things half told
function thicket(sc,x,y,s,o={}){const c=o.cols||LC.summer,pal=o.pale||0,I=new Ink(sc);const n=o.blades??18,B=[];
 lace(sc,x,y-s*.16,s*1.0,s*.26,{leaf:o.leaf||s*.05+2.5,cols:c,pale:pal,ink:.3,kn:.75,n:3.6,hole:-.95});
 for(let i=0;i<n;i++){const X=x+rr(-1,1)*s,h=s*rr(.18,.55),l=rr(-.6,.6);const p=[[X,y+rr(-.04,.08)*s],[X+l*h*.4,y-h*.62],[X+l*h*1.25,y-h]];if(i%3)I.line(spline(p,false,3),rr(.6,1.2),{taper:.5});else B.push(stroke(spline(p,false,3),s*.035+1.5,{raw:1,taper:.4}))}
 sc.lay([{p:B}],mix(c[i2(R())],[.93,.9,.84],pal),1,{knock:.75,flow:.3});
 // ferns told by the spine and one side
 for(let k=0;k<(o.fern??5);k++){const s2=pick([-1,1]),X=x+rr(-.7,.7)*s,L=s*rr(.5,1),p=[];let a=-PI/2+s2*rr(.1,.45),u=X,v=y;for(let j=0;j<=24;j++){p.push([u,v]);u+=Math.cos(a)*L/24;v+=Math.sin(a)*L/24;a+=s2*(.015+.075*j/24)}const F1=[];for(let j=4;j<24;j++){const g=Math.atan2(p[j+1][1]-p[j-1][1],p[j+1][0]-p[j-1][0]),l=L*.2*Math.sin(PI*Math.pow(1-j/24.5,.8))+1;for(const z of[-1,1]){if(z===s2&&R()<.2)continue;const q=leafPoly(p[j][0],p[j][1],g+z*1.05,l*rr(.8,1.15),l*.3+.8,-z*.4,4);F1.push(q);if(R()<(z>0?.55:.22))I.line(q.slice(0,5),rr(.4,.8),{taper:.5,min:.1})}}sc.lay([{p:F1}],mix(c[k%2],[.93,.9,.84],pal),1,{knock:.75,disp:.6,edge:.25,flow:.35});I.line(p,rr(.8,1.3),{taper:.6})}
 I.flush({d:.95-pal*.7})}
const i2=v=>v<.5?0:1;
// painted sky, mist and a ground that rolls away over the edge
function land(sc,o){const W=sc.w,H=sc.h,hz=o.hz||(x=>250+46*((x-W/2)/(W/2))**2),P=o.pal;sc.hz=hz;
 sc.paint((x,y)=>{const h=hz(x)+ns(F.big,x*.5,40)*4,n=ns(F.big,x*.55+90,y*.7),g=ns(F.paper,x*2,y*2),m=ns(F.mid,x*.9,y*1.1);let c;
  if(y<h){const t=clamp(y/h);c=mix(P.sky[0],P.sky[1],clamp(t+n*.1));c=mix(c,P.sun,(o.sunS??.85)*Math.exp(-(((x-o.sx)/520)**2+((y-o.sy)/230)**2)))}
  else{const d=(y-h)/(H-h),k=1/(.16+d*.95);const u=(x-W/2)*k*.34+400,v=Math.log(.12+d)*210+500;const q=ns(F.big,u*.8,v*1.3)*.62+ns(F.mid,u*.7,v*2.2)*.3;const lit=Math.exp(-(((x-o.lx)/o.lw)**2+((y-o.ly)/o.lh)**2));c=mix(P.far,P.mid,ss(0,.22,d));c=mix(c,P.near,ss(.4,1,d));c=mix(c,q>0?P.a:P.b,clamp(Math.abs(q)*.42)*ss(0,.2,d));c=mix(c,P.light,clamp(lit*(.72+q*.16)));}
  const z=1+.022*g+.018*m;return[c[0]*z,c[1]*z,c[2]*z]})}
// grass as flowing, fading pen and brush strokes along the roll of the land
function meadow(sc,n,mask,o={}){const I=new Ink(sc),Br=[[],[],[]],W=sc.w,H=sc.h;for(let i=0;i<n;i++){const x=rr(-20,W+20),h=sc.hz(x),d=Math.pow(R(),1.05),y=h+4+d*(H-h);const q=ns(F.big,x*.9+300,y*2.1)+ns(F.mid,x*.4,y*.9)*.4;if(mask(x,y)<R()||q<rr(-1.1,.7))continue;const s=(.16+d*.95),m=rr(3,8)|0;for(let k=0;k<m;k++){const X=x+rr(-26,26)*s,Y=y+rr(-6,6)*s,l=s*rr(10,27),b=.35+ns(F.big,x*.4,y*.8)*.35+rr(-.25,.25);const p=[[X,Y],[X+b*l*.35,Y-l*.55],[X+b*l*1.1,Y-l*.9]];if(R()<(o.pen??.5))I.line(spline(p,false,4),rr(.45,1)*(.5+s*.6),{taper:.5,min:.1});else Br[R()*3|0].push(stroke(spline(p,false,4),(1.6+s*2.6),{raw:1,taper:.45}))}}
 (o.cols||[[.82,.74,.44],[.58,.56,.33],[.46,.4,.28]]).forEach((c,i)=>sc.lay([{p:Br[i]}],c,.8,{knock:.55,flow:.3}));I.flush({d:o.d??.6})}
function shaft(sc,o){const c=Math.cos(o.a),s=Math.sin(o.a);sc.veil((x,y)=>{const dx=x-o.x,dy=y-o.y,al=dx*c+dy*s,pr=-dx*s+dy*c;if(al<0)return 0;const w=o.w0+al*o.sp,q=pr/w;const st=.62+.38*ns(F.big,q*130+50,7+al*.012);return o.s*Math.exp(-q*q*1.6)*st*(1-ss(o.len*.35,o.len,al))},o.c)}
// long broken contour lines that show how the land rolls, and washes with dried edges
function rolls(sc,n,mask,o={}){const W=sc.w,H=sc.h,I=new Ink(sc),c=o.cols||[[.72,.64,.42],[.6,.55,.36],[.8,.68,.44]];for(let i=0;i<n;i++){const d=Math.pow(R(),1.4),x=rr(0,W),y=sc.hz(x)+8+d*(H-sc.hz(x)),s=.2+d;if(mask&&mask(x,y)<R())continue;const b=blob(x,y,rr(130,420)*s,rr(12,36)*s,.3,16);sc.lay([b],pick(c),rr(.25,.5),{disp:2.5,edge:.35,eR:6,flow:.35,gran:.25,soft:R()<.6?7*s+1:1.5});if(R()<.8){const k=rr(2,6)|0;for(let j=0;j<k;j++){const L=rr(50,190)*s,y1=y+rr(-14,20)*s,x1=x+rr(-90,30)*s;I.line(wob(spline([[x1,y1+L*.05],[x1+L*.5,y1-L*.02],[x1+L,y1+L*.06]],false,4),1.6*s,.03),rr(.4,.9)*(.6+.5*d),{taper:.5,min:.08})}}}I.flush({d:.6})}
module.exports={rolls,lace,cord,hollow,limbs,bigTree,crown,thicket,land,meadow,shaft,LC,VS};
