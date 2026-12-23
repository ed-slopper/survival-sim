# HAUNT's lines. Run after JOIN3/join.py and RUINS/patch.py (CAVE, WHY, START in any order):  python3 patch.py <game folder>
import sys,shutil,os
g=sys.argv[1];miss=0
def sub(f,a,b):
    global miss
    p=g+'/'+f;t=open(p).read();c=t.count(a)
    if c!=1: print('!!',f,c,a[:80]);miss+=1;return
    open(p,'w').write(t.replace(a,b))
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'haunt.js'),g+'/src/haunt.js')
sub('index.html','<script src=src/main.js></script>','<script src=src/haunt.js></script><script src=src/main.js></script>')
sub('src/main.js',"typeof Weather!=='undefined'&&Weather].filter(Boolean)","typeof Weather!=='undefined'&&Weather,typeof Haunt!=='undefined'&&Haunt].filter(Boolean)")
# asked for before the furniture it stands among
sub('src/main.js',"thing(o){const l=L();for(const m of MODS())","thing(o){const l=L();if(l.deep&&typeof Haunt!=='undefined'){const T=Haunt.thing(o,l);if(T)return T}for(const m of MODS())")
# cinema seats: broad, straight, with arm rests, a seam and buttons; some folded, tipped or gone
v=open(g+'/src/vaults.js').read();i=v.find(' seatsf:[82,36,');j=v.find('\n',i)
if i<0 or v.count(' seatsf:[82,36,')!=1 or not v[i:j].endswith('}],'): print('!! seatsf');miss+=1
else:
    v=v[:i]+""" seatsf:[82,36,(p,v)=>{for(let i=0;i<5;i++){const X=1+i*16,h=hash2(i*3+v,v+7),m=(i*5+v*3)%11===7?C.plum:M.red,gone=v%6===5&&i===4,tip=!gone&&h<.2?(h<.1?-1:1):0,up=h>.62;p.rect(X+2,29,2,6,C.char,{z:3});p.rect(X+11,29,2,6,C.char,{z:3});if(gone){p.rect(X+1,27,13,2,C.char,{z:5,t:.6});continue}
  for(let y=8;y<24;y++)for(let x=0;x<15;x++){const edge=y===8&&(x<1||x>13);if(edge)continue;const Y=y+(tip?Math.round(tip*(x-7)*.22)+1:0);p.set(X+x,Y,7,0,y<10?-.6:0,m,(y<10?.85:y>21?-.6:0)+(x<1?.5:x>13?-.8:0)+(y===15?-1.2:y===16?.4:0))}
  if(!tip)for(const x of[3,7,11])for(const y of[12,19])p.px(X+x,y,C.char,0,{z:12});
  if(up)p.rect(X+1,23,13,3,m,{z:12,t:-.5});else{p.rect(X,24,15,3,m,{z:16,ny:-.6,t:.7});p.rect(X,27,15,3,m,{z:15,t:-.7})}
  if((i*3+v)%9===2){p.rect(X+4,10,8,6,M.cream,{z:24});p.rect(X+4,12,8,1,M.red,{z:26})}}
  for(let i=0;i<6;i++){const X=Math.min(79,i*16);p.rect(X,20,3,12,C.char,{z:18,t:.6});p.rect(X-(i?1:0),18,i&&i<5?5:4,3,M.wood,{z:22,ny:-.5,t:.5})}}],"""+v[j:]
    open(g+'/src/vaults.js','w').write(v)
# the mud on a ward bed lies flat
sub('src/vaults.js',"if(v>2)p.stroke([[10,28],[22,32],[32,30]],2,1,M.mud,{z:14})}],","if(v>2)for(let y=22;y<41;y++)for(let x=5;x<37;x++)if(vnoise(x/5+v,y/3)>.66)p.set(x,y,13,0,-.2,M.mud,(hash2(x>>1,y)-.5)*.8)}],")
# cloth over the seats hangs in flat folds to a torn hem; mud lies as one drift, not a heap for each seat
sub('src/ruins.js',"const f=Math.sin(x*.5+v)*.5,h=28+Math.sin(x*.33+v)*3+((x-a)%16<8?0:2);for(let y=0;y<h;y++)p.set(x,y,30+Math.cos(x*.5+v),f*.8,y<3?-.6:0,DUST,.7+f*.6-(y>20?.3:0)+(y<3?.6:0))}","const e=x-a,k=Math.floor((e+(v*3))/5),f=k%2?-.5:.45,h=25+(k*7+v)%6+(e%5)*(k%2?.6:-.4)-(e<4||e>w-5?5:0),y0=7+(e<2||e>w-3?2:hash2(k,v)<.3?1:0);for(let y=y0;y<h;y++)p.set(x,y,30,f*.8,y<y0+3?-.6:0,DUST,.2+(y<y0+3?.7:f*.9)-((e+v*3)%5===0&&y>y0+3?.8:0)-(y>20?.35:0))}")
sub('src/ruins.js',"hump=Math.pow(Math.sin(clamp(u)*Math.PI),.6),","hump=.5,")
sub('src/ruins.js',"Math.cos(u*Math.PI)*-.55,y-top<3","(vnoise(x/7+v,9)-.5)*.9,y-top<3")
print('HAUNT faults',miss);sys.exit(miss>0)
