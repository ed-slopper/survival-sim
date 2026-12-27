# one up: dev 1.43 -> dev 1.44. Run once right before every commit that changes one-plant/.  py tools/WINDOWS/version.py ["dev 2.0"]
import re,sys,pathlib
p=pathlib.Path(__file__).resolve().parents[2]/'one-plant'/'data'/'version.js';s=p.read_text(encoding='utf8')
m=re.search(r"VERSION='(.*?)(\d+)'",s);v=sys.argv[1] if len(sys.argv)>1 else m[1]+str(int(m[2])+1)
p.write_text(s[:m.start()]+"VERSION='"+v+"'"+s[m.end():],encoding='utf8',newline='\n');print(v)
