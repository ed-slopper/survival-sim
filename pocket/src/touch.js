'use strict';
// ---------- hands on glass. A stick that appears under the left thumb, one round patch to use what you hold,
// a smaller one when there is something to open, talk to or pick up. Every page works with one finger.
// Awake only where there is a touch screen (or ?touch=1). It speaks to the game the way the mouse and the controller do.
const Touch=(()=>{
const q=new URLSearchParams(location.search).get('touch'),yes=q==='1'||q!=='0'&&matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0;
if(!yes)return{on:false};
const D=document,H=D.documentElement,$1=s=>D.querySelector(s),now=()=>performance.now(),safe=f=>{try{return f()}catch(e){console.warn('touch',e)}};
H.classList.add('touch');
{let m=$1('meta[name=viewport]');if(!m){m=D.createElement('meta');m.name='viewport';D.head.append(m)}m.content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover'}

// ================= the pictures. One dot is two points wide, colours are those of the leather, cloth and thread of the pages
const C={line:'#1a0f1d',dark:'#241d3a',cloth:'#352c52',lite:'#463b68',lea:'#8a4e2c',lea2:'#b8713c',lea0:'#5f3322',thr:'#f1dfb4',thr0:'#a08a68',red:'#a5392c',red1:'#c64f3c',red0:'#7c2723',br:'#f0bd55',br1:'#fbe08c',br0:'#a56a2a'};
const art=(w,h,f,px=2)=>{const c=D.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f((x,y,k,a=1)=>{g.globalAlpha=a;g.fillStyle=k;g.fillRect(x|0,y|0,1,1)});c.style.width=w*px+'px';c.style.height=h*px+'px';return c};
// a round patch: dark edge, a leather rim with stitches in it, woven cloth in the middle, a hard shadow under it
const patch=(d,cl,rim=5)=>art(d,d+3,p=>{const r=d/2;for(let y=0;y<d+3;y++)for(let x=0;x<d;x++){const X=x+.5-r,Y=y+.5-r,n=Math.hypot(X,Y);if(n>r){if(Math.hypot(X,Y-3)<=r&&Y>0)p(x,y,'#160b12',.5);continue}
 if(n>r-1.1){p(x,y,C.line);continue}
 if(n>r-rim){const a=Math.atan2(Y,X),st=Math.round(r*Math.PI*2/6.2),u=((a/(Math.PI*2)+1)*st)%1,mid=Math.abs(n-(r-rim/2-.4))<.75;let k=Y+X*.4<-r*.42?C.lea2:Y+X*.4>r*.5?C.lea0:C.lea;if(n>r-2.1)k=Y<0?C.lea2:C.lea0;if(mid)k=u<.58?C.thr:u<.72?C.line:k;p(x,y,k);continue}
 if(n>r-rim-1.1){p(x,y,C.line);continue}
 const w=(x+y)%4===0,w2=(x-y+400)%4===1;let k=cl[1];if(n>r-rim-2.6&&Y<0)k=cl[0];else if(w)k=cl[2];else if(w2&&Y<r*.1)k=cl[1];if(n>r-rim-2.4&&Y>r*.3)k=cl[2];p(x,y,k)}});
// where the thumb rests: a ring of knitted stitches, open in the middle
const ring=d=>art(d,d,p=>{const r=d/2,st=Math.round(r*Math.PI*2/5);for(let y=0;y<d;y++)for(let x=0;x<d;x++){const X=x+.5-r,Y=y+.5-r,n=Math.hypot(X,Y);if(n>r)continue;const e=r-n;if(e<1||e>6.4&&e<7.5){p(x,y,C.line,.85);continue}if(e<=6.4){const a=(Math.atan2(Y,X)/(Math.PI*2)+1)*st,v=(a+(e<3.7?(3.7-e)*.17:(e-3.7)*.17))%1;p(x,y,v<.14?C.lea0:v<.55?C.lea2:C.lea);continue}
 if(((x>>1)+(y>>1))%2===0)p(x,y,'#160b22',.34);else p(x,y,'#160b22',.24)}});
// the thumb moves a coat button, sewn on with four holes
const button=d=>art(d,d+2,p=>{const r=d/2;for(let y=0;y<d+2;y++)for(let x=0;x<d;x++){const X=x+.5-r,Y=y+.5-r,n=Math.hypot(X,Y);if(n>r){if(Math.hypot(X,Y-2)<=r&&Y>0)p(x,y,'#160b12',.6);continue}let k;if(n>r-1.1)k=C.line;else if(n>r-3.4)k=X+Y<-r*.3?C.br1:X+Y>r*.55?C.br0:C.br;else if(n>r-4.5)k=X+Y<0?C.br0:C.br1;else k=(X*.5+Y)<-r*.12?'#e2a546':'#cf8f3a';
 const ax=Math.abs(X),ay=Math.abs(Y),hx=Math.abs(ax-3),hy=Math.abs(ay-3);if(hx<1.3&&hy<1.3)k=C.line;else if(n<r-5&&Math.abs(ax-ay)<.8&&ax<3)k=C.thr;p(x,y,k)}});
const ICO={
 hand:['....##......','...#ww#.##..','.###ww##ww#.','#ww#ww#ww##.','#ww#ww#ww#w#','.#wwwwwwww#w','.#wwwwwwwwww','..#wwwwwwww#','..#wwwwwww#.','...#wwwww#..','...#wwwww#..','...#######..'],
 talk:['.##########.','#wwwwwwwwww#','#wwwwwwwwww#','#wbbwbbwbbw#','#wbbwbbwbbw#','#wwwwwwwwww#','#wwwwwwwwww#','.###www####.','...#ww#.....','...#w#......','...##.......'],
 door:['.########...','.#yyyyyy#...','.#yooooy#...','.#yooooy#.#.','.#yooooy#.##','.#yooo###www','.#yooo#wwwww','.#yooo###www','.#yooooy#.##','.#yooooy#.#.','.#yooooy#...','.########...'],
 look:['....####....','..##wwww##..','.#wwbbbbww#.','#wwbbyybbww#','#wwbbyybbww#','.#wwbbbbww#.','..##wwww##..','....####....'],
 read:['.##########.','.#wwwwwwww#.','.#wbbbbbbw#.','.#wwwwwwww#.','.#wbbbbbww#.','.#wwwwwwww#.','.#wbbbbbbw#.','.#wwwwwwww#.','.#wbbbwwww#.','.#wwwwwwww#.','.##########.'],
 moon:['....####....','..##yyy#....','.#yyyy#.....','.#yyy#......','#yyyy#......','#yyyy#......','#yyyyy#...##','.#yyyyy###y#','.#yyyyyyyy#.','..##yyyy##..','....####....'],
 x:['##......##','#w#....#w#','##w#..#w##','.##w##w##.','..##ww##..','..##ww##..','.##w##w##.','##w#..#w##','#w#....#w#','##......##'],
 pull:['.....##.....','....#ww#....','...#wwww#...','..#wwwwww#..','..###ww###..','....#ww#....','....#ww#....','.##########.','.#gggggggg#.','.##########.'],
 turn:['...#####.##.','..#wwwww#w#.','.#ww###www#.','.#w#..#www#.','#ww#.#wwww#.','#w#..######.','#w#......##.','#ww#....#w#.','.#ww####ww#.','..#wwwwww#..','...######...']};
const ink={'#':C.line,w:'#fff1cf',b:'#6e4a34',y:'#f8cd62',o:'#8a4e2c',g:'#8cbf52'};
const pic=(n,px=2)=>{const a=ICO[n]||ICO.hand,w=Math.max(...a.map(r=>r.length));return art(w,a.length,p=>a.forEach((r,y)=>[...r].forEach((c,x)=>{if(ink[c])p(x,y,ink[c])})),px)};

// ================= what is on the glass
const mkEl=(id,...k)=>{const e=D.createElement('div');e.id=id;e.append(...k);return e};
const stick=mkEl('tstick',ring(56),mkEl('tknob',button(26))),useI=mkEl('tuseI'),useB=mkEl('tuse',patch(42,[C.lite,C.cloth,C.dark]),useI),actI=mkEl('tactI'),actB=mkEl('tact',patch(32,[C.red1,C.red,C.red0],4),actI),bagB=mkEl('tbag',patch(25,[C.lite,C.cloth,C.dark],4),mkEl('tbagI')),xB=mkEl('tx',patch(24,[C.red1,C.red,C.red0],3),mkEl('txI',pic('x',1.5))),
 pad=mkEl('tpad',stick,actB,useB),top_=mkEl('ttop',bagB),tip=mkEl('ttip');
const knob=stick.lastChild;pad.className='off';
const put=()=>{const u=D.getElementById('ui');if(!u)return false;if(!pad.isConnected){D.body.insertBefore(pad,u);D.body.insertBefore(top_,u);D.body.append(xB,tip)}const i=bagB.lastChild;if(!i.firstChild)safe(()=>i.append(artOf(icon('sack'),30)));return true};

// ================= how big things are. Everything else follows from two numbers in phone.css
const size=()=>{const w=innerWidth,h=innerHeight,small=Math.min(w,h)<600;H.classList.toggle('phone',small);H.classList.toggle('upright',h>w);H.classList.toggle('sideways',w>=h);H.style.setProperty('--vh',h+'px');boxes=null};
let boxes=null;const box=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2,l:r.left,t:r.top,w:r.width,h:r.height}};
const hit=(e,x,y,slop)=>{const b=box(e);return b.w>3&&getComputedStyle(e).opacity>.05&&Math.hypot(x-b.x,y-b.y)<b.r+slop};
addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,150));

