"""All finished parts on a fresh copy of one-plant.   usage: python join.py <new folder name>
Makes one-plant-next/JOINED/<name>. Never touches one-plant. Stops at the first fault."""
import os,shutil,subprocess,sys,tempfile
H=os.path.dirname(os.path.abspath(__file__));N=os.path.dirname(H);R=os.path.dirname(N)
D=os.path.join(H,sys.argv[1])
if os.path.exists(D):sys.exit('exists already: '+D)
shutil.copytree(os.path.join(R,'one-plant'),D,ignore=shutil.ignore_patterns('__pycache__'))
T=tempfile.mkdtemp();S=os.path.join(T,'STORY');shutil.copytree(os.path.join(N,'STORY'),S)
# STORY and WORKS hang on the same end of a list in main.js: point STORY at the end WORKS makes
f=os.path.join(S,'patch.py');s=open(f,encoding='utf8').read()
a="typeof Haunt!=='undefined'&&Haunt";b="typeof Works!=='undefined'&&Works"
n=s.count(a+']')+s.count(a+',typeof Tales');s=s.replace(a+']',b+']').replace(a+',typeof Tales',b+',typeof Tales')
if n!=2:sys.exit('STORY/patch.py has changed: %d places'%n)
open(f,'w',encoding='utf8',newline='\n').write(s)
P=[os.path.join(N,*p) for p in(('FOOD','patch.py'),('WORKS','patch.py'),('START','patch_pace.py'),('VILLAGE','patch.py'),('PLACES','patch.py'),('CAVE','patch_under.py'),('LANDS','patch.py'))]+[f]
for p in P:
    r=subprocess.run([sys.executable,p,D],capture_output=True,text=True,encoding='utf8',env={**os.environ,'PYTHONUTF8':'1'})
    o=(r.stdout+r.stderr).strip().splitlines();print(os.path.basename(os.path.dirname(p)),'|',o[-1] if o else '')
    if r.returncode or any(('FAULT' in l) or 'Traceback' in l for l in o):sys.exit('stopped at '+p+'\n'+'\n'.join(o[-8:]))
shutil.rmtree(T)
bad=[x for x in os.listdir(os.path.join(D,'src')) if x.endswith('.js') and subprocess.run(['node','--check',os.path.join(D,'src',x)],capture_output=True).returncode]
print('syntax faults:',bad or 'none');print('ready:',D)
