'use strict';
// ---------- lighting engine (WebGL2). Everything is drawn small, lit per pixel, then scaled up in whole steps so pixels stay clean.
// passes: 1 ground+sprites into colour + bump buffers, 2 shadows, 3 lights, 4 combine, 5 glow, 6 to screen
const GL={hook:{ground:[],over:[],air:[]},see:[0,0,1,0],para:[0,0],q:2,opt:null,qForce:undefined};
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
// wind: gusts are patches that travel over the land from the west. Everything that bends asks the same question, so one gust passes through grass, bushes and trees in turn
const WIND=`
float gust(vec2 p){vec2 q=p/vec2(210.,130.)-vec2(time*.46,time*.11);float g=vn(q)*.68+vn(q*2.6+5.)*.32;return smoothstep(.41,.68,g)*(.45+wind);}
`;
const FSV=HEAD+`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const GROUND=HEAD+NOISE+`uniform float time,wind;`+WIND+`
in vec2 uv;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform vec2 res,cam,size,cen;uniform sampler2D dA,dB,dC,dW,tT,dG;uniform vec4 rp[8];uniform float damp;uniform int q9;uniform vec3 dirt[5],grass[5],cold[5],salt[5],dark[5];uniform float indoor;uniform vec3 nest;
vec3 pal(vec3 p[5],float l){return p[int(clamp(l,0.,4.))];}
void main(){
 vec2 p=floor(vec2(uv.x,1.-uv.y)*res)+cam;              // world pixel
 vec2 t=p/16.;vec2 tuv=t/size;
 vec4 A=texture(dA,tuv),B=texture(dB,tuv);ivec2 ti=ivec2(clamp(floor(t),vec2(0),size-1.));vec4 C=texelFetch(dC,ti,0);
 float n=fbm(t*.55),n2=vn(p/5.),d=bayer(p),wob=(fbm(t*1.7)-.5)*.7+(n2-.5)*.16;
 vec3 nrm=vec3(0,0,1);float em=0.,gloss=0.,G=gust(p);vec4 T=texelFetch(tT,ivec2(gl_FragCoord.xy),0);float pr=T.b*smoothstep(0.,.5,T.a);vec2 pd=(T.rg-.5)*2.;
 // bare ground: broad soft patches, dry plates that split apart, few stray pixels
 float l=1.55+n*1.9+(d-.5)*.2;float dry=fbm(t*.23+31.),cn9=dry,nd9=length((t-nest.xy)*vec2(1.,1.2)),core=nest.z*(1.-smoothstep(5.,8.5,nd9+(n-.5)*3.)),camp=nest.z*(1.-smoothstep(27.,31.,nd9+(fbm(t*.16+3.)-.5)*16.+wob*3.))*(1.-core);dry=max(mix(smoothstep(.44,.56,dry),.7*smoothstep(.62,.72,dry),camp),core);l+=camp*(.7+(vn(vec2(p.x*.045+n*4.,p.y*.34))-.5)*.75);float crack=1.;
 if((dry>.01||B.g>.2)&&A.r<.8){vec2 q=t*1.15+vec2(fbm(t*2.1),fbm(t*2.1+5.))*.55,iq=floor(q),fq=q-iq;float a1=9.,a2=9.;vec2 best=vec2(0),r1=vec2(0),r2=vec2(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j);vec2 r=o+vec2(h21(iq+o+61.),h21(iq+o+17.))*.8+.1-fq;float dd=dot(r,r);if(dd<a1){a2=a1;r2=r1;a1=dd;r1=r;best=iq+o;}else if(dd<a2){a2=dd;r2=r;}}crack=sqrt(a2)-sqrt(a1);
  if(dry>.01){l+=(h21(best+3.)-.5)*.7*dry;if(crack<.055*dry+.02*step(.6,dry)){l-=1.35;nrm.xy=-normalize(r2-r1)*.5;}else{vec2 e=normalize(r2-r1);float k=crack<.17?1.:crack<.3?.45:0.;if(k>.9)l+=.3;
   nrm.xy+=e*k*.55*dry+(vec2(h21(best+7.),h21(best+13.))-.5)*.34*dry;}}
  // the open ground rolls a little, so a low sun finds its slopes
  if(q9>0){float a0=vn(p/9.)+vn(p/23.)*1.6;nrm.xy+=vec2(a0-vn((p+vec2(2,0))/9.)-vn((p+vec2(2,0))/23.)*1.6,a0-vn((p+vec2(0,2))/9.)-vn((p+vec2(0,2))/23.)*1.6)*(.8-.5*dry);}}
 vec2 tc=floor(p/13.);float th=h21(tc+71.);vec2 tq=p-tc*13.-vec2(5.+floor(h21(tc+4.)*4.),8.);float tuft=0.;if(th>.92){if(tq.y<-1.)tq.x-=floor(G*1.5+h21(tc+2.)*.4+pd.x*pr*2.);if(pr>.5)tq.y-=1.;float k=floor(th*1000.);float h1=3.+mod(k,3.),h2=1.+mod(k,4.),h3=2.+mod(k*.5,3.);if((tq.x==0.&&tq.y>-h1&&tq.y<=0.)||(tq.x==-1.-step(tq.y,-h2+1.)&&tq.y>-h2-1.&&tq.y<=0.)||(tq.x==2.&&tq.y>-h3&&tq.y<=0.)||(tq.x==3.+step(tq.y,-1.)&&th>.96&&tq.y>-3.&&tq.y<=0.))tuft=1.;if(tq.y==1.&&abs(tq.x-.5)<3.)tuft=-1.;}
 vec2 pc=floor(p/9.);float ph=h21(pc+31.);vec2 pq=p-pc*9.-vec2(2.+floor(h21(pc+5.)*4.),2.+floor(h21(pc+9.)*4.));
 float peb=(ph>.93&&abs(pq.x)<=1.&&pq.y>=0.&&pq.y<=1.)?1.:0.;
 vec3 c=pal(dirt,l);
 // dust running ahead of the gust over bare ground
 if(q9>0&&G>.25){float ds=vn(vec2((p.x-time*95.)/34.,p.y/2.6))*vn(vec2((p.x-time*60.)/90.,p.y/17.+3.));if(ds>.46+d*.16)c=mix(c,pal(dirt,4.),min(.5,G*.45));}
 float cz=B.r+wob*.35,sz=B.g+wob*.35,dz=B.b+wob*.35;
 if(sz>.42){c=pal(salt,1.6+n*2.4+(d-.5)*.5);if(crack<.05*(1.-camp*(1.-smoothstep(.6,.72,cn9))))c=pal(salt,1.);}
 if(dz>.42)c=pal(dark,.7+n*2.8+(d-.5)*.5);
 if(cz>.42){float s=2.3+n*2.+(d-.5)*.4;c=pal(cold,s);if(h21(p)>.9975){c=vec3(1);em=.35;}if(cz<.5)c=pal(cold,1.6+d*.8);}
 if(tuft>0.&&cz<.4)c=mix(pal(dirt,4.),vec3(.78,.66,.36),.6)*(tq.y<-2.?1.1:.85);else if(tuft<0.&&cz<.4)c*=.8;
 if(peb>0.){c=pq.y<1.?c*1.16:c*.74;}
 // stone floor
 if(C.r>.5){vec2 q=t*vec2(1.,1.25);float row=floor(q.y);vec2 b=vec2(q.x*.8+mod(row,2.)*.5,q.y);vec2 f=fract(b);vec2 id=floor(b);float hh=h21(id+77.);
  float keep=h21(id*3.+11.);if(keep>.2&&fbm(t*.8+9.)<.62){vec3 st=mix(mix(vec3(.55,.47,.45),vec3(.74,.66,.58),hh),pal(dirt,2.),.3);float e=min(min(f.x*20.,(1.-f.x)*20.),min(f.y*12.8,(1.-f.y)*12.8));st*=.92+.12*step(.5,vn(p/3.+hh*20.));if(f.y*12.8<1.6)st*=1.13;if(e<1.)st=vec3(.33,.25,.27);if((1.-f.y)*12.8<2.&&e>=1.)st*=.84;c=st;nrm=vec3((vec2(hh,h21(id+3.))-.5)*.3,1.);if(e<2.4)nrm.xy+=(abs(f.x-.5)*20.>abs(f.y-.5)*12.8+3.6?vec2(sign(f.x-.5),0.):vec2(0.,sign(f.y-.5)))*(e<1.?-.4:.55);}}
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
  gl-=.4;gl+=floor((G-.3)*3.2+.5)*.4-pr*.5;                                          // you see the gust cross the field as a paler band
  // blades: each one rooted, each bending by itself, pushed over by feet and slow to get up again
  float tone=0.;vec2 cs=vec2(5.,6.),c0=floor(p/cs);ivec4 K=ivec4(texelFetch(dG,ivec2(clamp(t+vec2(n2-.5,wob)*1.5,vec2(0),size-1.)),0)*255.+.5);float kh=K.y>0?.22+float(K.y)/128.:1.,hd=0.;if(K.y>0)gl-=max(0.,kh-1.)*.55;
  for(int j=0;j<(q9>0?K.y>140?3:2:1);j++)for(int i=-1;i<=1;i++){vec2 c2=c0+vec2(i,j);float ch=h21(c2+3.);if(ch<(K.z==2?.5:.3))continue;float h=h21(c2+9.),ht=max(1.,floor((3.+floor(h*3.4))*kh+.5))*(1.-pr*.5);vec2 rt=c2*cs+vec2(floor(ch*5.),4.+floor(h*2.));float up=rt.y-p.y;if(up<0.||up>=ht)continue;
   float k=up/ht,fl=(vn(vec2(h*91.+rt.x*.07,time*(1.2+h*1.6)))-.45)*1.5*(.35+wind)+G*(1.1+h*1.5)+pd.x*pr*4.5+pr*(h-.5)*3.;float bx=floor(fl*(K.z==3?.3:1.)*k*sqrt(k)+.5),x=p.x-rt.x-bx;if(K.z==2)x+=floor((h-.5)*k*5.+.5);if(K.z==1&&x==1.&&up<ht-1.5)x=0.;if(K.w>0&&h>.55&&up>ht-3.5&&(x==0.||x==1.&&up<ht-1.&&up>ht-3.))hd=x==0.?1.12:.8;
   if(x==0.)tone=up>ht-1.5?1.8:up>1.5?.95:.3;else if(x==1.&&up<ht-1.&&tone<=0.)tone=-1.3;}
  // trodden: blades lie flat, pointing the way you went
  if(pr>.42){vec2 lc=floor(p/vec2(6.,3.)),lq=p-lc*vec2(6.,3.);float lh=h21(lc+51.);tone=lq.y==floor(lh*3.)&&lq.x>=lh*2.?(lq.x>=4.?1.7:1.):lq.y==floor(lh*3.)+1.?-1.:tone*.4;}
  tone*=max(1.,.55+kh*.45);vec3 gc=pal(grass,gl+(d-.5)*.16+tone)*vec3(.98,.93,.95);if(K.y>0){const vec3 N[8]=vec3[8](vec3(.82,1.2,.55),vec3(.66,1.18,1.02),vec3(1.3,1.12,.52),vec3(1.02,1.14,.96),vec3(.5,1.22,.68),vec3(1.24,1.02,.7),vec3(1.1,1.,1.16),vec3(.98,1.34,.34));gc=mix(gc,dot(gc,vec3(.33,.5,.17))*N[min(K.x,7)],.6);if(K.y<44&&h21(floor(p/vec2(2.,1.))+5.)>.35+float(K.y)*.014)gc=pal(dirt,gl-.5);if(hd>0.)gc=(K.w==1?vec3(.9,.78,.45):K.w==2?vec3(.78,.42,.34):K.w==3?vec3(.93,.92,.86):vec3(.66,.52,.8))*hd;}
  float edge=step(g,.4);                                          // ragged rim
  float blade=step(h21(vec2(p.x,floor(p.y/4.))),.55);
  if(g>.4||blade>0.){c=gc;if(edge>0.)c=pal(grass,gl-.9);nrm.xy=vec2(tone*.2+G*.1,-.05);gloss=G*.12*step(.7,tone);
   // tiny flowers
   vec2 fc=floor(p/7.);float fh=h21(fc+90.);if(fh>.965&&g>.62){vec2 fq=p-fc*7.-3.;fq.x-=floor(G*1.2+pd.x*pr*2.+.3);float r=abs(fq.x)+abs(fq.y);vec3 fcol=fh>.988?vec3(1.,.93,.75):fh>.976?vec3(1.,.66,.72):vec3(.78,.7,1.);if(r<1.5){c=r<.5?vec3(1.,.8,.35):fcol;}}
  }}
 // tilled beds
 if(C.b>.2){vec2 f=fract(t)*16.;float e=min(min(f.x,15.-f.x),min(f.y,15.-f.y));float r=h21(floor(t)*9.+floor(f/3.));if(e>=1.||r>.45){float fur=mod(f.y+floor(sin(f.x*.8)*.6),5.);vec3 s=C.b>.7?vec3(.27,.16,.17):vec3(.47,.29,.21);c=s*(fur<1.?1.32:fur>3.?.76:1.);nrm.y+=fur<1.?-.4:.25;if(e<1.5)c*=.8;}}
 // watered or rained on: darker, richer, and it shines
 {float wt=max(texture(dW,tuv).r*1.25+wob*.3,damp*(.75+wob*.4));if(g>.34)wt*=.55;if(wt>.3&&cz<.5){float k=step(d*.25+.3,wt);c=mix(c,c*c*1.05+c*.24,k*.62);gloss=max(gloss,k*(g>.34?.3:.55));
  float pu=vn(p/vec2(23.,13.)+60.)+wob*.12+(damp-1.)*.4;if(damp>.2&&A.g+wob*.3<.34&&(g<.34&&pu>.7&&C.r<.5||C.r>.5&&pu>.78)){float e2=step(pu,C.r>.5?.8:.72);c=e2>0.?c*.5:mix(vec3(.22,.27,.36),vec3(.34,.42,.52),step(.55,vn(p/vec2(9.,3.))));vec2 dq=floor(p/11.);float dt=fract(time*1.1+h21(dq)*7.);vec2 dc=p-dq*11.-3.-floor(vec2(h21(dq+floor(time*1.1+h21(dq)*7.)),h21(dq+4.))*5.);float dr=length(dc*vec2(1.,1.6));if(abs(dr-dt*6.)<.8&&dt<.8&&damp>.7)c+=vec3(.16,.2,.24);if(e2<1.){o0=vec4(c,1.);o1=vec4(.5+(vn(p/5.+time*.8)-.5)*.12,.5+(vn(p/4.-time*.7)-.5)*.12,0.,.25);return;}}}}
 // chasm with a lit cliff face
 float ch0=B.a+wob*.2;float chU=ch0<=.5?1.:texture(dB,(t-vec2(0,1.9))/size).a+((fbm((t-vec2(0,1.9))*1.7)-.5)*.7)*.2;
 if(ch0>.5){float deep=clamp((ch0-.5)*3.,0.,1.);c=mix(vec3(.13,.08,.17),vec3(.05,.03,.1),deep);
  // far below, slower than the ground you stand on
  if(indoor<.5){vec2 f1=p-floor(cen*.28),f2=p-floor(cen*.5);float a1=fbm(f2/vec2(46.,21.)),a2=fbm(f1/vec2(30.,12.)+40.);// small ridges, each with a lit top and a shaded side, bluer the lower they lie
   float b0=fbm(f1/vec2(34.,17.)+40.),b1=fbm((f1+vec2(3.,4.))/vec2(34.,17.)+40.);vec3 haze=vec3(.30,.27,.42);c=mix(pal(dirt,1.3+floor((b0-b1)*26.+.5)*.55+floor(b0*5.)*.35),haze,.62);
   if(a1>.55){float a3=fbm((f2-vec2(0.,5.))/vec2(46.,21.));c=mix(pal(dirt,a1<.565?3.4:a3<.55?.4:1.9+floor(vn(f2/6.)*2.)*.4),haze,.36);}
   // mist drifts between, in long flat bands
   float ms=vn(f1/vec2(74.,13.)+vec2(time*.035,0.))*.6+vn(f2/vec2(120.,17.)-vec2(time*.05,3.))*.6;c=mix(c,vec3(.66,.6,.72),floor(clamp((ms-.52+(d-.5)*.07)*2.6,0.,.72)*5.)/5.);c*=.5;nrm=vec3(0,0,1);gloss=0.;em=0.;
   // the first step out is the darkest, so the lip stands clear of what is under it
   float nr=0.;for(int i=1;i<7;i++){float q=float(i)*.17;vec4 e4=vec4(texture(dB,(t+vec2(q,0.))/size).a,texture(dB,(t-vec2(q,0.))/size).a,texture(dB,(t+vec2(0.,q))/size).a,texture(dB,(t-vec2(0.,q))/size).a)+wob*.2;if(min(min(e4.x,e4.y),min(e4.z,e4.w))<.5){nr=1.-float(i)/8.;break;}}c*=1.-nr*.8;}
  if(chU<.5){float k=0.;for(int i=1;i<10;i++){vec2 tt=t-vec2(0,float(i)*.2);if(texture(dB,tt/size).a+((fbm(tt*1.7)-.5)*.7)*.2<.5){k=float(i)/10.;break;}}
   float st=floor(p.y/4.+vn(vec2(p.x/7.,p.y/9.))*2.);vec3 r=pal(dirt,2.4-k*2.2+h21(vec2(floor(p.x/6.+st*.5),st))*.9);c=r*(1.-k*.72);nrm.y=.6;}}
 else if(indoor<.5){vec4 e4=vec4(texture(dB,(t+vec2(.13,0.))/size).a,texture(dB,(t-vec2(.13,0.))/size).a,texture(dB,(t+vec2(0.,.13))/size).a,texture(dB,(t-vec2(0.,.13))/size).a)+wob*.2;if(max(max(e4.x,e4.y),max(e4.z,e4.w))>.5)c=mix(c,vec3(1.,.9,.74),.5);}
 else if(texture(dB,(t+vec2(0,.12))/size).a+wob*.2>.5)c*=1.18;
 // water: bank on the far side, depth, moving light
 float w=A.g+wob*.3;
 if(w>.5&&ch0<.5){float up=0.;for(int i=1;i<7;i++){vec2 tt=t-vec2(0,float(i)/16.);float ww=texture(dA,tt/size).g+((fbm(tt*1.7)-.5)*.7+(vn(tt*3.2)-.5)*.16)*.3;if(ww<.5){up=float(i);break;}}
  float dp=clamp((w-.5)*2.6,0.,1.);vec3 wc=mix(vec3(.25,.55,.6),vec3(.1,.27,.45),floor(dp*4.+d*.8)/4.);
  {vec2 pb=p-floor(cen*.12);float bd=vn(pb/vec2(6.,4.)+9.),ca=abs(vn(pb/8.+time*.22)-vn(pb/6.5-time*.19+30.));if(dp<.55){if(bd>.66)wc=mix(wc,vec3(.5,.52,.42),.32*(1.-dp));if(ca<.045)wc+=vec3(.09,.15,.12)*(1.-dp*1.4);}}
  float rip=vn(vec2(p.x/11.+time*.25,p.y/3.-time*.12))+vn(vec2(p.x/7.-time*.3,p.y/2.5));if(rip>1.42)wc+=vec3(.12,.2,.2);if(rip>1.6){wc=vec3(.75,.95,.95);em=.18;}
  nrm=vec3((vn(p/6.+time*.5)-.5)*.8,(vn(p/5.-time*.4+40.)-.5)*.8,1.);
  for(int i=0;i<8;i++){float a=rp[i].z;if(a<=0.||a>=1.)continue;vec2 e=(p-rp[i].xy)*vec2(1.,1.55);float r=length(e),q=r-a*38.,k=1.-abs(q)/2.4,k2=1.-abs(q+7.)/2.;float v=max(k,k2*.7)*(1.-a)*rp[i].w;if(v>0.){nrm.xy+=e/max(r,1.)*v*1.6*sign(q+.01);if(v>.3)wc+=vec3(.16,.24,.24)*v;}}
  if(w<.545&&up<1.&&sin(time*1.3+vn(p/14.)*9.)>.1){wc=vec3(.62,.84,.82);}
  c=wc;
  if(up>0.){c=up<5.?mix(vec3(.24,.14,.15),vec3(.42,.26,.2),(5.-up)/5.):vec3(.55,.78,.76);nrm=vec3(0,.5,1);}
  o0=vec4(c,1);o1=vec4(normalize(nrm).xy*.5+.5,em,.25);return;}
 else if(w>.42&&w<=.5&&g<.4)c*=.74;
 o0=vec4(c,1.-gloss);o1=vec4(normalize(nrm).xy*.5+.5,em,0.);
}`;
// where one leaf cluster is right now, in whole pixels. a = the number baked into the bump sheet: 0 nothing, 1..254 cluster (64 names x 4 heights), 255 stiff
const LEAF=`
ivec2 lf(float a,vec4 w){float lv=floor(a/64.),h=(a-lv*64.)/64.,A=(.55+lv*.28)*w.y;
 float s=vn(vec2(h*173.+w.z,time*(1.1+h*1.5)))*2.-1.,s2=vn(vec2(h*311.+w.z+50.,time*(.9+h*1.3)))*2.-1.,g=w.x*smoothstep(-.25,.35,s*.6+h*.4+.1);
 return ivec2(clamp(floor(vec2((g*1.25+s*(.95+.4*w.x))*A+w.w,(s2*(.75+w.x*.4)+g*.35)*A)+.5),vec2(-1,-1),vec2(2,1)));}
