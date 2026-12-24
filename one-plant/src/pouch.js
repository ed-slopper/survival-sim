'use strict';
// ---------- the seed pouch. All seeds share one pocket on the belt; open it and every kind lies there as the plant it becomes.
// Strains of one plant lie together. And a plant you point at always says what it does
const Pouch=(()=>{
let on=false,cur=0,root=null,shown=0,told=0;
const fam=s=>s.fam&&s.fam!==s.id&&SP(s.fam)?s.fam:s.id,N=id=>G.inv.seeds[id]||0;
// what a plant does, in its own words, the most telling first
const what=(s,n=2)=>{const o=[];try{if(s.tw)o.push(s.tw);for(const t of rulesOf(s))if(t&&!o.includes(t))o.push(t)}catch(e){}return o.slice(0,n)};
// the plain part, worked out from the plant itself: where it does well, and what else it is good for
const PL=['dry ground','salt','cold','dark places','rubble and cliffs'],GR=['Soft earth','Dry ground','Salt','Cold','Dark','Rubble'];
const sums=s=>{const v=[0,0,0,0,0],o={spread:0,seeds:0,love:0,bridge:0,luck:0};for(const g of s.genes||[]){const q=GENES[g.g];if(!q)continue;for(const k in q.need)v[k]+=q.need[k]*(g.n>1?1.2:1);for(const k in o)o[k]+=q[k]||0}if(s.tr&&s.tr.need)s.tr.need.forEach((x,k)=>v[k]+=x||0);return{v,o}};
const best=s=>{const{v}=sums(s),m=Math.max(...v);return m<.3?0:v.indexOf(m)+1};
const list_=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const use=s=>{const{v,o}=sums(s),p=v.map((x,k)=>[x,k]).filter(q=>q[0]>=.3).sort((a,b)=>b[0]-a[0]).slice(0,3).map(q=>PL[q[1]]),t=[p.length?'Grows well in '+list_(p):'Grows in soft, mild earth'];if(o.seeds>=1)t.push('Gives extra seeds');if(o.spread>=.3)t.push('Spreads fast');if(o.love)t.push('Animals like it');if(o.bridge)t.push('Can cross a gap');if(o.luck)t.push('Its seeds change more often');return t.slice(0,3).join('. ')+'.'};
// how it would do on the ground in front of you: 1 good, 0 so so, -1 badly
const here=s=>{const l=L(),o=Game.over,m=G.me;if(!l||l.deep||!l.miss)return 0;const i=o&&Math.hypot(o.x+.5-m.x,o.y+.5-m.y)<6?o.i:l.I(m.x,m.y);try{const q=l.miss(i,s);return q<.12?1:q>.45?-1:0}catch(e){return 0}};
const risky=s=>{try{return typeof Mutate!=='undefined'&&Mutate.danger(s)}catch(e){return 0}};
const kinds=()=>{const m=new Map();for(const s of G.species)if(N(s.id)>0){const f=fam(s);if(!m.has(f))m.set(f,[]);m.get(f).push(s)}return[...m].map(([f,l])=>({b:best(SP(f)||l[0]),f,l:l.sort((a,b)=>(b.id===f)-(a.id===f)||a.id-b.id),n:l.reduce((q,s)=>q+N(s.id),0)})).sort((a,b)=>a.b-b.b||a.f-b.f)};
const make=()=>{root=el('div','','');root.id='pouch';root.onmousedown=e=>e.stopPropagation();$('#ui').append(root)};
const pick=(id,shut)=>{G.seedSel=id;G.tool='seed';cur=id;UI.sig='';UI.bar();Juice.sound('ui');if(shut)close();else draw()};
const draw=()=>{const K=kinds();root.innerHTML='';if(!K.length){close();return}const k=K.find(q=>q.l.some(s=>s.id===cur))||K[0],s=k.l.find(q=>q.id===cur)||k.l[0];cur=s.id;
 const top=el('div','pinfo'),tx=el('div','');tx.append(el('b','',esc(s.name)+' <i>'+big(N(s.id))+(N(s.id)===1?' seed':' seeds')+'</i>'));if(risky(s))tx.append(el('em','','Dangerous'));tx.append(el('p','puse',esc(use(s))));for(const t of what(s,2))tx.append(el('p','',esc(t)));const hw=here(s);tx.append(el('p','phere h'+(hw+1),hw>0?'Good for the ground here':hw<0?'It would struggle here':'It can grow here'));top.append(artOf(plantSprite(s,2,1),84),tx);
 const row=el('div','prow big');let gl=-1,box;const G1=new Set(K.filter(q=>here(SP(q.f)||q.l[0])>0)),dots=G1.size<=K.length*.6;for(const q of K){if(q.b!==gl){gl=q.b;const g=el('div','pgr');g.append(el('small','',GR[gl]),box=el('div',''));row.append(g)}const h=q.l.find(x=>x.id===q.f)||q.l[0],c=el('div','pk'+(q===k?' on':''));c.append(artOf(plantSprite(h,2,1),46),el('u','',big(q.n)));if(q.l.length>1)c.append(el('s','',''+q.l.length));c.title=h.name;c.onmousedown=e=>{e.stopPropagation();if(q===k&&q.l.length<2)pick(cur,1);else pick((q===k?s:q.l.find(x=>x.id===G.seedSel)||q.l[0]).id,q.l.length<2)};c.onmouseenter=()=>{if(Input.pad||q===k)return;cur=(q.l.find(x=>x.id===G.seedSel)||q.l[0]).id;draw()};if(dots&&G1.has(q))c.append(el('em'));box.append(c)}
 root.append(top,row);if(k.l.length>1){const r=el('div','prow small');r.append(el('span','','Strains'));for(const q of k.l){const c=el('div','pk'+(q===s?' on':''));c.append(artOf(plantSprite(q,2,1),34),el('u','',big(N(q.id))));c.title=q.name;c.onmousedown=e=>{e.stopPropagation();pick(q.id,1)};c.onmouseenter=()=>{if(Input.pad||q.id===cur)return;cur=q.id;draw()};r.append(c)}root.append(r)}
 const a=row.querySelector('.on');if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'nearest'})};
