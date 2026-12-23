# several models on one picture: name:move:t:yaw:x:z ... seen as the page sees them
import sys;SPEC=sys.argv[1:];sys.argv=sys.argv[:1]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/view.py').read().split("if __name__")[0]);run(_help)
for o in list(C):bpy.data.objects.remove(o)
for s in SPEC:
    n,mv,t,y,x,z,*h=s.split(':');put(n,None if mv=='-'else mv,float(t),math.radians(float(y)),(float(x),0,float(z)),held=False)
    if h:put(h[0],None,0,math.radians(float(y)),(float(x),0,float(z)),held=True)
B=[float(q)for q in os.environ['BOX'].split(',')];shot('view_sheet',float(os.environ['PPU']),B,1,spp=12,k=1.5,floor=False,el=math.radians(float(os.environ.get('EL',14))))
