'use strict';
// ---------- the seed pouch. All seeds share one pocket on the belt; open it and every kind lies there as what it is, a seed.
// A seed only tells which plant it came from. What it does comes out when you touch a grown one (s.nk: a kind you have not read yet; 1 planted by you, 2 came up by itself).
// A cutting is its parent over again, so of a cutting you know what you know of the parent
const Pouch=(()=>{
let on=false,cur=0,root=null,shown=0,told=0;
const fam=s=>s.fam&&s.fam!==s.id&&SP(s.fam)?s.fam:s.id,N=id=>G.inv.seeds[id]||0;
// what a plant does, in its own words, the most telling first
const what=(s,n=2)=>{const o=[];try{if(s.tw)o.push(s.tw);for(const t of rulesOf(s))if(t&&!o.includes(t))o.push(t)}catch(e){}return o.slice(0,n)};
// the plain part, worked out from the plant itself: where it does well, and what else it is good for
const WAIT='What it does will show when it has grown.';
// the last name on the way up that is known
const from=s=>{for(let k=0;s&&s.nk&&k<50;k++)s=SP(s.parent)||SP(1);return s?s.name:''};
// what stands where: a cutting (0), or grown from a seed of that kind
const roots=new WeakMap(),born=(l,i,id)=>{let m=roots.get(l);if(!m)roots.set(l,m=new Map());m.set(i,id)};
// a kind you have not read yet keeps quiet; this is all it is called. Nothing when there is nothing to hide
const NEW='Something new';
const hid=(l,i)=>{const s=SP(l.live[i]);if(!s)return'';const m=roots.get(l),id=m&&m.get(i);if(Plant.grown(i))return s.nk?NEW:'';if(id===0)return s.nk?from(s)+' cutting':'';return from(id&&SP(id)||s)+' seedling'};
const show=(l,i,s)=>{if(!s||!s.nk)return;delete s.nk;UI.sig='';UI.bar();if(typeof Mutate!=='undefined')Mutate.unveil(l,i,s)};
// coming near is enough to read a grown plant, wherever exactly you stand: the nearest new one within NEAR squares, one after another
const NEAR=5;let look=0;const near=dt=>{if((look-=dt)>0)return;look=.25;const l=G.land,m=G.me;if(!l||!m||G.deep||Game.demo||Game.busy||Game.paused||UI.open||UI.talking||UI.cards.length||G.sprig||Start.lying())return;let b=-1,bd=NEAR+.01;
 for(let y=Math.max(0,Math.floor(m.y-NEAR-1));y<=m.y+NEAR&&y<l.H;y++)for(let x=Math.max(0,Math.floor(m.x-NEAR-1));x<=m.x+NEAR&&x<l.W;x++){const i=y*l.W+x,s=l.live[i]&&SP(l.live[i]);if(!s||!s.nk||!Plant.grown(i)||Flora.shown(l,i,s)<2)continue;const d=Math.hypot(x+.5-m.x,y+.7-m.y);if(d<bd){bd=d;b=i}}
 if(b>=0){look=1.2;show(l,b,SP(l.live[b]))}};
// the plants page, right at this kind (or, as long as it keeps its secret, at the last one on the way up that is known)
const inTree=(s,from)=>{for(let k=0;s&&s.nk&&k<50;k++)s=SP(s.parent)||SP(1);if(!s)return;UI.treeAt=s.id;UI.menu('Plants');UI.from=from||null};
// where one was, to come back to: the open seeds with the one picked out, or the bag as far down as it was read
const here=()=>{if(on){const c=cur,g=root.querySelector('.pgr'),y=g?g.scrollTop:0;return{go(){open();if(!on)return;if(N(c)>0){cur=c;draw()}const q=root.querySelector('.pgr');if(q)q.scrollTop=y}}}if(UI.open&&UI.open!=='Plants')return{tab:UI.open,at:[...$('#menu').querySelectorAll('*')].map((e,i)=>[i,e.scrollTop]).filter(q=>q[1]>0)};return UI.open?UI.from:null};
// the right button on a seed or a cutting, wherever it lies, on the belt, in the pouch or in the bag: the plants page at the plant it came from
const lies=t=>{if(!t||!t.closest||!Game.ready||Game.demo||Game.busy)return null;const e=t.closest('[data-sp]');if(e)return SP(+e.dataset.sp);const b=t.closest('#bar .slot');if(!b)return null;const a=G.inv.trims||[];return b.dataset.k==='seed'?N(curSeed())>0?SP(curSeed()):null:b.dataset.k==='trim'&&a.length?SP(a[a.length-1]):null};
addEventListener('mousedown',e=>{if(e.button!==2)return;const s=lies(e.target);if(!s)return;e.preventDefault();e.stopPropagation();const h=here();untip();if(on)close();UI.tray(false);inTree(s,h)},true);
addEventListener('contextmenu',e=>{if(e.target&&e.target.closest&&e.target.closest('[data-sp],#bar .slot,#menu'))e.preventDefault()},true);
const PL=['dry ground','salt','cold','dark places','rubble and cliffs'];
const sums=s=>{const v=[0,0,0,0,0],o={spread:0,seeds:0,love:0,bridge:0,luck:0};for(const g of s.genes||[]){const q=GENES[g.g];if(!q)continue;for(const k in q.need)v[k]+=q.need[k]*(g.n>1?1.2:1);for(const k in o)o[k]+=q[k]||0}if(s.tr&&s.tr.need)s.tr.need.forEach((x,k)=>v[k]+=x||0);return{v,o}};
const list_=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const use=s=>{const{v,o}=sums(s),p=v.map((x,k)=>[x,k]).filter(q=>q[0]>=.3).sort((a,b)=>b[0]-a[0]).slice(0,3).map(q=>PL[q[1]]),t=['Likes '+(p.length?list_(p):'soft, mild earth')];if(o.seeds>=1)t.push('Gives extra seeds');if(o.spread>=.3)t.push('Spreads fast');if(o.love)t.push('Animals like it');if(o.bridge)t.push('Can cross a gap');if(o.luck)t.push('Its seeds change more often');return t.slice(0,3).join('. ')+'.'};
const risky=s=>{try{return typeof Mutate!=='undefined'&&Mutate.danger(s)}catch(e){return 0}};
const kinds=()=>{const m=new Map();for(const s of G.species)if(N(s.id)>0){const f=fam(s);if(!m.has(f))m.set(f,[]);m.get(f).push(s)}return[...m].map(([f,l])=>({f,l:l.sort((a,b)=>(b.id===f)-(a.id===f)||a.id-b.id),n:l.reduce((q,s)=>q+N(s.id),0)})).sort((a,b)=>a.f-b.f)};
const make=()=>{root=el('div','','');root.id='pouch';root.onmousedown=e=>e.stopPropagation();$('#ui').append(root)};
const pick=(id,shut)=>{G.seedSel=id;G.tool='seed';cur=id;UI.sig='';UI.bar();Juice.sound('ui');if(shut)close();else draw()};
const draw=()=>{const K=kinds();root.innerHTML='';if(!K.length){close();return}const k=K.find(q=>q.l.some(s=>s.id===cur))||K[0],s=k.l.find(q=>q.id===cur)||k.l[0];cur=s.id;
 const top=el('div','pinfo'),tx=el('div','');tx.append(el('b','',esc(from(s))+' <i>'+big(N(s.id))+(N(s.id)===1?' seed':' seeds')+'</i>'));tx.append(el('p','',WAIT));top.append(artOf(SeedPic.pic(s),84),tx);top.dataset.sp=s.id;
 const row=el('div','prow big');const g=el('div','pgr'),box=el('div','');g.append(box);row.append(g);for(const q of K){const h=q.l.find(x=>x.id===q.f)||q.l[0],c=el('div','pk'+(q===k?' on':''));c.dataset.sp=h.id;c.append(artOf(SeedPic.pic(h),46),el('u','',big(q.n)));if(q.l.length>1)c.append(el('s','',''+q.l.length));c.title=from(h);c.onmousedown=e=>{e.stopPropagation();if(q===k&&q.l.length<2)pick(cur,1);else pick((q===k?s:q.l.find(x=>x.id===G.seedSel)||q.l[0]).id,q.l.length<2)};c.onmouseenter=()=>{if(Input.pad||q===k)return;cur=(q.l.find(x=>x.id===G.seedSel)||q.l[0]).id;draw()};box.append(c)}
 root.append(top,row);if(k.l.length>1){const r=el('div','prow small');r.append(el('span','','Strains'));for(const q of k.l){const c=el('div','pk'+(q===s?' on':''));c.dataset.sp=q.id;c.append(artOf(SeedPic.pic(q),34),el('u','',big(N(q.id))));c.title=from(q);c.onmousedown=e=>{e.stopPropagation();pick(q.id,1)};c.onmouseenter=()=>{if(Input.pad||q.id===cur)return;cur=q.id;draw()};r.append(c)}root.append(r)}
 const a=row.querySelector('.on');if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'nearest'})};
