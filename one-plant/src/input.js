'use strict';
// ---------- hands. Any key can be moved, and a controller works. Everything else in the game goes on hearing the first set of keys
const Input=(()=>{
const ACTS=[['up','Walk up','w'],['left','Walk left','a'],['down','Walk down','s'],['right','Walk right','d'],['use','Use what you hold','f',1,'g'],['act','Open, talk, pick up','e',0,'f'],['jump','Jump',' '],['next','Next tool','q',1],['seeds','Choose a seed','c',1],['same','Take seeds of the plant you point at','v',1],['bag','Bag','i',1,'e'],['book','Journal','tab'],['slow','Walk slowly','shift'],['turn','Turn a vine','r'],['take','Take a helper out','x']];
const PADS=[['Left stick','Walk'],['Right stick','Point'],['A','Use what you hold'],['X','Open, talk, pick up'],['B','Back'],['Y','Bag'],['LB and RB','Change tool'],['RT','Choose a seed'],['LT','Walk slowly'],['Left stick pressed','Jump'],['View','Journal'],['Menu','Settings']];
let B={},wait=null,pad=false,down=null;const def=()=>Object.fromEntries(ACTS.map(a=>[a[0],a[4]||a[2]]));
// v 2: F touches things and E is the bag. Who had moved other keys keeps those
try{const o=JSON.parse(localStorage.getItem('oneplant.keys')||'{}');if(o.v!==2)for(const[n,k]of[['use','f'],['act','e'],['bag','i']])if(o[n]===k)delete o[n];B={...def(),...o,v:2};if(new Set(ACTS.map(a=>B[a[0]])).size<ACTS.length)B={...def(),v:2}}catch(e){B=def()}
const keep=()=>{try{localStorage.setItem('oneplant.keys',JSON.stringify(B))}catch(e){}};
const NM={' ':'Space',arrowup:'Up arrow',arrowdown:'Down arrow',arrowleft:'Left arrow',arrowright:'Right arrow',shift:'Shift',control:'Ctrl',tab:'Tab',enter:'Enter',alt:'Alt',capslock:'Caps Lock',backspace:'Backspace'};
const nameOf=k=>NM[k]||(k.length>1?k[0].toUpperCase()+k.slice(1):k.toUpperCase());
const key=(type,k)=>dispatchEvent(new KeyboardEvent(type,{key:k,bubbles:true,cancelable:true}));
const ms=(type,button=0)=>dispatchEvent(new MouseEvent(type,{button,clientX:mouse.x,clientY:mouse.y,bubbles:true}));
const playing=()=>typeof Game!=='undefined'&&Game.ready&&!Game.demo&&!Game.paused&&!UI.open&&!document.querySelector('.maker');
const bag=()=>{if(typeof Game==='undefined'||!Game.ready||Game.demo||Game.paused||document.querySelector('.maker'))return;UI.untalk();UI.menu(UI.open?null:'Bag')};
const next=d=>typeof Belt!=='undefined'?Belt.roll(d*100):dispatchEvent(new WheelEvent('wheel',{deltaY:d}));
const special=(n,on)=>{if(n==='bag'){if(on)bag()}else if(n==='seeds'){if(on&&playing()){G.tool='seed';Pouch.toggle();UI.sig='';UI.bar()}}else if(n==='same'){if(on&&playing())Pouch.same()}else if(n==='next'){if(on&&playing())next(1)}else if(n==='use'){if(on){if(playing()&&!UI.talking)ahead();if(playing()||UI.talking)ms('mousedown')}else ms('mouseup')}};
const typing=e=>e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName||'')&&e.target.type!=='range';
const held={};
const hear=e=>{if(!e.isTrusted&&!e.testKey)return;const k=(e.key||'').toLowerCase(),on=e.type==='keydown';if(!k)return;
 if(wait){e.preventDefault();e.stopImmediatePropagation();if(on){const w=wait;wait=null;w(k)}return}
 if(typing(e)||e.ctrlKey&&k!=='control'||e.metaKey)return;pad=false;
 // letting go is told to whatever the key meant when it went down
 const a=on?ACTS.find(q=>B[q[0]]===k):held[k];if(on)held[k]=a;else delete held[k];
 if(!a){if(ACTS.some(q=>q[2]===k&&!q[3])){e.stopImmediatePropagation();if(k==='tab')e.preventDefault()}return}
 if(a[3]){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)special(a[0],on);return}
 if(a[2]===k)return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)key(e.type,a[2])};
