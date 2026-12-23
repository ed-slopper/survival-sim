import json
f='/root/.claude/projects/-home-user/98c029da-fb93-5846-9a44-f53916041ac7/subagents/agent-a016ece679b73caa4.jsonl'
best=''
for L in open(f):
    if 'const looks=p=>' not in L:continue
    j=json.loads(L);m=j.get('message',{}).get('content',[])
    if isinstance(m,list):
        for b in m:
            if isinstance(b,dict) and b.get('type')=='tool_use' and len(b['input'].get('command',''))>5000:best=b['input']['command']
print(len(best));open('ed2.sh','w').write(best.split('cd /tmp/claude-0/s/948338513693/scratchpad/ROLL; DIR=')[0])
