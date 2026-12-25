'use strict';
// The drawing test runs the live game's own files, but on a garden of its own: every saved thing goes under another name, and nothing is written into the saved games folder
(()=>{const P=Storage.prototype,A='cartoon.',g=P.getItem,s=P.setItem,r=P.removeItem,ls=window.localStorage;
 // the first time (or with ?again=1) it starts from a copy of the real garden
 try{if(!g.call(ls,A+'on')||/[?&]again=1/.test(location.search)){for(let i=ls.length-1;i>=0;i--){const k=ls.key(i);if(k.startsWith(A))r.call(ls,k)}
   for(const k of Array.from({length:ls.length},(_,i)=>ls.key(i)))if(!k.startsWith(A)&&/^(oneplant|voiceKind)/.test(k))s.call(ls,A+k,g.call(ls,k));s.call(ls,A+'on','1');if(/again=1/.test(location.search))history.replaceState(null,'',location.pathname)}}catch(e){console.warn('copy',e)}
 P.getItem=function(k){return g.call(this,A+k)};P.setItem=function(k,v){return s.call(this,A+k,v)};P.removeItem=function(k){return r.call(this,A+k)};
 const f=window.fetch;window.fetch=function(u,...a){return /^\/saves\//.test(String(u&&u.url||u))?Promise.reject(Error('not in the drawing test')):f.call(this,u,...a)}})();
