'use strict';
// ---------- saves. Only for building the game, not for the finished one: every playthrough gets a folder of its own in my-saves, with a picture of each save.
// It works when the game was opened with PLAY One Plant (play.ps1 writes the files). Opened any other way there is no sign of it.
// now.json is where a playthrough stands, the other files are moments one can go back to: one each morning, one every ten minutes of play, one before going back in time
const Saves=(()=>{
const EVERY=600,PW=480,H={'X-One-Plant':'1'};let on=false,ver='',day=0,last=0,root=null,busy=0,was=false,chain=Promise.resolve(true),shots=[],soon=0;
const two=n=>String(n).padStart(2,'0'),stamp=(d=new Date())=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())+' '+two(d.getHours())+'.'+two(d.getMinutes())+'.'+two(d.getSeconds());
const list=async()=>{const r=await fetch('/saves/list',{headers:H,cache:'no-store'});if(!r.ok)throw Error(r.status);return r.json()};
// one after the other, so that a late one never lands on top of a newer one. True when all of it arrived
const put=(run,file,body)=>chain=chain.then(async ok=>{try{const r=await fetch('/saves/put?run='+encodeURIComponent(run)+'&file='+encodeURIComponent(file),{method:'POST',headers:H,body});return r.ok}catch(e){return false}});
const url=(run,file,t)=>'/my-saves/'+encodeURIComponent(run)+'/'+encodeURIComponent(file)+(t?'?t='+t:'');
const text=()=>{try{return localStorage.getItem('oneplant')}catch(e){return null}};
const naming=()=>{const n=String(G.look&&G.look.name||'').replace(/[^A-Za-z0-9 _-]/g,'').trim();return stamp()+(n?' '+n:'')};
const info=()=>JSON.stringify({name:G.look&&G.look.name||'',day:G.day,plants:G.lands.reduce((a,l)=>a+(l.pop||0),0),ver,at:Date.now()});
// the picture is taken from the screen as soon as there is something to see, not in the dark of a night
const picture=f=>{shots=shots.filter(s=>s.file!==f);shots.push({run:G.run,file:f})};
function snap(){if(!shots.length||Game.fade>.05||Space.dim>.05||Game.busy)return;const take=shots;shots=[];const s=GL.cv,c=document.createElement('canvas');c.width=PW;c.height=Math.round(PW*9/16);const k=Math.max(c.width/s.width,c.height/s.height),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,(c.width-s.width*k)/2,(c.height-s.height*k)/2,s.width*k,s.height*k);
 return new Promise(r=>c.toBlob(b=>{if(b)for(const t of take)put(t.run,t.file,b);r()},'image/jpeg',.82))}
function keep(point){const t=text();if(!on||!t||!G.run)return;put(G.run,'now.json',t);put(G.run,'info.json',info());picture('now.jpg');
 if(point||day!==G.day||G.time-last>EVERY||G.time<last){day=G.day;last=G.time;const f=stamp()+' day '+G.day+(ver?' v'+ver:'');put(G.run,f+'.json',t);picture(f+'.jpg')}}
const save=Game.save;Game.save=function(){if(this.demo||!G.land||!on)return save.apply(this,arguments);let first=0;if(!G.run){G.run=naming();first=1}G.ver=ver;const r=save.apply(this,arguments);keep(first);return r};
const draw=Game.draw;Game.draw=function(){const r=draw.apply(this,arguments);if(on&&!this.demo)snap();return r};
// all of the open game is safe in its folder: true
async function safe(point){if(Game.demo||!G.land)return true;Game.save();if(point)keep(1);const p=shots.length&&!Game.busy&&(Game.draw(),0);shots=[];await new Promise(r=>setTimeout(r,120));let c;const run=G.run,ok=put(run,'info.json',info());do{c=chain;await c}while(c!==chain);return ok}
async function open(run,file){if(busy)return;busy=1;const q=text(),dm=Game.demo;try{
 if(G.run===run&&file==='now.json'&&!Game.demo){close();if(typeof Sky!=='undefined'&&Sky.on==='menu')Sky.go();return}
 const r=await fetch(url(run,file,Date.now()),{cache:'no-store'});if(!r.ok)throw 0;const o=JSON.parse(await r.text());if(!o.lands||!o.lands.length)throw 0;o.run=run;
 if(!await safe(G.run===run))return say_('The game you are in could not be saved, so nothing was changed');
 const S=localStorage,t=JSON.stringify(o);S.removeItem('oneplant.prev');S.removeItem('oneplant.broken');Game.demo=true;S.setItem('oneplant',t);try{sessionStorage.setItem('oneplant.go','1')}catch(e){}location.href=away()}
 catch(e){Game.demo=dm;try{if(q&&text()!==q)localStorage.setItem('oneplant',q)}catch(x){}say_('This one would not open. Nothing was changed')}finally{busy=0}}
