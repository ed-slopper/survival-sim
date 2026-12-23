# joins the recorded scenes, puts the labels on, and lays the game's own music and sound effects underneath
import subprocess as sp,json,glob,os,random,numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/';A='/home/user/game-plan/one-plant/audio/';R=44100;FPS=24;random.seed(4)
ORD=['a1','a2','a3','tl','b','c1','c2','c3','c4','d','e1','e2','g','e4','e3','h1','h2','h3','z']
MAP={'plant':['plant'],'pour':['pour'],'water':['pour'],'fill':['fill'],'dig':['dig'],'shake':['shake'],'pick':['pick'],'seed':['pick'],'step':None,'crumble':['crumble'],'stone':['stone'],'steps':['steps'],'creak':['creak'],'door':['door'],'bow':['bow'],'hit':['hit'],'fall':['fall'],'capsule':['capsule'],'snip':['snip'],'reel':['reel'],'fire':['fire'],'birth':['birth'],'splash':['splash'],'swing':['swing'],'place':['place'],'open':['fruit'],'bloom':['n_swell'],'rise':['n_swell'],'reveal':['n_swell'],'ui':['pick']}
rd=lambda f,*a:np.frombuffer(sp.run(['ffmpeg','-v','error',*a,'-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2).copy()
W=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r',str(FPS),'-i','-','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p',D+'v.mp4']
v=sp.Popen(W,stdin=sp.PIPE);prev=None;n=0;ev=[];names=set();cues={}
XF=6 # short blend between scenes
def frames(s):
    f=sorted(glob.glob(f'{D}f/{s}/*.jpg'));o=lambda x:np.asarray(Image.open(x).convert('RGB'),'f4')
    if s!='tl':
        for x in f:yield o(x)
        return
    q=[o(x) for x in f];H=5
    for i,x in enumerate(q):
        y=q[min(i+1,len(q)-1)]
        for k in range(H if i<len(q)-1 else 14):
            t=max(0,(k-1)/(H-1)) if i<len(q)-1 else 0;yield x*(1-t)+y*t
for s in ORD:
    L=np.asarray(Image.open(f'{D}lab/{s}.png').convert('RGBA'),'f4');al=L[:,:,3:]/255;rgb=L[:,:,:3];cues[s]=n/FPS
    j=f'{D}f/{s}/snd.json'
    if os.path.exists(j):
        for t,k,*r in json.load(open(j)):ev.append((n/FPS+t,k,r[0] if r else 0,s))
    last=None
    for i,x in enumerate(frames(s)):
        if prev is not None and i<XF:u=(i+1)/(XF+1);x=prev*(1-u)+x*u
        dl=18 if s=='z' else 3;k=min(1,max(0,(i-dl)/7));k=k*k*(3-2*k);dx=0 if s=='z' else int((1-k)*-40)
        if k>0:
            a2,r2=(np.roll(al,dx,1),np.roll(rgb,dx,1)) if dx else (al,rgb);a2=a2*k;x=x*(1-a2)+r2*a2
        v.stdin.write(np.clip(x,0,255).astype('u1').tobytes());last=x;n+=1
    # blend from the clean picture, not one with an old label
    prev=last
for i in range(16):v.stdin.write((prev*(1-(i+1)/16)).astype('u1').tobytes());n+=1
v.stdin.close();v.wait();T=n/FPS;print('length',round(T,1),{k:round(c,1) for k,c in cues.items()})
mix=np.zeros((int(T*R)+R,2),'f4');mus=rd(A+'music/title.ogg')[int(3.5*R):];m=mus[:len(mix)].copy();N=int(2.5*R);e=int(T*R);m[e-N:e]*=np.linspace(1,0,N)[:,None]**1.3;m[e:]=0;m[:R//3]*=np.linspace(0,1,R//3)[:,None];mix[:len(m)]+=m*.95
cache={};used={};skip={}
def fx(name,t,g):
    c=glob.glob(f'{A}fx/{name}_*.ogg')
    if not c:return
    f=random.choice(c);b=cache.setdefault(f,rd(f));i=int(t*R);b=b[:len(mix)-i];mix[i:i+len(b)]+=b*g
LV={'step0':.14,'step1':.14,'pick':.35,'shake':.45,'bow':.6,'capsule':.6,'n_swell':.4}
for t,k,a,s in ev:
    q=['step1' if a else 'step0'] if k=='step' else MAP.get(k) or ([k] if glob.glob(f'{A}fx/{k}_*.ogg') else None)
    if k=='talk':
        vo=rd('/home/user/game-plan/pins/site/snd/talk-A.mp3');vo=vo[int(3.8*R):int(6.2*R)];i=int(t*R);w=np.linspace(1,0,R//5)[:,None];vo[-len(w):]*=w;mix[i:i+len(vo)]+=vo*.5;used['talk']=1;continue
    if not q:skip[k]=skip.get(k,0)+1;continue
    used[k]=used.get(k,0)+1;fx(q[0],t,LV.get(q[0],.5))
pk=np.abs(mix).max();print('peak',pk,'used',used,'no file',skip);mix=np.tanh(mix*.9)*.95
open(D+'a.raw','wb').write(mix[:int(T*R)].astype('f4').tobytes())
OUT='/home/user/game-plan/pictures/one-plant/one minute of the game.mp4'
sp.run(['ffmpeg','-v','error','-y','-i',D+'v.mp4','-f','f32le','-ac','2','-ar',str(R),'-i',D+'a.raw','-c:v','libx264','-preset','slow','-crf','25','-maxrate','3500k','-bufsize','7000k','-profile:v','high','-level','4.0','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-af','loudnorm=I=-16:TP=-1.5','-ar','44100','-movflags','+faststart','-shortest',OUT],check=True);print(os.path.getsize(OUT)/1e6,'MB')
