const Q=require('./more.js'),E=require('./engine.js');
module.exports=(sc)=>{const o=E.cfg.lw;E.cfg.lw=.62;Q.bar(sc,sc.w/2,sc.h-42,8,46);Q.dial(sc,sc.w-58,56,30);E.cfg.lw=o};
