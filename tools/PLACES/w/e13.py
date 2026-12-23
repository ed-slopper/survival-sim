D='/home/user/game-plan/one-plant-next/PLACES/'
def ed(f,subs):
    t=open(D+f).read()
    for a,b in subs:
        assert t.count(a)==1,(f,t.count(a),a[:90]);t=t.replace(a,b)
    open(D+f,'w').write(t)
ed('places-draw.js',[
 ("many(R,[3,4,2,5],[3,2,4]),7,{pocket:'market.stall'}","many(R,[3,4,2,5,1],[6,7,5]),7,{pocket:'market.stall'}"),
 ("many(R,[4,5,3,6],[2,3,6]),7","many(R,[4,5,3,6,7,2],[5,6,7]),7"),
 ("many(R,[1,2,9,10,8],[2,3]),7);for(const o of[13","many(R,R.mouth.some(m=>m[1]===R.y&&m[0]<R.cx-1)?[11,10]:[0,1],[2,3,1,4]).concat(many(R,[0,11,1,10],[2,3,4,5,6])),7);for(const o of[13"),
])
