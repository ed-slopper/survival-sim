from ed import ed
ed('quay.js',
("UP=70","UP=44"),
("const y1=HZ+5+vnoise(x/17,sd+3)*8+(vnoise(x/5,sd)-.5)*2;","const y1=HZ-3+vnoise(x/21,sd+3)*11+(vnoise(x/5,sd)-.5)*2;"),
("n=fbm(x/12+sd,y/10+sd),k=clamp(d/14);if(n>.62-k*.09)z=mx(z,n>.72-k*.07?8:n>.665-k*.08?5:2)}}","n=fbm(x/19+sd,y/15+sd),k=clamp(d/16);if(n>.63-k*.1)z=mx(z,n>.7-k*.09?8:4)}}"),
("const n=clamp((S.sunC[0]+S.sunC[1])*.8);","""// what the wind carries here is salt: it makes the air white, not red
   let w=null;try{w=Season.at(l)}catch(e){}const u=w&&w.dust>.02?clamp(w.dust):0;if(u){S.sunC=S.sunC.map((q,i)=>q/lerp(1,[.62,.4,.24][i],u)*lerp(1,.62,u));S.amb=S.amb.map((q,i)=>q/lerp(1,[1.02,.78,.6][i],u)*lerp(1,1.06,u))}
   const n=clamp((S.sunC[0]+S.sunC[1])*.8);"""),
)
