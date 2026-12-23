'use strict';
// ---------- the trip. One long night in the room. Everything in it is made of the player's own garden: the real ground, the real plants, the real people.
// Trip.start({kind:'first'|'again',at:[x,y] of the kettle,gifts:[{sp,n}],onEnd}) takes over Game.frame until it is over, then calls onEnd({gift,kind,skipped,turn}).
// Drawn small on the game's own pixel grid: flat pieces of paper in space (Q), one shader for the far wall of each part, and the last picture kept to look into.
const Trip=(()=>{
const me={on:false,soft:false,skip:0,part:''};
const calm=()=>me.soft||typeof Weather!=='undefined'&&Weather.soft?1:0,qual=()=>GL.qForce!==undefined?GL.qForce:GL.q===undefined?2:GL.q;
const ez=t=>{t=clamp(t);return t*t*(3-2*t)},ezo=t=>1-Math.pow(1-clamp(t),3),band=(v,a,b)=>ez((v-a)/(b-a)),PI=Math.PI;
const V3=(a,b,c)=>[a,b,c],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},col=h=>hex(h).map(v=>v/255),mixA=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));

// ================= 1 words. All of them are in data/lore/room-talk.js (global ROOM). Nothing is written here
const RM=()=>typeof ROOM!=='undefined'&&ROOM||{},TR=()=>RM().trip||{},words=k=>TR()[k]||[],staffSays=at=>words('staff').filter(l=>l.at===at).map(l=>l.x),fill=(t,o)=>String(t||'').replace(/\{(\w+)\}/g,(m,k)=>o[k]===undefined?m:o[k]),SKIP='Hold Esc to wake';

// ================= 2 shaders
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`,FSV=HEAD+`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const COM=`
#define PI 3.14159265
float h21(vec2 p){p=mod(p,4096.);uvec2 q=uvec2(ivec2(p));uint h=q.x*374761393u^q.y*668265263u;h=(h^(h>>13))*1274126177u;return float(h^(h>>16))/4294967295.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float bayer(vec2 p){ivec2 q=ivec2(mod(p,4.));int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return(float(m[q.y*4+q.x])+.5)/16.;}
vec3 hue(vec3 c,float a){const vec3 k=vec3(.57735);float s=sin(a),o=cos(a);return c*o+cross(k,c)*s+k*dot(k,c)*(1.-o);}
`;
// flat pieces in space
const QV=HEAD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;layout(location=4)in vec4 a4;layout(location=5)in vec4 a5;layout(location=6)in vec4 a6;
uniform mat4 M;uniform vec3 eye,amb;uniform vec2 res;uniform float flat2;uniform vec4 L[8];uniform vec3 LC[8];
out vec2 q,vU;flat out vec4 vR,vF,vT,vB;flat out vec3 vL;out float vD;
void main(){q=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1))[gl_VertexID];
 vec3 p=a0.xyz+a1.xyz*(q.x-.5)+a2.xyz*q.y;vR=a3;vT=a4;vB=a6;vU=a3.xy+(a4.w<.5?vec2(q.x,1.-q.y):q)*a3.zw;
 vec3 n=normalize(cross(a2.xyz,a1.xyz)+1e-9),c=a0.xyz+a2.xyz*.5;float fc=1.;if(flat2<.5?dot(n,eye-c)<0.:n.z>.001){n=-n;fc=-1.;}
 float sh=1.;if(a5.y>.5){float l=dot(n,normalize(vec3(-.45,.75,-.5)));sh=.62+.2*floor((l*.5+.5)*3.99);}
 vL=amb;for(int i=0;i<8;i++)if(L[i].w>0.){float d=length(L[i].xyz-c)/L[i].w;if(d<1.)vL+=LC[i]*(1.-d)*(1.-d);}vL*=sh;
 vF=vec4(a5.x,a5.y*fc,a5.z,a5.w);
 if(flat2>.5){vec2 s=floor(p.xy+.5);gl_Position=vec4(s/res*2.-1.,clamp(p.z/2000.,-.99,.99),1.);vD=0.;}
 else{gl_Position=M*vec4(p,1.);vD=gl_Position.w;gl_Position.z-=a1.w*gl_Position.w*.001;}
 vB.a=a2.w;}`;
const QF=HEAD+COM+`in vec2 q,vU;flat in vec4 vR,vF,vT,vB;flat in vec3 vL;in float vD;uniform sampler2D aT,sT,hT,iT;uniform vec2 res;uniform vec4 fog;uniform vec2 fogR;uniform int q9;uniform float hueI;out vec4 o;
void main(){int T=int(vT.w+.5),m=int(vF.z+.5);
 if(m==1){vec2 d=q-.5;if(dot(d,d)>.25)discard;}else if(m==2&&abs(q.x-.5)>(1.-q.y)*.5+.02)discard;else if(m==3&&q.x+q.y>1.)discard;else if(m==4&&q.x+q.y<1.)discard;
 if(vB.a<.99&&bayer(gl_FragCoord.xy)>vB.a)discard;
 vec3 c;float e=0.;
 if(T==0){vec4 lim=vec4(min(vR.x,vR.x+vR.z),min(vR.y,vR.y+vR.w),max(vR.x,vR.x+vR.z)-1.,max(vR.y,vR.y+vR.w)-1.);vec2 fw=fwidth(vU);float k=max(fw.x,fw.y);
  if(k>1.35){vec4 s=vec4(0);float n=0.;int N=q9>1&&k>2.6?3:2;for(int y=0;y<N;y++)for(int x=0;x<N;x++){vec2 u=vU+((vec2(x,y)+.5)/float(N)-.5)*fw;vec4 t=texelFetch(aT,ivec2(clamp(floor(u),lim.xy,lim.zw)),0);if(t.a>.3){s+=vec4(t.rgb,t.a);n+=1.;}}if(n<float(N*N)*.4)discard;c=s.rgb/n;e=max(0.,s.a/n*2.-1.);}
  else{vec4 t=texelFetch(aT,ivec2(clamp(floor(vU),lim.xy,lim.zw)),0);if(t.a<.3)discard;c=t.rgb;e=max(0.,t.a*2.-1.);}}
 else if(T==1)c=texelFetch(sT,ivec2(clamp(vU,vec2(0),res-1.)),0).rgb;
 else if(T==2)c=texelFetch(hT,ivec2(clamp(vU,vec2(0),res-1.)),0).rgb;
 else if(T==3){vec2 fw=fwidth(vU)*.25;c=vec3(0);for(int i=0;i<4;i++){vec2 u=vU+vec2(i&1,i>>1)*2.*fw-fw;u=abs(u);u=res-1.-abs(res-1.-u);c+=texelFetch(iT,ivec2(clamp(u,vec2(0),res-1.)),0).rgb;}c=hue(c*.25,hueI);}
 else c=vec3(1);
 if(vF.y<-.5)c=vB.rgb;else c*=vT.rgb;
 float g=vF.x+e;c=c*max(vL,vec3(min(g,1.)))+c*max(0.,g-1.);
 if(fog.a>0.&&vD>0.&&vF.w<.5){float f=clamp((vD-fogR.x)/(fogR.y-fogR.x),0.,1.);f=floor(f*9.+bayer(gl_FragCoord.xy))/9.;c=mix(c,fog.rgb,min(1.,f)*fog.a);}
 o=vec4(c,1);}`;
// what stands behind the pieces: k 0 sky over the garden, 1 tunnel, 2 the room, 3 behind the shelves
const HYP=`
// a plane where every tile is the same size, although it does not look it. p sides, q round each corner
vec4 hyp(vec2 z,float p,float q,int N){float sp=sin(PI/p),cq=cos(PI/q),d=sqrt(cq*cq/(cq*cq-sp*sp)),r2=d*d-1.,k=1.,n=0.;
 for(int i=0;i<N;i++){float a=atan(z.y,z.x),s=PI/p;a=abs(mod(a+s,2.*s)-s);z=length(z)*vec2(cos(a),sin(a));vec2 w=z-vec2(d,0.);float l=dot(w,w);if(l>=r2)break;k*=r2/l;z=vec2(d,0.)+w*(r2/l);n+=1.;}
 return vec4(z,k,n);}
`;
const BG=HEAD+COM+HYP+`in vec2 uv;out vec4 o;uniform vec2 res;uniform float time,tan0,sq;uniform int k9,q9;uniform vec3 eye,X,Y,Z,P[8];uniform vec4 A,B,C,mob,pr[2];uniform sampler2D aT,sT,iT;uniform vec3 rc[28];uniform vec2 aS;
vec3 snap(vec2 p){vec2 q=abs(mod(p,2.)-1.);return texture(sT,q*.9+.05).rgb;}
vec3 plant(vec2 z,vec4 r,vec3 under,float size){vec2 u=vec2(z.y*.95+.5,1.-z.x);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.||size>.22)return under;vec4 t=texelFetch(aT,ivec2(r.xy+u*r.zw),0);return t.a>.3?t.rgb*1.05:under;}
void main(){vec2 px=floor(uv*res);vec2 s=(px+.5)/res*2.-1.;float by=bayer(px);vec3 d=normalize(Z+X*s.x*tan0*res.x/res.y+Y*s.y*tan0);vec3 c=vec3(0);
 if(k9==0){ // paper sky, in bands, with a slow sun
  float h=d.y*.5+.5,b=floor((h*7.+by*.7+A.y))/7.;c=mix(P[0],P[1],clamp(b*1.5,0.,1.));c=mix(c,P[2],clamp(b*2.-1.,0.,1.));
  vec2 e0=vec2(d.x,d.y-.04)/max(.15,d.z);float a=atan(d.x,d.z),r0=length(e0),an=atan(e0.y,e0.x)+time*.012,fan=step(.5,fract(an*14./(2.*PI)+.35*step(.5,fract(r0*2.2-time*.02))));if(d.z>0.){c*=1.+.09*(fan-.5)*2.*smoothstep(.12,.3,r0);float su=floor((.34-r0)*22.+by*.6);if(su>=0.)c=mix(c,P[3],.35+.09*min(5.,su));}
  if(A.x>0.){vec2 e=vec2(a,asin(clamp(d.y,-1.,1.)));vec3 g=snap(e*vec2(1.6,1.6)+vec2(time*.004,0));c=mix(c,g*.55,A.x*.25*step(by,.8));}}
 else if(k9==1){ // inside the tube. The skin is the garden's own ground, folded into a ring until it agrees with itself
  float Rr=A.x;vec2 o2=eye.xy;float a=dot(d.xy,d.xy),b=dot(o2,d.xy),cc=dot(o2,o2)-Rr*Rr;float t=(-b+sqrt(max(0.,b*b-a*cc)))/max(a,1e-5);vec3 h=eye+d*t;float z=h.z,far=clamp(t/A.y,0.,1.);
  float n=A.w,tw=sin(z*.045+A.z*.1)*.7+z*B.x,an=atan(h.y,h.x)+tw,sec=2.*PI/n,f=abs(mod(an,sec)-sec*.5)/sec*2.;
  float ring=z/B.y,ri=floor(ring),rf=ring-ri;vec3 rcol=rc[int(clamp(ri-B.z,0.,27.))],rn=rc[int(clamp(ri-B.z+1.,0.,27.))];
  float zz=abs(fract(z*.09)-.5)*2.;vec2 g=vec2(f*.085+.08+.7*h21(vec2(floor(z*.09),3.)),zz*.42+.29);vec3 gr=texture(sT,g).rgb;float lu=dot(gr,vec3(.3,.6,.1));
  // folds of the paper: a zigzag that slides past
  float zg=abs(fract(rf*2.+f*.5)-.5)*2.,pl=step(.5,fract(rf*2.+f*.5))*.5+.5;
  vec3 k=mix(rcol,rn,smoothstep(.35,.65,rf+by*.12));k*=.34+.3*smoothstep(26.,8.,t);c=mix(gr*(k+.12)*1.5,k*(.2+lu*1.5),.55)*(.55+.45*pl);
  float ln=min(abs(f-1.),abs(f))*Rr;if(ln<.035*max(1.,t*.18))c=k*1.35;if(zg<.07)c*=.5;
  // eyes used to small lights: dots at every knot of the net
  float w=length(vec2((f-.5)*1.6,(rf-.5)*2.2));float pet=abs(sin(atan((rf-.5)*2.2,(f-.5)*1.6)*3.+z));if(w<.28+.13*pet&&w>.2)c=mix(c,k*1.7,.8);
  float fo=floor(pow(far,.75)*10.+by)/10.;c=mix(c*1.05,P[0],min(1.,fo));
  if(t>A.y*.98||a<1e-4)c=P[0];float q=length(d.xy)/max(d.z,1e-3);if(d.z>0.){float gl=B.w/max(.02,q);c+=P[1]*floor(min(1.,gl*gl)*6.+by*.8)/6.;}}
 else if(k9==2){ // the room: round, a wall that thinks, a carpet with no edge
  float R=A.x,H=A.y;vec3 h;int part=0;float t=1e9;if(d.y<0.){t=-eye.y/d.y;h=eye+d*t;if(dot(h.xz,h.xz)<R*R)part=1;}
  if(part==0){float a=dot(d.xz,d.xz),b=dot(eye.xz,d.xz),cc=dot(eye.xz,eye.xz)-R*R;t=(-b+sqrt(max(0.,b*b-a*cc)))/a;h=eye+d*t;if(h.y>H){part=2;vec3 e=eye-vec3(0,H,0);vec3 v=vec3(1,1.35,1);vec3 e2=e*v,d2=d*v;float aa=dot(d2,d2),bb=dot(e2,d2),c2=dot(e2,e2)-R*R;t=(-bb+sqrt(max(0.,bb*bb-aa*c2)))/aa;h=eye+d*t;}}
  if(part==1){vec2 z=h.xz/R;float w0=length(z);vec2 zz=z*.985;
   vec2 al=mob.xy,be=mob.zw;vec2 nu=vec2(al.x*zz.x-al.y*zz.y,al.x*zz.y+al.y*zz.x)+be,de=vec2(be.x*zz.x+be.y*zz.y,be.x*zz.y-be.y*zz.x)+vec2(al.x,-al.y);float dd=dot(de,de);vec2 w=vec2(nu.x*de.x+nu.y*de.y,nu.y*de.x-nu.x*de.y)/dd;
   vec4 f=hyp(w,B.x,B.y,q9>1?22:q9>0?14:9);float foot=t*tan0*2./res.y/max(.12,-d.y)/R*f.z/max(dd,.02);
   float r=length(f.xy),odd=mod(f.w,2.);vec3 c1=odd>.5?P[2]:P[3];c=mod(floor(r*9.-time*B.z+f.w*.5),4.)<1.?c1*.82:c1;
   vec2 g=f.xy;float e=abs(length(g-vec2(sqrt(1.+C.x),0.))-sqrt(C.x));
   float arc=abs(r-.34),ray=abs(g.y);if(foot<.09){if(arc<max(.02,foot))c=P[1];if(r>.36&&ray<max(.014,foot*.8))c=mix(c,P[4],.85);float pe=abs(g.y-.09*sin(clamp((r-.36)*5.,0.,PI)));if(r>.36&&pe<max(.012,foot*.8))c=P[1];
     c=plant(g*2.7+vec2(.06,0.),odd>.5?pr[0]:pr[1],c,foot*2.);}
   else c=mix(P[2],P[3],.5);
   if(e<max(.022,foot*1.1))c=P[0];
   // the shine of a floor nobody has walked on
   float edge=smoothstep(.9,1.,w0);c=mix(c,P[5]*.8,floor(edge*4.+by)/4.);c*=.9+.12*vn(h.xz*.5);}
  else if(part==0){float a=atan(h.x,h.z),x=a*R;float na=C.y,sa=2.*PI/na,da=mod(a+sa*.5,sa)-sa*.5,di=floor((a+sa*.5)/sa),dx=da*R;float top=H*.62;float arch=h.y<top?abs(dx):length(vec2(dx,h.y-top));
   if(arch<1.5){ // doorways. Through each one is this room
    vec2 u=vec2(dx/3.+.5,h.y/(top+1.5));vec3 inn=texture(iT,vec2(.5+(u.x-.5)*.62*(mod(di,2.)<.5?-1.:1.),.12+u.y*.74)).rgb;c=mix(inn*.82,P[5]*.35,arch>1.3?1.:.12);if(arch>1.42)c=P[1];}
   else{float S=C.z;vec2 g=vec2(x,h.y)/S;vec2 id=floor(g),f=fract(g)-.5;id.x=mod(id.x,floor(2.*PI*R/S+.5));
    // each piece turns a quarter now and then. A turn is caught by its neighbours, so a thought crosses the wall
    float wv=time*C.w+h21(id)*.55-length(vec2(mod(x-B.w*R+PI*R,2.*PI*R)-PI*R,h.y-2.))*.09,st=floor(wv),u=smoothstep(0.,.28,wv-st),r0=floor(h21(id+7.)*2.)+st+u,an=r0*PI*.5;float cs=cos(an),sn=sin(an);vec2 r=mat2(cs,-sn,sn,cs)*f;
    float px1=t*tan0*2./res.y/S,wd=max(.115,px1*1.1),a1=abs(length(r-.5)-.5),a2=abs(length(r+.5)-.5),a3=min(a1,a2);float ti=mod(st+h21(id+3.)*4.,4.);
    float side=step(length(r-.5),.5)+step(length(r+.5),.5);c=mix(P[5],P[6],step(.5,mod(id.x+id.y+floor(r0+.5)+side,2.))*.8);
    vec3 lc=ti<1.?P[1]:ti<2.?P[2]:ti<3.?P[3]:P[4];if(a3<wd)c=lc;else if(a3<wd+max(.05,px1))c=P[0]*1.3+.12;
    // minutes: twelve small ticks and one hand
    float rr=length(f);if(px1<.05&&rr<.17){c=P[6];float ha=atan(f.x,f.y),tk=wv*2.*PI;if(rr>.12)c=P[1];else if(abs(sin(ha-tk))*rr<.03&&cos(ha-tk)>0.)c=P[0];}
    if(u<1.&&u>0.)c*=1.07;}
   float yy=h.y;if(yy<.42)c=yy>.34?P[1]:P[4]*.8;if(yy>H-.5)c=yy>H-.38&&yy<H-.12?(mod(floor(x*1.2),2.)<1.?P[4]:P[1]):P[0]*1.2;}
  else{ // the roof: your own ground, twelve times
   vec3 n=normalize(h-vec3(0,H,0));float an=atan(n.x,n.z)+time*.02,ra=acos(clamp(n.y*1.0,0.,1.))/(PI*.5),sec=PI/6.,f=abs(mod(an,sec*2.)-sec);vec2 g=vec2(cos(f),sin(f))*ra;vec3 k=texture(sT,vec2(.18+g.x*.5+.06*sin(time*.05),.2+g.y*.9+.08*cos(time*.037))).rgb;float l=floor(dot(k,vec3(.35,.55,.1))*6.+by*.9)/6.;
   c=mix(P[4]*.55,P[5],clamp(l*1.35,0.,1.));c=mix(c,k*1.1,.45);float ri=abs(fract(ra*4.-.02)-.5);if(ri>.47)c=P[1];if(f<.02/max(ra,.05)&&ra>.25)c=P[1];if(ra<.25){float e=abs(ra-.24);c=e<.012?P[1]:texture(iT,vec2(.5)+n.xz*vec2(1.3,-1.3)).rgb;}}
  c*=A.z;}
 else{ // behind the shelves: more shelves, and behind those
  c=P[0];for(int i=0;i<3;i++){float k=.16+.17*float(i);vec2 g=px+A.xy*k+vec2(0,float(i)*13.);vec2 S=vec2(34.,40.)*(.5+.32*float(i));vec2 id=floor(g/S),f=g-id*S;float slide=0.;vec3 cc=mix(P[0],P[1],.22+.2*float(i));if(f.y<2.+float(i)||f.x<1.+float(i))c=cc*1.25;else if(h21(id+float(i)*31.)>.42){vec2 q=f/S-vec2(.5,.12);float hh=h21(id+5.),top=.25+hh*.45;float w=.12+.2*h21(id+9.);float bl=vn(vec2(q.x*9.+id.x*7.,q.y*7.+id.y*3.));if(q.y>0.&&q.y<top&&abs(q.x)<w*(.35+bl)*(q.y>top*.35?1.:.25))c=cc*(.9+.35*bl);}}
  float l=smoothstep(1.,.1,length((px/res-vec2(.5,.45))*vec2(1.1,1.)));c*=.6+.6*floor(l*5.+by)/5.;}
 o=vec4(c,1);}`;
// the game's own picture, bent (steam and waking). It is put back under the game's own glow
const STEAM=HEAD+COM+`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 res,cam,at;uniform float time,k,agree,right,soft;
void main(){vec2 p=floor(uv*res);p.y=res.y-1.-p.y;vec2 w=p+cam-at;float r=length(w*vec2(1.,1.35));
 // the ground starts agreeing with itself: a tile of what is really there, mirrored outward
 float R=agree*430.,in1=step(r+vn(floor((p+cam)/16.)*.9)*46.,R);vec2 S=vec2(48.,48.);vec2 g=w+S*.5,id=floor(g/S),f=g-id*S;f=mix(f,S-1.-f,mod(abs(id),2.));vec2 src=p;
 float reach=clamp((R-r)/160.,0.,1.);if(in1>.5&&r>17.){vec2 aim=f-S*.5+at-cam+vec2(0.,74.);if(f.x+f.y>S.x)aim=(S-1.-f.yx)-S*.5+at-cam+vec2(0.,74.);float pick=h21(id+3.);src=pick<reach*1.05?aim:p;}
 // warm air over the kettle
 vec2 v=w;float up=clamp(-v.y/150.,0.,1.);float heat=k*(1.-soft*.7)*exp(-abs(v.x)/(16.+up*70.))*step(v.y,4.)*(1.-up*.5);src.x+=floor(sin(v.y*.16+time*1.7)*3.*heat+.5);
 vec2 u=(clamp(src,vec2(0),res-1.)+.5)/res;u.y=1.-u.y;vec3 c=texture(t,u).rgb;
 // half a step too right: every colour goes to the nearest full one
 float l=dot(c,vec3(.3,.59,.11));vec3 q=c/max(l,.03);q=pow(max(q,0.),vec3(1.+right*.55));vec3 c2=q/max(dot(q,vec3(.3,.59,.11)),.05)*l;float ls=floor(l*9.+bayer(p)*.9)/9.;c=mix(c,c2*(ls+.05)/max(l,.05),right*step(r,R*1.25+60.));
 // steam that does not stop. It curls into two halves that match
 if(k>0.&&v.y<2.){float h=-v.y,sw=6.+h*.17+sin(h*.03+time*.3)*4.;float ax=abs(v.x);vec2 s=vec2(ax,h-time*26.);float n=vn(s/vec2(9.,17.))*.6+vn(s/vec2(4.,8.)+9.)*.4;float ca=abs(ax-(5.+h*.13)*(1.+sin(h*.07-time*.9)*.6));float line=1.-smoothstep(1.,3.2+h*.01,ca);float body=smoothstep(sw*1.35,sw*.2,ax)*smoothstep(.42,.62,n);float a=max(body*.75,line)*k*smoothstep(0.,10.,h)*(1.-smoothstep(120.+k*130.,190.+k*150.,h));a=floor(a*4.+bayer(p)*.9)/4.;c=mix(c,vec3(.93,.9,.86)*(l*.5+.62),min(.9,a));}
 o=vec4(c,1);}`;
const COPY=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D t;void main(){o=vec4(texture(t,uv).rgb,1);}`;
const DOWN=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0);for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2)s+=texture(t,uv+vec2(x,y)*px).rgb;s*=.25;float m=max(s.r,max(s.g,s.b));o=vec4(s*smoothstep(.72,1.1,m),1);}`;
const BLUR=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=texture(t,uv).rgb*.227;float w[4]=float[4](.194,.121,.054,.016);for(int i=0;i<4;i++){vec2 d=px*(float(i)+1.)*1.35;s+=(texture(t,uv+d).rgb+texture(t,uv-d).rgb)*w[i];}o=vec4(s,1);}`;
const OUT=HEAD+COM+`in vec2 uv;out vec4 o;uniform sampler2D t,b;uniform vec2 res,scr;uniform float scale,fade,vig,hu,glow;uniform vec3 fadeC;
void main(){vec2 p=uv*scr/scale;vec2 u=(floor(p)+.5)/res;vec3 c=texture(t,u).rgb;if(hu!=0.)c=hue(c,hu);c+=texture(b,p/res).rgb*glow;
 float pk=max(c.r,max(c.g,c.b));if(pk>.78){float k=.78+(1.-exp(-(pk-.78)*1.7))*.3;c*=k/pk;}
 c=max(c-.012,0.)*1.02;c=mix(c,c*c*(3.-2.*c),.4);vec2 v=uv-.5;c*=1.-vig*smoothstep(.25,.95,dot(v,v)*2.1);c=mix(c,fadeC,fade);o=vec4(max(c,vec3(0)),1);}`;

