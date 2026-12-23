// ---------- 9. PUTTING ONE TOGETHER, in the same order for everybody
const KIND={staff:'pole',cane:'pole',stick:'pole',crutch:'pole',hoe:'tool',spade:'tool',pick:'tool',axe:'tool',rake:'tool',fork:'tool',broom:'tool',rod:'tool',lantern:'hang',bucket:'hang',basket:'hang',bag:'hang',can:'hang',pot:'small',book:'small',cup:'small',bow:'slung',guitar:'slung',quiver:'back',pack:'back'};
const HOLD={pole:'grip',tool:'grip',hang:'fist',small:'flat',slung:'grip'};
// lean: -1 closer to A (plain, natural) .. 0 .. +1 closer to D (longer limbs, bigger coats and hats). Faces never change.
const LONG={coat:1,cardigan:1,wrapj:1,cape:1,skirt:1};
function leaned(L,a){const b={...BODY,...L.body},H=b.leg+b.tor,q={...L};const fit=l=>Math.min(l,1+(b.leg-1.2)/b.tor);if(a){const m=k=>1+k*a;b.leg*=m(.12);b.up*=m(.1);b.fo*=m(.1);b.neck*=m(.12);b.tor*=m(.02);b.lw*=m(-.05);b.aw*=m(-.04);b.flare=(b.flare||2.4)*m(.3);if(b.belly){b.wa*=m(.1);b.hi*=m(.08);b.belly*=m(.12)}if(b.sh>7.6)b.sh*=m(.09);
  const r=(b.leg+b.tor)/H;q.sleeve={...L.sleeve};if(L.sleeve.roll==null)q.sleeve.w=Math.max(-.3,(L.sleeve.w||0)+.55*a);if(L.pose){const P={...L.pose};for(const h of['hL','hR'])if(P[h])P[h]=[P[h][0]*m(.05),P[h][1]*r];P.tS=(P.tS||0)*m(.6);P.tH=(P.tH||0)*m(.6);P.hip=(P.hip||0)*m(.6);q.pose=P}
  if(L.play)q.play=L.play.map(([x,y])=>[x,GY-(GY-y)*r]);q.hatK=m(.32);q.brimK=m(.16)}
 // short: legs above all, then trunk, arms and neck, so the head is a larger part of the whole. Children are nearly as before
 const S=api.short;if(S){const H1=b.leg+b.tor,ad=clamp((b.leg-12.5)/7),z=k=>1-k*S*(.35+.65*ad);b.leg*=z(.22);b.tor*=z(.08);b.up*=z(.13);b.fo*=z(.13);b.neck*=z(.25);b.lw*=1+.06*S*ad;const r=(b.leg+b.tor)/H1;if(q.pose){const P={...q.pose};for(const h of['hL','hR'])if(P[h])P[h]=[P[h][0],P[h][1]*r];q.pose=P}if(q.play)q.play=q.play.map(([x,y])=>[x,GY-(GY-y)*r])}
 q.wear=(L.wear||[]).map(([k,c,o])=>{o=o?{...o}:{};if(LONG[k]&&o.len){if(a&&(o.len>1.2||a>0))o.len=1+(o.len-1)*(1+.32*a);o.len=fit(o.len)}if(a&&(k==='coat'||k==='cardigan'))o.wide=(o.wide||1.1)+.07*a;return[k,c,o]});q.body=b;return q}
const DIG={spade:[ // G top hand, T tip, dy knees bent, lean; from the ground point
  {G:[6,-29],T:[12,-5],lean:.5},{G:[8.5,-23],T:[12.5,2],lean:2.4,dy:1.4},{G:[4,-20],T:[12,2.4],lean:1.4,dy:2.6},{G:[4,-22],T:[17,-11],lean:.2,dy:.6,soil:1}],
 swing:[{G:[3,-36],T:[-8,-51],lean:-.8},{G:[10,-30],T:[19,-25],lean:1.4},{G:[8,-19],T:[16,-1],lean:3,dy:2.4},{G:[4.5,-19],T:[12.5,-1],lean:1.4,dy:1.6}],
 spadeF:[{G:[-3,-28],T:[1,-6]},{G:[-2,-23],T:[1,1],dy:1.2},{G:[-2,-20],T:[1,1.4],dy:2.4},{G:[-5,-22],T:[5,-9],soil:1}],
 swingF:[{G:[-2,-37],T:[-6,-52]},{G:[-2,-28],T:[9,-33]},{G:[-3,-20],T:[1,1],dy:2.4},{G:[-3,-20],T:[0,-1],dy:1.6}]};
