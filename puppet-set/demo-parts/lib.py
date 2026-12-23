# the approved set, taken apart: helpers and cloths come straight from m.py, every part is photographed alone
import sys,os,math,time,json
SRC=open('/home/user/game-plan/one-plant-styles/puppets/m.py').read()
OUTD=os.path.dirname(os.path.abspath(__file__))+'/raw/'
_a=sys.argv[:];sys.argv=['m','64','64','32','x.png']
def cut(a,b):i=SRC.index(a);return SRC[i:SRC.index(b,i)]
_help=cut('import bpy','# ---- the land')
_snow=cut("snow=mat('snow'",'gr=mesh(')
_help2=cut('def glitter','# ---- the home')
_wood=cut("wood=mat('wood'",'DX,DZ,DR=')
_pmat=cut('bead=mat(','for s in(-1,1):\n    ball((s*.17,-.11')
_gold="gold=mat('gold','#d8a53a',.28,'#b98322',9,.1,60,0,metal=1);thatch=hairmat('thatch','#a8916a','#5e4a34')\n"
G=globals()
def run(c):exec(compile(c,'part','exec'),G)
def fresh(seed=4,puppet=False):
    run(_help.replace('default_rng(4)','default_rng(%d)'%seed));G['gh']=lambda x,y:0.;run(_snow);run(_help2);run(_wood);run(_gold)
    if puppet:run(_pmat)
def turnall(M):turn(list(C),M)
EL=math.radians(11)
def shot(name,ppu,box,tile,k=1.,foot=(0,0,0),spp=32,el=EL,floor=True,amb=.36,lamp=1.,mirror=False,fz=0,exp=.38):
    """ppu: dots per unit. box: left,right,low,high in units round the foot. tile: units per tile. k: size of the lamp set"""
    f=Vector(foot);bpy.context.view_layer.update()
    if floor:
        o=mesh('fl',[(-40,-40,fz),(40,-40,fz),(40,40,fz),(-40,40,fz)],[(0,1,2,3)],mat('flo','#e8eef8',.9,bump=0));o.visible_camera=False
    def area(p,t,e,s,c):l=bpy.data.lights.new('a','AREA');l.energy=e*k*k*lamp;l.size=s*k;l.color=c;o=bpy.data.objects.new('a',l);C.link(o);p=Vector(p)*k+f;t=Vector(t)*k+f;o.location=p;o.rotation_euler=(t-p).to_track_quat('-Z','Y').to_euler()
    area((-3.4,-4.6,4.6),(0,.2,1.1),530.,.46,(1,.988,.965));area((4.5,-3,2.4),(0,.3,1),135.,1.75,(.935,.965,1));area((3.2,4.6,4.8),(0,0,1.2),270.,.95,(.875,.935,1))
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.62,.72,.85,1);b.inputs[1].default_value=amb
    x0,x1,z0,z1=box;W=round((x1-x0)*ppu);H=round((z1-z0)*ppu);cx,cz=(x0+x1)/2,(z0+z1)/2
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.link(co);S.camera=co;cam.type='ORTHO';cam.ortho_scale=max(W,H)/ppu;cam.clip_end=200
    d=Vector((0,math.cos(el),-math.sin(el)));u=Vector((0,math.sin(el),math.cos(el)));co.location=f+Vector((cx,0,0))+u*cz-d*40;co.rotation_euler=(math.pi/2-el,0,0)
    S.render.engine='CYCLES';y=S.cycles;y.device='CPU';y.samples=spp;y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.use_denoising=True;y.max_bounces=5;y.diffuse_bounces=3;y.transparent_max_bounces=4;y.caustics_reflective=y.caustics_refractive=False;S.render.threads_mode='FIXED';S.render.threads=3
    S.render.film_transparent=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.view_settings.exposure=exp
    S.render.resolution_x,S.render.resolution_y=W,H;S.render.resolution_percentage=100;S.render.filepath=OUTD+name+'.png';S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
    t=time.time();bpy.ops.render.render(write_still=True)
    json.dump(dict(fx=W/2-cx*ppu,fy=H/2+cz*ppu,ppt=ppu*tile,mirror=mirror),open(OUTD+name+'.json','w'));print('SHOT',name,W,H,round(time.time()-t,1),'s',flush=True)
def hideall():
    for o in list(C):bpy.data.objects.remove(o)
