'use strict';
// ---------- weather and seasons. Only the sums: nothing is drawn here (see weather.js).
// A year is four seasons of twelve days, and every number in it drifts. Weather arrives as fronts: cloud first, then wind, then whatever it was bringing.
// Time T is in hours since the first morning. Fronts are laid out up to three days ahead, so the weather can be asked about in advance.
// Kept per land in l.ex.season. Snow, puddles, ice and trodden tracks are kept per tile and worked through a strip at a time.
const Season=(()=>{
const DAYS=12,YEAR=48,MAX=1.2,AHEAD=72;
// mean and swing of the year, day against night, how often fronts come, wind, fog, thunder
const CLIME=[{m:10.5,a:14.5,d:9,wet:1,wind:1,fog:1,st:1},{m:13,a:12,d:8,wet:.62,wind:1.5,fog:.7,st:.8},{m:9.5,a:12.5,d:6,wet:1.1,wind:.65,fog:2.6,st:.8},{m:1,a:12.5,d:8,wet:1.05,wind:1.1,fog:.9,st:.4},{m:11.5,a:13.5,d:9,wet:.95,wind:1.1,fog:.8,st:1.5}];
const clime=l=>CLIME[(l.n||0)%5],sm=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
const now=()=>((G.day||1)-1)*24+(G.hour<6?G.hour+24:G.hour);
const ysOf=T=>(T/24/DAYS)%4;
class State{toJSON(){const o={};for(const k in this)if(k[0]!=='_')o[k]=this[k];const pk=(a,m)=>{let any=0;const b=new Uint8Array(a.length);for(let i=0;i<b.length;i++)if(b[i]=Math.min(255,Math.round(a[i]*m)))any=1;return any?Game.pack(b):''};if(this._sn){o.sn=pk(this._sn,212);o.pd=pk(this._pd,255);o.ic=pk(this._ic,255);o.tr=pk(this._tr,255)}o.f=this.f.map(f=>({...f,t:+f.t.toFixed(2)}));o.T=+this.T.toFixed(3);return o}}
const real=l=>!l||l.deep||l.kind||!l.need||!l.N||l.need.length!==5?G.land:l;
// ---- making or waking the state of a land
function of(l0){const l=real(l0);if(!l)return null;const x=l.ex=l.ex||{};let s=x.season;if(s instanceof State&&s._sn)return s;const T=now();
 if(!s||typeof s!=='object'||!s.v){s=new State;Object.assign(s,{v:1,T,seed:(l.seed*7+13)%99991,k:0,nx:T+10+hash2(l.seed,3)*14,f:[],deb:[],seen:{},hard:[],men:[],cap:0,cover:0,hoar:0,lo:20,hi:0,r24:0,dry:l.n?20:60,wetT:T,burst:0,ang:hash2(l.seed,9)*TAU,first:0});
  if(l.n===0&&T<40*24){const h=k=>hash2(l.seed%9973,k),D=(d,hr,k,o)=>s.deb.push({t:(d-1)*24+hr,k,...o});s.first=1;
   // the first of everything, each on its own day
   D(1,10+h(1)*3,'dust',{s:.75,d:3});D(3+(h(2)<.5?1:0),13+h(3)*3,'warm',{s:.55,d:5});D(6+(h(4)*2|0),4.2,'fog',{s:.95,d:6});D(13+(h(5)*3|0),16+h(6)*2,'storm',{s:.95,d:2.6});D(28+(h(7)*3|0),1,'high',{s:1,d:30,c:2});D(35+(h(8)*4|0),12.5+h(9)*3,'snow',{s:.62,d:11,c:1});s.deb=s.deb.filter(d=>d.t>T-1)}
  x.season=s;s._sn=new Float32Array(l.N);s._pd=new Float32Array(l.N);s._ic=new Float32Array(l.N);s._tr=new Float32Array(l.N);s.fresh=1}
 else{const q=Object.assign(new State,s),un=(a,m)=>{const o=new Float32Array(l.N);if(a){const b=Game.unpack(a,Uint8Array);if(b.length===l.N)for(let i=0;i<l.N;i++)o[i]=b[i]/m}return o};q._sn=un(s.sn,212);q._pd=un(s.pd,255);q._ic=un(s.ic,255);q._tr=un(s.tr,255);for(const k of['sn','pd','ic','tr'])delete q[k];x.season=s=q}
 s._l=l;ground(l,s);plan(l,s,s.T+AHEAD);
 if(s.fresh){delete s.fresh;// a garden from before there was weather wakes up in weather that has been going on for a while
  const t0=s.T;if(t0>30&&ysOf(t0)>2.6){s.T=t0-96;s.nx=Math.min(s.nx,s.T+8);s.f=[];plan(l,s,t0+AHEAD);run(l,s,t0,true)}}
 return s}
// what never changes about the ground: hollows where water stands, small unevenness, how far a pond tile is from its shore
function ground(l,s){const{W,H,N}=l,hol=s._hol=new Uint8Array(N),nz=s._nz=new Uint8Array(N),ed=s._ed=new Uint8Array(N),sd=l.seed%311;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;hol[i]=clamp((fbm(x/5.5+sd,y/4.2+40)-.52)*3.4+(l.floor[i]?.12:0)+(l.hollow?l.hollow(x,y):0))*255;nz[i]=clamp(fbm(x/3.4+90+sd,y/2.2)*.75+vnoise(x/11,y/6+sd)*.25)*255;if(l.water[i]){let d=1;for(;d<6;d++)if([[d,0],[-d,0],[0,d],[0,-d]].some(([a,b])=>l.in(x+a,y+b)&&!l.water[i+a+b*W]))break;ed[i]=d}}heat(l,s)}
const HT={of:null,v:[]};
// warm places: fires, lived-in houses, lamps, ember plants. And where crowns keep the snow off
function heat(l,s,slow){const{W,N}=l;if(!s._heat){s._heat=new Uint8Array(N);s._crown=new Uint8Array(N);s._h2=new Uint8Array(N);s._c2=new Uint8Array(N)}const h=s._h2,c=s._c2;h.fill(0);c.fill(0);const at=(x,y,r,k)=>{for(let b=Math.floor(-r);b<=r+1;b++)for(let a=Math.floor(-r);a<=r+1;a++){const X=(x|0)+a,Y=(y|0)+b;if(!l.in(X,Y))continue;const v=k*clamp(1.2-Math.hypot(X+.5-x,Y+.5-y)/r)*255,i=Y*W+X;if(v>h[i])h[i]=Math.min(255,v)}};
 if(l.fire)at(l.fire[0],l.fire[1]-.4,4.2,1);if(l.pod)at(l.pod[0],l.pod[1]-.6,3,.35);for(const p of l.props)if(p.t==='fire'||p.warm)at(p.x,p.y-.4,4,1);for(const p of l.parts.values())if(p.t==='lantern'||p.t==='hive'||p.t==='hollow'||p.t==='rotter')at(p.i%W+.5,(p.i/W|0)+.5,p.t==='lantern'?2.2:1.6,.5);
 for(const q of G.homes||[])if(q.land===l.n){const E=typeof Homes!=='undefined'&&Homes.EXT&&Homes.EXT[q.kind],w=E?(E.a+E.b+1)/2:2;at(q.x+.5+(E?(E.b-E.a)/2:0),q.y-(E?E.d/2:1),w+1.6,.55)}
 const S=G.species||[],hot=S.map(q=>hasGene(q,'ember')?1:hasGene(q,'woolly')?.3:0),tall=S.map((q,k)=>{if(HT.of!==S){HT.of=S;HT.v=[]}if(HT.v[k]===undefined)try{HT.v[k]=Flora.height?Flora.height(q.look):1.5}catch(e){HT.v[k]=1.5}return HT.v[k]});
 const go=(a,b)=>{for(let i=a;i<b;i++){const id=l.live[i];if(!id||l.age[i]<10||!S[id-1])continue;const k=hot[id-1];if(k>.9)at(i%W+.5,(i/W|0)+.5,1.7,.55);else if(k&&h[i]<60)h[i]=60;if(l.age[i]>24){const r=tall[id-1]>3.2?2:tall[id-1]>1.9?1:0,v=r===2?150:r?110:60;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const j=i+a+b*W;if(j>0&&j<N&&c[j]<v)c[j]=v}}}};
 s._ht=s.T;let k=W;const more=n=>{const b=Math.min(N-W,k+n);go(k,b);k=b;if(k<N-W)return 1;s._heat.set(h);s._crown.set(c);return 0};if(slow)s._more=more;else{s._more=null;more(N)}}
