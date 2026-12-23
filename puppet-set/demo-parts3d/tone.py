# learn the film curve of the approved picture (AgX, high contrast) so that it can be written as a short formula
import bpy,numpy as np
D='/tmp/claude-0/s/948338513693/scratchpad/P3D/'
S=bpy.context.scene;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.view_settings.exposure=0;S.render.image_settings.file_format='PNG';S.render.image_settings.color_depth='16';S.render.image_settings.color_mode='RGB'
r=np.random.default_rng(1);n=128;base=2**r.uniform(-9,3.2,(n*n,1));c=base*np.where(r.random((n*n,1))<.25,1,r.uniform(.03,1,(n*n,3)));c=c.astype(np.float32)
im=bpy.data.images.new('i',n,n,float_buffer=True);im.colorspace_settings.name='Linear Rec.709';im.pixels.foreach_set(np.concatenate([c,np.ones((n*n,1),np.float32)],1).ravel());im.update();im.save_render(D+'t.png',scene=S)
j=bpy.data.images.load(D+'t.png');j.colorspace_settings.name='Non-Color';o=np.zeros(n*n*4,np.float32);j.pixels.foreach_get(o)
np.savez(D+'tone.npz',c=c,o=o.reshape(-1,4)[:,:3])
