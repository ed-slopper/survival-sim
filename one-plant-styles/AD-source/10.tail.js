// ---------- 12. THE DOOR. who = a name from WHO, or a description (from person() or by hand). Side faces right; mirror it for left.
// draw(who, dir, frame, act, options): dir front|side|back; act idle|walk|carry|dig|water|sit|talk|blink|sleep
const ORDER=['man','woman','wizard','shop','soldier','miner','music','gran','child','hunter'],ACTS={idle:1,walk:4,carry:4,dig:4,water:4,sit:1,talk:4,blink:1,sleep:1};
const api={ORDER,ACTS,EXTRA:['manWalk','hunterBack'],WHO,SK,lean:0,short:1,person,HAIR,HAT,BEARD,W_,PROP,CAPS,SKINS,of,figure,visage,sleeperLook,castLook,sleeperWear,sleeperFix,CAST:Object.keys(CASTS),JOBS:Object.keys(JOBF),mixTraits,toneOf,
 draw(n,dir,fr,act,o={}){const m=typeof n==='string'&&!WHO[n]&&/^(.*?)(Walk|Back)$/.exec(n);if(m){n=m[1];dir=m[2]==='Walk'?'side':'back';if(m[2]==='Walk')fr=fr||0}const L=typeof n==='object'?n:WHO[n],f=build(L,dir||'front',fr===undefined?null:fr,act,o);
  if(act==='sleep'){if(dir==='side'){const g=f.turned();return g.done()}return f.done()}return f.done(GY+1)},
 // head and shoulders, 64 x 64. options: mouth (open), shut (eyes)
 portrait(n,o={}){return build(typeof n==='object'?n:WHO[n],'front',null,'portrait',o).done()}};
return api})();