const open=()=>{if(!root)make();if(!kinds().length)return;tip=0;on=true;cur=curSeed();UI.tray(false);root.className='show';draw();Juice.sound('ui')};
const close=()=>{on=false;if(root)root.className='';UI.ns=''};
const step=d=>{const K=kinds(),i=K.findIndex(q=>q.l.some(s=>s.id===cur));if(!K.length)return;const q=K[(i+d+K.length)%K.length];pick(q.l[0].id)};
const strain=d=>{const k=kinds().find(q=>q.l.some(s=>s.id===cur));if(!k||k.l.length<2)return;const i=k.l.findIndex(s=>s.id===cur);pick(k.l[(i+d+k.l.length)%k.l.length].id)};
// take in hand the seeds of the plant you point at
const same=()=>{const o=Game.over;if(!o||G.deep)return;const l=L(),p=l.plots.get(o.i),id=p?p.sp:l.live[o.i],s=id&&SP(id);if(!s)return;if(N(id)>0){pick(id,1);tell(s)}else UI.toast('No '+(hid(l,o.i)?from(s):s.name)+' seeds in your bag')};
const tell=s=>{told=performance.now()+2600;const n=$('#near');n.innerHTML='<b>'+esc(from(s))+' seeds</b>';n.className='show name';clearTimeout(UI.nt);UI.nt=setTimeout(()=>{n.className='';UI.ns=''},2600)};
const P=UI.pick;UI.pick=function(k){if(k==='seed'){const was=G.tool==='seed';if(on){close();if(was&&typeof Belt==='undefined'){G.tool='';this.sig='';this.bar()}return}G.tool='seed';this.sig='';this.bar();if(others().length||was&&kinds().length)open();else P0('seed');return}close();return P.call(this,k)};
const P0=k=>{Juice.sound('ui');const s=SP(curSeed());if(s)tell(s)};
// the seed pocket shows the seeds themselves
const T=UI.tools;UI.tools=function(){const o=T.call(this),q=o.find(x=>x.k==='seed'),id=curSeed();if(q&&id&&N(id)>0){q.ic=SeedPic.pic(SP(id));q.t=from(SP(id))+' seeds'}return o};
// other seeds in the same pocket: one or two of them peep out, small, in the corner of the slot. Nothing there means this is all you have
const others=()=>{const c=curSeed();return Object.keys(G.inv.seeds).filter(k=>N(k)>0&&+k!==c&&SP(+k)).map(Number)};
const B_=UI.bar;UI.bar=function(){const r=B_.apply(this,arguments),d=document.querySelector('#bar .slot[data-k=seed]');if(d){const o=others().slice(0,2),key=o.join();let m=d.querySelector('.more');if(!m&&o.length)d.append(m=el('span','more',''));if(m&&m.dataset.k!==key){m.dataset.k=key;m.innerHTML='';for(const id of o){const a=artOf(SeedPic.pic(SP(id)),18);a.dataset.sp=id;m.append(a)}}}return r};
// the mouse over the cuttings on the belt: the same card, with as much as is known of the parent
let tip=0;const card=()=>{const a=G.inv.trims,s=a.length&&SP(a[a.length-1]);if(!s||on||UI.open)return untip();const key=a.join()+(s.nk||0);if(tip===key)return;tip=key;if(!root)make();const n=a.filter(x=>x===s.id).length,m=a.length-n,top=el('div','pinfo'),tx=el('div','');
 tx.append(el('b','',esc(from(s))+' <i>'+big(n)+(n===1?' cutting':' cuttings')+(m?', and '+big(m)+' of other plants':'')+'</i>'));if(s.nk)tx.append(el('p','',WAIT));else{if(risky(s))tx.append(el('p','','<b>Dangerous.</b>'));tx.append(el('p','',esc(use(s))));for(const t of what(s,2))tx.append(el('p','',esc(Traits.short(t))))}
 top.append(artOf(icon('trim',leafRamp(s)),84),tx);root.innerHTML='';root.append(top);root.className='show'};