// ---- fronts. k kind, t arrival, p how long the sky warns you, d how long it lasts, o how long it takes to clear, s strength, w wind, q temperature left behind
const SHAPE={warm:{p:[9,15],d:[5,10],o:5,s:[.28,.6],w:.25,q:3,c:.95},cold:{p:[3.5,6],d:[2,5],o:8,s:[.5,.95],w:.55,q:-6,c:1},shower:{p:[1.6,2.6],d:[.7,1.8],o:2,s:[.35,.8],w:.2,q:-1.5,c:.75},storm:{p:[4,6],d:[1.6,3.2],o:3.5,s:[.75,1],w:.6,q:-5,c:1},snow:{p:[8,14],d:[7,13],o:6,s:[.4,.8],w:.2,q:-2.5,c:.95},blizzard:{p:[7,10],d:[8,13],o:6,s:[.75,1],w:.85,q:-5,c:1},grey:{p:[7,12],d:[10,22],o:8,s:[0,0],w:.05,q:-1,c:.85},fog:{p:[3,4],d:[5,7],o:2.5,s:[.6,1],w:-.6,q:0,c:.3},high:{p:[8,12],d:[34,64],o:10,s:[1,1],w:-.45,q:0,c:-1},dust:{p:[1.1,1.6],d:[1.4,3],o:2,s:[.55,1],w:.85,q:1,c:.35},gale:{p:[4,7],d:[7,13],o:6,s:[.25,.5],w:.9,q:-3,c:.9}};
const WET={warm:1,cold:1,shower:1,storm:1,snow:1,blizzard:1,gale:1};
const green=l=>clamp((l.part||0)/.5);
function kindAt(l,s,t,r){const y=ysOf(t),C=clime(l),g=green(l),cold=mean(l,t)<1.5,dry=t-s.wetT;const w=cold?{snow:4,blizzard:1.1,grey:1.2,fog:.7*C.fog,high:2,cold:.5}:y<1?{warm:2.6,cold:1.8,shower:2.6,grey:.9,fog:.8*C.fog,high:1,storm:.35*C.st}:y<2?{shower:2.6,storm:2.6*C.st,warm:1.1,cold:1.2,grey:.5,fog:.3*C.fog,high:2}:{warm:2.8,cold:2.1,gale:1.5*C.wind,fog:1.7*C.fog,grey:1.2,shower:1,high:1.3,storm:.3*C.st};
 if(g<.35&&!cold)w.dust=3.2*(1-g/.35)*C.wind;if(s.first&&t<(s.deb.find(d=>d.k==='storm')||{t:0}).t)w.storm=0;if(s.first&&t<(s.deb.find(d=>d.k==='fog')||{t:0}).t)w.fog=0;if(s.first&&s.deb.some(d=>d.k==='warm'))for(const k in WET)w[k]=0;
 if(dry>(y>1&&y<2?150:115))for(const k of['grey','fog','high','dust'])w[k]=0;if(s.lastK&&w[s.lastK]&&!WET[s.lastK])w[s.lastK]=0;if(t-(s.lastHigh||-999)<150)w.high=0;
 let q=0;for(const k in w)q+=w[k];q*=r.next();for(const k in w)if((q-=w[k])<0&&w[k])return k;return'high'}
// once every winter, between its fourth and ninth day, the big one. g is how deep it leaves open ground, d how long it lasts
const BIG=[{g:.82,d:14},{g:.36,d:8},{g:.78,d:14},{g:.98,d:22},{g:.78,d:13}];
const big=(l,s,after)=>{for(let y=Math.max(0,Math.floor(after/24/YEAR)-1);;y++){const t=(y*YEAR+39+Math.floor(hash2(s.seed+y*17,83)*5))*24+9+hash2(s.seed+y*31,89)*4;if(t>after){const B=BIG[(l.n||0)%5];return{t,k:'blizzard',s:.95,d:B.d,c:3,g:B.g*(.96+.08*hash2(s.seed+y,97))}}}};
const due=(l,s)=>{const a=s.deb[0],b=big(l,s,Math.max(s.bigT||0,s.T));return a&&a.t<b.t?a:b};
function plan(l,s,to){const C=clime(l);let n=0;while(s.nx<to&&n++<400){const r=new Rng(s.seed*131+s.k*7919+17);s.k++;let t=s.nx,k,o={};const d=due(l,s);if(d.t<=t+15){if(d===s.deb[0])s.deb.shift();else s.bigT=d.t;t=d.t;k=d.k;o=d}else{k=kindAt(l,s,t,r);const at=(a,b)=>{const day=Math.floor(t/24)*24;t=day+a+r.next()*(b-a)+(day+b<t?24:0)};if(k==='storm')at(13,19.5);if(k==='shower')at(9,18.5);if(k==='fog')at(26,29);if(k==='dust')at(11,17);if(t>d.t-8){s.nx=d.t;continue}}
  const S=SHAPE[k],f={k,t,p:r.range(...S.p),d:o.d||r.range(...S.d),o:S.o,s:o.s||r.range(...S.s),q:S.q*(.7+r.next()*.6),a:(r.next()-.5)*1.8,n:r.int(9999)};if(o.c)f.c=o.c;if(o.g)f.g=o.g;if(k==='storm'&&!o.c&&r.next()<.34)f.h=1;s.f.push(f);s.lastK=k;if(k==='high')s.lastHigh=t;if(WET[k])s.wetT=t+f.d;const wet=C.wet*(.72+.42*green(l));s.nx=t+f.d*(k==='high'||k==='grey'?.8:1)+r.range(13,40)/wet;s.nx=Math.min(s.nx,due(l,s).t)}
 s.f=s.f.filter(f=>f.t+f.d+f.o+60>s.T-1)}
