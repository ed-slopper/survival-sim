from ed import ed
ed('drain.js',
("const LV=[0,0,0,.5,.8,1],AWAY=4,GONE=8;","const LV=[0,0,0,.5,.8,1],AWAY=4,GONE=8,KNOW=10; // KNOW: so many days until somebody who came to live there knows a land well enough to look after it"),
("d.a=d.a||{};return d}","d.a=d.a||{};d.s=d.s||{};return d}"),
("const settled=n=>livesIn(n).length>0,","const settled=n=>{const f=g().s[n];return f!==undefined&&G.day-f>=KNOW},"),
("for(const x of G.lands){rooted(x);if(","for(const x of G.lands){rooted(x);if(livesIn(x.n).length){if(q.s[x.n]===undefined)q.s[x.n]=G.day}else delete q.s[x.n];if("),
("return{LV,AWAY,GONE,","return{LV,AWAY,GONE,KNOW,"),
)
