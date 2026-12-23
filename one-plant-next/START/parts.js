// ---------- the land's work, in pieces. Something that yields is run a little in every frame; if the player sleeps, travels or the game is kept, the rest of it is done at once
const WQ=[];let wf=null,flushing=0;
const working=()=>WQ.length>0;let wat='';const mark=m=>{wat=typeof m==='string'?m:Object.keys(m).slice(0,2).join()};const what=()=>WQ.length?(Array.isArray(WQ[0])?'fn':'')+wat+WQ.length:'';
function soon(g){WQ.push(g)}
function piece(){const g=WQ[0],l=wf&&wf.g===g?wf.l:null;if(Array.isArray(g)){WQ.shift();g.forEach(f=>f());return}
 // what the step keeps in mind between two pieces must not leak into what the player does meanwhile
 if(l){l._wild=wf.w;l._mp=wf.m}const r=g.next();if(r.done){if(WQ[0]===g)WQ.shift();wf=null;return}if(r.value)wf={g,l:r.value};if(wf){const l=wf.l;wf.w=l._wild;wf.m=l._mp;l._wild=0;l._mp=null}}
function flush(){if(flushing)return;flushing=1;try{while(WQ.length)piece()}finally{flushing=0}}
function pieces(ms){if(!WQ.length||flushing)return;const t=performance.now();try{do piece();while(WQ.length&&performance.now()-t<ms)}catch(e){console.warn('work',e);WQ.shift();wf=null}lastW=performance.now()-t}
// the maps go to the picture between two pieces of work, not after each and not in a frame that already worked long
let lastW=0,shown=0;const mayShow=()=>{shown++;if(WQ.length&&(lastW>9||shown<8)&&shown<24)return false;shown=0;return true};
// one breath of the land, as its parts have laid it over one another: water, season, earth, plants, wind, company. Says each time which land it is about
function*stepG(l,b=1){if(!l.v3||l.deep||!l.waterG||typeof Water==='undefined'||!Water.of(l)){l.step(b);return}const k=G.land!==l?3:1;const gr=l.grass0&&!Game.demo&&l.grass0(),b0=b;const over=function*(g){let r;while(!(r=g.next()).done)yield l;return r.value};
 b*=yield*over(l.waterG(k));if(l.ex&&l.ex.season&&typeof Season!=='undefined')b*=Season.vigor(l);yield*over(l.earthG(k));yield l;l._wild=1;yield*over(l.baseG(b));yield l;Soil.gust(l,b);l._wild=0;yield l;if(l.guildWork)l.guildWork();if(gr){yield l;yield*over(l.grassG(b0));l.count()}}
// whoever stands behind something that grows is seen: stem and trunk open round them like the leaves do, a clean gap and no mesh. a[k-1]: 1 leaves step aside, 2 all of it does
if(typeof GL!=='undefined'){const fx=GL.fx;GL.fx=(a,k,s,X,Y,o)=>{if(fx)fx(a,k,s,X,Y,o);const m=G.me;if(!m||o.canopy||Game.demo||climbing()||!GL.see||!GL.see[3])return;const n=s.name;if(a[k-1]===1){a[k-1]=2;return}
 const z=o.z===undefined?Y:o.z,my=m.y*TS;
 // and a low spreading thing, when it hangs before their face
 if(s.flex===1&&s.h>=20&&!o.flat&&z>my+1&&ab(X-m.x*TS)<s.w/2+3&&Y-(o.lift||0)-s.h<my-9){a[k-1]=2;return}
 if(!n||n[0]!=='f'||n[1]!=='o'||n[2]!=='_'||n[3]!=='t'&&n[3]!=='r')return;if(z>my+1&&ab(X-m.x*TS)<s.w/2+9&&Y-my<260)a[k-1]=2}}

// keeping the game: the maps are written out beforehand, one a frame, and the save finds them ready
function*warm(){for(const l of G.lands)for(const n of['live','age','root','worn','water','soil']){if(l[n])Game.pack(n==='soil'?soilOut(l):l[n]);yield}}
const keepSoon=()=>{soon(warm());soon([()=>Game.save()])};