// ---- the weather at any moment
// the first year waits for its first snow
const wait=(s,T)=>!!s.first&&(s.deb.some(d=>d.c===1)||s.f.some(f=>f.c===1&&T<f.t-1.5));
const mean=(l,T)=>{const C=clime(l);let v=C.m+C.a*Math.cos((ysOf(T)-1.35)/4*TAU);if(T<14*24&&T>=0)v+=(l.n===0?14:5)*(1-T/336);return v};
function sky2(ys){const c=Math.cos((ys-1.1)/4*TAU);return[12.9-(13.8+2.3*c)/2,12.9+(13.8+2.3*c)/2]}
function calc(l,s,T,o){const C=clime(l),ys=ysOf(T),h=T%24,sd=s.seed%617,g=green(l),[rise,set]=sky2(ys),day=clamp(Math.sin(clamp((h-rise)/(set-rise))*Math.PI)*1.5);
 let cl=.06+.34*vnoise(T/7.3,sd)*(.6+.4*g)+.12*day*g,rain=0,sn=0,fog=0,storm=0,dust=0,hail=0,dT=0,wd=0,calm=0,turn=0,wl=0,near=99,kind='',force=0,frost=0,high=0,goal=0,left=0;
 for(let f of s.f){if(typeof Water!=='undefined')f=Water.front(l,f);const a=T-f.t,S=SHAPE[f.k];if(a<-f.p||a>f.d+f.o+72)continue;const e=a<0?sm((a+f.p)/f.p):a<f.d?1:1-sm((a-f.d)/f.o),post=a>0?sm(a/3)*Math.exp(-Math.max(0,a-f.d)/26):0;dT+=f.q*post;
  if(a<f.d+f.o){if(S.c<0)high=Math.max(high,e);else{const tex=f.k==='cold'&&a>f.d?.55+.75*vnoise(T*.9,f.n):f.k==='shower'?.85+.3*vnoise(T*2,f.n):1;cl=Math.max(cl,S.c*tex*(a<0?Math.pow(e,.8):e))}
   if(S.w<0)calm=Math.max(calm,-S.w*e);else if(f.k==='cold'||f.k==='storm'||f.k==='dust'){const q=Math.exp(-Math.pow((a-.2)/(a<0?.8:1.9),2));wd+=S.w*f.s*(q*.9+e*.25)}else wd+=S.w*f.s*e*(f.k==='gale'?1.9:1);turn+=f.a*e;
   if(f.k==='warm'||f.k==='cold')dT+=(f.k==='warm'?-1.2:1.4)*(a<0?e:0)}
  if(a<f.d&&a>-f.p&&WET[f.k]&&a<0)near=Math.min(near,-a);
  if(a>-2&&a<f.d+f.o){const ed=Math.min(f.d*.28,.9),env=a<0?(f.k==='warm'||f.k==='snow'?.14*sm((a+2)/2):0):a<f.d?Math.min(1,.14+a/ed)*sm((f.d-a)/Math.min(1.4,f.d*.4)+.05):0;
   if(WET[f.k]){let p=f.s*env*(.62+.62*vnoise(T*1.7,f.n));if(f.k==='cold'&&a>f.d)p=Math.max(0,vnoise(T*1.1,f.n+5)-.62)*1.3*e*f.s;if(p>wl){wl=p;kind=f.k}if(f.k==='storm'){storm=Math.max(storm,f.s*clamp(env*1.15)*(a<0?0:1),a<0&&a>-1?.25*(a+1):0);if(f.h&&a>.3&&a<.95)hail=Math.max(hail,Math.sin((a-.3)/.65*Math.PI)*f.s)}}
   if(f.k==='dust')dust=Math.max(dust,f.s*(a<0?sm((a+.35)/.35):e)*clamp(1.2-g*2.2));}
  if(f.k==='fog')fog=Math.max(fog,f.s*e);if((f.c===1||f.c===3)&&a<f.d+30)force=Math.max(force,a<0?e:a<f.d?1:1-(a-f.d)/30);if(f.g&&a>=0&&a<f.d){goal=f.g;left=f.d-a};if(f.c===2)frost=Math.max(frost,e)}
 // clear skies: hot by day in summer, bitter by night in winter
 const su=clamp(Math.cos((ys-1.4)/4*TAU));if(high){cl=lerp(cl,cl*.25,high);dT+=high*lerp(-5,5,su);}
 cl=clamp(cl);const sw=C.d*(1.35-.4*g)*(1-.68*cl)*(1+.25*high),q=Math.cos((h-15)/24*TAU);
 let t=mean(l,T)+dT+7*(fbm(T/70+sd,3)-.5)+sw*.62*q-(q<0?.1:0)*sw;
 if(T<26*24)t=Math.max(t,(l.n%5===3?-5:3.5)+.6*q);else if(wait(s,T))t=Math.max(t,-2.6);
 if(frost){const n=clamp(1.35-Math.abs(h-5)/3);if(n>0)t=lerp(t,Math.min(t,-1.9),frost*n)}
 if(wl>.02&&wait(s,T))t=Math.max(t,3);if(force)t=lerp(t,Math.min(t,-.8),force);
 // own wind, slow and wandering, up in the afternoon
 let wi=(.13+.3*vnoise(T/11,sd+7)+.1*day)*C.wind*(1.18-.3*g)*(1-calm)+wd*lerp(1.1,.9,g);wi=clamp(wi,.02,1.2);const an=s.ang+1.7*(vnoise(T/46,sd+20)-.5)*2+turn;
 const hum=clamp(.3+.26*g+.22*cl+wl*.5+fog*.4-Math.max(0,t-18)*.012-dust*.3+(1-day)*.12+clamp(s.cover||0)*.1);
 if(wi<.3&&h>rise-4.5&&h<rise+3&&!wl){const m=sm((h-rise+4.5)/3)*sm((rise+3-h)/2.5)*clamp((hum-.6)*2.4)*(1-wi/.3)*Math.min(1.6,C.fog);if(!s.first||!s.deb.some(d=>d.k==='fog'))fog=Math.max(fog,Math.min(.6,m))}
 fog*=clamp(1.3-wi*1.4);if(C.fog>2)fog=Math.max(fog,.16*(1-wi));if(wi>.62&&g<.4&&!wl&&(s.r24||0)<.2&&(s.cover||0)<.05&&t>2)dust=Math.max(dust,(wi-.62)*1.5*(1-g/.4));
 const sf=clamp((1.7-t)/2.4);rain=wl*(1-sf);sn=wl*sf;if(sn>.05)storm=Math.min(storm,.15);if(wl>.05)dust=0;const cv=s.cover||0;o.fall=sn*.052*clamp((BIG[(l.n||0)%5].g+.02-cv)/.3,.03,1);if(goal&&sn>.02)o.fall=Math.max(o.fall,Math.min(.16,(goal-cv)/Math.max(1.5,left)*1.45));o.melt=cv>.01&&t>0?clamp((t*.09+rain*.5)*Math.min(1,cv*4)):0;
 o.temp=t;o.cloud=cl;o.rain=rain;o.snow=sn;o.fog=clamp(fog);o.storm=storm;o.hail=t>4?hail:0;o.dust=clamp(dust);o.hum=hum;o.str=wi;o.ang=an;o.wind[0]=Math.cos(an)*wi;o.wind[1]=Math.sin(an)*wi*.7;o.ys=ys;o.season=ys|0;o.year=T/24/YEAR|0;o.rise=rise;o.set=set;o.dayLen=set-rise;o.day=day;o.sun=day*(1-cl*.85)*(1-fog*.6);o.coming=wl>.02?0:near;o.kind=kind;return o}