`;
const SPV=HEAD+NOISE+`uniform float time,wind;`+WIND+`
layout(location=0)in vec4 aPos;   // x,y of the foot (world px), width, height
layout(location=1)in vec4 aUv;    // atlas rect in px
layout(location=2)in vec4 aFx;    // sway, flash, tint light, alpha
layout(location=3)in vec4 aTf;    // scale x, scale y, rotation, ground overlap px
layout(location=4)in vec4 aMul;   // colour multiply, glow
layout(location=5)in vec4 aEx;    // leafy, height above the ground px, jolt of the upper part px, opens round you: 1 see, 2 canopy
uniform vec2 res,cam;uniform float mode;uniform vec2 sun;uniform sampler2D tT;flat out vec4 vR,vW;
out vec2 vU,vL;out vec4 vF,vM;out float vG,vH;flat out float vX;flat out vec4 vE;
void main(){vec2 q=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1))[gl_VertexID];
 vec2 wh=aPos.zw;vec2 l=(q-vec2(.5,1.))*wh*vec2(abs(aTf.x),aTf.y);float s=sin(aTf.z),c=cos(aTf.z);l=mat2(c,s,-s,c)*l;
 float up=(1.-q.y)*wh.y*aTf.y;l.x+=aFx.x*up/16.;vR=aUv;vW=vec4(0);
 if(aEx.x>0.){ivec2 tp=ivec2(aPos.x-cam.x,res.y-aPos.y+cam.y);vec4 T=vec4(.5,.5,0,0);if(aEx.y<40.&&tp.x>=0&&tp.y>=0&&tp.x<int(res.x)&&tp.y<int(res.y))T=texelFetch(tT,tp,0);float k=T.b*T.a;vW=vec4(gust(aPos.xy-vec2(0,aEx.y))+k*.4,aEx.x*(1.+k*.5)*(.55+wind*.6),fract(aPos.x*.013+aPos.y*.029)*60.,(T.r-.5)*k*2.6);if(aTf.x<0.)vW.w*=-1.;}

 vec2 p=aPos.xy+l-vec2(0,aEx.y);vE=aEx;
 if(mode>.5&&mode<1.5){p=aPos.xy+vec2((q.x-.5)*wh.x*abs(aTf.x)+sun.x*(up+aEx.y),sun.y*(up+aEx.y)-1.);}
 if(mode>1.5){p=aPos.xy+vec2((q.x-.5)*(aFx.z>2.?aFx.z:wh.x*.92),(q.y-.5)*min(30.,max(5.,(aFx.z>2.?aFx.z:wh.x)*.36))-1.);
  if(aFx.z<-.5)p=aPos.xy+vec2((q.x-.5)*wh.x*abs(aTf.x),-up-aFx.z);}   // buildings: their own outline, a few pixels lower
 vec2 u=q;if(aTf.x<0.)u.x=1.-u.x;vU=(aUv.xy+u*aUv.zw);vL=q;vF=aFx;vM=aMul;vG=aTf.w;vX=aTf.x;vH=(1.-q.y)*wh.y;
 if(mode>2.5&&mode<3.5)p=vec2(aPos.x+l.x,aPos.y+up+aEx.y);
 if(mode>3.5)p=aPos.xy+l-vec2(0,aEx.y);
 p-=cam;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}`;
const SPF=HEAD+NOISE+`uniform float time;`+LEAF+`flat in vec4 vR,vW;uniform vec2 res;uniform vec4 eye;uniform int q9;
in vec2 vU,vL;in vec4 vF,vM;in float vG,vH;flat in float vX;flat in vec4 vE;uniform sampler2D aC,aN;uniform float mode;uniform vec2 cam;

layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
float tg(ivec2 v){return(v.x<int(vR.x)||v.y<int(vR.y)||v.x>=int(vR.x+vR.z)||v.y>=int(vR.y+vR.w))?0.:floor(texelFetch(aN,v,0).a*255.+.5);}
void main(){
 if(vF.z<-2.5&&vF.z>-3.5&&mode>.5){if(mode<1.5||mode>2.5||texelFetch(aC,ivec2(floor(vU)),0).a<.5)discard;o0=vec4(0,.92,0,0);return;}
 if(mode>1.5&&mode<2.5&&vF.z<-.5){if(vL.y<.62)discard;ivec2 b=ivec2(floor(vU));b.y+=int(h21(vec2(floor(gl_FragCoord.x+cam.x),5.))*2.6);if(vU.y-float(b.y)<-99.||texelFetch(aC,b,0).a<.5)discard;o0=vec4(0,.62,vL.y>.8?min(1.,vR.w/96.):0.,0);return;}
 if(mode>1.5&&mode<2.5){vec2 d=(vL-.5)*2.;float r=dot(d,d);if(r>1.)discard;float far=1.-clamp(vE.y/40.,0.,1.);o0=vec4(0,(1.-r)*.95*far,r<.55&&vG>1.5&&vE.y<8.?min(1.,vR.w/96.):0.,0);return;}
 ivec2 u=ivec2(floor(vU));float leaf=0.,shine=0.,gone=0.,tn=255.;int sg=vX<0.?-1:1;
 if(vE.z!=0.&&vL.y<.55)u.x-=int(floor(vE.z+.5))*sg;
 if(vE.x>0.){ // which cluster has moved onto this pixel? Look back along every way one can move
  float me=tg(u),bt=-1.;ivec2 bv=u,bo=ivec2(0);
  if(mode>.5&&mode<3.5||q9<1){if(me>0.&&me<255.){ivec2 o=lf(me,vW);bv=u-ivec2(o.x*sg,o.y);bt=tg(bv);if(bt<1.){if(mode>.5)discard;bv=u;bt=me;}bo=o;}else bt=me>0.?255.:-1.;}
  else for(int y=(q9>1?-1:0);y<=(q9>1?1:0);y++)for(int x=-1;x<=(q9>1?2:1);x++){ivec2 v=u-ivec2(x*sg,y);float t=tg(v);if(t<1.)continue;if(t>254.){if(x==0&&y==0&&bt<0.){bt=.5;bv=v;}continue;}ivec2 o=lf(t,vW);if(q9<2)o=ivec2(min(o.x,1),0);if(o.x==x&&o.y==y){float r=t+(o.x!=0?64.:0.);if(r>bt){bt=r;bv=v;bo=o;}}}
  if(bt<0.){if(me<1.)discard;if(tg(u+ivec2(2,0))<1.||tg(u-ivec2(2,0))<1.||tg(u-ivec2(0,2))<1.||tg(u+ivec2(0,2))<1.||vE.w>1.5)discard;gone=1.;}
  u=bv;tn=tg(u);if(tn>0.&&tn<255.){leaf=1.;float h=mod(tn,64.)/64.;if(vW.x>.35&&bo.x>0&&h>.45)shine=min(1.,vW.x);}
 }else if(vE.z!=0.&&tg(u)<1.)discard;
 // looking through a crown: the leaves round you step aside one cluster at a time
 if(vE.w>.5&&mode<.5&&eye.w>.01){vec2 e=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)+cam-eye.xy;float r=length(e*vec2(1.,1.12))/max(1.,eye.z);if(r<1.){float by=bayer(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)+cam),k=leaf>.5?fract(tn*.3819+.1)*.72+by*.28:by;if(k*.98+.01>max(vE.w>1.5?0.:.5,smoothstep(.5,leaf<.5&&vE.w>1.5?.58:1.,r)+1.-eye.w))discard;}}
 vec4 c=texelFetch(aC,u,0);if(c.a<.5)discard;
 // the shape of you behind a trunk
 if(mode>3.5){bool ed=tg(u+ivec2(1,0))<1.||tg(u-ivec2(1,0))<1.||tg(u+ivec2(0,1))<1.||tg(u-ivec2(0,1))<1.;if(ed){o0=vec4(.86,.8,.6,1.);o1=vec4(.5,.5,.2,.6);}else{if(mod(gl_FragCoord.x+gl_FragCoord.y,2.)>.9)discard;o0=vec4(c.rgb*.75,1.);o1=vec4(.5,.5,.1,.6);}return;}
 if(mode>2.5){if(vF.w<.98)discard;o0=vec4(c.rgb*vM.rgb,1.);return;}
 if(mode>.5){float fade=1.-.35*(1.-vL.y);if(vE.x>0.&&vH>16.&&q9>0){vec2 w=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)+cam;w+=vec2(vW.x*2.5+(vn(vec2(time*1.1,floor(w.y/9.)))-.5)*2.6,(vn(vec2(time*.9+9.,floor(w.x/9.)))-.5)*2.);if(vn(w/3.4)*.62+vn(w/8.+20.)*.38>.6-min(.06,vH*.0006))discard;} // light finds the gaps between the leaves
  o0=vec4(fade*vF.w,0,0,min(1.,(vH+vE.y)/160.));return;}
 vec4 n=texelFetch(aN,u,0);
 if(vF.w<.98&&bayer(gl_FragCoord.xy)>vF.w)discard;
 // the feet sink into the ground: a ragged line of earth and grass eats the lowest pixels
 if(vG>.5&&vH<vG+1.){float k=h21(vec2(floor(gl_FragCoord.x+cam.x),7.));if(vH<k*vG)discard;}
 vec3 col=c.rgb*vM.rgb;if(gone>.5)col*=vec3(.64,.68,.76);if(shine>0.)col=mix(col,col*1.15+vec3(.035,.05,.03),shine);if(vG>.5)col*=mix(.7,1.,clamp(vH/6.,0.,1.));
 col=mix(col,vec3(1.,.98,.9),vF.y);
 vec2 nn=n.rg;if(vX<0.)nn.x=1.-nn.x;
 o0=vec4(col,1);o1=vec4(nn,clamp(n.b*vF.z+vM.a+vF.y*.8,0.,1.),vG<-.5?0.:vE.w>1.5?.8:leaf>.5&&gone<.5?.67:.6);}`;
const LV=HEAD+`layout(location=0)in vec4 aL;layout(location=1)in vec4 aC;uniform vec2 res,cam;out vec2 vP;out vec4 vC;out vec4 vL;
void main(){vec2 q=vec2[6](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(-1,1),vec2(1,-1),vec2(1,1))[gl_VertexID];vP=aL.xy-cam+q*aL.z*vec2(1.,.82);vC=aC;vL=vec4(aL.xy-cam,aL.zw);gl_Position=vec4(vP.x/res.x*2.-1.,1.-vP.y/res.y*2.,0,1);}`;
const LF=HEAD+NOISE+`uniform int N9;in vec2 vP;in vec4 vC,vL;uniform vec2 res;uniform sampler2D gN,gS,cF;uniform float cK;uniform vec2 cS,cam;uniform int N8;out vec4 o;
void main(){vec2 p=floor(vP)+.5;vec2 d=(vL.xy-p)*vec2(1.,1.22);float r=length(d)/vL.z;if(r>=1.)discard;
 vec4 g=texture(gN,vec2(p.x,res.y-p.y)/res);vec2 n=g.xy*2.-1.;float nz=sqrt(max(.05,1.-dot(n,n)));
 vec3 L=normalize(vec3(d,vL.w));float ndl=clamp(dot(vec3(n,nz),L),0.,1.);ndl=mix(ndl,1.,.25);
 float a=1.-r;a=a*a*(1.+r);
 float sh=1.;if(vC.a>.5){vec2 st=(vL.xy-p);float len=length(st);vec2 dir=st/max(len,1.);float jit=bayer(p);for(int i=0;i<N9;i++){float k=6.+(float(i)+jit)/float(N9)*(len-10.);if(k<6.||k>len-4.)continue;vec2 s=p+dir*k;if(texture(gS,vec2(s.x,res.y-s.y)/res).b*96.>max(2.,vL.w*k/len))sh-=2.6/float(N9)*smoothstep(3.,20.,len-k);}sh=max(sh,.16);}
 if(cK>.5&&vL.w<90.){float fh=g.a<.2?g.a/.19*48.:6.;vec2 b=p+cam+vec2(0.,fh+1.),v=vL.xy+cam-b;if(g.a>=.5&&(texture(cF,(b-vec2(0.,9.))/16./cS).r-.5)*96.<-1.)b.y-=9.;else if(g.a>=.5)for(int i=0;i<4;i++){float s=(texture(cF,b/16./cS).r-.5)*96.;if(s<-1.)break;b.y+=max(s,0.)+3.;}vec2 lp=vL.xy+cam+vec2(0.,vL.w*.8);for(int i=0;i<2;i++)lp.y+=max((texture(cF,lp/16./cS).r-.5)*96.+3.,0.);v=lp-b;float len=length(v),t=4.+4.*fract(sin(dot(floor(b),vec2(12.99,78.23)))*437.58);v/=max(len,1.);float lo=1.;for(int i=0;i<N8;i++){if(t>len-3.)break;float s=(.5-texture(cF,(b+v*t)/16./cS).r)*96.;lo=min(lo,smoothstep(-2.5-t*.03,1.5+t*.09,s));if(lo<.02)break;t+=max(s*.85,2.8);}sh*=lo;}
 float q=a*ndl*sh;q=mix(q,(floor(q*9.+bayer(p))/9.),.55);
 o=vec4(vC.rgb*q,1);}`;
// shadows are tight at the foot and loosen with height: first find how high the thing in the way is, then widen by that
const SOFT=HEAD+NOISE+`out vec4 o;uniform sampler2D S;uniform vec2 res,cam;uniform int N;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=ivec2(res)-1;vec4 s=texelFetch(S,p,0);float hs=0.,hn=0.;float by=bayer(vec2(p.x,int(res.y)-p.y)+cam);
 for(int i=0;i<8;i++){float a=float(i)*2.4,r=1.5+float(i)*1.05;vec4 q=texelFetch(S,clamp(p+ivec2(round(vec2(cos(a),sin(a))*r)),ivec2(0),m),0);if(q.r>.05){hs+=q.a;hn+=1.;}}
 if(s.r>.05){hs+=s.a;hn+=1.;}if(hn<.5){o=vec4(0,s.gb,1);return;}
 float w=clamp(hs/hn*160.*.055,.0,7.5);if(w<.8){o=vec4(s.r,s.gb,1);return;}
 float v=0.;for(int i=0;i<N;i++){float f=(float(i)+.5)/float(N),a=float(i)*2.39996+by*1.57;v+=texelFetch(S,clamp(p+ivec2(round(vec2(cos(a),sin(a)*.8)*sqrt(f)*w)),ivec2(0),m),0).r;}v/=float(N);
 o=vec4(floor(v*5.+by*.8)/5.,s.gb,1);}`;
const COMB=HEAD+NOISE+`in vec2 uv;out vec4 o;uniform sampler2D gC,gN,gS,gL,gR,dD;uniform float refl,shadeK;uniform vec2 size;uniform int q9;uniform vec2 res,cam;uniform float time,day,ray,mist,cloud;uniform vec3 amb,sunC,mistC;uniform vec3 sunD;
void main(){vec4 a=texture(gC,uv),g=texture(gN,uv),s=texture(gS,uv);vec3 L=texture(gL,uv).rgb;vec2 p=floor(vec2(uv.x,1.-uv.y)*res)+cam;
 vec2 n=g.xy*2.-1.;float nz=sqrt(max(.05,1.-dot(n,n)));float ndl=clamp(dot(vec3(n,nz),normalize(sunD)),0.,1.);
 float cl=mix(1.,smoothstep(.36,.56,fbm(p/170.+vec2(time*.012,time*.005))),cloud);cl=floor(cl*4.+bayer(p)*.7+.15)/4.;
 float isSp=step(.5,g.a),isLf=step(.64,g.a),low=1.-smoothstep(.45,1.1,sunD.z);ndl=mix(ndl,clamp(ndl+dot(n,normalize(sunD.xy+1e-4))*(.2+low*.8),0.,1.7),1.-isSp*.8);if(isSp<.5)ndl=floor(ndl*4.5+bayer(p)*.6+.15)/4.5;float sh=s.r*(1.-isSp*.9);float ao=1.-s.g*.62*(1.-isSp);

 vec3 am=amb,su=sunC;
 // under a roof of leaves: dim, with coins of sun that slide about as the crowns move
 if(shadeK>.0&&g.a<.72){float r=clamp(texture(dD,p/16./size).r*shadeK,0.,1.);if(r>.01){vec2 q=p+vec2(vn(vec2(time*.7,p.y/40.))*7.+vn(vec2(time*1.9,p.y/13.))*2.,vn(vec2(time*.6+9.,p.x/40.))*5.);q.x+=q.y*.35*sign(sunD.x);float v=vn(q/vec2(9.,6.5))*.55+vn(q/vec2(23.,15.)+7.)*.45,dp=clamp(floor(smoothstep(.57,.68,v)*3.+bayer(p)*.9)/3.,0.,1.);am*=1.-r*vec3(.5,.42,.4);su*=mix(1.,.1+dp*1.55,r);sh*=1.-r*.75*dp;}}
 vec3 lit=am*ao+su*(.35+.65*ndl)*(1.-sh*.82)*mix(.55,1.,cl)*mix(ao,1.,.5)+L;
 // a low sun shines through leaves instead of off them
 if(isLf>0.&&q9>0){float th=clamp(.45-dot(n,normalize(sunD.xy+1e-4))*.9,0.,1.);lit+=su*vec3(.95,1.15,.35)*th*low*.8*mix(.4,1.,cl);}
 vec3 c=a.rgb*lit;
 float gl9=(1.-a.a)*(1.-isSp);if(gl9>.02&&g.a<.2){vec3 H=normalize(normalize(sunD)+vec3(0,-.55,.8));float sp=pow(clamp(dot(normalize(vec3(n+(vn(p/2.6)-.5)*.5,nz)),H),0.,1.),22.);sp=floor(sp*3.+bayer(p))/3.;c+=(su*(1.-sh)*1.1+am*.25+L*.8)*sp*gl9;}
 c=g.a<.2?c*(1.-g.b*.7)+a.rgb*g.b*.85:c+a.rgb*g.b*1.55;                                                   // things that glow by themselves
 if(g.a>.2&&g.a<.3){float sk=.5+.5*vn(p/vec2(9.,3.)+time*.4);c+=(am*.16+L*.35+su*.07)*sk;
  if(refl>.5){float wv=floor(n.x*3.4+sin(p.y*.8+time*1.7)*.7+.5);vec2 ru=uv+vec2(wv,n.y*1.5)/res;vec4 rf=texture(gR,ru);if(rf.a>.5&&vn(vec2(p.x/9.+time*.3,p.y/2.))<.74)c=mix(c,rf.rgb*(am*1.05+su*.75+L)*vec3(.72,.9,1.),.6);
   vec3 sl=vec3(0);for(int i=1;i<5;i++)sl+=texture(gL,uv+vec2(wv*1.6,float(i)*9.)/res).rgb;c+=sl*.09*step(.5,vn(vec2(p.x/7.-time*.4,p.y/1.7)));}} // water picks up the sky
 // sunbeams: soft slanted shafts that drift, only early and late
 if(ray>.01){vec2 q=vec2(p.x*.8+p.y*.62,p.y)/90.;float b=fbm(vec2(q.x*1.7+time*.02,1.3))*.6+vn(vec2(q.x*4.2-time*.035,8.))*.4;b=floor(smoothstep(.52,.86,b)*4.+bayer(p)*.8)/4.;float fall=smoothstep(1.15,-.1,1.-uv.y)*.8+.2;c+=mix(sunC,vec3(dot(sunC,vec3(.4))),.45)*b*fall*ray*(.62-.4*dot(c,vec3(.33)));}
 if(mist>.01){float m=fbm(p/vec2(120.,46.)+vec2(time*.03,0));m=smoothstep(.44,.8,m)*mist;m=floor(m*7.+bayer(p))/7.;c=mix(c,mistC*(.5+dot(L,vec3(.4))+dot(amb,vec3(.4))),m*.55);}
 if(g.a<.2){float gy=dot(c,vec3(.3,.59,.11));c=mix(vec3(gy),c,.87)*.88;}
 o=vec4(c,1);}`;
const DOWN=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0);for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2)s+=texture(t,uv+vec2(x,y)*px).rgb;s*=.25;float m=max(s.r,max(s.g,s.b));o=vec4(s*smoothstep(th,th+.6,m),1);}`;
const BLUR=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=texture(t,uv).rgb*.227;float w[4]=float[4](.194,.121,.054,.016);for(int i=0;i<4;i++){vec2 d=px*(float(i)+1.)*1.35;s+=(texture(t,uv+d).rgb+texture(t,uv-d).rgb)*w[i];}o=vec4(s,1);}`;
const OUT=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D t,b1,b2;uniform vec2 res,scr,off;uniform float scale,sb,fade,vig,sat;uniform vec3 fadeC;uniform int crt;
uniform sampler2D tH;uniform float tT;
vec3 tube2(vec2 p){float z2=pow(scale/sb,1.4);float q=p.y-.5,b=floor(q),fy=q-b;vec3 a=vec3(0);float n=0.;for(int j=-1;j<3;j++){vec3 r=texelFetch(tH,ivec2(int(gl_FragCoord.x),int(clamp(b+float(j),0.,res.y-1.))),0).rgb;float l=clamp(dot(r,vec3(.3,.59,.11))*1.6,0.,1.),d=float(j)-fy,w=exp(-(crt>1?mix(5.2,3.6,l):mix(6.8,5.2,l))*z2*d*d);a+=r*w;n+=w;}
 vec3 c=sqrt(a/n);float l=clamp(dot(c,vec3(.3,.59,.11))*1.3,0.,1.),e=.5+.5*cos(6.2831853*(gl_FragCoord.y-.5)/sb),k=(crt>1?.12:.06)*sqrt(sb/scale);k*=sb<2.5?.4:.75;c*=1.+k*.5-k*(1.-e)*(1.-.55*l);
 if(sb>2.5){int m=int(mod(gl_FragCoord.x,3.));c*=mix(vec3(1),vec3(m==0?1.13:.95,m==1?1.1:.96,m==2?1.15:.95),(crt>1?.32:.08)*sqrt(sb/scale));}return c;}
vec3 px(vec2 g){vec2 u=(clamp(g,vec2(0),res-1.)+.5)/res;u.y=1.-u.y;return min(texture(t,u).rgb,vec3(1.25));}
// an old tube: every dot runs softly into the next along its line, lines are drawn by a round beam that is wider where it is bright
vec3 tube(vec2 p){float z2=pow(scale/sb,1.4);vec2 q=p-.5,b=floor(q),f=q-b;vec3 a=vec3(0);float n=0.,hk=(crt>1?2.6:4.4)*z2;for(int j=-1;j<3;j++){vec3 r=vec3(0);float m=0.;for(int i=-1;i<3;i++){float d=float(i)-f.x,w=exp(-hk*d*d);vec3 z=px(b+vec2(i,j));r+=z*z*w;m+=w;}r/=m;float l=clamp(dot(r,vec3(.3,.59,.11))*1.6,0.,1.),d=float(j)-f.y,w=exp(-(crt>1?mix(5.2,3.6,l):mix(6.8,5.2,l))*z2*d*d);a+=r*w;n+=w;}
 vec3 c=sqrt(a/n);float l=clamp(dot(c,vec3(.3,.59,.11))*1.3,0.,1.),e=.5+.5*cos(6.2831853*(gl_FragCoord.y-.5)/sb),k=(crt>1?.12:.06)*sqrt(sb/scale);k*=sb<2.5?.4:.75;c*=1.+k*.5-k*(1.-e)*(1.-.55*l);
 if(sb>2.5){int m=int(mod(gl_FragCoord.x,3.));c*=mix(vec3(1),vec3(m==0?1.13:.95,m==1?1.1:.96,m==2?1.15:.95),(crt>1?.32:.08)*sqrt(sb/scale));}return c;}
void main(){vec2 p=(uv*scr)/scale;p.y=(scr.y/scale)-p.y;p+=off;vec3 c;if(crt>0)c=tT>.5?tube2(p):tube(p);else{vec2 u=(floor(p)+.5)/res;u.y=1.-u.y;c=texture(t,u).rgb;}vec2 su=p/res;su.y=1.-su.y;
 c+=texture(b1,su).rgb*.42+texture(b2,su).rgb*.4;
 float pk=max(c.r,max(c.g,c.b));if(pk>.78){float k=.78+(1.-exp(-(pk-.78)*1.7))*.3;c*=k/pk;c=mix(c,vec3(k),clamp((pk-1.05)*.55,0.,.75));}                                // soft shoulder so lights never burn out
 float l=dot(c,vec3(.3,.59,.11));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));c=mix(vec3(l),c,sat*(1.+.12*(1.-clamp((mx-mn)*1.7,0.,1.))));   // dull colours gain most, strong ones keep their shape
 c=max(c-.018,0.)*1.02;c=mix(c,c*c*(3.-2.*c),.52);
 vec2 v=uv-.5;c*=1.-vig*smoothstep(.25,.95,dot(v,v)*2.1);c=mix(c,fadeC,fade);o=vec4(pow(max(c,vec3(0)),vec3(.97)),1);}`;
