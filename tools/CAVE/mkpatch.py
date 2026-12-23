import difflib,json,re
a=open('cave_w14.js',encoding='utf8').read();b=open('cave.js',encoding='utf8').read()
tk=lambda s:re.findall(r'[^;\n]*[;\n]|[^;\n]+$',s);A,B=tk(a),tk(b);R=[]
ops=[list(o) for o in difflib.SequenceMatcher(None,A,B,False).get_opcodes()]
M=[]
for t,i,j,k,l in ops:
    if t=='equal':continue
    if M and i-M[-1][1]<6:M[-1][1]=j;M[-1][3]=l
    else:M.append([i,j,k,l])
for i,j,k,l in M:
    while True:
        i-=1;k-=1;o=''.join(A[i:j])
        if a.count(o)==1:break
    R.append(['src/cave.js',o,''.join(B[k:l])])
q=a
for _,o,n in R:
    assert q.count(o)==1;q=q.replace(o,n)
assert q==b
raw=json.dumps(R,ensure_ascii=False);assert '"""' not in raw
open('patch_light.py','w',encoding='utf8').write('''# CAVE, for JOINED/w14 (or a later join that still holds the same cave.js):  python3 patch_light.py <game folder>
# further and brighter light in caves and dark ruins, better lamps from better kinds; without a light it stays black
# checks everything first and writes nothing if one text is not found exactly once
import sys,json
g=sys.argv[1]+'/';R=json.loads(r"""'''+raw+'''""")
T={};bad=0
for f,a,b in R:
    if f not in T:T[f]=open(g+f,encoding='utf8').read()
    c=T[f].count(a)
    if c!=1:bad+=1;print('FAULT',c,f,a[:90]);continue
    T[f]=T[f].replace(a,b)
if bad:sys.exit('nothing written, faults: %d'%bad)
for f in T:open(g+f,'w',encoding='utf8').write(T[f])
print(len(R),'replacements, 0 faults')
''');print(len(R))
