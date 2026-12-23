const b=require('./load.cjs')(['src/core.js','src/art.js','src/flora.js','src/odd.js','src/genes.js','src/ai.js','src/habits.js','src/drift.js','src/mutate.js'],`;window.X={Muse,Habit,GENES,Flora,Odd}`);
const{Muse,Habit,Flora}=b.X;for(const d of Habit.DO){const a=Muse.SAY(d);const one=a.filter(x=>!/\. /.test(x));console.log(one.length,d,'|',a.join(' | '))}console.log(Object.keys(Flora));
