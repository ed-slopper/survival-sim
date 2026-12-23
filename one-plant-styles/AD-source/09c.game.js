// ---------- 11d. FROM THE GAME. of(k): the game's own look of a person (skin, hair, hairC, top, hat, body, face, nose, extra, seed, age ...)
// -> a description. Only stored things are read, so the same person looks the same for ever, in old saves too.
const TRAITS={ex:[-.28,.28],ey:[-.25,.3],mw:[.76,1.2],nl:[-.2,.2],ht:[.955,1.045],wd:[.95,1.06],ch:[0,1]};
const rollOf=n=>{let q=Math.imul(n+1,2654435761)>>>0;const R=()=>{q=q+1831565813|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};R();R();const o={R,pick:a=>a[R()*a.length|0],odds:p=>R()<p,span:(a,b)=>a+(b-a)*R()};return o};
const seedOf=k=>k.seed||((k.skin||0)*31+(k.face||0)*11+(k.nose||0)*101+(k.hairC?parseInt(k.hairC.slice(1),16)%9973:7)+1);
const toneOf=k=>k.tone!==undefined&&k.tone>>1===(k.skin||0)?k.tone:(k.skin||0)*2+(seedOf(k)>>1&1);
// small measures nobody names but everybody sees: how far apart the eyes sit, how wide the mouth is, how tall they grow. Passed on to children
const traits=k=>{if(k.fx)return k.fx;const r=rollOf(seedOf(k)*3+11),o={};for(const q in TRAITS)o[q]=+r.span(...TRAITS[q]).toFixed(3);return o};
const mixTraits=(a,b,r)=>{const A=traits(a),B=traits(b),o={};for(const q in TRAITS)o[q]=+(r.chance(.4)?A[q]:r.chance(.67)?B[q]:(A[q]+B[q])/2).toFixed(3);return o};
const farFrom=(a,b)=>{const x=hex(a),y=hex(b);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])};
const hairSafe=(h,skin)=>{for(const t of[0,.25,.42,.6,.75]){const c=t?mix(h,'#6a3a18',t):h;if(farFrom(c,skin)>95)return c}return mix(h,'#2c1a24',.7)};
const BODK=['average','stout','broad','heavy','lanky','tall'],FJ=['normal','wide','round','long','soft','wide','long','round'],FE=[0,1,2,3,0,3,1,3];
const JOBHAND={farmhand:['fork','hoe'],digger:['spade'],farmer:['hoe','rake'],gardener:['rake','can','hoe'],forester:['axe'],carpenter:['axe'],ploughwoman:['hoe'],tracker:['stick'],messenger:['bag'],runner:['bag'],potter:['pot'],beekeeper:['bucket'],cook:['cup'],clerk:['book'],teacher:['book'],copyist:['book'],mapmaker:['book'],sketcher:['book'],judge:['book'],checker:['book'],healer:['basket'],hunter:['bow'],archer:['bow'],lamplighter:['lantern'],gravekeeper:['spade'],guard:['staff'],gatekeeper:['staff'],housekeeper:['broom'],collector:['basket'],stonecutter:['pick'],surveyor:['staff'],hermit:['stick'],shopkeeper:['basket'],weaver:['basket'],taster:['basket'],storyteller:['cup'],fisher:['rod']};
function hairFor(k,hc,fem,kid,r,tie){const w=k.hair||0,M=(cap,fall,len)=>['mix',hc,{cap,fall,len,tie}];switch(w){
 case 1:return['tousle',hc,{}];case 2:return M(r.odds(.5)?'fringe':'part','loose',9.4);case 3:return M(r.odds(.6)?'part':'middle',r.odds(.4)?'wavy':'loose',r.span(13,17));case 4:return M(r.odds(.3)?'fringe':'part','pony',r.span(12,15));case 5:return['bun',hc,{}];
 case 6:return fem?M('curl','wavy',r.span(9,13)):['curls',hc,{}];case 7:return M(r.odds(.4)?'rows':'middle','plaits',r.span(12,16));case 8:return['spike',hc,{}];case 9:return['none',hc,{}];case 10:return['under',hc,{}];case 11:return['stubble',hc,{}];case 12:return['hawk',hc,{}];
 case 13:return M('middle','locs',r.span(10,15));case 14:return M('slick','pony',r.span(8,10));case 15:return M('slick','knot');case 16:return['mix',hc,{cap:'shag'}];case 17:return fem?M('rows','plaits',r.span(11,15)):M('rows');case 18:return M('afro');
 case 19:return['plait',hc,{tie,fall:r.odds(.5)?'10,6 10.6,11 9.4,16.6':'.2,6.6 -1.2,11 -.4,16.4'}];case 20:return kid?M('crop'):r.odds(.5)?['side',hc,{}]:M('thin');case 21:return['mix',hc,{cap:'slick'}];case 22:return M('shag','wavy',r.span(12,15));case 23:return M('middle','loose',r.span(8,9.4))}
 return M('crop')}