function build(L0,dir='front',fr=null,act,o={}){const big=act==='portrait',L=leaned(L0,o.lean===undefined?api.lean:o.lean);act=act||(fr==null?'idle':'walk');if(big)dir='front';
 const side=dir==='side',back=dir==='back',front=dir==='front',chair=L.chair&&!big&&act!=='sleep',ph=!chair&&(act==='walk'||act==='carry'||act==='lift')?fr:null,moving=ph!=null,F=(fr||0)%4|0,b=L.body,ka=(b.up+b.fo)/13,kh=(b.leg+b.tor)/34,asleep=act==='sleep',gone=L.missing||{};
 const still=front&&!moving&&(act==='idle'||act==='talk'||act==='blink'),p=still?{...L.pose}:{},lay={first:[],body:[],L:[],R:[],top:[]},hn={L:'rest',R:'rest'},shut=asleep||act==='blink'||o.shut;if(o.free&&still){if(L.hand){delete p.hL;delete p.aL}if(L.off||L.hand==='guitar'){delete p.hR;delete p.aR}}let mouth=act==='talk'&&(F===1||F===2)||o.mouth;
 // 'main' is the person's right hand: left in the picture from the front, right from behind, near when seen from the side
 const M=back?'R':'L',O=back?'L':'R',sdOf=a=>a==='L'?-1:1;let main=L.hand,off=gone.arm?null:L.off;const slung=[];const drop=asleep||big||['dig','water','carry','sit','lift','swing','shake'].includes(act)||o.free;
 for(const i of L.back||[])slung.push(i);let toolIn=null;for(const i of[main,off])if(KIND[i]==='tool')toolIn=toolIn||i;
 if(!still||big){if(KIND[main]==='slung'){slung.push(main);main=null}if(KIND[off]==='slung'){slung.push(off);off=null}}
 if(drop){main=off=null}
 if(side&&off&&KIND[off]==='hang'&&KIND[main]!=='hang')[main,off]=[off,main];
 const jobs=[];
 if(o.free)hn.L=hn.R='rest';const hold=(it,a)=>{const k=KIND[it],sd=sdOf(a),A='a'+a,H='h'+a,far=side&&a==='R';hn[a]=L['h'+(a===M?'L':'R')+'x']||HOLD[k];
  if(still&&!big&&(p[H]||p[A])){const lyr=k==='hang'||k==='small'?a:'first';if(it==='guitar'){jobs.push(['body',s=>PROP.guitar(f,...(L.play||[[44,51],[58.6,42]]))]);return}
   jobs.push([lyr,s=>{const h=s['arm'+a].H;if(it==='pick'){if(sd>0)PROP.pickup(f,h);else PROP.tool(f,it,[h[0]+2.4,h[1]+7],[h[0]-4.6,h[1]-15],1)}else if(it==='bow')PROP.bow(f,h,sd);else if(it==='hoe'||k!=='tool')PROP[it](f,it==='pot'?[h[0]-1,h[1]-.6]:h);else if(it==='spade'||it==='fork')PROP.tool(f,it,[h[0]+.4,h[1]-6*kh],[h[0]-.6,GY+(it==='fork'?0:.6)]);else if(it==='axe')PROP.tool(f,it,[h[0]+.6,h[1]-2],[h[0]-.6,GY-3],-sd);else PROP.tool(f,it,[h[0]-.4,GY],[h[0]+(it==='rod'?2:.6),GY-(it==='rod'?54:46)*Math.min(1,kh+.06)],-sd)}]);return}
  if(k==='pole'){p[A]=side?[9.4,6.4]:[sd*4.8,7.6];jobs.push([side?a:'first',s=>{const h=s['arm'+a].H;PROP[it](f,h)}])}
  else if(k==='hang'){const sw=moving?-Math.cos(ph*Math.PI/2)*1.6:0;p[A]=side?[2+sw,12.3]:[sd*2.6,12.1];jobs.push([a,s=>PROP[it](f,s['arm'+a].H)])}
  else if(k==='small'){p[A]=side?[6.4,8.6]:[sd*3.4,8.6];jobs.push([back?'first':a,s=>{const h=s['arm'+a].H;PROP[it](f,h)}])}
  else if(k==='tool'){if(side){p[A]=[4.8,7];jobs.push([far?'first':'L',s=>{const q=s['arm'+a];PROP.tool(f,it,add(q.H,3.4*ka,4.4*ka),add(q.S,-11*ka,-12.4*ka),it==='pick'?1:-1)}])}
   else if(back){p[A]=[sd*.6,5.4];hn[a]='none';jobs.push(['L',s=>{const q=s['arm'+a];PROP.tool(f,it,add(q.S,-sd*.6,2),add(q.S,sd*5.4*ka,-13*ka),-sd)}])}
   else{p[A]=[-sd*1,7.2];const ln=s=>{const q=s['arm'+a];return[add(q.H,-sd*1.6,4.6*ka),add(q.S,sd*4.8*ka,-13*ka)]};jobs.push(['first',s=>PROP.tool(f,it,...ln(s),-sd)],[a,s=>{const q=s['arm'+a],[A1,B1]=ln(s),k=clamp((A1[1]-q.S[1])/(A1[1]-B1[1]));f.paint(f.line([A1,mid(A1,B1,k)],1.7),'#a4672e',{t:3.2,c:.5})}])}}};
 if(main)hold(main,M);if(off)hold(off,O);
 if(still&&!big){if(L.hL&&!(o.free&&L.hand))hn.L=L.hL;if(L.hR&&!off&&!(o.free&&L.off))hn.R=L.hR}
 // things on the back
 if(!asleep&&act!=='sit')for(const it of slung){if(it==='quiver')jobs.push([back?'top':'first',s=>PROP.quiver(f,s,side?-1.05:back?-1:1)]);else if(it==='pack'||it==='ruck')jobs.push([back?'top':'body',s=>PROP[it](f,s)]);else if(it==='bow')jobs.push([back?'top':'first',s=>PROP.bowback(f,s)]);
  else if(it==='guitar')jobs.push([back?'top':side?'top':'first',s=>{const[x,y]=s.T(side?-1.2:0,.5);PROP.guitar(f,[x+(front?1:-1),y+4],[x+(side?-3:front?-6.4:5),y-(front?11:8)])}],[front?'body':'none',s=>W_.strap(f,s,'#6a4a30')])}
 // ---- actions
 if(act==='talk'&&!off&&!gone.arm&&F>1){const a=side?'L':O;if(!(side&&main)){p['a'+a]=side?[7.4,F===2?6:7.2]:[sdOf(a)*(back?1:5.6),F===2?6:7.2];delete p['h'+a];hn[a]=back?'none':'open'}}
 if(act==='dig'){const it=o.tool||toolIn||'spade',sp=it==='spade'||it==='fork',q=DIG[(sp?'spade':'swing')+(side?'':'F')][F],z=([x,y])=>[x*kh*(back?-1:1),y*kh+(y>0?0:0)];p.dy=(q.dy||0);p.lean=q.lean||0;const G=z(q.G),T=z(q.T),U=T[0]-G[0],R=T[1]-G[1],h1=[G[0]+U*.06,G[1]+R*.06],h2=[G[0]+U*(sp?.5:.3),G[1]+R*(sp?.5:.3)];
  if(side){p.hR=sp?h1:h2;p.hL=sp?h2:h1;p.fL=[-3.6,0];p.fR=sp&&F===2?[6.4,-2.6]:[5.4,0]}else{p.hL=back?h2:h1;p.hR=back?h1:h2;p.fL=[-4.6,0];p.fR=[4.8,-.4]}hn.L=hn.R=back?'none':'grip';
  jobs.push([back?'first':'body',s=>{const A=[GX+G[0]-U*.06,GY+G[1]-R*.06],B=[GX+T[0],GY+T[1]];PROP.tool(f,it,A,B,side?(it==='pick'?1:F===0?-1:1)*1:1);if(q.soil){f.paint(f.soft([[B[0]-4,B[1]-1.6],[B[0]-1,B[1]-4],[B[0]+2,B[1]-1.6],[B[0]-.6,B[1]+.6]]),'#7a4a30',{t:3,n:.8})}
   if(B[1]>GY-1){const w=f.w;for(let y=GY+1;y<f.h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(Math.abs(x-B[0])<7)f.m[i]=null}f.paint(f.soft([[B[0]-4,GY+.6],[B[0]-1,GY-1.6],[B[0]+3,GY-1.4],[B[0]+4.4,GY+.8]]),'#7a4a30',{t:2.8,n:.8})}}])}
 if(act==='water'){const tl=[.05,.4,.55,.55][F];p['a'+M]=side?[7.4,7.4]:[sdOf(M)*5.4,8];hn[M]='fist';p.lean=side?.8:0;jobs.push([back?'first':M,s=>PROP.can(f,s['arm'+M].H,{tilt:tl,dir:side?1:sdOf(M),drops:F>1?F-1:0})])}
 if(act==='lift'){if(side){p.aL=[3.6,-11.6];p.aR=[5.4,-11.2]}else{p.aL=[1.2,-12.2];p.aR=[-1.2,-12.2]}hn.L=hn.R='open'}
 if(act==='swing'){const q=(side?[[-5,-8],[9.6,-4.4],[8.4,6]]:[[5,-9.4],[3,4],[-3,8.6]])[F%3];p['a'+M]=side?q:[q[0]*sdOf(M),q[1]];hn[M]='fist';p.lean=side?[-.6,.8,1.4][F%3]:0;if(side){p.fL=[-3.6,0];p.fR=[4.8,0]}}
 // loosen seeds, standing well beside the plant, one arm. 0,1 low: a thin stick brushes the tops. 2,3 as high as you: an outer branch, a flick of the wrist. 4,5 tall: tug a bough end down once
 if(act==='shake'){const n=fr|0,k=n>>1,q=n&1,a=side?1:sdOf(M),z=([x,y])=>[x*kh*a,y*kh],hd=side?[[[12.5,-27],[13,-25]],[[14,-31],[13,-29]],[[10.5,-42],[11.5,-38]]][k][q]:[[[11,-25],[11.5,-23]],[[13,-30],[12,-28.5]],[[9,-43],[10,-39]]][k][q];p.lean=side?(k?.3:.9):0;p['h'+M]=z(hd);hn[M]=k?'grip':'fist';if(side){p.fL=[-3,0];p.fR=[3.6,0]}
  if(!k)jobs.push([back?'first':M,s=>{const h=s['arm'+M].H,e=side?[h[0]+(q?9.5:11),h[1]+(q?8:-5)]:[h[0]+a*(q?8:9),h[1]+(q?8:-5)];f.paint(f.line([[h[0]-a*2,h[1]+(q?-1.7:1)],h,e],1.3),'#a4672e',{t:3.2,c:.5})}])}
 if(act==='carry'){const ld=o.load||L.load||'crate',y=-(b.leg+b.tor)+13.2*ka;if(side){p.aL=[7,10.4];p.aR=[8.4,10.4];hn.L='flat';jobs.push(['body',s=>ld!=='none'&&PROP.load(f,s.armL.S[0]+8.6,s.armL.S[1]+11.4*ka,ld)])}else{p.hL=[-4.6,y];p.hR=[4.8,y];hn.L=hn.R=back?'none':'flat';jobs.push([back?'first':'body',s=>ld!=='none'&&PROP.load(f,s.top[0],GY+y+1,ld)])}}
 if(act==='sit'){p.seat=o.seat===undefined?Math.min(8,b.leg*.42):o.seat;const k=L.sitHold;if(side){p.aL=[5.2,9.6];p.aR=[6.4,9.4]}else if(back){p.aL=[-.6,9];p.aR=[.6,9];hn.L=hn.R='none'}else{p.hL=[-4.2,-p.seat-2.4];p.hR=[4.4,-p.seat-2.2]}if(k&&KIND[k]==='small'&&!back){jobs.push([side?'L':'L',s=>PROP[k](f,s.armL.H)]);if(!side)p.hL=[-2.6,-p.seat-6]}}
 if(asleep){p.hL=[-3,-b.leg-1.6];p.hR=[1.6,-b.leg-3.4];p.fL=[-2.6,0];p.fR=[2.8,0]}
 if(big){delete p.hL;delete p.hR;p.tS=(L.pose&&L.pose.tS||0)*.6}
 if(gone.leg&&!side&&!p.fL){}
 if(chair){const st=p.seat=9;p.fy=1.4;p.dy=p.lean=p.hip=p.chest=p.sway=0;p.tS=p.tH=0;delete p.fL;delete p.fR;const go=act==='walk'&&fr!=null,w=b.hi+3.4,c=go?Math.cos(fr*Math.PI/2):0;if(side){if(act==='idle'||act==='blink'||go||act==='sit'){p.aL=p.aR=null;p.hL=[-2.6+c*4,-14.4+Math.abs(c)*1.2];p.hR=[-1.4+c*4,-14.4]}}else if(act==='carry'){p.hL=[-4.2,-st-6];p.hR=[4.2,-st-6]}else if(go){p.hL=[-w,-13-c*1.6];p.hR=[w,-13-c*1.6]}else if(['idle','blink','sit','talk'].includes(act)){const T=act==='talk'&&F>1;if(!(T&&p.aL)&&!main){p.hL=[-3.8,-st-3];delete p.aL}if(!(T&&p.aR)&&!off){p.hR=[4,-st-2.8];delete p.aR}if(back)hn.L=hn.R='none'}
  if(act==='carry')for(const j of jobs)if(!side)j[1]=s=>(o.load||L.load||'crate')!=='none'&&PROP.load(f,s.hip[0],GY-st-5,o.load||L.load||'crate')}
 const s=skel(L,dir,ph,p);s.skin=L.skin;s.L=L;s.play=0;
 const xf=big?{k:2.7,ox:s.head[0]+.2-32/2.7,oy:s.head[1]-42/2.7}:null,f=big?new Fig(64,64,xf):new Fig(112,84);if(big)f.cx=32;else f.cx=GX;f.shoe=L.shoe;if(chair)chairBack(f,s,L.chair,(fr||0)*.5);
 for(const[l,fn]of jobs)if(lay[l])lay[l].push(fn);const run=l=>{for(const fn of lay[l])fn(s)};
 const sk=L.skin,mA=s['arm'+M],oA=s['arm'+O];
 if(asleep&&!o.bare){const[x,y]=s.head;f.paint(f.soft([[x-9.6,y-8],[x-8,y-10],[x,y-10.6],[x+8,y-10],[x+9.6,y-8],[x+9.6,y],[x+8,y+2],[x-8,y+2],[x-9.6,y]]),'#d8ccb4',{t:3.2,round:1,c:.3})}
 run('first');
 const late=(L.wear||[]).filter(w=>LATE[w[0]]),wear=(L.wear||[]).filter(w=>!LATE[w[0]]&&!(asleep&&!o.bare&&((w[2]&&w[2].len||0)>1.3||w[0]==='apron'||w[0]==='tied')&&w[0]!=='coat')).map(w=>asleep&&!o.bare&&w[0]==='coat'?[w[0],w[1],{...w[2],len:1.1}]:w),put=w=>W_[w[0]](f,s,w[1],w[2]||{});
 if(L.hair[2]&&L.hair[2].behind)0;
 const behind=back&&(act==='carry'||act==='sit'||act==='dig');
 if(side){run('R');if(!gone.arm)arm(f,s,s.armR,L.sleeve,sk,{t:2,hand:hn.R})}
 if(behind){arm(f,s,s.armL,L.sleeve,sk,{t:3,hand:'none'});if(!gone.arm||M==='R')arm(f,s,s.armR,L.sleeve,sk,{t:2.7,hand:'none'})}
 if(asleep&&!o.bare){neck(f,s,L);wear.forEach(put)}else if(!big){const lg=(g,t,d,off)=>{if(off&&gone.leg&&L.shoe){boot(f,g,L.boots,d,{t:t-.2});const k=mid(g.kn,g.an,L.shorts?-.1:.3);f.paint(f.line([g.kn,[g.an[0],g.an[1]+.4]],2.4,1.8),'#8f98aa',{t:t+.4,c:.7});f.paint(f.line([g.h,g.kn,k],b.lw,b.lw*.86,b.lw*.8),L.legs||'#5a5068',{t});return}if(off&&gone.leg){const k=mid(g.kn,g.an,.2);f.paint(f.line([k,[g.ft[0],g.ft[1]-1]],1.8),gone.leg===1?'#a4672e':gone.leg,{t:3.2,c:.5});f.paint(f.line([[g.ft[0]-1,g.ft[1]-.4],[g.ft[0]+1.4*(d||1),g.ft[1]-.4]],1.8),'#40343c',{t:2.6});f.paint(f.line([g.h,g.kn,k],b.lw,b.lw*.86,b.lw*.8),L.legs||L.shorts||'#5a5068',{t});return}
  if(L.shorts){f.paint(f.line([g.h,g.kn,g.an],b.lw*.92,b.lw*.78,b.lw*.68),L.shorts,{t,c:.7});boot(f,g,L.boots,d,{t:t-.2,bare:L.bare,wide:L.wideft,k:b.leg<16?.86:1});f.paint(f.line([add(g.an,0,-1.6),g.an],b.lw*.78),L.socks||'#e6d6ac',{t,cast:0});if(L.legs)f.paint(f.line([g.h,mid(g.h,g.kn,.9)],b.lw+.6,b.lw+.8),L.legs,{t})}
  else if(L.bare){const u=clamp((L.bh-2.6)/Math.max(4,g.an[1]-g.kn[1])),w=b.lw*.7,q=mid(g.an,g.kn,u);boot(f,g,L.boots,d,{t:t-.1,bare:L.bare,wide:L.wideft,k:b.leg<16?.86:1});f.paint(f.line([q,add(g.an,0,1)],w,w*.8),L.skin,{t:t+.35,c:.7,cast:0});leg(f,s,{...g,an:q},L.legs,{t,wide:1});if(L.legs)f.paint(f.line([add(q,0,-1),add(q,0,.4)],b.lw+.6),L.legs,{t:t+.4,c:.6})}
  else{boot(f,g,L.boots,d,{t:t-.2,bare:L.bare,wide:L.wideft,k:b.lw>6.5?1.12:b.leg<16?.86:1});leg(f,s,g,L.legs,{t,wide:L.widelegs});if(L.bh){const u=clamp((L.bh-2.6)/Math.max(4,g.an[1]-g.kn[1]));f.paint(f.line([mid(g.an,g.kn,u),g.an],b.lw*.84,b.lw*.76),L.boots,{t:t-.1,cast:0})}if(L.lego)legOn(f,s,g,L,t)}};
 const lap=act==='sit'||chair,lA=[s.legR,2.5,side?1:back?0:1,!back],lB=[s.legL,3,side?1:back?0:-1,back];
 if(lap&&!back){W_.seat(f,s,L.legs||'#5a5068');neck(f,s,L);wear.forEach(put)}
 lg(...lA);lg(...lB);if(L.patch&&front){const[x,y]=s.legL.kn;f.paint(f.poly([[x-2,y-1.6],[x+1.4,y-1.6],[x+1.4,y+1.8],[x-2,y+1.8]]),L.patch,{t:3.1,cast:0,c:.4})}
 if(lap&&!back){const w=wear.filter(w=>LONG[w[0]]&&(w[2].len||0)>1.35||w[0]==='apron'||w[0]==='pinafore');if(w.length)w.forEach(put)}
 else{if(L.legs)W_.seat(f,s,L.legs);neck(f,s,L);wear.forEach(put)}}else{neck(f,s,L);wear.forEach(put)}
 if(chair)chairFront(f,s,L.chair,(fr||0)*.5);run('body');
 const pinned=a=>{const[x,y]=a.S,c=L.sleeve.col;f.paint(f.line([[x,y],[x+(back?-1:1),y+6.4]],5,5.4),c,{t:2.7,n:.2});f.paint(f.poly([[x-1.8,y+7.4],[x+3.4,y+8.4],[x+1.8,y+2.8],[x-2,y+3.4]]),c,{t:3.2});f.px(x|0,y+4|0,'#fff0c8',5)};
 if(side){run('L');arm(f,s,s.armL,L.sleeve,sk,{hand:hn.L})}
 else if(!behind){const go=(a,A,isM)=>{if(gone.arm&&!isM){pinned(A);return}if(!(back&&L.hand&&KIND[L.hand]==='tool'&&isM))run(a);arm(f,s,A,L.sleeve,sk,{t:isM?(back?2.7:3.1):(back?3:2.6),hand:hn[a],fl:!isM})};go(O,oA,0);go(M,mA,1)}
 else{run('L');run('R')}
 late.forEach(put);if(back){if(KIND[L.hand]==='tool'&&!behind)run('R');if(KIND[L.hand]==='tool'&&!behind)run('L')}run('top');
 if(L.ad&&big)chestOn(f,s,L);head(f,s,L,{shut,mouth,mood:o.mood});s.hk=1;if(L.ad&&!L.face.patch||L.ad&&!L.ad.nighteyes)headOn(f,s,L,{shut});const hc=L.hair;HAIR[hc[0]](f,s,hc[1],hc[2]||{});if(L.thenO){if(L.thenO.dye)headThen(f,s,L);earThen(f,s,L)}if(L.beard&&!back)BEARD[L.beard[0]](f,s,L.beard[1],L.beard[2]);if(L.beard&&mouth&&!back)s.hx(side?'8,8,0':'4,8,0 5,8,0 6,8,0','#7a2c34');
 if(L.ad){earsOn(f,s,L);if(big)chestHand(f,s,L)}
 if(L.pipe&&!back&&!asleep)pipe(f,s);if(L.earring&&dir!=='back')s.hx(side?'3,7,5':'0,7,5','#e8c050');
 if(L.hat&&!asleep&&!o.nohat){const hp=s.hp,K=L.hatK||1,B=L.brimK||1;if(K!==1)s.hp=q=>hp(Fig.pts(q).map(([x,y])=>[Math.abs(x-4.6)>5.4?4.6+(x-4.6)*B:x,y<0?y*K:y]));HAT[L.hat[0]](f,s,...L.hat.slice(1));s.hp=hp}if(L.gog&&!asleep){const hp=s.hp;s.hp=q=>hp(Fig.pts(q).map(([x,y])=>[x,y-2.4]));HAT.goggles(f,s);s.hp=hp}
 // a patched quilt over them, flat, with the body showing through as a soft ridge
 if(asleep&&!o.bare){const c=o.blanket||'#8a5a6a',Q=[c,mix(c,'#ecdcb2',.3),mix(c,'#c89038',.45),mix(c,'#3e5a78',.4)],w=Math.round(Math.max(b.hi,b.sh)+3.4),y=Math.round(GY-b.leg-b.tor*.5),e=GY+2;f.paint(f.poly([[GX-w,y+1],[GX-w+1,y],[GX+w-1,y],[GX+w,y+1],[GX+w,e-1],[GX+w-1,e],[GX-w+1,e],[GX-w,e-1]]),c,{t:2.9,n:.12,c:.12});const k=f.last;
  for(let j=0;j*4<e-y;j++)for(let i=0;i*4<w*2;i++)f.dye(f.poly([[GX-w+i*4,y+j*4],[GX-w+i*4+4,y+j*4],[GX-w+i*4+4,y+j*4+4],[GX-w+i*4,y+j*4+4]]),Q[hash2(i*3+(o.quilt||1),j*5+2)*4|0],k);
  const r=w*.62;f.shade(f.soft([[GX-r,y+2],[GX,y],[GX+r*.6,y+3],[GX+r*.5,GY-b.leg*.5],[GX+r*.5,GY-2],[GX,GY],[GX-r*.6,GY-2],[GX-r*.7,GY-b.leg*.5]]),.75,k);f.shade(f.line([[GX+r*.8,y+4],[GX+r*.7,GY-b.leg*.5],[GX+r*.7,GY-1]],2.4),-.7,k);f.shade(f.line([[GX+.6,GY-b.leg*.62],[GX+.4,GY-3]],1.2),-.8,k);f.shade(f.line([[GX+w-.6,y],[GX+w-.6,e]],1.2),-.8,k);
  f.paint(f.line([[GX-w+1,y+.6],[GX+w-1,y+.6]],2.2),'#ecdcb2',{t:3.1,c:.2,cast:.6})}
 return f}
