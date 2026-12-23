const load=require('./load.cjs'),N=+process.argv[2]||2000,mode=process.argv[3]||'rep',fs=require('fs');const F=['src/core.js','src/art.js','src/flora.js','src/odd.js','src/genes.js','src/ai.js','src/habits.js','src/drift.js','src/mutate.js'];
const D='/home/user/game-plan/one-plant/data/';const book=process.argv[4]==='nobook'?[]:['data/book.js','data/inventions.js'];
const tail=`;function addSpecies(s){s.id=G.species.length+1;G.species.push(s);return s}var SP=id=>G.species[id-1]||null;function hint(){}var UI={sig:''},Drops={list:[]},Atlas_={};`;
fs.writeFileSync(__dirname+'/stub.js',tail);
const box=load([...book,...F.slice(0,4),__dirname+'/stub.js',...F.slice(4),'/home/user/game-plan/pocket/src/seedbook.js',__dirname+'/sim.js'],`;window.X={grow,Muse,Habit,Seedbook,G,R,GENES,baseG,ctxFor};`);
box.process_exit=()=>process.exit(1);const X=box.X;const t=Date.now(),out=X.grow(N,40,process.argv[5],[]);console.error('ms',Date.now()-t);

{const PL={mild:'soft ground',dry:'dry ground',salt:'salt',cold:'cold ground',dark:'deep shade',rubble:'rubble',edge:'the edge of the drop'};let t='One Plant without AI\n\n150 new plants as they came out of the seed book one after another, not picked. Each has its name, what it grew from and where, and the sentence in the notebook.\n';let g=null,n=0;
for(const o of out){if(o.garden!==g){g=o.garden;t+='\n\nGarden '+(++n)+'\n'}t+='\n'+o.s.name+'\n  '+(o.mate?o.par.name+' and '+o.mate.name:o.par.name)+', in '.replace('in',o.at==='edge'?'at':o.at==='salt'?'on':'in')+PL[o.at]+'\n  '+(o.s.unk?o.s.nq:o.s.note)+'\n'}
fs.writeFileSync('/home/user/game-plan/pictures/one-plant/plants without AI.txt',t);console.log(t)}