// the helpers that grow out of what the garden has learned: the same card, for the one on the belt and for each in the tray over it
const HELP={dewcap:'Its blue cap catches the dew and lets it down every morning. The plants 3 m around it never have to be watered.',thornguard:'It stands still and bites the mud creatures that come within about 3 m. It leaves people and animals alone.'},LEARNT={dewcap:'a plant that holds water',thornguard:'a plant with thorns'};
const helper=k=>{const P=PART[k];if(!P||on||UI.open)return untip();const v=G.inv,s=seedCount(),c=v.clay||0,key='h'+k+s+'|'+c;if(tip===key)return;tip=key;if(!root)make();const top=el('div','pinfo'),tx=el('div','');tx.append(el('b','',esc(P[0])+' <i>helper plant</i>'),el('p','',esc(HELP[k]||P[1]+'.')));if(LEARNT[k])tx.append(el('p','','Your garden learned it from '+LEARNT[k]+'.'));
 tx.append(el('p','','Takes '+P[2]+' seeds'+(P[3]?' and '+P[3]+' clay':'')+'. You have '+big(s)+' seeds'+(P[3]?' and '+big(c)+' clay':'')+'.'));top.append(artOf(k==='rootling'?rootling(1,0):prop(k,0),84),tx);root.innerHTML='';root.append(top);root.className='show aside'+($('#tray').classList.contains('show')?' over':'')};
