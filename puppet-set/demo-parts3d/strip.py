# strip.py "move yaw [held] t t t ..." ... : rows of poses for sheet.py
import sys,os,subprocess
rows=[a.split()for a in sys.argv[1:]];dx=float(os.environ.get('DX',1.35));dz=float(os.environ.get('DZ',2.35));S=[];w=0
for j,r in enumerate(rows):
    m,y=r[0],r[1];h=''
    if not r[2].replace('.','').isdigit():h=':'+r[2];r=r[:2]+r[3:]
    for i,t in enumerate(r[2:]):S.append(f'player:{m}:{t}:{y}:{i*dx:.2f}:{-j*dz:.2f}{h}');w=max(w,i)
env=dict(os.environ,BOX=f'{-dx*.6},{w*dx+dx*.6},{-(len(rows)-1)*dz-.25},{dz-.2}',PPU=os.environ.get('PPU','130'),EL=os.environ.get('EL','12'));subprocess.run(['bash','looks.sh',*S],env=env)