const DESC=new Map(),FIELDS=['skin','tone','hair','hairC','eyeC','top','topC','pantC','hat','hatC','body','me','face','brow','nose','beard','cape','seed','age','yr','job'];
const sigOf=k=>FIELDS.map(q=>k[q]).join()+'|'+(k.extra||[]).join()+'|'+(k.fx?Object.values(k.fx).join():'')+(k.adapt||k.from?'|'+(k.adapt||[]).join()+'|'+(k.from||''):'')+(k.then?'|'+k.then+k.cut+(k.dye||'')+(k.root||'')+JSON.stringify(k.fit||0):'');
function of(k){const sig=sigOf(k);let L=DESC.get(sig);if(L)return L;L=describe(k);if(DESC.size>700)DESC.clear();DESC.set(sig,L);L.sig=sig;return L}
function describe(k){if(k.then)return thenLook(k);const S=seedOf(k),r=rollOf(S),{pick,odds,span}=r,T=traits(k),X=new Set(k.extra||[]),age=k.age||'adult',baby=age==='baby',kid=age==='child'||age==='kid',teen=age==='teen',old=age==='elder'||X.has('wrinkles'),fem=k.me==='she'||k.me!=='he'&&(S&3)===1;
 const skin=SKINS[clamp(toneOf(k),0,11)],hr=k.hairC||'#4a2c2c',hc=hairSafe(age==='elder'?mix(hr,'#d6d0d2',.8):hr,skin),main=k.topC||'#a83e30',low=k.pantC||'#46588c';
 if(baby)return{baby:1,skin,hair:['tousle',hc,{}],cloth:mix(pick(['#e6d6ac','#c9a0a0','#9ab8b0','#d8b870','#a8b0cc']),main,.25),face:{eye:k.eyeC||'#4a3230'}};
 // body
 const kind=BODK[k.body||0],b={...FIGURE[kind]};
 if(kid){const u=clamp(((k.yr||8)-3)/9);Object.assign(b,{sh:lerp(4.1,5.3,u),ch:lerp(4.2,4.9,u),wa:lerp(4.3,4.5,u),hi:lerp(4.1,4.7,u),leg:lerp(9.4,17,u),tor:lerp(8,10.8,u),neck:1.8,up:lerp(3.9,5.5,u),fo:lerp(3.7,5.3,u),lw:4.4,aw:3.6,flare:1.4,belly:0});if(kind==='heavy'||kind==='stout'){b.wa+=.7;b.hi+=.5;b.ch+=.4}}
 else{const d={...BODY,...b};if(k.body===4){d.leg-=1.6;d.sh+=.3}if(fem){d.sh-=.7;d.ch-=.5;d.wa-=.5;d.hi+=.25;d.aw-=.3;d.leg-=.3;d.tor-=.5}d.wa*=T.wd;d.hi*=T.wd;if(teen){d.sh*=.9;d.ch*=.92;d.leg*=.94;d.tor*=.94;d.belly=0;if(kind==='heavy'){d.wa=6.2;d.hi=6.2;d.ch=6}d.lw*=.92}if(age==='elder'){d.leg*=.95;d.stoop=.3+.5*T.ch;d.sh*=.96}Object.assign(b,d)}
 b.leg*=T.ht;b.tor*=1+(T.ht-1)*.5;
 // face
 const fi=k.face||0,ns=k.nose||0,bw=k.brow||0;let jaw=FJ[fi];if(fem&&jaw==='wide')jaw='normal';if(kid)jaw=jaw==='round'||jaw==='wide'?'round':'soft';
 const face={jaw,es:FE[fi],ex:T.ex,ey:T.ey,mw:T.mw,nl:kid?-.3:clamp([-.3,-.05,.12,.3,.05][ns]+T.nl*.4,-.36,.42),eye:k.eyeC||'#4a3230',smile:(S>>2)%9<5?1:0,kind:(S>>3)%5<2?1:0,blush:kid?(S>>4)%5<3?1:0:(S>>4)%4===0?1:0};if(!kid&&ns>2)face.big=1;
 if(bw===1&&!kid)face.heavy=1;if(bw===2)face.arch=1;if(bw===3||fem&&bw===0&&S&1)face.thin=1;if(fem){face.lash=1;if(!kid&&(S>>5)&1)face.lip=1}if(old)face.old=1;if(X.has('freckles'))face.freck=1;if(X.has('glasses'))face.glass=1;if(X.has('scar'))face.scar=1;if(X.has('eyepatch'))face.patch=1;
 const acc=[k.hatC,...ACC.slice(S%9),...ACC].find(c=>c&&farFrom(c,main)>95&&farFrom(c,skin)>70)||'#d8982e',pale=pick(PALE),second=[...CLOTH.slice(S%11),...CLOTH].find(c=>farFrom(c,main)>95&&farFrom(c,low)>80),leather=pick(['#7a4a2c','#8a5a30','#6a4a34']);
 const L={seed:S,body:b,skin,turn:S&1?1:-1,face,legs:low,boots:pick(BOOTC),bh:odds(.4)?span(5.4,8):0,sleeve:{col:main},hair:hairFor(k,hc,fem,kid,r,acc)};
 const bd=kid||teen||fem&&k.me==='she'?0:k.beard||0;if(bd===1)face.stub=1;else if(bd){const q=['','','tache','short',odds(.3)?'round':'full','long','goat'][bd];L.beard=[q,mix(hc,'#2a1a20',old?0:.12),{tie:acc}];if(q==='tache')face.nomouth=1}if(old)L.brow=mix(hc,'#8a7a7c',.4);
 // clothes
 const wear=[],add_=(...a)=>wear.push(a),big=(b.belly||0)>2,knee=1+(b.leg*.52)/b.tor,long_=1+(b.leg*.84)/b.tor,patt=(c,p)=>odds(p)?[pick(['stripe','wide','check','pin','dots']),mix(c,pick(['#ecdcb2','#2a1a30']),.4)]:undefined,bare=odds(.35)?skin:undefined;let top=X.has('robe')?8:k.top||0,skirt=0;
 if(kid&&[3,6,8,9].includes(top))top=2;
 switch(top){
  case 0:add_('shirt',main,{neck:bare,pat:patt(main,.35)});if(odds(.25)&&!X.has('apron'))add_('braces',leather);break;
  case 1:L.sleeve.roll=odds(.5)?span(0,.4):undefined;add_('shirt',main,{pat:patt(main,.4)});add_('bib',low,{belt:odds(.4)?leather:undefined});if(odds(.3))L.patch=second;break;
  case 2:{const p=patt(main,.4);L.sleeve.w=.5;if(p&&p[0]!=='dots')L.sleeve.pat=p;add_('jumper',main,{pat:p,knit:odds(.4)?1:0,roll:odds(.4)?1:0,patch:odds(.15)?second:undefined});break}
  case 3:L.sleeve.w=span(.1,.6);add_('shirt',pale);add_('coat',main,{len:span(1.35,1.6),gap:pick([.2,.3,.36]),collar:odds(.4)?mix(main,'#2a1a30',.35):undefined,but:odds(.5)?'#e0c068':undefined});break;
  case 4:{const p=patt(main,.45),l=X.has('gown')?long_+.1:kid?knee:odds(.5)?knee:long_;skirt=1;L.sleeve.roll=odds(.5)?span(-.3,.4):undefined;add_('shirt',main,{pat:p,neck:bare});add_('skirt',main,{len:l,pat:p,hem:odds(.35)?acc:undefined});if(odds(.6))add_('belt',odds(.5)?acc:leather,{v:.86});break}
  case 5:L.sleeve={col:pale,roll:odds(.4)?span(0,.4):undefined};add_('shirt',pale,{neck:bare});add_('vest',main);break;
  case 6:L.sleeve.w=span(.3,.8);L.sleeve.cuff=odds(.3)?acc:undefined;add_('shirt',pale);add_('coat',main,{len:Math.min(1.98,long_),gap:pick([.2,.28,.3]),collar:odds(.5)?mix(main,'#2a1a30',.35):undefined,but:odds(.4)?'#e0c068':undefined,trim:odds(.3)?1:0});break;
  case 7:skirt=fem?1:0;add_('shirt',main,{neck:bare});add_('skirt',main,{len:1.5,hem:odds(.5)?acc:undefined});add_('belt',leather,{v:.88});break;
  case 8:skirt=1;L.sleeve.w=1.4;add_('skirt',mix(main,second,.6),{len:long_+.12});add_('coat',main,{len:long_+.12,gap:.24,wide:1.12,trim:1});add_('belt',acc,{v:.92});break;
  case 9:L.sleeve.w=.2;add_('shirt',pale);add_('coat',main,{len:1.16,gap:pick([.2,.3]),collar:mix(main,'#1a1020',.3)});break;
  case 10:L.sleeve.col=pale;add_('shirt',pale);add_('poncho',main,{band:acc});break;
  case 11:L.sleeve.roll=span(-.05,.25);add_('shirt',main,{neck:bare,pat:patt(main,.35)});if(odds(.3)&&!X.has('apron'))add_('braces',leather);break;
  case 12:L.sleeve.roll=-.9;add_('shirt',main,{neck:skin,pat:patt(main,.2)});break;
  case 13:L.sleeve.w=.7;add_('wrapj',main,{len:span(1.2,1.5),edge:acc,sash:second});break;
  default:L.sleeve.w=span(.1,.6);add_('shirt',pale);add_('coat',main,{len:1.28,gap:.28,patch:second})}
 if(kid&&!skirt&&S%5<2){L.shorts=skin;L.bh=0}if(skirt)L.bh=Math.min(L.bh,5);
 // things worn over
 if(X.has('apron'))add_('apron',pick(['#ecdcb2','#dcd0c0','#9a8468','#7a4a34']),{top:.84,len:Math.min(1.75,long_),w:big?.9:.68});if(X.has('toolbelt'))add_('toolbelt',leather);if(X.has('satchel')||X.has('bag'))add_('strap',leather,{bag:pick(['#94804a','#7a5a40','#6a7060'])});if(X.has('bandolier'))add_('bandolier','#5a3428');
 if(X.has('necklace'))add_('necklace',pick(['#e8c050','#d8d0c0','#b8703a']),{gem:pick(['#5aa8a0','#c8503a','#7a6ac0'])});if(X.has('scarf'))add_('scarf',acc,{short:odds(.4)?1:0});if(X.has('shawl'))add_('shawl',acc,{edge:odds(.6)?'#f0dcb4':undefined});if(k.cape||X.has('cape'))add_('cape',k.cape||second,{len:Math.min(1.9,long_)});
 for(const q of['bandage','armplate'])if(X.has(q))add_(q,'#fff',{});if(X.has('tattoo')&&L.sleeve.roll!=null)add_('tattoo','#3a5a70',{});if(X.has('gloves')&&L.sleeve.roll==null)L.sleeve.glove=leather;if(X.has('pipe')&&!kid&&!teen)L.pipe=1;if(X.has('earring'))L.earring=1;
 // hats
 const HN=[null,'straw','knit',fem?'scarfhead':'kerchief','flowers','goggles','wizard','brim','cap','hood','kerchief','helmet','fur','topper','flap','kepi'][k.hat||0],c=k.hatC||'#7a5a40',dk=mix(c,'#2a1a30',.45);
 if(HN){L.hat=[HN,HN==='straw'?'#dcae4c':HN==='fur'?'#7a5638':HN==='helmet'&&farFrom(c,hc)<90?'#e0a430':c,HN==='straw'?c:HN==='fur'?'#b08a5c':HN==='flap'?'#d8c4a0':HN==='kepi'?(farFrom(c,'#b03a34')>90?'#b03a34':'#e0b040'):HN==='wizard'?'#a8743c':HN==='knit'?mix(c,'#ecdcb2',.35):HN==='kerchief'?undefined:dk]}
 else if(X.has('goggles'))L.hat=['goggles'];if(L.hat&&L.hat[0]!=='goggles'&&X.has('goggles'))L.gog=1;
 if(HN&&!['goggles','flowers'].includes(HN)){const o=L.hair[2]||{},w=L.hair[0];if(HN==='scarfhead'||HN==='hood')L.hair=['none',hc,{}];else if(o.cap==='afro'||o.cap==='curl'||o.cap==='shag')L.hair=['mix',hc,{...o,cap:'part',fall:o.fall==='knot'||!o.fall?(fem||o.cap==='afro'?'wavy':undefined):o.fall,len:o.len||9}];else if(o.fall==='knot'||w==='bun')L.hair=['mix',hc,{cap:'part',fall:'loose',len:8.5}];else if(w==='hawk'||w==='under')L.hair=['stubble',hc,{}];else if(w==='spike')L.hair=['tousle',hc,{}]}
 // hurts, only if they are written down
 const lost=X.has('onearm')?'arm':X.has('oneleg')?'leg':null;if(lost)L.missing={[lost]:lost==='leg'?'#a4672e':1};
 // what they hold when their hands have nothing else to do
 let hand=X.has('staff')?(old&&k.hat!==6&&S&1?'cane':'staff'):X.has('bow')?'bow':null,offh=null;for(const q of['lantern','book'])if(X.has(q)){if(hand)offh=q;else hand=q}if(!hand&&!kid&&JOBHAND[k.job]&&(S>>6)%10<6){hand=JOBHAND[k.job][(S>>4)%JOBHAND[k.job].length];if(hand==='bow'&&lost)hand=null}if(!hand&&age==='elder'&&(S>>5)%5<2)hand='cane';if(lost==='arm')offh=null;if(lost==='leg'&&!hand)hand='crutch';
 const back=[];if(X.has('bow')||hand==='bow')back.push('quiver');if(X.has('backpack'))back.push('pack');if(hand)L.hand=hand;if(offh)L.off=offh;if(back.length)L.back=back;L.wear=wear;
 if(k.from)fromOn(L,k);if(k.adapt)adaptOn(L,k);
 L.pose=stance(L,{hand,offh,kid,skirtOK:skirt,big,lost},r);return L}
