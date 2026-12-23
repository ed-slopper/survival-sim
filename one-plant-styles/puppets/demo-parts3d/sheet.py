# several models on one picture: name:move:t:yaw:x:z ... seen as the page sees them
import sys;SPEC=sys.argv[1:];sys.argv=sys.argv[:1]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/view.py').read().split("if __name__")[0]);run(_help)
for o in list(C):bpy.data.objects.remove(o)
for s in SPEC:
    n,mv,t,y,x,z,*h=s.split(':');z,d=(z.split('@')+['0'])[:2];d=float(d);put(n,None if mv=='-'else mv,float(t),math.radians(float(y)),(float(x),d,float(z)),held=False)
    if h:put(h[0],None,0,math.radians(float(y)),(float(x),d,float(z)),held=True)
if os.environ.get('GROUND'):# lawn of felt
    col=os.environ['GROUND'];m=mat('lawn',col,.95,None,8,0,60,0);me=bpy.data.meshes.new('g');n=60;me.from_pydata([(-9+18*i/n,-7+12*j/n,-.02+.03*math.sin(i*1.7+j)*math.sin(j*1.3))for j in range(n+1)for i in range(n+1)],[],[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i)for j in range(n)for i in range(n)]);me.materials.append(m);C.link(bpy.data.objects.new('g',me))
B=[float(q)for q in os.environ['BOX'].split(',')];shot('view_sheet',float(os.environ['PPU']),B,1,spp=12,k=1.5,floor=False,el=math.radians(float(os.environ.get('EL',14))))
