import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,subprocess,voice2 as V
OUT='/home/user/game-plan/pins/site/snd/';SR=44100
# the same four people in every file: an old big man, a young woman, a wiry man, a child. Three lines each
W=[(7,66,'he',3),(12,27,'she',0),(23,34,'he',4),(31,8,'she',0)]
def mp3(y,p,db=-17,br='96k'):
  y=np.atleast_2d(y);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','44100','-ac',str(len(y)),'-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a',br,p],input=y.astype(np.float32).T.tobytes(),check=True)
if __name__=='__main__':
  for k in 'abc':
    y=[np.zeros(int(.25*SR))]
    for w in W:
      v=V.person(*w);R=V.Rnd(w[0]*91)
      for n in(5,7,4):y+=[V.say(k,v,n,R)[:],np.zeros(int(.06*SR))]
      y.append(np.zeros(int(2*SR//10)))
      if k=='a':print(w,'base Hz',round(v['f']),'speed',round(v['sp'],2),'bright',round(v['br'],2))
    y=np.concatenate(y);y*=.35/np.sqrt(np.mean(y[abs(y)>.01]**2))*.45;print(k,round(len(y)/SR,1),'s peak',round(float(abs(y).max()),2));mp3(y,OUT+f'talk-{k.upper()}.mp3')
