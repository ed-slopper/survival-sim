import sys
D=sys.argv[1]
def P(f,L):
    p=D+'/src/'+f;s=open(p).read()
    for a,b in L:
        if b in s: continue
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(p,'w').write(s)
P('genes.js',[
("body:'The one you carried back.',rule","note:'The one you carried back.',rule"),
("return{id:-1,name:d.name||plainName(d,r),body:d.body||'',rule:ruleText(q),genes,","if(parent.body&&typeof parent.body==='object')L.odd=parent.body;\n return{id:-1,name:d.name||plainName(d,r),note:d.body||'',...(L.odd?{body:L.odd}:0),...(parent.hab&&parent.hab.length?{hab:parent.hab.slice(0,3)}:0),...(parent.tr?{tr:{...parent.tr}}:0),rule:ruleText(q),genes,"),
])
P('systems.js',[
("const p={i,kind,sp:id,days:0,","const MU=typeof Mutate!=='undefined',tg=MU?Mutate.taught(l,i):0;if(MU)Mutate.clear(l,i);const p={i,kind,sp:id,days:0,"),
("need:kind==='seed'?3:2,","need:kind==='seed'&&!MU?3:2,"),
("if(kind==='seed'){const c=l.ctx(i);if(rnd()<","if(kind==='seed'&&MU){if(tg)p.tg=tg;if(G.sure>0){G.sure--;p.sure=1}if(Muse.ahead)Mutate.ahead(s,l,i)}else if(kind==='seed'){const c=l.ctx(i);if(rnd()<"),
(" open(p){if(p.opening)return;const l=L(),"," open(p){if(p.opening)return;if(typeof Mutate!=='undefined')return Mutate.open(L(),p);const l=L(),"),
(" tickOpen(p){const l=L(),"," tickOpen(p){if(typeof Mutate!=='undefined'&&p.mut&&p.mut.s)return Mutate.tick2(L(),p);const l=L(),"),
(" morning(l){for(const p of[...l.plots.values()]){"," morning(l){const MU=typeof Mutate!=='undefined',T={};for(const p of[...l.plots.values()]){"),
("else if(++p.dry>=2){","else if(p.dryN=(p.dryN||0)+1,++p.dry>=2){"),
("if(p.days>=p.need){if(!p.mut&&p.kind==='trim'){","if(MU&&p.kind==='seed'){Mutate.day(l,p,T);continue}if(p.days>=p.need){if(!p.mut&&p.kind==='trim'){"),
("this.settle(p,SP(p.sp))}else p.ready=true}}}\n","this.settle(p,SP(p.sp))}else p.ready=true}}const t=MU&&Mutate.tell(T);if(t)setTimeout(()=>say(t),1700)}\n"),
("const j=R.pick(o);l.live[j]=0;l.plots.set(j,{i:j,kind:'seed',sp:id,days:9,dry:0,wet:1,need:1,ready:true,mut:Muse.take(SP(id),l.ctx(j)),born:G.time});","const j=R.pick(o),MU=typeof Mutate!=='undefined',np={i:j,kind:'seed',sp:id,days:9,dry:0,wet:1,need:1,ready:true,mut:MU?null:Muse.take(SP(id),l.ctx(j)),born:G.time};l.live[j]=0;l.plots.set(j,np);if(MU){Mutate.clear(l,j);np.sure=1;Mutate.turn(l,np,null,1)}"),
])
P('ui.js',[
("return Atlas.get('p'+s.id+'_'+st+'_'+v,","return Atlas.get('p'+(s.k?s.k+(typeof s.id==='object'?s.id:''):s.id)+'_'+st+'_'+v,"),
("t=q.name;s=RAR[q.rar];b=(q.body?esc(q.body)+'<br>':'')+'<em>'+esc(q.rule)+'</em>'}","t=q.name;const pa=SP(q.parent),nt=noteOf(q),hb=habText(q).slice(0,q.fate==='wild'?2:1).join(' ');s=q.fate==='small'?'A strain of '+(pa?pa.name:''):q.fate==='wild'?'Nothing like its parent':q.hab&&q.hab.length?'It can do something new':RAR[q.rar];b=(nt?esc(nt)+'<br>':'')+'<em>'+esc(q.fate==='small'?q.tw||'':q.g||!hb?q.rule:hb)+'</em>'}"),
("const plantSprite=","// words about a species. Older ones kept them under another name\nconst noteOf=s=>typeof s.body==='string'?s.body:s.note||'';\nconst plantSprite="),
])
P('ui.js',[
("o.push(...Wild.tools(),","if(typeof Mutate!=='undefined')o.push(...Mutate.tools());o.push(...Wild.tools(),"),
("'It can do something new':RAR[q.rar];b=","'It can do something new':RAR[q.rar];const dg=typeof Mutate!=='undefined'&&Mutate.danger(q);if(dg){s='Dangerous'+(q.fate==='small'?', a strain of '+(pa?pa.name:''):'');d.style.setProperty('--r','#d2553f')}b="),
("b('Save now',","if(typeof Mutate!=='undefined')b(G.folkSafe?'Plants can hurt villagers: off':'Plants can hurt villagers: on',e=>{G.folkSafe=G.folkSafe?0:1;e.target.textContent='Plants can hurt villagers: '+(G.folkSafe?'off':'on')});if(typeof Mutate!=='undefined'&&typeof Weather!=='undefined')b(G.softSky?'Gentle lightning: on':'Gentle lightning: off',e=>{G.softSky=G.softSky?0:1;Mutate.soft();e.target.textContent='Gentle lightning: '+(G.softSky?'on':'off')});b('Save now',"),
])
P('systems.js',[("Drops.add('trim',x,y-.7,{id:s.id})},","Drops.add('trim',x,y-.7,{id:s.id});if(typeof Habit!=='undefined'&&Habit.signal)Habit.signal('pick',x,y,1,i)},")])
P('systems.js',[
("if(!l.deep&&!l.has('fox')&&G.day>4&&(G.hour>21||G.hour<4.5)&&this.list.length<2+l.n&&rnd()<dt*.05)","const gn=!l.deep&&typeof Mutate!=='undefined'?Mutate.guns(l):0;if(!l.deep&&(!l.has('fox')||gn>7)&&G.day>4&&(G.hour>21||G.hour<4.5)&&this.list.length<2+l.n+Math.min(3,gn/8|0)&&rnd()<dt*.05*(1+Math.min(1,gn/16)))"),
])
p=D+'/src/ui.js';s=open(p).read()
a=s.index(" tabPlants(p){")
c=s.find(" // families: whoever changed most")
if c>=0:a=c
b=s.index(" tabFinds(p){")
s=s[:a]+''' // families: whoever changed most stands large, its strains small beside it, its children below
 tabPlants(p){const w=el('div',''),d=el('div','detail'),MU=typeof Mutate!=='undefined',S_=G.species,fam=s=>MU&&s.fam&&s.fam!==s.id&&SP(s.fam)?s.fam:0,heads=S_.filter(s=>!fam(s)),bar=el('div','mutabs'),body=el('div','');let on=null;
  const mark=c=>{if(on)on.classList.remove('sel');on=c;if(c)c.classList.add('sel')};
  const show=s=>{d.innerHTML='';d.append(artOf(plantSprite(s,2,1),150));const f=fam(s)&&SP(s.fam),pa=SP(s.parent),nt=noteOf(s);if(MU&&Mutate.danger(s)){const q=el('small','','Dangerous');q.style.color='#c0392b';d.append(q)}d.append(el('small','',f?'Strain of '+esc(f.name):s.fate==='wild'?'A wild one':RAR[s.rar]),el('h2','',esc(s.name)));if(nt)d.append(el('p','',esc(nt)));const u=el('ul'),R_=rulesOf(s);if(s.tw&&!R_.includes(s.tw)&&!(s.dr&&typeof Drift!=='undefined'&&Drift.notes))R_.unshift(s.tw);if(!R_.length)R_.push(s.rule);if(typeof Drift!=='undefined'&&Drift.notes)for(const t of Drift.notes(s)||[])if(!R_.includes(t))R_.push(t);for(const t of R_)u.append(el('li','',esc(t)));d.append(u);if(s.saw&&s.saw.length)d.append(el('p','',s.saw.map(esc).join(' ')));if(s.grew&&pa)d.append(el('p','dim','Grew out of '+esc(pa.name)+'.'));d.append(el('p','dim',(pa&&pa!==f&&!s.grew?'Child of '+esc(pa.name)+'. ':'')+big(s.count)+' alive here.'))};
  const cell=(s,k)=>{const c=el('div','cell '+k+(s.count?'':' off'));c.style.setProperty('--r',RCOL[s.rar]);c.title=s.name;c.append(artOf(plantSprite(s,2,1),46));c.onmousedown=()=>{show(s);mark(c);Juice.sound('ui',s.rar+2)};c.sp=s.id;return c};
  const up=s=>heads.filter(q=>q!==s&&(SP(q.parent)&&fam(SP(q.parent))||q.parent)===s.id);
  const tree=()=>{body.innerHTML='';const t=el('div','mutree'),seen=new Set(),walk=(s,n)=>{if(seen.has(s.id))return;seen.add(s.id);const r=el('div','mufam'+(n?'':' root'));r.style.marginLeft=Math.min(7,n)*24+'px';r.append(cell(s,'big'));for(const q of S_)if(fam(q)===s.id)r.append(cell(q,'sm'));t.append(r);const kids=up(s).filter(q=>!seen.has(q.id)),leaf=kids.filter(q=>!up(q).length),lone=leaf.length>1?leaf:[];if(lone.length){const u=el('div','mufam');u.style.marginLeft=Math.min(7,n+1)*24+'px';for(const q of lone){seen.add(q.id);u.append(cell(q,'big'));for(const z of S_)if(fam(z)===q.id)u.append(cell(z,'sm'))}t.append(u)}for(const q of kids)walk(q,n+1)};for(const s of heads)if(!SP(s.parent)||s.parent===s.id)walk(s,0);for(const s of heads)walk(s,0);body.append(t);const l=S_.reduce((a,b)=>(b.day||0)>=(a.day||0)?b:a,S_[0]);show(l);const lc=[...t.querySelectorAll('.cell')].find(c=>c.sp===l.id);mark(lc);if(lc&&lc.scrollIntoView)lc.scrollIntoView({block:'center'})};
  const lost=()=>{body.innerHTML='';on=null;const g=el('div','mudud'),D=Mutate.DUDS(),m=Mutate.S().duds,say_=k=>{d.innerHTML='';d.append(artOf(Mutate.dudArt({id:k},1),150),el('small','',m[k]>1?m[k]+' times':'Once'),el('h2','',esc(D[k].n)),el('p','',esc(D[k].line||'')),el('p','dim',Mutate.GIVES[D[k].gives]||''))};let f=null;for(const k in D){const c=el('div','cell'+(m[k]?'':' hid'));c.append(artOf(Mutate.dudArt({id:k},1),46));if(m[k]){f=f||k;c.onmousedown=()=>{say_(k);mark(c);Juice.sound('ui',1)}}g.append(c)}body.append(g);d.innerHTML='';if(f)say_(f)};
  if(MU){const n=Object.keys(Mutate.S().duds).length,tabs=[['Families',heads.length,tree],...(n?[['Failures',n+' of '+Object.keys(Mutate.DUDS()).length,lost]]:[])];for(const[t,k,f]of tabs){const b=el('button',t==='Families'?'on':'',t+' <small>'+k+'</small>');b.onmousedown=e=>{e.stopPropagation();for(const q of bar.children)q.className='';b.className='on';f();Juice.sound('ui',2)};bar.append(b)}w.append(bar)}
  w.append(body);p.append(w,d);tree()},
'''+s[b:]
open(p,'w').write(s)