const untip=()=>{if(!tip)return;tip=0;if(!on&&root)root.className=''};
addEventListener('mouseover',e=>{const t=e.target;if(!Game.ready||Game.demo||!t||!t.closest)return untip();const h=t.closest('#tray .slot');if(t.closest('#bar .slot[data-k=trim]'))card();else if(h&&h.dataset.part)helper(h.dataset.part);else if(G.part&&t.closest('#bar .slot[data-k=grow]'))helper(G.part);else untip()});
const B2=UI.bar;UI.bar=function(){const r=B2.apply(this,arguments),d=document.querySelector('#bar .slot[data-k=trim]');if(d&&d.title)d.removeAttribute('title');if(tip&&(''+tip)[0]!=='h')d&&!on?card():untip();return r};
const Y_=UI.tray;UI.tray=function(){untip();return Y_.apply(this,arguments)};
const M=UI.menu;UI.menu=function(t){untip();close();return M.call(this,t)};
addEventListener('mousedown',e=>{if(e.button===1&&!UI.open&&Game.ready&&!Game.demo&&!Game.paused){e.preventDefault();e.stopImmediatePropagation();Game.aimMouse();same();return}if(on&&!(e.target&&e.target.closest&&e.target.closest('#pouch,#bar'))){close();if(e.button===0)e.stopImmediatePropagation()}},true);
addEventListener('wheel',e=>{if(on){e.stopImmediatePropagation();step(e.deltaY>0?1:-1)}},{capture:true,passive:true});
// a plant you point at: its name, what it does, how it is doing
const hover=()=>{const o=Game.over;if(!o||on||UI.talking||Game.paused||UI.open||performance.now()<told||G.time-Game.ht<.3||performance.now()-mouse.moved>6000)return;const l=L();if(l.deep||Game.thing(o))return;const i=o.i,p=l.plots.get(i);if(p&&p.ready)return;const s=SP(p?p.sp:l.live[i]);if(!s)return;if(!p&&UI.showing&&UI.showing.s===s){UI.near(null);return}let st='';if(p)st=p.wet||l.rain?'Watered today':p.dry?'Dying of thirst':'Needs water';else if(!Plant.grown(i))st='Still growing';else if(Seeds.ripe(l,i))st='Ripe seeds';const h=p?p.kind==='seed'?from(s)+' seedling':s.nk?from(s)+' cutting':'':hid(l,i);if(h){UI.near(h,st);return}UI.near(s.name,(risky(s)?'<b style="color:#ff9a78">Dangerous.</b> ':'')+'<i class=pst>'+esc(use(s))+'</i>'+what(s,2).map(t=>'<br>'+esc(Traits.short(t))).join('')+(st?'<br><b>'+st+'</b>':''))};
return{WAIT,NEW,read:show,inTree,from,hid,born,open,close,toggle(){on?close():open()},same,step,strain,what,use,kinds,get on(){return on},init(){if(!Game.poH){Game.poH=1;const go=Game.play;Game.play=function(dt){const r=go.apply(this,arguments);near(dt||0);return r};const h=Game.hover;Game.hover=function(){const r=h.call(this);hover();return r};const sh=Plant.shake;Plant.shake=function(i){const l=L(),s=!l.deep&&SP(l.live[i]);// the first touch only reads it: nothing is picked or cut
 if(s&&s.nk&&this.grown(i)){G.me.go=null;G.me.vx=G.me.vy=0;Juice.rustle(i,1);show(l,i,s);return true}return sh.apply(this,arguments)}}}}})();