const TUBE=HEAD+`out vec4 o;uniform sampler2D t;uniform float scale,offx,hk;void main(){ivec2 s=textureSize(t,0)-1;int y=s.y-int(gl_FragCoord.y);float q=gl_FragCoord.x/scale+offx-.5,b=floor(q),f=q-b,m=0.;vec3 r=vec3(0);for(int i=-1;i<3;i++){float d=float(i)-f,w=exp(-hk*d*d);vec3 z=min(texelFetch(t,ivec2(clamp(int(b)+i,0,s.x),y),0).rgb,vec3(1.25));r+=z*z*w;m+=w;}o=vec4(r/m,1);}`;
// touch map: what pressed the ground lately. Same size and place as the picture. rg = direction (.5 none), b = how pressed, a = how fresh
const TOV=HEAD+`layout(location=0)in vec4 aL;layout(location=1)in vec4 aC;uniform vec2 res,cam;out vec2 q;out vec4 c;void main(){q=vec2[6](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(-1,1),vec2(1,-1),vec2(1,1))[gl_VertexID];c=aC;vec2 p=aL.xy-cam+q*vec2(aL.z,aL.z*.72);gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}`;
const TOF=HEAD+`in vec2 q;in vec4 c;out vec4 o;void main(){float r=length(q);if(r>1.)discard;float f=1.-smoothstep(.45,1.,r);o=vec4(c.xy*.5+.5,c.z,f*c.w);}`;
const TOM=HEAD+`out vec4 o;uniform sampler2D t;uniform ivec2 mv;uniform vec2 dec;void main(){ivec2 p=ivec2(gl_FragCoord.xy)+mv;ivec2 s=textureSize(t,0);if(p.x<0||p.y<0||p.x>=s.x||p.y>=s.y){o=vec4(.5,.5,0,0);return;}vec4 v=texelFetch(t,p,0);o=vec4(v.rg,max(0.,v.b-dec.x),max(0.,v.a-dec.y));}`;
let gl,P={},F={keep:{dA:1,dB:1,dC:1,dD:1,dW:1,dC0:1}},cw=0,ch=0,atC,atN,spVao,spBuf,spCount=0,liVao,liBuf,liCount=0,scale=3,hdr=true,toVao,toBuf,toCount=0,toCam=null,toT=0,toAcc=[0,0],toI=0;
const MAXS=14000,SF=32,sp=new Float32Array(MAXS*SF),MAXT=160,to=new Float32Array(MAXT*8),MAXL=400,li=new Float32Array(MAXL*8);
// The driver makes these ready side by side as long as nobody asks how it is going, so the questions (did it work, where are its settings) wait until the first use
const waits=[];const prog=(v,f)=>{const p=gl.createProgram(),S=[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].map(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o);return o});gl.linkProgram(p);waits.push(p);
 const ask=()=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS)){for(const o of S)if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error('shader: '+gl.getShaderInfoLog(o));throw Error(gl.getProgramInfoLog(p))}const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return u};
 let u=null;return{p,get u(){return u||(u=ask())}}};