// ================= 3 the small engine
let gl,P=null,F=null,vao,vbo,nQ=0;const SZ=28,MAXQ=9000,qb=new Float32Array(MAXQ*SZ);
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error('trip shader: '+gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return{p,u}};
const tex=(w,h,lin)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,lin?gl.LINEAR:gl.NEAREST],[gl.TEXTURE_MAG_FILTER,lin?gl.LINEAR:gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
const target=(w,h,lin,depth)=>{const t=tex(w,h,lin),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let r=null;if(depth){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}return{t,f,w,h,r}};
const free=o=>{if(!o)return;gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f);o.r&&gl.deleteRenderbuffer(o.r)};
const bind=(u,t,i)=>{if(u===undefined)return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i)};
let W=0,H=0;
function engine(){gl=GL.cv.getContext('webgl2');if(!P){P={q:prog(QV,QF),bg:prog(FSV,BG),st:prog(FSV,STEAM),cp:prog(FSV,COPY),dn:prog(FSV,DOWN),bl:prog(FSV,BLUR),out:prog(FSV,OUT)};vao=gl.createVertexArray();gl.bindVertexArray(vao);vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,qb.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<7;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,SZ*4,i*16);gl.vertexAttribDivisor(i,1)}}size()}
function size(){if(F&&W===GL.w&&H===GL.h)return;W=GL.w;H=GL.h;const o=F;F={a:[target(W,H,0,1),target(W,H,0,1)],i:0,snap:target(W,H),hold:target(W,H),inn:[target(W,H,0,1),target(W,H,0,1)],ii:0,half:target(W>>1,H>>1),g:[target(W>>2,H>>2,1),target(W>>2,H>>2,1)]};if(o){pass(P.cp,F.snap);bind(P.cp.u.t,o.snap.t,0);gl.drawArrays(gl.TRIANGLES,0,3);for(const k of['snap','hold','half'])free(o[k]);for(const k of['a','inn','g'])o[k].forEach(free);for(const n in A.s)if(A.s[n].fresh)0}}
function drop(){if(!F)return;for(const k of['snap','hold','half'])free(F[k]);for(const k of['a','inn','g'])F[k].forEach(free);if(A.t)gl.deleteTexture(A.t);F=null;A.t=null;A.s={};A.d=null}
const pass=(p,o)=>{gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,o?o.f:null);gl.viewport(0,0,o?o.w:GL.cv.width,o?o.h:GL.cv.height);gl.useProgram(p.p);gl.bindVertexArray(GL.empty)};
// one picture sheet for the trip. alpha .5 = solid, 1 = solid and shining
const A={W:2048,H:1536,x:0,y:0,row:0,s:{},t:null,d:null,lo:1e9,hi:0,
 put(n,w,h,fn){if(this.s[n])return this.s[n];if(!this.d)this.d=new Uint8Array(this.W*this.H*4);if(this.x+w+1>this.W){this.x=0;this.y+=this.row+1;this.row=0}if(this.y+h>this.H)return this.s[n]=this.s.blot||{x:0,y:0,w:1,h:1};const X=this.x,Y=this.y,d=this.d,L=this.W;fn((x,y,c,e=0)=>{if(x<0||y<0||x>=w||y>=h)return;const k=((Y+(y|0))*L+X+(x|0))*4;d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=128+e*127});this.x+=w+1;this.row=Math.max(this.row,h);this.lo=Math.min(this.lo,Y);this.hi=Math.max(this.hi,Y+h);return this.s[n]={x:X,y:Y,w,h,n}},
 // a sprite of the game, cut to its own edge. cx = where its middle stands
 of(s){if(!s)return null;const n=s.raw?s.name:'g:'+s.name;if(this.s[n])return this.s[n];const c=s.raw?s.raw.c.data:Atlas.cx.getImageData(s.x,s.y,s.w,s.h).data,b=s.raw?s.raw.n.data:Atlas.nx.getImageData(s.x,s.y,s.w,s.h).data;let x0=s.w,x1=-1,y0=s.h,y1=-1;for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(c[(y*s.w+x)*4+3]>127){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(x1<0)return null;const w=x1-x0+1,h=y1-y0+1;let gl9=0;const r=this.put(n,w,h,p=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=((y+y0)*s.w+x+x0)*4;if(c[k+3]>127){const e=b[k+3]>0?b[k+2]/255*(255/Math.max(1,255)):0;p(x,y,[c[k],c[k+1],c[k+2]],e);gl9+=e}}});r.cx=(x0+x1+1)/2-s.w/2;r.under=s.h-1-y1;return r},
 raw(n,b){return b&&this.of({name:n,w:b.w,h:b.h,raw:b})},
 make(n,w,h,f,o){return this.s[n]||this.put(n,w,h,p=>{const q=new Sculpt(w,h,n.length*7+1);f(q);const b=q.bake(o||{});for(let i=0;i<w*h;i++)if(b.c.data[i*4+3])p(i%w,i/w|0,[b.c.data[i*4],b.c.data[i*4+1],b.c.data[i*4+2]],b.n.data[i*4+2]/255)})},
 up(){if(!this.d)return;if(!this.t){this.t=tex(this.W,this.H);this.lo=0;this.hi=this.H}if(this.hi<=this.lo)return;gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.bindTexture(gl.TEXTURE_2D,this.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,this.lo,this.W,this.hi-this.lo,gl.RGBA,gl.UNSIGNED_BYTE,this.d.subarray(this.lo*this.W*4,this.hi*this.W*4));this.lo=1e9;this.hi=0}};
// letters of the game's own type, as pixels
let tc=null;const type=(s,px=20)=>{const k=s+'|'+px;if(type.m.has(k))return type.m.get(k);tc=tc||document.createElement('canvas').getContext('2d',{willReadFrequently:true});const c=tc.canvas;tc.font=px+'px Pix';const w=Math.max(1,Math.ceil(tc.measureText(s).width)+2),h=px+4;c.width=w;c.height=h;tc.font=px+'px Pix';tc.textBaseline='alphabetic';tc.fillStyle='#fff';tc.fillText(s,1,Math.round(px*.82));const d=tc.getImageData(0,0,w,h).data,p=[];let x0=w,x1=0,y0=h,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>110){p.push([x,y]);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const r={p:p.map(q=>[q[0]-x0,q[1]-y0]),w:x1-x0+1,h:y1-y0+1};type.m.set(k,r);return r};type.m=new Map();
const W1=[1,1,1],INK=[.12,.1,.16];
// one piece: t 0 sheet, 1 garden, 2 held picture, 3 the picture inside, 4 plain. r = piece of the sheet or [x,y,w,h]
const Q=(t,r,x,y,z,rx,ry,rz,ux,uy,uz,o)=>{if(nQ>=MAXQ)return;o=o||NO;const k=nQ++*SZ,c=o.c||W1,b=o.b||INK;qb[k]=x;qb[k+1]=y;qb[k+2]=z;qb[k+3]=0;qb[k+4]=rx;qb[k+5]=ry;qb[k+6]=rz;qb[k+7]=o.near||0;qb[k+8]=ux;qb[k+9]=uy;qb[k+10]=uz;qb[k+11]=o.a===undefined?1:o.a;if(r){if(r.w){qb[k+12]=o.flip?r.x+r.w:r.x;qb[k+13]=r.y;qb[k+14]=o.flip?-r.w:r.w;qb[k+15]=r.h}else{qb[k+12]=r[0];qb[k+13]=r[1];qb[k+14]=r[2];qb[k+15]=r[3]}}else qb[k+12]=qb[k+13]=qb[k+14]=qb[k+15]=0;qb[k+16]=c[0];qb[k+17]=c[1];qb[k+18]=c[2];qb[k+19]=t;qb[k+20]=o.g||0;qb[k+21]=o.paper?1:0;qb[k+22]=o.m||0;qb[k+23]=o.nofog?1:0;qb[k+24]=b[0];qb[k+25]=b[1];qb[k+26]=b[2];qb[k+27]=0},NO={};
const cam={p:[0,3,-6],f:[0,0,1],u:[0,1,0],fov:.55,M:new Float32Array(16),X:0,Y:0,Z:0,look(){const Z=nrm(this.f),X=nrm(cross(this.u,Z)),Y=cross(Z,X),t=this.fov,a=W/H,n=.08,f=260,e=this.p;this.X=X;this.Y=Y;this.Z=Z;const sx=1/(t*a),sy=1/t,A9=(f+n)/(f-n),B9=-2*f*n/(f-n),ex=dot(X,e),ey=dot(Y,e),ez_=dot(Z,e);this.M.set([X[0]*sx,Y[0]*sy,Z[0]*A9,Z[0],X[1]*sx,Y[1]*sy,Z[1]*A9,Z[1],X[2]*sx,Y[2]*sy,Z[2]*A9,Z[2],-ex*sx,-ey*sy,-ez_*A9+B9,-ez_])}};
// the light and air of the part now showing
const air={amb:[1,1,1],fog:[0,0,0,0],r:[10,40],L:[],hue:0,vig:.35,glow:.5,outHue:0};
const flush=(o,flat)=>{if(!nQ)return;const p=P.q,u=p.u;gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.useProgram(p.p);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,qb.subarray(0,nQ*SZ));gl.uniformMatrix4fv(u.M,false,cam.M);gl.uniform3fv(u.eye,cam.p);gl.uniform2f(u.res,W,H);gl.uniform1f(u.flat2,flat?1:0);gl.uniform3fv(u.amb,flat===2?W1:air.amb);const l=new Float32Array(32),c=new Float32Array(24);if(flat!==2)air.L.slice(0,8).forEach((q,i)=>{l.set([q[0],q[1],q[2],q[3]],i*4);c.set(q[4],i*3)});gl.uniform4fv(u.L,l);gl.uniform3fv(u.LC,c);gl.uniform4fv(u.fog,flat===2?[0,0,0,0]:air.fog);gl.uniform2fv(u.fogR,air.r);gl.uniform1i(u.q9,qual());gl.uniform1f(u.hueI,air.hue);bind(u.aT,A.t,0);bind(u.sT,F.snap.t,1);bind(u.hT,F.hold.t,2);bind(u.iT,F.now_||F.inn[F.ii].t,3);gl.drawArraysInstanced(gl.TRIANGLES,0,6,nQ);nQ=0;gl.disable(gl.DEPTH_TEST)};
const PALS=new Float32Array(24);
// the far wall. set = {k,P:[8 colours],A,B,C,mob,pr,rc}
const behind=(o,s,inT)=>{const lo=qual()<1&&s.k!==0,d=lo?F.half:o,p=P.bg,u=p.u;pass(p,d);gl.uniform2f(u.res,d.w,d.h);gl.uniform1f(u.time,T%3600);gl.uniform1f(u.tan0,cam.fov);gl.uniform1i(u.k9,s.k);gl.uniform1i(u.q9,qual());gl.uniform3fv(u.eye,cam.p);gl.uniform3fv(u.X,cam.X);gl.uniform3fv(u.Y,cam.Y);gl.uniform3fv(u.Z,cam.Z);PALS.fill(0);s.P.forEach((c,i)=>PALS.set(c,i*3));gl.uniform3fv(u.P,PALS);for(const k of['A','B','C','mob'])gl.uniform4fv(u[k],s[k]||[0,0,0,0]);if(u.pr)gl.uniform4fv(u.pr,s.pr||[0,0,1,1,0,0,1,1]);if(s.rc)gl.uniform3fv(u.rc,s.rc);bind(u.aT,A.t,0);bind(u.sT,F.snap.t,1);bind(u.iT,inT||F.a[1-F.i].t,2);gl.drawArrays(gl.TRIANGLES,0,3);if(lo){pass(P.cp,o);bind(P.cp.u.t,F.half.t,0);gl.drawArrays(gl.TRIANGLES,0,3)}};
const wipe=(o,c)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,o.w,o.h);gl.clearColor(c?c[0]:0,c?c[1]:0,c?c[2]:0,1);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},wipeZ=o=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.clear(gl.DEPTH_BUFFER_BIT)};
const copy=(from,to)=>{pass(P.cp,to);bind(P.cp.u.t,from,0);gl.drawArrays(gl.TRIANGLES,0,3)};
const show=o=>{const q=qual();if(q>0){let p=P.dn;pass(p,F.g[0]);bind(p.u.t,o.t,0);gl.uniform2f(p.u.px,1/W,1/H);gl.drawArrays(gl.TRIANGLES,0,3);p=P.bl;for(let i=0;i<(q>1?2:1);i++){pass(p,F.g[1]);bind(p.u.t,F.g[0].t,0);gl.uniform2f(p.u.px,1/F.g[0].w,0);gl.drawArrays(gl.TRIANGLES,0,3);pass(p,F.g[0]);bind(p.u.t,F.g[1].t,0);gl.uniform2f(p.u.px,0,1/F.g[0].h);gl.drawArrays(gl.TRIANGLES,0,3)}}
 const p=P.out;pass(p,null);bind(p.u.t,o.t,0);bind(p.u.b,F.g[0].t,1);gl.uniform2f(p.u.res,W,H);gl.uniform2f(p.u.scr,GL.cv.width,GL.cv.height);gl.uniform1f(p.u.scale,GL.scale*GL.cv.width/innerWidth);gl.uniform1f(p.u.fade,fade.v);gl.uniform3fv(p.u.fadeC,fade.c);gl.uniform1f(p.u.vig,air.vig);gl.uniform1f(p.u.hu,air.outHue);gl.uniform1f(p.u.glow,q>0?air.glow:0);gl.drawArrays(gl.TRIANGLES,0,3)};

// ================= 4 what the night is made of: the save
let T=0,D=null; // D: everything gathered for this visit
const speciesArt=s=>{try{return A.of(plantSprite(s,2,1))}catch(e){return null}},dudArt=(id,s)=>{try{return A.of(Mutate.dudArt({id,sp:s?s.id:1},1))}catch(e){return null}};
const person=(k,dir,f,pose='')=>{const n='m:'+JSON.stringify([k.seed,k.skin,k.hair,k.hairC,k.top,k.topC,k.pantC,k.hat,k.body,k.age,k.v,k.extra,dir,f,pose]);if(A.s[n])return A.s[n];return A.raw(n,personArt(k,dir,f,pose))};
// slow work is spread over the frames of the first minutes
const work=[];const toil=ms=>{const t=performance.now();while(work.length&&performance.now()-t<ms){try{work.shift()()}catch(e){console.warn('trip',e)}}};
function gather(kind){const S_=(G.species||[]).filter(s=>s&&s.look),m=G.mu||{};D={kind,all:[],rng:new Rng((opt.visit||0)*977+(G.day||1)*31+S_.length)};
 // every plant in order of the day it came, failures where they fell
 const dl=[];for(const l of G.lands||[])for(const d of l.ex&&l.ex.duds||[])dl.push({dud:d.id,day:d.day,sp:SP(d.sp)});const seen=new Set(dl.map(d=>d.dud));let k=0;const cnt=m.duds||{};for(const id in cnt)if(!seen.has(id))dl.push({dud:id,day:Math.round(2+(G.day-3)*((k++*.618)%1)),sp:null});
 const L=[...S_.map(s=>({s,day:s.day||1})),...dl.map(d=>({...d}))].sort((a,b)=>a.day-b.day||(a.dud?1:0)-(b.dud?1:0));const uniq=new Set();
 for(const e of L){if(e.dud){const q=e.dud+'.'+Math.floor(e.day/6);if(uniq.has(q))continue;uniq.add(q)}e.make=()=>{if(!e.pic)e.pic=e.dud?dudArt(e.dud,e.sp):speciesArt(e.s);return e.pic};work.push(e.make);const q=e.dud&&typeof Mutate!=='undefined'&&Mutate.DUDS()[e.dud];e.name=e.dud?(q&&q.n||'It failed'):e.s.name||'';e.n=e.dud?cnt[e.dud]||1:0;const l=(e.s||e.sp||S_[0]).look;e.col=col(hsl(l.bloom===undefined?40:l.bloom,.62,.6));e.hue=l.bloom||0;D.all.push(e)}
 if(D.all.length>93){const keep=D.all.filter((e,i)=>i<2||e.dud||e.s.fate==='wild'||e.s.fate==='new'||i>D.all.length-6),rest=D.all.filter(e=>!keep.includes(e)),n=Math.max(0,93-keep.length);for(let i=0;i<n&&rest.length;i++)keep.push(rest.splice(Math.floor(hash2(i,5)*rest.length),1)[0]);D.all=keep.slice(0,110).sort((a,b)=>a.day-b.day)}
 D.first=D.all.find(e=>e.s&&e.s.id===1)||D.all[0];D.same=(m.out&&m.out[0]||0);
 const lk=typeof Family!=='undefined'&&Family.mine&&Family.mine()||G.look;D.look=lk;D.me=(dir,f)=>person(lk,dir,f);
 // four inks taken from the flowers that are yours
 const hs=[];for(const e of D.all.filter(e=>e.s&&(e.s.fate==='wild'||e.s.fate==='new')).concat(D.all))if(hs.length<4&&!hs.some(h=>Math.abs(((h-e.hue+540)%360)-180)<38))hs.push(e.hue);while(hs.length<4)hs.push((hs[hs.length-1]||30)+95);D.hues=hs}
