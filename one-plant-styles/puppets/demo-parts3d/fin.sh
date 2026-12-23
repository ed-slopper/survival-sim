# makes the page small: packs the models, keeps only the flat pictures still used
set -e
R=/tmp/claude-0/s/948338513693/scratchpad/ROLL; P=/home/user/game-plan/puppet-3d; cd $R/p3; python3 patch.py
if [ "$(head -c2 $P/models.bin | od -An -tx1 | tr -d " ")" != 1f8b ]; then cp $P/models.bin raw.bin; python3 pack.py raw.bin packed.bin; sed "s#/home/user/game-plan/puppet-3d/models.bin#$R/p3/raw.bin#" ../un.cjs > ../un2.cjs; node ../un2.cjs | grep -q "same 0"; cp packed.bin $P/models.bin; stat -c %s%Y $P/models.bin > last; fi
python3 repack.py $P iHand iSpade iCut iWater iSeed bit0 bit1 bit2 flake drop spark step0 step1 step2
rm -f $P/b.webp
ls -la $P; du -cb $P/* | tail -1
