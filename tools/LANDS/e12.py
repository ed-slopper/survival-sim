from ed import ed
ed('ways.js',
("for(let y=fl(c-h-15);y<=c+h+9;y++)","for(let y=mx(2,fl(c-h-(x<30?60:15)));y<=mn(l.H-3,c+h+(x<30?60:9));y++)"),
("else{const n=vnoise(x/7,9)*3;if(y<c)","else{const n=vnoise(x/7,9)*3;if(x<30)w[i]=y<c&&d<5+n?5:mx(w[i],10);/* here the wall closes on both sides, whatever the valley does */else if(d>24)continue;else if(y<c)"),
)