// one picture of the garden as it is, without the things that stand on it, and a list of those things
const keepG=()=>({deep:G.deep,land:G.land,hour:G.hour,x:G.me.x,y:G.me.y,shot:Game.shot,cam:Game.cam,fade:Game.fade,demo:Game.demo,force:typeof Weather!=='undefined'?Weather.force:null,cardinal:GL.noFront}),backG=k=>{G.deep=k.deep;G.land=k.land;G.hour=k.hour;G.me.x=k.x;G.me.y=k.y;Game.shot=k.shot;Game.cam=k.cam;Game.fade=k.fade;Game.demo=k.demo;GL.noFront=k.cardinal;if(typeof Weather!=='undefined')Weather.force=k.force;GL.land=null};
let was=null; // the game's own draw and frame while we hold them
function capture(){const kp=keepG();let best=G.land,bp=-1;for(const l of G.lands||[]){const p=l.pop||0;if(p>bp){bp=p;best=l}}const l=best,c=l.home||l.pod,w=GL.w/TS,h=GL.h/TS;let b=[c[0]+.5,c[1]],bs=-1;
 for(let y=c[1]-12;y<=c[1]+12;y+=3)for(let x=c[0]-14;x<=c[0]+14;x+=3){if(x<w/2+1||y<h/2+1||x>l.W-w/2-1||y>l.H-h/2-1)continue;const kinds=new Set();let n=0;for(let j=y-h/2+2|0;j<y+h/2-1;j++)for(let i=x-w/2+1|0;i<x+w/2-1;i++){const q=l.live[j*l.W+i];if(q){n+=l.water[j*l.W+i]?0:1;kinds.add(q)}}const s=Math.min(n,260)+kinds.size*16-Math.hypot(x-c[0],y-c[1])*3;if(s>bs){bs=s;b=[x,y]}}
 const list=[],gs=GL.sprite;GL.sprite=(s,X,Y,o)=>{o=o||{};if(!s||o.me||o.canopy||(o.z||0)>=9e5||s.name&&/^(dot|dote|trip_p|wisp|glint)/.test(s.name))return;if(o.flat||s.h<13||(o.z!==undefined&&o.z<-8e4)){gs(s,X,Y,o);return}list.push([s,X,Y-(o.lift||0),o])};
 let ok=false;const grab=(g,e)=>{gl.disable(gl.BLEND);pass(P.cp,F.snap);bind(P.cp.u.t,e.data.o,0);gl.drawArrays(gl.TRIANGLES,0,3);ok=true;D.cam=e.cam.slice()};GL.hook.air.push(grab);
 try{G.deep=null;G.land=l;G.hour=14.4;Game.shot=b;Game.cam=null;Game.fade=0;GL.noFront=1;G.me.x=b[0];G.me.y=b[1];if(typeof Weather!=='undefined')Weather.force={rain:0,snow:0,cloud:.05,fog:0,dust:0,storm:0};for(let i=0;i<2;i++){list.length=0;was.draw.call(Game,.016)}}catch(e){console.warn('trip: no picture',e)}
 GL.sprite=gs;{const i=GL.hook.air.indexOf(grab);if(i>=0)GL.hook.air.splice(i,1)}backG(kp);
 D.up=[];const cx=D.cam?D.cam[0]:0,cy=D.cam?D.cam[1]:0;for(const[s,X,Y,o]of list){const a=A.of(s);if(!a)continue;const k=o.s||1;D.up.push({a,x:(X-cx-W/2)/TS+(o.flip?-1:1)*a.cx/TS*k,s:(H/2-(Y-cy))/TS,w:a.w*k/TS,h:a.h*k/TS,flip:o.flip,c:o.mul||W1,r:hash2(X|0,Y|0),plant:/^p\d|^p1d|^od/.test(s.name)?1:0})}D.up.sort((a,b)=>b.h-a.h);if(D.up.length>420)D.up.length=420}

// ================= 5 sound. Nothing here is a tune: paper, breath, glass, and the notes the plants already have
const snd=(n,o={})=>{if(!Juice.ac)return;const S=typeof Sound!=='undefined'&&Sound.on?Sound:null;if(S&&S.N&&S.N[n]&&S.f(n,{g:o.v===undefined?.5:o.v,pan:o.pan||0,lp:o.lp||0},{rate:o.rate||1,at:o.at||0}))return;Juice.noise({f:1800*(o.rate||1),to:700,d:.12,v:.05*(o.v||.5),at:o.at||0})};
const note=(k,o={})=>{if(!Juice.ac)return;const S=typeof Sound!=='undefined'&&Sound.on?Sound:null;if(S&&S.n(o.i||'kal',k,{g:1,pan:o.pan||0,lp:o.lp||0},{v:o.v||.2,at:o.at||0,oct:o.oct||1}))return;Juice.tone(Juice.note(k)*(o.oct||1),{t:'triangle',v:(o.v||.2)*.4,d:1.1,a:.02,r:1,at:o.at||0})};
const paper=(v=.4,pan=0,rate=1)=>{snd('shake',{v:v*.7,pan,rate:1.5*rate,lp:7000});snd('place',{v:v*.35,pan,rate:1.7*rate,at:.05})};
const glass=(k,pan=0,v=.06)=>{if(Juice.ac){Juice.tone(Juice.note(k)*4,{v,d:2.2,a:.03,r:1});Juice.tone(Juice.note(k)*4*2.76,{v:v*.35,d:1.1,a:.02,r:1})}};
const air_=(v=.1)=>{if(!Juice.ac)return;Juice.noise({ty:'lowpass',f:160,to:620,d:3.4,v:v*.8,q:.4});Juice.noise({ty:'lowpass',f:560,to:120,d:3.8,v:v*.5,q:.4,at:3})};
let brT=0;

// ================= 6 hands and feet
const K={},ms={x:.5,y:.5,down:false,hit:false};let act=false;
const kd=e=>{const k=e.key.toLowerCase();if(!e.repeat){K[k]=1;if(k==='e'||k===' '||k==='enter')act=true;if(k>='1'&&k<='4')K.num=+k}e.stopImmediatePropagation();if(['tab',' ','arrowup','arrowdown','escape'].includes(k))e.preventDefault()},ku=e=>{K[e.key.toLowerCase()]=0;keys[e.key.toLowerCase()]=0;e.stopImmediatePropagation()},mm=e=>{ms.x=e.clientX/innerWidth;ms.y=e.clientY/innerHeight;ms.moved=performance.now()},md=e=>{if(e.target&&e.target.closest&&e.target.closest('#tripask'))return;mm(e);if(Juice.wake)Juice.wake();ms.down=true;ms.hit=true;ms.t=performance.now();e.stopImmediatePropagation();e.preventDefault()},mu=e=>{ms.down=false;e.stopImmediatePropagation()},bl=()=>{for(const k in K)K[k]=0;ms.down=false};
const ears=[['keydown',kd],['keyup',ku],['mousemove',mm],['mousedown',md],['mouseup',mu],['wheel',e=>{e.stopImmediatePropagation()}],['blur',bl]];
const input=()=>{let x=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),y=(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0);if(!x&&!y&&ms.down&&performance.now()-ms.t>130){x=clamp((ms.x-.5)*4,-1,1);y=clamp((.62-ms.y)*4,-1,1);if(Math.hypot(x,y)<.25)x=y=0}if(me.walk){[x,y]=me.walk}const l=Math.hypot(x,y);return l>1?[x/l,y/l]:[x,y]};
// you, small, at the bottom of it all
const you={x:0,z:0,dir:1,flip:false,step:0,mv:0,vx:0,vz:0,walk(ix,iz,sp,dt){const a=1-Math.pow(.0004,dt);this.vx=lerp(this.vx,ix*sp,a);this.vz=lerp(this.vz,iz*sp,a);this.x+=this.vx*dt;this.z+=this.vz*dt;const v=Math.hypot(this.vx,this.vz);this.mv=v>.25?1:0;if(this.mv){const o=this.step|0;this.step+=v*dt*1.7;if((this.step|0)!==o&&(this.step|0)%2===0)snd(S&&S.foot||'step1',{v:1.4,rate:.8+rnd()*.15,lp:2600});if(Math.abs(this.vx)>Math.abs(this.vz)*1.1){this.dir=2;this.flip=this.vx<0}else this.dir=this.vz>0?1:0}else this.step=0;this.v=v},pic(d){const dir=d===undefined?this.dir:d;return D.me(dir,this.mv?1+(this.step|0)%4:0)}};

// ================= 7 the lines people say, on one strip of paper
const sayT={q:[],t:0,on:null,s:''};let strip=null;
const css='#tripsay{position:fixed;left:50%;top:34px;transform:translate(-50%,-14px) rotateX(-70deg);transform-origin:50% 0;opacity:0;transition:transform .5s cubic-bezier(.2,.9,.3,1),opacity .35s;max-width:min(760px,86vw);padding:9px 20px 11px;background:#fbf3df;color:#2b2330;font:27px/1.12 Pix,monospace;text-align:center;box-shadow:0 0 0 2px #2b2330,0 5px 0 0 #2b233055;z-index:40;pointer-events:none}#tripsay.on{transform:translate(-50%,0);opacity:1}#tripask{position:fixed;left:50%;top:150px;transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;align-items:center;z-index:41}#tripask button{font:25px/1.1 Pix,monospace;background:#2b2330;color:#fbf3df;border:0;padding:6px 18px 8px;box-shadow:0 0 0 2px #fbf3df88;cursor:pointer}#tripask button:before{content:attr(data-n);color:#d8a860;margin-right:12px}#tripask button:hover{background:#4a3a52}#tripskip{position:fixed;right:22px;bottom:18px;font:19px Pix,monospace;color:#fbf3df;opacity:0;transition:opacity .4s;z-index:40;pointer-events:none;text-shadow:0 1px 0 #2b2330,1px 0 0 #2b2330,-1px 0 0 #2b2330,0 -1px 0 #2b2330}#tripskip.on{opacity:.8}#tripskip i{display:block;height:3px;margin-top:3px;background:#fbf3df;width:0}';
function board(){if(!document.getElementById('tripcss')){const s=document.createElement('style');s.id='tripcss';s.textContent=css;document.head.append(s)}strip=document.createElement('div');strip.id='tripsay';const k=document.createElement('div');k.id='tripskip';k.innerHTML='<span></span><i></i>';k.firstChild.textContent=SKIP;document.body.append(strip,k);me.sk=k}
const line=(x,o={})=>{if(!x)return;if(Array.isArray(x)){x.forEach(q=>line(q,o));return}if(typeof x==='object')x=x.t||x.x||'';sayT.q.push({x:String(x),...o})},hush=()=>{sayT.q.length=0;if(sayT.on)sayT.t=Math.min(sayT.t,.15)},quiet=()=>!sayT.on&&!sayT.q.length;
const sayTick=dt=>{if(sayT.on){sayT.t-=dt;if(sayT.t<=0){sayT.on=null;strip.className='';sayT.gap=.45}}else if((sayT.gap=(sayT.gap||0)-dt)<=0&&sayT.q.length){const o=sayT.on=sayT.q.shift();strip.textContent=o.x;if(me.log)me.log.push([me.part,o.x]);strip.className='on';sayT.t=o.d||1.7+o.x.length*.058;if(!o.mute)talkSnd(o.x.length)}};
// the staff speak in small dry sounds: a page turned, a note or two
const talkSnd=n=>{const k=Math.min(9,3+n/9|0);for(let i=0;i<k;i++){const u=i*.105+rnd()*.03;snd('place',{v:.22,rate:1.9+rnd()*.7,at:u,pan:(rnd()-.5)*.5});if(i%3===0)note(5+(rnd()*5|0),{v:.07,at:u,pan:(rnd()-.5)*.4})}};

// ================= 8 the staff. A few sheets joined at the edges; the folds never stop looking for a better shape
const GLY=['.#.','###','#.#','##.','.##','#..','..#'],sheets=()=>{ // paper with writing on it: names, days and numbers from this very garden
 if(D.sheets)return D.sheets;const r=D.rng,txt=[];for(const e of D.all)txt.push(e.name+' '+e.day);txt.push('4011','03:14:07','300 x 50 x 30','No action','4:11','393');const out=[];const inks=[...D.hues.map(h=>hex(hsl(h,.5,.3))),[38,34,58]];
 for(let i=0;i<14;i++){const w=30,h=30,ink=inks[i%5],bg=[[250,243,224],[244,232,206],[252,248,238],[238,226,214]][i%4],num=i%4===3;out.push(A.put('sheet'+i,w,h,p=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=x<1||y<1||x>w-2||y>h-2;p(x,y,e?[52,40,58]:(x+y)%w===0&&i%3===0?bg.map(v=>v*.86):bg)}const n=num?1:2+i%2;for(let q=0;q<n;q++){const t=type(r.pick(txt),num?26:i%5===4?20:13),ox=r.int(Math.max(1,t.w-22)),oy=num?4:3+q*(h-6)/n;for(const[x,y]of t.p){const X=x-ox+2,Y=y+oy;if(X>1&&X<w-2&&Y>1&&Y<h-2)p(X,Y,ink)}}if(i%5===2)for(let q=0;q<5;q++)for(let x=3;x<w-3;x++)if((x*7+q*3)%11>2)p(x,4+q*5,mixA(bg,ink,.45))}))}return D.sheets=out};
const FANG=[0,.45,-.45,.8,-.8,1.05,-1.05,1.57,-1.57,2.09,-2.09,2.6];
class Folk{constructor(seed,o={}){const r=this.r=new Rng(seed*7331+11);this.seed=seed;this.x=o.x||0;this.z=o.z||0;this.y=o.y||0;this.s=o.s||1;this.yaw=0;this.tx=this.x;this.tz=this.z;this.wait=r.next()*1.5;this.go=0;this.fold=0;this.a=0;this.b=1;this.sp=.25+r.next()*.3;this.back=col(hsl(D.hues[r.int(4)]+r.range(-14,14),.5,.36+r.next()*.1));this.inkc=[1,1,1];const N=o.n||8+r.int(6);this.p=[];
  for(let i=0;i<N;i++){const tri=i>1&&r.chance(.45),q={p:-1,e:0,h:.42+r.next()*.42,w:.5+r.next()*.2,tri,s:r.int(14),k:r.next()};if(i){let g=0;do{q.p=i<3?i-1:r.int(i)}while((this.p[q.p].tri||this.p[q.p].kids>2)&&g++<20);const P_=this.p[q.p];q.e=i<3?0:r.pick([0,1,2].filter(e=>!(P_.used||[]).includes(e)))||0;(P_.used=P_.used||[]).push(q.e);P_.kids=(P_.kids||0)+1;q.w=q.e?P_.h:P_.w}this.p.push(q)}this.poses=[];for(let k=0;k<3;k++)this.pose()}
 pose(){const r=this.r;this.poses.push(this.p.map((q,i)=>i===0?r.range(-.12,.12):i<3?r.pick([.45,-.45,.8,-.8,0]):r.pick(FANG)));if(this.poses.length>3)this.poses.shift()}
 // dart, stand, look, dart
 tick(dt){const q=calm()?.55:1;this.fold+=dt*this.sp*q*(this.go>0?2.1:1);if(this.fold>=1){this.fold=0;this.pose();if(rnd()<.35&&!this.mute)paper(.12,clamp(this.x/6,-.8,.8),1.3)}
  const dx=this.tx-this.x,dz=this.tz-this.z,d=Math.hypot(dx,dz);if(this.go>0){this.go-=dt*q;const k=1-Math.pow(.002,dt*q);this.x+=dx*k;this.z+=dz*k;this.hop=Math.sin(clamp(1-this.go/.5)*PI)*.35*Math.min(1,d)}else{this.hop=0;this.wait-=dt*q;if(this.wait<=0){this.wait=.5+this.r.next()*2.2;if(d>.25){this.go=.5;snd('swing',{v:.12,rate:1.7+this.r.next()*.5,pan:clamp(this.x/6,-.8,.8)})}}}}
 draw(o={}){const u=ez(clamp(this.fold*1.7)),A0=this.poses[1],B0=this.poses[2],n=this.p.length,s=this.s*(o.s||1),cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),open=o.open===undefined?1:o.open;const F_=[];
  for(let i=0;i<n;i++){const q=this.p[i],del=clamp(u*1.6-q.k*.6),an=lerp(A0[i],B0[i],ez(del))*open+(1-open)*(i?2.9*(i%2?1:-1):0);let O,E,U;if(q.p<0){O=[this.x,this.y+(this.hop||0)+.02,this.z];E=[cy,0,-sy];U=[0,1,0];const fw=[sy,0,cy];U=nrm(add(mul(U,Math.cos(an)),fw,Math.sin(an)))}
   else{const P_=F_[q.p],w=P_.w,h=P_.h;let out;if(q.e===0){O=add(P_.O,P_.U,h);E=P_.E;out=P_.U}else if(q.e===1){O=add(add(P_.O,P_.E,w/2),P_.U,h/2);E=mul(P_.U,-1);out=P_.E}else{O=add(add(P_.O,P_.E,-w/2),P_.U,h/2);E=P_.U;out=mul(P_.E,-1)}const Nn=cross(E,out);U=add(mul(out,Math.cos(an)),Nn,Math.sin(an))}
   const w=q.w*s,h=q.h*s,sh=this.sh?this.sh[q.s%this.sh.length]:sheets()[q.s];F_.push({O,E,U,w,h});Q(0,sh,O[0],O[1],O[2],E[0]*w,E[1]*w,E[2]*w,U[0]*h,U[1]*h,U[2]*h,{paper:1,m:q.tri?2:0,b:this.back,g:o.g||0,near:o.near})}
  const t=F_[F_.length-1];this.hand=add(t.O,t.U,t.h);this.F_=F_;return F_}}
// a word and the thing it is. The same few hundred specks are both
const speck=(n,ic)=>{const k='w:'+n;if(speck.m.has(k))return speck.m.get(k);const name=String(n),t=type(name,20),a=t.p.map(p=>[(p[0]-t.w/2),(t.h/2-p[1])]);const l=name.toLowerCase(),I=typeof ICON!=='undefined'?ICON:{};const alias={bell:'bell2',light:'lens',watch:'watch',seed:'seed',knife:'blade',water:'can',boat:'cup',jar:'honey',clock:'watch',book:'journal'};const key=I[l]?l:alias[l];try{if(!ic&&key&&I[key])ic=A.of(icon(key))}catch(e){}if(!ic){const e=D.all[(name.length*7+name.charCodeAt(0))%D.all.length];ic=e.pic}
  const px=[];const st=Math.max(1,Math.ceil(Math.max(ic.w,ic.h)/24));for(let y=0;y<ic.h;y+=st)for(let x=0;x<ic.w;x+=st){const q=((ic.y+y)*A.W+ic.x+x)*4;if(A.d[q+3])px.push([(x-ic.w/2)/st,(ic.h/2-y)/st,[A.d[q]/255,A.d[q+1]/255,A.d[q+2]/255]])}
  const r=new Rng(name.length*91+7),N=Math.max(px.length,a.length);for(const L of[px,a])for(let i=L.length-1;i>0;i--){const j=r.int(i+1);[L[i],L[j]]=[L[j],L[i]]}const out=[];for(let i=0;i<N;i++){const p=px[i%px.length],w=a[i%a.length];out.push([w[0],w[1],p[0],p[1],p[2],r.next(),r.next()*TAU])}speck.m.set(k,out);return out};speck.m=new Map();
const drawWord=(n,x,y,z,k,s,ink,o={})=>{const X=cam.X,Y=cam.Y,L=speck(n,o.ic);for(const p of L){const u=ez(clamp(k*1.5-p[5]*.5)),b=Math.sin(u*PI)*(5+p[5]*7),a=p[6]+u*3,px=(lerp(p[0]*.9,p[2],u)+Math.cos(a)*b)*s,py=(lerp(p[1]*.9,p[3],u)+Math.sin(a)*b)*s,c=mixA(ink,p[4],clamp(u*1.3)),q=s*1.08;Q(4,null,x+X[0]*px+Y[0]*(py-q/2),y+X[1]*px+Y[1]*(py-q/2),z+X[2]*px+Y[2]*(py-q/2),X[0]*q,X[1]*q,X[2]*q,Y[0]*q,Y[1]*q,Y[2]*q,{c,near:1,g:o.g===undefined?.9:o.g})}};

// ================= 9 the parts
let S=null,opt={},fade={v:0,c:[.03,.02,.05]},held=null,picked=-1,late=0;
const SC={};
// from one part to the next the picture itself is folded away
const go=(n,o={})=>{sayT.q.length=0;sayT.on=null;sayT.gap=.5;if(strip)strip.className='';if(o.cp)copy(F.a[F.i].t,F.hold);if(o.fold!==0){held={t:0,d:o.d||(calm()?2.8:1.8),kind:o.kind||0};if(!o.have)copy(F.a[F.i].t,F.hold)}S=SC[n];me.part=n;S.t=0;S.init&&S.init(o);air_(.08)};
const foldAway=(o,dt)=>{if(!held)return;held.t+=dt/held.d;if(held.t>=1){held=null;return}wipeZ(o);const nx=qual()?20:12,ny=Math.round(nx*H/W),w=W/nx,h=H/ny,k=held.kind;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const cx=(i+.5)*w,cy=(j+.5)*h,dx=(i+.5)/nx-.5,dy=(j+.5)/ny-.5,r=k===1?1-Math.hypot(dx,dy)*1.35:k===2?dx+.5:Math.hypot(dx,dy)*1.35;for(const m of[3,4]){const u=ez((held.t*1.75-clamp(r)*.75-(m-3)*.07));if(u>=1)continue;const a=u*PI*.5,q=Math.cos(a),s=Math.sin(a),lt=1-.35*s,rc=[i*w,j*h,w,h],e=m===3?-1:1;// each half turns about its own upright side
   Q(2,rc,cx+e*w*(1-q)*.5,cy-h*.5,-20+s*w*.5,w*q,-e*s*h*.18,e*s*w,0,h,0,{m,c:[lt,lt,lt],nofog:1})}}flush(o,2)};
// a few small lights ahead of you, only while you have not moved
const lure=(x,y,z,dt)=>{late=you.mv?0:late+dt;if(late<5)return;const a=ez((late-5)/2)*.9;for(let i=0;i<4;i++){const u=(T*.8-i*.22+9)%1.6,g=clamp(1-Math.abs(u-.5)*2);if(g>0)Q(4,null,x+(i%2?.18:-.18),y+.03,z+.9+i*.75,.16,0,0,0,0,.3,{c:[1,.96,.8],g:g*a+.2,a:g*a})}};