// ================= telling the game
const G_=()=>typeof Game!=='undefined'&&Game.ready,trip=()=>typeof Trip!=='undefined'&&Trip.on,arc=()=>D.getElementById('arc');
const playing=()=>G_()&&!Game.demo&&!Game.paused&&!UI.open&&!UI.talking&&!$1('.maker.show')&&!$1('.story')&&!trip()&&!arc();
const mouse_=(type,x,y,t=window,button=0,moved=1)=>{mouse.x=x;mouse.y=y;if(moved)mouse.moved=now();t.dispatchEvent(new MouseEvent(type,{button,clientX:x,clientY:y,bubbles:true,cancelable:true}))};
const press=(type,button=0)=>dispatchEvent(new MouseEvent(type,{button,clientX:mouse.x,clientY:mouse.y,bubbles:true}));
const key=(type,k,o={})=>{const e=new KeyboardEvent(type,{key:k,bubbles:true,cancelable:true});if(o.test)e.testKey=1;dispatchEvent(e)};
const wake=()=>safe(()=>{if(typeof Juice!=='undefined'&&Juice.wake)Juice.wake()});
// a finger takes over from the controller
const mine=()=>{if(Input.pad){key('keydown','F20',{test:1});key('keyup','F20',{test:1})}};
const seePt=(wx,wy)=>{const k=GL.scale;return[(wx*TS-Game.cam[0])*k,(wy*TS-Game.cam[1])*k]};
const over=(wx,wy)=>{const l=L();return l.in(wx,wy)?{x:Math.floor(wx),y:Math.floor(wy),i:l.I(wx,wy),wx,wy}:null};
const thing=o=>{try{return o?Game.thing(o):null}catch(e){return null}};
const LONG=()=>['blade','spear','bow','rod'].includes(G.tool)||/^hp/.test(G.tool);   // aimed, not reached

