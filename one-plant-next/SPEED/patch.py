# SPEED's lines for the joined game:  python3 patch.py <game folder>   After JOIN3/join.py and the others, just before or just after SHADE (either fits)
# Every text must be there exactly as often as said, else it is reported and nothing of that line is changed.
import sys,os,shutil
g=sys.argv[1];D=os.path.dirname(os.path.abspath(__file__));sys.argv=['x'];sys.path.insert(0,D);import mkpatch
bad=0;L=list(mkpatch.L);T={}
rd=lambda f:T.get(f) or T.setdefault(f,open(g+'/'+f).read())
P=lambda f,o,n:L.append(dict(file=f,old=o,new=n,count=1))
M='<script src=src/main.js></script>'
P('index.html',M,M+'<script src=src/pace.js></script>')
# the helper model waits while the game is short of time, and gives its memory back when the page closes
P('src/ai.js',"for(let n=0;n<40&&this.on;n++){","for(let n=0;n<40&&this.on&&(typeof Pace==='undefined'||Pace.room());n++){")
P('src/ai.js'," async work(){"," rest(){try{if(this.on&&this.url&&this.url.includes(':11434'))navigator.sendBeacon(this.url.replace('/v1','/api/generate'),new Blob([JSON.stringify({model:this.model,keep_alive:0})],{type:'text/plain'}))}catch(e){}},\n async work(){")
P('src/ai.js',"const Muse={","addEventListener('pagehide',()=>Muse.rest());\nconst Muse={")
# where trails and clearings run never changes: worked out once for each spot, not sixty times a second for every leaf
P('src/forest.js',"const glade=(l,x,y)=>{","const once=(k,f)=>(l,x,y)=>{if(x!==(x|0)||y!==(y|0)||x<0||y<0||x>=l.W||y>=l.H)return f(l,x,y);let m=l[k];if(!m||m.length!==l.N||m.sd!==l.seed){Object.defineProperty(l,k,{value:m=new Float64Array(l.N).fill(-1),enumerable:false,writable:true,configurable:true});m.sd=l.seed}const i=y*l.W+x;return m[i]<0?m[i]=f(l,x,y):m[i]};\nconst glade=once('_glad',(l,x,y)=>{")
P('src/forest.js',"return vnoise(x/10.5+s,y/8.5+s*.7)};","return vnoise(x/10.5+s,y/8.5+s*.7)});")
P('src/forest.js',"const trail=(l,x,y)=>{","const trail=once('_trai',(l,x,y)=>{")
P('src/forest.js',"Math.abs(vnoise(x/11+40,y/14+s)-.5))};","Math.abs(vnoise(x/11+40,y/14+s)-.5))});")
# the helper program: one answer at a time, a short memory, gone after three quiet minutes; none by itself on a computer that needs its memory for the game
P('launcher.ps1','  Write-Host "Graphics memory: $vram GB. AI model: $Model"','''  $ram = 16; try { $ram = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1) } catch {}
  if (-not $Asked -and $vram -lt 3 -and $ram -lt 7.5) { $NoAI = $true; Write-Host "This PC has $ram GB of memory. The game keeps it for itself and plays without the AI. To use it anyway, start with -Model $Model" }
  $env:OLLAMA_CONTEXT_LENGTH = "4096"; $env:OLLAMA_NUM_PARALLEL = "1"; $env:OLLAMA_MAX_LOADED_MODELS = "1"; $env:OLLAMA_KEEP_ALIVE = "3m"
  Write-Host "Graphics memory: $vram GB. AI model: $Model"''')
P('launcher.ps1','  if (-not $Model) { if ($vram -ge 6)','  $Asked = $Model\n  if (-not $Model) { if ($vram -ge 6)')
P('launcher.ps1','  $exe = Find-Ollama\n  if (-not (Test-Ollama) -and -not $exe)','  $exe = if ($NoAI) { $null } else { Find-Ollama }\n  if (-not $NoAI -and -not (Test-Ollama) -and -not $exe)')
P('launcher.ps1','if ($Model -and -not $NoAI) { $url +=','if ($NoAI) { $url += "?ai=off" } elseif ($Model) { $url +=')
for q in L:
    if 'GL.noglow' in rd('src/gl.js') and ('pv.glow===0' in q['new'] or q['old'].startswith('gl.uniform2f(p.u.px,0,1/s[i][1])')): continue
    t=rd(q['file']);n=t.count(q['old'])
    if n!=q['count']: print('!!',q['file'],n,q['old'][:80]);bad+=1;continue
    T[q['file']]=t.replace(q['old'],q['new'])
for f in T: open(g+'/'+f,'w').write(T[f])
shutil.copy(D+'/pace.js',g+'/src/pace.js')
print('SPEED faults',bad);sys.exit(bad>0)
