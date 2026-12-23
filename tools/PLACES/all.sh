cd "$(dirname "$0")"; for a in "$@"; do ./look.sh ${a%-*} ${a#*-} 2>&1 | grep -v "proxy\|hosts\|README\|cas-server"; done
