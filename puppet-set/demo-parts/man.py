import sys,os;ARG=sys.argv[1:]
exec(open(__file__.rsplit('/',1)[0]+'/lib.py').read());g=globals();import bpy;from mathutils import Vector,Matrix,Euler
_body=cut('ball((0,.01,Z+.74)','# thin arms');_head=cut("known={o.name for o in C};HZ=","turn(since(known)")
_scarf=cut("sc=stripes('scarf'","known={o.name")
CODE='''
Z=0.
for s in(-1,1):
    fy,fz,pt=LEG[(s+1)//2];n0=since({o.name for o in C});K0={o.name for o in C}
    ball((s*.17,-.11,.085),(.13,.23,.1),boot,(0,0,s*.16),shape=lambda x,y,z:(x,y,max(z,-.75)))
    turn(since(K0),Matrix.Translation((0,fy,fz))@about((s*.17,.05,.1),(pt,0,0)))
    tube([(s*.165,fy+.02,.12+fz),(s*.165,fy*.72-.035-abs(fz)*.8,.29+fz*.8+BOB*.5),(s*.13,.01,.52+BOB)],[.115,.135,.165],denim)
    tube([(s*.17+.128*math.cos(t),fy*.95-.0+.128*math.sin(t),.2+fz)for t in np.linspace(0,6.283,14)],.028,denim2,3)
K1={o.name for o in C};Z=BOB
'''+_body+'''
for i,(P,d,up,s) in enumerate(ARMS):
    P=[(x,y,z+Z)for x,y,z in P];tube(P,[.105,.09,.082,.078],jack);w=Vector(P[-1]);d=Vector(d).normalized();ruffle(w-d*.02,d,.055,.125,lace);ruffle(w-d*.055,d,.06,.115,lace,9);tube([w-d*.03,w+d*.07],.036,glove,4);hand(w+d*.06,d,up,glove,s,**HAND[i])
'''+_scarf+_head+'''
turn(since(known),about((0,0,HZ-.2),HEAD))
exec(TOOL)
turn(since(K1),about((0,0,.5+BOB),LEAN))
'''
def arm(s,y,x=.0,z=0,out=0):# a hanging arm that swings by y (minus is forward)
    P=[(s*.24,-.02,1.05),(s*(.40+out),y*.25+.01,.92),(s*(.47+out),y*.7,.76+z*.4),(s*(.44+x+out),y-.05,.63+z)]
    return P,(s*.05,-.25+y*.6,-1+abs(y)*.8),(-s*.9,-.3,.1),s
FIST=dict(curl=(.9,.9,.95,1.),L=.12,spread=.2)
def pose(**k):
    d=dict(LEG=[(0,0,0),(0,0,0)],BOB=0.,HEAD=(.0,-.06,.2),LEAN=(0,0,0),TOOL='',HAND=[{},{}],ARMS=[arm(-1,-.04),arm(1,-.04)]);d.update(k);return d
def go(name,seed,yaw,p):
    _t0=time.time();fresh(seed,True);g.update(p);run(CODE.replace('wavy(head,8000,.21','wavy(head,10000,.33').replace('wavy(head,3000,.2,','wavy(head,3500,.32,')if name[:4]=='back' else CODE);turnall(Matrix.Rotation(yaw,4,'Z'));print('built',round(time.time()-_t0,1))
    bx=(-1.5,.95,-.3,2.5)if name in('sideA','sideD','sideE','sideW')else(-1.15,1.15,-.25,2.55);shot(name,128,bx,1/.86,fz=-.3 if name=='sideD' else 0)