// ================= fingers
const F=new Map();let st=null,us=null,ac=null,ms_=null,walk=null,aim=null,actT=null,look=0,lastTouch=0,learned=false;
const tools=()=>$1('#bar');
const pressable=t=>{for(let e=t;e&&e!==D.body;e=e.parentElement){if(e.tagName==='BUTTON'||e.tagName==='INPUT'||e.classList.contains('slot')||e.classList.contains('cell')||e.classList.contains('pk')||e.onclick)return e;if(e.id==='menu'||e.id==='talk'||e.id==='wcook'||e.id==='pouch'||e.id==='card')return null;if(e.onmousedown&&!/page|fbox|lpaper|lbv/.test(e.className))return e}return null};
// a finger is wider than a pointer: the nearest thing to press within a few points counts
const near=(x,y,t)=>{const p=pressable(t);if(p)return p;const r=t.closest&&t.closest('#menu,#talk,#wcook,#pouch,#tray,#tripask');if(!r)return null;for(const d of[9,17])for(let a=0;a<8;a++){const e=D.elementFromPoint(x+Math.cos(a*.785)*d,y+Math.sin(a*.785)*d);if(e&&r.contains(e)){const k=pressable(e);if(k)return k}}return null};
const scroller=(t,dx,dy)=>{for(let e=t;e&&e!==D.body;e=e.parentElement){const s=getComputedStyle(e);if((dy||!dx)&&e.scrollHeight>e.clientHeight+2&&/auto|scroll/.test(s.overflowY)||(dx||!dy)&&e.scrollWidth>e.clientWidth+2&&/auto|scroll/.test(s.overflowX))return e}return null};
const say_=(t,x,y)=>{if(!t){tip.className='';return}tip.textContent=t;tip.className='on';const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px';tip.style.top=Math.max(8,y-h-34)+'px'};
// press something on a page. The game listens to the mouse going down on some things and to clicks on others
const clickOn=(e,x,y,button=0)=>{const r=e.getBoundingClientRect(),X=Math.max(r.left+1,Math.min(r.right-1,x)),Y=Math.max(r.top+1,Math.min(r.bottom-1,y));mouse_('mousedown',X,Y,e,button);if(e.isConnected){mouse_('mouseup',X,Y,e,button);if(!button&&e.isConnected)e.click()}else mouse_('mouseup',X,Y,window,button)};
const pouchTap=e=>{ // the first tap shows a seed and takes it in hand, the second closes the pouch
 const big_=e.closest('.prow.big'),K=Pouch.kinds();let s=null;if(big_){const i=[...big_.querySelectorAll('.pk')].indexOf(e),k=K[i];if(k)s=k.l.find(x=>x.id===G.seedSel)||k.l[0]}else{const i=[...e.parentElement.querySelectorAll('.pk')].indexOf(e),k=K.find(k=>k.l.some(x=>x.id===G.seedSel));if(k)s=k.l[i]}
 if(!s||s.id===G.seedSel){Pouch.close();return}G.seedSel=s.id;G.tool='seed';const top=big_&&big_.scrollTop;if(e.onmouseenter)e.onmouseenter();UI.sig='';UI.bar();Juice.sound('ui');const b=$1('#pouch .prow.big');if(b&&top)b.scrollTop=top};
const tap=f=>{const{x,y}=f;let t=f.t.isConnected?f.t:D.elementFromPoint(x,y)||D.body;
 if(xB.className==='on'&&hit(xB,x,y,8)){shut();return}
 if(t.closest('.story')){t.closest('.story').click();const b=t.closest('button');if(b)b.click();return}
 const e=near(x,y,t);
 if(e&&e.closest('#tripask')){const n=e.dataset.n||String([...e.parentElement.querySelectorAll('button')].indexOf(e)+1||1);key('keydown',n);key('keyup',n);return}   // the walk listens in front of its own buttons
 if(e){if(e.tagName==='INPUT'&&e.type!=='range'){e.focus();return}if(e.closest('#pouch')&&e.classList.contains('pk'))return safe(()=>pouchTap(e));
  if(e.closest('#tray')&&!e.classList.contains('peek')){for(const s of D.querySelectorAll('#tray .peek'))s.classList.remove('peek');e.classList.add('peek');e.onmouseenter&&e.onmouseenter();return}
  if(e.onmouseenter&&!e.closest('#pouch'))safe(()=>e.onmouseenter());if(e.disabled)return;clickOn(e,x,y);return}
 if(t.id==='menu'){if(UI.open&&!t.classList.contains('maker')){if(t.classList.contains('lread'))clickOn(t,x,y);else shut()}return}
 if(t.closest('#sky')){safe(()=>UI.menu('Lands'));return}
 clickOn(t,x,y)};
const shut=()=>{if(D.activeElement&&D.activeElement.blur)D.activeElement.blur();if(typeof Pouch!=='undefined'&&Pouch.on)Pouch.close();else if(UI.open==='cook'&&typeof Wild!=='undefined')Wild.closeCook();else{key('keydown','Escape');key('keyup','Escape')}};

// ---- the land under a finger
// what works the ground is not drawn aside to a thing next to the spot
const earth=()=>/^(shovel|can|snips|seed|trim|charm|gseed|hay|grow|dirt)$/.test(G.tool)&&!homey(),wide=()=>earth()?[0]:[0,.35,.7];
const findT=(x,y,wd=wide())=>{const k=GL.scale*TS;for(const d of wd)for(let a=0;a<(d?8:1);a++){const wx=(x/GL.scale+Game.cam[0])/TS+Math.cos(a*.785)*d,wy=(y/GL.scale+Game.cam[1])/TS+Math.sin(a*.785)*d,T=thing(over(wx,wy));if(T)return[T,wx,wy]}return null};
const tapLand=(x,y)=>safe(()=>{walk=null;const h=findT(x,y);let X=x,Y=y;if(h)[X,Y]=seePt(h[1],h[2]);mouse.x=X;mouse.y=Y;mouse.moved=now();Game.aimMouse();const o=Game.over,m=G.me;if(!o)return;look=now()+1500;
 if(h&&!LONG()){press('mousedown',homey()?0:2);press('mouseup',homey()?0:2);return}
 // something lies there: fetch it
 if(!h&&typeof Drops!=='undefined'){const d=(Drops.list||[]).find(d=>!d.fly&&Math.hypot(d.x-o.wx,d.y-o.wy)<.75);if(d){go({wx:d.x,wy:d.y});return}}
 if(!h&&G.tool==='blade'&&!Game.reach(o.wx,o.wy,2.6)&&!(Foes.list||[]).some(f=>!f.dead&&Math.hypot(f.x-o.wx,f.y-o.wy)<2)){go(o);return}
 if(h||LONG()||G.tool==='axe'){press('mousedown');setTimeout(()=>press('mouseup'),60);return}
 // anywhere on the ground: the person goes there and does it (tapgo.js)
 if(L().deep&&!Game.reach(o.x+.5,o.y+.7)){go(o);return}if(!Game.reach(o.x+.5,o.y+.7)&&Juice.ring)Juice.ring(o.wx,o.wy,'#fff3d2');press('mousedown');press('mouseup')});
const homey=()=>G.deep&&G.deep.kind==='home';
const go=o=>{const m=G.me,p=Game.path(L(),m.x,m.y,o.wx,o.wy,.6);if(!p.length)return;walk={p,t:0,x:o.wx,y:o.wy,n:p.length};if(Juice.ring)Juice.ring(o.wx,o.wy,'#fff3d2')};
const holdLand=f=>safe(()=>{ // held still: what is this? At home it lifts the furniture
 const h=findT(f.x,f.y);mouse.x=f.x;mouse.y=f.y;if(h)[mouse.x,mouse.y]=seePt(h[1],h[2]);mouse.moved=now();look=now()+3500;if(h&&homey()){Game.aimMouse();press('mousedown',2);press('mouseup',2);Juice.sound('ui',2);return}});

// ---- the stick
const R0=()=>box(stick).r||56;
const startStick=(id,x,y)=>{learned=true;walk=null;const r=R0(),W=innerWidth,h=innerHeight;st={id,cx:Math.max(r*.8,x),cy:Math.min(h-r*.8,y),x,y,vx:0,vy:0};if(G.me)G.me.go=null;stick.classList.add('live');drawStick()};
const moveStick=(x,y)=>{const r=R0()*.72;let dx=x-st.cx,dy=y-st.cy,n=Math.hypot(dx,dy);if(n>r*1.25){st.cx+=dx/n*(n-r*1.25);st.cy+=dy/n*(n-r*1.25);dx=x-st.cx;dy=y-st.cy;n=r*1.25}const z=.16,k=Math.min(1,Math.max(0,(n/r-z)/(1-z)));st.vx=n?dx/n*Math.min(1,k*1.12):0;st.vy=n?dy/n*Math.min(1,k*1.12):0;drawStick(dx,dy,n,r);};
const drawStick=(dx=0,dy=0,n=0,r=1)=>{stick.style.transform=`translate(${Math.round(st.cx)}px,${Math.round(st.cy)}px) translate(-50%,-50%)`;const k=n>r?r/n:1;knob.style.transform=`translate(${Math.round(dx*k)}px,${Math.round(dy*k)}px)`};
const endStick=()=>{st=null;stick.classList.remove('live');stick.style.transform='';knob.style.transform=''};

// ---- the bar: tap a pocket, or slide along it
const slotAt=x=>{const L_=[...tools().querySelectorAll('.slot:not(.bagslot)')];let b=null,d=1e9;for(const s of L_){const r=s.getBoundingClientRect(),q=Math.abs(r.left+r.width/2-x);if(q<d){d=q;b=s}}return b};
const centre=()=>{const b=tools(),s=b&&b.querySelector('.slot.on');if(!s)return;const w=b.clientWidth,x=s.offsetLeft-w/2+s.offsetWidth/2;if(b.scrollWidth>w+2)b.scrollLeft=Math.max(0,x)};
const slide=(f,x)=>{const b=tools(),r=b.getBoundingClientRect();if(x>r.right-26)b.scrollLeft+=7;else if(x<r.left+26)b.scrollLeft-=7;const s=slotAt(x),k=s&&s.dataset.k;if(!k||k===G.tool)return;const l=b.scrollLeft;G.tool=k;UI.sig='';UI.bar();b.scrollLeft=l;const q=UI.slots.find(q=>q.k===k);if(q)UI.name(q.t);UI.tray(false);Juice.sound('ui',UI.slots.indexOf(q))};
const holdSlot=f=>{const s=slotAt(f.x),k=s&&s.dataset.k,q=UI.slots.find(q=>q.k===k);if(!q)return;if(k==='seed'){G.tool='seed';UI.sig='';UI.bar();if(!Pouch.on)Pouch.open()}else if(k==='grow'&&G.part)UI.tray(true);else UI.name(q.t)};

const kindOf=(t,x,y)=>{if(xB.className==='on'&&hit(xB,x,y,8))return'page';if(trip()||arc())return'mouse';if(t.closest('#bar'))return'bar';if(t.closest('#menu,#talk,#wcook,#pouch,#tray,#tripask,.story,#card,#sky,#boot,button,input')||xB.className==='on'&&hit(xB,x,y,8))return'page';if(!playing()||(typeof Pouch!=='undefined'&&Pouch.on))return'page';if(top_.className!=='off'&&hit(bagB,x,y,8))return'bag';if(hit(actB,x,y,6)&&(!hit(useB,x,y,0)))return'act';if(hit(useB,x,y,14))return'use';
 return x<innerWidth*(H.classList.contains('upright')?.5:.44)&&y>innerHeight*.16?'left':'land'};
const skipSpot=(x,y)=>trip()&&x>innerWidth-110&&y>innerHeight-70;
const start=e=>{lastTouch=now();mine();put();for(const c of e.changedTouches){const t=e.target.closest?e.target:D.body,x=c.clientX,y=c.clientY,f={id:c.identifier,t,x,y,x0:x,y0:y,at:now(),k:kindOf(t,x,y)};F.set(f.id,f);
  // the page often draws itself again under the finger: listen to the very thing that was touched
  for(const n of['touchmove','touchend','touchcancel'])t.addEventListener(n,n==='touchmove'?move:end,{passive:false});
  if(f.k==='mouse'){if(e.cancelable)e.preventDefault();if(skipSpot(x,y)){f.skip=1;key('keydown','Escape');continue}const b=t.closest('#tripask button');if(b){f.k='page';f.hot=b;b.classList.add('tpress');continue}mouse_('mousemove',x,y,t);mouse_('mousedown',x,y,t);continue}
  if(f.k==='page'){const p=near(x,y,t);if(p&&p.type==='range'){f.range=p;slideRange(f,x);if(e.cancelable)e.preventDefault()}else if(p){f.hot=p;p.classList.add('tpress')}f.hold=setTimeout(()=>{const q=t.closest('[title]')||p&&p.closest('[title]');if(q&&q.title&&!f.moved){f.held=1;say_(fingers(q.title),x,y)}},420);continue}
  if(e.cancelable)e.preventDefault();
  if(f.k==='bar')f.hold=setTimeout(()=>{if(!f.moved&&F.has(f.id)){f.held=1;safe(()=>holdSlot(f))}},380);
  else if(f.k==='bag')bagB.classList.add('down');
  else if(f.k==='use'){if(us)continue;walk=null;if(G.me)G.me.go=null;us={id:f.id,x,y,ax:0,ay:0};useB.classList.add('down');aimNow();press('mousedown')}
  else if(f.k==='act'){ac=f.id;walk=null;actB.classList.add('down');doAct()}
  else if(f.k==='left'&&!st){const on=homey()&&findT(x,y);f.hold=setTimeout(()=>{if(!F.has(f.id)||f.moved||st||!playing())return;if(on){f.k='land';f.held=1;holdLand(f)}else{f.k='stick';startStick(f.id,f.x,f.y)}},on?320:170)}
  else{f.k='land';f.hold=setTimeout(()=>{if(!F.has(f.id)||!playing())return;f.held=1;if(LONG()||G.tool==='axe'||G.tool==='grow'&&!findT(f.x,f.y)){walk=null;ms_=f.id;mouse.x=f.x;mouse.y=f.y;mouse.moved=now();press('mousedown')}else holdLand(f)},f.k==='land'?300:300)}
 }};
const move=e=>{let own=false;for(const c of e.changedTouches){const f=F.get(c.identifier);if(!f)continue;const x=c.clientX,y=c.clientY;f.x=x;f.y=y;if(!f.moved&&Math.hypot(x-f.x0,y-f.y0)>(f.k==='page'?10:9)){f.moved=1;if(f.k==='page'){if(f.hot)f.hot.classList.remove('tpress');say_()}}
  if(f.k==='page'){if(f.range){slideRange(f,x);own=true}else if(f.moved&&!f.sc){f.sc=scroller(f.t,Math.abs(x-f.x0)>Math.abs(y-f.y0),Math.abs(y-f.y0)>=Math.abs(x-f.x0))?1:2}if(f.sc===2||f.held)own=true;continue}
  own=true;if(f.k==='mouse'){if(!f.skip)mouse_('mousemove',x,y,f.t.isConnected?f.t:window);continue}
  if(f.k==='left'&&f.moved&&!st&&playing()){f.k='stick';startStick(f.id,f.x0,f.y0)}
  if(st&&st.id===f.id)moveStick(x,y);
  if(us&&us.id===f.id){const dx=x-us.x,dy=y-us.y,n=Math.hypot(dx,dy);if(n>16){us.ax=dx/n;us.ay=dy/n;us.n=n}else us.ax=us.ay=0}
  if(ms_===f.id){mouse.x=x;mouse.y=y;mouse.moved=now()}
  if(f.k==='bar'&&f.moved&&!f.held)safe(()=>slide(f,x));
 }if(own&&e.cancelable)e.preventDefault()};
const end=e=>{lastTouch=now();const gone=e.type==='touchcancel';if(!gone)wake();for(const c of e.changedTouches){const f=F.get(c.identifier);if(!f)continue;F.delete(f.id);clearTimeout(f.hold);const quick=!f.moved&&!f.held&&!gone,x=c.clientX,y=c.clientY;
  if(f.hot)f.hot.classList.remove('tpress');say_();
  if(f.k==='page'){const field=f.hot&&f.hot.tagName==='INPUT'&&f.hot.type!=='range';if((quick||f.held||f.range)&&!field&&e.cancelable)e.preventDefault();if(quick&&!f.range){if(D.activeElement&&D.activeElement.tagName==='INPUT'&&f.hot!==D.activeElement)D.activeElement.blur();safe(()=>tap(f))}continue}
  if(e.cancelable)e.preventDefault();
  if(f.k==='mouse'){if(f.skip)key('keyup','Escape');else mouse_('mouseup',x,y,f.t.isConnected?f.t:window);continue}
  if(st&&st.id===f.id){endStick();continue}
  if(us&&us.id===f.id){us=null;useB.classList.remove('down');press('mouseup');continue}
  if(ac===f.id){ac=null;actB.classList.remove('down');continue}
  if(ms_===f.id){ms_=null;press('mouseup');continue}
  if(f.k==='bag'){bagB.classList.remove('down');if(!gone&&hit(bagB,f.x,f.y,20)&&playing())safe(()=>UI.menu('Bag'));continue}
  if(f.k==='bar'){if(quick)safe(()=>{const s=slotAt(f.x);if(s){UI.pick(s.dataset.k);centre()}});else centre();continue}
  if(quick&&(f.k==='left'||f.k==='land')&&playing())tapLand(f.x,f.y);
 }};
const drop=()=>{for(const f of F.values())clearTimeout(f.hold);F.clear();if(st)endStick();if(us||ms_!==null){us=null;ms_=null;useB.classList.remove('down');press('mouseup')}ac=null;actB.classList.remove('down');bagB.classList.remove('down')};
D.addEventListener('touchstart',start,{passive:false,capture:true});
// a finger that lands beside every box still must not move the page
D.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable||e.scale!==undefined&&e.scale!==1&&e.cancelable)e.preventDefault()},{passive:false});
for(const n of['gesturestart','gesturechange','gestureend','dblclick','selectstart','contextmenu','dragstart'])D.addEventListener(n,e=>{if(!(e.target.tagName==='INPUT'))e.preventDefault()},{passive:false});
addEventListener('blur',drop);D.addEventListener('visibilitychange',()=>{if(D.hidden)drop();else setTimeout(wake,60)});
D.addEventListener('click',()=>wake(),true);
D.addEventListener('focusout',()=>setTimeout(()=>{if(!D.activeElement||D.activeElement.tagName!=='INPUT'){scrollTo(0,0);D.body.scrollTop=0}},60));
D.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()},true);
const slideRange=(f,x)=>{const r=f.range,b=r.getBoundingClientRect(),k=b.height,v=Math.max(0,Math.min(1,(x-b.left-k/2)/(b.width-k)));r.value=+r.min+v*(r.max-r.min);r.dispatchEvent(new Event('input',{bubbles:false}))};

