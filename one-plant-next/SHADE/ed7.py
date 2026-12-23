s=open('light.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
a=s.index("const css='"); b=s.index("';\n",a)+3
s=s[:a]+"""const css='#menu.show.gfx{background:none!important;place-content:center end;padding-right:1vw}#menu.show.gfx::after{display:none!important}#menu.gfx>.page{width:min(600px,56vw)!important;grid-template-columns:1fr!important;justify-self:end;height:min(720px,78vh)!important}#menu.gfx .page::after{display:none!important}.gfxp{grid-column:1!important;display:block!important;overflow:auto}.gfxr{display:grid;grid-template-columns:26px 9.2em 1fr;align-items:center;cursor:pointer;padding:4px 4px;gap:6px;border-radius:4px;line-height:1.15}.gfxr:hover,.gfxr:focus,.gfxr.padsel{background:#7a4a2a2e;outline:0}.gfxr i{font-style:normal;width:18px;height:18px;line-height:15px;text-align:center;border:2px solid currentColor;border-radius:3px}.gfxr b{font-weight:600}.gfxr small{opacity:.75}.gfxr.off b,.gfxr.off small{opacity:.45}.gfxt{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 6px}.gfxt button{margin:0!important;font-size:.86em!important}.gfxt button.on{outline:2px solid currentColor;outline-offset:-4px}.gfxp>b{display:block;margin:6px 0 3px}';
"""+s[b:]
r("b.lastChild.lastChild.textContent=","b.lastChild.textContent=")
r("const b=el('button','gfxr'),x=el('span','');x.append(el('span','',t),el('small','',d));b.append(el('i',''),x);b.why=d;b.onclick=()=>{","const b=el('div','gfxr');b.tabIndex=0;b.setAttribute('role','checkbox');b.append(el('i',''),el('b','',t),el('small','',d));b.why=d;b.onclick=()=>{")
r("b.setAttribute('aria-pressed',on)","b.setAttribute('aria-checked',on)")
r("const back=bar();","""w.onkeydown=e=>{const k=e.key,F=[...w.querySelectorAll('button,.gfxr')],i=F.indexOf(document.activeElement);if(k==='ArrowDown'||k==='ArrowUp'){F[(i+(k==='ArrowDown'?1:-1)+F.length)%F.length].focus()}else if((k===' '||k==='Enter')&&i>=0&&F[i].tabIndex===0&&F[i].tagName==='DIV')F[i].click();else return;e.preventDefault();e.stopPropagation()};const back=bar();""")
r("p.append(w);show();","p.append(w);show();rows[0][1].focus({preventScroll:true});")
r("'Graphics. Look past this page, it changes at once'","'Graphics'")
open('light.js','w').write(s)
