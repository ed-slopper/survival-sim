const fs=require('fs');module.exports=async({p,log,shot})=>{await p.evaluate(fs.readFileSync(__dirname+'/common2.js','utf8'));
await p.evaluate(()=>{try{calm()}catch(e){}document.querySelector('#menu').className='';Game.shot=null;G.tool='';UI.sig='';UI.bar();G.hour=10;Game.cam=null;run(1);G.hour=10;const a=Season.at;Season.at=function(l){return{...a.call(this,l),fog:1,cloud:.8}};run(6);G.hour=10;run(.1)});
await log(()=>['fog',Weather.W&&Weather.W.fog]);await shot(process.env.NAME+'.png')}
