# makes the online copy of the game from the last commit:  py tools/WINDOWS/online.py <empty folder>
# leaves out what only a computer needs, keeps the AI off, and marks every file with the version so that browsers take the new one
import re,sys,subprocess,io,tarfile,pathlib
root=pathlib.Path(__file__).resolve().parents[2];out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);assert not any(out.iterdir()),'folder is not empty'
tarfile.open(fileobj=io.BytesIO(subprocess.run(['git','-c','core.autocrlf=false','archive','HEAD:one-plant'],cwd=root,capture_output=True,check=True).stdout)).extractall(out)
import shutil
for n in['start.bat','launcher.ps1','README.md']:(out/n).unlink(missing_ok=True)
shutil.rmtree(out/'ui'/'make',ignore_errors=True)
v=re.search(r"VERSION='\D*([\d.]+)'",(out/'data'/'version.js').read_text(encoding='utf8'))[1]
p=out/'index.html';s=p.read_bytes().decode('utf8');s,n=re.subn(r'((?:src|href)=)([\w./-]+\.(?:js|css))(?=[\s>])',r'\1\2?v='+v,s)
off="<script>if(!/[?&]ai=/.test(location.search))history.replaceState(null,'',location.pathname+location.search+(location.search?'&':'?')+'ai=off')</script>\n"
i=s.index('<script src=');p.write_bytes((s[:i]+off+s[i:]).encode('utf8'));print(v,n,'files marked')
