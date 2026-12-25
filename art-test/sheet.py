# sheet.py make <atlas.png> <atlas.json> <screen.png> <out.png> : lays the game's own pictures out on one sheet, 4 x 4 squares on flat blue
# sheet.py cut <sheet that came back> <folder> : cuts it apart again, blue becomes see-through
import sys,json,os
from PIL import Image
KEY=(0,0,255)
# name: column, row, columns wide, how much of the square it may fill
CELLS={'front':(0,0,1),'back':(1,0,1),'walk1':(2,0,1),'walk2':(3,0,1),
 'plant_seedling':(0,1,1),'plant_young':(1,1,1),'plant_grown':(2,1,1),'plant_cup':(3,1,1),
 'boulder':(0,2,2),'rock':(2,2,1),'tree':(3,2,1),
 'vine':(0,3,1),'leaves':(1,3,1),'ground':(2,3,1),'ground_cracked':(3,3,1)}
C=512;PAD=40;SWATCH=('ground','ground_cracked')
def make(a,j,scr,out):
    D=json.load(open(j));A=Image.open(a).convert('RGBA');P=Image.open(scr).convert('RGB')
    def g(n):q=D[n];return A.crop((q['x'],q['y'],q['x']+q['w'],q['y']+q['h']))
    def trim(i):return i.crop(i.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox())
    bld=next(k for k in D if k.startswith('bld'))
    tree=g('chT0_1l');tree.alpha_composite(g('chT0_1u'))
    vine=Image.new('RGBA',(30,30+15));
    for k in range(2):vine.alpha_composite(g(f'st_st_rn12.{k%3}0'),(0,15*(1-k)))
    I={'front':g('me1_0adult000'),'back':g('me1_0adult110'),'walk1':g('me1_0adult210'),'walk2':g('me1_0adult230'),
     'plant_seedling':g('PL1_0_0'),'plant_young':g('PL1_1_1'),'plant_grown':g('PL1_2_1'),'plant_cup':g('PL6_2_1'),
     'boulder':g('st_den000'),'rock':g(bld),'tree':tree,'vine':vine,'leaves':g('st_st_hp0.5.2')}
    S=Image.new('RGB',(4*C,4*C),KEY)
    people=min((C-2*PAD)//trim(I[n]).height for n in('front','back','walk1','walk2'))
    for n,(x,y,w) in CELLS.items():
        if n in SWATCH:
            b={'ground':(455,545,675,765),'ground_cracked':(1300,380,1520,600)}[n]
            S.paste(P.crop(b).resize((C-2*PAD,)*2,Image.LANCZOS),(x*C+PAD,y*C+PAD));continue
        i=trim(I[n]);i=i.crop((0,0,i.width,i.height-2)) if n=='rock' else i;m=i.getchannel('A').point(lambda v:255 if v>90 else 0);i=i.convert('RGB')
        k=people if y==0 else min((w*C-2*PAD)//i.width,(C-2*PAD)//i.height)
        if n=='plant_seedling':k=min(k,14)
        i=i.resize((i.width*k,i.height*k),0);m=m.resize(i.size,0)
        S.paste(i,(x*C+(w*C-i.width)//2,y*C+C-PAD-i.height),m)
    S.save(out)
def cut(f,out):
    S=Image.open(f).convert('RGB');W,H=S.size;os.makedirs(out,exist_ok=True)
    for n,(x,y,w) in CELLS.items():
        i=S.crop((x*W//4,y*H//4,(x+w)*W//4,(y+1)*H//4));px=i.convert('RGBA');q=px.load()
        for b in range(px.height):
            for a in range(px.width):
                r,g,bl,_=q[a,b];d=bl-max(r,g)
                if d>110:q[a,b]=(0,0,0,0)
                elif d>40:q[a,b]=(r,g,max(r,g),int(255*(110-d)/70))
        # the blue behind it leaves a violet line around things: close to the edge nothing may be bluer than it is green
        if n not in('front','back','walk1','walk2'):
            from PIL import ImageFilter
            near=px.getchannel('A').filter(ImageFilter.MinFilter(9)).load()
            for b in range(px.height):
                for a in range(px.width):
                    r,g,bl,al=q[a,b]
                    if al and near[a,b]<250 and bl>g+4 and r<175:q[a,b]=(int(r*.92),g,min(bl,int(g*.95)),al)
        bb=px.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()
        if bb:px.crop(bb).save(f'{out}/{n}.png')
        print(n,bb,'touches the edge' if bb and (bb[0]<2 or bb[1]<2 or bb[2]>px.width-2 or bb[3]>px.height-2) else '')
if __name__=='__main__':{'make':make,'cut':cut}[sys.argv[1]](*sys.argv[2:])
