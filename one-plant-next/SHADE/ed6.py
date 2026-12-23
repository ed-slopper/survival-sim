s=open('shade.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("[.3,.12,-.04][i]","[.12,.03,-.03][i]")
r("ndl=clamp(floor(clamp(h.face,0.,1.)*7.+by*.7)/7.*1.5-.12,-.2,1.25);","ndl=clamp(floor(clamp(h.face,0.,1.)*7.+by*.7)/7.*1.2-.06,-.2,1.);")
r("sh=q9>0&&q.x>0.","sh=q9>0&&zz<5.5&&q.x>0.")
# a face does not ask what stands within three steps of it: its own small folds are painted, only spurs and other walls may shade it
r("float clear(vec3 P,int n,float s0,float s1){float m=.08,t=.3,dt=s0;","float clear(vec3 P,int n,float s0,float s1,float t0){float m=.08,t=t0,dt=s0;")
r("clear(A,22,.8,.11)","clear(A,22,.8,.11,.3)"); r("clear(P,n,st.x,st.y)","clear(P,n,st.x,st.y,k==1&&hD.y>-.05?2.6:.3)")
r("hN>30?.045:.12)","hN>30?.045:.12,.3)")
open('shade.js','w').write(s)
E=1
