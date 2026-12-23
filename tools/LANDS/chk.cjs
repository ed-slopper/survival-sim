const c=require('./sim.cjs').ctx();const S=[1,2,3,4,5,77,901,4242,55555,987654];
const must=[['arch','tram','spire','tramtop','roof','pole'],['seawall','crane','light','ship','ribs','anchor','barley','boat','shed'],['giant','last','station','wagon','mast','picker','stump'],['fall','icepond','tower','pipe','gazebo','glasshouse','top'],['wheel','seal','head','clock','statue','hand','bell','rim']];
for(let n=0;n<10;n++){let bad=[],ms=0,mk=0,cnt={};for(const s of S){const t=Date.now();const l=c.src(n,s);ms=Math.max(ms,Date.now()-t);mk+=l.marks.length/S.length;
 const W=l.W,see=new Uint8Array(l.N),I=(x,y)=>(y|0)*W+(x|0),q=[I(l.pod[0],l.pod[1]+1.3)];see[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(!see[j]&&!l.solid[j]&&!l.water[j]){see[j]=1;q.push(j)}}
 // without crossing the crack or deep cold
 const s2=new Uint8Array(l.N),q2=[q[0]];s2[q[0]]=1;for(let h=0;h<q2.length;h++)for(const d of[1,-1,W,-W]){const j=q2[h]+d;if(!s2[j]&&!l.solid[j]&&!l.water[j]&&!l.can[j]&&l.need[2][j]<.74){s2[j]=1;q2.push(j)}}
 const P={church:[l.church[0]+.5,l.church[1]+3],gate:[l.gate[0]+.5,l.gate[1]+1.4],stairs:[l.stairs[0]+.5,l.stairs[1]+1.8],pond:[l.pond[0]+.5,l.pond[1]-4.6]};l.faces.forEach((f,i)=>P['face'+i]=[f.x,f.y+.6]);l.relics.forEach((f,i)=>P['rel'+i]=[f.x,f.y+.3]);l.spots.forEach(f=>P[f.name]=[f.x,f.y]);
 for(const k in P)if(!see[I(...P[k])])bad.push(s+':'+k);if(!s2[I(...P.church)])bad.push(s+':church-start');if(!s2[I(...P.stairs)])bad.push(s+':stairs-start');if(l.faces.length<3)bad.push(s+':faces'+l.faces.length);if(l.finds.length<14)bad.push(s+':finds'+l.finds.length);
 if(!l.canX&&!s2[I(...P.gate)])bad.push(s+':gate-start');
 for(const t of must[n%5]){const k=l.marks.filter(m=>m.t===t).length;(cnt[t]=cnt[t]||[]).push(k)}const pl=l.plantAt;for(let b=-3;b<4;b++)for(let a=-3;a<4;a++)if(l.solid[I(pl[0]+a,pl[1]+b)]&&Math.hypot(a,b)<2.6)bad.push(s+':solid by plant')}
 console.log(n,'max'+ms+'ms','marks'+(mk|0),JSON.stringify(cnt).replace(/"/g,''),bad.join(' '))}
