from PIL import Image
import glob,numpy as np,json
P='/home/user/game-plan/one-plant-styles/ink/pieces/'
fs=[f for f in sorted(glob.glob(P+'*.png')) if 'ground' not in f]
foot={'tree green':(880,1640),'tree rust':(880,1560),'tree bare':(540,1100),'tree grey':(780,1260),'tree trunk near':(1000,1920),'ship':(410,756),'lamp plant':(620,744)}
J={}
for f in fs:
    n=f.split('/')[-1][:-4];im=Image.open(f);a=np.asarray(im)[...,3];bb=im.getchannel('A').point(lambda v:255*(v>12)).getbbox()
    e=[int((a[0]>12).sum()),int((a[-1]>12).sum()),int((a[:,0]>12).sum()),int((a[:,-1]>12).sum())]
    if max(e):print(n,im.size,e)
    fx=340 if n.startswith('player') else 270 if n=='goat' else im.size[0]//2
    J[n]={'size':im.size,'box':bb,'foot':foot.get(n,(fx,bb[3]))}
json.dump(J,open(P+'foot points.json','w'),indent=1)
t=Image.new('RGB',(1800,900))
for i,(n,b) in enumerate([('player front',None),('player side step 3',None),('undergrowth 1',None),('fern',None),('tree grey',(200,100)),('tree rust',(500,1200))]):
    im=Image.open(P+n+'.png');bb=b or im.getchannel('A').getbbox();c=im.crop((bb[0],bb[1],bb[0]+300,bb[1]+450)).resize((300,450),1)
    for k,q in enumerate([(24,22,28),(240,234,215)]):
        t.paste(q,(i*300,k*450,i*300+300,k*450+450));t.paste(c,(i*300,k*450),c)
t.save('v2.png')