// ---- the ground, a strip of tiles at a time. h hours pass for tiles a..b
function strip(l,s,w,h,a,b){const{W,N,solid:SO,water:WA,wet:WT,live:LV,age:AG,floor:FL}=l,sn=s._sn,pd=s._pd,ic=s._ic,tr=s._tr,hol=s._hol,nz=s._nz,ht=s._heat,cr=s._crown,ed=s._ed,sp=s._seep,T=w.temp,sf=w.fall*h,rn=w.rain*h,wi=w.str;
 const ux=Math.abs(w.wind[0])>wi*.38?Math.sign(w.wind[0]):0,uy=Math.abs(w.wind[1])>wi*.27?Math.sign(w.wind[1]):0,up=ux+uy*W,lk=clamp((wi-.08)*1.7),blow=T<0&&wi>.42?(wi-.42)*h*.2:0,air=((T>0?T*.0062:0)+rn/h*Math.max(0,T+1)*.006)*h,sunny=w.sun*Math.max(0,T+5)*.0011*h,ev0=(T<0?.0008:.002+T*.00045+wi*.004+w.sun*.006)*(1.1-w.hum*.6)*h,cov=s.cover||0;a=Math.max(a,W*3+3);b=Math.min(b,N-W*3-3);
 for(let i=a;i<b;i++){let d=sn[i];const wa=WA[i],hot=ht[i]/255;let melt=0,f=1;
  if(sf>0||blow>0){f=.7+.6*nz[i]/255;if(up){if(SO[i-up])f*=1+lk;else if(SO[i-up*2])f*=1+.65*lk;else if(SO[i-up*3])f*=1+.3*lk;else if(SO[i+up])f*=1-.4*lk}f*=1-cr[i]/255*.75}
  if(wa&&ic[i]<.3)d=0;else{if(sf>0)d+=sf*f*(1-.55*d/MAX);if(blow>0&&d>0){const q=Math.min(MAX,cov*f);d+=(q-d)*Math.min(.5,blow)}
   if(d>0){melt=Math.min(d,air+sunny*(1-cr[i]/510)+hot*Math.max(0,T+13)*.0042*h+d*.0024*h);d-=melt;if(d<.004)d=0;if(d>MAX)d=MAX}}
  sn[i]=d;let t=tr[i];if(t>0){t-=sf*f*2.6+blow*.8+(d>0?0:.03*h+rn*.12);tr[i]=t>0?t:0}
  if(wa){const e=ed[i];let c=ic[i];if(T<0){if(e<2||ic[i-1]>.22||ic[i+1]>.22||ic[i-W]>.22||ic[i+W]>.22)c+=-T*.0042*h/(1+(e-1)*.3)*(d>.2?.6:1)}else c-=(T*.0065+w.sun*.006)*h*(e<2?1.35:1);c-=hot*.01*h;ic[i]=c<0?0:c>1?1:c;continue}
  let v=WT[i],p=pd[i];if(rn>0)v+=rn*.3*(1-v)*(1-cr[i]/900);if(melt>0)v+=melt*1.7*(1-v);const H=hol[i]/255;if(H>.12&&v>.34){const q=(rn*.5+melt*.55)*(v-.3)*1.5*(H-.1);if(q>0)p+=q}
  const e=d>.03?ev0*.12:ev0*(LV[i]?.8:1),fl=sp?sp[i]:0;v-=e;v=v<fl?fl:v>1?1:v;WT[i]=v;
  if(p>0){p-=T<0?0:e*.9+(FL[i]?.006:.012)*h;if(p<0)p=0;else if(p>1)p=1;if(T<0&&p>.03)ic[i]=Math.min(1,ic[i]+-T*.02*h);pd[i]=p}
  if(ic[i]>0){if(T>0||p<=0)ic[i]=Math.max(0,ic[i]-(T>0?T*.02+w.sun*.01:.02)*h)}}}
// what is counted once for the whole land each stretch of time
function sums(l,s,w,h){s.lo=Math.min(s.lo,w.temp);s.hi=Math.max(s.hi,w.temp);s.r24+=(w.rain+w.snow*.6)*h;s.dry=w.rain>.05?0:s.dry+h*(s.cover>.05?.2:1);const T=w.temp;
 // snow lying on roofs, crowns and shoulders-high things
 let c=s.cap;c+=w.fall*h*(1-.55*c/MAX);c-=((T>0?T*.008:0)+w.rain*Math.max(0,T+1)*.008+w.sun*Math.max(0,T+6)*.0018+(w.str>.55?(w.str-.55)*.05:0)+c*.002)*h;s.cap=clamp(c,0,MAX);
 s.hoar=clamp(s.hoar+(T<.5&&w.hum>.35&&w.str<.5?.22*(1-w.day)*(1-w.cloud*.7):-.05)*h-(T>0?T*.12:0)*h-w.sun*.3*h-w.snow*h);
 s._cv=s._cv||0;s.burst=Math.max(0,s.burst-h/110)}
function cover(l,s){let c=0,n=0,wt=0;const{N}=l;for(let i=l.W*3+7;i<N-l.W*3;i+=13)if(!l.solid[i]&&!l.water[i]){c+=s._sn[i];wt+=l.wet[i];n++}c/=n||1;if(c<s.cover)s.burst=Math.min(1,s.burst+(s.cover-c)*1.6);s.cover=c;s.damp=wt/(n||1)}
const mk=()=>({temp:0,cloud:0,wind:[0,0],gust:0,rain:0,snow:0,hail:0,fog:0,storm:0,dust:0,season:0,ys:0,dayLen:13,rise:0,set:20,hum:.4,str:.2,ang:0,year:0,day:1,sun:1,coming:99,kind:'',cap:0,cover:0,hoar:0,damp:0,T:0,fall:0,melt:0});
const W1=mk(),W2=mk();
// many hours at once: a night slept through, or a land come back to
function run(l,s,to,quiet){for(const _ of runG(l,s,to,quiet));}
function*runG(l,s,to,quiet){if(to-s.T>24*14)s.T=to-24*14;let n=0;while(s.T<to-.001&&n++<400){const h=Math.min(1,to-s.T);s.T+=h;if(s.nx<s.T+AHEAD)plan(l,s,s.T+AHEAD);const w=calc(l,s,s.T,W2);for(let a=0;a<l.N;a+=l.W*60){strip(l,s,w,h,a,Math.min(l.N,a+l.W*60));yield}sums(l,s,w,h);cover(l,s);yield;if(!quiet)note(l,s,w,1)}s._c=0;s._st=s.T}
// ---- events
const ears={};const on=(n,f)=>((ears[n]=ears[n]||[]).push(f),f),off=(n,f)=>{if(ears[n])ears[n]=ears[n].filter(q=>q!==f)},emit=(n,d)=>{for(const f of ears[n]||[])try{f(d)}catch(e){console.warn(e)}};
// tells the others when something begins and ends. Each has a gap between its on and its off so nothing flickers
const EV={rain:[w=>w.rain,.07,.03],snow:[w=>w.snow,.05,.02],storm:[w=>w.storm,.4,.15],fog:[w=>w.fog,.45,.25],dust:[w=>w.dust,.35,.15],hail:[w=>w.hail,.2,.05],frost:[w=>-w.temp,.2,-1],wind:[w=>w.str,.6,.42]};
function note(l,s,w,skip){const on_=s._on||(s._on={});for(const k in EV){const v=EV[k][0](w);if(!on_[k]&&v>EV[k][1]){on_[k]=1;const f=!s.seen[k];if(f)s.seen[k]=+(s.T/24+1).toFixed(2);if(!skip){emit(k,{l,on:1,w,first:f});if(f)emit('first',{l,k,w})}else if(f)s._f=k}else if(on_[k]&&v<EV[k][2]){on_[k]=0;if(!skip)emit(k,{l,on:0,w})}}
 const y=w.season;if(s.ses!==y){if(s.ses!==undefined&&!skip)emit('season',{l,season:y});s.ses=y}
 const dr=s.dry>84&&s.cover<.03;if(dr!==!!on_.dry){on_.dry=dr;if(!skip)emit('dry',{l,on:dr?1:0})}
 const th=s.cover>.12;if(!th&&on_.white&&!skip)emit('thaw',{l});on_.white=th}
