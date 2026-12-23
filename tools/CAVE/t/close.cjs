// close-ups: mouth, plant in the passage, pit, hole, shaft with the rope. Tube screen on and off
const{film}=require('./lib.cjs');const pic=n=>__dirname+'/../pic/'+n+'.png';const sd=+process.argv[2]||5;
film(async p=>{const shot=async n=>{for(const c of[0,1]){await p.evaluate(c=>{GL.crt=c;GL.qForce=c?2:0;for(const k in Pace.v)Pace.v[k]=k==='parts'?1:c?2:0;GL.q=c?2:0;Game.cam=null;Game.draw()},c);await p.screenshot({path:pic('c'+sd+n+c)})}};
await p.ev(()=>{Pace.self=false;calm();G.hint=9;const l=G.land;G.hour=11;window.D=Cave.mouthV(l);G.me.x=l.mouth[0]+.5;G.me.y=l.mouth[1]+.8;run(2);Cave.do({t:'cmouth'});run(45);return!!G.deep});await shot('a');
await p.ev(()=>{const s=G.deep,q=s.c.pl[0];for(let i=0;i<5&&q.n<3;i++)Cave.morning(G.land);G.me.x=q.x+s.M.sd*2;G.me.y=q.y+.2;run(20);return q.n});await shot('b');
// the same plant set in the narrowest passage of the first cave
await p.ev(()=>{const s=G.deep,q=s.c.pl[0];let b=null;for(let y=8;y<42;y+=.5)for(let x=6;x<58;x+=.5)if(Cave.stand(s,x,y)&&s.at(x,y)<-.6){let w=0;while(s.at(x-w,y)<0&&w<9)w+=.25;let e=0;while(s.at(x+e,y)<0&&e<9)e+=.25;if(Cave.stand(s,x,y+1.4)&&(!b||w+e<b[2]))b=[x,y,w+e]}window.old=[q.x,q.y];if(b){q.x=b[0];q.y=b[1];G.me.x=b[0];G.me.y=b[1]+2.2}run(4);return b});await shot('c');
await p.ev(()=>{const s=G.deep,q=s.c.pl[0];q.x=old[0];q.y=old[1];G.glow={s:q.s,n:3};s.lv.x=Math.round(Cave.full(s)*.7);s.c.pit.w=0;for(const o of[[-2.4,1.2],[2.4,1.2],[-2.6,.3],[2.6,.3],[-1,2.2],[1,2.2]])if(Cave.stand(s,s.X[0]+o[0],s.X[1]+o[1])){G.me.x=s.X[0]+o[0];G.me.y=s.X[1]+o[1];break}run(4);return s.lv.x});await shot('d');
await p.ev(()=>{const s=G.deep;s.lv.x=Cave.full(s);for(const o of[[-2.4,1.2],[2.4,1.2],[-2.6,.3],[2.6,.3],[-1,2.2],[1,2.2]])if(Cave.stand(s,s.X[0]+o[0],s.X[1]+o[1])){G.me.x=s.X[0]+o[0];G.me.y=s.X[1]+o[1];break}run(4)});await shot('e');
await p.ev(()=>{const id=D,s=Cave.level(G.land,id,Cave.levels(G.land)-1);s.lv.x=Cave.full(s);G.deep=s;G.me.x=s.X[0];G.me.y=s.X[1]+2;run(2);G.glow={s:G.glow.s,n:2};Cave.do({t:'chole'});Cave.morning(G.land);Cave.morning(G.land);run(3);return s.c.rope});await shot('f');
await p.ev(()=>{Cave.do({t:'chole'});run(60);return!!Cave.scene});await shot('g');await p.ev(()=>{run(50);return!!Cave.scene});await shot('h');
console.log('errors',[...new Set(p.errs)])},{seed:sd});
