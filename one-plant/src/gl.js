'use strict';
// ---------- lighting engine (WebGL2). Everything is drawn small, lit per pixel, then scaled up in whole steps so pixels stay clean.
// passes: 1 ground+sprites into colour + bump buffers, 2 shadows, 3 lights, 4 combine, 5 glow, 6 to screen
const GL={};
(()=>{
const HEAD=`#version 300 es
precision highp float;precision highp int;
`;
const NOISE=`
float h21(vec2 p){p=mod(p,4096.);uvec2 q=uvec2(ivec2(p));uint h=q.x*374761393u^q.y*668265263u;h=(h^(h>>13))*1274126177u;return float(h^(h>>16))/4294967295.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+9.)*.15;}
float bayer(vec2 p){ivec2 q=ivec2(mod(p,4.));int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return(float(m[q.y*4+q.x])+.5)/16.;}
`;
const FSV=HEAD+`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const GROUND=HEAD+NOISE+`
in vec2 uv;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform vec2 res,cam,size;uniform float time;uniform sampler2D dA,dB,dC;uniform vec3 dirt[5],grass[5],cold[5],salt[5],dark[5];uniform float wind,indoor;
vec3 pal(vec3 p[5],float l){return p[int(clamp(l,0.,4.))];}
void main(){
 vec2 p=floor(vec2(uv.x,1.-uv.y)*res)+cam;              // world pixel
 vec2 t=p/16.;vec2 tuv=t/size;
 vec4 A=texture(dA,tuv),B=texture(dB,tuv);ivec2 ti=ivec2(clamp(floor(t),vec2(0),size-1.));vec4 C=texelFetch(dC,ti,0);
 float n=fbm(t*.55),n2=vn(p/5.),d=bayer(p),wob=(fbm(t*1.7)-.5)*.7+(n2-.5)*.16;
 vec3 nrm=vec3(0,0,1);float em=0.;
 // bare ground: broad soft patches, dry plates that split apart, few stray pixels
 float l=1.55+n*1.9+(d-.5)*.2;float dry=smoothstep(.44,.56,fbm(t*.23+31.));float crack=1.;
 {vec2 q=t*1.15+vec2(fbm(t*2.1),fbm(t*2.1+5.))*.55,iq=floor(q),fq=q-iq;float a1=9.,a2=9.;vec2 best=vec2(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j);vec2 r=o+vec2(h21(iq+o+61.),h21(iq+o+17.))*.8+.1-fq;float dd=dot(r,r);if(dd<a1){a2=a1;a1=dd;best=iq+o;}else if(dd<a2)a2=dd;}crack=sqrt(a2)-sqrt(a1);
  if(dry>.01){l+=(h21(best+3.)-.5)*.7*dry;if(crack<.055*dry+.02*step(.6,dry)){l-=1.35;nrm.y=.35;}else if(crack<.15*dry){l+=.45;nrm.y=-.25;}}}
 vec2 tc=floor(p/13.);float th=h21(tc+71.);vec2 tq=p-tc*13.-vec2(5.+floor(h21(tc+4.)*4.),8.);float tuft=0.;if(th>.92){float k=floor(th*1000.);float h1=3.+mod(k,3.),h2=1.+mod(k,4.),h3=2.+mod(k*.5,3.);if((tq.x==0.&&tq.y>-h1&&tq.y<=0.)||(tq.x==-1.-step(tq.y,-h2+1.)&&tq.y>-h2-1.&&tq.y<=0.)||(tq.x==2.&&tq.y>-h3&&tq.y<=0.)||(tq.x==3.+step(tq.y,-1.)&&th>.96&&tq.y>-3.&&tq.y<=0.))tuft=1.;if(tq.y==1.&&abs(tq.x-.5)<3.)tuft=-1.;}
 vec2 pc=floor(p/9.);float ph=h21(pc+31.);vec2 pq=p-pc*9.-vec2(2.+floor(h21(pc+5.)*4.),2.+floor(h21(pc+9.)*4.));
 float peb=(ph>.93&&abs(pq.x)<=1.&&pq.y>=0.&&pq.y<=1.)?1.:0.;
 vec3 c=pal(dirt,l);
 float cz=B.r+wob*.35,sz=B.g+wob*.35,dz=B.b+wob*.35;
 if(sz>.42){c=pal(salt,1.6+n*2.4+(d-.5)*.5);if(crack<.05)c=pal(salt,1.);}
 if(dz>.42)c=pal(dark,.7+n*2.8+(d-.5)*.5);
 if(cz>.42){float s=2.3+n*2.+(d-.5)*.4;c=pal(cold,s);if(h21(p)>.9975){c=vec3(1);em=.35;}if(cz<.5)c=pal(cold,1.6+d*.8);}
 if(tuft>0.&&cz<.4)c=mix(pal(dirt,4.),vec3(.78,.66,.36),.6)*(tq.y<-2.?1.1:.85);else if(tuft<0.&&cz<.4)c*=.8;
 if(peb>0.){c=pq.y<1.?c*1.16:c*.74;}
 // stone floor
 if(C.r>.5){vec2 q=t*vec2(1.,1.25);float row=floor(q.y);vec2 b=vec2(q.x*.8+mod(row,2.)*.5,q.y);vec2 f=fract(b);vec2 id=floor(b);float hh=h21(id+77.);
  float keep=h21(id*3.+11.);if(keep>.2&&fbm(t*.8+9.)<.62){vec3 st=mix(mix(vec3(.55,.47,.45),vec3(.74,.66,.58),hh),pal(dirt,2.),.3);float e=min(min(f.x*20.,(1.-f.x)*20.),min(f.y*12.8,(1.-f.y)*12.8));st*=.92+.12*step(.5,vn(p/3.+hh*20.));if(f.y*12.8<1.6)st*=1.13;if(e<1.)st=vec3(.33,.25,.27);if((1.-f.y)*12.8<2.&&e>=1.)st*=.84;c=st;}}
 // near a building the ground keeps its own colour. It is only smoother, with a few small clusters of pebbles and stones to step on
 float hug=A.a,hk=floor(C.g*8.5+.5),lv=step(4.5,hk),hw=hug+wob*.34*step(.02,hug);hk-=lv*4.;
 if(hug>.02&&hk>.5&&A.g<.4&&cz<.42){
  if(hk<1.5&&C.r<.5&&sz<.42){float sm=smoothstep(.2,.5,hw);sm=step(d*.6+.2,sm);c=mix(c,pal(dirt,2.05+n*1.3+(d-.5)*.2),sm);}
  // clusters: most of the ground stays clean
  float cl0=vn(p/19.+hk*7.);vec2 rc=floor(p/7.);float rh=h21(rc+(hk*13.));if(cl0>.66&&rh<.42*hw+.1){vec2 rq=p-rc*7.-vec2(1.+floor(h21(rc+2.)*3.),1.+floor(h21(rc+8.)*3.));float big=step(rh,.12);vec2 ext=hk>1.5&&hk<2.5?vec2(2.+big,1.+big):vec2(1.+big,1.);if(rq.x>=0.&&rq.x<=ext.x&&rq.y>=0.&&rq.y<=ext.y){vec3 sc=hk<1.5?mix(pal(dirt,4.),vec3(.62,.56,.52),.35):hk<2.5?vec3(.68,.61,.55):vec3(.55,.42,.36);c=sc*(rq.y<.5?1.12:.8)*(.85+.3*h21(rc+44.));nrm.y=rq.y<.5?-.4:.3;}else if(rq.y>ext.y&&rq.y<=ext.y+1.&&rq.x>=0.&&rq.x<=ext.x+1.)c*=.8;}
  // round flat stones where people walk up to a house
  if(hk<1.5&&A.b>.42&&C.r<.5){vec2 sg=vec2(13.,9.);float rw=floor(p.y/sg.y);vec2 q=vec2(p.x+mod(rw,2.)*6.,p.y),id=floor(q/sg);float sh1=h21(id+5.);if(sh1>.22){vec2 e=q-id*sg-sg*.5-vec2(h21(id+1.)-.5,h21(id+2.)-.5)*vec2(3.,2.);vec2 rr=vec2(3.6+sh1*2.,2.4+h21(id+3.)*1.3);float r=length(e/rr),r2=length((e-vec2(0,1.))/rr);vec3 sc=mix(pal(dirt,3.),vec3(.66,.61,.58),.6)*(.88+.22*h21(id+7.));if(r<1.){c=sc*(e.y<-rr.y*.35?1.13:e.y>rr.y*.45?.86:1.);nrm.y=e.y<0.?-.2:.2;}else if(r2<1.05)c*=.72;}}
  // tall weeds in the shelter of the wall: green where things live, dry straw where nothing does
  float cl=vn(p/vec2(13.,9.)+80.)+(h21(vec2(p.x,floor(p.y/4.)))-.5)*.14;if(cl>1.05-hw*.46&&hw>.42&&A.b<.3&&sz<.5){float bl=h21(vec2(p.x,floor(p.y/5.)+3.));c=lv>.5?pal(grass,1.1+bl*1.9+(hw<.6?-.4:0.)):mix(pal(dirt,1.+bl*3.),vec3(.7,.55,.3),.4)*(.78+bl*.3);nrm.y-=.1;}
 }
 // damp soil around living things, then grass with blades at the edge
 float g=A.r+wob*.42;float worn=A.b+wob*.35;if(worn>.3)g=min(g,.3-(worn-.3)*.3);
 if(g>.285&&cz<.6||g>.34){c=mix(c,vec3(.33,.2,.17)*(.8+n*.5),C.r>.5?.35:.72);}
 float gr=smoothstep(.36,.4,g);
 if(g>.34){
  float gl=1.5+n*1.5+(vn(t*.9+20.)-.5)*1.4;                       // soft tone patches
  vec2 cell=floor(p/vec2(5.,6.));float ch=h21(cell+3.);vec2 q=p-cell*vec2(5.,6.);
  float sway=floor(sin(time*1.6+cell.x*.7+cell.y*.4)*wind+.5);
  float bx=1.+floor(ch*3.);float tone=0.;
  if(ch>.34){ if(q.x==bx+(q.y<2.?sway:0.)&&q.y<4.)tone=1.; if(q.x==bx+1.&&q.y>=1.&&q.y<5.)tone=-1.; if(q.x==bx-1.&&q.y>=2.&&q.y<4.)tone=.6;}
  vec3 gc=pal(grass,gl+(d-.5)*.35+tone);
  float edge=step(g,.4);                                          // ragged rim
  float blade=step(h21(vec2(p.x,floor(p.y/4.))),.55);
  if(g>.4||blade>0.){c=gc;if(edge>0.)c=pal(grass,gl-.9);nrm.xy+=vec2(tone*.25,-.12);
   // tiny flowers
   vec2 fc=floor(p/7.);float fh=h21(fc+90.);if(fh>.965&&g>.62){vec2 fq=p-fc*7.-3.;float r=abs(fq.x)+abs(fq.y);vec3 fcol=fh>.988?vec3(1.,.93,.75):fh>.976?vec3(1.,.66,.72):vec3(.78,.7,1.);if(r<1.5){c=r<.5?vec3(1.,.8,.35):fcol;}}
  }}
 // tilled beds
 if(C.b>.2){vec2 f=fract(t)*16.;float e=min(min(f.x,15.-f.x),min(f.y,15.-f.y));float r=h21(floor(t)*9.+floor(f/3.));if(e>=1.||r>.45){float fur=mod(f.y+floor(sin(f.x*.8)*.6),5.);vec3 s=C.b>.7?vec3(.27,.16,.17):vec3(.47,.29,.21);c=s*(fur<1.?1.32:fur>3.?.76:1.);nrm.y+=fur<1.?-.4:.25;if(e<1.5)c*=.8;}}
 // chasm with a lit cliff face
 float ch0=B.a+wob*.2;float chU=texture(dB,(t-vec2(0,1.9))/size).a+((fbm((t-vec2(0,1.9))*1.7)-.5)*.7)*.2;
 if(ch0>.5){float deep=clamp((ch0-.5)*3.,0.,1.);c=mix(vec3(.13,.08,.17),vec3(.05,.03,.1),deep);
  if(chU<.5){float k=0.;for(int i=1;i<10;i++){vec2 tt=t-vec2(0,float(i)*.2);if(texture(dB,tt/size).a+((fbm(tt*1.7)-.5)*.7)*.2<.5){k=float(i)/10.;break;}}
   float st=floor(p.y/4.+vn(vec2(p.x/7.,p.y/9.))*2.);vec3 r=pal(dirt,2.4-k*2.2+h21(vec2(floor(p.x/6.+st*.5),st))*.9);c=r*(1.-k*.72);nrm.y=.6;}}
 else if(texture(dB,(t+vec2(0,.12))/size).a+wob*.2>.5)c*=1.18;
 // water: bank on the far side, depth, moving light
 float w=A.g+wob*.3;
 if(w>.5&&ch0<.5){float up=0.;for(int i=1;i<7;i++){vec2 tt=t-vec2(0,float(i)/16.);float ww=texture(dA,tt/size).g+((fbm(tt*1.7)-.5)*.7+(vn(tt*3.2)-.5)*.16)*.3;if(ww<.5){up=float(i);break;}}
  float dp=clamp((w-.5)*2.6,0.,1.);vec3 wc=mix(vec3(.25,.55,.6),vec3(.1,.27,.45),floor(dp*4.+d*.8)/4.);
  float rip=vn(vec2(p.x/11.+time*.25,p.y/3.-time*.12))+vn(vec2(p.x/7.-time*.3,p.y/2.5));if(rip>1.42)wc+=vec3(.12,.2,.2);if(rip>1.6){wc=vec3(.75,.95,.95);em=.18;}
  c=wc;nrm=vec3((vn(p/6.+time*.5)-.5)*.8,(vn(p/5.-time*.4+40.)-.5)*.8,1.);
  if(up>0.){c=up<5.?mix(vec3(.24,.14,.15),vec3(.42,.26,.2),(5.-up)/5.):vec3(.55,.78,.76);nrm=vec3(0,.5,1);}
  o0=vec4(c,1);o1=vec4(normalize(nrm).xy*.5+.5,em,.25);return;}
 else if(w>.42&&w<=.5&&g<.4)c*=.74;
 o0=vec4(c,1);o1=vec4(normalize(nrm).xy*.5+.5,em,0.);
}`;
const SPV=HEAD+`
layout(location=0)in vec4 aPos;   // x,y of the foot (world px), width, height
layout(location=1)in vec4 aUv;    // atlas rect in px
layout(location=2)in vec4 aFx;    // sway, flash, tint light, alpha
layout(location=3)in vec4 aTf;    // scale x, scale y, rotation, ground overlap px
layout(location=4)in vec4 aMul;   // colour multiply, glow
uniform vec2 res,cam;uniform float time,mode;uniform vec2 sun;
out vec2 vU,vL;out vec4 vF,vM;out float vG,vH;flat out float vX;
void main(){vec2 q=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1))[gl_VertexID];
 vec2 wh=aPos.zw;vec2 l=(q-vec2(.5,1.))*wh*vec2(abs(aTf.x),aTf.y);float s=sin(aTf.z),c=cos(aTf.z);l=mat2(c,s,-s,c)*l;
 float up=(1.-q.y)*wh.y*aTf.y;l.x+=aFx.x*up/16.;
 vec2 p=aPos.xy+l;
 if(mode>.5&&mode<1.5){p=aPos.xy+vec2((q.x-.5)*wh.x*abs(aTf.x)+sun.x*up,sun.y*up-1.);}
 if(mode>1.5){p=aPos.xy+vec2((q.x-.5)*(aFx.z>2.?aFx.z:wh.x*.92),(q.y-.5)*max(5.,(aFx.z>2.?aFx.z:wh.x)*.36)-1.);
  if(aFx.z<-.5)p=aPos.xy+vec2((q.x-.5)*wh.x*abs(aTf.x),-up-aFx.z);}   // buildings: their own outline, a few pixels lower
 vec2 u=q;if(aTf.x<0.)u.x=1.-u.x;vU=(aUv.xy+u*aUv.zw);vL=q;vF=aFx;vM=aMul;vG=aTf.w;vX=aTf.x;vH=(1.-q.y)*wh.y;
 p-=cam;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}`;
const SPF=HEAD+NOISE+`
in vec2 vU,vL;in vec4 vF,vM;in float vG,vH;flat in float vX;uniform sampler2D aC,aN;uniform float mode;uniform vec2 cam;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
void main(){
 if(mode>1.5&&vF.z<-.5){if(vL.y<.62)discard;ivec2 b=ivec2(floor(vU));b.y+=int(h21(vec2(floor(gl_FragCoord.x+cam.x),5.))*2.6);if(vU.y-float(b.y)<-99.||texelFetch(aC,b,0).a<.5)discard;o0=vec4(0,.62,vL.y>.8?1.:0.,1);return;}
 if(mode>1.5){vec2 d=(vL-.5)*2.;float r=dot(d,d);if(r>1.)discard;o0=vec4(0,(1.-r)*.95,r<.55&&vG>1.5?1.:0.,1);return;}
 ivec2 u=ivec2(floor(vU));vec4 c=texelFetch(aC,u,0);if(c.a<.5)discard;
 if(mode>.5){float fade=1.-.35*(1.-vL.y);o0=vec4(fade*vF.w,0,0,1);return;}
 vec4 n=texelFetch(aN,u,0);
 if(vF.w<.98&&bayer(gl_FragCoord.xy)>vF.w)discard;
 // the feet sink into the ground: a ragged line of earth and grass eats the lowest pixels
 if(vG>.5&&vH<vG+1.){float k=h21(vec2(floor(gl_FragCoord.x+cam.x),7.));if(vH<k*vG)discard;}
 vec3 col=c.rgb*vM.rgb;if(vG>.5)col*=mix(.7,1.,clamp(vH/6.,0.,1.));
 col=mix(col,vec3(1.,.98,.9),vF.y);
 vec2 nn=n.rg;if(vX<0.)nn.x=1.-nn.x;
 o0=vec4(col,1);o1=vec4(nn,clamp(n.b*vF.z+vM.a+vF.y*.8,0.,1.),vG<-.5?0.:.6);}`;
const LV=HEAD+`layout(location=0)in vec4 aL;layout(location=1)in vec4 aC;uniform vec2 res,cam;out vec2 vP;out vec4 vC;out vec4 vL;
void main(){vec2 q=vec2[6](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(-1,1),vec2(1,-1),vec2(1,1))[gl_VertexID];vP=aL.xy-cam+q*aL.z*vec2(1.,.82);vC=aC;vL=vec4(aL.xy-cam,aL.zw);gl_Position=vec4(vP.x/res.x*2.-1.,1.-vP.y/res.y*2.,0,1);}`;
const LF=HEAD+NOISE+`in vec2 vP;in vec4 vC,vL;uniform vec2 res;uniform sampler2D gN,gS;out vec4 o;
void main(){vec2 p=floor(vP)+.5;vec2 d=(vL.xy-p)*vec2(1.,1.22);float r=length(d)/vL.z;if(r>=1.)discard;
 vec4 g=texture(gN,vec2(p.x,res.y-p.y)/res);vec2 n=g.xy*2.-1.;float nz=sqrt(max(.05,1.-dot(n,n)));
 vec3 L=normalize(vec3(d,vL.w));float ndl=clamp(dot(vec3(n,nz),L),0.,1.);ndl=mix(ndl,1.,.25);
 float a=1.-r;a=a*a*(1.+r);
 float sh=1.;if(vC.a>.5){vec2 st=(vL.xy-p);float len=length(st);vec2 dir=st/max(len,1.);float jit=bayer(p);for(int i=0;i<14;i++){float k=6.+(float(i)+jit)/14.*(len-10.);if(k<6.||k>len-4.)continue;vec2 s=p+dir*k;if(texture(gS,vec2(s.x,res.y-s.y)/res).b>.5)sh-=.16;}sh=max(sh,.22);}
 float q=a*ndl*sh;q=mix(q,(floor(q*9.+bayer(p))/9.),.55);
 o=vec4(vC.rgb*q,1);}`;
const COMB=HEAD+NOISE+`in vec2 uv;out vec4 o;uniform sampler2D gC,gN,gS,gL;uniform vec2 res,cam;uniform float time,day,ray,mist,cloud;uniform vec3 amb,sunC,mistC;uniform vec3 sunD;
void main(){vec4 a=texture(gC,uv),g=texture(gN,uv),s=texture(gS,uv);vec3 L=texture(gL,uv).rgb;vec2 p=floor(vec2(uv.x,1.-uv.y)*res)+cam;
 vec2 n=g.xy*2.-1.;float nz=sqrt(max(.05,1.-dot(n,n)));float ndl=clamp(dot(vec3(n,nz),normalize(sunD)),0.,1.);
 float cl=mix(1.,smoothstep(.36,.56,fbm(p/170.+vec2(time*.012,time*.005))),cloud);
 float isSp=step(.5,g.a);float sh=s.r*(1.-isSp*.9);float ao=1.-s.g*.62*(1.-isSp);
 vec3 lit=amb*ao+sunC*(.35+.65*ndl)*(1.-sh*.82)*mix(.55,1.,cl)*mix(ao,1.,.5)+L;
 vec3 c=a.rgb*lit;
 c+=a.rgb*g.b*1.55;                                                   // things that glow by themselves
 if(g.a>.2&&g.a<.3){float sk=.5+.5*vn(p/vec2(9.,3.)+time*.4);c+=(amb*.16+L*.35+sunC*.07)*sk;} // water picks up the sky
 // sunbeams: soft slanted shafts that drift, only early and late
 if(ray>.01){vec2 q=vec2(p.x*.8+p.y*.62,p.y)/90.;float b=fbm(vec2(q.x*1.7+time*.02,1.3))*.6+vn(vec2(q.x*4.2-time*.035,8.))*.4;b=smoothstep(.52,.86,b);float fall=smoothstep(1.15,-.1,1.-uv.y)*.8+.2;c+=mix(sunC,vec3(dot(sunC,vec3(.4))),.45)*b*fall*ray*(.62-.4*dot(c,vec3(.33)));}
 if(mist>.01){float m=fbm(p/vec2(120.,46.)+vec2(time*.03,0));m=smoothstep(.44,.8,m)*mist;m=floor(m*7.+bayer(p))/7.;c=mix(c,mistC*(.5+dot(L,vec3(.4))+dot(amb,vec3(.4))),m*.55);}
 o=vec4(c,1);}`;
const DOWN=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0);for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2)s+=texture(t,uv+vec2(x,y)*px).rgb;s*=.25;float m=max(s.r,max(s.g,s.b));o=vec4(s*smoothstep(th,th+.6,m),1);}`;
const BLUR=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=texture(t,uv).rgb*.227;float w[4]=float[4](.194,.121,.054,.016);for(int i=0;i<4;i++){vec2 d=px*(float(i)+1.)*1.35;s+=(texture(t,uv+d).rgb+texture(t,uv-d).rgb)*w[i];}o=vec4(s,1);}`;
const OUT=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D t,b1,b2;uniform vec2 res,scr,off;uniform float scale,fade,vig,sat;uniform vec3 fadeC;
void main(){vec2 p=(uv*scr)/scale;p.y=(scr.y/scale)-p.y;p+=off;vec2 u=(floor(p)+.5)/res;u.y=1.-u.y;vec3 c=texture(t,u).rgb;vec2 su=p/res;su.y=1.-su.y;
 c+=texture(b1,su).rgb*.42+texture(b2,su).rgb*.4;
 float pk=max(c.r,max(c.g,c.b));if(pk>.78){float k=.78+(1.-exp(-(pk-.78)*1.7))*.3;c*=k/pk;c=mix(c,vec3(k),clamp((pk-1.05)*.55,0.,.75));}                                // soft shoulder so lights never burn out
 float l=dot(c,vec3(.3,.59,.11));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));c=mix(vec3(l),c,sat*(1.+.34*(1.-clamp((mx-mn)*1.7,0.,1.))));   // dull colours gain most, strong ones keep their shape
 c=max(c-.018,0.)*1.02;c=mix(c,c*c*(3.-2.*c),.52);
 vec2 v=uv-.5;c*=1.-vig*smoothstep(.25,.95,dot(v,v)*2.1);c=mix(c,fadeC,fade);o=vec4(pow(max(c,vec3(0)),vec3(.97)),1);}`;
