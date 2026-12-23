// names nobody defines, in the joined text: DUMP=/tmp/x.js EDITION=half node build.mjs ... ; node tools/undef.cjs /tmp/x.js
// A use that stands behind "typeof Name" in the same statement or function is fine and not shown.
const ts=require('/opt/node-tools/node_modules/typescript'),fs=require('fs'),f=process.argv[2];
const P=ts.createProgram([f],{allowJs:true,checkJs:true,noEmit:true,target:99,lib:['lib.esnext.d.ts','lib.dom.d.ts','lib.dom.iterable.d.ts'],strict:false,types:[]}),s=P.getSourceFile(f),t=s.text,C=P.getTypeChecker(),seen={};
const walk=n=>{if(ts.isIdentifier(n)&&n.parent&&!(ts.isPropertyAccessExpression(n.parent)&&n.parent.name===n)&&!ts.isPropertyAssignment(n.parent)&&!ts.isTypeOfExpression(n.parent)&&!ts.isBindingElement(n.parent)&&!ts.isMethodDeclaration(n.parent)&&!ts.isLabeledStatement(n.parent)&&!ts.isBreakOrContinueStatement(n.parent)&&!C.getSymbolAtLocation(n)&&n.text!=='undefined'){
  // is there a typeof of the same name further up the tree, before this place?
  let p=n.parent,g=false;while(p&&!g&&p!==s){const b=t.slice(p.getStart(s),n.getStart(s));if(b.length<6000&&new RegExp('typeof '+n.text.replace('$','\\$')+'\\b').test(b))g=true;p=p.parent}
  if(!g){const i=n.getStart(s),file=(t.slice(0,i).match(/\/\/ @@ .*/g)||['']).pop().slice(6);const k=n.text+' '+file;(seen[k]=seen[k]||[]).push(t.slice(Math.max(0,i-70),i+40).replace(/\n/g,' '))}}ts.forEachChild(n,walk)};walk(s);
for(const k in seen)console.log(k,'x'+seen[k].length,'|',seen[k][0]);
