import sys
def edit(f,pairs):
    p='/tmp/claude-0/s/948338513693/scratchpad/WHY/'+f;t=open(p).read()
    for a,b in pairs:
        assert a in t,(f,a);t=t.replace(a,b)
    open(p,'w').write(t)