let gl,P={},F={},cw=0,ch=0,atC,atN,spVao,spBuf,spCount=0,liVao,liBuf,liCount=0,scale=3,hdr=true;
const MAXS=6000,SF=20,sp=new Float32Array(MAXS*SF),MAXL=400,li=new Float32Array(MAXL*8);
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error('shader: '+gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return{p,u}};
const tex=(w,h,int,fmt,type,filt,data=null)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,type,data);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,filt],[gl.TEXTURE_MAG_FILTER,filt],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
const fbo=(...ts)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);ts.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));gl.drawBuffers(ts.map((_,i)=>gl.COLOR_ATTACHMENT0+i));return f};
const bind=(u,t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i)};
GL.init=cv=>{gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true});if(!gl)throw Error('This game needs WebGL 2');GL.cv=cv;hdr=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
 P={ground:prog(FSV,GROUND),sp:prog(SPV,SPF),light:prog(LV,LF),comb:prog(FSV,COMB),down:prog(FSV,DOWN),blur:prog(FSV,BLUR),out:prog(FSV,OUT)};
 GL.empty=gl.createVertexArray();
 spVao=gl.createVertexArray();gl.bindVertexArray(spVao);spBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,spBuf);gl.bufferData(gl.ARRAY_BUFFER,sp.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<5;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,SF*4,i*16);gl.vertexAttribDivisor(i,1)}
 liVao=gl.createVertexArray();gl.bindVertexArray(liVao);liBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,liBuf);gl.bufferData(gl.ARRAY_BUFFER,li.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1)}
 GL.resize()};
