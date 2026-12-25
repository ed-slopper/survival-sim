# makes one big ground that joins up with itself from the two small redrawn squares: patches laid side by side, cut along the line where they differ least
import random
from PIL import Image,ImageFilter
random.seed(7);N=2048;P=96;O=32;ST=P-O  # N/ST = 32
def quilt(src):
    G=src.convert('L');gp=G.load();out=Image.new('RGB',(N+P,N+P));og=Image.new('L',(N+P,N+P));op=og.load();n=N//ST
    for r in range(n):
        for c in range(n):
            X,Y=c*ST,r*ST;best=None
            for _ in range(26 if r or c else 1):
                a,b=random.randrange(src.width-P),random.randrange(src.height-P);e=0
                if c:e+=sum((gp[a+i,b+j]-op[X+i,Y+j])**2 for j in range(0,P,5) for i in range(0,O,6))
                if r:e+=sum((gp[a+i,b+j]-op[X+i,Y+j])**2 for i in range(0,P,5) for j in range(0,O,6))
                # the last ones must also meet the first ones
                if c==n-1:e+=sum((gp[a+ST+i,b+j]-op[i,Y+j])**2 for j in range(0,P,5) for i in range(0,O,6))
                if r==n-1:e+=sum((gp[a+i,b+ST+j]-op[X+i,j])**2 for i in range(0,P,5) for j in range(0,O,6))
                if best is None or e<best[0]:best=(e,a,b)
            _,a,b=best;M=Image.new('L',(P,P),255);mp=M.load()
            def seam(cost,L):
                C=[cost(0)]
                for j in range(1,L):
                    k=cost(j);p=C[-1];C.append([k[i]+min(p[max(0,i-1):i+2]) for i in range(O)])
                i=C[-1].index(min(C[-1]));o=[0]*L
                for j in range(L-1,-1,-1):
                    o[j]=i
                    if j:q=C[j-1];i=min(range(max(0,i-1),min(O,i+2)),key=lambda z:q[z])
                return o
            def lay(x0,y0,L_,T_):
                M=Image.new('L',(P,P),255);mp=M.load()
                if L_:
                    s=seam(lambda j:[(gp[a+i,b+j]-op[x0+i,y0+j])**2 for i in range(O)],P)
                    for j in range(P):
                        for i in range(s[j]):mp[i,j]=0
                if T_:
                    s=seam(lambda j:[(gp[a+j,b+i]-op[x0+j,y0+i])**2 for i in range(O)],P)
                    for j in range(P):
                        for i in range(s[j]):mp[j,i]=0
                return M.filter(ImageFilter.GaussianBlur(1))
            t=src.crop((a,b,a+P,b+P));M=lay(X,Y,c>0,r>0);out.paste(t,(X,Y),M);og.paste(t.convert('L'),(X,Y),M)
    # wrap the overhang round to the start, soft
    f=Image.new('L',(O,N+P));f.putdata([int(255*(1-i/O)) for _ in range(N+P) for i in range(O)])
    e=out.crop((N,0,N+O,N+P));out.paste(e,(0,0),f)
    f=Image.new('L',(N+P,O));f.putdata([int(255*(1-j/O)) for j in range(O) for _ in range(N+P)])
    e=out.crop((0,N,N+P,N+O));out.paste(e,(0,0),f)
    return out.crop((0,0,N,N))
g=Image.open('came-back.png').convert('RGB')
plain=quilt(g.crop((536,792,744,1000)));crack=quilt(g.crop((792,792,1000,948)))
# where it is cracked: a few big soft islands, joined at the edges too
def noise(n,seed):
    random.seed(seed);v=[[random.random() for _ in range(n)] for _ in range(n)];i=Image.new('L',(n*3,n*3));i.putdata([int(255*v[y%n][x%n]) for y in range(n*3) for x in range(n*3)])
    return i.resize((N//2*3,N//2*3),Image.BICUBIC).crop((N//2,N//2,N,N)).resize((N,N),Image.BICUBIC)
from PIL import ImageChops
m=Image.blend(noise(6,3),noise(22,5),.36);m=m.point(lambda v:max(0,min(255,int((v-166)*11))))
out=Image.composite(crack,plain,m)
# quieter than the things that stand on it
out=Image.blend(out,Image.new('RGB',out.size,(233,160,96)),.36);out.save('cartoon/ground_big.webp',quality=88)