const open=()=>{if(!root)make();if(!kinds().length)return;on=true;cur=curSeed();UI.tray(false);root.className='show';draw();Juice.sound('ui')};
const close=()=>{on=false;if(root)root.className='';UI.ns=''};
const step=d=>{const K=kinds(),i=K.findIndex(q=>q.l.some(s=>s.id===cur));if(!K.length)return;const q=K[(i+d+K.length)%K.length];pick(q.l[0].id)};
const strain=d=>{const k=kinds().find(q=>q.l.some(s=>s.id===cur));if(!k||k.l.length<2)return;const i=k.l.findIndex(s=>s.id===cur);pick(k.l[(i+d+k.l.length)%k.l.length].id)};
// take in hand the seeds of the plant you point at
const same=()=>{const o=Game.over;if(!o||G.deep)return;const l=L(),p=l.plots.get(o.i),id=p?p.sp:l.live[o.i],s=id&&SP(id);if(!s)return;if(N(id)>0){pick(id,1);tell(s)}else UI.toast('No '+s.name+' seeds in your bag')};
const tell=s=>{told=performance.now()+2600;const n=$('#near');n.innerHTML='<b>'+esc(s.name)+'</b><br><i class=pst>'+esc(use(s))+'</i>'+what(s,1).map(t=>'<br>'+esc(t)).join('');n.className='show name';clearTimeout(UI.nt);UI.nt=setTimeout(()=>{n.className='';UI.ns=''},2600)};
const P=UI.pick;UI.pick=function(k){if(k==='seed'){const was=G.tool==='seed';if(on){close();if(was&&typeof Belt==='undefined'){G.tool='';this.sig='';this.bar()}return}G.tool='seed';this.sig='';this.bar();if(kinds().length>1||was&&kinds().length)open();else P0('seed');return}close();return P.call(this,k)};
const P0=k=>{Juice.sound('ui');const s=SP(curSeed());if(s)tell(s)};
// the seed pocket shows the plant and not another heap of coloured dots
const T=UI.tools;UI.tools=function(){const o=T.call(this),q=o.find(x=>x.k==='seed'),id=curSeed();if(q&&id&&N(id)>0){q.ic=plantSprite(SP(id),2,1);q.t=SP(id).name+' seeds'}return o};
const M=UI.menu;UI.menu=function(t){close();return M.call(this,t)};
addEventListener('mousedown',e=>{if(e.button===1&&!UI.open&&Game.ready&&!Game.demo&&!Game.paused){e.preventDefault();e.stopImmediatePropagation();Game.aimMouse();same();return}if(on&&!(e.target&&e.target.closest&&e.target.closest('#pouch,#bar'))){close();if(e.button===0)e.stopImmediatePropagation()}},true);
addEventListener('wheel',e=>{if(on){e.stopImmediatePropagation();step(e.deltaY>0?1:-1)}},{capture:true,passive:true});
// a plant you point at: its name, what it does, how it is doing
const hover=()=>{const o=Game.over;if(!o||on||UI.talking||Game.paused||UI.open||performance.now()<told||G.time-Game.ht<.3||performance.now()-mouse.moved>6000)return;const l=L();if(l.deep||Game.thing(o))return;const i=o.i,p=l.plots.get(i);if(p&&(p.mut||p.ready))return;const s=SP(p?p.sp:l.live[i]);if(!s)return;let st='';if(p)st=p.wet||l.rain?'Watered today':p.dry?'Dying of thirst':'Needs water';else if(!Plant.grown(i))st='Still growing';else if(Seeds.ripe(l,i))st='Ripe seeds';UI.near(s.name,(risky(s)?'<b style="color:#ff9a78">Dangerous.</b> ':'')+'<i class=pst>'+esc(use(s))+'</i>'+what(s,2).map(t=>'<br>'+esc(t)).join('')+(st?'<br><b>'+st+'</b>':''))};
return{open,close,toggle(){on?close():open()},same,step,strain,what,use,kinds,get on(){return on},init(){if(!Game.poH){Game.poH=1;const h=Game.hover;Game.hover=function(){const r=h.call(this);hover();return r}}}}})();
