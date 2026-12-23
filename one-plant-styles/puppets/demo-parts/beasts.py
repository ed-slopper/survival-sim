import sys,os;ARG=sys.argv[1:]
exec(open(__file__.rsplit('/',1)[0]+'/lib.py').read());g=globals();import bpy;from mathutils import Vector,Matrix,Euler
_head=cut("k1={o.name for o in C}","gx,gy=-1.66").replace("Translation((.46,-.1,1.08))@Euler((.05,.08,.62))","Translation(HP)@Euler(HR)")
_mats=cut("fur=mat('gfur'","for dx,dy in((-.27").replace("k0={o.name for o in C};","")
_hm=cut("mth=mat('mouth'","ball((.015,-.335")
GOAT=_mats+_hm+'''
for i,(dx,dy) in enumerate(((-.27,-.1),(-.25,.12),(.24,-.11),(.26,.11))):
    sx,sz=LEG[i];kn=.02+abs(sz)*.5
    tube([(dx,dy,.45+BOB),(dx+sx*.45+kn,dy,.25+sz*.7),(dx+sx,dy,.06+sz)],[.062,.042,.04],fur,4);ball((dx+sx,dy,.035+sz),(.055,.06,.05),hoof,seg=18)
gb=ball((0,0,.58+BOB),(.4,.22,.225),fur);nk=clay(NECK,fur)
'''+_head+'''
S_=1.12;turn(list(C),Matrix.Rotation(.12,4,'Z')@Matrix.Scale(S_,4))
wavy(gb,11000,.24,gw,None,(-.1,0,-1),5,amp=.03,spread=.6);wavy(nk,4500,.2,gw,None,(0,0,-1),6,amp=.028,spread=.6);wavy(gbb,500,.24,gw,None,(0,-.1,-1.3),7,amp=.02,fan=.08,spread=.2);wavy(tf,900,.13,gw,None,(.1,-.7,.3) if not EAT else (.5,-.4,-.3),8,amp=.02,spread=.5)
q=Matrix.Rotation(.12,4,'Z')@Vector(BELL)*S_;ball(q,(.055,.055,.06),gold,seg=24)
_tl=ball((-.42*S_,-.05,(.72+BOB)*S_),(.05,.04,.05),fur);wavy(_tl,700,.17,gw,None,(-.8,0,.1),9,amp=.02,spread=.5)
'''
UP=[((.27,-.01,.68),(.16,.15,.16)),((.36,-.03,.82),(.125,.12,.16)),((.4,-.05,.96),(.105,.1,.13))]
DN=[((.30,-.01,.62),(.17,.15,.16)),((.45,-.03,.6),(.13,.12,.13)),((.56,-.05,.54),(.11,.1,.12))]
O=[(0,0)]*4
def G_(LEG=O,BOB=0,e=0,hz=0,ry=0):
    return dict(LEG=LEG,BOB=BOB,EAT=e,NECK=[((x,y,z+BOB),r)for x,y,z,*_ in[(*a,0)for a,_ in(DN if e else UP)]for r in[[r for a,r in(DN if e else UP)if a[0]==x][0]]],
      HP=(.64,-.08,.47+hz)if e else(.46,-.1,1.08+BOB+hz),HR=(.72,.1,.95)if e else(.05+ry,.08,.88),BELL=(.44,-.17,.42)if e else(.44,-.21,.78+BOB))
JOB=dict(goatS=(4,G_()),goatT=(5,G_(hz=-.012,ry=.03)),
 goat0=(6,G_([(-.13,0),(.13,.0),(.13,.0),(-.13,.0)],-.02)),goat1=(7,G_([(.0,.09),(0,0),(.0,0),(.02,.09)],.02,hz=.015,ry=.05)),
 goat2=(8,G_([(.13,0),(-.13,.0),(-.13,.0),(.13,.0)],-.02)),goat3=(9,G_([(0,0),(.02,.09),(.02,.09),(0,0)],.02,hz=.015,ry=.05)),
 goatE=(10,G_(e=1)),goatF=(11,G_(e=1,hz=.05)))
