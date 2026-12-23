# puppet game -> gh-pages/puppetgame. usage: publish.sh <folder> "<message>"
set -e
P=/tmp/claude-0/s/948338513693/scratchpad/POCKET/pages; A=(-c user.name=Claude -c user.email=noreply@anthropic.com); test -s "$1/game.js"; node --check "$1/game.js"
cd $P; git fetch -q origin gh-pages; git "${A[@]}" rebase -q FETCH_HEAD; test -d apoc; rm -rf puppetgame; cp -r "$1" puppetgame; git add -A puppetgame
git "${A[@]}" commit -q -m "$2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01PdkctSMkxyp5kLXG7955FU"; git push -q origin HEAD:gh-pages 2>&1 | grep -v negotiation || true
H=$(git rev-parse HEAD); for i in $(seq 10); do s=$(gh run list -R ed-slopper/survival-sim -b gh-pages -L 1 --json status,conclusion,headSha --jq '.[0]|.headSha+" "+.status+" "+(.conclusion//"")'); case "$s" in "$H completed"*) echo "$s"; exit;; esac; sleep 5; done; echo "not finished yet: $s"