// ---- hard places. Weather leaves marks that wake something in seeds for three days
const mark=(s,k,x,y,r,v)=>{s.hard.push({k,x:+x.toFixed(1),y:+y.toFixed(1),r,v,d:G.day});if(s.hard.length>30)s.hard.shift()};
const PL=['woolly','ember'];
const hardy=q=>{let v=q.tr&&q.tr.need?(q.tr.need[2]||0)*1.6:0;for(const g of q.genes||[]){const p=GENES[g.g]&&GENES[g.g].need[2];if(p)v+=p*1.3}for(const h of q.hab||[])if(h.do==='warm'||h.on==='frost')v+=.4;return clamp(v)};
const loves=q=>(q.genes||[]).some(g=>PL.includes(g.g))||q.id>1&&hash2(q.id,771)<.09?3:(q.genes||[]).some(g=>g.g==='gold'||g.g==='water')?1:hash2(q.id,773)<.2?2:0;
// a night of hard frost with no snow to lie under. Mostly they are cut back to the root and come again
function bite(l,s){const lo=s.lo;if(lo>-3.8||l.pop<60)return 0;const S=G.species,hd=S.map(hardy),{N,W}=l,k=clamp((-3.2-lo)/9)*.05,cap=Math.ceil(l.pop*.03);let n=0;const st=rnd()*N|0;for(let q=0;q<N&&n<cap;q++){const i=(st+q)%N,id=l.live[i];if(!id||i===l.homeI||!S[id-1]||l.root[i]>0||s._sn[i]>.09||s._heat[i]>70||s._crown[i]>120)continue;const p=k*(1-hd[id-1]*1.6)*(l.age[i]<12?1.8:1)*(l.green[i]>.7?.55:1.2);if(p>0&&rnd()<p){n++;if(rnd()<.25)l.live[i]=0;else l.age[i]=Math.min(l.age[i],3)}}
 if(n){for(let q=0;q<4;q++){const i=(rnd()*N)|0;if(l.live[i])mark(s,'frost',i%W+.5,(i/W|0)+.5,4,.6)}l.dirty=true}return n}
// ---- mornings. Called first thing by newDay; says whether the day's ground was watered from above
function dawn(l0){const g=dawnG(l0);let r;while(!(r=g.next()).done);return r.value}
function*dawnG(l0){const l=real(l0),s=of(l);const T=Math.max(s.T,(G.day-1)*24+6.6);if(T>s.T)yield*runG(l,s,T);const w=calc(l,s,s.T,W2),wet=s.r24>.3||s.cover>.05;s.nip=bite(l,s);s.wetDay=s.r24;s.lo0=s.lo;s.hi0=s.hi;s.lo=w.temp;s.hi=w.temp;s.r24=0;s.hard=s.hard.filter(h=>G.day-h.d<3);
 if(s.cover>.1&&rnd()<.5&&l.pop){const i=(rnd()*l.N)|0;mark(s,'snow',i%l.W+.5,(i/l.W|0)+.5,6,.4)}
 yield;heat(l,s);yield;sweepSteps(l,s);figures(l,s);yield;
 if(w.ys>2.35&&w.ys<3)for(let i=0;i<l.N;i++)if(l.green[i]>.3&&!l.floor[i]&&!l.water[i]&&l.soil[i]<.9)l.soil[i]+=.006; // leaf fall feeds the ground
 l.rain=wet;return wet}
// people sweep in front of their doors, and leave a path to the fire
const doors=l=>(G.homes||[]).filter(h=>h.land===l.n).map(h=>[h.x+.5,h.y+1.4,h]);
function sweepSteps(l,s){if(s.cover<.05)return;const lived=new Set((G.people||[]).filter(p=>p.land===l.n&&p.home).map(p=>p.home)),D=doors(l).filter(d=>lived.has(d[2].id));if(l.pod)D.push([l.pod[0],l.pod[1]+.8,null]);for(const[x,y]of D){clear(l,x,y,1.5,.92);if(l.fire){const d=Math.hypot(l.fire[0]-x,l.fire[1]-y);if(d<26)for(let q=1;q<d-2;q+=.7)press(x+(l.fire[0]-x)*q/d,y+(l.fire[1]+1-y)*q/d,.7,.5,l)}}}
// where children live and the snow lies deep enough, somebody in the yard is made of snow
function figures(l,s){s.men=s.men.filter(m=>s._sn[l.I(m.x,m.y)]>.05);if(s.cover<.14||s.men.length>5)return;for(const h of(G.homes||[]).filter(h=>h.land===l.n)){if(s.men.some(m=>m.h===h.id)||rnd()<.45)continue;const kid=(G.people||[]).find(p=>p.home===h.id&&typeof Family!=='undefined'&&Family.age(p)>=4&&Family.age(p)<14);if(!kid)continue;for(let t=0;t<14;t++){const x=h.x+.5+(rnd()<.5?-1:1)*(1.6+rnd()*2.4),y=h.y+1.6+rnd()*1.8;if(!l.in(x,y))continue;const i=l.I(x,y);if(l.solid[i]||l.water[i]||l.can[i]||l.plots.has(i)||l.keep[i])continue;s.men.push({x:+x.toFixed(2),y:+y.toFixed(2),h:h.id,v:R.int(6),d:G.day});clear(l,x,y+.3,1.3,.4);break}}}
// ---- asking about one spot
const I=(l,x,y)=>{x|=0;y|=0;return x>=0&&y>=0&&x<l.W&&y<l.H?y*l.W+x:-1};
const depthI=(s,i)=>{const d=s._sn[i];return d>0?d*(1-.82*s._tr[i]):0};
const depth=(l0,x,y)=>{const l=real(l0);if(l0&&l0!==l)return 0;const i=I(l,x,y);return i<0?0:depthI(of(l),i)};
const wetAt=(l0,x,y)=>{const l=real(l0),i=I(l,x,y);return i<0?0:l.wet[i]},puddleAt=(l0,x,y)=>{const l=real(l0),i=I(l,x,y);return i<0?0:of(l)._pd[i]},iceAt=(l0,x,y)=>{const l=real(l0),i=I(l,x,y);return i<0?0:of(l)._ic[i]};
const holds=(l,i)=>!l.deep&&!l.kind&&!!l.water[i]&&of(l)._ic[i]>.5;
// ---- tracks. A ring of prints for the painter, and trodden snow per tile
const PN=900,prints={n:0,N:PN,W:7,a:new Float32Array(PN*7),land:null}; // x,y,angle,radius,strength,T,kind (0 foot, 1 paw, 2 mud creature)
function press(x,y,r=.35,k=.5,l=G.land,ang,kind=0){l=real(l);const s=of(l);if(!s)return;if(prints.land!==l){prints.land=l;prints.a.fill(0);prints.n=0}const i0=I(l,x,y);if(i0<0)return;const soft=s._sn[i0]>.015||s.hoar>.3||(l.wet[i0]>.45||l.v3&&!l.solid[i0])&&!l.floor[i0]&&!l.live[i0];
 if(ang!==undefined&&soft){const o=prints.n++%PN*7,a=prints.a;a[o]=x;a[o+1]=y;a[o+2]=ang;a[o+3]=r;a[o+4]=k;a[o+5]=s.T;a[o+6]=kind}
 const R0=Math.ceil(r-.5);for(let b=-R0;b<=R0;b++)for(let c=-R0;c<=R0;c++){const i=I(l,x+c,y+b);if(i<0||s._sn[i]<=.01&&l.wet[i]<.45)continue;const v=k*.34*(R0?clamp(1.2-Math.hypot(c,b)/(r+.4)):1);s._tr[i]+=(1-s._tr[i])*Math.min(.9,v)}}
