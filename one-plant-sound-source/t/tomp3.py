import sys,subprocess
for t in sys.argv[1:]:subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/claude-0/s/948338513693/scratchpad/SOUND/new/{t}.wav','-map_metadata','-1','-c:a','libmp3lame','-b:a','112k',f'/home/user/game-plan/pins/site/snd/new-{t}.mp3'],check=True)
