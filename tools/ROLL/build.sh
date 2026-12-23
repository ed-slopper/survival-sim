# joined copy with my newest files: build.sh <name>
cd /tmp/claude-0/s/948338513693/scratchpad/ROLL; bash ../JOIN2/join.sh roll1 2>&1 | grep -i "bad \|error"; rm -rf $1; cp -r ../JOIN2/roll1 $1; cp m/src/{mutate,genes,systems,ui}.js $1/src/ || exit 1; [ -f $1/src/drift.js ] || cp ../HABITS/drift.js $1/src/; python3 lead.py $1 || exit 1; for f in $1/src/*.js; do node --check $f || echo BAD $f; done; grep -o "src=src/\(drift\|season\|odd\|mutate\|habits\).js\|inventions.js" $1/index.html | tr '\n' ' '
grep -c "this.day.d!==this.K.day())this.day={d:this.K.day()};const D" $1/src/habits.js || python3 - $1 <<'P'
import sys
p=sys.argv[1]+'/src/habits.js';s=open(p).read();a="const D=this.day;if(!c.hand)"
if s.count(a)==1: open(p,'w').write(s.replace(a,"if(this.day.d!==this.K.day())this.day={d:this.K.day()};const D=this.day;if(!c.hand)")); print('cap fix added')
P

python3 - $1 <<'P'
import sys
p=sys.argv[1]+'/src/drift.js';s=open(p).read()
for a,b in(("d=(.08+.24*Math.pow","d=(.1+.4*Math.pow"),("s.look.gen||0)<4)","s.look.gen||0)<3)")):
    print('drift',b[:16],'patched' if s.count(a)==1 else 'already' if b in s else 'MISSING'); s=s.replace(a,b)
open(p,'w').write(s)
P
for f in mutate genes systems ui; do cmp m/src/$f.js $1/src/$f.js || exit 1; done; grep -q src/drift.js $1/index.html && grep -q "&&Drift" $1/src/main.js && grep -q "&&Mutate" $1/src/main.js && grep -q "&&Season" $1/src/main.js && echo BUILD OK || { echo BUILD WRONG; exit 1; }
