'use strict';
// ---------- the plants seen through a microscope. Every kind is a small living cell; a thread runs to the one it came from. Point at one and its whole line lights up.
// Cells are painted once and then only moved, so hundreds of them cost next to nothing. Nothing runs while the page is shut
const Lens=(()=>{
const PX=2,pics=new Map;let live=0;
const rgb=(h,s,l)=>{const f=n=>{const k=(n+h/30)%12;return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))};return[f(0),f(8),f(4)]};
// one cell. Arms, rings, beads and hairs belong to it alone; leaves give the body its colour, the flower gives the ring and the heart
function pic(id,hue,blo,R,small){const key=[id,hue|0,blo|0,R.toFixed(1),small].join();let c=pics.get(key);if(c)return c;const S=Math.ceil(R*2.9)|1,m=S>>1,a=i=>hash2(id*7+3,i);c=document.createElement('canvas');c.width=c.height=S;const X=c.getContext('2d'),D=X.createImageData(S,S),n=3+(a(1)*7|0),bum=.05+a(2)*.2,ring=.35+a(3)*.3,spk=a(4)<.55,star=a(5)<.4,bead=a(6)<.6,tw=(a(7)-.5)*2.4,px=1/R,q=Math.floor(R*.17);hue=(hue%360+360)%360;blo=(blo%360+360)%360;
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=x-m,dy=y-m,r=Math.hypot(dx,dy)/R,w=Math.cos(n*(Math.atan2(dy,dx)+a(8)*TAU+r*tw*.4)),e=1-bum+bum*(star?Math.pow(Math.abs(w),.6)*Math.sign(w):w);let v=0,wh=0,hb=0;
  if(r<e){v=.13+.2*(r/e);if(Math.abs(r-e)<px*1.3){v=.95;wh=.25;hb=small}else if(!small){if(Math.abs(r-e*ring)<px*.75){v=.7;hb=1}if(w>.93&&r>e*ring)v=Math.max(v,.5);if(bead&&w<-.72&&Math.abs(r-e*(ring+.28))<px*1.1){v=.9;wh=.3;hb=1}}if(r<.17+px){v=1;wh=.6;hb=1}}
  else if(spk&&w>1-.02*n&&r<e+.42){v=.55*(1-(r-e)/.6);if(r>e+.3){v=.95;wh=.3;hb=1}}
  const A=Math.min(1,Math.max(v,Math.exp(-Math.max(0,r-e*.7)*3.4)*.22)),C=rgb(((hb?blo:hue)+wh*20+(v<.4?336:0)+360)%360,.75,.5+.2*v+wh*.25),i=(y*S+x)*4;for(let k=0;k<3;k++)D.data[i+k]=C[k]*255;D.data[i+3]=A*255}
 X.putImageData(D,0,0);if(pics.size>900)pics.clear();pics.set(key,c);return c}
// kin pull, strangers push, and all of it keeps inside the glass. The same family always lies the same way
function settle(N){const n=N.length,it=n>260?50:n>120?120:220;N.forEach(q=>{const a=hash2(q.i,11)*TAU,p=q.P;q.x=(p&&p.x||0)+Math.cos(a)*(p?30:1);q.y=(p&&p.y||0)+Math.sin(a)*(p?30:1)});
 for(let k=0;k<it;k++){const u=1-k/it;for(let i=0;i<n;i++){const a=N[i];for(let j=i+1;j<n;j++){const b=N[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy+4;if(d2>26000)continue;const f=Math.min(3,(a.small||b.small?300:680)/d2)*u/Math.sqrt(d2)*2;a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f}}
  for(const q of N){const P=q.P;if(P){const L=(q.small?14:34)+P.R+q.R*.5,dx=q.x-P.x,dy=q.y-P.y,d=Math.hypot(dx,dy)||1,f=(d-L)/d*.24;q.x-=dx*f;q.y-=dy*f;P.x+=dx*f*.3;P.y+=dy*f*.3}q.x*=.996;q.y*=.996}}
 let mx=0,my=0;for(const q of N){mx+=q.x/n;my+=q.y/n}for(const q of N){q.x-=mx;q.y-=my}
 // spread to fill the round glass: half where the threads want it, half evenly
 const o=N.slice().sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y)),far=Math.max(40,Math.hypot(o[n-1].x,o[n-1].y));o.forEach((q,k)=>{const r=Math.hypot(q.x,q.y)||1,w=(r*.5+far*Math.sqrt((k+.3)/n)*.5)/r;q.x*=w;q.y*=w});
 for(let k=0;k<24;k++)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=N[i],b=N[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1,g=(a.R+b.R)*1.12-d;if(g>0){const f=g/d*.3;a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f}}
 let R=1;for(const q of N)R=Math.max(R,Math.hypot(q.x,q.y)+q.R*1.3);return R}
