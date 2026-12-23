const {film}=require('./lib.cjs'),fs=require('fs');film(async p=>{
await p.evaluate(fs.readFileSync('/tmp/claude-0/s/948338513693/scratchpad/CIN/lib.js','utf8').replace(/^window.start.*$/m,''));
await p.ev(async()=>{document.querySelector('#hint').style.display='none';const S=go('hospital',4,{cap:1,ver:2,n:1});const r=await bot(S,{cine:1});return[r.fail||'ok',r.log,!!S.cine]});
await p.ev(()=>{GL.viewH=240;GL.resize();UI.cards=[];Foes.list=[]});
await p.rec('d',5.8,(i)=>{Foes.list=[];UI.cards=[]});
},{save:'s72/d028.json'})
