'use strict';
// The land is the skin of a great roller that lies across the screen. Every place keeps its true square position (x,y);
// only the drawing bends it: distance ahead becomes an angle round the roller.
(()=>{
const $=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const PRE={gentle:[16,36,32],story:[68,60,58],planet:[100,100,80]};
let val=PRE.story.slice(),shown=val.slice();try{const v=JSON.parse(localStorage.getItem('roll.view'));if(v&&v.length===3&&v.every(isFinite))val=v,shown=v.slice()}catch(e){}
const V={R:20,ph:.6,D:18,dh:9};
function view(){ // sliders to the shape of the roller
 V.b=.036*Math.pow(shown[0]/100,3); V.R=64*Math.pow(7.5/64,shown[0]/100);V.ph=(16+shown[1]*.38)*Math.PI/180;V.D=30*Math.pow(8.5/30,shown[2]/100);V.c=Math.cos(V.ph);V.s=Math.sin(V.ph);
 let b=-1e9,a0=0;for(let i=0;i<400;i++){const a=i/400*1.5,s=up(a*V.R);if(s>b){b=s;a0=a}}for(let k=.002,n=0;n<24;n++){if(up((a0+k)*V.R)>up(a0*V.R))a0+=k;else if(up((a0-k)*V.R)>up(a0*V.R))a0-=k;else k*=.5}V.dh=a0*V.R;V.hs=up(V.dh);V.dm=V.R*1.5;for(let d=V.dh;d<V.R*1.5;d+=.25)if(up(d)+10.*V.D/depth(d)<V.hs){V.dm=d;break}V.dm=Math.min(V.dm,34)}
// a place d tiles ahead: how high on the screen, in tiles, and how large
const depth=d=>{const a=d/V.R;return V.D+V.R*Math.sin(a)*V.c-V.R*(Math.cos(a)-1)*V.s},up=d=>{const a=d/V.R;return V.D*(V.R*(Math.cos(a)-1)*V.c+V.R*Math.sin(a)*V.s)/depth(d)};
const W=World,H1='#version 300 es\nprecision highp float;precision highp int;\n';
const COM=`uniform vec4 uV;uniform vec4 uS;uniform vec4 uP;uniform float uD,uB;uniform vec3 mistC;
// uV: R, cos, sin, distance of the eye. uS: screen w,h, foot x,y (px from below). uP: player x,y, tile px, time
vec4 place(vec3 q){float dp=uV.w+q.z*uV.y-q.y*uV.z,u=q.y*uV.y+q.z*uV.z;vec2 k=2.*uP.z*uV.w/uS.xy,f=uS.zw/uS.xy*2.-1.;return vec4(f.x*dp+k.x*q.x,f.y*dp+k.y*u,0.,dp);}
// the roller is a little thicker in the middle, like a barrel: things sink toward the sides
float side(float x,float dp){float s=x*uV.w/dp;return -uB*s*s*2.*uP.z/uS.y*dp;}
vec3 land(vec2 p){float a=(uP.y-p.y)/uV.x;return vec3(p.x-uP.x,uV.x*(cos(a)-1.),uV.x*sin(a));}
float mist(float d){float k=d/uD;return .92*smoothstep(.25,1.5,k)*(.45+.55*smoothstep(.4,1.6,k));}
`;
const GV=H1+`void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const SKY=H1+COM+`uniform sampler2D tS,tH,tD;uniform float hz;out vec4 o;void main(){vec2 p=gl_FragCoord.xy;float asp=uS.x/uS.y;vec2 u=p/uS.xy;float bx=(p.x-uS.z)/uP.z,y=(p.y-hz+uB*bx*bx*uP.z)/uS.y; // over the horizon
 float sk=clamp(1.-(p.y-hz)/(uS.y-hz),0.,1.);float tl=max(1.,uS.y-hz);vec2 su=vec2((p.x-uS.x*.5)/tl*.36*mix(.8,1.,step(1.,asp))+(asp>1.?.42:.33),.1+sk*.72*mix(.8,1.,step(1.,asp)));vec3 c=texture(tS,su).rgb;
 float wd=mix(1.7,1.,step(1.,asp));float sc=uS.y*wd*.62;
 vec2 h1=vec2((p.x-uS.x*.5)/sc*.5+uP.x*.0035,(p.y-hz)/sc+.012+uP.y*.0006),h2=vec2((p.x-uS.x*.5)/sc*.5+uP.x*.0085+.3,(p.y-hz)/sc-.012+uP.y*.0011);
 h1.y*=1.12;h2.y*=1.12;if(h1.y<.4){vec4 a=texture(tH,vec2(h1.x,.47-min(.46,max(0.,h1.y))));float f=.45+.45*(1.-smoothstep(.0,.2,h1.y));c=mix(c*(1.-a.a)+a.rgb*vec3(1.,.86,.64),c,f);}
 if(h2.y<.4){vec4 a=texture(tH,vec2(h2.x,.97-min(.46,max(0.,h2.y))));float f=.3+.6*(1.-smoothstep(.0,.13,h2.y));c=mix(c*(1.-a.a)+a.rgb*vec3(1.,.86,.64),c,f);}
 float w=texture(tD,vec2(p.x/uS.y*.5+uP.w*.004,y*.9)).g-.5;c=mix(c,mistC,clamp(.97*exp(-max(0.,y+w*.09)*11.),0.,1.));
 c*=.94+.12*texture(tD,p/uS.y*1.4).r;o=vec4(c,1);}`;
const GF=H1+COM+`uniform sampler2D tG,tD,tL,tK;uniform float q9;out vec4 o;void main(){float R=uV.x,c=uV.y,s=uV.z,D=uV.w;vec2 S=(gl_FragCoord.xy-uS.zw)/uP.z;S.y+=uB*S.x*S.x;
 vec2 C=vec2(s*D+R,-c*D),r=vec2(-s*D+c*S.y,c*D+s*S.y);float A=dot(r,r),B=dot(C,r),Q=B*B-A*(dot(C,C)-R*R);float e=Q/max(1e-6,fwidth(Q));if(e<-1.)discard;
 float t=(-B-sqrt(max(0.,Q)))/A;vec2 P=C+r*t;float d=atan(P.y,P.x)*R;vec2 L=vec2(uP.x+t*S.x,uP.y-d);
vec4 w2=texture(tD,L/23.7+.3);vec2 wb=vec2(texture(tD,L/6.3).g,texture(tD,L.yx/6.7+.4).g)-.5;vec3 g=texture(tG,(L+wb*.14*(1.-smoothstep(4.,9.,abs(d))))/60.).rgb;
 float cl=smoothstep(1.16,1.3,g.r/max(.01,g.g)),wa=smoothstep(.72,.86,g.b/max(.01,g.r))*step(12.,L.y);
 vec2 q1=L*vec2(1.,-.62)/7.3,q2=vec2(-L.x,-L.y*.62)/11.9+.37;vec3 gr=mix(texture(tL,q1).rgb,texture(tL,q2).rgb,smoothstep(.4,.6,w2.g+wb.x*.4))/vec3(.635,.552,.328),ky=texture(tK,q1*.9).rgb/vec3(.816,.612,.414);
 g*=mix(vec3(1),mix(mix(vec3(1),gr,.95),mix(vec3(1),ky,.9),cl),1.-wa);g*=.88+.24*w2.g;
 if(wa>.01){float T=floor(uP.w*7.)/7.;float n=texture(tD,vec2(L.x/9.+T*.012,L.y/3.4)).g+texture(tD,vec2(L.x/6.-T*.016,L.y/2.6+T*.01)).g;g=mix(g,vec3(.98,.92,.72),wa*.7*smoothstep(1.17,1.23,n));g=mix(g,g*.8,wa*.5*smoothstep(.86,.76,n));}
 float nl=dot(normalize(vec2(P.x,P.y)),normalize(vec2(.86,.52)));g*=mix(.6,1.1,smoothstep(.3,1.,nl)); // light lies on the round of it
 g*=mix(vec3(1),vec3(.5,.4,.32),smoothstep(-.6,-4.6,d));
 g*=1.-.3*(1.-smoothstep(1.,3.2+uS.y*.002,e));g=mix(g,mistC,mist(d)*.92);g*=.95+.1*texture(tD,gl_FragCoord.xy/uS.y*1.4).r;float a=clamp(e*.5+.5,0.,1.);o=vec4(g*a,a);}`;
// the upright cards
const CV=H1+COM+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;
// a0 land x,y, width,height in tiles (width<0 turned round). a1 uv. a2 foot in the picture (0..1), bend, cover. a3 sheet, lean, light, glow
out vec2 u;out vec4 f;flat out int sh;out float hh;void main(){vec2 q=vec2[4](vec2(0,0),vec2(1,0),vec2(0,1),vec2(1,1))[gl_VertexID];vec3 P=land(a0.xy);float d=uP.y-a0.y,a=d/uV.x;
 vec2 n=normalize(mix(vec2(uV.y,uV.z),vec2(cos(a),sin(a)),a3.y));float h=(a2.y-q.y)*a0.w,x=(q.x-a2.x)*a0.z;if(h<0.)n=vec2(uV.y,uV.z);float k=clamp(h/abs(a0.w),0.,1.);x+=a2.z*k*k*a0.w;h-=abs(a2.z)*k*k*a0.w*.35;vec3 P0=P;P.x+=x;P.yz+=n*h;gl_Position=place(P);float d0=place(P0).w;gl_Position.y+=side(P0.x,d0)/d0*gl_Position.w;
 u=a1.xy+q*a1.zw;hh=k;sh=int(a3.x);f=vec4(mist(d),a2.w,a3.z,a3.w);}`;
const CF=H1+COM+`in vec2 u;in vec4 f;flat in int sh;in float hh;uniform sampler2D t0,t1,t2,tD;uniform vec4 eye;out vec4 o;void main(){vec4 c=sh==0?texture(t0,u):sh==1?texture(t1,u):texture(t2,u);if(c.a<.004)discard;
 vec2 p=gl_FragCoord.xy;float pr=texture(tD,p/uS.y*1.4).r;
 if(f.y<0.)c*=1.+f.y;if(f.y>.001){vec2 e=(p-eye.xy)/eye.zw/max(1.,f.y);float r=length(e)+(texture(tD,p/uS.y*.8).g-.5)*.5;c*=1.-min(f.y,1.)*(1.-smoothstep(.72,1.3,r));} // what stands before you washes out where you are
 c.rgb*=f.z*mix(vec3(1),vec3(1.,.88,.78),1.-f.z);c.rgb=mix(c.rgb,mistC*c.a,f.x);c.rgb+=c.a*f.w;c.rgb*=.95+.1*pr;o=c;}`;
// shadows and marks: they are laid on the ground in small steps, so they bend with it
const DV=H1+COM+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;out vec2 u,q0;out vec2 f;flat out int sh;void main(){int s=gl_VertexID/6;vec2 q=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1))[gl_VertexID%6];q.y=(q.y+float(s))/10.;vec2 L;
 if(a3.x>4.){L=a0.xy+(q-.5)*a0.zw;}else{float h=(a2.y-q.y)*a0.w;L=a0.xy+vec2((q.x-a2.x)*a0.z+a2.z*max(0.,h)/a0.w*max(0.,h),0.)+vec2(.5,.42)*h;}
 vec3 P=land(L);gl_Position=place(P);gl_Position.y+=side(P.x,gl_Position.w);u=a1.xy+q*a1.zw;q0=q*2.-1.;sh=int(a3.x);float d=uP.y-L.y;f=vec2((1.-smoothstep(.45,.98,d/uD))*a3.z,a3.w);}`;
const DF=H1+COM+`in vec2 u,q0;in vec2 f;flat in int sh;uniform sampler2D t0,t1,t2,tD;out vec4 o;void main(){vec2 p=gl_FragCoord.xy;if(sh==7){float r=length(q0)+(texture(tD,p/uS.y*1.3).g-.5)*.4,a=(1.-smoothstep(.72,.84,r))*f.x*.4;if(a<.02)discard;o=vec4(vec3(.17,.09,.07)*a,a);return;}
 if(sh>4){float r=length(q0)+(texture(tD,p/uS.y*1.1).g-.5)*.25;float a=sh==5?(1.-smoothstep(.7,.92,r))*.5:smoothstep(.72,.78,r)*(1.-smoothstep(.88,.94,r))*.85;vec3 k=sh==5?vec3(.2,.12,.09):vec3(.98,.9,.6);a*=f.x;o=vec4(k*a,a);return;}
 float a=sh==0?texture(t0,u,1.2).a:sh==1?texture(t1,u,.8).a:texture(t2,u,.8).a;a=smoothstep(.35,.65,a);if(a<.3)discard;float n=texture(tD,p/uS.y*1.9).g;a*=f.x*(.34+.2*n);o=vec4(vec3(.17,.09,.07)*a,a);}`;
const say=t=>{const m=$('#msg');m.classList.remove('off');m.textContent=t};addEventListener('error',e=>{if(!G0.up)say('It did not start: '+(e.message||'a file is missing'))});const G0={up:0};
// a phone that ran out of picture memory gets smaller pictures the next time, and the page does not start over for ever
let LITE=/iPhone|iPad|Android/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform)?1:0,tries=0;try{tries=+sessionStorage.getItem('roll.tries')||0}catch(e){}if(tries)LITE=2;
const cv=$('#c'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,stencil:true})||cv.getContext('webgl2');if(!gl){say('This browser does not offer the 3D drawing (WebGL 2) this page needs');return}
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
const pS=prog(GV,SKY),pG=prog(GV,GF),pC=prog(CV,CF),pD=prog(DV,DF),emp=gl.createVertexArray();
const NF=16,MAX=2600;const batch=()=>{const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,MAX*NF*4,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,NF*4,i*16);gl.vertexAttribDivisor(i,1)}return{a,b,d:new Float32Array(MAX*NF),n:0}};
const far=batch(),near=batch(),sha=batch();
const UN=['tG','tD','tS','tH','t0','t1','t2','tL','tK'],tex=[];const load=(src,i,rep)=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const big=Math.max(m.width,m.height),lim=LITE===2?1024:LITE?2048:4096,k=Math.min(1,lim/big,(LITE===1&&(i===4))?.75:1);let im=m;if(k<1){im=document.createElement('canvas');im.width=Math.round(m.width*k);im.height=Math.round(m.height*k);const c=im.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(m,0,0,im.width,im.height)}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if(im!==m){im.width=im.height=1}m.done=1;m.src='';gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const r=[gl.CLAMP_TO_EDGE,gl.REPEAT,gl.MIRRORED_REPEAT][rep];gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x&&(i===0||i===7||i===8))gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);tex[i]=t;say('Unrolling the land '+Math.round(tex.filter(Boolean).length/9*100)+'%');ok()};m.onerror=()=>{if(m.done)return;no(Error('missing '+src))};m.src=src});
// ---------- the land and who lives there
const me={x:29.8,y:48.4,vx:0,vy:0,face:'back',flip:0,ph:0,go:0,act:0},goat={x:33.6,y:43.6,tx:33.6,ty:43.6,w:2,ph:0,flip:0,go:0};
const G={t:0,me,goat,val,V,plots:W.plots,fx:[]};
const TH=W.things.slice().sort((a,b)=>a.y-b.y);for(const t of TH){const s=SHEETS.s[t.k];if(!s)throw Error('no picture '+t.k);const[f,x,y,w,h,ax,ay,p]=s,N=SHEETS.n[f];Object.assign(t,{q:[f,x/N[1],y/N[2],w/N[1],h/N[2],ax/w,ay/h],w:w/p*t.s,h:h/p*t.s,z:Math.sin(t.x*7+t.y*3)*9,big:h/p*t.s>2.4})}
const pic=k=>{const s=SHEETS.s[k];if(s.q)return s;const[f,x,y,w,h,ax,ay,p]=s,N=SHEETS.n[f];s.q=[f,x/N[1],y/N[2],w/N[1],h/N[2],ax/w,ay/h];s.W=w/p;s.H=h/p;return s};
const solid=TH.filter(t=>t.c>0);
const push=(x,y,r)=>{for(const t of solid){const dx=x-t.x,dy=(y-t.y)*1.25,m=t.c*.85+r,d=dx*dx+dy*dy;if(d<m*m&&d>1e-6){const l=Math.sqrt(d);x=t.x+dx/l*m;y=t.y+dy/l*m/1.25}}
 const p=W.pond,a=p.a+r+.05,b=p.b+r*.8,ex=(x-p.x)/a,ey=(y-p.y)/b,e=Math.hypot(ex,ey);if(e<1&&e>0){x=p.x+ex/e*a;y=p.y+ey/e*b}
 const s=W.ship,sx=(x-s.x)/(2+r),sy=(y-s.y+.45)/(.75+r*.7),q=Math.hypot(sx,sy);if(q<1&&q>0){x=s.x+sx/q*(2+r);y=s.y-.45+sy/q*(.75+r*.7)}
 const g=W.gate,wy=W.wallY+.75+r;if(y<wy){if(x>g[0]&&x<g[1]){if(y<W.wallY+.4)x=clamp(x,g[0]+r+.25,g[1]-r-.25);y=Math.max(y,3)}else if(y>W.wallY-.5)y=wy;else x=clamp(x,g[0]+r+.25,g[1]-r-.25)}
 return[clamp(x,3,57),clamp(y,3,57)]};
// ---------- hands
const keys={},stick={id:null,x:0,y:0,ox:0,oy:0};let was={},hit=false;
const KM={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(/^arrow| /.test(k)||k===' ')e.preventDefault();keys[KM[k]||k]=1;if(!e.repeat&&(k==='e'||k===' '||k==='f'||k==='enter'))hit=true;if(k==='escape')pan()});addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[KM[k]||k]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;letgo()});
const st=$('#st'),nub=$('#st i'),letgo=()=>{stick.id=null;stick.x=stick.y=0;st.style.display='none'};
cv.addEventListener('pointerdown',e=>{if($('#pan').classList.contains('on')){pan();return}if(stick.id!==null)return;if(e.pointerType==='touch'&&e.clientX>innerWidth*.62)return;stick.id=e.pointerId;stick.ox=e.clientX;stick.oy=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}st.style.cssText='display:block;left:'+e.clientX+'px;top:'+e.clientY+'px';nub.style.transform=''});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;let x=e.clientX-stick.ox,y=e.clientY-stick.oy;const l=Math.hypot(x,y),m=50;if(l>m){x*=m/l;y*=m/l}nub.style.transform='translate('+x+'px,'+y+'px)';const k=Math.min(1,Math.max(0,l-7)/34);stick.x=l?x/Math.hypot(x,y)*k:0;stick.y=l?y/Math.hypot(x,y)*k:0});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===stick.id)letgo()});
for(const n of['gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest('#pan'))e.preventDefault()},{passive:false});
const ab=$('#act');ab.addEventListener('pointerdown',e=>{e.preventDefault();hit=true;ab.classList.add('down')});for(const n of['pointerup','pointercancel','pointerleave'])ab.addEventListener(n,()=>ab.classList.remove('down'));
const pan=()=>$('#pan').classList.toggle('on');$('#set').addEventListener('click',pan);
const rs=[0,1,2].map(i=>$('#r'+i)),show=()=>{rs.forEach((r,i)=>r.value=val[i]);document.querySelectorAll('#pr button').forEach(b=>b.classList.toggle('on',PRE[b.dataset.p].every((v,i)=>Math.abs(v-val[i])<1)));try{localStorage.setItem('roll.view',JSON.stringify(val))}catch(e){}};rs.forEach((r,i)=>r.addEventListener('input',()=>{val[i]=+r.value;show()}));document.querySelectorAll('#pr button').forEach(b=>b.addEventListener('click',()=>{G.preset(b.dataset.p)}));G.preset=(n,now)=>{PRE[n].forEach((v,i)=>{val[i]=v;if(now)shown[i]=v});show()};show();
// same places as in the game: left stick or cross walks, A uses, X acts, Menu opens the page
const pad=()=>{const P=[...(navigator.getGamepads?navigator.getGamepads():[])].find(p=>p&&p.connected);if(!P)return[0,0];const b=i=>!!(P.buttons[i]&&(P.buttons[i].pressed||P.buttons[i].value>.5));let x=P.axes[0]||0,y=P.axes[1]||0;const n=Math.hypot(x,y),z=.22;if(n<z)x=y=0;else{const k=Math.min(1,(n-z)/(1-z))/n;x*=k;y*=k}if(b(14))x=-1;if(b(15))x=1;if(b(12))y=-1;if(b(13))y=1;for(const i of[0,2])if(b(i)&&!was[i])hit=true;if(b(9)&&!was[9])pan();for(const i of[0,2,9])was[i]=b(i);return[x,y]};
// ---------- one step of time
const plotNear=()=>{let b=null,bd=1.55;const fx=me.face==='side'?(me.flip?-1:1):0,fy=me.face==='back'?-1:me.face==='front'?1:0;for(const p of W.plots){const d=Math.hypot(p.x-me.x-fx*.6,p.y-me.y-fy*.6);if(d<bd){bd=d;b=p}}return b};
const SP=2.6,CY=.98;
function step(dt){G.t+=dt;let[x,y]=pad();x+=(keys.d||0)-(keys.a||0)+stick.x;y+=(keys.s||0)-(keys.w||0)+stick.y;if(G.auto){x=G.auto[0];y=G.auto[1]}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}if(me.act>0){me.act-=dt;x=y=0}
 const e=1-Math.exp(-dt*14);me.vx+=(x*SP-me.vx)*e;me.vy+=(y*SP-me.vy)*e;const ox=me.x,oy=me.y;[me.x,me.y]=push(me.x+me.vx*dt,me.y+me.vy*dt,.3);const go=Math.hypot(me.x-ox,me.y-oy);
 if(l>.12&&me.act<=0){const ax=Math.abs(x),ay=Math.abs(y);if(ax>ay*(me.face==='side'?.8:1.25)){me.face='side';me.flip=x<0?1:0}else me.face=y<0?'back':'front'}
 if(go>dt*.25){me.ph=(me.ph+go/CY)%1;me.go=.12}else{me.go-=dt;if(me.go<=0)me.ph=0}
 // the goat goes about its day
 const g=goat;g.w-=dt;if(g.w<0){const a=Math.random()*6.28,r=1+Math.random()*2.6;g.tx=clamp(g.x+Math.cos(a)*r,30.6,36.4);g.ty=clamp(g.y+Math.sin(a)*r*.8,40.2,50);g.w=2.5+Math.random()*5}const gx=g.tx-g.x,gy=g.ty-g.y,gl2=Math.hypot(gx,gy);if(gl2>.08){const v=Math.min(gl2,.75*dt),a=g.x,b=g.y;[g.x,g.y]=push(g.x+gx/gl2*v,g.y+gy/gl2*v,.35);const m=Math.hypot(g.x-a,g.y-b);if(m<v*.3)g.tx=g.x,g.ty=g.y;g.ph=(g.ph+m/.62)%1;g.go=1;if(Math.abs(gx)>.15)g.flip=gx>0?1:0}else g.go=0;
 {const dx=me.x-g.x,dy=me.y-g.y,d=Math.hypot(dx,dy);if(d<.85&&d>0){g.x-=dx/d*(.85-d);g.y-=dy/d*(.85-d)}}
 // the field
 const p=G.near=plotNear(),can=p&&(p.s<0?'sprout':p.s>=2?'star':!p.w?'can':null);if(can!==G.can||!!p!==G.has){G.can=can;G.has=!!p;if(can)$('#ai').src='i_'+can+'.webp';ab.classList.toggle('on',!!can)}
 if(hit){hit=false;if(can&&me.act<=0){me.act=.62;me.vx=me.vy=0;const dx=p.x-me.x;if(can==='can'){me.face='side';me.flip=dx<0?1:0;for(let i=0;i<14;i++)G.fx.push({k:'drop',x:p.x+(Math.random()-.5)*.5,y:p.y+.05,z:1+Math.random()*.4,v:0,t:-.12-i*.03,l:.75});p.w=1;p.at=G.t+.5;me.hold=0;me.can=1}else if(can==='sprout'){me.face=p.y<me.y-.3?'back':p.y>me.y+.35?'front':'side';me.flip=dx<0?1:0;me.face='side';me.hold=1;me.can=0;p.s=0;p.g=0;p.w=0;p.b=G.t}else{me.hold=me.can=0;for(let i=0;i<10;i++)G.fx.push({k:'spark',x:p.x+(Math.random()-.5)*.6,y:p.y+.02,z:.5+Math.random(),v:1.6+Math.random()*1.5,t:0,l:.9});p.s=-1;p.w=0}}}
 for(const q of W.plots)if(q.s>=0&&q.s<2&&q.w&&G.t>q.at){q.g+=dt;if(q.g>3.2){q.g=0;q.s++;q.b=G.t;if(q.s===2){q.w=0;for(let i=0;i<8;i++)G.fx.push({k:'spark',x:q.x+(Math.random()-.5)*.5,y:q.y+.02,z:.8+Math.random()*.6,v:1+Math.random(),t:0,l:.8})}}}
 for(const f of G.fx){f.t+=dt;if(f.t>0){f.v-=dt*(f.k==='drop'?7:4);f.z+=f.v*dt;if(f.z<0)f.t=f.l}}G.fx=G.fx.filter(f=>f.t<f.l);
 let ch=false;for(let i=0;i<3;i++){const d=val[i]-shown[i];if(d){shown[i]=Math.abs(d)<.05?val[i]:shown[i]+d*(1-Math.exp(-dt*7));ch=true}}if(ch)view()}
// ---------- drawing
let q=1,dirty=true,w=0,h=0,tile=60;const size=()=>{const dpr=Math.min(window.devicePixelRatio||1,G.cap||(LITE===2?1.25:LITE?1.75:2.25))*q,W2=Math.round(innerWidth*dpr),H2=Math.round(innerHeight*dpr);if(cv.width!==W2||cv.height!==H2){cv.width=W2;cv.height=H2}w=W2;h=H2;tile=Math.min(innerHeight*.147,innerWidth*.2)*dpr};addEventListener('resize',()=>dirty=true);
const put=(b,x,y,wd,ht,q,bend,cover,lean,light,glow,flip)=>{if(b.n>=MAX)return;const d=b.d,i=b.n++*NF;d[i]=x;d[i+1]=y;d[i+2]=flip?-wd:wd;d[i+3]=ht;d[i+4]=q[1];d[i+5]=q[2];d[i+6]=q[3];d[i+7]=q[4];d[i+8]=q[5];d[i+9]=q[6];d[i+10]=bend;d[i+11]=cover;d[i+12]=q[0];d[i+13]=lean;d[i+14]=light;d[i+15]=glow};
const mark=(k,x,y,a,b,al)=>{put(sha,x,y,a,b,[k,0,0,1,1,0,0],0,0,0,al,0)};
const LEAN=.45;
function thing(x,y,wd,ht,q,bend,flip,soft,big,noS){const d=me.y-y,B=d>V.dh?far:near;let cover=-ss(.8,.99,d/V.dm),light=1;if(d<0){const n=ss(0,.16,-d);cover=big&&d<-.16?1+2*ss(.16,1.9,-d):n;light=lerp(1,.45,ss(.6,4.6,-d));const dx=x-me.x;if(soft&&d>-2.6&&Math.abs(dx)<1.5)bend+=clamp(dx/.3,-1,1)*.75*(1-ss(.35,1.5,Math.abs(dx)))*ss(0,.8,-d)*(1-ss(1.4,2.6,-d))}
 put(B,x,y,wd,ht,q,bend,cover,LEAN,light,0,flip);if(soft&&d<V.dh){if(wd>.45)mark(7,x+wd*.08,y+.03,wd*.85,wd*.32,1)}else if(!noS&&d<V.dh)put(sha,x,y,wd,ht,q,bend,0,0,1,0,flip)}
function draw(){if(dirty){size();dirty=false}far.n=near.n=sha.n=0;const wt=Math.floor(G.t*8)/8,dmin=-Math.min(9,V.D*.8),dmax=V.dm;
 // marks lie under the shadows
 if(G.near&&G.can)mark(6,G.near.x,G.near.y+.05,1.35,1.1,1);for(const p of W.plots)if(p.w)mark(5,p.x,p.y+.05,1.5,1.15,1);const marks=sha.n;
 const mv=[];const F=me.act>0&&me.hold?'A':me.go>0?Math.floor(me.ph*4):'S',mp=pic(me.face+F);mv.push({y:me.y,me:1});const gp=pic('goat'+(goat.go?Math.floor(goat.ph*4):'S'));mv.push({y:goat.y,f(){thing(goat.x,goat.y,gp.W,gp.H,gp.q,0,goat.flip,0)}});
 for(const p of W.plots)if(p.s>=0){const s=pic(p.s===2?'lamp':'grow'+p.s),a=G.t-(p.b||0),k=a<.6?1+Math.exp(-a*7)*Math.sin(a*16-1.2)*.55:1,gr=p.s<2?1+p.g*.05:1;mv.push({y:p.y,f(){thing(p.x,p.y+.12,s.W*gr/Math.sqrt(k),s.H*gr*k,s.q,Math.sin(wt*1.6+p.x*3)*.03,0,1)}})}
 for(const f of G.fx)if(f.t>0){const s=pic(f.k);mv.push({y:f.y,f(){const q=s.q.slice();q[6]+=f.z/s.H;put(near,f.x,f.y,s.W,s.H,q,0,0,0,1,f.k==='spark'?.1:0,0)}})}
 if(me.act>0&&me.can){const c=pic('can'),q=c.q.slice(),sd=me.flip?-1:1;q[6]+=.62/c.H;mv.push({y:me.y+.001,f(){put(near,me.x+sd*.62,me.y+.001,c.W,c.H,q,0,0,0,1,0,sd<0?0:1)}})}mv.sort((a,b)=>a.y-b.y);let mi=0;const more=y=>{while(mi<mv.length&&mv[mi].y<=y){const m=mv[mi++];if(m.me){if(!G.hide)put(near,me.x,me.y,mp.W,mp.H,mp.q,0,0,0,1,0,!me.flip&&me.face==='side');put(sha,me.x,me.y,mp.W,mp.H,mp.q,0,0,0,1,0,!me.flip&&me.face==='side')}else m.f()}};
 let a=0,b=TH.length;const y0=me.y-dmax;while(a<b){const m=a+b>>1;if(TH[m].y<y0)a=m+1;else b=m}const hw=w/2/tile;
 for(let i=a;i<TH.length;i++){const t=TH[i],d=me.y-t.y;if(d<dmin)break;const dp=depth(d)/V.D;if(Math.abs(t.x-me.x)-t.w>hw*dp+2.6)continue;if(dp<.12)continue;more(t.y);if(t.dark){if(d>-2)continue;const n=ss(2,3.4,-d)*ss(1.8,3.4,Math.abs(t.x-me.x));if(n<.01)continue;put(near,t.x,t.y,t.w,t.h,t.q,Math.sin(wt*1.3+t.z)*.02,n<1?-(1-n):0,LEAN,.9,0,t.f);continue}const wd=t.big?Math.sin(wt*.9+t.z)*.006:t.soft?Math.sin(wt*1.7+t.x*.5+t.z*.2)*.045:0;thing(t.x,t.y,t.w,t.h,t.q,wd,t.f,t.soft,t.big,t.h<.3||t.k==='ship')}more(1e9);
 G.count=far.n+near.n+sha.n;
 const fx=w/2,mid=mp.H*0+.95,fy=h/2-mid*tile,hz=fy+V.hs*tile;G.foot=[fx,h-fy];G.tile=tile;G.hz=h-hz;
 const use=p=>{gl.useProgram(p.p);const u=p.u;u.uV&&gl.uniform4f(u.uV,V.R,V.c,V.s,V.D);u.uS&&gl.uniform4f(u.uS,w,h,fx,fy);u.uP&&gl.uniform4f(u.uP,me.x,me.y,tile,G.t%600);u.uD&&gl.uniform1f(u.uD,V.dh);u.uB&&gl.uniform1f(u.uB,V.b);u.mistC&&gl.uniform3f(u.mistC,.90,.775,.535);u.hz&&gl.uniform1f(u.hz,hz);u.eye&&gl.uniform4f(u.eye,w/2,h/2,tile*1.15,tile*1.4);for(let i=0;i<9;i++)if(u[UN[i]])gl.uniform1i(u[UN[i]],i)};
 const send=b=>{gl.bindVertexArray(b.a);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,b.d,0,b.n*NF)};
 gl.viewport(0,0,w,h);gl.disable(gl.STENCIL_TEST);gl.stencilMask(255);gl.clear(gl.STENCIL_BUFFER_BIT);gl.disable(gl.BLEND);gl.bindVertexArray(emp);use(pS);const low=Math.max(0,Math.floor(hz-V.b*hw*hw*tile-3));gl.enable(gl.SCISSOR_TEST);gl.scissor(0,low,w,h-low);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);if(far.n){send(far);use(pC);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,far.n)}
 gl.bindVertexArray(emp);use(pG);{gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,Math.max(1,Math.min(h,Math.ceil(hz+2))));gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST)}
 // each spot of ground is shaded once, however many shadows fall on it
 send(sha);use(pD);if(marks)gl.drawArraysInstanced(gl.TRIANGLES,0,60,marks);
 if(sha.n>marks){for(let i=0;i<4;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,NF*4,i*16+marks*NF*4);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.drawArraysInstanced(gl.TRIANGLES,0,60,sha.n-marks);gl.disable(gl.STENCIL_TEST);for(let i=0;i<4;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,NF*4,i*16)}
 send(near);use(pC);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,near.n);gl.bindVertexArray(null)}
// ---------- the clock. If a phone cannot keep up, the picture gets a little coarser, never slower. If that does not help (a phone that saves power shows 30 pictures) it goes back to fine
let last=0,slow=0,n=0,was0=0,drops=0;const loop=t=>{requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(G.manual||document.hidden)return;const dt=clamp(raw,0,.05);n++;if(n>40&&raw<.2){slow+=(raw-slow)*.04;if(n%70===0&&slow>.0195&&drops<4){if(drops===2&&slow>was0*.93){q=1;drops=9}else{if(!drops)was0=slow;q*=.86;drops++}dirty=true}}step(dt);draw()};
G.step=step;G.draw=draw;G.depth=depth;G.up=up;G.view=view;G.gl=gl;G.quality=()=>q;G.dirty=()=>dirty=true;G.hit=()=>hit=true;window.Roll=G;view();
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(tries>2){say('The phone ran out of picture memory. Close other tabs and open this page again.');return}try{sessionStorage.setItem('roll.tries',tries+1)}catch(e){}setTimeout(()=>location.reload(),300)});
(async()=>{for(const[f,i,r]of[['ground.webp',0,2],['detail.webp',1,1],['sky.webp',2,0],['hills.webp',3,1],['big.webp',4,0],['small.webp',5,0],['folk.webp',6,0],['tgrass.webp',7,1],['tclay.webp',8,1]])await load(f,i,r)})().then(()=>{step(.001);draw();G.ready=true;G0.up=1;setTimeout(()=>{try{sessionStorage.removeItem('roll.tries')}catch(e){}},8000);$('#msg').classList.add('off');requestAnimationFrame(loop)}).catch(e=>{$('#msg').textContent='Something did not load. '+e.message})
})();
