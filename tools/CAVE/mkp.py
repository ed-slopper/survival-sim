# mkp.py base new out "header lines" : a counted patch from one game folder to another
import difflib,json,re,sys,os
A0,B0,out,head=sys.argv[1:5]
R=[];N={}
tk=lambda s:re.findall(r'[^;\n]*?(?:</script>|[;\n])|[^;\n]+$',s)
for d,_,fs in os.walk(B0):
    for f in fs:
        p=os.path.relpath(os.path.join(d,f),B0);b=open(os.path.join(d,f),'rb').read()
        if not os.path.exists(A0+'/'+p):N[p]=b.decode('utf8');continue
        a=open(A0+'/'+p,'rb').read()
        if a==b:continue
        a=a.decode('utf8');b=b.decode('utf8');A,B=tk(a),tk(b);M=[]
        for t,i,j,k,l in difflib.SequenceMatcher(None,A,B,False).get_opcodes():
            if t=='equal':continue
            if M and i-M[-1][1]<8:M[-1][1]=j;M[-1][3]=l
            else:M.append([i,j,k,l])
        pj=0
        for i,j,k,l in M:
            while not(i<j and a.count(''.join(A[i:j]))==1):
                if i>pj and (j-i)%2==0 or j>=len(A):i-=1;k-=1
                else:j+=1;l+=1
                assert i>=0
            pj=j;R.append([p,''.join(A[i:j]),''.join(B[k:l])])
        q=a
        for f_,o,n in R:
            if f_==p:
                assert q.count(o)==1,(p,o[:80]);q=q.replace(o,n)
        assert q==b,p
raw=json.dumps([R,N],ensure_ascii=False);raw=raw.replace("'''","'\\u0027'")
open(out,'w',encoding='utf8').write(head+'''
# checks everything first and writes nothing if one text is not found exactly once
import sys,json,os
g=sys.argv[1]+'/';R,N=json.loads(r\'\'\''''+raw+'''\'\'\')
T={};bad=0
for f in N:
    if os.path.exists(g+f):bad+=1;print('FAULT exists already',f)
for f,a,b in R:
    if f not in T:T[f]=open(g+f,encoding='utf8',newline='').read()
    c=T[f].count(a)
    if c!=1:bad+=1;print('FAULT',c,f,a[:90]);continue
    T[f]=T[f].replace(a,b)
if bad:sys.exit('nothing written, faults: %d'%bad)
for f in T:open(g+f,'w',encoding='utf8',newline='').write(T[f])
for f in N:open(g+f,'w',encoding='utf8',newline='').write(N[f])
print(len(R),'replacements,',len(N),'new files, 0 faults')
''');print(len(R),[p for p in N])
