// helpers in the page: go(x,y) puts the person there and settles, run(n) frames, day() one night
module.exports=async p=>{await p.evaluate(()=>{Game.manual=true;document.querySelectorAll('.story').forEach(e=>e.click())});await p.waitForTimeout(2300);await p.evaluate(()=>{Game.busy=false;window.run=(n,d=1/30)=>{const D=Game.draw;for(let i=0;i<n;i++){if(i<n-4)Game.draw=()=>{};else Game.draw=D;Game.frame(d)}Game.draw=D};window.mute=(n,d=1/30)=>{const D=Game.draw;Game.draw=()=>{};for(let i=0;i<n;i++)Game.frame(d);Game.draw=D};window.up=()=>{for(let i=0;i<300&&Start.lying();i++){Input.ay=-1;mute(1)}Input.ay=0;};window.go=(x,y)=>{up();G.me.x=x;G.me.y=y;G.me.go=null;run(5)};window.day=n=>{for(;n--;){const l=G.land;l.wet[l.homeI]=1;for(let k=0;k<6;k++)l.step();Game.newDay();Game.busy=false}Stage.cut=1}})};
module.exports.sheet=(names,out)=>{require('child_process').execFileSync('python3',['-c',`
from PIL import Image
I=[Image.open(f'sh/{n}.jpg') for n in '${names}'.split()];w,h=I[0].size;c=2 if w>h else 4;r=-(-len(I)//c)
o=Image.new('RGB',(w*c,h*r));[o.paste(m,(w*(i%c),h*(i//c))) for i,m in enumerate(I)];o.thumbnail((1500,1500));o.save('sh/${out}.jpg',quality=80)`])};
