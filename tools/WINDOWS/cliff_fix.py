# the walls at the sides of the valley: no thin strips of wall standing about, and a real soft shade under a brink in place of a chequered one
import sys
D=sys.argv[1]+'/src/'
def edit(f,*rs):
    s=open(D+f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(D+f,'w',encoding='utf8',newline='').write(s)
nl='\r\n' if '\r\n' in open(D+'start.js',encoding='utf8',newline='').read() else '\n'
edit('start.js',(" for(let i=0;i<N;i++)if(F[i]||B[i])l.solid[i]=1}",
 " for(let i=0;i<N;i++)if(F[i]||B[i])l.solid[i]=1;"+nl+
 " // what is painted: a face only a few steps wide is no face but a crooked bit of an edge that runs away from you. It is left to the brink, or thin strips of wall stand about in the open"+nl+
 " const f=l.faceA=F.slice(),b=l.bankA=B.slice();for(let y=0;y<H;y++)for(let x=0;x<W;){if(!F[y*W+x]){x++;continue}let e=x;while(e<W&&F[y*W+e])e++;if(e-x<5)for(let k=y*W+x;k<y*W+e;k++){f[k]=0;b[k]=1}x=e}}"),
 ("al<1?{flat:1,sink:0,z:z+b,a:al}:{flat:1,sink:0,z:z+b}","K==='st_u'?{pool:1,sink:0,a:.9}:{flat:1,sink:K==='st_p'?-1:0,z:z+b}"))
edit('start.js',("const[,gx,gy]=line(l,X/TS,Y/TS,hi),fc=facing","let[,gx,gy]=line(l,X/TS,Y/TS,hi);/* deep inside there is no way in: any one will do, or the whole slab comes out in one flat colour */if(!gx&&!gy)gx=1;const fc=facing"))
s=open(D+'start.js',encoding='utf8',newline='').read()
i=s.index("// the layers: what the mud brought down");e=s.index("const DIR",i) if "const DIR" in s[i:] else 0
j=s.index("function*pale(l,cx,cy)");j=s.index("\n",j)
q=s[i:j]
for x,y in(("l.face","l.faceA"),("face:F","faceA:F"),("l.bank","l.bankA"),("bank:B","bankA:B")):print(x,q.count(x));q=q.replace(x,y)
s=s[:i]+q+s[j:];open(D+'start.js','w',encoding='utf8',newline='').write(s)
edit('gl.js',("GL.sprite=(s,X,Y,o)=>{if(s&&","GL.sprite=(s,X,Y,o)=>{if(o&&o.pool){if(s)pools.push([s,X,Y,o]);return}if(s&&"),
 ("const list=[],kept=[];","const list=[],kept=[],pools=[];"),("list.length=0};const list","list.length=0;pools.length=0};const list"),
 ("}const nSh=nS-nAll;","}/* shade that lies on the ground with an outline of its own */for(const q of pools)if(nS<MAXS)put(q[0],q[1],q[2]-3,q[3],-1e9,0,-3);const nSh=nS-nAll;"),
 (" if(mode>1.5&&mode<2.5&&vF.z<-.5){if"," if(vF.z<-2.5&&vF.z>-3.5&&mode>.5){if(mode<1.5||mode>2.5||texelFetch(aC,ivec2(floor(vU)),0).a<.5)discard;o0=vec4(0,.92,0,0);return;}\n if(mode>1.5&&mode<2.5&&vF.z<-.5){if"))