// ================= every frame
// the hand points one step ahead, as with a controller. Dragging the use patch points it by hand
const foe=(m,far)=>{let b=null,bd=far;for(const f of Foes.list||[]){if(f.dead||f.x===undefined)continue;const d=Math.hypot(f.x-m.x,f.y-m.y);if(d<bd){bd=d;b=f}}return b};
const thirsty=(m,c,s)=>{const l=L();let b=null,bd=1.7;for(const[i,p]of l.plots){if(p.wet||p.ready)continue;const x=i%l.W+.5,y=(i/l.W|0)+.6,d=Math.hypot(x-m.x-c*.8,y-m.y-s*.8);if(d<bd){bd=d;b=[x-m.x,y-m.y]}}return b};
const aimNow=()=>{const m=G.me,a=m.aim===undefined?Math.PI/2:m.aim,c=Math.cos(a),s=Math.sin(a),far=LONG();aim=null;
 if(us&&(us.ax||us.ay)){const k=far?4.2:1.15;aim=[us.ax*k,us.ay*k-(far?0:.2)]}
 else if(far){const f=G.tool==='rod'?null:foe(m,G.tool==='blade'?2.6:8);aim=f?[f.x-m.x,f.y-m.y-.3]:[c*3.4,s*3.2]}
 else if(us&&G.tool==='can'&&!L().deep)aim=thirsty(m,c,s);
 if(!aim)aim=[c*1.05,-.25+s*1.05];[mouse.x,mouse.y]=seePt(m.x+aim[0],m.y+aim[1]);if(us)mouse.moved=now()};