// shovelled aside. The snow goes to the tiles around
function clear(l0,x,y,r=1,k=.85){const l=real(l0),s=of(l);let got=0;const R0=Math.ceil(r);for(let b=-R0;b<=R0;b++)for(let a=-R0;a<=R0;a++){const i=I(l,x+a,y+b);if(i<0||Math.hypot(a,b)>r+.2)continue;const d=s._sn[i]*k;s._sn[i]-=d;got+=d}if(got>.05){const o=[];for(let b=-R0-1;b<=R0+1;b++)for(let a=-R0-1;a<=R0+1;a++){const i=I(l,x+a,y+b),d=Math.hypot(a,b);if(i>=0&&d>r+.2&&d<r+1.5&&!l.solid[i]&&!l.water[i])o.push(i)}for(const i of o)s._sn[i]=Math.min(MAX,s._sn[i]+got*.6/o.length)}return got}
// ---- lightning and what it leaves
const tall=l=>{const o=[];for(const p of l.props){const v={lamp:3,church:2,column:1.4,deadtree:1.8,wside:.4,crate:0}[p.t];if(v)o.push([p.x,p.y-.2,v,p.t])}const c=l.ex&&l.ex.chop;if(c&&c.s)for(const t of c.s)if(t.x&&t.y)o.push([t.x,t.y,2.6,'tree']);const S=G.species;for(let k=0;k<50;k++){const i=(rnd()*l.N)|0,id=l.live[i];if(id&&i!==l.homeI&&S[id-1]&&S[id-1].look.giant)o.push([i%l.W+.5,(i/l.W|0)+.9,1.8,'plant'])}return o};
function aim(l){const m=G.me,far=q=>{const d=Math.hypot(q[0]-m.x,q[1]-m.y);return d>4.5&&d<46&&!(G.homes||[]).some(h=>h.land===l.n&&Math.abs(h.x-q[0])<5&&Math.abs(h.y-1-q[1])<4)};const T=tall(l).filter(far);if(T.length&&rnd()<.75){let q=T.reduce((a,t)=>a+t[2],0)*rnd();for(const t of T)if((q-=t[2])<0)return t}for(let k=0;k<30;k++){const a=rnd()*TAU,d=6+rnd()*22,x=m.x+Math.cos(a)*d,y=m.y+Math.sin(a)*d*.7;if(l.in(x,y)&&far([x,y])&&l.I(x,y)!==l.homeI)return[x,y,0,'ground']}return null}
function strike(x,y,o={}){const l=G.land,s=of(l);if(!l.in(x,y))return;const i=l.I(x,y),near=G.me?Math.hypot(x-G.me.x,y-G.me.y):99;mark(s,'lightning',x,y,3.2,1);if(!l.water[i]&&!l.floor[i])l.soil[i]=Math.min(1,l.soil[i]+.12);
 if(l.live[i]&&i!==l.homeI&&l.root[i]<200&&!o.soft)l.age[i]=Math.min(l.age[i],2);let fire=false;if(!o.soft&&s._sn[i]<.05&&rnd()<(l.wet[i]<.35?.6:.22))fire=ignite(l,s,x,y,o.what);s._tr[i]=0;s._sn[i]*=.2;l.dirty=true;emit('strike',{l,x,y,near,what:o.what||'ground',fire});return true}
// small fires: seven tiles at the very most, and rain, snow or a watering can end them
const fires=[];
function ignite(l,s,x,y,what){const i=l.I(x,y);if(i===l.homeI||fires.length>=7||l.water[i]||l.plots.has(i)||fires.some(f=>f.i===i))return false;fires.push({l,i,x:(x|0)+.5,y:(y|0)+.9,t:0,k:1,life:9+rnd()*13,what:what||'',n:fires.length});emit('fire',{l,x,y,on:1});return true}
function burn(l,s,w,dt){for(const f of fires){f.t+=dt;const wet=w.rain>.12?w.rain*dt*.16:0,d=s._sn[f.i]>.1||l.wet[f.i]>.55&&f.t>1.5;f.k=clamp(f.k-(f.t>f.life?dt*.3:0)-wet-(d?dt*.6:0));if(f.k>.5&&f.t>3&&f.n<6&&!f.s&&rnd()<dt*.12){f.s=1;const j=f.i+[1,-1,l.W,-l.W][R.int(4)];if(l.live[j]&&j!==l.homeI&&l.wet[j]<.4&&!l.root[j]&&!s._sn[j]){if(ignite(l,s,j%l.W+.5,(j/l.W|0)+.5))fires[fires.length-1].n=f.n+2}}
  if(f.k<=0){f.dead=1;if(l.live[f.i]&&f.i!==l.homeI&&f.t>4){if(rnd()<.4&&l.root[f.i]<100)l.live[f.i]=0;else l.age[f.i]=1}if(!l.floor[f.i])l.soil[f.i]=Math.min(1,l.soil[f.i]+.1);mark(s,'fire',f.x,f.y,2,.7);l.dirty=true;emit('fire',{l,x:f.x,y:f.y,on:0})}}for(let k=fires.length;k--;)if(fires[k].dead||fires[k].l!==l)fires.splice(k,1)}
