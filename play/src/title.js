'use strict';
// the version, small in the corner of every menu
if(typeof VERSION!=='undefined'){const v=document.createElement('div');v.id='vers';v.textContent=VERSION;document.body.append(v);document.head.append(Object.assign(document.createElement('style'),{textContent:'#vers{position:fixed;left:14px;bottom:10px;z-index:90;color:#fff;opacity:.7;font:300 14px "Segoe UI Light","Segoe UI",system-ui,sans-serif;letter-spacing:.04em;pointer-events:none;user-select:none;display:none}body:has(#menu.show,#menu.maker,#saves,#stars .way) #vers{display:block}'}))}
// ---------- the name of the game grows with it. It starts as Last Plant; what has once been reached stays (G.name_, kept in the save).
// Seen in the stars (sky.js), and on the page where a new person is made: there it is the furthest any garden ever came
const Title=(()=>{
const KEY='oneplant.title';
const plants=()=>G.lands.reduce((a,l)=>a+(l.pop||0),0),me=()=>(G.people||[]).find(p=>p.id===G.self),folk=()=>(G.people||[]).filter(p=>!p.dead&&!p.vis).length;
// a garden is this many plants. A forest is as much green ground, in all lands together and wherever it lies, as this share of the flat ground one wakes on, up to the cliffs around it
const GARDEN=200,SHARE=.8,RULE=2,floors=new WeakMap();
const floor=l=>{let n=floors.get(l);if(n)return n;if(!l.wall||!l.pod)return l.ok||l.N;const W=l.W,s=l.I(l.pod[0],l.pod[1]+1),o=new Uint8Array(l.N),q=[s];o[s]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(j>=0&&j<l.N&&!o[j]&&l.wall[j]===l.wall[s]){o[j]=1;q.push(j)}}floors.set(l,n=q.length);return n};
const grown=()=>{let n=0;for(const l of G.lands)if(l.pop&&l.green)for(let i=0;i<l.N;i++)if(l.green[i]>.34)n++;return n},forest=()=>grown()>=floor(G.lands[0])*SHARE;
const STEPS=[['Last Plant',()=>true],['Last Garden',()=>plants()>=GARDEN],['Last Forest',()=>forest()],
 ['Last Couple',()=>{const m=me();return!!(m&&m.mate)}],['Last Child',()=>{const m=me();return(G.stat.kids||0)>0||!!(m&&m.kids&&m.kids.length)}],
 ['Last Town',()=>folk()>=12],['Last Nation',()=>folk()>=100],
 // the whole of it: every land awake
 ['One Plant',()=>LANDS.every((_,n)=>G.lands.some(l=>l.n===n&&l.awake))]];
// the numbers were far smaller once (10 and 100): a garden or forest named by those is measured again, one time
try{if(+localStorage.getItem(KEY+'.v')!==RULE){if([1,2].includes(+localStorage.getItem(KEY)))localStorage.removeItem(KEY);localStorage.setItem(KEY+'.v',RULE)}}catch(e){}
const best=()=>{try{return clamp(+localStorage.getItem(KEY)||0,0,STEPS.length-1)|0}catch(e){return 0}};
function rank(){if(!G.lands||!G.lands.length||!G.stat)return 0;let r=clamp(+G.name_||0,0,STEPS.length-1)|0;for(let k=STEPS.length-1;k>r;k--){let ok=false;try{ok=STEPS[k][1]()}catch(e){}if(ok){r=k;break}}return r}
const tab=r=>{document.title=STEPS[r][0]};
const has=()=>clamp(+G.name_||0,0,STEPS.length-1)|0;
function note(){if(Game.demo||!G.land)return;const r=has();if(r>best())try{localStorage.setItem(KEY,r)}catch(e){}tab(r)}
// earned a new one? Then up to the stars with it (sky.js), as soon as there is a quiet moment above the ground
function check(now){if(Game.demo||!G.land)return;const r=rank();if(r<=has())return;if(!now&&(Game.paused||Game.busy||UI.open||UI.talking||G.deep||Game.fade>.02||G.ride||G.me.hz||Jump.air||Start.lying()||Space.to||Space.stack.length))return;G.name_=r;note();if(!now&&typeof Sky!=='undefined')Sky.rise(r)}
let wait=3;const play=Game.play;Game.play=function(dt){const r=play.apply(this,arguments);if((wait-=dt)<0){wait=1;check()}return r};
const save=Game.save;Game.save=function(){note();return save.apply(this,arguments)};
const begin=Game.begin;Game.begin=function(sv){const r=begin.apply(this,arguments);if(!this.demo&&sv){/* gardens from before the names have what they earned */if(G.nameV!==RULE&&[1,2].includes(+G.name_))G.name_=undefined;if(G.name_===undefined)G.name_=rank();note()}if(!this.demo)G.nameV=RULE;return r};
// the drawn name on the page of a new person (ui/make/logo.cjs makes the pictures). Only the last one has the crack
const start=Maker.start;Maker.start=function(){const b=best(),m=document.querySelector('#menu');if(b<STEPS.length-1){m.style.setProperty('--i-title','url("'+new URL('ui/mix/title_'+b+'.png',document.baseURI).href+'")');m.style.setProperty('--th','112')}else for(const k of['--i-title','--th'])m.style.removeProperty(k);tab(b);return start.apply(this,arguments)};
return{floor,grown,rank:has,note,check,best,STEPS}})();
