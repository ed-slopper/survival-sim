#!/bin/bash
# makes test/game: a copy of the live game with this patch, and with STORY=1 the stories on top
T=$(cd "$(dirname "$0")" && pwd); P=$T/../../..; rm -rf "$T/game"; cp -r "$P/one-plant" "$T/game" && python3 "$T/../patch.py" "$T/game" || exit 1
for f in white ways drain quay start world main; do node --check "$T/game/src/$f.js" || exit 1; done
[ -n "$STORY" ] && python3 "$P/one-plant-next/STORY/patch.py" "$T/game"; true