// ---- 1 steam, over the game's own picture
let stK={k:0,agree:0,right:0};
const steamPass=(g,e)=>{if(!me.on||!S||!S.game)return;copy(e.data.o,F.a[0]);const p=P.st;pass(p,{f:e.data.of_||(e.data.of),w:W,h:H});bind(p.u.t,F.a[0].t,0);gl.uniform2f(p.u.res,W,H);gl.uniform2f(p.u.cam,...e.cam);gl.uniform2f(p.u.at,opt.at[0]*TS,opt.at[1]*TS);gl.uniform1f(p.u.time,T);gl.uniform1f(p.u.k,stK.k);gl.uniform1f(p.u.agree,stK.agree);gl.uniform1f(p.u.right,stK.right);gl.uniform1f(p.u.soft,calm());gl.drawArrays(gl.TRIANGLES,0,3);if(S.keep){S.keep=0;copy(e.data.o,F.hold)}};
SC.steam={game:1,init(){stK={k:0,agree:0,right:0};this.w=0;this.s=0},tick(dt){const q=D.kind==='again'?2.6:1,t=this.t*q;const[ix,iy]=input(),m=G.me;if(t>8){m.vx=ix*3.2;m.vy=-iy*3.2;const ox=m.x,oy=m.y;Game.move(L(),m,m.vx*dt,m.vy*dt);const mv=Math.hypot(m.x-ox,m.y-oy);m.mv=mv>.002;if(m.mv){m.step+=mv*1.9;this.w+=mv;if(Math.abs(ix)>Math.abs(iy)){m.dir=2;m.flip=ix<0}else m.dir=iy>0?1:0}else m.step=0;m.x=clamp(m.x,opt.at[0]-9,opt.at[0]+9);m.y=clamp(m.y,opt.at[1]-6,opt.at[1]+6)}
  stK.k=band(t,.5,8);stK.right=band(t,6,20)*.9;stK.agree=band(t+Math.min(6,this.w*.6),11,31);if(!this.s&&t>3){this.s=1;if(D.kind!=='again')line(words('steam'))}toil(3);if(t>46||t>29&&quiet()||D.kind==='again'&&t>17){if(!this.out){this.out=1;this.keep=1}else if(!this.keep){this.out=0;capture();S={};go(D.kind==='again'?'tunnel':'garden',{have:1,kind:D.kind==='again'?1:0})}}}};

// ---- 2 the garden folds. It starts as the very picture you know
const NF=10,FW=4,YC=4.6,BACK=10.5,FOV=.7,LIT=[1.06,1.02,.98];
const facets=f=>{const o=[[0,0,0]];let x=FW/2,y=0,a=0;for(let k=1;k<=5;k++){a+=f*2*PI/NF;o.push([x,y,a]);x+=Math.cos(a)*FW;y+=Math.sin(a)*FW}return o};
const surf=(fs,x)=>{const s=x<0?-1:1,v=Math.abs(x);if(v<=FW/2)return[x,0,1,0];const k=Math.min(5,Math.floor((v-FW/2)/FW)+1),q=fs[k],d=v-FW/2-(k-1)*FW,c=Math.cos(q[2]),n=Math.sin(q[2]);return[s*(q[0]+c*d),q[1]+n*d,c,s*n]};// x,y and the way "right" points; "in" is [-n,c]
const petals=()=>D.pet||(D.pet=D.hues.map((q,i)=>A.make('petal'+i,30,52,p=>{const R_=ramp(q,.62,.55),L2=ramp(q+18,.6,.66);p.stroke([[15,51],[14,34],[15,18],[15,1]],13,0,R_,{leaf:1,vein:.8});for(const s of[-1,1])for(let j=0;j<4;j++)p.stroke(p.curve(15,44-j*8,-PI/2+s*.5,13-j*1.5,s*-.3,5),.7,.2,L2,{z:20,t:.5});p.stroke([[15,50],[15,8]],.8,.3,L2,{z:22,t:1})})));
SC.garden={init(){Object.assign(you,{x:0,z:0,vx:0,vz:0,dir:0});this.fo=0;this.lv=0;this.L=3;this.zf=78;this.zs=52;this.zoom=0;air.outHue=0;this.s=0;this.u=0;this.tilt=0;late=0},end(){return this.zf-3.2},
 cam0(z){cam.fov=FOV;cam.p=[0,YC,z];cam.f=[0,0,1];cam.u=[0,1,0];cam.look()},
 tick(dt){const c=calm(),t=this.t;const[ix,iz]=input();const free=t>5.5;const sp=(this.zoom?4.4+this.lv*.7:3.9)*(c?.75:1);you.walk(free?ix*.8:0,free?iz+(iz===0&&t>8?.16:0):0,sp,dt);you.x=clamp(you.x,-1.9,1.9);if(!this.zoom)you.z=Math.max(-3,you.z);
  this.tilt=band(t,1.4,c?10:8);this.fo=clamp(this.fo+dt*(t>10?.012+.05*Math.max(0,you.vz)/3.9:0));const G_=words('garden');if(!this.s&&t>8.5)this.s=1,line(G_[0]);if(this.s===1&&this.fo>.3)this.s=2,line(G_[1]);if(this.s===2&&this.fo>.6)this.s=3,line(G_[2]);
  const cz=you.z-BACK;if(cz>=this.zs&&!this.zoom){this.zoom=1;line(G_[3])}if(this.zoom){this.fo=1;const len=this.end()-this.zs;if(you.z<this.zs+BACK)you.z=this.zs+BACK;const u=(you.z-BACK-this.zs)/len;if(u>=1&&(this.lv<this.L-1||quiet()||(this.hw=(this.hw||0)+dt)>7)){this.hw=0;this.lv++;if(this.lv===2)line(G_[4]);if(this.lv>=this.L){SC.tunnel.from=1;go('tunnel',{fold:0});return}you.z-=len;note(4+this.lv*2,{v:.2,i:'pia'});paper(.3)}this.u=clamp((you.z-BACK-this.zs)/len)}},
 // the whole land as pieces. ez0 = where the eye is
 world(ez0,you_){const q=qual(),ts=q>1?1:2,hh=H/TS/2,wt=W/TS/2,t=this.t,till=this.tilt,rowsN=4,z0=Math.max(-hh,Math.floor(ez0-2-(1-till)*(hh+2))),z1=this.zf-3,bl=[];const wave=(t-1.2)*(calm()?3.5:6),WW=wt*2,HH=hh*2;
  const tx=(x,s)=>{let i=x+wt,j=s+hh;i=((i%(2*WW))+2*WW)%(2*WW);if(i>WW-.001)i=2*WW-i-ts;let fl=0;j=((j%(2*HH))+2*HH)%(2*HH);if(j>=HH-.001){j=2*HH-j-ts;fl=1}return[clamp(i*TS,0,W-ts*TS),clamp(j*TS,0,H-ts*TS)+(fl?ts*TS:0),ts*TS,fl?-ts*TS:ts*TS]};
  const fk=s=>{const b=Math.floor((s+hh)/rowsN);if(bl[b])return bl[b];const f=ez(clamp(this.fo*3.4-(1-clamp((s+4)/80))*2.2-.15*(b%2)));return bl[b]={f,fs:facets(f)}};
  for(let s=-hh;s<z1;s+=ts){if(s+ts<z0-1)continue;const B_=fk(s+.01);for(let x=-20;x<20;x+=ts){if(!B_.f&&till<.02&&(Math.abs(x)>wt+1||s>hh+1))continue;const[X,Y,rx,ry]=surf(B_.fs,x+ts/2),d=Math.hypot(x-you.x,s-you.z),h=hash2(x+50,Math.round(s*2)+90),wv=clamp(1-Math.abs(d-wave-h*1.4)/3.4),fw=B_.f>0&&B_.f<1?Math.sin(B_.f*PI)*(.5+h*.6):0,a=(wv*wv*(3-2*wv))*(.5+h*.9)*(t<9?1:0)+fw,ca=Math.cos(a),sa=Math.sin(a),pp=a>.03||B_.f>.02;
    Q(1,tx(x,s),X,Y,s,rx*ts,ry*ts,0,-ry*sa*ts,rx*sa*ts,ca*ts,pp?{paper:1,b:[.36,.27,.3],c:[1.12,1.1,1.08]}:NO)}}
  // everything that grew stands up, then looks at you
  const lk=band(t,11,19)*.42,copies=Math.ceil((z1+hh)/HH),ez9=cam.p[2];for(let c=0;c<copies;c++)for(const e of D.up){if(c&&(e.r>(q>1?.75:.5)||e.h<1))continue;const s=c*HH+(c%2?-e.s:e.s);if(s>this.zf-1.5||s<z0||Math.abs(e.x)>19.6)continue;const dz=s-ez9;if(till>.6&&dz<3.2)continue;const B_=fk(s),[X,Y,rx,ry]=surf(B_.fs,e.x),gone_=till<.5?0:Math.max(1-clamp((s-you.z+(Math.abs(e.x)>4?5.5:1)*(e.h>3.2?1:1.6)-(e.h>5&&Math.abs(e.x)<9?3:0))/2.6),0)*(Math.abs(e.x)-e.w*.5<(e.h>5?6:4.5)||dz<5?1:0),up=ez(clamp(till*1.5-e.r*.5))*PI/2*(1-ez(gone_)*.97),su=Math.sin(up),cu=Math.cos(up),nx=-ry,ny=rx,tw=lk*(1-clamp(Math.hypot(e.x-you.x,s-you.z)/30));let wd_=1,ux=nx*su,uy=ny*su,uz=cu;const dx=you.x-X,dy=1.4-Y,dl=Math.hypot(dx,dy)||1;ux+=dx/dl*tw;uy+=dy/dl*tw*.7;uz-=tw*.35;if(B_.f>.01){if(e.r>1-.45*B_.f*band(s,this.zf-34,this.zf-8))continue;const m=lerp(1,Math.min(1,(e.plant?3.1:2.5)/e.h),B_.f);ux*=m;uy*=m;uz*=m;wd_=lerp(1,Math.max(m,Math.min(1,3.4/e.w)),B_.f)}else wd_=1;const flip=lk>.05&&e.r>.3?X>you.x:!!e.flip,li=(HH-s)*.0025*(1-su)+.01;
   Q(0,e.a,X+nx*li,Y+ny*li,s,rx*e.w*wd_,ry*e.w*wd_,0,ux*e.h,uy*e.h,uz*e.h,{flip,c:e.c===W1?LIT:e.c,a:dz<4.4&&till>.6?clamp((dz-3.2)/1.2):1,near:.3})}
  this.flower();const z=you_===undefined?you.z:you_;if(you_!==undefined||you.z<this.zf-.4){const p=you.pic(till<.5?0:undefined),su=Math.sin(till*PI/2),cu=Math.cos(till*PI/2);Q(0,p,you.x,.03+(1-su)*.12,z,p.w/TS,0,0,0,p.h/TS*su,p.h/TS*cu,{flip:you.dir===2&&you.flip&&till>.5,near:1,c:LIT});if(t>6&&!this.zoom)lure(you.x,0,z,me.dt)}},
 flower(){const z=this.zf,iw=3.2*FOV*W/H*2*1.42,ih=3.2*FOV*2*1.42,P_=petals(),o=band(this.fo,.5,1);if(o<=0)return;const N=[26,22,18,16];Q(3,[-W*.21,-H*.21,W*1.42,H*1.42],0,YC-ih/2,z,iw,0,0,0,ih,0,{m:1,g:1,nofog:1,near:.2});
  for(let r=0;r<4;r++)for(let i=0;i<N[r];i++){const a=i/N[r]*TAU+r*.13+(r%2?-1:1)*T*.03*(calm()?.4:1),R0=.47+r*.055,l=(2.2+r*1.05)*(.25+.75*o),x=Math.cos(a)*iw*R0,y=Math.sin(a)*ih*R0,op=.35+.22*Math.sin(T*.35+r*.9)+(1-o)*1.1,nx=Math.cos(a),ny=Math.sin(a),w=2.3+r*.34;Q(0,P_[(r+(i%2)*2)%4],x,YC+y,z+.12+r*.25,-ny*w,nx*w,0,nx*l*Math.cos(op),ny*l*Math.cos(op),-l*Math.sin(op),{c:r%2?[.95,.95,.95]:[1.1,1.08,1.05]})}},
 sky(){return{k:0,P:[[.13,.1,.22],[.5,.27,.36],[.93,.68,.46],[1,.86,.6]],A:[band(this.t,8,16),0,0,0]}},
 look(){const u=this.tilt,p=u*u*(3-2*u),D0=H/TS/2/FOV,a=(1-p)*PI/2;cam.fov=FOV;cam.p=[you.x*.35*p,lerp(D0,YC,p),lerp(0,you.z,p)-lerp(0,BACK,Math.sin(p*PI/2))];cam.f=[0,-Math.sin(a),Math.cos(a)];cam.u=[0,Math.cos(a),Math.sin(a)];if(p>.98)cam.p[0]*=1-clamp((you.z-BACK-6)/(this.zs-6));cam.look()},
 mood(){air.amb=[1,1,1];air.L=[];air.fog=[.33,.2,.32,.75];air.r=[22,54];air.vig=.3;air.glow=.35},
 view(o){this.mood();
  if(this.fo>.4){// the garden inside the flower: this same place from its far end, with you in it. In the last one, the next place
   const last=this.lv>=this.L-1&&this.zoom,oi=F.inn[1-F.ii];F.now_=F.inn[F.ii].t;if(last){air.hue=0;SC.tunnel.peek(oi);this.mood();air.hue=-this.lv*.55}else{air.hue=.55;this.cam0(this.zs);wipe(oi);behind(oi,this.sky());const q=you.x;you.x=0;this.world(this.zs,this.zs+BACK);you.x=q;flush(oi)}F.ii=1-F.ii;F.now_=F.inn[F.ii].t}
  air.outHue=this.lv*.55;if(this.zoom){this.cam0(you.z-BACK);cam.p[0]=you.x*.35*Math.min(1,this.u*4)*(1-band(this.u,.5,.9));cam.look()}else this.look();wipe(o);behind(o,this.sky());this.world(cam.p[2]);flush(o);F.now_=null}};

// ---- 3 the tunnel. Every ring is one plant of yours, the newest first. At the far end, the one you carried
const RT=6.3,GAP=7;
SC.tunnel={init(){Object.assign(you,{x:0,vx:0,vz:0,z:0,dir:1});if(!this.from)this.R=null;this.from=0;air.outHue=0;air.hue=0;this.ring=-1;this.rot=0;this.s=0;this.fin=0;if(!this.R)this.set();late=0},
 set(){toil(9000);const al=D.all.filter(e=>e.pic&&e!==D.first),n=Math.min(D.kind==='again'?9:24,al.length),r=[];const cool=e=>(e.dud?1.4:0)+(e.s&&(e.s.fate==='wild'?3:e.s.fate==='new'?2:0))+hash2(e.day,e.name.length)*1.6;const pick=new Set(al.slice().sort((a,b)=>cool(b)-cool(a)).slice(0,n));for(const e of al)if(pick.has(e))r.push(e);r.reverse();
  this.R=r.map((e,k)=>{const w=e.pic.w/TS,h=e.pic.h/TS,s=Math.min(1.5,3.7/h,3.3/w),N=clamp(Math.floor(TAU*(RT-h*s*.55)/(w*s*1.12)),6,16);return{e,k,s,N:N-N%2,w:w*s,h:h*s,z:9+k*GAP,c:e.col,d:k%2?-1:1}});this.end=9+r.length*GAP+7;this.rc=new Float32Array(84);if(!D.fl)D.fl=D.hues.map((h,i)=>A.put('flap'+i,40,40,p=>{const R_=ramp(h,.42,.42).map(hex),rr=new Rng(i+4);for(let y=0;y<40;y++)for(let x=0;x<40;x++){const a=Math.abs(x-19.5),v=40-y;p(x,y,(v%9)<2?R_[4]:a<1?R_[3]:(x+y>>2)%5===0?R_[1]:R_[2])}const t=type(D.all[rr.int(D.all.length)].name||'a',13);for(const[x,y]of t.p)if(x<34)p(3+x,28+y,R_[4])}))},
 sky(z){const i0=Math.max(0,Math.floor(z/GAP)-1);for(let i=0;i<28;i++){const q=this.R[clamp(i+i0-1,0,this.R.length-1)];if(q)this.rc.set(q.c,i*3)}const near=band(z,this.end-60,this.end-8);return{k:1,P:[[.045,.03,.085],[.95,.86,.62]],A:[RT,66,T*(calm()?.3:.8),NF],B:[you.x*.004,GAP,i0,.006+.05*near*near],rc:this.rc}},
 draw(o,z,yy){const q=qual();air.amb=[.62,.58,.68];air.fog=[.045,.03,.085,1];air.r=[20,64];air.vig=.45;air.glow=.75;const Y0=-RT,eye=[you.x*.5,Y0+YC,z];cam.fov=FOV;cam.p=eye;cam.u=[Math.sin(you.x*.05),Math.cos(you.x*.05),0];cam.f=[you.x*.012,.02,1];cam.look();const R_=this.R,near=R_.filter(r=>r.z>z+4&&r.z<z+34).slice(0,6);air.L=[[eye[0],Y0+2.4,z+BACK,9,[.75,.62,.45]],...near.map(r=>[0,0,r.z,8.5,mul(r.c,.95)]),[0,-1,this.end,16,[1.3,1.15,.8]]];wipe(o);behind(o,this.sky(z));
  for(const r of R_){const dz=r.z-z;if(dz<1.2||dz>62)continue;const ph=r.k*.37+r.d*this.rot*(.6+.4*hash2(r.k,2)),wake=band(27-dz,0,14)*band(dz,1.4,5);// asleep against the wall until you come
   for(let i=0;i<r.N;i++){const a=i/r.N*TAU+ph-PI/2,ca=Math.cos(a),sa=Math.sin(a),low=dz<BACK+3.5?band(-sa,.86,.97)*band(BACK+3.5-dz,0,2):0,lean=(1-wake)*1.2*(dz<6?-1:1)+low*1.45,h=r.h*(.6+.4*wake),cl=Math.cos(lean),sl=Math.sin(lean);Q(0,r.e.pic,ca*(RT-.12),sa*(RT-.12),r.z,-sa*r.w,ca*r.w,0,-ca*h*cl,-sa*h*cl,h*sl,{flip:i%2===1,near:.4})}
   // paper irises between the rings open as you walk
   if(q>0||r.k%2){const N=q>1?NF*2:NF,op=band(26-dz,0,15),a1=lerp(.2,1.5,op),l=3.7,w=TAU*RT/N*1.04,z1=r.z+GAP*.5,c1=Math.cos(a1),s1=Math.sin(a1);if(z1-z>1)for(let i=0;i<N;i++){const a=(i+.5)/N*TAU-PI/2-ph*.6,ca=Math.cos(a),sa=Math.sin(a);Q(0,D.fl[r.k%4],ca*(RT-.05),sa*(RT-.05),z1,-sa*w,ca*w,0,-ca*l*c1,-sa*l*c1,l*s1,{m:2,paper:1,b:mul(r.c,.4),c:i&1?[.62,.58,.66]:[1.05,1,.95]})}}}
  // the first one
  const f=D.first.pic,e9=this.end;if(e9-z<64){const s=Math.min(3.4,7/(f.h/TS));Q(0,f,0,Y0+.05,e9,f.w/TS*s,0,0,0,f.h/TS*s,0,{g:.35,nofog:1,c:[.95,.92,.85]});if(e9-z<44)for(let r=0;r<3;r++)for(let i=0;i<24;i++){const a=i/24*TAU+(r%2?-1:1)*T*.05,R1=2.6+r*1.3;Q(4,null,Math.cos(a)*R1,-1.4+Math.sin(a)*R1,e9+.5+r*.3,.13,0,0,0,.13,0,{c:[1,.93,.7],g:1,nofog:1})}}
  const p=you.pic();Q(0,p,you.x,Y0+.03,yy,p.w/TS,0,0,0,p.h/TS,0,{flip:you.dir===2&&you.flip,near:1});if(S===this)lure(you.x,Y0,yy,me.dt);flush(o)},
 peek(o){if(!this.R)this.set();const k=[you.x,you.dir];you.x=0;you.dir=1;const r=this.rot;this.rot=0;this.draw(o,-BACK,0);this.rot=r;you.x=k[0];you.dir=k[1]},
 tick(dt){const[ix,iz]=input(),c=calm();you.walk(ix*.75,iz+(iz===0?.1:0),c?4.6:6.4,dt);you.x=clamp(you.x,-2.6,2.6);you.z=clamp(you.z,0,this.end-1.6);this.rot+=dt*(c?.02:.045)+you.vz*dt*.012+you.vx*dt*.03;const k=Math.floor((you.z-9+GAP)/GAP);if(k>this.ring&&k<this.R.length&&k>=0){this.ring=k;const r=this.R[k];note(Math.round(r.e.hue/24)%14,{v:.22,i:r.e.dud?'gui':'kal'});glass(5+k%5,(k%2-.5)*.6,.025);paper(.3,(k%2-.5)*.8,.8);const w=words('tunnel');if(w.length&&D.kind!=='again'){const n=Math.floor(k/Math.max(1,this.R.length-1)*(w.length-2.01));while(this.s<=n&&this.s<w.length-2)line(w[this.s++])}}
  if(you.z>this.end-24&&!this.far){this.far=1;if(D.kind!=='again')line(words('tunnel').slice(-2))}if(you.z>=this.end-1.8&&!this.fin){this.fin=.01;note(0,{i:'pia',v:.3,oct:.5});note(4,{v:.2,at:.4})}if(this.fin&&(this.fin+=dt)>1.6&&(quiet()||this.fin>11)){this.fin=this.far=0;this.R=null;go('room',{kind:1})}},
 view(o){this.draw(o,you.z-BACK,you.z)}};