const away=()=>{const u=new URL(location.href);u.searchParams.delete('new');u.searchParams.set('at',Date.now());return u.href};
const wipe=Game.wipe;Game.wipe=async function(){if(!on)return wipe.call(this);if(busy)return;busy=1;const ok=await safe();busy=0;if(!ok)return say('This game could not be saved, so no new one was started');try{sessionStorage.setItem('oneplant.fresh','1')}catch(e){}wipe.call(this)};
// ---- the page
const say_=t=>{const p=root&&root.querySelector('.svsay');if(p)p.textContent=t;else say(t)};
const when=t=>{const d=new Date(t),n=new Date(),a=new Date(n);a.setDate(n.getDate()-1);const h=two(d.getHours())+':'+two(d.getMinutes());return(d.toDateString()===n.toDateString()?'Today':d.toDateString()===a.toDateString()?'Yesterday':d.toLocaleDateString('en-GB',{day:'numeric',month:'long'}))+', '+h};
const vname=v=>v?(/^\d/.test(v)?'dev 1.':'')+v:'Older version';
function card(pic,title,lines,v,go,here){const c=el('div','svcard'+(here?' here':'')),b=el('button','svpic');if(pic){const i=el('img');i.loading='lazy';i.alt='';i.src=pic;i.onerror=()=>i.remove();b.append(i)}b.setAttribute('aria-label','Load '+title);b.onclick=go;c.append(b,el('b','',esc(title)));for(const l of lines)c.append(el('span','',esc(l)));c.append(el('span','svver'+(v===ver?'':' old'),esc(vname(v))));if(here)c.append(el('i','svhere','Playing now'));return c}
const has=(r,f)=>r.files.find(q=>q.n===f);
function page(L,run){root.innerHTML='';const h=el('div','svhead'),x=el('button','svx','×');x.setAttribute('aria-label','Close');x.onclick=close;const g=el('div','svgrid');
 const now=el('div','svnow',ver?'This game is '+esc(vname(ver))+(L.date?', '+new Date(L.date+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):''):'This version has no number');
 if(run){const R=L.runs.find(r=>r.id===run),I=R.info||{},b=el('button','svback','Back');b.onclick=()=>page(L);h.append(b,el('h2','',esc(I.name||'No name')+': go back in time'));
  for(const f of R.files.filter(f=>/ day \d+.*\.json$/.test(f.n)).sort((a,b)=>a.n<b.n?1:-1)){const m=f.n.match(/ day (\d+)(?: v([^ ]+))?\.json$/),p=f.n.replace(/json$/,'jpg'),j=has(R,p);g.append(card(j&&url(run,p,j.t),'Day '+(m?m[1]:'?'),[when(f.t)],m&&m[2]||'',()=>open(run,f.n)))}
  if(!g.children.length)g.append(el('p','','Nothing here yet. A moment is kept each morning and every ten minutes.'))}
 else{h.append(el('h2','','My games'));const n=el('button','svnew','Start a new game');n.onclick=()=>{if(document.querySelector('.maker'))return close();Game.wipe()};h.append(n);
  for(const R of L.runs.filter(r=>has(r,'now.json')).sort((a,b)=>has(b,'now.json').t-has(a,'now.json').t)){const I=R.info||{},f=has(R,'now.json'),j=has(R,'now.jpg'),k=R.files.filter(f=>/ day \d+.*\.json$/.test(f.n)).length,here=!Game.demo&&G.run===R.id,c=card(j&&url(R.id,'now.jpg',j.t),I.name||'No name',['Day '+(I.day||'?')+', '+(I.plants||0)+(I.plants===1?' plant':' plants'),when(f.t)],I.ver||'',()=>open(R.id,'now.json'),here);
   if(k){const b=el('button','svtime','Go back in time ('+k+')');b.onclick=()=>page(L,R.id);c.append(b)}g.append(c)}
  if(!g.children.length)g.append(el('p','','No saved games yet.'))}
 h.append(x);root.append(now,h,el('div','svsay'),g);root.scrollTop=0}
