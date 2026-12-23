module.exports=async({p,at,shot})=>{await at(39.9,65,'back',3);const n=[];const s=async k=>{await shot(k);n.push(k)};
await p.evaluate(()=>{Roll.near=1.5;Roll.dirty&&Roll.dirty();window.st=(n)=>{for(let i=0;i<n;i++)Roll.step(.02);Roll.draw();Roll.draw()};window.act=(h,k,dx,dy)=>{Roll.hold(h);const o={k,x:Roll.me.x+dx,y:Roll.me.y+dy,b:Roll.beasts&&Roll.beasts[0]};const m=Roll.me;m.act=0;Roll.send({...o,path:[],w:[m.x,m.y]})}});
if(!await p.evaluate(()=>!!Roll.doit)){console.log('no doit',await p.evaluate(()=>Object.keys(Roll).join()));}
let i=0;for(const[h,k]of[[1,'dig'],[3,'water'],[2,'plant'],[4,'sow']]){await p.evaluate(([h,k,i])=>{act(h,k,.85,.3+i*.0);st(16)},[h,k,i]);await s('e'+i+'a');await p.evaluate(()=>st(16));await s('e'+i+'b');await p.evaluate(()=>st(90));await s('e'+i+'c');await p.evaluate(()=>{Roll.auto=[1,.15];st(22)});await s('e'+i+'d');await p.evaluate(()=>{Roll.auto=[-.6,.8];st(24);Roll.auto=null;st(30)});i++}
require('child_process').execFileSync('python3',['-c',`
from PIL import Image
I=[Image.open(f'sh/{n}.jpg') for n in '${n.join(' ')}'.split()];w,h=I[0].size;W=w//2
o=Image.new('RGB',(W*4,h*4));[o.paste(m.crop((w//4,0,w//4+W,h)),(W*(i%4),h*(i//4))) for i,m in enumerate(I)];o.thumbnail((1500,1500));o.save('sh/m.jpg',quality=80)`])}
