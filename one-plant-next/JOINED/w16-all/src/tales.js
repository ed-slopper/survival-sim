'use strict';
// ---------- eight small stories and the lives of the village. Data: data/lore/tales.js, data/lore/village.js. Nothing here writes on the screen:
// whoever draws a place asks how a thing stands and tells this file what the hand has done. The words that exist are said by people, or opened by a thing.
//   Tales.at('baths.camp')           the things lying there, [{id:'cups.hooks',st,do,can}]
//   Tales.is('cups.hooks')           how it stands now
//   Tales.go('cups.hooks','two')     the hand has done it. false when it is not its turn yet
//   Tales.done('cups')               has the place changed for good
//   Tales.shows(p)                   what this person is seen doing, in words, for whoever moves people. '' for nothing
//   Tales.saga('bowls')              which stage a slow village story has reached, 0 for not begun
//   Tales.did('tree')                something a village story waits for has happened (newcomer, tree)
const Tales=(()=>{
const S=()=>{const s=G.tales=G.tales||{};for(const k of['b','d','end','life','saga','ev','said'])s[k]=s[k]||{};return s};
const A=()=>typeof LORE_TALE!=='undefined'?LORE_TALE:[],LV=()=>typeof LORE_LIVES!=='undefined'?LORE_LIVES:[],SG=()=>typeof LORE_SAGA!=='undefined'?LORE_SAGA:[];
const tale=k=>A().find(t=>t.id===k),beat=id=>{const[k,b]=id.split('.'),t=tale(k);return t&&t.beats.find(q=>q.id===b)};
const is=id=>{const v=S().b[id];if(v!==undefined)return v;const q=beat(id);return q&&q.st?q.st[0]:''};
const can=id=>{const q=beat(id),k=id.split('.')[0];if(!q||!q.do)return false;for(const n in q.need||{})if(![].concat(q.need[n]).includes(is(k+'.'+n)))return false;return true};
const done=k=>!!S().end[k];
const put=(id,v)=>{const s=S();s.b[id]=v;s.d[id]=G.day;const k=id.split('.')[0],t=tale(k);if(!s.end[k]&&Object.keys(t.stays).every(n=>is(k+'.'+n)===t.stays[n]))s.end[k]=G.day};
function go(id,to){const q=beat(id),k=id.split('.')[0];if(!can(id))return false;
 if(q.opens&&typeof Lore!=='undefined'){const e=LORE.by[q.opens],land=tale(k).act;if(e&&(!land||(G.lands||[]).some(l=>l.n>=land-1)))Lore.open(q.opens)}
 if(!q.st)return true;const i=q.st.indexOf(is(id)),j=to===undefined?i+1:q.st.indexOf(String(to));if(j<=i||j>=q.st.length)return !!q.opens&&to===undefined;
 // what follows by itself is not for the hand
 if(q.then&&q.then[1]===q.st[j]&&q.then[0]===q.id)return false;
 put(id,q.st[j]);for(const n in q.sets||{})put(k+'.'+n,q.sets[n]);return true}
const at=p=>{const o=[];for(const t of A())for(const q of t.beats)if(q.at===p)o.push({id:t.id+'.'+q.id,st:is(t.id+'.'+q.id),do:q.do||'',can:can(t.id+'.'+q.id)});return o};
// ---- mornings
const snow=()=>{if(typeof Season==='undefined'||!G.land)return false;try{const w=Season.at(G.land);return!!w&&(w.snow>0||w.cover>.15)}catch(e){return false}};
const folk=()=>(G.people||[]).filter(p=>!p.dead),old=p=>Family.age(p);
function morning(){const s=S();
 for(const t of A())for(const q of t.beats)if(q.then){const[n,v,d,from]=q.then,id=t.id+'.'+n;if(is(id)===from&&G.day-(s.d[id]||0)>=d)put(id,v)}
 for(const g of SG()){const q=s.saga[g.id];if(!q){const F=g.from,P_=folk();if(F.cold&&!snow()||F.grown&&P_.filter(p=>old(p)>=20).length<F.grown||F.wedding&&!P_.some(p=>p.mate))continue;s.saga[g.id]={n:1,d:G.day,g:G.gen||1};continue}
  const x=g.st[q.n];if(!x)continue;const e=(x.gen||0),d=G.day-q.d;if(d<(x.days||0)||(G.gen||1)-q.g<e&&d<e*36+(x.days||0))continue;
  if(x.ev&&!happened(x.ev,q.d,d))continue;s.saga[g.id]={n:q.n+1,d:G.day,g:G.gen||1}}
 for(const id in s.life)if(!Family.idx.has(+id))delete s.life[id]}
// what a stage waits for. A tree and a newcomer come of themselves in the end; nobody can wake Marit but the player
function happened(ev,from,d){const s=S();if((s.ev[ev]||0)>=from)return true;if(ev==='newcomer')return folk().some(p=>p.log.some(q=>q.e==='came'&&q.d>=from))||d>150;if(ev==='marit')return folk().some(p=>p.lore==='marit');return d>150}
const did=ev=>{S().ev[ev]=G.day},saga=k=>{const q=S().saga[k];return q?q.n:0};
// ---- people. One life line each, kept until they die; a child gets another one when it is grown
const mateOf=p=>p.mate&&p.mate!==G.self?Family.get(p.mate):null,kidOf=p=>(p.kids||[]).map(i=>Family.idx.get(i)).find(k=>k&&old(k)<9),
 friendOf=p=>{let b=null,w=1.5;for(const t of p.ties){const q=Family.idx.get(t.id);if(q&&q.id!==G.self&&t.k!=='mate'&&t.k!=='ex'&&t.w>w&&old(q)>=20){b=q;w=t.w}}return b};
const has=(p,n)=>!n||!!(n==='mate'?mateOf(p):n==='kid'?kidOf(p):friendOf(p)),far=()=>Math.max(0,...(G.lands||[]).map(l=>l.n));
function life(p){const s=S(),a=old(p);if(p.id===G.self||p.lore||a<6)return null;let q=s.life[p.id];const L=q&&LV().find(l=>l.id===q.k);
 if(L){if(!(a>=20&&L.a[1]<20&&q.g))return[L,q]}
 const used=new Set(Object.values(s.life).map(q=>q.k)),o=LV().filter(l=>!used.has(l.id)&&a>=l.a[0]&&a<=l.a[1]&&(l.land||0)<=far()&&has(p,l.needs)&&!(a<20&&l.a[0]>=20));if(!o.length)return L?[L,q]:null;
 const n=o[Math.floor(hash2(p.id*7+3,o.length)*o.length)%o.length];q=s.life[p.id]={k:n.id,i:0,d:-99};return[n,q]}
const fill=(t,p)=>{let ok=true;const r=t.replace(/\{(mate|kid|friend)\}/g,(m,k)=>{const q=k==='mate'?mateOf(p):k==='kid'?kidOf(p):friendOf(p);if(!q)ok=false;return q?q.name:''});return ok?r:''};
const shows=p=>{const L=life(p);return L&&has(p,L[0].needs)?fill(L[0].shows,p):''};
// what they say instead of a common line. The same all day; the second and third only to somebody they have come to like, some days apart
function line(p,was){if(!p||p.prob||p.id===G.self||p.lore)return was;const s=S(),L=life(p),q=L?L[1]:s.life[p.id]=s.life[p.id]||{k:'',i:0,d:-99};if(q.t===G.day)return q.x||was;if(!p.met)return was;let x='';
 if(L){const l=L[0],kid=l.a[1]<20;if(kid&&old(p)>=20){if(!q.g){q.g=1;x=l.grown||''}}
  else if(l.after&&done(l.after[0])&&!q.e){x=l.after[1];q.e=1}
  else if(q.i<l.say.length&&G.day-q.d>=5&&(q.i?p.love>=q.i*1.5:hash2(p.id,G.day)<.6)){x=fill(l.say[q.i],p);if(x){q.i++;q.d=G.day}}}
 if(!x&&old(p)>=20&&hash2(p.id+9,G.day)<.4)x=village();
 q.t=G.day;q.x=x;return x||was}
// every line of a village story is said once, by whoever happens to be asked
function village(){const s=S(),seen=k=>k.startsWith('tale:')?done(k.slice(5)):typeof Lore!=='undefined'&&Lore.seen(k);for(const g of SG()){const n=saga(g.id);if(!n)continue;
  for(const[k,t]of g.tie||[])if(!s.said[g.id+k]&&seen(k)){s.said[g.id+k]=G.day;return t}
  if(g.from.cold&&!snow())continue;const a=g.st[n-1].say;for(let i=0;i<a.length;i++){const k=g.id+n+'_'+i;if(!s.said[k]){s.said[k]=G.day;return a[i]}}}return''}
// pieces of the story in lore.js that wait for something here. A leaf takes twenty days to reach a boat
const held=id=>id==='lk-orla'?done('loop')&&G.day-S().end.loop>=20:true;
return{at,is,can,go,done,did,saga,shows,line,life,held,morning,_:{S,snow,village}}})();