// waits, without holding up the page, until all that has been asked for is there (at most a minute)
GL.made=async()=>{const x=gl.getExtension('KHR_parallel_shader_compile'),t=performance.now();if(x)while(waits.some(p=>!gl.getProgramParameter(p,x.COMPLETION_STATUS_KHR))&&performance.now()-t<6e4)await new Promise(r=>setTimeout(r,30));waits.length=0};
const tex=(w,h,int,fmt,type,filt,data=null)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,type,data);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,filt],[gl.TEXTURE_MAG_FILTER,filt],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
const fbo=(...ts)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);ts.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));gl.drawBuffers(ts.map((_,i)=>gl.COLOR_ATTACHMENT0+i));return f};
const bind=(u,t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i)};
GL.init=cv=>{gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});if(!gl)throw Error('This game needs WebGL 2');GL.cv=cv;hdr=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
 {const x=gl.getExtension('WEBGL_debug_renderer_info'),n=x?String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';if(/swiftshader|llvmpipe|software|basic render/i.test(n)){GL.soft=true;GL.q=0;qLock=1}}
 const pt=(k,s)=>GL.patch?GL.patch(k,s):s;P={ground:prog(FSV,GROUND),sp:prog(pt('spv',SPV),pt('spf',SPF)),light:prog(LV,LF),comb:prog(FSV,pt('comb',COMB)),down:prog(FSV,DOWN),blur:prog(FSV,BLUR),out:prog(FSV,pt('out',OUT)),tm:prog(FSV,TOM),ts:prog(TOV,TOF),soft:prog(FSV,SOFT),tb:prog(FSV,TUBE)};
 GL.empty=gl.createVertexArray();
 spVao=gl.createVertexArray();gl.bindVertexArray(spVao);spBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,spBuf);gl.bufferData(gl.ARRAY_BUFFER,sp.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<8;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,SF*4,i*16);gl.vertexAttribDivisor(i,1)}
 liVao=gl.createVertexArray();gl.bindVertexArray(liVao);liBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,liBuf);gl.bufferData(gl.ARRAY_BUFFER,li.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1)}
 toVao=gl.createVertexArray();gl.bindVertexArray(toVao);toBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,toBuf);gl.bufferData(gl.ARRAY_BUFFER,to.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1)}
 GL.resize()};