let nT=0,sigA='',sigU='';
// on the ground, or with both hands round the plant: only a bed is of use
const full_=()=>typeof Start!=='undefined'&&Start.holding&&Start.holding(),flat_=()=>typeof Start!=='undefined'&&Start.lying&&Start.lying();
const findAct=()=>{if(flat_())return null;const m=G.me,a=m.aim===undefined?Math.PI/2:m.aim;let b=null,bd=9;const look_=(wx,wy,cost)=>{if(cost>=bd)return;const o=over(wx,wy),T=thing(o);if(T&&!(T.t==='homeput'&&!T.q)&&!(T.t!=='pod'&&full_())&&Game.reach(T.x,T.y,T.t==='pod'?3.2:2.6)){b={T,o};bd=cost}};
 for(const d of[.6,1.1,1.6])for(const q of[0,.45,-.45])look_(m.x+Math.cos(a+q)*d,m.y-.2+Math.sin(a+q)*d,d*.2+Math.abs(q));
 if(!b)for(const d of[.7,1.3])for(const q of[1,-1,1.6,-1.6,2.3,-2.3,3.14])look_(m.x+Math.cos(a+q)*d,m.y-.3+Math.sin(a+q)*d,d+Math.abs(q)*.4);
 if(!b&&G.tool==='grow'){const o=over(m.x+Math.cos(a)*1.05,m.y-.25+Math.sin(a)*1.05),p=o&&L().parts.get(o.i);if(p)b={T:{t:'part',v:p.t==='vine'},o}}return b};
