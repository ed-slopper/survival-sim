# Phone editions: handover
**What it is:** a builder that turns the big game (`one-plant/`) into two small ones for the phone: a full edition (at most 5,000,000 bytes) and a half edition (at most 524,288 bytes). Rules and design: `POCKET.md`.

**Finished builds, both from the current game with the new opening**
- `pocket/out-new` full: 4,879,323 bytes. `pocket/out-half-new` half: 522,658 bytes (1,630 spare).
- `pocket/out` and `pocket/out-half` are the editions before that, untouched. The new ones are not online yet.

**Build** (from the project folder; needs node, python with lzma, ffmpeg and ffprobe)
- `cd pocket && npm install`
- `node build.mjs ../one-plant out-new`
- `EDITION=half node build.mjs ../one-plant out-half-new` (PowerShell: `$env:EDITION='half'` first, remove it after)
- Patches in `pocket/patches` and `half.json` are put in by the builder, in name order, on the unchanged game. It prints "DOES NOT FIT" when the game has changed under one.

**Tested** in a phone-sized browser by touch, upright and sideways, no page errors: wake, plant, water with the hands, seeds, sowing, digging, sleep, climbing, cave with pale cutting, digging a cave wall, rope, the room below, save and open (also on the rope), 26 days in a row, four more lands, all menu pages, old saves and the question about the new beginning. Picture time in turns against the old builds: full 80 to 84 ms against 77 to 82, half 68 to 75 against 78 to 80 (slow computer without a graphics card: only the comparison counts).

**Not tested:** a real iPhone, Safari, sound by ear, a controller, Windows. Climbing was tried with a hold put there by the test, not a grown plant. Several weeks played by hand.

**Left out of the half:** see `POCKET.md`. Its room below is a simpler one of its own.

**Known fault in the big game:** saving while on the rope stores no cave number, and opening that save hangs the game. `patches/rope.json` mends it in both phone editions; `one-plant/src/start.js` still needs the same two changes.

**Next three steps**
1. Put the two changes of `patches/rope.json` into the big game, then delete that patch.
2. Play `out-new` on the phone; if good, let it take the place of `out`. Same for the half.
3. After any change to the game: build both, then `tools/undef.cjs` (how: end of `POCKET.md`).

**Tests:** from `pocket/`: `npx playwright install chromium` once, then `HANDS=1 DPR=1 TAG=a node test/t.cjs out-new new test/op2.cjs 100 393x660`. Second word: `new` or a file from `test/saves`. `op` first day, `op2` water to saving, `op3` climb, cave, room, `rope`, `old` old saves, `late` 26 days, `menu` (with OLD=1 and a save), `cost`, `hall` (half only).

**Traps**
- Git on Windows may change line ends; patches over several lines then no longer fit. `pocket/.gitattributes` guards this folder, `one-plant/` needs the same.
- Without a folder name the builder writes over `out` and `out-half`.
- The test helper `calm()` removes the menu element. Menu errors after it are not the game's.
- `old.cjs` puts the old save back when the full edition starts afresh, so its last line is only meaningful for the half.
- `QUICK=1` builds of the half are too big on purpose: for tests only.
