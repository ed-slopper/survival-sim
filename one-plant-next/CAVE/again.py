# run the newest not-run command of my own log that contains a marker
import json,sys,subprocess
f='/root/.claude/projects/-home-user/98c029da-fb93-5846-9a44-f53916041ac7/subagents/agent-a998b62ae48ef5e88.jsonl';c=None
for l in open(f):
    if sys.argv[1] not in l: continue
    m=json.loads(l).get('message',{}).get('content',[])
    for b in m if isinstance(m,list) else []:
        if b.get('type')=='tool_use' and b['name']=='Bash' and sys.argv[1] in b['input'].get('command','') and 'again.py' not in b['input']['command']: c=b['input']['command']
print(len(c)); r=subprocess.run(['bash','-c',c],capture_output=True,text=True);print(r.stdout[-3000:],r.stderr[-2000:])