FR,BK,SD=.0,math.pi-.25,-1.12
# the tools, made in the hand
SPADE='''
_a,_b=Vector(SP0),Vector(SP1);_d=(_b-_a).normalized();tube([_a,_b],.028,wood2,4);_s=_d.cross(Vector((0,1,.2))).normalized();tube([_a-_s*.11,_a+_s*.11],.032,wood2,4)
_n=_d.cross(_s);_v=[_b-_d*.05+_s*(.13*q)*r+_n*(.03*(q*q-1)) + _d*(.36*u) for u,r in((0,1),(.35,1.05),(.7,.95),(1,.45))for q in(-1,-.5,0,.5,1)];_o=mesh('bl',_v,[(j*5+i,j*5+i+1,j*5+i+6,j*5+i+5)for j in range(3)for i in range(4)],mat('blade','#9aa3ad',.35,'#7d8792',12,.2,60,0,metal=.8));_x=_o.modifiers.new('s','SOLIDIFY');_x.thickness=.02
'''
CAN='''
_t=mat('tin','#c8433a',.35,'#a9342e',12,.2,60,.1,coat=.4);_k={o.name for o in C}
_v=[];_f=[]
for j,(R,z)in enumerate([(.001,0),(.17,0),(.175,.02),(.165,.15),(.15,.27),(.155,.29),(.14,.29),(.13,.24),(.001,.24)]):
    for i in range(28):a=i/28*6.283;_v.append((R*math.cos(a),R*math.sin(a),z))
for j in range(8):
    for i in range(28):_f.append((j*28+i,j*28+(i+1)%28,(j+1)*28+(i+1)%28,(j+1)*28+i))
mesh('can',_v,_f,_t)
tube([(0,-.14,.06),(0,-.28,.14),(0,-.36,.29)],[.035,.026,.022],_t,4);ball((0,-.375,.31),(.055,.055,.02),_t,(.7,0,0),seg=18)
tube([(0,.14,.24),(0,.2,.36),(0,.06,.44),(0,-.08,.40),(0,-.12,.27)],.018,iron,4)
turn(since(_k),Matrix.Translation(CANP)@Euler(CANR).to_matrix().to_4x4())
'''
W4=[ # contact, passing, contact, passing. forward is minus y
 dict(LEG=[(-.21,.02,-.3),(.19,.05,.45)],BOB=-.03,ARMS=[arm(-1,.2),arm(1,-.26,z=.06)],HEAD=(.03,-.05,.16),LEAN=(.05,.03,-.05)),
 dict(LEG=[(-.0,.0,0),(-.02,.12,.2)],BOB=.035,ARMS=[arm(-1,.0),arm(1,-.06)],HEAD=(-.02,-.09,.2),LEAN=(.06,-.045,0)),
 dict(LEG=[(.19,.05,.45),(-.21,.02,-.3)],BOB=-.03,ARMS=[arm(-1,-.26,z=.06),arm(1,.2)],HEAD=(.03,-.02,.22),LEAN=(.05,-.03,.05)),
 dict(LEG=[(-.02,.12,.2),(.0,0,0)],BOB=.035,ARMS=[arm(-1,-.06),arm(1,.0)],HEAD=(-.02,.02,.2),LEAN=(.06,.045,0))]
JOB={}
for v,y in(('front',FR),('back',BK),('side',SD)):
    hy=dict(front=0,back=-.2,side=.18)[v]
    def H(q,hy=hy):
        q=dict(q);h=q['HEAD'];q['HEAD']=(h[0],h[1],h[2]+hy);return pose(**q)
    JOB[v+'S']=(4,y,H(dict(HEAD=(.0,-.06,.2))));JOB[v+'T']=(5,y,H(dict(HEAD=(.015,-.035,.17),BOB=-.008,ARMS=[arm(-1,-.06,z=.012),arm(1,-.03,z=-.01)],LEAN=(0,.01,0))))
    for i,q in enumerate(W4):JOB[v+str(i)]=(6+i,y,H(q))
def reach(s,t):t=Vector(t);a=Vector((s*.24,-.02,1.05));m=(a+t)/2+Vector((s*.13,.05,-.08));return[tuple(a),tuple(a.lerp(m,.7)),tuple(m.lerp(t,.55)),tuple(t)]
JOB['sideA']=(11,SD,pose(LEG=[(-.12,0,0),(.12,.02,.2)],BOB=-.13,LEAN=(.55,0,0),HEAD=(-.12,-.05,.3),ARMS=[(reach(-1,(-.2,-.6,.8)),(.1,-.45,-1),(-.9,-.2,.1),-1),(reach(1,(.2,-.6,.8)),(-.1,-.45,-1),(.9,-.2,.1),1)]))
def spade(n,seed,lean,a,b,h1,h2,bob):JOB[n]=(seed,SD,pose(LEG=[(-.17,0,0),(.13,.02,.2)],BOB=bob,LEAN=(lean,0,0),HEAD=(-.05,-.05,.3),HAND=[FIST,FIST],TOOL='SP0,SP1=%r,%r\n'%(a,b)+SPADE,ARMS=[(reach(-1,h1),(.8,-.5,-.3),(0,-.4,.9),-1),(reach(1,h2),(-.8,-.5,-.3),(0,-.4,.9),1)]))
spade('sideD',12,.38,(0,-.44,1.18),(0,-.85,.56),(-.17,-.42,.98),(.17,-.62,.78),-.08)
spade('sideE',13,.0,(0,-.42,1.42),(0,-.86,.80),(-.17,-.42,1.22),(.17,-.62,1.05),.0)
JOB['sideW']=(14,SD,pose(LEG=[(-.12,0,0),(.08,0,0)],LEAN=(.16,0,0),HEAD=(.02,-.05,.3),HAND=[FIST,FIST],TOOL='CANP,CANR=(0,-.68,.62),(.75,0,0)\n'+CAN,ARMS=[(reach(-1,(-.14,-.58,.99)),(.6,-.8,-.1),(0,-.3,.9),-1),(reach(1,(.14,-.5,.96)),(-.6,-.8,-.1),(0,-.3,.9),1)]))
if __name__=='__main__':
    for n in(ARG or JOB):go(n,*JOB[n])
