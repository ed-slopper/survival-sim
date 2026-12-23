// many seeds: every cave can be walked from top to bottom (and so back), with only the soft mud dug
global.window=global;const fs=require('fs'),vm=require('vm');const G_=__dirname+'/../';
const core=fs.readFileSync(G_+'../JOIN3/game/src/core.js','utf8').split("// input")[0];
const src=fs.readFileSync(G_+'part1.js','utf8').replace("'use strict';",'')+'return{plan,walk}})();globalThis.C=Cave';
vm.runInThisContext(core+';'+src);let near=0,n=0,bad=0,soft=0,t0=Date.now(),mx=0,way=0;const N=+process.argv[2]||300;
for(let s=0;s<N;s++)for(let k=0;k<4;k++){const t=Date.now();let p;try{p=C.plan(s*7919%1000003+37,k,k===3,s%3>0)}catch(e){bad++;console.log(e.message);continue}mx=Math.max(mx,Date.now()-t);n++;const w=C.walk(p,1);if(!w)bad++;if(!C.walk(p,0))soft++;way+=p.way;if(!p.X.every(v=>v>4)||Math.hypot(p.X[0]-p.E[0],p.X[1]-p.E[1])<12)near++}
console.log({caves:n,bad,needDigging:soft,ms:(Date.now()-t0)/n|0,worst:mx,way:way/n,near});
if(process.argv[3]){for(let k=0;k<4;k++){const p=C.plan(+process.argv[3],k,k==3,true);console.log(k);for(let y=0;y<52;y++){let r='';for(let x=0;x<64;x++){const i=((y*4+2)*p.gw+x*4+2);r+=Math.hypot(x-p.E[0],y-p.E[1])<1?'E':Math.hypot(x-p.X[0],y-p.X[1])<1?'X':p.F[i]<0?(p.A[i*4+2]>130?'~':' '):p.A[i*4+1]>90?'o':'#'}console.log(r)}}}