// how close the picture is, 1 as always. Only the last step stretches, round the middle. sx, sy: from the drawing to the screen, ux, uy: back
GL.zoom=1;GL.sx=v=>{const h=innerWidth/GL.scale/2;return((v-h)*GL.zoom+h)*GL.scale};GL.sy=v=>{const h=innerHeight/GL.scale/2;return((v-h)*GL.zoom+h)*GL.scale};GL.ux=x=>{const h=innerWidth/GL.scale/2;return(x/GL.scale-h)/GL.zoom+h};GL.uy=y=>{const h=innerHeight/GL.scale/2;return(y/GL.scale-h)/GL.zoom+h};
GL.crt=1;try{const k=localStorage.getItem('oneplant.screen');if(k!==null)GL.crt=+k||0}catch(e){}
GL.screen=k=>{GL.crt=k;try{localStorage.setItem('oneplant.screen',k)}catch(e){}};
// k 2 every pixel of the screen, 0 and below fewer: the drawing stays the same, only the last step gets coarser
GL.reView=k=>{const f=k>1||(GL.dpr||1)<2?1:k>0?.67:.5;if(f!==(GL.fine||1)){GL.fine=f;GL.resize()}};
GL.resize=()=>{const c=GL.cv,D0=GL.dpr||1,H0=innerHeight*D0,S0=Math.max(1,Math.round(H0/((typeof GL.viewH==='function'?GL.viewH(innerWidth,innerHeight):GL.viewH)||310)));scale=(GL.fine||1)<1?Math.min(S0,Math.max(2,Math.round(S0*GL.fine))):S0;const D=D0*scale/S0,W=Math.round(innerWidth*D),H=Math.round(innerHeight*D);if(c.width!==W||c.height!==H){c.width=W;c.height=H}GL.scale=scale/D;const w=Math.ceil(W/scale)+2,h=Math.ceil(H/scale)+2;if(w===cw&&h===ch)return;cw=w;ch=h;GL.w=w;GL.h=h;for(const k in F){const a=[].concat(F[k]);for(const q of a)if(q instanceof WebGLFramebuffer)gl.deleteFramebuffer(q);else if(q instanceof WebGLRenderbuffer)gl.deleteRenderbuffer(q);else if(q instanceof WebGLTexture&&!F.keep[k])gl.deleteTexture(q);if(!F.keep[k]&&(a[0]instanceof WebGLTexture||a[0]instanceof WebGLFramebuffer||a[0]instanceof WebGLRenderbuffer))F[k]=null}
 const t8=(f=gl.NEAREST,a=w,b=h)=>tex(a,b,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,f),t16=(f,a=w,b=h)=>hdr?tex(a,b,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,f):t8(f,a,b);
 F.c=t8();F.n=t8();F.s=t8();F.l=t16(gl.NEAREST);F.o=t16(gl.LINEAR);const a=w>>1,b=h>>1,a2=w>>3,b2=h>>3;F.b=[t16(gl.LINEAR,a,b),t16(gl.LINEAR,a,b),t16(gl.LINEAR,a2,b2),t16(gl.LINEAR,a2,b2)];F.bs=[[a,b],[a,b],[a2,b2],[a2,b2]];
 F.gc=F.gn=null;F.t=[t8(),t8()];F.tf=F.t.map(t=>fbo(t));for(const f of F.tf){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.clearColor(.5,.5,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}toCam=null;F.s2=t8();F.r=t8();F.s2f=fbo(F.s2);F.rf=fbo(F.r);F.g=fbo(F.c,F.n);{const rb=F.rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.STENCIL_INDEX8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.STENCIL_ATTACHMENT,gl.RENDERBUFFER,rb)}F.sf=fbo(F.s);F.lf=fbo(F.l);F.of=fbo(F.o);F.bf=F.b.map(t=>fbo(t))};
GL.sub=(x,y,c,n)=>{gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);if(!atC){GL.atH=Atlas.H;atC=tex(Atlas.W,Atlas.H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);atN=tex(Atlas.W,Atlas.H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST)}for(const[t,d]of[[atC,c],[atN,n]]){gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,d)}};
// the sheet of drawings got longer: what is on it moves over as it is
GL.grow=h=>{if(!atC)return;const was=gl.getParameter(gl.FRAMEBUFFER_BINDING);[atC,atN]=[atC,atN].map(o=>{const f=fbo(o),t=tex(Atlas.W,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,Atlas.W,GL.atH);gl.deleteFramebuffer(f);gl.deleteTexture(o);return t});GL.atH=h;gl.bindFramebuffer(gl.FRAMEBUFFER,was)};
GL.data=(k,w,h,arr,linear)=>{gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);if(!F[k]||F[k+'w']!==w||F[k+'h']!==h){F.keep[k]=1;if(F[k])gl.deleteTexture(F[k]);F[k]=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,linear?gl.LINEAR:gl.NEAREST,arr);F[k+'w']=w;F[k+'h']=h}else{gl.bindTexture(gl.TEXTURE_2D,F[k]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,arr)}};
GL.begin=()=>{spCount=0;liCount=0;for(let i=0;i<list.length;i++)if(kept.length<MAXS)kept.push(list[i]);list.length=0;pools.length=0;GL.nest=null};const list=[],kept=[],pools=[];
// s = sprite {x,y,w,h} from the atlas; X,Y = where its foot stands, in world pixels
GL.sprite=(s,X,Y,o)=>{if(o&&o.pool){if(s)pools.push([s,X,Y,o]);return}if(s&&list.length<MAXS){const a=kept.pop()||[0,null,0,0,null];a[0]=(o&&o.z!==undefined?o.z:Y)+(o&&o.canopy?1e9:0);a[1]=s;a[2]=X;a[3]=Y;a[4]=o||NONE;list.push(a)}};const NONE={};
GL.light=(x,y,r,col,k=1,cast=0,h=22)=>{if(liCount>=MAXL)return;const o=liCount++*8;li[o]=x;li[o+1]=y;li[o+2]=r;li[o+3]=h;li[o+4]=col[0]*k;li[o+5]=col[1]*k;li[o+6]=col[2]*k;li[o+7]=cast};
// something pressed the ground here this frame (world pixels)
GL.touch=(X,Y,r=5,k=1,dx=0,dy=0)=>{if(toCount>=MAXT)return;const o=toCount++*8;to[o]=X;to[o+1]=Y;to[o+2]=r;to[o+3]=0;to[o+4]=Math.max(-1,Math.min(1,dx));to[o+5]=Math.max(-1,Math.min(1,dy));to[o+6]=Math.max(0,Math.min(1,k));to[o+7]=1};
const touchPass=(V,time)=>{const dt=Math.max(0,Math.min(.1,time-toT));toT=time;const mv=toCam?[V[0]-toCam[0],V[1]-toCam[1]]:[9999,0];toCam=V;const d=[1.7,2.8].map((s,i)=>{toAcc[i]+=dt/s*255;const n=Math.floor(toAcc[i]);toAcc[i]-=n;return n/255});
 gl.disable(gl.BLEND);const p=P.tm;full(p,F.tf[1-toI],cw,ch);bind(p.u.t,F.t[toI],0);gl.uniform2i(p.u.mv,mv[0],-mv[1]);gl.uniform2f(p.u.dec,...d);gl.drawArrays(gl.TRIANGLES,0,3);toI=1-toI;
 if(toCount){const q=P.ts;gl.useProgram(q.p);gl.bindVertexArray(toVao);gl.bindBuffer(gl.ARRAY_BUFFER,toBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,to.subarray(0,toCount*8));gl.uniform2f(q.u.res,cw,ch);gl.uniform2f(q.u.cam,...V);gl.enable(gl.BLEND);gl.blendEquationSeparate(gl.FUNC_ADD,gl.MAX);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.drawArraysInstanced(gl.TRIANGLES,0,6,toCount);gl.disable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);toCount=0}
 return GL.touchTex=F.t[toI]};
