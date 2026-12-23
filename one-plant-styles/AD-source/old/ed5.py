from edlib import ed
ed('AD.people.js',[
("BODY={leg:20.4,tor:12.4,neck:2,sh:6.4","BODY={leg:21.6,tor:12.4,neck:2.2,sh:6.2"),("lw:5.4,aw:4.2}","lw:5.2,aw:3.9}"),
("function head(f,s,L){","// the box is drawn 9 x 10 and squeezed to 8 x 8, so heads stay small on the body\nconst qx=x=>x<=4?x:x>=5?x-1:4,qy=y=>y<0?1.6+y*.8:y<3?1.6+y*.467:y<=6?y:y>=7?y-1:6;\nfunction head(f,s,L){"),
("const sk=L.skin,X=s.head[0]-4,Y=s.head[1]-10,t=s.t,fx=x=>t>0?X+x:X+8-x","const sk=L.skin,X=s.head[0]-4,Y=s.head[1]-9,t=s.t,fx=x=>t>0?X+qx(x):X+7-qx(x)"),
("[t>0?X+x:X+9-x,Y+(y<0?y+1:y<3?1+y*2/3:y)]","[t>0?X+qx(x):X+8-qx(x),Y+qy(y)]"),
("f.px(fx(x),Y+y,m||sk","f.px(fx(x),Y+Math.round(qy(y)-(y<3?.01:0)),m||sk"),
("s.H={X,Y:Y+1};","s.H={X:X-.5,Y:Y+1.6};"),
("const my=e.soft?-1:0;","const my=0;"),
("px(e.soft?'5,5,5 5,6,2.2 6,5,3.6':'5,5,4.4 5,6,5 6,6,3.4 5,7,1.8'","px('5,5,5 6,5,3.6 5,6,2'"),
("(e.big?' 6,7,2 4,6,4':'')","(e.big?' 6,6,2 4,6,4':'')"),("px('5,6,3.6 6,6,3 3,6","px('5,5,4 6,6,3 3,6"),
("px('4,8,1 5,8,1 6,8,1',c)}};\nconst HAT","px('4,8,1 6,8,1',c)}};\nconst HAT") if 0 else ("X=s.head[0]-4,Y=s.head[1]-10,nk","X=s.head[0]-4,Y=s.head[1]-9,nk"),
("[X+(s.t>0?4.2:4.8)+back,Y+8]","[X+(s.t>0?3.8:4.2)+back,Y+7]"),
("(L.face||{}).wide?5.6:(L.face||{}).soft?3.4:4)","(L.face||{}).wide?5.4:(L.face||{}).soft?3.2:3.8)"),
(".98,1.2 .8,1.42" if 0 else "1.02,1.16 .8,1.42 .4,1.56 -.4,1.58 -.8,1.44 -1.02,1.18","1,1.2 .9,1.6 .5,1.74 -.4,1.76 -.88,1.64 -1,1.2"),
("'-.5,1.2 -.52,1.5','.02,1.24 0,1.52','.5,1.16 .52,1.48'","'-.5,1.25 -.55,1.68','.02,1.3 0,1.7','.5,1.2 .56,1.66'"),
("ball:[x-1,y-1,s.b.wa*1.15,s.b.tor*.8]","ball:[x-1,y+1,s.b.wa*1.2,s.b.tor*1.05]"),
])
ed('AD.cast.js',[
("hR:[6.6,-21.4],sway","hR:[5.4,-20.6],sway"),("leg:20.8,tor:11.8","leg:22,tor:11.8"),("leg:20.4,tor:13,flare","leg:21.4,tor:13,flare"),("leg:18.4,tor:14.4","leg:19.6,tor:14.4"),("leg:21.2,tor:12.8","leg:22.4,tor:12.8"),("leg:19.6,tor:12,","leg:20.8,tor:12,"),("leg:22.8,tor:12.6","leg:24.2,tor:12.8"),("leg:16,tor:11.8","leg:17,tor:11.8"),("leg:12.4,tor:9.4","leg:13.6,tor:9.4"),("leg:20.4,tor:14,lw","leg:21.6,tor:14,lw"),
("hR:[6,-12.4],tS","hR:[5.6,-11.4],tS"),("PROP.quiver(f,s,1)}","PROP.quiver(f,s,-1)}"),
])