# a hen of wool: russet, round, with a comb of felt
HEN='''
ff=mat('hf','#a8562c',.8,'#8a4221',9,.3,60,.5);fa=hairmat('ha','#b9642f','#7d3a1c',.6);fb=hairmat('hb','#e9d3a8','#c99b62',.6);fc=hairmat('hc','#3b2a26','#2d4a44',.5);red=mat('red','#c8302a',.45,'#ab2622',9,.15,60,.2,.1);bk=mat('beak','#e0a53a',.4,'#c98a2a',9,.1,60,.1)
b=clay([((0,0,.32+BOB),(.24,.18,.19)),((-.2,0,.42+BOB),(.12,.1,.13)),((.14,0,.40+BOB),(.14,.13,.16))],ff,.012,5);n=clay(NK,ff,.012,5)
for i,s in enumerate((-1,1)):
    sx,sz=LEG[i];tube([(0,s*.07,.2+BOB),(sx*.5,s*.07,.1+sz*.6),(sx-.01,s*.07,.02+sz)],.014,bk,3)
    for a in(-.5,0,.5):tube([(sx-.01,s*.07,.015+sz),(sx+.09*math.cos(a),s*.07+.09*math.sin(a),.012+sz)],[.013,.008],bk,3)
fuzz(b,9000,.085,fa,flow=(-.9,0,-.35),grav=.2,r=.0052,rough=.25,k=4);fuzz(n,3000,.075,fb,flow=(-.4,0,-.8),grav=.2,r=.0045,rough=.25,k=4)
for i in range(11):
    a=.55+i/10*1.35;L=.30+.07*math.sin(i*1.3);p=Vector((-.22,(i%3-1)*.03,.46+BOB));d=Vector((-math.sin(a),(i%3-1)*.12,math.cos(a)));m=p+d*L*.55+Vector((0,0,.03));e=p+d*L
    tube([p,m,e],[.03,.05,.02],mat('tf%d'%i,('#2f3b38','#7a3a20','#24504a')[i%3],.5,'#4a2a20',9,.2,60,.3),3)
for s in(-1,1):w=ball((-.03,s*.17,.36+BOB),(.16,.04,.1),ff,(0,.25,0));fuzz(w,2200,.08,fa,flow=(-1,0,-.2),r=.0052,rough=.2,k=4)
x,y,z=HP;q=Vector(HP)
def at(a,b_,c):v=Euler((0,HA,-.35)).to_matrix()@Vector((a,b_,c));return q+v
for i,(a,c,r) in enumerate(((.05,.085,.026),(.01,.1,.032),(-.035,.09,.028))):ball(at(a,0,c),(r,.012,r*1.2),red,(0,HA,-.35),seg=16)
tube([at(.07,0,.02),at(.12,0,.005),at(.155,0,-.018)],[.03,.02,.005],bk,4);ball(at(.075,-.012,-.045),(.02,.012,.032),red,seg=14)
for s in(-1,1):ball(at(.045,s*.062,.03),.026,white,seg=18);ball(at(.057,s*.08,.03),.014,bead,seg=14)
turn(list(C),Matrix.Rotation(.3,4,'Z')@Matrix.Scale(1.05,4))
'''
def H_(LEG=((0,0),(0,0)),BOB=0,e=0,dx=0,dz=0):
    p=(.34,0,.17+dz)if e else(.25+dx,0,.68+BOB+dz);return dict(LEG=LEG,BOB=BOB,HP=p,HA=.9 if e else 0.,NK=[((.19,0,.42+BOB),(.1,.1,.1)),(((.19+p[0])/2+.02,0,(.42+p[2])/2+BOB*.5),(.08,.08,.1)),(p,(.08,.072,.078))])
JOB.update(henS=(4,H_()),henT=(5,H_(dx=.015,dz=-.02)),hen0=(6,H_([(.1,0),(-.09,.01)],-.01,dx=.07)),hen1=(7,H_([(.02,0),(.03,.08)],.015,dx=-.01)),hen2=(8,H_([(-.09,.01),(.1,0)],-.01,dx=.07)),hen3=(9,H_([(.03,.08),(.02,0)],.015,dx=-.01)),henE=(10,H_(e=1)),henF=(11,H_(e=1,dz=.05)))
if __name__=='__main__':
    for _nm in(ARG or JOB):
        _sd,_pp=JOB[_nm];_t0=time.time();fresh(_sd,True)
        _i=SRC.index('def wavy(o');run(SRC[_i:SRC.index('wavy(head,9000',_i)]);g.update(_pp);_hen=_nm[:3]=='hen';run(HEN if _hen else GOAT);print('built',round(time.time()-_t0,1))
        shot(_nm,150 if _hen else 116,(-.65,.75,-.15,1.1)if _hen else(-.85,1.15,-.2,1.75),1/.86,mirror=True,spp=28)