// ---- the staff, standing up. Somebody made of a few folds, or of what they were before there was paper
const vadd=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],vmix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)],vsub=(a,b)=>vadd(a,b,-1);
let UL=1;// how long a small distance is: tiles in the rooms, pixels at the shelves
const INKC=[.1,.065,.13],PAPER=[1.12,1.08,.98];
const flat3=(c,w,u,h)=>{const s=nrm(cross(u,cam.Z));return[s[0]*w,s[1]*w,s[2]*w]};
// one folded strip from a to b. cr says where the crease is, so a turn of the body can be seen. l, r: colour or a written sheet
const strip3=(a,b,w,cr,l,r,o={})=>{const U=vsub(b,a),n=nrm(U);let s=cross(n,cam.Z);const m=Math.hypot(...s);if(m<.05)s=cam.X;else s=[s[0]/m,s[1]/m,s[2]/m];if(dot(s,cam.X)<0)s=mul(s,-1);const d=o.d===undefined?w*.28:o.d,wl=w*cr,wr=w*(1-cr);
 {const e=.05*UL,B=vadd(vadd(a,cam.Z,.3*UL),n,-e),k=w+e*2;Q(4,null,B[0],B[1],B[2],s[0]*k,s[1]*k,s[2]*k,U[0]+n[0]*e*2,U[1]+n[1]*e*2,U[2]+n[2]*e*2,{c:INKC,m:o.m||0,nofog:1})}
 if(o.m){const f=l.pic?0:4;Q(f,l.pic||null,a[0],a[1],a[2],s[0]*w,s[1]*w,s[2]*w,U[0],U[1],U[2],{c:l.pic?l.c||PAPER:l,m:2});if(!o.one){const c=vadd(a,s,w*.25);Q(4,null,c[0]-cam.Z[0]*.02*UL,c[1]-cam.Z[1]*.02*UL,c[2]-cam.Z[2]*.02*UL,s[0]*w*.5,s[1]*w*.5,s[2]*w*.5,U[0]-s[0]*w*.25,U[1]-s[1]*w*.25,U[2]-s[2]*w*.25,{c:r,m:2})}return}
 for(const e of[0,1]){const W_=e?wr:wl,q=e?r:l;if(W_<.012*UL)continue;const k=e?(wl+W_/2):W_/2,c=vadd(vadd(a,s,k-w/2),cam.Z,-d/2),f=e?d:-d;Q(q.pic?0:4,q.pic||null,c[0],c[1],c[2],s[0]*W_+cam.Z[0]*f,s[1]*W_+cam.Z[1]*f,s[2]*W_+cam.Z[2]*f,U[0],U[1],U[2],{c:q.pic?q.c||PAPER:q})}};
const spr=(n,p,sz,a=0,o={})=>{const c=Math.cos(a)*sz,s=Math.sin(a)*sz,X=cam.X,Y=cam.Y,R=[X[0]*c+Y[0]*s,X[1]*c+Y[1]*s,X[2]*c+Y[2]*s],U=[Y[0]*c-X[0]*s,Y[1]*c-X[1]*s,Y[2]*c-X[2]*s],h=n.h/n.w;Q(0,n,p[0]-U[0]*h/2,p[1]-U[1]*h/2,p[2]-U[2]*h/2,R[0],R[1],R[2],U[0]*h,U[1]*h,U[2]*h,o)};
const chain3=(a,m,b,n,f)=>{for(let i=0;i<=n;i++){const u=i/n,p=vmix(vmix(a,m,u),vmix(m,b,u),u);f(p,i,u)}};
const bit={wheel:()=>A.make('bWheel',26,26,p=>{for(let i=0;i<10;i++){const a=i/10*TAU;p.ball(13+Math.cos(a)*10.6,13+Math.sin(a)*10.6,2,2,M.brass,{z:2})}for(let i=0;i<34;i++){const a=i/34*TAU;p.ball(13+Math.cos(a)*8.2,13+Math.sin(a)*8.2,2,2,M.brass,{z:4})}for(let i=0;i<5;i++){const a=i/5*TAU;p.stroke([[13,13],[13+Math.cos(a)*8,13+Math.sin(a)*8]],1.2,1.2,M.brass,{z:3})}p.ball(13,13,3,3,M.gold,{z:10})}),
 rod:()=>A.make('bRod',8,8,p=>p.ball(4,4,3.4,3.4,M.brass,{z:3})),
 knot:i=>A.make('bKnot'+i,10,10,p=>{const R_=[M.bone,M.red,M.gold,ramp(D.hues[1],.5,.5),ramp(D.hues[2],.5,.45)][i%5];p.ball(5,5,3.9,3.5,R_,{z:3});p.stroke([[2,6],[5,3],[8,5]],.7,.7,R_,{z:9,t:1})}),
 yarn:()=>A.make('bYarn',24,24,p=>{p.ball(12,12,10,10,M.bone,{});for(let i=0;i<5;i++)p.stroke([[3+i*2,6+i*3],[12,4+i*4],[21-i,7+i*3]],.9,.9,i%2?M.red:M.bone,{z:12,t:i%2?.4:-.8})}),
 drop:()=>A.make('bDrop',12,12,p=>{p.ball(6,6.4,4.8,4.6,M.water,{});p.rect(4,3,2,2,M.water,{z:20,t:3})}),
 tear:()=>A.make('bTear',22,30,p=>{p.ball(11,20,9,8.6,M.water,{});p.stroke([[11,1],[10,8],[11,15]],1,6,M.water,{z:2});p.rect(6,14,2,5,M.water,{z:20,t:3});p.rect(8,22,7,1,M.water,{z:18,t:1.6})}),
 bead:i=>A.make('bBead'+i,12,12,p=>{const R_=[M.red,M.gold,ramp(D.hues[0],.6,.5),ramp(D.hues[1],.55,.5),M.cream][i%5];p.ball(6,6,5,5,R_,{});p.rect(3,3,2,2,R_,{z:20,t:2})})};
// colours that are not already on the floor
const staffCols=()=>{if(D.sc)return D.sc;const pal=roomPal(me.v9||0),fl=[2,3,4].map(i=>pal[i]),out=[];const c=[[4,.74,.52],[44,.88,.56],[224,.66,.54],[326,.62,.56],[272,.55,.58],[24,.85,.54],[200,.6,.6]].map(h=>col(hsl(h[0],h[1],h[2])));const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);c.sort((a,b)=>Math.min(...fl.map(f=>d(b,f)))-Math.min(...fl.map(f=>d(a,f))));return D.sc=c.slice(0,5)};
const lines=i=>A.put('ln'+i,20,22,p=>{const r=new Rng(i*31+5),ink=[60,46,78];for(let y=0;y<22;y++)for(let x=0;x<20;x++)p(x,y,x<1||y<1||x>18||y>20?[70,54,74]:[250,244,226]);for(let y=4;y<19;y+=3){const w=5+r.int(11);for(let x=3;x<3+w&&x<17;x++)if(hash2(x*3+i,y)>.18)p(x,y,ink)}});
const shade=(c,k)=>[c[0]*k*(k<1?.95:1),c[1]*k*(k<1?.9:1),c[2]*k];
const IDLE=[[[-.13,-.3,.1],[.13,-.3,.1]],[[-.04,-.2,.2],[.04,-.2,.2]],[[-.2,-.05,.12],[.12,-.3,.08]],[[-.1,.2,.08],[.13,-.28,.1]],[[-.3,-.12,.08],[.3,-.12,.08]],[[-.05,.06,.2],[.06,.0,.22]],[[-.12,-.24,-.12],[.12,-.24,-.12]]];
class Being{constructor(i,o={}){this.i=i;this.r=new Rng(i*733+17);this.seed=i;this.kind=o.kind||0;this.n_=o.n||0;this.H=o.H||2.25+this.r.next()*.65;this.x=o.x||0;this.z=o.z||0;this.tx=this.x;this.tz=this.z;this.y=0;this.yaw=0;this.go=0;this.wait=this.r.next()*1.2;this.lift=0;this.open=1;this.re=3+this.r.next()*6;this.st='';this.stT=0;this.idle=this.r.int(IDLE.length);this.it=this.r.next()*2;this.lk=0;this.lt=0;this.sq=0;this.P={cr:0,le:0,ti:0,ht:0,hi:0,a:[-.13,-.3,.1],b:[.13,-.3,.1]};this.shape();this.hand=[this.x,2.4,this.z];this.p=[1]}
 // the next body. The colours change places as well
 shape(){const r=this.r,c=staffCols();this.b={hd:r.int(5),bo:r.int(3),lg:r.int(3),c1:c[(this.n_||0)%c.length],c2:c[((this.n_||0)+2+r.int(2))%c.length],s:[r.int(14),r.int(14),r.int(14)],leg:r.range(.26,.42),w:r.range(.2,.3),hs:r.range(.9,1.2),n:3+r.int(2)};if(this.kind)this.b.leg=.3}
 act(s,t=1){this.st=s;this.stT=t}
 tick(dt,you_){const q=calm()?.55:1,r=this.r;dt=Math.min(dt,.05);const d0=dt*q;
  if((this.stT-=d0)<=0)this.st='';if((this.it-=d0)<0){this.it=.8+r.next()*2.2;this.idle=r.int(IDLE.length);this.tl=r.range(-.16,.16)}if((this.lt-=d0)<0){this.lt=.35+r.next()*1.5;this.lk=r.chance(.6)?0:r.range(-1.2,1.2);this.hl=r.range(-.35,.35)}
  // out of one shape and into the next
  if((this.re-=d0)<0&&!this.st&&!this.hold&&this.go<=0){this.rf=1;this.re=5+r.next()*7;paper(.16,clamp(this.x/6,-.8,.8),1.4)}if(this.rf){this.open-=d0*3.2;if(this.open<=.02){this.open=.02;this.rf=0;this.shape();this.spin=(this.spin||0)+1}}else this.open=Math.min(1,this.open+d0*2.4);
  const dx=this.tx-this.x,dz=this.tz-this.z,d=Math.hypot(dx,dz);if(this.go>0){this.go-=d0;const k=1-Math.pow(.0009,d0);this.x+=dx*k;this.z+=dz*k;const u=clamp(1-this.go/.46);this.lift=Math.sin(u*PI)*Math.min(.62,.16+d*.25);this.sq=u>.8?.5:0}else{this.lift=0;this.sq=Math.max(0,this.sq-d0*3);if((this.wait-=d0)<0){this.wait=.3+r.next()*1.7;if(d>.3){this.go=.46;snd('swing',{v:.1,rate:1.7+r.next()*.5,pan:clamp(this.x/6,-.8,.8)})}}}
  const t=this.st,I=IDLE[this.idle],P=this.P,to={cr:this.sq,le:.06,ti:this.tl||0,ht:this.lk,hi:this.hl||0,a:I[0],b:I[1]};
  if(this.hold&&!this.gone){to.a=[-.1,-.1,.3];to.b=[.1,-.1,.3];to.le=.16;if(this.on||this.done){to.a=[-.17,.36,.1];to.b=[.17,.36,.1];to.ht=0;to.le=.02;to.hi=.12}}
  if(t==='clap'){const g=(Math.sin(this.stT*17+this.i)>0?.015:.13);to.a=[-g,.12,.24];to.b=[g,.12,.24];to.ht=0;to.le=.1}
  if(t==='bow'){to.le=1.05;to.a=[-.18,-.2,-.1];to.b=[.06,-.18,.16];to.hi=0;to.ht=0;to.cr=.12}
  if(t==='way'){to.le=-.16;to.ti=this.sd*.34;to.a=[-.34,this.sd>0?.12:-.1,.12];to.b=[.34,this.sd>0?-.1:.12,.12];to.ht=0}
  if(t==='wave'){to.a=[-.13,-.28,.1];to.b=[.2,.34,.08];to.ti=-.12}
  if(this.go>0){to.a=[-.3,.12,-.05];to.b=[.3,.12,-.05];to.le=.3}
  const k=1-Math.pow(1e-5,d0);for(const n of['cr','le','ti','ht','hi'])P[n]=lerp(P[n],to[n],k);P.a=vmix(P.a,to.a,k);P.b=vmix(P.b,to.b,k);
  const w=this.face===undefined?Math.atan2(you_.x-this.x,you_.z-this.z):this.face;let e=w-this.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(e)>.22||this.tn){this.tn=Math.abs(e)>.04;this.yaw+=e*(1-Math.pow(1e-5,d0))}}
 draw(o={}){const h=this.H,b=this.b,P=this.P,ku=ez(this.open),cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),R=[cy,0,-sy],F=[sy,0,cy],base=[this.x,this.y+this.lift+.02,this.z],mid=vadd(base,[0,1,0],h*.45);
  const L=(x,y,z,p=base)=>{const w=[p[0]+(R[0]*x+F[0]*z)*h,p[1]+y*h,p[2]+(R[2]*x+F[2]*z)*h];return ku>=1?w:vmix(mid,w,.12+.88*ku)};
  const sh=o.sh===undefined?1:o.sh;if(sh){const s=h*(1-this.lift*.4);Q(4,null,this.x,.03,this.z-.24*s,.85*s,0,0,0,0,.42*s,{c:[.09,.06,.13],m:1,a:.86});Q(4,null,this.x+.5*s,.025,this.z-.1*s,1.15*s,0,.3*s,-.1*s,0,.34*s,{c:[.1,.07,.15],m:1,a:.55})}
  const leg=b.leg*(1-P.cr*.45),hip=L(0,leg,0),tor=.36,dl=[Math.sin(P.ti),Math.cos(P.ti)*Math.cos(P.le),Math.sin(P.le)*Math.cos(P.ti)],ch=L(dl[0]*tor,leg+dl[1]*tor,dl[2]*tor),nk=L(dl[0]*(tor+.07),leg+dl[1]*(tor+.07),dl[2]*(tor+.07));
  const sx=dot(F,cam.X),toC=-dot(F,cam.Z),cr=clamp(.5+sx*.4,.1,.9),sw=.15,hx=(q,s)=>L(dl[0]*tor*.94+s*sw,leg+dl[1]*tor*.94-Math.abs(0),dl[2]*tor*.94),SA=hx(0,-1),SB=hx(0,1),HA=L(dl[0]*tor+P.a[0]+(P.a[0]<0?-sw*.4:sw*.4),leg+dl[1]*tor+P.a[1],dl[2]*tor+P.a[2]),HB=L(dl[0]*tor+P.b[0]+(P.b[0]>0?sw*.4:-sw*.4),leg+dl[1]*tor+P.b[1],dl[2]*tor+P.b[2]);
  const bend=(s,e,o_)=>{const m=vmix(s,e,.5);return vadd(vadd(m,R,o_*.09*h),[0,1,0],-.07*h)},EA=bend(SA,HA,-1),EB=bend(SB,HB,1),st=this.go>0?.13:.075,FA=L(-st,0,this.go>0?.1:0),FB=L(st,0,this.go>0?-.1:.03),KA=vadd(vmix(L(-.05,leg,0),FA,.5),F,.05*h*(1+P.cr*2)),KB=vadd(vmix(L(.05,leg,0),FB,.5),F,.05*h*(1+P.cr*2));
  const hf=[F[0]*Math.cos(P.ht)+R[0]*Math.sin(P.ht),0,F[2]*Math.cos(P.ht)+R[2]*Math.sin(P.ht)],hsx=dot(hf,cam.X),hcr=clamp(.5+hsx*.42,.08,.92),hu=nrm(vadd(vadd([0,1,0],cam.X,P.hi*.8),F,Math.sin(P.le)*.7));this.top=nk[1]+.36*h;this.hand=vmix(HA,HB,.5);
  (this.kind?this['k'+this.kind]:this.k0).call(this,{h,b,L,hip,ch,nk,SA,SB,EA,EB,HA,HB,KA,KB,FA,FB,cr,toC,hf,hsx,hcr,hu,leg,R,F,ku,dl,tor});
  if(this.hold&&!this.gone&&!(this.vis>0)&&this.hold[1])spr(thing(this.hold[1]),vadd(vadd(this.hand,F,.1*h),[0,1,0],.13*h),.62,0,{near:.4,g:.25})}
 // folded
 k0(j){const{h,b,hip,ch,nk,cr,hu,hcr}=j,c1=shade(b.c1,1.12),d1=shade(b.c1,.56),c2=shade(b.c2,1.1),d2=shade(b.c2,.55),pg=i=>({pic:sheets()[b.s[i]],c:PAPER}),pd={pic:sheets()[b.s[1]],c:[.62,.57,.6]},front=j.toC>-.1;
  if(b.lg===1){for(let i=-1;i<=1;i++){const a=vadd(j.L(i*.12,.02,i?-.02:.05),[0,0,0]),t=vadd(hip,j.R,i*.03*h);strip3(a,t,.17*h,.5+i*.25,i?c2:c1,i?d2:d1)}}
  else{const w=(b.lg===2?.055:.085)*h;strip3(j.KA,j.L(-.05,j.leg+.02,0),w,.55,c2,d2);strip3(j.KB,j.L(.05,j.leg+.02,0),w,.55,c2,d2);strip3(j.FA,j.KA,w,.4,c2,d2);strip3(j.FB,j.KB,w,.4,c2,d2);for(const f of[j.FA,j.FB])strip3(vadd(f,j.F,-.03*h),vadd(vadd(f,j.F,.11*h),[0,1,0],.02),.1*h,.5,INKC,INKC,{m:2,one:1})}
  if(b.bo===0){for(let i=0;i<b.n;i++){const u=i/b.n,v=(i+1)/b.n;strip3(vmix(hip,ch,u),vmix(hip,ch,v),(b.w+(i%2?-.05:.07)+u*.05)*h,i%2?1-cr:cr,i%2||!front?c1:pg(i%3),i%2||!front?d1:pd)}}
  else if(b.bo===1){strip3(vadd(hip,j.dl||[0,1,0],-.1*h),vadd(ch,[0,1,0],.05*h),.46*h,.5,c1,d1,{m:2});if(front)strip3(vadd(vmix(hip,ch,.1),cam.Z,-.08*UL),vadd(vmix(hip,ch,.8),cam.Z,-.08*UL),.15*h,cr,pg(0),pd)}
  else{strip3(hip,ch,b.w*h,cr,front?pg(0):c1,front?pd:d1);strip3(vadd(vadd(hip,j.R,-.1*h),cam.Z,-.1*UL),vadd(vadd(ch,j.R,.1*h),cam.Z,-.1*UL),.08*h,.5,c2,d2)}
  const aw=.075*h;for(const[s,e,q]of[[j.SA,j.EA,j.HA],[j.SB,j.EB,j.HB]]){strip3(s,e,aw*1.15,.55,c1,d1);strip3(vadd(e,cam.Z,-.03*UL),vadd(q,cam.Z,-.03*UL),aw,.55,c1,d1);const u=nrm(vsub(q,e)),k=vadd(q,cam.Z,-.07*UL);strip3(k,vadd(k,u,.12*h),.12*h,.5,PAPER,[.72,.66,.68],{m:2})}
  const s=.29*b.hs*h,N=vadd(nk,cam.Z,-.1*UL),T_=vadd(N,hu,s*.95),bk=j.toC*Math.cos(this.P.ht)>-.15;strip3(vadd(ch,[0,1,0],-.02*h),nk,.06*h,.5,c2,d2);const ln={pic:lines(this.i%4),c:PAPER},A_=bk?ln:c2,B_=bk?{pic:ln.pic,c:[.62,.57,.6]}:d2,sd=nrm(cross(hu,cam.Z)),S_=dot(sd,cam.X)<0?mul(sd,-1):sd;
  if(b.hd===0){strip3(N,T_,s,hcr,A_,B_);strip3(vadd(T_,cam.Z,-.05*UL),vadd(vadd(T_,hu,s*.8),cam.X,this.P.hi*-.2),s*1.5,.5,c1,d1,{m:2})}
  else if(b.hd===1){const c=vadd(N,hu,s*.6);strip3(c,vadd(c,hu,s*.85),s*1.5,.5,A_,c2,{m:2});strip3(vadd(c,cam.Z,-.02*UL),vadd(c,hu,-s*.7),s*1.5,.5,c1,d1,{m:2})}
  else if(b.hd===2){const c=vadd(N,hu,s*.45);for(let i=-3;i<=3;i++){const a=i*.42,u=vadd(mul(hu,Math.cos(a)),S_,Math.sin(a)),w=vadd(c,cam.Z,.12*UL);strip3(vadd(w,u,s*1.15),w,s*.52,.5,i&1?c1:c2,i&1?d1:d2,{m:2,one:1})}strip3(N,T_,s*.86,hcr,A_,B_)}
  else if(b.hd===3){strip3(N,vadd(N,hu,s*.8),s*.62,hcr,A_,B_);for(const e of[-1,1]){const u=nrm(vadd(mul(hu,.75),S_,e*.8));strip3(vadd(vadd(N,hu,s*.5),S_,e*s*.12),vadd(vadd(N,hu,s*.5),u,s*1.15),s*.62,.5,e<0?c1:pg(1),e<0?d1:pd)}}
  else{const m=vadd(N,hu,s*.7);strip3(N,m,s*.4,.5,c1,d1);strip3(m,vadd(m,hu,s*.75),s*.85,hcr,A_,B_)}
  // the way they are looking
  {const c=vadd(vadd(N,hu,s*(b.hd===4?1.05:.86)),cam.Z,-.16*UL),l=vadd(mul(j.hf,s*(b.hd===4?1.25:.8)),hu,-s*.3),L_=Math.hypot(...l);if(bk||Math.abs(j.hsx)>.5)strip3(c,vadd(c,l),s*.3,.5,c1,d1,{m:2})}}
 // brass
 k1(j){const{h,hip,ch,nk,hu}=j,w=bit.wheel(),r=bit.rod(),rod=(a,b)=>strip3(a,b,.045*h,.4,[1,.78,.36],[.5,.3,.14]),t=T*.5+this.i,tk=Math.floor(t*3)/3*.6+Math.min(1,(t*3%1)*4)*.2;
  rod(j.FA,j.KA);rod(j.KA,j.L(-.05,j.leg,0));rod(j.FB,j.KB);rod(j.KB,j.L(.05,j.leg,0));rod(hip,nk);for(const f of[j.FA,j.FB])spr(r,vadd(f,[0,1,0],.04*h),.12*h);for(const k of[j.KA,j.KB])spr(w,vadd(k,cam.Z,-.05*UL),.14*h,-tk);
  spr(w,vadd(vmix(hip,ch,.42),cam.Z,-.12*UL),.44*h,tk);spr(w,vadd(vadd(vmix(hip,ch,.98),j.R,.09*h),cam.Z,-.2*UL),.24*h,-tk*1.8);for(const[s,e,q]of[[j.SA,j.EA,j.HA],[j.SB,j.EB,j.HB]]){rod(s,e);rod(e,q);spr(w,vadd(s,cam.Z,-.1*UL),.13*h,tk);spr(w,vadd(e,cam.Z,-.1*UL),.11*h,-tk);strip3(vadd(q,cam.Z,-.1*UL),vadd(vadd(q,cam.Z,-.1*UL),nrm(vsub(q,e)),.1*h),.1*h,.5,PAPER,[.7,.62,.55],{m:2})}
  const c=vadd(nk,hu,.15*h);spr(w,c,.36*h,this.P.hi);strip3(vadd(vadd(c,hu,-.09*h),cam.Z,-.1*UL),vadd(vadd(c,hu,.09*h),cam.Z,-.1*UL),.17*h,j.hcr,{pic:sheets()[3],c:PAPER},{pic:sheets()[3],c:[.6,.55,.55]});strip3(vadd(c,cam.Z,-.16*UL),vadd(vadd(c,cam.Z,-.16*UL),j.hf,.26*h),.1*h,.5,[1,.78,.36],[.5,.3,.14],{m:2})}
 // knotted string
 k2(j){const{h,hip,ch,nk,hu}=j,ln=(a,m,b,n,k,z=.055)=>{strip3(a,m,.02*h,.5,[.9,.82,.66],[.5,.42,.36]);strip3(m,b,.02*h,.5,[.9,.82,.66],[.5,.42,.36]);chain3(a,m,b,n,(p,i)=>spr(bit.knot(k+(i>>1)),vadd(p,cam.Z,-.04*UL),(i&1?z:z*1.35)*h))};
  ln(j.L(-.05,j.leg,0),j.KA,j.FA,5,0);ln(j.L(.05,j.leg,0),j.KB,j.FB,5,1);strip3(hip,ch,.1*h,.5,[.86,.76,.6],[.48,.38,.34]);// a cord across the shoulders, and all the records hanging off it
  const n=9;for(let i=0;i<n;i++){const u=i/(n-1)*2-1,a=vadd(vadd(vmix(j.SA,j.SB,(u+1)/2),j.R,u*.05*h),cam.Z,-.12*UL),l=(.36+.12*hash2(i,this.i))*h,sw=Math.sin(T*.9+i*.7)*.02*h+(this.x-this.tx)*.06,b=[a[0]+j.R[0]*(u*.05*h+sw),a[1]-l,a[2]+j.R[2]*(u*.05*h+sw)];strip3(b,a,.022*h,.5,[.92,.84,.68],[.5,.42,.36]);for(let q=1;q<4;q++)if(hash2(i*3+q,this.i)>.25)spr(bit.knot(i+q),vadd(vmix(a,b,(q+hash2(i,q)*.6)/4.4),cam.Z,-.05*UL),.06*h)}
  ln(j.SA,j.EA,j.HA,6,2);ln(j.SB,j.EB,j.HB,6,3);chain3(vadd(j.SA,j.R,-.04*h),vadd(ch,[0,1,0],.04*h),vadd(j.SB,j.R,.04*h),8,(p,i)=>spr(bit.knot(0),vadd(p,cam.Z,-.16*UL),.07*h));const c=vadd(nk,hu,.15*h);spr(bit.yarn(),c,.33*h,this.P.hi+this.lk*.3);const e=vadd(c,j.hf,.15*h);ln(e,vadd(e,[0,1,0],-.06*h),vadd(e,j.hf,.13*h),3,1,.05)}
 // water, kept in a person's shape by habit
 k3(j){const{h,hip,ch,nk,hu}=j,d=bit.drop(),run=(a,m,b,n,s0,s1)=>chain3(a,m,b,n,(p,i,u)=>spr(d,[p[0],p[1]+Math.sin(T*2.1+i+this.i)*.012,p[2]],lerp(s0,s1,u)*h,0,{g:.18}));
  run(j.L(-.05,j.leg,0),j.KA,j.FA,6,.13,.09);run(j.L(.05,j.leg,0),j.KB,j.FB,6,.13,.09);for(const f of[j.FA,j.FB])Q(4,null,f[0],.05,f[2]-.1,.3*h,0,0,0,0,.14*h,{c:[.35,.72,.88],m:1});for(let i=0;i<7;i++){const u=i/6,p=vmix(hip,ch,u),s=(.2+.1*u+.02*Math.sin(T*1.4+i*1.1))*h,X=cam.X;const f=(T*.35+i*.37)%1;spr(d,[p[0],p[1],p[2]],s,0,{g:.12});if(i%3===1)spr(d,vadd(vadd(p,X,(f-.5)*.16*h),cam.Z,-.15*UL),.05*h,0,{g:.7})}
  run(j.SA,j.EA,j.HA,7,.12,.08);run(j.SB,j.EB,j.HB,7,.12,.08);spr(bit.tear(),vadd(nk,hu,.2*h),.3*h,this.P.hi*-1,{g:.15});const c=vadd(nk,hu,.12*h);for(let i=1;i<4;i++)spr(d,vadd(vadd(c,j.hf,(.1+i*.045)*h),cam.Z,-.06*UL),(.09-i*.018)*h,0,{g:.4});{const f=(T*.6+this.i)%1;spr(d,[j.HA[0],j.HA[1]-f*f*(j.HA[1]-.05),j.HA[2]],.045*h,0,{g:.5})}}
 // beads, on rods, being passed along
 k4(j){const{h,hip,ch,nk,hu}=j,lim=(a,m,b,n,k)=>chain3(a,m,b,n,(p,i)=>spr(bit.bead(k+i),p,(i&1?.075:.095)*h));lim(j.L(-.06,j.leg,0),j.KA,j.FA,5,0);lim(j.L(.06,j.leg,0),j.KB,j.FB,5,2);const dn=nrm(vsub(ch,hip)),wd=.4*h,wood=[.62,.38,.22],wd2=[.36,.2,.14];
  for(const s of[-1,1])strip3(vadd(hip,cam.X,s*wd*.5),vadd(vadd(ch,cam.X,s*wd*.5),dn,.04*h),.05*h,.5,wood,wd2);for(let r=0;r<5;r++){const y=vadd(hip,dn,(.02+r*.085)*h),a=vadd(y,cam.X,-wd*.5),b=vadd(y,cam.X,wd*.5);if(r===0||r===4)strip3(a,b,.045*h,.5,wood,wd2,{d:0});else strip3(a,b,.015*h,.5,[.9,.8,.6],[.6,.5,.4],{d:0});if(r<4){const at=Math.floor(T*.7+r*1.7+this.i)%5,fr=ez(clamp((T*.7+r*1.7)%1*3));for(let i=0;i<4;i++){const g=i<at-1?0:i>=at?1:1-fr;spr(bit.bead(r+(i>1?2:0)),vadd(vadd(vadd(y,dn,.042*h),cam.X,(-.4+i*.2+g*.16)*wd),cam.Z,-.1*UL),.09*h)}}}
  lim(j.SA,j.EA,j.HA,6,1);lim(j.SB,j.EB,j.HB,6,3);const c=vadd(nk,hu,.14*h);spr(bit.bead(1),c,.28*h);for(let i=-3;i<=3;i++)spr(bit.bead(i+4),vadd(vadd(vadd(c,cam.X,i*.055*h),hu,(.13-.012*i*i)*h),cam.Z,-.05*UL),.075*h);for(let i=1;i<4;i++)spr(bit.bead(i),vadd(vadd(c,j.hf,(.1+i*.05)*h),cam.Z,-.1*UL),(.085-i*.014)*h)}}
