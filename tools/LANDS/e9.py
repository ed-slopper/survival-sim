from ed import ed
ed('white.js',
("l.need[1][i]=mx(l.need[1][i],.6)","l.need[1][i]=.4"),
("q.rake=[at(yl)-8.5,yl+7.5]","q.rake=[at(yl)-9,yl+9]"),("q.seat=[q.lx-9,q.ly+4]","q.seat=[q.lx+4,q.ly+9]"),
("const b=back(l);for(const[i,d]of l.wetland){const k=clamp((d-b)/2.2);if(k>0)l.wet[i]=mx(l.wet[i],.42+.45*k)}","const b=back(l),s=typeof Season!=='undefined'&&Season.state?Season.state(l):null,W=l.W;for(const[i,d]of l.wetland){const k=clamp((d-b)/2.2);if(k>0){l.wet[i]=mx(l.wet[i],.5+.45*k);if(s&&s._pd&&!l.live[i])s._pd[i]=mx(s._pd[i],clamp((d-b-1.5)/3)*clamp((vnoise((i%W)/6,(i/W|0)/3.2)-.47)*3.4)*.9)}}"),
)
ed('drain.js',("return was(l,i,s)*fruit()","return was(l,i,s)*fruit()*(free(l)&&on()?.35:1)"),("wither(x,.14)","wither(x,.3)"))