addEventListener('keydown',hear,true);addEventListener('keyup',hear,true);
let seen=null;addEventListener('mousemove',e=>{if(e.isTrusted&&(e.movementX||e.movementY)){pad=false;const m=typeof G!=='undefined'&&G.me;seen=m?[m.x,m.y]:null}},true);
// who has walked on since the mouse last moved is not pointing with it
const ahead=()=>{const m=G.me;if(m&&!(seen&&Math.hypot(m.x-seen[0],m.y-seen[1])<1.2)){aim=null;at=0;point(0,0)}};
addEventListener('keydown',e=>{if(e.repeat||e.key!=='Enter')return;const s=document.querySelector('.story:not(.out)'),g=document.querySelector('.maker .go');if(s){s.click();e.preventDefault()}else if(g){g.click();e.preventDefault()}});
// ---- a controller
const I={ax:0,ay:0,get pad(){return pad},ACTS,PADS,nameOf,get binds(){return B},
 label:n=>nameOf(B[n]),
 set(n,k){if(k==='escape')return false;const o=ACTS.find(a=>a[0]!==n&&B[a[0]]===k);if(o)B[o[0]]=B[n];else if(/^[1-9]$/.test(k)||k==='j')return false;B[n]=k;keep();return true},
 reset(){B={...def(),v:2};keep()},listen(f){wait=f},cancel(){wait=null}};
const was={};let sel=null,rep=0,aim=null,at=0,kd={};
const vis=e=>{const r=e.getBoundingClientRect();return r.width>3&&r.height>3&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).pointerEvents!=='none'};
// everything on the open page that can be pressed
const root=()=>{const q=s=>{const e=document.querySelector(s);return e&&vis(e)?e:null};return q('#tripask')||q('#menu.show')||(UI.open==='cook'&&q('#wcook'))||(UI.talking&&q('#talk button')&&q('#talk'))||q('#pouch.show')||(q('#tray.show'))};
const list=r=>[...r.querySelectorAll('*')].filter(e=>(e.tagName==='BUTTON'||e.tagName==='INPUT'||e.onmousedown||e.onclick)&&!e.classList.contains('page')&&vis(e));
const mark=e=>{if(sel&&sel!==e)sel.classList.remove('padsel');sel=e;if(e){e.classList.add('padsel');e.scrollIntoView&&e.scrollIntoView({block:'nearest'})}};
const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
const go=(r,dx,dy)=>{const L=list(r);if(!L.length)return;if(!sel||!L.includes(sel)){mark(L.find(e=>e.classList.contains('go'))||L.find(e=>!e.closest('.tabs'))||L[0]);return}if(sel.type==='range'&&dx){sel.value=+sel.value+dx*5;sel.oninput&&sel.oninput();return}const[x,y]=mid(sel);let b=null,bd=1e9;for(const e of L){if(e===sel)continue;const[X,Y]=mid(e),f=(X-x)*dx+(Y-y)*dy,s=Math.abs((X-x)*dy)+Math.abs((Y-y)*dx);if(f<4)continue;const d=f+s*2.4;if(d<bd){bd=d;b=e}}if(b)mark(b)};
const press=()=>{if(!sel||!sel.isConnected)return;const e=sel,[x,y]=mid(e),o={bubbles:true,cancelable:true,clientX:x,clientY:y},t=e.textContent,P=list(root()||document.body),n=P.indexOf(e);if(e.type==='text'){e.focus();return}e.dispatchEvent(new MouseEvent('mousedown',o));if(e.isConnected){e.dispatchEvent(new MouseEvent('mouseup',o));e.click()}
 // the page often draws itself again: stay on the same button
 const r=root();if(!e.isConnected&&r){const L=list(r);mark(L.find(q=>q.textContent===t&&t&&L.indexOf(q)===n)||L[n]||L[0]||null)}};
const tab=d=>{const T=[...document.querySelectorAll('#menu.show .tabs button:not(.x)')];if(!T.length)return;const i=T.findIndex(b=>b.classList.contains('on'));T[(i+d+T.length)%T.length].dispatchEvent(new MouseEvent('mousedown',{bubbles:true}));mark(null)};
const hold=(k,on)=>{if(!!kd[k]===on)return;kd[k]=on;key(on?'keydown':'keyup',k)};
const clear=()=>{for(const k in kd)if(kd[k])hold(k,false)};
// the hand points one step ahead, and prefers a thing to bare ground
const point=(rx,ry)=>{const m=G.me;if(!m||!Game.cam)return;const l=L(),far=Math.hypot(rx,ry)>.3,a=m.aim===undefined?Math.PI/2:m.aim,c=Math.cos(a),s=Math.sin(a);if(far)aim=[rx*3.4,ry*3];else if(at--<=0||!aim){at=5;aim=null;for(const d of[.7,1.2,1.7])for(const q of[0,.45,-.45]){const wx=m.x+Math.cos(a+q)*d,wy=m.y-.2+Math.sin(a+q)*d;if(!aim&&l.in(wx,wy)){let T=null;try{T=Game.thing({x:Math.floor(wx),y:Math.floor(wy),i:l.I(wx,wy),wx,wy})}catch(e){}if(T)aim=[wx-m.x,wy-m.y]}}if(!aim)aim=[c*1.05,-.25+s*1.05]}
 const k=GL.scale;mouse.x=GL.sx((m.x+aim[0])*TS-Game.cam[0]);mouse.y=GL.sy((m.y+aim[1])*TS-Game.cam[1]);mouse.moved=performance.now()};
