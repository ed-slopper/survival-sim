'use strict';
// ---------- real shadows for lands that have heights. Loaded after weather.js.
// The picture is drawn at an angle: ground that lies z tiles high stands z rows further up than it does on a plan. So every point of the picture has one true
// place in space, P=(x, row+z, z). From there a line is walked toward the sun over a plan of heights; what stands in the way throws its shade here.
// textures: hP what each tile of the picture is, hH the plan of heights, hV how much sky each spot sees and where the walls stand round it (worked out once),
// hM how clear the way to the sun is, for the piece of land in view (worked out again when the sun or the view has moved). Lands without l.wall never come here.
const Shade=(()=>{
const EX=32,CEIL=28.5,TILT=75*Math.PI/180,LAT=44*Math.PI/180,PEN=.03,OFF=TAU*1000,U={P:10,H:11,M:12,V:13},me={on:true,K:0,S:[0,0,1],runs:0,haze:1,beam:1,dust:0};
let gl=null,PM=null,PV=null,vao=null,no=null,T=null,M=null,live=0,cur=null,eyeH=null;
// ---- pieces of shader. hP: r height of the lower ground (faces) or of the ground, g rows above the foot, b edge: which way it falls (1 east 2 west 3 north) + 4 x tiles to the brink, a what lies below
const PLACE=`
uniform sampler2D hP,hH;uniform vec3 hD;uniform vec2 hZ;
// where a picture point (world px) truly is. kd -1 painted distance, no ground at all, 0 open ground, 1 a face turned to you, 2 an edge; zz its height above what it stands on; off a step clear of the wall
vec3 place(vec2 p,out int kd,out float zz,out vec2 off){vec2 t=p/16.;ivec2 i=clamp(ivec2(floor(t)),ivec2(0),ivec2(hZ)-1);vec4 q=floor(texelFetch(hP,i,0)*255.+.5);vec2 f=t-vec2(i);kd=0;zz=0.;off=vec2(0);
 if(q.b>254.){kd=-1;return vec3(t,0.);}
 // the foot of a wall is a smooth line through the tiles (as drawn by start.js, foot): b holds where it runs, in faces and in the ground up to three tiles before them. What is below it is open ground
 if(q.g>.5||q.b>20.){float a=f.x-.5,g=q.g+(q.b-128.)/24.;vec4 m=floor(texelFetch(hP,clamp(i+ivec2(a<0.?-1:1,0),ivec2(0),ivec2(hZ)-1),0)*255.+.5);m.g+=(m.b-128.)/24.;if(m.b>20.&&m.b<254.5&&abs(m.g-g)<3.5)g=mix(g,m.g,abs(a));zz=g-f.y;off=vec2(0,1.1);if(zz<=0.){off.y=.5*max(0.,1.+zz/1.3);zz=0.;return vec3(t.x,t.y+q.r,q.r);}kd=1;return vec3(t.x,t.y+q.r+zz,q.r+zz);}
 if(q.b>.5){kd=2;float d=mod(q.b,4.),n=floor(q.b/4.),r=q.r-q.a;float e=n+(d<1.5?1.-f.x:d<2.5?f.x:f.y),w=d>2.5?.25:(4.+min(13.,4.+r*.7))/16.;if(e>=w){kd=0;return vec3(t.x,t.y+q.r,q.r);}zz=clamp(e/w,0.,1.)*r;off=d<1.5?vec2(e+1.1,0):d<2.5?vec2(-e-1.1,0):vec2(0,-e-1.1);return vec3(t.x,t.y+q.r,q.a+zz);}
 return vec3(t.x,t.y+q.r,q.r);}
float hAt(vec2 p){return texture(hH,p/vec2(hZ.x,hZ.y+${EX}.)).r*255.;}
// how far the line to the sun clears everything, as a slope: below 0 it is cut, near 0 it grazes. Far things graze over a wide strip, near ones over a narrow one
float clear(vec3 P,int n,float s0,float s1,float t0){float m=.08,t=t0,dt=s0;for(int i=0;i<n;i++){float z=P.z+.2+t*hD.z;if(z>${CEIL}||m<-.08)break;m=min(m,(z-hAt(P.xy+hD.xy*t))/t);dt=s0+t*s1;t+=dt;}return m;}
`;
// ---- what is known about one point of the picture, in plain numbers that belong to no style
const SPOT=`
struct Spot{float sun;     // 1 the sun reaches it, 0 it does not; between: the soft edge, narrow near what throws the shade, wide far from it
 float sky;                // how much open sky it sees, 0..1
 float face;               // how squarely the sun meets a wall here, -1..1
 float bounce;             // how much of what it sees is wall with the sun on it, 0..1
 float far,deep,up;        // tiles from you, tiles below you, tiles above the foot of its wall
 float wall;               // 1 part of a wall, 0 ground; between: the rubble at its foot
 bool stands;};            // a thing that stands (its sun was asked at its own foot)
`;
// ---- the look, the one part that knows how the game is painted. Set Shade.look to another text before the engine starts to get another style.
// rag9: how far the edge of a shade may wander at this pixel. look9: turns a Spot into light. am light from all round, su the sun's, ndl how it falls, lit how sunny (0..1), hz share of haze
me.look=`
vec2 rag9(vec2 p){return q9>0?floor(vec2(vn(p/5.)+vn(p/2.3+7.)-1.,vn(p/6.+30.)+vn(p/2.1+3.)-1.)*3.+.5):vec2(0);}
float step9(float v,float n,float by){return min(1.,floor(clamp(v,0.,1.)*n+by*.95)/n);}
void look9(Spot h,vec2 p,inout vec3 am,inout vec3 su,inout float ndl,inout float lit,inout float hz){float by=bayer(p);vec3 cool=vec3(.86,.96,1.17);
 lit=step9(h.sun,4.,by);if(h.wall>0.){lit*=mix(1.,step9(smoothstep(-.02,.2,h.face),4.,by),h.wall);ndl=mix(ndl,clamp(floor(clamp(h.face,0.,1.)*7.+by*.7)/7.*1.2-.06,-.2,1.),h.wall);}
 float k=step9(smoothstep(.12,1.,h.sky),14.,by);
 vec3 b=su*vec3(1.05,.72,.5)*h.bounce*mix(.62,.18,h.wall)*hK*(1.-.5*lit);
 am=am*mix(cool,vec3(1),mix(1.,lit,min(1.,hK*1.5)))*(h.stands?1.:mix(.55,1.04,k))+b;su*=mix(1.,lit,hK);
 hz=step9(min(.45,clamp(h.deep/12.,0.,1.)*.3+smoothstep(9.,34.,h.far)*.2+h.wall*smoothstep(3.,14.,h.up)*.07),16.,by);}
// light in the air. ar: how much of the air here has sun in it, hb: x how dusty it is, yz the way the light runs across the picture, w time
vec3 beam9(vec2 p,float ar,float lit,vec4 hb){vec2 n=vec2(-hb.z,hb.y);float q=dot(p,n),l=dot(p,hb.yz);float v=vn(vec2(q/31.,l/900.+hb.w*.013))*.6+vn(vec2(q/11.+40.,l/500.-hb.w*.02))*.4;
 float m=vn(p/vec2(70.,38.)+vec2(hb.w*.03,0.));v=smoothstep(.3,.72,v)*.75+.25;float b=ar*v*(.65+.7*m)*hb.x*mix(1.,.38,lit);b=(floor(b*26.+bayer(p)*.95))/26.;return vec3(1.05,.93,.76)*b;}
`;
const V0=`#version 300 es
precision highp float;precision highp int;
`,FULL=V0+`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const MAP=V0+PLACE+`out vec4 o;uniform vec2 org;uniform float px;uniform int n;uniform vec2 st;uniform int air;void main(){int k;float zz;vec2 f;vec3 P=place(org+gl_FragCoord.xy*px,k,zz,f);P.xy+=f;float a=0.,s=1.2;for(int i=0;i<air;i++){vec3 A=P+vec3(0.,s,s);float top=hAt(A.xy);if(A.z>top)a+=smoothstep(-.02,.02,clear(A,22,.8,.11,.3));s+=1.6+float(i)*.7*(6./float(air));}
 o=vec4(clamp(clear(P,n,st.x,st.y,k==1&&hD.y>-.05?2.6:k==0?.3+f.y*4.6:.3)*8.+.5,0.,1.),a/max(1.,float(air)),0,1);}`;
const SKYV=V0+PLACE+`out vec4 o;void main(){int k;float zz;vec2 f;vec3 P=place(gl_FragCoord.xy*8.,k,zz,f);P.xy+=f;float v=0.;vec2 b=vec2(0);for(int a=0;a<16;a++){float w=(float(a)+.5)*.392699;vec2 d=vec2(cos(w),sin(w));float h=0.,t=.55;for(int i=0;i<11;i++){h=max(h,(hAt(P.xy+d*t)-P.z)/t);t=t*1.38+.25;}float c=1./(1.+h*h);v+=c;b+=d*h*sqrt(c);}
 o=vec4(v/16.,b/16.*.5+.5+.002,1);}`;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error('shade: '+gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};
const tex=(w,h,four,lin,d)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,four?gl.RGBA8:gl.R8,w,h,0,four?gl.RGBA:gl.RED,gl.UNSIGNED_BYTE,d||null);const f=lin?gl.LINEAR:gl.NEAREST;for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
const fb=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f};
const put=(loc,t,i)=>{if(!loc)return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc,i)};
const start=()=>{gl=GL.cv.getContext('webgl2');PM=prog(FULL,MAP);PV=prog(FULL,SKYV);vao=gl.createVertexArray();no=tex(1,1,1,0,new Uint8Array(4))};
// ---- the land, read once
const has=()=>{const l=typeof G!=='undefined'&&G&&!G.deep&&G.land;return l&&l.wall&&l.face&&l.bank?l:null};
// the plan is made of square tiles, walls are not: at twice the size each spot takes the middle height of its surroundings, which rounds every corner just as the drawing of the edges does (start.js, line)
function worn(Z,W,H){const w=W*2,h=H*2,o=new Uint8Array(w*h),v=new Uint8Array(16),g=new Float32Array(16),T4=u=>[(1-u)/4,(2-u)/4,(1+u)/4,u/4],cx=(x,m)=>x<0?0:x>=m?m-1:x;
 for(let Y=-1;Y<H;Y++)for(let X=-1;X<W;X++){const a=Z[cx(Y,H)*W+cx(X,W)];let n=0,same=1;for(let q=-1;q<3;q++){const row=cx(Y+q,H)*W;for(let p=-1;p<3;p++)if((v[n++]=Z[row+cx(X+p,W)])!==a)same=0}
  for(let c=0;c<4;c++){const i=X*2+1+(c&1),j=Y*2+1+(c>>1);if(i<0||j<0||i>=w||j>=h)continue;if(same){o[j*w+i]=a;continue}
  const A=T4(clamp((c&1?.75:.25)+(vnoise(i/3.4,j/3.4)-.5)*.3)),B=T4(clamp((c>1?.75:.25)+(vnoise(i/3.4+50,j/3.4)-.5)*.3));for(let k=0;k<16;k++)g[k]=A[k&3]*B[k>>2];let left=.5,b=0;while(left>0){let m=-1;for(let k=0;k<16;k++)if(g[k]>0&&v[k]>m)m=v[k];if(m<0)break;b=m;for(let k=0;k<16;k++)if(v[k]===m){left-=g[k];g[k]=0}}o[j*w+i]=b}}return o}
function read(l){const{W,H,wall:w,face:F,bank:B}=l,A=new Uint8Array(W*H*4),h2=H+EX,Z=new Uint8Array(W*h2),got=new Uint8Array(W*h2),far=l.hz===undefined?l.v3&&H>350?14:0:l.hz;
 const foot=(x,y)=>{const f0=y+F[y*W+x];let s=0,n=0;for(let a=-4;a<5;a++){const X=x+a;if(X<0||X>=W)continue;for(let b=0;b<7;b++){const Y=y+(b&1?-(b+1>>1):b>>1),f=Y>=0&&Y<H&&F[Y*W+X];if(!f)continue;if(Math.abs(Y+f-f0)<5){const g=5-Math.abs(a);s+=(Y+f)*g;n+=g}break}}return n?s/n:f0};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,o=i*4;if(y<far){A[o+2]=255;continue}A[o]=w[i];{let u=0;if(!F[i])while(u<4&&!(F[i-u*W]))u++;if(u<4&&(F[i]||F[i-u*W]===1)){A[o+1]=F[i];A[o+2]=clamp(Math.round((foot(x,y-u)-y-F[i])*24)+128,21,250);if(F[i])continue}}const j=(y+w[i])*W+x;if(y+w[i]<h2){Z[j]=Math.max(Z[j],w[i]);got[j]=1}
  if(B[i]){A[o+2]=0;out:for(let k=0;k<3;k++)for(const[d,a,b]of[[1,1,0],[2,-1,0],[3,0,-1]]){const X=x+a*(k+1),Y=y+b*(k+1);if(X<0||Y<0||X>=W)continue;const q=Y*W+X;if(w[q]<w[i]&&!(F[q]&&!b)){A[o+2]=d+4*k;A[o+3]=w[q];break out}}}}
 // ground nobody can see, hidden behind what stands before it: as low as the ground it joins
 for(let x=0;x<W;x++){let p=-1;for(let y=0;y<=h2;y++){const j=y*W+x;if(y<h2&&!got[j])continue;if(y-p>1){const a=p<0?255:Z[p*W+x],b=y<h2?Z[j]:255,v=Math.min(a,b);for(let q=p+1;q<y;q++)Z[q*W+x]=v===255?0:v}p=y}}
 if(T)for(const k of['P','H','V'])gl.deleteTexture(T[k]);T={l,v:l.wallV||0,W,R:H,P:tex(W,H,1,0,A),H:tex(W*2,h2*2,0,1,worn(Z,W,h2)),V:tex(W*2,H*2,1,1)};
 T.A=A;T.Z=Z;T.h2=h2;const f=fb(T.V);gl.disable(gl.BLEND);gl.viewport(0,0,W*2,H*2);gl.useProgram(PV.p);gl.bindVertexArray(vao);common(PV.u);gl.drawArrays(gl.TRIANGLES,0,3);gl.deleteFramebuffer(f);if(M)M.sun=null;eyeH=null}
const common=u=>{put(u.hP,T.P,U.P);put(u.hH,T.H,U.H);if(u.hZ)gl.uniform2f(u.hZ,T.W,T.R);if(u.hD)gl.uniform3f(u.hD,me.S[0],me.S[1],me.S[2]);gl.activeTexture(gl.TEXTURE0)};
// ---- where the sun stands. North is not straight up in this picture: the long way of the ravine runs a little askew, so the far wall has the sun behind it early and in its face later
const smo=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
function sun(h){const s=G.land.ex&&G.land.ex.season,ys=typeof Weather!=='undefined'&&s&&s.T!==undefined?s.T/24/12%4:.2;let c=typeof Season!=='undefined'&&Season.clock?Season.clock(h):h;const day=c>=6&&c<=19.8;
 let dec=.408*Math.cos(((me.ys===undefined?ys:me.ys)-1.1)/4*TAU);if(!day)dec=-dec;const H0=Math.acos(clamp(-Math.tan(LAT)*Math.tan(dec),-1,1)),u=day?(c-6)/13.8:((c+24-19.8)%24)/10.2,A=H0*(2*u-1),sl=Math.sin(LAT),cl=Math.cos(LAT),sd=Math.sin(dec),cd=Math.cos(dec);
 const up=sl*sd+cl*cd*Math.cos(A),az=Math.atan2(-cd*Math.sin(A),sd*cl-cd*Math.cos(A)*sl)-TILT,el=Math.max(.087,Math.asin(clamp(up,-1,1)));return{day,up,el,x:Math.sin(az),y:-Math.cos(az),tan:Math.tan(el)}}
// before a frame is drawn: the light is set to where the sun really is, and the shade map is made anew if it has gone stale
function frame(e){live=0;const l=me.on&&e.sky?has():null;if(!l||me.bad)return;if(!gl)start();if(!T||T.l!==l||T.v!==(l.wallV||0)||T.W!==l.W)read(l);
 const s=sun(G.hour),flash=Math.abs(e.sunD[0]+e.sunS[0]*.6)>.05&&e.sunD[2]===.42;
 if(flash){const c=Math.hypot(...e.sunS)||1;s.x=-e.sunS[0]/c;s.y=-e.sunS[1]/c;s.tan=1/Math.max(.5,c);s.el=Math.atan(s.tan)}
 else{const g=smo(0,.075,s.up),w=s.day?1-smo(.05,.4,s.up):0,cot=Math.min(1.7,1/s.tan),lay=y=>Math.abs(y)>.24?y:clamp(y/.03,-1,1)*.24;
  if(s.day)e.ray*=.45;e.sunS=[-s.x*cot+GL.para[0]*.012,lay(-s.y*cot)+GL.para[1]*.008];e.sunD=[s.x*.62,s.y*.62,.42+.5*Math.sin(s.el)];e.sunC=e.sunC.map((v,i)=>v*g*(1+w*[.12,.03,-.03][i])*(s.day?[1.05,1.03,1][i]:1));if(!s.day)e.sunK*=g}
 me.S=[s.x,s.y,s.tan];me.sun=s;me.K=clamp(e.lightK===undefined?e.sunK:e.lightK);me.dust=.07+.36*Math.min(1,e.ray*1.3)+.35*Math.min(1,e.mist)+(s.day?.2*(1-smo(.1,.6,s.up)):0);cur={amb:e.amb,sunC:e.sunC,sunS:e.sunS};
 {const m=G.me,x=clamp(m.x|0,0,l.W-1),y=clamp((m.y-.1)|0,0,l.H-1),o=(y*l.W+x)*4,z=T.A[o]+T.A[o+1];eyeH=eyeH===null||Math.abs(eyeH-z)>20?z:eyeH+(z-eyeH)*.08;me.eye=[m.x,m.y+eyeH,eyeH]}
 map(e);live=1}
function map(e){const q=GL.q<1?0:typeof Pace!=='undefined'&&Pace.v&&Pace.v.map!==undefined?Pace.v.map:GL.q,px=q>1?2:4,pad=q>1?64:96,w=Math.ceil((GL.w+pad*2)/px/8)*8,h=Math.ceil((GL.h+pad*2)/px/8)*8,cx=Math.floor(e.cam[0]),cy=Math.floor(e.cam[1]);if(!M||M.w!==w||M.h!==h||M.px!==px){if(M){gl.deleteTexture(M.t);gl.deleteFramebuffer(M.f)}const t=tex(w,h,1,1);M={w,h,px,t,f:fb(t),sun:null,air:me.beam}}
 if(M.air!==me.beam){M.air=me.beam;M.sun=null}const S=me.S,sx=S[0]/S[2],sy=S[1]/S[2],out=!M.sun||cx<M.x||cy<M.y||cx+GL.w>M.x+w*px||cy+GL.h>M.y+h*px,turn=M.sun?Math.hypot(sx-M.sun[0],sy-M.sun[1])*190:99,now=performance.now();
 if(!out&&(turn<.7||turn<40&&now-M.at<(q?110:250)))return;M.x=Math.floor((cx-pad)/16)*16;M.y=Math.floor((cy-pad)/16)*16;M.sun=[sx,sy];M.at=now;me.runs++;
 gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,M.f);gl.viewport(0,0,w,h);gl.useProgram(PM.p);gl.bindVertexArray(vao);common(PM.u);gl.uniform2f(PM.u.org,M.x,M.y);gl.uniform1f(PM.u.px,px);gl.uniform1i(PM.u.n,q>1?64:40);gl.uniform1i(PM.u.air,me.beam>1?6:me.beam>0?3:0);gl.uniform2f(PM.u.st,q>1?.5:.8,q>1?.045:.07);gl.drawArrays(gl.TRIANGLES,0,3)}
// ---- what the drawing of the picture gets. Things that stand ask at their own foot, once per corner; what lies flat, the walls among it, asks point by point
const swap=(s,list)=>{for(const[a,b]of list){if(s.split(a).length!==2){console.warn('shade: the engine has changed, no wall shadows',a.slice(0,60));me.bad=1;return null}s=s.replace(a,()=>b)}return s};
const ADD={
 spv:s=>swap(s,[['void main(){vec2 q=vec2[6]',PLACE+`uniform float hK;uniform int hN;out float vK;\nvoid main0(){vec2 q=vec2[6]`]])+`
void main(){main0();vK=9.;if(hK>.001&&(mode<.5||mode>3.5)&&aTf.z<9e3){if(aTf.z>3e3)vK=8.;else{int k;float zz;vec2 f;vec3 P=place(aPos.xy-vec2(0,4),k,zz,f);P.xy+=f;P.x+=(vL.x-.5)*aPos.z*aTf.x*.028;P.y+=.3;if(hN>9)P.z+=(vH*aTf.y+aEx.y)/16.;vK=clamp(clear(P,hN,hN>30?.5:1.,hN>30?.045:.12,.3)/${PEN}+.5,0.,1.);}}}`,
 spf:s=>swap(s,[['void main(){','uniform float hK;in float vK;\nvoid main0(){']])+`
void main(){main0();if(hK>.001&&(mode<.5||mode>3.5))o0.a=vK>8.5?1.:vK>7.5?.97:clamp(vK,0.,1.)*.94;}`,
 comb:s=>swap(s,[['void main(){vec4 a=texture(gC,uv)',PLACE+`uniform sampler2D hM,hV;uniform float hK;uniform vec4 hO;uniform vec2 hS;uniform vec3 hE,hF;uniform vec4 hB;uniform float hH9;
`+SPOT+me.look+`
void main(){float lit9=1.,hz9=0.;vec4 a=texture(gC,uv)`],
 [' vec3 lit=am*ao+su*(.35+.65*ndl)',` if(hK>.001){bool sp9=g.a>.5;Spot h;h.sun=1.;h.sky=1.;h.face=-1.;h.bounce=0.;h.far=0.;h.deep=0.;h.up=0.;h.wall=0.;h.stands=sp9&&a.a<.95;
  if(h.stands){h.sun=a.a/.94;h.face=1.;}
  else if(!sp9||a.a<.985){int k;float zz;vec2 of;vec3 P=place(p+.5,k,zz,of);vec4 V=texture(hV,(p+.5)/16./hZ);vec2 bl=V.gb*2.-1.;h.wall=k>0&&sp9?1.:0.;h.up=zz;
   vec2 w=p+.5+rag9(p);if(k==1&&sp9)w.x+=floor(zz*7.*sign(hD.x)+(vn(vec2(p.x/40.,p.y/7.))-.5)*22.+(vn(p/vec2(9.,3.)+60.)-.5)*9.);h.sun=clamp((texture(hM,(w-hO.xy)/hO.zw).r-.5)/8./${PEN}+.5,0.,1.);h.sky=V.r;vec3 S=normalize(hD);if(k<0){h.sun=h.sky=1.;}else{
   if(k==1&&sp9){vec2 ow=-bl;h.face=dot(normalize(vec3(ow.x*1.1+n.x*.95,max(.45,ow.y*1.5)*nz,.16-n.y*.8)),S);h.sky=min(1.,V.r*1.75);
    // its lowest part is rubble lying on the ground: it takes the light of the ground before it, and higher up the wall's own
    h.wall=smoothstep(.3,2.2,zz);if(h.wall<1.){vec2 g9=vec2(0.,(zz+.4)*16.);h.sun=mix(clamp((texture(hM,(w+g9-hO.xy)/hO.zw).r-.5)/8./${PEN}+.5,0.,1.),h.sun,h.wall);h.sky=mix(texture(hV,(p+.5+g9)/16./hZ).r,h.sky,h.wall);}
    vec2 q=(vec2(p.x+hS.x*zz*16.,p.y+zz*16.+hS.y*zz*16.)-cam+.5)/res;sh=q9>0&&zz<5.5&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&hS.y<0.?texture(gS,vec2(q.x,1.-q.y)).r:0.;}   // what stands before a wall throws its shadow up it
   else if(k==2&&sp9){h.face=dot(normalize(vec3(normalize(of+1e-4)*.9+n.xy*.6,.5)),S);sh=0.;}
   else if(sp9)sh=s.r;
   h.bounce=max(0.,-dot(bl,S.xy));h.far=length((P.xy-hE.xy)*vec2(.5,1.));h.deep=max(0.,hE.z-P.z);}}
  look9(h,p,am,su,ndl,lit9,hz9);}
 vec3 lit=am*ao+su*(.35+.65*ndl)`],
 [' // sunbeams:',` if(hz9>0.)c=mix(c,hF,hz9*hH9);
 // the air between you and the ground: where the sun gets through past the cliffs it shows as shafts, best seen against ground in the shade
 if(hB.x>.004){float ar=texture(hM,(p+.5-hO.xy)/hO.zw).g;c+=beam9(p,ar,lit9,hB)*sunC;}
 // sunbeams:`],
 ['*b*fall*ray*(','*b*fall*ray*(.3+.7*lit9)*(']])};
const p0=GL.patch,u0=GL.uni,x0=GL.fx;
GL.patch=(k,s)=>{const t=p0?p0(k,s):s;if(!ADD[k])return t;const o=ADD[k](t);return o||t};
GL.uni=(k,g,u,H)=>{if(u0)u0(k,g,u,H);if(k==='out'||!u.hK)return;if(!gl)start();gl.uniform1f(u.hK,live?Math.max(.002,me.K):0);if(!live){for(const[n,i]of[['hP',U.P],['hH',U.H],['hM',U.M],['hV',U.V]])put(u[n],no,i);gl.activeTexture(gl.TEXTURE0);return}common(u);if(k==='sp'){gl.uniform1i(u.hN,GL.q>0?48:8);return}
 put(u.hM,M.t,U.M);put(u.hV,T.V,U.V);gl.activeTexture(gl.TEXTURE0);gl.uniform4f(u.hO,M.x,M.y,M.w*M.px,M.h*M.px);gl.uniform2f(u.hS,cur.sunS[0],cur.sunS[1]);{const dx=me.S[0],dy=me.S[1]-me.S[2],q=Math.hypot(dx,dy)||1;gl.uniform4f(u.hB,me.beam?me.dust*Math.min(1,me.K*1.2):0,dx/q,dy/q,H.time%4096);gl.uniform1f(u.hH9,me.haze?me.haze>1?1:.7:0)}gl.uniform3f(u.hE,...me.eye);gl.uniform3f(u.hF,...cur.amb.map((v,i)=>v*[.78,.86,1.05][i]+cur.sunC[i]*[.42,.4,.44][i]))};
GL.fx=(a,k,s,X,Y,o)=>{if(x0)x0(a,k,s,X,Y,o);if(live&&(o.par||(o.z||0)>=9e5))a[k-10]+=OFF*3;else if(live&&o.flat&&(o.z||0)<=-5e4)a[k-10]+=OFF};
const e0=GL.end;GL.end=e=>{try{frame(e)}catch(x){console.error('shade',x);me.on=false;live=0}return e0(e)};
// for the rest of the game: does the sun reach the ground at this tile now? true or false, true where there are no heights
const lit=(x,y)=>{const l=has();if(!l||!T||T.l!==l)return true;const i=(clamp(y|0,0,T.R-1)*T.W+clamp(x|0,0,T.W-1))*4,z0=T.A[i]+T.A[i+1],S=me.S;for(let t=.4,a=x,b=y+z0;t<140;t+=.5+t*.04){const z=z0+.2+t*S[2];if(z>CEIL)break;const X=(a+S[0]*t)|0,Y=(b+S[1]*t)|0;if(X<0||Y<0||X>=T.W||Y>=T.h2)break;if(T.Z[Y*T.W+X]>z)return false}return true};
Object.assign(me,{lit,sunAt:sun,has,read});return me})();