// a drawing of somebody at twice the fineness: corners are cut, nothing is blurred
const fine=p=>{if(!p)return p;const n='f2:'+p.x+'.'+p.y+'.'+p.w;if(A.s[n])return A.s[n];const w=p.w,h=p.h,g=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return null;const k=((p.y+y)*A.W+p.x+x)*4;return A.d[k+3]>76?[A.d[k],A.d[k+1],A.d[k+2],A.d[k+3]]:null},eq=(a,b)=>a===b||!!(a&&b&&Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<34);
 const r=A.put(n,w*2,h*2,q=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=g(x,y),a=g(x,y-1),b=g(x+1,y),l=g(x-1,y),d=g(x,y+1);const o=[eq(l,a)&&!eq(l,d)&&!eq(a,b)?a:c,eq(a,b)&&!eq(a,l)&&!eq(b,d)?b:c,eq(d,l)&&!eq(d,b)&&!eq(l,a)?l:c,eq(b,d)&&!eq(b,a)&&!eq(d,l)?d:c];o.forEach((v,i)=>{if(v)q(x*2+(i&1),y*2+(i>>1),[v[0],v[1],v[2]],Math.max(0,v[3]/255*2-1))})}});r.cx=(p.cx||0)*2;return r};

const sub_=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const fol=(a,b,s,dt)=>b+(a-b)*Math.pow(s,dt);
// ---- 4 the room. It is light, and nobody can say where from
const RR=12.5,WH=6.6;
const cream=[.96,.9,.76],roomPal=v=>{const h=D.hues,o=v*31;const i=(k,s,l)=>col(hsl(h[k]+o,s,l));return[[.17,.12,.22],[.98,.95,.86],i(0,.46,.4),i(1,.5,.62),i(2,.52,.46),cream,mixA(cream,i(3,.4,.7),.38)]};
const roomSky=(v,o={})=>{const you_=[you.x,you.z],r=Math.hypot(...you_),k=-Math.tanh(r*.15)*.92,b=r>.001?[you_[0]/r*k,you_[1]/r*k]:[0,0],pq=[[5,4],[7,3],[6,4],[4,5],[5,5],[8,3]][v%6],sp=Math.sin(PI/pq[0]),cq=Math.cos(PI/pq[1]),r2=cq*cq/(cq*cq-sp*sp)-1;const pl=i=>{const e=D.icons[(i+v*2)%D.icons.length].make();return[e.x,e.y,e.w,e.h]};
 return{k:2,P:roomPal(v),A:[RR,WH,o.lit===undefined?1:o.lit,0],B:[pq[0],pq[1],calm()?.4:1.2,Math.atan2(cam.f[0],cam.f[2])],C:[r2,o.doors||5,1.3,calm()?.07:.17],mob:[1,0,b[0],b[1]],pr:[...pl(0),...pl(1)]}};
// little things they hold out. Each is also its own name
const THINGS={hinge:p=>{p.rect(1,3,7,14,M.brass,{z:2});p.rect(12,3,7,14,M.brass,{z:2});for(let i=0;i<4;i++)p.ball(10,4.5+i*4,2.6,2,M.brass,{z:6,t:i%2?-.6:.4});for(const[x,y]of[[4,6],[4,14],[15,6],[15,14]])p.ball(x,y,1.2,1.2,M.iron,{z:8})},
 lake:p=>{p.ball(10,12,9.5,6,M.stone,{});p.ball(10,11.5,7.6,4.2,M.water,{z:9});for(const[x,y,w]of[[6,10,4],[11,12,4],[8,14,3]])p.rect(x,y,w,1,M.water,{z:30,t:2})},
 arch:p=>{for(let i=0;i<9;i++){const a=PI+i/8*PI;p.ball(10+Math.cos(a)*6.4,10+Math.sin(a)*6.4,2.4,2.4,M.stone,{z:4,t:i%2?-.4:.3})}for(const x of[1,14])p.rect(x,10,5,9,M.stone,{z:3})},
 wheel:p=>{for(let i=0;i<26;i++){const a=i/26*TAU;p.ball(10+Math.cos(a)*7.6,10+Math.sin(a)*7.6,1.7,1.7,M.wood,{z:3})}for(let i=0;i<6;i++){const a=i/6*PI;p.stroke([[10-Math.cos(a)*7,10-Math.sin(a)*7],[10+Math.cos(a)*7,10+Math.sin(a)*7]],.8,.8,M.wood,{z:2})}p.ball(10,10,2.4,2.4,M.brass,{z:8})},
 soap:p=>{p.ball(10,13,8.4,5,M.cream,{});p.rect(6,12,8,1,M.cream,{z:20,t:-1.6});for(const[x,y,r]of[[5,6,2],[11,4,2.6],[15,7,1.6]])p.ball(x,y,r,r,M.glass,{z:12})},
 word:p=>{p.rect(2,5,16,11,M.cream,{z:1});for(const[x,y,w]of[[4,7,5],[10,7,6],[4,10,9],[4,13,4],[9,13,7]])p.rect(x,y,w,1,'#3a3050',{z:5,flat:1})},
 goat:p=>{p.ball(9,10,5.5,3.6,M.wool,{});p.ball(15.5,6.5,2.6,2.4,M.wool,{z:5});for(const x of[5,8,11,13])p.stroke([[x,12],[x,18]],.8,.7,M.dark,{});p.stroke([[16,4.5],[14,1.5]],.8,.3,M.bone,{z:9});p.stroke([[17,8.6],[17,11]],.7,.2,M.wool,{z:9})},
 jar:p=>{p.ball(10,12,6,7,M.glass,{});p.rect(6,3,8,3,M.red,{z:12});p.ball(10,14,4.6,4.4,M.gold,{z:9})},
 boat:p=>{p.stroke([[1,11],[5,16],[15,16],[19,11]],2.6,2.6,M.wood,{z:3});p.rect(9,2,1,11,M.wood,{z:5});p.stroke([[10,3],[16,8],[10,10]],1.6,1.6,M.cream,{z:4})},
 coal:p=>{p.ball(10,13,7,4.6,M.dark,{});for(const[x,y]of[[7,12],[11,10],[13,14],[9,15]])p.ball(x,y,1.7,1.3,['#8a2a1a','#c8481e','#f08030','#ffc050','#fff0a0'],{z:14,e:.9})},
 stair:p=>{for(let i=0;i<4;i++)p.rect(2+i*4,15-i*4,16-i*4,4,M.stone,{z:4-i,t:i%2?-.4:.2})},
 lamp:p=>{p.rect(9,9,2,8,M.brass,{z:3});p.ball(10,18,5,1.8,M.brass,{z:4});p.stroke([[10,2],[10,9]],3,7,M.gold,{z:6,e:.8})},
 door:p=>{p.rect(5,1,10,18,M.wood,{z:2});p.rect(7,3,6,6,M.wood,{z:4,t:-.8});p.rect(7,11,6,6,M.wood,{z:4,t:-.8});p.ball(13.4,10.4,1,1,M.gold,{z:12})},
 knot:p=>{p.stroke([[1,14],[8,6],[14,8],[12,14],[6,13],[8,7],[14,5],[19,9]],1.7,1.7,M.bone,{up:6})},
 card:p=>{p.rect(3,4,14,12,M.cream,{z:1});p.rect(5,7,8,1,'#3a3050',{z:4,flat:1});p.rect(5,10,10,1,'#b04a3a',{z:4,flat:1})},
 cup:p=>{p.ball(9,12,6,5.6,M.cream,{});p.ball(9,8,5.4,1.8,M.water,{z:14});p.stroke([[14,9],[18,10],[17,14],[13,15]],1.1,1.1,M.cream,{z:6})}};
const thing=n=>A.make('th:'+n,20,20,THINGS[n]);
const HOLDS=[['a word','word',0],['a hinge','hinge',1],['a lake','lake',2],['carry it','stair',3],['an arch','arch',6],['soap','soap',7],['the wheel','wheel',8]];
const KINDS=[0,1,0,2,0,3,0,4,0,0],crowd=(n,H)=>{const a=[];for(let i=0;i<n;i++)a.push(new Being(i*7+D.rng.int(700)+(opt.visit||1)*301,{kind:KINDS[i],H,n:i}));return a};
// you, at the same fineness as the room
const youNow=(fz=.5)=>{const p=fine(you.pic()),d=dot(vsub([you.x,1.2,you.z],cam.p),cam.f),u=Math.min(1/(TS*2),2*cam.fov*d/H),X=cam.X;Q(4,null,you.x,.03,you.z-.4,1.7,0,0,0,0,.8,{c:[.09,.06,.13],m:1,a:.8});Q(4,null,you.x+.8,.025,you.z-.2,2.2,0,.6,-.2,0,.7,{c:[.1,.07,.15],m:1,a:.5});Q(0,p,you.x,.03,you.z,X[0]*p.w*u,X[1]*p.w*u,X[2]*p.w*u,0,p.h*u,0,{flip:you.dir===2&&you.flip,near:fz})};
SC.room={init(){Object.assign(you,{x:0,z:-5,vx:0,vz:0,dir:1});air.outHue=0;air.hue=0;this.yaw=0;this.st=0;this.got=0;this.clap=0;this.bye=0;late=0;F.now_=null;this.v=D.kind==='again'?(opt.visit||2)+0:0;me.v9=this.v;D.sc=null;this.C=crowd(qual()>1?8:qual()?7:6);const AT=[[1.7,2.9],[-1.7,1.9],[3.5,1.7],[-3.5,3.3],[5.1,3.1],[-.4,4.9],[2.7,5],[-5.2,1.9]];this.C.forEach((f,i)=>{f.at=AT[i];f.x=Math.sin(i*2.4)*9;f.z=5+Math.cos(i*2.4)*4;f.wait=.4+i*.2;f.hold=i%2===0||i===3?HOLDS[(i+(this.v*3))%HOLDS.length]:null;f.k=0;f.vis=0});this.still=0;
  if(D.kind==='again'){const b=(RM().trip||{}).back||[],q=b[((opt.visit||2)-2+b.length*9)%Math.max(1,b.length)];this.back=q;if(q){line(q.moved,{mute:1});line(q.say)}}else{const a=staffSays('arrive');line([a[0],a[D.rng.int(3)+1]]);line(staffSays('walls')[0])}this.more=['who','kind','names','ask','walls'];this.chat=9},
 yawOf(){return this.yaw},
 tick(dt){const c=calm(),[ix,iz]=input(),sy=Math.sin(this.yaw),cy=Math.cos(this.yaw);you.walk(ix*cy+iz*sy,-ix*sy+iz*cy,c?3.6:4.6,dt);you.dir=you.mv?Math.abs(ix)>Math.abs(iz)*1.1?2:iz>=0?1:0:you.dir;if(ix)you.flip=ix<0;const r=Math.hypot(you.x,you.z);if(r>5.8){you.x*=5.8/r;you.z*=5.8/r}this.yaw+=ix*dt*.32*(c?.6:1);
  const fx=Math.sin(this.yaw),fz=Math.cos(this.yaw);this.still=you.mv?0:this.still+dt;const cl=band(this.still,1,5)*.9;for(const f of this.C){const g_=(1-cl*.17)*(this.bye?.85:1),X_=f.at[0]*g_,Z_=f.at[1]*g_;let tx=you.x+cy*X_+sy*Z_,tz=you.z-sy*X_+cy*Z_;const e=Math.hypot(f.x-you.x,f.z-you.z);
   // they keep out of your way, and make something of it
   if(you.mv&&e<2.3&&f.st!=='way'&&f.go<=0){const q=(f.x-you.x)*you.vz-(f.z-you.z)*you.vx>0?1:-1,v=Math.max(.1,you.v);f.sd=q;f.act('way',1);f.tx=f.x+q*you.vz/v*1.5;f.tz=f.z-q*you.vx/v*1.5;f.go=.46}
   else if(f.go<=0&&f.st!=='way'&&Math.hypot(tx-f.tx,tz-f.tz)>(you.mv?1.6:.7)){f.tx=tx;f.tz=tz}for(const g of this.C)if(g!==f){const X=f.tx-g.tx,Z=f.tz-g.tz,q=Math.hypot(X,Z);if(q<1.75&&q>.01){f.tx+=X/q*dt*1.5;f.tz+=Z/q*dt*1.5;if(f.go<=0&&q<1.1&&f.wait>.5)f.wait=.3}}{const q=Math.hypot(f.tx,f.tz);if(q>10.9){f.tx*=10.9/q;f.tz*=10.9/q}}
   if(!f.met&&e<6.5&&f.go<=0&&this.t>1.2){f.met=1;f.act(f.i%3?'bow':'wave',1.1)}f.tick(dt,you)}
  // walk up to one, or simply stand: the nearest leans in
  let nr=null,nd=99;for(const f of this.C)if(f.hold&&!f.done){const e=Math.hypot(f.x-you.x,f.z-you.z);if(e<nd){nd=e;nr=f}}this.near=this.t>4&&nd<6&&(!this.near||this.near.done||nr===this.near||nd<Math.hypot(this.near.x-you.x,this.near.z-you.z)-.6)?nr:this.near&&!this.near.done&&this.t>4?this.near:null;for(const f of this.C)if(f.hold){const on=f===this.near;if(on&&!f.was){glass(4+f.seed%7,clamp((f.x-you.x)/6,-1,1),.03);paper(.25,clamp((f.x-you.x)/6,-1,1),1.2)}f.was=on;f.on=on;f.vis=clamp((f.vis||0)+dt*(on||f.done?2:-3));f.k=clamp(f.k+dt*(on||f.done?.7:-.7))}
  if(act&&this.near){const f=this.near;hush();sayT.gap=0;f.done=1;this.got++;line(staffSays('hold')[f.hold[2]]);this.clap=1.9;for(const g of this.C)if(g!==f){g.act('clap',1.1+rnd()*.9);if(g.i%3===0)g.go<=0&&(g.go=.46)}for(let i=0;i<9;i++)paper(.16,(rnd()-.5)*1.4,1.2+rnd()*.5);f.next=2.4}
  for(const f of this.C)if(f.done&&(f.next-=dt)<0&&f.k>=1&&f.hold){f.gone=(f.gone||0)+dt}this.clap-=dt;
  if(quiet()&&(this.chat-=dt)<0&&!this.bye){this.chat=5.5;const k=this.more.shift();if(k&&D.kind!=='again'){const l=staffSays(k),n=k==='who'?2:D.rng.int(l.length);line(l[n]);if(k==='who')for(const f of this.C)if(f.kind)f.act('bow',1.6)}else this.chat=0}
  const over=D.kind==='again'?this.t>16&&quiet():(this.t>30&&this.got>=2||this.t>52)&&quiet();if(over&&!this.bye){this.bye=this.t;if(D.kind==='again'){const l=staffSays('leave');line(l[(opt.visit||0)%l.length])}for(const f of this.C)f.act('bow',1.4)}
  if(this.bye&&this.t>this.bye+2&&quiet())D.kind==='again'?go('wake',{kind:1}):go('shelf',{kind:2})},
 aim(){const f=[Math.sin(this.yaw),-.12,Math.cos(this.yaw)],d=7.9;cam.fov=.55;let px=you.x-f[0]*d,pz=you.z-f[2]*d;const r=Math.hypot(px,pz);if(r>RR-1){px*=(RR-1)/r;pz*=(RR-1)/r}cam.p=[px+Math.cos(this.yaw)*1.25,3.35,pz-Math.sin(this.yaw)*1.25];cam.f=f;cam.u=[0,1,0];cam.look()},
 view(o){air.amb=[1.04,1.01,1];air.L=[];air.fog=[.8,.74,.66,.35];air.r=[14,30];air.vig=.22;air.glow=.16;this.aim();wipe(o);behind(o,roomSky(this.v,{lit:.8,doors:this.v?4+this.v%3:5}));youNow();
  for(const f of this.C)f.draw();
  // the word stands above their two hands, clear of everybody
  for(const f of this.C)if(f.hold&&!(f.gone>1.2)&&f.vis>0){const X_=cam.X,g=f.gone||0,sc=.046*ez(f.vis)*(g?Math.max(.01,1-g/1.2):1),up=Math.max(f.top,f.hand[1])+.5+g*1.2,px=f.x-cam.Z[0]*.3,pz=f.z-cam.Z[2]*.3,w_=(f.hold[0].length*7+8)*sc*(1-ez(f.k)),h_=15*sc;if(w_>.05){Q(4,null,px+cam.Z[0]*.12,up-h_*.55-.05,pz+cam.Z[2]*.12,X_[0]*(w_+.1),0,X_[2]*(w_+.1),0,h_+.1,0,{c:INKC});Q(4,null,px+cam.Z[0]*.06,up-h_*.55,pz+cam.Z[2]*.06,X_[0]*w_,0,X_[2]*w_,0,h_,0,{c:[1,.97,.88],near:.9})}drawWord(f.hold[0],px,up,pz,ez(f.k),sc,[.2,.14,.26],{ic:thing(f.hold[1]),g:0})}
  if(this.back)this.moved(o);if(this.t>5)lure(you.x,0,you.z,me.dt);flush(o)},
 moved(){}};

