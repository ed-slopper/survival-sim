const ORDER=['man','woman','wizard','shop','soldier','miner','music','gran','child','hunter'];
// draw('man'), draw('man','side',0..3), draw('man','back',0..3), draw('manWalk'), draw('hunterBack'). Side faces right.
const draw=(n,dir,fr)=>{const m=typeof n==='string'&&/^(.*?)(Walk|Back)$/.exec(n);if(m){n=m[1];dir=m[2]==='Walk'?'side':'back';if(m[2]==='Walk')fr=fr||0}return build(typeof n==='object'?n:WHO[n],dir||'front',fr===undefined?null:fr).done()};
return{ORDER,EXTRA:['manWalk','hunterBack'],WHO,draw}})();
