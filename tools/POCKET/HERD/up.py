import re
s=open('v2_good.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
def cut(a,b,new):
    global s
    assert s.count(a)==1,(s.count(a),a);i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
cut("// barrel, chest, rump","// markings recolour","""// back and belly line (x, top, bottom), height, leg (front x, hind x, top, widths at body, joint, foot, step, lift), neck, head (length, widths, angle), head when eating, drop lying down
const B={horse:[[-18.6,-30,-27,-16.4,-33.4,-21.4,-9,-35.8,-18.2,1,-33.4,-18.4,9.6,-34.9,-20.2,16.6,-34,-21.4,20.6,-31,-23.6,21.6,-28.4,-26],35,[-11.6,15,-22,3.7,1.7,1.15,7.4,8],[-12,-28,-20,-41,7.4,3.6],[10.6,3.7,2.2,2.25],[-25,-11],15],
cow:[[-19.6,-29,-23,-17,-32.2,-16.4,-9,-33.2,-13.4,1,-32.9,-13.2,10,-33.1,-14.8,15.6,-34.6,-16.4,19,-32.8,-18.4,22.6,-31.4,-21.4,23.2,-28,-25],34,[-12.4,16,-18,3.9,1.9,1.4,6.4,5.6],[-14,-26.6,-23,-31,6.8,4.4],[9.6,4.2,3.2,2.2],[-25,-10.6],12],
goat:[[-10.6,-16.4,-13,-8.8,-18.6,-9.4,-4,-18.9,-7.8,2,-19.2,-8,7,-20.4,-9.6,10.4,-19,-11.4,11.6,-16.4,-14],20,[-6.4,8,-11,2.1,1.15,.8,4,4],[-7,-15,-11,-22.6,3.7,2.3],[6.4,2.6,1.45,2.4],[-14,-6.4],8],
dog:[[-9.6,-13.4,-10.6,-7.6,-15.6,-6.4,-4,-15.7,-5.6,1.6,-14.6,-7.6,5.6,-15,-9.8,8.6,-14.2,-9.6,9.8,-12.6,-11],15,[-5.2,7,-9,1.9,1,.8,3.8,3.8],[-6,-12.6,-9.4,-17.4,3.3,2.2],[6.8,2.9,1.2,2.8],[-11.4,-5.4],6.6],
pig:[[-14,-14,-8.6,-11,-16.8,-5,-4,-18.4,-4.2,4,-18.6,-4.4,10,-17.4,-5.4,13.8,-14.8,-7.4,15.2,-12.2,-9.6],18,[-8,9.8,-8,2.9,1.5,1.1,3.6,3.2],[-9,-11.4,-13.6,-12.4,6.4,4.6],[6.4,4.3,2.4,2.65],[-14,-7],5]};B.donkey=B.horse;B.sheep=B.goat;const DK=k=>k==='donkey'?.76:1;
// height of the two lines at x, one smooth curve through the points; and the body between them
const line=(q,x)=>{let i=0;const N=q.length-3;while(i<N-3&&x>q[i+3])i+=3;const h=q[i+3]-q[i],u=clamp((x-q[i])/h),w=u*u,z=w*u;return[1,2].map(k=>{const s=j=>{const a=max(0,j-3),b=min(N,j+3);return(q[b+k]-q[a+k])/(q[b]-q[a])*h};return(2*z-3*w+1)*q[i+k]+(z-2*w+u)*s(i)+(3*w-2*z)*q[i+3+k]+(z-w)*s(i+3)})};
const trunk=(q,m,F,off)=>{const a=q[0],e=q[q.length-3],g=(x,r)=>Math.exp(-x*x/r/r);for(let X=floor(CX+a*Z);X<=CX+e*Z;X++){const x=(X+.5-CX)/Z,[T,L]=line(q,x),o=off(x),h=(L-T)/2,n=h*.7,nx=x<a+n?(x-a)/n-1:x>e-n?1-(e-x)/n:0,t=.5*g(x-F[0]+1,F[3])+.5*g(x-F[1]+1,F[3]*1.2)-.35*g(x-F[0]-F[3]*2,F[3]*.8);for(let Y=round(BY+(T+o)*Z);Y<BY+(L+o)*Z;Y++){const v=clamp((Y+.5-BY)/Z-o-T,0,2*h)/h-1;P.set(X,Y,4+(1-v*v)*h*.6*Z,nx*.6,v*.86,m,t*(1-v*v))}}};
""")
r("[D,C,Q,F,N,A_,lo,drop]=B[g.k]","[D,HH,F,N,A_,lo,drop]=B[g.k]")
r("o=W.b*D[3]/8+dr","o=W.b*HH/36+dr")
r("top=x=>D[1]-D[3]*.97+o+abs(x)*.03","off=x=>o+(sit||sq?clamp((x-F[0])/(F[1]-F[0]),0,1.2)*(sit?4.6:3):0),top=x=>line(D,x)[0]+off(x)")
r("e=F[3]>3?1:.62","e=F[3]>3?1:.6")
cut("  l(fr?[x,T,kx,ky]","if(hs&&g.m==3)","""  l(fr?[x,T,kx,ky]:[x,T,mx-1.8*e,my-1.6*e,kx,ky],F[3]*lw*(fr?1:1.2),F[4],m,z,t);l([kx,ky,X,Y-1.2],F[4],F[5],m,z,t);const f=dg?1:.7;l([X-f*1.4,Y-.7,X+f*.6,Y-.7],F[5]*.8,F[5]*.8,dg?m:HOOF,z+3,far?-.6:.2);""")
r("z=far?-7:9","z=far?-7:5")
r("F[4]+.2,F[4]+.2,PALE","F[5]+.3,F[5]+.3,PALE")
r("[x+2,F[2]+o+D[3]*.6,x-F[6]*.7,-3.4,x-F[6]*.1,-1.4],F[3]*lw,F[4]*1.1,m,12","[x+2,F[2]+o+F[3]*1.4,x-F[6]*.7,-3,x+F[6]*.2,-1.3],F[3]*lw,F[4],m,6")
r("F[3]*1.35,F[4],m,f?-6:12,-f","F[3]*1.35,F[4],m,f?-6:6,-f")
cut(" const tr=([x,Y,a,c]"," if(sh&&y<.8)puff"," trunk(D,m,F,off);if(cw){l([-18,o-25,-14.6,o-15.6],2.4,1.4,m,5,-.3);if(!g.x&&y<.3&&!lie)b(9.4,o-13.6,4,3,SKIN,3,-.3)}\n")
r("const x=Q[0]+Q[2]-1.4-(sit?2:0)+st*.6,Y=Q[1]-Q[3]*.45+o+(sit?5:sq?3:0),tu","const x=D.at(-6)+.4,Y=D.at(-5)+off(x)+.6,tu")
cut(" else if(dg){const w=g.sd*3"," else if(pg)l([x+.4"," else if(dg)l(eat||lie?[x,Y,x+3.4,Y+2,x+6,Y+(lie?5:1)]:g.sd>.5?[x,Y,x+3,Y+1.6,x+5.4,Y+.4,x+6.6,Y-2.4]:[x-.4,Y,x+2.4,Y-2.4,x+1.4,Y-5,x-1.4,Y-4.6],g.sd>.5?1.5:1.9,g.sd>.5?.6:1.2,m,9,.2);\n")
r("if(pg)b(-12,ny+.6,6*hd,5.8*hd,m,11);else l([N[0],n0","l([N[0],n0")
r("N[4]*(1-.12*y),N[5]*hd,m,11)","N[4]*(1-.12*y),N[5]*hd,m,4.6)")
r("n0=N[1]+(eat?N[4]*.45:o)","n0=N[1]+(eat?N[4]*.3:o)")
r("w*.94,v,face,16)","w*(dg?.6:.94),v,face,16)")
r("l([f*1.2,-2.6,1.4+f,-7*L,5+f,-9.6*L,8.4*L+f,-7.4*L],1.5,.4,HORN,f?8:21,-f)","l([f-.2,-1.4,.6+f,-5.6*L,3.4+f,-8.4*L,7*L+f,-7.4*L],1.35,.4,HORN,f?8:21,-f)")
r("l([X,T,X+.6,T+4],1,.2,PALE,14)","l([X,T,X+.8,T+4],1.1,.3,PALE,17,-.6)")
r("if(dg){l(A(1.6,-.5,h,-.6),1.6,1.2,g.m||g.p==1?PALE:m,17);b(...A(h+.3,.5),.95,.9,DARK,40)}else if(pg){b(...A(h,0),1.5,2.5,SKIN,22,.2);d(...A(h+.8,.6));d(...A(h+.8,-.9))}","if(dg){l(A(1.8,-.7,h,-.6),1.55,1.15,g.m||g.p==1?PALE:m,17);b(...A(h+.3,.4),1.05,.95,INK,40)}else if(pg){l(A(h*.5,-.2,h+.6,-.2),2.5,2,m,17);l(A(h+1,-1.9,h+1,1.7),.85,.85,SKIN,24,.7);d(...A(h+1.2,.2),'#7a2c3c')}")
r("sm?A(1.2,.7):cw?A(1.8,1.3):A(1.3,pg?1.3:.8)","sm?A(1.9,.7):cw?A(2,1.3):A(1.7,pg?1.6:1)")
r("D[3]-D[1]);if(!lie)odd(g.q,top,C[0],Q[0]+2)","HH);if(!lie)odd(g.q,top,F[0],F[1]+3)")
r("B[ride.k][0][3]/8","B[ride.k][1]/36")
open('v2.js','w').write(s)
