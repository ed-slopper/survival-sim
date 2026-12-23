'use strict';
// ---------- the phone version: sharp picture, small sound, no local AI unless asked for. Loads just before main.js
const Phone=(()=>{const q=new URLSearchParams(location.search),touch=q.get('touch')==='1'||matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0;
// ---- the picture: true pixels of the screen, whole steps, about as much land as thumbs can use
if(touch){GL.dpr=Math.min(3,window.devicePixelRatio||1);GL.viewH=(W,H)=>W>H?236:Math.max(400,Math.min(520,H/W*268))}
// ---- the sound: effects and air each in one file, cut apart here. Silence that packing adds in front is cut away
const S=typeof Sound!=='undefined'?Sound:null;if(S&&window.POCKET){const M=POCKET.map,whole={};S.file=false;const load=f=>whole[f]=whole[f]||fetch(f).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
 S.get=async p=>{const[k,n]=p.split('/');if(k==='music'){try{const r=await fetch('m-'+n+'.mp3');return r.ok?await r.arrayBuffer():null}catch(e){return null}}const a=M[k]&&M[k][n];if(!a)return null;const b=await load(k+'.mp3');return b?b.slice(a[0],a[0]+a[1]):null};
 S.pack=async()=>null;for(const k in S.N)if(!M.fx[k+'_0'])delete S.N[k];if(!M.fx.vb_0)S.setVoice=()=>{};for(const m of S.MUS)S.whole[m]=1;
 const dec=S.decode;S.decode=async function(b){const d=await dec.call(this,b);if(!d||d.duration>30)return d;const c=d.getChannelData(0),n=c.length,mx=Math.min(n>>2,d.sampleRate*.09|0);let i=0,j=n;while(i<mx&&Math.abs(c[i])<.0012)i++;while(n-j<mx&&Math.abs(c[j-1])<.0006)j--;if(i+n-j<200)return d;try{const o=Juice.ac.createBuffer(1,j-i,d.sampleRate);o.getChannelData(0).set(c.subarray(i,j));return o}catch(e){return d}}}
// ---- the local AI: never on a phone, on a computer only when switched on in Settings (or ?ai=on)
const A={on:!touch&&(q.get('ai')==='on'||(()=>{try{return localStorage.getItem('oneplant.ai')==='1'}catch(e){return false}})())};
if(typeof Muse!=='undefined'){const f=Muse.find;Muse.find=async function(){if(A.on&&q.get('ai')!=='off')return f.call(this)};
 const t=UI.tabSettings;if(!touch&&t)UI.tabSettings=function(p){const r=t.apply(this,arguments),w=p.querySelector('.settings');if(w){const b=el('button','','Local AI: '+(A.on?'on':'off'));b.onclick=()=>{A.on=!A.on;try{localStorage.setItem('oneplant.ai',A.on?'1':'0')}catch(e){}b.textContent='Local AI: '+(A.on?'on':'off');if(A.on)Muse.find();else Muse.on=false};w.prepend(b)}return r}}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
// ---- how fast it should run
{const t=UI.tabSettings,g=(k,d)=>{try{return JSON.parse(localStorage.getItem('oneplant.speed')||'{}')[k]??d}catch(e){return d}},put=(k,v)=>{try{const o=JSON.parse(localStorage.getItem('oneplant.speed')||'{}');o[k]=v;localStorage.setItem('oneplant.speed',JSON.stringify(o))}catch(e){}};
 const ready=()=>{if(typeof Pace==='undefined')return;if(g('aim')!==undefined)Pace.setAim(g('aim'));if(g('self')!==undefined)Pace.setSelf(!!g('self'));if(g('meter'))Pace.setMeter(true)};setTimeout(ready,0);
 if(t)UI.tabSettings=function(p){const r=t.apply(this,arguments),w=p.querySelector('.settings');if(w&&typeof Pace!=='undefined'){const row=(k,d,L,f)=>{const i=()=>{const v=g(k,d),n=L.findIndex(q=>q[1]===v);return n<0?0:n},b=el('button','',L[i()][0]);b.onclick=()=>{const q=L[(i()+1)%L.length];put(k,q[1]);f(q[1]);b.textContent=q[0]};const z=[...w.children].find(c=>c.tagName==='BUTTON'&&!c.dataset.pace)||null;b.dataset.pace=1;w.insertBefore(b,z)};
  row('aim',60,[['Aim for: 60 a second',60],['Aim for: 30 a second',30],['Aim for: as fast as the screen',0]],v=>Pace.setAim(v));row('self',true,[['Adjusts itself: on',true],['Adjusts itself: off',false]],v=>Pace.setSelf(v));row('meter',false,[['Show the speed: off',false],['Show the speed: on',true]],v=>Pace.setMeter(v))}return r}}
// ---- a phone puts the page to sleep without asking
const save=()=>{try{if(Game.ready&&!Game.demo&&Game.save)Game.save()}catch(e){}};addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
let rz=0;const fit=()=>{clearTimeout(rz);rz=setTimeout(()=>GL.resize&&GL.gl!==null&&GL.cv&&GL.resize(),120)};if(window.visualViewport)visualViewport.addEventListener('resize',fit);addEventListener('orientationchange',fit);
const up=setInterval(()=>{const b=document.querySelector('#boot');if(!b)return clearInterval(up);if(Game.ready){b.style.opacity=0;b.style.pointerEvents='none';setTimeout(()=>b.remove(),700);clearInterval(up)}},150);
return{touch,ai:A}})();