// ---- 5 the shelves. Drawn flat, at the plants' own size
const CW=66,CH=78,PW=44;
const plank=(n,c)=>A.make(n,66,7,p=>{p.rect(0,0,66,7,c,{});for(let i=0;i<9;i++)p.rect((i*23)%60,1+i%5,7+i%6,1,c,{z:4,t:-.8});p.rect(0,0,66,1,c,{z:6,t:1.2});p.rect(0,6,66,1,c,{z:6,t:-1.4})},{line:0});
const cardArt=()=>A.make('tag',16,9,p=>{p.rect(0,0,16,9,M.cream,{t:1});p.rect(2,3,9,1,'#4a3a5a',{z:4,flat:1});p.rect(2,5,6,1,'#9a7a6a',{z:4,flat:1})},{line:0});
const whyShelf=()=>{try{return typeof Why!=='undefined'?Why.shelf():null}catch(e){return null}};
const blank=()=>A.make('tagb',16,9,p=>{p.rect(0,0,16,9,M.cream,{t:-.4})},{line:0});
SC.shelf={init(){this.cd=undefined;this.cs='shelf';this.sw=this.hold=this.p1=this.f1=0;this.pend=null;this.focus=null;this.lampA=0;UL=1;Object.assign(you,{x:2,z:0,vx:0,vz:0,dir:2,flip:false});this.items=D.all.filter(e=>e.pic||e.make());this.rows=Math.max(2,Math.floor((H-46)/CH));this.nc=Math.ceil(this.items.length/this.rows);this.pw=this.nc*CW;this.gap=190;const wy=this.wy=whyShelf(),T_=words('people').slice(),n=this.pp=[],R_=new Rng(77);this.prow=Math.max(3,Math.floor((H-46)/62));if(wy&&wy.all&&wy.people)T_.splice(T_.length-1,0,...wy.people.map(p=>p.name+(p.job?', '+p.job:'')+'. '+(p.reason||'')));this.T_=T_;this.pc=T_.length||25;this.px0=60+this.pw+this.gap;for(let k=0;k<this.pc;k++)for(let r=0;r<this.prow;r++){const main=r===1,last=k===this.pc-1;if(last&&r!==1)continue;n.push({k,r,main,t:main?T_[k]:null,seed:k*13+r*7,last})}
  this.end=this.px0+this.pc*PW+120;this.on=-1;this.row=1;this.open=new Map();this.same=0;this.fx=0;late=0;this.st=0;air.outHue=0;this.said={};this.camX=0;
  for(const q of n)work.push(()=>{if(q.last)return;const r=new Rng(q.seed*991+5),k=typeof randomLook==='function'?randomLook(r):{...D.look,topC:r.pick(Maker.TC)};if(/boy|smacked/.test(q.t||'')||/She was nine|six\\./.test(q.t||'')){k.age='child'}q.pic=person(k,q.r%3===2&&!q.main?2:0,0)})},
 X(){return you.x*TS},
 tick(dt){toil(calm()?4:6);const[ix,iz]=input(),x=this.X();if(!this.f1&&this.t>1.4){this.f1=1;const l=staffSays('plants');if(l.length){line(l[0]);this.hold=1}}for(let c=Math.max(0,Math.floor((x-200)/CW)-1);c<Math.min(this.nc,(x+140)/CW);c++)for(let r=0;r<this.rows;r++)if(Math.abs(60+(c+.5)*CW-x)<135){const ko=c+'.'+r,op=this.open.get(ko)||0;if(op<1){if(!op)paper(.1,clamp((60+(c+.5)*CW-x)/160,-1,1),1.2);this.open.set(ko,Math.min(1,op+dt*(1.1+hash2(c,r)*.7)))}}
you.walk(ix+(ix===0&&this.t>4&&!this.sayOn?.06:0),0,calm()?4.4:6,dt);you.dir=you.mv?2:0;you.x=clamp(you.x,2,(this.end-20)/TS);if(iz&&(this.rk=(this.rk||0)-dt)<0){this.rk=.28;this.row=clamp(this.row+Math.sign(iz),0,this.rows-1);snd('place',{v:.2,rate:1.6})}if(!iz)this.rk=0;
  let i=-1;const P_=this.T_,sh=TR().shelf||{};if(x<60+this.pw&&x>50){const c=clamp(Math.floor((x-60)/CW),0,this.nc-1);i=c*this.rows+this.row;if(i>=this.items.length)i=this.items.length-1;if(i!==this.on){this.on=i;const e=this.items[i],r=a=>a&&a.length?a[(i*7+3)%a.length]:'{name}. Day {day}.';snd('place',{v:.25,rate:1.3});note(Math.round(e.hue/26)%12,{v:.1,i:e.dud?'gui':'kal'});this.pend={t:.22,x:fill(e.dud?r(sh.failed):e===D.first?(sh.kept||[])[0]:e.s&&(e.s.count||0)<1?r(sh.cut):e.s&&(e.s.fate==='wild'||i%9===4)?r((sh.kept||[]).slice(0,2)):r(sh.plant),{name:e.name,day:e.day,n:2+e.day%40})}}}
  else if(x>60+this.pw+40&&x<this.px0-20){if(!this.same){this.same=1;this.on=-2;sayT.on&&(sayT.t=0);if(D.same)line(fill((sh.same||[''])[0],{n:big(D.same)}),{d:4.5});snd('place',{v:.4,rate:.7})}}
  else if(x>=this.px0-10){const c=clamp(Math.floor((x-this.px0)/PW),0,this.pc-1);if(1e4+c!==this.on){this.on=1e4+c;{const m=!this.p1?'people':this.p1<2&&c>this.pc*.55?'table':0;if(m){this.p1=(this.p1||0)+1;const s=staffSays(m);if(s.length){hush();sayT.gap=0;line(s[m==='people'?0:D.rng.int(s.length)]);this.hold=1}}}snd('place',{v:.22,rate:1.1});this.pend={t:.3,x:c===this.pc-1&&this.wy&&this.wy.me&&this.wy.me.born&&this.wy.me.line||fill(P_[c],{name:D.look.name||G.look&&G.look.name||''}),d:c===this.pc-1?6:0}}}
  if(this.hold&&quiet())this.hold=0;if(this.pend&&!this.hold&&(this.pend.t-=dt)<0){sayT.q.length=0;if(sayT.on)sayT.t=0;sayT.gap=0;line(this.pend.x,{mute:1,d:this.pend.d||2.4+this.pend.x.length*.05});this.pend=null}
  this.row_=fol(this.row_===undefined?this.row:this.row_,this.row,.0005,dt);const lim=clamp(x-W*.42,0,Math.max(0,this.end-W+30));this.camX=fol(this.camX,lim,.004,dt);
  if(x>this.px0+(this.pc-41)*PW&&this.wy&&this.wy.new&&!this.sw){this.sw=1;if((this.wy.surprise||[]).length){this.pend=null;sayT.q.length=0;if(sayT.on)sayT.t=0;this.hold=1;line(this.wy.surprise.slice())}try{Why.shelfSeen()}catch(e){}}// your own card. Walk on to leave it as it is
  if(x>this.end-150&&!this.pend&&!this.hold&&this.cd===undefined&&quiet()){this.cd=0;try{const c=typeof Why!=='undefined'&&Why.card&&!(this.wy&&this.wy.me&&this.wy.me.born)?Why.card():null;if(c){this.cs=c.state;if(c.ask&&c.ask.length){this.cd=c.ask;choices(c.ask.map(a=>a[1]),k=>this.card(k))}}}catch(e){console.warn('trip why',e)}}
  if(this.cd&&K.num){const k=K.num-1;K.num=0;this.card(k)}if(!this.cd)K.num=0;if(this.cd&&x>this.end-34){this.cd=0;choices(null)}
  this.lamp(dt);
  if(x>this.end-30&&quiet()){this.done9=(this.done9||0)+dt;if(this.done9>.4){this.done9=0;go('desk',{kind:2})}}},
 lamp(dt){const oi=this.on,I=oi>=0&&oi<1e4?[60+(Math.floor(oi/this.rows)+.5)*CW-this.camX,36+(oi%this.rows+1)*CH-24]:oi>=1e4?[this.px0+(oi-1e4+.5)*PW-this.camX,36+2*62-21]:null;if(I){if(!this.focus)this.focus=I;this.focus=[fol(this.focus[0],I[0],.0008,dt),fol(this.focus[1],I[1],.0008,dt)]}this.lampA=fol(this.lampA||0,I?1:0,.02,dt);},
 card(k){const a=this.cd&&this.cd[k];if(!a)return;this.cd=0;choices(null);paper(.4);snd('place',{v:.4,rate:1.4});try{const c=Why.card(a[0])||{};this.cs=c.state||this.cs;const l=[].concat(c.lines||[]);sayT.on&&(sayT.t=.1);if(l.length){line(l);this.clap=1}}catch(e){console.warn('trip why',e)}},
 view(o){const cx=Math.round(this.camX),x=this.X(),fl=36;air.amb=[.8,.74,.82];air.vig=.26;air.glow=.3;air.fog=[0,0,0,0];const pal=roomPal(0);cam.fov=.6;cam.p=[0,0,0];cam.f=[0,0,1];cam.u=[0,1,0];cam.look();air.L=[[x-cx,fl+70,-40,210,[.8,.74,.6]]];if(x>this.px0-200)air.L.push([this.px0+this.pc*PW-cx-20,fl+70,-30,170,[.7,.55,.35]]);{if(this.focus)air.L.push([this.focus[0],this.focus[1]-14,-34,86,mul([.95,.8,.5],this.lampA)])}
  wipe(o);behind(o,{k:3,P:[[.1,.075,.13],[.42,.33,.4]],A:[cx,0,0,0]});
  const pk=plank('plank',M.wood),pd=plank('plank2',M.dark),tag=cardArt(),fr=cardArt();const ft=Math.floor(T*1.2);
  const lay=(x0,cols,cw,ch,rows)=>{const a=Math.max(0,Math.floor((cx-x0)/cw)-1),b=Math.min(cols,Math.ceil((cx+W-x0)/cw)+1);for(let c=a;c<=b;c++)for(let r=0;r<=rows+1;r++){const X=x0+c*cw-cx,y=fl+r*ch;if(c<b)Q(0,pk,X+cw/2,y-7,8,cw+1,0,0,0,7,0);if(r<=rows)Q(0,pk,X,y+ch/2-4-ch/2+2,9,0,ch,0,-5,0,0,{c:[.8,.74,.78]})}return[a,b]};
  // plants
  const[a,b]=lay(60,this.nc,CW,CH,this.rows);for(let c=a;c<b;c++)for(let r=0;r<this.rows;r++){const i=c*this.rows+r,e=this.items[i],X=60+(c+.5)*CW-cx,y=fl+r*CH;if(!e)continue;const d=Math.abs(X+cx-x),ko=c+'.'+r;let op=this.open.get(ko)||0;const s=Math.min(1,(CW-10)/e.pic.w,(CH-13)/e.pic.h),k=s>=1?1:s>.5?.5:s>.334?1/3:.25,on=i===this.on,sq=1;
   if(op>0){Q(0,e.pic,X,y+1,4,e.pic.w*k,0,0,0,e.pic.h*k*sq,0,{c:on?[1.3,1.26,1.18]:W1,flip:d<135&&X+cx>x&&hash2(i,3)>.5});Q(0,tag,X+18,y-7,2,16,0,0,0,9,0,{c:on?[1.3,1.25,1.1]:[.8,.78,.76]})}
   if(op<1){const u=ez(op)*PI*.62,w=(CW-6)/2,q=Math.cos(u),z=Math.sin(u);for(const e2 of[-1,1])Q(0,sheets()[(i*3+(e2>0?1:0))%14],X+e2*(CW/2-3-w*q/2),y,0-z*5,w*q*-e2*-1,z*9*e2,-z*w*e2,0,CH-9,0,{paper:1,b:mul(e.col,.5),c:[.92,.88,.84]})}}
  // a small card on an empty shelf
  {const X=60+this.pw+this.gap/2-cx;if(X>-120&&X<W+120){Q(0,pk,X,fl+38,8,66,0,0,0,7,0);Q(0,pk,X-30,fl,9,0,38,0,-5,0,0);Q(0,pk,X+30,fl,9,0,38,0,-5,0,0);Q(0,tag,X,fl+45,2,32,0,0,0,18,0,{c:[1.25,1.2,1.1]})}}
  // people
  {const x0=this.px0,[p,q]=lay(x0,this.pc,PW,62,this.prow);for(const e of this.pp){if(e.k<p||e.k>q)continue;const X=x0+(e.k+.5)*PW-cx,y=fl+e.r*62,on=e.main&&1e4+e.k===this.on;if(e.last){const m=you.pic(you.mv?2:0);Q(0,m,X,y+1,3,m.w,0,0,0,m.h,0,{flip:!you.flip&&you.mv,c:on?[1.3,1.25,1.15]:W1});if(!(this.wy&&this.wy.me&&this.wy.me.born)&&this.cs!=='taken')Q(0,this.cs==='turned'?blank():tag,X+8,y-8,2,16,0,0,0,9,0,{c:[1.3,1.25,1.1]});continue}const f=e.pic;if(!f)continue;const g=.86+.36*hash2(e.seed,4),old=1-e.k/this.pc,tint=on?[1.25,1.2,1.1]:[g*(1-.05*old),g*(1-.16*old),g*(1-.3*old)];Q(0,f,X,y+1,4,f.w,0,0,0,f.h,0,{c:tint,flip:hash2(e.seed,1)>.5});if(e.main)Q(0,tag,X+8,y-8,2,16,0,0,0,9,0,{c:on?[1.3,1.25,1.1]:[.8,.78,.76]})}}
  // one of them walks along with you
  {UL=17;const h=this.hp||(this.hp=new Being(4242+(opt.visit||0),{H:40}));h.H=40;const tx=x-cx-30*(you.flip?-1:1);h.x=fol(h.x,tx,.02,me.dt);h.y=7;h.z=-70;h.face=PI+(tx>h.x+3?-1.1:tx<h.x-3?1.1:0)+(this.focus?clamp((h.x-this.focus[0])*.01,-.5,.5):0);h.st=this.clap>0?'clap':h.st;h.tick(me.dt,you);h.x=fol(h.x,tx,.02,me.dt);h.tx=h.x;h.tz=h.z;h.draw({sh:0});UL=1}
  // and a small lamp hangs wherever you are looking
  if(this.focus&&this.lampA>.05){const l=A.make('lampS',14,16,p=>{p.rect(6,0,1,6,M.brass,{z:2});p.stroke([[7,5],[7,10]],2,6,M.gold,{z:6});p.ball(7,12,2.6,2.6,['#c8781e','#f0a030','#ffd060','#fff0a0','#fffbe0'],{z:12,e:.9})});Q(0,l,this.focus[0],this.focus[1],-20,14,0,0,0,16,0,{g:.6*this.lampA,a:this.lampA})}
  // you, and the floor under all of it, which shows it again
  const m=you.pic();Q(0,m,x-cx,6,-90,m.w,0,0,0,m.h,0,{flip:you.dir===2&&you.flip});for(let i=-1;i<W/66+1;i++){Q(0,pd,((i*66-cx)%66+66)%66+i*66,0,30,67,0,0,0,29,0,{c:[.7,.62,.7]})}
  // posts slide by in front, faster than you
  for(let i=0;i<Math.ceil(this.end/420)+1;i++){const X=i*620+300-cx*1.55;if(X<-60||X>W+60)continue;Q(4,null,X,0,-140,15,0,0,0,H,0,{c:[.09,.07,.12]});Q(4,null,X-6,0,-141,2,0,0,0,H,0,{c:[.2,.15,.22]})}
  flush(o,1)}};