// ---- gusts travel over the land with the wind, so a field bends in waves
const gustAt=(x,y)=>{const w=cur,t=G.time||0,c=Math.cos(w.ang||0),n=Math.sin(w.ang||0),v=vnoise((x*c+y*n)/8-t*(.35+w.str*.9),(y*c-x*n)/15+t*.05+3);return clamp(w.str*(.35+1.15*v*v*1.6),0,1.3)};
// ---- everybody else. How badly one wants to be indoors
const hide=l=>{const w=at(l);return Math.max(w.storm,w.hail,clamp(w.dust*1.15),w.snow*w.str*1.9,w.rain>.45?w.rain*.95:0)};
const last=new WeakMap();
function trod(o,x,y,r,k,kind,gap){const q=last.get(o);if(!q){last.set(o,[x,y,0]);return}const dx=x-q[0],dy=y-q[1],d=dx*dx+dy*dy;if(d>9){q[0]=x;q[1]=y;return}if(d>gap*gap){q[2]^=1;const a=Math.atan2(dy,dx),e=(q[2]?.09:-.09)*(kind===2?2:1);press(x-Math.sin(a)*e,y+Math.cos(a)*e*.7,r,k,G.land,a,kind);q[0]=x;q[1]=y}}
// whoever is in the air, or up on a boulder, leaves nothing behind; coming down leaves both feet, side by side
let flew=0;function mine(m){if(Jump.up){last.delete(m);flew=1;return}if(flew){flew=0;const a=m.aim||0;for(const e of[-.13,.13])press(m.x-Math.sin(a)*e,m.y+Math.cos(a)*e*.7,.37,.7,G.land,a,0);last.set(m,[m.x,m.y,0]);return}trod(m,m.x,m.y,.35,.55,0,.42)}
function tracks(l,s){if(G.deep||s.cover<.004&&s.hoar<.3&&(s.damp||0)<.3)return;const m=G.me;if(m&&L()===l)mine(m);if(typeof Family!=='undefined'&&Family.where===l)for(const a of Family.near)if(!a.in&&a.mv)trod(a,a.x,a.y,.33,.45,0,.42);for(const b of l.beasts)if(b.mv&&!/bee|bird|owl/.test(b.kind))trod(b,b.x,b.y,.28,.3,1,.34);if(typeof Foes!=='undefined')for(const f of Foes.list)if(!f.dead)trod(f,f.x,f.y,.45,.7,2,.3);if(typeof Wild!=='undefined')for(const a of Wild.list||[])if(a.st!=='dead')trod(a,a.x,a.y,.3,.35,1,.36)}
// children run about in snow and in puddles
function play(l,s,dt){if(typeof Family==='undefined'||Family.where!==l||hide(l)>.5)return;for(const a of Family.near){if(!a.p||a.in||a.hold>0||a.pose)continue;const g=Family.age_(a);if(g<4||g>13)continue;if(s.cover>.07&&Family.sl!=='night'){if(a.wait>1.4)a.wait=.3+rnd()*.8}}}
// ---- every frame
const cur=mk();let evT=0,skT=9,gw=0,cT=0;
function tick(l0,dt){const l=G.land;if(!l||!G.me)return;const s=of(l),T=now();if(T-s.T>1.6||s._st===undefined){run(l,s,T>s.T?T:s.T);s._sT=s.T}
 else if(T>s.T){const h=T-s.T;s.T=T;if(s.nx<T+AHEAD)plan(l,s,T+AHEAD);calc(l,s,T,cur);sums(l,s,cur,h)}
 if(!cur.rise)calc(l,s,s.T,cur);
 // the ground, all of it about every second and a half
 const N=l.N,a=s._c||0;if(!a){s._h=Math.max(0,s.T-s._st);s._st=s.T;const w=s._w||(s._w=mk());const ww=w.wind;Object.assign(w,cur);w.wind=ww;ww[0]=cur.wind[0];ww[1]=cur.wind[1]}const b=Math.min(N,a+Math.ceil(N*Math.min(dt,.05)/1.5)+1);if(s._h>0)strip(l,s,s._w,s._h,a,b);if(b>=N){s._c=0;cover(l,s);if(s.T-(s._ht||0)>3)heat(l,s,1)}else s._c=b;if(s._more&&!s._more(700))s._more=null;
 l.rain=cur.rain>.06;cur.cap=s.cap;cur.cover=s.cover;cur.hoar=s.hoar;cur.damp=s.damp||0;cur.T=s.T;cur.gust=gustAt(G.me.x,G.me.y);
 if((evT-=dt)<0){evT=.4;note(l,s,cur);if(s._f){emit('first',{l,k:s._f,w:cur});s._f=0}if(cur.hail>.3&&rnd()<.3){const i=l.I(G.me.x+(rnd()-.5)*24,G.me.y+(rnd()-.5)*16);if(l.live[i]&&i!==l.homeI){if(l.age[i]<12&&!l.root[i])l.age[i]=Math.max(0,l.age[i]-3);if(rnd()<.2)mark(s,'hail',i%l.W+.5,(i/l.W|0)+.5,3,.6)}}if(cur.rain>.6&&rnd()<.02){const i=l.I(G.me.x+(rnd()-.5)*40,G.me.y+(rnd()-.5)*30);if(s._pd[i]>.5)mark(s,'flood',i%l.W+.5,(i/l.W|0)+.5,3,.6)}}
 gw-=dt;if(cur.gust>.62&&gw<0&&!G.deep){gw=5+rnd()*5;emit('gust',{l,k:cur.gust,ang:cur.ang,w:cur})}
 if(cur.storm>.3){skT-=dt*(.4+cur.storm);if(skT<0){skT=4+rnd()*9;if(rnd()<.34&&!G.deep){const q=aim(l);if(q)strike(q[0],q[1],{what:q[3]})}else emit('flash',{l,x:G.me.x+(rnd()-.5)*60,y:G.me.y-12-rnd()*20,near:18+rnd()*40})}}
 if(fires.length)burn(l,s,cur,dt);if((cT-=dt)<0){cT=.1;tracks(l,s);if(rnd()<.3)play(l,s,.3)}}
