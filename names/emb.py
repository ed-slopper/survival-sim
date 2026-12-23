from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
import random,glob,sys
S='/tmp/claude-0/s/948338513693/scratchpad/names/';U='/home/user/game-plan/one-plant/ui/fonts/'
def F(n,s):
    p=U+'covered-by-your-grace-latin-400-normal.woff2' if n=='grace' else U+'limelight-latin-400-normal.woff2' if n=='lime' else glob.glob(S+f'f_{n}/package/files/{n}-latin-400-normal.woff2')[0]
    return ImageFont.truetype(p,s)
H=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))
def mix(a,b,t): return tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
def grow(m,n):
    for _ in range(n):
        a=m.copy()
        for d in((1,0),(-1,0),(0,1),(0,-1)): a=ImageChops.lighter(a,ImageChops.offset(m,*d))
        m=a
    return m
def thread(im,m,c,slant=1):
    "satin stitch: slanted rows of shiny thread, lit from upper left"
    c=H(c);px=im.load();q=m.load();W,Hh=m.size;hi=mix(c,(255,250,225),.42);lo=mix(c,(36,14,44),.34);dk=mix(c,(30,10,38),.6)
    for y in range(Hh):
        for x in range(W):
            if not q[x,y]: continue
            g=lambda a,b:0<=a<W and 0<=b<Hh and q[a,b]
            k=(x*slant+y*2)%4
            v=c if k in(0,1) else mix(c,hi,.6) if k==2 else mix(c,lo,.6)
            if not g(x,y-1) or not g(x-1,y): v=hi if k!=3 else c
            if not g(x,y+1) or not g(x+1,y): v=lo if k!=3 else dk
            px[x,y]=v+(255,)
def text(sz,rows):
    m=Image.new('1',sz,0);d=ImageDraw.Draw(m);d.fontmode='1'
    for t,f,s,x,y in rows: d.text((x,y),t,font=F(f,s),fill=1,anchor='mm')
    return m.convert('L')
EM={ # little sewn emblems, one letter a colour
'sprout':["..gg.....gg..",".gGGg...gGGg.","gGGGGg.gGGGGg","gGGGGGgGGGGGg",".gGGGgGgGGGg.","..ggg.G.ggg..","......G......","......G......",".....GG......"],
'flower':["...ppp...",".ppPPPpp.","pPPpppPPp","pPpyyypPp","pPpyYypPp",".pppyppp.","..ppppp..","....G....",".gg.G.gg.","..gGGGg..","....G...."],
'scissors':["b.......b","bb.....bb",".bb...bb.","..bb.bb..","...bBb...","...bBb...","..rrrrr..",".rr.r.rr.","rr..r..rr","rr.rrr.rr",".rrr.rrr."],
'heart':[".rr...rr.","rRRr.rRRr","rRRRrRRRr","rRRRRRRRr",".rRRRRRr.","..rRRRr..","...rRr...","....r...."],
'root':["gg.....gg","gGg...gGg",".gGg.gGg.","..gGGGg..","....G....","...ooo...","..oo.oo..",".oo.o.oo.","oo..oo.oo","o..oo...o"],
'sun':["....y....",".y..y..y.","..yYYYy..","..YYYYY..","yyYYYYYyy","..YYYYY..","..yYYYy..",".y..y..y.","....y...."],
'people':[".nn...nn.",".nn...nn.","rrrr.bbbb","rRRr.bBBb","rRRr.bBBb",".rr...bb.",".oo...oo."],
'weed':["..y...y..",".yYy.yYy.","..y...y..","..G.g.G..","gg.GGG.gg","gGg.G.gGg",".gGgGgGg.","..gGGGg..","....G....","....G...."]}
EC=dict(g='#7fc24a',G='#4a9238',p='#f08aa8',P='#d8527e',y='#f6c84c',Y='#e89a34',b='#8fb4d8',B='#5a80b8',r='#e0543f',R='#b83a3a',o='#b8743e',n='#e8b088')
def patch(rows,cloth,letters,edge,em=None,at=(0,0),shape='cut',sz=(280,160),two=None,k=2):
    rows=[(t,f,z,x+40,y+30) for t,f,z,x,y in rows];at=(at[0]+40,at[1]+30);K=k
    if two: two=(two[0]+30,two[1])
    W,Hh=sz;im=Image.new('RGBA',sz,(0,0,0,0));m=text(sz,rows)
    e=Image.new('L',sz,0);cols=[]
    if em:
        g=EM[em]
        for j,r in enumerate(g):
            for i,ch in enumerate(r):
                if ch!='.':
                    x,y=at[0]+i*K,at[1]+j*K
                    for a in range(K):
                        for b in range(K): e.putpixel((x+a,y+b),255);cols.append((x+a,y+b,ch))
    al=ImageChops.lighter(m,e);base=grow(al,5)
    if shape!='cut':
        d=ImageDraw.Draw(base);bb=base.getbbox();
        if shape=='oval': d.ellipse((bb[0]-8,bb[1]-4,bb[2]+7,bb[3]+3),fill=255)
        else: d.rounded_rectangle((bb[0]-3,bb[1]-2,bb[2]+2,bb[3]+1),7,fill=255)
    # close small holes so it is one piece of cloth
    inv=ImageChops.invert(base);ImageDraw.floodfill(inv,(0,0),0);base=ImageChops.lighter(base,inv)
    rim=grow(base,2);sh=ImageChops.offset(rim,1,3);px=im.load();s=sh.load();b=base.load();r=rim.load();c=H(cloth);ed=H(edge);ex=grow(rim,1).load()
    for y in range(Hh):
        for x in range(W):
            if s[x,y]: px[x,y]=(24,12,30,120)
            if ex[x,y]: px[x,y]=mix(ed,(24,10,32),.72)+(255,)
            if r[x,y]: px[x,y]=(mix(ed,(255,245,215),.32) if (x+y)%3==0 else ed if (x+y)%3==1 else mix(ed,(30,10,38),.32))+(255,)
            if b[x,y]:
                k=(x+y)%4;px[x,y]=(mix(c,(255,250,230),.07) if k==0 else mix(c,(30,10,38),.08) if k==2 else c)+(255,)
    # shadow of the raised thread on the cloth
    o=ImageChops.offset(al,1,1).load();a=al.load()
    for y in range(Hh):
        for x in range(W):
            if o[x,y] and not a[x,y] and b[x,y]: px[x,y]=mix(c,(26,10,34),.5)+(255,)
    if two:
        top=m.copy();top.paste(0,(0,two[0],W,Hh));bot=m.copy();bot.paste(0,(0,0,W,two[0]));thread(im,top,letters);thread(im,bot,two[1],-1)
    else: thread(im,m,letters)
    px=im.load()
    for x,y,ch in cols:
        k=H(EC[ch]);px[x,y]=(k if (x+2*y)%4<2 else mix(k,(255,248,220),.3) if (x+2*y)%4==2 else mix(k,(30,10,38),.28))+(255,)
    return im
