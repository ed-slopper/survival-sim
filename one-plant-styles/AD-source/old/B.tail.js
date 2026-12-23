const ORDER=['man','woman','wizard','shop','soldier','miner','music','gran','child','hunter'];
return{ORDER,EXTRA:Object.keys(P).filter(k=>!ORDER.includes(k)),draw(n){const f=new Fig(76,68);f.cx=36;f.S=.86;P[n](f);return f.done()}}})();
