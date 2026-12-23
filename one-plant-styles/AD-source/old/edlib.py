def ed(fn,reps):
    s=open(fn).read()
    for a,b in reps:
        assert a in s,(fn,a[:80]); s=s.replace(a,b,1)
    open(fn,'w').write(s)