I.poll=(P=[...(navigator.getGamepads?navigator.getGamepads():[])].find(p=>p&&p.connected))=>{I.ax=I.ay=0;if(!P){if(pad){pad=false;clear();mark(null)}return}
 const b=i=>!!(P.buttons[i]&&(P.buttons[i].pressed||P.buttons[i].value>.5)),d=(x,y)=>{const n=Math.hypot(x,y),z=.22;return n<z?[0,0]:[x/n*Math.min(1,(n-z)/(1-z)),y/n*Math.min(1,(n-z)/(1-z))]};let[x,y]=d(P.axes[0]||0,P.axes[1]||0);const[rx,ry]=d(P.axes[2]||0,P.axes[3]||0);if(b(14))x=-1;if(b(15))x=1;if(b(12))y=-1;if(b(13))y=1;
 const now={},hit={};let any=x||y||rx||ry;for(let i=0;i<17;i++){now[i]=b(i);hit[i]=now[i]&&!was[i];any=any||now[i]}const up=i=>was[i]&&!now[i];if(any)pad=true;const done=()=>Object.assign(was,now);if(!pad)return done();
 if(typeof Game==='undefined'||!Game.ready&&!document.querySelector('.maker'))return done();if(Juice.wake&&any)Juice.wake();
 const st=document.querySelector('.story:not(.out)');if(st){if(hit[0])st.click();return done()}
 if(wait){if(hit[1]){const w=wait;wait=null;w('escape')}return done()}
 const r=root();if(r){clear();mouse.down=false;const X=Math.abs(x)>.5&&Math.abs(x)>=Math.abs(y)?Math.sign(x):0,Y=!X&&Math.abs(y)>.5?Math.sign(y):0,t=performance.now();if(r.id==='pouch'){if(!X&&!Y)rep=0;else if(t>rep){rep=t+(rep?140:320);X?Pouch.step(X):Pouch.strain(Y)}if(hit[0]||hit[1]||hit[7])Pouch.close();return done()}if(!sel||!sel.isConnected||!r.contains(sel))go(r,0,0);if(!X&&!Y)rep=0;else if(t>rep){rep=t+(rep?130:320);go(r,X,Y)}
  if(hit[0])press();if(hit[4])tab(-1);if(hit[5])tab(1);if((hit[1]||hit[3]||hit[9]||hit[8])&&!document.querySelector('.maker')&&r.id!=='tripask'){mark(null);if(r.id==='tray')UI.tray(false);else if(r.id==='pouch')Pouch.close();else key('keydown','escape'),key('keyup','escape')}return done()}
 mark(null);
 if(Game.paused){hold('a',x<-.4);hold('d',x>.4);hold('w',y<-.4);hold('s',y>.4);hold(' ',now[0]);if(hit[1]){key('keydown','escape');key('keyup','escape')}return done()}
 if(kd[' '])clear();if(kd.a||kd.d||kd.w||kd.s)clear();I.ax=x;I.ay=y;
 if(UI.talking){if(hit[0]||hit[1]||hit[2]){UI.untalk()}return done()}
 if(!Game.busy)point(rx,ry);if(hit[0])ms('mousedown');if(up(0))ms('mouseup');if(hit[2])ms('mousedown',2);if(hit[3])bag();if(hit[7])special('seeds',1);if(hit[4])next(-1);if(hit[5])next(1);hold('shift',now[6]);if(hit[10])key('keydown',' '),key('keyup',' ');if(hit[8])key('keydown','tab'),key('keyup','tab');if(hit[9])key('keydown','escape'),key('keyup','escape');done()};
const loop=()=>{try{I.poll()}catch(e){console.warn(e)}requestAnimationFrame(loop)};requestAnimationFrame(loop);
return I})();