const typed=e=>{e.stopImmediatePropagation();if(e.type==='keydown'&&(e.key==='Escape'||e.key.toLowerCase()==='l')&&!e.repeat){e.preventDefault();close()}};
async function show(){if(!on||root||busy)return;busy=1;try{if(!Game.demo&&G.land&&!Game.busy)await safe();const L=await list();if(UI.open&&!document.querySelector('.maker'))UI.menu(null);was=Game.paused;Game.paused=true;for(const k in keys)keys[k]=0;root=el('div','');root.id='saves';for(const t of['mousedown','mouseup','click','wheel','pointerdown','mousemove'])root.addEventListener(t,e=>e.stopPropagation());addEventListener('keydown',typed,true);document.body.append(root);page(L)}catch(e){say('The saved games cannot be reached. Is the One Plant window still open?')}finally{busy=0}}
function close(){if(!root)return;root.remove();root=null;removeEventListener('keydown',typed,true);Game.paused=was}
addEventListener('keydown',e=>{if(!on||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!=='l'||/^(INPUT|TEXTAREA)$/.test(e.target&&e.target.tagName)||Game.busy||document.querySelector('.story:not(.out)'))return;e.preventDefault();show()});
const tab=UI.tabSettings;UI.tabSettings=function(p){const r=tab.apply(this,arguments);if(on){const w=p.querySelector('.settings'),b=el('button','','My games (L)');b.onclick=show;w&&w.prepend(b)}else{const w=p.querySelector('.settings'),a=el('button','','Load a save file'),b=el('button','','Save to a file');a.onclick=()=>fromFile(a);b.onclick=toFile;w&&w.prepend(b,a)}return r};
// ---- where nobody writes files (online, or the page opened by itself): a game goes into one file and comes out of one, so it can move from place to place
function toFile(){if(Game.demo||!G.land)return;Game.save();const t=text();if(!t)return;const a=el('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=((G.look&&G.look.name||'').replace(/[^A-Za-z0-9 _-]/g,'').trim()||'garden')+' day '+G.day+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}
// b: the button that was pressed. If a game is here already it asks once more
function fromFile(b,no){const has_=!!text();if(has_&&b&&!b.sure){b.sure=1;b.textContent='The game here will be replaced. Click again';return}const f=el('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{if(!f.files[0])return;const q=text(),dm=Game.demo,bad=()=>{Game.demo=dm;if(b)b.textContent='That is not a saved game. Try another file';else say('That is not a saved game')};let o;try{o=JSON.parse(await f.files[0].text());if(typeof o.oneplant==='string')o=JSON.parse(o.oneplant);if(!o||!Array.isArray(o.lands)||!o.lands.length||!o.lands[0].live||!Array.isArray(o.species))throw 0}catch(e){return bad()}
 try{const S=localStorage;Game.demo=true;S.removeItem('oneplant.prev');S.removeItem('oneplant.broken');S.setItem('oneplant',JSON.stringify(o));try{sessionStorage.setItem('oneplant.go','1')}catch(e){}location.href=away()}catch(e){try{if(q)localStorage.setItem('oneplant',q)}catch(x){}bad()}};f.click()}
async function files(){for(let k=0;k<200&&!Game.ready&&!document.querySelector('.maker');k++)await new Promise(r=>setTimeout(r,100));if(!document.querySelector('.maker'))return;const b=el('button','','Load a save file');b.id='svopen';b.onclick=()=>fromFile(b);document.body.append(b);const t=setInterval(()=>{if(!document.querySelector('.maker')){b.remove();clearInterval(t)}},300)}
// ---- is somebody there who can write files? Then the game that is open is put in its folder soon after
async function start(){if(!/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return files();let L;try{L=await list()}catch(e){return files()}on=true;ver=L.version||'';
 for(let k=0;k<200&&!Game.ready;k++)await new Promise(r=>setTimeout(r,100));
 if(document.querySelector('.maker')){if(L.runs.some(r=>has(r,'now.json'))){const b=el('button','','My games');b.id='svopen';b.onclick=show;document.body.append(b);const t=setInterval(()=>{if(!document.querySelector('.maker')){b.remove();clearInterval(t)}},300);let f=0;try{f=sessionStorage.getItem('oneplant.fresh');sessionStorage.removeItem('oneplant.fresh')}catch(e){}if(!f&&!text()&&!new URLSearchParams(location.search).has('new'))show()}return}
 if(!Game.demo&&G.land){day=G.run?G.day:0;last=G.time;setTimeout(()=>{if(!Game.manual)Start.keepSoon()},4000)}}
start();
return{fromFile,toFile,show,close,open,safe,keep,get on(){return on},get ver(){return ver},get idle(){return chain}}})();
