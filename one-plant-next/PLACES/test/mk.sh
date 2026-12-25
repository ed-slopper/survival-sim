# a fresh patched copy of the live game in test/game (throw it away afterwards)
d=$(cd "$(dirname "$0")" && pwd); rm -rf "$d/game"; cp -r "$d/../../../one-plant" "$d/game" && python3 "$d/../patch.py" "$d/game"
