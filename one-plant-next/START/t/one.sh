cd "$(dirname "$0")/.."; export GAME=$PWD/${G:-whole/w14}; timeout ${W:-600} timeout ${T:-110} node t/$1 ${@:2} 2>&1 | cut -c1-900
