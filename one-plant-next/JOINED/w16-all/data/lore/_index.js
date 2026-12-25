/* The story's shelves. Loads first; the other files in this folder fill it.
   LORE_ADD([entries])   LORE_FOLK({kids,grown,drift,sleepers,cast})   LORE_FIX({walls,radio,opening,finds,trails,books})
   Writers: run   node data/lore/_index.js   to check every file here. "!!" must be fixed, " ?" is advice. */
var LORE={all:[],by:{},kids:[],grown:[],drift:{},sleepers:[],cast:{},fix:{},dup:[]};
/* the open questions, in the order they open. act: the land where each belongs */
var LORE_Q={
gone:{n:'Where did everybody go?',act:1},clocks:{n:'Why did every clock stop at the same second?',act:1},mender:{n:'Who has been mending things?',act:1},
wednesday:{n:'What is Wednesday?',act:2},good:{n:'Was it a good machine?',act:2},
pickers:{n:'What are the mudlings doing?',act:3},beds:{n:'Who designed the beds?',act:3},
lunchbox:{n:'What is in the headboard?',act:4},told:{n:'Who told it about Ward 4?',act:4},hal:{n:'Who was he?',act:4},sea:{n:'Who is holding back the sea?',act:4},
engine:{n:'What was it counting by?',act:5},pell:{n:'Did she get there?',act:5},next:{n:'What do we do about it?',act:5}};
/* nothing lies above the ground. 'hand': it lies nowhere, code opens it */
var LORE_TH={1:['cinema','baths','hand'],2:['market','mall','pool','hospital'],3:['subway','seeds','museum','hand'],4:['hospital','mirror','seeds','hand'],5:['server','clocks','sun','hand'],
6:['baths','cinema','market','mall','pool','hospital','subway','seeds','museum','mirror','server','clocks','sun','hand']};
function LORE_ADD(a){for(const e of a){if(LORE.by[e.id])LORE.dup.push(e.id);else{LORE.by[e.id]=e;LORE.all.push(e)}}}
function LORE_FOLK(o){for(const k of ['kids','grown','sleepers'])if(o[k])LORE[k].push(...o[k]);Object.assign(LORE.drift,o.drift||{});
for(const n in o.cast||{}){const c=LORE.cast[n]=LORE.cast[n]||{wake:[],days:{},topics:[]},s=o.cast[n];for(const k in s)c[k]=Array.isArray(s[k])?(c[k]||[]).concat(s[k]):s[k]&&typeof s[k]=='object'?Object.assign(c[k]||{},s[k]):s[k]}}
function LORE_FIX(o){for(const k in o)LORE.fix[k]=Array.isArray(o[k])&&Array.isArray(LORE.fix[k])?LORE.fix[k].concat(o[k]):o[k]&&typeof o[k]=='object'&&!Array.isArray(o[k])?Object.assign(LORE.fix[k]||{},o[k]):o[k]}
/* gives [{bad:true|false,id,m}] */
function LORE_CHECK(){const out=[],bad=(id,m)=>out.push({bad:true,id,m}),ask=(id,m)=>out.push({bad:false,id,m}),
KS=['wall','thing','note','log','scene','tannoy','call','reel','score','hal'],wc=s=>(String(s).match(/\S+/g)||[]).length,
no=/\b(echo(es|ed|ing)?|whisper(s|ed|ing)?|shadows?|remnants?|forgotten|ancient|eerie|haunting|haunted|ethereal|tapestry|testament|unravel\w*|liminal|bittersweet|epic|awesome|oops|yikes|literally)\b/i,
text=(id,s)=>{if(typeof s!='string')return bad(id,'text is '+typeof s);if(/[\u2014\u2013]/.test(s))bad(id,'long dash: '+s.slice(0,50));const m=s.match(no);if(m)bad(id,'word "'+m[0]+'": '+s.slice(Math.max(0,m.index-15),m.index+30));
if(/\bnot (just|only|merely|simply)\b/i.test(s)||/\b(isn't|wasn't|not) [^.,;]{2,30}[,;] (but|it's|it was|it is) /i.test(s))ask(id,'reads like "not X but Y": '+s.slice(0,70));
if(/[\u{1F300}-\u{1FAFF}]/u.test(s))bad(id,'emoji');if(/!{2,}|\?!/.test(s))ask(id,'loud punctuation')},
has=n=>n=='end'||LORE.by[n]||LORE_Q[n],need=(id,n)=>{for(const x of n==null?[]:Array.isArray(n)?n:[n])if(!has(x))bad(id,'needs "'+x+'", which does not exist')};
for(const d of LORE.dup)bad(d,'id used twice');
for(const e of LORE.all){const id=e.id||'(no id)';if(!/^[a-z0-9_-]{2,28}$/i.test(id))bad(id,'id should be short letters, digits, _ or -');
if(!KS.includes(e.k))bad(id,'kind "'+e.k+'"');if(!LORE_TH[e.act])bad(id,'act "'+e.act+'"');else if(!LORE_TH[e.act].includes(e.th))(LORE_TH[6].includes(e.th)?ask:bad)(id,'place "'+e.th+'" is not in act '+e.act);
if(e.room&&!['first','middle','side','last'].includes(e.room))bad(id,'room "'+e.room+'"');if(e.q&&!LORE_Q[e.q])bad(id,'question "'+e.q+'"');need(id,e.need);
if(e.know){text(id,e.know);if(wc(e.know)>26)ask(id,'know is '+wc(e.know)+' words');if(!e.q)ask(id,'know without q: it will not reach the board')}
if(['thing','scene','hal'].includes(e.k)){if(!e.art)bad(id,'art missing')}if(e.t)text(id,e.t);
if(e.k=='call'){if(!['EARLY','ALMANAC','ORLA'].includes(e.who))ask(id,'caller "'+e.who+'"');const N=e.node||{};if(!N.start){bad(id,'call has no start');continue}const seen={},go=n=>{if(seen[n])return;seen[n]=1;if(!N[n])return bad(id,'call goes to "'+n+'", which does not exist');text(id,N[n].say);if(wc(N[n].say)>55)ask(id,n+' says '+wc(N[n].say)+' words');
const A=N[n].ask||[];if(A.length>3)bad(id,n+' has '+A.length+' replies');for(const [s,to] of A){text(id,s);if(wc(s)>9)ask(id,'reply too long: '+s);if(to&&to!='end')go(to)}};go('start');for(const n in N)if(!seen[n])ask(id,'nothing leads to "'+n+'"');continue}
const P=Array.isArray(e.x)?e.x:[e.x];if(e.x==null&&e.k!='reel'){bad(id,'no text');continue}if(e.x==null)continue;
const max={wall:12,thing:45,scene:45,hal:60,note:80,log:62,tannoy:45,reel:80,score:60}[e.k];P.forEach((s,i)=>{text(id,s);if(wc(s)>max)ask(id,(P.length>1?'page '+(i+1)+' ':'')+wc(s)+' words, aim for '+max)});if(P.length>5)ask(id,P.length+' pages')}
const loop=(id,path)=>{if(path.includes(id)){bad(id,'needs go round in a circle: '+path.join(' > '));return}const e=LORE.by[id];if(e)for(const n of [].concat(e.need||[]))if(LORE.by[n])loop(n,path.concat(id))};for(const e of LORE.all)loop(e.id,[]);
for(const e of LORE.all)for(const n of [].concat(e.need||[]))if(LORE.by[n]&&LORE.by[n].act>e.act)bad(e.id,'needs '+n+' from a later act');
LORE.kids.forEach((k,i)=>{const id='child '+i;need(id,k.need);text(id,k.q);if(!k.a||!k.a.length)bad(id,'no answers');else for(const a of k.a){text(id,a.say);text(id,a.then);if(wc(a.say)>10)ask(id,'answer too long: '+a.say)}});
LORE.grown.forEach((g,i)=>{const id='grown '+i;need(id,g.need);text(id,g.say);if(g.side&&!['stop','turn','teach'].includes(g.side))bad(id,'side "'+g.side+'"')});
for(const d in LORE.drift){need('drift '+d,d);const a=LORE.drift[d];if(!Array.isArray(a)||a.length<2)bad('drift '+d,'wants a list of 2 to 4 versions');else a.forEach(s=>text('drift '+d,s))}
const ids={};for(const s of LORE.sleepers){const id='sleeper '+(s.id||s.n);if(!s.id||ids[s.id])bad(id,'id missing or used twice');ids[s.id]=1;if(!s.n)bad(id,'no name');if(!Array.isArray(s.wake)||!s.wake.length)bad(id,'wake lines missing');else if(!/is it wednesday/i.test(s.wake[0]))ask(id,'first words should be "Is it Wednesday?" (the game says it for them if you leave it out)');
for(const l of s.wake||[])text(id,l);for(const d in s.days||{})if(s.days[d])text(id,s.days[d]);if(s.ask)text(id,s.ask);if(s.why)text(id,s.why);if(s.knows)need(id,s.knows)}
for(const n in LORE.cast){const id='cast '+n,c=LORE.cast[n];if(!['marit','ilse','osric','bettany'].includes(n))bad(id,'nobody by that name sleeps');for(const l of c.wake||[])text(id,l);for(const d in c.days||{})text(id,c.days[d]);for(const [w,l] of c.topics||[]){need(id,w);text(id,l)}}
for(const q in LORE_Q)if(LORE.all.length>60&&LORE.all.filter(e=>e.q==q&&e.know).length<2)ask('question '+q,'fewer than two pieces answer it');
const walk=(id,v)=>{if(typeof v=='string')text(id,v);else if(v&&typeof v=='object')for(const k in v)walk(id,v[k])};walk('fix',LORE.fix);return out}
if(typeof module!='undefined'&&typeof require!='undefined'&&typeof window=='undefined'){const fs=require('fs'),vm=require('vm'),dir=__dirname;Object.assign(globalThis,{LORE,LORE_Q,LORE_ADD,LORE_FOLK,LORE_FIX});
for(const f of fs.readdirSync(dir).filter(f=>/^[a-z0-9]+\.js$/.test(f)))try{const a=LORE.all.length;vm.runInThisContext(fs.readFileSync(dir+'/'+f,'utf8'),{filename:f});console.log(f+': '+(LORE.all.length-a)+' pieces')}catch(e){console.log('!! '+f+' does not run: '+String(e.stack).split('\n').slice(0,4).join(' | '))}
const r=LORE_CHECK();for(const o of r.sort((a,b)=>b.bad-a.bad))console.log((o.bad?'!! ':' ? ')+o.id+': '+o.m);console.log(LORE.all.length+' pieces, '+LORE.kids.length+' child questions, '+LORE.grown.length+' grown lines, '+LORE.sleepers.length+' sleepers. '+r.filter(o=>o.bad).length+' to fix, '+r.filter(o=>!o.bad).length+' advice.')}
