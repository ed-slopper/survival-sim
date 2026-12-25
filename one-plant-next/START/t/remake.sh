# $1: tag. Food's build plus the pace, checked
cd "$(dirname "$0")/.."; mkdir -p pace; K=pace/$1; rm -rf $K $K.*; cp -r ../JOINED/w15-food $K; python3 patch_pace.py $K||exit 1; for f in $K/src/*.js; do node --check $f||echo BAD; done
