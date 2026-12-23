'use strict';
// ---------- THE LOOK: a puppet stage. Cotton snow, white lamps, crisp shadows, a painted sky
const LOOK={
 mist:[.74,.84,.93],near:[.86,.89,.95],dark:[.93,.95,1],
 shadow:[.15,.22,.40],shade:[.66,.71,.80],
 hole:[.42,.285,.20],
 shallow:[.50,.72,.84],deep:[.16,.38,.58],glint:[.95,.98,1.],foam:[.96,.98,1.],
 land:[[.885,.915,.965],[.93,.95,.985],[.84,.885,.95],[.90,.92,.95],[.85,.90,.97]],
 bare:[.90,.93,.975],stub:[.90,.91,.93],clay:[[.86,.87,.90],[.74,.68,.64]],path:[[.80,.85,.93],[.74,.80,.90]],bed:[.30,.20,.14],shore:[.86,.91,.97],
 grass:[[.89,.92,.96],[.885,.89,.89],[.90,.88,.83],[.85,.90,.87],[.80,.88,.96],[.93,.95,.99]], // none, meadow, gold, clover, blue, silver
 kinds:[0,[1,1,1],[1,1,1],[1,1,1],[.62,.88,1.3],[1.2,1.24,1.4]],
 blades:[[1.02,1.01,1],[.96,.96,.97],[1.06,1.05,1.02],[.98,1,.98]],
 coat:[0,[1,1,1],[1.08,1,.82],[.94,1.03,.88],[.80,.93,1.08],[1.12,1.13,1.16]]
};
const C3=a=>'vec3('+a.map(v=>v.toFixed(4)).join(',')+')';
// The land is the skin of a great roller that lies across the screen. Every place keeps its true square position (x,y);
// only the drawing bends it: distance ahead becomes an angle round the roller.
(()=>{
const $=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const PRE={movie:[0,0,0],gentle:[16,22,34],story:[58,34,64],planet:[100,66,80]};
let val=PRE.movie.slice(),shown=val.slice();try{const v=JSON.parse(localStorage.getItem('puppet3d.view'));if(v&&v.length===3&&v.every(isFinite))val=v,shown=v.slice()}catch(e){}
const V={R:20,ph:.6,D:18,dh:9};
function view(){ // sliders to the shape of the roller
 V.b=.036*Math.pow(Math.max(0,shown[0])/100,3); V.R=64*Math.pow(7.5/64,shown[0]/100);V.ph=(16+shown[1]*.38)*Math.PI/180;V.D=30*Math.pow(8.5/30,shown[2]/100);V.c=Math.cos(V.ph);V.s=Math.sin(V.ph);
 let b=-1e9,a0=0;for(let i=0;i<400;i++){const a=i/400*1.5,s=up(a*V.R);if(s>b){b=s;a0=a}}for(let k=.002,n=0;n<24;n++){if(up((a0+k)*V.R)>up(a0*V.R))a0+=k;else if(up((a0-k)*V.R)>up(a0*V.R))a0-=k;else k*=.5}V.dh=a0*V.R;V.hs=up(V.dh);V.dm=V.R*1.5;for(let d=V.dh;d<V.R*1.5;d+=.25)if(up(d)+10.*V.D/depth(d)<V.hs){V.dm=d;break}V.dm=Math.min(V.dm,34)}
// a place d tiles ahead: how high on the screen, in tiles, and how large
const depth=d=>{const a=d/V.R;return V.D+V.R*Math.sin(a)*V.c-V.R*(Math.cos(a)-1)*V.s},up=d=>{const a=d/V.R;return V.D*(V.R*(Math.cos(a)-1)*V.c+V.R*Math.sin(a)*V.s)/depth(d)};
const W=World,H1='#version 300 es\nprecision highp float;precision highp int;\n';
const COM=`uniform vec4 uV;uniform vec4 uS;uniform vec4 uP;uniform float uD,uB;uniform vec3 mistC;
// uV: R, cos, sin, distance of the eye. uS: screen w,h, foot x,y (px from below). uP: player x,y, tile px, time
vec4 place(vec3 q){float dp=uV.w+q.z*uV.y-q.y*uV.z,u=q.y*uV.y+q.z*uV.z;vec2 k=2.*uP.z*uV.w/uS.xy,f=uS.zw/uS.xy*2.-1.;return vec4(f.x*dp+k.x*q.x,f.y*dp+k.y*u,1.0179372*dp-1.6143498,dp);} // near .8, far 90 tiles
// the roller is a little thicker in the middle, like a barrel: things sink toward the sides
float side(float x,float dp){float s=x*uV.w/dp;return -uB*s*s*2.*uP.z/uS.y*dp;}
vec3 land(vec2 p){float a=(uP.y-p.y)/uV.x;return vec3(p.x-uP.x,uV.x*(cos(a)-1.),uV.x*sin(a));}
float mist(float d){float k=d/uD;return .62*smoothstep(.55,1.6,k);}
`;
const GV=H1+`void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const SKY=H1+COM+`uniform sampler2D tD;uniform float hz;out vec4 o;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float trees(float x,float n,float s){float a=0.;for(int k=0;k<2;k++){float q=x*n+float(k)*.5,i=floor(q),f=abs(fract(q)-.5),r=h1(vec2(i,s+float(k)));if(r>.35)a=max(a,(.45+.55*r)*max(0.,1.-f*(3.9+.9*sin(f*60.+r*9.))));}return a;}
void main(){vec2 p=gl_FragCoord.xy;float bx=(p.x-uS.z)/uP.z,m=min(uS.x,uS.y),y=(p.y-hz+uB*bx*bx*uP.z)/m;vec2 u=vec2((p.x-uS.x*.5)/m,y);
 float w=texture(tD,u*vec2(.55,1.5)+.2).g-.5,w2=texture(tD,u.yx*vec2(3.1,.7)).g-.5;float t=clamp(y*1.25+w*.30+w2*.12,0.,1.);
 vec3 c=mix(vec3(.36,.60,.75),vec3(.10,.37,.57),smoothstep(0.,.32,t));c=mix(c,vec3(.03,.19,.36),smoothstep(.25,.95,t));c*=1.+.10*w2;
 vec2 g=u*13.,k=floor(g);float r=h1(k);if(r>.80&&y>.14){vec2 q=vec2(h1(k+3.),h1(k+7.))*.6+.2;float d=length(g-k-q);c=mix(c,vec3(1.,.98,.92),smoothstep(.055,.03,d*(1.4-r*.5)));}
 float md=length(u-vec2(.62*min(1.2,uS.x/uS.y*.55),min(.44,(uS.y-hz)/m*.62)));c=mix(c,vec3(.97,.95,.88)*(1.+.12*w),smoothstep(.062,.058,md));
 for(int i=0;i<3;i++){float f=float(i),x=u.x*(1.-.12*f)+uP.x*(.004+.004*f)+f*3.7,hh=.135-.036*f+.040*sin(x*2.3+f)+.018*sin(x*5.1+f*2.);float tr=trees(x,8.+3.*(2.-f),f*9.)*(.050+.016*f);vec3 hc=mix(vec3(.60,.75,.87),vec3(.84,.91,.97),f*.5);
  float wn=texture(tD,u*vec2(9.,7.)+f*.3).g+texture(tD,u*vec2(23.,17.)).r-1.;c=mix(c,mix(mix(vec3(.24,.42,.52),vec3(.19,.34,.37),f*.5),vec3(.80,.88,.95),smoothstep(-.05,.22,wn+(y-hh)*2.)*.8),smoothstep(-.004,.004,hh+tr-y)*step(hh-.012,y));if(y<hh)c=hc*(1.-.16*smoothstep(hh-.012,hh-.10,y)+.06*w);}
 o=vec4(c,1);}`;
// the ground. tM: how deep the earth is dug, water, damp, "look here for holes" (8 dots a tile). tC: colour of the land and how much of it is bare earth (3 dots a tile)
const GF=()=>H1+COM+SO.GLSL+`uniform sampler2D tT,tD,tM,tC;out vec4 o;
float deep(vec2 p){return (textureLod(tM,p/80.,0.).r*255.-200.)/100.;}
void main(){float R=uV.x,c=uV.y,s=uV.z,D=uV.w;vec2 S=(gl_FragCoord.xy-uS.zw)/uP.z;S.y+=uB*S.x*S.x;
 vec2 C=vec2(s*D+R,-c*D),r=vec2(-s*D+c*S.y,c*D+s*S.y);float A=dot(r,r),B=dot(C,r),Q=B*B-A*(dot(C,C)-R*R);float e=Q/max(1e-6,fwidth(Q));if(e<-1.)discard;
 float t=(-B-sqrt(max(0.,Q)))/A;vec2 P=C+r*t;float d=atan(P.y,P.x)*R;vec2 L=vec2(uP.x+t*S.x,uP.y-d),L0=L;
 vec4 w2=texture(tD,L/23.7+.3);vec2 wb=vec2(texture(tD,L/6.3).g,texture(tD,L.yx/6.7+.4).g)-.5,wf=vec2(texture(tD,L/2.1).g,texture(tD,L.yx/2.3+.4).g)-.5;
 vec4 m=textureLod(tM,L/80.,0.);float z=0.,wat=0.,wall=0.,rim=0.;vec2 w3=wf*.12;
 if(m.a>.01){vec2 n=P/R;float dn=-dot(r,n),ah=dot(r,vec2(-n.y,n.x));vec2 k=vec2(S.x,-ah)/max(dn,length(vec2(S.x,ah))*.3);
  // go down along the look until the earth stops it: far sides of holes show, near sides hide
  float h=min(0.,deep(L+w3));if(h<-.015){float lo=0.;for(int i=0;i<12;i++){z-=.07;vec2 p=L-k*z;h=min(0.,deep(p+w3));if(h>=z){float hi=z;lo=z+.07;for(int j=0;j<3;j++){float md=(lo+hi)*.5;if(min(0.,deep(L-k*md+w3))>=md)hi=md;else lo=md;}z=lo;break;}
    if(z<-.17&&textureLod(tM,(p+w3)/80.,0.).g>.5){z=-.17;wat=1.;break;}}
   L=L-k*z;}
  float q=.09;vec2 g=vec2(deep(L+w3+vec2(q,0.))-deep(L+w3-vec2(q,0.)),deep(L+w3+vec2(0.,q))-deep(L+w3-vec2(0.,q)))/(2.*q);wall=min(1.,length(g)*.62);rim=dot(g,vec2(-.55,.75));m=textureLod(tM,L/80.,0.);}
 vec4 tc=texture(tC,(L+wb*.5+wf*.1)/80.);vec3 g=tc.rgb*(1.+.05*(w2.g-.5)*2.+.05*(wb.x+wf.y));
 float dug=smoothstep(.07,.12,-z+wf.x*.03)*(1.-wat),bare=max(smoothstep(.35,.65,tc.a+wf.x*.35),dug);
 vec2 q1=vec2(L.x,-L.y)/2.72,q2=vec2(-L.y*.6+L.x*.8,L.x*.6+L.y*.8)/3.9+.37;float g1=texture(tT,q1).r,g2=texture(tT,q2).r,gg=mix(g1,g2,smoothstep(.4,.6,w2.g+wb.x*.4))*2.,ky=texture(tT,q1).g*2.;
 float lum=dot(tc.rgb,vec3(.33)),sn=smoothstep(.45,.75,lum)*(1.-dug);float l=mix(gg,ky,bare);l=1.+(l-1.)*mix(1.,mix(.30,.13,bare),sn);g=mix(g,${C3(LOOK.hole)},dug);g*=mix(vec3(1),vec3(.90,.95,1.03),clamp((1.-l)*1.6,0.,1.)*sn)*l;{vec2 v=vec2(.10,-.14);float a=texture(tD,L/9.1).g-texture(tD,(L-v*2.)/9.1).g,b=texture(tD,L.yx/3.7+.3).g-texture(tD,(L-v).yx/3.7+.3).g;g*=mix(vec3(1),vec3(1.06,1.03,1.),clamp((a*3.+b*1.1),-1.,1.)*sn*1.5);}
 {vec2 q=L*9.,i=floor(q);float h=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),tw=fract(h*91.7+uP.x*.35+uP.y*.27);vec2 c0=vec2(fract(h*57.),fract(h*131.))*.6+.2;g+=step(.86,h)*smoothstep(.75,1.,tw)*smoothstep(.17,.06,length(q-i-c0))*sn*.5*smoothstep(7.,2.,abs(d));} // glitter in the snow
 g*=mix(vec3(1),mix(vec3(.60,.58,.60),vec3(.80,.87,.95),sn),smoothstep(.1,.8,m.b)*(1.-wat)); // damp earth is darker
 if(m.a>.01&&wat<.5){g*=1.+z*.30;g*=1.-mix(.55,.30,sn)*wall*(.75-.45*clamp(rim*1.6,-1.,1.));}
 if(wat>.5){float T=floor(uP.w*6.)/6.;float n=texture(tD,vec2(L.x/9.+T*.012,L.y/3.4)).g+texture(tD,vec2(L.x/6.-T*.016,L.y/2.6+T*.01)).g,dp=-min(0.,deep(L+w3));g=mix(${C3(LOOK.shallow)},${C3(LOOK.deep)},smoothstep(.12,.5,dp));g*=.93+.14*w2.g;g=mix(g,${C3(LOOK.glint)},.62*smoothstep(1.17,1.23,n));g=mix(g,g*.8,.5*smoothstep(.86,.76,n));g=mix(g,${C3(LOOK.foam)},.55*smoothstep(.2,.17,dp+wf.x*.05));}
 float nl=dot(normalize(vec2(P.x,P.y)),normalize(vec2(.86,.52)));g*=mix(.80,1.04,smoothstep(.2,1.,nl));
 g=mix(g,vec3(dot(g,vec3(.34,.4,.26)))*vec3(.985,.997,1.02),.55*sn);{float a1=(uP.y-L.y)/R;vec2 P1=(R+z)*vec2(cos(a1),sin(a1))-vec2(R,0.);float dp=D+P1.y*c-P1.x*s;gl_FragDepth=clamp(.5089686-.8071749/max(.8,dp)+.5,0.,1.);
  float li=lit(vec3(L.x,-L.y,z),.085);li=mix(1.,li,smoothstep(1.35,.8,d/uD));g*=mix(${C3(LOOK.shade)},vec3(1),li);}
 g*=mix(vec3(1),${C3(LOOK.near)},smoothstep(-.6,-4.6,d));
 g=mix(g,mistC,mist(d)*.8);float a=clamp(e*.5+.5,0.,1.);o=vec4(g*a,a);}`;
// the upright cards
const CV=H1+COM+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;layout(location=4)in vec4 a4;
// a0 land x,y, width,height in tiles (width<0 turned round). a1 uv. a2 foot in the picture (0..1), bend, see-through. a3 sheet, lean, light, glow. a4 colour, height of the foot over the ground
out vec2 u;out vec4 f;out vec3 tn;flat out int sh;out float hh;void main(){vec2 q=vec2[4](vec2(0,0),vec2(1,0),vec2(0,1),vec2(1,1))[gl_VertexID];vec3 P=land(a0.xy);float d=uP.y-a0.y,a=d/uV.x;
 vec2 up=vec2(cos(a),sin(a)),n=normalize(mix(vec2(uV.y,uV.z),up,fract(a3.y)));float ti=floor(a3.y)/1000.-.5;if(a3.y<1.)ti=0.;float h=(a2.y-q.y)*a0.w,x=(q.x-a2.x)*a0.z;P.yz+=up*a4.w;n=n*cos(ti)+vec2(-n.y,n.x)*sin(ti);if(h<0.)n=vec2(uV.y,uV.z);float k=clamp(h/abs(a0.w),0.,1.);x+=a2.z*k*k*a0.w;float hr=h;h-=abs(a2.z)*k*k*a0.w*.35;P.x+=x;P.yz+=n*h;gl_Position=place(P);
 vec3 F=land(a0.xy);float d0=place(F).w;gl_Position.y+=side(F.x+(q.x-a2.x)*a0.z,d0)/d0*gl_Position.w;gl_Position.z=gl_Position.w*(1.0179372-1.6143498/max(.5,gl_Position.w-.35)); // every end of a wide thing sinks with the ground under it
 u=a1.xy+q*a1.zw;hh=hr;sh=int(a3.x);f=vec4(max(mist(d)*.75,.22*k*max(0.,sin(ti))),a2.w,a3.z*(1.+.16*sin(ti)),a3.w);tn=a4.rgb;}`;
const CF=H1+COM+`in vec2 u;in vec4 f;in vec3 tn;flat in int sh;in float hh;uniform sampler2D t0,t1,tD;out vec4 o;void main(){vec4 c=sh==0?texture(t0,u):texture(t1,u);
 vec2 p=gl_FragCoord.xy;float k=0.;c.rgb*=tn;
 if(f.y<0.)c*=1.+f.y;else if(f.y>0.){k=f.y*smoothstep(.1,.75,hh);c*=1.-k*.90;} // only its foot and a loose pencil line stay
 if(c.a<.004)discard;
 c.rgb*=f.z*mix(vec3(1),${C3(LOOK.dark)},1.-f.z);c.rgb=mix(c.rgb,mistC*c.a,f.x);c.rgb+=c.a*f.w;o=c;}`;
// shadows, marks and flat pictures: they are laid on the ground in small steps, so they bend with it
const DV=H1+COM+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;out vec2 u,q0;out vec2 f;flat out int sh;void main(){int s=gl_VertexID/6;vec2 q=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1))[gl_VertexID%6];q.y=(q.y+float(s))/10.;vec2 L;float ti=a3.y<1.?0.:floor(a3.y)/1000.-.5;
 if(a3.x>9.)L=a0.xy+(q-a2.xy)*a0.zw;else if(a3.x>4.){L=a0.xy+(q-.5)*a0.zw;}else{float h=(a2.y-q.y)*a0.w;L=a0.xy+vec2((q.x-a2.x)*a0.z+a2.z*max(0.,h)/a0.w*max(0.,h),0.)+vec2(.62,-.30)*h*cos(ti)-vec2(0.,h*sin(ti));}
 vec3 P=land(L);gl_Position=place(P);gl_Position.y+=side(P.x,gl_Position.w);u=a1.xy+q*a1.zw;q0=q*2.-1.;sh=int(a3.x);float d=uP.y-L.y;f=vec2((1.-smoothstep(.45,.98,d/uD))*a3.z,d);}`;
const DF=H1+COM+`in vec2 u,q0;in vec2 f;flat in int sh;uniform sampler2D t0,t1,tD;out vec4 o;void main(){vec2 p=gl_FragCoord.xy;
 if(sh>9){vec4 c=sh==10?texture(t0,u):texture(t1,u);c.rgb*=mix(vec3(1),${C3(LOOK.near)},smoothstep(-.6,-4.6,f.y));c.rgb=mix(c.rgb,mistC*c.a,mist(f.y));o=c;return;}
 if(sh==7){float r=length(q0),a=(1.-smoothstep(.45,.98,r))*f.x*.40;if(a<.02)discard;o=vec4(${C3(LOOK.shadow)}*a,a);return;}
 if(sh>4){float r=length(q0);float a=sh==5?(1.-smoothstep(.7,.92,r))*.5:smoothstep(.6,.72,r)*(1.-smoothstep(.84,.95,r))*.85;vec3 k=sh==5?vec3(.2,.12,.09):sh==8?vec3(.78,.16,.16):vec3(.98,.80,.25);a*=f.x;o=vec4(k*a,a);return;}
 float a=sh==0?texture(t0,u,1.2).a:texture(t1,u,1.2).a;a=smoothstep(.35,.65,a);if(a<.3)discard;a*=f.x*.40;o=vec4(${C3(LOOK.shadow)}*a,a);}`;
const say=t=>{const m=$('#msg');m.classList.remove('off');m.textContent=t};addEventListener('error',e=>{if(!G0.up)say('It did not start: '+(e.message||'a file is missing'))});const G0={up:0};
// a phone that ran out of picture memory gets smaller pictures the next time, and the page does not start over for ever
let LITE=/iPhone|iPad|Android/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform)?1:0,tries=0;try{tries=+sessionStorage.getItem('puppet3d.tries')||0}catch(e){}if(tries)LITE=2;
const cv=$('#c'),gl=cv.getContext('webgl2',{antialias:LITE<2,alpha:false,stencil:true})||cv.getContext('webgl2');if(!gl){say('This browser does not offer the 3D drawing (WebGL 2) this page needs');return}
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k.replace('[0]','')]=gl.getUniformLocation(p,k)}return{p,u}};
const pS=prog(GV,SKY),SO=Solid(gl,prog,COM,LOOK,LITE),pG=prog(GV,GF()),pC=prog(CV,CF),pD=prog(DV,DF),emp=gl.createVertexArray();
const NF=20,NA=5,MAX=2400;const batch=()=>{const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,MAX*NF*4,gl.DYNAMIC_DRAW);for(let i=0;i<NA;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,NF*4,i*16);gl.vertexAttribDivisor(i,1)}return{a,b,d:new Float32Array(MAX*NF),n:0}};
const far=batch(),near=batch(),sha=batch();
const UN=['t0','t1','tT','tH','tS','tD','tM','tC'],tex=[],mem=[];
const mk=(i,w,h,int,fmt,src,wrap,mip,raw)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);const el=!(src instanceof Uint8Array||src instanceof Uint8ClampedArray);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,el&&!raw);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);if(el)gl.texImage2D(gl.TEXTURE_2D,0,int,fmt,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,gl.UNSIGNED_BYTE,src);
 if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const r=wrap?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);
 if(i===2){const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4)}tex[i]=t;mem[i]=w*h*(fmt===gl.RG?2:4)*(mip?4/3:1);return t};
const img=src=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=()=>no(Error('missing '+src));m.src=src});
const canv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const sheet=async(src,i)=>{const m=await img(src),lim=LITE===2?1024:gl.getParameter(gl.MAX_TEXTURE_SIZE)<2048?1024:2048,k=Math.min(1,lim/m.width);if(i<2)icons(m,i);let im=m;if(k<1){im=canv(Math.round(m.width*k),Math.round(m.height*k));const c=im.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(m,0,0,im.width,im.height)}mk(i,im.width,im.height,gl.RGBA,gl.RGBA,im,false,true,i>8);if(im!==m)im.width=im.height=1;m.src=''};
const IC=['iHand','iSpade','iCut','iWater','iSeed'];function icons(m,i){IC.forEach((k,n)=>{const s=SHEETS.s[k];if(!s||s[0]!==i)return;const c=document.querySelectorAll('#bar canvas')[n],g=c.getContext('2d'),z=Math.min(c.width/s[3],c.height/s[4])*.9;g.drawImage(m,s[1],s[2],s[3],s[4],(c.width-s[3]*z)/2,(c.height-s[4]*z)/2,s[3]*z,s[4]*z)})}
const back=async()=>{const m=await img('c.webp?v=3616d7'),T=LITE===2?256:512;
 {const c=canv(T*2,T),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(m,0,0,1024,512,0,0,T*2,T);const a=g.getImageData(0,0,T*2,T).data,o=new Uint8Array(T*T*2);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const p=(y*T+x)*2;o[p]=a[(y*T*2+x)*4];o[p+1]=a[(y*T*2+x+T)*4]}mk(2,T,T,gl.RG8,gl.RG,o,true,true);c.width=c.height=1}
 m.src='';
 // soft clouds of tone, made here
 const N=256,o=new Uint8Array(N*N*2);let q=9;const r=()=>{q=(q*1103515245+12345)&0x7fffffff;return q/0x7fffffff};const oct=n=>{const a=[];for(let i=0;i<n*n;i++)a.push(r());const f=t=>t*t*(3-2*t);return(x,y)=>{x=x/N*n;y=y/N*n;const i=x|0,j=y|0,u=f(x-i),v=f(y-j),h=(a1,b)=>a[(b%n)*n+a1%n];return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v-.5}};
 const A=oct(6),B=oct(13),C=oct(29),E=oct(64),F=oct(100),gr=new Float32Array(N*N);for(let i=0;i<N*N;i++)gr[i]=r()-.5;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const p=y*N+x,b=(gr[p]+gr[y*N+(x+1)%N]+gr[((y+1)%N)*N+x])*.3+F(x,y)*.12;o[p*2]=clamp(.5+b)*255;o[p*2+1]=clamp(.5+(A(x,y)*.5+B(x,y)*.33+C(x,y)*.2+E(x,y)*.12)*.95)*255}mk(5,N,N,gl.RG8,gl.RG,o,true,true)};
// ---------- the land and who lives there
const me={x:W.start[0],y:W.start[1],z:0,vx:0,vy:0,face:'back',flip:0,ph:0,go:0,act:0,r:.28};
const G={t:0,prints:[],me,val,V,fx:[],marks:[],plants:[],heaps:[],held:0,seed:1,keys:0,order:null};
const N=80,MK=8,MW=N*MK,Ht=new Int8Array(MW*MW),Hc=new Int8Array(MW*MW),wat=new Uint8Array(MW*MW),M=new Uint8Array(MW*MW*4);// earth in hundredths of a tile: where it goes, where it is
const mi=(x,y)=>clamp(Math.floor(y*MK),0,MW-1)*MW+clamp(Math.floor(x*MK),0,MW-1),level=(x,y)=>Math.round(-Ht[mi(x,y)]/22),isWat=(x,y)=>wat[mi(x,y)]>0;
{for(let i=0;i<MW*MW;i++)M[i*4]=200;const p=W.pond,x0=Math.floor((p.x-p.a-2)*MK),x1=Math.ceil((p.x+p.a+2)*MK),y0=Math.floor((p.y-p.b-2)*MK),y1=Math.ceil((p.y+p.b+2)*MK);for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const x=(i+.5)/MK,y=(j+.5)/MK,k=j*MW+i,e=Math.hypot((x-p.x)/p.a,(y-p.y)/p.b)+(W.noise(x*1.1,y*1.1)-.5)*.06;M[k*4+3]=255;if(e<1){Ht[k]=Hc[k]=-Math.min(60,Math.round(14+(1-e)*150));M[k*4]=200+Ht[k];if(Ht[k]<=-14){wat[k]=1;M[k*4+1]=255}}}}
const upM=(x0,y0,x1,y1)=>{if(!tex[6])return;gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,tex[6]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,MW);gl.texSubImage2D(gl.TEXTURE_2D,0,x0,y0,x1-x0,y1-y0,gl.RGBA,gl.UNSIGNED_BYTE,M,(y0*MW+x0)*4);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0)};
let work=[],front=[],tick=0;// places where the earth or the water still moves
const moved=(x,y,r)=>{const a=clamp(Math.floor((x-r)*MK),0,MW),b=clamp(Math.floor((y-r)*MK),0,MW),c=clamp(Math.ceil((x+r)*MK),0,MW),d=clamp(Math.ceil((y+r)*MK),0,MW);work.push([a,b,c,d]);const m=11;for(let j=Math.max(0,b-m);j<Math.min(MW,d+m);j++)for(let i=Math.max(0,a-m);i<Math.min(MW,c+m);i++)M[(j*MW+i)*4+3]=255;upM(Math.max(0,a-m),Math.max(0,b-m),Math.min(MW,c+m),Math.min(MW,d+m))};
const earth=()=>{work=work.filter(w=>{let ch=0;for(let j=w[1];j<w[3];j++)for(let i=w[0];i<w[2];i++){const k=j*MW+i,d=Ht[k]-Hc[k];if(d){Hc[k]+=clamp(d,-9,9);ch=1;M[k*4]=200+Hc[k];if(Hc[k]>-16&&wat[k]&&Ht[k]>-16){wat[k]=0}}M[k*4+1]=wat[k]?255:0}upM(...w);return ch||w.n++<1})
 ;if(front.length){const n=front.splice(0,Math.max(10,front.length>>1));let a=MW,b=MW,c=0,d=0;for(const k of n){const x=k%MW,y=k/MW|0;M[k*4+1]=255;a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x+1);d=Math.max(d,y+1);for(const o of[1,-1,MW,-MW]){const q=k+o;if(!wat[q]&&Ht[q]<=-18){wat[q]=1;front.push(q)}}}upM(a,b,c,d);if(tick%4===0)snd('run')}};
const seep=(x,y,r)=>{for(let j=Math.floor((y-r)*MK);j<(y+r)*MK;j++)for(let i=Math.floor((x-r)*MK);i<(x+r)*MK;i++){const k=j*MW+i;if(Ht[k]<=-18&&!wat[k]&&(wat[k+1]||wat[k-1]||wat[k+MW]||wat[k-MW]||W.inPond((i+.5)/MK,(j+.5)/MK,1))){wat[k]=1;front.push(k)}}};
const shape=(x,y,r,f)=>{for(let j=Math.floor((y-r-.2)*MK);j<(y+r+.2)*MK;j++)for(let i=Math.floor((x-r-.2)*MK);i<(x+r+.2)*MK;i++){const px=(i+.5)/MK,py=(j+.5)/MK,d=Math.hypot(px-x,(py-y)*1.1)-(W.noise(px*2.2,py*2.2)-.5)*.22;if(d<r+.05&&!W.inPond(px,py,.1))f(j*MW+i,d)}};
const dig=(x,y)=>{const n=Math.min(3,level(x,y)+1),r=[.62,.57,.52][n-1];shape(x,y,r,(k,d)=>{const q=Math.round(-22*n*clamp((r+.05-d)/.17));if(Ht[k]>q)Ht[k]=q});moved(x,y,1);seep(x,y,1)};
const fill=(x,y)=>{let n=level(x,y);if(n<1)return false;n--;shape(x,y,.78,k=>{if(Ht[k]<-22*n)Ht[k]=-22*n});moved(x,y,1.1);return true};
const damp=(x,y,r,on)=>{const a=clamp(Math.floor((x-r)*MK),0,MW-1),b=clamp(Math.floor((y-r)*MK),0,MW-1),c=Math.min(MW,Math.ceil((x+r)*MK)),d=Math.min(MW,Math.ceil((y+r)*MK));for(let j=b;j<d;j++)for(let i=a;i<c;i++){const k=(j*MW+i)*4+2,e=Math.hypot((i+.5)/MK-x,((j+.5)/MK-y)*1.15)/r,v=e<1?255*Math.min(1,(1-e)*2.2):0;M[k]=on?Math.max(M[k],v):Math.max(0,M[k]-v)}upM(a,b,c,d)};
const wets=[];
// ---------- grass that looks after itself. 1 meadow, 2 gold, 3 clover, 4 blue, 5 silver
const K=W.K,gh=new Float32Array(N*N),CW=N*3,C=new Uint8Array(CW*CW*4),MIX={12:3,13:4,23:4,24:5,34:5,14:3,45:5};
const KC=LOOK.grass;
for(let i=0;i<N*N;i++)if(K[i])gh[i]=.35+W.noise((i%N)/3+9,(i/N|0)/3)*.8;
const paint=(x0,y0,x1,y1)=>{for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const x=(i+.5)/3,y=(j+.5)/3,o=(j*CW+i)*4,n1=(W.noise(x/4.6+3,y/4.2)-.5)*2,n2=(W.noise(x/1.7,y/1.6+50)-.5)*2,nn=n1*.7+n2*.45;let c=LOOK.land[0].slice(),b=.12;const mx=(d,m)=>{m=clamp(m);for(let q=0;q<3;q++)c[q]+=(d[q]-c[q])*m};
 mx(LOOK.land[1],.3+nn*.4);mx(LOOK.land[2],(-nn*.55+.05)*.6);mx(LOOK.land[3],(n2*.5-n1*.4-.2)*.4);mx(LOOK.land[4],(n1*.5-n2*.5-.2)*.4);
 const jx=clamp(Math.floor(x+n2*.35),0,N-1),jy=clamp(Math.floor(y+n1*.35),0,N-1),k=K[jy*N+jx],h=clamp(gh[jy*N+jx]);if(k){mx(KC[k],.3+.34*Math.min(1,h*1.5));if(h<.3)mx(LOOK.stub,.35)}else{b=.42;mx(LOOK.bare,.45)}
 const cl=clamp((27.5-y+nn*1.4)/1.8);if(cl>0){mx(LOOK.clay[0],cl);mx(LOOK.clay[1],cl*(n2*.5));b=Math.max(b,cl)}
 const p=1-ss(.55,1.1,W.dPath(x,y)+n2*.16);if(p>0){mx(LOOK.path[0],p*.92);mx(LOOK.path[1],p*(n2*.35+.05));b=Math.max(b,p)}
 for(const q of W.beds){const e=1-ss(.85,1.1,Math.hypot((x-q.x)/(q.a+.3),(y-q.y)/(q.b+.25))+n2*.05);if(e>0){mx(LOOK.bed,e*.85);b=Math.max(b,e)}}
 const pe=Math.hypot((x-W.pond.x)/(W.pond.a+.5),(y-W.pond.y)/(W.pond.b+.5));if(pe<1.12){const e=1-ss(.98,1.12,pe);mx(LOOK.shore,e*.8);b=Math.max(b,e)}
 C[o]=clamp(c[0])*255;C[o+1]=clamp(c[1])*255;C[o+2]=clamp(c[2])*255;C[o+3]=b*255}};
const upC=(x0,y0,x1,y1)=>{if(!tex[7])return;gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,tex[7]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,CW);gl.texSubImage2D(gl.TEXTURE_2D,0,x0,y0,x1-x0,y1-y0,gl.RGBA,gl.UNSIGNED_BYTE,C,(y0*CW+x0)*4);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0)};
const recol=(i,j,r=1)=>{const a=clamp((i-r)*3,0,CW),b=clamp((j-r)*3,0,CW),c=clamp((i+r+1)*3,0,CW),d=clamp((j+r+1)*3,0,CW);paint(a,b,c,d);upC(a,b,c,d)};
const GR=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)for(let n=0;n<2;n++){const h=(a,b)=>W.noise(i*7.31+n*3.7+a*11.3,j*5.77+b*7.9+n);const x=i+clamp(h(1,2)*1.5-.25,0,.99),y=j+clamp(h(4,1)*1.5-.25,0,.99);if(W.dPath(x,y)<.8||W.inPond(x,y,.2)||h(8,8)<(n?.62:.3))continue;GR.push({x,y,c:j*N+i,n,s:.55+h(3,3)*.62,f:h(6,2)>.5?1:0,z:h(2,5)*9})}GR.sort((a,b)=>a.y-b.y);
const mayGrow=(i,j)=>i>0&&j>0&&i<N-1&&j<N-1&&!W.no(i+.5,j+.5)&&Ht[mi(i+.5,j+.5)]>-5&&!G.plants.some(p=>Math.hypot(p.x-i-.5,p.y-j-.5)<.75);
const kindIn=(c,k,h)=>{K[c]=k;gh[c]=h;recol(c%N,c/N|0)};
function meadow(){for(let n=0;n<150;n++){const c=Math.random()*N*N|0,k=K[c];if(!k)continue;const i=c%N,j=c/N|0,w=M[mi(i+.5,j+.5)*4+2]>30?4:1,o=gh[c];gh[c]=Math.min(1.15,o+.05*w);if(o<.3&&gh[c]>=.3)recol(i,j);
  if(gh[c]>.8&&Math.random()<.05*w){const d=[[1,0],[-1,0],[0,1],[0,-1]][Math.random()*4|0],a=i+d[0],b=j+d[1],q=b*N+a;if(!mayGrow(a,b))continue;const lo=Math.min(k,K[q]),hi=Math.max(k,K[q]);
   if(!K[q]){let nk=k;for(const e of[[1,0],[-1,0],[0,1],[0,-1]]){const z=K[(b+e[1])*N+a+e[0]];if(z&&z!==k&&Math.random()<.16)nk=MIX[Math.min(z,k)*10+Math.max(z,k)]||k}kindIn(q,nk,.08);if(nk!==k)shine(a+.5,b+.5,6)}
   else if(lo!==hi&&Math.random()<.012*w&&MIX[lo*10+hi]){kindIn(q,MIX[lo*10+hi],.1);shine(a+.5,b+.5,6)}}}}
const shine=(x,y,n,k='spark')=>{for(let i=0;i<n;i++)G.fx.push({k,x:x+(Math.random()-.5)*.6,y:y+.02,z:.3+Math.random()*.5,v:1.2+Math.random()*1.4,t:0,l:.9})};
const clods=(x,y,n,dx)=>{for(let i=0;i<n;i++)G.fx.push({k:i%3?'bit1':'bit0',clod:.6+Math.random()*.7,x:x+(Math.random()-.5)*.5,y:y+(Math.random()-.5)*.2+.05,vx:dx*(.5+Math.random()*1.2)+(Math.random()-.5)*.5,z:.1,v:2+Math.random()*1.8,t:-Math.random()*.08,l:1.1})};
// ---------- pictures
const TH=W.things.slice().sort((a,b)=>a.y-b.y),fit=s=>{const[f,x,y,w,h]=s,n=SHEETS.n[f];return[f,(x+.5)/n[1],(y+.5)/n[2],(w-1)/n[1],(h-1)/n[2],s[5]/w,s[6]/h]};
for(const t of TH.concat(W.flats)){const s=SHEETS.s[t.k];if(!s)throw Error('no picture '+t.k);Object.assign(t,{q:fit(s),w:s[3]/s[7]*t.s,h:s[4]/s[7]*t.s,z:Math.sin(t.x*7+t.y*3)*9})}W.flats.sort((a,b)=>a.y-b.y);
const pic=k=>{const s=SHEETS.s[k];if(s.q)return s;s.q=fit(s);s.W=s[3]/s[7];s.H=s[4]/s[7];return s};
// ---------- what is solid. Same answer for the hand, the way finder and the animals
const sg=new Uint8Array(320*320),pit=(x,y)=>Ht[mi(x,y)]<-30,pits=(x,y)=>pit(x,y)||pit(x+.17,y)||pit(x-.17,y)||pit(x,y+.12)||pit(x,y-.12);
let climb=false;const bad=(x,y,m)=>W.hard(x,y,m)||!climb&&pits(x,y);
const badCell=(i,j)=>{if(i<0||j<0||i>=320||j>=320)return true;const k=j*320+i;if(!sg[k])sg[k]=W.hard((i+.5)/4,(j+.5)/4,.31)?2:1;return sg[k]===2||pits((i+.5)/4,(j+.5)/4)};
const nearestFree=(x,y)=>{for(let r=0;r<16;r++)for(let a=0;a<16;a++){const p=x+Math.cos(a*.3927)*r*.2,q=y+Math.sin(a*.3927)*r*.2;if(!bad(p,q,.3))return[p,q]}return[x,y]};
const TURN=[0,.3,.6,.9,1.2,1.45];
function walk(o,dx,dy){const l=Math.hypot(dx,dy);if(l<1e-5)return 0;const m=o.r;if(bad(o.x,o.y,m)){const f=nearestFree(o.x,o.y),a=f[0]-o.x,b=f[1]-o.y,n=Math.hypot(a,b)||1,v=Math.min(n,Math.max(l,.03));o.x+=a/n*v;o.y+=b/n*v;return v}
 const a=Math.atan2(dy,dx),s=o.side||1;for(const t of TURN)for(const e of t?[s,-s]:[1]){const n=l*(t?Math.max(.12,Math.cos(t)):1),x=o.x+Math.cos(a+t*e)*n,y=o.y+Math.sin(a+t*e)*n;if(!bad(x,y,m)){o.x=x;o.y=y;if(t)o.side=e;return n}}return 0}
const see=(x,y,p,q)=>{const n=Math.ceil(Math.hypot(p-x,q-y)/.1);for(let i=1;i<=n;i++)if(bad(x+(p-x)*i/n,y+(q-y)*i/n,.29))return false;return true};
// the way round things, on a grid of quarter tiles
function way(x,y,ok,tx,ty){const S=320;let i=Math.floor(x*4),j=Math.floor(y*4);if(badCell(i,j)){let b=9;const i0=i,j0=j;for(let v=-3;v<4;v++)for(let u=-3;u<4;u++){const d=Math.hypot(u,v);if(d<b&&!badCell(i0+u,j0+v)){b=d;i=i0+u;j=j0+v}}}
 const g=new Map(),from=new Map(),heap=[],put=(f,k)=>{let n=heap.push([f,k])-1;while(n){const p=n-1>>1;if(heap[p][0]<=heap[n][0])break;[heap[p],heap[n]]=[heap[n],heap[p]];n=p}},get=()=>{const t=heap[0],e=heap.pop();if(heap.length){heap[0]=e;let n=0;for(;;){let c=n*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=heap[n][0])break;[heap[c],heap[n]]=[heap[n],heap[c]];n=c}}return t};
 const H=k=>Math.max(0,Math.hypot(k%S/4+.125-tx,(k/S|0)/4+.125-ty)-.1),s=j*S+i,done=new Set();g.set(s,0);put(H(s),s);let best=s,bh=H(s),n=0,hit=false;while(heap.length&&n++<9000){const k=get()[1];if(done.has(k))continue;done.add(k);const kx=k%S,ky=k/S|0,h=H(k);if(h<bh){bh=h;best=k}if(ok(kx/4+.125,ky/4+.125)){best=k;hit=true;break}
  for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const q=(ky+v)*S+kx+u;if(done.has(q)||badCell(kx+u,ky+v)||u&&v&&(badCell(kx+u,ky)||badCell(kx,ky+v)))continue;const c=g.get(k)+Math.hypot(u,v)/4;if(c<(g.get(q)??1e9)){g.set(q,c);from.set(q,k);put(c+H(q),q)}}}
 const p=[];for(let k=best;k!==undefined;k=from.get(k))p.push([k%S/4+.125,(k/S|0)/4+.125]);p.reverse();return{p,hit,left:bh}}
// ---------- plants of the garden and the animals
const plant=(x,y,s=0)=>{const p={x,y,s,g:0,w:0,at:0,b:G.t};G.plants.push(p);const c=(y|0)*N+(x|0);if(K[c])kindIn(c,0,0);return p};
for(const[x,y,s]of[[31.4,62.5,3],[32.7,62.4,2],[34,62.5,1],[31.6,64.3,0],[42.6,9.6,3],[40.4,14.2,3],[61.6,45.2,3],[63.1,44.6,3],[25,66.6,3]])plant(x,y,s);
const COAT=LOOK.coat,beast=(k,x,y,s,c)=>({k,x,y,tx:x,ty:y,s,r:.34,w:Math.random()*2,ph:0,flip:0,go:0,eat:0,fed:0,coat:c.slice(),base:c,sp:.8,glow:0,hop:0});
G.beasts=[beast('goat',43.2,62,1,[1,1,1]),beast('hen',39,62.8,1,[1,1,1]),beast('goat',24,62.6,.8,[.80,.68,.58])];
// ---------- sound: made from noise, nothing to load
let ac=null,nb=null;const wake=()=>{if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})};
const puff=(f,q,l,v,at=0,type='bandpass')=>{const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.playbackRate.value=.9+Math.random()*.2;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+l);s.connect(b);b.connect(g);g.connect(ac.destination);s.start(t,Math.random()*.5,l+.05)};
const snd=k=>{if(!ac||ac.state!=='running'||G.mute)return;try{if(k==='dig'){puff(1900,1.2,.07,.16);puff(210,.8,.16,.5,.03,'lowpass');for(let i=0;i<4;i++)puff(700+Math.random()*900,3,.04,.09,.14+i*.045)}else if(k==='fill'){for(let i=0;i<6;i++)puff(350+Math.random()*700,2,.06,.12,i*.035)}else if(k==='water'){for(let i=0;i<9;i++)puff(1500+Math.random()*2600,6,.05,.1,.08+i*.05)}else if(k==='run')puff(700+Math.random()*500,5,.16,.05);else if(k==='set'){puff(480,2,.08,.25);puff(1300,3,.05,.08,.05)}else if(k==='sow'){for(let i=0;i<8;i++)puff(3800+Math.random()*1500,4,.025,.07,i*.03)}else if(k==='pick'){puff(2400,5,.05,.14);puff(900,3,.07,.1,.04)}else if(k==='munch'){puff(900,2,.06,.05);puff(700,2,.05,.04,.13)}else if(k==='step'){puff(2300+Math.random()*700,.9,.075,.07,0);puff(900,.8,.09,.06,.02)}else if(k==='stone'){puff(3300,14,.1,.3);puff(2100,12,.08,.15,.01)}else if(k==='knock'){for(let i=0;i<3;i++)puff(260,3,.08,.5,i*.17)}else if(k==='no')puff(240,2,.09,.12)}catch(e){}};
// ---------- hands
const ITEMS=['hand','spade','cut','water','seed'],btn=[...document.querySelectorAll('#bar button')],hold=i=>{G.held=(i+5)%5;btn.forEach((b,n)=>b.classList.toggle('on',n===G.held));dot()};
const dot=()=>{const c=KC[G.seed].map(v=>Math.round(Math.min(1,v*1.12)*255));$('#kind').style.background='rgb('+c+')'};
btn.forEach((b,i)=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();wake();G.keys=0;hold(G.held===i?0:i)}));
const keys={},stick={id:null,x:0,y:0,ox:0,oy:0,on:false,t:0};let was={},hit=false;
const KM={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};addEventListener('keydown',e=>{wake();const k=e.key.toLowerCase();if(/^arrow|^ $|^tab$/.test(k))e.preventDefault();keys[KM[k]||k]=1;G.keys=1;if(!e.repeat){if(k==='e'||k===' '||k==='f'||k==='enter')hit=true;if(k>='1'&&k<='5')hold(G.held===+k-1?0:+k-1);if(k==='tab')hold(G.held+(e.shiftKey?4:1));if(k==='escape')pan()}});addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[KM[k]||k]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;letgo()});
cv.addEventListener('wheel',e=>hold(G.held+(e.deltaY>0?1:4)),{passive:true});
const st=$('#st'),nub=$('#st i'),letgo=()=>{stick.id=null;stick.on=false;stick.x=stick.y=0;st.style.display='none'},DRAG=11;
// a short touch acts on the ground there. A finger that moves is the walking stick. Whichever comes first, the other is off until the finger lifts
const downs=new Map();
cv.addEventListener('pointerdown',e=>{wake();G.keys=0;if($('#pan').classList.contains('on')){pan();return}if(e.button>0)return;downs.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now(),far:0});try{cv.setPointerCapture(e.pointerId)}catch(_){}if(stick.id===null){stick.id=e.pointerId;stick.ox=e.clientX;stick.oy=e.clientY}});
cv.addEventListener('pointermove',e=>{const d=downs.get(e.pointerId);if(!d)return;d.far=Math.max(d.far,Math.hypot(e.clientX-d.x,e.clientY-d.y));if(e.pointerId!==stick.id)return;if(!stick.on){if(d.far<DRAG)return;stick.on=true;G.order=null;st.style.cssText='display:block;left:'+stick.ox+'px;top:'+stick.oy+'px'}
 let x=e.clientX-stick.ox,y=e.clientY-stick.oy;const l=Math.hypot(x,y),m=50;if(l>m){x*=m/l;y*=m/l}nub.style.transform='translate('+x+'px,'+y+'px)';const k=Math.min(1,Math.max(0,l-7)/34);stick.x=l?x/Math.hypot(x,y)*k:0;stick.y=l?y/Math.hypot(x,y)*k:0});
const lift=(e,ok)=>{const d=downs.get(e.pointerId);if(!d)return;downs.delete(e.pointerId);if(e.pointerId===stick.id)letgo();if(ok&&d.far<DRAG&&performance.now()-d.t<650)tap(d.x,d.y)};cv.addEventListener('pointerup',e=>lift(e,true));cv.addEventListener('pointercancel',e=>lift(e,false));
for(const n of['gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest('#pan'))e.preventDefault()},{passive:false});
const pan=()=>$('#pan').classList.toggle('on');$('#set').addEventListener('click',pan);
const rs=[0,1,2].map(i=>$('#r'+i)),show=()=>{rs.forEach((r,i)=>r.value=val[i]);document.querySelectorAll('#pr button').forEach(b=>b.classList.toggle('on',PRE[b.dataset.p].every((v,i)=>Math.abs(v-val[i])<1)));try{localStorage.setItem('puppet3d.view',JSON.stringify(val))}catch(e){}};rs.forEach((r,i)=>r.addEventListener('input',()=>{val[i]=+r.value;show()}));document.querySelectorAll('#pr button').forEach(b=>b.addEventListener('click',()=>{G.preset(b.dataset.p)}));G.preset=(n,now)=>{PRE[n].forEach((v,i)=>{val[i]=v;if(now)shown[i]=v});show()};show();
// left stick or cross walks, A or X uses what is held, shoulders change it, Menu opens the page
const pad=()=>{const P=[...(navigator.getGamepads?navigator.getGamepads():[])].find(p=>p&&p.connected);if(!P)return[0,0];const b=i=>!!(P.buttons[i]&&(P.buttons[i].pressed||P.buttons[i].value>.5));let x=P.axes[0]||0,y=P.axes[1]||0;const n=Math.hypot(x,y),z=.22;if(n<z)x=y=0;else{const k=Math.min(1,(n-z)/(1-z))/n;x*=k;y*=k}if(b(14))x=-1;if(b(15))x=1;if(b(12))y=-1;if(b(13))y=1;if(x||y)G.keys=1;for(const i of[0,2])if(b(i)&&!was[i]){hit=true;G.keys=1}if(b(4)&&!was[4]){hold(G.held+4);G.keys=1}if(b(5)&&!was[5]){hold(G.held+1);G.keys=1}if(b(9)&&!was[9])pan();for(const i of[0,2,4,5,9])was[i]=b(i);return[x,y]};
// ---------- from a place on the glass back to a place on the land: the roller, backwards
const pick=(px,py)=>{const r=cv.getBoundingClientRect(),k=w/r.width;let sx=((px-r.left)*k-G.foot[0])/tile,sy=(G.foot[1]-(py-r.top)*k)/tile;sy+=V.b*sx*sx;const c=V.c,s=V.s,D=V.D,R=V.R,a=s*D+R,b=-c*D,p=-s*D+c*sy,q=c*D+s*sy,A=p*p+q*q,B=a*p+b*q,Q=B*B-A*(a*a+b*b-R*R);if(Q<0)return null;const t=(-B-Math.sqrt(Q))/A,d=Math.atan2(b+q*t,a+p*t)*R;return{x:me.x+t*sx,y:me.y-d,d}};
const toScreen=(x,y,z=0)=>{const d=me.y-y,a=d/V.R,yy=V.R*(Math.cos(a)-1)+Math.cos(a)*z,zz=(V.R+z)*Math.sin(a),dp=V.D+zz*V.c-yy*V.s,sx=(x-me.x)*V.D/dp;return[G.foot[0]+sx*tile,G.foot[1]-(V.D*(yy*V.c+zz*V.s)/dp-V.b*sx*sx)*tile,V.D/dp]};
const onCard=(px,py,x,y,W1,H1,m=0)=>{const r=cv.getBoundingClientRect(),k=w/r.width,s=toScreen(x,y),u=((px-r.left)*k-s[0])/tile/s[2],v=(s[1]-(py-r.top)*k)/tile/s[2];return Math.abs(u)<W1/2+m&&v>-.15-m&&v<H1+m?Math.hypot(u,v-H1*.4):1e9};
const ping=(x,y,k)=>G.marks.push({x,y,k,t:0});
function tap(px,py){if(!G.foot)return;const it=ITEMS[G.held];let best=1e9,o=null;const p=pick(px,py);
 if(it==='hand'){for(const b of G.beasts){const d=onCard(px,py,b.x,b.y,1.1*b.s,1.1*b.s,.1);if(d<best){best=d;o={k:'pet',b,x:b.x,y:b.y}}}}
 if(it==='hand'||it==='water')for(const q of G.plants){const d=onCard(px,py,q.x,q.y,q.s===3?1.3:.6,q.s===3?.85:.45,.12);if(d<best&&(it==='water'||q.s===3)){best=d;o={k:it==='water'?'water':'pick',p:q,x:q.x,y:q.y}}}
 if(it==='spade')for(const q of G.heaps){const d=onCard(px,py,q.x,q.y,.8,.4,.05);if(d<best){best=d;o={k:'fill',q,x:q.x,y:q.y}}}
 if(!o&&it==='hand'){const h=W.home,d=onCard(px,py,h.x+h.door,h.y,1.7,2.1);if(d<1e8&&me.y>h.y)o={k:'door',x:h.x+h.door,y:h.y+.35}}
 if(!o){if(!p||p.d>16)return;o=use(it,p.x,p.y)}G.last=p;order(o)}
// what this item would do on this spot, or null
function use(it,x,y){const o={k:it,x,y},wall=W.hard(x,y,.12);if(it==='hand'){const pl=G.plants.find(p=>p.s===3&&Math.hypot(p.x-x,p.y-y)<.6);if(pl)return{k:'pick',p:pl,x:pl.x,y:pl.y};const b=G.beasts.find(b=>Math.hypot(b.x-x,b.y-y)<.9);if(G.keys&&b)return{k:'pet',b,x:b.x,y:b.y};const c=(y|0)*N+(x|0);if(K[c]>1&&gh[c]>.45&&K[c]!==G.seed)return{k:'gather',c,x,y};return{k:'go',x,y,no:G.keys?1:0}}
 if(it==='spade'){const h=G.heaps.find(h=>Math.hypot(h.x-x,(h.y-y)*1.3)<.4);if(h)return{k:'fill',q:h,x:h.x,y:h.y};o.no=wall||W.hard(x,y,.3)&&!W.hard(x,y,-.2)||W.inPond(x,y,-.1);o.no=wall||W.inPond(x,y,.1);o.k='dig'}
 if(it==='cut'){o.no=wall||W.hard(x,y,.25)||level(x,y)>1||isWat(x,y)||G.plants.some(p=>Math.hypot(p.x-x,p.y-y)<.62)||W.inPond(x,y,.2);o.k='plant'}
 if(it==='water'){const pl=G.plants.find(p=>Math.hypot(p.x-x,p.y-y)<.6);if(pl){o.x=pl.x;o.y=pl.y;o.p=pl}o.no=wall}
 if(it==='seed'){o.no=wall||isWat(x,y)||level(x,y)>1;o.k='sow'}return o}
function order(o){ping(o.x,o.y,o.no?8:6);if(o.no){snd('no');G.order=null;return}if(me.act>0){G.next=o;return}
 if(o.k==='go'){const r=way(me.x,me.y,(x,y)=>Math.hypot(x-o.x,y-o.y)<.2,o.x,o.y);o.path=r.p;if(r.hit)o.path.push([o.x,o.y]);o.i=1}
 else{const a=Math.abs(o.x-me.x),d=Math.hypot(o.x-me.x,o.y-me.y);if(d<1.3&&d>.5&&a>.3&&!(o.k==='door'))o.path=[];else{const ring=o.k==='door'?(x,y)=>Math.abs(x-o.x)<.35&&y-o.y<.75:(x,y)=>{const u=Math.abs(x-o.x),v=Math.abs(y-o.y);return u>.6&&u<1.1&&v<.4};let r=way(me.x,me.y,ring,o.x,o.y);if(!r.hit)r=way(me.x,me.y,(x,y)=>{const q=Math.hypot(x-o.x,y-o.y);return q>.55&&q<1.35},o.x,o.y);if(!r.hit&&r.left>1.5){ping(o.x,o.y,8);o.k='go'}o.path=r.p;o.i=1}}
 o.t=0;o.w=[me.x,me.y];G.order=o}
const addHeap=(x,y)=>{let b=null,bs=-1e9;const s=me.x<x?1:-1;for(let i=0;i<14;i++){const a=i/14*6.283,hx=x+Math.cos(a)*1.02,hy=y+Math.sin(a)*.85;if(level(hx,hy)||isWat(hx,hy)||W.hard(hx,hy,.3)||G.plants.some(p=>Math.hypot(p.x-hx,p.y-hy)<.55)||Math.hypot(hx-me.x,hy-me.y)<.5)continue;const o=G.heaps.find(h=>Math.hypot(h.x-hx,h.y-hy)<.5);const q=Math.cos(a)*s*1.2-Math.sin(a)*1.1+(o?(o.n<4?1.4:-3):0)-(W.dPath(hx,hy)<.6?.4:0);if(q>bs){bs=q;b=[hx,hy,o]}}if(!b)return;if(b[2])b[2].n++;else G.heaps.push({x:b[0],y:b[1],n:1,b:G.t});return b};
// the moment the hand does it
const MV=k=>({plant:'plant',sow:'plant',dig:'dig',fill:'dig',water:'water',pick:'pick',gather:'pick',pet:'pat',door:'pat'}[k]||'pick');
function doit(o){me.do=o.k;{const M=SO.M.player.moves[MV(o.k)];me.len=M?M.len/1.55:.62;me.hit=M&&M.hit?M.hit*me.len:.2}me.act=me.len;me.t0=G.t;me.yt=o.k==='door'?Math.PI:Math.atan2(o.x-me.x,o.y-me.y);me.vx=me.vy=0;const dx=o.x-me.x;if(o.k!=='door'){me.face='side';if(Math.abs(dx)>.12)me.flip=dx<0?1:0}else me.face='back';me.do=o.k;const at=(s,f)=>G.later.push({t:G.t+me.hit+(o.k==='water'?.4:0),f});
 if(o.k==='dig')at(.2,()=>{if(level(o.x,o.y)>=3){const h=G.heaps.some(h=>Math.hypot(h.x-o.x,h.y-o.y)<1.6);if(h){snd('stone');shine(o.x,o.y,3)}else{fill(o.x,o.y);snd('fill')}return}G.plants=G.plants.filter(p=>{const u=Math.hypot(p.x-o.x,p.y-o.y)<.55;if(u)shine(p.x,p.y,4);return!u});dig(o.x,o.y);snd('dig');const h=addHeap(o.x,o.y);clods(o.x,o.y,11,h?Math.sign(h[0]-o.x):0);ping(o.x,o.y,7);clearGrass(o.x,o.y,.7)});
 if(o.k==='fill')at(.2,()=>{let b=null,bd=2.3;for(let a=0;a<20;a++)for(const r of[.6,.85,1.1,1.4,1.8,2.2]){const x=o.q.x+Math.cos(a*.314)*r,y=o.q.y+Math.sin(a*.314)*r;if(level(x,y)>0&&!W.inPond(x,y,.1)&&r-level(x,y)*.3<bd){bd=r-level(x,y)*.3;b=[x,y]}}clods(o.x,o.y,10,b?Math.sign(b[0]-o.x):1);snd('fill');if(b){const c=[0,0,0];shape(b[0],b[1],.7,k=>{if(Ht[k]<-10){c[0]+=(k%MW+.5)/MK;c[1]+=((k/MW|0)+.5)/MK;c[2]++}});if(c[2]>8&&level(c[0]/c[2],c[1]/c[2])>0)b=[c[0]/c[2],c[1]/c[2]];fill(b[0],b[1]);ping(b[0],b[1],7)}if(--o.q.n<1)G.heaps=G.heaps.filter(h=>h!==o.q)});
 if(o.k==='plant'){me.hold=1;at(.4,()=>{plant(o.x,o.y);clearGrass(o.x,o.y,.45);clods(o.x,o.y,4,0);snd('set')})}
 if(o.k==='water'){G.later.push({t:G.t+me.hit,f:()=>snd('water')});for(let i=0;i<16;i++)G.fx.push({k:'drop',sz:.55,x:me.x+dx*.6+(Math.random()-.5)*.1,y:me.y+(o.y-me.y)*(.6+Math.random()*.5)+.04,z:.5+Math.random()*.12,v:0,vx:dx*1.15+(Math.random()-.5)*.9,t:-me.hit-i*.05,l:.75});at(.5,()=>{damp(o.x,o.y,.95,1);wets.push({x:o.x,y:o.y,t:G.t+38});for(const p of G.plants)if(p.s<3&&Math.hypot(p.x-o.x,p.y-o.y)<.85){p.w=1;p.at=G.t}for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const c=((o.y|0)+j)*N+(o.x|0)+i;if(K[c])gh[c]=Math.min(1.1,gh[c]+.2)}})}
 if(o.k==='sow'){at(0,()=>snd('sow'));for(let i=0;i<14;i++)G.fx.push({k:'bit2',clod:.45,x:me.x+(me.flip?-.4:.4),y:o.y+(Math.random()-.5)*.6,vx:(me.flip?-1:1)*(.6+Math.random()*1.6),z:.9,v:.4+Math.random(),t:-me.hit,l:.8});at(.45,()=>{for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=(o.x|0)+i,b=(o.y|0)+j,c=b*N+a;if(Math.hypot(a+.5-o.x,b+.5-o.y)<1.15&&!W.hard(a+.5,b+.5,0)&&!W.inPond(a+.5,b+.5,.1)&&level(a+.5,b+.5)<2&&!G.plants.some(p=>Math.hypot(p.x-a-.5,p.y-b-.5)<.5)&&K[c]!==G.seed)kindIn(c,G.seed,.12)}})}
 if(o.k==='pick')at(.25,()=>{shine(o.x,o.y,10);snd('pick');o.p.s=1;o.p.g=0;o.p.w=0;o.p.b=G.t});
 if(o.k==='gather')at(.25,()=>{G.seed=K[o.c]||G.seed;gh[o.c]=.2;recol(o.c%N,o.c/N|0);shine(o.x,o.y,5);snd('pick');dot();const b=btn[4];b.classList.remove('new');void b.offsetWidth;b.classList.add('new')});
 if(o.k==='pet'){o.b.hop=.5;o.b.w=2;o.b.tx=o.b.x;o.b.ty=o.b.y;at(.1,()=>shine(o.b.x,o.b.y,4));snd('pick')}
 if(o.k==='door'){snd('knock');G.lamp=G.t+.5}}
G.later=[];const clearGrass=(x,y,r)=>{for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++)if(K[j*N+i]&&Math.hypot(i+.5-x,j+.5-y)<r)kindIn(j*N+i,0,0);for(const t of TH)if(t.soft&&!t.off&&Math.hypot(t.x-x,t.y-y)<r)t.off=1};
const front1=()=>{const f=me.face;return[me.x+(f==='side'?(me.flip?-.85:.85):0),me.y+(f==='back'?-.8:f==='front'?.75:.02)]};
// ---------- one step of time
const SP=2.6,CY=.9116;
function follow(o,dt){o.t+=dt;if(o.k==='pet'&&Math.hypot(o.b.x-me.x,o.b.y-me.y)<1.25){o.x=o.b.x;o.y=o.b.y;o.i=1e9}while(o.i<o.path.length-1&&see(me.x,me.y,...o.path[Math.min(o.path.length-1,o.i+1)]))o.i++;const p=o.path[o.i];if(!p){G.order=null;if(o.k!=='go')doit(o);return[0,0]}const dx=p[0]-me.x,dy=p[1]-me.y,l=Math.hypot(dx,dy),end=o.i>=o.path.length-1;if(l<(end?.07:.12)){o.i++;return[0,0]}
 if(o.t>.7){if(Math.hypot(me.x-o.w[0],me.y-o.w[1])<.12){if(o.tries){G.order=null;return[0,0]}const n=o;order({...n,tries:1});if(G.order)G.order.tries=1;return[0,0]}o.t=0;o.w=[me.x,me.y]}const v=end?Math.min(1,.25+l*2.2):1;return[dx/l*v,dy/l*v]}
const turn=(a,b,e)=>{let d=(b-a)%6.2831853;if(d>Math.PI)d-=6.2831853;if(d<-Math.PI)d+=6.2831853;return a+d*(1-Math.exp(-e))};me.yaw=me.yt=Math.PI;me.wd=0;
function step(dt){G.t+=dt;let[x,y]=pad();x+=(keys.d||0)-(keys.a||0)+stick.x;y+=(keys.s||0)-(keys.w||0)+stick.y;if(G.auto){x=G.auto[0];y=G.auto[1]}const l0=Math.hypot(x,y);if(l0>1){x/=l0;y/=l0}if(l0>.12){G.order=null;G.next=null}
 for(let i=0;i<G.later.length;i++)if(G.later[i].t<=G.t){G.later[i].f();G.later.splice(i--,1)}
 if(me.act>0){me.act-=dt;const over=G.t-me.t0>me.hit+(me.do==='water'?.5:.25);if(over&&(l0>.12||G.next))me.act=0;else x=y=0;if(me.act<=0){me.hold=0;me.do=null;if(G.next){const n=G.next;G.next=null;order(n)}}}else if(G.order&&l0<=.12)[x,y]=follow(G.order,dt);
 const l=Math.hypot(x,y),e=1-Math.exp(-dt*14);me.vx+=(x*SP-me.vx)*e;me.vy+=(y*SP-me.vy)*e;climb=me.climb>0;const go=walk(me,me.vx*dt*(climb?.45:1),me.vy*dt*(climb?.45:1));climb=false;if(l>.5&&go<dt*.3){me.push=(me.push||0)+dt;if(me.push>.6&&!me.climb)me.climb=1.2}else me.push=0;if(me.climb>0&&(me.climb-=dt)<=0)me.climb=pits(me.x,me.y)?.1:0;me.still=go<dt*.12?(me.still||0)+dt:0;{const z=clamp(Hc[mi(me.x,me.y)]/100,-.3,0);me.z+=(z-me.z)*(1-Math.exp(-dt*12))}
 if(l>.12&&me.act<=0){const ax=Math.abs(x),ay=Math.abs(y);if(ax>ay*(me.face==='side'?.8:1.25)){me.face='side';me.flip=x<0?1:0}else me.face=y<0?'back':'front'}
 {if(l>.12&&me.act<=0)me.yt=Math.atan2(x,y);else if(me.still>3.5&&me.act<=0)me.yt=0;me.yaw=turn(me.yaw,me.yt,dt*(me.still>3.5?3.5:12));me.wd+=go}
 if(go>dt*.25){me.ph=(me.ph+go/CY)%1;me.go=.12}else{me.go-=dt;if(me.go<=0)me.ph=0}
 // animals look for the best grass near them, eat it down to stubs, and it shows on them
 for(const g of G.beasts){g.w-=dt;g.hop=Math.max(0,g.hop-dt);if(g.eat>0){g.eat-=dt;const c=g.cell;if(K[c]&&gh[c]>.18){const o=gh[c];gh[c]-=dt*.42;if((g.bite=(g.bite||0)-dt)<0){g.bite=.55;if(Math.hypot(g.x-me.x,g.y-me.y)<6)snd('munch');G.fx.push({k:'bit2',clod:.4,x:g.x+(g.flip?.42:-.42),y:g.y+.02,vx:0,z:.1,v:1,t:0,l:.4})}const q=COAT[K[c]],s=dt*.16;for(let i=0;i<3;i++)g.coat[i]+=(q[i]*g.base[i]-g.coat[i])*s;g.glow+=((K[c]===5?.09:0)-g.glow)*s;g.sp+=((.8+[0,0,.1,.25,.5,.8][K[c]])-g.sp)*s;g.fed+=dt;if(o>=.3&&gh[c]<.3)recol(c%N,c/N|0)}else g.eat=0;if(g.eat<=0)g.w=.6+Math.random()*1.5}
  else if(g.w<0){let b=null,bs=-1;for(let n=0;n<26;n++){const a=g.x+(Math.random()-.5)*11,q=g.y+(Math.random()-.5)*8,i=a|0,j=q|0,c=j*N+i;if(i<1||j<1||i>=N||j>=N||bad(i+.5,j+.5,.45))continue;const s=(K[c]?gh[c]*(1+K[c]*.25):.02)-Math.hypot(a-g.x,q-g.y)*.07+Math.random()*.2;if(s>bs){bs=s;b=[i+.5,j+.5,c]}}if(b){g.tx=b[0];g.ty=b[1];g.cell=b[2];g.t=0;g.p=way(g.x,g.y,(x,y)=>Math.hypot(x-g.tx,y-g.ty)<.35,g.tx,g.ty).p;g.pi=1}g.w=9}
  g.go=0;if(g.eat<=0&&g.p&&g.w>0){const p=g.p[g.pi];if(!p){g.p=null;if(K[g.cell]&&gh[g.cell]>.3&&Math.hypot(g.x-g.tx,g.y-g.ty)<.8)g.eat=3.2;else g.w=Math.min(g.w,1.5)}else{const gx=p[0]-g.x,gy=p[1]-g.y,q=Math.hypot(gx,gy);if(q<.12)g.pi++;else{const m=walk(g,gx/q*Math.min(q,g.sp*dt),gy/q*Math.min(q,g.sp*dt));g.ph=(g.ph+m/.62)%1;g.go=m>dt*.1?1:0;g.wd=(g.wd||0)+m;if(g.go)g.yt=Math.atan2(gx,gy);if(Math.abs(gx)>.1)g.flip=gx>0?1:0;if(g.w<1)g.p=null}}}
  if(g.yaw===undefined)g.yaw=g.yt=g.flip?1.2:-1.2;g.yaw=turn(g.yaw,g.yt,dt*5);const dx=me.x-g.x,dy=me.y-g.y,d=Math.hypot(dx,dy);if(d<.8&&d>0){const u=g.x-dx/d*(.8-d),v=g.y-dy/d*(.8-d);if(!bad(u,v,g.r)){g.x=u;g.y=v}}if(g.glow>.03&&Math.random()<dt*.8)shine(g.x,g.y,1)}
 if(hit){hit=false;if(me.act<=0){const[a,b]=front1(),o=use(ITEMS[G.held],a,b);if(!o.no&&o.k!=='go'){ping(o.x,o.y,6);doit(o)}else{ping(a,b,8);snd('no')}}}
 for(const q of G.plants)if(q.s<3&&q.w){q.g+=dt*(level(q.x,q.y)?1.5:1);if(q.g>3.2){q.g=0;q.s++;q.b=G.t;if(q.s===3){q.w=0;shine(q.x,q.y,8)}}}
 for(let i=0;i<wets.length;i++)if(wets[i].t<G.t){damp(wets[i].x,wets[i].y,.95,0);wets.splice(i--,1)}
 for(const f of G.fx){f.t+=dt;if(f.t>0){f.v-=dt*(f.k==='drop'||f.clod?8:4);f.z+=f.v*dt;if(f.vx)f.x+=f.vx*dt;if(f.z<0){if(f.clod&&f.v<-1.2){f.v*=-.3;f.z=0;f.vx*=.4}else if(f.clod){f.z=0;f.v=0;f.vx=0}else f.t=f.l}}}G.fx=G.fx.filter(f=>f.t<f.l);for(const m of G.marks)m.t+=dt;G.marks=G.marks.filter(m=>m.t<.7);
 const tk=Math.floor(G.t*12);if(tk!==tick){tick=tk;{const p=me.pq||0;me.pq=me.ph;if(me.go>0&&(p<.5)!==(me.ph<.5)){snd('step');const e=me.ph<.5?1:-1;G.prints.push({x:me.x+Math.cos(me.yaw)*.13*e,y:me.y-Math.sin(me.yaw)*.13*e,t:G.t});if(G.prints.length>70)G.prints.shift()}}if(work.length||front.length){for(const w of work)w.n=w.n||0;earth()}if(tk%3===0)meadow()}
 let ch=false;for(let i=0;i<3;i++){const d=val[i]-shown[i];if(d){shown[i]=Math.abs(d)<.05?val[i]:shown[i]+d*(1-Math.exp(-dt*7));ch=true}}if(ch)view()}
// ---------- drawing
let q=1,dirty=true,w=0,h=0,tile=60;const size=()=>{const dpr=Math.min(window.devicePixelRatio||1,G.cap||(LITE===2?1.25:LITE?1.75:2.25))*q,W2=Math.round(innerWidth*dpr),H2=Math.round(innerHeight*dpr);if(cv.width!==W2||cv.height!==H2){cv.width=W2;cv.height=H2}w=W2;h=H2;tile=Math.min(innerHeight*.158,innerWidth*.2)*dpr*(G.near||1)};addEventListener('resize',()=>dirty=true);
const WH=[1,1,1];const put=(b,x,y,wd,ht,q,bend,cover,lean,light,glow,flip,tint=WH,z=0)=>{if(b.n>=MAX)return;const d=b.d,i=b.n++*NF;d[i]=x;d[i+1]=y;d[i+2]=flip?-wd:wd;d[i+3]=ht;d[i+4]=q[1];d[i+5]=q[2];d[i+6]=q[3];d[i+7]=q[4];d[i+8]=q[5];d[i+9]=q[6];d[i+10]=bend;d[i+11]=cover;d[i+12]=q[0];d[i+13]=lean;d[i+14]=light;d[i+15]=glow;d[i+16]=tint[0];d[i+17]=tint[1];d[i+18]=tint[2];d[i+19]=z};
const mark=(k,x,y,a,b,al)=>{put(sha,x,y,a,b,[k,0,0,1,1,0,0],0,0,0,al,0)};
const LEAN=.45,LN=.12; // LN: solid things lean back a little, so that one sees more of the face and less of the hat
// like a book whose pages stand up: what comes over the far edge lies tipped back and rises on its hinge while you come nearer. Whoever stands still sees the rest rise too, near ones first
let fdt=0;const curve=p=>ss(0,.74,p)+.075*Math.sin(Math.PI*ss(.52,1,p)),TIP=1.31;
const rise=(t,d,big,z)=>{if(t.r>=1)return 1;const hi=V.dh*(big?1.12:.92),lo=V.dh*(big?.3:.22),p=Math.pow(clamp((hi-d)/(hi-lo)),1.5);let r=t.r||0;if(t.at===undefined||d<lo)r=Math.max(r,p);t.at=1;if(r<p)r=Math.min(p,r+fdt*1.4);if(!t.up&&me.still>1.2+Math.max(0,d)/V.dh*1.1+(z-Math.floor(z))*.7)t.up=1;if(t.up)r+=fdt/(big?2:1.25)*(.85+.3*(z*3-Math.floor(z*3)));t.r=Math.min(1,r);if(t.r>=1)t.up=0;return t.r},tilt=r=>r>=1?0:Math.floor((TIP*(1-curve(r))+.5)*1000);const twos=(t,r)=>t.tl=tilt(r);let hw=5,ease=1;
// does this thing stand, or will it soon stand, between the eye and the person or the way round. 0 no, 1 yes
const hides=(t,x,y,wd,ht,tree)=>{const d=me.y-y;if(d>=0)return 0;const s=V.D/depth(d),b=up(d),X=(x-me.x)*s,hw=wd*s/2,top=b+ht*s;const f=(half,lo,hi)=>Math.min(ss(2.3,1.3,Math.abs(X)-half),ss(-2.6,-1.5,hi),ss(3.7,2.9,lo));return tree?Math.max(f(1.05*t.s*s,b,b+ht*s*.5),f(hw*.86,b+ht*s*.42,top)):f(hw,b,top)};
const KEEP={};for(const[m,l]of Object.entries({berry:'under1 under4 flowV berr2 berr1',dry:'under2 toad flowR flowO',stone0:'stone1 stone2',rock0:'rock1',wall0:'wall1',grey:'green fir under3 fern'}))for(const k of l.split(' '))KEEP[k]=m;
const mdl=k=>SO.has(k)?k:SO.has(KEEP[k])?KEEP[k]:null,rad=t=>t?t/1000-.5:0,YOUNG={fir:.17,under3:.18,fern:.15};
function thing(t,x,y,wd,ht,q,bend,flip,z=0,tint,nm=t.k,sc=t.s||1){const d=me.y-y,TI=t.stay?0:twos(t,rise(t,d,t.tree||t.wall||t.home,t.z||0)),B=d>V.dh?far:near;let cover=-ss(.8,.99,d/V.dm),light=1;const soft=t.soft;if(d<0){light=lerp(1,.86,ss(.6,4.6,-d));const dx=x-me.x;if(t.tree||t.wall||t.home||t.rock){const a=hides(t,x,y,wd,ht,t.tree);t.fd=t.fd===undefined?a:t.fd+(a-t.fd)*ease;cover=t.fd<.01?0:t.fd}else if(!t.foot&&ht>.5&&d>-4)cover=.8*ss(1.05,.55,Math.abs(dx)-wd*.3)*ss(-1.2,-.4,up(d)+ht);if(soft&&d>-2.6&&Math.abs(dx)<1.5)bend+=clamp(dx/.3,-1,1)*.6*(1-ss(.35,1.5,Math.abs(dx)))*ss(0,.8,-d)*(1-ss(1.4,2.6,-d))}else t.fd=0;
 const mo=mdl(nm);if(mo){sc*=YOUNG[nm]||1;const big=t.tree||t.wall||t.home;SO.add(mo,x,y,z,big||t.rock?0:Math.sin((t.z||0)*9)*.5,sc,rad(TI),cover,t.glow||0,tint,bend);if(d<V.dh&&Math.abs(rad(TI))<.5){if(t.tree)mark(7,x,y-.05,1.1*sc,.6*sc,.8);else if(!big&&wd>.3)mark(7,x,y,wd*.9,wd*.42,.55)}return}
 put(B,x,y,wd,ht,q,bend,cover,(t.foot?.2:LEAN)+TI,light,t.glow||0,flip,tint,z);if(d<V.dh&&!t.foot){if(soft){if(wd>.45){mark(7,x+wd*.04,y+.02,wd*.8,wd*.26,.7);if(d<6)put(sha,x,y,wd,ht,q,bend,0,TI,.8,0,flip)}}else if(t.tree){mark(7,x+.25,y-.1,wd*.62,wd*.22,1);if(t.r>=.6&&d<V.dh*.8)put(sha,x,y,wd,ht,q,bend,0,TI,1-Math.max(0,cover)*.6,0,flip)}else if(t.rock){mark(7,x+.1,y,wd*.95,wd*.32,1);put(sha,x,y,wd,ht,q,0,0,TI,1,0,flip)}else if(t.wall)mark(7,x,y+.15,wd*.98,1.5,.9);else if(t.home)mark(7,x,y+.1,wd*.8,1.1,.8);else if(t.k&&t.k.startsWith('stone'))mark(7,x+.03,y,wd*1.15,wd*.4,1)}}
const GK=LOOK.kinds.map(k=>k&&LOOK.blades.map(b=>b.map((v,i)=>v*k[i])));
const lay=t=>{t.r=0;t.tl=undefined;t.up=0;t.at=1};
const lower=(A,y)=>{let a=0,b=A.length;while(a<b){const m=a+b>>1;if(A[m].y<y)a=m+1;else b=m}return a};let lt=0;
function draw(){if(dirty){size();dirty=false}fdt=Math.min(.3,Math.max(0,G.t-lt));ease=1-Math.exp(-fdt*7);lt=G.t;far.n=near.n=sha.n=0;SO.begin();hw=w/2/tile;const wt=0,trem=z=>0,dmin=-Math.min(9,V.D*.8),dmax=V.dm;
 {const e=me.y-dmax-.5;for(let i=lower(TH,e-7),n=lower(TH,e);i<n;i++)lay(TH[i]);const s=me.y-V.dh*1.32;for(let i=lower(TH,s-7),n=lower(TH,s);i<n;i++){const t=TH[i];if(!(t.tree||t.wall||t.home))lay(t)}const g=me.y-Math.min(15,V.dh*1.6);for(let i=lower(GR,g-5),n=lower(GR,g);i<n;i++)lay(GR[i]);for(const p of G.plants)if(me.y-p.y>V.dh*1.6)lay(p)}
 const seen=(x,d,wd,m=1.6)=>Math.abs(x-me.x)-wd<hw*depth(d)/V.D+m;
 // flat pictures, wet and touched spots, then shadows
 for(let i=lower(W.flats,me.y-V.dh*1.25);i<W.flats.length;i++){const t=W.flats[i],d=me.y-t.y;if(d<-6)break;if(!seen(t.x,d,t.w/2))continue;if(Ht[mi(t.x,t.y)]<-5)continue;const q=t.q;put(sha,t.x,t.y,t.w,t.h*t.sy,[q[0]+10,q[1],q[2],q[3],q[4],t.f?1-q[5]:q[5],q[6]],0,0,0,1,0,0);if(t.f){const j=(sha.n-1)*NF;sha.d[j+4]=q[1]+q[3];sha.d[j+6]=-q[3]}}
 for(const m of G.marks){const k=m.t/.7,s=m.k===7?1.3+k*.9:m.k===8?.62:.55+.35*Math.min(1,k*3);mark(m.k,m.x,m.y,s*1.2,s,(1-k)*(m.k===7?.6:1))}
 if(G.keys&&me.act<=0&&G.held){const[a,b]=front1();mark(6,a,b,.8,.66,.45)}
 for(const p of G.prints){const a=1-ss(12,30,G.t-p.t),d=me.y-p.y;if(a>.02&&d<V.dh&&d>-7&&!pits(p.x,p.y))mark(7,p.x,p.y,.27,.27,a*.62)}
let marks=sha.n;
 const mv=[],at=G.t-(me.t0||0),jig=n=>false,F=me.act>0&&me.face==='side'?(me.do==='dig'||me.do==='fill'?(at<.17||at>.5?'E':'D'):me.do==='water'?'W':'A'):me.go>0?Math.floor((me.pq||0)*4)%4:jig(1)?'T':'S',mp=pic(me.face+F);mv.push({y:me.y,me:1});
 for(const g of G.beasts){const p=pic(g.k+(g.go?Math.floor((g.qh||0)*4)%4:g.eat>0?(Math.floor(G.t*4)&1?'E':'F'):jig(g.r*9+g.sp)?'T':'S')),z=g.hop>0?Math.sin(g.hop*6.283)*.12*(g.hop>0):0,s=g.s*(1+.1*Math.min(1,g.fed/40)),n=1,gx=g.x,gy=g.y;mv.push({y:gy,x:gx,f(){if(SO.has(g.k)){const a=g.ac||(g.ac=SO.actor(g.k)),mm=SO.M[g.k].moves,mvn=g.go?'walk':g.eat>0?(mm.eat?'eat':'peck'):'stand',M=mm[mvn];if(M){SO.pose(a,mvn,mvn==='walk'?(g.wd||0)/((M.dist||.62)*s):G.t/M.len+g.r*7+s*3,G.t);const h=Math.max(0,z)+Math.max(-.3,Hc[mi(gx,gy)]/100);const dy=gy-me.y;g.fd=(g.fd||0)+(((dy>.1&&dy<2.2&&Math.abs(gx-me.x)<1)?.62*ss(1,.7,Math.abs(gx-me.x)):0)-(g.fd||0))*ease;SO.add(g.k,gx,gy,h,g.yaw||0,s,0,g.fd<.02?0:-g.fd,g.glow,g.coat,0,a.U);mark(7,gx,gy,.95*s,.55*s,.8)}return}const o={glow:g.glow,stay:1};thing(o,gx,gy,p.W*s,p.H*s*n,p.q,0,g.flip,Math.max(0,z)+Math.max(-.3,Hc[mi(gx,gy)]/100),g.coat);put(sha,gx,gy,p.W*s,p.H*s,p.q,0,0,0,1,0,g.flip)}})}
 for(const p of G.plants){const s=pic(p.s===3?'lamp':'grow'+p.s),a=G.t-(p.b||0),k=a<.6?1+Math.exp(-a*7)*Math.sin(a*16-1.2)*.55:1,gr=p.s<3?1+p.g*.05:1;mv.push({y:p.y,f(){p.soft=1;p.z=p.x*3.7;p.glow=0;thing(p,p.x,p.y,s.W*gr/Math.sqrt(k),s.H*gr*k,s.q,0,0,Hc[mi(p.x,p.y)]/100,undefined,p.s===3?'lamp':'grow'+p.s,gr*k)}})}
 for(const c of G.heaps){const s=pic(c.n>2?'heap2':'heap1'),z=[0,.75,1,.95,1.1,1.25,1.4][Math.min(6,c.n)],a=G.t-c.b,k=a<.25?.3+a*2.8:1;mv.push({y:c.y,f(){thing({soft:0,stay:1},c.x,c.y+.05,s.W*z,s.H*z*k,s.q,0,0,0,undefined,c.n>2?'heap2':'heap1',z*k);mark(7,c.x,c.y,s.W*z*1.15,.5,1)}})}
 for(const f of G.fx)if(f.t>0){const s=pic(f.k),u=f.clod||f.sz||1;mv.push({y:f.y,f(){put(near,f.x,f.y,s.W*u,s.H*u,s.q,0,0,0,1,0,0,WH,f.z)}})}
 const y1=me.y-dmin,yg=me.y-Math.min(15,V.dh*1.6);for(const t of mv);const vis=mv.filter(m=>m.y<=y1&&m.y>=me.y-dmax).sort((a,b)=>a.y-b.y);let mi1=0,gi=lower(GR,yg);
 const bob=me.act>0&&(me.do==='dig'||me.do==='fill')?Math.sin(Math.min(1,(G.t-me.t0)/.45)*3.14)*.09:0;
 const grass=y=>{while(gi<GR.length&&GR[gi].y<=y){const c=GR[gi++],k=K[c.c];if(!k)continue;const d=me.y-c.y;if(d<-3.4||!seen(c.x,d,.6,.3))continue;const v=gh[c.c];if(c.n&&(v<.5||d>10))continue;if(Ht[mi(c.x,c.y)]<-5||W.hard(c.x,c.y,-.05))continue;const st=v<.3?'e':v<.72||c.n?'l':'t',s=pic('g'+k+st),z=c.s*(st==='l'?.85+.3*v:st==='t'?.62+.28*Math.min(1,v):1);
   let cover=0,b=trem(c.z)*.02;const dx=c.x-me.x;if(d<0)cover=.75*ss(.75,.3,Math.abs(dx))*(st==='t'?1:0);if(Math.abs(d)<1.1&&Math.abs(dx)<1)b+=clamp(dx/.25,-1,1)*.45*(1-ss(.25,1,Math.hypot(dx,d)));cover=d>yfade?-ss(yfade,me.y-yg,d):cover;const lg=lerp(1,.86,ss(.6,4.6,-d)),tn=mdl(st==='t'?'tuft'+'AABCCA'[k]:st==='l'?'tuftL':'tuftE');if(tn){SO.add(tn,c.x,c.y,0,((c.z*13.7)%1-.5)*1.4,z,rad(twos(c,rise(c,d,0,c.z))),cover,0,GK[k][c.z*7&3],b);if(st!=='e'&&d<7)mark(7,c.x,c.y+.02,s.W*z*.7,.3,.5);continue}put(d>V.dh?far:near,c.x,c.y,s.W*z,s.H*z,s.q,b,cover,LEAN+twos(c,rise(c,d,0,c.z)),lg,0,c.f,GK[k][c.z*7&3]);if(st==='t'&&d<7)mark(7,c.x+.05,c.y+.02,s.W*z*.8,.24,.7)}},yfade=(me.y-yg)*.72;
 const more=y=>{while(mi1<vis.length&&vis[mi1].y<=y){const m=vis[mi1++];grass(m.y);if(m.me){if(SO.has('player')){if(!G.hide){const hd=clamp(((me.yt-me.yaw+9.42478)%6.28319)-3.14159,-1.2,1.2),a=me.ac||(me.ac=SO.actor('player')),mm=SO.M.player.moves,go=me.go>0&&me.act<=0,mvn=me.act>0?MV(me.do):go?'walk':'stand',M=mm[mvn]||mm.stand,it=[0,'spade','cutting','can','bag'][G.held];SO.pose(a,mvn,me.act>0?at/me.len:go?me.wd/(M.dist||.98):G.t/M.len,G.t,me.act>0||!it?0:'hold_'+it,hd);SO.add('player',me.x,me.y,me.z,me.yaw,1,0,0,0,null,0,a.U);
   if(it&&SO.has(it)&&!(me.act>0&&(me.do==='plant'&&at>me.hit))){const u=SO.grip(a,it,me.gr||(me.gr=new Float32Array(320)));if(u)SO.add(it,me.x,me.y,me.z,me.yaw,1,0,0,0,null,0,u)}}mark(7,me.x,me.y+.02,.95,.62,1);continue}
   if(!G.hide)put(near,me.x,me.y,mp.W,mp.H,mp.q,bob*(me.flip?-1:1),0,0,1,0,!me.flip&&me.face==='side',WH,me.z);put(sha,me.x,me.y,mp.W,mp.H,mp.q,0,0,0,1,0,!me.flip&&me.face==='side');mark(7,me.x,me.y,.62,.24,1)}else if(seen(vis[mi1-1].x??me.x,me.y-m.y,40))m.f()}grass(y)};
 for(let i=lower(TH,me.y-dmax);i<TH.length;i++){const t=TH[i],d=me.y-t.y;if(d<dmin)break;if(t.off)continue;const dp=depth(d)/V.D;if(Math.abs(t.x-me.x)-t.w*.62>hw*dp+.6)continue;if(dp<.12)continue;if(d>V.dh*1.3&&!(t.tree||t.wall||t.home)){continue}more(t.y);if(t.dark){if(d>-2)continue;const n=ss(2,3.4,-d)*ss(2.4,4,Math.abs(t.x-me.x));if(n<.01)continue;put(near,t.x,t.y,t.w,t.h,t.q,Math.sin(wt*1.3+t.z)*.02,n<1?-(1-n):0,LEAN,.9,0,t.f);continue}
  if(t.home)t.glow=0;if(!t.tree&&!t.wall&&Ht[mi(t.x,t.y)]<-5&&!t.home&&!t.foot)continue;const wd=t.tree?trem(t.z)*.0025:t.soft?trem(t.z)*.014:0;thing(t,t.x,t.y,t.w,t.h,t.q,wd,t.f)}more(y1);
 {const f=pic('flake'),T=G.t;for(let i=0;i<46;i++){const a=Math.sin(i*91.7)*4375.8,b=Math.sin(i*37.3+2)*9631.4,ra=a-Math.floor(a),rb=b-Math.floor(b),z=5.2-((T*(.42+.3*ra)+i*1.37)%5.2),X=ra*16+Math.sin(T*.7+i)*.25,Y=rb*11,x=me.x-8+((X-me.x)%16+16)%16,y=me.y-9+((Y-me.y)%11+11)%11,k=.5+.7*rb;put(near,x,y,f.W*k,f.H*k,f.q,0,0,0,1,0,0,WH,z)}}
 G.count=far.n+near.n+sha.n;
 const fx=w/2,fy=h/2-(G.near?1.13:.95)*tile-me.z*V.c*tile,hz=fy+V.hs*tile;G.foot=[fx,h-fy];G.tile=tile;G.hz=h-hz;
 const use=p=>{gl.useProgram(p.p);const u=p.u;u.uV&&gl.uniform4f(u.uV,V.R,V.c,V.s,V.D);u.uS&&gl.uniform4f(u.uS,w,h,fx,fy);u.uP&&gl.uniform4f(u.uP,me.x,me.y,tile,G.t%600);u.uD&&gl.uniform1f(u.uD,V.dh);u.uB&&gl.uniform1f(u.uB,V.b);u.mistC&&gl.uniform3f(u.mistC,...LOOK.mist);u.hz&&gl.uniform1f(u.hz,hz);for(let i=0;i<8;i++)if(u[UN[i]]&&tex[i])gl.uniform1i(u[UN[i]],i)};
 const send=b=>{gl.bindVertexArray(b.a);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,b.d,0,b.n*NF)};
 SO.shadows(me.x,me.y,G.near?0:LN);gl.viewport(0,0,w,h);gl.disable(gl.STENCIL_TEST);gl.stencilMask(255);gl.depthMask(true);gl.clear(gl.STENCIL_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(emp);use(pS);const low=Math.max(0,Math.floor(hz-V.b*hw*hw*tile-3));gl.enable(gl.SCISSOR_TEST);gl.scissor(0,low,w,h-low);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);if(far.n){send(far);use(pC);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,far.n)}
 gl.bindVertexArray(emp);use(pG);SO.bind(pG.u);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.ALWAYS);{gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,Math.max(1,Math.min(h,Math.ceil(hz+2))));gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST)}gl.depthFunc(gl.LEQUAL);gl.disable(gl.DEPTH_TEST);
 // each spot of ground is shaded once, however many shadows fall on it
 send(sha);use(pD);if(marks)gl.drawArraysInstanced(gl.TRIANGLES,0,60,marks);
 if(sha.n>marks){for(let i=0;i<4;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,NF*4,i*16+marks*NF*4);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.drawArraysInstanced(gl.TRIANGLES,0,60,sha.n-marks);gl.disable(gl.STENCIL_TEST);for(let i=0;i<4;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,NF*4,i*16)}
 SO.draw(use,G.near?0:LN);gl.enable(gl.BLEND);gl.depthMask(false);send(near);use(pC);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,near.n);gl.bindVertexArray(null);gl.depthMask(true);gl.disable(gl.DEPTH_TEST)}
// ---------- the clock. If a phone cannot keep up, the picture gets a little coarser, never slower. If that does not help (a phone that saves power shows 30 pictures) it goes back to fine
let last=0,slow=0,n=0,was0=0,drops=0;const loop=t=>{requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(G.manual||document.hidden)return;const dt=clamp(raw,0,.05);n++;if(n>40&&raw<.2){slow+=(raw-slow)*.04;if(n%70===0&&slow>.0195&&drops<4){if(drops===2&&slow>was0*.93){q=1;drops=9}else{if(!drops)was0=slow;q*=.86;drops++}dirty=true}}step(dt);draw()};
Object.assign(G,{step,draw,depth,up,view,gl,pick,toScreen,bad,way,level,hold,tap,send:order,use,dig,fill,isWat,K,gh,Ht,kindIn,recol,shine,SO,mem:()=>mem.reduce((a,b)=>a+(b||0),0)+SO.bytes(),quality:()=>q,dirty:()=>dirty=true,hit:()=>hit=true,item:n=>hold(ITEMS.indexOf(n))});window.Roll=G;view();
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();G.manual=true;if(tries>2){say('The phone ran out of picture memory. Close other tabs and open this page again.');return}try{sessionStorage.setItem('puppet3d.tries',tries+1)}catch(e){}setTimeout(()=>location.reload(),300)});
const models=async at=>{const f=await fetch('models.bin?v=378f27');if(!f.ok)throw Error('missing models.bin');const all=+f.headers.get('content-length')||0;let b;if(f.body&&f.body.getReader&&all){const R=f.body.getReader(),P=[];let g=0;for(;;){const{done,value}=await R.read();if(done)break;P.push(value);g+=value.length;at(.4*Math.min(1,value.length/all))}const u=new Uint8Array(g);g=0;for(const p of P){u.set(p,g);g+=p.length}b=u.buffer}else{b=await f.arrayBuffer();at(.4)}
 const h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139){if(typeof DecompressionStream==='undefined')throw Error('This browser is too old for the solid puppets (iOS 16.4 or newer is needed).');b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
 const J=SO.read(b,9);for(let i=0;i<J.tex.length;i++)await sheet(J.tex[i],9+i);at(.1)};
(async()=>{let n=0;const at=(v=.1)=>say('Setting the stage '+Math.round((n+=v)*100)+'%');await back();at();await models(at);at();await sheet('a.webp?v=90044c',0);at();paint(0,0,CW,CW);mk(7,CW,CW,gl.RGBA,gl.RGBA,C,false,false);mk(6,MW,MW,gl.RGBA,gl.RGBA,M,false,false);at()})().then(()=>{hold(0);step(.001);draw();G.ready=true;G0.up=1;setTimeout(()=>{try{sessionStorage.removeItem('puppet3d.tries')}catch(e){}},8000);$('#msg').classList.add('off');requestAnimationFrame(loop)}).catch(e=>{$('#msg').textContent='Something did not load. '+e.message})
})();