// ---- 6 the new one, and 7 what they give you
const fan=()=>{if(D.fan)return D.fan;const r=D.rng,o=[];const rows=['03:14:07','4 011 days','Good morning','No action','bread   0.10','sea   holding','Wednesday'];for(let i=0;i<7;i++)o.push(A.put('fan'+i,40,26,p=>{const t=type(rows[i],13),t2=type(String(4011-i*571),13);for(let y=0;y<26;y++)for(let x=0;x<40;x++){let c=(y>>2)%2?[206,226,204]:[250,247,236];if(x<4||x>35)c=[244,240,226];if((x===1||x===2||x===37||x===38)&&y%4<2)c=[120,110,120];if(!y||y===25)c=[150,150,150];if(!x||x===39)c=[60,52,66];p(x,y,c)}for(const[t_,Y]of[[t,4],[t2,14]])for(const[x,y]of t_.p)if(x<30)p(5+x,Y+y,[52,62,72])}));return D.fan=o};
const box=(x,y,z,w,h,d,f,t,s)=>{Q(f[0],f[1],x,y,z-d/2,w,0,0,0,h,0,{c:f[2]});Q(t[0],t[1],x,y+h,z-d/2,w,0,0,0,0,d,{c:t[2]});if(s)for(const e of[-1,1])Q(s[0],s[1],x+e*w/2,y,z,0,0,d*e,0,h,0,{c:s[2]})};
// the new one. Everybody else in the room is folded anyhow; this one is square to the edge of the desk
const pageArt=n=>A.make('pg'+n,30,28,p=>{p.rect(0,0,30,28,['#4a5a58','#8fa39c','#c9d6cc','#eef4ea','#ffffff'],{});p.rect(0,0,30,7,ramp(158,.42,.34),{z:3});p.rect(3,25,24,1,'#9ab8a4',{z:4,flat:1});for(const x of[6,22])p.rect(x,0,3,5,M.iron,{z:9});const t=type(String(n),20),w=t.w;for(const[x,y]of t.p)p.rect(Math.round(15-w/2+x),Math.round(6+y),1,1,'#243b38',{z:5,flat:1})});
const HANDS=[[[-.72,.02,-1.35],[.72,.02,-1.35]],[[-.16,.05,-1.4],[.16,.1,-1.42]],[[-.8,.34,-1.2],[.8,.34,-1.2]],[[-1.5,.02,-1.3],[.5,.02,-1.4]],[[-.45,.02,-1.45],[.45,.02,-1.45]],[[-.3,.62,-1],[.72,.02,-1.35]]];
const newOne=(x,y,z,t,k,no,self)=>{const f=fan(),w=1.6,ph=.44,lt=[1.16,1.16,1.12],dk=[.5,.58,.56],nod=k?Math.max(0,Math.sin(t*2.3))*.05:0,top=y+4*ph,q=self.hq=self.hq||{i:0,t:2,a:HANDS[0][0],b:HANDS[0][1]};
 const slab=(X,Y,Z,W_,H_,D_,pic,c=lt,s=dk)=>{const e=.055;Q(4,null,X,Y-e,Z+.2,W_+e*2,0,0,0,H_+e*2,0,{c:INKC});const sx=X+(cam.p[0]<X?-1:1)*W_/2;Q(4,null,X,Y+H_,Z,W_,0,0,0,0,D_,{c:mul(lt,.98)});Q(4,null,sx,Y,Z+D_/2,0,0,D_,0,H_,0,{c:s});Q(pic?0:4,pic||null,X,Y,Z,W_,0,0,0,H_,0,{c:c})};
 for(let i=0;i<4;i++)slab(x,y+i*ph,z,w,ph-.02,.6,f[(i*2+(no>>1))%7]);// a square-cut collar, a neck, a page for today
 slab(x,top,z+.06,.74,.14,.4,null,[.3,.5,.43],[.16,.28,.25]);const hy=top+.18-nod;slab(x,hy,z-.06,1.4,1.3,.42,pageArt(14+no%14));
 {const u=self.flip>0?self.flip:0;if(u>0){const a=u*2.6;Q(0,pageArt(13+no%14),x,hy+1.3,z-.1,1.4,0,0,0,-1.3*Math.cos(a),-1.3*Math.sin(a),{paper:1,b:[.8,.86,.8]})}}
 // it has been given nothing to do with its hands
 if((q.t-=me.dt)<0){q.t=k?1.3+rnd():2.2+rnd()*2;q.i=(q.i+1+(rnd()*4|0))%HANDS.length}q.a=vmix(q.a,HANDS[q.i][0],1-Math.pow(.004,me.dt));q.b=vmix(q.b,HANDS[q.i][1],1-Math.pow(.004,me.dt));for(const[s,h]of[[-1,q.a],[1,q.b]]){const S_=[x+s*(w/2+.09),top-.1,z+.2],E=[x+s*(w/2+.3),y+.52,z-.25],P_=[x+h[0],1.42+h[1],z+h[2]];strip3(S_,E,.24,.5,lt,dk);strip3(vadd(E,cam.Z,-.05),P_,.22,.5,[1.02,1.1,1.02],dk);for(let i=-1;i<=1;i++){const g=vadd(P_,cam.Z,-.1);strip3(g,[g[0]+i*.09-s*.03,g[1]+(q.i===5&&s<0?.2:-.01),g[2]-.16],.075,.5,PAPER,[.7,.72,.7],{d:0})}}};
const giftArt=g=>{if(!g)return null;if(g.pic!==undefined)return g.pic;let b=null;try{const s=g.sp;if(s&&s.look){const look=s.body&&typeof s.body==='object'&&!s.look.odd?{...s.look,odd:s.body}:s.look;b=A.raw('gift'+(g.id||g.n)+(opt.visit||1),Flora.art(look,2,1)||plantArt(look,2,1))}}catch(e){console.warn('trip gift',e)}return g.pic=fine(b||D.icons[(g.i||0)%D.icons.length].make())};
SC.desk={init(){Object.assign(you,{x:-3.1,z:-3.3,vx:0,vz:0,dir:1});this.st=0;this.node=null;this.v=0;this.hq=null;this.flip=0;this.C=crowd(qual()>1?8:6);this.C.forEach((f,i)=>{const e=i&1?1:-1,k=i>>1;f.x=f.tx=e*[3.1,4.6,5.9,2.3][k];f.z=f.tz=[2.9,1.7,3.4,6][k];f.re=2+i*1.3});this.G=(opt.gifts||[]).slice(0,3).map((g,i)=>({...g,i}));this.box=this.G.map((g,i)=>{const f=new Folk(6000+i*77+(opt.visit||1),{n:9,s:1.35});f.x=(i-1)*2.7;f.y=1.42;f.z=.35;f.k=0;return f});this.g=0;this.close=0;this.say0=0;late=-99;this.near=-1},
 ask(id){const n=(words('newone')||{})[id];if(!n){this.after();return}this.node=n;this.ch=0;line(n.say);this.flip=1;this.seen=(this.seen||0)+1},
 // what the marks and the cards add, if that part of the game is there: one question, one card
 after(){this.node=null;this.ch=0;this.wq=(this.wq||0)+1;try{if(typeof Why!=='undefined'){if(this.wq===1){if(Why.canAsk&&Why.canAsk('room')){const q=Why.question('room');if(q&&q.a&&q.a.length){this.node={say:q.q,ask:q.a.map(a=>[a[1],()=>[].concat(Why.answer('room',a[0])||[])])};line(q.q);return}}}}}catch(e){console.warn('trip why',e)}this.st=2},
 pickTalk(k){const n=this.node;if(!n||!this.ch||!n.ask[k])return;choices(null);this.ch=0;const id=n.ask[k][1];note(6+k,{v:.12});if(typeof id==='function'){let l=[];try{l=id()}catch(e){}this.node={ask:[]};if(l.length)line(l);return}this.ask(id)},
 tick(dt){const[ix,iz]=input(),c=calm();if(this.st<4)you.walk(ix,iz,4,dt);you.x=clamp(you.x,-4.2,4.2);you.z=clamp(you.z,-6,-2.1);if(this.flip>0)this.flip=Math.max(0,this.flip-dt*1.3);for(const f of this.C)f.tick(dt,you);toil(3);
  if(this.st===0&&this.t>1.6){this.st=.5;const s=staffSays('newone');if(s.length)line([s[0],s[3]||s[1]])}if(this.st===.5&&(quiet()&&this.t>3)){this.st=1;this.ask('start')}
  if(this.st===1&&this.node&&quiet()&&!this.ch){if(!this.node.ask||!this.node.ask.length)this.after();else{this.ch=1;choices(this.node.ask.map(a=>a[0]),k=>this.pickTalk(k))}}if(this.st===1&&this.ch){if(K.num){const k=K.num-1;K.num=0;this.pickTalk(k)}}K.num=this.st>=3?K.num:0;
  if(this.st===2){this.node=null;choices(null);if(!this.G.length){this.st=5;this.et=0}else{this.st=3;this.gt=0;const s=staffSays('leave');line(s[2]);for(let i=0;i<3;i++){snd('place',{v:.4,rate:.8+i*.1,at:.3+i*.35,pan:(i-1)*.6});glass(3+i*2,(i-1)*.6,.05)}}}
  if(this.st===3){this.gt+=dt;let n=-1,nd=1.35;for(let i=0;i<3;i++){const d=Math.abs(you.x-(i-1)*2.7);if(d<nd&&you.z>-4.2){nd=d;n=i}}if(!you.mv&&ms.moved&&performance.now()-ms.moved<4000&&ms.y>.3&&ms.y<.85){const w=(ms.x-.5)*2;const q=Math.round(w*2.1);if(Math.abs(q)<2&&Math.abs(w)<.75)n=q+1}if(n!==this.near){this.near=n;if(n>=0){paper(.4,(n-1)*.6);glass(5+n*2,(n-1)*.6,.04);sayT.q.length=0;if(sayT.on)sayT.t=0;sayT.gap=0;const g=this.G[n];if(g)line(g.n+'. '+(g.x||''),{mute:1,d:60,gift:1})}else if(sayT.on&&sayT.on.gift)sayT.t=0}
   this.box.forEach((f,i)=>f.k=clamp(f.k+dt*(i===n?.9:-.7)));let k=-1;if(this.gt>1){if(K.num){k=K.num-1;K.num=0}else if((act||ms.hit&&ms.y>.3&&this.gt>1.6)&&this.near>=0)k=this.near}if(k>=0&&k<this.G.length){picked=k;this.st=4;this.et=0;sayT.q.length=0;if(sayT.on)sayT.t=.1;snd('n_swell',{v:.35,rate:.7});paper(.6);for(const f of this.C)f.act('clap',1+rnd()*1.4);const s=staffSays('leave');line([s[0],s[1]])}}
  if(this.st===4){this.et+=dt;this.box.forEach((f,i)=>f.k=clamp(f.k+dt*(i===picked?.5:-.9)));if(this.et>3&&quiet())go('wake',{kind:1})}if(this.st===5&&(this.et+=dt)>1)go('wake',{kind:1})},
 view(o){air.amb=[.72,.68,.76];air.L=[[1.4,3.6,-.4,6,[.6,.5,.32]],[-1,2.2,-5,5,[.2,.18,.2]]];air.fog=[.5,.45,.44,.45];air.r=[15,30];air.vig=.3;air.glow=.2;const g=this.st>=3?band(this.gt||0,0,1.5):0,in1=band(this.t,0,3);cam.fov=.6;cam.p=[you.x*.12+.2,lerp(3.5,3.3,g),lerp(-12,-8.7,in1)];cam.f=[-you.x*.008,lerp(-.06,-.1,g),1];cam.u=[0,1,0];cam.look();wipe(o);behind(o,roomSky(this.v,{lit:lerp(1,.6,in1)}));for(const f of this.C)f.draw();
  const wd=plank('plank',M.wood),lt=[1.06,1.02,.98];const dz=.4;for(let i=0;i<4;i++){const y=i*.33;Q(0,wd,-2.1,y,dz-.7,4.2,0,0,0,.34,0,{c:lt});Q(0,wd,2.1,y,dz-.7,4.2,0,0,0,.34,0,{c:lt})}for(let i=0;i<4;i++)for(const s of[-1,1])Q(0,wd,s*2.1,1.34,dz-.7+i*.36,4.2,0,0,0,.001,.37,{c:[1.24,1.2,1.12]});Q(4,null,0,.02,dz-1.1,9,0,0,0,0,.5,{c:[.2,.14,.24],a:.4});
  // the chair they kept for it, a little too big
  const ch=2.1;for(const s of[-1,1]){Q(0,wd,s*1.3,0,ch+.9,0,3.9,0,-.26,0,0,{c:[.72,.6,.62]})}for(let i=0;i<5;i++)Q(0,wd,0,1.75+i*.5,ch+.92,2.7,0,0,0,.3,0,{c:[.84,.7,.7]});newOne(0,1.2,ch,T,this.node&&!quiet()?1:0,this.seen||0,this);Q(0,thing('lamp'),2.7,1.35,dz+.25,1.5,0,0,0,1.5,0,{g:.35});
  Q(0,cardArt(),-3.4,1.35,dz-.35,.9,0,0,0,.42,.16,{near:.4});Q(0,A.of(icon('bell2')),3.5,1.35,dz-.2,.8,0,0,0,.8,0,{near:.4});
  // three folded things
  if(this.st>=3)this.box.forEach((f,i)=>{const u=band(this.gt,.2+i*.35,1.1+i*.35);if(u<=0)return;const ch_=this.st===4,me_=i===picked,k=ez(f.k),rise=ch_&&me_?band(this.et,0,2.4):0,go_=ch_&&!me_?band(this.et,0,1):0;if(go_>=1)return;f.fold+=me.dt*(.1+.12*k);if(f.fold>=1){f.fold=0;f.pose()}f.s=(1.3+.25*k)*(.2+.8*u)*(1-go_);const X=lerp((i-1)*2.7,0,rise),Y=1.42+k*.25+rise*.35;f.x=X;f.y=Y;f.z=lerp(dz-.2,-.7,rise);f.yaw=T*.25+i*2;f.draw({open:.12+.5*k,g:k*.12,near:.6});const a=giftArt(this.G[i]);if(a&&k>.02){const m=.5*Math.min(5.2/(a.h/TS),5.2/(a.w/TS),1)*(.35+.65*k)*(1-rise*.25);Q(0,a,X,Y+.55+k*.75,f.z-1,a.w/TS*m,0,0,0,a.h/TS*m,0,{g:.15+.5*k,a:clamp(k*1.4),near:1.4})}});
  if(this.st<4||this.et<2){if(this.st===4){you.dir=1;you.mv=0}youNow()}flush(o)}};
// ---- 8 waking. The whole room folds itself up, smaller each time, into the thing in your hand; then nothing; then the game has you back
SC.wake={init(){held=null;hush();this.f=new Folk(6000+Math.max(0,picked)*77+(opt.visit||1),{n:9,s:1.1});late=-99;this.k=0},
 // one side of the sheet: the last thing you saw, or their writing
 side(k,c,r,u,w,h,lt,ox=0,oy=0){const px=H/10.8;if(!(k&1)){const a=w*px,b=h*px;Q(2,[(W-a)/2+ox*px,(H-b)/2+oy*px,a,b],c[0]-u[0]*h/2,c[1]-u[1]*h/2,c[2]-u[2]*h/2,r[0]*w,r[1]*w,r[2]*w,u[0]*h,u[1]*h,u[2]*h,{c:[lt,lt,lt],nofog:1});return}
  const nx=Math.max(1,Math.round(w/1.8)),ny=Math.max(1,Math.round(h/1.8)),tw=w/nx,th=h/ny,cs=roomPal(0);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=(i+.5)*tw-w/2,y=j*th-h/2,p=[0,1,2].map(q=>c[q]+r[q]*x+u[q]*y),q=mixA([1,.96,.88],cs[2+(i+j+k)%3],.22),b=.66*lt/Math.max(.6,q[0]*.3+q[1]*.6+q[2]*.1);Q(0,sheets()[(i*5+j*3+k)%14],p[0],p[1],p[2],r[0]*tw,r[1]*tw,r[2]*tw,u[0]*th,u[1]*th,u[2]*th,{c:mul(q,b*.86),nofog:1})}},
 tick(dt){const c=calm(),N=6,q=clamp(this.t/(c?9:7)),p=N*q*(.85+.15*q),i=Math.min(N,Math.floor(p));this.n=i;this.u=i>=N?0:p-i;fade.v=band(this.t,c?9:7.1,c?11:8.8);if(i!==this.k){this.k=i;note(9-i,{v:.13,i:'kal'});if(i<N)paper(.45-.04*i,0,1+i*.06)}if(!this.s){this.s=1;paper(.5);snd('stone',{v:.12,rate:.6})}this.f.fold+=dt*.25;if(this.f.fold>=1){this.f.fold=0;this.f.pose()}if(this.t>(c?11.2:9))finish()},
 view(o){air.amb=[1,1,1];air.L=[];air.fog=[0,0,0,0];air.vig=.3;air.glow=.2;cam.fov=.6;cam.p=[0,0,-9];cam.f=[0,0,1];cam.u=[0,1,0];cam.look();wipe(o,mixA([.3,.25,.27],[.05,.035,.075],band(this.t,0,calm()?8:6)));let w=10.8*W/H,h=10.8;const n=this.n||0;for(let i=0;i<n;i++)i&1?h/=2:w/=2;const u=ez(this.u||0),a=u*PI,ca=Math.cos(a),sa=Math.sin(a);
  if(n>=6){const z=band(this.t,calm()?9:7,calm()?10.8:8.6);this.f.x=0;this.f.y=-.75;this.f.z=-1;this.f.yaw=T*.3;this.f.s=1.1*(1-z*.5);this.f.draw({open:.3*(1-z)+.02});flush(o);return}
  const v=n&1,off=(v?h:w)/4*u,lt=.84+.16*Math.abs(ca),under=.84+.16*Math.abs(ca);if(v){this.side(n,[0,-h/4+off,0],[1,0,0],[0,1,0],w,h/2,a>1.57?under:1,0,-h/4);const d=[0,ca,-sa],m=[0,off+ca*h/4,-sa*h/4-.02];a<PI/2?this.side(n,m,[1,0,0],d,w,h/2,lt,0,h/4):this.side(n+1,m,[1,0,0],[0,-ca,sa],w,h/2,lt)}
  else{this.side(n,[-w/4+off,0,0],[1,0,0],[0,1,0],w/2,h,a>1.57?under:1,-w/4);const d=[ca,0,-sa],m=[off+ca*w/4,0,-sa*w/4-.02];a<PI/2?this.side(n,m,d,[0,1,0],w/2,h,lt,w/4):this.side(n+1,m,[-ca,0,sa],[0,1,0],w/2,h,lt)}flush(o)}};

// ================= 10 beginning, holding and giving back
let cbox=null;const choices=(a,f)=>{if(cbox){cbox.remove();cbox=null}if(!a)return;cbox=document.createElement('div');cbox.id='tripask';a.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.dataset.n=i+1;b.addEventListener('mousedown',e=>{e.stopImmediatePropagation();e.preventDefault();f(i)});cbox.append(b)});document.body.append(cbox)};
let keep_=null;me.jump=0;let escT=0,gone=null;
function start(o={}){if(me.on||!G.land||!G.me)return false;try{opt={kind:'first',visit:1,gifts:[],...o};opt.at=o.at||[G.me.x+.9,G.me.y+.1];engine()}catch(e){console.warn('trip cannot start',e);return false}
 was={draw:Game.draw,frame:Game.frame};keep_={g:keepG(),paused:Game.paused,busy:Game.busy,hide:null,me:{...G.me}};work.length=0;D=null;picked=-1;me.jump=0;T=0;fade.v=0;held=null;escT=0;sayT.q.length=0;sayT.on=null;gone=null;speck.m.clear();A.x=A.y=A.row=0;
 try{gather(opt.kind);D.icons=D.all.filter(e=>e.s).sort((a,b)=>(b.s.fate==='wild'?2:b.s.fate==='new'?1:0)-(a.s.fate==='wild'?2:a.s.fate==='new'?1:0)).slice(0,8)}catch(e){console.warn('trip cannot start',e);was=null;drop();return false}
 me.on=true;Game.paused=true;Game.busy=true;G.me.go=null;Game.frame=frame;for(const k in K)K[k]=0;ms.down=ms.hit=false;for(const k in keys)keys[k]=0;board();for(const[n,f]of ears)addEventListener(n,f,{capture:true,passive:false});GL.hook.air.push(steamPass);UI.untalk&&UI.untalk();const u=document.getElementById('ui');if(u)u.classList.add('hide');S=null;S=SC.steam;S.t=0;me.part='steam';S.init();gone=new Promise(r=>me.end_=r);return true}
function finish(){if(!me.on)return;me.on=false;for(const[n,f]of ears)removeEventListener(n,f,{capture:true});{const i=GL.hook.air.indexOf(steamPass);if(i>=0)GL.hook.air.splice(i,1)}choices(null);strip&&strip.remove();me.sk&&me.sk.remove();strip=null;Game.frame=was.frame;Object.assign(G.me,keep_.me,{go:null,vx:0,vz:0,vy:0});backG(keep_.g);Game.paused=keep_.paused;Game.busy=false;Game.fade=1;Game.fd=null;Game.cam=null;if(typeof Sound!=='undefined'){Sound.dkT=.5}S=null;late=0;const u=document.getElementById('ui');if(u)u.classList.remove('hide');drop();D=null;work.length=0;
 const r={gift:picked>=0?picked:undefined,skipped:!!opt.skipped},f=opt.onEnd;opt={};was=null;me.end_&&me.end_(r);if(f)try{f(r)}catch(e){console.warn('trip end',e)}}
const skip=()=>{opt.skipped=1;hush();choices(null);held=null;Game.fade=0;const g_=S.game;if(g_)capture();if(opt.kind==='first'&&picked<0&&(opt.gifts||[]).length&&!me.jump){me.jump=1;S={};go('desk',g_?{have:1}:{});S.st=2;return}S={};go('wake',g_?{have:1}:{})};
function frame(dt){if(!me.on)return;dt=Math.min(dt,.05);me.dt=dt;T+=dt;try{size();const t0=S;S.t+=dt;if(Sound&&Sound.duck)Sound.duck(0,1);Juice.music&&Juice.music(dt);if((brT-=dt)<0){brT=7.5;air_(.075)}sayTick(dt);
  if(K.escape&&S!==SC.wake){escT+=dt;if(escT>1.4){escT=0;K.escape=0;skip()}}else escT=Math.max(0,escT-dt*2);if(me.sk){me.sk.className=escT>0||T<6?'on':'';me.sk.lastChild.style.width=clamp(escT/1.4)*100+'%'}
  S.tick(dt);act=false;ms.hit=false;if(!me.on||!S||me.dry)return;A.up();
  if(S.game){G.time+=dt;Juice.tick(dt);const f=Game.fade;Game.fade=0;was.draw.call(Game,dt);Game.fade=f;return}
  F.i=1-F.i;const o=F.a[F.i];S.view(o);A.up();foldAway(o,dt);show(o)}catch(e){me.err=e;console.error('trip',e);if((me.bad=(me.bad||0)+1)>4){me.bad=0;finish()}}}
Object.assign(me,{start,finish,frame:dt=>frame(dt),SC,you,go:(n,o)=>{if(S&&S.game)capture();go(n,o||{fold:0,cp:1})},_:{A,air,K,sayT,work,toil,line,ms}});Object.defineProperties(me,{S:{get:()=>S},D:{get:()=>D}});
return me})();