const icoOf=T=>{const s=((T.sub||'')+' '+(T.name||'')).toLowerCase(),t=T.t;if(t==='part')return T.v?'turn':'pull';if(t==='pod'||/sleep/.test(s))return'moon';if(T.p&&T.a||/hello|talk|answer|ringing|something is wrong/.test(s)||t==='face')return'talk';if(['stairs','up','down','gate','cmouth','cdown','chole','cup','pass','back'].includes(t)||/^(go|come|in|out|travel)\b|go in|go out|ladder|down|a door/.test(s))return'door';if(t==='wall'||/\bread\b/.test(s))return'read';if(/\blook\b|watch|play/.test(s))return'look';return'hand'};
const doAct=()=>safe(()=>{if(!actT)return;const T=actT.T,o=actT.o;[mouse.x,mouse.y]=seePt(o.wx,o.wy);mouse.moved=now();if(T.t==='part'){Game.aimMouse();key('keydown',T.v?'r':'x');key('keyup',T.v?'r':'x');return}const b=homey()?0:2;press('mousedown',b);press('mouseup',b)});
const frame=()=>{if(!put())return;const play=playing(),tch=!Input.pad;
 const show=play&&tch&&!(typeof Pouch!=='undefined'&&Pouch.on);pad.className=show?(now()-lastTouch>5000?'idle':''):'off';top_.className=tch&&play&&!Game.busy?'':'off';H.classList.toggle('tpad',!tch);
 const x=!arc()&&(UI.open&&!$1('.maker.show')&&!$1('#menu.show .tabs')||typeof Pouch!=='undefined'&&Pouch.on)&&tch||!!arc();xB.className=x?'on':'';
 if(!play){if(st||us||ms_!==null){drop()}walk=null;return}if(!tch)return;
 const m=G.me;if(!m||!Game.cam)return;
 if(st){Input.ax=st.vx;Input.ay=st.vy}
 else if(walk){const w=walk;w.t+=.016;while(w.p.length&&Math.hypot(w.p[0][0]-m.x,w.p[0][1]-m.y)<.26)w.p.shift();if(!w.p.length||m.stuck>.5||w.t>4+w.n*.35||m.go)walk=null;else{const[a,b]=w.p[0],n=Math.hypot(a-m.x,b-m.y)||1;Input.ax=(a-m.x)/n;Input.ay=(b-m.y)/n}}
 if(nT--<=0){nT=7;actT=findAct();const T=actT&&actT.T,s=T?icoOf(T):'';if(s!==sigA){sigA=s;if(s)actI.replaceChildren(pic(s));actB.classList.toggle('on',!!s)}}
 const q=full_()?{k:'sprig',ic:Atlas.get('tsprig',()=>Start.A.sprig())}:UI.slots.find(q=>q.k===G.tool);if(q){const s=q.k+q.ic.name+(q.n||'')+(q.low?1:0);if(s!==sigU){sigU=s;useI.replaceChildren(artOf(q.ic,40));if(q.n!==undefined){const u=D.createElement('u');u.textContent=big(q.n);useI.append(u)}useB.classList.toggle('low',!!q.low)}}else if(sigU!=='none'){sigU='none';useI.replaceChildren(pic('hand'));useB.classList.remove('low')}
 // a finger on the land is the pointer; otherwise the hand decides
 if(ms_!==null||F.size&&[...F.values()].some(f=>f.k==='land'&&f.held)||look>now()&&!us&&!st)return;
 if(us)aimNow();else if(actT&&actT.T.t!=='part'){[mouse.x,mouse.y]=seePt(actT.o.wx,actT.o.wy);mouse.moved=now()}else{aimNow();mouse.moved=-1e5}};