function at(l0){const l=real(l0);if(!l)return cur;const s=of(l);if(l===G.land){if(!cur.rise||cur._l!==l||Math.abs((cur.T||0)-s.T)>.05){calc(l,s,s.T,cur);cur._l=l;cur.T=s.T;cur.cap=s.cap;cur.cover=s.cover;cur.hoar=s.hoar;cur.damp=s.damp||0;cur.gust=G.me?gustAt(G.me.x,G.me.y):0}return cur}const o=mk();calc(l,s,Math.max(s.T,now()),o);o.gust=o.str;o.cover=s.cover;o.cap=s.cap;return o}
// the weather h hours from now
const ahead=(l0,h=12)=>{const l=real(l0),s=of(l);plan(l,s,s.T+h+24);return calc(l,s,s.T+h,mk())};
// ---- plants through the year. o: a small shift so kinds do not all turn on one day
const shift=q=>(hash2((q&&q.id||0)*5+3,61)-.5)*.42;
const ever=q=>q&&(q.look&&/pine|fir|cactus|moss|succulent/.test(q.look.form||'')||hash2(q.id||0,67)<.16||(q.genes||[]).some(g=>g.g==='woolly'||g.g==='waxy'));
// 0 green to 1 turned; 0 full to 1 bare; buds and young leaves; whether this is its time to flower
const leaf=(l,q)=>{const y=at(l).ys,o=shift(q),e=ever(q),t=e?.18*sm((y-2.4)/.6)*(y<3.7?1:sm((4-y)/.3)):y>3.96?0:sm((y-2.02-o)/.5),f=e?0:sm((y-2.42-o)/.46)*(y>3.72?1-sm((y-3.72)/.26):1);return{turn:t,bare:clamp(f),bud:y>3.68?sm((y-3.68)/.2)*(1-sm((y-3.9)/.1)*.6):y<.35?1-y/.35:0,bloom:bloom(q,y),gold:sm((y-1.5)/.5)*(y<3?1:sm((3.6-y)/.6))}};
const bloom=(q,y)=>{const v=loves(q),c=v===3?3.4:v===2?2.35:v===1?1.5:.75+shift(q),d=Math.abs(((y-c)%4+6)%4-2);return clamp(1.35-d/(v===3?.75:.9))};
// how fast things spread now, 1 is an ordinary day
const vigor=l0=>{const l=real(l0),s=of(l),y=ysOf(s.T);let v=y<1?lerp(.84,.93,y):y<2?lerp(.93,.84,y-1):y<3?lerp(.84,.3,sm(y-2)):y<3.6?.16:lerp(.16,.84,sm((y-3.6)/.4));v+=.55*s.burst*(y<1||y>3.6?1:.2);if(s.dry>100&&y>.8&&y<2.3)v*=.78;if((s.damp||0)>.4&&y<2.5)v*=1.05;if(l.pop<220)v=Math.max(v,.62);return v};
const fruit=(l0,q)=>{const l=real(l0),y=at(l).ys,v=q&&loves(q);if(v===3)return y>2.9&&y<3.95?1.35:.9;return y<2?1:y<3?1+.55*Math.sin((y-2)*Math.PI):y<3.7?.5:lerp(.5,1,(y-3.7)/.3)};
// what the weather has done to this spot lately: {k,v}. For seeds, that counts as a hard place
const NOH={k:'',v:0};
const hard=(l0,i)=>{const l=real(l0),s=of(l),x=i%l.W+.5,y=(i/l.W|0)+.5;let b=NOH;for(const h of s.hard){const v=h.v*clamp(1.25-Math.hypot(h.x-x,h.y-y)/h.r)*(1-(G.day-h.d)*.25);if(v>b.v+.02)b={k:h.k,v}}if(b.v<.5){if(s._sn[i]>.25)return{k:'snow',v:.45};if((s.lo0===undefined?9:s.lo0)<-4&&s._sn[i]<.08)return{k:'frost',v:.45};if(s._pd[i]>.55)return{k:'flood',v:.4};if(s.dry>110&&l.wet[i]<.1&&ysOf(s.T)<2.6)return{k:'drought',v:.35}}return b};
// ---- moving about
const pace=()=>{const m=G.me,l=L();if(!m||!G.land||l!==G.land)return 1;const s=of(l),i=I(l,m.x,m.y);if(i<0)return 1;const d=depthI(s,i);return(1-.27*clamp((d-.14)/.75))*(s._pd[i]>.4&&s._ic[i]<.3?.93:1)*(l.live[i]&&d<.05||cur.str<.75?1:1-.08*clamp((cur.str-.75)*3))};
// clock hour to the hour the old sky table knows, so summer evenings are long and winter mornings dark
const clock=h=>{if(!G.land)return h;const s=G.land.ex&&G.land.ex.season,[r,e]=sky2(s&&s.T!==undefined?ysOf(s.T):.2);h=(h+24)%24;if(h>=r&&h<=e)return 6+(h-r)/(e-r)*13.8;const nl=24-(e-r),q=(h>e?h-e:h+24-e)/nl;return(19.8+q*10.2)%24};
const NAMES=['spring','summer','autumn','winter'],name=l=>{const y=at(l).ys,f=y%1;return(f<.3?'Early ':f>.7?'Late ':'Mid')+(f<.3||f>.7?'':'')+NAMES[y|0]};
// what somebody with a bad knee would tell you about tomorrow
const word=l0=>{const l=real(l0),w=at(l);if(w.storm>.3)return'Stay off the high ground.';if(w.coming<13){const f=of(l).f.find(f=>WET[f.k]&&f.t>of(l).T),c=f&&ahead(l,w.coming+1.5);if(c&&c.snow>c.rain)return c.str>.7?'Snow, and wind behind it. Bring the wood in.':'It will snow. My teeth hurt.';if(f&&f.k==='storm')return'There is thunder in this air.';return w.cloud>.5?'Rain before long. Smell it.':'Rain on the way. The birds are low.'}const t=ahead(l,24-(of(l).T%24)+5);if(t.temp<-3)return'Hard frost tonight. Cover what you like.';if(t.temp<.5)return'It will freeze tonight.';if(t.fog>.5)return'Fog in the morning. It always lifts.';const s=of(l);if(s.dry>90)return'Ground like a plate. We could use rain.';return''};
const coat=l0=>{const t=at(l0).temp;return t<2?2:t<10?1:0};
// a new layer on old habits. World and Seeds keep their own rules; the season only leans on them
{const P=Land.prototype,flow=P.flow,step=P.step;P.flow=function(){const s=this.ex&&this.ex.season,k=s&&s._sn?this.wet.slice():null;flow.call(this);if(s&&s._sn){s._seep=this.wet.slice();for(let i=0;i<this.N;i++)if(k[i]>this.wet[i]&&!this.water[i])this.wet[i]=Math.min(1,k[i])}};
 P.step=function(b=1){if(Game.demo||!G.lands||!G.lands.includes(this)||!(this.ex&&this.ex.season))return step.call(this,b);return step.call(this,b*vigor(this))};
 if(typeof Seeds!=='undefined'){const r=Seeds.rate;Seeds.rate=function(l,i,s){return r.call(this,l,i,s)*(l.ex&&l.ex.season?Season.fruitNow(l,s):1)}}
 if(typeof Wild!=='undefined'){const p=Wild.pace;Wild.pace=function(){return p.call(this)*pace()}}
 if(typeof Family!=='undefined'){const sl=Family.slot,go=Family.goal;let wasIn=0;Family.slot=function(h){const q=sl.call(this,h);if(q==='night'||!G.land||!G.land.ex||!G.land.ex.season)return q;const k=hide(G.land);wasIn=k>(wasIn?.32:.55)?1:0;return wasIn?'storm':q};
  Family.goal=function(p,l,s,n){if(s!=='storm')return go.call(this,p,l,s,n);const h=typeof P_HOME==='function'?P_HOME(p):null;if(h)return{x:h.x+.5,y:h.y+1.5,in:1};return go.call(this,p,l,'fire',n)}}}
const fc=new Map();let fk='';
const fruitNow=(l,s)=>{const k=l.n+'.'+(G.day)+'.'+(G.hour|0);if(k!==fk){fk=k;fc.clear()}let v=fc.get(s.id);if(v===undefined)fc.set(s.id,v=fruit(l,s));return v};
return{at,ahead,depth,wetAt,puddleAt,iceAt,press,clear,strike,on,off,holds,pace,clock,name,word,coat,hide,gustAt,leaf,bloom,loves,hardy,hard,vigor,fruit,fruitNow,dawn,dawnG,tick,prints,fires,
 // for the painter: whole-land tables, one number per tile, never replaced while the land is loaded. snow 0..1.2, the others 0..1
 maps:l=>{const s=of(l);return{snow:s._sn,track:s._tr,puddle:s._pd,ice:s._ic,crown:s._crown,heat:s._heat,wet:real(l).wet}},
 men:l=>of(l).men,sway:()=>clamp(.12+cur.gust*.75,.1,1),state:of,now,
 init(){fires.length=0;cur.rise=0;for(const l of G.lands)if(l===G.land||l.ex&&l.ex.season){of(l);l.flow()}}}})();