// rings on water. k 0..1 how strong
const rips=[];let ripN=0;const ripF=new Float32Array(32);GL.ripple=(X,Y,k=1)=>{rips[ripN++%8]=[X,Y,-1,k]};
const ripA=t=>{ripF.fill(0);rips.forEach((r,i)=>{if(r[2]<0)r[2]=t;const a=(t-r[2])/1.9;if(a<1&&a>=0){ripF[i*4]=r[0];ripF[i*4+1]=r[1];ripF[i*4+2]=a+.001;ripF[i*4+3]=r[3]}});return ripF};
// how much the graphics card is asked for. 2 everything, 1 fewer looks per pixel, 0 plain. Steps down when frames come late, tries again much later, and stays put if stepping down did not help
let qBad=0,qWas=2,qe=0,qn=0,qw=0,qLock=0,qTry=45,qBase=0,qLast=0;
const quality=()=>{const f=GL.qForce!==undefined?GL.qForce:typeof G!=='undefined'&&G&&typeof G.opt==='number'?G.opt:GL.opt;if(f!==undefined&&f!==null){GL.q=Math.max(0,Math.min(2,f|0));return}if(typeof Game!=='undefined'&&Game.manual){GL.q=2;return}const n=performance.now(),d=n-qLast;qLast=n;if(d>250||d<=0){qn=0;qe=0;if(d>250&&d<4000&&!(typeof document!=='undefined'&&document.hidden)){if(++qBad>5&&GL.q>0){GL.q=0;qLock=1}}else qBad=0;return}qBad=0;qe+=d;qn++;if(qe<2500)return;const m=qe/qn;qe=qn=0;GL.ms=m;
 if(qw>0){qw--;if(qw===0&&qBase){if(m>qBase*.9&&m<40){GL.q=qWas;qLock=1}qBase=0}return}
 if(qLock)return;if(m>23&&GL.q>0){qWas=GL.q;qBase=m;GL.q=m>48?0:GL.q-1;qw=2;qTry=n/1000+45}else if(m<17.6&&GL.q<2&&n/1000>qTry){qWas=GL.q;GL.q++;qw=2;qTry=n/1000+300}};