const poll=Input.poll;Input.poll=function(...a){const r=poll.apply(this,a);safe(frame);return r};

// ================= words for a finger, and pages that stay where they were
const fingers=s=>typeof s!=='string'?s:s.replace(/Right click to/g,'Hold to').replace(/Left click uses a thing, right click picks it up/,'Tap a thing to use it, hold it to pick it up').replace(/Any key or a click to/,'Tap to').replace(/Left and right to move, or point with the mouse/,'Move with your finger').replace(/Esc or click outside to leave/,'Tap outside to leave').replace(/\b(C|c)lick/g,(m,c)=>c==='C'?'Tap':'tap');
if(typeof HINTS!=='undefined')for(const h of HINTS)if(h)h[1]=fingers(h[1]).replace(/<b>[23]<\/b> /,'');
const args=(o,k,f)=>{if(!o||typeof o[k]!=='function')return;const w=o[k];o[k]=function(...a){return w.apply(this,f(a))}};
if(typeof UI!=='undefined'){args(UI,'near',a=>a.map(fingers));args(UI,'toast',a=>a.map(fingers));args(UI,'name',a=>a.map(fingers));args(UI,'card',a=>{const c=a[0];if(c&&c.d)c.d=fingers(c.d);if(c&&c.b)c.b=fingers(c.b);return a});
 const bar=UI.bar;UI.bar=function(){const b=tools(),l=b?b.scrollLeft:0,s=this.sig,r=bar.apply(this,arguments);if(b&&this.sig!==s){b.scrollLeft=l;const on=b.querySelector('.slot.on');if(on&&b.scrollWidth>b.clientWidth+2&&(on.offsetLeft<b.scrollLeft||on.offsetLeft+on.offsetWidth>b.scrollLeft+b.clientWidth))centre()}return r};
 const set=UI.tabSettings;if(set)UI.tabSettings=function(p){const r=set.apply(this,arguments);for(const e of p.querySelectorAll('p.dim'))if(/WASD|local AI/i.test(e.textContent))e.remove();for(const b of p.querySelectorAll('button'))if(b.textContent==='Keys and controller')b.textContent='Controller';return r};
 const ctl=UI.tabControls;if(ctl)UI.tabControls=function(p){const r=ctl.apply(this,arguments);if(!H.classList.contains('phone'))return r;const g=p.querySelector('.ctp');if(g){g.firstChild.textContent='Controller. Connect it with Bluetooth, then press a button';for(const e of g.querySelectorAll('p'))e.remove();for(const b of g.querySelectorAll('button'))if(/keys/.test(b.textContent))b.remove()}return r}}
