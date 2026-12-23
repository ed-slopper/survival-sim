def ed(fn,reps):
    s=open(fn).read()
    for a,b in reps:
        assert a in s,(fn,a[:80]); s=s.replace(a,b,1)
    open(fn,'w').write(s)
if __name__=="__main__": ed('AD.fig.js',[("v=mix((up||lf)[0],'#1c0c26',.3)","v=mix((up||lf)[0],(up||lf)[1],.12)"),("v=mix((rt||dn)[1],(rt||dn)[0],.55)","v=mix((rt||dn)[1],(rt||dn)[0],.25)")])
if __name__=="__main__": ed('AD.people.js',[
("kn=ik(h,an,len*.5+.25,len*.5+.25,side?-1:sd>0?-1:1)","dl=Math.hypot(an[0]-h[0],an[1]-h[1]),sl=side?Math.max(dl/2+.15,len*.5+.1):dl/2+(i?.08:.02),kn=ik(h,an,sl,sl,side?-1:sd>0?-1:1)"),
("return{S,E:ik(S,H,b.up,b.fo,be),H}};","let E=ik(S,H,b.up,b.fo,be);if(!side){const E2=ik(S,H,b.up,b.fo,-be),q=e=>e[1]+(e[0]-S[0])*sd*.75;if(q(E2)>q(E))E=E2}return{S,E,H}};"),
("f.paint(f.line([a.S,e,m],w+.5,w+.3,w+.5),sl.col","f.paint(f.line([a.S,e,m],w+.3,w,w+.2),sl.col"),
# neck before clothes
("function head(f,s,L){const sk","function neck(f,s,L){const X=s.head[0]-4,Y=s.head[1]-10,nk=s.neck,back=s.dir==='side'?-.8:0;f.paint(f.line([[nk[0],nk[1]+2.4],[X+(s.t>0?4.2:4.8)+back,Y+8]],(L.face||{}).wide?5.6:(L.face||{}).soft?3.4:4),L.skin,{t:2,c:.6})}\nfunction head(f,s,L){const sk"),
(" const nk=s.neck;f.paint(f.line([[nk[0],nk[1]+1.8],[X+4.3+(s.dir==='side'?-.8:0),Y+8]],e.wide?5.4:3.9),sk,{t:1.9,c:.6});\n",""),
("px('8,5,4 9,5,3 8,6,2')","px('8,5,4 8,6,2 7,5,4')"),
("L.brow||L.hair.col,e.thin?2:1.4)","L.brow||L.hair.col,e.thin?2.4:2)"),
("6.4,.2 8,2 8.2,4.4 7.9,6.6 7.4,8.4","6.4,.2 8,2 8,4.4 7.9,6.6 7.4,8.4"),
("if(!B)f.shade(f.poly(p('0,2 9,2 9,3.2 0,3.2')),-1,null)},\n wizard","if(!B)f.shade(f.poly(p('0,2 9,2 9,2.8 0,2.8')),-.7,null)},\n wizard"),
# round bodies
("shirt(f,s,c,o={}){const l=o.len||1.08;","shirt(f,s,c,o={}){const l=o.len||1.08;if(s.b.belly&&s.dir!=='side'){const[x,y]=s.T(0,.62),w=s.b.wa;f.paint(f.soft(s.uv('-.45,-.04 .45,-.04 .98,.03 1.03,.3 1.04,.6 1.02,.9 .8,1.12 0,1.2 -.8,1.12 -1.02,.9 -1.04,.6 -1.03,.3 -.98,.03')),c,{t:3,ball:[x-1,y-1,w*1.12,s.b.tor*.72]});return}"),
("apron(f,s,c,v0=.8,l=1.8,o={}){","apron(f,s,c,v0=.8,l=1.8,o={}){if(s.b.belly&&s.dir==='front'){const[x,y]=s.T(0,.7);f.paint(f.soft(s.uv('-1.04,.72 -.5,.86 .1,.9 .6,.86 1.04,.7 1.05,.95 .98,1.2 .84,1.5 0,1.56 -.84,1.52 -.98,1.2 -1.05,.96')),c,{t:3,ball:[x-1,y-1,s.b.wa*1.15,s.b.tor*.8]});const k=f.last;for(const q of['-.5,1.2 -.52,1.5','.02,1.24 0,1.52','.5,1.16 .52,1.48'])f.pen(s.uv(q),1,k);f.paint(f.line(s.uv('-1.03,.74 -.5,.87 .1,.91 .6,.87 1.03,.72'),1.4),c,{t:3.6,c:.6});return}"),
("tied(f,s,c){f.paint(f.poly(s.uv('-1.04,.86 1.04,.84 1.2,1.3 1.24,1.75 .72,1.82 .5,1.2 -.44,1.2 -.7,1.72 -1.24,1.62 -1.14,1.2')),c,{t:2.9,n:.25,v:.3});const k=f.last;f.pen(s.uv('-.9,1.1 -1,1.6'),1,k);f.pen(s.uv('.86,1.1 .98,1.7'),1,k);","tied(f,s,c){f.paint(f.poly(s.uv('-1.04,.86 1.04,.84 1.14,1.2 1.16,1.66 .5,1.6 .3,1.24 -.3,1.24 -.55,1.56 -1.18,1.56 -1.12,1.2')),c,{t:3,n:.15,v:.3});const k=f.last;f.pen(s.uv('-.8,1.1 -.86,1.5'),1,k);f.pen(s.uv('.76,1.1 .84,1.58'),1,k);"),
])
if __name__=="__main__": ed('AD.cast.js',[
(" W_.seat(f,s,L.legs);"," if(L.legs)W_.seat(f,s,L.legs);neck(f,s,L);"),
("f.paint(f.poly([[54,57],[58,56.4],[58.6,63],[54.6,63.4]]),'#ead9b0',{t:3.3});f.pen([[56,58],[56.4,62.6]],2,f.last)","f.paint(f.poly([[53,53.6],[57,53],[57.4,60],[53.6,60.6]]),'#ead9b0',{t:3.3});f.pen([[55,55],[55.4,59.6]],2,f.last)"),
("s.b.lw*.9,s.b.lw*.8)","s.b.lw*.84,s.b.lw*.76)"),
])
s=open('AD.people.js').read()
s=s.replace("-.95,.8 .95,.8 1,1.16 .5,1.34 0,1.2 -.5,1.34 -1,1.16","-.92,.8 .92,.8 .94,1.16 .5,1.3 0,1.2 -.5,1.3 -.94,1.16")
open('AD.people.js','w').write(s)
