// ---------- the ground of a cave. One pass, in place of the open land's. cF: r how far into the earth (.5 is the edge, 6 tiles wide), g soft mud, b seep water, a damp; above .95 there is nothing under you
GL.caveSrc=`
in vec2 uv;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform vec2 res,cam,size;uniform sampler2D cF,tT;uniform vec4 rp[8];uniform int q9;uniform vec3 dirt[5];uniform float time;uniform vec4 vein;uniform vec3 str[6];uniform float grav;
vec3 P(float l){l=clamp(l,0.,3.999);float f=fract(l);int i=int(l);return mix(dirt[i],dirt[i+1],smoothstep(.25,.75,f));}
float sd(vec2 p){return (texture(cF,p/16./size).r-.5)*96.;}
float rg(vec2 p){return (vn(p/2.7)-.5)*2.2+(vn(p/8.+9.)-.5)*5.;}
float dd(vec2 p){return sd(p)+rg(p);}
float hf(vec2 p){return vn(p/11.+3.)*1.5+vn(p/27.)*2.6+vn(p/4.6+7.)*.55;}
float wf(vec2 q){return vn(q/vec2(13.,10.)+40.)*1.5+vn(q/vec2(5.5,6.)+11.)*.6;}
void main(){
 vec2 p=floor(vec2(uv.x,1.-uv.y)*res)+cam;float d=dd(p),by=bayer(p);vec4 F=texture(cF,p/16./size);
 vec3 c;vec3 nrm=vec3(0,0,1);float gloss=0.,em=0.,hh=0.;
 if(F.a>.95&&d<=0.){float m=vn(p/vec2(60.,26.)+vec2(time*.03,time*.05));c=mix(vec3(.012,.012,.022),vec3(.03,.032,.05),step(.55+by*.2,m));o0=vec4(c,1.);o1=vec4(.5,.5,0.,0.);return;}
 if(d>0.){ // earth. The side of it that looks at you is a wall, the rest is only dark
  float H=33.+vn(vec2(p.x/31.,3.))*15.,h=99.,i=2.;if(d<49.)for(int n=0;n<15;n++){float z=dd(p+vec2(0.,i));if(z<=0.){h=i;break;}i+=clamp(z*.7,3.,16.);if(i>52.)break;}
  if(h<90.){for(int n=0;n<3;n++)if(dd(p+vec2(0.,h-1.))<=0.)h-=1.;}
  float gx=sd(p+vec2(5.,0.))-sd(p-vec2(5.,0.)),gy=sd(p+vec2(0.,5.))-sd(p-vec2(0.,5.));vec2 g=-vec2(gx,gy)/max(6.,length(vec2(gx,gy)));
  if(h<=H){float u=h/H;vec2 q=vec2(p.x,h*1.15+vn(vec2(p.x/19.,7.))*13.);
   float a=wf(q);nrm.xy=vec2(a-wf(q+vec2(2.,0.)),wf(q+vec2(0.,2.))-a)*1.5+vec2(g.x*.85,.5);
   float st=q.y/6.5+vn(vec2(p.x/17.,2.))*1.3;float lay=h21(vec2(floor(st),5.));                    // laid down in beds, one flood after the other
   float l=1.75+a*.5-u*.45+(lay-.5)*1.;if(fract(st)<.17&&vn(vec2(p.x/9.,floor(st)))>.35)l-=.75;
   if(F.g>.45){vec2 k=q/vec2(9.,8.)+(vec2(vn(q/9.+3.),vn(q/8.+60.))-.5)*1.7;vec2 bi=floor(k),bf=k-bi;float m1=9.,m2=9.,id=0.;vec2 mv=vec2(0);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(i,j),r=o+vec2(h21(bi+o),h21(bi+o+41.))-bf;float z=dot(r,r);if(z<m1){m2=m1;m1=z;mv=r;id=h21(bi+o+7.);}else if(z<m2)m2=z;}l=1.5+id*1.2-u*.4-m1*1.1-smoothstep(.16,0.,m2-m1)*1.1;nrm.xy=-mv*1.1+g*.3+vec2(0.,.35);}  // fallen mud, still in lumps
   float run=vn(vec2(p.x/3.1,h/34.+3.))*.7+vn(vec2(p.x/9.,1.))*.5;if(run>.66){gloss=.62;l-=.35;}                       // where water comes down
   if(vein.w>0.&&h21(vec2(floor(p.x/2.),floor(h/2.)))<vein.w*smoothstep(.55,.8,vn(vec2(p.x/15.,h/9.)+77.))){c=vein.rgb;l=9.;gloss=.5;}
   if(l<8.){c=P(l+(by-.5)*.3);vec3 S=str[int(lay*5.99)];c=mix(c,S*(.22+l*.34),F.g>.45?.25:.72);
    if(h21(vec2(floor(st),23.))<grav&&F.g<.45){vec2 k=vec2(p.x+h21(vec2(floor(q.y/4.6),9.))*7.,q.y+vn(vec2(p.x/4.,3.))*3.)/vec2(5.2,4.6),f=fract(k)-.5;float e=h21(floor(k)+3.),e2=h21(floor(k)+17.);f=(f-vec2(e-.5,e2-.5)*.42)*vec2(1.,.8+e*.5);if(e2>.3&&length(f)<.14+e*.24){c=mix(S,vec3(.62,.6,.58),e*.5)*(.5+e*.4-f.y*.9);nrm.xy=f*1.7;}else c*=.8;}}
   if(h<4.){c*=.55+h*.09;nrm.y=-.1;}if(h>H-4.){c=mix(c,P(3.),.35);nrm.y=-.75;}
   hh=h/48.*.19;o0=vec4(c*(1.12-u*.12),1.-gloss);o1=vec4(normalize(nrm).xy*.5+.5,0.,hh);return;}
  float e=min(d,h<90.?(h-H)*1.2:99.);                                       // the broken edge catches a little light, then it is black
  if(e<7.){float k=1.-e/7.;c=P(.7+k*1.5+(vn(p/3.)-.5)*1.2)*(.25+.55*k);nrm.xy=g*.6*k;}else c=dirt[0]*(.10+.05*step(.6,vn(p/7.)))*(1.-.5*smoothstep(7.,30.,e));
  o0=vec4(c,1.);o1=vec4(normalize(nrm).xy*.5+.5,0.,0.);return;}
 // ---- the floor: trodden by nobody, soft, uneven, wet
 vec4 T=texelFetch(tT,ivec2(gl_FragCoord.xy),0);float pr=T.b*smoothstep(0.,.5,T.a);
 float a=hf(p),l=.75+a*.42+(by-.5)*.25;nrm.xy=vec2(a-hf(p+vec2(2.,0.)),a-hf(p+vec2(0.,2.)))*.95;
 vec2 rc=floor(p/9.);float rh=h21(rc+31.);vec2 rq=p-rc*9.-vec2(2.+floor(h21(rc+5.)*4.),3.+floor(h21(rc+9.)*3.));vec2 ex=vec2(1.+step(.96,rh),1.);
 c=P(l);if(rh>.88){if(rq.x>=0.&&rq.x<=ex.x&&rq.y>=0.&&rq.y<=ex.y){c=P(3.1-rq.y*.9);nrm.y=rq.y<.5?-.5:.3;}else if(rq.y==ex.y+1.&&rq.x>=0.&&rq.x<=ex.x+1.)c*=.7;}
 float wet=F.a+(vn(p/14.+5.)-.5)*.5;if(wet>.32){float k=step(.32+by*.14,wet);c=mix(c,c*c*.9+c*.3,k*.7);gloss=k*(.35+.4*smoothstep(.4,.75,wet));}
 float ed=-d;c*=mix(.5,1.,smoothstep(0.,11.,ed));nrm.xy+=vec2(-(sd(p+vec2(4.,0.))-sd(p-vec2(4.,0.))),-(sd(p+vec2(0.,4.))-sd(p-vec2(0.,4.))))*.035*(1.-smoothstep(3.,16.,ed)); // the floor curls up into the wall
 if(pr>.3){c*=.86;gloss=max(gloss,.35);}
 float w=F.b+(vn(p/7.)-.5)*.13+((vn(p/19.+30.)-.5)*.42+(vn(floor(p/vec2(13.,8.)+vn(p/21.))+3.)-.5)*.22)*step(.3,F.b);if(w>.45){
  float dp=clamp((w-.5)*2.4,0.,1.);if(w>.5){c=mix(P(.55)*vec3(.4,.55,.6),vec3(.018,.034,.044),floor(dp*4.+by*.8)/4.*.95);
   nrm=vec3((vn(p/7.+time*.23)-.5)*.35,(vn(p/6.-time*.19+40.)-.5)*.35,1.);
   for(int i=0;i<8;i++){float A=rp[i].z;if(A<=0.||A>=1.)continue;vec2 e=(p-rp[i].xy)*vec2(1.,1.55);float r=length(e),q=r-A*30.,k=1.-abs(q)/2.2;if(k>0.){float v=k*(1.-A)*rp[i].w;nrm.xy+=e/max(r,1.)*v*1.7*sign(q+.01);c+=vec3(.06,.09,.09)*v;}}
   if(w<.515&&vn(p/6.+70.)>.62)c=P(1.25)*vec3(.85,.95,1.);o0=vec4(c,1.);o1=vec4(normalize(nrm).xy*.5+.5,0.,.25);return;}
  c*=.62;gloss=.8;}
 o0=vec4(c,1.-gloss);o1=vec4(normalize(nrm).xy*.5+.5,em,0.);}`;

// ---------- the eye in the dark: where there is no day, what little light falls on things is opened up in the middle tones. Black stays black
{let far=null,k=0,t0=0;const p0=GL.patch,u0=GL.uni;
GL.patch=(n,s)=>{const t=p0?p0(n,s):s;if(n!=='out')return t;const a='uniform vec3 fadeC;',b='c=mix(c,fadeC,fade);',o=t.split(a),q=t.split(b);if(o.length!==2||q.length!==2)return t;
 return t.replace(a,()=>a+'uniform float cvL;').replace(b,()=>'if(cvL>0.){float m=clamp(max(c.r,max(c.g,c.b)),0.,1.);c*=1.+cvL*1.5*(1.-m)*(1.-m)*m/(m+.012);}'+b)};
GL.uni=(n,g,u,H)=>{if(u0)u0(n,g,u,H);if(n!=='out'||!u.cvL)return;const l=G.deep,w=l&&!Game.demo&&(l.cave||l.dark&&!(l.v&&l.v.pow))?1:0,t=G.time;k=l!==far?w:k+clamp((t-t0)*1.2)*(w-k);far=l;t0=t;g.uniform1f(u.cvL,k<.004?0:k)}}
