from ed import ed
ed('quay.js',
("T.push({x:t0+k*gap+r.int(7)-3,l:22+r.int(12),w:5.5+r.next()*1.6,z:k===1?6:4})","T.push({x:t0+k*gap+r.int(7)-3,l:21+r.int(12),w:7.5+r.next()*2.5,z:k===1?6:4,m:.34+r.next()*.2,q:r.chance(.5)?1:-1})"),
("const v_=sh(t.x)-y,q=ab(x-t.x-Math.sin(y/9)*1.2);if(v_>=-2&&v_<t.l&&q<t.w*(v_>t.l-6?Math.sqrt(mx(0,1-((v_-t.l+6)/6)**2)):1)+mx(0,5-v_)*.9)z=mx(z,t.z)}",
 "const v_=sh(t.x)-y,u=x-t.x-v_*t.m,q=u*t.q/t.w,e=v_/t.l;/* they all lean one way, broken off square, one corner gone, the outer part sunk lower */if(v_>=-2&&e<1&&ab(q)<1+mx(0,6-v_)*.12&&!(e>.68&&q>.1)&&!(e>.3&&e<.42&&q<-.55))z=mx(z,e>.6?2:t.z);else if(e>1.12&&e<1.3&&q>-.7&&q<.05)z=mx(z,2)}"),
("ab(y-ye)>5.5+(vnoise(x/5,sd)-.5)*3)z=mx(z,d<7?4:d<14?9:15)}","ab(y-ye)>8+(vnoise(x/5,sd)-.5)*3){const o=y<ye?ye-y-8:99;z=mx(z,mn(d<7?4:d<14?9:15,o<7?4:o<14?9:15))}}"),
("b=-3;b<4;b++)w[l.I(x,y+b)]=0}\n","b=-3;b<6;b++)w[l.I(x,y+b)]=0}\n"),
)
ed('ways.js',
("h:x=>5.2+(vnoise(x/6.5,l.seed%77)-.5)*3","h:x=>7.6+(vnoise(x/6.5,l.seed%77)-.5)*3"),
("else if(d<3.5+vnoise(x/7,9)*4&&w[i]>10&&vnoise(x/11,y<c?3:4)>.38)w[i]=10}}return w}","else{const n=vnoise(x/7,9)*3;if(y<c)w[i]=mn(w[i],d<5+n?5:d<11+n?10:99);else if(d<3+n&&w[i]>10&&vnoise(x/11,4)>.38)w[i]=10}}}return w}"),
("for(let y=fl(c-h-9);y<=c+h+9;y++)","for(let y=fl(c-h-15);y<=c+h+9;y++)"),
)
