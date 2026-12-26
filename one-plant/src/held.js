'use strict';
// ---------- what is chosen on the belt is in the hand: a seed, a cutting, the axe, anything. Seen while standing and walking, from every side.
// The figure bends one arm (pose hold) and says where that hand is (s.hand). Spear, bow, rod, torch and the piece of metal have their own way of being held
const Held=(()=>{
const OWN=new Set(['','hand','spear','bow','rod','torch','grow']),LONG={axe:1,shovel:1,blade:1};
// the picture for the hand, or null
const now=l=>{const k=G.tool||'';if(OWN.has(k)||G.sprig||G.cup>0||G.ride||Game.demo||UI.instars||!UI.slots)return null;const q=UI.slots.find(q=>q.k===k);if(!q||!q.ic)return null;
 if(k==='glow'&&(l.deep||l.dark||l.cave||l.kind||Game.night>.03))return null;
 if(k==='seed'){const id=curSeed();return id?{k,s:SeedPic.small(SP(id)),z:.8}:null}
 const m=Math.max(q.ic.w,q.ic.h);return{k,s:q.ic,z:LONG[k]?Math.min(1,17/m):Math.min(1,(k.startsWith('w_')?13:k==='charm'?7:11)/m)}};
const draw=(it,s,x,m,y)=>{const h=s&&s.hand;if(!it||!h)return;const f=m.dir===2&&m.flip?-1:1,H=it.s.h*it.z,palm=it.k==='seed';GL.sprite(it.s,x+h[0]*f,y+h[1]+(palm?1:LONG[it.k]?H*.42:H*.36),{s:it.z,flip:f<0,sink:0,flat:1,z:m.y*TS+(m.dir===1?.5:2.5)})};
return{now,draw}})();
