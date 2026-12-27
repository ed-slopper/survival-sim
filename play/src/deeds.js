'use strict';
// ---------- achievements. Nobody is told what there is to do: each one stays a blank until it has happened, then says so once, small and without a sound
const Deeds=(()=>{
// key, name, what you did, and when it counts
const st=k=>(G.stat[k]||0),plants=()=>{let n=0;for(const l of G.lands){if(l.deep||!l.live)continue;for(let i=0;i<l.N;i++)if(l.live[i])n++}return n},heads=()=>G.species.filter(s=>!(s.fam&&s.fam!==s.id&&SP(s.fam))).length;
const lost=i=>!!(G.find&&G.find.have&&G.find.have[i]!==undefined),found=()=>FIND.filter((f,i)=>lost(i)).length;
const LIST=[
['bed','Rock for a roof','Slept a night under the big boulder.',()=>st('slept')>0],
['cup','Leaky hands','Carried water in bare hands ten times.',()=>st('cups')>=20],
['ten','A small crowd','Had ten plants alive at once.',()=>plants()>=10],
['fifty','Quite a crowd','Had fifty plants alive at once.',()=>plants()>=50],
['new','That was not there before','A seed grew into something new.',()=>G.species.length>1],
['kinds','The family is growing','Grew ten different kinds.',()=>heads()>=10],
['snuff','Fresh start','Stamped out the very first plant.',()=>st('snuff')>0],
['tree','It only took all morning','Felled a tree with a dull axe.',()=>st('felled')>0],
['foe','Not tonight','Beat something that came in the dark.',()=>st('mud')>0],
['foes','Go home','Beat fifty of them.',()=>st('mud')>=50],
['pit','What goes down','Jumped out of the deepest hole.',()=>st('pit')>0],
['wade','Warmer once you are in','Stood in water in a hole you dug.',()=>st('wade')>0],
['think','Lost in thought','Sat still through a whole thought.',()=>st('thought')>0],
['sit','Nothing to do','Sat for ten minutes and just looked.',()=>st('satFor')>=600],
['shove','Heavy going','Shoved a boulder 50 m in all.',()=>st('shoved')>=50],
['plug','It fits','Filled a hole with a boulder.',()=>st('plugged')>0],
['wall','Good fences','Lined up six boulders without a gap.',()=>st('wall')>=6],
['pet','A friend for a scratch','Petted an animal.',()=>st('pet')>0],
['two','Two cups on the table','Somebody stayed.',()=>(G.people||[]).length>1],
['kid','Small footsteps','A child was born.',()=>st('kids')>0],
['far','Over the edge','Stood in a second land.',()=>G.lands.length>1],
['dug1','Somebody dropped this','Found something that was lost.',()=>found()>0],
['dug6','Deep pockets','Found six lost things.',()=>found()>=6],
['dugset','They belong together','Found four things of the same kind.',()=>Object.keys(SETS).some(k=>FIND.every((f,i)=>f[4]!==k||lost(i)))],
['dugall','Lost property office','Found everything that was lost.',()=>FIND.every((f,i)=>lost(i))]];
let queue=[],up=0,box=null,t=0,abed=0,day=0,deep=0,first=null;
const have=()=>G.deeds||(G.deeds={});
const add=(k,n=1)=>{if(G.stat)G.stat[k]=(G.stat[k]||0)+n};
const badge=(k,z)=>{const n=LIST.findIndex(q=>q[0]===k),s=Lens.pic(9000+n*37,(n*67+20)%360,(n*67+170)%360,11,0),c=document.createElement('canvas');c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0);c.style.width=c.style.height=s.width*z+'px';return c};
function check(loud){const h=have();for(const[k,,,f]of LIST){if(h[k]!==undefined)continue;let ok=false;try{ok=f()}catch(e){}if(ok){h[k]=loud?G.day||1:0;if(loud)queue.push(k)}}}
function toast(k){const q=LIST.find(q=>q[0]===k);if(!q)return;if(!box){box=el('div','');box.id='deed';document.body.append(box)}box.innerHTML='';const w=el('div','');w.append(el('b','',q[1]),el('small','',q[2]));box.append(badge(k,1.5),w);box.style.bottom='';box.className='show';up=5.5}
// the longest straight run of boulders that touch
function row(l){const s=new Set(Boulder.all(l).map(b=>b.i));let m=0;for(const i of s)for(const d of[1,l.W]){if(s.has(i-d))continue;let n=0,j=i;while(s.has(j)){n++;j+=d}m=Math.max(m,n)}return m}
function tick(l,dt){if(!G.stat||Game.demo)return;const m=G.me;
 // an older game: what already happened is written down without a word
 if(first!==G.stat){first=G.stat;queue=[];day=G.day;abed=0;deep=0;if(!G.deeds&&(G.day||1)>1){if((G.day||1)>1)G.stat.slept=G.stat.slept||1;check(false)}else if((G.day||1)>1)check(false);/* an award that is newer than the garden is written down without a word too */have()}
 if(Rest.abed())abed=1;if(G.day!==day){if(abed)add('slept');day=G.day;abed=0}
 if(!G.deep&&l===G.land&&!l.kind){const d=Water.depth(l,l.I(m.x,m.y-.1));if(d>=Water.DEEP&&!Jump.air)deep=1;else if(d===0&&deep&&!Jump.air){deep=0;add('pit')}if(d>0&&l.water[l.I(m.x,m.y-.1)]&&!Jump.air&&!st('wade'))add('wade')}
 if(Rest.sitting()){const s=(this_.s=(this_.s||0)+dt);if(s>st('satFor'))G.stat.satFor=Math.round(s*10)/10}else this_.s=0;
 if((t-=dt)<0){t=1;if(l===G.land&&!st('wall'))/* six at once */if(row(l)>=6)G.stat.wall=6;check(true)}
 /* an award and a message share a corner: the award waits for the message to go, and moves up if one comes while it is there */const T=document.querySelector('#toasts'),n=T?T.children.length:0;if(box&&n){const b=Math.round(innerHeight-T.getBoundingClientRect().top+14)+'px';if(box.style.bottom!==b)box.style.bottom=b}if(up>0){if((up-=dt)<=0&&box)box.className=''}else if(up>-.6)up-=dt;else if(queue.length&&!n&&!UI.open&&!UI.talking&&!Game.busy)toast(queue.shift())}
const this_={};
// the page: earned ones with a name and a day, the others only an empty ring
function page(p){const h=have(),w=el('div','deeds'),n=LIST.filter(q=>h[q[0]]!==undefined).length;w.append(el('p','dim',n+' of '+LIST.length));const g=el('div','dgrid');const o=LIST.filter(q=>h[q[0]]!==undefined).sort((a,b)=>h[a[0]]-h[b[0]]);for(const q of o){const r=el('div','deed');const c=el('div','');c.append(el('b','',q[1]),el('small','',q[2]+(h[q[0]]?' Day '+h[q[0]]+'.':'')));r.append(badge(q[0],1.5),c);g.append(r)}for(let k=o.length;k<LIST.length;k++){const r=el('div','deed blank');r.append(el('i',''));g.append(r)}w.append(g);p.append(w)}
return{tick,page,add,LIST,check,row,get queue(){return queue}}})();
UI.tabAwards=function(p){Deeds.page(p)};
{const f=Game.play;Game.play=function(dt){const r=f.apply(this,arguments);if(G.me&&!Game.paused)Deeds.tick(L(),dt);return r}}