// words that are written on the pages themselves
const reword=n=>{const w=D.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode())if(/click|Any key|Left and right to move/i.test(t.data)){const s=fingers(t.data);if(s!==t.data)t.data=s}};
// making a person draws the whole page again at every choice: keep the place
const keep={};const watch=()=>{const m=$1('#menu');if(!m)return setTimeout(watch,60);let was='';
 m.addEventListener('scroll',e=>{const t=e.target;if(t.nodeType===1&&t!==m)keep[(UI.open||'maker')+[...t.parentElement.children].indexOf(t)+t.className]=t.scrollTop},true);
 new MutationObserver(l=>{const id=UI.open||'maker';if(l.some(q=>q.target===m)){if(id!==was){for(const k in keep)delete keep[k]}was=id;for(const t of m.querySelectorAll('.opts,.look,.settings,.page>div')){const k=id+[...t.parentElement.children].indexOf(t)+t.className;if(id==='maker'&&keep[k])t.scrollTop=keep[k]}const on=m.querySelector('.tabs .on');if(on&&on.parentElement.scrollWidth>on.parentElement.clientWidth)on.parentElement.scrollLeft=on.offsetLeft-on.parentElement.clientWidth/2+on.offsetWidth/2}if(l.some(q=>q.addedNodes.length)){const f=m.querySelector('.ftree'),c=f&&f.querySelector('.fcell.sel'),b=f&&f.parentElement;if(c&&b.scrollWidth>b.clientWidth+4&&!f.seen){f.seen=1;b.scrollLeft=c.offsetLeft+c.offsetWidth/2-b.clientWidth/2}}reword(m)}).observe(m,{childList:true,subtree:true});reword(m);
 for(const i of m.querySelectorAll('input:not([type])')){i.setAttribute('autocomplete','off')}};
watch();new MutationObserver(l=>{for(const q of l)for(const n of q.addedNodes)if(n.nodeType===1){if(n.id==='arc'||n.id==='wcook')reword(n);if(n.id==='tripskip')n.firstChild.textContent='Hold to skip'}}).observe(D.body,{childList:true});
size();put();
return{on:true,get walk(){return walk},get stick(){return st},get use(){return us},get act(){return actT},size,frame,fingers}})();
