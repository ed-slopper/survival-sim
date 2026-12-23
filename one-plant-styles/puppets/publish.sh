# puppet page -> gh-pages/puppets, with version marks so phones fetch the new files. usage: publish.sh "<message>"
set -e
P=/tmp/claude-0/s/948338513693/scratchpad/POCKET/pages; S=/home/user/game-plan; M="$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01PdkctSMkxyp5kLXG7955FU"
A=(-c user.name=Claude -c user.email=noreply@anthropic.com)
cd $P; git fetch -q origin gh-pages; git "${A[@]}" rebase -q FETCH_HEAD; test -d apoc; cp $S/puppet-3d/* puppets/; cd puppets
python3 - <<'E'
import hashlib,re
h=lambda f:hashlib.md5(open(f,'rb').read()).hexdigest()[:6]
g=open('game.js').read();n=0
g,c=re.subn(r"'models\.bin'","'models.bin?v=%s'"%h('models.bin'),g);assert c
for w in('a.webp','c.webp','m0.webp','m1.webp'):g=re.sub("'"+re.escape(w)+"'","'%s?v=%s'"%(w,h(w)),g)
open('game.js','w').write(g);i=open('index.html').read()
for f in('world.js','sheets.js','solid.js','game.js'):
    assert 'src="%s"'%f in i;i=i.replace('src="%s"'%f,'src="%s?v=%s"'%(f,h(f)))
open('index.html','w').write(i)
E
for f in *.js; do node --check $f; done
cd ..; git add -A puppets; git "${A[@]}" commit -q -m "$M"; git push -q origin HEAD:gh-pages 2>&1 | grep -v negotiation || true; H=$(git rev-parse HEAD)
cd /home/user/survival-sim; git checkout -q claude/one-plant; cp $S/puppet-3d/* puppet-3d/; tar -C $S/one-plant-styles/puppets/demo-parts3d --exclude=./out --exclude='*.png' --exclude='*.blend' -cf - . | tar -C puppet-set/demo-parts3d -xf -; git add puppet-3d puppet-set; git "${A[@]}" commit -q -m "$M" || true; git push -q origin claude/one-plant 2>&1 | grep -v negotiation || true; git checkout -q main
for i in $(seq 10); do s=$(gh run list -R ed-slopper/survival-sim -L 1 --json status,conclusion,headSha --jq '.[0]|.headSha+" "+.status+" "+(.conclusion//"")'); case "$s" in "$H completed"*) echo "$s"; exit;; esac; sleep 5; done; echo "not finished yet: $s"