GL.resize=()=>{const c=GL.cv,W=innerWidth,H=innerHeight;c.width=W;c.height=H;scale=Math.max(1,Math.round(H/(GL.viewH||310)));GL.scale=scale;const w=Math.ceil(W/scale)+2,h=Math.ceil(H/scale)+2;if(w===cw&&h===ch)return;cw=w;ch=h;GL.w=w;GL.h=h;
 const t8=(f=gl.NEAREST,a=w,b=h)=>tex(a,b,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,f),t16=(f,a=w,b=h)=>hdr?tex(a,b,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,f):t8(f,a,b);
 F.c=t8();F.n=t8();F.s=t8();F.l=t16(gl.NEAREST);F.o=t16(gl.LINEAR);const a=w>>1,b=h>>1,a2=w>>3,b2=h>>3;F.b=[t16(gl.LINEAR,a,b),t16(gl.LINEAR,a,b),t16(gl.LINEAR,a2,b2),t16(gl.LINEAR,a2,b2)];F.bs=[[a,b],[a,b],[a2,b2],[a2,b2]];
 F.g=fbo(F.c,F.n);F.sf=fbo(F.s);F.lf=fbo(F.l);F.of=fbo(F.o);F.bf=F.b.map(t=>fbo(t))};
GL.sub=(x,y,c,n)=>{gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);if(!atC){atC=tex(Atlas.W,Atlas.H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);atN=tex(Atlas.W,Atlas.H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST)}for(const[t,d]of[[atC,c],[atN,n]]){gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,d)}};
GL.data=(k,w,h,arr,linear)=>{gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);if(!F[k]||F[k+'w']!==w||F[k+'h']!==h){F[k]=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,linear?gl.LINEAR:gl.NEAREST,arr);F[k+'w']=w;F[k+'h']=h}else{gl.bindTexture(gl.TEXTURE_2D,F[k]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,arr)}};
GL.begin=()=>{spCount=0;liCount=0;list.length=0};const list=[];
// s = sprite {x,y,w,h} from the atlas; X,Y = where its foot stands, in world pixels
GL.sprite=(s,X,Y,o)=>{if(s&&list.length<MAXS)list.push([o&&o.z!==undefined?o.z:Y,s,X,Y,o||NONE])};const NONE={};
GL.light=(x,y,r,col,k=1,cast=0,h=22)=>{if(liCount>=MAXL)return;const o=liCount++*8;li[o]=x;li[o+1]=y;li[o+2]=r;li[o+3]=h;li[o+4]=col[0]*k;li[o+5]=col[1]*k;li[o+6]=col[2]*k;li[o+7]=cast};
const full=(p,f,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);gl.useProgram(p.p);gl.bindVertexArray(GL.empty)};
GL.end=e=>{ // e: cam, time, world size, palettes and the sky
 const cx=Math.floor(e.cam[0]),cy=Math.floor(e.cam[1]),V=[cx,cy];list.sort((a,b)=>a[0]-b[0]);
 let nS=0,fl=0;const put=(s,X,Y,o)=>{const k=nS++*SF,sc=o.s||1;sp[k]=Math.round(X);sp[k+1]=Math.round(Y)+(s.foot||0);sp[k+2]=s.w;sp[k+3]=s.h;sp[k+4]=s.x;sp[k+5]=s.y;sp[k+6]=s.w;sp[k+7]=s.h;sp[k+8]=o.sway||0;sp[k+9]=o.flash||0;sp[k+10]=o.glow===undefined?1:o.glow;sp[k+11]=o.a===undefined?1:o.a;sp[k+12]=(o.flip?-1:1)*(o.sx||1)*sc;sp[k+13]=(o.sy||1)*sc;sp[k+14]=o.rot||0;sp[k+15]=o.sink===undefined?2:o.sink;const m=o.mul||W1;sp[k+16]=m[0];sp[k+17]=m[1];sp[k+18]=m[2];sp[k+19]=o.em||0};const W1=[1,1,1];
 for(const[,s,X,Y,o]of list)put(s,X,Y,o);
 // compact copies for shadows: only things that stand up
 const nAll=nS;for(const[,s,X,Y,o]of list)if(!o.flat&&nS<MAXS)put(s,X,o.gy===undefined?Y:o.gy,{...o,sink:o.solid?2:1,glow:o.band?-o.band:s.sh||0});const nSh=nS-nAll;
 gl.bindBuffer(gl.ARRAY_BUFFER,spBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,sp.subarray(0,nS*SF));
 gl.disable(gl.BLEND);
 let p=P.ground;full(p,F.g,cw,ch);gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.cam,...V);gl.uniform2f(p.u.size,e.size[0],e.size[1]);gl.uniform1f(p.u.time,e.time);gl.uniform1f(p.u.wind,e.wind||.8);bind(p.u.dA,F.dA,0);bind(p.u.dB,F.dB,1);bind(p.u.dC,F.dC,2);for(const k of['dirt','grass','cold','salt','dark'])gl.uniform3fv(p.u[k],e.pal[k]);gl.drawArrays(gl.TRIANGLES,0,3);
 p=P.sp;gl.useProgram(p.p);gl.bindVertexArray(spVao);gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.cam,...V);gl.uniform1f(p.u.mode,0);gl.uniform2f(p.u.sun,e.sunS[0],e.sunS[1]);bind(p.u.aC,atC,0);bind(p.u.aN,atN,1);gl.drawArraysInstanced(gl.TRIANGLES,0,6,nAll);
 // shadows: long soft ones from the sun, plus a dark patch where each thing meets the ground
 gl.bindFramebuffer(gl.FRAMEBUFFER,F.sf);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);
 for(let i=0;i<5;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,SF*4,i*16+nAll*SF*4);if(!spVao)0;
 gl.bindBuffer(gl.ARRAY_BUFFER,spBuf);for(let i=0;i<5;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,SF*4,i*16+nAll*SF*4);
 if(e.sunK>.02){gl.uniform1f(p.u.mode,1);gl.drawArraysInstanced(gl.TRIANGLES,0,6,nSh)}gl.uniform1f(p.u.mode,2);gl.drawArraysInstanced(gl.TRIANGLES,0,6,nSh);
 for(let i=0;i<5;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,SF*4,i*16);
 // lights
 gl.bindFramebuffer(gl.FRAMEBUFFER,F.lf);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendEquation(gl.FUNC_ADD);p=P.light;gl.useProgram(p.p);gl.bindVertexArray(liVao);gl.bindBuffer(gl.ARRAY_BUFFER,liBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,li.subarray(0,liCount*8));gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.cam,...V);bind(p.u.gN,F.n,0);bind(p.u.gS,F.s,1);gl.drawArraysInstanced(gl.TRIANGLES,0,6,liCount);gl.disable(gl.BLEND);
 p=P.comb;full(p,F.of,cw,ch);bind(p.u.gC,F.c,0);bind(p.u.gN,F.n,1);bind(p.u.gS,F.s,2);bind(p.u.gL,F.l,3);gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.cam,...V);gl.uniform1f(p.u.time,e.time);gl.uniform1f(p.u.ray,e.ray);gl.uniform1f(p.u.mist,e.mist);gl.uniform1f(p.u.cloud,e.cloud);gl.uniform3fv(p.u.amb,e.amb);gl.uniform3fv(p.u.sunC,e.sunC);gl.uniform3fv(p.u.mistC,e.mistC);gl.uniform3fv(p.u.sunD,e.sunD);gl.drawArrays(gl.TRIANGLES,0,3);
 const [b0,b1,b2,b3]=F.bf,s=F.bs;p=P.down;full(p,b0,...s[0]);bind(p.u.t,F.o,0);gl.uniform2f(p.u.px,.5/cw,.5/ch);gl.uniform1f(p.u.th,.82);gl.drawArrays(gl.TRIANGLES,0,3);
 full(p,b2,...s[2]);bind(p.u.t,F.b[0],0);gl.uniform2f(p.u.px,1.5/s[0][0],1.5/s[0][1]);gl.uniform1f(p.u.th,-1.);gl.drawArrays(gl.TRIANGLES,0,3);
 p=P.blur;for(const[a,b,i]of[[0,1,0],[2,3,2]]){full(p,F.bf[b],...s[i]);bind(p.u.t,F.b[a],0);gl.uniform2f(p.u.px,1/s[i][0],0);gl.drawArrays(gl.TRIANGLES,0,3);full(p,F.bf[a],...s[i]);bind(p.u.t,F.b[b],0);gl.uniform2f(p.u.px,0,1/s[i][1]);gl.drawArrays(gl.TRIANGLES,0,3)}
 p=P.out;full(p,null,GL.cv.width,GL.cv.height);bind(p.u.t,F.o,0);bind(p.u.b1,F.b[0],1);bind(p.u.b2,F.b[2],2);gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.scr,GL.cv.width,GL.cv.height);gl.uniform2f(p.u.off,e.cam[0]-cx,e.cam[1]-cy);gl.uniform1f(p.u.scale,scale);gl.uniform1f(p.u.fade,e.fade||0);gl.uniform3fv(p.u.fadeC,e.fadeC||[.05,.03,.08]);gl.uniform1f(p.u.vig,e.vig===undefined?.5:e.vig);gl.uniform1f(p.u.sat,e.sat||1.08);gl.drawArrays(gl.TRIANGLES,0,3)};
})();
