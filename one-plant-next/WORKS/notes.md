# WORKS: notes for whoever builds on this (23 December)
Put it in, wait, take it out. Jug (drinks), jar (keeps), pot (cooks), and the family's one table. `works.js` rules, `works-draw.js` look, sound and hands, `patch.py <copy>` puts both in (before or after FOOD's patch, both work).
- Calls for others: head of works.js. Saved in `land.ex.works` and `G.works`.
- Warm places (a cleft from the cave): `Works.heat.push((land,x,y)=>0..1)`. Things that happen: `Works.on.push((what,land,vessel,data)=>...)`, what = put take done stand lift eaten.
- `?works=1` in a new game: a small yard with all four things and food in the bag, once the plant is in the ground.
- Set aside, not loaded: `aside/works-all.js`, `aside/works-draw-all.js` (press, rack, millstone, churn, smoke box, basket, chest, with pictures).
- Drops fly to the player from 3.4 tiles; `_wk` on a land belongs to weather.js, hence `_wks`.
- New game: no vessel at all. The pot lies buried near where one woke; its rim shows the day after something edible first grows within about 24 tiles (from day 8; at the latest day 15), three strokes of the bare hand free it. Jar and jug: `Works.give(kind)`, once each (`Works.had(kind)`); PLACES has both.
- A vessel with something in it cannot be lifted (too heavy), so nobody carries water in one. Jug and jar are cracked at the rim.
- Taps: a second tap within 0.35 s is the same tap; within 1.5 s and with no other tap between, it takes back what was just put in; later the vessel keeps it until it is done.
- Machines that ran by themselves (`Works.old`): never learned any more, saves that know them keep them. Lantern, dewcap, thornguard: no card, no name, only the picture and the number of seeds.
