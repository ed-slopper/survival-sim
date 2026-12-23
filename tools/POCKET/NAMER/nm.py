def ed(p,L):
    s=open(p).read()
    for a,b in L:
        assert a in s,a
        s=s.replace(a,b,1)
    open(p,'w').write(s)
ed('newsent.py',[("lure|draws {t} towards it","lure|draws {t} close to it"),
("|I:wraps itself in mist, which wets its ground","|I:wraps itself in mist, which wets its ground|W:raises mist off the nearest water|b:wraps {t} in mist"),
("|-It is like ~m, only milder: X.|+It is like ~m, only stronger: X.",""),
(" else able();\n"," else{able();if(s.g&&s.genes.length&&h&&FORMS.has===L)tail=' '+habit(s,h,1).F}\n")])
ed('f/names.js',[
("&&a.slice(-1)!==b[0]&&","&&a.slice(-1)!==b[0]&&!/^[aeiou]/.test(b)&&"),
("free=n=>n.length<19&&","""// a word for a shape must fit the shape
SHAPE=T(`
fern|fern|feathers|lace|split|frond
frond|fern|feathers|lace|split|palm
feather|feather|plume|fluff
lily|lily|cup|star|trumpet|bowl
bell|bell|trumpet|cup|chandelier|chime
clapper|bell|chandelier|chime
star|star
cup|cup|bowl|pitcher|dish|ladle
goblet|cup|bowl
saucer|cup|bowl|dish
plume|plume|feather|fluff
reed|reed|blade|bamboo|grain|braid|string|ribbon
straw|reed|blade|grain
ivy|vine|tendril|curl|curtain|thread|braid|string|climb
vine|vine|tendril|curl|curtain|thread|braid|string|climb
rope|vine|tendril|braid|string|thread|climb|whip|curl
moss|moss|mat
blanket|moss|mat|woolly|curtain
thistle|thistle|needle|thorn
daisy|dais
heart|hearts
ribbon|ribbon|stripe
wheel|wheel|dais|spiral
umbrella|umbrella|parasol
chandelier|chandelier
candle|chandelier|lamp|light|glow|waxy
needle|needle|thorn|pine
oak|bark|oak
elm|bark
tree|bark|tree
poppy|cup|star|dais
coral|coral
glass|glass|crystal
berry|berr
trumpet|trumpet
tassel|tassel
ladder|ladder|stair
curtain|curtain
lace|lace
rose|rose
moon|moon|night
harp|string|thread|arch|bow
comb|needle|thorn|prong|blade|feather
snare|jaw|thread|tendril|vine|cage|string
switch|whip|blade|reed|string
eye|dais|moon|spot|star|glow|light
leaf|leaves|coins|hearts|squares|fans|giant
fan|fans|feather|sail
clover|coins|hearts
cress|small|coins
sedge|blade|needle
silver|silver|frost`),
norm=n=>low(n).replace(/'s\\b| /g,''),fits=(n,L)=>{for(const w of sp(low(n).replace(/'s\\b/g,''),' '))for(const k in SHAPE)if((w===k||w.length>k.length+2&&k.length>3&&(w.startsWith(k)||w.endsWith(k)))&&!SHAPE[k].flat().some(q=>L.includes(q)))return false;return true},
// a word runs through a family for two or three children, then it wanders
worn3=(w,s)=>w.length>2&&G.species.filter(z=>z!==s&&low(z.name).includes(low(w))).length>2,
free=(n,s,L)=>{if(!fits(n,L)||sp(n.replace(/'s\\b/,''),' ').some(w=>[w,...(w.match(ONE)&&w.match(ONE).index>2?[w.slice(0,w.match(ONE).index),w.match(ONE)[0]]:[])].some(w=>worn3(w,s)))||G.species.some(z=>z!==s&&norm(z.name)===norm(n)))return false;return free0(n)},
free0=n=>n.length<19&&"""),
("[a1,a2]=parts(p)","L=[...looks,...(b?[b.stem,b.extra]:[(Flora.F[s.look.form]||{}).n]),g,...own(s)].join(' ').toLowerCase(),[a1,a2]=parts(p)"),
("w=sp(p.name,' ').pop();for(k=0;k<60;k++)if(free(n=JOIN[''](k<3&&f.adj||pick(ad),k%4>2&&a1||w)))return set(n,a1||w,a1?a2:'')}",
 "w=sp(p.name,' ').pop(),B2=[...fw,...looks.flatMap(A2),...own(s).flatMap(A2),'wort','bane','dock','vetch','mallow'];for(k=0;k<120;k++){const y=k>40?pick(B2):k%4>2&&a1||w,x=k>40&&k<70&&a1||(k<3&&f.adj)||pick(ad);if(y&&low(x)!==low(y)&&free(n=JOIN[k>40?'j':''](x,y),s,L))return k>40?set(n,x,low(y)):set(n,a1||w,a1?a2:'')}}"),
("if(n&&free(n))return set(n,...parts({name:n}))","for(k=0;n&&k<6;k++,n=pick(o))if(free(n,s,L))return set(n,...parts({name:n}))"),
("for(k=0;k<90;k++)","for(k=0;k<160;k++)"),
("if(x&&y&&free(n=JOIN[q[3]||''](x,y)))","if(x&&y&&free(n=JOIN[q[3]||''](x,y),s,L))"),
(" return set(plainName({g,part:'stem'},R),a1,a2)}"," for(k=0;k<200;k++)if(free0(n=JOIN[''](pick([...A1(g),...Muse.N0,...Muse.N1]),pick(sp('wort,bane,vetch,mallow,sorrel,cress,dock')))))return set(n,'','');return set(plainName({g,part:'stem'},R),'','')}")])
# N2 nouns and flora words fit only their own plan or form
s=open('f/names.js').read()
s=s.replace("function nameOf(","for(const k in Muse.N2){const w=Muse.N2[k];if(!SHAPE[w]&&!/^(cap|pea)$/.test(w))SHAPE[w]=[[k]]}\nfor(const k in Flora.F)for(const w of Flora.F[k].w||[])if(w.length>3&&!Object.values(NW).flat().some(x=>low(x)===w)&&(!SHAPE[w]||SHAPE[w].fl)){SHAPE[w]=SHAPE[w]||[[]];SHAPE[w].fl=1;SHAPE[w][0].push(k)}\nfunction nameOf(",1)
open('f/names.js','w').write(s)