// the one door the game uses. dir 0 front, 1 back, 2 side facing right. f: 0 still, 1 to 4 a step. pose: '' or a name from ACT
const DIRN=['front','back','side'];
// same person, sized to a cell that others can use again: 32, 48, 64 .. wide and 56 or 72 high, feet at the bottom in the middle
function cell(s,kid){const W=Math.max(kid?32:48,Math.ceil(s.w/16)*16),H=s.h<=56&&kid?56:s.h<=72?72:Math.ceil(s.h/8)*8;const c=new ImageData(W,H),n=new ImageData(W,H),ox=(W-s.w)>>1,oy=H-s.h;for(let y=0;y<s.h;y++){const a=y*s.w*4,b=((y+oy)*W+ox)*4;c.data.set(s.c.data.subarray(a,a+s.w*4),b);n.data.set(s.n.data.subarray(a,a+s.w*4),b)}return{w:W,h:H,c,n,foot:s.foot||0,sh:kid?18:26}}
const figure=(k,dir=0,f=0,pose='',o={})=>{const L=of(k);if(L.baby){if(pose==='bed')return head_(babe(L,0,{shut:1}).done(GY+1),12);const s=babe(L,0,{shut:pose==='sleep'||pose==='bed'||pose==='blink'}).done(GY+1);return cell(s,1)}
 const kid=k.age==='child'||k.age==='kid',D=DIRN[dir]||'front',m=/^([a-z]*)(\d?)$/.exec(pose||''),n=+m[2]||0;let act=m[1],fr=f?f-1:null;if(!act)act=f?'walk':'idle';else if(act==='carry'||act==='lift'){}else fr=n;
 if(act==='bow')act='idle';if(act==='sleep')return{...draw_(L,'front',null,'idle',{shut:1,free:1}),sh:0};
 if(act==='bed'){const s=build(L,'front',null,'sleep',{bare:1}).done(GY+1),y=GY-(L.body.leg+L.body.tor+(L.body.neck||2)),n=s.h-1-(s.foot||0)-(GY+1-y)-1;return head_(s,n)}
 if(act==='carry')o={load:'none',...o};if(o.free&&act==='walk'||o.free&&act==='idle')o={...o,free:1};
 return cell(draw_(L,D,fr,act,o),kid)};
// only a sleeping head, for a bed that brings its own blanket: 32 x 24, the crown on the first row
function head_(s,rows){const W=32,H=24,c=new ImageData(W,H),n=new ImageData(W,H),o=(s.w-W)>>1;for(let y=0;y<Math.min(H,rows,s.h);y++)for(let x=0;x<W;x++){const q=x+o;if(q<0||q>=s.w)continue;const a=(y*s.w+q)*4,b=(y*W+x)*4;for(let i=0;i<4;i++){c.data[b+i]=s.c.data[a+i];n.data[b+i]=s.n.data[a+i]}}return{w:W,h:H,c,n,foot:0,sh:0}}
const draw_=(L,D,fr,act,o)=>build(L,D,fr,act,o).done(GY+1);
const visage=(k,mood='calm',o={})=>{const L=of(k);return L.baby?babe(L,1,{mood,...o}).done():build(L,'front',null,'portrait',{mood,...o}).done()};