function glass(W){const c=document.createElement('canvas');c.width=c.height=W;const X=c.getContext('2d'),D=X.createImageData(W,W),d=D.data,h=W/2;for(let y=0;y<W;y++)for(let x=0;x<W;x++){const r=Math.hypot(x+.5-h,y+.5-h)/(h-1);if(r>1)continue;const i=(y*W+x)*4,n=vnoise(x/52+3,y/52)*.62+vnoise(x/19,y/19+9)*.28+vnoise(x/8+5,y/8)*.1,b=((x&1)*2+(y&1)*3)%4/4-.4,e=1-.55*r*r;let k=[20+52*n,40+58*n,38+34*n].map(q=>q*e+b*4);const rim=(1-r)*(h-1);if(rim<5)k=rim<1.2?[42,28,24]:rim<3?(x-h<0&&y-h<0?[214,184,120]:[150,112,66]):[74,52,40];d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];d[i+3]=255}
 X.putImageData(D,0,0);return c}
// the one it came from; one that keeps its secret is skipped, to the next on the way up
const from=s=>{let p=SP(s.parent),k=0;while(p&&p.nk&&k++<60)p=SP(p.parent);return p&&p!==s?p.id:0};
// a kind and all that came of it
function branch(id){const L=G.species.filter(s=>!s.nk),o=new Set([id]);for(let n=-1;n!==o.size;){n=o.size;for(const s of L)if(o.has(from(s)))o.add(s.id)}return o}
function open(host,o){const N=G.species.filter(s=>!s.nk&&(!o.only||o.only.has(s.id))).map(s=>({i:s.id,s,h:s.look.hue||0,b:s.look.bloom===undefined?s.look.hue||0:s.look.bloom,small:o.fam(s)?1:0,K:0})),by=new Map(N.map(q=>[q.i,q]));
 for(const q of N){const p=by.get(from(q.s));q.P=p===q||!p?null:p}
 // no rings of parents, whatever an old game may hold
 for(const q of N){let a=q,k=0;while(a.P&&k++<400)a=a.P;if(k>399)q.P=null;if(q.P)q.P.K++}for(const q of N)q.R=(q.small?5:8+Math.min(6,q.K*.8))*1.25+(q.P?0:5);
 const cv=el('canvas','lens');host.append(cv);const me=++live,x=cv.getContext('2d'),far=settle(N);let W=0,bg=null,z0=1,zoom=1,px=0,py=0,hov=null,on=N.find(q=>q.i===o.first)||N[0],drag=null,moved=0,mx=-1,my=-1,was=0;
 const size=()=>{const r=Math.min(host.clientWidth||400,o.high&&o.high()||host.clientHeight||400),w=Math.max(90,Math.floor(r/PX));if(w===W)return;W=w;cv.width=cv.height=W;cv.style.width=cv.style.height=W*PX+'px';bg=glass(W);z0=(W/2-7)/far;x.imageSmoothingEnabled=false};
 // asked for one of them: it comes to the middle, closer
 if(o.near&&N.length>4){zoom=2.2;const L=far*(1-1/zoom);px=clamp(-on.x,-L,L);py=clamp(-on.y,-L,L)}
 const line=q=>{const s=new Set;let a=q;while(a&&!s.has(a)){s.add(a);a=a.P}for(const b of N)if(b.P===q)s.add(b);return s};
 function draw(t){const z=z0*zoom,h=W/2,K=line(hov||on),some=!!hov;x.globalAlpha=1;x.clearRect(0,0,W,W);x.drawImage(bg,0,0);x.save();x.beginPath();x.arc(h,h,h-6,0,TAU);x.clip();for(const q of N){q.X=h+(q.x+px+Math.sin(t*.5+q.i)*1.8)*z;q.Y=h+(q.y+py+Math.cos(t*.43+q.i*1.7)*1.8)*z}
  x.globalCompositeOperation='lighter';x.lineWidth=1;for(const q of N){const P=q.P;if(!P)continue;const lit=K.has(q)&&K.has(P),dx=q.X-P.X,dy=q.Y-P.Y,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,w=q.small?.9:2,a=P.R*.8*z/d,b=1-q.R*.8*z/d;if(b<=a)continue;x.globalAlpha=lit?(some?1:.8):some?.12:q.small?.32:.5;x.strokeStyle=lit?'#fff0c0':'hsl('+((q.h+P.h)/2|0)+' 45% 64%)';x.beginPath();for(const s of[-1,1]){x.moveTo(P.X+dx*a+nx*s*w*1.7,P.Y+dy*a+ny*s*w*1.7);x.quadraticCurveTo(P.X+dx*.5,P.Y+dy*.5,P.X+dx*b+nx*s*w*1.3,P.Y+dy*b+ny*s*w*1.3)}x.stroke();
   if(lit){const v=t*.45%1;x.fillStyle='#fff6d8';x.fillRect(P.X+dx*(a+(b-a)*v)|0,P.Y+dy*(a+(b-a)*v)|0,2,2)}}
  x.globalCompositeOperation='source-over';for(const q of N){const k=q===hov?1.25:q===on?1.12:1,s=pic(q.i,q.h,q.b,q.R*Math.min(2.4,Math.max(.5,z)),q.small),w=Math.max(5,Math.round(s.width*k));if(q.X<-w||q.X>W+w||q.Y<-w||q.Y>W+w)continue;x.globalAlpha=some&&!K.has(q)?.3:q.s.count?1:.5;x.drawImage(s,Math.round(q.X-w/2),Math.round(q.Y-w/2),w,w);if(q===on){x.globalAlpha=.9;x.strokeStyle='#ffe9b0';x.beginPath();x.arc(q.X,q.Y,w*.46,0,TAU);x.stroke()}}x.restore()}
 const at=e=>{const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*W;my=(e.clientY-r.top)/r.height*W},find=()=>{let b=null,bd=1e9;for(const q of N){const d=Math.hypot(q.X-mx,q.Y-my)-q.R*z0*zoom;if(d<4&&d<bd){bd=d;b=q}}return b};
 cv.onmousemove=e=>{at(e);if(drag){const d=[e.clientX-drag[0],e.clientY-drag[1]];if(Math.hypot(...d)>5)moved=1;if(moved&&zoom>1.02){const k=cv.getBoundingClientRect().width/W*z0*zoom,L=far*(1-1/zoom);px=clamp(drag[2]+d[0]/k,-L,L);py=clamp(drag[3]+d[1]/k,-L,L)}}else{const h=find();if(h!==hov){hov=h;cv.title=h?h.s.name:'';cv.style.cursor=h?'pointer':''}}};
 cv.onmousedown=e=>{at(e);moved=0;drag=[e.clientX,e.clientY,px,py];e.preventDefault()};cv.onmouseup=e=>{at(e);if(drag&&!moved){const q=find();if(q){const again=on===q;on=q;o.show(q.s,again);Juice.sound('ui',(q.s.rar||0)+2)}}drag=null};cv.onmouseleave=()=>{hov=null;drag=null};
 // a finger has no hovering: touch picks
 cv.onwheel=e=>{e.preventDefault();e.stopPropagation();at(e);const a=z0*zoom,ox=(mx-W/2)/a-px,oy=(my-W/2)/a-py;zoom=clamp(zoom*(e.deltaY<0?1.15:.87),1,4);const b=z0*zoom,L=far*(1-1/zoom);px=clamp((mx-W/2)/b-ox,-L,L);py=clamp((my-W/2)/b-oy,-L,L)};
 const run=()=>{if(me!==live||!cv.isConnected)return;requestAnimationFrame(run);const t=performance.now();if(t-was<30)return;was=t;size();draw(t/1000)};size();draw(performance.now()/1000);requestAnimationFrame(run);
 return{cv,N,draw,pick:q=>{hov=q},get on(){return on}}}
return{open,pic,from,branch}})();