GL.dials={soft:1,light:1,glow:1};GL.quality=quality;GL.reQ=()=>{GL.q=2;qBad=qe=qn=qw=qLock=qBase=0;qTry=performance.now()/1000+45;qLast=performance.now()};
// run the plugged-in passes; one that throws is dropped so the game keeps drawing
const hooks=(k,h,fb=F.g)=>{const a=GL.hook[k];if(!a.length)return;for(const f of a.slice()){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,cw,ch);gl.disable(gl.BLEND);try{f(gl,h)}catch(x){console.error('hook dropped',x);a.splice(a.indexOf(f),1)}}gl.disable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,cw,ch)};
// copies of the colour and bump buffers as they are now, for hooks that need to read what is under them
GL.grab=()=>{if(!F.gc){F.gc=tex(cw,ch,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);F.gn=tex(cw,ch,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST)}gl.bindFramebuffer(gl.FRAMEBUFFER,F.g);gl.activeTexture(gl.TEXTURE0);for(const[t,i]of[[F.gc,0],[F.gn,1]]){gl.readBuffer(gl.COLOR_ATTACHMENT0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,cw,ch)}gl.readBuffer(gl.COLOR_ATTACHMENT0);return{c:F.gc,n:F.gn}};
const byZ=(a,b)=>a[0]-b[0];const full=(p,f,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);gl.useProgram(p.p);gl.bindVertexArray(GL.empty)};
GL.end=e=>{ // e: cam, time, world size, palettes and the sky
 quality();if(!F.dC0)F.dC0=tex(1,1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST,new Uint8Array(4));
 const cx=Math.floor(e.cam[0]),cy=Math.floor(e.cam[1]),V=[cx,cy];const mk9=GL.prof?n=>{const b=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);GL.prof(n)}:null;mk9&&mk9('start');const tt=touchPass(V,e.time),H={cam:V,w:cw,h:ch,time:e.time,wind:e.wind||.8,touch:tt,q:GL.q,prog,tex,fbo,FSV,HEAD,NOISE,bind,empty:GL.empty,sun:e.sunS,para:GL.para,grab:GL.grab,data:F,size:e.size};list.sort(byZ);
 let nS=0,fl=0;const eyeZ=e.eyeZ===undefined?-1e9:e.eyeZ;let iMe=-1,nCan=0;const put=(s,X,Y,o,z,sk,gw)=>{const k=nS++*SF,sc=o.s||1;sp[k]=Math.round(X);sp[k+1]=Math.round(Y)+(s.foot||0);sp[k+2]=s.w;sp[k+3]=s.h;sp[k+4]=s.x;sp[k+5]=s.y;sp[k+6]=s.w;sp[k+7]=s.h;sp[k+8]=o.sway||0;sp[k+9]=o.flash||0;sp[k+10]=gw!==undefined?gw:o.glow===undefined?1:o.glow;sp[k+11]=o.a===undefined?1:o.a;sp[k+12]=(o.flip?-1:1)*(o.sx||1)*sc;sp[k+13]=(o.sy||1)*sc;sp[k+14]=o.rot||0;sp[k+15]=sk!==undefined?sk:o.sink===undefined?2:o.sink;const m=o.mul||W1;sp[k+16]=m[0];sp[k+17]=m[1];sp[k+18]=m[2];sp[k+19]=o.em||0;sp[k+20]=o.leafy===undefined?s.flex||0:o.leafy;sp[k+21]=o.lift||0;sp[k+22]=o.jolt||0;sp[k+23]=o.canopy?2:(o.see===undefined?s.flex===1&&s.h>=44:o.see)&&z>eyeZ?1:0;if(e.lean&&!o.flat&&!o.band&&(o.lean||o.lean===undefined&&s.h>=44&&(sp[k+20]||o.solid)))sp[k+8]+=(X-cx-cw/2)/cw*(o.lean||1)*e.lean;if(o.par){sp[k]+=Math.round((X-cx-cw/2)*o.par);sp[k+1]+=Math.round((Y-cy-ch/2)*o.par)}if(GL.fx)GL.fx(sp,k+24,s,X,Y,o)};const W1=[1,1,1];
 for(let i=0;i<list.length;i++){const a=list[i],o=a[4];if(o.me)iMe=nS;if(o.canopy)nCan++;put(a[1],a[2],a[3],o,a[0])}
 // compact copies for shadows: only things that stand up
 const nAll=nS;for(let i=0;i<nAll;i++){const a=list[i],o=a[4],s=a[1];if(!o.flat&&!o.canopy&&nS<MAXS)put(s,a[2],o.gy===undefined?a[3]:o.gy,o,-1e9,o.solid?2:1,o.band?-o.band:s.sh||0)}/* shade that lies on the ground with an outline of its own */for(const q of pools)if(nS<MAXS)put(q[0],q[1],q[2]-3,q[3],-1e9,0,-3);const nSh=nS-nAll;
 gl.bindBuffer(gl.ARRAY_BUFFER,spBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,sp.subarray(0,nS*SF));
 gl.disable(gl.BLEND);
 const cv9=e.cave&&GL.caveSrc&&F.cF;if(cv9&&!P.cave)P.cave=prog(FSV,HEAD+NOISE+GL.caveSrc);let p=cv9?P.cave:P.ground;full(p,F.g,cw,ch);if(cv9)bind(p.u.cF,F.cF,6);gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.cam,...V);gl.uniform2f(p.u.size,e.size[0],e.size[1]);gl.uniform1f(p.u.time,e.time);gl.uniform1f(p.u.wind,e.wind||.8);bind(p.u.dA,F.dA,0);bind(p.u.dB,F.dB,1);bind(p.u.dC,F.dC,2);bind(p.u.dW,F.dW||F.dC0,3);bind(p.u.tT,tt,4);bind(p.u.dG,F.dG||F.dC0,5);gl.uniform2f(p.u.cen,cx,cy);gl.uniform1f(p.u.damp,e.damp||0);if(p.u.nest)gl.uniform3fv(p.u.nest,GL.nest||[0,0,0]);gl.uniform1f(p.u.indoor,e.sky?0:1);gl.uniform1i(p.u.q9,GL.q);gl.uniform4fv(p.u.rp,ripA(e.time));for(const k of['dirt','grass','cold','salt','dark'])if(p.u[k])gl.uniform3fv(p.u[k],e.pal[k]);if(p.u.vein){gl.uniform4fv(p.u.vein,e.pal.vein);gl.uniform3fv(p.u.str,e.pal.str);gl.uniform1f(p.u.grav,e.pal.grav);}gl.drawArrays(gl.TRIANGLES,0,3);
 mk9&&mk9('ground');p=P.sp;gl.useProgram(p.p);gl.bindVertexArray(spVao);gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.cam,...V);gl.uniform1f(p.u.mode,0);gl.uniform1f(p.u.time,e.time);gl.uniform1f(p.u.wind,e.wind||.8);gl.uniform1i(p.u.q9,GL.q);gl.uniform4f(p.u.eye,...GL.see);bind(p.u.tT,tt,2);gl.uniform2f(p.u.sun,e.sunS[0],e.sunS[1]);bind(p.u.aC,atC,0);bind(p.u.aN,atN,1);GL.uni&&GL.uni('sp',gl,p.u,H);// indoors the floor itself is sprites, sorted far below everything: the ground hooks run between those and the rest
 let nFloor=0;while(nFloor<nAll&&list[nFloor][0]<=-8e4)nFloor++;const back=()=>{gl.useProgram(p.p);gl.bindVertexArray(spVao);gl.bindBuffer(gl.ARRAY_BUFFER,spBuf);bind(p.u.aC,atC,0);bind(p.u.aN,atN,1);bind(p.u.tT,tt,2)},from=n=>{gl.bindBuffer(gl.ARRAY_BUFFER,spBuf);for(let i=0;i<8;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,SF*4,i*16+n*SF*4)};
 if(nFloor)gl.drawArraysInstanced(gl.TRIANGLES,0,6,nFloor);if(GL.hook.ground.length){hooks('ground',H);back()}
 const nLow=nAll-nCan,draw=(a,b)=>{if(b>a){from(a);gl.drawArraysInstanced(gl.TRIANGLES,0,6,b-a)}};
 let hid=0;if(iMe>=0){const M=list[iMe],mx=M[2],my=M[3];for(let k=iMe+1;k<nLow&&!hid;k++){const o=list[k],q=o[1];hid=!o[4].flat&&!o[4].see&&q.h>=44&&o[3]>my&&o[3]-(o[4].lift||0)-q.h*.8<my-12&&Math.abs(o[2]-mx)<q.w*.5}}
 if(!hid||!GL.q)draw(nFloor,nLow);else{ // remember where you are covered by something nearer, and draw your outline there
  gl.enable(gl.STENCIL_TEST);gl.clearStencil(0);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);gl.stencilFunc(gl.ALWAYS,0,255);draw(nFloor,iMe);gl.stencilFunc(gl.ALWAYS,1,255);draw(iMe,iMe+1);gl.stencilFunc(gl.ALWAYS,2,255);draw(iMe+1,nLow);
  gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.stencilFunc(gl.EQUAL,2,255);gl.uniform1f(p.u.mode,4);draw(iMe,iMe+1);gl.uniform1f(p.u.mode,0);gl.disable(gl.STENCIL_TEST)}from(0);if(GL.hook.over.length){hooks('over',H);back()}if(nCan){draw(nLow,nAll);from(0)}
 mk9&&mk9('sprites');
 // shadows: long soft ones from the sun, plus a dark patch where each thing meets the ground
 gl.bindFramebuffer(gl.FRAMEBUFFER,F.sf);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);
 for(let i=0;i<8;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,SF*4,i*16+nAll*SF*4);if(!spVao)0;
 gl.bindBuffer(gl.ARRAY_BUFFER,spBuf);for(let i=0;i<8;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,SF*4,i*16+nAll*SF*4);
 if(e.sunK>.02){gl.uniform1f(p.u.mode,1);gl.drawArraysInstanced(gl.TRIANGLES,0,6,nSh)}gl.uniform1f(p.u.mode,2);gl.drawArraysInstanced(gl.TRIANGLES,0,6,nSh);const refl=e.refl&&GL.q>0?1:0;if(refl){gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,F.rf);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(p.u.mode,3);gl.drawArraysInstanced(gl.TRIANGLES,0,6,nSh);gl.enable(gl.BLEND)}
 for(let i=0;i<8;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,SF*4,i*16);

 mk9&&mk9('shadow+reflection');const pv=typeof Pace!=='undefined'&&Pace.v||0,qs=pv?Math.min(pv.soft,GL.q):GL.q,ql=pv?Math.min(pv.light,GL.q):GL.q,soft=qs>0&&e.sunK>.02;if(soft){gl.disable(gl.BLEND);p=P.soft;full(p,F.s2f,cw,ch);bind(p.u.S,F.s,0);gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.cam,...V);gl.uniform1i(p.u.N,qs>1?16:9);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND)}gl.clearColor(0,0,0,1);
 mk9&&mk9('soft shadow');
 // lights
 const half=pv&&pv.light<2;if(half&&!F.h2){F.h2=(hdr?tex(cw+1>>1,ch+1>>1,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR):tex(cw+1>>1,ch+1>>1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR));F.h2f=fbo(F.h2)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,half?F.h2f:F.lf);gl.viewport(0,0,half?cw+1>>1:cw,half?ch+1>>1:ch);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendEquation(gl.FUNC_ADD);p=P.light;gl.useProgram(p.p);gl.bindVertexArray(liVao);gl.bindBuffer(gl.ARRAY_BUFFER,liBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,li.subarray(0,liCount*8));gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.cam,...V);bind(p.u.gN,F.n,0);bind(p.u.gS,F.s,1);gl.uniform1i(p.u.N9,[10,16,24][ql]);bind(p.u.cF,F.cF||F.dC0,2);gl.uniform1f(p.u.cK,cv9?1:0);gl.uniform2f(p.u.cS,e.size[0],e.size[1]);gl.uniform1i(p.u.N8,[8,12,18][GL.q]);gl.drawArraysInstanced(gl.TRIANGLES,0,6,liCount);gl.disable(gl.BLEND);
 mk9&&mk9('lights');p=P.comb;full(p,F.of,cw,ch);bind(p.u.gC,F.c,0);bind(p.u.gN,F.n,1);bind(p.u.gS,soft?F.s2:F.s,2);bind(p.u.gL,half?F.h2:F.l,3);bind(p.u.gR,F.r,4);bind(p.u.dD,F.dD||F.dC0,5);gl.uniform1f(p.u.shadeK,F.dD&&e.sky?1:0);gl.uniform2f(p.u.size,e.size[0],e.size[1]);gl.uniform1f(p.u.refl,refl);gl.uniform1i(p.u.q9,GL.q);gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.cam,...V);gl.uniform1f(p.u.time,e.time);gl.uniform1f(p.u.ray,e.ray);gl.uniform1f(p.u.mist,e.mist);gl.uniform1f(p.u.cloud,e.cloud);gl.uniform3fv(p.u.amb,e.amb);gl.uniform3fv(p.u.sunC,e.sunC);gl.uniform3fv(p.u.mistC,e.mistC);gl.uniform3fv(p.u.sunD,e.sunD);GL.uni&&GL.uni('comb',gl,p.u,H);gl.drawArrays(gl.TRIANGLES,0,3);if(GL.hook.air.length)hooks('air',H,F.of);
 mk9&&mk9('combine');const [b0,b1,b2,b3]=F.bf,s=F.bs;if(!GL.noglow){p=P.down;full(p,b0,...s[0]);bind(p.u.t,F.o,0);gl.uniform2f(p.u.px,.5/cw,.5/ch);gl.uniform1f(p.u.th,.82);gl.drawArrays(gl.TRIANGLES,0,3);
 full(p,b2,...s[2]);bind(p.u.t,F.b[0],0);gl.uniform2f(p.u.px,1.5/s[0][0],1.5/s[0][1]);gl.uniform1f(p.u.th,-1.);gl.drawArrays(gl.TRIANGLES,0,3);
 p=P.blur;for(const[a,b,i]of[[0,1,0],[2,3,2]]){full(p,F.bf[b],...s[i]);bind(p.u.t,F.b[a],0);gl.uniform2f(p.u.px,1/s[i][0],0);gl.drawArrays(gl.TRIANGLES,0,3);full(p,F.bf[a],...s[i]);bind(p.u.t,F.b[b],0);gl.uniform2f(p.u.px,0,1/s[i][1]);gl.drawArrays(gl.TRIANGLES,0,3)}}
 const zs=scale*GL.zoom,zx=GL.cv.width/scale*(1-1/GL.zoom)/2,zy=GL.cv.height/scale*(1-1/GL.zoom)/2,two=GL.crt>0&&hdr;if(two){const W=GL.cv.width;if(!F.th||F.thw!==W){if(F.th){gl.deleteTexture(F.th);gl.deleteFramebuffer(F.thf)}F.th=tex(W,ch,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.NEAREST);F.thf=fbo(F.th);F.thw=W}p=P.tb;full(p,F.thf,W,ch);bind(p.u.t,F.o,0);gl.uniform1f(p.u.scale,zs);gl.uniform1f(p.u.offx,e.cam[0]-cx+zx);gl.uniform1f(p.u.hk,(GL.crt>1?2.6:4.4)*Math.pow(GL.zoom,1.4));gl.drawArrays(gl.TRIANGLES,0,3)}
 p=P.out;full(p,null,GL.cv.width,GL.cv.height);bind(p.u.tH,two?F.th:F.dC0,3);gl.uniform1f(p.u.tT,two?1:0);bind(p.u.t,F.o,0);bind(p.u.b1,F.b[0],1);bind(p.u.b2,F.b[2],2);gl.uniform2f(p.u.res,cw,ch);gl.uniform2f(p.u.scr,GL.cv.width,GL.cv.height);gl.uniform2f(p.u.off,e.cam[0]-cx+zx,e.cam[1]-cy+zy);gl.uniform1f(p.u.scale,zs);gl.uniform1f(p.u.sb,scale);gl.uniform1f(p.u.fade,e.fade||0);gl.uniform3fv(p.u.fadeC,e.fadeC||[.05,.03,.08]);gl.uniform1f(p.u.vig,e.vig===undefined?.5:e.vig);gl.uniform1f(p.u.sat,e.sat||1.08);gl.uniform1i(p.u.crt,GL.crt);GL.uni&&GL.uni('out',gl,p.u,H);gl.drawArrays(gl.TRIANGLES,0,3);mk9&&mk9('glow+screen')};
})();
