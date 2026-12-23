'use strict';
// people out of one kit (model "folk"). Folk(model folk, model player).person(look) -> {bones, k, draw:[{part, near, cards, far, sc, of, tint}]}
// near, cards, far: [first index, count] or null. sc, of: what uSc and uOf must be for this piece. bones: rest places, same order as the player's.
// moves come from the player; their root way (R) is taken times k. look: see crew.json for fourteen worked examples
const Folk=(F,P)=>{
const lin=h=>h?[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)):null; // the page works with 2.2
const wear=L=>{const h=L.head,t=L.top||0,hat=L.hat,W=[['boots',L.bootC||'#6b4630'],['pants',L.pantC],['hands',L.skin],['head'+h,L.skin],['head'+h+'i',L.eyeC],['brow'+h,L.browC||L.hairC]],hv=hat!==undefined&&hat!==null;
 W.push(['top'+t,t===5?L.shirtC||'#e8dcc4':L.topC]);if([0,2,4,5,6].includes(t))W.push(['trim'+t,L.trimC||L.topC]);if([0,2,3,4,5].includes(t))W.push(['det'+t,null]);
 const r=L.hair;if(r!==undefined&&r!==null){W.push(['hair'+r,L.hairC]);if(!hv)W.push(['hair'+r+'t',L.hairC]);if([4,6,9].includes(r))W.push(['hair'+r+'b',L.bandC||'#b8463a'])}
 for(const b of L.beard||[])W.push([b,L.hairC]);
 if(hv){W.push(['hat'+hat,hat===4?null:L.hatC]);if(hat===0||hat===4)W.push(['hat'+hat+'b',L.bandC||'#5a4030'])}
 for(const[k,c]of[['skirt0','skirtC'],['skirt1','skirtC'],['scarf','scarfC'],['shawl','shawlC'],['bib','pantC'],['bibdet',0],['apron',0],['glasses',0]])if((L.add||[]).includes(k))W.push([k,c?L[c]:null]);return W};
const B0=P.bones,ix=n=>B0.findIndex(b=>b.n===n),pv=B0[0].at,hp=B0[ix('head')].at;
const grp=n=>n==='body'||/^(th|sh|ft)[RL]$/.test(n)?'L':/^(head|beard|eye|lid|hat)/.test(n)?'H':'T';
const person=L=>{const K=F.kinds[L.kind],a=K.leg,b=K.trunk,c=K.head,hq=[0,1,2].map(i=>pv[i]*a+(hp[i]-pv[i])*b);
 // each group of pieces: p -> p*s+o
 const G={L:{s:a,o:[0,0,0]},T:{s:b,o:[0,1,2].map(i=>pv[i]*(a-b))},H:{s:c,o:[0,1,2].map(i=>hq[i]-hp[i]*c)}},E=F.eyes['head'+L.head];
 const bones=B0.map(q=>{const g=G[grp(q.n)],e=/^(eye|lid)/.test(q.n)?E[q.n.endsWith('R')?0:1]:q.at;return{n:q.n,p:q.p,at:e.map((v,i)=>v*g.s+g.o[i])}});
 const draw=[];for(const[p,col]of wear(L)){const e=F.parts[p];if(!e)continue;const g=G[F.grp[p]];draw.push({part:p,near:e.n||null,cards:e.c||null,far:e.f||null,sc:F.scale.map(v=>v*g.s),of:F.off.map((v,i)=>v*g.s+g.o[i]),tint:lin(col)})}
 return{bones,k:a,draw,moves:K.moves||''}};
return{person,wear}};
if(typeof module!=='undefined')module.exports={Folk};
