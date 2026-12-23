p='/home/user/game-plan/one-plant-next/PLACES/places.js';t=open(p).read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:80]);t=t.replace(a,b)
sub("const q=[y0*W+x0];see[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(!see[j]&&f(j%W,j/W|0)){see[j]=1;q.push(j)}}\n","const q=[y0*W+x0],pv=s.pv2=new Int32Array(s.N).fill(-1);see[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(!see[j]&&f(j%W,j/W|0)){see[j]=1;pv[j]=q[h];q.push(j)}}\n")
sub("if(near(X,Y,1))continue;if(q.cut","if(near(X,Y,1)||spare(R,X,Y))continue;if(q.cut")
sub(" for(const R of s.rooms){const q=R.pl;if(!q)continue;const sd=r.next()*900,old=[];"," const spare=(R,x,y)=>R===s.by.G&&Math.abs(x-R.cx)<4&&y>=R.y+1&&y<=R.y+6||R===s.by.O&&Math.abs(x-R.cx)<3&&y>=R.y+1&&y<=R.y+4;\n for(const R of s.rooms){const q=R.pl;if(!q)continue;const sd=r.next()*900,old=[];")
sub("  // what nobody could get to is mud\n  ok();","  // what nobody could get to is mud. The shortest ways between the doors stay free of furniture\n  ok();")
sub("{s.solid[i]=1;s.bk[i]=1}}}}\n","{s.solid[i]=1;s.bk[i]=1}}}\n if(ok()){const o=[];for(const R of s.rooms)for(const m of R.mouth){let b=-1;for(let y=-2;y<=1&&b<0;y++)for(let x=-2;x<=1;x++){const i=s.I(m[0]+x,m[1]+y);if(s.sw2[i]){b=i;break}}for(;b>=0;b=s.pv2[b])o.push(b)}for(const i of o)for(const j of[i,i+1,i+W,i+W+1])kp[j]=1}}\n")
open(p,'w').write(t)
