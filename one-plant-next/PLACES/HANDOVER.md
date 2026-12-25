# PLACES: handover (23 December)
**What it is:** the insides of four buried places (big theater, old baths, market hall, swimming pool) and `Places.cave`, a maker of cave layouts with one character per land.

**Install:** on a COPY of `one-plant`: `python3 one-plant-next/PLACES/patch.py <copy>`. It must print `faults 0` (it does on today's `one-plant`). It copies `places.js` and `places-draw.js` into `src/` and makes counted replacements. WORKS (jar, jug) and LANDS (`Ways.back`) are used if present, not needed. Joining with the newest JOINED folders was not tried.

**Files:** `DESIGN.md` 12 rules with sources (read only as search excerpts), `plan.md` maps of all four, `test/` the scripts. Picture: `pictures/one-plant/places-market-pool.jpg`.

**Works in tests without a browser** (`test/bot.js`, a curious player who knows no map; walking and deeds only, haunting not included):
- Every room, pocket and shortcut found in every run. Whole place: theater about 7 min, baths 5, market 5.5, pool 6. Longest stretch without news about 45 s (median), worst 90 s.
- Theater film solved at 257 s (195 to 426, 10 games). Without the film: stage at 306 s (218 to 388, 8 games) by the broken stairs, roof space and painted steps.
- `test/audn.js`: everything can be finished in order, 12 to 20 games per place.

**In the browser:** theater and baths looked at once with torch and with power, no errors, land name gone from the clock panel. That run was BEFORE the market and the pool were added.
Then `test/real.cjs`, one game each, 0 errors, by simulated clicks beside the thing (the test sets the player down near it): winch (loads come down), seed net, drain wheel, walk down into the dry basin, cut the plant, grating and up to the surface, one spout, the painted steps' door.

**Unfinished or never tested**
- Tub and lid of the baths by real clicks, the gutter puzzle played through by clicks. The pool's way on into the next land with LANDS installed (without it one comes up beside the sink). Speed on a phone. Sounds.
- `Places.cave` is not in my patch. CAVE hooks it in: `Places.cave(l.n%5, l.seed+id*37, k, 64, 52)`, only for caves nobody has entered. Its results must stay stable.
  CAVE reports it wired in on their side (90 caves, none fell back). I have NOT walked a cave in real cave light: my own trial failed on a mistake in the trial.
- Not begun: ward, last station, seed store, museum, sleeping ward, mirror temple, counting hall (one idea each at the end of `plan.md`).

**Next three steps:** 1. Join with the newest build, run `test/real.cjs` there, play market and pool by hand. 2. Walk three caves in CAVE's build. 3. The ward: map in `plan.md` first, judge it by the rules, then build.

**Running the tests:** `bash test/mk.sh`, then `TH=market N=8 node test/bot.js`; `TH=pool POW=1 ROOMS=D:4:2 node test/pic.js` and `python3 test/six.py out pool1_D_4_2` make a picture without a browser; `SET=drain` or `SET=let` shows the changed state. `node test/real.cjs` needs Playwright. Delete `test/game` afterwards.

**Traps**
- Lands and places share one class. A field called `rim` hit a function of the same name on the surface and crashed the game outdoors; only the browser showed it. Hence `prim`, and `block` asks `is(l)` first.
- `q.v` is both "done" and the picture number. Things with several pictures need their own flag (`q.cut`).
- Big things must be placed in `pre`, before the mud. The tile in front of the side chest in room O must stay free, or the building fails.
- Offline pictures show water where a basin is dry. The browser is right.
- Shortcut `[A,B,,name]` opens from B's side.

**Bugs in the live game found on the way:** in the mirrored theater the short way (`sat:35.5`) is not mirrored and lands outside the hall. `halWay` in `dress.js` can loop for ever when a tile is more than 90 steps from the way. Both are fixed by the patch. The patch also takes the numbers off all lockers.
