'use strict';
// ---------- up in the stars. The game opens there: the name on its patch of cloth, then the look goes down, past the last hills, to where you stand.
// The same way up and down again whenever the garden has earned a new name (title.js), and the main menu hangs there too.
// Simple on purpose: one scene for all names. SHOW[k] is the place for what one name shall have of its own: {draw(x,W,H,t,h)} is called over the stars
const Sky=(()=>{
const SHOW={},DOWN=3.6,UP=2.8,TAIL=.42;
let on='',t=0,h=1,k=0,then=null,root=null,cv=null,x=null,pic=null,box=null,st=[],P=3,W=0,H=0,L_=0,veil=0,leave=0,sure=0,mine=null;
const src=k=>'ui/mix/title'+(k<Title.STEPS.length-1?'_'+k:'')+'.png',ease=u=>u*u*u*(u*(u*6-15)+10),g=()=>document.querySelector('#g');
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
// from the top of the night down to the dust over the ground
const NIGHT=['#0a0815','#0d0a1b','#120d24','#19112d','#241637','#331d42','#4a274c','#6b344f','#94484a','#bd6844','#d98f50','#e9b473'];
function size(){const p=Math.max(2,Math.round(innerHeight/250)),w=Math.ceil(innerWidth/p),q=Math.ceil(innerHeight/p);if(p===P&&w===W&&q===H&&pic)return;P=p;W=w;H=q;cv.width=W;cv.height=H;L_=Math.round(H*1.7);const T=Math.round(H*TAIL),tall=L_+T;
 pic=document.createElement('canvas');pic.width=W;pic.height=tall;const c=pic.getContext('2d'),im=c.createImageData(W,tall),d=im.data,late=G.hour<5.5||G.hour>19.5?1:0,C=NIGHT.map((q,i)=>hex(q).map((v,n)=>late?v*(1-i*.052)*[.86,.86,1][n]:v)),R=(X,s,a)=>vnoise(X/s+a*31,a*7)*1;
 const ridge=[0,1,2].map(n=>{const o=[];let y=0;for(let X=0;X<W;X++){const f=[70,44,26][n],v=vnoise(X/f+n*19,n*5+2),m=v>.62?1:v>.5?(v-.5)/.12:0;y=L_-[30,15,3][n]*H/250-m*[34,26,15][n]*H/250-vnoise(X/5+n*3,n)*4;o.push(y)}return o});
 for(let y=0;y<tall;y++)for(let X=0;X<W;X++){const b=B4[(y&3)*4+(X&3)],i=(y*W+X)*4;let u=y/L_,q=u<.62?u/.62*3.2:3.2+Math.pow((u-.62)/.38,1.25)*7.8,c_=C[Math.min(C.length-1,Math.max(0,Math.floor(q+b)))],a=255;
  for(let n=0;n<3;n++)if(y>=ridge[n][X]){const e=(y-ridge[n][X])/(H*.3);c_=C[Math.min(7,Math.floor([5,4,3][n]+Math.min(1.9,e*[2.2,1.8,1][n])+b*.9))];if(y-ridge[n][X]<1.4&&n<2)c_=C[8-n]}
  if(y>L_){const e=(y-L_)/T,w=vnoise(X/38,y/9)*.45+vnoise(X/13,y/5)*.2;a=e+w-.12<b*.75+.12?255:0;c_=C[(e*2+b>1.3)?10:11]}
  d[i]=c_[0];d[i+1]=c_[1];d[i+2]=c_[2];d[i+3]=a}
 c.putImageData(im,0,0);
 const r=new Rng(41);st=[];const COL=['#fff6e0','#ffe6b8','#cfd8ff','#f3c9d8','#fffdf4'];
 for(let i=0;i<W*H/330;i++){const X=r.int(W),y=Math.pow(r.next(),1.15)*L_*.8;st.push([X,y,r.next(),COL[r.int(5)],r.next()<.05?2:0])}
 // a pale band across, only dust-fine
 for(let i=0;i<W*H/150;i++){const u=r.next(),s=(r.next()+r.next()+r.next()-1.5)*H*.2;st.push([Math.floor(u*W),H*.72-u*H*.5+s,.12+r.next()*.2,COL[r.int(3)],0])}}
function paint(){size();const y0=Math.round(-(1-h)*(L_+H*TAIL));x.clearRect(0,0,W,H);x.drawImage(pic,0,y0);const T=performance.now()/1000;
 for(const s of st){const y=Math.round(s[1]+y0*.9);if(y<0||y>=H)continue;const a=s[2]<.35&&!s[4]?s[2]:.35+.65*Math.abs(Math.sin(T*(.25+s[2]*.5)+s[2]*40));x.globalAlpha=a*Math.min(1,Math.max(0,(L_*.86-s[1])/(L_*.25)));x.fillStyle=s[3];x.fillRect(s[0],y,1,1);if(s[4]){x.globalAlpha*=.45;x.fillRect(s[0]-1,y,3,1);x.fillRect(s[0],y-1,1,3)}}
 x.globalAlpha=1;if(SHOW[k]&&SHOW[k].draw)SHOW[k].draw(x,W,H,t,h);
 if(veil>0){x.globalAlpha=veil;x.fillStyle='#07050d';x.fillRect(0,0,W,H);x.globalAlpha=1}
 g().style.transform=h>0?'translateY('+Math.max(0,(y0+L_)*P)+'px)':''}
function put(o){const im=box.querySelector('img');im.style.opacity=o;im.style.transform='translateY('+Math.round(-(1-h)*L_*.9)*P+'px)'}
function fit(){const im=box.querySelector('img'),z=Math.max(1,Math.floor(Math.min(innerWidth*.62/143,innerHeight*.5/112)));im.style.width=143*z+'px'}
function make(rk){if(!root){root=el('div','');root.id='stars';cv=el('canvas','');x=cv.getContext('2d');box=el('div','name');root.append(cv,box);for(const e of['mousedown','pointerdown','mouseup','wheel','mousemove','contextmenu','touchstart'])root.addEventListener(e,q=>{q.stopPropagation();if(e==='contextmenu')q.preventDefault()});root.addEventListener('click',e=>{e.stopPropagation();if(!e.target.closest('button'))hurry()});document.body.append(root);document.body.classList.add('instars');addEventListener('keydown',key,true);addEventListener('resize',fit)}
 k=clamp(rk|0,0,Title.STEPS.length-1);box.innerHTML='';const im=el('img','');im.alt=Title.STEPS[k][0];im.src=src(k);im.style.opacity=0;box.append(im);fit();W=0;for(const q in keys)keys[q]=0;mouse.down=false;Input.ax=Input.ay=0;Game.paused=true;t=0;leave=0;sure=0}
function gone(){on='';h=0;g().style.transform='';if(root)root.remove();root=null;document.body.classList.remove('instars');removeEventListener('keydown',key,true);removeEventListener('resize',fit);Game.paused=false;const f=then;then=null;f&&f()}
const can=()=>!window.NO_SKY&&!!G.land&&!!G.me&&!Game.demo;
// the start: out of the dark into the stars, the name, and down
function open(rk,f){if(!can())return f&&f();then=f||null;make(rk);on='name';h=1;veil=1;Game.fd=null;Game.fade=0}
// up from where you stand, the name, and down again
function rise(rk,f){if(!can())return f&&f();then=f||null;make(rk);on='up';h=0;veil=0}
// the main menu. up: come from the garden, otherwise out of the dark
function menu(up){if(!can())return;make(Title.rank());then=null;if(up){on='up';h=0;veil=0;leave=1}else{on='menu';h=1;veil=1;Game.fd=null;Game.fade=0;list()}}
function list(){on='menu';const o=el('div','way'),b=(n,f)=>{const q=el('button','',n);q.onclick=e=>{e.stopPropagation();f(q)};o.append(q);return q};b('Continue',down);/* the helper that keeps the games may answer a little later */mine=b('My games',()=>Saves.show());b('New game',q=>{if(sure)return Game.wipe();sure=1;q.textContent=typeof Saves!=='undefined'&&Saves.on?'This one is kept. Click again':'Erase this one? Click again'});box.append(o)}
const down=()=>{on='down';t=0;const o=box.querySelector('.way');if(o){o.classList.add('out');o.style.pointerEvents='none'}};
function hurry(){if(on==='name'&&t>.3)down();else if(on==='up'){t=UP}else if(on==='down')t=Math.max(t,DOWN-.5)}
function key(e){if(document.querySelector('#saves'))return;if(e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.key))return;if(on==='menu'){if(e.key.toLowerCase()==='l')return;if(e.target&&e.target.closest&&e.target.closest('#stars button')&&(e.key==='Enter'||e.key===' '))return e.stopImmediatePropagation();if(e.key==='Tab')return e.stopImmediatePropagation();if(e.key==='Enter'&&!e.repeat)down()}else if(!e.repeat)hurry();e.preventDefault();e.stopImmediatePropagation()}
function tick(dt){if(!on)return;if(!document.querySelector('#saves'))Game.paused=true;t+=dt;veil=Math.max(0,veil-dt/1.4);
 if(on==='up'){h=ease(Math.min(1,t/UP));if(t>=UP){h=1;t=0;if(leave)list();else on='name'}paint();return}
 if(on==='menu'){if(mine)mine.style.display=typeof Saves!=='undefined'&&Saves.on?'':'none';put(Math.min(1,t/1.6));paint();return}
 if(on==='name'){h=1;put(Math.min(1,Math.max(0,(t-.7)/1.6)));paint();if(t>5)down();return}
 h=1-ease(Math.min(1,t/DOWN));const im=box.querySelector('img');put(Math.min(+im.style.opacity||0,Math.max(0,1-(t-DOWN*.3)/(DOWN*.18))));paint();if(t>=DOWN)gone()}
const frame=Game.frame;Game.frame=function(dt){const r=frame.apply(this,arguments);if(first)begun();tick(dt);return r};
// a new person: straight to the stars, without a word
const fresh=Game.fresh,story=Game.story;let born=false;
Game.story=function(a,done){if(!born)return story.apply(this,arguments);done&&done()};
Game.fresh=function(){if(window.NO_SKY)return fresh.apply(this,arguments);born=true;try{return fresh.apply(this,arguments)}finally{born=false;open(0)}};
// a garden that was kept: the main menu first, unless one was just picked from the list
let first=true;function begun(){if(!first||!Game.ready)return;first=false;let go=0;try{go=sessionStorage.getItem('oneplant.go');sessionStorage.removeItem('oneplant.go')}catch(e){}if(can()&&!on)go?open(Title.rank()):menu()}
async function exit(){UI.menu(null);Game.save();menu(1);if(typeof Saves!=='undefined'&&Saves.on)try{await Saves.safe()}catch(e){}}
// it stands beside the page, never on it
function seat(){const d=document.querySelector('#emb'),p=document.querySelector('#menu>.page');if(!d||!p)return;d.style.left='';if(innerWidth>1100)d.style.left=Math.max(8,p.getBoundingClientRect().left-d.offsetWidth-22)+'px'}addEventListener('resize',seat);
// ---- the name in the menu, on the left, and under it the way out
const tab=UI.menu;UI.menu=function(){const r=tab.apply(this,arguments),m=document.querySelector('#menu');if(this.open&&m&&!Game.demo){const d=el('div',''),im=el('img',''),b=el('button','','Save and exit to main menu');d.id='emb';im.src=src(Title.rank());im.alt=Title.STEPS[Title.rank()][0];b.onmousedown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();exit()};d.append(im,b);m.append(d);seat()}return r};
document.head.append(Object.assign(document.createElement('style'),{textContent:
'#stars{position:fixed;inset:0;z-index:65;overflow:hidden;cursor:default;user-select:none}#stars>canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}'+
'#stars .name{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5vh}#stars img{image-rendering:pixelated;pointer-events:none}'+
'#stars .way{display:flex;flex-direction:column;align-items:center;gap:.5em;min-height:9em;animation:way 1.2s 1.4s both;transition:opacity .4s}#stars .way.out{opacity:0;animation:none}@keyframes way{from{opacity:0}to{opacity:1}}'+
'html #stars .way button{all:unset;cursor:pointer;font:700 clamp(20px,3.4vh,34px)/1.25 var(--head,serif);color:#e9d6ac;text-shadow:0 2px 0 #1a0f22;padding:.05em .7em}html #stars .way button:is(:hover,:focus-visible){color:#fff6da}'+
'body.instars #ui,body.instars #deed,body.instars #dev,body.instars #devsign,body.instars #svopen{visibility:hidden}body.instars{background:#07050d}'+
'#emb{position:absolute;left:14px;width:clamp(150px,15vw,286px);top:50%;transform:translateY(-50%);display:grid;gap:14px;justify-items:center}#emb img{width:100%;image-rendering:pixelated}html #emb button{width:100%;box-sizing:border-box;white-space:normal;text-align:center;line-height:1.15}'+
'@media(min-width:1101px){#menu.show:has(#emb){padding-left:196px}}#menu:has(#emb)::after{display:none!important}'+
'@media(max-width:1100px){#emb{left:0;right:0;top:auto;bottom:6px;transform:none;width:auto;display:flex;justify-content:center;align-items:center;gap:10px}#emb img{width:auto;height:min(58px,9vh)}html #emb button{width:auto}}'}));
return{open,rise,menu,exit,go:()=>on==='menu'&&down(),SHOW,skip(){if(on){then=null;gone()}},get on(){return on},get h(){return h}}})();
