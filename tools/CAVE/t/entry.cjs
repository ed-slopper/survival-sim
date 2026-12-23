// just inside the mouth, several games; and the lower ends of passages with a torch
const{film}=require('./lib.cjs');const pic=n=>__dirname+'/../pic/'+n+'.png';
film(async p=>{const shot=async n=>{await p.evaluate(()=>{Game.cam=null;Game.draw()});await p.screenshot({path:pic(n)})};
for(let i=0;i<6;i++){const r=await p.evaluate(i=>{if(i)Game.fresh({name:'x',me:i%2?'she':'he'});calm();G.hint=9;const l=G.land;G.hour=[10,13,16,9,12,18][i];G.me.x=l.mouth[0]+.5;G.me.y=l.mouth[1]+.8;run(2);Cave.do({t:'cmouth'});run(45);const s=G.deep;return s&&[s.M,s.M.sd,l.seed]},i);console.log(JSON.stringify(r));await shot('e'+i);
 if(i<3){await p.evaluate(()=>{const s=G.deep,q=s.c.pl[0];G.me.x=q.x+s.M.sd*1.2;G.me.y=q.y;run(3)});await shot('g'+i);
 await p.evaluate(()=>{const s=G.deep;G.torch={s:1,left:170};let b=null;for(let y=8;y<44;y+=.5)for(let x=6;x<58;x+=.5)if(Cave.stand(s,x,y)&&s.at(x-2.2,y)>0&&s.at(x+2.2,y)>0&&s.at(x,y+3)<-.3&&s.at(x,y-3)<-.3&&!b)b=[x,y];if(b){G.me.x=b[0];G.me.y=b[1]-2}run(3)});await shot('t'+i);await p.evaluate(()=>{G.torch=null})}}});
