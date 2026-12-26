'use strict';
// ---------- the name of the game grows with it. It starts as Last Plant; what has once been reached stays (G.name_, kept in the save).
// Seen for a moment when a garden opens, and on the page where a new person is made: there it is the furthest any garden ever came
const Title=(()=>{
const KEY='oneplant.title',HOLD=4.2;
const plants=()=>G.lands.reduce((a,l)=>a+(l.pop||0),0),me=()=>(G.people||[]).find(p=>p.id===G.self),folk=()=>(G.people||[]).filter(p=>!p.dead&&!p.vis).length;
// name, and from when on
const STEPS=[['Last Plant',()=>true],['Last Garden',()=>plants()>=10],['Last Forest',()=>plants()>=100],
 ['Last Couple',()=>{const m=me();return!!(m&&m.mate)}],['Last Child',()=>{const m=me();return(G.stat.kids||0)>0||!!(m&&m.kids&&m.kids.length)}],
 ['Last Town',()=>folk()>=12],['Last Nation',()=>folk()>=100],
 // the whole of it: every land awake
 ['One Plant',()=>LANDS.every((_,n)=>G.lands.some(l=>l.n===n&&l.awake))]];
const best=()=>{try{return clamp(+localStorage.getItem(KEY)||0,0,STEPS.length-1)|0}catch(e){return 0}};
function rank(){if(!G.lands||!G.lands.length||!G.stat)return 0;let r=clamp(+G.name_||0,0,STEPS.length-1)|0;for(let k=STEPS.length-1;k>r;k--){let ok=false;try{ok=STEPS[k][1]()}catch(e){}if(ok){r=k;break}}return r}
const tab=r=>{document.title=STEPS[r][0]};
function note(){if(Game.demo||!G.land)return;const r=rank();if(r)G.name_=r;if(r>best())try{localStorage.setItem(KEY,r)}catch(e){}tab(r)}
const el_=r=>{const d=el('div','');d.id='title';d.textContent=STEPS[r][0];return d};
function show(){const old=document.querySelector('#title');if(old)old.remove();const d=el_(rank());document.body.append(d);setTimeout(()=>d.classList.add('out'),HOLD*1000);setTimeout(()=>d.remove(),HOLD*1000+1600)}
const save=Game.save;Game.save=function(){note();return save.apply(this,arguments)};
const begin=Game.begin;Game.begin=function(sv){const r=begin.apply(this,arguments);if(!this.demo){note();if(sv)show()}return r};
// the drawn name on the page of a new person (ui/make/logo.cjs makes the pictures). Only the last one has the crack
const start=Maker.start;Maker.start=function(){const b=best(),m=document.querySelector('#menu');if(b<STEPS.length-1){m.style.setProperty('--i-title','url("'+new URL('ui/mix/title_'+b+'.png',document.baseURI).href+'")');m.style.setProperty('--th','112')}else for(const k of['--i-title','--th'])m.style.removeProperty(k);tab(b);return start.apply(this,arguments)};
document.head.append(Object.assign(document.createElement('style'),{textContent:
'#title{font-family:var(--head),var(--read),serif;font-weight:700;color:#fbe8c0;text-shadow:0 3px 0 #4a2418,0 0 18px #1a1020aa;text-align:center;line-height:1;white-space:nowrap;pointer-events:none}'+
'#title{position:fixed;left:0;right:0;top:17vh;z-index:8;font-size:min(13vw,17vh);animation:ttl 1.6s .5s both;transition:opacity 1.5s}#title.out{opacity:0!important;animation:none}@keyframes ttl{from{opacity:0}to{opacity:1}}'}));
return{rank,note,best,show,STEPS}})();
